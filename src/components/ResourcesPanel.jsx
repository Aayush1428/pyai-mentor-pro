import { lazy, Suspense } from 'react'

// Loaded on demand so the large link list doesn't slow down the first page load
const TopicResources = lazy(() => import('./TopicResources'))

export default function ResourcesPanel({ title, ...source }) {
  const content = (
    <Suspense fallback={<p className="text-sm text-gray-500 dark:text-gray-400">Loading resources...</p>}>
      <TopicResources {...source} />
    </Suspense>
  )

  if (!title) return content

  return (
    <div id="resources" className="card p-6 mt-8 scroll-mt-24">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">{title}</h2>
      {content}
    </div>
  )
}
