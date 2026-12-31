// 注音足球離線版：有網路拿最新的，沒網路用存下的（改檔不用改版本號）
const C='zhuyin-soccer',F=['./','voice.json','voice2.json','beat.mp3','tune.mp3','crowd.mp3','voice.mp3','voice2.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(q.method!=='GET'||u.origin!==location.origin&&!font)return;
  const hit=()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:!font,ignoreVary:true}));
  const net=()=>fetch(q).then(r=>{if(r.status===200||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(q,k)).catch(()=>{})}return r});
  e.respondWith(font?hit().then(r=>r||net()):net().catch(()=>hit().then(r=>r||Response.error())))});
