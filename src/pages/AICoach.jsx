import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useFirestore } from '../hooks/useFirestore'
import './AICoach.css'

// In dev mode, Vite proxy handles /api routes. In production, use configured URL.
const API_URL = import.meta.env.VITE_API_URL || ''

async function sendToClaudeAPI(messages, userName) {
  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, userName })
    })

    const data = await response.json()

    if (data.fallback) {
      return { content: null, useFallback: true }
    }

    if (!response.ok) {
      return { content: data.error || 'Something went wrong', useFallback: false }
    }

    return { content: data.content, useFallback: false }
  } catch {
    return { content: null, useFallback: true }
  }
}

function generateFallbackResponse(input, name) {
  const lower = input.toLowerCase()
  const firstName = name?.split(' ')[0] || 'there'

  if (lower.includes('goal') || lower.includes('smart')) {
    return "Great question about goal setting! When creating SMART goals for leadership development, start with your assessment results. What specific area from your Predictive Index or EQ-i 2.0 results would you like to focus on? I can help you break it down into Specific, Measurable, Achievable, Relevant, and Time-bound components."
  }
  if (lower.includes('capstone') || lower.includes('presentation')) {
    return "Your capstone project is a great opportunity to showcase your leadership growth. I'd recommend structuring it around: 1) Your initial assessment insights, 2) The goals you set, 3) Actions you took, 4) Evidence of growth, and 5) Reflections on your journey. Would you like help with any specific section?"
  }
  if (lower.includes('assessment') || lower.includes('predictive index') || lower.includes('eq-i') || lower.includes('echospan') || lower.includes('360')) {
    return "Assessments like the Predictive Index, EQ-i 2.0, and Echospan 360 provide valuable insights into your leadership style. Upload your results in the Assessments section so I can reference them when coaching you. What specific insights from your assessments would you like to explore?"
  }
  if (lower.includes('feedback') || lower.includes('difficult conversation')) {
    return "Handling feedback and difficult conversations is a core leadership skill. Consider using the SBI model (Situation-Behavior-Impact) to structure your feedback. What specific situation are you navigating? I can help you prepare."
  }
  if (lower.includes('team') || lower.includes('delegation')) {
    return "Effective delegation and team building require trust and clear communication. Start by identifying tasks that align with your team members' strengths. What's your current challenge with your team?"
  }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return `Hello ${firstName}! I'm your AI leadership coach. I can help you with setting growth goals, preparing your capstone, thinking through leadership challenges, or reflecting on your experiences. What would you like to work on today?`
  }
  return "That's a thoughtful question. As your leadership coach, I'd encourage you to connect this to your assessment insights and growth goals. Could you tell me more about the specific leadership challenge you're facing? I can provide more targeted guidance when I understand the context better."
}

export default function AICoach() {
  const { profile } = useAuth()
  const { data: messages, add } = useFirestore('chat')
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [apiAvailable, setApiAvailable] = useState(null)
  const messagesEndRef = useRef(null)

  const sortedMessages = [...messages].sort((a, b) =>
    new Date(a.timestamp || a.createdAt) - new Date(b.timestamp || b.createdAt)
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [sortedMessages.length, isTyping])

  // Check API availability on mount
  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then(r => r.json())
      .then(data => setApiAvailable(data.hasApiKey))
      .catch(() => setApiAvailable(false))
  }, [])

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || isTyping) return

    const userMessage = input.trim()
    setInput('')

    await add({
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    })

    setIsTyping(true)

    // Build conversation history for context
    const conversationHistory = [
      ...sortedMessages.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: userMessage }
    ]

    // Try Claude API first, fall back to placeholder responses
    const result = await sendToClaudeAPI(conversationHistory, profile?.name)

    let responseText
    if (result.useFallback || !result.content) {
      responseText = generateFallbackResponse(userMessage, profile?.name)
    } else {
      responseText = result.content
    }

    await add({
      role: 'assistant',
      content: responseText,
      timestamp: new Date().toISOString()
    })

    setIsTyping(false)
  }

  return (
    <div className="coach-page">
      <div className="coach-header">
        <div className="coach-header-icon">
          <Bot size={24} />
        </div>
        <div>
          <h1>AI Leadership Coach</h1>
          <p>Ask questions about your goals, capstone, or leadership challenges</p>
        </div>
        {apiAvailable === false && (
          <span className="coach-mode-badge">Preview Mode</span>
        )}
        {apiAvailable === true && (
          <span className="coach-mode-badge coach-mode-live">Claude AI</span>
        )}
      </div>

      <div className="chat-container">
        <div className="chat-messages">
          {sortedMessages.length === 0 && (
            <div className="chat-welcome">
              <Bot size={40} />
              <h2>Welcome to your AI Coach</h2>
              <p>I'm here to help you on your leadership journey. You can ask me about:</p>
              <div className="chat-suggestions">
                <button onClick={() => setInput('Help me create a SMART goal based on my assessments')}>
                  Create a SMART goal
                </button>
                <button onClick={() => setInput('How should I structure my capstone presentation?')}>
                  Structure my capstone
                </button>
                <button onClick={() => setInput('How do I handle a difficult conversation with my team?')}>
                  Navigate tough conversations
                </button>
                <button onClick={() => setInput('Help me reflect on my leadership growth this week')}>
                  Reflect on my growth
                </button>
              </div>
            </div>
          )}

          {sortedMessages.map((msg) => (
            <div key={msg.id} className={`chat-message ${msg.role}`}>
              <div className="chat-avatar">
                {msg.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
              </div>
              <div className="chat-bubble">
                {msg.content.split('\n').map((p, i) => p ? <p key={i}>{p}</p> : <br key={i} />)}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="chat-message assistant">
              <div className="chat-avatar"><Bot size={18} /></div>
              <div className="chat-bubble typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-area" onSubmit={handleSend}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI coach anything..."
            disabled={isTyping}
          />
          <button type="submit" className="chat-send" disabled={!input.trim() || isTyping}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  )
}
