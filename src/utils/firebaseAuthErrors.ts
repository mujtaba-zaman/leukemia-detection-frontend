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
