import { FolderOpen, Cpu } from 'lucide-react'

export default function ActivityBar({ active, onChange, hasResult }) {
  const items = [
    { id: 'explorer', icon: <FolderOpen size={20} strokeWidth={1.5} />, label: 'Explorer' },
    ...(hasResult ? [
      { id: 'dna', icon: <Cpu size={20} strokeWidth={1.5} />, label: 'Design DNA' },
    ] : []),
  ]

  return (
    <div style={{
      width: 48, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center',
      paddingTop: 8, gap: 2,
      background: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border)',
    }}>
      {items.map(it => (
        <button
          key={it.id}
          title={it.label}
          onClick={() => onChange(it.id)}
          style={{
            width: 40, height: 40, borderRadius: 8,
            background: active === it.id ? 'var(--accent-soft)' : 'transparent',
            border: active === it.id ? '1px solid var(--border-accent)' : '1px solid transparent',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: active === it.id ? 'var(--accent)' : 'var(--text-muted)',
            transition: 'all 150ms ease',
            marginBottom: 2,
          }}
          onMouseEnter={e => { if (active !== it.id) e.currentTarget.style.color = 'var(--text-secondary)' }}
          onMouseLeave={e => { if (active !== it.id) e.currentTarget.style.color = 'var(--text-muted)' }}
        >
          {it.icon}
        </button>
      ))}
    </div>
  )
}
