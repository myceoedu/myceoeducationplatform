import { useState, useEffect } from 'react'
import { Plus, Trash2, GripVertical, Check } from 'lucide-react'
import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Card } from '../common/Card'
import type { QuizQuestion, QuizData } from '../../types/quiz'

// Re-export for backwards compatibility
export type { QuizQuestion, QuizData }

interface QuizBuilderProps {
  value: QuizData
  onChange: (data: QuizData) => void
}

export function QuizBuilder({ value, onChange }: QuizBuilderProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>(value.questions || [])
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  useEffect(() => {
    onChange({ questions })
  }, [questions, onChange])

  const addQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: `q-${Date.now()}`,
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
    }
    setQuestions([...questions, newQuestion])
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const updateQuestion = (index: number, field: keyof QuizQuestion, value: string | string[] | number) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions]
    const options = [...updated[questionIndex].options]
    options[optionIndex] = value
    updated[questionIndex] = { ...updated[questionIndex], options }
    setQuestions(updated)
  }

  const addOption = (questionIndex: number) => {
    const updated = [...questions]
    updated[questionIndex].options.push('')
    setQuestions(updated)
  }

  const removeOption = (questionIndex: number, optionIndex: number) => {
    if (questions[questionIndex].options.length <= 2) {
      return // Minimum 2 options required
    }
    const updated = [...questions]
    updated[questionIndex].options = updated[questionIndex].options.filter(
      (_, i) => i !== optionIndex
    )
    // Adjust correct answer if needed
    if (updated[questionIndex].correctAnswer >= updated[questionIndex].options.length) {
      updated[questionIndex].correctAnswer = updated[questionIndex].options.length - 1
    }
    setQuestions(updated)
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const items = [...questions]
    const draggedItem = items[draggedIndex]
    items.splice(draggedIndex, 1)
    items.splice(index, 0, draggedItem)
    setDraggedIndex(index)
    setQuestions(items)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Quiz Questions</h3>
          <p className="text-sm text-gray-500">
            {questions.length} {questions.length === 1 ? 'question' : 'questions'}
          </p>
        </div>
        <Button onClick={addQuestion} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add Question
        </Button>
      </div>

      {questions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">No questions yet</p>
          <Button onClick={addQuestion} variant="secondary">
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Question
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((question, questionIndex) => (
            <Card
              key={question.id}
              className={`${
                draggedIndex === questionIndex ? 'opacity-50' : ''
              } transition-opacity`}
            >
              <div className="space-y-4">
                {/* Question Header */}
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    className="cursor-move mt-2 text-gray-400 hover:text-gray-600"
                    draggable
                    onDragStart={() => handleDragStart(questionIndex)}
                    onDragOver={(e) => handleDragOver(e, questionIndex)}
                    onDragEnd={handleDragEnd}
                    title="Drag to reorder"
                  >
                    <GripVertical className="h-5 w-5" />
                  </button>

                  <div className="flex-1 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full font-semibold text-sm shrink-0 mt-1">
                        {questionIndex + 1}
                      </div>
                      <div className="flex-1">
                        <Input
                          placeholder="Enter your question"
                          value={question.question}
                          onChange={(e) =>
                            updateQuestion(questionIndex, 'question', e.target.value)
                          }
                          required
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeQuestion(questionIndex)}
                        className="text-red-600 hover:text-red-700 p-2"
                        title="Delete question"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Options */}
                    <div className="pl-11 space-y-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Answer Options (select the correct one)
                      </label>
                      {question.options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(questionIndex, 'correctAnswer', optionIndex)
                            }
                            className={`flex items-center justify-center w-6 h-6 rounded-full border-2 shrink-0 transition-colors ${
                              question.correctAnswer === optionIndex
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300 hover:border-green-500'
                            }`}
                            title="Mark as correct answer"
                          >
                            {question.correctAnswer === optionIndex && (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                          <span className="text-sm font-medium text-gray-500 w-6">
                            {String.fromCharCode(65 + optionIndex)}.
                          </span>
                          <Input
                            placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                            value={option}
                            onChange={(e) =>
                              updateOption(questionIndex, optionIndex, e.target.value)
                            }
                            required
                          />
                          {question.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeOption(questionIndex, optionIndex)}
                              className="text-red-600 hover:text-red-700 p-1"
                              title="Remove option"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      {question.options.length < 6 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => addOption(questionIndex)}
                          className="ml-8"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add Option
                        </Button>
                      )}
                    </div>

                    {/* Explanation (Optional) */}
                    <div className="pl-11">
                      <label htmlFor={`explanation-${questionIndex}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Explanation (optional)
                      </label>
                      <textarea
                        id={`explanation-${questionIndex}`}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        rows={2}
                        placeholder="Explain why this is the correct answer..."
                        value={question.explanation || ''}
                        onChange={(e) =>
                          updateQuestion(questionIndex, 'explanation', e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

