import type { DetectionResult } from '../../types/upload'

/** Mock AI detection — replace with a real model / Cloud Function later. */
export async function detectCancer(_imageUrl: string): Promise<DetectionResult> {
  void _imageUrl
  await new Promise((r) => setTimeout(r, 800))
  return {
    category: 'Lung Cancer',
    confidence: 87,
    predictions: [
      { name: 'Lung', value: 87 },
      { name: 'Skin', value: 8 },
      { name: 'Normal', value: 5 },
    ],
  }
}
