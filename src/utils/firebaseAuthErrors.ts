/** Maps Firebase Auth errors (including REST CONFIGURATION_NOT_FOUND) to actionable text. */
export function formatFirebaseAuthError(error: unknown): string {
  if (!error) return 'Something went wrong.'
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : ''
  const msg =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : String(error)

  switch (code) {
    case 'auth/invalid-email':
      return 'That email address is not valid.'
    case 'auth/user-disabled':
      return 'This account has been disabled.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.'
    case 'auth/email-already-in-use':
      return 'This email is already registered. If your account was removed, please contact the administrator to restore it (a removed email cannot be reused).'
    case 'auth/weak-password':
      return 'Password is too weak (use at least 6 characters).'
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait and try again.'
  }

  if (
    code === 'auth/configuration-not-found' ||
    code === 'auth/invalid-api-key' ||
    msg.includes('CONFIGURATION_NOT_FOUND')
  ) {
    return [
      'Firebase Authentication is not set up for this API key/project, or the key does not belong to this Firebase app.',
      'Fix: Firebase Console → Authentication → open the tab and click Get started (enable Auth).',
      'Then Authentication → Sign-in method → enable Email/Password.',
      'Confirm Project settings → General → Your apps uses the same apiKey, appId, and projectId as your .env.',
      'If it still fails: Google Cloud Console → APIs & Services → enable "Identity Toolkit API" for this project.',
    ].join(' ')
  }

  return msg || 'Authentication failed.'
}
