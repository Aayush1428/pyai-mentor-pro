import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { curriculum } from '../data/curriculum'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import {
  HelpCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Loader2,
  AlertCircle,
  ChevronRight,
  Award,
  Target,
  Code,
  BookOpen,
  Lightbulb,
} from 'lucide-react'

const questionTypes = [
  { id: 'mcq', name: 'Multiple Choice', icon: '🔘', description: 'Test your knowledge with MCQs' },
  { id: 'coding', name: 'Coding', icon: '💻', description: 'Write code to solve problems' },
  { id: 'conceptual', name: 'Conceptual', icon: '💡', description: 'Explain concepts in your own words' },
  { id: 'true-false', name: 'True/False', icon: '✅', description: 'Quick knowledge checks' },
]

const difficultyColors = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function PracticeQuestions() {
  const { settings } = useContext(AppContext)
  const [selectedPhase, setSelectedPhase] = useState(curriculum.phases[0].id)
  const [selectedType, setSelectedType] = useState('mcq')
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium')
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [userCode, setUserCode] = useState('')
  const [showExplanation, setShowExplanation] = useState(false)

  const phase = curriculum.phases.find(p => p.id === selectedPhase)

  const generateQuestions = async () => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setQuestions([])
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore({ correct: 0, total: 0 })
    setUserCode('')
    setShowExplanation(false)

    const systemPrompt = `You are an expert instructor creating practice questions for students learning Python, AI, ML, and Data Science.

Student level: ${settings.level || 'intermediate'}
Generate questions appropriate for this level.`

    const questionTypePrompts = {
      mcq: `Generate 5 multiple choice questions about "${phase.title}" covering topics like: ${phase.topics.map(t => t.title).join(', ')}.

Return a JSON object with this exact structure:
{
  "questions": [
    {
      "question": "The question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why this answer is correct",
      "difficulty": "${selectedDifficulty}"
    }
  ]
}`,
      'true-false': `Generate 5 true/false questions about "${phase.title}" covering topics like: ${phase.topics.map(t => t.title).join(', ')}.

Return a JSON object with this exact structure:
{
  "questions": [
    {
      "question": "Statement to evaluate",
      "correctAnswer": true,
      "explanation": "Why this is true/false",
      "difficulty": "${selectedDifficulty}"
    }
  ]
}`,
      coding: `Generate 3 coding questions about "${phase.title}".

Return a JSON object with this exact structure:
{
  "questions": [
    {
      "question": "Problem description",
      "starterCode": "# Your code here\\ndef solution():\\n    pass",
      "solutionCode": "# Correct solution\\ndef solution():\\n    return 'answer'",
      "testCases": ["Test case 1", "Test case 2"],
      "explanation": "How to approach this problem",
      "difficulty": "${selectedDifficulty}"
    }
  ]
}`,
      conceptual: `Generate 5 conceptual questions about "${phase.title}" that require short written answers.

Return a JSON object with this exact structure:
{
  "questions": [
    {
      "question": "Conceptual question",
      "sampleAnswer": "A good answer would include...",
      "keyPoints": ["Key point 1", "Key point 2"],
      "difficulty": "${selectedDifficulty}"
    }
  ]
}`
    }

    try {
      const timestamp = Date.now()
      const data = await getCachedContent(
        `practice_${selectedPhase}_${selectedType}_${selectedDifficulty}_${timestamp}`,
        systemPrompt,
        questionTypePrompts[selectedType],
        3000
      )
      setQuestions(data.questions || [])
    } catch (err) {
      console.error('Error generating questions:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to generate questions')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleMCQAnswer = (index) => {
    if (showResult) return
    setSelectedAnswer(index)
    setShowResult(true)
    
    const isCorrect = index === questions[currentIndex].correctIndex
    if (isCorrect) {
      setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }))
    } else {
      setScore(prev => ({ ...prev, total: prev.total + 1 }))
    }
  }

  const handleTrueFalseAnswer = (answer) => {
    if (showResult) return
    setSelectedAnswer(answer)
    setShowResult(true)
    
    const isCorrect = answer === questions[currentIndex].correctAnswer
    if (isCorrect) {
      setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }))
    } else {
      setScore(prev => ({ ...prev, total: prev.total + 1 }))
    }
  }

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setSelectedAnswer(null)
      setShowResult(false)
      setUserCode('')
      setShowExplanation(false)
    }
  }

  const restartQuiz = () => {
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore({ correct: 0, total: 0 })
    setUserCode('')
    setShowExplanation(false)
  }

  const currentQuestion = questions[currentIndex]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Practice Questions
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Test your knowledge with AI-generated practice questions.
        </p>
      </div>

      {/* Configuration */}
      {questions.length === 0 && !loading && (
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Configure Your Practice Session
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Phase Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Topic Area
              </label>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {curriculum.phases.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPhase(p.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                      selectedPhase === p.id
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                        : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-xl">{p.icon}</span>
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {p.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Question Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Question Type
              </label>
              <div className="space-y-2">
                {questionTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                      selectedType === type.id
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                        : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-xl">{type.icon}</span>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {type.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {type.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty & Start */}
            <div className="flex flex-col">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Difficulty
              </label>
              <div className="space-y-2 mb-6">
                {['easy', 'medium', 'hard'].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                      selectedDifficulty === diff
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                        : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${
                      diff === 'easy' ? 'bg-green-500' : diff === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <span className="font-medium text-gray-900 dark:text-white capitalize">
                      {diff}
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={generateQuestions}
                disabled={loading}
                className="btn-primary mt-auto flex items-center justify-center gap-2 py-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Target className="w-5 h-5" />
                    Start Practice
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="card p-8 border-red-300 dark:border-red-800 mb-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {error === 'NO_API_KEY' ? 'API Key Required' : 'Error'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {error === 'NO_API_KEY'
                  ? 'Please configure your API key in Settings.'
                  : error}
              </p>
              {error === 'NO_API_KEY' && (
                <Link to="/settings" className="btn-primary">
                  Go to Settings
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card p-12 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            Generating practice questions...
          </p>
        </div>
      )}

      {/* Quiz Interface */}
      {questions.length > 0 && !loading && (
        <div className="max-w-3xl mx-auto">
          {/* Progress */}
          <div className="card p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-full text-sm ${difficultyColors[currentQuestion?.difficulty || selectedDifficulty]}`}>
                  {(currentQuestion?.difficulty || selectedDifficulty).charAt(0).toUpperCase() + (currentQuestion?.difficulty || selectedDifficulty).slice(1)}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Score: {score.correct}/{score.total}
                </span>
              </div>
            </div>
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="card p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              {currentQuestion?.question}
            </h2>

            {/* MCQ Options */}
            {selectedType === 'mcq' && currentQuestion?.options && (
              <div className="space-y-3">
                {currentQuestion.options.map((option, i) => {
                  let optionClass = 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700'
                  
                  if (showResult) {
                    if (i === currentQuestion.correctIndex) {
                      optionClass = 'bg-green-50 dark:bg-green-900/30 border-green-500'
                    } else if (i === selectedAnswer && i !== currentQuestion.correctIndex) {
                      optionClass = 'bg-red-50 dark:bg-red-900/30 border-red-500'
                    }
                  } else if (selectedAnswer === i) {
                    optionClass = 'bg-primary-50 dark:bg-primary-900/30 border-primary-500'
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => handleMCQAnswer(i)}
                      disabled={showResult}
                      className={`w-full flex items-center gap-4 p-4 rounded-lg border-2 text-left transition-all ${optionClass}`}
                    >
                      <span className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-medium">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 text-gray-900 dark:text-white">
                        {option}
                      </span>
                      {showResult && i === currentQuestion.correctIndex && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                      {showResult && i === selectedAnswer && i !== currentQuestion.correctIndex && (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </button>
                  )
                })}
              </div>
            )}

            {/* True/False Options */}
            {selectedType === 'true-false' && (
              <div className="flex gap-4">
                {[true, false].map((answer) => {
                  let optionClass = 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700'
                  
                  if (showResult) {
                    if (answer === currentQuestion.correctAnswer) {
                      optionClass = 'bg-green-50 dark:bg-green-900/30 border-green-500'
                    } else if (answer === selectedAnswer && answer !== currentQuestion.correctAnswer) {
                      optionClass = 'bg-red-50 dark:bg-red-900/30 border-red-500'
                    }
                  } else if (selectedAnswer === answer) {
                    optionClass = 'bg-primary-50 dark:bg-primary-900/30 border-primary-500'
                  }

                  return (
                    <button
                      key={String(answer)}
                      onClick={() => handleTrueFalseAnswer(answer)}
                      disabled={showResult}
                      className={`flex-1 p-6 rounded-lg border-2 text-center transition-all ${optionClass}`}
                    >
                      <span className="text-2xl mb-2 block">
                        {answer ? '✓' : '✗'}
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {answer ? 'True' : 'False'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* Coding Question */}
            {selectedType === 'coding' && (
              <div className="space-y-4">
                {currentQuestion?.starterCode && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Your Code
                    </label>
                    <textarea
                      value={userCode || currentQuestion.starterCode}
                      onChange={(e) => setUserCode(e.target.value)}
                      className="w-full h-48 p-4 font-mono text-sm bg-gray-900 text-gray-100 rounded-lg"
                      placeholder="Write your solution here..."
                    />
                  </div>
                )}
                {currentQuestion?.testCases && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Test Cases
                    </label>
                    <ul className="space-y-1">
                      {currentQuestion.testCases.map((tc, i) => (
                        <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <Code className="w-4 h-4" />
                          {tc}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <button
                  onClick={() => setShowExplanation(true)}
                  className="btn-primary"
                >
                  Show Solution
                </button>
              </div>
            )}

            {/* Conceptual Question */}
            {selectedType === 'conceptual' && (
              <div className="space-y-4">
                <textarea
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  className="input h-32"
                  placeholder="Type your answer here..."
                />
                <button
                  onClick={() => setShowExplanation(true)}
                  className="btn-primary"
                >
                  Check Answer
                </button>
              </div>
            )}

            {/* Explanation */}
            {(showResult || showExplanation) && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-1">
                      Explanation
                    </h4>
                    <p className="text-blue-800 dark:text-blue-300 text-sm">
                      {currentQuestion?.explanation || currentQuestion?.sampleAnswer}
                    </p>
                    
                    {currentQuestion?.solutionCode && (
                      <div className="mt-4">
                        <h5 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                          Solution Code
                        </h5>
                        <pre className="code-block text-sm overflow-x-auto">
                          <code>{currentQuestion.solutionCode}</code>
                        </pre>
                      </div>
                    )}

                    {currentQuestion?.keyPoints && (
                      <div className="mt-4">
                        <h5 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                          Key Points
                        </h5>
                        <ul className="space-y-1">
                          {currentQuestion.keyPoints.map((point, i) => (
                            <li key={i} className="text-blue-800 dark:text-blue-300 text-sm flex items-center gap-2">
                              <CheckCircle className="w-4 h-4" />
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setQuestions([])
                setCurrentIndex(0)
                setScore({ correct: 0, total: 0 })
              }}
              className="btn-secondary"
            >
              New Quiz
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={nextQuestion}
                disabled={selectedType === 'mcq' || selectedType === 'true-false' ? !showResult : !showExplanation}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Question
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={restartQuiz}
                className="btn-primary flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Restart Quiz
              </button>
            )}
          </div>

          {/* Final Score */}
          {currentIndex === questions.length - 1 && (showResult || showExplanation) && (
            <div className="mt-8 card p-8 text-center bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20">
              <Award className="w-16 h-16 text-primary-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Quiz Complete!
              </h2>
              <p className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                {score.correct} / {score.total}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {score.correct === score.total ? 'Perfect score! Amazing work!' :
                 score.correct >= score.total * 0.8 ? 'Great job! Keep it up!' :
                 score.correct >= score.total * 0.6 ? 'Good effort! Keep practicing!' :
                 'Keep learning and try again!'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
