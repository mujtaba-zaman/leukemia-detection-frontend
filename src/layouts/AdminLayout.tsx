import { NavLink, Outlet } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { LayoutDashboard, FileText, History, ArrowLeft, Users, Info, Settings } from 'lucide-react'
import { motion } from 'framer-motion'
import { Logo } from '../components/Logo'
import { SidebarUserMenu } from '../components/SidebarUserMenu'
import { ThemeToggle } from '../components/ThemeToggle'

const MotionMain = motion.main

const links: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/activity', label: 'Activity', icon: History },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminLayout() {
  return (
    <div className="flex min-h-svh transition-colors duration-300">
      <aside
        className="sticky top-0 flex h-svh w-64 shrink-0 flex-col border-r px-4 py-6 backdrop-blur-xl transition-[background-color,border-color] duration-300 ease-out"
        style={{
          backgroundColor: 'var(--ld-navbar)',
          borderColor: 'var(--ld-card-border)',
        }}
      >
        <div className="mb-6 flex items-center justify-between gap-3 px-2">
          <Logo className="min-w-0 flex-1 pr-1" />
          <ThemeToggle className="shrink-0 self-center" />
        </div>
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--ld-nav-active-text)] opacity-90">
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
                    'ld-nav-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[background-color,color] duration-300 ease-out',
                    isActive
                      ? 'bg-[var(--ld-nav-active-bg)] text-[var(--ld-nav-active-text)] shadow-sm'
                      : 'text-[var(--ld-text-secondary)] hover:bg-[var(--ld-nav-hover-bg)] hover:text-[var(--ld-text)]',
                  ].join(' ')
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {link.label}
              </NavLink>
            )
          })}
          <NavLink
            to="/admin/about"
            className={({ isActive }) =>
              [
                'ld-nav-link mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[background-color,color] duration-300 ease-out',
                isActive
                  ? 'bg-[var(--ld-nav-active-bg)] text-[var(--ld-nav-active-text)] shadow-sm'
                  : 'text-[var(--ld-text-secondary)] hover:bg-[var(--ld-nav-hover-bg)] hover:text-[var(--ld-text)]',
              ].join(' ')
            }
          >
            <Info className="h-4 w-4 shrink-0" />
            About us
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              [
                'ld-nav-link mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[background-color,color] duration-300 ease-out',
                isActive
                  ? 'bg-[var(--ld-nav-active-bg)] text-[var(--ld-nav-active-text)] shadow-sm'
                  : 'text-[var(--ld-text-secondary)] hover:bg-[var(--ld-nav-hover-bg)] hover:text-[var(--ld-text)]',
              ].join(' ')
            }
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
        className="min-h-svh flex-1 overflow-auto p-6 text-[var(--ld-text)] transition-colors duration-300 md:p-10"
        style={{ backgroundColor: 'var(--ld-page)' }}
      >
        <Outlet />
      </MotionMain>
    </div>
  )
}
