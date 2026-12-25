// 演員、道具、運鏡：座標沿用 1200（或 1600）×900 的畫面，換算成立體世界裡的位置
const HD = { busy: new Set(), spk: null, near: 0, hide: false, mx: 0 }
// ---------- 補間 ----------
const TWS = new Set(), still = () => FAST || window.__still
const tw = (ms, f, ease = t => t * t * (3 - 2 * t)) => still() ? (f(1), Promise.resolve()) : new Promise(r => { TWS.add({ t: 0, ms, f, ease, r }); f(0) })
const twTick = dt => { for (const o of [...TWS]) { o.t += dt * 1000; const u = Math.min(1, o.t / o.ms); try { o.f(o.ease(u)) } catch {} if (u >= 1) { TWS.delete(o); o.r() } } }
const spin_ = (a, b, k) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return a + d * k }
const unitAt = p => toPx(p).f / PXF                       // 那一點的 1 像素有多長
const wide = x => x < 0 ? x * (1 + HD.mx / 110) : x > W3.W ? W3.W + (x - W3.W) * (1 + HD.mx / 110) : x   // 畫面比較寬的時候，場外也要更遠
const deckY = x => { const t = (x - 180) / 840; return W3.deck.b - 8 - 300 * t * (1 - t) }
// ---------- 演員 ----------
const DOLLS = {}
class Actor {
  constructor(name, pose, x, y, H, { flip = false, z = 45, clip, base } = {}) {
    Object.assign(this, { name, x, y, H, flip, zi: z, clip, base, q: H * HT[name] / 500, pop: 1, on: false, side: 0 })
    const d = this.d = DOLLS[name] = DOLLS[name] || new Doll(name); d.root.traverse(o => { o.userData.keep = 1 }); d.lookT.set(0, 0, 0); d.look.set(0, 0, 0); d.jumpT = d.shakeT = d.walking = 0; d.talk = false; d.lv = 0; d.hug = null; for (const a of d.arms) if (a.pt) { a.pt.removeFromParent(); a.pt = null } if (d.held) { d.held.removeFromParent(); d.held = null } rig.add(d.root)
    this.el = el('act', { zIndex: z }); this.el.dataset.name = NAMES[name]; this.el.animate = (k, o) => { const f = Array.isArray(k) ? k[0] : k; if (f && 'opacity' in f) tw(420, t => { this.pop = .2 + .8 * t }); else this.jump(1); return { finished: Promise.resolve(), cancel() { } } }
    this.pose(pose); d.now.forEach((n, i) => { n.H.copy(d.at[i].H); n.b = d.at[i].b }); this.lay(); this.yaw = this.want(); d.root.rotation.y = this.yaw
  }
  has(p) { return !!(POSES[this.name] || {})[p] || p === 'b' }
  lay() { this.q = this.H * HT[this.name] / 500; const q = this.q; Object.assign(this.el.style, { left: this.x - 125 * q + 'px', top: this.y - 490 * q + 'px', width: 250 * q + 'px', height: 500 * q + 'px' }); this.place() }
  place() {
    const x = wide(this.x), y = this.y; let p; const D = W3.deck
    if (this.held) p = onZ(x, y, this.pz)
    else if (this.clip) { p = onZ(x, y, this.pz = W3.o.bush ? W3.o.bush[0].position.z - 1.3 : ground(x, this.clip).z); if (y < this.clip - 20 && p.y > 0) p.y = 0 }
    else if (this.base) p = onZ(x, y, ground(x, this.base).z)
    else if (D && x > 165 && x < 1035 && Math.abs(y - deckY(x)) < 15) { p = onZ(x, y, D.z + clamp((this.zi - 31) * .42, -.95, .95)); p.y = D.fn(p.x) }
    else p = ground(x, clamp(y, 455, 1400))
    this.pz = p.z; this.p = p; this.k = this.H / 5 * unitAt(p); this.d.root.position.copy(p); this.d.root.scale.setScalar(HTS[this.name] * this.k * this.pop)
  }
  want() { const p = this.p || V3(), cam_ = Math.atan2(-p.x, -p.z) * .55; return this.dir !== undefined ? this.dir : this.back ? Math.PI : cam_ + (this.flip ? -.36 : .36) }
  pose(p) { if (p !== 'b' && !(POSES[this.name] || {})[p]) { console.warn('no pose', this.name, p); return this } this.cur = p; this.back = p === 'b'; this.repose(); return this }
  repose() { const d = this.d, q = POSES[this.name][this.back ? 'n' : this.cur], m = a => a && [400 - a[0], a[1], -a[2]]; d.pose(this.back ? 'n' : this.cur); const L = this.flip ? m(q.R) : q.L, R_ = this.flip ? m(q.L) : q.R; d.at = d.hug || [d.hand(L, -1), d.hand(R_, 1)]; this.hs = this.flip ? 0 : 1; if (this.carry) { const i = (this.hh[0] < 200) !== this.flip ? 0 : 1, s = i ? 1 : -1; d.at[i] = { H: V3(s * 1.2, 2.05, .75), b: s * .3 } } if (this.h) this.hx() }
  paint(on) { for (const a of this.d.arms) { if (a.pt) a.pt.removeFromParent(); a.pt = null; if (!on) continue; const g = a.pt = G(); [['#E5605E', .2, .02, .15], ['#5B8FD6', -.16, .08, .17], ['#F7CF4A', .02, -.18, .16], ['#7DB65A', .1, .2, .1]].forEach(([c, x, y, r]) => g.add(at(ball(r, c, 'gloss', 1, 1, .7), x, y, .2), at(ball(r * .8, c, 'gloss'), -x * .8, -y, -.14))); g.traverse(o => { o.userData.keep = 1 }); a.hold.add(g) } return this }
  hug(on) { this.d.hug = on ? [{ H: V3(-.62, 1.72, 1.5), b: -.25 }, { H: V3(.62, 1.55, 1.55), b: .25 }] : null; this.repose(); return this }
  five(y) { const s = this.flip ? -1 : 1; this.d.hug = [0, 1].map(i => { const e = i ? 1 : -1; return e === s ? { H: V3(e * .28, y, 1.55), b: e * .25 } : { H: V3(e * 1.08, 1.12, .14), b: e * .22 } }); this.repose(); return this }
  mouth(m) { this.d.lv = m } talk(on) { this.d.talk = on; this.on = on; if (!on) this.d.lv = 0; HD.spk = on ? this : HD.spk === this ? null : HD.spk }
  async walk(x, y = this.y, ms, f) {                // f(x) 給路面高度（過橋用）
    const x0 = this.x, y0 = this.y, d = Math.hypot(x - x0, y - y0); ms = ms || 350 + d * 2.6; const id = run; if (Math.abs(x - x0) > 40 && this.face !== false) { const w = x < x0; if (w !== this.flip) { this.flip = w; this.repose() } }
    const a = this.p.clone(); this.x = x; this.y = f ? f(x) : y; this.place(); const b = this.p.clone(); this.x = x0; this.y = y0; if (this.face !== false && !this.clip) { this.dir = Math.atan2(b.x - a.x, (b.z - a.z) * .8 + 1.2) } if (!this.clip) this.d.walking = 1; this.d.pace = clamp(d / ms * 5, .7, 1.5); const tk = this.tk = {}
    await tw(ms, t => { if (this.tk !== tk) return; this.x = x0 + (x - x0) * t; this.y = f ? f(this.x) : y0 + (y - y0) * t; this.lay() }, t => t < .5 ? t * .96 + .08 * t * t : 1 - (1 - t) * .96 - .08 * (1 - t) * (1 - t)); live(id); if (this.tk !== tk) return; this.d.walking = 0; this.dir = undefined; this.x = x; this.y = f ? f(x) : y; this.lay()
  }
  to(x, y, o = {}) { if (!this.held) { this.tk = null; this.d.walking = 0; this.dir = undefined } this.x = x; this.y = y; if (o.flip !== undefined && o.flip !== this.flip) { this.flip = o.flip; this.repose() } if (o.H) this.H = o.H; if (o.z) this.zi = o.z; if ('base' in o) this.base = o.base; this.lay(); return this }
  jump(n = 2) { if (!still()) this.d.jumpT = .33 * n; return this }
  shake() { if (!still()) this.d.shakeT = .45; return this }
  hold(id, x, y, w) { this.drop(); const g = this.h = model(id); this.hh = [x, y, w / 400]; this.d.lift.add(g); this.d.held = g; this.carry = id === 'lantern'; this.hx(); if (this.carry) this.repose(); return this }
  hx() { const [x, y, s] = this.hh; this.h.position.set((this.flip ? 200 - x : x - 200) / 100, (500 - y) / 100, this.carry ? .8 : 1.28); this.h.scale.setScalar(s) }
  drop() { if (this.h) this.h.removeFromParent(); this.h = this.d.held = null; if (this.carry) { this.carry = 0; this.repose() } return this }
  handPx(i = this.hs) { this.d.root.updateMatrixWorld(true); return toPx(this.d.arms[i].hold.getWorldPosition(V3())) }
  headPx() { this.d.root.updateMatrixWorld(true); return toPx(this.d.head.getWorldPosition(V3())) }
  off() { this.tk = null; this.drop(); this.el.remove(); if (this.d.owner === this || A[this.name] === this) rig.remove(this.d.root); if (HD.spk === this) HD.spk = null; if (A[this.name] === this) delete A[this.name] }
  tick(dt, T) {
    this.yaw = spin_(this.yaw, this.want(), Math.min(1, dt * 7)); this.d.root.rotation.y = this.yaw; if (this.pop < 1) this.place(); const L = this.d.lookT, s = HD.spk
    if (s && s !== this && !this.back && !this.d.walking && s.p) { let a = Math.atan2(s.p.x - this.p.x, s.p.z - this.p.z + 5) - this.yaw; a = spin_(0, a, 1); L.set(clamp((this.H * HT[this.name] - s.H * HT[s.name]) * .0011, -.22, .22), clamp(a, -.62, .62), 0) } else L.set(0, this.back || this.d.walking ? 0 : -this.yaw * .45, 0)
    this.d.tick(dt * (this.d.walking ? this.d.pace || 1 : 1), T)
  }
}
function put(name, pose, x, y, H, o) { if (A[name]) A[name].off(); const a = A[name] = new Actor(name, pose, x, y, H, o); a.d.owner = a; return a }
const face = (o) => Object.entries(o).forEach(([k, p]) => A[k] && A[k].pose(p))

// ---------- 道具：立體模型縮到跟原本小圖一樣的外框 ----------
function pimg(id, to) { const i = new Image(); i.alt = ''; i.draggable = false; i.className = 'pi'; i.src = b64(PROP[id][0]); to.append(i); return i }
function model(id) { const g = MODEL[id](), P = PROP[id], w = new THREE.Group(), i = new THREE.Group(); i.add(g); w.add(i); if (id !== 'wind') g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(V3()), s = b.getSize(V3()), k = Math.min(P[4] / 100 / s.y, P[3] / 100 / s.x * 1.12); i.scale.setScalar(k); i.position.set((P[1] + P[3] / 2 - 200) / 100 - c.x * k, (230 - P[2] - P[4] / 2) / 100 - c.y * k, 0); w.dep = s.z * k; w.flat = g.flat; w.src = g; return w }
function prop(key, id, x, y, w, { z = 50, r = 0, on = '' } = {}) {
  if (X[key]) X[key].off(); const p = PROP[id], d = el('prop', { zIndex: z }), g = model(id), h = new THREE.Group(); h.add(g); rig.add(h); g.rotation.z = -r * Math.PI / 180
  const o = X[key] = {
    key, id, el: d, x, y, w, g, h, on: on || (z >= 560 ? 'near' : ''), sc: 1, zi: z,
    place() {
      const s = o.w / 400, X_ = wide(o.x), by = o.y + (p[2] + p[4] - 230) * s; let z_; const at_ = o.held && o.on !== 'rail' ? 'near' : o.on
      if (at_ === 'near') z_ = atT(X_, o.y, 15).z; else if (at_ === 'wall') z_ = W3.wallZ + .03 + (o.dz || 0); else if (at_ === 'rail') z_ = W3.deck.front + .3 + (o.dz || 0)
      else { z_ = ground(X_, Math.max(by, 470)).z; for (const a of Object.values(A)) if (o.zi >= 40 && !a.held && Math.abs(a.x - o.x) < o.w * .3 + a.H * .2 && a.y > by - 50 && a.p.z + 1.6 * a.k > z_) z_ = a.p.z + 1.7 * a.k }
      const P = onZ(X_, o.y, z_), u = o.w / 4 * unitAt(P); h.position.copy(P); h.scale.setScalar(u * o.sc); if (!at_ && by > 560 && !o.held) h.position.z -= g.dep * u * .3; const nr = at_ === 'near'; if (nr !== o.nr) { o.nr = nr; g.traverse(m => { if (m.isMesh) m.castShadow = !nr }) } if (o.light) o.light.position.copy(P).add(V3(0, 0, .6))
    },
    to(x, y, w2) { o.x = x; o.y = y; if (w2) o.w = w2; const s = o.w / 400; Object.assign(d.style, { left: x + (p[1] - 200) * s + 'px', top: y + (p[2] - 230) * s + 'px', width: p[3] * s + 'px', height: p[4] * s + 'px' }); o.place(); return o },
    off() { d.remove(); h.removeFromParent(); if (o.light) o.light.userData.i = 0; if (X[key] === o) delete X[key] },
    async fly(x2, y2, ms = 700, w2) { const id_ = run, a = [o.x, o.y, o.w]; w2 = w2 || o.w; await tw(ms, t => o.to(lerp(a[0], x2, t), lerp(a[1], y2, t), lerp(a[2], w2, t))); live(id_) },
    pop() { tw(420, t => { o.sc = t < .7 ? .3 + t / .7 * .85 : 1.15 - (t - .7) / .3 * .15; o.place() }, t => t); return o },
    plane(v, dz = 0) { o.on = v; o.dz = dz; o.place(); return o },
    glow(i = 1) { o.light = glowAt(h.position.clone(), 10, i); o.light.userData.force = .7; o.place(); return o }
  }
  d.onpointerenter = null; return o.to(x, y)
}
const layer = (n, on) => { if (W3.layers[n]) W3.layers[n].visible = on }
const objs = (k, on) => { (W3.o[k] || []).forEach(o => { o.visible = on }); stage.querySelectorAll(`[data-o=${k}]`).forEach(e => { e.style.display = on ? '' : 'none' }) }
function tint(c, a, ms = 900) { const t = $('veil'); t.style.transitionDuration = (FAST ? 0 : ms) + 'ms'; void t.offsetWidth; if (c) t.style.background = c; t.style.opacity = a; return wait(ms) }
const dusk = a => { todTo = a ? 1 : 0; if (still()) { todK = todTo; setTod(); sunTo() } return wait(1000) }
const light = (x, y, i = 1.2, r = 11) => { const l = glowAt(onZ(x, y, (W3.deck ? W3.deck.front : ground(x, 700).z) + 1.2), r, i); l.userData.force = 1; return l }
function rope3() { const a = ground(868, 575), b = ground(828, 905), g = new THREE.Group(); for (let i = 0; i < 16; i++) { const p = a.clone().lerp(b, i / 16), q = a.clone().lerp(b, (i + 1.02) / 16); g.add(tube([[p.x, .1, p.z], [q.x, .1, q.z]], .17, i % 2 ? '#2B2320' : '#F6C23A', 'gloss', 2)) } rig.add(g); return { remove() { g.removeFromParent() } } }

// ---------- 換景 ----------
async function scene_(id) {
  Object.values(A).forEach(a => a.off()); Object.values(X).forEach(o => o.off()); A = {}; X = {}; HD.busy.clear(); HD.spk = null; TWS.clear()
  Toy.open(id, true); stage = Toy.stage; eggs(false); caption('', ''); const r = run; await Toy.ready(); live(r); tint('', 0, 500).catch(() => { })
}
const eggs = on => { Toy.eggs = on }

// ---------- 可以點的東西：3D 物件投影成透明的點擊區 ----------
const SVGN = 'http://www.w3.org/2000/svg'
function boxPx(o) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const v = V3(), add = m => { const p = toPx(v.applyMatrix4(m)); a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); d = Math.max(d, p.y) }
  o.obj.updateWorldMatrix(true, true); if (o.box) { const [w, h] = o.box, q = o.c || [0, 0, 0]; for (const i of [-1, 1]) for (const j of [-1, 1]) add((v.set(q[0] + i * w / 2, q[1] + j * h / 2, q[2]), o.obj.matrixWorld)) }
  else o.obj.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const q = g.boundingBox; for (const x of [q.min.x, q.max.x]) for (const y of [q.min.y, q.max.y]) for (const z of [q.min.z, q.max.z]) add((v.set(x, y, z), m.matrixWorld)) })
  return { x: a, y: b, w: c - a, h: d - b }
}
const poly = p => `<path class="hit" d="M${p.map(q => q.map(v => Math.round(v)).join(' ')).join(' L')} Z" fill="transparent"></path>`
function proxies() {
  const W = W3.W, box = $('hits'); box.innerHTML = ''; box.setAttribute('viewBox', `0 0 ${W} 900`); const add = (o, h, ob) => { const g = document.createElementNS(SVGN, 'g'); g.dataset.o = o; g.innerHTML = h; box.append(g); if (ob) { ob.px = g; g.obj3 = ob } g.animate = (k, op) => anim3(ob && ob.obj, k, op); return g }
  if (!W3.room) {
    add('sky', poly([[0, 0], [W, 0], [W, 900], [0, 900]])); const sk = [], H = -W3.far; for (let i = 0; i <= 24; i++) { let m = 900; for (let z = H; z > -140; z -= 3) { const x = (i / 24 - .5) * W / PXF * -z / CP; m = Math.min(m, toPx(V3(x, hillH(x, z), z)).y) } sk.push([i / 24 * W, m]) }
    add('mtn', poly([...sk, [W, 900], [0, 900]])); const hy = toPx(V3(0, 0, -W3.far - 3)).y; add('ground', poly([[0, hy], [W, hy], [W, 900], [0, 900]]))
    if (W3.river) { const z0 = W3.shore ?? ground(600, 900).z, z1 = -W3.far, L = [], R_ = []; for (let i = 0; i <= 14; i++) { const z = lerp(z0, z1, i / 14), a = toPx(V3(lineAt(W3.river[0], z), 0, z)), b = toPx(V3(lineAt(W3.river[1], z), 0, z)); L.push([a.x, a.y]); R_.unshift([b.x, b.y]) } add('river', poly([...L, ...R_])) }
  }
  const vis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true }, O = W3.objs.filter(o => o.o === 'broken' || o.o === 'ball' || o.o === 'bush' || vis(o.obj)).map((o, i) => { const p = V3(); o.obj.getWorldPosition(p); return { o, i, z: p.z + (/door|window|chimney|sstar|puppet|leaf|hole|honey|dimlamp|lantern|broken|curtain/.test(o.o) ? 3 : 0) + (o.o === 'wall' ? -200 : o.o === 'floor' ? -120 : o.o === 'board' ? -40 : /rug/.test(o.o) ? -20 : o.o === 'wind' ? -8 : 0) } }).sort((a, b) => a.z - b.z || a.i - b.i)
  for (const { o } of O) {
    const b = boxPx(o), g = add(o.o, '', o); let { x, y, w, h } = b; if (o.r && w < o.r * 2) { x -= (o.r * 2 - w) / 2; w = o.r * 2 } if (o.r && h < o.r * 2) { y -= (o.r * 2 - h) / 2; h = o.r * 2 } if (w > W || h > 900 || y + h > 900) { const x2 = Math.min(W, x + w), y2 = Math.min(900, y + h); x = Math.max(0, x); y = Math.max(0, y); w = Math.max(1, x2 - x); h = Math.max(1, y2 - y) } g.innerHTML = o.o === 'bridge' ? poly([...Array(13)].map((_, i) => { const p = W3.deck.P(i / 12), q = toPx(p.setZ(W3.deck.front)); return [q.x, q.y - 40 * W3.deck.k] }).concat([...Array(13)].map((_, i) => { const p = W3.deck.P(1 - i / 12), q = toPx(p.setZ(W3.deck.front)); return [q.x, q.y + 26 * W3.deck.k] }))) : `<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * .3}" fill="transparent"></rect>`
  }
}
setInterval(() => { for (const o of W3.objs) if (o.px && o.px.isConnected && /cloud|bee/.test(o.o)) { const b = boxPx(o), r = o.px.firstChild, m = o.r ? Math.max(0, o.r - b.w / 2) : 0; r.setAttribute('x', b.x - m); r.setAttribute('y', b.y - m); r.setAttribute('width', b.w + 2 * m); r.setAttribute('height', b.h + 2 * m) } }, 350)
// 原本 2D 的動畫指令（位移、旋轉、縮放）套到 3D 物件上
const AN = new Map()
const rdT = s => { const o = { x: 0, y: 0, r: 0, sx: 1, sy: 1 }; (s || '').replace(/(\w+)\(([^)]*)\)/g, (_, f, a) => { const v = a.split(',').map(parseFloat); if (f === 'translate') { o.x += v[0]; o.y += v[1] || 0 } else if (f === 'translateX') o.x += v[0]; else if (f === 'translateY') o.y += v[0]; else if (f === 'rotate') o.r += v[0]; else if (f === 'scale') { o.sx *= v[0]; o.sy *= v[1] ?? v[0] } else if (f === 'scaleX') o.sx *= v[0]; else if (f === 'scaleY') o.sy *= v[0]; else if (f === 'skewX') o.r -= v[0] * .5 }); return o }
function anim3(obj, kf, op) {
  const ms = typeof op === 'number' ? op : op.duration || 600; if (!obj || still()) return { finished: Promise.resolve(), cancel() { }, onfinish: null }
  const K = kf.map((k, i) => ({ t: k.offset ?? null, ...rdT(k.transform) })), n = K.length; K[0].t ??= 0; K[n - 1].t ??= 1; for (let i = 1; i < n; i++) if (K[i].t === null) { let j = i; while (K[j].t === null) j++; const a = K[i - 1].t, d = (K[j].t - a) / (j - i + 1); for (let q = i; q < j; q++) K[q].t = a + d * (q - i + 1) }
  let done; const p = new Promise(r => { done = r }); AN.set(obj, { K, ms: ms * (op.iterations || 1), n: op.iterations || 1, t: 0, done, lin: op.easing === 'linear' }); return { finished: p, cancel() { AN.delete(obj); done() } }
}
const undo = []
function anUndo() { for (const [o, p, r, s] of undo) { o.position.copy(p); o.rotation.z = r; o.scale.copy(s) } undo.length = 0 }
function anTick(dt) {
  const ws = V3(), wp = V3(); for (const [o, a] of AN) { a.t += dt * 1000; if (a.t >= a.ms) { AN.delete(o); a.done(); continue } let u = a.t / a.ms * a.n % 1; if (!a.lin) u = u * u * (3 - 2 * u); let i = 0; while (i < a.K.length - 2 && a.K[i + 1].t < u) i++; const A_ = a.K[i], B = a.K[i + 1], f = clamp((u - A_.t) / (B.t - A_.t || 1), 0, 1), g = k => lerp(A_[k], B[k], f)
    undo.push([o, o.position.clone(), o.rotation.z, o.scale.clone()]); (o.parent || o).getWorldScale(ws); o.getWorldPosition(wp); const m = unitAt(wp) / (ws.x || 1); o.position.x += g('x') * m; o.position.y -= g('y') * m; o.rotation.z -= g('r') * Math.PI / 180; o.scale.x *= g('sx') || .01; o.scale.y *= g('sy') || .01 }
}
// ---------- 每一格 ----------
function camMind() {
  const nr = Object.values(X).some(o => o.on === 'near' || o.held), lock = HD.busy.size > 0 || nr || document.body.className !== 'play' || !!stage.querySelector('.view,.ask,.lampo,.vote'), s = HD.spk; CAM.lock = lock; if (lock) { CAM.focP = null; return }
  const c = CAM.to; if (s && s.p) { const h = s.p.clone().add(V3(0, 3 * s.k * HT[s.name], 0)), q = toPx(h); c.px = lerp(W3.W / 2, clamp(q.x, 0, W3.W), .42); c.py = lerp(450, clamp(q.y, 200, 620), .34); c.zoom = .17; c.az = clamp((q.x - W3.W / 2) / W3.W, -.5, .5) * -.16; (CAM.tgt ||= h.clone()).lerp(h, .06); CAM.focP = s.p } else { c.zoom = .035; c.px = W3.W / 2; c.py = 450; c.az = 0; CAM.focP = null }
}
let last = 0, slow = 0, fast = 0, seen_ = 0, bad = 0
function step3(dt) { anUndo(); twTick(dt); if (stage) camMind(); if (HD.box !== HD.box0) { HD.box0 = HD.box; size3d(HD.box) } const t0 = T3; frame3d(dt); for (const a of Object.values(A)) a.tick(dt, T3); anTick(dt); for (const o of Object.values(X)) if (o.el.classList.contains('grab') && !o.held) o.h.rotation.z = Math.sin(T3 * 4.2) * .045; else o.h.rotation.z = 0 }
const pxMax = () => [3.2e6, 2.3e6, 1.5e6, 9e5][W3.q]
function reso() { const r = cv.parentElement.getBoundingClientRect(), a = r.width * r.height; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(pxMax() / a)); dpr = Math.max(.6, dpr) }
function setTier(q) { W3.q = q; tier(q); reso(); if (HD.box) size3d(HD.box) }
function loop(now) {
  requestAnimationFrame(loop); if (document.hidden || window.__noloop || !rig) { last = now; return } const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; step3(dt); draw3d(dt)
  // 跑不動就自動降畫質：先關柔影，再降解析度
  if (raw < .4) { HD.fps = lerp(HD.fps || 1 / raw, 1 / Math.max(raw, .004), .04); seen_++; if (raw > .03) bad++; if (seen_ >= 70) { if (bad > 34 && W3.q < 3 && !HD.fix) { setTier(W3.q + 1); try { localStorage.setItem('lawhd.q', W3.q) } catch { } } seen_ = bad = 0 } }
}
function boot3() {
  boot3d(); passes.dofOn = 1; let q = 0; try { q = Math.max(0, (+localStorage.getItem('lawhd.q') || 0) - (Math.random() < .2 ? 1 : 0)) } catch { } const u = new URLSearchParams(location.search).get('q'); if (u) { q = +u; HD.fix = 1 } W3.q = q; tier(q); reso(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); let n = 9; try { n = +sessionStorage.getItem('lost') || 0; sessionStorage.setItem('lost', n + 1); localStorage.setItem('lawhd.q', Math.min(3, W3.q + 1)) } catch { } if (n < 3) location.reload() }); requestAnimationFrame(loop)
}
// ---------- 點點看：把角色放進場景 ----------
const FREE = {
  map: [['ox', 'h', 803, 885, 320], ['bear', 'h', 425, 795, 265], ['rabbit', 'n', 628, 800, 265], ['fox', 'h', 985, 800, 265, 1], ['pig', 'n', 1130, 760, 240, 1]], s1: [['ox', 'f', 1085, 880, 290, 1], ['pig', 'f', 395, -1, 270], ['turtle', 'w', 548, -1, 270, 0, 33], ['bear', 'f', 706, -1, 270, 1, 32], ['sheep', 's', 930, -1, 270, 1, 30]], s2: [['monkey', 'k', 300, 810, 400], ['ox', 'h', 650, 850, 380], ['sheep', 'c', 960, 810, 400, 1]],
  s3: [['pig', 'h', 430, 810, 370], ['bear', 'h', 990, 830, 380, 1]], s4: [['elephant', 'u', 265, 800, 330], ['deer', 'w', 1030, 905, 370, 0, 25, 830], ['ox', 't', 760, 870, 340]], s5: [['rabbit', 'p', 235, 850, 390], ['fox', 'w', 1000, 850, 390, 1]], s6: [['deer', 'b', 300, 808, 330], ['rabbit', 'b', 560, 742, 330, 0, 30, 0, 808], ['turtle', 'b', 810, 688, 330, 0, 30, 0, 808], ['ox', 'h', 1060, 860, 340, 1]],
  s7: [['rabbit', 'v', 650, 855, 380], ['bear', 'v', 860, 860, 380, 1], ['ox', 'h', 400, 870, 360]], s8: [['owl', 'n', 175, 850, 420], ['ox', 'h', 960, 870, 380, 1], ['sheep', 'w', 1110, 850, 330, 1]],
  end: [['elephant', 'h', 185, 790, 265], ['bear', 'h', 425, 795, 265], ['rabbit', 'h', 628, 800, 265], ['fox', 'h', 985, 800, 265, 1], ['pig', 'h', 1175, 795, 265, 1], ['sheep', 'h', 1350, 795, 265, 1], ['owl', 'h', 1512, 795, 265, 1], ['monkey', 'h', 305, 885, 235], ['deer', 'h', 528, 890, 215], ['turtle', 'h', 1082, 888, 265, 1], ['ox', 'l', 803, 885, 320]],
}
async function freeCast(id) {
  const L = FREE[id] || [], r = run; await loadCast(L.map(l => l[0])); if (r !== run) return; const fp = (o, p, x, y, w, q) => { const e = prop('f' + W3.objs.length, p, x, y, w, q); reg(o, e.h, { r: 40 }) }
  for (const [n, p, x, y, H, flip, z, clip, base] of L) put(n, p, x, y < 0 ? deckY(x) : y, H, { flip: !!flip, z: z || 45, clip: clip || undefined, base: base || undefined })
  if (id === 's1') A.pig.hold('pumpkin', 205, 345, 190); if (id === 's3') { fp('pumpkin', 'pumpkin', 215, 790, 250); fp('honey', 'honey', 640, 800, 140) } if (id === 's6') { fp('stool', 'stoolM', 560, 702, 188); fp('stool', 'stoolH', 810, 702, 188) } if (id === 's8') { fp('lantern', 'lantern', 700, 760, 170) } if (id === 'end') W3.big.forEach(b => b.set(true)); if (id === 's5') { layer(1, true) }
}
// 關窗：窗扇轉回來，窗簾停下
function shutSash() { const s = W3.sash; if (!s) return; const a = s.o.rotation.y, z = s.o.position.z; tw(600, t => { s.o.rotation.y = lerp(a, -Math.PI, t); W3.wind = 1 - t; s.o.position.z = lerp(z, s.z + .3, t) }) }
const front = on => { if (W3.layers.front) W3.layers.front.visible = on; proxies() }
