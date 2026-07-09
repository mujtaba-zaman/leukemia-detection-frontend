import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, User as UserIcon, Check, X, Clock, Trash2, Lock } from 'lucide-react'
import { deleteUser, fetchAllUsers, updateUserRole, updateUserStatus } from '../../services/userService'
import { useAuth } from '../../hooks/useAuth'
import { GlassCard } from '../../components/GlassCard'
import { LoadingScreen } from '../../components/LoadingScreen'
import { isSuperAdmin } from '../../constants/admins'
import type { UserProfile } from '../../../types/user'
import type { UserRole, UserStatus } from '../../../types/user'

function normalizeStatus(s: UserStatus | undefined): UserStatus {
  return s === 'pending' || s === 'rejected' || s === 'removed' ? s : 'approved'
}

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

  async function handleStatusChange(uid: string, status: UserStatus) {
    setUpdating(uid)
    setErr(null)
    try {
      await updateUserStatus(uid, status)
      setRows((prev) => prev.map((r) => (r.id === uid || r.uid === uid ? { ...r, status } : r)))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not update status')
    } finally {
      setUpdating(null)
    }
  }

  async function handleDelete(uid: string, email: string, name: string) {
    if (isSuperAdmin(email)) return
    const label = name || email || 'this user'
    if (
      !window.confirm(
        `Remove ${label}? They will be blocked from signing in. You can restore them later, but their email cannot be reused for a new account.`,
      )
    ) {
      return
    }
    setUpdating(uid)
    setErr(null)
    try {
      await deleteUser(uid)
      // Soft-delete: keep the row but mark it removed.
      setRows((prev) => prev.map((r) => (r.id === uid || r.uid === uid ? { ...r, status: 'removed' } : r)))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not remove user')
    } finally {
      setUpdating(null)
    }
  }

  if (loading) return <LoadingScreen label="Loading users…" />

  const pendingCount = rows.filter((r) => normalizeStatus(r.status) === 'pending').length

  return (
    <div className="mx-auto max-w-6xl">
      <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--ld-text)]">User management</h1>
        <p className="mt-1 text-[var(--ld-text-secondary)]">
          Approve or reject new sign-ups and change roles between{' '}
          <span className="text-[var(--ld-text)]">user</span> and{' '}
          <span className="text-[var(--ld-btn-primary)]">admin</span>.
        </p>
        {pendingCount > 0 && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-sm text-amber-200 [html[data-theme=light]_&]:border-amber-300 [html[data-theme=light]_&]:bg-amber-50 [html[data-theme=light]_&]:text-amber-800">
            <Clock className="h-4 w-4" />
            {pendingCount} {pendingCount === 1 ? 'account is' : 'accounts are'} awaiting approval
          </p>
        )}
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
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[var(--ld-text-muted)]">
                    No users found
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const uid = row.uid || row.id
                  const role: UserRole = row.role === 'admin' ? 'admin' : 'user'
                  const status = normalizeStatus(row.status)
                  const isSelf = authUser?.uid === uid
                  const protectedAdmin = isSuperAdmin(row.email)
                  return (
                    <tr
                      key={uid}
                      className="border-b border-[var(--ld-table-row-border)] hover:bg-[var(--ld-table-row-hover)]"
                    >
                      <td className="px-4 py-3 font-medium text-[var(--ld-text)]">{row.name || '—'}</td>
                      <td className="px-4 py-3 text-[var(--ld-text-secondary)]">{row.email || '—'}</td>
                      <td className="px-4 py-3">
                        {status === 'pending' ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300 [html[data-theme=light]_&]:bg-amber-100 [html[data-theme=light]_&]:text-amber-800">
                              <Clock className="h-3 w-3" /> Pending
                            </span>
                            <button
                              type="button"
                              disabled={updating === uid}
                              onClick={() => handleStatusChange(uid, 'approved')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              disabled={updating === uid}
                              onClick={() => handleStatusChange(uid, 'rejected')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[var(--ld-danger-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--ld-danger-text)] transition-colors hover:bg-[var(--ld-danger-hover)] disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </div>
                        ) : status === 'rejected' ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ld-danger-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ld-danger-text)]">
                              <X className="h-3 w-3" /> Rejected
                            </span>
                            <button
                              type="button"
                              disabled={updating === uid}
                              onClick={() => handleStatusChange(uid, 'approved')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                          </div>
                        ) : status === 'removed' ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ld-danger-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ld-danger-text)]">
                              <Trash2 className="h-3 w-3" /> Removed
                            </span>
                            <button
                              type="button"
                              disabled={updating === uid}
                              onClick={() => handleStatusChange(uid, 'approved')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" /> Restore
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400 [html[data-theme=light]_&]:bg-emerald-100 [html[data-theme=light]_&]:text-emerald-700">
                            <Check className="h-3 w-3" /> Approved
                          </span>
                        )}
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
                            disabled={updating === uid || protectedAdmin}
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
                      <td className="px-4 py-3">
                        {protectedAdmin ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ld-text-muted)]">
                            <Lock className="h-3.5 w-3.5" /> Protected
                          </span>
                        ) : status === 'removed' ? (
                          <span className="text-xs text-[var(--ld-text-muted)]">—</span>
                        ) : (
                          <button
                            type="button"
                            disabled={updating === uid}
                            onClick={() => handleDelete(uid, row.email || '', row.name || '')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[var(--ld-danger-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ld-danger-text)] transition-colors hover:bg-[var(--ld-danger-hover)] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        )}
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
