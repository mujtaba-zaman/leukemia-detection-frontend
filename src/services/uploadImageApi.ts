const DEMO_IMAGE_URL =
  import.meta.env.VITE_DEMO_IMAGE_URL ||
  'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80'

interface UploadJson {
  url?: string
  imageUrl?: string
  data?: { url?: string }
}

export async function uploadImageFile(file: File): Promise<string> {
  const endpoint = import.meta.env.VITE_IMAGE_UPLOAD_API_URL?.trim()
  if (!endpoint) {
    void file
    await new Promise((r) => setTimeout(r, 400))
    return DEMO_IMAGE_URL
  }

  const body = new FormData()
  body.append('file', file)

  let res: Response
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      body,
    })
  } catch {
    throw new Error(
      'Cannot reach image upload API. Check VITE_IMAGE_UPLOAD_API_URL, backend status, and CORS settings.'
    )
  }

  if (!res.ok) {
    throw new Error(`Image upload failed (${res.status})`)
  }

  const json = (await res.json().catch(() => ({}))) as UploadJson
  const url = json.url ?? json.imageUrl ?? json.data?.url
  if (typeof url !== 'string' || !url) {
    throw new Error('Invalid upload response: expected { url } or { imageUrl }')
  }
  return url
}
