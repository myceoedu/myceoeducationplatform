import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useParentStore } from '../../store/parentStore'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { ActivityFeed } from '../../components/parent/ActivityFeed'
import { ProgressTimeline } from '../../components/parent/ProgressTimeline'
import { formatChildCode } from '../../utils/childCodeGenerator'
import {
  ArrowLeft,
  TrendingUp,
  Award,
  Building2,
  Download,
  Copy,
  Check
} from 'lucide-react'
import toast from 'react-hot-toast'

export function ChildDetail() {
  const { id } = useParams<{ id: string }>()
  const { children, getChildProgress, getChildActivities } = useParentStore()
  const [child, setChild] = useState<any>(null)
  const [progress, setProgress] = useState<any>(null)
  const [activities, setActivities] = useState<any[]>([])
  const [modules, setModules] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (id) {
      loadChildData()
    }
  }, [id, children])

  const loadChildData = async () => {
    setIsLoading(true)
    try {
      // Find child
      const foundChild = children.find(c => c.id === id)
      setChild(foundChild)

      if (foundChild) {
        // Load progress and activities
        const [progressData, activitiesData] = await Promise.all([
          getChildProgress(foundChild.id),
          getChildActivities(foundChild.id, 10)
        ])
        
        setProgress(progressData)
        setActivities(activitiesData)

        // Mock modules data (would come from API in real app)
        setModules([
          { id: '1', title: 'Money Basics', completed: true, completedAt: new Date().toISOString(), locked: false },
          { id: '2', title: 'Entrepreneurship 101', completed: false, locked: false },
          { id: '3', title: 'Advanced Business', completed: false, locked: true }
        ])
      }
    } catch (error) {
      toast.error('Failed to load child details')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyCode = () => {
    if (child) {
      navigator.clipboard.writeText(child.code)
      setCopied(true)
      toast.success('Code copied!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleExportProgress = () => {
    toast.success('PDF export coming soon!')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!child) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Child not found</p>
        <Link to="/parent/dashboard">
          <Button className="mt-4">Back to Dashboard</Button>
        </Link>
      </div>
    )
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/parent/dashboard">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">Child Details</h1>
          <p className="text-gray-600 mt-1">View {child.name}'s learning progress and activities</p>
        </div>
        <Button onClick={handleExportProgress} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Child Overview Card */}
      <Card>
        <div className="flex items-start gap-6">
          {/* Avatar */}
          {child.profile_pic_url ? (
            <img
              src={child.profile_pic_url}
              alt={child.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-indigo-100"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-3xl">{getInitials(child.name)}</span>
            </div>
          )}

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-900">{child.name}</h2>
              <Badge variant="success">Active</Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-sm text-gray-600">Age</p>
                <p className="font-semibold text-gray-900">{child.age} years</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Access Code</p>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-gray-900 font-mono">
                    {formatChildCode(child.code)}
                  </p>
                  <button
                    onClick={handleCopyCode}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total XP</p>
                <p className="font-semibold text-gray-900">{child.total_xp.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="font-semibold text-gray-900">
                  {new Date(child.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Progress</p>
              <p className="text-2xl font-bold text-gray-900">
                {progress?.percentage || 0}%
              </p>
              <p className="text-xs text-gray-500">
                {progress?.completedModules || 0} / {progress?.totalModules || 0} modules
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Achievements</p>
              <p className="text-2xl font-bold text-gray-900">0</p>
              <p className="text-xs text-gray-500">Badges earned</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Company</p>
              <p className="text-lg font-bold text-gray-900">Not Created</p>
              <p className="text-xs text-gray-500">Virtual business</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Progress Timeline and Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProgressTimeline modules={modules} isLoading={false} />
        <ActivityFeed activities={activities} isLoading={false} />
      </div>

      {/* Achievements Section (Placeholder) */}
      <Card title="Achievements & Badges">
        <div className="text-center py-12">
          <Award className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No achievements yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Achievements will appear here as {child.name} progresses
          </p>
        </div>
      </Card>
    </div>
  )
}

