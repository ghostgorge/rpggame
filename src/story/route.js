import { mapInfo } from '../world/maps.js'; import { STORY } from './index.js';
/** 地图之间的路：从 a 到 b 下一步走哪个出口 */
export function nextExit(a, b, S) { const seen = new Set([a]), q = [[a, null]]; while (q.length) { const [m, first] = q.shift(); for (const e of mapInfo(m).exits) { if (seen.has(e.to) || (S && STORY.exit[m + '>' + e.to]?.(S))) continue; let ok = true; try { mapInfo(e.to); } catch { ok = false; } if (!ok) continue; const f = first || e; if (e.to === b) return f; seen.add(e.to); q.push([e.to, f]); } } return null; }
