import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { LoadingSpinner } from '../common/LoadingSpinner'
import type { UserRole } from '../../lib/supabase'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, role } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Determine correct login path based on required role
  const loginPath = requiredRole === 'admin' ? '/admin/login' : '/parent/login'

  if (!isAuthenticated) {
    return <Navigate to={loginPath} replace />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={loginPath} replace />
  }

  return <>{children}</>
}

