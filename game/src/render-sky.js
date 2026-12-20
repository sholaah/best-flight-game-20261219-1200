// render-sky.js — painterly Nusantara sky: layered sunset gradients, a low
// sun with god-rays, sculpted cloud banks, a glittering sea and the
// volcanic archipelago sliding past below. Deterministic per seed so the
// staged screenshots are stable renders of the game's own code.

export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const SKY_STOPS = {
  golden: ['#1d2a5e', '#4a2c6d', '#9c3d5e', '#e2603f', '#ff9e57', '#ffd98a'],
  storm: ['#101826', '#22314a', '#3d5a73', '#5f7f96', '#8fa8b5', '#c3cfd2'],
  night: ['#050914', '#0b1533', '#16265c', '#27407c', '#3d5a96', '#6d87b8'],
  dawn: ['#2b3a67', '#5a4a7a', '#b56576', '#e88ca0', '#ffc8a2', '#fff0d6'],
};

export function skyMode(weather) {
  if (!weather) return 'golden';
  if (weather.inStorm) return 'storm';
  if (weather.isNight) return 'night';
  if (weather.now.name.startsWith('Trade')) return 'dawn';
  return 'golden';
}

export function drawSky(ctx, W, H, mode, time) {
  const stops = SKY_STOPS[mode] || SKY_STOPS.golden;
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Stars fade in at night and high in the golden sky.
  const rng = seeded(4242);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 130; i++) {
    const x = rng() * W, y = rng() * H * 0.42, r = rng() * 1.5 + 0.4;
    ctx.globalAlpha = (mode === 'night' ? 0.9 : 0.35) * (1 - y / (H * 0.5));
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (mode === 'night') drawMoon(ctx, W * 0.82, H * 0.16);
  else drawSun(ctx, W * 0.70, H * 0.60, mode);
  drawCloudBanks(ctx, W, H, mode, time);
  drawMountainRidges(ctx, W, H, mode);
}

// Three hazed ridge lines stacked toward the horizon — aerial perspective
// instead of one flat triangle range. Far ridges dissolve into the sunset.
function drawMountainRidges(ctx, W, H, mode) {
  const horizon = H * 0.665;
  const palettes = {
    golden: ['rgba(196,110,120,0.42)', 'rgba(134,78,108,0.50)', 'rgba(84,52,96,0.52)'],
    storm: ['rgba(130,156,172,0.4)', 'rgba(96,120,142,0.48)', 'rgba(60,80,104,0.52)'],
    night: ['rgba(70,96,150,0.36)', 'rgba(54,76,126,0.46)', 'rgba(30,44,84,0.55)'],
    dawn: ['rgba(216,150,158,0.42)', 'rgba(158,108,138,0.5)', 'rgba(96,68,108,0.52)'],
  }[mode] || [];
  const layers = [
    { base: horizon - 6, amp: 118, seed: 811, jag: 26 },
    { base: horizon + 2, amp: 86, seed: 947, jag: 34 },
    { base: horizon + 10, amp: 38, seed: 1063, jag: 30 },
  ];
  layers.forEach((layer, li) => {
    const rng = seeded(layer.seed);
    const peaks = [];
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const swell = Math.sin(t * Math.PI * (2.2 + li * 0.7) + li * 1.9) * 0.5 + 0.5;
      peaks.push([t * W, layer.base - layer.amp * (0.28 + swell * 0.72) - rng() * layer.jag]);
    }
    ctx.fillStyle = palettes[li];
    ctx.beginPath();
    ctx.moveTo(-4, layer.base + 14);
    peaks.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(W + 4, layer.base + 14);
    ctx.closePath(); ctx.fill();
    // Sun-kissed crest line on the two nearer ridges.
    if (li > 0) {
      ctx.strokeStyle = mode === 'night'
        ? 'rgba(150,180,235,0.5)' : 'rgba(255,180,118,0.65)';
      ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      ctx.beginPath();
      peaks.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }
    // Haze sheet pooling at the foot of each ridge.
    const haze = ctx.createLinearGradient(0, layer.base - 44, 0, layer.base + 14);
    haze.addColorStop(0, 'rgba(255,190,150,0)');
    haze.addColorStop(1, mode === 'night' ? 'rgba(90,120,190,0.20)' : 'rgba(255,170,120,0.22)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, layer.base - 44, W, 58);
  });
}

export function drawVignette(ctx, W, H) {
  // Cinematic falloff: corners sink, the tow scene in the middle pops.
  const g = ctx.createRadialGradient(W * 0.52, H * 0.46, H * 0.34, W * 0.52, H * 0.5, W * 0.78);
  g.addColorStop(0, 'rgba(8,6,28,0)');
  g.addColorStop(0.72, 'rgba(8,6,28,0.10)');
  g.addColorStop(1, 'rgba(8,6,28,0.46)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawSun(ctx, x, y, mode) {
  const halo = ctx.createRadialGradient(x, y, 10, x, y, 340);
  halo.addColorStop(0, mode === 'storm' ? 'rgba(220,228,230,0.55)' : 'rgba(255,214,140,0.95)');
  halo.addColorStop(0.25, mode === 'storm' ? 'rgba(180,196,205,0.28)' : 'rgba(255,150,80,0.55)');
  halo.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 360, y - 360, 720, 720);
  // God-rays fanning from behind the cloud deck.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = mode === 'storm' ? 'rgba(255,255,255,0.05)' : 'rgba(255,205,130,0.13)';
  for (let i = 0; i < 7; i++) {
    const a = -2.6 + i * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.05) * 900, Math.sin(a - 0.05) * 900);
    ctx.lineTo(Math.cos(a + 0.05) * 900, Math.sin(a + 0.05) * 900);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const disc = ctx.createRadialGradient(x, y, 4, x, y, 58);
  disc.addColorStop(0, '#fff7e0'); disc.addColorStop(0.8, '#ffd98a'); disc.addColorStop(1, '#ffab5e');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(x, y, 56, 0, Math.PI * 2); ctx.fill();
  // Horizontal lens streak through the disc — a photographer's sunset.
  const streak = ctx.createLinearGradient(x - 330, y, x + 330, y);
  streak.addColorStop(0, 'rgba(255,200,130,0)');
  streak.addColorStop(0.5, mode === 'storm' ? 'rgba(230,238,240,0.35)' : 'rgba(255,224,170,0.65)');
  streak.addColorStop(1, 'rgba(255,200,130,0)');
  ctx.fillStyle = streak;
  ctx.beginPath(); ctx.ellipse(x, y, 330, 7, 0, 0, Math.PI * 2); ctx.fill();
}

function drawMoon(ctx, x, y) {
  const halo = ctx.createRadialGradient(x, y, 8, x, y, 190);
  halo.addColorStop(0, 'rgba(200,220,255,0.7)'); halo.addColorStop(1, 'rgba(160,190,255,0)');
  ctx.fillStyle = halo; ctx.fillRect(x - 200, y - 200, 400, 400);
  ctx.fillStyle = '#eef3ff';
  ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,175,205,0.55)';
  [[-12, -8, 8], [14, 10, 6], [4, -20, 5], [-20, 14, 5]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
  });
}

function cloudPuff(ctx, x, y, rx, ry, color, alpha) {
  const g = ctx.createRadialGradient(x, y - ry * 0.35, 4, x, y, rx);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawCloudBanks(ctx, W, H, mode, time) {
  const lit = { golden: '#ffb98a', storm: '#9db4c0', night: '#33508a', dawn: '#ffc4b0' }[mode];
  const shade = { golden: '#5e3560', storm: '#2c3e52', night: '#101d42', dawn: '#6d4a72' }[mode];
  const layers = [
    { y: 0.20, n: 7, s: 150, speed: 4, a: 0.5 },
    { y: 0.38, n: 6, s: 210, speed: 9, a: 0.65 },
    { y: 0.58, n: 5, s: 300, speed: 17, a: 0.8 },
  ];
  layers.forEach((layer, li) => {
    const rng = seeded(1000 + li * 77);
    for (let i = 0; i < layer.n; i++) {
      const baseX = rng() * (W + 500) - 250;
      const drift = ((time * layer.speed) % (W + 500));
      const x = ((baseX - drift) % (W + 500) + W + 500) % (W + 500) - 250;
      const y = H * layer.y + (rng() - 0.5) * 46;
      const s = layer.s * (0.75 + rng() * 0.6);
      // Sculpted bank: dark belly, lit body, bright cauliflower crown.
      cloudPuff(ctx, x, y + s * 0.22, s * 1.08, s * 0.36, shade, layer.a);
      cloudPuff(ctx, x - s * 0.38, y + s * 0.10, s * 0.66, s * 0.30, shade, layer.a * 0.9);
      cloudPuff(ctx, x + s * 0.42, y + s * 0.12, s * 0.60, s * 0.28, shade, layer.a * 0.9);
      cloudPuff(ctx, x - s * 0.25, y, s * 0.74, s * 0.32, lit, layer.a * 0.98);
      cloudPuff(ctx, x + s * 0.3, y - s * 0.1, s * 0.57, s * 0.28, lit, layer.a * 0.9);
      cloudPuff(ctx, x - s * 0.05, y - s * 0.20, s * 0.46, s * 0.24, lit, layer.a * 0.85);
      cloudPuff(ctx, x - s * 0.28, y - s * 0.16, s * 0.34, s * 0.17, '#fff1dc', layer.a * 0.55);
    }
  });
}

export function drawSeaAndIslands(ctx, W, H, mode, time, heading) {
  const horizon = H * 0.665;
  const sea = ctx.createLinearGradient(0, horizon, 0, H);
  const seaStops = {
    golden: ['#e8834f', '#8c4460', '#33275c'],
    storm: ['#6d8a99', '#3d5a73', '#1c2c40'],
    night: ['#27407c', '#16265c', '#081026'],
    dawn: ['#e8a0a8', '#7a5a8c', '#2e2a5e'],
  }[mode];
  seaStops.forEach((c, i) => sea.addColorStop(i / (seaStops.length - 1), c));
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, W, H - horizon);

  // Sun glitter path on the water.
  const rng = seeded(777);
  ctx.fillStyle = mode === 'night' ? '#bcd2ff' : '#ffe3ae';
  for (let i = 0; i < 260; i++) {
    const t = rng();
    const y = horizon + 4 + t * (H - horizon - 8);
    const spread = 26 + t * 230;
    const x = W * 0.70 + (rng() - 0.5) * 2 * spread + Math.sin(time * 1.4 + i) * 3;
    ctx.globalAlpha = 0.14 + rng() * 0.5 * (1 - t * 0.6);
    ctx.fillRect(x, y, 4 + rng() * 22 * t + 3, 1.6);
  }
  ctx.globalAlpha = 1;
  // Long swell lines rolling under the glitter path.
  ctx.strokeStyle = mode === 'night' ? 'rgba(150,180,240,0.28)' : 'rgba(255,205,160,0.30)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 9; i++) {
    const wy = horizon + 16 + i * ((H - horizon - 24) / 9);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 64) {
      const yy = wy + Math.sin(x * 0.012 + time * 1.1 + i * 1.7) * 2.6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Volcanic islands of the archipelago, parallaxing with heading.
  const islands = [
    { x: 0.06, s: 1.15, peak: 0.30 }, { x: 0.30, s: 0.8, peak: 0.20 },
    { x: 0.52, s: 0.62, peak: 0.16 }, { x: 0.88, s: 1.3, peak: 0.34 },
    { x: 0.70, s: 0.55, peak: 0.13 },
  ];
  islands.forEach((isle, i) => {
    const shift = ((heading * 0.6 + i * 173) % 140) - 70;
    drawVolcanoIsland(ctx, W * isle.x + shift, horizon + 6, 300 * isle.s, H * isle.peak, mode, i);
  });
}

function drawVolcanoIsland(ctx, cx, baseY, width, height, mode, seedIdx) {
  const dark = { golden: '#3a2450', storm: '#22314a', night: '#0d1836', dawn: '#46325e' }[mode];
  const rim = { golden: '#ff9e57', storm: '#8fa8b5', night: '#4a6aa8', dawn: '#ffb8a2' }[mode];
  const rng = seeded(300 + seedIdx * 31);
  const ridgePts = [[cx - width / 2, baseY]];
  const steps = 11;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const ridge = Math.sin(t * Math.PI) * height * (0.80 + rng() * 0.34);
    ridgePts.push([cx - width / 2 + width * t, baseY - ridge]);
  }
  ridgePts.push([cx + width / 2, baseY]);
  const trace = () => {
    ctx.beginPath();
    ridgePts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(cx - width / 2, baseY - height, cx + width / 2, baseY);
  g.addColorStop(0, dark); g.addColorStop(0.62, dark); g.addColorStop(1, '#120e2e');
  ctx.fillStyle = g; trace(); ctx.fill();
  // Faceted slopes: shadow gullies alternating with sunset-lit ribs.
  ctx.save();
  trace(); ctx.clip();
  for (let i = 1; i < ridgePts.length - 1; i++) {
    const [x, y] = ridgePts[i];
    ctx.fillStyle = i % 2
      ? (mode === 'night' ? 'rgba(110,150,220,0.16)' : 'rgba(255,158,92,0.20)')
      : 'rgba(8,6,30,0.30)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width * 0.10, baseY);
    ctx.lineTo(x - width * 0.055, baseY);
    ctx.closePath(); ctx.fill();
  }
  // Jungle speckle low on the slopes.
  ctx.fillStyle = mode === 'night' ? 'rgba(40,110,80,0.5)' : 'rgba(46,140,84,0.55)';
  for (let i = 0; i < 26; i++) {
    const x = cx - width * 0.42 + rng() * width * 0.84;
    const y = baseY - rng() * height * 0.34;
    ctx.beginPath(); ctx.arc(x, y, 2.4 + rng() * 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Foam collar where the island meets the sea.
  ctx.strokeStyle = mode === 'night' ? 'rgba(170,200,250,0.5)' : 'rgba(255,226,190,0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(cx, baseY + 3, width * 0.54, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
  // Lit rim on the sun side and a smoke plume from the crater.
  ctx.strokeStyle = rim; ctx.globalAlpha = 0.75; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx + width * 0.06, baseY - height * 0.94);
  ctx.quadraticCurveTo(cx + width * 0.3, baseY - height * 0.55, cx + width / 2, baseY - 2);
  ctx.stroke(); ctx.globalAlpha = 1;
  for (let i = 0; i < 6; i++) {
    cloudPuff(ctx, cx + i * 16, baseY - height - 8 - i * 13, 22 + i * 9, 11 + i * 4,
      mode === 'night' ? '#2b3a67' : '#e8c8b8', 0.30 - i * 0.035);
  }
  // Village lights along the shore.
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 14; i++) {
    const x = cx - width * 0.36 + rng() * width * 0.72;
    ctx.globalAlpha = 0.5 + rng() * 0.5;
    ctx.fillRect(x, baseY - 3 - rng() * 9, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
}

export function drawRain(ctx, W, H, time, strength) {
  ctx.strokeStyle = 'rgba(190,215,235,0.5)';
  ctx.lineWidth = 1.4;
  const rng = seeded(Math.floor(time * 24) + 5);
  ctx.beginPath();
  for (let i = 0; i < 240 * strength; i++) {
    const x = rng() * (W + 200) - 100, y = rng() * H;
    ctx.moveTo(x, y); ctx.lineTo(x - 13, y + 30);
  }
  ctx.stroke();
}
