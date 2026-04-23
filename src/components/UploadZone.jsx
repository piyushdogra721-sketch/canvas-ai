import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, CheckCircle2, ImageIcon } from 'lucide-react'
import useStore from '../store/useStore'

function fmt(bytes) {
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
      const code = rejected[0].errors[0]?.code
      if (code === 'file-too-large') setError('Max file size is 8 MB.')
      else if (code === 'file-invalid-type') setError('Only image files accepted.')
      else setError('Invalid file.')
      return
    }
    if (!accepted.length) return
    const file = accepted[0]
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target.result
      setUploadedImage({
        base64: dataUrl.split(',')[1],
        dataUrl,
        name: file.name,
        size: file.size,
        type: file.type,
      })
    }
    reader.readAsDataURL(file)
  }, [setUploadedImage])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxSize: 8 * 1024 * 1024,
    multiple: false,
    disabled: appStage === 'generating',
  })

  return (
    <div style={{ width: '100%' }}>
      <AnimatePresence mode="wait">
        {!uploadedImage ? (
          <motion.div
            key="drop"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div
              {...getRootProps()}
              id="upload-dropzone"
              className={`upload-dropzone ${isDragActive ? 'dragging' : ''} ${isDragReject ? 'reject' : ''}`}
            >
              <input {...getInputProps()} id="file-input" />

              {/* Background gradient overlay on drag */}
              <AnimatePresence>
                {isDragActive && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{
                      position: 'absolute', inset: 0, borderRadius: 'inherit',
                      background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(236,72,153,0.08))',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Icon */}
              <motion.div
                animate={isDragActive
                  ? { scale: 1.2, y: -6, rotate: 5 }
                  : { scale: 1, y: 0, rotate: 0 }
                }
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: isDragActive
                    ? 'linear-gradient(135deg, rgba(139,92,246,0.25), rgba(236,72,153,0.2))'
                    : 'rgba(139,92,246,0.08)',
                  border: isDragActive
                    ? '1.5px solid rgba(139,92,246,0.6)'
                    : '1.5px solid rgba(139,92,246,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 14px',
                  position: 'relative', zIndex: 1,
                  boxShadow: isDragActive ? '0 0 24px rgba(139,92,246,0.3)' : 'none',
                }}
              >
                {isDragActive
                  ? <ImageIcon size={22} color="#A78BFA" />
                  : <Upload size={22} color="var(--text-muted)" />
                }
              </motion.div>

              <p style={{
                fontSize: 14, fontWeight: 700, marginBottom: 5,
                position: 'relative', zIndex: 1,
                background: isDragActive
                  ? 'linear-gradient(135deg, #A78BFA, #F472B6)'
                  : 'none',
                WebkitBackgroundClip: isDragActive ? 'text' : 'initial',
                WebkitTextFillColor: isDragActive ? 'transparent' : 'var(--text-primary)',
                backgroundClip: isDragActive ? 'text' : 'initial',
                color: isDragActive ? undefined : 'var(--text-primary)',
              }}>
                {isDragActive ? 'Drop it like it\'s hot 🔥' : 'Drop a screenshot here'}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', position: 'relative', zIndex: 1 }}>
                or{' '}
                <span style={{
                  fontWeight: 700, cursor: 'pointer',
                  background: 'linear-gradient(90deg, #A78BFA, #F472B6)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>browse files</span>
                {' '}· PNG, JPG, WebP · 8 MB
              </p>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  style={{ fontSize: 12, color: 'var(--rose)', marginTop: 8, fontWeight: 600, position: 'relative', zIndex: 1 }}
                >
                  ⚠️ {error}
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
            style={{
              borderRadius: 'var(--r-lg)',
              border: '1.5px solid rgba(139,92,246,0.25)',
              overflow: 'hidden',
              background: 'var(--bg-card)',
              boxShadow: '0 0 20px rgba(139,92,246,0.12)',
            }}
          >
            {/* Image preview */}
            <div style={{ position: 'relative', aspectRatio: '16/9', background: 'var(--bg-input)', overflow: 'hidden' }}>
              <img
                src={uploadedImage.dataUrl}
                alt="Uploaded"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {/* Gradient overlay */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(10,10,22,0.6) 0%, transparent 55%)',
              }} />

              {/* Remove button */}
              {appStage !== 'generating' && (
                <motion.button
                  className="btn btn-sm"
                  style={{
                    position: 'absolute', top: 8, right: 8,
                    background: 'rgba(0,0,0,0.6)', color: '#fff',
                    backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)',
                    padding: '4px 9px', borderRadius: 7,
                  }}
                  onClick={clearImage}
                  whileHover={{ scale: 1.05, background: 'rgba(244,63,94,0.7)' }}
                  whileTap={{ scale: 0.93 }}
                >
                  <X size={11} /> Remove
                </motion.button>
              )}

              {/* File info */}
              <div style={{ position: 'absolute', bottom: 8, left: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                  {uploadedImage.name.length > 18 ? uploadedImage.name.slice(0, 18) + '…' : uploadedImage.name}
                </span>
                <span style={{
                  padding: '2px 7px', borderRadius: 999, fontSize: 10, fontWeight: 700,
                  background: 'rgba(0,0,0,0.45)', color: 'rgba(255,255,255,0.75)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}>
                  {fmt(uploadedImage.size)}
                </span>
              </div>
            </div>

            {/* Status row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 12px' }}>
              <CheckCircle2 size={13} color="var(--green)" />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--green)' }}>
                Ready to forge!
              </span>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>
                {fmt(uploadedImage.size)}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
