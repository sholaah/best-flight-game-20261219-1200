// render-plane.js — a built-looking airliner painted with gradients:
// tapered fuselage, swept wing with two lit engines, tail fin in airline
// livery, a row of glowing windows, cockpit glass and nav lights.
// Drawn nose-right in a 560x190 box, scaled and flipped by the caller.

export function drawAirliner(ctx, opts) {
  const {
    x, y, scale = 1, flip = false, tilt = 0,
    body = '#f4f6fb', belly = '#8fa3c4', accent = '#ff7847', tail = '#c73e1d',
    gear = false, windowsLit = true, label = '', time = 0, alpha = 1,
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate((tilt * Math.PI) / 180);
  ctx.scale((flip ? -1 : 1) * scale, scale);

  drawContrail(ctx, time);
  drawDropShadow(ctx);
  drawFarWing(ctx, belly);
  drawTailFin(ctx, tail, accent);
  drawFuselage(ctx, body, belly, accent);
  drawWindows(ctx, windowsLit);
  drawCockpit(ctx);
  drawNearWing(ctx, body, belly, accent, time);
  drawTailPlanes(ctx, belly, accent);
  if (gear) drawGear(ctx);
  drawNavLights(ctx, time);
  if (label) drawLiveryLabel(ctx, label, tail);
  ctx.restore();
}

function drawContrail(ctx, time) {
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const x = -272 - t * 190, y = 6 + Math.sin(time * 2 + i * 1.3) * 4 + t * 16;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 15 + t * 44);
    g.addColorStop(0, `rgba(255,235,220,${0.34 * (1 - t)})`);
    g.addColorStop(1, 'rgba(255,235,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, 34 + t * 60, 10 + t * 22, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDropShadow(ctx) {
  // Soft painterly shadow cast down-sun, so the airframe lifts off the sky
  // and still reads as one big sprite at thumbnail size.
  const g = ctx.createRadialGradient(6, 74, 10, 6, 74, 290);
  g.addColorStop(0, 'rgba(24,16,52,0.42)');
  g.addColorStop(0.62, 'rgba(24,16,52,0.20)');
  g.addColorStop(1, 'rgba(24,16,52,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(6, 74, 292, 58, -0.04, 0, Math.PI * 2); ctx.fill();
}

function drawFarWing(ctx, belly) {
  const g = ctx.createLinearGradient(-90, -88, 40, -14);
  g.addColorStop(0, shade(belly, -6));
  g.addColorStop(1, shade(belly, -46));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-6, -16); ctx.lineTo(-104, -96); ctx.lineTo(-76, -99); ctx.lineTo(42, -22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,132,0.8)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-104, -96); ctx.stroke();
  ctx.strokeStyle = 'rgba(18,28,56,0.5)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-104, -96); ctx.lineTo(-76, -99); ctx.lineTo(42, -22); ctx.stroke();
}

function drawTailFin(ctx, tail, accent) {
  const g = ctx.createLinearGradient(-268, -118, -196, -10);
  g.addColorStop(0, tail); g.addColorStop(1, shade(tail, -34));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-262, -14);
  ctx.quadraticCurveTo(-258, -84, -228, -116);
  ctx.lineTo(-196, -116);
  ctx.quadraticCurveTo(-188, -62, -168, -16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,16,44,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-262, -14);
  ctx.quadraticCurveTo(-258, -84, -228, -116);
  ctx.lineTo(-196, -116);
  ctx.quadraticCurveTo(-188, -62, -168, -16);
  ctx.stroke();
  // Sunset rim down the fin's leading edge.
  ctx.strokeStyle = 'rgba(255,205,140,0.95)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-196, -114);
  ctx.quadraticCurveTo(-188, -62, -170, -18);
  ctx.stroke();
  // Sun-disc emblem of the archipelago on the fin.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(-222, -82, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-222, -82, 20, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-244, -66); ctx.quadraticCurveTo(-222, -56, -200, -66); ctx.stroke();
}

function drawFuselage(ctx, body, belly, accent) {
  // Cylindrical shading: hot crown, lit flank, cool shadowed belly with a
  // warm bounce from the sunset sea below — volume, not a flat capsule.
  const g = ctx.createLinearGradient(0, -48, 0, 46);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, '#fff4e2');
  g.addColorStop(0.42, body);
  g.addColorStop(0.72, belly);
  g.addColorStop(0.92, shade(belly, -34));
  g.addColorStop(1, 'rgba(255,150,90,0.85)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-272, -6);
  ctx.quadraticCurveTo(-276, -30, -238, -34);       // tail cone top
  ctx.lineTo(150, -40);
  ctx.quadraticCurveTo(244, -38, 272, -8);          // nose crown
  ctx.quadraticCurveTo(282, 6, 258, 20);            // nose tip
  ctx.quadraticCurveTo(210, 40, 120, 42);           // belly
  ctx.lineTo(-196, 34);
  ctx.quadraticCurveTo(-258, 26, -272, -6);
  ctx.closePath(); ctx.fill();
  // Bold silhouette outline so the airframe survives thumbnail downscaling.
  ctx.strokeStyle = 'rgba(22,26,58,0.62)'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round';
  ctx.stroke();
  // Specular sheen band along the upper flank.
  ctx.save();
  ctx.clip();
  const sheen = ctx.createLinearGradient(0, -44, 0, -6);
  sheen.addColorStop(0, 'rgba(255,255,255,0.95)');
  sheen.addColorStop(0.55, 'rgba(255,226,188,0.38)');
  sheen.addColorStop(1, 'rgba(255,226,188,0)');
  ctx.fillStyle = sheen;
  ctx.beginPath(); ctx.ellipse(-10, -34, 252, 17, -0.015, 0, Math.PI * 2); ctx.fill();
  // Cool reflected fill low on the belly.
  const bounce = ctx.createLinearGradient(0, 18, 0, 44);
  bounce.addColorStop(0, 'rgba(120,150,210,0)');
  bounce.addColorStop(1, 'rgba(255,140,80,0.34)');
  ctx.fillStyle = bounce;
  ctx.fillRect(-280, 16, 570, 30);
  ctx.restore();
  // Sunset rim light along the crown, thick enough to glow at small size.
  ctx.strokeStyle = 'rgba(255,196,120,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-238, -33); ctx.lineTo(150, -39);
  ctx.quadraticCurveTo(244, -37, 270, -9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,214,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-210, -35); ctx.lineTo(150, -40);
  ctx.quadraticCurveTo(238, -38, 264, -13);
  ctx.stroke();
  // Cheatline stripe sweeping up to the tail, gradient-shaded.
  const stripe = ctx.createLinearGradient(0, 2, 0, 34);
  stripe.addColorStop(0, shade(accent, 34));
  stripe.addColorStop(0.55, accent);
  stripe.addColorStop(1, shade(accent, -42));
  ctx.fillStyle = stripe;
  ctx.beginPath();
  ctx.moveTo(-266, 10); ctx.lineTo(196, 12);
  ctx.quadraticCurveTo(248, 12, 262, 0);
  ctx.lineTo(258, 20); ctx.quadraticCurveTo(210, 35, 150, 35);
  ctx.lineTo(-250, 27); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,26,10,0.45)'; ctx.lineWidth = 1.8; ctx.stroke();
  // Cargo door and panel seams.
  ctx.strokeStyle = 'rgba(70,90,130,0.35)'; ctx.lineWidth = 1.6;
  [-150, -60, 60, 150].forEach((px) => {
    ctx.beginPath(); ctx.moveTo(px, -38); ctx.quadraticCurveTo(px + 4, 0, px, 36); ctx.stroke();
  });
  ctx.strokeRect(96, 2, 46, 30);
}

function drawWindows(ctx, lit) {
  for (let i = 0; i < 26; i++) {
    const x = -196 + i * 15.5;
    if (x > 96 && x < 146) continue;               // wing root gap
    if (lit) {
      ctx.fillStyle = 'rgba(255,214,140,0.34)';
      ctx.beginPath(); ctx.arc(x + 5, -18, 11.5, 0, Math.PI * 2); ctx.fill();
    }
    const wg = ctx.createLinearGradient(x, -25, x, -11);
    if (lit) { wg.addColorStop(0, '#fff6d8'); wg.addColorStop(1, '#ffb45e'); }
    else { wg.addColorStop(0, '#7fb2e8'); wg.addColorStop(1, '#22406e'); }
    ctx.fillStyle = wg;
    roundRect(ctx, x, -25, 10, 13, 4.5); ctx.fill();
    ctx.strokeStyle = 'rgba(30,44,80,0.65)'; ctx.lineWidth = 1.5;
    roundRect(ctx, x, -25, 10, 13, 4.5); ctx.stroke();
  }
  // Doors.
  ctx.strokeStyle = 'rgba(70,90,130,0.55)'; ctx.lineWidth = 1.8;
  [-222, 196].forEach((x) => { roundRect(ctx, x, -30, 17, 44, 7); ctx.stroke(); });
}

function drawCockpit(ctx) {
  const g = ctx.createLinearGradient(216, -36, 262, -8);
  g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.5, '#2c5a8c'); g.addColorStop(1, '#12294d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(214, -34); ctx.quadraticCurveTo(248, -32, 264, -12);
  ctx.lineTo(232, -10); ctx.quadraticCurveTo(220, -20, 214, -34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(16,30,60,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(236, -32); ctx.lineTo(242, -11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(222, -31); ctx.quadraticCurveTo(244, -28, 258, -14); ctx.stroke();
}

function drawNearWing(ctx, body, belly, accent, time) {
  // Swept wing reaching toward the viewer, shaded and rim-lit.
  const g = ctx.createLinearGradient(-40, 0, -190, 120);
  g.addColorStop(0, body); g.addColorStop(0.55, belly); g.addColorStop(1, shade(belly, -44));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(66, 16);
  ctx.quadraticCurveTo(-30, 62, -176, 118);          // leading edge to tip
  ctx.lineTo(-206, 104);
  ctx.quadraticCurveTo(-110, 44, -58, 26);           // trailing edge
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,28,58,0.6)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.stroke();
  // Flap / spoiler panel lines across the wing surface.
  ctx.strokeStyle = 'rgba(52,72,116,0.5)'; ctx.lineWidth = 2;
  [[30, 34, -120, 96], [2, 26, -152, 104], [-34, 30, -178, 110]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 8, x2, y2); ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(255,198,128,0.95)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(66, 16); ctx.quadraticCurveTo(-30, 62, -176, 118);
  ctx.stroke();
  // Winglet in accent colour.
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-176, 118); ctx.lineTo(-206, 104); ctx.lineTo(-196, 66); ctx.lineTo(-168, 92);
  ctx.closePath(); ctx.fill();
  // Two engines slung under the wing, intakes glowing.
  drawEngine(ctx, -34, 66, belly, time);
  drawEngine(ctx, -118, 96, belly, time);
}

function drawEngine(ctx, x, y, belly, time) {
  ctx.fillStyle = shade(belly, -16);
  ctx.beginPath(); ctx.moveTo(x - 4, y - 26); ctx.lineTo(x + 12, y - 24); ctx.lineTo(x + 8, y - 2); ctx.lineTo(x - 8, y - 4); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(x, y - 20, x, y + 22);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#c9d6ee'); g.addColorStop(1, shade(belly, -30));
  ctx.fillStyle = g;
  roundRect(ctx, x - 38, y - 23, 80, 47, 21); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,60,0.6)'; ctx.lineWidth = 2.8;
  roundRect(ctx, x - 38, y - 23, 80, 47, 21); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,150,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 30, y - 20); ctx.quadraticCurveTo(x + 4, y - 26, x + 34, y - 16); ctx.stroke();
  const intake = ctx.createRadialGradient(x + 30, y + 1, 2, x + 30, y + 1, 17);
  intake.addColorStop(0, '#0a1428'); intake.addColorStop(0.75, '#1d3358'); intake.addColorStop(1, '#5a7cab');
  ctx.fillStyle = intake;
  ctx.beginPath(); ctx.ellipse(x + 30, y + 1, 10, 17, 0, 0, Math.PI * 2); ctx.fill();
  // Fan blades blur.
  ctx.strokeStyle = 'rgba(190,215,245,0.7)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    const a = time * 22 + (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 1);
    ctx.lineTo(x + 30 + Math.cos(a) * 7, y + 1 + Math.sin(a) * 14);
    ctx.stroke();
  }
  // Exhaust shimmer.
  ctx.fillStyle = 'rgba(255,210,160,0.35)';
  ctx.beginPath(); ctx.ellipse(x - 44, y + 2, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
}

function drawTailPlanes(ctx, belly, accent) {
  ctx.fillStyle = shade(belly, -12);
  ctx.beginPath();
  ctx.moveTo(-238, 8); ctx.lineTo(-306, 44); ctx.lineTo(-288, 50); ctx.lineTo(-206, 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-306, 44); ctx.lineTo(-288, 50); ctx.lineTo(-282, 38); ctx.lineTo(-298, 32);
  ctx.closePath(); ctx.fill();
}

function drawGear(ctx) {
  ctx.strokeStyle = '#2c3a55'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  [[196, 40], [-6, 42], [-34, 42]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 26); ctx.stroke();
    ctx.fillStyle = '#141c2e';
    ctx.beginPath(); ctx.arc(x - 4, y + 32, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9db4d4';
    ctx.beginPath(); ctx.arc(x - 4, y + 32, 4, 0, Math.PI * 2); ctx.fill();
  });
}

function drawNavLights(ctx, time) {
  const blink = Math.sin(time * 4.2) > 0.55;
  glowDot(ctx, -188, 96, '#ff4d5e', blink ? 13 : 6);        // port, red
  glowDot(ctx, 268, 2, '#7dffb0', 6);                       // starboard hint
  glowDot(ctx, -40, -44, '#ffffff', blink ? 15 : 5);        // strobe
  glowDot(ctx, -270, -4, '#ffd98a', 6);                     // tail light
}

function glowDot(ctx, x, y, color, r) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
}

function drawLiveryLabel(ctx, label, color) {
  ctx.font = '900 29px "Avenir Next", "Segoe UI", sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(label.toUpperCase(), -196, -4.5);
  ctx.fillStyle = color;
  ctx.fillText(label.toUpperCase(), -196, -7);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
