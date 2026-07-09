import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { PublicRoute } from './PublicRoute'
import { ProtectedRoute } from './ProtectedRoute'
import { AdminRoute } from './AdminRoute'
import { AuthLayout } from '../layouts/AuthLayout'
import { UserLayout } from '../layouts/UserLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { Login } from '../pages/Login'
import { Register } from '../pages/Register'
import { Dashboard } from '../pages/user/Dashboard'
import { Upload } from '../pages/user/Upload'
import { Results } from '../pages/user/Results'
import { ResultDetail } from '../pages/user/ResultDetail'
import { Settings } from '../pages/user/Settings'
import { About } from '../pages/About'
import { AdminDashboard } from '../pages/admin/AdminDashboard'
import { Reports } from '../pages/admin/Reports'
import { Activity } from '../pages/admin/Activity'
import { Users } from '../pages/admin/Users'
import { AdminSettings } from '../pages/admin/AdminSettings'
import { LoadingScreen } from '../components/LoadingScreen'

function HomeRedirect() {
  const { user, profile, loading } = useAuth()
  if (loading) return <LoadingScreen label="Loading…" />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={profile?.role === 'admin' ? '/admin' : '/dashboard'} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <AuthLayout />
          </PublicRoute>
        }
      >
        <Route index element={<Login />} />
      </Route>
      <Route
        path="/register"
        element={
          <PublicRoute>
            <AuthLayout />
          </PublicRoute>
        }
      >
        <Route index element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/results" element={<Results />} />
        <Route path="/result/:id" element={<ResultDetail />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<About />} />
      </Route>
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="reports" element={<Reports />} />
        <Route path="activity" element={<Activity />} />
        <Route path="about" element={<About />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
