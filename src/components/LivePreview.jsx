import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Monitor, FileCode2, RefreshCw, Copy, Maximize2, Sparkles, MousePointer2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import useStore from '../store/useStore'

export default function LivePreview() {
  const { 
    generatedHtml, activeTab, setActiveTab, 
    isRefining, isGenerating,
    selectedElement, setSelectedElement, clearSelectedElement
  } = useStore()
  
  const iframeRef = useRef(null)
  const [isFlashing, setIsFlashing] = useState(false)
  const prevHtmlRef = useRef('')

  // 1. IMPROVED INSPECTOR SCRIPT
  const INSPECTOR_SCRIPT = `
    (function() {
      let selectedEl = null;
      let hoverEl = null;

      const style = document.createElement('style');
      style.textContent = \`
        .pf-inspector-highlight {
          outline: 2px dashed #4F46E5 !important;
          outline-offset: -2px !important;
          cursor: crosshair !important;
        }
        .pf-inspector-selected {
          outline: 2px solid #4F46E5 !important;
          outline-offset: -2px !important;
          background: rgba(79, 70, 229, 0.05) !important;
        }
      \`;
      document.head.appendChild(style);

      function getBestSelector(el) {
        if (el.id) return '#' + el.id;
        if (el.tagName === 'BODY') return 'body';
        let path = el.tagName.toLowerCase();
        if (el.className && typeof el.className === 'string') {
          const cls = el.className.split(/\\s+/).filter(c => c && !c.startsWith('pf-'))[0];
          if (cls) path += '.' + cls;
        }
        return path;
      }

      document.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (selectedEl) selectedEl.classList.remove('pf-inspector-selected');
        
        const el = e.target;
        selectedEl = el;
        el.classList.add('pf-inspector-selected');

        window.parent.postMessage({
          type: 'element-selected',
          selector: getBestSelector(el),
          tag: el.tagName.toLowerCase(),
          text: el.innerText.slice(0, 60).trim() + (el.innerText.length > 60 ? '...' : '')
        }, '*');
      }, true);

      document.addEventListener('mouseover', (e) => {
        if (e.target.classList.contains('pf-inspector-selected')) return;
        e.target.classList.add('pf-inspector-highlight');
      }, true);

      document.addEventListener('mouseout', (e) => {
        e.target.classList.remove('pf-inspector-highlight');
      }, true);

      // Listen for clear selection from parent
      window.addEventListener('message', (e) => {
        if (e.data.type === 'clear-selection' && selectedEl) {
          selectedEl.classList.remove('pf-inspector-selected');
          selectedEl = null;
        }
      });
    })();
  `;

  useEffect(() => {
    if (generatedHtml && generatedHtml !== prevHtmlRef.current) {
      setIsFlashing(true)
      setTimeout(() => setIsFlashing(false), 400)
      prevHtmlRef.current = generatedHtml
      clearSelectedElement()
    }
  }, [generatedHtml])

  const injectInspector = () => {
    if (!iframeRef.current || activeTab !== 'preview') return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;
    
    // Remove if already exists
    const existing = doc.querySelector('#pf-inspector-script');
    if (existing) existing.remove();

    const script = doc.createElement('script');
    script.id = 'pf-inspector-script';
    script.textContent = INSPECTOR_SCRIPT;
    doc.body.appendChild(script);
  }

  // Handle messages from iframe
  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data.type === 'element-selected') {
        setSelectedElement({
          selector: e.data.selector,
          tag: e.data.tag,
          text: e.data.text
        });
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setSelectedElement]);

  // Sync clear selection to iframe
  useEffect(() => {
    if (!selectedElement && iframeRef.current) {
      iframeRef.current.contentWindow?.postMessage({ type: 'clear-selection' }, '*');
    }
  }, [selectedElement]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedHtml)
    toast.success('Copied to clipboard')
  }

  const handleRefresh = () => {
    if (!iframeRef.current) return
    iframeRef.current.srcdoc = ''
    requestAnimationFrame(() => { 
      if (iframeRef.current) {
        iframeRef.current.srcdoc = generatedHtml;
        setTimeout(injectInspector, 150);
      }
    })
  }

  const handleFullscreen = () => {
    const blob = new Blob([generatedHtml], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-base)' }}>
      {/* Content wrapper */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* Flash overlay */}
        <AnimatePresence>
          {isFlashing && (
            <motion.div initial={{ opacity: 0.3 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
              style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'var(--accent-soft)', pointerEvents: 'none' }} />
          )}
        </AnimatePresence>

        {generatedHtml ? (
          <AnimatePresence mode="wait">
            {activeTab === 'preview' ? (
              <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: '100%' }}>
                <iframe
                  ref={iframeRef}
                  id="live-preview-iframe"
                  srcDoc={generatedHtml}
                  onLoad={injectInspector}
                  sandbox="allow-scripts allow-same-origin"
                  style={{ width: '100%', height: '100%', border: 'none', background: '#fff' }}
                  title="Live Preview"
                />
                
                {/* Visual indicator for selection mode */}
                <div style={{ position: 'absolute', bottom: 16, right: 16, pointerEvents: 'none' }}>
                  <div style={{ 
                    padding: '6px 12px', borderRadius: 20, background: 'rgba(255,255,255,0.9)', 
                    border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)',
                    display: 'flex', alignItems: 'center', gap: 6
                  }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)' }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Inspector Active
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ height: '100%', overflow: 'auto', padding: '16px 20px', background: 'var(--bg-sidebar)' }}
              >
                <div className="code-view" style={{ background: '#fff' }}>
                  <code>{generatedHtml}</code>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        ) : (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
             <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}>
               <Monitor size={48} color="var(--border-strong)" strokeWidth={1} />
             </motion.div>
             <p style={{ marginTop: 16, fontSize: 14, color: 'var(--text-muted)' }}>Upload a design to start building</p>
          </div>
        )}
      </div>
    </div>
  )
}

