const unb64 = s => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer }
// 會動的角色：頭、手、腳、尾巴、表情分開
const HTS = { ox: 1, rabbit: .96, fox: .94, bear: 1.2, monkey: .9, pig: .95, sheep: .92, deer: 1.06, turtle: .66, owl: .82, elephant: 1.36 }
let POSES = {}; const CAST = {}
const loadCast = l => Promise.all(l.map(async n => { if (CAST[n]) return; const j = await fetch(`cast_${n}.json`).then(r => { if (!r.ok) throw Error(n); return r.json() }); CAST[n] = { j, b: unb64(j.bin) }; j.bin = null }))
// 手臂：沿著曲線的管子，末端是有拇指的圓手
function Arm(cfg, side, group) {
  const w = cfg.w * .01, NS = 16, frac = cfg.frac || 0, wing = cfg.wing, S = V3(side * cfg.sh[0] * .01, cfg.sh[1] * .01, wing ? 0 : .06), parts = []
  const prof = (u, sl) => { if (sl) { const t = u / frac, cuff = Math.exp(-Math.pow((t - .93) / .075, 2)) * w * .1; const end = t > .985 ? 0 : 1; return (w * (.57 - .02 * t) + w * .1 * Math.sin(t * 2.6) + cuff) * (t < .04 ? .55 + 11 * t : 1) * (end || .82) } if (wing) return w * (.5 + .75 * Math.sin(Math.min(1, u * 1.05) * 2.6)) * (u > .86 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - .86) / .15, 2))) : 1); const h = (u - 1.0) / .2, hand = Math.abs(h) < 1 ? w * .6 * Math.sqrt(1 - h * h) : 0; return Math.max(u < 1 ? w * (.47 - .1 * smooth(u, .3, .9)) : 0, hand, u > 1.19 ? 0 : .001) }
  const mk = (u0, u1, n, color, kind, sl, pat) => { const g = new THREE.BufferGeometry(), N = (n + 1) * (NS + 1), uv = new Float32Array(N * 2), ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= NS; j++) { uv.set([lerp(u0, u1, i / n), j / NS], (i * (NS + 1) + j) * 2); if (i < n && j < NS) { const a = i * (NS + 1) + j, b = a + NS + 1; ix.push(a, a + 1, b, b, a + 1, b + 1) } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(V3(), 9); const m = M(g, mat(color, kind, { side: 1, pat })); m.frustumCulled = false; group.add(m); parts.push({ g, uv, sl }) }
  mk(Math.max(0, frac - .12), wing ? 1 : 1.2, wing ? 16 : 22, cfg.skin, 'clay', false); if (cfg.sleeve) mk(0, frac, 12, cfg.sleeve, cfg.wool ? 'wool' : 'clay', true, cfg.pat === 'plaid' ? 'plaid2' : undefined)
  const thumb = wing ? null : ball(w * .23, cfg.skin, 'clay', 1, 1.25, 1); if (thumb) group.add(thumb)
  const hold = new THREE.Group(); group.add(hold); const A = V3(), B = V3(), C = V3(), T = V3(), q = V3(), n1 = V3(), n2 = V3(), a = {}
  const cu = (u, o) => { const k = Math.min(u, 1), i = 1 - k; o.set(0, 0, 0).addScaledVector(S, i * i).addScaledVector(q, 2 * i * k).addScaledVector(a.H, k * k); T.set(0, 0, 0).addScaledVector(S, -2 * i).addScaledVector(q, 2 * i - 2 * k).addScaledVector(a.H, 2 * k).normalize(); if (u > 1) o.addScaledVector(T, (u - 1) * a.len); return o }
  a.H = V3(side * 1.08, 1.12, .1); a.len = 1.3
  a.set = (H, bend) => {                            // 手的位置（角色座標），bend 往外彎多少
    a.H.copy(H); const d = V3().subVectors(H, S), L = d.length(); a.len = 1.3; q.copy(S).add(H).multiplyScalar(.5); const px = -d.y / (L || 1), py = d.x / (L || 1); q.x += px * bend; q.y += py * bend; q.z += .06 + Math.max(0, H.z - .2) * .25
    for (const p of parts) { const P = p.g.attributes.position.array, N = p.g.attributes.normal.array, n = p.uv.length / 2; for (let i = 0; i < n; i += NS + 1) { const u = p.uv[i * 2]; cu(u, C); n1.set(0, 0, 1).cross(T); if (n1.lengthSq() < .01) n1.set(1, 0, 0); n1.normalize(); n2.crossVectors(T, n1); const r = prof(u, p.sl), dr = (prof(u + .012, p.sl) - prof(u - .012, p.sl)) / (.024 * a.len), fx = wing ? 1.15 : 1, fz = wing ? .32 : 1; for (let j = 0; j <= NS; j++) { const t = j / NS * 6.28318, c = Math.cos(t) * fx, s = Math.sin(t) * fz, k = (i + j) * 3; P[k] = C.x + (n1.x * c + n2.x * s) * r; P[k + 1] = C.y + (n1.y * c + n2.y * s) * r; P[k + 2] = C.z + (n1.z * c + n2.z * s) * r; const cn = Math.cos(t) / fx, sn = Math.sin(t) / fz, dd = clamp(dr, -2.5, 2.5); let x = n1.x * cn + n2.x * sn - T.x * dd, y = n1.y * cn + n2.y * sn - T.y * dd, z = n1.z * cn + n2.z * sn - T.z * dd; const l = Math.hypot(x, y, z) || 1; N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l } } p.g.attributes.position.needsUpdate = p.g.attributes.normal.needsUpdate = true }
    cu(1, C); n1.set(0, 0, 1).cross(T).normalize(); n2.crossVectors(T, n1); if (thumb) thumb.position.copy(C).addScaledVector(n1, -side * Math.sign(-T.y || 1) * w * .52 * (T.y > .3 ? -1 : 1) * 1).addScaledVector(n2, w * .12).addScaledVector(T, -w * .1); hold.position.copy(C)
  }
  a.hold = hold; a.S = S; a.set(a.H, side * .22); return a
}
const MOUTH0 = { laugh: 'normal', surprised: 'think' }
class Doll {
  constructor(name) {
    const { j, b } = CAST[name]; this.name = name; this.cfg = j.cfg; this.root = new THREE.Group(); this.root.scale.setScalar(HTS[name]); this.lift = new THREE.Group(); this.root.add(this.lift); this.body = new THREE.Group(); this.lift.add(this.body); this.g = {}
    this.neckY = name === 'owl' ? 2.62 : 2.42; const NK = V3(0, this.neckY, 0), piv = { legL: V3(-.36, .86, 0), legR: V3(.36, .86, 0), tail: V3(0, .95, -.6) }
    this.head = new THREE.Group(); this.head.position.copy(NK); this.body.add(this.head); this.inner = new THREE.Group(); this.inner.position.copy(NK).negate(); this.head.add(this.inner)
    for (const e of j.parts) {
      let g = this.g[e.g]; if (!g) { g = this.g[e.g] = new THREE.Group(); if (piv[e.g]) { g.position.copy(piv[e.g]); g.off = piv[e.g].clone().negate(); this.lift.add(g); if (e.g === 'tail') this.body.add(g) } else if (e.g === 'body') this.body.add(g); else this.inner.add(g); if (/^[em]_/.test(e.g)) g.visible = false }
      const m = partMesh(b, e); if (g.off) m.position.copy(g.off); if (/^[em]_|fix/.test(e.g)) m.castShadow = false; g.add(m)
    }
    this.arms = [new Arm(j.cfg, -1, this.body), new Arm(j.cfg, 1, this.body)]; this.at = [this.hand(null, -1), this.hand(null, 1)]; this.now = this.at.map(a => ({ H: a.H.clone(), b: a.b })); this.ex = 'normal'; this.lv = 0; this.blink = 1 + Math.random() * 3; this.ph = Math.random() * 6; this.look = V3(); this.lookT = V3(); this.jumpT = 0; this.shakeT = 0; this.walkA = 0; this.walking = 0; this.expr('normal')
  }
  hand(a, s) { const c = this.cfg, wide = c.sh[0] > 70 ? 14 : 0; if (!a) return c.wing ? { H: V3(s * 1.16, .95, .05), b: s * .2 } : { H: V3(s * (1.08 + wide * .012), 1.12, .14), b: s * .22 }; const x = a[0] - 200 + s * wide, y = 500 - a[1], near = Math.abs(x) < 80, up = y > 250; return { H: V3(x * .01, y * .01, near ? (up ? 1.25 : 1.12) : up ? .32 : .42), b: -a[2] * .01 } }
  pose(p) { const q = (POSES[this.name] || {})[p]; if (!q) { console.warn('no pose', this.name, p); return } this.cur = p; this.at = [this.hand(q.L, -1), this.hand(q.R, 1)]; this.expr(q.ex); this.think = q.ex === 'think'; this.sad = /sad|cry|worried/.test(q.ex) }
  expr(ex) { this.ex = ex; this.face() }
  face() {
    const G = this.g, e = this.blink < .12 && this.ex !== 'happy' && this.ex !== 'laugh' ? 'closed' : this.ex; for (const k in G) if (k[1] === '_' && k[0] === 'e') G[k].visible = k === 'e_' + e
    const m = this.talk ? (this.lv === 2 ? 't2' : this.lv === 1 ? 't1' : MOUTH0[this.ex] || this.ex) : this.ex; for (const k in G) if (k[1] === '_' && k[0] === 'm') G[k].visible = k === 'm_' + (G['m_' + m] ? m : 'normal'); if (G.beak) G.beak.position.set(0, this.lv ? -.05 * this.lv : 0, this.lv ? -.02 : 0)
  }
  tick(dt, T) {
    const w = this.walking, k = Math.min(1, dt * 9), br = Math.sin(T * 2 + this.ph); this.walkA += dt * (w ? 11 : 0); const s = w ? Math.sin(this.walkA) : 0
    this.blink -= dt; if (this.blink < 0) this.blink = 2 + Math.random() * 3.5; this.face()
    this.jumpT = Math.max(0, this.jumpT - dt); const j = this.jumpT > 0 ? Math.abs(Math.sin(this.jumpT / .33 * Math.PI)) : 0; this.shakeT = Math.max(0, this.shakeT - dt)
    this.lift.position.y = j * .62 + (w ? Math.abs(s) * .1 : 0); const sq = 1 + br * .008 + (this.lv || 0) * .006 + (j > 0 ? j * .05 : 0); this.lift.scale.set(2 - sq, sq, 2 - sq); this.lift.rotation.z = s * .05 + (this.shakeT > 0 ? Math.sin(T * 40) * .05 : 0); this.lift.rotation.y = s * .07
    this.look.lerp(this.lookT, Math.min(1, dt * 5)); this.head.rotation.set(this.look.x + (this.talk ? (this.lv ? -.03 * this.lv : .01) : 0) + (this.sad ? .1 : 0) + br * .008, this.look.y + s * -.05, this.look.z + (this.think ? .1 : 0) + Math.sin(T * 1.1 + this.ph) * .012 + s * .03)
    const G = this.g; if (G.legL) { G.legL.rotation.x = s * .62; G.legR.rotation.x = -s * .62; G.legL.position.y = .86 + Math.max(0, -s) * .06; G.legR.position.y = .86 + Math.max(0, s) * .06 } if (G.tail) G.tail.rotation.set(0, Math.sin(T * 2.3 + this.ph) * .16, Math.sin(T * 1.7 + this.ph) * .06)
    for (let i = 0; i < 2; i++) { const a = this.now[i], t = this.at[i], sd = i ? 1 : -1, d = Math.abs(a.H.x - t.H.x) + Math.abs(a.H.y - t.H.y) + Math.abs(a.H.z - t.H.z); a.H.lerp(t.H, k); a.b += (t.b - a.b) * k; const hang = t.H.y < 1.6 && Math.abs(t.H.x) > .8, h = this.tmp = (this.tmp || V3()).copy(a.H); if (w && hang) { h.z += -s * sd * .5; h.y += Math.abs(s) * .08 } if (this.talk && !w) { h.y += Math.sin(T * 5.5 + i * 2) * .05 * (1 + (this.lv || 0)); h.x += Math.cos(T * 4 + i) * .02 } if (this.waveT) { h.x += Math.sin(T * 11) * .13 } h.y += br * .012; this.arms[i].set(h, a.b) }
  }
}
