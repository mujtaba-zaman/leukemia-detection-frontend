import { Navigate, useLocation } from 'react-router-dom'
import type { RouteGuardProps } from '../../types/routes'
import { useAuth } from '../hooks/useAuth'
import { LoadingScreen } from '../components/LoadingScreen'

export function ProtectedRoute({ children }: RouteGuardProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen label="Checking session…" />
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  return children
}
