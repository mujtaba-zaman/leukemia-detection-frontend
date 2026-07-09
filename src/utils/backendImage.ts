import { apiUrl } from '../services/apiBase'

/**
 * Resolve a stored backend image URL so it loads regardless of what host/IP was
 * saved with the record.
 *
 * The FastAPI /upload & /predict endpoints embed an absolute URL built from
 * API_PUBLIC_URL (e.g. http://192.168.1.8:8000/uploads/x.jpg or a deployed host).
 * That host may be stale (LAN IP changed) or unreachable ("localhost"). For any
 * backend-served path (/uploads or /outputs) we re-point it at the current
 * backend — the deployed origin in production, or the `/api` dev proxy locally.
 * External URLs (e.g. the demo placeholder) are left untouched.
 */
export function resolveBackendImage(url: string | null | undefined): string {
  if (!url) return ''
  if (url.startsWith('data:')) return url
  // A bare relative path from the backend → route it appropriately.
  if (url.startsWith('/uploads') || url.startsWith('/outputs')) return apiUrl(url)
  if (url.startsWith('/')) return url
  try {
    const u = new URL(url)
    if (u.pathname.startsWith('/uploads') || u.pathname.startsWith('/outputs')) {
      return apiUrl(`${u.pathname}${u.search}`)
    }
  } catch {
    /* not absolute — fall through */
  }
  return url
}
