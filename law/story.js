// 誰說了算？：說故事的引擎（說話、嘴型、走路、選擇、拖曳）。劇情在 chapters.js
const NAMES = { ox: '小牛', rabbit: '小兔', fox: '小狐狸', bear: '大熊', monkey: '小猴', pig: '小豬', sheep: '小羊', deer: '小鹿', turtle: '小烏龜', owl: '貓頭鷹', elephant: '象奶奶', nar: '', all: '大家' }
const HT = { ox: 1, rabbit: .96, fox: .94, bear: 1.2, monkey: .9, pig: .95, sheep: .92, deer: 1.06, turtle: .66, owl: .82, elephant: 1.36 }
const $ = id => document.getElementById(id)
let FAST = false; try { FAST = sessionStorage.getItem('fast') === '1' } catch {}
let run = 0, V = {}, POSE = {}, THUMB = {}, PROP = {}, A = {}, X = {}, stage, skip = null, again_ = null, voiceNow = null, NIGHT = false
class Gone extends Error {}
const live = id => { if (id !== run) throw new Gone() }
const wait = async ms => { const id = run; await new Promise(r => setTimeout(r, FAST ? 4 : ms)); live(id) }
const b64 = s => 'data:image/webp;base64,' + s
const el = (cls, css = {}, html = '', to = stage) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, css); d.innerHTML = html; to.append(d); return d }

// ---------- 載入 ----------
const got = {}
const getJSON = f => got[f] = got[f] || fetch(f).then(r => { if (!r.ok) throw Error(f); return r.json() }).catch(e => { delete got[f]; throw e })
const cast_ = loadCast
const pk = {}
const pack = n => pk[n] = pk[n] || fetch(`voice_${n}.mp3`).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer() }).then(b => new Promise((o, e) => Toy.ctx().decodeAudioData(b, o, e))).catch(() => { delete pk[n]; return null })

// ---------- 說話 ----------
const speakers = who => who === 'all' ? Object.values(A).filter(a => !a.hush) : A[who] ? [A[who]] : []
function stopVoice() { if (voiceNow) { try { voiceNow.stop() } catch {} voiceNow = null } if (skip) skip() }
async function say(who, text, pose, { vol = 1, sub = true } = {}) {
  const id = run; stopVoice()
  if (pose && A[who]) A[who].pose(pose)
  const v = V[who + '|' + text], sp = speakers(who), dur = v ? v[2] : 500 + text.length * 210
  if (sub) caption(who, text)
  let buf = null; if (v && Toy.sound && !FAST) { buf = await Promise.race([pack(v[0]), new Promise(r => setTimeout(() => r(null), 6000))]); live(id) }
  if (window.__hold) { sp.forEach(a => a.mouth(2)); await window.__hold(who + '｜' + text); live(id) }
  sp.forEach(a => a.talk(true))
  await new Promise(done => {
    let raf, end; const t0 = performance.now()
    const fin = () => { cancelAnimationFrame(raf); clearTimeout(end); skip = null; sp.forEach(a => a.talk(false)); done() }
    if (buf) { const c = Toy.ctx(), s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = 1.25 * vol; s.connect(g).connect(c.destination); s.start(0, v[1], v[2] / 1000); voiceNow = s }
    const step = () => {                            // 嘴巴跟著聲音的大小開合
      const t = performance.now() - t0, m = v ? +(v[3][Math.floor(t / 50)] || 0) : t < dur - 120 ? [0, 1, 2, 1][Math.floor(t / 110) % 4] : 0
      sp.forEach((a, i) => a.mouth(sp.length > 2 && i % 2 ? (m ? 3 - m : 0) : m)); raf = requestAnimationFrame(step)
    }
    if (!FAST) step(); end = setTimeout(fin, FAST ? 2 : dur + 60)
    skip = () => { if (voiceNow) { try { voiceNow.stop() } catch {} voiceNow = null } fin() }
  })
  live(id); await wait(who === 'nar' ? 260 : 180)
}
const nar = (t, o) => say('nar', t, null, o), all = (t, p) => { if (p) Object.values(A).forEach(a => a.has(p) && !a.hush && a.pose(p)); return say('all', t) }
function caption(who, t) { const c = $('cap'); c.innerHTML = t ? (NAMES[who] ? `<b class="n-${who}">${NAMES[who]}</b>` : '') + t : ''; c.classList.toggle('on', !!t) }

// ---------- 等孩子做事 ----------
// 8 秒沒動作重念一次，再 8 秒發亮
function idle(ask, glow) {
  let n = 0, t, dead = false; const id = run
  const next = () => { if (dead || FAST) return; clearTimeout(t); t = setTimeout(async () => { if (dead || id !== run) return; n++; if (n % 2) { try { await ask() } catch { return } } else glow && glow(true); next() }, 8000) }
  next(); again_ = async () => { try { await ask() } catch {} next() }
  return { touch() { n = 0; glow && glow(false); next() }, end() { dead = true; clearTimeout(t); again_ = null } }
}
const poke = d => { d.classList.add('glow'); const r = d.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!t || (t !== d && !d.contains(t))) (window.__cov ||= []).push((d.className || '') + ' ' + $('cap').innerText + ' ← ' + (t ? t.tagName + '.' + (t.className.baseVal ?? t.className) : '畫面外')); d.click() }
const auto = f => { if (window.__auto) setTimeout(f, 6) }
// 圖卡選擇：opts=[{t:念的字, p:[圖…], k}]
async function choose_(who, q, opts, { pose, tried = new Set() } = {}) {
  const id = run, box = el('ask', { zIndex: 600 }), cards = opts.map(o => { const c = document.createElement('button'); c.className = 'card' + (tried.has(o.k) ? ' tried' : ''); c.innerHTML = `<span class="pic n${o.p.length}"></span><span class="tx">${o.t}</span>`; o.p.forEach(p => { const i = new Image(); i.alt = ''; i.draggable = false; const m = p.match(/^(\w+)_(\w+)$/); i.src = b64(m ? THUMB[p] : PROP[p][0]); c.firstChild.append(i) }); c.setAttribute('aria-label', o.t); box.append(c); return c })
  let over = false; eggs(true)
  const k = await new Promise(res => {
    const pick = i => { if (over) return; over = true; Toy.pop(); cards.forEach((c, j) => c.classList.toggle(j === i ? 'yes' : 'no', true)); stopVoice(); res(opts[i].k) }
    cards.forEach((c, i) => c.addEventListener('click', e => { e.stopPropagation(); I && I.end(); pick(i) }))
    const read = async () => { await say(who, q, pose); for (let i = 0; i < opts.length && !over; i++) { cards[i].classList.add('hot'); try { await say('nar', opts[i].t, null, { sub: false }) } finally { cards[i].classList.remove('hot') } } }
    let I = null; read().then(() => { if (!over) I = idle(read, g => cards.forEach(c => c.classList.toggle('glow', g))) }).catch(() => {})
    if (window.__auto) setTimeout(() => poke(cards[window.__auto(opts, tried)]), 6)
  })
  live(id); eggs(false); again_ = null; tried.add(k); await wait(480); box.remove(); caption('', ''); return k
}
// 點畫面上的位置：spots=[{x,y,r,k}]，點到 need 個為止；each(k) 每點一個做的事
async function tap_(who, q, spots, { each, need = spots.length, glow = false, pose, egg = false } = {}) {
  const id = run; const said = say(who, q, pose).catch(() => {}); if (window.__hold) await said; let left = need
  await new Promise((res, rej) => {
    const els = spots.map(s => { const d = document.createElement('button'); d.className = 'spot' + (glow ? ' glow' : ''); d.setAttribute('aria-label', '點這裡'); Object.assign(d.style, { left: s.x - s.r + 'px', top: s.y - s.r + 'px', width: s.r * 2 + 'px', height: s.r * 2 + 'px', zIndex: 590 }); stage.append(d); return d })
    const I = idle(() => say(who, q), g => els.forEach(e => e.classList.toggle('glow', glow || g))); let busy = false; eggs(egg)
    const hit = async (d, s) => {
      if (busy) return; busy = true; I.touch(); Toy.pop(); d.remove(); stopVoice()
      try { live(id); if (each) await each(s.k) } catch (e) { I.end(); return rej(e) }
      busy = false; if (--left <= 0) { I.end(); els.forEach(e => e.remove()); eggs(false); res() } else if (window.__auto) go()
    }
    els.forEach((d, i) => d.addEventListener('click', e => { e.stopPropagation(); hit(d, spots[i]) }))
    const go = () => setTimeout(() => { const d = els.find(e => e.isConnected); d && poke(d) }, 6); auto(go)
  }); live(id)
}
// 拖曳：items=[道具或演員]，zones=[{k,x,y,r}]，drop(item,zone) 回傳 true 就結束
async function drag_(who, q, items, zones, drop, { pose, ring = true, done } = {}) {
  const id = run; const said = say(who, q, pose).catch(() => {}); if (window.__hold) await said
  await new Promise((res, rej) => {
    const rs = zones.map(z => el('zone', { left: z.x - z.r + 'px', top: z.y - z.r + 'px', width: z.r * 2 + 'px', height: z.r * 2 + 'px', zIndex: 12, opacity: ring ? '' : 0 })), off = []
    let busy = false, ended = false, hand = null
    const showHand = g => { if (hand) { hand.remove(); hand = null } if (!g || !items.length) return; const o = items.find(i => !i.done) || items[0], z = zones.find(z => z.k !== o.at) || zones[0], c = mid(o); hand = el('finger', { zIndex: 620, left: c.x + 'px', top: c.y + 'px' }); hand.animate([{ transform: 'none', opacity: 0 }, { transform: 'none', opacity: 1, offset: .15 }, { transform: `translate(${z.x - c.x}px,${z.y - c.y}px)`, opacity: 1, offset: .8 }, { transform: `translate(${z.x - c.x}px,${z.y - c.y}px)`, opacity: 0 }], { duration: 2200, iterations: 3 }) }
    const mid = o => o instanceof Actor ? { x: o.x, y: o.y - 260 * o.q } : { x: o.x, y: o.y }
    const I = idle(() => say(who, q), showHand)
    const end = () => { if (ended) return; ended = true; I.end(); showHand(false); off.forEach(f => f()); rs.forEach(r => r.remove()); if (btn) btn.remove(); res() }
    let btn = null; if (done) { btn = document.createElement('button'); btn.className = 'okb'; btn.setAttribute('aria-label', '好了'); btn.innerHTML = '<svg viewBox="0 0 40 40" width="52" height="52"><path d="M8 21 L17 30 L33 11" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>好了'; Object.assign(btn.style, done); btn.style.zIndex = 600; stage.append(btn); btn.addEventListener('click', e => { e.stopPropagation(); Toy.pop(); end() }) }
    const land = async (o, z) => { busy = true; try { live(id); if (await drop(o, z)) return end(); live(id) } catch (e) { I.end(); return rej(e) } finally { busy = false } if (window.__auto) step() }
    items.forEach(o => {
      const e = o.el; e.classList.add('grab'); let s = null
      const dn = ev => { if (busy || o.done || ended) return; ev.preventDefault(); ev.stopPropagation(); I.touch(); e.setPointerCapture(ev.pointerId); o.held = 1; s = { px: ev.clientX, py: ev.clientY, x: o.x, y: o.y, z: e.style.zIndex, c: mid(o) }; e.style.zIndex = 580; e.classList.add('held'); stopVoice(); Toy.pop() }
      const mv = ev => { if (!s) return; o.to(s.x + (ev.clientX - s.px) / Toy.k, s.y + (ev.clientY - s.py) / Toy.k) }
      const up = () => { if (!s) return; const q = s; s = null; o.held = 0; e.classList.remove('held'); e.style.zIndex = q.z; const c = mid(o), z = zones.filter(z => Math.hypot(z.x - c.x, z.y - c.y) < z.r * 1.15).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; if (z) { Toy.note(4); land(o, z) } else { o.to(q.x, q.y); if (Math.hypot(c.x - q.c.x, c.y - q.c.y) > 20) Toy.boing() } }
      const ck = ev => ev.stopPropagation()
      e.addEventListener('pointerdown', dn); e.addEventListener('pointermove', mv); e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); e.addEventListener('click', ck)
      off.push(() => { e.classList.remove('grab', 'held'); e.removeEventListener('pointerdown', dn); e.removeEventListener('pointermove', mv); e.removeEventListener('pointerup', up); e.removeEventListener('pointercancel', up); e.removeEventListener('click', ck) })
    })
    const step = () => setTimeout(() => { if (ended) return; const a = window.__drag && window.__drag(items, zones); if (a === 'ok') return poke(btn); const o = a ? a[0] : items.find(i => !i.done), z = a ? a[1] : zones[0]; if (o) land(o, z) }, 6); auto(step)
  }); live(id)
}
// 大按鈕按 n 次
async function press_(who, q, pic, n, each) {
  const id = run; const said = say(who, q).catch(() => {}); if (window.__hold) await said
  const b = document.createElement('button'); b.className = 'big'; b.style.zIndex = 600; b.setAttribute('aria-label', '按這裡'); pimg(pic, b); stage.append(b)
  await new Promise((res, rej) => { let i = 0, busy = false; const I = idle(() => say(who, q), g => b.classList.toggle('glow', g)); b.addEventListener('click', async e => { e.stopPropagation(); if (busy) return; busy = true; I.touch(); stopVoice(); b.style.setProperty('--s', 1 + (i + 1) * .16); try { await each(i++); live(id) } catch (x) { I.end(); return rej(x) } busy = false; if (i >= n) { I.end(); res() } else auto(() => poke(b)) }); auto(() => poke(b)) })
  b.remove()
}
const busy = f => async (...a) => { const t = {}; HD.busy.add(t); try { return await f(...a) } finally { HD.busy.delete(t) } }
const choose = busy(choose_), tap = busy(tap_), drag = busy(drag_), press = busy(press_)
const retry = (t = '嗯，好像還有人不開心。我們再試試看。') => say('ox', t, A.ox && A.ox.has('t') ? 't' : null)
const sweep = async f => { await tint('#0B1230', 1, 420); f(); await tint('', 0, 420) }

// ---------- 亮燈 ----------
async function lamp(n, motto) {
  caption('', '')
  const id = run, o = el('lampo', { zIndex: 700 }), row = el('row', {}, '', o), L = [...Array(8)].map((_, i) => { const c = el('lp' + (i < n - 1 ? ' lit' : ''), {}, '', row); pimg('lanternoff', c); pimg('lantern', c).classList.add('on'); return c }); el('mt', {}, motto, o)
  await wait(500); L[n - 1].classList.add('lit', 'now'); Toy.tada(); await wait(1200)
  await say('ox', motto, 'h', { sub: false }); await say('all', motto, null, { sub: false }); save(n)
  const again = await new Promise(res => { const bar = el('bar', {}, '', o); const mk = (c, l, svg, v) => { const b = document.createElement('button'); b.className = c; b.setAttribute('aria-label', l); b.innerHTML = svg + `<span>${l}</span>`; b.addEventListener('click', e => { e.stopPropagation(); Toy.pop(); res(v) }); bar.append(b) }; mk('sm', '回村子', ICON.home, 'home'); mk('nx', n < 8 ? '下一章' : '燈節', ICON.next, 'next'); auto(() => res(window.__auto_next || 'home')) })
  live(id); return again
}
const ICON = { home: '<svg viewBox="0 0 40 40" width="40" height="40"><path d="M5 20 L20 6 L35 20 M10 17 V34 H30 V17" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>', next: '<svg viewBox="0 0 40 40" width="40" height="40"><path d="M12 6 L30 20 L12 34 Z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>' }

// ---------- 存檔 ----------
let S = { done: 0, intro: 0, end: 0, open: 0 }; try { S = { ...S, ...JSON.parse(localStorage.getItem('lawvillage.hd') || localStorage.getItem('lawvillage.v1') || '{}') } } catch {}
const store = () => { try { localStorage.setItem('lawvillage.hd', JSON.stringify(S)) } catch {} }
const save = n => { if (n > S.done) S.done = n; store() }
