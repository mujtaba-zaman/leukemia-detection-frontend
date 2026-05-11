/** Patient demographics for analysis reports (stored with each upload). */
export interface PatientInfo {
  fullName: string
  patientId: string
  age: number
  gender: string
  bloodGroup: string
  contactNumber: string
  hospitalName: string
  /** ISO date string YYYY-MM-DD from date input */
  testDate: string
  doctorName?: string
  symptomsNotes?: string
}

/** Mock / model prediction bucket for charts */
export interface PredictionBin {
  name: string
  value: number
}

/** Full model output for a blood-smear analysis */
export interface DetectionResult {
  /** Short class label, e.g. ALL, AML, Healthy */
  category: string
  /** Full disease name for UI */
  categoryLabel: string
  /** Model confidence 0–100 */
  confidence: number
  /** Severity / stage when provided by the model; otherwise null */
  stage: string | null
  /** Grad-CAM or saliency image (URL or data URL); null if unavailable */
  heatmapUrl: string | null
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
  patient?: PatientInfo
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
  patient?: PatientInfo
  createdAt?: import('firebase/firestore').Timestamp
}
