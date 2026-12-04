import { drawLunarUfo } from './lunarUfo.js'

const TAU = Math.PI * 2
const DEPARTURE = 1.4
const DURATION = 17.5
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value))
const smooth = value => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

function normalized(point, field) {
  return { x: (point.x - field.x) / field.w, y: (point.y - field.y) / field.h }
}

function projected(point, field) {
  return { x: field.x + point.x * field.w, y: field.y + point.y * field.h }
}

function craftRadius({ moon, field }) {
  // Keep the dome and metal rim readable on phones without crowding the Moon.
  return Math.min(Math.max(10.5, moon.r * .94), 22, field.w * .075, field.h * .11)
}

function liftHeight(moon, radius, age = DEPARTURE) {
  return moon.r + radius * (.55 + .49 * smooth(age / DEPARTURE))
}

function glow(ctx, x, y, radius, alpha) {
  if (radius <= 0 || alpha <= 0) return
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, 'rgba(224,255,247,' + alpha + ')')
  light.addColorStop(.21, 'rgba(103,227,246,' + alpha * .65 + ')')
  light.addColorStop(1, 'rgba(63,164,215,0)')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function launchDirection(layout, size) {
  const { moon, earth, sun, field } = layout
  const radial = Math.atan2(moon.y - earth.y, moon.x - earth.x)
  const inset = Math.min(size * 1.6, field.w * .045, field.h * .06)
  let chosen = { x: Math.cos(radial), y: Math.sin(radial) }
  let best = -Infinity
  // Select an outward-facing lunar pad with room for a slow departure. At the
  // edge of a short phone viewport the craft can leave along the lunar horizon.
  for (const turn of [0, -.55, .55, -1.1, 1.1, -1.48, 1.48]) {
    const angle = radial + turn
    const x = Math.cos(angle), y = Math.sin(angle)
    const startX = moon.x + x * liftHeight(moon, size)
    const startY = moon.y + y * liftHeight(moon, size)
    const edgeX = field.x + (x >= 0 ? field.w - inset : inset)
    const edgeY = field.y + (y >= 0 ? field.h - inset : inset)
    const roomX = Math.abs(x) < .001 ? Infinity : (edgeX - startX) / x
    const roomY = Math.abs(y) < .001 ? Infinity : (edgeY - startY) / y
    const room = Math.min(roomX, roomY)
    const travel = Math.max(0, Math.min(room * .81, Math.min(field.w, field.h) * .88))
    const sunAlong = clamp((sun.x - startX) * x + (sun.y - startY) * y, 0, travel)
    const sunDistance = Math.hypot(sun.x - startX - x * sunAlong, sun.y - startY - y * sunAlong)
    const sunClearance = smooth((sunDistance - sun.r - size) / Math.max(1, size * 2))
    const score = room * (.82 + .18 * Math.cos(turn)) * (.25 + .75 * sunClearance) - y * field.h * .035
    if (score > best) {
      best = score
      chosen = { x, y }
    }
  }
  return chosen
}

function parkedCraft(layout, event, age = DEPARTURE) {
  const { moon } = layout
  const radius = craftRadius(layout)
  const height = liftHeight(moon, radius, age)
  return {
    x: moon.x + event.direction.x * height,
    y: moon.y + event.direction.y * height,
    r: radius,
    angle: Math.atan2(event.direction.y, event.direction.x),
  }
}

function departurePath(layout, event) {
  const { field } = layout
  const start = parkedCraft(layout, event)
  const { x: dx, y: dy } = event.direction
  const inset = Math.min(start.r * 1.5, field.w * .045, field.h * .06)
  const left = field.x + inset, right = field.x + field.w - inset
  const top = field.y + inset, bottom = field.y + field.h - inset
  const edgeX = dx >= 0 ? right : left
  const edgeY = dy >= 0 ? bottom : top
  const roomX = Math.abs(dx) < .001 ? Infinity : (edgeX - start.x) / dx
  const roomY = Math.abs(dy) < .001 ? Infinity : (edgeY - start.y) / dy
  const distance = Math.max(4, Math.min(roomX, roomY) * .81)
  const length = Math.min(distance, Math.min(field.w, field.h) * .88)
  const sunSide = (layout.sun.x - start.x) * -dy + (layout.sun.y - start.y) * dx
  const turn = sunSide >= 0 ? -1 : 1
  const bend = Math.min(field.w, field.h) * .11 * turn
  const contain = point => ({ x: clamp(point.x, left, right), y: clamp(point.y, top, bottom) })
  return {
    points: [
      start,
      contain({ x: start.x + dx * length * .32, y: start.y + dy * length * .32 }),
      contain({ x: start.x + dx * length * .68 - dy * bend, y: start.y + dy * length * .68 + dx * bend }),
      contain({ x: start.x + dx * length - dy * bend * .62, y: start.y + dy * length + dx * bend * .62 }),
    ].map(point => normalized(point, field)),
    radius: start.r / Math.min(field.w, field.h),
  }
}

function flightCraft(path, field, progress) {
  const [a, b, c, d] = path.points.map(point => projected(point, field))
  const t = smooth(progress), u = 1 - t
  const dx = 3 * u * u * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t * t * (d.x - c.x)
  const dy = 3 * u * u * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t * t * (d.y - c.y)
  const depth = 1 - .92 * smooth((progress - .22) / .78)
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
    r: path.radius * Math.min(field.w, field.h) * depth,
    angle: Math.atan2(dy, dx),
  }
}

function padLights(ctx, moon, direction, age, strength = 1) {
  const fade = (1 - smooth((age - 2.4) / 2.1)) * strength
  if (fade <= 0) return
  const angle = Math.atan2(direction.y, direction.x)
  const radius = moon.r
  ctx.save()
  ctx.translate(moon.x, moon.y)
  ctx.rotate(angle)
  ctx.globalCompositeOperation = 'lighter'
  const charge = smooth(age / .9)
  ctx.lineWidth = Math.max(.6, radius * .055)
  ctx.strokeStyle = 'rgba(139,236,245,' + fade * .88 + ')'
  // Three illuminated sections follow the lunar limb and converge on the pad.
  for (let section = -1; section <= 1; section++) {
    const arc = section * .43
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.015, arc - .15, arc - .15 + .30 * charge)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(195,246,242,' + fade * .7 + ')'
  ctx.beginPath()
  ctx.ellipse(radius * .91, 0, radius * .12, radius * .37, 0, 0, TAU)
  ctx.stroke()
  for (let lamp = -1; lamp <= 1; lamp++) {
    const power = fade * (.48 + .32 * smooth(age * 1.8 - Math.abs(lamp) * .3))
    glow(ctx, radius * .96, lamp * radius * .24, radius * .18, power)
  }
  ctx.restore()
}

function lunarDust(ctx, moon, direction, age) {
  if (age < .9 || age > 4.2) return
  const sideX = -direction.y, sideY = direction.x
  ctx.save()
  ctx.lineCap = 'round'
  for (let index = 0; index < 18; index++) {
    const elapsed = age - .9 - index * .055
    const seed = (.37 + index * .61803398875) % 1
    const life = 1.15 + seed * .65
    if (elapsed < 0 || elapsed > life) continue
    const side = index % 2 === 0 ? -1 : 1
    const spread = side * moon.r * (seed * .17 + elapsed * (.7 + seed * 1.2))
    const lift = moon.r * (.94 + elapsed * .19 - elapsed * elapsed * .22)
    const x = moon.x + direction.x * lift + sideX * spread
    const y = moon.y + direction.y * lift + sideY * spread
    ctx.strokeStyle = 'rgba(212,224,220,' + (1 - elapsed / life) ** 1.5 * .38 + ')'
    ctx.lineWidth = Math.max(.45, moon.r * (.032 + seed * .028))
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - sideX * side * moon.r * .10, y - sideY * side * moon.r * .10)
    ctx.stroke()
  }
  ctx.restore()
}

export function createLunarLaunch() {
  let mission = null
  let acknowledgement = null

  function launch(frame, layout, still = false) {
    const now = performance.now()
    acknowledgement = { at: frame.time, wall: now, still }
    // Repeated taps confirm the launch on the surface while a ship is in flight.
    if (mission && !mission.still && frame.time - mission.at < DURATION) return
    const size = craftRadius(layout)
    mission = {
      at: frame.time,
      wall: now,
      still,
      direction: launchDirection(layout, size),
      path: null,
    }
  }

  function draw(ctx, frame, layout) {
    if (!mission) return
    const age = mission.still ? .65 : frame.time - mission.at
    if (age < 0 || age > DURATION || (mission.still && performance.now() - mission.wall > 625)) {
      mission = null
      acknowledgement = null
      return
    }
    padLights(ctx, layout.moon, mission.direction, age)
    lunarDust(ctx, layout.moon, mission.direction, age)
    if (acknowledgement) {
      const signalAge = acknowledgement.still ? .35 : frame.time - acknowledgement.at
      const expired = acknowledgement.still && performance.now() - acknowledgement.wall > 625
      if (signalAge >= 0 && signalAge < .9 && !expired) {
        padLights(ctx, layout.moon, mission.direction, signalAge, (1 - signalAge / .9) * .35)
      } else {
        acknowledgement = null
      }
    }
    if (age >= DEPARTURE && !mission.path) mission.path = departurePath(layout, mission)
    const progress = clamp((age - DEPARTURE) / (DURATION - DEPARTURE))
    const body = mission.path ? flightCraft(mission.path, layout.field, progress) : parkedCraft(layout, mission, age)
    const alpha = smooth(age / .55) * (1 - smooth((age - 13.2) / 4.3))
    const lift = smooth((age - .18) / .95)
    ctx.save()
    ctx.globalAlpha *= alpha
    drawLunarUfo(ctx, body, frame.time, {
      lift,
      bank: Math.sin(progress * Math.PI) * Math.cos(body.angle) * .18
        + Math.sin(age * 1.7) * .025 * (1 - progress),
    })
    ctx.restore()
  }

  return { launch, draw, destroy() { mission = acknowledgement = null } }
}
