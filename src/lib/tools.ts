import type { IconName } from '../components/icons/Icon'
import type { ToolId } from '../types/editor'

export interface ToolDef {
  id: ToolId
  label: string
  icon: IconName
  shortcut?: string
  requiresImage?: boolean
}

export const TOOLS: ToolDef[] = [
  { id: 'select', label: 'Select & Move', icon: 'select', shortcut: 'V' },
  { id: 'hand', label: 'Hand & Pan', icon: 'hand', shortcut: 'H' },
  { id: 'crop', label: 'Crop', icon: 'crop', shortcut: 'C', requiresImage: true },
  { id: 'text', label: 'Text', icon: 'text', shortcut: 'T' },
  { id: 'brush', label: 'Brush', icon: 'brush', shortcut: 'B' },
  { id: 'eraser', label: 'Eraser', icon: 'eraser', shortcut: 'E', requiresImage: true },
  { id: 'shapes', label: 'Shapes', icon: 'shapes', shortcut: 'S' },
  { id: 'blur', label: 'Blur / Pixelate', icon: 'blur', shortcut: 'U', requiresImage: true },
  { id: 'transform', label: 'Image Transform', icon: 'transform', shortcut: 'R', requiresImage: true },
  { id: 'frame', label: 'Rounded Corners', icon: 'frame', shortcut: 'F', requiresImage: true },
]
