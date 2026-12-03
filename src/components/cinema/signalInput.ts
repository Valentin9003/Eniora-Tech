import styles from './Cinema.module.css'

interface InputHooks {
  contact: (id: number, x: number, y: number, strength: number) => void
  cancel: (id: number) => void
  aim: (x: number, y: number) => void
  playing: () => boolean
  immersive: () => boolean
}

interface Press {
  effect: number
  x: number
  y: number
  scroll: number
  touch: boolean
  lastSample: number
}

const controls = 'a,button,input,select,textarea,form,label,summary,nav,footer,[contenteditable="true"],[role="tab"],[role="button"],[data-signal-ignore]'

export function bindSignalInput(surface: HTMLElement, overlay: HTMLElement, hooks: InputHooks) {
  const active = new Map<number, Press>()
  const sparks = new Map<number, { element: HTMLElement; timer: number }>()
  let sequence = 0

  function clearSpark(id: number) {
    const spark = sparks.get(id)
    if (!spark) return
    window.clearTimeout(spark.timer)
    spark.element.remove()
    sparks.delete(id)
  }

  function flash(id: number, x: number, y: number) {
    clearSpark(id)
    if (sparks.size >= 5) clearSpark(sparks.keys().next().value!)
    const node = document.createElement('span')
    node.className = styles.spark
    node.style.left = x + 'px'
    node.style.top = y + 'px'
    node.toggleAttribute('data-still', !hooks.playing())
    if (hooks.playing()) for (let i = 0; i < 3; i++) node.appendChild(document.createElement('i'))
    overlay.appendChild(node)
    const timer = window.setTimeout(() => clearSpark(id), hooks.playing() ? 880 : 380)
    sparks.set(id, { element: node, timer })
  }

  function signalAt(id: number, x: number, y: number, strength: number, showLight: boolean) {
    const rect = surface.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    if (showLight) flash(id, x, y)
    hooks.contact(id, (x - rect.left) / rect.width, (y - rect.top) / rect.height, strength)
  }

  // Handle physical contact on down. A browser-synthesized click and an exact hit on
  // a moving mesh are both unnecessary. All listeners allow native scrolling and zoom.
  function down(id: number, x: number, y: number, target: EventTarget | null, touch: boolean) {
    if (!(target instanceof Element) || !target.closest('main,dialog[open]') || target.closest(controls)) return
    const effect = ++sequence
    active.set(id, { effect, x, y, scroll: window.scrollY, touch, lastSample: performance.now() })
    signalAt(effect, x, y, 1, true)
  }
  function cancel(id: number) {
    const press = active.get(id)
    if (!press) return
    active.delete(id)
    clearSpark(press.effect)
    hooks.cancel(press.effect)
  }
  function move(id: number, x: number, y: number, mouse: boolean) {
    const press = active.get(id)
    if (!press) {
      if (mouse && hooks.playing()) hooks.aim(2 * x / innerWidth - 1, 2 * y / innerHeight - 1)
      return
    }
    const dx = x - press.x, dy = y - press.y
    if (press.touch && !hooks.immersive() && (Math.abs(window.scrollY - press.scroll) > 6 ||
        (Math.abs(dy) > 11 && Math.abs(dy) > Math.abs(dx) * 1.15))) {
      cancel(id)
      return
    }
    if (Math.hypot(dx, dy) < 6) return
    hooks.aim(2 * x / innerWidth - 1, 2 * y / innerHeight - 1)
    const now = performance.now()
    if (now - press.lastSample < 75) return
    press.lastSample = now
    signalAt(press.effect, x, y, .78, false)
  }
  function pointerDown(e: PointerEvent) {
    if (e.button === 0) down(e.pointerId, e.clientX, e.clientY, e.target, e.pointerType === 'touch')
  }
  function pointerMove(e: PointerEvent) { move(e.pointerId, e.clientX, e.clientY, e.pointerType === 'mouse') }
  function pointerUp(e: PointerEvent) { active.delete(e.pointerId) }
  function pointerCancel(e: PointerEvent) { cancel(e.pointerId) }
  function touchStart(e: TouchEvent) { for (const t of Array.from(e.changedTouches)) down(t.identifier, t.clientX, t.clientY, t.target, true) }
  function touchMove(e: TouchEvent) { for (const t of Array.from(e.changedTouches)) move(t.identifier, t.clientX, t.clientY, false) }
  function touchEnd(e: TouchEvent) { for (const t of Array.from(e.changedTouches)) active.delete(t.identifier) }
  function touchCancel(e: TouchEvent) { for (const t of Array.from(e.changedTouches)) cancel(t.identifier) }
  // Only used on devices that predate Pointer Events.
  let ignoreMouseUntil = -Infinity
  function legacyStart(e: TouchEvent) { ignoreMouseUntil = performance.now() + 1600; touchStart(e) }
  function mouseDown(e: MouseEvent) { if (performance.now() >= ignoreMouseUntil && e.button === 0) down(-1, e.clientX, e.clientY, e.target, false) }
  function mouseMove(e: MouseEvent) { if (performance.now() >= ignoreMouseUntil) move(-1, e.clientX, e.clientY, true) }
  function mouseUp() { active.delete(-1) }
  const cleanups: (() => void)[] = []
  function listen<K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) {
    window.addEventListener(name, fn, { capture: true, passive: true })
    cleanups.push(() => window.removeEventListener(name, fn, true))
  }
  if (typeof window.PointerEvent === 'function') {
    listen('pointerdown', pointerDown)
    listen('pointermove', pointerMove)
    listen('pointerup', pointerUp)
    listen('pointercancel', pointerCancel)
  } else {
    listen('touchstart', legacyStart)
    listen('touchmove', touchMove)
    listen('touchend', touchEnd)
    listen('touchcancel', touchCancel)
    listen('mousedown', mouseDown)
    listen('mousemove', mouseMove)
    listen('mouseup', mouseUp)
  }
  function reset() {
    for (const id of active.keys()) cancel(id)
    for (const id of sparks.keys()) clearSpark(id)
  }
  listen('blur', reset)

  return {
    sendPulse(compact: boolean) {
      const box = surface.getBoundingClientRect()
      const x = hooks.immersive() || compact ? .51 : .735
      signalAt(++sequence, box.left + box.width * x, box.top + box.height * .48, 1, true)
    },
    reset,
    destroy() {
      cleanups.forEach(remove => remove())
      reset()
    },
  }
}
