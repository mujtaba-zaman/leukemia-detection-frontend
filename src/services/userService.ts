import { collection, doc, getDocs, updateDoc } from 'firebase/firestore'
import type { UserProfile } from '../../types/user'
import type { UserRole, UserStatus } from '../../types/user'
import { db } from './firebase'

export async function updateUserRole(targetUid: string, role: UserRole): Promise<void> {
  if (!db) throw new Error('Firestore is not available')
  if (role !== 'user' && role !== 'admin') throw new Error('Invalid role')
  await updateDoc(doc(db, 'users', targetUid), { role })
}

export async function updateUserStatus(targetUid: string, status: UserStatus): Promise<void> {
  if (!db) throw new Error('Firestore is not available')
  if (status !== 'pending' && status !== 'approved' && status !== 'rejected') {
    throw new Error('Invalid status')
  }
  await updateDoc(doc(db, 'users', targetUid), { status })
}

/**
 * Soft-removes a user: marks the profile `status: 'removed'` instead of deleting
 * it. Their login is blocked at the app layer (login refuses a session for a
 * removed account). We keep the doc so the account can be restored and so the
 * email stays recognizable — fully deleting the Firebase Auth record would need
 * the server-side Admin SDK, which isn't available from the client.
 */
export async function deleteUser(targetUid: string): Promise<void> {
  if (!db) throw new Error('Firestore is not available')
  await updateDoc(doc(db, 'users', targetUid), { status: 'removed' })
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  if (!db) throw new Error('Firestore is not available')
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserProfile))
}
