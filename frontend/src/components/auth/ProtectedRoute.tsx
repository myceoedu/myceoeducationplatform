import { Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import { useAuthStore } from '../../store/authStore'
import { LoadingSpinner } from '../common/LoadingSpinner'
import type { UserRole } from '../../lib/supabase'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  const isLoading = useAuthStore(state => state.isLoading)
  const role = useAuthStore(state => state.role)
  const checkAuth = useAuthStore(state => state.checkAuth)
  const [isInitializing, setIsInitializing] = useState(true)
  const hasCheckedRef = useRef(false)
  const location = useLocation()

  // Check if we're coming from a login page (just logged in)
  const isComingFromLogin = location.state?.from === 'login'

  useEffect(() => {
    const initAuth = async () => {
      console.log('ProtectedRoute: Initializing auth check', {
        isAuthenticated,
        role,
        isComingFromLogin,
        hasChecked: hasCheckedRef.current
      })

      // If already authenticated and coming from login, skip auth check
      // Just verify the auth state is ready and render
      if (isComingFromLogin && isAuthenticated && role) {
        console.log('ProtectedRoute: Coming from login with auth state ready')
        setIsInitializing(false)
        return
      }

      // If coming from login but state not ready yet, wait a bit
      if (isComingFromLogin && !hasCheckedRef.current) {
        console.log('ProtectedRoute: Coming from login, waiting for state sync...')
        hasCheckedRef.current = true
        // Give the auth state a moment to sync after login
        await new Promise(resolve => setTimeout(resolve, 150))
        setIsInitializing(false)
        return
      }

      // If already authenticated with correct role, no need to check again
      if (isAuthenticated && role) {
        console.log('ProtectedRoute: Already authenticated, skipping check')
        setIsInitializing(false)
        return
      }

      // Only perform full auth check if not already checked
      if (!hasCheckedRef.current) {
        console.log('ProtectedRoute: Performing full auth check...')
        hasCheckedRef.current = true
        await checkAuth()
      }
      
      setIsInitializing(false)
    }
    
    initAuth()
    // Note: We intentionally only run this once on mount to avoid re-checking
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Show loading spinner during initialization
  if (isLoading || isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Determine correct login path based on required role
  const loginPath = requiredRole === 'admin' ? '/admin/login' : '/parent/login'

  console.log('ProtectedRoute: Auth check complete', {
    isAuthenticated,
    role,
    requiredRole,
    willRedirect: !isAuthenticated || (requiredRole && role !== requiredRole)
  })

  if (!isAuthenticated) {
    console.log('ProtectedRoute: Not authenticated, redirecting to', loginPath)
    return <Navigate to={loginPath} replace />
  }

  if (requiredRole && role !== requiredRole) {
    console.log('ProtectedRoute: Role mismatch, redirecting to', loginPath)
    return <Navigate to={loginPath} replace />
  }

  console.log('ProtectedRoute: Access granted, rendering protected content')
  return <>{children}</>
}

