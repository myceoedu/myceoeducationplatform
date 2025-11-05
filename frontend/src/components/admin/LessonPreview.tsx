import { X } from 'lucide-react'
import { Button } from '../common/Button'
import { getEmbedUrl } from '../../utils/videoEmbed'
import type { Database } from '../../lib/supabase'

type Lesson = Database['public']['Tables']['lessons']['Row']

interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

interface LessonPreviewProps {
  isOpen: boolean
  onClose: () => void
  lesson: Lesson
}

export function LessonPreview({ isOpen, onClose, lesson }: LessonPreviewProps) {
  if (!isOpen) return null

  const renderContent = () => {
    switch (lesson.type) {
      case 'video':
        if (lesson.content_url) {
          const embedUrl = getEmbedUrl(lesson.content_url)
          return (
            <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src={embedUrl || ''}
                className="absolute top-0 left-0 w-full h-full rounded-lg"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )
        }
        return <p className="text-gray-500">No video URL provided</p>

      case 'text':
        if (lesson.content) {
          return (
            <div
              className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none"
              dangerouslySetInnerHTML={{ __html: lesson.content }}
            />
          )
        }
        return <p className="text-gray-500">No content available</p>

      case 'quiz':
        if (lesson.content) {
          try {
            const quizData = JSON.parse(lesson.content)
            return (
              <div className="space-y-6">
                {quizData.questions.map((q: QuizQuestion, index: number) => (
                  <div key={q.id} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm shrink-0">
                        {index + 1}
                      </div>
                      <p className="text-lg font-medium text-gray-900 flex-1">{q.question}</p>
                    </div>

                    <div className="space-y-2 ml-11">
                      {q.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`p-3 rounded-lg border-2 ${
                            optionIndex === q.correctAnswer
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-700">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>
                            <span className="text-gray-900">{option}</span>
                            {optionIndex === q.correctAnswer && (
                              <span className="ml-auto text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded">
                                Correct Answer
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {q.explanation && (
                      <div className="mt-4 ml-11 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm font-medium text-blue-900 mb-1">Explanation:</p>
                        <p className="text-sm text-blue-800">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          } catch (error) {
            console.error('Failed to parse quiz data:', error)
            return <p className="text-red-500">Failed to load quiz content</p>
          }
        }
        return <p className="text-gray-500">No quiz content available</p>

      case 'activity':
        return <p className="text-gray-500">Activity lessons are not yet supported in preview</p>

      default:
        return <p className="text-gray-500">Unknown lesson type</p>
    }
  }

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
              <h2 className="text-2xl font-bold text-gray-900">{lesson.title}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 capitalize">
                  {lesson.type}
                </span>
                {lesson.duration && (
                  <span className="text-sm text-gray-500">{lesson.duration} minutes</span>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">{renderContent()}</div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end">
            <Button onClick={onClose} variant="secondary">
              Close Preview
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

