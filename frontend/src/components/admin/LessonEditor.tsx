import { useState, useEffect } from 'react'
import { X, Save } from 'lucide-react'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Select } from '../common/Select'
import { RichTextEditor } from '../common/RichTextEditor'
import { QuizBuilder } from './QuizBuilder'
import type { QuizData, QuizQuestion } from '../../types/quiz'
import { useModuleStore } from '../../store/moduleStore'
import { isValidVideoUrl, getEmbedUrl } from '../../utils/videoEmbed'
import type { Database, LessonType } from '../../lib/supabase'
import toast from 'react-hot-toast'

type Lesson = Database['public']['Tables']['lessons']['Row']

interface LessonEditorProps {
  isOpen: boolean
  onClose: () => void
  moduleId: string
  lesson?: Lesson | null
  onSave: () => void
}

export function LessonEditor({ isOpen, onClose, moduleId, lesson, onSave }: LessonEditorProps) {
  const { createLesson, updateLesson, isLoading } = useModuleStore()

  const [formData, setFormData] = useState({
    title: '',
    type: 'text' as LessonType,
    content: '',
    content_url: '',
    duration: '',
    order: 1,
  })

  const [quizData, setQuizData] = useState<QuizData>({ questions: [] })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (lesson) {
      setFormData({
        title: lesson.title,
        type: lesson.type,
        content: lesson.content || '',
        content_url: lesson.content_url || '',
        duration: lesson.duration ? String(lesson.duration) : '',
        order: lesson.order,
      })

      // Parse quiz data if lesson is a quiz
      if (lesson.type === 'quiz' && lesson.content) {
        try {
          const parsed = JSON.parse(lesson.content)
          setQuizData(parsed)
        } catch (error) {
          console.error('Failed to parse quiz data:', error)
          setQuizData({ questions: [] })
        }
      }
    } else {
      // Reset form for new lesson
      setFormData({
        title: '',
        type: 'text',
        content: '',
        content_url: '',
        duration: '',
        order: 1,
      })
      setQuizData({ questions: [] })
    }
  }, [lesson, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      // Validation
      if (!formData.title.trim()) {
        toast.error('Please enter a lesson title')
        setIsSaving(false)
        return
      }

      if (formData.type === 'video') {
        if (!formData.content_url.trim()) {
          toast.error('Please enter a video URL')
          setIsSaving(false)
          return
        }
        if (!isValidVideoUrl(formData.content_url)) {
          toast.error('Please enter a valid YouTube or Vimeo URL')
          setIsSaving(false)
          return
        }
      }

      if (formData.type === 'text') {
        if (!formData.content.trim()) {
          toast.error('Please add lesson content')
          setIsSaving(false)
          return
        }
      }

      if (formData.type === 'quiz') {
        if (quizData.questions.length === 0) {
          toast.error('Please add at least one question')
          setIsSaving(false)
          return
        }

        // Validate questions
        for (let i = 0; i < quizData.questions.length; i++) {
          const q = quizData.questions[i]
          if (!q.question.trim()) {
            toast.error(`Question ${i + 1} is empty`)
            setIsSaving(false)
            return
          }
          if (q.options.length < 2) {
            toast.error(`Question ${i + 1} must have at least 2 options`)
            setIsSaving(false)
            return
          }
          if (q.options.some((opt) => !opt.trim())) {
            toast.error(`Question ${i + 1} has empty options`)
            setIsSaving(false)
            return
          }
        }
      }

      const lessonData = {
        module_id: moduleId,
        title: formData.title,
        type: formData.type,
        content:
          formData.type === 'quiz'
            ? JSON.stringify(quizData)
            : formData.type === 'text'
            ? formData.content
            : null,
        content_url: formData.type === 'video' ? formData.content_url : null,
        duration: formData.duration ? parseInt(formData.duration) : null,
        order: formData.order,
      }

      if (lesson) {
        await updateLesson(lesson.id, lessonData)
        toast.success('Lesson updated successfully')
      } else {
        await createLesson(lessonData)
        toast.success('Lesson created successfully')
      }

      onSave()
      onClose()
    } catch (error) {
      console.error('Save lesson error:', error)
      toast.error('Failed to save lesson')
    } finally {
      setIsSaving(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose} />

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {lesson ? 'Edit Lesson' : 'Create New Lesson'}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {formData.type === 'video' && 'Add a video lesson with YouTube or Vimeo'}
                {formData.type === 'text' && 'Create rich text content with formatting'}
                {formData.type === 'quiz' && 'Build a quiz with multiple choice questions'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Lesson Title"
                placeholder="e.g., Introduction to Saving Money"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />

              <Select
                label="Lesson Type"
                options={[
                  { value: 'text', label: 'Text Content' },
                  { value: 'video', label: 'Video' },
                  { value: 'quiz', label: 'Quiz' },
                ]}
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Duration (minutes)"
                type="number"
                min="0"
                placeholder="e.g., 10"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                helperText="Optional: estimated completion time"
              />

              <Input
                label="Order"
                type="number"
                min="1"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                helperText="Position in the module"
                required
              />
            </div>

            {/* Content based on type */}
            <div className="border-t border-gray-200 pt-6">
              {formData.type === 'video' && (
                <div className="space-y-4">
                  <Input
                    label="Video URL"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={formData.content_url}
                    onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
                    helperText="Paste a YouTube or Vimeo URL"
                    required
                  />
                  {formData.content_url && isValidVideoUrl(formData.content_url) && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preview
                      </label>
                      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                        <iframe
                          src={getEmbedUrl(formData.content_url) || ''}
                          className="absolute top-0 left-0 w-full h-full rounded-lg"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}
                  {formData.content_url && !isValidVideoUrl(formData.content_url) && (
                    <p className="text-sm text-red-600">
                      Please enter a valid YouTube or Vimeo URL
                    </p>
                  )}
                </div>
              )}

              {formData.type === 'text' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lesson Content
                  </label>
                  <RichTextEditor
                    content={formData.content}
                    onChange={(content) => setFormData({ ...formData, content })}
                    placeholder="Write your lesson content here. Use the toolbar to format text, add images, and embed videos..."
                  />
                </div>
              )}

              {formData.type === 'quiz' && (
                <QuizBuilder value={quizData} onChange={setQuizData} />
              )}
            </div>

            {/* Actions */}
            <div className="border-t border-gray-200 pt-6 flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSaving || isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {lesson ? 'Save Changes' : 'Create Lesson'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

