import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Loader2, Bell, Moon } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { GlassCard } from '../../components/GlassCard'
import { Button } from '../../components/Button'
import { ChangePasswordCard } from '../../components/ChangePasswordCard'
import { ThemeToggle } from '../../components/ThemeToggle'
import { useNotificationPref } from '../../hooks/useNotificationPref'

const MotionDiv = motion.div

export function AdminSettings() {
  const { user, profile, updateUserProfile } = useAuth()
  const { theme } = useTheme()
  const { enabled: notifs, toggle: toggleNotifs } = useNotificationPref()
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
      setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Update failed' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">Settings</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">Manage your admin profile and preferences</p>
      </MotionDiv>

      <GlassCard>
        <h2 className="text-lg font-semibold text-[var(--ld-text)]">Profile</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="ld-input pl-10" />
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
                className="ld-input pl-10 cursor-not-allowed opacity-90"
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

      <div className="mt-6">
        <ChangePasswordCard />
      </div>

      <GlassCard className="mt-6">
        <h2 className="text-lg font-semibold text-[var(--ld-text)]">Preferences</h2>
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-[var(--ld-btn-primary)]" />
            <span className="text-[var(--ld-text)]">Notifications</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={notifs}
            onClick={() => toggleNotifs(!notifs)}
            className={[
              'relative h-6 w-11 rounded-full transition-colors duration-300',
              notifs ? 'bg-[var(--ld-btn-primary)]' : 'bg-[var(--ld-card-border)]',
            ].join(' ')}
          >
            <span
              className={[
                'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all duration-300',
                notifs ? 'left-[1.375rem]' : 'left-0.5',
              ].join(' ')}
            />
          </button>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-[var(--ld-card-border)] pt-6">
          <div className="flex items-center gap-3">
            <Moon className="h-5 w-5 text-[var(--ld-btn-primary)]" />
            <span className="text-[var(--ld-text)]">Theme ({theme})</span>
          </div>
          <ThemeToggle />
        </div>
      </GlassCard>
    </div>
  )
}
