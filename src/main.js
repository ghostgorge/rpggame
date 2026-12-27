import { Game } from './flow.js'; import { Explore } from './explore.js';
import { join } from './state.js'; import { STEPS } from './story/index.js';
window.JOIN = (S, L, lv) => { S.party = []; for (const k of L) { join(S, k, lv); S.heroes[k].lv = lv; join(S, k); } }; window.STEPS = STEPS; // 走查用
const g = window.G = new Game(); g.ex = new Explore(g); g.input.touch(document.getElementById('ui')); if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
if (!location.hash.includes('manual')) g.title();
