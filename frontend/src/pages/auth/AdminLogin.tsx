import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useChildStore } from '../../store/childStore'
import { useParentStore } from '../../store/parentStore'
import { 
  EmailInput, 
  PasswordInput, 
  AuthButton,
  ErrorMessage
} from '../../components/auth/FormComponents'
import { GraduationCap } from 'lucide-react'
import toast from 'react-hot-toast'

export function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuthStore()
  
  // Check if we're in development mode
  const isDev = import.meta.env.DEV

  // Clear any child/parent session when mounting admin login
  useEffect(() => {
    useChildStore.getState().reset()
    useParentStore.getState().reset()
    localStorage.removeItem('child_session')
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      console.log('AdminLogin: Starting login...')
      await login(email, password)
      
      console.log('AdminLogin: Login successful, checking role...')
      
      // Wait a tiny bit to ensure Zustand state has fully updated
      await new Promise(resolve => setTimeout(resolve, 50))
      
      // Check if user is admin
      const { role, isAuthenticated } = useAuthStore.getState()
      
      console.log('AdminLogin: Current auth state:', { role, isAuthenticated })
      
      if (role !== 'admin') {
        const errorMsg = 'Access denied. Admin privileges required.'
        setError(errorMsg)
        toast.error(errorMsg)
        await useAuthStore.getState().logout()
        return
      }

      toast.success('Welcome back, Admin!')
      
      console.log('AdminLogin: Navigating to dashboard...')
      
      // Navigate with state to signal we're coming from login
      navigate('/admin/dashboard', { 
        replace: true,
        state: { from: 'login' }
      })
      
      console.log('AdminLogin: Navigation initiated to /admin/dashboard')
    } catch (error) {
      console.error('AdminLogin: Login error:', error)
      
      // Better error messages
      let errorMessage = 'Invalid email or password'
      if (error instanceof Error) {
        if (error.message.includes('Invalid')) {
          errorMessage = 'Invalid email or password. Please try again.'
        } else if (error.message.includes('Too many')) {
          errorMessage = 'Too many login attempts. Please wait a few minutes.'
        } else {
          errorMessage = error.message
        }
      }
      
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
            <GraduationCap className="h-8 w-8 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Portal</h1>
          <p className="text-gray-600 mt-2">Sign in to manage your LMS platform</p>
        </div>

        {/* Login Form */}
        {error && <ErrorMessage message={error} className="mb-4" />}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <EmailInput
            label="Admin Email"
            placeholder="admin@lms.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <PasswordInput
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          <AuthButton
            type="submit"
            isLoading={isLoading}
            loadingText="Verifying credentials..."
          >
            Sign In to Admin Portal
          </AuthButton>
        </form>

        {/* Demo Credentials (development only) */}
        {isDev && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs font-semibold text-amber-800 mb-2">Development Mode - Demo Credentials:</p>
            <p className="text-xs text-amber-700 font-mono">Email: admin@lms.com</p>
            <p className="text-xs text-amber-700 font-mono">Password: admin123</p>
          </div>
        )}
      </div>
    </div>
  )
}

