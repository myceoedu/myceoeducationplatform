import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { createCheckoutSession, isStripeConfigured } from '../../lib/stripe'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Card } from '../../components/common/Card'
import toast from 'react-hot-toast'
import { UserPlus, Mail, Lock, User, Check } from 'lucide-react'

// Google SVG Icon Component
const GoogleIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
)

const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 19,
    features: ['Up to 2 children', 'All learning modules', 'Progress tracking', 'Email support']
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 29,
    features: ['Up to 5 children', 'All learning modules', 'Progress tracking', 'Priority support', 'Achievement badges'],
    popular: true
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 49,
    features: ['Unlimited children', 'All learning modules', 'Progress tracking', '24/7 support', 'Achievement badges', 'Company builder', 'Progress reports']
  }
]

export function ParentSignup() {
  const [step, setStep] = useState<'account' | 'plan'>('account')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'standard' | 'premium'>('standard')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const checkAuth = useAuthStore(state => state.checkAuth)

  const handleAccountStep = (e: React.FormEvent) => {
    e.preventDefault()
    setStep('plan')
  }

  const handleGoogleSignup = async () => {
    try {
      // Store that we're in signup flow
      localStorage.setItem('google_signup_flow', 'true')
      localStorage.setItem('selected_plan', selectedPlan)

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
      console.error('Google signup error:', error)
      toast.error(error.message || 'Failed to sign up with Google')
      localStorage.removeItem('google_signup_flow')
      localStorage.removeItem('selected_plan')
    }
  }

  const handleSignup = async () => {
    setIsLoading(true)

    try {
      // Validate email format
      if (!email.includes('@') || !email.includes('.')) {
        throw new Error('Please enter a valid email address')
      }

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role: 'parent',
            plan: selectedPlan
          }
        }
      })

      if (authError) {
        // Handle rate limit error
        if (authError.status === 429) {
          throw new Error('Too many signup attempts. Please wait a few minutes and try again.')
        }
        // Handle invalid email
        if (authError.message?.includes('invalid') || authError.message?.includes('Invalid')) {
          throw new Error('Please use a valid email address (test emails like @example.com are not allowed)')
        }
        throw authError
      }
      
      if (!authData.user) {
        throw new Error('Failed to create user account')
      }

      // Check if session was created (email confirmation not required)
      const { data: { session } } = await supabase.auth.getSession()
      
      // Database triggers will automatically create user and parent records
      // regardless of whether email confirmation is required
      
      if (session) {
        // User is immediately logged in (email confirmation disabled)
        // Update the auth store to reflect logged-in state
        await checkAuth()
        
        // Check if Stripe is configured
        if (!isStripeConfigured()) {
          console.warn('Stripe not fully configured. Skipping payment and redirecting to dashboard.')
          toast.success('Account created successfully! Welcome!')
          navigate('/parent/dashboard', { replace: true })
          return
        }

        try {
          // Create checkout session and redirect to Stripe
          const checkoutUrl = await createCheckoutSession(selectedPlan, authData.user.id)
          
          toast.success('Account created! Redirecting to payment...')
          // Redirect to Stripe Checkout (external redirect is fine)
          window.location.href = checkoutUrl
        } catch (error: any) {
          console.error('Stripe checkout error:', error)
          toast.error('Failed to initialize payment. Please try again or contact support.')
          // On error, still allow access to dashboard
          navigate('/parent/dashboard', { replace: true })
        }
      } else {
        // Email confirmation required
        toast.success('Account created! Please check your email to confirm your account before logging in.')
        navigate('/parent/login', { replace: true })
      }
    } catch (error: any) {
      console.error('Signup error:', error)
      toast.error(error.message || 'Failed to create account')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg mb-4">
            <UserPlus className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h1>
          <p className="text-gray-600">Start your 14-day free trial - no credit card required</p>
        </div>

        {/* Progress Steps */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="flex items-center justify-center">
            <div className={`flex items-center ${step === 'account' ? 'text-indigo-600' : 'text-green-600'}`}>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step === 'account' ? 'bg-indigo-600' : 'bg-green-600'
              } text-white font-semibold`}>
                {step === 'plan' ? <Check className="h-6 w-6" /> : '1'}
              </div>
              <span className="ml-2 font-medium">Account Info</span>
            </div>
            <div className="w-24 h-1 mx-4 bg-gray-300"></div>
            <div className={`flex items-center ${step === 'plan' ? 'text-indigo-600' : 'text-gray-400'}`}>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step === 'plan' ? 'bg-indigo-600' : 'bg-gray-300'
              } text-white font-semibold`}>
                2
              </div>
              <span className="ml-2 font-medium">Choose Plan</span>
            </div>
          </div>
        </div>

        {/* Account Step */}
        {step === 'account' && (
          <div className="max-w-md mx-auto">
            <Card className="shadow-xl">
              {/* Google Sign Up */}
              <div className="mb-6">
                <Button
                  type="button"
                  onClick={handleGoogleSignup}
                  variant="secondary"
                  className="w-full border-gray-300 hover:bg-gray-50"
                >
                  <GoogleIcon />
                  <span className="ml-2">Sign up with Google</span>
                </Button>
              </div>

              {/* Divider */}
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or sign up with email</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleAccountStep} className="space-y-6">
                <div>
                  <label htmlFor="signup-name" className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      required
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="parent@example.com"
                      required
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="signup-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={8}
                      className="pl-10"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Minimum 8 characters</p>
                </div>

                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
                  Continue to Plan Selection
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-center text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link to="/parent/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                    Sign in
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        )}

        {/* Plan Selection Step */}
        {step === 'plan' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {PLANS.map((plan) => (
                <Card
                  key={plan.id}
                  className={`cursor-pointer transition-all ${
                    selectedPlan === plan.id
                      ? 'ring-2 ring-indigo-600 shadow-xl'
                      : 'hover:shadow-lg'
                  } ${plan.popular ? 'border-2 border-indigo-600' : ''}`}
                  onClick={() => setSelectedPlan(plan.id as any)}
                >
                  {plan.popular && (
                    <div className="bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full inline-block mb-4">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                    <span className="text-gray-600">/month</span>
                  </div>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start">
                        <Check className="h-5 w-5 text-green-600 mr-2 shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      selectedPlan === plan.id
                        ? 'bg-indigo-600 hover:bg-indigo-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setSelectedPlan(plan.id as any)}
                  >
                    {selectedPlan === plan.id ? 'Selected' : 'Select Plan'}
                  </Button>
                </Card>
              ))}
            </div>

            <div className="max-w-md mx-auto space-y-4">
              <Button
                onClick={handleSignup}
                isLoading={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                Start 14-Day Free Trial
              </Button>
              <Button
                onClick={() => setStep('account')}
                variant="outline"
                className="w-full"
              >
                Back to Account Info
              </Button>
              <p className="text-center text-xs text-gray-600">
                No credit card required • Cancel anytime • 14-day money-back guarantee
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

