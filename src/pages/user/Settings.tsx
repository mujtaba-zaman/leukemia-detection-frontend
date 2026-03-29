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
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-slate-400">Manage your profile information</p>
      </MotionDiv>
      <GlassCard>
        <h2 className="text-lg font-semibold text-white">User profile</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-white focus:border-cyan-400/40 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                readOnly
                value={user?.email ?? ''}
                className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-3 text-sm text-slate-400"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">Email is managed by Firebase Auth</p>
          </div>
          {msg && (
            <p
              className={
                msg.type === 'ok'
                  ? 'text-sm text-emerald-400'
                  : 'text-sm text-red-300'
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
