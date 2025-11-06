import { useState } from 'react'
import { Button } from '../common/Button'
import { Check, X, ChevronRight, Trophy, RotateCcw } from 'lucide-react'

interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

interface QuizViewerProps {
  questions: QuizQuestion[]
  onComplete: (score: number) => void
  isSubmitting: boolean
}

export function QuizViewer({ questions, onComplete, isSubmitting }: QuizViewerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>(new Array(questions.length).fill(-1))
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)

  const currentQuestion = questions[currentQuestionIndex]
  const selectedAnswer = answers[currentQuestionIndex]

  const handleAnswerSelect = (optionIndex: number) => {
    if (isSubmitted) return
    
    const newAnswers = [...answers]
    newAnswers[currentQuestionIndex] = optionIndex
    setAnswers(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setShowExplanation(false)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setShowExplanation(false)
    }
  }

  const handleSubmit = () => {
    // Calculate score
    const correctCount = answers.reduce((count, answer, index) => {
      return count + (answer === questions[index].correctAnswer ? 1 : 0)
    }, 0)

    const score = Math.round((correctCount / questions.length) * 100)
    setIsSubmitted(true)
    setShowExplanation(true)
    
    // Call onComplete after a short delay to show feedback
    setTimeout(() => {
      onComplete(score)
    }, 2000)
  }

  const handleRetry = () => {
    setAnswers(new Array(questions.length).fill(-1))
    setCurrentQuestionIndex(0)
    setIsSubmitted(false)
    setShowExplanation(false)
  }

  const calculateScore = () => {
    const correctCount = answers.reduce((count, answer, index) => {
      return count + (answer === questions[index].correctAnswer ? 1 : 0)
    }, 0)
    return Math.round((correctCount / questions.length) * 100)
  }

  const allAnswered = answers.every(a => a !== -1)
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer
  const score = calculateScore()
  const passed = score >= 70

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="bg-white rounded-2xl shadow-md p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <span className="text-sm font-semibold text-gray-700">
            {answers.filter(a => a !== -1).length} / {questions.length} answered
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {currentQuestion.question}
        </h2>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const showCorrect = isSubmitted && index === currentQuestion.correctAnswer
            const showWrong = isSubmitted && isSelected && index !== currentQuestion.correctAnswer

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={isSubmitted}
                className={`
                  w-full text-left p-4 rounded-xl border-2 transition-all font-medium
                  ${isSelected && !isSubmitted
                    ? 'border-purple-500 bg-purple-50'
                    : !isSubmitted
                    ? 'border-gray-200 hover:border-purple-300 hover:bg-purple-50'
                    : ''
                  }
                  ${showCorrect
                    ? 'border-green-500 bg-green-50'
                    : ''
                  }
                  ${showWrong
                    ? 'border-red-500 bg-red-50'
                    : ''
                  }
                  ${isSubmitted ? 'cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="flex-1">{option}</span>
                  {showCorrect && (
                    <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center ml-3">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                  {showWrong && (
                    <div className="flex-shrink-0 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center ml-3">
                      <X className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Explanation */}
        {isSubmitted && showExplanation && currentQuestion.explanation && (
          <div className={`rounded-xl p-4 ${isCorrect ? 'bg-green-50' : 'bg-blue-50'}`}>
            <h3 className="font-bold text-gray-900 mb-2">
              {isCorrect ? '✓ Correct!' : 'ℹ️ Explanation'}
            </h3>
            <p className="text-gray-700">{currentQuestion.explanation}</p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6">
          <Button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            variant="outline"
          >
            Previous
          </Button>

          {currentQuestionIndex < questions.length - 1 ? (
            <Button
              onClick={handleNext}
              disabled={selectedAnswer === -1 && !isSubmitted}
            >
              Next <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          ) : !isSubmitted ? (
            <Button
              onClick={handleSubmit}
              disabled={!allAnswered || isSubmitting}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Score Display (after submission) */}
      {isSubmitted && (
        <div className={`rounded-3xl shadow-xl p-8 text-center ${
          passed
            ? 'bg-gradient-to-br from-green-400 to-emerald-500'
            : 'bg-gradient-to-br from-orange-400 to-red-500'
        } text-white`}>
          <div className="w-20 h-20 mx-auto mb-4 bg-white/30 rounded-full flex items-center justify-center">
            {passed ? (
              <Trophy className="h-10 w-10" />
            ) : (
              <RotateCcw className="h-10 w-10" />
            )}
          </div>
          
          <h2 className="text-3xl font-bold mb-2">
            {passed ? 'Great Job! 🎉' : 'Good Try!'}
          </h2>
          
          <p className="text-xl mb-4">Your Score: {score}%</p>
          
          <p className="text-white/90 mb-6">
            {passed
              ? 'You passed! Keep up the great work!'
              : 'You need 70% to pass. Try again - you can do it!'
            }
          </p>

          {!passed && (
            <Button
              onClick={handleRetry}
              className="bg-white text-orange-600 hover:bg-gray-100 font-semibold"
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              Try Again
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

