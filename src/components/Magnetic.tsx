import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import { useRef } from 'react'
import styles from './Magnetic.module.css'

interface MagneticProps {
  children: ReactNode
  /** How strongly the element follows the cursor (0–1). */
  strength?: number
}

/**
 * Wraps an element so it gently drifts toward the cursor while hovered,
 * then springs back on leave. Pointer-only — untouched on touch devices.
 */
export function Magnetic({ children, strength = 0.35 }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null)

  function handleMove(event: ReactMouseEvent<HTMLSpanElement>) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = event.clientX - (rect.left + rect.width / 2)
    const y = event.clientY - (rect.top + rect.height / 2)
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
  }

  function handleLeave() {
    if (ref.current) ref.current.style.transform = 'translate(0, 0)'
  }

  return (
    <span ref={ref} className={styles.magnetic} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      {children}
    </span>
  )
}
