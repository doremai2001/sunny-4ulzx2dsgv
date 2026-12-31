// 小牛遊戲間：有網路就拿最新的，沒網路用上次存下的
const C='cow-games-menu',F=['./','ox.webp','icon-180.png',...['mayor','spellhero3d','sentence','zhuyin','kanzi','top','store','tenmech','island','go','tennis','law'].map(x=>'covers/'+x+'.webp')];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(q,k))}return r}).catch(()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:true})).then(r=>r||Response.error())))});
