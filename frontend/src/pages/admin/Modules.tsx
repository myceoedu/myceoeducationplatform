import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useModuleStore } from '../../store/moduleStore'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { EmptyState } from '../../components/common/EmptyState'
import { Input } from '../../components/common/Input'
import { Plus, BookOpen, Edit, Trash2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export function Modules() {
  const { modules, isLoading, fetchModules, publishModule, unpublishModule, deleteModule } = useModuleStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTrack, setFilterTrack] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchModules()
  }, [fetchModules])

  const handlePublishToggle = async (id: string, currentStatus: boolean) => {
    try {
      if (currentStatus) {
        await unpublishModule(id)
        toast.success('Module unpublished')
      } else {
        await publishModule(id)
        toast.success('Module published')
      }
    } catch (error) {
      toast.error('Failed to update module status')
    }
  }

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      try {
        await deleteModule(id)
        toast.success('Module deleted')
      } catch (error) {
        toast.error('Failed to delete module')
      }
    }
  }

  // Filter modules
  const filteredModules = modules.filter(module => {
    const matchesSearch = module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         module.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTrack = filterTrack === 'all' || module.track === filterTrack
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'published' && module.published) ||
                         (filterStatus === 'draft' && !module.published)
    return matchesSearch && matchesTrack && matchesStatus
  })

  // Get unique tracks
  const tracks = Array.from(new Set(modules.map(m => m.track)))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">📚 Learning Modules</h1>
            <p className="text-purple-100 text-lg">Create and manage your educational content</p>
          </div>
          <Link to="/admin/modules/new">
            <Button className="bg-white text-indigo-600 hover:bg-indigo-50 shadow-lg">
              <Plus className="h-4 w-4 mr-2" />
              Create Module
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search modules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterTrack}
            onChange={(e) => setFilterTrack(e.target.value)}
          >
            <option value="all">All Tracks</option>
            {tracks.map(track => (
              <option key={track} value={track}>{track}</option>
            ))}
          </select>
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </Card>

      {/* Modules List */}
      {filteredModules.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-16 w-16" />}
          title="No modules found"
          description={modules.length === 0 
            ? "Get started by creating your first learning module" 
            : "Try adjusting your filters"}
          action={modules.length === 0 ? {
            label: 'Create Module',
            onClick: () => window.location.href = '/admin/modules/new'
          } : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredModules.map((module) => (
            <Card key={module.id} className="hover:border-indigo-200 transition-colors">
              <div className="space-y-4">
                {/* Module Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {module.title}
                      </h3>
                      {module.published ? (
                        <Badge variant="success">✓ Published</Badge>
                      ) : (
                        <Badge variant="warning">Draft</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {module.description || 'No description'}
                    </p>
                  </div>
                </div>

                {/* Module Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <span className="text-xs text-indigo-600 font-medium block">Track</span>
                    <span className="text-sm font-semibold text-gray-900">{module.track}</span>
                  </div>
                  <div className="p-2 bg-purple-50 rounded-lg">
                    <span className="text-xs text-purple-600 font-medium block">Order</span>
                    <span className="text-sm font-semibold text-gray-900">#{module.order}</span>
                  </div>
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <span className="text-xs text-blue-600 font-medium block">XP Points</span>
                    <span className="text-sm font-semibold text-gray-900">{module.xp}</span>
                  </div>
                  <div className="p-2 bg-pink-50 rounded-lg">
                    <span className="text-xs text-pink-600 font-medium block">Difficulty</span>
                    <span className="text-sm font-semibold text-gray-900 capitalize">{module.difficulty}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                  <Link to={`/admin/modules/${module.id}/edit`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full group">
                      <Edit className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" />
                      Edit Module
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePublishToggle(module.id, module.published)}
                    className="hover:bg-indigo-50"
                  >
                    {module.published ? (
                      <EyeOff className="h-4 w-4 text-gray-600" />
                    ) : (
                      <Eye className="h-4 w-4 text-indigo-600" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(module.id, module.title)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

