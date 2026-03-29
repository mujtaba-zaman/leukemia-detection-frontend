import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Upload, FileBarChart, Target, Percent } from 'lucide-react'
import type { Timestamp } from 'firebase/firestore'
import { db } from '../../services/firebase'
import { useAuth } from '../../hooks/useAuth'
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
        <p className="text-sm text-red-300">{err}</p>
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
        <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
        <p className="mt-1 text-slate-400">
          Overview of your imaging activity and latest AI signals
        </p>
      </MotionDiv>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <GlassCard key={c.label} className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-cyan-500/10 blur-2xl" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {c.label}
                </p>
                <p className="mt-3 bg-gradient-to-r from-[#00F5FF] to-[#3B82F6] bg-clip-text text-3xl font-bold tabular-nums text-transparent drop-shadow-[0_0_12px_rgba(0,245,255,0.35)]">
                  {c.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-cyan-400">
                <c.icon className="h-5 w-5" />
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
      <GlassCard className="mt-8">
        <h2 className="text-lg font-semibold text-white">Quick actions</h2>
        <p className="mt-1 text-sm text-slate-400">
          Upload a new scan or review your latest results.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/upload"
            className="rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-[#0A0F1C] shadow-[0_0_20px_rgba(0,245,255,0.25)] transition hover:shadow-[0_0_28px_rgba(0,245,255,0.4)]"
          >
            Upload image
          </Link>
          <Link
            to="/results"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/30 hover:bg-white/10"
          >
            View results
          </Link>
        </div>
      </GlassCard>
    </div>
  )
}
