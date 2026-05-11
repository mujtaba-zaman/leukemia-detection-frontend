import type { DetectionResult } from '../../types/upload'
import { labelForCategory } from '../constants/leukemia'

export function coerceDetectionResult(raw: unknown): DetectionResult | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Partial<DetectionResult>
  if (typeof o.category !== 'string' || typeof o.confidence !== 'number') return null
  const predictions = Array.isArray(o.predictions)
    ? o.predictions.map((p) =>
        p && typeof p === 'object' && typeof (p as { name?: string }).name === 'string'
          ? {
              name: String((p as { name: string }).name),
              value: Number((p as { value?: number }).value ?? 0),
            }
          : { name: '?', value: 0 }
      )
    : []
  return {
    category: o.category,
    categoryLabel: typeof o.categoryLabel === 'string' ? o.categoryLabel : labelForCategory(o.category),
    confidence: o.confidence,
    stage:
      o.stage === undefined || o.stage === null
        ? null
        : String(o.stage).trim() === ''
          ? null
          : String(o.stage),
    heatmapUrl: typeof o.heatmapUrl === 'string' && o.heatmapUrl.length > 0 ? o.heatmapUrl : null,
    predictions,
  }
}
