import axios from 'axios'

const API_BASE = '/api'

/**
 * Generate HTML from uploaded image
 * Calls backend POST /api/generate
 * Uses SSE streaming for real-time DNA + HTML
 */
export async function generateFromImage({ imageBase64, mimeType, vibe, apiKeys, onDnaItem, onHtmlChunk, onComplete, onError }) {
  try {
    const response = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, mimeType, vibe, apiKeys }),
    })

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Generation failed')
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop()

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'dna' && onDnaItem) onDnaItem(data.item)
          if (data.type === 'html_chunk' && onHtmlChunk) onHtmlChunk(data.chunk)
          if (data.type === 'complete' && onComplete) onComplete(data.html)
          if (data.type === 'error' && onError) onError(data.message)
        } catch {}
      }
    }
  } catch (err) {
    if (onError) onError(err.message)
  }
}

/**
 * Refine existing HTML via chat message
 * Calls backend POST /api/refine
 */
export async function refineHtml({ currentHtml, userMessage, chatHistory, apiKeys }) {
  const response = await axios.post(`${API_BASE}/refine`, {
    currentHtml,
    userMessage,
    chatHistory: chatHistory.slice(-10),
    apiKeys,
  })
  return response.data // { html, summary }
}
