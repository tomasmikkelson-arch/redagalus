import { useEditorStore } from '../../store/editorStore'
import styles from './RightPanel.module.css'

export function HistoryPanel() {
  const history = useEditorStore((s) => s.history)
  const historyIndex = useEditorStore((s) => s.historyIndex)

  if (history.length === 0) {
    return <p className={styles.emptyHint}>Your recent actions will appear here.</p>
  }

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>History</h3>
      {history.map((entry, i) => (
        <div key={entry.id} className={`${styles.historyItem} ${i === historyIndex ? styles.historyItemActive : ''}`}>
          <span className={styles.historyDot} />
          {entry.label}
        </div>
      ))}
    </div>
  )
}
