import styles from './Cinema.module.css'

interface InputHooks {
  tap: (x: number, y: number) => void
  aim: (x: number, y: number) => void
  playing: () => boolean
}

interface Press { x: number; y: number; scroll: number; light: HTMLSpanElement }

const controls = 'a,button,input,select,textarea,form,label,summary,nav,footer,[contenteditable="true"],[role="tab"],[role="button"],[data-signal-ignore]'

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
    if (press) clearLight(press.light)
    active.delete(id)
  }
  function down(id: number, x: number, y: number, target: EventTarget | null) {
    if (!(target instanceof Element) || !target.closest('main,dialog[open]') || target.closest(controls)) return
    cancel(id)
    if (lights.size >= 5) clearLight(lights.keys().next().value!)
    const light = document.createElement('span')
    light.className = styles.spark
    light.style.left = x + 'px'
    light.style.top = y + 'px'
    light.toggleAttribute('data-still', !hooks.playing())
    overlay.appendChild(light)
    lights.set(light, window.setTimeout(() => clearLight(light), 430))
    active.set(id, { x, y, scroll: window.scrollY, light })
  }
  function move(id: number, x: number, y: number) {
    const press = active.get(id)
    if (press && (Math.hypot(x - press.x, y - press.y) > 13 || Math.abs(window.scrollY - press.scroll) > 6)) cancel(id)
    hooks.aim(2 * x / innerWidth - 1, 2 * y / innerHeight - 1)
  }
  function up(id: number, x: number, y: number) {
    const press = active.get(id)
    if (press && Math.hypot(x - press.x, y - press.y) <= 13 && Math.abs(window.scrollY - press.scroll) <= 6) hooks.tap(press.x, press.y)
    active.delete(id)
  }
  function listen<K extends keyof WindowEventMap>(type: K, listener: (e: WindowEventMap[K]) => void) {
    window.addEventListener(type, listener, { passive: true, capture: true })
    cleanups.push(() => window.removeEventListener(type, listener, true))
  }
  if (typeof window.PointerEvent === 'function') {
    listen('pointerdown', e => { if (e.button === 0) down(e.pointerId, e.clientX, e.clientY, e.target) })
    listen('pointermove', e => move(e.pointerId, e.clientX, e.clientY))
    listen('pointerup', e => up(e.pointerId, e.clientX, e.clientY))
    listen('pointercancel', e => cancel(e.pointerId))
  } else {
    let ignoreMouseUntil = 0
    listen('touchstart', e => {
      ignoreMouseUntil = performance.now() + 1600
      for (const t of Array.from(e.changedTouches)) down(t.identifier, t.clientX, t.clientY, t.target)
    })
    listen('touchmove', e => { for (const t of Array.from(e.changedTouches)) move(t.identifier, t.clientX, t.clientY) })
    listen('touchend', e => { for (const t of Array.from(e.changedTouches)) up(t.identifier, t.clientX, t.clientY) })
    listen('touchcancel', e => { for (const t of Array.from(e.changedTouches)) cancel(t.identifier) })
    listen('mousedown', e => { if (performance.now() >= ignoreMouseUntil && e.button === 0) down(-1, e.clientX, e.clientY, e.target) })
    listen('mousemove', e => { if (performance.now() >= ignoreMouseUntil) move(-1, e.clientX, e.clientY) })
    listen('mouseup', e => up(-1, e.clientX, e.clientY))
  }
  function reset() {
    active.clear()
    for (const light of lights.keys()) clearLight(light)
  }
  listen('blur', reset)
  return { reset, destroy() { cleanups.forEach(remove => remove()); reset() } }
}
