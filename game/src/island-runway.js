// island-runway.js — the floating island you tow on cables. It swings like
// a pendulum under your plane; your roll and pitch tilt the deck, and a
// gentle catch means matching the incoming plane's descent angle.

import { clamp } from './flight-model.js';

export class IslandRunway {
  constructor() { this.reset(); }
  reset() {
    this.tilt = -4;          // deck angle, degrees (what the HUD calls TILT)
    this.sway = 0;           // pendulum angle from gusts and turns
    this.swayVel = 0;
    this.bounce = 0;         // deck bounce after a touchdown
    this.cableStress = 34;   // percent, spikes on rough catches
  }
  step(dt, flight, weather, upgrades, time) {
    // Pendulum: gusts and hard banking excite it, cables and gyros damp it.
    const excite = weather.gust * Math.sin(time * 0.9) * 2.4
      + flight.roll * 5.5 + (flight.overspeed ? 3.5 : 0);
    const damping = 0.55 + upgrades.swayDamping * 1.6 + upgrades.stability;
    this.swayVel += (excite - this.sway * 2.6 - this.swayVel * damping) * dt;
    this.sway += this.swayVel * dt;

    // The deck follows your bank, lagging through the winches.
    const winch = 1.6 + upgrades.tiltSpeed * 2.2;
    const wanted = flight.roll * 13 + this.sway;
    this.tilt += (wanted - this.tilt) * Math.min(1, dt * winch);
    this.tilt = clamp(this.tilt, -22, 22);

    this.bounce *= Math.pow(0.12, dt);
    this.cableStress = clamp(
      26 + Math.abs(this.sway) * 6 + Math.abs(flight.roll) * 22
      - upgrades.swayDamping * 18, 4, 100);
    return this;
  }
  // Grade a touchdown against the plane's ideal deck angle.
  gradeCatch(idealTilt, upgrades) {
    const error = Math.abs(this.tilt - idealTilt);
    const window = 3.2 + upgrades.catchWindow * 6 + upgrades.magnetPull * 3;
    if (error <= window * 0.45) return { grade: 'FEATHER', error, points: 2400, damage: 0 };
    if (error <= window) return { grade: 'GENTLE', error, points: 1500, damage: 0.6 };
    if (error <= window * 1.9) return { grade: 'ROUGH', error, points: 700, damage: 3.4 };
    return { grade: 'HARD', error, points: 250, damage: 8.5 };
  }
  touchdown(grade) { this.bounce = grade === 'FEATHER' ? 0.35 : grade === 'HARD' ? 2.4 : 1.1; }
}
