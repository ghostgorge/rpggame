// 界面基础件：元素、选择框、对话框、提示、转场
import { SK, TCOL } from '../data/skills.js'; import { ITEMS } from '../data/items.js'; import { setting } from '../state.js';
export const el = (cls = '', html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html instanceof Node) e.append(html); else if (html !== '') e.innerHTML = html; return e; };
export const ty = (t, sm) => t ? `<b class="ty${sm ? ' sm' : ''}" style="--c:${TCOL[t] || '#ccc'}">${t}</b>` : '';
export const tys = t => [].concat(t || []).map(x => ty(x)).join('');
export class UI {
  constructor(g) { this.g = g; this.root = document.getElementById('ui'); this.veil = el('veil'); this.root.append(this.veil); this.toasts = el('toasts'); this.root.append(this.toasts); this.busy = 0; }
  sfx(k) { this.g.audio?.sfx(k); }
  /** 通用选择：items = [{html, off, val, tip}]。返回 Promise<下标 | -1> */
  pick(box, items, { cols = 1, at = 0, back = true, onMove, keys, keep } = {}) {
    return new Promise(ok => {
      box.innerHTML = ''; let i = Math.max(0, Math.min(at, items.length - 1)); const E = items.map((it, k) => { const e = el('it' + (it.off ? ' off' : '') + (it.cls ? ' ' + it.cls : ''), it.html); box.append(e); e.onpointerenter = ev => { if (ev.pointerType === 'mouse') set(k, 1); }; e.onclick = ev => { ev.stopPropagation(); set(k, 1); go(); }; return e; });
      const set = (k, quiet) => { if (!items.length) return; E[i]?.classList.remove('on'); const ch = k !== i; i = k; E[i].classList.add('on'); E[i].scrollIntoView({ block: 'nearest' }); if (ch && !quiet) this.sfx('move'); onMove?.(items[i], i); };
      const done = v => { pop(); if (!keep) box.innerHTML = ''; ok(v); }, go = () => { if (!items.length) return; if (items[i].off) { this.sfx('no'); if (typeof items[i].off === 'string') this.toast(items[i].off); return; } this.sfx('ok'); done(i); };
      const pop = this.g.input.push((k, rep) => { const n = items.length; if (k === 'ok' && !rep) return go(); if ((k === 'back') && back) { this.sfx('back'); return done(-1); } if (keys?.[k]) { const r = keys[k](i); if (r !== undefined) done(r); return; } if (!n) return; if (k === 'up') set((i - cols + n * cols) % n >= 0 ? (i - cols < 0 ? (cols === 1 ? n - 1 : i) : i - cols) : i); else if (k === 'down') set(i + cols >= n ? (cols === 1 ? 0 : i) : i + cols); else if (k === 'left' && cols > 1) set((i - 1 + n) % n); else if (k === 'right' && cols > 1) set((i + 1) % n); }); if (items.length) set(i, 1); this.cancel = () => done(-1);
    });
  }
  toast(html, t = 2.4, cls = '') { const e = el('toast ' + cls, html); this.toasts.append(e); while (this.toasts.children.length > 5) this.toasts.firstChild.remove(); setTimeout(() => e.classList.add('go'), t * 1000); setTimeout(() => e.remove(), t * 1000 + 500); }
  got(id, n = 1) { if (id === 'gold') return this.toast(`<i class="coin"></i>${n} 金币`); this.toast(`${ITEMS[id].k === 'q' ? '◆' : '✦'} ${ITEMS[id].n}${n > 1 ? ' ×' + n : ''}`); }
  // ———— 对话
  /** 一段台词。写法：角色:表情|台词；|旁白 */
  parse(str) { return str.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => { const p = l.indexOf('|'); if (p < 0) throw new Error('台词缺少 | ：' + l); let who = l.slice(0, p), ex = '', name; const c = who.indexOf(':'); if (c >= 0) { ex = who.slice(c + 1); who = who.slice(0, c); } const a = who.indexOf('@'); if (a >= 0) { name = who.slice(a + 1); who = who.slice(0, a); } return { who, ex, name, s: l.slice(p + 1) }; }); }
  async say(str, o = {}) {
    if (!this.dlg) { const d = this.dlg = el('dlg'); d.innerHTML = '<div class="por"></div><div class="box"><div class="nm"></div><div class="tx"></div><i class="nx"></i></div>'; this.root.append(d); } const d = this.dlg, por = d.querySelector('.por'), nm = d.querySelector('.nm'), tx = d.querySelector('.tx'); this.busy++; d.classList.add('on');
    for (const L of this.parse(str)) { const c = L.who && this.g.cast(L.who); d.classList.toggle('nar', !L.who); nm.textContent = L.name || c?.name || ''; por.innerHTML = ''; if (c && !o.noface) { const f = this.g.portrait(L.who, L.ex || 'calm'); if (f) por.append(f); } d.classList.toggle('nopor', !por.firstChild); this.g.speak?.(L.who, true); await this.type(tx, L.s, L.who); this.g.speak?.(L.who, false); }
    this.busy--; if (!this.busy && !o.keep) d.classList.remove('on');
  }
  type(tx, s, who) {
    return new Promise(ok => { const cs = [...s], out = cs.map(c => `<span>${c === '\\' ? '<br>' : c}</span>`); tx.innerHTML = out.join(''); const sp = tx.children; let n = 0, t = 0, over = false, last = performance.now(), end = false; const nx = this.dlg.querySelector('.nx'); nx.classList.remove('on'); const V = [0, 26, 44, 80, 999][setting.text + 1] || 44; const pitch = who ? (who.charCodeAt(0) * 7 + who.charCodeAt(1) * 3) % 12 : 5;
      const tick = now => { if (end) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (this.g.input.held.skip) { if (over) return fin(); all(); } if (!over) { t += dt * V; while (n < sp.length && t >= 1) { const c = cs[n]; sp[n].className = 'v'; t -= /[，、]/.test(c) ? 4 : /[。！？…—]/.test(c) ? 7 : 1; if (n % 3 === 0 && !/[…，。！？]/.test(c) && who) this.g.audio?.blip(pitch); n++; } if (n >= sp.length) all(); } requestAnimationFrame(tick); };
      const all = () => { if (over) return; over = true; for (const c of sp) c.className = 'v'; nx.classList.add('on'); }, fin = () => { end = true; pop(); this.dlg.onclick = null; ok(); };
      const go = () => { if (!over) all(); else { this.sfx('page'); fin(); } }, pop = this.g.input.push((k, rep) => { if ((k === 'ok' || k === 'back') && !rep) go(); }); this.dlg.onclick = go; requestAnimationFrame(tick); });
  }
  /** 选项 */
  async ask(q, opts, o = {}) { if (q) { this.busy++; await this.say(q, { keep: 1 }); } const b = el('ask'); this.root.append(b); requestAnimationFrame(() => b.classList.add('on')); const i = await this.pick(b, opts.map(s => typeof s === 'string' ? { html: s } : s), { back: o.back ?? false, keep: 1 }); b.remove(); if (q) { this.busy--; if (!this.busy) this.dlg.classList.remove('on'); } return i; }
  /** 黑屏字幕：一行一行浮出来 */
  async card(lines, o = {}) { const c = el('card ' + (o.cls || '')); this.root.append(c); for (const l of [].concat(lines)) { const p = el('ln', l); c.append(p); await this.sleep(.05); p.classList.add('on'); await this.press(o.t ?? 1.6 + String(l).length * .06, o.auto); } if (!o.auto) await this.press(99); c.classList.add('go'); await this.sleep(.6); c.remove(); }
  chapter(n, t, s) { const c = el('chap', `<small>${n}</small><h2>${t}</h2><p>${s || ''}</p>`); this.root.append(c); this.sfx('chapter'); requestAnimationFrame(() => c.classList.add('on')); return this.press(3.4, 1).then(async () => { c.classList.remove('on'); await this.sleep(.8); c.remove(); }); }
  place(n, s) { this.plc?.remove(); const c = this.plc = el('place', `<h3>${n}</h3>${s ? `<p>${s}</p>` : ''}`); this.root.append(c); requestAnimationFrame(() => c.classList.add('on')); setTimeout(() => c.classList.remove('on'), 2800); setTimeout(() => c.remove(), 3600); }
  sleep(t) { return new Promise(r => setTimeout(r, t * 1000 * (this.g.input.held.skip ? .15 : 1))); }
  /** 等按键，或者到时间 */
  press(t, auto) { return new Promise(ok => { let d = 0; const f = () => { if (d) return; d = 1; pop(); clearTimeout(h); removeEventListener('pointerdown', f); ok(); }, pop = this.g.input.push((k, r) => { if (!r && (k === 'ok' || k === 'back' || k === 'skip')) f(); }), h = setTimeout(f, this.g.input.held.skip ? 60 : t * 1000); addEventListener('pointerdown', f); void auto; }); }
  fade(to, t = .5, c = '#000') { const v = this.veil; v.style.transition = `opacity ${t}s`; v.style.background = c; void v.offsetWidth; v.style.opacity = to; return this.sleep(t); }
  skHtml(id, u) { const s = SK[id]; return `<span class="n">${s.n}</span>${tys(s.t)}<em>${s.lock && !(u?.unlock) ? s.lock : s.sp}</em>`; }
}
