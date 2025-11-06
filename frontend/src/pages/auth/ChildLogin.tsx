import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChildStore } from '../../store/childStore'
import { Button } from '../../components/common/Button'
import { Sparkles, ArrowRight } from 'lucide-react'

export function ChildLogin() {
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const loginWithCode = useChildStore(state => state.loginWithCode)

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
    try {
      await loginWithCode(fullCode)
      navigate('/child/dashboard')
    } catch (error) {
      // Error is handled in store with toast
      setCode(['', '', '', '', '', ''])
      const firstInput = document.getElementById('code-0')
      firstInput?.focus()
    } finally {
      setIsLoading(false)
    }
  }

  const isCodeComplete = code.every(c => c !== '')

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400 flex items-center justify-center p-4">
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
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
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
                className="w-14 h-16 text-center text-3xl font-bold text-gray-900 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-300 rounded-2xl focus:border-purple-500 focus:ring-4 focus:ring-purple-200 transition-all"
                autoFocus={index === 0}
                disabled={isLoading}
              />
            ))}
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!isCodeComplete || isLoading}
            className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-300 disabled:to-gray-400 transform hover:scale-105 transition-all"
          >
            {isLoading ? (
              'Checking...'
            ) : (
              <>
                Let's Go! <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
        </div>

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

