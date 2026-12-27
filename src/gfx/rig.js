// 像素立绘引擎：角色是带骨骼的三维模型，每秒 12 次渲染进一张低分辨率图集，再作为立牌放进场景。
// 好处：动作连贯、八个方向一致、外壳可以一片片剥落，不需要任何图片素材。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mk } from '../util.js';

const ATLAS = 2048, FPS = 12;
export const PPU = 36; // 每个世界单位多少像素

// ---------------------------------------------------------------- 模型用的着色器：四级色阶 + 冷暖偏移 + 边光
const VS = `attribute vec3 color; attribute float glow; varying vec3 vC,vN; varying float vG; varying vec2 vU;
void main(){ vC=color; vG=glow; vU=uv; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FS = `precision highp float; varying vec3 vC,vN; varying float vG; varying vec2 vU; uniform vec3 L; uniform sampler2D map; uniform float useMap;
void main(){ vec4 c=vec4(vC,1.); if(useMap>.5){ vec4 t=texture2D(map,vU); if(t.a<.5) discard; c=t; }
  vec3 n=normalize(gl_FrontFacing?vN:-vN); float d=dot(n,L)*.5+.5; float b=d>.8?1.16:d>.58?1.:d>.36?.78:.56;
  vec3 k=c.rgb*b*mix(vec3(.80,.82,1.12),vec3(1.04,1.,.94),smoothstep(.56,1.05,b)); float rim=step(.72,1.-n.z)*step(.1,n.y+n.x*.6); k+=rim*.10;
  gl_FragColor=vec4(vG>.5?c.rgb:clamp(k,0.,1.),vG>.5?.6:1.); }`;
const LDIR = new THREE.Vector3(-.45, .75, .6).normalize();
const baseMat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { L: { value: LDIR }, map: { value: null }, useMap: { value: 0 } }, side: THREE.DoubleSide });
const mapMat = tex => { const m = baseMat.clone(); m.uniforms.map.value = tex; m.uniforms.useMap.value = 1; m.uniforms.L.value = LDIR; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; };

// ---------------------------------------------------------------- 造型工具
const gc = new Map(), G = (k, f) => { if (!gc.has(k)) gc.set(k, f()); return gc.get(k); };
export const sph = (r = 1, a = 14, b = 10) => G(`s${r},${a},${b}`, () => new THREE.SphereGeometry(r, a, b));
export const cyl = (a, b, h, n = 10, open = false) => G(`c${a},${b},${h},${n},${open}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, open));
export const cone = (r, h, n = 8) => G(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
export const box = (w, h, d) => G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
export const cap = (r, h) => G(`p${r},${h}`, () => new THREE.CapsuleGeometry(r, h, 4, 10));
export const tor = (r, t, arc = Math.PI * 2, n = 16) => G(`t${r},${t},${arc},${n}`, () => new THREE.TorusGeometry(r, t, 6, n, arc));
export const lathe = (pts, n = 14, arc = Math.PI * 2) => G('l' + pts.join() + n + arc, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n, 0, arc));
export const dome = (r, a = 14, b = 8, th = Math.PI / 2) => G(`d${r},${a},${b},${th}`, () => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, th));
export const ico = (r, d = 0) => G(`i${r},${d}`, () => new THREE.IcosahedronGeometry(r, d));
/** 平面多边形拉伸（刀刃、翼膜、旗帜） */
export const poly = (pts, d = .03) => G('y' + pts.join() + d, () => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; });

const M4 = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(), COL = new THREE.Color();
/** 一个可动模型。j(名字, 父, x,y,z) 建关节；a(关节, 几何, 颜色, 位置, 旋转, 缩放, 发光) 加零件 */
export class Rig {
  constructor({ cell = [96, 96], foot = 10, ppu = PPU, pitch = .22, h = 1.7 } = {}) {
    this.root = new THREE.Group(); this.J = { root: this.root }; this.parts = {}; this.cell = cell; this.foot = foot; this.ppu = ppu; this.pitch = pitch; this.h = h; this.anims = {}; this.shells = []; this.data = {};
  }
  j(name, parent = 'root', x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.p0 = [x, y, z]; this.J[parent].add(g); this.J[name] = g; return this; }
  a(joint, geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, glow = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv1'); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    M4.compose(P.set(...p), Q.setFromEuler(E.set(...r)), typeof s === 'number' ? SC.set(s, s, s) : SC.set(...s)); g.applyMatrix4(M4);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), w = new Float32Array(n).fill(glow ? 1 : 0); COL.set(color); COL.getHex(); const [R, G2, B] = [parseInt(color.slice(1, 3), 16) / 255, parseInt(color.slice(3, 5), 16) / 255, parseInt(color.slice(5, 7), 16) / 255];
    for (let i = 0; i < n; i++) { c[i * 3] = R; c[i * 3 + 1] = G2; c[i * 3 + 2] = B; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('glow', new THREE.BufferAttribute(w, 1));
    (this.parts[joint] ||= []).push(g); return this;
  }
  /** 贴图零件（脸） */
  decal(joint, geo, tex, p = [0, 0, 0], r = [0, 0, 0], s = 1) { const g = geo.clone(), n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(n), 1)); const m = new THREE.Mesh(g, mapMat(tex)); m.position.set(...p); m.rotation.set(...r); typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s); this.J[joint].add(m); return m; }
  /** 外壳：单独的关节，剥落时隐藏并飞出碎片 */
  shell(name, parent, x, y, z) { this.j(name, parent, x, y, z); this.shells.push(name); return this; }
  done() { for (const [k, gs] of Object.entries(this.parts)) { const m = new THREE.Mesh(mergeGeometries(gs), baseMat); m.frustumCulled = false; this.J[k].add(m); gs.forEach(g => g.dispose()); } this.parts = null; this.root.traverse(o => { o.frustumCulled = false; }); return this; }
  reset() { for (const k in this.J) { const g = this.J[k], p = g.userData.p0; if (p) g.position.set(...p); g.rotation.set(0, 0, 0); g.scale.setScalar(1); } this.root.position.set(0, 0, 0); this.root.scale.setScalar(this.data.scale || 1); }
  r(k, x = 0, y = 0, z = 0) { const g = this.J[k]; if (g) g.rotation.set(x, y, z); }
  add(k, x = 0, y = 0, z = 0) { const g = this.J[k]; if (g) { g.rotation.x += x; g.rotation.y += y; g.rotation.z += z; } }
  m(k, x = 0, y = 0, z = 0) { const g = this.J[k]; if (g) { g.position.x += x; g.position.y += y; g.position.z += z; } }
  dispose() { this.root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
}

// ---------------------------------------------------------------- 图集
export class Atlas {
  constructor(renderer) {
    this.r = renderer; this.rt = new THREE.WebGLRenderTarget(ATLAS, ATLAS, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }); this.free = {}; this.x = 0; this.y = 0; this.row = 0;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -30, 30); this.queue = [];
  }
  alloc(w, h) { const k = w + 'x' + h; if (this.free[k]?.length) return this.free[k].pop(); if (this.x + w > ATLAS) { this.x = 0; this.y += this.row; this.row = 0; } if (this.y + h > ATLAS) { console.warn('图集满了'); return { x: 0, y: 0, w, h, bad: 1 }; } const c = { x: this.x, y: this.y, w, h }; this.x += w; this.row = Math.max(this.row, h); return c; }
  release(c) { if (!c.bad) (this.free[c.w + 'x' + c.h] ||= []).push(c); }
  draw(rig, cell, yaw, opt = {}) {
    const { r, cam } = this, ppu = opt.ppu || rig.ppu, W = cell.w / ppu / 2, H = cell.h / ppu, pitch = opt.pitch ?? rig.pitch, tgt = opt.rt || this.rt;
    cam.left = -W; cam.right = W; cam.bottom = 0; cam.top = H; cam.updateProjectionMatrix();
    const oy = opt.oy ?? -rig.foot / ppu; cam.rotation.set(-pitch, 0, 0); cam.position.set(opt.ox || 0, oy * Math.cos(pitch) + Math.sin(pitch) * 12, Math.cos(pitch) * 12 - oy * Math.sin(pitch)); // 视线过脚底
    const ry = rig.root.rotation.y; rig.root.rotation.y = ry + yaw; this.scene.add(rig.root);
    const old = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearAlpha(), sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; tgt.viewport.set(cell.x, cell.y, cell.w, cell.h); tgt.scissor.set(cell.x, cell.y, cell.w, cell.h); tgt.scissorTest = true; r.setRenderTarget(tgt); r.setClearAlpha(0); r.autoClear = false; r.clear(); r.render(this.scene, cam); r.setClearAlpha(cc); r.autoClear = ac; r.setRenderTarget(old); r.shadowMap.autoUpdate = sh; this.scene.remove(rig.root); rig.root.rotation.y = ry;
  }
}

// ---------------------------------------------------------------- 立牌材质
const HEAD = `uniform float uFlash,uGlow,uGhost,uDis,uSil; uniform vec3 uFlashC,uTintC,uOut,uGlowC; uniform vec4 uCell;`;
function spriteMat(atlas, o) {
  const m = new THREE.MeshLambertMaterial({ map: atlas.rt.texture, transparent: false, side: THREE.DoubleSide }); m.userData.u = o;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, o);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTilt; varying vec2 vQ;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,.62,.78);').replace('#include <uv_vertex>', '#include <uv_vertex>\nvQ=uv;')
      .replace('#include <project_vertex>', `vec3 bp=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float sx=length(modelMatrix[0].xyz), sy=length(modelMatrix[1].xyz); vec3 cr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
        vec3 ud=normalize(mix(vec3(0.,1.,0.),cu,uTilt)); vec3 tp=bp+cr*transformed.x*sx+ud*transformed.y*sy; vec4 mvPosition=viewMatrix*vec4(tp,1.); gl_Position=projectionMatrix*mvPosition;
        vec4 q=projectionMatrix*viewMatrix*vec4(bp+cr*transformed.x*sx+vec3(0.,transformed.y*sy,0.),1.); gl_Position.z=(q.z/q.w-.0004)*gl_Position.w;`);
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + HEAD + ' varying vec2 vQ; float gGlow; vec4 px(vec2 p){ if(p.x<0.||p.y<0.||p.x>=uCell.z||p.y>=uCell.w) return vec4(0.); return texture2D(map,(uCell.xy+floor(p)+.5)/' + ATLAS.toFixed(1) + '); }')
      .replace('#include <map_fragment>', `vec2 p=vQ*uCell.zw; vec4 c=px(p); gGlow=0.;
        if(c.a<.3){ float n=max(max(px(p+vec2(1.,0.)).a,px(p-vec2(1.,0.)).a),max(px(p+vec2(0.,1.)).a,px(p-vec2(0.,1.)).a)); if(n<.3||uOut.x<0.) discard; c=vec4(uOut,1.); }
        else if(c.a<.8) gGlow=1.;
        if(uDis>0.){ float h=fract(sin(dot(floor(p*.5),vec2(12.9898,78.233)))*43758.5453); if(h<uDis) discard; if(h<uDis+.12) gGlow=1.; }
        if(uGhost>0.&&mod(floor(p.x)+floor(p.y),2.)<uGhost) discard;
        diffuseColor.rgb=pow(c.rgb*uTintC,vec3(2.2))*.84;`)
      .replace('#include <emissivemap_fragment>', 'if(gGlow>.5) totalEmissiveRadiance+=diffuseColor.rgb*uGlow*uGlowC; totalEmissiveRadiance+=uFlashC*uFlash; ');
  };
  m.customProgramCacheKey = () => 'sprite1'; return m;
}
const silMat = atlas => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, uniforms: { map: { value: atlas.rt.texture }, uCell: { value: null }, uTilt: { value: 1 } },
  vertexShader: `varying vec2 vQ; void main(){ vQ=uv; vec3 bp=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float sx=length(modelMatrix[0].xyz), sy=length(modelMatrix[1].xyz); vec3 cr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); gl_Position=projectionMatrix*viewMatrix*vec4(bp+cr*position.x*sx+cu*position.y*sy,1.); vec4 q=projectionMatrix*viewMatrix*vec4(bp+cr*position.x*sx+vec3(0.,position.y*sy,0.),1.); gl_Position.z=(q.z/q.w-.0012)*gl_Position.w; }`,
  fragmentShader: `varying vec2 vQ; uniform sampler2D map; uniform vec4 uCell; void main(){ vec2 p=vQ*uCell.zw; if(texture2D(map,(uCell.xy+floor(p)+.5)/${ATLAS}.).a<.3) discard; gl_FragColor=vec4(.35,.5,.9,.38); }` });
const depthMat = atlas => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas.rt.texture, alphaTest: .3, side: THREE.DoubleSide }); return m; };

let serial = 0;
export class Actor {
  constructor(atlas, rig, { scale = 1, sil = false, shadow = true, tilt = 1 } = {}) {
    this.atlas = atlas; this.rig = rig; const [w, h] = rig.cell; this.cell = atlas.alloc(w, h); this.yaw = 0; this.anim = 'idle'; this.t = Math.random() * 3; this.acc = Math.random(); this.speed = 1; this.id = serial++; this.once = null; this.hidden = new Set(); this.quant = true;
    const W = w / rig.ppu, H = h / rig.ppu, g = new THREE.PlaneGeometry(W, H); g.translate(0, H / 2 - rig.foot / rig.ppu, 0); const u = g.attributes.uv.clone(); g.setAttribute('uv', u);
    this.u = { uFlash: { value: 0 }, uGlow: { value: 2.2 }, uGhost: { value: 0 }, uDis: { value: 0 }, uSil: { value: 0 }, uFlashC: { value: new THREE.Color(1, 1, 1) }, uTintC: { value: new THREE.Color(1, 1, 1) }, uGlowC: { value: new THREE.Color(1, 1, 1) }, uOut: { value: new THREE.Vector3(.09, .06, .1) }, uCell: { value: new THREE.Vector4(this.cell.x, this.cell.y, w, h) }, uTilt: { value: tilt } };
    this.mesh = new THREE.Mesh(g, spriteMat(atlas, this.u)); this.mesh.scale.setScalar(scale); this.mesh.frustumCulled = false; this.obj = new THREE.Group(); this.obj.add(this.mesh);
    if (shadow) { const dg = g.clone(), a = dg.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (this.cell.x + a.getX(i) * w) / ATLAS, (this.cell.y + a.getY(i) * h) / ATLAS); this.sh = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); this.sh.customDepthMaterial = depthMat(atlas); this.sh.castShadow = true; this.sh.scale.setScalar(scale); this.sh.frustumCulled = false; this.obj.add(this.sh); }
    if (sil) { const m = silMat(atlas); m.uniforms.uCell.value = this.u.uCell.value; this.sil = new THREE.Mesh(g, m); this.sil.scale.setScalar(scale); this.sil.renderOrder = 50; this.sil.frustumCulled = false; this.obj.add(this.sil); }
    this.draw();
  }
  /** 播一次动作，返回 Promise；onHit 在命中帧触发 */
  play(name, { hit, speed = 1, back = 'idle', hold = false } = {}) { const a = this.rig.anims[name]; if (!a) { hit?.(); return Promise.resolve(); } return new Promise(ok => { this.once = { a, hit, back, ok, hold, name }; this.anim = name; this.t = 0; this.speed = speed; this.acc = 1; }); }
  set(name) { if (this.anim !== name || this.once) { this.once?.ok(); this.once = null; this.anim = name; this.speed = 1; this.acc = 1; if (this.rig.anims[name]?.loop === false) this.t = 0; } }
  face(yaw) { this.yaw = yaw; }
  update(dt) {
    this.t += dt * this.speed; this.acc += dt * FPS; const o = this.once;
    if (o) { if (o.hit && this.t >= (o.a.hit ?? o.a.dur * .5)) { const f = o.hit; o.hit = null; f(); } if (this.t >= o.a.dur) { this.once = null; if (!o.hold) { this.anim = o.back; this.t = 0; } else { this.t = o.a.dur; this.speed = 0; } this.speed = o.hold ? 0 : 1; o.ok(); this.acc = 1; } }
    if (this.acc >= 1 && this.obj.visible) { this.acc = this.acc > 2 ? 0 : this.acc - 1; this.draw(); }
  }
  draw() { const R = this.rig; R.reset(); const a = R.anims[this.anim] || R.anims.idle; const t = this.quant ? Math.floor(this.t * FPS + .001) / FPS : this.t; a.f(R, a.loop === false ? Math.min(t, a.dur) : t, this); for (const s of R.shells) R.J[s].visible = !this.hidden.has(s); const y = this.quant ? Math.round(this.yaw / (Math.PI / 4)) * (Math.PI / 4) : this.yaw; this.atlas.draw(R, this.cell, y); }
  dispose() { this.obj.removeFromParent(); this.atlas.release(this.cell); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.sh?.geometry.dispose(); this.sh?.customDepthMaterial.dispose(); this.rig.dispose(); this.once?.ok(); }
}

/** 半身像：同一个模型拉近渲染，读回成画布（结果有缓存） */
export function portrait(atlas, rig, { w = 176, h = 192, ppu = 190, oy = .78, yaw = -.45, pose, ox = 0 } = {}) {
  const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); rig.reset(); (rig.anims[pose] || rig.anims.idle).f(rig, .4, {}); const sc = rig.data.scale || 1; if (sc < .9) { oy *= sc; ppu /= sc ** .5; } const hid = ['weapon', 'off'].map(n => rig.J[n]).filter(Boolean); hid.forEach(g => { g.visible = false; }); atlas.draw(rig, { x: 0, y: 0, w, h }, yaw, { ppu, oy, rt, pitch: .04, ox });
  const b = new Uint8Array(w * h * 4); atlas.r.readRenderTargetPixels(rt, 0, 0, w, h, b); rt.dispose(); hid.forEach(g => { g.visible = true; }); const c = mk(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), D = d.data, A = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : b[(j * w + i) * 4 + 3];
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = ((h - 1 - y) * w + i) * 4, t = (y * w + i) * 4; if (b[s + 3] > 60) { D[t] = b[s]; D[t + 1] = b[s + 1]; D[t + 2] = b[s + 2]; D[t + 3] = 255; } else { const j = h - 1 - y; if (A(i - 1, j) > 60 || A(i + 1, j) > 60 || A(i, j - 1) > 60 || A(i, j + 1) > 60) { D[t] = 24; D[t + 1] = 16; D[t + 2] = 26; D[t + 3] = 255; } } }
  x.putImageData(d, 0, 0); return c;
}
export const canvasTex = (c, near = true) => { const t = new THREE.CanvasTexture(c); t.magFilter = near ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = near ? THREE.NearestFilter : THREE.LinearFilter; t.generateMipmaps = false; return t; };
