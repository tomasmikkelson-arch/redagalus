import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { useEditorStore } from '../../store/editorStore'

const FEATURES = [
  'Crop, resize, and transform photos',
  'Freehand brush and pixel-accurate eraser',
  'Text, rectangles, ellipses, lines, and arrows',
  'Privacy blur and pixelation for sensitive details',
  'Rounded corners, flip, and rotate',
  'Layers, undo/redo history, and social-media presets',
  'PNG, JPG, and WebP export',
]

export function AboutModal() {
  const closeModal = useEditorStore((s) => s.closeModal)

  return (
    <Modal
      title="About RedaGalus"
      onClose={closeModal}
      footer={
        <Button variant="primary" onClick={closeModal}>
          Close
        </Button>
      }
    >
      <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>RedaGalus</p>
      <p style={{ marginBottom: 4 }}>Version 1.000</p>
      <p style={{ fontStyle: 'italic', marginBottom: 14 }}>
        Fast online photo editor for quick everyday visual edits.
      </p>
      <p style={{ marginBottom: 14 }}>
        RedaGalus is a lightweight browser-based editor built for social media specialists, content managers, and
        small business owners who need to make sharp everyday edits without learning a professional design tool.
      </p>
      <p style={{ marginBottom: 14 }}>
        Images are processed entirely on your device. Nothing you upload is sent to a server.
      </p>
      <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>What you can do:</p>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {FEATURES.map((f) => (
          <li key={f} style={{ marginBottom: 4 }}>
            {f}
          </li>
        ))}
      </ul>
    </Modal>
  )
}
