import { create } from 'zustand'
import type { HistoryEntry, LayerInfo, ModalId, ShapeKind, ToolId } from '../types/editor'

export interface SelectionProps {
  id: string
  kind: 'image' | 'text' | 'shape' | 'drawing'
  shapeKind?: ShapeKind
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  cornerRadius?: number
  fontFamily?: string
  fontSize?: number
  fontWeight?: number
  textAlign?: string
  text?: string
}

interface EditorState {
  activeTool: ToolId
  zoom: number
  leftPanelVisible: boolean
  rightPanelVisible: boolean
  dottedBackgroundVisible: boolean
  activeModal: ModalId
  hasDocument: boolean
  hasBaseImage: boolean
  imageName: string
  originalWidth: number
  originalHeight: number
  canvasWidth: number
  canvasHeight: number
  layers: LayerInfo[]
  activeLayerId: string | null
  history: HistoryEntry[]
  historyIndex: number
  selection: SelectionProps | null
  brushColor: string
  brushSize: number
  brushOpacity: number
  eraserSize: number
  blurIntensity: number
  shapeKind: ShapeKind
  shapeFill: string
  shapeStroke: string
  shapeStrokeWidth: number
  unsavedChanges: boolean
  rightPanelTab: 'properties' | 'layers' | 'history'
  exportFormatHint: 'png' | 'jpeg'

  setActiveTool: (tool: ToolId) => void
  setZoom: (zoom: number) => void
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  toggleDottedBackground: () => void
  openModal: (modal: ModalId) => void
  closeModal: () => void
  setDocument: (hasDocument: boolean, hasBaseImage?: boolean, name?: string, width?: number, height?: number) => void
  setCanvasSize: (w: number, h: number) => void
  setLayers: (layers: LayerInfo[]) => void
  setActiveLayerId: (id: string | null) => void
  setHistory: (entries: HistoryEntry[], index: number) => void
  setSelection: (sel: SelectionProps | null) => void
  setBrushColor: (c: string) => void
  setBrushSize: (n: number) => void
  setBrushOpacity: (n: number) => void
  setEraserSize: (n: number) => void
  setBlurIntensity: (n: number) => void
  setShapeKind: (k: ShapeKind) => void
  setShapeFill: (c: string) => void
  setShapeStroke: (c: string) => void
  setShapeStrokeWidth: (n: number) => void
  setUnsavedChanges: (v: boolean) => void
  setRightPanelTab: (tab: 'properties' | 'layers' | 'history') => void
  setExportFormatHint: (f: 'png' | 'jpeg') => void
  resetLayout: () => void
  resetProject: () => void
}

export const useEditorStore = create<EditorState>((set) => ({
  activeTool: 'select',
  zoom: 1,
  leftPanelVisible: true,
  rightPanelVisible: true,
  dottedBackgroundVisible: true,
  activeModal: null,
  hasDocument: false,
  hasBaseImage: false,
  imageName: '',
  originalWidth: 0,
  originalHeight: 0,
  canvasWidth: 0,
  canvasHeight: 0,
  layers: [],
  activeLayerId: null,
  history: [],
  historyIndex: -1,
  selection: null,
  brushColor: '#8A31EF',
  brushSize: 12,
  brushOpacity: 1,
  eraserSize: 24,
  blurIntensity: 12,
  shapeKind: 'rectangle',
  shapeFill: '#8A31EF',
  shapeStroke: '#191919',
  shapeStrokeWidth: 2,
  unsavedChanges: false,
  rightPanelTab: 'properties',
  exportFormatHint: 'png',

  setActiveTool: (tool) => set({ activeTool: tool }),
  setZoom: (zoom) => set({ zoom }),
  toggleLeftPanel: () => set((s) => ({ leftPanelVisible: !s.leftPanelVisible })),
  toggleRightPanel: () => set((s) => ({ rightPanelVisible: !s.rightPanelVisible })),
  toggleDottedBackground: () => set((s) => ({ dottedBackgroundVisible: !s.dottedBackgroundVisible })),
  openModal: (modal) => set({ activeModal: modal }),
  closeModal: () => set({ activeModal: null }),
  setDocument: (hasDocument, hasBaseImage = false, name, width, height) =>
    set({
      hasDocument,
      hasBaseImage,
      imageName: name ?? '',
      originalWidth: width ?? 0,
      originalHeight: height ?? 0,
    }),
  setCanvasSize: (w, h) => set({ canvasWidth: w, canvasHeight: h }),
  setLayers: (layers) => set({ layers }),
  setActiveLayerId: (id) => set({ activeLayerId: id }),
  setHistory: (entries, index) => set({ history: entries, historyIndex: index }),
  setSelection: (sel) => set({ selection: sel }),
  setBrushColor: (c) => set({ brushColor: c }),
  setBrushSize: (n) => set({ brushSize: n }),
  setBrushOpacity: (n) => set({ brushOpacity: n }),
  setEraserSize: (n) => set({ eraserSize: n }),
  setBlurIntensity: (n) => set({ blurIntensity: n }),
  setShapeKind: (k) => set({ shapeKind: k }),
  setShapeFill: (c) => set({ shapeFill: c }),
  setShapeStroke: (c) => set({ shapeStroke: c }),
  setShapeStrokeWidth: (n) => set({ shapeStrokeWidth: n }),
  setUnsavedChanges: (v) => set({ unsavedChanges: v }),
  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
  setExportFormatHint: (f) => set({ exportFormatHint: f }),
  resetLayout: () =>
    set({ leftPanelVisible: true, rightPanelVisible: true, dottedBackgroundVisible: true, rightPanelTab: 'properties' }),
  resetProject: () =>
    set({
      hasDocument: false,
  hasBaseImage: false,
      imageName: '',
      originalWidth: 0,
      originalHeight: 0,
      canvasWidth: 0,
      canvasHeight: 0,
      layers: [],
      activeLayerId: null,
      history: [],
      historyIndex: -1,
      selection: null,
      zoom: 1,
      activeTool: 'select',
      unsavedChanges: false,
    }),
}))
