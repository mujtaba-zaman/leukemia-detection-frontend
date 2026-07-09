import { useCallback, useEffect, useState } from 'react'

const KEY = 'lds-notifications-enabled'

/** Local notification on/off preference, persisted in localStorage. */
export function useNotificationPref() {
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === 'false') setEnabled(false)
    } catch {
      /* ignore */
    }
  }, [])

  const toggle = useCallback((next: boolean) => {
    setEnabled(next)
    try {
      localStorage.setItem(KEY, next ? 'true' : 'false')
    } catch {
      /* ignore */
    }
  }, [])

  return { enabled, toggle }
}
