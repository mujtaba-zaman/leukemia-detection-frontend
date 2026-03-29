import { useEffect, useState } from 'react'
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { motion } from 'framer-motion'
import { db } from '../../services/firebase'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import type { UploadFirestoreRow } from '../../../types/upload'

const MotionDiv = motion.div

function formatDate(ts: Timestamp | undefined): string {
  if (!ts?.toDate) return '—'
  return ts.toDate().toLocaleString()
}

export function Reports() {
  const [rows, setRows] = useState<UploadFirestoreRow[]>([])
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
          limit(200)
        )
        const snap = await getDocs(q)
        const list: UploadFirestoreRow[] = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
        if (!cancelled) setRows(list)
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : 'Failed to load reports')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <LoadingScreen label="Loading reports…" />

  return (
    <div className="mx-auto max-w-6xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white">Reports</h1>
        <p className="mt-1 text-slate-400">All uploads across users</p>
      </MotionDiv>
      {err && (
        <GlassCard className="mb-6 border-red-500/20">
          <p className="text-sm text-red-300">{err}</p>
        </GlassCard>
      )}
      <GlassCard className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Image</th>
                <th className="px-4 py-3 font-medium">Result</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-slate-500">
                    No uploads yet
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 text-slate-200">
                      <div className="font-medium">{row.userName || row.userEmail || '—'}</div>
                      <div className="text-xs text-slate-500">{row.userEmail}</div>
                    </td>
                    <td className="px-4 py-3">
                      <img
                        src={row.imageUrl ?? ''}
                        alt=""
                        className="h-12 w-12 rounded-lg border border-white/10 object-cover"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-cyan-300">{row.result?.category ?? '—'}</span>
                      <span className="ml-2 text-slate-500">
                        {row.result?.confidence != null ? `${row.result.confidence}%` : ''}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-400">
                      {formatDate(row.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}
