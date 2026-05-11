import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Upload, FileBarChart, Target, Percent } from 'lucide-react'
import type { Timestamp } from 'firebase/firestore'
import { db } from '../../services/firebase'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import type { DetectionResult } from '../../../types/upload'

const MotionDiv = motion.div

interface UploadRow {
  id: string
  createdAt?: Timestamp
  result?: DetectionResult
}

interface DashboardStats {
  total: number
  reports: number
  lastScore: number
  accuracy: number
}

export function Dashboard() {
  const { user } = useAuth()
  const { theme } = useTheme()
  const isLight = theme === 'light'
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user?.uid || !db) {
        setLoading(false)
        return
      }
      setErr(null)
      try {
        const q = query(collection(db, 'uploads'), where('userId', '==', user.uid))
        const snap = await getDocs(q)
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() } as UploadRow))
        rows.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0
          const tb = b.createdAt?.toMillis?.() ?? 0
          return tb - ta
        })
        const total = rows.length
        const reports = rows.filter((r) => r.result).length
        const last = rows[0]
        const lastScore = last?.result?.confidence ?? 0
        const accuracy = 94.2
        if (!cancelled) setStats({ total, reports, lastScore, accuracy })
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : 'Failed to load stats')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [user?.uid])

  if (loading) return <LoadingScreen label="Loading dashboard…" />
  if (err) {
    return (
      <GlassCard>
        <p className="text-sm text-[var(--ld-danger-text)]">{err}</p>
      </GlassCard>
    )
  }

  const cards: {
    label: string
    value: string | number
    icon: LucideIcon
    sub: string
  }[] = [
    {
      label: 'Total Uploads',
      value: stats?.total ?? 0,
      icon: Upload,
      sub: 'All time',
    },
    {
      label: 'Reports Generated',
      value: stats?.reports ?? 0,
      icon: FileBarChart,
      sub: 'With AI output',
    },
    {
      label: 'Last Result Score',
      value: stats?.lastScore != null ? `${stats.lastScore}%` : '—',
      icon: Target,
      sub: 'Latest confidence',
    },
    {
      label: 'Accuracy %',
      value: `${stats?.accuracy ?? 94.2}%`,
      icon: Percent,
      sub: 'Model benchmark (mock)',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <MotionDiv initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--ld-text)]">Dashboard</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">
          Overview of your imaging activity and latest AI signals
        </p>
      </MotionDiv>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <GlassCard key={c.label} className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[var(--ld-btn-primary)]/10 blur-2xl" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
                  {c.label}
                </p>
                <p
                  className="mt-3 bg-gradient-to-r from-[var(--ld-bar-start)] to-[var(--ld-bar-end)] bg-clip-text text-3xl font-bold tabular-nums text-transparent [filter:drop-shadow(var(--ld-metric-dropshadow))]"
                >
                  {c.value}
                </p>
                <p className="mt-1 text-xs text-[var(--ld-text-muted)]">{c.sub}</p>
              </div>
              <div className="rounded-xl border border-[var(--ld-card-border)] bg-[var(--ld-page-secondary)] p-2.5 text-[var(--ld-btn-primary)]">
                <c.icon className="h-5 w-5" />
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
      <GlassCard className="mt-8">
        <h2 className="text-lg font-semibold text-[var(--ld-text)]">Quick actions</h2>
        <p className="mt-1 text-sm text-[var(--ld-text-secondary)]">
          Upload a new scan or review your latest results.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/upload"
            className={
              isLight
                ? 'inline-flex rounded-xl bg-[var(--ld-btn-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--ld-btn-primary-text)] shadow-[var(--ld-btn-primary-glow)] transition-[box-shadow,background-color] duration-300 hover:bg-[var(--ld-btn-primary-hover)] hover:shadow-[var(--ld-btn-primary-glow-hover)]'
                : 'inline-flex rounded-xl bg-gradient-to-br from-[#00C2FF] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--ld-btn-primary-glow)] transition-[box-shadow,filter] duration-300 hover:shadow-[var(--ld-btn-primary-glow-hover)] hover:brightness-[1.06]'
            }
          >
            Upload image
          </Link>
          <Link
            to="/results"
            className={
              isLight
                ? 'inline-flex rounded-xl border border-[color:var(--ld-input-border)] bg-[var(--ld-btn-secondary)] px-5 py-2.5 text-sm font-semibold text-[var(--ld-btn-secondary-text)] transition-colors duration-300 hover:bg-[var(--ld-btn-secondary-hover)]'
                : 'inline-flex rounded-xl border border-[color:var(--ld-btn-ghost-border)] bg-transparent px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[var(--ld-btn-secondary-hover)]'
            }
          >
            View results
          </Link>
        </div>
      </GlassCard>
    </div>
  )
}
