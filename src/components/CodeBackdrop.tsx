import type { CSSProperties } from 'react'
import styles from './CodeBackdrop.module.css'

interface Token {
  text: string
  top: number
  left: number
  size: number
  dur: number
  delay: number
  rot: number
}

// Code-themed tokens that slowly float in the background — a nod to the craft.
const tokens: Token[] = [
  { text: '{ }', top: 10, left: 6, size: 2.4, dur: 15, delay: 0, rot: -10 },
  { text: '</>', top: 22, left: 84, size: 2.0, dur: 18, delay: 1.2, rot: 8 },
  { text: '=>', top: 70, left: 12, size: 2.2, dur: 16, delay: 0.6, rot: -6 },
  { text: 'const', top: 82, left: 70, size: 1.5, dur: 20, delay: 2, rot: 4 },
  { text: 'async', top: 14, left: 46, size: 1.4, dur: 19, delay: 0.4, rot: -4 },
  { text: 'await', top: 60, left: 88, size: 1.3, dur: 17, delay: 1.6, rot: 6 },
  { text: '0 1', top: 40, left: 4, size: 2.0, dur: 14, delay: 0.9, rot: 0 },
  { text: '<T>', top: 88, left: 30, size: 1.8, dur: 21, delay: 1.1, rot: -8 },
  { text: '( )', top: 30, left: 64, size: 2.2, dur: 15, delay: 0.3, rot: 10 },
  { text: ';', top: 52, left: 50, size: 2.8, dur: 13, delay: 1.4, rot: 0 },
  { text: '#', top: 8, left: 72, size: 2.0, dur: 18, delay: 0.8, rot: 6 },
  { text: '[ ]', top: 76, left: 52, size: 1.8, dur: 16, delay: 2.2, rot: -6 },
  { text: 'class', top: 46, left: 26, size: 1.4, dur: 22, delay: 0.2, rot: 5 },
  { text: 'return', top: 18, left: 18, size: 1.3, dur: 20, delay: 1.8, rot: -3 },
  { text: '=> {}', top: 64, left: 36, size: 1.6, dur: 17, delay: 1, rot: 8 },
  { text: 'API', top: 36, left: 90, size: 1.6, dur: 19, delay: 0.5, rot: -5 },
]

export function CodeBackdrop() {
  return (
    <div className={styles.field} aria-hidden="true">
      {tokens.map((token, index) => (
        <span
          key={index}
          className={styles.token}
          style={
            {
              top: `${token.top}%`,
              left: `${token.left}%`,
              animationDuration: `${token.dur}s`,
              animationDelay: `${token.delay}s`,
              '--rot': `${token.rot}deg`,
              '--size': `${token.size}rem`,
            } as CSSProperties
          }
        >
          {token.text}
        </span>
      ))}
    </div>
  )
}
