// Distant gas, unresolved stars and nearby points each occupy a different
// depth. Only the tiny visible highlights and touch echoes are drawn per frame.
const TAU = Math.PI * 2
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const mod = (v, n) => (v % n + n) % n

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function surface(canvas, w, h) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h)
  if (!canvas.ownerDocument) return new canvas.constructor(w, h)
  const tile = canvas.ownerDocument.createElement('canvas')
  tile.width = w
  tile.height = h
  return tile
}

const palette = ['203,216,240', '255,227,184', '214,232,251', '245,248,254', '165,207,241']
const lattice = new Float32Array(128 * 128)
const noiseSeed = random(937902)
for (let i = 0; i < lattice.length; i++) lattice[i] = noiseSeed()

function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y)
  let dx = x - ix, dy = y - iy
  dx *= dx * (3 - 2 * dx)
  dy *= dy * (3 - 2 * dy)
  const row = (iy & 127) << 7, next = ((iy + 1) & 127) << 7
  const a = ix & 127, b = (ix + 1) & 127
  const top = lattice[row + a] * (1 - dx) + lattice[row + b] * dx
  return top + (lattice[next + a] * (1 - dx) + lattice[next + b] * dx - top) * dy
}

function clouds(x, y) {
  return .55 * noise(x, y) + .27 * noise(2.01 * x - 6, 2.01 * y + 33)
    + .125 * noise(4.18 * x + 3, 4.18 * y - 13) + .055 * noise(8.43 * x, 8.43 * y + 49)
}

function spine(x) {
  return .51 - .62 * (x - .5) + .039 * Math.sin(x * 9.4 + .3) + .015 * Math.sin(x * 22)
}

function makeNebula(canvas) {
  // Gas is deliberately band-limited. Every sharp star is added separately in
  // display pixels so increasing the backing scale actually resolves more detail.
  const w = 448, h = 250
  const tex = surface(canvas, w, h), c = tex.getContext('2d')
  const image = c.createImageData(w, h)
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = (i + .5) / w, v = (j + .5) / h
      const wobble = (clouds(u * 7.1 + 3, v * 6.2 + 8) - .5) * .17
      const distance = v - spine(u) + wobble
      const dx = (u - .53) / .32
      const envelope = Math.exp(-dx * dx * .59 - distance * distance * 24)
        * clamp(Math.min(u, 1 - u, v, 1 - v) * 12)
      const turbulent = clouds(u * 9 + wobble * 9 + 62, v * 13 + wobble * 9 + 13)
      const detail = noise(u * 91, v * 81 + turbulent * 3.5)
      const lane = Math.exp(-Math.pow((distance - .026 * Math.sin(u * 16 + .7)) / .035, 2))
      const branch = Math.exp(-Math.pow((distance + .050 + .035 * Math.sin(12 * u - .5)) / .016, 2))
      const glint = Math.exp(-distance * distance * 95) * (turbulent * turbulent * 2.0 + .09)
        * (1 - .76 * lane) * (1 - .43 * branch)
      const cold = clamp(.74 - u * .74 + .41 * Math.sin(u * 10 + 1.3) - .2 * distance)
      const bloom = (5 + 70 * glint + 11 * turbulent * turbulent + 6 * glint * detail) * envelope
      const k = 4 * (j * w + i)
      image.data[k] = bloom * (1.12 - .56 * cold)
      image.data[k + 1] = bloom * (.83 + .026 * cold)
      image.data[k + 2] = bloom * (.61 + .57 * cold)
      image.data[k + 3] = 255
    }
  }
  c.putImageData(image, 0, 0)
  return tex
}

function dot(c, x, y, r, color, alpha) {
  c.fillStyle = 'rgba(' + color + ',' + alpha + ')'
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

function glow(c, x, y, r, color, alpha) {
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, 'rgba(' + color + ',' + alpha + ')')
  light.addColorStop(.17, 'rgba(' + color + ',' + alpha * .42 + ')')
  light.addColorStop(.46, 'rgba(' + color + ',' + alpha * .095 + ')')
  light.addColorStop(1, 'rgba(' + color + ',0)')
  c.fillStyle = light
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

function skyCoordinates(frame, field, w, h) {
  const x = field.x + field.w * .5 + (frame.yaw || 0) * 3
  const y = field.y + field.h * .48 + (frame.pitch || 0) * 3
  const width = Math.max(w * .79, field.w * 1.78)
  const height = Math.max(Math.min(h, w * 1.15) * .66, field.h * 1.67)
  return { x: x - width * .5, y: y - height * .5, w: width, h: height }
}

export function createStarfield(canvas) {
  let width = 1, height = 1, density = 1
  let distant, nebula, near = [], echoes = [], painted = false
  const pad = 22

  function resize(w, h, dpr = 1) {
    if (w === width && h === height && density === dpr && distant) return
    width = w
    height = h
    density = dpr
    nebula ||= makeNebula(canvas)
    const tw = w + 2 * pad, th = h + 2 * pad
    const scale = Math.min(dpr, Math.sqrt(4200000 / (tw * th)))
    distant = surface(canvas, Math.ceil(tw * scale), Math.ceil(th * scale))
    painted = false
  }

  function paintSky(frame, field) {
    // The gas and thousands of distant stars share one opaque surface. A slow
    // camera drift reveals its overscan; nearby stars move independently. A
    // full-resolution phone thus composites a single image per animation frame.
    const c = distant.getContext('2d', { alpha: false })
    const tw = width + 2 * pad, th = height + 2 * pad
    c.setTransform(distant.width / tw, 0, 0, distant.height / th, pad * distant.width / tw, pad * distant.height / th)
    c.fillStyle = '#05080e'
    c.fillRect(-pad, -pad, tw, th)
    const band = skyCoordinates(frame, field, width, height)
    c.globalCompositeOperation = 'lighter'
    c.drawImage(nebula, band.x, band.y, band.w, band.h)
    const rand = random(10191)
    const count = Math.round(clamp(tw * th / 580, 440, 2410))
    for (let i = 0; i < count; i++) {
      const x = rand() * tw - pad, y = rand() * th - pad, lum = rand() ** 2.7
      dot(c, x, y, .24 + .61 * lum, palette[i % 5], .29 + .61 * lum)
    }
    const grains = Math.round(clamp(band.w * band.h / 240, 790, 6700))
    for (let i = 0; i < grains; i++) {
      const u = (rand() + rand()) * .5
      const normal = Math.sqrt(-2 * Math.log(Math.max(.00001, rand()))) * Math.cos(TAU * rand())
      const v = spine(u) + normal * (.036 + .087 * rand())
        + .027 * Math.sin(30 * u + normal) + (noise(u * 39 + normal, (i % 91) * .017) - .5) * .044
      const intensity = rand() ** 3.8
      const alpha = (.22 + .76 * intensity) * clamp(Math.min(u, 1 - u) * 6)
      const x = band.x + u * band.w, y = band.y + v * band.h
      dot(c, x, y, .20 + intensity * .79, palette[i % 5], alpha)
      if (intensity > .969) {
        glow(c, x, y, 5.5, palette[i % 5], .45)
        dot(c, x, y, .59, '249,247,235', .91)
      }
    }
    near = Array.from({ length: Math.round(clamp(width * height / 10000, 39, 130)) }, (_, i) => ({
      u: rand(), v: rand(), depth: .31 + rand() * .85, size: .44 + 1.00 * rand() ** 3,
      phase: rand() * TAU, frequency: .29 + rand() * .42, color: palette[i % palette.length],
    }))
    c.globalCompositeOperation = 'source-over'
    painted = true
  }

  function strike(x, y, frame, layout, still = false) {
    const focus = Math.max(37, Math.min(86, layout.field.w * .19))
    const rand = random(3013 + Math.round(x * 131 + y * 179))
    const sparks = Array.from({ length: 16 }, () => {
      const angle = rand() * TAU, radius = focus * (.12 + .95 * rand())
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, r: radius, size: .55 + rand() }
    })
    if (echoes.length >= 3) echoes.shift()
    echoes.push({ x, y, at: frame.time, focus, sparks, still, until: performance.now() + 560 })
    return true
  }

  function draw(ctx, frame, layout) {
    if (!distant) return
    const t = frame.time, cameraX = frame.yaw || 0, cameraY = frame.pitch || 0, field = layout.field
    if (!painted) paintSky(frame, field)
    ctx.save()
    const dx = Math.sin(t * .027) * 3.7 + cameraX * 3.3 + (frame.scroll || 0) * 3
    const dy = Math.sin(t * .032) * 2.6 + cameraY * 3 - (frame.scroll || 0) * 6
    // Align the cached deep field to the nearest device pixel. Fine speckles
    // then retain exactly the same point spread as the foreground moves.
    const scaleX = distant.width / (width + 2 * pad), scaleY = distant.height / (height + 2 * pad)
    const sx = Math.round((pad - dx) * scaleX), sy = Math.round((pad - dy) * scaleY)
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    if (Math.abs(width * scaleX - canvas.width) < 1 && Math.abs(height * scaleY - canvas.height) < 1) {
      ctx.drawImage(distant, -sx, -sy)
    } else {
      ctx.drawImage(distant, sx, sy, width * scaleX, height * scaleY, 0, 0, canvas.width, canvas.height)
    }
    ctx.restore()
    ctx.globalCompositeOperation = 'lighter'
    echoes = echoes.filter(e => e.still ? performance.now() < e.until : t - e.at < 1.7)
    const detail = frame.detail ?? 1
    const limit = Math.max(18, Math.ceil(near.length * (.65 + .35 * detail)))
    for (let i = 0; i < limit; i++) {
      const s = near[i]
      const x = mod(s.u * (width + 16) + t * s.depth * 1.85 + cameraX * s.depth * 12, width + 16) - 8
      const y = mod(s.v * (height + 16) - t * s.depth * .65 + cameraY * s.depth * 8, height + 16) - 8
      const shine = .58 + .38 * (.5 + .5 * Math.sin(t * s.frequency + s.phase))
      if (s.size > .98) glow(ctx, x, y, 6.6 * s.size, s.color, .33 * shine)
      dot(ctx, x, y, s.size, s.color, shine)
      for (const event of echoes) {
        const distance = Math.hypot(x - event.x, y - event.y)
        if (distance > event.focus * 1.14) continue
        const age = event.still ? .45 : t - event.at
        const wave = age - distance / (event.focus * 1.15)
        if (wave < 0 || wave > .58) continue
        const response = Math.exp(-wave * 5) * (1 - distance / (event.focus * 1.4))
        glow(ctx, x, y, 4 + response * 11, s.color, response)
        dot(ctx, x, y, s.size + response * .96, '240,250,255', .82 * response)
      }
    }
    for (const event of echoes) {
      const age = event.still ? .45 : Math.max(.03, t - event.at)
      const ring = Math.min(1, age / 1.18) * event.focus
      const fade = clamp(1 - Math.max(0, age - .96) / .74)
      if (age < .96) glow(ctx, event.x, event.y, 9 + 12 * age, '191,225,255', .90 * (1 - age))
      for (const s of event.sparks) {
        const reached = ring >= s.r * .81
        if (!reached) continue
        const fire = clamp(1 - Math.abs(s.r - ring) / (event.focus * .39)) * fade
        const x = event.x + s.x * (1 + age * .026), y = event.y + s.y * (1 + age * .026)
        glow(ctx, x, y, 5.5 + 3.5 * fire, '134,211,255', fire * .55)
        dot(ctx, x, y, s.size * (.56 + fire), '224,245,255', (.18 + .78 * fire) * fade)
      }
    }
    ctx.restore()
  }

  return { resize, draw, strike, destroy() { distant = nebula = null; near = []; echoes = [] } }
}
