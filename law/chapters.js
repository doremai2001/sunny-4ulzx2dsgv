// 劇情。台詞寫法固定成 say('誰','話') / nar('話') / all('話') / motto，錄音程式會從這裡抓
const ALLC = ['ox', 'rabbit', 'fox', 'bear', 'monkey', 'pig', 'sheep', 'deer', 'turtle', 'owl', 'elephant']
const deck = (b = 660) => x => { const t = (x - 180) / 840; return t < 0 ? b - 10 : t > 1 ? b - 20 : b - 8 - 300 * t * (1 - t) }
const boom = () => { Toy.noise(.5, 1400, .6); Toy.noise(.4, 500, .5, .1); W3.shake = 1 }
const clap = () => { Toy.noise(.06, 1800, .7); Toy.noise(.05, 2600, .5, .02) }
const puff = (x, y) => { for (let i = 0; i < 5; i++) { const d = el('dust', { left: x + 'px', top: y + 'px', zIndex: 560 }); d.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: `translate(${(i - 2) * 46}px,${-20 - (i % 2) * 40}px) scale(1.5)`, opacity: 0 }], { duration: 700 }).finished.then(() => d.remove(), () => d.remove()) } }

const CH = {
  // ---------- 序幕 ----------
  async pro() {
    await cast_(['ox', 'elephant', 'monkey', 'deer', 'turtle', 'rabbit', 'bear', 'fox', 'pig', 'sheep']); await scene_('map'); front(false)
    const P = { elephant: [185, 790, 265], bear: [425, 795, 265], rabbit: [628, 800, 265], fox: [985, 800, 265, 1], pig: [1175, 795, 265, 1], sheep: [1350, 795, 265, 1], monkey: [305, 885, 235], deer: [528, 890, 215], turtle: [1082, 888, 265, 1], ox: [803, 885, 320] }
    Object.entries(P).forEach(([k, [x, y, H, f]], i) => { put(k, 'n', x < 803 ? -120 - i * 60 : 1720 + i * 40, y, H, { z: 40 + (y > 850 ? 10 : 0) }) })
    const go = Promise.all(Object.entries(P).map(async ([k, [x, y, , f]], i) => { await wait(i * 180); await A[k].walk(x, y, 2600); A[k].to(x, y, { flip: !!f }) }))
    await nar('動物們走了好遠好遠的路，找到一個新的山谷。這裡有河，有草地，還有一棵好大的樹。'); await go
    A.monkey.jump(3); await say('monkey', '哇！這裡什麼規則都沒有！', 'l')
    Object.values(A).forEach(a => a.jump(2)); await all('沒有規則！太棒了！', 'l')
    face(Object.fromEntries(Object.keys(A).map(k => [k, 'n']))); await say('turtle', '那……如果有事情，要問誰呢？', 's')
    face({ monkey: 'n', rabbit: 'u', pig: 'u' }); await say('elephant', '我們來找一個，願意聽大家說話的人。', 'h')
    A.deer.jump(2); await say('deer', '小牛！小牛最會聽人說話！', 'l')
    face({ rabbit: 'l', pig: 'h', bear: 'h', sheep: 'h', fox: 'h', turtle: 'h', monkey: 'l', ox: 's' }); await all('小牛！小牛！')
    await say('ox', '我一個人有點緊張。你可以幫我嗎？', 'w')
    A.ox.pose('v'); await wait(700); const hp = A.ox.handPx(); await tap('ox', '點我的手，跟我擊掌！', [{ x: hp.x, y: hp.y - 8, r: 92, k: 1 }], { glow: true, each: async () => { clap(); A.ox.pose('l'); A.ox.jump(2); Toy.tada(); await wait(900) } })
    await say('ox', '太好了！有你在，我就不緊張了。', 'h')
    stage.querySelectorAll('[data-o=dimlamp]').forEach((e, i) => setTimeout(() => FAST || e.animate([{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }], { duration: 500 }), i * 140))
    await say('elephant', '樹上有八盞燈。每次大家一起想出好辦法，就會亮一盞。', 'n')
    S.intro = 1; store(); return 'home'
  },
  // ---------- 1 橋 ----------
  async c1() {
    await cast_(['ox', 'monkey', 'pig', 'turtle', 'bear', 'sheep']); await scene_('s1'); layer(3, false); layer(8, false); const D = deck()
    const start = () => { put('monkey', 'u', 90, 650, 270, { z: 30 }); put('pig', 'f', 395, D(395), 270, { z: 31 }).hold('pumpkin', 205, 345, 190); put('turtle', 'w', 548, D(548) + 4, 270, { z: 33 }); put('bear', 'f', 706, D(706), 270, { z: 32, flip: true }); put('sheep', 's', 930, D(930) + 8, 270, { z: 30, flip: true }) }
    start(); put('ox', 'n', 1300, 880, 290, { z: 95, flip: true })
    await nar('早上，大家都要過橋。可是橋只有一點點寬。'); layer(8, true); Toy.boing()
    A.pig.shake(); await say('pig', '我先過！大熊給我的南瓜好重喔！', 'f'); A.bear.shake(); await say('bear', '我先來的！', 'f'); A.turtle.shake(); await say('turtle', '我……我被夾住了……', 'w')
    await A.ox.walk(1085, 880); layer(8, false); Toy.Z.whistle(); await say('ox', '停一下！再擠下去，誰都過不去。我們來想一個辦法。', 'f'); face({ ox: 'n', pig: 'w', bear: 'n', turtle: 's' })
    const L = { pig: ['東西很重，我站不久。', 'w'], bear: ['我站在這裡好久了。', 's'], turtle: ['我走得慢，每次都輪不到我。', 's'] }
    await tap('ox', '我們先聽聽他們怎麼說。點一點他們。', [{ x: 395, y: 470, r: 78, k: 'pig' }, { x: 548, y: 520, r: 72, k: 'turtle' }, { x: 716, y: 410, r: 92, k: 'bear' }], { pose: 'h', each: async k => { if (k === 'pig') await say('pig', '東西很重，我站不久。', 'w'); if (k === 'bear') await say('bear', '我站在這裡好久了。', 's'); if (k === 'turtle') await say('turtle', '我走得慢，每次都輪不到我。', 's') } })
    const tried = new Set()
    for (;;) {
      const k = await choose('ox', '橋上要有什麼規則呢？', [{ k: 'a', t: '力氣大的先過', p: ['bear_f'] }, { k: 'b', t: '一邊過完，換另一邊', p: ['swap'] }, { k: 'c', t: '先到的先過', p: ['queue'] }], { tried, pose: 't' })
      A.ox.pose('n')
      if (k === 'a') {
        A.pig.walk(300, 0, 700, D); A.turtle.pose('s').walk(200, 0, 900, D); await wait(900); A.bear.pose('l'); await A.bear.walk(-90, 0, 2600, D); A.pig.pose('h'); await A.pig.walk(1260, 0, 3000, D)
        const t = dusk(.55); await say('nar', '大熊過了，小豬過了。太陽下山，小烏龜還在等。'); await t; await say('turtle', '怎麼還沒輪到我？', 's'); await retry(); await sweep(() => { start(); face({ pig: 'w', bear: 'n', turtle: 's' }) }); continue
      }
      if (k === 'b') {
        await say('nar', '一邊先過，另一邊等一等。'); A.bear.walk(1130, 0, 1500, D); A.sheep.walk(1240, 640, 900); await wait(1200)
        A.pig.pose('h'); const a = A.pig.walk(1290, 0, 3400, D); await wait(500); A.monkey.pose('h'); const b = A.monkey.walk(1290, 0, 3800, D); await wait(300); A.turtle.pose('h'); await A.turtle.walk(1010, 0, 3200, D); await a; await b
        A.turtle.walk(1180, 640, 900); await wait(700); A.bear.pose('h'); const c = A.bear.walk(120, 0, 3000, D); await wait(700); A.sheep.pose('h'); await A.sheep.walk(270, 0, 3200, D); await c
        await say('nar', '兩邊輪流走，每個人都過了橋！')
      } else {
        await say('ox', '請大家排隊，照順序走。', 'f'); A.ox.pose('h'); await Promise.all([A.pig.walk(300, 0, 700, D), A.turtle.walk(190, 0, 1200, D)]); A.bear.pose('h'); const b = A.bear.walk(110, 0, 2600, D); await wait(1500); A.sheep.pose('h'); const c = A.sheep.walk(10, 0, 3400, D); await wait(1700); A.pig.pose('h'); const a = A.pig.walk(1290, 0, 3000, D); await wait(700); A.monkey.pose('h'); const d = A.monkey.walk(1290, 0, 3600, D); await wait(500); A.turtle.pose('h'); await A.turtle.walk(1010, 0, 3200, D); await a; await b; await c; await d
        await say('nar', '照著順序走，每個人都過了橋！')
      }
      break
    }
    await sweep(() => { put('turtle', 'l', 560, D(560) + 4, 270, { z: 33 }); put('bear', 'h', 330, D(330), 270, { z: 32 }); put('sheep', 'n', 780, D(780), 270, { z: 32, flip: true }); put('monkey', 'h', 110, 655, 270, { z: 30 }); put('pig', 'h', 1010, D(1010), 260, { z: 30, flip: true }); A.ox.to(980, 890, { flip: true }).pose('h') })
    A.turtle.jump(3); await say('turtle', '輪到我了！我過橋了！', 'l'); await say('sheep', '可是晚上好暗，我昨天差一點掉下去。', 'w'); await say('bear', '那天黑以後，就把橋關起來！', 'f')
    await say('ox', '大家都同意嗎？', 'o'); await all('同意！', 'l')
    const s = prop('sign', 'sign', 620, 690, 260, { z: 70 }).pop(); await drag('ox', '請你把「天黑關橋」的牌子，掛到橋邊。', [s], [{ k: 1, x: 190, y: 640, r: 120 }], async () => { await s.fly(180, 640, 300); clap(); return true }, { pose: 'h' })
    await say('ox', '掛好了！以後天黑，就不過橋。', 'h')
    return lamp(1, '大家都要用的東西，要有大家都同意的規則。')
  },
  // ---------- 2 紅風箏 ----------
  async c2() {
    await cast_(['ox', 'monkey', 'sheep', 'elephant']); await scene_('s2'); layer(1, false)
    const kt = prop('kite', 'kite', 470, 690, 230, { z: 40, r: 70 }); put('monkey', 'n', -120, 810, 400, { z: 45 })
    Toy.Z.wind(); await nar('風好大。一個紅色的風箏，掉在草地上。'); await A.monkey.walk(300, 810)
    A.monkey.pose('l').jump(2); kt.off(); layer(1, true); A.monkey.pose('k'); await say('monkey', '哇！我撿到風箏了！撿到就是我的！', 'k')
    put('sheep', 'c', 1320, 810, 400, { z: 44, flip: true }); await A.sheep.walk(960, 810); await say('sheep', '嗚……', 'c'); put('ox', 'n', 640, 1300, 400, { z: 50 }); A.ox.face = false; await A.ox.walk(650, 850, 900); A.ox.face = true
    await say('ox', '小羊，你怎麼了？', 'w'); await say('sheep', '那個風箏……好像是……', 's'); await say('monkey', '是我先撿到的！', 'k')
    await tap('ox', '我們聽聽兩個人怎麼說。', [{ x: 300, y: 600, r: 120, k: 'monkey' }, { x: 960, y: 600, r: 120, k: 'sheep' }], { pose: 'h', each: async k => { if (k === 'monkey') await say('monkey', '它自己掉在地上，旁邊又沒有人。', 'k'); else await say('sheep', '風把我的風箏吹走了，我找了一個早上。', 'c') } })
    const b = prop('bow', 'bow', 966, 676, 120, { z: 60 }).pop(); await drag('ox', '咦？你看小羊的領結。把它拖到風箏的尾巴旁邊，比比看。', [b], [{ k: 1, x: 640, y: 362, r: 130 }], async () => { await b.fly(604, 440, 300, 170); Toy.tada(); return true }, { pose: 't' })
    await say('ox', '紅色的，白色的點點。一模一樣！', 's'); await say('sheep', '這是象奶奶用同一塊布做的。', 'n'); b.off(); const tried = new Set()
    for (;;) {
      const k = await choose('ox', '風箏要怎麼辦呢？', [{ k: 'a', t: '小猴留著', p: ['monkey_k', 'kite'] }, { k: 'b', t: '剪成兩半，一人一半', p: ['kiteL', 'scissors', 'kiteR'] }, { k: 'c', t: '還給小羊', p: ['sheep_h', 'kite'] }], { tried, pose: 't' })
      A.ox.pose('n')
      if (k === 'a') { A.monkey.pose('k').jump(3); await say('nar', '小猴一直放風箏。小羊坐在旁邊，一直哭。'); A.sheep.pose('c').shake(); await wait(700); await say('monkey', '怎麼不好玩了？', 's'); await retry(); A.monkey.pose('k'); continue }
      if (k === 'b') { layer(1, false); clap(); prop('l', 'kiteL', 400, 690, 190, { z: 60, r: -20 }).pop(); prop('r', 'kiteR', 850, 690, 190, { z: 60, r: 20 }).pop(); A.monkey.pose('s'); A.sheep.pose('c'); await say('nar', '剪成兩半，兩個都飛不起來了。'); await wait(500); await retry(); await sweep(() => { X.l.off(); X.r.off(); layer(1, true); A.monkey.pose('k') }); continue }
      layer(1, false); A.monkey.pose('h'); const q = prop('kite', 'kite', 380, 560, 210, { z: 60 }); await A.monkey.walk(720, 815); A.ox.to(420, 850); await q.fly(895, 700, 700); A.sheep.pose('l').jump(2); Toy.tada(); await say('nar', '小羊抱著風箏，笑了。'); break
    }
    await say('monkey', '對不起，我以為撿到就是我的。', 's'); await say('sheep', '謝謝你幫我撿起來。我們一起放，好不好？', 'h'); await say('monkey', '好！', 'l'); X.kite.off()
    await sweep(() => { A.monkey.to(300, 810, { flip: false }).pose('k'); A.sheep.to(120, 800, { flip: false }).pose('l'); A.ox.to(650, 850).pose('h'); layer(1, true); put('elephant', 'h', 980, 800, 300, { z: 43, flip: true }) })
    await say('ox', '如果不知道是誰的，要怎麼辦？', 't'); await say('elephant', '交給大人，大人幫忙找主人。', 'h')
    return lamp(2, '撿到的東西，還是別人的。')
  },
  // ---------- 3 南瓜約定 ----------
  async c3() {
    await cast_(['ox', 'pig', 'bear', 'sheep']); await scene_('s3'); layer(2, false); layer(3, false)
    put('pig', 'h', 430, 800, 380, { z: 40 }); const pk_ = prop('pumpkin', 'pumpkin', 215, 790, 250, { z: 52 }), hn = prop('honey', 'honey', 575, 800, 150, { z: 53 })
    await nar('還記得那顆好重的南瓜嗎？是大熊給小豬的。'); put('bear', 'h', 1330, 820, 380, { z: 40, flip: true }); await A.bear.walk(990, 820)
    await say('bear', '小豬，你說今天要給我一罐蜂蜜。我來拿了！', 'h'); await say('pig', '可是……這罐蜂蜜好香，我捨不得。', 'g'); await say('bear', '可是我們說好了呀。', 's')
    put('ox', 'n', 700, 1250, 330, { z: 60 }); A.ox.face = false; await A.ox.walk(710, 870, 900); A.ox.face = true; await say('ox', '我來聽聽看。', 'h')
    await tap('ox', '點一點他們，聽他們說。', [{ x: 430, y: 560, r: 115, k: 'pig' }, { x: 990, y: 540, r: 130, k: 'bear' }], { each: async k => { if (k === 'pig') await say('pig', '南瓜我很喜歡。可是蜂蜜我也很喜歡。', 'g'); else await say('bear', '我把最大的南瓜給你了。我昨天還夢到蜂蜜。', 's') } })
    const slot = { pig: { pumpkin: [215, 790], honey: [575, 800] }, bear: { pumpkin: [815, 800], honey: [1140, 805] } }; let first = true
    for (;;) {
      A.ox.to(722, 596, { H: 245, z: 20 }); pk_.at = 'pig'; hn.at = 'pig'; pk_.to(...slot.pig.pumpkin); hn.to(...slot.pig.honey); const mood = () => { const p = [pk_, hn].filter(o => o.at === 'pig').length; A.pig.pose(p ? 'h' : 's'); A.bear.pose(p === 2 ? 's' : 'h') }; mood()
      await drag('ox', first ? '南瓜和蜂蜜，要怎麼分呢？你可以拖給小豬，也可以拖給大熊。好了，就按打勾。' : '再分分看。好了，就按打勾。', [pk_, hn], [{ k: 'pig', x: 330, y: 740, r: 215 }, { k: 'bear', x: 950, y: 730, r: 215 }], async (o, z) => { o.at = z.k; await o.fly(...slot[z.k][o.id], 260); mood() }, { pose: 't', done: { left: '610px', top: '640px' } }); first = false
      if (pk_.at === 'pig' && hn.at === 'pig') {
        A.pig.pose('l'); A.bear.pose('s'); await say('nar', '小豬兩樣都留著。大熊難過的走了。'); await A.bear.walk(1330, 820); await sweep(() => { put('sheep', 'n', 1330, 830, 380, { z: 41, flip: true }) }); await say('nar', '隔天，小羊想來換東西。'); await A.sheep.walk(960, 830); await say('sheep', '我先不要跟小豬換好了。', 'w'); await A.sheep.walk(1330, 830); A.pig.pose('s'); await say('nar', '小豬的攤子前面，一個人也沒有。'); await retry(); await sweep(() => { A.sheep.off(); A.bear.to(990, 820, { flip: true }) }); continue
      }
      if (pk_.at === 'bear' && hn.at === 'bear') { A.pig.pose('s'); await say('pig', '那我什麼都沒有了……', 's'); await retry(); continue }
      break
    }
    A.ox.to(722, 600).pose('h')
    if (hn.at === 'bear') {
      A.pig.jump(2); A.bear.jump(2); Toy.tada(); await say('nar', '兩個人都笑了。'); await say('pig', '對不起，我說好了又想反悔。', 's'); await say('bear', '沒關係。下次捨不得，要先跟我說喔。', 'h'); await say('pig', '那……我們一起吃南瓜配蜂蜜？', 'h'); A.bear.jump(3); await say('bear', '我最喜歡了！', 'l')
    } else {
      await say('pig', '對不起，我捨不得蜂蜜。南瓜還給你。', 's'); await say('bear', '好吧，謝謝你告訴我。', 'n'); await say('bear', '下次想好了，再跟我換。', 'h'); await say('pig', '好！我下次會先想好。', 'h')
    }
    return lamp(3, '說好的事，要做到。做不到，要早點說。')
  },
  // ---------- 4 破窗戶 ----------
  async c4() {
    await cast_(['ox', 'elephant', 'deer', 'monkey']); await scene_('s4'); boom()
    put('elephant', 'u', 265, 800, 330, { z: 45 }); put('deer', 'w', 1030, 905, 370, { z: 25, clip: 830 })
    await nar('砰！嘩啦！象奶奶的窗戶，破了一個大洞。'); await say('elephant', '哎呀！怎麼了？有沒有人受傷？', 'u'); objs('bush', true); const bush = stage.querySelector('[data-o=bush]'); FAST || bush.animate([0, 9, -9, 7, 0].map(d => ({ transform: `translateX(${d}px)` })), { duration: 700, iterations: 2 }); Toy.rustle()
    await nar('地上有一顆球。旁邊的樹叢，動了一下。'); put('ox', 'n', 780, 1300, 350, { z: 60 }); A.ox.face = false; await A.ox.walk(780, 860, 900); A.ox.face = true
    await tap('ox', '咦？樹叢上面有兩根鹿角。點點看，是誰躲在那裡？', [{ x: 1030, y: 680, r: 130, k: 1 }], { pose: 't', each: async () => { Toy.rustle(); A.deer.face = false; await A.deer.walk(1030, 800, 500) } })
    await say('deer', '我不是故意的……我只是想踢進球門。', 'w'); await say('deer', '說出來以後，大家會不會不喜歡我？', 's'); const tried = new Set()
    for (;;) {
      const k = await choose('ox', '小鹿可以怎麼做呢？', [{ k: 'a', t: '繼續躲著', p: ['dark', 'deer_w'] }, { k: 'b', t: '說是小猴弄的', p: ['monkey_s'] }, { k: 'c', t: '陪小鹿去告訴象奶奶', p: ['ox_h', 'deer_n', 'elephant_n'] }], { tried, pose: 't' })
      A.ox.pose('n')
      if (k === 'a') { A.deer.walk(1030, 900, 600); await dusk(.6); await say('nar', '天黑了，小鹿還躲在樹叢裡，睡不著。'); await say('deer', '我的肚子悶悶的。', 's'); await retry(); await dusk(0); await A.deer.walk(1030, 800, 400); continue }
      if (k === 'b') { put('monkey', 's', -120, 860, 330, { z: 55 }); await A.monkey.walk(520, 860); A.monkey.jump(2); await say('monkey', '不是我！我今天都在放風箏！', 's'); await say('nar', '小猴很難過。小鹿的頭，低低的。'); A.deer.pose('s'); await retry(); await A.monkey.walk(-120, 860); A.monkey.off(); continue }
      break
    }
    A.ox.pose('h'); await sweep(() => { put('deer', 's', 1080, 860, 340, { z: 56, flip: true }); A.ox.to(900, 875, { flip: true }) }); A.deer.walk(640, 860, 2000); await A.ox.walk(480 + 330, 880, 1200); await wait(700)
    await say('deer', '象奶奶，窗戶是我踢破的。對不起。', 's'); await say('elephant', '謝謝你告訴我。你有沒有受傷？', 'h'); await say('deer', '沒有。', 'n'); await say('elephant', '人沒事最重要。窗戶破了，我們一起想辦法。', 'h')
    put('monkey', 'n', -120, 880, 320, { z: 57 }); await A.monkey.walk(470, 890, 1100); await say('elephant', '玻璃會割手，大人來掃。你們站遠一點。', 'f')
    const line = rope3(); let n = 0; const pos = [[1010, 880], [1120, 850], [930, 890]]
    await drag('ox', '我們到黃色線後面，才安全。把大家拖過去。', [A.ox, A.deer, A.monkey], [{ k: 1, x: 1020, y: 700, r: 190 }], async o => { o.done = true; const [x, y] = pos[n++]; o.to(x, y, { flip: true }); o.pose('h'); return n === 3 }, { pose: 'h' })
    const br = prop('broom', 'broom', 500, 660, 230, { z: 58 }); A.elephant.walk(330, 805, 500); for (let i = 0; i < 4; i++) { Toy.noise(.25, 3000, .2); await br.fly(i % 2 ? 480 : 640, 680, 330); if (i === 2) objs('broken', false) } br.off(); line.remove(); prop('nw', 'newwin', 540, 546, 280, { z: 15, on: 'wall' }).pop(); Toy.tada()
    await say('elephant', '掃乾淨了，新窗戶也裝好了。', 'h')
    const ps = ['pstar', 'pheart', 'pflower'].map((p, i) => prop(p, p, 420 + i * 165, 740, 170, { z: 590 }).pop()); await tap('deer', '我想幫忙！選一張色紙，貼在新窗戶上，好不好？', [0, 1, 2].map(i => ({ x: 420 + i * 165, y: 740, r: 80, k: i })), { need: 1, glow: true, pose: 'h', each: async i => { ps.forEach((q, j) => j !== i && q.off()); await ps[i].fly(540, 540, 700, 130); ps[i].plane('wall', .3); Toy.tada() } })
    const g = prop('goal', 'goal', 560, 790, 240, { z: 58 }).pop(); await drag('ox', '最後，把球門搬到離房子遠一點的草地上。', [g], [{ k: 1, x: 800, y: 610, r: 130 }], async () => { g.zi = 20; await g.fly(800, 612, 300, 190); clap(); return true })
    await say('deer', '我以後去草地上踢球。', 'h'); await say('ox', '如果是生氣，故意丟破的呢？', 't'); await say('elephant', '那就更不可以了。不小心的，要幫忙弄好。', 'f'); await say('elephant', '故意的，還要好好想一想，為什麼要傷害別人。', 'n')
    return lamp(4, '不小心，也要負責。說出來，就有人幫你。')
  },
  // ---------- 5 積木塔 ----------
  async c5() {
    await cast_(['ox', 'rabbit', 'fox']); await scene_('s5'); layer(1, false); prop('tower', 'tower', 600, 625, 420, { z: 21 })
    put('rabbit', 'l', 235, 850, 390, { z: 40 }); put('fox', 'n', 1000, 850, 390, { z: 40, flip: true }).paint(1)
    await nar('小兔蓋了一座好高好高的積木塔。她出去喝水。'); A.rabbit.pose('h'); await A.rabbit.walk(-160, 850, 1500); await tint('#0B1230', 1, 500); boom(); await wait(700); X.tower.off(); layer(1, true); A.fox.pose('w'); await tint('', 0, 500); await nar('回來一看……')
    put('rabbit', 'u', -160, 850, 390, { z: 40 }); await A.rabbit.walk(235, 850, 1200); await say('rabbit', '我的塔倒了！一定是小狐狸弄的！', 'p'); await say('fox', '我……我……', 'w'); await say('rabbit', '只有你在這裡！就是你！', 'p')
    put('ox', 'n', 610, 1300, 330, { z: 15 }); A.ox.face = false; A.ox.to(610, 760); A.ox.el.animate([{ opacity: 0 }, { opacity: 1 }], 400); A.ox.face = true; const tried = new Set()
    for (;;) {
      const k = await choose('ox', '我現在要怎麼做呢？', [{ k: 'a', t: '馬上怪小狐狸', p: ['rabbit_p', 'fox_s'] }, { k: 'b', t: '先聽小狐狸說', p: ['ear', 'fox_n'] }], { tried, pose: 't' })
      if (k === 'b') break
      A.fox.pose('s'); await say('nar', '小狐狸低著頭，走到門外去了。'); await A.fox.walk(1360, 850); await say('ox', '等一下，我們還沒有聽她說。', 'w'); await retry('我們再試試看。'); await A.fox.walk(1000, 850); A.fox.to(1000, 850, { flip: true }).pose('w')
    }
    await say('fox', '我一直在畫畫，沒有碰積木。', 'n'); await say('fox', '我聽到「呼」一聲，塔就倒了。', 'w'); await say('rabbit', '我沒有看到是誰。可是我好難過。', 'c')
    await tap('ox', '我們來找線索。房間裡有四個地方怪怪的，點點看。', [{ x: 905, y: 640, r: 78, k: 'hand' }, { x: 620, y: 810, r: 120, k: 'block' }, { x: 475, y: 645, r: 66, k: 'leaf' }, { x: 560, y: 260, r: 150, k: 'win' }], { pose: 't', each: async k => {
      if (k === 'hand') await say('ox', '小狐狸的手上都是顏料，還沒有乾。', 't'); if (k === 'block') await say('ox', '積木上乾乾淨淨，一點顏料也沒有。', 't')
      if (k === 'leaf') await say('ox', '有樹葉！房間裡怎麼會有樹葉？', 's'); if (k === 'win') { Toy.Z.wind(); await say('ox', '窗戶開著，窗簾一直飄。', 's') } } })
    const t2 = new Set()
    for (;;) {
      const k = await choose('ox', '那麼，塔是誰弄倒的？', [{ k: 'a', t: '小狐狸', p: ['fox_n'] }, { k: 'b', t: '風', p: ['wind'] }], { tried: t2, pose: 't' })
      if (k === 'b') break
      await say('ox', '如果是她，積木上會有什麼呢？', 't'); const g = el('spot glow', { left: '500px', top: '690px', width: '240px', height: '240px', zIndex: 590 }); await say('ox', '有顏料的手去碰，積木就會有顏色。可是積木好乾淨。', 'n'); g.remove(); await retry('我們再想想看。')
    }
    const w = prop('wind', 'wind', 520, 300, 260, { z: 560 }); Toy.Z.wind(); w.fly(800, 700, 1200); await wait(900); boom(); w.off(); face({ ox: 's', rabbit: 'u', fox: 'u' }); await all('啊！是風！')
    await say('rabbit', '小狐狸，對不起。我沒有聽你說，就怪你。', 's'); await say('fox', '我剛剛好難過。謝謝你跟我說對不起。', 'n'); await say('rabbit', '你可以跟我一起蓋嗎？', 'h'); await say('fox', '可以。我們先把窗戶關起來。', 'h')
    await tap('fox', '請你點窗戶，幫我們關起來。', [{ x: 580, y: 260, r: 170, k: 1 }], { glow: true, each: async () => { shutSash(); await wait(650); clap() } })
    layer(1, false); const tw_ = prop('tower', 'tower', 600, 625, 420, { z: 21 }), bk = tw_.g.children[0].children[0].children.slice().sort((a, b) => a.position.y - b.position.y), cut = [2, 3, 5, 6, 8]; bk.forEach(m => { m.visible = false }); let i = 0
    await press('ox', '一起蓋一座新的塔！一直按，把塔蓋高。', 'tower', 5, async () => { bk.slice(i ? cut[i - 1] : 0, cut[i]).forEach((m, n) => { const y = m.position.y; m.visible = true; tw(300 + n * 90, u => { m.position.y = y + (1 - u) * 1.4 }) }); Toy.note(i++); await wait(430) })
    A.rabbit.pose('l').jump(3); A.fox.pose('l').jump(3); A.ox.pose('h'); Toy.tada(); await wait(900)
    return lamp(5, '先聽兩邊說，再看線索。')
  },
  // ---------- 6 看戲台 ----------
  async c6() {
    await cast_(['ox', 'deer', 'rabbit', 'turtle']); await scene_('s6'); layer(1, false)
    const SX = { deer: 300, rabbit: 560, turtle: 810 }, HH = { L: 34, M: 66, H: 121, 0: 0 }, G = 800, eye = { deer: 2, rabbit: 1, turtle: 0 }, up = { L: .5, M: 1, H: 2, 0: 0 }, sit = {}, stoolY = G - 98, view = {}
    const st = (k, t, x) => prop(k, 'stool' + t, x, stoolY, 188, { z: 28 })
    const stand = (n, t, p = 'b') => { sit[n] = t; put(n, p, SX[n], G - HH[t] + 8, 330, { z: 30, base: G + 4 }) }
    const show = n => { const e = eye[n] + up[sit[n]], c = e > 3.4 ? ['curt', 0] : e >= 2 ? ['', 0] : e >= 1.4 ? ['plank', 48] : ['plank', 8]; view[n].innerHTML = ''; pimg('show', view[n]); const pl = pimg('plank', view[n]); pl.style.top = (c[0] === 'plank' ? c[1] : 86) + '%'; if (c[0] === 'curt') { const k = pimg('curt', view[n]); k.style.top = '-6%' } return e >= 2 && e <= 3.4 }
    const views = () => { for (const n of ['deer', 'rabbit', 'turtle']) { view[n] = el('view', { left: SX[n] - 112 + 'px', top: '24px', zIndex: 470 }); show(n) } }
    for (const n of ['deer', 'rabbit', 'turtle']) { st('s' + n, 'M', SX[n]); stand(n, 'M') } put('ox', 'h', 1060, 860, 340, { z: 50, flip: true })
    await nar('今天有布偶戲！小牛幫大家準備了凳子。一人一張，每一張都一樣高。'); Toy.Z.circus(); views()
    await say('deer', '我看到公主了！', 'l'); A.deer.pose('b'); await say('rabbit', '我看到恐龍了！', 'l'); A.rabbit.pose('b'); await say('turtle', '我……我只看到木板。', 's'); await say('deer', '可是大家的凳子都一樣，很公平呀。', 'n'); await say('ox', '一樣，就是公平嗎？', 't'); face({ deer: 'n', rabbit: 'n', turtle: 's' })
    await tap('ox', '點一點他們，聽他們說。', ['deer', 'rabbit', 'turtle'].map(n => ({ x: SX[n], y: A[n].y - (n === 'turtle' ? 110 : 190), r: n === 'turtle' ? 80 : 100, k: n })), { each: async k => { if (k === 'deer') await say('deer', '我很高，站在地上也看得到。', 'n'); if (k === 'rabbit') await say('rabbit', '我要有凳子才看得到。', 'n'); if (k === 'turtle') await say('turtle', '我跳起來也看不到。', 's') } })
    await say('ox', '我去拿別的凳子來。有矮的，有中的，還有高的。', 'h')
    await sweep(() => { for (const n of ['deer', 'rabbit', 'turtle']) { X['s' + n].off(); stand(n, 0) ; show(n) } }); let first = true
    for (;;) {
      const it = [['L', 175], ['M', 430], ['H', 688]].map(([t, x]) => { const p = prop('t' + t, 'stool' + t, x, 717, 188, { z: 60 }).pop(); p.t = t; p.home = [x, p.y]; return p }); const on = {}
      const okv = () => on.turtle && on.rabbit && ['deer', 'rabbit', 'turtle'].map(show).every(Boolean)
      await drag('ox', first ? '把凳子拖給他們。看看上面的圖，每個人看到什麼？' : '再換換看。怎麼樣，三個人都看得到？', it, ['deer', 'rabbit', 'turtle'].map(n => ({ k: n, x: SX[n], y: 640, r: 135 })), async (o, z) => {
        if (o.at) { delete on[o.at]; stand(o.at, 0); show(o.at) } const old = on[z.k]; if (old) { old.at = null; old.el.style.zIndex = 60; await old.fly(...old.home, 260) }
        on[z.k] = o; o.at = z.k; o.to(SX[z.k], stoolY); o.el.style.zIndex = 28; stand(z.k, o.t); const good = show(z.k); good ? Toy.note(7) : Toy.boing(); await wait(500)
        if (okv()) return true; if (Object.keys(on).length === 3) return true
      }, { pose: 'h' }); first = false
      if (['deer', 'rabbit', 'turtle'].map(show).every(Boolean)) { it.forEach(o => o.at || o.off()); break }
      if (sit.deer === 'H') await say('deer', '哎呀，我的頭碰到布簾了。', 'u'); if (sit.turtle !== 'H') await say('turtle', '我還是只看到木板……', 's'); if (sit.rabbit === 'L') await say('rabbit', '太矮了，我看不到。', 's')
      await retry(); await sweep(() => { it.forEach(o => o.off()); for (const n of ['deer', 'rabbit', 'turtle']) { stand(n, 0); show(n) } })
    }
    Toy.tada(); await wait(700); A.turtle.jump(3); await say('turtle', '哇！原來公主有戴皇冠！', 'l'); await say('deer', '凳子不一樣，可是大家都看得到。', 'h'); await say('ox', '小烏龜，謝謝你告訴我們你看不到。', 'h')
    return lamp(6, '公平，不一定是每個人都一樣。')
  },
  // ---------- 7 大熊的抱抱 ----------
  async c7() {
    await cast_(['ox', 'rabbit', 'bear', 'elephant', 'monkey', 'sheep']); await scene_('s7'); layer(1, false)
    put('rabbit', 'h', 480, 820, 380, { z: 40 }); put('bear', 'h', 1320, 830, 390, { z: 41, flip: true })
    await nar('大熊很喜歡大家。他看到誰，都要用力抱一下。'); A.bear.walk(820, 830, 1700); await say('bear', '小兔！抱抱！', 'h'); await A.bear.walk(628, 806, 500); A.bear.dir = -1.15; A.rabbit.dir = .5; A.bear.hug(1); A.rabbit.pose('w'); A.bear.shake(); A.rabbit.shake(); Toy.low()
    A.rabbit.el.style.zIndex = 70; await nar('大熊抱得好緊好緊。'); await say('rabbit', '嗯……好緊。我不喜歡。', 'w', { vol: .8 }); await say('bear', '這是我們的小祕密喔，不要跟別人說。', 'n'); A.bear.hug(0).pose('n'); A.rabbit.dir = undefined; await A.bear.walk(900, 830, 900); A.bear.to(900, 830, { flip: true })
    put('ox', 'n', -140, 850, 360, { z: 45 }); await A.ox.walk(150, 850, 900); await A.rabbit.walk(400, 825, 500); A.rabbit.to(400, 825, { flip: true }); await nar('小兔走到小牛旁邊，摸摸肚子。')
    await say('rabbit', '我的肚子怪怪的。大熊是我的好朋友，我可以跟他說不要嗎？', 'w'); await say('ox', '可以。就算是你喜歡的人，也可以說不要。', 'n')
    A.rabbit.to(430, 825, { flip: false }).pose('f')
    await press('ox', '幫小兔說出來！按大按鈕，按三次。', 'hand', 3, async i => { A.bear.pose('u'); if (i === 0) await say('rabbit', '不要。', 'f', { vol: .7 }); if (i === 1) await say('rabbit', '我不要！', 'f', { vol: 1 }); if (i === 2) { await say('rabbit', '我不喜歡，請你停下來！', 'f', { vol: 1.3 }); A.bear.pose('s') } })
    await say('ox', '說得很好！再來，我們走開。', 'h')
    await tint('#0B1230', 1, 420); await scene_('s4'); objs('broken', false); objs('ball', false); prop('nw', 'newwin', 540, 546, 280, { z: 15, on: 'wall' }); put('ox', 'h', 760, 870, 340, { z: 42, flip: true }); put('rabbit', 'w', 1060, 860, 370, { z: 50, flip: true })
    await drag('ox', '把小兔帶到象奶奶家的門口。', [A.rabbit], [{ k: 1, x: 265, y: 610, r: 150 }], async o => { o.to(400, 850, { flip: true }); return true })
    const tried = new Set()
    for (;;) {
      const k = await choose('ox', '小兔要不要告訴別人呢？', [{ k: 'a', t: '藏在心裡', p: ['heartlock'] }, { k: 'b', t: '告訴象奶奶', p: ['elephant_h', 'ear'] }], { tried, pose: 't' })
      if (k === 'b') break
      await dusk(.6); A.rabbit.pose('w'); await say('nar', '到了晚上，小兔睡不著，肚子還是怪怪的。'); await say('ox', '沒關係，不敢說也很正常。我陪你，我們再想想看。', 'h'); await dusk(0)
    }
    put('elephant', 'n', 190, 800, 330, { z: 44 }); A.elephant.el.animate([{ opacity: 0 }, { opacity: 1 }], 400); await say('rabbit', '大熊抱我，我不喜歡。他還叫我不要說。', 'w'); await say('elephant', '謝謝你告訴我。你沒有做錯事。', 'h'); await say('elephant', '抱抱不用保密。有人叫你不要告訴大人，你更要告訴大人。', 'n')
    await say('ox', '如果那個大人沒有聽呢？', 't'); await say('elephant', '那就再找另一個大人，一直說到有人幫你。', 'n'); A.rabbit.pose('n')
    for (const [q, pic, right] of [['幫小羊準備的生日蛋糕，可以先不說嗎？', 'cake', 'a'], ['有人抱你，叫你不要說。可以保密嗎？', 'heartlock', 'b']]) {
      const big = prop('q', pic, 600, 250, 330, { z: 601 }).pop(), t = new Set()
      for (;;) {
        const k = right === 'a' ? await choose('elephant', '幫小羊準備的生日蛋糕，可以先不說嗎？', [{ k: 'a', t: '可以先不說', p: ['gift'] }, { k: 'b', t: '要告訴大人', p: ['elephant_h'] }], { tried: t }) : await choose('elephant', '有人抱你，叫你不要說。可以保密嗎？', [{ k: 'a', t: '可以保密', p: ['gift'] }, { k: 'b', t: '要告訴大人', p: ['elephant_h'] }], { tried: t })
        if (right === 'a') { await say('elephant', '蛋糕是驚喜，過幾天大家都會知道。可以先不說。', 'h'); break }
        if (k === 'b') { Toy.tada(); await say('elephant', '對，不可以保密，要告訴大人。', 'h'); break }
        await say('elephant', '這個不是驚喜。心裡怪怪的事，要告訴大人。', 'n')
      }
      big.off()
    }
    put('bear', 'n', 1330, 860, 380, { z: 46, flip: true }); A.ox.to(700, 875, { flip: false }); await A.bear.walk(980, 860); await say('elephant', '大熊，小兔說她不喜歡。', 'n'); await say('bear', '我以為大家都喜歡抱抱。對不起，我也不應該叫你保密。', 's'); await say('bear', '下次我先問你，好不好？', 'n'); A.rabbit.to(400, 850, { flip: false })
    await say('rabbit', '我想要擊掌，不要抱抱。', 'n'); await say('bear', '好！擊掌！', 'l'); A.rabbit.pose('v'); A.ox.to(440, 870).pose('h'); await A.rabbit.walk(622, 855, 700); A.bear.pose('v'); await A.bear.walk(860, 860, 400); A.rabbit.to(622, 855, { flip: false }); A.rabbit.dir = 1.2; A.bear.dir = -1.2; A.rabbit.five(2.95); A.bear.five(2.35); await wait(450); clap(); Toy.tada(); A.rabbit.pose('v').jump(2); A.bear.jump(2); await wait(900)
    return lamp(7, '說不要，走開，告訴大人。')
  },
  // ---------- 8 新鄰居 ----------
  async c8() {
    await cast_(ALLC); await scene_('s8'); layer(3, false); layer(5, false); objs('gate', false); const D = deck(680); prop('sg', 'sign', 372, 600, 230, { z: 23, on: 'rail' })
    put('owl', 's', 175, 850, 420, { z: 45 }); await nar('天黑了。橋邊站著一個新鄰居。'); put('ox', 'n', 1340, 870, 380, { z: 50, flip: true }).hold('lantern', 80, 372, 210); await A.ox.walk(960, 870)
    await say('owl', '你好，我是貓頭鷹。我白天睡覺，晚上送信。', 'n'); await say('owl', '可是天一黑，橋就關起來了。這些信，我送不出去。', 's'); await say('ox', '關橋的牌子……', 't')
    A.ox.drop(); const ln = prop('ln', 'lantern', 800, 730, 170, { z: 60 }); await drag('ox', '好暗喔。把燈籠拖到牌子旁邊，照亮它。', [ln], [{ k: 1, x: 372, y: 545, r: 130 }], async () => { await ln.fly(500, 520, 300); ln.plane('rail', .3).glow(1.1); light(372, 500, .6); Toy.tada(); return true })
    await say('ox', '啊！這塊牌子，是我們自己掛的！', 's'); put('sheep', 'w', 1340, 860, 330, { z: 44, flip: true }); A.ox.walk(700, 875, 700); await A.sheep.walk(1010, 860); A.ox.to(700, 875, { flip: false })
    await tap('ox', '我們聽聽兩個人怎麼說。', [{ x: 175, y: 660, r: 130, k: 'owl' }, { x: 1010, y: 690, r: 115, k: 'sheep' }], { pose: 'h', each: async k => { if (k === 'owl') await say('owl', '我不會游泳。沒有橋，我就回不了家。', 's'); else await say('sheep', '可是晚上好暗，我怕有人掉下去。', 'w') } }); await say('ox', '兩個人說的，都有道理。', 't')
    put('monkey', 'n', 1340, 880, 320, { z: 46, flip: true }); A.sheep.walk(1110, 850, 500); await A.monkey.walk(900, 885); await say('monkey', '投票！我晚上都在睡覺，不用過橋。不要改！', 'f')
    const vote = (yes, no) => { const v = el('vote', { zIndex: 605 }); for (const [l, pic] of [[no, 'sign'], [yes, 'signnew']]) { const c = el('vc', {}, '', v); pimg(pic, c).className = 'vi'; const r = el('vr', {}, '', c); l.forEach(n => { const h = el('vh', {}, '', r), i = new Image(); i.alt = ''; i.src = b64(n === 'kid' ? PROP.handup[0] : THUMB[n + '_face']); if (n === 'kid') h.className = 'vh kid'; h.append(i) }); el('vn', {}, l.length, c) } return v }
    let v = vote(['owl'], ALLC.filter(c => c !== 'owl' && c !== 'ox')); await say('nar', '九個舉手說不要改。只有貓頭鷹一個，舉手說要改。'); v.remove(); await say('owl', '好吧……', 's'); await say('ox', '等一下。人比較多，就一定對嗎？我們還沒有請貓頭鷹說給大家聽。', 'w')
    await tap('ox', '點貓頭鷹，請他到前面說話。', [{ x: 175, y: 660, r: 130, k: 1 }], { glow: true, each: async () => { await A.owl.walk(400, 885); A.owl.to(400, 885, { flip: false }) } })
    const l1 = prop('l1', 'letter', 585, 690, 150, { z: 560 }).pop(); await say('owl', '這封信，是小兔的外婆寫的。', 'n'); await say('owl', '這封，是小豬的弟弟寫的。', 'n'); A.monkey.to(1130, 885); A.sheep.to(1200, 850); A.ox.to(620, D(620), { H: 260, z: 16 }); put('rabbit', 'u', 1340, 880, 330, { z: 47, flip: true }); put('pig', 'u', 1400, 885, 330, { z: 48, flip: true }); A.pig.walk(1010, 885); await A.rabbit.walk(820, 880)
    await say('rabbit', '外婆寫信給我？我好想看！', 'l'); await say('pig', '原來我們都需要貓頭鷹。', 'h'); l1.off(); const t3 = new Set(), base = () => { A.owl.to(230, 860, { flip: false }).pose('n'); A.ox.to(620, D(620)).pose('n') }
    for (;;) {
      const k = await choose('ox', '規則可以怎麼改呢？', [{ k: 'a', t: '不要改', p: ['sign'] }, { k: 'b', t: '把牌子丟掉，什麼都不管', p: ['trash'] }, { k: 'c', t: '橋上掛燈，提燈慢慢走', p: ['lampbridge'] }], { tried: t3, pose: 't' })
      if (k === 'a') { base(); const q = prop('ls', 'letters', 480, 690, 240, { z: 58 }).pop(); A.owl.pose('s'); await say('nar', '信愈堆愈高。貓頭鷹坐在河邊，等天亮。'); await wait(500); await retry(); q.off(); continue }
      if (k === 'b') { base(); X.sg.off(); await dusk(.45); A.sheep.pose('n'); const h = A.sheep.H; put('sheep', 'n', 1020, D(1020), 270, { z: 15, flip: true }); await A.sheep.walk(620, 0, 1600, D); A.sheep.pose('u').shake(); boom(); await say('sheep', '啊！好暗，我差一點滑倒！', 'u'); await retry(); await dusk(0); await A.sheep.walk(1020, 0, 900, D); put('sheep', 'w', 1200, 850, h, { z: 44, flip: true }); prop('sg', 'sign', 372, 600, 230, { z: 23, on: 'rail' }); continue }
      break
    }
    A.ox.pose('h'); ln.off(); const lamps = []; for (let i = 1; i < 7; i += 1) { const x = 180 + 840 * i / 7, t = i / 7; lamps.push(prop('b' + i, 'lantern', x, 680 - 300 * t * (1 - t) - 86, 88, { z: 22, on: 'rail' }).pop()); if (i % 2 === 0) lamps[i - 1].glow(1.1); Toy.note(i); await wait(260) } X.sg.off(); light(600, 520, .7, 16)
    put('owl', 'h', 150, D(150), 330, { z: 15 }); await A.owl.walk(900, 0, 3600, D); await say('nar', '橋亮起來了！貓頭鷹過橋了，小羊也不怕了。'); A.owl.to(900, D(900), { flip: false }); face({ sheep: 'h', monkey: 'h', rabbit: 'l', pig: 'h' })
    prop('hd', 'handup', 600, 480, 300, { z: 588 }).pop(); await tap('ox', '我們再投一次票。你也有一票！點你的手，舉起來。', [{ x: 600, y: 470, r: 150, k: 1 }], { glow: true, pose: 'o', each: async () => { clap(); X.hd.fly(600, 420, 200); await wait(300); X.hd.off() } }); v = vote(['kid', ...ALLC.filter(c => c !== 'ox')], []); Toy.tada(); await all('同意！', 'l'); await wait(800); v.remove()
    await say('ox', '還有沒有人，會覺得不方便？', 'o'); put('turtle', 'n', 560, 850, 330, { z: 56 }).jump(2); await say('turtle', '燈掛低一點，我才看得到。', 'n'); await say('ox', '好！', 'h')
    const pick = lamps[2]; pick.el.style.zIndex = 590; await drag('ox', '把燈往下拉，掛低一點。', [pick], [{ k: 1, x: pick.x, y: pick.y + 105, r: 75 }], async () => { lamps.forEach((o, i) => { const t = (i + 1) / 7; o.fly(180 + 840 * t, 680 - 300 * t * (1 - t) - 34, 400) }); pick.el.style.zIndex = 22; await wait(450); return true }); A.turtle.pose('l').jump(2)
    prop('sn', 'signnew', 372, 600, 230, { z: 23, on: 'rail' }).pop(); Toy.tada(); await say('ox', '新的牌子也掛好了！', 'h'); await say('owl', '謝謝你們聽我說。', 'h'); await say('ox', '訂規則的時候，我忘了問，有沒有人晚上要過橋。下次我會先問。', 'n')
    return lamp(8, '規則是大家訂的，所以可以一起改。只有一個人的話，也要聽。')
  },
  // ---------- 燈節 ----------
  async fin() {
    await cast_(ALLC); await scene_('end'); front(false); const lt = W3.big; lt.forEach(l => l.set(false))
    const P = { elephant: ['n', 185, 790, 265], bear: ['h', 425, 795, 265], rabbit: ['h', 628, 800, 265], fox: ['h', 985, 800, 265, 1], pig: ['h', 1175, 795, 265, 1], sheep: ['h', 1350, 795, 265, 1], owl: ['h', 1512, 795, 265, 1], monkey: ['h', 305, 885, 235], deer: ['h', 528, 890, 215], turtle: ['h', 1082, 888, 265, 1], ox: ['h', 803, 885, 320] }
    Object.entries(P).forEach(([k, [p, x, y, H, f]]) => put(k, p, x, y, H, { z: y > 850 ? 50 : 40, flip: !!f }))
    const M = [['bear', '大家都要用的東西，要有大家都同意的規則。'], ['sheep', '撿到的東西，還是別人的。'], ['pig', '說好的事，要做到。做不到，要早點說。'], ['deer', '不小心，也要負責。說出來，就有人幫你。'], ['fox', '先聽兩邊說，再看線索。'], ['turtle', '公平，不一定是每個人都一樣。'], ['rabbit', '說不要，走開，告訴大人。'], ['owl', '規則是大家訂的，所以可以一起改。只有一個人的話，也要聽。']]
    const pts = [[-226, -232], [-158, -214], [-92, -232], [-30, -244], [34, -240], [98, -228], [164, -216], [228, -234]]
    await tap('ox', '今天是燈節。請你把八盞燈，一盞一盞點亮。', pts.map(([a, b], i) => ({ x: 800 + a, y: 660 + b + 27, r: 40, k: i })), { glow: true, each: async i => {
      lt[i].set(true); W3.fill.color.lerp(Col('#ffcf90'), .14); W3.fill.intensity += .17; Toy.note(i); const [w, t] = M[i]; A[w].jump(1); await say(w, t, 'h') } })
    Toy.tada(); await nar('八盞燈，全部都亮了。大樹下面，好亮好亮。'); await say('monkey', '我以前覺得，沒有規則最棒。', 'n'); A.monkey.jump(3); await say('monkey', '現在我覺得，大家一起想的規則，最棒！', 'l'); await say('elephant', '小牛，你做得很好。', 'h'); await say('ox', '不是我一個人。是你一直在幫我。', 'h')
    await say('owl', '還有一封信，是給你的。', 'n'); const l = prop('lt', 'letter', 1480, 640, 130, { z: 590 }); await l.fly(800, 420, 1100, 560)
    await tap('owl', '點一下，把信打開。', [{ x: 800, y: 420, r: 170, k: 1 }], { glow: true, each: async () => { clap(); await l.pop() } })
    await say('ox', '謝謝你聽我們說話。以後遇到事情，你也可以先聽，再想，再一起試試看。', 'h'); await say('ox', '全村的朋友敬上。', 'l'); l.off(); Object.values(A).forEach(a => a.jump(3)); await all('謝謝你！', 'l'); await nar('從此以後，山谷還是會有吵架的時候。可是大家都知道，可以怎麼辦。')
    S.end = 1; store(); eggs(true); await wait(600); return 'home'
  },
}
