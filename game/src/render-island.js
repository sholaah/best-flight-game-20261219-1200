// render-island.js — the towed island runway: a grassy rock slab hanging
// on steel cables under your aircraft, runway strip with threshold numbers
// and edge lights, a tiny tower, palms, and the twist label with an arrow
// so the idea reads in one second.

import { roundRect, shade } from './render-plane.js';
import { seeded } from './render-sky.js';

// Deck geometry shared with the game logic: centre, half-width, surface Y.
export const DECK = { cx: 716, cy: 514, half: 292, depth: 46 };

export function deckPoint(t, island) {
  // t: -1 left threshold .. 1 right threshold, on the tilted deck surface.
  const a = (island.tilt * Math.PI) / 180;
  const bounce = Math.sin(Math.min(1, island.bounce) * Math.PI) * island.bounce * 3;
  return {
    x: DECK.cx + Math.cos(a) * DECK.half * t,
    y: DECK.cy + Math.sin(a) * DECK.half * t + bounce,
  };
}

export function drawCables(ctx, planeX, planeY, island, time) {
  const anchors = [
    { from: [planeX - 120, planeY + 40], t: -0.92 },
    { from: [planeX + 30, planeY + 46], t: -0.34 },
    { from: [planeX + 150, planeY + 38], t: 0.38 },
    { from: [planeX + 60, planeY + 44], t: 0.94 },
  ];
  anchors.forEach(({ from, t }, i) => {
    const to = deckPoint(t, island);
    const sag = 26 + Math.abs(island.sway) * 2;
    ctx.strokeStyle = 'rgba(16,22,40,0.9)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.quadraticCurveTo((from[0] + to.x) / 2, (from[1] + to.y) / 2 + sag, to.x, to.y - 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,150,0.75)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(from[0], from[1] - 2);
    ctx.quadraticCurveTo((from[0] + to.x) / 2, (from[1] + to.y) / 2 + sag - 2, to.x, to.y - 6);
    ctx.stroke();
    // Winch drum on the island end, anchor light blinking.
    ctx.fillStyle = '#22314f';
    ctx.beginPath(); ctx.arc(to.x, to.y - 6, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(to.x, to.y - 6, 3.4, 0, Math.PI * 2); ctx.fill();
    if (Math.sin(time * 3 + i * 1.7) > 0.4) {
      ctx.fillStyle = 'rgba(255,90,90,0.95)';
      ctx.beginPath(); ctx.arc(from[0], from[1], 3.6, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function drawIsland(ctx, island, time, mode) {
  const a = (island.tilt * Math.PI) / 180;
  ctx.save();
  ctx.translate(DECK.cx, DECK.cy);
  ctx.rotate(a);
  drawRockUnderside(ctx, mode);
  drawGrassTop(ctx, mode);
  drawRunwayStrip(ctx, time, mode);
  drawTowerAndPalms(ctx, time, mode);
  ctx.restore();
  drawTwistLabel(ctx, island);
}

function drawRockUnderside(ctx, mode) {
  const rng = seeded(99);
  const g = ctx.createLinearGradient(0, 0, 0, 150);
  g.addColorStop(0, mode === 'night' ? '#2c3a5e' : '#6d4a52');
  g.addColorStop(0.45, mode === 'night' ? '#1a2444' : '#45304e');
  g.addColorStop(1, '#171233');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-DECK.half - 26, 6);
  ctx.lineTo(DECK.half + 26, 6);
  const steps = 11;
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const x = -DECK.half - 26 + (DECK.half * 2 + 52) * t;
    const depth = Math.sin(t * Math.PI) * 128 + 14 + (rng() - 0.5) * 22;
    ctx.lineTo(x * (1 - Math.sin(t * Math.PI) * 0.24), depth);
  }
  ctx.closePath(); ctx.fill();
  // Rock strata and warm rim on the sun side.
  ctx.strokeStyle = 'rgba(255,170,110,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-DECK.half + 30 + i * 26, 26 + i * 24);
    ctx.quadraticCurveTo(0, 58 + i * 26, DECK.half - 40 - i * 30, 24 + i * 22);
    ctx.stroke();
  }
  // Waterfalls spilling off the island into the sky.
  [-0.62, 0.55].forEach((t) => {
    const x = DECK.half * t;
    const grad = ctx.createLinearGradient(x, 10, x, 150);
    grad.addColorStop(0, 'rgba(190,230,255,0.75)');
    grad.addColorStop(1, 'rgba(190,230,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - 7, 8); ctx.lineTo(x + 7, 8); ctx.lineTo(x + 13, 148); ctx.lineTo(x - 13, 148);
    ctx.closePath(); ctx.fill();
  });
  // Roots and hanging vines.
  ctx.strokeStyle = 'rgba(46,110,64,0.8)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 12; i++) {
    const x = -DECK.half + 24 + i * ((DECK.half * 2 - 48) / 11);
    ctx.beginPath();
    ctx.moveTo(x, 12);
    ctx.quadraticCurveTo(x + 6, 34 + (i % 3) * 9, x - 3, 52 + (i % 4) * 11);
    ctx.stroke();
  }
}

function drawGrassTop(ctx, mode) {
  const g = ctx.createLinearGradient(0, -26, 0, 14);
  g.addColorStop(0, mode === 'night' ? '#1e5c46' : '#57b96a');
  g.addColorStop(1, mode === 'night' ? '#123c2e' : '#2e7d4f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-DECK.half - 30, 8);
  ctx.quadraticCurveTo(-DECK.half - 34, -20, -DECK.half + 30, -24);
  ctx.lineTo(DECK.half - 30, -24);
  ctx.quadraticCurveTo(DECK.half + 34, -20, DECK.half + 30, 8);
  ctx.quadraticCurveTo(0, 22, -DECK.half - 30, 8);
  ctx.closePath(); ctx.fill();
  // Sunlit grass edge.
  ctx.strokeStyle = 'rgba(255,214,140,0.8)'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-DECK.half + 30, -24); ctx.lineTo(DECK.half - 30, -24);
  ctx.stroke();
}

function drawRunwayStrip(ctx, time, mode) {
  const y = -22, h = 30;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#39435e'); g.addColorStop(0.5, '#232c44'); g.addColorStop(1, '#161e33');
  ctx.fillStyle = g;
  roundRect(ctx, -DECK.half + 8, y, DECK.half * 2 - 16, h, 5); ctx.fill();
  // Threshold piano keys both ends.
  ctx.fillStyle = '#f4f6fb';
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 5; i++) {
      const x = side < 0 ? -DECK.half + 18 + i * 9 : DECK.half - 62 + i * 9;
      ctx.fillRect(x, y + 4, 5.5, h - 8);
    }
  });
  // Centreline dashes and touchdown zone marks.
  for (let x = -DECK.half + 84; x < DECK.half - 84; x += 44) {
    ctx.fillRect(x, y + h / 2 - 2.2, 26, 4.4);
  }
  ctx.fillStyle = '#ffd166';
  [-150, -104, 104, 150].forEach((x) => ctx.fillRect(x - 16, y + 5, 32, 4));
  // Runway numbers, painted for the approaching pilot.
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px "Avenir Next", "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(-DECK.half + 96, y + h / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText('27', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(DECK.half - 96, y + h / 2); ctx.rotate(Math.PI / 2);
  ctx.fillText('09', 0, 0); ctx.restore();
  // Edge lights chasing toward the touchdown zone.
  for (let i = 0; i <= 14; i++) {
    const x = -DECK.half + 14 + i * ((DECK.half * 2 - 28) / 14);
    const pulse = 0.55 + 0.45 * Math.sin(time * 6 - i * 0.85);
    [y - 3, y + h + 3].forEach((ly) => {
      const glow = ctx.createRadialGradient(x, ly, 0, x, ly, 11);
      glow.addColorStop(0, `rgba(255,224,150,${0.95 * pulse})`);
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, ly, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(x, ly, 2.6, 0, Math.PI * 2); ctx.fill();
    });
  }
  // PAPI glide-path lights: two white, two red means you are on slope.
  [-26, -9, 9, 26].forEach((dx, i) => {
    ctx.fillStyle = i < 2 ? '#ffffff' : '#ff4d5e';
    roundRect(ctx, -DECK.half + 118 + dx, y - 13, 13, 7, 2); ctx.fill();
  });
}

function drawTowerAndPalms(ctx, time, mode) {
  // Mini control tower riding the island's left shoulder.
  const tx = -DECK.half - 2;
  ctx.fillStyle = mode === 'night' ? '#2c3a5e' : '#e8ddcb';
  ctx.fillRect(tx - 9, -74, 18, 52);
  ctx.fillStyle = '#c73e1d';
  ctx.fillRect(tx - 9, -58, 18, 7);
  const cab = ctx.createLinearGradient(tx, -96, tx, -74);
  cab.addColorStop(0, '#bfe6ff'); cab.addColorStop(1, '#2c5a8c');
  ctx.fillStyle = cab;
  roundRect(ctx, tx - 16, -96, 32, 23, 4); ctx.fill();
  ctx.fillStyle = '#22314f';
  ctx.fillRect(tx - 18, -101, 36, 6);
  if (Math.sin(time * 2.6) > 0.2) {
    ctx.fillStyle = '#7dffb0';
    ctx.beginPath(); ctx.arc(tx, -106, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // Windsock showing the crosswind.
  ctx.strokeStyle = '#dfe7f5'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(DECK.half - 6, -22); ctx.lineTo(DECK.half - 6, -58); ctx.stroke();
  ctx.fillStyle = '#ff7847';
  ctx.beginPath();
  ctx.moveTo(DECK.half - 6, -58);
  ctx.quadraticCurveTo(DECK.half + 16, -54 + Math.sin(time * 5) * 3, DECK.half + 30, -50);
  ctx.quadraticCurveTo(DECK.half + 14, -46, DECK.half - 6, -48);
  ctx.closePath(); ctx.fill();
  // Palms leaning in the slipstream.
  [-0.86, -0.58, 0.66, 0.88].forEach((t, i) => {
    drawPalm(ctx, DECK.half * t, -20, 34 + (i % 2) * 12, time + i);
  });
}

function drawPalm(ctx, x, y, h, time) {
  ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 7, y - h * 0.6, x + 15, y - h);
  ctx.stroke();
  ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 3.2;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + i * 0.34 + Math.sin(time * 2.2 + i) * 0.05;
    ctx.beginPath();
    ctx.moveTo(x + 15, y - h);
    ctx.quadraticCurveTo(
      x + 15 + Math.cos(a) * 24, y - h + Math.sin(a) * 20 - 8,
      x + 15 + Math.cos(a) * 40, y - h + Math.sin(a) * 30 + 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(x + 12, y - h + 4, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 19, y - h + 5, 4, 0, Math.PI * 2); ctx.fill();
}

function drawTwistLabel(ctx, island) {
  // The one-second read: what this game is, with an arrow to the deck.
  const p = deckPoint(-0.55, island);
  const lx = 318, ly = 640;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(lx + 128, ly - 14);
  ctx.quadraticCurveTo(lx + 190, ly - 66, p.x - 24, p.y + 34);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(p.x - 24, p.y + 34); ctx.lineTo(p.x - 44, p.y + 30); ctx.lineTo(p.x - 32, p.y + 48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(10,16,38,0.88)';
  roundRect(ctx, lx - 178, ly - 34, 356, 62, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  roundRect(ctx, lx - 178, ly - 34, 356, 62, 12); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 21px "Avenir Next", "Segoe UI", sans-serif';
  ctx.fillText('YOUR RUNWAY FOLLOWS YOU', lx, ly - 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16.5px "Avenir Next", "Segoe UI", sans-serif';
  ctx.fillText('planes land on the island you tow', lx, ly + 15);
}

export function drawTouchdownSmoke(ctx, x, y, amount, time) {
  const rng = seeded(5150);
  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    const px = x - t * 130 + (rng() - 0.5) * 22;
    const py = y - 4 - t * 20 + Math.sin(time * 3 + i) * 3;
    const r = 9 + t * 30 * amount;
    const g = ctx.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, `rgba(245,240,235,${0.5 * (1 - t)})`);
    g.addColorStop(1, 'rgba(245,240,235,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
}

export { shade };
