import type { Timestamp } from 'firebase/firestore'

export type ActivityEventType = 'user_registered' | 'image_uploaded'

export interface ActivityRecord {
  id: string
  type: ActivityEventType
  userId: string
  userName?: string
  userEmail?: string
  imageUrl?: string
  resultCategory?: string
  uploadId?: string
  createdAt?: Timestamp
}
