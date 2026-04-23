import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import useStore from '../store/useStore'

const VIBES = [
  { id: 'auto',        emoji: '🎨', label: 'Auto-Detect',    description: 'Let AI read the image' },
  { id: 'minimalist',  emoji: '🌑', label: 'Minimalist',     description: 'Clean, whitespace-heavy' },
  { id: 'bold',        emoji: '🔥', label: 'Bold & Vibrant', description: 'High contrast, vivid colors' },
  { id: 'glassmorphism',emoji: '🪟', label: 'Glassmorphism', description: 'Blur, translucency, depth' },
  { id: 'corporate',   emoji: '🏢', label: 'Corporate',      description: 'Professional, structured' },
  { id: 'cyberpunk',   emoji: '🎮', label: 'Cyberpunk',      description: 'Neon, dark, futuristic' },
  { id: 'brutalist',   emoji: '⚡', label: 'Brutalist',      description: 'Raw, bold, unconventional' },
]

export default function VibeSelector() {
  const { selectedVibe, setSelectedVibe, appStage } = useStore()
  const current = VIBES.find(v => v.id === selectedVibe) || VIBES[0]

  return (
    <div style={{ width: '100%' }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 8 }}>
        Style Vibe
      </label>

      <div style={{ position: 'relative' }}>
        <select
          id="vibe-selector"
          value={selectedVibe}
          onChange={(e) => setSelectedVibe(e.target.value)}
          disabled={appStage === 'generating'}
          style={{
            width: '100%',
            background: 'var(--bg-input)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            fontSize: 14,
            fontWeight: 500,
            padding: '10px 40px 10px 16px',
            cursor: 'pointer',
            outline: 'none',
            transition: 'border-color 0.2s ease',
          }}
        >
          {VIBES.map(v => (
            <option key={v.id} value={v.id} style={{ background: '#13131F' }}>
              {v.emoji} {v.label} — {v.description}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          color="var(--text-muted)"
          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        />
      </div>

      {/* Visual vibe pills */}
      <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
        {VIBES.map(v => (
          <motion.button
            key={v.id}
            onClick={() => appStage !== 'generating' && setSelectedVibe(v.id)}
            style={{
              padding: '4px 10px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 600,
              cursor: appStage === 'generating' ? 'not-allowed' : 'pointer',
              border: `1px solid ${selectedVibe === v.id ? 'var(--accent-violet)' : 'var(--border)'}`,
              background: selectedVibe === v.id ? 'rgba(124,58,237,0.2)' : 'transparent',
              color: selectedVibe === v.id ? 'var(--accent-violet-light)' : 'var(--text-muted)',
              transition: 'all 0.15s ease',
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {v.emoji} {v.label}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
