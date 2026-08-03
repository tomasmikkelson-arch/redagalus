import { Modal } from '../Modal/Modal'
import { Button } from '../Button/Button'
import { useEditorStore } from '../../store/editorStore'

export function PreferencesModal() {
  const closeModal = useEditorStore((s) => s.closeModal)
  const dottedBackgroundVisible = useEditorStore((s) => s.dottedBackgroundVisible)
  const toggleDottedBackground = useEditorStore((s) => s.toggleDottedBackground)
  const leftPanelVisible = useEditorStore((s) => s.leftPanelVisible)
  const rightPanelVisible = useEditorStore((s) => s.rightPanelVisible)
  const toggleLeftPanel = useEditorStore((s) => s.toggleLeftPanel)
  const toggleRightPanel = useEditorStore((s) => s.toggleRightPanel)

  return (
    <Modal
      title="Preferences"
      onClose={closeModal}
      width={420}
      footer={
        <Button variant="primary" onClick={closeModal}>
          Done
        </Button>
      }
    >
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <input type="checkbox" checked={dottedBackgroundVisible} onChange={toggleDottedBackground} />
        Show dotted workspace background
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <input type="checkbox" checked={leftPanelVisible} onChange={toggleLeftPanel} />
        Show tool panel
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input type="checkbox" checked={rightPanelVisible} onChange={toggleRightPanel} />
        Show properties panel
      </label>
    </Modal>
  )
}
