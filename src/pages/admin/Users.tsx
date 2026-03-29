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
        <h1 className="text-3xl font-bold text-white">User management</h1>
        <p className="mt-1 text-slate-400">
          Change roles between <span className="text-slate-300">user</span> and{' '}
          <span className="text-cyan-300">admin</span>. New sign-ups are always{' '}
          <span className="text-slate-300">user</span>.
        </p>
      </MotionDiv>
      {err && (
        <GlassCard className="mb-6 border-red-500/20">
          <p className="text-sm text-red-300">{err}</p>
        </GlassCard>
      )}
      <GlassCard className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">UID</th>
                <th className="px-4 py-3 font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-slate-500">
                    No users found
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const uid = row.uid || row.id
                  const role: UserRole = row.role === 'admin' ? 'admin' : 'user'
                  const isSelf = authUser?.uid === uid
                  return (
                    <tr key={uid} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-medium text-slate-200">{row.name || '—'}</td>
                      <td className="px-4 py-3 text-slate-400">{row.email || '—'}</td>
                      <td className="max-w-[140px] truncate px-4 py-3 font-mono text-xs text-slate-500">
                        {uid}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {role === 'admin' ? (
                            <Shield className="h-4 w-4 shrink-0 text-cyan-400" />
                          ) : (
                            <UserIcon className="h-4 w-4 shrink-0 text-slate-500" />
                          )}
                          <select
                            value={role}
                            disabled={updating === uid}
                            onChange={(e) => handleRoleChange(uid, e.target.value)}
                            className="rounded-lg border border-white/15 bg-[#0f172a] px-3 py-1.5 text-sm text-white focus:border-cyan-400/40 focus:outline-none disabled:opacity-50"
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>
                          {isSelf && (
                            <span className="text-xs text-slate-500">(you)</span>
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
      <p className="mt-4 text-xs text-slate-500">
        First admin: in Firebase Console → Firestore → <code className="text-cyan-500">users</code> →
        set <code className="text-cyan-500">role</code> to <code className="text-cyan-500">admin</code>{' '}
        for your account, then deploy rules and reload.
      </p>
    </div>
  )
}
