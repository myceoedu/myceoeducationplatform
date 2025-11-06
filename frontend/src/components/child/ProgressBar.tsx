import React from 'react'

interface ProgressBarProps {
  current: number
  max: number
  label?: string
  color?: 'purple' | 'blue' | 'pink' | 'yellow'
  size?: 'sm' | 'md' | 'lg'
  showPercentage?: boolean
}

export function ProgressBar({ 
  current, 
  max, 
  label, 
  color = 'purple',
  size = 'md',
  showPercentage = false
}: ProgressBarProps) {
  const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0

  const colorClasses = {
    purple: 'bg-purple-500',
    blue: 'bg-blue-500',
    pink: 'bg-pink-500',
    yellow: 'bg-yellow-500'
  }

  const bgColorClasses = {
    purple: 'bg-purple-100',
    blue: 'bg-blue-100',
    pink: 'bg-pink-100',
    yellow: 'bg-yellow-100'
  }

  const heightClasses = {
    sm: 'h-2',
    md: 'h-4',
    lg: 'h-6'
  }

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-2">
          {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
          {showPercentage && (
            <span className="text-sm font-bold text-gray-900">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full ${bgColorClasses[color]} rounded-full overflow-hidden ${heightClasses[size]}`}>
        <div
          className={`${colorClasses[color]} ${heightClasses[size]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {!showPercentage && (
        <div className="mt-1 text-xs text-gray-600">
          {current} / {max}
        </div>
      )}
    </div>
  )
}

