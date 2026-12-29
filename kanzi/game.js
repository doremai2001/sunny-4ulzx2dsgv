"use strict";
// 國字偵探 主程式
{
const $=(s,e=document)=>e.querySelector(s),app=$("#app"),C=CT.cases,SAY=CT.say;
const wait=ms=>new Promise(r=>setTimeout(r,FAST?5:ms));
let FAST=false;try{FAST=localStorage["kanzi.fast"]==="1"}catch{}
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const el=(h)=>{const d=document.createElement("div");d.innerHTML=h;return d.firstElementChild};
// 每個字的資料
const CH={};C.forEach(c=>c.sets.flat().forEach(([ch,zy,w,p])=>CH[ch]={ch,zy,w,p,c:c.id}));
for(const k in CT.bword)CH[k]={ch:k,zy:CT.bzy[k],w:CT.bword[k],p:CT.bpic[k],c:0,x:1};
// 長得像的字，第二輪拿來當干擾
const LOOK=["太大天","陽場打","去土止上","草苗葉花","間問門們","虹蜻蜓蛙","跑跳泡抱飽","綠縮給紅紋","還過道邊進送連這遠","謝說話請誰讓訴許","很得後從","書畫","早見貝","漂汗河池海波澆流","松校樣樹機","找打採擦拍拉","坡塘場","現理球玩","奶媽好始她","怪快忙悄","田西四","東車","吐肚土","半羊","您怎想感愛","秋種和","辛幸","苦草苗","豬豚","回四西","井開","收改","當常","輕車","晴情青","裡理","鴨鳥","雨零電","孩該","跳跑路","日月明是春星的","木來林休朵","人大天不","山出","小水","手我","左右在有友","上下","也他地","魚","門們開","走起到","泡抱","他們個你住做什像休","吹叫吐呢哪加","話說請","爸把巴","朋青有月","河流沒油泡滿","家房福","土吐在","了子","好","把招搖抱","那哪都","這起","要外多","一二三十土","人八六大不天","七九也他","四日月明"];
// 圖會混淆的字，不同時出現在看圖題
const SAME=["金魚尾巴缸吐","花朵春開地青紅","說話句叫","朋友們抱和爸好","家房住門外裡開出","水河流油船","山河","小大多上下","臉笑子爸頭想悄搖人","手招來印好加","星天日月","什麼不","玩球","福幸貼","走出到人","兩紅","吹泡吐"];
const near=c=>[...new Set(LOOK.filter(g=>g.includes(c)).join(""))].filter(x=>x!==c&&CH[x]);
const clash=(a,b)=>CH[a].p===CH[b].p||SAME.some(g=>g.includes(a)&&g.includes(b));

// ---------- 進度 ----------
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const BLANK=()=>({stars:{},box:{},conf:{},mus:1,zy:0,t:0,ep:0,seen:{}});
// 多個存檔：META 是清單（名字、動物、是否刪除），DATA 是每個存檔的進度，S 指向正在玩的那一份
// localStorage：kanzi.saves＝清單，kanzi.s.<id>＝進度。kanzi.v1 是單一存檔時代的舊檔，轉成 "main" 之後留著不動
const LS={get(k){try{return JSON.parse(localStorage[k]||"null")}catch{return null}},set(k,v){try{localStorage[k]=JSON.stringify(v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const IX="kanzi.saves",SK=id=>"kanzi.s."+id,MAX=6;
const hasP=o=>!!o&&(Object.keys(o.stars||{}).length+Object.keys(o.box||{}).length>0);
let META=LS.get(IX),DATA={},S=BLANK(),cloud=null;if(!META||!Array.isArray(META.list))META={cur:null,list:[]};
const slot=id=>META.list.find(m=>m.id===id),live=()=>META.list.filter(m=>!m.del);
const keep=()=>LS.set(IX,META),freeAv=()=>{const u=live().map(m=>m.av);return Math.max(0,AV.findIndex((_,i)=>!u.includes(i)))};
const nameOf=m=>m.name||AV[m.av]?.[0]||AV[0][0];
if(!slot("main")){const o=LS.get("kanzi.v1");if(hasP(o)){META.list.push({id:"main",name:"",av:0,mt:1});META.cur="main";DATA.main=Object.assign(BLANK(),o);LS.set(SK("main"),DATA.main);keep()}}
live().forEach(m=>DATA[m.id]=DATA[m.id]||Object.assign(BLANK(),LS.get(SK(m.id))));
if(!DATA[META.cur])META.cur=null;if(META.cur)S=DATA[META.cur];
// 兩份進度合併（換裝置時）：清除過進度的那份（ep 較大）優先，其餘取較好的
// tr 寫過幾次、rd 句子讀過幾次、wd 詞語、bk 小書、fam 部件家族、pl 每一關玩過幾次（換玩法用）、tre 寶物、day 特別任務
const EXT=["tr","rd","wd","bk","fam","pl","tre","day"],bag=k=>S[k]||(S[k]={});
const merge=(a,o)=>{if((o.ep||0)>(a.ep||0)){EXT.forEach(m=>delete a[m]);Object.assign(a,BLANK(),o);return}if((o.ep||0)<(a.ep||0))return;
 for(const k in o.stars)a.stars[k]=Math.max(a.stars[k]||0,o.stars[k]);
 for(const k in o.box){const x=o.box[k],y=a.box[k];if(!y||(x.d||0)>(y.d||0)||(x.d===y.d&&x.n>y.n))a.box[k]=x}
 for(const k in o.conf)a.conf[k]=Math.max(a.conf[k]||0,o.conf[k]);for(const m of EXT)if(o[m]){a[m]=a[m]||{};for(const k in o[m])a[m][k]=Math.max(a[m][k]||0,o[m][k])}Object.assign(a.seen,o.seen);if((o.t||0)>(a.t||0)&&o.fit!==undefined)a.fit=o.fit;a.t=Math.max(a.t||0,o.t||0)};
const save=()=>{if(!META.cur)return;S.t=Date.now();LS.set(SK(META.cur),S);later(META.cur)};
// 雲端：每個存檔一份文件，一次只寫一份，寫之前先讀回來合併
const tm={};let chain=Promise.resolve();
const later=(id,ms=1500)=>{clearTimeout(tm[id]);tm[id]=setTimeout(()=>{chain=chain.then(()=>pushOne(id)).catch(()=>{})},ms)};
const takeMeta=(m,d)=>{if((d.mt||0)>(m.mt||0)){m.name=String(d.name||"").slice(0,10);m.av=AV[d.av]?+d.av:0;m.mt=d.mt;if(d.del&&!m.del)drop(m);else if(!d.del)m.del=0}};
const drop=m=>{m.del=1;delete DATA[m.id];LS.del(SK(m.id));if(META.cur===m.id){META.cur=null;S=BLANK()}};
const pushOne=async id=>{const m=slot(id);if(!cloud||!m)return;const ref=cloud(id),s=await ref.get();if(s.metadata?.fromCache)return later(id,8000);
 if(s.exists){const d=s.data();takeMeta(m,d);if(!m.del&&d.json&&DATA[id])try{merge(DATA[id],JSON.parse(d.json))}catch{}keep()}
 await ref.set({id,name:m.name,av:m.av,mt:m.mt,del:m.del?1:0,json:m.del?"":JSON.stringify(DATA[id]),t:DATA[id]?.t||0})};
const pulled=(async()=>{try{const u=await claude.use("user"),db=await claude.use("db");if(!u||!db)return;const uid=await u.id();if(!uid)return;
 const col=db.collection(`data/users/${uid}/lists/saves`);let q;for(let i=0;i<5;i++){q=await col.get();if(!q.metadata?.fromCache)break;q=null;await wait(3000)}if(!q)return;
 const seen=new Set();for(const x of q.docs){const d=x.data(),id=x.id;seen.add(id);let m=slot(id);if(!m){m={id,name:"",av:0,mt:0};META.list.push(m)}takeMeta(m,d);
  if(!m.del){DATA[id]=DATA[id]||BLANK();if(d.json)try{merge(DATA[id],JSON.parse(d.json))}catch{}LS.set(SK(id),DATA[id])}}
 // 單一存檔時代的雲端舊檔：第一次轉成 "main"
 if(!seen.has("main")&&!slot("main")?.del){const s=await db.doc(`data/users/${uid}/save`).get();if(s.exists){const o=JSON.parse(s.data().json);if(hasP(o)){if(!slot("main"))META.list.unshift({id:"main",name:"",av:freeAv(),mt:1});DATA.main=DATA.main||BLANK();merge(DATA.main,o);LS.set(SK("main"),DATA.main)}}}
 keep();cloud=id=>col.doc(id);META.list.forEach(m=>later(m.id,300));
 if($("#slots")&&!$("#slots input"))slots();else if($("#home")&&!$("#intro")){if(META.cur)home();else slots()}
}catch{}})();
// 間隔複習：同一天答對再多次也只升一級；答錯降一級
const GAP=[0,1,2,4,7,14,30];
const mark=(ch,ok,wrong)=>{if(CH[ch].x)return;const b=S.box[ch]||(S.box[ch]={l:0,due:0,d:0,n:0,w:0,up:0}),t=today();b.n++;b.d=t;
 if(ok){if(b.up!==t){b.l=Math.min(6,b.l+1);b.up=t}b.due=t+GAP[b.l]}
 else{b.w++;b.l=Math.max(0,b.l-1);b.up=0;b.due=t;if(wrong&&wrong!==ch){const k=ch+wrong;S.conf[k]=(S.conf[k]||0)+1}}};
const due=()=>Object.keys(S.box).filter(k=>CH[k]&&S.box[k].due<=today()&&S.box[k].up!==today()).sort((a,b)=>S.box[a].due-S.box[b].due||S.box[a].l-S.box[b].l);

// ---------- 聲音 ----------
let AC,vg,mg,VI={},buf={},cur=null,tok=0;
const audio=()=>{if(AC){AC.resume?.();return}try{AC=new (window.AudioContext||webkitAudioContext)();vg=AC.createGain();vg.gain.value=1.25;vg.connect(AC.destination);mg=AC.createGain();mg.gain.value=0;mg.connect(AC.destination);AC.resume?.()}catch{}};
document.addEventListener("visibilitychange",()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
const load=f=>buf[f]||(buf[f]=fetch(f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((a,z)=>AC.decodeAudioData(b,a,z))).catch(()=>{delete buf[f];return null}));
const stop=()=>{tok++;if(cur){try{cur.stop()}catch{}cur=null}};
// say("c_日","w_日") 依序播；播完或被打斷就結束
const say=async(...ids)=>{stop();const t=tok;duck(1);LOG.push(...ids);
 for(const id of ids){if(t!==tok)return false;const v=VI[id];if(!v){if(typeof id==="number")await wait(id);continue}
  if(FAST||!AC){await wait(5);continue}
  const b=await load(v[0]);if(t!==tok)return false;if(!b)continue;
  await new Promise(r=>{const s=AC.createBufferSource();s.buffer=b;s.connect(vg);s.onended=r;cur=s;s.start(0,v[1],v[2]);setTimeout(r,v[2]*1000+600)});}
 if(t===tok){cur=null;duck(0);return true}return false};
const LOG=[];
const beep=(l)=>{if(!AC||FAST)return;const t=AC.currentTime;l.forEach(([f,at,d,ty="triangle",g=.18])=>{const o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(0,t+at);a.gain.linearRampToValueAtTime(g,t+at+.01);a.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(a).connect(AC.destination);o.start(t+at);o.stop(t+at+d+.02)})};
const ding=()=>beep([[784,0,.18],[1047,.09,.3]]),buzz=()=>beep([[294,0,.16],[247,.13,.24]]),tick=()=>beep([[660,0,.08]]),snap=()=>beep([[420,0,.05,"square",.08],[880,.05,.14]]),fan=()=>beep([[523,0,.2],[659,.13,.2],[784,.26,.2],[1047,.39,.5],[1319,.39,.5]]);
// 背景音樂：三首原創的俏皮小曲（m/*.mp3，用 SoundFont 算好的；數字是循環長度，檔頭多留 MLS 秒讓接縫無聲）
// town1＝國字鎮（木琴、單簧管，搖擺）　town2＝彩虹鎮（陶笛、手風琴，6/8）　chase＝追大盜（木琴快跑）。樂譜在 source/build.txt 的 mus/songs.py
const MUS={town1:68.57143,town2:36.92308,chase:37.89474},MLS=.15;let mwant="town1",mcur="",mnode=null;
const tn=()=>"town"+(S&&S.sem===2?2:1);
const mfade=n=>{try{n.g.gain.setTargetAtTime(0,AC.currentTime,.12);n.s.stop(AC.currentTime+.7)}catch{}};
const mstop=()=>{if(mnode)mfade(mnode);mnode=null;mcur=""};
const mset=async k=>{if(k)mwant=k;if(!AC||FAST)return;if(!S||!S.mus){mstop();return}k=mwant;if(mcur===k)return;mcur=k;
 const b=await load(`m/${k}.mp3`);if(mcur!==k)return;if(!b){mcur="";return}
 if(mnode)mfade(mnode);for(const o in MUS)if(o!==k&&o!=="chase"&&k!=="chase")delete buf[`m/${o}.mp3`];
 const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=MLS;s.loopEnd=MLS+MUS[k];gn.gain.value=0;gn.gain.setTargetAtTime(1,AC.currentTime+.05,.15);s.connect(gn).connect(mg);s.start(0,MLS);mnode={s,g:gn}};
const music=()=>{mset();duck(0)};
const duck=q=>{if(mg)mg.gain.setTargetAtTime(S.mus?(q?.05:.22):0,AC.currentTime,.12)};
const praise=()=>say(pick(["s_good1","s_good2","s_good3","s_good4"]));

// ---------- 小元件 ----------
const SV=(b,v=24)=>`<svg viewBox="0 0 ${v} ${v}" fill="none" stroke="#1d2b2f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const I={back:SV('<path d="M15 5L8 12L15 19"/>'),spk:SV('<path d="M4 9H8L13 5V19L8 15H4z" fill="#1d2b2f"/><path d="M16.5 9q2 3 0 6M19 6.5q4 5.500 0 11"/>'),mus:SV('<path d="M9 18V6L19 4V16"/><circle cx="6.500" cy="18" r="2.500" fill="#1d2b2f"/><circle cx="16.500" cy="16" r="2.500" fill="#1d2b2f"/>'),mus0:SV('<path d="M9 18V6L19 4V16M4 4L20 21" opacity=".45"/>'),par:SV('<circle cx="9" cy="7" r="3.500"/><path d="M3 20Q3 13 9 13T15 20"/><circle cx="17.500" cy="11" r="2.500"/><path d="M16 15.500Q21 15 21 20"/>'),next:SV('<path d="M5 12H18M12 5L19 12L12 19"/>')};
const STAR='<svg viewBox="0 0 24 24"><path d="M12 1.800L15.200 8.500 22.500 9.400 17.100 14.400 18.600 21.700 12 18.100 5.400 21.700 6.900 14.400 1.500 9.400 8.800 8.500z" fill="#ffcf4d" stroke="#1d2b2f" stroke-width="1.200" stroke-linejoin="round"/></svg>';
const JI=Object.fromEntries("mbtrwk".split("").concat("lock").map(k=>[k,`<image href="t3/ic_${k}.webp" x="-5" y="-6" width="74" height="74"/>`]));
const JN={f:"追字",b:"拼字",t:"寫字",w:"詞語",r:"線索",k:"小書"};
JI.h=`<image href="t3/ic_fam.webp" x="-5" y="-6" width="74" height="74"/>`;
const pickTrace=c=>{const T=bag("tr"),all=c.sets.flat().map(a=>a[0]),ord=[...c.trace,...all.filter(x=>!c.trace.includes(x))].filter(x=>!(CT.nt||"").includes(x)&&STROKE[x]);return ord.map((x,i)=>[T[x]||0,i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,4).map(a=>a[2])};
// 線索一次五題：先挑沒讀過的；是非題最多兩題，排在後面
const pickRead=c=>{const D=bag("rd"),all=c.read.map((r,i)=>({r,i,tf:typeof r[2]==="boolean",n:D[c.id+"_"+i]||0})).sort((a,b)=>a.n-b.n||a.i-b.i),out=[];let tf=0;
 for(const x of all){if(out.length>=5)break;if(x.tf&&tf>=2)continue;if(x.tf)tf++;out.push(x)}for(const x of all)if(out.length<5&&!out.includes(x))out.push(x);return out.sort((a,b)=>a.tf-b.tf||a.i-b.i)};
const zyH=z=>{let t="",d=0;const s=[...z].filter(c=>{if("ˊˇˋ".includes(c)){t=c;return false}if(c==="˙"){d=1;return false}return true});return `<span class="zy"><span>${d?'<i class="dot"></i>':""}${s.map(c=>c==="ㄧ"?'<i class="yi"></i>':`<i>${c}</i>`).join("")}</span>${t?`<b>${t}</b>`:""}</span>`};
const wordH=(w,c)=>[...w].map(x=>x===c?`<em>${x}</em>`:x).join("");
const jobs=c=>[...c.sets.map((_,i)=>"f"+i),"b","t","w","r"];
const key=(c,j)=>c.id+"-"+j,solved=c=>jobs(c).every(j=>S.stars[key(c,j)]);
const starsH=(n,m=3)=>`<div class="stars">${STAR.repeat(n)}</div>`;

// ---------- 首頁 ----------
function intro(){home();const o=el(`<div id="intro"><div class="fl">${[..."山水月門魚花星春"].map((c,i)=>`<span style="left:${[4,80,14,88,30,64,2,72][i]}%;top:${[8,6,34,40,1,2,72,80][i]}%;transform:rotate(${i*37%40-20}deg)">${c}</span>`).join("")}</div><h1>國字偵探</h1><div class="duo">${OX()}${TH("look")}</div><button class="big pulse" id="go">開始</button></div>`);$("#home").append(o);
 $("#go").onclick=async()=>{audio();music();if(!live().length){$("#go").disabled=true;await Promise.race([pulled,wait(2500)])}const n=live().length;if(n===1){if(META.cur!==live()[0].id)use(live()[0].id);else{o.remove();greet()}}else n?slots():newSlot()}}
const greet=async(hi)=>{if(!S.seen.hello){S.seen.hello=1;save();await say("s_hello","s_next")}else if(due().length)say(...(hi?["s_hi"]:[]),"s_patrol");else say(...(hi?["s_hi"]:["s_next"]))};
const use=id=>{META.cur=id;S=DATA[id];keep();home();duck(0);greet(1)};

// ---------- 選存檔 ----------
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const PEN=SV('<path d="M4 20L5 15 15.500 4.500 19.500 8.500 9 19z"/><path d="M13 7L17 11"/>');
const stat=id=>{const d=DATA[id],n=Object.values(d.stars).reduce((a,b)=>a+b,0),k=Object.keys(d.box).filter(x=>CH[x]&&d.box[x].n).length,t=d.t?new Date(d.t):null;return `<span class="st">${STAR}${n}</span><span>認過 ${k} 個字</span><small>${t?`${t.getMonth()+1}月${t.getDate()}日玩過`:"還沒開始"}</small>`};
function slots(ed=false){stop();mset(tn());const L=live().slice().sort((a,b)=>(DATA[b.id].t||0)-(DATA[a.id].t||0));
 app.innerHTML=`<div id="slots" class="${ed?"ed":""}"><div class="bar">${META.cur?`<button class="rnd" id="bk" aria-label="回國字鎮">${I.back}</button>`:""}<h2>${ed?"要改哪一個存檔？":"你是哪一位偵探？"}</h2>${ed?"":`<button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button>`}<button class="btn" id="ed">${ed?"完成":"管理"}</button></div>
 <div class="grid">${L.map(m=>`<button class="sv ${m.id===META.cur?"on":""}" data-id="${m.id}"><span class="av">${avatar(m.av)}</span><b>${esc(nameOf(m))}</b>${stat(m.id)}${ed?`<i class="pen">${PEN}</i>`:""}</button>`).join("")}${!ed&&L.length<MAX?`<button class="sv new" id="nw"><span class="av"><svg viewBox="0 0 100 100"><path d="M50 26V74M26 50H74" stroke="#1d2b2f" stroke-width="11" stroke-linecap="round"/></svg></span><b>新的存檔</b></button>`:""}</div></div>`;
 if(!ed)say("s_who");if($("#bk"))$("#bk").onclick=home;if($("#sp"))$("#sp").onclick=()=>{audio();say("s_who")};$("#ed").onclick=()=>{tick();slots(!ed)};if($("#nw"))$("#nw").onclick=()=>{audio();tick();newSlot()};
 $("#slots .grid").onclick=e=>{const b=e.target.closest(".sv[data-id]");if(!b||!DATA[b.dataset.id])return;audio();music();tick();ed?editSlot(b.dataset.id):use(b.dataset.id)}}
const avRow=(cur,mine)=>{const u=live().filter(m=>m.id!==mine).map(m=>m.av);return AV.map((a,i)=>`<button class="ava ${i===cur?"on":""}" data-a="${i}" aria-label="${a[0]}" ${u.includes(i)?"disabled":""}>${avatar(i)}</button>`).join("")};
const newId=()=>"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function newSlot(){stop();app.innerHTML=`<div id="slots"><div class="bar">${live().length?`<button class="rnd" id="bk" aria-label="回上一頁">${I.back}</button>`:""}<h2>選一隻動物</h2><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><label class="nmf">名字（可以不填）<input id="snm" maxlength="10" autocomplete="off" enterkeyhint="done"></label><div class="avs">${avRow(-1)}</div></div>`;
 say("s_newav");$("#sp").onclick=()=>say("s_newav");if($("#bk"))$("#bk").onclick=()=>slots();
 $(".avs").onclick=e=>{const b=e.target.closest(".ava");if(!b||b.disabled)return;tick();const id=newId(),mus=S.mus;META.list.push({id,name:$("#snm").value.trim(),av:+b.dataset.a,mt:Date.now()});DATA[id]=BLANK();DATA[id].mus=mus;LS.set(SK(id),DATA[id]);later(id);use(id)}}
function editSlot(id){const m=slot(id),d=DATA[id],set=()=>{m.mt=Date.now();keep();later(id)};let arm=0;
 app.innerHTML=`<div id="slots"><div class="bar"><button class="rnd" id="bk" aria-label="回上一頁">${I.back}</button><h2>管理存檔</h2></div><div class="edit"><div class="sv on"><span class="av" id="eav">${avatar(m.av)}</span><b id="enm"></b>${stat(id)}</div><div class="ef"><label class="nmf">名字<input id="snm" maxlength="10" autocomplete="off" enterkeyhint="done"></label><div class="avs s">${avRow(m.av,id)}</div><div class="row"><button class="btn" id="cp" ${live().length>=MAX?"disabled":""}>複製一份</button><button class="btn r" id="rm">刪除這個存檔</button></div><p>複製一份：從現在的進度另外存一個，兩份之後各玩各的。</p></div></div></div>`;
 const nm=$("#snm"),show=()=>$("#enm").textContent=nameOf(m);nm.value=m.name;show();$("#bk").onclick=()=>slots(true);
 nm.oninput=()=>{m.name=nm.value.trim().slice(0,10);set();show()};nm.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)nm.blur()};
 $(".avs").onclick=e=>{const b=e.target.closest(".ava");if(!b||b.disabled)return;tick();m.av=+b.dataset.a;set();show();$("#eav").innerHTML=avatar(m.av);document.querySelectorAll(".ava").forEach(x=>x.classList.toggle("on",x===b))};
 $("#cp").onclick=()=>{const n=newId();META.list.push({id:n,name:(nameOf(m).slice(0,8)+" 2"),av:freeAv(),mt:Date.now()});DATA[n]=JSON.parse(JSON.stringify(d));LS.set(SK(n),DATA[n]);keep();later(n);snap();slots(true)};
 $("#rm").onclick=()=>{if(!arm){arm=1;$("#rm").textContent="再按一次就刪除，無法復原";setTimeout(()=>{arm=0;if($("#rm"))$("#rm").textContent="刪除這個存檔"},4000);return}m.mt=Date.now();drop(m);keep();later(id,100);live().length?slots(true):newSlot()}}

// ---------- 鎮上的地圖（3D 圖是 Blender 算好的，位置表要和圖對得上） ----------
const TOWN={1:{name:"國字鎮",to:2,lots:{0:[16.07,25.26],1:[16.07,82.99],2:[50,82.99],3:[16.07,54.95],4:[50,54.95],5:[50,25.26],6:[83.93,54.95],7:[83.93,82.99]},st:[83.93,16.35],tr:[86.07,23.44],sites:[]},
 2:{name:"彩虹鎮",to:1,lots:{8:[38.21,25.26],9:[63.21,25.26],10:[87.5,25.26],11:[12.5,54.95],12:[37.5,54.95],13:[62.5,54.95],14:[87.5,54.95],15:[10.71,82.99],16:[30.36,82.99],17:[50,82.99],18:[69.64,82.99],19:[89.29,82.99]},st:[12.5,16.35],tr:[10.36,23.44],sites:[]}};
let refit=null;addEventListener("resize",()=>refit&&refit());
function home(){stop();mset(tn());FIT=S.fit||"";if(!S.seen.tre){S.seen.tre=1;Object.keys(S.stars).forEach(()=>treasure());save()}const sem=S.sem===2?2:1,T=TOWN[sem],LC=C.filter(c=>(c.sem||1)===sem),nx=LC.find(c=>!solved(c)),d=due().length;
 const at=(p,k=0)=>`left:${p[0]}%;top:${p[1]}%;z-index:${Math.round(p[1]*10)+k}`,im=n=>`<img src="t3/${n}.webp" alt="" draggable="false">`;
 app.innerHTML=`<div id="home"><div id="top">${META.cur?`<button class="me" id="me" aria-label="換存檔">${avatar(slot(META.cur).av)}</button>`:""}<h1>${T.name}</h1><button class="rnd" id="mu" aria-label="音樂">${S.mus?I.mus:I.mus0}</button><button class="rnd" id="pa" aria-label="家長">${I.par}</button></div>
  <canvas id="wx"></canvas><div id="dock">${d?`<button id="patrol" class="pulse"><svg viewBox="0 0 64 64">${JI.m}</svg><span>巡邏</span><b>${Math.min(d,8)}</b></button>`:""}${missions().length?`<button id="dayb" class="${bag("day")[today()]?"":"pulse"}"><svg viewBox="0 0 64 64">${jic("day")}</svg><span>特別任務</span>${bag("day")[today()]?"<b>✓</b>":""}</button>`:""}${FAM.some(famOpen)?`<button id="famb"><svg viewBox="0 0 64 64">${JI.h}</svg><span>字的家</span></button>`:""}<button id="boxb"><svg viewBox="0 0 64 64">${jic("box")}</svg><span>寶物櫃</span>${nTre()?`<b class="${nTre()>(S.seen.box||0)?"nw":""}">${nTre()}</b>`:""}</button></div>
  <div id="map"><div id="mapin" style="background-image:url(t3/town${sem}.jpg)">
 ${T.sites.map(p=>`<div class="sp site" style="${at(p)}">${im("site")}<span class="nm">施工中</span></div>`).join("")}
 <button class="sp stn" id="stn" style="${at(T.st)}" aria-label="搭火車到${TOWN[T.to].name}">${im("station")}<i class="hit"></i><span class="nm go">火車站<small>往 ${TOWN[T.to].name}</small></span></button><div class="sp trn" style="${at(T.tr,1)}">${im("train")}</div>
 ${LC.map(c=>{const p=T.lots[c.id],ok=solved(c),n=jobs(c).filter(j=>S.stars[key(c,j)]).length;return `<button class="sp lot ${c===nx?"next":""} ${ok?"":"er"}" data-c="${c.id}" style="${at(p)};--c:${c.col}" aria-label="${c.place}">${im(c.m3||M3[c.id])}<i class="hit"></i><b class="pin">${ok?c.sign:"？"}</b><span class="nm">${c.place}<small>${ok?"★★★":n?`${n}／${jobs(c).length}`:""}</small></span></button>${c===nx?`<div class="sp oxm" style="${at(p,2)}">${OX()}</div>`:""}`}).join("")}
 </div></div></div>`;
 const mp=$("#map"),mi=$("#mapin"),f=T.lots[(nx||LC[0]).id];
 refit=()=>{if(!mi.isConnected){refit=null;return}const cw=mp.clientWidth,ch=mp.clientHeight,W=Math.max(cw,ch*1.6);mi.style.width=W+"px";mi.style.setProperty("--mw",W+"px");return [cw,ch,W]};
 const [cw,ch,W]=refit();mp.scrollLeft=f[0]/100*W-cw/2;mp.scrollTop=f[1]/100*W/1.6+54-ch*.6;
 // 滑鼠也可以拖著看
 let dg=null,moved=0;mp.onpointerdown=e=>{if(e.pointerType==="mouse"){dg=[e.clientX,e.clientY,mp.scrollLeft,mp.scrollTop];moved=0}};mp.onpointermove=e=>{if(!dg)return;const dx=e.clientX-dg[0],dy=e.clientY-dg[1];moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));mp.scrollLeft=dg[2]-dx;mp.scrollTop=dg[3]-dy};mp.onpointerup=mp.onpointerleave=()=>{dg=null};
 mi.onclick=e=>{if(moved>8){moved=0;return}const b=e.target.closest(".lot,.stn");if(!b)return;audio();music();tick();if(b.id==="stn")trip(T.to);else casePage(C[b.dataset.c],1)};
 $("#mu").onclick=()=>{audio();S.mus=S.mus?0:1;save();music();duck(0);$("#mu").innerHTML=S.mus?I.mus:I.mus0};
 $("#pa").onclick=parent;if($("#me"))$("#me").onclick=()=>{audio();music();tick();slots()};if(d)$("#patrol").onclick=()=>{audio();music();patrol()};if($("#famb"))$("#famb").onclick=()=>{audio();music();tick();famPage(1)};if($("#dayb"))$("#dayb").onclick=()=>{audio();music();tick();mission()};$("#boxb").onclick=()=>{audio();music();tick();boxPage()};sky()}
// 搭火車到另一個鎮
async function trip(to){stop();const me=++run_,T=TOWN[to];
 app.innerHTML=`<div id="trip" class="${to===1?"rev":""}"><div class="tsun"></div><div class="thill a"></div><div class="thill b"></div><div class="tgrd"></div><div class="trail"></div><img class="ttr" src="t3/train.webp" alt=""><div class="tto">往 <b>${T.name}</b></div></div>`;
 whoosh(0);say("s_trip"+to);await wait(FAST?60:2700);if(me!==run_)return;S.sem=to;save();home();say("s_sem"+to)}
async function casePage(c,talk){stop();mset(tn());app.style.setProperty("--c",c.col);const nx=jobs(c).find(j=>!S.stars[key(c,j)]),ok=solved(c),T=bag("tr"),D=bag("rd"),all=c.sets.flat().map(a=>a[0]);
 const sub=j=>j[0]==="f"?`<br><small>${c.sets[j[1]].map(a=>S.box[a[0]]?a[0]:"？").join("")}</small>`:j==="t"?`<br><small>${all.filter(x=>T[x]).length}／${all.length} 字</small>`:j==="r"?`<br><small>${c.read.filter((_,i)=>D[c.id+"_"+i]).length}／${c.read.length} 句</small>`:j==="w"?`<br><small>${c.words.length} 個</small>`:"";
 const n=jobs(c).length+1,ji=j=>{const k="fbw".includes(j[0])?kind(c,j):"";return j[0]==="f"?`${k==="ride"?JI.m:jic(k)}<g transform="translate(38 36) scale(.29)">${PACK[c.id][j[1]]}</g>`:k==="half"||k==="pair"?jic(k):JI[j[0]]},jn=j=>j[0]==="f"?GN[kind(c,j)]:j==="b"&&kind(c,j)==="half"?"接字":JN[j[0]];
 app.innerHTML=`<div class="sheet"><div class="bar"><button class="rnd" id="bk" aria-label="回國字鎮">${I.back}</button><h2>${c.place}</h2><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><div class="case">${building(c.id,ok)}<div class="jobs ${n>8?"j9":n>6?"j7":""}">${jobs(c).map(j=>`<button class="job ${j===nx?"next":""}" data-j="${j}"><svg class="j" viewBox="0 0 64 64">${ji(j)}</svg>${jn(j)}${sub(j)}${starsH(S.stars[key(c,j)]||0)}</button>`).join("")}<button class="job bkj ${ok?(bag("bk")[c.id]?"":"next"):"lk"}" data-j="k" aria-label="小書${ok?"":"（破案後打開）"}"><svg class="j" viewBox="0 0 64 64">${ok?JI.k:JI.lock}</svg>${JN.k}<br><small>${ok?c.book.t:"破案後打開"}</small>${starsH(bag("bk")[c.id]?1:0)}</button></div></div></div>`;
 $("#bk").onclick=home;$("#sp").onclick=()=>say("nm"+c.id,"in"+c.id);$(".jobs").onclick=e=>{const b=e.target.closest(".job");if(!b)return;if(b.dataset.j==="k"){if(ok){tick();book(c)}else{buzz();b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),400)}return}tick();run(c,b.dataset.j)};
 load(`v/c${c.id}.mp3`);if(talk)say("nm"+c.id,...(S.seen["in"+c.id]?[]:["in"+c.id]));S.seen["in"+c.id]=1}

// ---------- 關卡外框 ----------
let run_=0,again=()=>{};
const shell=(n,col)=>{mset(tn());app.style.setProperty("--c",col);app.innerHTML=`<div class="play"><div class="bar"><button class="rnd" id="bk" aria-label="離開">${I.back}</button><div class="dots">${"<i></i>".repeat(n)}</div><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><div class="stage" id="st"></div></div>`;$("#sp").onclick=()=>again();return $("#st")};
const dot=i=>document.querySelectorAll(".dots i").forEach((d,k)=>d.className=k<i?"on":k===i?"cur":"");
class Quit extends Error{}
async function run(c,j){const me=++run_;const alive=()=>{if(me!==run_)throw new Quit};
 const back=()=>{run_++;stop();casePage(c)};let miss=0;const bad=()=>miss++;
 const G={c,alive,bad,back};
 try{
  if(j[0]==="f")await findStage(G,c.sets[j[1]].map(a=>a[0]),+j[1]);
  if(j==="b")await (kind(c,j)==="half"?halfStage:buildStage)(G,c.build);if(j==="t")await traceStage(G,pickTrace(c));if(j==="w")await wordStage(G,c);if(j==="r")await readStage(G,pickRead(c));
  alive();const was=solved(c),n=miss<=1?3:miss<=4?2:1,tr=S.stars[key(c,j)]?null:treasure(),P=bag("pl");P[key(c,j)]=(P[key(c,j)]||0)+1;S.stars[key(c,j)]=Math.max(n,S.stars[key(c,j)]||0);
  const dy=today();if(S.dd!==dy){S.dd=dy;S.dn=0}S.dn=(S.dn||0)+1;save();
  await finish(c,j,n,!was&&solved(c),tr)
 }catch(e){if(!(e instanceof Quit))throw e}}
async function finish(c,j,n,won,tr){const nx=jobs(c).find(k=>!S.stars[key(c,k)]);fan();
 const d=el(`<div class="done">${won?`<div class="stamp">破案</div>${building(c.id,true)}${c.id===7?`<div style="display:flex;gap:10px">${OX()}${TH("book")}</div>`:""}`:`${OX("cheer")}<div class="st">${[1,2,3].map(i=>STAR.replace("<svg",`<svg class="${i>n?"off":""}"`)).join("")}</div>`}${trH(tr)}${won?`<button class="big pulse" id="rb"><svg viewBox="0 0 64 64">${JI.k}</svg>看小書</button>`:""}<button class="big ${won?"":"pulse"}" id="nx">${won||!nx?"回國字鎮":"下一關"}</button></div>`);
 if(won)for(let i=0;i<26;i++)d.append(el(`<i class="cf" style="left:${Math.random()*100}%;background:${pick(["#ffcf4d","#fff","#8fdcc8","#ff7bac","#1b86b8"])};animation-delay:-${Math.random()*3}s"></i>`));
 $(".play").append(d);const me=run_;$("#nx").onclick=()=>{tick();if(won||!nx){home();if(won&&C.some(x=>!solved(x)))say("s_next")}else run(c,nx)};
 if(won){$("#rb").onclick=()=>{tick();book(c)};await say("en"+c.id,...trS(tr),"s_book");if(me===run_&&c.id<8&&C.slice(0,8).every(solved))await say("s_final")}else await say("s_setdone",...trS(tr),...(S.dn===8?["s_night"]:[]))}

// ---------- 1 追大盜（認字） ----------
// 騎車從後面追：大盜沿路掉字 → 看字變身 → 三條路選一條衝過去 → 最後搶回袋子
const ani=(e,f,ms,o={})=>{if(FAST||!e.animate){return Promise.resolve()}const a=e.animate(f,{duration:ms,fill:"forwards",easing:"ease-out",...o});return Promise.race([a.finished.catch(()=>{}),wait(ms+250)])};
const whoosh=(up=1)=>{if(!AC||FAST)return;const t=AC.currentTime,n=AC.sampleRate*.7|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();s.buffer=b;f.type="bandpass";f.Q.value=1.4;f.frequency.setValueAtTime(up?300:1400,t);f.frequency.exponentialRampToValueAtTime(up?2600:200,t+.45);a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.22,t+.12);a.gain.exponentialRampToValueAtTime(.001,t+.65);s.connect(f).connect(a).connect(AC.destination);s.start(t)};
const spr=n=>im3("p_"+n);

function ride(G,c,n,lv){const {alive}=G;app.style.setProperty("--c",c.col);mset("chase");
 app.innerHTML=`<div class="play"><div class="bar"><button class="rnd" id="bk" aria-label="離開">${I.back}</button><div class="tiles">${"<span></span>".repeat(n)}</div><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><div class="stage" id="st"><div id="chase"><canvas id="cv"></canvas><div id="thief">${THS(c.id,lv)}</div><div id="gate"></div><div id="rider">${OXB(c,lv)}</div><canvas id="fx"></canvas><div id="bann"></div></div></div></div>`;
 $("#bk").onclick=G.back;$("#sp").onclick=()=>again();
 const T=ROAD[c.id][lv],f=$("#chase"),cv=$("#cv"),fx=$("#fx"),g=cv.getContext("2d"),x2=fx.getContext("2d"),TE=$("#thief"),RE=$("#rider"),GE=$("#gate"),BE=$("#bann"),farI=im3("far"+T.i),roofI=T.roof?im3("roof"+T.i):null,strip3=(im,k,y)=>{const sc=Math.max(W*1.3/im.width,hy*k/im.height),w=im.width*sc,h=im.height*sc;g.drawImage(im,W/2-w/2-(R.cam*.05+R.cv*.09)*W,y(h),w,h)};
 let W,H,hy,by,L,cw,rh,th;const HS=.62;// 牌子停下來等的位置
 const size=()=>{W=f.clientWidth;H=f.clientHeight;const q=Math.min(devicePixelRatio||1,2);for(const e of[cv,fx]){e.width=W*q;e.height=H*q;e.getContext("2d").setTransform(q,0,0,q,0,0)}
  const wide=W>H;hy=H*(wide?.32:.33);by=H*(wide?.93:.86);L=Math.min(W*.52,H*(wide?.62:.5));cw=L*HS*.94;rh=Math.min(H*.33,W*.46);th=Math.min(H*.5,W*.72);
  RE.style.width=rh*160/215+"px";RE.style.height=rh+"px";TE.style.width=th*200/180+"px";TE.style.height=th+"px";f.style.setProperty("--cw",cw+"px");f.style.setProperty("--bh",Math.min(H*.2,W*.36,170)+"px")};size();
 const ro=new ResizeObserver(size);ro.observe(f);
 const R={kd:"ride",v:3,vt:3,nan:[],x:0,tx:0,cam:0,ts:.42,tt:.42,tx0:0,peek:0,gate:null,dist:0,stars:[],parts:[],got:0,spin:0,shake:0,hop:0,sx:0,cv:0,ct:0,cn:2};
 const X=(lane,s)=>W/2+(lane-R.cam*.35)*L*s+(s<1?R.cv*W*.3*(1-s)*(1-s):0),Y=s=>hy+(by-hy)*s;
 const SS=[1.6,1.2,1,.85,.7,.58,.47,.38,.3,.24,.18,.13,.09,.05,.02];
 const props=[];for(let i=0;i<16;i++)props.push({d:1+i*.85,x:(i%2?1:-1)*(1.95+Math.random()*1.3),k:T.props[i%T.props.length],h:.8+Math.random()*.45});
 const burst=(x,y,n,cols,sp=1)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(90+Math.random()*320)*sp;R.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-140*sp,t:0,l:.5+Math.random()*.5,c:pick(cols),r:4+Math.random()*7,a:Math.random()*6})}};
 const road=()=>{// 天空、遠景
  g.fillStyle=T.sky;g.fillRect(0,0,W,hy+2);{const sg=g.createLinearGradient(0,0,0,hy);sg.addColorStop(0,"#0000");sg.addColorStop(1,"#ffffff3a");g.fillStyle=sg;g.fillRect(0,0,W,hy+2)}if(T.dots){g.fillStyle="#fff";for(let i=0;i<40;i++){g.globalAlpha=.35+(i%5)*.12;g.fillRect((i*137.5)%W,(i*61.7)%hy,2+i%2,2+i%2)}g.globalAlpha=1}
  if(T.ray){g.fillStyle="#fff";g.globalAlpha=.13;for(let i=0;i<5;i++){const x=W*(.1+i*.2)+Math.sin(t*.4+i)*20;g.beginPath();g.moveTo(x,0);g.lineTo(x+W*.05,0);g.lineTo(x-W*.02,hy);g.lineTo(x-W*.12,hy);g.fill()}g.globalAlpha=1}
  for(const k of T.sk||[])SKY[k](g,W,H,hy,T,t);
  const o=-(R.cam*.05+R.cv*.09)*W;if(farI.ok)strip3(farI,.6,h=>hy+2-h*.972);else{g.fillStyle=T.fc;g.beginPath();FAR[T.far](g,W,H,hy+2,o,T);g.fill()}
  if(T.roof&&roofI.ok)strip3(roofI,.4,h=>-h*.1);else if(T.roof){g.fillStyle=T.fc;g.beginPath();g.moveTo(0,0);for(let i=0;i<=9;i++)g.lineTo((i+.5)*W/9+o,i%2?H*.02:H*(.07+(i*31%40)/600)),g.lineTo((i+1)*W/9+o,0);g.fill()}
  // 地面橫紋＋會轉彎的路
  g.fillStyle=T.g1;g.fillRect(0,hy,W,H-hy);const B=1.1,ph=R.dist%(B*2);
  const bands=fn=>{for(let k=9;k>=0;k--){const a=k*B*2-ph+.55,b=a+B;if(b>=.62)fn(Math.max(a,.62),b)}};
  bands((a,b)=>{const y1=Y(1/a),y2=Y(1/b);g.fillStyle=T.g2;g.fillRect(0,y2,W,y1-y2)});
  const strip=(l,r,col)=>{g.fillStyle=col;g.beginPath();for(const s of SS)g.lineTo(X(l,s),Y(s));for(let i=SS.length;i--;)g.lineTo(X(r,SS[i]),Y(SS[i]));g.fill()};
  const q=(l,r,s1,s2)=>{g.moveTo(X(l,s1),Y(s1));g.lineTo(X(r,s1),Y(s1));g.lineTo(X(r,s2),Y(s2));g.lineTo(X(l,s2),Y(s2))};
  strip(-1.72,1.72,T.edge);strip(-1.6,1.6,T.road);if(T.rb)T.rb.forEach((c,i)=>strip(-1.6+i*1.067,-.533+i*1.067,c));
  if(!T.rb){g.fillStyle=T.road2;g.beginPath();bands((a,b)=>q(-1.6,1.6,1/a,1/b));g.fill()}
  if(T.rail){g.fillStyle=T.edge;g.globalAlpha=.45;g.beginPath();for(let k=26;k>=0;k--){const a=k*.55-R.dist%.55+.62;q(-1.35,1.35,1/a,1/(a+.13))}g.fill();g.globalAlpha=1;for(const l of[-1,0,1])for(const d of[-.27,.27])strip(l+d-.028,l+d+.028,T.line)}
  else{g.fillStyle=T.line;g.beginPath();bands((a,b)=>{for(const l of[-.53,.53])q(l-.035,l+.035,1/a,1/(a+(b-a)*.62))});g.fill()}
  strip(-1.72,-1.66,"#ffffff59");strip(1.6,1.66,"#ffffff59");strip(-1.6,-1.5,"#0000001c");strip(1.66,1.72,"#0000001c");
  {const hz=g.createLinearGradient(0,hy,0,hy+(by-hy)*.45);hz.addColorStop(0,T.sky+"b0");hz.addColorStop(1,T.sky+"00");g.fillStyle=hz;g.fillRect(0,hy,W,(by-hy)*.45)}};
 const ds=(im,lane,d,h,lift=0)=>{if(!im.ok)return;const s=1/d,z=h*L*s;g.globalAlpha=Math.min(1,Math.max(0,(13-d)/3));g.drawImage(im,X(lane,s)-z/2,Y(s)-z*(.94+lift),z,z);g.globalAlpha=1};
 const starI=spr("star"),banI=im3("g_banana");
 const slip=async()=>{R.v=1.4;R.sx=1;whoosh(0);beep([[500,0,.1],[300,.08,.2]]);for(let i=0;i<=24&&!FAST;i++){R.spin=i*30;await wait(28)}R.spin=0};
 let last=performance.now(),t=0;
 const fr=now=>{if(!f.isConnected){ro.disconnect();return}requestAnimationFrame(fr);let dt=Math.min(.05,(now-last)/1000);last=now;if(FAST)dt=.25;t+=dt;
  const G0=R.gate;
  if(G0&&G0.on){if(G0.pick)R.v+=(9-R.v)*Math.min(1,dt*7);else R.v=Math.min(7.5,Math.max(0,(G0.d-1/HS)*2.4));G0.d-=R.v*dt;if(G0.pick&&G0.d<=1.12){G0.on=false;G0.pass()}}
  else R.v+=(R.vt-R.v)*Math.min(1,dt*2.6);
  R.dist+=R.v*dt;R.x+=(R.tx-R.x)*Math.min(1,dt*9);R.cam+=((G0&&G0.on&&!G0.pick?0:R.x)-R.cam)*Math.min(1,dt*4);R.ts+=(R.tt-R.ts)*Math.min(1,dt*2.4);R.sx*=Math.pow(.02,dt);
  if(G0)R.ct=0;else if((R.cn-=dt)<0){R.cn=2+Math.random()*2.5;R.ct=pick([-1,-.6,.6,1])}R.cv+=(R.ct-R.cv)*Math.min(1,dt*(G0?2.4:1.1));
  road();for(const p of props){p.d-=R.v*dt;if(p.d<.62){p.d+=13.6;p.k=pick(T.props);p.x=(Math.random()<.5?1:-1)*(1.95+Math.random()*1.3)}}
  props.sort((a,b)=>b.d-a.d);for(const p of props)ds(spr(p.k),p.x,p.d,p.h*(T.size?.[p.k]||1)*(PSZ[p.k]||1),T.float?.includes(p.k)?.5+Math.sin(t*2+p.x)*.2:0);
  if(T.fx){FX[T.fx](g,W,H,t);g.globalAlpha=1}
  for(const s of R.stars){s.d-=R.v*dt;if(!s.hit&&s.d<1.12&&s.d>.7&&Math.abs(s.x-R.x)<.5){s.hit=1;R.got++;beep([[880+R.got%5*110,0,.12]]);burst(X(s.x,1),Y(1)-rh*.5,7,["#ffcf4d","#fff"],.6)}if(!s.hit&&s.d>.86)ds(starI,s.x,s.d,.42,.35+Math.sin(t*5+s.d)*.12)}R.stars=R.stars.filter(s=>!s.hit&&s.d>.6);
  for(const s of R.nan){s.d-=R.v*dt;if(!s.hit&&s.d<1.1&&s.d>.75&&Math.abs(s.x-R.x)<.45){s.hit=1;slip()}if(!s.hit&&s.d>.8)ds(banI,s.x,s.d,.46,0)}R.nan=R.nan.filter(s=>!s.hit&&s.d>.6);
  // 大盜：平常左右亂跑；有牌子時躲在牌子後面探頭
  const wob=R.lock?0:Math.sin(t*1.3)*.62;R.tx0+=((R.peek?R.pl:wob)-R.tx0)*Math.min(1,dt*4);const ps=R.peek?.34:R.ts,ty=(R.peek?Math.min(Y(HS)-cw*.72,Y(.34)):Y(ps))-Math.abs(Math.sin(t*(R.lock?4:9)))*10*ps;
  TE.style.transform=`translate(${X(R.tx0*(R.peek?HS/.34:1),ps)-th*.555}px,${ty-th}px) scale(${ps})`;
  // 牌子
  if(G0){const s=1/Math.max(.45,G0.d);for(const k of G0.cards){if(k.fly)continue;k.e.style.transform=`translate(${X(k.x,s)-cw/2}px,${Y(s)-cw*(k.p?.86:1)-cw*.16}px) scale(${s/HS})`;k.e.style.opacity=G0.won?0:G0.on||G0.pick?Math.min(1,(9.5-G0.d)*.8):0}}
  // 小牛
  const lean=(R.tx-R.x)*16+R.sx*Math.sin(t*30)*14,b=Math.sin(t*(R.v>.4?22:9))*(R.v>.4?2:1.2);const rx=Math.max(rh*.27,Math.min(W-rh*.27,X(R.x*.86,1)));RE.style.transform=`translate(${rx-rh*.372+(R.sx*Math.sin(t*40)*10)}px,${Math.min(H-4,Y(1)+rh*.2)-rh+b-R.hop}px) rotate(${lean}deg) scaleX(${Math.cos(R.spin/57.3).toFixed(3)})`;
  if(R.v>.8&&!FAST&&Math.random()<R.v*.05)R.parts.push({x:X(R.x*.86,1)+(Math.random()-.5)*rh*.3,y:Math.min(H-4,Y(1)+rh*.2)-6,vx:(Math.random()-.5)*90,vy:-30-Math.random()*50,t:0,l:.45,c:T.dust,r:5+Math.random()*6,o:1});
  x2.clearRect(0,0,W,H);if(R.v>6.2){x2.strokeStyle="#fff";x2.lineWidth=3;x2.globalAlpha=Math.min(.6,(R.v-6.2)*.25);x2.beginPath();for(let i=0;i<16;i++){const a=i*.393+(t*7|0)*.7,r1=Math.max(W,H)*(.36+(i*7%5)*.04),r2=r1+90;x2.moveTo(W/2+Math.cos(a)*r1,hy+H*.12+Math.sin(a)*r1);x2.lineTo(W/2+Math.cos(a)*r2,hy+H*.12+Math.sin(a)*r2)}x2.stroke();x2.globalAlpha=1}
  for(const p of R.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.o)p.vy+=620*dt;const k=1-p.t/p.l;if(k<=0)continue;x2.globalAlpha=p.o?k*.55:Math.min(1,k*2);x2.fillStyle=p.c;x2.beginPath();if(p.o)x2.arc(p.x,p.y,p.r*(1.8-k),0,7);else{const a=p.a+p.t*8;for(let i=0;i<10;i++){const r=i%2?p.r*.5:p.r*1.25;x2.lineTo(p.x+Math.cos(a+i*.628)*r,p.y+Math.sin(a+i*.628)*r)}}x2.fill()}x2.globalAlpha=1;R.parts=R.parts.filter(p=>p.t<p.l)};
 requestAnimationFrame(fr);
 // 操作：點路就換過去；點牌子就衝過去
 const lane=e=>{const r=f.getBoundingClientRect(),v=(e.clientX-r.left-W/2)/(L*.8);return R.gate?.cards.length===2?(v<0?-.62:.62):Math.max(-1,Math.min(1,Math.round(v)))};
 let dn=false;f.onpointerdown=e=>{if(e.target.closest("#bann,#thief.hot,.drop"))return;const k=e.target.closest(".gc");if(k&&R.gate){R.go(k.dataset.o);return}dn=true;if(!R.lock)R.tx=lane(e)};f.onpointermove=e=>{if(dn&&!R.lock)R.tx=lane(e)};f.onpointerup=f.onpointercancel=()=>dn=false;
 const kd=e=>{if(!f.isConnected){removeEventListener("keydown",kd);return}const d={ArrowLeft:-1,ArrowRight:1}[e.key],k=R.gate?.cards;if(d){if(k?.length===2)R.tx=d*.62;else R.tx=Math.max(-1,Math.min(1,Math.round(R.tx)+d))}else if((e.key==="ArrowUp"||e.key===" ")&&k){e.preventDefault();R.go(k.slice().sort((a,b)=>Math.abs(a.x-R.tx)-Math.abs(b.x-R.tx))[0].o)}};addEventListener("keydown",kd);
 R.go=o=>{const q=R.gate;if(!q||!q.on||q.pick||q.d>4.2)return;const k=q.cards.find(k=>k.o===o);if(!k||k.dim)return;q.pick=k;R.tx=k.x;k.e.classList.add("go");whoosh()};

 // 一道牌子：直到選對為止。echo=剛學完馬上試一次，不列入成績
 // q0：ans 正解、os 選項、card(o) 牌面、pic 牌面是圖、bann 上方提示、Q 題目語音、wrong(o) 選錯時說的、re 再出發時說的、after 過關後說的、first(ok,o) 第一次作答、echo 不計分
 R.gateQ=async q0=>{alive();const {ans,os}=q0,xs=os.length===2?[-.62,.62]:[-1,0,1];if(os.length===2&&!R.tx)R.tx=-.62;
  GE.innerHTML=os.map(o=>`<div class="gc ${q0.pic?"p":""}" data-o="${o}"><div class="fc">${q0.card(o)}</div></div>`).join("");
  const q=R.gate={d:9,on:true,pick:null,ans,cards:os.map((o,i)=>({o,x:xs[i],p:!!q0.pic,e:GE.children[i]}))};
  BE.innerHTML=q0.bann;BE.className="on";
  R.peek=1;R.pl=pick([-.95,.95]);if(os.length===2)R.pl*=.62;
  const Q=q0.Q;again=()=>say(...Q);BE.firstChild.onclick=again;
  const tip=!S.seen.steer;if(tip)S.seen.steer=1;say(...Q,...(tip?["s_steer"]:[]));
  K.ans=()=>{q.d=Math.min(q.d,3);R.go(ans)};K.bad=()=>{q.d=Math.min(q.d,3);const k=q.cards.find(k=>k.o!==ans&&!k.dim);if(k)R.go(k.o)};
  let tries=0;for(;;){await new Promise(r=>q.pass=r);alive();const k=q.pick,o=k.o,px=X(k.x,1),py=Y(1)-cw*.7;
   if(o===ans){if(!tries)q0.first?.(true);ding();burst(px,py,26,["#ffcf4d","#fff","#8fdcc8",c.col]);k.fly=1;q.won=1;GE.style.zIndex=5;q.cards.forEach(z=>z!==k&&(z.e.style.opacity=0));BE.className="";
    ani(k.e,[{transform:`translate(${px-cw/2}px,${py-cw/2}px) scale(1.35)`,opacity:1},{transform:`translate(${W/2-cw/2}px,${H*.14}px) scale(1.1)`,opacity:1,offset:.75},{transform:`translate(${W/2-cw/2}px,${H*.02}px) scale(.3)`,opacity:0}],1500);
    R.v=8.5;R.vt=4.2;R.peek=0;R.tt=Math.min(.86,R.tt+R.step);R.hop=0;break}
   if(!tries){q0.first?.(false,o);if(!q0.echo)G.bad()}tries++;buzz();whoosh(0);burst(px,py,14,["#8d7460","#6b5548"],.7);q.cards.forEach(z=>z.e.style.opacity=0);R.v=1.2;R.vt=1;R.sx=1;R.tt=Math.max(.3,R.tt-.05);
   (async()=>{for(let i=0;i<=24&&!FAST;i++){R.spin=i*30;await wait(28)}R.spin=0})();
   await say(...q0.wrong(o));alive();k.dim=1;k.e.classList.remove("go");k.e.classList.add("dim");if(tries>=2)q.cards.find(z=>z.o===ans).e.classList.add("hint");q.pick=null;q.d=6;q.on=true;say(...q0.re)}
  // 衝過去之後：撿星星、聽一次
  const sl=shuf([-1,0,1]);for(let i=0;i<6;i++)R.stars.push({x:sl[i<3?0:1],d:4.4+i*.95});
  // 每兩道牌子，大盜會丟一根香蕉皮：不騎上去就好，騎到只是打滑，不扣分
  const nb=!FAST&&R.n%2===1&&!q0.echo,n1=nb&&!S.seen.ban;if(nb){R.nan.push({x:sl[2],d:n1?13:8.5});S.seen.ban=1}
  await Promise.all([say(...q0.after,...(n1?["s_banana"]:[])),wait(n1?3000:2300)]);alive();R.n=(R.n||0)+1;R.gate=null;GE.innerHTML="";GE.style.zIndex="";BE.innerHTML=""};
 R.ask=mkAsk(R);
 // 大盜掉了一個字：飛過來、變身、念出來
 R.drop=async(ch,i)=>{alive();R.vt=1.1;R.peek=0;await card(f,ch,i,alive,X(R.tx0,R.ts)-W/2,Y(R.ts)-th*R.ts*.5-H/2,X(R.x,1)-W/2,H*.32,i===0?["s_drop"]:i===1?["s_drop2"]:0);R.vt=3.4};

 // 追上了：點大盜，搶回袋子
 R.grab=async set=>{alive();R.peek=0;R.lock=1;R.tx=0;R.tt=.8;R.vt=4.6;await wait(900);alive();TE.classList.add("hot");
  let r1;const tap=new Promise(r=>r1=r);TE.onpointerdown=r1;K.ans=K.nx=r1;again=()=>say("s_grab");say("s_th2",150,"s_grab");await Promise.race([tap,wait(FAST?200:9000)]);alive();TE.classList.remove("hot");stop();whoosh();
  for(let i=1;i<=8&&!FAST;i++){R.hop=Math.sin(i/8*3.14)*H*.12;R.v=8;await wait(26)}R.hop=0;
  const tx=X(R.tx0,R.ts),tY=Y(R.ts)-th*R.ts*.6;burst(tx,tY,40,["#ffcf4d","#fff","#e4572e","#8fdcc8"],1.4);fan();R.v=2;R.vt=2;$(".sack",TE)?.remove();
  ani(TE.firstElementChild,[{transform:"none"},{transform:"translateY(-60%) rotate(900deg) scale(.1)",opacity:0}],1300);await loot(f,c,lv,set,burst,alive,tx,tY)};
 R.tile=(i,ch)=>{const s=document.querySelectorAll(".tiles span")[i];if(s){s.textContent=ch;s.className="on"+(ch.length>1?" w":"")}};
 K.R=R;return R}

async function findStage(G,set,k){const {c,alive}=G,n=set.length,kd=kind(c,"f"+k);if(kd==="flip")return flipStage(G,set);const R=mk(kd,G,c,n,k);R.step=.44/(n*2);
 const wide=known(c),ord=shuf(set);
 R.tt=R.ts=.8;R.lock=1;const pk=c.pk?`pk${c.pk[k][0]}_${c.pk[k][1]}`:`pk${c.id}_${k}`;again=()=>say(pk);
 await say(...(R.hi||S.seen.chase?["s_th1"]:["s_chase","s_th1"]),120,pk,...(R.hi||[]));if(!R.hi)S.seen.chase=1;alive();R.lock=0;R.tt=.36;whoosh(0);await wait(500);
 for(const [i,ch] of ord.entries()){await R.drop(ch,i);await wait(250);
  // 剛認識就試一次，再加一個前面學過的一起比
  const seen=ord.slice(0,i).concat(wide);await R.ask(ch,"a",opts(ch,seen.length?seen:set,seen.length?seen:set,i?3:2,0).slice(0,3),true)}
 if(!R.hi)await say("s_near");alive();
  const pool=wide.concat(set);
 for(const [i,ch] of shuf(set).entries()){const pics=set.concat(pool).filter(x=>CH[x].p&&x!==ch&&!clash(x,ch)),ty=CH[ch].p&&new Set(pics.map(x=>CH[x].p)).size>=2?pick(["c","d","a"]):"a";
  const m=Math.max(3,R.max||3),last=i===n-1&&!R.hi&&n>2,os=ty==="a"||last?opts(ch,set,pool,m,1):optsP(ch,pics,m);
   // 追車的最後一題：大盜分身，拿對的字的才是真的
   if(last){R.cl=1;await say("s_clone");alive()}
   await R.ask(ch,last||os.length<3?"a":ty,os.length<3?opts(ch,set,pool,3,1):os);R.cl=0;R.tile(i,ch);save()}
 await R.grab(set);save()}
const known=c=>Object.keys(CH).filter(x=>!CH[x].x&&CH[x].c<c.id&&S.box[x]);
const opts=(ch,set,pool,n,hard)=>{const s=new Set([ch]);if(hard)for(const x of shuf(near(ch).filter(x=>pool.includes(x))).slice(0,2))s.add(x);for(const x of shuf(set))if(s.size<n)s.add(x);for(const x of shuf(pool))if(s.size<n)s.add(x);return shuf([...s])};
const optsP=(ch,pics,n)=>{const s=[ch];for(const x of shuf(pics))if(s.length<n&&!s.includes(x)&&s.every(y=>!clash(x,y)))s.push(x);return shuf(s)};
// a 聽音選字；c 看字選圖；d 看圖選字
async function ask(G,st,ty,ch,os){G.alive();const lab=ty==="c"?os.map(o=>`<button class="sus p" data-o="${o}">${pic(CH[o].p)}</button>`):os.map(o=>`<button class="sus" data-o="${o}">${o}</button>`);
 st.innerHTML=`${ty==="a"?`<button class="spk pulse" id="sk" aria-label="再聽一次">${I.spk}</button>`:ty==="c"?`<button class="target c" id="sk">${ch}</button>`:`<div class="target">${pic(CH[ch].p)}</div>`}<div class="line l${os.length}">${lab.join("")}</div>`;
 const q=ty==="a"?["s_which","c_"+ch,250,"w_"+ch]:ty==="c"?["s_pic"]:["s_pic2"];again=()=>say(...q);if($("#sk"))$("#sk").onclick=again;say(...q);
 K.ans=()=>$(`[data-o="${ch}"]`,st)?.click();K.bad=()=>$(`.sus:not([data-o="${ch}"]):not(.dim)`,st)?.click();
 let tries=0,lock=false;await new Promise(done=>{$(".line",st).onclick=async e=>{const b=e.target.closest(".sus");if(!b||lock||b.classList.contains("dim"))return;const o=b.dataset.o;
  if(o===ch){lock=true;if(!tries)mark(ch,true);b.classList.add("ok");st.querySelectorAll(".sus").forEach(x=>x!==b&&x.classList.add("dim"));ding();await say("c_"+ch,...(ty==="a"?[]:["w_"+ch]));await wait(250);done()}
  else{lock=true;if(!tries){mark(ch,false,o);G.bad()}tries++;buzz();b.classList.add("bad");await wait(380);if(!b.isConnected)return;b.classList.add("dim");lock=false;
   if(tries>=2)$(`[data-o="${ch}"]`,st)?.classList.add("hint");await say("s_thisis","c_"+o,300,...(ty==="a"?["s_which","c_"+ch]:ty==="c"?["c_"+ch,"w_"+ch]:[]))}}});G.alive()}

// 取樣、平滑
const rs=(f,n=22)=>{const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1]||1e-6,o=[];for(let k=0,i=1;k<n;k++){const t=T*k/(n-1);while(i<p.length-1&&L[i]<t)i++;const u=(t-L[i-1])/((L[i]-L[i-1])||1);o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u])}return o};
const dd=p=>{let s=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;for(let i=1;i<p.length-1;i++)s+=`Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0]+p[i+1][0])/2).toFixed(1)} ${((p[i][1]+p[i+1][1])/2).toFixed(1)}`;const l=p[p.length-1];return s+`L${l[0].toFixed(1)} ${l[1].toFixed(1)}`};

// ---------- 2 拼部件 ----------
let PART={},STROKE={};const PC=["#e4572e","#1b76b8"];
async function buildStage(G,list){const {c,alive}=G,st=shell(list.length,c.col);$("#bk").onclick=G.back;let first=true;
 const src=Object.keys(CT.parts).filter(k=>CT.parts[k]&&(CH[k].c<=c.id));
 for(const [qi,ch] of shuf(list).entries()){alive();dot(qi);const [ty,a,b]=CT.parts[ch],P=PART[ch].p,d=CH[ch];
  // 干擾：同一個位置、別的部件
  const dis=q=>{const o=shuf(src.concat(Object.keys(CT.parts))).find(k=>k!==ch&&CT.parts[k][0]===ty&&CT.parts[k][1+q]!==a&&CT.parts[k][1+q]!==b)||shuf(Object.keys(CT.parts)).find(k=>CT.parts[k][0]!=="in"&&CT.parts[k][1+q]!==a&&CT.parts[k][1+q]!==b);return {q,k:o,n:CT.parts[o][1+q],g:PART[o].p[q]}};
  const pcs=shuf([{q:0,k:ch,n:a,g:P[0],ok:1},{q:1,k:ch,n:b,g:P[1],ok:1},dis(0),dis(1)]);
  st.innerHTML=`<div class="bprow">${d.p?`<div class="pbox">${pic(d.p)}</div>`:`<div class="word">${[...d.w].map(x=>x===ch?"？":x).join("")}</div>`}<div class="frame"><svg viewBox="-50 -930 1100 1100"><g transform="scale(1,-1)" id="fr"></g></svg></div></div><div class="pcs">${pcs.map((p,i)=>{const [x0,y0,x1,y1]=p.g.b,s=Math.max(x1-x0,y1-y0)*1.08,cx=(x0+x1)/2,cy=(y0+y1)/2;return `<button class="pc" data-i="${i}"><svg viewBox="${cx-s/2} ${-cy-s/2} ${s} ${s}"><path transform="scale(1,-1)" d="${p.g.d}" fill="${PC[p.q]}"/></svg></button>`}).join("")}</div>`;
  const slot=[null,null],fr=$("#fr",st);
  const paint=(done)=>{fr.innerHTML=[0,1].map(q=>{const [x0,y0,x1,y1]=P[q].b,s=slot[q];if(!s)return `<rect x="${x0-18}" y="${y0-18}" width="${x1-x0+36}" height="${y1-y0+36}" rx="40" fill="${PC[q]}" fill-opacity=".1" stroke="${PC[q]}" stroke-width="9" stroke-dasharray="30 24"/>`;
   const g=pcs[s-1].g,[a0,b0,a1,b1]=g.b,fit=pcs[s-1].ok?"":`transform="translate(${x0} ${y0}) scale(${(x1-x0)/(a1-a0)} ${(y1-y0)/(b1-b0)}) translate(${-a0} ${-b0})"`;return `<path ${fit} d="${g.d}" fill="${done?"#1d2b2f":PC[q]}"/>`}).join("")};paint();
  const q0=first?["s_build","c_"+ch,"w_"+ch]:["c_"+ch,250,"w_"+ch];first=false;again=()=>say("c_"+ch,250,"w_"+ch);say(...q0);
  let tries=0,lock=false,res;const fin=new Promise(r=>res=r);
  const use=async i=>{if(lock)return;const p=pcs[i],B=st.querySelectorAll(".pc");if(slot[p.q]===i+1){slot[p.q]=null;B[i].classList.remove("used");paint();return}
   if(slot[p.q])B[slot[p.q]-1].classList.remove("used");slot[p.q]=i+1;B[i].classList.add("used");paint();snap();
   if(!(slot[0]&&slot[1])){say(partV(p.n));return}
   lock=true;const x=pcs[slot[0]-1],y=pcs[slot[1]-1];
   if(x.ok&&y.ok){await wait(350);if(!tries)mark(ch,true);paint(1);fr.closest(".frame").classList.add("ok");ding();await say("p_"+ch);await wait(500);res()}
   else{if(!tries){G.bad();mark(ch,false)}tries++;await wait(300);buzz();fr.closest(".frame").classList.add("bad");const real=Object.keys(CT.parts).find(k=>CT.parts[k][1]===x.n&&CT.parts[k][2]===y.n);
    await say(...(real?["s_thisis","c_"+real,"w_"+real]:[]),"s_again","c_"+ch);if(!st.isConnected)return;fr.closest(".frame").classList.remove("bad");for(const q of[0,1])if(!pcs[slot[q]-1].ok){B[slot[q]-1].classList.remove("used");slot[q]=null}paint();if(tries>=2)B.forEach((e,k)=>pcs[k].ok&&!slot[pcs[k].q]&&e.classList.add("hint"));lock=false}};
  K.ans=()=>{const i=pcs.findIndex((p,k)=>p.ok&&!slot[p.q]);if(i>=0)use(i)};K.bad=()=>{const i=pcs.findIndex(p=>!p.ok&&!slot[p.q]);if(i>=0)use(i)};
  // 點一下或拖過去都可以
  $(".pcs",st).onpointerdown=e=>{const b=e.target.closest(".pc");if(!b)return;const i=+b.dataset.i,x=e.clientX,y=e.clientY;let m=false;try{b.setPointerCapture(e.pointerId)}catch{}
   b.onpointermove=v=>{if(Math.hypot(v.clientX-x,v.clientY-y)>8)m=true;if(m)b.style.transform=`translate(${v.clientX-x}px,${v.clientY-y}px) scale(1.1)`};
   b.onpointerup=v=>{b.onpointermove=b.onpointerup=b.onpointercancel=null;b.style.transform="";const r=$(".frame",st).getBoundingClientRect();if(!m||(v.clientX>r.left-40&&v.clientX<r.right+40&&v.clientY>r.top-40&&v.clientY<r.bottom+40))use(i)};b.onpointercancel=()=>{b.onpointermove=b.onpointerup=null;b.style.transform=""}};
  await fin;alive()}
 dot(list.length)}
const partV=n=>VI["k_"+n]?"k_"+n:"c_"+n;

// ---------- 3 描字：第一次有箭頭，第二次自己寫 ----------
async function traceStage(G,list,only){const T=bag("tr"),nt=only?list.length:list.length*2+1;const {c,alive}=G,st=shell(nt,c.col);$("#bk").onclick=G.back;let qi=0;
 for(const ch of list){const M=STROKE[ch].map(s=>rs(s,26));
  for(const pass of only?[3]:ch===list[list.length-1]?[1,2,3]:[1,2]){alive();dot(qi++);st.innerHTML=`${pass===3?`<div class="memo"><span class="word">${[...CH[ch].w].map(x=>x===ch?"？":x).join("")}</span>${zyH(CH[ch].zy)}</div>`:""}<div class="pad ${pass===3?"m":""}"><svg viewBox="0 0 100 100"></svg></div>`;const pad=$(".pad",st),sv=$("svg",pad);
   const grid='<path d="M50 3V97M3 50H97" stroke="#e9b7a8" stroke-width=".6" stroke-dasharray="3 2.500"/><rect x="3" y="3" width="94" height="94" rx="4" fill="none" stroke="#e9b7a8" stroke-width=".9"/>';
   let s=0,p=0,hint=pass===1,dn=false,last=Date.now(),wrong=0,res;const fin=new Promise(r=>res=r);
   const draw=()=>{const cur=M[s];let h=grid+M.map((m,i)=>pass===3&&i>=s?"":`<path d="${dd(m)}" fill="none" stroke="${i<s?"#1d2b2f":pass===1?"#e3ddd0":"#f1ece1"}" stroke-width="${i<s?8:8.500}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
    if(cur){if(hint)h+=`<path d="${dd(cur)}" fill="none" stroke="#ffcf4d" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/>`;if(p>0)h+=`<path d="${dd(cur.slice(0,Math.max(2,p+1)))}" fill="none" stroke="#1d2b2f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
     if(hint){const a=cur[p],k=cur[Math.min(p+4,25)],e=cur[25],b=cur[21],an=Math.atan2(e[1]-b[1],e[0]-b[0])*180/Math.PI;h+=`<g transform="translate(${e[0]} ${e[1]}) rotate(${an})"><path d="M-4-4.500L3 0L-4 4.500" fill="none" stroke="#e4572e" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="${a[0]}" cy="${a[1]}" r="5.200" fill="#e4572e"/><text x="${a[0]}" y="${a[1]+2.500}" font-size="7" fill="#fff" text-anchor="middle">${s+1}</text>`}}
    sv.innerHTML=h};draw();
   again=()=>say("c_"+ch,250,"w_"+ch);if(pass!==2)say(...(pass===3?(only&&qi>1?[]:["s_memo"]):qi===1?["s_trace"]:[]),"c_"+ch,250,"w_"+ch);
   const at=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
   const go=([x,y])=>{if(s>=M.length)return;last=Date.now();const m=M[s];let best=-1;for(let k=p;k<=Math.min(25,p+6);k++)if(Math.hypot(m[k][0]-x,m[k][1]-y)<11)best=k;if(best>p||(best===p&&p===0)){p=Math.max(best,p);if(p>=24){tick();s++;p=0;if(pass>1)hint=false;dn=false;if(s>=M.length){draw();res();return}}draw()}};
   pad.onpointerdown=e=>{dn=true;try{pad.setPointerCapture(e.pointerId)}catch{}const q=at(e);if(pass>1&&!hint&&p===0&&Math.hypot(M[s][0][0]-q[0],M[s][0][1]-q[1])>17){if(++wrong>=2){hint=true;wrong=0}else beep([[300,0,.1]]);draw()}go(q)};
   pad.onpointermove=e=>{if(!dn)return;(e.getCoalescedEvents?.()||[e]).forEach(v=>dn&&go(at(v)));if(!e.getCoalescedEvents?.().length)go(at(e))};pad.onpointerup=pad.onpointercancel=()=>dn=false;
   const tm=setInterval(()=>{if(!pad.isConnected)return clearInterval(tm);if(pass>1&&!hint&&Date.now()-last>(pass===3?8000:5000)){hint=true;draw()}},700);
   K.ans=()=>{if(s<M.length){for(const q of M[s].slice())go(q)}};
   await fin;clearInterval(tm);pad.classList.add("ok");ding();if(pass===2||only){T[ch]=(T[ch]||0)+1;save()}await say("c_"+ch,...(pass>1?["w_"+ch]:[]));await wait(250);alive()}}
 dot(qi)}

// ---------- 4 讀線索 ----------
const YES='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="31" fill="none" stroke="#2f9e5b" stroke-width="13"/></svg>',NO='<svg viewBox="0 0 100 100"><path d="M24 24L76 76M76 24L24 76" stroke="#e4572e" stroke-width="14" stroke-linecap="round"/></svg>';
async function readStage(G,list){const {c,alive}=G,st=shell(list.length,c.col),D=bag("rd"),oi=list.findIndex((it,i)=>i>0&&i<list.length-1&&CUT[it.r[0]]&&it.r[2]!==false);$("#bk").onclick=G.back;let tfSaid=0;
 for(const [i,it] of list.entries()){alive();dot(i);const r=it.r,tf=it.tf,txt=r[0],o=shuf([0,1,2]);const pos=.03+i*.15,top=`<div class="chase"><div id="cx" style="left:${pos*100}%">${OX()}</div><div id="tx" style="left:${Math.min(88,(pos+.5-.06*i)*100)}%">${TH("look")}</div></div>`;
   if(i===oi){await ordQ(G,st,txt,sceneOf(r[1]),`r${c.id}_${it.i}`,top);D[c.id+"_"+it.i]=(D[c.id+"_"+it.i]||0)+1;save();continue}
  st.innerHTML=top+`
  <div class="note ${txt.length>7?"long":""}">${[...txt].map(x=>x===" "?'<span class="sp"></span>':x==="，"?"<button disabled>，</button>":`<button data-ch="${x}">${x}${S.zy?zyH(CH[x].zy):""}</button>`).join("")}</div>`+
  (tf?`<div class="tfw"><div class="tfp">${sceneOf(r[1])}</div><div class="opts yn"><button class="opt" data-k="${r[2]?0:1}" aria-label="一樣">${YES}</button><button class="opt" data-k="${r[2]?1:0}" aria-label="不一樣">${NO}</button></div></div>`
     :`<div class="opts">${o.map(k=>`<button class="opt" data-k="${k}">${sceneOf(r[1+k])}</button>`).join("")}</div>`);
  const note=$(".note",st),bs=[...note.querySelectorAll("button")],vid=`r${c.id}_${it.i}`,ask=tf?"s_tf":c.id?"s_read":"s_read0";
  again=()=>say(ask);if(tf&&!tfSaid++)say("s_tf");else if(i===0)say(ask,...(S.seen.tap?[]:["s_tap"]));else stop();S.seen.tap=1;
  let helped=new Set(),tries=0,lock=false;note.onclick=e=>{const b=e.target.closest("[data-ch]");if(!b||lock)return;const x=b.dataset.ch;helped.add(x);bs.forEach(q=>q.classList.toggle("on",q===b));if(!b.querySelector(".zy"))b.insertAdjacentHTML("beforeend",zyH(CH[x].zy));say(VI["c_"+x]?"c_"+x:"w_"+x).then(()=>b.classList.remove("on"))};
  const aloud=async()=>{const D=(VI[vid]?.[2]||1.5)*1000;let on=true;const t0=performance.now();const fr=()=>{if(!on)return;const k=Math.min(bs.length-1,(performance.now()-t0-60)/(D-160)*bs.length|0);bs.forEach((b,q)=>b.classList.toggle("on",q===k));requestAnimationFrame(fr)};if(!FAST)fr();await say(vid);on=false;bs.forEach(b=>b.classList.remove("on"))};
  K.ans=()=>$('.opt[data-k="0"]',st)?.click();K.bad=()=>$('.opt:not([data-k="0"]):not(.dim)',st)?.click();
  await new Promise(done=>{$(".opts",st).onclick=async e=>{const b=e.target.closest(".opt");if(!b||lock||b.classList.contains("dim"))return;lock=true;
   if(b.dataset.k==="0"){b.classList.add("ok");st.querySelectorAll(".opt").forEach(x=>x!==b&&x.classList.add("dim"));ding();if(!tries)for(const x of new Set(txt.replace(/[ ，]/g,"")))if(!helped.has(x))mark(x,true);D[c.id+"_"+it.i]=(D[c.id+"_"+it.i]||0)+1;$("#cx").style.left=(pos+.15)*100+"%";if(tf)await say(r[2]?"s_tfy":"s_tfn");await aloud();if(i===list.length-1){if(c.id!==7){$("#tx").style.left="120%";await say("s_escape")}else{$("#tx").innerHTML=TH("sorry");await wait(900)}}else await praise();await wait(200);done()}
   else{if(!tries)G.bad();tries++;buzz();b.classList.add("bad");await wait(400);if(!b.isConnected)return;b.classList.add("dim");if(tries>=2||tf)await aloud();else await say("s_look");lock=false}}});alive()}
 dot(list.length)}
const sceneOf=o=>o.length>1||IC[o[0]]?row(o):scene(o[0]);

// ---------- 巡邏（間隔複習） ----------
async function patrol(){const me=++run_,alive=()=>{if(me!==run_)throw new Quit};const list=due().slice(0,8);if(!list.length)return home();
 const seen=C.filter(c=>jobs(c).some(j=>j[0]==="f"&&S.stars[key(c,j)])),c=pick(seen.length?seen:[C[0]]),lv=Math.random()*c.sets.length|0;
 const G={c,alive,bad(){},back:()=>{run_++;stop();save();home()}};
 try{const R=mk(pick(GK.filter(x=>x!=="flip"&&x!==S.lk)),G,c,list.length,lv);R.step=.44/list.length;
  let pool=Object.keys(S.box).filter(x=>CH[x]&&!CH[x].x);if(pool.length<3)pool=[...new Set(pool.concat(C[0].sets[0].map(a=>a[0])))];
  R.tt=R.ts=.8;R.lock=1;again=()=>say("s_patrol2");await say("s_patrol2",...(R.hi||[]));alive();R.lock=0;R.tt=.36;whoosh(0);await wait(400);
  for(const [i,ch] of list.entries()){const pics=pool.filter(x=>CH[x].p&&x!==ch&&!clash(x,ch)),ty=CH[ch].p&&new Set(pics.map(x=>CH[x].p)).size>=2?pick(["a","c","d"]):"a";
   const m=Math.max(3,R.max||3),os=ty==="a"?opts(ch,pool,pool,m,1):optsP(ch,pics,m);await R.ask(ch,os.length<3?"a":ty,os.length<3?opts(ch,pool,pool,3,1):os);R.tile(i,ch);save()}
  await R.grab(list);save();alive();fan();
  $(".play").append(el(`<div class="done">${OX("cheer")}<div class="line">${list.map(x=>`<span class="word">${x}</span>`).join("")}</div><button class="big pulse" id="nx">回${TOWN[S.sem===2?2:1].name}</button></div>`));$("#nx").onclick=home;await say("s_patrolend")
 }catch(e){if(!(e instanceof Quit))throw e}}

// ---------- 詞語：大盜把詞拆開了 ----------
async function wordStage(G,c){const kd=kind(c,"w");if(kd==="pair")return pairStage(G,c);const {alive}=G,ws=c.words,n=ws.length,lv=Math.random()*c.sets.length|0,R=mk(kd,G,c,n,lv),W=bag("wd");R.step=.44/(n*2);
 const mine=c.sets.flat().map(a=>a[0]),pool=C.filter(x=>x.id<=c.id).flatMap(x=>x.sets.flat().map(a=>a[0])).filter(x=>S.box[x]||mine.includes(x));
 const spk=`<button class="spk pulse" aria-label="再聽一次">${I.spk}</button>`;
 R.tt=R.ts=.8;R.lock=1;again=()=>say("s_wintro");await say("s_th1",120,"s_wintro",...(R.hi||[]));alive();R.lock=0;R.tt=.36;whoosh(0);await wait(500);
 // 第一輪：聽詞語，補上少掉的那個字
 for(const [w,k] of shuf(ws)){const ch=w[k],no=x=>!w.includes(x),os=opts(ch,mine.filter(no),pool.filter(no),3,1);
  await R.gateQ({ans:ch,os,card:o=>o,bann:`<button class="bw">${[...w].map((x,i)=>i===k?"<i></i>":`<b>${x}</b>`).join("")}</button>`,Q:["v_"+w,250,"s_wfill"],wrong:o=>["s_thisis","c_"+o],re:["v_"+w],after:["v_"+w],first:(ok,o)=>ok?mark(ch,true):mark(ch,false,o)});save()}
 if(!R.hi)await say("s_near");alive();
 // 第二輪：聽詞語，選整個詞
 for(const [i,[w]] of shuf(ws).entries()){const rest=ws.map(a=>a[0]).filter(x=>x!==w),nr=shuf(rest.filter(x=>[...x].some(y=>w.includes(y)))),os=shuf([w,...nr.concat(shuf(rest.filter(x=>!nr.includes(x)))).slice(0,2)]);
  await R.gateQ({ans:w,os,card:o=>`<span class="w2">${o}</span>`,bann:spk,Q:["s_which","v_"+w],wrong:o=>["s_thisis","v_"+o],re:["v_"+w],after:["v_"+w],first:ok=>{if(ok)W[w]=(W[w]||0)+1}});R.tile(i,w);save()}
 await R.grab(ws.map(a=>a[0]));alive();await say("s_wgot");save()}

// ========== v11：玩法輪流（同一案每一關都不同，重玩也會換） ==========
const GK=["ride","goal","pond","river","hole","flip"],GN={ride:"追車",goal:"射門",pond:"抓字",river:"過河",hole:"躲洞",flip:"翻牌"},WK=["pair","ride","goal","pond","river","hole"];
// PLAN：每一關第一次玩哪一種。規則：同一案不重複，也不跟前三關一樣；第一關一定是追車（故事從那裡開始）
const amb=(x,set)=>!CH[x].p||set.some(y=>y!==x&&CH[y].p&&clash(x,y)),flipOK=set=>set.length>=3&&set.filter(x=>amb(x,set)).length<=2;
const PLAN=(()=>{let s=20261229;const rn=n=>{s=s*48271%2147483647;return s%n},h=[],P={};
 C.forEach(c=>{const u=[],put=(j,a)=>{const k=a[rn(a.length)];u.push(k);h.push(k);P[key(c,j)]=k},free=x=>!u.includes(x)&&!h.slice(-3).includes(x);
  c.sets.forEach((_,i)=>put("f"+i,!c.id&&!i?["ride"]:GK.filter(x=>free(x)&&(x!=="flip"||flipOK(c.sets[i].map(a=>a[0]))))));if(c.id%2)P[key(c,"w")]="pair";else put("w",WK.filter(x=>x!=="pair"&&free(x)))});return P})();
const kind=(c,j)=>{const n=bag("pl")[key(c,j)]||0;if(j==="b")return c.id&&(c.id+n)%2===0?"half":"puz";if(!n)return PLAN[key(c,j)];
 const L=(j==="w"?WK:GK).filter(x=>x!=="flip"||flipOK(c.sets[j[1]].map(a=>a[0]))),i=L.indexOf(PLAN[key(c,j)])+n;return L[i%L.length]===S.lk?L[(i+1)%L.length]:L[i%L.length]};
const img=(n,k="")=>`<img ${k?`class="${k}"`:""} src="t3/${n}.webp" alt="" draggable="false">`;
const jic=n=>`<image href="t3/ic_${n}.webp" x="-5" y="-6" width="74" height="74"/>`;
const mk=(k,G,c,n,lv)=>{S.lk=k;return k==="ride"?ride(G,c,n,lv):field(k,G,c,n,lv)};
const byO=(b,o)=>[...b.querySelectorAll("[data-o]")].find(e=>e.dataset.o===o);

// 字的牌子題（追車和其他玩法共用）：a 聽音、c 看字選圖、d 看圖選字
const mkAsk=R=>(ch,ty,os,echo)=>R.gateQ({ans:ch,os,echo,pic:ty==="c",card:o=>ty==="c"?pic(CH[o].p):R.cl?`<div class="cl">${TH("look")}<b>${o}</b></div>`:o,
  bann:ty==="a"?`<button class="spk pulse" aria-label="再聽一次">${I.spk}</button>`:ty==="c"?`<button class="bc">${ch}</button>`:`<button class="bp">${pic(CH[ch].p)}</button>`,
  Q:ty==="a"?(echo?["s_which","c_"+ch]:["s_which","c_"+ch,250,"w_"+ch]):ty==="c"?["s_pic"]:["s_pic2"],wrong:o=>["s_thisis","c_"+o],re:["c_"+ch,250,"w_"+ch],after:["c_"+ch,200,"w_"+ch],
  first:(ok,o)=>{if(!echo)ok?mark(ch,true):mark(ch,false,o)}});

// 字卡：從 (s0,y0) 飛進來、（象形字）變身、念出來，再縮到 (s1,y1)。點一下可以提早收
async function card(f,ch,i,alive,s0,y0,s1,y1,talk){const H=f.clientHeight,d=CH[ch],old=OLD[ch];beep([[1200,0,.1],[700,.1,.22]]);
 const o=el(`<div class="drop"><div class="dc">${old?`<div class="mbox"><div class="mp">${pic(OLDPIC[ch]).replace('fill="#fff6dd"','fill="#fffdf5"')}</div><svg class="ms" viewBox="0 0 100 100"></svg></div>`:`<div class="cardrow">${d.p?`<div class="pbox">${pic(d.p)}</div>`:""}<div class="cbox"><span class="ch">${ch}</span>${zyH(d.zy)}</div></div>`}<div class="word" ${old?'style="opacity:0"':""}>${wordH(d.w,ch)}${old?zyH(d.zy):""}</div></div></div>`);
 f.append(o);const box=$(".dc",o);let gone=false;const t0=Date.now(),out=new Promise(r=>{o.onpointerdown=e=>{e.stopPropagation();if(Date.now()-t0>900){gone=true;r()}}});K.nx=()=>{};
 const both=()=>say("c_"+ch,250,"w_"+ch);again=both;whoosh();const tk=talk?say(...talk):0;
 await ani(box,[{transform:`translate(${s0}px,${y0}px) scale(.06) rotate(0)`},{transform:`translate(${s0*.4}px,${-H*.3}px) scale(.45) rotate(300deg)`,offset:.55},{transform:"none"}],700,{easing:"ease-in-out"});snap();alive();
 const play=async()=>{await tk;if(old){const M=STROKE[ch],A=old.map(s=>rs(s)),B=M.map(s=>rs(s)),ms=$(".ms",o),mp=$(".mp",o);
   const draw=v=>{const t=v/100,p=Math.min(1,Math.max(0,(t-.5)/.5)),e=p*p*(3-2*p),q=Math.min(1,Math.max(0,(t-.08)/.24));mp.style.opacity=Math.max(0,1-Math.max(0,t-.22)/.3)*(1-.55*q);ms.innerHTML=A.map((a,i)=>`<path d="${dd(a.map((pt,k)=>[pt[0]+(B[i][k][0]-pt[0])*e,pt[1]+(B[i][k][1]-pt[1])*e]))}" fill="none" stroke="#1d2b2f" stroke-opacity="${q}" stroke-width="${5+2.5*e}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")};
   const mv=async(a,b,ms_)=>{const n=FAST?1:Math.round(ms_/33);for(let i=1;i<=n&&!gone;i++){draw(a+(b-a)*i/n);await wait(33)}};draw(0);if(!S.seen.morph2){S.seen.morph2=1;say("s_morph")}await wait(500);await mv(0,42,1000);await wait(500);await mv(42,100,1300);if(gone)return;ding();$(".word",o).style.opacity=1}
  await both();await wait(500)};
 await Promise.race([out,play()]);gone=true;stop();duck(0);alive();
 if(!S.box[ch])S.box[ch]={l:0,due:today()+1,d:today(),n:0,w:0,up:0};
 o.style.pointerEvents="none";ani(box,[{transform:"none",opacity:1},{transform:`translate(${s1}px,${y1}px) scale(.08)`,opacity:.4}],320,{easing:"ease-in"}).then(()=>o.remove());if(FAST)o.remove()}

// 搶回包裹，字一個一個飛出來
async function loot(f,c,lv,set,burst,alive,tx,tY){const W=f.clientWidth,H=f.clientHeight,sk=el(`<div id="sack"><svg viewBox="0 0 100 110">${PACK[c.id][lv]}</svg></div>`);f.append(sk);sk.style.transform=`translate(${W/2}px,${H*.44}px)`;
 say("s_th3",100,"s_got");await ani(sk,[{transform:`translate(${tx}px,${tY}px) scale(.5)`},{transform:`translate(${W/2}px,${H*.44}px) scale(1.25) rotate(-8deg)`,offset:.6},{transform:`translate(${W/2}px,${H*.44}px) scale(1)`}],700);alive();
 burst(W/2,H*.44,46,["#ffcf4d","#fff","#e4572e","#8fdcc8"],1.5);snap();const n=set.length,w=Math.min(W/(n+.6),H*.3,190);
 sk.remove();await Promise.all(set.map((ch,i)=>{const e=el(`<div class="pop" style="width:${w*.9}px;height:${w*.9}px;font-size:${w*(ch.length>1?.4:.7)}px">${ch}</div>`),x=W/2+(i-(n-1)/2)*w,y=H*(.44+Math.abs(i-(n-1)/2)*.03);f.append(e);e.style.transform=`translate(${x}px,${y}px)`;return ani(e,[{transform:`translate(${W/2}px,${H*.44}px) scale(.1) rotate(-200deg)`},{transform:`translate(${x}px,${y-H*.12}px) scale(1.1)`,offset:.6},{transform:`translate(${x}px,${y}px)`}],700,{delay:i*110,fill:"both"})}));
 await wait(1700);alive()}

// ---------- 射門、抓字、過河、躲洞：和追車同一套介面（drop／ask／gateQ／tile／grab） ----------
const WATER=[4,5,6,19,20,21],SPACE=[16,17,18],COLD=[12,16,17,18,24],GREEN=[7,8,9,10,11,21],SOLO=["torch","crack","street","flag","mflag","bubble","fish","goldfish","redfish","lamp","planet","star","crescent-moon","jelly","cherry-blossom","gem"];
function field(kd,G,c,n,lv){const {alive}=G,T=ROAD[c.id][lv],th=WATER.includes(T.i)?"w":SPACE.includes(T.i)?"s":"a";app.style.setProperty("--c",c.col);mset(kd==="hole"||kd==="goal"?"chase":tn());
 app.innerHTML=`<div class="play"><div class="bar"><button class="rnd" id="bk" aria-label="離開">${I.back}</button><div class="tiles">${"<span></span>".repeat(n)}</div><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><div class="stage" id="st"><div id="fld" class="k-${kd} t-${th}" style="--sky:${T.sky};--g1:${T.g1};--g2:${T.g2};--far:url(t3/far${T.i}.webp)"><div class="fb"><i></i><i></i></div><div id="ents"></div><canvas id="fx"></canvas><div id="bann"></div></div></div></div>`;
 $("#bk").onclick=G.back;$("#sp").onclick=()=>again();
 const f=$("#fld"),E=$("#ents"),BE=$("#bann"),fx=$("#fx"),x2=fx.getContext("2d");let W,H,Y0,q0=null,lock=false,res=null,t=0,last=performance.now(),ps=[];
 const R={max:3,kd,tick(){},lay(){},clear(){E.innerHTML=""}};
 const size=()=>{W=f.clientWidth;H=f.clientHeight;const q=Math.min(devicePixelRatio||1,2),bh=Math.min(H*.2,W*.36,170);fx.width=W*q;fx.height=H*q;x2.setTransform(q,0,0,q,0,0);f.style.setProperty("--bh",bh+"px");Y0=bh+16;R.lay()};
 const burst=(x,y,n,cols,sp=1)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(90+Math.random()*320)*sp;ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-140*sp,t:0,l:.5+Math.random()*.5,c:pick(cols),r:4+Math.random()*7,a:Math.random()*6})}};
 const GOLD=["#ffcf4d","#fff","#8fdcc8",c.col];let drew=0;
 const fr=now=>{if(!f.isConnected){ro.disconnect();return}requestAnimationFrame(fr);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;R.tick(t,dt);if(!ps.length&&!drew)return;x2.clearRect(0,0,W,H);drew=ps.length;
  for(const p of ps){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=620*dt;const k=1-p.t/p.l;if(k<=0)continue;x2.globalAlpha=Math.min(1,k*2);x2.fillStyle=p.c;x2.beginPath();const a=p.a+p.t*8;for(let i=0;i<10;i++){const r=i%2?p.r*.5:p.r*1.25;x2.lineTo(p.x+Math.cos(a+i*.628)*r,p.y+Math.sin(a+i*.628)*r)}x2.fill()}x2.globalAlpha=1;ps=ps.filter(p=>p.t<p.l)};
 const mid=e=>{const r=e.getBoundingClientRect(),b=f.getBoundingClientRect();return [r.left-b.left+r.width/2,r.top-b.top+r.height/2,r.width,r.height]};
 const undo=e=>e&&e.getAnimations&&e.getAnimations().forEach(a=>a.cancel());
 const lb=o=>`<div class="lb ${q0.pic?"p":""}">${q0.card(o)}</div>`;

 if(kd==="goal"){R.hi=["s_goal"];let gw,gh,cx;
  R.lay=()=>{gw=Math.min(W*.95,(H-Y0)*1.32);gh=gw*.418;cx=gw*.285;f.style.setProperty("--cw",cx+"px");const g=$(".gl",E),k=$(".kp",E),b=$(".bl",E),h=$(".hr",E);if(!g)return;const top=Y0+Math.max(0,(H-Y0-gh*1.95)*.35);
   g.style.cssText=`left:${W/2-gw/2}px;top:${top}px;width:${gw}px`;R.gy=top;k.style.cssText=`height:${gh*.62}px;left:${W/2}px;top:${top+gh*.6}px`;const bs=gh*.34;b.style.cssText=`width:${bs}px;left:${W/2-bs/2}px;top:${Math.min(H-bs*1.05,top+gh*1.5)}px`;h.style.cssText=`height:${gh*.72}px;left:${W/2-gw*.24}px;top:${Math.min(H-gh*.74,top+gh*1.2)}px`;
   [...E.querySelectorAll(".tg")].forEach((e,i,a)=>{e.style.left=W/2+(a.length===2?(i?.2:-.2):(i-1)*.31)*gw-cx/2+"px";e.style.top=top+gh*.05+"px"})};
  E.innerHTML=`${img("g_goal","gl")}<div class="kp"><div class="sw">${TH("look")}</div></div>${img("p_soccer-ball","bl")}<div class="hr">${OX()}</div>`;
  R.clear=()=>{E.querySelectorAll(".tg").forEach(e=>e.remove());["kp","bl","hr"].forEach(k=>undo($("."+k,E)))};
  R.put=()=>{R.clear();for(const o of q0.os)$(".gl",E).insertAdjacentHTML("afterend",`<button class="tg" data-o="${o}">${lb(o)}</button>`);R.lay()};
  const kick=(b,catchIt)=>{const [bx,by]=mid($(".bl",E)),[x,y]=mid(b),k=$(".kp",E),[kx,ky]=mid(k),dx=catchIt?x-kx:(x<W/2?1:-1)*gw*.27;whoosh();beep([[180,0,.12,"sine",.5]]);
   ani($(".hr",E),[{transform:"none"},{transform:"rotate(-14deg)",offset:.3},{transform:"none"}],380);
   ani(k,[{transform:"translateX(-50%)"},{transform:`translate(calc(-50% + ${dx}px),${catchIt?y-ky:-gh*.12}px) rotate(${catchIt?0:dx>0?62:-62}deg)`}],420);
   return ani($(".bl",E),[{transform:"none"},{transform:`translate(${(x-bx)*.55}px,${(y-by)*.8-gh*.16}px) scale(.8) rotate(400deg)`,offset:.55},{transform:`translate(${x-bx}px,${y-by}px) scale(.55) rotate(720deg)`}],460,{easing:"linear"})};
  R.hit=async b=>{await kick(b,0);burst(...mid(b).slice(0,2),30,GOLD);b.classList.add("won");fan();if(!R.g1||Math.random()<.35){R.g1=1;await say("s_goalin")}};
  R.miss=async b=>{await kick(b,1);await wait(500);["kp","bl"].forEach(k=>undo($("."+k,E)))};R.lol=1}

 if(kd==="pond"){R.max=5;R.hi=["s_pond"+th];const AN={w:["p_fish","p_goldfish","p_redfish","p_jelly"],s:["p_planet","p_alien","p_star","p_crescent-moon"],a:["b_0","b_1","b_2","b_3"]}[th];let fl=[],cw;
  E.innerHTML=`<div class="ln"></div><div class="hr">${OX()}</div>`;
  R.lay=()=>{const h=$(".hr",E);if(h)h.style.cssText=`height:${Math.min(H*.27,W*.42)}px;left:${W*.5}px;bottom:4px`;const m=fl.length;if(!m)return;const wide=W>H,rows=m>3?2:wide?1:m>2?2:1,A0=Y0+(th==="a"?0:H*.05),A1=H*(th==="a"?.76:.8)-A0,rh=A1/rows;let i=0;const per=Math.ceil(m/rows);cw=Math.min(W/per*.74,rh*(th==="a"?.66:.6),wide?200:170);f.style.setProperty("--cw",cw+"px");
   for(let r=0;r<rows;r++){const k=Math.min(per,m-i);for(let j=0;j<k;j++,i++)Object.assign(fl[i],{x:W*(j+.5)/k,y:A0+rh*(r+.55),ax:Math.max(4,(W/k-cw*1.1)*.36),ay:Math.max(3,(rh-cw*1.35)*.3)})}};
  R.tick=t=>{for(const o of fl){if(o.off)continue;const dx=Math.sin(t*o.s+o.p)*o.ax,x=o.x+dx-cw/2,y=o.y+Math.sin(t*o.s*1.7+o.p*2)*o.ay-cw/2;o.e.style.transform=`translate(${x}px,${y}px)`;if(th==="w")o.im.style.transform=`scaleX(${Math.cos(t*o.s+o.p)>0?-1:1})`}};
  R.clear=()=>{E.querySelectorAll(".fl").forEach(e=>e.remove());fl=[];$(".ln",E).style.opacity=0;undo($(".ln",E))};
  R.put=()=>{R.clear();const ims=[...shuf(AN),...shuf(AN)];fl=q0.os.map((o,i)=>{const e=el(`<button class="fl" data-o="${o}"><span class="bo">${img(ims[i],"cr")}${lb(o)}</span></button>`);E.append(e);return {e,im:$("img",e),s:.35+Math.random()*.3,p:Math.random()*6}});R.lay();fl.forEach((o,i)=>ani(o.e.firstChild,[{transform:`translateY(${th==="a"?H:-H}px)`},{transform:"none"}],650,{delay:i*90,fill:"backwards"}))};
  R.hit=async b=>{const o=fl.find(z=>z.e===b),[x,y]=mid(b),[hx,hy,,hh]=mid($(".hr",E)),L=$(".ln",E),sx=hx+hh*.3,sy=hy-hh*.2,d=Math.hypot(x-sx,y-sy);L.style.cssText=`left:${sx}px;top:${sy}px;width:${d}px;transform:rotate(${Math.atan2(y-sy,x-sx)}rad);opacity:1`;whoosh();
   await ani(L,[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],260);o.off=1;burst(x,y,22,th==="w"?["#dff6ff","#fff","#8fd6f2"]:GOLD);L.style.opacity=0;fl.forEach(z=>z!==o&&z.e.classList.add("fade"));
   await ani(b.firstChild,[{transform:"none"},{transform:"scale(1.25)",offset:.3},{transform:`translate(${hx-x}px,${hy-hh*.55-y}px) scale(.62)`}],700);$(".hr",E).innerHTML=OX("cheer");wait(1200).then(()=>{if($(".hr",E))$(".hr",E).innerHTML=OX()})};
  R.miss=async b=>{await ani(b.firstChild,[{transform:"none"},{transform:"translateX(-14px) rotate(-8deg)"},{transform:"translateX(14px) rotate(8deg)"},{transform:"none"}],420)}}

 if(kd==="hole"){R.max=5;R.hi=["s_hole"];const cov=T.props.filter(p=>!SOLO.includes(p)),cv=cov.length?cov:["rock"];let sp=[],tm=0;
  R.lay=()=>{const wide=W>H,co=wide?3:2,ro_=6/co,w=W/co,h=(H-Y0-6)/ro_,cw=Math.min(w*.56,h*.5);f.style.setProperty("--cw",cw+"px");f.style.setProperty("--ch",h+"px");sp.forEach((e,i)=>{e.style.cssText=`left:${(i%co)*w}px;top:${Y0+Math.floor(i/co)*h}px;width:${w}px;height:${h}px`})};
  E.innerHTML=Array.from({length:6},(_,i)=>`<div class="hl"><div class="hw"><div class="hu"></div></div>${img("p_"+cv[i%cv.length],"cv")}</div>`).join("");sp=[...E.querySelectorAll(".hl")];
  const up=(e,o)=>{e.dataset.o=o;$(".hu",e).innerHTML=TH(pick(["","look"]))+lb(o);requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("up")));if(FAST)e.classList.add("up")},down=e=>e.classList.remove("up");
  R.clear=()=>{sp.forEach(e=>{down(e);e.classList.remove("dim","hint","won");delete e.dataset.o})};
  R.put=()=>{R.clear();const s=shuf(sp);q0.os.forEach((o,i)=>wait(120+i*140).then(()=>{if(q0&&q0.os.includes(o)&&!byO(E,o))up(s[i],o)}));tm=t+3.4};
  // 躲一下再從別的洞冒出來（純好玩，不限時）
  R.tick=t=>{if(!q0||lock||FAST||t<tm)return;tm=t+2.6+Math.random()*1.4;const a=sp.filter(e=>e.dataset.o&&e.classList.contains("up")&&!e.classList.contains("dim")&&!e.classList.contains("hint")),b=sp.filter(e=>!e.dataset.o);if(!a.length)return;const e=pick(a),o=e.dataset.o,g=q0;down(e);wait(420).then(()=>{if(q0!==g||!f.isConnected)return;const z=b.length?pick(b):e;if(z!==e)delete e.dataset.o;up(z,o)})};
  R.hit=async b=>{const [x,y]=mid($(".lb",b));burst(x,y,30,GOLD);b.classList.add("won");$(".th",b).outerHTML=TH("sorry");sp.forEach(e=>e!==b&&down(e));if(!R.g1||Math.random()<.3){R.g1=1;await say("s_th5")}else await wait(450)};
  R.miss=async b=>{await ani($(".hu",b),[{transform:"none"},{transform:"rotate(-9deg)"},{transform:"rotate(9deg)"},{transform:"none"}],420)};R.lol=1}

 if(kd==="river"){R.hi=["s_river"];const pd=GREEN.includes(T.i)?"g_pad":COLD.includes(T.i)?"g_ice":"g_stone";if(T.i===3)f.classList.add("lava");let pw,ry,hy;
  E.innerHTML=`<div class="wd"><div class="pd home">${img(pd)}</div><div class="hr">${OX()}</div></div>`;const wd=$(".wd",E);
  R.lay=()=>{pw=Math.min(W*.31,H*.4,290);const cw=pw*.66,hh=Math.min(H*.25,pw*1.05);f.style.setProperty("--cw",cw+"px");hy=H-pw*.3;ry=Math.max(Y0+cw+pw*.12,hy-hh-pw*.42);
   $(".home",E).style.cssText=`width:${pw}px;left:${W/2-pw/2}px;top:${hy-pw*.3}px`;$(".hr",E).style.cssText=`height:${hh}px;left:${W/2}px;top:${hy-hh+pw*.05}px`;
   [...E.querySelectorAll(".pd[data-o]")].forEach((e,i,a)=>e.style.cssText=`width:${pw}px;left:${W/2+(a.length===2?(i?.24:-.24):(i-1)*.325)*W*(W>H?.82:1)-pw/2}px;top:${ry-pw*.3}px`)};
  R.clear=()=>{E.querySelectorAll(".pd[data-o]").forEach(e=>e.remove());undo(wd);undo($(".hr",E))};
  R.put=()=>{R.clear();q0.os.forEach((o,i)=>{const e=el(`<button class="pd" data-o="${o}">${img(pd)}${lb(o)}</button>`);wd.insertBefore(e,$(".hr",E));ani(e,[{opacity:0,translate:"0 -60px"},{opacity:1,translate:"0 0"}],420,{delay:i*110,fill:"backwards"})});R.lay()};
  const to=b=>[b.offsetLeft+pw/2-W/2,b.offsetTop+pw*.3-hy],hop=(a,b)=>{whoosh();return ani($(".hr",E),[{transform:`translate(calc(-50% + ${a[0]}px),${a[1]}px)`},{transform:`translate(calc(-50% + ${(a[0]+b[0])/2}px),${Math.min(a[1],b[1])-H*.14}px)`,offset:.5},{transform:`translate(calc(-50% + ${b[0]}px),${b[1]}px)`}],480,{easing:"linear"})};
  R.hit=async b=>{const p=to(b);$(".lb",b).classList.add("fly");await hop([0,0],p);burst(b.offsetLeft+pw/2,b.offsetTop+pw*.3,20,["#dff6ff","#fff","#ffcf4d"]);E.querySelectorAll(".pd[data-o]").forEach(e=>e!==b&&e.classList.add("fade"));await wait(200);await ani(wd,[{transform:"none"},{transform:`translate(${-p[0]}px,${-p[1]}px)`}],620,{easing:"ease-in-out"})};
  R.miss=async b=>{const p=to(b);await hop([0,0],p);b.classList.add("sink");burst(b.offsetLeft+pw/2,b.offsetTop+pw*.3,26,["#dff6ff","#8fd6f2","#fff"]);beep([[320,0,.1],[180,.08,.25]]);await wait(380);await hop(p,[0,0])}}

 size();const ro=new ResizeObserver(size);ro.observe(f);requestAnimationFrame(fr);
 f.onpointerdown=e=>{const b=e.target.closest("[data-o]");if(!b||lock||!res||b.classList.contains("dim")||(kd==="hole"&&!b.classList.contains("up")))return;const r=res;res=null;r(b)};
 // 一題：直到點對為止
 R.gateQ=async q=>{alive();q0=q;const {ans}=q;BE.innerHTML=q.bann;BE.className="on";again=()=>say(...q.Q);BE.firstChild.onclick=()=>again();lock=false;R.put();let tries=0;say(...q.Q);
  const tap=o=>{const b=byO(E,o);if(b&&res&&!lock){const r=res;res=null;r(b)}};K.ans=()=>tap(ans);K.bad=()=>{const o=q.os.find(o=>o!==ans&&byO(E,o)&&!byO(E,o).classList.contains("dim"));if(o)tap(o)};
  for(;;){const b=await new Promise(r=>res=r);alive();lock=true;const o=b.dataset.o;
   if(o===ans){if(!tries)q.first?.(true);BE.className="";ding();await R.hit(b);alive();break}
   if(!tries){q.first?.(false,o);if(!q.echo)G.bad()}tries++;buzz();await Promise.all([R.miss(b),say(...(R.lol&&tries===1&&Math.random()<.5?["s_th4"]:[]),...q.wrong(o))]);alive();b.classList.add("dim");if(tries>=2)byO(E,ans)?.classList.add("hint");lock=false;say(...q.re)}
  await Promise.all([say(...q.after),wait(900)]);alive();q0=null;R.clear();BE.innerHTML=""};
 R.ask=mkAsk(R);R.drop=(ch,i)=>card(f,ch,i,alive,0,-H*.45,0,H*.4,i===0?["s_drop"]:i===1?["s_drop2"]:0);
 R.tile=(i,ch)=>{const s=document.querySelectorAll(".tiles span")[i];if(s){s.textContent=ch;s.className="on"+(ch.length>1?" w":"")}};
 R.grab=async set=>{alive();E.innerHTML="";R.lay=R.tick=()=>{};E.className="end";const b=el(`<button class="bt">${THS(c.id,lv)}</button>`);E.append(b);ani(b,[{transform:"translateY(-120%)"},{transform:"none"}],500);
  let r1;const tapd=new Promise(r=>r1=r);b.onpointerdown=r1;K.ans=K.nx=r1;again=()=>say("s_grab");say("s_th2",150,"s_grab");await Promise.race([tapd,wait(FAST?100:9000)]);alive();stop();whoosh();const [x,y]=mid(b);burst(x,y,40,["#ffcf4d","#fff","#e4572e","#8fdcc8"],1.4);fan();
  ani(b,[{transform:"none"},{transform:"translateY(-60%) rotate(900deg) scale(.1)",opacity:0}],1000);await loot(f,c,lv,set,burst,alive,x,y)};
 K.R=R;return R}

// ---------- 翻牌配對：字卡 ↔ 圖卡（沒有圖或圖會混淆的字用喇叭卡） ----------
async function flipStage(G,set,teach=true){const {c,alive}=G,n=set.length;mset(tn());const st=shell(n*(teach?3:2),c.col);$("#bk").onclick=G.back;S.lk="flip";let di=0;
 if(teach){again=()=>say("s_flip0");await say("s_flip0");for(const [i,ch] of shuf(set).entries()){alive();dot(di++);await card(st,ch,i,alive,0,-st.clientHeight*.45,0,st.clientHeight*.4)}}
 alive();const cs=shuf(set.flatMap(x=>[{x,k:0},{x,k:1}])),W=st.clientWidth,H=st.clientHeight,m=cs.length,wide=W>H;
 let best=0,co=2;for(let k=2;k<=m;k++){const w=Math.min(W/k-14,(H-20)/Math.ceil(m/k)/1.16-14);if(w>best){best=w;co=k}}
 st.innerHTML=`<div class="fps" style="--w:${Math.min(best,190)}px;grid-template-columns:repeat(${co},var(--w))">${cs.map((q,i)=>`<button class="fp" data-i="${i}"><span class="fi"><span class="bk">${img("ic_m")}</span><span class="ft">${q.k?(amb(q.x,set)?`<span class="fs">${I.spk}</span>`:pic(CH[q.x].p)):`<b>${q.x}</b>`}</span></span></button>`).join("")}</div>`;
 const B=[...st.querySelectorAll(".fp")];let up=[],lock=false,left=n,miss=0,res;const fin=new Promise(r=>res=r);again=()=>say("s_flip");say("s_flip");
 const go=async i=>{if(lock||up.includes(i)||B[i].classList.contains("ok"))return;const q=cs[i];B[i].classList.add("up");tick();up.push(i);const sp=say(q.k?"w_"+q.x:"c_"+q.x);if(up.length<2)return;lock=true;await Promise.race([sp,wait(1900)]);if(!st.isConnected)return;
  const [a,b]=up;up=[];if(cs[a].x===cs[b].x){B[a].classList.add("ok");B[b].classList.add("ok");ding();dot(di++);await say("c_"+q.x,150,"w_"+q.x);if(!--left)res()}else{if(++miss%4===0){/* 翻錯太多次：偷看一下 */B.forEach(e=>e.classList.add("peek"));await wait(900);B.forEach(e=>e.classList.remove("peek"))}else await wait(550);B[a].classList.remove("up");B[b].classList.remove("up")}lock=false};
 $(".fps",st).onclick=e=>{const b=e.target.closest(".fp");if(b)go(+b.dataset.i)};
 K.ans=()=>{const x=up.length?cs[up[0]].x:cs.find((q,i)=>!B[i].classList.contains("ok")).x,i=cs.findIndex((q,i)=>q.x===x&&!up.includes(i)&&!B[i].classList.contains("ok"));if(i>=0)go(i)};K.bad=()=>{const i=cs.findIndex((q,i)=>!up.includes(i)&&!B[i].classList.contains("ok"));if(i>=0)go(i)};
 await fin;alive();await wait(350);
 // 最後聽一次，確定真的認得
 const pool=known(c).concat(set);for(const ch of shuf(set)){alive();dot(di++);await ask(G,st,"a",ch,opts(ch,set,pool,4,1));save()}}

// ---------- 接半邊：把切成兩半的東西接起來（詞語、斷字共用） ----------
// L、Rr：左右兩排 [{k,h}]；ok(a,b) 接起來對不對，對了回傳 {show,say}
async function joinBoard(G,st,L,Rr,intro,ok,bad,soft=()=>false){const {alive}=G;st.innerHTML=`<div class="jn"><div class="jc l">${L.map((x,i)=>`<button class="jb" data-s="0" data-i="${i}">${x.h}</button>`).join("")}</div><div class="jm"></div><div class="jc r">${Rr.map((x,i)=>`<button class="jb" data-s="1" data-i="${i}">${x.h}</button>`).join("")}</div></div>`;
 const B=[0,1].map(s=>[...st.querySelectorAll(`[data-s="${s}"]`)]),A=[L,Rr],sel=[null,null];let left=L.length,lock=false,res,tries=0;const fin=new Promise(r=>res=r);again=()=>say(...intro);say(...intro);
 const go=async(s,i)=>{if(lock||B[s][i].classList.contains("gone"))return;if(sel[s]!==null)B[s][sel[s]].classList.remove("on");sel[s]=sel[s]===i?null:i;if(sel[s]===null)return;B[s][i].classList.add("on");tick();if(A[s][i].say)say(...A[s][i].say);if(sel[0]===null||sel[1]===null)return;
  lock=true;const [a,b]=sel;sel[0]=sel[1]=null;const g=ok(L[a].k,Rr[b].k,tries);[B[0][a],B[1][b]].forEach(e=>e.classList.remove("on"));
  if(g){tries=0;const m=$(".jm",st);m.innerHTML=g.show;m.className="jm on";[B[0][a],B[1][b]].forEach(e=>e.classList.add("gone"));B.flat().forEach(e=>e.classList.remove("hint"));ding();snap();await say(...g.say);await wait(250);if(!m.isConnected)return;m.className="jm";left--;if(!left)res()}
  else{if(!soft(L[a].k,Rr[b].k)){if(!tries)G.bad();tries++}buzz();[B[0][a],B[1][b]].forEach(e=>e.classList.add("bad"));await say(...bad(L[a].k,Rr[b].k));if(!st.isConnected)return;[B[0][a],B[1][b]].forEach(e=>e.classList.remove("bad"));if(tries>=2){const p=pairs()[0];if(p)[B[0][p[0]],B[1][p[1]]].forEach(e=>e.classList.add("hint"))}}lock=false};
 const pairs=()=>{const o=[];L.forEach((x,a)=>{if(!B[0][a].classList.contains("gone"))Rr.forEach((y,b)=>{if(!B[1][b].classList.contains("gone")&&ok(x.k,y.k,9))o.push([a,b])})});return o};
 $(".jn",st).onclick=e=>{const b=e.target.closest(".jb");if(b)go(+b.dataset.s,+b.dataset.i)};
 K.ans=()=>{const p=pairs().find(p=>sel[0]===null||p[0]===sel[0])||pairs()[0];if(p){if(sel[0]!==p[0])go(0,p[0]);else go(1,p[1])}};K.bad=()=>{const i=B[1].findIndex(e=>!e.classList.contains("gone"));if(i>=0&&sel[1]!==i)go(1,i)};
 await fin;alive()}
// 兩個詞拆開後會湊出另一個真的詞（彩虹＋綠色→彩色）：盡量不放在同一盤；真的湊出來也不扣分
const REAL=new Set("山門 山水 水門 木手 上油 上船 小魚 開花 出車 花車 好多 大家 我家 我的 星球 沒水 流星 紅魚 魚頭 天天 不了 小雨 小心 手心 開機 下機 開心 彩色 天色 小鳥 山口 山間 山風 大風 大口 中場 中風 大場 看海 看到 大書 大龍 開球 大球 開始 小家 小孩 秋水 秋果 吃果 水手 小瓜 小半 分瓜 分半 一瓜 一樣 好子 大多 大玩 老畫 快看 早學 看書".split(" "));
const mixUp=l=>{let k=0;for(const a of l)for(const b of l)if(a!==b&&REAL.has(a[0][0]+b[0][1]))k++;return k};
async function pairStage(G,c){const {alive}=G,hf=Math.ceil(c.words.length/2),sc=l=>mixUp(l.slice(0,hf))+mixUp(l.slice(hf)),ws=Array.from({length:60},()=>shuf(c.words)).sort((a,b)=>sc(a)-sc(b))[0],st=shell(ws.length+2,c.col),W=bag("wd"),kc=Object.fromEntries(c.words.map(([w,k])=>[w,w[k]]));$("#bk").onclick=G.back;S.lk="pair";const half=Math.ceil(ws.length/2);
 for(const [g,l] of [ws.slice(0,half),ws.slice(half)].entries()){if(!l.length)continue;dot(g);const set=l.map(a=>a[0]);let r=shuf(set);for(let q=0;q<9&&r.some((w,i)=>w===set[i]);q++)r=shuf(set);
  await joinBoard(G,st,set.map(w=>({k:w[0],h:w[0],say:["c_"+w[0]]})),r.map(w=>({k:w[1],h:w[1],say:["c_"+w[1]]})),g?["s_again"]:["s_pair"],(a,b,t)=>{const w=a+b;if(!set.includes(w))return 0;if(!t){mark(kc[w],true)}return {show:w,say:["v_"+w]}},()=>["s_again"],(a,b)=>REAL.has(a+b));save()}
 // 整個詞一起認
 const all=ws.map(a=>a[0]);st.innerHTML=`<div class="wds">${shuf(all).map(w=>`<button class="wdb" data-o="${w}">${w}</button>`).join("")}</div>`;
 for(const [i,w] of shuf(all).entries()){alive();dot(2+i);let tries=0;const Q=["v_"+w];again=()=>say(...Q);say(...(i?[]:["s_pair2"]),...Q);
  await new Promise(done=>{let lock=false;const go=async b=>{if(lock||b.classList.contains("gone"))return;if(b.dataset.o===w){lock=true;if(!tries)W[w]=(W[w]||0)+1;ding();b.classList.add("ok");await say("v_"+w);b.classList.add("gone");st.querySelectorAll(".hint").forEach(e=>e.classList.remove("hint"));done()}
    else{lock=true;if(!tries)G.bad();tries++;buzz();b.classList.add("bad");await say("s_thisis","v_"+b.dataset.o);b.classList.remove("bad");if(tries>=2)byO(st,w)?.classList.add("hint");lock=false;say("v_"+w)}};
   $(".wds",st).onclick=e=>{const b=e.target.closest(".wdb");if(b)go(b)};K.ans=()=>go(byO(st,w));K.bad=()=>{const b=[...st.querySelectorAll(".wdb:not(.gone)")].find(b=>b.dataset.o!==w);if(b)go(b)}})}
 alive();dot(ws.length+2);await say("s_wgot");save()}
async function halfStage(G,list){const {c,alive}=G,ls=shuf(list),st=shell(ls.length,c.col);$("#bk").onclick=G.back;S.lk="half";let done=0;
 const g=(ch,q)=>{const p=PART[ch].p[q],[x0,y0,x1,y1]=p.b,s=Math.max(x1-x0,y1-y0)*1.12;return `<svg viewBox="${(x0+x1-s)/2} ${-(y0+y1+s)/2} ${s} ${s}"><path transform="scale(1,-1)" d="${p.d}" fill="${PC[q]}"/></svg>`};
 const nm=(ch,q)=>CT.parts[ch][1+q],P=n=>[partV(n)],m=Math.ceil(ls.length/2);
 for(const [bi,l] of [ls.slice(0,m),ls.slice(m)].entries()){if(!l.length)continue;let r=shuf(l);for(let q=0;q<9&&r.some((w,i)=>w===l[i]);q++)r=shuf(l);
  await joinBoard(G,st,l.map(x=>({k:x,h:g(x,0),say:P(nm(x,0))})),r.map(x=>({k:x,h:g(x,1),say:P(nm(x,1))})),bi?["s_again"]:["s_half"],(a,b,t)=>{const ch=l.find(x=>nm(x,0)===nm(a,0)&&nm(x,1)===nm(b,1)&&CT.parts[x][0]===CT.parts[a][0]&&CT.parts[x][0]===CT.parts[b][0]);if(!ch)return 0;if(t!==9){if(!t)mark(ch,true);dot(++done);save()}return {show:ch,say:["p_"+ch]}},(a,b)=>{const real=Object.keys(CT.parts).find(k=>CT.parts[k][1]===nm(a,0)&&CT.parts[k][2]===nm(b,1));return real?["s_thisis","c_"+real,"s_again"]:["s_again"]},(a,b)=>Object.keys(CT.parts).some(k=>CT.parts[k][1]===nm(a,0)&&CT.parts[k][2]===nm(b,1)))}}

// ---------- 排句子 ----------
const CUT={};(CT.cut||[]).forEach(q=>CUT[q.replace(/\//g,"")]=q.split("/"));
async function ordQ(G,st,txt,scn,vid,top=""){const {alive}=G,cs=CUT[txt],n=cs.length;let o=shuf(cs.map((_,i)=>i));while(o.every((k,i)=>cs[k]===cs[i]))o=shuf(o);
 st.innerHTML=`${top}<div class="ord"><div class="tfp">${scn}</div><div class="osl">${cs.map((x,i)=>`<button class="os" data-i="${i}" style="--n:${x.length}"></button>`).join("")}</div><div class="ocs">${o.map(k=>`<button class="oc" data-k="${k}">${cs[k]}</button>`).join("")}</div></div>`;
 const sl=Array(n).fill(null),OS=[...st.querySelectorAll(".os")],oc=k=>$(`.oc[data-k="${k}"]`,st);let tries=0,lock=false,res;const fin=new Promise(r=>res=r);
 const paint=()=>OS.forEach((e,i)=>{e.textContent=sl[i]===null?"":cs[sl[i]];e.classList.toggle("on",sl[i]!==null)});
 again=()=>say(vid);say("s_ord");
 const put=async k=>{if(lock||oc(k).classList.contains("used"))return;const i=sl.indexOf(null);if(i<0)return;sl[i]=k;oc(k).classList.add("used");snap();paint();if(sl.includes(null))return;lock=true;await wait(250);if(!st.isConnected)return;
  if(sl.every((k,i)=>cs[k]===cs[i])){OS.forEach(e=>e.classList.add("ok"));ding();await say(vid);await praise();res();return}
  if(!tries)G.bad();tries++;buzz();let e=0;while(cs[sl[e]]===cs[e])e++;OS.forEach((b,i)=>i>=e&&b.classList.add("bad"));await wait(450);if(!st.isConnected)return;for(let i=e;i<n;i++){oc(sl[i]).classList.remove("used");sl[i]=null}OS.forEach(b=>b.classList.remove("bad"));paint();if(tries>=2)oc(o.find(k=>!sl.includes(k)&&cs[k]===cs[e])).classList.add("hint");await say(vid);lock=false};
 const back=i=>{if(lock||sl[i]===null)return;for(let j=i;j<n;j++)if(sl[j]!==null){oc(sl[j]).classList.remove("used");sl[j]=null}tick();paint()};
 $(".ocs",st).onclick=e=>{const b=e.target.closest(".oc");if(b){b.classList.remove("hint");put(+b.dataset.k)}};$(".osl",st).onclick=e=>{const b=e.target.closest(".os");if(b)back(+b.dataset.i)};
 K.ans=()=>{let e=0;while(e<n&&sl[e]!==null&&cs[sl[e]]===cs[e])e++;if(e<n&&sl[e]!==null)return back(e);const k=o.find(k=>!sl.includes(k)&&cs[k]===cs[e]);if(k!==undefined)put(k)};K.bad=()=>{const k=o.find(k=>!sl.includes(k));if(k!==undefined)put(k)};
 await fin;await wait(200);alive()}

// ---------- 找不一樣（長得像的字） ----------
const twins=()=>{const L=Object.keys(S.box).filter(x=>CH[x]&&!CH[x].x),o=[];L.forEach(a=>near(a).forEach(b=>{if(a<b&&S.box[b]&&!CH[b].x)o.push([a,b])}));return o};
async function twinStage(G,ps){const {c,alive}=G,st=shell(ps.length,c.col);$("#bk").onclick=G.back;S.lk="twin";
 for(const [i,p] of ps.entries()){alive();dot(i);const [a,b]=shuf(p),m=[6,9,12,12,16][i]||12,k=Math.random()*m|0,W=st.clientWidth,H=st.clientHeight;let best=0,co=3;for(let q=2;q<=m;q++){const w=Math.min(W/q-10,(H-16)/Math.ceil(m/q)-10);if(w>best){best=w;co=q}}
  st.innerHTML=`<div class="tw" style="--w:${Math.min(best,150)}px;grid-template-columns:repeat(${co},var(--w))">${Array.from({length:m},(_,j)=>`<button class="tb" data-j="${j}">${j===k?b:a}</button>`).join("")}</div>`;again=()=>say("s_twin");if(!i)say("s_twin");else stop();let tries=0,lock=false;
  await new Promise(done=>{const B=[...st.querySelectorAll(".tb")],go=async j=>{if(lock)return;lock=true;if(j===k){if(!tries)mark(b,true);ding();B[j].classList.add("ok");B.forEach((e,q)=>q!==j&&e.classList.add("dim"));await say("c_"+b,200,"w_"+b);if(!st.isConnected)return;st.innerHTML=`<div class="tv"><span>${a}</span><span class="b">${b}</span></div>`;await say("c_"+a,350,"c_"+b);await wait(300);done()}
    else{if(!tries){G.bad();mark(b,false,a)}tries++;buzz();B[j].classList.add("bad");await say("s_thisis","c_"+a);if(!st.isConnected)return;B[j].classList.remove("bad");if(tries>=2)B[k].classList.add("hint");lock=false}};
   $(".tw",st).onclick=e=>{const b=e.target.closest(".tb");if(b)go(+b.dataset.j)};K.ans=()=>go(k);K.bad=()=>go(k?0:1)})}
 dot(ps.length)}

// ---------- 今日特別任務：每天換一種 ----------
const learnedN=()=>Object.keys(S.box).filter(x=>CH[x]&&!CH[x].x);
const missions=()=>{const L=learnedN(),o=[],T=twins(),done=C.filter(c=>S.stars[key(c,"r")]).flatMap(c=>c.read.map((r,i)=>({c,r,i})).filter(q=>CUT[q.r[0]]&&q.r[2]!==false));
 if(T.length>=3)o.push(["twin",G=>twinStage(G,shuf(T).slice(0,5))]);if(L.length>=6)o.push(["flip",G=>flipStage(G,shuf(L).slice(0,5),false)]);
 if(done.length>=4)o.push(["ord",async G=>{const q=shuf(done).slice(0,4),st=shell(4,G.c.col);$("#bk").onclick=G.back;for(const [i,x] of q.entries()){G.alive();dot(i);await ordQ(G,st,x.r[0],sceneOf(x.r[1]),`r${x.c.id}_${x.i}`)}}]);
 const M=L.filter(x=>bag("tr")[x]&&STROKE[x]);if(M.length>=3)o.push(["memo",G=>traceStage(G,shuf(M).slice(0,4),1)]);return o};
async function mission(){const ms=missions();if(!ms.length)return;const D=bag("day"),k=D[today()]||0,[nm,go]=ms[(today()+k)%ms.length],me=++run_,alive=()=>{if(me!==run_)throw new Quit},c=pick(C.filter(c=>S.stars[key(c,"f0")]))||C[0];
 const G={c:{...c,col:"#7a4fb0"},alive,bad(){},back:()=>{run_++;stop();save();home()}};S.lm=nm;
 try{shell(1,"#7a4fb0");$("#bk").onclick=G.back;again=()=>say("s_day");$("#st").innerHTML=`<svg class="mic pulse" viewBox="0 0 64 64">${jic("day")}</svg>`;await say("s_day");alive();await go(G);alive();D[today()]=k+1;const tr=k?null:treasure();save();fan();
  $(".play").append(el(`<div class="done">${OX("cheer")}${trH(tr)}<button class="big pulse" id="nx">回${TOWN[S.sem===2?2:1].name}</button></div>`));$("#nx").onclick=()=>{tick();home()};await say("s_dayend",...trS(tr))
 }catch(e){if(!(e instanceof Quit))throw e}}

// ---------- 寶物櫃、換裝 ----------
const TRE=[...new Set(ROAD.flat().slice(0,25).flatMap(t=>t.props))].map(p=>"p_"+p).concat([4,3,3,3,3,3,3,3].flatMap((n,c)=>Array.from({length:n},(_,k)=>`pk_${c}_${k}`)),["k_sun","k_moon","k_ring","k_earth","k_rainbow","k_cloud","g_banana"]);
const FITS=[["","偵探",0],["ball","足球員",4],["space","太空人",15],["hero","超人",30]],nTre=()=>Object.keys(bag("tre")).length;
const treasure=()=>{const B=bag("tre"),l=TRE.filter(x=>!B[x]);if(!l.length)return null;const x=pick(l),a=nTre();B[x]=1;return {x,fit:FITS.find(f=>f[2]===a+1)}};
const trH=t=>t?`<div class="trs"><i></i>${img(t.fit?`ox_${t.fit[0]}`:t.x)}</div>`:"",trS=t=>t?["s_tre",...(t.fit?["s_newdress"]:[])]:[];
function boxPage(){stop();mset(tn());app.style.setProperty("--c","#c9772b");const B=bag("tre"),n=nTre();S.seen.box=n;save();
 app.innerHTML=`<div class="sheet"><div class="bar"><button class="rnd" id="bk" aria-label="回地圖">${I.back}</button><h2>寶物櫃　${n}／${TRE.length}</h2><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><div class="fts">${FITS.map(([k,nm,need])=>`<button class="ftb ${(S.fit||"")===k?"on":""} ${n<need?"lk":""}" data-k="${k}">${img(k?"ox_"+k:"ox")}<small>${n<need?`${need} 個寶物`:nm}</small></button>`).join("")}</div><div class="trg">${TRE.map(x=>`<div class="tr1 ${B[x]?"on":""}">${B[x]?`<img src="t3/${x}.webp" alt="" loading="lazy" draggable="false">`:"？"}</div>`).join("")}</div></div>`;
 $("#bk").onclick=home;again=()=>say("s_box","s_dress");$("#sp").onclick=()=>again();again();
 $(".trg").onclick=e=>{const b=e.target.closest(".tr1.on");if(b){snap();ani(b.firstChild,[{transform:"none"},{transform:"translateY(-18%) rotate(14deg) scale(1.15)",offset:.4},{transform:"none"}],480,{fill:"none"})}};
 $(".fts").onclick=e=>{const b=e.target.closest(".ftb");if(!b)return;if(b.classList.contains("lk")){buzz();return}S.fit=FIT=b.dataset.k;save();fan();document.querySelectorAll(".ftb").forEach(x=>x.classList.toggle("on",x===b))}}

// ---------- 鎮上的天氣：每天不同，晚上會天黑 ----------
const weather=()=>{const d=new Date(),m=d.getMonth(),h=d.getHours(),night=h>=18||h<6,i=today();return {night,fx:(night?["fire","spark","fire","shoot","fire"]:m===11||m<2?["snow","","snow","","leaf"]:m<5?["petal","","rain","petal",""]:m<8?["","rain","","bub","spark"]:["leaf","","leaf","rain",""])[i%5]}};
const sky=()=>{const w=weather(),cv=$("#wx");$("#home").classList.toggle("night",w.night);if(!w.fx||FAST)return;const x=cv.getContext("2d");let l=0;const fr=n=>{if(!cv.isConnected)return;requestAnimationFrame(fr);if(n-l<33||document.hidden)return;l=n;const W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}x.clearRect(0,0,W,H);x.save();FX[w.fx](x,W,H,n/1000);x.restore();x.globalAlpha=1};requestAnimationFrame(fr)};

// ---------- 破案小書 ----------
const bsc=x=>Array.isArray(x)?sceneOf(x):scene(x);
function book(c){stop();const me=++run_;mset(tn());app.style.setProperty("--c",c.col);const B=c.book,n=B.p.length,BK=bag("bk");let i=-1;
 const quit=()=>{run_++;stop();casePage(c)};
 const show=()=>{if(me!==run_)return;stop();const cover=i<0,end=i>=n,txt=cover||end?"":B.p[i][0];
  app.innerHTML=`<div class="play bkp"><div class="bar"><button class="rnd" id="bk" aria-label="離開">${I.back}</button><div class="dots">${"<i></i>".repeat(n)}</div><button class="rnd ${cover||end?"":"pulse"}" id="sp" aria-label="念給我聽">${I.spk}</button></div><div class="stage" id="st">${
   cover?`<button class="bcov" id="nx"><small>小書</small><h1>${B.t}</h1>${bsc(B.p[n-1][1])}<span class="big pulse">打開</span></button>`
   :end?`<div class="bend">${OX("cheer")}<h1>${B.t}</h1><div class="row"><button class="big" id="re">再讀一次</button><button class="big pulse" id="nx">讀完了</button></div></div>`
   :`<div class="bpg">${bsc(B.p[i][1])}</div><div class="note ${txt.length>7?"long":""}">${[...txt].map(x=>x==="，"?"<button disabled>，</button>":`<button data-ch="${x}">${x}${S.zy?zyH(CH[x].zy):""}</button>`).join("")}</div><div class="bnav"><button class="rnd" id="pv" aria-label="上一頁" ${i?"":"disabled"}>${I.back}</button><span>${i+1}／${n}</span><button class="rnd pulse2" id="nx" aria-label="下一頁">${I.next}</button></div>`}</div></div>`;
  dot(cover?-1:end?n:i);$("#bk").onclick=quit;
  if(cover){again=()=>say("bt"+c.id);$("#sp").onclick=again;$("#nx").onclick=()=>{tick();i=0;show()};say("bt"+c.id,...(S.seen.book?[]:["s_bookread"]));S.seen.book=1;return}
  if(end){BK[c.id]=(BK[c.id]||0)+1;save();fan();again=()=>say("s_bookend");$("#sp").onclick=again;$("#re").onclick=()=>{tick();i=0;show()};$("#nx").onclick=()=>{tick();quit()};say("s_bookend");return}
  const note=$(".note"),bs=[...note.querySelectorAll("button")],vid=`bp${c.id}_${i}`;
  const aloud=async()=>{const D=(VI[vid]?.[2]||1.5)*1000;let on=true;const t0=performance.now();const fr=()=>{if(!on||!note.isConnected)return;const k=Math.min(bs.length-1,(performance.now()-t0-60)/(D-160)*bs.length|0);bs.forEach((b,q)=>b.classList.toggle("on",q===k));requestAnimationFrame(fr)};if(!FAST)fr();await say(vid);on=false;bs.forEach(b=>b.classList.remove("on"))};
  again=aloud;$("#sp").onclick=()=>{$("#sp").classList.remove("pulse");aloud()};
  note.onclick=e=>{const b=e.target.closest("[data-ch]");if(!b)return;const x=b.dataset.ch;bs.forEach(q=>q.classList.toggle("on",q===b));if(!b.querySelector(".zy"))b.insertAdjacentHTML("beforeend",zyH(CH[x].zy));say(VI["c_"+x]?"c_"+x:"w_"+x).then(()=>b.classList.remove("on"))};
  $("#pv").onclick=()=>{tick();i--;show()};$("#nx").onclick=()=>{tick();i++;show()};K.nx=()=>$("#nx")?.click()};
 K.nx=()=>$("#nx")?.click();show()}

// ---------- 部件家族：字的家 ----------
const FAM=CT.fam,learned=x=>!!(S.box[x]||(CH[x]?.x&&S.stars["0-b"])),famOpen=f=>solved(C[f.req]);
const famHs=f=>f.houses.map(h=>({...h,m:[...h.mem].filter(learned)})).filter(h=>h.m.length);
function famPage(talk){stop();mset(tn());app.style.setProperty("--c","#6f58a8");const F=bag("fam");
 app.innerHTML=`<div class="sheet"><div class="bar"><button class="rnd" id="bk" aria-label="回國字鎮">${I.back}</button><h2>字的家</h2><button class="rnd" id="sp" aria-label="再聽一次">${I.spk}</button></div><div class="fams">${FAM.map(f=>{const on=famOpen(f)&&famHs(f).length>=2;return `<button class="fam ${on?(F[f.id]?"":"next"):"lk"}" data-f="${f.id}" aria-label="${f.name}${on?"":"（還沒打開）"}"><span class="fk">${on?f.houses.map(h=>`<b>${h.k}</b>`).join(""):`<svg viewBox="0 0 64 64">${JI.lock}</svg>`}</span>${on?"":`<small>破了「${C[f.req].place}」的案子就會打開</small>`}${starsH(F[f.id]||0)}</button>`}).join("")}</div></div>`;
 $("#bk").onclick=home;$("#sp").onclick=()=>say("s_famintro");if(talk)say("s_famintro");
 $(".fams").onclick=e=>{const b=e.target.closest(".fam");if(!b)return;if(b.classList.contains("lk")){buzz();return}tick();famGame(FAM.find(f=>f.id===b.dataset.f))}}
async function famGame(f){const me=++run_,alive=()=>{if(me!==run_)throw new Quit},hs=famHs(f),F=bag("fam");
 const items=shuf(hs.flatMap(h=>h.m.map(ch=>[ch,h.k]))).slice(0,8),gs=shuf(f.guess.filter(g=>hs.some(h=>h.k===g[1]))),got={};hs.forEach(h=>got[h.k]=[]);let miss=0;
 const st=shell(items.length+gs.length,"#6f58a8");$("#bk").onclick=()=>{run_++;stop();famPage()};
 const house=h=>`<button class="hs" data-k="${h.k}"><span class="rf"><b>${h.k}</b>${h.pic?`<svg viewBox="0 0 32 32">${IC[h.pic]}</svg>`:h.zy?zyH(h.zy):""}</span><span class="in">${got[h.k].map(x=>`<i>${x}</i>`).join("")}</span></button>`;
 const hss=()=>`<div class="hss n${hs.length}">${hs.map(house).join("")}</div>`;
 // 題目：上面一個字，下面幾間房子；選到對的房子為止
 const round=(ch,q,right,fresh,aq)=>new Promise(done=>{st.innerHTML=`<button class="target c ${fresh?"new":""}" id="sk">${ch}</button>${hss()}`;again=()=>say(...(aq||q));$("#sk").onclick=again;say(...q);let tries=0,lock=false;
   K.ans=()=>$(`.hs[data-k="${right}"]`,st)?.click();K.bad=()=>$(`.hs:not([data-k="${right}"]):not(.dim)`,st)?.click();
   $(".hss",st).onclick=async e=>{const b=e.target.closest(".hs");if(!b||lock||b.classList.contains("dim"))return;lock=true;
    if(b.dataset.k===right){b.classList.add("ok");ding();got[right].push(ch);$(".in",b).insertAdjacentHTML("beforeend",`<i class="pp">${ch}</i>`);$("#sk").classList.add("gone");done(tries)}
    else{if(!tries)miss++;tries++;buzz();b.classList.add("bad");await wait(380);if(!b.isConnected)return;b.classList.add("dim");if(tries>=1)$(`.hs[data-k="${right}"]`,st)?.classList.add("hint");await say("s_famno");lock=false}}});
 try{st.innerHTML=hss();again=()=>say("s_famintro");await say("s_famintro");
  for(const h of hs){alive();st.querySelectorAll(".hs").forEach(b=>b.classList.toggle("hint",b.dataset.k===h.k));await say("fh_"+h.k);await wait(200)}
  for(const [i,[ch,k]] of items.entries()){alive();dot(i);await round(ch,[...(i?[]:["s_famsort"]),"c_"+ch],k);alive();await say("c_"+ch,200,"w_"+ch);await wait(200)}
  for(const [j,g] of gs.entries()){alive();dot(items.length+j);const gq=[f.snd?"s_famguess2":"s_famguess"];await round(g[0],j?["s_famsort"]:gq,g[1],1,gq);alive();const t=$("#sk");if(t&&CT.gzy[g[0]]){t.classList.remove("gone");t.insertAdjacentHTML("beforeend",zyH(CT.gzy[g[0]]))}await say("fg_"+g[0]);await wait(300)}
  alive();dot(items.length+gs.length);const n=miss<=1?3:miss<=3?2:1;F[f.id]=Math.max(n,F[f.id]||0);save();fan();
  $(".play").append(el(`<div class="done">${OX("cheer")}<div class="st">${[1,2,3].map(i=>STAR.replace("<svg",`<svg class="${i>n?"off":""}"`)).join("")}</div><div class="line">${gs.map(g=>`<span class="word">${g[0]}</span>`).join("")}</div><button class="big pulse" id="nx">好</button></div>`));$("#nx").onclick=()=>{tick();famPage()};await say("s_famend")
 }catch(e){if(!(e instanceof Quit))throw e}}

// ---------- 家長頁 ----------
function parent(){stop();const B=S.box,ks=Object.keys(CH).filter(k=>!CH[k].x),kn=ks.filter(k=>B[k]?.l>=3).length,ln=ks.filter(k=>B[k]).length;
 const weak=ks.filter(k=>B[k]&&B[k].w>=2&&B[k].l<3).sort((a,b)=>B[b].w-B[a].w).slice(0,12),conf=Object.entries(S.conf).filter(e=>e[1]>=2).sort((a,b)=>b[1]-a[1]).slice(0,8);
 const p=el(`<div id="par"><div><div class="hd"><h2>家長頁${META.cur?"："+esc(nameOf(slot(META.cur))):""}</h2><button class="btn" id="x">回遊戲</button></div>
 <div class="nums"><div><b>${ln}</b>看過的字（共 ${ks.length}）</div><div><b>${kn}</b>記住的字</div><div><b>${due().length}</b>今天該複習</div></div>
 <p>「記住」要在三個不同的日子都答對才算，同一天連對很多次不算。答錯會退一級。點任何一個字可以聽發音。</p>
 ${C.map(c=>`<h3>${c.id?`${c.sem===2?`下學期第 ${c.id-7} 課`:`上學期第 ${c.id} 課`}　${c.name}`:"起始單元　魔法文字、數字"}</h3><div class="k">${c.sets.flat().map(a=>`<button data-ch="${a[0]}" class="${B[a[0]]?.l>=3?"l3":B[a[0]]?.n?"l1":""}">${a[0]}</button>`).join("")}</div>`).join("")}
 <p><span style="background:#eee;padding:2px 8px;border-radius:6px">灰</span> 還沒答過　<span style="background:#ffe3a3;padding:2px 8px;border-radius:6px">黃</span> 學習中　<span style="background:#2b8f6f;color:#fff;padding:2px 8px;border-radius:6px">綠</span> 記住了</p>
 <h3>需要多練</h3><p>${weak.length?`<span style="font:28px WK">${weak.join("　")}</span>`:"目前沒有常錯的字。"}</p>
 <h3>容易看錯的字</h3><p>${conf.length?conf.map(([k,n])=>{const [a,b]=[...k];return `<span style="font:26px WK">${a}</span> 看成 <span style="font:26px WK">${b}</span>（${n} 次）`}).join("<br>"):"還沒有固定混淆的字。"}</p>
 <h3>延伸玩法</h3><p>寫過的字 ${Object.keys(bag("tr")).length}／${ks.length}　讀過的句子 ${Object.keys(bag("rd")).length}／${C.reduce((a,c)=>a+c.read.length,0)}　讀過的小書 ${Object.keys(bag("bk")).length}／${C.length}　字的家 ${Object.keys(bag("fam")).length}／${FAM.length}</p><p>追字關有六種玩法：追車、射門、抓字、過河、躲洞、翻牌。同一個案子裡每一關都不一樣，重玩同一關也會換一種；換的是玩法，要認的字不變。寫字每次四個字，會輪到這一課還沒寫過的字，最後一個字要默寫。線索每次五句，先出沒讀過的，其中一句要把剪斷的句子排回去；圈叉題要看懂「不、沒有、也、都」才答得對。小書破案後打開，句子只用學過的字。「字的家」練部首和聲旁，最後會出幾個沒學過的字讓孩子猜。「特別任務」每天換一種（找不一樣的字、翻牌、排句子、默寫），一天給一次寶物。寶物只是收集，不影響進度。</p><h3>設定</h3><button class="btn" id="zy">線索旁的注音：${S.zy?"顯示":"不顯示"}</button><button class="btn r" id="rs">清除這個存檔的進度</button>
 <p>建議線索不顯示注音。孩子點不會的字，注音和發音才會出現；一直顯示的話，他會唸注音，不看國字。</p>
 <h3>內容來源</h3><p>生字依南一版一年級上學期（115 學年度）。線索句子和部件說明是另外寫的，不是課文。描字筆順依教育部標準；和 Make Me a Hanzi 不同的字（上學期 18 個：來、船、出、花、印、張、我、像、那、這、裡、哪、都、悄、房、呢、為、流；下學期前三課 12 個：陽、充、機、過、草、藍、蜓、媽、著、坡、忙、風）直接用教育部筆順資料。下學期的生字表來自老師自製的單字卡，拿到課本後請再核對。字型：霞鶩文楷 TC（OFL）。圖示：Fluent Emoji（MIT）。描字筆畫：Make Me a Hanzi／文鼎（Arphic Public License）、g0v zh-stroke-data（教育部筆順）。語音：BreezyVoice 合成。</p></div></div>`);
 app.append(p);$("#x").onclick=()=>{p.remove();home()};p.addEventListener("click",e=>{const b=e.target.closest(".k button");if(b){audio();say(VI["c_"+b.dataset.ch]?"c_"+b.dataset.ch:"w_"+b.dataset.ch,"w_"+b.dataset.ch)}});
 $("#zy").onclick=()=>{S.zy=S.zy?0:1;save();$("#zy").textContent="線索旁的注音："+(S.zy?"顯示":"不顯示")};let arm=0;$("#rs").onclick=()=>{if(!arm){arm=1;$("#rs").textContent="再按一次就清除，無法復原";setTimeout(()=>{arm=0;if($("#rs"))$("#rs").textContent="清除這個存檔的進度"},4000);return}S=Object.assign(BLANK(),{mus:S.mus,zy:S.zy,ep:(S.ep||0)+1});if(META.cur)DATA[META.cur]=S;save();p.remove();home()}}

const K=window.__K={kind:(i,j)=>kind(C[i],j),PLAN,missions,mission,boxPage,nTre,treasure,twins,mus:()=>({cur:mcur,want:mwant,on:!!mnode,t:mnode?AC.currentTime:0,st:AC&&AC.state,gain:mg&&mg.gain.value}),trip,TOWN,book:i=>book(C[i]),famPage,famGame:i=>famGame(FAM[i]),FAM,pickRead,pickTrace,S:()=>S,LOG,run:(i,j)=>run(C[i],j),home,due,patrol,parent,CH,opts,near,slots,use,meta:()=>META,data:()=>DATA};
Promise.all([fetch("icons.json").then(r=>r.json()),fetch("parts.json").then(r=>r.json()),fetch("strokes.json").then(r=>r.json()),fetch("voice.json").then(r=>r.json()).catch(()=>({})),document.fonts?.load("40px WK","國字").catch(()=>{})]).then(([a,b,c,d])=>{IC=a;PART=b;STROKE=c;VI=d;K.ready=1;intro()}).catch(()=>{app.innerHTML='<p style="margin:auto;font-size:24px">載入失敗，請重新整理。</p>'});
}
