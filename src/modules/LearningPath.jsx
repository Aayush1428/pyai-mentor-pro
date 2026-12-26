import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { curriculum } from '../data/curriculum'
import ResourcesPanel from '../components/ResourcesPanel'
import {
  CheckCircle,
  Circle,
  Clock,
  ChevronDown,
  ChevronRight,
  Lock,
  ArrowRight,
  Library,
  Sparkles,
} from 'lucide-react'

export default function LearningPath() {
  const { progress } = useContext(AppContext)
  const [expandedPhases, setExpandedPhases] = useState(new Set([curriculum.phases[0].id]))
  const [openResources, setOpenResources] = useState(null)

  const togglePhase = (phaseId) => {
    setExpandedPhases(prev => {
      const newSet = new Set(prev)
      if (newSet.has(phaseId)) {
        newSet.delete(phaseId)
      } else {
        newSet.add(phaseId)
      }
      return newSet
    })
  }

  const getTopicStatus = (topicId) => progress[topicId] || 'not-started'

  const isPhaseUnlocked = (phaseIndex) => {
    if (phaseIndex === 0) return true
    const previousPhase = curriculum.phases[phaseIndex - 1]
    const completedInPrevious = previousPhase.topics.filter(
      t => progress[t.id] === 'completed'
    ).length
    // Unlock when at least 50% of previous phase is complete
    return completedInPrevious >= Math.ceil(previousPhase.topics.length * 0.5)
  }

  const getPhaseProgress = (phase) => {
    const completed = phase.topics.filter(t => progress[t.id] === 'completed').length
    return {
      completed,
      total: phase.topics.length,
      percent: Math.round((completed / phase.topics.length) * 100),
    }
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Learning Path
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Your structured journey from Python beginner to AI/ML expert. Complete topics
          to unlock the next phases.
        </p>
      </div>

      {/* Overall Progress */}
      <div className="card p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Overall Progress
          </h2>
          <span className="badge-primary">
            {Object.values(progress).filter(p => p === 'completed').length} / {curriculum.phases.reduce((sum, p) => sum + p.topics.length, 0)} Topics
          </span>
        </div>
        
        {/* Phase progress indicators */}
        <div className="flex items-center gap-1 mb-4">
          {curriculum.phases.map((phase, index) => {
            const phaseProgress = getPhaseProgress(phase)
            const unlocked = isPhaseUnlocked(index)
            
            return (
              <div
                key={phase.id}
                className="flex-1 h-3 rounded-full relative overflow-hidden bg-gray-200 dark:bg-gray-700"
                title={`${phase.title}: ${phaseProgress.percent}%`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    unlocked
                      ? `bg-gradient-to-r ${phase.color}`
                      : 'bg-gray-400 dark:bg-gray-600'
                  }`}
                  style={{ width: `${phaseProgress.percent}%` }}
                />
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>Phase 1: Python</span>
          <span>Phase 8: Career</span>
        </div>
      </div>

      {/* Phases */}
      <div className="space-y-4">
        {curriculum.phases.map((phase, phaseIndex) => {
          const isExpanded = expandedPhases.has(phase.id)
          const unlocked = isPhaseUnlocked(phaseIndex)
          const phaseProgress = getPhaseProgress(phase)

          return (
            <div
              key={phase.id}
              className={`card overflow-hidden transition-all duration-300 ${
                !unlocked ? 'opacity-60' : ''
              }`}
            >
              {/* Phase Header */}
              <button
                onClick={() => togglePhase(phase.id)}
                disabled={!unlocked}
                className={`w-full p-6 flex items-center gap-4 text-left transition-colors ${
                  unlocked ? 'hover:bg-gray-50 dark:hover:bg-gray-700/50' : ''
                }`}
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${phase.color} flex items-center justify-center text-2xl shadow-lg`}>
                  {!unlocked ? <Lock className="w-6 h-6 text-white" /> : phase.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Phase {phase.number}
                    </span>
                    {phaseProgress.percent === 100 && (
                      <span className="badge-success">Completed</span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {phase.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {phase.description}
                  </p>
                </div>

                <div className="hidden sm:flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {phaseProgress.completed}/{phaseProgress.total}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      topics
                    </p>
                  </div>
                  <div className="w-20">
                    <div className="progress-bar h-2">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${phaseProgress.percent}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">
                      {phaseProgress.percent}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{phase.estimatedHours}h</span>
                </div>

                {unlocked && (
                  isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )
                )}
              </button>

              {/* Topics List */}
              {isExpanded && unlocked && (
                <div className="border-t border-gray-200 dark:border-gray-700">
                  <div className="p-4 space-y-2">
                    {phase.topics.map((topic) => {
                      const status = getTopicStatus(topic.id)
                      
                      const showResources = openResources === topic.id

                      return (
                        <div key={topic.id}>
                          <Link
                            to={`/concepts/${phase.id}/${topic.id}`}
                            className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                          >
                            {/* Status Icon */}
                            <div className="flex-shrink-0">
                              {status === 'completed' ? (
                                <CheckCircle className="w-6 h-6 text-green-500" />
                              ) : status === 'in-progress' ? (
                                <div className="w-6 h-6 rounded-full border-2 border-primary-500 flex items-center justify-center">
                                  <div className="w-2 h-2 rounded-full bg-primary-500" />
                                </div>
                              ) : (
                                <Circle className="w-6 h-6 text-gray-300 dark:text-gray-600" />
                              )}
                            </div>

                            {/* Topic Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className={`font-medium ${
                                  status === 'completed'
                                    ? 'text-gray-500 dark:text-gray-400 line-through'
                                    : 'text-gray-900 dark:text-white'
                                }`}>
                                  {topic.title}
                                </h4>
                                {status === 'in-progress' && (
                                  <span className="badge-warning">In Progress</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                {topic.description}
                              </p>
                              {/* Subtopics preview */}
                              <div className="flex flex-wrap gap-1 mt-2">
                                {topic.subtopics.slice(0, 4).map((sub, i) => (
                                  <span
                                    key={i}
                                    className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400"
                                  >
                                    {sub}
                                  </span>
                                ))}
                                {topic.subtopics.length > 4 && (
                                  <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                                    +{topic.subtopics.length - 4} more
                                  </span>
                                )}
                              </div>
                            </div>

                            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                          </Link>
                          <div className="pl-14 pr-4 pb-2">
                            <button
                              onClick={() => setOpenResources(showResources ? null : topic.id)}
                              aria-expanded={showResources}
                              className="flex items-center gap-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                            >
                              <Library className="w-4 h-4" />
                              Links, videos & practice
                              {showResources ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                            {showResources && (
                              <div className="mt-4 mb-2">
                                <ResourcesPanel topicId={topic.id} />
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Locked Message */}
              {!unlocked && (
                <div className="px-6 pb-6">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                    <Lock className="w-4 h-4" />
                    <span>
                      Complete at least 50% of Phase {phaseIndex} to unlock this phase
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* AI Recommendation */}
      <div className="mt-8 card p-6 bg-gradient-to-r from-accent-50 to-primary-50 dark:from-accent-900/20 dark:to-primary-900/20 border-accent-200 dark:border-accent-800">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
              AI Learning Recommendation
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Based on your progress, we recommend focusing on completing Phase 1 Python basics
              before moving to more advanced topics. This will give you a solid foundation
              for the rest of your AI/ML journey.
            </p>
            <Link
              to="/ai-tutor"
              className="inline-flex items-center gap-2 mt-3 text-sm font-medium text-accent-600 dark:text-accent-400 hover:underline"
            >
              Get personalized guidance from AI Tutor
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
