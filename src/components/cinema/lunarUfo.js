const TAU = Math.PI * 2

// The lunar craft is a separate silhouette from the roaming delta-wing shuttle.
// All geometry fits inside its radius, so the flight planner can use that same
// envelope on a narrow phone viewport. The soft lift light is deliberately small.
export function drawLunarUfo(ctx, body, time, { lift = 1, bank = 0 } = {}) {
  if (body.r <= 0) return
  ctx.save()
  ctx.translate(body.x, body.y)
  ctx.rotate(bank)
  ctx.scale(body.r, body.r)

  const power = (.4 + lift * .6) * (.93 + .07 * Math.sin(time * 1.7))
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(0, .34)
  ctx.scale(1, .46)
  const field = ctx.createRadialGradient(0, 0, .02, 0, 0, .87)
  field.addColorStop(0, 'rgba(191,252,248,' + power * .46 + ')')
  field.addColorStop(.28, 'rgba(91,221,238,' + power * .26 + ')')
  field.addColorStop(.6, 'rgba(65,171,214,' + power * .07 + ')')
  field.addColorStop(1, 'rgba(39,112,172,0)')
  ctx.fillStyle = field
  ctx.fillRect(-.87, -.87, 1.74, 1.74)
  ctx.restore()

  // A shaded lower lens gives the saucer volume even at a 21 px diameter.
  const lower = ctx.createLinearGradient(0, .03, 0, .42)
  lower.addColorStop(0, '#9badb4')
  lower.addColorStop(.28, '#506674')
  lower.addColorStop(.7, '#1a2934')
  lower.addColorStop(1, '#080f18')
  ctx.fillStyle = lower
  ctx.beginPath()
  ctx.moveTo(-.99, .03)
  ctx.quadraticCurveTo(-.72, .43, 0, .40)
  ctx.quadraticCurveTo(.72, .43, .99, .03)
  ctx.quadraticCurveTo(0, -.05, -.99, .03)
  ctx.fill()

  const metal = ctx.createLinearGradient(-.36, -.34, .18, .24)
  metal.addColorStop(0, '#e1e9e3')
  metal.addColorStop(.2, '#c2d0d5')
  metal.addColorStop(.41, '#8298a7')
  metal.addColorStop(.63, '#d6e0de')
  metal.addColorStop(.82, '#657d8a')
  metal.addColorStop(1, '#293e4d')
  ctx.fillStyle = metal
  ctx.beginPath()
  ctx.moveTo(-1, .02)
  ctx.quadraticCurveTo(-.65, -.31, 0, -.31)
  ctx.quadraticCurveTo(.65, -.31, 1, .02)
  ctx.quadraticCurveTo(.68, .25, 0, .23)
  ctx.quadraticCurveTo(-.68, .25, -1, .02)
  ctx.fill()

  // Fine concentric machining and radial seams sit on the metal, not in space.
  ctx.lineWidth = .026
  ctx.strokeStyle = 'rgba(22,45,59,.55)'
  ctx.beginPath()
  ctx.ellipse(0, -.015, .77, .185, 0, Math.PI * .07, Math.PI * .93)
  ctx.stroke()
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(side * .38, -.12)
    ctx.lineTo(side * .82, .045)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(235,244,237,.72)'
  ctx.lineWidth = .035
  ctx.beginPath()
  ctx.ellipse(0, .02, .97, .175, 0, Math.PI, TAU)
  ctx.stroke()

  // A dark glass observation dome, with a metal collar and off-centre reflection.
  ctx.fillStyle = '#b7c8cb'
  ctx.beginPath()
  ctx.ellipse(0, -.175, .43, .105, 0, 0, TAU)
  ctx.fill()
  const glass = ctx.createLinearGradient(-.24, -.64, .22, -.17)
  glass.addColorStop(0, '#7f9eaa')
  glass.addColorStop(.2, '#365362')
  glass.addColorStop(.52, '#122a38')
  glass.addColorStop(1, '#040d18')
  ctx.fillStyle = glass
  ctx.beginPath()
  ctx.moveTo(-.38, -.19)
  ctx.bezierCurveTo(-.37, -.77, .33, -.77, .38, -.19)
  ctx.quadraticCurveTo(0, -.06, -.38, -.19)
  ctx.fill()
  ctx.strokeStyle = 'rgba(207,239,243,.73)'
  ctx.lineWidth = .032
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-.27, -.33)
  ctx.quadraticCurveTo(-.28, -.52, -.08, -.57)
  ctx.stroke()

  // Small cyan and warm-gold windows circulate around the rim. Their changing
  // front/back intensity conveys rotation without spinning the entire craft.
  ctx.globalCompositeOperation = 'lighter'
  for (let index = 0; index < 12; index++) {
    const angle = index * TAU / 12 + time * .53
    const brightness = .48 + .42 * (Math.sin(angle) * .5 + .5)
    ctx.strokeStyle = index % 4 === 0
      ? 'rgba(255,218,148,' + brightness + ')'
      : 'rgba(135,237,247,' + brightness + ')'
    ctx.lineWidth = .046
    ctx.beginPath()
    ctx.ellipse(0, .045, .94, .158, 0, angle - .055, angle + .055)
    ctx.stroke()
  }

  // A recessed antigravity emitter replaces rocket engines and their exhaust.
  ctx.strokeStyle = 'rgba(139,241,247,' + power * .82 + ')'
  ctx.lineWidth = .037
  ctx.beginPath()
  ctx.ellipse(0, .315, .34, .055, 0, 0, Math.PI)
  ctx.stroke()
  ctx.fillStyle = 'rgba(204,255,248,' + power * .58 + ')'
  ctx.beginPath()
  ctx.ellipse(0, .326, .18, .028, 0, 0, TAU)
  ctx.fill()
  ctx.restore()
}
