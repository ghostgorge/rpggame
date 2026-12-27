// 战斗规则（纯逻辑，不碰画面）。每一步用生成器吐出事件，画面层照着演，模拟器照着算。
import { SK, HERO, LEARN, base, STN } from '../data/skills.js'; import { ITEMS } from '../data/items.js'; import { FOES, foeBase, foeExp, foeGold } from '../data/foes.js'; import { clamp } from '../util.js';
export const BPMAX = 5, BOOST = 3;
export const known = h => [...LEARN[h.id].filter(([lv]) => h.lv >= lv).map(q => q[1]), ...(h.sk || [])];
/** 角色面板属性（含装备） */
export function stats(h) { const H = HERO[h.id], b = base(h.lv), g = [h.w, h.a, h.c, h.c2].map(k => ITEMS[k]).filter(Boolean), s = k => g.reduce((n, i) => n + (i[k] || 0), 0); return { hp: Math.round(b.hp * H.hp + s('hp')), sp: Math.round(b.sp * H.sp + s('sp')), atk: Math.round(b.atk * H.atk + s('atk')), def: Math.round(b.def * H.def + s('def')), spd: H.spd + Math.floor(h.lv / 2) + s('spd'), crit: .06 + s('crit'), taunt: s('taunt'), nosilence: s('nosilence'), noburn: s('noburn'), bpstart: s('bpstart'), time: s('time'), exp: s('exp') }; }
const hero = (h, i) => { const s = stats(h), H = HERO[h.id]; return { side: 'h', id: h.id, n: H.n, lv: h.lv, i, hp: Math.min(h.hp ?? s.hp, s.hp), mhp: s.hp, sp: Math.min(h.sp ?? s.sp, s.sp), msp: s.sp, atk: s.atk, def: s.def, spd: s.spd, crit: s.crit, s, t: H.t, an: H.an, st: {}, bp: 1 + (s.bpstart || 0), shield: 0, skills: known(h) }; };
let uid = 1;
export const foe = (id, lv, i = 0) => { const F = FOES[id]; if (!F) throw new Error('没有怪物 ' + id); const b = foeBase(lv), hp = Math.round(b.hp * F.hp); return { side: 'f', id, n: F.n, lv, i, uid: uid++, F, boss: F.boss, hp, mhp: hp, atk: b.atk * F.atk, def: b.def * (F.def || (F.boss ? 1.15 : 1)), spd: F.spd, sh: F.sh, msh: F.sh, weak: [...F.weak], mv: F.mv, st: {}, bp: 0, broken: 0, shield: 0, crit: .04, ph: 0, last: null, seen: new Set() }; };

export class Battle {
  constructor({ party, bench = [], foes, lv = 1, bag = {}, rnd = Math.random, seen = {}, boss, noflee, talk, easy = 1, first }) {
    this.H = party.map(hero); this.bench = bench.map(hero); this.lv = lv; this.rnd = rnd; this.bag = bag; this.seen = seen; this.F = foes.map((id, i) => this.see(foe(id, lv, i))); const nm = {}; for (const f of this.F) if (this.F.filter(q => q.id === f.id).length > 1) f.n += ' ' + 'ABCDE'[nm[f.id] = (nm[f.id] ?? -1) + 1];
    this.boss = boss ?? this.F.some(f => f.boss); this.noflee = noflee ?? this.boss; this.talk = talk; this.easy = easy; this.round = 0; this.q = []; this.over = null; this.exp = 0; this.gold = 0; this.log = { breaks: 0, max: 0, timed: 0 }; if (first === 'h') this.H.forEach(h => { h.bp++; }); this.first = first;
  }
  see(f) { const s = this.seen[f.id] ||= []; f.seen = s; return f; }
  get heroes() { return this.H.filter(u => u.hp > 0); } get foes() { return this.F.filter(u => u.hp > 0); }
  side(u) { return u.side === 'h' ? this.heroes : this.foes; } other(u) { return u.side === 'h' ? this.foes : this.heroes; }
  pick(a) { return a[this.rnd() * a.length | 0]; }
  speed(u) { return u.spd * (u.st.spdup ? 1.4 : 1) * (u.st.spddn ? .65 : 1); }
  /** 新的一回合：排顺序、定意图 */
  *begin() {
    this.round++; const E = [];
    for (const f of this.foes) { if (f.broken && --f.broken === 0) { if (f.boss) f.msh = Math.min(f.F.sh + 4, f.msh + 1); f.sh = f.msh; E.push({ e: 'recover', t: f }); } }
    for (const h of this.heroes) { if (this.round > 1 && !h.spent) h.bp = Math.min(BPMAX, h.bp + 1); h.spent = 0; h.swapped = 0; h.gotbp = 0; }
    const L = []; for (const u of [...this.heroes, ...this.foes]) { const n = u.side === 'f' ? u.F.acts || 1 : 1; for (let i = 0; i < n; i++) L.push({ u, v: this.speed(u) * (.9 + this.rnd() * .2) * (i ? .55 : 1) + (u.gd ? 999 : 0) + (this.round === 1 && this.first === u.side ? 500 : 0) }); }
    L.sort((a, b) => b.v - a.v); this.q = L.map(q => ({ u: q.u })); for (const u of this.heroes) u.gd = 0;
    for (const q of this.q) if (q.u.side === 'f') q.in = this.plan(q.u);
    yield { e: 'round', n: this.round }; for (const e of E) yield e;
  }
  /** 敌人决定这一回合做什么 */
  plan(f) {
    if (f.broken) return null; if (f.charge) return { mv: f.charge, go: 1, t: this.aim(f, f.charge) };
    const A = this.foes, hurt = A.some(a => a.hp < a.mhp * .7); let L = f.mv.filter(m => !(m.heal && !hurt) && !(m.sum && A.length > 2) && !(m.big && (f.cd || this.round === 1)) && !(m.tgt === 'self' && !m.sum && f.last === m)); if (L.length > 1) L = L.filter(m => m !== f.last || m.w > 3); if (!L.length) L = f.mv; let r = this.rnd() * L.reduce((s, m) => s + m.w, 0), mv = L[0]; for (const m of L) { r -= m.w; if (r <= 0) { mv = m; break; } } f.last = mv; if (f.cd) f.cd--; if (mv.big) f.cd = 3; return { mv, t: this.aim(f, mv) };
  }
  aim(f, m) { if (m.tgt === 'one') { const T = this.heroes; if (!T.length) return null; const ta = T.filter(h => h.st.taunt); if (ta.length) return ta[0]; const w = T.map(h => 1 + (h.s.taunt ? 1 : 0) + (h.id === 'garrett' ? .3 : 0)); let r = this.rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < T.length; i++) { r -= w[i]; if (r <= 0) return T[i]; } return T[0]; } if (m.tgt === 'ally') return [...this.foes].sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; return null; }
  /** 轮到谁。返回单位，或 null（这一回合结束） */
  next() { while (this.q.length) { const q = this.q.shift(); if (q.u.hp > 0) { this.cur = q; return q.u; } } return null; }
  *endRound() {
    for (const u of [...this.heroes, ...this.foes]) {
      if (u.st.burn && !u.s?.noburn) yield* this.tick(u, Math.round(u.side === 'h' ? u.mhp * .05 : (u.burnp || 10)), 'burn'); if (u.hp > 0 && u.st.poison) yield* this.tick(u, Math.round(u.mhp * (u.boss ? .015 : .055)), 'poison'); if (this.over) return;
      if (u.hp > 0 && u.st.regen) yield this.heal(u, Math.round(u.mhp * .1)); if (u.hp > 0 && u.F?.regen && !u.broken && !u.st.burn && !u.st.spddn) yield { ...this.heal(u, Math.round(u.mhp * u.F.regen)), grow: 1 };
      for (const k of Object.keys(u.st)) if (--u.st[k] <= 0) { delete u.st[k]; yield { e: 'st', t: u, k, off: 1 }; }
    }
  }
  *tick(u, d, k) { u.hp = Math.max(u.F?.floor ? 1 : 0, u.hp - d); yield { e: 'tick', t: u, d, k }; if (u.hp <= 0) yield* this.fall(u); }
  heal(u, d) { const v = Math.min(u.mhp - u.hp, Math.round(d)); u.hp += v; return { e: 'heal', t: u, d: Math.round(d) }; }
  *status(u, st, src, add = 0) { for (const [k, n] of Object.entries(st)) { if (u.hp <= 0) return; if (k === 'burn' && u.s?.noburn || k === 'silence' && u.s?.nosilence) continue; if (u.boss && (k === 'sleep' || k === 'silence')) continue; if (k === 'atkup') delete u.st.atkdn; if (k === 'atkdn') { if (u.st.atkup) { delete u.st.atkup; yield { e: 'st', t: u, k: 'atkup', off: 1 }; continue; } } if (k === 'defup') delete u.st.defdn; if (k === 'defdn') delete u.st.defup; if (k === 'burn' && src) u.burnp = Math.round(src.atk * .42); u.st[k] = Math.max(u.st[k] || 0, n + (n > 50 ? 0 : add)); yield { e: 'st', t: u, k }; } }
  dmg(u, t, p, o = {}) { const A = u.atk * (u.st.atkup ? 1.3 : 1) * (u.st.atkdn ? .75 : 1); let d = Math.max(1, A * p - t.def * .5 * clamp(p, .45, 1)); d *= (t.st.defup ? .75 : 1) * (t.st.defdn ? 1.3 : 1) * (t.st.guard ? .6 : 1) * (t.gd ? .5 : 1) * (.95 + this.rnd() * .1); if (t.side === 'h') d *= this.easy; if (o.crit) d *= 1.5; if (o.weak) d *= 1.25; if (t.broken) d *= 1.7 * (o.vs || 1); else if (t.side === 'f' && t.sh > 0) d *= .8; return Math.max(1, Math.round(d)); }
  /** 一下命中 */
  *hit(u, t, p, type, o = {}) {
    if (t.hp <= 0) return; const weak = t.side === 'f' && t.weak.includes(type), crit = this.rnd() < u.crit + (o.crit || 0) + (t.st.sleep ? .3 : 0); let d = o.fix ? Math.round(o.fix * (weak ? 1.25 : 1) * (t.broken ? 1.7 : 1)) : this.dmg(u, t, p, { crit, weak, vs: o.vs }); const tm = o.tm || 0; if (tm) { d = Math.round(d * (u.side === 'h' ? 1 + .12 * tm : 1 - .18 * tm)); if (u.side === 'h') this.log.timed++; } d = Math.max(1, d);
    let sh = 0; if (t.side === 'f') { if (t.seen && !t.seen.includes(type) && type) { t.seen.push(type); if (weak) t.newWeak = 1; } if (!t.broken && t.sh > 0 && (weak || o.sh)) { sh = Math.min(t.sh, (weak ? 1 : 0) + (o.sh || 0)); t.sh -= sh; } }
    let abs = 0; if (t.shield > 0) { abs = Math.min(t.shield, d); t.shield -= abs; d -= abs; } const fl = t.F?.floor ? 1 : 0; let cap = t.hp; if (t.ph !== undefined && t.F?.ph?.[t.ph]) cap = t.hp - Math.floor(t.mhp * t.F.ph[t.ph].at) + 1; const eff = Math.min(d, Math.max(1, cap)); t.hp = Math.max(fl, t.hp - eff); if (u.side === 'h') this.log.max = Math.max(this.log.max, d);
    const brk = t.side === 'f' && !t.broken && t.sh === 0 && sh > 0 && t.hp > fl; if (t.st.sleep) { delete t.st.sleep; } yield { e: 'hit', u, t, d, abs, type, weak, crit, sh, brk, dead: t.hp <= 0, tm, big: o.big, last: o.last }; 
    if (t.hp <= 0) { yield* this.fall(t, u, type); return; }
    if (brk) { t.broken = 2; this.log.breaks++; const c = !!t.charge; t.charge = null; this.q = this.q.filter(q => q.u !== t); yield { e: 'break', t, cut: c }; }
    if (t.F?.ph && t.F.ph[t.ph] && t.hp <= t.mhp * t.F.ph[t.ph].at + 1) yield* this.phase(t);
    if (fl && t.hp <= 1 && !this.final) { this.final = 1; yield { e: 'floor', t }; }
    if (t.side === 'h' && t.id === 'garrett' && (t.gd || t.st.taunt) && !t.gotbp && t.bp < BPMAX) { t.bp++; t.gotbp = 1; yield { e: 'bp', t, d: 1 }; }
  }
  /** 直接打出破绽（剧情用） */
  *crack(t) { if (t.broken || t.hp <= 0) return; t.sh = 0; t.broken = 2; this.log.breaks++; const c = !!t.charge; t.charge = null; this.q = this.q.filter(q => q.u !== t); yield { e: 'break', t, cut: c }; }
  *phase(t) { const p = t.F.ph[t.ph++]; if (p.weak) { t.weak = [...p.weak]; if (t.seen) t.seen.length = 0; } if (p.sh) { t.msh = p.sh; if (!t.broken) t.sh = p.sh; } if (p.mv) { t.mv = p.mv; t.last = null; } t.charge = null; t.cd = 1; for (const q of this.q) if (q.u === t && q.in) q.in = this.plan(t); yield { e: 'phase', t, p, n: t.ph }; if (p.st) yield* this.status(t, p.st); if (p.sum) for (const id of p.sum) yield* this.summon(id); }
  *summon(id) { if (this.foes.length >= 4) return; const f = this.see(foe(id, this.lv, this.F.length)); f.add = 1; this.F.push(f); yield { e: 'summon', t: f }; }
  *fall(t, u, type) {
    if (t.side === 'f' && t.F.rise && !t.risen && !t.broken && type !== '火') { t.risen = 1; t.hp = Math.round(t.mhp * .3); t.sh = Math.max(1, t.msh - 1); t.msh = t.sh; yield { e: 'rise', t }; return; }
    t.hp = 0; t.st = {}; t.charge = null; t.shield = 0; if (t.side === 'h') t.bp = 0; this.q = this.q.filter(q => q.u !== t); yield { e: 'die', t };
    if (t.side === 'f') { const g = t.F.boss ? 6 : t.add ? .4 : 1; this.exp += foeExp(t.lv) * g; this.gold += foeGold(t.lv) * g * (t.F.gold || 1); if (t.F.boom) { yield { e: 'boom', t }; for (const q of [...this.foes, ...this.heroes]) { if (q === t) continue; yield* this.hit(t, q, q.side === 'f' ? 2.2 : .7, '火', { fix: q.side === 'f' ? t.mhp * .5 : 0 }); } } }
    if (!this.foes.length) this.over = 'win'; else if (!this.heroes.length) this.over = 'lose';
  }
  can(u, id) { const s = SK[id]; if (s.lock && !this.unlock?.[id]) return s.lock; if (u.st.silence && !s.basic) return '发不出声音'; if (u.sp < s.sp) return '灵力不够'; if (s.tgt === 'dead' && !this.H.some(h => h.hp <= 0)) return '没有人倒下'; return ''; }
  /** 我方行动。a = {k, id, t, boost} */
  *act(u, a) {
    if (u.st.sleep) { yield { e: 'skip', u, k: 'sleep' }; return; }
    let b = Math.min(a.boost || 0, u.bp, BOOST); if (a.k === 'guard' || a.k === 'item' || a.k === 'talk') b = 0; if (b) { u.bp -= b; u.spent = 1; yield { e: 'boost', u, n: b }; }
    if (a.k === 'guard') { u.gd = 1; u.sp = Math.min(u.msp, u.sp + 5); yield { e: 'guard', u }; return; }
    if (a.k === 'flee') { const ok = this.rnd() < .7 + this.round * .1; yield { e: 'flee', u, ok }; if (ok) this.over = 'fled'; return; }
    if (a.k === 'talk') { yield* this.talk(this, u); return; }
    if (a.k === 'draw') { yield { e: 'draw', u }; this.over = 'win'; return; }
    if (a.k === 'item') { yield* this.use(u, a); return; }
    if (a.k === 'atk') { yield { e: 'act', u, n: '攻击', an: u.an, t: a.t, type: u.t, boost: b }; for (let i = 0; i <= b; i++) { let t = a.t; if (t.hp <= 0) t = this.other(u)[0]; if (!t || this.over) break; const tm = yield { e: 'strike', u, ts: [t], i, n: b + 1, type: u.t, an: u.an }; yield* this.hit(u, t, i ? .75 : 1, u.t, { tm, last: i === b }); } u.sp = Math.min(u.msp, u.sp + 3); return; }
    const s = SK[a.id]; u.sp -= s.sp; const m = 1 + .45 * b; yield { e: 'act', u, n: s.n, an: s.an, sk: s, id: a.id, t: a.t, type: s.t, boost: b };
    if (s.p) { const N = s.hits || 1; for (let i = 0; i < N; i++) { const L = this.other(u); if (!L.length || this.over) break; const type = Array.isArray(s.t) ? s.t[i % s.t.length] : s.t; const ts = s.tgt === 'all' ? [...L] : s.tgt === 'rand' ? [this.pick(L)] : [a.t.hp > 0 ? a.t : L[0]]; const tm = yield { e: 'strike', u, ts, i, n: N, type, an: s.an, sk: s }; for (const t of ts) yield* this.hit(u, t, s.p * m, type, { tm, sh: s.sh, vs: s.vsbreak, big: b >= 2 || s.p > 2.4, last: i === N - 1 }); if (s.st && i === N - 1) for (const t of ts) if (t.hp > 0) yield* this.status(t, s.st, u, b); } if (s.party) for (const h of this.heroes) { h.shield = Math.round(u.atk * s.party.shield * m); yield { e: 'shield', t: h, d: h.shield }; } return; }
    yield { e: 'cast', u, sk: s }; const T = s.tgt === 'self' ? [u] : s.tgt === 'party' ? (s.revive ? this.H : this.heroes) : s.tgt === 'dead' ? [a.t] : [a.t.hp > 0 ? a.t : u];
    for (const t of T) { if (t.hp <= 0 && s.revive) { t.hp = 1; yield { e: 'revive', t }; if (s.revive <= 1 && !s.heal) yield this.heal(t, t.mhp * s.revive * m - 1); } if (t.hp <= 0) continue; if (s.heal) yield this.heal(t, u.atk * s.heal * m); if (s.clean) for (const k of Object.keys(t.st)) if (!STN[k][2]) { delete t.st[k]; yield { e: 'st', t, k, off: 1 }; } if (s.shield) { t.shield = Math.round(u.atk * s.shield * m); yield { e: 'shield', t, d: t.shield }; } if (s.st) yield* this.status(t, s.st, u, b); if (s.bp) { t.bp = Math.min(BPMAX, t.bp + s.bp); yield { e: 'bp', t, d: s.bp }; } }
  }
  *use(u, a) { const it = ITEMS[a.id]; this.bag[a.id]--; if (this.bag[a.id] <= 0) delete this.bag[a.id]; yield { e: 'act', u, n: it.n, an: it.tgt === 'all' ? 'throw' : 'item', t: a.t, item: it, type: it.t }; if (it.pow) { const ts = [...this.foes]; const tm = yield { e: 'strike', u, ts, i: 0, n: 1, type: it.t, an: 'throw' }; for (const t of ts) yield* this.hit(u, t, 1, it.t, { fix: (40 + this.lv * 15) * (.95 + this.rnd() * .1), tm, last: 1 }); return; } yield { e: 'cast', u, item: it }; for (const t of it.tgt === 'party' ? this.heroes : [a.t]) yield* this.apply(t, it); }
  *apply(t, it) { if (t.hp <= 0) { if (!it.revive) return; t.hp = 1; yield { e: 'revive', t }; yield this.heal(t, t.mhp * it.revive - 1); } if (it.hp) yield this.heal(t, it.hp); if (it.sp) { t.sp = Math.min(t.msp, t.sp + it.sp); yield { e: 'heal', t, d: it.sp, sp: 1 }; } if (it.bp) { t.bp = Math.min(BPMAX, t.bp + it.bp); yield { e: 'bp', t, d: it.bp }; } if (it.clean) for (const k of Object.keys(t.st)) if (!STN[k][2]) { delete t.st[k]; yield { e: 'st', t, k, off: 1 }; } }
  /** 敌人行动 */
  *foeAct(f) {
    const I = this.cur.in || this.plan(f); if (!I || f.broken) return; if (f.st.sleep) { yield { e: 'skip', u: f, k: 'sleep' }; return; } const mv = I.mv; if (mv.big && !I.go) { f.charge = mv; yield { e: 'charge', u: f, mv }; return; } f.charge = null;
    let t = I.t; if (mv.tgt === 'one') { const ta = this.heroes.find(h => h.st.taunt); if (ta) t = ta; if (!t || t.hp <= 0) t = this.pick(this.heroes); } yield { e: 'act', u: f, n: mv.n, an: mv.an, t, type: mv.t || '砸', mv };
    if (mv.p) { const N = mv.hits || 1; for (let i = 0; i < N; i++) { const L = this.heroes; if (!L.length || this.over || f.hp <= 0) break; if (t && t.hp <= 0) t = this.pick(L); const ts = mv.tgt === 'all' ? [...L] : mv.tgt === 'rand' ? [this.pick(L)] : [t]; const tm = yield { e: 'strike', u: f, ts, i, n: N, type: mv.t || '砸', an: mv.an, mv }; for (const q of ts) { yield* this.hit(f, q, mv.p, mv.t || '砸', { tm, big: mv.big, last: i === N - 1 }); if (this.over) return; if (mv.st && i === N - 1 && q.hp > 0) yield* this.status(q, mv.st, f); } }
      if (mv.tgt === 'one' && t.hp > 0 && f.hp > 0 && t.st.counter) { yield { e: 'act', u: t, n: '反击', an: 'bash', t: f, type: '砸', counter: 1 }; const tm = yield { e: 'strike', u: t, ts: [f], i: 0, n: 1, type: '砸', an: 'bash' }; yield* this.hit(t, f, 1.25, '砸', { tm, last: 1 }); } return; }
    yield { e: 'cast', u: f, mv }; const T = mv.tgt === 'self' ? [f] : mv.tgt === 'ally' ? [t && t.hp > 0 ? t : f] : this.foes; for (const q of T) { if (mv.heal) yield this.heal(q, q.mhp * mv.heal); if (mv.st) yield* this.status(q, mv.st); } if (mv.sum) for (const id of mv.sum) yield* this.summon(id);
  }
  /** 换人：u 换成替补，新上来的人马上行动 */
  *swap(u, id) { const i = this.H.indexOf(u), j = this.bench.findIndex(h => h.id === id), v = this.bench[j]; this.H[i] = v; this.bench[j] = u; v.i = u.i; v.swapped = 1; v.bp = Math.max(v.bp, u.bp); this.cur.u = v; yield { e: 'swap', u, v }; }
  /** 给自动战斗、模拟器用的打法 */
  auto(u, skill = 1) {
    const F = this.foes, L = u.skills.filter(id => !this.can(u, id) && !SK[id].lock), H = this.heroes, low = H.filter(h => h.hp < h.mhp * .45).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp), dead = this.H.find(h => h.hp <= 0), has = id => L.includes(id), tgt = [...F].sort((a, b) => (b.broken - a.broken) || (a.boss ? 1 : 0) - (b.boss ? 1 : 0) || a.hp - b.hp)[0], K = (id, t, boost = 0) => ({ k: 'skill', id, t, boost });
    if (dead) { const r = L.find(id => SK[id].tgt === 'dead'); if (r) return K(r, dead); if (this.bag.salts) return { k: 'item', id: 'salts', t: dead }; }
    if (low.length) { const party = low.length > 1 && L.find(id => SK[id].heal && SK[id].tgt === 'party'); if (party) return K(party, u, Math.min(u.bp, 1)); const one = L.find(id => SK[id].heal && SK[id].tgt === 'ally'); if (one) return K(one, low[0], Math.min(u.bp, 1)); if (low[0].hp < low[0].mhp * .35) { const p = ['hipotion', 'potion', 'xpotion'].find(k => this.bag[k]); if (p && this.rnd() < .8) return { k: 'item', id: p, t: low[0] }; } }
    const big = F.find(f => f.charge); if (u.id === 'garrett' && big && big.charge.tgt === 'one' && has('g_cover') && !u.st.taunt) return K('g_cover', u); if (big && has('g_hold')) return K('g_hold', u); if (big && !L.length) return { k: 'guard' };
    if (u.bp < 2 && this.rnd() < .35 && this.boss) { const s = L.filter(id => !SK[id].p && !SK[id].heal && SK[id].st && ['party', 'ally', 'self'].includes(SK[id].tgt) && !Object.keys(SK[id].st).some(k => u.st[k])); if (s.length) return K(this.pick(s), u); }
    const kn = (t, ty) => t.weak.includes(ty) && (skill > .5 || t.seen.includes(ty)), score = (id, b) => { const s = SK[id], ty = [].concat(s.t), n = s.hits || 1, T = s.tgt === 'all' ? F : [tgt]; let v = 0; for (const t of T) { const w = ty.filter(y => kn(t, y)).length / ty.length; v += (Math.max(.1, u.atk * s.p * (1 + .45 * b) - t.def * .5) * n * (t.broken ? 1.7 : 1) * (1 + w * .25)) / t.mhp + (t.broken ? 0 : w * n * .16 + (s.sh || 0) * .12); } return v - s.sp / u.msp * .25; };
    const b = tgt.broken || tgt.sh <= u.bp ? Math.min(BOOST, u.bp) : u.bp >= 4 ? 2 : 0; let best = { k: 'atk', t: tgt, boost: b }, bs = (Math.max(1, u.atk - tgt.def * .5) * (1 + .75 * b) * (tgt.broken ? 1.7 : 1)) / tgt.mhp + (!tgt.broken && kn(tgt, u.t) ? (1 + b) * .16 : 0); for (const id of L) if (SK[id].p) { const v = score(id, b); if (v > bs) { bs = v; best = K(id, tgt, b); } } return best;
  }
}
/** 整场跑完（模拟用）。tm：按准的概率 */
export function simulate(o, { tm = 0, skill = 1, max = 60 } = {}) { const b = new Battle(o), r = b.rnd, run = g => { let v; for (;;) { const q = g.next(v); if (q.done) return; v = q.value.e === 'strike' ? (r() < tm ? 2 : r() < tm ? 1 : 0) : undefined; } }; while (!b.over && b.round < max) { run(b.begin()); let u; while (!b.over && (u = b.next())) { if (u.side === 'h') { let a = b.auto(u, skill); if (b.final && u.id === 'garrett') a = { k: 'draw' }; run(b.act(u, a)); } else run(b.foeAct(u)); } if (!b.over) run(b.endRound()); } return b; }
