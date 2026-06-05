import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import { useRef } from 'react'
import styles from './SpotlightCard.module.css'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
}

/**
 * Interactive card with a cursor-following glow ("spotlight") and a lift
 * on hover. The spotlight position is written to CSS custom properties so
 * the visual work stays in the GPU-friendly stylesheet.
 */
export function SpotlightCard({ children, className }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  function handleMove(event: ReactMouseEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  const classes = [styles.card, className].filter(Boolean).join(' ')

  return (
    <div ref={ref} className={classes} onMouseMove={handleMove}>
      <span className={styles.spotlight} aria-hidden="true" />
      <span className={styles.border} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
    </div>
  )
}
