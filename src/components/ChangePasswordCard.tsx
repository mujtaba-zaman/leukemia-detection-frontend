import { useState } from 'react'
import { Lock, KeyRound, Loader2 } from 'lucide-react'
import { GlassCard } from './GlassCard'
import { Button } from './Button'
import { useAuth } from '../hooks/useAuth'
import { formatFirebaseAuthError } from '../utils/firebaseAuthErrors'

/** Change-password form (reauth + update). Shared by user & admin settings. */
export function ChangePasswordCard() {
  const { changePassword } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    if (next.length < 6) {
      setMsg({ type: 'err', text: 'New password must be at least 6 characters.' })
      return
    }
    if (next !== confirm) {
      setMsg({ type: 'err', text: 'New password and confirmation do not match.' })
      return
    }
    setSaving(true)
    try {
      await changePassword(current, next)
      setMsg({ type: 'ok', text: 'Password updated successfully.' })
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (err) {
      setMsg({ type: 'err', text: formatFirebaseAuthError(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <GlassCard>
      <h2 className="text-lg font-semibold text-[var(--ld-text)]">Change password</h2>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">
            Current password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className="ld-input pl-10"
              placeholder="••••••••"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">
            New password
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              className="ld-input pl-10"
              placeholder="At least 6 characters"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">
            Confirm new password
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="ld-input pl-10"
              placeholder="Re-enter new password"
            />
          </div>
        </div>
        {msg && (
          <p
            className={
              msg.type === 'ok'
                ? 'text-sm text-emerald-500 [html[data-theme=dark]_&]:text-emerald-400'
                : 'text-sm text-[var(--ld-danger-text)]'
            }
          >
            {msg.text}
          </p>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Updating…
            </>
          ) : (
            'Update password'
          )}
        </Button>
      </form>
    </GlassCard>
  )
}
