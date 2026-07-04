import { useState, useContext, useEffect } from 'react'
import { AppContext } from '../App'
import { testGroqConnection, testDeepseekConnection } from '../utils/ai'
import {
  Settings as SettingsIcon,
  Key,
  Moon,
  Sun,
  Monitor,
  User,
  Trash2,
  Save,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
  ExternalLink,
  Database,
  RefreshCw,
} from 'lucide-react'

const levels = [
  { id: 'beginner', name: 'Beginner', description: 'New to programming' },
  { id: 'intermediate', name: 'Intermediate', description: 'Familiar with basics' },
  { id: 'advanced', name: 'Advanced', description: 'Experienced developer' },
]

export default function Settings() {
  const { settings, updateSettings, progress, resetProgress } = useContext(AppContext)
  const [groqKey, setGroqKey] = useState('')
  const [deepseekKey, setDeepseekKey] = useState('')
  const [testingGroq, setTestingGroq] = useState(false)
  const [testingDeepseek, setTestingDeepseek] = useState(false)
  const [groqStatus, setGroqStatus] = useState(null)
  const [deepseekStatus, setDeepseekStatus] = useState(null)
  const [saved, setSaved] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [storageUsage, setStorageUsage] = useState(0)

  useEffect(() => {
    // Load existing keys (masked)
    if (settings.groqKey) {
      setGroqKey('••••••••' + settings.groqKey.slice(-4))
    }
    if (settings.deepseekKey) {
      setDeepseekKey('••••••••' + settings.deepseekKey.slice(-4))
    }
    
    // Calculate storage usage
    calculateStorageUsage()
  }, [settings])

  const calculateStorageUsage = () => {
    let total = 0
    for (const key in localStorage) {
      if (key.startsWith('pyai_')) {
        total += localStorage.getItem(key)?.length || 0
      }
    }
    setStorageUsage(total)
  }

  const handleSaveKeys = () => {
    const updates = {}
    
    if (groqKey && !groqKey.startsWith('••')) {
      updates.groqKey = groqKey
    }
    if (deepseekKey && !deepseekKey.startsWith('••')) {
      updates.deepseekKey = deepseekKey
    }
    
    if (Object.keys(updates).length > 0) {
      updateSettings(updates)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  const handleTestGroq = async () => {
    const keyToTest = groqKey.startsWith('••') ? settings.groqKey : groqKey
    if (!keyToTest) {
      setGroqStatus({ success: false, message: 'No API key provided' })
      return
    }

    setTestingGroq(true)
    setGroqStatus(null)
    
    try {
      const result = await testGroqConnection(keyToTest)
      if (result.success) {
        setGroqStatus({ success: true, message: 'Connection successful!' })
      } else {
        setGroqStatus({ success: false, message: result.message || 'Connection failed' })
      }
    } catch (err) {
      setGroqStatus({ success: false, message: err.message || 'Connection failed' })
    } finally {
      setTestingGroq(false)
    }
  }

  const handleTestDeepseek = async () => {
    const keyToTest = deepseekKey.startsWith('••') ? settings.deepseekKey : deepseekKey
    if (!keyToTest) {
      setDeepseekStatus({ success: false, message: 'No API key provided' })
      return
    }

    setTestingDeepseek(true)
    setDeepseekStatus(null)
    
    try {
      const result = await testDeepseekConnection(keyToTest)
      if (result.success) {
        setDeepseekStatus({ success: true, message: 'Connection successful!' })
      } else {
        setDeepseekStatus({ success: false, message: result.message || 'Connection failed' })
      }
    } catch (err) {
      setDeepseekStatus({ success: false, message: err.message || 'Connection failed' })
    } finally {
      setTestingDeepseek(false)
    }
  }

  const handleLevelChange = (level) => {
    updateSettings({ level })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleThemeChange = (theme) => {
    updateSettings({ theme })
    
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const handleProviderChange = (provider) => {
    updateSettings({ preferredProvider: provider })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const clearCache = () => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('pyai_content_'))
    keys.forEach(k => localStorage.removeItem(k))
    calculateStorageUsage()
  }

  const resetProgressHandler = () => {
    resetProgress()
    setShowResetConfirm(false)
  }

  const formatBytes = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-primary-500" />
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Configure your learning experience
        </p>
      </div>

      {/* Saved Notification */}
      {saved && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-slide-in-right">
          <CheckCircle className="w-5 h-5" />
          Settings saved!
        </div>
      )}

      <div className="space-y-8">
        {/* API Keys */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Key className="w-5 h-5 text-primary-500" />
            API Configuration
          </h2>

          <div className="space-y-6">
            {/* Groq API */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Groq API Key
                </label>
                <a
                  href="https://console.groq.com/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
                >
                  Get API Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex gap-3">
                <input
                  type="password"
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder="gsk_..."
                  className="input flex-1"
                />
                <button
                  onClick={handleTestGroq}
                  disabled={testingGroq}
                  className="btn-secondary flex items-center gap-2"
                >
                  {testingGroq ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Test'
                  )}
                </button>
              </div>
              {groqStatus && (
                <div className={`mt-2 flex items-center gap-2 text-sm ${
                  groqStatus.success ? 'text-green-600' : 'text-red-600'
                }`}>
                  {groqStatus.success ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  {groqStatus.message}
                </div>
              )}
            </div>

            {/* DeepSeek API */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  DeepSeek API Key (Optional Fallback)
                </label>
                <a
                  href="https://platform.deepseek.com/api_keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
                >
                  Get API Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex gap-3">
                <input
                  type="password"
                  value={deepseekKey}
                  onChange={(e) => setDeepseekKey(e.target.value)}
                  placeholder="sk-..."
                  className="input flex-1"
                />
                <button
                  onClick={handleTestDeepseek}
                  disabled={testingDeepseek}
                  className="btn-secondary flex items-center gap-2"
                >
                  {testingDeepseek ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Test'
                  )}
                </button>
              </div>
              {deepseekStatus && (
                <div className={`mt-2 flex items-center gap-2 text-sm ${
                  deepseekStatus.success ? 'text-green-600' : 'text-red-600'
                }`}>
                  {deepseekStatus.success ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  {deepseekStatus.message}
                </div>
              )}
            </div>

            {/* Preferred Provider */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Preferred AI Provider
              </label>
              <div className="flex gap-3">
                {['groq', 'deepseek'].map((provider) => (
                  <button
                    key={provider}
                    onClick={() => handleProviderChange(provider)}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                      settings.preferredProvider === provider
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {provider === 'groq' ? 'Groq (Fast)' : 'DeepSeek'}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveKeys}
              disabled={!groqKey && !deepseekKey}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save API Keys
            </button>
          </div>
        </div>

        {/* Learning Level */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-500" />
            Learning Level
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            {levels.map((level) => (
              <button
                key={level.id}
                onClick={() => handleLevelChange(level.id)}
                className={`p-4 rounded-lg text-left transition-all ${
                  settings.level === level.id
                    ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                    : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <h3 className="font-medium text-gray-900 dark:text-white">
                  {level.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {level.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Appearance */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Appearance
          </h2>

          <div className="flex gap-4">
            {[
              { id: 'light', icon: Sun, label: 'Light' },
              { id: 'dark', icon: Moon, label: 'Dark' },
              { id: 'system', icon: Monitor, label: 'System' },
            ].map((theme) => {
              const Icon = theme.icon
              return (
                <button
                  key={theme.id}
                  onClick={() => handleThemeChange(theme.id)}
                  className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-lg transition-all ${
                    settings.theme === theme.id
                      ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                      : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-sm font-medium">{theme.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Data Management */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Database className="w-5 h-5 text-primary-500" />
            Data Management
          </h2>

          <div className="space-y-4">
            {/* Storage Info */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  Local Storage Used
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Cached content and progress data
                </p>
              </div>
              <span className="text-lg font-medium text-primary-600 dark:text-primary-400">
                {formatBytes(storageUsage)}
              </span>
            </div>

            {/* Clear Cache */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  Clear Content Cache
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Remove AI-generated content cache (progress kept)
                </p>
              </div>
              <button
                onClick={clearCache}
                className="btn-secondary flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Clear Cache
              </button>
            </div>

            {/* Reset Progress */}
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <div>
                <p className="font-medium text-red-900 dark:text-red-200">
                  Reset All Progress
                </p>
                <p className="text-sm text-red-700 dark:text-red-400">
                  This action cannot be undone
                </p>
              </div>
              {!showResetConfirm ? (
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Reset
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={resetProgressHandler}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress Stats */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Your Progress
          </h2>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {Object.values(progress).filter(p => p === 'completed').length}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Topics Completed
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {Object.values(progress).filter(p => p === 'in-progress').length}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                In Progress
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {Object.keys(progress).length}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Topics Started
              </p>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="card p-6 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            About PyAI Mentor Pro
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            Your comprehensive AI-powered learning platform for Python, Data Science, Machine Learning, and AI.
          </p>
          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <li>• 9 comprehensive learning phases</li>
            <li>• 100+ topics from basics to advanced AI</li>
            <li>• AI-generated personalized content</li>
            <li>• Spaced repetition flashcards</li>
            <li>• Mock interview preparation</li>
            <li>• Real-world case studies</li>
          </ul>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Version 1.0.0
          </p>
        </div>
      </div>
    </div>
  )
}
