// One continuous ribbon with a three-dimensional, closed centerline. A shared
// mesh and camera keep the material's silhouette consistent across renderers.
const TAU = Math.PI * 2
const normalize = ([x, y, z]) => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

function centerline(t) {
  const lobe = Math.cos(3 * t + .54)
  const angle = 2 * t - .2
  return [
    (1.05 + .40 * lobe) * Math.cos(angle) + .18 * Math.cos(t + .72),
    (.91 + .48 * lobe) * Math.sin(angle) + .17 * Math.sin(t - .4),
    .65 * Math.sin(3 * t + .54) + .13 * Math.cos(t + .37),
  ]
}

function section(t) {
  const origin = centerline(t)
  const before = centerline(t - .001), after = centerline(t + .001)
  const tangent = normalize(after.map((v, i) => v - before[i]))
  const across = normalize(cross(tangent, [0, 0, 1]))
  const binormal = cross(tangent, across)
  const twist = .30 + t + .48 * Math.sin(2 * t - .42) + .28 * Math.cos(3 * t)
  const widthAxis = across.map((v, i) => v * Math.cos(twist) + binormal[i] * Math.sin(twist))
  const normal = normalize(cross(tangent, widthAxis))
  const halfWidth = .287 + .091 * Math.cos(t - .33) + .037 * Math.sin(3 * t + .52)
  return { origin, widthAxis, normal, halfWidth }
}

function sectionPoint(frame, u) {
  const across = u * 2 - 1
  // A shallow asymmetric crown catches long grazing highlights across the fold.
  const crest = frame.halfWidth * (.175 * (1 - across * across) + .045 * Math.sin(across * Math.PI))
  return frame.origin.map((v, i) => v + frame.widthAxis[i] * frame.halfWidth * across + frame.normal[i] * crest)
}

export function createSignalMesh(segments = 320, lanes = 12) {
  const vertices = new Float32Array((segments + 1) * (lanes + 1) * 11)
  const indices = new Uint16Array(segments * lanes * 6)
  const row = lanes + 1
  let index = 0, offset = 0
  for (let i = 0; i <= segments; i++) {
    const t = TAU * i / segments, frame = section(t)
    const before = section(t - .001), after = section(t + .001)
    for (let j = 0; j <= lanes; j++) {
      const u = j / lanes, p = sectionPoint(frame, u)
      const prev = sectionPoint(before, u), next = sectionPoint(after, u)
      const tangent = normalize(next.map((v, k) => v - prev[k]))
      const lo = sectionPoint(frame, u - .001), hi = sectionPoint(frame, u + .001)
      const n = normalize(cross(tangent, hi.map((v, k) => v - lo[k])))
      vertices.set([...p, ...n, ...tangent, i / segments, u], offset)
      offset += 11
      if (i === segments || j === lanes) continue
      const a = i * row + j
      indices.set([a, a + row, a + row + 1, a, a + row + 1, a + 1], index)
      index += 6
    }
  }
  return { vertices, indices }
}

// Rotations are right-handed around Y, then X, then Z. Projected object Y is
// up, screen center is measured from the top-left, distances use the short side.
export function signalCamera(frame, width, height) {
  const { time, yaw, pitch, compact, scroll = 0, immersive = 0 } = frame
  const landscape = !compact && width / Math.max(1, height) > 1.1
  const heroX = landscape ? .719 : .49
  const travel = Math.sin(scroll * Math.PI * 1.7)
  const cx = heroX + (.505 - heroX) * immersive - (landscape ? .125 : .045) * travel * (1 - immersive)
  const cy = (landscape ? .46 : .476) + .018 * Math.sin(scroll * TAU + .20)
  const shortSide = Math.min(width, height)
  const breathingRoom = .037 * shortSide
  const fit = Math.min(
    (width * (1 - cx) - breathingRoom) / (2.03 * shortSide),
    (width * cx - breathingRoom) / (1.87 * shortSide),
    (height * (1 - cy) - breathingRoom) / (1.88 * shortSide),
    (height * cy - breathingRoom) / (1.6 * shortSide),
  )
  return {
    rotate: [
      -.15 + .17 * Math.sin(time * .116 + .5) + .34 * pitch + .13 * Math.sin(scroll * 3.4),
      -.27 + .45 * Math.sin(time * .089) + .43 * yaw + .35 * scroll,
      -.22 + .11 * Math.sin(time * .075 + .2) + .11 * Math.sin(scroll * Math.PI),
    ],
    center: [cx, cy],
    scale: Math.min((landscape ? .264 : .249) * (1 + .035 * immersive), fit),
    perspective: 6.2,
  }
}
