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
      whileHover={hover ? { y: -3 } : undefined}
      className={[
        'rounded-2xl border p-6 backdrop-blur-md transition-[background-color,border-color,box-shadow,color,transform] duration-300 ease-out',
        'border-[color:var(--ld-card-border)] bg-[var(--ld-card)] text-[var(--ld-text)] shadow-[var(--ld-shadow-card)]',
        /* Hover colors via CSS only so theme toggles never stick on stale Framer inline paints */
        hover ? 'ld-glass-card-interactive' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </MotionDiv>
  )
}
