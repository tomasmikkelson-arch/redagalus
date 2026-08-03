import { useEditorStore } from '../../store/editorStore'
import { Icon } from '../icons/Icon'
import { PropertiesPanel } from './PropertiesPanel'
import { LayersPanel } from './LayersPanel'
import { HistoryPanel } from './HistoryPanel'
import styles from './RightPanel.module.css'

const TABS = [
  { id: 'properties', label: 'Properties', icon: 'properties' },
  { id: 'layers', label: 'Layers', icon: 'layers' },
  { id: 'history', label: 'History', icon: 'history' },
] as const

export function RightPanel() {
  const visible = useEditorStore((s) => s.rightPanelVisible)
  const tab = useEditorStore((s) => s.rightPanelTab)
  const setTab = useEditorStore((s) => s.setRightPanelTab)

  if (!visible) return null

  return (
    <aside className={styles.panel} aria-label="Properties, layers, and history">
      <div className={styles.tabs} role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} size={15} />
            {t.label}
          </button>
        ))}
      </div>
      <div className={styles.content}>
        {tab === 'properties' && <PropertiesPanel />}
        {tab === 'layers' && <LayersPanel />}
        {tab === 'history' && <HistoryPanel />}
      </div>
    </aside>
  )
}
