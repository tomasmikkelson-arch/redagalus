import { useMemo, useState } from 'react'
import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { Icon } from '../icons/Icon'
import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import styles from './ExportModal.module.css'

export function ExportModal() {
  const closeModal = useEditorStore((s) => s.closeModal)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const imageName = useEditorStore((s) => s.imageName)
  const exportFormatHint = useEditorStore((s) => s.exportFormatHint)

  const [format, setFormat] = useState<'png' | 'jpeg' | 'webp'>(exportFormatHint)
  const [quality, setQuality] = useState(0.92)
  const [width, setWidth] = useState(canvasWidth)
  const [height, setHeight] = useState(canvasHeight)
  const [lockAspect, setLockAspect] = useState(true)
  const [transparentBackground, setTransparentBackground] = useState(true)
  const [fileName, setFileName] = useState(() => (imageName ? imageName.replace(/\.[^.]+$/, '') : 'redagalus-export'))

  const aspect = canvasWidth / (canvasHeight || 1)

  const previewUrl = useMemo(() => {
    return editorEngine.exportDataURL({ format, quality, width: canvasWidth, height: canvasHeight, transparentBackground })
  }, [format, quality, canvasWidth, canvasHeight, transparentBackground])

  const updateWidth = (value: number) => {
    setWidth(value)
    if (lockAspect) setHeight(Math.round(value / aspect))
  }

  const updateHeight = (value: number) => {
    setHeight(value)
    if (lockAspect) setWidth(Math.round(value * aspect))
  }

  const download = () => {
    const extension = format === 'jpeg' ? 'jpg' : format
    editorEngine.downloadImage(`${fileName || 'redagalus-export'}.${extension}`, {
      format,
      quality,
      width,
      height,
      transparentBackground,
    })
    closeModal()
  }

  return (
    <Modal title="Export image" onClose={closeModal} width={620}>
      <div className={styles.layout}>
        <div className={styles.preview}>
          {previewUrl && <img src={previewUrl} alt="Export preview" className={styles.previewImage} />}
          <span className={styles.previewCaption}>
            Preview reflects the final export — no tool cursors, selection handles, or workspace background.
          </span>
        </div>

        <div className={styles.form}>
          <div className={styles.field}>
            <span className={styles.label}>Format</span>
            <div className={styles.formatGroup}>
              {(['png', 'jpeg', 'webp'] as const).map((f) => (
                <button
                  key={f}
                  className={`${styles.formatButton} ${format === f ? styles.formatButtonActive : ''}`}
                  onClick={() => setFormat(f)}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {format !== 'png' && (
            <div className={styles.field}>
              <span className={styles.label}>Quality — {Math.round(quality * 100)}%</span>
              <input type="range" min={0.4} max={1} step={0.02} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            </div>
          )}

          {format === 'png' && (
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={transparentBackground}
                onChange={(e) => setTransparentBackground(e.target.checked)}
              />
              Transparent background
            </label>
          )}

          <div className={styles.dimensionsRow}>
            <label className={styles.field}>
              <span className={styles.label}>Width</span>
              <input type="number" value={width} onChange={(e) => updateWidth(Number(e.target.value))} />
            </label>
            <button
              className={styles.lockButton}
              onClick={() => setLockAspect((v) => !v)}
              aria-label={lockAspect ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
              aria-pressed={lockAspect}
            >
              <Icon name={lockAspect ? 'lock-aspect' : 'unlock-aspect'} size={16} />
            </button>
            <label className={styles.field}>
              <span className={styles.label}>Height</span>
              <input type="number" value={height} onChange={(e) => updateHeight(Number(e.target.value))} />
            </label>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>File name</span>
            <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} />
          </label>

          <Button variant="primary" onClick={download} className={styles.downloadButton}>
            <Icon name="download" size={16} /> Download {format.toUpperCase()}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
