import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Logo } from '../components/Logo'

const MotionDiv = motion.div

export function AuthLayout() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -right-20 bottom-20 h-80 w-80 rounded-full bg-blue-600/10 blur-3xl" />
      </div>
      <MotionDiv
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Outlet />
      </MotionDiv>
    </div>
  )
}
