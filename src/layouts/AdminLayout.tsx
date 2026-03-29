import { NavLink, Outlet } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { LayoutDashboard, FileText, History, ArrowLeft, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { Logo } from '../components/Logo'
import { SidebarUserMenu } from '../components/SidebarUserMenu'

const MotionMain = motion.main

const links: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/activity', label: 'Activity', icon: History },
]

export function AdminLayout() {
  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 flex h-svh w-64 shrink-0 flex-col border-r border-white/10 bg-[#0a0f1c]/90 px-4 py-6 backdrop-blur-xl">
        <Logo className="mb-8 px-2" />
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-cyan-400/80">
          Administration
        </p>
        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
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
          <NavLink
            to="/dashboard"
            className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-100"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            User dashboard
          </NavLink>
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
