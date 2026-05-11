import { motion } from 'framer-motion'

export function AuthFormCta({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 340, damping: 26, delay: 0.06 }}
    >
      <motion.div
        aria-hidden
        className="mb-3 h-[3px] w-full overflow-hidden rounded-full bg-[var(--ld-page-secondary)] ring-1 ring-[color:var(--ld-card-border)]/60"
      >
        <motion.div
          className="h-full w-[42%] rounded-full bg-gradient-to-r from-transparent via-[var(--ld-auth-orbit-strong)] to-transparent opacity-95 [html[data-theme=light]_&]:via-[var(--ld-btn-primary)]"
          animate={{ x: ['-55%', '245%'] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
        />
      </motion.div>
      {children}
    </motion.div>
  )
}
