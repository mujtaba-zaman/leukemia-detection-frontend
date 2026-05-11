import { useEffect, useMemo, useState } from 'react'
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
import { Download, ArrowLeft, Loader2, Microscope } from 'lucide-react'
import { db } from '../../services/firebase'
import { useAuth } from '../../hooks/useAuth'
import { GlassCard } from '../../components/GlassCard'
import { Button } from '../../components/Button'
import { generateReportPdf } from '../../utils/generateReportPdf'
import { labelForCategory } from '../../constants/leukemia'
import type { DetectionResult, PatientInfo } from '../../../types/upload'
import { coerceDetectionResult } from '../../utils/coerceDetectionResult'
import { coercePatientInfo } from '../../utils/coercePatientInfo'
import { useTheme } from '../../hooks/useTheme'
import { getChartTheme } from '../../utils/chartTheme'

const MotionDiv = motion.div

interface UploadDetail {
  id: string
  userId: string
  imageUrl: string
  patient?: PatientInfo | null
  result?: DetectionResult
}

function buildSummaryText(r: DetectionResult): string {
  const stage =
    r.stage && r.stage.trim()
      ? `Stage / severity: ${r.stage}.`
      : 'Stage / severity: not provided by the model.'
  return [
    `Predicted class: ${r.category} (${r.categoryLabel}).`,
    `Model confidence: ${r.confidence}%.`,
    stage,
    'Visual explanation: refer to the Grad-CAM heatmap for regions that influenced the score.',
  ].join(' ')
}

export function ResultDetail() {
  const { theme } = useTheme()
  const chart = useMemo(() => getChartTheme(theme), [theme])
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
        const raw = snap.data() as Record<string, unknown>
        const result = coerceDetectionResult(raw.result)
        const patient = coercePatientInfo(raw.patient)
        const row: UploadDetail = {
          id: snap.id,
          userId: String(raw.userId ?? ''),
          imageUrl: String(raw.imageUrl ?? ''),
          patient,
          result: result ?? undefined,
        }
        const isAdmin = profile?.role === 'admin'
        if (row.userId !== user.uid && !isAdmin) {
          if (!cancelled) setError('You do not have access to this result')
          return
        }
        if (!result) {
          if (!cancelled) setError('Invalid or incomplete analysis data')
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

  const result = data?.result

  const displayLabel = useMemo(() => {
    if (!result) return ''
    return result.categoryLabel ?? labelForCategory(result.category)
  }, [result])

  const summaryText = useMemo(() => (result ? buildSummaryText(result) : ''), [result])

  async function handlePdf() {
    if (!data?.imageUrl || !data?.result) return
    const r = data.result
    setPdfLoading(true)
    try {
      await generateReportPdf({
        patient: data.patient ?? null,
        imageUrl: data.imageUrl,
        category: r.category,
        categoryLabel: r.categoryLabel ?? labelForCategory(r.category),
        confidence: r.confidence,
        stage: r.stage ?? null,
        heatmapUrl: r.heatmapUrl ?? null,
        summaryText: buildSummaryText({
          ...r,
          categoryLabel: r.categoryLabel ?? labelForCategory(r.category),
        }),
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
        <Loader2 className="h-10 w-10 animate-spin text-[var(--ld-btn-primary)]" />
      </div>
    )
  }

  if (error || !data || !result) {
    return (
      <div className="mx-auto max-w-lg">
        <GlassCard>
          <p className="text-[var(--ld-danger-text)]">{error || 'Not found'}</p>
          <Link
            to="/results"
            className="mt-4 inline-block text-[var(--ld-btn-primary)] hover:underline"
          >
            Back to results
          </Link>
        </GlassCard>
      </div>
    )
  }

  const preds = result.predictions ?? []
  const chartData = preds.map((p) => ({ name: p.name, value: p.value }))
  const stageDisplay =
    result.stage && result.stage.trim()
      ? result.stage
      : 'Stage information not provided'

  return (
    <div className="mx-auto max-w-5xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <Link
          to="/results"
          className="mb-4 inline-flex items-center gap-2 text-sm text-[var(--ld-text-secondary)] hover:text-[var(--ld-btn-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to results
        </Link>
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">Analysis result</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">
          Prediction, confidence, stage, Grad-CAM visualization, and downloadable PDF report
        </p>
      </MotionDiv>

      {data.patient && (
        <GlassCard className="mb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
            Patient information
          </p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[var(--ld-text-muted)]">Name</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.fullName}</dd>
            </div>
            <div>
              <dt className="text-[var(--ld-text-muted)]">Patient ID</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.patientId}</dd>
            </div>
            <div>
              <dt className="text-[var(--ld-text-muted)]">Age</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.age} years</dd>
            </div>
            <div>
              <dt className="text-[var(--ld-text-muted)]">Gender</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.gender}</dd>
            </div>
            <div>
              <dt className="text-[var(--ld-text-muted)]">Blood group</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.bloodGroup}</dd>
            </div>
            <div>
              <dt className="text-[var(--ld-text-muted)]">Contact</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.contactNumber}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[var(--ld-text-muted)]">Hospital / laboratory</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.hospitalName}</dd>
            </div>
            <div>
              <dt className="text-[var(--ld-text-muted)]">Test date</dt>
              <dd className="font-medium text-[var(--ld-text)]">{data.patient.testDate}</dd>
            </div>
            {data.patient.doctorName && (
              <div>
                <dt className="text-[var(--ld-text-muted)]">Doctor</dt>
                <dd className="font-medium text-[var(--ld-text)]">{data.patient.doctorName}</dd>
              </div>
            )}
            {data.patient.symptomsNotes && (
              <div className="sm:col-span-2">
                <dt className="text-[var(--ld-text-muted)]">Symptoms / notes</dt>
                <dd className="whitespace-pre-wrap text-[var(--ld-text-secondary)]">{data.patient.symptomsNotes}</dd>
              </div>
            )}
          </dl>
        </GlassCard>
      )}

      <GlassCard className="mb-6 ring-1 ring-[var(--ld-btn-primary)]/25">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
              Predicted class
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--ld-text)]">{displayLabel}</h2>
            <p className="mt-1 font-mono text-sm text-[var(--ld-nav-active-text)]">{result.category}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
              Confidence
            </p>
            <p className="mt-1 text-4xl font-bold tabular-nums text-transparent bg-gradient-to-r from-[var(--ld-bar-start)] to-[var(--ld-bar-end)] bg-clip-text">
              {result.confidence}%
            </p>
            <p className="text-xs text-[var(--ld-text-muted)]">Prediction probability</p>
          </div>
        </div>
        <div
          className="mt-6 border-t pt-4 transition-[border-color] duration-300"
          style={{ borderColor: 'var(--ld-card-border)' }}
        >
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
            Stage / severity
          </p>
          <p className="mt-1 text-lg text-[var(--ld-text)]">{stageDisplay}</p>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
            Original smear
          </p>
          <img
            src={data.imageUrl}
            alt="Uploaded blood smear"
            className="mt-4 max-h-96 w-full rounded-xl border object-contain transition-[border-color] duration-300"
            style={{ borderColor: 'var(--ld-card-border)' }}
          />
        </GlassCard>
        <GlassCard>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
            Grad-CAM heatmap (model saliency)
          </p>
          {result.heatmapUrl ? (
            <>
              <img
                src={result.heatmapUrl}
                alt="Grad-CAM heatmap overlay"
                className="mt-4 max-h-96 w-full rounded-xl border object-contain transition-[border-color,background-color] duration-300"
                style={{
                  borderColor: 'var(--ld-card-border)',
                  backgroundColor: 'var(--ld-page-secondary)',
                }}
              />
              <div
                className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 transition-[border-color,background-color] duration-300"
                style={{
                  borderColor: 'var(--ld-card-border)',
                  backgroundColor: 'var(--ld-table-head-bg)',
                }}
              >
                <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
                  Legend
                </span>
                <div className="h-2 flex-1 min-w-[120px] max-w-xs rounded-full bg-gradient-to-r from-[#1e3a5f] via-[#c1121f] to-[#f59e0b]" />
                <span className="text-[11px] text-[var(--ld-text-secondary)]">Low → high saliency</span>
              </div>
            </>
          ) : (
            <div
              className="mt-4 flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed px-4 py-12 text-center transition-[border-color,background-color] duration-300"
              style={{
                borderColor: 'var(--ld-card-border)',
                backgroundColor: 'var(--ld-table-head-bg)',
              }}
            >
              <Microscope className="mb-2 h-10 w-10 text-[var(--ld-text-muted)]" />
              <p className="text-sm text-[var(--ld-text-secondary)]">Heatmap not available for this result.</p>
            </div>
          )}
          <p className="mt-3 text-xs leading-relaxed text-[var(--ld-text-muted)]">
            Shown side-by-side with the original: warm colors highlight areas that contributed most to the
            model output (demo uses a client-side overlay when the API does not return a heatmap).
          </p>
        </GlassCard>
      </div>

      <GlassCard className="mt-6">
        <h3 className="text-lg font-semibold text-[var(--ld-text)]">Result summary</h3>
        <ul className="mt-4 list-inside list-disc space-y-2 text-[var(--ld-text-secondary)]">
          <li>
            <span className="font-medium text-[var(--ld-text)]">Predicted class:</span> {result.category} —{' '}
            {displayLabel}
          </li>
          <li>
            <span className="font-medium text-[var(--ld-text)]">Confidence:</span> {result.confidence}%
          </li>
          <li>
            <span className="font-medium text-[var(--ld-text)]">Stage:</span> {stageDisplay}
          </li>
          <li>
            <span className="font-medium text-[var(--ld-text)]">Visual explanation:</span> Grad-CAM heatmap
            above (reference for salient regions).
          </li>
        </ul>
        <p
          className="mt-4 rounded-lg border p-4 text-sm leading-relaxed transition-[border-color,background-color] duration-300"
          style={{
            borderColor: 'var(--ld-card-border)',
            backgroundColor: 'var(--ld-table-head-bg)',
            color: 'var(--ld-text-secondary)',
          }}
        >
          {summaryText}
        </p>
        <Button className="mt-6 w-full sm:w-auto" onClick={handlePdf} disabled={pdfLoading}>
          {pdfLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Preparing PDF…
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Download PDF report
            </>
          )}
        </Button>
      </GlassCard>

      <GlassCard className="mt-6">
        <h3 className="text-lg font-semibold text-[var(--ld-text)]">Class probabilities</h3>
        <p className="mt-1 text-sm text-[var(--ld-text-secondary)]">
          Scores across supported classes (ALL, AML, CLL, CML, Healthy)
        </p>
        <div className="mt-6 h-72 min-h-[288px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minHeight={280}>
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
              <XAxis
                dataKey="name"
                tick={{ fill: chart.axis, fontSize: 12 }}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: chart.axis, fontSize: 12 }}
                axisLine={false}
                domain={[0, 100]}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  background: chart.tooltipBg,
                  border: `1px solid ${chart.tooltipBorder}`,
                  borderRadius: '12px',
                }}
                labelStyle={{ color: chart.tooltipLabel }}
                formatter={(value) => {
                  const v = typeof value === 'number' ? value : Number(value ?? 0)
                  return [`${Number.isFinite(v) ? v : 0}%`, 'Score']
                }}
              />
              <Bar
                dataKey="value"
                fill="url(#barGradResult)"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
              <defs>
                <linearGradient id="barGradResult" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.barStart} />
                  <stop offset="100%" stopColor={chart.barEnd} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  )
}
