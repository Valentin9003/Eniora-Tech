import { createSignalMesh, signalCamera } from './signalGeometry.js'
import { fieldVertex, fieldFragment, wireVertex, wireFragment, glintVertex, glintFragment } from './celestialShader.js'

const segments = 320
const lanes = 12
const tracerLanes = [1, 10, 4, 8, 2, 11, 3, 9, 6]
const clamp = value => Math.max(0, Math.min(1, value))

function rotation([x, y, z]) {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z)
  return [
    cz * cy - sz * sx * sy, sz * cy + cz * sx * sy, -cx * sy,
    -sz * cx, cz * cx, sx,
    cz * sy + sz * sx * cy, sz * sy - cz * sx * cy, cx * cy,
  ]
}

// The volume is immutable. Bake ambient shelter between its folds once rather
// than ask a mobile GPU to cast secondary rays on each frame.
function bakeShelter(vertices) {
  const row = lanes + 1
  const lighting = new Float32Array(vertices.length / 11 * 2)
  for (let i = 0; i < lighting.length / 2; i++) {
    const at = 11 * i
    const along = Math.floor(i / row)
    let shelter = 0, shadow = 0
    for (let j = 0; j < segments; j += 5) {
      const gap = Math.abs(j - along)
      if (gap < 19 || gap > segments - 19) continue
      const sample = (j * row + lanes / 2) * 11
      const dx = vertices[sample] - vertices[at], dy = vertices[sample + 1] - vertices[at + 1], dz = vertices[sample + 2] - vertices[at + 2]
      const distance = dx * dx + dy * dy + dz * dz
      shelter += Math.exp(-distance * 4.) * .18
      const light = -.35 * dx + .78 * dy + .51 * dz
      if (light > 0) shadow += Math.exp(-Math.max(0, distance - light * light) * 10 - light * 1.4) * .2
    }
    lighting[2 * i] = 1 / (1 + shelter)
    lighting[2 * i + 1] = 1 / (1 + shadow)
  }
  return lighting
}

// Use the nearest projected part of the visible fold as the transmitter. Once
// a pulse begins, its origin stays fixed to that section as the camera moves.
function activationAnchor(contact, mesh, matrix, camera, width, height) {
  const side = Math.min(width, height)
  const x = (contact.x - camera.center[0]) * width / side
  const y = (camera.center[1] - contact.y) * height / side
  let best = Infinity, bestDepth = -Infinity, bestT = 0, bestU = .5
  for (let i = 0; i < segments; i += 2) {
    for (let j = 0; j <= lanes; j += 3) {
      const at = 11 * (i * (lanes + 1) + j)
      const a = mesh[at], b = mesh[at + 1], c = mesh[at + 2]
      const depth = a * matrix[2] + b * matrix[5] + c * matrix[8]
      const factor = camera.scale / (1 - depth / camera.perspective)
      const dx = (a * matrix[0] + b * matrix[3] + c * matrix[6]) * factor - x
      const dy = (a * matrix[1] + b * matrix[4] + c * matrix[7]) * factor - y
      const d = dx * dx + dy * dy
      if (d < best - .00009 || (Math.abs(d - best) <= .00009 && depth > bestDepth)) {
        best = d
        bestDepth = depth
        bestT = i / segments
        bestU = j / lanes
      }
    }
  }
  return [bestT, bestU, .18 + .82 * Math.exp(-best * 18), 0]
}

export function createSpaceGL(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: true, depth: true, stencil: false,
    preserveDrawingBuffer: false, powerPreference: 'low-power',
  })
  if (!gl) return null

  const programs = [], shaders = [], buffers = []
  function destroy() {
    buffers.forEach(buffer => gl.deleteBuffer(buffer))
    programs.forEach(program => gl.deleteProgram(program))
    shaders.forEach(shader => gl.deleteShader(shader))
  }
  function programFor(vs, fs, attributes, uniforms) {
    const program = gl.createProgram()
    if (!program) throw Error('Program allocation failed')
    programs.push(program)
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(type)
      if (!shader) throw Error('Shader allocation failed')
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    const a = Object.fromEntries(attributes.map(name => [name, gl.getAttribLocation(program, name)]))
    const u = Object.fromEntries(uniforms.map(name => [name, gl.getUniformLocation(program, name)]))
    return { program, a, u }
  }
  function upload(target, data) {
    const buffer = gl.createBuffer()
    if (!buffer) throw Error('Buffer allocation failed')
    buffers.push(buffer)
    gl.bindBuffer(target, buffer)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return buffer
  }
  function attribute(location, size, stride, offset) {
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset)
  }
  try {
    const derivatives = !!gl.getExtension('OES_standard_derivatives')
    const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision ? 'highp' : 'mediump'
    const shared = ['uView', 'uCamera', 'uCenter', 'uContacts[0]']
    const field = programFor(fieldVertex, fieldFragment.replace('precision highp', 'precision ' + precision), ['aPosition'], shared)
    const wireGeometry = wireVertex.replace('uniform vec4 uView, uCamera;', 'uniform ' + precision + ' vec4 uView, uCamera;')
    const wire = programFor(wireGeometry, wireFragment(derivatives, precision),
      ['aPosition', 'aNormal', 'aTangent', 'aUV', 'aShelter'], [...shared, 'uScale', 'uRotation', 'uAnchors[0]'])
    const glints = programFor(glintVertex, glintFragment, ['aPosition', 'aTangent', 'aUV'],
      ['uRotation', 'uCamera', 'uView', 'uCenter', 'uScale'])
    const mesh = createSignalMesh(segments, lanes)
    const triangle = upload(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]))
    const vertices = upload(gl.ARRAY_BUFFER, mesh.vertices)
    const occlusion = upload(gl.ARRAY_BUFFER, bakeShelter(mesh.vertices))
    const tips = new Float32Array(9 * 8)
    const particles = upload(gl.ARRAY_BUFFER, tips)
    const indices = upload(gl.ELEMENT_ARRAY_BUFFER, mesh.indices)
    const touches = new Float32Array(16), anchors = new Float32Array(16)
    let width = 1, height = 1, origins = new Map()
    return {
      resize(w, h, dpr) {
        width = Math.max(1, w)
        height = Math.max(1, h)
        const pw = Math.max(1, Math.round(width * dpr)), ph = Math.max(1, Math.round(height * dpr))
        if (canvas.width !== pw) canvas.width = pw
        if (canvas.height !== ph) canvas.height = ph
        gl.viewport(0, 0, pw, ph)
      },
      draw(frame) {
        const camera = signalCamera(frame, width, height)
        const matrix = rotation(camera.rotate)
        const side = Math.min(width, height)
        touches.fill(0)
        const current = new Map()
        const contacts = frame.contacts || []
        for (let i = 0; i < Math.min(4, contacts.length); i++) {
          const touch = contacts[i]
          if (touch.age < 0 || touch.age > 3.15) continue
          const key = touch.x + '/' + touch.y
          const old = origins.get(key)
          const anchor = old && touch.age + .025 >= old.age
            ? old.anchor : activationAnchor(touch, mesh.vertices, matrix, camera, width, height)
          current.set(key, { anchor, age: touch.age })
          touches.set([touch.x, touch.y, touch.age, clamp(touch.strength)], 4 * i)
          anchors.set(anchor, 4 * i)
        }
        origins = current
        function use(pass) {
          gl.useProgram(pass.program)
          gl.uniform4f(pass.u.uCamera, frame.yaw, frame.pitch, camera.perspective, 0)
          gl.uniform4f(pass.u.uView, frame.time, frame.scroll, width / height, 1 / Math.min(canvas.width, canvas.height))
          gl.uniform2fv(pass.u.uCenter, camera.center)
          if (pass.u['uContacts[0]']) gl.uniform4fv(pass.u['uContacts[0]'], touches)
        }
        gl.disable(gl.DEPTH_TEST)
        use(field)
        gl.bindBuffer(gl.ARRAY_BUFFER, triangle)
        attribute(field.a.aPosition, 2, 0, 0)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.disableVertexAttribArray(field.a.aPosition)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.enable(gl.DEPTH_TEST)
        use(wire)
        gl.uniform2f(wire.u.uScale, 2 * camera.scale * side / width, 2 * camera.scale * side / height)
        gl.uniformMatrix3fv(wire.u.uRotation, false, matrix)
        gl.uniform4fv(wire.u['uAnchors[0]'], anchors)
        gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
        attribute(wire.a.aPosition, 3, 44, 0)
        attribute(wire.a.aNormal, 3, 44, 12)
        attribute(wire.a.aTangent, 3, 44, 24)
        attribute(wire.a.aUV, 2, 44, 36)
        gl.bindBuffer(gl.ARRAY_BUFFER, occlusion)
        attribute(wire.a.aShelter, 2, 0, 0)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
        gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0)
        for (const location of Object.values(wire.a)) gl.disableVertexAttribArray(location)

        // Advect minute optical highlights over selected physical conductors.
        // Their depth is tested against the solid coil, including every crossing.
        for (let i = 0; i < 9; i++) {
          const phase = (frame.time * (.014 + .002 * (i % 4)) + .062 + i * .1379) % 1
          const at = phase * segments, row = Math.floor(at)
          const lane = tracerLanes[i]
          const start = (row * (lanes + 1) + lane) * 11, next = start + 11 * (lanes + 1)
          const mix = at - row
          for (let j = 0; j < 6; j++) {
            const k = j < 3 ? j : j + 3
            tips[i * 8 + j] = mesh.vertices[start + k] + mix * (mesh.vertices[next + k] - mesh.vertices[start + k])
          }
          tips[i * 8 + 6] = phase
          tips[i * 8 + 7] = Math.pow(.5 + .5 * Math.sin(frame.time * (.44 + .09 * i) + i * 1.22), 2)
        }
        use(glints)
        gl.uniform2f(glints.u.uScale, 2 * camera.scale * side / width, 2 * camera.scale * side / height)
        gl.uniformMatrix3fv(glints.u.uRotation, false, matrix)
        gl.bindBuffer(gl.ARRAY_BUFFER, particles)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, tips)
        attribute(glints.a.aPosition, 3, 32, 0)
        attribute(glints.a.aTangent, 3, 32, 12)
        attribute(glints.a.aUV, 2, 32, 24)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
        gl.depthMask(false)
        gl.drawArrays(gl.POINTS, 0, 9)
        gl.depthMask(true)
        gl.disable(gl.BLEND)
        for (const location of Object.values(glints.a)) gl.disableVertexAttribArray(location)
      },
      destroy,
    }
  } catch {
    destroy()
    return null
  }
}
