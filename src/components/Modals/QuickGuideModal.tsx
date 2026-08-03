import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { useEditorStore } from '../../store/editorStore'

const STEPS: [string, string][] = [
  ['Upload a photo', 'Click "Upload image" or drag a PNG, JPG, JPEG, or WebP file onto the workspace.'],
  ['Zoom and move around', 'Scroll to zoom toward your cursor. Hold Space and drag, or pick the Hand tool, to pan.'],
  ['Crop', 'Choose the Crop tool, drag the handles to frame your shot, then press Apply crop.'],
  ['Add text', 'Choose the Text tool, click the canvas, then edit the words and styling from the Properties panel.'],
  ['Blur sensitive details', 'Choose Blur / Pixelate, drag a box over the area, then Apply pixelate or Apply blur.'],
  ['Undo & redo', `Use ${typeof navigator !== 'undefined' && /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'}+Z and Shift+${typeof navigator !== 'undefined' && /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'}+Z any time — every edit is recorded.`],
  ['Export your result', 'Open File → Export, choose a format and size, then download the finished image.'],
]

export function QuickGuideModal() {
  const closeModal = useEditorStore((s) => s.closeModal)

  return (
    <Modal
      title="Quick guide"
      onClose={closeModal}
      width={560}
      footer={
        <Button variant="primary" onClick={closeModal}>
          Got it
        </Button>
      }
    >
      <ol style={{ margin: 0, paddingLeft: 20 }}>
        {STEPS.map(([title, body]) => (
          <li key={title} style={{ marginBottom: 12 }}>
            <strong style={{ color: 'var(--text-primary)' }}>{title}.</strong> {body}
          </li>
        ))}
      </ol>
    </Modal>
  )
}
