import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import { Tooltip } from '../Tooltip/Tooltip'
import { TOOLS } from '../../lib/tools'
import styles from './Toolbar.module.css'

export function Toolbar() {
  const activeTool = useEditorStore((s) => s.activeTool)
  const hasBaseImage = useEditorStore((s) => s.hasBaseImage)
  const hasDocument = useEditorStore((s) => s.hasDocument)
  const leftPanelVisible = useEditorStore((s) => s.leftPanelVisible)

  if (!leftPanelVisible) return null

  return (
    <nav className={styles.toolbar} aria-label="Editing tools">
      {TOOLS.map((tool) => {
        const disabled = (tool.requiresImage && !hasBaseImage) || (tool.requiresDocument && !hasDocument)
        const requirement = tool.requiresImage ? 'Requires an imported image' : tool.requiresDocument ? 'Create or import a document first' : ''
        return (
          <Tooltip key={tool.id} label={disabled ? `${tool.label} — ${requirement}` : tool.label} shortcut={tool.shortcut}>
            <button
              className={`${styles.toolButton} ${activeTool === tool.id ? styles.active : ''}`}
              aria-label={tool.label}
              aria-pressed={activeTool === tool.id}
              disabled={disabled}
              onClick={() => editorEngine.setTool(tool.id)}
            >
              <Icon name={tool.icon} size={19} />
            </button>
          </Tooltip>
        )
      })}
    </nav>
  )
}
