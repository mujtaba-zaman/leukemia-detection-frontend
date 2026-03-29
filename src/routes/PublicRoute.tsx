import { Navigate } from 'react-router-dom'
import type { RouteGuardProps } from '../../types/routes'
import { useAuth } from '../hooks/useAuth'
import { LoadingScreen } from '../components/LoadingScreen'

export function PublicRoute({ children }: RouteGuardProps) {
  const { user, profile, loading } = useAuth()

  if (loading) return <LoadingScreen label="Loading…" />
  if (user) {
    const to = profile?.role === 'admin' ? '/admin' : '/dashboard'
    return <Navigate to={to} replace />
  }

  return children
}
