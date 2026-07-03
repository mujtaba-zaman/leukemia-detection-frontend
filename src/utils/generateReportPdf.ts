import { jsPDF } from 'jspdf'
import type { PatientInfo } from '../../types/upload'

const REPORT_BG_URL = '/report/report-bg.png'

/** Matches project dark theme (`src/index.css` --ld-* tokens). */
const C = {
  page: [24, 24, 24] as const,
  card: [43, 43, 43] as const,
  cardBorder: [74, 74, 74] as const,
  accent: [0, 194, 255] as const,
  /** Light-theme primary button red (`--ld-btn-primary` in light mode). */
  brandRed: [193, 18, 31] as const,
  white: [255, 255, 255] as const,
  text: [209, 213, 219] as const,
  muted: [156, 163, 175] as const,
  frameBg: [34, 34, 34] as const,
}

const CARD_FILL_OPACITY = 0.82

function formatReportDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function formatReportTime(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

function buildLdsReportId(uploadId?: string): string {
  const year = new Date().getFullYear()
  if (uploadId && uploadId.length >= 4) {
    return `LDS-${year}-${uploadId.slice(-6).toUpperCase()}`
  }
  return `LDS-${year}-${String(Date.now()).slice(-6)}`
}

async function imageToEmbed(url: string): Promise<{ dataUrl: string; fmt: 'PNG' | 'JPEG' }> {
  if (url.startsWith('data:image')) {
    const fmt = url.includes('image/png') ? 'PNG' : 'JPEG'
    return { dataUrl: url, fmt }
  }
  const res = await fetch(url, { mode: 'cors' })
  if (!res.ok) throw new Error('Could not load image for PDF')
  const blob = await res.blob()
  const fmt: 'PNG' | 'JPEG' = blob.type.includes('png') ? 'PNG' : 'JPEG'
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
  return { dataUrl, fmt }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load report background'))
    img.src = src
  })
}

async function buildReportBackgroundDataUrl(aspectW: number, aspectH: number): Promise<string> {
  const pxW = 1240
  const pxH = Math.max(1, Math.round(pxW * (aspectH / aspectW)))
  const img = await loadImage(REPORT_BG_URL)

  const canvas = document.createElement('canvas')
  canvas.width = pxW
  canvas.height = pxH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not available')

  const scale = Math.max(pxW / img.width, pxH / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  const dx = (pxW - dw) / 2
  const dy = (pxH - dh) / 2

  ctx.filter = 'blur(6px)'
  ctx.globalAlpha = 0.62
  ctx.drawImage(img, dx, dy, dw, dh)
  ctx.filter = 'none'
  ctx.globalAlpha = 1

  const [pR, pG, pB] = C.page
  ctx.fillStyle = `rgba(${pR}, ${pG}, ${pB}, 0.52)`
  ctx.fillRect(0, 0, pxW, pxH)

  ctx.fillStyle = 'rgba(120, 120, 120, 0.06)'
  ctx.fillRect(0, 0, pxW, pxH)

  return canvas.toDataURL('image/jpeg', 0.9)
}

function paintPageBackground(doc: jsPDF, pageW: number, pageH: number, bgDataUrl: string) {
  doc.addImage(bgDataUrl, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST')
}

/** Word-style double square border around the printable area. */
function drawPageDoubleBorder(doc: jsPDF, pageW: number, pageH: number) {
  const outer = 7
  const inner = 9.5
  doc.setDrawColor(255, 255, 255)
  doc.setLineWidth(0.55)
  doc.rect(outer, outer, pageW - outer * 2, pageH - outer * 2, 'S')
  doc.setLineWidth(0.35)
  doc.rect(inner, inner, pageW - inner * 2, pageH - inner * 2, 'S')
}

function drawGlassCard(doc: jsPDF, x: number, y: number, w: number, h: number, accentLeft = false) {
  doc.setGState(doc.GState({ opacity: CARD_FILL_OPACITY }))
  doc.setFillColor(...C.card)
  doc.roundedRect(x, y, w, h, 2.5, 2.5, 'F')
  doc.setGState(doc.GState({ opacity: 1 }))

  doc.setDrawColor(...C.cardBorder)
  doc.setLineWidth(0.3)
  doc.roundedRect(x, y, w, h, 2.5, 2.5, 'S')

  if (accentLeft) {
    doc.setFillColor(...C.accent)
    doc.rect(x, y + 2, 1, h - 4, 'F')
  }
}

function drawSectionTitle(doc: jsPDF, title: string, x: number, y: number) {
  doc.setTextColor(...C.white)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text(title, x, y)
  doc.setDrawColor(...C.brandRed)
  doc.setLineWidth(0.45)
  doc.line(x, y + 2, x + 38, y + 2)
}

function drawLabelValue(
  doc: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  colW: number,
): number {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(...C.white)
  doc.text(label, x, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...C.text)
  const lines = doc.splitTextToSize(value || '—', colW - 2)
  doc.text(lines, x, y + 4.2)
  return y + 4.2 + lines.length * 4.2 + 3.5
}

function drawReportHeader(
  doc: jsPDF,
  pageW: number,
  margin: number,
  meta: { reportDate: string; reportTime: string; reportId: string },
): number {
  const centerX = pageW / 2
  let y = 18

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.setTextColor(...C.white)
  doc.text('BLOOD SMEAR ANALYSIS REPORT', centerX, y, { align: 'center' })

  y += 7
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...C.white)
  doc.text('AI-Based Leukemia Detection System', centerX, y, { align: 'center' })

  y += 5
  doc.setDrawColor(...C.accent)
  doc.setLineWidth(0.5)
  const lineW = 68
  doc.line(centerX - lineW / 2, y, centerX + lineW / 2, y)

  const metaX = pageW - margin - 2
  let metaY = 17
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(...C.muted)
  doc.text(`Report Date: ${meta.reportDate}`, metaX, metaY, { align: 'right' })
  metaY += 4
  doc.text(`Generated Time: ${meta.reportTime}`, metaX, metaY, { align: 'right' })
  metaY += 4
  doc.setTextColor(...C.white)
  doc.setFont('helvetica', 'bold')
  doc.text(`Report ID: ${meta.reportId}`, metaX, metaY, { align: 'right' })

  return y + 9
}

function drawReportFooter(doc: jsPDF, pageW: number, pageH: number, margin: number) {
  const footerY = pageH - 16
  doc.setDrawColor(...C.cardBorder)
  doc.setLineWidth(0.25)
  doc.line(margin, footerY - 5, pageW - margin, footerY - 5)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...C.white)
  doc.text('Generated by LDS — AI-Based Leukemia Detection System', pageW / 2, footerY, {
    align: 'center',
  })
  doc.setFontSize(7)
  doc.setTextColor(...C.muted)
  doc.text('Powered by Deep Learning & Grad-CAM Analysis', pageW / 2, footerY + 4, {
    align: 'center',
  })
}

async function drawAlignedImageColumn(
  doc: jsPDF,
  opts: {
    label: string
    url: string | null
    colX: number
    colW: number
    labelY: number
    frameY: number
    imgH: number
    framePad: number
    emptyText: string
  },
) {
  const { label, url, colX, colW, labelY, frameY, imgH, framePad, emptyText } = opts
  const centerX = colX + colW / 2
  const frameH = imgH + framePad * 2

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.setTextColor(...C.white)
  doc.text(label, centerX, labelY, { align: 'center' })

  doc.setFillColor(...C.frameBg)
  doc.setDrawColor(255, 255, 255)
  doc.setLineWidth(0.18)
  doc.rect(colX, frameY, colW, frameH, 'FD')
  doc.setDrawColor(...C.cardBorder)
  doc.setLineWidth(0.12)
  doc.rect(colX + 0.5, frameY + 0.5, colW - 1, frameH - 1, 'S')

  const imgX = colX + framePad
  const imgY = frameY + framePad
  const imgInnerW = colW - framePad * 2
  const imgInnerH = imgH
  const midY = frameY + frameH / 2

  if (url) {
    try {
      const { dataUrl, fmt } = await imageToEmbed(url)
      doc.addImage(dataUrl, fmt, imgX, imgY, imgInnerW, imgInnerH, undefined, 'FAST')
    } catch {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7)
      doc.setTextColor(...C.muted)
      doc.text('Image unavailable', centerX, midY, { align: 'center' })
    }
  } else {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.setTextColor(...C.muted)
    doc.text(emptyText, centerX, midY, { align: 'center' })
  }
}

export interface ReportPdfInput {
  reportId?: string
  patient?: PatientInfo | null
  imageUrl: string
  category: string
  categoryLabel: string
  confidence: number
  heatmapUrl: string | null
}

export async function generateReportPdf({
  reportId: uploadId,
  patient,
  imageUrl,
  category,
  categoryLabel,
  confidence,
  heatmapUrl,
}: ReportPdfInput): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const margin = 14
  const contentW = pageW - margin * 2
  const colW = (contentW - 10) / 2
  const colGap = 10
  const now = new Date()
  const ldsId = buildLdsReportId(uploadId)

  const bgDataUrl = await buildReportBackgroundDataUrl(pageW, pageH)
  paintPageBackground(doc, pageW, pageH, bgDataUrl)
  drawPageDoubleBorder(doc, pageW, pageH)

  let y = drawReportHeader(doc, pageW, margin, {
    reportDate: formatReportDate(now),
    reportTime: formatReportTime(now),
    reportId: ldsId,
  })

  if (patient) {
    const leftFields: [string, string][] = [
      ['Patient Name', patient.fullName],
      ['Patient ID', patient.patientId],
      ['Age', `${patient.age} years`],
      ['Gender', patient.gender],
    ]
    const rightFields: [string, string][] = [
      ['Blood Group', patient.bloodGroup],
      ['Contact', patient.contactNumber],
      ['Hospital / Laboratory', patient.hospitalName],
    ]
    if (patient.doctorName) rightFields.push(['Doctor Name', patient.doctorName])

    const notesLines = patient.symptomsNotes
      ? doc.splitTextToSize(patient.symptomsNotes, contentW - 12)
      : []
    const notesBlockH = notesLines.length ? 8 + notesLines.length * 4.2 : 0
    const rowCount = Math.max(leftFields.length, rightFields.length)
    const panelH = 10 + rowCount * 11.5 + notesBlockH + 8

    drawGlassCard(doc, margin, y, contentW, panelH)
    const innerY = y + 8
    drawSectionTitle(doc, 'Patient Information', margin + 6, innerY)

    let ly = innerY + 8
    let ry = innerY + 8
    for (let i = 0; i < rowCount; i++) {
      if (leftFields[i]) {
        ly = drawLabelValue(doc, leftFields[i][0], leftFields[i][1], margin + 6, ly, colW)
      }
      if (rightFields[i]) {
        ry = drawLabelValue(
          doc,
          rightFields[i][0],
          rightFields[i][1],
          margin + 6 + colW + colGap,
          ry,
          colW,
        )
      }
    }
    const rowEnd = Math.max(ly, ry)
    if (notesLines.length > 0) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(...C.white)
      doc.text('Symptoms / Notes', margin + 6, rowEnd + 1)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...C.text)
      doc.text(notesLines, margin + 6, rowEnd + 5.5)
    }
    y += panelH + 7
  }

  const diagnosisH = 36
  drawGlassCard(doc, margin, y, contentW, diagnosisH, true)
  const dy = y + 8
  drawSectionTitle(doc, 'Diagnosis Result', margin + 6, dy)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...C.muted)
  doc.text('Detected Leukemia Type', margin + 6, dy + 10)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...C.white)
  doc.text(`${category} (${categoryLabel})`, margin + 6, dy + 15.5)

  const confX = margin + contentW * 0.55
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...C.muted)
  doc.text('Confidence Score', confX, dy + 10)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(...C.white)
  doc.text(`${confidence}%`, confX, dy + 19)

  y += diagnosisH + 7

  const interpH = 22
  drawGlassCard(doc, margin, y, contentW, interpH)
  const iy = y + 8
  drawSectionTitle(doc, 'AI Visual Interpretation (Grad-CAM)', margin + 6, iy)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(...C.text)
  doc.text(
    'Highlighted regions indicate areas influencing the AI prediction.',
    margin + 6,
    iy + 9,
  )
  y += interpH + 7

  const labelH = 4
  const imgColW = 72
  const imgColH = 38
  const imgColGap = 10
  const imgBlockW = imgColW * 2 + imgColGap
  const imgBlockStartX = margin + (contentW - imgBlockW) / 2
  const cardPad = 5
  const framePad = 0.8
  const imgPanelH = cardPad * 2 + labelH + imgColH + framePad * 2 + 6
  drawGlassCard(doc, margin, y, contentW, imgPanelH)

  const leftColX = imgBlockStartX
  const rightColX = imgBlockStartX + imgColW + imgColGap
  const labelY = y + cardPad + 3.5
  const frameY = labelY + labelH

  await drawAlignedImageColumn(doc, {
    label: 'Original Blood Smear Image',
    url: imageUrl,
    colX: leftColX,
    colW: imgColW,
    labelY,
    frameY,
    imgH: imgColH,
    framePad,
    emptyText: 'Image unavailable',
  })

  await drawAlignedImageColumn(doc, {
    label: 'Heatmap (Grad-CAM)',
    url: heatmapUrl,
    colX: rightColX,
    colW: imgColW,
    labelY,
    frameY,
    imgH: imgColH,
    framePad,
    emptyText: 'Heatmap pending',
  })

  drawReportFooter(doc, pageW, pageH, margin)

  doc.save(`LDS-report-${ldsId}.pdf`)
}
