import { useState, useContext } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { AppContext } from '../App'
import {
  Home,
  Map,
  BookOpen,
  Code,
  Binary,
  Brain,
  FileCode,
  MessageSquare,
  NotebookText,
  HelpCircle,
  Layers,
  GraduationCap,
  FolderGit2,
  Settings,
  Menu,
  X,
  Zap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Learning Path', href: '/learning-path', icon: Map },
  { name: 'Concept Library', href: '/concepts', icon: BookOpen },
  { name: 'Code Playground', href: '/code-playground', icon: Code },
  { name: 'DSA Problem Bank', href: '/dsa', icon: Binary },
  { name: 'ML Model Explorer', href: '/ml-models', icon: Brain },
  { name: 'Case Studies', href: '/case-studies', icon: FileCode },
  { name: 'Cheat Sheets', href: '/cheat-sheets', icon: Layers },
  { name: 'My Notes', href: '/notes', icon: NotebookText },
  { name: 'AI Tutor', href: '/ai-tutor', icon: MessageSquare },
  { name: 'Practice Questions', href: '/practice', icon: HelpCircle },
  { name: 'Flashcards', href: '/flashcards', icon: Zap },
  { name: 'Interview Prep', href: '/interview-prep', icon: GraduationCap },
  { name: 'Portfolio', href: '/portfolio', icon: FolderGit2 },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const { settings } = useContext(AppContext)

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          <NavLink to="/" className="flex items-center gap-3" onClick={closeSidebar}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-python-blue to-python-yellow flex items-center justify-center">
              <span className="text-white font-bold text-lg">Py</span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-gray-900 dark:text-white">PyAI Mentor</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Pro Edition</span>
              </div>
            )}
          </NavLink>
          <button
            onClick={closeSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {navigation.map((item) => (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!sidebarCollapsed && <span>{item.name}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {/* API Status */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <div
                className={`w-2 h-2 rounded-full ${
                  settings.groqKey || settings.groqBackupKey
                    ? 'bg-green-500'
                    : 'bg-yellow-500'
                }`}
              />
              <span>
                {settings.groqKey || settings.groqBackupKey
                  ? 'AI Connected'
                  : 'Configure API Key'}
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Menu className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </button>

            <div className="flex-1 lg:flex-none">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white lg:hidden">
                PyAI Mentor Pro
              </h1>
            </div>

            {/* Quick stats */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
                <span className="text-xs text-primary-600 dark:text-primary-400">
                  Level: {settings.level?.charAt(0).toUpperCase() + settings.level?.slice(1) || 'Beginner'}
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-accent-50 dark:bg-accent-900/30 rounded-lg">
                <span className="text-xs text-accent-600 dark:text-accent-400">
                  Track: {settings.track?.charAt(0).toUpperCase() + settings.track?.slice(1) || 'All-in-One'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
