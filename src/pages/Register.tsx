import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { GlassCard } from '../components/GlassCard'
import { AuthFormCta } from '../components/AuthFormCta'
import { AuthInputShell } from '../components/AuthInputShell'
import { Button } from '../components/Button'
import { formatFirebaseAuthError } from '../utils/firebaseAuthErrors'
import { normalizeEmail } from '../utils/email'

const MotionP = motion.p

export function Register() {
  const navigate = useNavigate()
  const { register, setError, error, isFirebaseConfigured } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await register(name, normalizeEmail(email), password)
      // Account is created as 'pending' — no session until an admin approves.
      setSubmitted(true)
    } catch (err) {
      setError(formatFirebaseAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <GlassCard>
        <h1 className="mb-2 text-center text-2xl font-bold text-[var(--ld-text)]">Request submitted</h1>
        <p className="mb-6 text-center text-sm text-[var(--ld-text-secondary)]">
          Your account for <span className="font-medium text-[var(--ld-text)]">{normalizeEmail(email)}</span> has been created and
          is <span className="font-semibold text-[var(--ld-btn-primary)]">awaiting administrator approval</span>.
          You&apos;ll be able to sign in once an admin approves your request.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login', { replace: true })}
          className="w-full rounded-xl bg-[var(--ld-btn-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--ld-btn-primary-text)] transition-opacity hover:opacity-90"
        >
          Back to sign in
        </button>
      </GlassCard>
    )
  }

  return (
    <GlassCard>
      <h1 className="mb-1 text-center text-2xl font-bold text-[var(--ld-text)]">Create account</h1>
      <p className="mb-6 text-center text-sm text-[var(--ld-text-secondary)]">
        Join Leukemia Detection for AI-assisted imaging review
      </p>
      {!isFirebaseConfigured && (
        <p className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100 [html[data-theme=light]_&]:border-amber-300 [html[data-theme=light]_&]:bg-amber-50 [html[data-theme=light]_&]:text-amber-900">
          Firebase env vars are missing. Add a <code className="font-mono font-semibold">.env</code>{' '}
          file before registering.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--ld-text-secondary)]">
            Full name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ld-text-muted)]" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="ld-input pl-10"
              placeholder="Dr. Jane Doe"
            />
          </div>
        </div>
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
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ld-input ld-input-auth pl-10 pr-10"
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 z-[1] -translate-y-1/2 text-[var(--ld-text-muted)] transition-colors hover:text-[var(--ld-text)]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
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
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </AuthFormCta>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--ld-text-secondary)]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-[var(--ld-btn-primary)] underline-offset-2 hover:opacity-90 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </GlassCard>
  )
}
