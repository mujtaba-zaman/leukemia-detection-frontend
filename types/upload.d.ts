/** Mock / model prediction bucket for charts */
export interface PredictionBin {
  name: string
  value: number
}

export interface DetectionResult {
  category: string
  confidence: number
  predictions: PredictionBin[]
}

/** Firestore `uploads/{id}` document (client shape) */
export interface UploadRecord {
  id: string
  userId: string
  userEmail?: string
  userName?: string
  imageUrl: string
  result: DetectionResult
  createdAt?: import('firebase/firestore').Timestamp
}

/** Partial document from Firestore for admin lists / analytics */
export interface UploadFirestoreRow {
  id: string
  userId?: string
  userEmail?: string
  userName?: string
  imageUrl?: string
  result?: Partial<DetectionResult> & { category?: string }
  createdAt?: import('firebase/firestore').Timestamp
}
