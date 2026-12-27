import { Game } from './flow.js'; import { Explore } from './explore.js';
const g = window.G = new Game(); g.ex = new Explore(g); g.input.touch(document.getElementById('ui')); if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
if (!location.hash.includes('manual')) g.title();
