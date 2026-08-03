import { useCallback, useEffect, useRef } from 'react'
import { MenuBar } from './components/MenuBar/MenuBar'
import { Toolbar } from './components/Toolbar/Toolbar'
import { CanvasWorkspace } from './components/CanvasWorkspace/CanvasWorkspace'
import { RightPanel } from './components/RightPanel/RightPanel'
import { StatusBar } from './components/StatusBar/StatusBar'
import { AboutModal } from './components/Modals/AboutModal'
import { QuickGuideModal } from './components/Modals/QuickGuideModal'
import { ShortcutsModal } from './components/Modals/ShortcutsModal'
import { PreferencesModal } from './components/Modals/PreferencesModal'
import { NewProjectModal } from './components/Modals/NewProjectModal'
import { ExportModal } from './components/Modals/ExportModal'
import { useEditorStore } from './store/editorStore'
import { editorEngine } from './lib/engine/EditorEngine'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import styles from './App.module.css'

function App() {
  const activeModal = useEditorStore((s) => s.activeModal)
  const openModal = useEditorStore((s) => s.openModal)
  const unsavedChanges = useEditorStore((s) => s.unsavedChanges)
  const importInputRef = useRef<HTMLInputElement>(null)
  const projectInputRef = useRef<HTMLInputElement>(null)

  const openExportModal = useCallback(() => openModal('export'), [openModal])
  const openImport = useCallback(() => importInputRef.current?.click(), [])

  useKeyboardShortcuts(openExportModal, openImport)

  useEffect(() => {
    const protect = (event: BeforeUnloadEvent) => {
      if (!unsavedChanges) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', protect)
    return () => window.removeEventListener('beforeunload', protect)
  }, [unsavedChanges])

  return (
    <div className={styles.app}>
      <MenuBar onImportClick={openImport} onOpenProjectClick={() => projectInputRef.current?.click()} />
      <div className={styles.body}>
        <Toolbar />
        <CanvasWorkspace />
        <RightPanel />
      </div>
      <StatusBar />

      <input
        ref={importInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className={styles.hiddenInput}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void editorEngine.loadImageFromFile(file)
          e.target.value = ''
        }}
      />
      <input
        ref={projectInputRef}
        type="file"
        accept="application/json,.json"
        className={styles.hiddenInput}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void editorEngine.loadProjectFromFile(file)
          e.target.value = ''
        }}
      />

      {activeModal === 'about' && <AboutModal />}
      {activeModal === 'quickGuide' && <QuickGuideModal />}
      {activeModal === 'shortcuts' && <ShortcutsModal />}
      {activeModal === 'preferences' && <PreferencesModal />}
      {activeModal === 'newProject' && <NewProjectModal />}
      {activeModal === 'export' && <ExportModal />}
    </div>
  )
}

export default App
