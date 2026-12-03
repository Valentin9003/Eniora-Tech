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

function mineralSphere(canvas, size, type) {
  const disc = surface(canvas, size), c = disc.getContext('2d'), img = c.createImageData(size, size)
  const sun = type === 'sun', radius = (size - 2) / 2
  const craters = []
  const sunspots = [[.431,.347,.014],[.450,.352,.008],[.568,.595,.018],[.580,.575,.007],[.395,.652,.008]]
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
        // Fine granules, cooler lanes and a few solar active regions.
        const px=sx*140, py=sy*76, ix=Math.floor(px), iy=Math.floor(py)
        let first=9, second=9
        for(let cy=iy-1;cy<=iy+1;cy++)for(let cx=ix-1;cx<=ix+1;cx++) {
          const dx=px-cx-.15-.7*hash(cx,cy,303),dy=py-cy-.15-.7*hash(cx,cy,824)
          const sq=dx*dx+dy*dy
          if(sq<first){second=first;first=sq}else if(sq<second)second=sq
        }
        let spot=0
        for(const [cx,cy,r] of sunspots) {
          const dx=(sx-cx)/r,dy=(sy-cy)/r
          spot+=Math.exp(-1.6*(dx*dx+dy*dy))*(.59+.41*detail)
        }
        const granule=clamp((second-first)*1.7), limb=z**.33
        const flare=detail*.58 + active*.19 + granule*.23
        img.data[k]=225+33*limb+17*flare-118*spot
        img.data[k+1]=66+58*limb+136*flare-96*spot
        img.data[k+2]=10+38*limb+155*flare**2-38*spot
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
  const earthR = Math.max(2, Math.min(w * .141, h * .239, 139))
  const sunR = Math.max(1, Math.min(w * .071, h * .124, 71))
  const yaw = frame.yaw || 0, pitch = frame.pitch || 0
  const sun = {
    x: x + w * (.158 + .015 * Math.sin(time * .064) + yaw * .005),
    y: y + h * (.34 + .028 * Math.sin(time * .059) + pitch * .008),
    r: sunR,
  }
  const earth = {
    x: x + w * (.655 + .012 * Math.sin(time * .094) + yaw * .007),
    y: y + h * (.546 + .024 * Math.sin(time * .072) + pitch * .009),
    r: earthR,
  }
  const moonPhase = -.38 + time * .183, satPhase = 3.48 + time * .296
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
  const satellite = {
    ...orbit(satPhase, 1.76, 1.05, .49, Math.max(6, earthR * .49) * 1.71 + 1),
    r: Math.max(6, earthR * .49),
    angle: -.51 + .28 * Math.sin(satPhase) + .08 * Math.cos(time * .29),
    phase: satPhase,
  }
  return { field, earth, sun, moon, satellite }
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
  // Streamers have broad feet and taper to long individual strands. Their
  // strongest active region erupts from one patch when the Sun is touched.
  ctx.save()
  ctx.translate(x,y)
  ctx.lineCap='round'
  for(let i=0;i<55;i++) {
    const seed=hash(i,7,558),angle=i*2.39996+.041*Math.sin(i+time*.13)+time*.015
    const hot=Math.max(0,Math.cos(angle+1.04))**8
    const length=r*(.07+.38*seed*seed+activity*hot*(.48+.87*seed))
    const reach=r+length, sweep=.055+.15*seed+.12*activity*hot
    const baseX=r*Math.cos(angle)*.98,baseY=r*Math.sin(angle)*.98
    const endX=reach*Math.cos(angle+sweep),endY=reach*Math.sin(angle+sweep)
    const alpha=.058+.15*seed+.37*activity*hot
    const fade=ctx.createLinearGradient(baseX,baseY,endX,endY)
    fade.addColorStop(0,'rgba(255,200,109,'+alpha+')')
    fade.addColorStop(.40,'rgba(255,157,59,'+alpha*.61+')')
    fade.addColorStop(1,'rgba(232,111,42,0)')
    ctx.strokeStyle=fade;ctx.lineWidth=Math.max(.46,r*(.016+.03*seed+activity*hot*.023))
    ctx.beginPath();ctx.moveTo(baseX,baseY)
    ctx.bezierCurveTo((r+length*.36)*Math.cos(angle-.025),(r+length*.36)*Math.sin(angle-.025),
      reach*Math.cos(angle+sweep*.22),reach*Math.sin(angle+sweep*.22),endX,endY)
    ctx.stroke()
  }
  ctx.restore()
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
  const span = .97 + .31 * amount
  const panelDepth = .264 + .047 * Math.cos(phase) + .078 * amount
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    ctx.strokeStyle = '#a89b7a'
    ctx.beginPath(); ctx.moveTo(.10, .005); ctx.lineTo(.47, -.02); ctx.stroke()
    const near = .31, far = near + span, skew = .078
    const cells = ctx.createLinearGradient(near, -panelDepth, far, panelDepth)
    cells.addColorStop(0, '#7399aa'); cells.addColorStop(.15,'#3f6685')
    cells.addColorStop(.45, '#355d84'); cells.addColorStop(.8,'#44607c')
    cells.addColorStop(1,'#a0bfcd')
    hull(ctx, [[near+skew,-panelDepth],[far+skew,-panelDepth-.03],[far-skew,panelDepth-.03],[near-skew,panelDepth]], cells, '#a9b8b7')
    ctx.strokeStyle = '#c8dbdf'; ctx.lineWidth = .016
    ctx.beginPath()
    for (let i = 1; i < 6; i++) {
      const col = near + i * span / 6
      ctx.moveTo(col+skew,-panelDepth-.03*i/6); ctx.lineTo(col-skew,panelDepth-.03*i/6)
    }
    ctx.moveTo(near,0); ctx.lineTo(far,-.03); ctx.stroke()
    ctx.strokeStyle = '#393b3d'; ctx.lineWidth = .035
    ctx.beginPath(); ctx.moveTo(near+span*.51+skew,-panelDepth); ctx.lineTo(near+span*.51-skew,panelDepth); ctx.stroke()
    ctx.restore()
  }
  // Sunlit forward face, darker instrument deck and thermal-blanket folds.
  hull(ctx,[[-.24,-.19],[.065,-.29],[.24,-.13],[-.03,-.015]],'#f5dfaa','#f3e8cf')
  hull(ctx,[[-.24,-.19],[-.03,-.015],[-.015,.26],[-.22,.12]],'#b8955a','#cbae79')
  hull(ctx,[[-.03,-.015],[.24,-.13],[.21,.17],[-.015,.26]],'#776950','#c1ab80')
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
  ctx.beginPath();ctx.moveTo(-.09,.23);ctx.lineTo(-.12,.45);ctx.stroke()
  const beacon = Math.max(.04, amount, Math.cos(time * 2.18) ** 30)
  halo(ctx, -.12, .45, .21 + .1 * amount, [[0,'rgba(214,253,255,'+beacon+')'],[.24,'rgba(104,199,251,'+beacon*.83+')'],[1,'rgba(43,126,236,0)']])
  ctx.restore()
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
  const dx=earth.x-satellite.x, dy=earth.y-satellite.y
  const dist=Math.hypot(dx,dy)
  if(dist<earth.r*1.05)return
  const nx=dx/dist, ny=dy/dist, length=dist-earth.r*.93
  const x=satellite.x+nx*length, y=satellite.y+ny*length
  const amplitude=Math.exp(-.49*age)
  const beam=ctx.createLinearGradient(satellite.x,satellite.y,x,y)
  beam.addColorStop(0,'rgba(121,210,238,'+(.4*amplitude)+')')
  beam.addColorStop(1,'rgba(116,185,255,'+(.2*amplitude)+')')
  ctx.strokeStyle=beam;ctx.lineWidth=Math.max(.55,satellite.r*.039)
  ctx.beginPath();ctx.moveTo(satellite.x,satellite.y);ctx.lineTo(x,y);ctx.stroke()
  for(let i=0;i<4;i++) {
    const phase=(age*.98+.035-i*.36)
    if(phase<0||phase>1)continue
    const t=phase*length, px=satellite.x+nx*t, py=satellite.y+ny*t
    const spread=(.9+Math.sin(Math.PI*phase)*.37)*satellite.r*.30
    ctx.strokeStyle='rgba(178,241,255,'+amplitude*.93+')'
    ctx.lineWidth=Math.max(.8,satellite.r*.068)
    ctx.beginPath();ctx.moveTo(px-ny*spread-nx*2,py+nx*spread-ny*2)
    ctx.quadraticCurveTo(px+nx*3,py+ny*3,px+ny*spread-nx*2,py-nx*spread-ny*2);ctx.stroke()
  }
  if(age>.64) {
    const strength=amplitude*(.44+.5*Math.cos((age-.8)*6.4)**2)
    halo(ctx,x,y,earth.r*(.3+.08*Math.sin(age*5)),[[0,'rgba(212,246,255,'+strength+')'],[.19,'rgba(81,210,255,'+strength*.73+')'],[1,'rgba(74,138,255,0)']])
  }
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
  const atlas = newAtlas()
  let globe = null, sunSprite = null, moonSprite = null, globeTick = -1
  let ratio = 1
  const events = { sun: null, moon: null, earth: null, satellite: null }
  function ageOf(body, time) {
    const event=events[body]
    if(!event)return -1
    if(event.still)return performance.now()-event.wall<460 ? .36 : -1
    const age=time-event.at
    return age>=0 && age<4.4 ? age : -1
  }
  function resize(_w, _h, dpr=1) { ratio=clamp(dpr,.5,3) }
  function hit(x,y,frame,layout,still=false,exactOnly=false) {
    const moon = displacedMoon(layout.moon,ageOf('moon',frame.time))
    const bodies = { earth:layout.earth, sun:layout.sun, moon, satellite:layout.satellite }
    let winner=null, best=Infinity
    for(const key of ['satellite','moon','sun','earth']) {
      const b=bodies[key], d=Math.hypot(b.x-x,b.y-y)
      // An object in transit behind the planetary disc cannot be picked
      // through the solid globe. Visible small bodies get a 44 px target.
      if ((key==='moon'||key==='satellite')&&!b.near && Math.hypot(x-layout.earth.x,y-layout.earth.y)<layout.earth.r*.99) continue
      const visibleRadius=b.r*(key==='satellite'?1.26:1)
      const target=Math.max(22,visibleRadius+4)
      if(d>(exactOnly ? visibleRadius : target))continue
      const rank=(d<=visibleRadius ? 0 : 2) + d/target
      if(rank<best){best=rank;winner=key}
    }
    if(!winner)return false
    events[winner]={at:frame.time,wall:performance.now(),still}
    return true
  }
  function refreshSprites(layout) {
    // Quantize outward and reuse on resize, so a moving CSS safe rectangle
    // does not rebuild textures on every frame. The visible globe, the solar
    // granules and the lunar relief are rasterized at physical display density.
    const size=(r,limit)=>Math.min(limit,Math.max(48,Math.ceil((2*r*ratio+4)/16)*16))
    const earthPixels=size(layout.earth.r,512)
    if(!globe || earthPixels>globe.sprite.width || earthPixels<globe.sprite.width*.55) {
      globe=globeMap(canvas,earthPixels);globeTick=-1
    }
    const sunPixels=size(layout.sun.r,384)
    if(!sunSprite || sunPixels>sunSprite.width || sunPixels<sunSprite.width*.55) sunSprite=mineralSphere(canvas,sunPixels,'sun')
    const moonPixels=size(layout.moon.r*1.11,176)
    if(!moonSprite || moonPixels>moonSprite.width || moonPixels<moonSprite.width*.55) moonSprite=mineralSphere(canvas,moonPixels,'moon')
  }
  function draw(ctx,frame,layout) {
    refreshSprites(layout)
    const { earth,sun,satellite }=layout,time=frame.time
    const solarAge=ageOf('sun',time), earthAge=ageOf('earth',time), lunarAge=ageOf('moon',time), satAge=ageOf('satellite',time)
    const moon=displacedMoon(layout.moon,lunarAge)
    const solar=solarAge<0?0:1.46*Math.exp(-.69*solarAge)*(.85+.15*Math.cos(solarAge*4))
    const deploy=satAge<0?0:Math.min(1,.24+3.7*satAge)*Math.min(1,4.3-satAge)
    const tick=Math.floor(time*(globe.sprite.width>360 ? 9 : 12))
    if(tick!==globeTick){paintEarth(globe,atlas,time);globeTick=tick}
    ctx.save()
    sunAt(ctx,sunSprite,sun,time,solar)
    const moonDisc=()=>ctx.drawImage(moonSprite,moon.x-moon.r,moon.y-moon.r,moon.r*2,moon.r*2)
    const station=()=>satelliteAt(ctx,satellite,time,deploy)
    if(!moon.near)moonDisc()
    if(!satellite.near)station()
    halo(ctx,earth.x,earth.y,earth.r*1.25,[[0,'rgba(61,146,231,.08)'],[.73,'rgba(73,157,236,.13)'],[.82,'rgba(86,181,245,.14)'],[.88,'rgba(65,152,242,.035)'],[1,'rgba(47,130,216,0)']])
    ctx.drawImage(globe.sprite,earth.x-earth.r,earth.y-earth.r,earth.r*2,earth.r*2)
    if(earthAge>=0)aurora(ctx,earth,earthAge)
    if(satAge>=0)radio(ctx,satellite,earth,satAge)
    if(moon.near)moonDisc()
    if(lunarAge>=0)ejectDust(ctx,moon,lunarAge)
    if(satellite.near)station()
    ctx.restore()
  }
  return { resize,draw,hit,destroy(){ globe=sunSprite=moonSprite=null } }
}
