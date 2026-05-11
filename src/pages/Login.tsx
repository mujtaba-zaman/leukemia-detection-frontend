import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock } from 'lucide-react'
import type { AuthLocationState } from '../../types/router'
import { useAuth } from '../hooks/useAuth'
import { GlassCard } from '../components/GlassCard'
import { AuthFormCta } from '../components/AuthFormCta'
import { AuthInputShell } from '../components/AuthInputShell'
import { Button } from '../components/Button'
import { formatFirebaseAuthError } from '../utils/firebaseAuthErrors'

const MotionP = motion.p

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, setError, error, isFirebaseConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const from =
    (location.state as AuthLocationState | null)?.from?.pathname ?? '/dashboard'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const role = await login(email, password)
      const dest = role === 'admin' ? '/admin' : from
      navigate(dest, { replace: true })
    } catch (err) {
      setError(formatFirebaseAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <GlassCard>
      <h1 className="mb-1 text-center text-2xl font-bold text-[var(--ld-text)]">Welcome back</h1>
      <p className="mb-6 text-center text-sm text-[var(--ld-text-secondary)]">
        Sign in to Leukemia Detection to continue analysis
      </p>
      {!isFirebaseConfigured && (
        <p className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100 [html[data-theme=light]_&]:border-amber-300 [html[data-theme=light]_&]:bg-amber-50 [html[data-theme=light]_&]:text-amber-900">
          Firebase env vars are missing. Copy <code className="font-mono font-semibold">.env.example</code>{' '}
          to <code className="font-mono font-semibold">.env</code> and add your project keys.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">
            Email
          </label>
          <AuthInputShell>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="ld-input ld-input-auth pl-10"
                placeholder="you@hospital.org"
              />
            </div>
          </AuthInputShell>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">
            Password
          </label>
          <AuthInputShell>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ld-input ld-input-auth pl-10"
                placeholder="••••••••"
              />
            </div>
          </AuthInputShell>
        </div>
        {error && (
          <MotionP
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-[color:var(--ld-danger-border)] bg-[var(--ld-danger-bg)] px-3 py-2 text-xs text-[var(--ld-danger-text)]"
          >
            {error}
          </MotionP>
        )}
        <AuthFormCta>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </AuthFormCta>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--ld-text-secondary)]">
        No account?{' '}
        <Link
          to="/register"
          className="font-medium text-[var(--ld-btn-primary)] underline-offset-2 hover:opacity-90 hover:underline"
        >
          Register
        </Link>
      </p>
    </GlassCard>
  )
}
