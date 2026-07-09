import type { User } from 'firebase/auth'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { UserProfile } from './user'

export type AuthRole = 'user' | 'admin'

export interface AuthContextValue {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  error: string | null
  setError: Dispatch<SetStateAction<string | null>>
  isFirebaseConfigured: boolean
  register: (name: string, email: string, password: string) => Promise<AuthRole>
  login: (email: string, password: string) => Promise<AuthRole>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
  updateUserProfile: (name: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
}

export interface AuthProviderProps {
  children: ReactNode
}
