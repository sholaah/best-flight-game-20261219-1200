// weather.js — the sky over the archipelago changes on a clock: calm
// golden hours, monsoon walls and cyclone fringes, announced in advance
// so the pilot can climb, slow down, or brace the cables.

import { WEATHER_PATTERNS, patternAt } from './data-weather.js';

export class WeatherSystem {
  constructor(rng) {
    this.rng = rng;
    this.index = 0;                    // Golden Hour · Tailwind
    this.nextIndex = 12;               // a Monsoon Wall is already forecast
    this.untilChange = 46;
    this.announced = false;
    this.lightning = 0;
  }
  get now() { return patternAt(this.index); }
  get next() { return patternAt(this.nextIndex); }
  get stormSoon() { return this.next.gust >= 1.6 && this.untilChange <= 14; }
  get inStorm() { return this.now.gust >= 1.6; }
  get isNight() { return this.now.name.startsWith('Starlit'); }
  step(dt, time) {
    this.untilChange -= dt;
    if (this.untilChange <= 0) {
      this.index = this.nextIndex;
      this.nextIndex = (this.index + 1 + Math.floor(this.rng() * 7)) % WEATHER_PATTERNS.length;
      this.untilChange = 38 + this.rng() * 26;
      this.announced = false;
    }
    if (this.inStorm && this.rng() < dt * 0.35) this.lightning = 1;
    this.lightning = Math.max(0, this.lightning - dt * 5);
    return this;
  }
  banner() {
    if (this.stormSoon) return `STORM IN ${Math.ceil(this.untilChange)}s — BRACE THE CABLES`;
    if (this.inStorm) return `${this.now.name.toUpperCase()} — HOLD HER STEADY`;
    if (this.untilChange <= 8) return `SKY CHANGING: ${this.next.name.toUpperCase()}`;
    return null;
  }
}
