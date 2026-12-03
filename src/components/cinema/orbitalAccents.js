import { signalCamera } from './signalGeometry.js'

const TAU = Math.PI * 2
const RAD = Math.PI / 180
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const blend = (a, b, t) => a + (b - a) * t
const smooth = t => t * t * (3 - 2 * t)
const wrap = (x, max) => (x % max + max) % max

// A 1° land mask, derived from the public-domain Natural Earth 1:10m coastline
// via QGIS's world_map. RLE stores ocean/land runs; countries have no borders.
const LAND = '/wD/AP8A/wD/AP8A/wD/AP8ACAj/ADMBARMPAgEW/wAkGAECAygBAgEFRQHOBwkJAQECMj8BAQIJAh8FpxMBAgkuHgIBAQEDAQYzARAGkwQEBQIDAgQCCwM0IAMBBAECTgWKAQMDBAEJAwIBAgICAgEDCAEDLiIEAwEBAU8DhQIBAQcBBAICAwIEBAoJL1cEIAyDCgYDAQICBAIGFiQBAk0FGxgXBQECAQFbAQcCFwIfJUsCGwEBGAEBewkIAgMEAgUDAgIHFR8BBEoDEgIEGgMJBAMPAlwQAQMDBgECAwkCBBMBAR0BAksDDQQCAQEBAzAMBSICNgMDAgELBQECAwMQAQEQAgEBARgBA0wDDAQBAgIGAS0DAQIEAQsxCAIBJQkHBAMVDgIBGAMBLgIBAgECJAYBCQFMJRgGAQEFAQEBAgQOBAQCAwQEAwEBCg0CAhoqDhwEBAUBXgMHAgIMNAYBAQIGAgIDAQICBAgGEBMBBCsCARQGAgcBAQQBCAEIAWsLNwEMAQcCBQQCAgkKAwERMRkDAQMYAnMGAQRJAgIJDAgTMBQCBgMaAm0BAQEEBE8BAQEBCwcCAQwMDwIBAQEGGwkDCgWMBgILSQIEBAIDBw4LEwgZCgMLAowLAglGBQINAgEDDgoVAhoCAQgDnRBICQIEAQgDAQEOCDAMA44CDAEBDxABNxAGFwYwDAWHAwICCRYNAQMCMxEIRAEGDQQEAn8HBgECGwgDAQotEQgFAUUFAQcHAgF5AwMFAygDAQEPLA8KAQQ6AgkDAgYFAQF1EgMBAScBAQMQAQEqDw44BQ4FAQEDAQF0EQYlAhgBASwLDzkCCwMCBAR1EgckARoCAS0IEjcDCgIBAQEBB3MUBiEBIjACFzEDAQMKAQYDAXUTBUIBAy8DFy4EAwMHhg8ERAECLwMXLgQCBgOIAQENA0lHNQQDigEBDQJKAQFCAwEzAQaKAgJZAgI4AwIEAjYBAY0BAlwBATUBBAYFMJECAV0BATkJAQEBM40DAV07AQECATohAQQCCwRVBQFcPzwNAhADAgMKBVRjOAICPw0CDwkJA1YGAV02BAE5AwMJAwQDDAsIA1QGBFs1PgwGAQEDBAkPBgVOCwFdNT4LCwMECAQEBgcFTGoyQQoHAgUDAQUFFQNEAQcLAl4yQQkCAQUCBgEDAwQWBUECAgIDDAJfMC4BEwkQAQQCAxcFQAcDDAJfL0MIDgIHAQQWBUEBAQUDCgJhLkYBBgoSAgECAlUFAwcFYi1GAQQMGVQGAwQHZCtGERpUBgEEAwECaSdHExhWBQEDBG0kSBgFAwxWCgFvAgEhRxoEBwdXCQFxAQIgRx0BZXwCAREEAQcCRyoBDwNGfQEBDw4CRjsDR3sDAQ4OA0MvAg0ERH4CAgwPAkIwAg4HP4ABAgwQAUEyAg0JBwE1gAEDClMyAg4DAwozAwGAAQIJUjMEFAkxAwGFCA4BAQQ+NAMVCi0FAYYHCQEJAjw2AhQLAgEOBRABApAIBwMKAjs1AxMODgYOAwFdATIJBQQOAzY1BBEPDAkMAwKRCQIFDgY0NgMQEAsKDAMBlQ1INwMNEgoMDA0CiwtINwQKFAkMDgwCkQlDOQMJFgYSCwsBkwlCOgIGGQYSCwsClAZDAQE5AQQcBRICAQgLAQEClQNDPAoBFQUSAgIHDwGVAgsBAgE2OgcBGQQTAQMGDQEBApQDCAMBBQIBMDsBBhkEEgEFBAsBAgGZAgIBAwQBCi9BGQMTAQYBDAEGAZYEAhIvPxsBAgERAhcDmQECEy8+HgIRARgDnBMvDgEtHwISAg8BBgKdGCsKBSwuAQQDDQOkGSwBDQECJzACAwILBaQaPSUyAgICCgWkGz0kNAICAgcHCgGYHTwiNwMBAQUJCgGXHTwiOAQGCQMEAwGXIDkhOgUECQkBAgEBAZIcAQICAjchOwMGBwIDBQEEApEfAQQ3HzwGAwcCAw4FiioyHT4ECQEDAQEBBAEDAQILhysyG0ADHgmGLi8bQQINARIIAgEBAoAtLxtDAx4JBwF8LTAaRAYSAQYJhiwwGkwGAQICAQ0DAwKGKjEbTwEEARYCAQGDKjIbbQGEKDMaWgECAQgBCgGBJzMbCQFRBgUBLAFgJTQcCAFQBgYCjCUzHQcCSwMBBwYDjCQzHQYDSgwFBI4iMxwEBkkPAQEBBBYBCwEeAU4gMxoGBUkSAQWQHjQZBwVJGJAeNRYJBUgbjh41FgkFCAE8Hw8BOwFBHTcVCAVDIhABfBw4FgcFQiSMGTsVCQRCJYoYPhQJA0IniRZAEgwBRCeIFkASUCiIFz8SUSiHFkEQUyeHFUMOVCaHFkMOVCaHFEYMViWIE0YLVwoIEogNAQVHCVkICwIBDYkOAQNJAWADEAEBDogQwwwXAnAQxQoYAW8RxQoZAW4QyQEBAhwDbQvsA20M7QJtCdIDGAIBAW8J0QMXA3EI0wEXA3ABAQjpA3II6gRyCOsCdAj/AF8BAQf/AGIGiQHXBv8AZAUJAv8AWQX/AGQDAgH/AGUGHQH/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wCdAv8AYgECAf8AZQKiAcECcgcpAQIGBAQKAgMIGAGAA3ABAgoBARY9lQIBAWgdCEkDAYQDAQdfAgUdB1SBAgEHOQELAgIHAgEHKARYAQF8CzIDAQQBAgFEA2IBAVoDAQEVBAIGMU8BZUABGg8EAgEBAgEBDCy4PQEDAQgBAwICAQonK7UBATQBAU0rAQG1MQEBTSjBJwcDAgFFAQEoxgIDI0gCBQkBEQYIyx4ECEYBBAQCAgERBw2+MksJBwUHDsIkAgZaF8suWgcJAtMZBAECAQEB/wBMCAQBAgn/AP8A/wD/AP8A/wD/AP8AaA=='

function surface(canvas, width, height = width) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height)
  if (canvas.ownerDocument) {
    const element = canvas.ownerDocument.createElement('canvas')
    element.width = width
    element.height = height
    return element
  }
  return new canvas.constructor(width, height)
}

function hash(x, y, seed) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + (seed | 0)
  h = Math.imul(h ^ h >>> 13, 1274126177)
  return ((h ^ h >>> 16) >>> 0) / 4294967295
}

// Interpolated periodic noise for an equirectangular texture. The seam at
// longitude 180° wraps exactly, including clouds and photospheric granules.
function noise(x, y, cells, seed = 99) {
  const sx = x * cells, sy = y * cells
  const ax = Math.floor(sx), ay = Math.floor(sy)
  const fx = smooth(sx - ax), fy = smooth(sy - ay)
  const left = wrap(ax, cells), right = (left + 1) % cells
  return blend(blend(hash(left, ay, seed), hash(right, ay, seed), fx),
    blend(hash(left, ay + 1, seed), hash(right, ay + 1, seed), fx), fy)
}

function newAtlas() {
  const width = 360, height = 180
  const mask = new Uint8Array(width * height)
  let offset = 0, land = 0
  for (const code of atob(LAND)) {
    const run = code.charCodeAt(0)
    if (land) mask.fill(1, offset, offset + run)
    offset += run; land = 1 - land
  }
  const rgb = new Uint8Array(width * height * 3)
  const cloud = new Uint8Array(width * height)
  // Swirl the longitudinal wind field about a few localized weather systems.
  const storms = [[.393,.331,.057,3.7],[.693,.633,.074,-3.5],[.145,.329,.065,4.0],[.8,.342,.064,3.5]]
  for (let iy = 0; iy < height; iy++) {
    const sy = (iy + .5) / height, latitude = (0.5 - sy) * Math.PI
    const lat = Math.abs(latitude), sinLat = Math.sin(latitude)
    for (let ix = 0; ix < width; ix++) {
      const sx = (ix + .5) / width, k = iy * width + ix
      const relief = noise(sx, sy * .54, 52, 77) * .58 + noise(sx, sy * .57, 144, 921) * .42
      const adjacent = mask[iy * width + (ix + width - 1) % width] + mask[iy * width + (ix + 1) % width]
        + (mask[k - width] || 0) + (mask[k + width] || 0)
      let r, g, b
      if (mask[k]) {
        const arid = Math.exp(-(((lat - .47) / .23) ** 2)) * (.42 + .58 * noise(sx, sy * .5, 12, 677))
        const rock = relief * (.58 + .42 * noise(sx, sy * .5, 9))
        r = 37 + arid * 132 + rock * 73
        g = 69 + arid * 62 + rock * 57
        b = 40 + arid * 48 + rock * 24
        const ice = clamp((lat - 1.10) * 4.7 + (relief - .5) * .7)
        r = blend(r, 210 + relief * 26, ice); g = blend(g, 224 + relief * 18, ice); b = blend(b, 228 + relief * 18, ice)
      } else {
        const shelf = clamp(adjacent * .36)
        r = 8 + relief * 11 + shelf * 6
        g = 48 + relief * 29 + shelf * 45
        b = 96 + relief * 53 + shelf * 25
      }
      rgb[k * 3] = r; rgb[k * 3 + 1] = g; rgb[k * 3 + 2] = b
      let wx = sx, wy = sy
      for (const [cx, cy, radius, twist] of storms) {
        const dx = wrap(sx - cx + .5, 1) - .5, dy = (sy - cy) * .54
        const distance = Math.hypot(dx, dy)
        if (distance >= radius) continue
        const angle = twist * (1 - distance / radius) ** 2, sn = Math.sin(angle), cs = Math.cos(angle)
        wx = cx + dx * cs - dy * sn; wy = cy + (dx * sn + dy * cs) / .54
      }
      const warp = noise(wx, wy * .52, 10, 441)
      wx += .037 * Math.sin(wy * 16.5 + 4 * warp)
      wy += (warp - .5) * .12 + .028 * Math.sin(wx * TAU * 3 + wy * 5.3)
      const field = .39 * noise(wx, wy * 1.56, 16, 398) + .31 * noise(wx, wy * 1.2, 32, 963)
        + .20 * noise(wx, wy * .9, 64, 224) + .10 * noise(wx, wy * .6, 144, 888)
      const frontal = .044 * Math.cos(sinLat * 12 + sx * TAU) + .028 * Math.cos(wy * 31)
      cloud[k] = 255 * clamp((field + frontal - .40) * 3.65) ** 1.14
    }
  }
  return { rgb, cloud, width, height }
}

function globeMap(canvas, size) {
  const sprite = surface(canvas, size), ctx = sprite.getContext('2d')
  const image = ctx.createImageData(size, size), records = []
  const radius = (size - 2) * .5, half = size * .5
  const tilt = -.19, inclination = .19
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + .5 - half) / radius, y = (half - j - .5) / radius, radial = Math.hypot(x, y)
      const alpha = clamp((1 - radial) * radius + .5)
      if (alpha === 0) continue
      const z = Math.sqrt(Math.max(0, 1 - radial * radial))
      const ax = x * Math.cos(tilt) + y * Math.sin(tilt)
      const up = -x * Math.sin(tilt) + y * Math.cos(tilt)
      const ay = up * Math.cos(inclination) + z * Math.sin(inclination)
      const az = z * Math.cos(inclination) - up * Math.sin(inclination)
      const lat = Math.asin(clamp(ay, -1, 1))
      const lon = Math.atan2(ax, az) / RAD + 180
      const sun = -.66 * x + .43 * y + .61 * z
      const daylight = .055 + .985 * Math.max(0, sun) ** .70
      const rim = (1 - z) ** 3.25 * (.10 + .90 * clamp(sun * 2.2 + .23))
      const spec = Math.max(0, -.363 * x + .236 * y + .901 * z) ** 40
      // Precompute the normal projection and lighting. Per-frame texture
      // sampling only scrolls longitude, keeping the coastlines spherical.
      records.push((j * size + i) * 4, lon, clamp(Math.floor(90 - lat / RAD), 0, 179) * 360,
        daylight, rim, spec, .5 + .5 * Math.sin(lat * 3.8))
      image.data[(j * size + i) * 4 + 3] = alpha * 255
    }
  }
  return { sprite, ctx, image, map: new Float32Array(records) }
}

function paintEarth(globe, atlas, time) {
  const { image, map } = globe, out = image.data
  const ground = 12 + time * 2.18, air = ground + time * .39
  for (let i = 0; i < map.length; i += 7) {
    const at = map[i], lon = map[i + 1], row = map[i + 2]
    const light = map[i + 3], rim = map[i + 4], spec = map[i + 5]
    const gx = wrap(lon + ground, 360)
    const ax = wrap(lon + air + map[i + 6] * Math.sin(time * .047) * 1.8, 360)
    const a = row + Math.floor(gx), b = row + (Math.floor(gx) + 1) % 360
    const ca = Math.floor(ax), fog = blend(atlas.cloud[row + ca], atlas.cloud[row + (ca + 1) % 360], ax - ca) / 255
    const mix = gx % 1, solid = (1 - fog) * light
    const vapor = fog * (32 + 217 * light)
    out[at] = blend(atlas.rgb[a * 3], atlas.rgb[b * 3], mix) * solid + vapor + 53 * rim + 29 * spec
    out[at + 1] = blend(atlas.rgb[a * 3 + 1], atlas.rgb[b * 3 + 1], mix) * solid + vapor * 1.008 + 122 * rim + 36 * spec
    out[at + 2] = blend(atlas.rgb[a * 3 + 2], atlas.rgb[b * 3 + 2], mix) * solid + vapor * 1.035 + 200 * rim + 42 * spec
  }
  globe.ctx.putImageData(image, 0, 0)
}

function mineralSphere(canvas, size, type) {
  const disc = surface(canvas, size), c = disc.getContext('2d'), img = c.createImageData(size, size)
  const sun = type === 'sun', radius = (size - 2) / 2
  const craters = []
  if (!sun) {
    for (let i = 0; i < 48; i++) craters.push([hash(i, 0, 997) * 2 - 1, hash(i, 1, 997) * 2 - 1, .035 + hash(i, 2, 997) ** 3 * .19])
  }
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + .5 - size / 2) / radius, y = (size / 2 - j - .5) / radius
      const radial = Math.hypot(x, y), alpha = clamp((1 - radial) * radius + .5)
      if (!alpha) continue
      const z = Math.sqrt(Math.max(0, 1 - radial * radial))
      const sx = Math.atan2(x, z) / TAU + .5, sy = .5 - Math.asin(clamp(y, -1, 1)) / Math.PI
      const detail = .5 * noise(sx, sy * .6, 22) + .3 * noise(sx, sy * .6, 51) + .2 * noise(sx, sy * .6, 107)
      const k = (j * size + i) * 4
      if (sun) {
        const active = .5 + .5 * Math.sin(12.0 * sx + 11.7 * sy + noise(sx, sy * .6, 9) * 11)
        const flare = detail * .68 + active * .32
        const limb = z ** .35
        img.data[k] = 236 + 22 * limb + flare * 10
        img.data[k + 1] = 95 + 71 * limb + 96 * flare
        img.data[k + 2] = 25 + 66 * limb + 112 * flare ** 2
      } else {
        const mare = .6 * noise(sx, sy * .6, 7, 777) + .4 * noise(sx, sy * .6, 13, 38465)
        let relief = detail * 66 + mare * 83
        for (const [cx, cy, r] of craters) {
          const d = Math.hypot(x - cx, y - cy) / r
          if (d < 1.25) relief += (d < .82 ? -12 : 19 * (1 - Math.abs(d - .91) * 4)) * (1 - Math.min(1, Math.max(0, d - .91) * 3.5))
        }
        const light = .10 + .94 * Math.max(0, -.67 * x + .43 * y + .55 * z) ** .76
        const lum = (112 + relief) * light
        img.data[k] = lum; img.data[k + 1] = lum * .97; img.data[k + 2] = lum * .91
      }
      img.data[k + 3] = 255 * alpha
    }
  }
  c.putImageData(img, 0, 0)
  return disc
}

export function orbitalLayout(frame, width, height) {
  const camera = signalCamera(frame, width, height)
  const unit = Math.min(width, height)
  const landscape = !frame.compact && width / height > 1.1
  const theater = frame.immersive || 0, time = frame.time
  const [cx, cy] = camera.center, size = unit * camera.scale
  const sunR = clamp(unit * (landscape ? .031 : .041), 11, 39)
  const earthR = clamp(unit * (landscape ? .052 : .059), 17, 62)
  const sun = {
    x: clamp(cx * width - size * (landscape ? 1.36 : 1.42) + .014 * unit * Math.sin(time * .17), 2.2 * sunR, width - 2.2 * sunR),
    y: clamp(cy * height - size * (landscape ? 1.10 : 1.34) + unit * .016 * Math.sin(time * .14), 2.4 * sunR, height - 2.4 * sunR),
    r: sunR,
  }
  // On the phone hero the controls occupy the lower fold. Set the Earth
  // inside the upper aperture; in theater it can travel to the lower fold.
  const phoneEarthY = Math.max(Math.min(244, height * .54), cy * height - size * .73)
  const earthY = landscape ? cy * height + size * .76
    : blend(phoneEarthY, cy * height + size * .95, theater)
  const earth = {
    x: clamp(cx * width + size * (landscape ? .55 : blend(.28, .68, theater)) + unit * .012 * Math.sin(time * .13), 2.28 * earthR, width - 2.28 * earthR),
    y: clamp(earthY + unit * .012 * Math.sin(time * .16 + .6), 2.0 * earthR, height - 2.0 * earthR),
    r: earthR,
  }
  return { sun, earth }
}

function moonPosition(earth, time, impulse = 0) {
  const phase = -.65 + time * .286 + impulse * .38, theta = -.23
  const mx = Math.cos(phase) * earth.r * 1.91, my = Math.sin(phase) * earth.r * .43
  return {
    x: earth.x + mx * Math.cos(theta) - my * Math.sin(theta),
    y: earth.y + mx * Math.sin(theta) + my * Math.cos(theta),
    r: earth.r * (.249 + .023 * Math.sin(phase)),
    near: Math.sin(phase) > 0,
  }
}

function halo(ctx, x, y, radius, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

function sunAt(ctx, sprite, sun, time, activity) {
  const { x, y, r } = sun
  halo(ctx, x, y, r * (3.43 + activity * .9), [
    [0,'rgba(255,180,61,.63)'],[.28,'rgba(255,165,53,.41)'],[.43,'rgba(246,132,32,.13)'],
    [.66,'rgba(239,125,35,.045)'],[1,'rgba(231,111,31,0)'],
  ])
  // Each prominence is anchored to two points on the limb. Bezier handles
  // rise and curl outward at their own speed, then subside into the corona.
  ctx.lineCap = 'round'
  for (let i = 0; i < 20; i++) {
    const n = i + 1, a = i * 2.39996 + time * .039 + .12 * Math.sin(n * 1.3 + time * .09)
    const ca = Math.cos(a), sa = Math.sin(a), wave = .5 + .5 * Math.sin(time * (.32 + .12 * hash(n, 1, 111)) + n * 4.2)
    const reach = r * (.95 + wave ** 2 * (.17 + .48 * hash(n, 2, 587)) + activity * .75 * hash(n, 4, 77))
    const width = r * (.07 + .21 * hash(n, 3, 533))
    const px = along => x + along * ca, py = along => y + along * sa
    ctx.strokeStyle = 'rgba(255,' + Math.round(155 + 51 * wave) + ',79,' + ((.10 + .42 * wave + activity * .24) * (.4 + .6 * hash(n, 3, 744))) + ')'
    ctx.lineWidth = Math.max(.38, r * (.022 + .013 * wave))
    ctx.beginPath()
    ctx.moveTo(px(r * .94) + sa * width, py(r * .94) - ca * width)
    ctx.bezierCurveTo(px(reach * 1.14) + sa * width * .74, py(reach * 1.14) - ca * width * .74,
      px(reach) - sa * width * 1.72, py(reach) + ca * width * 1.72,
      px(r * .94) - sa * width, py(r * .94) + ca * width)
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(x, y); ctx.rotate(time * .037)
  ctx.drawImage(sprite, -r, -r, r * 2, r * 2)
  ctx.restore()
  if (activity > .01) {
    halo(ctx, x - .22 * r, y - .12 * r, r * (1 + activity * .37), [
      [0,'rgba(255,244,176,' + .35 * activity + ')'], [.66,'rgba(255,189,79,' + .14 * activity + ')'], [1,'rgba(255,158,49,0)'],
    ])
  }
}

export function createOrbitalAccents(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return null
  const atlas = newAtlas(), sunSprite = mineralSphere(canvas, 106, 'sun'), moonSprite = mineralSphere(canvas, 74, 'moon')
  let globe = null, globeTick = -1, width = 0, height = 0, ratio = 1
  function resize(w, h, dpr = 1) {
    width = Math.max(1, w); height = Math.max(1, h)
    ratio = Math.min(Math.max(.5, dpr), 2, Math.sqrt(2400000 / (width * height)))
    canvas.width = Math.max(1, Math.round(width * ratio))
    canvas.height = Math.max(1, Math.round(height * ratio))
    const size = clamp(Math.ceil(Math.min(width, height) * .127 * ratio), 72, 190)
    if (!globe || globe.sprite.width !== size) {
      globe = globeMap(canvas, size)
      globeTick = -1
    }
  }
  function draw(frame) {
    if (!globe) return
    const time = frame.time, { sun, earth } = orbitalLayout(frame, width, height)
    let solarActivity = 0, orbitalImpulse = 0
    for (const contact of frame.contacts || []) {
      if (contact.age < 0 || contact.strength <= 0 || contact.age > 8) continue
      const tx = contact.x * width, ty = contact.y * height, moon = moonPosition(earth, time - contact.age)
      const dist = (body, limit) => 1 - smooth(clamp(Math.hypot(tx - body.x, ty - body.y) / (body.r * limit)))
      const fade = Math.exp(-contact.age * .63) * contact.strength
      solarActivity += dist(sun, 2.55) * fade * (1 + .25 * Math.sin(contact.age * 7))
      orbitalImpulse += Math.max(dist(earth, 1.88), dist(moon, 3.2)) * fade * Math.sin(1 + contact.age * 3)
    }
    solarActivity = Math.min(1.45, solarActivity)
    const moon = moonPosition(earth, time, orbitalImpulse)
    const tick = Math.floor(time * 15)
    if (tick !== globeTick) {
      paintEarth(globe, atlas, time)
      globeTick = tick
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width + 2, height + 2)
    sunAt(ctx, sunSprite, sun, time, solarActivity)
    const moonDisc = () => ctx.drawImage(moonSprite, moon.x - moon.r, moon.y - moon.r, 2 * moon.r, 2 * moon.r)
    if (!moon.near) moonDisc()
    const active = Math.abs(orbitalImpulse)
    halo(ctx, earth.x, earth.y, earth.r * (1.20 + active * .09), [
      [0,'rgba(81,160,231,.06)'],[.79,'rgba(65,155,233,.12)'],[.88,'rgba(68,157,228,.07)'],[1,'rgba(68,157,228,0)'],
    ])
    ctx.drawImage(globe.sprite, earth.x - earth.r, earth.y - earth.r, earth.r * 2, earth.r * 2)
    if (active > .04) {
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(137,226,236,' + (active * .65) + ')'
      ctx.lineWidth = Math.max(.65, earth.r * .027)
      ctx.arc(earth.x, earth.y, earth.r * (.995 + active * .008), Math.PI * 1.13, Math.PI * 1.74)
      ctx.stroke()
    }
    if (moon.near) moonDisc()
  }
  return { resize, draw, destroy() { globe = null } }
}
