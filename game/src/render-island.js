// render-island.js — the towed island runway: a grassy rock slab hanging
// on steel cables under your aircraft, runway strip with threshold numbers
// and edge lights, a tiny tower, palms, and the twist label with an arrow
// so the idea reads in one second.

import { roundRect, shade } from './render-plane.js';
import { seeded } from './render-sky.js';

// Deck geometry shared with the game logic: centre, half-width, surface Y.
// v3: the deck is the largest element on the cover — widened and raised so
// island + landing plane + cables read in one second at thumbnail size.
export const DECK = { cx: 684, cy: 508, half: 318, depth: 46 };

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
    const sag = 30 + Math.abs(island.sway) * 2;
    const cxp = (from[0] + to.x) / 2, cyp = (from[1] + to.y) / 2 + sag;
    const cablePath = (dy) => {
      ctx.beginPath();
      ctx.moveTo(from[0], from[1] + dy);
      ctx.quadraticCurveTo(cxp, cyp + dy, to.x, to.y - 6 + dy);
    };
    ctx.lineCap = 'round';
    // Amber halo first: the tow link must read in one second at thumbnail
    // size, so the cables glow against the sunset instead of vanishing.
    ctx.strokeStyle = 'rgba(255,170,80,0.42)'; ctx.lineWidth = 26;
    cablePath(0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,110,0.45)'; ctx.lineWidth = 17;
    cablePath(0); ctx.stroke();
    // Steel core, near-black with a hot sunlit top edge.
    ctx.strokeStyle = 'rgba(12,16,34,0.96)'; ctx.lineWidth = 11;
    cablePath(0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,150,0.95)'; ctx.lineWidth = 3.8;
    cablePath(-3.4); ctx.stroke();
    // Turnbuckle beads strung along each cable — engineered, load-bearing.
    [0.22, 0.5, 0.78].forEach((u) => {
      const px = (1 - u) * (1 - u) * from[0] + 2 * (1 - u) * u * cxp + u * u * to.x;
      const py = (1 - u) * (1 - u) * from[1] + 2 * (1 - u) * u * cyp + u * u * (to.y - 6);
      ctx.fillStyle = '#2c3a5e';
      ctx.beginPath(); ctx.arc(px, py, 8.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(px, py, 8.2, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(px - 2, py - 2.2, 2.6, 0, Math.PI * 2); ctx.fill();
    });
    // Anchor plate on the aircraft end.
    ctx.fillStyle = '#22314f';
    ctx.beginPath(); ctx.arc(from[0], from[1], 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(from[0], from[1], 9, 0, Math.PI * 2); ctx.stroke();
    // Winch drum on the island end, anchor light blinking.
    ctx.fillStyle = '#1b2745';
    ctx.beginPath(); ctx.arc(to.x, to.y - 8, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(to.x, to.y - 8, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(to.x, to.y - 8, 8, 0.4, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(to.x, to.y - 8, 4.6, 0, Math.PI * 2); ctx.fill();
    if (Math.sin(time * 3 + i * 1.7) > 0.4) {
      const glow = ctx.createRadialGradient(from[0], from[1], 0, from[0], from[1], 15);
      glow.addColorStop(0, 'rgba(255,90,90,0.95)');
      glow.addColorStop(1, 'rgba(255,90,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(from[0], from[1], 15, 0, Math.PI * 2); ctx.fill();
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
  // A deep, faceted cliff keel — the island has mass, not a plank profile.
  const rng = seeded(99);
  const steps = 13;
  const keel = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = -DECK.half - 30 + (DECK.half * 2 + 60) * t;
    const depth = Math.sin(t * Math.PI) * 118 + 18 + (rng() - 0.5) * 22;
    keel.push([x * (1 - Math.sin(t * Math.PI) * 0.22), depth]);
  }
  const g = ctx.createLinearGradient(-DECK.half, 0, DECK.half * 0.7, 190);
  g.addColorStop(0, mode === 'night' ? '#3d5080' : '#a8705e');
  g.addColorStop(0.4, mode === 'night' ? '#26355c' : '#74486a');
  g.addColorStop(1, '#150f30');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-DECK.half - 30, 4);
  ctx.lineTo(DECK.half + 30, 4);
  for (let i = steps; i >= 0; i--) ctx.lineTo(keel[i][0], keel[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(16,12,40,0.65)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.stroke();
  // Faceted rock faces: alternating lit/shadow planes down the keel.
  ctx.save();
  ctx.clip();
  for (let i = 0; i < steps; i++) {
    const [x1, y1] = keel[i];
    const [x2, y2] = keel[i + 1];
    const litFace = i % 2 === 0;
    ctx.fillStyle = litFace
      ? (mode === 'night' ? 'rgba(110,140,200,0.20)' : 'rgba(255,166,102,0.24)')
      : 'rgba(10,8,34,0.34)';
    ctx.beginPath();
    ctx.moveTo(x1, 6); ctx.lineTo(x2, 6); ctx.lineTo(x2, y2); ctx.lineTo(x1, y1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,46,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, 8); ctx.lineTo(x1, y1); ctx.stroke();
  }
  // Sediment strata bands sweeping across the cliff.
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2
      ? 'rgba(255,178,116,0.42)' : 'rgba(24,16,54,0.5)';
    ctx.lineWidth = i % 2 ? 3.2 : 5;
    ctx.beginPath();
    ctx.moveTo(-DECK.half + 16 + i * 22, 30 + i * 25);
    ctx.quadraticCurveTo(0, 66 + i * 27, DECK.half - 26 - i * 26, 28 + i * 23);
    ctx.stroke();
  }
  // Warm sun-wash on the right flank, cool shadow pooling at the tip.
  const wash = ctx.createRadialGradient(DECK.half * 0.72, 26, 10, DECK.half * 0.72, 26, 330);
  wash.addColorStop(0, mode === 'night' ? 'rgba(120,160,230,0.22)' : 'rgba(255,150,80,0.34)');
  wash.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(-DECK.half - 40, 0, DECK.half * 2 + 80, 200);
  ctx.restore();
  // Glowing rim where cliff meets grass on the sun side.
  ctx.strokeStyle = 'rgba(255,196,128,0.85)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(DECK.half * 0.25, 6); ctx.lineTo(DECK.half + 28, 5);
  ctx.stroke();
  // Waterfalls spilling off the island into the sky, mist at the foot.
  [-0.62, 0.55].forEach((t, wi) => {
    const x = DECK.half * t;
    const grad = ctx.createLinearGradient(x, 8, x, 196);
    grad.addColorStop(0, 'rgba(205,238,255,0.92)');
    grad.addColorStop(0.7, 'rgba(170,220,255,0.45)');
    grad.addColorStop(1, 'rgba(170,220,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - 12, 6); ctx.lineTo(x + 12, 6);
    ctx.lineTo(x + 21, 192); ctx.lineTo(x - 21, 192);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(x - 4.5, 6); ctx.lineTo(x + 4.5, 6);
    ctx.lineTo(x + 8, 188); ctx.lineTo(x - 8, 188);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const mx = x + (i - 2) * 17, my = 186 + (i % 2) * 9;
      const mist = ctx.createRadialGradient(mx, my, 1, mx, my, 24 + wi * 4);
      mist.addColorStop(0, 'rgba(225,244,255,0.5)');
      mist.addColorStop(1, 'rgba(225,244,255,0)');
      ctx.fillStyle = mist;
      ctx.beginPath(); ctx.ellipse(mx, my, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    }
  });
  // Hanging vine strands: long tapered tendrils with paired leaves angled
  // off the stem — foliage, not beads on a string.
  for (let i = 0; i < 10; i++) {
    const x = -DECK.half + 34 + i * ((DECK.half * 2 - 68) / 9);
    const len = 74 + (i % 4) * 18;
    const sway = (i % 3 - 1) * 9;
    ctx.strokeStyle = 'rgba(30,92,50,0.92)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.quadraticCurveTo(x + sway, 8 + len * 0.55, x + sway * 1.6, 8 + len);
    ctx.stroke();
    ctx.fillStyle = mode === 'night' ? '#1d6a46' : '#37995a';
    for (let j = 1; j <= 4; j++) {
      const u = j / 4.6;
      const lx = x + sway * u * 1.4, ly = 8 + len * u;
      const side = j % 2 ? 1 : -1;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(side * 0.85);
      ctx.beginPath(); ctx.ellipse(side * 8, 0, 9.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

function drawGrassTop(ctx, mode) {
  // A thick turf cap with real depth over the cliff, not a green line.
  const g = ctx.createLinearGradient(0, -34, 0, 18);
  g.addColorStop(0, mode === 'night' ? '#26785a' : '#74d47e');
  g.addColorStop(0.55, mode === 'night' ? '#1a5c44' : '#3f9e57');
  g.addColorStop(1, mode === 'night' ? '#0f3528' : '#256b3e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-DECK.half - 34, 10);
  ctx.quadraticCurveTo(-DECK.half - 40, -24, -DECK.half + 26, -31);
  ctx.lineTo(DECK.half - 26, -31);
  ctx.quadraticCurveTo(DECK.half + 40, -24, DECK.half + 34, 10);
  ctx.quadraticCurveTo(0, 26, -DECK.half - 34, 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(14,44,30,0.6)'; ctx.lineWidth = 2.8; ctx.stroke();
  // Turf speckle and sunlit blade strokes on the shoulders.
  const rng = seeded(7331);
  for (let i = 0; i < 90; i++) {
    const x = -DECK.half - 22 + rng() * (DECK.half * 2 + 44);
    const y = -29 + rng() * 34;
    ctx.strokeStyle = rng() > 0.5
      ? 'rgba(190,255,170,0.55)' : 'rgba(20,80,44,0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2.5, y - 5 - rng() * 4); ctx.stroke();
  }
  // Bushy shrub mounds crowding both shoulders of the strip.
  [-0.97, -0.8, -0.66, 0.68, 0.82, 0.97].forEach((t, i) => {
    const x = DECK.half * t, y = -24 - (i % 2) * 4;
    const bg = ctx.createRadialGradient(x - 6, y - 9, 3, x, y, 27);
    bg.addColorStop(0, mode === 'night' ? '#2e8a64' : '#7ed957');
    bg.addColorStop(1, mode === 'night' ? '#123c2e' : '#1f6b3a');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(x, y, 27, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,160,0.75)';
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.arc(x - 14 + j * 9, y - 8 + (j % 2) * 6, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  });
  // Sunlit grass edge.
  ctx.strokeStyle = 'rgba(255,220,150,0.95)'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-DECK.half + 26, -30); ctx.lineTo(DECK.half - 26, -30);
  ctx.stroke();
}

function drawRunwayStrip(ctx, time, mode) {
  const y = -25, h = 38;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#46536f'); g.addColorStop(0.45, '#28334e'); g.addColorStop(1, '#141c30');
  ctx.fillStyle = g;
  roundRect(ctx, -DECK.half + 6, y, DECK.half * 2 - 12, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.55)'; ctx.lineWidth = 2.2;
  roundRect(ctx, -DECK.half + 6, y, DECK.half * 2 - 12, h, 6); ctx.stroke();
  // Asphalt wear: tyre-polish bands where a thousand landings touched down.
  ctx.fillStyle = 'rgba(8,12,26,0.4)';
  ctx.fillRect(-DECK.half + 70, y + 9, DECK.half * 2 - 140, 6);
  ctx.fillRect(-DECK.half + 70, y + h - 15, DECK.half * 2 - 140, 6);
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
    [y - 4, y + h + 4].forEach((ly) => {
      const glow = ctx.createRadialGradient(x, ly, 0, x, ly, 18);
      glow.addColorStop(0, `rgba(255,228,160,${0.98 * pulse})`);
      glow.addColorStop(0.45, `rgba(255,190,90,${0.5 * pulse})`);
      glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, ly, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(x, ly, 3.6, 0, Math.PI * 2); ctx.fill();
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
  const tx = -DECK.half - 4;
  const shaft = ctx.createLinearGradient(tx - 13, 0, tx + 13, 0);
  shaft.addColorStop(0, mode === 'night' ? '#3a4a76' : '#fff3dd');
  shaft.addColorStop(1, mode === 'night' ? '#1c294c' : '#c9b18e');
  ctx.fillStyle = shaft;
  ctx.fillRect(tx - 12, -88, 24, 64);
  ctx.strokeStyle = 'rgba(30,30,60,0.55)'; ctx.lineWidth = 2.2;
  ctx.strokeRect(tx - 12, -88, 24, 64);
  ctx.fillStyle = '#c73e1d';
  ctx.fillRect(tx - 12, -68, 24, 9);
  ctx.fillStyle = 'rgba(255,233,168,0.95)';
  [-78, -52, -38].forEach((wy) => ctx.fillRect(tx - 4, wy, 8, 7));
  const cab = ctx.createLinearGradient(tx, -116, tx, -88);
  cab.addColorStop(0, '#d8f2ff'); cab.addColorStop(0.55, '#5a96c8'); cab.addColorStop(1, '#224a7c');
  ctx.fillStyle = cab;
  roundRect(ctx, tx - 21, -116, 42, 29, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(16,30,60,0.65)'; ctx.lineWidth = 2.4;
  roundRect(ctx, tx - 21, -116, 42, 29, 5); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  [-10, 0, 10].forEach((dx) => {
    ctx.beginPath(); ctx.moveTo(tx + dx, -114); ctx.lineTo(tx + dx, -90); ctx.stroke();
  });
  ctx.fillStyle = '#22314f';
  ctx.fillRect(tx - 24, -123, 48, 8);
  if (Math.sin(time * 2.6) > 0.2) {
    const beacon = ctx.createRadialGradient(tx, -130, 0, tx, -130, 16);
    beacon.addColorStop(0, 'rgba(125,255,176,0.95)');
    beacon.addColorStop(1, 'rgba(125,255,176,0)');
    ctx.fillStyle = beacon;
    ctx.beginPath(); ctx.arc(tx, -130, 16, 0, Math.PI * 2); ctx.fill();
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
  // Palms leaning in the slipstream — big silhouettes, readable small.
  [-0.86, -0.58, 0.66, 0.88].forEach((t, i) => {
    drawPalm(ctx, DECK.half * t, -24, 70 + (i % 2) * 18, time + i, mode);
  });
}

function drawPalm(ctx, x, y, h, time, mode) {
  // Tapered, ringed trunk curving downwind.
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 10, y - h * 0.6, x + 22, y - h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,150,0.75)'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 2);
  ctx.quadraticCurveTo(x + 13, y - h * 0.6, x + 24, y - h + 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,44,22,0.7)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    const ty = y - (h / 5) * i, txp = x + (22 / 5) * i;
    ctx.beginPath(); ctx.moveTo(txp - 4, ty); ctx.lineTo(txp + 4, ty - 2); ctx.stroke();
  }
  // Layered fronds: dark under-canopy, then sunlit blades on top.
  const frond = (color, width, lift) => {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 1.02 + i * 0.30 + Math.sin(time * 2.2 + i) * 0.05;
      ctx.beginPath();
      ctx.moveTo(x + 22, y - h);
      ctx.quadraticCurveTo(
        x + 22 + Math.cos(a) * 47, y - h + Math.sin(a) * 38 - 15 - lift,
        x + 22 + Math.cos(a) * 80, y - h + Math.sin(a) * 56 + 22 - lift);
      ctx.stroke();
    }
  };
  frond(mode === 'night' ? '#14532f' : '#1c7a3e', 6.4, 0);
  frond(mode === 'night' ? '#2e9e5b' : '#46c96a', 3.6, 4);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(x + 17, y - h + 6, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 28, y - h + 7, 5.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.8)';
  ctx.beginPath(); ctx.arc(x + 15, y - h + 3.5, 2.2, 0, Math.PI * 2); ctx.fill();
}

function drawTwistLabel(ctx, island) {
  // The one-second read: what this game is, with an arrow to the deck.
  const p = deckPoint(-0.55, island);
  const lx = 302, ly = 640;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4; ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(lx + 118, ly - 16);
  ctx.quadraticCurveTo(lx + 178, ly - 72, p.x - 24, p.y + 40);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(p.x - 24, p.y + 40); ctx.lineTo(p.x - 46, p.y + 35); ctx.lineTo(p.x - 33, p.y + 55);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(10,16,38,0.88)';
  roundRect(ctx, lx - 172, ly - 34, 344, 62, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  roundRect(ctx, lx - 172, ly - 34, 344, 62, 12); ctx.stroke();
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
