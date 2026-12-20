// main.js — Pulau Landas: you fly the plane, the runway follows you, and
// other planes land on the island you tow. Wires flight model, island,
// traffic, weather, missions, feats, audio, input and the painters.

import { FlightModel, clamp } from './flight-model.js';
import { IslandRunway } from './island-runway.js';
import { TrafficQueue } from './traffic.js';
import { WeatherSystem } from './weather.js';
import { MissionTracker } from './missions.js';
import { FeatBook } from './feats.js';
import { SkyAudio } from './audio.js';
import { PilotInput } from './input.js';
import { UPGRADES, HOTBAR, bonusFor } from './data-upgrades.js';
import { drawSky, drawSeaAndIslands, drawRain, drawVignette, skyMode, seeded } from './render-sky.js';
import { drawAirliner, roundRect } from './render-plane.js';
import { drawCables, drawIsland, drawTouchdownSmoke, deckPoint } from './render-island.js';
import { drawHud, drawMenu, drawGameOver } from './hud.js';
import { stageShot } from './shots.js';

const W = 1280, H = 720;
const STATS = ['swayDamping', 'tiltSpeed', 'catchWindow', 'nightBonus', 'fuelCap',
  'hullMax', 'thrust', 'warnTime', 'turnaround', 'missSave', 'stability',
  'queueBonus', 'fireGuard', 'fuelRegen', 'magnetPull'];

export class PulauLandas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = new SkyAudio();
    this.rng = seeded(20261219);
    this.reset();
    this.state = 'menu';
    this.input = new PilotInput(canvas, {
      buy: (i) => this.buy(i),
      mute: () => this.audio.toggleMute(),
      pause: () => { if (this.state === 'playing') this.state = 'menu'; },
      restart: () => { this.reset(); this.state = 'playing'; },
      confirm: () => this.confirm(),
      wheel: (dy) => { this.flight.throttle = clamp(this.flight.throttle - dy * 0.0006, 0.12, 1); },
      anyKey: () => this.audio.unlock(),
    });
  }
  reset() {
    this.flight = new FlightModel();
    this.island = new IslandRunway();
    this.traffic = new TrafficQueue(this.rng);
    this.weather = new WeatherSystem(this.rng);
    this.missions = new MissionTracker();
    this.feats = new FeatBook();
    this.owned = new Set();
    this.time = 0;
    this.verdict = null; this.verdictAt = -9;
    this.passengersHome = 0; this.cargoHome = 0;
    this.gentleStreak = 0; this.cleanStreak = 0; this.nightCatches = 0;
    this.airlinesCaught = new Set(); this.lastCatchAt = -99; this.missedLast = false;
    this.endReason = '';
  }
  confirm() {
    this.audio.unlock();
    if (this.state === 'menu') this.state = 'playing';
    else if (this.state === 'over') { this.reset(); this.state = 'playing'; }
  }
  upgrades() {
    const out = {};
    for (const stat of STATS) out[stat] = bonusFor(this.owned, stat);
    return out;
  }
  ownedTier(systemId) {
    let tier = 0;
    for (const u of UPGRADES) if (u.system === systemId && this.owned.has(u.id)) tier = Math.max(tier, u.tier);
    return tier;
  }
  buy(slot) {
    if (this.state !== 'playing') return;
    const sys = HOTBAR[slot];
    const next = UPGRADES.find((u) => u.system === sys.id && u.tier === this.ownedTier(sys.id) + 1);
    if (!next || this.flight.score < next.cost) { this.audio.alarm(); return; }
    this.flight.score -= next.cost;
    this.owned.add(next.id);
    this.audio.blip(1046, 0.18); setTimeout(() => this.audio.blip(1568, 0.2), 90);
  }
  step(dt) {
    this.time += dt;
    if (this.state !== 'playing') return;
    const up = this.upgrades();
    const input = this.input.read();
    this.weather.step(dt, this.time);
    if (this.weather.lightning > 0.92) this.audio.thunder();
    this.flight.step(dt, input, this.weather.now, up);
    this.island.step(dt, this.flight, this.weather.now, up, this.time);
    this.traffic.step(dt);
    this.audio.setThrottle(this.flight.throttle, this.flight.speed);
    if (this.traffic.next.due) this.resolveCatch(up);
    if (this.flight.hull <= 0) this.end('HULL BREACHED');
    else if (this.flight.fuel <= 0 && this.flight.altitude <= 1100) this.end('OUT OF FUEL');
  }
  resolveCatch(up) {
    const { plane, verdict } = this.traffic.resolve(this.island, up);
    const route = plane.route;
    let points = verdict.points + route.passengers * 4 + Math.round(route.cargoKg / 10);
    if (this.weather.isNight) points = Math.round(points * (1.25 + up.nightBonus));
    if (this.weather.inStorm) points = Math.round(points * 1.5);
    this.flight.score += points;
    const hurt = this.flight.damage(verdict.damage, up);
    this.passengersHome += route.passengers;
    this.cargoHome += route.cargoKg;
    this.airlinesCaught.add(route.airline.code);
    this.verdict = {
      grade: verdict.grade, points,
      caption: `${route.id} ${route.airline.name} · ${route.passengers} pax home · tilt error ${verdict.error.toFixed(1)}°`,
    };
    this.verdictAt = this.time;
    this.audio.touchdown(verdict.grade);
    this.scoreMissionsAndFeats(plane, verdict, hurt);
    this.lastCatchAt = this.time;
    this.missedLast = false;
  }
  scoreMissionsAndFeats(plane, verdict, hurt) {
    const gentle = verdict.grade === 'FEATHER' || verdict.grade === 'GENTLE';
    this.gentleStreak = gentle ? this.gentleStreak + 1 : 0;
    this.cleanStreak = hurt < 0.05 ? this.cleanStreak + 1 : 0;
    if (this.weather.isNight) this.nightCatches += 1;
    const reports = [
      ['catch', 1], ['cargo', plane.route.cargoKg], ['passengers', plane.route.passengers],
      ['queueClear', 1],
    ];
    if (gentle) reports.push(['gentleStreak', 1]); else this.missions.resetStreak('gentleStreak');
    if (this.weather.inStorm) reports.push(['stormCatch', 1]);
    if (hurt < 0.05) reports.push(['cleanCatch', 1]); else this.missions.resetStreak('cleanCatch');
    if (this.weather.isNight) reports.push(['nightCatch', 1]);
    for (const [kind, amount] of reports) {
      const reward = this.missions.report(kind, amount);
      if (reward) { this.flight.score += reward; this.audio.blip(1318, 0.3); }
    }
    const f = this.feats, t = this.time;
    f.award('first', t);
    if (verdict.error < 0.5) f.award('feather', t);
    if (this.traffic.caught >= 10) f.award('ten', t);
    if (this.weather.now.name.startsWith('Cyclone')) f.award('stormrider', t);
    if (this.nightCatches >= 5) f.award('nightowl', t);
    if (plane.route.cargoKg >= 4000) f.award('heavy', t);
    if (this.passengersHome >= 1000) f.award('ferry', t);
    if (this.flight.fuel < 10) f.award('lowfuel', t);
    if (this.missedLast) f.award('comeback', t);
    if (this.gentleStreak >= 5) f.award('streak5', t);
    if (this.airlinesCaught.size >= 8) f.award('allair', t);
    if (this.flight.altitude > 11000) f.award('high', t);
    if (this.flight.altitude < 2500) f.award('low', t);
    if (t - this.lastCatchAt < 4) f.award('fast', t);
    if (this.flight.score >= 100000) f.award('rich', t);
    if (this.missions.done >= 5) f.award('legend', t);
  }
  end(reason) {
    this.state = 'over';
    this.endReason = reason;
    this.audio.alarm();
  }
  render() {
    const ctx = this.ctx;
    const mode = skyMode(this.weather);
    drawSky(ctx, W, H, mode, this.time);
    drawSeaAndIslands(ctx, W, H, mode, this.time, this.flight.heading);
    this.drawTrafficPlanes(ctx);
    drawCables(ctx, 560, 242, this.island, this.time);
    drawIsland(ctx, this.island, this.time, mode);
    this.drawLandedPlane(ctx);
    this.drawPlayerPlane(ctx);
    if (this.weather.inStorm) drawRain(ctx, W, H, this.time, this.weather.now.gust / 2);
    if (this.weather.lightning > 0.05) {
      ctx.fillStyle = `rgba(220,232,255,${this.weather.lightning * 0.4})`;
      ctx.fillRect(0, 0, W, H);
    }
    drawVignette(ctx, W, H);
    drawHud(ctx, W, H, this);
    if (this.state === 'menu') drawMenu(ctx, W, H, this);
    if (this.state === 'over') drawGameOver(ctx, W, H, this);
  }
  drawPlayerPlane(ctx) {
    const bob = Math.sin(this.time * 1.7) * 5;
    // v3: tow plane slightly smaller and shifted right/up so its tail
    // clears the instrument panel and the island below owns the frame.
    drawAirliner(ctx, {
      x: 560, y: 242 + bob, scale: 0.94,
      tilt: this.flight.roll * 7 - this.flight.pitch * 4,
      body: '#f7f9ff', belly: '#93a8cc', accent: '#ff7847', tail: '#c73e1d',
      label: 'Pulau Landas', time: this.time,
    });
  }
  drawLandedPlane(ctx) {
    const plane = this.traffic.landed;
    if (!plane) return;
    const roll = Math.min(1, this.traffic.landedFor / 3.2);
    const t = -0.18 + roll * 0.72;
    const p = deckPoint(t, this.island);
    drawTouchdownSmoke(ctx, p.x - 150, p.y - 16, 1 - roll * 0.6, this.time);
    // v3: the landing plane is co-hero with the deck — near tow-plane size,
    // wheels planted on the strip, so "planes land on it" reads instantly.
    drawAirliner(ctx, {
      x: p.x, y: p.y - 95, scale: 0.80, tilt: this.island.tilt * 0.85, gear: true,
      body: '#fdfdff', belly: '#a8badd',
      accent: plane.route.airline.color, tail: plane.route.airline.tail,
      label: plane.route.airline.name, time: this.time,
    });
    planeTag(ctx, 928, p.y - 78, 'TOUCHDOWN!', '#57e6a9');
  }
  drawTrafficPlanes(ctx) {
    const next = this.traffic.next, then = this.traffic.then;
    // THEN: a distant speck holding behind the queue.
    drawAirliner(ctx, {
      x: 952, y: 152 + Math.sin(this.time * 1.3) * 6, scale: 0.28, tilt: -3,
      accent: then.route.airline.color, tail: then.route.airline.tail,
      label: '', time: this.time, alpha: 0.92,
    });
    planeTag(ctx, 958, 198, `THEN ${then.route.id}`, '#9db4d4');
    // NEXT: descending on final toward your deck, gear down, lights on.
    const p = next.progress;
    const target = deckPoint(-0.18, this.island);
    const x = 1005 + (target.x - 1005) * p;
    const y = 222 + (target.y - 70 - 222) * p * p + Math.sin(this.time * 2.1 + next.wobble) * 4;
    // Glide-path ribbon from the plane to the threshold.
    ctx.strokeStyle = 'rgba(87,230,169,0.75)'; ctx.lineWidth = 2.6; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(x - 60, y + 26);
    ctx.quadraticCurveTo((x + target.x) / 2, y + 90, target.x, target.y - 16);
    ctx.stroke(); ctx.setLineDash([]);
    drawAirliner(ctx, {
      x, y, scale: 0.41 + p * 0.18, tilt: -5 + this.island.tilt * 0.3, gear: true,
      accent: next.route.airline.color, tail: next.route.airline.tail,
      label: next.route.airline.name, time: this.time,
    });
    planeTag(ctx, x + 58, y + 54, `NEXT ${next.route.id} ▼`, '#ff7847');
  }
}

function planeTag(ctx, x, y, text, color) {
  ctx.font = '900 16px "Avenir Next", "Segoe UI", sans-serif';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = 'rgba(9,14,34,0.88)';
  roundRect(ctx, x - w / 2, y - 15, w, 30, 9); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.8;
  roundRect(ctx, x - w / 2, y - 15, w, 30, 9); ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

// Boot: staged screenshot scenes render one frozen frame; otherwise play.
const canvas = document.getElementById('sky');
canvas.width = W; canvas.height = H;
const game = new PulauLandas(canvas);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(game, shot);
  game.render();
  document.title = `shot-${shot}-ready`;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.step(dt);
    game.render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
