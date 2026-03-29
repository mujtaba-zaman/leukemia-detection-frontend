import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download, ArrowLeft, Loader2 } from 'lucide-react'
import { db } from '../../services/firebase'
import { useAuth } from '../../hooks/useAuth'
import { GlassCard } from '../../components/GlassCard'
import { Button } from '../../components/Button'
import { generateReportPdf } from '../../utils/generateReportPdf'
import type { DetectionResult } from '../../../types/upload'

const MotionDiv = motion.div

interface UploadDetail {
  id: string
  userId: string
  imageUrl: string
  result?: DetectionResult
}

export function ResultDetail() {
  const { id } = useParams<{ id: string }>()
  const { user, profile } = useAuth()
  const [data, setData] = useState<UploadDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pdfLoading, setPdfLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!id || !db || !user) {
        setLoading(false)
        return
      }
      try {
        const snap = await getDoc(doc(db, 'uploads', id))
        if (!snap.exists()) {
          if (!cancelled) setError('Result not found')
          return
        }
        const row = { id: snap.id, ...snap.data() } as UploadDetail
        const isAdmin = profile?.role === 'admin'
        if (row.userId !== user.uid && !isAdmin) {
          if (!cancelled) setError('You do not have access to this result')
          return
        }
        if (!cancelled) setData(row)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id, user, profile?.role])

  async function handlePdf() {
    if (!data?.imageUrl || !data?.result) return
    setPdfLoading(true)
    try {
      await generateReportPdf({
        imageUrl: data.imageUrl,
        category: data.result.category,
        confidence: data.result.confidence,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF export failed')
    } finally {
      setPdfLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-cyan-400" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg">
        <GlassCard>
          <p className="text-red-300">{error || 'Not found'}</p>
          <Link to="/results" className="mt-4 inline-block text-cyan-400 hover:underline">
            Back to results
          </Link>
        </GlassCard>
      </div>
    )
  }

  const preds = data.result?.predictions ?? []
  const chartData = preds.map((p) => ({ name: p.name, value: p.value }))

  return (
    <div className="mx-auto max-w-4xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <Link
          to="/results"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to results
        </Link>
        <h1 className="text-3xl font-bold text-white">Analysis result</h1>
        <p className="mt-1 text-slate-400">Mock prediction breakdown</p>
      </MotionDiv>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Uploaded image</p>
          <img
            src={data.imageUrl}
            alt="Uploaded scan"
            className="mt-4 w-full rounded-xl border border-white/10 object-contain"
          />
        </GlassCard>
        <GlassCard>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Summary</p>
          <h2 className="mt-2 text-2xl font-bold text-white">{data.result?.category}</h2>
          <p className="mt-4 text-5xl font-bold tabular-nums text-transparent bg-gradient-to-r from-[#00F5FF] to-[#3B82F6] bg-clip-text drop-shadow-[0_0_20px_rgba(0,245,255,0.35)]">
            {data.result?.confidence}%
          </p>
          <p className="mt-1 text-sm text-slate-500">Confidence score</p>
          <Button className="mt-8 w-full sm:w-auto" onClick={handlePdf} disabled={pdfLoading}>
            {pdfLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Preparing…
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download PDF
              </>
            )}
          </Button>
        </GlassCard>
      </div>

      <GlassCard className="mt-6">
        <h3 className="text-lg font-semibold text-white">Prediction probabilities</h3>
        <p className="mt-1 text-sm text-slate-400">Bar chart of class scores (mock)</p>
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                domain={[0, 100]}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(15, 23, 42, 0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                }}
                labelStyle={{ color: '#e2e8f0' }}
                formatter={(v: number | string) => [`${v}%`, 'Score']}
              />
              <Bar
                dataKey="value"
                fill="url(#barGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00F5FF" />
                  <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
