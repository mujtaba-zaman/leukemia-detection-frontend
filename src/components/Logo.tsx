import { Activity } from 'lucide-react'

interface LogoProps {
  className?: string
}

export function Logo({ className = '' }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00F5FF] to-[#3B82F6] shadow-[0_0_24px_rgba(0,245,255,0.35)]">
        <Activity className="h-5 w-5 text-[#0A0F1C]" aria-hidden />
      </div>
      <div className="text-left leading-tight">
        <span className="block text-base font-bold tracking-tight text-white sm:text-lg">
          Leukemia Detection
        </span>
        <span className="text-xs text-slate-400">Blood cell imaging analysis</span>
      </div>
    </div>
  )
}
