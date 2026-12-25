'use strict'
// 點點看：畫面裡的每樣東西都有 data-o（種類），點下去跑 FX[種類]
{
const $ = id => document.getElementById(id), stage = $('stage'), box = $('box'), view = $('view')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const rnd = (a, b) => a + Math.random() * (b - a)
let scenes = [], cur, k = 1, fx, taps, found, kinds, sound = true, hints = false

// ---------- 聲音（全部即時合成） ----------
let ac
const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac }
function tone(f0, f1 = f0, d = .2, type = 'sine', v = .2, at = 0) {
  if (!sound) return
  const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d)
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02)
}
function noise(d = .3, f = 900, v = .2, at = 0) {
  if (!sound) return
  const c = ctx(), t = c.currentTime + at, b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0)
  for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length)
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain()
  s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v
  s.connect(q).connect(g).connect(c.destination); s.start(t)
}
const SCALE = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3]
const note = (i, at = 0) => { tone(SCALE[i % 8], undefined, .7, 'triangle', .3, at); tone(SCALE[i % 8] * 4, undefined, .12, 'sine', .06, at) }
const pop = () => tone(300, 900, .12, 'sine', .28), boing = () => tone(180, 520, .28, 'triangle', .3), rustle = () => { noise(.25, 2600, .25); noise(.2, 3200, .2, .12) }
const splash = () => { noise(.35, 1100, .4); tone(700, 200, .2, 'sine', .15) }, chirp = () => [0, .12, .24].forEach(t => tone(1900, 2700, .09, 'sine', .12, t))
const tada = () => [0, 2, 4, 7].forEach((n, i) => note(n, i * .11)), whee = () => tone(400, 1500, .6, 'sine', .16), low = () => tone(200, 130, .35, 'triangle', .3)

// ---------- 動畫小工具（座標都是場景座標） ----------
const T = (x, y, r = 0, s = 1) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})` })
const fade = (k, o) => ({ ...k, opacity: o })
const svg = h => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = h; fx.append(g); return g }
function run(el, kf, ms, o) {                         // 跳出來的東西：放完就拿掉
  if (calm.matches) { kf = [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }]; ms = 1500 }
  const a = el.animate(kf, { duration: ms, easing: 'ease-in-out', fill: 'both', ...o })
  const kill = () => { let g = el; while (g.parentNode && g.parentNode !== fx) g = g.parentNode; g.remove() }
  a.finished.then(kill, kill); return a
}
let type = ''; const note_ = id => window.__log && window.__log.push([cur.id, type, id])
const sp = (id, x, y, s, kf, ms, o) => { note_(id); const g = svg(`<g><use href="#sp-${id}"></use></g>`); g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`); return run(g.firstChild, kf, ms, o) }
function shake(el, kf, ms = 600, origin = '50% 100%') { // 場景裡的東西自己動
  if (calm.matches) return el.animate([{ opacity: 1 }, { opacity: .55 }, { opacity: 1 }], 500)
  el.style.transformBox = 'fill-box'; el.style.transformOrigin = origin
  return el.animate(kf, { duration: ms, easing: 'ease-in-out' })
}
const wob = (el, d = 5, ms = 600) => shake(el, [T(0, 0), T(0, 0, -d), T(0, 0, d), T(0, 0, -d / 2), T(0, 0)], ms)
const hop = (el, h = 30, ms = 500) => shake(el, [T(0, 0), { transform: 'scale(1.08,.88)', offset: .2 }, { ...T(0, -h), offset: .55 }, { transform: 'scale(1.06,.92)', offset: .85 }, T(0, 0)], ms)
const drops = (x, y, n = 7) => { for (let i = 0; i < n; i++) { const dx = rnd(-60, 60); sp('drop', x, y, rnd(.6, 1.1), [T(0, 0), { ...T(dx * .6, rnd(-70, -35)), offset: .45 }, fade(T(dx, 14), 0)], 650) } }
const fall = (id, b, n, s = 1) => { for (let i = 0; i < n; i++) sp(id, rnd(b.x + b.w * .15, b.x + b.w * .85), b.y + b.h * rnd(.25, .5), s, [fade(T(0, 0), 0), { ...fade(T(rnd(-20, 20), 30, 90), 1), offset: .15 }, { ...fade(T(rnd(-50, 50), b.h * .6, rnd(180, 400)), 1), offset: .85 }, fade(T(0, b.h * .62, 400), 0)], rnd(1100, 1800), { delay: i * 70 }) }
const burst = (id, x, y, n = 8, r = 120, s = .8) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; sp(id, x, y, s, [T(0, 0, 0, .2), { ...T(Math.cos(a) * r * .8, Math.sin(a) * r * .8, 90), offset: .5 }, fade(T(Math.cos(a) * r, Math.sin(a) * r + 20, 160), 0)], 1000) } }
const fly = (id, x, y, dx, dy, s = 1, ms = 2200) => sp(id, x, y, s, [fade(T(0, 0, 0, .3), 0), { ...fade(T(dx * .2, dy * .4 - 20, -8), 1), offset: .2 }, { ...T(dx * .6, dy * .6 + 25, 6), offset: .6 }, { ...fade(T(dx * .9, dy), 1), offset: .9 }, fade(T(dx, dy), 0)], ms)
let uid = 0
function peek(id, x, y, s = 1, hole = true, ms = 1700) { // 從洞裡或東西後面探出頭
  note_(id); const c = 'pk' + uid++, g = svg(`${hole ? '<ellipse rx="52" ry="14" fill="#4A352C"></ellipse>' : ''}<clipPath id="${c}"><rect x="-90" y="-170" width="180" height="${hole ? 176 : 170}"></rect></clipPath><g clip-path="url(#${c})"><g><use href="#sp-${id}"></use></g></g>`)
  g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`)
  return run(g.querySelector('g g'), [T(0, 70), { ...T(0, -38), offset: .22 }, { ...T(0, -34, -8), offset: .4 }, { ...T(0, -34, 8), offset: .6 }, { ...T(0, -38), offset: .78 }, T(0, 70)], ms)
}
function face(x, y, s = 1, ms = 2200, kind = 'awake') {         // 借東西長出一張臉
  const ln = (d, w = 6, c = '#2B2320') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"></path>`, eye = (x, r = 14) => `<circle cx="${x}" r="${r}" fill="#fff"></circle><circle cx="${x + 2}" cy="2" r="${r * .57}" fill="#2B2320"></circle><circle cx="${x + 5}" cy="-2" r="${r * .2}" fill="#fff"></circle>`
  const h = {
    awake: eye(-22) + eye(22) + ln('M-14 22 q14 16 28 0', 6, '#7A2F38'),
    yawn: ln('M-36 -4 l14 6 l-14 6 M36 -4 l-14 6 l14 6') + '<ellipse cy="30" rx="13" ry="17" fill="#7A2F38"></ellipse><ellipse cy="39" rx="8" ry="6" fill="#F28C93"></ellipse>',
    moon: ln('M-34 0 q12 12 24 0 M10 0 q12 12 24 0', 5, '#8A6A2A') + ln('M-7 22 q7 7 14 0', 5, '#8A6A2A') + '<circle cx="-34" cy="16" r="7" fill="#F2A93B" opacity=".5"></circle><circle cx="34" cy="16" r="7" fill="#F2A93B" opacity=".5"></circle>',
    lamp: '<path d="M-36 8 L-22 -18 L-8 8 Z M36 8 L22 -18 L8 8 Z M-34 20 L-20 30 L-10 21 L0 31 L10 21 L20 30 L34 20 Q24 48 0 48 Q-24 48 -34 20 Z" fill="#FFE27A" stroke="#9A4A12" stroke-width="3" stroke-linejoin="round"></path>',
    puff: ln('M-30 -10 l16 6 M30 -10 l-16 6 ') + '<circle cx="-34" cy="16" r="15" fill="#F9B2B8"></circle><circle cx="34" cy="16" r="15" fill="#F9B2B8"></circle><circle cy="18" r="8" fill="#7A2F38"></circle>',
    old: eye(-22, 11) + eye(22, 11) + ln('M-38 -20 q14 -12 28 -2 M10 -22 q14 -10 28 2', 9, '#EDE3CF') + ln('M-24 26 q12 -12 24 0 q12 -12 24 0', 11, '#EDE3CF') + ln('M-10 38 q10 9 20 0', 5, '#4A2E1C'),
    sing: ln('M-34 2 q12 -14 24 0 M10 2 q12 -14 24 0') + '<path d="M-20 18 Q0 12 20 18 Q18 48 0 48 Q-18 48 -20 18 Z" fill="#7A2F38"></path><ellipse cy="40" rx="11" ry="6" fill="#F28C93"></ellipse>',
  }[kind]
  const g = svg(`<g>${h}</g>`)
  g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`)
  run(g.firstChild, [fade(T(0, 0, 0, .3), 0), { ...fade(T(0, 0, 0, 1.12), 1), offset: .12 }, { ...T(0, 0, -5), offset: .4 }, { ...T(0, 0, 5), offset: .7 }, { ...fade(T(0, 0), 1), offset: .9 }, fade(T(0, 0, 0, .6), 0)], ms)
}
function rainbow(x, y) {
  const g = svg('<g>' + ['#E5605E', '#F2A93B', '#F9DC5C', '#7DB65A', '#5B8FD6', '#8E78B8'].map((c, i) => `<path d="M${-230 + i * 16} 0 A${230 - i * 16} ${200 - i * 16} 0 0 1 ${230 - i * 16} 0" fill="none" stroke="${c}" stroke-width="17" opacity=".85"></path>`).join('') + '</g>')
  g.setAttribute('transform', `translate(${x} ${y})`); run(g.firstChild, [fade(T(0, 40, 0, .5), 0), { ...fade(T(0, 0), 1), offset: .25 }, { ...fade(T(0, 0), 1), offset: .8 }, fade(T(0, 0), 0)], 3000)
}
const smoke = (b, id = 'puff') => { for (let i = 0; i < 6; i++) sp(id, b.cx, b.y, .5, [fade(T(0, 6, 0, .4), 0), { ...fade(T(rnd(-14, 14), -50, 0, 1), 1), offset: .3 }, fade(T(rnd(20, 90), rnd(-210, -150), rnd(-20, 20), rnd(1.6, 2.6)), 0)], 2300, { delay: i * 230 }) }
const mouseRun = y => { const r = Math.random() < .5; sp('mouse', r ? -60 : cur.w + 60, y, 1, [{ transform: `scaleX(${r ? 1 : -1})` }, { transform: `translate(${(r ? 1 : -1) * (cur.w + 140)}px,0) scaleX(${r ? 1 : -1})` }], 2200, { easing: 'linear' }); [0, .15, .3].forEach(t => tone(1500, 1900, .07, 'square', .04, t)) }

// ---------- 更多聲音 ----------
const seq = (a, d, ty, v, gap = d) => a.forEach((f, i) => f && tone(f, undefined, d, ty, v, i * gap))
const Z = {
  quack: () => [0, .2].forEach(t => tone(620, 380, .14, 'sawtooth', .09, t)), ribbit: () => [0, .13].forEach(t => tone(180, 330, .1, 'square', .1, t)), gull: () => [0, .3].forEach(t => tone(1500, 900, .25, 'sawtooth', .05, t)),
  baa: () => [0, .08, .16, .24, .32].forEach(t => tone(430, 390, .07, 'sawtooth', .07, t)), sub: () => [0, .5].forEach(t => tone(880, 860, .4, 'sine', .16, t)), drum: () => { tone(150, 60, .28, 'sine', .5); noise(.08, 400, .3) }, snore: () => { noise(.7, 160, .5); tone(700, 1100, .5, 'sine', .05, .7) },
  zoom: () => tone(300, 1100, .7, 'sawtooth', .05), wind: () => { noise(1.2, 500, .3); noise(.9, 900, .2, .3) }, sneeze: () => { tone(500, 900, .3, 'sine', .12); noise(.4, 1800, .5, .34) }, crack: () => [0, .16, .27].forEach(t => noise(.05, 2400, .5, t)),
  cuckoo: () => seq([660, 523, 0, 660, 523], .24, 'triangle', .22, .27), spinUp: () => tone(200, 1400, .9, 'triangle', .1), slide: () => tone(1300, 260, .6, 'sine', .18), up: () => tone(260, 1300, .5, 'sine', .18), squirt: () => noise(.5, 2200, .3),
  munch: () => [0, .16, .32].forEach(t => noise(.09, 1500, .4, t)), jelly: () => [0, .12, .24, .36].forEach((t, i) => tone(160 + i % 2 * 70, 110, .12, 'triangle', .28, t)), pops: () => [0, .09, .15, .26, .33, .45].forEach(t => tone(rnd(500, 1100), 1500, .05, 'sine', .2, t)), sweet: () => seq([784, 988, 1175], .16, 'sine', .15),
  whistle: () => [0, .28].forEach(t => tone(2300, 2200, .22, 'square', .05, t)), strike: () => { noise(.6, 160, .5); [.6, .66, .7, .78].forEach(t => noise(.08, 1900, .5, t)) }, hit: () => { tone(900, 300, .1, 'triangle', .3); noise(.06, 2000, .3) }, cheer: () => seq([392, 523, 659, 784], .16, 'square', .06), basket: () => { tone(260, 120, .12, 'sine', .3); noise(.2, 3500, .25, .2) },
  toot: () => [0, .25].forEach(t => seq([440, 554], .22, 'square', .05, 0) || tone(660, 650, .22, 'square', .05, t)), boo: () => tone(520, 260, 1, 'sine', .18), robot: () => seq([330, 990, 440, 1320], .09, 'square', .07), wet: () => [0, .08, .18].forEach(t => tone(500, 90, .14, 'sine', .25, t)), page: () => [0, .12, .24].forEach(t => noise(.1, 4200, .25, t)),
  circus: () => seq([523, 659, 784, 659, 523, 659], .11, 'square', .05), roar: () => { tone(160, 90, .8, 'sawtooth', .16); noise(.7, 300, .3) }, horn: () => seq([523, 523, 784], .17, 'sawtooth', .07), arf: () => [0, .22].forEach(t => tone(420, 250, .13, 'sawtooth', .1, t)), honk: () => tone(300, 210, .3, 'square', .1),
  bubble: () => [0, .1, .22].forEach(t => tone(400, 1200, .1, 'sine', .14, t)), harp: () => seq([523, 587, 659, 784, 880, 1047], .3, 'sine', .11, .07), tiny: () => seq([1568, 1760, 1568], .07, 'sine', .1), ice: () => seq([2093, 1760, 2349, 1976], .25, 'sine', .07, .09), yodel: () => seq([392, 659, 392, 659, 784], .16, 'triangle', .18),
  ufo: () => [0, .2, .4, .6, .8].forEach(t => tone(500, 900, .19, 'sine', .09, t)), night: () => [0, .1, .2, .5, .6, .7].forEach(t => tone(3100, 3000, .05, 'square', .025, t)), flap: () => [0, .1, .2, .3].forEach(t => noise(.06, 700, .4, t)), meow: () => tone(600, 950, .22, 'sawtooth', .05) || tone(950, 500, .3, 'sawtooth', .05, .22), deep: () => tone(90, 140, 1, 'triangle', .4), celest: i => tone(SCALE[i % 8] * 3, undefined, .9, 'sine', .15), reed: () => { tone(330, 330, .5, 'sawtooth', .05); tone(415, 415, .5, 'sawtooth', .05); tone(392, 392, .5, 'sawtooth', .05, .5) },
  fire: () => { tone(300, 1500, .5, 'sine', .08); noise(.6, 900, .5, .5) }, gong: () => { tone(130, 126, 1.8, 'triangle', .4); tone(311, 305, 1.4, 'sine', .15) }, samba: () => [0, .12, .24, .36, .54].forEach(t => noise(.05, 5200, .4, t)), brass: () => tone(220, 440, .6, 'sawtooth', .08), choir: () => [262, 330, 392].forEach((f, i) => tone(f, f, 1.3, 'triangle', .13, i * .12)), birthday: () => seq([392, 392, 440, 392, 523, 494], .2, 'triangle', .2, .2),
}
// ---------- 更多動作 ----------
const N = (n, f) => { for (let i = 0; i < n; i++) f(i) }
const hold = (id, x, y, s = 1, ms = 1900, r = 7) => sp(id, x, y, s, [fade(T(0, 0, 0, .2), 0), { ...fade(T(0, 0, 0, 1.15), 1), offset: .14 }, { ...T(0, 0, -r), offset: .36 }, { ...T(0, 0, r), offset: .6 }, { ...fade(T(0, 0), 1), offset: .85 }, fade(T(0, 0, 0, .3), 0)], ms)
const wear = (id, x, y, s = 1, ms = 2600) => sp(id, x, y, s, [fade(T(0, -280, 18), 0), { ...fade(T(0, 0), 1), offset: .2 }, { ...T(0, -14), offset: .27 }, { ...T(0, 0), offset: .34 }, { ...fade(T(0, 0), 1), offset: .84 }, fade(T(0, -90, -10), 0)], ms)
function cross(id, y, { s = 1, n = 1, gap = 260, ms = 3400, dir = 1, bob = 14, flip = true } = {}) {
  N(n, i => { const w = cur.w + 460, f = dir < 0 && flip ? -1 : 1, k = [0, .17, .33, .5, .67, .83, 1].map((p, j) => ({ transform: `translate(${dir * w * p / s}px,${(j % 2 ? -bob : 0) / s}px) scaleX(${f})` })); sp(id, dir > 0 ? -230 : cur.w + 230, y, s, k, ms, { delay: i * gap, easing: 'linear' }) })
}
const up = (id, x, y, { n = 5, s = 1, h = 330, w = 90, ms = 2600 } = {}) => N(n, i => { const d = rnd(-w, w); sp(id, x + rnd(-24, 24), y, s * rnd(.75, 1.2), [fade(T(0, 0, 0, .3), 0), { ...fade(T(d * .5, -h * .3, 8), 1), offset: .25 }, { ...fade(T(d * .3, -h * .7, -8), 1), offset: .7 }, fade(T(d, -h, 6), 0)], ms, { delay: i * 130 }) })
const rain = (id, b, { n = 9, s = 1, h = 300 } = {}) => N(n, i => sp(id, rnd(b.x + 14, b.x + b.w - 14), b.y + b.h * .8, s, [fade(T(0, 0, rnd(-90, 90)), 0), { ...fade(T(0, 26, 40), 1), offset: .12 }, { ...fade(T(0, h, 260), 1), offset: .8 }, { ...T(rnd(-20, 20), h - 34, 300), offset: .9 }, fade(T(rnd(-34, 34), h, 330), 0)], 1500, { delay: i * 85, easing: 'ease-in' }))
const jump = (id, x, y, { s = 1, dx = 130, h = 130, n = 1 } = {}) => N(n, i => { const d = n > 1 ? dx * (i - (n - 1) / 2) : dx; sp(id, x, y, s, [fade(T(0, 0, 0, .3), 0), { ...fade({ transform: 'scale(1.2,.8)' }, 1), offset: .15 }, { ...T(d * .25, -h), offset: .33 }, { ...T(d * .5, 0), offset: .5 }, { ...T(d * .75, -h * .7), offset: .68 }, { ...fade(T(d, 0), 1), offset: .86 }, fade(T(d, 0), 0)], 1900, { delay: i * 150 }) })
const walk = (id, c, { n = 1, s = .8, dx = 190 } = {}) => N(n, i => sp(id, c.b.cx, c.b.y + c.b.h - 26, s, [fade(T(0, 0, 0, .3), 0), { ...fade(T(0, -4), 1), offset: .14 }, { ...T(dx * .25, -20, 8), offset: .32 }, { ...T(dx * .45, 4, -5), offset: .48 }, { ...T(dx * .7, -18, 8), offset: .66 }, { ...fade(T(dx * .9, 4), 1), offset: .86 }, fade(T(dx, 4), 0)], 2200, { delay: 200 + i * 300 }))
const scat = (id, b, { n = 6, s = 1, ms = 1500 } = {}) => N(n, i => sp(id, b.x + b.w * rnd(.18, .82), b.y + b.h * rnd(.14, .58), s, [fade(T(0, 0, 0, .3), 0), { ...fade(T(0, 0), 1), offset: .2 }, { ...fade({ transform: 'scaleY(.1)' }, 1), offset: .5 }, { ...fade(T(0, 0), 1), offset: .56 }, { ...fade(T(0, 0), 1), offset: .85 }, fade(T(0, 0, 0, .3), 0)], ms, { delay: i * 120 }))
const juggle = (id, x, y, { n = 3, r = 90, s = 1 } = {}) => N(n, i => sp(id, x, y, s, [...Array(13)].map((_, j) => { const a = (j / 12 * 2 + i / n) * 6.283; return fade(T(Math.cos(a) * r, Math.sin(a) * r * .8 - r, j * 60), j === 0 || j === 12 ? 0 : 1) }), 3000, { easing: 'linear' }))
const ring = (x, y, col = '#fff') => { const g = svg(`<g><ellipse rx="30" ry="11" fill="none" stroke="${col}" stroke-width="6"></ellipse></g>`); g.setAttribute('transform', `translate(${x} ${y})`); run(g.firstChild, [fade(T(0, 0, 0, .3), 1), fade(T(0, 0, 0, 3), 0)], 800) }
function boom(x, y, r, col) { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, g = svg(`<g><circle r="${i % 2 ? 7 : 10}" fill="${col[i % col.length]}"></circle></g>`), q = i % 2 ? r * .62 : r; g.setAttribute('transform', `translate(${x} ${y})`); run(g.firstChild, [T(0, 0, 0, .3), { ...fade(T(Math.cos(a) * q, Math.sin(a) * q), 1), offset: .5 }, fade(T(Math.cos(a) * q * 1.08, Math.sin(a) * q + 60, 0, .5), 0)], 1500, { easing: 'cubic-bezier(.1,.7,.3,1)', delay: 420 }) } }
const mid = '50% 50%', X = c => Math.max(0, Math.min(7, Math.floor((c.x - c.b.x) / c.b.w * 8))), ridge = c => Math.min(Math.max(c.y, c.b.y + 70), c.b.y + 125)
const spin = (el, ms = 900, o = mid) => shake(el, [T(0, 0), T(0, 0, 360)], ms, o), grow = (el, k = 2, ms = 1100) => shake(el, [T(0, 0), { ...T(0, 0, 0, k), offset: .4 }, { ...T(0, 0, 6, k), offset: .6 }, T(0, 0)], ms)
// 窗戶：點一下開燈、再點關燈；裡面的影子每個場景不同
function lamp(c, id, s = .72, extra) {
  tone(900, 700, .06, 'square', .08); const o = c.el.querySelector('.on'); if (o) return o.remove()
  const q = core(c.el).getBBox(), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), z = Math.min(q.width, 60) / 70
  g.setAttribute('class', 'on'); g.innerHTML = `<rect x="${q.x + q.width / 2 - 27 * z}" y="${q.y + q.height / 2 - 27 * z}" width="${54 * z}" height="${54 * z}" rx="${8 * z}" fill="#FFD368"></rect><g transform="translate(${q.x + q.width / 2} ${q.y + q.height / 2 + 2}) scale(${z * s})">${id ? `<use href="#sp-${id}"></use>` : ''}</g>`
  c.el.append(g); id && note_(id); extra && extra(g)
}

// ---------- 反應表：FX[場景][東西] = [平常, 第三次]。c = {el, x, y, b:外框, n:第幾次} ----------
// 規則：同一張小圖只屬於一個場景的一樣東西，不重複
const FX = {
  // 全景：早晨的村子
  map: {
    sky: [c => (chirp(), fly('bird', c.x, c.y, 620, -120)), c => (whee(), sp('balloon', c.x, 930, 1.3, [T(0, 60), { ...T(40, -400, 4), offset: .5 }, T(-20, -1050, -4)], 6000))],
    cloud: [c => (noise(.9, 3000, .1), wob(c.el, 2), N(14, i => sp('drop', rnd(c.b.x + 14, c.b.x + c.b.w - 14), c.b.y + c.b.h, .8, [fade(T(0, 0), 0), { ...fade(T(0, 20), 1), offset: .1 }, fade(T(0, 260), 0)], 800, { delay: i * 70, easing: 'ease-in' }))), c => (tada(), rainbow(c.b.cx, c.b.cy + 170))],
    mtn: [c => (tone(110, 80, .9, 'triangle', .3), face(c.x, ridge(c), 1.4, 2400, 'yawn')), c => (boing(), hop(c.el, 26, 700), face(c.x, ridge(c), 1.4))],
    ground: [c => (pop(), peek('mole', c.x, Math.min(c.y + 20, 880))), c => { pop(); [[0, 0], [-130, 20], [130, 10]].forEach(([dx, dy], i) => setTimeout(() => peek('mole', c.x + dx, Math.min(c.y + dy + 20, 880)), i * 160)) }],
    river: [c => (splash(), drops(c.x, c.y), sp('fish', c.x, c.y, 1, [fade(T(-70, 20, -60, .5), 0), { ...fade(T(-45, -80, -45), 1), offset: .25 }, { ...T(0, -130), offset: .5 }, { ...fade(T(50, -70, 50), 1), offset: .78 }, fade(T(75, 24, 70, .5), 0)], 1000), setTimeout(() => drops(c.x + 75, c.y, 6), 850)), c => (low(), splash(), drops(c.x, c.y, 14), sp('whale', c.x, c.y + 20, 1.1, [fade(T(0, 80, 10, .4), 0), { ...fade(T(0, -40, -6), 1), offset: .3 }, { ...fade(T(-10, -36, 4), 1), offset: .7 }, fade(T(-20, 90, 10, .5), 0)], 2300))],
    bridge: [c => (note(X(c)), sp('note', c.x, c.y - 30, 1.1, [T(0, 0, 0, .4), { ...T(12, -50, 10), offset: .4 }, fade(T(-8, -130, -10), 0)], 1000)), c => (Z.honk(), Z.zoom(), sp('car', c.b.x, c.b.y + 34, .8, [fade(T(0, 14, -14), 0), { ...fade(T(c.b.w * .3, -14, -10), 1), offset: .25 }, { ...T(c.b.w * .62, -26), offset: .5 }, { ...fade(T(c.b.w * .95, -12, 10), 1), offset: .75 }, fade(T(c.b.w * 1.25, 14, 14), 0)], 2000))],
    tree: [c => (rustle(), wob(c.el), fall('apple', c.b, 5)), c => (rustle(), wob(c.el), chirp(), peek('squirrel', c.b.cx, c.b.y + c.b.h * .42, 1.1, false))],
    pine: [c => (tada(), wob(c.el, 3), N(9, i => sp('star', c.b.cx + rnd(-.3, .3) * c.b.w, c.b.y + c.b.h * (.12 + i * .07), .5, [fade(T(0, 0, 0, .2), 0), { ...fade(T(0, 0, 20, 1.2), 1), offset: .3 }, { ...T(0, 0, 0, .8), offset: .6 }, fade(T(0, 0, 0, 1.2), 0)], 1700, { delay: i * 60 }))), c => (whee(), noise(.9, 500, .3), N(8, i => sp('puff', c.b.cx, c.b.y + c.b.h, .8, [T(0, 0, 0, .4), fade(T(rnd(-80, 80), rnd(-10, 20), 0, 2), 0)], 1300, { delay: i * 60 })), shake(c.el, [T(0, 0), { ...T(0, 6), offset: .1 }, { ...T(0, -950), offset: .5 }, { ...T(0, -950), offset: .6 }, T(0, 0)], 2600))],
    flower: [c => (note(c.n * 2 + Math.floor(c.x) % 5), shake(c.el, [T(0, 0), T(0, 0, 200, 1.8), T(0, 0, 360)], 700, '50% 40%')), c => (chirp(), fly('fly', c.b.cx, c.b.y, rnd(-200, 200), -260, 1, 2600))],
    chimney: [c => (noise(.5, 300, .3), smoke(c.b)), c => (noise(.5, 300, .3), smoke(c.b, 'heart'))],
    roof: [c => (boing(), hop(c.el, 34)), c => (boing(), hop(c.el, 100, 1700), sp('bunny', c.b.cx, c.b.y + c.b.h - 34, .9, [fade(T(0, 40), 0), { ...fade(T(0, -10), 1), offset: .35 }, { ...fade(T(0, -10), 1), offset: .65 }, fade(T(0, 40), 0)], 1700))],
    door: [c => ([0, .14].forEach(t => tone(170, 120, .09, 'square', .12, t)), Z.tiny(), walk('chick', c)), c => (Z.tiny(), walk('chick', c, { n: 5 }))],
    window: [c => lamp(c, 'pot'), c => (robotic(), lamp(c, 'tv', .8))],
    kite: [c => (noise(.7, 1200, .15), whee(), shake(c.el, [T(0, 0), T(24, -24, 9), T(-18, 8, -7), T(12, -14, 5), T(0, 0)], 1500, '0% 100%')), c => (Z.flap(), N(5, i => setTimeout(() => fly('dfly', c.b.x, c.b.cy, -300 - i * 40, -120 + i * 50, .9), i * 150)))],
    swing: [c => (swingSound(), swing(c)), c => (swingSound(), swing(c, 'teddy'))],
    board: [c => (tada(), burst('mask', c.x, c.b.y, 7, 150)), c => ([...Array(12)].forEach((_, i) => noise(.05, 1800, .4, i * .07)), up('clap', c.b.cx, c.b.y + 20, { n: 8, w: 170, h: 170 }))],
    dimlamp: [c => (tone(1200, 1000, .3, 'sine', .08), shake(c.el, [T(0, 0), T(0, 0, 14), T(0, 0, -11), T(0, 0, 5), T(0, 0)], 1100, '50% 0%')), c => (Z.flap(), hold('moth', c.b.cx, c.b.cy, .9), wob(c.el, 6))],
    bigtree: [c => (rustle(), shake(c.el, [T(0, 0), T(0, 0, -1), T(0, 0, 1), T(0, 0)], 700), fall('leaf', c.b, 12, 1.2)), c => (low(), tone(260, 330, .4, 'triangle', .2, .2), shake(c.el, [T(0, 0), T(0, 0, 1), T(0, 0, -1), T(0, 0)], 700), face(c.b.cx, c.b.y + c.b.h * .62, 1.3, 2600, 'old'))],
    hole: [c => (N(6, i => noise(.03, 1400, .5, .2 + i * .09)), peek('pecker', c.b.cx, c.b.y + c.b.h, .8, false)), c => (Z.pops(), N(8, i => sp('acorn', c.b.cx, c.b.cy, 1, [T(0, 0, 0, .4), { ...T(rnd(-50, 50), -40, 100), offset: .3 }, fade(T(rnd(-110, 110), 130, 340), 0)], 1200, { delay: i * 70 })))],
  },
  // 1 橋：水邊
  s1: {
    sky: [c => (Z.gull(), cross('gull', c.y, { ms: 3600, bob: 26 })), c => (Z.gull(), [0, 1, 2, 3, 4].forEach(i => setTimeout(() => cross('gull', c.y + [0, -34, 34, -68, 68][i], { s: .75, bob: 18, ms: 3800 }), [0, 230, 230, 460, 460][i])))],
    cloud: [c => (Z.baa(), hold('lamb', c.b.cx, c.b.cy + 20, 1.1, 2300, 3), hop(c.el, 14, 700)), c => (Z.pops(), rain('wellie', c.b, { n: 9 }))],
    mtn: [c => (Z.squirt(), hold('fount', c.x, ridge(c), 1, 2000, 2)), c => (Z.squirt(), hold('fount', c.x, ridge(c), 1, 2600, 2), setTimeout(() => sp('crab', c.x, ridge(c) - 120, 1, [T(0, 90, 0, .3), { ...T(0, -10), offset: .25 }, { ...T(0, 10, -12), offset: .5 }, { ...T(0, -10, 12), offset: .75 }, fade(T(0, 100), 0)], 2000), 250))],
    ground: [c => (Z.ribbit(), jump('frog', c.x, Math.min(c.y, 860), { dx: c.x > cur.w / 2 ? -150 : 150 })), c => (Z.ribbit(), setTimeout(Z.ribbit, 300), jump('frog', c.x, Math.min(c.y, 860), { n: 3, dx: 130, h: 180 }))],
    river: [c => (Z.quack(), N(4, i => sp('duck', c.x - 150, c.y, i ? .55 : 1, [fade(T(0, 0), 0), { ...fade(T(50, -6, -3), 1), offset: .15 }, { ...T(160, 4, 3), offset: .45 }, { ...fade(T(270, -4, -3), 1), offset: .8 }, fade(T(320, 0), 0)].map(k => ({ ...k, transform: k.transform.replace(/translate\(([-\d.]+)px/, (_, v) => `translate(${v / (i ? .55 : 1)}px`) })), 3200, { delay: i ? 420 + i * 260 : 0 }))), c => (Z.sub(), drops(c.x, c.y, 10), sp('sub', c.x, c.y, 1.2, [fade(T(-90, 90, 6), 0), { ...fade(T(-50, 0, -3), 1), offset: .25 }, { ...fade(T(70, 0, 3), 1), offset: .75 }, fade(T(110, 90, -6), 0)], 3200))],
    bridge: [c => (Z.drum(), ring(c.x, c.y, '#FFF6DC'), shake(c.el, [T(0, 0), T(0, 7), T(0, -3), T(0, 0)], 260)), c => (Z.deep(), drops(c.b.cx, c.b.y + c.b.h + 40, 8), peek('hippo', c.b.cx, c.b.y + c.b.h + 60, 1.7, false, 2400))],
    tree: [c => (pop(), rustle(), wob(c.el, 3), fall('brolly', c.b, 1, 1)), c => (Z.wind(), wob(c.el, 6), up('brolly', c.b.cx, c.b.cy, { n: 6, w: 170, h: 380, s: .9 }))],
    pine: [c => (Z.hit(), wob(c.el, 4), fall('pcone', c.b, 4, 1.2)), c => (Z.spinUp(), shake(c.el, [T(0, 0), { transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }, { transform: 'scaleX(-1) translateY(40px)' }, { transform: 'scaleX(1) translateY(180px) scaleY(.4)' }, { transform: 'scaleX(-1) translateY(20px)' }, T(0, 0)], 1700, '50% 100%'))],
    flower: [c => (Z.squirt(), wob(c.el, 14, 500), N(6, i => sp('drop', c.b.cx, c.b.y, .7, [T(0, 0), { ...T(40 + i * 12, -90 + i * 8), offset: .5 }, fade(T(100 + i * 18, 10), 0)], 750, { delay: i * 60 }))), c => (Z.up(), grow(c.el, 6, 1700), setTimeout(Z.slide, 1000))],
    pumpkin: [c => (low(), hop(c.el, 16), face(c.b.cx, c.b.cy, c.b.h / 105, 2200, 'lamp')), c => (Z.zoom(), Z.honk(), shake(c.el, [T(0, 0), T(34, -8, 5), T(-30, -8, -5), T(0, 0)], 1800), sp('cart', c.b.cx, c.b.y + c.b.h, .7, [fade(T(0, 0), 0), { ...fade(T(48, -8, 180), 1), offset: .33 }, { ...fade(T(-42, -8, -120), 1), offset: .66 }, fade(T(0, 0), 0)], 1800))],
  },
  // 2 紅風箏：風
  s2: {
    sky: [c => (Z.zoom(), sp('plane', c.x, c.y, 1, [fade(T(-160, 60, -20), 0), { ...fade(T(-40, 20, -10), 1), offset: .2 }, { ...T(60, -70, -100), offset: .4 }, { ...T(-10, -110, -200), offset: .52 }, { ...T(-30, -20, -330), offset: .68 }, { ...fade(T(180, -20, -370), 1), offset: .88 }, fade(T(340, -80, -375), 0)], 2600)), c => (tone(500, 700, .1, 'sawtooth', .08), tone(480, 380, .2, 'sawtooth', .08, .14), Z.flap(), cross('pigwing', c.y, { s: 1.3, bob: 34, ms: 4200 }))],
    cloud: [c => (Z.wind(), shake(c.el, [T(0, 0), { transform: 'scale(1.16,1.16)' }, { transform: 'scale(.9,.9)' }, T(0, 0)], 900, mid), face(c.b.cx, c.b.cy, .8, 1500, 'puff'), setTimeout(() => N(3, i => sp('gust', c.b.x, c.b.cy + i * 26, 1, [fade(T(0, 0, 0, .4), 0), { ...fade(T(-120, 10), 1), offset: .4 }, fade(T(-330, 30), 0)], 1100, { delay: i * 150 })), 350)), c => (Z.wind(), sp('twist', c.b.cx, c.b.y + c.b.h + 90, 1.6, [fade(T(0, -40, 0, .3), 0), { ...fade(T(-30, 0, -8), 1), offset: .2 }, { ...T(40, 20, 8), offset: .5 }, { ...fade(T(-30, 10, -8), 1), offset: .8 }, fade(T(20, -40, 0, .3), 0)], 2600))],
    mtn: [c => (Z.whistle(), wear('cowhat', c.x, ridge(c) - 34, 1.5)), c => (Z.sneeze(), setTimeout(() => (shake(c.el, [T(0, 0), T(0, -16), T(0, 9), T(0, 0)], 400), burst('tissue', c.x, ridge(c), 7, 190, .9)), 340))],
    ground: [c => (Z.wind(), up('seed', c.x, c.y, { n: 12, w: 220, h: 340 })), c => (Z.spinUp(), N(5, i => sp('pinw', c.x + (i - 2) * 86, Math.min(c.y, 850), 1, [fade(T(0, 60, 0, .3), 0), { ...fade(T(0, -40, -6), 1), offset: .2 }, { ...T(0, -40, 8), offset: .5 }, { ...fade(T(0, -40, -6), 1), offset: .85 }, fade(T(0, 60, 0, .3), 0)], 2300, { delay: i * 110 })))],
    tree: [c => (Z.wind(), shake(c.el, [T(0, 0), { transform: 'skewX(-34deg)' }, { transform: 'skewX(-28deg)' }, { transform: 'skewX(20deg)' }, { transform: 'skewX(-10deg)' }, T(0, 0)], 1600)), c => (rustle(), setTimeout(rustle, 500), sp('comb', c.b.cx, c.b.y + 30, 1.4, [fade(T(-50, -60), 0), { ...fade(T(-30, 0), 1), offset: .15 }, { ...T(-10, 70), offset: .4 }, { ...T(20, 0), offset: .5 }, { ...fade(T(34, 74), 1), offset: .85 }, fade(T(40, 80), 0)], 1900), wob(c.el, 2, 1500))],
    pine: [c => (pop(), wear('egg', c.b.cx, c.b.y + 16, 1)), c => (Z.crack(), setTimeout(Z.ribbit, 500), sp('dino', c.b.cx, c.b.y + 6, 1.2, [fade(T(0, 0, 0, .5), 0), { ...fade(T(0, 0, -12), 1), offset: .12 }, { ...T(0, 0, 12), offset: .24 }, { ...T(0, -26), offset: .4 }, { ...T(0, 0, -6), offset: .6 }, { ...fade(T(0, 0), 1), offset: .88 }, fade(T(0, 0), 0)], 2700))],
    flower: [c => (Z.spinUp(), shake(c.el, [T(0, 0), { transform: 'translateY(-40px) scaleX(-1)' }, { transform: 'translateY(-120px) scaleX(1)' }, { transform: 'translateY(-200px) scaleX(-1)' }, { transform: 'translateY(-90px) scaleX(1)' }, T(0, 0)], 1700, mid)), c => (Z.tiny(), burst('ladyb', c.b.cx, c.b.cy, 7, 110, .8))],
    chimney: [c => (Z.slide(), up('ribb', c.b.cx, c.b.y, { n: 6, h: 230 })), c => (seq([784, 784, 784, 0, 784, 784, 784], .1, 'triangle', .14, .13), peek('boots', c.b.cx, c.b.y + 8, .8, false, 2200))],
    roof: [c => (Z.whistle(), wear('vane', c.b.cx, c.b.y + 6, .9, 2600)), c => (Z.slide(), boing(), shake(c.el, [T(0, 0), { ...T(0, -90, 90), offset: .25 }, { ...T(0, -60, 180), offset: .45 }, { ...T(0, -60, 180), offset: .6 }, T(0, 0, 360)], 1700, mid))],
    window: [c => (Z.cuckoo(), sp('cuckoo', c.b.cx, c.b.cy, .9, [fade(T(0, 0, 0, .3), 0), { ...fade(T(34, 0), 1), offset: .15 }, { ...T(8, 0), offset: .3 }, { ...T(34, 0), offset: .45 }, { ...T(8, 0), offset: .6 }, { ...fade(T(34, 0), 1), offset: .8 }, fade(T(0, 0, 0, .3), 0)], 1700)), c => (Z.crack(), Z.robot(), burst('cog', c.b.cx, c.b.cy, 8, 130, 1))],
    kite: [c => (Z.wind(), shake(c.el, [T(0, 0), T(0, -30, 6), T(0, 6, -8), T(0, -34, 9), T(0, 0)], 2200, '20% 100%')), c => (Z.harp(), N(5, i => sp('mkite', c.b.cx, c.b.y + 90, 1.1, [fade(T(0, 0, 0, .3), 0), { ...fade(T((i - 2) * 80, -40, (i - 2) * 9), 1), offset: .3 }, { ...fade(T((i - 2) * 130, 0, (i - 2) * -7), 1), offset: .75 }, fade(T((i - 2) * 170, -90), 0)], 2700, { delay: i * 70 })))],
  },
  // 3 南瓜約定：點心
  s3: {
    sky: [c => (Z.sweet(), sp('donut', c.x - 260, c.y, 1.1, [fade(T(0, 0), 0), { ...fade(T(90, 10, 160), 1), offset: .2 }, { ...fade(T(420, 0, 700), 1), offset: .85 }, fade(T(520, 10, 860), 0)], 2300, { easing: 'linear' })), c => (Z.slide(), sp('berry', c.x, c.y - 60, 1.1, [fade(T(-30, -60, 8), 0), { ...fade(T(20, 10, -8), 1), offset: .15 }, { ...T(-26, 150, 8), offset: .5 }, { ...fade(T(22, 280, -8), 1), offset: .85 }, fade(T(0, 330), 0)], 3200))],
    cloud: [c => (Z.sweet(), hold('floss', c.b.cx, c.b.cy, 1.15, 2400, 5)), c => (Z.pops(), rain('candy', c.b, { n: 13 }))],
    mtn: [c => (Z.wet(), hold('cream', c.x, ridge(c) - 12, 1.6, 2600, 0)), c => (Z.jelly(), shake(c.el, [T(0, 0), { transform: 'scale(1.03,.95) skewX(3deg)' }, { transform: 'scale(.98,1.05) skewX(-3deg)' }, { transform: 'scale(1.02,.97) skewX(2deg)' }, { transform: 'scale(.99,1.02) skewX(-1deg)' }, T(0, 0)], 1500), wear('flag', c.x, ridge(c) - 20, 1.5))],
    ground: [c => (pop(), peek('carrot', c.x, Math.min(c.y + 20, 880), 1.1)), c => (Z.tiny(), cross('ant', Math.min(c.y, 850), { n: 5, gap: 330, bob: 5, ms: 4600 }))],
    tree: [c => (Z.wet(), wob(c.el, 3), fall('pcake', c.b, 5, 1.1)), c => (Z.pops(), wob(c.el, 6), N(18, i => sp('corn', c.b.cx, c.b.y + c.b.h * .3, 1, [T(0, 0, 0, .2), { ...T(rnd(-120, 120), rnd(-150, -60), 90), offset: .45 }, fade(T(rnd(-170, 170), 150, 300), 0)], 1300, { delay: i * 55 })))],
    flower: [c => (Z.sweet(), hold('lolly', c.b.cx, c.b.y - 20, 1, 1700)), c => (Z.sweet(), Z.up(), hold('cupc', c.b.cx, c.b.y - 10, 1.5, 2100))],
    roof: [c => (Z.wet(), N(7, i => sp('hdrip', c.b.x + c.b.w * (i + .5) / 7, c.b.y + c.b.h - 24, 1.2, [fade({ transform: 'scaleY(.1)' }, 0), { ...fade({ transform: 'scaleY(.8)' }, 1), offset: .3 }, { ...fade({ transform: 'scaleY(1.7)' }, 1), offset: .8 }, fade(T(0, 90), 0)], 2300, { delay: i * 90 }))), c => (Z.munch(), sp('spoon', c.b.cx, c.b.cy, 2, [fade(T(120, -120, 20), 0), { ...fade(T(20, -10), 1), offset: .3 }, { ...T(-30, 10, -20), offset: .5 }, { ...fade(T(30, -60, 10), 1), offset: .75 }, fade(T(120, -140, 20), 0)], 2100))],
    honey: [c => (pop(), hop(c.el, 10), sp('lid', c.b.cx, c.b.y + 8, c.b.w / 78, [T(0, 0), { ...T(24, -110, 200), offset: .4 }, { ...T(0, -10, 350), offset: .75 }, T(0, 0, 360)], 1100)), c => (Z.up(), hop(c.el, 14), sp('toast', c.b.cx, c.b.y + 20, .9, [fade(T(0, 30, 0, .4), 0), { ...fade(T(0, -100, 10), 1), offset: .3 }, { ...T(0, -30, -6), offset: .5 }, { ...fade(T(0, -36, 6), 1), offset: .8 }, fade(T(0, 30, 0, .4), 0)], 1800))],
    hive: [c => (wob(c.el, 3), tone(220, 240, 1.1, 'sawtooth', .07), burst('bee', c.b.cx, c.b.cy, 7, 150, 1)), c => (tone(220, 330, 1.8, 'sawtooth', .07), N(14, i => { const a = i / 14 * 6.283, x = 16 * Math.sin(a) ** 3 * 8, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 8 - 130; sp('bee', c.b.cx, c.b.cy, .9, [fade(T(0, 0, 0, .3), 0), { ...fade(T(x, y), 1), offset: .3 }, { ...fade(T(x, y - 8), 1), offset: .8 }, fade(T(x * 2, y * 1.6), 0)], 3000) }))],
    bee: [c => (tone(300, 420, .6, 'sawtooth', .06), shake(c.el, [T(0, 0), T(60, -60, 90), T(0, -110, 180), T(-60, -60, 270), T(0, 0, 360)], 1000, mid)), c => (seq([330, 392, 440, 0, 440, 392], .12, 'triangle', .16), grow(c.el, 2.6, 2200), setTimeout(() => sp('shades', c.b.cx + 22, c.b.cy - 6, 1.2, [fade(T(0, -120), 0), { ...fade(T(0, 0), 1), offset: .3 }, { ...fade(T(0, 0), 1), offset: .85 }, fade(T(0, 0), 0)], 1300), 500))],
    pumpkin: [c => (Z.munch(), hop(c.el, 12), sp('pie', c.b.cx, c.b.y - 20, 1.3, [fade(T(0, 60, 0, .3), 0), { ...fade(T(0, -14, -6), 1), offset: .25 }, { ...fade(T(0, -10, 6), 1), offset: .8 }, fade(T(0, 40, 0, .3), 0)], 2000)), c => (seq([392, 494, 587, 494, 659, 587], .13, 'square', .06), shake(c.el, [T(0, 0), T(0, -40, 10), T(0, -10, -10), T(0, -40, 10), T(0, -10, -10), T(0, 0)], 2000), sp('limbs', c.b.cx, c.b.cy + 10, 1.5, [fade(T(0, 0), 0), { ...fade(T(0, -40, 10), 1), offset: .2 }, { ...T(0, -10, -10), offset: .4 }, { ...T(0, -40, 10), offset: .6 }, { ...fade(T(0, -10, -10), 1), offset: .8 }, fade(T(0, 0), 0)], 2000))],
  },
  // 4 破窗戶：運動場
  s4: {
    sky: [c => ([0, .4, .8].forEach(t => tone(230, 110, .13, 'sine', .3, t)), sp('bball', c.x - 220, c.y, 1.1, [fade(T(0, 0), 0), { ...fade(T(60, -90, 90), 1), offset: .15 }, { ...T(130, 60, 200), offset: .33 }, { ...T(220, -60, 330), offset: .5 }, { ...T(300, 60, 460), offset: .67 }, { ...fade(T(390, -30, 600), 1), offset: .85 }, fade(T(460, 60, 720), 0)], 2200)), c => (Z.deep(), Z.cheer(), cross('blimp', c.y, { s: 1.2, ms: 5600, bob: 10 }))],
    cloud: [c => ([0, .45, .9].forEach(t => tone(200, 560, .25, 'triangle', .22, t)), sp('hams', c.b.cx, c.b.y + 6, .9, [fade(T(0, 0), 0), { ...fade(T(0, -110, 0), 1), offset: .2 }, { ...T(0, 0), offset: .36 }, { ...T(0, -130, 180), offset: .55 }, { ...T(0, 0, 360), offset: .72 }, { ...fade(T(0, -70, 360), 1), offset: .88 }, fade(T(0, 0, 360), 0)], 2100), shake(c.el, [T(0, 0), { transform: 'scale(1.08,.84)' }, T(0, 0), { transform: 'scale(1.08,.84)' }, T(0, 0)], 1500)), c => (Z.deep(), sp('dumb', c.b.cx, c.b.cy, 1.3, [fade(T(0, 30), 0), { ...fade(T(0, 20), 1), offset: .15 }, { ...T(0, -24), offset: .35 }, { ...T(0, 20), offset: .55 }, { ...fade(T(0, -24), 1), offset: .78 }, fade(T(0, 30), 0)], 2500), hop(c.el, 10, 1200))],
    mtn: [c => (Z.whistle(), hold('hband', c.x, ridge(c), 1.4, 2100, 0), shake(c.el, [T(0, 0), T(0, 18), T(0, 0), T(0, 18), T(0, 0), T(0, 18), T(0, 0)], 1800)), c => (Z.cheer(), wear('trophy', c.x, ridge(c) - 14, 1.7))],
    ground: [c => (boing(), peek('jack', c.x, Math.min(c.y + 20, 880), 1.2)), c => { Z.strike(); const y = Math.min(c.y, 850), x = Math.min(Math.max(c.x, 300), 1050); sp('bowl', x - 280, y, 1.1, [fade(T(0, 0), 0), { ...fade(T(40, 0, 90), 1), offset: .1 }, { ...T(250, 0, 600), offset: .5 }, fade(T(420, 0, 960), 0)], 1400, { easing: 'linear' }); N(6, i => sp('pin', x + (i % 3) * 30 + (i > 2 ? 14 : 0), y - (i > 2 ? 24 : 0), 1, [fade(T(0, 0), 1), { ...T(0, 0), offset: .42 }, { ...T(rnd(20, 110), rnd(-130, -50), rnd(-200, 260)), offset: .66 }, fade(T(rnd(40, 170), 20, rnd(-400, 400)), 0)], 1700)) }],
    tree: [c => (Z.hit(), wob(c.el, 4), fall('tball', c.b, 6, 1.1)), c => (Z.hit(), sp('racket', c.b.cx, c.b.cy, 1.5, [fade(T(60, 20, 60), 0), { ...fade(T(50, 0, 70), 1), offset: .2 }, { ...T(-30, -20, -50), offset: .45 }, { ...fade(T(-20, -10, -30), 1), offset: .8 }, fade(T(0, 0), 0)], 1600), wob(c.el, 8))],
    flower: [c => (Z.cheer(), sp('pom', c.b.cx, c.b.y, 1.1, [fade(T(0, 20, 0, .3), 0), { ...fade(T(0, -20, -30), 1), offset: .2 }, { ...T(0, -20, 30), offset: .4 }, { ...T(0, -20, -30), offset: .6 }, { ...fade(T(0, -20, 30), 1), offset: .8 }, fade(T(0, 20, 0, .3), 0)], 1500)), c => (Z.cheer(), wear('medal', c.b.cx, c.b.y - 10, 1.2))],
    chimney: [c => (Z.basket(), wear('hoop', c.b.cx, c.b.y + 18, 1, 2400), setTimeout(Z.basket, 700)), c => (pop(), boing(), N(4, i => sp('shoe', c.b.cx, c.b.y, 1, [fade(T(0, 20, 0, .4), 0), { ...fade(T((i - 1.5) * 40, -120, 140), 1), offset: .3 }, fade(T((i - 1.5) * 130, 190, 480), 0)], 1700, { delay: i * 200 })))],
    roof: [c => (Z.slide(), penguins(c, 1)), c => (Z.slide(), setTimeout(Z.slide, 300), setTimeout(Z.slide, 600), penguins(c, 4))],
    ball: [c => ([0, .35, .6].forEach((t, i) => tone(240 - i * 20, 120, .12, 'sine', .3 - i * .08, t)), shake(c.el, [T(0, 0), { ...T(0, -150, 180), offset: .25, easing: 'ease-in' }, { ...T(0, 0, 300), offset: .5 }, { ...T(0, -60, 340), offset: .7, easing: 'ease-in' }, T(0, 0, 360)], 1000, mid)), c => (whee(), shake(c.el, [T(0, 0), { ...T(0, 0, 0, 2.6), offset: .25 }, { ...T(40, -900, 60, 2.6), offset: .6 }, { ...T(0, -900), offset: .62 }, T(0, 0, 360)], 3000, mid))],
    bush: [c => (rustle(), wob(c.el, 3), peek('hog', c.b.cx, c.b.y + 34, 1.2, false)), c => (Z.honk(), wob(c.el, 3), peek('ostr', c.b.x + 60, c.b.y + 60, 1.6, false, 2400))],
    broken: [c => danger(c), c => danger(c)],
  },
  // 5 積木塔：玩具房間
  s5: {
    wall: [c => (Z.pops(), burst('gum', c.x, c.y, 9, 130, 1)), c => (Z.munch(), peek('gir', Math.max(80, Math.min(1120, c.x)), 590, 2, false, 2700))],
    floor: [c => mouseRun(rnd(640, 700)), c => (Z.toot(), cross('train', 700, { s: 1.4, ms: 4800, bob: 3 }))],
    rug: [c => (boing(), shake(c.el, [T(0, 0), T(0, -26, -2), T(0, -14, 2), T(0, 0)], 1000)), c => (Z.wet(), shake(c.el, [T(0, 0), T(0, -12, 1), T(0, -4, -1), T(0, -12, 1), T(0, 0)], 1900), sp('octo', c.b.cx, c.b.y + c.b.h - 34, 1.15, [fade(T(0, -40), 0), { ...fade(T(8, 0, 1), 1), offset: .25 }, { ...T(-8, -4, -1), offset: .5 }, { ...fade(T(8, 0, 1), 1), offset: .75 }, fade(T(0, -40), 0)], 2200))],
    easel: [c => (Z.harp(), wob(c.el, 2), sp('sunny', c.b.cx + 50, c.b.y + 70, .8, [fade(T(0, 0, 0, .4), 0), { ...fade(T(-60, -60, 60, 1.2), 1), offset: .3 }, { ...fade(T(-160, -110, 200, 1.7), 1), offset: .75 }, fade(T(-200, -190, 300, .5), 0)], 2500)), c => (Z.wet(), hold('splat', c.b.cx, c.b.y + 100, 1.7, 2300, 0))],
    curtain: [c => (noise(.4, 600, .2), shake(c.el, [T(0, 0), { transform: 'scaleX(.93) skewX(2deg)' }, { transform: 'scaleX(1.03) skewX(-2deg)' }, T(0, 0)], 900, '50% 0%')), c => (Z.boo(), sp('ghost', c.b.cx, c.b.cy, 1.5, [fade(T(0, 0, 0, .3), 0), { ...fade(T(60, -20, 8), .95), offset: .25 }, { ...T(-20, 10, -8), offset: .55 }, { ...fade(T(80, -10, 6), .95), offset: .8 }, fade(T(120, -60, 0, .5), 0)], 2600))],
    wind: [c => (Z.wind(), windy(c, 'maple', 9)), c => (Z.page(), windy(c, 'crane', 9))],
    leaf: [c => (noise(.2, 3000, .15), shake(c.el, [T(0, 0), T(30, -70, 180), T(-20, -30, 300), T(0, 0, 360)], 1200, mid)), c => (Z.tiny(), [0, .3, .6].forEach(t => tone(700, 900, .05, 'square', .05, t)), shake(c.el, [T(0, -14), T(40, -20), T(80, -14), T(40, -20), T(0, 0)], 2200, mid), sp('feet', c.b.cx, c.b.cy, 1, [fade(T(0, 0), 0), { ...fade(T(38, -6), 1), offset: .25 }, { ...T(80, 0), offset: .5 }, { ...fade(T(42, -6), 1), offset: .75 }, fade(T(0, 0), 0)], 2200))],
    block: [c => (tone(SCALE[idx(c, 'block') % 8] * 2, undefined, .35, 'square', .07), hop(c.el, 36)), c => (Z.robot(), hop(c.el, 20, 900), hold('robo', c.b.cx, c.b.y - 6, 1, 2100, 10))],
  },
  // 6 看戲台：馬戲團
  s6: {
    sky: [c => (Z.flap(), N(3, i => setTimeout(() => fly('dove', c.x, c.y, (i - 1) * 420 + 60, -90 - i * 20, 1), i * 170))), c => (Z.circus(), sp('tophat', c.x, Math.max(c.y, 130), 1.4, [fade(T(0, -220, -30), 0), { ...fade(T(0, 0, 4), 1), offset: .2 }, { ...T(0, -10, -8), offset: .45 }, { ...fade(T(0, 0, 8), 1), offset: .8 }, fade(T(0, 0, 0, .3), 0)], 2500))],
    mtn: [c => (Z.honk(), hold('nose', c.x, ridge(c) + 6, 1.3, 1900), shake(c.el, [T(0, 0), T(0, -6), T(0, 0)], 400)), c => (Z.circus(), juggle('jball', c.x, ridge(c), { n: 4, r: 100, s: 1.2 }))],
    ground: [c => (Z.arf(), peek('seal', c.x, Math.min(c.y + 24, 880), 1.3)), c => (Z.circus(), cross('uni', Math.min(c.y, 820), { s: 1.3, ms: 4200, bob: 8 }))],
    sstar: [c => (tone(SCALE[idx(c, 'sstar') % 8] * 2, undefined, .5, 'sine', .2), shake(c.el, [T(0, 0), T(0, 34, 180, 2), T(0, 0, 360)], 800, mid)), c => (Z.harp(), sp('dstar', c.b.cx, c.b.cy, 1.2, [fade(T(0, 0, 0, .3), 0), { ...fade(T(-20, 20, -14), 1), offset: .2 }, { ...T(20, 10, 14), offset: .4 }, { ...T(-20, 20, -14), offset: .6 }, { ...fade(T(20, 10, 14), 1), offset: .8 }, fade(T(0, 0, 0, .3), 0)], 2300))],
    puppet: [c => { const i = idx(c, 'puppet');[0, 2, 4, 2].forEach((n, j) => tone(SCALE[n] * (i ? .5 : 1.5), undefined, .2, i ? 'square' : 'triangle', i ? .07 : .2, j * .16)); shake(c.el, [T(0, 0), T(-14, -18, -9), T(14, -4, 9), T(-10, -18, -7), T(0, 0)], 900) }, c => (Z.up(), hop(c.el, 24, 900), sp('crown', c.b.cx, c.b.y + 8, 1, [T(0, 0), { ...T(20, -150, 200), offset: .35 }, { ...T(0, -10, 360), offset: .7 }, { ...T(0, -4, 360), offset: .85 }, fade(T(0, 0, 360), 0)], 1800))],
    curtain: [c => (Z.page(), shake(c.el, [T(0, 0), { transform: 'scaleY(1.05)' }, { transform: 'scaleY(.96)' }, { transform: 'scaleY(1.02)' }, T(0, 0)], 1000, '50% 0%')), c => (Z.roar(), sp('lion', c.x < cur.w / 2 ? 330 : 870, 330, 1.5, [fade(T(c.x < cur.w / 2 ? -60 : 60, 0, 0, .5), 0), { ...fade(T(0, 0, -6, 1.1), 1), offset: .25 }, { ...T(0, 0, 6), offset: .5 }, { ...fade(T(0, 0, -4), 1), offset: .8 }, fade(T(c.x < cur.w / 2 ? -60 : 60, 0, 0, .5), 0)], 2300))],
    board: [c => (tone(120, 118, .5, 'square', .05), N(3, i => sp('beam', 340 + i * 260, 480, 1, [fade(T(0, 0, -24), 0), { ...fade(T(0, 0, 18), .9), offset: .3 }, { ...fade(T(0, 0, -18), .9), offset: .7 }, fade(T(0, 0), 0)], 2300))), c => (Z.horn(), N(2, i => sp('trump', c.b.cx + (i ? 250 : -250), c.b.y - 10, 1.2, [0, .2, .5, .8, 1].map((o, j) => ({ transform: `scaleX(${i ? -1 : 1}) rotate(${[0, -26, -18, -28, 0][j]}deg)`, opacity: j % 4 ? 1 : 0, offset: o })), 2100)))],
    stool: [c => (boing(), wob(c.el, 6)), c => ([0, .2, .4, .6, .8].forEach(t => tone(240, 190, .07, 'square', .1, t)), shake(c.el, [T(0, 0), T(14, -10, -10), T(28, 0, 8), T(14, -10, -10), T(0, 0, 8), T(-14, -10, -8), T(0, 0)], 1900))],
  },
  // 7 大熊的抱抱：遊樂場（溫和）
  s7: {
    sky: [c => (Z.bubble(), up('bub', c.x, c.y + 120, { n: 9, w: 170, h: 360 })), c => (Z.bubble(), Z.harp(), sp('bubf', c.x, c.y + 160, 1.3, [fade(T(0, 60, 0, .2), 0), { ...fade(T(-20, 0, -6), 1), offset: .2 }, { ...T(30, -130, 6), offset: .55 }, { ...fade(T(-10, -260, -4), 1), offset: .92 }, fade(T(-10, -280, 0, 1.6), 0)], 3600))],
    cloud: [c => (Z.snore(), shake(c.el, [T(0, 0), { transform: 'scale(1.07,1.1)' }, T(0, 0)], 1700, mid), N(2, i => sp('zzz', c.b.x + c.b.w * .8, c.b.y, 1, [fade(T(0, 10, 0, .4), 0), { ...fade(T(16, -20), 1), offset: .4 }, fade(T(44, -100, 10, 1.4), 0)], 1700, { delay: i * 700 }))), c => (pop(), hop(c.el, 20, 800), wear('ears', c.b.cx, c.b.y + 16, 1.1))],
    mtn: [c => (Z.harp(), peek('dayup', c.x, ridge(c) - 6, 1.7, false, 2900)), c => (Z.yodel(), peek('marm', c.x, ridge(c) - 4, 1.5, false, 2700))],
    ground: [c => (tone(300, 340, .5, 'sine', .1), sp('snail', c.x, Math.min(c.y, 860), 1.2, [fade(T(-40, 0), 0), { ...fade(T(-30, 0), 1), offset: .15 }, { transform: 'translate(0px,0px) scaleX(.86)', offset: .35 }, { transform: 'translate(24px,0px) scaleX(1.08)', offset: .6 }, { ...fade(T(56, 0), 1), offset: .88 }, fade(T(62, 0), 0)], 3000)), c => (whee(), cross('rsnail', Math.min(c.y, 840), { s: 1.4, ms: 1500, bob: 6 }))],
    tree: [c => (Z.tiny(), sp('cater', c.b.cx, c.b.y + c.b.h * .58, 1.1, [fade(T(0, -130), 0), { ...fade(T(0, 0, 4), 1), offset: .3 }, { ...T(0, 6, -5), offset: .5 }, { ...fade(T(0, 0, 4), 1), offset: .72 }, fade(T(0, -140), 0)], 2700)), c => (rustle(), hold('koala', c.b.cx, c.b.cy - 10, 1.2, 2500, 5))],
    pine: [c => (Z.ice(), wob(c.el, 5), fall('snow', c.b, 14, 1.2)), c => (Z.ice(), pop(), wear('sman', c.b.cx - 80, c.b.y + c.b.h - 46, 1.2, 3000))],
    flower: [c => (Z.harp(), stage.querySelectorAll('[data-o=flower]').forEach((e, i) => setTimeout(() => shake(e, [T(0, 0), T(0, -12, 16), T(0, 0, -12), T(0, 0)], 700), Math.abs(rel(e.getBoundingClientRect()).cx - c.x) * .9))), c => (Z.harp(), sp('wrth', c.b.cx, c.b.y, 1.4, [fade(T(0, 0, 0, .2), 0), { ...fade(T(0, -60, 90), 1), offset: .3 }, { ...fade(T(0, -70, 260), 1), offset: .8 }, fade(T(0, -120, 360, .3), 0)], 2500))],
    swing: [c => (whee(), setTimeout(Z.slide, 900), shake(c.el, [T(0, 0), T(0, 0, 30), T(0, 0, -50), { ...T(0, 0, -360), offset: .75 }, T(0, 0, -348), T(0, 0, -360)], 2600, '50% 0%')), c => (swingSound(), swing(c, 'panda'))],
  },
  // 8 新鄰居：夜晚
  s8: {
    sky: [c => (tone(1800, 700, .5, 'sine', .1), sp('comet', c.x, c.y, 1, [fade(T(60, -34, 0, .4), 0), { ...fade(T(0, 0), 1), offset: .3 }, fade(T(-360, 200, 0, .5), 0)], 1000)), c => (Z.ufo(), sp('ufo', c.x, Math.max(c.y, 90), 1.1, [fade(T(420, -120, 14, .3), 0), { ...fade(T(0, 0, -4), 1), offset: .25 }, { ...T(-60, 16, 4), offset: .5 }, { ...fade(T(30, 0, -4), 1), offset: .75 }, fade(T(-460, -160, -14, .3), 0)], 3600))],
    moon: [c => (Z.snore(), face(c.b.cx, c.b.cy, 1, 2600, 'moon')), c => (tone(520, 390, .8, 'sine', .15), face(c.b.cx, c.b.cy, 1, 3000, 'moon'), sp('cap', c.b.cx, c.b.y + 12, 1, [T(0, -260, 40), { ...T(0, 0), offset: .25 }, { ...T(0, 0, -4), offset: .85 }, fade(T(0, 0), 0)], 3000))],
    mtn: [c => (seq([523, 0, 659, 0, 587], .12, 'sine', .12), scat('glim', { x: c.x - 190, y: ridge(c) - 14, w: 380, h: 150 }, { n: 8, ms: 2200 })), c => (Z.deep(), peek('lneck', c.x, ridge(c), 1.9, false, 3000))],
    ground: [c => (Z.night(), up('ffly', c.x, c.y, { n: 11, w: 150, h: 240, ms: 3200 })), c => (Z.night(), pop(), peek('racc', c.x, Math.min(c.y + 20, 880), 1.3, true, 2400))],
    river: [c => (Z.bubble(), sp('jelly', c.x, c.y, 1, [fade(T(0, 60, 0, .4), 0), { ...fade({ transform: 'translate(0px,-10px) scale(1.1,.85)' }, 1), offset: .25 }, { ...T(8, -50), offset: .45 }, { ...fade({ transform: 'translate(-6px,-60px) scale(1.1,.85)' }, 1), offset: .7 }, fade(T(0, -120, 0, .7), 0)], 2700)), c => (Z.deep(), drops(c.x, c.y, 8), sp('ness', c.x, c.y, 1.3, [fade(T(-70, 80), 0), { ...fade(T(-40, 0, -2), 1), offset: .25 }, { ...T(10, 8, 2), offset: .5 }, { ...fade(T(50, 0, -2), 1), offset: .78 }, fade(T(80, 90), 0)], 3200))],
    bridge: [c => (Z.celest(X(c)), burst('spark', c.x, c.y - 10, 5, 60, .8)), c => (Z.munch(), drops(c.b.cx, c.b.y + c.b.h + 20, 6), peek('croc', c.b.cx, c.b.y + c.b.h + 50, 1.8, false, 2500))],
    tree: [c => (Z.flap(), wob(c.el, 4), N(5, i => sp('bat', c.b.cx, c.b.y + c.b.h * .35, .9, [fade(T(0, 0, 0, .3), 0), { ...fade({ transform: `translate(${(i - 2) * 50}px,-50px) scaleY(.6)` }, 1), offset: .25 }, { transform: `translate(${(i - 2) * 100}px,-90px) scaleY(1.1)`, offset: .5 }, { ...fade({ transform: `translate(${(i - 2) * 150}px,-150px) scaleY(.6)` }, 1), offset: .75 }, fade(T((i - 2) * 200, -220, 0, .6), 0)], 2300, { delay: i * 90 }))), c => (Z.night(), low(), scat('eyes', c.b, { n: 7, s: .7, ms: 2300 }))],
    pine: [c => (Z.celest(c.n), Z.celest(c.n + 2), N(5, i => sp('shroom', c.b.cx + (i - 2) * 38, c.b.y + c.b.h + (i % 2) * 12, .5 + (i % 3) * .2, [fade({ transform: 'scale(.4,0)' }, 0), { ...fade({ transform: 'scale(.9,1.25)' }, 1), offset: .2 }, { ...fade(T(0, 0), 1), offset: .35 }, { ...fade(T(0, 0), 1), offset: .82 }, fade({ transform: 'scale(1,0)' }, 0)], 2500, { delay: i * 130 }))), c => (Z.harp(), wear('wizh', c.b.cx, c.b.y + 50, 1.1, 2900))],
    chimney: [c => (Z.celest(4), up('mstar', c.b.cx, c.b.y, { n: 6, h: 230, s: .7 })), c => (Z.wind(), sp('broom', c.b.cx, c.b.y, 1, [fade(T(0, 30, 80, .3), 0), { ...fade(T(-20, -70, 20), 1), offset: .25 }, { ...T(-260, -110, 4), offset: .6 }, fade(T(-640, -190, 8), 0)], 2900))],
    roof: [c => (Z.meow(), hold('cat', c.b.cx, c.b.y - 14, .9, 2100, 4)), c => (Z.meow(), setTimeout(Z.meow, 500), setTimeout(Z.meow, 900), N(3, i => sp('cat', c.b.cx + (i - 1) * 62, c.b.y + (i === 1 ? -14 : 44), .85, [fade(T(0, 20), 0), { ...fade(T(0, 0, -8), 1), offset: .2 }, { ...T(0, -10, 8), offset: .5 }, { ...fade(T(0, 0, -8), 1), offset: .8 }, fade(T(0, 20), 0)], 2300, { delay: i * 160 })))],
    door: [c => ([0, .3, .6, .9].forEach(t => noise(.06, 500, .4, t)), walk('slip', c, { s: .6, dx: -160 })), c => (Z.page(), walk('lett', c, { n: 3, s: .6, dx: -190 }))],
    window: [c => lamp(c, 'book', .9), c => (Z.robot(), lamp(c, null, 1, g => calm.matches || g.firstChild.animate(['#FFD368', '#FF8FA3', '#7FD6F2', '#9BE28A', '#FFD368'].map(f => ({ fill: f })), { duration: 1600, iterations: 4 })))],
    gate: [c => ([0, .12, .24].forEach(t => tone(300, 210, .09, 'square', .1, t)), shake(c.el, [T(0, 0), T(-5, 0), T(5, 0), T(-5, 0), T(5, 0), T(0, 0)], 420)), c => (Z.reed(), shake(c.el, [T(0, 0), { transform: 'scaleX(1.5)' }, { transform: 'scaleX(.55)' }, { transform: 'scaleX(1.4)' }, { transform: 'scaleX(.7)' }, T(0, 0)], 1300, mid))],
    lantern: [c => (tone(700, 1100, .3, 'sine', .14), wob(c.el, 9, 900), hold('flame', c.b.cx, c.b.cy, 1.1, 1700, 5)), c => (Z.up(), shake(c.el, [T(0, 0), { ...T(20, -160, 8), offset: .3 }, { ...T(-20, -300, -8), offset: .55 }, { ...T(10, -140, 5), offset: .8 }, T(0, 0)], 3400, mid))],
  },
  // 燈節：煙火和音樂
  end: {
    sky: [c => (Z.fire(), boom(c.x, c.y, 100, ['#FFE08A', '#FF8FA3'])), c => (Z.fire(), setTimeout(Z.fire, 300), setTimeout(Z.fire, 700), boom(c.x, c.y, 210, ['#7FD6F2', '#FFE08A', '#FF8FA3', '#B8F2A0']), setTimeout(() => boom(c.x - 220, c.y + 40, 120, ['#FFE08A', '#fff']), 300), setTimeout(() => boom(c.x + 220, c.y + 30, 120, ['#FF8FA3', '#fff']), 700))],
    moon: [c => (Z.munch(), hold('bite', c.b.x + c.b.w - 6, c.b.cy - 8, 1, 1900, 0)), c => ([0, .4, .8].forEach(t => tone(190, 120, .1, 'triangle', .35, t)), hold('mrab', c.b.cx, c.b.cy + 4, 1, 2700, 4))],
    mtn: [c => (Z.samba(), shake(c.el, [T(0, 0), T(14, -4), T(-14, 0), T(14, -4), T(-14, 0), T(0, 0)], 1600), hold('garl', Math.max(220, Math.min(1380, c.x)), ridge(c), 1.2, 2400, 2)), c => (Z.harp(), cross('koi', ridge(c) - 60, { s: 1, ms: 5200, bob: 26 }))],
    ground: [c => (Z.drum(), setTimeout(Z.drum, 220), setTimeout(Z.drum, 440), peek('drum', c.x, Math.min(c.y + 24, 880), 1.2)), c => (Z.gong(), Z.samba(), cross('dragon', Math.min(c.y, 820), { s: 1.1, ms: 5400, bob: 22 }))],
    river: [c => (Z.celest(2), N(4, i => sp('wlamp', c.x + rnd(-30, 30), c.y + i * 18 - 20, .7, [fade(T(0, 0, 0, .3), 0), { ...fade(T(-10, 16, -3), 1), offset: .2 }, { ...fade(T(-34, 70, 3), 1), offset: .8 }, fade(T(-44, 100), 0)], 3600, { delay: i * 250 }))), c => (Z.harp(), sp('swan', c.x, c.y, 1.1, [fade(T(-60, 0), 0), { ...fade(T(-30, -4, -2), 1), offset: .2 }, { ...fade(T(40, 0, 2), 1), offset: .8 }, fade(T(70, 0), 0)], 3200))],
    tree: [c => (Z.ice(), scat('bulb', c.b, { n: 11, s: .8, ms: 2300 })), c => (Z.pops(), wob(c.el, 3), up('pball', c.b.cx, c.b.y + 50, { n: 8, w: 130, h: 420 }))],
    pine: [c => (Z.sweet(), wob(c.el, 4), fall('gift', c.b, 4, .8)), c => (Z.brass(), spin(c.el, 900, '50% 60%'), hold('blower', c.b.cx, c.b.cy, 1.2, 1800, 12))],
    chimney: [c => (pop(), noise(.3, 2500, .3), burst('conf', c.b.cx, c.b.y - 20, 14, 150, 1)), c => (Z.brass(), setTimeout(Z.brass, 600), peek('tromb', c.b.cx, c.b.y + 30, 1.1, false, 2300))],
    roof: [c => (Z.samba(), wear('tamb', c.b.cx, c.b.y + 10, 1)), c => (Z.birthday(), shake(c.el, [T(0, 0), { ...T(0, -130, -8), offset: .25 }, { ...T(0, -130, -8), offset: .75 }, T(0, 0)], 2700), sp('bcake', c.b.cx, c.b.y + c.b.h, .9, [fade(T(0, 70, 0, .5), 0), { ...fade(T(0, 0), 1), offset: .28 }, { ...fade(T(0, 0), 1), offset: .72 }, fade(T(0, 70, 0, .5), 0)], 2700))],
    door: [c => (Z.celest(0), walk('wllamp', c, { s: .55 })), c => (Z.gong(), walk('gong', c, { n: 3, s: .65 }))],
    window: [c => (Z.samba(), lamp(c, 'danc', 1, g => calm.matches || g.lastChild.firstChild.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-9deg)' }], { duration: 700, iterations: 8 }))), c => { Z.choir(); stage.querySelectorAll('[data-o=window]').forEach((e, i) => setTimeout(() => shake(e, [T(0, 0), T(0, 0, 0, 1.35), T(0, 0)], 420, mid), i * 160)) }],
    lantern: [c => (note(idx(c, 'lantern')), wob(c.el, 9, 900), burst('twk', c.b.cx, c.b.cy, 6, 80, .6)), c => (Z.harp(), up('skyl', c.b.cx, c.b.cy, { n: 4, h: 420, w: 150, s: .8, ms: 4200 }))],
    bigtree: [c => (Z.choir(), face(c.b.cx, c.b.y + c.b.h * .6, 1.2, 2300, 'sing'), N(4, i => sp('clef', c.b.cx, c.b.y + c.b.h * .55, 1, [fade(T(0, 0, 0, .4), 0), { ...fade(T((i - 1.5) * 70, -70, 10), 1), offset: .35 }, fade(T((i - 1.5) * 130, -190, -10), 0)], 1900, { delay: i * 220 }))), c => (Z.birthday(), wear('phat', c.b.cx, c.b.y + 14, 1.5, 3200))],
    hole: [c => (Z.samba(), peek('marac', c.b.cx, c.b.y + c.b.h, .8, false)), c => (seq([784, 659, 784, 1047], .14, 'triangle', .18), hold('sock', c.b.cx, c.b.cy, .9, 2100))],
  },
}
function danger(c) { low(); sp('hand', c.b.cx, c.b.cy, 1.1, [fade(T(0, 0, 0, .4), 0), { ...fade(T(0, 0, 0, 1.1), 1), offset: .2 }, { ...fade(T(0, 0), 1), offset: .8 }, fade(T(0, 0), 0)], 1500) } // 碎玻璃：只提醒，不好玩
function robotic() { seq([660, 880, 660], .08, 'square', .06) }
function idx(c, o) { return [...stage.querySelectorAll(`[data-o=${o}]`)].indexOf(c.el) }
function swingSound() { tone(500, 380, .4, 'triangle', .12); tone(380, 500, .4, 'triangle', .12, .5) }
function swing(c, id) { shake(c.el, [T(0, 0), T(0, 0, 22), T(0, 0, -20), T(0, 0, 12), T(0, 0, -6), T(0, 0)], 2600, '50% 0%'); if (id) sp(id, c.b.cx, c.b.y + c.b.h - 40, c.b.h / 300 + .1, [fade(T(0, 0), 0), { ...fade(T(0, 0, 8), 1), offset: .1 }, { ...T(-c.b.h * .33, -14, 18), offset: .2 }, { ...T(c.b.h * .3, -14, -18), offset: .4 }, { ...T(-c.b.h * .18, -8, 10), offset: .6 }, { ...fade(T(0, 0), 1), offset: .85 }, fade(T(0, 0), 0)], 2600) }
function windy(c, id, n) { N(n, i => sp(id, c.b.cx, c.b.cy, 1, [fade(T(0, 0), 0), { ...fade(T(rnd(-40, 40), 60, 120), 1), offset: .2 }, fade(T(rnd(-420, 420), rnd(240, 460), rnd(300, 700)), 0)], 1900, { delay: i * 80 })); stage.querySelectorAll('[data-o=block]').forEach(e => wob(e, 4)) }
function penguins(c, n) { N(n, i => sp('peng', c.b.cx + 30, c.b.y - 26, .9, [fade(T(0, -40), 0), { ...fade(T(0, 0), 1), offset: .15 }, { ...T(110, 90, 40), offset: .4 }, { ...T(260, 205, 70), offset: .65 }, { ...T(330, 170, 200), offset: .78 }, fade(T(390, 420, 380), 0)], 1900, { delay: i * 260, easing: 'ease-in' })) }

// ---------- 點擊 ----------
const top = el => { let o = el.closest('[data-o]'), p; while (o && (p = o.parentNode.closest('[data-o]'))) o = p; return o }
const core = el => el.querySelector('.hit') || el
const rel = r => { const s = stage.getBoundingClientRect(), x = (r.left - s.left) / k, y = (r.top - s.top) / k, w = r.width / k, h = r.height / k; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 } }
stage.addEventListener('click', e => {
  const s = stage.getBoundingClientRect(), x = (e.clientX - s.left) / k, y = (e.clientY - s.top) / k
  const who = e.target.closest('[data-name]')
  if (who && !Toy.eggs && story) return
  if (who) { boing(); return calm.matches || who.animate([{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }) }
  if (!Toy.eggs) return
  const el = top(e.target); if (!el || fx.childElementCount > 80) return
  const o = el.dataset.o, big = /sky|ground|mtn|river|wall|floor/.test(o), key = big ? o : el, n = (taps.get(key) || 0) + 1
  taps.set(key, n); type = o; const f = (FX[cur.id] || {})[o]; if (!f) return; f[n % 3 === 0 ? 1 : 0]({ el, x, y, b: rel(core(el).getBoundingClientRect()), n })
  if (!story && o !== 'broken' && !found.has(o)) { found.add(o); score(); if (found.size === kinds.size) setTimeout(() => { tada(); for (let i = 0; i < 5; i++) burst('star', cur.w * (i + .5) / 5, 260, 9, 170) }, 900) }
})
const score = () => { $('got').textContent = `發現 ${found.size}／${kinds.size}` }

// ---------- 場景 ----------
function fit() {
  if (!cur) return
  const h = view.clientHeight, w = view.clientWidth - (story ? 0 : 16), all = Math.min(w / cur.w, h / 900)
  k = Math.max(all, Math.min(h, 560) / 900 * (!story && innerWidth < 700 && innerHeight > innerWidth ? 1 : 0))
  box.style.width = cur.w * k + 'px'; box.style.height = 900 * k + 'px'; stage.style.width = cur.w + 'px'; stage.style.transform = `scale(${k})`
  view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2; dots()
}
function dots() {
  stage.querySelectorAll('.dot').forEach(d => d.remove()); if (!hints) return
  const seen = {}
  stage.querySelectorAll('[data-o]').forEach(el => {
    const o = el.dataset.o; if (top(el) !== el || o === 'broken' || (seen[o] = (seen[o] || 0) + 1) > 3) return
    const p = spot(el); if (!p) return
    const d = document.createElement('i'); d.className = 'dot'; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; stage.append(d)
  })
}
function spot(el) {                                    // 找一個真的點得到的位置
  const r = core(el).getBoundingClientRect(), s = stage.getBoundingClientRect(); let best, bd = 1e9
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
    const x = r.left + r.width * i / 12, y = r.top + r.height * j / 12, t = document.elementFromPoint(x, y)
    if (t && stage.contains(t) && !t.closest('[data-name]') && top(t) === el) { const d = (i - 6) ** 2 + (j - 6) ** 2; if (d < bd) { bd = d; best = { x: (x - s.left) / k, y: (y - s.top) / k, cx: x, cy: y } } }
  }
  return best
}
// 3D 圖層全部載好才換上去；沒載到就留著 2D 圖
const pack = {}
const load = id => pack[id] = pack[id] || fetch(`art_${id}.json`).then(r => r.json()).catch(e => { delete pack[id]; throw e })
let solid = Promise.resolve()
function solidify() { solid = solidify_() }
function solidify_() {
  const me = cur; stage.classList.remove('solid')
  const clean = story && me.n3
  return Promise.all([load(me.id), clean ? load(me.id + 'n') : null]).then(async ([p, c]) => {   // 故事用沒有人影的地面
    if (cur !== me) return
    const L = [...stage.querySelectorAll('.r[data-src]')]; L.forEach(i => { const n = i.dataset.src, q = c && c[n]; if (q) ['x', 'y', 'width', 'height'].forEach((a, j) => i.setAttribute(a, clean[n][j])); i.setAttribute(i.localName === 'img' ? 'src' : 'href', 'data:image/webp;base64,' + (q || p[n])) })
    await Promise.all(L.map(i => i.decode ? i.decode().catch(() => {}) : 0))
    if (cur !== me || !L[0] || !L[0].isConnected) return
    stage.classList.add('solid'); const nx = scenes[scenes.indexOf(me) + 1]; if (nx && !story) load(nx.id).catch(() => {})
  }).catch(() => {})
}
let story = false
function open(id, st = false) {
  story = st
  cur = scenes.find(s => s.id === id) || scenes[0]
  stage.innerHTML = cur.h + `<svg id="fx" width="${cur.w}" height="900" viewBox="0 0 ${cur.w} 900" aria-hidden="true"></svg>`
  ;[...stage.children].forEach((c, i) => { c.style.zIndex = (i + 1) * 10; c.dataset.i = i; if (story && c.dataset.name) c.remove() })
  $('fx').style.zIndex = 540; solidify(); fx = $('fx'); taps = new Map(); found = new Set(); kinds = new Set([...stage.querySelectorAll('[data-o]')].filter(e => top(e) === e).map(e => e.dataset.o)); ['broken', ...cur.skip || []].forEach(o => kinds.delete(o))
  const i = scenes.indexOf(cur); $('name').textContent = (i && i < 9 ? i + '　' : '') + cur.n
  document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.id === cur.id)); score(); fit()
}
$('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { open(b.dataset.id); b.scrollIntoView({ inline: 'center', block: 'nearest' }) } })
$('hint').addEventListener('click', () => { hints = !hints; $('hint').setAttribute('aria-pressed', hints); dots() })
$('mute').addEventListener('click', () => { sound = !sound; $('mute').setAttribute('aria-pressed', sound) }); $('mute2').addEventListener('click', () => { $('mute').click(); $('mute2').classList.toggle('offf', !sound) })
addEventListener('resize', () => cur && fit())
let later; view.addEventListener('scroll', () => { clearTimeout(later); later = setTimeout(dots, 180) })
Promise.all(['scenes.json', 'sprites.json'].map(f => fetch(f).then(r => r.json()))).then(([d, q]) => {
  scenes = d; $('sprites').innerHTML = q.map(e => `<symbol id="sp-${e.id}" overflow="visible">${e.svg}</symbol>`).join('')
  $('nav').innerHTML = d.map((s, i) => `<button data-id="${s.id}" aria-label="${s.n}">${i === 0 ? '全景' : i === 9 ? '燈節' : i}</button>`).join('')
  Toy.boot = true; dispatchEvent(new Event('toy'))
}).catch(() => { $('name').textContent = '畫面沒有載入，請重新整理。' })
window.__toy = { spot, top, FX, get stage() { return stage }, open }
window.Toy = { eggs: true, open, fit, ctx, tone, noise, note, pop, boing, tada, low, rustle, splash, Z, ready: () => solid, get stage() { return stage }, get k() { return k }, get sound() { return sound }, set sound(v) { sound = v }, get data() { return scenes }, boot: null }
}
