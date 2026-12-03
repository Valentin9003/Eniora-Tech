import { createStarfield } from './starfield.js'
import { createAsteroidField } from './asteroidField.js'
import { createOrbitalAccents, orbitalLayout } from './orbitalAccents.js'

export function createSpaceScene(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return null
  const stars = createStarfield(canvas)
  const asteroids = createAsteroidField(canvas)
  const worlds = createOrbitalAccents(canvas)
  let width = 0, height = 0

  function resize(w, h, dpr) {
    width = w
    height = h
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
    for (const layer of [stars, asteroids, worlds]) layer.resize(w, h, dpr)
  }

  function draw(frame) {
    if (!width || !height) return
    const layout = orbitalLayout(frame, width, height)
    stars.draw(ctx, frame, layout)
    asteroids.draw(ctx, frame, layout)
    worlds.draw(ctx, frame, layout)
    asteroids.drawEffects(ctx, frame, layout)
  }

  return {
    resize, draw,
    touch(x, y, frame, still = false) {
      const layout = orbitalLayout(frame, width, height)
      // Pick painted silhouettes in front-to-back order before applying the
      // wider touch targets for small objects. A nearby Moon cannot steal a rock tap.
      if (worlds.hit(x, y, frame, layout, still, true)) return
      if (asteroids.strike(x, y, frame, layout, still, true)) return
      if (worlds.hit(x, y, frame, layout, still)) return
      if (asteroids.strike(x, y, frame, layout, still)) return
      stars.strike(x, y, frame, layout, still)
    },
    deflect(frame, still = false) {
      return asteroids.deflect(frame, orbitalLayout(frame, width, height), still)
    },
    destroy() {
      stars.destroy()
      asteroids.destroy?.()
      worlds.destroy()
    },
  }
}
