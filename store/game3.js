"use strict";
// 小牛便利商店 v2：店面、選級、經營（進貨、賣東西、定價、擴店）、家長頁、開機。接在 game2.js 後面
// ---------- 圖示 ----------
const img=(n,c="si")=>`<img class="${c}" src="img/${n}.webp" alt="" draggable="false">`;
const SI={clock:icon("alarm","si"),cal:icon("calendar","si"),cash:img("reg"),len:icon("ruler","si"),phone:icon("phone","si"),frac:icon("cake","si"),think:icon("bulb","si"),stat:icon("barchart","si"),scale:img("o_scale"),cup:cupSVG(600,"#8fd3f5").replace('class="cup"','class="cup si"'),friend:icon("heart","si"),mgr:icon("clip","si"),deco:icon("paint","si"),truck:img("o_truck"),
 shelf:`<svg class="si" viewBox="0 0 100 100"><ellipse cx="50" cy="92" rx="40" ry="5" fill="#0002"/><rect x="50" y="10" width="40" height="40" rx="7" fill="#58b7e8"/><rect x="50" y="10" width="40" height="40" rx="7" fill="url(#shd)"/><circle cx="30" cy="36" r="24" fill="#ff8fb0"/><circle cx="30" cy="36" r="24" fill="url(#shd)"/><path d="M52 90L72 50Q75 45 78 50L98 90z" fill="#ffc83d" stroke="#ffc83d" stroke-width="4" stroke-linejoin="round"/><path d="M10 88H44V62H10z" fill="#6fc05a" stroke="#6fc05a" stroke-width="6" stroke-linejoin="round"/><path d="M12 64H42" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="27" r="6" fill="#fff" opacity=".5"/></svg>`};
const decoPic=k=>img("d_"+k,"dp");
const avail=()=>Object.keys(C.prod).filter(p=>C.prod[p].tier<=S.tier),price=p=>Math.max(1,C.prod[p].p[S.price[p]??1]-(EV==="sale"?2:0)),stockAll=()=>avail().reduce((a,p)=>a+(S.stock[p]||0),0);
const tod=()=>{const h=new Date().getHours();return h<11?"am":h<16?"noon":h<18?"pm":"eve"};
const unlock=()=>{audio();play("home");load("v/common.mp3");load("v/num.mp3")};

// ---------- 店面的畫 ----------
const ROWS=[["candy","cookie","ice","apple"],["milk","bread","juice","rice"],["pudding","sand","ball","teddy"]];
const DPOS={plant:[930,992,190],cat:[690,962,120],gacha:[1395,992,250],cone:[1530,992,260],train:[305,724,84],fish:[1380,334,104],bear:[1528,334,108],juke:[440,992,270]};
function shop(hop=""){const d=new Date(),t=tod(),own=S.own,has=k=>own.includes(k),hp=k=>k===hop?"dc hop":"dc";
 const slot=(p,cx,by)=>{const st=S.stock[p]||0;if(C.prod[p].tier>S.tier)return `<g opacity=".45">${at("lock",cx,by-40,46)}</g>`;const n=Math.min(st,5);
  return `<g>${st?Array.from({length:n},(_,i)=>at(p,cx-36+(i<3?i*25:(i-3)*25+12),by-(i<3?28:64),54)).join(""):`<g opacity=".25">${at(p,cx-14,by-30,56)}</g>`}<rect x="${cx+18}" y="${by-38}" width="42" height="32" rx="16" fill="${st?"#fff":"#e8503a"}" filter="url(#ds1)"/><text x="${cx+39}" y="${by-14}" font-size="24" text-anchor="middle" fill="${st?"#4a342e":"#fff"}">${st}</text></g>`};
 const lights=has("lights")?`<g class="${hp("lights")}"><path d="M0 118Q400 168 800 126T1600 118" fill="none" stroke="#5a4a44" stroke-width="3"/>${Array.from({length:17},(_,i)=>{const x=40+i*95,y=124+Math.sin(i*.8)*12+(i%2?10:14);return `<g class="bulb" style="animation-delay:${i%4*.35}s"><circle cx="${x}" cy="${y+10}" r="22" fill="${["#ffd34d","#ff8fb0","#7fd6c8","#8fb8ff"][i%4]}" opacity=".35"/><ellipse cx="${x}" cy="${y+10}" rx="10" ry="13" fill="${["#ffd34d","#ff8fb0","#7fd6c8","#8fb8ff"][i%4]}"/><ellipse cx="${x-3}" cy="${y+5}" rx="3" ry="4" fill="#fff" opacity=".7"/><rect x="${x-5}" y="${y-6}" width="10" height="7" rx="2" fill="#5a4a44"/></g>`}).join("")}</g>`:"";
 const neon=has("neon")?`<g class="neon">${pic("d_neon",84,104,162,130,hp("neon"))}</g>`:"";
 return `<svg class="shop" viewBox="0 0 1600 992" preserveAspectRatio="xMaxYMid slice"><defs><clipPath id="ctr"><rect x="842" y="646" width="760" height="346"/></clipPath></defs>
 <image href="img/bg.webp" width="1600" height="992" preserveAspectRatio="none"/>
 <g class="hs" data-s="mgr"><rect x="30" y="200" width="270" height="670" fill="transparent"/><rect x="108" y="262" width="114" height="124" rx="18" fill="#fffaf0" filter="url(#ds)"/>${at("clip",165,324,92)}</g>
 <g class="hs" data-s="cal" filter="url(#ds)"><rect x="306" y="200" width="184" height="206" rx="14" fill="#fff"/><path d="M306 214Q306 200 320 200H476Q490 200 490 214V250H306z" fill="#e8503a"/><text x="398" y="240" font-size="34" text-anchor="middle" fill="#fff">${d.getMonth()+1}月</text><text x="398" y="352" font-size="104" text-anchor="middle" fill="#4a342e">${d.getDate()}</text><text x="398" y="392" font-size="28" text-anchor="middle" fill="#e8503a">星期${"日一二三四五六"[d.getDay()]}</text></g>
 <g class="hs" data-s="shelf"><rect x="498" y="184" width="524" height="712" rx="18" fill="#fffaf0" filter="url(#ds)"/><rect x="512" y="198" width="496" height="684" rx="8" fill="#f6e3b4"/><rect x="512" y="198" width="496" height="40" fill="#0001"/>
 ${ROWS.map((r,i)=>{const by=198+152*(i+1)-16;return `<rect x="512" y="${by+16}" width="496" height="9" fill="#0001"/><rect x="506" y="${by}" width="508" height="16" rx="6" fill="#fff"/><rect x="506" y="${by+10}" width="508" height="6" rx="3" fill="#e9dcc0"/>${r.map((p,k)=>slot(p,572+k*124,by)).join("")}`}).join("")}<rect x="512" y="660" width="496" height="222" fill="#fff3da"/><path d="M760 664V880" stroke="#e9dcc0" stroke-width="5"/><circle cx="738" cy="770" r="9" fill="#e2b25a"/><circle cx="782" cy="770" r="9" fill="#e2b25a"/><rect x="512" y="660" width="496" height="10" fill="#0001"/></g>
 ${has("train")?pic("d_train",240,640,130,84,hp("train")):""}${has("juke")?pic("d_juke",330,722,220,270,hp("juke")):""}${has("cat")?pic("d_cat",610,842,160,120,hp("cat")+" purr"):""}
 <g class="hs" data-s="clock" transform="translate(1102 138) scale(.95)" filter="url(#ds)">${clockFace()}${hands(d.getHours()%12*60+d.getMinutes())}</g>
 ${has("fish")||has("bear")?`<g filter="url(#ds1)"><rect x="1300" y="332" width="292" height="16" rx="8" fill="#fffaf0"/><rect x="1300" y="342" width="292" height="6" rx="3" fill="#e9dcc0"/></g>`:""}${has("fish")?pic("d_fish",1318,230,124,104,hp("fish")):""}${has("bear")?pic("d_bear",1470,226,116,108,hp("bear")):""}
 ${pic("c_ox",1040,352,330,440,"oxs")}
 <image href="img/bg.webp" width="1600" height="992" preserveAspectRatio="none" clip-path="url(#ctr)"/>
 <g class="hs" data-s="phone" filter="url(#ds1)">${pic("tel",846,556,150,112)}</g><g class="hs" data-s="cash" filter="url(#ds1)">${pic("reg",1392,492,200,172)}</g>
 ${has("plant")?pic("d_plant",850,802,160,190,hp("plant")):""}${has("gacha")?pic("d_gacha",1300,742,190,250,hp("gacha")):""}${has("cone")?pic("d_cone",1446,740,150,252,hp("cone")):""}
 ${lights}${neon}
 <g filter="url(#ds)"><rect x="560" y="18" width="480" height="96" rx="48" fill="#0d6b70"/><rect x="560" y="12" width="480" height="96" rx="48" fill="#12868c"/><rect x="574" y="20" width="452" height="34" rx="17" fill="#fff" opacity=".18"/><text x="800" y="80" font-size="56" text-anchor="middle" fill="#fff">小牛便利商店</text></g>
 ${t==="eve"?'<rect width="1600" height="992" fill="#1b2a6b" opacity=".2" pointer-events="none"/>':t==="pm"?'<rect width="1600" height="992" fill="#ff9a3d" opacity=".08" pointer-events="none"/>':""}</svg>`}

// ---------- 開場、店面 ----------
function intro(){home();const o=el(`<div id="intro"><svg class="aw" viewBox="0 0 1000 100" preserveAspectRatio="none">${Array.from({length:10},(_,i)=>`<path d="M${i*100} 0h100v70q-50 60-100 0z" fill="${i%2?"#ff8d7e":"#fff"}"/><path d="M${i*100} 0h100v14h-100z" fill="#0001"/>`).join("")}</svg><h1>小牛<br>便利商店</h1><div class="duo"><span class="x">${folk("peng")}</span>${folk("cat")}${folk("ox","m")}${folk("rabbit")}<span class="x">${folk("frog")}</span></div><div class="co"><button class="big pulse" id="go">開始</button></div></div>`);$("#home").append(o);if(innerHeight>innerWidth)$$(".x",o).forEach(x=>x.remove());
 $("#go").onclick=async()=>{unlock();chime();o.remove();if(!S.seen.hi){S.seen.hi=1;save();say("s_hello","s_hello2")}else say("s_back")}}
const lvBadge=s=>`<b class="lb">${LV(s)}</b>`;
const nextPrice=()=>Math.min(...Object.keys(C.price).filter(k=>!S.own.includes(k)).map(k=>C.price[k]),1e9),nextTier=()=>C.tier[S.tier+1]?.cost||1e9;
function home(hop=""){run++;stop();EV="";if(AC)play("home");
 app.innerHTML=`<div id="home"><div class="pic">${shop(hop)}</div><div id="top"><button class="rnd" id="pa" aria-label="家長">${I.par}</button><button class="rnd" id="mu" aria-label="音樂">${S.mus?I.mus:I.mus0}</button><i></i>${purse()}</div><button class="big pulse" id="open">開店</button>
 <div id="dock">${ST.map(s=>`<button class="st" data-s="${s}" aria-label="${NM[s]}">${SI[s]}<span>${NM[s]}</span>${lvBadge(s)}</button>`).join("")}<button class="st" data-s="friend" aria-label="朋友簿">${SI.friend}<span>朋友簿</span><b class="lb">${S.gift.length}</b></button><button class="st ${S.m>=nextTier()?"pulse":""}" data-s="mgr" aria-label="辦公室">${SI.mgr}<span>辦公室</span></button><button class="st ${S.m>=nextPrice()?"pulse":""}" data-s="deco" aria-label="佈置">${SI.deco}<span>佈置</span><b class="lb">${S.own.length}</b></button></div></div>`;
 const sv=$(".shop"),lay=()=>{const op=$("#open");if(!op)return;op.style.left=op.style.top="";if(innerHeight>innerWidth||!sv.isConnected)return;const r=sv.getBoundingClientRect(),hr=$("#home").getBoundingClientRect(),k=Math.max(r.width/1600,r.height/992),ox=r.width-1600*k,oy=(r.height-992*k)/2;op.style.left=Math.max(r.left-hr.left+ox+1135*k,150)+"px";op.style.top=Math.min(r.top-hr.top+oy+812*k,r.bottom-hr.top-46)+"px"};
 lay();onresize=()=>{if($("#home"))lay()};
 $("#home").onclick=e=>{const b=e.target.closest("[data-s]");if(!b||$("#intro"))return;unlock();tick();const s=b.dataset.s;s==="deco"?store():s==="mgr"?office():s==="friend"?pals():level(s)};
 $("#open").onclick=e=>{e.stopPropagation();unlock();chime();day()};$("#pa").onclick=parent;
 $("#mu").onclick=()=>{S.mus=S.mus?0:1;save();unlock();duck(0);$("#mu").innerHTML=S.mus?I.mus:I.mus0}}
function level(s){run++;const n=MAXL(s);app.innerHTML=`<div class="pick" style="background:${HUE[s]}"><div class="bar"><button class="rnd" id="bk" aria-label="回商店">${I.home}</button><h2>${NM[s]}</h2>${purse()}</div><div class="in"><div class="hero">${SI[s]}</div><div class="lvs n${n}">${Array.from({length:n},(_,i)=>i+1).map(l=>`<button class="lv ${l===LV(s)?"now":""}" data-l="${l}" aria-label="第 ${l} 級">${l}${stars(S.st[s+l]||0)}</button>`).join("")}</div></div></div>`;
 $("#bk").onclick=()=>home();$(".lvs").onclick=e=>{const b=e.target.closest(".lv");if(b){tick();practice(s,+b.dataset.l)}};say("s_n_"+s)}
async function practice(s,lv){const me=++run;play("work");pre(s,lv);const l=choose(s,lv,5),t={m:0,g:0,n:0},r=await set(s,lv,l,l.length,0,me,t);if(!r||me!==run)return;
 const st=r.good>=l.length?3:r.good>=l.length-2?2:1;S.st[s+lv]=Math.max(S.st[s+lv]||0,st);save();await finish(t,st,r.up?[s]:[],me,()=>level(s))}
const payH=m=>{const l=greedy(Math.min(m,2990));return `<div class="pay">${l.map((v,i)=>coin(v).replace('style="',`style="animation-delay:${i*.09}s;`)).join("")}</div>`};
const bigStars=st=>stars(st).replace('"sr"','"sr" style="display:flex;gap:10px"').replaceAll("<svg",'<svg width="70"');
async function finish(t,st,up,me,next){app.innerHTML=`<div class="ov" style="background:#12868c">${bigStars(st)}${folk("ox")}<div class="sum">＋${t.m}元</div>${payH(t.m)}${up.length?`<div class="up">${up.map(s=>SI[s]).join("")}<span>升級！</span></div>`:""}<button class="big pulse" id="nx">好了</button></div>`;
 $("#nx").onclick=()=>{if(me===run)next()};fan();confetti();kaching();await say("s_ok4",...(up.length?["s_up"]:[]))}

// ---------- 開店的一天 ----------
// 看時鐘 → 看月曆、進貨 → 兩個輪流的工作 → 開門賣東西（真的庫存、真的價錢）→ 打烊看圖表 → 算今天賺多少
async function trans(me,k,steps,vo,hue){app.innerHTML=`<div class="ov" style="background:${hue}"><div class="trk">${steps.map((x,i)=>`<span class="${i<k?"d":i===k?"c":""}">${x}</span>`).join("")}</div><button class="ic" aria-label="開始">${steps[k]}</button></div>`;
 let go;const p=new Promise(r=>go=r);$(".ic").onclick=()=>go();Promise.all([say(vo),wait(1300)]).then(go);await p;stop();return me===run}
const TASKS=[["shelf","phone"],["len","frac"],["think","shelf"],["phone","len"],["frac","think"]];
const custN=()=>{const ps=avail(),avg=ps.reduce((a,p)=>a+(S.price[p]??1),0)/ps.length;return C.tier[S.tier].cust+(avg<.5?1:0)};
const book=(s,lv,q,ok,T)=>{S.used[q.id]=(S.used[q.id]||0)+1;const p=ok?5:2;S.m+=p;T.m+=p;if(ok)T.g++;T.n++;const u=note(s,lv,q,ok);save();return u};
async function day(){const me=++run;play("work");const T={m:0,g:0,n:0,in:0,out:0,sold:{},lost:0},up=[],pair=TASKS[S.days%TASKS.length];EV=nextEv();const ev=EV&&C.ev[EV],nc=custN()+(EV==="sale"?2:0),tot=8+nc;let at=0;
 const steps=[SI.clock,SI.truck,SI[pair[0]],ev?icon(ev.ic,"si"):SI[pair[1]],SI.cash,SI.stat];
 const go=async(s,n)=>{const lv=LV(s);pre(s,lv);const l=choose(s,lv,n),r=await set(s,lv,l,tot,at,me,T);if(!r)return false;at+=l.length;if(r.up)up.push(s);if(r.good===l.length)S.st[s+lv]=Math.max(S.st[s+lv]||0,1);return true};
 if(!await trans(me,0,steps,"s_day0",HUE.clock)||!await go("clock",1))return;
 if(ev&&!await evCard(me))return;
 if(!await trans(me,1,steps,"s_day1",HUE.cal)||!await go("cal",1)||!await order(me,T))return;
 if(!await trans(me,2,steps,"s_day2",HUE[pair[0]])||!await go(pair[0],2)||!await go(pair[1],ev?1:2))return;
 if(ev){if(!await evJob(me,T,tot,at))return;at++}
 chime();if(!await trans(me,4,steps,"s_day3",HUE.cash)||!await sell(me,T,tot,at,nc,up))return;at+=nc;
 if(!await trans(me,5,steps,"s_day6",HUE.stat)||!await dayStat(me,T,tot,at,up))return;
 if(S.bag.length)S.bag.shift();EV="";S.days++;if(S.dd!==today()){S.dd=today();S.dn=0}S.dn++;S.hist=[...(S.hist||[]),{i:T.in,o:T.out}].slice(-7);save();if(!await story(me,T))return;await summary(me,T,up)}

// 進貨：一箱五個。錢不夠、架子放不下都會說
function order(me,T){return new Promise(res=>{const cap=C.tier[S.tier].cap,ps=avail(),ord={};let free=0;
 if(stockAll()<6&&S.m<20){for(const p of ["candy","milk","bread"])S.stock[p]=(S.stock[p]||0)+5;free=1;save()}
 const cost=()=>ps.reduce((a,p)=>a+(ord[p]||0)*5*C.prod[p].cost,0);
 app.innerHTML=`<div class="pick mg" style="background:${HUE.cal}"><div class="bar"><button class="rnd" id="bk" aria-label="回商店">${I.home}</button><h2>進貨</h2>${purse()}</div><div class="ordw"><div class="ords">${ps.map(p=>`<div class="oc" data-p="${p}"><button class="add" aria-label="多訂一箱">${icon(p)}<em class="have"></em><span class="bx"></span></button><button class="sub" aria-label="少訂一箱">－</button><div class="pr">${icon("box")}<b>${5*C.prod[p].cost}</b>元</div></div>`).join("")}</div><div class="ordb">${folk("eleph")}<div class="tot">${SI.truck}<b id="ct">0</b>元</div><button class="big go pulse" id="ok" aria-label="好了">${I.ok}</button></div></div></div>`;
 const draw=()=>{for(const p of ps){const c=$(`.oc[data-p="${p}"]`),n=ord[p]||0;$(".have",c).textContent=(S.stock[p]||0)+(n?"＋"+n*5:"");$(".bx",c).innerHTML=icon("box").repeat(n);c.classList.toggle("on",n>0);$(".sub",c).style.visibility=n?"":"hidden"}$("#ct").textContent=cost()};draw();
 $("#bk").onclick=()=>{run++;home()};say(...(free?["s_m_free"]:[]),...(S.seen.stock?[]:["s_m_stock"]));S.seen.stock=1;
 $(".ords").onclick=e=>{const c=e.target.closest(".oc");if(!c)return;const p=c.dataset.p,n=ord[p]||0;
  if(e.target.closest(".sub")){if(n){ord[p]=n-1;tick();draw();say(...num(cost()),"s_yuan")}return}
  if(!e.target.closest(".add"))return;
  if((S.stock[p]||0)+(n+1)*5>cap){shake(c);say("s_m_full");return}if(cost()+5*C.prod[p].cost>S.m){shake(c);say("s_m_nomoney");return}
  ord[p]=n+1;clink();draw();say(...(n?[]:["s_pn_"+p]),...num(cost()),"s_yuan")};
 $("#ok").onclick=async()=>{const c=cost();if(!c){await say("s_m_none");if(me===run)res(true);return}
  const fin=async()=>{S.m-=c;for(const p of ps)S.stock[p]=(S.stock[p]||0)+(ord[p]||0)*5;T.out=c;save();kaching();
   app.innerHTML=`<div class="ov" style="background:${HUE.cal}"><div class="deliv">${SI.truck}<div>${ps.flatMap(p=>Array(ord[p]||0).fill(icon(p))).join("")}</div></div></div>`;await Promise.all([say("s_m_thanks"),wait(1400)]);if(me===run)res(true)};
  if(LV("cash")>=3){const q={id:"s_m_pay",who:"eleph",say:C.say.m_pay,m:"pay",a:c};if(await payQ(me,q,SI.truck,c>=500?[10,50,100,500]:c%10?[5,10,50,100]:[10,50,100],()=>{run++;home()}))fin()}
  else{await say("s_m_cost",...num(c),"s_m_yuan");if(me===run)fin()}};
 window.__G={s:"order",add:p=>$(`.oc[data-p="${p}"] .add`).click(),ok:()=>$("#ok").click()}})}
// 付一筆錢（進貨、佈置、擴店都用這個）
async function payQ(me,q,pic,den,back){frame("shopbuy",0,0);$("#bk").onclick=back;who(q);const w=$(".work");let wrong=0;
 await new Promise(res=>{api=R.cash(q,w,async(ok,vo)=>{if(ok){res();return}wrong++;buzz();if(wrong>2){w.style.pointerEvents="none";await api.demo();w.style.pointerEvents="";say("s_you")}else say(vo)},4,{den,pic});api.hint(1);window.__G={api,q,s:"buy",w};say(q.id)});return me===run}

// 賣東西：客人要的東西看庫存，價錢看你定的價；賣完了、太貴了，客人會走掉
const wpick=l=>{const w=EV?C.ev[EV].want:[];return pick(l.flatMap(p=>Array((SP.includes(p)?2:1)+(w.includes(p)?4:0)).fill(p)))};
const nStory=()=>Object.values(S.ep).reduce((a,b)=>a+b,0),folks=()=>C.custWho.filter(w=>nStory()>=(C.friend[w].need||0));
// 一位客人要買的東西：幾樣、幾個、要不要找零，都跟著收銀台的程度
function mkSale(lv,cw,want,ins,left){const kinds=lv<=2?1:lv<=4?1+rnd(2):2+rnd(2),mq=lv<=2?1:lv<=4?(kinds>1?1:2):3,cap=[10,30,100,100,300,1000,1000,1000][lv-1];
 let it=[want,...shuf(ins.filter(p=>p!==want)).slice(0,kinds-1)].map(p=>[p,price(p),Math.min(left(p),1+rnd(mq))]).filter(x=>x[2]>0);if(!it.length)it=[[want,price(want),1]];
 const sum=()=>it.reduce((a,x)=>a+x[1]*x[2],0);while(sum()>cap){const x=it[it.length-1];if(x[2]>1)x[2]--;else if(it.length>1)it.pop();else break}
 const total=sum(),g=[10,20,50,100,200,500,1000].find(v=>v>total),chg=lv>1&&g&&(lv>2||g<=50)&&rnd(2),one=it.length===1&&it[0][2]===1;
 const q={id:"sale",who:cw,it,m:chg?"chg":"pay",a:chg?g-total:total,shown:1,total,say:C.cust[one?"w_"+it[0][0]:"w_these"]+C.cust[chg?"q_chg":"q_pay"],vo:[`cu_${cw}_${one?"w_"+it[0][0]:"w_these"}`,120,`cu_${cw}_${chg?"q_chg":"q_pay"}`]};if(chg)q.g=g;return q}
const saleQ=lv=>{let ps=avail();if(lv===1)ps=ps.filter(p=>price(p)<=10);if(!ps.length)ps=["candy"];return mkSale(lv,pick(folks()),pick(ps),ps,()=>5)};
async function walk(me,cw,kind,p,tot,i,first){frame("cash",tot,i);const q={who:cw,say:C.cust["c_"+kind],vo:[`cu_${cw}_c_${kind}`]};who(q);
 $(".work").innerHTML=`<div class="walk">${icon(p)}<b class="${kind}">${kind==="out"?"0":price(p)+"元"}</b>${icon(kind==="out"?"sad":"angry")}</div>`;window.__G={s:"walk"};
 tick();await say(...q.vo,200,...(first?["s_m_"+kind]:[]));await wait(500);return me===run}
async function sell(me,T,tot,at0,nc,up){const lv=LV("cash"),ps=avail(),ws=shuf(folks());let outs=0,exps=0;pre("cash",lv);ws.slice(0,nc).forEach(w=>load(VI[`cu_${w}_q_pay`]?.[0]));
 for(let i=0;i<nc;i++){const cw=ws[i%ws.length],ins=ps.filter(p=>S.stock[p]>0);
  if(!ins.length){T.lost++;if(!await walk(me,cw,"out",wpick(ps),tot,at0+i,1))return false;break}
  const fav=C.friend[cw].fav;let want=S.stock[fav]>0&&Math.random()<.45?fav:wpick(ps);
  if(!(S.stock[want]>0)){if(i>0&&outs<(S.days?S.days>4?2:1:0)){outs++;T.lost++;if(!await walk(me,cw,"out",want,tot,at0+i,outs===1))return false;continue}want=wpick(ins)}
  if(i>0&&exps<2&&EV!=="sale"&&Math.random()<[0,.1,.35][S.price[want]??1]){exps++;T.lost++;if(!await walk(me,cw,"exp",want,tot,at0+i,exps===1))return false;continue}
  const q=mkSale(lv,cw,want,ins,p=>Math.min(S.stock[p],9-(T.sold[p]||0))),it=q.it,total=q.total;
  const ok=await ask("cash",lv,q,tot,at0+i,me);if(ok===null||me!==run)return false;
  for(const [p,,n] of it){S.stock[p]-=n;T.sold[p]=(T.sold[p]||0)+n}S.m+=total;T.in+=total;if(book("cash",lv,q,ok,T)&&!up.includes("cash"))up.push("cash");S.fr[cw]=(S.fr[cw]||0)+1;heart();
  if(ok&&!S.seen.tip){S.seen.tip=1;save();await say("s_m_tip");if(me!==run)return false}}
 return true}
// 打烊：把今天真的賣掉的牛奶、麵包、蘋果、冰棒排成圖表
async function dayStat(me,T,tot,at,up){const lv=LV("stat"),d={};SP.forEach(p=>d[p]=T.sold[p]||0);const v=SP.map(p=>d[p]),sum=v.reduce((a,b)=>a+b,0),mx=Math.max(...v);pre("stat",lv);
 if(sum<2||mx>(lv>=5?12:9)){const r=await set("stat",lv,choose("stat",lv,2),tot,at,me,T);if(!r)return false;if(r.up)up.push("stat");return true}
 const bar=lv>=5,mk=(k,a)=>({...C.stat[k],key:k,d,a,...(bar?{view:"bar",kind:k.split("_")[0],pm:{},pre:C.stat.bar.id}:{})}),c=[],top=v.filter(x=>x===mx).length===1;
 SP.filter(p=>d[p]>0).forEach(p=>c.push(mk("n_"+p,d[p])));if(top&&lv>1)c.push(mk("most",[SP[v.indexOf(mx)]]));if(lv>1&&sum<=20)c.push(mk("all",sum));
 if(lv>2)for(const [a,b] of [["milk","bread"],["apple","ice"],["bread","apple"],["ice","milk"]])if(d[a]>d[b])c.push(mk(`d_${a}_${b}`,d[a]-d[b]));
 const qs=shuf(c).slice(0,!bar&&sum<=14?1:2);if(!bar&&sum<=14)qs.unshift({...C.stat.build,key:"build",d});else qs[0].vo=bar?[qs[0].pre,200,qs[0].id]:null;
 for(let i=0;i<2&&i<qs.length;i++){const q=qs[i];if(!q.vo)delete q.vo;const ok=await ask("stat",lv,q,tot,at+i,me);if(ok===null||me!==run)return false;if(book("stat",lv,q,ok,T))up.push("stat")}
 return true}
async function summary(me,T,up){const pf=T.in-T.out,best=Object.entries(T.sold).sort((a,b)=>b[1]-a[1])[0],st=T.g>=T.n-1?3:T.g>=T.n*.7?2:1;
 app.innerHTML=`<div class="ov sumv" style="background:#2d3a7a">${bigStars(st)}<div class="sumw">${folk("ox")}<div class="led"><div class="rw">${icon("moneybag")}<b>＋${T.in}</b></div><div class="rw">${SI.truck}<b>－${T.out}</b></div><div class="rw tt ${pf<0?"neg":""}">${coin(50)}<b>${pf<0?"－":"＋"}${Math.abs(pf)}</b></div><div class="rw tp">${icon("thumbs")}<b>＋${T.m}</b></div></div>${best?`<div class="best">${icon("medal")}${icon(best[0])}<b>×${best[1]}</b></div>`:""}</div>${up.length?`<div class="up">${up.map(s=>SI[s]).join("")}<span>升級！</span></div>`:""}<button class="big pulse" id="nx">回商店</button></div>`;
 $("#nx").onclick=()=>{if(me!==run)return;home();if(S.dn>=2)say("s_rest")};fan();confetti();kaching();window.__G={s:"sum",T};
 await say("s_m_income",...num(T.in),"s_m_yuan",...(T.out?["s_m_spend",...num(T.out),"s_m_yuan",...(pf>=0?["s_m_profit",...num(pf),"s_m_yuan"]:["s_m_loss"])]:[]),...(best?["s_m_best"]:[]),...(up.length?["s_up"]:[]),...(S.m>=nextTier()?["s_m_up"]:S.m>=nextPrice()?["s_shop"]:[]))}

// ---------- 辦公室：定價、擴店、看最近賺多少 ----------
function office(){const me=++run;stop();const ps=avail(),nt=C.tier[S.tier+1],h=S.hist||[],pfs=h.map(x=>x.i-x.o),mxp=Math.max(20,...pfs.map(Math.abs)),NEW=[[],["juice","rice"],["pudding","sand"],["ball","teddy"]];
 app.innerHTML=`<div class="pick mg" style="background:#cfe3f5"><div class="bar"><button class="rnd" id="bk" aria-label="回商店">${I.home}</button><h2>辦公室</h2>${purse()}</div><div class="off">
 <section class="prc"><h3>${icon("tag")}價錢</h3>${ps.map(p=>`<div class="prw" data-p="${p}"><button class="nm" aria-label="${C.strip(C.say["pn_"+p])}">${icon(p)}</button><i>${icon("box")}${C.prod[p].cost}</i>${C.prod[p].p.map((v,i)=>`<button class="pb ${(S.price[p]??1)===i?"on":""}" data-i="${i}">${v}</button>`).join("")}</div>`).join("")}</section>
 <section class="upg"><h3>${icon("store")}店面</h3><div class="tiers">${C.tier.map((t,i)=>`<span class="${i<=S.tier?"on":""} ${i===S.tier+1?"nx":""}" style="--z:${.55+i*.15}">${icon("store")}</span>`).join("")}</div>${nt?`<div class="unl">${NEW[S.tier+1].map(p=>icon(p)).join("")}<em>＋${nt.cust-C.tier[S.tier].cust}${icon("people")}</em></div><button class="big ${S.m>=nt.cost?"pulse":"no"}" id="up">${coin(50)}${nt.cost}元</button>`:`<div class="unl">${icon("trophy")}</div>`}</section>
 <section class="wk"><h3>${icon("chartup")}最近賺的錢</h3><button id="wkb" aria-label="最近賺的錢"><svg viewBox="0 0 420 240">${h.length?"":`<text x="210" y="120" font-size="26" text-anchor="middle" fill="#4a342e" opacity=".5">開店以後就會有</text>`}<path d="M10 130H410" stroke="#4a342e" stroke-width="3" stroke-opacity=".4"/>${pfs.map((v,i)=>{const x=20+i*56,hh=Math.abs(v)/mxp*96;return `<rect x="${x}" y="${v>=0?130-hh:130}" width="40" height="${Math.max(hh,2)}" rx="6" fill="${v>=0?"#3fae6a":"#e8503a"}"/><rect x="${x+5}" y="${(v>=0?130-hh:130)+4}" width="7" height="${Math.max(hh-8,0)}" rx="3" fill="#fff" opacity=".35"/><text x="${x+20}" y="${v>=0?130-hh-8:130+hh+24}" font-size="22" text-anchor="middle" fill="#4a342e">${v}</text>`}).join("")}</svg></button></section></div></div>`;
 $("#bk").onclick=()=>home();say("s_n_mgr",...(S.seen.price?[]:["s_m_price"]));S.seen.price=1;save();
 $(".prc").onclick=e=>{const r=e.target.closest(".prw");if(!r)return;const p=r.dataset.p,b=e.target.closest(".pb");if(e.target.closest(".nm")){tick();say("s_pn_"+p);return}if(!b)return;S.price[p]=+b.dataset.i;save();clink();$$(".pb",r).forEach(x=>x.classList.toggle("on",x===b));say("s_pn_"+p,...num(price(p)),"s_yuan")};
 $(".tiers").onclick=()=>say(nt?"s_m_up"+(S.tier+1):"s_m_upok");$("#wkb").onclick=()=>say("s_m_week");
 if(nt)$("#up").onclick=async()=>{const k=S.tier+1;if(S.m<nt.cost){shake($("#up"));say("s_m_up"+k,"s_poor");return}
  const q={id:"s_m_up"+k,who:"ox",say:C.say["m_up"+k],m:"pay",a:nt.cost};if(!await payQ(++run,q,icon("store","dp"),[50,100,500],()=>office()))return;S.m-=nt.cost;S.tier=k;save();kaching();home();confetti();fan();say("s_m_upok")};
 window.__G={s:"office"}}
// ---------- 佈置商店 ----------
function store(){run++;app.innerHTML=`<div class="pick" style="background:#7fd0c4"><div class="bar"><button class="rnd" id="bk" aria-label="回商店">${I.home}</button><h2>佈置商店</h2>${purse()}</div><div class="goodsh">${Object.keys(C.price).map(k=>{const g=S.own.includes(k);return `<button class="ware ${g?"got":S.m<C.price[k]?"no":""}" data-k="${k}">${decoPic(k)}<p>${g?I.ok:C.price[k]+"元"}</p></button>`}).join("")}</div></div>`;
 say(...(S.own.length?[]:["s_shop"]));$("#bk").onclick=()=>home();
 $(".goodsh").onclick=async e=>{const b=e.target.closest(".ware");if(!b)return;const k=b.dataset.k;tick();if(S.own.includes(k)){say("s_b_"+k);return}if(S.m<C.price[k]){shake(b);say("s_b_"+k,"s_poor");return}buy(k)}}
async function buy(k){const q={id:"s_b_"+k,who:"ox",say:C.say["b_"+k],m:"pay",a:C.price[k]};if(!await payQ(++run,q,decoPic(k),[10,50,100],()=>store()))return;S.m-=C.price[k];S.own.push(k);save();kaching();home(k);confetti();fan();say("s_placed")}

// ---------- 家長頁 ----------
function parent(){run++;stop();const o=el(`<div id="par"><div></div></div>`);app.append(o);const d=o.firstElementChild;
 const draw=()=>{const Q={};for(const k of ST)if(k!=="stat")C[k].flat().forEach(q=>Q[q.id]=q);Object.values(C.stat).forEach(q=>Q[q.id]=q);for(const k in C.gen)C.gen[k].flat().forEach(f=>{const q=f();Q[q.id]={say:"（隨機題，例）"+q.say}});const ms=Object.entries(S.miss).filter(([k])=>Q[k]).sort((a,b)=>b[1]-a[1]).slice(0,8),h=S.hist||[];
  d.innerHTML=`<div class="hd"><h2>家長頁</h2><button class="rnd" id="x" aria-label="關閉">${SV('<path d="M5 5L19 19M19 5L5 19"/>')}</button></div><p>開店 ${S.days} 次，店面第 ${S.tier+1} 級（共 4 級），現有 ${S.m} 元。長條是「第一次就答對」的比例，各站會依最近 6 題自動升降級。</p>
  ${ST.map(s=>{const l=LV(s),a=S.ac[s+l]||[0,0];return `<div class="rw">${SI[s]}<b>${NM[s]}</b><div class="mt"><i style="width:${a[1]?a[0]/a[1]*100:0}%"></i></div><span>第 ${l}／${MAXL(s)} 級　${a[0]}／${a[1]}</span></div>`}).join("")}
  <h3>最常答錯的題目</h3>${ms.length?`<ul>${ms.map(([k,n])=>`<li>${C.strip(Q[k].say)}（${n} 次）</li>`).join("")}</ul>`:"<p>還沒有。</p>"}
  <h3>九站在練什麼</h3><p>第 1–4 級大約是一年級，5–6 級二年級，7–8 級三年級。每次練習一半是固定題，一半是隨機出題，數字每次不同。</p><ul><li>時鐘：整點、半點、選時鐘、照順序排、看電子鐘撥時鐘、幾小時前後｜一分鐘刻度、經過時間、24 小時制、時分換算</li><li>月曆：日期與星期、昨天明天後天、幾天後、還要等幾天｜年月日、跨月、大月小月與平年閏年</li><li>貨架：平面與立體形狀、排隊第幾個、左邊右邊、規律、拼圖、鋪地磚｜周長、面積、四邊形分類</li><li>收銀台：付錢、找零、換硬幣（買賣題用店裡真的商品和你定的價錢）｜百元鈔、乘法、千元找零、折扣</li><li>量一量：比長短、照長短排、天平、積木與尺、剪緞帶、倒果汁數杯數｜公尺公分、公斤公克、毫升公升</li><li>電話（只聽的應用題）：聽單子裝袋、加減故事、湊十、公車上下車｜乘除、兩步驟、三位數</li><li>切蛋糕：平分、一半、幾分之幾｜同分母比大小與加減、一位小數</li><li>想一想：選加或減、貨車在數線上前進後退、選算式、分裝幾盒｜選加減乘除、多餘的資訊、還缺什麼</li><li>圖表：排圖表、最多最少、差與總數、正字｜一格代表 2 個或 5 個、統計表</li></ul>
  <h3>每天有什麼不一樣</h3><p>第一天是普通日，之後輪流出現九種特別日子（下雨、生日派對、特價、遠足、停電、小貓搗蛋、大訂單、燈會、貨車迷路），全部出過才會重複。每種日子有自己的特別工作（獎金 10 元），客人想買的東西也不同，早上會先說，進貨時可以多進一點。特價日每樣東西便宜兩元、多兩位客人，不會有人嫌貴。</p>
  <h3>熟客</h3><p>客人每來買一次，好感度加一。滿 2、5、9 次各會說一段小故事，前兩段要幫一個忙，第三段送一個禮物，收在朋友簿。故事聽滿 4、9、15 段，會有新朋友搬來。每天最多一段。</p>
  <h3>經營怎麼算</h3><ul><li>每天開店：看時鐘 → 看月曆、進貨 → 工作 → 開門賣東西 → 打烊看圖表 → 算今天賺多少。</li><li>進貨一箱 5 個，要付錢；每種東西架上最多 ${C.tier[S.tier].cap} 個。賣掉才有收入，「收入 − 進貨的錢 ＝ 今天賺的」。沒賣完的留到明天。</li><li>辦公室可以改價錢（三種）。最貴的那一種，大約三個客人會有一個嫌貴走掉；便宜的客人會多一位。</li><li>沒進貨的東西，客人會說賣完了走掉。錢和貨都快沒有的時候，大象伯伯會先送幾箱。</li><li>店面可以擴大三次（200、400、800 元），多賣新東西、客人變多。佈置另外算。</li></ul>
  ${h.length?`<p>最近 ${h.length} 天：${h.map(x=>`收 ${x.i}、進貨 ${x.o}`).join("；")}。</p>`:""}
  <h3>設定</h3><button class="btn" id="tx">題目文字：${S.txt?"顯示":"不顯示"}</button><p>不顯示文字時，只能用聽的，最能練聽懂題目。</p><button class="btn r" id="rs">清除進度</button><p>人物、店面與佈置的圖是用 AI 算圖做的原創黏土風角色；商品與符號圖示是 Microsoft Fluent Emoji 3D（MIT）。硬幣和鈔票是教學用的簡化圖，和真的圖案不同。</p>`;
  $("#x",d).onclick=()=>home();$("#tx",d).onclick=()=>{S.txt=S.txt?0:1;save();draw()};let c=0;$("#rs",d).onclick=e=>{if(!c){c=1;e.target.textContent="再按一次就會全部清除";return}S={m:0,own:[],lv:{},h:{},st:{},used:{},ac:{},days:0,mus:S.mus,txt:S.txt,seen:{},miss:{},t:0,dd:0,dn:0,stock:{},price:{},tier:0,hist:[],v:3,bag:[],fr:{},ep:{},gift:[]};save();home()}};draw()}

// ---------- 開始 ----------
if(FAST)Object.assign(window,{__S:()=>S,__R:R,__mk:mkStat,__mk2:mkStat2,__evq:evQ,__stq:storyQ,__C:C,__LOG:LOG,__go:{get run(){return run},home,level,practice,day,store,office,parent,ask,buy,order,sell,story,book:pals,ev:x=>EV=x,set:x=>S=Object.assign(S,x)}});
(async()=>{document.body.insertAdjacentHTML("afterbegin",DEFS+DEFS2);const v=await fetch("voice.json").then(r=>r.json()).catch(()=>({}));VI=v;Object.assign(MUS,v._mus||{});try{await document.fonts.load("30px WK","小")}catch{}intro()})();
