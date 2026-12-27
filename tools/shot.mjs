// 截图工具：node tools/shot.mjs <脚本名或内联 JS> …（开发用）
import { createRequire } from 'node:module'; import { make } from './build.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , mode, js, out = 'shots/a.png', w = 1500, h = 900] = process.argv;
await make({ minify: false, ...(mode !== 'game' ? { entry: `src/dev/${mode}.js`, out: `shots/${mode}.html` } : {}) });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', m => ['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall') && console.log(m.type(), m.text().slice(0, 600))); p.on('pageerror', e => console.log('ERR', e.stack?.slice(0, 900)));
await p.goto('file://' + new URL('..', import.meta.url).pathname + (mode !== 'game' ? `shots/${mode}.html` : 'dist/index.html')); const v = await p.evaluate(js); if (v !== undefined) console.log(JSON.stringify(v)); await p.screenshot({ path: out }); await b.close();
