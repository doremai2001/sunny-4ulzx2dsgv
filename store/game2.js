"use strict";
// 小牛便利商店 v2：5–8 級的新互動、切蛋糕、想一想、新的圖表。接在 game.js 後面，把各站的畫面包一層
const R0={...R};
const shake=b=>{b.classList.remove("bad");void b.offsetWidth;b.classList.add("bad")};
const numPad=(w,a,done)=>{const pad=padBind(w,v=>{if(v===a)done(true);else{pad.shake();done(false)}});return pad};
const showAns=async(pad,a)=>{pad.show(a);await say(...num(a));await wait(1000);pad.show("")};
const greedyD=(n,den)=>{const r=[];for(const v of [...den].sort((a,b)=>b-a))while(n>=v){r.push(v);n-=v}return r};
// 線段圖：tot 全部、seg 每一段（數字、"?"、或 "6×8"）
const val=s=>typeof s==="number"?s:/^\d+×\d+$/.test(s)?s.split("×").reduce((a,b)=>a*b,1):+s||0;
const stripH=(tot,seg)=>{const known=seg.reduce((a,s)=>a+val(s),0),T=val(tot)||known,nq=seg.filter(s=>s==="?").length,rest=Math.max(T-known,T*.12*nq)/(nq||1);
 return `<div class="stp"><div class="tt"><i></i><b>${tot}</b><i></i></div><div class="strip">${seg.map((s,i)=>`<span class="${s==="?"?"q":""}" style="flex:${s==="?"?rest:val(s)};background:${s==="?"?"#fff":["#ffb3a6","#ffd34d","#9fe0d0","#c9bff2","#ffc2dc","#bfe3a0"][i%6]}">${s==="?"?"？":s}</span>`).join("")}</div></div>`};

// ---------- 時鐘：用數字回答 ----------
R.clock=(q,w,done,lv)=>{if(q.num==null)return R0.clock(q,w,done,lv);const cs=q.c||[],two=cs.length===2&&cs[1]>cs[0];
 w.innerHTML=`<div class="side"><div class="cks">${cs.length?cs.slice(0,two?2:1).map(t=>`<div class="ck s"><svg viewBox="0 0 200 200">${clockFace()}<g class="arc"></g>${hands(t)}</svg></div>`).join('<b class="arw">▶</b>'):`<div class="big0">${SI.clock}</div>`}</div>${padH}</div>`;
 const pad=numPad(w,q.num,done),hid=["k81","k86"].includes(q.id)?"s_h_k6":two&&cs[1]-cs[0]<60?"s_h_k7":"s_h_k5";
 const arc=()=>{if(!two||cs[1]-cs[0]>60)return;const a0=cs[0]%60*6,a1=a0+(cs[1]-cs[0])*6,[x0,y0]=px(72,a0),[x1,y1]=px(72,a1);$$(".arc",w).pop().innerHTML=`<path d="M100 100L${x0} ${y0}A72 72 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}z" fill="#ffd34d" opacity=".55"/>`};
 return {hint:()=>{arc();return [hid]},demo:async()=>{arc();await showAns(pad,q.num)}}};

// ---------- 月曆 ----------
const DAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
R.cal=(q,w,done)=>{
 if(q.num==null||(q.f!=null&&!q.cnt&&!q.nx&&q.mo==null)){const api=R0.cal(q,w,done),hx={d61:"s_h_d4",d66:"s_h_d7",d56:"s_h_d5"}[q.id];
  if(q.mo)$(".mon",w).insertAdjacentHTML("beforebegin",`<div class="mo">${q.mo}月</div>`),$(".side",w).classList.add("wm");
  if(hx){const h=api.hint;api.hint=n=>{h(n);return [hx]}}return api}
 let body;
 if(q.f!=null){const cells=[];for(let i=0;i<q.f;i++)cells.push("<span></span>");for(let d=1;d<=q.n;d++)cells.push(`<button data-d="${d}" class="s${(q.f+d-1)%7} ${d===q.t?"t":""}">${d}</button>`);
  let k=1;while(cells.length%7)cells.push(q.nx?`<span class="nx" data-x="${k}">${k++}</span>`:"<span></span>");if(q.nx&&k<5)for(let i=0;i<7;i++)cells.push(`<span class="nx" data-x="${k}">${k++}</span>`);
  body=`<div class="mw">${q.mo?`<div class="mo">${q.mo}月</div>`:""}<div class="mon">${[..."日一二三四五六"].map((c,i)=>`<span class="h ${i%6?"":"s"}">${c}</span>`).join("")}${cells.join("")}</div></div>`}
 else if(q.yr)body=`<div class="yr">${DAYS.map((d,i)=>`<span data-m="${i+1}" class="${d===31?"b":""}"><b>${i+1}月</b><i>${d}</i></span>`).join("")}</div>`;
 else body=`<div class="big0">${SI.cal}</div>`;
 w.innerHTML=`<div class="side ${q.mo?"wm":""}">${body}${padH}</div>`;const pad=numPad(w,q.num,done),B=d=>$(`[data-d="${d}"]`,w),X=k=>$(`[data-x="${k}"]`,w);
 if(q.f!=null)$(".mon",w).onclick=e=>{const b=e.target.closest("button");if(b)say(...num(+b.dataset.d))};
 const mark=async l=>{for(const [i,c] of l.entries()){if(!c)continue;c.classList.add("g");c.insertAdjacentHTML("beforeend",`<em>${i+1}</em>`);tick();await wait(l.length>12?90:220)}};
 const sun1=q.f?8-q.f:1,rng=(a,n)=>Array.from({length:n},(_,i)=>B(a+i));
 const path=async()=>{$$(".g",w).forEach(x=>x.classList.remove("g"));$$("em",w).forEach(x=>x.remove());
  if(q.yr){$(".yr",w).classList.add("show");const m={d62:[7,8],d65:[7,8],d72:[2],d73:[2],d76:[2],d84:[6,7,8]}[q.id]||[];m.forEach(x=>$(`[data-m="${x}"]`,w).classList.add("g"));return}
  if(q.f==null)return;const c=q.cnt;
  if(c==="last")B(q.n).classList.add("g");else if(c==="week")await mark(rng(sun1,7));else if(c==="week2")await mark(rng(sun1,14));else if(c==="w23")await mark(rng(1,23));
  else if(c==="w317"){B(3).classList.add("g");await mark([B(10),B(17)])}
  else if(c==="fwd")await mark(Array.from({length:q.n-q.t+q.num},(_,i)=>q.t+1+i<=q.n?B(q.t+1+i):X(q.t+1+i-q.n)));
  else if(c==="span")await mark([B(28),B(29),B(30),X(1),X(2),X(3)])};
 const hid=q.yr?(["d62","d65","d72","d73","d76","d71"].includes(q.id)?"s_h_d8":null):q.nx?"s_h_d6":["week","week2","w317","w23"].includes(q.cnt)?"s_h_d7":q.f==null?(q.id==="d85"?"s_h_d7":null):"s_h_d1";
 return {hint:()=>{path();return hid?[hid]:[]},demo:async()=>{await path();await showAns(pad,q.num)}}};

// ---------- 貨架：周長、面積 ----------
R.shelf=(q,w,done,lv)=>{
 if(q.m==="fig"){const f=q.fig,area=f.g||f.t==="cells";w.innerHTML=`<div class="side"><div class="figw">${figSVG(f)}</div>${padH}</div>`;const pad=numPad(w,q.a,done);
  const hid=area?"s_h_s5":f.t==="rect"||f.t==="tri"?"s_h_s4":f.t==="cube"?null:"s_h_s1";
  const vis=async()=>{const pe=$(".pe",w);if(pe&&!area)pe.setAttribute("opacity",".9");const cl=$$(".cl",w);if(cl.length&&!$("text",cl[0]))for(const [i,c] of cl.entries()){const r=$("rect",c);c.insertAdjacentHTML("beforeend",`<text x="${+r.getAttribute("x")+18}" y="${+r.getAttribute("y")+20}" font-size="20" text-anchor="middle" fill="#fff">${i+1}</text>`);await wait(120)}$$(".vx",w).forEach(v=>v.setAttribute("r",13))};
  return {hint:()=>{vis();return hid?[hid]:[]},demo:async()=>{await vis();await showAns(pad,q.a)}}}
 if(q.m==="figs"){w.innerHTML=`<div class="two fg2">${q.figs.map((f,i)=>`<button data-i="${i}">${figSVG(f)}</button>`).join("")}</div>`;
  $(".two",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{shake(b);done(false)}};
  const cnt=()=>$$(".fg2 button",w).forEach(b=>{if($("text",b))return;$$(".cl",b).forEach((c,i)=>{const r=$("rect",c);c.insertAdjacentHTML("beforeend",`<text x="${+r.getAttribute("x")+18}" y="${+r.getAttribute("y")+20}" font-size="20" text-anchor="middle" fill="#fff">${i+1}</text>`)})});
  return {hint:()=>{cnt();return ["s_h_s5"]},demo:async()=>{cnt();$(`[data-i="${q.a}"]`,w).classList.add("glow");await wait(1300)}}}
 const api=R0.shelf(q,w,done,lv),hx={s51:"s_h_s7",s56:"s_h_s7",s81:"s_h_s6"}[q.id];if(hx)api.hint=()=>[hx];return api};

// ---------- 收銀台（重寫：數量、鈔票、線段圖；經營模式也用這個） ----------
R.cash=(q,w,done,lv,opt={})=>{const den=opt.den||q.den||(lv<=1?[1,5]:lv===2?[1,5,10]:lv<=4?[1,5,10,50]:lv===5?[1,5,10,50,100]:[1,5,10,50,100,500]);let tray=[],vis=lv<3||!!q.vis,shown=lv===1||!!opt.den||!!q.shown;
 const multi=q.it&&(q.it.length>1||q.it.some(x=>x[2]>1));
 w.innerHTML=`<div class="till"><div class="items">${opt.pic?`<div class="itm big">${opt.pic}<span class="price">${q.a}元</span></div>`:q.it.map(([n,p,k])=>`<div class="itm" data-n="${n}">${icon(n)}${k>1?`<em class="qty">×${k}</em>`:""}<span class="price ${p==null?"n":shown?"":"h"}" data-p="${p}">${p==null?"":p+"元"}</span></div>`).join("")+(q.tot?`<div class="itm t"><span class="price">共${q.tot}元</span></div>`:"")+(q.off?`<div class="itm t"><span class="price off">－${q.off}元</span></div>`:"")+(q.ppl?`<div class="itm">${icon("kid")}<em class="qty">×${q.ppl}</em></div>`:"")}</div>${q.g?`<div class="give">${greedy(q.g).map(coin).join("")}</div>`:""}</div><div class="hs0"></div><div class="dish"></div><div class="purse ${q.m==="chg"?"drawer":""} n${den.length}">${den.map(v=>`<button data-v="${v}" aria-label="${v}元">${coin(v)}</button>`).join("")}</div>${OKB}`;
 const D=$(".dish",w),sum=()=>tray.reduce((a,b)=>a+b,0),draw=()=>{D.innerHTML=tray.map((v,i)=>`<button data-i="${i}" aria-label="拿掉 ${v}元" ${i<tray.length-1?'style="animation:none"':""}>${coin(v)}</button>`).join("")+(vis&&tray.length?`<b>${sum()}元</b>`:"")};draw();
 const cnt=()=>{if(vis&&tray.length)say(...num(sum()))};
 $(".purse",w).onclick=e=>{const b=e.target.closest("button");if(!b||tray.length>=20)return;tray.push(+b.dataset.v);clink();draw();cnt()};
 D.onclick=e=>{const b=e.target.closest("button");if(!b)return;tray.splice(+b.dataset.i,1);tick();draw();cnt()};
 $(".items",w).onclick=e=>{const p=e.target.closest(".price");if(p&&!p.classList.contains("h")&&+p.dataset.p)say(...num(+p.dataset.p),"s_yuan")};
 $("#ok",w).onclick=()=>{const s=sum();if(s===q.a)done(true);else done(false,s>q.a?"s_much":"s_less")};
 const strip=()=>{if(!q.it)return;const its=q.it.map(([,p,k=1])=>k>1?(k<=5&&q.it.length===1&&q.m!=="chg"?Array(k).fill(p):[p+"×"+k]):[p]).flat(),P=q.it.reduce((a,[,p,k=1])=>a+(p||0)*k,0);let t,s;
  if(q.m==="chg"){t=q.g;s=[...its,"?"]}else if(q.g){t=P;s=[q.g,"?"]}else if(q.tot){t=q.tot;s=Array(q.it[0][2]).fill("?")}else if(q.ppl){t=P;s=Array(q.ppl).fill("?")}else if(q.off){t=P;s=["?",q.off]}else if(multi){t="?";s=its}else return;
  if(q.id==="c76"){t="?";s=[20,20,20,20,20,"0"]}
  $(".hs0",w).innerHTML=stripH(t,s)};
 const hid=q.m==="chg"?(multi?"s_h_c7":"s_h_c4"):q.it&&q.it.some(x=>x[2]>1)?"s_h_c6":multi?"s_h_c3":lv>=5?"s_h_c5":lv===1?"s_h_c1":"s_h_c2";
 return {sum,den,hint:n=>{vis=true;draw();$$(".price",w).forEach(p=>p.classList.remove("h"));if(n>1)strip();return [hid]},demo:async()=>{vis=true;tray=[];draw();for(const v of greedyD(q.a,den)){tray.push(v);clink();draw();await say(...num(sum()));await wait(160)}await wait(900);tray=[];draw()}}};

// ---------- 量一量：公尺、秤、量杯、換算 ----------
R.len=(q,w,done,lv)=>{
 if(q.m==="scale"){w.innerHTML=`<div class="side"><div class="sclw">${scaleSVG(0,q.max,q.u,q.on)}</div>${padH}</div>`;const pad=numPad(w,q.a,done),nd=$(".ndl",w);
  requestAnimationFrame(()=>requestAnimationFrame(()=>nd.setAttribute("transform",`rotate(${q.a/q.max*360} 150 222)`)));
  const ring=()=>{if($(".hl",w))return;const a=q.a/q.max*360;$(".scl",w).insertAdjacentHTML("beforeend",`<circle class="hl" cx="${150+51*Math.sin(rad(a))}" cy="${222-51*Math.cos(rad(a))}" r="19" fill="none" stroke="#e8503a" stroke-width="4"/>`)};
  return {hint:()=>{ring();return ["s_h_l6"]},demo:async()=>{ring();await showAns(pad,q.a)}}}
 if(q.m==="cup"){let v=q.read?q.a:0;w.innerHTML=`<div class="side"><div class="cupw">${cupSVG(v,q.col)}</div>${q.read?padH:`<button class="big go" id="ok" aria-label="好了">${I.ok}</button>`}</div>`;
  const sv=$(".cup",w),set=x=>{v=x;$(".liq",w).setAttribute("y",300-v*.25);$(".liqt",w).setAttribute("y",300-v*.25)};
  const line=()=>{if(!$(".hl",w))sv.insertAdjacentHTML("beforeend",`<path class="hl" d="M40 ${300-q.a*.25}H250" stroke="#e8503a" stroke-width="4" stroke-dasharray="9 7"/>`)};
  if(q.read){const pad=numPad(w,q.a,done);return {hint:()=>{line();return ["s_h_l7"]},demo:async()=>{line();await showAns(pad,q.a)}}}
  drag(sv,()=>{},e=>{const n=Math.max(0,Math.min(1000,Math.round((300-local(sv,e).y)/25)*100));if(n!==v){set(n);tick()}});$("#ok",w).onclick=()=>done(v===q.a);
  return {set,hint:()=>["s_h_l7"],demo:async()=>{line();for(let x=0;x<=q.a;x+=100){set(x);await wait(140)}await say(...num(q.a));await wait(700);set(0)}}}
 if(q.m==="two"&&q.cm){w.innerHTML=`<div class="two">${q.c.map((c,i)=>`<button data-i="${i}"><svg viewBox="0 0 100 100"><ellipse cx="52" cy="56" rx="42" ry="42" fill="#0002"/><circle cx="50" cy="50" r="42" fill="${c}"/><circle cx="50" cy="50" r="42" fill="url(#shd)"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="50" cy="50" r="15" fill="#fff3da"/></svg></button>`).join("")}</div><div class="hs0" style="width:100%"></div>`;
  $(".two",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{shake(b);done(false)}};
  const bars=()=>$(".hs0",w).innerHTML=`<div class="bench"><svg viewBox="-6 0 460 120">${q.L.map((L,i)=>`<g transform="translate(0 ${i*56+6})">${ribbonP(L/10,q.c[i])}<text x="${L*4+12}" y="30" font-size="24" fill="#4a342e">${L}公分</text></g>`).join("")}</svg></div>`;
  return {hint:()=>{bars();return ["s_h_l5"]},demo:async()=>{bars();$(`[data-i="${q.a}"]`,w).classList.add("glow");await wait(1200)}}}
 if(q.m==="num"&&(lv>=5||!q.bars)){const big=q.wt?icon(q.wt[0][0]):q.cups?"":SI.len;
  w.innerHTML=`<div class="phn"><div class="hs0" style="flex:1;width:100%;max-width:640px"><div class="big0">${lv===6?SI.scale:lv===7?SI.cup:SI.len}</div></div>${padH}</div>`;const pad=numPad(w,q.a,done),H=$(".hs0",w);
  const pic=()=>{
   if(q.tape){const n=Math.ceil(q.tape/50)*50;H.innerHTML=`<div class="bench"><svg viewBox="-24 -50 ${n*2.400+48} 140"><g transform="translate(0 -44)">${ribbonP(q.tape*2.400/40,"#e8506a")}</g>${ruler(0,n/10,24,i=>i%5?"":i*10)}<path d="M240 -50V80" stroke="#e8503a" stroke-width="3" stroke-dasharray="7 6"/><text x="240" y="98" font-size="22" text-anchor="middle" fill="#e8503a">1公尺</text></svg></div>`}
   else if(q.cm){H.innerHTML=`<div class="bench"><svg viewBox="-6 0 560 124">${q.bars.map(([c,L],i)=>`<g transform="translate(0 ${i*58+6})">${ribbonP(L/5/4,c)}<text x="${L*2+12}" y="30" font-size="24" fill="#4a342e">${L}公分</text></g>`).join("")}</svg></div>`}
   else if(q.split){H.innerHTML=`<div class="bench"><svg viewBox="-10 -6 500 96">${ribbonP(12,"#d9402f")}${[1,2].map(i=>`<path d="M${i*160} -4V44" stroke="#4a342e" stroke-width="4" stroke-dasharray="7 5"/>`).join("")}<text x="240" y="78" font-size="26" text-anchor="middle" fill="#4a342e">3公尺</text></svg></div>`}
   else if(q.wt){H.innerHTML=`<div class="hp wt">${q.wt.map(([n,k])=>`<div class="g">${icon(n)}<b>${k}公斤</b></div>`).join("")}</div>`}
   else if(q.cups){H.innerHTML=`<div class="cups">${q.cups.map(v=>cupSVG(v,q.out?"#8fd3f5":"#f7f4ea")).join("")}${q.out?`<b class="out">－${q.out}</b>`:""}</div>`}};
  const hid=q.tape||q.cm?"s_h_l5":q.split||q.wt||q.cups?"s_pic":q.id==="l86"?"s_h_l5":"s_h_l8";
  return {hint:()=>{pic();return [hid]},demo:async()=>{pic();await showAns(pad,q.a)}}}
 return R0.len(q,w,done,lv)};

// ---------- 電話：大數字的提示改用線段圖 ----------
R.phone=(q,w,done,lv)=>{if(!q.st)return R0.phone(q,w,done,lv);
 w.innerHTML=`<div class="phn"><div class="hs0" style="flex:1;width:100%;max-width:640px"><div class="big0">${SI.phone}</div></div>${padH}</div>`;const pad=numPad(w,q.a,done),pic=()=>$(".hs0",w).innerHTML=stripH(q.st.tot,q.st.seg);
 return {hint:()=>{pic();return ["s_pic"]},demo:async()=>{pic();await showAns(pad,q.a)}}};

// ---------- 切蛋糕（分數） ----------
R.frac=(q,w,done,lv)=>{const lab=(n,d)=>q.dec?`<span class="fr d">0.${n}</span>`:fracTxt(n,d),hid=q.dec?"s_h_f4":lv===1?"s_h_f1":q.m==="cmp"?"s_h_f3":"s_h_f2";
 if(q.m==="pie"){const sel=new Set();w.innerHTML=`<div class="side"><div class="piew">${pieSVG(q.d,[],q.sh)}</div><div class="frc">${q.fr||q.dec?lab(q.n,q.d):""}<button class="big go" id="ok" aria-label="好了">${I.ok}</button></div></div>`;
  const dr=()=>$$(".sl",w).forEach(s=>s.classList.toggle("on",sel.has(+s.dataset.i)));
  $(".pie",w).onclick=e=>{const s=e.target.closest(".sl");if(!s)return;const i=+s.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);tick();dr()};$("#ok",w).onclick=()=>done(sel.size===q.n);
  return {pick:n=>{sel.clear();for(let i=0;i<n;i++)sel.add(i);dr()},hint:()=>[hid],demo:async()=>{sel.clear();dr();for(let i=0;i<q.n;i++){sel.add(i);dr();await say(...num(i+1))}await wait(900);sel.clear();dr()}}}
 if(q.m==="opt"){w.innerHTML=`<div class="two three">${q.op.map(([d,k],i)=>`<button data-i="${i}">${pieSVG(d,[],"pie",k==="un")}</button>`).join("")}</div>`;
  $(".two",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{shake(b);b.classList.add("dim");done(false)}};
  return {hint:()=>[hid],demo:async()=>{$(`[data-i="${q.a}"]`,w).classList.add("glow");await wait(1200)}}}
 if(q.m==="cmp"){w.innerHTML=`<div class="two cmpf">${q.f.map(([n,d],i)=>`<button data-i="${i}">${pieSVG(d,Array.from({length:n},(_,k)=>k),q.sh)}${lab(n,d)}</button>`).join("")}</div>`;
  $(".two",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{shake(b);done(false)}};
  return {hint:()=>[hid],demo:async()=>{$(`[data-i="${q.a}"]`,w).classList.add("glow");await wait(1200)}}}
 const [d,n,k,ex=0,gone]=q.show,on=Array.from({length:n},(_,i)=>i);w.innerHTML=`<div class="side"><div class="piew ${gone?"gone":""}">${pieSVG(d,on,k)}</div>${padH}</div>`;
 const S2=$$(".sl",w);if(ex>0)for(let i=n;i<n+ex;i++)S2[i].classList.add("on2");if(ex<0)for(let i=n+ex;i<n;i++)S2[i].classList.add("x");
 const pad=numPad(w,q.a,done);return {hint:()=>[hid],demo:async()=>{await showAns(pad,q.a)}}};

// ---------- 想一想（應用題進階） ----------
const OPS=[["+","＋"],["-","－"],["×","×"],["÷","÷"]];
R.think=(q,w,done,lv)=>{
 if(q.m==="op"||q.m==="op4"){let ph=0,pad;const ops=OPS.slice(0,q.m==="op"?2:4),sym=OPS.find(o=>o[0]===q.op)[1];
  w.innerHTML=`<div class="eqn"><b>${q.x}</b><span class="hole">？</span><b>${q.y}</b></div><div class="opb n${ops.length}">${ops.map(([k,s])=>`<button data-k="${k}" aria-label="${s}">${s}</button>`).join("")}</div><div class="ph2"></div>`;
  const go2=()=>{ph=1;$(".hole",w).textContent=sym;$(".hole",w).classList.add("ok");$(".eqn",w).insertAdjacentHTML("beforeend",`<b>＝</b><span class="hole">？</span>`);$(".opb",w).remove();$(".ph2",w).innerHTML=padH;pad=numPad(w,q.a,done)};
  $(".opb",w).onclick=e=>{const b=e.target.closest("button");if(!b||ph)return;if(b.dataset.k===q.op){ding();go2();say("s_th_ans")}else{shake(b);b.classList.add("dim");done(false)}};
  return {go2,ph:()=>ph,hint:()=>[q.m==="op"?"s_h_th1":"s_h_th2"],demo:async()=>{if(!ph){$(`[data-k="${q.op}"]`,w).classList.add("glow");await wait(1100);$(`[data-k="${q.op}"]`,w)?.classList.remove("glow")}else await showAns(pad,q.a)}}}
 if(q.m==="eq"||q.m==="extra"){w.innerHTML=`<div class="eqs ${q.m}">${q.op.map((o,i)=>`<button data-i="${i}">${o}</button>`).join("")}</div>`;
  $(".eqs",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;if(+b.dataset.i===q.a){b.classList.add("glow");done(true)}else{shake(b);b.classList.add("dim");done(false)}};
  return {hint:()=>[q.m==="extra"?"s_h_th4":lv>=3?"s_h_th2":"s_h_th1"],demo:async()=>{$(`[data-i="${q.a}"]`,w).classList.add("glow");await wait(1200)}}}
 // ask：三個選項都是錄音，先全部念一次
 w.innerHTML=`<div class="asks">${q.op.map((o,i)=>`<div class="ak" data-i="${i}"><button class="spk2" data-i="${i}" aria-label="聽第 ${i+1} 個">${I.spk}</button>${S.txt?`<span>${C.strip(o)}</span>`:`<span class="nb">${i+1}</span>`}<button class="pk" data-i="${i}" aria-label="選第 ${i+1} 個">${I.ok}</button></div>`).join("")}</div>`;
 const me=run,narr=async()=>{if(!await say(q.id))return;for(let i=0;i<3;i++){if(me!==run||!w.isConnected)return;$$(".ak",w).forEach((a,k)=>a.classList.toggle("sp",k===i));if(!await say(q.id+"_"+i,250))break}$$(".ak",w).forEach(a=>a.classList.remove("sp"))};
 q.vo=[30];q.vo2=[q.id];setTimeout(()=>{if(me===run&&w.isConnected){narr();const s=$(".who .spk");if(s)s.onclick=narr}},FAST?12:80);
 $(".asks",w).onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;if(b.classList.contains("spk2")){say(q.id+"_"+i);return}if(i===q.a){b.closest(".ak").classList.add("glow");done(true)}else{shake(b.closest(".ak"));b.closest(".ak").classList.add("dim");done(false)}};
 return {hint:()=>["s_h_th3"],demo:async()=>{$(`.ak[data-i="${q.a}"]`,w).classList.add("glow");await say(q.id+"_"+q.a);await wait(600)}}};

// ---------- 圖表 5–8：一個圖代表兩個、長條圖、統計表 ----------
const mkStat2=(key,lv,keep)=>{const [view,kind]=key.split(":"),u=view==="u2"?2:view==="bar5"?5:1,mx=view==="u2"?6:view==="bar5"?8:view==="bar"?12:9;let d,pmv,k=kind,tries=0;
 const pairs=["d_milk_bread","d_apple_ice","d_bread_apple","d_ice_milk"];
 if(kind==="n")k="n_"+pick(SP);if(kind==="d")k=pick(pairs);if(kind==="s")k=pick(["s_milk_bread","s_apple_ice"]);if(kind==="r")k="r_"+pick(SP);if(kind==="dd")k=pick(["dd_milk","dd_ice"]);
 const [,a,b]=k.split("_"),V=()=>SP.map(p=>d[p]),uq=(l,x)=>l.filter(y=>y===x).length===1;
 const gen=()=>{d={};pmv={};SP.forEach(p=>{d[p]=(1+rnd(mx))*u;pmv[p]=1+rnd(mx)})};
 const good=()=>k==="most"?uq(V(),Math.max(...V())):k==="least"?uq(V(),Math.min(...V())):k[0]==="d"&&k[1]==="_"?d[a]>d[b]:k[0]==="d"&&k[1]==="d"?pmv[a]>d[a]:true;
 do gen();while(!good()&&tries++<3000);
 const q={...C.stat[k],key:k,view,kind,d,pm:pmv,pre:C.stat[view].id},v=V(),sum=l=>l.reduce((x,y)=>x+y,0);
 q.a=k==="most"?[SP[v.indexOf(Math.max(...v))]]:k==="least"?[SP[v.indexOf(Math.min(...v))]]:k==="all"?sum(v)+(view==="tbl"?sum(SP.map(p=>pmv[p])):0):k==="am"?sum(v):k==="pm"?sum(SP.map(p=>pmv[p])):k[0]==="r"?d[a]+pmv[a]:k[0]==="d"&&k[1]==="d"?pmv[a]-d[a]:k[0]==="n"?d[a]:k[0]==="d"?d[a]-d[b]:d[a]+d[b];
 return q};
const R0stat=R0.stat;
R.stat=(q,w,done,lv)=>{if(!q.view)return R0stat(q,w,done,lv);const d=q.d,tap=Array.isArray(q.a),ks=q.key.split("_").slice(1).filter(k=>SP.includes(k));let body;
 if(q.view==="u2")body=`<div class="chart u2"><div class="lg">${icon("milk")}<b>＝2</b></div>${SP.map(p=>`<button class="col" data-p="${p}" aria-label="${p}"><div class="pile" style="--h:15cqh">${icon(p).repeat(d[p]/2)}</div><div class="lb">${icon(p)}</div></button>`).join("")}</div>`;
 else if(q.view==="tbl")body=`<div class="tb"><span></span>${SP.map(p=>`<span class="hd" data-p="${p}">${icon(p)}</span>`).join("")}<span class="rh">${icon("sun")}<i>上午</i></span>${SP.map(p=>`<b data-c="a${p}">${d[p]}</b>`).join("")}<span class="rh">${icon("moon")}<i>下午</i></span>${SP.map(p=>`<b data-c="p${p}">${q.pm[p]}</b>`).join("")}</div>`;
 else{const u=q.view==="bar5"?5:2,top=q.view==="bar5"?40:12,n=top/u,U=300/n;body=`<div class="bars st"><svg viewBox="-56 -16 470 400">${Array.from({length:n+1},(_,i)=>`<path d="M0 ${300-i*U}H400" stroke="#4a342e" stroke-opacity="${i?.18:1}" stroke-width="${i?2:5}"/><text x="-14" y="${300-i*U+9}" font-size="25" text-anchor="end" fill="#4a342e">${i*u}</text>`).join("")}${SP.map((p,i)=>`<g class="bc" data-p="${p}"><rect x="${i*100+8}" y="0" width="84" height="372" fill="transparent"/><rect x="${i*100+25}" y="${300-d[p]/u*U+4}" width="56" height="${d[p]/u*U}" fill="#0002" rx="4"/><rect class="bb" x="${i*100+22}" y="${300-d[p]/u*U}" width="56" height="${d[p]/u*U}" fill="${SC[p]}" rx="4"/><rect x="${i*100+27}" y="${300-d[p]/u*U+4}" width="9" height="${Math.max(0,d[p]/u*U-8)}" fill="#fff" opacity=".35" rx="4"/>${at(p,i*100+50,340,62)}</g>`).join("")}</svg></div>`}
 w.innerHTML=`<div class="side">${body}${tap?"":padH}</div>`;
 const glow=l=>l.forEach(p=>$$(`[data-p="${p}"]`,w).forEach(x=>x.classList.add("g")));
 const lit=()=>{if(q.view==="tbl"){const c=q.kind==="am"?SP.map(p=>"a"+p):q.kind==="pm"?SP.map(p=>"p"+p):q.kind==="all"?[]:["a"+ks[0],"p"+ks[0]];c.forEach(x=>$(`[data-c="${x}"]`,w).classList.add("g"))}else if(ks.length)glow(ks);
  if(q.view.startsWith("bar")&&ks.length&&!$(".gl",w))ks.forEach(p=>{const y=300-d[p]/(q.view==="bar5"?5:2)*(300/(q.view==="bar5"?8:6));$(".bars svg",w).insertAdjacentHTML("beforeend",`<path class="gl" d="M0 ${y}H${SP.indexOf(p)*100+22}" stroke="#e8503a" stroke-width="4" stroke-dasharray="9 7"/>`)})};
 if(tap){const got=new Set();(q.view==="u2"?$(".chart",w):$(".bars svg",w)).addEventListener("click",e=>{const b=e.target.closest(".col,.bc");if(!b||got.has(b.dataset.p))return;if(q.a.includes(b.dataset.p)){got.add(b.dataset.p);b.classList.add("ok");ding();if(got.size===q.a.length)done(true)}else{shake(b);done(false)}});
  return {hint:()=>[q.pre],demo:async()=>{glow(q.a);await wait(1300)}}}
 const pad=numPad(w,q.a,done);return {hint:()=>{lit();return [q.pre,...(q.view==="bar5"||q.view==="bar"?["s_h_t5"]:q.view==="tbl"?["s_h_t6"]:[])]},demo:async()=>{lit();await showAns(pad,q.a)}}};
