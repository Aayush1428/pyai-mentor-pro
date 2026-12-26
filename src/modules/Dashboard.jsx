import { useContext, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { curriculum, getTotalHours, getTotalTopics } from '../data/curriculum'
import {
  BookOpen,
  Code,
  Brain,
  Zap,
  Trophy,
  Clock,
  Target,
  TrendingUp,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'

const quickActions = [
  { name: 'Continue Learning', href: '/learning-path', icon: BookOpen, color: 'from-blue-500 to-blue-600' },
  { name: 'Practice Coding', href: '/dsa', icon: Code, color: 'from-green-500 to-green-600' },
  { name: 'Explore ML Models', href: '/ml-models', icon: Brain, color: 'from-purple-500 to-purple-600' },
  { name: 'Ask AI Tutor', href: '/ai-tutor', icon: Sparkles, color: 'from-pink-500 to-pink-600' },
]

export default function Dashboard() {
  const { settings, progress } = useContext(AppContext)

  // Calculate progress statistics
  const stats = useMemo(() => {
    const totalTopics = getTotalTopics()
    const completedTopics = Object.values(progress).filter(p => p === 'completed').length
    const inProgressTopics = Object.values(progress).filter(p => p === 'in-progress').length
    const progressPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

    // Mock streak data (would be calculated from actual activity)
    const streak = parseInt(localStorage.getItem('pyai_streak') || '0')

    return {
      totalTopics,
      completedTopics,
      inProgressTopics,
      progressPercent,
      totalHours: getTotalHours(),
      streak,
    }
  }, [progress])

  // Mock learning activity data
  const activityData = [
    { day: 'Mon', minutes: 45 },
    { day: 'Tue', minutes: 60 },
    { day: 'Wed', minutes: 30 },
    { day: 'Thu', minutes: 90 },
    { day: 'Fri', minutes: 75 },
    { day: 'Sat', minutes: 120 },
    { day: 'Sun', minutes: 45 },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-python-blue via-blue-600 to-accent-600 p-8 text-white">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative">
          <h1 className="text-3xl font-bold mb-2">Welcome to PyAI Mentor Pro</h1>
          <p className="text-blue-100 text-lg max-w-2xl">
            Your journey from Python beginner to AI/ML expert starts here. Master Python, 
            Data Structures, Machine Learning, Deep Learning, and Generative AI.
          </p>

          {/* API Key Warning */}
          {!settings.groqKey && !settings.groqBackupKey && (
            <Link
              to="/settings"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/20 border border-yellow-300/30 rounded-lg text-yellow-100 hover:bg-yellow-500/30 transition-colors"
            >
              <Zap className="w-4 h-4" />
              Configure API keys to enable AI features
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Decorative elements */}
        <div className="absolute top-4 right-4 w-32 h-32 bg-python-yellow/20 rounded-full blur-3xl" />
        <div className="absolute bottom-4 right-16 w-24 h-24 bg-accent-500/20 rounded-full blur-2xl" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Progress</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.progressPercent}%</p>
            </div>
          </div>
          <div className="mt-4 progress-bar">
            <div className="progress-bar-fill" style={{ width: `${stats.progressPercent}%` }} />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Topics</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.completedTopics}/{stats.totalTopics}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Est. Hours</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalHours}h</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Streak</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.streak} days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="section-title">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className="card-hover p-6 group"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{action.name}</h3>
              <div className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400">
                <span>Get started</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Learning Activity Chart & Phases Overview */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Learning Activity</h2>
            <span className="badge-primary">This Week</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#activityGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Phases Overview */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Learning Phases</h2>
            <Link to="/learning-path" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {curriculum.phases.slice(0, 5).map((phase) => {
              const phaseTopics = phase.topics.length
              const completedInPhase = phase.topics.filter(t => progress[t.id] === 'completed').length
              const phaseProgress = phaseTopics > 0 ? Math.round((completedInPhase / phaseTopics) * 100) : 0

              return (
                <Link
                  key={phase.id}
                  to={`/concepts/${phase.id}/${phase.topics[0]?.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${phase.color} flex items-center justify-center text-xl`}>
                    {phase.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400">
                      {phase.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 progress-bar h-1.5">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${phaseProgress}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {phaseProgress}%
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Featured Content */}
      <div>
        <h2 className="section-title">Start Your Journey</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Link to="/concepts/python-basics/syntax-variables" className="card-hover p-6 group">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🐍</span>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Python Basics</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Start from scratch</p>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
              Learn Python syntax, variables, data types, and fundamental programming concepts.
            </p>
            <div className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400">
              <span>Begin learning</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link to="/dsa" className="card-hover p-6 group">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🔢</span>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">DSA Practice</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Coding problems</p>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
              Practice data structures and algorithms with AI-generated coding problems.
            </p>
            <div className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400">
              <span>Start practicing</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link to="/concepts/llm-genai/rag-fundamentals" className="card-hover p-6 group">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">✨</span>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">LLMs & RAG</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Advanced AI</p>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
              Explore large language models, RAG systems, and generative AI concepts.
            </p>
            <div className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400">
              <span>Explore AI</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
