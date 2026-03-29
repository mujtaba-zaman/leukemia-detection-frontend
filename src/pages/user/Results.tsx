import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { motion } from 'framer-motion'
import { ChevronRight, ImageIcon } from 'lucide-react'
import { db } from '../../services/firebase'
import { useAuth } from '../../hooks/useAuth'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import type { DetectionResult } from '../../../types/upload'

const MotionDiv = motion.div
const MotionLi = motion.li

function formatDate(ts: Timestamp | undefined) {
  if (!ts?.toDate) return '—'
  return ts.toDate().toLocaleString()
}

interface ResultRow {
  id: string
  imageUrl: string
  createdAt?: Timestamp
  result?: DetectionResult
}

export function Results() {
  const { user } = useAuth()
  const [rows, setRows] = useState<ResultRow[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!user?.uid || !db) {
        setLoading(false)
        return
      }
      try {
        const q = query(collection(db, 'uploads'), where('userId', '==', user.uid))
        const snap = await getDocs(q)
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ResultRow))
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0
          const tb = b.createdAt?.toMillis?.() ?? 0
          return tb - ta
        })
        if (!cancelled) setRows(list)
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : 'Failed to load results')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [user?.uid])

  if (loading) return <LoadingScreen label="Loading results…" />

  return (
    <div className="mx-auto max-w-4xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white">Results</h1>
        <p className="mt-1 text-slate-400">Your analysis history and confidence scores</p>
      </MotionDiv>
      {err && (
        <GlassCard className="mb-6 border-red-500/20">
          <p className="text-sm text-red-300">{err}</p>
        </GlassCard>
      )}
      {rows.length === 0 ? (
        <GlassCard>
          <div className="flex flex-col items-center py-12 text-center">
            <ImageIcon className="mb-4 h-12 w-12 text-slate-600" />
            <p className="text-slate-400">No uploads yet.</p>
            <Link
              to="/upload"
              className="mt-4 text-sm font-medium text-cyan-400 hover:text-cyan-300"
            >
              Upload your first image
            </Link>
          </div>
        </GlassCard>
      ) : (
        <ul className="space-y-3">
          {rows.map((row, i) => (
            <MotionLi
              key={row.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={`/result/${row.id}`}>
                <GlassCard className="flex flex-wrap items-center justify-between gap-4 !p-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={row.imageUrl}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">
                        {row.result?.category ?? 'Pending'}
                      </p>
                      <p className="text-xs text-slate-500">{formatDate(row.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-white/5 px-3 py-1 text-sm font-semibold text-cyan-300 tabular-nums">
                      {row.result?.confidence != null ? `${row.result.confidence}%` : '—'}
                    </span>
                    <ChevronRight className="h-5 w-5 text-slate-500" />
                  </div>
                </GlassCard>
              </Link>
            </MotionLi>
          ))}
        </ul>
      )}
    </div>
  )
}
