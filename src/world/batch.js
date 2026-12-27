// 静态几何合批：所有建筑、道具都往这里推面片，最后每种材质只画一次
import * as THREE from 'three';
import { tex, mat, glowMat } from '../gfx/tex.js';
const M = () => new THREE.Matrix4(), V = new THREE.Vector3(), Nn = new THREE.Vector3(), COL = new THREE.Color(), cc = new Map();
const lin = c => { if (Array.isArray(c)) return c; if (!cc.has(c)) { COL.set(c); cc.set(c, [COL.r, COL.g, COL.b]); } return cc.get(c); };
const PX = 32; // 贴图每单位像素
export class Batch {
  constructor() { this.g = new Map(); this.stack = [M()]; this.nm = new THREE.Matrix3(); this.setN(); }
  get m() { return this.stack[this.stack.length - 1]; } setN() { this.nm.getNormalMatrix(this.m); }
  /** 在局部坐标系里画：at(x,y,z,转角, () => {...}) */
  at(x, y, z, ry, f, s = 1, rx = 0, rz = 0) { const q = M().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)); this.stack.push(M().multiplyMatrices(this.m, q)); this.setN(); f(); this.stack.pop(); this.setN(); }
  world(x, y, z) { return V.set(x, y, z).applyMatrix4(this.m).toArray(); }
  buf(k) { let b = this.g.get(k); if (!b) { b = { p: [], n: [], u: [], c: [] }; this.g.set(k, b); } return b; }
  tri(k, a, b, c, ua, ub, uc, ca, cb = ca, c3 = ca, n) {
    const B = this.buf(k); if (!n) { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2]; n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; }
    Nn.set(...n).applyMatrix3(this.nm).normalize(); for (const [p, u, q] of [[a, ua, ca], [b, ub, cb], [c, uc, c3]]) { V.set(...p).applyMatrix4(this.m); B.p.push(V.x, V.y, V.z); B.n.push(Nn.x, Nn.y, Nn.z); B.u.push(...u); B.c.push(...q); }
  }
  /** 四边形 a(左下) b(右下) c(右上) d(左上)，w,h 为贴图尺度（世界单位） */
  quad(k, a, b, c, d, w, h, col = '#ffffff', o = {}) {
    const base = k.split('|')[0], im = base === 'glow' ? { width: 32, height: 32 } : base === 'lip' ? { width: 32, height: 8 } : tex(base).image, su = PX / im.width, sv = PX / im.height, u0 = (o.u || 0) * su, v0 = (o.v || 0) * sv, u1 = u0 + w * su, v1 = v0 + h * sv, C1 = lin(col), lo = o.lo ?? 1, C0 = lo === 1 ? C1 : C1.map(x => x * lo);
    this.tri(k, a, b, c, [u0, v0], [u1, v0], [u1, v1], C0, C0, C1, o.n); this.tri(k, a, c, d, [u0, v0], [u1, v1], [u0, v1], C0, C1, C1, o.n);
  }
  /** 方块：中心 x,z，底 y */
  box(k, x, y, z, w, h, d, col, o = {}) {
    const X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2, Y1 = y + h, t = o.top || k, lo = o.lo ?? (h > .6 ? .72 : .86), q = { lo, u: X0, v: y }, tc = o.topC || col;
    this.quad(k, [X0, y, Z1], [X1, y, Z1], [X1, Y1, Z1], [X0, Y1, Z1], w, h, col, q); if (!o.front) { this.quad(k, [X1, y, Z1], [X1, y, Z0], [X1, Y1, Z0], [X1, Y1, Z1], d, h, col, { lo, u: Z0, v: y }); this.quad(k, [X0, y, Z0], [X0, y, Z1], [X0, Y1, Z1], [X0, Y1, Z0], d, h, col, { lo, u: Z0, v: y }); if (!o.noback) this.quad(k, [X1, y, Z0], [X0, y, Z0], [X0, Y1, Z0], [X1, Y1, Z0], w, h, col, q); }
    if (!o.notop) this.quad(t, [X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0], w, d, tc, { u: X0, v: Z0 }); if (o.bot) this.quad(k, [X0, y, Z0], [X1, y, Z0], [X1, y, Z1], [X0, y, Z1], w, d, col);
  }
  cyl(k, x, y, z, r0, r1, h, n = 10, col = '#ffffff', o = {}) {
    const C = lin(col), lo = o.lo ?? .75, C0 = C.map(v => v * lo), im = k.startsWith('glow') ? { width: 32, height: 32 } : tex(k.split('|')[0]).image, su = PX / im.width, sv = PX / im.height, L = 2 * Math.PI * Math.max(r0, r1), a0 = o.a0 || 0, arc = o.arc || Math.PI * 2, sl = (r0 - r1) / h, hh = Math.hypot(h, r0 - r1);
    for (let i = 0; i < n; i++) { const a = a0 + i / n * arc, b = a0 + (i + 1) / n * arc, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), p = [x + sa * r0, y, z + ca * r0], q = [x + sb * r0, y, z + cb * r0], r = [x + sb * r1, y + h, z + cb * r1], s = [x + sa * r1, y + h, z + ca * r1], u0 = i / n * L * su, u1 = (i + 1) / n * L * su, v1 = hh * sv, m = [(sa + sb) / 2, sl, (ca + cb) / 2]; this.tri(k, p, q, r, [u0, 0], [u1, 0], [u1, v1], C0, C0, C, m); if (r1 > .001) this.tri(k, p, r, s, [u0, 0], [u1, v1], [u0, v1], C0, C, C, m); if (r1 > .001 && !o.open) this.tri(o.top || k, [x, y + h, z], s, r, [.5, .5], [.5 + sa * r1 * su, .5 + ca * r1 * sv], [.5 + sb * r1 * su, .5 + cb * r1 * sv], C, C, C, [0, 1, 0]); }
  }
  /** 双坡屋顶。脊沿 x 方向；w 沿脊，d 跨度，h 高，ov 出檐 */
  gable(k, wall, x, y, z, w, d, h, ov = .3, col = '#ffffff', wc = '#ffffff', th = .14) {
    const X0 = x - w / 2 - ov, X1 = x + w / 2 + ov, r = h / (d / 2), Z = d / 2 + ov, y0 = y - ov * r, L = Math.hypot(Z, h + ov * r), Y = y + h;
    this.quad(k, [X0, y0, z + Z], [X1, y0, z + Z], [X1, Y, z], [X0, Y, z], X1 - X0, L, col, { lo: .86 }); this.quad(k, [X1, y0, z - Z], [X0, y0, z - Z], [X0, Y, z], [X1, Y, z], X1 - X0, L, col, { lo: .86 });
    const t = 'timber', tc = '#d8c8b8'; for (const [xx, s] of [[X1, 1], [X0, -1]]) { const a = [xx, y0, z + Z], b = [xx, y0 - th, z + Z], c = [xx, Y - th, z], e = [xx, Y, z], a2 = [xx, y0, z - Z], b2 = [xx, y0 - th, z - Z]; s > 0 ? (this.quad(t, b, c, e, a, L, th, tc), this.quad(t, c, b2, a2, e, L, th, tc)) : (this.quad(t, c, b, a, e, L, th, tc), this.quad(t, b2, c, e, a2, L, th, tc)); }
    this.quad(t, [X0, y0 - th, z + Z], [X1, y0 - th, z + Z], [X1, y0, z + Z], [X0, y0, z + Z], X1 - X0, th, tc); this.quad(k, [X1, y0 - th, z + Z], [X0, y0 - th, z + Z], [X0, Y - th, z], [X1, Y - th, z], X1 - X0, L, '#5a4a4a');
    if (wall) for (const s of [1, -1]) { const xx = x + s * w / 2, im = tex(wall).image, u = PX / im.width, v = PX / im.height, A = [xx, y, z + s * d / 2], B = [xx, y, z - s * d / 2], C = [xx, Y - .02, z], q = lin(wc); this.tri(wall, A, B, C, [0, 0], [d * u, 0], [d / 2 * u, h * v], q); }
  }
  /** 四坡攒尖顶 */
  hip(k, x, y, z, w, d, h, ov = .25, col = '#ffffff') { const X = w / 2 + ov, Z = d / 2 + ov, T = [x, y + h, z], P = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], q = lin(col), q0 = q.map(v => v * .8), im = tex(k).image, u = PX / im.width, v = PX / im.height; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], w2 = Math.hypot(a[0] - b[0], a[2] - b[2]); this.tri(k, a, b, T, [0, 0], [w2 * u, 0], [w2 / 2 * u, Math.hypot(h, X) * v], q0, q0, q); } }
  /** 岩石：扰动的多面体 */
  rock(k, x, y, z, rx, ry, rz, seed = 1, col = '#ffffff', d = 1) { const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, im = k === 'glow' ? { width: 32 } : tex(k).image, u = PX / im.width, C = lin(col), pts = []; const H = (a, b, c) => { const s = Math.sin(a * 12.9 + b * 78.2 + c * 37.7 + seed * 11.3) * 43758.5; return s - Math.floor(s); }; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), q = .78 + H(Math.round(a * 50), Math.round(b * 50), Math.round(c * 50)) * .44; pts.push([x + a * rx * q, y + Math.max(-.3, b) * ry * q, z + c * rz * q]); } for (let i = 0; i < pts.length; i += 3) { const [a, b, c] = [pts[i], pts[i + 1], pts[i + 2]], f = v => { const t = .7 + .3 * Math.min(1, Math.max(0, (v[1] - y) / ry)); return C.map(m => m * t); }; const flat = Math.abs(p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 > .6, U = v => flat ? [v[0] * u, v[2] * u] : [(v[0] + v[2]) * u, v[1] * u]; this.tri(k, a, b, c, U(a), U(b), U(c), f(a), f(b), f(c)); } g.dispose(); }
  /** 斜杆：两点之间的方木 */
  beam(k, a, b, t, col) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.stack.push(M().multiplyMatrices(this.m, M().compose(new THREE.Vector3(...a), q, new THREE.Vector3(1, 1, 1)))); this.setN(); this.box(k, 0, 0, 0, t, L, t, col, { lo: 1, bot: 1 }); this.stack.pop(); this.setN(); }
  glow(x, y, z, w, h, d, col, k = 1.6) { const c = lin(col).map(v => v * k); this.box('glow', x, y, z, w, h, d, c, { lo: 1 }); }
  /** 发光面片（窗户），朝 +z */
  pane(x, y, z, w, h, col, k = 1.6) { const c = lin(col).map(v => v * k); this.quad('glow', [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], w, h, c); }
  build(hook) { const out = new THREE.Group(); for (const [k, b] of this.g) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); const [n, two] = k.split('|'), m = new THREE.Mesh(g, n === 'glow' ? glowMat() : hook ? hook(n, !!two) : mat(n, { two: !!two })); m.castShadow = n !== 'glow'; m.receiveShadow = n !== 'glow'; m.name = k; out.add(m); } this.g.clear(); return out; }
}
