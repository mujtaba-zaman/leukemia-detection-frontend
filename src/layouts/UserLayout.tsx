import { NavLink, Outlet } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Upload,
  ListChecks,
  Settings,
  Shield,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { Logo } from '../components/Logo'
import { SidebarUserMenu } from '../components/SidebarUserMenu'

const MotionMain = motion.main

const links: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/results', label: 'Results', icon: ListChecks },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function UserLayout() {
  const { profile } = useAuth()

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 flex h-svh w-64 shrink-0 flex-col border-r border-white/10 bg-[#0f172a]/80 px-4 py-6 backdrop-blur-xl">
        <Logo className="mb-10 px-2" />
        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-300 shadow-[0_0_16px_rgba(0,245,255,0.12)]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {link.label}
              </NavLink>
            )
          })}
          {profile?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                [
                  'mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-gradient-to-r from-violet-500/20 to-blue-600/20 text-violet-200'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
                ].join(' ')
              }
            >
              <Shield className="h-4 w-4 shrink-0" />
              Admin panel
            </NavLink>
          )}
        </nav>
        <SidebarUserMenu />
      </aside>
      <MotionMain
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-svh flex-1 overflow-auto p-6 md:p-10"
      >
        <Outlet />
      </MotionMain>
    </div>
  )
}
