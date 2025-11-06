import { Navigate } from 'react-router-dom'
import { useChildStore } from '../../store/childStore'
import { LoadingSpinner } from '../common/LoadingSpinner'
import { useEffect } from 'react'

interface ChildProtectedRouteProps {
  children: React.ReactNode
}

export function ChildProtectedRoute({ children }: ChildProtectedRouteProps) {
  const { isAuthenticated, isLoading, fetchChildProfile } = useChildStore()

  useEffect(() => {
    // Check if there's a child session and fetch profile
    const session = localStorage.getItem('child_session')
    if (session && !isAuthenticated) {
      fetchChildProfile()
    }
  }, [isAuthenticated, fetchChildProfile])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/child/login" replace />
  }

  return <>{children}</>
}

