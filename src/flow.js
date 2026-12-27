// 剧情与流程接口：台词、走位、镜头、开战、旅行、休息、结局。剧情脚本只调用这里的东西
import { Game, DIR } from './game.js'; import { BattleView } from './battle/view.js'; import { stats } from './battle/engine.js'; import { GROUPS, FOES } from './data/foes.js'; import { ITEMS } from './data/items.js'; import { SK } from './data/skills.js'; import { Explore } from './explore.js';
import { join, leave, give, addExp, healAll, learnSk, saveTo, loadFrom, newState, setting, saveSet, full } from './state.js'; import { STORY, STEPS, onStep } from './story/index.js'; import { QUESTS } from './story/quests.js'; import { ECHO } from './story/echo.js'; import { el } from './ui/ui.js'; import { mapInfo } from './world/maps.js'; import { clamp, lerp, ease } from './util.js'; import { need, LVMAX } from './data/skills.js';
import * as Menu from './ui/menu.js';
const G = Game.prototype;
Object.assign(G, {
  // ———— 剧情执行
  /** 跑一段剧情：期间玩家不能走动 */
  async run(f) { this.busy++; const x = this.ex; x.vx = x.vz = 0; try { await f(this); } catch (e) { if (e !== 'STOP') { console.error(e); throw e; } } finally { this.busy = Math.max(0, this.busy - 1); if (!this.busy) this.relax(); } },
  /** 一段剧情结束：镜头、站位还给玩家 */
  relax() { if (this.field) this.field.cine = null; const x = this.ex; if (x?.F) for (const a of x.F) { if (a.free) { a.free = 0; } a.pose = 0; } if (x) { x.pose = 0; x.lock = 1; x.goal?.(); x.safe = Math.max(x.safe, .8); } setTimeout(() => { if (!this.busy && this.mode === x && this.fx.fade < .99) this.fade(0, .4); }, 80); },
  say(s, o) { return this.ui.say(s, o); }, ask(q, o, p) { return this.ui.ask(q, o, p); },
  speak(who, on) { if (!who || this.mode?.name !== 'field') return; const a = this.who(who, 1); if (!a || a.once || a.keep) return; if (on) { a.pre = a.anim; if (a.rig.anims.talk && ['idle', 'talk', 'walk', 'run'].includes(a.anim)) a.set('talk'); } else if (a.anim === 'talk') a.set(a.pre && a.pre !== 'talk' && a.pre !== 'walk' && a.pre !== 'run' ? a.pre : 'idle'); },
  who(id, soft) { const x = this.ex; if (id === 'me' || id === x.P?.id2) return x.P; const n = x.npc.get(id); if (n) return n.a; const f = x.F.find(a => a.id2 === id); if (f) return f; for (const q of x.npc.values()) if (q.cast === id) return q.a; if (!soft) throw new Error('场上没有 ' + id); return null; },
  /** 走到某处（可多段）。返回 Promise */
  async walk(id, pts, { v = 3.2, run, back, end } = {}) { const a = this.who(id), x = this.ex, m = x.m; if (run) v = 6; v *= x.sc; if (typeof pts[0] === 'number') pts = [pts]; if (x.F.includes(a)) a.free = 1; const n = [...x.npc.values()].find(q => q.a === a); if (n) n.busy = 1; for (const [tx, tz] of pts) { const p = a.obj.position, sx = p.x, sz = p.z, d = Math.hypot(tx - sx, tz - sz); if (d < .05) continue; const y = Math.atan2(tx - sx, tz - sz) + (back ? Math.PI : 0); a.face(y); if (a === x.P) { x.yaw = y; x.pose = 1; } a.set(run ? 'run' : 'walk'); await this.tween(d / v * (this.input.held.skip ? .2 : 1), k => { p.x = lerp(sx, tx, k); p.z = lerp(sz, tz, k); p.y = m.hAt(p.x, p.z); if (a === x.P) { x.x = p.x; x.z = p.z; } }, true); } a.set(end || 'idle'); if (a === x.P) x.trail = x.trail.map(() => ({ x: x.x, z: x.z })); if (n) { n.x = pts[pts.length - 1][0]; n.z = pts[pts.length - 1][1]; n.hx = n.x; n.hz = n.z; } },
  /** 直接放到某处 */
  put(id, x, z, dir) { const a = this.who(id), e = this.ex; a.obj.position.set(x, e.m.hAt(x, z), z); if (a === e.P) { e.x = x; e.z = z; e.trail = e.trail.map(() => ({ x, z })); } if (e.F.includes(a)) a.free = 1; if (dir) this.face(id, dir); },
  face(id, dir) { const a = this.who(id), y = typeof dir === 'string' ? DIR[dir] ?? (() => { const b = this.who(dir).obj.position, p = a.obj.position; return Math.atan2(b.x - p.x, b.z - p.z); })() : dir; a.face(y); if (a === this.ex.P) this.ex.yaw = y; const n = [...this.ex.npc.values()].find(q => q.a === a); if (n) n.yaw = y; },
  /** 摆姿势：anim('hilda','ready')；once 播一次 */
  anim(id, name, { once, back = 'idle', speed } = {}) { const a = this.who(id); if (a === this.ex.P) this.ex.pose = name === 'idle' ? 0 : 1; a.pose = name === 'idle' ? 0 : 1; if (once) return a.play(name, { back, speed }); a.set(name); },
  /** 临时上场的人 */
  add(id, cast, x, z, dir = 's', o = {}) { const n = this.ex.addNpc({ id, cast, x, z, dir, ...o }); return n.a; },
  del(id) { const x = this.ex, n = x.npc.get(id); if (n) { x.f.delActor(n.a); x.npc.delete(id); } },
  async fadeOut(id, t = .8) { const a = this.who(id); await this.tween(t, k => { a.u.uDis.value = k; }, true); this.del(id); },
  /** 镜头：cam({at:[x,z], dist, pitch, yaw, sp}) */
  cam(o) { const c = this.field.cp; this.field.cine = { pitch: c.pitch, dist: c.dist, yaw: 0, ox: 0, oy: 1.2, oz: 0, sp: 2.4, ...o }; }, camOff() { this.field.cine = null; },
  wait(t) { return this.ui.sleep(t); }, sfx(k, o) { this.audio.sfx(k, o); }, music(k) { this.audio.music(k); },
  async fade(to, t = .5) { const f = this.fx.fade; await this.tween(t, k => { this.fx.fade = lerp(f, 1 - to, k); }, true); },
  emote(id, t = '！', c) { this.sfx(t === '！' ? 'notice' : 'move'); this.ex.hud.classList.remove('off'); const a = this.who(id), e = el('num', t); e.style.color = c || '#ffd860'; this.ui.root.append(e); let k = 0; const f = () => { k += .016; const p = a.obj.position, q = this.project(p.x, p.y + 1.95 * this.ex.sc + Math.min(.3, k * 3), p.z); e.style.left = q.x + 'px'; e.style.top = q.y + 'px'; if (k < 1) requestAnimationFrame(f); else e.remove(); }; f(); return this.wait(.55); },
  // ———— 状态
  on(k, v = 1) { this.S.fl[k] = v; }, has(k) { return this.S.fl[k]; },
  step(id) { if (!STEPS[id]) throw new Error('没有步骤 ' + id); this.S.m = id; onStep?.(this.S, id); this.ex.refresh?.(); this.ex.goal?.(); this.auto(); },
  quest(id, st) { const q = QUESTS[id], S = this.S, old = S.q[id]; if (!q) throw new Error('没有任务 ' + id); if (old === st) return; S.q[id] = st; if (st === 99) { this.sfx('level'); this.ui.toast(`任务完成 · ${q.n}`, 3.4, 'gold'); } else this.ui.toast(old === undefined ? `新任务 · ${q.n}` : `任务更新 · ${q.n}`, 3); this.ex.refresh?.(); },
  give(id, n = 1, quiet) { give(this.S, id, n); if (!quiet && n > 0) { this.sfx(id === 'gold' ? 'coin' : 'item'); this.ui.got(id, n); } },
  take(id, n = 1) { give(this.S, id, -n); }, bagHas(id) { return this.S.bag[id] || 0; },
  join(id, quiet) { const S = this.S; join(S, id); if (!quiet) { this.sfx('level'); this.ui.toast(`${this.cast(id).name} 加入了队伍`, 3.4, 'gold'); } this.ex.party?.(); },
  leave(id) { leave(this.S, id); this.ex.party?.(); },
  learn(id, sk) { learnSk(this.S, id, sk); this.sfx('level'); this.ui.toast(`${this.cast(id).name} 学会了「${SK[sk].n}」`, 3.6, 'gold'); },
  /** 旅行日志记一笔 */
  note(id) { if (!(this.S.log ||= []).includes(id)) { this.S.log.push(id); this.ui.toast('旅行日志写下了新的一页', 2.4); } },
  /** 皮普当面把旅行日志划掉重写 */
  rewriteLog() { return Menu.rewriteLog(this); },
  gate(flag) { this.on(flag); for (const g of this.ex.gateO) if (g.q.flag === flag) { g.q.open = true; if (g.d) { const o = g.d.obj, y = o.position.y; this.tween(.9, k => { o.position.y = y - 3.2 * ease(k); if (k === 1) g.d.kill(); }, true); } } this.sfx('quake'); this.shake(3, 1); return this.wait(1); },
  /** 找回一段记忆：黑白的回忆 + 一个新招式 */
  async echo(id) { const E = ECHO[id], S = this.S; if (S.fl['echo_' + id]) return; S.fl['echo_' + id] = 1; const m = this.audio.now; this.music('fifth'); this.sfx('glass'); this.shake(2, .6); this.flash(1, '#fff4e0', 1.2); await this.tween(.8, k => { this.fx.sat = -k; }, true); await this.ui.card(E.t, { cls: 'echo' }); if (E.run) await E.run(this); await this.tween(.8, k => { this.fx.sat = -1 + k; }, true); this.fx.sat = 0; if (E.sk) this.learn('garrett', E.sk); this.music(m); },
  echoes() { return Object.keys(ECHO).filter(k => this.S.fl['echo_' + k]).length; },
  // ———— 地图与旅行
  async travel(map, at, o = {}) { const x = this.ex; if (x.frozen) return; x.frozen = 1; this.busy++; try { await this.ui.fade(1, .22); const m = await x.load(map, at, o); this.camOff(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); void m; this.fx.fade = 1; } finally { x.frozen = 0; this.busy--; } await this.ui.fade(0, .3); this.auto(); const e = STORY.enter[map]?.(this.S); if (e) await this.run(e); },
  /** 剧情里换地图（不淡入，由脚本自己控制） */
  async goto(map, at, o = {}) { await this.ui.fade(1, .35); await this.ex.load(map, at, { quiet: 1, ...o }); this.fx.fade = 1; this.relax(); await this.ui.fade(0, .45); },
  async waystone(w) { const S = this.S; S.lastWay = w.id; if (!S.ways[w.id]) { S.ways[w.id] = 1; this.sfx('save'); this.ui.toast(`路碑已点亮 · ${w.name}`, 3, 'gold'); } this.sfx('save'); healAll(S); S.dead = {}; const p = this.ex.P.obj.position; this.ex.P.play('cheer', { speed: 1.4 }); for (let i = 0; i < 26; i++) this.field.parts.put({ x: p.x + (Math.random() - .5) * 2, y: p.y, z: p.z + (Math.random() - .5), vy: 1.4 + Math.random() * 2, vx: 0, vz: 0, life: 1, s: .08, c0: '#8ad8ff', k: 2, add: 1, wait: Math.random() * .3 }); this.auto(w); const N = STORY.camp?.(S); const L = ['传送到别处', '存档', ...(N ? ['在这里过夜（和同伴说说话）'] : []), '离开']; await this.wait(.3); const i = await this.ask('|体力和灵力都恢复了。', L, { back: true }); if (i === 0) { const t = await Menu.worldmap(this, true); if (t) { await this.wait(.05); this.after(0, true).then(() => this.travel(t, 'way')); } } else if (i === 1) await Menu.saves(this, 'save'); else if (N && i === 2) await N(this); },
  auto(w) { if (this.S.party.length && !this.S.fl.prologue_live) saveTo(this.S, 'auto', mapInfo(this.S.map).name || (w?.name) || '旅途中'); },
  // ———— 开战
  lvOf(m) { return STORY.level(this.S, m || this.S.map); },
  /** 野外遇敌：过场 → 战斗 → 结算 → 回到地图 */
  async encounter(o) { this.busy++; try { this.sfx('encounter'); this.shake(2, .4); this.flash(.7, '#ffffff', 3); this.punch(1); await this.tween(.34, k => { this.fx.fade = 1 - k; }, true); return await this.fight(o); } finally { this.busy--; if (!this.busy) this.relax(); } },
  /** 剧情战斗：打赢才往下走 */
  async battle(group, o = {}) { this.sfx('encounter'); this.shake(3, .5); this.flash(.8, '#ffffff', 3); this.punch(1); await this.tween(.4, k => { this.fx.fade = 1 - k; }, true); return this.fight({ foes: GROUPS[group][0], group, story: 1, lv: this.lvOf(), bg: this.ex.m?.bg, ...o }); },
  async fight(o) {
    const S = this.S, x = this.ex, keep = this.field, mus = this.audio.now, bag0 = { ...S.bag }, snap = {}; if (keep) keep.keep = 1; for (const [k, h] of Object.entries(S.heroes)) snap[k] = { hp: h.hp, sp: h.sp }; const mode0 = this.mode; let tries = 0, r, v;
    for (; ;) {
      const P = (o.party || S.party).map(k => (o.heroes || S.heroes)[k]), foes = o.foes; v = new BattleView(this, { ...o, unlock: { p_fifth: S.fl.fifth }, b: { party: P.slice(0, 4), bench: P.slice(4), foes, lv: o.lv, bag: o.bag || S.bag, seen: S.seen, first: o.first, noflee: o.noflee ?? (o.story ? true : undefined), talk: o.talk, easy: [.68, 1, 1.22][setting.hard] * .92 ** tries } }); this.bv = v; r = await v.start(); if (r === 'lose' && o.canLose) break; if (r !== 'lose') break; tries++;
      const i = await this.ask('', [`再打一次<em>敌人的伤害会低一点</em>`, ...(keep ? ['回到最近的路碑'] : []), '回到标题画面']); for (const [k, q] of Object.entries(snap)) Object.assign(S.heroes[k], q); S.bag = { ...bag0 }; v.close(); this.fx.sat = 0; if (i === (keep ? 2 : 1)) { this.field = null; v.f.dispose(); if (keep) keep.dispose(); this.mode = null; x.frozen = 0; this.busy = 0; setTimeout(() => this.title()); throw 'STOP'; } if (i === 1) { healAll(S); this.field = keep || v.f; keep.keep = 0; v.f.dispose(); this.mode = x; const w = S.lastWay || 'mill'; setTimeout(() => this.travel(S.ways[w] ? w : 'mill', 'way')); throw 'STOP'; } if (tries > 1) for (const k of S.party) full(S.heroes[k]); this.field = null; v.f.dispose(); this.fx.fade = 0;
    }
    const b = v.b; if (!o.heroes) for (const u of [...b.H, ...b.bench]) { const h = S.heroes[u.id], s = stats(h); h.hp = Math.min(s.hp, Math.round(Math.max(u.hp, s.hp * .2) + s.hp * .16)); h.sp = Math.min(s.sp, Math.round(u.sp + s.sp * .2)); }
    if (r === 'win' && !o.quiet) await this.results(v, o); await this.tween(.25, k => { this.fx.fade = 1 - k; }, true); v.close(); if (keep) { keep.keep = 0; this.field = keep; v.f.dispose(); this.fit(keep); this.mode = mode0; this.fx.sat = 0; this.fx.rumble = 0; if (!o.nomusic) this.music(mus); this.camOff(); if (!o.stayblack) this.tween(.35, k => { this.fx.fade = k; }, true); } this.bv = null; return r;
  },
  async results(v, o) {
    const S = this.S, b = v.b, k = o.xp ?? 1, e = Math.round(b.exp * k), g = Math.round(b.gold), before = S.party.map(id => ({ id, lv: S.heroes[id].lv, xp: S.heroes[id].xp })), ups = addExp(S, e, S.party, b.F[0]?.lv), d = el('res pan'); S.gold += g; const drop = !b.boss && Math.random() < .3 ? (Math.random() < .7 ? 'potion' : 'ether') : null; if (drop) give(S, drop); d.innerHTML = `<h2>胜利</h2><div class="row"><span>经验 +${e}</span><span><i class="coin"></i>+${g}</span>${drop ? `<span>✦ ${ITEMS[drop].n}</span>` : ''}</div><div class="row hint"><span>最高一击 ${b.log.max}</span><span>打出破绽 ${b.log.breaks}</span><span>按准 ${b.log.timed}</span><span>${b.round} 回合</span></div><div class="hs"></div>`; const H = d.querySelector('.hs'); for (const q of before) { const h = S.heroes[q.id], u = ups.find(z => z.id === q.id), c = el('hh' + (u ? ' up' : ''), `${this.cast(q.id).name}　<b>Lv ${h.lv}</b>${u ? ' ↑' : ''}<div class="xb"><i style="width:${q.xp / need(q.lv) * 100}%"></i></div>` + (u ? `<div class="ln">体力 +${u.b.hp - u.a.hp}　攻 +${u.b.atk - u.a.atk}　防 +${u.b.def - u.a.def}</div>` + u.learn.map(s => `<div class="ln">学会「${SK[s].n}」</div>`).join('') : '')); H.append(c); setTimeout(() => { c.querySelector('i').style.width = (h.lv >= LVMAX ? 100 : h.xp / need(h.lv) * 100) + '%'; }, 80); } v.el.append(d); if (ups.length) setTimeout(() => this.sfx('level'), 500); await this.wait(.35); await this.ui.press(99); d.remove();
  },
  // ———— 商店、旅店、过夜
  shop(id) { return Menu.shop(this, id); },
  async sleepAt(cost, say) { const S = this.S; if (cost && S.gold < cost) { await this.say('|钱不够。'); return false; } if (cost) { S.gold -= cost; this.sfx('coin'); } await this.ui.fade(1, .6); healAll(S); S.dead = {}; this.sfx('save'); await this.wait(.8); this.fx.fade = 1; await this.ui.fade(0, .6); if (say) await this.say(say); this.auto(); return true; },
  openMenu(tab) { return this.run(() => Menu.menu(this, tab)); },
  worldmap(pick) { return Menu.worldmap(this, pick); },
  // ———— 开始、读档、标题
  title() { return Menu.title(this); },
  async newGame() { this.S = newState(); this.ex ||= new Explore(this); await STORY.start(this); },
  async load(slot) { const s = loadFrom(slot); if (!s) return false; this.S = s; this.ex ||= new Explore(this); this.busy = 0; this.ex.frozen = 0; await this.ui.fade(1, .3); await this.ex.load(s.map, { x: s.x, z: s.z, dir: s.dir }); this.fx.fade = 1; this.fx.sat = 0; this.fx.rumble = 0; await this.ui.fade(0, .5); const e = STORY.enter[s.map]?.(this.S); if (e) await this.run(e); return true; },
  save(slot) { const ok = saveTo(this.S, slot, mapInfo(this.S.map).name || '旅途中'); this.sfx(ok ? 'save' : 'no'); this.ui.toast(ok ? '已存档' : '这个浏览器不让存档'); return ok; },
  ending(id) { return Menu.ending(this, id); },
});
void clamp; void FOES; void saveSet;
export { Game };
