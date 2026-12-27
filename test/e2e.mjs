// 实机冒烟：在真浏览器里从标题开新游戏，自动打完序章，走出酒馆，打开菜单。先 npm run build
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const lib = readFileSync(new URL('e2e-lib.js', import.meta.url), 'utf8'), f = join(mkdtempSync(join(tmpdir(), 'jx-')), 'run.js');
writeFileSync(f, lib + `
G.set.q = 0; G.set.qlock = 1; fast(); await begin(); let R = 0, H = 0; const w = setInterval(() => { if (G.bv?.b) { R = G.bv.b.round; H = G.bv.b.over || H; } }, 200);
await bot(() => G.S.m === 'c1_wake' && !G.busy && !G.ex.frozen, 85, { n: '序章' }); clearInterval(w); await log('序章打完：' + R + ' 回合，' + H); await sleep(.5); await shot('e2e_wake'); if (G.fx.fade < .9) throw new Error('黑屏');
G.openMenu(); await sleep(.6); await shot('e2e_menu'); if (!document.querySelector('.menu')) throw new Error('菜单没有打开'); await log('通过');`);
const out = execFileSync('node', [fileURLToPath(new URL('../tools/play.mjs', import.meta.url)), f, '640', '360'], { encoding: 'utf8', env: { ...process.env, NOBUILD: '1' } }); console.log(out); if (!/通过/.test(out) || !/错误数 0/.test(out)) process.exit(1);
