import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useModuleStore } from '../../store/moduleStore'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { LessonEditor } from '../../components/admin/LessonEditor'
import { LessonPreview } from '../../components/admin/LessonPreview'
import { Save, ArrowLeft, Eye, Plus, Edit2, Trash2, GripVertical } from 'lucide-react'
import toast from 'react-hot-toast'
import type { DifficultyLevel, Database } from '../../lib/supabase'

type Lesson = Database['public']['Tables']['lessons']['Row']

export function ModuleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentModule, fetchModule, createModule, updateModule, publishModule, deleteLesson, reorderLessons, isLoading } = useModuleStore()
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    track: '',
    order: 1,
    xp: 100,
    difficulty: 'beginner' as DifficultyLevel,
    prerequisites: [] as string[],
  })

  const [isSaving, setIsSaving] = useState(false)
  const [isLessonEditorOpen, setIsLessonEditorOpen] = useState(false)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null)
  const [draggedLessonIndex, setDraggedLessonIndex] = useState<number | null>(null)

  useEffect(() => {
    if (id) {
      fetchModule(id)
    }
  }, [id, fetchModule])

  useEffect(() => {
    if (currentModule && id) {
      setFormData({
        title: currentModule.title,
        description: currentModule.description || '',
        track: currentModule.track,
        order: currentModule.order,
        xp: currentModule.xp,
        difficulty: currentModule.difficulty,
        prerequisites: currentModule.prerequisites || [],
      })
    }
  }, [currentModule, id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      if (id) {
        await updateModule(id, formData)
        toast.success('Module updated successfully')
      } else {
        const newModule = await createModule({
          ...formData,
          published: false,
        })
        toast.success('Module created successfully')
        navigate(`/admin/modules/${newModule.id}/edit`)
      }
    } catch {
      toast.error(id ? 'Failed to update module' : 'Failed to create module')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!id) {
      toast.error('Please save the module first')
      return
    }

    try {
      await publishModule(id)
      toast.success('Module published successfully')
    } catch {
      toast.error('Failed to publish module')
    }
  }

  const handleAddLesson = () => {
    setSelectedLesson(null)
    setIsLessonEditorOpen(true)
  }

  const handleEditLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setIsLessonEditorOpen(true)
  }

  const handleDeleteLesson = async (lessonId: string) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) {
      return
    }

    try {
      await deleteLesson(lessonId)
      toast.success('Lesson deleted successfully')
    } catch {
      toast.error('Failed to delete lesson')
    }
  }

  const handleLessonSave = () => {
    setIsLessonEditorOpen(false)
    setSelectedLesson(null)
    if (id) {
      fetchModule(id)
    }
  }

  const handlePreviewLesson = (lesson: Lesson) => {
    setPreviewLesson(lesson)
  }

  const handleDragStart = (index: number) => {
    setDraggedLessonIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedLessonIndex === null || draggedLessonIndex === index) return

    const lessons = currentModule?.lessons || []
    const newLessons = [...lessons]
    const draggedLesson = newLessons[draggedLessonIndex]
    newLessons.splice(draggedLessonIndex, 1)
    newLessons.splice(index, 0, draggedLesson)

    setDraggedLessonIndex(index)
  }

  const handleDragEnd = async () => {
    if (draggedLessonIndex === null || !id || !currentModule?.lessons) return

    const lessonIds = currentModule.lessons.map((lesson) => lesson.id)

    try {
      await reorderLessons(id, lessonIds)
      toast.success('Lessons reordered successfully')
    } catch {
      toast.error('Failed to reorder lessons')
      if (id) {
        fetchModule(id) // Refresh to restore original order
      }
    } finally {
      setDraggedLessonIndex(null)
    }
  }

  if (isLoading && id) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/modules')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {id ? 'Edit Module' : 'Create Module'}
            </h1>
            <p className="text-gray-600 mt-1">
              {id ? 'Update module details and content' : 'Create a new learning module'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {id && currentModule && !currentModule.published && (
            <Button variant="secondary" onClick={handlePublish}>
              <Eye className="h-4 w-4 mr-2" />
              Publish
            </Button>
          )}
        </div>
      </div>

      {/* Module Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card title="Basic Information">
          <div className="space-y-4">
            <Input
              label="Module Title"
              placeholder="e.g., Introduction to Money"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            <div>
              <label htmlFor="module-description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="module-description"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={4}
                placeholder="Describe what students will learn in this module..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Learning Track"
                placeholder="e.g., Money Basics"
                value={formData.track}
                onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                required
              />

              <Input
                label="Order"
                type="number"
                min="1"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                required
                helperText="Display order in the track"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="XP Reward"
                type="number"
                min="0"
                value={formData.xp}
                onChange={(e) => setFormData({ ...formData, xp: parseInt(e.target.value) })}
                required
                helperText="Experience points awarded on completion"
              />

              <Select
                label="Difficulty"
                options={[
                  { value: 'beginner', label: 'Beginner' },
                  { value: 'intermediate', label: 'Intermediate' },
                  { value: 'advanced', label: 'Advanced' },
                ]}
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as DifficultyLevel })}
                required
              />
            </div>
          </div>
        </Card>

        {/* Lessons Section */}
        {id && (
          <Card
            title="Lessons"
            subtitle={`${currentModule?.lessons?.length || 0} lessons`}
            actions={
              <Button onClick={handleAddLesson} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Lesson
              </Button>
            }
          >
            <div className="space-y-3">
              {currentModule?.lessons && currentModule.lessons.length > 0 ? (
                currentModule.lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`flex items-center gap-3 p-4 bg-gray-50 rounded-lg border-2 transition-all cursor-move ${
                      draggedLessonIndex === index
                        ? 'border-indigo-500 opacity-50'
                        : 'border-transparent hover:border-gray-200'
                    }`}
                  >
                    <button
                      type="button"
                      className="cursor-move text-gray-400 hover:text-gray-600"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-5 w-5" />
                    </button>

                    <span className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm shrink-0">
                      {index + 1}
                    </span>

                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{lesson.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800 capitalize">
                          {lesson.type}
                        </span>
                        {lesson.duration && (
                          <span className="text-sm text-gray-500">{lesson.duration} min</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePreviewLesson(lesson)}
                        title="Preview lesson"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditLesson(lesson)}
                        title="Edit lesson"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteLesson(lesson.id)}
                        className="text-red-600 hover:text-red-700"
                        title="Delete lesson"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <p className="text-gray-500 mb-4">No lessons yet</p>
                  <Button onClick={handleAddLesson} variant="secondary">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Lesson
                  </Button>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/admin/modules')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {id ? 'Save Changes' : 'Create Module'}
          </Button>
        </div>
      </form>

      {/* Lesson Editor Modal */}
      {id && (
        <LessonEditor
          isOpen={isLessonEditorOpen}
          onClose={() => {
            setIsLessonEditorOpen(false)
            setSelectedLesson(null)
          }}
          moduleId={id}
          lesson={selectedLesson}
          onSave={handleLessonSave}
        />
      )}

      {/* Lesson Preview Modal */}
      {previewLesson && (
        <LessonPreview
          isOpen={!!previewLesson}
          onClose={() => setPreviewLesson(null)}
          lesson={previewLesson}
        />
      )}
    </div>
  )
}

