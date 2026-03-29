import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ImagePlus, Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { uploadAndAnalyze } from '../../services/uploadService'
import { GlassCard } from '../../components/GlassCard'
import { Button } from '../../components/Button'

const MotionDiv = motion.div

export function Upload() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [drag, setDrag] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onFile = useCallback((f: File | undefined) => {
    if (!f || !f.type.startsWith('image/')) {
      setError('Please choose an image file (PNG, JPG, WebP).')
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
    setLoading(true)
    setError(null)
    try {
      const { id } = await uploadAndAnalyze(file, {
        uid: user.uid,
        email: user.email,
        name: profile?.name || user.displayName || user.email,
      })
      navigate(`/result/${id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed. Check Firestore rules and network.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white">Upload scan</h1>
        <p className="mt-1 text-slate-400">
          Drag and drop a medical image. We run a mock classifier and store the result.
        </p>
      </MotionDiv>
      <GlassCard>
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
            'flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 transition',
            drag
              ? 'border-cyan-400/60 bg-cyan-500/10'
              : 'border-white/15 bg-white/[0.03] hover:border-cyan-400/30',
          ].join(' ')}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onFile(f)
            }}
          />
          <div className="mb-4 rounded-full border border-white/10 bg-white/5 p-4 text-cyan-400">
            <ImagePlus className="h-8 w-8" />
          </div>
          <p className="text-center font-medium text-slate-200">
            Drop image here or click to browse
          </p>
          <p className="mt-2 text-center text-xs text-slate-500">PNG, JPG, WebP</p>
        </div>
        {preview && (
          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
              Preview
            </p>
            <img
              src={preview}
              alt="Upload preview"
              className="max-h-64 w-full rounded-xl border border-white/10 object-contain"
            />
          </div>
        )}
        {error && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="ghost"
            type="button"
            disabled={!file || loading}
            onClick={() => {
              setFile(null)
              if (preview) URL.revokeObjectURL(preview)
              setPreview(null)
            }}
          >
            Clear
          </Button>
          <Button type="button" disabled={!file || loading} onClick={handleAnalyze}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              'Run AI analysis'
            )}
          </Button>
        </div>
      </GlassCard>
    </div>
  )
}
