import { motion } from 'framer-motion'
import type { ButtonProps } from '../../types/button'
import { useTheme } from '../hooks/useTheme'

const MotionButton = motion.button

export function Button({
  children,
  className = '',
  variant = 'primary',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const { theme } = useTheme()
  const isLight = theme === 'light'

  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-[transform,background-color,box-shadow,border-color,filter] duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ld-input-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ld-card)] disabled:cursor-not-allowed disabled:opacity-50'
  const primaryLight =
    'bg-[var(--ld-btn-primary)] text-[var(--ld-btn-primary-text)] shadow-[var(--ld-btn-primary-glow)] hover:bg-[var(--ld-btn-primary-hover)] hover:shadow-[var(--ld-btn-primary-glow-hover)]'
  const primaryDark =
    'bg-gradient-to-br from-[#00C2FF] to-[#8B5CF6] text-white shadow-[var(--ld-btn-primary-glow)] hover:shadow-[var(--ld-btn-primary-glow-hover)] hover:brightness-[1.06]'

  const variants: Record<string, string> = {
    primary: isLight ? primaryLight : primaryDark,
    ghost:
      'border border-[color:var(--ld-btn-ghost-border)] bg-[var(--ld-btn-ghost-bg)] text-[var(--ld-btn-secondary-text)] hover:bg-[var(--ld-btn-secondary-hover)]',
    danger:
      'border border-[color:var(--ld-danger-border)] bg-[var(--ld-danger-bg)] text-[var(--ld-danger-text)] hover:bg-[var(--ld-danger-hover)]',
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
