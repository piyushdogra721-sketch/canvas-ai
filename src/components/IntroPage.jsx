import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useScroll, useTransform, useInView, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import {
  Zap, ArrowRight, Sparkles, Globe, Code2, MessageSquare,
  Upload, CheckCircle2, Cpu, Layers, MousePointer,
  Menu, X, ChevronDown, Play, Shield,
} from 'lucide-react'

// ── Magnetic button hook ───────────────────────────────────
function useMagnetic(strength = 0.35) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 20 })
  const sy = useSpring(y, { stiffness: 200, damping: 20 })

  const onMove = (e) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    x.set((e.clientX - cx) * strength)
    y.set((e.clientY - cy) * strength)
  }
  const onLeave = () => { x.set(0); y.set(0) }
  return { ref, sx, sy, onMove, onLeave }
}

// ── Animate when in view ───────────────────────────────────
function FadeIn({ children, delay = 0, y = 24, style = {} }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, delay, ease: [0.23, 1, 0.32, 1] }}
      style={style}
    >
      {children}
    </motion.div>
  )
}

// ── Animated Counter ───────────────────────────────────────
function Counter({ to, suffix = '', prefix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!inView) return
    let start = 0
    const iv = setInterval(() => {
      start += to / 80
      if (start >= to) { setCount(to); clearInterval(iv) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(iv)
  }, [inView, to])
  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>
}

// ── Floating orb ───────────────────────────────────────────
function Orb({ style }) {
  return (
    <motion.div
      animate={{ y: [0, -30, 0], scale: [1, 1.04, 1], opacity: [0.5, 0.7, 0.5] }}
      transition={{ duration: 6 + Math.random() * 4, repeat: Infinity, ease: 'easeInOut' }}
      style={{
        position: 'absolute', borderRadius: '50%',
        filter: 'blur(60px)', pointerEvents: 'none',
        ...style
      }}
    />
  )
}

// ── Marquee strip ──────────────────────────────────────────
const MARQUEE_ITEMS = ['Dribbble designs','Figma mockups','Pinterest boards','App screenshots','Landing pages','Dashboard UIs','E-commerce layouts','Portfolio sites','SaaS products','Mobile apps']
function Marquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS]
  return (
    <div style={{ overflow: 'hidden', width: '100%', padding: '16px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        style={{ display: 'flex', gap: 0, width: 'max-content' }}
      >
        {doubled.map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, paddingInline: 28, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>{item}</span>
            <span style={{ color: 'var(--border-strong)', fontSize: 16 }}>✦</span>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

// ── NAVBAR ─────────────────────────────────────────────────
const NAV_LINKS = [
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Technology', href: '#tech' },
  { label: 'FAQ', href: '#faq' },
]

function Navbar({ onStart }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const mag = useMagnetic(0.4)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  const scrollTo = (href) => {
    setMenuOpen(false)
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.nav
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 62, padding: '0 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrolled ? 'var(--glass-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(22px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(22px)' : 'none',
        borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        transition: 'all 320ms ease',
      }}
    >
      {/* Logo */}
      <motion.div
        style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'default' }}
        whileHover={{ scale: 1.02 }}
      >
        <motion.div
          whileHover={{ rotate: [0, -12, 12, 0] }}
          transition={{ duration: 0.5 }}
          style={{
            width: 34, height: 34, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 16px var(--accent-glow)',
          }}
        >
          <Zap size={16} color="white" fill="white" />
        </motion.div>
        <span style={{ fontSize: 16.5, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
          Canvas
        </span>
        <span style={{
          padding: '2px 7px', borderRadius: 20,
          background: 'var(--accent-soft)', color: 'var(--text-accent)',
          fontSize: 9.5, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
          border: '1px solid var(--border-accent)',
        }}>AI</span>
      </motion.div>

      {/* Nav links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {NAV_LINKS.map(l => (
          <button key={l.label} onClick={() => scrollTo(l.href)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 13.5, fontWeight: 500, color: 'var(--text-secondary)',
              padding: '7px 13px', borderRadius: 9, fontFamily: 'var(--font-sans)',
              transition: 'all 140ms ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--bg-input)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'none' }}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button className="btn btn-ghost btn-sm" style={{ fontSize: 13, color: 'var(--text-muted)' }}
          onClick={() => scrollTo('#demo')}>
          See demo
        </button>

        {/* ── Premium Get Started button ── */}
        <motion.div
          ref={mag.ref}
          onMouseMove={mag.onMove}
          onMouseLeave={mag.onLeave}
          style={{ x: mag.sx, y: mag.sy, position: 'relative' }}
        >
          {/* Glow ring */}
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.08, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute', inset: -2, borderRadius: 14,
              background: 'linear-gradient(135deg, var(--accent), var(--teal))',
              filter: 'blur(6px)', zIndex: -1,
            }}
          />
          <motion.button
            id="nav-start-btn"
            onClick={onStart}
            whileTap={{ scale: 0.95 }}
            style={{
              position: 'relative',
              display: 'inline-flex', alignItems: 'center', gap: 7,
              padding: '8px 18px', borderRadius: 11,
              background: 'linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)',
              color: '#fff',
              fontSize: 13.5, fontWeight: 700, letterSpacing: '-0.01em',
              border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
              boxShadow: '0 4px 18px var(--accent-glow)',
              transition: 'all 180ms ease',
            }}
          >
            <Sparkles size={13} />
            Get Started
            <ArrowRight size={12} />
          </motion.button>
        </motion.div>

        {/* mobile toggle */}
        <button className="btn btn-ghost btn-icon btn-sm" id="mobile-menu-btn"
          onClick={() => setMenuOpen(v => !v)}
          style={{ display: 'none' }}>
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            style={{
              position: 'absolute', top: 62, left: 0, right: 0,
              background: 'var(--bg-card)', borderBottom: '1px solid var(--border)',
              padding: '12px 24px 16px', display: 'flex', flexDirection: 'column', gap: 3,
            }}
          >
            {NAV_LINKS.map(l => (
              <button key={l.label} onClick={() => scrollTo(l.href)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', padding: '10px 8px', borderRadius: 8, fontFamily: 'var(--font-sans)' }}>
                {l.label}
              </button>
            ))}
            <button className="btn btn-primary btn-sm" onClick={onStart} style={{ marginTop: 8, fontWeight: 600 }}>
              <Sparkles size={13} /> Get Started
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

// ── HERO ───────────────────────────────────────────────────
const CYCLING_WORDS = ['screenshot', 'Dribbble shot', 'Figma export', 'Pinterest pin', 'UI mockup']

function Hero({ onStart }) {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 500], [0, -90])
  const opacity = useTransform(scrollY, [0, 360], [1, 0])
  const [wordIdx, setWordIdx] = useState(0)

  useEffect(() => {
    const iv = setInterval(() => setWordIdx(i => (i + 1) % CYCLING_WORDS.length), 2400)
    return () => clearInterval(iv)
  }, [])

  const mag = useMagnetic(0.25)

  return (
    <section style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '100px 24px 80px', position: 'relative', overflow: 'hidden',
      textAlign: 'center',
    }}>
      {/* Animated orbs */}
      <Orb style={{ width: '50vw', height: '50vw', top: '-5%', left: '-10%', background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)' }} />
      <Orb style={{ width: '40vw', height: '40vw', bottom: '0%', right: '-8%', background: 'radial-gradient(circle, var(--teal-soft) 0%, transparent 70%)' }} />

      {/* Grid overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '56px 56px', opacity: 0.45,
        maskImage: 'radial-gradient(ellipse 90% 70% at 50% 40%, black 30%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 40%, black 30%, transparent 100%)',
      }} />

      <motion.div style={{ y, opacity, position: 'relative', zIndex: 1, maxWidth: 820 }}>
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          style={{ marginBottom: 32 }}
        >
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 18px', borderRadius: 20,
            background: 'var(--accent-soft)', color: 'var(--text-accent)',
            fontSize: 12.5, fontWeight: 600,
            border: '1px solid var(--border-accent)',
          }}>
            <motion.span animate={{ rotate: [0, 20, -10, 0] }} transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}>✨</motion.span>
            Pix Vision × Llama 3.3 70B
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }}
            />
          </span>
        </motion.div>

        {/* Headline with cycling word */}
        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.75, ease: [0.23, 1, 0.32, 1] }}
          style={{
            fontSize: 'clamp(44px, 7.5vw, 84px)',
            fontWeight: 900, lineHeight: 1.0,
            letterSpacing: '-0.045em', color: 'var(--text-primary)',
            marginBottom: 28,
          }}
        >
          Drop any{' '}
          <span style={{ display: 'inline-grid', verticalAlign: 'bottom' }}>
            <AnimatePresence>
              <motion.span
                key={wordIdx}
                initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                style={{
                  gridArea: '1 / 1',
                  background: 'linear-gradient(135deg, var(--accent) 20%, var(--teal) 80%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {CYCLING_WORDS[wordIdx]}
              </motion.span>
            </AnimatePresence>
          </span>
          <br />get a live website.
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.33, duration: 0.6 }}
          style={{ fontSize: 19, lineHeight: 1.7, color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto 48px' }}
        >
          AI reverse-engineers any design's visual DNA — colors, layouts, typography — and ships fully coded HTML/CSS in seconds.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.46, duration: 0.5 }}
          style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 68 }}
        >
          <motion.div ref={mag.ref} onMouseMove={mag.onMove} onMouseLeave={mag.onLeave} style={{ x: mag.sx, y: mag.sy, position: 'relative' }}>
            <motion.div
              animate={{ opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              style={{
                position: 'absolute', inset: -3, borderRadius: 17,
                background: 'linear-gradient(135deg, var(--accent), var(--teal))',
                filter: 'blur(10px)', zIndex: -1,
              }}
            />
            <motion.button
              id="hero-start-btn"
              onClick={onStart}
              whileTap={{ scale: 0.96 }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '14px 36px', borderRadius: 14,
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)',
                color: '#fff', fontSize: 15.5, fontWeight: 700, letterSpacing: '-0.01em',
                border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                boxShadow: '0 6px 28px var(--accent-glow)',
                position: 'relative',
              }}
            >
              <Sparkles size={16} />
              Start Building — Free
              <ArrowRight size={15} />
            </motion.button>
          </motion.div>

          <motion.button
            className="btn btn-secondary"
            onClick={() => document.querySelector('#demo')?.scrollIntoView({ behavior: 'smooth' })}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            style={{ fontSize: 14.5, gap: 8, paddingInline: 26 }}
          >
            <Play size={13} style={{ fill: 'currentColor' }} /> Watch demo
          </motion.button>
        </motion.div>

        {/* App mockup */}
        <motion.div
          initial={{ opacity: 0, y: 48, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.62, duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
          style={{
            maxWidth: 860, margin: '0 auto',
            borderRadius: 18, overflow: 'hidden',
            border: '1px solid var(--border)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.06)',
            background: 'var(--bg-card)',
          }}
        >
          {/* Browser bar */}
          <div style={{
            height: 42, background: 'var(--bg-input)', borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: 8, paddingInline: 16,
          }}>
            {['#FF5F57', '#FFBD2E', '#27C840'].map((c, i) => (
              <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
            ))}
            <div style={{
              flex: 1, height: 24, borderRadius: 6, background: 'var(--bg-card)',
              border: '1px solid var(--border)', display: 'flex', alignItems: 'center',
              paddingInline: 10, gap: 5, marginInline: 12,
            }}>
              <Shield size={10} color="var(--text-muted)" />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>canvas.ai/studio</span>
            </div>
          </div>
          {/* Two-panel preview */}
          <div style={{ display: 'flex', height: 300 }}>
            {/* Left mock panel */}
            <div style={{ width: 210, background: 'var(--bg-sidebar)', borderRight: '1px solid var(--border)', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ height: 80, borderRadius: 10, background: 'var(--bg-input)', border: '1.5px dashed var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 5 }}>
                <Upload size={18} color="var(--text-muted)" />
                <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>Drop screenshot</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
                {['✨','◻️','🫧','⚡','💼','🧱'].map(e => (
                  <div key={e} style={{ height: 30, borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>{e}</div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', height: 34, borderRadius: 9, background: 'linear-gradient(135deg, var(--accent), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Zap size={11} color="white" fill="white" />
                <span style={{ fontSize: 12, color: '#fff', fontWeight: 700 }}>Forge Website</span>
              </div>
            </div>
            {/* Right mock canvas */}
            <div style={{ flex: 1, background: '#F7F8FA', position: 'relative', overflow: 'hidden' }}>
              <div style={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
                  {[60,45,50].map((w,i) => <div key={i} style={{ height: 8, borderRadius: 4, width: w, background: '#E2E8F0' }} />)}
                </div>
                <div style={{ height: 36, borderRadius: 8, width: '58%', background: 'linear-gradient(90deg, rgba(79,70,229,0.6), rgba(14,165,233,0.5))', marginBottom: 12 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
                  <div style={{ height: 12, borderRadius: 4, width: '82%', background: '#E2E8F0' }} />
                  <div style={{ height: 12, borderRadius: 4, width: '68%', background: '#EEF2FF' }} />
                </div>
                <div style={{ height: 38, borderRadius: 11, width: 130, background: 'linear-gradient(135deg, var(--accent), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 12.5, color: '#fff', fontWeight: 700 }}>Get Started →</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 22 }}>
                  {[0,1,2].map(i => <div key={i} style={{ height: 68, borderRadius: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(15,23,42,0.05)' }} />)}
                </div>
              </div>
              {/* Moving shimmer */}
              <motion.div
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'linear', repeatDelay: 2.5 }}
                style={{
                  position: 'absolute', inset: 0, pointerEvents: 'none',
                  background: 'linear-gradient(105deg, transparent 30%, rgba(79,70,229,0.04) 50%, transparent 70%)',
                }}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}
        style={{ position: 'absolute', bottom: 30, left: '50%', transform: 'translateX(-50%)', zIndex: 1 }}
      >
        <motion.button
          onClick={() => document.querySelector('#marquee')?.scrollIntoView({ behavior: 'smooth' })}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span style={{ fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll</span>
          <ChevronDown size={15} color="var(--text-muted)" />
        </motion.button>
      </motion.div>
    </section>
  )
}

// ── STATS ──────────────────────────────────────────────────
function Stats() {
  const STATS = [
    { value: 30, suffix: 's', prefix: '< ', label: 'Average generation time' },
    { value: 9,  suffix: ' vibes', prefix: '', label: 'Design styles' },
    { value: 100, suffix: '%', prefix: '', label: 'Privacy — keys stay local' },
    { value: 1, suffix: '-file export', prefix: '', label: 'Self-contained HTML output' },
  ]
  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      {STATS.map((s, i) => (
        <FadeIn key={s.label} delay={i * 0.07}>
          <div style={{ padding: '38px 28px', textAlign: 'center', borderRight: i < 3 ? '1px solid var(--border)' : 'none' }}>
            <p style={{ fontSize: 34, fontWeight: 900, letterSpacing: '-0.04em', marginBottom: 7, background: 'linear-gradient(135deg, var(--accent), var(--teal))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              <Counter to={s.value} suffix={s.suffix} prefix={s.prefix} />
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</p>
          </div>
        </FadeIn>
      ))}
    </section>
  )
}

// ── HOW IT WORKS ───────────────────────────────────────────
const STEPS = [
  { n: '01', color: 'var(--accent)',   icon: <Upload size={22} strokeWidth={1.5} />, title: 'Drop your inspiration', desc: 'Paste a URL, drag a file, or upload a screenshot. PNG, JPG, WebP — up to 8 MB. Any UI from any source.' },
  { n: '02', color: 'var(--teal)',     icon: <Cpu size={22} strokeWidth={1.5} />,    title: 'AI extracts design DNA', desc: 'Pix Vision identifies the full design system — color palettes, font choices, spacing grids, shadows, border radii, and component patterns.' },
  { n: '03', color: '#F472B6',         icon: <Code2 size={22} strokeWidth={1.5} />,  title: 'Live website generated', desc: 'Llama 3.3 writes semantic HTML with Tailwind CSS — complete with your custom design tokens — viewable in a live sandbox instantly.' },
  { n: '04', color: '#FBBF24',         icon: <MessageSquare size={22} strokeWidth={1.5} />, title: 'Refine with plain language', desc: '"Make the background darker." "Add a testimonials section." "Switch to a serif font." The AI applies edits surgically without breaking the rest.' },
]

function HowItWorks() {
  const [active, setActive] = useState(null)
  return (
    <section id="how" style={{ padding: '110px 24px', maxWidth: 1100, margin: '0 auto' }}>
      <FadeIn style={{ textAlign: 'center', marginBottom: 70 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 14px', borderRadius: 20, background: 'var(--teal-soft)', color: 'var(--teal)', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid rgba(13,148,136,0.2)', marginBottom: 20 }}>How it works</span>
        <h2 style={{ fontSize: 'clamp(30px, 4.5vw, 52px)', fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text-primary)', marginBottom: 16 }}>
          Screenshot → website<br />in four steps
        </h2>
        <p style={{ fontSize: 16.5, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
          End-to-end in your browser. No uploads to our servers. Your keys, your data.
        </p>
      </FadeIn>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {STEPS.map((step, i) => (
          <FadeIn key={step.n} delay={i * 0.09}>
            <motion.div
              className="card"
              onClick={() => setActive(active === i ? null : i)}
              whileHover={{ y: -5, boxShadow: `0 16px 48px rgba(0,0,0,0.1), 0 0 0 1.5px ${step.color}44` }}
              transition={{ duration: 0.22 }}
              style={{
                padding: '30px', cursor: 'pointer',
                borderColor: active === i ? step.color + '80' : 'var(--border)',
                boxShadow: active === i ? `0 0 0 2px ${step.color}44, var(--shadow-md)` : 'var(--shadow-sm)',
                transition: 'all 200ms ease', position: 'relative', overflow: 'hidden',
              }}
            >
              <div style={{ position: 'absolute', right: 18, top: 10, fontSize: 80, fontWeight: 900, color: 'var(--border)', lineHeight: 1, userSelect: 'none', pointerEvents: 'none', opacity: 0.7 }}>
                {step.n}
              </div>
              <div style={{ width: 46, height: 46, borderRadius: 13, background: `${step.color}14`, border: `1px solid ${step.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: step.color, marginBottom: 18 }}>
                {step.icon}
              </div>
              <h3 style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 10, letterSpacing: '-0.025em' }}>{step.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{step.desc}</p>

              {/* Active glow */}
              {active === i && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
                    background: `linear-gradient(90deg, ${step.color}, transparent)`,
                  }}
                />
              )}
            </motion.div>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}

// ── INTERACTIVE DEMO STRIP ──────────────────────────────────
function DemoStrip({ onStart }) {
  const commands = [
    'Make the background midnight blue',
    'Add a bold neon CTA section',
    'Use a serif font for headings',
    'Round all buttons to pill shape',
    'Add a glassmorphism card grid',
  ]
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const iv = setInterval(() => setIdx(i => (i + 1) % commands.length), 2200)
    return () => clearInterval(iv)
  }, [])

  return (
    <section id="demo" style={{ padding: '80px 24px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
        <FadeIn>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
            Refine anything, instantly
          </p>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '16px 20px', borderRadius: 16,
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-md)',
          }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, var(--accent), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Zap size={15} color="white" fill="white" />
            </div>
            <div style={{ flex: 1, textAlign: 'left', overflow: 'hidden' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 3, letterSpacing: '0.05em', textTransform: 'uppercase' }}>You type:</p>
              <div style={{ display: 'grid' }}>
                <AnimatePresence>
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35 }}
                    style={{ gridArea: '1 / 1', fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em', margin: 0 }}
                  >
                    "{commands[idx]}"
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--green)', flexShrink: 0 }}>
              <CheckCircle2 size={15} />
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>Applied live</span>
            </div>
          </div>

          <motion.button
            className="btn btn-primary"
            onClick={onStart}
            whileHover={{ scale: 1.04, boxShadow: '0 8px 32px var(--accent-glow)' }}
            whileTap={{ scale: 0.97 }}
            style={{ marginTop: 28, fontSize: 14.5, fontWeight: 700, paddingInline: 32, gap: 9 }}
          >
            <Sparkles size={15} />
            Try it yourself
            <ArrowRight size={14} />
          </motion.button>
        </FadeIn>
      </div>
    </section>
  )
}

// ── FEATURES ───────────────────────────────────────────────
const FEATURES = [
  { icon: <Globe size={20} strokeWidth={1.6} />, title: 'Any inspiration source', desc: 'Dribbble, Pinterest, Figma exports, product screenshots — if you can see it, we can code it.', tag: 'Input' },
  { icon: <Layers size={20} strokeWidth={1.6} />, title: 'Full design system output', desc: 'Tailwind config with your exact palette, typography, and spacing tokens. Not just HTML.', tag: 'Output' },
  { icon: <MousePointer size={20} strokeWidth={1.6} />, title: 'Chat-based iteration', desc: 'Describe changes in plain English. The AI keeps full context and applies edits precisely.', tag: 'Refine' },
  { icon: <CheckCircle2 size={20} strokeWidth={1.6} />, title: 'Self-contained export', desc: 'One .html file with everything embedded. Open in any browser, host anywhere.', tag: 'Export' },
  { icon: <Shield size={20} strokeWidth={1.6} />, title: 'Private by default', desc: 'Your API keys stay in sessionStorage. Cleared on tab close. Never touch our servers.', tag: 'Privacy' },
  { icon: <Sparkles size={20} strokeWidth={1.6} />, title: '9 design styles', desc: 'Minimal, Glass, Neon, SaaS, Brutalist, Retro, Nature, Luxury — or let AI pick from your image.', tag: 'Style' },
]

function Features() {
  return (
    <section id="features" style={{ padding: '110px 24px', background: 'var(--bg-base)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <FadeIn style={{ textAlign: 'center', marginBottom: 64 }}>
          <span style={{ display: 'inline-flex', gap: 6, padding: '4px 14px', borderRadius: 20, background: 'var(--accent-soft)', color: 'var(--text-accent)', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid var(--border-accent)', marginBottom: 20 }}>Features</span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 50px)', fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text-primary)', marginBottom: 14 }}>
            Built for the full journey.
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 440, margin: '0 auto' }}>
            From inspiration drop to deployed site — every step covered.
          </p>
        </FadeIn>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {FEATURES.map((f, i) => (
            <FadeIn key={f.title} delay={i * 0.07}>
              <motion.div className="card" whileHover={{ y: -6, boxShadow: 'var(--shadow-lg)' }} transition={{ duration: 0.2 }} style={{ padding: '26px', height: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--accent-soft)', border: '1px solid var(--border-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-accent)' }}>
                    {f.icon}
                  </div>
                  <span className="badge badge-neutral" style={{ fontSize: 10.5 }}>{f.tag}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.01em' }}>{f.title}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.65 }}>{f.desc}</p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── TECH ───────────────────────────────────────────────────
const TECH = [
  { name: 'Pix 1.5 Flash', role: 'Vision & DNA Extraction', desc: "Google's multimodal model deconstructs your screenshot into structured design properties.", badge: 'Vision', color: '#4285F4' },
  { name: 'Llama 3.3 70B', role: 'Code Generation & Refinement', desc: "Meta's flagship open model generates semantic HTML/Tailwind and handles iterative edits.", badge: 'Code Gen', color: '#0064E0' },
  { name: 'Tailwind CSS v3', role: 'Output Styling System', desc: 'All generated sites use Tailwind with a custom config embedding your extracted design tokens.', badge: 'Styling', color: '#06B6D4' },
  { name: 'Groq LPU', role: 'Ultra-Fast Inference', desc: "Groq's specialised hardware runs Llama 3.3 at up to 750 tokens/s — code appears in real time.", badge: 'Speed', color: '#F97316' },
]

function Technology() {
  return (
    <section id="tech" style={{ padding: '110px 24px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <FadeIn style={{ textAlign: 'center', marginBottom: 64 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 14px', borderRadius: 20, background: 'var(--green-soft)', color: 'var(--green)', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid rgba(5,150,105,0.2)', marginBottom: 20 }}>
            <Cpu size={11} /> Technology
          </span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 50px)', fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text-primary)', marginBottom: 14 }}>
            Right model for every job.
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 440, margin: '0 auto' }}>
            We didn't pick one model and hope for the best. We chose the best for each task.
          </p>
        </FadeIn>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {TECH.map((t, i) => (
            <FadeIn key={t.name} delay={i * 0.09}>
              <motion.div className="card" whileHover={{ y: -4, boxShadow: 'var(--shadow-md)' }} style={{ padding: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.color, boxShadow: `0 0 10px ${t.color}66` }} />
                  <span style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em' }}>{t.name}</span>
                  <span style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: 20, background: `${t.color}18`, color: t.color, fontSize: 10.5, fontWeight: 700, border: `1px solid ${t.color}33` }}>{t.badge}</span>
                </div>
                <p style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t.role}</p>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{t.desc}</p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── FAQ ────────────────────────────────────────────────────
const FAQS = [
  { q: 'Is it really free?', a: 'Yes. Bring your own API keys from Google (Pix) and Groq — both have generous free tiers. We never charge anything.' },
  { q: 'Where are my API keys stored?', a: "Only in your browser's sessionStorage. Cleared when you close the tab. Never sent to our servers — only directly to Google and Groq." },
  { q: 'How good is the generated code quality?', a: 'Clean, semantic HTML with a full Tailwind config. You can drop it straight into VS Code. No minification, no obfuscation.' },
  { q: 'Can I use it without a screenshot?', a: 'Yes! Skip the upload during onboarding. The AI generates from scratch based on your chosen type and design vibe.' },
  { q: 'What file formats work?', a: 'PNG, JPEG, WebP — up to 8 MB. Any aspect ratio. The vision model analyzes the full image.' },
  { q: 'Can it handle complex layouts?', a: 'Gemini Vision handles multi-column grids, hero sections, cards, navbars, sidebars, and more with strong spatial reasoning.' },
]

function FAQ() {
  const [open, setOpen] = useState(null)
  return (
    <section id="faq" style={{ padding: '110px 24px', background: 'var(--bg-base)', borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <FadeIn style={{ textAlign: 'center', marginBottom: 56 }}>
          <span style={{ display: 'inline-flex', gap: 6, padding: '4px 14px', borderRadius: 20, background: 'var(--accent-soft)', color: 'var(--text-accent)', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', border: '1px solid var(--border-accent)', marginBottom: 20 }}>FAQ</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 46px)', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.035em', marginBottom: 14 }}>Common questions</h2>
          <p style={{ fontSize: 15.5, color: 'var(--text-secondary)' }}>If yours isn't here, just start building — it's pretty intuitive.</p>
        </FadeIn>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {FAQS.map((faq, i) => (
            <FadeIn key={faq.q} delay={i * 0.04}>
              <motion.div className="card" style={{ overflow: 'hidden', cursor: 'pointer' }}
                onClick={() => setOpen(open === i ? null : i)}
                whileHover={{ borderColor: 'var(--border-strong)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 22px' }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{faq.q}</span>
                  <motion.div animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: 0.22 }} style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                    <ChevronDown size={17} />
                  </motion.div>
                </div>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: 'easeOut' }}
                    >
                      <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.7, padding: '0 22px 20px', borderTop: '1px solid var(--border)', paddingTop: 14 }}>{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── FINAL CTA ──────────────────────────────────────────────
function FinalCTA({ onStart }) {
  const mag = useMagnetic(0.3)
  return (
    <section style={{ padding: '110px 24px', position: 'relative', overflow: 'hidden', borderTop: '1px solid var(--border)' }}>
      <Orb style={{ width: '60vw', height: '60vw', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 68%)' }} />
      <FadeIn>
        <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: 'clamp(32px, 5.5vw, 62px)', fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text-primary)', marginBottom: 20 }}>
            Ready to build<br />
            <span style={{ background: 'linear-gradient(135deg, var(--accent), var(--teal))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              something real?
            </span>
          </h2>
          <p style={{ fontSize: 17, color: 'var(--text-secondary)', marginBottom: 44, lineHeight: 1.7 }}>
            Paste your API keys, drop a screenshot, and have a live website in seconds. No account, no credit card.
          </p>
          <motion.div ref={mag.ref} onMouseMove={mag.onMove} onMouseLeave={mag.onLeave} style={{ x: mag.sx, y: mag.sy, display: 'inline-block', position: 'relative' }}>
            <motion.div
              animate={{ opacity: [0.5, 0.9, 0.5], scale: [1, 1.06, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              style={{ position: 'absolute', inset: -4, borderRadius: 18, background: 'linear-gradient(135deg, var(--accent), var(--teal))', filter: 'blur(12px)', zIndex: -1 }}
            />
            <motion.button
              id="final-cta-btn"
              onClick={onStart}
              whileTap={{ scale: 0.96 }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '16px 42px', borderRadius: 15,
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)',
                color: '#fff', fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em',
                border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                boxShadow: '0 8px 32px var(--accent-glow)',
              }}
            >
              <Sparkles size={17} />
              Start Building — It's Free
              <ArrowRight size={16} />
            </motion.button>
          </motion.div>
        </div>
      </FadeIn>
    </section>
  )
}

// ── FOOTER ─────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border)', padding: '28px 48px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'var(--bg-sidebar)', flexWrap: 'wrap', gap: 14,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 24, height: 24, borderRadius: 6, background: 'linear-gradient(135deg, var(--accent), var(--teal))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap size={11} color="white" fill="white" />
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '-0.02em' }}>Canvas AI</span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>· MIT License · Open source</span>
      </div>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        {['Privacy', 'Terms', 'GitHub', 'Docs'].map(l => (
          <a key={l} href="#" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500, transition: 'color 140ms' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >{l}</a>
        ))}
      </div>
      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>© 2026 Canvas. Your keys. Your rules.</p>
    </footer>
  )
}

// ── MAIN ───────────────────────────────────────────────────
export default function IntroPage({ onStart }) {
  return (
    <div style={{ background: 'var(--bg-base)' }}>
      <Navbar onStart={onStart} />
      <Hero onStart={onStart} />
      <div id="marquee"><Marquee /></div>
      <Stats />
      <HowItWorks />
      <DemoStrip onStart={onStart} />
      <Features />
      <Technology />
      <FAQ />
      <FinalCTA onStart={onStart} />
      <Footer />
      <style>{`
        @media (max-width: 900px) {
          nav .desktop-links { display: none !important; }
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
