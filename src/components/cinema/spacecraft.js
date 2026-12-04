const TAU = Math.PI * 2
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))

const FUSELAGE = [[1, 0], [.65, -.115], [.03, -.20], [-.75, -.205], [-.96, -.13], [-.96, .13], [-.75, .205], [.03, .20], [.65, .115]]
const UPPER_WING = [[.25, -.13], [-.42, -.67], [-.91, -.72], [-.71, -.22], [-.20, -.10]]
const LOWER_WING = UPPER_WING.map(([x, y]) => [x, -y])
const TAIL_FIN = [[-.47, -.065], [-.82, -.41], [-.89, -.33], [-.81, .02]]

function polygon(ctx, points, fill, stroke) {
  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let index = 1; index < points.length; index++) ctx.lineTo(points[index][0], points[index][1])
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.stroke()
  }
}

function inside(x, y, points) {
  let contained = false
  for (let index = 0, previous = points.length - 1; index < points.length; previous = index++) {
    const [ax, ay] = points[index]
    const [bx, by] = points[previous]
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) contained = !contained
  }
  return contained
}

function exhaust(ctx, time, thrust) {
  const power = clamp(thrust, 0, 1.5)
  if (power <= 0) return
  const flicker = .93 + .04 * Math.sin(time * 16.7) + .03 * Math.sin(time * 29.3)
  for (const side of [-1, 1]) {
    const y = side * .17
    const length = (.13 + power * 1.20) * flicker
    const radius = .21 + power * .38
    const glow = ctx.createRadialGradient(-.97, y, 0, -.97, y, radius)
    glow.addColorStop(0, 'rgba(170,245,255,.82)')
    glow.addColorStop(.24, 'rgba(80,199,255,.27)')
    glow.addColorStop(1, 'rgba(54,125,236,0)')
    ctx.fillStyle = glow
    ctx.fillRect(-.97 - radius, y - radius, radius * 2, radius * 2)
    const flame = ctx.createLinearGradient(-.93, y, -1 - length, y)
    flame.addColorStop(0, '#f3fcff')
    flame.addColorStop(.14, '#a0eafa')
    flame.addColorStop(.48, 'rgba(73,177,255,.60)')
    flame.addColorStop(1, 'rgba(53,115,219,0)')
    ctx.beginPath()
    ctx.moveTo(-.93, y - .057)
    ctx.quadraticCurveTo(-1.13 - length * .35, y - .045, -1 - length, y)
    ctx.quadraticCurveTo(-1.13 - length * .35, y + .045, -.93, y + .057)
    ctx.closePath()
    ctx.fillStyle = flame
    ctx.fill()
  }
}

// The same physical silhouette is used by the roaming vessel and lunar craft.
// Its nose points along +X and r is the half length in CSS pixels.
export function drawShuttle(ctx, body, time, options = {}) {
  const { x, y, r, angle } = body
  if (r <= 0) return
  const thrust = options.thrust ?? .08
  const antenna = clamp(options.antenna ?? 0)
  const bank = clamp(options.bank ?? 0, -1, 1)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(r, r)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(.013, .5 / r)
  exhaust(ctx, time, thrust)

  const upper = ctx.createLinearGradient(-.4, -.72, -.2, 0)
  upper.addColorStop(0, '#e8e4d7')
  upper.addColorStop(.38, '#b8c6ce')
  upper.addColorStop(1, '#475d6b')
  const lower = ctx.createLinearGradient(-.2, 0, -.4, .72)
  lower.addColorStop(0, '#b7c8ce')
  lower.addColorStop(.55, '#7b8f9e')
  lower.addColorStop(1, bank > 0 ? '#65798b' : '#354657')
  polygon(ctx, UPPER_WING, upper, '#d8e6e9')
  polygon(ctx, LOWER_WING, lower, '#8297a6')

  // Recessed heat-shield panels and brass leading edges catch the sunlight.
  polygon(ctx, [[.05, -.20], [-.45, -.57], [-.72, -.59], [-.46, -.24]], '#293f51')
  polygon(ctx, [[.05, .20], [-.45, .57], [-.72, .59], [-.46, .24]], '#182e42')
  ctx.strokeStyle = '#d9b975'
  ctx.lineWidth = Math.max(.018, .55 / r)
  ctx.beginPath()
  ctx.moveTo(.23, -.15)
  ctx.lineTo(-.44, -.665)
  ctx.moveTo(.23, .15)
  ctx.lineTo(-.44, .665)
  ctx.stroke()
  ctx.strokeStyle = '#778e9c'
  ctx.lineWidth = .013
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(-.34, side * .25)
    ctx.lineTo(-.62, side * .61)
    ctx.moveTo(-.51, side * .24)
    ctx.lineTo(-.76, side * .63)
  }
  ctx.stroke()

  const shell = ctx.createLinearGradient(0, -.25, 0, .25)
  shell.addColorStop(0, '#fff8df')
  shell.addColorStop(.24, '#eaf2ef')
  shell.addColorStop(.50, '#a7b9c3')
  shell.addColorStop(.65, '#738a9b')
  shell.addColorStop(1, '#304657')
  polygon(ctx, FUSELAGE, shell, '#c2d4d7')
  polygon(ctx, [[.97, 0], [.22, -.105], [-.80, -.075], [-.87, .015], [.30, .052]], '#e1e8e2')
  polygon(ctx, [[.77, -.017], [.48, -.10], [.26, -.095], [.34, .04], [.64, .045]], '#102a3f', '#809dad')
  ctx.strokeStyle = '#83c7df'
  ctx.lineWidth = Math.max(.012, .35 / r)
  ctx.beginPath()
  ctx.moveTo(.43, -.084)
  ctx.lineTo(.49, .037)
  ctx.moveTo(.60, -.042)
  ctx.lineTo(.63, .032)
  ctx.stroke()

  ctx.strokeStyle = '#607886'
  ctx.lineWidth = .016
  ctx.beginPath()
  ctx.moveTo(.08, -.16)
  ctx.lineTo(.08, .14)
  ctx.moveTo(-.43, -.18)
  ctx.lineTo(-.43, .14)
  ctx.moveTo(-.40, -.09)
  ctx.lineTo(.04, -.09)
  ctx.moveTo(-.40, .07)
  ctx.lineTo(.04, .07)
  ctx.stroke()

  // Two separate engine bells remain legible on a small phone.
  for (const side of [-1, 1]) {
    const cy = side * .17
    polygon(ctx, [[-.68, cy - .07], [-.93, cy - .09], [-.98, cy + .07], [-.68, cy + .05]], '#354a58', '#8ca4ad')
    ctx.strokeStyle = '#99e8fa'
    ctx.lineWidth = .035
    ctx.beginPath()
    ctx.moveTo(-.97, cy - .047)
    ctx.lineTo(-.97, cy + .037)
    ctx.stroke()
  }
  polygon(ctx, TAIL_FIN, '#b6c8cf', '#d2dedc')
  ctx.strokeStyle = '#e6c482'
  ctx.lineWidth = .023
  ctx.beginPath()
  ctx.moveTo(-.50, -.07)
  ctx.lineTo(-.82, -.38)
  ctx.stroke()

  if (antenna > 0) {
    const tipY = -.20 - .49 * antenna
    ctx.strokeStyle = '#c9d5d9'
    ctx.lineWidth = .025
    ctx.beginPath()
    ctx.moveTo(-.13, -.15)
    ctx.lineTo(-.21, tipY)
    ctx.stroke()
    ctx.fillStyle = '#d3e2e4'
    ctx.beginPath()
    ctx.ellipse(-.21, tipY, .135 * antenna, .055 * antenna, -.35, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#69d1e8'
    ctx.beginPath()
    ctx.arc(-.21, tipY - .02, .026, 0, TAU)
    ctx.fill()
  }
  const light = .55 + .35 * Math.sin(time * 1.7)
  ctx.fillStyle = 'rgba(135,226,240,' + light + ')'
  ctx.beginPath()
  ctx.arc(-.82, -.67, .025, 0, TAU)
  ctx.fill()
  ctx.fillStyle = '#dfb66e'
  ctx.beginPath()
  ctx.arc(-.82, .67, .025, 0, TAU)
  ctx.fill()
  ctx.restore()
}

export function shuttleContains(x, y, body, exactOnly = false) {
  if (body.r <= 0) return false
  const dx = x - body.x, dy = y - body.y
  const cosine = Math.cos(body.angle), sine = Math.sin(body.angle)
  const u = (dx * cosine + dy * sine) / body.r
  const v = (-dx * sine + dy * cosine) / body.r
  if (inside(u, v, FUSELAGE) || inside(u, v, UPPER_WING) || inside(u, v, LOWER_WING) || inside(u, v, TAIL_FIN)) return true
  if (u >= -.98 && u <= -.68 && Math.abs(Math.abs(v) - .17) <= .075) return true
  if (body.antenna > 0 && Math.hypot(u + .21, v + .20 + .49 * body.antenna) < .15) return true
  return !exactOnly && Math.hypot(dx, dy) <= Math.max(22, body.r * 1.07)
}
