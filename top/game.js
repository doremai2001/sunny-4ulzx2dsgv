// 流程：故事 → 選對手 → 信 → 組陀螺 → 拉繩 → 對戰 → 小獸卡
{
const $=i=>document.getElementById(i),U=C.ui,wait=FX.wait,pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
/* 存檔：最多六個人，各自一份。清單 tuoluo.saves、進度 tuoluo.s.<編號>；舊的單一存檔 tuoluo.v1 轉成第一個人 */
const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches),MAXP=6,AVS=["ox","fox","bear","owl","water","fire","wind"];
const fresh=()=>({un:1,seen:{},cards:["water","fire","wind"],story:0,z:{},dy:{},nm:0,set:{zy:"auto",vo:1,mu:1,fx:calm?0:1}});
const fill=o=>{const f=fresh();if(o&&!o.z&&o.set&&o.set.zy==="all")o={...o,set:{...o.set,zy:"auto"}};return o?{...f,...o,set:{...f.set,...o.set}}:f}; // 舊存檔：原本的「全部都有」改成「慢慢變少」
let W=LS.get("tuoluo.saves");if(!W||!Array.isArray(W.list)||!W.list.length){W={cur:"main",list:[{id:"main",av:"ox",name:""}]};const o=LS.get("tuoluo.v1");if(o)LS.set("tuoluo.s.main",o);LS.set("tuoluo.saves",W)}
if(!W.list.some(x=>x.id===W.cur))W.cur=W.list[0].id;
let S=fill(LS.get("tuoluo.s."+W.cur)),asked=0;
const save=()=>LS.set("tuoluo.s."+W.cur,S),saveW=()=>LS.set("tuoluo.saves",W),me1=()=>W.list.find(x=>x.id===W.cur);
window.MISS=new Set();
/* 文字 → 國字＋注音 */
const zyOf=z=>{const m=z.match(/^([ㄅ-ㄩ]+)([ˊˇˋ˙]?)$/);if(!m)return"";const s=[...m[1]];return"<i>"+(m[2]==="˙"?"<em></em>":"")+s.map((k,i)=>`<u${k==="ㄧ"?' class="y"':""}>${k==="ㄧ"?"":k}${i===s.length-1&&m[2]&&m[2]!=="˙"?`<s>${m[2]}</s>`:""}</u>`).join("")+"</i>"};
/* 注音慢慢變少：S.z[字＋注音] 連續讀對 4 次，注音就收起來；點了看注音或讀錯，再放回來 */
const ZN=4,knows=k=>(S.z[k]||0)>=ZN;let peek=new Set(),peekAll=0,grad=[];
const keysOf=t=>{const z=window.ZY[t]||[];return[...t].map((c,i)=>z[i]?c+z[i]:"").filter(Boolean)};
function learn(ts,ok,bad){for(const k of new Set(ts.flatMap(keysOf))){if(peekAll||peek.has(k)){if(knows(k)||S.z[k]>1)S.z[k]=1;continue}if(ok){const was=S.z[k]||0;S.z[k]=Math.min(ZN+2,was+1);if(was<ZN&&S.z[k]>=ZN&&!grad.includes(k[0]))grad.push(k[0])}}if(bad)for(const k of keysOf(bad))S.z[k]=0;save()}
const zyb=()=>`<button class="zyb">${T(U.helpz)}</button>`;
const T=(s,o={})=>{const z=window.ZY[s];if(!z)MISS.add(s);let h="",n=0;const cs=[...s],k0=o.key?s.indexOf(o.key):-1;
  const parts=[];let cur=[];cs.forEach((c,i)=>{cur.push([c,z?z[i]:"",i]);if("，。！？：」…".includes(c)&&!"，。！？：」…".includes(cs[i+1]||"x")){parts.push(cur);cur=[]}});if(cur.length)parts.push(cur);
  for(const p of parts){let q="";for(let j=0;j<p.length;j++){const one=([c,b,i])=>b?`<span data-k="${c+b}" class="c${S.set.zy==="auto"&&knows(c+b)?" h":""}${o.hide&&o.hide.includes(c)?" h hid":""}${k0>=0&&i>=k0&&i<k0+o.key.length?" key":""}" style="animation-delay:${o.d?(i*o.d).toFixed(3):0}s"><b>${c}</b>${zyOf(b)}</span>`:`<span class="c p" style="animation-delay:${o.d?(i*o.d).toFixed(3):0}s"><b>${c}</b></span>`;
      if(p[j+1]&&!p[j+1][1]){let t=one(p[j]);while(p[j+1]&&!p[j+1][1])t+=one(p[++j]);q+=`<span class="w">${t}</span>`}else q+=one(p[j])}
    h+=p.length<=(o.br||9)?`<span class="w">${q}</span>`:`<span>${q}</span>`}
  return h};
const tapMode=()=>document.body.classList.toggle("tap",S.set.zy==="tap");
document.addEventListener("click",e=>{const zb=e.target.closest(".zyb");if(zb){document.body.classList.add("reveal");peekAll=1;AU.sfx("tick");if(document.querySelector("#fight.on")){fitB($("opt"));fitB($("mk"));if(!$("call").hidden)fit()}if(document.querySelector("#dia.on"))fitD();return}const c=e.target.closest(".c");if(c&&!c.classList.contains("p")&&!e.target.closest("button")){c.classList.toggle("show");peek.add(c.dataset.k);AU.sfx("tick");if(document.querySelector("#fight.on")&&!$("call").hidden)fit()}});
const unpeek=()=>{peek=new Set();peekAll=0;document.body.classList.remove("reveal")};
const show=id=>{unpeek();document.querySelectorAll(".scr").forEach(s=>s.classList.toggle("on",s.id===id))};
const once=el=>new Promise(r=>el.addEventListener("click",()=>r(),{once:true}));
let tok=0; // 換畫面時讓舊流程停下來

/* ---------- 首頁 ---------- */
let demo=0;
async function homeDemo(){const my=++demo;const a=FX.Top("water","heavy","nail",-.5,.2),b=FX.Top("fire","spike","wide",.5,-.1);FX.clear();FX.tops=[a,b];a.tr=b.tr=1;FX.S.lines=0;while(my===demo){const s=Math.random()*.6-.3;await Promise.all([FX.tw(a,{x:-.75,y:.35+s*.3},.5,"io"),FX.tw(b,{x:.75,y:-.2+s*.3},.5,"io")]);if(my!==demo)return;await Promise.all([FX.tw(a,{x:-.13,y:.12},.2,"in"),FX.tw(b,{x:.13,y:.05},.2,"in")]);if(my!==demo)return;const[x,y]=FX.pr(0,.1,.1);FX.hit(x,y,.7,"#ffd23c");AU.sfx(pick(["hit1","hit2"]),.35);await wait(.9)}}
function home(){tok++;AU.think(0);AU.spin(0);FX.setVenue("ice");show("home");AU.music("home");homeDemo();badge()}
const labels=()=>{$("bGo").innerHTML=T(U.start);$("bBook").innerHTML=T(U.book);$("bCards").innerHTML=T(U.cards);$("bDia").innerHTML=T(U.diary)+(C.diary.some(d=>pageOpen(d)&&!S.dy[d.foe])||(allPages()&&!S.nm)?"<em class=\"dot\"></em>":"")};
const pageOpen=d=>S.cards.includes(C.foes.find(f=>f.id===d.foe).beast),allPages=()=>C.diary.every(d=>S.dy[d.foe]);
async function boot(){const r=AU.init();if(!boot.ok){$("load").hidden=false;const b=$("load").querySelector("b");let p=10;b.style.width=p+"%";const t=setInterval(()=>b.style.width=(p=Math.min(92,p+9))+"%",250);await Promise.race([r,new Promise(z=>setTimeout(z,15000))]);clearInterval(t);boot.ok=1;$("load").hidden=true;AU.setVo(S.set.vo);AU.setMu(S.set.mu)}}
$("bGo").onclick=async()=>{await boot();AU.sfx("slamB");if(W.list.length>1&&!asked)return who(1);asked=1;S.story?map():story()};
$("bBook").onclick=async()=>{await boot();AU.sfx("tick");book()};$("bCards").onclick=async()=>{await boot();AU.sfx("tick");cards()};$("bDia").onclick=async()=>{await boot();AU.sfx("page");diary()};$("bSet").onclick=async()=>{await boot();AU.sfx("tick");settings()};
document.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>{AU.sfx("tick");home()});

/* ---------- 換人 ---------- */
const avPic=(id,m="happy")=>["ox","fox","bear","owl"].includes(id)?ART.chara(id,m):ART.beast(id),avName=id=>id==="ox"?"小牛":C.foes.find(f=>f.id===id)?.name||C.beasts[id][0];
const esc=t=>t.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),nameOf=p=>p.name?(window.ZY[p.name]?T(p.name):esc(p.name)):T(avName(p.av));
function badge(){labels();const p=me1();$("bWho").style.setProperty("--ac",FC[p.av]);$("bWho").innerHTML=`<span class="a">${avPic(p.av)}</span><span>${nameOf(p)}</span>`;$("bWho").setAttribute("aria-label","換人，現在是"+(p.name||avName(p.av)))}
function use(id){save();W.cur=id;saveW();S=fill(LS.get("tuoluo.s."+id));asked=1;apply();AU.setVo(S.set.vo);AU.setMu(S.set.mu)}
function who(go){demo++;tok++;show("who");$("whN").hidden=true;$("whT").innerHTML=T(U.who);$("whE").hidden=false;let ed=0;$("whE").innerHTML=T(U.edit);
  const draw=()=>{$("whE").innerHTML=T(ed?U.ok:U.edit);$("whL").innerHTML=W.list.map(p=>{const s=p.id===W.cur?S:fill(LS.get("tuoluo.s."+p.id));return`<div><button class="pl1${p.id===W.cur?" me":""}" data-p="${p.id}" style="--ac:${FC[p.av]}"><span class="im">${avPic(p.av)}</span><span class="nm">${nameOf(p)}</span><span class="st"><span>${cup}</span><b>${C.foes.filter(f=>s.cards.includes(f.beast)).length} / ${C.foes.length}</b></span></button>${ed&&W.list.length>1?`<button class="bt r del" data-d="${p.id}">${T(U.del)}</button>`:""}</div>`}).join("")+(W.list.length<MAXP&&!ed?`<button class="pl1 add" id="whA"><i>＋</i><span>${T(U.newp)}</span></button>`:"");
    $("whL").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{if(ed)return;AU.sfx("good");use(b.dataset.p);go?(S.story?map():story()):home()});
    $("whL").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{if(!b.sure){b.sure=1;b.innerHTML=T(U.del2);AU.sfx("tick");return}const id=b.dataset.d,was=id===W.cur;W.list=W.list.filter(x=>x.id!==id);if(was){W.cur=W.list[0].id;S=fill(LS.get("tuoluo.s."+W.cur));apply();AU.setVo(S.set.vo);AU.setMu(S.set.mu)}saveW();LS.del("tuoluo.s."+id);AU.sfx("pop");draw()});
    if($("whA"))$("whA").onclick=()=>{AU.sfx("tick");add()}};
  const add=()=>{$("whE").hidden=true;$("whT").innerHTML=T(U.pickav);const free=AVS.filter(a=>!W.list.some(p=>p.av===a));$("whN").hidden=false;$("whN").innerHTML=`<label for="whI">${T(U.nm)}</label><input id="whI" maxlength="8" autocomplete="off">`;
    $("whL").innerHTML=free.map(a=>`<button class="pl1" data-a="${a}" style="--ac:${FC[a]}"><span class="im">${avPic(a)}</span><span class="nm">${T(avName(a))}</span></button>`).join("");
    $("whL").querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const id="p"+Date.now().toString(36);W.list.push({id,av:b.dataset.a,name:$("whI").value.trim()});LS.set("tuoluo.s."+id,fresh());AU.sfx("orch",.7);use(id);story()})};
  $("whE").onclick=()=>{ed=1-ed;AU.sfx("tick");draw()};draw()}
$("bWho").onclick=async()=>{await boot();AU.sfx("tick");who()};

/* ---------- 故事 ---------- */
const topPic=(t,w=440)=>{const c=document.createElement("canvas");c.width=w;c.height=w;c.style.cssText="width:100%;height:100%";FX.drawTop(c.getContext("2d"),w/2,w*.72,w*.36,{...FX.Top(...t,0,0),ang:.4});return c};
async function story(){demo++;const my=++tok;AU.music("home");FX.tops=[];show("story");const P=$("stP");$("stN").innerHTML=T(U.next);
  const pics={find:()=>{P.innerHTML=`<div>${ART.chara("ox","happy")}</div><div></div>`;P.lastChild.append(topPic(["water","heavy","nail"]))},shake:()=>{P.innerHTML="<div style='animation:sk .25s infinite'></div>";P.firstChild.append(topPic(["water","heavy","nail"]));AU.sfx("dig",.8)},beast:()=>{P.innerHTML=`<div>${ART.beast("water")}</div>`;AU.sfx("r_dragon",.7)},go:()=>{P.innerHTML=`<div>${ART.chara("ox","shout")}</div><div>${ART.beast("water")}</div>`;AU.sfx("orch",.7)}};
  for(const[s,p]of C.story){pics[p]();$("stT").innerHTML=T(s);await once($("stN"));if(my!==tok)return;AU.sfx("tick")}S.story=1;save();map()}

/* ---------- 選對手 ---------- */
const FC={fox:"#ff9b3d",bear:"#7bbf55",owl:"#7f85e8",water:"#5bb6ff",fire:"#ff6a4a",wind:"#58d3c6",firefox:"#ff9b3d",woodbear:"#7bbf55",nightowl:"#7f85e8",ox:"#3f8cff",monkey:"#c98a5a",robot:"#9fb0c8",chame:"#5fd09a",parrot:"#ff6a5a",shadowape:"#8d7be0",ironbeast:"#9fb0c8",rainbowliz:"#ff9ac4",thunderbird:"#ffd24a",star:"#6a5fe0"},VN={fox:"ice",bear:"sand",owl:"night",monkey:"forest",robot:"factory",chame:"garden",parrot:"sky"},FP={fox:["spike","nail"],bear:["heavy","wide"],owl:["light","spring"],monkey:["light","spring"],robot:["heavy","nail"],chame:["spike","wide"],parrot:["light","spring"]};
const cup='<svg viewBox="0 0 60 60"><path d="M16 8H44V24Q44 38 30 39Q16 38 16 24Z" fill="#ffd21f" stroke="#1b1430" stroke-width="5"/><path d="M16 14H7Q7 27 18 28M44 14H53Q53 27 42 28M30 39V48M18 52H42" fill="none" stroke="#1b1430" stroke-width="5" stroke-linecap="round"/></svg>';
function map(){demo++;tok++;show("map");AU.music("home");$("mpT").innerHTML=T(U.pick);$("mapL").scrollTop=0;$("mapL").innerHTML=C.foes.map((f,i)=>`<button class="foe${i<S.un?"":" lk"}" data-i="${i}" style="--c1:${FC[f.id]}"><span class="im">${ART.chara(f.id,i<S.un?"calm":"calm")}</span><span class="nm">${T(f.name)}</span><span class="pl">${T(i<S.un?f.place:U.locked)}</span>${S.cards.includes(f.beast)?`<span class="cup">${cup}</span>`:""}</button>`).join("");
  $("mapL").querySelectorAll("button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i>=S.un){AU.sfx("bad",.4);return}AU.sfx("slamB");letter(i)});const nx=$("mapL").children[Math.min(S.un,C.foes.length)-1];nx&&nx.scrollIntoView({block:"nearest"})}
let fi=0,foe=null;
async function letter(i){const my=++tok;fi=i;foe=C.foes[i];FX.clear();FX.tops=[];FX.setVenue(VN[foe.id]);show("let");AU.sfx("g_"+foe.id);$("ltW").innerHTML=ART.chara(foe.id,"shout");$("ltN").innerHTML=T(U.next);
  $("ltT").innerHTML=`<small>${T(U.letter)}</small>`+T(foe.letter,{br:14});await once($("ltN"));if(my!==tok)return;AU.sfx("tick");
  if(!S.rule){$("ltW").innerHTML=ART.chara("ox","happy");$("ltT").innerHTML=T(C.rule,{br:14});await once($("ltN"));if(my!==tok)return;S.rule=1;save();AU.sfx("tick")}
  build()}

/* ---------- 組陀螺 ---------- */
let my3={};
function build(){const my=++tok;show("build");my3={};$("bdI").innerHTML=foe.info.map(x=>`<span>${T(x[0],{br:17})}</span>`).join("")+zyb();$("bdN").innerHTML=T(U.ready);$("bdN").style.visibility="hidden";
  const draw=()=>{const c=$("bdC").getContext("2d");c.clearRect(0,0,440,400);FX.drawTop(c,220,300,150,{...FX.Top(my3.cap||"water",my3.ring||"round",my3.base||"nail",0,0),ang:performance.now()/260,el:my3.cap||"none0"});if(my===tok)requestAnimationFrame(draw)};FX.EL.none0=["#aab2c6","#dfe5f0","#6d7690"];draw();
  $("bdR").innerHTML=["cap","ring","base"].map(k=>`<div class="slot">${shuf(k==="cap"&&S.cards.includes("star")?[...C.parts.cap.list,C.starCap]:C.parts[k].list).map(([id,n,d])=>`<button class="pt" data-k="${k}" data-id="${id}"><span class="n">${T(n)}</span><span>${T(d,{br:12})}</span></button>`).join("")}</div>`).join("");
  $("bdR").querySelectorAll("button").forEach(b=>b.onclick=()=>{my3[b.dataset.k]=b.dataset.id;b.parentNode.querySelectorAll(".pt").forEach(x=>x.classList.toggle("on",x===b));AU.sfx("hit1",.6,1.2);if(my3.cap&&my3.ring&&my3.base){$("bdN").style.visibility="";AU.sfx("pick")}});
  $("bdN").onclick=()=>{if(my!==tok)return;AU.sfx("slamB");rip()}}

/* ---------- 拉繩發射 ---------- */
async function rip(){const my=++tok;show("rip");AU.music("");FX.clear();FX.S.base=.3;const m=FX.Top(my3.cap,my3.ring,my3.base,0,.5),f=FX.Top(foe.id,...FP[foe.id],0,-.42);m.hide=f.hide=1;FX.tops=[f,m];$("rpT").innerHTML=T(U.pull);$("rpS").style.visibility=$("rpT").style.visibility="hidden";
  for(const k of["three","two","one"]){$("rpC").textContent=U[k];AU.sfx("slam",1,k==="one"?1.2:1);FX.shake(8);await wait(.6);if(my!==tok)return}$("rpC").textContent="";$("rpS").style.visibility=$("rpT").style.visibility="";
  const H=$("rpH"),B=$("rpS"),F=$("rpF"),max=()=>B.clientHeight-H.offsetHeight;H.style.top="0px";F.style.height="0";
  const p=await new Promise(r=>{let y0=null,p=0,lp=0;const set=v=>{p=Math.max(0,Math.min(1,v));H.style.top=p*max()+"px";F.style.height=p*max()+20+"px";if(Math.abs(p-lp)>.07){AU.sfx("tick",.7,.8+p*.8);lp=p}};
    H.onpointerdown=e=>{y0=e.clientY-p*max();try{H.setPointerCapture(e.pointerId)}catch(_){ }};H.onpointermove=e=>{if(y0!==null)set((e.clientY-y0)/max())};
    const end=()=>{if(y0===null)return;y0=null;if(p>.45)r(p);else set(0)};H.onpointerup=end;H.onpointercancel=end;H.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")r(.9)}});
  if(my!==tok)return;AU.sfx("rip");$("rpC").textContent=U.fire;$("rpS").style.visibility=$("rpT").style.visibility="hidden";AU.voice("x_go");await wait(.35);$("rpC").textContent="";fight(m,f,p,my)}

/* ---------- 對戰 ---------- */
let hm=100,hf=100,orb=0;
const bars=()=>{$("hM").querySelector(".bx i").style.width=Math.max(0,hm)+"%";$("hF").querySelector(".bx i").style.width=Math.max(0,hf)+"%";[...$("orb").children].forEach((b,i)=>b.classList.toggle("on",i<orb))};
const face=(w,id,m)=>{$(w).querySelector(".fc").innerHTML=ART.chara(id,m)};
const mood=(a,b,t=1400)=>{face("hM","ox",a);face("hF",foe.id,b);clearTimeout(mood.t);mood.t=setTimeout(()=>{if(foe){face("hM","ox","calm");face("hF",foe.id,"calm")}},t)};
const BI={};
function bubble(s,o={}){ // 喊招大字
  const c=$("call");c.hidden=false;c.className=o.mine?"mine":"";c.style.setProperty("--cc",o.mine?"#19bdf5":FC[foe.id]);
  c.innerHTML=`<div class="pf">${ART.chara(o.mine?"ox":foe.id,o.mood||"shout")}</div><div class="bub${s.length>11||o.zo?" lg":""}${o.zo?" zo":""}${o.still?" still":""}">${o.head?`<span class="hd">${T(o.head)}</span>`:""}${T(s,{d:o.still?0:.085,key:o.key,hide:o.hide,br:o.zo?6:9})}</div>`;fit();return c.querySelector(".bub")}
// 字太長就縮小：不碰到頭像，也不蓋到下面的按鈕
// 提示列永遠貼在選項上方；太寬就把字縮小
const tipFit=()=>{const t=$("tip"),o=$("opt");if(t.hidden||o.hidden)return 0;t.style.bottom=innerHeight-o.getBoundingClientRect().top+10+"px";t.style.fontSize="";let f=parseFloat(getComputedStyle(t).fontSize);while(t.offsetWidth>innerWidth-12&&f>12)t.style.fontSize=--f+"px";return t.offsetHeight?t.getBoundingClientRect().top:0};
const fit=()=>{const tt=tipFit(),b=$("call").querySelector(".bub");if(!b)return;b.style.fontSize="";const lo=[$("mk"),$("opt")].find(e=>!e.hidden),mx=(innerHeight>480&&tt||(lo?lo.getBoundingClientRect().top:innerHeight*.62))-16;let f=parseFloat(getComputedStyle(b).fontSize);
  for(let i=0;i<14;i++){const r=b.getBoundingClientRect(),st=getComputedStyle(b),R=r.right-parseFloat(st.paddingRight)+4,L=r.left+parseFloat(st.paddingLeft)-4;const over=[...b.querySelectorAll(".c")].some(c=>c.offsetLeft+c.offsetWidth>b.clientWidth-parseFloat(st.paddingRight)+8||c.offsetLeft<parseFloat(st.paddingLeft)-8);if(!over&&b.offsetTop+$("call").offsetTop+b.offsetHeight+12<=mx)break;f*=.93;b.style.fontSize=f+"px"}};
const fitB=box=>{const bs=[...box.querySelectorAll(".bt:not(.go)")];if(!bs.length)return;bs.forEach(b=>b.style.fontSize="");let f=parseFloat(getComputedStyle(bs[0]).fontSize);const wide=b=>{let w=-1e9;const l=b.getBoundingClientRect();for(const c of b.querySelectorAll(".w,.c")){const r=c.getBoundingClientRect();w=Math.max(w,r.right-l.right,l.left-r.left)}return w>-12};for(let i=0;i<12&&bs.some(wide);i++){f*=.93;bs.forEach(b=>b.style.fontSize=f+"px")}};
addEventListener("resize",()=>{if(!$("call").hidden){fitB($("opt"));fitB($("mk"));fit()}});
const drums=async(n)=>{for(let i=0;i<n;i++){AU.sfx("slam",.75,.94+i%3*.05);FX.shake(4);await wait(.085)}AU.sfx("slamB",.7);FX.shake(12)};
async function speak(b,key,n){const d=AU.voice(key)||.7;const cs=[...b.querySelectorAll(".c:not(.p)")];for(const c of cs){c.classList.add("lit");await wait(d/cs.length*.96)}await wait(.12);cs.forEach(c=>c.classList.remove("lit"))}
const choose=(els)=>new Promise(r=>els.forEach((b,i)=>b.onclick=()=>{els.forEach(x=>x.onclick=null);r(i)}));
const dark=async(v,d=.25)=>{FX.S.calm=v>.3;await FX.tw(FX.S,{dim:v},d)};

function nextCall(used,no){ // 先出沒看過的，再出上次讀錯的；不連續出現「趁機撞他」類
  const soft=/dizzy|sleep|itch|hungry|tiny|shell|hole|rope|door|weak|sunny|hot|sore|buttons|battery|teeth|bag|seed/,ls=used[used.length-1];const p=foe.calls.filter(q=>!used.includes(q)&&!(ls&&soft.test(ls[3])&&soft.test(q[3]))&&!(ls&&ls[3]===q[3]));
  if(no===0&&!S.seen[foe.calls[0][0]])return foe.calls[0];const sc=q=>{const s=S.seen[q[0]];return(s?(s.bad&&!s.last?1.5:.2+1/(s.n+2)):1.2)+Math.random()*.9};return p.sort((a,b)=>sc(b)-sc(a))[0]||pick(foe.calls)}
async function fight(m,f,p,my){
  hm=100;hf=100;orb=0;for(const k of["water","fire","wind","star"])BI[k]=BI[k]||ART.img(ART.beast(k));
  BT.setup(m,f,{me:d=>{hm-=d;bars();mood("hurt","happy")},fo:d=>{hf-=d;bars();mood("shout","hurt")},beast:k=>BI[k]});
  FX.S.base=foe.id==="owl"?.1:.3;show("fight");$("hM").style.setProperty("--c",FX.EL[my3.cap][0]);$("hF").style.setProperty("--c",FX.EL[foe.id][0]);face("hM","ox","shout");face("hF",foe.id,"shout");bars();for(const k of["call","tip","opt","mk"])$(k).hidden=true;
  grad=[];AU.spin(1);AU.music(fi>2?"battle2":"battle",foe.id==="owl"?1.05:1);await BT.enter(p);if(my!==tok)return;
  // 零件選得對不對
  for(const[k,i]of[["base",0],["ring",1],["cap",2]]){const ok=foe.info[i][1]===my3[k]||my3[k]==="star";if(ok){AU.sfx("good",.8);const[x,y]=FX.pr(0,.5);FX.shock(x,y,"#ffe45c",.6);m.aura=1}else{AU.sfx("bad",.8);m.wob=.6;hm-=8;bars()}const b=bubble(ok?(my3[k]!=="star"&&foe.good?foe.good[i]:C.good[my3[k]]):C.oops[k],{mine:1,still:1,mood:ok?"happy":"hurt"});$("call").onclick=null;$("tip").hidden=false;$("tip").innerHTML="";$("tip").hidden=true;$("opt").hidden=false;$("opt").innerHTML=`<span></span><button class="bt">${T(U.next)}</button>`;await once($("opt").querySelector("button"));if(my!==tok)return;AU.sfx("tick");m.wob=0;m.aura=0}
  $("opt").hidden=$("call").hidden=true;
  const used=[];let n=0,right=0;
  while(my===tok){
    const q=nextCall(used,n);used.push(q);if(used.length>=foe.calls.length)used.splice(0,8);const zo=(foe.id==="owl"||foe.id==="monkey"?n%3===1:foe.id!=="chame"&&foe.id!=="parrot"&&n===3)&&q[1].length<=13;
    const ok=await round(q,zo,my);if(my!==tok)return;n++;if(ok)right++;
    if(hf<=0||hm<=0)break;
    if(orb>=3){await ultTurn(my);if(my!==tok)return;orb=0;bars();if(hf<=0)break}
    if(n%2===0){await myTurn(my);if(my!==tok)return;if(hf<=0)break}
  }
  const win=hf<=0;AU.spin(0);AU.music("");await BT.ko(win);if(my!==tok)return;end(win,right,my)}

async function round(q,zo,my){
  const[id,s,key,atk,ops,hide]=q;unpeek();AU.think(1);dark(.5);AU.sfx("g_"+foe.id);AU.sfx("wh2",.6);BT.fo.aura=1;FX.S.lines=.35;await wait(.3);if(my!==tok)return;
  let b=bubble(s,{zo,hide});await drums([...s].length);FX.S.lines=0;if(my!==tok)return;
  $("tip").hidden=false;$("tip").innerHTML=`<span>${T(hide?U.hid:U.think)}</span>${hide||document.querySelector("#call .h")||S.set.zy==="tap"?zyb():""}`;
  const o=shuf(ops.map((x,i)=>({t:x[0],a:x[1],ok:i===0})));$("opt").hidden=false;$("opt").innerHTML=o.map(x=>`<button class="bt w1">${T(x.t,{br:7,hide})}</button>`).join("");if(!$("tip").querySelector(".zyb")&&$("opt").querySelector(".h"))$("tip").insertAdjacentHTML("beforeend",zyb());fitB($("opt"));fit();const bs=[...$("opt").children];
  const i=await choose(bs);if(my!==tok)return;const c=o[i];AU.sfx("slamB",.8);AU.think(0);$("tip").hidden=true;bs.forEach((x,j)=>x.classList.add(j===i?"sel":"gone"));
  const r=S.seen[id]=S.seen[id]||{n:0,ok:0,bad:0};r.n++;r.last=c.ok;c.ok?r.ok++:r.bad++;learn(zo?[c.t]:[s,c.t],c.ok,c.ok?"":key);
  if(zo)b=bubble(s,{still:1});AU.sfx("charge",.35);await speak(b,"q_"+id);if(my!==tok)return;                                             // 現在才喊出聲音
  $("opt").hidden=true;b=bubble(c.t,{mine:1,still:1});AU.sfx("wh1",.7);await speak(b,"a_"+c.t);if(my!==tok)return;$("call").hidden=true;await dark(0,.12);
  await BT.ATK[atk](c.ok,c.a);if(my!==tok)return;
  if(c.ok){orb++;bars();AU.sfx("good",.8);const[x,y]=FX.pr(0,.5);for(let k=0;k<16;k++)FX.sparks(x,y-40,3,"#ffe45c",.7);await BT.home(.3)}
  else if(hm>0){await BT.home(.3);dark(.45);bubble(s,{head:U.said,key,still:1,mood:"happy"});$("opt").hidden=false;$("opt").innerHTML=`<span></span><button class="bt">${T(U.next)}</button>`;await once($("opt").querySelector("button"));if(my!==tok)return;AU.sfx("tick");$("opt").hidden=$("call").hidden=true;await dark(0,.15)}
  await wait(.15);return c.ok}

async function myTurn(my){ // 換我喊招：讀線索，拼一句話
  unpeek();const side=pick(["L","R","U"]),hint=pick(C.hints[side]),M=C.mine;AU.think(1);dark(.5);AU.sfx("orch",.5);const b=bubble(U.myturn,{mine:1});await wait(.75);if(my!==tok)return;
  const st={};const mk=$("mk");mk.id="mk";const line=()=>bubble(C.mineLead,{mine:1,still:1}).innerHTML=T(C.mineLead)+["a","b","c"].map((k,i)=>st[k]?`<span class="w">${T(M[k].find(x=>x[0]===st[k])[1])}<span class="c p"><b>${i<2?"，":"！"}</b></span></span>`:`<span class="c p" style="opacity:.3"><b>？</b></span>`).join("");
  $("call").hidden=false;line();mk.hidden=false;mk.innerHTML=`<div class="hint">${T(hint,{br:14})}${zyb()}</div><div class="cols">${["a","b","c"].map(k=>`<div>${shuf(M[k]).map(([id,t])=>`<button class="bt w1" data-k="${k}" data-id="${id}">${T(t)}</button>`).join("")}</div>`).join("")}</div><button class="bt r go" disabled>${T(U.shout)}</button>`;const go=mk.querySelector(".go");fitB(mk);fit();
  mk.querySelectorAll("[data-k]").forEach(x=>x.onclick=()=>{st[x.dataset.k]=x.dataset.id;x.parentNode.querySelectorAll("button").forEach(z=>z.classList.toggle("on",z===x));AU.sfx("slam",.7,1.1);line();fit();if(st.a&&st.b&&st.c)go.disabled=false});
  await once(go);if(my!==tok)return;mk.hidden=true;AU.think(0);AU.sfx("slamB");
  const bb=$("call").querySelector(".bub");const cs=[...bb.querySelectorAll(".c:not(.p)")];let at=0;for(const[k,n]of[["a",C.mineLead.length+M.a.find(x=>x[0]===st.a)[1].length],["b",M.b.find(x=>x[0]===st.b)[1].length],["c",M.c.find(x=>x[0]===st.c)[1].length]]){const d=AU.voice("m_"+st[k])||.5;for(let i=0;i<n;i++){cs[at++]?.classList.add("lit");await wait(d/n*.94)}}
  await wait(.1);if(my!==tok)return;$("call").hidden=true;await dark(0,.12);const good=st.a===side;await BT.perform(st.a,st.b,st.c,good);if(my!==tok)return;if(good)AU.sfx("cheer2",.6);await BT.home(.35)}

async function ultTurn(my){ // 大絕招：照順序排成一句
  unpeek();const el=my3.cap,ui=Math.floor(Math.random()*C.ult[el].length),u=C.ult[el][ui];AU.think(1);dark(.55);AU.sfx("orch");FX.flash(.3,FX.EL[el][1]);BT.me.aura=1;bubble(U.order,{mine:1});await drums(7);if(my!==tok)return;await wait(.5);
  let k=0;const line=()=>bubble(U.order,{mine:1,still:1}).innerHTML=u.map((t,i)=>i<k?`<span class="w">${T(t)}<span class="c p"><b>${i<2?"，":"！"}</b></span></span>`:`<span class="c p" style="opacity:.3"><b>？</b></span>`).join("");line();
  const mk=$("mk");mk.hidden=false;mk.innerHTML=`<div class="hint">${T(U.order)}</div><div class="cols">${shuf(u.map((t,i)=>[t,i])).map(([t,i])=>`<div><button class="bt" data-i="${i}">${T(t,{br:7})}</button></div>`).join("")}</div>`;fitB(mk);fit();
  await new Promise(r=>mk.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(+b.dataset.i===k){k++;b.classList.add("dn");b.onclick=null;AU.sfx("zap",.6,1+k*.12);const[x,y]=FX.pr(0,.5);FX.bolt(x+FX.rnd(-200,200),-20,x,y-40,FX.EL[el][1],8,.4);FX.shake(12);line();fit();if(k===3)r()}else{AU.sfx("bad",.5);b.animate([{transform:"translateX(-10px)"},{transform:"translateX(10px)"},{transform:"none"}],{duration:120,iterations:2})}}));
  if(my!==tok)return;mk.hidden=true;AU.think(0);await wait(.2);await speak($("call").querySelector(".bub"),"u_"+el+ui);if(my!==tok)return;$("call").hidden=true;await dark(0,.1);await BT.ult(el);if(my!==tok)return;await BT.home(.35)}

/* ---------- 結果 ---------- */
const bcard=id=>`<div class="bc" style="--c1:${FC[id]}"><div class="im">${ART.beast(id)}</div><div class="tx"><span class="n">${T(C.beasts[id][0])}</span>${T(C.beasts[id][1],{br:7})}</div></div>`;
async function end(win,right,my){show("end");const nw=win&&!S.cards.includes(foe.beast);AU.sfx(win?"win":"lose");if(win){AU.voice("x_win");S.un=Math.max(S.un,Math.min(C.foes.length,fi+2));if(nw)S.cards.push(foe.beast);save()}
  $("enT").innerHTML=T(win?U.win:U.lose);$("enC").innerHTML=`<div class="por">${ART.chara(foe.id,"happy")}</div><div>${T(win?foe.win:foe.lose,{br:14})}</div>`;const B=$("enB");
  if(nw){B.innerHTML=`<button class="bt">${T(U.next)}</button>`;await once(B.firstChild);if(my!==tok)return;AU.sfx("orch");AU.sfx("r_foe",.7);$("enT").innerHTML="";$("enC").innerHTML=`<div class="por">${ART.beast(foe.beast)}</div><div><div>${T(U.got)}</div><div style="color:#b32000;font-size:1.2em">${T(C.beasts[foe.beast][0])}</div>${T(C.beasts[foe.beast][1],{br:14})}</div>`}
  if(win&&grad.length){B.innerHTML=`<button class="bt">${T(U.next)}</button>`;await once(B.firstChild);if(my!==tok)return;AU.sfx("star",.8);$("enT").innerHTML="";$("enC").innerHTML=`<div class="grad"><div>${T(U.learned)}</div><p>${grad.slice(0,18).map(c=>`<b>${c}</b>`).join("")}</p></div>`;grad=[]}
  const dg=C.diary.find(d=>d.foe===foe.id);if(win&&dg&&!S.dy[foe.id]){B.innerHTML=`<button class="bt">${T(U.next)}</button>`;await once(B.firstChild);if(my!==tok)return;return page(dg,1)}
  AU.music("home");B.innerHTML=`<button class="bt r">${T(U.again)}</button><button class="bt">${T(U.pick)}</button>`;B.firstChild.onclick=()=>{AU.sfx("slamB");build()};B.lastChild.onclick=()=>{AU.sfx("tick");map()}}

/* ---------- 小獸日記 ---------- */
const spk='<svg viewBox="0 0 40 40"><path d="M4 15H12L23 6V34L12 25H4Z" fill="#1b1430"/><path d="M28 13Q33 20 28 27M33 8Q41 20 33 32" fill="none" stroke="#1b1430" stroke-width="4" stroke-linecap="round"/></svg>';
function diary(){demo++;tok++;show("diaL");AU.music("diary");$("dlT").innerHTML=T(U.diary);$("dlL").innerHTML=C.diary.map((d,i)=>{const op=pageOpen(d),dn=S.dy[d.foe];return`<button class="pg${op?"":" lk"}${op&&!dn?" nw":""}" data-i="${i}"><span class="f">${ART.chara(d.foe,"calm")}</span><b class="w0">${dn?d.w:"？"}</b></button>`}).join("")+`<button class="pg nm${allPages()?"":" lk"}${allPages()&&!S.nm?" nw":""}" data-n="1"><span class="f">${S.nm?ART.beast("star"):""}</span><b class="w0">${S.nm?C.nameAns.join(""):"？？？"}</b></button>`;
  $("dlL").querySelectorAll("button").forEach(b=>b.onclick=()=>{if(b.dataset.n){if(!allPages()){AU.sfx("bad",.4);$("dlM").innerHTML=T(U.needall);return}AU.sfx("page");return S.nm?ending():naming()}const d=C.diary[+b.dataset.i];if(!pageOpen(d)){AU.sfx("bad",.4);$("dlM").innerHTML=T(U.needall);return}AU.sfx("page");page(d,0)});$("dlM").innerHTML=T(U.name1)}
// 日記紙：字從大往小試，直到整頁和下面的按鈕都放得進螢幕
const fitD=()=>{const B=$("pgB"),Q=$("pgQ");for(let h=Math.min(78,innerHeight*.088);h>=26;h-=2){B.style.setProperty("--lh",h+"px");if(B.offsetHeight+Q.offsetHeight+34<=innerHeight&&[...B.querySelectorAll(".ln")].every(l=>l.scrollWidth<=l.clientWidth+1))break}};
addEventListener("resize",()=>{if(document.querySelector("#dia.on"))fitD()});
async function readAll(ks){for(const[i,k]of ks.entries()){const el=$("pgP").children[i];if(!el||!document.querySelector("#dia.on"))return;await speak(el,k);await wait(.25)}}
async function page(d,fresh1){demo++;const my=++tok;show("dia");AU.music("diary");AU.sfx("page");const di=C.diary.indexOf(d),dn=S.dy[d.foe];$("pgF").innerHTML=ART.chara(d.foe,"happy");$("pgH").innerHTML=T(fresh1?U.page:U.diary)+zyb();$("pgP").innerHTML=d.p.map(t=>`<div class="ln">${T(t,{br:30})}</div>`).join("");
  const done=()=>{$("pgQ").innerHTML=(fresh1||!dn?`<div class="got"><span>${T(U.getw)}</span><b class="w0 big">${d.w}</b></div>`:"")+`<div class="row"><button class="bt w1" id="pgV"><i class="sp">${spk}</i>${T(U.hear)}</button><button class="bt" id="pgN">${T(U.next)}</button></div>`;
    let on=0;$("pgV").onclick=async()=>{if(on)return;on=1;await readAll(d.p.map((_,j)=>`d${di}_${j}`));on=0};$("pgN").onclick=()=>{AU.sfx("tick");allPages()&&!S.nm?naming():fresh1?map():diary()}};
  if(dn){done();return fitD()}
  const o=shuf(d.a.map((t,i)=>[t,i]));$("pgQ").innerHTML=`<div class="qq">${T(d.q,{br:14})}</div><div class="op">${o.map(([t,i])=>`<button class="bt w1" data-i="${i}">${T(t,{br:10})}</button>`).join("")}</div>`;fitB($("pgQ"));fitD();
  $("pgQ").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{if(my!==tok)return;if(+b.dataset.i===0){S.dy[d.foe]=1;learn([...d.p,d.a[0]],true);AU.sfx("good");AU.sfx("star",.7);[...$("pgP").children].forEach(x=>x.classList.remove("mk1"));done()}else{AU.sfx("bad",.5);b.disabled=true;b.classList.add("gone");$("pgP").children[d.k].classList.add("mk1");$("pgQ").querySelector(".qq").innerHTML=T(U.nope,{br:14});setTimeout(()=>{const q=$("pgQ").querySelector(".qq");if(my===tok&&q)q.innerHTML=T(d.q,{br:14})},2600)}})}
function naming(){demo++;const my=++tok;show("dia");AU.music("diary");$("pgF").innerHTML='<div class="mys">？</div>';$("pgH").innerHTML=T(U.name1)+zyb();$("pgP").innerHTML=C.nameHint.map(t=>`<div class="ln">${T(t,{br:30})}</div>`).join("");let sel=[];
  const ws=shuf(C.diary.map(d=>d.w));const draw=()=>{$("pgQ").innerHTML=`<div class="slots">${[0,1,2].map(i=>`<button class="w0 big sl" data-s="${i}">${sel[i]??"＿"}</button>`).join("")}</div><div class="tiles">${ws.map(w=>`<button class="w0 big" data-w="${w}" ${sel.includes(w)?"disabled":""}>${w}</button>`).join("")}</div>`;
    $("pgQ").querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{if(sel[+b.dataset.s]){sel.splice(+b.dataset.s,1);AU.sfx("tick");draw()}});
    $("pgQ").querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{if(sel.length>2)return;sel.push(b.dataset.w);AU.sfx("slam",.8,1+sel.length*.08);draw();if(sel.length===3)setTimeout(()=>{if(my!==tok)return;if(sel.join("")===C.nameAns.join("")){S.nm=1;if(!S.cards.includes("star"))S.cards.push("star");save();AU.sfx("star");AU.sfx("cheer3",.7);ending(1)}else{AU.sfx("bad",.5);$("pgQ").querySelector(".slots").animate([{transform:"translateX(-12px)"},{transform:"translateX(12px)"},{transform:"none"}],{duration:140,iterations:3});setTimeout(()=>{if(my===tok){sel=[];draw()}},650)}},450)})};draw();fitD()}
function ending(nw){demo++;const my=++tok;show("dia");AU.music("diary");$("pgF").innerHTML=ART.beast("star");$("pgH").innerHTML=T(C.beasts.star[0])+zyb();$("pgP").innerHTML=C.ending.map(t=>`<div class="ln">${T(t,{br:30})}</div>`).join("");
  setTimeout(fitD);$("pgQ").innerHTML=(nw?`<div class="got"><span>${T(U.newcap)}</span></div>`:"")+`<div class="row"><button class="bt w1" id="pgV"><i class="sp">${spk}</i>${T(U.hear)}</button><button class="bt r" id="pgN">${T(U.go)}</button></div>`;let on=0;$("pgV").onclick=async()=>{if(on)return;on=1;await readAll(C.ending.map((_,j)=>"e_"+j));on=0};$("pgN").onclick=()=>{AU.sfx("slamB");map()}}

/* ---------- 小獸卡、招式本、設定 ---------- */
function cards(){demo++;tok++;show("cards");$("cdT").innerHTML=T(U.cards);$("cdL").innerHTML=Object.keys(C.beasts).map(k=>S.cards.includes(k)?bcard(k):'<div class="bc no">？</div>').join("")}
function book(){demo++;tok++;show("book");$("bkT").innerHTML=T(U.book);const a=C.foes.flatMap(f=>f.calls.filter(q=>S.seen[q[0]]).map(q=>[f,q]));const ok='<svg viewBox="0 0 40 40"><path d="M6 21L16 31L34 9" fill="none" stroke="#1f9d4d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',no='<svg viewBox="0 0 40 40"><path d="M20 7A13 13 0 1 1 8 15M20 0V14L30 7Z" fill="none" stroke="#e08a00" stroke-width="5" stroke-linejoin="round"/></svg>';
  $("bkL").innerHTML=a.length?a.map(([f,q])=>`<button data-q="${q[0]}"><span class="f">${ART.chara(f.id,"calm")}</span><span>${T(q[1],{br:6})}</span><span class="m">${S.seen[q[0]].last?ok:no}</span></button>`).join(""):`<p>${T(U.empty)}</p>`;$("bkL").querySelectorAll("button").forEach(b=>b.onclick=()=>speak(b,"q_"+b.dataset.q))}
function settings(){demo++;tok++;show("set");$("stH").innerHTML=T(U.set);const R=[["zy","注音",[["auto","慢慢變少"],["all","全部都有"],["tap","點了才有"]]],["vo","喊招的聲音",[[1,"開"],[0,"關"]]],["mu","音樂",[[1,"開"],[0,"關"]]],["fx","特效",[[1,"很多"],[0,"少一點"]]]];
  $("stL").innerHTML=R.map(([k,n,o])=>`<div class="sr"><span>${T(n)}</span><div>${o.map(([v,t])=>`<button class="bt${S.set[k]===v?" on":""}" data-k="${k}" data-v="${v}">${T(t)}</button>`).join("")}</div></div>`).join("")+`<div class="sr"><span>${T("清除進度")}</span><div><button class="bt" id="clr">${T("全部重來")}</button></div></div>`;
  $("stL").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=k==="zy"?b.dataset.v:+b.dataset.v;S.set[k]=v;save();apply();if(k==="mu")AU.setMu(v);if(k==="vo")AU.setVo(v);settings();AU.sfx("tick")});
  let c=0;$("clr").onclick=()=>{if(!c){c=1;$("clr").innerHTML=T("再按一次就清除");AU.sfx("tick");return}S={...fresh(),set:S.set};save();AU.sfx("pop");home()}}
const apply=()=>{tapMode();FX.setLow(!S.set.fx)};
document.head.insertAdjacentHTML("beforeend","<style>@keyframes sk{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-6px)}}</style>");
FX.init("ice");apply();home();
window.G={get S(){return S},get W(){return W},get hf(){return hf},get hm(){return hm},letter,fight,C};
}
