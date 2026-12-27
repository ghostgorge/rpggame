// 地图可达性：每张图从任意出生点都能走到所有出口、宝箱、路碑、触发点、敌人；出口两头对得上
import test from 'node:test'; import assert from 'node:assert/strict';
import { MAPS, getMap, mapInfo } from '../src/world/maps.js'; import { reach } from '../src/world/mapgen.js'; import { GROUPS } from '../src/data/foes.js'; import { ITEMS } from '../src/data/items.js'; import { readFileSync } from 'node:fs';
const BUILD = readFileSync(new URL('../src/world/build.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/world/field.js', import.meta.url), 'utf8');
const near = (m, R, x, z, r) => { for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (m.ok(i, j) && R[m.i(i, j)] && Math.hypot(i + .5 - x, j + .5 - z) <= r) return true; return false; };
for (const id of Object.keys(MAPS)) test('地图 ' + id, () => {
  const m = getMap(id), bad = []; for (const g of m.gates || []) g.open = true; const names = Object.keys(m.spawns); assert.ok(names.length, '没有出生点'); let R = null;
  for (const n of names) { const [x, z] = m.spawns[n]; if (m.blocked(x, z)) { bad.push(`出生点 ${n} 被挡住`); continue; } R = reach(m, x, z); for (const e of m.exits) { let ok = false; m.each(e.x, e.z, e.w, e.d, k => { if (R[k]) ok = true; }); if (!ok) bad.push(`从 ${n} 走不到出口 ${e.to}`); } }
  assert.ok(R, '出生点全被挡住：' + bad.join('；'));
  for (const c of m.chests) { if (!near(m, R, c.x, c.z, 1.5)) bad.push('够不到宝箱 ' + c.id); const it = c.item.split('*')[0]; if (it !== 'gold' && !ITEMS[it]) bad.push('没有道具 ' + it); } for (const w of m.ways) if (!near(m, R, w.x, w.z, 2)) bad.push('够不到路碑'); for (const l of m.looks) if (!near(m, R, l.x, l.z, l.r)) bad.push('够不到 ' + l.text); for (const f of m.foes) { if (!GROUPS[f.g]) bad.push('没有敌群 ' + f.g); if (!near(m, R, f.x, f.z, .8)) bad.push(`敌人被困 ${f.g}@${f.x},${f.z}`); } for (const t of m.trigs) if (!near(m, R, t.x + t.w / 2, t.z + t.d / 2, 1.9)) bad.push('够不到触发点 ' + t.id);
  for (const k of new Set(m.props.map(p => p.k))) if (!new RegExp(`(^|[\\s,{])${k}(\\(|:)`, 'm').test(BUILD)) bad.push('没有摆件模型 ' + k);
  for (const e of m.exits) { if (!MAPS[e.to]) { bad.push('出口通向没有的地图 ' + e.to); continue; } const t = mapInfo(e.to); if (!t.spawns[e.at]) bad.push(`${e.to} 没有出生点 ${e.at}`); if (!t.exits.some(q => q.to === id)) bad.push(`${e.to} 回不来`); }
  if (m.ways.length && !m.spawns.way) bad.push('有路碑却没有 way 出生点'); assert.deepEqual(bad, []);
});
