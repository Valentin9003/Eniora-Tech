import { drawShuttle, shuttleContains } from './spacecraft.js'

const TAU = Math.PI * 2
const DURATION = 8.2
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))
const smooth = value => value * value * (3 - 2 * value)
const NODES = [[-.65, -.22], [-.24, .08], [.25, -.31], [.70, .05], [.18, .38], [-.45, .34]]
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [1, 4]]

// A three-minute circuit keeps the vessel moving gently through open sky.
// The field is the same measured rectangle used by the planets and asteroids.
export function shuttlePosition(frame, layout) {
  const field = layout.field
  const phase = frame.time * TAU / 180 + .54
  const horizontal = field.w * .10
  const vertical = field.h * .075
  const dx = -horizontal * Math.sin(phase)
  const dy = vertical * Math.cos(phase)
  return {
    x: field.x + field.w * .30 + horizontal * Math.cos(phase),
    y: field.y + field.h * .79 + vertical * Math.sin(phase),
    r: Math.max(1, Math.min(42, field.w * .075, field.h * .15)),
    angle: Math.atan2(dy, dx),
  }
}

function glow(ctx, x, y, radius, power, warm = false) {
  const color = warm ? '255,218,156' : '137,235,255'
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, 'rgba(' + color + ',' + power + ')')
  light.addColorStop(.20, 'rgba(' + color + ',' + power * .60 + ')')
  light.addColorStop(1, 'rgba(' + color + ',0)')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function chart(ctx, x, y, radius, age, strength) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-.18)
  ctx.scale(radius, radius)
  const field = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.08)
  field.addColorStop(0, 'rgba(25,112,166,' + strength * .14 + ')')
  field.addColorStop(.72, 'rgba(29,131,177,' + strength * .065 + ')')
  field.addColorStop(1, 'rgba(22,102,146,0)')
  ctx.fillStyle = field
  ctx.fillRect(-1.1, -1.1, 2.2, 2.2)

  ctx.lineWidth = Math.max(.012, .5 / radius)
  ctx.strokeStyle = 'rgba(99,197,225,' + strength * .40 + ')'
  for (const size of [.48, .77, 1]) {
    ctx.beginPath()
    ctx.ellipse(0, 0, size, size * .63, 0, 0, TAU)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(71,165,204,' + strength * .29 + ')'
  for (let index = -2; index <= 2; index++) {
    const latitude = index * .19
    const span = Math.sqrt(1 - (latitude / .63) ** 2)
    ctx.beginPath()
    ctx.moveTo(-span, latitude)
    ctx.quadraticCurveTo(0, latitude + .17, span, latitude)
    ctx.stroke()
  }

  // The scanning meridian crosses the projected star map once per sweep.
  const sweep = Math.sin(age * 1.45)
  const reach = Math.sqrt(Math.max(0, 1 - sweep * sweep)) * .63
  ctx.strokeStyle = 'rgba(145,239,247,' + strength * .86 + ')'
  ctx.lineWidth = Math.max(.016, .65 / radius)
  ctx.beginPath()
  ctx.moveTo(sweep, -reach)
  ctx.quadraticCurveTo(sweep + .12, 0, sweep, reach)
  ctx.stroke()

  for (let index = 0; index < LINKS.length; index++) {
    const [start, end] = LINKS[index]
    const from = NODES[start], to = NODES[end]
    const progress = clamp((age - .8 - index * .11) / .64)
    if (progress === 0) continue
    ctx.strokeStyle = 'rgba(129,221,238,' + strength * .68 + ')'
    ctx.beginPath()
    ctx.moveTo(from[0], from[1])
    ctx.lineTo(from[0] + (to[0] - from[0]) * progress, from[1] + (to[1] - from[1]) * progress)
    ctx.stroke()
    const packet = ((age * .48 + index * .17) % 1)
    const px = from[0] + (to[0] - from[0]) * packet
    const py = from[1] + (to[1] - from[1]) * packet
    glow(ctx, px, py, .09, strength * .78)
  }
  for (let index = 0; index < NODES.length; index++) {
    const [nx, ny] = NODES[index]
    const lit = clamp((age - .55 - index * .12) / .40) * strength
    glow(ctx, nx, ny, .12, lit * .78, index === 3)
    ctx.fillStyle = 'rgba(219,250,247,' + lit + ')'
    ctx.beginPath()
    ctx.arc(nx, ny, .025, 0, TAU)
    ctx.fill()
  }
  ctx.restore()
}

function curvePoint(start, control, end, progress) {
  const remaining = 1 - progress
  return {
    x: remaining * remaining * start.x + 2 * remaining * progress * control.x + progress * progress * end.x,
    y: remaining * remaining * start.y + 2 * remaining * progress * control.y + progress * progress * end.y,
  }
}

function navigation(ctx, body, age, frame, layout, deploy) {
  const field = layout.field
  const map = { x: field.x + field.w * .35, y: field.y + field.h * .44 }
  const radius = Math.min(body.r * 1.42, field.w * .12, field.h * .22)
  const strength = deploy * smooth(clamp(age / .55))
  const localX = -.21 * body.r, localY = (-.20 - .49 * deploy) * body.r
  const mastX = body.x + localX * Math.cos(body.angle) - localY * Math.sin(body.angle)
  const mastY = body.y + localX * Math.sin(body.angle) + localY * Math.cos(body.angle)

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const projection = ctx.createLinearGradient(mastX, mastY, map.x, map.y)
  projection.addColorStop(0, 'rgba(85,183,233,' + strength * .20 + ')')
  projection.addColorStop(1, 'rgba(82,193,222,' + strength * .025 + ')')
  ctx.fillStyle = projection
  ctx.beginPath()
  ctx.moveTo(mastX, mastY)
  ctx.lineTo(map.x - radius * .72, map.y + radius * .34)
  ctx.quadraticCurveTo(map.x, map.y + radius * .65, map.x + radius * .72, map.y + radius * .34)
  ctx.closePath()
  ctx.fill()
  chart(ctx, map.x, map.y, radius * (.55 + .45 * deploy), age, strength)

  const destination = { x: field.x + field.w * .87, y: field.y + field.h * .12 }
  const control = { x: field.x + field.w * .54, y: field.y + field.h * .04 }
  const route = clamp((age - 2.1) / 1.25)
  const fade = clamp((6.4 - age) / 1.05) * strength
  if (route > 0 && fade > 0) {
    ctx.lineWidth = Math.max(.6, body.r * .021)
    ctx.strokeStyle = 'rgba(221,191,126,' + fade * .42 + ')'
    ctx.beginPath()
    ctx.moveTo(map.x, map.y)
    for (let index = 1; index <= 24; index++) {
      const point = curvePoint(map, control, destination, route * index / 24)
      ctx.lineTo(point.x, point.y)
    }
    ctx.stroke()
    for (let index = 0; index < 3; index++) {
      const progress = (age - 2.4 - index * .54) / 1.35
      if (progress < 0 || progress > 1) continue
      const point = curvePoint(map, control, destination, progress)
      glow(ctx, point.x, point.y, Math.max(2, body.r * .25), fade, true)
    }
    if (age > 3.75) {
      const arrival = Math.exp(-(age - 3.75) * 2.0) * fade
      glow(ctx, destination.x, destination.y, body.r * .47, arrival, true)
    }
  }
  const pulse = .65 + .15 * Math.sin(frame.time * 2.4)
  glow(ctx, mastX, mastY, body.r * .21, strength * pulse)
  ctx.restore()
}

export function createShuttleFlight() {
  let event = null

  function ageOf(time) {
    if (!event) return -1
    if (event.still) return performance.now() - event.wall < 625 ? 3.1 : -1
    const age = time - event.at
    return age >= 0 && age < DURATION ? age : -1
  }

  function deployment(age) {
    if (age < 0) return 0
    return smooth(clamp(age / 1.1)) * (1 - smooth(clamp((age - 6.7) / 1.4)))
  }

  function bodyAt(frame, layout) {
    const body = shuttlePosition(frame, layout)
    body.antenna = deployment(ageOf(frame.time))
    return body
  }

  function activate(frame, _layout, still = false) {
    event = { at: frame.time, wall: performance.now(), still }
    return true
  }

  function pick(x, y, frame, layout, exactOnly = false) {
    return shuttleContains(x, y, bodyAt(frame, layout), exactOnly)
  }

  return {
    draw(ctx, frame, layout) {
      const body = bodyAt(frame, layout)
      const age = ageOf(frame.time)
      const deploy = body.antenna
      const field = layout.field
      ctx.save()
      ctx.beginPath()
      ctx.rect(field.x, field.y, field.w, field.h)
      ctx.clip()
      if (age >= 0) navigation(ctx, body, age, frame, layout, deploy)
      const response = age < 0 ? 0 : Math.sin(Math.PI * clamp((age - 4.7) / 2.3)) ** 2
      drawShuttle(ctx, body, frame.time, {
        antenna: deploy,
        thrust: .075 + response * .28,
        bank: Math.sin(frame.time * .035) * .32,
      })
      ctx.restore()
    },
    pick,
    hit(x, y, frame, layout, still = false, exactOnly = false) {
      if (!pick(x, y, frame, layout, exactOnly)) return false
      return activate(frame, layout, still)
    },
    activate,
    destroy() { event = null },
  }
}
