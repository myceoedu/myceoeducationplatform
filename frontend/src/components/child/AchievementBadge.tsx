import React, { useState } from 'react'
import { Trophy, Lock, Sparkles, Star } from 'lucide-react'
import type { Database } from '../../lib/supabase'

type Achievement = Database['public']['Tables']['achievements']['Row']

interface AchievementBadgeProps {
  achievement: Achievement
  isEarned: boolean
  progress?: { current: number; max: number }
}

export function AchievementBadge({ achievement, isEarned, progress }: AchievementBadgeProps) {
  const [showDetails, setShowDetails] = useState(false)

  const rarityColors = {
    common: 'from-gray-400 to-gray-500',
    rare: 'from-blue-400 to-blue-600',
    epic: 'from-purple-400 to-purple-600',
    legendary: 'from-yellow-400 to-orange-500'
  }

  const rarityGlow = {
    common: 'shadow-gray-300',
    rare: 'shadow-blue-300',
    epic: 'shadow-purple-300',
    legendary: 'shadow-yellow-300'
  }

  return (
    <>
      <button
        onClick={() => setShowDetails(true)}
        className={`
          relative p-6 rounded-2xl transition-all duration-200
          ${isEarned 
            ? `bg-gradient-to-br ${rarityColors[achievement.rarity]} hover:scale-105 ${rarityGlow[achievement.rarity]} shadow-lg`
            : 'bg-gray-200 hover:scale-105'
          }
        `}
      >
        {/* Badge Icon */}
        <div className="flex justify-center mb-3">
          <div className={`
            w-16 h-16 rounded-full flex items-center justify-center
            ${isEarned ? 'bg-white/30' : 'bg-gray-300'}
          `}>
            {isEarned ? (
              <Trophy className={`h-8 w-8 ${isEarned ? 'text-white' : 'text-gray-500'}`} />
            ) : (
              <Lock className="h-8 w-8 text-gray-500" />
            )}
          </div>
        </div>

        {/* Badge Name */}
        <h3 className={`text-sm font-bold text-center mb-1 ${isEarned ? 'text-white' : 'text-gray-600'}`}>
          {achievement.name}
        </h3>

        {/* Rarity Indicator */}
        <div className="flex items-center justify-center gap-1 mb-2">
          {[...Array(achievement.rarity === 'legendary' ? 4 : achievement.rarity === 'epic' ? 3 : achievement.rarity === 'rare' ? 2 : 1)].map((_, i) => (
            <Star key={i} className={`h-3 w-3 ${isEarned ? 'text-yellow-300 fill-current' : 'text-gray-400'}`} />
          ))}
        </div>

        {/* XP Bonus */}
        {achievement.xp_bonus > 0 && (
          <div className={`text-xs font-semibold text-center ${isEarned ? 'text-white/90' : 'text-gray-500'}`}>
            +{achievement.xp_bonus} XP
          </div>
        )}

        {/* Progress for locked achievements */}
        {!isEarned && progress && (
          <div className="mt-3 text-xs text-gray-600 text-center">
            {progress.current}/{progress.max}
          </div>
        )}

        {/* Locked Overlay */}
        {!isEarned && (
          <div className="absolute inset-0 bg-gray-400/20 rounded-2xl flex items-center justify-center backdrop-blur-[1px]">
            <Lock className="h-8 w-8 text-gray-500" />
          </div>
        )}
      </button>

      {/* Details Modal */}
      {showDetails && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowDetails(false)}
        >
          <div 
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              {/* Large Badge Icon */}
              <div className={`
                inline-flex w-24 h-24 rounded-full items-center justify-center mb-6
                ${isEarned 
                  ? `bg-gradient-to-br ${rarityColors[achievement.rarity]}`
                  : 'bg-gray-300'
                }
              `}>
                {isEarned ? (
                  <Trophy className="h-12 w-12 text-white" />
                ) : (
                  <Lock className="h-12 w-12 text-gray-500" />
                )}
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{achievement.name}</h2>

              {/* Rarity */}
              <div className="flex items-center justify-center gap-1 mb-4">
                <Sparkles className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-semibold text-gray-600">
                  {achievement.rarity.charAt(0).toUpperCase() + achievement.rarity.slice(1)}
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-6">{achievement.description}</p>

              {/* XP Bonus */}
              {achievement.xp_bonus > 0 && (
                <div className="bg-purple-50 rounded-2xl p-4 mb-6">
                  <p className="text-sm text-gray-600 mb-1">Bonus Reward</p>
                  <p className="text-2xl font-bold text-purple-600">+{achievement.xp_bonus} XP</p>
                </div>
              )}

              {/* Progress */}
              {!isEarned && progress && (
                <div className="bg-gray-50 rounded-2xl p-4 mb-6">
                  <p className="text-sm text-gray-600 mb-2">Progress</p>
                  <div className="flex items-center justify-center gap-2">
                    <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${(progress.current / progress.max) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-gray-900">
                      {progress.current}/{progress.max}
                    </span>
                  </div>
                </div>
              )}

              {/* Status */}
              {isEarned ? (
                <div className="text-green-600 font-semibold">
                  ✓ Earned!
                </div>
              ) : (
                <div className="text-gray-500 font-semibold">
                  🔒 Locked
                </div>
              )}

              {/* Close Button */}
              <button
                onClick={() => setShowDetails(false)}
                className="mt-6 w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

