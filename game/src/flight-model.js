// flight-model.js — your aircraft: throttle, pitch, roll, fuel and hull.
// Throttle discipline matters: fast burns fuel and shakes the island loose,
// slow starves lift and the deck sinks toward the sea.

export class FlightModel {
  constructor() { this.reset(); }
  reset() {
    this.altitude = 8420;      // feet
    this.speed = 286;          // knots
    this.heading = 127;        // degrees
    this.throttle = 0.62;      // 0..1
    this.pitch = 0;            // -1 dive .. 1 climb (smoothed)
    this.roll = 0;             // -1 left bank .. 1 right bank
    this.fuel = 78;            // percent
    this.hull = 92;            // percent
    this.score = 0;
    this.distance = 0;
  }
  step(dt, input, weather, upgrades) {
    const thrust = 1 + upgrades.thrust;
    if (input.throttleUp) this.throttle = Math.min(1, this.throttle + dt * 0.55);
    if (input.throttleDown) this.throttle = Math.max(0.12, this.throttle - dt * 0.55);
    const targetPitch = (input.climb ? 1 : 0) - (input.dive ? 1 : 0) + input.mousePitch;
    const targetRoll = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.mouseRoll;
    const answer = 3.2 + upgrades.stability * 2;
    this.pitch += (clamp(targetPitch, -1, 1) - this.pitch) * Math.min(1, dt * answer);
    this.roll += (clamp(targetRoll, -1, 1) - this.roll) * Math.min(1, dt * answer);

    const cruise = 150 + this.throttle * 260 * thrust;
    this.speed += (cruise - this.speed) * Math.min(1, dt * 0.5);
    this.speed -= this.pitch * dt * 26;                 // climbing bleeds speed
    this.heading = (this.heading + this.roll * dt * 14 + 360) % 360;

    const lift = (this.speed - 205) * 2.1;              // below 205 kt you sink
    this.altitude += (this.pitch * 620 + lift) * dt;
    this.altitude = clamp(this.altitude, 900, 14500);

    const burn = (0.16 + this.throttle * this.throttle * 0.62) / (1 + upgrades.fuelCap);
    this.fuel = Math.max(0, this.fuel - burn * dt + upgrades.fuelRegen * dt * 0.4);
    if (this.fuel <= 0) { this.throttle = Math.max(0.12, this.throttle - dt * 0.3); }
    this.distance += this.speed * dt / 3600;
    return this;
  }
  damage(amount, upgrades) {
    const soaked = amount / (1 + upgrades.hullMax + upgrades.fireGuard * 0.5);
    this.hull = Math.max(0, this.hull - soaked);
    return soaked;
  }
  get stalling() { return this.speed < 195; }
  get overspeed() { return this.speed > 395; }
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
