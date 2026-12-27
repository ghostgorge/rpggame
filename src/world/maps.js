import { M1 } from './maps1.js'; import { M2 } from './maps2.js'; import { M3 } from './maps3.js'; import { M4 } from './maps4.js'; import { M5 } from './maps5.js'; import { carve } from './mapgen.js';
export const MAPS = { ...M1, ...M2, ...M3, ...M4, ...M5 };
const cache = new Map();
export function getMap(id) { if (!MAPS[id]) throw new Error('没有地图 ' + id); return carve(MAPS[id]()); }
export function mapInfo(id) { if (!cache.has(id)) cache.set(id, getMap(id)); return cache.get(id); }
