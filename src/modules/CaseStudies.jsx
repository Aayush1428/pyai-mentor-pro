import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import {
  FolderKanban,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle,
  Code,
  Database,
  Brain,
  LineChart,
  Globe,
  Image,
  MessageSquare,
  Target,
} from 'lucide-react'

const caseStudyCategories = [
  { 
    id: 'data-analysis', 
    name: 'Data Analysis', 
    icon: LineChart,
    description: 'Explore real-world datasets',
    examples: ['Sales forecasting', 'Customer segmentation', 'A/B testing']
  },
  { 
    id: 'ml-pipeline', 
    name: 'ML Pipeline', 
    icon: Brain,
    description: 'End-to-end ML projects',
    examples: ['Fraud detection', 'Recommendation system', 'Churn prediction']
  },
  { 
    id: 'nlp', 
    name: 'NLP Projects', 
    icon: MessageSquare,
    description: 'Natural language processing',
    examples: ['Sentiment analysis', 'Text classification', 'Named entity recognition']
  },
  { 
    id: 'computer-vision', 
    name: 'Computer Vision', 
    icon: Image,
    description: 'Image & video processing',
    examples: ['Object detection', 'Image classification', 'Face recognition']
  },
  { 
    id: 'data-engineering', 
    name: 'Data Engineering', 
    icon: Database,
    description: 'Data pipelines & ETL',
    examples: ['ETL pipeline', 'Data warehouse', 'Stream processing']
  },
  { 
    id: 'web-scraping', 
    name: 'Web Scraping', 
    icon: Globe,
    description: 'Data collection projects',
    examples: ['Price monitoring', 'News aggregator', 'Social media analytics']
  },
]

export default function CaseStudies() {
  const { settings } = useContext(AppContext)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedProject, setSelectedProject] = useState(null)
  const [caseStudy, setCaseStudy] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentStep, setCurrentStep] = useState(0)

  const generateCaseStudy = async (category, projectType) => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setCaseStudy(null)
    setCurrentStep(0)

    const systemPrompt = `You are an expert instructor creating detailed project-based learning materials for Python, Data Science, and AI.

Student level: ${settings.level || 'intermediate'}
Create project content appropriate for this level.`

    const userMessage = `Create a detailed case study project for "${projectType}" in the "${category}" category.

Include realistic business context and comprehensive implementation steps.

Return a JSON object with this exact structure:
{
  "title": "Project title",
  "businessContext": "Detailed business scenario and why this project matters",
  "objectives": ["Learning objective 1", "Learning objective 2"],
  "dataset": {
    "description": "Description of the dataset",
    "features": ["feature1: description", "feature2: description"],
    "source": "Where to get similar data or how to generate it"
  },
  "steps": [
    {
      "title": "Step title",
      "description": "What to do in this step",
      "code": "Python code for this step",
      "explanation": "Why we're doing this",
      "tips": ["Helpful tip 1"]
    }
  ],
  "challenges": ["Extension challenge 1", "Extension challenge 2"],
  "realWorldApplications": ["How this applies to industry"],
  "technologies": ["Python", "Pandas", "etc"]
}`

    try {
      const data = await getCachedContent(
        `casestudy_${category}_${projectType.replace(/\s+/g, '_')}_${settings.level}`,
        systemPrompt,
        userMessage,
        4000
      )
      setCaseStudy(data)
    } catch (err) {
      console.error('Error generating case study:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to generate case study')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSelectProject = (category, project) => {
    setSelectedCategory(category)
    setSelectedProject(project)
    generateCaseStudy(category.name, project)
  }

  const resetProject = () => {
    setSelectedCategory(null)
    setSelectedProject(null)
    setCaseStudy(null)
    setCurrentStep(0)
    setError(null)
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <FolderKanban className="w-8 h-8 text-primary-500" />
          Case Studies
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Learn through real-world project implementations
        </p>
      </div>

      {/* Category Selection */}
      {!selectedCategory && !loading && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {caseStudyCategories.map((category) => {
            const Icon = category.icon
            return (
              <div key={category.id} className="card p-6 hover:shadow-lg transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {category.description}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {category.examples.map((example, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectProject(category, example)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group"
                    >
                      <span className="text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                        {example}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500" />
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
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
                <button onClick={resetProject} className="btn-secondary">
                  Back to Projects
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
            Generating case study for {selectedProject}...
          </p>
        </div>
      )}

      {/* Case Study Content */}
      {caseStudy && !loading && (
        <div className="space-y-8">
          {/* Header */}
          <div className="card p-6">
            <button
              onClick={resetProject}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline mb-4"
            >
              ← Back to projects
            </button>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {caseStudy.title}
            </h2>
            
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              {caseStudy.businessContext}
            </p>

            {/* Technologies */}
            {caseStudy.technologies && (
              <div className="flex flex-wrap gap-2 mb-6">
                {caseStudy.technologies.map((tech, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* Objectives */}
            {caseStudy.objectives && (
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary-500" />
                  Learning Objectives
                </h4>
                <ul className="space-y-2">
                  {caseStudy.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Dataset Info */}
          {caseStudy.dataset && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-primary-500" />
                Dataset
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                {caseStudy.dataset.description}
              </p>
              
              {caseStudy.dataset.features && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Features</h4>
                  <ul className="grid md:grid-cols-2 gap-2">
                    {caseStudy.dataset.features.map((feature, i) => (
                      <li key={i} className="text-sm text-gray-600 dark:text-gray-400">
                        • {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {caseStudy.dataset.source && (
                <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                  Source: {caseStudy.dataset.source}
                </p>
              )}
            </div>
          )}

          {/* Steps */}
          {caseStudy.steps && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Code className="w-5 h-5 text-primary-500" />
                Implementation Steps
              </h3>

              {/* Step Navigation */}
              <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
                {caseStudy.steps.map((step, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg transition-all ${
                      currentStep === i
                        ? 'bg-primary-600 text-white'
                        : currentStep > i
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Step {i + 1}
                  </button>
                ))}
              </div>

              {/* Current Step */}
              {caseStudy.steps[currentStep] && (
                <div className="space-y-4">
                  <h4 className="text-xl font-medium text-gray-900 dark:text-white">
                    {caseStudy.steps[currentStep].title}
                  </h4>
                  
                  <p className="text-gray-700 dark:text-gray-300">
                    {caseStudy.steps[currentStep].description}
                  </p>

                  {caseStudy.steps[currentStep].code && (
                    <pre className="code-block overflow-x-auto">
                      <code>{caseStudy.steps[currentStep].code}</code>
                    </pre>
                  )}

                  {caseStudy.steps[currentStep].explanation && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <h5 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                        Explanation
                      </h5>
                      <p className="text-blue-800 dark:text-blue-300 text-sm">
                        {caseStudy.steps[currentStep].explanation}
                      </p>
                    </div>
                  )}

                  {caseStudy.steps[currentStep].tips && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                      <h5 className="font-medium text-yellow-900 dark:text-yellow-200 mb-2">
                        Tips
                      </h5>
                      <ul className="space-y-1">
                        {caseStudy.steps[currentStep].tips.map((tip, i) => (
                          <li key={i} className="text-yellow-800 dark:text-yellow-300 text-sm">
                            • {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Navigation */}
                  <div className="flex justify-between pt-4">
                    <button
                      onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                      disabled={currentStep === 0}
                      className="btn-secondary disabled:opacity-50"
                    >
                      Previous Step
                    </button>
                    <button
                      onClick={() => setCurrentStep(prev => Math.min(caseStudy.steps.length - 1, prev + 1))}
                      disabled={currentStep === caseStudy.steps.length - 1}
                      className="btn-primary disabled:opacity-50"
                    >
                      Next Step
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Challenges */}
          {caseStudy.challenges && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Extension Challenges
              </h3>
              <ul className="space-y-3">
                {caseStudy.challenges.map((challenge, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center text-sm font-medium">
                      {i + 1}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{challenge}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Real World Applications */}
          {caseStudy.realWorldApplications && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Real-World Applications
              </h3>
              <ul className="space-y-2">
                {caseStudy.realWorldApplications.map((app, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                    <Globe className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                    {app}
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
