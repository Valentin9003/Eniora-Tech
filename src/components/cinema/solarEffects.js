// Project a rotating, advected photosphere onto the stellar disc. Its long
// filaments and tiny convection cells have separate velocities. A tap then
// releases a finite parcel of material from the selected active region.
const TAU = Math.PI * 2
const ATLAS_W = 512, ATLAS_H = 256
const maskX = ATLAS_W - 1, maskY = ATLAS_H - 1
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = t => t * t * (3 - 2 * t)
let atlas

function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const rand = generator(1963)
const lattice = Float32Array.from({ length: 65536 }, rand)

function noise(x, y, cells, seed) {
  const px = x * cells, py = y * cells
  const ix = Math.floor(px), iy = Math.floor(py)
  const X = (ix % cells + cells) % cells, Y = (iy + seed) & 255
  const nx = (X + 1) % cells, ny = (Y + 1) & 255
  const fx = smooth(px - ix), fy = smooth(py - iy)
  return mix(mix(lattice[Y * 256 + X], lattice[Y * 256 + nx], fx),
    mix(lattice[ny * 256 + X], lattice[ny * 256 + nx], fx), fy)
}

function photosphereAtlas() {
  if (atlas) return atlas
  const heat = new Uint8Array(ATLAS_W * ATLAS_H), threads = new Uint8Array(heat.length)
  for (let y = 0; y < ATLAS_H; y++) {
    for (let x = 0; x < ATLAS_W; x++) {
      const u = x / ATLAS_W, v = y / ATLAS_H, index = y * ATLAS_W + x
      const broad = noise(u, v * .55, 8, 21)
      const eddy = noise(u + .075 * broad, v * .52, 28, 3)
      const warpX = u + .055 * broad + .020 * eddy
      const warpY = v * .54 - .090 * broad + .017 * eddy
      const weave = noise(warpX, warpY, 42, 92)
      const fine = noise(warpX + .006 * weave, warpY + .011 * eddy, 108, 19)
      const lanes = Math.abs(2 * noise(warpX, warpY + .009 * fine, 165, 33) - 1)
      const grain = noise(u + .02 * eddy, v * .53, 237, 141)
      const umbra = smooth(clamp((.33 - broad) * 3.8)) * smooth(clamp((.49 - eddy) * 4.9))
      const texture = .28 * broad + .24 * eddy + .23 * weave + .17 * lanes + .08 * grain
      heat[index] = 255 * clamp(.03 + 1.02 * texture - umbra * .62)
      const curl = Math.sin(TAU * (warpY * 27 + 2.8 * broad + 1.37 * weave + .47 * fine))
      threads[index] = 255 * clamp(.21 + .22 * fine + (.18 + .35 * eddy) * (.5 + .5 * curl) ** 3)
    }
  }
  atlas = { heat, threads }
  return atlas
}

function surface(canvas, w) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, w)
  if (!canvas.ownerDocument) return new canvas.constructor(w, w)
  const el = canvas.ownerDocument.createElement('canvas')
  el.width = el.height = w
  return el
}

function discProjection(canvas, size) {
  const img = surface(canvas, size), c = img.getContext('2d'), image = c.createImageData(size, size)
  const stride = Math.ceil(size * size * .806 + size * 4)
  const pixels = new Uint32Array(stride), rows = new Uint16Array(stride)
  const longitudes = new Float32Array(stride), lighting = new Float32Array(stride)
  let count = 0
  const center = size * .5, radius = center - 1.5
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + .5 - center) / radius, y = (j + .5 - center) / radius, d = x * x + y * y
      const alpha = clamp((1 - Math.sqrt(d)) * radius + .5)
      if (alpha <= 0) continue
      const z = Math.sqrt(Math.max(0, 1 - d)), tilt = -.17
      const tx = x + tilt * y, ty = (y - tilt * x) * .985
      const lon = Math.atan2(tx,z) / TAU + .50
      rows[count] = clamp(Math.round((Math.asin(clamp(ty, -1, 1)) / Math.PI + .5) * ATLAS_H), 0, maskY)
      longitudes[count] = lon * ATLAS_W
      const p = (j * size + i) * 4
      pixels[count] = p
      lighting[count] = .64 + .36 * z ** .52
      image.data[p + 3] = Math.round(255 * alpha)
      count++
    }
  }
  return { img, c, image, count, pixels, rows, longitudes, lighting,
    heatShifts: new Float32Array(ATLAS_H), strandShifts: new Float32Array(ATLAS_H) }
}

function paintPhotosphere(disc, t) {
  const { heat, threads } = photosphereAtlas()
  const { heatShifts, strandShifts, rows, pixels, longitudes, lighting, image, count } = disc
  for (let row = 0; row < ATLAS_H; row++) {
    const lat = (row / ATLAS_H - .5) * Math.PI
    heatShifts[row] = 41 + t * (1.02 + 1.35 * Math.cos(lat)) + .8 * Math.sin(row * .066 + t * .75)
    strandShifts[row] = 40 + t * (2.5 + Math.cos(lat) * 1.7) + 1.8 * Math.sin(row * .07 - t * .60)
  }
  const out = image.data
  for (let i = 0; i < count; i++) {
    const row = rows[i], lon = longitudes[i], index = row * ATLAS_W, at = pixels[i]
    const u = lon + heatShifts[row], v = lon + strandShifts[row]
    const ix = Math.floor(u), jx = Math.floor(v)
    const h = mix(heat[index + (ix & maskX)], heat[index + ((ix + 1) & maskX)], u - ix) / 255
    const s = mix(threads[index + (jx & maskX)], threads[index + ((jx + 1) & maskX)], v - jx) / 255
    const value = clamp((h * .84 + s * .40 - .11) * 1.50), light = lighting[i]
    out[at] = (151 + 116 * Math.min(1, value * 2)) * (.92 + light * .08)
    out[at + 1] = (34 + 213 * value) * light
    out[at + 2] = (5 + 154 * value * value) * light
  }
  disc.c.putImageData(image, 0, 0)
}

function halo(ctx, x, y, radius, colors) {
  const g = ctx.createRadialGradient(x,y,0,x,y,radius)
  for (const [stop,color] of colors) g.addColorStop(stop,color)
  ctx.fillStyle = g
  ctx.fillRect(x-radius, y-radius, 2*radius, 2*radius)
}
function rgba(r,g,b,a) { return 'rgba('+r+','+g+','+b+','+clamp(a)+')' }

// A small emissive volume slice. Optical depth, edge and filaments are
// independent fields so adjacent billows can fade into one turbulent volume.
function makePlasma(canvas, index) {
  const size=112, image=surface(canvas,size), c=image.getContext('2d')
  const buffer=c.createImageData(size,size), seed=index*29
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const x=(i+.5)/size, y=(j+.5)/size, dx=(x-.5)*2, dy=(y-.5)*2
    const large=noise(x+.14*index,y,4,seed+52)
    const warp=noise(x+.23*large,y-.15*large,10,seed+5)
    const fine=noise(x+.06*warp,y+.08*large,28,seed+27)
    const rough=noise(x+.025*fine,y,73,seed+4)
    const radius=Math.hypot(dx,dy)
    const border=1-radius+(large-.5)*.66+(warp-.5)*.21
    const depth=smooth(clamp(border*2.3))
    const ridge=(1-Math.abs(2*warp-1))**2.7
    const filaments=(.5+.5*Math.cos(17*dy+19*large+6.3*fine))**5
    const hot=clamp(.04+.32*large+.20*fine+.23*ridge+.29*filaments)
    const alpha=depth*clamp((large*.40+warp*.30+fine*.20+rough*.10-.19)*2.20)
    const k=4*(j*size+i)
    buffer.data[k]=160+95*hot
    buffer.data[k+1]=21+149*hot**1.48
    buffer.data[k+2]=7+55*hot**2
    buffer.data[k+3]=Math.round(255*alpha)
  }
  c.putImageData(buffer,0,0)
  return image
}

function gasAt(ctx, texture, x, y, length, width, angle, opacity) {
  if(opacity<.008)return
  ctx.save()
  ctx.globalAlpha=clamp(opacity)
  ctx.translate(x,y);ctx.rotate(angle)
  ctx.drawImage(texture,-length/2,-width/2,length,width)
  ctx.restore()
}

function quietCorona(ctx, time, gas) {
  // Faint coronal plasma folds back into the surface. Activity rises and
  // vanishes locally instead of making uniformly spaced loops around the disc.
  for (let i=0; i<5; i++) {
    const clock=time*(.29+i*.037)+i*2.53
    const active=(.5+.5*Math.sin(clock))**2.3
    if(active<.035)continue
    const a=i*2.50-.52+.10*Math.sin(clock*.6+i)
    const lift=(.16+.16*Math.sin(i*1.5)**2)*active
    ctx.save()
    ctx.rotate(a)
    gasAt(ctx,gas[i%gas.length],1+.24*lift,.04,.18+lift,.17+.14*active,.3,active*.98)
    for(let j=0;j<3;j++) {
      const foot=.982+j*.006, w=.065+.018*j, top=1+lift*(.89+j*.1)
      ctx.beginPath();ctx.moveTo(foot,-w)
      ctx.bezierCurveTo(top-.01,-w*.75,top+.06*active,.09+active*.10,1.027+j*.008,.13+j*.014)
      ctx.lineWidth=.012+j*.002
      ctx.strokeStyle=rgba(255,128+22*j,43+15*j,active*(.33+.10*j))
      ctx.stroke()
    }
    ctx.restore()
  }
}

function makeEruption(seed, family, angle, distance, frame, still) {
  const random = generator(seed)
  const particles = Array.from({length:45}, () => ({
    delay:random()*.55, cross:random()*2-1, speed:.57+.58*random(),
    radius:.008 + .022 * random()**2, phase:random()*TAU, life:.8+random()*.48,
  }))
  return { angle, family, at:frame.time, until:performance.now()+660, still,
    foot:clamp(distance,.27,.90), lean:(random()<.5?-1:1)*(.20+.37*random()),
    length:2.1+.43*random(), basePhase:TAU*random(), particles }
}

// A radial section through a rising filament. Rope, fan and hooked jet have
// their own expansion laws and field-line pitch. Units are stellar radii.
function plumeSpine(e, s, age, reach) {
  const gain = smooth(clamp(age / 1.25)), wave = Math.sin(Math.PI*s)
  const release = smooth(clamp((age-1.48) / 1.85))
  const start = .92 + .58 * release
  const head = Math.min(e.length * (1 - Math.exp(-age * 1.35)) + .21*release, reach)
  let x = start + Math.max(0, 1 + head - start) * s
  let y = e.lean * gain * s**1.6
  let w
  if (e.family === 0) {
    y += .39 * Math.sin(1.7*Math.PI*s - .4) * gain*s
    w = .07 + (.26 + release*.13) * wave**.76
  } else if (e.family === 1) {
    y += .13 * Math.sin(s * 6.1 + e.basePhase + age*.8) * gain*s
    w = .05 + (.31 * s + .20 * wave) * gain
  } else {
    x -= 4.6 * Math.max(0, s - .58)**2 * gain
    y += (Math.sign(e.lean) * 1.22 * s**2 + .46*Math.sin(Math.PI*s)) * gain*s
    w = .07 + (.12 + .12*gain) * wave**.87
  }
  return { x, y, w:w * (.22 + .78*gain) }
}

function drawEruption(ctx, e, age, reach, detail, gas) {
  if (age<=0 || age>4.4) return
  const fade = smooth(clamp((4.4 - age)/2.1)), grow = smooth(clamp(age/.33))
  const ignition = Math.exp(-age*2.1)
  ctx.save()
  ctx.rotate(e.angle)
  ctx.globalCompositeOperation='lighter'
  // The flash begins at the actual picked surface location. Plasma then
  // streams over the limb into its ejection. It never blanks the page.
  halo(ctx,e.foot,0,.24+.5*Math.min(1,age*2.3),[
    [0,rgba(255,248,193,.88*ignition)], [.24,rgba(255,184,47,.70*ignition)],
    [.56,rgba(243,71,19,.44*ignition)], [1,'rgba(230,64,14,0)'],
  ])
  ctx.lineCap='round'
  const amplitude=grow*fade
  if (amplitude>.008) {
    const attach=Math.exp(-Math.max(0,age-.65)*2)
    const footWidth=.16+.1*grow
    ctx.beginPath()
    ctx.moveTo(e.foot,0)
    ctx.bezierCurveTo(e.foot+.14, -footWidth, 1.04, .07, 1.16, e.lean*.09)
    ctx.strokeStyle=rgba(255,180,74,attach*.86*smooth(clamp((age-.055)*5)))
    ctx.lineWidth=.024+.036*attach
    ctx.stroke()

    const n=19
    const path=Array.from({length:n+1},(_,i)=>plumeSpine(e,i/n,age,reach))
    const tail=path[n]
    const cool=smooth(clamp((age-1.20)/2.55))
    // The body of the ejection is luminous, rolling gas. Different pieces
    // peel off the launch site, billow, and slow down as they expand.
    const billows=detail<.65 ? 17 : 27
    ctx.globalCompositeOperation='source-over'
    for (let j=0;j<billows;j++) {
      const p=e.particles[j], k=(j+.25)/billows
      const u=clamp(k+.025*Math.sin(age*1.7+p.phase))
      const lift=clamp(age*2.5-.24*k)
      const pos=plumeSpine(e,u,age,reach)
      let lateral=Math.sin(p.phase + age*(1.35+k*.86))*pos.w*(.32+.33*k)
      if(e.family===1 && j%5!==0) lateral += (j%2===0?1:-1) * (.18 + .68*k) * smooth(clamp((k-.18)/.63)) * grow
      const inhale=1+.30*Math.sin(4.3*k+p.phase*.66+age*1.5)
      const size=(.28+(.50+.19*cool)*k+1.00*pos.w)*inhale
      const density=amplitude*lift*(.69+.34*p.life)*clamp((1-cool)+cool*u*1.45)
      gasAt(ctx,gas[j%gas.length],pos.x,pos.y+lateral,
        size*(.80+.24*p.speed),size*(.66+.22*cool),e.lean+k*1.63+p.phase*.33+age*(.36+.22*k),density*.96)
    }
    ctx.globalCompositeOperation='lighter'
    const gradient=ctx.createLinearGradient(.88,0,Math.max(1.1,tail.x+.03),tail.y)
    gradient.addColorStop(0,rgba(255,157,69,.17*amplitude*(1-cool)))
    gradient.addColorStop(.35,rgba(255,88,28,.18*amplitude*(1-cool)))
    gradient.addColorStop(.80,rgba(245,65,24,.15*amplitude*(1-cool)))
    gradient.addColorStop(1,rgba(255,119,42,.08*amplitude*(1-cool)))
    // Wrapped, uneven sheets leave dark gaps between the brighter strands.
    ctx.beginPath()
    for(let i=0;i<=n;i++) {
      const p=path[i], point=p.y-p.w*(.75+.20*Math.sin(i*.71+age*2.1))
      if (!i)ctx.moveTo(p.x,point)
      else ctx.lineTo(p.x,point)
    }
    for(let i=n;i>=0;i--) {
      const p=path[i]
      ctx.lineTo(p.x,p.y+p.w*(1+.15*Math.sin(i*.8-age)))
    }
    ctx.closePath()
    ctx.fillStyle=gradient
    ctx.fill()
    const strandCount=detail<.65?4:7
    for(let j=0;j<strandCount;j++) {
      const k=j/(strandCount-1), seed=e.particles[j+9], phase=e.basePhase+seed.phase
      const travel=age*.67 + k*1.4
      const end=Math.floor(n*(.57+.35*seed.speed)) - Math.floor((1-clamp(age*2.3-k*.58))*8)
      const start=Math.floor((n*.29*k+n*.47*cool)*(.72+.23*seed.speed))
      ctx.beginPath()
      for(let i=start;i<=end;i++) {
        const s=i/n, p=path[i]
        let twist=.65*seed.cross+.46*Math.sin(phase+(2.7+seed.speed*2.1)*s-age*.81)+.12*Math.sin(s*8+phase+age*.55)
        if (e.family===1)twist=(k-.5)*1.75+.24*twist+Math.sign(k-.45)*1.22*smooth(clamp((s-.18)/.63))
        const y=p.y + p.w*twist + .046*Math.sin(s*12+phase-age*2)*s*amplitude
        if(i===start)ctx.moveTo(p.x,y);else ctx.lineTo(p.x,y)
      }
      const bright=.5+.5*Math.cos(phase-age*1.15)
      ctx.strokeStyle=rgba(255,Math.round(94+bright*105),Math.round(32+bright*73),(.28+.42*bright)*amplitude*(1-.80*cool))
      ctx.lineWidth=.009+.013*bright
      ctx.stroke()
      // Knots of fresh material run along the streaming field lines.
      const s=travel-Math.floor(travel)
      const p=path[Math.min(end,Math.floor(s*n))]
      const knot=p.y+p.w*(.55*seed.cross+.38*Math.sin(phase+s*4-age*.81))
      ctx.beginPath();ctx.arc(p.x,knot,.014+.022*bright,0,TAU)
      ctx.fillStyle=rgba(255,203,112,amplitude*bright*.66*(1-.6*cool));ctx.fill()
    }

    // A coronal arch inflates at the launch site. The ejecta overtakes
    // it while the arch contracts and cools back into the photosphere.
    const lift=(1-Math.exp(-age*2.7))*(.22+.47*Math.exp(-Math.max(0,age-1)*1.1))
    const archAlpha=amplitude*Math.exp(-Math.max(0,age-.63)*1.45)
    for(let j=0;j<4;j++){
      const d=.18+j*.018, h=lift*(1+.11*j)
      ctx.beginPath();ctx.moveTo(.98,-d)
      ctx.bezierCurveTo(1+h,-.54-j*.016,1+h,.44+j*.035,.98,d*.95)
      ctx.lineWidth=.02+j*.004
      ctx.strokeStyle=rgba(255,177+j*12,75+j*10,archAlpha*(.91-j*.15))
      ctx.stroke()
    }

    if(age>.53){
      const flight=age-.53
      for(const particle of e.particles){
        const u=(flight-particle.delay)*particle.speed/1.75
        if(u<0 || u>particle.life)continue
        const life=Math.sin(Math.PI*clamp(u/particle.life))**.6
        const along=clamp(.34+u*.82)
        const p=plumeSpine(e,along,age,reach)
        const px=p.x + u*.18*Math.cos(particle.phase)
        const py=p.y + particle.cross*(.13+.59*u) + .11*u*Math.sin(particle.phase+u*5)
        const r=particle.radius*(.86+u*.72)
        ctx.beginPath()
        ctx.ellipse(px,py,r*1.8,r,e.lean+.21*particle.cross,0,TAU)
        ctx.fillStyle=rgba(255,140+Math.round(67*life),62,amplitude*life*.84)
        ctx.fill()
      }
    }
  }
  ctx.restore()
}

function availableReach(sun, field, angle) {
  if (!field) return 2.6
  const x=Math.cos(angle), y=Math.sin(angle), pad=sun.r*.20
  const bx=x>0 ? field.x+field.w-pad : field.x+pad
  const by=y>0 ? field.y+field.h-pad : field.y+pad
  const alongX=Math.abs(x)<.001 ? Infinity : (bx-sun.x)/x
  const alongY=Math.abs(y)<.001 ? Infinity : (by-sun.y)/y
  return clamp(Math.min(alongX,alongY)/sun.r-1,.50,2.7)
}

export function createSolarEffects(canvas) {
  let disc=null, gas=null, density=1, textureTick=-1, serial=0
  let events=[]
  function resize(_w,_h,dpr=1){density=clamp(dpr,.5,3)}
  function hit(x,y,frame,sun,still=false) {
    const dx=x-sun.x, dy=y-sun.y, norm=Math.hypot(dx,dy)/Math.max(1,sun.r)
    if (norm>Math.max(1.45,22/sun.r)) return false
    const seed=Math.imul(++serial,747796405) ^ Math.round((dx+dy*11)*677)
    const angle=norm>.12?Math.atan2(dy,dx):generator(seed)()*TAU
    if(events.length>=3)events.shift()
    events.push(makeEruption(seed, (serial-1)%3, angle, norm, frame, still))
    return true
  }

  function draw(ctx,frame,sun) {
    const {x,y,r}=sun
    if (r<=0) return
    const time=frame.time, detail=frame.detail??1
    const pixels=clamp(Math.ceil((2*r*density+4)/16)*16,48,448)
    if(!disc || pixels>disc.img.width || pixels<disc.img.width*.53){
      disc=discProjection(canvas,pixels);textureTick=-1
    }
    const tick=Math.floor(time*(pixels>272?8:12))
    if (tick!==textureTick) {paintPhotosphere(disc,time);textureTick=tick}
    ctx.save()
    ctx.translate(x,y);ctx.scale(r,r)
    halo(ctx,0,0,2.95,[[0,'rgba(255,165,75,.72)'],[.31,'rgba(255,149,41,.42)'],
      [.44,'rgba(238,102,31,.18)'],[.69,'rgba(209,76,26,.048)'],[1,'rgba(194,66,14,0)']])
    if (!gas) gas=Array.from({length:4},(_,i)=>makePlasma(canvas,i))
    quietCorona(ctx,time,gas)
    ctx.drawImage(disc.img,-1,-1,2,2)
    events=events.filter(e=>e.still ? performance.now()<e.until : time-e.at<4.4)
    for (const event of events) {
      const age=event.still ? .85 : Math.max(.03,time-event.at)
      drawEruption(ctx,event,age,availableReach(sun,frame.field,event.angle),detail,gas)
    }
    ctx.restore()
  }
  return {resize,draw,hit,destroy(){events=[];disc=null;gas=null}}
}
