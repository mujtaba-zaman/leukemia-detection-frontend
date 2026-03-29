import { Navigate } from 'react-router-dom'
import type { RouteGuardProps } from '../../types/routes'
import { useAuth } from '../hooks/useAuth'
import { LoadingScreen } from '../components/LoadingScreen'

export function AdminRoute({ children }: RouteGuardProps) {
  const { user, profile, loading } = useAuth()

  if (loading) return <LoadingScreen label="Checking session…" />
  if (!user) return <Navigate to="/login" replace />
  if (profile?.role !== 'admin') return <Navigate to="/dashboard" replace />

  return children
}
