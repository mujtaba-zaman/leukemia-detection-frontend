import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, User as UserIcon } from 'lucide-react'
import { fetchAllUsers, updateUserRole } from '../../services/userService'
import { useAuth } from '../../hooks/useAuth'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import type { UserProfile } from '../../../types/user'
import type { UserRole } from '../../../types/user'

const MotionDiv = motion.div

export function Users() {
  const { user: authUser } = useAuth()
  const [rows, setRows] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  const load = useCallback(async () => {
    setErr(null)
    try {
      const list = await fetchAllUsers()
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? 0
        const tb = b.createdAt?.toMillis?.() ?? 0
        return tb - ta
      })
      setRows(list)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleRoleChange(uid: string, nextRole: string) {
    if (nextRole !== 'user' && nextRole !== 'admin') return
    const role = nextRole as UserRole
    setUpdating(uid)
    setErr(null)
    try {
      await updateUserRole(uid, role)
      setRows((prev) =>
        prev.map((r) => (r.id === uid || r.uid === uid ? { ...r, role } : r))
      )
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not update role')
    } finally {
      setUpdating(null)
    }
  }

  if (loading) return <LoadingScreen label="Loading users…" />

  return (
    <div className="mx-auto max-w-6xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">User management</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">
          Change roles between <span className="text-[var(--ld-text)]">user</span> and{' '}
          <span className="text-[var(--ld-btn-primary)]">admin</span>. New sign-ups are always{' '}
          <span className="text-[var(--ld-text)]">user</span>.
        </p>
      </MotionDiv>
      {err && (
        <GlassCard className="mb-6 border-red-500/20">
          <p className="text-sm text-[var(--ld-danger-text)]">{err}</p>
        </GlassCard>
      )}
      <GlassCard className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ld-table-row-border)] bg-[var(--ld-table-head-bg)] text-xs uppercase tracking-wider text-[var(--ld-text-muted)]">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">UID</th>
                <th className="px-4 py-3 font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-[var(--ld-text-muted)]">
                    No users found
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const uid = row.uid || row.id
                  const role: UserRole = row.role === 'admin' ? 'admin' : 'user'
                  const isSelf = authUser?.uid === uid
                  return (
                    <tr
                      key={uid}
                      className="border-b border-[var(--ld-table-row-border)] hover:bg-[var(--ld-table-row-hover)]"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--ld-text)]">{row.name || '—'}</td>
                      <td className="px-4 py-3 text-[var(--ld-text-secondary)]">{row.email || '—'}</td>
                      <td className="max-w-[140px] truncate px-4 py-3 font-mono text-xs text-[var(--ld-text-muted)]">
                        {uid}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {role === 'admin' ? (
                            <Shield className="h-4 w-4 shrink-0 text-[var(--ld-btn-primary)]" />
                          ) : (
                            <UserIcon className="h-4 w-4 shrink-0 text-[var(--ld-text-muted)]" />
                          )}
                          <select
                            value={role}
                            disabled={updating === uid}
                            onChange={(e) => handleRoleChange(uid, e.target.value)}
                            className="rounded-lg border border-[var(--ld-input-border)] bg-[var(--ld-input-bg)] px-3 py-1.5 text-sm text-[var(--ld-text)] transition-colors duration-300 focus:border-[var(--ld-input-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--ld-input-focus)] disabled:opacity-50"
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>
                          {isSelf && (
                            <span className="text-xs text-[var(--ld-text-muted)]">(you)</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
      <p className="mt-4 text-xs text-[var(--ld-text-muted)]">
        First admin: in Firebase Console → Firestore →{' '}
        <code className="text-[var(--ld-btn-primary)]">users</code> → set{' '}
        <code className="text-[var(--ld-btn-primary)]">role</code> to{' '}
        <code className="text-[var(--ld-btn-primary)]">admin</code>{' '}
        for your account, then deploy rules and reload.
      </p>
    </div>
  )
}
