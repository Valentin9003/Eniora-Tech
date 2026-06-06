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

// Code-themed tokens that float in the background — a clear nod to the craft.
const tokens: Token[] = [
  { text: '{ }', top: 8, left: 4, size: 4.2, dur: 13, delay: 0, rot: -10 },
  { text: '</>', top: 20, left: 82, size: 3.6, dur: 16, delay: 1.2, rot: 8 },
  { text: '=>', top: 66, left: 8, size: 3.8, dur: 14, delay: 0.6, rot: -6 },
  { text: 'const', top: 84, left: 64, size: 2.8, dur: 18, delay: 2, rot: 4 },
  { text: 'async', top: 12, left: 44, size: 2.8, dur: 17, delay: 0.4, rot: -4 },
  { text: 'await', top: 56, left: 86, size: 2.6, dur: 15, delay: 1.6, rot: 6 },
  { text: '0 1', top: 38, left: 2, size: 3.6, dur: 12, delay: 0.9, rot: 0 },
  { text: '<T>', top: 86, left: 26, size: 3.2, dur: 19, delay: 1.1, rot: -8 },
  { text: '( )', top: 28, left: 62, size: 3.8, dur: 13, delay: 0.3, rot: 10 },
  { text: ';', top: 50, left: 48, size: 4.6, dur: 12, delay: 1.4, rot: 0 },
  { text: '#', top: 6, left: 70, size: 3.4, dur: 16, delay: 0.8, rot: 6 },
  { text: '[ ]', top: 74, left: 50, size: 3.2, dur: 15, delay: 2.2, rot: -6 },
  { text: 'class', top: 44, left: 22, size: 2.8, dur: 20, delay: 0.2, rot: 5 },
  { text: 'return', top: 16, left: 14, size: 2.6, dur: 18, delay: 1.8, rot: -3 },
  { text: '=> {}', top: 62, left: 34, size: 3.0, dur: 15, delay: 1, rot: 8 },
  { text: 'API', top: 34, left: 90, size: 3.0, dur: 17, delay: 0.5, rot: -5 },
  { text: 'void', top: 90, left: 78, size: 2.6, dur: 16, delay: 1.3, rot: 4 },
  { text: '&&', top: 24, left: 34, size: 3.4, dur: 12, delay: 0.7, rot: -7 },
  { text: 'null', top: 78, left: 12, size: 2.6, dur: 19, delay: 2.4, rot: 6 },
  { text: 'i++', top: 70, left: 88, size: 3.0, dur: 13, delay: 1.7, rot: -6 },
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
