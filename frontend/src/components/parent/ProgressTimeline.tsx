import { Card } from '../common/Card'
import { Badge } from '../common/Badge'
import { CheckCircle, Circle, Lock } from 'lucide-react'

interface Module {
  id: string
  title: string
  completed: boolean
  completedAt?: string
  locked: boolean
}

interface ProgressTimelineProps {
  modules: Module[]
  isLoading?: boolean
}

export function ProgressTimeline({ modules, isLoading }: ProgressTimelineProps) {
  if (isLoading) {
    return (
      <Card title="Learning Timeline">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse flex items-center gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (modules.length === 0) {
    return (
      <Card title="Learning Timeline">
        <div className="text-center py-12">
          <Circle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No modules available</p>
        </div>
      </Card>
    )
  }

  const completedCount = modules.filter(m => m.completed).length
  const progressPercentage = Math.round((completedCount / modules.length) * 100)

  return (
    <Card title="Learning Timeline" subtitle={`${completedCount} of ${modules.length} modules completed`}>
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-semibold text-indigo-600">{progressPercentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-1">
        {modules.map((module, index) => {
          const isLast = index === modules.length - 1
          
          return (
            <div key={module.id} className="relative">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
                      module.completed
                        ? 'bg-green-500'
                        : module.locked
                        ? 'bg-gray-300'
                        : 'bg-indigo-500'
                    }`}
                  >
                    {module.completed ? (
                      <CheckCircle className="h-5 w-5 text-white" />
                    ) : module.locked ? (
                      <Lock className="h-4 w-4 text-white" />
                    ) : (
                      <Circle className="h-5 w-5 text-white" />
                    )}
                  </div>
                  
                  {/* Connecting Line */}
                  {!isLast && (
                    <div
                      className={`absolute left-4 top-8 w-0.5 h-12 ${
                        module.completed ? 'bg-green-300' : 'bg-gray-300'
                      }`}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-8">
                  <div className="flex items-center gap-2 mb-1">
                    <h4
                      className={`font-medium ${
                        module.completed
                          ? 'text-gray-900'
                          : module.locked
                          ? 'text-gray-400'
                          : 'text-gray-700'
                      }`}
                    >
                      {module.title}
                    </h4>
                    {module.completed && (
                      <Badge variant="success" className="text-xs">
                        Completed
                      </Badge>
                    )}
                    {module.locked && (
                      <Badge variant="neutral" className="text-xs">
                        Locked
                      </Badge>
                    )}
                  </div>
                  
                  {module.completedAt && (
                    <p className="text-xs text-gray-500">
                      Completed on{' '}
                      {new Date(module.completedAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  )}
                  
                  {!module.completed && !module.locked && (
                    <p className="text-xs text-indigo-600 font-medium">
                      In Progress
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

