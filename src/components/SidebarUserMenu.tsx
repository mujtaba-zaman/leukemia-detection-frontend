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
    <div
      ref={ref}
      className="relative mt-auto border-t pt-4 transition-[border-color] duration-300"
      style={{ borderColor: 'var(--ld-card-border)' }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition-[background-color] duration-300 hover:bg-[var(--ld-nav-hover-bg)]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--ld-nav-active-bg)] text-xs font-bold tracking-tight text-[var(--ld-nav-active-text)]">
          {initials}
        </div>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--ld-text)]">
          {label}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--ld-text-muted)] transition ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-xl border py-1 shadow-lg backdrop-blur-lg transition-[background-color,border-color] duration-300"
          style={{
            backgroundColor: 'var(--ld-card)',
            borderColor: 'var(--ld-card-border)',
            boxShadow: 'var(--ld-shadow-card)',
          }}
        >
          <div
            className="border-b px-3 py-2 transition-[border-color] duration-300"
            style={{ borderColor: 'var(--ld-table-row-border)' }}
          >
            <p className="truncate text-sm font-medium text-[var(--ld-text)]">{name || 'User'}</p>
            <p className="truncate text-xs text-[var(--ld-text-secondary)]">{email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              void logout()
            }}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[var(--ld-danger-text)] transition-colors hover:bg-[var(--ld-danger-hover)]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
