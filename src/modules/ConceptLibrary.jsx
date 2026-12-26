import { useState, useContext, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { AppContext } from '../App'
import { curriculum, getPhaseById, getTopicById } from '../data/curriculum'
import { getCachedContent, clearCachedContent, hasAPIKeys } from '../utils/ai'
import ResourcesPanel from '../components/ResourcesPanel'
import {
  BookOpen,
  Code,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  Circle,
  RefreshCw,
  Copy,
  Check,
  AlertCircle,
  ArrowLeft,
  Library,
  Loader2,
} from 'lucide-react'

export default function ConceptLibrary() {
  const { phase: phaseId, topic: topicId } = useParams()
  const navigate = useNavigate()
  const { settings, progress, updateProgress } = useContext(AppContext)
  
  const [selectedPhase, setSelectedPhase] = useState(phaseId || curriculum.phases[0].id)
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [content, setContent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  // Get current phase and topic data
  const phase = getPhaseById(selectedPhase)
  const topic = selectedTopic ? getTopicById(selectedTopic) : null

  // Update selected topic when URL changes
  useEffect(() => {
    if (phaseId && phaseId !== selectedPhase) {
      setSelectedPhase(phaseId)
    }
    if (topicId) {
      setSelectedTopic(topicId)
    }
  }, [phaseId, topicId])

  // Load content when topic changes
  useEffect(() => {
    if (selectedTopic && hasAPIKeys()) {
      loadContent()
    } else if (selectedTopic && !hasAPIKeys()) {
      setError('NO_API_KEY')
    }
  }, [selectedTopic])

  const loadContent = async () => {
    if (!selectedTopic) return

    setLoading(true)
    setError(null)

    const topicData = getTopicById(selectedTopic)
    if (!topicData) {
      setError('Topic not found')
      setLoading(false)
      return
    }

    const systemPrompt = `You are an expert Python, AI, and ML instructor. Generate comprehensive educational content for the topic provided.
    
The student's level is: ${settings.level || 'beginner'}
Focus track: ${settings.track || 'all'}

Generate content that is appropriate for this level - more foundational for beginners, more advanced for experts.`

    const userMessage = `Generate a detailed lesson for the topic "${topicData.title}" which is part of "${topicData.phaseTitle}".

The topic covers these subtopics: ${topicData.subtopics.join(', ')}.

Return a JSON object with this exact structure:
{
  "title": "Topic title",
  "introduction": "A clear 2-3 sentence introduction explaining what this topic is about and why it's important",
  "keyConceptsIntro": "A brief intro to the key concepts section",
  "keyConcepts": [
    {
      "name": "Concept name",
      "explanation": "Clear explanation with examples",
      "codeExample": "# Python code example if applicable\\ncode_here = True"
    }
  ],
  "intuition": "An intuitive explanation or analogy that makes the concept easy to understand",
  "mathFormulas": "Any relevant mathematical formulas or derivations (use plain text notation like: y = mx + b). Leave empty string if not applicable.",
  "codeExample": {
    "description": "Description of what this code demonstrates",
    "code": "# Complete runnable Python code example\\ndef example():\\n    pass",
    "explanation": "Line-by-line or section-by-section explanation of the code"
  },
  "commonMistakes": [
    "Common mistake 1 and how to avoid it",
    "Common mistake 2 and how to avoid it"
  ],
  "practiceQuestions": [
    "Practice question 1",
    "Practice question 2"
  ],
  "summary": "A concise summary of the key takeaways from this topic"
}`

    try {
      const data = await getCachedContent(
        `concept_${selectedTopic}_${settings.level}`,
        systemPrompt,
        userMessage,
        4096
      )
      setContent(data)
      
      // Mark as in-progress if not already completed
      if (progress[selectedTopic] !== 'completed') {
        updateProgress(selectedTopic, 'in-progress')
      }
    } catch (err) {
      console.error('Error loading content:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to load content')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    if (!selectedTopic) return
    clearCachedContent(`concept_${selectedTopic}_${settings.level}`)
    await loadContent()
  }

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const markAsComplete = () => {
    if (selectedTopic) {
      updateProgress(selectedTopic, 'completed')
    }
  }

  const navigateToTopic = (direction) => {
    if (!phase) return
    const currentIndex = phase.topics.findIndex(t => t.id === selectedTopic)
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1
    
    if (newIndex >= 0 && newIndex < phase.topics.length) {
      const newTopic = phase.topics[newIndex]
      navigate(`/concepts/${selectedPhase}/${newTopic.id}`)
    }
  }

  // Topic list view (no topic selected)
  if (!selectedTopic) {
    return (
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Concept Library
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI-generated lessons for every topic in your learning path.
          </p>
        </div>

        {/* Phase Selector */}
        <div className="flex flex-wrap gap-2 mb-8">
          {curriculum.phases.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPhase(p.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedPhase === p.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {p.icon} Phase {p.number}
            </button>
          ))}
        </div>

        {/* Phase Info */}
        {phase && (
          <div className={`card p-6 mb-8 bg-gradient-to-r ${phase.color} text-white`}>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-4xl">{phase.icon}</span>
              <div>
                <p className="text-white/80">Phase {phase.number}</p>
                <h2 className="text-2xl font-bold">{phase.title}</h2>
              </div>
            </div>
            <p className="text-white/90">{phase.description}</p>
          </div>
        )}

        {/* Topics Grid */}
        {phase && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {phase.topics.map((t) => {
              const status = progress[t.id] || 'not-started'
              
              return (
                <Link
                  key={t.id}
                  to={`/concepts/${selectedPhase}/${t.id}`}
                  className="card-hover p-6 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${phase.color} flex items-center justify-center`}>
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    {status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : status === 'in-progress' ? (
                      <div className="w-5 h-5 rounded-full border-2 border-primary-500 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-primary-500" />
                      </div>
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                    )}
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                    {t.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    {t.description}
                  </p>
                  
                  <div className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400">
                    <span>Learn more</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Topic detail view
  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate(`/concepts`)}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Concepts
      </button>

      {/* Topic Header */}
      {topic && (
        <div className={`card p-6 mb-8 bg-gradient-to-r ${topic.phaseColor}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-sm mb-1">
                Phase {topic.phaseNumber}: {topic.phaseTitle}
              </p>
              <h1 className="text-2xl font-bold text-white mb-2">{topic.title}</h1>
              <p className="text-white/90">{topic.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="#resources"
                className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors text-white"
                title="Jump to links & practice"
              >
                <Library className="w-5 h-5" />
              </a>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors text-white"
                title="Refresh content"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Subtopics */}
          <div className="flex flex-wrap gap-2 mt-4">
            {topic.subtopics.map((sub, i) => (
              <span
                key={i}
                className="px-3 py-1 bg-white/20 rounded-full text-sm text-white"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card p-12 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            Generating lesson content with AI...
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="card p-8 border-red-300 dark:border-red-800">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {error === 'NO_API_KEY' ? 'API Key Required' : 'Error Loading Content'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {error === 'NO_API_KEY'
                  ? 'Please configure your Groq API key in Settings to generate AI content.'
                  : error}
              </p>
              {error === 'NO_API_KEY' ? (
                <Link to="/settings" className="btn-primary">
                  Go to Settings
                </Link>
              ) : (
                <button onClick={handleRefresh} className="btn-primary">
                  Try Again
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {content && !loading && !error && (
        <div className="space-y-8">
          {/* Introduction */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              Introduction
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {content.introduction}
            </p>
          </div>

          {/* Key Concepts */}
          {content.keyConcepts && content.keyConcepts.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary-500" />
                Key Concepts
              </h2>
              {content.keyConceptsIntro && (
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {content.keyConceptsIntro}
                </p>
              )}
              <div className="space-y-6">
                {content.keyConcepts.map((concept, i) => (
                  <div key={i} className="border-l-4 border-primary-500 pl-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      {concept.name}
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">
                      {concept.explanation}
                    </p>
                    {concept.codeExample && (
                      <div className="relative">
                        <pre className="code-block text-sm overflow-x-auto">
                          <code>{concept.codeExample}</code>
                        </pre>
                        <button
                          onClick={() => handleCopyCode(concept.codeExample)}
                          className="absolute top-2 right-2 p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Intuition */}
          {content.intuition && (
            <div className="card p-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                Intuition
              </h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {content.intuition}
              </p>
            </div>
          )}

          {/* Math Formulas */}
          {content.mathFormulas && content.mathFormulas.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Mathematical Foundation
              </h2>
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg font-mono text-sm">
                {content.mathFormulas}
              </div>
            </div>
          )}

          {/* Code Example */}
          {content.codeExample && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Code className="w-5 h-5 text-green-500" />
                Code Example
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {content.codeExample.description}
              </p>
              <div className="relative mb-4">
                <pre className="code-block text-sm overflow-x-auto">
                  <code>{content.codeExample.code}</code>
                </pre>
                <button
                  onClick={() => handleCopyCode(content.codeExample.code)}
                  className="absolute top-2 right-2 p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
              {content.codeExample.explanation && (
                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Explanation
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    {content.codeExample.explanation}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Common Mistakes */}
          {content.commonMistakes && content.commonMistakes.length > 0 && (
            <div className="card p-6 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-red-200 dark:border-red-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                ⚠️ Common Mistakes to Avoid
              </h2>
              <ul className="space-y-3">
                {content.commonMistakes.map((mistake, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0 text-sm font-medium">
                      {i + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Practice Questions */}
          {content.practiceQuestions && content.practiceQuestions.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                📝 Practice Questions
              </h2>
              <ul className="space-y-3">
                {content.practiceQuestions.map((question, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0 text-sm font-medium">
                      {i + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{question}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Summary */}
          {content.summary && (
            <div className="card p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                ✅ Summary
              </h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {content.summary}
              </p>
            </div>
          )}
        </div>
      )}

      {topic && (
        <ResourcesPanel key={topic.id} topicId={topic.id} title="Learn & practice on the best platforms" />
      )}

      {/* Navigation & Actions */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => navigateToTopic('prev')}
          disabled={!phase || phase.topics.findIndex(t => t.id === selectedTopic) === 0}
          className="btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <button
          onClick={markAsComplete}
          disabled={progress[selectedTopic] === 'completed'}
          className={`btn flex items-center gap-2 ${
            progress[selectedTopic] === 'completed'
              ? 'bg-green-600 text-white cursor-default'
              : 'btn-primary'
          }`}
        >
          {progress[selectedTopic] === 'completed' ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Completed
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              Mark as Complete
            </>
          )}
        </button>

        <button
          onClick={() => navigateToTopic('next')}
          disabled={!phase || phase.topics.findIndex(t => t.id === selectedTopic) === phase.topics.length - 1}
          className="btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
