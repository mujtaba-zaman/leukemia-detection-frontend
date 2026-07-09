/**
 * Base URL for the FastAPI backend.
 *
 * - In development, VITE_BACKEND_URL is usually unset and requests go through the
 *   Vite dev proxy at `/api` (see vite.config.ts).
 * - In production (e.g. Vercel), set VITE_BACKEND_URL to the deployed API origin
 *   (e.g. https://<user>-leukemia-detection-backend.hf.space). There is no dev
 *   proxy in a static build, so we call the backend directly.
 */
const RAW = import.meta.env.VITE_BACKEND_URL?.trim() ?? ''

/** Absolute backend origin, no trailing slash. Empty string ⇒ use the `/api` dev proxy. */
export const API_ORIGIN = RAW.replace(/\/$/, '')

/** Build a URL for a backend path. Uses the real origin in prod, `/api` proxy in dev. */
export function apiUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  return API_ORIGIN ? `${API_ORIGIN}${p}` : `/api${p}`
}
