import { motion } from 'framer-motion'
import useStore from '../store/useStore'

const VIBES = [
  { id: 'auto',          label: 'Auto',      emoji: '✨', color: '#A78BFA' },
  { id: 'minimalist',    label: 'Minimal',   emoji: '◻️', color: '#94A3B8' },
  { id: 'glassmorphism', label: 'Glass',     emoji: '🫧', color: '#67E8F9' },
  { id: 'neon',          label: 'Neon',      emoji: '⚡', color: '#FACC15' },
  { id: 'corporate',     label: 'SaaS',      emoji: '💼', color: '#60A5FA' },
  { id: 'brutalist',     label: 'Brutal',    emoji: '🧱', color: '#F97316' },
  { id: 'retro',         label: 'Retro',     emoji: '📼', color: '#FB7185' },
  { id: 'nature',        label: 'Nature',    emoji: '🌿', color: '#4ADE80' },
  { id: 'luxury',        label: 'Luxury',    emoji: '💎', color: '#E879F9' },
]

export default function VibeSelector() {
  const { selectedVibe, setSelectedVibe } = useStore()

  return (
    <div className="vibe-grid">
      {VIBES.map((v, i) => {
        const isSelected = selectedVibe === v.id
        return (
          <motion.button
            key={v.id}
            id={`vibe-${v.id}`}
            className={`vibe-pill ${isSelected ? 'selected' : ''}`}
            onClick={() => setSelectedVibe(v.id)}
            type="button"
            whileHover={{ y: -3, scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3 }}
            style={isSelected ? {
              borderColor: 'transparent',
              boxShadow: `0 0 0 1.5px ${v.color}60, 0 4px 20px ${v.color}30`,
              background: `${v.color}12`,
            } : {}}
          >
            <motion.span
              className="vibe-pill-emoji"
              animate={isSelected ? { scale: [1, 1.3, 1] } : { scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              {v.emoji}
            </motion.span>
            <span
              className="vibe-pill-label"
              style={isSelected ? {
                color: v.color,
                WebkitTextFillColor: 'initial',
                background: 'none',
              } : {}}
            >
              {v.label}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
