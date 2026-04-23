import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, Copy, Check, Code2, Package } from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'

export default function CodeExport() {
  const { generatedHtml, setShowExportModal } = useStore()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('full')

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedHtml)
    setCopied(true)
    toast.success('Code copied!', {
      style: { background: '#13131F', color: '#F0F0FC', border: '1px solid rgba(255,255,255,0.1)' }
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([generatedHtml], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pixelforge-website.html'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Downloaded!', {
      style: { background: '#13131F', color: '#F0F0FC', border: '1px solid rgba(255,255,255,0.1)' }
    })
  }

  const lineCount = generatedHtml.split('\n').length
  const sizeKb = (new Blob([generatedHtml]).size / 1024).toFixed(1)

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
          onClick={() => setShowExportModal(false)}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full"
          style={{ maxWidth: 720 }}
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 280 }}
        >
          <div className="card" style={{ boxShadow: 'var(--shadow-lg), var(--shadow-glow)', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '20px 24px',
              borderBottom: '1px solid var(--border)',
              background: 'linear-gradient(to right, rgba(124,58,237,0.08), rgba(6,182,212,0.05))',
            }}>
              <div className="flex items-center gap-3">
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: 'var(--grad-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: 'var(--shadow-glow)',
                }}>
                  <Package size={18} color="white" />
                </div>
                <div>
                  <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>Export Code</h2>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {lineCount} lines • {sizeKb}KB • Ready to deploy
                  </p>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowExportModal(false)}>
                <X size={16} />
              </button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
              {[
                { id: 'full', label: 'Full HTML' },
                { id: 'instructions', label: 'How to Use' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '5px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-sans)',
                    background: activeTab === tab.id ? 'rgba(124,58,237,0.2)' : 'transparent',
                    color: activeTab === tab.id ? 'var(--accent-violet-light)' : 'var(--text-muted)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            {activeTab === 'full' ? (
              <div style={{ maxHeight: 360, overflow: 'auto', padding: 20 }}>
                <pre style={{
                  fontFamily: 'var(--font-mono)', fontSize: 12, lineHeight: 1.8,
                  color: '#A78BFA', background: 'var(--bg-input)',
                  borderRadius: 10, padding: 16, whiteSpace: 'pre', overflow: 'auto',
                  border: '1px solid var(--border)',
                }}>
                  <code>{generatedHtml}</code>
                </pre>
              </div>
            ) : (
              <div style={{ padding: '20px 24px' }}>
                {[
                  { step: '1', text: 'Copy or download the HTML file below', sub: 'It\'s a single self-contained file with embedded Tailwind CSS' },
                  { step: '2', text: 'Open in any browser directly', sub: 'Double-click the .html file — no server needed' },
                  { step: '3', text: 'Deploy anywhere', sub: 'Upload to Netlify, Vercel, GitHub Pages, or your web host' },
                  { step: '4', text: 'Customize in your IDE', sub: 'Open in VS Code, WebStorm, or any editor to tweak further' },
                ].map(item => (
                  <div key={item.step} style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                      background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 14, fontWeight: 800, color: 'white',
                    }}>
                      {item.step}
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{item.text}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div style={{
              display: 'flex', gap: 10, padding: '16px 20px',
              borderTop: '1px solid var(--border)',
              background: 'rgba(0,0,0,0.3)',
            }}>
              <motion.button
                id="copy-code-btn"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={handleCopy}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              >
                {copied ? <><Check size={16} /> Copied!</> : <><Copy size={16} /> Copy to Clipboard</>}
              </motion.button>
              <motion.button
                id="download-btn"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleDownload}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              >
                <Download size={16} /> Download .html
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
