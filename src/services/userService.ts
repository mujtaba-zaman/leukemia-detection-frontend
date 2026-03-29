import { collection, doc, getDocs, updateDoc } from 'firebase/firestore'
import type { UserProfile } from '../../types/user'
import type { UserRole } from '../../types/user'
import { db } from './firebase'

export async function updateUserRole(targetUid: string, role: UserRole): Promise<void> {
  if (!db) throw new Error('Firestore is not available')
  if (role !== 'user' && role !== 'admin') throw new Error('Invalid role')
  await updateDoc(doc(db, 'users', targetUid), { role })
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  if (!db) throw new Error('Firestore is not available')
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserProfile))
}
