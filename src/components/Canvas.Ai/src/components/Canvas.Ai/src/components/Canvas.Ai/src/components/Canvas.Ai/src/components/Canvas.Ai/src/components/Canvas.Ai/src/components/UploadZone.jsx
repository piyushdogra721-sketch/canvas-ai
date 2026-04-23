import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, ImageIcon, X, CheckCircle, FileImage } from 'lucide-react'
import useStore from '../store/useStore'

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export default function UploadZone() {
  const { uploadedImage, setUploadedImage, clearImage, appStage } = useStore()
  const [error, setError] = useState('')

  const onDrop = useCallback((accepted, rejected) => {
    setError('')
    if (rejected.length > 0) {
      const r = rejected[0]
      if (r.errors[0]?.code === 'file-too-large') setError('File too large. Max 8MB.')
      else if (r.errors[0]?.code === 'file-invalid-type') setError('Only image files accepted.')
      else setError('Invalid file.')
      return
    }
    if (accepted.length === 0) return

    const file = accepted[0]
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target.result
      const base64 = dataUrl.split(',')[1]
      setUploadedImage({ base64, dataUrl, name: file.name, size: file.size, type: file.type })
    }
    reader.readAsDataURL(file)
  }, [setUploadedImage])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
    maxSize: 8 * 1024 * 1024,
    multiple: false,
    disabled: appStage === 'generating',
  })

  const borderColor = isDragReject
    ? 'rgba(239,68,68,0.7)'
    : isDragActive
    ? 'var(--accent-cyan)'
    : uploadedImage
    ? 'rgba(124,58,237,0.5)'
    : 'var(--border)'

  const bgColor = isDragActive
    ? 'rgba(6,182,212,0.05)'
    : 'transparent'

  return (
    <div style={{ width: '100%' }}>
      <AnimatePresence mode="wait">
        {!uploadedImage ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div
              {...getRootProps()}
              id="upload-dropzone"
              style={{
                border: `2px dashed ${borderColor}`,
                borderRadius: 16,
                padding: '48px 24px',
                textAlign: 'center',
                cursor: 'pointer',
                background: bgColor,
                transition: 'all 0.25s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <input {...getInputProps()} id="file-input" />

              {/* Animated glow when dragging */}
              <AnimatePresence>
                {isDragActive && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{
                      position: 'absolute', inset: 0,
                      background: 'radial-gradient(ellipse at center, rgba(6,182,212,0.12) 0%, transparent 70%)',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </AnimatePresence>

              <motion.div
                animate={isDragActive ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
                style={{
                  width: 64, height: 64, borderRadius: 16,
                  background: isDragActive ? 'rgba(6,182,212,0.15)' : 'rgba(124,58,237,0.1)',
                  border: `1px solid ${isDragActive ? 'rgba(6,182,212,0.3)' : 'rgba(124,58,237,0.2)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                }}
              >
                {isDragActive
                  ? <ImageIcon size={28} color="var(--accent-cyan)" />
                  : <Upload size={28} color="var(--accent-violet-light)" />
                }
              </motion.div>

              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                {isDragActive ? 'Drop it!' : 'Drop a screenshot here'}
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                or click to browse • PNG, JPG, WebP • Max 8MB
              </p>

              <div className="flex items-center justify-center gap-4" style={{ flexWrap: 'wrap' }}>
                {['Landing Page', 'Dashboard', 'Mobile App', 'Portfolio'].map((tag) => (
                  <span key={tag} className="badge badge-violet">{tag}</span>
                ))}
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  style={{ fontSize: 13, color: '#F87171', marginTop: 12, fontWeight: 500 }}
                >
                  {error}
                </motion.p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card"
            style={{ overflow: 'hidden' }}
          >
            {/* Preview Image */}
            <div style={{ position: 'relative', aspectRatio: '16/9', overflow: 'hidden', background: 'var(--bg-input)' }}>
              <img
                src={uploadedImage.dataUrl}
                alt="Uploaded screenshot"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {/* Overlay */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(10,10,15,0.8) 0%, transparent 50%)',
              }} />

              {/* Remove button */}
              {appStage !== 'generating' && (
                <motion.button
                  className="btn btn-sm"
                  style={{
                    position: 'absolute', top: 10, right: 10,
                    background: 'rgba(0,0,0,0.6)', color: '#fff',
                    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)',
                    padding: '5px 10px'
                  }}
                  onClick={clearImage}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                >
                  <X size={13} /> Remove
                </motion.button>
              )}

              {/* File info at bottom */}
              <div style={{ position: 'absolute', bottom: 10, left: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileImage size={14} color="rgba(255,255,255,0.7)" />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
                  {uploadedImage.name}
                </span>
                <span className="badge badge-violet" style={{ fontSize: 10 }}>
                  {formatBytes(uploadedImage.size)}
                </span>
              </div>
            </div>

            {/* Success row */}
            <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={16} color="#4ADE80" />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                Screenshot uploaded — ready to forge!
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
