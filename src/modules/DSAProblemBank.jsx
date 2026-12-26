import { useState, useContext } from 'react'
import { AppContext } from '../App'
import { dsaCategories, difficultyLevels } from '../data/curriculum'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import ResourcesPanel from '../components/ResourcesPanel'
import {
  Code,
  Play,
  Lightbulb,
  Eye,
  EyeOff,
  Clock,
  Zap,
  RefreshCw,
  Copy,
  Check,
  AlertCircle,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { Link } from 'react-router-dom'

export default function DSAProblemBank() {
  const { settings } = useContext(AppContext)
  const [selectedCategory, setSelectedCategory] = useState('arrays')
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium')
  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [copied, setCopied] = useState(false)

  const generateProblem = async () => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setShowHint(false)
    setShowSolution(false)

    const category = dsaCategories.find(c => c.id === selectedCategory)
    
    const systemPrompt = `You are an expert algorithms and data structures instructor. Generate coding problems similar to LeetCode/HackerRank style.
    
The student's level is: ${settings.level || 'beginner'}

Generate problems appropriate for this level:
- Beginner: Focus on basic implementations and simple variations
- Intermediate: Medium complexity with some edge cases
- Advanced/Expert: Complex problems requiring optimization and multiple concepts`

    const userMessage = `Generate a coding problem for the category "${category?.name}" with "${selectedDifficulty}" difficulty.

Return a JSON object with this exact structure:
{
  "title": "Problem title",
  "difficulty": "${selectedDifficulty}",
  "category": "${category?.name}",
  "description": "Detailed problem description with examples",
  "examples": [
    {
      "input": "Input description or value",
      "output": "Expected output",
      "explanation": "Brief explanation of why this is the answer"
    }
  ],
  "constraints": [
    "Constraint 1 (e.g., 1 <= n <= 10^5)",
    "Constraint 2"
  ],
  "hints": [
    "Hint 1 (general approach)",
    "Hint 2 (specific technique)",
    "Hint 3 (edge case to consider)"
  ],
  "solution": {
    "approach": "Explanation of the optimal approach",
    "code": "# Complete Python solution\\ndef solve():\\n    pass",
    "timeComplexity": "O(n)",
    "spaceComplexity": "O(1)",
    "explanation": "Step-by-step explanation of the solution"
  },
  "followUp": "A harder variation or follow-up question to consider"
}`

    try {
      // Use a unique cache key to get different problems
      const timestamp = Date.now()
      const data = await getCachedContent(
        `dsa_${selectedCategory}_${selectedDifficulty}_${timestamp}`,
        systemPrompt,
        userMessage,
        3000
      )
      setProblem(data)
    } catch (err) {
      console.error('Error generating problem:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to generate problem')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'easy': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30'
      case 'medium': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30'
      case 'hard': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30'
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/30'
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          DSA Problem Bank
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Practice data structures and algorithms with AI-generated coding problems.
        </p>
      </div>

      {/* Filters */}
      <div className="card p-6 mb-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Category Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {dsaCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedCategory === category.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span className="truncate">{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Difficulty
            </label>
            <div className="space-y-2">
              {difficultyLevels.map((level) => (
                <button
                  key={level.id}
                  onClick={() => setSelectedDifficulty(level.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    selectedDifficulty === level.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full ${level.color}`} />
                  {level.name}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex flex-col justify-end">
            <button
              onClick={generateProblem}
              disabled={loading}
              className="btn-primary flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Generate Problem
                </>
              )}
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
              AI generates unique problems each time
            </p>
          </div>
        </div>
      </div>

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
                  ? 'Please configure your Groq API key in Settings to generate problems.'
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

      {/* Problem Display */}
      {problem && !loading && (
        <div className="space-y-6">
          {/* Problem Header */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {problem.title}
                  </h2>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
                    {problem.difficulty?.charAt(0).toUpperCase() + problem.difficulty?.slice(1)}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Code className="w-4 h-4" />
                    {problem.category}
                  </span>
                </div>
              </div>
              <button
                onClick={generateProblem}
                className="p-2 text-gray-500 hover:text-primary-600 transition-colors"
                title="Generate new problem"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>

            {/* Description */}
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                {problem.description}
              </p>
            </div>

            {/* Examples */}
            {problem.examples && problem.examples.length > 0 && (
              <div className="mt-6 space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Examples</h3>
                {problem.examples.map((example, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Input: </span>
                        <code className="text-primary-600 dark:text-primary-400">{example.input}</code>
                      </p>
                      <p className="text-sm">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Output: </span>
                        <code className="text-green-600 dark:text-green-400">{example.output}</code>
                      </p>
                      {example.explanation && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          <span className="font-medium">Explanation: </span>
                          {example.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Constraints */}
            {problem.constraints && problem.constraints.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Constraints</h3>
                <ul className="space-y-1">
                  {problem.constraints.map((constraint, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <ChevronRight className="w-4 h-4 text-primary-500" />
                      <code>{constraint}</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Hints Section */}
          <div className="card p-6">
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center justify-between w-full"
            >
              <div className="flex items-center gap-3">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Hints</h3>
              </div>
              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
                {showHint ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span className="text-sm">Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span className="text-sm">Show</span>
                  </>
                )}
              </div>
            </button>
            
            {showHint && problem.hints && (
              <div className="mt-4 space-y-3">
                {problem.hints.map((hint, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <span className="w-6 h-6 rounded-full bg-yellow-200 dark:bg-yellow-800 text-yellow-700 dark:text-yellow-300 flex items-center justify-center flex-shrink-0 text-sm font-medium">
                      {i + 1}
                    </span>
                    <p className="text-gray-700 dark:text-gray-300">{hint}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Solution Section */}
          <div className="card p-6">
            <button
              onClick={() => setShowSolution(!showSolution)}
              className="flex items-center justify-between w-full"
            >
              <div className="flex items-center gap-3">
                <Code className="w-5 h-5 text-green-500" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Solution</h3>
              </div>
              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
                {showSolution ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span className="text-sm">Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span className="text-sm">Show</span>
                  </>
                )}
              </div>
            </button>

            {showSolution && problem.solution && (
              <div className="mt-6 space-y-6">
                {/* Approach */}
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Approach</h4>
                  <p className="text-gray-700 dark:text-gray-300">{problem.solution.approach}</p>
                </div>

                {/* Code */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">Code</h4>
                    <button
                      onClick={() => handleCopyCode(problem.solution.code)}
                      className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="code-block text-sm overflow-x-auto">
                    <code>{problem.solution.code}</code>
                  </pre>
                </div>

                {/* Complexity */}
                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-medium">Time:</span> {problem.solution.timeComplexity}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-medium">Space:</span> {problem.solution.spaceComplexity}
                    </span>
                  </div>
                </div>

                {/* Explanation */}
                {problem.solution.explanation && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Explanation</h4>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {problem.solution.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Follow-up */}
          {problem.followUp && (
            <div className="card p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                🚀 Follow-up Challenge
              </h3>
              <p className="text-gray-700 dark:text-gray-300">{problem.followUp}</p>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!problem && !loading && !error && (
        <div className="card p-12 text-center">
          <Code className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Ready to Practice?
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Select a category and difficulty, then click "Generate Problem" to start practicing.
          </p>
        </div>
      )}

      <ResourcesPanel
        dsaCategoryId={selectedCategory}
        title={`${dsaCategories.find(c => c.id === selectedCategory)?.name}: learn & practice on real platforms`}
      />
    </div>
  )
}
