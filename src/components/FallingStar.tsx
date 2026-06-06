import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import styles from './FallingStar.module.css'

type Phase = 'idle' | 'falling' | 'impact'

interface TrailPoint {
  id: number
  x: number
  y: number
}

interface Confetti {
  id: number
  tx: number
  ty: number
  rot: number
  w: number
  h: number
  color: string
  delay: number
}

interface FallingStarProps {
  targetId?: string
  delay?: number
}

const CONFETTI_COLORS = ['#dab13e', '#ffd24a', '#16161a', '#c79a2e', '#16161a', '#ffffff']

function makeConfetti(): Confetti[] {
  return Array.from({ length: 32 }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const dist = 90 + Math.random() * 180
    return {
      id: i,
      tx: Math.cos(angle) * dist,
      ty: Math.sin(angle) * dist + 100 + Math.random() * 150, // gravity bias downward
      rot: (Math.random() * 2 - 1) * 600,
      w: 6 + Math.random() * 7,
      h: 10 + Math.random() * 8,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      delay: Math.random() * 0.08,
    }
  })
}

/**
 * A big 5-pointed shooting star that falls slowly, leaves a fading comet
 * trail, then crashes onto the CTA — bursting confetti and making the button
 * blink black-yellow. Runs once per page load; skipped for reduced motion.
 */
export function FallingStar({ targetId = 'start-project-cta', delay = 1000 }: FallingStarProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [star, setStar] = useState({ x: 0, y: 0 })
  const [impact, setImpact] = useState({ x: 0, y: 0 })
  const [trail, setTrail] = useState<TrailPoint[]>([])
  const [confetti, setConfetti] = useState<Confetti[]>([])
  const started = useRef(false)
  const shapeRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef(0)
  const idRef = useRef(0)

  useEffect(() => {
    if (started.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId)
      if (!el) return
      const rect = el.getBoundingClientRect()
      const targetX = rect.left + rect.width / 2
      const targetY = rect.top + rect.height / 2
      const startX = targetX + Math.min(window.innerWidth * 0.4, 520)
      const startY = -200

      started.current = true
      setImpact({ x: targetX, y: targetY })
      setStar({ x: startX, y: startY })
      setPhase('falling')

      requestAnimationFrame(() =>
        requestAnimationFrame(() => setStar({ x: targetX, y: targetY })),
      )
    }, delay)

    return () => window.clearTimeout(timer)
  }, [targetId, delay])

  useEffect(() => {
    if (phase !== 'falling') return
    let last = 0
    const loop = (now: number) => {
      const node = shapeRef.current
      if (node && now - last > 40) {
        const r = node.getBoundingClientRect()
        setTrail((t) => [
          ...t,
          { id: idRef.current++, x: r.left + r.width / 2, y: r.top + r.height / 2 },
        ])
        last = now
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase])

  function handleArrive() {
    if (phase !== 'falling') return
    setPhase('impact')
    setConfetti(makeConfetti())
    const btn = document.getElementById(targetId)
    if (btn) {
      btn.classList.add('cta-hit')
      window.setTimeout(() => btn.classList.remove('cta-hit'), 950)
    }
    window.setTimeout(() => {
      setPhase('idle')
      setConfetti([])
    }, 1400)
  }

  function removeTrail(id: number) {
    setTrail((t) => t.filter((p) => p.id !== id))
  }

  if (phase === 'idle' && trail.length === 0) return null

  return (
    <div className={styles.layer} aria-hidden="true">
      {trail.map((p) => (
        <span
          key={p.id}
          className={styles.trailDot}
          style={{ left: p.x, top: p.y }}
          onAnimationEnd={() => removeTrail(p.id)}
        />
      ))}

      {phase === 'falling' && (
        <div
          className={styles.star}
          style={{ left: star.x, top: star.y }}
          onTransitionEnd={handleArrive}
        >
          <div ref={shapeRef} className={styles.shape} />
        </div>
      )}

      {phase === 'impact' && (
        <div className={styles.burst} style={{ left: impact.x, top: impact.y }}>
          <span className={styles.flash} />
          <span className={styles.ring} />
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={styles.spark}
              style={{ '--a': `${(360 / 10) * i}deg` } as CSSProperties}
            />
          ))}
          {confetti.map((c) => (
            <span
              key={c.id}
              className={styles.confetti}
              style={
                {
                  width: c.w,
                  height: c.h,
                  background: c.color,
                  animationDelay: `${c.delay}s`,
                  '--tx': `${c.tx}px`,
                  '--ty': `${c.ty}px`,
                  '--rot': `${c.rot}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
