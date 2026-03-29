import { motion } from 'framer-motion'
import type { ButtonProps } from '../../types/button'

const MotionButton = motion.button

export function Button({
  children,
  className = '',
  variant = 'primary',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-50'
  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-r from-[#00F5FF] to-[#3B82F6] text-[#0A0F1C] shadow-[0_0_20px_rgba(0,245,255,0.25)] hover:shadow-[0_0_28px_rgba(0,245,255,0.4)]',
    ghost:
      'border border-white/15 bg-white/5 text-slate-100 hover:border-cyan-400/30 hover:bg-white/10',
    danger: 'border border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20',
  }
  return (
    <MotionButton
      type={type}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`${base} ${variants[variant] ?? variants.primary} ${className}`}
      {...rest}
    >
      {children}
    </MotionButton>
  )
}
