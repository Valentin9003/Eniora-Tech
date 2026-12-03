import { createSpaceGL } from './spaceGL'
import { createSpace2D } from './space2D'
import type { CinemaView, SpaceFrame, SpaceRenderer } from './types'

const shots: Record<CinemaView, number> = { panorama: 0, horizon: 1, planet: 2 }
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const cometDuration = 3.4

export function mountCinema(
  host: HTMLDivElement,
  onPlayback: (playing: boolean) => void,
  onReady: (ready: boolean) => void,
) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const compact = window.matchMedia('(max-width: 839px) and (orientation: portrait)')
  const frame: SpaceFrame = { time: 0, yaw: 0, pitch: 0, focus: 0, impulse: 0, comet: -1, compact: compact.matches, immersive: 0, scroll: 0 }
  let canvas: HTMLCanvasElement
  let renderer: SpaceRenderer | null = null
  let playing = !reduced.matches
  let immersive = false
  let raf = 0
  let last = 0
  let targetShot = 0
  let pointerX = 0
  let pointerY = 0
  let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null
  let lockedYaw = 0
  let lockedPitch = 0
  let cometStartedAt = -Infinity
  let nextComet = 2.1
  let quality = 1
  let slowFrames = 0
  let width = 0
  let height = 0
  let deviceScale = 0
  let disposed = false

  function install(preferGL: boolean) {
    const fresh = document.createElement('canvas')
    fresh.setAttribute('aria-hidden', 'true')
    host.replaceChildren(fresh)
    canvas = fresh
    try {
      renderer = preferGL ? createSpaceGL(fresh) : createSpace2D(fresh)
    } catch {
      renderer = null
    }
    if (!renderer && preferGL) return install(false)
    if (!renderer) {
      delete host.dataset.renderer
      onReady(false)
      return
    }
    host.dataset.renderer = preferGL ? 'webgl' : '2d'
    if (preferGL) canvas.addEventListener('webglcontextlost', recoverContext)
    onReady(true)
  }

  function recoverContext(event: Event) {
    event.preventDefault()
    if (disposed) return
    canvas.removeEventListener('webglcontextlost', recoverContext)
    renderer?.destroy()
    renderer = null
    width = 0
    quality = 1
    install(false)
    resize()
    schedule()
  }

  function resize() {
    if (!renderer) return
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    frame.compact = compact.matches
    const maxPixels = frame.compact ? 710000 : 1450000
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(maxPixels / (w * h))) * quality
    if (w === width && h === height && dpr === deviceScale) return
    width = w
    height = h
    deviceScale = dpr
    renderer.resize(w, h, dpr)
    renderer.draw(frame)
  }

  function paint(now: number) {
    raf = 0
    if (!renderer || document.hidden || !playing) return
    const targetFps = frame.scroll > .95 && !immersive ? 24 : frame.compact ? 32 : 48
    if (!last) last = now - 1000 / targetFps
    const elapsed = now - last
    if (elapsed >= 1000 / targetFps - 1) {
      last = now
      const dt = Math.min(elapsed / 1000, .16)
      frame.time += dt
      frame.immersive += (Number(immersive) - frame.immersive) * (1 - Math.exp(-dt * 4))
      const ease = 1 - Math.exp(-dt * 5.2)
      const yaw = lockedYaw + pointerX * .34 + .21 * Math.sin(frame.time * .12)
      const pitch = lockedPitch + pointerY * .22 + .12 * Math.sin(frame.time * .16 + .35)
      frame.yaw += (clamp(yaw, -1, 1) - frame.yaw) * ease
      frame.pitch += (clamp(pitch, -1, 1) - frame.pitch) * ease
      frame.focus += (targetShot - frame.focus) * (1 - Math.exp(-dt * 2.6))
      if (Math.abs(frame.focus - targetShot) < .001) frame.focus = targetShot
      if (frame.time >= nextComet) startComet()
      const phase = (frame.time - cometStartedAt) / cometDuration
      frame.comet = phase <= 1 ? phase : -1
      frame.impulse = phase <= 1 ? Math.sin(Math.PI * phase) : 0
      renderer.draw(frame)

      // Lower the pixel count after sustained missed frames, without slowing the animation clock.
      slowFrames = elapsed > 85 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames >= 12 && quality > .52) {
        quality = Math.max(.52, quality * .82)
        slowFrames = 0
        resize()
      }
    }
    raf = requestAnimationFrame(paint)
  }

  function schedule() {
    cancelAnimationFrame(raf)
    raf = 0
    last = 0
    if (playing && renderer && !document.hidden) raf = requestAnimationFrame(paint)
  }

  function setPlaying(value: boolean) {
    playing = value
    onPlayback(value)
    schedule()
  }
  function applySystemPreference(event: MediaQueryListEvent) { setPlaying(!event.matches) }
  function startComet() {
    cometStartedAt = frame.time
    nextComet = frame.time + 13.5 + 3.2 * (1 + Math.sin(frame.time * .51))
  }
  function onScroll() {
    frame.scroll = immersive ? 0 : clamp(window.scrollY / Math.max(450, window.innerHeight * .95), 0, 1)
    if (!playing && !document.hidden) renderer?.draw(frame)
  }
  function onMove(e: PointerEvent) {
    if (drag?.id === e.pointerId) {
      lockedYaw = clamp(drag.yaw + (e.clientX - drag.x) * 2.3 / Math.max(1, width), -1, 1)
      lockedPitch = clamp(drag.pitch + (e.clientY - drag.y) * 1.8 / Math.max(1, height), -1, 1)
      if (!playing) {
        frame.yaw = lockedYaw
        frame.pitch = lockedPitch
        renderer?.draw(frame)
      }
      return
    }
    if (e.pointerType !== 'mouse' || !playing) return
    pointerX = clamp(e.clientX / Math.max(1, innerWidth) * 2 - 1, -1, 1)
    pointerY = clamp(e.clientY / Math.max(1, innerHeight) * 2 - 1, -1, 1)
  }
  function onDown(e: PointerEvent) {
    if (!immersive || !e.isPrimary || e.button !== 0 || !(e.target instanceof Element) ||
        e.target.closest('button,a,input,textarea,select,summary')) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: lockedYaw, pitch: lockedPitch }
    pointerX = pointerY = 0
  }
  function onUp(e: PointerEvent) { if (drag?.id === e.pointerId) drag = null }
  function onKey(e: KeyboardEvent) {
    if (!immersive || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.target instanceof Element && e.target.closest('select,input,textarea,[role="listbox"],[role="tablist"]')) return
    switch (e.key) {
      case 'ArrowLeft': lockedYaw = clamp(lockedYaw - .22, -1, 1); break
      case 'ArrowRight': lockedYaw = clamp(lockedYaw + .22, -1, 1); break
      case 'ArrowUp': lockedPitch = clamp(lockedPitch - .22, -1, 1); break
      case 'ArrowDown': lockedPitch = clamp(lockedPitch + .22, -1, 1); break
      default: return
    }
    e.preventDefault()
    if (!playing) { frame.yaw = lockedYaw; frame.pitch = lockedPitch; renderer?.draw(frame) }
  }

  install(true)
  const sizes = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
  sizes?.observe(host)
  window.addEventListener('resize', resize)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', schedule)
  reduced.addEventListener('change', applySystemPreference)
  onPlayback(playing)
  onScroll()
  resize()
  schedule()

  return {
    togglePlaying() { setPlaying(!playing) },
    launchComet() { if (playing) startComet() },
    setView(value: CinemaView) {
      targetShot = shots[value]
      lockedYaw = lockedPitch = 0
      if (!playing) { frame.focus = targetShot; frame.yaw = frame.pitch = 0; renderer?.draw(frame) }
    },
    setTheater(value: boolean) {
      immersive = value
      if (!playing) frame.immersive = Number(value)
      drag = null
      lockedYaw = lockedPitch = 0
      onScroll()
      resize()
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(raf)
      sizes?.disconnect()
      reduced.removeEventListener('change', applySystemPreference)
      document.removeEventListener('visibilitychange', schedule)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
      canvas?.removeEventListener('webglcontextlost', recoverContext)
      renderer?.destroy()
      host.replaceChildren()
      delete host.dataset.renderer
    },
  }
}
