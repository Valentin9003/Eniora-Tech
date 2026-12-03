import { createSolarEffects } from './solarEffects.js'

const TAU = Math.PI * 2
const RAD = Math.PI / 180
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const blend = (a, b, t) => a + (b - a) * t
const smooth = t => t * t * (3 - 2 * t)
const wrap = (x, max) => (x % max + max) % max

// A 0.5° land mask, derived from the public-domain Natural Earth 1:10m coastline
// via QGIS's world_map. RLE stores ocean/land runs; countries have no borders.
const LAND = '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/wAQKIsYq0v/ABAnjBesGwYq/wAQJ40VrRUBAg0l/wARJo0VrhMTI/8AEiWOE7ARFQYBG/8BEiSQELERFwQBHP8AEhsBCZEGugkgAgIb/wATHAMElAHABSIBAwEBGf8AEh7/AIkYLQLjHv8AhQMDFS8C4SD/AIoVMALgIf8AihQxAQEB3SH/AIsUMQPdIP8AjRIzAwIC2B//AJAGAQU2CNgc/wCWAT4H2hX/ANoG2xf/ANoF2xb/ANwE2hf/AJ8BPAPbEv8ApAgvAgEF3QEBD/8ApQcuBt8BARP/AKMFLwXgAQEQAgH/AKMFLgXgAgEQ/wCnAy0GFQHOD/8A1gjkD/8A1AfkAQEBAQ7/ANMH5g7/ANUI5wz/ANYH5QIBDP8A1gbmEP8A/wDDEv8A/wC+AQEBAQ//AP8AwBH/AP8AwRD/AP8Awg//ABIBAQH/AK4BAQ3/AP8AwgEBDP8A/wDGC/8A/wDGAQEK/wD/AMkJEgT/AP8AsAECCAEBEQH/AP8AtgEBAwEBAQL/AP8AygEBAQEE/wD/AMgCAQICBf8A/wDLAgEFOwL/AP8AjgsBATcB/wD/AJABAQL/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/ADsB/wD/ALwB/wD/AP8A/wD/AP8A/wD/AGsB/wD/ANkBAQP/AP8AyQL/AP8AygECBAIB/wD/AMUCAgP/AP8AywT/AP8AzQX/ADUB/wCSAQIEAQEBAeEKWgkKCCAHAgH/ADoBAgXhAQMMOwEIIgEBAwsPBwYXLAH/BAED5gsCBTI8AwcDMP8AJgEDA90BASgffQIC/wAoA9c3Eoj/ACUFAQEFAbsDDDoSkQECAwL/AAsEBggBAb0FCjsPo/wBBgUCDJ0BIQoCPA6o/wAFAgILfwEFAQYBAgEHAQUBBAEFAQgCCEkKsfgDBQUCC28CBAIODQIOBAMCAgZTBrMBCfIJAQ1lAwMDDYgGw+gFAQgCDGSdB8ixBzMBAgIEDWKeAgECyK0DFQEEAikOXAECoALMrg0CAgEFAgYDAQoDBgMBAQcRAQJYpgHHhQEFBSQEASQCCQIeUAEJ/wBrAQGOBAwCBAITTwIBTwEK/wBqdQQNAwEEBg4FAxRKAQFY/wBqAgFwQAUIBkRb/wBqAQFrnlL/AHZiBAGbUf8AfQEBXAIBAgaICwFS/wCETgECBgQBBAIEi1f/AIoGAUUQAplN/wCOVI0BCToLEP8AkgEBAQI7Ag2RBQYRBCIKEv8AjQECQQgQAQGMFAQDAiEODgUH/wB/TAUWkBICHhAWAQEBCv8AdGKWEwEJBAwTHP8Ae2mTBgMPBgsKHP8AilSzNf8AlVuwLv8Am1ivCQIMEQX/AJ9UuAv/AMAsAwEBAgYQvwb/AMcv/wD/AK0t/wD/ALEBGBL/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wDk'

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

const atlasWidth = 720, atlasHeight = 360
let sharedAtlas
function newAtlas() {
  if (sharedAtlas) return sharedAtlas
  const width = atlasWidth, height = atlasHeight
  const mask = new Uint8Array(width * height)
  let offset = 0, land = 0
  for (const code of atob(LAND)) {
    const run = code.charCodeAt(0)
    if (land) mask.fill(1, offset, offset + run)
    offset += run
    land = 1-land
  }
  const rgb = new Uint8Array(width*height*3), cloud = new Uint8Array(width*height)
  // Reuse one seeded lattice for the surface and weather octaves. Bilinear
  // sampling only reads four bytes and wraps at the antimeridian.
  const lattice = new Uint8Array(256*256)
  let state=4389327
  for(let i=0;i<lattice.length;i++) {
    state^=state<<13; state^=state>>>17; state^=state<<5
    lattice[i]=state>>>24
  }
  function field(x,y,cells,seed) {
    const px=x*cells, py=y*cells, fx0=Math.floor(px), fy0=Math.floor(py)
    let col=fx0
    if(col<0||col>=cells)col=wrap(col,cells)
    const shift=seed*73, shiftY=seed*29
    const x0=(col+shift)&255, x1=((col+1===cells?0:col+1)+shift)&255
    const y0=((fy0+shiftY)&255)*256, y1=((fy0+1+shiftY)&255)*256
    const fx=smooth(px-fx0), fy=smooth(py-fy0)
    return blend(blend(lattice[y0+x0],lattice[y0+x1],fx),blend(lattice[y1+x0],lattice[y1+x1],fx),fy)/255
  }
  // Rotate the wind about localized lows. Their fronts are sampled at full
  // texture resolution; small broken clouds use separate, finer octaves.
  const storms=[[.388,.286,.065,3.5],[.709,.629,.077,-3.4],[.147,.324,.068,3.6],[.855,.355,.057,2.9]]
  for(let iy=0;iy<height;iy++) {
    const sy=(iy+.5)/height, lat=90-sy*180, l=Math.abs(lat)
    const iceZone=clamp((l-63)/19), desertBelt=Math.exp(-(((l-26)/10)**2))*.48
    const humidBelt=Math.exp(-((l/14)**2)), sinLat=Math.sin(lat*RAD)
    const stormLats=storms.map(s=>(sy-s[1])*.54)
    const coastRow=Math.max(0,iy-1)*width, nextCoastRow=Math.min(height-1,iy+1)*width
    for(let ix=0;ix<width;ix++) {
      const sx=(ix+.5)/width, lon=sx*360-180, k=iy*width+ix
      const relief=field(sx,sy*.51,69,27)*.46+field(sx,sy*.55,164,91)*.34+field(sx,sy*.55,271,81)*.20
      const continental=field(sx,sy*.49,14,81)
      const prior=ix===0?width-1:ix-1, next=ix+1===width?0:ix+1
      const shores=mask[iy*width+prior]+mask[iy*width+next]+mask[coastRow+ix]+mask[nextCoastRow+ix]
      let arid=0,r,g,b
      if(mask[k]) {
        // Drier belts are contiguous across North Africa, Arabia and the
        // Australian interior. Humid equatorial forests keep a darker canopy.
        const sahara=lon>-23&&lon<63&&lat>10&&lat<37
          ? (1-smooth(clamp((Math.abs(lon-18)-27)/14)))*(1-smooth(clamp((Math.abs(lat-23)-6.6)/6.8))) : 0
        const australia=lon>111&&lon<153&&lat< -15&&lat> -34
          ? (1-smooth(clamp((Math.abs(lon-133)-7)/10)))*(1-smooth(clamp((Math.abs(lat+25)-2)/8))) : 0
        arid=clamp(Math.max(sahara*.98,australia*.90,desertBelt*(.49+continental))+.10*(relief-.55))
        const canopy=humidBelt*(.48+.52*continental)
        r=blend(64+50*relief-33*canopy,190+34*relief,arid)
        g=blend(88+57*relief-36*canopy,145+35*relief,arid)
        b=blend(53+34*relief-18*canopy,83+33*relief,arid)
        const ridge=(1-Math.abs(2*field(sx,sy*.68,49,38)-1))**5
        r+=12*ridge;g+=9*ridge;b+=7*ridge
        const ice=clamp(iceZone*1.28+(relief-.54)*.42-.10)
        r=blend(r,207+relief*34,ice);g=blend(g,219+relief*28,ice);b=blend(b,229+relief*22,ice)
      } else {
        const shelf=clamp(shores*.35), depth=.41*continental+.59*relief
        r=4+depth*12+shelf*9;g=34+depth*31+shelf*49;b=73+depth*54+shelf*27
      }
      rgb[k*3]=r;rgb[k*3+1]=g;rgb[k*3+2]=b
      let wx=sx, wy=sy
      for(let n=0;n<storms.length;n++) {
        const s=storms[n],dy=stormLats[n]
        if(Math.abs(dy)>=s[2])continue
        let dx=sx-s[0]
        if(dx>.5)dx-=1
        if(dx<-.5)dx+=1
        const dd=dx*dx+dy*dy
        if(dd>=s[2]*s[2])continue
        const angle=s[3]*(1-Math.sqrt(dd)/s[2])**2, sn=Math.sin(angle), cs=Math.cos(angle)
        wx=s[0]+dx*cs-dy*sn;wy=s[1]+(dx*sn+dy*cs)/.54
      }
      const bend=field(wx,wy*.55,12,46)
      wx+=.029*Math.sin(wy*16.3+bend*4.2)
      wy+=(bend-.5)*.113+.027*Math.sin(wx*TAU*3+wy*4.9)
      const broad=.36*field(wx,wy*1.50,17,91)+.28*field(wx,wy*1.40,33,59)+.20*field(wx,wy*.91,77,74)
        +.10*field(wx,wy*.84,149,12)+.06*field(wx,wy*.72,252,54)
      const particles=field(wx-.02,wy*1.18,189,71)*.56+field(wx,wy*.72,307,99)*.44
      const frontal=.023*Math.cos(sinLat*10+sx*TAU)+.015*Math.cos(wy*38)
      const dry=arid*.102
      const overcast=clamp((broad+frontal-.45-dry+(particles-.5)*.104)*3.85)
      const flecks=clamp((particles-.515)*3.8)*clamp((broad-.42-dry)*4.6)*.33
      cloud[k]=255*clamp((.89*overcast**1.19+flecks)*(1-.39*arid))
    }
  }
  sharedAtlas={rgb,cloud,width,height}
  return sharedAtlas
}

function globeMap(canvas, size) {
  const sprite = surface(canvas, size), ctx = sprite.getContext('2d')
  const image = ctx.createImageData(size, size)
  const records = new Float32Array(Math.ceil(size * size * .805 + size * 2 ) * 8)
  let count = 0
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
      const lon = (Math.atan2(ax, az) / RAD + 180) * 2
      const row = clamp((90 - lat / RAD) * 2 - .5, 0, atlasHeight - 1)
      const sun = -.66 * x + .43 * y + .61 * z
      const daylight = .055 + .985 * Math.max(0, sun) ** .70
      const rim = (1 - z) ** 3.25 * (.10 + .90 * clamp(sun * 2.2 + .23))
      const spec = Math.max(0, -.363 * x + .236 * y + .901 * z) ** 40
      // Precompute the normal projection and lighting. Per-frame texture
      // sampling only scrolls longitude, keeping the coastlines spherical.
      records[count++] = (j * size + i) * 4
      records[count++] = lon
      records[count++] = Math.floor(row) * atlasWidth
      records[count++] = daylight
      records[count++] = rim
      records[count++] = spec
      records[count++] = .5 + .5 * Math.sin(lat * 3.8)
      records[count++] = row - Math.floor(row)
      image.data[(j * size + i) * 4 + 3] = alpha * 255
    }
  }
  return { sprite, ctx, image, map: records.subarray(0, count) }
}

function paintEarth(globe, atlas, time) {
  const { image, map } = globe, out = image.data
  const width=atlas.width, lastRow=width*(atlas.height-1)
  const ground=wrap((12+time*1.45)*2,width), air=wrap(ground+time*.64,width)
  const wind=Math.sin(time*.047)*3.6
  const rgb=atlas.rgb, cloud=atlas.cloud
  for(let i=0;i<map.length;i+=8) {
    const at=map[i],lon=map[i+1],row=map[i+2], nextRow=row===lastRow?0:width
    const light=map[i+3],rim=map[i+4],spec=map[i+5],fy=map[i+7]
    const gx=wrap(lon+ground,width), ax=wrap(lon+air+map[i+6]*wind,width)
    const col=Math.floor(gx), ca=Math.floor(ax), fx=gx-col, cx=ax-ca
    const left=row+ca, right=row+(ca+1===width?0:ca+1)
    const fog=blend(blend(cloud[left],cloud[right],cx),blend(cloud[left+nextRow],cloud[right+nextRow],cx),fy)/263
    const a=(row+col)*3,b=(row+(col+1===width?0:col+1))*3,c=a+nextRow*3,d=b+nextRow*3
    const solid=(1-fog)*light, vapor=fog*(29+221*light)
    out[at]=blend(blend(rgb[a],rgb[b],fx),blend(rgb[c],rgb[d],fx),fy)*solid+vapor+50*rim+24*spec
    out[at+1]=blend(blend(rgb[a+1],rgb[b+1],fx),blend(rgb[c+1],rgb[d+1],fx),fy)*solid+vapor*1.008+120*rim+31*spec
    out[at+2]=blend(blend(rgb[a+2],rgb[b+2],fx),blend(rgb[c+2],rgb[d+2],fx),fy)*solid+vapor*1.035+198*rim+38*spec
  }
  globe.ctx.putImageData(image, 0, 0)
}

function lunarSurface(canvas, size) {
  const disc = surface(canvas, size), c = disc.getContext('2d'), img = c.createImageData(size, size)
  const radius = (size - 2) / 2
  const craters = []
  for (let i = 0; i < 48; i++) {
    craters.push([hash(i, 0, 997) * 2 - 1, hash(i, 1, 997) * 2 - 1, .035 + hash(i, 2, 997) ** 3 * .19])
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
      const mare = .6 * noise(sx, sy * .6, 7, 777) + .4 * noise(sx, sy * .6, 13, 38465)
      let relief = detail * 66 + mare * 83
      for (const [cx, cy, r] of craters) {
        const d = Math.hypot(x - cx, y - cy) / r
        if (d < 1.25) relief += (d < .82 ? -12 : 19 * (1 - Math.abs(d - .91) * 4)) * (1 - Math.min(1, Math.max(0, d - .91) * 3.5))
      }
      const light = .10 + .94 * Math.max(0, -.67 * x + .43 * y + .55 * z) ** .76
      const lum = (112 + relief) * light
      img.data[k] = lum; img.data[k + 1] = lum * .97; img.data[k + 2] = lum * .91
      img.data[k + 3] = 255 * alpha
    }
  }
  c.putImageData(img, 0, 0)
  return disc
}

// All sizes and hit tests use CSS pixels. The hero supplies its measured
// open rectangle so text wrapping and browser chrome cannot push a body
// underneath the heading or control strip.
export function orbitalLayout(frame, width, height) {
  const time = frame.time || 0
  const defaults = frame.compact
    ? { x: .045 * width, y: .29 * height, w: .91 * width, h: .29 * height }
    : { x: .51 * width, y: .13 * height, w: .46 * width, h: .69 * height }
  const rect = frame.field || defaults
  const x = clamp(rect.x, 0, width - 1), y = clamp(rect.y, 0, height - 1)
  const w = clamp(rect.w, 1, width - x), h = clamp(rect.h, 1, height - y)
  const field = { x, y, w, h }
  const earthR = Math.max(2, Math.min(w * .151, h * .226, 143))
  const sunR = Math.max(1, Math.min(w * .071, h * .124, 71))
  const yaw = frame.yaw || 0, pitch = frame.pitch || 0
  const sun = {
    x: x + w * (.158 + .015 * Math.sin(time * .064) + yaw * .005),
    y: y + h * (.34 + .028 * Math.sin(time * .059) + pitch * .008),
    r: sunR,
  }
  const earth = {
    x: x + w * (.655 + .012 * Math.sin(time * .094) + yaw * .007),
    y: y + h * (.509 + .012 * Math.sin(time * .072) + pitch * .005),
    r: earthR,
  }
  const moonPhase = -.38 + time * .183, satPhase = 3.84 + time * .254
  const orbit = (phase, a, b, incline, margin) => {
    const px = earthR * a * Math.cos(phase), py = earthR * b * Math.sin(phase)
    const cs = Math.cos(incline), sn = Math.sin(incline)
    const dx = earthR * Math.hypot(a * cs, b * sn), dy = earthR * Math.hypot(a * sn, b * cs)
    const availableX = Math.min(earth.x - x, x + w - earth.x) - margin
    const availableY = Math.min(earth.y - y, y + h - earth.y) - margin
    return {
      x: earth.x + (px * cs - py * sn) * clamp(availableX / dx),
      y: earth.y + (px * sn + py * cs) * clamp(availableY / dy),
      near: Math.sin(phase) > 0,
    }
  }
  const moon = { ...orbit(moonPhase, 2.14, .68, -.31, earthR * .33 + 1), r: earthR * (.254 + .021 * Math.sin(moonPhase)), phase: moonPhase }
  // A high-inclination, three-quarter orbit keeps the spacecraft in front
  // of the limb. Its centre stays in clear sky even on short phone screens.
  const craftR=Math.min(earthR*.62, w*.10, h*.15)
  const attitude=-.31+.13*Math.sin(satPhase+.2)+.12*Math.sin(time*.22)
  const halfWidth=craftR*(1.70*Math.abs(Math.cos(attitude))+.51*Math.abs(Math.sin(attitude)))
  const halfHeight=craftR*(1.70*Math.abs(Math.sin(attitude))+.65*Math.abs(Math.cos(attitude)))
  const a=Math.max(1,Math.min(earthR*2.02,earth.x-x-halfWidth-2,x+w-earth.x-halfWidth-2))
  const b=Math.max(1,Math.min(earthR*1.72,earth.y-y-halfHeight-2,y+h-earth.y-halfHeight-2))
  const satellite = {
    x:earth.x+a*Math.cos(satPhase), y:earth.y+b*Math.sin(satPhase),
    r:craftR, near:true, angle:attitude, phase:satPhase,
  }
  return { field, earth, sun, moon, satellite }
}

function halo(ctx, x, y, radius, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

function hull(ctx, points, fill, edge) {
  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1])
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  if (edge) { ctx.strokeStyle = edge; ctx.stroke() }
}

function satelliteAt(ctx, satellite, time, amount) {
  const { x, y, r, angle, phase } = satellite
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(r, r)
  ctx.lineJoin = 'round'
  ctx.lineWidth = .034
  // Each photovoltaic wing is hinged independently. Their cell grid follows
  // the perspective of the panels even as the spacecraft banks.
  const span = 1.02 + .31 * amount
  const panelDepth = .305 + .053 * Math.cos(phase) + .074 * amount
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    ctx.strokeStyle = '#a89b7a'
    ctx.beginPath(); ctx.moveTo(.10, .005); ctx.lineTo(.47, -.02); ctx.stroke()
    const near = .31, far = near + span, skew = .078
    const cells = ctx.createLinearGradient(near, -panelDepth, far, panelDepth)
    cells.addColorStop(0, '#3f8ec4'); cells.addColorStop(.18,'#236094')
    cells.addColorStop(.48, '#173b86'); cells.addColorStop(.76,'#2b68ad')
    cells.addColorStop(1,'#8dcde8')
    hull(ctx, [[near+skew,-panelDepth],[far+skew,-panelDepth-.03],[far-skew,panelDepth-.03],[near-skew,panelDepth]], cells, '#a9b8b7')
    ctx.strokeStyle = '#c8dbdf'; ctx.lineWidth = .016
    ctx.beginPath()
    for (let i = 1; i < 6; i++) {
      const col = near + i * span / 6
      ctx.moveTo(col+skew,-panelDepth-.03*i/6); ctx.lineTo(col-skew,panelDepth-.03*i/6)
    }
    ctx.moveTo(near,0); ctx.lineTo(far,-.03); ctx.stroke()
    const shine=clamp((Math.sin(time*.84+side*.22)-.70)*3)
    if(shine>0){
      const u=near+.12+span*(.5+.39*Math.sin(time*.65))
      ctx.strokeStyle='rgba(224,249,255,'+shine*.8+')';ctx.lineWidth=.034
      ctx.beginPath();ctx.moveTo(u+skew,-panelDepth);ctx.lineTo(u-skew,panelDepth);ctx.stroke()
    }
    ctx.strokeStyle = '#303748'; ctx.lineWidth = .035
    ctx.beginPath(); ctx.moveTo(near+span*.51+skew,-panelDepth); ctx.lineTo(near+span*.51-skew,panelDepth); ctx.stroke()
    ctx.restore()
  }
  // The optical end of the bus glows amber; the white parabolic dish
  // and the hinged photovoltaic wings remain legible at phone scale.
  ctx.save()
  ctx.scale(1.16,1.16)
  // Sunlit forward face, darker instrument deck and thermal-blanket folds.
  hull(ctx,[[-.24,-.19],[.065,-.29],[.24,-.13],[-.03,-.015]],'#f5dfaa','#f3e8cf')
  hull(ctx,[[-.24,-.19],[-.03,-.015],[-.015,.26],[-.22,.12]],'#d6a653','#efc981')
  hull(ctx,[[-.03,-.015],[.24,-.13],[.21,.17],[-.015,.26]],'#967544','#efc27c')
  ctx.strokeStyle='#ffe3a0'; ctx.lineWidth=.019
  ctx.beginPath(); ctx.moveTo(-.22,-.11);ctx.lineTo(-.10,-.04);ctx.lineTo(-.16,.08)
  ctx.moveTo(.015,.13);ctx.lineTo(.13,.017);ctx.lineTo(.18,.1);ctx.stroke()
  // Parabolic high-gain antenna, feed arm and receiver on a short mast.
  ctx.strokeStyle='#e5e1cd';ctx.lineWidth=.04
  ctx.beginPath();ctx.moveTo(.01,-.24);ctx.lineTo(.11,-.38);ctx.stroke()
  ctx.save()
  ctx.translate(.13,-.42);ctx.rotate(-.43)
  ctx.fillStyle='#a9b5b9';ctx.beginPath();ctx.moveTo(-.235,-.035);ctx.quadraticCurveTo(0,.27,.235,-.035);ctx.closePath();ctx.fill()
  ctx.beginPath();ctx.ellipse(0,-.035,.237,.068,0,0,TAU)
  ctx.fillStyle='#e7e6d8';ctx.fill()
  ctx.lineWidth=.024;ctx.strokeStyle='#b6cdd6';ctx.beginPath()
  ctx.moveTo(-.20,-.045);ctx.lineTo(.015,-.26);ctx.lineTo(.19,-.046);ctx.stroke()
  ctx.restore()
  ctx.restore()
  ctx.strokeStyle='#d7cfb8';ctx.lineWidth=.038
  ctx.beginPath();ctx.moveTo(-.09,.23);ctx.lineTo(-.12,.49);ctx.stroke()
  const beacon = Math.max(.04, amount, Math.cos(time * 2.18) ** 30)
  halo(ctx, -.12, .49, .21 + .1 * amount, [[0,'rgba(214,253,255,'+beacon+')'],[.24,'rgba(104,199,251,'+beacon*.83+')'],[1,'rgba(43,126,236,0)']])
  ctx.restore()
}

// Geographic coordinates rotate with the exact axial tilt and longitude used
// by the daylight texture. Radio echoes and city lights stay on the surface.
const stations = [
  [-.13,51.51], [23.32,42.70], [2.35,48.86], [12.50,41.90], [31.24,30.04],
  [36.82,-1.29], [18.42,-33.92], [3.38,6.52], [-17.45,14.69], [46.68,24.71],
  [72.88,19.08], [103.82,1.35], [139.69,35.69], [151.21,-33.87], [116.4,39.9],
  [126.98,37.57], [-74.01,40.71], [-118.24,34.05], [-99.13,19.43], [-46.63,-23.55],
  [-58.38,-34.60], [-70.67,-33.45], [-21.94,64.15], [24.94,60.17], [-123.12,49.28],
].map(([lon,lat]) => ({ lon:lon*RAD, cos:Math.cos(lat*RAD), sin:Math.sin(lat*RAD) }))

const cosTilt=Math.cos(-.19), sinTilt=Math.sin(-.19)
const cosIncline=Math.cos(.19), sinIncline=Math.sin(.19)
function project(site, time) {
  const lon=site.lon-(12+1.45*time)*RAD
  const side=site.cos*Math.sin(lon), along=site.cos*Math.cos(lon)
  const up=site.sin*cosIncline-along*sinIncline
  return {x:side*cosTilt-up*sinTilt, y:-(side*sinTilt+up*cosTilt), z:site.sin*sinIncline+along*cosIncline}
}

function locate(x,y,time) {
  const length=Math.hypot(x,y), factor=length>.96 ? .96/length : 1
  x*=factor; y*=factor
  const z=Math.sqrt(Math.max(0,1-x*x-y*y))
  const side=x*cosTilt-y*sinTilt, up=-x*sinTilt-y*cosTilt
  const sin=clamp(up*cosIncline+z*sinIncline,-1,1)
  const along=z*cosIncline-up*sinIncline
  return {lon:Math.atan2(side,along)+(12+1.45*time)*RAD, sin, cos:Math.sqrt(1-sin*sin)}
}
function dot3(a,b) { return a.x*b.x+a.y*b.y+a.z*b.z }

function afterglow(ctx, earth, time) {
  // The narrow atmosphere catches the daylight edge while cities show up in
  // the terminator on the opposite side. Only visible stations are painted.
  ctx.save()
  ctx.translate(earth.x,earth.y);ctx.scale(earth.r,earth.r)
  for(const site of stations) {
    const p=project(site,time)
    const light=-.66*p.x-.43*p.y+.61*p.z
    if(p.z<.10 || light>.36)continue
    const energy=clamp((.38-light)*1.35)*clamp((p.z-.10)*4)
    if (energy>.17) halo(ctx,p.x,p.y,.046,[[0,'rgba(255,232,177,'+energy*.62+')'],[.24,'rgba(248,185,100,'+energy*.57+')'],[1,'rgba(249,161,99,0)']])
    ctx.fillStyle='rgba(255,225,158,'+energy+')'
    ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.007,.57/earth.r),0,TAU);ctx.fill()
  }
  ctx.restore()
}

// A spherical wavefront is the intersection of a plane with a sphere. Draw
// the part facing the camera, so the wave wraps over the horizon at both edges.
function surfaceRing(ctx, seed, radius, width, color) {
  const axisLength=Math.hypot(seed.x,seed.z)
  const ax=seed.z/axisLength, az=-seed.x/axisLength
  const bx=seed.y*az, by=seed.z*ax-seed.x*az, bz=-seed.y*ax
  const c=Math.cos(radius), s=Math.sin(radius)
  ctx.strokeStyle=color;ctx.lineWidth=width
  let visible=false
  ctx.beginPath()
  for(let i=0;i<=96;i++) {
    const theta=TAU*i/96
    const u=s*Math.cos(theta),v=s*Math.sin(theta)
    const z=seed.z*c+az*u+bz*v
    if(z<0) {visible=false;continue}
    const x=seed.x*c+ax*u+bx*v, y=seed.y*c+by*v
    if(visible)ctx.lineTo(x,y);else ctx.moveTo(x,y)
    visible=true
  }
  ctx.stroke()
}

function greatCircle(from,to,angle,k) {
  const t=k*angle, sin=Math.sin(angle)
  const a=Math.sin(angle-t)/sin, b=Math.sin(t)/sin
  return {x:from.x*a+to.x*b, y:from.y*a+to.y*b, z:from.z*a+to.z*b}
}
function traceRoutes(ctx, seed, phase, time, event) {
  ctx.lineCap='round'
  for(const [i,site] of event.links.entries()) {
    const dest=project(site,time), angle=Math.acos(clamp(dot3(seed,dest),-.999,.999))
    const age=phase-.12*i
    if(age<=0||age>3.4||angle<.08)continue
    const head=clamp(age/.85), fade=clamp((3.4-age)/1.2)
    const tail=clamp((age-1.8)/1.4)
    ctx.lineWidth=.012
    ctx.strokeStyle='rgba(144,248,233,'+fade*.83+')'
    let pen=false
    ctx.beginPath()
    for(let j=0;j<=20;j++) {
      const p=greatCircle(seed,dest,angle,blend(tail,head,j/20))
      if(p.z<.035){pen=false;continue}
      if(pen)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)
      pen=true
    }
    ctx.stroke()
    const p=greatCircle(seed,dest,angle,age<.85?head:((age-.85)*1.06)%1)
    if(p.z>.035)halo(ctx,p.x,p.y,.078,[[0,'rgba(235,255,239,'+fade+')'],[.18,'rgba(119,255,229,'+fade+')'],[1,'rgba(50,211,201,0)']])
    if(head===1&&dest.z>.04){
      const k=(1+Math.sin(8*age+i))*.5
      halo(ctx,dest.x,dest.y,.065+.035*k,[[0,'rgba(245,255,224,'+fade+')'],[.22,'rgba(155,253,214,'+fade*.75+')'],[1,'rgba(96,206,202,0)']])
    }
  }
}

function planetResponse(ctx, earth, event, age, time) {
  const seed=project(event.site,time)
  ctx.save()
  ctx.translate(earth.x,earth.y);ctx.scale(earth.r,earth.r)
  ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.clip()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++) {
    const phase=age-i*.25
    if(phase<0||phase>3.5)continue
    const t=phase/3.5, expansion=.025+Math.PI*(1-(1-t)**1.82)
    const fade=clamp((1-t)*1.25)/(1+i*.60)
    surfaceRing(ctx,seed,expansion,.085,'rgba(29,177,238,'+fade*.40+')')
    surfaceRing(ctx,seed,expansion,.019,'rgba(166,253,236,'+fade*.95+')')
  }
  const glow=Math.exp(-age*1.55)
  if(seed.z>.01)halo(ctx,seed.x,seed.y,.10+.20*Math.min(1,age),[[0,'rgba(247,255,233,'+glow+')'],[.20,'rgba(114,255,225,'+glow*.79+')'],[1,'rgba(47,199,214,0)']])
  traceRoutes(ctx,seed,age-.16,time,event)
  ctx.restore()
  if(age>.50)aurora(ctx,earth,age-.50)
}

function aurora(ctx, earth, age) {
  const { x, y, r } = earth
  const energy = Math.exp(-age * .68) * Math.min(1, .57 + age * 2.8)
  ctx.save()
  ctx.translate(x,y);ctx.scale(r,r)
  for (let band=0; band<5; band++) {
    ctx.beginPath()
    for (let j=0; j<=50; j++) {
      const u=j/50, a=-2.7+u*2.56+.04*Math.sin(3.6*age)
      const spread=Math.sin(Math.PI*u)
      const lift=(.039*Math.sin(9*u+band*.71-age*2.6)+.035*Math.sin(19*u+age*1.65))
      const h=1.005+spread*(.05*band+lift)
      const px=h*Math.cos(a), py=h*Math.sin(a)
      if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
    }
    ctx.lineWidth=.045+band*.011
    ctx.strokeStyle='rgba('+ (band<2?'118,240,207,':'65,171,235,') + energy*(.53-.087*band)+')'
    ctx.stroke()
  }
  // Thin green-blue curtains climb the atmosphere in waves along the pole.
  for(let i=0;i<38;i++) {
    const u=i/37, a=-2.51+u*2.13, spread=Math.sin(u*Math.PI)
    const height=spread*(.05+.21*(.5+.5*Math.sin(u*17-age*2.7))+.06*Math.sin(22*u+age))
    ctx.strokeStyle='rgba(100,227,203,'+energy*spread*.4+')'
    ctx.lineWidth=.013
    ctx.beginPath();ctx.moveTo(.995*Math.cos(a),.995*Math.sin(a))
    ctx.quadraticCurveTo((1+height*.53)*Math.cos(a-.013),(1+height*.53)*Math.sin(a-.013),(1+height)*Math.cos(a+.025),(1+height)*Math.sin(a+.025))
    ctx.stroke()
  }
  ctx.restore()
}

function radio(ctx, satellite, earth, age) {
  const dx=earth.x-satellite.x, dy=earth.y-satellite.y, dist=Math.hypot(dx,dy)
  if(dist<1)return
  const nx=dx/dist, ny=dy/dist, tx=-ny, ty=nx
  const aperture=clamp(age/.65)*(1-clamp((age-3.4)/1.5))
  const strength=aperture*(.90+.10*Math.sin(age*6))
  const sweep=.46*Math.sin(age*2.2-.6)
  const reach=earth.r*(.16+.14*Math.cos(age*1.38))
  const bx=earth.x+nx*reach+tx*earth.r*sweep, by=earth.y+ny*reach+ty*earth.r*sweep
  const sx=satellite.x+nx*satellite.r*.29, sy=satellite.y+ny*satellite.r*.29
  const half=earth.r*.41*aperture
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  const light=ctx.createLinearGradient(sx,sy,bx,by)
  light.addColorStop(0,'rgba(68,164,251,'+strength*.12+')')
  light.addColorStop(.70,'rgba(72,182,255,'+strength*.24+')')
  light.addColorStop(1,'rgba(93,207,254,'+strength*.58+')')
  const leftX=bx+tx*half,leftY=by+ty*half,rightX=bx-tx*half,rightY=by-ty*half
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(leftX,leftY)
  ctx.quadraticCurveTo(bx+nx*half*.63,by+ny*half*.63,rightX,rightY);ctx.closePath()
  ctx.fillStyle=light;ctx.fill()
  ctx.lineWidth=Math.max(.55,earth.r*.009)
  ctx.strokeStyle='rgba(86,200,255,'+strength*.71+')'
  ctx.beginPath();ctx.moveTo(leftX,leftY);ctx.lineTo(sx,sy);ctx.lineTo(rightX,rightY);ctx.stroke()
  // The narrow blue swath sweeps across the visible hemisphere. A packet
  // follows each outbound scan; the warmer return pulse arrives at the dish.
  ctx.save()
  ctx.beginPath();ctx.arc(earth.x,earth.y,earth.r,0,TAU);ctx.clip()
  ctx.lineWidth=Math.max(1.05,earth.r*.033);ctx.strokeStyle='rgba(157,244,255,'+strength+')'
  ctx.beginPath();ctx.moveTo(leftX,leftY);ctx.quadraticCurveTo(bx+nx*half*.62,by+ny*half*.62,rightX,rightY);ctx.stroke()
  for(let v=-2;v<=2;v++){
    const spacing=half*v*.30
    halo(ctx,bx+tx*spacing,by+ty*spacing,.105*earth.r,[[0,'rgba(129,241,255,'+strength*.74+')'],[1,'rgba(45,132,240,0)']])
  }
  ctx.restore()
  for(let i=0;i<5;i++){
    const outbound=(age-.2-i*.72)/.63
    const returning=outbound-1.12
    const back=returning>=0 && returning<=1
    const t=back?1-returning:outbound
    if(t<0||t>1)continue
    const hue=back?'255,204,122':'142,237,255'
    const px=blend(sx,bx,t),py=blend(sy,by,t)
    const len=satellite.r*.22
    ctx.beginPath();ctx.moveTo(px-nx*len,py-ny*len);ctx.lineTo(px+nx*len,py+ny*len)
    ctx.lineWidth=Math.max(1.6,earth.r*.032);ctx.strokeStyle='rgba('+hue+','+strength+')';ctx.stroke()
    halo(ctx,px,py,satellite.r*.31,[[0,'rgba('+hue+','+strength+')'],[1,'rgba(40,170,247,0)']])
  }
  ctx.restore()
}

function displacedMoon(moon, age) {
  if (age < 0) return moon
  const hop = moon.r * Math.sin(age * 5 + .38) * Math.exp(-1.1 * age)
  return { ...moon, x:moon.x+hop*.75, y:moon.y-hop*.48 }
}
function ejectDust(ctx, moon, age) {
  const { x, y, r } = moon
  for(let i=0;i<28;i++) {
    const seed=hash(i,1,382), u=age/(1.04+seed*1.28)
    if(u>=1)continue
    const a=-2.7+hash(i,2,946)*1.75, speed=r*(1.8+3.4*seed), k=age*speed
    const px=x+Math.cos(a)*(.68*r+k), py=y+Math.sin(a)*(.68*r+k)+age*age*r*.61
    const alpha=(1-u)**1.45
    ctx.strokeStyle='rgba(226,215,191,'+alpha*.71+')';ctx.lineWidth=Math.max(.55,r*(.041+seed*.077))
    ctx.beginPath();ctx.moveTo(px-Math.cos(a)*r*.21,py-Math.sin(a)*r*.21);ctx.lineTo(px,py);ctx.stroke()
  }
}

export function createOrbitalAccents(canvas) {
  const atlas = newAtlas(), solar = createSolarEffects(canvas)
  let globe = null, moonSprite = null, globeTick = -1
  let ratio = 1
  const events = { moon: null, earth: null, satellite: null }
  function ageOf(body, time) {
    const event=events[body]
    if(!event)return -1
    if(event.still)return performance.now()-event.wall<625 ? 1.03 : -1
    const age=time-event.at
    return age>=0 && age<5.3 ? age : -1
  }
  function resize(w,h,dpr=1) { ratio=clamp(dpr,.5,3); solar.resize(w,h,ratio) }
  function pick(x,y,frame,layout,exactOnly=false) {
    const moon = displacedMoon(layout.moon,ageOf('moon',frame.time))
    const bodies = { earth:layout.earth, sun:layout.sun, moon, satellite:layout.satellite }
    let winner=null, best=Infinity
    for(const key of ['satellite','moon','sun','earth']) {
      const body=bodies[key], dx=x-body.x, dy=y-body.y, d=Math.hypot(dx,dy)
      if(key==='moon' && !moon.near && Math.hypot(x-layout.earth.x,y-layout.earth.y)<layout.earth.r*.99) continue
      let visible=d<=body.r
      if(key==='satellite') {
        const along=Math.abs(dx*Math.cos(body.angle)+dy*Math.sin(body.angle))/body.r
        const across=(-dx*Math.sin(body.angle)+dy*Math.cos(body.angle))/body.r
        const deploy=deployment(ageOf('satellite',frame.time))
        visible=along<.33 && across>-.76 && across<.53 ||
          along>=.23 && along<1.43+.31*deploy && Math.abs(across)<.35+.075*deploy
      }
      const target=Math.max(22,body.r*(key==='satellite'?1.55:1)+4)
      if(!visible && (exactOnly || d>target))continue
      if(visible && key==='satellite')return key
      const rank=(visible ? 0 : 2) + d/target
      if(rank<best){best=rank;winner=key}
    }
    return winner
  }
  function hit(x,y,frame,layout,still=false,exactOnly=false) {
    const winner=pick(x,y,frame,layout,exactOnly)
    if(!winner)return false
    if(winner==='sun'){solar.hit(x,y,frame,layout.sun,still);return true}
    const event={at:frame.time,wall:performance.now(),still}
    if(winner==='earth'){
      const e=layout.earth
      event.site=locate((x-e.x)/e.r,(y-e.y)/e.r,frame.time)
      const seed=project(event.site,frame.time)
      const options=stations.map(site=>({site,p:project(site,frame.time)}))
        .filter(({p})=>p.z>.12 && dot3(p,seed)<.992)
        .sort((a,b)=>dot3(b.p,seed)-dot3(a.p,seed))
      event.links=[0,2,4,6,8,10].map(i=>options[i]?.site).filter(Boolean)
    }
    events[winner]=event
    return true
  }
  function deployment(age) {
    return age<0 ? 0 : smooth(clamp(age/.67))*(1-smooth(clamp((age-4.12)/1.05)))
  }
  function refreshSprites(layout) {
    // Quantize outward and reuse on resize, so a moving CSS safe rectangle
    // does not rebuild textures on every frame. The visible globe and lunar
    // relief are rasterized at physical display density.
    const size=(r,limit)=>Math.min(limit,Math.max(48,Math.ceil((2*r*ratio+4)/16)*16))
    const earthPixels=size(layout.earth.r,512)
    if(!globe || earthPixels>globe.sprite.width || earthPixels<globe.sprite.width*.55) {
      globe=globeMap(canvas,earthPixels);globeTick=-1
    }
    const moonPixels=size(layout.moon.r*1.11,176)
    if(!moonSprite || moonPixels>moonSprite.width || moonPixels<moonSprite.width*.55) moonSprite=lunarSurface(canvas,moonPixels)
  }
  function draw(ctx,frame,layout) {
    refreshSprites(layout)
    const { earth,sun,satellite }=layout,time=frame.time
    const earthAge=ageOf('earth',time), lunarAge=ageOf('moon',time), satAge=ageOf('satellite',time)
    const moon=displacedMoon(layout.moon,lunarAge)
    const deploy=deployment(satAge)
    const tick=Math.floor(time*(globe.sprite.width>360 ? 9 : 12))
    if(tick!==globeTick){paintEarth(globe,atlas,time);globeTick=tick}
    ctx.save()
    solar.draw(ctx,frame,sun)
    const moonDisc=()=>ctx.drawImage(moonSprite,moon.x-moon.r,moon.y-moon.r,moon.r*2,moon.r*2)
    const station=()=>satelliteAt(ctx,satellite,time,deploy)
    if(!moon.near)moonDisc()
    halo(ctx,earth.x,earth.y,earth.r*1.25,[[0,'rgba(61,146,231,.08)'],[.73,'rgba(73,157,236,.13)'],[.82,'rgba(86,181,245,.14)'],[.88,'rgba(65,152,242,.035)'],[1,'rgba(47,130,216,0)']])
    ctx.drawImage(globe.sprite,earth.x-earth.r,earth.y-earth.r,earth.r*2,earth.r*2)
    afterglow(ctx,earth,time)
    if(earthAge>=0)planetResponse(ctx,earth,events.earth,earthAge,time)
    if(satAge>=0)radio(ctx,satellite,earth,satAge)
    if(moon.near)moonDisc()
    if(lunarAge>=0)ejectDust(ctx,moon,lunarAge)
    station()
    ctx.restore()
  }
  return { resize,draw,pick,hit,destroy(){ solar.destroy(); globe=moonSprite=null } }
}
