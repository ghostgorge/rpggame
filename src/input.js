// 输入：键盘、鼠标、手柄、触屏，统一成几个动作名。上层用 push/pop 抢占
const MAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyZ: 'ok', KeyF: 'ok', Escape: 'back', KeyX: 'back', Backspace: 'back', Tab: 'skip', KeyM: 'map', KeyJ: 'log', KeyC: 'menu', KeyI: 'menu', KeyQ: 'l', KeyE: 'r', ShiftLeft: 'run', ShiftRight: 'run' };
const PAD = { 0: 'ok', 1: 'back', 2: 'log', 3: 'menu', 4: 'l', 5: 'r', 8: 'map', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right', 7: 'run' };
export class Input {
  constructor() {
    this.held = {}; this.stack = []; this.stick = null; this.pad = {}; this.last = 'key';
    addEventListener('keydown', e => { const k = MAP[e.code]; if (!k) return; e.preventDefault(); this.last = 'key'; if (e.repeat) { if (['up', 'down', 'left', 'right'].includes(k)) this.fire(k, true); return; } this.held[k] = 1; this.fire(k); });
    addEventListener('keyup', e => { const k = MAP[e.code]; if (k) this.held[k] = 0; }); addEventListener('blur', () => { this.held = {}; });
    addEventListener('contextmenu', e => { e.preventDefault(); this.fire('back'); });
  }
  push(f) { this.stack.push(f); return () => { const i = this.stack.lastIndexOf(f); if (i >= 0) this.stack.splice(i, 1); }; }
  fire(k, rep) { this.any?.(); const f = this.stack[this.stack.length - 1]; if (f) f(k, rep); }
  /** 移动方向（长度 ≤1） */
  axis() { let x = (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0), z = (this.held.down ? 1 : 0) - (this.held.up ? 1 : 0); if (x || z) { const l = Math.hypot(x, z); return { x: x / l, z: z / l, m: 1 }; } if (this.stick) return this.stick; if (this.px || this.pz) return { x: this.px, z: this.pz, m: Math.hypot(this.px, this.pz) }; return { x: 0, z: 0, m: 0 }; }
  poll() { const g = navigator.getGamepads?.()[0] || [...navigator.getGamepads?.() || []].find(Boolean); if (!g) { this.px = this.pz = 0; return; } const d = v => Math.abs(v) < .22 ? 0 : v; this.px = d(g.axes[0]); this.pz = d(g.axes[1]); const nav = { up: this.pz < -.6, down: this.pz > .6, left: this.px < -.6, right: this.px > .6 }; for (const [i, k] of Object.entries(PAD)) { const on = g.buttons[i]?.pressed || nav[k] && this.stack.length > 1; if (on && !this.pad[k]) { this.last = 'pad'; if (i < 12 || i > 15) this.held[k] = 1; else this.held[k] = 1; this.fire(k); } if (!on && this.pad[k]) this.held[k] = 0; this.pad[k] = on; } }
  /** 触屏：左半边拖出摇杆 */
  touch(root) {
    const base = document.createElement('div'), knob = document.createElement('i'); base.className = 'stick'; base.append(knob); root.append(base); let id = null, ox = 0, oy = 0;
    const cv = document.getElementById('gl'); cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') { this.click?.(e.clientX, e.clientY); return; } this.last = 'touch'; document.body.classList.add('touch'); if (e.clientX < innerWidth * .55 && id === null && this.free?.()) { id = e.pointerId; ox = e.clientX; oy = e.clientY; base.style.cssText = `left:${ox}px;top:${oy}px;opacity:1`; } else this.click?.(e.clientX, e.clientY); });
    addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y), R = 46; if (l > R) { x *= R / l; y *= R / l; } knob.style.transform = `translate(${x}px,${y}px)`; const m = Math.min(1, l / R); this.stick = m < .2 ? null : { x: x / R, z: y / R, m }; });
    const end = e => { if (e.pointerId !== id) return; id = null; this.stick = null; base.style.opacity = 0; knob.style.transform = ''; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
}
