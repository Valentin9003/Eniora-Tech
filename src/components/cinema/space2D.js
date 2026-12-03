// Software renderer for devices where the GPU scene cannot be initialized.
// The galaxy plates rotate in their own inclined planes. The globe textures
// rotate over sphere normals so the terminator remains fixed to the sun.
const TAU = Math.PI * 2;
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, t) => a + (b - a) * t;

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function noiseField(seed) {
  const rng = random(seed);
  const field = Float32Array.from({ length: 65536 }, rng);
  const at = (x, y) => field[((y & 255) << 8) | (x & 255)];
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y);
    let u = x - i, v = y - j;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
}

const noise = noiseField(39251);
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.15 + 23, y * 2.15) * .28 + noise(x * 4.5, y * 4.5 + 17) * .17;

function bitmap(w, h = w) {
  const image = document.createElement('canvas');
  image.width = w;
  image.height = h;
  return image;
}

function haze(ctx, x, y, rx, ry, color, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, 'rgba(' + color + ',' + opacity + ')');
  g.addColorStop(.23, 'rgba(' + color + ',' + opacity * .53 + ')');
  g.addColorStop(.61, 'rgba(' + color + ',' + opacity * .14 + ')');
  g.addColorStop(1, 'rgba(' + color + ',0)');
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function glint(ctx, x, y, r, color) {
  haze(ctx, x, y, r * 2.2, r * 2.2, color, .45);
  ctx.fillStyle = 'rgba(' + color + ',.86)';
  ctx.beginPath();
  ctx.moveTo(x - r * 2.4, y);
  ctx.quadraticCurveTo(x - .85, y - .45, x, y - r * 1.5);
  ctx.quadraticCurveTo(x + .65, y - .4, x + r * 2.4, y);
  ctx.quadraticCurveTo(x + .65, y + .45, x, y + r * 1.5);
  ctx.quadraticCurveTo(x - .85, y + .4, x - r * 2.4, y);
  ctx.fill();
  ctx.fillStyle = '#fffbdf';
  ctx.beginPath();
  ctx.arc(x, y, r * .19 + .35, 0, TAU);
  ctx.fill();
}

function galaxy(seed, arms) {
  const n = 400, image = bitmap(n), ctx = image.getContext('2d');
  const pixels = ctx.createImageData(n, n), data = pixels.data;
  for (let y = 0, k = 0; y < n; y++) {
    for (let x = 0; x < n; x++, k += 4) {
      const u = (2 * x + 1) / n - 1, v = (2 * y + 1) / n - 1;
      const r = Math.hypot(u, v);
      if (r > .99) continue;
      const cloud = fbm(u * 12 + seed, v * 12);
      const theta = Math.atan2(v, u) - 3.6 * Math.log(.09 + r);
      const localTwist = Math.sin(r * 7.3 + Math.atan2(v, u) * 2 + seed) * .25;
      const wave = Math.cos(arms * theta + (cloud - .5) * 2.8 + localTwist);
      const thread = Math.exp(-(1 - wave) * (2.5 + r * 4));
      const vein = fbm(u * 51 + seed - cloud * 2, v * 51 + cloud * 6);
      const spurs = Math.exp(-Math.abs(wave - .45) * 5) * cloud ** 1.6;
      const knots = .3 + .9 * fbm(u * 5 + seed, v * 5 - cloud * 2);
      const arm = (thread * (.30 + vein ** 2 * 1.9) + spurs * .75) * knots;
      const core = Math.exp(-r * 11);
      const edge = (1 - r) ** .9;
      const a = clamp((core * 1.4 + arm * .65 + cloud ** 3 * .45) * edge);
      data[k] = 146 + 109 * clamp(core * 1.5 + arm + vein * .2);
      data[k + 1] = 127 + 99 * clamp(core * 2 + arm * .63 + vein * .3);
      data[k + 2] = 119 + 75 * clamp(arm * .36 + core * 2 + vein * .2);
      data[k + 3] = a * 245;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const rng = random(913 + seed);
  for (let i = 0; i < 5600; i++) {
    const r = Math.sqrt(rng()) * .95;
    const theta = 3.6 * Math.log(.09 + r) + Math.floor(rng() * arms) * TAU / arms + (rng() + rng() - 1) * (.12 + r * .35);
    const x = n * (.5 + .5 * r * Math.cos(theta)), y = n * (.5 + .5 * r * Math.sin(theta));
    const light = rng(), size = .22 + light ** 7 * 1.3;
    ctx.fillStyle = 'rgba(' + (i % 5 === 0 ? '198,219,235' : '255,226,178') + ',' + ((1 - r * .83) * (.18 + light * .74)) + ')';
    ctx.fillRect(x, y, size, size);
  }
  haze(ctx, n / 2, n / 2, n * .16, n * .13, '255,220,156', .96);
  haze(ctx, n / 2, n / 2, n * .043, n * .035, '255,252,227', .9);
  return image;
}

function texture(kind) {
  const w = 384, h = 160, out = new Uint8ClampedArray(w * h * 3);
  for (let y = 0, k = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++, k += 3) {
      const a = x / w * TAU;
      const u = 7 * Math.cos(a) + 31, z = 7 * Math.sin(a) + 17;
      const warp = fbm(u + v * 4, z + v * 15);
      const grains = fbm(u * 5 + warp * 6, z * 3 + v * 49);
      const ribbon = .5 + .5 * Math.sin(v * 93 + warp * 5 + grains * 1.9);
      const gas = clamp(.18 + warp * .49 + ribbon ** 2 * .33 + grains * .26);
      if (kind === 'sun') {
        const fissure = Math.max(0, 1 - Math.abs(grains - .52) * 9) ** 3;
        const flow = clamp((warp - .22) * 1.48 + .3 * fissure + .15 * ribbon);
        out[k] = 219 + 36 * flow;
        out[k + 1] = 57 + 178 * flow ** .9;
        out[k + 2] = 18 + 159 * flow ** 2.5;
      } else {
        // Broad weather belts meander around the narrow filaments.
        const dx = Math.atan2(Math.sin(a - 1.5), Math.cos(a - 1.5)) * .21;
        const dy = (v - .57) * 2.0;
        const storm = Math.exp(-(dx * dx * 102 + dy * dy * 510));
        const jet = .5 + .5 * Math.sin(v * 36 + warp * 6.3 + grains * 2.8 + storm * 6);
        const warmth = clamp(.17 + jet * .50 + (warp - .38) * .65 + ribbon * .1 + storm * .22);
        out[k] = 65 + 120 * gas * warmth + jet * 41 + storm * 20;
        out[k + 1] = 66 + 98 * gas * warmth + jet * 24;
        out[k + 2] = 72 + 70 * gas - warmth * 36 - storm * 22;
      }
    }
  }
  return { w, h, out };
}

function globe(kind, n) {
  const metal = texture(kind), image = bitmap(n), ctx = image.getContext('2d');
  const pixels = ctx.createImageData(n, n), data = pixels.data;
  const normalMap = [];
  const emissive = kind === 'sun';
  for (let y = 0; y < n; y++) {
    const b = (y + .5) * 2 / n - 1;
    for (let x = 0; x < n; x++) {
      const a = (x + .5) * 2 / n - 1, r = a * a + b * b;
      if (r >= 1) continue;
      const z = Math.sqrt(1 - r);
      const light = Math.max(0, -.73 * a - .42 * b + .49 * z);
      const rim = (1 - z) ** 3;
      const angle = Math.atan2(a, z) / TAU + .5;
      const lat = .5 + Math.asin(b) / Math.PI;
      const albedo = emissive ? .77 + light * .39 : .078 + light ** .84 * .97;
      // A finite array of typed columns avoids trigonometry in animation frames.
      normalMap.push((y * n + x) * 4, Math.floor(angle * metal.w), Math.min(metal.h - 1, Math.floor(lat * metal.h)) * metal.w, albedo, rim * (emissive ? 35 : 54) * (.2 + light), clamp((1 - Math.sqrt(r)) * n, 0, 1) * 255);
    }
  }
  const map = new Float32Array(normalMap);
  let last = -1;
  return time => {
    const phase = Math.floor((time * (emissive ? 5.3 : 4.7)) % metal.w);
    if (last === phase) return image;
    last = phase;
    for (let i = 0; i < map.length; i += 6) {
      const at = map[i];
      const sample = (map[i + 2] + (map[i + 1] + phase) % metal.w) * 3;
      const light = map[i + 3], rim = map[i + 4];
      data[at] = metal.out[sample] * light + rim;
      data[at + 1] = metal.out[sample + 1] * light + rim * .78;
      data[at + 2] = metal.out[sample + 2] * light + rim * .61;
      data[at + 3] = map[i + 5];
    }
    ctx.putImageData(pixels, 0, 0);
    return image;
  };
}

function moonSprite() {
  const n = 96, image = bitmap(n), ctx = image.getContext('2d');
  const pixels = ctx.createImageData(n, n), data = pixels.data;
  const rng = random(8141);
  const craters = Array.from({ length: 31 }, () => [rng() * 1.9 - .95, rng() * 1.9 - .95, .035 + rng() ** 3 * .23]);
  for (let y = 0, k = 0; y < n; y++) {
    for (let x = 0; x < n; x++, k += 4) {
      const a = (x + .5) * 2 / n - 1, b = (y + .5) * 2 / n - 1, r = a * a + b * b;
      if (r >= 1) continue;
      let relief = fbm(a * 12 + 31, b * 12) * .43 + .52;
      for (const [cx, cy, radius] of craters) {
        const d = Math.hypot(a - cx, b - cy) / radius;
        if (d < .79) relief -= .20 * (1 - d);
        else if (d < 1.15) relief += .19 * (1 - Math.abs(d - .94) / .21);
      }
      const light = .13 + .89 * Math.max(0, -.75 * a - .41 * b + .43 * Math.sqrt(1 - r));
      const value = light * relief;
      data[k] = 248 * value; data[k + 1] = 230 * value; data[k + 2] = 207 * value;
      data[k + 3] = clamp((1 - Math.sqrt(r)) * n) * 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return image;
}

function corona() {
  const n = 280, r = 60, image = bitmap(n), ctx = image.getContext('2d'), rng = random(18462);
  ctx.translate(n / 2, n / 2);
  haze(ctx, 0, 0, 137, 137, '255,154,58', .49);
  for (let i = 0; i < 730; i++) {
    const a = rng() * TAU, l = r * (.12 + rng() ** 3 * .8) * (.6 + .6 * Math.sin(a * 3 + .5) ** 4);
    const c = Math.cos(a), s = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(c * (r - 2), s * (r - 2));
    ctx.quadraticCurveTo(c * (r + l * .5) - s * l * .13, s * (r + l * .5) + c * l * .13, c * (r + l), s * (r + l));
    ctx.strokeStyle = 'rgba(255,' + Math.floor(104 + rng() * 105) + ',65,' + (.035 + rng() * .19) + ')';
    ctx.lineWidth = .3 + rng() * .85; ctx.stroke();
  }
  return image;
}

function diskPoint(a, orbit, fillet = 0) {
  const s = Math.sin(a), c = Math.cos(a), x = orbit * c;
  // Far-side light bends up and over the shadow. Front-side dust sweeps
  // across the equator, producing a real horizontal cut through the silhouette.
  const lens = s < 0 ? -1.02 * Math.exp(-x * x * .49) * Math.pow(-s, .53) : .14 * s;
  return [x, orbit * s * .112 + lens + fillet];
}

function accretion() {
  const w = 676, h = 320, r = 75, image = bitmap(w, h), ctx = image.getContext('2d');
  const rng = random(820131);
  ctx.translate(w / 2, h / 2); ctx.scale(r, r);
  // Continuous gas beneath the finer filaments. The trip across the front
  // and the lensed far side share a projected path with the moving hotspots.
  for (let j = 0; j < 72; j++) {
    const t = j / 71, orbit = 1.04 + 2.7 * t;
    ctx.beginPath();
    for (let i = 0; i <= 150; i++) {
      const [x, y] = diskPoint(i * TAU / 150, orbit);
      if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.lineWidth = .035 + .025 * t;
    const a = .23 * Math.exp(-t * 3.2);
    ctx.strokeStyle = 'rgba(255,' + Math.round(170 - 70 * t) + ',64,' + a + ')';
    ctx.stroke();
  }
  // The lower mirror image is dimmer than the primary, upper photon arc.
  for (let j = 0; j < 40; j++) {
    const t = j / 39, rad = .957 + (t - .5) * .13;
    ctx.beginPath();
    ctx.ellipse(0, .005, rad * 1.014, rad, 0, Math.PI * .03, Math.PI * .98);
    ctx.lineWidth = .007 + .003 * (1 - t);
    ctx.strokeStyle = 'rgba(240,147,72,' + (.095 * Math.sin(Math.PI * t)) + ')';
    ctx.stroke();
  }
  // Sub-pixel ribbons and bright clumpy dust give the ring its depth.
  for (let band = 0; band < 320; band++) {
    const t = rng();
    const orbit = 1.05 + t ** 1.7 * 2.92;
    const theta = rng() * TAU, extent = .15 + rng() * 2.3;
    const f = (rng() + rng() - 1) * .06;
    ctx.beginPath();
    for (let j = 0; j <= 70; j++) {
      const a = theta + extent * j / 70;
      const [x, y] = diskPoint(a, orbit, f + .015 * Math.sin(a * 6 + band));
      if (!j) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(' + (band % 4 ? '255,159,64' : '255,216,147') + ',' + ((.04 + rng() * .3) * (1 - .8 * t)) + ')';
    ctx.lineWidth = .003 + rng() * .02; ctx.stroke();
  }
  for (let i = 0; i < 13300; i++) {
    const t = rng() ** 1.3, a = rng() * TAU, orbit = 1.03 + 2.9 * t;
    const turbulent = .6 + .25 * Math.sin(a * 8 + t * 19) + .15 * Math.sin(a * 19 - t * 41);
    if (rng() > turbulent) continue;
    const [x, y] = diskPoint(a, orbit, (rng() + rng() + rng() - 1.5) * (.045 + .095 * t));
    const v = rng(), boosted = clamp(.78 - x * .12);
    ctx.fillStyle = 'rgba(' + (v > .80 ? '255,244,205' : v > .44 ? '255,190,109' : '205,100,38') + ',' + ((.14 + .85 * v ** 2) * (1 - .91 * t ** 2) * boosted) + ')';
    ctx.fillRect(x, y, .004 + .022 * v ** 4, .004 + .013 * v ** 4);
  }
  return image;
}

function fieldLayer(seed, count, w, h) {
  const image = bitmap(w, h), ctx = image.getContext('2d'), rng = random(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * w, y = rng() * h, b = rng(), r = .34 + b ** 5 * 1.5;
    ctx.globalAlpha = .14 + b * .58;
    ctx.fillStyle = i % 7 ? '#d3dbe1' : '#ffe0a5';
    ctx.fillRect(x, y, r, r);
    if (b > .993) glint(ctx, x, y, 1.3 + b * 1.2, '255,227,188');
  }
  return image;
}

// Journey keyframes describe the two rotating spiral planes in viewport space.
// The other bodies share the same camera move, but keep distinct parallax depths.
const galaxyFlight = [
  [.57, .35, .51, -.42, .56, .85,  .88, .18, .28, .22, .70, .67],
  [.11, .57, 1.08, -.73, .60, 1,  .91, .17, .15, .61, .55, .41],
  [.27, .60, .60, .54, .72, 1,  .75, .31, .57, -.72, .56, .95],
  [.90, .24, .18, -.64, .48, .49,  .09, .82, .20, .42, .74, .38],
  [.86, .61, 1.20, -.48, .26, 1,  .19, .21, .42, .39, .77, .78]
];

const solarFlight = [
  [.48, .22, 1,  .72, .47, 1,  .86, .77, 1],
  [.93, .36, .78,  .83, .77, .53,  .14, .86, .52],
  [.52, .17, .69,  .91, .80, .59,  .11, .71, .60],
  [.24, .43, 1.47,  .93, .25, .41,  .80, .71, .72],
  [.84, .19, .82,  .23, .70, .77,  .81, .85, .69]
];

function flightAt(scroll) {
  const position = clamp((scroll - .025) / .975) * 4;
  const index = Math.min(3, Math.floor(position));
  const progress = position - index;
  const blend = progress * progress * (3 - 2 * progress);
  const sample = rows => rows[index].map((from, i) => mix(from, rows[index + 1][i], blend));
  const weight = step => (index === step ? 1 - blend : 0) + (index + 1 === step ? blend : 0);
  return {
    galaxies: sample(galaxyFlight),
    bodies: sample(solarFlight),
    original: weight(0), outer: weight(1), pair: weight(2), nursery: weight(3), deep: weight(4)
  };
}

// An emission nebula has thin ionization fronts, dark lanes and knots of bright
// matter. One transparent plate can drift over the nursery without redoing noise.
function gasCloud() {
  const width = 540, height = 322, image = bitmap(width, height), ctx = image.getContext('2d');
  const pixels = ctx.createImageData(width, height), data = pixels.data;
  for (let y = 0, k = 0; y < height; y++) {
    for (let x = 0; x < width; x++, k += 4) {
      const u = (x + .5) / width * 2 - 1, v = (y + .5) / height * 2 - 1;
      const grain = fbm(u * 8 + 19, v * 7 + 41);
      const turbulence = fbm(u * 5.8 + grain * 1.8, v * 5.1 - grain * 2.6);
      const fold = v + u * .35 - .3 * Math.sin(u * 4.8 + turbulence * 3.8);
      const ridge = Math.exp(-Math.abs(fold + (grain - .5) * .56) * 6.2);
      const fingers = fbm(u * 28 + turbulence * 8, v * 23 + grain * 8);
      const shell = Math.exp(-Math.abs(turbulence + fold * .64 - .51) * 26) * ridge;
      const density = ridge * (.23 + fingers ** 2 * .82) + shell * .69;
      const fade = clamp((1 - u * u) * (1 - v * v)) ** 1.7;
      const warm = clamp(.57 + Math.sin(u * 3.5 + turbulence * 5) * .39 + shell * .33);
      data[k] = 57 + warm * 167 + shell * 25;
      data[k + 1] = 74 + warm * 67 + fingers * 48;
      data[k + 2] = 102 + (1 - warm) * 90 + fingers * 22;
      data[k + 3] = 242 * clamp(density * fade);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return image;
}

function tidalBridge(ctx, a, b, intensity, time) {
  if (intensity < .01) return;
  const dx = b.x - a.x, dy = b.y - a.y;
  ctx.save(); ctx.globalAlpha = intensity;
  for (let strand = 0; strand < 17; strand++) {
    const bend = .19 + strand * .004;
    for (let j = 0; j < 52; j++) {
      const t = (j / 52 + time * .019 + strand * .37) % 1;
      const plume = Math.sin(t * Math.PI) * Math.sin(t * TAU - .6) * bend;
      const light = Math.sin(t * Math.PI);
      const x = a.x + dx * t - dy * plume;
      const y = a.y + dy * t + dx * plume;
      ctx.fillStyle = 'rgba(' + (strand % 3 ? '240,201,157' : '178,202,221') + ',' + (.08 + .34 * light * light) + ')';
      const size = .5 + 1.1 * light * (.5 + .5 * Math.sin(j * 11 + strand * 3));
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.restore();
}

function activityPhase(value) {
  if (!Number.isFinite(value) || value < 0 || value > 1) return null;
  return { progress: value, strength: Math.sin(value * Math.PI) ** .65 };
}

function solarEruption(ctx, x, y, radius, phase, time) {
  if (!phase || phase.strength < .004) return;
  const { progress: p, strength: s } = phase;
  ctx.save(); ctx.translate(x, y); ctx.scale(radius, radius); ctx.rotate(-.79);
  const opening = Math.sin(Math.PI * p * .91);
  haze(ctx, 1.05 + p * 1.7, -.16, 1.90 + p, 1.08, '251,128,54', s * .5);
  // Long anchored loops lift from two magnetic footpoints on the solar limb.
  for (let i = 0; i < 36; i++) {
    const v = i / 35, height = 1.15 + opening * (1.65 + Math.sin(v * Math.PI) * .94);
    const offset = Math.sin(time * .38 + i * .29) * .09;
    ctx.beginPath(); ctx.moveTo(.68 + v * .18, -.66 + v * .15);
    ctx.bezierCurveTo(height + v * .30, -.89 + offset - s * .68, height + .37 - v * .54, .21 + v * .59 + offset, .66 + v * .13, .57 + v * .14);
    ctx.strokeStyle = 'rgba(' + (i % 5 === 0 ? '255,242,179' : '255,153,61') + ',' + ((.13 + .39 * Math.sin(v * Math.PI)) * s) + ')';
    ctx.lineWidth = .012 + .012 * v; ctx.stroke();
  }
  // After the rising loops peak, hot material leaves the limb in a fan.
  const launch = clamp((p - .34) / .66);
  for (let i = 0; i < 58; i++) {
    const a = -.46 + .83 * ((i * .618) % 1);
    const distance = 1 + launch * (1.4 + (i * .413 % 1) * 3.6);
    const size = .018 + .032 * (i * .281 % 1);
    ctx.fillStyle = 'rgba(255,213,128,' + (.67 * s * launch) + ')';
    ctx.fillRect(Math.cos(a) * distance, Math.sin(a) * distance + .06 * Math.sin(i + time), size * 1.8, size);
  }
  ctx.restore();
}

function horizonSurge(ctx, r, phase, time) {
  if (!phase || phase.strength < .004) return;
  const { progress: p, strength: s } = phase;
  ctx.save(); ctx.scale(r, r);
  // A bright knot shears inward, then drives two collimated polar outflows.
  for (let i = 0; i < 25; i++) {
    const k = i / 24, orbit = 1.04 + (1 - p) * 1.74 + k * .44;
    const a = p * TAU * (2.3 - k * .25) - k * 1.6;
    ctx.beginPath();
    for (let j = 0; j <= 40; j++) {
      const [x, y] = diskPoint(a - .7 + j / 40 * (1.5 + s), orbit, .035 * Math.sin(a * 2 + j * .13 + k));
      if (!j) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(' + (i % 4 ? '255,165,60' : '255,244,187') + ',' + (.64 * s * (1 - k * .6)) + ')';
    ctx.lineWidth = .016 + .027 * (1 - k); ctx.stroke();
  }
  const jet = clamp((p - .12) / .55) * s;
  for (const side of [-1, 1]) {
    const length = (.4 + 2.9 * jet) * side;
    const gradient = ctx.createLinearGradient(0, .76 * side, 0, length + side);
    gradient.addColorStop(0, 'rgba(248,210,157,' + jet * .58 + ')');
    gradient.addColorStop(.32, 'rgba(184,204,245,' + jet * .36 + ')');
    gradient.addColorStop(1, 'rgba(144,164,245,0)');
    for (let i = 0; i < 14; i++) {
      const width = .04 + .19 * i / 14;
      ctx.beginPath(); ctx.moveTo((i - 7) * .009, .90 * side);
      ctx.bezierCurveTo(width * Math.sin(i * .5 + time * .5), length * .5, width * Math.cos(i + time * .2), length * .85, (i - 7) * .042, length + side);
      ctx.strokeStyle = gradient; ctx.lineWidth = .019 + (i % 3) * .007; ctx.stroke();
    }
  }
  ctx.restore();
}

function ringEvent(ctx, r, phase, time, front) {
  if (!phase || phase.strength < .004) return;
  const { progress: p, strength: s } = phase;
  ctx.save(); ctx.rotate(-.30 + Math.sin(p * TAU) * .10); ctx.scale(r, r);
  const start = front ? 0 : Math.PI;
  for (let band = 0; band < 36; band++) {
    const k = band / 35;
    const radius = 1.23 + k * (.71 + .69 * s);
    const phaseAngle = time * (.22 - .09 * k) + p * TAU * 1.3 + band * .735;
    const brightness = (.19 + .81 * Math.sin(k * Math.PI * 3.4) ** 2) * s;
    ctx.strokeStyle = 'rgba(' + (band % 6 ? '236,180,112' : '244,235,198') + ',' + (.28 * brightness) + ')';
    ctx.lineWidth = .012 + .018 * (1 - k);
    ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * .27, 0, start, start + Math.PI); ctx.stroke();
    for (let j = 0; j < 12; j++) {
      const a = start + ((j * .253 + phaseAngle) % Math.PI + Math.PI) % Math.PI;
      const size = .013 + .013 * Math.sin(band + j) ** 2;
      ctx.fillStyle = 'rgba(255,220,167,' + (.80 * brightness) + ')';
      ctx.fillRect(Math.cos(a) * radius, Math.sin(a) * radius * .27, size * 1.7, size);
    }
  }
  ctx.restore();
}

function planetAurora(ctx, radius, phase, time) {
  if (!phase || phase.strength < .004) return;
  const { strength: s, progress: p } = phase;
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.clip(); ctx.scale(radius, radius);
  for (let i = 0; i < 78; i++) {
    const x = (i / 77 - .5) * 1.72, y = -.53 + x * x * .26;
    const wave = .5 + .5 * Math.sin(x * 9 + time * .62 + Math.sin(x * 13 - p * 4));
    const top = y - (.04 + wave * .39) * s;
    const color = i % 4 ? '140,220,201' : '247,211,137';
    const gradient = ctx.createLinearGradient(x, top, x, y);
    gradient.addColorStop(0, 'rgba(' + color + ',0)');
    gradient.addColorStop(1, 'rgba(' + color + ',' + ((.14 + .71 * wave) * s) + ')');
    ctx.strokeStyle = gradient; ctx.lineWidth = .024;
    ctx.beginPath(); ctx.moveTo(x + .08, top); ctx.quadraticCurveTo(x - .03, (y + top) / 2, x, y); ctx.stroke();
  }
  ctx.restore();
}

function densityWave(ctx, r, phase) {
  if (!phase || phase.strength < .004) return;
  const { progress: p, strength: s } = phase;
  const front = .045 + p * .89;
  for (let arm = 0; arm < 3; arm++) {
    for (let j = 0; j < 90; j++) {
      const t = .025 + j / 98;
      const gain = Math.exp(-((t - front) ** 2) / .018) * s;
      if (gain < .012) continue;
      const a = 3.6 * Math.log(.09 + t) + arm * TAU / 3;
      const x = Math.cos(a) * t * r, y = Math.sin(a) * t * r;
      const next = t + .012, angle = 3.6 * Math.log(.09 + next) + arm * TAU / 3;
      ctx.strokeStyle = 'rgba(255,211,137,' + gain * .72 + ')';
      ctx.lineWidth = Math.max(.6, r * (.002 + .009 * gain));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(Math.cos(angle) * next * r, Math.sin(angle) * next * r); ctx.stroke();
      if ((j + arm * 17) % 11 === 0) glint(ctx, x, y, Math.max(.7, r * .014) * gain, '255,231,181');
    }
  }
}

function cometAt(t, compact) {
  const x = compact ? -.09 + 1.22 * t : .25 + .88 * t;
  const y = .09 + t * .29 + .21 * t * t + .107 * Math.sin(t * Math.PI * 1.5);
  return [x, y];
}

function drawComet(ctx, f, w, h, unit, compact) {
  if (f < 0 || f > 1) return;
  const opacity = Math.min(1, f * 10, (1 - f) * 8);
  ctx.save(); ctx.globalAlpha = opacity;
  const [headX, headY] = cometAt(f, compact);
  for (let strand = 0; strand < 22; strand++) {
    // A narrow blue ion tail separates from the broader warm dust plume.
    const ion = strand < 5;
    const delta = ion ? (strand - 2) / 3 : (strand - 13) / 8;
    const tail = (ion ? .24 : .15) + .035 * Math.cos(strand * 2.2 + f * 6);
    const tip = cometAt(f - tail, compact);
    const g = ctx.createLinearGradient(headX * w, headY * h, tip[0] * w, tip[1] * h);
    g.addColorStop(0, 'rgba(255,249,214,.8)');
    g.addColorStop(.17, ion ? 'rgba(154,204,237,.43)' : 'rgba(255,203,123,.53)');
    g.addColorStop(1, 'rgba(130,136,158,0)');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(.5, unit * (.001 + .0017 * (1 - Math.abs(delta))));
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const p = i / 14, t = f - p * tail, pos = cometAt(t, compact);
      const y = pos[1] * h + p * p * (ion ? -.04 : delta * .035 + .015) * unit +
        p * unit * (ion ? .002 : .006) * Math.sin(p * 13 + strand * .64 - f * 12);
      if (!i) ctx.moveTo(pos[0] * w, y); else ctx.lineTo(pos[0] * w, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 78; i++) {
    const age = (i * .618034 + f * .51) % 1;
    const pos = cometAt(f - age * .20, compact);
    const fan = Math.sin(i * 131.6) * age * age * h * .042;
    const size = Math.max(.4, unit * .0027 * (1 - age));
    ctx.fillStyle = 'rgba(255,213,146,' + (.58 * (1 - age) ** 2) + ')';
    ctx.fillRect(pos[0] * w, pos[1] * h + fan + .012 * h * age, size, size);
  }
  glint(ctx, headX * w, headY * h, Math.max(1.5, unit * .008), '255,220,157');
  ctx.restore();
}

export function createSpace2D(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;
  const spirals = [galaxy(51, 3), galaxy(127, 2)];
  const disc = accretion(), flare = corona(), moon = moonSprite();
  const planetTexture = globe('planet', 168), sunTexture = globe('sun', 110);
  const rng = random(8136);
  const sparks = Array.from({ length: 114 }, () => ({
    a: rng() * TAU, orbit: 1.06 + rng() ** 1.7 * 2.8, size: .48 + rng() ** 4 * 1.15, phase: rng() * 7
  }));
  let w = 1, h = 1, dpr = 1, skies = [], targets = [];
  let nurseryPlate = null;
  const youngStars = Array.from({ length: 89 }, () => ({
    x: rng() * 1.8 - .90, error: (rng() + rng() - 1) * .20, scale: .3 + rng() ** 5 * 3.5, phase: rng() * TAU
  }));

  function resize(width, height, pixelRatio = 1) {
    w = Math.max(1, Math.round(width)); h = Math.max(1, Math.round(height)); dpr = pixelRatio;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const count = Math.min(1800, Math.round(w * h / 850));
    skies = [fieldLayer(119, count, w + 64, h + 36), fieldLayer(191, Math.round(count * .3), w + 64, h + 36)];
  }

  function draw(frame) {
    const { time: t, compact, yaw, pitch, impulse, scroll, comet, focus } = frame;
    const theater = clamp(frame.immersive ?? 0);
    const journey = flightAt(scroll);
    const activity = frame.activity ?? {};
    const sunEvent = activityPhase(activity.sun);
    const holeEvent = activityPhase(activity.horizon);
    const planetEvent = activityPhase(activity.planet);
    const spiralEvent = activityPhase(activity.galaxy);
    targets = [];
    const target = (body, x, y, r, part) => {
      if (x >= 0 && x <= w && y >= 0 && y <= h && r >= 4) targets.push({ body, part, x, y, r });
    };
    const unit = (compact ? Math.min(w * 1.10, h * 1.20) : Math.min(w * .64, h * 1.17)) * (1 + .10 * theater);
    const v0 = clamp(focus), v1 = clamp(focus - 1);
    const camera = (a, b, c) => mix(mix(a, b, v0), c, v1);
    const drift = Math.sin(t * .11) * .013, sweep = Math.cos(t * .13) * .008;
    const px = yaw * .032 + drift, py = pitch * .022 + sweep - scroll * .045;
    const center = (x, y, parallax) => [(x + px * parallax) * w, (y + py * parallax) * h];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, 0, w, h);
    const lightX = (compact ? .52 : .76) * w;
    haze(ctx, lightX, h * .49, w * .59, h * .78, '32,37,51', .88);
    skies.forEach((image, i) => {
      ctx.globalAlpha = i ? .82 : .68;
      ctx.drawImage(image, -32 + px * 130 * (i + 1), -18 + py * 110 * (i + 1));
    });
    ctx.globalAlpha = 1;
    const g = journey.galaxies;
    const [sunAnchorX, sunAnchorY, sunScale, holeX, holeY, holeScale, planetAnchorX, planetAnchorY, planetScale] = journey.bodies;
    const mainGalaxyShift = compact ? -.21 : -.22 * theater;
    const smallGalaxyShift = compact ? -.08 : -.04 * theater;
    const renderedGalaxies = [];
    for (let i = 0; i < 2; i++) {
      const [x, y, scale, angle, tilt, alpha] = g.slice(i * 6, i * 6 + 6);
      let gx = x + (i ? smallGalaxyShift : mainGalaxyShift) * journey.original;
      const gy = y - (compact ? (i ? .04 : .08) : 0) * journey.original;
      if (journey.pair) gx += Math.sin(t * .085) * .025 * journey.pair * (i ? 1 : -1);
      const [cx, cy] = center(gx, gy, i ? .18 : .41);
      const r = unit * (scale - (compact ? (i ? .09 : .11) : 0) * journey.original) * camera(1, .94, .82);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle + yaw * .025);
      ctx.scale(1, tilt + pitch * .025); ctx.rotate(t * (i ? -.093 : .101) + i * 1.2);
      ctx.globalAlpha = alpha;
      ctx.drawImage(spirals[i], -r, -r, 2 * r, 2 * r);
      densityWave(ctx, r, spiralEvent);
      ctx.restore();
      target('galaxy', cx, cy, r * Math.min(.42, tilt * .72));
      renderedGalaxies.push({ x: cx, y: cy });
    }
    tidalBridge(ctx, renderedGalaxies[0], renderedGalaxies[1], journey.pair, t);
    if (journey.nursery + journey.outer + journey.deep > .02) {
      nurseryPlate ??= gasCloud();
      const layers = [
        [journey.outer * .76, .74, .72, -.31, 1.14],
        [journey.nursery, .42, .54, -.44, 1.80],
        [journey.deep * .69, .28, .60, .62, 1.20]
      ];
      for (const [strength, x, y, angle, scale] of layers) {
        if (strength < .01) continue;
        const [cx, cy] = center(x, y, .41);
        const rw = unit * scale, rh = rw * .58;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle + Math.sin(t * .045) * .055);
        ctx.globalAlpha = strength;
        ctx.drawImage(nurseryPlate, -rw * .5, -rh * .5, rw, rh);
        for (const star of youngStars) {
          const v = -.35 * star.x + .20 * Math.sin(4.8 * star.x + star.phase * .11) + star.error;
          const radius = Math.max(.25, unit / 640) * star.scale;
          const light = .52 + .48 * Math.sin(t * .52 + star.phase) ** 2;
          ctx.globalAlpha = strength * light;
          if (star.scale > 2.5) glint(ctx, star.x * rw * .5, v * rh * .5, radius, '255,224,173');
          else { ctx.fillStyle = '#dae5ed'; ctx.fillRect(star.x * rw * .5, v * rh * .5, radius, radius); }
        }
        ctx.restore();
      }
    }
    const [sunX, sunY] = center(sunAnchorX + journey.original * (compact ? -.30 : -.26 * theater), sunAnchorY - (compact ? .03 * journey.original : 0), .63);
    const sr = unit * (compact ? .038 : .035) * sunScale * camera(1, .83, .67);
    target('sun', sunX, sunY, sr * 1.23);
    solarEruption(ctx, sunX, sunY, sr, sunEvent, t);
    ctx.save(); ctx.translate(sunX, sunY);
    ctx.rotate(t * .075); const glow = sr * 2.35 * (1 + Math.sin(t * 1.13) * .035 + impulse * .14);
    ctx.drawImage(flare, -glow, -glow, 2 * glow, 2 * glow); ctx.restore();
    ctx.drawImage(sunTexture(t), sunX - sr, sunY - sr, sr * 2, sr * 2);
    haze(ctx, sunX, sunY, sr * 5, sr * .10, '255,216,146', .35);

    const baseHoleX = compact ? camera(.51, .49, .65) : mix(camera(.72, .72, .85), camera(.57, .52, .79), theater);
    const [bx, by] = center(holeX + (baseHoleX - .72) * journey.original, holeY + (camera(.47, .48, .33) - .47) * journey.original, .83);
    const r = unit * (compact ? .102 : .093) * holeScale * camera(1, 1.39, .67) * (1 + impulse * .034);
    target('horizon', bx, by, r * 1.12);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-.125 + yaw * .032 + .017 * Math.sin(t * .15));
    haze(ctx, 0, -r * .23, r * 3.65, r * 1.87, '215,128,49', .29 + impulse * .13);
    haze(ctx, -r * .42, 0, r * 4, r * .30, '255,180,77', .43);
    const shadow = ctx.createRadialGradient(0, -r * .05, r * .76, 0, 0, r * 1.04);
    shadow.addColorStop(0, '#020306'); shadow.addColorStop(.78, '#09090b');
    shadow.addColorStop(.94, '#34241e'); shadow.addColorStop(1, 'rgba(241,175,91,.17)');
    ctx.fillStyle = shadow; ctx.beginPath(); ctx.arc(0, 0, 1.035 * r, 0, TAU); ctx.fill();
    ctx.drawImage(disc, -r * 338 / 75, -r * 160 / 75, r * 676 / 75, r * 320 / 75);
    for (const s of sparks) {
      const a = s.a + t * (.45 / s.orbit ** 1.4);
      const [x, y] = diskPoint(a, s.orbit, .01 * Math.sin(a * 4 + s.phase));
      ctx.fillStyle = 'rgba(255,226,168,' + (.23 + .47 * Math.cos(a + s.phase) ** 2) + ')';
      ctx.fillRect(x * r, y * r, s.size * r / 70, Math.max(.45, s.size * r / 110));
    }
    // Bright gas filaments shear at different orbital velocities.
    for (let i = 0; i < 11; i++) {
      const orbit = 1.13 + i * .155;
      const head = i * 2.327 + t * (.84 / orbit ** 1.5);
      for (let j = 0; j < 7; j++) {
        const a = head - j * .036, [x0, y0] = diskPoint(a, orbit);
        const [x1, y1] = diskPoint(a + .039, orbit);
        ctx.strokeStyle = 'rgba(255,217,145,' + ((1 - j / 7) * (.43 - i * .011)) + ')';
        ctx.lineWidth = Math.max(.48, r * (.018 - j * .0015));
        ctx.beginPath(); ctx.moveTo(x0 * r, y0 * r); ctx.lineTo(x1 * r, y1 * r); ctx.stroke();
      }
    }
    horizonSurge(ctx, r, holeEvent, t);
    ctx.restore();

    const basePlanetX = compact ? camera(.76, .94, .52) : mix(camera(.86, .96, .69), camera(.78, .93, .54), theater);
    const [planetX, planetY] = center(planetAnchorX + (basePlanetX - .86) * journey.original, planetAnchorY + (camera(.77, .84, .59) - .77) * journey.original, 1.34);
    const pr = unit * (compact ? .113 : .128) * planetScale * camera(1, .64, 2.00);
    const lunar = t * .31 + .74 + (planetEvent ? planetEvent.progress * TAU : 0);
    const lx = Math.cos(lunar) * pr * (1.7 + (planetEvent ? .40 * planetEvent.strength : 0));
    const ly = Math.sin(lunar) * pr * .38 - lx * .22;
    const mr = pr * (.174 + .025 * Math.sin(lunar));
    const drawMoon = () => ctx.drawImage(moon, planetX + lx - mr, planetY + ly - mr, 2 * mr, 2 * mr);
    if (Math.sin(lunar) < 0) drawMoon();
    ctx.save(); ctx.translate(planetX, planetY); ringEvent(ctx, pr, planetEvent, t, false); ctx.restore();
    haze(ctx, planetX, planetY, pr * 1.23, pr * 1.23, '130,152,178', .28);
    ctx.save(); ctx.translate(planetX, planetY); ctx.rotate(-.28 + yaw * .022);
    ctx.drawImage(planetTexture(t), -pr, -pr, 2 * pr, 2 * pr);
    planetAurora(ctx, pr, planetEvent, t);
    ctx.restore();
    ctx.save(); ctx.translate(planetX, planetY); ringEvent(ctx, pr, planetEvent, t, true); ctx.restore();
    if (Math.sin(lunar) >= 0) drawMoon();
    if (Math.sin(lunar) >= 0 || Math.hypot(lx, ly) > pr) target('planet', planetX + lx, planetY + ly, mr, 'moon');
    // Reverse painter order for picking, with the primary planet before its moon.
    target('planet', planetX, planetY, pr * 1.03);
    drawComet(ctx, comet, w, h, unit, compact);

    if (!compact) {
      ctx.globalAlpha = (1 - theater) * journey.original;
      const shade = ctx.createLinearGradient(0, 0, w * .56, 0);
      shade.addColorStop(0, 'rgba(4,6,10,.78)'); shade.addColorStop(.55, 'rgba(4,6,10,.58)'); shade.addColorStop(1, 'rgba(4,6,10,0)');
      ctx.fillStyle = shade; ctx.fillRect(0, 0, w * .56, h);
      ctx.globalAlpha = 1;
    }
  }

  return { resize, draw, getTargets() { return targets.slice().reverse(); }, destroy() { skies = []; targets = []; nurseryPlate = null; } };
}
