import React from 'react'
import { Flame } from 'lucide-react'

interface StreakDisplayProps {
  days: number
  size?: 'sm' | 'md' | 'lg'
}

export function StreakDisplay({ days, size = 'md' }: StreakDisplayProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl'
  }

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  }

  if (days === 0) {
    return (
      <div className={`inline-flex items-center gap-2 ${sizeClasses[size]} text-gray-400`}>
        <Flame className={iconSizes[size]} />
        <span className="font-bold">Start your streak!</span>
      </div>
    )
  }

  return (
    <div className={`inline-flex items-center gap-2 ${sizeClasses[size]}`}>
      <Flame className={`${iconSizes[size]} text-orange-500 animate-pulse`} />
      <span className="font-bold text-orange-600">
        {days} {days === 1 ? 'day' : 'days'}
      </span>
    </div>
  )
}

