import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, Copy, Check, Code2, BookOpen, Sparkles } from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'

const STEPS = [
  { n:'1', title:'Copy or download the HTML file', sub:'A single self-contained file — no dependencies needed.' },
  { n:'2', title:'Open directly in any browser', sub:'Double-click the .html file to preview instantly.' },
  { n:'3', title:'Deploy to any host', sub:'Upload to Netlify, Vercel, GitHub Pages, or your own server.' },
  { n:'4', title:'Customize in your IDE', sub:'Open in VS Code or WebStorm to tweak further.' },
]

export default function CodeExport() {
  const { generatedHtml, setShowExportModal } = useStore()
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState('code')

  const lineCount = generatedHtml.split('\n').length
  const sizeKb = (new Blob([generatedHtml]).size / 1024).toFixed(1)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedHtml)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([generatedHtml], { type:'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'canvas-website.html'; a.click()
    URL.revokeObjectURL(url)
    toast.success('Downloaded!')
  }

  return (
    <div className="modal-overlay">
      {/* Backdrop */}
      <motion.div
        style={{ position:'absolute', inset:0 }}
        initial={{ opacity:0 }} animate={{ opacity:1 }}
        onClick={() => setShowExportModal(false)}
      />

      {/* Box */}
      <motion.div
        className="modal-box"
        initial={{ scale:0.93, opacity:0, y:16 }}
        animate={{ scale:1, opacity:1, y:0 }}
        exit={{ scale:0.93, opacity:0, y:16 }}
        transition={{ type:'spring', damping:22, stiffness:300 }}
        style={{ position:'relative', maxWidth:600 }}
      >
        {/* Header */}
        <div style={{
          display:'flex', alignItems:'center', gap:12,
          padding:'18px 20px', borderBottom:'1px solid var(--border)',
        }}>
          <div style={{
            width:36, height:36, borderRadius:10,
            background:'linear-gradient(135deg, var(--accent), var(--teal))',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 4px 14px var(--accent-glow)', flexShrink:0,
          }}>
            <Sparkles size={16} color="#fff" />
          </div>
          <div style={{ flex:1 }}>
            <h2 style={{ fontSize:15.5, fontWeight:700, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>
              Export Code
            </h2>
            <p style={{ fontSize:11.5, color:'var(--text-muted)', marginTop:1 }}>
              {lineCount.toLocaleString()} lines · {sizeKb} KB · Ready to deploy
            </p>
          </div>
          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => setShowExportModal(false)}
          >
            <X size={15} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:3, padding:'10px 16px 0', borderBottom:'1px solid var(--border)' }}>
          {[
            { id:'code', icon:<Code2 size={12} />, label:'HTML Code' },
            { id:'guide', icon:<BookOpen size={12} />, label:'How to use' },
          ].map(t => (
            <button
              key={t.id}
              className={`tab-pill ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
              style={{ marginBottom:'-1px', borderRadius:'8px 8px 0 0' }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {tab === 'code' ? (
            <motion.div
              key="code"
              initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              style={{ maxHeight:320, overflow:'auto', padding:16 }}
            >
              <pre style={{
                fontFamily:'var(--font-mono)', fontSize:11.5, lineHeight:1.75,
                color:'var(--text-accent)', background:'var(--bg-input)',
                borderRadius:10, padding:14, whiteSpace:'pre',
                border:'1px solid var(--border)', overflow:'auto',
              }}>
                <code>{generatedHtml}</code>
              </pre>
            </motion.div>
          ) : (
            <motion.div
              key="guide"
              initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              style={{ padding:'16px 20px' }}
            >
              {STEPS.map(s => (
                <div key={s.n} style={{ display:'flex', gap:12, marginBottom:18 }}>
                  <div style={{
                    width:28, height:28, borderRadius:'50%', flexShrink:0,
                    background:'linear-gradient(135deg, var(--accent), var(--teal))',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:12.5, fontWeight:800, color:'#fff',
                  }}>
                    {s.n}
                  </div>
                  <div>
                    <p style={{ fontSize:13.5, fontWeight:600, color:'var(--text-primary)', lineHeight:1.3 }}>{s.title}</p>
                    <p style={{ fontSize:12, color:'var(--text-muted)', marginTop:2 }}>{s.sub}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div style={{
          display:'flex', gap:8, padding:'12px 16px',
          borderTop:'1px solid var(--border)',
          background:'var(--bg-input)',
        }}>
          <motion.button
            id="copy-code-btn"
            className="btn btn-secondary"
            style={{ flex:1, fontSize:13 }}
            onClick={handleCopy}
            whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
          >
            {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Code</>}
          </motion.button>
          <motion.button
            id="download-btn"
            className="btn btn-primary"
            style={{ flex:1, fontSize:13 }}
            onClick={handleDownload}
            whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
          >
            <Download size={14} /> Download .html
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
