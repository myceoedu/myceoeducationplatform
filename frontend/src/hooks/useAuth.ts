import { useAuthStore } from '../store/authStore'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import type { UserRole } from '../lib/supabase'

export function useAuth(requiredRole?: UserRole) {
  const { user, role, isAuthenticated, isLoading } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin/login')
    }

    if (!isLoading && isAuthenticated && requiredRole && role !== requiredRole) {
      // User is authenticated but doesn't have the required role
      console.error('Access denied: insufficient permissions')
      navigate('/admin/login')
    }
  }, [isLoading, isAuthenticated, role, requiredRole, navigate])

  return {
    user,
    role,
    isAuthenticated,
    isLoading,
    isAdmin: role === 'admin',
    isParent: role === 'parent',
  }
}

export function useRequireAuth(requiredRole?: UserRole) {
  return useAuth(requiredRole)
}

