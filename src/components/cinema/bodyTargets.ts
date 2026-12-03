import type { BodyTarget, CelestialBody } from './types'

interface Layer {
  element: HTMLElement
  buttons: { button: HTMLButtonElement; body: CelestialBody; index: number }[]
  box?: DOMRect
  inTheater: boolean
}

// Each opening in the page is a window onto the same fixed canvas. Project the
// renderer's CSS-pixel positions into open windows; the rest of the page stays interactive.
export function createTargetLayers() {
  const layers = new Set<Layer>()
  let surface: DOMRect | undefined
  let dirty = true
  let lastPass = -Infinity
  let lastLayout = -Infinity

  function register(element: HTMLElement) {
    const count = new Map<CelestialBody, number>()
    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('button[data-body]'), button => {
      const body = button.dataset.body as CelestialBody
      const index = count.get(body) ?? 0
      count.set(body, index + 1)
      return { button, body, index }
    })
    const layer = { element, buttons, inTheater: Boolean(element.closest('dialog')) }
    layers.add(layer)
    dirty = true
    return () => { layers.delete(layer) }
  }

  function position(host: HTMLElement, targets: BodyTarget[], theater: boolean, force: boolean) {
    const now = performance.now()
    if (!dirty && !force && now - lastPass < 40) return
    lastPass = now
    if (dirty || force || now - lastLayout > 650) {
      surface = host.getBoundingClientRect()
      for (const layer of layers) {
        layer.box = layer.inTheater === theater ? layer.element.getBoundingClientRect() : undefined
      }
      lastLayout = now
      dirty = false
    }
    if (!surface) return
    const projected: Record<CelestialBody, BodyTarget[]> = { sun: [], horizon: [], planet: [], galaxy: [] }
    for (const target of targets) {
      if (target.body === 'planet') projected.planet[target.part === 'moon' ? 1 : 0] = target
      else projected[target.body].push(target)
    }
    for (const { box, buttons } of layers) {
      const visible = box && box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight
      for (const { button, body, index } of buttons) {
        const target = visible ? projected[body][index] : undefined
        if (!target || !box) {
          if (!button.hidden) button.hidden = true
          continue
        }
        const x = Math.round(surface.left + target.x - box.left)
        const y = Math.round(surface.top + target.y - box.top)
        // Keep barely visible cores tappable but remove offscreen targets from tab order.
        if (x < 0 || x > box.width || y < 0 || y > box.height ||
            target.y + surface.top < 0 || target.y + surface.top > innerHeight) {
          if (!button.hidden) button.hidden = true
          continue
        }
        const diameter = Math.max(44, Math.round(target.r * 2))
        const style = button.style
        if (style.left !== x + 'px') style.left = x + 'px'
        if (style.top !== y + 'px') style.top = y + 'px'
        if (style.width !== diameter + 'px') {
          style.width = diameter + 'px'
          style.height = diameter + 'px'
        }
        if (button.hidden) button.hidden = false
      }
    }
  }

  function invalidate() { dirty = true }
  return { register, position, invalidate }
}

export type TargetLayers = ReturnType<typeof createTargetLayers>
