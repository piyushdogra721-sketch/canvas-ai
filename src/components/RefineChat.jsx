import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, Send, Loader2, X, MousePointer2, 
  ChevronRight, Info, AlertCircle 
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'
import { refineHtml } from '../api/client'

const CHAT_SUGGESTIONS = [
  'Make the background lighter',
  'Add a glassmorphism card',
  'Round all buttons to pill shape',
  'Use a bold serif heading',
  'Add a gradient hero section',
]

export default function RefineChat() {
  const { 
    chatHistory, addChatMessage, generatedHtml, setGeneratedHtml, 
    isRefining, setIsRefining, selectedElement, clearSelectedElement 
  } = useStore()
  
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => { 
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) 
  }, [chatHistory, isRefining])

  const handleSend = async () => {
    const msg = input.trim()
    if (!msg || isRefining || !generatedHtml) return
    
    setInput('')
    addChatMessage({ role: 'user', content: msg })
    setIsRefining(true)
    
    try {
      // Pass the selectedElement for context-aware refinement
      const result = await refineHtml({ 
        currentHtml: generatedHtml, 
        userMessage: msg, 
        chatHistory,
        selectedElement 
      })
      
      setGeneratedHtml(result.html)
      addChatMessage({ role: 'ai', content: result.summary || 'Done! Updated the website.' })
      
      // Keep selection if user might want to follow up, or clear if done?
      // For now, let's keep it but maybe it's better to clear.
    } catch (err) {
      addChatMessage({ role: 'ai', content: '⚠️ ' + (err.response?.data?.message || err.message || 'Something went wrong.') })
      toast.error('Refinement failed')
    } finally {
      setIsRefining(false)
    }
  }

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#FFFFFF' }}>
      {/* Chat header */}
      <div style={{
        height: 38, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px',
        borderBottom: '1px solid var(--border)', flexShrink: 0,
      }}>
        <div style={{ width: 20, height: 20, borderRadius: 5, background: 'linear-gradient(135deg, #4285F4, #0F9D58)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={11} color="white" />
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.02em' }}>Pix</span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>AI Refine</span>
      </div>

      {/* Selected Element Banner */}
      <AnimatePresence>
        {selectedElement && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', background: 'var(--accent-soft)', borderBottom: '1px solid var(--border-accent)' }}
          >
            <div style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ 
                width: 24, height: 24, borderRadius: 6, background: 'var(--accent)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
              }}>
                <MousePointer2 size={12} color="white" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }}>Focusing on</span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{selectedElement.tag}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedElement.text || selectedElement.selector}
                </div>
              </div>
              <button 
                onClick={clearSelectedElement}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {chatHistory.length === 0 && !generatedHtml && (
          <div style={{ textAlign: 'center', paddingTop: 32 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--bg-base)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <Sparkles size={18} color="#4285F4" />
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>Generate a website first, then ask me to refine it.</p>
          </div>
        )}

        {chatHistory.length === 0 && generatedHtml && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Suggestions</p>
            {CHAT_SUGGESTIONS.map(s => (
              <button key={s} onClick={() => setInput(s)} style={{
                textAlign: 'left', padding: '7px 10px', borderRadius: 6, cursor: 'pointer',
                background: 'var(--bg-sidebar)', border: '1px solid var(--border)',
                color: 'var(--text-secondary)', fontSize: 12, fontFamily: 'var(--font-sans)',
                transition: 'all 120ms ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-soft)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'var(--bg-sidebar)' }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {chatHistory.map(m => {
          const isUser = m.role === 'user'
          return (
            <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
              {!isUser && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                  <div style={{ width: 14, height: 14, borderRadius: 3, background: 'linear-gradient(135deg, #4285F4, #0F9D58)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={8} color="white" />
                  </div>
                  <span style={{ fontSize: 10, color: '#4285F4', fontWeight: 700 }}>Pix</span>
                </div>
              )}
              <div style={{
                padding: '8px 12px', borderRadius: isUser ? '14px 14px 4px 14px' : '4px 14px 14px 14px',
                background: isUser ? 'var(--accent)' : 'var(--bg-sidebar)',
                border: isUser ? 'none' : '1px solid var(--border)',
                color: isUser ? '#fff' : 'var(--text-secondary)',
                fontSize: 12.5, lineHeight: 1.55, maxWidth: '92%',
              }}>
                {m.content}
              </div>
              <span style={{ fontSize: 9.5, color: 'var(--text-placeholder)', marginTop: 3 }}>
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )
        })}

        {isRefining && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: '4px 14px 14px 14px', background: 'var(--bg-sidebar)', border: '1px solid var(--border)', width: 'fit-content' }}>
            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }}>
              <Loader2 size={11} color="#4285F4" className="animate-spin" />
            </motion.div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Updating…</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        {/* Context Hint */}
        {selectedElement && !isRefining && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8, padding: '4px 8px', background: 'var(--accent-soft)', borderRadius: 6 }}>
            <Info size={10} color="var(--accent)" />
            <span style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 600 }}>Requests will focus on the selected element.</span>
          </div>
        )}
        
        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
          <textarea
            id="chat-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={generatedHtml ? 'Ask Pix to refine…' : 'Generate first…'}
            disabled={isRefining || !generatedHtml}
            rows={2}
            style={{
              flex: 1, background: 'var(--bg-sidebar)', border: '1px solid var(--border)',
              borderRadius: 8, color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: 12.5,
              padding: '8px 10px', resize: 'none', outline: 'none', lineHeight: 1.5,
              transition: 'border-color 150ms ease',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <button
            id="chat-send-btn"
            onClick={handleSend}
            disabled={!input.trim() || isRefining || !generatedHtml}
            style={{
              width: 34, height: 34, borderRadius: 8, border: 'none', cursor: !input.trim() || isRefining || !generatedHtml ? 'not-allowed' : 'pointer',
              background: input.trim() && !isRefining && generatedHtml ? 'var(--accent)' : '#F1F5F9',
              color: input.trim() && !isRefining && generatedHtml ? '#fff' : 'var(--text-placeholder)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              transition: 'all 150ms ease',
              boxShadow: input.trim() && !isRefining && generatedHtml ? 'var(--shadow-accent)' : 'none',
            }}
          >
            <Send size={14} />
          </button>
        </div>
        <p style={{ fontSize: 10, color: 'var(--text-placeholder)', marginTop: 5 }}>↵ Send · ⇧↵ New line</p>
      </div>
    </div>
  )
}
