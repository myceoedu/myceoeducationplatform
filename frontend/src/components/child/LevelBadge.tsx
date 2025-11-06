import React from 'react'
import { Trophy, Star, Sparkles, Crown } from 'lucide-react'

interface LevelBadgeProps {
  level: number
  title?: string
  size?: 'sm' | 'md' | 'lg'
}

export function LevelBadge({ level, title, size = 'md' }: LevelBadgeProps) {
  const getIcon = () => {
    if (level >= 7) return <Crown className="h-full w-full" />
    if (level >= 5) return <Trophy className="h-full w-full" />
    if (level >= 3) return <Sparkles className="h-full w-full" />
    return <Star className="h-full w-full" />
  }

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base'
  }

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  }

  return (
    <div className="inline-flex flex-col items-center">
      <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold shadow-lg relative`}>
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-full" />
        <span className="relative z-10">{level}</span>
      </div>
      {title && (
        <span className="mt-2 text-xs font-medium text-gray-700 text-center max-w-[100px] truncate">
          {title}
        </span>
      )}
    </div>
  )
}

