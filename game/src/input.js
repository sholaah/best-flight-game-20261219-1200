// input.js — keyboard and mouse: arrows/WASD fly, Shift/Ctrl throttle,
// mouse position leans the aircraft, 1-6 buy hotbar upgrades, M mutes.

export class PilotInput {
  constructor(canvas, hooks) {
    this.keys = new Set();
    this.mouseX = 0; this.mouseY = 0; this.mouseLive = false;
    this.hooks = hooks;
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (!this.keys.has(k)) {
        if (k >= '1' && k <= '6') hooks.buy(Number(k) - 1);
        if (k === 'm') hooks.mute();
        if (k === 'p' || k === 'escape') hooks.pause();
        if (k === 'r') hooks.restart();
        if (k === ' ' || k === 'enter') hooks.confirm();
      }
      this.keys.add(k);
      hooks.anyKey();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
      this.mouseY = ((e.clientY - r.top) / r.height) * 2 - 1;
      this.mouseLive = true;
    });
    canvas.addEventListener('mousedown', () => hooks.confirm());
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); hooks.wheel(e.deltaY); }, { passive: false });
  }
  read() {
    const k = this.keys;
    return {
      climb: k.has('arrowup') || k.has('w'),
      dive: k.has('arrowdown') || k.has('s'),
      left: k.has('arrowleft') || k.has('a'),
      right: k.has('arrowright') || k.has('d'),
      throttleUp: k.has('shift') || k.has('e'),
      throttleDown: k.has('control') || k.has('q'),
      mousePitch: this.mouseLive ? -this.mouseY * 0.55 : 0,
      mouseRoll: this.mouseLive ? this.mouseX * 0.55 : 0,
    };
  }
}
