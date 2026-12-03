import { makeAsteroidSprite, isAsteroidPixel, randomGenerator } from './asteroidMaterial.js'

const TAU = Math.PI * 2
const clamp = (x, lower, upper) => Math.max(lower, Math.min(upper, x))
const mix = (a, b, t) => a + (b - a) * t
const anchors = [[.30, .71], [.83, .23], [.75, .78], [.48, .13], [.09, .49], [.89, .60], [.55, .89]]
const farCount = 28, midCount = 12, nearCount = 7
const rockCount = farCount + midCount + nearCount

function fieldPoint(rock, field) {
  return { x: field.x + rock.u * field.w, y: field.y + rock.v * field.h }
}

function visibility(rock, index, frame) {
  if (rock.dormantUntil > frame.time || (index < farCount && index > farCount * (frame.detail ?? 1))) return 0
  return clamp(Math.min((rock.u + .1) / .13, (1.1 - rock.u) / .13,
    (rock.v + .075) / .10, (1.075 - rock.v) / .10), 0, 1)
}
function radius(rock, field, compact) {
  const unit = Math.min(field.w, field.h * 1.67)
  return rock.scale * clamp(unit * .057, compact ? 13 : 18, compact ? 23 : 41)
}

function pickRadius(rock, r, compact) {
  return Math.max(r + (compact ? 8 : 4), rock.close ? 22 : rock.middle ? 11 : 5)
}

function bodyClearance(x, y, layout, margin) {
  let space = Infinity
  for (const body of [layout.sun, layout.earth, layout.moon, layout.satellite]) {
    if (body) space = Math.min(space, Math.hypot(x - body.x, y - body.y) - body.r - margin)
  }
  return space
}

// Solve the segment against the planetary limb, in moving-planet coordinates.
// Taking the first root keeps a fast rock from jumping through the atmosphere.
function firstImpact(x0, y0, x1, y1, r) {
  const dx = x1 - x0, dy = y1 - y0, a = dx * dx + dy * dy
  const c = x0 * x0 + y0 * y0 - r * r
  if (c <= 0) return 0
  if (a < .00001) return -1
  const b = x0 * dx + y0 * dy, test = b * b - a * c
  if (test < 0 || b >= 0) return -1
  const hit = (-b - Math.sqrt(test)) / a
  return hit >= 0 && hit <= 1 ? hit : -1
}

export function createAsteroidField(canvas) {
  const rand = randomGenerator(0xE91F42), rocks = [], atlas = []
  const held = new Map()
  const renderSizes = new Uint16Array(8)
  const bursts = Array.from({ length: 6 }, () => ({ active: false, shards: [], jets: [] }))
  let burstSlot = 0, width = 0, density = 1, compact = true, previousTime = null
  let previousEarth = null, previousField = null, actionCount = 0, seeded = false

  for (let i = 0; i < rockCount; i++) {
    const close = i >= farCount + midCount, middle = !close && i >= farCount, near = i - farCount - midCount
    const angle = (rand() - .5) * .8 + (i % 4 === 0 ? Math.PI : -.19)
    const speed = close ? .025 + rand() * .019 : middle ? .010 + rand() * .014 : .004 + rand() * .011
    rocks.push({
      kind: (i + Math.floor(i / 8) * 3) % 8, close, middle,
      scale: close ? [1, .83, .72, .69, .59, .49, .43][near]
        : middle ? .18 + rand() * .26 : .074 + rand() * .105,
      u: close ? anchors[near][0] : (i * .618 + .21 + rand() * .09) % 1,
      v: close ? anchors[near][1] : .11 + (.77 * ((i * .414 + .31 + rand() * .15) % 1)),
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, speed,
      spin: (rand() < .5 ? -1 : 1) * (.08 + rand() * .23), angle: (rand() - .5) * 1.55, tilt: rand() * TAU,
      energized: -Infinity, taps: 0, trail: [], lastTrail: -Infinity, dormantUntil: -Infinity, impulse: 0, stillUntil: 0,
    })
  }

  function prepare(frame, layout) {
    const field = layout.field
    if (!field || field.w < 1 || field.h < 1) return false
    compact = frame.compact ?? width < 800
    if (seeded) return true
    // Start with all the main rocks visible. Reject silhouettes that would
    // hide the planet pair or place two large touch targets over one another.
    const placed = []
    for (const rock of rocks.slice(farCount + midCount)) {
      const rr = radius(rock, field, compact)
      let best = null
      for (let i = 0; i < 96; i++) {
        const u = i === 0 ? rock.u : .085 + .83 * rand(), v = i === 0 ? rock.v : .13 + .74 * rand()
        const x = field.x + u * field.w, y = field.y + v * field.h
        let score = bodyClearance(x, y, layout, rr + 12)
        for (const p of placed) score = Math.min(score, Math.hypot(x - p.x, y - p.y) - rr - p.r - 13)
        if (!best || score > best.score) best = { u, v, x, y, r: rr, score }
        if (i === 0 && score >= 0) break
      }
      rock.u = best.u; rock.v = best.v; placed.push(best)
    }
    seeded = true
    return true
  }

  function respawn(rock, now, justHit) {
    const dir = rand() < .73 ? 1 : -1
    rock.u = dir > 0 ? -.12 : 1.12
    rock.v = .10 + .80 * rand()
    rock.vx = dir * rock.speed
    rock.vy = (rand() - .53) * rock.speed * .43
    rock.energized = -Infinity
    rock.impulse = 0
    rock.stillUntil = 0
    rock.trail.length = 0
    rock.taps = 0
    // Appear just outside the frame after a collision, then coast back in.
    rock.dormantUntil = now + (justHit ? .55 + rand() * .85 : 0)
  }

  function hitPlanet(earth, rr, nx, ny, time, still = false, impulse = 0, vx = 0, vy = 0) {
    const burst = bursts[burstSlot]
    burstSlot = (burstSlot + 1) % bursts.length
    const energy = clamp(rr / earth.r * .95 + .33 + impulse * .36, .36, 1.25)
    burst.active = true; burst.at = time - (still ? .35 : 0)
    burst.stillUntil = still ? performance.now() + 700 : 0
    burst.impulse = impulse
    // Skimming arrivals fan downrange; head-on contact opens a radial plume.
    const glancing = (vx * -ny + vy * nx) / (Math.hypot(vx, vy) || 1)
    burst.downrange = glancing
    burst.nx = nx; burst.ny = ny
    burst.span = clamp(earth.r * (.65 + .93 * energy), 22, 118)
    burst.life = 2.15 + energy * .66
    burst.shards.length = 0
    const angle = Math.atan2(ny, nx)
    burst.jets.length = 0
    for (let i = 0; i < 7; i++) {
      const a = angle + glancing * .64 + (i / 6 - .5) * (1.78 - .36 * Math.abs(glancing)) + (rand() - .5) * .21
      burst.jets.push({
        dx: Math.cos(a), dy: Math.sin(a), length: .67 + rand() * .64 + .20 * impulse,
        shape: .067 + rand() * .081, bend: (rand() - .5) * .42, lag: .018 + rand() * .080,
      })
    }
    for (let n = 0; n < Math.round(18 + energy * 23); n++) {
      const a = angle + (rand() - .5) * Math.PI * 1.14, speed = .36 + rand() ** .7 * 1.5
      burst.shards.push({
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, age: .78 + rand() * 1.72,
        width: .55 + rand() * 1.14, light: rand(), spin: rand() * 7
      })
    }
  }

  function step(frame, layout) {
    const field = layout.field, earth = layout.earth, time = frame.time
    if (!prepare(frame, layout)) return
    const delta = previousTime == null ? 0 : Math.max(0, time - previousTime)
    previousTime = time
    // Long wall-time gaps (hidden tabs, stopped animations) are discontinuities.
    const dt = Math.min(delta, .25), travel = Math.min(field.w, field.h * 1.3)
    const prev = previousField
    const relX = prev && previousEarth ? (previousEarth.x - prev.x) / prev.w : (earth.x - field.x) / field.w
    const relY = prev && previousEarth ? (previousEarth.y - prev.y) / prev.h : (earth.y - field.y) / field.h
    for (const rock of rocks) {
      if (held.has(rock) || time < rock.dormantUntil || !dt) continue
      const x0 = rock.u, y0 = rock.v
      rock.u += rock.vx * travel * dt / field.w; rock.v += rock.vy * travel * dt / field.h
      rock.angle += rock.spin * dt * (time - rock.energized < 2.1 ? 3.6 : 1)
      const rr = radius(rock, field, compact)
      if (rock.close || rock.middle || time - rock.energized < 4) {
        const a = (x0 - relX) * field.w, b = (y0 - relY) * field.h
        const x = field.x + rock.u * field.w - earth.x, y = field.y + rock.v * field.h - earth.y
        const hit = firstImpact(a, b, x, y, earth.r + .47 * rr)
        if (hit >= 0) {
          const hx = mix(a, x, hit), hy = mix(b, y, hit), l = Math.hypot(hx, hy) || 1
          // Slow, distant pebbles pass behind Earth. Surface-reaching
          // foreground and redirected rocks eject debris from the contact.
          if (rock.taps || (rock.close && a * a + b * b > (earth.r * .97) ** 2)) {
            hitPlanet(earth, rr, hx / l, hy / l, time, false, rock.impulse, rock.vx, rock.vy)
            respawn(rock, time, true)
            continue
          }
        }
      }
      const wake = time - rock.energized
      if (wake < 4 && time - rock.lastTrail > .041) {
        rock.trail.push([rock.u, rock.v, time])
        if (rock.trail.length > 14) rock.trail.shift()
        rock.lastTrail = time
      }
      if (rock.u < -.15 || rock.u > 1.15 || rock.v < -.2 || rock.v > 1.2) respawn(rock, time, false)
    }
    previousField = { ...field }; previousEarth = { x: earth.x, y: earth.y }
  }

  function aim(rock, frame, layout, toEarth, angle, still) {
    const field = layout.field, p = fieldPoint(rock, field), earth = layout.earth
    const dx = earth.x - p.x, dy = earth.y - p.y, distance = Math.hypot(dx, dy)
    const travel = Math.min(field.w, field.h * 1.3)
    const heading = toEarth ? Math.atan2(dy, dx) : angle
    const speed = toEarth ? clamp(distance / travel / 1.48, .18, 1.2) : clamp(rock.speed * 10, .20, .38)
    rock.vx = Math.cos(heading) * speed; rock.vy = Math.sin(heading) * speed
    rock.impulse = .4
    rock.stillUntil = still ? performance.now() + 700 : 0
    rock.energized = frame.time; rock.taps++; rock.lastTrail = frame.time
    rock.trail.length = 0
    rock.trail.push([rock.u, rock.v, frame.time])
    // A paused scene still displays the outcome of an explicit action.
    if (still) {
      if (toEarth && distance > .01) {
        hitPlanet(earth, radius(rock, field, compact), -dx / distance, -dy / distance, frame.time, true, .45, rock.vx, rock.vy)
        respawn(rock, frame.time, true)
      } else {
        rock.angle += .63
        rock.u += Math.cos(heading) * 15 / field.w; rock.v += Math.sin(heading) * 15 / field.h
      }
    }
  }

  function pick(x, y, frame, layout, exactOnly = false) {
    if (!seeded || !layout.field) return null
    const field = layout.field
    let target = null, score = -Infinity
    // Prefer the actual silhouette to enlarged mobile hit slop, then the
    // closest visible piece. A distant speck cannot steal a foreground tap.
    for (let i = 0; i < rocks.length; i++) {
      const rock = rocks[i]
      if (visibility(rock, i, frame) < .08 || held.has(rock)) continue
      const p = fieldPoint(rock, field), r = radius(rock, field, compact)
      if (bodyClearance(p.x, p.y, layout, -r * .72) < 0) continue
      const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy)
      const hit = pickRadius(rock, r, compact)
      if (d > (exactOnly ? r : hit)) continue
      if (exactOnly) {
        // Invert the same spin and foreshortening used to draw the sprite,
        // so transparent space around a jagged edge remains tappable sky.
        const cs = Math.cos(rock.angle), sn = Math.sin(rock.angle), tumble = frame.time * rock.spin + rock.tilt
        const bx = (dx * cs + dy * sn) / (r * (.84 + .16 * Math.cos(tumble)))
        const by = (dy * cs - dx * sn) / (r * (.93 + .07 * Math.sin(tumble * .8)))
        if (!isAsteroidPixel(atlas[rock.kind], bx, by)) continue
      }
      const rank = (d < r ? 2 : 0) + (1 - d / hit) + (rock.close ? .19 : rock.middle ? .06 : 0)
      if (rank > score) { score = rank; target = rock }
    }
    return target
  }

  function visitTargets(frame, layout, visit) {
    if (!seeded || !layout.field) return
    for (let i = 0; i < rocks.length; i++) {
      const rock = rocks[i]
      if (visibility(rock, i, frame) < .08) continue
      const p = fieldPoint(rock, layout.field), r = radius(rock, layout.field, compact)
      if (bodyClearance(p.x, p.y, layout, -r * .72) < 0) continue
      visit(i, p.x, p.y, pickRadius(rock, r, compact))
    }
  }

  function strike(x, y, frame, layout, still = false, exactOnly = false) {
    if (!prepare(frame, layout)) return false
    const target = pick(x, y, frame, layout, exactOnly)
    if (!target) return false
    const p = fieldPoint(target, layout.field), offset = Math.hypot(x - p.x, y - p.y)
    const oldHeading = Math.atan2(target.vy, target.vx)
    let angle = offset > 3 ? Math.atan2(p.y - y, p.x - x) : oldHeading + (target.kind % 2 ? 1 : -1) * 1.35
    if (Math.cos(angle - oldHeading) > .68) angle += 1.16
    const toEarth = target.taps > 0 || ++actionCount % 3 === 0
    aim(target, frame, layout, toEarth, angle, still)
    return true
  }

  function beginAim(rock, frame, layout) {
    if (!rock || held.has(rock) || !rocks.includes(rock) || frame.time < rock.dormantUntil || !layout.field) return false
    // Keep the asteroid in the same field position as the finger moves. Its old
    // velocity stays intact until release, so a cancelled grab simply resumes.
    held.set(rock, { dx: 0, dy: 0, time: frame.time })
    return true
  }

  function dragAim(rock, dx, dy) {
    const gesture = held.get(rock)
    if (!gesture || !Number.isFinite(dx) || !Number.isFinite(dy)) return false
    gesture.dx = dx
    gesture.dy = dy
    return true
  }

  function cancelAim(rock) {
    return held.delete(rock)
  }

  function launch(rock, dx, dy, durationMs, frame, layout, still = false) {
    if (!held.delete(rock)) return false
    const length = Math.hypot(dx, dy)
    if (!Number.isFinite(length) || length < 4) return false
    const ux = dx / length, uy = dy / length, field = layout.field
    const unit = Math.min(field.w, field.h * 1.3)
    const duration = clamp(Number.isFinite(durationMs) ? durationMs : 300, 65, 2000)
    const power = clamp(length / (unit * .52) * .62 + (length / duration) * .58, 0, 1)
    const speed = .33 + 1.52 * power
    rock.vx = ux * speed
    rock.vy = uy * speed
    rock.impulse = power
    rock.stillUntil = still ? performance.now() + 700 : 0
    rock.energized = frame.time
    rock.taps++
    rock.trail.length = 0
    rock.trail.push([rock.u, rock.v, frame.time])
    rock.lastTrail = frame.time
    if (still) {
      // Reduced motion shows a single, deliberate outcome along the chosen ray.
      // No timer advances the simulation and a miss can never snap to Earth.
      const start = fieldPoint(rock, field), earth = layout.earth
      const dist = Math.hypot(field.w, field.h)
      const hit = firstImpact(start.x - earth.x, start.y - earth.y,
        start.x - earth.x + ux * dist, start.y - earth.y + uy * dist, earth.r + radius(rock, field, compact) * .47)
      if (hit >= 0) {
        const nx = start.x + ux * dist * hit - earth.x, ny = start.y + uy * dist * hit - earth.y
        const norm = Math.hypot(nx, ny) || 1
        hitPlanet(earth, radius(rock, field, compact), nx / norm, ny / norm, frame.time, true, power, ux, uy)
        respawn(rock, frame.time, true)
      } else {
        const step = Math.min(length, unit * .22)
        rock.u += ux * step / field.w
        rock.v += uy * step / field.h
        rock.angle += .55 * speed
        rock.trail.push([rock.u, rock.v, frame.time])
      }
    }
    return true
  }

  function deflect(frame, layout, still = false) {
    if (!prepare(frame, layout)) return false
    const field = layout.field, earth = layout.earth
    let picked = null, best = -Infinity
    for (const rock of rocks) {
      if (!rock.close || held.has(rock) || rock.dormantUntil > frame.time || rock.u < .04 || rock.u > .96 || rock.v < .07 || rock.v > .94) continue
      const p = fieldPoint(rock, field), clearance = bodyClearance(p.x, p.y, layout, radius(rock, field, compact) * .55)
      const distance = Math.hypot(earth.x - p.x, earth.y - p.y)
      const score = rock.scale * 2 + Math.min(clearance, 44) / 36 + Math.min(distance / field.w, .5) - (frame.time - rock.energized < 2 ? 6 : 0)
      if (score > best) { best = score; picked = rock }
    }
    // All the nearby material may have left the viewport at once. Bring one
    // in from the most distant corner for a repeatable keyboard interaction.
    if (!picked) {
      picked = rocks.slice(farCount + midCount).find(rock => !held.has(rock))
      if (!picked) return false
      picked.u = earth.x < field.x + field.w * .5 ? .91 : .09
      picked.v = earth.y < field.y + field.h * .5 ? .87 : .13
      picked.dormantUntil = -Infinity
    }
    aim(picked, frame, layout, true, 0, still)
    return true
  }

  function drawGuide(ctx, rock, drag, frame, layout) {
    const f = layout.field, p = fieldPoint(rock, f), rr = radius(rock, f, compact)
    const length = Math.hypot(drag.dx, drag.dy)
    ctx.save()
    const glow = ctx.createRadialGradient(p.x, p.y, rr * .36, p.x, p.y, rr * 2.25)
    glow.addColorStop(0, 'rgba(255,230,168,.35)')
    glow.addColorStop(.39, 'rgba(253,178,79,.24)')
    glow.addColorStop(1, 'rgba(226,148,50,0)')
    ctx.fillStyle = glow
    ctx.fillRect(p.x - rr * 2.25, p.y - rr * 2.25, rr * 4.5, rr * 4.5)
    if (length < 4) { ctx.restore(); return }

    // Distance/speed is communicated by both the luminous core and its moving
    // graduations. The subdued continuation stops where the rock will enter
    // the atmosphere, or at the boundary of the composition.
    const ux = drag.dx / length, uy = drag.dy / length, earth = layout.earth
    const east = ux >= 0 ? f.x + f.w : f.x
    const south = uy >= 0 ? f.y + f.h : f.y
    const edgeX = Math.abs(ux) > .0001 ? (east - p.x) / ux : Infinity
    const edgeY = Math.abs(uy) > .0001 ? (south - p.y) / uy : Infinity
    const reach = Math.max(0, Math.min(edgeX, edgeY))
    const impact = firstImpact(p.x - earth.x, p.y - earth.y, p.x - earth.x + ux * reach,
      p.y - earth.y + uy * reach, earth.r + .47 * rr)
    const end = impact >= 0 ? reach * impact : reach
    const start = rr * .82
    if (end <= start + 2) { ctx.restore(); return }
    const tip = Math.min(end, Math.max(start + 10, length))
    const active = impact >= 0 ? '255,168,82' : '165,223,255'
    ctx.translate(p.x, p.y)
    ctx.transform(ux, uy, -uy, ux, 0, 0)
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(' + active + ',.42)'
    ctx.lineWidth = 1
    ctx.setLineDash([1, 6])
    ctx.lineDashOffset = -((frame.time - drag.time) * 18) % 7
    ctx.beginPath(); ctx.moveTo(start, 0); ctx.lineTo(end, 0); ctx.stroke()
    ctx.setLineDash([])
    const axis = ctx.createLinearGradient(start, 0, tip, 0)
    axis.addColorStop(0, 'rgba(' + active + ',.24)')
    axis.addColorStop(1, 'rgba(' + active + ',.97)')
    ctx.strokeStyle = axis
    ctx.lineWidth = 2.2
    ctx.beginPath(); ctx.moveTo(start, 0); ctx.lineTo(tip, 0); ctx.stroke()
    const barb = Math.min(10, 3 + length * .09, (tip - start) * .65)
    ctx.fillStyle = 'rgb(' + active + ')'
    ctx.beginPath(); ctx.moveTo(tip + 1, 0); ctx.lineTo(tip - barb, -barb * .41)
    ctx.lineTo(tip - barb * .62, 0); ctx.lineTo(tip - barb, barb * .41); ctx.closePath(); ctx.fill()
    if (impact >= 0) {
      // A warm bead identifies the actual surface intersection.
      ctx.fillStyle = '#fff0bc'; ctx.beginPath(); ctx.arc(end, 0, 2.9, 0, TAU); ctx.fill()
    }
    ctx.restore()
  }

  function draw(ctx, frame, layout) {
    if (!layout.field || !layout.earth) return
    step(frame, layout)
    const f = layout.field, time = frame.time
    if (f.w < 1 || f.h < 1) return
    renderSizes.fill(48)
    for (const rock of rocks) {
      const size = Math.ceil(radius(rock, f, compact) * 2.22 * density / 16) * 16
      renderSizes[rock.kind] = Math.max(renderSizes[rock.kind], Math.min(304, size))
    }
    ctx.save()
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    for (let i = 0; i < rocks.length; i++) {
      const rock = rocks[i]
      const edgeAlpha = visibility(rock, i, frame)
      if (edgeAlpha < .01) continue
      const p = fieldPoint(rock, f), r = radius(rock, f, compact), since = time - rock.energized
      const drag = held.get(rock)
      if (drag) drawGuide(ctx, rock, drag, frame, layout)
      if (since < 3.8 && (!rock.stillUntil || performance.now() < rock.stillUntil)) {
        ctx.lineCap = 'round'
        const fade = 1 - clamp((since - 1.6) / 2.2, 0, 1)
        const points = rock.trail
        for (let n = 1; n < points.length; n++) {
          const a = points[n - 1], b = points[n], fraction = n / points.length
          if (time - b[2] > .64) continue
          ctx.globalAlpha = fade * fraction * edgeAlpha
          ctx.strokeStyle = 'rgba(244,102,39,.38)'
          ctx.lineWidth = Math.max(1, r * (.31 + .46 * rock.impulse) * fraction)
          ctx.beginPath(); ctx.moveTo(f.x + a[0] * f.w, f.y + a[1] * f.h)
          ctx.lineTo(f.x + b[0] * f.w, f.y + b[1] * f.h); ctx.stroke()
          ctx.strokeStyle = fraction > .62 ? '#ffdf9e' : '#f58949'
          ctx.lineWidth = Math.max(.7, r * (.15 + .18 * rock.impulse) * fraction)
          ctx.stroke()
        }
        if (since < .36) {
          const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 2.4 * r)
          halo.addColorStop(0, '#ffe5b7'); halo.addColorStop(.33, '#f2a650'); halo.addColorStop(1, 'rgba(243,148,64,0)')
          ctx.globalAlpha = (1 - since / .36) * .72 * edgeAlpha
          ctx.fillStyle = halo; ctx.fillRect(p.x - r * 2.4, p.y - r * 2.4, 4.8 * r, 4.8 * r)
        }
      }
      const size = renderSizes[rock.kind]
      if (!atlas[rock.kind] || atlas[rock.kind].width < size) atlas[rock.kind] = makeAsteroidSprite(canvas, rock.kind, size)
      ctx.save()
      ctx.globalAlpha = edgeAlpha * (rock.close ? 1 : rock.middle ? .83 : .52)
      ctx.translate(p.x, p.y)
      ctx.rotate(rock.angle)
      // Foreshortening varies with tumble; irregular shapes alternately
      // present a broad mineral face and a narrower ridge.
      const tumble = (drag ? drag.time : time) * rock.spin + rock.tilt
      ctx.scale(.84 + .16 * Math.cos(tumble), .93 + .07 * Math.sin(tumble * .8))
      ctx.drawImage(atlas[rock.kind], -r, -r, r * 2, r * 2)
      ctx.restore()
    }
    ctx.restore()
  }

  function drawEffects(ctx, frame, layout) {
    const earth = layout.earth, time = frame.time
    if (!earth) return
    ctx.save()
    ctx.lineCap = 'round'
    for (const b of bursts) {
      if (!b.active) continue
      const age = time - b.at
      if ((b.stillUntil && performance.now() >= b.stillUntil) || age < 0 || age > b.life) { b.active = false; continue }
      const x = earth.x + b.nx * earth.r, y = earth.y + b.ny * earth.r, angle = Math.atan2(b.ny, b.nx)
      const centerHeat = Math.exp(-age * 3.5), vapor = Math.exp(-age * 1.82)
      const flash = b.span * (.36 + Math.min(1, age * 3.4))
      const g = ctx.createRadialGradient(x, y, 0, x, y, flash)
      g.addColorStop(0, 'rgba(255,249,218,' + Math.min(1, centerHeat * 1.9) + ')')
      g.addColorStop(.17, 'rgba(255,195,99,' + vapor * .88 + ')')
      g.addColorStop(.44, 'rgba(252,112,50,' + vapor * .38 + ')')
      g.addColorStop(1, 'rgba(242,88,35,0)')
      ctx.fillStyle = g; ctx.fillRect(x - flash, y - flash, flash * 2, flash * 2)
      // A foreshortened hot streak sits on the incoming limb. Widen the
      // molten footprint for a shallow impact and let it cool into copper.
      const scar = b.span * (.25 + .28 * Math.abs(b.downrange)) * Math.min(1, .38 + age * 4)
      ctx.save()
      ctx.translate(x, y); ctx.rotate(angle + Math.PI / 2)
      ctx.scale(1, .24 + .07 * Math.exp(-age))
      const scarLight = ctx.createRadialGradient(0, 0, 0, 0, 0, scar)
      scarLight.addColorStop(0, 'rgba(255,245,184,' + Math.exp(-age * 2.4) + ')')
      scarLight.addColorStop(.4, 'rgba(255,114,37,' + Math.exp(-age * 1.12) * .87 + ')')
      scarLight.addColorStop(1, 'rgba(211,55,9,0)')
      ctx.fillStyle = scarLight; ctx.fillRect(-scar, -scar, scar * 2, scar * 2)
      ctx.restore()
      // Hot filaments buckle and fork ahead of the slower, expanding dust.
      // Locate both in the surface-normal frame, even as the globe moves.
      for (const jet of b.jets) {
        const t = age - jet.lag
        if (t <= 0) continue
        const launch = 1 - Math.exp(-t * 3.9)
        const reach = b.span * jet.length * launch
        const breadth = b.span * jet.shape * Math.min(1, 3.4 * t)
        const bend = jet.bend * reach * launch
        const heat = Math.exp(-t * 1.70) * Math.min(1, t * 18)
        ctx.save()
        ctx.translate(x, y)
        ctx.transform(jet.dx, jet.dy, -jet.dy, jet.dx, 0, 0)
        const plume = ctx.createLinearGradient(0, 0, reach, 0)
        plume.addColorStop(0, 'rgba(255,239,182,' + heat * .92 + ')')
        plume.addColorStop(.32, 'rgba(255,165,75,' + heat * .90 + ')')
        plume.addColorStop(.75, 'rgba(239,95,45,' + heat * .62 + ')')
        plume.addColorStop(1, 'rgba(239,133,70,0)')
        ctx.fillStyle = plume
        ctx.beginPath()
        ctx.moveTo(-breadth * .30, 0)
        ctx.quadraticCurveTo(reach * .36, -breadth, reach * .62, bend * .36 - breadth * .47)
        ctx.lineTo(reach, bend)
        ctx.lineTo(reach * .60, bend * .32 + breadth * .47)
        ctx.lineTo(reach * .78, bend * .65 + breadth * 1.19)
        ctx.quadraticCurveTo(reach * .31, breadth * .69, 0, breadth * .37)
        ctx.closePath(); ctx.fill()
        const cloudSize = b.span * (.082 + jet.shape) * Math.min(1, t * 3.2) * (1 + t * .32)
        const smoke = Math.min(1, t * 4) * Math.max(0, 1 - t / b.life) ** 1.27
        const plumeX = reach * (.47 + .18 * launch), plumeY = bend * .39
        const puff = ctx.createRadialGradient(plumeX, plumeY, 0, plumeX, plumeY, cloudSize)
        puff.addColorStop(0, 'rgba(210,150,104,' + smoke * .52 + ')')
        puff.addColorStop(.45, 'rgba(177,103,74,' + smoke * .40 + ')')
        puff.addColorStop(1, 'rgba(92,77,82,0)')
        ctx.fillStyle = puff
        ctx.fillRect(plumeX - cloudSize, plumeY - cloudSize, 2 * cloudSize, 2 * cloudSize)
        ctx.restore()
      }
      // A pressure wave follows the curved atmosphere in both directions.
      const spread = .06 + age * 1.88, shell = earth.r + Math.min(age * .06, .07) * earth.r
      // The thin outer front races ahead of the luminous wake.
      if (b.impulse > .19 && age < 1.7) {
        const head = angle + b.downrange * Math.min(.35, age * .38)
        const haloAlpha = (.19 + .22 * b.impulse) * Math.exp(-age * 2.4)
        ctx.strokeStyle = 'rgba(255,99,41,' + haloAlpha + ')'
        ctx.lineWidth = Math.max(2, b.span * .18 * Math.exp(-age * 2))
        ctx.beginPath(); ctx.arc(earth.x, earth.y, shell, head - spread, head + spread); ctx.stroke()
        const shock = earth.r + b.span * (.026 + age * .17)
        ctx.strokeStyle = 'rgba(174,228,255,' + (.68 * Math.exp(-age * 2.6)) + ')'
        ctx.lineWidth = Math.max(.8, 1.5 - age * .5)
        ctx.beginPath(); ctx.arc(earth.x, earth.y, shock, head - spread * .84, head + spread * .84); ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(255,195,124,' + (vapor * .90) + ')'; ctx.lineWidth = Math.max(1.0, b.span * .072 * (1 - age / b.life))
      ctx.beginPath(); ctx.arc(earth.x, earth.y, shell, angle - spread, angle + spread); ctx.stroke()
      ctx.strokeStyle = 'rgba(174,222,252,' + (vapor * .72) + ')'; ctx.lineWidth = Math.max(.7, b.span * .027)
      ctx.beginPath(); ctx.arc(earth.x, earth.y, shell + 1.6, angle - spread, angle + spread); ctx.stroke()
      // Perspective shock front travels outward from the point of entry.
      const push = b.span * .14 * age, cx = x + b.nx * push, cy = y + b.ny * push
      ctx.strokeStyle = 'rgba(255,184,105,' + Math.exp(-age * 3.8) * .76 + ')'
      ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(.1, age * b.span * .96), Math.max(.1, age * b.span * .38), angle + Math.PI / 2, 0, TAU); ctx.stroke()
      for (const s of b.shards) {
        const f = age / s.age
        if (f >= 1) continue
        const drag = 1 - Math.exp(-age * 1.3), back = 1 - Math.exp(-Math.max(0, age - .045) * 1.3)
        const fx = x + s.vx * b.span * drag, fy = y + s.vy * b.span * drag
        ctx.strokeStyle = 'rgba(255,' + Math.round(155 + s.light * 72) + ',' + Math.round(87 + s.light * 90) + ',' + ((1 - f) * .92) + ')'
        ctx.lineWidth = s.width * (.3 + .7 * (1 - f))
        ctx.beginPath(); ctx.moveTo(x + s.vx * b.span * back, y + s.vy * b.span * back); ctx.lineTo(fx, fy); ctx.stroke()
        if (s.light > .58 && f < .83) {
          ctx.fillStyle = 'rgba(187,148,109,' + ((1 - f) * .94) + ')'
          const shard = (1 - f) * s.width * 2.1, ax = Math.cos(s.spin + age * 3) * shard, ay = Math.sin(s.spin + age * 3) * shard
          ctx.beginPath(); ctx.moveTo(fx + ax, fy + ay); ctx.lineTo(fx - ay * .5, fy + ax * .5); ctx.lineTo(fx - ax * .9, fy - ay * .9); ctx.fill()
        }
      }
    }
    ctx.restore()
  }

  return {
    resize(w, _height, dpr = 1) { width = w; density = clamp(dpr, .75, 3) },
    draw, drawEffects, pick, visitTargets, beginAim, dragAim, launch, cancelAim, strike, deflect,
    destroy() { held.clear(); atlas.length = 0 },
  }
}
