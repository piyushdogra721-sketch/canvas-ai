import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap, ArrowRight, Upload, Image, X,
  CheckCircle2, Sparkles, ChevronRight,
} from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import useStore from '../store/useStore'

// ── Typewriter ──────────────────────────────────────────────
function TypedText({ text, speed = 18, onDone }) {
  const [shown, setShown] = useState('')
  const [done, setDone] = useState(false)
  const i = useRef(0)
  useEffect(() => {
    i.current = 0; setShown(''); setDone(false)
    const iv = setInterval(() => {
      i.current++
      setShown(text.slice(0, i.current))
      if (i.current >= text.length) { clearInterval(iv); setDone(true); onDone?.() }
    }, speed)
    return () => clearInterval(iv)
  }, [text])
  return <>{shown}{!done && <span style={{ display: 'inline-block', width: 2, height: '1em', background: 'var(--accent)', borderRadius: 1, marginLeft: 2, verticalAlign: 'text-bottom', animation: 'blink 1s step-end infinite' }} />}</>
}

// ── AI Bubble ───────────────────────────────────────────────
function AIBubble({ text, isLast, onTyped }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start', maxWidth: 580, margin: '0 auto 24px' }}
    >
      <motion.div
        whileHover={{ scale: 1.08, rotate: 5 }}
        style={{
          width: 36, height: 36, borderRadius: 11, flexShrink: 0, marginTop: 2,
          background: 'linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px var(--accent-glow)',
        }}
      >
        <Zap size={15} color="white" fill="white" />
      </motion.div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-accent)', marginBottom: 7, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Canvas AI
        </p>
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '4px 16px 16px 16px', padding: '14px 18px',
          fontSize: 15, lineHeight: 1.65, color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-sm)',
        }}>
          {isLast ? <TypedText text={text} onDone={onTyped} /> : text}
        </div>
      </div>
    </motion.div>
  )
}

// ── User Bubble ─────────────────────────────────────────────
function UserBubble({ text, emoji }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      style={{ display: 'flex', justifyContent: 'flex-end', maxWidth: 580, margin: '0 auto 24px' }}
    >
      <div style={{
        background: 'var(--accent)', color: '#fff',
        borderRadius: '16px 4px 16px 16px',
        padding: '12px 18px', fontSize: 15, lineHeight: 1.55,
        maxWidth: '78%', boxShadow: '0 4px 16px var(--accent-glow)',
      }}>
        {emoji && <span style={{ marginRight: 8 }}>{emoji}</span>}
        {text}
      </div>
    </motion.div>
  )
}

// ── Typing dots ─────────────────────────────────────────────
function TypingDots() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start', maxWidth: 580, margin: '0 auto 24px' }}
    >
      <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg, var(--accent), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px var(--accent-glow)' }}>
        <Zap size={15} color="white" fill="white" />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px 16px 16px 16px', padding: '14px 18px', boxShadow: 'var(--shadow-sm)' }}>
        {[0.1, 0.25, 0.4].map(d => (
          <motion.div key={d} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--text-muted)' }}
            animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 0.75, delay: d, repeat: Infinity }}
          />
        ))}
      </div>
    </motion.div>
  )
}

// ── Option grid (site types / vibes) ───────────────────────
function OptionGrid({ options, onSelect }) {
  const [selected, setSelected] = useState(null)
  const cols = options.length <= 4 ? 2 : 3

  const handle = (opt) => {
    setSelected(opt.id)
    setTimeout(() => onSelect(opt), 380)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      style={{ maxWidth: 580, margin: '0 auto 24px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 9 }}
    >
      {options.map((opt, i) => (
        <motion.button
          key={opt.id}
          initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.14 + i * 0.05, type: 'spring', stiffness: 320 }}
          onClick={() => handle(opt)}
          whileHover={selected ? {} : { scale: 1.03, y: -2, boxShadow: 'var(--shadow-md)' }}
          whileTap={selected ? {} : { scale: 0.97 }}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7,
            padding: '16px 12px', borderRadius: 14,
            border: selected === opt.id ? '2px solid var(--accent)' : '1.5px solid var(--border-strong)',
            background: selected === opt.id ? 'var(--accent-soft)' : 'var(--bg-card)',
            cursor: selected ? 'default' : 'pointer',
            fontFamily: 'var(--font-sans)',
            boxShadow: selected === opt.id ? '0 0 0 3px var(--accent-soft), var(--shadow-sm)' : 'var(--shadow-xs)',
            transition: 'all 160ms ease',
            position: 'relative', overflow: 'hidden',
          }}
        >
          {selected === opt.id && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ position: 'absolute', inset: 0, background: 'var(--accent-soft)', borderRadius: 12 }}
            />
          )}
          <span style={{ fontSize: 26, position: 'relative' }}>{opt.emoji}</span>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: selected === opt.id ? 'var(--text-accent)' : 'var(--text-secondary)', lineHeight: 1.3, textAlign: 'center', position: 'relative' }}>
            {opt.label}
          </span>
          {selected === opt.id && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ position: 'absolute', top: 7, right: 7 }}>
              <CheckCircle2 size={14} color="var(--accent)" />
            </motion.div>
          )}
        </motion.button>
      ))}
    </motion.div>
  )
}

// ── Upload / Drop zone ──────────────────────────────────────
function DropZone({ onUpload, onSkip }) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')

  const onDrop = useCallback((accepted, rejected) => {
    setError('')
    if (rejected.length) { setError('Only image files accepted, max 8 MB'); return }
    if (!accepted.length) return
    const f = accepted[0]
    const reader = new FileReader()
    reader.onload = e => {
      const dataUrl = e.target.result
      setFile({ base64: dataUrl.split(',')[1], dataUrl, name: f.name, size: f.size, type: f.type })
    }
    reader.readAsDataURL(f)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxSize: 8 * 1024 * 1024, multiple: false,
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 }}
      style={{ maxWidth: 580, margin: '0 auto 24px' }}
    >
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="drop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            {...getRootProps()}
            style={{
              border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--border-strong)'}`,
              borderRadius: 20, padding: '48px 32px',
              textAlign: 'center', cursor: 'pointer',
              background: isDragActive ? 'var(--accent-soft)' : 'var(--bg-card)',
              boxShadow: isDragActive ? '0 0 0 4px var(--accent-soft), var(--shadow-lg)' : 'var(--shadow-sm)',
              transition: 'all 220ms ease',
              position: 'relative', overflow: 'hidden',
            }}
          >
            <input {...getInputProps()} />

            {/* Animated background rings when dragging */}
            {isDragActive && (
              <>
                {[1,2,3].map(n => (
                  <motion.div key={n}
                    animate={{ scale: [1, 1.4 + n * 0.2], opacity: [0.3, 0] }}
                    transition={{ duration: 1.5, delay: n * 0.2, repeat: Infinity }}
                    style={{
                      position: 'absolute', top: '50%', left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: 80, height: 80, borderRadius: '50%',
                      border: '2px solid var(--accent)', pointerEvents: 'none',
                    }}
                  />
                ))}
              </>
            )}

            <motion.div
              animate={isDragActive ? { scale: 1.18, y: -6 } : { scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              style={{
                width: 72, height: 72, borderRadius: 20,
                background: isDragActive ? 'var(--accent-soft2)' : 'var(--bg-input)',
                border: `1.5px solid ${isDragActive ? 'var(--border-accent)' : 'var(--border-strong)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px', position: 'relative',
              }}
            >
              {isDragActive
                ? <Image size={28} color="var(--accent)" />
                : <Upload size={28} color="var(--text-muted)" strokeWidth={1.5} />
              }
            </motion.div>

            <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.02em' }}>
              {isDragActive ? 'Drop it right here!' : 'Drop your reference image'}
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>
              Dribbble, Pinterest, Figma, app screenshots — anything visual works.<br />
              <span style={{ color: 'var(--text-placeholder)' }}>PNG · JPG · WebP · Max 8 MB</span>
            </p>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 20px', borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-strong)', fontSize: 13.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
              <Upload size={14} />
              Browse files
            </div>

            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: 'var(--rose)', fontSize: 12.5, marginTop: 14, fontWeight: 500 }}>
                {error}
              </motion.p>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{ borderRadius: 20, overflow: 'hidden', border: '2px solid var(--accent)', boxShadow: '0 0 0 4px var(--accent-soft), var(--shadow-lg)' }}
          >
            <div style={{ position: 'relative', aspectRatio: '16/8', background: 'var(--bg-input)', overflow: 'hidden' }}>
              <img src={file.dataUrl} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 55%)' }} />
              <button onClick={() => setFile(null)}
                style={{
                  position: 'absolute', top: 12, right: 12,
                  background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: 8, padding: '5px 10px', color: '#fff',
                  cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-sans)',
                  display: 'flex', alignItems: 'center', gap: 4, backdropFilter: 'blur(8px)',
                }}
              >
                <X size={11} /> Remove
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'var(--bg-card)' }}>
              <CheckCircle2 size={15} color="var(--green)" />
              <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-secondary)' }}>
                {file.name.length > 32 ? file.name.slice(0, 32) + '…' : file.name}
              </span>
              <span className="badge badge-green" style={{ marginLeft: 'auto', fontSize: 10.5 }}>Ready</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action row */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        style={{ display: 'flex', gap: 10, marginTop: 14 }}
      >
        <motion.button
          className="btn btn-primary"
          style={{ flex: 1, fontSize: 14.5, fontWeight: 700, gap: 9 }}
          disabled={!file}
          onClick={() => file && onUpload(file)}
          whileHover={file ? { scale: 1.02, boxShadow: '0 6px 24px var(--accent-glow)' } : {}}
          whileTap={file ? { scale: 0.97 } : {}}
        >
          <Sparkles size={15} />
          Forge with this image
          <ArrowRight size={14} />
        </motion.button>
        <motion.button
          onClick={onSkip}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '9px 18px', borderRadius: 10, border: '1.5px solid var(--border-strong)',
            background: 'var(--bg-card)', color: 'var(--text-muted)',
            fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'var(--font-sans)', transition: 'all 140ms ease',
          }}
        >
          Skip <ChevronRight size={14} />
        </motion.button>
      </motion.div>
      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
        Or skip to let AI freestyle — you can add a reference later
      </p>
    </motion.div>
  )
}

// ── Step data ───────────────────────────────────────────────
const SITE_TYPES = [
  { id: 'landing',   emoji: '🚀', label: 'Landing Page' },
  { id: 'portfolio', emoji: '🎨', label: 'Portfolio' },
  { id: 'dashboard', emoji: '📊', label: 'Dashboard' },
  { id: 'ecommerce', emoji: '🛍️',  label: 'E-commerce' },
  { id: 'blog',      emoji: '✍️',  label: 'Blog' },
  { id: 'other',     emoji: '✨', label: 'Other' },
]
const VIBES = [
  { id: 'minimalist',    emoji: '◻️', label: 'Minimal' },
  { id: 'glassmorphism', emoji: '🫧', label: 'Glass' },
  { id: 'neon',          emoji: '⚡', label: 'Neon' },
  { id: 'corporate',     emoji: '💼', label: 'SaaS' },
  { id: 'brutalist',     emoji: '🧱', label: 'Brutalist' },
  { id: 'auto',          emoji: '🎲', label: 'Surprise me' },
]

// ── Step progress dots ───────────────────────────────────
function StepDots({ step }) {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <motion.div key={i}
          animate={{
            width: i < step ? 18 : i === step ? 10 : 6,
            background: i < step ? 'var(--accent)' : i === step ? 'var(--accent)' : 'var(--border-strong)',
            opacity: i === step ? 1 : i < step ? 0.6 : 0.35,
          }}
          transition={{ duration: 0.3 }}
          style={{ height: 6, borderRadius: 3 }}
        />
      ))}
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────
export default function OnboardingChat({ onComplete }) {
  const { setOnboarding, setSelectedVibe, setUploadedImage } = useStore()
  const [messages, setMessages] = useState([])
  const [step, setStep] = useState(0)     // 0:siteType, 1:vibe, 2:upload, 3:done
  const [typing, setTyping] = useState(true)
  const [siteTypeLabel, setSiteTypeLabel] = useState('website')
  const [vibeLabel, setVibeLabel] = useState('that')
  const bottomRef = useRef(null)
  const hasMounted = useRef(false)

  const AI_SCRIPT = [
    `Hey! 👋 I'm Canvas AI. Let's build something amazing together.\n\nFirst off — what kind of website are you making?`,
    `${siteTypeLabel} — great choice! 🎉\n\nNow let's find the right visual style. Which design vibe speaks to you?`,
    `${vibeLabel} vibes. I love it! ✨\n\nNow drop a screenshot of any design that inspires you — I'll extract its DNA and replicate the aesthetic. Or just skip and I'll freestyle.`,
  ]

  useEffect(() => {
    if (hasMounted.current) return
    hasMounted.current = true
    setMessages([{ type: 'ai', text: AI_SCRIPT[0], id: 'ai-0' }])
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const addAI = (text) => {
    setTyping(true)
    setMessages(m => [...m, { type: 'ai', text, id: `ai-${Date.now()}` }])
  }
  const addUser = (text, emoji) => {
    setMessages(m => [...m, { type: 'user', text, emoji, id: `user-${Date.now()}` }])
  }

  const handleSiteType = (opt) => {
    setSiteTypeLabel(opt.label)
    setOnboarding({ siteType: opt.id })
    addUser(opt.label, opt.emoji)
    setTimeout(() => {
      addAI(`${opt.label} — great choice! 🎉\n\nNow let's find the right visual style. Which design vibe speaks to you?`)
      setStep(1)
    }, 500)
  }

  const handleVibe = (opt) => {
    setVibeLabel(opt.label)
    setOnboarding({ vibe: opt.id })
    setSelectedVibe(opt.id)
    addUser(opt.label, opt.emoji)
    setTimeout(() => {
      addAI(`${opt.label} vibes. I love it! ✨\n\nNow drop a screenshot of any design that inspires you — I'll extract its DNA and replicate the look. Or skip and I'll freestyle.`)
      setStep(2)
    }, 500)
  }

  const handleUpload = (file) => {
    setUploadedImage(file)
    setOnboarding({ screenshot: file })
    addUser(`Uploaded "${file.name}"`, '📎')
    setStep(3)
    setTimeout(onComplete, 700)
  }

  const handleSkip = () => {
    addUser('Skipping — let AI freestyle! 🎲')
    setStep(3)
    setTimeout(onComplete, 700)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      background: 'var(--bg-base)', position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient blobs */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '55vw', height: '55vw', borderRadius: '50%', background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)', filter: 'blur(2px)' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '45vw', height: '45vw', borderRadius: '50%', background: 'radial-gradient(circle, var(--teal-soft) 0%, transparent 70%)' }} />
      </div>

      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', height: 62, flexShrink: 0,
        background: 'var(--glass-bg)', backdropFilter: 'blur(22px)',
        borderBottom: '1px solid var(--border)', position: 'relative', zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg, var(--accent), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px var(--accent-glow)' }}>
            <Zap size={14} color="white" fill="white" />
          </div>
          <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>Canvas</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>· Onboarding</span>
        </div>
        <StepDots step={step} />
      </div>

      {/* Content — centered column */}
      <div style={{
        flex: 1, overflowY: 'auto', position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ flex: 1, padding: '48px 24px 24px', maxWidth: 680, width: '100%', margin: '0 auto' }}>

          {/* Messages */}
          <AnimatePresence>
            {messages.map((msg, idx) => {
              if (msg.type === 'ai') return (
                <AIBubble key={msg.id} text={msg.text}
                  isLast={idx === messages.length - 1}
                  onTyped={() => setTyping(false)}
                />
              )
              if (msg.type === 'user') return (
                <UserBubble key={msg.id} text={msg.text} emoji={msg.emoji} />
              )
              return null
            })}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {typing && messages.length > 0 && messages[messages.length - 1].type === 'user' && (
              <TypingDots key="dots" />
            )}
          </AnimatePresence>

          {/* Options */}
          <AnimatePresence>
            {!typing && step === 0 && <OptionGrid key="opts-type" options={SITE_TYPES} onSelect={handleSiteType} />}
            {!typing && step === 1 && <OptionGrid key="opts-vibe" options={VIBES} onSelect={handleVibe} />}
            {!typing && step === 2 && <DropZone key="dropzone" onUpload={handleUpload} onSkip={handleSkip} />}
          </AnimatePresence>

          <div ref={bottomRef} style={{ paddingBottom: 32 }} />
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}
