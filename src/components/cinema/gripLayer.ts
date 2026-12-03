import type { SceneField, SpaceFrame, SpaceScene } from './types'

// These clear hit regions communicate touch-action to the browser before a
// vertical drag starts. Picking and motion always use the rendered geometry.
export function createGripLayer() {
  const hero = document.querySelector<HTMLElement>('[data-orbit-viewport] [data-asteroid-grips]')
  const expanded = document.querySelector<HTMLElement>('dialog [data-asteroid-grips]')
  const nodes = new Map<number, { node: HTMLElement; size: number }>()
  const visible = new Set<number>()
  let layer: HTMLElement | null = null
  let updated = -Infinity

  function clear() {
    for (const { node } of nodes.values()) node.remove()
    nodes.clear()
    updated = -Infinity
  }

  function update(scene: SpaceScene, frame: SpaceFrame, origin: SceneField | null, theater: boolean, force = false) {
    const next = theater ? expanded : hero
    if (next !== layer) { clear(); layer = next }
    if (!layer || (!theater && !origin)) return
    const top = theater ? 0 : origin!.y - window.scrollY
    if (!theater && (top > window.innerHeight || top + origin!.h < 0)) { if (nodes.size) clear(); return }
    const now = performance.now()
    if (!force && now - updated < 33) return
    updated = now
    const left = theater ? 0 : origin!.x
    visible.clear()
    scene.visitTargets(frame, (index, x, y, radius) => {
      let entry = nodes.get(index)
      if (!entry) {
        const node = document.createElement('span')
        layer!.appendChild(node)
        entry = { node, size: 0 }
        nodes.set(index, entry)
      }
      const diameter = Math.ceil(2 * radius)
      if (diameter !== entry.size) {
        entry.node.style.width = entry.node.style.height = diameter + 'px'
        entry.size = diameter
      }
      entry.node.style.transform = 'translate(' + Math.round(x - left - diameter / 2) + 'px,' + Math.round(y - top - diameter / 2) + 'px)'
      visible.add(index)
    })
    for (const [index, entry] of nodes) {
      if (visible.has(index)) continue
      entry.node.remove()
      nodes.delete(index)
    }
  }
  return { update, clear }
}
