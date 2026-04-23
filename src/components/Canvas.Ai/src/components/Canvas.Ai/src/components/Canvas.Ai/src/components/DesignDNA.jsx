import { motion, AnimatePresence } from 'framer-motion'
import { Dna, Loader2 } from 'lucide-react'
import useStore from '../store/useStore'

const DNA_COLORS = [
  'var(--accent-violet-light)',
  'var(--accent-cyan)',
  '#F472B6',
  '#FBBF24',
  '#4ADE80',
  '#60A5FA',
]

function DnaItemRow({ item, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.12, type: 'spring', stiffness: 250, damping: 18 }}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '10px 14px',
        borderRadius: 10,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid var(--border)',
        marginBottom: 8,
      }}
    >
      {/* Color dot */}
      <div style={{
        width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0,
        background: DNA_COLORS[index % DNA_COLORS.length],
        boxShadow: `0 0 6px ${DNA_COLORS[index % DNA_COLORS.length]}`,
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: 2 }}>
          {item.label}
        </span>
        <span style={{
          fontSize: 13, color: 'var(--text-primary)', fontWeight: 500,
          fontFamily: item.isCode ? 'var(--font-mono)' : 'inherit',
          wordBreak: 'break-all',
        }}>
          {item.value}
        </span>
      </div>

      {/* Icon */}
      <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
    </motion.div>
  )
}

export default function DesignDNA() {
  const { dnaItems, isGenerating, generationProgress } = useStore()

  if (!isGenerating && dnaItems.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
      style={{ padding: '20px', marginTop: 16 }}
    >
      {/* Header */}
      <div className="flex items-center gap-3" style={{ marginBottom: 16 }}>
        <motion.div
          style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'rgba(124,58,237,0.15)',
            border: '1px solid rgba(124,58,237,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          animate={{ rotate: isGenerating ? 360 : 0 }}
          transition={{ duration: 2, repeat: isGenerating ? Infinity : 0, ease: 'linear' }}
        >
          <Dna size={16} color="var(--accent-violet-light)" />
        </motion.div>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
            Design DNA
          </h3>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {isGenerating ? 'Extracting design properties...' : `${dnaItems.length} properties found`}
          </p>
        </div>

        {isGenerating && (
          <motion.div
            style={{ marginLeft: 'auto' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 size={16} color="var(--accent-violet-light)" />
          </motion.div>
        )}
      </div>

      {/* Progress bar */}
      {isGenerating && (
        <div style={{
          height: 3, background: 'rgba(255,255,255,0.06)',
          borderRadius: 2, marginBottom: 16, overflow: 'hidden',
        }}>
          <motion.div
            style={{ height: '100%', background: 'var(--grad-primary)', borderRadius: 2 }}
            animate={{ width: `${generationProgress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      )}

      {/* DNA Items */}
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        <AnimatePresence>
          {dnaItems.map((item, i) => (
            <DnaItemRow key={i} item={item} index={i} />
          ))}
        </AnimatePresence>

        {isGenerating && dnaItems.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[1, 2, 3].map(i => (
              <div key={i} className="shimmer" style={{ height: 52, borderRadius: 10, background: 'rgba(255,255,255,0.03)' }} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
