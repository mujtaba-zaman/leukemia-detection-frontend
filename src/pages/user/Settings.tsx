import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { GlassCard } from '../../components/GlassCard'
import { Button } from '../../components/Button'

const MotionDiv = motion.div

export function Settings() {
  const { user, profile, updateUserProfile } = useAuth()
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  useEffect(() => {
    setName(profile?.name || user?.displayName || '')
  }, [profile?.name, user?.displayName])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    try {
      await updateUserProfile(name.trim())
      setMsg({ type: 'ok', text: 'Profile updated.' })
    } catch (err) {
      setMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Update failed',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">Settings</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">Manage your profile information</p>
      </MotionDiv>
      <GlassCard>
        <h2 className="text-lg font-semibold text-[var(--ld-text)]">User profile</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="ld-input" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
              <input
                type="email"
                readOnly
                value={user?.email ?? ''}
                className="ld-input cursor-not-allowed opacity-90"
              />
            </div>
            <p className="mt-1 text-xs text-[var(--ld-text-muted)]">Email is managed by Firebase Auth</p>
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
                Saving…
              </>
            ) : (
              'Update profile'
            )}
          </Button>
        </form>
      </GlassCard>
    </div>
  )
}
