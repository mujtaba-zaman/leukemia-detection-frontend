import { useEffect, useState } from 'react'
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import type { Timestamp } from 'firebase/firestore'
import { motion } from 'framer-motion'
import { UserPlus, ImageIcon } from 'lucide-react'
import { db } from '../../services/firebase'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import type { ActivityRecord } from '../../../types/activity'

const MotionDiv = motion.div
const MotionLi = motion.li

function formatDate(ts: Timestamp | undefined): string {
  if (!ts?.toDate) return '—'
  return ts.toDate().toLocaleString()
}

export function Activity() {
  const [items, setItems] = useState<ActivityRecord[]>([])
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
          collection(db, 'activity'),
          orderBy('createdAt', 'desc'),
          limit(80)
        )
        const snap = await getDocs(q)
        const list: ActivityRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        } as ActivityRecord))
        if (!cancelled) setItems(list)
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : 'Failed to load activity')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <LoadingScreen label="Loading activity…" />

  return (
    <div className="mx-auto max-w-3xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white">Activity</h1>
        <p className="mt-1 text-slate-400">Recent registrations and uploads</p>
      </MotionDiv>
      {err && (
        <GlassCard className="mb-6 border-red-500/20">
          <p className="text-sm text-red-300">{err}</p>
          <p className="mt-2 text-xs text-slate-500">
            Create a composite index for <code className="text-cyan-400">activity</code> on{' '}
            <code className="text-cyan-400">createdAt</code> if prompted in the console.
          </p>
        </GlassCard>
      )}
      <div className="relative">
        <div className="absolute bottom-0 left-[19px] top-0 w-px bg-gradient-to-b from-cyan-500/40 via-blue-500/30 to-transparent" />
        <ul className="space-y-0">
          {items.length === 0 ? (
            <GlassCard>
              <p className="text-center text-slate-500">No activity yet</p>
            </GlassCard>
          ) : (
            items.map((ev, i) => (
              <MotionLi
                key={ev.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="relative flex gap-4 pb-8 pl-12 last:pb-0"
              >
                <div
                  className={[
                    'absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-xl border',
                    ev.type === 'user_registered'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
                  ].join(' ')}
                >
                  {ev.type === 'user_registered' ? (
                    <UserPlus className="h-5 w-5" />
                  ) : (
                    <ImageIcon className="h-5 w-5" />
                  )}
                </div>
                <GlassCard className="flex-1 !p-4">
                  <p className="font-medium text-white">
                    {ev.type === 'user_registered'
                      ? `User registered: ${ev.userName || ev.userEmail}`
                      : `Image uploaded by ${ev.userName || ev.userEmail}`}
                  </p>
                  {ev.type === 'image_uploaded' && ev.resultCategory && (
                    <p className="mt-1 text-sm text-slate-400">
                      Prediction: <span className="text-cyan-300">{ev.resultCategory}</span>
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-500">{formatDate(ev.createdAt)}</p>
                </GlassCard>
              </MotionLi>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
