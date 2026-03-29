import { motion } from 'framer-motion'
import type { HTMLMotionProps } from 'framer-motion'
import type { GlassCardProps } from '../../types/components'

const MotionDiv = motion.div

type Props = GlassCardProps & Omit<HTMLMotionProps<'div'>, 'children'>

export function GlassCard({ children, className = '', hover = true, ...props }: Props) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      whileHover={
        hover
          ? {
              boxShadow:
                '0 0 32px rgba(0, 245, 255, 0.12), 0 8px 32px rgba(59, 130, 246, 0.08)',
              borderColor: 'rgba(0, 245, 255, 0.25)',
            }
          : undefined
      }
      className={[
        'rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg backdrop-blur-lg',
        'shadow-[0_0_24px_rgba(59,130,246,0.06)]',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </MotionDiv>
  )
}
