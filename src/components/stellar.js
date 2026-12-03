// The static light, gas and surface layers are rasterized once per view.
// Orbital dust uses the same projected geometry for painting and animation.
const W = 1000;
const H = 680;
const CX = W / 2;
const CY = H / 2;
const TAU = Math.PI * 2;
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const smooth = n => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = Math.imul(1664525, state) + 1013904223 >>> 0;
    return state / 4294967296;
  };
}
const texture = new Float32Array(128 * 128);
const seedTexture = random(38389);
for (let i = 0; i < texture.length; i++) texture[i] = seedTexture();

function noise(x, y) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const a = smooth(x - ix),
    b = smooth(y - iy);
  const k = (iy & 127) * 128,
    l = (iy + 1 & 127) * 128;
  const u = ix & 127,
    v = ix + 1 & 127;
  return (texture[k + u] * (1 - a) + texture[k + v] * a) * (1 - b) + (texture[l + u] * (1 - a) + texture[l + v] * a) * b;
}

function turbulence(x, y) {
  return noise(x, y) * 0.54 + noise(x * 2.03 + 7, y * 2.03 - 9) * 0.27 + noise(x * 4.17 - 13, y * 4.17 + 5) * 0.13 + noise(x * 8.32, y * 8.32) * 0.06;
}

function bitmap(w, h, resolution, paint) {
  const layer = document.createElement('canvas');
  layer.width = Math.max(1, Math.round(w * resolution));
  layer.height = Math.max(1, Math.round(h * resolution));
  const ctx = layer.getContext('2d');
  if (ctx) {
    ctx.scale(layer.width / w, layer.height / h);
    paint(ctx);
  }
  return layer;
}

function pixels(w, h, paint) {
  const layer = document.createElement('canvas');
  layer.width = w;
  layer.height = h;
  const ctx = layer.getContext('2d');
  if (!ctx) return layer;
  const image = ctx.createImageData(w, h);
  paint(image.data);
  ctx.putImageData(image, 0, 0);
  return layer;
}

function halo(ctx, x, y, rx, ry, color, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${color},${strength})`);
  g.addColorStop(0.23, `rgba(${color},${strength * 0.54})`);
  g.addColorStop(0.58, `rgba(${color},${strength * 0.13})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function star(ctx, x, y, size, rgb, strength = 1) {
  halo(ctx, x, y, size * 1.4, size * 1.4, rgb, 0.45 * strength);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.09);
  for (let i = 0; i < 2; i++) {
    const l = size * (i ? 1.5 : 2.4);
    const g = ctx.createLinearGradient(-l, 0, l, 0);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.48, `rgba(${rgb},${strength * 0.65})`);
    g.addColorStop(0.5, `rgba(255,255,255,${strength})`);
    g.addColorStop(0.52, `rgba(${rgb},${strength * 0.65})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-l, 0);
    ctx.lineTo(0, -1);
    ctx.lineTo(l, 0);
    ctx.lineTo(0, 1);
    ctx.fill();
    ctx.rotate(Math.PI / 2);
  }
  ctx.restore();
  halo(ctx, x, y, Math.max(1.8, size * 0.31), Math.max(1.8, size * 0.31), '255,254,246', strength);
}

// Project two inclined debris planes. Positive depth puts dust in front of the star.

const belts = [{
  a: 268,
  b: 56,
  angle: -0.29,
  spread: 0.23,
  rgb: '255,202,134'
}, {
  a: 208,
  b: 72,
  angle: 0.67,
  spread: 0.10,
  rgb: '165,220,234'
}];

function project(belt, theta, radial = 1, lift = 0) {
  const sin = Math.sin(theta),
    cos = Math.cos(theta);
  const u = belt.a * cos * radial;
  const v = belt.b * sin * radial + lift;
  const ca = Math.cos(belt.angle),
    sa = Math.sin(belt.angle);
  return [CX + ca * u - sa * v, CY + sa * u + ca * v, sin];
}

function paintSky(ctx, w, h, wide) {
  const rand = random(76795);
  const cx = wide ? w * 0.75 : w * 0.5;
  halo(ctx, cx, h * 0.59, w * 0.49, h * 0.64, '30,53,87', 0.18);
  for (let i = 0; i < w * h / 760; i++) {
    const x = rand() * w,
      y = rand() * h;
    const s = 0.25 + rand() ** 4 * 1.16;
    const a = (0.16 + rand() ** 2 * 0.64) * (wide && x < w * 0.43 ? 0.48 : 1);
    ctx.fillStyle = `rgba(${i % 7 ? '187,210,233' : '244,209,167'},${a})`;
    ctx.fillRect(x, y, s, s);
    if (i % 127 === 10 && s > 0.84) star(ctx, x, y, 3.3, '188,217,244', a);
  }
}

// Domain-warped turbulence creates the gas, its folds and the dark lanes between them.

function cloudLayer(full, compact) {
  const w = full ? compact ? 350 : 500 : 220,
    h = Math.round(w * H / W);
  return pixels(w, h, data => {
    let k = 0;
    for (let py = 0; py < h; py++) {
      const y = py / h * 2 - 1;
      for (let px = 0; px < w; px++, k += 4) {
        const x = px / w * 2 - 1;
        const taper = smooth((1 - Math.abs(x)) * 5) * smooth((1 - Math.abs(y)) * 5);
        if (!taper) continue;
        const wx = turbulence(2.4 * x + 27, 2.4 * y + 9);
        const wy = turbulence(3.2 * x + 5, 3.2 * y + 59);
        const v = y + 0.57 * x + 0.21 * Math.sin(x * 3.1 + 1.1) + (wx - 0.5) * 0.57;
        const n = turbulence(4.9 * x + wx * 4.1 + 11, 5.6 * y + wy * 3.7);
        const filament = turbulence(11 * x + n * 7.1, 12 * y + wx * 5.2 + n * 5);
        const lane = v + (n - 0.5) * 0.58 + Math.sin(x * 4 + wy * 2) * 0.08;
        const core = Math.exp(-((lane - 0.075) ** 2) * 47) + Math.exp(-((lane + 0.27) ** 2) * 51) * 0.55;
        const mist = Math.exp(-v * v * 4.6) * (0.18 + 0.88 * n ** 2);
        const ridge = clamp((filament - 0.26) * 2.25) ** 1.9;
        const cool = smooth((x + 0.46) * 1.37 + (wy - 0.5) * 1.6);
        const violet = smooth((-y - 0.13) * 1.37 + (wx - 0.4) * 1.44);
        const detail = 0.96 + (noise(px * 0.29, py * 0.29) - 0.5) * 0.17;
        const density = (core * ridge * 0.9 + mist * 0.46) * taper * detail * (1 - Math.abs(x) * 0.28);
        const lit = clamp((density - 0.35) * 1.45);
        data[k] = (188 - cool * 110) * (1 - violet) + 139 * violet + lit * 89;
        data[k + 1] = (98 + cool * 43) * (1 - violet) + 108 * violet + lit * 91;
        data[k + 2] = (62 + cool * 96) * (1 - violet) + 165 * violet + lit * 85;
        data[k + 3] = Math.min(0.95, density * (full ? 1.95 : 0.39)) * 255;
      }
    }
  });
}

const sunPalette = [[9, 9, 17], [31, 16, 23], [73, 31, 27], [135, 56, 33], [194, 86, 38], [237, 133, 53], [255, 184, 83], [255, 222, 146], [255, 244, 208]];

function solarSurface(radius) {
  const size = 290;
  return pixels(size, size, data => {
    let k = 0;
    for (let y = 0; y < size; y++) {
      const v = (y + 0.5) / size * 2 - 1;
      for (let x = 0; x < size; x++, k += 4) {
        const u = (x + 0.5) / size * 2 - 1;
        const rr = u * u + v * v;
        if (rr >= 1) continue;
        const z = Math.sqrt(1 - rr);
        const sx = u * 5.5 + z * 3.1,
          sy = v * 5.5 - z * 1.6;
        const warp = turbulence(sx + 10, sy + 6);
        const swirl = turbulence(sx * 2.1 + warp * 5.6, sy * 2.1 + warp * 4.8);
        const cell = turbulence(sx * 8 + swirl * 7.2, sy * 8 + swirl * 6.3);
        const light = clamp((u * 0.49 - v * 0.7 + z * 0.38 + 0.18) / 1.07);
        const rim = (1 - z) ** 4 * 0.23;
        const grain = ((swirl - 0.47) * 0.43 + (cell - 0.5) * 0.21) * (light * 0.8 + 0.35);
        const value = clamp(0.045 + light ** 1.25 * 0.87 + grain + rim) * (sunPalette.length - 1);
        const idx = Math.min(sunPalette.length - 2, Math.floor(value)),
          f = value - idx;
        for (let c = 0; c < 3; c++) data[k + c] = sunPalette[idx][c] * (1 - f) + sunPalette[idx + 1][c] * f;
        data[k + 3] = clamp((1 - Math.sqrt(rr)) * radius * 2) * 255;
      }
    }
  });
}

function corona(ctx, r, eclipse) {
  const rand = random(eclipse ? 816 : 681);
  halo(ctx, CX + r * 0.13, CY - r * 0.2, r * 3.35, r * 2.9, '247,127,52', eclipse ? 0.32 : 0.28);
  halo(ctx, CX, CY, r * 1.77, r * 1.73, '255,166,78', eclipse ? 0.9 : 0.73);
  for (let i = 0; i < 128; i++) {
    const a = rand() * TAU,
      ca = Math.cos(a),
      sa = Math.sin(a);
    const prominence = 0.25 + noise(ca * 3 + 7, sa * 3 - 2) * 0.9;
    const rr = r * (0.97 + rand() * 0.08),
      w = r * (0.065 + rand() ** 2 * 0.22) * prominence;
    halo(ctx, CX + ca * rr, CY + sa * rr, w, w, '255,168,87', 0.14);
  }
  for (let i = 0; i < (eclipse ? 1950 : 1200); i++) {
    const a = rand() * TAU,
      ca = Math.cos(a),
      sa = Math.sin(a);
    const side = eclipse ? 1 : 0.32 + 0.68 * clamp((ca - sa + 1) * 0.56);
    const flame = 0.22 + noise(ca * 4 + 9, sa * 4 + 8) * 0.56 + noise(ca * 13, sa * 13) * 0.32;
    const length = (0.04 + rand() ** 3 * (eclipse ? 0.77 : 0.47)) * r * flame * side;
    const twist = (noise(ca * 7, sa * 7) - 0.5) * 0.54 * r;
    const cr = r * (0.97 + rand() * 0.035);
    ctx.beginPath();
    ctx.moveTo(CX + ca * cr, CY + sa * cr);
    ctx.quadraticCurveTo(CX + ca * (r + length * 0.5) - sa * twist * 0.15, CY + sa * (r + length * 0.5) + ca * twist * 0.15, CX + ca * (r + length) - sa * twist * 0.45, CY + sa * (r + length) + ca * twist * 0.45);
    ctx.strokeStyle = `rgba(255,${Math.floor(130 + rand() * 97)},${Math.floor(64 + rand() * 89)},${0.018 + rand() ** 2 * 0.106 * side})`;
    ctx.lineWidth = rand() * 1.4 + 0.25;
    ctx.stroke();
  }
  for (let i = 0; i < 145; i++) {
    const a = rand() * TAU,
      ca = Math.cos(a),
      sa = Math.sin(a);
    const rise = r * (0.017 + rand() ** 3 * 0.15);
    const spread = r * (0.02 + rand() * 0.075);
    const x = CX + ca * r,
      y = CY + sa * r;
    ctx.beginPath();
    ctx.moveTo(x - sa * spread, y + ca * spread);
    ctx.bezierCurveTo(x + ca * rise - sa * spread * 1.7, y + sa * rise + ca * spread * 1.7, x + ca * rise + sa * spread, y + sa * rise - ca * spread, x + sa * spread, y - ca * spread);
    ctx.strokeStyle = `rgba(255,188,103,${0.05 + rand() * 0.24})`;
    ctx.lineWidth = rand() * 0.75 + 0.3;
    ctx.stroke();
  }
}

function drawBelts(ctx, front) {
  const rand = random(front ? 5159 : 9122);
  const start = front ? 0 : Math.PI;
  belts.forEach((belt, b) => {
    const palette = b ? ['83,118,150', '119,167,184', '161,204,211', '215,235,235'] : ['132,85,60', '192,128,76', '237,180,113', '255,224,173'];
    for (let j = 0; j < (b ? 11 : 29); j++) {
      const radial = 1 + (rand() - 0.5) * belt.spread * 2;
      ctx.beginPath();
      for (let s = 0; s <= 110; s++) {
        const [x, y] = project(belt, start + s / 110 * Math.PI, radial);
        if (!s) ctx.moveTo(x, y);else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${belt.rgb},${(0.021 + rand() * 0.046) * (front ? 1.3 : 0.76)})`;
      ctx.lineWidth = b ? 0.55 : 0.65 + rand() * 1.2;
      ctx.stroke();
    }
    for (let j = 0; j < (b ? 3200 : 7500); j++) {
      const a = start + rand() * Math.PI;
      const band = Math.floor(rand() * 5);
      const grain = (rand() + rand() + rand() - 1.5) * 0.25;
      const radial = 1 + (band * 0.31 - 0.6 + grain + 0.1 * Math.sin(a * 7 + band)) * belt.spread;
      const spread = rand() ** 4 * (b ? 4 : 10) + 1.3;
      const [x, y] = project(belt, a, radial, (rand() - 0.5) * spread);
      const bright = rand(),
        s = 0.28 + bright ** 4 * 1.23;
      const density = 0.65 + 0.25 * Math.cos(a * 4 + radial * 17) + 0.15 * Math.sin(a * 11);
      const alpha = (0.18 + bright ** 2 * 0.68) * density * (front ? 1 : 0.74);
      ctx.fillStyle = `rgba(${palette[Math.min(3, Math.floor(bright * 4))]},${alpha})`;
      ctx.fillRect(x, y, s, s);
      if (j % 538 === 1 && bright > 0.52) star(ctx, x, y, 2.1 + rand() * 3, belt.rgb, 0.75);
    }
  });
}

function drawOrbital(ctx, textures) {
  textures.mist ??= cloudLayer(false, textures.compact);
  ctx.drawImage(textures.mist, 0, 0, W, H);
  drawBelts(ctx, false);
  const r = 82;
  corona(ctx, r, false);
  textures.surface ??= solarSurface(r);
  ctx.drawImage(textures.surface, CX - r, CY - r, r * 2, r * 2);
  drawBelts(ctx, true);
  star(ctx, CX + 0.56 * r, CY - 0.83 * r, 8, '255,204,132', 0.81);
  const p = project(belts[0], 2.53, 1.08);
  star(ctx, p[0], p[1], 10, '255,219,158');
}

function drawEclipse(ctx, textures) {
  const r = 99;
  textures.mist ??= cloudLayer(false, textures.compact);
  ctx.drawImage(textures.mist, 0, 0, W, H);
  // Two broad coronal streamers twist away from the occulting body.
  const rand = random(413);
  for (let i = 0; i < 520; i++) {
    const side = i % 2 ? 1 : -1;
    const phase = (rand() - 0.5) * 2;
    const length = 70 + rand() ** 1.6 * 205;
    const y = phase * (25 + rand() * 29);
    const x0 = CX + side * r * 0.79,
      y0 = CY - side * 22 + y;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + side * length * 0.21, y0 + y * 0.57 - side * 13, x0 + side * length * 0.7, y0 + y * 0.62 - side * 43, x0 + side * length, y0 + y * 0.68 - side * (38 + length * 0.15));
    ctx.lineWidth = 0.3 + rand() * 1.4;
    ctx.strokeStyle = `rgba(${i % 5 ? '243,172,100' : '199,211,242'},${0.015 + rand() * 0.04})`;
    ctx.stroke();
  }
  corona(ctx, r, true);
  const disc = ctx.createRadialGradient(CX - r * 0.17, CY + r * 0.22, 0, CX, CY, r);
  disc.addColorStop(0, '#090d19');
  disc.addColorStop(0.90, '#0c101a');
  disc.addColorStop(0.981, '#181925');
  disc.addColorStop(1, '#9b6740');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(CX, CY, r, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CX, CY, r, -1.57, -0.14);
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = '#ffe7b6';
  ctx.stroke();
  const a = -0.72,
    x = CX + Math.cos(a) * r,
    y = CY + Math.sin(a) * r;
  halo(ctx, x, y, 47, 47, '255,184,92', 0.95);
  star(ctx, x, y, 21, '255,223,163');
  halo(ctx, x, y, 10, 10, '255,255,240', 1);
}

const cradle = [[-131, -23, 16], [-104, -42, 6], [-44, -65, 10], [60, -99, 4], [128, -93, 7], [67, 57, 4], [-240, 50, 5], [226, -97, 6]];

function drawNebula(ctx, textures) {
  textures.gas ??= cloudLayer(true, textures.compact);
  ctx.drawImage(textures.gas, 0, 0, W, H);
  const rand = random(2729);
  for (let i = 0; i < 2600; i++) {
    const x = (rand() + rand() - 1) * 420;
    const y = -x * 0.34 - 28 - 34 * Math.sin(x / 120) + (rand() + rand() + rand() - 1.5) * 124;
    const s = 0.21 + rand() ** 4 * 1.5;
    ctx.fillStyle = `rgba(${i % 5 ? '187,214,239' : '255,213,162'},${0.08 + rand() ** 2 * 0.71})`;
    ctx.fillRect(CX + x, CY + y, s, s);
  }
  cradle.forEach(([x, y, s], i) => {
    const rgb = i % 3 ? '191,227,255' : '255,212,150';
    halo(ctx, CX + x, CY + y, s * 3.1, s * 2.8, rgb, 0.28);
    star(ctx, CX + x, CY + y, s, rgb);
  });
}

const scenes = {
  orbit: drawOrbital,
  eclipse: drawEclipse,
  nebula: drawNebula
};

/** data-stellar-layout="center" forces a centered art box on wide displays. */

export function mountStellar(canvas, onMotionChange = () => {}) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) {
    onMotionChange(false);
    return null;
  }
  const stage = canvas.closest('[data-stellar-stage],section,header') || canvas.parentElement || canvas;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let running = !media.matches,
    inView = true,
    frame = 0,
    last = 0,
    age = 0;
  let width = 0,
    height = 0,
    dpr = 1,
    worldWidth = 0,
    ox = 0,
    oy = 0;
  let tx = 0,
    ty = 0,
    dx = 0,
    dy = 0,
    pulseAt = -10;
  let mode = 'orbit',
    sky,
    world,
    previous = null,
    changedAt = -10;
  const cache = new Map();
  const textures = {
    compact: canvas.clientWidth < 650
  };
  let resolution = 0;
  const rand = random(419114);
  const motes = Array.from({
    length: 85
  }, (_, i) => ({
    index: i % 2,
    phase: rand() * TAU,
    speed: 0.045 + rand() * 0.075,
    radial: 0.9 + rand() * 0.2,
    size: 0.5 + rand() ** 3 * 1.4,
    wave: rand() * TAU,
    intensity: 0.38 + rand() * 0.5
  }));
  function getWorld() {
    if (!cache.has(mode)) cache.set(mode, bitmap(W, H, resolution, c => scenes[mode](c, textures)));
    return cache.get(mode);
  }
  function dynamics() {
    const elapsed = age - pulseAt;
    if (mode === 'orbit') {
      for (const m of motes) {
        const b = belts[m.index],
          angle = m.phase + age * m.speed * (m.index ? -1 : 1);
        const [x, y, z] = project(b, angle, m.radial);
        if (z < 0 && (x - CX) ** 2 + (y - CY) ** 2 < 82 ** 2) continue;
        ctx.fillStyle = `rgba(${b.rgb},${m.intensity * (0.59 + Math.sin(age + m.wave) * 0.30)})`;
        ctx.fillRect(x, y, m.size, m.size);
      }
      if (elapsed >= 0 && elapsed < 2) {
        for (const [i, b] of belts.entries()) {
          for (let j = 0; j < 15; j++) {
            const [x, y, z] = project(b, elapsed * 3.59 * (i ? -1 : 1) - j * 0.012 + 0.7);
            if (z < 0 && (x - CX) ** 2 + (y - CY) ** 2 < 82 ** 2) continue;
            halo(ctx, x, y, 5, 5, b.rgb, (1 - j / 15) * clamp((2 - elapsed) * 3) * 0.64);
          }
        }
      }
    } else if (mode === 'eclipse') {
      const x = CX + Math.cos(-0.72) * 99,
        y = CY + Math.sin(-0.72) * 99;
      halo(ctx, x, y, 20, 20, '255,236,185', 0.15 + 0.1 * Math.sin(age * 1.1));
      if (elapsed >= 0 && elapsed < 2.1) {
        const r = 99 + elapsed * 42;
        ctx.beginPath();
        ctx.arc(CX, CY, r, 0, TAU);
        ctx.strokeStyle = `rgba(242,195,133,${(1 - elapsed / 2.1) * 0.5})`;
        ctx.lineWidth = 1.35;
        ctx.stroke();
        halo(ctx, x, y, 48, 48, '255,211,145', (1 - elapsed / 2.1) * 0.7);
      }
    } else {
      cradle.forEach(([x, y, s], i) => {
        const pulse = elapsed >= 0 ? Math.max(0, 1 - Math.abs(elapsed - i * 0.12) * 2.7) : 0;
        const alpha = (0.5 + 0.5 * Math.sin(age * 0.71 + i * 2)) * 0.22 + pulse * 0.72;
        halo(ctx, CX + x, CY + y, s * (1.8 + pulse), s * (1.8 + pulse), i % 3 ? '167,229,252' : '255,211,139', alpha);
      });
    }
  }
  function render() {
    if (!sky || !world) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(sky, 0, 0, width, height);
    ctx.save();
    const scale = worldWidth / W;
    ctx.translate(ox + dx * 8.5 * scale, oy + dy * 6.5 * scale);
    ctx.scale(scale, scale);
    const blend = previous ? smooth((age - changedAt) / 0.46) : 1;
    if (previous && blend < 1) {
      ctx.globalAlpha = 1 - blend;
      ctx.drawImage(previous, 0, 0, W, H);
    } else previous = null;
    ctx.globalAlpha = blend;
    ctx.drawImage(world, 0, 0, W, H);
    dynamics();
    ctx.restore();
  }
  function resize() {
    const w = Math.round(canvas.clientWidth),
      h = Math.round(canvas.clientHeight);
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, 2100 / w);
    if (w === width && h === height && dpr === ratio) return;
    width = w;
    height = h;
    dpr = ratio;
    canvas.width = Math.ceil(w * ratio);
    canvas.height = Math.ceil(h * ratio);
    const layout = canvas.getAttribute('data-stellar-layout');
    const wide = layout === 'wide' || layout !== 'center' && w >= 840 && w / h > 1.18;
    worldWidth = Math.min(w * (wide ? 0.66 : 1.3), h * (wide ? 1.84 : 2.04));
    ox = w * (wide ? 0.75 : 0.5) - worldWidth * 0.5;
    oy = h * 0.5 - worldWidth * H / W * 0.5;
    sky = bitmap(w, h, ratio, c => paintSky(c, w, h, wide));
    // Browser address-bar resizes can fire repeatedly while scrolling on a phone.
    // Reuse the scene until the backing resolution actually crosses a size bucket.
    const quality = Math.min(1.75, Math.max(0.5, Math.ceil(worldWidth / W * dpr * 4) / 4));
    if (quality !== resolution) {
      resolution = quality;
      cache.clear();
    }
    previous = null;
    world = getWorld();
    render();
  }
  function animate(now) {
    frame = 0;
    if (!running || !inView || document.hidden) return;
    if (!last) last = now;
    if (now - last >= 32) {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      age += dt;
      const speed = 1 - Math.exp(-dt * 5);
      dx += (tx - dx) * speed;
      dy += (ty - dy) * speed;
      render();
    }
    frame = requestAnimationFrame(animate);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    const active = running && inView && !document.hidden;
    stage.dataset.stellarActive = String(active);
    if (active) frame = requestAnimationFrame(animate);
  }
  function setMotion(value) {
    running = value;
    if (!value) {
      tx = ty = dx = dy = 0;
      pulseAt = -10;
      previous = null;
      render();
    }
    onMotionChange(value);
    schedule();
  }
  function setMode(value) {
    if (!Object.hasOwn(scenes, value) || mode === value) return;
    previous = running && inView && !document.hidden ? world : null;
    changedAt = age;
    mode = value;
    pulseAt = -10;
    if (worldWidth) {
      world = getWorld();
      render();
    }
  }
  function preference(e) {
    setMotion(!e.matches);
  }
  function point(e) {
    if (!running || !width || !height) return;
    const b = canvas.getBoundingClientRect();
    tx = clamp((e.clientX - b.left) / width * 2 - 1, -1, 1);
    ty = clamp((e.clientY - b.top) / height * 2 - 1, -1, 1);
  }
  function leave() {
    tx = ty = 0;
  }
  function pulse() {
    if (running) pulseAt = age;
  }
  function press(e) {
    if (e.target.closest?.('button,a,input,textarea,select')) return;
    point(e);
    pulse();
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }) : null;
  io?.observe(canvas);
  media.addEventListener('change', preference);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', schedule);
  stage.addEventListener('pointermove', point, {
    passive: true
  });
  stage.addEventListener('pointerleave', leave);
  stage.addEventListener('pointerdown', press, {
    passive: true
  });
  resize();
  onMotionChange(running);
  schedule();
  return {
    toggle() {
      setMotion(!running);
    },
    pulse,
    setMode,
    destroy() {
      cancelAnimationFrame(frame);
      ro?.disconnect();
      io?.disconnect();
      media.removeEventListener('change', preference);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', schedule);
      stage.removeEventListener('pointermove', point);
      stage.removeEventListener('pointerleave', leave);
      stage.removeEventListener('pointerdown', press);
      delete stage.dataset.stellarActive;
      cache.clear();
      world = sky = previous = null;
    }
  };
}
