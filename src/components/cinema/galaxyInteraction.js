const TAU = Math.PI * 2
const LIFE = 7.8
const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value))
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t) }
const cool = '157,219,248'
const warm = '244,216,160'

function random(seed) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
}

function dot(ctx, x, y, radius, color, alpha) {
  ctx.fillStyle = 'rgba(' + color + ',' + alpha + ')'
  ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill()
}

function glow(ctx, x, y, radius, color, alpha) {
  if (radius <= 0 || alpha <= 0) return
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, 'rgba(' + color + ',' + alpha + ')')
  light.addColorStop(.2, 'rgba(' + color + ',' + alpha * .32 + ')')
  light.addColorStop(1, 'rgba(' + color + ',0)')
  ctx.fillStyle = light; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

// Geometry is generated once per touch. All eight families have a different
// topology; the random rotation/tilt adds variation without changing the idle sky.
function makeFigure(kind, rand) {
  const paths = [], stars = [], dust = [], cores = []
  const point = (x, y) => ({ x, y })
  function star(p, born = 0, size = 1, gold = false) {
    stars.push({ ...p, born, size, gold, phase: rand() * TAU })
  }
  function path(points, start, duration, gold = false, strength = 1) {
    paths.push({ points, start, duration, gold, strength })
  }
  function spiral(cx, cy, radius, arms, turns, tilt, start = .25, barred = false) {
    cores.push({ x: cx, y: cy, size: radius, born: start })
    const phase = rand() * TAU
    for (let arm = 0; arm < arms; arm++) {
      const points = []
      const offset = phase + arm * TAU / arms
      for (let j = 0; j <= 34; j++) {
        const t = j / 34
        const r = radius * (.055 + .92 * t)
        const theta = offset + turns * TAU * Math.pow(t, .84)
        const bar = barred ? radius * .22 * (1 - smooth(t / .25)) : 0
        const p = point(cx + Math.cos(theta) * r + Math.cos(offset) * bar,
          cy + (Math.sin(theta) * r + Math.sin(offset) * bar) * tilt)
        points.push(p)
        if (j > 0 && j % 6 === 0) star(p, start + t * 2.45, .72 + .52 * t, (arm + j) % 3 === 0)
      }
      path(points, start + arm * .1, 2.45, arm % 3 === 0, .86)
      // Discrete stars trace the arms, with only a narrow amount of scatter.
      for (let j = 0; j < Math.round(68 / arms); j++) {
        const t = .08 + rand() * .91, r = radius * (.055 + .92 * t)
        const theta = offset + turns * TAU * Math.pow(t, .84)
        const spread = radius * (.025 + .04 * t)
        dust.push({ x: cx + Math.cos(theta) * r + (rand() - .5) * spread,
          y: cy + Math.sin(theta) * r * tilt + (rand() - .5) * spread,
          born: start + t * 2.2, size: .28 + rand() * .46, phase: rand() * TAU, gold: arm % 3 === 0 })
      }
    }
    if (barred) {
      const a = point(cx - Math.cos(phase) * radius * .29, cy - Math.sin(phase) * radius * .29 * tilt)
      const b = point(cx + Math.cos(phase) * radius * .29, cy + Math.sin(phase) * radius * .29 * tilt)
      path([a, point(cx, cy), b], .16, .6, true, 1.15)
    }
  }
  function ring(cx, cy, rx, ry, angle, start, duration, gold = false) {
    const points = []
    for (let i = 0; i <= 56; i++) {
      const t = i * TAU / 56, x = Math.cos(t) * rx, y = Math.sin(t) * ry
      points.push(point(cx + x * Math.cos(angle) - y * Math.sin(angle), cy + x * Math.sin(angle) + y * Math.cos(angle)))
    }
    path(points, start, duration, gold, .7)
    for (let i = 0; i < 56; i += 7) star(points[i], start + i / 56 * duration, .9, gold)
    return points
  }
  function graph(points, edges) {
    const born = points.map(() => Infinity); born[0] = .15
    edges.forEach(([a, b], i) => {
      const start = .2 + i * 2.25 / edges.length
      born[a] = Math.min(born[a], start); born[b] = Math.min(born[b], start + .29)
      path([point(...points[a]), point(...points[b])], start, .4, i % 4 === 0)
    })
    points.forEach((p, i) => star(point(...p), born[i], i % 4 === 0 ? 1.4 : 1, i % 3 === 0))
  }

  if (kind === 0) spiral(0, 0, 1, 4, .72 + rand() * .1, .77 + rand() * .12)
  if (kind === 1) spiral(0, 0, 1, 2, .89, .78, .25, true)
  if (kind === 2) {
    spiral(0, 0, 1, 3, 1.02, .38 + rand() * .08)
    ring(0, 0, .73, .24, 0, 1.3, 1.7, true)
  }
  if (kind === 3) {
    cores.push({ x: 0, y: 0, size: .75, born: .2 })
    const outer = ring(0, 0, .97, .68, -.2, .35, 2.4)
    const inner = ring(0, 0, .57, .39, -.2, .6, 2.1, true)
    for (let i = 0; i < 56; i += 7) path([inner[i], outer[(i + 3) % 56]], 1.2 + i / 56, .65, i % 2 === 0, .65)
    for (let i = 0; i < 64; i++) {
      const a = rand() * TAU, r = .69 + rand() * .27
      dust.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * .68, born: .4 + i / 64 * 2.1,
        size: .3 + rand() * .42, phase: rand() * TAU, gold: i % 3 === 0 })
    }
  }
  if (kind === 4) {
    spiral(-.46, -.23, .62, 2, .65, .78, .3)
    spiral(.52, .26, .4, 2, .8, .83, .8)
    path([point(-.46, -.23), point(-.18, -.4), point(.13, -.28), point(.52, .26)], .65, 1.65, true, .65)
  }
  if (kind === 5) graph(
    [[-.88,-.18],[-.64,-.42],[-.38,-.16],[-.17,-.55],[.14,-.38],[.35,-.73],[.55,-.26],[.94,-.12],[.65,.18],[.78,.5],[.38,.67],[.13,.37],[-.18,.72],[-.43,.4],[-.78,.56],[-.52,.05],[0,0],[.35,.04]],
    [[0,1],[1,2],[2,3],[3,4],[4,5],[4,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[13,15],[15,2],[2,16],[16,4],[16,11],[16,17],[17,8],[17,6]])
  if (kind === 6) graph(
    [[-.05,-.8],[.13,-.45],[-.12,-.16],[-.4,-.33],[-.76,-.66],[-.9,-.15],[-.55,.14],[-.19,.25],[-.52,.59],[-.2,.86],[.1,.52],[.39,.67],[.71,.38],[.4,.15],[.77,-.05],[.91,-.44],[.49,-.38],[.22,-.1],[.08,.12]],
    [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,1],[2,18],[18,7],[18,13],[18,17],[3,6],[13,16]])
  if (kind === 7) {
    const left = [], right = []
    for (let i = 0; i <= 36; i++) {
      const t = i / 36, a = t * TAU * 1.35
      left.push(point(-.9 + t * 1.8, Math.sin(a) * .38 - .09))
      right.push(point(-.9 + t * 1.8, -Math.sin(a) * .38 + .09))
    }
    path(left, .2, 2.6, false); path(right, .55, 2.6, true)
    for (let i = 0; i <= 36; i += 4) {
      const born = .35 + i / 36 * 2.5
      path([left[i], right[i]], born, .45, i % 8 === 0, .6)
      star(left[i], born, .94, false); star(right[i], born + .15, .94, true)
    }
  }
  // A circular envelope includes every star and curve, allowing slow rotation
  // without clipping at corners or after a normalized viewport resize.
  const points = [...paths.flatMap(p => p.points), ...stars, ...dust, ...cores]
  const extent = Math.max(1, ...points.map(p => Math.hypot(p.x, p.y)))
  for (const p of new Set(points)) { p.x /= extent; p.y /= extent }
  return { paths, stars, dust, cores }
}

export function createGalaxyInteraction() {
  let width = 1, height = 1, events = [], bag = [], previous = -1
  function nextKind() {
    if (!bag.length) {
      bag = Array.from({ length: 8 }, (_, i) => i)
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]
      }
      if (bag[bag.length - 1] === previous) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]
    }
    previous = bag.pop()
    return previous
  }
  function strike(x, y, frame, layout, still = false) {
    x = clamp(x, 0, width); y = clamp(y, 0, height)
    const rand = random(Math.floor(Math.random() * 4294967296))
    const kind = nextKind(), geometry = makeFigure(kind, rand)
    const margin = Math.min(12, width * .04, height * .04)
    const radius = Math.max(.001, Math.min(clamp(layout.field.w * .29, 94, 157), (width - margin * 2) / 2, (height - margin * 2) / 2))
    const cx = clamp(x, radius + margin, width - radius - margin)
    const cy = clamp(y, radius + margin, height - radius - margin)
    if (events.length >= 3) events.shift()
    events.push({ ...geometry, at: frame.time, still, until: performance.now() + 625,
      anchor: { u: x / width, v: y / height }, center: { u: cx / width, v: cy / height },
      sx: radius / width, sy: radius / height, angle: rand() * TAU, turn: (rand() > .5 ? 1 : -1) * (.022 + rand() * .013) })
    return true
  }
  function drawFigure(ctx, event, time, detail) {
    const age = event.still ? 4 : Math.max(0, time - event.at)
    const fade = smooth((LIFE - age) / 2.1)
    const angle = event.angle + Math.max(0, age - .7) * event.turn
    const cosine = Math.cos(angle), sine = Math.sin(angle)
    const cx = event.center.u * width, cy = event.center.v * height
    const sx = event.sx * width, sy = event.sy * height
    const position = p => ({ x: cx + sx * (p.x * cosine - p.y * sine), y: cy + sy * (p.x * sine + p.y * cosine) })
    const anchorX = event.anchor.u * width, anchorY = event.anchor.v * height
    const anchorFade = fade * (.62 + .38 * (1 - smooth((age - 1) / 1.25)))
    // At an edge, a short-lived light thread links the exact touch to the figure
    // unfolding safely inside the screen. It is gone before the full reveal.
    if (anchorFade > 0) {
      glow(ctx, anchorX, anchorY, 8, warm, anchorFade * .7)
      dot(ctx, anchorX, anchorY, 1.45, '252,237,204', anchorFade)
      if (age < 2.25 && Math.hypot(cx - anchorX, cy - anchorY) > 8) {
        const p = smooth(age / .65)
        ctx.beginPath(); ctx.moveTo(anchorX, anchorY)
        ctx.lineTo(anchorX + (cx - anchorX) * p, anchorY + (cy - anchorY) * p)
        ctx.lineWidth = .65; ctx.strokeStyle = 'rgba(' + warm + ',' + fade * (1 - smooth((age - 1) / 1.25)) * .35 + ')'; ctx.stroke()
      }
    }
    for (const core of event.cores) {
      const p = position(core), alpha = smooth((age - core.born) / .7) * fade
      glow(ctx, p.x, p.y, 13 * core.size + 3, warm, alpha * .58)
      dot(ctx, p.x, p.y, 1.2 + core.size * .75, '251,239,213', alpha * .94)
    }
    ctx.lineCap = 'round'
    const packet = Math.max(0, age - 3.25) * .48
    for (let index = 0; index < event.paths.length; index++) {
      const path = event.paths[index], progress = clamp((age - path.start) / path.duration)
      if (!progress) continue
      const end = progress * (path.points.length - 1), last = Math.floor(end)
      let head = position(path.points[0])
      ctx.beginPath(); ctx.moveTo(head.x, head.y)
      for (let i = 1; i <= last; i++) { head = position(path.points[i]); ctx.lineTo(head.x, head.y) }
      if (last < path.points.length - 1) {
        const a = path.points[last], b = path.points[last + 1], fraction = end - last
        head = position({ x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction })
        ctx.lineTo(head.x, head.y)
      }
      const color = path.gold ? warm : cool
      ctx.strokeStyle = 'rgba(' + color + ',' + .05 * fade * path.strength + ')'; ctx.lineWidth = 3; ctx.stroke()
      ctx.strokeStyle = 'rgba(' + color + ',' + .58 * fade * path.strength + ')'; ctx.lineWidth = .72; ctx.stroke()
      if (!event.still && progress < 1) {
        glow(ctx, head.x, head.y, 5.2, color, .68 * fade)
        dot(ctx, head.x, head.y, .85, '233,247,255', .9 * fade)
      } else if (!event.still && age > 3.25 && index === Math.floor(packet) % event.paths.length) {
        const travel = (packet % 1) * (path.points.length - 1), i = Math.floor(travel)
        const a = path.points[i], b = path.points[Math.min(i + 1, path.points.length - 1)], f = travel - i
        const p = position({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f })
        glow(ctx, p.x, p.y, 5, color, fade * .65 * Math.sin(Math.PI * (packet % 1)))
      }
    }
    const dustCount = Math.ceil(event.dust.length * (.65 + .35 * detail))
    for (let i = 0; i < dustCount; i++) {
      const particle = event.dust[i], appear = smooth((age - particle.born) / .45)
      if (!appear) continue
      const p = position(particle), alpha = appear * fade * (.48 + .22 * Math.sin(age * 1.9 + particle.phase))
      dot(ctx, p.x, p.y, particle.size, particle.gold ? warm : cool, alpha)
    }
    for (const star of event.stars) {
      const appear = smooth((age - star.born) / .27)
      if (!appear) continue
      const p = position(star), alpha = appear * fade * (.85 + .15 * Math.sin(age * 2.2 + star.phase))
      const color = star.gold ? warm : cool
      glow(ctx, p.x, p.y, 4.7 + star.size, color, alpha * .45)
      dot(ctx, p.x, p.y, star.size, color, alpha)
      dot(ctx, p.x, p.y, star.size * .37, '247,251,255', alpha)
    }
  }
  function draw(ctx, frame) {
    events = events.filter(event => event.still ? performance.now() < event.until : frame.time - event.at < LIFE)
    for (const event of events) drawFigure(ctx, event, frame.time, clamp(frame.detail ?? 1))
  }
  return { strike, draw, resize(w, h) { width = w; height = h }, destroy() { events = []; bag = []; previous = -1 } }
}
