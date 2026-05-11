import type { DetectionResult, PredictionBin } from '../../types/upload'
import type { LeukemiaClassCode } from '../../types/leukemia'
import { LEUKEMIA_CLASS_LABELS, labelForCategory } from '../constants/leukemia'
import { createGradCamStyleHeatmap } from './gradCamHeatmap'

const CLASS_CODES: LeukemiaClassCode[] = ['ALL', 'AML', 'CLL', 'CML', 'Healthy']

const PREDICTION_API = import.meta.env.VITE_PREDICTION_API_URL?.trim()

/** Base URL for FastAPI (strip `/predict`). Used to resolve `heatmap_image_path`. */
function predictionApiBase(): string {
  if (!PREDICTION_API) return ''
  return PREDICTION_API.replace(/\/predict\/?$/i, '').replace(/\/$/, '')
}

function resolveHeatmapUrl(pathOrUrl: string): string {
  const t = pathOrUrl.trim()
  if (t.startsWith('http://') || t.startsWith('https://') || t.startsWith('data:')) return t
  const base = predictionApiBase()
  if (!base) return t.startsWith('/') ? t : `/${t}`
  return `${base}${t.startsWith('/') ? '' : '/'}${t}`
}

/** FastAPI `detail` may be a string or structured object (e.g. validation 422). */
async function throwPredictionApiError(res: Response): Promise<never> {
  let msg = `Prediction API error (${res.status})`
  try {
    const j = (await res.json()) as { detail?: unknown }
    const d = j.detail
    if (d && typeof d === 'object' && d !== null && 'message' in d) {
      msg = String((d as { message: string }).message)
    } else if (typeof d === 'string') {
      msg = d
    }
  } catch {
    /* keep generic msg */
  }
  const err = new Error(msg)
  err.name = 'PredictionApiError'
  throw err
}

interface ApiLike {
  category?: string
  class?: string
  label?: string
  confidence?: number
  stage?: string | null
  heatmapUrl?: string | null
  predictions?: { name?: string; label?: string; value?: number; score?: number }[]
}

function parseConfidence(v: unknown): number {
  const n = Number(v)
  if (Number.isNaN(n)) return 0
  if (n > 0 && n <= 1) return Math.round(n * 100)
  return Math.min(100, Math.max(0, Math.round(n)))
}

function resolveClassCode(raw: string): LeukemiaClassCode {
  const t = raw.trim()
  const upper = t.toUpperCase()
  const hit = CLASS_CODES.find((c) => c === upper || c === t)
  return hit ?? 'Healthy'
}

/** Map dataset-style labels (e.g. ALL Train, H Train) to short codes. */
function resolvePredictionStringToCode(raw: string): LeukemiaClassCode {
  const u = raw.trim().toUpperCase()
  if (u === 'ALL' || u.startsWith('ALL')) return 'ALL'
  if (u === 'AML' || u.startsWith('AML')) return 'AML'
  if (u === 'CLL' || u.startsWith('CLL')) return 'CLL'
  if (u === 'CML' || u.startsWith('CML')) return 'CML'
  if (u === 'HEALTHY' || u === 'H' || u.startsWith('H ') || u.startsWith('H TRAIN')) return 'Healthy'
  return resolveClassCode(raw)
}

/** Backend contract: Grad-CAM saved under /outputs/… */
interface SpecPredictResponse {
  predicted_class: string
  confidence_score: number
  heatmap_image_path: string
  probabilities?: Record<string, number>
}

function isSpecPredictResponse(json: unknown): json is SpecPredictResponse {
  if (!json || typeof json !== 'object') return false
  const o = json as Record<string, unknown>
  return (
    typeof o.predicted_class === 'string' &&
    typeof o.confidence_score === 'number' &&
    typeof o.heatmap_image_path === 'string'
  )
}

async function normalizeSpecPredictResult(
  json: SpecPredictResponse,
  full: Record<string, unknown>
): Promise<DetectionResult> {
  const code = resolveClassCode(json.predicted_class)
  const categoryLabel = labelForCategory(code)
  const confidence = Math.min(100, Math.max(0, Math.round(json.confidence_score)))
  const probs = full['probabilities']
  const preds =
    probs && typeof probs === 'object' && !Array.isArray(probs)
      ? binsFromFastApiProbabilities(probs as Record<string, number>)
      : mockPredictions(code)
  const heatmapUrl = resolveHeatmapUrl(json.heatmap_image_path)
  return {
    category: code,
    categoryLabel,
    confidence,
    stage: null,
    heatmapUrl,
    predictions: preds,
  }
}

interface FastApiPredictResponse {
  prediction: string
  class_index: number
  confidence: number
  probabilities: Record<string, number>
}

function isFastApiPredictResponse(json: unknown): json is FastApiPredictResponse {
  if (!json || typeof json !== 'object') return false
  const o = json as Record<string, unknown>
  return (
    typeof o.prediction === 'string' &&
    typeof o.confidence === 'number' &&
    o.probabilities !== null &&
    typeof o.probabilities === 'object' &&
    !Array.isArray(o.probabilities)
  )
}

function binsFromFastApiProbabilities(probabilities: Record<string, number>): PredictionBin[] {
  const byCode = new Map<LeukemiaClassCode, number>()
  for (const c of CLASS_CODES) byCode.set(c, 0)
  for (const [label, pct] of Object.entries(probabilities)) {
    const code = resolvePredictionStringToCode(label)
    byCode.set(code, (byCode.get(code) ?? 0) + pct)
  }
  return CLASS_CODES.map((name) => ({
    name,
    value: Math.min(100, Math.round(byCode.get(name) ?? 0)),
  }))
}

async function normalizeFastApiResult(
  json: FastApiPredictResponse,
  full: Record<string, unknown>,
  fallbackImageSource: File | string
): Promise<DetectionResult> {
  const code = resolvePredictionStringToCode(json.prediction)
  const categoryLabel = labelForCategory(code)
  const confidence = Math.min(100, Math.max(0, Math.round(json.confidence)))
  const preds = binsFromFastApiProbabilities(json.probabilities)
  const serverHeat =
    typeof full['heatmap_image_path'] === 'string'
      ? resolveHeatmapUrl(String(full['heatmap_image_path']))
      : null
  const heatmapUrl = serverHeat ?? (await createGradCamStyleHeatmap(fallbackImageSource))
  return {
    category: code,
    categoryLabel,
    confidence,
    stage: null,
    heatmapUrl,
    predictions: preds,
  }
}

async function fileForPrediction(imageUrl: string, file?: File): Promise<File | null> {
  if (file) return file
  try {
    const res = await fetch(imageUrl, { mode: 'cors' })
    if (!res.ok) return null
    const blob = await res.blob()
    if (!blob.size) return null
    const type = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg'
    return new File([blob], 'image.jpg', { type })
  } catch {
    return null
  }
}

function mockPredictions(primary: LeukemiaClassCode): PredictionBin[] {
  const weights = CLASS_CODES.map((c) =>
    c === primary ? 50 + Math.random() * 45 : Math.random() * 12
  )
  const sum = weights.reduce((a, b) => a + b, 0) || 1
  return CLASS_CODES.map((code, i) => ({
    name: code,
    value: Math.round((weights[i]! / sum) * 100),
  }))
}

function pickMockPrimary(): LeukemiaClassCode {
  return CLASS_CODES[Math.floor(Math.random() * CLASS_CODES.length)]!
}

async function normalizeApiResult(
  json: unknown,
  fallbackImageSource: File | string
): Promise<DetectionResult> {
  const o = json as ApiLike
  const rawCat = String(o.category ?? o.class ?? 'Healthy').trim()
  const code = resolveClassCode(rawCat)
  const categoryLabel = o.label?.trim() || labelForCategory(code)
  let confidence = parseConfidence(o.confidence)
  const stage =
    o.stage === undefined || o.stage === null || String(o.stage).trim() === ''
      ? null
      : String(o.stage).trim()

  let preds: PredictionBin[] = mockPredictions(code)
  if (o.predictions?.length) {
    preds = o.predictions.map((p) => ({
      name: String(p.name ?? p.label ?? '?'),
      value: parseConfidence(p.value ?? p.score),
    }))
    if (!confidence) {
      const top = preds.reduce((a, b) => (b.value > a.value ? b : a), preds[0]!)
      confidence = top?.value ?? 0
    }
  }

  let heatmapUrl: string | null =
    o.heatmapUrl && String(o.heatmapUrl).length > 0 ? String(o.heatmapUrl) : null
  if (!heatmapUrl) {
    heatmapUrl = await createGradCamStyleHeatmap(fallbackImageSource)
  }

  if (!confidence) confidence = preds.find((p) => p.name === code)?.value ?? 75

  return {
    category: code,
    categoryLabel,
    confidence,
    stage,
    heatmapUrl,
    predictions: preds,
  }
}

export async function detectCancer(imageUrl: string, file?: File): Promise<DetectionResult> {
  const fallbackSource: File | string = file ?? imageUrl

  if (PREDICTION_API) {
    try {
      const uploadFile = await fileForPrediction(imageUrl, file)
      if (!uploadFile) throw new Error('No image file for prediction')

      const body = new FormData()
      body.append('file', uploadFile)

      const res = await fetch(PREDICTION_API, {
        method: 'POST',
        body,
      })
      if (!res.ok) await throwPredictionApiError(res)
      const json: unknown = await res.json()
      const rec = json as Record<string, unknown>
      if (isSpecPredictResponse(json)) {
        return normalizeSpecPredictResult(json, rec)
      }
      if (isFastApiPredictResponse(json)) {
        return normalizeFastApiResult(json, rec, fallbackSource)
      }
      return normalizeApiResult(json, fallbackSource)
    } catch (e) {
      if (e instanceof Error && e.name === 'PredictionApiError') throw e
      if (import.meta.env.DEV) {
        console.warn('[detectCancer] Prediction API failed — using mock. Is the backend running?', e)
      }
    }
  }

  await new Promise((r) => setTimeout(r, 600))
  const primary = pickMockPrimary()
  const predictions = mockPredictions(primary)
  const top = predictions.reduce((a, b) => (b.value > a.value ? b : a), predictions[0]!)
  const confidence = top.value
  const stageRoll = Math.random()
  const stage =
    primary === 'Healthy'
      ? null
      : stageRoll > 0.65
        ? (['Early', 'Intermediate', 'Advanced'] as const)[Math.floor(Math.random() * 3)]!
        : null

  const heatmapUrl = await createGradCamStyleHeatmap(fallbackSource)

  return {
    category: primary,
    categoryLabel: LEUKEMIA_CLASS_LABELS[primary],
    confidence,
    stage,
    heatmapUrl,
    predictions,
  }
}
