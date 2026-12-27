// 存档数据与成长规则（不碰画面）
import { SK, LEARN, need, LVMAX } from './data/skills.js'; import { ITEMS } from './data/items.js'; import { stats } from './battle/engine.js';
export const VER = 1, KEY = 'jxyz-save-', SETKEY = 'jxyz-set';
export const GEAR0 = { garrett: { a: 'a_0' }, pip: { w: 'w_lute1', a: 'a_0' }, hilda: { w: 'w_hal1', a: 'a_1' }, barnaby: { w: 'w_bag1', a: 'a_2' }, greta: { w: 'w_ham1', a: 'a_3' }, hector: { w: 'w_swd', a: 'a_4' }, isolde: { w: 'w_hal4', a: 'a_4' }, olga: { w: 'w_bag3', a: 'a_4' }, bran: { w: 'w_ham2', a: 'a_4' }, olof: { a: 'a_4', c: 'c_scale' } };
export const newState = () => ({ v: VER, map: 'mill', x: 25, z: 31, dir: 's', party: [], heroes: {}, bag: { potion: 3 }, gold: 60, fl: {}, q: {}, m: '', ways: {}, seen: {}, dead: {}, time: 0, kills: 0, been: {} });
/** 有人加入：等级跟着队伍走 */
export function join(S, id, lv) { if (!S.heroes[id]) { const L = S.party.map(k => S.heroes[k].lv); S.heroes[id] = { id, lv: lv || Math.max(1, ...L), xp: 0, sk: [], ...GEAR0[id] }; } const h = S.heroes[id], mx = Math.max(1, ...S.party.map(k => S.heroes[k].lv)); if (h.lv < mx - 1) h.lv = mx - 1; full(h); if (!S.party.includes(id)) S.party.push(id); return h; }
export const leave = (S, id) => { S.party = S.party.filter(k => k !== id); };
export const full = h => { const s = stats(h); h.hp = s.hp; h.sp = s.sp; };
export const healAll = S => S.party.forEach(k => full(S.heroes[k]));
/** 给经验，返回升级结果 [{h, from, to, learn:[技能]}] */
/** 落后于敌人的角色多拿经验（每差一级 +16%，最多两倍），超过太多的少拿：不刷怪也跟得上，刷怪也不会碾压 */
export const catchup = (lv, flv) => flv === undefined ? 1 : lv < flv ? Math.min(2, 1 + (flv - lv) * .16) : lv > flv + 2 ? .5 : 1;
export function addExp(S, n, ids = S.party, flv) { const out = []; for (const id of ids) { const h = S.heroes[id], st = stats(h); if (h.lv >= LVMAX) continue; h.xp += Math.round(n * (1 + (st.exp || 0)) * catchup(h.lv, flv)); const from = h.lv; while (h.lv < LVMAX && h.xp >= need(h.lv)) { h.xp -= need(h.lv); h.lv++; } if (h.lv > from) { const s2 = stats(h); h.hp = Math.min(s2.hp, (h.hp || 0) + s2.hp - st.hp + Math.round(s2.hp * .25)); h.sp = Math.min(s2.sp, (h.sp || 0) + s2.sp - st.sp + Math.round(s2.sp * .25)); out.push({ id, from, to: h.lv, a: st, b: s2, learn: LEARN[id].filter(([l]) => l > from && l <= h.lv).map(q => q[1]) }); } } return out; }
export function give(S, id, n = 1) { if (id === 'gold') { S.gold += n; return; } if (!ITEMS[id]) throw new Error('没有道具 ' + id); S.bag[id] = (S.bag[id] || 0) + n; if (S.bag[id] <= 0) delete S.bag[id]; }
export const SLOT = { w: '武器', a: '防具', c: '饰品', c2: '饰品' };
export const fits = (id, h, slot) => { const it = ITEMS[id]; return it && it.k === (slot === 'c2' ? 'c' : slot) && (!it.who || it.who === h.id); };
export function equip(S, h, slot, id) { if (h[slot]) give(S, h[slot], 1); if (id) give(S, id, -1); h[slot] = id || undefined; const s = stats(h); h.hp = Math.min(h.hp, s.hp); h.sp = Math.min(h.sp, s.sp); }
export const learnSk = (S, id, sk) => { const h = S.heroes[id]; if (!SK[sk]) throw new Error('没有招式 ' + sk); if (h && !h.sk.includes(sk)) h.sk.push(sk); };
// —— 读写
const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
export const saveTo = (S, slot, name) => LS.set(KEY + slot, { ...S, at: Date.now(), name }), loadFrom = slot => { const s = LS.get(KEY + slot); return s?.v === VER ? { ...newState(), ...s } : null; };
export const setting = Object.assign({ music: .55, sfx: .8, text: 1, shake: 1, win: 1, timing: 'on', hard: 1, q: 2, speed: 1, run: 1, done: {} }, LS.get(SETKEY) || {}); export const saveSet = () => LS.set(SETKEY, setting);
export const hms = t => `${t / 3600 | 0}:${String((t / 60 | 0) % 60).padStart(2, '0')}`;
