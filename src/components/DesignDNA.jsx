import { motion, AnimatePresence } from 'framer-motion'
import { Cpu, Loader2, Sparkles } from 'lucide-react'
import useStore from '../store/useStore'

const DOT_COLORS = ['#4F46E5','#0EA5E9','#10B981','#F59E0B','#EF4444','#8B5CF6']

function DnaRow({ item, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{ 
        display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 8px', 
        borderRadius: 6, background: 'var(--bg-sidebar)', border: '1px solid var(--border)',
        marginBottom: 4
      }}
    >
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: DOT_COLORS[index % DOT_COLORS.length], marginTop: 5, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 1, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</p>
        <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', wordBreak: 'break-all', lineHeight: 1.4 }}>{item.value}</p>
      </div>
      {item.icon && <span style={{ fontSize: 14, flexShrink: 0 }}>{item.icon}</span>}
    </motion.div>
  )
}

export default function DesignDNA() {
  const { dnaItems, isGenerating, generationProgress } = useStore()

  if (!isGenerating && dnaItems.length === 0) return (
    <div style={{ padding: 16, color: 'var(--text-placeholder)', fontSize: 12, textAlign: 'center' }}>
      Generate a website to see extracted design properties.
    </div>
  )

  return (
    <div style={{ padding: '8px 12px' }}>
      {isGenerating && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Cpu size={12} color="var(--accent)" className="animate-spin" />
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Analyzing Design…</span>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>{Math.round(generationProgress)}%</span>
          </div>
          <div style={{ height: 2, background: 'var(--border)', borderRadius: 9999, overflow: 'hidden' }}>
            <motion.div animate={{ width: `${generationProgress}%` }} transition={{ duration: 0.5 }}
              style={{ height: '100%', background: 'var(--grad-primary)', borderRadius: 9999 }} />
          </div>
        </div>
      )}
      
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <AnimatePresence>
          {dnaItems.map((item, i) => (
            <DnaRow key={i} item={item} index={i} />
          ))}
        </AnimatePresence>
        
        {isGenerating && dnaItems.length === 0 && (
           <div style={{ textAlign: 'center', padding: '20px 0' }}>
             <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                <Sparkles size={20} color="var(--text-placeholder)" />
             </motion.div>
             <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>Thinking...</p>
           </div>
        )}
      </div>
    </div>
  )
}

