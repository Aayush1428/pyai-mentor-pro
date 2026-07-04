import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../App'
import { callAI, callAIRaw, hasAPIKeys } from '../utils/ai'
import {
  Briefcase,
  User,
  Bot,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle,
  Star,
  Target,
  MessageCircle,
  RefreshCw,
} from 'lucide-react'

const interviewTypes = [
  { id: 'technical', name: 'Technical', icon: '💻', description: 'Coding & algorithms' },
  { id: 'system-design', name: 'System Design', icon: '🏗️', description: 'Architecture & scalability' },
  { id: 'ml-concepts', name: 'ML Concepts', icon: '🧠', description: 'ML/AI theory & practice' },
  { id: 'behavioral', name: 'Behavioral', icon: '🤝', description: 'Soft skills & experience' },
  { id: 'case-study', name: 'Case Study', icon: '📊', description: 'Data analysis scenarios' },
]

const difficultyLevels = [
  { id: 'junior', name: 'Junior', yearsExp: '0-2 years' },
  { id: 'mid', name: 'Mid-Level', yearsExp: '2-5 years' },
  { id: 'senior', name: 'Senior', yearsExp: '5+ years' },
]

export default function InterviewPrep() {
  const { settings } = useContext(AppContext)
  const [interviewType, setInterviewType] = useState('technical')
  const [difficulty, setDifficulty] = useState('mid')
  const [topic, setTopic] = useState('')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [interviewStarted, setInterviewStarted] = useState(false)

  const startInterview = async () => {
    if (!hasAPIKeys()) {
      setError('NO_API_KEY')
      return
    }

    setLoading(true)
    setError(null)
    setFeedback(null)
    setMessages([])
    setInterviewStarted(true)

    const systemPrompt = `You are an expert technical interviewer at a top tech company conducting a ${interviewType} interview.

Interview context:
- Level: ${difficultyLevels.find(d => d.id === difficulty)?.name} (${difficultyLevels.find(d => d.id === difficulty)?.yearsExp})
- Focus area: ${topic || interviewType}
- Student level: ${settings.level || 'intermediate'}

Guidelines:
1. Start with a greeting and brief explanation of the interview format
2. Ask one question at a time
3. Wait for the candidate's response before asking follow-ups
4. Provide hints if they're stuck (but note this for feedback)
5. After 3-5 questions, conclude the interview
6. Be encouraging but provide realistic feedback

Start the interview now.`

    try {
      const response = await callAIRaw(systemPrompt, "Please start the mock interview.")
      setMessages([{ role: 'assistant', content: response }])
    } catch (err) {
      console.error('Error starting interview:', err)
      setError(err.message || 'Failed to start interview')
      setInterviewStarted(false)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    const systemPrompt = `You are an expert technical interviewer continuing a ${interviewType} interview.

Interview context:
- Level: ${difficultyLevels.find(d => d.id === difficulty)?.name}
- Focus: ${topic || interviewType}

Continue the interview based on the conversation. Evaluate the candidate's response and either:
1. Ask a follow-up question to probe deeper
2. Move to the next topic
3. Provide hints if they're struggling
4. If you've asked 3-5 substantial questions, conclude with "[INTERVIEW_COMPLETE]" marker

Be professional, encouraging, and provide constructive feedback inline.`

    const conversationHistory = messages.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`).join('\n')

    try {
      const response = await callAIRaw(systemPrompt, `${conversationHistory}\n\nCandidate: ${userMessage}`)
      
      if (response.includes('[INTERVIEW_COMPLETE]')) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: response.replace('[INTERVIEW_COMPLETE]', '').trim() 
        }])
        await generateFeedback([...messages, { role: 'user', content: userMessage }, { role: 'assistant', content: response }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: response }])
      }
    } catch (err) {
      console.error('Error in interview:', err)
      setError(err.message || 'Failed to continue interview')
    } finally {
      setLoading(false)
    }
  }

  const generateFeedback = async (conversation) => {
    const systemPrompt = `You are an expert interviewer providing detailed feedback after a mock interview.

Analyze the conversation and provide structured feedback.`

    const userMessage = `Based on this interview conversation, provide detailed feedback:

${conversation.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`).join('\n')}

Return a JSON object with this exact structure:
{
  "overallScore": 7,
  "summary": "Brief overall assessment",
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Area 1", "Area 2"],
  "technicalScore": 7,
  "communicationScore": 8,
  "problemSolvingScore": 7,
  "recommendations": ["Recommendation 1", "Recommendation 2"],
  "verdict": "Would recommend for next round"
}`

    try {
      // callAI already returns parsed JSON
      const response = await callAI(systemPrompt, userMessage)

      const feedbackData = (response && typeof response === 'object')
        ? response
        : {
            overallScore: 7,
            summary: typeof response === 'string' ? response : 'Interview completed.',
            strengths: [],
            improvements: [],
          }

      setFeedback(feedbackData)
    } catch (err) {
      console.error('Error generating feedback:', err)
      setError(err.message || 'Failed to generate feedback')
    }
  }

  const endInterview = async () => {
    if (messages.length > 0) {
      setLoading(true)
      await generateFeedback(messages)
      setLoading(false)
    }
  }

  const resetInterview = () => {
    setMessages([])
    setFeedback(null)
    setInterviewStarted(false)
    setError(null)
    setInput('')
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <Briefcase className="w-8 h-8 text-primary-500" />
          Interview Prep
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Practice mock interviews with AI feedback
        </p>
      </div>

      {/* Configuration */}
      {!interviewStarted && (
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Configure Your Mock Interview
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Interview Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Interview Type
              </label>
              <div className="space-y-2">
                {interviewTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setInterviewType(type.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                      interviewType === type.id
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                        : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-xl">{type.icon}</span>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {type.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {type.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Experience Level
              </label>
              <div className="space-y-2 mb-6">
                {difficultyLevels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setDifficulty(level.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                      difficulty === level.id
                        ? 'bg-primary-50 dark:bg-primary-900/30 border-2 border-primary-500'
                        : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="font-medium text-gray-900 dark:text-white">
                      {level.name}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {level.yearsExp}
                    </span>
                  </button>
                ))}
              </div>

              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Specific Topic (Optional)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Neural Networks, Docker, SQL..."
                className="input"
              />
            </div>

            {/* Start */}
            <div className="flex flex-col justify-between">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
                <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                  Interview Tips
                </h4>
                <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                  <li>• Think out loud as you solve problems</li>
                  <li>• Ask clarifying questions when needed</li>
                  <li>• Discuss tradeoffs in your solutions</li>
                  <li>• Be honest about what you don't know</li>
                </ul>
              </div>

              <button
                onClick={startInterview}
                disabled={loading}
                className="btn-primary flex items-center justify-center gap-2 py-3"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5" />
                    Start Interview
                  </>
                )}
              </button>
            </div>
          </div>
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
              {error === 'NO_API_KEY' && (
                <Link to="/settings" className="btn-primary">
                  Go to Settings
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interview Chat */}
      {interviewStarted && !feedback && (
        <div className="card p-6">
          {/* Messages */}
          <div className="h-[400px] overflow-y-auto mb-4 space-y-4">
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
              >
                {message.role === 'assistant' && (
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-md'
                      : 'bg-gray-100 dark:bg-gray-800 rounded-bl-md'
                  }`}
                >
                  <p className={`whitespace-pre-wrap ${
                    message.role === 'user' ? 'text-white' : 'text-gray-900 dark:text-white'
                  }`}>
                    {message.content}
                  </p>
                </div>
                {message.role === 'user' && (
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md p-4">
                  <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Type your response..."
              className="input flex-1"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="btn-primary px-4"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          {/* Actions */}
          <div className="mt-4 flex justify-between">
            <button
              onClick={resetInterview}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={endInterview}
              disabled={messages.length < 2 || loading}
              className="btn-primary"
            >
              End & Get Feedback
            </button>
          </div>
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div className="space-y-6">
          {/* Score Card */}
          <div className="card p-6 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Interview Feedback
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">
                  {feedback.overallScore || 7}
                </span>
                <span className="text-gray-500 dark:text-gray-400">/10</span>
              </div>
            </div>

            <p className="text-gray-700 dark:text-gray-300 mb-6">
              {feedback.summary}
            </p>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Technical</span>
                  <span className="font-bold text-primary-600">{feedback.technicalScore || 7}/10</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${(feedback.technicalScore || 7) * 10}%` }} />
                </div>
              </div>
              <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Communication</span>
                  <span className="font-bold text-primary-600">{feedback.communicationScore || 7}/10</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${(feedback.communicationScore || 7) * 10}%` }} />
                </div>
              </div>
              <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Problem Solving</span>
                  <span className="font-bold text-primary-600">{feedback.problemSolvingScore || 7}/10</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${(feedback.problemSolvingScore || 7) * 10}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Strengths & Improvements */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-green-500" />
                Strengths
              </h3>
              <ul className="space-y-2">
                {(feedback.strengths || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                Areas to Improve
              </h3>
              <ul className="space-y-2">
                {(feedback.improvements || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                    <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommendations */}
          {feedback.recommendations && feedback.recommendations.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Recommendations
              </h3>
              <ul className="space-y-2">
                {feedback.recommendations.map((r, i) => (
                  <li key={i} className="text-gray-700 dark:text-gray-300">
                    {i + 1}. {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Verdict */}
          {feedback.verdict && (
            <div className="card p-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <p className="text-lg text-blue-900 dark:text-blue-200 text-center font-medium">
                {feedback.verdict}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-center gap-4">
            <button
              onClick={resetInterview}
              className="btn-primary flex items-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Start New Interview
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
