/**
 * Resolve a stored backend image URL so it loads regardless of what host/IP was
 * saved with the record.
 *
 * The FastAPI /upload & /predict endpoints embed an absolute URL built from
 * API_PUBLIC_URL (e.g. http://192.168.1.8:8000/uploads/x.jpg). That host is often
 * stale — the PC's LAN IP changes on DHCP, or it's "localhost" which the browser
 * can't reach cross-origin. For any backend-served path (/uploads or /outputs) we
 * strip the host and route it through the Vite dev proxy at `/api`, which forwards
 * to the currently-configured VITE_BACKEND_URL. External URLs are left untouched.
 */
export function resolveBackendImage(url: string | null | undefined): string {
  if (!url) return ''
  // Already a relative/proxied path or data URI — use as-is.
  if (url.startsWith('/') || url.startsWith('data:')) return url
  try {
    const u = new URL(url)
    if (u.pathname.startsWith('/uploads') || u.pathname.startsWith('/outputs')) {
      return `/api${u.pathname}${u.search}`
    }
  } catch {
    /* not absolute — fall through */
  }
  return url
}
