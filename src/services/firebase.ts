import { initializeApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import { getAuth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'
import { initializeFirestore } from 'firebase/firestore'
import type { FirebaseStorage } from 'firebase/storage'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const missing = Object.entries(firebaseConfig).filter(([, v]) => !v)
export const isFirebaseConfigured = missing.length === 0

const app = initializeApp(firebaseConfig)
export const auth: Auth = getAuth(app)
// `ignoreUndefinedProperties` lets us write objects whose optional fields
// (e.g. `patient.doctorName`, `patient.symptomsNotes`) are typed as
// `string | undefined` without Firestore throwing on undefined values.
export const db: Firestore = initializeFirestore(app, { ignoreUndefinedProperties: true })
export const storage: FirebaseStorage = getStorage(app)
