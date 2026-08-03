import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import { TOOLS } from '../../lib/tools'
import styles from './StatusBar.module.css'

export function StatusBar() {
  const zoom = useEditorStore((s) => s.zoom)
  const hasBaseImage = useEditorStore((s) => s.hasBaseImage)
  const hasDocument = useEditorStore((s) => s.hasDocument)
  const originalWidth = useEditorStore((s) => s.originalWidth)
  const originalHeight = useEditorStore((s) => s.originalHeight)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const activeTool = useEditorStore((s) => s.activeTool)
  const selection = useEditorStore((s) => s.selection)
  const unsavedChanges = useEditorStore((s) => s.unsavedChanges)

  const toolLabel = TOOLS.find((t) => t.id === activeTool)?.label ?? 'Select'

  return (
    <footer className={styles.bar}>
      <div className={styles.group}>
        <span>Tool: {toolLabel}</span>
        {hasDocument && (
          <span>
            Original: {originalWidth}×{originalHeight}px
          </span>
        )}
        {hasBaseImage && (
          <span>
            Canvas: {canvasWidth}×{canvasHeight}px
          </span>
        )}
        {selection && (
          <span>
            Selection: {selection.width}×{selection.height} @ ({selection.x}, {selection.y})
          </span>
        )}
      </div>
      <div className={styles.group}>
        {hasDocument && <span className={unsavedChanges ? styles.unsaved : styles.saved}>{unsavedChanges ? 'Unsaved changes' : 'All changes saved'}</span>}
        <button className={styles.zoomButton} onClick={() => editorEngine.zoomOut()} aria-label="Zoom out">
          <Icon name="zoom-out" size={14} />
        </button>
        <span className={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
        <button className={styles.zoomButton} onClick={() => editorEngine.zoomIn()} aria-label="Zoom in">
          <Icon name="zoom-in" size={14} />
        </button>
        <button className={styles.textLink} onClick={() => editorEngine.fitToWorkspace()}>
          Fit
        </button>
      </div>
    </footer>
  )
}
