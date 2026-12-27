// 地图生成器（纯数据，不碰画面）：高度、地表、坡道、道具、人物、出口。测试直接拿它做可达性检查
import { rng, fbm, strSeed, clamp } from '../util.js'; import { foot } from './foot.js';
export const N = 1, SO = 2, W = 3, E = 4; // 坡道朝哪边升高
export class MapB {
  constructor(id, o) { Object.assign(this, { cliff: 'cliff', ground: 'grass', water: null, env: 'day', h0: 0 }, o); this.id = id; const n = this.w * this.d; this.H = new Float32Array(n).fill(this.h0); this.T = new Array(n).fill(this.ground); this.R = new Uint8Array(n); this.LO = new Float32Array(n); this.HI = new Float32Array(n); this.B = new Uint8Array(n); this.K = new Float32Array(n).fill(NaN); this.face = []; this.props = []; this.trees = []; this.flora = []; this.npcs = []; this.chests = []; this.exits = []; this.spawns = {}; this.foes = []; this.trigs = []; this.ways = []; this.cams = []; this.looks = []; this.lights = []; this.shafts = []; this.r = rng(strSeed(id)); if (this.inside) { this.T.fill('void'); this.B.fill(1); } }
  i(x, z) { return z * this.w + x; } ok(x, z) { return x >= 0 && z >= 0 && x < this.w && z < this.d; }
  each(x, z, w, d, f) { for (let j = Math.floor(z); j < z + d; j++) for (let i = Math.floor(x); i < x + w; i++) if (this.ok(i, j)) f(this.i(i, j), i, j); return this; }
  fill(t, x, z, w, d) { return this.each(x, z, w, d, k => { this.T[k] = t; }); }
  /** 边缘不规则的一块 */
  blob(t, x, z, rx, rz = rx, rough = .35, h) { const s = this.r() * 99; return this.each(x - rx - 1, z - rz - 1, rx * 2 + 3, rz * 2 + 3, (k, i, j) => { const d = Math.hypot((i + .5 - x) / rx, (j + .5 - z) / rz); if (d < 1 - rough + fbm(i * .35 + s, j * .35, 3) * rough * 2 * .8) { if (t) this.T[k] = t; if (h !== undefined) this.H[k] = h; } }); }
  /** 沿折线刷：小路、河流 */
  path(t, pts, w = 2, h, rough = .25) { const s = this.r() * 99; this.each(0, 0, this.w, this.d, (k, i, j) => { let m = 1e9; const x = i + .5, z = j + .5; for (let q = 0; q < pts.length - 1; q++) { const [ax, az] = pts[q], [bx, bz] = pts[q + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, u = clamp(((x - ax) * dx + (z - az) * dz) / L); m = Math.min(m, Math.hypot(x - ax - dx * u, z - az - dz * u)); } if (m < w / 2 + (fbm(i * .3 + s, j * .3, 5) - .5) * rough * w) { if (t) this.T[k] = t; if (h !== undefined) this.H[k] = h; } }); return this; }
  lift(h, x, z, w, d, t) { return this.each(x, z, w, d, k => { this.H[k] = h; if (t) this.T[k] = t; }); }
  block(x, z, w = 1, d = 1, v = 1) { return this.each(x, z, w, d, k => { this.B[k] = v; }); }
  open(x, z, w = 1, d = 1) { return this.block(x, z, w, d, 0); }
  /** 坡道/台阶：dir 朝哪边升高，从 lo 到 hi */
  ramp(x, z, w, d, dir, lo, hi, t = 'stair') { const L = dir <= 2 ? d : w; return this.each(x, z, w, d, (k, i, j) => { const q = dir === N ? z + d - 1 - j : dir === SO ? j - z : dir === W ? x + w - 1 - i : i - x; this.R[k] = dir; this.LO[k] = lo + (hi - lo) * q / L; this.HI[k] = lo + (hi - lo) * (q + 1) / L; this.H[k] = (this.LO[k] + this.HI[k]) / 2; this.T[k] = t === 'stair' && dir > 2 ? 'stairX' : t; this.B[k] = 0; }); }
  /** 水：地面压低、不能走 */
  sea(x, z, w, d) { return this.each(x, z, w, d, k => { this.wet(k); }); } wet(k) { this.T[k] = this.bed || 'mud'; this.H[k] = this.water - .9; this.B[k] = 1; }
  river(pts, w, rough = .3) { const M = this.T.slice(); this.path('__w', pts, w, undefined, rough); for (let k = 0; k < M.length; k++) if (this.T[k] === '__w') this.wet(k); return this; }
  lake(x, z, rx, rz, rough) { this.blob('__w', x, z, rx, rz, rough); for (let k = 0; k < this.T.length; k++) if (this.T[k] === '__w') this.wet(k); return this; }
  /** 桥面：可走高度覆盖 */
  bridge(x, z, w, d, h, o = {}) { this.each(x, z, w, d, k => { this.K[k] = h; this.B[k] = 0; }); this.props.push({ k: o.dir === 'x' ? 'bridgeX' : 'bridge', x: x + w / 2, z: z + d / 2, y: h, w, d, ...o }); return this; }
  dockAt(x, z, w, d, h) { return this.bridge(x, z, w, d, h); }
  room(x, z, w, d, t = 'dungeon', h = 0) { return this.each(x, z, w, d, k => { this.T[k] = t; this.H[k] = h; this.B[k] = 0; }); }
  void(x, z, w, d) { return this.each(x, z, w, d, k => { this.T[k] = 'void'; this.B[k] = 1; }); }
  /** 摆一件东西。x,z 是占地左上角的格子；free=1 时 x,z 直接当中心坐标、不挡路 */
  put(k, x, z, o = {}) { const f = o.free ? null : foot(k, o); if (f) { const [w, d] = o.turn ? [f[1], f[0]] : f; if (!o.pass) this.block(x, z, w, d); const cx = x + w / 2, cz = z + d / 2; this.props.push({ ...o, mk: o.k, k, x: cx, z: cz, y: o.y ?? this.H[this.i(clamp(Math.floor(cx), 0, this.w - 1), clamp(Math.floor(cz), 0, this.d - 1))] }); } else this.props.push({ ...o, mk: o.k, k, x, z, y: o.y ?? this.hAt(x, z) }); return this; }
  many(k, list, o = {}) { for (const [x, z, q] of list) this.put(k, x, z, { ...o, ...q }); return this; }
  tree(kind, x, z, s = 1) { const k = this.i(Math.floor(x), Math.floor(z)); this.trees.push([kind, x, z, s, this.H[k]]); this.B[k] = 1; return this; }
  /** 撒树：只落在指定地表、没东西的平地上 */
  woods(kinds, dens, { on, x = 0, z = 0, w = this.w, d = this.d, gap = 1, s = 1, keep = [], mask } = {}) { const r = this.r; return this.each(x, z, w, d, (k, i, j) => { if (this.B[k] || this.R[k] || !isNaN(this.K[k]) || on && !on.includes(this.T[k]) || r() > dens || mask && !mask(i, j)) return; if (keep.some(([a, b, c, e]) => i >= a && j >= b && i < a + c && j < b + e)) return; for (let q = -gap; q <= gap; q++) for (let p = -gap; p <= gap; p++) if (this.ok(i + p, j + q) && this.treeAt?.has(this.i(i + p, j + q))) return; (this.treeAt ||= new Set()).add(k); this.tree(kinds[r() * kinds.length | 0], i + .3 + r() * .4, j + .3 + r() * .4, s * (.8 + r() * .5)); }); }
  /** 撒花草，不挡路 */
  grass(kind, dens, { on = ['grass', 'lush', 'dry', 'marsh', 'dark', 'alpine', 'autumn'], x = 0, z = 0, w = this.w, d = this.d, s = 1, clump = 0 } = {}) { const r = this.r, q = r() * 50; return this.each(x, z, w, d, (k, i, j) => { if (this.R[k] || !isNaN(this.K[k]) || !on.includes(this.T[k]) || this.B[k] === 2) return; let n = dens; if (clump) n *= Math.max(0, fbm(i * .22 + q, j * .22, 7) - .45) * 5; while (n > 0) { if (r() < n) this.flora.push([kind, i + r(), this.H[k], j + r(), s * (.75 + r() * .5)]); n--; } }); }
  spawn(name, x, z, dir = 's') { this.spawns[name] = [x + .5, z + .5, dir]; return this; }
  exit(to, at, x, z, w, d, o = {}) { this.exits.push({ to, at, x, z, w, d, ...o }); this.open(x, z, w, d); return this; }
  npc(id, cast, x, z, o = {}) { this.npcs.push({ id, cast, x: x + .5, z: z + .5, dir: 's', ...o }); return this; }
  chest(id, x, z, item, o = {}) { this.chests.push({ id: this.id + ':' + id, x: x + .5, z: z + .5, item, ...o }); this.block(x, z); return this; }
  way(name, x, z) { this.put('waystone', x, z); this.ways.push({ id: this.id, name, x: x + 1, z: z + 1 }); return this; }
  look(x, z, text, o = {}) { this.looks.push({ x: x + .5, z: z + .5, text, r: 1.6, ...o }); return this; }
  foe(g, x, z, o = {}) { this.foes.push({ g, x: x + .5, z: z + .5, r: 4, ...o }); return this; }
  trig(id, x, z, w, d, o = {}) { this.trigs.push({ id, x, z, w, d, ...o }); return this; }
  cam(x, z, w, d, o) { this.cams.push({ x, z, w, d, ...o }); return this; }
  light(x, y, z, c = '#ffb060', i = 10, r = 8) { this.lights.push([x, y, z, c, i, r]); return this; }
  corners(i, j) { const k = this.i(i, j), h = this.H[k], R = this.R[k]; if (!R) return [h, h, h, h]; const l = this.LO[k], u = this.HI[k]; return R === N ? [u, u, l, l] : R === SO ? [l, l, u, u] : R === W ? [u, l, l, u] : [l, u, u, l]; } // 顺序：西北 东北 东南 西南
  hAt(x, z) { if (this.smooth) return this.smooth(x, z); const i = clamp(Math.floor(x), 0, this.w - 1), j = clamp(Math.floor(z), 0, this.d - 1), k = this.i(i, j); if (!isNaN(this.K[k])) return this.K[k]; if (!this.R[k]) return this.H[k]; const c = this.corners(i, j), u = clamp(x - i), v = clamp(z - j); return (c[0] * (1 - u) + c[1] * u) * (1 - v) + (c[3] * (1 - u) + c[2] * u) * v; }
  blocked(x, z) { const i = Math.floor(x), j = Math.floor(z); if (!this.ok(i, j) || this.B[this.i(i, j)] > 0) return true; if (this.gates) for (const g of this.gates) if (!g.open && i >= g.x && i < g.x + g.w && j >= g.z && j < g.z + g.d) return true; return false; }
  /** 从 (x,z) 走到 (nx,nz) 行不行（带身体半径） */
  can(x, z, nx, nz, r = .27) { const h = this.hAt(x, z); for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { if (this.blocked(nx + a, nz + b)) return false; if (!this.smooth && Math.abs(this.hAt(nx + a, nz + b) - h) > .5) return false; } return true; }
}
/** 从起点能走到的所有格子 */
export function reach(m, sx, sz) { const seen = new Uint8Array(m.w * m.d), q = [[Math.floor(sx), Math.floor(sz)]]; if (m.blocked(sx, sz)) return seen; seen[m.i(...q[0])] = 1; while (q.length) { const [x, z] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (!m.ok(X, Z) || seen[m.i(X, Z)]) continue; let ok = true, cx = x + .5, cz = z + .5; for (let s = 1; s <= 8 && ok; s++) { const nx = x + .5 + a * s / 8, nz = z + .5 + b * s / 8; if (!m.can(cx, cz, nx, nz)) ok = false; cx = nx; cz = nz; } if (ok) { seen[m.i(X, Z)] = 1; q.push([X, Z]); } } } return seen; }

/** 开路：从第一个出生点出发，目标被树挡住时，沿挡得最少的一条路把树移走 */
export function carve(m) {
  const key = (x, z) => m.i(Math.floor(x), Math.floor(z)), at = new Map(); m.trees.forEach(t => { const k = key(t[1], t[2]); at.has(k) ? at.get(k).push(t) : at.set(k, [t]); }); const n = m.w * m.d, S = Object.values(m.spawns)[0]; if (!S) return m;
  const gone = new Set(), clear = k => { for (const t of at.get(k) || []) gone.add(t); at.delete(k); m.B[k] = 0; }; for (const s of Object.values(m.spawns)) if (at.has(key(s[0], s[1]))) clear(key(s[0], s[1])); for (const g of m.gates || []) g.open = true;
  const dist = new Float64Array(n).fill(1e9), from = new Int32Array(n).fill(-1), s0 = key(S[0], S[1]), B = [[s0]]; dist[s0] = 0;
  const free = k => !m.B[k] || at.has(k), hh = (x, z) => m.hAt(x, z);
  for (let c = 0; c < B.length; c++) { const q = B[c] || []; for (let a = 0; a < q.length; a++) { const k = q[a]; if (dist[k] < c) continue; const x = k % m.w, z = k / m.w | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (!m.ok(X, Z)) continue; const j = m.i(X, Z); if (!free(j) || Math.abs(hh(x + .5 + dx * .49, z + .5 + dz * .49) - hh(x + .5 + dx * .51, z + .5 + dz * .51)) > .5) continue; const d = c + (at.has(j) ? 1 : 0); if (d < dist[j]) { dist[j] = d; from[j] = k; (B[d] ||= []).push(j); } } } }
  const go = (x, z, r, w = 0, h = 0) => { let b = -1; const see = k => { if (dist[k] < 1e9 && (b < 0 || dist[k] < dist[b])) b = k; }; if (w) m.each(x, z, w, h, see); else m.each(Math.floor(x - r), Math.floor(z - r), 2 * r + 1, 2 * r + 1, (k, i, j) => { if (Math.hypot(i + .5 - x, j + .5 - z) <= r) see(k); }); for (let k = b, q = 0; k >= 0 && q < 9999; k = from[k], q++) if (at.has(k)) clear(k); };
  for (const s of Object.values(m.spawns)) go(s[0], s[1], .5); for (const e of m.exits) go(e.x, e.z, 0, e.w, e.d); for (const c of m.chests) go(c.x, c.z, 1.2); for (const w of m.ways) go(w.x, w.z, 1.8); for (const l of m.looks) go(l.x, l.z, 1.4); for (const f of m.foes) { m.each(f.x - 1, f.z - 1, 2, 2, k => { if (at.has(k)) clear(k); }); go(f.x, f.z, .5); } for (const t of m.trigs) go(t.x + t.w / 2, t.z + t.d / 2, 1.6);
  for (const g of m.gates || []) g.open = false; if (gone.size) m.trees = m.trees.filter(t => !gone.has(t)); return m;
}
