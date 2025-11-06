import React, { useEffect, useState } from 'react'
import { X, Sparkles, Trophy } from 'lucide-react'
import { Button } from '../common/Button'

interface CelebrationModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  message?: string
  xpEarned?: number
  newAchievements?: string[]
}

export function CelebrationModal({
  isOpen,
  onClose,
  title,
  message,
  xpEarned,
  newAchievements = []
}: CelebrationModalProps) {
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              <Sparkles
                className="text-yellow-400"
                style={{
                  width: `${10 + Math.random() * 20}px`,
                  height: `${10 + Math.random() * 20}px`,
                  transform: `rotate(${Math.random() * 360}deg)`
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Modal Content */}
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative animate-bounce-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-6 animate-pulse">
            <Trophy className="h-10 w-10 text-white" />
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{title}</h2>

          {/* Message */}
          {message && (
            <p className="text-lg text-gray-600 mb-6">{message}</p>
          )}

          {/* XP Earned */}
          {xpEarned && (
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">XP Earned</p>
              <p className="text-4xl font-bold text-purple-600">+{xpEarned}</p>
            </div>
          )}

          {/* New Achievements */}
          {newAchievements.length > 0 && (
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 mb-6">
              <p className="text-sm text-gray-600 mb-3">New Badges!</p>
              <div className="space-y-2">
                {newAchievements.map((achievement, index) => (
                  <div key={index} className="flex items-center justify-center gap-2">
                    <Sparkles className="h-5 w-5 text-yellow-600" />
                    <span className="font-semibold text-gray-900">{achievement}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Continue Button */}
          <Button
            onClick={onClose}
            className="w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-lg font-semibold"
          >
            Awesome! 🎉
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
        @keyframes bounce-in {
          0% {
            transform: scale(0.3);
            opacity: 0;
          }
          50% {
            transform: scale(1.05);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-fall {
          animation: fall linear forwards;
        }
        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out;
        }
      `}</style>
    </div>
  )
}

