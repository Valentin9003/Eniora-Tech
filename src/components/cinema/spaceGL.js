import { projectSpace, hitTargets } from './spaceCamera.js'
import { fragmentSource, vertexSource } from './celestialShader.js'

function seededRandom(seed) {
  let value = seed
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
}

function noiseMap(size) {
  const random = seededRandom(294107)
  return Uint8Array.from({ length: size * size }, () => random() * 256)
}

// A seamless linear-light star atlas avoids per-pixel cell searches. Small
// stars receive a subpixel footprint; a few guide stars have diffraction rays.
function starMap(size) {
  const random = seededRandom(161973)
  const data = new Uint8Array(size * size * 4)
  const count = Math.round(size * size / 210)
  for (let i = 0; i < count; i++) {
    const x = random() * size
    const y = random() * size
    const magnitude = random() ** 3.7
    const guide = i % 113 === 0
    const radius = guide ? 7 : 2
    const warmth = random()
    const red = warmth > .70 ? 1 : .72 + warmth * .24
    const green = .77 + (1 - Math.abs(warmth - .5) * 2) * .22
    const blue = 1.1 - warmth * .48
    const peak = guide ? 1.4 : .085 + .96 * magnitude
    for (let row = -radius; row <= radius; row++) {
      for (let column = -radius; column <= radius; column++) {
        const px = Math.floor(x) + column
        const py = Math.floor(y) + row
        const dx = px + .5 - x
        const dy = py + .5 - y
        let light = Math.exp(-(dx*dx + dy*dy) / (.20 + .65*magnitude))
        if (guide) {
          light += .14 * Math.exp(-Math.hypot(dx, dy) * .58)
          light += .10 * (Math.exp(-Math.abs(dx)*4.8 - Math.abs(dy)*.46)
                        + Math.exp(-Math.abs(dy)*4.8 - Math.abs(dx)*.46))
        }
        const offset = 4 * (((py + size) % size) * size + (px + size) % size)
        const sample = 255 * light * peak
        data[offset] = Math.min(255, data[offset] + red * sample)
        data[offset + 1] = Math.min(255, data[offset + 1] + green * sample)
        data[offset + 2] = Math.min(255, data[offset + 2] + blue * sample)
        data[offset + 3] = 255
      }
    }
  }
  return data
}

export function createSpaceGL(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false, antialias: false, depth: false, stencil: false,
    preserveDrawingBuffer: false, powerPreference: 'low-power',
  })
  if (!gl) return null

  const shaders = []
  const textures = []
  let program
  let triangle
  function destroy() {
    textures.forEach(texture => gl.deleteTexture(texture))
    shaders.forEach(shader => gl.deleteShader(shader))
    if (triangle) gl.deleteBuffer(triangle)
    if (program) gl.deleteProgram(program)
  }

  try {
    function compile(type, source) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('Shader allocation failed')
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
      return shader
    }
    const vertex = compile(gl.VERTEX_SHADER, vertexSource)
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource)
    program = gl.createProgram()
    if (!program) throw new Error('Program allocation failed')
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    triangle = gl.createBuffer()
    if (!triangle) throw new Error('Vertex buffer allocation failed')
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const names = ['uNoise', 'uStars', 'uSize', 'uLook', 'uPlay', 'uView', 'uBodies[0]', 'uRoute', 'uVault', 'uShapes', 'uActivity']
    const uniforms = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)]))
    let cssWidth = 1
    let cssHeight = 1
    let targets = []

    function sample(unit, location, size, format, bytes) {
      const texture = gl.createTexture()
      if (!texture) throw new Error('Texture allocation failed')
      textures.push(texture)
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
      gl.texImage2D(gl.TEXTURE_2D, 0, format, size, size, 0, format, gl.UNSIGNED_BYTE, bytes)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniform1i(location, unit)
    }
    sample(0, uniforms.uNoise, 128, gl.LUMINANCE, noiseMap(128))
    sample(1, uniforms.uStars, 512, gl.RGBA, starMap(512))

    return {
      resize(width, height, dpr) {
        cssWidth = width
        cssHeight = height
        const w = Math.max(1, Math.round(width * dpr))
        const h = Math.max(1, Math.round(height * dpr))
        if (canvas.width !== w) canvas.width = w
        if (canvas.height !== h) canvas.height = h
        gl.viewport(0, 0, w, h)
        gl.uniform2f(uniforms.uSize, w, h)
      },
      draw(frame) {
        const { time, yaw, pitch, focus, impulse, comet, compact, scroll, immersive = 0, activity = {} } = frame
        const camera = projectSpace(frame, cssWidth, cssHeight)
        gl.uniform2f(uniforms.uLook, yaw, pitch)
        gl.uniform4f(uniforms.uPlay, time, compact ? 1 : 0, focus, impulse)
        gl.uniform4f(uniforms.uView, comet, scroll, immersive, 0)
        gl.uniform4fv(uniforms['uBodies[0]'], camera.planes.flat())
        gl.uniform4fv(uniforms.uRoute, camera.weights)
        gl.uniform4fv(uniforms.uVault, camera.vault)
        gl.uniform2fv(uniforms.uShapes, camera.shapes)
        gl.uniform4f(uniforms.uActivity, activity.sun ?? -1, activity.horizon ?? -1, activity.planet ?? -1, activity.galaxy ?? -1)
        targets = hitTargets(camera.planes, cssWidth, cssHeight, frame)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
      getTargets: () => targets,
      destroy,
    }
  } catch {
    destroy()
    return null
  }
}
