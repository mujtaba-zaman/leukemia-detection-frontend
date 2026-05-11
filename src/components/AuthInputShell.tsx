import { motion } from 'framer-motion'

export function AuthInputShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-xl">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[240%] w-[240%] min-h-[200px] min-w-[200px] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `conic-gradient(
            from 0deg,
            transparent 0deg 300deg,
            var(--ld-auth-orbit-soft) 310deg,
            var(--ld-auth-orbit-strong) 320deg,
            var(--ld-auth-orbit-soft) 332deg,
            transparent 340deg 360deg
          )`,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
      />
      <div className="relative z-10 m-px rounded-[11px] bg-[var(--ld-input-bg)] transition-shadow duration-300 focus-within:shadow-[0_0_0_2px_var(--ld-input-focus)]">
        {children}
      </div>
    </div>
  )
}
