{
const $=i=>document.getElementById(i), C=window.CONTENT, W=ms=>new Promise(r=>setTimeout(r,FAST?Math.min(ms,30):ms));
const FAST=(()=>{try{return localStorage.getItem('longer.fast')==='1'}catch(e){return false}})();
const reel=$('strip'), stage=$('stage'), layer=$('layer');
/* 12 slots: a world is one thing to build with one kind of story; levels 1-6 are the same grammar in every world */
const WK=Object.keys(C.worlds),TX=C.texts;for(const id in TX){const t=TX[id];t.id=id;t.s.forEach((s,k)=>s.k=t.sheet?id+'_'+k:id+k)}
for(const w of WK)C.worlds[w].forEach((id,i)=>{TX[id].w=w;TX[id].lv=i});
/* what parents see; school years and Cambridge levels are an estimate from the grammar and the words */
const GR=[
 {y:'小一～小二',c:'Pre A1 Starters',w:'3～4 字',g:'This is…、It is…、can、一般現在式短句'},
 {y:'小三',c:'Pre A1 Starters',w:'4～6 字',g:'have / has、否定句、Do you…?、What / Where 問句、現在進行式'},
 {y:'小四～小五',c:'Pre A1 Starters ～ A1 Movers',w:'5～9 字',g:'There is / are、in / on / under / behind / with 等介系詞片語'},
 {y:'小六',c:'A1 Movers',w:'7～10 字',g:'過去式、比較級、want to、gave me'},
 {y:'國一～國二（挑戰）',c:'A2 Flyers',w:'8～11 字',g:'because、when、before / after、if、so / but 連接兩個句子'},
 {y:'國二～國三（挑戰）',c:'A2 Flyers 以上',w:'7～12 字',g:'關係子句、so…that、too…to、被動、現在完成式、間接問句'}];
/* ---------- saved progress (this browser only) ---------- */
let S={skin:'train',best:{},stars:{},plays:{},stat:{},snd:1,mus:1,ten:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('longer.v1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('longer.v1',JSON.stringify(S))}catch(e){}};
/* ---------- sound ---------- */
let ac,buf,idx={},cur=null,token=0;
/* everything that differs between the things you can build; the rules never change */
const SK={
 train:{n:'Train',z:'火車・旅行',pre:'car',icon:'loco',head:'loco',hk:3.1,hr:560/620,strip:'track',deck:'deck',mark:'lamp',dust:'#fff'},
 dino:{n:'Dinosaur',z:'恐龍・博物館',pre:'slab',icon:'trex',head:'digger',hk:2.5,hr:.93,strip:'dig',deck:'sandbed',mark:'lamp',dust:'#ecc68b'},
 bug:{n:'Caterpillar',z:'毛毛蟲・花園',pre:'bug',icon:'bug_head',head:'bug_head',hk:3.1,hw:3.9,hr:560/620,strip:'branch',deck:'leafbed',mark:'bud',haz:['frog_h',2.1,.74,600/640,.16],dust:'#d9f7a0'},
 dragon:{n:'Dragon',z:'舞龍・過年',pre:'drag',icon:'drag_head',head:'drag_head',hk:3.4,hw:4.4,hr:640/700,pk:2.5,pw:.2,strip:'carpet',deck:'tiles',mark:'lan',haz:['cracker',1.75,.8,640/560,.16],dust:'#ffb43a'},
 rocket:{n:'Rocket',z:'火箭・太空',pre:'rock',icon:'rock_head',head:'rock_head',hk:3.4,hw:4.2,hr:600/700,pk:2.5,pw:.25,strip:'runway',deck:'metal',mark:'str',haz:['hole',3.3,.6,1,-.95],dust:'#e8ecf6'},
 tower:{gen:1,n:'Tower',z:'摩天大樓・城市和家',pre:'tow',up:1,icon:'i_tower',head:'tow_head',hk:3.0,hw:3.5,hr:480/620,pk:2.5,pw:1.2,strip:'girder',deck:'concrete',mark:'lamp',haz:['ball_w',2.5,.6,640/620,.1],dust:'#e6dccb'},
 ice:{gen:1,n:'Ice cream',z:'冰淇淋・吃東西',pre:'ice',up:1,icon:'i_ice',head:'ice_head',hk:3.6,hw:4.4,hr:300/620,pk:2.5,pw:.25,strip:'tray',deck:'checks',mark:'pop',haz:['sun_h',2.3,.7,1,-.15],dust:'#fff'},
 bamboo:{gen:1,n:'Bamboo',z:'竹子・動物園',pre:'bam',up:1,icon:'i_bamboo',head:'bam_head',hk:3.0,hw:3.5,hr:480/620,pk:2.5,pw:.2,strip:'logs',deck:'lawnbed',mark:'sho',haz:['panda_h',2.2,.74,600/640,.16],dust:'#cdeb9a'},
 rice:{n:'Rice bowls',z:'疊飯碗・餐廳',pre:'ric',gen:1,up:1,icon:'i_rice',head:'ric_head',hk:2.4,hw:2.7,hr:480/474,pk:2.5,pw:.7,strip:'runner',deck:'planks',mark:'lan',haz:['cat_h',2.2,.74,600/640,.16],dust:'#fff6e0'},
 candy:{n:'Candy stick',z:'糖葫蘆・夜市',pre:'can',gen:1,icon:'i_candy',head:'can_head',hk:3.0,hw:3.6,hr:560/620,hd:.26,pk:2.5,pw:.6,strip:'sugar',deck:'planks',mark:'lan',haz:['ant_h',2.2,.74,600/640,.16],dust:'#ffd9a0'},
 air:{n:'Suitcases',z:'行李箱・機場坐飛機',pre:'cas',gen:1,drive:1,icon:'i_air',head:'tug',hk:3.0,hw:3.6,hr:560/620,pk:2.5,pw:.85,strip:'belt',deck:'terrazzo',mark:'lamp',haz:['chute',2.4,.8,620/640,.16],dust:'#eef4fa'},
 film:{n:'Film',z:'電影膠卷・電影院',pre:'fil',gen:1,icon:'i_film',head:'reel',hk:2.7,hw:3.1,hr:1,pk:2.5,pw:.2,strip:'rail',deck:'redcar',mark:'str',haz:['scis',2.3,.74,560/640,.1],dust:'#ffe9b0'}};
const K=()=>SK[S.skin]||SK.train;if(!SK[S.skin])S.skin='train';
/* one voice file for the talk and one for each story, loaded when the story starts */
const vp={};
function pack(id){return vp[id]||(vp[id]=fetch(`v/${id}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).catch(()=>{delete vp[id];return null}))}
async function packs(ids){for(const k in vp)if(!ids.includes(k))delete vp[k];if(!ac)return;const b=await Promise.race([Promise.all(ids.map(pack)),new Promise(r=>setTimeout(()=>r([]),9000))]);vb=ids.map((id,i)=>[idx[id]||{},b[i]])}
let vb=[];
function audio(){if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new (window.AudioContext||webkitAudioContext)();if(raw)ac.decodeAudioData(raw.slice(0),b=>buf=b,()=>{})}if(ac.state!=='running')ac.resume();music();return ac}
/* ---------- background music: one loop per theme, softer while a voice speaks ---------- */
const ML={rice:71.1111,candy:64.0,air:66.2069,film:58.1818,tower:67.3684,ice:62.9508,bamboo:81.7021,home:65.0847,train:66.2069,dino:76.8,bug:73.8462,dragon:60.9524,rocket:69.8182},MV=.36;let mu=null,mg=null,mb={},duckT=0;
function music(){if(!ac)return;const w=S.mus?(G?S.skin:'home'):'';if(mu&&mu.k===w)return;if(!mu&&!w)return;
  if(!mg){mg=ac.createGain();mg.gain.value=MV;mg.connect(ac.destination)}
  if(mu){const o=mu,t=ac.currentTime;o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,.25);if(o.s)setTimeout(()=>{try{o.s.stop()}catch(e){}},1400);mu=null}
  if(!w)return;const m=mu={k:w,g:ac.createGain()};m.g.gain.value=0;m.g.connect(mg);
  (mb[w]||(mb[w]=fetch(`music/${w}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))))).then(b=>{for(const k in mb)if(k!==w&&k!=='home')delete mb[k];if(mu!==m)return;const s=m.s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.16;s.loopEnd=.16+ML[w];s.connect(m.g);s.start(0,.16);m.g.gain.setTargetAtTime(1,ac.currentTime,.3)}).catch(()=>{delete mb[w];if(mu===m)mu=null})}
function duck(sec){if(!mg)return;const t=ac.currentTime;mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(MV*.3,t,.06);clearTimeout(duckT);duckT=setTimeout(()=>mg.gain.setTargetAtTime(MV,ac.currentTime,.35),sec*1000+250)}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
let raw=null;
async function load(){
  try{idx=await (await fetch('voice.json')).json();const r=await fetch('voice.mp3'),n=+r.headers.get('Content-Length')||260000,rd=r.body.getReader();let g=0,ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);g+=value.length;$('pct').textContent=Math.min(99,Math.round(g/n*100))+'%'}raw=await new Blob(ch).arrayBuffer()}catch(e){}
  $('load').hidden=true}
function stop(){token++;if(cur){try{cur.stop()}catch(e){}cur=null}}
function play(k){stop();const my=token;let c=(idx._||{})[k],bf=buf;if(!c)for(const[x,b]of vb)if(x[k]){c=x[k];bf=b;break}return new Promise(r=>{const len=c?c[1]:.5;if(c&&bf&&ac&&ac.state==='running'&&S.snd){const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=1.5;s.buffer=bf;s.connect(g).connect(ac.destination);s.start(0,c[0],c[1]);cur=s;duck(len)}setTimeout(()=>r(my===token),FAST?10:len*1000)})}
const wkey=it=>it.pun?({'.':'t_period','!':'t_excl','?':'t_quest'})[it.w]:it.w.includes('_')?'p_'+it.w:'w_'+it.w.toLowerCase().replace(/[^a-z]/g,'');
const say=k=>play('t_'+k), plain=s=>s.t.replace(/[|_]/g,' ')+s.p;
function tone(f,t0,d,type='triangle',v=.16,f2){if(!ac||!S.snd)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.05)}
function hiss(t0,d,f=1800,v=.2){if(!ac||!S.snd)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(q).connect(g).connect(ac.destination);s.start(ac.currentTime+t0)}
const fx={pick:()=>tone(620,0,.09,'sine',.1,820),put:()=>{hiss(0,.07,2600,.3);tone(190,.02,.14,'triangle',.3,120)},back:()=>tone(520,0,.13,'sine',.12,300),
 no:()=>{tone(330,0,.2,'triangle',.16,262);tone(247,.18,.34,'triangle',.16,196)},couple:i=>{hiss(0,.05,3200,.25);tone(392*Math.pow(1.122,i),0,.18,'triangle',.18)},
 whistle:()=>{for(const f of[523,659,784]){tone(f,0,.28,'square',.035);tone(f,.36,.75,'square',.035)}},roar:()=>{tone(150,0,.9,'sawtooth',.16,62);hiss(0,.8,500,.35)},
 chug:()=>{for(let i=0;i<6;i++)hiss(i*.16,.11,900,.35)},go:m=>[523,659,784,1047].slice(0,4).forEach((f,i)=>tone(f*Math.pow(1.06,m-1),i*.09,.3,'triangle',.17)),
 dead:()=>[392,349,311,262].forEach((f,i)=>tone(f,i*.24,.4,'triangle',.18)),win:()=>[523,523,523,698,880,784,880,1047].forEach((f,i)=>tone(f,[0,.13,.26,.4,.62,.84,.98,1.12][i],.4,'triangle',.18))};
/* ---------- backgrounds ---------- */
/* ---------- run state ---------- */
let G=null,D={},uid=0,busy=false,held=null,holdTimer=0;
const steps=4, LV=()=>({say:G.li===0}), R=()=>G.rounds[G.ri], left=()=>R().s.filter(i=>!G.done[i]);
const mk=(w,o={})=>({id:++uid,w,...o});
/* the story of this world and level; with ten sentences a second story follows: same level, another world */
const textOf=(w,l)=>TX[C.worlds[w][l]];
function otherWorld(w,l){const i=WK.indexOf(w),o=WK.map((_,k)=>WK[(i+1+k)%WK.length]).filter(x=>x!==w);return o.reduce((a,x)=>(S.plays[C.worlds[x][l]]||0)<(S.plays[C.worlds[a][l]]||0)?x:a)}
const slot0=(w,l)=>w+(l+1)+(S.ten?'x':'');
function start(li){audio();$('home').hidden=true;$('over').hidden=true;$('story').hidden=true;G={from:slot0(S.skin,li),fw:S.skin,fl:li,li,score:0,streak:0,pos:0};music();level()}
async function level(){const t=textOf(S.skin,G.li),T=[t],me=G;if(S.ten)T.push(textOf(otherWorld(S.skin,G.li),G.li));T.forEach(x=>S.plays[x.id]=(S.plays[x.id]||0)+1);save();
  G.texts=T;G.sents=T.flatMap(x=>x.s);G.done=G.sents.map(()=>false);G.rounds=T.flatMap((x,n)=>{const o=n?T[0].s.length:0;return x.rounds?x.rounds.map(q=>({...q,s:q.s.map(i=>i+o)})):x.s.map((s,i)=>({s:[i+o],chain:'',tray:s.t}))});G.ri=0;G.err=0;G.pos=0;G.multi=G.rounds.some(q=>q.s.length>1);G.tips=new Set;$('grove').innerHTML='';
  reel.innerHTML=G.sents.map(()=>'<li></li>').join('');reel.classList.toggle('ten',G.sents.length>5);T.forEach(x=>picks(x).forEach(u=>{(new Image).src=u}));hud();skinUp();clearCars();busy=true;$('boards').innerHTML='';measure0();await packs(T.map(x=>x.id));if(G===me)round(true)}
const picks=x=>x.sheet?[`s/${x.id}.webp`]:x.s.flatMap(s=>[0,1].map(i=>`s/${s.k}_${i}.webp`));
function measure0(){G.chain=[];G.tray=[];G.solo=1;measure();$('head').style.opacity=1;put($('head'),hx(),D.ty+D.ch*.5-D.hh,0,1,true)}
function skinUp(){document.body.dataset.skin=S.skin;const k=K(),P=k.pre;document.body.classList.toggle('gen',!!k.gen);
  [k.head,k.strip,k.deck,k.haz&&k.haz[0],...['g','y','o'].map(x=>k.mark+'_'+x),...(k.gen?[]:[P+'_x',...['w','d','t','p'].flatMap(c=>['l','m','r'].map(z=>`${P}_${c}_${z}`))]),...({train:['tunnel_a','tunnel_b','short_w','short_d','short_t','short_p'],dino:['dune','trex','bone_skull','bone_rib','bone_tail'],bug:['fly_a','fly_b'],rocket:['flame'],air:['jet'],candy:['eat_a','eat_b']}[S.skin]||[])].forEach(n=>{if(n&&!pre[n])(pre[n]=new Image).src=`ui/${n}.webp`})}
const pre={};
function clearCars(){layer.querySelectorAll('.car,.slot').forEach(e=>e.remove())}
const shuffle=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
async function round(first){
  const r=R();clearCars();held=null;G.errs=0;G.solo=!r.chain;
  const roles=G.solo&&G.sents[r.s[0]].r;
  G.chain=r.chain?r.chain.split('|').map(w=>mk(w,{fixed:1,pre:1})):[];
  let words=r.tray?r.tray.split('|'):[];let tr=words.map((w,i)=>mk(w,{role:roles?roles[i]:''}));
  if(tr.length>1){const o=tr.map(x=>x.w).join();let n=0;do shuffle(tr);while(tr.map(x=>x.w).join()===o&&n++<20)}
  G.tray=[...tr,...r.s.map(i=>mk(G.sents[i].p,{pun:1}))];
  boards();measure();draw(true);busy=true;hand(false);
  if(G.arrive){const back=G.arrive;G.arrive=0;const H=$('head'),y=D.ty+D.ch*.5-D.hh;if(back===1)document.querySelectorAll('.tun').forEach(e=>e.classList.add('back'));put(H,D.w+20,y,0,1,true);H.classList.add('chug');stepSnd();put(H,hx(),y);setTimeout(()=>H.classList.remove('chug'),900)}
  if(first){await say(S.skin)}
  const q=G.solo?(tr.length>G.sents[r.s[0]].t.split('|').length?'extra':''):r.tray?'gap':'mix';
  if(q)await say(q);
  busy=false;
  if(G.solo&&G.li===0)await play('s_'+G.sents[r.s[0]].k);else document.querySelectorAll('.board').forEach(b=>b.classList.add('ask'));
  if(!S.taught&&!busy&&G){hand(true);say('tap')}}
function boards(){const r=R();if(!r)return;$('boards').innerHTML=r.s.map(i=>`<button class="board" data-i="${i}" aria-label="Hear the sentence">${scene(G.sents[i].k)}<i><svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.6 6a9 9 0 0 1 0 12" fill="none" stroke="#22304d" stroke-width="2" stroke-linecap="round"/></svg></i></button>`).join('')}
$('boards').addEventListener('click',e=>{const b=e.target.closest('.board');if(!b||busy)return;audio();b.classList.remove('ask');play('s_'+G.sents[b.dataset.i].k)});
/* ---------- geometry ---------- */
const mc=document.createElement('canvas').getContext('2d');
const label=w=>w.replace(/_/g,' ');
const dinoOn=()=>S.skin==='dino', SH=2.86;
function wd(it,fs){if(it.pun)return fs*(K().pk||2);mc.font=`700 ${fs}px Andika, "Trebuchet MS", sans-serif`;return Math.max(fs*2.2,it.hole?fs*2.6:0,mc.measureText(label(it.w)).width+fs*((D.small?.8:1.15)+(K().pw||0)*(D.small?.75:1)))}
function measure(){
  const w=stage.clientWidth,h=stage.clientHeight,th=$('top').getBoundingClientRect().bottom,small=w<640||h<460;
  let np=0;const all=[...G.chain,...G.tray].filter(x=>!x.hole&&(!x.pun||!np++)), n=all.length;
  D={w,h,small};D.haz=small?Math.max(34,w*.09):w*.08;D.hk=small?K().hk:K().hw||K().hk;D.step=w<h&&small?w*.027:small?w*.032:w*.034;D.gap=small?2:3;D.open=small?9:18;
  /* biggest letters that fit on one line; a second line when that is much easier to read and there is room for it */
  const fit=rows=>{let fs=Math.min(rows>1&&w>h?h*.038:40,h*.062,w*.05);for(;fs>9;fs-=.5){let x=D.haz+D.step*steps+fs*D.hk+D.open,row=0;const end=w-(small?4:12);for(const q of all){const l=wd(q,fs)+D.gap+(rows>1?D.open*.8:D.open*Math.min(n,small?3:5)/n);if(x+l>end){row++;x=14}x+=l}if(row<rows)break}return fs};
  let fs=fit(1);D.rows=1;if(h>w||h>600){const f2=fit(2);if(w<640?h>w:f2>fs*1.18&&fs<(h>w?34:25)){fs=f2;D.rows=2}}
  D.fs=fs;D.head=fs*D.hk;D.ch=fs*2.3;
  const trayH=h*(small&&h>w?.27:.255);D.rg=D.ch*1.75;D.ty=h-trayH-D.ch*.95-(D.rows-1)*D.rg;D.trayTop=h-trayH;
  layer.style.fontSize=fs+'px';layer.style.setProperty('--f',fs+'px');
  const bt=th+(small?8:14),bb=D.ty-D.ch*.5-(small?24:46),bh=Math.max(70,bb-bt),nb=R()?R().s.length:1,bw=Math.min(w*(nb>1?.44:.86),bh*4/3);
  Object.assign($('boards').style,{left:0,right:0,top:bt+'px',height:Math.min(bh,bw*.75)+'px'});
  $('msg').style.top=(D.trayTop+4)+'px';
  bed()}
const yAt=()=>D.ty, rAt=()=>0;
const cy=c=>yAt(c.x)+(c.row||0)*D.rg;
const hx=()=>S.skin==='dino'?D.haz+D.step*steps:D.haz+D.step*(steps-G.pos);
function bed(){const dino=dinoOn(),{w,h,ch}=D,u=ch/1.17,im=(n,l,t,wd,ex='')=>`<img class="${n.startsWith('tun')?'tun':''}" src="ui/${n}.webp" alt="" style="left:${l}px;top:${t}px;width:${wd}px;${ex}">`,rows=[...Array(D.rows).keys()],base=D.ty+ch/2;
  const k=K(),sh=dino?ch*1.95:ch*1.12, sy=dino?base-ch*1.42:base-ch*.56; /* strip height and top, so that wheels stand on the near rail */
  let b=rows.map(r=>`<div class="strip" style="top:${sy+r*D.rg}px;height:${sh}px;background-image:url(ui/${k.strip}.webp);background-size:auto 100%"></div>`).join('');
  b+=`<div class="deck" style="top:${D.trayTop-6}px;height:${h-D.trayTop+6}px;background-image:url(ui/${k.deck}.webp)"></div>`;
  const tw=u*2.5*1.5, tl=D.haz*.92-tw*.79, tt=base-tw*640/560*.965;
  if(S.skin==='train')b+=im('tunnel_a',tl,tt,tw);
  if(k.haz){const[n,q,fr,ra,dn]=k.haz,wd=ch*q;D.hz=[D.haz-wd*fr+wd/2,base+(n==='hole'?-ch*.52:ch*dn-wd*ra/2)];b+=`<img class="tun hz ${n}" src="ui/${n}.webp" alt="" style="left:${D.haz-wd*fr}px;top:${n==='hole'?base-ch*.52-wd/2:base+ch*dn-wd*ra}px;width:${wd}px">`;if(n==='ball_w')b+=`<i class="chain" style="left:${D.haz-wd*fr+wd/2}px;height:${Math.max(0,base+ch*dn-wd*ra+2)}px"></i>`}
  b+=[0,1,2,3].map(k=>{const lh=ch*1.62,x=D.haz+D.step*(k+.5)+(dino?D.step*.4:0);return `<img class="lamp" src="ui/${K().mark}_g.webp" alt="" style="left:${x-lh*.145}px;top:${base-ch*(dino?.12:.34)-lh}px;width:${lh*.29}px">`}).join('');
  $('bed').innerHTML=b;
  const dw=ch*7.6,dh=dw*520/1500;
  $('haz').innerHTML=dino?`<div id="sand" style="left:0;top:${base+ch*.42-dh}px;height:${dh}px"><i style="right:${dw-2}px;width:${w*2.4}px;top:14%;bottom:0"></i><img src="ui/dune.webp" alt="" style="right:0;top:0;width:${dw}px"></div>`:S.skin==='train'?im('tunnel_b',tl,tt,tw):'';
  let hd=$('head');if(!hd){hd=document.createElement('div');hd.id='head';layer.append(hd)}hd.innerHTML=`<img src="ui/${k.head}.webp" alt="">`;hd.style.width=D.head+'px';D.hh=D.head*k.hr*(1-(k.hd||0));
  let t=$('touch');if(!t){t=document.createElement('div');t.id='touch';layer.prepend(t);t.addEventListener('pointerdown',e=>{if(!busy&&held)place(held,near(e.clientX,e.clientY))})}
  Object.assign(t.style,{left:0,width:w+'px',top:(D.ty-D.ch*1.3)+'px',height:(D.trayTop-D.ty+D.ch*1.3)+'px'});
  lampUp()}
function lampUp(){const n=steps-G.pos;document.querySelectorAll('.lamp').forEach((c,k)=>{const on=dinoOn()?k>=G.pos:k<n,f=K().mark+'_'+(on?(n===1?'y':'g'):'o');if(!c.src.endsWith(`/${f}.webp`))c.src=`ui/${f}.webp`});
  const s=$('sand');if(s)s.style.transform=`translateX(${G.dead?D.w*1.15+D.ch*5:D.haz*.8+D.step*G.pos}px)`}
/* ---------- drawing cars ---------- */
function elOf(it){let e=$('c'+it.id);if(!e){e=document.createElement('div');e.id='c'+it.id;e.setAttribute('role','button');e.className='car '+(it.role||'')+(it.pun?' pun'+(it.w==='.'?' dot':''):'')+(it.hole?' hole':'');
  if(it.pun){const b=document.createElement('b');b.textContent=it.w;e.append(b)}else if(!it.hole)e.append(label(it.w));
  e.addEventListener('pointerdown',ev=>down(ev,it,e));layer.append(e)}return e}
function put(e,x,y,r=0,s=1,now){if(now){e.style.transition='none'}e.style.translate=`${x}px ${y}px`;e.style.rotate=r+'deg';e.style.scale=s;if(now){e.offsetWidth;e.style.transition=''}}
const size=(e,it,w)=>{e.style.width=w+'px';e.classList.toggle('s',!it.pun&&!it.hole&&w<D.fs*2.75)};
const slotOK=()=>{if(!held)return[];const c=G.chain.filter(x=>x!==held);if(held.pun)return G.solo?(c.length&&!c.some(x=>x.hole)?[c.length]:[]):c.map((x,i)=>i+1);const h=c.map((x,i)=>x.hole?i:-1).filter(i=>i>=0);return h.length?h:[...c.keys(),c.length]};
function draw(now){
  const open=held?new Set(slotOK()):new Set, c=held&&G.chain.includes(held)?G.chain.filter(x=>x!==held):G.chain, holes=c.some(x=>x.hole);
  let x=hx()+D.head,row=0;D.slots=[];const H=$('head');put(H,hx(),D.ty+D.ch*.5-D.hh,0,1,now);
  layer.querySelectorAll('.slot').forEach(e=>e.remove());
  const slot=i=>{if(!open.has(i)||holes)return;if(D.rows>1&&!row&&x+D.open>D.w-2){row=1;x=14}const sx=x+D.open/2;D.slots.push([i,sx,row]);const s=document.createElement('div');s.className='slot'+(G.mark===i&&held&&held.pun===(G.markPun?1:undefined)?' next':'');s.textContent='+';s.style.translate=`${sx}px ${yAt(sx)+row*D.rg-D.ch*.74}px`;layer.append(s);x+=D.open};
  c.forEach((it,i)=>{const e=elOf(it),w=wd(it,D.fs);if(D.rows>1&&!row&&x+w+(open.has(i)&&!holes?D.open:0)>D.w-4){row=1;x=14}slot(i);size(e,it,w);const m=x+w/2;it.x=m;it.row=row;put(e,x,cy(it)-D.ch*.5,rAt(m),1,now);if(holes&&open.has(i)&&it.hole)D.slots.push([i,m,row]);e.className=e.className.replace(/ (fix|held|next)\b/g,'')+(it.fixed&&!it.pre?' fix':'')+(it.hole&&c.findIndex(z=>z.hole)===i?' next':'');x+=w+D.gap});slot(c.length);D.end=x;
  tray(now)}
function tray(now){const t=G.tray,top=D.trayTop+(D.small?12:20),H=D.h-top-Math.max(8,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb'))||0)-4;
  let k=D.small?1.9:1.45,rows;const g=D.small?8:14,maxw=D.w-24;
  for(;k>.8;k-=.05){rows=[[]];let x=0;for(const it of t){const w=wd(it,D.fs)*k;if(x+w>maxw&&x){rows.push([]);x=0}rows[rows.length-1].push(it);x+=w+g}if(rows.length*(D.ch*k*1.22+g*.5)<=H)break}
  const rh=D.ch*k*1.22+g*.5;let y=top+Math.max(0,(H-rows.length*rh)/2);
  for(const r of rows){let x=(D.w-r.reduce((a,it)=>a+wd(it,D.fs)*k+g,-g))/2;for(const it of r){const w=wd(it,D.fs),e=elOf(it);size(e,it,w);put(e,x+w*(k-1)/2,y+D.ch*(k-1)/2-(it===held?7:0),0,k,now);e.className=e.className.replace(/ (fix|held)\b/g,'')+(it===held?' held':'');x+=w*k+g}y+=rh}
  if(held&&G.chain.includes(held))elOf(held).classList.add('held')}
/* ---------- touch ---------- */
let drag=null;
function voice(it){const e=elOf(it);e.classList.remove('say');e.offsetWidth;e.classList.add('say');play(wkey(it))}
function down(ev,it,e){if(busy)return;ev.preventDefault();ev.stopPropagation();audio();hand(false);document.querySelectorAll('.hint').forEach(x=>x.classList.remove('hint'));
  const inC=G.chain.includes(it);if(inC&&held&&held!==it){place(held,near(ev.clientX,ev.clientY));return}
  voice(it);if(inC&&it.fixed)return;fx.pick();held=it;draw();
  const b=e.getBoundingClientRect();drag={it,e,x:ev.clientX,y:ev.clientY,ox:ev.clientX-b.left-b.width/2,oy:ev.clientY-b.top-b.height/2,on:false,id:ev.pointerId};try{e.setPointerCapture(ev.pointerId)}catch(x){}}
addEventListener('pointermove',ev=>{if(!drag||ev.pointerId!==drag.id)return;if(!drag.on&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<10)return;drag.on=true;const e=drag.e;e.classList.add('drag');put(e,ev.clientX-drag.ox-e.offsetWidth/2,ev.clientY-drag.oy-e.offsetHeight/2,0,1.15)});
const lift=ev=>{if(!drag||ev.pointerId!==drag.id)return;const d=drag;drag=null;d.e.classList.remove('drag');if(!d.on||busy){return}
  if(ev.type==='pointerup'&&ev.clientY<D.trayTop+4&&ev.clientY>D.ty-D.ch*2.4&&slotOK().length)place(d.it,near(ev.clientX,ev.clientY));else{if(G.chain.includes(d.it)&&ev.clientY>=D.trayTop){toTray(d.it);fx.back()}held=null;draw()}};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
stage.addEventListener('pointerdown',e=>{if(!G||busy||!held||e.clientY<D.trayTop||e.target.closest('.car'))return;if(G.chain.includes(held)){toTray(held);fx.back()}held=null;draw()});
function near(x,y){let s=D.slots||[];if(!s.length)return -1;if(D.rows>1){const k=y>D.ty+D.rg*.45?1:0,q=s.filter(a=>a[2]===k);if(q.length)s=q}return s.reduce((a,b)=>Math.abs(b[1]-x)<Math.abs(a[1]-x)?b:a)[0]}
function toTray(it){const i=G.chain.indexOf(it);if(i>=0)G.chain.splice(i,1);if(!G.tray.includes(it))G.tray.push(it)}
async function place(it,i){
  if(i<0){if(it.pun&&G.chain.some(x=>x.hole)){fx.back();say('gap')}held=null;draw();return}
  G.tray=G.tray.filter(x=>x!==it);G.chain=G.chain.filter(x=>x!==it);
  if(G.chain[i]&&G.chain[i].hole){const h=G.chain[i],e=$('c'+h.id);if(e)e.remove();G.chain[i]=it}else G.chain.splice(i,0,it);
  held=null;fx.put();S.taught=1;draw();puff(it.x,cy(it),3);
  if(it.pun){busy=true;await W(420);await judge(it);return}
  if(G.solo&&!G.tips.has('end')&&!G.tray.some(x=>!x.pun)&&!G.chain.some(x=>x.hole)){G.tips.add('end');await W(700);if(G&&!busy&&!held){const p=G.tray.find(x=>x.pun);if(p){elOf(p).classList.add('hint');say(p.w==='.'?'end':p.w==='?'?'ask':'bang')}}}}
/* ---------- right or wrong ---------- */
const toks=i=>G.sents[i].t.split('|');
async function judge(p){
  const at=G.chain.indexOf(p),before=G.chain.slice(0,at).map(x=>x.w);
  let hit=-1;for(const i of left()){const t=toks(i);if(G.sents[i].p!==p.w)continue;if(before.slice(-t.length).join('|')===t.join('|')&&(!G.solo||before.length===t.length)){hit=i;break}}
  if(hit>=0)return good(hit,at);
  const s=G.solo&&G.sents[R().s[0]],odd=s&&s.odd&&s.odd[before.join(' ').replace(/_/g,' ')];
  if(odd)return funny(p,odd);
  return wrong(p,at)}
async function good(i,at){
  const s=G.sents[i],n=toks(i).length,run=G.chain.slice(at-n,at+1),clean=!G.errs,st=S.stat[s.k]||(S.stat[s.k]=[0,0]);st[0]++;if(clean)st[1]++;
  if(clean){G.streak++;G.pos=Math.max(0,G.pos-1)}
  const m=Math.max(1,Math.min(5,G.streak)),words=s.t.split(/[|_]/).length,pts=(words*10+([50,30,10][G.errs]||0))*m;
  const b=document.querySelector(`.board[data-i="${i}"]`);
  for(let k=0;k<run.length;k++){const e=elOf(run[k]);e.classList.add('lit');fx.couple(k);if(S.skin==='dino')bone(e,k,run.length);await W(95)}
  G.score+=pts;hud(true);pop(`+${pts}`,run[run.length>>1].x,yAt(0)-D.ch*1.2);fx.go(m);if(b){b.classList.remove('ask');b.firstElementChild.classList.add('live')}
  lampUp();G.errs=0;G.mark=null;await W(320);await play('s_'+s.k);await W(250);
  /* the finished cars leave for the strip */
  const li=reel.children[i];await depart(run,run.length===G.chain.length);
  run.forEach(c=>{const e=$('c'+c.id);if(e)e.remove()});G.chain.splice(at-n,n+1);$('head').style.opacity=1;fx.couple(4);
  G.done[i]=true;li.className='on';li.innerHTML=scene(s.k,'',1);if(b)b.classList.add('done');save();draw();
  if(left().length){busy=false;await W(200);if(R().s.length>1)say(['ok1','ok4'][Math.random()*2|0]);return}
  if(G.streak>=3&&clean)await say(G.streak>=5?'ok3':'ok2');
  if(++G.ri<G.rounds.length)return round();
  finish()}
/* the finished sentence drives away: on the main line when it is the whole train, on a siding when other cars stay behind */
async function depart(run,whole){
  const H=$('head'),B=run.map(c=>({c,e:elOf(c)}));
  if(S.skin==='dino'){
    const x=(run[0].x+run[Math.min(run.length-1,3)].x)/2,tw=D.ch*5.4,y=cy(run[0])+D.ch*.7-tw*.86;
    B.forEach(({c,e},k)=>{setTimeout(()=>{puff(c.x,cy(c)-D.ch*.4,3);e.style.transition='opacity .25s,scale .25s';e.style.opacity=0;e.style.scale=.6},k*55)});await W(run.length*55+120);
    const d=document.createElement('div');d.className='trex';d.style.width=tw+'px';d.innerHTML='<img src="ui/trex.webp" alt="">';d.style.translate=`${Math.max(4,x-tw/2)}px ${y}px`;$('fx').append(d);fx.roar();await W(850);
    d.classList.add('run');d.offsetWidth;d.style.translate=`${-tw*1.2}px ${y}px`;const t=setInterval(()=>{const r=d.getBoundingClientRect();puff(r.left+r.width*.6,cy(run[0])+D.ch*.2,2);hiss(0,.07,160,.5)},190);await W(1650);clearInterval(t);d.remove();return}
  if(S.skin==='bug')return butterfly(run,whole);
  if(K().up)return standUp(run,whole);
  if(S.skin==='candy')return munch(run,whole);
  if(S.skin==='film')return reelIn(run,whole);
  if(!K().drive&&S.skin!=='train')return flyAway(run,whole);
  let L=H,dy=0,sd,tr=[];
  const air=!!K().drive,horn=()=>air?[659,523].forEach((f,i)=>tone(f,i*.35,.6,'sine',.2)):fx.whistle();
  if(whole){horn();document.querySelectorAll('.tun').forEach(e=>{e.style.transition='translate .7s ease-in-out';e.style.translate=`${-D.w*.5}px 0`});await W(650)}
  else{
    dy=D.trayTop+D.ch*.95-cy(run[0]);const x0=run[0].x-B[0].e.offsetWidth/2-D.head,base=D.ty+D.ch/2;
    tr=G.tray.map(elOf);tr.forEach(e=>e.style.opacity=0);
    sd=document.createElement('div');sd.className='strip siding';sd.style.cssText=`top:${base-D.ch*.56+(D.trayTop+D.ch*.95-D.ty)}px;height:${D.ch*1.12}px;background-image:url(ui/${K().strip}.webp)`;layer.prepend(sd);
    L=document.createElement('div');L.className='loco2';L.style.width=D.head+'px';L.innerHTML=`<img src="ui/${K().head}.webp" alt="">`;layer.append(L);
    const ly=D.trayTop+D.ch*.95+D.ch*.5-D.hh;L.style.translate=`${D.w+20}px ${ly}px`;L.offsetWidth;L.classList.add('chug');fx.chug();L.style.transition='translate .8s cubic-bezier(.2,.6,.4,1)';L.style.translate=`${x0}px ${ly}px`;L.dataset.y=ly;await W(850);
    B.forEach(({c,e},k)=>{e.style.zIndex=6;e.style.transition=`translate .32s ${k*.06}s cubic-bezier(.5,0,.8,1.2)`;e.style.translate=`${c.x-e.offsetWidth/2}px ${D.trayTop+D.ch*.45}px`;setTimeout(()=>fx.couple(k),k*60+300)});await W(420+run.length*60);horn();await W(300)}
  const far=Math.max(...B.map(({c})=>c.x))+D.ch*3+(D.rows>1?D.w*.2:0),ms=1900,go=`translate ${ms}ms cubic-bezier(.55,0,.8,.45)`,mv=(e,x,y)=>{e.style.transition=go;e.style.translate=`${x-far}px ${y}px`};
  L.classList.add('chug');if(air){hiss(0,1.8,300,.35);tone(95,0,1.6,'sawtooth',.05,150)}else{fx.chug();setTimeout(fx.chug,800)}
  B.forEach(({c,e})=>{e.classList.remove('lit');e.classList.add('roll');mv(e,c.x-e.offsetWidth/2,cy(c)-D.ch*.5+(whole?0:D.trayTop+D.ch*.45-(cy(c)-D.ch*.5)))});
  if(whole)mv(L,hx(),D.ty+D.ch*.5-D.hh);else mv(L,run[0].x-B[0].e.offsetWidth/2-D.head,+L.dataset.y);
  const t=setInterval(()=>{const r=L.getBoundingClientRect();if(r.right>0)puff(r.left+r.width*.3,r.top-D.ch*.1,2)},130);
  await W(ms+60);clearInterval(t);L.classList.remove('chug');if(air)await jet();
  if(whole){H.style.transition='';G.arrive=1;put(H,D.w+20,D.ty+D.ch*.5-D.hh,0,1,true)}
  else{sd.remove();L.remove();tr.forEach(e=>e.style.opacity='')}
}
const stepSnd=()=>{if(S.skin==='train')fx.chug();else if(S.skin==='rocket'){hiss(0,.7,420,.3);tone(120,0,.6,'sawtooth',.04,200)}else if(S.skin==='dragon')[0,.18,.36,.54].forEach(t=>tone(150,t,.16,'sine',.3,70));else[0,.14,.28,.42].forEach((t,i)=>tone(i%2?620:520,t,.09,'sine',.09,700))};
/* the pieces burst and a butterfly flies out */
async function butterfly(run,whole){
  const H=$('head'),x=(run[0].x+run[Math.min(run.length-1,3)].x)/2,tw=D.ch*4.6,y=cy(run[0])-tw*.5;
  if(whole)H.style.opacity=0;run.forEach((c,k)=>{const e=elOf(c);setTimeout(()=>{puff(c.x,cy(c)-D.ch*.4,3);e.style.transition='opacity .25s,scale .25s';e.style.opacity=0;e.style.scale=.6},k*55)});await W(run.length*55+120);
  const d=document.createElement('div');d.className='bfly';d.style.width=tw+'px';d.innerHTML='<img src="ui/fly_a.webp" alt=""><img class="b" src="ui/fly_b.webp" alt="">';$('fx').append(d);
  [784,988,1175,1568].forEach((f,i)=>tone(f,i*.09,.3,'sine',.12));const x0=Math.max(4,Math.min(D.w-tw-4,x-tw/2)),T=FAST?60:3000,t0=performance.now();
  await new Promise(r=>{const f=now=>{const t=Math.min(1,(now-t0)/T),q=Math.max(0,(t-.22)/.78),e=q*q*(1.6-.6*q);d.style.translate=`${x0+Math.sin(q*5.5)*D.w*.13+e*D.w*.25}px ${y-e*(y+tw*1.1)+Math.sin(t*14)*D.ch*.08}px`;d.style.rotate=Math.cos(q*5.5)*q*14+'deg';t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  d.remove();if(whole){G.arrive=2;put(H,D.w+20,D.ty+D.ch*.5-D.hh,0,1,true)}}
/* the whole thing takes off: the dragon swims through the air, the rocket fires its engine */
async function flyAway(run,whole){
  const H=$('head'),dr=S.skin==='dragon';let L=H;const el=run.map(c=>{const e=elOf(c);return{e,w:e.offsetWidth,x:c.x-e.offsetWidth/2,y:cy(c)-D.ch*.5}});
  if(whole){document.querySelectorAll('.tun').forEach(e=>{e.style.transition='translate .7s ease-in-out';e.style.translate=`${-D.w*.5}px 0`})}
  else{const up=D.ch*1.55,sx=Math.max(0,4+D.head-el[0].x);el.forEach((q,k)=>{q.y=run[0]?cy(run[0])-D.ch*.5-up:q.y;q.x+=sx;q.e.style.zIndex=7;q.e.style.transition=`translate .35s ${k*.05}s cubic-bezier(.3,1.3,.5,1)`;q.e.style.translate=`${q.x}px ${q.y}px`});fx.go(1);await W(420+run.length*50);
    L=document.createElement('div');L.className='loco2';L.style.width=D.head+'px';L.style.zIndex=8;L.innerHTML=`<img src="ui/${K().head}.webp" alt="">`;L.style.animation='pop .4s';layer.append(L);L.style.translate=`${el[0].x-D.head}px ${el[0].y+D.ch-D.hh}px`;fx.couple(5)}
  const hd={e:L,w:D.head,x:whole?hx():el[0].x-D.head,y:(whole?D.ty-D.ch*.5:el[0].y)+D.ch-D.hh,h:D.hh},all=[hd,...el],tail=el[el.length-1];
  el.forEach(q=>q.e.classList.remove('lit'));
  if(dr){[0,.16,.32,.4,.56,.64,.8].forEach(t=>tone(150,t,.2,'sine',.34,65));[0,.4,.8].forEach(t=>hiss(t,.35,5200,.12));await W(whole?650:350)}
  else{const f=document.createElement('img');f.src='ui/flame.webp';f.className='flame';f.alt='';tail.e.append(f);hiss(0,2.6,380,.5);tone(70,0,2.4,'sawtooth',.07,260);all.forEach(q=>q.e.classList.add('roll'));for(let k=0;k<(FAST?1:5);k++){puff(tail.x+tail.w,tail.y+D.ch*.5,3);await W(130)}}
  const T=FAST?60:dr?2900:2000,t0=performance.now(),top=hd.y+D.hh+D.ch*2;let pf=0;
  await new Promise(r=>{const f=now=>{const t=Math.min(1,(now-t0)/T);for(const q of all){let x,y,a;const c=q.x+q.w/2;
      if(dr){const g=Math.min(1,t*4),u=t*t*(1.7-.7*t),ph=c/(D.ch*2.1)+t*13,am=D.ch*.42*g;x=q.x-u*D.w*.75;y=q.y-u*top*1.15-Math.sin(ph)*am;a=-Math.cos(ph)*g*11}
      else{const g=Math.min(1,t*1.6),d=Math.pow(t,2.3)*(D.w*1.25+tail.x),th=g*g*.2;x=q.x-d;y=q.y-d*.36-(tail.x-q.x)*Math.tan(th);a=th*57.3}
      q.e.style.transition='none';q.e.style.translate=`${x}px ${y}px`;q.e.style.rotate=a+'deg';q.nx=x;q.ny=y}
    if(now-pf>70){pf=now;if(dr)puff(tail.nx+tail.w,tail.ny+D.ch*.4,1);else puff(tail.nx+tail.w+D.ch*.6,tail.ny+D.ch*.4,2)}
    t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  if(whole){H.style.transition='';H.classList.remove('roll');G.arrive=1;put(H,D.w+20,D.ty+D.ch*.5-D.hh,0,1,true)}else L.remove()}
/* the bags are on board: the plane takes off across the screen */
async function jet(){const e=document.createElement('img');e.src='ui/jet.webp';e.alt='';e.className='jet';const w=Math.min(D.w*.62,D.h*.8);e.style.width=w+'px';$('fx').append(e);hiss(0,2.2,520,.5);tone(80,0,2,'sawtooth',.05,300);
  const T=FAST?40:2300,t0=performance.now();await new Promise(r=>{const f=n=>{const t=Math.min(1,(n-t0)/T),q=t*t;e.style.translate=`${D.w-(D.w+w)*(t*.55+q*.45)}px ${D.ty-w*.38-q*D.h*.62}px`;e.style.rotate=q*13+'deg';t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});e.remove()}
/* the fruit gets eaten from the pointed end */
async function munch(run,whole){const H=$('head'),last=run[run.length-1],w=D.ch*3.1,d=document.createElement('div');d.className='bfly eat2';d.style.width=w+'px';d.innerHTML='<img src="ui/eat_a.webp" alt=""><img class="b" src="ui/eat_b.webp" alt="">';$('fx').append(d);
  const el=run.map(c=>{const e=elOf(c);return{e,x:c.x-e.offsetWidth/2,w:e.offsetWidth,y:cy(c),row:c.row||0}});
  for(const row of[1,0]){const g=el.filter(q=>q.row===row);if(!g.length)continue;const x0=g[g.length-1].x+g[g.length-1].w+D.ch*(FAST?.1:1.6),x1=g[0].x-D.ch*.2,T=FAST?40:500+g.length*270,t0=performance.now();let k=g.length-1;
    await new Promise(r=>{const f=n=>{const t=Math.min(1,(n-t0)/T),x=x0+(x1-x0)*t;d.style.translate=`${x-w*.16}px ${g[0].y-w*.6}px`;while(k>=0&&g[k].x+g[k].w*.45>x){const q=g[k--];hiss(0,.09,2600,.5);tone(300+Math.random()*120,0,.07,'square',.06);puff(q.x+q.w*.5,q.y-D.ch*.3,2);q.e.style.transition='none';q.e.style.opacity=0}t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
  [523,659,784].forEach((f,i)=>tone(f,i*.1,.25,'sine',.14));await W(450);d.remove();if(whole){H.style.transition='translate .5s ease-in';put(H,-D.head*1.4,D.ty+D.ch*.5-D.hh);await W(500);H.style.transition='';G.arrive=2;put(H,D.w+20,D.ty+D.ch*.5-D.hh,0,1,true)}}
/* the reel spins and pulls the whole strip in, then rolls away */
async function reelIn(run,whole){const H=$('head'),im=H.firstElementChild,cx=hx()+D.head/2,yy=D.ty+D.ch*.5-D.head/2,el=run.map(c=>{const e=elOf(c);return{e,w:e.offsetWidth,x:c.x,y:cy(c)}});
  const T=FAST?40:1100+run.length*110,t0=performance.now();let clk=0;const end=Math.max(...el.map(q=>q.row?0:q.x+q.w))-cx+D.ch;
  await new Promise(r=>{const f=n=>{const t=Math.min(1,(n-t0)/T),s=t*t*(3-2*t);im.style.rotate=-s*1080+'deg';el.forEach((q,k)=>{const d=q.x-cx,m=Math.min(1,s*1.02*end/Math.max(1,d)),z=m>.8?1-(m-.8)*4.6:1;q.e.style.transition='none';q.e.style.translate=`${cx+d*(1-m)-q.w/2}px ${q.y+(yy-q.y)*m-D.ch*.5}px`;q.e.style.scale=Math.max(.05,z);if(m>=1)q.e.style.opacity=0});if(n-clk>70){clk=n;hiss(0,.03,3200,.25)}t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  el.forEach(q=>q.e.style.opacity=0);[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.3,'triangle',.14));for(let i=0;i<3;i++)spark(cx,yy);await W(420);
  if(whole){document.querySelectorAll('.tun').forEach(e=>{e.style.transition='translate .6s ease-in-out';e.style.translate=`${-D.w*.5}px 0`});H.style.transition=im.style.transition='';H.style.transition='translate 1s cubic-bezier(.5,0,.8,.6)';im.style.transition='rotate 1s cubic-bezier(.5,0,.8,.6)';put(H,-D.head*1.6,D.ty+D.ch*.5-D.hh);im.style.rotate='-1800deg';await W(1000);H.style.transition='';im.style.transition='none';im.style.rotate='0deg';G.arrive=1;put(H,D.w+20,D.ty+D.ch*.5-D.hh,0,1,true);im.offsetWidth;im.style.transition=''}else{im.style.rotate='0deg'}}
/* a tower, an ice cream or a bamboo stands up as tall as the screen, then joins the row in the background */
async function standUp(run,whole){
  const H=$('head'),k=K(),ch=D.ch,g=document.createElement('div');g.className='stand';g.style.cssText=layer.style.cssText;
  let x=0;const add=(e,w,dy)=>{e.removeAttribute('id');e.classList.remove('lit','bad','say','hint','held','fix','chug');e.style.cssText=`width:${w}px;translate:${x}px ${dy}px;transition:none`;g.append(e);x+=w};
  const hd=document.createElement('div');hd.className='loco2';hd.innerHTML=`<img src="ui/${k.head}.webp" alt="">`;add(hd,D.head,ch-D.hh);
  run.forEach(c=>{const e=elOf(c),n=e.cloneNode(true);add(n,e.offsetWidth,0);e.style.opacity=0});
  const Lg=x,x0=whole?hx():Math.max(6,run[0].x-elOf(run[0]).offsetWidth/2-D.head),y0=cy(run[0])-ch*.5,room=D.h-10-(D.small?6:14),q=Math.min(1.7,room/Lg),bx=D.w/2-ch*q*.5,by=D.h-8;
  if(whole)H.style.opacity=0;g.style.width=Lg+'px';g.style.height=ch+'px';$('fx').append(g);
  const put3=(X,Y,a,z)=>g.style.transform=`translate(${X}px,${Y-ch}px) rotate(${a}deg) scale(${z})`; /* the pivot is the lower left corner of the row = the foot */
  const T=FAST?40:1250,t0=performance.now();put3(x0,y0+ch,0,1);
  if(S.skin==='tower'){hiss(0,1.1,300,.35);[196,247,294,392,494].forEach((f,i)=>tone(f,.15+i*.2,.3,'triangle',.14))}else if(S.skin==='ice')[523,659,784,988,1319].forEach((f,i)=>tone(f,.1+i*.2,.35,'sine',.14));else{hiss(0,.9,2400,.2);[294,330,392,494,587].forEach((f,i)=>tone(f,.1+i*.2,.35,'triangle',.13))}
  const run1=(T,fn)=>new Promise(r=>{const t0=performance.now(),f=n=>{const t=Math.min(1,(n-t0)/T);fn(t);t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  const back=t=>{const c=1.35;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
  await run1(T,t=>{const e=t*t*(3-2*t),b=back(t),z=1+(q-1)*e;/* foot moves so that the finished column is centred */put3(x0+(D.w/2+ch*q*.5-x0)*e,y0+ch+(by-y0-ch)*e,-90*b,z)});
  tone(110,0,.25,'sine',.4,60);hiss(0,.18,700,.4);for(let i=0;i<8;i++)puff(D.w/2+(Math.random()-.5)*ch*q*2.2,D.h-ch*.9,1);
  if(S.skin==='tower')for(let i=0;i<4;i++)setTimeout(()=>{hiss(0,.3,1800,.35);spark(D.w*(.2+Math.random()*.6),D.h*(.1+Math.random()*.35))},FAST?0:150+i*230);
  else for(let i=0;i<4;i++)setTimeout(()=>spark(D.w/2+(Math.random()-.5)*D.w*.5,D.h*(.15+Math.random()*.5),S.skin),FAST?0:i*170);
  if(!G.tips.has('up')){G.tips.add('up');await say('up')}else await W(900);
  /* shrink into the row behind the track */
  const n=$('grove').children.length,tot=G.sents.length,B=document.querySelector('.board'),br=B?B.getBoundingClientRect().right+26:D.w,wide=D.w-br>D.w*.17,mh=wide?Math.min(ch*3.6,D.h*.3):Math.min(ch*2,D.h*.085),z2=Math.min(mh/Lg,.42),l0=wide?br:D.w*.05,l1=wide?D.w-14:D.w*.95,gx=l0+(l1-l0)*(n+.5)/tot+ch*z2*.5,gy=wide?D.ty-ch*.5:D.h-5;$('grove').className=wide?'':'low';const fx0=D.w/2+ch*q*.5;
  await run1(FAST?40:700,t=>{const e=t*t*(3-2*t);put3(fx0+(gx-fx0)*e,by+(gy-by)*e-Math.sin(e*3.14)*D.h*.05,-90,q+(z2-q)*e)});
  $('grove').append(g);fx.put();
  if(whole){G.arrive=2;put(H,D.w+20,D.ty+D.ch*.5-D.hh,0,1,true)}}
function spark(x,y,k){const c=k==='ice'?['#ff8fb4','#fff6d8','#8ff0d0']:k==='bamboo'?['#8ed65a','#4fae3a','#ffe08a']:['#ffd23f','#ff6fa5','#6fe0ff'];for(let i=0;i<12;i++){const e=document.createElement('i'),a=i*.5236,q=D.ch*(1.1+Math.random()*.6);e.className='spk';e.style.cssText=`left:${x}px;top:${y}px;width:${D.ch*.2}px;height:${D.ch*.2}px;background:${c[i%3]};--x:${Math.cos(a)*q}px;--y:${Math.sin(a)*q}px`;$('fx').append(e);setTimeout(()=>e.remove(),1000)}}
/* four steps used up */
async function doom(p){const d=S.skin,H=$('head'),[hx0,hy0]=D.hz,all=[H,...G.chain.map(elOf),elOf(p)];
  if(d==='tower'||d==='rice'||d==='film'){const z=document.querySelector('.hz'),n=document.querySelector('.chain');[z,n].forEach(e=>e&&e.classList.add(d==='tower'?'swing':d==='rice'?'swat':'snip'));if(d==='film')[0,.2,.4].forEach(t=>hiss(t,.08,4200,.6));await W(430);hiss(0,.5,500,.9);tone(90,0,.5,'square',.2,35);puff(hx0+D.ch*2,hy0,8);
    all.forEach((e,k)=>{const[x,y]=e.style.translate.split(' ').map(parseFloat);e.style.transition=`translate 1.2s ${k*.04}s cubic-bezier(.3,-.5,.7,1),rotate 1.2s ${k*.04}s`;e.style.translate=`${x+D.w*.18+k*16}px ${D.h+D.ch*3}px`;e.style.rotate=(k%2?-1:1)*(60+k*25)+'deg'});await W(700)}
  else if(d==='ice'){const z=document.querySelector('.hz');if(z)z.classList.add('eat');hiss(0,1.6,900,.25);tone(520,0,1.5,'sine',.12,130);all.forEach((e,k)=>{const h=e.offsetHeight;e.style.transformOrigin='50% 100%';e.style.transition=`transform 1.5s ${k*.09}s ease-in,opacity .5s ${k*.09+1.2}s`;e.style.transform='scale(1.18,.12)';e.style.opacity=.75});await W(all.length*90+600)}
  else if(d==='dragon'){const o=document.createElement('div');o.className='boom';$('fx').append(o);for(let i=0;i<7;i++){setTimeout(()=>{hiss(0,.25,700+Math.random()*1500,.6);tone(110,0,.2,'square',.12,45);puff(hx0+Math.random()*D.ch*3,hy0+(Math.random()-.5)*D.ch*2,4)},i*130)}
    all.forEach((e,k)=>{const[x,y]=e.style.translate.split(' ').map(parseFloat);e.style.transition=`translate 1.1s ${.15+k*.05}s cubic-bezier(.2,-.6,.7,1),rotate 1.1s ${.15+k*.05}s`;e.style.translate=`${x+D.w*.25+k*14}px ${D.h+D.ch*3}px`;e.style.rotate=(k%2?-1:1)*(70+k*20)+'deg'});setTimeout(()=>o.remove(),1500)}
  else{const z=document.querySelector('.hz');if(z)z.classList.add('eat');all.forEach((e,k)=>{const w=e.offsetWidth,h=e.offsetHeight;e.style.transition=`translate .55s ${k*.12}s ease-in,scale .55s ${k*.12}s ease-in,rotate .55s ${k*.12}s ease-in,opacity .1s ${k*.12+.5}s`;e.style.translate=`${hx0-w/2+(d!=='rocket'?D.ch*.45:0)}px ${hy0-h/2}px`;e.style.scale=.05;if(d==='rocket')e.style.rotate='300deg';e.style.opacity=0;setTimeout(()=>d!=='rocket'?tone(260,0,.16,'sine',.25,520):tone(700,0,.4,'sine',.12,90),k*120+350)});await W(all.length*120)}}
function bone(e,k,n){e.classList.add('bone');e.insertAdjacentHTML('beforeend',`<img class="${k===0?'skull':k===n-1?'tail':'rib'}" src="ui/bone_${k===0?'skull':k===n-1?'tail':'rib'}.webp" alt="">`);if(k===0)$('head').style.opacity=0}
async function readBack(cars){for(const c of cars){if(c.hole)continue;const e=elOf(c);e.classList.add('lit');await play(wkey(c));e.classList.remove('lit')}}
async function funny(p,k){const b=document.querySelector('.board'),old=b.firstElementChild.outerHTML;await readBack(G.chain.filter(x=>!x.pun));b.firstElementChild.outerHTML=scene(k,'live');await say('funny');await W(1500);b.firstElementChild.outerHTML=old;b.classList.add('ask');toTray(p);busy=false;draw()}
async function wrong(p,at){
  G.errs++;G.err++;G.streak=0;hud();fx.no();G.chain.forEach(c=>{const e=elOf(c);e.classList.remove('bad');e.offsetWidth;e.classList.add('bad')});
  G.pos++;await W(350);if(G.pos>=steps)return dead(p);
  if(S.skin!=='dino'){$('head').classList.add('chug');stepSnd()}else hiss(0,.8,700,.3);
  lampUp();toTray(p);draw();await W(900);$('head').classList.remove('chug');
  if(G.errs===1){await say('no1');let a=G.chain.slice(0,at);await readBack(a)}
  else if(G.solo)await helpSolo();else await helpMix();
  if(G.pos===steps-1)await say('last');
  busy=false;draw();if(G.errs>1)glow()}
async function helpSolo(){const t=toks(R().s[0]),c=G.chain.filter(x=>!x.hole),old=G.chain;let any=0;/* keep the longest run of words that are already in the right order */
  const n=c.length,m=t.length,T=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n;i--;)for(let j=m;j--;)T[i][j]=c[i].w===t[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const nx=Array(m).fill(null);for(let i=0,j=0;i<n&&j<m;){if(c[i].w===t[j]){nx[j]=c[i];c[i].fixed=1;any++;i++;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++}
  /* same word somewhere else still counts as not placed */
  c.forEach(x=>{if(!nx.includes(x)){x.fixed=0;G.tray.push(x)}});old.forEach(x=>{if(x.hole){const e=$('c'+x.id);if(e)e.remove()}});
  G.chain=nx.map((x,i)=>x||mk('?',{hole:1}));draw();if(any){fx.put();await say('no2')}}
function goal(){/* the order the cars should have, with sentences still mixed as given */
  const have=G.chain.filter(x=>x.pre).map(x=>x.w),need=G.tray.concat(G.chain.filter(x=>!x.pre)).filter(x=>!x.pun);
  return {have,need}}
async function helpMix(){const words=G.chain.filter(x=>!x.pun);G.mark=null;G.markPun=0;
  const full=i=>{const t=toks(i).join('|');for(let k=0;k+toks(i).length<=G.chain.length;k++)if(G.chain.slice(k,k+toks(i).length).map(x=>x.w).join('|')===t)return k+toks(i).length;return -1};
  const L0=left(),ends=L0.map(full);const k=ends.findIndex(e=>e>=0);
  if(k>=0){G.mark=ends[k];G.markPun=1;await say('no4');return}
  words.filter(x=>!x.pre).forEach(x=>{const j=G.chain.indexOf(x),near2=L0.some(i=>{const t=toks(i),q=t.indexOf(x.w);return q>=0&&(q===0||(G.chain[j-1]&&G.chain[j-1].w===t[q-1]))&&(q===t.length-1||(G.chain[j+1]&&G.chain[j+1].w===t[q+1]))});if(!near2){G.chain.splice(j,1);G.tray.push(x)}else x.fixed=1});draw();await say('gap')}
function glow(){
  if(G.solo){if(G.errs<3)return;const t=toks(R().s[0]),i=G.chain.findIndex(x=>x.hole);if(i<0)return;const it=G.tray.find(x=>x.w===t[i]);if(it){elOf(it).classList.add('hint');say('no3').then(ok=>ok&&play(wkey(it)))}}
  else if(G.mark==null){const x=G.tray.find(x=>!x.pun);if(x)elOf(x).classList.add('hint')}else{const p=G.tray.find(x=>x.pun);if(p)elOf(p).classList.add('hint')}}
async function dead(p){G.dead=1;const lvl=LV();toTray(p);lampUp();fx.dead();
  if(K().haz)await doom(p);else if(S.skin!=='dino'){fx.whistle();$('head').classList.add('chug');$('head').style.transition='translate 1.6s ease-in';$('head').style.translate=`${-D.w*1.2}px ${D.ty+D.ch*.5-D.hh}px`;G.chain.forEach(c=>{const e=elOf(c);e.style.transition='translate 1.6s ease-in';put(e,c.x-elOf(c).offsetWidth/2-D.w*1.2,cy(c)-D.ch*.5)})}
  await W(1500);await say('dead_'+S.skin);{const H=$('head');H.style.transition='none';H.style.scale=1;H.style.rotate='0deg';H.style.opacity=1;H.style.transform='';H.style.transformOrigin='';H.offsetWidth;H.style.transition=''}
  const rec=bestUp();over(false,rec)}
/* ---------- screens ---------- */
function bestUp(){const k=G.from,b=S.best[k]||0;if(G.score>b){S.best[k]=G.score;save();return b>0}save();return false}
function hud(p){$('pts').textContent=G.score;const m=$('mul');m.textContent='×'+Math.max(1,Math.min(5,G.streak));m.className=(G.streak>1?'hot':'')+(p?' pop':'')}
const star=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<img src="ui/star.webp" alt="" class="${i<=n?'on':''}">`).join('')}</span>`;
const IC={again:'<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 3.5v4.2h-4.2"/></svg>',home:'<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M6 10v10h12V10"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 5.5l6.5 6.5L13 18.5"/></svg>'};
function over(win,rec){const f=G.from,fw=G.fw,fl=G.fl,sc=G.score,o=$('over');o.innerHTML=`<div class="box"><img src="ui/${win?'trophy':K().head}.webp" alt=""><h2>${win?'You did it!':'Oh no!'}</h2><div class="big">${sc}</div><p>Best ${S.best[f]||0}${rec?' · New best!':''}</p><div class="row"><button class="go alt" id="oHome" aria-label="Home">${IC.home}</button><button class="go" id="oAgain" aria-label="Start again">${IC.again}</button></div></div>`;o.hidden=false;
  if(win)say('win');else say('again');$('oHome').onclick=home;$('oAgain').onclick=()=>{S.skin=fw;start(fl)}}
async function finish(){const n=G.err===0?3:G.err<=2?2:1;G.texts.forEach(t=>S.stars[t.id]=Math.max(S.stars[t.id]||0,n));const rec=bestUp(),me=G,li=G.li,ow=otherWorld(S.skin,li),lastL=li===5;fx.win();
  const o=$('story');o.innerHTML=`<div id="reel">${G.sents.map(s=>`<figure>${scene(s.k)}<figcaption></figcaption></figure>`).join('')}</div><div id="sfoot"><button class="go alt" id="sHome" aria-label="Home">${IC.home}</button>${star(n)}<button class="go same" id="sSame" aria-label="Level ${li+1} again with another story: ${SK[ow].n}"><img src="ui/${SK[ow].icon}.webp" alt=""><b>${li+1}</b></button><button class="go" id="sNext" aria-label="${lastL?'Finish':'Next level'}">${lastL?IC.next:`<b>${li+2}</b>`+IC.next}</button></div>`;
  o.querySelectorAll('figcaption').forEach((c,i)=>c.textContent=plain(G.sents[i]));o.hidden=false;let on=true;
  $('sHome').onclick=()=>{on=false;home()};const go=f=>()=>{on=false;stop();o.hidden=true;f()};$('sSame').onclick=go(()=>{S.skin=ow;save();music();level()});$('sNext').onclick=go(()=>{if(lastL)over(true,rec);else{G.li++;level()}});
  await say('story');const f=[...o.querySelectorAll('figure')],rl=$('reel');
  for(let i=0;i<f.length&&on&&G===me;i++){f.forEach((x,k)=>x.classList.toggle('on',k===i));f[i].firstElementChild.classList.add('live');rl.scrollTo({left:f[i].offsetLeft-(rl.clientWidth-f[i].offsetWidth)/2,behavior:'smooth'});await W(350);if(!on)return;await play('s_'+G.sents[i].k);await W(450)}}
function home(){stop();G=null;music();busy=false;held=null;clearCars();$('over').hidden=$('story').hidden=true;$('home').hidden=false;homeUp()}
const cover={dog:0,frog:1,beach:1,park:4,cat:3,robot:1,lunch:1,window:1};
function homeUp(){$('skins').innerHTML=WK.map(k=>`<button data-k="${k}" aria-pressed="${S.skin===k}" aria-label="${SK[k].n}"><img src="ui/${SK[k].icon}.webp" alt=""></button>`).join('');
  $('wname').innerHTML=`<b>${SK[S.skin].n}</b> ${SK[S.skin].z}`;
  $('ten').innerHTML=[0,1].map(v=>`<button data-v="${v}" aria-pressed="${!!S.ten===!!v}" aria-label="${v?10:5} sentences">${v?10:5}</button>`).join('')+'<span>句</span>';
  $('stops').innerHTML=GR.map((g,l)=>{const t=textOf(S.skin,l),b=S.best[slot0(S.skin,l)];return `<li><button data-i="${l}" aria-label="Level ${l+1}">${scene(t.s[t.sheet?(C.cover||{})[t.id]||0:cover[t.id]||0].k,'',1)}<span class="lrow">${l+1}${star(S.stars[t.id]||0)}</span><small class="gr">${g.y}<br>${g.w}</small>${b?`<small class="bs">Best ${b}</small>`:''}</button></li>`}).join('');skinUp()}
$('skins').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();S.skin=b.dataset.k;save();homeUp();say(S.skin)};
$('ten').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();S.ten=+b.dataset.v;save();fx.pick();homeUp()};
$('stops').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.i)};
$('bHome').onclick=()=>{if(!busy)home()};
$('bAdult').onclick=()=>{const d=$('adult'),row=Object.values(TX).flatMap(t=>t.s).filter(s=>S.stat[s.k]),lvT=l=>WK.map(w=>textOf(w,l));
  d.innerHTML=`<h2>給家長</h2><ul><li>按字會念；再點車廂之間的 ＋，或直接拖上去。句號放最後才判定。</li><li>錯一次前進一步，四步到底就從選的起點重來。一次就排對退一步。</li><li>同一句第二次錯會留下排對的字，第三次提示下一個字。</li><li>每節 10 分，第一次就對加 50；連續第一次就對，倍數最高 ×5。</li><li>同一級的句型一樣，換世界就換情境和單字：先在同一級玩幾個世界，再往上一級。</li></ul><h3>六個等級</h3><div id="lvs"></div><p class="nt">年級與劍橋等級是依句型和單字估的，供參考。</p><h3>每句一次就排對的次數</h3><ul id="st"></ul><button id="aS">聲音：${S.snd?'開':'關'}</button><button id="aM">配樂：${S.mus?'開':'關'}</button><button id="aR">清除紀錄</button><button id="aX">關閉</button>`;
  $('lvs').innerHTML=GR.map((g,l)=>{const T=lvT(l),q=T.flatMap(t=>t.s).map(s=>S.stat[s.k]).filter(Boolean),a=q.reduce((x,y)=>x+y[0],0),c=q.reduce((x,y)=>x+y[1],0),p=a?Math.round(c/a*100):0,n=T.filter(t=>S.stars[t.id]).length;return `<section><h4><b>${l+1}</b>${g.y}<i>${g.w}</i></h4><p>${g.g}</p><p class="ex">${plain(T[l%T.length].s[l===0?0:1])}</p><p class="rt">玩過 ${n} / ${T.length} 個世界${a?`・一次就對 ${p}%（${c} / ${a}）${a<10?'':p>=80?'　可以往上一級':p<50?'　先退一級或留在這級':'　留在這級正好'}`:''}　<span>劍橋 ${g.c}</span></p></section>`}).join('');
  const u=$('st');if(!row.length)u.innerHTML='<li>還沒有紀錄</li>';row.sort((a,b)=>S.stat[a.k][1]/S.stat[a.k][0]-S.stat[b.k][1]/S.stat[b.k][0]).forEach(s=>{const li=document.createElement('li');li.textContent=`${plain(s)}　${S.stat[s.k][1]} / ${S.stat[s.k][0]}`;u.append(li)});
  $('aS').onclick=e=>{S.snd=S.snd?0:1;save();e.target.textContent='聲音：'+(S.snd?'開':'關')};$('aM').onclick=()=>musBtn();let sure=0;$('aR').onclick=e=>{if(!sure){sure=1;e.target.textContent='再按一次就清除';return}S={skin:S.skin,best:{},stars:{},plays:{},stat:{},snd:S.snd,mus:S.mus,ten:S.ten};save();homeUp();d.close()};$('aX').onclick=()=>d.close();d.showModal();d.scrollTop=0;if(document.activeElement)document.activeElement.blur()};
function musBtn(){S.mus=S.mus?0:1;save();audio();music();musUp()}
function musUp(){document.querySelectorAll('.mus').forEach(b=>b.setAttribute('aria-pressed',!!S.mus));const a=$('aM');if(a)a.textContent='配樂：'+(S.mus?'開':'關')}
document.querySelectorAll('.mus').forEach(b=>b.onclick=musBtn);musUp();
document.addEventListener('pointerdown',()=>audio(),{once:true,capture:true});
/* ---------- little effects ---------- */
function pop(t,x,y){const e=document.createElement('div');e.className='pf';e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';$('fx').append(e);setTimeout(()=>e.remove(),1400)}
function puff(x,y,n){for(let i=0;i<n;i++){const e=document.createElement('div'),s=D.ch*(.3+Math.random()*.4);e.className='puff';e.style.cssText=`left:${x-s/2+(Math.random()-.5)*D.ch}px;top:${y}px;width:${s}px;height:${s}px;--dx:${(Math.random()-.5)*60}px;animation-delay:${i*50}ms`;e.style.background=K().dust;$('fx').append(e);setTimeout(()=>e.remove(),1100)}}
function hand(on){const m=$('msg');m.classList.toggle('on',on);if(on){m.textContent='Tap a word. Then tap a space.';const it=G.tray.find(x=>!x.pun);if(it)elOf(it).classList.add('hint')}}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(G&&!G.dead&&$('story').hidden&&$('over').hidden){measure();draw(true)}},120)});
document.addEventListener('gesturestart',e=>e.preventDefault());
if(FAST||location.hash==='#dbg')window.__g={mus:()=>[mu&&mu.k,!!(mu&&mu.s),mg&&mg.gain.value,ac&&ac.state],get G(){return G},get busy(){return busy},get held(){return held},D:()=>D,S,elOf,slotOK,toks:i=>toks(i),start,home,level,pick:(w,t)=>{S.skin=w;S.ten=t;homeUp()},WK};
homeUp();load();(document.fonts?document.fonts.load('700 20px Andika'):Promise.resolve()).then(()=>{if(G){measure();draw(true)}},()=>{});
}
