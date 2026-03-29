import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { userInitials, shortDisplayName } from '../utils/userDisplay'

export function SidebarUserMenu() {
  const { user, profile, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const name = profile?.name || user?.displayName || ''
  const email = user?.email || profile?.email || ''
  const initials = userInitials(name, email)
  const label = shortDisplayName(name, email)

  useEffect(() => {
    function close(e: MouseEvent) {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div ref={ref} className="relative mt-auto border-t border-white/10 pt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition hover:bg-white/5"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/35 to-blue-600/35 text-xs font-bold tracking-tight text-cyan-100">
          {initials}
        </div>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-200">{label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border border-white/10 bg-[#0f172a]/95 py-1 shadow-[0_-8px_32px_rgba(0,0,0,0.4)] backdrop-blur-lg"
        >
          <div className="border-b border-white/5 px-3 py-2">
            <p className="truncate text-sm font-medium text-white">{name || 'User'}</p>
            <p className="truncate text-xs text-slate-500">{email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              void logout()
            }}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-red-300 transition hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
