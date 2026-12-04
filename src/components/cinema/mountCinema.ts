import { createGripLayer } from './gripLayer'
import { bindSignalInput } from './signalInput'
import { approachSceneField, pageSceneField } from './scenePlacement'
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
  let w = 0, h = 0, ratio = 0, raf = 0, measureRaf = 0, revealRaf = 0, fontTimer = 0, stillTimer = 0, last = 0, pressure = 0, aimX = 0, aimY = 0
  let theaterField: SceneField | null = null
  let pageHeight = 1, field: SceneField | null = null
  let targetField = frame.field, positioned = false
  const grips = createGripLayer()
  const pending: { x: number; y: number }[] = []

  function position(snap = false) {
    const scrollY = Math.max(0, window.scrollY)
    frame.scroll = clamp(scrollY / Math.max(1, pageHeight - h))
    if (theater) {
      // The dialog is opened by React. Keep the existing composition until its
      // actual opening has been measured, instead of briefly using a guess.
      if (!theaterField) return
      targetField = theaterField
    } else {
      targetField = pageSceneField(field, w, h, frame.compact, scrollY)
    }
    if (snap || !positioned || !playing) frame.field = { ...targetField }
    positioned = true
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
  function measure(initial = false) {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) return
    const dpr = pixelRatio(width, height)
    const changed = w !== width || h !== height || ratio !== dpr
    const reflow = w !== width || h !== height
    w = width; h = height; ratio = dpr
    frame.compact = w <= 839 && h >= w
    const area = document.querySelector('[data-orbit-viewport]')?.getBoundingClientRect()
    field = area && area.width && area.height ? { x: area.left, y: area.top + window.scrollY, w: area.width, h: area.height } : null
    const stage = document.querySelector('dialog[open] [data-theater-viewport]')?.getBoundingClientRect()
    theaterField = stage && stage.width && stage.height ? { x: stage.x, y: stage.y, w: stage.width, h: stage.height } : null
    pageHeight = document.documentElement.scrollHeight
    position(initial || reflow)
    if (changed || initial) scene?.resize(w, h, ratio)
    if (initial || changed || !playing) paint(true)
  }
  function requestMeasure() {
    if (measureRaf || disposed) return
    measureRaf = requestAnimationFrame(() => { measureRaf = 0; measure() })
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
      frame.field = approachSceneField(frame.field, targetField, dt)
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
    // Passive pointer movement must not shake the whole page background.
    // The expanded scene still supports an intentional, very small camera pan.
    aim(x, y) { if (theater) { aimX = clamp(x, -1, 1); aimY = clamp(y, -1, 1) } },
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
    if (!document.hidden) requestMeasure()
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
    requestMeasure()
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(requestMeasure) : null
  observer?.observe(canvas)
  observer?.observe(document.body)
  const viewport = document.querySelector('[data-orbit-viewport]')
  if (viewport) observer?.observe(viewport)
  const theaterViewport = document.querySelector('[data-theater-viewport]')
  if (theaterViewport) observer?.observe(theaterViewport)
  window.addEventListener('resize', requestMeasure)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', visibility)
  reduced.addEventListener('change', preference)
  resolution.addEventListener('change', updateResolution)
  onPlayback(playing)
  measure()

  // Playback controls and web fonts can alter the hero opening during hydration.
  // Wait for that committed layout, bounded so unavailable fonts cannot hide the
  // scene indefinitely. All measurements happen before the first visible frame.
  const fontsReady = new Promise<void>(resolve => {
    fontTimer = window.setTimeout(resolve, 1200)
    void document.fonts?.ready.then(() => { window.clearTimeout(fontTimer); resolve() })
    if (!document.fonts) { window.clearTimeout(fontTimer); resolve() }
  })
  function failed() {
    delete canvas.dataset.ready
    scene?.destroy()
    scene = null
    if (!disposed) onReady(false)
  }
  void Promise.all([import('./spaceScene.js'), fontsReady]).then(([{ createSpaceScene }]) => {
    if (disposed) return
    revealRaf = requestAnimationFrame(() => {
      revealRaf = 0
      if (disposed) return
      try {
        scene = createSpaceScene(canvas)
        if (!scene) return
        measure(true)
        for (const point of pending) scene.touch(point.x, point.y, frame, !playing)
        if (pending.length) paintInteraction()
        pending.length = 0
        schedule()
      } catch { failed() }
    })
  }).catch(failed)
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
      aimX = aimY = 0
      if (!value) frame.yaw = frame.pitch = 0
      input.reset()
      requestMeasure()
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(raf)
      cancelAnimationFrame(measureRaf)
      cancelAnimationFrame(revealRaf)
      window.clearTimeout(fontTimer)
      window.clearTimeout(stillTimer)
      observer?.disconnect()
      window.removeEventListener('resize', requestMeasure)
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
