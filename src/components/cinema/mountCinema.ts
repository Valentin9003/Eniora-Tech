import { bindSignalInput } from './signalInput'
import type { SpaceFrame, SpaceRenderer } from './types'

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
const lifetime = 3.4

export function mountCinema(host: HTMLDivElement, planets: HTMLCanvasElement, overlay: HTMLDivElement, onPlayback: (playing: boolean) => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const compact = window.matchMedia('(max-width: 839px) and (orientation: portrait)')
  const frame: SpaceFrame = { time: 0, yaw: 0, pitch: 0, compact: compact.matches, scroll: 0, immersive: 0, contacts: [] }
  const samples = new Map<number, { x: number; y: number; at: number; strength: number }>()
  let playing = !reduced.matches, theater = false, disposed = false
  let renderer: SpaceRenderer | null = null
  let canvas: HTMLCanvasElement | null = null
  let orbitalRenderer: SpaceRenderer | null = null
  let width = 0, height = 0, density = 0, quality = 1
  let aimX = 0, aimY = 0, scroll = 0, last = 0, slow = 0
  let raf = 0, clearStill = 0, version = 0

  function paint(now: number) {
    if (!renderer || !width || !height || document.hidden) return
    frame.contacts.length = 0
    for (const [id, sample] of samples) {
      const age = Math.max(0, (now - sample.at) / 1000)
      if (age >= lifetime || (!playing && age >= .42)) samples.delete(id)
      else frame.contacts.push({ x: sample.x, y: sample.y, strength: sample.strength, age: playing ? age : .22 })
    }
    try {
      renderer.draw(frame)
    } catch {
      const retry = host.dataset.renderer === 'webgl'
      release()
      if (retry) void install(false)
    }
    orbitalRenderer?.draw(frame)
  }

  function drawInput() {
    const now = performance.now()
    paint(now)
    if (!playing) {
      window.clearTimeout(clearStill)
      clearStill = window.setTimeout(() => paint(performance.now()), 435)
    }
  }

  const input = bindSignalInput(host, overlay, {
    contact(id, x, y, strength) {
      samples.delete(id)
      if (samples.size >= 4) samples.delete(samples.keys().next().value!)
      samples.set(id, { x, y, strength, at: performance.now() })
      drawInput()
    },
    cancel(id) { if (samples.delete(id)) drawInput() },
    aim(x, y) {
      aimX = clamp(x, -1, 1)
      aimY = clamp(y, -1, 1)
      if (!playing && theater) { frame.yaw = aimX; frame.pitch = aimY; drawInput() }
    },
    playing: () => playing,
    immersive: () => theater,
  })

  function tick(now: number) {
    raf = 0
    if (disposed || !renderer || !playing || document.hidden) return
    const interval = 1000 / (frame.compact ? 36 : 48)
    const elapsed = last ? now - last : interval
    if (elapsed >= interval - 1) {
      last = now
      const dt = Math.min(elapsed / 1000, .18)
      const ease = 1 - Math.exp(-dt * 4)
      frame.time += dt
      frame.yaw += (aimX - frame.yaw) * ease
      frame.pitch += (aimY - frame.pitch) * ease
      frame.scroll += (scroll - frame.scroll) * ease
      frame.immersive += (Number(theater) - frame.immersive) * ease
      paint(now)
      slow = elapsed > 76 ? slow + 1 : Math.max(0, slow - 1)
      if (slow >= 12 && quality > .56) {
        quality = Math.max(.56, quality * .86)
        slow = 0
        resize()
      }
    }
    if (renderer) raf = requestAnimationFrame(tick)
  }
  function schedule() {
    cancelAnimationFrame(raf)
    last = 0
    if (renderer && playing && !disposed && !document.hidden) raf = requestAnimationFrame(tick)
  }
  function setPlaying(value: boolean) {
    playing = value
    samples.clear()
    input.reset()
    onPlayback(value)
    paint(performance.now())
    schedule()
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    frame.compact = compact.matches
    const budget = frame.compact ? 720000 : 1500000
    const dpr = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(budget / Math.max(1, w*h))) * quality
    if (!renderer || !w || !h || (width === w && height === h && density === dpr)) return
    renderer.resize(w, h, dpr)
    orbitalRenderer?.resize(w, h, Math.min(1.5, dpr))
    width = w
    height = h
    density = dpr
    paint(performance.now())
  }
  function updateScroll() {
    const page = document.scrollingElement || document.documentElement
    scroll = clamp(window.scrollY / Math.max(1, page.scrollHeight - page.clientHeight), 0, 1)
    if (!playing) { frame.scroll = scroll; paint(performance.now()) }
  }
  function onLayout() { updateScroll(); resize() }
  function onVisibility() {
    if (document.hidden) { input.reset(); samples.clear() }
    else { updateScroll(); paint(performance.now()) }
    schedule()
  }
  function onPreference(e: MediaQueryListEvent) { setPlaying(!e.matches) }
  function onKey(e: KeyboardEvent) {
    if (!theater || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    switch (e.key) {
      case 'ArrowLeft': aimX = clamp(aimX - .25, -1, 1); break
      case 'ArrowRight': aimX = clamp(aimX + .25, -1, 1); break
      case 'ArrowUp': aimY = clamp(aimY - .2, -1, 1); break
      case 'ArrowDown': aimY = clamp(aimY + .2, -1, 1); break
      default: return
    }
    e.preventDefault()
    if (!playing) { frame.yaw = aimX; frame.pitch = aimY; drawInput() }
  }
  function release() {
    cancelAnimationFrame(raf)
    canvas?.removeEventListener('webglcontextlost', recover)
    renderer?.destroy()
    canvas?.remove()
    renderer = null
    canvas = null
    width = height = density = 0
    delete host.dataset.renderer
  }
  function recover(e: Event) {
    e.preventDefault()
    release()
    if (!disposed) void install(false)
  }
  async function install(webgl: boolean) {
    const attempt = ++version
    try {
      const create = webgl
        ? (await import('./spaceGL')).createSpaceGL
        : (await import('./space2D')).createSpace2D
      if (disposed || version !== attempt) return
      const fresh = document.createElement('canvas')
      fresh.setAttribute('aria-hidden', 'true')
      const next = create(fresh)
      if (!next) throw new Error('Renderer unavailable')
      renderer = next
      canvas = fresh
      host.replaceChildren(fresh)
      if (webgl) fresh.addEventListener('webglcontextlost', recover)
      host.dataset.renderer = webgl ? 'webgl' : '2d'
      resize()
      schedule()
    } catch {
      if (disposed || version !== attempt) return
      release()
      if (webgl) void install(false)
    }
  }

  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(onLayout) : null
  sizes?.observe(host)
  sizes?.observe(document.body)
  window.addEventListener('resize', onLayout)
  window.addEventListener('scroll', updateScroll, { passive: true })
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVisibility)
  reduced.addEventListener('change', onPreference)
  updateScroll()
  frame.scroll = scroll
  onPlayback(playing)
  void import('./orbitalAccents').then(({ createOrbitalAccents }) => {
    if (disposed) return
    orbitalRenderer = createOrbitalAccents(planets)
    if (!orbitalRenderer) return
    if (width && height) {
      orbitalRenderer.resize(width, height, Math.min(1.5, density))
      paint(performance.now())
    }
    planets.dataset.ready = 'true'
  }).catch(() => { delete planets.dataset.ready })
  void install(true)

  return {
    sendPulse() { input.sendPulse(compact.matches) },
    togglePlaying() { setPlaying(!playing) },
    setTheater(open: boolean) {
      theater = open
      aimX = aimY = 0
      if (!playing) { frame.immersive = Number(open); paint(performance.now()) }
    },
    destroy() {
      disposed = true
      version++
      window.clearTimeout(clearStill)
      sizes?.disconnect()
      window.removeEventListener('resize', onLayout)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onVisibility)
      reduced.removeEventListener('change', onPreference)
      samples.clear()
      release()
      orbitalRenderer?.destroy()
      orbitalRenderer = null
      delete planets.dataset.ready
      input.destroy()
    },
  }
}
