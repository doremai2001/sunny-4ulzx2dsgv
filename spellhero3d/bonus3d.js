/* 咒語勇者3D — the surprise tent's three mini-games in 3D.
   The game itself is untouched: its buttons (falling letters, balloons, picture cards) stay in the page and are still what
   the child taps. This file draws a picture over them: every frame it looks where each button is and puts a 3D letter tile,
   balloon or card in exactly that spot, inside a striped tent with the hero and the pet watching from the floor. */
import {THREE,makeMonster,lookUp,envFor} from './battle3d.js';
import {AIHero} from './aihero.js';
import {makePet} from './pet3d.js';

const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,col=c=>new THREE.Color(c);
const SM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));
const FOV=28,DIST=12,VH=2*DIST*Math.tan(FOV/2*Math.PI/180),FLOOR=-VH/2+.62;
let V=null;

/* ---------- textures drawn once ---------- */
const TX={};
function textTex(ch,ink,emoji){const k=ch+'|'+ink+(emoji?'e':'');if(TX[k])return TX[k];const c=document.createElement('canvas');c.width=c.height=emoji?256:128;const x=c.getContext('2d');x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
  x.font=emoji?'190px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif':'700 96px "Andika","Baloo 2",system-ui,sans-serif';const wd=x.measureText(ch).width,fit=Math.min(1,c.width*.92/Math.max(1,wd));x.translate(c.width/2,c.height*(emoji?.56:.54));x.scale(fit,fit);x.fillText(ch,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return TX[k]=t;}
/* a drawing that lives in the page as an inline SVG, copied onto a square so it can sit on a card */
function svgTex(svg){const c=document.createElement('canvas');c.width=c.height=256;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;try{const n=svg.cloneNode(true);n.setAttribute('xmlns','http://www.w3.org/2000/svg');n.setAttribute('width','256');n.setAttribute('height','256');
    const im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0,256,256);t.needsUpdate=true;};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(n));}catch(e){}return t;}
function imgTex(src){if(TX[src])return TX[src];const t=new THREE.TextureLoader().load(src);t.colorSpace=THREE.SRGBColorSpace;return TX[src]=t;}
/* the tent wall: stripes fanning down from the top of the pole, a scalloped edge, and a row of little flags */
function tentTex(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d'),cx=512,cy=-380,N=22;
  for(let i=0;i<N;i++){const a0=Math.PI*(.5-.42)+Math.PI*.84*i/N,a1=Math.PI*(.5-.42)+Math.PI*.84*(i+1)/N;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a0)*2400,cy+Math.sin(a0)*2400);x.lineTo(cx+Math.cos(a1)*2400,cy+Math.sin(a1)*2400);x.closePath();x.fillStyle=i%2?'#f6e7c8':'#d9584a';x.fill();}
  const g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'rgba(60,20,40,.42)');g.addColorStop(.35,'rgba(60,20,40,0)');g.addColorStop(.7,'rgba(40,20,50,0)');g.addColorStop(1,'rgba(40,20,50,.5)');x.fillStyle=g;x.fillRect(0,0,1024,1024);
  const glow=x.createRadialGradient(512,330,20,512,330,560);glow.addColorStop(0,'rgba(255,240,190,.36)');glow.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=glow;x.fillRect(0,0,1024,1024);
  x.fillStyle='#8f2f3a';x.fillRect(0,0,1024,70);for(let i=0;i<16;i++){x.beginPath();x.arc(32+i*64,70,32,0,Math.PI);x.fillStyle=i%2?'#ffd447':'#8f2f3a';x.fill();}
  x.strokeStyle='rgba(60,30,40,.7)';x.lineWidth=3;x.beginPath();x.moveTo(0,150);x.quadraticCurveTo(512,250,1024,150);x.stroke();
  const F=['#ffd447','#7fd8ff','#9be08a','#ff9ad0','#ffb36b','#d6a6ff'];for(let i=0;i<15;i++){const u=(i+.5)/15,px=u*1024,py=150+200*u*(1-u);x.beginPath();x.moveTo(px-24,py);x.lineTo(px+24,py);x.lineTo(px,py+52);x.closePath();x.fillStyle=F[i%6];x.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function floorTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#d9b77a';x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=['rgba(120,84,40,.25)','rgba(255,236,190,.3)','rgba(160,110,60,.2)'][i%3];x.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*3,1.5);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,3);return t;}

/* ---------- the three kinds of thing the child taps ---------- */
const GEO={};
function tile3(ch){const g=new THREE.Group(),G=GEO.tile||(GEO.tile=new THREE.BoxGeometry(.94,1,.3)),m=SM(0xffd447,{roughness:.5}),b=new THREE.Mesh(G,m);b.castShadow=true;g.add(b);
  const rim=new THREE.Mesh(GEO.rim||(GEO.rim=new THREE.BoxGeometry(.8,.86,.31)),SM(0xfff3c4,{roughness:.6}));g.add(rim);
  const f=new THREE.Mesh(GEO.face||(GEO.face=new THREE.PlaneGeometry(.78,.78)),new THREE.MeshBasicMaterial({map:textTex(ch,'#2b2135'),transparent:true,depthWrite:false,toneMapped:false}));f.position.z=.16;g.add(f);g.userData={mat:m,rim:rim.material};return g;}
function balloon3(ch,c){const g=new THREE.Group(),m=SM(c,{roughness:.22,metalness:.05}),s=new THREE.Mesh(GEO.ball||(GEO.ball=new THREE.SphereGeometry(.5,28,20)),m);s.scale.set(.86,1,.86);s.castShadow=true;g.add(s);
  const k=new THREE.Mesh(GEO.knot||(GEO.knot=new THREE.ConeGeometry(.08,.12,10)),m);k.position.y=-.53;g.add(k);const st=new THREE.Mesh(GEO.str||(GEO.str=new THREE.CylinderGeometry(.008,.008,.6,5)),new THREE.MeshBasicMaterial({color:0xfff7e3}));st.position.y=-.88;g.add(st);
  const hi=new THREE.Mesh(GEO.hi||(GEO.hi=new THREE.SphereGeometry(.09,10,8)),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));hi.position.set(-.18,.22,.36);hi.scale.set(1,1.5,.4);g.add(hi);
  const f=new THREE.Mesh(GEO.bface||(GEO.bface=new THREE.PlaneGeometry(.56,.56)),new THREE.MeshBasicMaterial({map:textTex(ch,'#2b2135'),transparent:true,depthWrite:false,toneMapped:false}));f.position.set(0,.02,.45);g.add(f);g.userData={mat:m,c:col(c)};return g;}
function card3(el){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const m=SM(0xfffdf5,{roughness:.7,emissive:0x3a362c}),b=new THREE.Mesh(GEO.card||(GEO.card=new THREE.BoxGeometry(1,1,.07)),m);b.castShadow=true;inner.add(b);
  const back=new THREE.Mesh(GEO.cb||(GEO.cb=new THREE.PlaneGeometry(.86,.86)),SM(0x5a6fd0,{roughness:.8}));back.rotation.y=Math.PI;back.position.z=-.037;inner.add(back);
  const im=el.querySelector('img'),sv=el.querySelector('svg'),nm=el.querySelector('.nm'),tx=sv?svgTex(sv):im&&im.src?imgTex(im.src):nm?textTex((nm.textContent||'').trim(),'#2b6cb0'):textTex((el.textContent||'?').trim(),'#2b2135',true);const f=new THREE.Mesh(GEO.cf||(GEO.cf=new THREE.PlaneGeometry(.74,.74)),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false}));f.position.z=.037;inner.add(f);g.userData={mat:m,inner};return g;}
function basket3(){const pts=[[.02,0],[.5,0],[.62,.2],[.72,.5],[.76,.56]].map(([x,y])=>new THREE.Vector2(x,y)),g=new THREE.Group(),b=new THREE.Mesh(new THREE.LatheGeometry(pts,22),SM(0xb9813f,{side:THREE.DoubleSide,roughness:.9}));b.castShadow=true;g.add(b);
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.56+i*.075,.03,6,24),SM(0x8f5f2a));r.rotation.x=Math.PI/2;r.position.y=.12+i*.2;g.add(r);}return g;}

/* ---------- open / close ---------- */
export function open(host,info){close();const r=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=THREE.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;lookUp(r);
  const cv=r.domElement;cv.className='bn3d';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none;display:block';
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(FOV,1,.5,80);cam.position.set(0,0,DIST);cam.lookAt(0,0,0);scene.environment=envFor(r);scene.environmentIntensity=.45;
  scene.add(new THREE.HemisphereLight(0xfff3dc,0x7a5a6a,.9));const sun=new THREE.DirectionalLight(0xfff1d6,2.0);sun.position.set(-3,8,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=6;sc.bottom=-5;sc.far=30;sun.shadow.bias=-.002;scene.add(sun);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tentTex(),toneMapped:false}));wall.position.set(0,0,-5);scene.add(wall);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,9),SM(0xffffff,{map:floorTex(),roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(0,FLOOR,-.6);floor.receiveShadow=true;scene.add(floor);
  V={host,r,cv,scene,cam,wall,items:new Map(),fx:[],clock:new THREE.Clock(),t:0,on:true,kind:info.kind,hero:null,pet:null,basket:null,VW:VH,cheer:0,raf:0};
  if(info.kind==='catch'){V.basket=basket3();V.basket.position.set(0,FLOOR,-.4);scene.add(V.basket);}
  if(info.kind!=='pick'){const H=V.hero=new AIHero(info.gear||{},{base:'idle'});H.group.visible=false;scene.add(H.group);H.ready.then(()=>{if(V&&V.hero===H)H.group.visible=true;});
    if(info.pal){try{const p=V.pet=makePet(info.pal,makeMonster);const h=Math.max(.4,p.userData.h||1);p.scale.multiplyScalar(Math.min(1.15,1.15/h));scene.add(p);}catch(e){V.pet=null;}}}
  host.prepend(cv);size();frame();return true;}
function size(){const h=V.host,w=Math.max(40,h.clientWidth),hh=Math.max(40,h.clientHeight);if(w===V.w&&hh===V.h)return;V.w=w;V.h=hh;V.r.setSize(w,hh,false);V.cam.aspect=w/hh;V.cam.updateProjectionMatrix();V.VW=VH*w/hh;
  const k=(DIST+5)/DIST;V.wall.scale.set(Math.max(V.VW,VH)*k*1.04,VH*k*1.04,1);}
export function close(){if(!V)return;const v=V;V=null;v.on=false;cancelAnimationFrame(v.raf);if(v.hero)v.hero.dispose();v.cv.remove();v.wall.material.map.dispose();v.r.dispose();v.r.forceContextLoss&&v.r.forceContextLoss();}
export const isOpen=()=>!!V;

/* ---------- things the game tells us ---------- */
function burst(p,c,n,up){for(let i=0;i<n;i++){const m=new THREE.Mesh(GEO.bit||(GEO.bit=new THREE.BoxGeometry(.12,.12,.03)),new THREE.MeshBasicMaterial({color:Array.isArray(c)?c[i%c.length]:c,transparent:true}));m.position.copy(p);const a=Math.random()*TAU,s=1.5+Math.random()*3;
    V.scene.add(m);V.fx.push({m,v:new THREE.Vector3(Math.cos(a)*s,Math.sin(a)*s+(up||1.5),(Math.random()-.5)*2),age:0,life:.7+Math.random()*.4});}}
export function ev(type,el){if(!V)return;const it=el&&V.items.get(el);
  if(type==='catch'&&it){V.items.delete(el);it.fly={from:it.o.position.clone(),t:0};V.fx.push({fly:it});burst(it.o.position,[0xffd447,0xfff3b0,0xffffff],8,1);}
  else if(type==='pop'&&it){V.items.delete(el);burst(it.o.position,[it.o.userData.c.getHex(),0xffffff,0xffd447],22,1.2);V.scene.remove(it.o);}
  else if(type==='wrong'&&it){it.bad=V.t;}
  else if(type==='right'&&it){it.ok=V.t;burst(it.o.position,[0xffd447,0x9be08a,0xffffff,0xff9ad0],20,2);}
  else if(type==='score'){V.cheer=V.t;if(V.hero){V.hero.play('win');clearTimeout(V._b);const h=V.hero;V._b=setTimeout(()=>{try{h.setBase('idle');}catch(e){}},1600);}}}

/* ---------- every frame: copy the buttons' places ---------- */
function make(el){const c=el.classList;if(c.contains('ftile'))return {k:'tile',o:tile3((el.textContent||'').trim())};if(c.contains('ball'))return {k:'ball',o:balloon3((el.textContent||'').trim(),el.style.backgroundColor||'#ff8a8a')};if(c.contains('pcard'))return {k:'card',o:card3(el)};return null;}
function frame(){if(!V||!V.on)return;V.raf=requestAnimationFrame(frame);step(Math.min(.05,V.clock.getDelta()));}
function step(dt){const v=V;v.t+=dt;const t=v.t;if(v.cv.parentNode!==v.host)v.host.prepend(v.cv);size();const R=v.host.getBoundingClientRect();if(R.width<2)return;
  const seen=new Set();v.host.querySelectorAll('.ftile,.ball,.pcard').forEach(el=>{let it=v.items.get(el);if(!it){it=make(el);if(!it)return;it.born=performance.now();it.ph=Math.random()*TAU;v.items.set(el,it);v.scene.add(it.o);}seen.add(el);
    const r=el.getBoundingClientRect(),x=((r.left+r.width/2-R.left)/R.width-.5)*v.VW,y=(.5-(r.top+r.height/2-R.top)/R.height)*VH,s=r.height/R.height*VH,o=it.o,no=el.classList.contains('no')||el.classList.contains('bad');
    const grow=clamp((performance.now()-it.born)/220,.15,1);
    if(it.k==='tile'){o.position.set(x,y,0);o.scale.setScalar(s*grow);o.rotation.set(Math.sin(t*1.7+it.ph)*.25,Math.sin(t*1.3+it.ph)*.45,Math.sin(t*2.1+it.ph)*.12+(it.bad&&t-it.bad<.4?Math.sin((t-it.bad)*40)*.3:0));o.userData.mat.color.set(no?0xe8756b:0xffd447);o.userData.rim.color.set(no?0xffc9c2:0xfff3c4);}
    else if(it.k==='ball'){const sh=it.bad&&t-it.bad<.4?Math.sin((t-it.bad)*40)*.12:0;o.position.set(x+Math.sin(t*1.4+it.ph)*.06+sh,y+s*.08,0);o.scale.setScalar(s*1.02*grow);o.rotation.set(0,Math.sin(t*.9+it.ph)*.22,Math.sin(t*1.2+it.ph)*.07);o.userData.mat.color.copy(o.userData.c);if(no)o.userData.mat.color.lerp(col('#6f6a80'),.75);o.userData.mat.transparent=no;o.userData.mat.opacity=no?.45:1;}
    else{const w=r.width/R.width*v.VW,q=Math.min(s,w)*.92,inn=o.userData.inner;o.position.set(x,y,0);o.scale.set(q*grow,q*grow,q);const tgt=no?Math.PI:0;it.ry=lerp(it.ry||0,tgt,1-Math.pow(.001,dt));let hop=0,spin=0;if(it.ok){const k=clamp((t-it.ok)/.7,0,1);hop=Math.sin(k*Math.PI)*.25;spin=k*TAU;}
      inn.rotation.set(Math.sin(t*1.1+it.ph)*.05,it.ry+spin+Math.sin(t*.8+it.ph)*.08,0);inn.position.set(0,hop,no?-.25:0);o.userData.mat.color.set(it.ok?0xbff0a8:0xfffdf5);}});
  for(const [el,it] of v.items){if(!seen.has(el)){v.items.delete(el);v.scene.remove(it.o);}}
  /* watchers on the floor */
  const hx=-v.VW/2+Math.min(.95,v.VW*.2),cheer=t-v.cheer<1.2&&v.cheer?Math.abs(Math.sin((t-v.cheer)*9))*.3:0;
  if(v.hero){v.hero.group.position.set(hx,FLOOR,-1.6);v.hero.group.scale.setScalar(.95);v.hero.update(t,dt,false,1,v.cam,.55);}
  if(v.pet){v.pet.position.set(-hx,FLOOR+cheer,-1.5);v.pet.rotation.y=-.5;v.pet.userData.update&&v.pet.userData.update(t,{});}
  if(v.basket){const k=v.bump?clamp((t-v.bump)/.3,0,1):1;v.basket.scale.set(1.05+Math.sin(k*Math.PI)*.12,1.05-Math.sin(k*Math.PI)*.15,1.05);}
  for(let i=v.fx.length-1;i>=0;i--){const f=v.fx[i];
    if(f.fly){const it=f.fly;it.fly.t+=dt;const k=clamp(it.fly.t/.42,0,1),e=k*k*(3-2*k),to=v.basket?v.basket.position:new THREE.Vector3(it.fly.from.x,VH/2+1,0);it.o.position.set(lerp(it.fly.from.x,to.x,e),lerp(it.fly.from.y,to.y+.45,e)+Math.sin(k*Math.PI)*.9,lerp(0,to.z,e));it.o.rotation.x+=dt*14;it.o.scale.multiplyScalar(1-dt*1.6);
      if(k>=1){v.scene.remove(it.o);v.fx.splice(i,1);v.bump=t;}continue;}
    f.age+=dt;const k=clamp(f.age/f.life,0,1);f.v.y-=9*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=dt*10;f.m.rotation.y+=dt*7;f.m.material.opacity=1-k*k;if(k>=1){v.scene.remove(f.m);v.fx.splice(i,1);}}
  v.r.render(v.scene,v.cam);}
/* for tests: stop the clock and move it by hand */
export const _t={stop(){if(V){cancelAnimationFrame(V.raf);V.on=false;}},step(d){if(V){const n=Math.max(1,Math.round(d/.05));for(let i=0;i<n;i++)step(.05);}},get v(){return V;}};

export {tile3,textTex};
