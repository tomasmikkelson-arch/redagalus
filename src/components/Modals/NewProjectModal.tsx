import { useState } from 'react'
import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { PRESET_SIZES, type FitMode } from '../../lib/presets'
import styles from './NewProjectModal.module.css'

export function NewProjectModal() {
  const closeModal = useEditorStore((s) => s.closeModal)
  const hasDocument = useEditorStore((s) => s.hasDocument)
  const [selectedId, setSelectedId] = useState<string>('custom')
  const [customWidth, setCustomWidth] = useState(1080)
  const [customHeight, setCustomHeight] = useState(1080)
  const [fitMode, setFitMode] = useState<FitMode>('fit')

  const preset = PRESET_SIZES.find((p) => p.id === selectedId)
  const width = preset?.width ?? customWidth
  const height = preset?.height ?? customHeight

  const createBlank = () => {
    if (hasDocument && !confirm('Start a new blank project? Unsaved changes to the current project will be lost.')) return
    editorEngine.newBlankProject(width, height)
    closeModal()
  }

  const applyToPhoto = () => {
    editorEngine.applyPresetToImage(width, height, fitMode)
    closeModal()
  }

  return (
    <Modal
      title="New project & resize presets"
      onClose={closeModal}
      width={520}
      footer={
        <>
          <Button variant="ghost" onClick={closeModal}>
            Cancel
          </Button>
          {hasDocument && (
            <Button variant="secondary" onClick={applyToPhoto}>
              Fit current photo
            </Button>
          )}
          <Button variant="primary" onClick={createBlank}>
            Create blank canvas
          </Button>
        </>
      }
    >
      <div className={styles.grid}>
        {PRESET_SIZES.map((p) => (
          <button
            key={p.id}
            className={`${styles.presetCard} ${selectedId === p.id ? styles.presetCardActive : ''}`}
            onClick={() => setSelectedId(p.id)}
          >
            <span className={styles.presetLabel}>{p.label}</span>
            <span className={styles.presetSize}>
              {p.width} × {p.height}
            </span>
          </button>
        ))}
        <button
          className={`${styles.presetCard} ${selectedId === 'custom' ? styles.presetCardActive : ''}`}
          onClick={() => setSelectedId('custom')}
        >
          <span className={styles.presetLabel}>Custom size</span>
          <span className={styles.presetSize}>Enter dimensions</span>
        </button>
      </div>

      {selectedId === 'custom' && (
        <div className={styles.customRow}>
          <label className={styles.customField}>
            <span>Width</span>
            <input type="number" value={customWidth} min={16} max={8000} onChange={(e) => setCustomWidth(Number(e.target.value))} />
          </label>
          <label className={styles.customField}>
            <span>Height</span>
            <input type="number" value={customHeight} min={16} max={8000} onChange={(e) => setCustomHeight(Number(e.target.value))} />
          </label>
        </div>
      )}

      {hasDocument && (
        <div className={styles.fitRow}>
          <span className={styles.fitLabel}>How should the current photo fit?</span>
          <div className={styles.fitOptions}>
            {(['fit', 'fill', 'stretch'] as FitMode[]).map((mode) => (
              <button
                key={mode}
                className={`${styles.fitButton} ${fitMode === mode ? styles.fitButtonActive : ''}`}
                onClick={() => setFitMode(mode)}
              >
                {mode === 'fit' ? 'Fit (no crop)' : mode === 'fill' ? 'Fill (crop to fill)' : 'Stretch'}
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}
