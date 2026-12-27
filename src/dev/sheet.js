// 开发用：把模型和动作排成一张图
import * as THREE from 'three';
import { Atlas, portrait } from '../gfx/rig.js'; import { human, setFace } from '../gfx/human.js'; import { CAST } from '../data/cast.js'; import * as MON from '../gfx/monsters.js';
import { mk } from '../util.js';
const r = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), preserveDrawingBuffer: true }); r.setSize(8, 8); const A = new Atlas(r);
const grab = (rig, yaw, t, anim, S = 3) => { const [w, h] = rig.cell, rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); rig.reset(); const a = rig.anims[anim] || rig.anims.idle; a.f(rig, t, {}); A.draw(rig, { x: 0, y: 0, w, h }, yaw, { rt }); const b = new Uint8Array(w * h * 4); r.readRenderTargetPixels(rt, 0, 0, w, h, b); rt.dispose(); const c = mk(w, h), x = c.getContext('2d'), d = x.createImageData(w, h); for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = ((h - 1 - y) * w + i) * 4, k = (y * w + i) * 4; const al = b[s + 3]; if (al > 60) { d.data[k] = b[s]; d.data[k + 1] = b[s + 1]; d.data[k + 2] = b[s + 2]; d.data[k + 3] = 255; } } x.putImageData(d, 0, 0); const o = mk(w * S, h * S), q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, w * S, h * S); return o; };
document.body.style.cssText = 'margin:0;background:#5a6a5a;color:#fff;font:12px sans-serif'; document.getElementById('gl').style.display = 'none';
const cellDiv = (c, t) => { const d = document.createElement('div'); d.style.cssText = 'display:inline-block;text-align:center;margin:-6px -20px'; d.append(c); const s = document.createElement('div'); s.textContent = t; d.append(s); document.body.append(d); };
window.sheet = {
  cast(list, anims = ['idle'], yaws = [0], S = 3) { document.querySelectorAll('div').forEach(d => d.remove()); for (const id of list) { const rig = human(CAST[id]); for (const a of anims) for (const y of yaws) cellDiv(grab(rig, y, rig.anims[a]?.hit ?? .35, a, S), id + ' ' + a); } },
  strip(id, anim, n = 8, yaw = -Math.PI / 2 + .5, S = 2) { const rig = CAST[id] ? human(CAST[id]) : MON.monster(id), a = rig.anims[anim]; for (let i = 0; i < n; i++) cellDiv(grab(rig, yaw, (a.dur || 1) * i / (n - 1), anim, S), anim + i); },
  face(id, exprs) { const rig = human(CAST[id]); for (const e of exprs) { setFace(rig, e); cellDiv(portrait(A, rig), id + ' ' + e); } },
  mon(list, anims = ['idle'], yaws = [.6], S = 3) { for (const id of list) { const rig = MON.monster(id); for (const a of anims) for (const y of yaws) cellDiv(grab(rig, y, rig.anims[a]?.hit ?? .35, a, S), id + ' ' + a); } },
  clear() { document.querySelectorAll('div').forEach(d => d.remove()); },
};
