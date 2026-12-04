import { createGripLayer } from './gripLayer'
import { bindSignalInput } from './signalInput'
import type { InteractiveWorld, SceneField, SpaceFrame, SpaceScene } from './types'

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n))
const PLAYBACK_KEY = 'eniora-cinema-playing'

// Keep the retina backing store intact when reducing animation work. Very large
// desktops share a pixel budget; a 390 × 844 phone gets its full 3× resolution.
function pixelRatio(w: number, h: number) {
  return Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(10_000_000 / (w * h)), 8192 / Math.max(w, h))
}

export function mountCinema(canvas: HTMLCanvasElement, overlay: HTMLElement, onPlayback: (playing: boolean) => void, onReady: (value: boolean) => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let playbackChoice: boolean | null = null
  try {
    const stored = window.localStorage.getItem(PLAYBACK_KEY)
    if (stored === 'true' || stored === 'false') playbackChoice = stored === 'true'
  } catch { /* Playback also works when browser storage is unavailable. */ }
  const frame: SpaceFrame = { time: 0, yaw: 0, pitch: 0, scroll: 0, compact: false, immersive: 0, detail: 1, field: { x: 0, y: 0, w: 1, h: 1 } }
  let scene: SpaceScene | null = null, disposed = false, theater = false, playing = playbackChoice ?? !reduced.matches
  let w = 0, h = 0, ratio = 0, raf = 0, stillTimer = 0, last = 0, pressure = 0, aimX = 0, aimY = 0
  let theaterField: SceneField | null = null
  let pageHeight = 1, field: SceneField | null = null
  const grips = createGripLayer()
  const pending: { x: number; y: number }[] = []

  function position() {
    const scrollY = Math.max(0, window.scrollY)
    frame.scroll = clamp(scrollY / Math.max(1, pageHeight - h))
    const wide = !frame.compact
    const ambient = { x: w * (wide ? .32 : .035), y: h * .19, w: w * (wide ? .64 : .93), h: h * .59 }
    if (theater) {
      frame.field = theaterField ?? { x: w * .05, y: Math.max(64, h * .11), w: w * .90, h: Math.max(65, h - Math.max(64, h * .11) - Math.max(108, h * .15)) }
      return
    }
    if (!field) { frame.field = ambient; return }
    // The desktop composition already fits beside the copy. Keep its size and
    // viewport position as the document scrolls behind the animated scene.
    if (wide) { frame.field = { ...field }; return }
    const f = clamp(scrollY / Math.max(h * .53, field.y + field.h * .65))
    const mix = f * f * (3 - 2 * f)
    frame.field = {
      x: field.x + (ambient.x - field.x) * mix,
      y: (field.y - scrollY) * (1 - mix) + ambient.y * mix,
      w: field.w + (ambient.w - field.w) * mix,
      h: field.h + (ambient.h - field.h) * mix,
    }
  }
  function paint(forceTargets = false) {
    if (!scene || !w || !h || document.hidden) return
    scene.draw(frame)
    grips.update(scene, frame, field, theater, forceTargets)
    if (!canvas.hasAttribute('data-ready')) {
      canvas.dataset.ready = 'true'
      onReady(true)
    }
  }
  function paintInteraction() {
    paint()
    if (!playing) {
      window.clearTimeout(stillTimer)
      stillTimer = window.setTimeout(paint, 850)
    }
  }
  function measure() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) return
    const dpr = pixelRatio(width, height)
    const changed = w !== width || h !== height || ratio !== dpr
    w = width; h = height; ratio = dpr
    frame.compact = w <= 839 && h >= w
    const area = document.querySelector('[data-orbit-viewport]')?.getBoundingClientRect()
    field = area && area.width && area.height ? { x: area.left, y: area.top + window.scrollY, w: area.width, h: area.height } : null
    const stage = document.querySelector('dialog[open] [data-theater-viewport]')?.getBoundingClientRect()
    theaterField = stage && stage.width && stage.height ? { x: stage.x, y: stage.y, w: stage.width, h: stage.height } : null
    pageHeight = document.documentElement.scrollHeight
    position()
    if (changed) scene?.resize(w, h, ratio)
    paint(true)
  }
  function scroll() {
    position()
    if (!playing) paint(true)
  }
  function tick(now: number) {
    if (disposed || !scene || !playing || document.hidden) return
    const rate = frame.detail < .65 ? 24 : (frame.compact ? 40 : 55)
    const elapsed = last ? now - last : 1000 / rate
    if (elapsed >= 1000 / rate - 1) {
      last = now
      const dt = Math.min(.12, elapsed / 1000)
      frame.time += dt
      const ease = 1 - Math.exp(-4.5 * dt)
      frame.yaw += (aimX - frame.yaw) * ease
      frame.pitch += (aimY - frame.pitch) * ease
      const start = performance.now()
      paint()
      const cost = performance.now() - start
      pressure = cost > 27 || elapsed > 85 ? Math.min(32, pressure + 1) : Math.max(0, pressure - .18)
      frame.detail = pressure > 22 ? .55 : pressure > 11 ? .76 : 1
    }
    raf = requestAnimationFrame(tick)
  }
  function schedule() {
    cancelAnimationFrame(raf)
    last = 0
    if (playing && scene && !document.hidden && !disposed) raf = requestAnimationFrame(tick)
  }
  const input = bindSignalInput(overlay, {
    begin(x, y) { return scene?.begin(x, y, frame) ?? null },
    drag(rock, dx, dy) {
      scene?.drag(rock, dx, dy, frame)
      if (!playing) paint()
    },
    launch(rock, dx, dy, duration) {
      scene?.launch(rock, dx, dy, duration, frame, !playing)
      paintInteraction()
    },
    release(rock) {
      scene?.release(rock)
      if (!playing) paint()
    },
    tap(x, y) {
      if (!scene) { if (pending.length >= 4) pending.shift(); pending.push({ x, y }); return }
      scene.touch(x, y, frame, !playing)
      paintInteraction()
    },
    aim(x, y) { aimX = clamp(x, -1, 1); aimY = clamp(y, -1, 1) },
    playing: () => playing,
  })
  function setPlaying(value: boolean) {
    playing = value
    input.reset()
    onPlayback(playing)
    paint()
    schedule()
  }
  function onKey(e: KeyboardEvent) {
    if (!theater || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    switch (e.key) {
      case 'ArrowLeft': aimX = clamp(aimX - .25, -1, 1); break
      case 'ArrowRight': aimX = clamp(aimX + .25, -1, 1); break
      case 'ArrowUp': aimY = clamp(aimY - .25, -1, 1); break
      case 'ArrowDown': aimY = clamp(aimY + .25, -1, 1); break
      default: return
    }
    e.preventDefault()
    if (!playing) { frame.yaw = aimX; frame.pitch = aimY; paint() }
  }
  function visibility() {
    input.reset()
    if (!document.hidden) measure()
    schedule()
  }
  function preference(e: MediaQueryListEvent) {
    if (playbackChoice === null) setPlaying(!e.matches)
  }
  let resolution = window.matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)')
  function updateResolution() {
    resolution.removeEventListener('change', updateResolution)
    resolution = window.matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)')
    resolution.addEventListener('change', updateResolution)
    measure()
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
  observer?.observe(canvas)
  observer?.observe(document.body)
  const viewport = document.querySelector('[data-orbit-viewport]')
  if (viewport) observer?.observe(viewport)
  const theaterViewport = document.querySelector('[data-theater-viewport]')
  if (theaterViewport) observer?.observe(theaterViewport)
  window.addEventListener('resize', measure)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', visibility)
  reduced.addEventListener('change', preference)
  resolution.addEventListener('change', updateResolution)
  onPlayback(playing)
  measure()

  void import('./spaceScene.js').then(({ createSpaceScene }) => {
    if (disposed) return
    scene = createSpaceScene(canvas)
    if (!scene) return
    if (w && h) scene.resize(w, h, ratio)
    paint()
    for (const point of pending) scene.touch(point.x, point.y, frame, !playing)
    if (pending.length) paintInteraction()
    pending.length = 0
    schedule()
  }).catch(() => {
    delete canvas.dataset.ready
    scene?.destroy()
    scene = null
    if (!disposed) onReady(false)
  })
  return {
    activate(world: InteractiveWorld) { scene?.activate(world, frame, !playing); paintInteraction() },
    deflect() {
      if (!scene) return false
      const success = scene.deflect(frame, !playing)
      paintInteraction()
      return success
    },
    togglePlaying() {
      playbackChoice = !playing
      try { window.localStorage.setItem(PLAYBACK_KEY, String(playbackChoice)) } catch { /* Keep the choice for this visit. */ }
      setPlaying(playbackChoice)
    },
    setTheater(value: boolean) {
      theater = value
      frame.immersive = Number(value)
      input.reset()
      position()
      paint(true)
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(raf)
      window.clearTimeout(stillTimer)
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', visibility)
      reduced.removeEventListener('change', preference)
      resolution.removeEventListener('change', updateResolution)
      input.destroy()
      grips.clear()
      scene?.destroy()
      delete canvas.dataset.ready
    },
  }
}
