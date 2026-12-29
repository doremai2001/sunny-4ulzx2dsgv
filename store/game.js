"use strict";
// 小牛便利商店 主程式（核心：存檔、聲音、小元件、一到四級的各站畫面、出題流程）
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],app=$("#app"),C=CT;
let FAST=false;try{FAST=localStorage["store.fast"]==="1"}catch{}
const wait=ms=>new Promise(r=>setTimeout(r,FAST?4:ms));
const rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)],shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const el=h=>{const d=document.createElement("div");d.innerHTML=h.trim();return d.firstElementChild};
const ST=["clock","cal","shelf","cash","len","phone","frac","think","stat"],NM={clock:"時鐘",cal:"月曆",shelf:"貨架",cash:"收銀台",len:"量一量",phone:"電話",frac:"切蛋糕",think:"想一想",stat:"圖表"};
const MAXL=s=>s==="stat"?C.statLv.length:C[s].length;
const HUE={clock:"#8fd3f5",cal:"#8fdcc8",shelf:"#ffbf87",cash:"#ffd873",len:"#ffc2c9",phone:"#b9b4ea",stat:"#a9d08b",frac:"#ffc9de",think:"#bfe3a0"};

// ---------- 進度 ----------
// lv 目前程度；h 最近作答（1 一次就對）；st 每級最好星數；used 每題出過幾次；ac 各站各級 [一次就對, 題數]
const KEY="store.v1";let S={m:0,own:[],lv:{},h:{},st:{},used:{},ac:{},days:0,mus:1,txt:1,seen:{},miss:{},t:0,dd:0,dn:0,stock:{},price:{},tier:0,hist:[],v:3,bag:[],fr:{},ep:{},gift:[]},cloud=null;
try{Object.assign(S,JSON.parse(localStorage[KEY]||"{}"))}catch{}
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
let ct;const save=()=>{S.t=Date.now();try{localStorage[KEY]=JSON.stringify(S)}catch{}clearTimeout(ct);ct=setTimeout(push,1500)};
const push=async()=>{if(cloud)try{await cloud.set({json:JSON.stringify(S),t:S.t})}catch{}};
(async()=>{try{const u=await claude.use("user"),db=await claude.use("db");if(!u||!db)return;const id=await u.id();if(!id)return;
 const ref=db.doc(`data/users/${id}/save`),s=await ref.get();if(s.metadata?.fromCache&&!s.exists)return;
 if(s.exists){const o=JSON.parse(s.data().json);if((o.t||0)>(S.t||0)){const own=[...new Set([...(o.own||[]),...S.own])];S=Object.assign(S,o,{own});try{localStorage[KEY]=JSON.stringify(S)}catch{}if($("#home")&&!$("#intro"))home()}}
 cloud=ref}catch{}})();
const LV=s=>S.lv[s]||1;
function note(s,lv,q,ok){const k=s+lv,a=S.ac[k]||(S.ac[k]=[0,0]);a[1]++;if(ok)a[0]++;else S.miss[q.id]=(S.miss[q.id]||0)+1;
 if(lv!==LV(s))return 0;const h=S.h[s]=[...(S.h[s]||[]),ok?1:0].slice(-6),n=h.reduce((x,y)=>x+y,0);
 if(h.length>=6&&n>=5&&lv<MAXL(s)){S.lv[s]=lv+1;S.h[s]=[];return 1}
 if(h.length>=4&&h.slice(-4).reduce((x,y)=>x+y,0)<=1&&lv>1){S.lv[s]=lv-1;S.h[s]=[]}return 0}

// ---------- 聲音 ----------
let AC,vg,mg,VI={},buf={},cur=null,tok=0;const LOG=[];
const audio=()=>{if(AC){AC.resume?.();return}try{AC=new (window.AudioContext||webkitAudioContext)();vg=AC.createGain();vg.gain.value=1.250;vg.connect(AC.destination);mg=AC.createGain();mg.gain.value=0;mg.connect(AC.destination);AC.resume?.()}catch{}};
document.addEventListener("visibilitychange",()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
// 解開的聲音很占記憶體：最多留 14 包，舊的丟掉（共用的和音樂不丟）
const KEEP=["v/common.mp3","v/num.mp3","v/home.mp3","v/work.mp3"],lru=[];
const load=f=>{if(!f||!AC)return Promise.resolve(null);const i=lru.indexOf(f);if(i>=0)lru.splice(i,1);lru.push(f);while(lru.length>14){const o=lru.find(x=>!KEEP.includes(x));if(!o)break;lru.splice(lru.indexOf(o),1);delete buf[o]}return buf[f]||(buf[f]=fetch(f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((a,z)=>AC.decodeAudioData(b,a,z))).catch(()=>{delete buf[f];return null}))};
const pre=(s,lv)=>load(VI[s==="stat"?(lv>4?"t_bar":"t_build"):C[s][lv-1]?.[0]?.id]?.[0]);
const stop=()=>{tok++;if(cur){try{cur.stop()}catch{}cur=null}$(".who")?.classList.remove("talk")};
const say=async(...ids)=>{stop();const t=tok;duck(1);LOG.push(...ids);if(LOG.length>400)LOG.splice(0,200);
 for(const id of ids){if(t!==tok)return false;const v=VI[id];if(!v){if(typeof id==="number")await wait(id);continue}
  if(FAST||!AC){await wait(5);continue}
  const b=await load(v[0]);if(t!==tok)return false;if(!b)continue;$(".who")?.classList.add("talk");
  await new Promise(r=>{const s=AC.createBufferSource();s.buffer=b;s.connect(vg);s.onended=r;cur=s;s.start(0,v[1],v[2]);setTimeout(r,v[2]*1000+600)})}
 if(t===tok){cur=null;duck(0);$(".who")?.classList.remove("talk");return true}return false};
const num=n=>{n=Math.round(n);if(n<=100)return [n===100?"n100":"n"+n];const r=[];if(n>=1000){r.push("k"+(n/1000|0));n%=1000;if(n&&n<100)r.push("n0")}if(n>=100){r.push(n<200?"n100":"h"+(n/100|0));n%=100;if(n&&n<10)r.push("n0")}if(n>=10&&n<20)r.push("x"+n);else if(n)r.push("n"+n);return r};
const beep=l=>{if(!AC||FAST)return;const t=AC.currentTime;l.forEach(([f,at,d,ty="triangle",g=.18])=>{const o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(0,t+at);a.gain.linearRampToValueAtTime(g,t+at+.01);a.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(a).connect(AC.destination);o.start(t+at);o.stop(t+at+d+.02)})};
const ding=()=>beep([[784,0,.18],[1047,.09,.35]]),buzz=()=>beep([[294,0,.16],[247,.13,.24]]),tick=()=>beep([[720,0,.05,"triangle",.12]]),clink=()=>beep([[2093,0,.12,"sine",.12],[2637,.05,.22,"sine",.1]]),snip=()=>beep([[1900,0,.04,"square",.05],[1500,.07,.05,"square",.05]]),chime=()=>beep([[880,0,.4,"sine",.14],[659,.22,.6,"sine",.14]]),kaching=()=>beep([[1319,0,.1,"square",.05],[1760,.08,.4,"triangle",.16],[2637,.1,.5,"sine",.1]]),fan=()=>beep([[523,0,.2],[659,.13,.2],[784,.26,.2],[1047,.39,.6],[1319,.39,.6]]),ringS=()=>beep([0,.08,.16,.24,.32,.4].flatMap(i=>[[1180,i,.07,"square",.035],[1480,i+.04,.07,"square",.035]]));
let mus={},mw="",mn=null;
const play=async n=>{mw=n;if(!AC||FAST)return;if(mn?.n===n)return;const b=await load(`v/${n}.mp3`);if(mw!==n||mn?.n===n||!b)return;if(mn){const o=mn;o.g.gain.setTargetAtTime(0,AC.currentTime,.25);setTimeout(()=>{try{o.s.stop()}catch{}},1200)}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=.1+MUS[n];g.gain.value=0;g.gain.setTargetAtTime(1,AC.currentTime,.3);s.connect(g).connect(mg);s.start(0,.1);mn={n,s,g};duck(0)};
const MUS={home:0,work:0};
const duck=q=>{if(mg)mg.gain.setTargetAtTime(S.mus?(q?.07:.3):0,AC.currentTime,.15)};

// ---------- 小元件 ----------
const SV=(b,v=24)=>`<svg viewBox="0 0 ${v} ${v}" fill="none" stroke="#3b2a28" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const I={home:SV('<path d="M4 11L12 4L20 11V20H14V14H10V20H4z" fill="#ffd34d"/>'),spk:SV('<path d="M4 9H8L13 5V19L8 15H4z" fill="#3b2a28"/><path d="M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11"/>'),mus:SV('<path d="M9 18V6L19 4V16"/><circle cx="6.500" cy="18" r="2.500" fill="#3b2a28"/><circle cx="16.500" cy="16" r="2.500" fill="#3b2a28"/>'),mus0:SV('<path d="M9 18V6L19 4V16M4 4L20 21" opacity=".45"/>'),par:SV('<circle cx="9" cy="7" r="3.500"/><path d="M3 20Q3 13 9 13T15 20"/><circle cx="17.500" cy="11" r="2.500"/><path d="M16 15.500Q21 15 21 20"/>'),ok:SV('<path d="M4 13L10 19L20 6" stroke-width="4"/>'),del:SV('<path d="M9 5H21V19H9L3 12zM12.500 9.500L17.500 14.500M17.500 9.500L12.500 14.500"/>'),bag:SV('<path d="M5 9H19L20 21H4z" fill="#ff8fb0"/><path d="M8 11V7Q8 3 12 3T16 7V11"/>'),cut:SV('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8L20 18M8.500 16L20 6"/>')};
const stars=(n,m=3)=>`<div class="sr">${Array.from({length:m},(_,i)=>i<n?STAR:STAR.replace("<svg","<svg class=\"o\"")).join("")}</div>`;
const confetti=()=>{for(let i=0;i<34;i++){const c=el('<div class="cf"></div>');c.style.cssText=`left:${rnd(100)}%;background:${pick(["#ffd34d","#e8503a","#12868c","#fff","#ff8fb0"])};animation-delay:${Math.random()}s`;document.body.append(c);setTimeout(()=>c.remove(),4300)}};
const purse=()=>`<div class="wal" aria-label="我的錢">${coin(50)}<span>${S.m}</span></div>`;
const OKB=`<button class="big go" id="ok" aria-label="好了">${I.ok}</button>`;
const local=(svg,e)=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
// 按住拖曳
const drag=(n,down,move,up)=>{n.addEventListener("pointerdown",e=>{if(down(e)===false)return;e.preventDefault();try{n.setPointerCapture(e.pointerId)}catch{}const m=x=>{if(x.pointerId===e.pointerId)move(x)},u=x=>{if(x.pointerId!==e.pointerId)return;n.removeEventListener("pointermove",m);n.removeEventListener("pointerup",u);n.removeEventListener("pointercancel",u);up?.(x)};n.addEventListener("pointermove",m);n.addEventListener("pointerup",u);n.addEventListener("pointercancel",u)})};
// 數字鍵盤：回傳 {html, bind(cb), show(n)}
const padH=`<div class="pad"><div class="ds" aria-live="polite"></div>${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join("")}<button data-k="d" aria-label="刪掉">${I.del}</button><button data-k="0">0</button><button data-k="ok" class="y" aria-label="好了">${I.ok}</button></div>`;
const padBind=(w,cb)=>{let v="",st=0;const d=$(".ds",w);const show=x=>{v=x===""?"":String(x);d.textContent=v};$(".pad",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;tick();if(st){st=0;show("");if(k==="ok"||k==="d")return}if(k==="d")show(v.slice(0,-1));else if(k==="ok"){if(v!=="")cb(+v)}else if(v.length<4){show(v==="0"?k:v+k);say(...num(+v))}};return {show,shake:()=>{st=1;d.classList.remove("bad");void d.offsetWidth;d.classList.add("bad");setTimeout(()=>{if(st){st=0;show("")}},420)}}};

// ---------- 各站的題目畫面 ----------
// 每個 R[站](q, 作業區, 交卷) 回傳 {hint(第幾次), demo()}；交卷(true/false, 語音)
const R={};
R.clock=(q,w,done,lv)=>{let t=q.s%720;w.innerHTML=`<div class="ck"><svg viewBox="0 0 200 200">${clockFace()}<g id="gh"></g><g id="hd"></g></svg></div>${OKB}`;
 const sv=$(".ck svg",w),H=$("#hd",w),st=lv>=5?1:lv===4?5:30,draw=()=>{H.innerHTML=hands(t)};draw();let g=null,last=0;
 const ang=e=>{const p=local(sv,e);return [(Math.atan2(p.x-100,100-p.y)*180/Math.PI+360)%360,Math.hypot(p.x-100,p.y-100)]},df=(a,b)=>Math.abs((a-b+540)%360-180);
 drag($(".ck",w),e=>{const [a,r]=ang(e),h=df(a,t/2),m=df(a,t%60*6);if(r>110)return false;g=Math.abs(h-m)<14?(r<56?"h":"m"):h<m?"h":"m";last=t},e=>{const [a]=ang(e);let n=t;
  if(g==="h"){const mm=t%60;n=((Math.round((a*2-mm)/60)*60+mm)%720+720)%720}else{const om=t%60,nm=Math.round(a/6/st)*st%60;let d=nm-om;if(d>30)d-=60;if(d<-30)d+=60;n=((t+d)%720+720)%720}
  if(n!==t){t=n;draw();tick()}});
 $("#ok",w).onclick=()=>done(t===q.a%720);
 const nums=()=>{const h=q.a%720/60|0||12;$$(".num",w).forEach(n=>n.classList.toggle("g",+n.dataset.n===h||+n.dataset.n===(q.a%60/5||12)))};
 return {set:x=>{t=x;draw()},hint:()=>{nums();return ["s_h_k"+(lv>=6?7:lv===5?8:lv===3?3:q.a%60===0?1:q.a%60===30?2:4)]},demo:async()=>{$("#gh",w).innerHTML=hands(q.a,1);const a=q.a%720,n=24;let d=((a-t)%720+720)%720;if(d>360)d-=720;const s=t;for(let i=1;i<=n;i++){t=((s+d*i/n)%720+720)%720;draw();await wait(45)}t=a;draw();await wait(900);t=q.s%720;draw()}}};

const greedy=n=>{const r=[];for(const v of[1000,500,100,50,10,5,1])while(n>=v){r.push(v);n-=v}return r};
R.cash=(q,w,done,lv,opt={})=>{const den=opt.den||(lv===1?[1,5]:lv===2?[1,5,10]:[1,5,10,50]);let tray=[],vis=lv<3,shown=lv===1||!!opt.den;
 w.innerHTML=`<div class="till"><div class="items">${opt.pic?`<div class="itm" style="width:min(24vh,30vw,190px)">${opt.pic}<span class="price">${q.a}元</span></div>`:q.it.map(([n,p])=>`<div class="itm">${icon(n)}<span class="price ${shown?"":"h"}">${p}元</span></div>`).join("")}</div>${q.g?`<div class="give">${(q.g===20?[10,10]:q.g===30?[10,10,10]:[q.g]).map(coin).join("")}</div>`:""}</div><div class="hs0"></div><div class="dish"></div><div class="purse ${q.m==="chg"?"drawer":""}">${den.map(v=>`<button data-v="${v}" aria-label="${v}元">${coin(v)}</button>`).join("")}</div>${OKB}`;
 const D=$(".dish",w),sum=()=>tray.reduce((a,b)=>a+b,0),draw=()=>{D.innerHTML=tray.map((v,i)=>`<button data-i="${i}" aria-label="拿掉 ${v}元" ${i<tray.length-1?'style="animation:none"':""}>${coin(v)}</button>`).join("")+(vis&&tray.length?`<b>${sum()}元</b>`:"")};draw();
 const cnt=()=>{if(vis&&tray.length)say(...num(sum()))};
 $(".purse",w).onclick=e=>{const b=e.target.closest("button");if(!b||tray.length>=20)return;tray.push(+b.dataset.v);clink();draw();cnt()};
 D.onclick=e=>{const b=e.target.closest("button");if(!b)return;tray.splice(+b.dataset.i,1);tick();draw();cnt()};
 $("#ok",w).onclick=()=>{const s=sum();if(s===q.a)done(true);else done(false,s>q.a?"s_much":"s_less")};
 const strip=()=>{const tot=q.m==="chg"||q.g?(q.m==="chg"?q.g:q.it[0][1]):q.a,cs=["#ff9a8a","#ffd34d","#8fdcc8"];let h=q.it.map(([,p],i)=>[p,cs[i%3]]);if(q.m!=="chg"&&q.g)h=[[q.g,"#ffd34d"]];$(".hs0",w).innerHTML=`<div class="strip">${h.map(([p,c])=>`<span style="flex:${p};background:${c}">${p}</span>`).join("")}${q.m==="chg"||q.g?`<span style="flex:${q.a}">？</span>`:""}</div>`;$(".hs0",w).style.cssText="width:100%;display:flex;justify-content:center"};
 return {sum,hint:n=>{vis=true;draw();$$(".price",w).forEach(p=>p.classList.remove("h"));if(n>1&&(q.it?.length>1||q.g))strip();return [q.m==="chg"?"s_h_c4":q.it?.length>1?"s_h_c3":lv===1?"s_h_c1":"s_h_c2"]},demo:async()=>{vis=true;tray=[];draw();for(const v of greedy(q.a)){tray.push(v);clink();draw();await say(...num(sum()));await wait(160)}await wait(900);tray=[];draw()}}};

R.cal=(q,w,done)=>{const cells=[];for(let i=0;i<q.f;i++)cells.push('<span></span>');for(let d=1;d<=q.n;d++)cells.push(`<button data-d="${d}" class="s${(q.f+d-1)%7} ${d===q.t?"t":""}">${d}</button>`);while(cells.length%7)cells.push("<span></span>");
 w.innerHTML=`<div class="side"><div class="mon">${[..."日一二三四五六"].map((c,i)=>`<button class="h ${i%6?"":"s"}" data-w="${i}">${c}</button>`).join("")}${cells.join("")}</div>${q.num!=null?padH:""}</div>`;
 const M=$(".mon",w),B=d=>$(`[data-d="${d}"]`,w),need=q.col!=null?Array.from({length:q.n},(_,i)=>i+1).filter(d=>(q.f+d-1)%7===q.col):q.a,got=new Set();let pad;
 if(q.num!=null)pad=padBind(w,v=>{if(v===q.num)done(true);else{pad.shake();done(false)}});
 const sh=b=>{b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad")};
 M.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.w!=null){if(q.w==null){say("s_w"+b.dataset.w);return}if(+b.dataset.w===q.w){b.classList.add("ok");done(true)}else{sh(b);done(false)}return}
  const d=+b.dataset.d;if(q.num!=null||q.w!=null){say(...num(d));return}if(got.has(d))return;if(need.includes(d)){b.classList.add("ok");got.add(d);ding();if(got.size===need.length)done(true);else say(...num(d))}else{sh(b);done(false)}};
 const path=async()=>{const a=q.a?q.a[0]:0;if(q.num!=null){const l=q.col!=null?[]:q.id==="d44"?Array.from({length:q.n},(_,i)=>i+1).filter(d=>(q.f+d-1)%7===0):q.t?Array.from({length:q.num},(_,i)=>q.t+1+i):[6,7,8,9];for(const [i,d] of l.entries()){B(d).classList.add("g");B(d).insertAdjacentHTML("beforeend",`<em>${i+1}</em>`);tick();await wait(260)}}
  else if(q.w!=null){for(let d=q.t;d>0;d-=7){B(d).classList.add("g");await wait(200)}$(`[data-w="${q.w}"]`,w).classList.add("g")}
  else if(q.t){const s=a>q.t?1:-1;let i=1;for(let d=q.t+s;d!==a+s;d+=s){B(d).classList.add("g");B(d).insertAdjacentHTML("beforeend",`<em>${i++}</em>`);tick();await wait(240)}}
  else if(q.col!=null)$(`[data-w="${q.col}"]`,w).classList.add("g");
  else if(["d25","d34","d46"].includes(q.id))$(`[data-w="${(q.f+a-1)%7}"]`,w).classList.add("g");
  else if(q.id==="d42")for(let d=10;d<=14;d++){B(d).classList.add("g");B(d).insertAdjacentHTML("beforeend",`<em>${d-9}</em>`);await wait(240)}
  else for(let d=Math.max(1,a-(q.f+a-1)%7);d<=a&&d<=q.n;d++)B(d).classList.add("g")};
 const clr=()=>{$$(".g",w).forEach(x=>x.classList.remove("g"));$$("em",w).forEach(x=>x.remove())};
 const hs=()=>q.w!=null?"s_h_d5":["d33","d43"].includes(q.id)?"s_h_d4":["d21","d22","d23","d26","d36"].includes(q.id)?"s_h_d2":q.t||q.num!=null||q.id==="d42"?"s_h_d3":"s_h_d1";
 return {hint:n=>{clr();path();return [hs()]},demo:async()=>{clr();if(q.num!=null){await path();pad.show(q.num);await say(...num(q.num));await wait(900);pad.show("")}else if(q.w!=null){await path();await say("s_w"+q.w)}else{await path();need.forEach(d=>B(d).classList.add("g"));await wait(900)}}}};

R.len=(q,w,done)=>{const col="#e8506a";
 if(q.m==="cmp"){const V=!!UP[q.o],one=L=>q.o==="candle"?`<svg viewBox="-20 -180 90 184">${UP.candle(130,L*5.500)}</svg>`:V?`<svg viewBox="-10 -262 70 266">${UP[q.o](L*25)}</svg>`:`<svg viewBox="0 0 400 40" preserveAspectRatio="xMinYMid meet">${THING[q.o](L,["#e8503a","#2f7fd0","#5fae4b"][q.L.indexOf(L)])}</svg>`;
  w.innerHTML=`<div class="cmp ${V?"v":""}">${q.same?`<div class="ref"><svg viewBox="0 0 400 40" preserveAspectRatio="xMinYMid meet">${THING.rib(q.same,"#d9402f")}</svg></div>`:""}${q.L.map((L,i)=>`<button data-i="${i}">${one(L)}</button>`).join("")}</div>`;
  $(".cmp",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad","dim");done(false)}};
  const g=()=>$(`[data-i="${q.a}"]`,w).classList.add("glow");return {hint:()=>["s_h_l1"],demo:async()=>{g();await wait(1000)}}}
 if(q.m==="two"){w.innerHTML=`<div class="two">${q.c.map((c,i)=>`<button data-i="${i}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="${c}" stroke="#3b2a28" stroke-width="4"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="50" cy="50" r="15" fill="#fff3da" stroke="#3b2a28" stroke-width="4"/></svg></button>`).join("")}</div><div class="hs0" style="width:100%"></div>`;
  $(".two",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad");done(false)}};
  return {hint:()=>{$(".hs0",w).innerHTML=`<div class="bench"><svg viewBox="0 0 400 180">${q.L.map((L,i)=>`<g transform="translate(6 ${i*90})">${ribbonP(L,q.c[i])}<g transform="translate(0 42)">${Array.from({length:L},(_,k)=>`<g transform="translate(${k*40} 0)">${UNIT.block}</g>`).join("")}</g></g>`).join("")}</svg></div>`;return ["s_pic"]},demo:async()=>{$(`[data-i="${q.a}"]`,w).classList.add("glow");await wait(1200)}}}
 if(q.m==="unit"){let n=0;w.innerHTML=`<div class="lane"><div class="bench"><svg viewBox="-10 0 ${q.a*40+20>340?q.a*40+20:340} 100">${THING[q.o](q.a,col)}<g id="us" transform="translate(0 50)"></g></svg></div><button class="ub" aria-label="排一個">${`<svg viewBox="0 0 40 40">${UNIT[q.u]}</svg>`}＋</button></div>`;let pad;
  const step=()=>{$("#us",w).insertAdjacentHTML("beforeend",`<g transform="translate(${n*40} 0)">${UNIT[q.u]}</g>`);n++;tick();if(n===q.a){$(".ub",w).remove();$(".lane",w).insertAdjacentHTML("beforeend",padH);pad=padBind(w,v=>{if(v===q.a)done(true);else{pad.shake();done(false)}})}};
  $(".ub",w).onclick=step;const cnt=async()=>{while(n<q.a){step();await wait(200)}const g=$$("#us>g",w);for(let i=0;i<g.length;i++){g[i].insertAdjacentHTML("beforeend",`<circle cx="20" cy="20" r="13" fill="#e8503a"/><text x="20" y="27" font-size="20" fill="#fff" text-anchor="middle">${i+1}</text>`);await say(...num(i+1))}};
  return {hint:k=>["s_h_l2"],demo:async()=>{await cnt();pad.show(q.a);await wait(900);pad.show("")}}}
 // 尺：每公分 40
 const ruler=(from,to)=>`<rect x="${from*40-14}" y="0" width="${(to-from)*40+28}" height="74" rx="6" fill="#ffe27a" stroke="#3b2a28" stroke-width="3"/>${from?`<path d="M${from*40-14} 0l10 14-9 12 11 14-10 14 8 20h-14v-74z" fill="var(--paper)"/>`:""}${Array.from({length:to-from+1},(_,i)=>`<path d="M${(from+i)*40} 0V${26}" stroke="#3b2a28" stroke-width="3.500"/>${i<to-from?`<path d="M${(from+i)*40+20} 0V14" stroke="#3b2a28" stroke-width="2"/>`:""}<text x="${(from+i)*40}" y="58" font-size="29" text-anchor="middle" fill="${from+i===0?"#d9402f":"#3b2a28"}">${from+i}</text>`).join("")}`;
 if(q.m==="ruler"){const z=q.z||0,x0=60,al=x0-z*40;let rx=al+(z?70:-0)+ (z?0:95);w.innerHTML=`<div class="side"><div class="bench" style="max-width:640px"><svg viewBox="0 0 600 170"><path id="gl" d="M${x0} 0V170" stroke="#e8503a" stroke-width="3" stroke-dasharray="8 7" opacity="0"/><g transform="translate(${x0} 24)">${THING[q.o](q.a,col)}</g><g id="ru" style="cursor:grab">${ruler(z,12)}</g></svg></div>${padH}</div>`;
  const sv=$(".bench svg",w),ru=$("#ru",w),dr=()=>ru.setAttribute("transform",`translate(${rx} 78)`);dr();let ox=0;const pad=padBind(w,v=>{if(v===q.a)done(true);else{pad.shake();done(false)}});
  drag(sv,e=>{ox=local(sv,e).x-rx},e=>{rx=Math.max(-160,Math.min(300,local(sv,e).x-ox));if(Math.abs(rx-al)<13)rx=al;dr()},()=>{if(rx===al)ding()});
  const fix=async()=>{const s=rx;$("#gl",w).setAttribute("opacity","1");for(let i=1;i<=16;i++){rx=s+(al-s)*i/16;dr();await wait(30)}rx=al;dr()};
  const mark=async()=>{for(let i=0;i<q.a;i++){ru.insertAdjacentHTML("beforeend",`<g transform="translate(${(z+i)*40+20} -12)"><circle r="13" fill="#e8503a"/><text y="7" font-size="19" text-anchor="middle" fill="#fff">${i+1}</text></g>`);await say(...num(i+1))}};
  return {hint:n=>{fix();return [z?"s_h_l4":"s_h_l3"]},demo:async()=>{await fix();await mark();pad.show(q.a);await wait(900);pad.show("")}}}
 if(q.m==="cut"){let x=q.a>9?4:12;w.innerHTML=`<div class="bench"><svg viewBox="-34 -34 700 190"><g id="rb">${ribbonP(16,col)}</g><g transform="translate(0 42)">${ruler(0,16)}</g><g id="sc" style="cursor:grab"><path d="M0-6V46" stroke="#3b2a28" stroke-width="3" stroke-dasharray="6 5"/><g transform="translate(0 -14) rotate(90)"><path d="M0-3L46-13 48-8 14 3zM0 3L46 13 48 8 14-3z" fill="#dfe6ea" stroke="#3b2a28" stroke-width="2.500" stroke-linejoin="round" transform="translate(4 0)"/><circle cx="-8" cy="-10" r="9" fill="none" stroke="#12868c" stroke-width="6"/><circle cx="-8" cy="10" r="9" fill="none" stroke="#12868c" stroke-width="6"/></g></g></svg></div><button class="big go" id="ok" aria-label="剪">${I.cut}</button>`;
  const sv=$(".bench svg",w),sc=$("#sc",w),dr=()=>sc.setAttribute("transform",`translate(${x*40} 0)`);dr();drag(sv,()=>{},e=>{const n=Math.max(1,Math.min(16,Math.round(local(sv,e).x/40)));if(n!==x){x=n;dr();tick()}});
  $("#ok",w).onclick=()=>{snip();if(x===q.a){$("#rb",w).innerHTML=ribbonP(x,col)+`<g transform="translate(${x*40+14} 0)" opacity=".35">${ribbonP(16-x-.500,col)}</g>`;done(true)}else done(false)};
  return {hint:n=>{if(q.id==="l45")$("#rb",w).insertAdjacentHTML("afterend",'<g transform="translate(0 0)"></g>');return [["l45","l46"].includes(q.id)?"s_h_l4":"s_h_l3"]},demo:async()=>{const s=x;for(let i=1;i<=16;i++){sc.setAttribute("transform",`translate(${(s+(q.a-s)*i/16)*40} 0)`);await wait(40)}await say(...num(q.a));await wait(800);x=s;dr()}}}
 // 聽完用數字回答
 w.innerHTML=`<div class="phn"><div class="hs0" style="flex:1;width:100%;max-width:640px"><div class="big0">${SI.len}</div></div>${padH}</div>`;const pad=padBind(w,v=>{if(v===q.a)done(true);else{pad.shake();done(false)}});
 const pic=()=>{let x=0;$(".hs0",w).innerHTML=`<div class="bench"><svg viewBox="-20 0 660 ${q.join?140:q.bars.length*54+84}">${q.bars.map(([c,L,off],i)=>{const h=`<g transform="translate(${q.join?x*40:0} ${q.join?6:i*52+4})">${ribbonP(L,c)}${off?`<g transform="translate(${(L-off)*40} 0)"><rect y="2" width="${off*40}" height="36" fill="#fffaf0" opacity=".75"/><path d="M0-2V42" stroke="#3b2a28" stroke-width="3" stroke-dasharray="6 5"/></g>`:""}</g>`;x+=L;return h}).join("")}<g transform="translate(0 ${q.join?56:q.bars.length*52+6})">${ruler(0,15)}</g></svg></div>`};
 return {hint:()=>{pic();return ["s_pic"]},demo:async()=>{pic();pad.show(q.a);await say(...num(q.a));await wait(900);pad.show("")}}};

const TR={a:"M0 0V1H1z",b:"M1 0V1H0z",c:"M0 0H1L0 1z",d:"M0 0H1V1z","#":"M0 0H1V1H0z"},CY=["a","c","d","b"],CO={a:"d",d:"a",b:"c",c:"b"};
const TAN={sq1:["#"],tri2:["ba"],house:["ba","##"],boat:[".a..","d##c"],fish:["bab","dcd"],tri4:[".ba.","b##a"]};
R.shelf=(q,w,done)=>{const bad=b=>{b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad")};
 if(q.m==="pick"){const its=shuf(q.set);w.innerHTML=`<div class="tbl">${its.map((n,i)=>`<button data-i="${i}" aria-label="第 ${i+1} 個">${sh(n)}</button>`).join("")}</div>`;const need=its.filter(n=>q.ok.includes(KIND[n])).length;let g=0;
  $(".tbl",w).onclick=e=>{const b=e.target.closest("button");if(!b||b.classList.contains("ok"))return;if(q.ok.includes(KIND[its[b.dataset.i]])){b.classList.add("ok");g++;ding();if(g===need)done(true);else say(...num(g))}else{bad(b);b.classList.add("dim");done(false)}};
  return {hint:()=>[q.solid?"s_h_s2":"s_h_s1"],demo:async()=>{$$(".tbl button",w).forEach((b,i)=>{if(q.ok.includes(KIND[its[i]]))b.classList.add("glow")});await wait(1200)}}}
 if(q.m==="sort"){const its=shuf(q.set);let sel=null,left=its.length;w.innerHTML=`<div class="racks">${q.bins.map(b=>`<div class="rack" data-b="${b}"><div class="sg">${SIGNS[b]}</div></div>`).join("")}</div><div class="hold">${its.map((n,i)=>`<button data-i="${i}" aria-label="餅乾 ${i+1}">${sh(n)}</button>`).join("")}</div>`;
  const put=(b,rk)=>{const n=its[b.dataset.i];if(BIN[rk.dataset.b].includes(KIND[n])){rk.insertAdjacentHTML("beforeend",sh(n));b.remove();sel=null;ding();if(--left===0)done(true)}else{bad(rk);bad(b);done(false)}};
  $$(".hold button",w).forEach(b=>{let f=null,mv=false,sx=0,sy=0;drag(b,e=>{sx=e.clientX;sy=e.clientY;mv=false},e=>{if(!mv&&Math.hypot(e.clientX-sx,e.clientY-sy)<8)return;if(!mv){mv=true;f=el(`<div class="fly">${sh(its[b.dataset.i])}</div>`);f.style.width=b.offsetWidth+"px";document.body.append(f);b.style.opacity=.25}f.style.left=e.clientX+"px";f.style.top=e.clientY+"px"},e=>{b.style.opacity="";f?.remove();if(mv){const r=document.elementFromPoint(e.clientX,e.clientY)?.closest(".rack");if(r)put(b,r)}else{sel?.classList.remove("sel");sel=b;b.classList.add("sel");tick()}})});
  $(".racks",w).onclick=e=>{const r=e.target.closest(".rack");if(r&&sel&&sel.isConnected)put(sel,r)};
  return {hint:()=>[q.solid?"s_h_s2":"s_h_s1"],demo:async()=>{const b=$(".hold button",w);if(!b)return;const r=$$(".rack",w).find(r=>BIN[r.dataset.b].includes(KIND[its[b.dataset.i]]));b.classList.add("glow");r.classList.add("glow");await wait(1400);b.classList.remove("glow");r.classList.remove("glow")}}}
 if(q.m==="pat"){w.innerHTML=`<div class="seq">${q.seq.map(n=>sh(n)).join("")}<div class="q"></div></div><div class="ops">${q.op.map(n=>`<button data-n="${n}" aria-label="${n}">${sh(n)}</button>`).join("")}</div>`;
  $(".ops",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.n===q.a){$(".q",w).innerHTML=sh(q.a);b.classList.add("glow");done(true)}else{bad(b);b.classList.add("dim");done(false)}};
  const run=async()=>{for(const s of $$(".seq .sh",w)){s.style.background="var(--sun)";tick();await wait(330);s.style.background=""}};return {hint:()=>{run();return []},demo:async()=>{await run();$(`[data-n="${q.a}"]`,w).classList.add("glow");await wait(1000)}}}
 // 拼圖形
 const T=TAN[q.shape],H=T.length,W=T[0].length,c=Math.min(innerWidth*(innerWidth>innerHeight?.4:.8)/W,innerHeight*(innerWidth>innerHeight?.6:.36)/H,170)|0,one=q.shape==="sq1";
 const cells={};T.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!==".")cells[x+","+y]={k,x,y,on:[]}}));
 const face=(k,s="")=>`<path d="${TR[k]}" fill="#e9ad5c" stroke="#8e5526" stroke-width=".045" stroke-linejoin="round" ${s}/>`;
 w.innerHTML=`<div class="tan"><div class="brd"><svg width="${W*c}" height="${H*c}" viewBox="0 0 ${W} ${H}"><g id="tg">${Object.values(cells).map(o=>`<path transform="translate(${o.x} ${o.y})" d="${TR[o.k]}" fill="#d9cdbd" stroke="#d9cdbd" stroke-width=".03"/>`).join("")}</g><g id="gd"></g><g id="pt"></g></svg></div><div class="pcs" style="--c:${Math.min(c,innerWidth>innerHeight?130:innerWidth*.200)}px"></div></div>`;
 const B=$(".brd svg",w),P=q.pc.map((t,i)=>({t,o:t==="q"?"#":CY[rnd(4)],at:null,i}));let miss=0;
 const fit=(p,o)=>o.k==="#"?(p.t==="q"?!o.on.length:one&&(!o.on.length||o.on.length===1&&CO[o.on[0].o]===p.o)):p.t==="t"&&!o.on.length&&p.o===o.k;
 const draw=()=>{$("#pt",w).innerHTML=P.filter(p=>p.at).map(p=>`<g data-i="${p.i}" transform="translate(${p.at.x} ${p.at.y})">${face(p.o)}</g>`).join("");$(".pcs",w).innerHTML=P.filter(p=>!p.at).map(p=>`<button data-i="${p.i}" aria-label="餅乾"><svg viewBox="-.05 -.05 1.100 1.100">${face(p.o)}</svg></button>`).join("");$$(".pcs button",w).forEach(bind)};
 const bind=b=>{const p=P[b.dataset.i];let f=null,mv=false,sx=0,sy=0;drag(b,e=>{sx=e.clientX;sy=e.clientY;mv=false},e=>{if(!mv&&Math.hypot(e.clientX-sx,e.clientY-sy)<8)return;if(!mv){mv=true;f=el(`<div class="fly"><svg width="${c}" height="${c}" viewBox="0 0 1 1" style="overflow:visible">${face(p.o)}</svg></div>`);document.body.append(f);b.style.opacity=.2}f.style.left=e.clientX+"px";f.style.top=e.clientY+"px"},e=>{b.style.opacity="";f?.remove();if(!mv){if(p.t==="t"){p.o=CY[(CY.indexOf(p.o)+1)%4];tick();draw()}return}
  const z=local(B,e),near=Object.values(cells).map(o=>[Math.hypot(o.x+.5-z.x,o.y+.5-z.y),o]).sort((a,b)=>a[0]-b[0]),h=near.find(([d,o])=>d<.75&&fit(p,o));if(h){p.at=h[1];h[1].on.push(p);clink();draw();if(P.every(p=>p.at)){$("#tg",w).style.opacity=0;done(true)}}else if(near[0][0]<.9){bad($(".brd",w));buzz();if(++miss%4===0)done(false)}})};
 $("#pt",w).onclick=e=>{const g=e.target.closest("g[data-i]");if(!g)return;const p=P[g.dataset.i];p.at.on=p.at.on.filter(x=>x!==p);p.at=null;tick();draw()};draw();
 const ghost=()=>{$("#gd",w).innerHTML=Object.values(cells).map(o=>`<path transform="translate(${o.x} ${o.y})" d="${o.k==="#"&&one?"M0 0H1V1H0zM0 0L1 1":TR[o.k]}" fill="none" stroke="#8e5526" stroke-width=".03" stroke-dasharray=".08 .06"/>`).join("")};
 return {P,cells,hint:()=>{ghost();return ["s_h_s3"]},demo:async()=>{ghost();const p=P.find(p=>!p.at);if(!p)return;const o=Object.values(cells).find(o=>p.t==="q"?o.k==="#"&&!o.on.length:o.k!=="#"?!o.on.length:one&&o.on.length<2);if(!o)return;if(p.t==="t")p.o=o.k==="#"?(o.on.length?CO[o.on[0].o]:"a"):o.k;p.at=o;o.on.push(p);clink();draw();await wait(900);if(P.every(p=>p.at)){p.at=null;o.on.pop();draw()}}}};

// 統計
const SP=["milk","bread","apple","ice"],SC={milk:"#2f7fd0",bread:"#f2b632",apple:"#e8503a",ice:"#ff7d9c"};
const mkStat=(key,lv,keep)=>{const mx=lv===1?5:lv===2?6:8;let d,k=key,tries=0;const V=()=>SP.map(p=>d[p]),uniq=(a,x)=>a.filter(y=>y===x).length===1;const gen=()=>{d={};SP.forEach(p=>d[p]=1+rnd(mx));return d};
 if(key==="n"||key==="tn")k="n_"+pick(SP);if(key==="d"||key==="td")k=pick(["d_milk_bread","d_apple_ice","d_bread_apple","d_ice_milk"]);if(key==="s")k=pick(["s_milk_bread","s_apple_ice"]);if(key==="all3")k="all";
 const q={...C.stat[k],key:k,ty:key[0]==="t"&&key!=="tally"},[,a,b]=k.split("_");
 const good=()=>k==="most"||k==="more"?uniq(V(),Math.max(...V())):k==="least"?uniq(V(),Math.min(...V())):k==="same"?new Set(V()).size===3:k[0]==="d"&&k[1]==="_"?d[a]>d[b]:k==="all"?V().reduce((x,y)=>x+y,0)<=(lv<3?14:20):key==="build"?V().reduce((x,y)=>x+y,0)<=(lv<2?10:13)&&uniq(V(),Math.max(...V())):q.ty&&k[0]==="n"?d[a]>=4:true;
 if(keep){d=keep;if(!good())d=null}if(!d)do gen();while(!good()&&tries++<4000);
 q.d=d;const v=V();q.a=q.a??(k==="most"||k==="more"?[SP[v.indexOf(Math.max(...v))]]:k==="least"?[SP[v.indexOf(Math.min(...v))]]:k==="same"?SP.filter(p=>v.filter(x=>x===d[p]).length===2):k==="all"?v.reduce((x,y)=>x+y,0):k[0]==="n"?d[a]:k[0]==="d"?d[a]-d[b]:k[0]==="s"?d[a]+d[b]:0);return q};
const tallyMark=n=>`<svg viewBox="0 0 60 60" class="tm"><path d="${["M10 10H50","M30 10V50","M30 30H47","M16 28V50","M6 50H54"].slice(0,n).join("")}" fill="none" stroke="#3b2a28" stroke-width="6" stroke-linecap="round"/></svg>`;
R.stat=(q,w,done)=>{const d=q.d,H=p=>`--h:${Math.min(16,97/Math.max(...Object.values(d||{a:1}),6))}cqh`,bad=b=>{b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad")};
 const chart=(full=1)=>`<div class="chart">${SP.map(p=>`<button class="col" data-p="${p}" aria-label="${p}"><div class="pile" style="${H(p)}">${full?icon(p).repeat(d[p]):""}</div><div class="lb">${icon(p)}</div></button>`).join("")}</div>`;
 const num2=async(p,s=0)=>{const l=$$(`[data-p="${p}"] .pile .gd`,w);for(let i=0;i<l.length;i++){l[i].style.filter="drop-shadow(0 0 5px #12868c)";await say(...num(s+i+1))}return s+l.length};
 if(q.key==="build"){const l=shuf(SP.flatMap(p=>Array(d[p]).fill(p)));let i=0;w.innerHTML=`<div class="side">${chart(0)}<div class="hand"><div class="cur"></div><div class="mr"></div></div></div>`;
  const nx=()=>{if(i>=l.length){$(".hand",w).style.visibility="hidden";done(true);return}$(".cur",w).outerHTML=`<div class="cur">${icon(l[i])}</div>`;$(".mr",w).innerHTML=l.slice(i+1).map(p=>icon(p)).join("")};nx();
  $(".chart",w).onclick=e=>{const b=e.target.closest(".col");if(!b||i>=l.length)return;if(b.dataset.p===l[i]){$(".pile",b).insertAdjacentHTML("beforeend",icon(l[i]));i++;const n=$$(".pile .gd",b).length;clink();say(...num(n));nx()}else{bad(b);done(false)}};
  return {hint:()=>["s_h_s1"].slice(1),demo:async()=>{$(`[data-p="${l[i]}"]`,w).classList.add("g");await wait(900);$$(".g",w).forEach(x=>x.classList.remove("g"))}}}
 if(q.b){let v=0;const U=36,cols=q.fix?[q.fix[0],q.b]:[q.b];w.innerHTML=`<div class="bars"><svg viewBox="-46 -20 430 ${U*10+90}">${Array.from({length:11},(_,i)=>`<path d="M0 ${(10-i)*U}H370" stroke="#3b2a28" stroke-opacity="${i?.2:1}" stroke-width="${i?2:5}"/><text x="-16" y="${(10-i)*U+9}" font-size="27" text-anchor="middle" fill="#3b2a28">${i}</text>`).join("")}${q.fix?`<rect x="50" y="${(10-q.fix[1])*U}" width="90" height="${q.fix[1]*U}" fill="${SC[q.fix[0]]}" stroke="#3b2a28" stroke-width="4"/>`:""}<rect id="br" x="220" width="90" fill="${SC[q.b]}" stroke="#3b2a28" stroke-width="4"/><g id="kn"><rect x="212" y="-13" width="106" height="26" rx="13" fill="#ffd34d" stroke="#3b2a28" stroke-width="4"/><path d="M248 0H282" stroke="#3b2a28" stroke-width="4" stroke-linecap="round"/></g>${q.fix?at(q.fix[0],95,U*10+38,58):""}${at(q.b,265,U*10+38,58)}<path id="gh" stroke="#e8503a" stroke-width="5" stroke-dasharray="10 8"/></svg></div>${OKB}`;
  const sv=$(".bars svg",w),dr=()=>{$("#br",w).setAttribute("y",(10-v)*U);$("#br",w).setAttribute("height",v*U);$("#kn",w).setAttribute("transform",`translate(0 ${(10-v)*U})`)};dr();
  drag(sv,()=>{},e=>{const n=Math.max(0,Math.min(10,Math.round(10-local(sv,e).y/U)));if(n!==v){v=n;dr();tick()}});$("#ok",w).onclick=()=>done(v===q.a);
  return {hint:()=>{if(q.fix)$("#gh",w).setAttribute("d",`M50 ${(10-q.fix[1])*U}H330`);return ["s_h_t2"].slice(q.fix?0:1)},demo:async()=>{const s=v;for(let i=1;i<=q.a;i++){v=i;dr();await say(...num(i))}await wait(700);v=0;dr()}}}
 const tapq=Array.isArray(q.a);
 if(q.ty)w.innerHTML=`<div class="side"><div class="ty">${SP.map(p=>`<div data-p="${p}">${icon(p)}${Array.from({length:Math.ceil(d[p]/5)},(_,i)=>tallyMark(Math.min(5,d[p]-i*5))).join("")}</div>`).join("")}</div>${padH}</div>`;
 else w.innerHTML=`<div class="side">${chart()}${tapq?"":padH}</div>`;
 const ks=q.key.split("_").slice(1).filter(k=>SP.includes(k)),lit=()=>{if(ks.length)$$("[data-p]",w).forEach(c=>{if(!ks.includes(c.dataset.p))c.classList.add("off","dim")})};
 if(tapq){const got=new Set();$(".chart",w).onclick=e=>{const b=e.target.closest(".col");if(!b||got.has(b.dataset.p))return;if(q.a.includes(b.dataset.p)){got.add(b.dataset.p);b.classList.add("ok");ding();if(got.size===q.a.length)done(true)}else{bad(b);done(false)}};
  return {hint:()=>["s_h_t1"],demo:async()=>{q.a.forEach(p=>$(`[data-p="${p}"]`,w).classList.add("g"));await wait(1300)}}}
 const pad=padBind(w,v=>{if(v===q.a)done(true);else{pad.shake();done(false)}});
 return {hint:()=>{lit();return q.ty?["t_tally"]:[q.key[0]==="n"?"s_h_t1":q.key[0]==="d"?"s_h_t2":q.key==="all"?"s_h_t3":"s_h_t4"]},demo:async()=>{lit();if(!q.ty){if(q.key[0]==="n")await num2(ks[0]);if(q.key[0]==="s"||q.key==="all"){let s=0;for(const p of ks.length?ks:SP)s=await num2(p,s)}if(q.key[0]==="d"){const l=$$(`[data-p="${ks[0]}"] .pile .gd`,w);for(let i=d[ks[1]];i<d[ks[0]];i++){l[i].style.filter="drop-shadow(0 0 6px #e8503a)";await say(...num(i-d[ks[1]]+1))}}}pad.show(q.a);await wait(1000);pad.show("")}}};

R.phone=(q,w,done)=>{const pg=(n,c,m)=>{const x=m?.[0]==="x"?+m.slice(1):0;return `${m==="+"?"<i>＋</i>":m==="-"?"<i>－</i>":""}${Array.from({length:c},(_,i)=>`<span class="${i>=c-x?"x":""}" ${m==="?"?'style="opacity:.4"':""}>${n==="c10"?coin(10):n==="c5"?coin(5):icon(n==="kid"&&i%2?"kid2":n)}</span>`).join("")}`};
 if(q.m==="pack"){let bag=[];w.innerHTML=`<div class="goods">${SP.map(p=>`<button data-p="${p}" aria-label="${p}">${icon(p)}</button>`).join("")}</div><div class="sack"></div><div class="hs0"></div>${OKB}`;
  const B=$(".sack",w),draw=()=>{B.innerHTML=bag.map((p,i)=>`<button data-i="${i}" ${i<bag.length-1?'style="animation:none"':""} aria-label="拿出來">${icon(p)}</button>`).join("")};
  $(".goods",w).onclick=e=>{const b=e.target.closest("button");if(!b||bag.length>=16)return;bag.push(b.dataset.p);clink();draw()};B.onclick=e=>{const b=e.target.closest("button");if(b){bag.splice(+b.dataset.i,1);tick();draw()}};
  $("#ok",w).onclick=()=>{const c={};bag.forEach(p=>c[p]=(c[p]||0)+1);done(SP.every(p=>(c[p]||0)===(q.a[p]||0)))};
  const pic=()=>$(".hs0",w).innerHTML=`<div class="hp">${Object.entries(q.a).map(([p,n])=>`<div class="g">${pg(p,n)}</div>`).join("")}</div>`;
  return {hint:n=>{if(n>1)pic();return n>1?["s_pic"]:[]},demo:async()=>{pic();bag=[];for(const [p,n] of Object.entries(q.a))for(let i=1;i<=n;i++){bag.push(p);clink();draw();await say(...num(i))}await wait(900);bag=[];draw()}}}
 w.innerHTML=`<div class="phn"><div class="hs0"><div class="big0">${SI.phone}</div></div>${padH}</div>`;const pad=padBind(w,v=>{if(v===q.a)done(true);else{pad.shake();done(false)}});const pic=()=>$(".hs0",w).innerHTML=`<div class="hp">${q.pic.map(([n,c,m])=>`<div class="g">${pg(n,c,m)}</div>`).join("")}</div>`;
 return {hint:()=>{pic();return ["s_pic"]},demo:async()=>{pic();pad.show(q.a);await say(...num(q.a));await wait(1100);pad.show("")}}};

// ---------- 一題的流程 ----------
let run=0,api=null; // run：離開關卡時加一，讓舊流程停下來
const frame=(s,n,i,extra="")=>{app.innerHTML=`<div class="play ${s} ${EV?"ev-"+EV:""}"><div class="bgw"></div>${evDeco()}<div class="bar"><button class="rnd" id="bk" aria-label="回商店">${I.home}</button><div class="dots">${Array.from({length:n},(_,k)=>`<i class="${k<i?"on":k===i?"cur":""}"></i>`).join("")}</div>${purse()}</div><div class="who in"></div><div class="work"></div></div>`;$("#bk").onclick=()=>{run++;home()}};
const who=(q)=>{$(".who").innerHTML=`<div class="say"><div class="r"><button class="spk pulse" aria-label="再聽一次">${I.spk}</button>${q.pic&&typeof q.pic==="string"?`<div class="pc">${icon(q.pic)}</div>`:""}</div>${S.txt?`<div class="tx">${C.strip(q.say)}</div>`:""}</div>${folk(q.who)}`;$(".who .spk").onclick=()=>say(...(q.vo||[q.id]))};
async function ask(s,lv,q,n,i,me){frame(s,n,i);who(q);
 if(s==="phone"){const w=$(".work");$(".who").style.visibility="hidden";w.innerHTML=`<button class="ring" aria-label="接電話">${SI.phone}</button>`;ringS();const rt=setInterval(ringS,1500);await new Promise(r=>{$(".ring",w).onclick=()=>{r()};if(FAST)setTimeout(r,5)});clearInterval(rt);if(me!==run)return null;tick();$(".who").style.visibility=""}
 let wrong=0,busy=false;
 return new Promise(res=>{const w=$(".work");
  const done=async(ok,vo)=>{if(busy||me!==run)return;
   if(ok){busy=true;w.style.pointerEvents="none";ding();$(".who").classList.add("yay");const p=pick(q.who==="ox"||s==="stat"?["s_ok1","s_ok2","s_ok3","s_ok4"]:["s_ok1","s_ok2","s_ok4","s_ok5"]);await Promise.all([say(p),wait(1000)]);if(me===run)res(wrong===0);return}
   wrong++;buzz();if(me!==run)return;
   if(wrong===1){say(vo||"s_no1",150,...(q.vo2||q.vo||[q.id]))}
   else if(wrong===2){const h=api.hint(wrong)||[];say(...(vo?[vo]:[]),...h,150,...(q.vo2||q.vo||[q.id]))}
   else{busy=true;w.style.pointerEvents="none";api.hint(wrong);await say("s_show");if(me!==run)return;await api.demo();if(me!==run)return;await say("s_you");w.style.pointerEvents="";busy=false}};
  api=R[s](q,w,done,lv);api.done=done;api.q=q;say(...(q.vo||[q.id]));window.__G={api,q,s,w}})}
// 每一級除了固定題，還有隨機出題的產生器；兩種混著出，不連續出同一種
const gens=(s,lv)=>{const l=[...(C.gen[s]?.[lv-1]||[])];if(s==="cash")l.push(()=>saleQ(lv),()=>saleQ(lv));return l};
const choose=(s,lv,n)=>{const G=gens(s,lv);if(G.length){const k=n===1?(rnd(3)?1:0):Math.ceil(n/2),o=[],gs=shuf(G);for(let i=0;i<k;i++){let q,c=0;do q=gs[i%gs.length]();while(o.some(x=>x.say===q.say&&x.id!=="sale")&&c++<12);o.push(q)}
  return shuf([...o,...shuf(C[s][lv-1]).sort((a,b)=>(S.used[a.id]||0)-(S.used[b.id]||0)).slice(0,n-k)])}
 if(s==="stat"){const l=C.statLv[lv-1];return lv<4?[l[0],...shuf(l.slice(1))].slice(0,n):shuf(l).slice(0,n)}
 return shuf(C[s][lv-1]).sort((a,b)=>(S.used[a.id]||0)-(S.used[b.id]||0)).slice(0,n)};
async function set(s,lv,list,n,i0,me,tally,pay=[5,2]){let good=0,up=0,keep=null;for(const q of list)if(q.id)(q.vo||[q.id]).forEach(v=>VI[v]&&load(VI[v][0]));for(let i=0;i<list.length;i++){let q=list[i];if(s==="stat"){const r=(q.includes(":")?mkStat2:mkStat)(q,lv,keep);q=r;if(r.key==="build")keep=r.d;if(i===0&&r.pre)r.vo=[r.pre,200,r.id]}
  const ok=await ask(s,lv,q,n,i0+i,me);if(ok===null||me!==run)return null;S.used[q.id]=(S.used[q.id]||0)+1;if(ok)good++;const p=ok?pay[0]:pay[1];S.m+=p;tally.m+=p;if(ok)tally.g++;tally.n++;if(note(s,lv,q,ok))up=1;save()}
 return {good,up}}

