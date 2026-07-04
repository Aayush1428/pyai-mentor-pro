import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import {
  FileText,
  Loader2,
  AlertCircle,
  Download,
  ChevronDown,
  ChevronRight,
  Code,
  Search,
  BookOpen,
  Copy,
  Check,
} from 'lucide-react'

const cheatSheetCategories = [
  {
    id: 'python-basics',
    name: 'Python Basics',
    icon: '🐍',
    topics: ['Syntax', 'Data Types', 'Control Flow', 'Functions', 'OOP']
  },
  {
    id: 'numpy',
    name: 'NumPy',
    icon: '🔢',
    topics: ['Arrays', 'Operations', 'Broadcasting', 'Linear Algebra']
  },
  {
    id: 'pandas',
    name: 'Pandas',
    icon: '🐼',
    topics: ['DataFrames', 'Selection', 'Grouping', 'Merging', 'Time Series']
  },
  {
    id: 'matplotlib',
    name: 'Matplotlib',
    icon: '📊',
    topics: ['Basic Plots', 'Customization', 'Subplots', 'Styles']
  },
  {
    id: 'sklearn',
    name: 'Scikit-Learn',
    icon: '🤖',
    topics: ['Preprocessing', 'Models', 'Evaluation', 'Pipeline']
  },
  {
    id: 'tensorflow',
    name: 'TensorFlow/Keras',
    icon: '🧠',
    topics: ['Layers', 'Models', 'Training', 'Callbacks']
  },
  {
    id: 'sql',
    name: 'SQL',
    icon: '💾',
    topics: ['SELECT', 'JOINs', 'Aggregations', 'Window Functions']
  },
  {
    id: 'regex',
    name: 'Regular Expressions',
    icon: '🔍',
    topics: ['Patterns', 'Quantifiers', 'Groups', 'Common Patterns']
  },
]

export default function CheatSheets() {
  const { settings } = useContext(AppContext)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [cheatSheet, setCheatSheet] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [expandedSections, setExpandedSections] = useState({})

  const generateCheatSheet = async (category, topic) => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setCheatSheet(null)
    setExpandedSections({})

    const systemPrompt = `You are an expert instructor creating comprehensive cheat sheets for Python and Data Science.

Student level: ${settings.level || 'intermediate'}
Create content appropriate for this level.`

    const userMessage = `Create a detailed cheat sheet for "${topic}" in "${category}".

Include practical examples and common patterns.

Return a JSON object with this exact structure:
{
  "title": "Cheat sheet title",
  "introduction": "Brief overview",
  "sections": [
    {
      "title": "Section title",
      "items": [
        {
          "name": "Concept name",
          "syntax": "code syntax or pattern",
          "example": "practical example code",
          "description": "Brief explanation",
          "notes": "Optional tips or gotchas"
        }
      ]
    }
  ],
  "quickReference": [
    {
      "task": "Common task",
      "code": "One-liner or short code"
    }
  ],
  "commonMistakes": ["Mistake 1", "Mistake 2"],
  "resources": ["Resource link or book 1"]
}`

    try {
      const data = await getCachedContent(
        `cheatsheet_${category}_${topic.replace(/\s+/g, '_')}_${settings.level}`,
        systemPrompt,
        userMessage,
        3500
      )
      setCheatSheet(data)
      
      // Auto-expand first section
      if (data.sections && data.sections.length > 0) {
        setExpandedSections({ 0: true })
      }
    } catch (err) {
      console.error('Error generating cheat sheet:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to generate cheat sheet')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSelectTopic = (category, topic) => {
    setSelectedCategory(category)
    setSelectedTopic(topic)
    generateCheatSheet(category.name, topic)
  }

  const toggleSection = (index) => {
    setExpandedSections(prev => ({
      ...prev,
      [index]: !prev[index]
    }))
  }

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const resetSheet = () => {
    setSelectedCategory(null)
    setSelectedTopic(null)
    setCheatSheet(null)
    setError(null)
  }

  const filteredCategories = cheatSheetCategories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.topics.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary-500" />
            Cheat Sheets
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Quick reference guides for Python and Data Science
          </p>
        </div>
      </div>

      {/* Category Selection */}
      {!selectedCategory && !loading && (
        <>
          {/* Search */}
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cheat sheets..."
              className="input pl-12"
            />
          </div>

          {/* Categories Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCategories.map((category) => (
              <div key={category.id} className="card p-6">
                <div className="text-3xl mb-3">{category.icon}</div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  {category.name}
                </h3>
                <div className="space-y-2">
                  {category.topics.map((topic, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectTopic(category, topic)}
                      className="w-full flex items-center justify-between p-2 rounded-lg text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-colors group"
                    >
                      <span>{topic}</span>
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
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
              <div className="flex gap-3">
                {error === 'NO_API_KEY' && (
                  <Link to="/settings" className="btn-primary">
                    Go to Settings
                  </Link>
                )}
                <button onClick={resetSheet} className="btn-secondary">
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card p-12 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            Generating cheat sheet for {selectedTopic}...
          </p>
        </div>
      )}

      {/* Cheat Sheet Content */}
      {cheatSheet && !loading && (
        <div className="space-y-6">
          {/* Header */}
          <div className="card p-6">
            <button
              onClick={resetSheet}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline mb-4"
            >
              ← Back to cheat sheets
            </button>
            
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <span className="text-xl">{selectedCategory?.icon}</span>
                  <span>{selectedCategory?.name}</span>
                  <span>•</span>
                  <span>{selectedTopic}</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {cheatSheet.title}
                </h2>
              </div>
            </div>
            
            {cheatSheet.introduction && (
              <p className="text-gray-700 dark:text-gray-300 mt-4">
                {cheatSheet.introduction}
              </p>
            )}
          </div>

          {/* Quick Reference */}
          {cheatSheet.quickReference && cheatSheet.quickReference.length > 0 && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Code className="w-5 h-5 text-primary-500" />
                Quick Reference
              </h3>
              <div className="grid md:grid-cols-2 gap-3">
                {cheatSheet.quickReference.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg group"
                  >
                    <div className="flex-1 min-w-0 mr-3">
                      <span className="text-sm text-gray-600 dark:text-gray-400 block mb-1">
                        {item.task}
                      </span>
                      <code className="text-sm text-primary-600 dark:text-primary-400 font-mono">
                        {item.code}
                      </code>
                    </div>
                    <button
                      onClick={() => copyToClipboard(item.code, `quick-${i}`)}
                      className="p-2 rounded-lg bg-white dark:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {copiedIndex === `quick-${i}` ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sections */}
          {cheatSheet.sections && cheatSheet.sections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="card overflow-hidden">
              <button
                onClick={() => toggleSection(sectionIndex)}
                className="w-full flex items-center justify-between p-6 bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {section.title}
                </h3>
                {expandedSections[sectionIndex] ? (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                )}
              </button>
              
              {expandedSections[sectionIndex] && section.items && (
                <div className="p-6 space-y-4">
                  {section.items.map((item, itemIndex) => (
                    <div
                      key={itemIndex}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {item.name}
                        </h4>
                        {item.syntax && (
                          <button
                            onClick={() => copyToClipboard(item.syntax, `${sectionIndex}-${itemIndex}`)}
                            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            {copiedIndex === `${sectionIndex}-${itemIndex}` ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                        )}
                      </div>
                      
                      {item.syntax && (
                        <pre className="code-block text-sm mb-3 overflow-x-auto">
                          <code>{item.syntax}</code>
                        </pre>
                      )}
                      
                      {item.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {item.description}
                        </p>
                      )}
                      
                      {item.example && (
                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                          <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Example
                          </span>
                          <pre className="text-sm text-gray-800 dark:text-gray-200 font-mono mt-1 overflow-x-auto">
                            <code>{item.example}</code>
                          </pre>
                        </div>
                      )}
                      
                      {item.notes && (
                        <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-3 flex items-start gap-2">
                          <span>💡</span>
                          {item.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Common Mistakes */}
          {cheatSheet.commonMistakes && cheatSheet.commonMistakes.length > 0 && (
            <div className="card p-6 border-orange-200 dark:border-orange-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                Common Mistakes to Avoid
              </h3>
              <ul className="space-y-2">
                {cheatSheet.commonMistakes.map((mistake, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                    <span className="text-orange-500">⚠️</span>
                    {mistake}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resources */}
          {cheatSheet.resources && cheatSheet.resources.length > 0 && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary-500" />
                Additional Resources
              </h3>
              <ul className="space-y-2">
                {cheatSheet.resources.map((resource, i) => (
                  <li key={i} className="text-gray-700 dark:text-gray-300">
                    • {resource}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
