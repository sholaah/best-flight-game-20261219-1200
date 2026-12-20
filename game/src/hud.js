// hud.js — dark saturated flight deck over the painting: title banner with
// the twist, lit instruments (attitude, altitude, speed, heading), fuel and
// hull bars, NEXT/THEN traffic cards, mission card, route map, upgrade
// hotbar and the footer strip of honest content counts.

import { roundRect } from './render-plane.js';
import { routeCount, airlineCount, ISLANDS } from './data-routes.js';
import { weatherCount } from './data-weather.js';
import { upgradeCount, HOTBAR } from './data-upgrades.js';

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
const PANEL = 'rgba(9,14,34,0.86)';
const EDGE = 'rgba(120,170,255,0.55)';
const GOLD = '#ffd166';
const INK = '#f2f6ff';
const DIM = '#9db4d4';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1.6; roundRect(ctx, x, y, w, h, r); ctx.stroke();
  ctx.fillStyle = 'rgba(255,190,120,0.9)';
  ctx.fillRect(x + r, y, w - r * 2, 2.4);
}

export function drawHud(ctx, W, H, game) {
  drawTopBanner(ctx, W, game);
  drawInstruments(ctx, game);
  drawTrafficCards(ctx, W, game);
  drawMissionCard(ctx, W, game);
  drawRouteMap(ctx, W, H, game);
  drawHotbar(ctx, W, H, game);
  drawFooterCounts(ctx, W, H);
  const banner = game.weather.banner();
  if (banner) drawEventBanner(ctx, W, banner, game.time);
  if (game.verdict && game.time - game.verdictAt < 2.6) drawVerdict(ctx, W, game);
  if (game.feats.toast && game.time - game.feats.toastAt < 3.4) drawFeatToast(ctx, W, game);
  if (game.flight.stalling) drawWarning(ctx, W, 'STALL — THROTTLE UP', game.time);
  else if (game.flight.fuel < 14) drawWarning(ctx, W, 'LOW FUEL', game.time);
}

function drawTopBanner(ctx, W, game) {
  panel(ctx, 14, 12, W - 28, 66, 16);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = `900 37px ${FONT}`;
  ctx.fillText('PULAU LANDAS', 34, 38);
  ctx.fillStyle = INK;
  ctx.font = `700 17.5px ${FONT}`;
  ctx.fillText('you fly the plane — the runway follows you, planes land on it mid-air', 356, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = DIM; ctx.font = `800 13px ${FONT}`;
  ctx.fillText('SCORE', W - 36, 26);
  ctx.fillStyle = '#ffffff'; ctx.font = `900 36px ${FONT}`;
  ctx.fillText(Math.floor(game.flight.score).toLocaleString('en-US'), W - 36, 54);
}

function drawInstruments(ctx, game) {
  const f = game.flight;
  panel(ctx, 14, 90, 202, 402);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD; ctx.font = `900 15px ${FONT}`;
  ctx.fillText('✈ INSTRUMENTS LIT', 115, 110);
  drawAttitude(ctx, 115, 172, 46, f.roll, f.pitch, game.island.tilt);
  // Huge flight numbers: altitude, speed, heading.
  const rows = [
    ['ALT', Math.round(f.altitude).toLocaleString('en-US'), 'FT'],
    ['SPD', String(Math.round(f.speed)), 'KT'],
    ['HDG', String(Math.round(f.heading)).padStart(3, '0') + '°', ''],
  ];
  rows.forEach(([label, value, unit], i) => {
    const y = 252 + i * 44;
    ctx.textAlign = 'left'; ctx.fillStyle = DIM; ctx.font = `800 14px ${FONT}`;
    ctx.fillText(label, 30, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = `900 33px ${FONT}`;
    ctx.fillText(value, 168, y);
    ctx.fillStyle = DIM; ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(unit, 172, y + 6);
  });
  drawBar(ctx, 30, 384, 170, 'FUEL', f.fuel, f.fuel < 18 ? '#ff4d5e' : '#ffb703');
  drawBar(ctx, 30, 410, 170, 'HULL', f.hull, f.hull < 30 ? '#ff4d5e' : '#57e6a9');
  // TILT: the number the whole game is about, with the target marker.
  const ideal = game.traffic.next.idealTilt;
  ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.font = `900 15px ${FONT}`;
  ctx.fillText('DECK TILT', 30, 442);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = `900 26px ${FONT}`;
  ctx.fillText(`${game.island.tilt >= 0 ? '+' : ''}${game.island.tilt.toFixed(0)}°`, 200, 442);
  const gx = 30, gw = 170, gy = 460;
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, gx, gy, gw, 10, 5); ctx.fill();
  const toX = (deg) => gx + ((deg + 22) / 44) * gw;
  ctx.fillStyle = 'rgba(87,230,169,0.85)';
  ctx.fillRect(toX(ideal - 3), gy, toX(ideal + 3) - toX(ideal - 3), 10);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(toX(game.island.tilt), gy - 7);
  ctx.lineTo(toX(game.island.tilt) - 7, gy - 17);
  ctx.lineTo(toX(game.island.tilt) + 7, gy - 17);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = DIM; ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText(`target ${ideal >= 0 ? '+' : ''}${ideal.toFixed(0)}° for ${game.traffic.next.route.id}`, gx, gy + 21);
}

function drawAttitude(ctx, cx, cy, r, roll, pitch, tilt) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-roll * 0.5);
  const sky = ctx.createLinearGradient(0, -r, 0, r);
  sky.addColorStop(0, '#2c7fd4'); sky.addColorStop(0.52, '#8fd0ff');
  sky.addColorStop(0.53, '#c97b3f'); sky.addColorStop(1, '#7a4a26');
  ctx.fillStyle = sky;
  ctx.fillRect(-r * 1.6, -r * 1.6 + pitch * 16, r * 3.2, r * 3.2);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-r * 1.6, pitch * 16 - 1.4, r * 3.2, 2.8);
  ctx.restore();
  ctx.strokeStyle = '#dfe7f5'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  // Fixed aircraft symbol and the island's tilt needle.
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 10, cy); ctx.lineTo(cx, cy + 7);
  ctx.lineTo(cx + 10, cy); ctx.lineTo(cx + 30, cy);
  ctx.stroke();
  ctx.strokeStyle = '#57e6a9'; ctx.lineWidth = 3;
  const a = (tilt * Math.PI) / 180;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(a) * (r - 8), cy - Math.sin(a) * (r - 8) + 14);
  ctx.lineTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8) + 14);
  ctx.stroke();
}

function drawBar(ctx, x, y, w, label, pct, color) {
  ctx.textAlign = 'left'; ctx.fillStyle = DIM; ctx.font = `800 13px ${FONT}`;
  ctx.fillText(label, x, y - 9);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = `900 15px ${FONT}`;
  ctx.fillText(`${Math.round(pct)}%`, x + w, y - 9);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, x, y, w, 11, 5.5); ctx.fill();
  ctx.fillStyle = color;
  if (pct > 1) { roundRect(ctx, x, y, (w * Math.min(100, pct)) / 100, 11, 5.5); ctx.fill(); }
}

function trafficCard(ctx, x, y, w, tag, plane, hot) {
  panel(ctx, x, y, w, 86);
  ctx.fillStyle = hot ? '#ff7847' : DIM;
  roundRect(ctx, x + 12, y + 10, 58, 24, 7); ctx.fill();
  ctx.fillStyle = '#101830'; ctx.font = `900 15px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(tag, x + 41, y + 23);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.font = `900 21px ${FONT}`;
  ctx.fillText(plane.route.id, x + 80, y + 23);
  ctx.fillStyle = plane.route.airline.color;
  ctx.beginPath(); ctx.arc(x + w - 22, y + 22, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK; ctx.font = `700 15px ${FONT}`;
  const captain = plane.route.captain.split(' ').slice(0, 2).join(' ');
  ctx.fillText(`${plane.route.airline.name} · ${captain}`, x + 14, y + 50);
  ctx.fillStyle = DIM; ctx.font = `700 13.5px ${FONT}`;
  const eta = Math.max(0, plane.eta).toFixed(0);
  ctx.fillText(`${plane.route.from.split(' ')[0]} → deck · ${plane.route.passengers} pax · ${eta}s`, x + 14, y + 71);
}

function drawTrafficCards(ctx, W, game) {
  const x = W - 238, w = 224;
  trafficCard(ctx, x, 90, w, 'NEXT', game.traffic.next, true);
  // Descent arrow between the cards: the queue is a decision chain.
  ctx.fillStyle = GOLD; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('▼ THEN ▼', x + w / 2, 190);
  trafficCard(ctx, x, 204, w, 'THEN', game.traffic.then, false);
}

function drawMissionCard(ctx, W, game) {
  const x = W - 238, w = 224, y = 302;
  const m = game.missions.current;
  panel(ctx, x, y, w, 92);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD; ctx.font = `900 13px ${FONT}`;
  ctx.fillText(`★ MISSION ${game.missions.done + 1} · ${m.name.toUpperCase()}`, x + 14, y + 20);
  ctx.fillStyle = '#ffffff'; ctx.font = `800 16.5px ${FONT}`;
  ctx.fillText(m.goal, x + 14, y + 44);
  const pct = Math.min(1, game.missions.progress / m.target);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, x + 14, y + 58, w - 28, 12, 6); ctx.fill();
  ctx.fillStyle = '#57e6a9';
  if (pct > 0.01) { roundRect(ctx, x + 14, y + 58, (w - 28) * pct, 12, 6); ctx.fill(); }
  ctx.fillStyle = DIM; ctx.font = `700 13.5px ${FONT}`;
  ctx.fillText(`${Math.floor(game.missions.progress).toLocaleString('en-US')} / ${m.target.toLocaleString('en-US')} · reward ${m.reward.toLocaleString('en-US')}`, x + 14, y + 82);
}

function drawRouteMap(ctx, W, H, game) {
  const x = W - 238, y = 406, w = 224, h = 128;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.font = `900 12.5px ${FONT}`;
  ctx.fillText('🗺 NUSANTARA ARCHIPELAGO', x + 12, y + 17);
  // Sea, route arcs and island dots; your deck is the gold star.
  ctx.save();
  roundRect(ctx, x + 10, y + 28, w - 20, h - 40, 9); ctx.clip();
  const sea = ctx.createLinearGradient(x, y, x, y + h);
  sea.addColorStop(0, '#173a6e'); sea.addColorStop(1, '#0b1e42');
  ctx.fillStyle = sea; ctx.fillRect(x + 10, y + 28, w - 20, h - 40);
  const px = (isle) => x + 14 + isle.x * (w - 28);
  const py = (isle) => y + 34 + isle.y * (h - 52);
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
  ISLANDS.forEach((isle, i) => {
    const home = ISLANDS[0];
    if (i === 0) return;
    ctx.beginPath();
    ctx.moveTo(px(home), py(home));
    ctx.quadraticCurveTo((px(home) + px(isle)) / 2, Math.min(py(home), py(isle)) - 16, px(isle), py(isle));
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ISLANDS.forEach((isle, i) => {
    ctx.fillStyle = i === 0 ? GOLD : '#8fd0ff';
    ctx.beginPath(); ctx.arc(px(isle), py(isle), i === 0 ? 5.5 : 3.2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
  ctx.fillStyle = DIM; ctx.font = `700 11.5px ${FONT}`;
  ctx.fillText('★ your towed deck · routes converge', x + 12, y + h - 9);
}

function drawHotbar(ctx, W, H, game) {
  const slot = 62, gap = 8, total = HOTBAR.length * slot + (HOTBAR.length - 1) * gap;
  const x0 = (W - total) / 2 + 60, y = H - 118;
  ctx.textAlign = 'center'; ctx.fillStyle = DIM; ctx.font = `800 12.5px ${FONT}`;
  ctx.fillText('UPGRADES — press 1-6 to buy with score', x0 + total / 2, y - 12);
  HOTBAR.forEach((sys, i) => {
    const x = x0 + i * (slot + gap);
    const tier = game.ownedTier(sys.id);
    panel(ctx, x, y, slot, 66, 11);
    ctx.fillStyle = tier > 0 ? GOLD : INK;
    ctx.font = `900 26px ${FONT}`;
    ctx.fillText(sys.icon, x + slot / 2, y + 26);
    ctx.fillStyle = DIM; ctx.font = `800 10.5px ${FONT}`;
    ctx.fillText(sys.name.split(' ')[0].toUpperCase(), x + slot / 2, y + 47);
    ctx.fillStyle = tier > 0 ? '#57e6a9' : '#5a6d8f'; ctx.font = `900 12px ${FONT}`;
    ctx.fillText(tier > 0 ? `Mk ${tier}` : `key ${i + 1}`, x + slot / 2, y + 60);
  });
}

function drawFooterCounts(ctx, W, H) {
  const y = H - 40;
  ctx.fillStyle = 'rgba(7,11,28,0.92)';
  ctx.fillRect(0, y, W, 40);
  ctx.fillStyle = GOLD; ctx.fillRect(0, y, W, 2.4);
  const tiles = [
    [routeCount(), 'ROUTES'], [airlineCount(), 'AIRLINES'],
    [weatherCount(), 'WEATHER PATTERNS'], [upgradeCount(), 'UPGRADES'],
  ];
  const tw = W / tiles.length;
  tiles.forEach(([n, label], i) => {
    const cx = tw * i + tw / 2;
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = `900 27px ${FONT}`;
    ctx.fillText(String(n), cx - 8, y + 21);
    ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.font = `900 14.5px ${FONT}`;
    ctx.fillText(label, cx, y + 22);
    if (i > 0) { ctx.fillStyle = 'rgba(120,170,255,0.4)'; ctx.fillRect(tw * i, y + 7, 1.6, 26); }
  });
}

function drawEventBanner(ctx, W, text, time) {
  const pulse = 0.82 + 0.18 * Math.sin(time * 6);
  ctx.save(); ctx.globalAlpha = pulse;
  const w = 560, x = (W - w) / 2, y = 90;
  ctx.fillStyle = 'rgba(120,26,26,0.92)'; roundRect(ctx, x, y, w, 42, 12); ctx.fill();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2.2; roundRect(ctx, x, y, w, 42, 12); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = `900 21px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`⚠ ${text}`, W / 2, y + 22);
  ctx.restore();
}

function drawVerdict(ctx, W, game) {
  const v = game.verdict;
  const colors = { FEATHER: '#57e6a9', GENTLE: '#8fd0ff', ROUGH: '#ffb703', HARD: '#ff4d5e' };
  const text = `${v.grade}! +${v.points.toLocaleString('en-US')}`;
  // v3: verdict rides in a backed pill in the clear sky band between the
  // event banner and the tow plane's crown — never across the nose.
  ctx.font = `900 46px ${FONT}`;
  const tw = Math.max(ctx.measureText(text).width, 400) + 56;
  const cx = W / 2 - 10, top = 140;
  ctx.fillStyle = 'rgba(8,13,32,0.82)';
  roundRect(ctx, cx - tw / 2, top, tw, 74, 16); ctx.fill();
  ctx.strokeStyle = colors[v.grade] || '#ffffff'; ctx.lineWidth = 2.4;
  roundRect(ctx, cx - tw / 2, top, tw, 74, 16); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = colors[v.grade] || '#ffffff';
  ctx.fillText(text, cx, top + 27);
  ctx.font = `800 16.5px ${FONT}`; ctx.fillStyle = '#ffffff';
  ctx.fillText(v.caption, cx, top + 58);
}

function drawFeatToast(ctx, W, game) {
  const feat = game.feats.toast;
  const x = W / 2 - 230, y = 140;
  panel(ctx, x, y, 460, 54, 13);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD; ctx.font = `900 19px ${FONT}`;
  ctx.fillText(`🏆 FEAT — ${feat.name}`, W / 2, y + 20);
  ctx.fillStyle = INK; ctx.font = `700 15px ${FONT}`;
  ctx.fillText(feat.hint, W / 2, y + 40);
}

function drawWarning(ctx, W, text, time) {
  if (Math.sin(time * 7) < -0.2) return;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 26px ${FONT}`;
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(90,10,10,0.9)';
  ctx.strokeText(`⚠ ${text}`, W / 2 + 40, 150);
  ctx.fillStyle = '#ffdf6b';
  ctx.fillText(`⚠ ${text}`, W / 2 + 40, 150);
}

export function drawMenu(ctx, W, H, game) {
  ctx.fillStyle = 'rgba(5,8,24,0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 360, 150, 720, 392, 20);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD; ctx.font = `900 58px ${FONT}`;
  ctx.fillText('PULAU LANDAS', W / 2, 212);
  ctx.fillStyle = '#ffffff'; ctx.font = `800 21px ${FONT}`;
  ctx.fillText('You fly the plane. The runway follows you.', W / 2, 254);
  ctx.fillText('Other planes land on your island, mid-air.', W / 2, 284);
  ctx.fillStyle = INK; ctx.font = `700 18.5px ${FONT}`;
  const lines = [
    '← → bank to tilt the deck · ↑ ↓ climb and dive',
    'Shift / Ctrl throttle · mouse leans the aircraft',
    'Match the green TILT target as each plane touches down.',
    'Gentle catches pay. Hard ones bend the hull. Watch fuel.',
    'Storms swing the island on its cables. Brace, slow, survive.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 332 + i * 31));
  const pulse = 0.75 + 0.25 * Math.sin(game.time * 4);
  ctx.save(); ctx.globalAlpha = pulse;
  ctx.fillStyle = '#57e6a9'; ctx.font = `900 27px ${FONT}`;
  ctx.fillText('PRESS SPACE TO FLY', W / 2, 512);
  ctx.restore();
}

export function drawGameOver(ctx, W, H, game) {
  ctx.fillStyle = 'rgba(5,8,24,0.55)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 330, 170, 660, 340, 20);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff7847'; ctx.font = `900 48px ${FONT}`;
  ctx.fillText(game.endReason, W / 2, 232);
  ctx.fillStyle = '#ffffff'; ctx.font = `900 40px ${FONT}`;
  ctx.fillText(`SCORE ${Math.floor(game.flight.score).toLocaleString('en-US')}`, W / 2, 292);
  ctx.fillStyle = INK; ctx.font = `700 19px ${FONT}`;
  ctx.fillText(`${game.traffic.caught} planes caught · ${game.missions.done} missions · ${game.feats.count} feats`, W / 2, 340);
  ctx.fillText(`${game.passengersHome.toLocaleString('en-US')} passengers brought home over the archipelago`, W / 2, 372);
  ctx.fillStyle = '#57e6a9'; ctx.font = `900 24px ${FONT}`;
  ctx.fillText('PRESS R TO FLY AGAIN', W / 2, 448);
}
