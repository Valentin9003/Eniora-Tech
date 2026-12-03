import { createSignalMesh, signalCamera } from './signalGeometry.js'

// A small depth-buffered material renderer for browsers without WebGL. The
// same three-dimensional ribbon is drawn on a 2D canvas. Hidden folds are
// resolved per pixel, including when the contacts bend through another fold.
const TAU = 2 * Math.PI
const STRIDE = 8
const X = 0, Y = 1, Z = 2, U = 3, STEEL = 4, METAL = 5, SIGNAL = 6, FRESNEL = 7
const LUT_SIZE = 1024
const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x))
const gaussian = value => Math.exp(-value * value)
const wrapDistance = (a, b) => Math.abs((a - b + 1.5) % 1 - .5)

function makeFoil() {
  // The widths of the ridges vary in bundles. Pre-filter the embossed material
  // for edge-on folds, so movement does not turn the fine wires into moiré.
  const core = new Float32Array(LUT_SIZE)
  const grain = new Float32Array(LUT_SIZE)
  const mipmaps = []
  for (let i = 0; i < LUT_SIZE; i++) {
    const u = (i + .5) / LUT_SIZE
    let ridge = 0
    for (let wire = 0; wire < 35; wire++) {
      const pos = (wire + .55 + .17 * Math.sin(wire * 1.83)) / 35
      const bundle = .33 + .67 * (.5 + .5 * Math.cos(wire * .59 - .38)) ** .72
      const thickness = wire % 7 === 0 ? .0055 : .0025 + .0018 * Math.sin(wire * 5.71) ** 2
      ridge = Math.max(ridge, bundle * gaussian((u - pos) / thickness))
    }
    const lip = gaussian(Math.min(u, 1 - u) / .006)
    core[i] = Math.max(lip, ridge)
    grain[i] = .85 + .15 * (.5 + .5 * Math.sin(u * 471))
  }
  for (const halfWidth of [1, 2, 4, 8, 16, 32, 64, 128]) {
    const level = new Float32Array(LUT_SIZE)
    for (let i = 0; i < LUT_SIZE; i++) {
      let value = 0
      for (let j = -halfWidth; j <= halfWidth; j++) value += core[clamp(i + j, 0, LUT_SIZE - 1)]
      level[i] = value / (2 * halfWidth + 1)
    }
    mipmaps.push(level)
  }
  return { mipmaps, grain }
}

function rotationMatrix([rx, ry, rz]) {
  const ax = Math.sin(rx), bx = Math.cos(rx)
  const ay = Math.sin(ry), by = Math.cos(ry)
  const az = Math.sin(rz), bz = Math.cos(rz)
  return [
    bz * by - az * ax * ay, -az * bx, bz * ay + az * ax * by,
    az * by + bz * ax * ay, bz * bx, az * ay - bz * ax * by,
    -bx * ay, ax, bx * by,
  ]
}

function studioBackground(context, width, height) {
  // A very low grazing light separates the dark back of the material from
  // the screen. It has no literal scene elements and no repeating texture.
  const image = context.createImageData(width, height)
  const bytes = image.data
  for (let y = 0, k = 0; y < height; y++) {
    const row = (y + .5) / height
    for (let x = 0; x < width; x++, k += 4) {
      const col = (x + .5) / width
      const pool = Math.max(0, 1 - (col - .72) ** 2 * 2.5 - (row - .51) ** 2 * 2.1) ** 2
      // Deterministic fine dithering prevents long 8-bit gradient bands.
      const hash = Math.imul((x * 173 + y * 973) ^ 75259, 1103515245) >>> 0
      const d = (hash & 255) / 255
      bytes[k] = 4 + pool * 7 + d
      bytes[k + 1] = 5 + pool * 5 + d
      bytes[k + 2] = 7 + pool * 4 + d
      bytes[k + 3] = 255
    }
  }
  return image
}

export function createSpace2D(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return null
  const segments = 176, lanes = 10, row = lanes + 1
  const { vertices, indices } = createSignalMesh(segments, lanes)
  const projection = new Float32Array(vertices.length / 11 * STRIDE)
  const { mipmaps, grain } = makeFoil()
  const gradientsX = new Float64Array(STRIDE)
  const gradientsY = new Float64Array(STRIDE)
  let width = 0, height = 0, cssWidth = 1, cssHeight = 1
  let target = null, background = null, zBuffer = null

  function resize(w, h, dpr = 1) {
    cssWidth = Math.max(1, w)
    cssHeight = Math.max(1, h)
    const ratio = Math.min(dpr, 1.55, 1450 / w, Math.sqrt(1250000 / (w * h)))
    width = Math.max(1, Math.round(w * ratio))
    height = Math.max(1, Math.round(h * ratio))
    canvas.width = width
    canvas.height = height
    target = ctx.createImageData(width, height)
    background = studioBackground(ctx, width, height)
    zBuffer = new Float32Array(width * height)
  }

  function draw(frame) {
    if (!target) return
    const camera = signalCamera(frame, cssWidth, cssHeight)
    const matrix = rotationMatrix(camera.rotate)
    const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = matrix
    const [cx, cy] = camera.center
    const baseScale = camera.scale * Math.min(width, height)
    const depth = camera.perspective
    const time = frame.time
    const contacts = []
    for (const contact of (frame.contacts || []).slice(-5)) {
      if (contact.strength <= 0 || contact.age < 0) continue
      const tx = contact.x * width, ty = contact.y * height
      let best = Infinity, anchor = 0
      // Locate the nearest visible strand in screen space. Front folds win
      // ties so impulses feel attached to the material under the fingertip.
      for (let i = 0; i < segments; i += 2) {
        const k = (i * row + (lanes >> 1)) * 11
        const a = vertices[k], b = vertices[k + 1], c = vertices[k + 2]
        const z = m6 * a + m7 * b + m8 * c
        const f = baseScale * depth / (depth - z)
        const sx = cx * width + (m0 * a + m1 * b + m2 * c) * f
        const sy = cy * height - (m3 * a + m4 * b + m5 * c) * f
        const distance = (tx - sx) ** 2 + (ty - sy) ** 2 - z * baseScale * .9
        if (distance < best) { best = distance; anchor = i / segments }
      }
      contacts.push({ ...contact, anchor })
    }

    for (let i = 0, k = 0, o = 0; i <= segments; i++) {
      const t = i / segments
      const signalA = (time * .057 + .17) % 1
      const signalB = (.91 - time * .039 % 1 + 1) % 1
      for (let j = 0; j <= lanes; j++, k += 11, o += STRIDE) {
        const u = j / lanes
        let a = vertices[k], b = vertices[k + 1], c = vertices[k + 2]
        const an = vertices[k + 3], bn = vertices[k + 4], cn = vertices[k + 5]
        let bend = 0, contactFlux = 0
        for (const tap of contacts) {
          const arc = wrapDistance(t, tap.anchor)
          const fade = tap.strength * Math.exp(-tap.age * .46)
          const local = gaussian(arc / .085) * Math.exp(-tap.age * .82)
          const travelling = gaussian((arc - tap.age * .125) / (.051 + tap.age * .003))
          bend += fade * ((.23 * local * Math.cos(tap.age * 4.5)) + .12 * travelling) * (1.10 - .42 * u)
          contactFlux += fade * (.64 * local + 1.72 * travelling)
        }
        // A slow breathing torsion travels down the ribbon in addition to the
        // camera orbit, while local pressure waves displace along its real normal.
        bend += .035 * Math.sin(TAU * (2 * t - time * .075) + 1.8 * u) * (.55 + .45 * u)
        a += bend * an; b += bend * bn; c += bend * cn
        const x = m0 * a + m1 * b + m2 * c
        const y = m3 * a + m4 * b + m5 * c
        const z = m6 * a + m7 * b + m8 * c
        const factor = baseScale * depth / (depth - z)
        projection[o + X] = cx * width + x * factor
        projection[o + Y] = cy * height - y * factor
        projection[o + Z] = z
        projection[o + U] = u * (LUT_SIZE - 1)
        let nx = m0 * an + m1 * bn + m2 * cn
        let ny = m3 * an + m4 * bn + m5 * cn
        let nz = m6 * an + m7 * bn + m8 * cn
        const side = nz < 0 ? -1 : 1
        nx *= side; ny *= side; nz *= side
        const rx = 2 * nz * nx, ry = 2 * nz * ny, rz = 2 * nz * nz - 1
        const rim = (1 - nz) ** 2
        const diffusion = Math.max(0, -.47 * nx + .68 * ny + .46 * nz)
        const key = gaussian((rx + .49 + .28 * ry) / .36) * (.73 + .27 * ry)
        const strip = gaussian((ry - .51 + .22 * rx) / .15) * (.78 - .22 * rx)
        const top = gaussian((rz - .47 + .24 * rx) / .31) * (.56 + .44 * ny)
        const occlusion = clamp(.79 + z * .13, .55, 1.14)
        const box = (.5 + .5 * Math.cos(TAU * t * 2 - 1.24 + 1.1 * nx - time * .12)) ** 3
        projection[o + STEEL] = (11 + 18 * diffusion + 50 * key + 51 * top + 47 * strip + 19 * rim + 30 * box) * occlusion
        projection[o + METAL] = (92 + 157 * diffusion + 236 * key + 149 * strip + 62 * rim + 95 * box) * occlusion
        const d1 = wrapDistance(t, (signalA + u * .036) % 1)
        const d2 = wrapDistance(t, (signalB + (1 - u) * .022) % 1)
        projection[o + SIGNAL] = 1.62 * gaussian(d1 / .050) + 1.18 * gaussian(d2 / .039) + contactFlux
        projection[o + FRESNEL] = rim + .28 * strip
      }
    }

    target.data.set(background.data)
    zBuffer.fill(-Infinity)
    for (let i = 0; i < indices.length; i += 3) {
      rasterize(indices[i] * STRIDE, indices[i + 1] * STRIDE, indices[i + 2] * STRIDE)
    }
    ctx.putImageData(target, 0, 0)
  }

  function rasterize(a, b, c) {
    const points = projection
    // Work down scanlines. The side switch at the middle vertex produces two
    // trapezoids, so the inner loop shades only covered pixels.
    if (points[a + 1] > points[b + 1]) [a, b] = [b, a]
    if (points[b + 1] > points[c + 1]) [b, c] = [c, b]
    if (points[a + 1] > points[b + 1]) [a, b] = [b, a]
    const ax = points[a], ay = points[a + 1]
    const bx = points[b], by = points[b + 1]
    const cx = points[c], cy = points[c + 1]
    const dyBA = by - ay, dyCA = cy - ay, dxBA = bx - ax, dxCA = cx - ax
    const area = dxBA * dyCA - dxCA * dyBA
    if (Math.abs(area) < .014 || cy < 0 || ay >= height) return
    const firstY = Math.max(0, Math.ceil(ay - .5))
    const endY = Math.min(height, Math.ceil(cy - .5))
    if (firstY >= endY) return
    for (let att = 2; att < STRIDE; att++) {
      const vBA = points[b + att] - points[a + att], vCA = points[c + att] - points[a + att]
      gradientsX[att] = (vBA * dyCA - vCA * dyBA) / area
      gradientsY[att] = (dxBA * vCA - dxCA * vBA) / area
    }
    const duX = gradientsX[U], dzX = gradientsX[Z], dsX = gradientsX[STEEL]
    const dmX = gradientsX[METAL], dpX = gradientsX[SIGNAL], drX = gradientsX[FRESNEL]
    const footprint = Math.hypot(duX, gradientsY[U])
    const lut = mipmaps[clamp(Math.round(Math.log2(Math.max(1, footprint * .55))), 0, mipmaps.length - 1)]
    const longSlope = dxCA / dyCA
    const upperSlope = dyBA > 0 ? dxBA / dyBA : 0
    const lowerSlope = cy > by ? (cx - bx) / (cy - by) : 0
    const pixels = target.data
    for (let iy = firstY; iy < endY; iy++) {
      const y = iy + .5, dy = y - ay
      const longX = ax + dy * longSlope
      const shortX = y < by ? ax + dy * upperSlope : bx + (y - by) * lowerSlope
      const left = Math.max(0, Math.ceil(Math.min(longX, shortX) - .5))
      const right = Math.min(width, Math.ceil(Math.max(longX, shortX) - .5))
      if (right <= left) continue
      const dx = left + .5 - ax
      let z = points[a + Z] + dzX * dx + gradientsY[Z] * dy
      let u = points[a + U] + duX * dx + gradientsY[U] * dy
      let steel = points[a + STEEL] + dsX * dx + gradientsY[STEEL] * dy
      let metal = points[a + METAL] + dmX * dx + gradientsY[METAL] * dy
      let pulse = points[a + SIGNAL] + dpX * dx + gradientsY[SIGNAL] * dy
      let rim = points[a + FRESNEL] + drX * dx + gradientsY[FRESNEL] * dy
      let offset = iy * width + left
      for (let ix = left; ix < right; ix++, offset++, z += dzX, u += duX, steel += dsX, metal += dmX, pulse += dpX, rim += drX) {
        if (z <= zBuffer[offset]) continue
        zBuffer[offset] = z
        const lookup = clamp(u | 0, 0, LUT_SIZE - 1)
        const ridge = lut[lookup], satin = steel * grain[lookup]
        const glint = metal * ridge
        const live = pulse * (16 + 177 * ridge) * (.76 + .24 * rim)
        const silver = Math.max(0, glint + live - 155) * .52
        const at = offset * 4
        pixels[at] = satin * 1.18 + glint * .96 + live
        pixels[at + 1] = satin * .94 + glint * .72 + live * .87
        pixels[at + 2] = satin * .58 + glint * .39 + live * .53 + silver
      }
    }
  }

  return {
    resize,
    draw,
    destroy() { target = null; zBuffer = null; background = null },
  }
}
