"use strict";
// 小牛便利商店 v3：動手做的玩法（RX）。題目裡的 q.x 是玩法名稱，任何一站都可以用。接在 game2.js 後面
const RX={};
const okBtn=(w,f)=>$("#ok",w).onclick=f;
const picH=l=>`<div class="hp">${l.map(([n,c,m])=>{const x=m?.[0]==="x"?+m.slice(1):0;return `<div class="g">${m==="+"?"<i>＋</i>":m==="-"?"<i>－</i>":""}${Array.from({length:c},(_,i)=>`<span class="${i>=c-x?"x":""}" ${m==="-"?'style="opacity:.45"':""}>${icon(n==="kid"&&i%2?"kid2":n)}</span>`).join("")}</div>`}).join("")}</div>`;
const RC=["#e8503a","#2f7fd0","#5fae4b","#f2b632","#8a6fd1"];
const badge=(n,c="nb1")=>`<em class="${c}">${n}</em>`;
// 做完動作以後，才出現數字鍵盤問「幾個」
const thenPad=(w,q,done,sel)=>{const h=$(sel,w);h.insertAdjacentHTML("beforeend",padH);h.classList.add("side");return numPad(w,q.a,done)};

// 三個時鐘選一個
RX.cks=(q,w,done)=>{w.innerHTML=`<div class="two three cks3">${q.op.map((t,i)=>`<button data-i="${i}" aria-label="時鐘 ${i+1}"><svg viewBox="0 0 200 200">${clockFace()}${hands(t)}</svg></button>`).join("")}</div>`;const ai=q.op.indexOf(q.a);
 $(".two",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===ai){b.classList.add("glow");done(true)}else{shake(b);b.classList.add("dim");done(false)}};
 return {hint:()=>["s_h_k"+(q.a%60?2:1)],demo:async()=>{$(`[data-i="${ai}"]`,w).classList.add("glow");await wait(1300)}}};

// 照順序排（時鐘、緞帶、雨傘）
const umbS=(L,c)=>`<svg viewBox="0 0 100 270"><g transform="translate(50 ${262-L*25})"><path d="M0 0V${L*25-22}q0 16 -14 16t-13 -13" fill="none" stroke="#8e5526" stroke-width="7" stroke-linecap="round"/><path d="M0 -4L17 ${L*17}Q0 ${L*17+12} -17 ${L*17}z" fill="${c}"/><path d="M0 -4L6 ${L*17+5}Q0 ${L*17+9} -6 ${L*17+5}z" fill="#fff" opacity=".3"/><rect x="-18" y="${L*10}" width="36" height="8" rx="4" fill="#fff" opacity=".7"/></g></svg>`;
RX.ord=(q,w,done)=>{const n=q.v.length,ord=shuf(q.v.map((_,i)=>i));if(n>1&&ord.every((x,i)=>x===i))ord.reverse();const cs=shuf(RC);let k=0;
 const pc=i=>q.kind==="clock"?`<svg viewBox="0 0 200 200">${clockFace()}${hands(q.v[i]%720)}</svg>`:q.kind==="umb"?umbS(q.v[i],cs[i]):`<svg viewBox="0 0 60 270"><rect x="4" y="0" width="52" height="8" rx="4" fill="#8e5526"/><g transform="translate(50 8) rotate(90)">${ribbonP(q.v[i]*.64,cs[i])}</g></svg>`;
 w.innerHTML=`<div class="ordx ${q.kind}"><div class="slots">${q.v.map((_,i)=>`<div class="slot"><i>${i+1}</i></div>`).join("")}</div><div class="tray">${ord.map(i=>`<button data-i="${i}" aria-label="第 ${ord.indexOf(i)+1} 個">${pc(i)}</button>`).join("")}</div></div>`;
 const put=i=>{const b=$(`.tray [data-i="${i}"]`,w);$$(".slot",w)[k].innerHTML=pc(i);b.style.visibility="hidden";k++;clink();if(k===n)done(true)};
 $(".tray",w).onclick=e=>{const b=e.target.closest("button");if(!b||k>=n)return;if(+b.dataset.i===k)put(k);else{shake(b);done(false)}};
 return {hint:()=>["zh_ord"],demo:async()=>{const b=$(`.tray [data-i="${k}"]`,w);b.classList.add("glow");await wait(1300);b.classList.remove("glow")}}};

// 排隊：第幾個、左邊右邊
RX.line=(q,w,done)=>{const ps=shuf(C.custWho).slice(0,q.n),ai=q.k>0?q.k-1:q.n+q.k;
 w.innerHTML=`<div class="queue"><div class="ct">${SI.cash}</div>${ps.map((p,i)=>`<button data-i="${i}" class="${q.mark===i?"mk":""}" aria-label="${C.friend[p].nm}">${folk(p)}</button>`).join("")}</div>`;
 $(".queue",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;if(i===ai){b.classList.add("glow");done(true)}else{shake(b);done(false)}};
 const nums=async()=>{$$(".nb1",w).forEach(x=>x.remove());if(q.mark!=null){$(`[data-i="${ai}"]`,w).insertAdjacentHTML("beforeend",badge(ai<q.mark?"◀":"▶"));return}const l=q.k>0?ps.map((_,i)=>i):ps.map((_,i)=>q.n-1-i);for(let j=0;j<Math.abs(q.k);j++){$(`[data-i="${l[j]}"]`,w).insertAdjacentHTML("beforeend",badge(j+1));tick();await wait(300)}};
 return {hint:()=>{nums();return q.mark!=null?[]:["zh_line"]},demo:async()=>{await nums();$(`[data-i="${ai}"]`,w).classList.add("glow");await wait(1200);$(`[data-i="${ai}"]`,w)?.classList.remove("glow")}}};

// 天平：放砝碼
RX.bal=(q,w,done)=>{const L=q.l.reduce((a,b)=>a+b,0),fix=q.r||0,a=L-fix;let n=0,lab=q.lab;
 w.innerHTML=`<div class="balw"><svg class="bal" viewBox="0 0 440 270"></svg><div class="balb"><button class="ub sub" aria-label="拿掉一個">－</button><button class="ub add" aria-label="放一個砝碼"><svg viewBox="0 0 40 40">${WT(20,34,1.500)}</svg>＋</button>${OKB}</div></div>`;
 let cur=null;const draw=()=>{const t=Math.max(-13,Math.min(13,(n+fix-L)*3.200));if(cur===null)cur=t;paint(cur);const s=cur;cur=t;if(FAST||s===t){paint(t);return}let k=0;const f=()=>{if(!w.isConnected||cur!==t)return;k++;paint(s+(t-s)*Math.min(1,k/12));if(k<12)requestAnimationFrame(f)};requestAnimationFrame(f)};
 const paint=t=>{const dx=140*Math.cos(rad(t)),dy=140*Math.sin(rad(t)),pan=(x,y,h)=>`<g transform="translate(${x} ${y})"><path d="M0 0L-58 92M0 0L58 92" stroke="#8a6a4a" stroke-width="4"/><path d="M-70 92H70Q60 118 0 118T-70 92z" fill="#12868c"/><path d="M-70 92H70Q60 118 0 118T-70 92z" fill="url(#shd)"/>${h}</g>`;
  const it=(x,wd,v)=>`${at(q.on,x,60,wd)}${lab?`<rect x="${x-19}" y="46" width="38" height="32" rx="10" fill="#fff"/><text x="${x}" y="71" font-size="27" text-anchor="middle" fill="#4a342e">${v}</text>`:""}`;
  const lh=q.l.length>1?it(-30,54,q.l[0])+it(30,54,q.l[1]):it(0,66,q.l[0]);
  const rx=fix?-38:0,rh=(fix?it(-36,52,fix):"")+Array.from({length:n},(_,i)=>WT((fix?20:0)+(i%4-1.5)*(fix?19:25),92-(i/4|0)*22,fix?.78:1)).join("");
  $(".bal",w).innerHTML=`<ellipse cx="220" cy="258" rx="90" ry="9" fill="#0002"/><path d="M206 60H234L244 250H196z" fill="#e0a95c"/><path d="M206 60H234L244 250H196z" fill="url(#shd)"/><rect x="164" y="240" width="112" height="18" rx="9" fill="#b98452"/><g transform="rotate(${t} 220 58)"><rect x="72" y="50" width="296" height="16" rx="8" fill="#ffc62e"/><rect x="72" y="52" width="296" height="5" rx="2.500" fill="#fff" opacity=".5"/></g><circle cx="220" cy="58" r="15" fill="#e8503a"/>${pan(220-dx,58-dy,lh)}${pan(220+dx,58+dy,rh)}`};
 draw();const set=v=>{n=Math.max(0,Math.min(12,v));draw()};
 $(".add",w).onclick=()=>{if(n>=12)return;clink();set(n+1);say(...num(n))};$(".sub",w).onclick=()=>{if(!n)return;tick();set(n-1);say(...num(n))};okBtn(w,()=>done(n===a,n>a?"s_much":"s_less"));
 return {n:()=>n,a,hint:()=>{lab=1;draw();return ["zh_bal"]},demo:async()=>{set(0);for(let i=1;i<=a;i++){set(i);clink();await say(...num(i))}await wait(1000);set(0)}}};
const WT=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0L-8 -15H8L10 0z" fill="#8a6fd1"/><path d="M-10 0L-8 -15H8L10 0z" fill="url(#shd)"/><circle cy="-18" r="4.500" fill="none" stroke="#6b52b0" stroke-width="3"/></g>`;

// 平分：一人一盤
RX.share=(q,w,done)=>{const it=pick(["candy","cookie","berry"]),ps=shuf(["cat","dog","peng","frog","rabbit","sheep"]).slice(0,q.k);let g=Array(q.k).fill(0);
 w.innerHTML=`<div class="shr"><div class="pool"></div><div class="kids k${q.k}">${ps.map((p,i)=>`<div class="kd"><button data-i="${i}" class="kb" aria-label="給 ${C.friend[p].nm}">${folk(p)}</button><button class="pl" data-i="${i}" aria-label="拿回來"></button></div>`).join("")}</div>${OKB}</div>`;
 const left=()=>q.n-g.reduce((a,b)=>a+b,0),draw=()=>{$(".pool",w).innerHTML=icon(it).repeat(left());$$(".pl",w).forEach((p,i)=>p.innerHTML=icon(it).repeat(g[i]))};draw();
 $(".kids",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;if(b.classList.contains("pl")&&g[i]){g[i]--;tick();draw()}else if(left()){g[i]++;clink();draw();say(...num(g[i]))}};
 okBtn(w,()=>done(left()===0&&g.every(x=>x===g[0])));
 return {hint:()=>{$$(".kd",w).forEach((k,i)=>{$(".nb1",k)?.remove();k.insertAdjacentHTML("beforeend",badge(g[i]))});return ["zh_share"]},demo:async()=>{g.fill(0);draw();$$(".nb1",w).forEach(x=>x.remove());for(let i=0;i<q.n;i++){g[i%q.k]++;clink();draw();await wait(260)}await wait(1000);g.fill(0);draw()}}};

// 分裝：幾顆裝一盒
RX.group=(q,w,done)=>{let k=0,pad=null;const fast=q.n>12;
 w.innerHTML=`<div class="grp"><div class="gz"><button class="pool" aria-label="裝進盒子"></button><div class="boxes"></div></div></div>`;
 const draw=()=>{$(".pool",w).innerHTML=icon("egg").repeat(q.n-k);const m=Math.max(1,Math.ceil(k/q.g)+(k%q.g===0&&k<q.n?1:0));$(".boxes",w).innerHTML=Array.from({length:m},(_,b)=>`<div class="bxx" style="--g:${q.g}">${Array.from({length:q.g},(_,i)=>`<span>${b*q.g+i<k?icon("egg"):""}</span>`).join("")}</div>`).join("")};draw();
 const add=()=>{if(k>=q.n)return;k+=fast?q.g-k%q.g:1;clink();draw();if(k<q.n&&!fast)say(...num((k-1)%q.g+1));if(k>=q.n){$(".pool",w).remove();pad=thenPad(w,q,done,".grp")}};
 $(".gz",w).onclick=add;
 const cnt=async()=>{while(k<q.n){add();await wait(120)}for(const [i,b] of $$(".bxx",w).entries()){if(!$(".nb1",b))b.insertAdjacentHTML("beforeend",badge(i+1));await wait(200)}};
 return {hint:()=>{if(pad)cnt();return ["zh_cnt"]},demo:async()=>{await cnt();await showAns(pad,q.a)}}};

// 鋪地磚
RX.tile=(q,w,done)=>{q.a=q.R*q.W;let n=0,pad=null;w.innerHTML=`<div class="tlw"><div class="tiles" style="--W:${q.W};--R:${q.R}">${Array.from({length:q.a},(_,i)=>`<button data-i="${i}" aria-label="第 ${i+1} 格"></button>`).join("")}</div></div>`;const T=$(".tiles",w);
 const on=b=>{if(!b||b.classList.contains("on"))return;b.classList.add("on");b.style.setProperty("--c",(Math.floor(b.dataset.i/q.W)+b.dataset.i%q.W)%2?"#7fd0c4":"#fff3da");n++;clink();if(n===q.a)pad=thenPad(w,q,done,".tlw")};
 let dn=false;T.addEventListener("pointerdown",e=>{dn=true;e.preventDefault();on(e.target.closest("button"))});T.addEventListener("pointermove",e=>{if(dn)on(document.elementFromPoint(e.clientX,e.clientY)?.closest?.(".tiles button"))});const up=()=>dn=false;window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);T.onclick=e=>on(e.target.closest("button"));
 const cnt=async()=>{for(const [i,b] of $$("button",T).entries()){on(b);if(!b.textContent)b.textContent=i+1;tick();await wait(140)}};
 return {hint:()=>{if(pad)cnt();return ["zh_cnt"]},demo:async()=>{await cnt();await showAns(pad,q.a)}}};

// 倒果汁：一瓶可以倒幾杯
RX.pour=(q,w,done)=>{let k=0,pad=null;const M=8;w.innerHTML=`<div class="prw2"><div class="pz"><button class="jug" aria-label="倒一杯"></button><div class="gls"></div></div></div>`;
 const draw=()=>{const h=150*(1-k/q.a);$(".jug",w).innerHTML=`<svg viewBox="0 0 170 230"><path d="M128 70Q166 74 162 118T124 168" fill="none" stroke="#cfe6f0" stroke-width="15" stroke-linecap="round"/><path d="M30 36L38 212Q40 222 52 222H112Q124 222 126 212L134 36Q132 24 120 26H48L26 16Q22 30 30 36z" fill="#eaf6fb" opacity=".85"/><clipPath id="jg"><path d="M34 40L42 208Q44 216 54 216H110Q120 216 122 208L130 40z"/></clipPath><g clip-path="url(#jg)"><rect x="28" y="${214-h}" width="110" height="${h}" fill="#ffa630"/><rect x="28" y="${214-h}" width="110" height="7" fill="#ffcf7d"/></g><path d="M46 50L52 196" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/></svg>`;
  $(".gls",w).innerHTML=Array.from({length:M},(_,i)=>`<svg viewBox="0 0 70 84" class="${i<k?"f":""}"><path d="M8 6L15 74Q16 80 22 80H48Q54 80 55 74L62 6z" fill="#eaf6fb"/>${i<k?'<path d="M11 20L17 72Q18 76 23 76H47Q52 76 53 72L59 20z" fill="#ffa630"/>':""}<path d="M18 14L22 66" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`).join("")};draw();
 const pr=()=>{if(k>=q.a)return;k++;beep([[420,0,.12,"sine",.1],[560,.1,.14,"sine",.1],[700,.2,.16,"sine",.08]]);draw();if(k===q.a)pad=thenPad(w,q,done,".prw2")};$(".jug",w).onclick=pr;
 const cnt=async()=>{while(k<q.a){pr();await wait(200)}const g=$$(".gls svg.f",w);for(const [i,s] of g.entries()){if(!$("text",s))s.insertAdjacentHTML("beforeend",`<circle cx="35" cy="48" r="17" fill="#e8503a"/><text x="35" y="57" font-size="26" text-anchor="middle" fill="#fff">${i+1}</text>`);await wait(200)}};
 return {hint:()=>{if(pad)cnt();return ["zh_cnt"]},demo:async()=>{await cnt();await showAns(pad,q.a)}}};

// 貨車在數線上開
RX.jump=(q,w,done)=>{const N=q.mx+1,end=q.from+q.mv.reduce((a,b)=>a+b,0);q.a=end;w.innerHTML=`<div class="road" style="--N:${N}"><div class="trk2">${SI.truck}</div><div class="arcs"></div><div class="tk">${Array.from({length:N},(_,i)=>`<button data-k="${i}">${i}</button>`).join("")}</div></div>`;
 const T=$(".trk2",w),pos=k=>T.style.left=`clamp(calc(min(17vw,150px) / 2 - 4px),${(k+.5)/N*100}%,calc(100% - min(17vw,150px) / 2 + 4px))`;pos(q.from);
 $(".tk",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.k===end){b.classList.add("ok");pos(end);done(true)}else{shake(b);done(false)}};
 const arcs=async()=>{const A=$(".arcs",w);let p=q.from,h="";for(const m of q.mv)for(let i=0;i<Math.abs(m);i++){const s=Math.sign(m),x0=p+.5,x1=p+s+.5;h+=`<path d="M${x0*40} 34Q${(x0+x1)*20} ${m>0?2:14} ${x1*40} 34" fill="none" stroke="${m>0?"#e8503a":"#2f7fd0"}" stroke-width="4"/>`;p+=s;A.innerHTML=`<svg viewBox="0 0 ${N*40} 40">${h}</svg>`;tick();await wait(300)}};
 return {hint:()=>{arcs();return ["zh_jump"]},demo:async()=>{await arcs();let p=q.from;for(const m of q.mv)for(let i=0;i<Math.abs(m);i++){p+=Math.sign(m);pos(p);await say(...num(p))}await wait(900);pos(q.from)}}};

// 十格盤：用排的來回答
RX.frame=(q,w,done,lv)=>{const F=lv>1?2:1;let n=0;w.innerHTML=`<div class="frw"><div class="hs0"></div><div class="frs">${Array.from({length:F},(_,f)=>`<div class="tf">${Array.from({length:10},(_,i)=>`<button data-i="${f*10+i}" aria-label="第 ${f*10+i+1} 格"></button>`).join("")}</div>`).join("")}</div><div class="frb"><b class="cnt">0</b>${OKB}</div></div>`;
 const draw=()=>{$$(".tf button",w).forEach((b,i)=>{const o=i<n;if(o!==b.classList.contains("on")){b.classList.toggle("on",o);b.innerHTML=o?icon(q.it):""}});$(".cnt",w).textContent=n};
 $(".frs",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.classList.contains("on")){n--;tick()}else{n++;clink()}draw();say(...num(n))};okBtn(w,()=>done(n===q.a));
 const pic=()=>$(".hs0",w).innerHTML=picH(q.pic);
 return {n:()=>n,hint:()=>{pic();return ["s_pic"]},demo:async()=>{pic();n=0;draw();for(let i=1;i<=q.a;i++){n=i;draw();await say(...num(i))}await wait(1000);n=0;draw()}}};

// 蛋盒：補滿十顆
RX.egg=(q,w,done)=>{let n=q.have,pad=null;w.innerHTML=`<div class="egw"><div class="tf egg">${Array.from({length:10},(_,i)=>`<button data-i="${i}" class="${i<n?"on":""}" aria-label="第 ${i+1} 格">${i<n?icon("egg"):""}</button>`).join("")}</div></div>`;
 const add=()=>{if(n>=10)return;const b=$$(".tf button",w)[n];b.classList.add("on","nw");b.innerHTML=icon("egg");n++;clink();say(...num(n-q.have));if(n===10)pad=thenPad(w,q,done,".egw")};$(".tf",w).onclick=add;
 const cnt=async()=>{while(n<10){add();await wait(160)}for(const [i,b] of $$(".nw",w).entries()){if(!$(".nb1",b))b.insertAdjacentHTML("beforeend",badge(i+1));await wait(200)}};
 return {hint:()=>{if(pad)cnt();return ["zh_cnt"]},demo:async()=>{await cnt();await showAns(pad,q.a)}}};

// 手電筒
RX.dark=(q,w,done)=>{const T=5,o=shuf(["bottle","box","bag","broom","bucket","books","pudding","lock"]).slice(0,7),its=shuf([...Array(T).fill(q.it),...o]);let g=0;
 w.innerHTML=`<div class="dkr">${its.map((n,i)=>`<button data-i="${i}" class="${n===q.it?"tg":""}" style="--dx:${rnd(22)-11}%;--dy:${rnd(24)-12}%" aria-label="東西 ${i+1}">${icon(n)}</button>`).join("")}<div class="dks"></div></div><div class="dkc">${Array.from({length:T},()=>`<span>${icon(q.it)}</span>`).join("")}</div>`;
 const D=$(".dkr",w),mv=e=>{const r=D.getBoundingClientRect();D.style.setProperty("--x",(e.clientX-r.left)+"px");D.style.setProperty("--y",(e.clientY-r.top)+"px")};D.addEventListener("pointermove",mv);D.addEventListener("pointerdown",mv);
 D.onclick=e=>{const b=e.target.closest("button");if(!b||b.classList.contains("ok"))return;if(b.classList.contains("tg")){b.classList.add("ok");$$(".dkc span",w)[g].classList.add("on");g++;clink();say(...num(g));if(g===T)done(true)}else shake(b)};
 return {hint:()=>{D.classList.add("lit");return []},demo:async()=>{D.classList.add("lit");$$(".tg:not(.ok)",w).forEach(b=>b.classList.add("glow"));await wait(1400)}}};

// 蛋糕插蠟燭
RX.cake=(q,w,done)=>{let n=0;w.innerHTML=`<div class="ckw"><button class="cakeb" aria-label="插一枝蠟燭"></button><div class="balb"><button class="ub sub" aria-label="拿掉一枝">－</button>${OKB}</div></div>`;
 const cs=["#e8503a","#2f7fd0","#5fae4b","#f2b632","#8a6fd1"],draw=()=>{$(".cakeb",w).innerHTML=`<svg viewBox="0 0 400 300"><ellipse cx="200" cy="276" rx="180" ry="18" fill="#0002"/><ellipse cx="200" cy="262" rx="178" ry="20" fill="#fff"/><path d="M50 150V240Q50 266 200 266T350 240V150z" fill="#f6c98b"/><path d="M50 196Q200 226 350 196V212Q200 242 50 212z" fill="#fff6e6"/><path d="M50 150V240Q50 266 200 266T350 240V150z" fill="url(#cyl)" opacity=".35"/><path d="M44 140V166q0 14 13 14t13 -14q4 -4 10 0v18q0 14 13 14t13 -14v-12q4 -4 12 0v20q0 14 14 14t14 -14v-18q4 -3 12 0v12q0 14 14 14t14 -14v-14q4 -3 12 0v22q0 14 14 14t14 -14v-20q4 -4 12 -1v14q0 14 14 14t14 -14v-20q4 -3 10 -1v10q0 13 12 13t12 -13V140z" fill="#ff9fc0"/><ellipse cx="200" cy="140" rx="156" ry="42" fill="#ffc2d8"/><ellipse cx="200" cy="136" rx="140" ry="34" fill="#ffd3e3"/>${Array.from({length:n},(_,i)=>{const r=i%2,x=200+(i-(n-1)/2)*(n>6?27:36),y=r?146:128;return `<g transform="translate(${x} ${y})"><rect x="-6" y="-58" width="12" height="60" rx="5" fill="${cs[i%5]}"/><path d="M-6 -44L6 -52M-6 -28L6 -36M-6 -12L6 -20" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M0 -84Q13 -66 0 -60Q-13 -66 0 -84" fill="#ffb52e"/><path d="M0 -75Q6 -66 0 -63Q-6 -66 0 -75" fill="#fff3b0"/></g>`}).join("")}</svg>`};draw();
 $(".cakeb",w).onclick=()=>{if(n>=10)return;n++;clink();draw();say(...num(n))};$(".sub",w).onclick=()=>{if(!n)return;n--;tick();draw();say(...num(n))};okBtn(w,()=>done(n===q.a,n>q.a?"s_much":"s_less"));
 return {n:()=>n,hint:()=>["zh_cnt"],demo:async()=>{n=0;for(let i=1;i<=q.a;i++){n=i;draw();clink();await say(...num(i))}await wait(1000);n=0;draw()}}};

// 特價標籤
RX.tag=(q,w,done)=>{w.innerHTML=`<div class="side"><div class="tgw"><div class="itm big">${icon(q.it)}</div><div class="tg1"><s>${q.old}元</s><b>－2</b></div></div>${padH}</div>`;const pad=numPad(w,q.a,done);
 return {hint:()=>{if(!$(".tdots",w))$(".tgw",w).insertAdjacentHTML("beforeend",`<div class="tdots">${Array.from({length:q.old},(_,i)=>`<i class="${i>=q.old-2?"x":""}"></i>`).join("")}</div>`);return ["zh_cnt"]},demo:async()=>{await showAns(pad,q.a)}}};

// 掛燈籠
const lampS=c=>`<svg viewBox="0 0 80 120"><path d="M40 0V14" stroke="#5a4a44" stroke-width="4"/><rect x="26" y="12" width="28" height="9" rx="4" fill="#5a4a44"/><ellipse cx="40" cy="52" rx="34" ry="32" fill="${c}"/><ellipse cx="40" cy="52" rx="34" ry="32" fill="url(#shd)"/><path d="M40 20Q16 52 40 84M40 20Q64 52 40 84M40 20V84" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><rect x="26" y="82" width="28" height="9" rx="4" fill="#5a4a44"/><path d="M34 92V112M40 92V118M46 92V112" stroke="#ffc62e" stroke-width="4" stroke-linecap="round"/></svg>`;
RX.lamp=(q,w,done)=>{w.innerHTML=`<div class="lamps">${q.seq.map(c=>`<span>${lampS(RC[c])}</span>`).join("")}<span class="q">？</span></div><div class="ops lop">${q.op.map(c=>`<button data-c="${c}" aria-label="燈籠">${lampS(RC[c])}</button>`).join("")}</div>`;
 $(".ops",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.c===q.a){const s=$(".lamps .q",w);s.classList.remove("q");s.innerHTML=lampS(RC[q.a]);b.classList.add("glow");done(true)}else{shake(b);b.classList.add("dim");done(false)}};
 const go=async()=>{for(const s of $$(".lamps span:not(.q)",w)){s.classList.add("lt");tick();await wait(300);s.classList.remove("lt")}};
 return {hint:()=>{go();return []},demo:async()=>{await go();$(`[data-c="${q.a}"]`,w).classList.add("glow");await wait(1100)}}};

// ---------- 接進各站 ----------
for(const s of ST){const o=R[s];R[s]=(q,w,done,lv,opt)=>{
 if(typeof q.x==="string")return RX[q.x](q,w,done,lv);
 if(q.coin)return o(q,w,done,lv,{den:q.den,pic:`<div class="cx">${coin(q.coin)}</div>`});
 const api=o(q,w,done,lv,opt);
 if(q.dig!=null)$(".ck",w).insertAdjacentHTML("beforebegin",`<div class="dig"><span>${(q.dig/60|0)||12}</span><i>:</i><span>${String(q.dig%60).padStart(2,"0")}</span></div>`),w.classList.add("wdig");
 if(q.ck)$(`[data-d="${q.ck}"]`,w).insertAdjacentHTML("beforeend",`<u>${icon("birthday")}</u>`);
 if(q.id==="g_d_wk"){api.hint=()=>{const f=q.t-(q.f+q.t-1)%7;for(let d=f;d<f+7;d++)$(`[data-d="${d}"]`,w)?.classList.add("g");return ["s_h_d1"]}}
 else if(["g_d_near","g_d_near2"].includes(q.id)){const h=api.hint;api.hint=n=>{h(n);return ["s_h_d2"]}}
 if(s==="think"&&Array.isArray(q.pic)){const h=api.hint;api.hint=n=>{const r=h(n);if(!$(".hp",w))w.insertAdjacentHTML("beforeend",picH(q.pic));return r}}
 return api}}
