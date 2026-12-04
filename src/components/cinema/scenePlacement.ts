import type { SceneField } from './types'

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value))

// Scrolling changes only the vertical anchor. Object scale comes from the
// measured hero opening and must not depend on its intersection with the screen.
export function pageSceneField(origin: SceneField | null, width: number, height: number, compact: boolean, scrollY: number): SceneField {
  if (!origin) return { x: width * .51, y: height * .19, w: width * .46, h: height * .59 }
  if (!compact) return { ...origin }
  const restingY = Math.max(88, Math.min(height * .24, height - origin.h - 96))
  const travel = Math.min(Math.max(0, origin.y - restingY), height * .16)
  const progress = clamp(scrollY / Math.max(height, origin.h * 3))
  const ease = progress * progress * (3 - 2 * progress)
  return { ...origin, y: origin.y - travel * ease }
}

export function approachSceneField(current: SceneField, target: SceneField, dt: number): SceneField {
  const ease = 1 - Math.exp(-4.2 * Math.min(.05, Math.max(0, dt)))
  return {
    x: current.x + (target.x - current.x) * ease,
    y: current.y + (target.y - current.y) * ease,
    w: current.w + (target.w - current.w) * ease,
    h: current.h + (target.h - current.h) * ease,
  }
}
