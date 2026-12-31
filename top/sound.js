// 聲音：音效一條、喊招語音一條、兩首音樂。思考時音樂會變悶、只剩心跳鼓
const AU=(()=>{
let x=null,master,mg,mf,sg,vg,hum=null,buf={},J={sfx:null,voice:null},cur=null,curN="",hb=0,ready=null,set={mu:1,vo:1};
const LOOP={home:[.15,30.96774],battle:[.15,45.71429],battle2:[.15,44.13793],diary:[.15,37.89474]};
const load=async n=>{if(buf[n])return buf[n];try{const a=await new Blob(await Promise.all((n==="voice"?["voice.p0.bin","voice.p1.bin"]:[n+".mp3"]).map(async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.blob()}))).arrayBuffer();return buf[n]=await new Promise((o,e)=>x.decodeAudioData(a,o,e))}catch(e){return null}};
const js=async n=>{try{return await(await fetch(n+".json")).json()}catch(e){return{}}};
function init(){
  if(x){if(x.state!=="running")x.resume().catch(()=>{});return ready}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return ready=Promise.resolve();
  x=new C();const cp=x.createDynamicsCompressor();cp.threshold.value=-10;cp.ratio.value=5;cp.release.value=.18;master=x.createGain();master.gain.value=.95;master.connect(cp);cp.connect(x.destination);
  mf=x.createBiquadFilter();mf.type="lowpass";mf.frequency.value=18000;mg=x.createGain();mg.gain.value=.34;mg.connect(mf);mf.connect(master);sg=x.createGain();sg.gain.value=.8;sg.connect(master);vg=x.createGain();vg.gain.value=1.25;vg.connect(master);
  x.resume().catch(()=>{});
  ready=Promise.all([js("sfx").then(j=>J.sfx=j),js("voice").then(j=>J.voice=j),load("sfx"),load("home"),load("voice"),load("battle")]);return ready}
const play=(b,o,at,d,v=1,r=1)=>{const s=x.createBufferSource(),q=x.createGain();s.buffer=b;s.playbackRate.value=r;q.gain.value=v;s.connect(q);q.connect(o);s.start(0,at,d);return s};
function sfx(n,v=1,r=1){if(!x||!buf.sfx||!J.sfx||!J.sfx[n])return;const[a,d]=J.sfx[n];play(buf.sfx,sg,a,d,v,r)}
function voice(k){if(!set.vo||!x||!buf.voice||!J.voice||!J.voice[k])return 0;const[a,d]=J.voice[k];const t=x.currentTime;mg.gain.cancelScheduledValues(t);mg.gain.setTargetAtTime(.1,t,.05);mg.gain.setTargetAtTime(.34,t+d,.25);play(buf.voice,vg,a,d);return d}
async function music(n,r=1){curN=n;if(!x)return;if(cur&&cur.n===n&&cur.r===r)return;const b=n&&set.mu?await load(n):null;if(curN!==n)return;const t=x.currentTime;if(cur){const c=cur;c.g.gain.setTargetAtTime(0,t,.14);c.s.stop(t+.9);cur=null}if(!b)return;const s=x.createBufferSource(),q=x.createGain();s.buffer=b;s.loop=true;s.loopStart=LOOP[n][0];s.loopEnd=LOOP[n][0]+LOOP[n][1];s.playbackRate.value=r;q.gain.value=0;q.gain.setTargetAtTime(1,t,.1);s.connect(q);q.connect(mg);s.start(0,.15);cur={s,g:q,n,r}}
function think(on){clearInterval(hb);if(!x)return;const t=x.currentTime;mf.frequency.cancelScheduledValues(t);mf.frequency.setTargetAtTime(on?260:18000,t,on?.12:.05);if(on)hb=setInterval(()=>sfx("heart",.8),1150)}
function spin(v){ // 陀螺嗡嗡聲：v 0–1
  if(!x)return;if(!hum){const o=x.createOscillator(),o2=x.createOscillator(),f=x.createBiquadFilter(),q=x.createGain(),l=x.createOscillator(),lg=x.createGain();o.type="sawtooth";o2.type="triangle";f.type="lowpass";f.frequency.value=620;q.gain.value=0;l.frequency.value=23;lg.gain.value=.012;l.connect(lg);lg.connect(q.gain);o.connect(f);o2.connect(f);f.connect(q);q.connect(master);o.start();o2.start();l.start();hum={o,o2,q,lg}}
  const t=x.currentTime;hum.q.gain.setTargetAtTime(v>0?.02+.018*v:0,t,.12);hum.lg.gain.setTargetAtTime(v>0?.012:0,t,.1);hum.o.frequency.setTargetAtTime(70+90*v,t,.2);hum.o2.frequency.setTargetAtTime(141+180*v,t,.2)}
document.addEventListener("visibilitychange",()=>{if(x)document.hidden?x.suspend().catch(()=>{}):x.resume().catch(()=>{})});
return{init,sfx,voice,music,think,spin,has:k=>!!(J.voice&&J.voice[k]),setMu(v){set.mu=v;const n=curN;if(cur&&!v){cur.g.gain.value=0;cur.s.stop();cur=null}if(v){curN="";music(n)}},setVo(v){set.vo=v}};
})();
