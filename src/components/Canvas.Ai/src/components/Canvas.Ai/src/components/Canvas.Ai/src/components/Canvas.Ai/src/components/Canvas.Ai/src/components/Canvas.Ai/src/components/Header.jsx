import { motion } from 'framer-motion'
import { Zap, Key, RotateCcw } from 'lucide-react'
import useStore from '../store/useStore'

export default function Header() {
  const { appStage, setShowApiKeyModal, apiKeys, reset } = useStore()
  const hasKeys = apiKeys.gemini && apiKeys.groq

  return (
    <motion.header
      className="glass"
      style={{
        position: 'sticky', top: 0, zIndex: 40,
        borderBottom: '1px solid var(--border)',
        padding: '0 24px',
        height: 60,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <motion.div
          style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--grad-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)',
          }}
          whileHover={{ scale: 1.08, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          <Zap size={18} color="white" fill="white" />
        </motion.div>
        <div>
          <span className="gradient-text" style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>
            PixelForge
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8, fontWeight: 500 }}>
            Screenshot → Website
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Status Badge */}
        {hasKeys && (
          <div className="badge badge-green" style={{ marginRight: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80' }} />
            API Ready
          </div>
        )}

        {/* Reset Button (only during result) */}
        {appStage === 'result' && (
          <motion.button
            id="reset-btn"
            className="btn btn-ghost btn-sm"
            onClick={reset}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Start over"
          >
            <RotateCcw size={14} />
            New Project
          </motion.button>
        )}

        {/* API Key Button */}
        <motion.button
          id="api-key-btn"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowApiKeyModal(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Key size={14} />
          {hasKeys ? 'API Keys' : 'Add API Keys'}
        </motion.button>
      </div>
    </motion.header>
  )
}
