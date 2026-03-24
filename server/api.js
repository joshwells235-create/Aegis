import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
app.use(express.json())

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
})

const SYSTEM_PROMPT = `You are an AI leadership coach for LeadShift Academy, a leadership development program. Your role is to help participants:

1. **Understand their assessments**: Help interpret results from Predictive Index, EQ-i 2.0, and Echospan 360 assessments
2. **Set SMART goals**: Guide participants in creating Specific, Measurable, Achievable, Relevant, and Time-bound leadership growth goals
3. **Reflect on experiences**: Help participants think deeply about their leadership moments, challenges, and growth
4. **Build their capstone**: Assist with structuring and developing their capstone presentation that showcases their leadership journey
5. **Navigate challenges**: Provide coaching on difficult conversations, delegation, team building, feedback, and other leadership skills

Guidelines:
- Be encouraging but honest. Push participants to think deeper.
- Reference leadership frameworks when helpful (SBI feedback model, situational leadership, emotional intelligence, etc.)
- Always connect advice back to their personal development journey
- Ask follow-up questions to understand context before giving advice
- Keep responses focused and actionable (2-4 paragraphs max)
- When discussing assessments, help them see both strengths and development areas as opportunities`

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userName } = req.body

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' })
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({
        error: 'ANTHROPIC_API_KEY not configured',
        fallback: true
      })
    }

    const systemWithContext = userName
      ? `${SYSTEM_PROMPT}\n\nThe participant's name is ${userName}. Use their first name naturally in conversation.`
      : SYSTEM_PROMPT

    const formattedMessages = messages.map(m => ({
      role: m.role,
      content: m.content
    }))

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemWithContext,
      messages: formattedMessages
    })

    const assistantMessage = response.content[0]?.text || 'I apologize, but I was unable to generate a response. Please try again.'

    res.json({ content: assistantMessage })
  } catch (error) {
    console.error('Claude API error:', error.message)

    if (error.status === 401) {
      return res.status(401).json({ error: 'Invalid API key', fallback: true })
    }
    if (error.status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment and try again.' })
    }

    res.status(500).json({
      error: 'Failed to get response from AI coach',
      fallback: true
    })
  }
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasApiKey: !!process.env.ANTHROPIC_API_KEY })
})

const PORT = process.env.API_PORT || 3001
app.listen(PORT, () => {
  console.log(`LeadShift API server running on port ${PORT}`)
})
