import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import { Tooltip } from '../Tooltip/Tooltip'
import { TOOLS } from '../../lib/tools'
import styles from './Toolbar.module.css'

export function Toolbar() {
  const activeTool = useEditorStore((s) => s.activeTool)
  const hasImage = useEditorStore((s) => s.hasImage)
  const leftPanelVisible = useEditorStore((s) => s.leftPanelVisible)

  if (!leftPanelVisible) return null

  return (
    <nav className={styles.toolbar} aria-label="Editing tools">
      {TOOLS.map((tool) => {
        const disabled = tool.requiresImage && !hasImage
        return (
          <Tooltip key={tool.id} label={tool.label} shortcut={tool.shortcut}>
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
