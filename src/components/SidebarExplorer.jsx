import { Monitor, FileCode2 } from 'lucide-react'
import useStore from '../store/useStore'

export default function SidebarExplorer() {
  const { generatedHtml, setActiveTab, activeTab } = useStore()
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '10px 12px 4px' }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
          WORKSPACE
        </span>
      </div>
      <div style={{ padding: '4px 8px', fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {generatedHtml ? (
          <>
            <button
              onClick={() => setActiveTab('preview')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 6,
                background: activeTab === 'preview' ? 'var(--accent-soft)' : 'transparent',
                color: activeTab === 'preview' ? 'var(--accent)' : 'var(--text-secondary)', 
                border: 'none', cursor: 'pointer', textAlign: 'left',
                transition: 'all 120ms ease',
              }}
            >
              <Monitor size={14} /> preview.html
            </button>
            <button
              onClick={() => setActiveTab('code')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 6,
                background: activeTab === 'code' ? 'var(--accent-soft)' : 'transparent',
                color: activeTab === 'code' ? 'var(--accent)' : 'var(--text-secondary)', 
                border: 'none', cursor: 'pointer', textAlign: 'left',
                transition: 'all 120ms ease',
              }}
            >
              <FileCode2 size={14} /> code.html
            </button>
          </>
        ) : (
          <div style={{ color: 'var(--text-placeholder)', fontSize: 12, padding: '4px 8px', fontStyle: 'italic' }}>
            No files available
          </div>
        )}
      </div>
    </div>
  )
}
