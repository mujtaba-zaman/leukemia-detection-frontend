import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={[
        'relative inline-flex h-10 w-[4.75rem] shrink-0 items-stretch rounded-full p-1',
        'border border-[color:var(--ld-card-border)] bg-[var(--ld-page-secondary)]',
        'shadow-[var(--ld-shadow-soft)] transition-[background-color,border-color,box-shadow,color] duration-400 ease-out',
        'hover:border-[color:var(--ld-input-border)] hover:shadow-md',
        className,
      ].join(' ')}
    >
      <motion.div
        aria-hidden
        className={[
          'pointer-events-none absolute left-1 top-1 z-0 h-8 w-8 rounded-full',
          'bg-[var(--ld-card)] shadow-[0_1px_4px_rgba(0,0,0,0.1)] ring-1 ring-[color:var(--ld-card-border)]',
          '[html[data-theme=dark]_&]:shadow-[0_1px_6px_rgba(0,0,0,0.35)]',
        ].join(' ')}
        initial={false}
        animate={{ x: isDark ? 34 : 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
      />
      <motion.button
        type="button"
        role="radio"
        aria-checked={!isDark}
        onClick={() => setTheme('light')}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        className={[
          'relative z-[1] flex flex-1 items-center justify-center rounded-full',
          'focus:z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ld-input-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ld-page)]',
        ].join(' ')}
        aria-label="Light mode"
      >
        <motion.span
          initial={false}
          animate={{ scale: !isDark ? 1.08 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className={[
            'flex items-center justify-center transition-colors duration-300',
            isDark ? 'text-[var(--ld-text-muted)]' : 'text-[var(--ld-btn-primary)]',
          ].join(' ')}
        >
          <Sun className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.25} aria-hidden />
        </motion.span>
      </motion.button>
      <motion.button
        type="button"
        role="radio"
        aria-checked={isDark}
        onClick={() => setTheme('dark')}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        className={[
          'relative z-[1] flex flex-1 items-center justify-center rounded-full',
          'focus:z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ld-input-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ld-page)]',
        ].join(' ')}
        aria-label="Dark mode"
      >
        <motion.span
          initial={false}
          animate={{
            scale: isDark ? 1.08 : 1,
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className={[
            'flex items-center justify-center',
            isDark ? 'text-[var(--ld-text-secondary)]' : 'text-[var(--ld-text-muted)]',
          ].join(' ')}
        >
          <Moon className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.25} aria-hidden />
        </motion.span>
      </motion.button>
    </div>
  )
}
