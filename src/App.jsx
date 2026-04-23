import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap, RotateCcw,
  ChevronRight, FolderOpen,
  CheckCircle2, Sun, Moon,
  Wand2, Sparkles, Code2,
  Send
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import useStore from './store/useStore'
import { generateFromImage } from './api/client'

// External Components
import CodeExport      from './components/CodeExport'
import IntroPage       from './components/IntroPage'
import ActivityBar     from './components/ActivityBar'
import SidebarExplorer from './components/SidebarExplorer'
import DesignDNA       from './components/DesignDNA'
import RefineChat      from './components/RefineChat'
import LivePreview     from './components/LivePreview'
import UploadZone      from './components/UploadZone'

const VIBES = [
  { id: 'auto', label: 'Auto', emoji: '✨' },
  { id: 'minimalist', label: 'Minimal', emoji: '▫️' },
  { id: 'glassmorphism', label: 'Glass', emoji: '💎' },
  { id: 'neon', label: 'Neon', emoji: '🌈' },
  { id: 'corporate', label: 'SaaS', emoji: '💼' },
  { id: 'brutalist', label: 'Raw', emoji: '🧱' },
  { id: 'retro', label: 'Retro', emoji: '💾' },
  { id: 'nature', label: 'Nature', emoji: '🌿' },
  { id: 'luxury', label: 'Luxury', emoji: '👑' },
]

// ─────────────────────────────────────────────────────────────────────
// IDE MAIN WORKSPACE
// ─────────────────────────────────────────────────────────────────────
function IDEApp({ theme, onToggleTheme, onReset }) {
  const {
    uploadedImage, appStage, showExportModal,
    setShowExportModal, generatedHtml, selectedVibe, setSelectedVibe,
    isGenerating, setAppStage, setIsGenerating, setGeneratedHtml,
    addDnaItem, clearDnaItems, setGenerationProgress,
    generationProgress, reset, activeTab
  } = useStore()

  const [activePanel, setActivePanel] = useState('explorer')
  const [sidebarWidth, setSidebarWidth] = useState(260)
  const [userInstructions, setUserInstructions] = useState('')

  const startResizing = useCallback((e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    const onMouseMove = (m) => setSidebarWidth(Math.max(200, Math.min(startWidth + m.clientX - startX, 480)));
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [sidebarWidth]);

  const handleForge = async () => {
    if (!uploadedImage) { toast.error('Upload a reference first'); return }
    clearDnaItems()
    setGeneratedHtml('')
    setAppStage('generating')
    setIsGenerating(true)
    setGenerationProgress(10)
    
    let prog = 10
    const ticker = setInterval(() => {
      if (prog < 88) { 
        prog += Math.random() * 4
        setGenerationProgress(Math.min(prog, 88)) 
      }
    }, 700)

    await generateFromImage({
      imageBase64: uploadedImage.base64,
      mimeType: uploadedImage.type,
      vibe: selectedVibe,
      instructions: userInstructions,
      onDnaItem: item => addDnaItem(item),
      onComplete: html => {
        clearInterval(ticker)
        setGenerationProgress(100)
        setGeneratedHtml(html)
        setAppStage('result')
        setIsGenerating(false)
        toast.success('Website forged successfully')
      },
      onError: msg => {
        clearInterval(ticker)
        setIsGenerating(false)
        setAppStage('upload')
        toast.error(msg || 'Forge failed')
      },
    })
  }

  // Auto-switch to DNA panel when generation starts
  useEffect(() => {
    if (isGenerating) setActivePanel('dna')
  }, [isGenerating])

  const SIDEBAR_LABELS = { explorer: 'EXPLORER', dna: 'DESIGN DNA' }
  const isWorkspaceVisible = appStage === 'result' || isGenerating

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-base)', color: 'var(--text-primary)', overflow: 'hidden' }}>
      
      {/* ── HEADER ── */}
      <header className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-accent)' }}>
            <Zap size={15} color="white" fill="white" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '-0.02em' }}>Canvas</span>
            <span style={{ fontSize: 8.5, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>AI Core v2</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 500 }}>
          <FolderOpen size={12} />
          <span>workspace</span>
          <ChevronRight size={10} />
          <span style={{ color: generatedHtml ? 'var(--text-secondary)' : 'var(--text-placeholder)', fontWeight: 600 }}>
            {generatedHtml ? (activeTab === 'preview' ? 'preview.html' : 'code.html') : 'untitled'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {(appStage === 'result' || isGenerating) && (
            <button onClick={() => { reset(); onReset() }} className="btn btn-ghost btn-sm" style={{ fontWeight: 600 }}>
              <RotateCcw size={13} /> New Project
            </button>
          )}
          {generatedHtml && (
            <button onClick={() => setShowExportModal(true)} className="btn btn-primary btn-sm" style={{ borderRadius: 'var(--r-full)', padding: '6px 16px' }}>
              <CheckCircle2 size={14} /> Approve & Export
            </button>
          )}
          <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />
          <button onClick={onToggleTheme} className="btn btn-ghost btn-icon btn-sm">
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="split-layout">
        <AnimatePresence>
          {isWorkspaceVisible && (
            <motion.div initial={{ x: -48, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -48, opacity: 0 }} style={{ display: 'flex' }}>
              <ActivityBar active={activePanel} onChange={id => setActivePanel(id)} hasResult={isGenerating || appStage === 'result'} />
              <div className="control-panel" style={{ width: sidebarWidth }}>
                <div className="section-label" style={{ padding: '12px 14px 6px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
                  {SIDEBAR_LABELS[activePanel] || 'PANEL'}
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {activePanel === 'explorer' && <SidebarExplorer />}
                  {activePanel === 'dna'      && <DesignDNA />}
                </div>
              </div>
              <div onMouseDown={startResizing} style={{ width: 4, cursor: 'col-resize', background: 'transparent', zIndex: 10, marginLeft: -2, transition: 'background 0.2s' }} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace Canvas */}
        <div className="canvas-panel">
          <AnimatePresence mode="wait">
            {!generatedHtml && !isGenerating && (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="empty-canvas">
                {/* Background Flair for empty state */}
                <div style={{ position: 'absolute', top: '10%', left: '20%', width: 300, height: 300, background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)', filter: 'blur(60px)', opacity: 0.4 }} />
                <div style={{ position: 'absolute', bottom: '10%', right: '20%', width: 400, height: 400, background: 'radial-gradient(circle, var(--teal-soft) 0%, transparent 70%)', filter: 'blur(80px)', opacity: 0.3 }} />

                <div style={{ width: '100%', maxWidth: 640, zIndex: 5, padding: 20 }}>
                  {!uploadedImage ? (
                    <div style={{ textAlign: 'center' }}>
                      <h2 style={{ fontSize: 32, fontWeight: 900, marginBottom: 12, letterSpacing: '-0.04em' }}>Forge Your Vision</h2>
                      <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>Upload a reference screenshot to begin the AI assembly.</p>
                      <div className="glass" style={{ padding: 40, borderRadius: 24, border: '1px dashed var(--border-strong)', background: 'var(--bg-card-glass)' }}>
                        <UploadZone />
                      </div>
                    </div>
                  ) : (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                      <div style={{ alignSelf: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border)', padding: 12, borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 400, boxShadow: 'var(--shadow-xl)' }}>
                         <div style={{ width: '100%', height: 220, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', position: 'relative' }}>
                           <img src={uploadedImage?.dataUrl} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                           <button onClick={() => reset()} style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', borderRadius: 8, padding: '4px 8px', fontSize: 11, cursor: 'pointer', backdropFilter: 'blur(4px)' }}>Change Image</button>
                         </div>
                         <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'center' }}>{uploadedImage?.name}</span>
                      </div>

                      <div className="card" style={{ padding: 32, borderRadius: 24, background: 'var(--bg-card)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Zap size={16} color="white" />
                          </div>
                          <h3 style={{ fontSize: 18, fontWeight: 700 }}>Customize your generation</h3>
                        </div>

                        <div className="vibe-grid" style={{ marginBottom: 24 }}>
                          {VIBES.map(v => (
                            <div key={v.id} onClick={() => setSelectedVibe(v.id)} className={`vibe-pill ${selectedVibe === v.id ? 'selected' : ''}`}>
                              <span className="vibe-pill-emoji">{v.emoji}</span>
                              <span className="vibe-pill-label">{v.label}</span>
                            </div>
                          ))}
                        </div>

                        <div style={{ marginBottom: 24 }}>
                          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>How do you want the website to be?</label>
                          <div style={{ position: 'relative' }}>
                            <textarea 
                              value={userInstructions}
                              onChange={e => setUserInstructions(e.target.value)}
                              placeholder="e.g. Add a hero section with a giant red button, make it dark themed..."
                              style={{ width: '100%', height: 80, borderRadius: 12, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '12px 14px', resize: 'none', fontSize: 13.5, fontFamily: 'inherit' }}
                            />
                            <div style={{ position: 'absolute', bottom: 10, right: 12, color: 'var(--text-placeholder)' }}><Send size={14} /></div>
                          </div>
                        </div>

                        <button onClick={handleForge} className="btn btn-primary btn-full btn-lg" style={{ height: 50, fontSize: 15 }}>
                          <Wand2 size={18} /> Forge Website
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {isGenerating && (
              <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="empty-canvas">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, zIndex: 5 }}>
                  <div style={{ width: 90, height: 90, position: 'relative' }}>
                    <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'conic-gradient(from 0deg, var(--accent), var(--sky), var(--green), var(--accent))', animation: 'spin 1.5s linear infinite', padding: 4 }}>
                      <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--bg-base)' }} />
                    </div>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Code2 size={28} className="gradient-text" />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>Forging your interface...</h3>
                    <p style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>{Math.round(generationProgress)}% complete</p>
                  </div>
                  <div className="progress-track" style={{ width: 300 }}>
                    <div className="progress-fill" style={{ width: `${generationProgress}%` }} />
                  </div>
                </div>
              </motion.div>
            )}

            {generatedHtml && !isGenerating && (
              <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <LivePreview />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Refinement Panel */}
        <AnimatePresence>
          {isWorkspaceVisible && (
            <motion.div initial={{ x: 320, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 320, opacity: 0 }} style={{ width: 320, flexShrink: 0, background: 'var(--bg-surface)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
              <RefineChat />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showExportModal && <CodeExport key="export-modal" />}
      </AnimatePresence>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────
// APP ROOT
// ─────────────────────────────────────────────────────────────────────
export default function App() {
  const { appStage, setAppStage } = useStore()
  const [theme, setTheme] = useState(() => localStorage.getItem('pf-theme') || 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pf-theme', theme)
  }, [theme])

  const handleToggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light')

  const isIntro = appStage === 'intro'

  return (
    <div style={{ 
      minHeight: '100vh', 
      height: isIntro ? 'auto' : '100vh', 
      overflowY: isIntro ? 'auto' : 'hidden',
      overflowX: 'hidden'
    }}>
      <AnimatePresence mode="wait">
        {isIntro ? (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95, filter: 'blur(5px)' }} transition={{ duration: 0.4 }}>
            <IntroPage onStart={() => setAppStage('upload')} />
          </motion.div>
        ) : (
          <motion.div key="ide" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ height: '100vh' }} transition={{ duration: 0.5, type: 'spring', damping: 20 }}>
            <IDEApp theme={theme} onToggleTheme={handleToggleTheme} onReset={() => setAppStage('intro')} />
          </motion.div>
        )}
      </AnimatePresence>

      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-md)',
            boxShadow: 'var(--shadow-lg)',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            fontWeight: 500
          }
        }}
      />
    </div>
  )
}
