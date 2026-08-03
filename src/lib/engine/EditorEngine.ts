import {
  Canvas,
  FabricImage,
  FabricObject,
  IText,
  Line,
  Point,
  Rect,
  Ellipse,
  Triangle,
  Group,
  PencilBrush,
  filters,
} from 'fabric'
import type { TPointerEventInfo } from 'fabric'
import type { ShapeKind, ToolId } from '../../types/editor'
import type { LayerInfo } from '../../types/editor'
import { useEditorStore, type SelectionProps } from '../../store/editorStore'
import { makeId } from '../id'
import { ensureCanvasElement, pixelateRegion, blurRegion, scenePointToImagePixel } from './pixelOps'
import { BASE_IMAGE_ID, type MetaObject } from './types'

const MIN_ZOOM = 0.05
const MAX_ZOOM = 8
const MAX_UPLOAD_BYTES = 30 * 1024 * 1024
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']

interface HistorySnapshot {
  id: string
  label: string
  json: string
  document: { hasDocument: boolean; hasBaseImage: boolean; width: number; height: number; imageName: string }
}

export class EditorEngine {
  canvas: Canvas | null = null
  private container: HTMLDivElement | null = null
  private history: HistorySnapshot[] = []
  private historyIndex = -1
  private suppressHistory = false
  private cropRect: Rect | null = null
  private cropOverlay: Rect | null = null
  private blurRect: Rect | null = null
  private spaceHeld = false
  private isPanning = false
  private lastPanPoint: { x: number; y: number } | null = null
  private erasing = false
  private lastErasePoint: Point | null = null
  private onImportError: ((message: string) => void) | null = null

  setImportErrorHandler(fn: (message: string) => void) {
    this.onImportError = fn
  }

  attach(canvasEl: HTMLCanvasElement, container: HTMLDivElement) {
    const canvas = new Canvas(canvasEl, {
      backgroundColor: 'transparent',
      preserveObjectStacking: true,
      selection: true,
      stopContextMenu: true,
      fireRightClick: false,
    })
    this.canvas = canvas
    this.container = container
    this.resizeToContainer()

    canvas.on('mouse:wheel', (opt) => this.handleWheel(opt))
    canvas.on('mouse:down', (opt) => this.handleMouseDown(opt))
    canvas.on('mouse:move', (opt) => this.handleMouseMove(opt))
    canvas.on('mouse:up', () => this.handleMouseUp())
    canvas.on('selection:created', () => this.syncSelection())
    canvas.on('selection:updated', () => this.syncSelection())
    canvas.on('selection:cleared', () => useEditorStore.getState().setSelection(null))
    canvas.on('object:modified', () => {
      this.syncSelection()
      this.pushHistory('Object modified')
    })
    canvas.on('object:added', () => this.refreshLayers())
    canvas.on('object:removed', () => this.refreshLayers())
    canvas.on('path:created', (e) => {
      const path = e.path as unknown as MetaObject
      path.redagalus = { id: makeId('drawing'), name: 'Brush stroke', kind: 'drawing' }
      path.selectable = true
      this.pushHistory('Brush stroke')
      this.refreshLayers()
    })

    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('resize', this.handleResize)

    this.pushHistory('Canvas ready', true)
  }

  dispose() {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('resize', this.handleResize)
    this.canvas?.dispose()
    this.canvas = null
  }

  private handleResize = () => this.resizeToContainer()

  resizeToContainer() {
    if (!this.canvas || !this.container) return
    const { clientWidth, clientHeight } = this.container
    this.canvas.setDimensions({ width: clientWidth, height: clientHeight })
    this.canvas.requestRenderAll()
  }

  // ---------------------------------------------------------------------
  // Image import
  // ---------------------------------------------------------------------

  validateFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Unsupported file type. Please use PNG, JPG, JPEG, or WebP images.'
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return 'Image is too large. Please use a file under 30 MB.'
    }
    return null
  }

  async loadImageFromFile(file: File): Promise<void> {
    if (useEditorStore.getState().unsavedChanges && !window.confirm('Replace the current document and discard unsaved changes?')) return
    const error = this.validateFile(file)
    if (error) {
      this.onImportError?.(error)
      return
    }
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    try {
      await this.loadImageFromURL(url, file.name)
      this.onImportError?.('')
    } catch {
      this.onImportError?.('This image could not be decoded. Try exporting it again as PNG, JPG, or WebP.')
    }
  }

  async loadImageFromURL(url: string, name: string): Promise<void> {
    const canvas = this.canvas
    if (!canvas) return
    const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' })
    canvas.clear()

    const meta: MetaObject = img as MetaObject
    meta.redagalus = { id: BASE_IMAGE_ID, name: 'Background photo', kind: 'image' }
    img.set({
      left: 0,
      top: 0,
      originX: 'left',
      originY: 'top',
      selectable: true,
      hasControls: true,
      lockScalingFlip: true,
    })
    canvas.add(img)
    canvas.sendObjectToBack(img)
    canvas.setActiveObject(img)

    const state = useEditorStore.getState()
    state.setDocument(true, true, name, img.width, img.height)
    state.setCanvasSize(img.width, img.height)
    state.setUnsavedChanges(true)

    this.fitToWorkspace()
    this.syncSelection()
    this.pushHistory('Image imported')
  }

  getBaseImage(): FabricImage | null {
    const obj = this.canvas
      ?.getObjects()
      .find((o) => (o as MetaObject).redagalus?.id === BASE_IMAGE_ID)
    return (obj as FabricImage) ?? null
  }

  newBlankProject(width: number, height: number) {
    const canvas = this.canvas
    if (!canvas) return
    canvas.clear()
    const state = useEditorStore.getState()
    state.resetProject()
    state.setDocument(true, false, 'Untitled', width, height)
    state.setCanvasSize(width, height)
    this.addArtboard(width, height)
    this.history = []
    this.historyIndex = -1
    this.pushHistory('New project', true)
    state.setUnsavedChanges(true)
    this.fitToWorkspace()
  }

  private addArtboard(width: number, height: number) {
    if (!this.canvas) return
    const artboard = new Rect({
      left: 0, top: 0, width, height, originX: 'left', originY: 'top',
      fill: '#ffffff', stroke: '#d8d4df', strokeWidth: 1,
      selectable: false, evented: false,
    })
    this.canvas.add(artboard)
    this.canvas.sendObjectToBack(artboard)
  }

  resetProject() {
    this.canvas?.clear()
    useEditorStore.getState().resetProject()
    this.history = []
    this.historyIndex = -1
    this.pushHistory('Project reset', true)
  }

  // ---------------------------------------------------------------------
  // Tools
  // ---------------------------------------------------------------------

  setTool(tool: ToolId) {
    const canvas = this.canvas
    if (!canvas) return
    const current = useEditorStore.getState()
    const documentTools: ToolId[] = ['select', 'text', 'brush', 'shapes']
    const imageTools: ToolId[] = ['crop', 'eraser', 'blur', 'transform', 'frame']
    if ((documentTools.includes(tool) && !current.hasDocument) || (imageTools.includes(tool) && !current.hasBaseImage)) return
    const prevTool = current.activeTool

    if (prevTool === 'crop' && tool !== 'crop') this.cancelCrop()
    if (prevTool === 'blur' && tool !== 'blur') this.cancelBlurRegion()

    canvas.isDrawingMode = tool === 'brush'
    canvas.selection = tool === 'select'
    canvas.defaultCursor = tool === 'hand' ? 'grab' : 'default'
    canvas.getObjects().forEach((o) => {
      const meta = (o as MetaObject).redagalus
      if (meta?.excludeFromExport) return
      o.selectable = tool === 'select' || tool === 'transform' || tool === 'frame'
      o.evented = tool === 'select' || tool === 'transform' || tool === 'frame'
    })

    if (tool === 'brush') {
      const brush = new PencilBrush(canvas)
      const state = useEditorStore.getState()
      brush.color = state.brushColor
      brush.width = state.brushSize
      canvas.freeDrawingBrush = brush
    }

    if (tool !== 'select' && tool !== 'transform' && tool !== 'frame') {
      canvas.discardActiveObject()
    }

    if (tool === 'crop') this.startCrop()
    if (tool === 'blur') this.startBlurRegion()
    if (tool === 'frame') {
      const img = this.getBaseImage()
      if (img) canvas.setActiveObject(img)
    }
    if (tool === 'transform') {
      const img = this.getBaseImage()
      if (img) canvas.setActiveObject(img)
    }

    useEditorStore.getState().setActiveTool(tool)
    canvas.requestRenderAll()
  }

  updateBrushSettings() {
    const canvas = this.canvas
    if (!canvas?.freeDrawingBrush) return
    const state = useEditorStore.getState()
    canvas.freeDrawingBrush.width = state.brushSize
    canvas.freeDrawingBrush.color = this.withOpacity(state.brushColor, state.brushOpacity)
  }

  private withOpacity(hex: string, opacity: number): string {
    const bigint = parseInt(hex.replace('#', ''), 16)
    const r = (bigint >> 16) & 255
    const g = (bigint >> 8) & 255
    const b = bigint & 255
    return `rgba(${r}, ${g}, ${b}, ${opacity})`
  }

  // ---------------------------------------------------------------------
  // Zoom & Pan
  // ---------------------------------------------------------------------

  private handleWheel(opt: { e: WheelEvent }) {
    const canvas = this.canvas
    if (!canvas) return
    const e = opt.e
    e.preventDefault()
    e.stopPropagation()
    const delta = e.deltaY
    let zoom = canvas.getZoom()
    zoom *= 0.999 ** delta
    zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
    const point = new Point(e.offsetX, e.offsetY)
    canvas.zoomToPoint(point, zoom)
    useEditorStore.getState().setZoom(zoom)
    this.applyClampedPan()
  }

  setZoomLevel(zoom: number) {
    const canvas = this.canvas
    if (!canvas) return
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
    const center = new Point(canvas.getWidth() / 2, canvas.getHeight() / 2)
    canvas.zoomToPoint(center, clamped)
    useEditorStore.getState().setZoom(clamped)
  }

  zoomIn() {
    this.setZoomLevel(this.canvas ? this.canvas.getZoom() * 1.25 : 1)
  }

  zoomOut() {
    this.setZoomLevel(this.canvas ? this.canvas.getZoom() * 0.8 : 1)
  }

  actualSize() {
    this.setZoomLevel(1)
    this.centerImage()
  }

  fitToWorkspace() {
    const canvas = this.canvas
    if (!canvas) return
    const state = useEditorStore.getState()
    const w = state.canvasWidth || 800
    const h = state.canvasHeight || 600
    const padding = 64
    const availW = canvas.getWidth() - padding
    const availH = canvas.getHeight() - padding
    const zoom = Math.min(availW / w, availH / h, MAX_ZOOM)
    canvas.setZoom(Math.max(zoom, MIN_ZOOM))
    useEditorStore.getState().setZoom(canvas.getZoom())
    this.centerImage()
  }

  centerImage() {
    const canvas = this.canvas
    if (!canvas) return
    const state = useEditorStore.getState()
    const zoom = canvas.getZoom()
    const w = state.canvasWidth || 800
    const h = state.canvasHeight || 600
    const vpt = canvas.viewportTransform
    if (!vpt) return
    vpt[4] = (canvas.getWidth() - w * zoom) / 2
    vpt[5] = (canvas.getHeight() - h * zoom) / 2
    canvas.setViewportTransform(vpt)
    canvas.requestRenderAll()
  }

  private applyClampedPan() {
    // Intentionally permissive: allow free panning around the workspace.
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement
    const isEditableField =
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
    if (e.code === 'Space' && !isEditableField) {
      this.spaceHeld = true
      if (this.canvas) this.canvas.defaultCursor = 'grab'
    }
  }

  private handleKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      this.spaceHeld = false
      if (this.canvas) this.canvas.defaultCursor = 'default'
    }
  }

  private handleMouseDown(opt: TPointerEventInfo) {
    const canvas = this.canvas
    if (!canvas) return
    const state = useEditorStore.getState()
    const e = opt.e as MouseEvent
    const scenePoint = canvas.getScenePoint(opt.e)

    if (state.activeTool === 'hand' || this.spaceHeld) {
      this.isPanning = true
      this.lastPanPoint = { x: e.clientX, y: e.clientY }
      canvas.defaultCursor = 'grabbing'
      return
    }

    if (state.activeTool === 'eraser') {
      const img = this.getBaseImage()
      if (!img) return
      this.erasing = true
      ensureCanvasElement(img)
      this.eraseAt(img, scenePoint)
      this.lastErasePoint = scenePoint
      return
    }

    if (state.activeTool === 'shapes') {
      this.addShape(state.shapeKind, scenePoint)
      return
    }
  }

  private handleMouseMove(opt: TPointerEventInfo) {
    const canvas = this.canvas
    if (!canvas) return
    const e = opt.e as MouseEvent

    if (this.isPanning && this.lastPanPoint) {
      const dx = e.clientX - this.lastPanPoint.x
      const dy = e.clientY - this.lastPanPoint.y
      canvas.relativePan(new Point(dx, dy))
      this.lastPanPoint = { x: e.clientX, y: e.clientY }
      return
    }

    if (this.erasing) {
      const img = this.getBaseImage()
      if (!img) return
      const scenePoint = canvas.getScenePoint(opt.e)
      this.eraseAt(img, scenePoint, this.lastErasePoint ?? undefined)
      this.lastErasePoint = scenePoint
    }
  }

  private handleMouseUp() {
    const canvas = this.canvas
    if (this.isPanning) {
      this.isPanning = false
      this.lastPanPoint = null
      if (canvas) canvas.defaultCursor = useEditorStore.getState().activeTool === 'hand' ? 'grab' : 'default'
    }
    if (this.erasing) {
      this.erasing = false
      this.lastErasePoint = null
      this.pushHistory('Eraser stroke')
    }
  }

  private eraseAt(img: FabricImage, point: Point, from?: Point) {
    const canvas = ensureCanvasElement(img)
    const ctx = canvas.getContext('2d')!
    const state = useEditorStore.getState()
    const radius = state.eraserSize / 2 / (img.scaleX || 1)
    const local = scenePointToImagePixel(img, point)

    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    if (from) {
      const fromLocal = scenePointToImagePixel(img, from)
      const dist = Math.hypot(local.x - fromLocal.x, local.y - fromLocal.y)
      const steps = Math.max(1, Math.ceil(dist / (radius / 2)))
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = fromLocal.x + (local.x - fromLocal.x) * t
        const y = fromLocal.y + (local.y - fromLocal.y) * t
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      ctx.beginPath()
      ctx.arc(local.x, local.y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
    img.dirty = true
    this.canvas?.requestRenderAll()
    useEditorStore.getState().setUnsavedChanges(true)
  }

  // ---------------------------------------------------------------------
  // Crop
  // ---------------------------------------------------------------------

  private startCrop() {
    const canvas = this.canvas
    const img = this.getBaseImage()
    if (!canvas || !img) return

    const bounds = img.getBoundingRect()
    const zoom = canvas.getZoom()
    const vpt = canvas.viewportTransform
    const overlay = new Rect({
      left: -vpt[4] / zoom,
      top: -vpt[5] / zoom,
      width: canvas.getWidth() / zoom,
      height: canvas.getHeight() / zoom,
      originX: 'left',
      originY: 'top',
      fill: 'rgba(25,25,25,0.55)',
      selectable: false,
      evented: false,
    })
    ;(overlay as unknown as MetaObject).redagalus = { id: makeId('overlay'), name: 'Crop overlay', kind: 'shape', excludeFromExport: true }

    const rect = new Rect({
      left: bounds.left,
      top: bounds.top,
      width: bounds.width,
      height: bounds.height,
      originX: 'left',
      originY: 'top',
      fill: 'rgba(0,0,0,0)',
      stroke: '#8A31EF',
      strokeWidth: 2 / zoom,
      strokeDashArray: [6, 4],
      cornerColor: '#8A31EF',
      cornerStyle: 'circle',
      transparentCorners: false,
      lockRotation: true,
    })
    ;(rect as unknown as MetaObject).redagalus = { id: makeId('crop'), name: 'Crop selection', kind: 'shape', excludeFromExport: true }

    canvas.add(overlay)
    canvas.add(rect)
    canvas.setActiveObject(rect)
    this.cropOverlay = overlay
    this.cropRect = rect
    canvas.requestRenderAll()
  }

  applyCrop() {
    const canvas = this.canvas
    const img = this.getBaseImage()
    const rect = this.cropRect
    if (!canvas || !img || !rect) return

    const cropBounds = rect.getBoundingRect()
    const topLeft = scenePointToImagePixel(img, new Point(cropBounds.left, cropBounds.top))
    const bottomRight = scenePointToImagePixel(
      img,
      new Point(cropBounds.left + cropBounds.width, cropBounds.top + cropBounds.height),
    )

    const x = Math.max(0, Math.min(topLeft.x, bottomRight.x))
    const y = Math.max(0, Math.min(topLeft.y, bottomRight.y))
    const w = Math.min(img.width, Math.abs(bottomRight.x - topLeft.x))
    const h = Math.min(img.height, Math.abs(bottomRight.y - topLeft.y))
    if (w < 2 || h < 2) {
      this.cancelCrop()
      return
    }

    const source = ensureCanvasElement(img)
    const cropped = document.createElement('canvas')
    cropped.width = Math.round(w)
    cropped.height = Math.round(h)
    cropped.getContext('2d')!.drawImage(source, x, y, w, h, 0, 0, w, h)

    img.setElement(cropped, { width: cropped.width, height: cropped.height })
    img.set({ left: cropBounds.left, top: cropBounds.top, angle: 0, scaleX: 1, scaleY: 1 })
    img.setCoords()

    this.removeCropOverlay()
    const state = useEditorStore.getState()
    state.setCanvasSize(cropped.width, cropped.height)
    state.setDocument(true, true, state.imageName, cropped.width, cropped.height)
    state.setUnsavedChanges(true)
    this.fitToWorkspace()
    this.pushHistory('Crop applied')
    this.setTool('select')
  }

  cancelCrop() {
    this.removeCropOverlay()
    this.canvas?.requestRenderAll()
  }

  private removeCropOverlay() {
    const canvas = this.canvas
    if (!canvas) return
    if (this.cropRect) canvas.remove(this.cropRect)
    if (this.cropOverlay) canvas.remove(this.cropOverlay)
    this.cropRect = null
    this.cropOverlay = null
  }

  // ---------------------------------------------------------------------
  // Blur / Pixelate
  // ---------------------------------------------------------------------

  private startBlurRegion() {
    const canvas = this.canvas
    const img = this.getBaseImage()
    if (!canvas || !img) return
    const bounds = img.getBoundingRect()
    const rect = new Rect({
      left: bounds.left + bounds.width * 0.25,
      top: bounds.top + bounds.height * 0.25,
      width: bounds.width * 0.5,
      height: bounds.height * 0.5,
      originX: 'left',
      originY: 'top',
      fill: 'rgba(138,49,239,0.18)',
      stroke: '#8A31EF',
      strokeWidth: 2 / canvas.getZoom(),
      strokeDashArray: [6, 4],
      cornerColor: '#8A31EF',
      cornerStyle: 'circle',
      transparentCorners: false,
    })
    ;(rect as unknown as MetaObject).redagalus = { id: makeId('blur-region'), name: 'Blur region', kind: 'shape', excludeFromExport: true }
    canvas.add(rect)
    canvas.setActiveObject(rect)
    this.blurRect = rect
    canvas.requestRenderAll()
  }

  applyBlurRegion(mode: 'pixelate' | 'blur' = 'pixelate') {
    const canvas = this.canvas
    const img = this.getBaseImage()
    const rect = this.blurRect
    if (!canvas || !img || !rect) return

    const bounds = rect.getBoundingRect()
    const topLeft = scenePointToImagePixel(img, new Point(bounds.left, bounds.top))
    const bottomRight = scenePointToImagePixel(img, new Point(bounds.left + bounds.width, bounds.top + bounds.height))
    const x = Math.min(topLeft.x, bottomRight.x)
    const y = Math.min(topLeft.y, bottomRight.y)
    const w = Math.abs(bottomRight.x - topLeft.x)
    const h = Math.abs(bottomRight.y - topLeft.y)

    const canvasEl = ensureCanvasElement(img)
    const ctx = canvasEl.getContext('2d')!
    const intensity = useEditorStore.getState().blurIntensity
    if (mode === 'pixelate') {
      pixelateRegion(ctx, x, y, w, h, intensity)
    } else {
      blurRegion(ctx, x, y, w, h, intensity)
    }
    img.dirty = true
    this.cancelBlurRegion()
    useEditorStore.getState().setUnsavedChanges(true)
    this.pushHistory('Blur applied')
    this.setTool('select')
  }

  cancelBlurRegion() {
    if (this.blurRect && this.canvas) this.canvas.remove(this.blurRect)
    this.blurRect = null
    this.canvas?.requestRenderAll()
  }

  // ---------------------------------------------------------------------
  // Text & Shapes
  // ---------------------------------------------------------------------

  addText() {
    const canvas = this.canvas
    if (!canvas || !useEditorStore.getState().hasDocument) return
    const state = useEditorStore.getState()
    const center = canvas.getCenterPoint()
    const text = new IText('Double-click to edit', {
      left: center.x - 100,
      top: center.y - 20,
      originX: 'left',
      originY: 'top',
      fontFamily: 'Inter, Helvetica, Arial, sans-serif',
      fontSize: 36,
      fontWeight: 500,
      fill: '#323338',
      textAlign: 'left',
    })
    ;(text as unknown as MetaObject).redagalus = { id: makeId('text'), name: 'Text', kind: 'text' }
    canvas.add(text)
    canvas.setActiveObject(text)
    state.setActiveTool('select')
    canvas.selection = true
    this.pushHistory('Text added')
  }

  addShape(kind: ShapeKind, at?: Point) {
    const canvas = this.canvas
    if (!canvas || !useEditorStore.getState().hasDocument) return
    const state = useEditorStore.getState()
    const center = at ?? canvas.getCenterPoint()
    let shape: FabricObject

    const common = {
      left: center.x - 60,
      top: center.y - 40,
      originX: 'left' as const,
      originY: 'top' as const,
      fill: state.shapeFill,
      stroke: state.shapeStroke,
      strokeWidth: state.shapeStrokeWidth,
    }

    switch (kind) {
      case 'rectangle':
        shape = new Rect({ ...common, width: 120, height: 80, rx: 0, ry: 0 })
        break
      case 'ellipse':
        shape = new Ellipse({ ...common, rx: 60, ry: 40 })
        break
      case 'line':
        shape = new Line([center.x - 60, center.y, center.x + 60, center.y], {
          stroke: state.shapeStroke,
          strokeWidth: state.shapeStrokeWidth,
        })
        break
      case 'arrow':
      default: {
        const line = new Line([0, 0, 100, 0], { stroke: state.shapeStroke, strokeWidth: state.shapeStrokeWidth })
        const head = new Triangle({
          left: 100,
          top: 0,
          width: 14,
          height: 16,
          fill: state.shapeStroke,
          angle: 90,
          originX: 'center',
          originY: 'center',
        })
        shape = new Group([line, head], { left: center.x - 50, top: center.y, originX: 'left', originY: 'top' })
        break
      }
    }

    ;(shape as unknown as MetaObject).redagalus = {
      id: makeId('shape'),
      name: kind.charAt(0).toUpperCase() + kind.slice(1),
      kind: 'shape',
      shapeKind: kind,
    }
    canvas.add(shape)
    canvas.setActiveObject(shape)
    state.setActiveTool('select')
    canvas.selection = true
    this.pushHistory(`${shape.type} added`)
  }

  // ---------------------------------------------------------------------
  // Selection & properties
  // ---------------------------------------------------------------------

  private syncSelection() {
    const canvas = this.canvas
    if (!canvas) return
    const active = canvas.getActiveObject() as MetaObject | undefined
    if (!active || !active.redagalus) {
      useEditorStore.getState().setSelection(null)
      return
    }
    const meta = active.redagalus
    const kind = meta.kind === 'image' ? 'image' : meta.kind === 'text' ? 'text' : meta.kind === 'shape' ? 'shape' : 'drawing'
    const sel: SelectionProps = {
      id: meta.id,
      kind: kind as SelectionProps['kind'],
      shapeKind: meta.shapeKind,
      x: Math.round(active.left ?? 0),
      y: Math.round(active.top ?? 0),
      width: Math.round(active.getScaledWidth()),
      height: Math.round(active.getScaledHeight()),
      rotation: Math.round(active.angle ?? 0),
      opacity: active.opacity ?? 1,
      fill: typeof active.fill === 'string' ? active.fill : undefined,
      stroke: (active as Rect).stroke as string | undefined,
      strokeWidth: (active as Rect).strokeWidth,
      cornerRadius: (active as Rect).rx,
      fontFamily: (active as IText).fontFamily,
      fontSize: (active as IText).fontSize,
      fontWeight: Number((active as IText).fontWeight) || undefined,
      textAlign: (active as IText).textAlign,
      text: (active as IText).text,
    }
    useEditorStore.getState().setActiveLayerId(meta.id)
    useEditorStore.getState().setSelection(sel)
  }

  updateSelectionProp(patch: Partial<SelectionProps>) {
    const canvas = this.canvas
    const active = canvas?.getActiveObject()
    if (!canvas || !active) return

    if (patch.x !== undefined) active.set('left', patch.x)
    if (patch.y !== undefined) active.set('top', patch.y)
    if (patch.rotation !== undefined) active.set('angle', patch.rotation)
    if (patch.opacity !== undefined) active.set('opacity', patch.opacity)
    if (patch.fill !== undefined) active.set('fill', patch.fill)
    if (patch.stroke !== undefined) active.set('stroke', patch.stroke)
    if (patch.strokeWidth !== undefined) active.set('strokeWidth', patch.strokeWidth)
    if (patch.cornerRadius !== undefined) active.set({ rx: patch.cornerRadius, ry: patch.cornerRadius })
    if (patch.width !== undefined && active.width) active.set('scaleX', patch.width / active.width)
    if (patch.height !== undefined && active.height) active.set('scaleY', patch.height / active.height)
    if (patch.fontFamily !== undefined) active.set('fontFamily', patch.fontFamily)
    if (patch.fontSize !== undefined) active.set('fontSize', patch.fontSize)
    if (patch.fontWeight !== undefined) active.set('fontWeight', patch.fontWeight)
    if (patch.textAlign !== undefined) active.set('textAlign', patch.textAlign)
    if (patch.text !== undefined && active instanceof IText) active.set('text', patch.text)

    active.setCoords()
    canvas.requestRenderAll()
    this.syncSelection()
    useEditorStore.getState().setUnsavedChanges(true)
  }

  commitSelectionChange(label = 'Object modified') {
    this.pushHistory(label)
  }

  deleteSelected() {
    const canvas = this.canvas
    const active = canvas?.getActiveObject() as MetaObject | undefined
    if (!canvas || !active || active.redagalus?.id === BASE_IMAGE_ID) return
    canvas.remove(active)
    canvas.discardActiveObject()
    canvas.requestRenderAll()
    this.pushHistory('Object deleted')
  }

  duplicateSelected() {
    const canvas = this.canvas
    const active = canvas?.getActiveObject() as MetaObject | undefined
    if (!canvas || !active || active.redagalus?.id === BASE_IMAGE_ID) return
    active.clone().then((clone: FabricObject) => {
      clone.set({ left: (active.left ?? 0) + 20, top: (active.top ?? 0) + 20 })
      const meta = active.redagalus
      ;(clone as unknown as MetaObject).redagalus = meta ? { ...meta, id: makeId(meta.kind) } : undefined
      canvas.add(clone)
      canvas.setActiveObject(clone)
      canvas.requestRenderAll()
      this.pushHistory('Object duplicated')
    })
  }

  private clipboard: FabricObject | null = null

  copySelected() {
    const active = this.canvas?.getActiveObject()
    if (!active) return
    active.clone().then((c: FabricObject) => (this.clipboard = c))
  }

  pasteSelected() {
    const canvas = this.canvas
    if (!canvas || !this.clipboard) return
    this.clipboard.clone().then((clone: FabricObject) => {
      clone.set({ left: (clone.left ?? 0) + 20, top: (clone.top ?? 0) + 20 })
      ;(clone as unknown as MetaObject).redagalus = { id: makeId('shape'), name: 'Pasted object', kind: 'shape' }
      canvas.add(clone)
      canvas.setActiveObject(clone)
      canvas.requestRenderAll()
      this.pushHistory('Object pasted')
    })
  }

  // ---------------------------------------------------------------------
  // Transform (rotate / flip / resize)
  // ---------------------------------------------------------------------

  rotate90() {
    const img = this.getBaseImage()
    const canvas = this.canvas
    if (!img || !canvas) return
    const newAngle = ((img.angle ?? 0) + 90) % 360
    img.rotate(newAngle)
    img.setCoords()
    const bounds = img.getBoundingRect()
    img.set({ left: (img.left ?? 0) - bounds.left, top: (img.top ?? 0) - bounds.top })
    img.setCoords()
    const normalizedBounds = img.getBoundingRect()
    useEditorStore.getState().setCanvasSize(Math.round(normalizedBounds.width), Math.round(normalizedBounds.height))
    canvas.requestRenderAll()
    this.fitToWorkspace()
    this.pushHistory('Rotated 90°')
  }

  flipHorizontal() {
    const img = this.getBaseImage()
    if (!img) return
    img.set('flipX', !img.flipX)
    this.canvas?.requestRenderAll()
    this.pushHistory('Flipped horizontally')
  }

  flipVertical() {
    const img = this.getBaseImage()
    if (!img) return
    img.set('flipY', !img.flipY)
    this.canvas?.requestRenderAll()
    this.pushHistory('Flipped vertically')
  }

  resizeImage(width: number, height: number) {
    const img = this.getBaseImage()
    const canvas = this.canvas
    if (!img || !canvas) return
    img.set({ scaleX: width / img.width, scaleY: height / img.height })
    img.setCoords()
    const state = useEditorStore.getState()
    state.setCanvasSize(width, height)
    canvas.requestRenderAll()
    this.fitToWorkspace()
    this.pushHistory('Image resized')
  }

  applyPresetToImage(targetWidth: number, targetHeight: number, mode: 'fit' | 'fill' | 'stretch') {
    const img = this.getBaseImage()
    const canvas = this.canvas
    if (!img || !canvas) return
    const naturalW = img.width
    const naturalH = img.height

    let scaleX: number
    let scaleY: number
    if (mode === 'stretch') {
      scaleX = targetWidth / naturalW
      scaleY = targetHeight / naturalH
    } else {
      const scale = mode === 'fit' ? Math.min(targetWidth / naturalW, targetHeight / naturalH) : Math.max(targetWidth / naturalW, targetHeight / naturalH)
      scaleX = scale
      scaleY = scale
    }

    img.set({
      angle: 0,
      flipX: false,
      flipY: false,
      scaleX,
      scaleY,
      left: (targetWidth - naturalW * scaleX) / 2,
      top: (targetHeight - naturalH * scaleY) / 2,
    })
    img.setCoords()
    useEditorStore.getState().setCanvasSize(targetWidth, targetHeight)
    canvas.requestRenderAll()
    this.fitToWorkspace()
    this.pushHistory('Preset size applied')
  }

  resetTransform() {
    const img = this.getBaseImage()
    const canvas = this.canvas
    if (!img || !canvas) return
    img.set({ angle: 0, flipX: false, flipY: false, scaleX: 1, scaleY: 1, left: 0, top: 0 })
    img.setCoords()
    useEditorStore.getState().setCanvasSize(img.width, img.height)
    canvas.requestRenderAll()
    this.fitToWorkspace()
    this.pushHistory('Transform reset')
  }

  setCornerRadius(radius: number) {
    const img = this.getBaseImage()
    if (!img) return
    if (radius <= 0) {
      img.clipPath = undefined
    } else {
      const clip = new Rect({
        width: img.width,
        height: img.height,
        rx: radius,
        ry: radius,
        originX: 'center',
        originY: 'center',
      })
      img.clipPath = clip
    }
    this.canvas?.requestRenderAll()
    useEditorStore.getState().setUnsavedChanges(true)
  }

  commitCornerRadius() {
    this.pushHistory('Rounded corners applied')
  }

  setAdjustment(kind: 'brightness' | 'contrast' | 'saturation', value: number) {
    const img = this.getBaseImage()
    if (!img) return
    const existing = img.filters?.filter((f) => (f as { redagalusKind?: string }).redagalusKind !== kind) ?? []
    let filter
    if (kind === 'brightness') filter = new filters.Brightness({ brightness: value })
    if (kind === 'contrast') filter = new filters.Contrast({ contrast: value })
    if (kind === 'saturation') filter = new filters.Saturation({ saturation: value })
    if (filter) (filter as unknown as { redagalusKind: string }).redagalusKind = kind
    img.filters = filter ? [...existing, filter] : existing
    img.applyFilters()
    this.canvas?.requestRenderAll()
    useEditorStore.getState().setUnsavedChanges(true)
  }

  commitAdjustment() {
    this.pushHistory('Adjustment applied')
  }

  // ---------------------------------------------------------------------
  // Layers
  // ---------------------------------------------------------------------

  refreshLayers() {
    const canvas = this.canvas
    if (!canvas) return
    const objects = canvas.getObjects().filter((o) => !(o as MetaObject).redagalus?.excludeFromExport)
    const layers: LayerInfo[] = objects
      .filter((o) => (o as MetaObject).redagalus)
      .map((o) => {
        const meta = (o as MetaObject).redagalus!
        return {
          id: meta.id,
          name: meta.name,
          kind: meta.kind,
          visible: o.visible !== false,
        }
      })
      .reverse()
    useEditorStore.getState().setLayers(layers)
  }

  private findObjectById(id: string): FabricObject | undefined {
    return this.canvas?.getObjects().find((o) => (o as MetaObject).redagalus?.id === id)
  }

  selectLayer(id: string) {
    const obj = this.findObjectById(id)
    if (!obj || !this.canvas) return
    this.canvas.setActiveObject(obj)
    this.canvas.requestRenderAll()
    this.syncSelection()
  }

  toggleLayerVisibility(id: string) {
    const obj = this.findObjectById(id)
    if (!obj || !this.canvas) return
    obj.visible = !obj.visible
    this.canvas.requestRenderAll()
    this.refreshLayers()
    this.pushHistory('Layer visibility changed')
  }

  deleteLayer(id: string) {
    const obj = this.findObjectById(id)
    if (!obj || !this.canvas || id === BASE_IMAGE_ID) return
    this.canvas.remove(obj)
    this.canvas.requestRenderAll()
    this.pushHistory('Layer deleted')
  }

  duplicateLayer(id: string) {
    const obj = this.findObjectById(id)
    if (!obj) return
    this.canvas?.setActiveObject(obj)
    this.duplicateSelected()
  }

  moveLayerUp(id: string) {
    const obj = this.findObjectById(id)
    if (!obj || !this.canvas) return
    this.canvas.bringObjectForward(obj)
    this.refreshLayers()
    this.pushHistory('Layer reordered')
  }

  moveLayerDown(id: string) {
    const obj = this.findObjectById(id)
    if (!obj || !this.canvas || id === BASE_IMAGE_ID) return
    this.canvas.sendObjectBackwards(obj)
    this.refreshLayers()
    this.pushHistory('Layer reordered')
  }

  // ---------------------------------------------------------------------
  // History
  // ---------------------------------------------------------------------

  private pushHistory(label: string, isInitial = false) {
    if (this.suppressHistory) return
    const canvas = this.canvas
    if (!canvas) return
    const json = JSON.stringify(canvas.toObject(['redagalus', 'selectable', 'evented']))
    this.history = this.history.slice(0, this.historyIndex + 1)
    const state = useEditorStore.getState()
    this.history.push({ id: makeId('history'), label, json, document: {
      hasDocument: state.hasDocument, hasBaseImage: state.hasBaseImage,
      width: state.canvasWidth, height: state.canvasHeight, imageName: state.imageName,
    } })
    this.historyIndex = this.history.length - 1
    if (!isInitial) useEditorStore.getState().setUnsavedChanges(true)
    this.syncHistoryStore()
  }

  private syncHistoryStore() {
    useEditorStore
      .getState()
      .setHistory(this.history.map((h) => ({ id: h.id, label: h.label })), this.historyIndex)
  }

  canUndo() {
    return this.historyIndex > 0
  }

  canRedo() {
    return this.historyIndex < this.history.length - 1
  }

  undo() {
    if (!this.canUndo()) return
    this.historyIndex -= 1
    this.restoreSnapshot(this.history[this.historyIndex])
  }

  redo() {
    if (!this.canRedo()) return
    this.historyIndex += 1
    this.restoreSnapshot(this.history[this.historyIndex])
  }

  private restoreSnapshot(snapshot: HistorySnapshot) {
    const canvas = this.canvas
    if (!canvas) return
    this.suppressHistory = true
    canvas.loadFromJSON(JSON.parse(snapshot.json)).then(() => {
      canvas.requestRenderAll()
      this.suppressHistory = false
      this.refreshLayers()
      this.syncHistoryStore()
      const d = snapshot.document
      useEditorStore.getState().setDocument(d.hasDocument, d.hasBaseImage, d.imageName, d.width, d.height)
      useEditorStore.getState().setCanvasSize(d.width, d.height)
      useEditorStore.getState().setSelection(null)
      const img = this.getBaseImage()
      if (img) {
        img.setCoords()
        const bounds = img.getBoundingRect()
        useEditorStore.getState().setCanvasSize(Math.round(bounds.width), Math.round(bounds.height))
      }
    })
  }

  // ---------------------------------------------------------------------
  // Export
  // ---------------------------------------------------------------------

  exportDataURL(opts: {
    format: 'png' | 'jpeg' | 'webp'
    quality: number
    width?: number
    height?: number
    transparentBackground?: boolean
  }): string | null {
    const canvas = this.canvas
    if (!canvas) return null
    const state = useEditorStore.getState()
    const srcW = state.canvasWidth
    const srcH = state.canvasHeight
    const targetW = opts.width ?? srcW
    const targetH = opts.height ?? srcH
    if (!state.hasDocument || srcW < 1 || srcH < 1 || targetW < 1 || targetH < 1) return null

    const previousBg = canvas.backgroundColor
    if (opts.format !== 'png' || !opts.transparentBackground) {
      canvas.backgroundColor = '#ffffff'
    } else {
      canvas.backgroundColor = ''
    }

    const activeObj = canvas.getActiveObject()
    canvas.discardActiveObject()
    const previousVpt = canvas.viewportTransform.slice() as typeof canvas.viewportTransform
    canvas.viewportTransform = [1, 0, 0, 1, 0, 0]

    const rendered = canvas.toCanvasElement(1, {
      left: 0,
      top: 0,
      width: srcW,
      height: srcH,
      filter: (obj) => !(obj as MetaObject).redagalus?.excludeFromExport,
    })

    const output = document.createElement('canvas')
    output.width = Math.round(targetW)
    output.height = Math.round(targetH)
    output.getContext('2d')!.drawImage(rendered, 0, 0, output.width, output.height)
    const dataUrl = output.toDataURL(`image/${opts.format}`, opts.quality)

    canvas.viewportTransform = previousVpt
    canvas.backgroundColor = previousBg
    if (activeObj) canvas.setActiveObject(activeObj)
    canvas.requestRenderAll()
    return dataUrl
  }

  downloadImage(fileName: string, opts: Parameters<EditorEngine['exportDataURL']>[0]) {
    const dataUrl = this.exportDataURL(opts)
    if (!dataUrl) return
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // ---------------------------------------------------------------------
  // Project save / load
  // ---------------------------------------------------------------------

  serializeProject(): string {
    const canvas = this.canvas
    const state = useEditorStore.getState()
    return JSON.stringify({
      app: 'RedaGalus',
      version: 1,
      hasDocument: state.hasDocument,
      hasBaseImage: state.hasBaseImage,
      canvasWidth: state.canvasWidth,
      canvasHeight: state.canvasHeight,
      imageName: state.imageName,
      objects: canvas?.toObject(['redagalus', 'selectable', 'evented']),
    })
  }

  downloadProject(fileName: string) {
    const json = this.serializeProject()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName.endsWith('.redagalus.json') ? fileName : `${fileName}.redagalus.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    useEditorStore.getState().setUnsavedChanges(false)
  }

  async loadProjectFromFile(file: File) {
    const text = await file.text()
    let parsed: Record<string, unknown>
    try { parsed = JSON.parse(text) as Record<string, unknown> } catch { this.onImportError?.('This project file is not valid JSON.'); return }
    if (parsed.app !== 'RedaGalus' || parsed.version !== 1 || !parsed.objects || !Number.isFinite(parsed.canvasWidth) || !Number.isFinite(parsed.canvasHeight)) {
      this.onImportError?.('This is not a supported RedaGalus project file.'); return
    }
    const canvas = this.canvas
    if (!canvas) return
    this.suppressHistory = true
    await canvas.loadFromJSON(parsed.objects)
    canvas.requestRenderAll()
    this.suppressHistory = false
    const state = useEditorStore.getState()
    const width = parsed.canvasWidth as number
    const height = parsed.canvasHeight as number
    const hasBaseImage = Boolean(parsed.hasBaseImage ?? this.getBaseImage())
    state.setDocument(true, hasBaseImage, String(parsed.imageName ?? 'project'), width, height)
    state.setCanvasSize(width, height)
    this.history = []
    this.historyIndex = -1
    this.pushHistory('Project opened', true)
    this.refreshLayers()
    this.fitToWorkspace()
  }
}

export const editorEngine = new EditorEngine()
