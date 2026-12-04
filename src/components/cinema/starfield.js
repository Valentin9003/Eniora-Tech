// Distant gas, unresolved stars and nearby points each occupy a different
// depth. Only the tiny visible highlights and touch constellations draw per frame.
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
const constellationLife = 6.5
// Each connected figure grows from its first star. Keeping every point in one
// quadrant lets a tap at a viewport corner unfold inward without moving the tap.
const constellations = [
  {
    points: [[0, 0], [.23, .12], [.48, .04], [.72, .24], [.60, .51], [.84, .68], [1, .47]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    points: [[0, 0], [.18, .27], [.49, .18], [.76, .35], [.54, .59], [.23, .52], [.98, .64], [.79, .84]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [3, 6], [6, 7]],
  },
  {
    points: [[0, 0], [.15, .28], [.43, .34], [.59, .08], [.76, .39], [1, .50], [.81, .73], [.34, .66]],
    edges: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [2, 7]],
  },
  {
    points: [[0, 0], [.21, .07], [.31, .31], [.63, .18], [.74, .50], [1, .58], [.50, .68]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 2]],
  },
  {
    points: [[0, 0], [.17, .19], [.39, .09], [.58, .30], [.83, .26], [1, .49], [.75, .66], [.48, .64], [.31, .41]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 3]],
  },
]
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
  let distant, nebula, near = [], echoes = [], painted = false, constellationSequence = 0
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
    const sequence = constellationSequence++
    const pattern = constellations[sequence % constellations.length]
    const swap = sequence % 2 === 1
    x = clamp(x, 0, width)
    y = clamp(y, 0, height)
    const margin = Math.min(12, width * .04, height * .04)
    const directionX = x <= width / 2 ? 1 : -1
    const directionY = y <= height / 2 ? 1 : -1
    const availableX = (directionX > 0 ? width - x : x) - margin
    const availableY = (directionY > 0 ? height - y : y) - margin
    const extentX = Math.max(...pattern.points.map(p => p[swap ? 1 : 0]))
    const extentY = Math.max(...pattern.points.map(p => p[swap ? 0 : 1]))
    const span = Math.max(.001, Math.min(clamp(layout.field.w * .42, 142, 236), availableX / extentX, availableY / extentY))
    const rand = random(3013 + sequence * 7919 + Math.round(x * 131 + y * 179))
    const nodes = pattern.points.map((p, i) => ({
      // Normalized coordinates preserve the touched point and the complete
      // figure when the phone rotates or its browser toolbar changes height.
      u: (x + directionX * p[swap ? 1 : 0] * span) / width,
      v: (y + directionY * p[swap ? 0 : 1] * span) / height,
      size: i === 0 ? 1.65 : .95 + rand() * .52,
      phase: rand() * TAU,
      warm: i % 3 === 0,
      born: i === 0 ? 0 : Infinity,
    }))
    const edges = pattern.edges.map(([a, b], i) => {
      const start = .12 + i * 1.8 / pattern.edges.length
      nodes[b].born = Math.min(nodes[b].born, start + .28)
      return { a, b, start }
    })
    if (echoes.length >= 3) echoes.shift()
    echoes.push({ nodes, edges, at: frame.time, still, until: performance.now() + 625 })
    return true
  }

  function drawConstellation(ctx, event, t) {
    // Paused scenes paint one complete, quiet figure; their normal interaction
    // repaint clears it using wall time even though the simulation is stopped.
    const age = event.still ? 3 : Math.max(0, t - event.at)
    const remaining = clamp((constellationLife - age) / 1.8)
    const fade = remaining * remaining * (3 - 2 * remaining)
    const packet = Math.max(0, age - 2.2) * 1.65
    ctx.lineCap = 'round'
    for (let i = 0; i < event.edges.length; i++) {
      const e = event.edges[i], a = event.nodes[e.a], b = event.nodes[e.b]
      const progress = clamp((age - e.start) / .35)
      if (!progress) continue
      const ax = a.u * width, ay = a.v * height
      const bx = b.u * width, by = b.v * height
      const endX = ax + (bx - ax) * progress, endY = ay + (by - ay) * progress
      const color = i % 3 === 0 ? '225,211,172' : '142,211,239'
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(endX, endY)
      ctx.strokeStyle = 'rgba(' + color + ',' + .055 * fade + ')'
      ctx.lineWidth = 3.2
      ctx.stroke()
      ctx.strokeStyle = 'rgba(' + color + ',' + .48 * fade + ')'
      ctx.lineWidth = .8
      ctx.stroke()
      // One traveling point traces the connections; the later data packet
      // keeps the assembled figure alive without filling it with moving lines.
      const tracing = progress < 1
      if (!event.still && (tracing || (age > 2.2 && Math.floor(packet) % event.edges.length === i))) {
        const p = tracing ? progress : packet % 1
        const px = ax + (bx - ax) * p, py = ay + (by - ay) * p
        const light = fade * (tracing ? .88 : .7 * Math.sin(Math.PI * p))
        glow(ctx, px, py, 6.2, '167,231,255', light)
        dot(ctx, px, py, .93, '229,247,255', light)
      }
    }
    for (let i = 0; i < event.nodes.length; i++) {
      const node = event.nodes[i]
      const appear = clamp((age - node.born + (i === 0 ? .09 : 0)) / .18)
      if (!appear) continue
      const x = node.u * width, y = node.v * height
      const pulse = .85 + .15 * Math.sin(age * 2.5 + node.phase)
      const alpha = appear * fade
      const color = node.warm ? '250,226,176' : '181,228,255'
      glow(ctx, x, y, (i === 0 ? 10 : 7) * appear, color, .69 * alpha * pulse)
      dot(ctx, x, y, node.size * (.72 + .28 * appear), color, alpha * pulse)
      dot(ctx, x, y, node.size * .4, '249,252,255', alpha)
    }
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
    echoes = echoes.filter(e => e.still ? performance.now() < e.until : t - e.at < constellationLife)
    const detail = frame.detail ?? 1
    const limit = Math.max(18, Math.ceil(near.length * (.65 + .35 * detail)))
    for (let i = 0; i < limit; i++) {
      const s = near[i]
      const x = mod(s.u * (width + 16) + t * s.depth * 1.85 + cameraX * s.depth * 12, width + 16) - 8
      const y = mod(s.v * (height + 16) - t * s.depth * .65 + cameraY * s.depth * 8, height + 16) - 8
      const shine = .58 + .38 * (.5 + .5 * Math.sin(t * s.frequency + s.phase))
      if (s.size > .98) glow(ctx, x, y, 6.6 * s.size, s.color, .33 * shine)
      dot(ctx, x, y, s.size, s.color, shine)
    }
    for (const event of echoes) drawConstellation(ctx, event, t)
    ctx.restore()
  }

  return { resize, draw, strike, destroy() { distant = nebula = null; near = []; echoes = [] } }
}
