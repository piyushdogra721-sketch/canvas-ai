import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'
import { refineHtml } from '../api/client'

const SUGGESTIONS = [
  'Make the background darker',
  'Round all the buttons',
  'Add a gradient hero',
  'Change font to serif',
  'Make it more colorful',
]

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div
      initial={{ opacity:0, y:8, scale:0.97 }}
      animate={{ opacity:1, y:0, scale:1 }}
      transition={{ type:'spring', stiffness:280, damping:22 }}
      style={{
        display:'flex',
        flexDirection:'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom:8,
      }}
    >
      {!isUser && (
        <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:4, paddingLeft:2 }}>
          <Sparkles size={10} color="var(--text-accent)" />
          <span style={{ fontSize:10, fontWeight:700, color:'var(--text-accent)', letterSpacing:'0.06em', textTransform:'uppercase' }}>
            AI
          </span>
        </div>
      )}
      <div className={isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}>
        {msg.content}
      </div>
      <span style={{ fontSize:10, color:'var(--text-muted)', marginTop:3, paddingInline:3 }}>
        {new Date(msg.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
      </span>
    </motion.div>
  )
}

export default function ChatBar() {
  const {
    chatHistory, addChatMessage,
    generatedHtml, setGeneratedHtml,
    isRefining, setIsRefining,
    selectedElement, clearSelectedElement
  } = useStore()

  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [chatHistory, isRefining])

  const handleSend = async () => {
    const msg = input.trim()
    if (!msg || isRefining || !generatedHtml) return

    setInput('')
    addChatMessage({ role:'user', content:msg })
    setIsRefining(true)

    try {
      const result = await refineHtml({ 
        currentHtml:generatedHtml, 
        userMessage:msg, 
        chatHistory,
        selectedElement
      })
      setGeneratedHtml(result.html)
      addChatMessage({ role:'ai', content: result.summary || 'Done! Updated the website.' })
      clearSelectedElement() // Reset selection after successful edit
    } catch (err) {
      addChatMessage({ role:'ai', content:'⚠️ ' + (err.response?.data?.message || err.message || 'Something went wrong.') })
      toast.error('Refinement failed')
    } finally {
      setIsRefining(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  return (
    <div className="card" style={{ overflow:'hidden' }}>
      {/* Messages area */}
      {chatHistory.length > 0 && (
        <div style={{ padding:'12px 12px 4px', maxHeight:180, overflowY:'auto' }}>
          {chatHistory.map(m => <ChatMessage key={m.id} msg={m} />)}
          {isRefining && (
            <motion.div
              className="chat-bubble-ai"
              style={{ display:'inline-flex', alignItems:'center', gap:7, marginBottom:8 }}
              animate={{ opacity:[0.5,1,0.5] }}
              transition={{ duration:1.2, repeat:Infinity }}
            >
              <Loader2 size={12} className="animate-spin" color="var(--text-accent)" />
              <span style={{ fontSize:12.5, color:'var(--text-secondary)' }}>Updating…</span>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {/* Quick suggestions */}
      {chatHistory.length === 0 && (
        <div style={{ padding:'10px 10px 4px', display:'flex', gap:5, flexWrap:'wrap' }}>
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => setInput(s)}
              style={{
                padding:'4px 9px', borderRadius:20, fontSize:11.5, fontWeight:500,
                cursor:'pointer', border:'1px solid var(--border-strong)',
                background:'transparent', color:'var(--text-muted)',
                fontFamily:'var(--font-sans)', transition:'all 120ms ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--text-accent)'; e.currentTarget.style.background='var(--accent-soft)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border-strong)'; e.currentTarget.style.color='var(--text-muted)'; e.currentTarget.style.background='transparent' }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <div style={{ display:'flex', gap:7, padding:'8px 10px', alignItems:'flex-end' }}>
        <div style={{ flex:1, display:'flex', flexDirection:'column', gap:4 }}>
          {selectedElement && (
            <motion.div 
              initial={{ opacity:0, x:-5 }} animate={{ opacity:1, x:0 }}
              style={{ 
                display:'flex', alignItems:'center', gap:6, padding:'4px 8px', 
                background:'rgba(139,92,246,0.1)', border:'1px solid rgba(139,92,246,0.3)',
                borderRadius:8, marginBottom:2
              }}
            >
              <Sparkles size={10} color="#A78BFA" />
              <span style={{ fontSize:10.5, fontWeight:700, color:'#A78BFA' }}>
                Refining: <code style={{ fontSize:10 }}>{selectedElement.tag}{selectedElement.selector}</code>
              </span>
              <button 
                onClick={clearSelectedElement}
                style={{ marginLeft:'auto', background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:14, lineHeight:1, padding:0 }}
              >
                ×
              </button>
            </motion.div>
          )}
          <textarea
            id="chat-input"
            className="input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={generatedHtml ? (selectedElement ? `Apply change to ${selectedElement.tag}...` : 'Make the CTA button neon green…') : 'Generate first…'}
            disabled={isRefining || !generatedHtml}
            rows={selectedElement ? 1 : 2}
            style={{ resize:'none', width:'100%', fontSize:12.5, lineHeight:1.5 }}
          />
        </div>
        <motion.button
          id="chat-send-btn"
          className="btn btn-primary btn-icon"
          onClick={handleSend}
          disabled={!input.trim() || isRefining || !generatedHtml}
          whileHover={{ scale:1.06 }}
          whileTap={{ scale:0.92 }}
          style={{ padding:'9px', alignSelf:'flex-end', flexShrink:0 }}
        >
          {isRefining
            ? <Loader2 size={14} className="animate-spin" />
            : <Send size={14} />
          }
        </motion.button>
      </div>

      <p style={{ fontSize:10.5, color:'var(--text-muted)', padding:'0 12px 9px' }}>
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  )
}
