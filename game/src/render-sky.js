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
      cloudPuff(ctx, x, y + s * 0.16, s, s * 0.34, shade, layer.a);
      cloudPuff(ctx, x - s * 0.25, y, s * 0.72, s * 0.30, lit, layer.a * 0.95);
      cloudPuff(ctx, x + s * 0.3, y - s * 0.1, s * 0.55, s * 0.26, lit, layer.a * 0.85);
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
  ctx.beginPath();
  ctx.moveTo(cx - width / 2, baseY);
  const steps = 9;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const ridge = Math.sin(t * Math.PI) * height * (0.82 + rng() * 0.3);
    ctx.lineTo(cx - width / 2 + width * t, baseY - ridge);
  }
  ctx.lineTo(cx + width / 2, baseY);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx, baseY - height, cx, baseY);
  g.addColorStop(0, dark); g.addColorStop(1, '#120e2e');
  ctx.fillStyle = g; ctx.fill();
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
