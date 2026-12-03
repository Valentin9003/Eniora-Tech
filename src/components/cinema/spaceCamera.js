// The GPU and the hit map both use this camera. XY and radii are in viewport
// heights, so an orbit stays circular on wide monitors and portrait phones.
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const lerp = (a, b, f) => a + (b - a) * f
const ease = v => v*v*(3-2*v)
const smoothstep = (a, b, x) => ease(clamp((x-a)/(b-a)))

const keys = [0, .235, .49, .745, 1]
// Each keyframe is x, y, radius and projected inclination/roll in radians.
// The opening coordinates match the original panorama. At the paired-galaxy
// waypoint the cores approach from opposite sides of their shared tidal tail.
const wide = [
  [[.49,.21,.038,0], [.715,.48,.091,-.18], [.87,.78,.119,0], [.85,.164,.385,-.39], [.474,.682,.263,.39]],
  [[.79,.225,.052,0], [.83,.65,.048,-.37], [.225,.78,.067,.18], [.50,.435,.64,.42], [.15,.19,.18,-.54]],
  [[.18,.24,.032,0], [.84,.74,.040,.29], [.85,.19,.049,-.24], [.365,.54,.47,-.41], [.69,.395,.355,.62]],
  [[.62,.39,.073,0], [.16,.26,.044,-.55], [.235,.755,.097,.36], [.81,.23,.22,.70], [.84,.76,.13,-.22]],
  [[.22,.66,.046,0], [.82,.20,.057,-.34], [.84,.76,.081,-.12], [.57,.47,.65,-.08], [.18,.20,.31,.66]],
]
const portrait = [
  [[.155,.245,.038,0], [.52,.43,.091,-.18], [.76,.77,.119,0], [.80,.166,.385,-.39], [.17,.66,.263,.39]],
  [[.80,.21,.052,0], [.77,.69,.048,-.37], [.20,.82,.067,.18], [.39,.43,.56,.42], [.17,.16,.18,-.54]],
  [[.16,.18,.032,0], [.79,.80,.040,.29], [.83,.16,.049,-.24], [.34,.55,.315,-.41], [.70,.38,.275,.62]],
  [[.59,.38,.073,0], [.20,.21,.044,-.55], [.22,.77,.097,.36], [.82,.17,.22,.70], [.84,.74,.13,-.22]],
  [[.18,.71,.046,0], [.79,.16,.057,-.34], [.82,.80,.081,-.12], [.50,.47,.55,-.08], [.16,.22,.26,.66]],
]
const openingTheater = [[.20,.25],[.54,.47],[.79,.78],[.82,.17],[.22,.69]]
const depth = [.61,.83,1.52,.32,.51]
const atmosphere = [
  [0,0,0,0],     // quiet opening
  [1,0,0,0],     // outer spiral and embedded debris
  [0,1,0,0],     // tidal encounter
  [0,0,1,0],     // stellar nursery
  [0,0,0,1],     // deep spiral
]
const skyPath = [[0,0,1,0],[.65,-.24,.85,.20],[1.37,-.44,1.1,-.31],[1.87,.16,.71,.29],[2.68,-.59,.82,-.22]]
const aspectRatios = [[.55,.74],[.29,.63],[.70,.56],[.50,.68],[.87,.36]]
const mixRow = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t))

// Keep the center of a distant companion in frame during a foreground closeup.
function softEdge(value, limit) {
  if (value >= 0 && value <= 1) return limit + (1-2*limit)*value
  return value < 0 ? limit / (1-value*3) : 1-limit/(1+(value-1)*3)
}

export function projectSpace(frame, width, height) {
  const { time, yaw, pitch, compact, focus, immersive = 0 } = frame
  const scroll = clamp(frame.scroll || 0)
  const aspect = width / Math.max(1, height)
  let left = 0
  while (left < keys.length-2 && scroll > keys[left+1]) left++
  const right = left+1
  const blend = ease(clamp((scroll-keys[left])/(keys[right]-keys[left])))
  const weights = mixRow(atmosphere[left],atmosphere[right],blend)
  const travel = mixRow(skyPath[left],skyPath[right],blend)
  const shapes = mixRow(aspectRatios[left],aspectRatios[right],blend)
  const path = compact ? portrait : wide
  const objects = path[left].map((body,i) => {
    let start = body
    if (left === 0 && !compact && immersive) {
      start = [lerp(body[0],openingTheater[i][0],immersive),lerp(body[1],openingTheater[i][1],immersive),body[2],body[3]]
    }
    return mixRow(start,path[right][i],blend)
  })
  const horizon = smoothstep(0,1,focus)*(1-smoothstep(1,2,focus))
  const planet = smoothstep(1,2,focus)
  const zoom = 1 + .48*horizon + .47*planet + .018*Math.sin(time*.087)
  const scaleFit = compact ? Math.min(1,aspect*1.12) : 1
  const gx = (yaw*.051 + .008*Math.sin(time*.117)+.0055*Math.sin(time*.187+.4))*Math.min(1,aspect)
  const gy = (pitch*.035 + .008*Math.cos(time*.133)+.0055*Math.sin(time*.158+.7) + scroll*.020)*Math.min(1,aspect)
  const pivotX = lerp(objects[1][0],objects[2][0],planet)
  const pivotY = lerp(objects[1][1],objects[2][1],planet)
  const aimX = compact ? .5 : lerp(.72,.52,immersive)
  const aimY = compact ? .49 : lerp(.50,.51,immersive)
  const shiftX = (objects[2][0]-aimX)*planet + (objects[1][0]-aimX)*horizon
  const shiftY = (objects[2][1]-aimY)*planet + (objects[1][1]-aimY)*horizon
  const planes = objects.map(([cx,cy,r,roll],i) => {
    let x = (cx-pivotX)*zoom+pivotX-shiftX+gx*depth[i]*zoom/aspect
    let y = (cy-pivotY)*zoom+pivotY-shiftY+gy*depth[i]*zoom
    const isFocal = i===1 ? horizon : i===2 ? planet : 0
    const hold = Math.max(planet,horizon)-isFocal
    if (hold>0) {
      x = lerp(x,softEdge(x,.065),hold)
      y = lerp(y,softEdge(y,.062),hold)
    }
    const growth = i===1 ? 1+.15*horizon : i===2 ? 1+(compact ? .31 : .55)*planet : 1
    return [x*aspect,y,r*scaleFit*zoom*growth,roll]
  })
  // Invert the focal camera for sampling the distant star vault.
  const bgx = pivotX*aspect*(1-1/zoom)+shiftX*aspect/zoom - gx*.14
  const bgy = pivotY*(1-1/zoom)+shiftY/zoom - gy*.14
  return {
    planes, weights, shapes,
    vault:[travel[0]+bgx,travel[1]+bgy,travel[2]/zoom,travel[3]],
    gaze:[gx,gy],
  }
}

const bodyKeys = ['sun','horizon','planet','galaxy','galaxy']
export function hitTargets(planes, width, height, frame) {
  const list = []
  function push(body, x, y, r, part) {
    if (x < 0 || y < 0 || x > width || y > height) return
    list.push({body, x, y, r: Math.max(10,r), ...(part ? {part} : {})})
  }
  for (const [i, plane] of planes.entries()) {
    const [cx,cy,radius,roll] = plane
    const x = cx*height
    const y = cy*height
    const r = radius*height
    const hitScale = i >= 3 ? .37 : i === 1 ? 1.38 : 1.06
    push(bodyKeys[i], x, y, r*hitScale, i === 2 ? 'planet' : undefined)
    if (i === 2) {
      // Project the satellite from the same orbital phase and plane as the
      // fragment shader. Its far-side passages disappear behind the planet.
      const activity = frame.activity?.planet ?? -1
      const phase = frame.time*.318+3.70+smoothstep(0,1,activity)*2*Math.PI
      const ox = Math.cos(phase)*1.63
      const oy = Math.sin(phase)*.38
      const moonRadius = .195
      if (Math.sin(phase) < 0 && Math.hypot(ox,oy) < 1) continue
      const tilt = -.39-roll
      const mx = x + r*(Math.cos(tilt)*ox-Math.sin(tilt)*oy)
      const my = y + r*(Math.sin(tilt)*ox+Math.cos(tilt)*oy)
      push('planet', mx, my, r*moonRadius, 'moon')
    }
  }
  return list
}
