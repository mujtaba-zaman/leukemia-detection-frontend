import type { Timestamp } from 'firebase/firestore'

export type UserRole = 'user' | 'admin'

/** Account approval state. Missing on legacy docs → treated as 'approved'. */
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'removed'

/** Firestore `users/{uid}` document shape */
export interface UserProfile {
  id: string
  uid: string
  name: string
  email: string
  role: UserRole
  status?: UserStatus
  createdAt?: Timestamp
}
