import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import type { LoadingScreenProps } from '../../types/components'

const MotionDiv = motion.div

export function LoadingScreen({ label = 'Loading…' }: LoadingScreenProps) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-[var(--ld-text-secondary)]">
      <MotionDiv
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      >
        <Loader2 className="h-10 w-10 text-[var(--ld-btn-primary)]" aria-hidden />
      </MotionDiv>
      <p className="text-sm">{label}</p>
    </div>
  )
}
