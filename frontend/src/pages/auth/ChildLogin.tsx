import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useChildStore } from '../../store/childStore'
import { useParentStore } from '../../store/parentStore'
import { useAnalyticsStore } from '../../store/analyticsStore'
import { AuthButton, ErrorMessage } from '../../components/auth/FormComponents'
import { Sparkles, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

export function ChildLogin() {
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const navigate = useNavigate()
  const loginWithCode = useChildStore(state => state.loginWithCode)

  // Clear any parent/admin session when mounting child login
  useEffect(() => {
    const clearParentState = async () => {
      // Sign out from Supabase auth (parent/admin)
      await supabase.auth.signOut()
      
      // Reset all stores
      useParentStore.getState().reset()
      useAnalyticsStore.getState().reset()
    }
    
    clearParentState()
  }, [])

  const handleCodeChange = (index: number, value: string) => {
    // Only allow uppercase letters and numbers
    const sanitized = value.toUpperCase().replace(/[^A-Z0-9]/g, '')
    
    if (sanitized.length > 1) {
      // Handle paste
      const chars = sanitized.slice(0, 6).split('')
      const newCode = [...code]
      chars.forEach((char, i) => {
        if (index + i < 6) {
          newCode[index + i] = char
        }
      })
      setCode(newCode)
      
      // Focus last filled input or next empty
      const nextIndex = Math.min(index + chars.length, 5)
      const nextInput = document.getElementById(`code-${nextIndex}`)
      nextInput?.focus()
    } else if (sanitized.length === 1) {
      const newCode = [...code]
      newCode[index] = sanitized
      setCode(newCode)
      
      // Auto-focus next input
      if (index < 5) {
        const nextInput = document.getElementById(`code-${index + 1}`)
        nextInput?.focus()
      }
    } else if (value === '') {
      // Handle backspace
      const newCode = [...code]
      newCode[index] = ''
      setCode(newCode)
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && code[index] === '' && index > 0) {
      // Move to previous input on backspace if current is empty
      const prevInput = document.getElementById(`code-${index - 1}`)
      prevInput?.focus()
    } else if (e.key === 'Enter' && code.every(c => c !== '')) {
      handleSubmit()
    }
  }

  const handleSubmit = async () => {
    const fullCode = code.join('')
    if (fullCode.length !== 6) {
      return
    }

    setIsLoading(true)
    setError('')
    
    try {
      await loginWithCode(fullCode)
      
      // Success animation
      toast.success('Welcome! Let\'s start learning! 🎉')
      
      // Navigate with state to signal we're coming from login
      navigate('/child/dashboard', { 
        replace: true,
        state: { from: 'login' }
      })
    } catch (error: any) {
      // Show error with shake animation
      const errorMsg = error.message || 'Hmm, that code doesn\'t look right. Try again!'
      setError(errorMsg)
      setShake(true)
      
      // Clear code and refocus
      setCode(['', '', '', '', '', ''])
      setTimeout(() => {
        const firstInput = document.getElementById('code-0')
        firstInput?.focus()
        setShake(false)
      }, 500)
    } finally {
      setIsLoading(false)
    }
  }

  const isCodeComplete = code.every(c => c !== '')

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-400 via-pink-400 to-blue-400 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-2xl mb-6 transform hover:scale-110 transition-transform">
            <Sparkles className="h-10 w-10 text-purple-500" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Welcome Back!</h1>
          <p className="text-xl text-white/90">Enter your special code</p>
        </div>

        {/* Code Input */}
        <div className={`bg-white rounded-3xl shadow-2xl p-8 mb-6 transition-all ${shake ? 'animate-shake' : ''}`}>
          {error && (
            <div className="mb-6">
              <ErrorMessage message={error} />
            </div>
          )}
          
          <div className="flex gap-3 justify-center mb-8">
            {code.map((digit, index) => (
              <input
                key={index}
                id={`code-${index}`}
                type="text"
                maxLength={6}
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`
                  w-14 h-16 text-center text-3xl font-bold text-gray-900 
                  bg-gradient-to-br from-purple-50 to-pink-50 
                  border-2 rounded-2xl 
                  focus:ring-4 focus:ring-purple-200 
                  transition-all duration-200
                  ${error ? 'border-red-400 focus:border-red-500' : 'border-purple-300 focus:border-purple-500'}
                  ${digit ? 'scale-105' : 'scale-100'}
                `}
                autoFocus={index === 0}
                disabled={isLoading}
              />
            ))}
          </div>

          <AuthButton
            onClick={handleSubmit}
            disabled={!isCodeComplete}
            isLoading={isLoading}
            loadingText="Checking your code..."
            className="h-14 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105"
          >
            <span className="flex items-center justify-center gap-2">
              Let's Go! <ArrowRight className="h-5 w-5" />
            </span>
          </AuthButton>
        </div>

        {/* Add shake animation CSS */}
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
            20%, 40%, 60%, 80% { transform: translateX(10px); }
          }
          .animate-shake {
            animation: shake 0.5s;
          }
        `}</style>

        {/* Help Text */}
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 text-center">
          <p className="text-white text-sm mb-2">
            <strong>Don't have a code?</strong>
          </p>
          <p className="text-white/90 text-sm">
            Ask your parent to create an account for you!
          </p>
        </div>

        {/* Parent Login Link */}
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/parent/login')}
            className="text-white/80 hover:text-white text-sm underline transition-colors"
          >
            Parent Login
          </button>
        </div>
      </div>
    </div>
  )
}

