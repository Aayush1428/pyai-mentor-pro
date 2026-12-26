import { getTopicResources, getDsaResources, getModelResources } from '../data/resources'
import { BookOpen, ExternalLink, FlaskConical, PlayCircle, Target } from 'lucide-react'

const groups = [
  { id: 'read', name: 'Read', hint: 'Explanations with examples', icon: BookOpen, color: 'text-primary-500' },
  { id: 'watch', name: 'Watch', hint: 'Video lessons', icon: PlayCircle, color: 'text-red-500' },
  { id: 'visualize', name: 'Visualize & experiment', hint: 'See it happen step by step', icon: FlaskConical, color: 'text-accent-500' },
  { id: 'practice', name: 'Practice', hint: 'Start easy, then move up', icon: Target, color: 'text-green-500' },
]

const platforms = {
  'geeksforgeeks.org': 'GeeksforGeeks',
  'w3schools.com': 'W3Schools',
  'realpython.com': 'Real Python',
  'docs.python.org': 'Python Docs',
  'leetcode.com': 'LeetCode',
  'hackerrank.com': 'HackerRank',
  'codeforces.com': 'Codeforces',
  'codechef.com': 'CodeChef',
  'cses.fi': 'CSES',
  'visualgo.net': 'VisuAlgo',
  'cs.usfca.edu': 'USF Visualizations',
  'pythontutor.com': 'Python Tutor',
  'cp-algorithms.com': 'CP-Algorithms',
  'kaggle.com': 'Kaggle',
  'scikit-learn.org': 'scikit-learn',
  'developers.google.com': 'Google',
  'khanacademy.org': 'Khan Academy',
  'mathsisfun.com': 'Math is Fun',
  'deeplearning.ai': 'DeepLearning.AI',
  'deep-ml.com': 'Deep-ML',
  'mlu-explain.github.io': 'MLU-Explain',
  'docs.pytorch.org': 'PyTorch',
  'tensorflow.org': 'TensorFlow',
  'd2l.ai': 'Dive into Deep Learning',
  'pynative.com': 'PYnative',
  'w3resource.com': 'w3resource',
  'github.com': 'GitHub',
  'arxiv.org': 'arXiv',
  'ibm.com': 'IBM',
  'datalemur.com': 'DataLemur',
}

const getPlatform = (url) => {
  const host = new URL(url).hostname.replace(/^www\./, '')
  return platforms[host] || host
}

const levelColors = {
  Easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

const badge = 'text-xs px-2 py-0.5 rounded whitespace-nowrap'
const neutralBadge = 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'

function ResourceLink({ item }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group"
    >
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-medium text-gray-900 dark:text-white break-words group-hover:text-primary-600 dark:group-hover:text-primary-400">
          {item.title}
        </span>
        <span className="flex flex-wrap items-center gap-2 mt-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {item.channel || getPlatform(item.url)}
          </span>
          {item.level && (
            <span className={`${badge} ${levelColors[item.level] || neutralBadge}`}>{item.level}</span>
          )}
          {item.lang && <span className={`${badge} ${neutralBadge}`}>{item.lang}</span>}
          {item.length && <span className="text-xs text-gray-500 dark:text-gray-400">{item.length}</span>}
        </span>
      </span>
      <ExternalLink className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
    </a>
  )
}

export default function TopicResources({ topicId, dsaCategoryId, modelId }) {
  const resources = dsaCategoryId
    ? getDsaResources(dsaCategoryId)
    : modelId
      ? getModelResources(modelId)
      : getTopicResources(topicId)

  if (!resources) return null

  return (
    <div className="space-y-6">
      {groups.filter((group) => resources[group.id]?.length).map((group) => {
        const Icon = group.icon
        return (
          <section key={group.id}>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex flex-wrap items-center gap-2">
              <Icon className={`w-5 h-5 ${group.color}`} />
              {group.name}
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400">{group.hint}</span>
            </h3>
            <div className="grid md:grid-cols-2 gap-2">
              {resources[group.id].map((item) => (
                <ResourceLink key={item.url} item={item} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
