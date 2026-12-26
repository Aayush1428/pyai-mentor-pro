import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ACCEPTED_FILES, addFile, addLesson, deleteDocument, formatSource, getDocuments, getSavedLessons, searchNotes } from '../rag'
import {
  AlertCircle,
  BookOpen,
  FileText,
  Image,
  Loader2,
  MessageSquare,
  NotebookText,
  Presentation,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'

const getIcon = (document) => {
  if (document.type === 'lesson') return BookOpen
  if (/\.pptx$/i.test(document.name)) return Presentation
  if (/\.(png|jpe?g|webp|bmp)$/i.test(document.name)) return Image
  return FileText
}

export default function MyNotes() {
  const [documents, setDocuments] = useState([])
  const [lessons, setLessons] = useState([])
  const [progress, setProgress] = useState(null)
  const [errors, setErrors] = useState([])
  const [dragging, setDragging] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [searching, setSearching] = useState(false)
  const fileInputRef = useRef(null)

  const reportError = (name, error) => {
    console.error(error)
    setErrors((prev) => [...prev, { name, message: error.message }])
  }

  const refresh = useCallback(async () => {
    try {
      const saved = await getDocuments()
      setDocuments(saved)
      const added = new Set(saved.map((document) => document.id))
      setLessons(getSavedLessons().filter((lesson) => !added.has(lesson.id)))
    } catch (error) {
      reportError('My Notes', error)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addAll = async (items, add) => {
    if (progress || !items.length) return
    setErrors([])
    setResults(null)
    for (const item of items) {
      setProgress({ name: item.name, step: 'Starting' })
      try {
        await add(item, (step) => setProgress({ name: item.name, step }))
      } catch (error) {
        reportError(item.name, error)
      }
      await refresh()
    }
    setProgress(null)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    addAll([...event.dataTransfer.files], addFile)
  }

  const handleDelete = async (document) => {
    try {
      await deleteDocument(document.id)
      setResults(null)
    } catch (error) {
      reportError(document.name, error)
    }
    await refresh()
  }

  const handleSearch = async (event) => {
    event.preventDefault()
    if (!query.trim() || searching) return
    setSearching(true)
    setErrors([])
    try {
      setResults(await searchNotes(query.trim()))
    } catch (error) {
      reportError('Search', error)
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <NotebookText className="w-8 h-8 text-primary-500" />
          My Notes
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Add your study material, then ask the AI Tutor about it and get answers with sources.
        </p>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`card p-8 text-center border-2 border-dashed transition-colors ${
          dragging ? 'border-primary-500' : 'border-gray-300 dark:border-gray-600'
        }`}
      >
        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-900 dark:text-white font-medium mb-1">Drop files here</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          PDF, PowerPoint (.pptx), images, text or Markdown, up to 30 MB each
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_FILES}
          aria-label="Choose files"
          className="hidden"
          onChange={(event) => {
            addAll([...event.target.files], addFile)
            event.target.value = ''
          }}
        />
        <button onClick={() => fileInputRef.current?.click()} disabled={!!progress} className="btn-primary disabled:opacity-50">
          Choose files
        </button>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
          Files are read and stored in this browser only. When you ask a question, the matching passages are sent to Groq.
        </p>
      </div>

      {progress && (
        <div role="status" className="card p-4 flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-primary-500 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{progress.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{progress.step}</p>
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <div role="alert" className="card p-4 border-red-300 dark:border-red-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <ul className="flex-1 min-w-0 space-y-1 text-sm text-gray-700 dark:text-gray-300">
            {errors.map((error, i) => (
              <li key={i} className="break-words">
                <span className="font-medium">{error.name}:</span> {error.message}
              </li>
            ))}
          </ul>
          <button onClick={() => setErrors([])} aria-label="Dismiss" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {lessons.length > 0 && (
        <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            You have {lessons.length} saved {lessons.length === 1 ? 'lesson' : 'lessons'} from the Concept Library that you can search too.
          </p>
          <button onClick={() => addAll(lessons, addLesson)} disabled={!!progress} className="btn-secondary disabled:opacity-50">
            Add saved lessons
          </button>
        </div>
      )}

      {documents.length > 0 && (
        <>
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your material</h2>
              <Link to="/ai-tutor" className="btn-primary flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Ask the AI Tutor
              </Link>
            </div>
            <ul className="space-y-2">
              {documents.map((document) => {
                const Icon = getIcon(document)
                return (
                  <li key={document.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                    <Icon className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white break-words">{document.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {document.chunkCount} {document.chunkCount === 1 ? 'passage' : 'passages'}, added{' '}
                        {new Date(document.addedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(document)}
                      disabled={!!progress}
                      aria-label={`Delete ${document.name}`}
                      className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Search your notes</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">See which passages match a question. No API key needed.</p>
            <form onSubmit={handleSearch} className="flex gap-3">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search your notes"
                placeholder="How do I prevent overfitting?"
                className="input flex-1 min-w-0"
              />
              <button type="submit" disabled={searching || !query.trim()} aria-label="Search" className="btn-secondary disabled:opacity-50">
                {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              </button>
            </form>
            {results && (
              <div className="mt-4 space-y-2">
                {results.length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">Nothing in your notes matches that.</p>
                )}
                {results.map((result, i) => (
                  <div key={i} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900">
                    <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-1 break-words">{formatSource(result)}</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">{result.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
