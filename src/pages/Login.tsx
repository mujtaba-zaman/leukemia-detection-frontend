import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock } from 'lucide-react'
import type { AuthLocationState } from '../../types/router'
import { useAuth } from '../hooks/useAuth'
import { GlassCard } from '../components/GlassCard'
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
      <h1 className="mb-1 text-center text-2xl font-bold text-white">Welcome back</h1>
      <p className="mb-6 text-center text-sm text-slate-400">
        Sign in to Leukemia Detection to continue analysis
      </p>
      {!isFirebaseConfigured && (
        <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Firebase env vars are missing. Copy <code className="text-cyan-300">.env.example</code> to{' '}
          <code className="text-cyan-300">.env</code> and add your project keys.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/40 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
              placeholder="you@hospital.org"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-400">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/40 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
              placeholder="••••••••"
            />
          </div>
        </div>
        {error && (
          <MotionP
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
          >
            {error}
          </MotionP>
        )}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        No account?{' '}
        <Link to="/register" className="font-medium text-cyan-400 hover:text-cyan-300">
          Register
        </Link>
      </p>
    </GlassCard>
  )
}
