// traffic.js — incoming planes queue as NEXT and THEN, descend on final,
// and either touch down on your island, go around, or miss the deck.

import { randomRoute } from './data-routes.js';

let serial = 0;

export class IncomingPlane {
  constructor(rng, delay) {
    this.route = randomRoute(rng);
    this.id = ++serial;
    this.eta = delay;                       // seconds until touchdown window
    this.idealTilt = -9 + rng() * 18;       // deck angle this pilot wants
    this.state = 'queued';                  // queued | final | landed | missed
    this.progress = 0;                      // 0 far .. 1 on the deck
    this.wobble = rng() * Math.PI * 2;
  }
  get label() { return `${this.route.id} ${this.route.airline.name}`; }
  step(dt) {
    if (this.state === 'queued') {
      this.eta -= dt;
      if (this.eta <= 9) this.state = 'final';
    } else if (this.state === 'final') {
      this.eta -= dt;
      this.progress = Math.min(1, 1 - Math.max(0, this.eta) / 9);
    }
    return this;
  }
  get due() { return this.state === 'final' && this.eta <= 0; }
}

export class TrafficQueue {
  constructor(rng) {
    this.rng = rng;
    this.next = new IncomingPlane(rng, 12);
    this.then = new IncomingPlane(rng, 27);
    this.landed = null;       // plane rolling on the deck right now
    this.landedFor = 0;
    this.caught = 0;
    this.missed = 0;
  }
  step(dt) {
    this.next.step(dt); this.then.step(dt);
    if (this.landed) {
      this.landedFor += dt;
      if (this.landedFor > 3.2) this.landed = null;   // taxied off the island
    }
    return this;
  }
  // Resolve the NEXT plane at its touchdown moment; returns the outcome.
  resolve(island, upgrades) {
    const plane = this.next;
    const verdict = island.gradeCatch(plane.idealTilt, upgrades);
    const savedByNet = verdict.grade === 'HARD' && upgrades.missSave > 0.25;
    plane.state = 'landed';
    this.landed = plane; this.landedFor = 0;
    this.caught += 1;
    island.touchdown(verdict.grade);
    this.next = this.then;
    this.next.eta = Math.max(this.next.eta, 11);
    if (this.next.state === 'queued' && this.next.eta <= 9) this.next.state = 'final';
    this.then = new IncomingPlane(this.rng, 24 + this.rng() * 10);
    return { plane, verdict, savedByNet };
  }
  goAround() {
    const plane = this.next;
    plane.state = 'missed';
    this.missed += 1;
    this.next = this.then;
    this.next.eta = Math.max(this.next.eta, 11);
    this.then = new IncomingPlane(this.rng, 24 + this.rng() * 10);
    return plane;
  }
}
