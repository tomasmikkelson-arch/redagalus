import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import styles from './RightPanel.module.css'

const FONT_FAMILIES = ['Inter', 'Helvetica', 'Georgia', 'Courier New', 'Verdana']

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
    </label>
  )
}

export function PropertiesPanel() {
  const selection = useEditorStore((s) => s.selection)
  const activeTool = useEditorStore((s) => s.activeTool)
  const hasDocument = useEditorStore((s) => s.hasDocument)
  const hasBaseImage = useEditorStore((s) => s.hasBaseImage)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const brushColor = useEditorStore((s) => s.brushColor)
  const brushSize = useEditorStore((s) => s.brushSize)
  const brushOpacity = useEditorStore((s) => s.brushOpacity)
  const eraserSize = useEditorStore((s) => s.eraserSize)
  const blurIntensity = useEditorStore((s) => s.blurIntensity)
  const shapeKind = useEditorStore((s) => s.shapeKind)
  const shapeFill = useEditorStore((s) => s.shapeFill)
  const shapeStroke = useEditorStore((s) => s.shapeStroke)
  const shapeStrokeWidth = useEditorStore((s) => s.shapeStrokeWidth)

  if (activeTool === 'brush') {
    return (
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Brush</h3>
        <div className={styles.row}>
          <div className={styles.swatchRow}>
            <input
              type="color"
              value={brushColor}
              onChange={(e) => {
                useEditorStore.getState().setBrushColor(e.target.value)
                editorEngine.updateBrushSettings()
              }}
              aria-label="Brush color"
            />
            <span className={styles.swatchLabel}>Color</span>
          </div>
        </div>
        <Field label={`Size — ${brushSize}px`}>
          <input
            type="range"
            min={1}
            max={80}
            value={brushSize}
            onChange={(e) => {
              useEditorStore.getState().setBrushSize(Number(e.target.value))
              editorEngine.updateBrushSettings()
            }}
          />
        </Field>
        <Field label={`Opacity — ${Math.round(brushOpacity * 100)}%`}>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={brushOpacity}
            onChange={(e) => {
              useEditorStore.getState().setBrushOpacity(Number(e.target.value))
              editorEngine.updateBrushSettings()
            }}
          />
        </Field>
      </div>
    )
  }

  if (activeTool === 'eraser') {
    return (
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Eraser</h3>
        <Field label={`Size — ${eraserSize}px`}>
          <input
            type="range"
            min={4}
            max={160}
            value={eraserSize}
            onChange={(e) => useEditorStore.getState().setEraserSize(Number(e.target.value))}
          />
        </Field>
        <p className={styles.emptyHint}>Click and drag over the photo to erase to transparency.</p>
      </div>
    )
  }

  if (activeTool === 'blur') {
    return (
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Blur / Pixelate</h3>
        <Field label={`Intensity — ${blurIntensity}`}>
          <input
            type="range"
            min={2}
            max={40}
            value={blurIntensity}
            onChange={(e) => useEditorStore.getState().setBlurIntensity(Number(e.target.value))}
          />
        </Field>
        <p className={styles.emptyHint}>Drag the region over faces, numbers, or addresses, then apply.</p>
      </div>
    )
  }

  if (activeTool === 'shapes' && !selection) {
    return (
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Shape</h3>
        <div className={styles.alignGroup}>
          {(['rectangle', 'ellipse', 'line', 'arrow'] as const).map((kind) => (
            <button
              key={kind}
              className={`${styles.alignButton} ${shapeKind === kind ? styles.active : ''}`}
              onClick={() => useEditorStore.getState().setShapeKind(kind)}
              aria-label={kind}
            >
              <Icon name={kind} size={16} />
            </button>
          ))}
        </div>
        <Field label="Fill">
          <input
            type="color"
            value={shapeFill}
            onChange={(e) => useEditorStore.getState().setShapeFill(e.target.value)}
          />
        </Field>
        <Field label="Stroke">
          <input
            type="color"
            value={shapeStroke}
            onChange={(e) => useEditorStore.getState().setShapeStroke(e.target.value)}
          />
        </Field>
        <Field label={`Stroke width — ${shapeStrokeWidth}px`}>
          <input
            type="range"
            min={0}
            max={20}
            value={shapeStrokeWidth}
            onChange={(e) => useEditorStore.getState().setShapeStrokeWidth(Number(e.target.value))}
          />
        </Field>
        <p className={styles.emptyHint}>Click on the canvas to place the shape.</p>
      </div>
    )
  }

  if (activeTool === 'transform' && hasBaseImage) {
    return (
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Transform</h3>
        <div className={styles.alignGroup} style={{ marginBottom: 14 }}>
          <button className={styles.alignButton} onClick={() => editorEngine.rotate90()} aria-label="Rotate 90°">
            <Icon name="rotate" size={16} />
          </button>
          <button className={styles.alignButton} onClick={() => editorEngine.flipHorizontal()} aria-label="Flip horizontal">
            <Icon name="flip-h" size={16} />
          </button>
          <button className={styles.alignButton} onClick={() => editorEngine.flipVertical()} aria-label="Flip vertical">
            <Icon name="flip-v" size={16} />
          </button>
        </div>
        <div className={styles.row}>
          <Field label="Width">
            <input
              type="number"
              className={styles.numberInput}
              value={canvasWidth}
              onChange={(e) => editorEngine.resizeImage(Number(e.target.value), canvasHeight)}
            />
          </Field>
          <Field label="Height">
            <input
              type="number"
              className={styles.numberInput}
              value={canvasHeight}
              onChange={(e) => editorEngine.resizeImage(canvasWidth, Number(e.target.value))}
            />
          </Field>
        </div>
        <h3 className={styles.sectionTitle} style={{ marginTop: 18 }}>
          Adjustments
        </h3>
        <AdjustmentSlider kind="brightness" label="Brightness" min={-0.5} max={0.5} />
        <AdjustmentSlider kind="contrast" label="Contrast" min={-0.5} max={0.5} />
        <AdjustmentSlider kind="saturation" label="Saturation" min={-1} max={1} />
        <button className={styles.alignButton} style={{ width: '100%', marginTop: 6 }} onClick={() => editorEngine.resetTransform()}>
          Reset transform
        </button>
      </div>
    )
  }

  if (activeTool === 'frame' && hasBaseImage) {
    const radius = selection?.cornerRadius ?? 0
    return (
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Rounded Corners</h3>
        <Field label={`Corner radius — ${radius}px`}>
          <input
            type="range"
            min={0}
            max={200}
            defaultValue={0}
            onChange={(e) => editorEngine.setCornerRadius(Number(e.target.value))}
            onMouseUp={() => editorEngine.commitCornerRadius()}
          />
        </Field>
        <p className={styles.emptyHint}>PNG exports keep transparency outside the rounded area. JPG exports fill it with white.</p>
      </div>
    )
  }

  if (!selection) {
    return <p className={styles.emptyHint}>{hasDocument ? 'Select an object to see its properties.' : 'Create a blank document or import an image to begin.'}</p>
  }

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Properties</h3>
      <div className={styles.row}>
        <Field label="X">
          <input
            type="number"
            className={styles.numberInput}
            value={selection.x}
            onChange={(e) => editorEngine.updateSelectionProp({ x: Number(e.target.value) })}
            onBlur={() => editorEngine.commitSelectionChange()}
          />
        </Field>
        <Field label="Y">
          <input
            type="number"
            className={styles.numberInput}
            value={selection.y}
            onChange={(e) => editorEngine.updateSelectionProp({ y: Number(e.target.value) })}
            onBlur={() => editorEngine.commitSelectionChange()}
          />
        </Field>
      </div>
      <div className={styles.row}>
        <Field label="Width">
          <input
            type="number"
            className={styles.numberInput}
            value={selection.width}
            onChange={(e) => editorEngine.updateSelectionProp({ width: Number(e.target.value) })}
            onBlur={() => editorEngine.commitSelectionChange()}
          />
        </Field>
        <Field label="Height">
          <input
            type="number"
            className={styles.numberInput}
            value={selection.height}
            onChange={(e) => editorEngine.updateSelectionProp({ height: Number(e.target.value) })}
            onBlur={() => editorEngine.commitSelectionChange()}
          />
        </Field>
      </div>
      <Field label={`Rotation — ${selection.rotation}°`}>
        <input
          type="range"
          min={0}
          max={360}
          value={selection.rotation}
          onChange={(e) => editorEngine.updateSelectionProp({ rotation: Number(e.target.value) })}
          onMouseUp={() => editorEngine.commitSelectionChange()}
        />
      </Field>
      <Field label={`Opacity — ${Math.round(selection.opacity * 100)}%`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={selection.opacity}
          onChange={(e) => editorEngine.updateSelectionProp({ opacity: Number(e.target.value) })}
          onMouseUp={() => editorEngine.commitSelectionChange()}
        />
      </Field>

      {selection.kind === 'shape' && (
        <>
          <Field label="Fill">
            <input
              type="color"
              value={selection.fill ?? '#8A31EF'}
              onChange={(e) => editorEngine.updateSelectionProp({ fill: e.target.value })}
              onBlur={() => editorEngine.commitSelectionChange()}
            />
          </Field>
          <Field label="Stroke">
            <input
              type="color"
              value={selection.stroke ?? '#323338'}
              onChange={(e) => editorEngine.updateSelectionProp({ stroke: e.target.value })}
              onBlur={() => editorEngine.commitSelectionChange()}
            />
          </Field>
          <Field label={`Stroke width — ${selection.strokeWidth ?? 0}px`}>
            <input
              type="range"
              min={0}
              max={30}
              value={selection.strokeWidth ?? 0}
              onChange={(e) => editorEngine.updateSelectionProp({ strokeWidth: Number(e.target.value) })}
              onMouseUp={() => editorEngine.commitSelectionChange()}
            />
          </Field>
          {selection.shapeKind === 'rectangle' && (
            <Field label={`Corner radius — ${selection.cornerRadius ?? 0}px`}>
              <input
                type="range"
                min={0}
                max={80}
                value={selection.cornerRadius ?? 0}
                onChange={(e) => editorEngine.updateSelectionProp({ cornerRadius: Number(e.target.value) })}
                onMouseUp={() => editorEngine.commitSelectionChange()}
              />
            </Field>
          )}
        </>
      )}

      {selection.kind === 'text' && (
        <>
          <Field label="Text">
            <input
              type="text"
              value={selection.text ?? ''}
              onChange={(e) => editorEngine.updateSelectionProp({ text: e.target.value })}
              onBlur={() => editorEngine.commitSelectionChange()}
            />
          </Field>
          <Field label="Font">
            <select
              value={selection.fontFamily ?? 'Inter'}
              onChange={(e) => {
                editorEngine.updateSelectionProp({ fontFamily: e.target.value })
                editorEngine.commitSelectionChange()
              }}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </Field>
          <div className={styles.row}>
            <Field label="Size">
              <input
                type="number"
                className={styles.numberInput}
                value={selection.fontSize ?? 36}
                onChange={(e) => editorEngine.updateSelectionProp({ fontSize: Number(e.target.value) })}
                onBlur={() => editorEngine.commitSelectionChange()}
              />
            </Field>
            <Field label="Weight">
              <select
                value={selection.fontWeight ?? 500}
                onChange={(e) => {
                  editorEngine.updateSelectionProp({ fontWeight: Number(e.target.value) })
                  editorEngine.commitSelectionChange()
                }}
              >
                {[400, 500, 600, 700].map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Color">
            <input
              type="color"
              value={selection.fill ?? '#323338'}
              onChange={(e) => editorEngine.updateSelectionProp({ fill: e.target.value })}
              onBlur={() => editorEngine.commitSelectionChange()}
            />
          </Field>
          <div className={styles.alignGroup}>
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                className={`${styles.alignButton} ${selection.textAlign === align ? styles.active : ''}`}
                onClick={() => {
                  editorEngine.updateSelectionProp({ textAlign: align })
                  editorEngine.commitSelectionChange()
                }}
                aria-label={`Align ${align}`}
              >
                <Icon name={`align-${align}`} size={16} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function AdjustmentSlider({
  kind,
  label,
  min,
  max,
}: {
  kind: 'brightness' | 'contrast' | 'saturation'
  label: string
  min: number
  max: number
}) {
  return (
    <Field label={label}>
      <input
        type="range"
        min={min}
        max={max}
        step={0.02}
        defaultValue={0}
        onChange={(e) => editorEngine.setAdjustment(kind, Number(e.target.value))}
        onMouseUp={() => editorEngine.commitAdjustment()}
      />
    </Field>
  )
}
