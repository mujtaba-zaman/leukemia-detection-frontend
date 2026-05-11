import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ImagePlus, Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { uploadAndAnalyze } from '../../services/uploadService'
import { GlassCard } from '../../components/GlassCard'
import { Button } from '../../components/Button'
import { PatientInfoForm } from '../../components/PatientInfoForm'
import {
  defaultPatientFormState,
  isPatientFormComplete,
  validatePatientForm,
  type PatientFormState,
} from '../../utils/patientForm'

const MotionDiv = motion.div

export function Upload() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [drag, setDrag] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [patient, setPatient] = useState<PatientFormState>(() => defaultPatientFormState())
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const canRunAnalysis = Boolean(file && isPatientFormComplete(patient))

  const runButtonClass = useMemo(
    () => (!canRunAnalysis && !loading ? 'opacity-[0.38] saturate-[0.92]' : ''),
    [canRunAnalysis, loading],
  )

  const patchPatient = useCallback((patch: Partial<PatientFormState>) => {
    setPatient((p) => ({ ...p, ...patch }))
    setFieldErrors((e) => {
      const next = { ...e }
      for (const k of Object.keys(patch)) {
        delete next[k]
      }
      return next
    })
  }, [])

  const onFile = useCallback((f: File | undefined) => {
    if (!f) return
    const ok = f.type === 'image/png' || f.type === 'image/jpeg'
    if (!ok) {
      setError('Please use PNG or JPG only.')
      return
    }
    setError(null)
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }, [])

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDrag(false)
    const f = e.dataTransfer.files?.[0]
    if (f) onFile(f)
  }

  async function handleAnalyze() {
    if (!file || !user?.email) return
    const { data, errors } = validatePatientForm(patient)
    if (!data) {
      setFieldErrors(errors)
      setError('Please complete all required patient fields.')
      return
    }
    setFieldErrors({})
    setLoading(true)
    setError(null)
    try {
      const { id } = await uploadAndAnalyze(
        file,
        {
          uid: user.uid,
          email: user.email,
          name: profile?.name || user.displayName || user.email,
        },
        data,
      )
      navigate(`/result/${id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed. Check Firestore rules and network.')
    } finally {
      setLoading(false)
    }
  }

  function handleClearImage() {
    setFile(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setError(null)
  }

  function handleClearAll() {
    handleClearImage()
    setPatient(defaultPatientFormState())
    setFieldErrors({})
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-2">
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">Leukemia smear analysis</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">
          Upload a blood-smear image (PNG/JPG), enter patient details, then run analysis. Results and PDF
          include prediction, confidence, Grad-CAM, and patient demographics.
        </p>
      </MotionDiv>

      <GlassCard>
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--ld-text-muted)]">
          1 · Specimen image
        </p>
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && document.getElementById('file-input')?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={[
            'flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition',
            drag
              ? 'border-[var(--ld-input-focus)]/70 bg-[var(--ld-btn-primary)]/10'
              : 'border-[var(--ld-input-border)] bg-[var(--ld-page-secondary)] hover:border-[var(--ld-input-focus)]/50',
          ].join(' ')}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept="image/png,image/jpeg,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onFile(f)
            }}
          />
          <div className="mb-4 rounded-full border border-[var(--ld-card-border)] bg-[var(--ld-table-head-bg)] p-4 text-[var(--ld-btn-primary)]">
            <ImagePlus className="h-8 w-8" />
          </div>
          <p className="text-center font-medium text-[var(--ld-text)]">Drop blood-smear image or click to browse</p>
          <p className="mt-2 text-center text-xs text-[var(--ld-text-muted)]">PNG or JPG · leukemia smear</p>
        </div>
        {preview && (
          <div className="relative mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[var(--ld-text-muted)]">
              Preview
            </p>
            <div className="relative overflow-hidden rounded-xl border border-[var(--ld-card-border)] bg-[var(--ld-page)]">
              <img
                src={preview}
                alt="Blood smear preview"
                className={`max-h-72 w-full object-contain ${loading ? 'opacity-60' : ''}`}
              />
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--ld-page)]/80 backdrop-blur-sm">
                  <Loader2 className="h-10 w-10 animate-spin text-[var(--ld-btn-primary)]" />
                  <p className="text-sm font-medium text-[var(--ld-text)]">Running analysis…</p>
                </div>
              )}
            </div>
          </div>
        )}
        {error && (
          <p className="mt-4 rounded-lg border border-[var(--ld-danger-border)] bg-[var(--ld-danger-bg)] px-3 py-2 text-sm text-[var(--ld-danger-text)]">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end">
          <Button variant="ghost" type="button" disabled={!file} onClick={handleClearImage}>
            Clear image
          </Button>
        </div>
      </GlassCard>

      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--ld-text-muted)]">
          2 · Patient information
        </p>
        <PatientInfoForm value={patient} errors={fieldErrors} onChange={patchPatient} />
      </div>

      <GlassCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--ld-text-secondary)]">
          {!file && <span>Upload an image. </span>}
          {file && !isPatientFormComplete(patient) && <span>Complete all required patient fields. </span>}
          {canRunAnalysis && <span className="text-[var(--ld-text)]">Ready to run analysis.</span>}
        </p>
        <div className="flex shrink-0 flex-wrap justify-end gap-3">
          <Button variant="ghost" type="button" disabled={loading} onClick={handleClearAll}>
            Reset all
          </Button>
          <Button
            type="button"
            disabled={!canRunAnalysis || loading}
            className={runButtonClass}
            onClick={() => void handleAnalyze()}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              'Run analysis'
            )}
          </Button>
        </div>
      </GlassCard>
    </div>
  )
}
