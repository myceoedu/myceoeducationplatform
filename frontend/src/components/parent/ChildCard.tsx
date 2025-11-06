import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import { useParentStore } from '../../store/parentStore'
import { formatChildCode } from '../../utils/childCodeGenerator'
import toast from 'react-hot-toast'
import {
  Eye,
  Edit,
  Trash2,
  Copy,
  Check,
  User,
  TrendingUp,
  Clock
} from 'lucide-react'

interface ChildCardProps {
  child: any
  onEdit: () => void
  onRemove: () => void
}

export function ChildCard({ child, onEdit, onRemove }: ChildCardProps) {
  const { getChildProgress } = useParentStore()
  const [progress, setProgress] = useState({ percentage: 0, completedModules: 0, totalModules: 0 })
  const [copied, setCopied] = useState(false)
  const [isLoadingProgress, setIsLoadingProgress] = useState(true)

  useEffect(() => {
    loadProgress()
  }, [child.id])

  const loadProgress = async () => {
    setIsLoadingProgress(true)
    try {
      const progressData = await getChildProgress(child.id)
      setProgress(progressData)
    } catch (error) {
      // Error already handled
    } finally {
      setIsLoadingProgress(false)
    }
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(child.code)
    setCopied(true)
    toast.success('Code copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getAgeText = (age: number) => {
    return `${age} years old`
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-200">
      <div className="space-y-4">
        {/* Header with Avatar and Name */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {child.profile_pic_url ? (
              <img
                src={child.profile_pic_url}
                alt={child.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-indigo-100"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-lg">
                  {getInitials(child.name)}
                </span>
              </div>
            )}
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">{child.name}</h3>
              <p className="text-sm text-gray-600">{getAgeText(child.age)}</p>
            </div>
          </div>
          
          <Badge variant="success">Active</Badge>
        </div>

        {/* Access Code */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-3 border border-indigo-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-indigo-600 mb-1">
                Access Code
              </div>
              <div className="text-lg font-bold text-gray-900 font-mono tracking-wider">
                {formatChildCode(child.code)}
              </div>
            </div>
            <Button
              onClick={handleCopyCode}
              variant="outline"
              size="sm"
              className={copied ? 'bg-green-50 border-green-300' : ''}
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Learning Progress
            </span>
            <span className="text-sm font-semibold text-indigo-600">
              {isLoadingProgress ? '...' : `${progress.percentage}%`}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {isLoadingProgress ? (
              'Loading...'
            ) : (
              `${progress.completedModules} of ${progress.totalModules} modules completed`
            )}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-xs font-medium text-gray-600">XP Earned</span>
            </div>
            <div className="text-lg font-bold text-gray-900">
              {child.total_xp.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-medium text-gray-600">Joined</span>
            </div>
            <div className="text-xs font-semibold text-gray-900">
              {new Date(child.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Link to={`/parent/children/${child.id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Button>
          </Link>
          <Button
            onClick={onEdit}
            variant="outline"
            size="sm"
            className="px-3"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            onClick={onRemove}
            variant="outline"
            size="sm"
            className="px-3 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

