// 首頁（村子地圖）、選章節、點點看、家長頁
const SPOTS = [[235, 668], [1450, 300], [1370, 470], [455, 400], [1165, 372], [1290, 772], [660, 730], [128, 470]]
const TITLES = ['橋', '紅風箏', '南瓜約定', '破窗戶', '積木塔', '看戲台', '大熊的抱抱', '新鄰居']
const mode = m => { document.body.className = m; Toy.fit() }
function quit() { run++; stopVoice(); again_ = null; HD.busy.clear(); tint('', 0, 200).catch(() => {}) }
async function home() {
  quit(); const id = run; mode('home'); caption('', ''); Object.values(A).forEach(a => a.off()); Object.values(X).forEach(o => o.off()); A = {}; X = {}
  Toy.open('map', true); stage = Toy.stage; Toy.eggs = true; 
  el('logo', {}, '<b>誰</b><b>說</b><b>了</b><b>算</b><i>HD</i>').setAttribute('aria-label', '誰說了算 HD')
  $('load').classList.remove('on'); for (let i = 0; i < S.done; i++) W3.big[i].set(true)
  loadCast(['ox', 'rabbit', 'bear']).then(() => { if (id !== run) return; put('ox', 'v', 420, 885, 300, { z: 50 }); put('rabbit', 'h', 555, 880, 225) }).catch(() => {})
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
    [k, 'x'].forEach(pack)
    const hide = () => $('load').classList.remove('on'); setTimeout(hide, FAST ? 5 : 900)
    const r = await CH[k](); live(id); hide()
    if (r === 'next') return play(k === 'c8' ? 'fin' : 'c' + (+k[1] + 1)); home()
  } catch (e) { if (e instanceof Gone) return; console.error(e); window.__err = String(e && e.stack || e); $('load').classList.remove('on'); caption('nar', '哎呀，載入出了問題。按左上角的房子，再試一次。') }
}
$('home').addEventListener('click', () => { Toy.pop(); home() })
$('again').addEventListener('click', () => { if (again_) { stopVoice(); again_() } })
$('ff').addEventListener('click', () => { if (skip) stopVoice() })
const freeOpen = id => { quit(); Object.values(A).forEach(a => a.off()); Object.values(X).forEach(o => o.off()); A = {}; X = {}; mode('free'); Toy.eggs = true; Toy.open(id); stage = Toy.stage }
$('free').addEventListener('click', () => freeOpen('map'))
$('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) freeOpen(b.dataset.id) })
$('back').addEventListener('click', home)
$('par').addEventListener('click', () => { $('pfps').textContent = `這台裝置：每秒 ${Math.round(HD.fps || 0)} 格，畫質 ${['最高', '高', '中', '省電'][W3.q]}（跑不動會自動降低）`; $('parents').showModal() })
$('pclose').addEventListener('click', () => { $('parents').close() })
$('unlock').addEventListener('change', e => { S.open = e.target.checked ? 1 : 0; store(); home() })
$('reset').addEventListener('click', e => { const b = e.target; if (b.dataset.sure) { S = { done: 0, intro: 0, end: 0, open: 0 }; store(); $('unlock').checked = false; b.dataset.sure = ''; b.textContent = '清除進度'; $('parents').close(); home() } else { b.dataset.sure = 1; b.textContent = '再按一次，確定清除' } })
addEventListener('visibilitychange', () => { if (document.hidden && voiceNow) { try { voiceNow.stop() } catch {} voiceNow = null } })
const boot = () => { getJSON('voice.json').then(v => { V = v }).catch(() => {}).then(() => { $('unlock').checked = !!S.open; home() }) }
Toy.boot ? boot() : addEventListener('toy', boot, { once: true })
