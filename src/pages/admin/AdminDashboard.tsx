import { useEffect, useMemo, useState } from 'react'
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Users, ImageIcon, ShieldAlert, Gauge } from 'lucide-react'
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { db } from '../../services/firebase'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import { useTheme } from '../../hooks/useTheme'
import { getChartTheme } from '../../utils/chartTheme'
import {
  labelForCategory,
  LEUKEMIA_CLASS_CODES,
  normalizeLeukemiaCategory,
} from '../../constants/leukemia'
import type { LeukemiaClassCode } from '../../../types/leukemia'
import type { UploadFirestoreRow } from '../../../types/upload'

interface LeukemiaPieSlice {
  code: LeukemiaClassCode
  name: string
  value: number
}

const MotionDiv = motion.div

const PIE_COLORS: Record<LeukemiaClassCode, string> = {
  ALL: '#00F5FF',
  AML: '#8B5CF6',
  CLL: '#3B82F6',
  CML: '#F59E0B',
  Healthy: '#10B981',
}

function lastNDates(n: number): Date[] {
  const out: Date[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    d.setHours(0, 0, 0, 0)
    out.push(d)
  }
  return out
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function AdminDashboard() {
  const { theme } = useTheme()
  const chart = useMemo(() => getChartTheme(theme), [theme])
  const [uploads, setUploads] = useState<UploadFirestoreRow[]>([])
  const [userCount, setUserCount] = useState<number | null>(null)
  const [uploadCount, setUploadCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!db) {
        setLoading(false)
        return
      }
      try {
        const q = query(
          collection(db, 'uploads'),
          orderBy('createdAt', 'desc'),
          limit(300)
        )
        const snap = await getDocs(q)
        const rows: UploadFirestoreRow[] = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
        if (!cancelled) setUploads(rows)

        // Exact totals via aggregate counts (cheap, don't read every doc).
        try {
          const [usersAgg, uploadsAgg] = await Promise.all([
            getCountFromServer(collection(db, 'users')),
            getCountFromServer(collection(db, 'uploads')),
          ])
          if (!cancelled) {
            setUserCount(usersAgg.data().count)
            setUploadCount(uploadsAgg.data().count)
          }
        } catch {
          // Aggregate not available (older SDK/rules) — fall back to loaded page length.
          if (!cancelled) {
            setUserCount(null)
            setUploadCount(rows.length)
          }
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : 'Failed to load analytics')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const trendData = useMemo(() => {
    const days = lastNDates(7)
    const keys = new Set(days.map(dayKey))
    const counts: Record<string, number> = {}
    keys.forEach((k) => {
      counts[k] = 0
    })
    uploads.forEach((u) => {
      if (!u.createdAt?.toDate) return
      const k = dayKey(u.createdAt.toDate())
      if (counts[k] !== undefined) counts[k] += 1
    })
    return days.map((d) => ({
      label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      uploads: counts[dayKey(d)] ?? 0,
    }))
  }, [uploads])

  const pieData = useMemo((): LeukemiaPieSlice[] => {
    const counts: Record<LeukemiaClassCode, number> = {
      ALL: 0,
      AML: 0,
      CLL: 0,
      CML: 0,
      Healthy: 0,
    }
    uploads.forEach((u) => {
      const code = normalizeLeukemiaCategory(u.result?.category)
      counts[code] += 1
    })
    return LEUKEMIA_CLASS_CODES.filter((code) => counts[code] > 0).map((code) => ({
      name: labelForCategory(code),
      value: counts[code],
      code,
    }))
  }, [uploads])

  const kpis = useMemo(() => {
    const scored = uploads.filter((u) => typeof u.result?.confidence === 'number')
    const leukemiaCases = uploads.filter(
      (u) => normalizeLeukemiaCategory(u.result?.category) !== 'Healthy' && u.result?.category,
    ).length
    const avgConfidence = scored.length
      ? Math.round(scored.reduce((s, u) => s + (u.result?.confidence ?? 0), 0) / scored.length)
      : 0
    const analyzed = uploads.filter((u) => u.result?.category).length
    const detectionRate = analyzed ? Math.round((leukemiaCases / analyzed) * 100) : 0
    return { leukemiaCases, avgConfidence, detectionRate }
  }, [uploads])

  const statCards: { label: string; value: string | number; icon: LucideIcon; sub: string }[] = [
    {
      label: 'Total Users',
      value: userCount ?? '—',
      icon: Users,
      sub: 'Registered accounts',
    },
    {
      label: 'Total Uploads',
      value: uploadCount ?? uploads.length,
      icon: ImageIcon,
      sub: 'Smear images analyzed',
    },
    {
      label: 'Leukemia Cases',
      value: kpis.leukemiaCases,
      icon: ShieldAlert,
      sub: `${kpis.detectionRate}% of analyzed (recent)`,
    },
    {
      label: 'Avg Confidence',
      value: `${kpis.avgConfidence}%`,
      icon: Gauge,
      sub: 'Across recent predictions',
    },
  ]

  if (loading) return <LoadingScreen label="Loading analytics…" />

  return (
    <div className="mx-auto max-w-6xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-10">
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">Admin dashboard</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">Platform-wide upload trends and detection mix</p>
      </MotionDiv>

      <div className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((c) => (
          <GlassCard key={c.label} className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[var(--ld-btn-primary)]/10 blur-2xl" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
                  {c.label}
                </p>
                <p className="mt-3 bg-gradient-to-r from-[var(--ld-bar-start)] to-[var(--ld-bar-end)] bg-clip-text text-3xl font-bold tabular-nums text-transparent [filter:drop-shadow(var(--ld-metric-dropshadow))]">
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

      {err && (
        <GlassCard className="mb-6 border-red-500/20">
          <p className="text-sm text-[var(--ld-danger-text)]">{err}</p>
          <p className="mt-2 text-xs text-[var(--ld-text-muted)]">
            Ensure a Firestore index exists for{' '}
            <code className="text-[var(--ld-btn-primary)]">uploads.createdAt</code>{' '}
            (single-field is usually automatic).
          </p>
        </GlassCard>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="min-h-[360px]">
          <h2 className="text-lg font-semibold text-[var(--ld-text)]">Upload trends</h2>
          <p className="text-sm text-[var(--ld-text-secondary)]">Last 7 days</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="label" tick={{ fill: chart.axis, fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fill: chart.axis, fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: chart.tooltipBg,
                    border: `1px solid ${chart.tooltipBorder}`,
                    borderRadius: '12px',
                  }}
                  labelStyle={{ color: chart.tooltipLabel }}
                />
                <Line
                  type="monotone"
                  dataKey="uploads"
                  stroke={chart.lineStroke}
                  strokeWidth={2}
                  dot={{ fill: chart.lineDot, r: 3 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
        <GlassCard className="min-h-[360px]">
          <h2 className="text-lg font-semibold text-[var(--ld-text)]">Detection distribution</h2>
          <p className="text-sm text-[var(--ld-text-secondary)]">
            Leukemia classes only (ALL, AML, CLL, CML, Healthy)
          </p>
          <div className="mt-2 h-72">
            {pieData.length === 0 ? (
              <p className="py-20 text-center text-sm text-[var(--ld-text-muted)]">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.code}
                        fill={PIE_COLORS[entry.code as LeukemiaClassCode]}
                        stroke={chart.pieStroke}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: chart.tooltipBg,
                      border: `1px solid ${chart.tooltipBorder}`,
                      borderRadius: '12px',
                    }}
                    labelStyle={{ color: chart.tooltipLabel }}
                  />
                  <Legend wrapperStyle={{ color: chart.axis }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
