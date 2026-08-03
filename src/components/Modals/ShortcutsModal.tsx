import { Fragment } from 'react'
import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { useEditorStore } from '../../store/editorStore'

const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform)
const mod = isMac ? '⌘' : 'Ctrl'

const SHORTCUTS: [string, string][] = [
  ['Undo', `${mod} + Z`],
  ['Redo', `${mod} + Shift + Z`],
  ['Delete selected object', 'Delete / Backspace'],
  ['Duplicate selection', `${mod} + D`],
  ['Copy / Paste selection', `${mod} + C / ${mod} + V`],
  ['Import image', `${mod} + O`],
  ['Export / Save', `${mod} + S`],
  ['Fit to workspace', '0'],
  ['Actual size', '1'],
  ['Pan the canvas', 'Space + Drag'],
  ['Select tool', 'V'],
  ['Hand tool', 'H'],
  ['Crop tool', 'C'],
  ['Text tool', 'T'],
  ['Brush tool', 'B'],
  ['Eraser tool', 'E'],
  ['Shapes tool', 'S'],
  ['Blur / Pixelate tool', 'U'],
]

export function ShortcutsModal() {
  const closeModal = useEditorStore((s) => s.closeModal)

  return (
    <Modal
      title="Keyboard shortcuts"
      onClose={closeModal}
      width={480}
      footer={
        <Button variant="primary" onClick={closeModal}>
          Close
        </Button>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 10, columnGap: 16 }}>
        {SHORTCUTS.map(([label, keys]) => (
          <Fragment key={label}>
            <span>{label}</span>
            <span
              style={{
                fontFamily: 'ui-monospace, monospace',
                fontSize: 12,
                color: 'var(--text-primary)',
                background: 'var(--bg-panel-soft)',
                padding: '2px 8px',
                borderRadius: 6,
                justifySelf: 'end',
              }}
            >
              {keys}
            </span>
          </Fragment>
        ))}
      </div>
    </Modal>
  )
}
