/**
 * Browser-only fallback when no server heatmap: Sobel magnitude on luminance,
 * jet colormap, alpha-composited on the image (common saliency visualization pattern).
 */

function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

/** Jet-like colormap: blue → cyan → green → yellow → red */
function jetRgb(t: number): [number, number, number] {
  const stops: [number, number, number][] = [
    [20, 40, 140],
    [0, 160, 210],
    [40, 190, 90],
    [230, 210, 50],
    [230, 55, 45],
  ]
  const x = Math.min(1, Math.max(0, t)) * (stops.length - 1)
  const i = Math.min(Math.floor(x), stops.length - 2)
  const f = x - i
  const a = stops[i]!
  const b = stops[i + 1]!
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

function mean3x3(src: Float32Array, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let s = 0
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          s += src[(y + dy) * w + (x + dx)]!
        }
      }
      out[y * w + x] = s / 9
    }
  }
  return out
}

function sobelMagnitude(gray: Float32Array, w: number, h: number): Float32Array {
  const mag = new Float32Array(w * h)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const p00 = gray[i - w - 1]
      const p01 = gray[i - w]
      const p02 = gray[i - w + 1]
      const p10 = gray[i - 1]
      const p12 = gray[i + 1]
      const p20 = gray[i + w - 1]
      const p21 = gray[i + w]
      const p22 = gray[i + w + 1]
      const gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22
      const gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22
      mag[i] = Math.sqrt(gx * gx + gy * gy)
    }
  }
  return mag
}

export async function createGradCamStyleHeatmap(imageSource: File | string): Promise<string | null> {
  let objectUrl: string | null = null
  try {
    const url = typeof imageSource === 'string' ? imageSource : URL.createObjectURL(imageSource)
    if (typeof imageSource !== 'string') objectUrl = url

    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('Image load failed'))
      img.src = url
    })

    const maxW = 512
    const scale = Math.min(1, maxW / img.width)
    const w = Math.round(img.width * scale)
    const h = Math.round(img.height * scale)

    const base = document.createElement('canvas')
    base.width = w
    base.height = h
    const bctx = base.getContext('2d')
    if (!bctx) return null
    bctx.drawImage(img, 0, 0, w, h)
    const imgData = bctx.getImageData(0, 0, w, h)
    const d = imgData.data

    const gray = new Float32Array(w * h)
    for (let i = 0; i < w * h; i++) {
      gray[i] = luminance(d[i * 4]!, d[i * 4 + 1]!, d[i * 4 + 2]!)
    }

    let mag = sobelMagnitude(gray, w, h)
    mag = mean3x3(mag, w, h)

    let maxM = 1e-6
    for (let i = 0; i < mag.length; i++) {
      if (mag[i]! > maxM) maxM = mag[i]!
    }
    const inv = 1 / maxM

    const heat = document.createElement('canvas')
    heat.width = w
    heat.height = h
    const hctx = heat.getContext('2d')
    if (!hctx) return null
    const overlay = hctx.createImageData(w, h)
    const od = overlay.data
    for (let i = 0; i < w * h; i++) {
      const t = Math.min(1, mag[i]! * inv)
      const wgt = t ** 0.82
      const [rr, gg, bb] = jetRgb(wgt)
      od[i * 4] = Math.round(rr)
      od[i * 4 + 1] = Math.round(gg)
      od[i * 4 + 2] = Math.round(bb)
      od[i * 4 + 3] = Math.round(255 * (0.12 + 0.78 * wgt))
    }
    hctx.putImageData(overlay, 0, 0)

    const blend = document.createElement('canvas')
    blend.width = w
    blend.height = h
    const bx = blend.getContext('2d')
    if (!bx) return null
    bx.drawImage(base, 0, 0)
    bx.globalCompositeOperation = 'source-over'
    bx.drawImage(heat, 0, 0)

    return blend.toDataURL('image/jpeg', 0.88)
  } catch {
    return null
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
}
