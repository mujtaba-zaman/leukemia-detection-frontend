import { deleteField, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, isFirebaseConfigured, storage } from './firebase'

const ABOUT_TEAM_DOC = doc(db, 'about', 'team')

/** Must match Firestore `isAboutTeamEditor` emails. */
export const TEAM_PROFILE_EMAILS = new Set([
  'syedmujtabaarif@gmail.com',
  'minhalzehra@gmail.com',
])

export function canEditTeamProfile(email: string | null | undefined): boolean {
  if (!email) return false
  return TEAM_PROFILE_EMAILS.has(email.trim().toLowerCase())
}

export type TeamPhotoUrls = Record<string, string>

export function subscribeTeamPhotoUrls(
  onNext: (urls: TeamPhotoUrls) => void,
  onError?: (e: Error) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    onNext({})
    return () => {}
  }
  return onSnapshot(
    ABOUT_TEAM_DOC,
    (snap) => {
      const data = snap.data() as { photoUrls?: TeamPhotoUrls } | undefined
      onNext(data?.photoUrls ?? {})
    },
    (err) => onError?.(err instanceof Error ? err : new Error(String(err))),
  )
}

export async function uploadTeamProfilePhoto(uid: string, email: string, file: File): Promise<string> {
  if (!isFirebaseConfigured || !storage || !db) {
    throw new Error('Firebase is not configured.')
  }
  const normalized = email.trim().toLowerCase()
  if (!TEAM_PROFILE_EMAILS.has(normalized)) {
    throw new Error('Only team members can upload a profile photo.')
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.')
  }

  // Single canonical object per user so replace/delete never leaves orphan files.
  const storageRef = ref(storage, `team-photos/${uid}/profile`)
  const contentType = file.type && file.type.startsWith('image/') ? file.type : 'image/jpeg'
  await uploadBytes(storageRef, file, { contentType })
  const url = await getDownloadURL(storageRef)

  await setDoc(
    ABOUT_TEAM_DOC,
    {
      photoUrls: { [normalized]: url },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )

  return url
}

/** Removes all objects in `team-photos/{uid}/` and clears this member's URL in Firestore. */
export async function removeTeamProfilePhoto(uid: string, email: string): Promise<void> {
  if (!isFirebaseConfigured || !storage || !db) {
    throw new Error('Firebase is not configured.')
  }
  const normalized = email.trim().toLowerCase()
  if (!TEAM_PROFILE_EMAILS.has(normalized)) {
    throw new Error('Only team members can remove a profile photo.')
  }

  const storageRef = ref(storage, `team-photos/${uid}/profile`)
  try {
    await deleteObject(storageRef)
  } catch {
    // Object may not exist (e.g. legacy path or already cleared).
  }

  try {
    await updateDoc(ABOUT_TEAM_DOC, {
      [`photoUrls.${normalized}`]: deleteField(),
      updatedAt: serverTimestamp(),
    })
  } catch {
    // Doc may not exist yet; storage cleanup is enough.
  }
}
