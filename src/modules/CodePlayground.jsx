import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { getCachedContent, callAIRaw, hasAPIKeys } from '../utils/ai'
import {
  Play,
  Code,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  BookOpen,
  Lightbulb,
  ExternalLink,
} from 'lucide-react'

const snippetCategories = [
  { id: 'python-basics', name: 'Python Basics', icon: '🐍' },
  { id: 'data-structures', name: 'Data Structures', icon: '📦' },
  { id: 'algorithms', name: 'Algorithms', icon: '⚡' },
  { id: 'numpy', name: 'NumPy', icon: '🔢' },
  { id: 'pandas', name: 'Pandas', icon: '🐼' },
  { id: 'visualization', name: 'Visualization', icon: '📊' },
  { id: 'ml-basics', name: 'ML Basics', icon: '🤖' },
  { id: 'deep-learning', name: 'Deep Learning', icon: '🧠' },
]

const defaultCode = `# Welcome to PyAI Code Playground!
# Write your Python code here

def greet(name):
    return f"Hello, {name}! Welcome to Python."

# Try it out
message = greet("Learner")
print(message)

# Explore more:
# - Data manipulation with Pandas
# - Numerical computing with NumPy
# - Machine Learning with Scikit-learn
# - Deep Learning with TensorFlow/PyTorch
`

export default function CodePlayground() {
  const { settings } = useContext(AppContext)
  const [code, setCode] = useState(defaultCode)
  const [output, setOutput] = useState('')
  const [explanation, setExplanation] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [explaining, setExplaining] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)

  const runCode = async () => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setOutput('')

    const systemPrompt = `You are a Python code executor and teacher. Execute the code mentally and provide the output as it would appear in a Python console.

If the code has errors, explain them clearly.
If the code is correct, show the expected output.`

    const userMessage = `Execute this Python code and show the output:

\`\`\`python
${code}
\`\`\`

Return a JSON object with this structure:
{
  "output": "The console output from running the code",
  "hasError": false,
  "errorExplanation": "If there's an error, explain it here",
  "suggestions": ["Improvement suggestion 1", "Suggestion 2"]
}`

    try {
      const data = await getCachedContent(
        `run_code_${Date.now()}`,
        systemPrompt,
        userMessage,
        1500
      )
      setOutput(data.output || 'No output')
      setSuggestions(data.suggestions || [])
      if (data.hasError && data.errorExplanation) {
        setError(data.errorExplanation)
      }
    } catch (err) {
      console.error('Error running code:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to execute code')
      }
    } finally {
      setLoading(false)
    }
  }

  const explainCode = async () => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setExplaining(true)
    setExplanation('')

    const systemPrompt = `You are an expert Python instructor. Explain code clearly for ${settings.level || 'intermediate'} level students.`

    const userMessage = `Explain this Python code step by step:

\`\`\`python
${code}
\`\`\`

Provide a clear explanation of what each part does and why.`

    try {
      const response = await callAIRaw(systemPrompt, userMessage, 1500)

      // Handle both string and object responses
      if (typeof response === 'string') {
        setExplanation(response)
      } else if (response.explanation) {
        setExplanation(response.explanation)
      } else {
        setExplanation(JSON.stringify(response, null, 2))
      }
    } catch (err) {
      console.error('Error explaining code:', err)
    } finally {
      setExplaining(false)
    }
  }

  const generateSnippet = async (category) => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setSelectedCategory(category)

    const systemPrompt = `You are an expert Python instructor. Generate practical, well-documented code snippets.

Student level: ${settings.level || 'intermediate'}`

    const userMessage = `Generate a useful Python code snippet for "${category.name}".

Requirements:
- Include helpful comments
- Show practical usage
- Be educational and demonstrate best practices
- Include example output in comments

Return just the Python code, no JSON wrapper.`

    try {
      const response = await callAIRaw(systemPrompt, userMessage, 1200)

      // Extract code from response
      let codeContent = response
      if (typeof response === 'object' && response.code) {
        codeContent = response.code
      } else if (typeof response === 'string') {
        // Remove markdown code fences if present
        codeContent = response.replace(/```python\n?/g, '').replace(/```\n?/g, '').trim()
      }
      
      setCode(codeContent)
      setOutput('')
      setExplanation('')
    } catch (err) {
      console.error('Error generating snippet:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to generate snippet')
      }
    } finally {
      setLoading(false)
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const clearPlayground = () => {
    setCode(defaultCode)
    setOutput('')
    setExplanation('')
    setSuggestions([])
    setError(null)
    setSelectedCategory(null)
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <Code className="w-8 h-8 text-primary-500" />
            Code Playground
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Practice Python with AI-powered execution and explanations
          </p>
        </div>
        <a
          href="https://www.online-python.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Run Online
        </a>
      </div>

      {/* Snippet Categories */}
      <div className="flex gap-2 flex-wrap mb-6">
        {snippetCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => generateSnippet(category)}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedCategory?.id === category.id
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20'
            }`}
          >
            <span className="mr-2">{category.icon}</span>
            {category.name}
          </button>
        ))}
      </div>

      {/* Error Banner */}
      {error === 'NO_API_KEY' && (
        <div className="card p-4 border-red-300 dark:border-red-800 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-gray-700 dark:text-gray-300">
              API key required to run code with AI
            </span>
          </div>
          <Link to="/settings" className="btn-primary text-sm">
            Configure API
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Code Editor */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
              <Code className="w-4 h-4" />
              Code Editor
            </h3>
            <div className="flex gap-2">
              <button
                onClick={copyCode}
                className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="Copy code"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-500" />
                )}
              </button>
              <button
                onClick={clearPlayground}
                className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="Reset"
              >
                <RefreshCw className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>
          
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-80 p-4 font-mono text-sm bg-gray-900 text-gray-100 focus:outline-none resize-none"
            spellCheck={false}
            placeholder="Write your Python code here..."
          />
          
          <div className="flex gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={runCode}
              disabled={loading || !code.trim()}
              className="btn-primary flex items-center gap-2 flex-1 justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Run Code
                </>
              )}
            </button>
            <button
              onClick={explainCode}
              disabled={explaining || !code.trim()}
              className="btn-secondary flex items-center gap-2"
            >
              {explaining ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <BookOpen className="w-4 h-4" />
              )}
              Explain
            </button>
          </div>
        </div>

        {/* Output & Explanation */}
        <div className="space-y-6">
          {/* Output */}
          <div className="card overflow-hidden">
            <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                <Play className="w-4 h-4" />
                Output
              </h3>
            </div>
            <div className="p-4 bg-gray-900 min-h-[160px]">
              {loading ? (
                <div className="flex items-center gap-2 text-gray-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Executing...
                </div>
              ) : output ? (
                <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
                  {output}
                </pre>
              ) : error && error !== 'NO_API_KEY' ? (
                <pre className="text-red-400 font-mono text-sm whitespace-pre-wrap">
                  Error: {error}
                </pre>
              ) : (
                <span className="text-gray-500 text-sm">
                  Click "Run Code" to see output...
                </span>
              )}
            </div>
          </div>

          {/* Explanation */}
          {explanation && (
            <div className="card p-6">
              <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary-500" />
                Code Explanation
              </h3>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {explanation}
                </p>
              </div>
            </div>
          )}

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="card p-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <h3 className="font-medium text-blue-900 dark:text-blue-200 mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Suggestions
              </h3>
              <ul className="space-y-2">
                {suggestions.map((suggestion, i) => (
                  <li key={i} className="text-blue-800 dark:text-blue-300 text-sm flex items-start gap-2">
                    <span>💡</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tips */}
          <div className="card p-6 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20">
            <h3 className="font-medium text-gray-900 dark:text-white mb-3">
              Tips
            </h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
              <li>• Use <code className="px-1 bg-gray-200 dark:bg-gray-700 rounded">print()</code> to see variable values</li>
              <li>• Click category buttons to generate example code</li>
              <li>• Use "Explain" to understand code step-by-step</li>
              <li>• For actual execution, use the "Run Online" link</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
