import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'
import type { PatientInfo } from '../../types/upload'
import { uploadImageFile } from './uploadImageApi'
import { detectCancer } from '../utils/detectCancer'

export interface UploadUser {
  uid: string
  email: string
  name: string
}

export interface UploadAnalyzeResult {
  id: string
  imageUrl: string
  result: Awaited<ReturnType<typeof detectCancer>>
}

export async function uploadAndAnalyze(
  file: File,
  user: UploadUser,
  patient: PatientInfo,
): Promise<UploadAnalyzeResult> {
  if (!db) throw new Error('Firestore is not available')

  const imageUrl = await uploadImageFile(file)
  const result = await detectCancer(imageUrl, file)

  const docRef = await addDoc(collection(db, 'uploads'), {
    userId: user.uid,
    userEmail: user.email,
    userName: user.name || user.email,
    imageUrl,
    patient,
    result,
    createdAt: serverTimestamp(),
  })

  await addDoc(collection(db, 'activity'), {
    type: 'image_uploaded',
    userId: user.uid,
    userName: user.name || user.email,
    userEmail: user.email,
    imageUrl,
    resultCategory: result.category,
    uploadId: docRef.id,
    createdAt: serverTimestamp(),
  })

  return { id: docRef.id, imageUrl, result }
}
