import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useChildStore } from '../../store/childStore'
import { QuizViewer } from '../../components/child/QuizViewer'
import { CelebrationModal } from '../../components/child/CelebrationModal'
import { Button } from '../../components/common/Button'
import { ArrowLeft, ArrowRight, CheckCircle, Star, BookOpen, Play } from 'lucide-react'
import toast from 'react-hot-toast'

export function ModuleViewer() {
  const { moduleId } = useParams<{ moduleId: string }>()
  const navigate = useNavigate()
  const { currentModule, fetchModule, completeLesson, completeModule } = useChildStore()
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0)
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set())
  const [showCelebration, setShowCelebration] = useState(false)
  const [celebrationData, setCelebrationData] = useState<any>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (moduleId) {
      fetchModule(moduleId)
    }
  }, [moduleId, fetchModule])

  if (!currentModule) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent" />
      </div>
    )
  }

  const currentLesson = currentModule.lessons[currentLessonIndex]
  const isLastLesson = currentLessonIndex === currentModule.lessons.length - 1
  const allLessonsCompleted = completedLessons.size === currentModule.lessons.length

  const handleLessonComplete = async () => {
    if (!currentLesson) return

    try {
      await completeLesson(currentLesson.id)
      setCompletedLessons(prev => new Set([...prev, currentLesson.id]))
      
      if (!isLastLesson) {
        // Move to next lesson
        setCurrentLessonIndex(currentLessonIndex + 1)
      }
    } catch (error) {
      console.error('Complete lesson error:', error)
    }
  }

  const handleQuizComplete = async (score: number) => {
    if (!moduleId) return

    setIsSubmitting(true)
    try {
      const result = await completeModule(moduleId, score)
      
      if (score >= 70) {
        // Show celebration
        setCelebrationData({
          xpEarned: result.xpEarned,
          newAchievements: result.newAchievements
        })
        setShowCelebration(true)
      } else {
        toast.error('You need 70% to pass. Try again!')
      }
    } catch (error) {
      console.error('Complete module error:', error)
      toast.error('Failed to complete module')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseCelebration = () => {
    setShowCelebration(false)
    navigate('/child/modules')
  }

  const handlePreviousLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1)
    }
  }

  const handleNextLesson = () => {
    if (currentLessonIndex < currentModule.lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1)
    }
  }

  const renderLessonContent = () => {
    if (!currentLesson) return null

    switch (currentLesson.type) {
      case 'video':
        return (
          <div className="space-y-6">
            <div className="bg-black rounded-2xl overflow-hidden aspect-video">
              {currentLesson.content_url ? (
                <iframe
                  src={currentLesson.content_url}
                  title={currentLesson.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white">
                  <div className="text-center">
                    <Play className="h-16 w-16 mx-auto mb-4 text-white/50" />
                    <p className="text-white/70">Video content coming soon</p>
                  </div>
                </div>
              )}
            </div>
            <Button
              onClick={handleLessonComplete}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              disabled={completedLessons.has(currentLesson.id)}
            >
              {completedLessons.has(currentLesson.id) ? (
                <>
                  <CheckCircle className="mr-2 h-5 w-5" /> Completed
                </>
              ) : (
                'Mark as Complete'
              )}
            </Button>
          </div>
        )

      case 'text':
        return (
          <div className="space-y-6">
            <div className="prose prose-lg max-w-none bg-white rounded-2xl p-8">
              {currentLesson.content ? (
                <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
              ) : (
                <p className="text-gray-500">No content available</p>
              )}
            </div>
            <Button
              onClick={handleLessonComplete}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              disabled={completedLessons.has(currentLesson.id)}
            >
              {completedLessons.has(currentLesson.id) ? (
                <>
                  <CheckCircle className="mr-2 h-5 w-5" /> Completed
                </>
              ) : (
                'Mark as Complete'
              )}
            </Button>
          </div>
        )

      case 'quiz':
        try {
          const quizData = currentLesson.content ? JSON.parse(currentLesson.content) : { questions: [] }
          return (
            <QuizViewer
              questions={quizData.questions}
              onComplete={handleQuizComplete}
              isSubmitting={isSubmitting}
            />
          )
        } catch (error) {
          return (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
              <p className="text-red-600">Unable to load quiz content</p>
            </div>
          )
        }

      default:
        return (
          <div className="bg-gray-50 rounded-2xl p-8 text-center">
            <p className="text-gray-600">Content type not supported yet</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl shadow-2xl p-8 text-white">
        <button
          onClick={() => navigate('/child/modules')}
          className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Modules
        </button>
        
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{currentModule.title}</h1>
            <p className="text-lg text-white/90">{currentModule.description}</p>
          </div>
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
            <Star className="h-5 w-5 text-yellow-300 fill-current" />
            <span className="font-bold">{currentModule.xp} XP</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Lesson Navigation Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-md p-4 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Lessons
            </h3>
            <div className="space-y-2">
              {currentModule.lessons.map((lesson, index) => (
                <button
                  key={lesson.id}
                  onClick={() => setCurrentLessonIndex(index)}
                  className={`
                    w-full text-left p-3 rounded-xl transition-all font-medium text-sm
                    ${index === currentLessonIndex
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                      : completedLessons.has(lesson.id)
                      ? 'bg-green-50 text-green-700 hover:bg-green-100'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate">{index + 1}. {lesson.title}</span>
                    {completedLessons.has(lesson.id) && (
                      <CheckCircle className="h-4 w-4 flex-shrink-0 ml-2" />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Progress */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-2">Progress</p>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${(completedLessons.size / currentModule.lessons.length) * 100}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {completedLessons.size} / {currentModule.lessons.length} completed
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Lesson Header */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-purple-600">
                Lesson {currentLessonIndex + 1} of {currentModule.lessons.length}
              </span>
              <span className="text-xs bg-gray-100 px-3 py-1 rounded-full font-semibold text-gray-700">
                {currentLesson?.type.toUpperCase()}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{currentLesson?.title}</h2>
          </div>

          {/* Lesson Content */}
          {renderLessonContent()}

          {/* Navigation Buttons */}
          {currentLesson?.type !== 'quiz' && (
            <div className="flex items-center justify-between">
              <Button
                onClick={handlePreviousLesson}
                disabled={currentLessonIndex === 0}
                variant="outline"
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Previous
              </Button>
              
              {!isLastLesson ? (
                <Button
                  onClick={handleNextLesson}
                >
                  Next <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              ) : allLessonsCompleted ? (
                <div className="text-green-600 font-semibold flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  All lessons completed!
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Celebration Modal */}
      <CelebrationModal
        isOpen={showCelebration}
        onClose={handleCloseCelebration}
        title="Module Complete!"
        message="Amazing work! You've completed this module!"
        xpEarned={celebrationData?.xpEarned}
        newAchievements={celebrationData?.newAchievements}
      />
    </div>
  )
}

