import styles from './Cinema.module.css'

interface InputHooks {
  begin: (x: number, y: number) => object | null
  drag: (rock: object, dx: number, dy: number) => void
  launch: (rock: object, dx: number, dy: number, duration: number) => void
  release: (rock: object) => void
  tap: (x: number, y: number) => void
  aim: (x: number, y: number) => void
  playing: () => boolean
}
interface Press {
  x: number; y: number; started: number; scroll: number; moved: boolean
  rock: object | null; light: HTMLSpanElement
}
const controls = 'a,button,input,select,textarea,form,label,summary,nav,footer,[contenteditable="true"],[role="tab"],[role="button"],[data-signal-ignore]'
const dragThreshold = 6

export function bindSignalInput(overlay: HTMLElement, hooks: InputHooks) {
  const active = new Map<number, Press>()
  const lights = new Map<HTMLSpanElement, number>()
  const cleanups: (() => void)[] = []

  function clearLight(light: HTMLSpanElement) {
    window.clearTimeout(lights.get(light))
    lights.delete(light)
    light.remove()
  }
  function cancel(id: number) {
    const press = active.get(id)
    if (!press) return
    active.delete(id)
    if (press.rock) hooks.release(press.rock)
    clearLight(press.light)
  }
  function down(id: number, x: number, y: number, target: EventTarget | null, time: number) {
    if (!(target instanceof Element) || !target.closest('main,dialog[open]') || target.closest(controls)) return false
    cancel(id)
    const rock = hooks.begin(x, y)
    if (lights.size >= 5) clearLight(lights.keys().next().value!)
    const light = document.createElement('span')
    light.className = styles.spark
    light.style.left = x + 'px'
    light.style.top = y + 'px'
    light.toggleAttribute('data-still', !hooks.playing())
    overlay.appendChild(light)
    lights.set(light, window.setTimeout(() => clearLight(light), 430))
    active.set(id, { x, y, started: time, scroll: window.scrollY, light, rock, moved: false })
    return rock !== null
  }
  function move(id: number, x: number, y: number) {
    const press = active.get(id)
    if (press) {
      const dx = x - press.x, dy = y - press.y
      if (Math.abs(window.scrollY - press.scroll) > 6) { cancel(id); return }
      if (press.rock) {
        if (press.moved || Math.hypot(dx, dy) >= dragThreshold) {
          press.moved = true
          hooks.drag(press.rock, dx, dy)
        }
        return
      }
      if (Math.hypot(dx, dy) > 13) cancel(id)
    }
    hooks.aim(2 * x / innerWidth - 1, 2 * y / innerHeight - 1)
  }
  function up(id: number, x: number, y: number, time: number) {
    const press = active.get(id)
    if (!press) return
    const dx = x - press.x, dy = y - press.y, length = Math.hypot(dx, dy)
    if (Math.abs(window.scrollY - press.scroll) > 6) { cancel(id); return }
    active.delete(id)
    if (press.rock && length >= dragThreshold) {
      hooks.launch(press.rock, dx, dy, Math.max(1, time - press.started))
      return
    }
    if (press.rock) hooks.release(press.rock)
    if (!press.moved && length <= 13) hooks.tap(press.x, press.y)
  }
  function listen<K extends keyof WindowEventMap>(type: K, listener: (e: WindowEventMap[K]) => void, passive = true) {
    window.addEventListener(type, listener, { passive, capture: true })
    cleanups.push(() => window.removeEventListener(type, listener, true))
  }
  function reset() {
    for (const id of active.keys()) cancel(id)
    for (const light of lights.keys()) clearLight(light)
  }

  // On touch devices claim only a touch that starts on a rock. Starting on
  // empty sky, copy or controls keeps native panning and viewport zoom.
  const nativeTouch = 'ontouchstart' in window || (navigator.maxTouchPoints > 0 && typeof window.TouchEvent === 'function')
  const pointer = typeof window.PointerEvent === 'function'
  let suppressMouseUntil = 0
  if (nativeTouch || !pointer) {
    listen('touchstart', e => {
      suppressMouseUntil = performance.now() + 850
      if (e.touches.length !== 1) { reset(); return }
      const t = e.changedTouches[0]
      if (t && down(t.identifier, t.clientX, t.clientY, t.target, e.timeStamp) && e.cancelable) e.preventDefault()
    }, false)
    listen('touchmove', e => {
      for (const t of Array.from(e.changedTouches)) {
        if (active.get(t.identifier)?.rock && e.cancelable) e.preventDefault()
        move(t.identifier, t.clientX, t.clientY)
      }
    }, false)
    listen('touchend', e => {
      suppressMouseUntil = performance.now() + 850
      for (const t of Array.from(e.changedTouches)) up(t.identifier, t.clientX, t.clientY, e.timeStamp)
    })
    listen('touchcancel', e => { for (const t of Array.from(e.changedTouches)) cancel(t.identifier) })
  }
  if (pointer) {
    const usePointer = (e: PointerEvent) => !(nativeTouch && e.pointerType === 'touch')
    listen('pointerdown', e => {
      if (e.button !== 0 || !usePointer(e)) return
      if (down(e.pointerId, e.clientX, e.clientY, e.target, e.timeStamp) && e.target instanceof Element) {
        // Trusted pointers can continue outside the original target until release.
        if (e.target.hasPointerCapture?.(e.pointerId) === false) {
          try { e.target.setPointerCapture(e.pointerId) } catch { /* Pointer already ended. */ }
        }
      }
    })
    listen('pointermove', e => { if (usePointer(e)) move(e.pointerId, e.clientX, e.clientY) })
    listen('pointerup', e => { if (usePointer(e)) up(e.pointerId, e.clientX, e.clientY, e.timeStamp) })
    listen('pointercancel', e => { if (usePointer(e)) cancel(e.pointerId) })
    listen('lostpointercapture', e => { if (usePointer(e)) cancel(e.pointerId) })
  } else {
    listen('mousedown', e => { if (performance.now() >= suppressMouseUntil && e.button === 0) down(-1, e.clientX, e.clientY, e.target, e.timeStamp) })
    listen('mousemove', e => { if (performance.now() >= suppressMouseUntil) move(-1, e.clientX, e.clientY) })
    listen('mouseup', e => up(-1, e.clientX, e.clientY, e.timeStamp))
  }
  listen('blur', reset)
  return { reset, destroy() { cleanups.forEach(remove => remove()); reset() } }
}
