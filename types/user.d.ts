import type { Timestamp } from 'firebase/firestore'

export type UserRole = 'user' | 'admin'

/** Firestore `users/{uid}` document shape */
export interface UserProfile {
  id: string
  uid: string
  name: string
  email: string
  role: UserRole
  createdAt?: Timestamp
}
