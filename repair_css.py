import os

path = 'src/index.css'
if not os.path.exists(path):
    print(f'File not found: {path}')
    exit(1)

with open(path, 'rb') as f:
    raw = f.read()

# Remove null bytes if they exist
if b'\x00' in raw:
    raw = raw.replace(b'\x00', b'')

try:
    content = raw.decode('utf-8')
except UnicodeDecodeError:
    content = raw.decode('latin-1')

marker = '.ml-auto { margin-left: auto; }'
idx = content.find(marker)

if idx != -1:
    good_part = content[:idx + len(marker)]
    
    new_mobile_block = """
/* ============================================================
   MOBILE RESPONSIVENESS & BUG FIXES
   ============================================================ */
@media (max-width: 900px) {
  .topbar { padding: 0 12px; }
  .topbar .desktop-links { display: none !important; }

  /* Hero Refinement */
  .hero-title {
    font-size: 42px !important;
    line-height: 1.1 !important;
  }
  .hero-content {
    padding: 60px 20px !important;
  }

  /* Layout Stacking */
  .vibe-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}

@media (max-width: 600px) {
  .hero-title { font-size: 34px !important; }
  .vibe-grid { grid-template-columns: 1fr !important; }
  .split-layout { flex-direction: column; }
  .control-panel {
    width: 100% !important;
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}

/* Ensure global horizontal overflow prevention */
body, html {
  max-width: 100vw;
  overflow-x: hidden;
}
"""
    final_content = good_part + '\n' + new_mobile_block
    with open(path, 'w', encoding='utf-8') as f:
        f.write(final_content)
    print('Successfully repaired index.css')
else:
    print('Could not find marker in content')
