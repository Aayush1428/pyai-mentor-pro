import { useState, useEffect, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import {
  FolderGit2,
  Plus,
  Trash2,
  Github,
  ExternalLink,
  CheckCircle,
  Circle,
  Clock,
  Loader2,
  AlertCircle,
  Sparkles,
  X,
  Target,
  Award,
  TrendingUp,
  Lightbulb,
} from 'lucide-react'

const STORAGE_KEY = 'pyai_portfolio'

const statusConfig = {
  planned: { label: 'Planned', color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300', icon: Circle },
  'in-progress': { label: 'In Progress', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
}

const skillTags = [
  'Python', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch',
  'SQL', 'Data Viz', 'NLP', 'Computer Vision', 'Deep Learning', 'LLM/RAG',
  'API', 'Deployment', 'Web Scraping', 'Time Series', 'MLOps', 'Statistics',
]

// Starter project ideas mapped to roles
const projectTemplates = [
  {
    role: 'Data Scientist',
    icon: '📊',
    projects: [
      { title: 'Customer Churn Prediction', skills: ['Python', 'Scikit-learn', 'Pandas', 'Statistics'] },
      { title: 'Sales Forecasting Dashboard', skills: ['Python', 'Time Series', 'Data Viz'] },
      { title: 'A/B Test Analysis Report', skills: ['Statistics', 'Pandas', 'Data Viz'] },
    ],
  },
  {
    role: 'ML Engineer',
    icon: '🤖',
    projects: [
      { title: 'Image Classifier with Deployment', skills: ['PyTorch', 'Computer Vision', 'Deployment'] },
      { title: 'Fraud Detection Pipeline', skills: ['Scikit-learn', 'MLOps', 'Python'] },
      { title: 'Recommendation System', skills: ['Python', 'Deep Learning', 'API'] },
    ],
  },
  {
    role: 'AI Engineer',
    icon: '✨',
    projects: [
      { title: 'RAG Chatbot over Your Docs', skills: ['LLM/RAG', 'Python', 'API'] },
      { title: 'AI Agent with Tool Use', skills: ['LLM/RAG', 'Python', 'API'] },
      { title: 'Sentiment Analysis Service', skills: ['NLP', 'Deployment', 'API'] },
    ],
  },
  {
    role: 'Python Developer',
    icon: '🐍',
    projects: [
      { title: 'REST API with FastAPI', skills: ['Python', 'API', 'Deployment'] },
      { title: 'Web Scraper + Data Pipeline', skills: ['Python', 'Web Scraping', 'SQL'] },
      { title: 'CLI Automation Tool', skills: ['Python', 'API'] },
    ],
  },
]

const emptyProject = {
  title: '',
  description: '',
  status: 'planned',
  skills: [],
  githubUrl: '',
  liveUrl: '',
  checklist: [],
}

const loadProjects = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export default function Portfolio() {
  const { settings } = useContext(AppContext)
  const [projects, setProjects] = useState(loadProjects)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyProject)
  const [editingId, setEditingId] = useState(null)
  const [ideaLoading, setIdeaLoading] = useState(false)
  const [ideaError, setIdeaError] = useState(null)
  const [aiIdeas, setAiIdeas] = useState([])
  const [showIdeas, setShowIdeas] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  }, [projects])

  const stats = {
    total: projects.length,
    completed: projects.filter(p => p.status === 'completed').length,
    inProgress: projects.filter(p => p.status === 'in-progress').length,
    skills: [...new Set(projects.flatMap(p => p.skills))].length,
  }

  const openNewForm = (prefill = null) => {
    if (prefill) {
      setForm({ ...emptyProject, title: prefill.title, skills: prefill.skills })
    } else {
      setForm(emptyProject)
    }
    setEditingId(null)
    setShowForm(true)
  }

  const openEditForm = (project) => {
    setForm(project)
    setEditingId(project.id)
    setShowForm(true)
  }

  const saveProject = () => {
    if (!form.title.trim()) return

    if (editingId) {
      setProjects(prev => prev.map(p => (p.id === editingId ? { ...form, id: editingId } : p)))
    } else {
      setProjects(prev => [...prev, { ...form, id: Date.now() }])
    }
    setShowForm(false)
    setForm(emptyProject)
    setEditingId(null)
  }

  const deleteProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  const cycleStatus = (id) => {
    const order = ['planned', 'in-progress', 'completed']
    setProjects(prev => prev.map(p => {
      if (p.id !== id) return p
      const next = order[(order.indexOf(p.status) + 1) % order.length]
      return { ...p, status: next }
    }))
  }

  const toggleSkill = (skill) => {
    setForm(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill],
    }))
  }

  const toggleChecklistItem = (projectId, index) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p
      const checklist = [...p.checklist]
      checklist[index] = { ...checklist[index], done: !checklist[index].done }
      return { ...p, checklist }
    }))
  }

  const generateIdeas = async () => {
    if (!hasAPIKeys()) {
      setIdeaError('NO_API_KEY')
      setShowIdeas(true)
      return
    }

    setIdeaLoading(true)
    setIdeaError(null)
    setShowIdeas(true)

    const systemPrompt = `You are a senior hiring manager and career mentor for AI/ML/Data Science roles.
Suggest portfolio projects that genuinely impress recruiters and demonstrate job-ready skills.
Student level: ${settings.level || 'intermediate'}.`

    const userMessage = `Suggest 4 standout portfolio project ideas for someone targeting Data Scientist, ML Engineer, and AI Engineer roles.

For each, make it realistic and resume-worthy.

Return a JSON object with this exact structure:
{
  "ideas": [
    {
      "title": "Project title",
      "description": "What it does and why it impresses recruiters",
      "skills": ["Skill1", "Skill2", "Skill3"],
      "difficulty": "beginner|intermediate|advanced",
      "checklist": ["Milestone 1", "Milestone 2", "Milestone 3", "Milestone 4"]
    }
  ]
}`

    try {
      const data = await getCachedContent(
        `portfolio_ideas_${settings.level}_${Date.now()}`,
        systemPrompt,
        userMessage,
        2500
      )
      setAiIdeas(data.ideas || [])
    } catch (err) {
      console.error('Error generating ideas:', err)
      setIdeaError(err.message === 'NO_API_KEY' ? 'NO_API_KEY' : (err.message || 'Failed to generate ideas'))
    } finally {
      setIdeaLoading(false)
    }
  }

  const addIdeaAsProject = (idea) => {
    setProjects(prev => [...prev, {
      ...emptyProject,
      id: Date.now(),
      title: idea.title,
      description: idea.description,
      skills: idea.skills || [],
      checklist: (idea.checklist || []).map(text => ({ text, done: false })),
    }])
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <FolderGit2 className="w-8 h-8 text-primary-500" />
            Project Portfolio
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Build the real projects that land you the job. Track progress, skills, and links.
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={generateIdeas} className="btn-secondary flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            AI Project Ideas
          </button>
          <button onClick={() => openNewForm()} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Project
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Projects</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completed}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">In Progress</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.skills}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Skills Shown</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Ideas Panel */}
      {showIdeas && (
        <div className="card p-6 mb-8 border-primary-200 dark:border-primary-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500" />
              AI-Suggested Projects
            </h2>
            <button onClick={() => setShowIdeas(false)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {ideaError === 'NO_API_KEY' ? (
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <span className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                Configure an API key to get AI project ideas.
              </span>
              <Link to="/settings" className="btn-primary text-sm">Go to Settings</Link>
            </div>
          ) : ideaError ? (
            <p className="text-red-600 dark:text-red-400">{ideaError}</p>
          ) : ideaLoading ? (
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 py-8 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating impressive project ideas...
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {aiIdeas.map((idea, i) => (
                <div key={i} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-gray-900 dark:text-white">{idea.title}</h3>
                    {idea.difficulty && (
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 capitalize">
                        {idea.difficulty}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{idea.description}</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {(idea.skills || []).map((s, j) => (
                      <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                        {s}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => addIdeaAsProject(idea)}
                    className="btn-secondary text-sm w-full flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add to My Portfolio
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty State with Templates */}
      {projects.length === 0 && (
        <div className="space-y-6">
          <div className="card p-8 text-center">
            <FolderGit2 className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Start building your portfolio
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-2">
              A strong project portfolio is what actually gets you hired. Pick a starter below or add your own.
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 flex items-center justify-center gap-1">
              <Lightbulb className="w-4 h-4" />
              Aim for 4–6 polished projects on GitHub for a job-ready portfolio.
            </p>
          </div>

          {/* Templates by role */}
          <div className="grid md:grid-cols-2 gap-6">
            {projectTemplates.map((template) => (
              <div key={template.role} className="card p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <span className="text-xl">{template.icon}</span>
                  {template.role}
                </h3>
                <div className="space-y-2">
                  {template.projects.map((proj, i) => (
                    <button
                      key={i}
                      onClick={() => openNewForm(proj)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group text-left"
                    >
                      <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                        {proj.title}
                      </span>
                      <Plus className="w-4 h-4 text-gray-400 group-hover:text-primary-500 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Project Cards */}
      {projects.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((project) => {
            const StatusIcon = statusConfig[project.status].icon
            const checklistDone = project.checklist?.filter(c => c.done).length || 0
            const checklistTotal = project.checklist?.length || 0
            return (
              <div key={project.id} className="card p-6 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg pr-2">
                    {project.title}
                  </h3>
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {project.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {project.description}
                  </p>
                )}

                {/* Status */}
                <button
                  onClick={() => cycleStatus(project.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm w-fit mb-4 ${statusConfig[project.status].color}`}
                  title="Click to change status"
                >
                  <StatusIcon className="w-4 h-4" />
                  {statusConfig[project.status].label}
                </button>

                {/* Skills */}
                {project.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.skills.map((skill, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Checklist */}
                {checklistTotal > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Milestones</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{checklistDone}/{checklistTotal}</span>
                    </div>
                    <div className="progress-bar mb-3">
                      <div className="progress-bar-fill" style={{ width: `${(checklistDone / checklistTotal) * 100}%` }} />
                    </div>
                    <div className="space-y-1.5">
                      {project.checklist.map((item, i) => (
                        <button
                          key={i}
                          onClick={() => toggleChecklistItem(project.id, i)}
                          className="flex items-center gap-2 text-left w-full text-sm"
                        >
                          {item.done ? (
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-gray-300 dark:text-gray-600 flex-shrink-0" />
                          )}
                          <span className={item.done ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-700 dark:text-gray-300'}>
                            {item.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Links + Edit */}
                <div className="mt-auto flex items-center gap-2 pt-2">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm flex items-center gap-1.5 flex-1 justify-center">
                      <Github className="w-4 h-4" /> Code
                    </a>
                  )}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-sm flex items-center gap-1.5 flex-1 justify-center">
                      <ExternalLink className="w-4 h-4" /> Live
                    </a>
                  )}
                  <button onClick={() => openEditForm(project)} className="btn-primary text-sm flex-1">
                    Edit
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingId ? 'Edit Project' : 'Add Project'}
              </h2>
              <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Customer Churn Prediction"
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What does it do? What problem does it solve?"
                  className="input h-20 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <div className="flex gap-2">
                  {Object.entries(statusConfig).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => setForm({ ...form, status: key })}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        form.status === key
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Skills Demonstrated
                </label>
                <div className="flex flex-wrap gap-2">
                  {skillTags.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`text-xs px-3 py-1 rounded-full transition-all ${
                        form.skills.includes(skill)
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/you/project"
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    placeholder="https://your-demo.vercel.app"
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={saveProject} disabled={!form.title.trim()} className="btn-primary flex-1 disabled:opacity-50">
                {editingId ? 'Save Changes' : 'Add Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
