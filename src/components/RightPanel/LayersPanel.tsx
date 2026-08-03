import { useEditorStore } from '../../store/editorStore'
import { editorEngine } from '../../lib/engine/EditorEngine'
import { Icon } from '../icons/Icon'
import type { IconName } from '../icons/Icon'
import styles from './RightPanel.module.css'

const KIND_ICON: Record<string, IconName> = {
  image: 'image',
  text: 'text',
  shape: 'shapes',
  drawing: 'brush',
  blur: 'blur',
}

export function LayersPanel() {
  const layers = useEditorStore((s) => s.layers)
  const activeLayerId = useEditorStore((s) => s.activeLayerId)
  const hasDocument = useEditorStore((s) => s.hasDocument)

  if (!hasDocument) {
    return <p className={styles.emptyHint}>Upload an image to start building layers.</p>
  }

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Layers</h3>
      {layers.map((layer) => (
        <div
          key={layer.id}
          className={`${styles.layerRow} ${activeLayerId === layer.id ? styles.layerRowActive : ''}`}
          onClick={() => editorEngine.selectLayer(layer.id)}
        >
          <span className={styles.layerIcon}>
            <Icon name={KIND_ICON[layer.kind] ?? 'shapes'} size={15} />
          </span>
          <span className={styles.layerName}>{layer.name}</span>
          <div className={styles.layerActions}>
            <button
              className={styles.iconButton}
              aria-label={layer.visible ? 'Hide layer' : 'Show layer'}
              onClick={(e) => {
                e.stopPropagation()
                editorEngine.toggleLayerVisibility(layer.id)
              }}
            >
              <Icon name={layer.visible ? 'eye' : 'eye-off'} size={14} />
            </button>
            <button
              className={styles.iconButton}
              aria-label="Duplicate layer"
              onClick={(e) => {
                e.stopPropagation()
                editorEngine.duplicateLayer(layer.id)
              }}
            >
              <Icon name="duplicate" size={14} />
            </button>
            {layer.kind !== 'image' && (
              <button
                className={styles.iconButton}
                aria-label="Delete layer"
                onClick={(e) => {
                  e.stopPropagation()
                  editorEngine.deleteLayer(layer.id)
                }}
              >
                <Icon name="trash" size={14} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
