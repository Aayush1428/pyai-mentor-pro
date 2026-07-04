import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { curriculum } from '../data/curriculum'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import {
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Check,
  X,
  Zap,
  Brain,
  RefreshCw,
  Settings,
} from 'lucide-react'

// SM-2 Spaced Repetition Algorithm
const calculateNextReview = (card, quality) => {
  // quality: 0-2 = fail, 3 = hard, 4 = good, 5 = easy
  let { easeFactor, interval, repetitions } = card
  
  if (quality < 3) {
    repetitions = 0
    interval = 1
  } else {
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetitions++
    easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)))
  }
  
  const nextReview = new Date()
  nextReview.setDate(nextReview.getDate() + interval)
  
  return {
    easeFactor,
    interval,
    repetitions,
    nextReview: nextReview.toISOString(),
    lastReview: new Date().toISOString(),
  }
}

export default function Flashcards() {
  const { settings } = useContext(AppContext)
  const [selectedPhase, setSelectedPhase] = useState(curriculum.phases[0].id)
  const [cards, setCards] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState({ reviewed: 0, mastered: 0 })
  const [studyMode, setStudyMode] = useState('all') // 'all', 'due', 'new'

  // Load cards from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`pyai_flashcards_${selectedPhase}`)
      if (saved) {
        const savedCards = JSON.parse(saved)
        setCards(savedCards)
        
        // Calculate stats
        const mastered = savedCards.filter(c => c.repetitions >= 3).length
        setStats({ reviewed: savedCards.filter(c => c.lastReview).length, mastered })
      }
    } catch {
      setCards([])
    }
  }, [selectedPhase])

  // Save cards to localStorage
  useEffect(() => {
    if (cards.length > 0) {
      localStorage.setItem(`pyai_flashcards_${selectedPhase}`, JSON.stringify(cards))
    }
  }, [cards, selectedPhase])

  const generateCards = async () => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)

    const phase = curriculum.phases.find(p => p.id === selectedPhase)

    const systemPrompt = `You are an expert instructor creating flashcards for spaced repetition learning.

Student level: ${settings.level || 'intermediate'}
Create flashcards appropriate for this level.`

    const userMessage = `Generate 15 flashcards for "${phase.title}" covering these topics: ${phase.topics.map(t => t.title).join(', ')}.

Include a mix of:
- Terminology/definitions
- Key concepts
- Mathematical formulas (if applicable)
- Python syntax/code snippets
- Best practices

Return a JSON object with this exact structure:
{
  "cards": [
    {
      "front": "Question or term",
      "back": "Answer or definition",
      "category": "concept|syntax|formula|practice",
      "hint": "Optional hint"
    }
  ]
}`

    try {
      const data = await getCachedContent(
        `flashcards_${selectedPhase}_${settings.level}_${Date.now()}`,
        systemPrompt,
        userMessage,
        2500
      )
      
      // Initialize SM-2 properties for new cards
      const newCards = (data.cards || []).map((card, i) => ({
        ...card,
        id: Date.now() + i,
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: null,
        lastReview: null,
      }))
      
      setCards(newCards)
      setCurrentIndex(0)
      setFlipped(false)
    } catch (err) {
      console.error('Error generating flashcards:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to generate flashcards')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResponse = (quality) => {
    const updatedCards = [...cards]
    const currentCard = updatedCards[currentIndex]
    
    const updates = calculateNextReview(currentCard, quality)
    updatedCards[currentIndex] = { ...currentCard, ...updates }
    
    setCards(updatedCards)
    setStats(prev => ({
      reviewed: prev.reviewed + 1,
      mastered: updatedCards.filter(c => c.repetitions >= 3).length,
    }))
    
    // Move to next card
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1)
      setFlipped(false)
    } else {
      setCurrentIndex(0)
      setFlipped(false)
    }
  }

  const getFilteredCards = () => {
    const now = new Date()
    switch (studyMode) {
      case 'due':
        return cards.filter(c => !c.nextReview || new Date(c.nextReview) <= now)
      case 'new':
        return cards.filter(c => !c.lastReview)
      default:
        return cards
    }
  }

  const filteredCards = getFilteredCards()
  const currentCard = filteredCards[currentIndex]

  const getCategoryColor = (category) => {
    const colors = {
      concept: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      syntax: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      formula: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      practice: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    }
    return colors[category] || colors.concept
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <Zap className="w-8 h-8 text-yellow-500" />
            Flashcards
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Spaced repetition for long-term retention
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">Cards Reviewed</p>
            <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{stats.reviewed}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">Mastered</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.mastered}</p>
          </div>
        </div>
      </div>

      {/* Phase & Mode Selection */}
      <div className="card p-6 mb-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Phase */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Topic Area
            </label>
            <select
              value={selectedPhase}
              onChange={(e) => setSelectedPhase(e.target.value)}
              className="select"
            >
              {curriculum.phases.map((phase) => (
                <option key={phase.id} value={phase.id}>
                  {phase.icon} {phase.title}
                </option>
              ))}
            </select>
          </div>

          {/* Study Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Study Mode
            </label>
            <div className="flex gap-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'due', label: 'Due' },
                { id: 'new', label: 'New' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => {
                    setStudyMode(mode.id)
                    setCurrentIndex(0)
                    setFlipped(false)
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    studyMode === mode.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col justify-end">
            <button
              onClick={generateCards}
              disabled={loading}
              className="btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : cards.length > 0 ? (
                <>
                  <RefreshCw className="w-5 h-5" />
                  New Cards
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Generate Cards
                </>
              )}
            </button>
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

      {/* Flashcard */}
      {filteredCards.length > 0 && !loading && (
        <div>
          {/* Progress */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Card {currentIndex + 1} of {filteredCards.length}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm ${getCategoryColor(currentCard?.category)}`}>
              {currentCard?.category || 'concept'}
            </span>
          </div>

          {/* Card */}
          <div
            className="relative h-80 cursor-pointer perspective-1000"
            onClick={() => setFlipped(!flipped)}
          >
            <div
              className={`absolute inset-0 transition-transform duration-500 transform-style-preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Front */}
              <div
                className="absolute inset-0 card p-8 flex flex-col items-center justify-center text-center backface-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <Brain className="w-12 h-12 text-primary-500 mb-6" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {currentCard?.front}
                </h2>
                {currentCard?.hint && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 italic">
                    Hint: {currentCard.hint}
                  </p>
                )}
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-6">
                  Click to reveal answer
                </p>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 card p-8 flex flex-col items-center justify-center text-center backface-hidden rotate-y-180 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <p className="text-lg text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                  {currentCard?.back}
                </p>
              </div>
            </div>
          </div>

          {/* Response Buttons */}
          {flipped && (
            <div className="mt-6 grid grid-cols-4 gap-3">
              <button
                onClick={() => handleResponse(1)}
                className="py-4 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
              >
                <X className="w-5 h-5 mx-auto mb-1" />
                Again
              </button>
              <button
                onClick={() => handleResponse(3)}
                className="py-4 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 font-medium hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors"
              >
                Hard
              </button>
              <button
                onClick={() => handleResponse(4)}
                className="py-4 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
              >
                Good
              </button>
              <button
                onClick={() => handleResponse(5)}
                className="py-4 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
              >
                <Check className="w-5 h-5 mx-auto mb-1" />
                Easy
              </button>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              onClick={() => {
                setCurrentIndex(prev => Math.max(0, prev - 1))
                setFlipped(false)
              }}
              disabled={currentIndex === 0}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 disabled:opacity-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setFlipped(!flipped)}
              className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Flip
            </button>
            <button
              onClick={() => {
                setCurrentIndex(prev => Math.min(filteredCards.length - 1, prev + 1))
                setFlipped(false)
              }}
              disabled={currentIndex === filteredCards.length - 1}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 disabled:opacity-50"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredCards.length === 0 && !loading && !error && (
        <div className="card p-12 text-center">
          <Zap className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {studyMode === 'due' ? 'No cards due for review!' : 
             studyMode === 'new' ? 'No new cards!' :
             'No flashcards yet'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {studyMode === 'all' 
              ? 'Generate flashcards to start studying with spaced repetition.'
              : 'Try a different study mode or generate new cards.'}
          </p>
        </div>
      )}
    </div>
  )
}
