// audio.js — tiny WebAudio synth: engine hum that follows the throttle,
// touchdown thumps, radio chimes and storm rumble. No audio files.

export class SkyAudio {
  constructor() { this.ctx = null; this.engine = null; this.muted = false; }
  unlock() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.value = 62; gain.gain.value = 0.0;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 320;
    osc.connect(filter).connect(gain).connect(this.ctx.destination);
    osc.start();
    this.engine = { osc, gain };
  }
  setThrottle(throttle, speed) {
    if (!this.engine || this.muted) return;
    const t = this.ctx.currentTime;
    this.engine.osc.frequency.setTargetAtTime(48 + throttle * 74, t, 0.12);
    this.engine.gain.gain.setTargetAtTime(0.016 + throttle * 0.03, t, 0.2);
  }
  blip(freq, dur = 0.14, type = 'sine', vol = 0.08) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  touchdown(grade) {
    this.blip(grade === 'HARD' ? 54 : 82, 0.32, 'triangle', 0.16);
    if (grade === 'FEATHER' || grade === 'GENTLE') {
      this.blip(880, 0.16); setTimeout(() => this.blip(1318, 0.22), 110);
    }
  }
  alarm() { this.blip(1174, 0.12, 'square', 0.05); }
  thunder() { this.blip(38, 0.9, 'triangle', 0.2); }
  toggleMute() {
    this.muted = !this.muted;
    if (this.engine) this.engine.gain.gain.value = this.muted ? 0 : 0.03;
    return this.muted;
  }
}
