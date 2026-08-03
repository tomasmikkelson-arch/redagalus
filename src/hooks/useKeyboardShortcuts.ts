import { useEffect } from 'react'
import { useEditorStore } from '../store/editorStore'
import { editorEngine } from '../lib/engine/EditorEngine'

const TOOL_KEYS: Record<string, string> = {
  v: 'select',
  h: 'hand',
  c: 'crop',
  t: 'text',
  b: 'brush',
  e: 'eraser',
  s: 'shapes',
  u: 'blur',
  r: 'transform',
  f: 'frame',
}

export function useKeyboardShortcuts(openExportModal: () => void, openImport: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isEditableField =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
      const mod = e.metaKey || e.ctrlKey

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) editorEngine.redo()
        else editorEngine.undo()
        return
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        editorEngine.redo()
        return
      }
      if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        editorEngine.duplicateSelected()
        return
      }
      if (mod && e.key.toLowerCase() === 'c' && !isEditableField) {
        e.preventDefault()
        editorEngine.copySelected()
        return
      }
      if (mod && e.key.toLowerCase() === 'v' && !isEditableField) {
        editorEngine.pasteSelected()
        return
      }
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        openImport()
        return
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (useEditorStore.getState().hasDocument) openExportModal()
        return
      }

      if (isEditableField) return

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        editorEngine.deleteSelected()
        return
      }
      if (e.key === '0') {
        editorEngine.fitToWorkspace()
        return
      }
      if (e.key === '1') {
        editorEngine.actualSize()
        return
      }
      if (e.key === '+' || e.key === '=') {
        editorEngine.zoomIn()
        return
      }
      if (e.key === '-') {
        editorEngine.zoomOut()
        return
      }

      const tool = TOOL_KEYS[e.key.toLowerCase()]
      if (tool) {
        editorEngine.setTool(tool as Parameters<typeof editorEngine.setTool>[0])
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [openExportModal, openImport])
}
