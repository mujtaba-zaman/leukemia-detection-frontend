import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'

const MotionDiv = motion.div

export function AuthLayout() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-20 top-20 h-72 w-72 rounded-full blur-3xl transition-opacity duration-500"
          style={{ background: 'var(--ld-glow-2)' }}
        />
        <div
          className="absolute -right-20 bottom-20 h-80 w-80 rounded-full blur-3xl transition-opacity duration-500"
          style={{ background: 'var(--ld-glow-1)' }}
        />
      </div>
      <MotionDiv
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-6 flex items-center gap-2 sm:mb-8">
          <div className="w-[4.75rem] shrink-0 sm:w-[5rem]" aria-hidden />
          <motion.div
            className="min-w-0 flex-1 flex justify-center px-1"
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.04 }}
          >
            <Logo size="auth" />
          </motion.div>
          <div className="flex w-[4.75rem] shrink-0 items-center justify-end sm:w-[5rem]">
            <ThemeToggle />
          </div>
        </div>
        <Outlet />
      </MotionDiv>
    </div>
  )
}
