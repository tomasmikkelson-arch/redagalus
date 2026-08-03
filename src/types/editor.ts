export type ToolId =
  | 'select'
  | 'hand'
  | 'crop'
  | 'text'
  | 'brush'
  | 'eraser'
  | 'shapes'
  | 'blur'
  | 'transform'
  | 'frame'

export type ShapeKind = 'rectangle' | 'ellipse' | 'line' | 'arrow'

export type ModalId =
  | 'about'
  | 'preferences'
  | 'quickGuide'
  | 'shortcuts'
  | 'export'
  | 'newProject'
  | null

export interface PresetSize {
  id: string
  label: string
  width: number
  height: number
}

export interface LayerInfo {
  id: string
  name: string
  kind: 'image' | 'text' | 'shape' | 'drawing' | 'blur'
  visible: boolean
  thumbnail?: string
}

export interface HistoryEntry {
  id: string
  label: string
}
