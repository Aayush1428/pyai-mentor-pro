import { useState, useContext } from 'react'
import { AppContext } from '../App'
import { mlModelCategories } from '../data/curriculum'
import { getCachedContent, hasAPIKeys } from '../utils/ai'
import ResourcesPanel from '../components/ResourcesPanel'
import {
  Brain,
  TrendingUp,
  Target,
  Zap,
  AlertTriangle,
  Code,
  BookOpen,
  RefreshCw,
  Copy,
  Check,
  AlertCircle,
  ChevronRight,
  Loader2,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'

// ML Models data
const mlModels = [
  // Regression
  { id: 'linear-regression', name: 'Linear Regression', category: 'regression', icon: '📈' },
  { id: 'ridge-regression', name: 'Ridge Regression', category: 'regression', icon: '📉' },
  { id: 'lasso-regression', name: 'Lasso Regression', category: 'regression', icon: '🎯' },
  { id: 'elastic-net', name: 'Elastic Net', category: 'regression', icon: '🕸️' },
  { id: 'polynomial-regression', name: 'Polynomial Regression', category: 'regression', icon: '〰️' },
  
  // Classification
  { id: 'logistic-regression', name: 'Logistic Regression', category: 'classification', icon: '🔀' },
  { id: 'naive-bayes', name: 'Naive Bayes', category: 'classification', icon: '🎲' },
  { id: 'svm', name: 'Support Vector Machine', category: 'classification', icon: '✂️' },
  { id: 'knn', name: 'K-Nearest Neighbors', category: 'classification', icon: '👥' },
  { id: 'decision-tree', name: 'Decision Tree', category: 'classification', icon: '🌳' },
  { id: 'lda', name: 'Linear Discriminant Analysis', category: 'classification', icon: '📐' },
  
  // Ensemble
  { id: 'random-forest', name: 'Random Forest', category: 'ensemble', icon: '🌲' },
  { id: 'gradient-boosting', name: 'Gradient Boosting', category: 'ensemble', icon: '🚀' },
  { id: 'xgboost', name: 'XGBoost', category: 'ensemble', icon: '⚡' },
  { id: 'lightgbm', name: 'LightGBM', category: 'ensemble', icon: '💡' },
  { id: 'catboost', name: 'CatBoost', category: 'ensemble', icon: '🐱' },
  { id: 'adaboost', name: 'AdaBoost', category: 'ensemble', icon: '📊' },
  { id: 'voting-stacking', name: 'Voting & Stacking', category: 'ensemble', icon: '🗳️' },
  
  // Clustering
  { id: 'kmeans', name: 'K-Means Clustering', category: 'clustering', icon: '🎯' },
  { id: 'hierarchical', name: 'Hierarchical Clustering', category: 'clustering', icon: '🔺' },
  { id: 'dbscan', name: 'DBSCAN', category: 'clustering', icon: '🔍' },
  { id: 'gmm', name: 'Gaussian Mixture Models', category: 'clustering', icon: '🔔' },
  
  // Dimensionality Reduction
  { id: 'pca', name: 'PCA', category: 'dimensionality-reduction', icon: '🎚️' },
  { id: 'tsne', name: 't-SNE', category: 'dimensionality-reduction', icon: '🗺️' },
  { id: 'umap', name: 'UMAP', category: 'dimensionality-reduction', icon: '🌐' },
  
  // Deep Learning
  { id: 'neural-network', name: 'Neural Network (MLP)', category: 'deep-learning', icon: '🧠' },
  { id: 'cnn', name: 'Convolutional Neural Network', category: 'deep-learning', icon: '🖼️' },
  { id: 'rnn', name: 'Recurrent Neural Network', category: 'deep-learning', icon: '🔄' },
  { id: 'lstm', name: 'LSTM', category: 'deep-learning', icon: '📚' },
  { id: 'gru', name: 'GRU', category: 'deep-learning', icon: '🔁' },
  { id: 'transformer', name: 'Transformer', category: 'deep-learning', icon: '⚡' },
  { id: 'autoencoder', name: 'Autoencoder', category: 'deep-learning', icon: '🔐' },
  
  // Computer Vision
  { id: 'resnet', name: 'ResNet', category: 'computer-vision', icon: '🏛️' },
  { id: 'yolo', name: 'YOLO (Object Detection)', category: 'computer-vision', icon: '🎯' },
  { id: 'unet', name: 'U-Net (Segmentation)', category: 'computer-vision', icon: '🧩' },
  { id: 'vit', name: 'Vision Transformer (ViT)', category: 'computer-vision', icon: '👁️' },
  
  // Time Series
  { id: 'arima', name: 'ARIMA', category: 'time-series', icon: '📉' },
  { id: 'sarima', name: 'SARIMA', category: 'time-series', icon: '🔄' },
  { id: 'prophet', name: 'Prophet', category: 'time-series', icon: '🔮' },
  { id: 'exponential-smoothing', name: 'Exponential Smoothing', category: 'time-series', icon: '📈' },
  
  // Generative Models
  { id: 'gan', name: 'GANs', category: 'generative', icon: '🎭' },
  { id: 'vae', name: 'Variational Autoencoder (VAE)', category: 'generative', icon: '🌀' },
  { id: 'diffusion', name: 'Diffusion Models', category: 'generative', icon: '🌫️' },
  
  // NLP
  { id: 'word2vec', name: 'Word2Vec', category: 'nlp', icon: '📝' },
  { id: 'bert', name: 'BERT', category: 'nlp', icon: '🤖' },
  { id: 'gpt', name: 'GPT Architecture', category: 'nlp', icon: '✨' },
]

export default function MLModelExplorer() {
  const { settings } = useContext(AppContext)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedModel, setSelectedModel] = useState(null)
  const [modelContent, setModelContent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  const filteredModels = selectedCategory === 'all' 
    ? mlModels 
    : mlModels.filter(m => m.category === selectedCategory)

  const loadModelContent = async (model) => {
    if (!hasAPIKeys()) {
      setSelectedModel(model)
      setError('NO_API_KEY')
      return
    }

    setSelectedModel(model)
    setLoading(true)
    setError(null)

    const systemPrompt = `You are an expert machine learning instructor. Provide comprehensive explanations of ML algorithms that are technically accurate and include mathematical foundations where relevant.

The student's level is: ${settings.level || 'intermediate'}

Adjust the depth of explanation accordingly:
- Beginner: Focus on intuition and simple examples
- Intermediate: Include math foundations and implementation details
- Advanced/Expert: Include full mathematical derivations and optimization techniques`

    const userMessage = `Explain the "${model.name}" algorithm in detail.

Return a JSON object with this exact structure:
{
  "name": "${model.name}",
  "overview": "A clear 2-3 sentence overview of what this algorithm does and when to use it",
  "howItWorks": "Detailed explanation of how the algorithm works step by step",
  "mathFoundation": "Mathematical foundation including key equations (use plain text like: y = wx + b, gradient = dL/dw). Leave empty for non-math-heavy algorithms.",
  "hyperparameters": [
    {
      "name": "Parameter name",
      "description": "What it does and how to tune it",
      "typical_values": "Common values or ranges"
    }
  ],
  "prosAndCons": {
    "pros": ["Advantage 1", "Advantage 2", "Advantage 3"],
    "cons": ["Disadvantage 1", "Disadvantage 2", "Disadvantage 3"]
  },
  "useCases": ["Use case 1", "Use case 2", "Use case 3"],
  "codeExample": {
    "description": "Brief description of what this code does",
    "code": "# Complete working Python code using sklearn or PyTorch\\nfrom sklearn.xxx import Model\\n\\n# Example implementation",
    "explanation": "Line-by-line explanation"
  },
  "relatedAlgorithms": ["Related algorithm 1", "Related algorithm 2"],
  "interviewTips": "Key points to remember for ML interviews about this algorithm"
}`

    try {
      const data = await getCachedContent(
        `ml_model_${model.id}_${settings.level}`,
        systemPrompt,
        userMessage,
        4096
      )
      setModelContent(data)
    } catch (err) {
      console.error('Error loading model content:', err)
      if (err.message === 'NO_API_KEY') {
        setError('NO_API_KEY')
      } else {
        setError(err.message || 'Failed to load content')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getCategoryColor = (categoryId) => {
    const colors = {
      regression: 'from-blue-500 to-blue-600',
      classification: 'from-green-500 to-green-600',
      clustering: 'from-purple-500 to-purple-600',
      ensemble: 'from-orange-500 to-orange-600',
      'deep-learning': 'from-pink-500 to-pink-600',
      nlp: 'from-cyan-500 to-cyan-600',
    }
    return colors[categoryId] || 'from-gray-500 to-gray-600'
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          ML Model Explorer
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Explore machine learning algorithms with AI-generated explanations, code examples, and interview tips.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            selectedCategory === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          All Models
        </button>
        {mlModelCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
              selectedCategory === category.id
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <span>{category.icon}</span>
            {category.name}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Model List */}
        <div className="lg:col-span-1">
          <div className="card p-4 sticky top-24">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">
              {selectedCategory === 'all' ? 'All Models' : mlModelCategories.find(c => c.id === selectedCategory)?.name}
              <span className="ml-2 text-sm text-gray-500">({filteredModels.length})</span>
            </h2>
            <div className="space-y-2 max-h-[calc(100vh-240px)] overflow-y-auto">
              {filteredModels.map((model) => (
                <button
                  key={model.id}
                  onClick={() => loadModelContent(model)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                    selectedModel?.id === model.id
                      ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                      : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border-2 border-transparent'
                  }`}
                >
                  <span className="text-2xl">{model.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${
                      selectedModel?.id === model.id
                        ? 'text-primary-700 dark:text-primary-300'
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {model.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {model.category.replace('-', ' ')}
                    </p>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${
                    selectedModel?.id === model.id
                      ? 'text-primary-500'
                      : 'text-gray-400'
                  }`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Model Content */}
        <div className="lg:col-span-2">
          {/* Loading State */}
          {loading && (
            <div className="card p-12 flex flex-col items-center justify-center">
              <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                Generating detailed explanation...
              </p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="card p-8 border-red-300 dark:border-red-800">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {error === 'NO_API_KEY' ? 'API Key Required' : 'Error'}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {error === 'NO_API_KEY'
                      ? 'Please configure your Groq API key in Settings.'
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

          {/* Content */}
          {modelContent && !loading && !error && (
            <div className="space-y-6">
              {/* Header */}
              <div className={`card p-6 bg-gradient-to-r ${getCategoryColor(selectedModel?.category)}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-5xl">{selectedModel?.icon}</span>
                    <div>
                      <h2 className="text-2xl font-bold text-white">
                        {modelContent.name}
                      </h2>
                      <p className="text-white/80 capitalize">
                        {selectedModel?.category.replace('-', ' ')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Overview */}
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-500" />
                  Overview
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {modelContent.overview}
                </p>
              </div>

              {/* How It Works */}
              <div className="card p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-500" />
                  How It Works
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                  {modelContent.howItWorks}
                </p>
              </div>

              {/* Math Foundation */}
              {modelContent.mathFoundation && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-500" />
                    Mathematical Foundation
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg font-mono text-sm">
                    <pre className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                      {modelContent.mathFoundation}
                    </pre>
                  </div>
                </div>
              )}

              {/* Hyperparameters */}
              {modelContent.hyperparameters && modelContent.hyperparameters.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Hyperparameters
                  </h3>
                  <div className="space-y-4">
                    {modelContent.hyperparameters.map((param, i) => (
                      <div key={i} className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <code className="font-semibold text-primary-600 dark:text-primary-400">
                            {param.name}
                          </code>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {param.typical_values}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {param.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pros and Cons */}
              {modelContent.prosAndCons && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="card p-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <h3 className="font-semibold text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Advantages
                    </h3>
                    <ul className="space-y-2">
                      {modelContent.prosAndCons.pros.map((pro, i) => (
                        <li key={i} className="flex items-start gap-2 text-green-700 dark:text-green-300">
                          <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="card p-6 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                    <h3 className="font-semibold text-red-800 dark:text-red-300 mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Disadvantages
                    </h3>
                    <ul className="space-y-2">
                      {modelContent.prosAndCons.cons.map((con, i) => (
                        <li key={i} className="flex items-start gap-2 text-red-700 dark:text-red-300">
                          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Use Cases */}
              {modelContent.useCases && modelContent.useCases.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    📋 Use Cases
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {modelContent.useCases.map((useCase, i) => (
                      <span
                        key={i}
                        className="px-3 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-lg text-sm"
                      >
                        {useCase}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Code Example */}
              {modelContent.codeExample && (
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <Code className="w-5 h-5 text-green-500" />
                      Code Example
                    </h3>
                    <button
                      onClick={() => handleCopyCode(modelContent.codeExample.code)}
                      className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {modelContent.codeExample.description}
                  </p>
                  <pre className="code-block text-sm overflow-x-auto mb-4">
                    <code>{modelContent.codeExample.code}</code>
                  </pre>
                  {modelContent.codeExample.explanation && (
                    <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                        Explanation
                      </h4>
                      <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-line">
                        {modelContent.codeExample.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Interview Tips */}
              {modelContent.interviewTips && (
                <div className="card p-6 bg-gradient-to-r from-accent-50 to-primary-50 dark:from-accent-900/20 dark:to-primary-900/20 border-accent-200 dark:border-accent-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    🎯 Interview Tips
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {modelContent.interviewTips}
                  </p>
                </div>
              )}

              {/* Related Algorithms */}
              {modelContent.relatedAlgorithms && modelContent.relatedAlgorithms.length > 0 && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    Related Algorithms
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {modelContent.relatedAlgorithms.map((algo, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300"
                      >
                        {algo}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedModel && (
            <ResourcesPanel modelId={selectedModel.id} title={`Learn ${selectedModel.name} from the best sources`} />
          )}

          {/* Empty State */}
          {!selectedModel && !loading && (
            <div className="card p-12 text-center">
              <Brain className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Select a Model to Explore
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Click on any model from the list to see detailed explanations, code examples, and more.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
