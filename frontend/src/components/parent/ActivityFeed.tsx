import { Card } from '../common/Card'
import { Badge } from '../common/Badge'
import {
  BookOpen,
  CheckCircle,
  Award,
  Play,
  Clock
} from 'lucide-react'

interface Activity {
  id: string
  type: 'module_start' | 'lesson_complete' | 'quiz_attempt' | 'module_complete'
  completed_at: string
  points: number
  result?: Record<string, unknown> | null
}

interface ActivityFeedProps {
  activities: Activity[]
  isLoading?: boolean
}

export function ActivityFeed({ activities, isLoading }: ActivityFeedProps) {
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'module_start':
        return <Play className="h-5 w-5 text-blue-600" />
      case 'lesson_complete':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'quiz_attempt':
        return <BookOpen className="h-5 w-5 text-purple-600" />
      case 'module_complete':
        return <Award className="h-5 w-5 text-yellow-600" />
      default:
        return <BookOpen className="h-5 w-5 text-gray-600" />
    }
  }

  const getActivityTitle = (type: Activity['type']) => {
    switch (type) {
      case 'module_start':
        return 'Started Module'
      case 'lesson_complete':
        return 'Completed Lesson'
      case 'quiz_attempt':
        return 'Attempted Quiz'
      case 'module_complete':
        return 'Completed Module'
      default:
        return 'Activity'
    }
  }

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'module_start':
        return 'bg-blue-50 border-blue-200'
      case 'lesson_complete':
        return 'bg-green-50 border-green-200'
      case 'quiz_attempt':
        return 'bg-purple-50 border-purple-200'
      case 'module_complete':
        return 'bg-yellow-50 border-yellow-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  if (isLoading) {
    return (
      <Card title="Recent Activity">
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center gap-3 p-3 bg-gray-100 rounded-lg">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  }

  if (activities.length === 0) {
    return (
      <Card title="Recent Activity">
        <div className="text-center py-12">
          <Clock className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No recent activity</p>
          <p className="text-sm text-gray-400 mt-1">
            Activities will appear here as your child learns
          </p>
        </div>
      </Card>
    )
  }

  return (
    <Card title="Recent Activity" subtitle={`Last ${activities.length} activities`}>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className={`flex items-center gap-3 p-3 rounded-lg border ${getActivityColor(activity.type)}`}
          >
            <div className="flex-shrink-0 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
              {getActivityIcon(activity.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-900 text-sm">
                  {getActivityTitle(activity.type)}
                </p>
                {activity.points > 0 && (
                  <Badge variant="warning" className="text-xs">
                    +{activity.points} XP
                  </Badge>
                )}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {formatTimeAgo(activity.completed_at)}
              </p>
              {activity.result && activity.type === 'quiz_attempt' && (
                <p className="text-xs text-gray-700 mt-1">
                  Score: {(activity.result as any).score || 'N/A'}%
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

