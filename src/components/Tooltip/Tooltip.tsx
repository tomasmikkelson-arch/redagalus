import { useId, useState, type ReactNode } from 'react'
import styles from './Tooltip.module.css'

interface TooltipProps {
  label: string
  shortcut?: string
  children: ReactNode
  side?: 'right' | 'bottom'
}

export function Tooltip({ label, shortcut, children, side = 'right' }: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const id = useId()

  return (
    <span
      className={styles.wrapper}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span role="tooltip" id={id} className={`${styles.tooltip} ${styles[side]}`}>
          {label}
          {shortcut && <span className={styles.shortcut}>{shortcut}</span>}
        </span>
      )}
    </span>
  )
}
