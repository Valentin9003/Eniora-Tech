import type { CSSProperties, ReactNode } from 'react'
import { useReveal } from '../hooks/useReveal'
import styles from './Reveal.module.css'

interface RevealProps {
  children: ReactNode
  /** Stagger delay in milliseconds. */
  delay?: number
  className?: string
}

/**
 * Fades + lifts its children into view on scroll. Pure CSS transition,
 * driven by an IntersectionObserver — no animation library required.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const { ref, visible } = useReveal()

  const classes = [styles.reveal, visible ? styles.visible : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={ref} className={classes} style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  )
}
