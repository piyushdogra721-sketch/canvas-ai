import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Loader2, Download, ArrowRight, Wand2 } from 'lucide-react'
import { Toaster } from 'react-hot-toast'
import useStore from './store/useStore'
import { generateFromImage } from './api/client'

import Header from './components/Header'
import ApiKeyModal from './components/ApiKeyModal'
import UploadZone from './components/UploadZone'
import VibeSelector from './components/VibeSelector'
import DesignDNA from './components/DesignDNA'
import LivePreview from './components/LivePreview'
import ChatBar from './components/ChatBar'
import CodeExport from './components/CodeExport'

// ── Hero Landing (empty state) ─────────────────────────────────────────────
function LandingHero() {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '40px 24px', textAlign: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Radial gradient bg */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'radial-gradient(ellipse 800px 600px at 50% 40%, rgba(124,58,237,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <motion.div
        style={{ position: 'relative', zIndex: 1, maxWidth: 680 }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 28 }}
        >
          <span className="badge badge-violet" style={{ fontSize: 12, padding: '5px 14px' }}>
            <Wand2 size={12} /> AI-Powered Screenshot-to-Code
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20, letterSpacing: '-0.03em' }}
        >
          Drop a screenshot,{' '}
          <span className="gradient-text">get a live website</span>
          {' '}instantly.
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.5 }}
          style={{ fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 48, maxWidth: 520, margin: '0 auto 48px' }}
        >
          Upload any UI inspiration from Pinterest, Dribbble, or anywhere. Our AI extracts the design DNA and generates functional HTML/CSS code in seconds.
        </motion.p>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 48 }}
        >
          {[
            { icon: '🧬', text: 'Design DNA Extraction' },
            { icon: '⚡', text: 'Live Preview' },
            { icon: '💬', text: 'Chat Refinement' },
            { icon: '📦', text: 'One-Click Export' },
          ].map(f => (
            <span key={f.text} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--text-secondary)',
            }}>
              {f.icon} {f.text}
            </span>
          ))}
        </motion.div>

        {/* Arrow down hint */}
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ color: 'var(--text-muted)', fontSize: 13 }}
        >
          ↓ Upload your screenshot below
        </motion.div>
      </motion.div>
    </div>
  )
}

// ── Generate Button ────────────────────────────────────────────────────────
function GenerateButton() {
  const {
    uploadedImage, selectedVibe, apiKeys,
    setAppStage, setIsGenerating, setGeneratedHtml,
    addDnaItem, clearDnaItems, setGenerationProgress,
    setShowApiKeyModal, appStage, isGenerating,
  } = useStore()

  const canGenerate = uploadedImage && apiKeys.gemini && apiKeys.groq && !isGenerating

  const handleGenerate = async () => {
    if (!uploadedImage) return
    if (!apiKeys.gemini || !apiKeys.groq) {
      setShowApiKeyModal(true)
      return
    }

    clearDnaItems()
    setGeneratedHtml('')
    setAppStage('generating')
    setIsGenerating(true)
    setGenerationProgress(10)

    let progress = 10
    const progressInterval = setInterval(() => {
      if (progress < 85) {
        progress += Math.random() * 8
        setGenerationProgress(Math.min(progress, 85))
      }
    }, 600)

    await generateFromImage({
      imageBase64: uploadedImage.base64,
      mimeType: uploadedImage.type,
      vibe: selectedVibe,
      apiKeys,
      onDnaItem: (item) => {
        addDnaItem(item)
        setGenerationProgress(Math.min(progress + 5, 90))
      },
      onHtmlChunk: () => {},
      onComplete: (html) => {
        clearInterval(progressInterval)
        setGenerationProgress(100)
        setGeneratedHtml(html)
        setAppStage('result')
        setIsGenerating(false)
      },
      onError: (msg) => {
        clearInterval(progressInterval)
        setIsGenerating(false)
        setAppStage(appStage === 'generating' ? 'upload' : appStage)
        alert('Error: ' + msg)
      },
    })
  }

  return (
    <motion.button
      id="generate-btn"
      className="btn btn-primary btn-lg"
      style={{ width: '100%', marginTop: 16 }}
      disabled={!uploadedImage || isGenerating}
      onClick={handleGenerate}
      whileHover={canGenerate ? { scale: 1.02 } : {}}
      whileTap={canGenerate ? { scale: 0.98 } : {}}
    >
      {isGenerating ? (
        <>
          <Loader2 size={18} style={{ animation: 'spin-slow 0.8s linear infinite' }} />
          Forging your website...
        </>
      ) : (
        <>
          <Zap size={18} fill="white" />
          Forge Website
          <ArrowRight size={16} />
        </>
      )}
    </motion.button>
  )
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const { appStage, showApiKeyModal, showExportModal, setShowExportModal, generatedHtml } = useStore()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-base)' }}>
      {/* Background grid */}
      <div className="bg-grid" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />

      {/* Header */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <Header />
      </div>

      {/* Main Content */}
      <main style={{ flex: 1, position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column' }}>
        <AnimatePresence mode="wait">

          {/* ── UPLOAD STAGE ── */}
          {appStage === 'upload' && (
            <motion.div
              key="upload-stage"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
            >
              <LandingHero />

              {/* Upload Panel */}
              <div style={{ maxWidth: 600, width: '100%', margin: '0 auto', padding: '0 24px 48px' }}>
                <div className="card" style={{ padding: 24 }}>
                  <UploadZone />
                  <div style={{ marginTop: 20 }}>
                    <VibeSelector />
                  </div>
                  <GenerateButton />
                </div>
              </div>
            </motion.div>
          )}

          {/* ── GENERATING STAGE ── */}
          {appStage === 'generating' && (
            <motion.div
              key="generating-stage"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{
                flex: 1, display: 'grid',
                gridTemplateColumns: '380px 1fr',
                gap: 0, maxWidth: 1400, width: '100%', margin: '0 auto',
                padding: 24, minHeight: 'calc(100vh - 60px)',
              }}
            >
              {/* Left */}
              <div style={{ paddingRight: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                <div className="card" style={{ padding: 20 }}>
                  <UploadZone />
                  <div style={{ marginTop: 16 }}>
                    <VibeSelector />
                  </div>
                  <GenerateButton />
                </div>
                <DesignDNA />
              </div>

              {/* Right */}
              <div className="card" style={{ overflow: 'hidden', minHeight: 500 }}>
                <LivePreview />
              </div>
            </motion.div>
          )}

          {/* ── RESULT STAGE ── */}
          {appStage === 'result' && (
            <motion.div
              key="result-stage"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{
                flex: 1, display: 'grid',
                gridTemplateColumns: '380px 1fr',
                gap: 0, maxWidth: 1400, width: '100%', margin: '0 auto',
                padding: 24, minHeight: 'calc(100vh - 60px)',
              }}
            >
              {/* Left panel */}
              <div style={{ paddingRight: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 0 }}>
                <div className="card" style={{ padding: 20, marginBottom: 0 }}>
                  <UploadZone />
                  <div style={{ marginTop: 16 }}>
                    <VibeSelector />
                  </div>
                  <GenerateButton />
                </div>
                <DesignDNA />
                <ChatBar />

                {/* Export button */}
                <motion.button
                  id="export-btn"
                  className="btn btn-primary btn-lg"
                  style={{ marginTop: 16, width: '100%' }}
                  onClick={() => setShowExportModal(true)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Download size={18} />
                  Export Code
                </motion.button>
              </div>

              {/* Right panel */}
              <div className="card" style={{ overflow: 'hidden', minHeight: 500 }}>
                <LivePreview />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      {showApiKeyModal && <ApiKeyModal />}
      {showExportModal && <CodeExport />}

      {/* Toast */}
      <Toaster position="bottom-right" />
    </div>
  )
}
