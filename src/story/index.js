// 剧情总表：把各章合在一起，对外只露出 STORY / STEPS / goalOf
import * as c1 from './c1.js'; import * as c2 from './c2.js'; import * as c3 from './c3.js'; import * as road from './road.js'; import * as c4 from './c4.js'; import * as c5 from './c5.js'; import * as c6 from './c6.js';
import { SIDE } from './side.js';
import { LOGS, ENDINGS, REGIONS } from './world.js';
export { LOGS, ENDINGS, REGIONS };
const CH = [c1, c2, c3, c4, road, c5, c6, SIDE], merge = k => Object.assign({}, ...CH.map(c => c[k] || {})), lists = k => { const o = {}; for (const c of CH) for (const [m, L] of Object.entries(c[k] || {})) (o[m] ||= []).push(...L); return o; };
export const STEPS = merge('steps'), ORDER = Object.keys(STEPS);
/** 主线走到 id 了吗（含） */
export const past = (S, id) => ORDER.indexOf(S.m) >= ORDER.indexOf(id);
export const goalOf = S => { const s = STEPS[S.m]; if (!s) return null; const r = typeof s === 'function' ? s(S) : s; return { ...r, t: typeof r.t === 'function' ? r.t(S) : r.t }; };
export const onStep = (S, id) => { STEPS[id].on?.(S); };
const envs = merge('env'), mus = merge('music'), enters = {}; for (const c of CH) for (const [m, f] of Object.entries(c.enter || {})) (enters[m] ||= []).push(f);
const kills = CH.map(c => c.killed).filter(Boolean), camps = CH.map(c => c.camp).filter(Boolean);
export const STORY = {
  npc: lists('npc'), look: merge('look'), trig: merge('trig'), exit: merge('exit'), env: envs, start: c1.start,
  music: (S, m) => mus[m]?.(S), enter: Object.fromEntries(Object.entries(enters).map(([m, L]) => [m, S => { for (const f of L) { const r = f(S); if (r) return r; } return null; }])),
  killed: (g, id, S) => { for (const f of kills) f(g, id, S); }, camp: S => { for (const f of camps) { const r = f(S); if (r) return r; } return null; },
  level: (S, m) => { const v = LV[m]; return typeof v === 'function' ? v(S) : v || 3; },
};
/** 各地怪物等级。沼泽和矿谷谁先谁后由玩家定，后去的那边更强 */
const LV = { wheat: 3, crypt: 6, fen: S => S.fl.order === 'iron' ? 12 : 9, abbey: S => S.fl.order === 'iron' ? 12 : 9, shaft: S => S.fl.order === 'iron' ? 9 : 12, pass: 15, rook: 15, rookhall: 15, camp: 15, ash: 17, lair: 18, summit: 18, wood: 10, port: 13, world: S => S.fl.fork3 ? 15 : S.fl.fen_done && S.fl.iron_done ? 12 : S.fl.fen_done || S.fl.iron_done ? 10 : S.fl.c2 ? 7 : 4 };
