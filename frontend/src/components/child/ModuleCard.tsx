import React from 'react'
import { Lock, Check, Star, ChevronRight } from 'lucide-react'
import { Badge } from '../common/Badge'
import { ProgressBar } from './ProgressBar'
import type { Database } from '../../lib/supabase'

type Module = Database['public']['Tables']['modules']['Row']

interface ModuleCardProps {
  module: Module
  isLocked: boolean
  isCompleted: boolean
  progress?: number
  onClick: () => void
}

export function ModuleCard({ module, isLocked, isCompleted, progress = 0, onClick }: ModuleCardProps) {
  const difficultyColors = {
    beginner: 'success' as const,
    intermediate: 'warning' as const,
    advanced: 'danger' as const
  }

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      className={`
        w-full text-left bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-200 p-6
        ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer transform hover:scale-105'}
        ${isCompleted ? 'border-2 border-green-400' : 'border-2 border-transparent'}
      `}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-bold text-gray-900">{module.title}</h3>
            {isCompleted && (
              <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Check className="h-4 w-4 text-white" />
              </div>
            )}
            {isLocked && (
              <div className="flex-shrink-0 w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                <Lock className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{module.description}</p>
        </div>
        <ChevronRight className={`h-6 w-6 ml-4 flex-shrink-0 ${isLocked ? 'text-gray-300' : 'text-purple-500'}`} />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge variant={difficultyColors[module.difficulty]}>
          {module.difficulty.charAt(0).toUpperCase() + module.difficulty.slice(1)}
        </Badge>
        <div className="flex items-center gap-1 text-yellow-600">
          <Star className="h-4 w-4 fill-current" />
          <span className="text-sm font-semibold">{module.xp} XP</span>
        </div>
        {module.track && (
          <Badge variant="info">
            {module.track}
          </Badge>
        )}
      </div>

      {!isCompleted && !isLocked && progress > 0 && (
        <div className="mt-4">
          <ProgressBar current={progress} max={100} size="sm" color="purple" showPercentage />
        </div>
      )}

      {isLocked && (
        <div className="mt-4 text-sm text-gray-500">
          🔒 Complete required modules first
        </div>
      )}

      {isCompleted && (
        <div className="mt-4 text-sm text-green-600 font-semibold">
          ✓ Completed!
        </div>
      )}
    </button>
  )
}

