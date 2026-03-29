import { useCallback, useEffect, useMemo, useState } from 'react'
import type { User } from 'firebase/auth'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import type { DocumentData, DocumentSnapshot } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../services/firebase'
import { AuthContext } from './auth-context'
import type { AuthProviderProps } from '../../types/auth'
import type { AuthContextValue } from '../../types/auth'
import type { UserProfile } from '../../types/user'
import type { UserRole } from '../../types/user'

function roleFromData(data: UserProfile | null | undefined): UserRole {
  return data?.role === 'admin' ? 'admin' : 'user'
}

function snapshotToProfile(snap: DocumentSnapshot<DocumentData>): UserProfile | null {
  if (!snap.exists()) return null
  const data = snap.data()
  return {
    id: snap.id,
    uid: String(data.uid ?? ''),
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    role: data.role === 'admin' ? 'admin' : 'user',
    createdAt: data.createdAt as UserProfile['createdAt'],
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(() => !!(isFirebaseConfigured && auth))
  const [error, setError] = useState<string | null>(null)

  const loadProfile = useCallback(async (uid: string): Promise<UserRole> => {
    if (!isFirebaseConfigured || !uid || !db) {
      setProfile(null)
      return 'user'
    }
    try {
      const snap = await getDoc(doc(db, 'users', uid))
      const p = snapshotToProfile(snap)
      setProfile(p)
      return roleFromData(p)
    } catch {
      setProfile(null)
      return 'user'
    }
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    const unsub = onAuthStateChanged(auth, async (u) => {
      setError(null)
      setUser(u)
      if (u) await loadProfile(u.uid)
      else setProfile(null)
      setLoading(false)
    })
    return () => unsub()
  }, [loadProfile])

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<UserRole> => {
      setError(null)
      if (!isFirebaseConfigured || !auth || !db) {
        const msg = 'Firebase is not configured. Add a .env file with your keys.'
        setError(msg)
        throw new Error(msg)
      }
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email: email.trim(),
        role: 'user',
        createdAt: serverTimestamp(),
      })
      await setDoc(doc(db, 'activity', `reg_${cred.user.uid}`), {
        type: 'user_registered',
        userId: cred.user.uid,
        userName: name,
        userEmail: email.trim(),
        createdAt: serverTimestamp(),
      })
      return loadProfile(cred.user.uid)
    },
    [loadProfile]
  )

  const login = useCallback(
    async (email: string, password: string): Promise<UserRole> => {
      setError(null)
      if (!isFirebaseConfigured || !auth || !db) {
        const msg = 'Firebase is not configured. Add a .env file with your keys.'
        setError(msg)
        throw new Error(msg)
      }
      const cred = await signInWithEmailAndPassword(auth, email, password)
      return loadProfile(cred.user.uid)
    },
    [loadProfile]
  )

  const logout = useCallback(async () => {
    setError(null)
    if (!isFirebaseConfigured || !auth) return
    await signOut(auth)
    setProfile(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (user?.uid) await loadProfile(user.uid)
  }, [user, loadProfile])

  const updateUserProfile = useCallback(
    async (name: string) => {
      if (!user || !isFirebaseConfigured || !auth || !db) return
      await updateProfile(user, { displayName: name })
      await setDoc(doc(db, 'users', user.uid), { name }, { merge: true })
      await loadProfile(user.uid)
    },
    [user, loadProfile]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      error,
      setError,
      isFirebaseConfigured,
      register,
      login,
      logout,
      refreshProfile,
      updateUserProfile,
    }),
    [
      user,
      profile,
      loading,
      error,
      register,
      login,
      logout,
      refreshProfile,
      updateUserProfile,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
