// 运行核心：渲染循环、时间（顿帧/慢动作）、镜头震动、头像缓存
import * as THREE from 'three';
import { Post } from './gfx/post.js'; import { Atlas, Actor, portrait, canvasTex } from './gfx/rig.js'; import { human, setFace } from './gfx/human.js'; import { monster } from './gfx/monsters.js'; import { dragon } from './gfx/dragon.js'; import { CAST } from './data/cast.js'; import { FOES } from './data/foes.js';
import { Input } from './input.js'; import { UI } from './ui/ui.js'; import { audio } from './audio.js'; import { setting, saveSet, newState } from './state.js'; import { clamp, lerp, mk } from './util.js';
export const DIR = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2, se: Math.PI / 4, sw: -Math.PI / 4, ne: Math.PI * .75, nw: -Math.PI * .75 };
export class Game {
  constructor() {
    const c = this.canvas = document.getElementById('gl'), r = this.r = new THREE.WebGLRenderer({ canvas: c, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.post = new Post(r); this.atlas = new Atlas(r); this.input = new Input(); this.ui = new UI(this); this.audio = audio; this.set = setting; this.S = newState(); this.field = null; this.mode = null; this.busy = 0; this.time = 0; this.freeze = 0; this.slow = 1; this.slowT = 0; this.fx = { flash: 0, punch: 0, fade: 1, sat: 0, trauma: 0, amp: 0, fc: '#ffffff', rumble: 0 }; this.pcx = new THREE.Vector2(.5, .5); this.tw = []; this.faces = new Map(); this.icons = new Map();
    audio.vol(setting.music, setting.sfx); const on = () => audio.init(); addEventListener('pointerdown', on, { capture: true }); addEventListener('keydown', on, { capture: true }); addEventListener('resize', () => this.resize()); document.addEventListener('visibilitychange', () => audio.suspend(document.hidden)); this.resize(); this.last = performance.now(); this.fpsN = 0; this.fpsT = 0;
    const loop = now => { requestAnimationFrame(loop); if (this.manual) return; const dt = Math.max(0, Math.min(.05, (now - this.last) / 1000)); this.last = now; this.frame(dt); }; requestAnimationFrame(loop);
  }
  resize() { const w = innerWidth, h = innerHeight, q = setting.q, d = Math.min(devicePixelRatio || 1, q === 2 ? 1.5 : 1) * (q === 0 ? .7 : 1); this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(Math.round(w * d), Math.round(h * d), false); this.post.size(Math.round(w * d), Math.round(h * d), q); this.pxr = d; if (this.field) this.fit(this.field); }
  fit(f) { f.cam.aspect = this.w / this.h; const a = f.cam.aspect; f.cam.fov = (f.m.fov || 27) * (a < 1.35 ? clamp(1.35 / a, 1, 1.6) : 1); f.cam.updateProjectionMatrix(); }
  // ———— 时间
  frame(dt) {
    this.input.poll(); this.time += dt; if (this.S && this.mode) this.S.time += dt; let g = dt; if (this.freeze > 0) { this.freeze -= dt; g = 0; } else if (this.slowT > 0) { this.slowT -= dt; g = dt * this.slow; } const sp = this.mode?.speed?.() || 1; g *= sp;
    for (const t of [...this.tw]) { t.t += t.real ? dt : g; const k = clamp(t.t / t.d); t.f?.(k); if (k >= 1) { this.tw.splice(this.tw.indexOf(t), 1); t.ok(); } }
    const F = this.fx; F.flash = Math.max(0, F.flash - dt * (F.fd || 5)); F.punch = Math.max(0, F.punch - dt * 1.9); F.trauma = Math.max(0, F.trauma - dt * (F.td || 2.4)); this.mode?.update?.(g, dt); if (!this.field) return; this.draw(g, dt); this.fps(dt);
  }
  draw(g, dt) {
    const f = this.field, F = this.fx, k = setting.shake, a = (F.trauma ** 1.6 * F.amp + F.rumble * (.7 + .3 * Math.sin(this.time * 3))) * k, n = this.time * 34, sh = { x: Math.sin(n * 1.13) * Math.cos(n * .71) * a, y: Math.sin(n * 1.31 + 2) * Math.cos(n * .53) * a, r: Math.sin(n * .9 + 1) * a * .022 }, tg = this.mode?.focus?.() || f.focus; f.update(g, tg, this.h * this.pxr); f.camera(dt, tg, sh); f.cam.updateMatrixWorld();
    const v = this._v ||= new THREE.Vector3(), q = v.copy(tg); q.y += .9; q.applyMatrix4(f.cam.matrixWorldInverse); const z = -q.z; q.copy(tg); q.y += .9; q.project(f.cam); f.fo.u.uPl.value.set(q.x * .5 + .5, q.y * .5 + .5, z, this.mode?.name === 'battle' ? 0 : .13); f.fo.u.uRes.value.set(this.canvas.width, this.canvas.height); const U = f.postU(); this.post.render(f.scene, f.cam, { ...U, ...(this.mode?.post?.(U) || {}), time: this.time, flash: F.flash, flashC: F.fc, punch: F.punch, pc: this.pcx, sat: (U.sat ?? 1) + F.sat, fade: F.fade });
  }
  /** 太卡就自动降一档画质 */
  fps(dt) { if (this.nofps || setting.q === 0 || setting.qlock) return; this.fpsT += dt; this.fpsN++; if (this.fpsT > 5) { const v = this.fpsN / this.fpsT; this.fpsT = this.fpsN = 0; this.low = v < 34 ? (this.low || 0) + 1 : 0; if (this.low >= 2) { setting.q--; this.low = 0; saveSet(); this.resize(); this.ui.toast('为了流畅，画质已自动降低一档'); } } }
  tween(d, f, real) { return new Promise(ok => { if (d <= 0) { f?.(1); ok(); return; } this.tw.push({ t: 0, d, f, ok, real }); }); }
  after(d, real) { return this.tween(d, null, real); }
  // ———— 手感：震动四级、顿帧、慢动作、闪白、推近
  shake(lv = 1, t) { const A = [0, .055, .13, .3, .62][lv]; const F = this.fx; if (A * 1 >= F.amp * F.trauma) { F.amp = A; F.trauma = 1; F.td = 1 / (t || [0, .22, .32, .5, 1.1][lv]); } if (this.input.last === 'touch' && setting.shake) navigator.vibrate?.(lv * 18); const p = navigator.getGamepads?.()[0]; if (this.input.last === 'pad') p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 60 + lv * 70, strongMagnitude: lv / 4, weakMagnitude: .4 }).catch?.(() => { }); }
  stop(t) { this.freeze = Math.max(this.freeze, t); } slowmo(k, t) { this.slow = k; this.slowT = t; } flash(a = .6, c = '#ffffff', d = 5) { this.fx.flash = a; this.fx.fc = c; this.fx.fd = d; }
  punch(a = .5, x, y) { this.fx.punch = Math.min(1, a); if (x !== undefined) this.pcx.set(x / this.w, 1 - y / this.h); else this.pcx.set(.5, .5); }
  /** 整个窗口在桌面上抖（只有 Windows 版、窗口模式）；其他平台改成画面大震 */
  async winshake(t = 1.2, a = 14) { this.shake(4, t); const R = window.runtime; if (!setting.win || !setting.shake || !R?.WindowSetPosition) return; try { if (await R.WindowIsFullscreen?.() || await R.WindowIsMaximised?.()) return; const p = await R.WindowGetPosition(), t0 = performance.now(); while (performance.now() - t0 < t * 1000) { const k = 1 - (performance.now() - t0) / t / 1000, d = a * k; R.WindowSetPosition(Math.round(p.x + (Math.random() - .5) * 2 * d), Math.round(p.y + (Math.random() - .5) * 2 * d)); await new Promise(r => setTimeout(r, 16)); } R.WindowSetPosition(p.x, p.y); } catch { /* 外壳不支持就算了 */ } }
  // ———— 角色
  cast(id) { return CAST[id] || EXTRA[id]; }
  rig(id, o) { if (id === 'dragon' || id === 'brenna') return dragon(o); if (CAST[id]) return human({ ...CAST[id], ...o }); return monster(id, o); }
  actor(id, o = {}) { return new Actor(this.atlas, this.rig(id, o.rig), o); }
  /** 头像（带表情，缓存成画布） */
  portrait(id, ex = 'calm') { if (!CAST[id]) return null; const k = id + ex; if (!this.faces.has(k)) { const R = this.prig ||= new Map(); if (!R.has(id)) { if (R.size > 14) { const f = R.keys().next().value; R.get(f).dispose(); R.delete(f); } R.set(id, human(CAST[id])); } const rig = R.get(id); setFace(rig, ex); this.faces.set(k, portrait(this.atlas, rig, { pose: ({ shock: 'shock', laugh: 'cheer' })[ex] && 'idle' })); } const s = this.faces.get(k), c = mk(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); return c; }
  /** 怪物小图标 */
  icon(id) { if (CAST[id]) return this.portrait(id); if (!this.icons.has(id)) { const m = FOES[id]?.m || id, rig = this.rig(m), [w, h] = rig.cell, rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); rig.reset(); rig.anims.idle.f(rig, .4, {}); this.atlas.draw(rig, { x: 0, y: 0, w, h }, .7, { rt }); const b = new Uint8Array(w * h * 4); this.r.readRenderTargetPixels(rt, 0, 0, w, h, b); rt.dispose(); rig.dispose?.(); let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[(y * w + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, h - 1 - y); y1 = Math.max(y1, h - 1 - y); } const s = Math.max(8, Math.min(x1 - x0, y1 - y0) + 1), c = mk(s, s), g = c.getContext('2d'), d = g.createImageData(s, s), ox = (x0 + x1 - s) >> 1, oy = y0; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const X = x + ox, Y = h - 1 - (y + oy), k = (Y * w + X) * 4, q = (y * s + x) * 4; if (X >= 0 && X < w && Y >= 0 && b[k + 3] > 60) { d.data[q] = b[k]; d.data[q + 1] = b[k + 1]; d.data[q + 2] = b[k + 2]; d.data[q + 3] = 255; } } g.putImageData(d, 0, 0); this.icons.set(id, c); } const s = this.icons.get(id), c = mk(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); return c; }
  /** 世界坐标 → 屏幕像素 */
  project(x, y, z) { const v = this._p ||= new THREE.Vector3(); v.set(x, y, z).project(this.field.cam); return { x: (v.x * .5 + .5) * this.w, y: (-v.y * .5 + .5) * this.h, z: v.z }; }
  /** 屏幕点 → 地面坐标（高度 y 的平面） */
  unproject(sx, sy, y) { const c = this.field.cam, a = new THREE.Vector3(sx / this.w * 2 - 1, 1 - sy / this.h * 2, .5).unproject(c).sub(c.position).normalize(), t = (y - c.position.y) / a.y; return t > 0 ? { x: c.position.x + a.x * t, z: c.position.z + a.z * t } : null; }
  setField(f) { const o = this.field; this.field = f; this.fit(f); if (o && o !== f && !o.keep) o.dispose(); }
}
const EXTRA = { dragon: { name: '灰冠' }, brenna: { name: '布伦娜' }, voice: { name: '？？？' }, crowd: { name: '人群' } };
void canvasTex; void lerp;
