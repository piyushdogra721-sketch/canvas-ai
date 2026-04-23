import { motion, AnimatePresence } from 'framer-motion'
import { X, Key, ArrowUpRight, AlertCircle, CheckCircle } from 'lucide-react'
import { useState } from 'react'
import useStore from '../store/useStore'

export default function ApiKeyModal() {
  const { apiKeys, setApiKeys, setShowApiKeyModal } = useStore()
  const [geminiKey, setGeminiKey] = useState(apiKeys.gemini)
  const [groqKey, setGroqKey] = useState(apiKeys.groq)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (!geminiKey.trim() || !groqKey.trim()) return
    setApiKeys({ gemini: geminiKey.trim(), groq: groqKey.trim() })
    setSaved(true)
    setTimeout(() => {
      setShowApiKeyModal(false)
      setSaved(false)
    }, 800)
  }

  const isValid = geminiKey.trim().length > 10 && groqKey.trim().length > 10

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
          onClick={() => apiKeys.gemini && apiKeys.groq && setShowApiKeyModal(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-md"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        >
          <div className="card" style={{ padding: '32px', boxShadow: 'var(--shadow-lg), var(--shadow-glow)' }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'var(--grad-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: 'var(--shadow-glow)'
                }}>
                  <Key size={20} color="white" />
                </div>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>API Keys</h2>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Stored only in your browser session</p>
                </div>
              </div>
              {apiKeys.gemini && apiKeys.groq && (
                <button className="btn btn-ghost btn-sm" onClick={() => setShowApiKeyModal(false)}>
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Info Banner */}
            <div style={{
              background: 'rgba(6,182,212,0.08)',
              border: '1px solid rgba(6,182,212,0.2)',
              borderRadius: 10, padding: '12px 14px',
              marginBottom: 24, display: 'flex', gap: 10, alignItems: 'flex-start'
            }}>
              <AlertCircle size={16} color="var(--accent-cyan)" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Keys are saved to <code style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>sessionStorage</code> only — never sent to any server other than the respective AI APIs.
              </p>
            </div>

            {/* Gemini Key */}
            <div style={{ marginBottom: 16 }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Google Gemini API Key
                </label>
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11, color: 'var(--accent-violet-light)', display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
                  Get free key <ArrowUpRight size={11} />
                </a>
              </div>
              <input
                id="gemini-api-key"
                type="password"
                className="input"
                placeholder="AIza..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}
              />
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Used for vision analysis of uploaded screenshots
              </p>
            </div>

            {/* Groq Key */}
            <div style={{ marginBottom: 28 }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Groq API Key
                </label>
                <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11, color: 'var(--accent-violet-light)', display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
                  Get free key <ArrowUpRight size={11} />
                </a>
              </div>
              <input
                id="groq-api-key"
                type="password"
                className="input"
                placeholder="gsk_..."
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}
              />
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Used for blazing-fast HTML/CSS code generation
              </p>
            </div>

            {/* Save Button */}
            <motion.button
              id="save-api-keys-btn"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={!isValid}
              onClick={handleSave}
              whileTap={{ scale: 0.98 }}
            >
              {saved ? (
                <><CheckCircle size={18} /> Keys Saved!</>
              ) : (
                <><Key size={18} /> Save & Continue</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
