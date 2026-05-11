import type { LeukemiaClassCode } from '../../types/leukemia'

export const LEUKEMIA_CLASS_LABELS: Record<LeukemiaClassCode, string> = {
  ALL: 'Acute Lymphoblastic Leukemia',
  AML: 'Acute Myeloid Leukemia',
  CLL: 'Chronic Lymphocytic Leukemia',
  CML: 'Chronic Myeloid Leukemia',
  Healthy: 'Healthy',
}

const CODES = new Set<string>(Object.keys(LEUKEMIA_CLASS_LABELS))

export function isLeukemiaClassCode(s: string): s is LeukemiaClassCode {
  return CODES.has(s)
}

/** Resolve display label from model output (code or unknown string). */
export function labelForCategory(category: string): string {
  const t = category.trim()
  const upper = t.toUpperCase()
  if (isLeukemiaClassCode(upper)) return LEUKEMIA_CLASS_LABELS[upper]
  if (isLeukemiaClassCode(t)) return LEUKEMIA_CLASS_LABELS[t]
  return category
}
