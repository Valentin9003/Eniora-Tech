import { useEffect, useRef } from 'react'
import styles from './ParticleField.module.css'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
}

/**
 * Lightweight canvas "constellation" — drifting nodes connected by lines,
 * with a subtle repel reaction to the cursor. Cleans up on unmount and
 * renders a single static frame when reduced motion is requested.
 */
export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let frame = 0
    let particles: Particle[] = []
    const mouse = { x: -9999, y: -9999 }

    const LINK_DISTANCE = 175
    const SPEED = 0.22
    const DENSITY = 0.00009
    const DOT_RADIUS = 3.2
    const LINE_WIDTH = 1.9

    // Arrow expressions (declared after the null-guards) so TypeScript keeps
    // `canvas` / `ctx` narrowed to non-null inside these closures.
    const createParticles = () => {
      const count = Math.min(120, Math.max(26, Math.floor(width * height * DENSITY)))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * SPEED,
        vy: (Math.random() - 0.5) * SPEED,
      }))
    }

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = parent.clientWidth
      height = parent.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      createParticles()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy

        if (p.x <= 0 || p.x >= width) p.vx *= -1
        if (p.y <= 0 || p.y >= height) p.vy *= -1

        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 130 && dist > 0) {
          const push = (130 - dist) / 130
          p.x += (dx / dist) * push * 1.1
          p.y += (dy / dist) * push * 1.1
        }
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < LINK_DISTANCE) {
            const alpha = (1 - dist / LINK_DISTANCE) * 0.6
            ctx.strokeStyle = `rgba(196, 154, 46, ${alpha})`
            ctx.lineWidth = LINE_WIDTH
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, DOT_RADIUS, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(184, 144, 42, 0.9)'
        ctx.fill()
      }
    }

    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }

    const handleMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = event.clientX - rect.left
      mouse.y = event.clientY - rect.top
    }

    const handleLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseout', handleLeave)

    if (prefersReduced) {
      draw()
    } else {
      frame = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseout', handleLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
