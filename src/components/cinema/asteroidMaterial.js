// The atlas is generated once for a given pixel density. During animation each
// piece of debris costs a single bitmap draw, including all its surface relief.
const TAU = Math.PI * 2
const silhouettes = new WeakMap()

export function isAsteroidPixel(sprite, x, y) {
  if (!sprite) return false
  const ix = Math.floor((x + 1) * .5 * sprite.width), iy = Math.floor((y + 1) * .5 * sprite.height)
  if (ix < 0 || ix >= sprite.width || iy < 0 || iy >= sprite.height) return false
  return silhouettes.get(sprite)[iy * sprite.width + ix] === 1
}
const minerals = [
  [153, 139, 128], [168, 139, 106], [133, 139, 146], [172, 143, 124],
  [143, 146, 136], [148, 137, 156], [170, 157, 129], [139, 152, 157],
]
const clip = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))

export function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function bitmap(canvas, size) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(size, size)
  if (!canvas.ownerDocument) return new canvas.constructor(size, size)
  const image = canvas.ownerDocument.createElement('canvas')
  image.width = image.height = size
  return image
}

function normal(x, y, z) {
  const k = 1 / Math.hypot(x, y, z)
  return [x * k, y * k, z * k]
}

// A lumpy ellipsoid, triangulated along rings and illuminated in 3D. Large
// changes of plane stay legible when a rock is only 10 CSS pixels across.
function rockMesh(index, rand) {
  const rows = 8, cols = 14
  const phase = rand() * TAU, randomYaw = rand() * 4, tilt = rand() * .8 - .4
  const yaw = index === 1 ? .30 : index === 7 ? -.23 : randomYaw
  const cs = Math.cos(yaw), sn = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt)
  const aspect = [.68, .74, .88, .68, .82, .91, .63, .48][index]
  const length = .92, nodes = [], faces = []
  for (let j = 0; j <= rows; j++) {
    const ring = []
    for (let i = 0; i < cols; i++) {
      const pole = j === 0 || j === rows
      const lon = TAU * (i + (j % 2) * .37 + (pole ? 0 : (rand() - .5) * .34)) / cols
      const lat = Math.PI * (j + (pole ? 0 : (rand() - .5) * .37)) / rows
      const x = Math.sin(lat) * Math.cos(lon), y = Math.cos(lat), z = Math.sin(lat) * Math.sin(lon)
      const bulge = 1 + .11 * Math.cos(3.1 * x + 2.8 * y + phase) + .12 * Math.sin(3.3 * z - 2.8 * x + phase)
        + .088 * Math.cos(5.5 * y + 1.1 * z) + (pole ? 0 : (rand() - .5) * .14)
      // One contact binary has a narrow saddle between two joined lobes.
      const waist = index === 1 ? 1 - .54 * Math.exp(-((x + .13) ** 2) * 13) : 1
      const ox = length * (x * bulge + y * .13)
      const oy = y * aspect * bulge * waist, oz = z * .76 * bulge * waist
      const rx = ox * cs + oz * sn, rz = oz * cs - ox * sn
      const px = rx * ct - oy * st, py = rx * st + oy * ct
      ring.push([px, py, rz, ...normal(px, py / (aspect * aspect), rz / (.76 * .76))])
    }
    nodes.push(ring)
  }
  const bound = Math.max(...nodes.flat().map(p => Math.max(Math.abs(p[0]), Math.abs(p[1]))))
  for (const ring of nodes) for (const p of ring) {
    p[0] *= .93 / bound; p[1] *= .93 / bound
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = nodes[j][i], b = nodes[j][(i + 1) % cols]
    const c = nodes[j + 1][i], d = nodes[j + 1][(i + 1) % cols]
    if (j > 0) faces.push([a, c, b])
    if (j < rows - 1) faces.push([c, d, b])
  }
  return faces
}

function makeNoise(rand) {
  const grid = new Float32Array(128 * 128)
  for (let i = 0; i < grid.length; i++) grid[i] = rand()
  return function sample(x, y) {
    const ix = x | 0, iy = y | 0
    let fx = x - ix, fy = y - iy
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    const top = (iy & 127) << 7, bottom = ((iy + 1) & 127) << 7
    const a = grid[top + (ix & 127)], b = grid[top + ((ix + 1) & 127)]
    const c = grid[bottom + (ix & 127)], d = grid[bottom + ((ix + 1) & 127)]
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy
  }
}

export function makeAsteroidSprite(canvas, index, size) {
  const rand = randomGenerator(0xeca40d + index * 9301)
  const sprite = bitmap(canvas, size), ctx = sprite.getContext('2d')
  const data = ctx.createImageData(size, size)
  const length = size * size, mid = size * .5
  const depth = new Float32Array(length).fill(-Infinity)
  const light = new Float32Array(length), ridges = new Float32Array(length)
  const faces = rockMesh(index, rand)
  for (const [a, b, c] of faces) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]
    const cx = c[0] - a[0], cy = c[1] - a[1], cz = c[2] - a[2]
    const det = bx * cy - by * cx
    if (Math.abs(det) < .00001) continue
    let [nx, ny, nz] = normal(by * cz - bz * cy, bz * cx - bx * cz, det)
    if (nz < 0) { nx *= -1; ny *= -1; nz *= -1 }
    const faceLight = -.63 * nx - .65 * ny + .42 * nz
    const x0 = Math.max(0, Math.floor(mid * (1 + Math.min(a[0], b[0], c[0]))))
    const y0 = Math.max(0, Math.floor(mid * (1 + Math.min(a[1], b[1], c[1]))))
    const x1 = Math.min(size - 1, Math.ceil(mid * (1 + Math.max(a[0], b[0], c[0]))))
    const y1 = Math.min(size - 1, Math.ceil(mid * (1 + Math.max(a[1], b[1], c[1]))))
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const x = (i + .5) / mid - 1 - a[0], y = (j + .5) / mid - 1 - a[1]
      const u = (x * cy - y * cx) / det, v = (bx * y - by * x) / det
      if (u < 0 || v < 0 || u + v > 1) continue
      const k = j * size + i, z = a[2] + u * bz + v * cz
      if (z < depth[k]) continue
      depth[k] = z
      const smoothLight = -.63 * (a[3] + u * (b[3] - a[3]) + v * (c[3] - a[3]))
        - .65 * (a[4] + u * (b[4] - a[4]) + v * (c[4] - a[4])) + .42 * (a[5] + u * (b[5] - a[5]) + v * (c[5] - a[5]))
      light[k] = .49 * faceLight + .51 * smoothLight
      ridges[k] = Math.max(0, 1 - Math.min(u, v, 1 - u - v) * 26) * .08 * Math.max(0, faceLight)
    }
  }
  const noise = makeNoise(rand), relief = new Float32Array(length), albedo = new Float32Array(length)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = j * size + i, x = i / size, y = j / size
    const n1 = noise(5 * x, 5 * y), n2 = noise(16 * x + 4, 16 * y + 7)
    const n3 = noise(42 * x, 42 * y), n4 = noise(90 * x, 90 * y)
    const seam = 1 - Math.min(1, Math.abs(n2 + n1 * .45 - .7) * 13)
    relief[k] = n1 * .25 + n2 * .24 + n3 * .082 + n4 * .037 + rand() * .009 - .044 * seam
    albedo[k] = .72 + .32 * n1 + .18 * n3 + .11 * n4 - .15 * seam
  }
  // These are depressions in the height field, so their sun-facing rim and
  // inner shadow follow the same illumination as the surrounding terrain.
  for (let c = 0; c < 28; c++) {
    const x = (.13 + .74 * rand()) * size, y = (.12 + .76 * rand()) * size
    const r = size * (c < 4 ? .05 + .07 * rand() : .009 + .035 * rand()), h = r * (.57 + .4 * rand())
    for (let j = Math.max(0, Math.floor(y - h * 1.2)); j < Math.min(size, y + h * 1.2); j++) {
      for (let i = Math.max(0, Math.floor(x - r * 1.2)); i < Math.min(size, x + r * 1.2); i++) {
        const d = Math.hypot((i - x) / r, (j - y) / h)
        if (d >= 1.14) continue
        const k = j * size + i
        const lip = Math.max(0, 1 - Math.abs(d - .86) * 4.5)
        relief[k] += (r / size) * (.49 * lip - .86 * Math.max(0, 1 - d * d))
        albedo[k] *= 1 - .19 * Math.max(0, 1 - d) + .12 * lip
      }
    }
  }
  const rgb = minerals[index], mask = new Uint8Array(length)
  for (let j = 1; j < size - 1; j++) for (let i = 1; i < size - 1; i++) {
    const k = j * size + i
    if (!Number.isFinite(depth[k])) continue
    const reliefLight = ((relief[k + 1] - relief[k - 1]) * .54 + (relief[k + size] - relief[k - size]) * .65) * size * .16
    const incidence = clip(light[k] + clip(reliefLight, -.50, .48), 0, 1)
    const diffuse = .14 + 1.05 * incidence ** .78
    const rim = (1 - clip(depth[k] * 1.25)) ** 4 * .09
    const metal = (index === 2 || index === 6) ? Math.max(0, (incidence - .71) * 1.35) ** 2 : 0
    const d = diffuse * albedo[k]
    data.data[k * 4] = rgb[0] * d + 27 * incidence + 56 * rim + 78 * metal
    data.data[k * 4 + 1] = rgb[1] * d + 15 * incidence + 84 * rim + 59 * metal
    data.data[k * 4 + 2] = rgb[2] * d + 6 * incidence + 123 * rim + 41 * metal
    data.data[k * 4 + 3] = 255
    mask[k] = 1
  }
  silhouettes.set(sprite, mask)
  ctx.putImageData(data, 0, 0)
  return sprite
}
