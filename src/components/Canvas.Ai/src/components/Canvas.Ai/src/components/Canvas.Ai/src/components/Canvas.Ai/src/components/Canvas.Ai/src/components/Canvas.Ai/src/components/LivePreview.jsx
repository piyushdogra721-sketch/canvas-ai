import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Monitor, Code2, RefreshCw, Copy, Maximize2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'

export default function LivePreview() {
  const { generatedHtml, activeTab, setActiveTab, isRefining, isGenerating } = useStore()
  const iframeRef = useRef(null)
  const [isFlashing, setIsFlashing] = useState(false)
  const prevHtmlRef = useRef('')

  // Flash effect when HTML updates
  useEffect(() => {
    if (generatedHtml && generatedHtml !== prevHtmlRef.current) {
      setIsFlashing(true)
      setTimeout(() => setIsFlashing(false), 600)
      prevHtmlRef.current = generatedHtml
    }
  }, [generatedHtml])

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedHtml)
    toast.success('Code copied to clipboard!', {
      style: { background: '#13131F', color: '#F0F0FC', border: '1px solid rgba(255,255,255,0.1)' }
    })
  }

  const handleRefresh = () => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = ''
      requestAnimationFrame(() => {
        if (iframeRef.current) iframeRef.current.srcdoc = generatedHtml
      })
    }
  }

  if (!generatedHtml && !isGenerating) {
    return (
      <div style={{
        height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16,
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 20,
          background: 'rgba(124,58,237,0.08)',
          border: '1px dashed rgba(124,58,237,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Monitor size={32} color="rgba(124,58,237,0.4)" />
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-secondary)' }}>Live Preview</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Your generated website will appear here
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Tab Bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-card)',
        borderRadius: '16px 16px 0 0',
        flexShrink: 0,
      }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4 }}>
          {[
            { id: 'preview', icon: <Monitor size={14} />, label: 'Preview' },
            { id: 'code',    icon: <Code2 size={14} />,   label: 'Code' },
          ].map(tab => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '5px 12px', borderRadius: 8, border: 'none',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                background: activeTab === tab.id ? 'rgba(124,58,237,0.2)' : 'transparent',
                color: activeTab === tab.id ? 'var(--accent-violet-light)' : 'var(--text-muted)',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {isRefining && (
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-cyan)' }} />
              <span style={{ fontSize: 12, color: 'var(--accent-cyan)', fontWeight: 600 }}>Updating...</span>
            </motion.div>
          )}
          <button className="btn btn-ghost btn-sm" onClick={handleRefresh} title="Reload preview">
            <RefreshCw size={13} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleCopyCode} title="Copy code">
            <Copy size={13} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', borderRadius: '0 0 16px 16px' }}>
        {/* Flash overlay */}
        <AnimatePresence>
          {isFlashing && (
            <motion.div
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={{
                position: 'absolute', inset: 0, zIndex: 10,
                background: 'rgba(124,58,237,0.2)',
                pointerEvents: 'none', borderRadius: '0 0 16px 16px',
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeTab === 'preview' ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ height: '100%', position: 'relative', background: '#fff' }}
            >
              {isGenerating && !generatedHtml ? (
                <div style={{
                  height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column', gap: 12, background: 'var(--bg-input)',
                }}>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    style={{
                      width: 40, height: 40, borderRadius: '50%',
                      border: '3px solid rgba(124,58,237,0.2)',
                      borderTop: '3px solid var(--accent-violet)',
                    }}
                  />
                  <p style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>
                    Generating your website...
                  </p>
                </div>
              ) : (
                <iframe
                  ref={iframeRef}
                  id="live-preview-iframe"
                  srcDoc={generatedHtml}
                  sandbox="allow-scripts allow-same-origin"
                  style={{ width: '100%', height: '100%', border: 'none', borderRadius: '0 0 16px 16px' }}
                  title="Live Preview"
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="code"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{
                height: '100%', overflow: 'auto',
                background: '#0D0D18', borderRadius: '0 0 16px 16px',
                padding: 20,
              }}
            >
              <pre style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12, lineHeight: 1.8,
                color: '#A78BFA',
                whiteSpace: 'pre',
                tabSize: 2,
              }}>
                <code>{generatedHtml}</code>
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
