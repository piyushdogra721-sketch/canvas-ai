import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, Loader2, MessageCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'
import { refineHtml } from '../api/client'

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 10,
      }}
    >
      <div
        className={isUser ? 'chat-msg-user' : 'chat-msg-ai'}
        style={{
          padding: '10px 14px',
          maxWidth: '85%',
          fontSize: 13,
          lineHeight: 1.55,
          color: 'var(--text-primary)',
        }}
      >
        {!isUser && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <Sparkles size={12} color="var(--accent-cyan)" />
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              AI Update
            </span>
          </div>
        )}
        {msg.content}
      </div>
      <span style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3, paddingInline: 4 }}>
        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </motion.div>
  )
}

export default function ChatBar() {
  const {
    chatHistory, addChatMessage,
    generatedHtml, setGeneratedHtml,
    isRefining, setIsRefining,
    apiKeys,
  } = useStore()

  const [inputValue, setInputValue] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(scrollToBottom, [chatHistory, isRefining])

  const handleSend = async () => {
    const msg = inputValue.trim()
    if (!msg || isRefining || !generatedHtml) return

    setInputValue('')
    addChatMessage({ role: 'user', content: msg })
    setIsRefining(true)

    try {
      const result = await refineHtml({
        currentHtml: generatedHtml,
        userMessage: msg,
        chatHistory,
        apiKeys,
      })
      setGeneratedHtml(result.html)
      addChatMessage({ role: 'ai', content: result.summary || 'Done! I\'ve updated the website.' })
    } catch (err) {
      addChatMessage({ role: 'ai', content: '⚠️ ' + (err.response?.data?.message || err.message || 'Refinement failed. Try again.') })
      toast.error('Refinement failed', {
        style: { background: '#13131F', color: '#F0F0FC', border: '1px solid rgba(239,68,68,0.3)' }
      })
    } finally {
      setIsRefining(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const suggestions = [
    'Make the background darker',
    'Round all the buttons',
    'Add a gradient header',
    'Change font to sans-serif',
    'Make it more colorful',
  ]

  return (
    <div className="card" style={{ overflow: 'hidden', marginTop: 16, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '14px 16px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'rgba(6,182,212,0.12)',
          border: '1px solid rgba(6,182,212,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <MessageCircle size={14} color="var(--accent-cyan)" />
        </div>
        <div>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Refine with AI</span>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Type to update anything in the live preview</p>
        </div>
        {chatHistory.length > 0 && (
          <span className="badge badge-cyan" style={{ marginLeft: 'auto' }}>
            {Math.floor(chatHistory.length / 2)} change{chatHistory.length / 2 !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Messages */}
      {chatHistory.length > 0 && (
        <div style={{ padding: '12px 14px', maxHeight: 200, overflowY: 'auto', flexShrink: 0 }}>
          {chatHistory.map(msg => (
            <ChatMessage key={msg.id} msg={msg} />
          ))}
          {isRefining && (
            <motion.div
              className="chat-msg-ai"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 14px', marginBottom: 10 }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Loader2 size={13} color="var(--accent-cyan)" style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>AI is updating...</span>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {/* Quick suggestions (only when no chat history yet) */}
      {chatHistory.length === 0 && !isRefining && (
        <div style={{ padding: '10px 14px 6px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {suggestions.map(s => (
            <button
              key={s}
              onClick={() => setInputValue(s)}
              style={{
                padding: '4px 10px', borderRadius: 20,
                fontSize: 12, fontWeight: 500, cursor: 'pointer',
                border: '1px solid var(--border)',
                background: 'transparent',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-sans)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--accent-cyan)'
                e.currentTarget.style.color = 'var(--accent-cyan-light)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.color = 'var(--text-muted)'
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        <textarea
          ref={inputRef}
          id="chat-input"
          className="input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={generatedHtml ? 'Change the button color to neon green...' : 'Generate a website first...'}
          disabled={isRefining || !generatedHtml}
          rows={2}
          style={{ resize: 'none', flex: 1, fontFamily: 'var(--font-sans)', fontSize: 13, lineHeight: 1.5 }}
        />
        <motion.button
          id="chat-send-btn"
          className="btn btn-primary"
          style={{ padding: '10px 14px', flexShrink: 0, alignSelf: 'flex-end' }}
          onClick={handleSend}
          disabled={!inputValue.trim() || isRefining || !generatedHtml}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isRefining
            ? <Loader2 size={16} style={{ animation: 'spin-slow 0.8s linear infinite' }} />
            : <Send size={16} />
          }
        </motion.button>
      </div>

      <div style={{ paddingInline: 14, paddingBottom: 10 }}>
        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          Press <kbd style={{ fontFamily: 'var(--font-mono)', fontSize: 10, background: 'rgba(255,255,255,0.06)', padding: '1px 5px', borderRadius: 4, border: '1px solid var(--border)' }}>Enter</kbd> to send • <kbd style={{ fontFamily: 'var(--font-mono)', fontSize: 10, background: 'rgba(255,255,255,0.06)', padding: '1px 5px', borderRadius: 4, border: '1px solid var(--border)' }}>Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  )
}
