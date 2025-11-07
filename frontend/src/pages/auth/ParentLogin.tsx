import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { useChildStore } from '../../store/childStore'
import { Card } from '../../components/common/Card'
import { 
  EmailInput, 
  PasswordInput, 
  AuthButton, 
  SocialButton, 
  RememberMe,
  ErrorMessage
} from '../../components/auth/FormComponents'
import toast from 'react-hot-toast'
import { LogIn } from 'lucide-react'

export function ParentLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const login = useAuthStore(state => state.login)

  // Clear any child session when mounting parent login
  useEffect(() => {
    const childReset = useChildStore.getState().reset
    childReset()
    localStorage.removeItem('child_session')
    
    // Load remembered email if any
    const rememberedEmail = localStorage.getItem('remembered_email')
    if (rememberedEmail) {
      setEmail(rememberedEmail)
      setRememberMe(true)
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      console.log('ParentLogin: Starting login process...')
      
      // Check if Supabase is configured
      if (!supabase) {
        throw new Error('Supabase client is not configured. Please check your environment variables.')
      }
      
      console.log('ParentLogin: Calling login with email:', email)
      
      // Use the auth store login method to update global state
      // This already handles user validation and role checking
      await login(email, password)
      
      console.log('ParentLogin: Login successful, checking user role...')
      
      // Wait a tiny bit to ensure Zustand state has fully updated
      await new Promise(resolve => setTimeout(resolve, 50))

      // Verify user is a parent using the auth store state (no additional API call needed)
      const { role, isAuthenticated } = useAuthStore.getState()
      
      console.log('ParentLogin: Current auth state:', { role, isAuthenticated })
      
      if (role !== 'parent') {
        await supabase.auth.signOut()
        throw new Error('This account is not authorized for parent access.')
      }

      // Handle remember me
      if (rememberMe) {
        localStorage.setItem('remembered_email', email)
      } else {
        localStorage.removeItem('remembered_email')
      }

      console.log('ParentLogin: Parent verification complete, redirecting to dashboard...')
      toast.success('Welcome back!')
      
      // Navigate with state to signal we're coming from login
      // This helps ProtectedRoute skip unnecessary auth checks
      navigate('/parent/dashboard', { 
        replace: true,
        state: { from: 'login' }
      })
      
      console.log('ParentLogin: Navigation initiated to /parent/dashboard')
    } catch (error: any) {
      console.error('ParentLogin: Login error:', error)
      
      // Handle specific error messages
      let errorMessage = error.message || 'Failed to login'
      if (error.message?.includes('Email not confirmed')) {
        errorMessage = 'Please check your email and click the confirmation link before logging in.'
      } else if (error.message?.includes('environment variables')) {
        errorMessage = 'Application configuration error. Please contact support.'
      } else if (error.message?.includes('Invalid')) {
        errorMessage = 'Invalid email or password. Please try again.'
      } else if (error.message?.includes('Too many')) {
        errorMessage = 'Too many login attempts. Please wait a few minutes and try again.'
      }
      
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/parent/dashboard`,
          skipBrowserRedirect: false,
        }
      })

      if (error) {
        throw error
      }
    } catch (error: any) {
      console.error('Google login error:', error)
      toast.error(error.message || 'Failed to sign in with Google')
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg mb-4">
            <LogIn className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Parent Login</h1>
          <p className="text-gray-600">Access your family's learning dashboard</p>
        </div>

        {/* Login Form */}
        <Card className="shadow-xl">
          {error && <ErrorMessage message={error} className="mb-4" />}
          
          <form onSubmit={handleLogin} className="space-y-5">
            <EmailInput
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@example.com"
              required
              autoComplete="email"
            />

            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />

            <div className="flex items-center justify-between">
              <RememberMe 
                checked={rememberMe}
                onChange={setRememberMe}
              />
              <Link 
                to="/parent/forgot-password" 
                className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
              >
                Forgot password?
              </Link>
            </div>

            <AuthButton
              type="submit"
              isLoading={isLoading}
              loadingText="Signing in..."
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </AuthButton>
          </form>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>
          </div>

          {/* Google Sign In */}
          <div className="mt-6">
            <SocialButton
              provider="google"
              onClick={handleGoogleLogin}
            >
              Sign in with Google
            </SocialButton>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/parent/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign up for free
              </Link>
            </p>
          </div>
        </Card>
        
        {/* Child Login Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Are you a child?{' '}
            <Link to="/child/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              Enter your code here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

