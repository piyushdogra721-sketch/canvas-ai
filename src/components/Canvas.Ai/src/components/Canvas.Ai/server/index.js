import express from 'express'
import cors from 'cors'
import { GoogleGenerativeAI } from '@google/generative-ai'
import Groq from 'groq-sdk'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json({ limit: '20mb' }))

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ ok: true }))

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/generate
// Body: { imageBase64, mimeType, vibe, apiKeys: { gemini, groq } }
// Streams SSE events: dna | complete | error
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/generate', async (req, res) => {
  const { imageBase64, mimeType, vibe, apiKeys } = req.body

  if (!imageBase64 || !apiKeys?.gemini || !apiKeys?.groq) {
    return res.status(400).json({ message: 'Missing imageBase64 or API keys.' })
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`)

  try {
    // ── Step 1: Gemini Vision — Extract Design DNA ────────────────────────
    const genAI = new GoogleGenerativeAI(apiKeys.gemini)
    const visionModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const dnaPrompt = `You are a senior UI/UX designer and design systems expert. Analyze this screenshot and extract its complete design DNA. 

Return a JSON array of exactly 8-12 design observations. Each item must have:
- "icon": one of these emojis: 🎨 🖋️ 📐 🌈 🔲 ✨ 💡 🖼️ 🔠 📏 🌓 🎭
- "label": short category (e.g. "Background Color", "Layout", "Typography", "Border Radius")
- "value": specific observed value (e.g. "#1A1A2E", "3-column grid", "Bold Sans-Serif 64px", "8px")
- "color": one of "violet" | "cyan" | "green" | "pink"

Focus on: background colors, text colors, accent colors, layout structure, typography style, spacing, border-radius, shadows, animation hints, and overall vibe.

${vibe && vibe !== 'auto' ? `Target vibe style: ${vibe}` : ''}

Return ONLY valid JSON array, no markdown.`

    const dnaResult = await visionModel.generateContent([
      dnaPrompt,
      {
        inlineData: {
          data: imageBase64,
          mimeType: mimeType || 'image/png',
        },
      },
    ])

    let dnaRaw = dnaResult.response.text().trim()
    // Strip markdown code fences if present
    dnaRaw = dnaRaw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '')

    let dnaItems = []
    try {
      dnaItems = JSON.parse(dnaRaw)
      if (!Array.isArray(dnaItems)) dnaItems = []
    } catch {
      // fallback: emit generic items
      dnaItems = [
        { icon: '🎨', label: 'Style', value: 'Modern dark theme', color: 'violet' },
        { icon: '📐', label: 'Layout', value: 'Responsive grid', color: 'cyan' },
      ]
    }

    // Stream each DNA item with staggered timing
    for (const item of dnaItems) {
      send({ type: 'dna', item })
      await delay(120)
    }

    // ── Step 2: Build Gemini design description for Groq ─────────────────
    const designDesc = dnaItems
      .map((d) => `${d.label}: ${d.value}`)
      .join('\n')

    // ── Step 3: Groq — Generate Full HTML/CSS ────────────────────────────
    const groq = new Groq({ apiKey: apiKeys.groq })

    const vibeInstructions = getVibeInstructions(vibe)

    const codePrompt = `You are an expert front-end developer. Generate a complete, stunning, production-ready HTML webpage that replicates the design described below.

DESIGN DNA FROM SCREENSHOT:
${designDesc}

${vibeInstructions}

REQUIREMENTS:
1. Single self-contained HTML file with ALL CSS and JS inline
2. Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
3. Include a tailwind.config block to extend with custom colors matching the design DNA
4. Create a FULL landing page with: hero section, features/services grid (3 cards), testimonials or stats row, and footer
5. Make it visually stunning with gradients, glass-morphism effects, subtle hover animations using CSS transitions
6. Add microinteractions: button hover states, card hover lifts, smooth scroll
7. Use modern web fonts from Google Fonts CDN
8. Include realistic placeholder content (not "Lorem ipsum") — write actual compelling copy matching the design
9. All sections must be filled with content, nothing empty
10. The final HTML should look like a real, deployed website

IMPORTANT: Return ONLY the complete HTML file starting with <!DOCTYPE html>. No markdown, no explanation.`

    const codeStream = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: codePrompt }],
      stream: true,
      max_tokens: 8192,
      temperature: 0.7,
    })

    let fullHtml = ''
    for await (const chunk of codeStream) {
      const piece = chunk.choices[0]?.delta?.content || ''
      fullHtml += piece
    }

    // Clean: strip any wrapping markdown fences
    fullHtml = fullHtml.trim()
    fullHtml = fullHtml.replace(/^```(?:html)?\s*/i, '').replace(/\s*```\s*$/i, '')

    // Ensure it starts with DOCTYPE
    if (!fullHtml.startsWith('<!')) {
      const idx = fullHtml.indexOf('<!DOCTYPE')
      if (idx > 0) fullHtml = fullHtml.slice(idx)
    }

    send({ type: 'complete', html: fullHtml })
    res.end()
  } catch (err) {
    console.error('[/api/generate] Error:', err)
    send({ type: 'error', message: err.message || 'Generation failed' })
    res.end()
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/refine
// Body: { currentHtml, userMessage, chatHistory, apiKeys }
// Returns: { html, summary }
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/refine', async (req, res) => {
  const { currentHtml, userMessage, chatHistory = [], apiKeys } = req.body

  if (!currentHtml || !userMessage || !apiKeys?.groq) {
    return res.status(400).json({ message: 'Missing required fields.' })
  }

  try {
    const groq = new Groq({ apiKey: apiKeys.groq })

    // Build conversation history for context
    const historyMessages = chatHistory.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }))

    const systemPrompt = `You are an expert front-end developer acting as an AI coding assistant. 
You are given an existing HTML webpage and you must surgically modify it based on the user's request.

RULES:
1. Return ONLY the complete modified HTML file — nothing else, no explanation, no markdown fences
2. Keep ALL existing content and structure, only change what the user asks
3. Preserve all existing Tailwind config, Google Fonts, and script tags
4. Make the requested changes precisely and cleanly
5. After the HTML, on a new line write: SUMMARY: <one sentence describing what you changed>

The current HTML is:
\`\`\`html
${currentHtml.slice(0, 50000)}
\`\`\`
`

    const messages = [
      { role: 'system', content: systemPrompt },
      ...historyMessages.filter((m) => m.role === 'user'),
      { role: 'user', content: `Please make this change: ${userMessage}` },
    ]

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      max_tokens: 8192,
      temperature: 0.5,
    })

    let raw = completion.choices[0]?.message?.content?.trim() || ''

    // Extract summary
    let summary = `Updated: ${userMessage}`
    const summaryMatch = raw.match(/SUMMARY:\s*(.+)$/im)
    if (summaryMatch) {
      summary = summaryMatch[1].trim()
      raw = raw.slice(0, summaryMatch.index).trim()
    }

    // Clean HTML
    raw = raw.replace(/^```(?:html)?\s*/i, '').replace(/\s*```\s*$/i, '').trim()

    // Ensure starts with DOCTYPE
    if (!raw.startsWith('<!')) {
      const idx = raw.indexOf('<!DOCTYPE')
      if (idx > 0) raw = raw.slice(idx)
    }

    // Fallback: if AI didn't return valid HTML, return original
    if (!raw.includes('<html') && !raw.includes('<!DOCTYPE')) {
      return res.json({ html: currentHtml, summary: 'I understood your request but had trouble modifying the code. Please try rephrasing.' })
    }

    res.json({ html: raw, summary })
  } catch (err) {
    console.error('[/api/refine] Error:', err)
    res.status(500).json({ message: err.message || 'Refinement failed.' })
  }
})

// ── Helpers ────────────────────────────────────────────────────────────────

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function getVibeInstructions(vibe) {
  const vibes = {
    minimalist: 'Style: Ultra-clean minimalist. White/light backgrounds, generous whitespace, thin typography, monochrome palette with single accent, no clutter.',
    brutalist: 'Style: Neo-brutalist. Bold stark colors, thick borders, raw typography, offset shadows, deliberate asymmetry.',
    glassmorphism: 'Style: Glassmorphism. Frosted glass cards (backdrop-filter: blur), semi-transparent overlays, vibrant gradient backgrounds bleeding through glass.',
    neon: 'Style: Cyberpunk Neon. Deep dark background (#0A0A0F), neon accent colors (cyan, magenta, electric green), glow effects, scanline texture hints.',
    corporate: 'Style: Professional SaaS. Clean navy/slate palette, trust-building layout, grid-based, readable typography, subtle blue accents.',
    retro: 'Style: Retro 80s/90s. Warm earth tones or pastel palette, serif or slab fonts, grainy texture hints, analog aesthetic.',
    auto: '',
  }
  return vibes[vibe] || ''
}

// ── Start ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ PixelForge API server running on http://localhost:${PORT}`)
})
