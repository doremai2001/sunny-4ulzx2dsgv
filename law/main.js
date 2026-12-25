// 首頁（村子地圖）、選章節、點點看、家長頁
const SPOTS = [[235, 668], [1450, 300], [1370, 470], [455, 400], [1165, 372], [1290, 772], [660, 730], [128, 470]]
const TITLES = ['橋', '紅風箏', '南瓜約定', '破窗戶', '積木塔', '看戲台', '大熊的抱抱', '新鄰居']
const mode = m => { document.body.className = m; Toy.fit() }
function quit() { run++; stopVoice(); again_ = null; document.querySelectorAll('.tint').forEach(t => t.remove()) }
async function home() {
  quit(); const id = run; mode('home'); caption('', ''); Object.values(A).forEach(a => a.off()); A = {}; X = {}
  Toy.open('map', true); stage = Toy.stage; Toy.eggs = true; PROP = await getJSON('props.json'); if (id !== run) return
  el('logo', {}, '<b>誰</b><b>說</b><b>了</b><b>算</b><b>？</b>').setAttribute('aria-label', '誰說了算？')
  const L = [...stage.querySelectorAll('[data-o=dimlamp]')], P = [[-226, -232], [-158, -214], [-92, -232], [-30, -244], [34, -240], [98, -228], [164, -216], [228, -234]]
  P.slice(0, S.done).forEach(([a, b], i) => { L[i].style.display = 'none'; el('glow sm', { left: 800 + a + 'px', top: 660 + b + 27 + 'px', zIndex: 14 }); prop('h' + i, 'lantern', 800 + a, 660 + b + 23, 74, { z: 15 }) })
  const nx = S.done + 1, mk = (x, y, n, cls, label, f) => { const b = document.createElement('button'); b.className = 'badge ' + cls; b.style.left = x + 'px'; b.style.top = y + 'px'; b.innerHTML = n; b.setAttribute('aria-label', label); b.addEventListener('click', e => { e.stopPropagation(); f(b) }); stage.append(b); return b }
  const free = S.intro || S.open
  SPOTS.forEach(([x, y], i) => { const n = i + 1, ok = S.open || (free && n <= nx); mk(x, y, n, S.done >= n ? 'did' : ok ? (n === nx ? 'now' : '') : 'lock', `第 ${n} 章 ${TITLES[i]}`, b => { if (ok) play('c' + n); else { Toy.boing(); b.animate([0, -6, 6, -4, 0].map(d => ({ translate: d + 'px 0' })), 300) } }) })
  if (S.done >= 8 || S.open) mk(800, 250, '燈節', 'fest' + (S.end ? ' did' : ' now'), '燈節', () => play('fin'))
  if (!S.intro) { const b = mk(850, 790, ICON.next + '開始', 'go now', '開始', () => play('pro')); b.style.zIndex = 620 }
  else if (nx <= 8) { mk(850, 790, ICON.next + (S.done ? '繼續' : '第 1 章'), 'go', '繼續故事', () => play('c' + nx)); mk(1062, 830, '重看開場', 'mini', '重看開場', () => play('pro')) }
}
async function play(k) {
  Toy.ctx(); quit(); const id = run; mode('play'); $('load').classList.add('on')
  try {
    PROP = await getJSON('props.json'); live(id); [k, 'x'].forEach(pack)
    const hide = () => $('load').classList.remove('on'); setTimeout(hide, FAST ? 5 : 900)
    const r = await CH[k](); live(id); hide()
    if (r === 'next') return play(k === 'c8' ? 'fin' : 'c' + (+k[1] + 1)); home()
  } catch (e) { if (e instanceof Gone) return; console.error(e); window.__err = String(e && e.stack || e); $('load').classList.remove('on'); caption('nar', '哎呀，載入出了問題。按左上角的房子，再試一次。') }
}
$('home').addEventListener('click', () => { Toy.pop(); home() })
$('again').addEventListener('click', () => { if (again_) { stopVoice(); again_() } })
$('ff').addEventListener('click', () => { if (skip) stopVoice() })
$('free').addEventListener('click', () => { quit(); mode('free'); Toy.eggs = true; Toy.open('map') })
$('back').addEventListener('click', home)
$('par').addEventListener('click', () => { $('parents').showModal() })
$('pclose').addEventListener('click', () => { $('parents').close() })
$('unlock').addEventListener('change', e => { S.open = e.target.checked ? 1 : 0; store(); home() })
$('reset').addEventListener('click', e => { const b = e.target; if (b.dataset.sure) { S = { done: 0, intro: 0, end: 0, open: 0 }; store(); $('unlock').checked = false; b.dataset.sure = ''; b.textContent = '清除進度'; $('parents').close(); home() } else { b.dataset.sure = 1; b.textContent = '再按一次，確定清除' } })
addEventListener('visibilitychange', () => { if (document.hidden && voiceNow) { try { voiceNow.stop() } catch {} voiceNow = null } })
const boot = () => { getJSON('voice.json').then(v => { V = v }).catch(() => {}).then(() => { $('unlock').checked = !!S.open; home() }) }
Toy.boot ? boot() : addEventListener('toy', boot, { once: true })
