import { useCallback, useEffect, useRef, useState } from 'react'
import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import { Button } from '../Button/Button'
import styles from './CanvasWorkspace.module.css'

export function CanvasWorkspace() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const hasDocument = useEditorStore((s) => s.hasDocument)
  const hasBaseImage = useEditorStore((s) => s.hasBaseImage)
  const zoom = useEditorStore((s) => s.zoom)
  const dottedBackgroundVisible = useEditorStore((s) => s.dottedBackgroundVisible)
  const activeTool = useEditorStore((s) => s.activeTool)

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return
    editorEngine.setImportErrorHandler(setImportError)
    editorEngine.attach(canvasRef.current, containerRef.current)
    return () => editorEngine.dispose()
  }, [])

  const handleFiles = useCallback((files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    void editorEngine.loadImageFromFile(file)
  }, [])

  const dotSize = Math.max(10, Math.min(28, 16 * zoom))
  const dotOpacity = Math.min(0.55, 0.22 + zoom * 0.12)
  const dotColor = `rgba(140, 137, 150, ${dotOpacity})`

  return (
    <div className={styles.workspace}>
      <div
        ref={containerRef}
        className={styles.stage}
        style={
          dottedBackgroundVisible
            ? {
                backgroundImage: `radial-gradient(${dotColor} 1.2px, transparent 1.2px)`,
                backgroundSize: `${dotSize}px ${dotSize}px`,
              }
            : undefined
        }
        onDragOver={(e) => {
          e.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragActive(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <canvas ref={canvasRef} />

        {!hasDocument && (
          <div className={styles.emptyState}>
            <div className={styles.illustration} aria-hidden="true">
              <Icon name="image" size={40} />
            </div>
            <h2 className={styles.emptyTitle}>Drop a photo here to start editing</h2>
            <p className={styles.emptySubtitle}>PNG, JPG, JPEG, or WebP · processed locally, never uploaded</p>
            <Button variant="primary" onClick={() => fileInputRef.current?.click()}>
              <Icon name="upload" size={16} /> Upload image
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              className={styles.hiddenInput}
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
        )}

        {dragActive && (
          <div className={styles.dropOverlay}>
            <div className={styles.dropBadge}>
              <Icon name="upload" size={22} /> Drop to upload
            </div>
          </div>
        )}

        {importError && (
          <div className={styles.errorToast} role="alert">
            {importError}
            <button onClick={() => setImportError(null)} aria-label="Dismiss error">
              <Icon name="close" size={14} />
            </button>
          </div>
        )}
      </div>

      {(activeTool === 'crop' || activeTool === 'blur') && hasBaseImage && (
        <div className={styles.actionBar}>
          <span className={styles.actionLabel}>
            {activeTool === 'crop' ? 'Adjust the crop boundary, then apply.' : 'Position the region to blur or pixelate.'}
          </span>
          <div className={styles.actionButtons}>
            <Button
              variant="ghost"
              onClick={() => (activeTool === 'crop' ? editorEngine.setTool('select') : editorEngine.cancelBlurRegion())}
            >
              Cancel
            </Button>
            {activeTool === 'blur' && (
              <Button variant="secondary" onClick={() => editorEngine.applyBlurRegion('blur')}>
                Apply blur
              </Button>
            )}
            <Button
              variant="primary"
              onClick={() =>
                activeTool === 'crop' ? editorEngine.applyCrop() : editorEngine.applyBlurRegion('pixelate')
              }
            >
              <Icon name="check" size={15} /> {activeTool === 'crop' ? 'Apply crop' : 'Apply pixelate'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
