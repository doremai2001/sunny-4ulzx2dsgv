/* 十指機甲：第一次開啟就存下遊戲；影片看過一次後也能離線看 */
const V='tenmech-75159f6c08-b1',M='tenmech-video-d98b5b90',CORE=["./", "manifest.webmanifest", "huninn.woff2", "russo.woff2", "voice.json", "voice-1.mp3", "voice-2.mp3", "sfx.json", "sfx.mp3", "music/home.mp3", "music/m1.mp3", "music/m2.mp3", "music/m3.mp3", "music/win.mp3", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tenmech-')&&n!=V&&n!=M).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const busy={};
async function part(r,h){const b=await r.arrayBuffer(),n=b.byteLength,m=/bytes=(\d*)-(\d*)/.exec(h);let a=0,z=n-1;if(m){if(m[1]==='')a=Math.max(0,n-+m[2]);else{a=+m[1];if(m[2]!=='')z=Math.min(n-1,+m[2])}}return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${a}-${z}/${n}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin)return;
  if(u.pathname.endsWith('.mp4')){e.respondWith((async()=>{const c=await caches.open(M),k=u.origin+u.pathname,r=await c.match(k),h=q.headers.get('range');if(r)return h?part(r,h):r;if(!busy[k]){busy[k]=1;e.waitUntil(fetch(k).then(x=>x.status==200?c.put(k,x):0).catch(()=>{}).then(()=>{delete busy[k]}))}return fetch(q)})());return}
  e.respondWith(caches.open(V).then(async c=>{const r=await c.match(q.mode=='navigate'?'./':q,{ignoreSearch:true});return r||fetch(q)}))});
