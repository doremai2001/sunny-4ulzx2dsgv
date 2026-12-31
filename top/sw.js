// 國字陀螺離線版：有網路拿最新的，沒網路用存下的（改檔不用改版本號）
const C='word-top',F=['./', 'art.js', 'art2.js', 'battle.js', 'battle.mp3', 'battle2.js', 'battle2.mp3', 'content.js', 'content2.js', 'diary.mp3', 'fx.js', 'game.js', 'home.mp3', 'sfx.json', 'sfx.mp3', 'sound.js', 'voice.json', 'voice.p0.bin', 'voice.p1.bin', 'wk.woff2', 'zy.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(q.method!=='GET'||u.origin!==location.origin&&!font)return;
  const hit=()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:!font,ignoreVary:true}));
  const net=()=>fetch(q).then(r=>{if(r.status===200||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(q,k)).catch(()=>{})}return r});
  e.respondWith(font?hit().then(r=>r||net()):net().catch(()=>hit().then(r=>r||Response.error())))});
