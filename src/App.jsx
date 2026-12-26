import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect, createContext } from 'react'
import Layout from './components/Layout'
import Dashboard from './modules/Dashboard'
import LearningPath from './modules/LearningPath'
import ConceptLibrary from './modules/ConceptLibrary'
import DSAProblemBank from './modules/DSAProblemBank'
import MLModelExplorer from './modules/MLModelExplorer'
import CaseStudies from './modules/CaseStudies'
import CheatSheets from './modules/CheatSheets'
import AITutor from './modules/AITutor'
import MyNotes from './modules/MyNotes'
import PracticeQuestions from './modules/PracticeQuestions'
import Flashcards from './modules/Flashcards'
import InterviewPrep from './modules/InterviewPrep'
import CodePlayground from './modules/CodePlayground'
import Portfolio from './modules/Portfolio'
import Settings from './modules/Settings'

// Create context for app-wide settings
export const AppContext = createContext()

// Default settings
const defaultSettings = {
  groqKey: '',
  groqBackupKey: '',
  useNotes: false,
  level: 'beginner',
  track: 'all',
  theme: 'dark',
  fontSize: 'medium',
}

// Load settings from localStorage
const loadSettings = () => {
  try {
    const saved = localStorage.getItem('pyai_settings')
    const settings = { ...defaultSettings, ...(saved ? JSON.parse(saved) : {}) }
    // Remove settings left over from the discontinued DeepSeek option
    delete settings.deepseekKey
    delete settings.preferredProvider
    return settings
  } catch {
    return defaultSettings
  }
}

// Load progress from localStorage
const loadProgress = () => {
  try {
    const saved = localStorage.getItem('pyai_progress')
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [progress, setProgress] = useState(loadProgress)

  // Apply theme on load and change
  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }

    // Apply font size
    const fontSizes = {
      small: '14px',
      medium: '16px',
      large: '18px',
    }
    root.style.fontSize = fontSizes[settings.fontSize] || '16px'
  }, [settings.theme, settings.fontSize])

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('pyai_settings', JSON.stringify(settings))
  }, [settings])

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('pyai_progress', JSON.stringify(progress))
  }, [progress])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  const updateProgress = (key, value) => {
    setProgress(prev => ({ ...prev, [key]: value }))
  }

  const resetProgress = () => {
    setProgress({})
    localStorage.removeItem('pyai_streak')
  }

  const contextValue = {
    settings,
    updateSettings,
    progress,
    updateProgress,
    resetProgress,
  }

  return (
    <AppContext.Provider value={contextValue}>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="learning-path" element={<LearningPath />} />
            <Route path="concepts" element={<ConceptLibrary />} />
            <Route path="concepts/:phase/:topic" element={<ConceptLibrary />} />
            <Route path="dsa" element={<DSAProblemBank />} />
            <Route path="ml-models" element={<MLModelExplorer />} />
            <Route path="case-studies" element={<CaseStudies />} />
            <Route path="cheat-sheets" element={<CheatSheets />} />
            <Route path="notes" element={<MyNotes />} />
            <Route path="ai-tutor" element={<AITutor />} />
            <Route path="practice" element={<PracticeQuestions />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="interview-prep" element={<InterviewPrep />} />
            <Route path="code-playground" element={<CodePlayground />} />
            <Route path="portfolio" element={<Portfolio />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </AppContext.Provider>
  )
}

export default App
