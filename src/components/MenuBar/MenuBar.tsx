import { useEffect, useRef, useState } from 'react'
import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import styles from './MenuBar.module.css'

interface MenuItemDef {
  label: string
  shortcut?: string
  onClick?: () => void
  disabled?: boolean
  separatorAfter?: boolean
}

function useOutsideClose(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const escHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', escHandler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', escHandler)
    }
  }, [ref, onClose])
}

function Menu({ label, items, openId, setOpenId }: { label: string; items: MenuItemDef[]; openId: string | null; setOpenId: (id: string | null) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const isOpen = openId === label
  useOutsideClose(ref, () => {
    if (isOpen) setOpenId(null)
  })

  return (
    <div className={styles.menuRoot} ref={ref}>
      <button
        className={`${styles.menuButton} ${isOpen ? styles.menuButtonActive : ''}`}
        onClick={() => setOpenId(isOpen ? null : label)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        {label}
      </button>
      {isOpen && (
        <div className={styles.dropdown} role="menu">
          {items.map((item, i) => (
            <div key={i}>
              <button
                role="menuitem"
                className={styles.item}
                disabled={item.disabled}
                onClick={() => {
                  item.onClick?.()
                  setOpenId(null)
                }}
              >
                <span>{item.label}</span>
                {item.shortcut && <span className={styles.itemShortcut}>{item.shortcut}</span>}
              </button>
              {item.separatorAfter && <div className={styles.separator} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform)
const mod = isMac ? '⌘' : 'Ctrl'

interface MenuBarProps {
  onImportClick: () => void
  onOpenProjectClick: () => void
}

export function MenuBar({ onImportClick, onOpenProjectClick }: MenuBarProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const store = useEditorStore()

  const canUndo = store.historyIndex > 0
  const canRedo = store.historyIndex < store.history.length - 1
  const hasSelection = !!store.selection

  const redagalusMenu: MenuItemDef[] = [
    { label: 'About RedaGalus', onClick: () => store.openModal('about') },
    { label: 'Preferences', onClick: () => store.openModal('preferences') },
    { label: 'Reset interface layout', onClick: () => store.resetLayout() },
  ]

  const fileMenu: MenuItemDef[] = [
    { label: 'New project', shortcut: '', onClick: () => store.openModal('newProject') },
    { label: 'Import image', shortcut: `${mod}+O`, onClick: onImportClick, separatorAfter: true },
    {
      label: 'Export as PNG',
      shortcut: `${mod}+S`,
      onClick: () => {
        store.setExportFormatHint('png')
        store.openModal('export')
      },
      disabled: !store.hasDocument,
    },
    {
      label: 'Export as JPG',
      onClick: () => {
        store.setExportFormatHint('jpeg')
        store.openModal('export')
      },
      disabled: !store.hasDocument,
      separatorAfter: true,
    },
    { label: 'Save project locally', onClick: () => editorEngine.downloadProject(store.imageName || 'redagalus-project'), disabled: !store.hasDocument },
    { label: 'Open saved project', onClick: onOpenProjectClick, separatorAfter: true },
    { label: 'Reset project', onClick: () => { if (confirm('Reset the current project? This cannot be undone.')) editorEngine.resetProject() }, disabled: !store.hasDocument },
  ]

  const editMenu: MenuItemDef[] = [
    { label: 'Undo', shortcut: `${mod}+Z`, onClick: () => editorEngine.undo(), disabled: !canUndo },
    { label: 'Redo', shortcut: `${mod}+Shift+Z`, onClick: () => editorEngine.redo(), disabled: !canRedo, separatorAfter: true },
    { label: 'Duplicate selected element', shortcut: `${mod}+D`, onClick: () => editorEngine.duplicateSelected(), disabled: !hasSelection },
    { label: 'Delete selected element', shortcut: 'Del', onClick: () => editorEngine.deleteSelected(), disabled: !hasSelection, separatorAfter: true },
    { label: 'Copy selected element', shortcut: `${mod}+C`, onClick: () => editorEngine.copySelected(), disabled: !hasSelection },
    { label: 'Paste selected element', shortcut: `${mod}+V`, onClick: () => editorEngine.pasteSelected() },
  ]

  const viewMenu: MenuItemDef[] = [
    { label: 'Zoom in', shortcut: '+', onClick: () => editorEngine.zoomIn() },
    { label: 'Zoom out', shortcut: '-', onClick: () => editorEngine.zoomOut() },
    { label: 'Actual size', shortcut: '1', onClick: () => editorEngine.actualSize() },
    { label: 'Fit image to workspace', shortcut: '0', onClick: () => editorEngine.fitToWorkspace(), separatorAfter: true },
    { label: 'Center image', onClick: () => editorEngine.centerImage(), disabled: !store.hasDocument, separatorAfter: true },
    { label: store.leftPanelVisible ? 'Hide left panel' : 'Show left panel', onClick: () => store.toggleLeftPanel() },
    { label: store.rightPanelVisible ? 'Hide right panel' : 'Show right panel', onClick: () => store.toggleRightPanel() },
    { label: store.dottedBackgroundVisible ? 'Hide dotted background' : 'Show dotted background', onClick: () => store.toggleDottedBackground() },
  ]

  const helpMenu: MenuItemDef[] = [
    { label: 'Quick guide', onClick: () => store.openModal('quickGuide') },
    { label: 'Keyboard shortcuts', onClick: () => store.openModal('shortcuts') },
    { label: 'About RedaGalus', onClick: () => store.openModal('about') },
  ]

  return (
    <header className={styles.bar}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true" />
        RedaGalus
      </div>
      <Menu label="RedaGalus" items={redagalusMenu} openId={openId} setOpenId={setOpenId} />
      <Menu label="File" items={fileMenu} openId={openId} setOpenId={setOpenId} />
      <Menu label="Edit" items={editMenu} openId={openId} setOpenId={setOpenId} />
      <Menu label="View" items={viewMenu} openId={openId} setOpenId={setOpenId} />
      <Menu label="Help" items={helpMenu} openId={openId} setOpenId={setOpenId} />
      <span className={styles.spacer} />
      {store.hasDocument && (
        <button className={styles.menuButton} onClick={() => store.openModal('export')}>
          <Icon name="download" size={14} /> Export
        </button>
      )}
    </header>
  )
}
