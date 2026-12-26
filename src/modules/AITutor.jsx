import { useState, useContext, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { callAIRaw, hasAPIKeys, getConfiguredProvider } from '../utils/ai'
import { buildNotesPrompt, formatSource, hasNotes, readCitations, searchNotes } from '../rag'
import {
  Send,
  Bot,
  User,
  Trash2,
  Loader2,
  AlertCircle,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  NotebookText,
} from 'lucide-react'

// Sample conversation starters
const conversationStarters = [
  "Explain how gradient descent works in machine learning",
  "What's the difference between supervised and unsupervised learning?",
  "How do I implement a binary search tree in Python?",
  "Explain the attention mechanism in transformers",
  "What is RAG and how does it work?",
  "How do I handle overfitting in neural networks?",
  "Explain the bias-variance tradeoff",
  "What are Python decorators and when should I use them?",
]

const NOT_IN_NOTES =
  "I couldn't find anything about this in your notes. Try different words, add more notes, or turn off \"Use my notes\" to ask me directly."

const answerFromNotes = async (question, level) => {
  const sources = await searchNotes(question)
  if (!sources.length) return { content: NOT_IN_NOTES }
  const { system, user } = buildNotesPrompt(question, sources, level)
  const answer = readCitations(await callAIRaw(system, user, 2048), sources)
  return { content: answer.text, sources: answer.sources }
}

export default function AITutor() {
  const { settings, updateSettings } = useContext(AppContext)
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('pyai_tutor_messages')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copiedId, setCopiedId] = useState(null)
  const [notesReady, setNotesReady] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem('pyai_tutor_messages', JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    hasNotes().then(setNotesReady).catch(() => setNotesReady(false))
  }, [])

  const useNotes = settings.useNotes && notesReady

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || loading) return

    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setError(null)

    const systemPrompt = `You are PyAI Mentor, an expert AI tutor specializing in Python, Data Structures & Algorithms, Machine Learning, Deep Learning, and AI/Generative AI concepts.

Current student level: ${settings.level || 'intermediate'}
Focus track: ${settings.track || 'all'}

Guidelines:
1. Provide clear, technically accurate explanations
2. Use Python code examples when relevant
3. Include mathematical foundations where appropriate
4. Adjust complexity based on student level
5. Be encouraging and supportive
6. If asked about code, provide working examples
7. Format code with markdown code blocks using \`\`\`python
8. Use bullet points and headers for organization
9. If you don't know something, say so honestly

Remember: You're helping someone become an expert in AI/ML and Python development.`

    try {
      const answer = useNotes
        ? await answerFromNotes(messageText.trim(), settings.level)
        : { content: await callAIRaw(systemPrompt, messageText.trim(), 2048) }

      const assistantMessage = {
        id: Date.now(),
        role: 'assistant',
        ...answer,
        timestamp: new Date().toISOString(),
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (err) {
      console.error('AI Tutor error:', err)
      setError(err.message || 'Failed to get response')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const clearChat = () => {
    setMessages([])
    localStorage.removeItem('pyai_tutor_messages')
  }

  const copyMessage = (id, content) => {
    navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const regenerateResponse = async () => {
    if (messages.length < 2) return
    
    // Find the last user message
    const lastUserMessageIndex = messages.map(m => m.role).lastIndexOf('user')
    if (lastUserMessageIndex === -1) return

    const lastUserMessage = messages[lastUserMessageIndex]
    
    // Remove the last assistant message if it exists
    setMessages(prev => {
      const newMessages = [...prev]
      if (newMessages[newMessages.length - 1]?.role === 'assistant') {
        newMessages.pop()
      }
      return newMessages
    })

    // Re-send the last user message
    await handleSend(lastUserMessage.content)
  }

  // Format message content with code blocks
  const formatContent = (content) => {
    const parts = content.split(/(```[\s\S]*?```)/g)
    
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w+)?\n?([\s\S]*?)```/)
        if (match) {
          const language = match[1] || 'python'
          const code = match[2].trim()
          return (
            <div key={i} className="my-4">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-800 rounded-t-lg border-b border-gray-700">
                <span className="text-xs text-gray-400 uppercase">{language}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(code)
                    setCopiedId(`code-${i}`)
                    setTimeout(() => setCopiedId(null), 2000)
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  {copiedId === `code-${i}` ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <pre className="code-block rounded-t-none text-sm overflow-x-auto">
                <code>{code}</code>
              </pre>
            </div>
          )
        }
      }

      // Format inline code
      const withInlineCode = part.split(/(`[^`]+`)/g).map((segment, j) => {
        if (segment.startsWith('`') && segment.endsWith('`')) {
          return (
            <code key={j} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-primary-600 dark:text-primary-400 text-sm">
              {segment.slice(1, -1)}
            </code>
          )
        }
        return segment
      })

      return <span key={i}>{withInlineCode}</span>
    })
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-accent-500" />
            AI Tutor
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Ask any question about Python, AI, ML, or Data Science
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {getConfiguredProvider()}
          </span>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="btn-secondary flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error === 'NO_API_KEY' && (
        <div className="card p-4 border-yellow-300 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-800 dark:text-yellow-200 font-medium">
                API Key Required
              </p>
              <p className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
                Configure your Groq API key to start chatting with the AI tutor.
              </p>
              <Link to="/settings" className="inline-block mt-2 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                Go to Settings →
              </Link>
            </div>
          </div>
        </div>
      )}

      {error && error !== 'NO_API_KEY' && (
        <div role="alert" className="card p-4 border-red-300 dark:border-red-800 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 dark:text-gray-300">{error}</p>
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 card overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center mb-6">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Hi! I'm your AI Learning Assistant
              </h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
                Ask me anything about Python, Data Structures, Machine Learning, Deep Learning, or AI concepts. I'm here to help you learn!
              </p>
              
              {/* Conversation Starters */}
              <div className="w-full max-w-2xl">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Try asking:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {conversationStarters.map((starter, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(starter)}
                      disabled={loading || !hasAPIKeys()}
                      className="text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user'
                      ? 'bg-primary-100 dark:bg-primary-900/50'
                      : 'bg-gradient-to-br from-accent-500 to-primary-500'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    ) : (
                      <Bot className="w-5 h-5 text-white" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-primary-600 text-white rounded-tr-sm'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-sm'
                    }`}>
                      <div className={`whitespace-pre-wrap ${message.role === 'user' ? 'text-left' : ''}`}>
                        {message.role === 'assistant' 
                          ? formatContent(message.content)
                          : message.content
                        }
                      </div>
                    </div>

                    {message.sources?.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">From your notes</p>
                        {message.sources.map((source) => (
                          <details key={source.number} className="text-xs rounded-lg bg-gray-50 dark:bg-gray-900 px-3 py-2">
                            <summary className="cursor-pointer text-primary-600 dark:text-primary-400 break-words">
                              [{source.number}] {formatSource(source)}
                            </summary>
                            <p className="mt-2 whitespace-pre-wrap text-gray-600 dark:text-gray-300">{source.text}</p>
                          </details>
                        ))}
                      </div>
                    )}

                    {/* Message Actions */}
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => copyMessage(message.id, message.content)}
                          className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 flex items-center gap-1"
                        >
                          {copiedId === message.id ? (
                            <>
                              <Check className="w-3 h-3 text-green-500" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading indicator */}
              {loading && (
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
                      <span className="text-gray-600 dark:text-gray-400">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Regenerate Button */}
        {messages.length >= 2 && messages[messages.length - 1]?.role === 'assistant' && !loading && (
          <div className="px-6 py-2 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={regenerateResponse}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <RefreshCw className="w-4 h-4" />
              Regenerate response
            </button>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about Python, AI, ML..."
              className="input resize-none h-12 py-3"
              rows={1}
              disabled={loading}
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="btn-primary px-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Press Enter to send, Shift+Enter for new line
            </p>
            {notesReady ? (
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useNotes}
                  onChange={(e) => updateSettings({ useNotes: e.target.checked })}
                  className="w-4 h-4 accent-primary-600"
                />
                Use my notes
              </label>
            ) : (
              <Link to="/notes" className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                <NotebookText className="w-4 h-4" />
                Add notes to get answers from them
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
