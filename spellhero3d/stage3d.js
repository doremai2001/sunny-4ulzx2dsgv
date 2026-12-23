/* 咒語勇者3D — the pet page, the training ground and the hero's own page drawn live in 3D, and small 3D pictures of gear.
   One renderer serves the three pages (only one is ever on screen); its canvas is moved into the page's picture box.
   On the pet page and the training ground the 2D figures stay in the page, invisible: the 3D hero, pet and dummy stand on
   the ground under them and are as tall as they are, so taps, floating numbers and the page's own moves still line up. */
import {THREE,mesh,cyl,cone,sph,box,groundMat,makeMonster,makeMount,lookUp,envFor,weapon,shield} from './battle3d.js';
import {AIHero} from './aihero.js';
import {Scenery,has as hasS} from './scenery3d.js';
import {has as hasM,make as makeM,need} from './models.js';
import {makePet,petItem} from './pet3d.js';
const TAU=Math.PI*2,col=c=>new THREE.Color(c),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o));
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647;}
function skyTex(top,bot){const c=document.createElement('canvas');c.width=4;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,4,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function letterTex(ch){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#2b2135';x.font='700 50px "Andika","Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,32,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}

let V=null;
function ensure(){if(V)return V;const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;lookUp(r);
  const cv=r.domElement;cv.className='st3d';const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(22,1,.1,140);scene.environment=envFor(r);scene.environmentIntensity=.32;
  const hemi=new THREE.HemisphereLight(0xffffff,0x7aa860,.7),sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});sun.shadow.bias=-.0006;sun.position.set(-5,10,7);scene.add(hemi,sun,sun.target);
  const world=new THREE.Group(),actors=new THREE.Group();scene.add(world,actors);
  V={r,cv,scene,cam,hemi,sun,world,actors,items:[],fx:[],kind:'',host:null,on:false,raf:0,clock:new THREE.Clock(),W:0,H:0,layout:null,hero:null,pet:null,heroSig:'',petSig:'',turn:.5,drag:null,pop:-9};
  /* the hero's page: drag to turn him round */
  cv.addEventListener('pointerdown',e=>{if(V.kind!=='shop')return;V.drag={x:e.clientX,y0:V.turn};try{cv.setPointerCapture(e.pointerId);}catch(x){}});
  cv.addEventListener('pointermove',e=>{if(V.drag)V.turn=V.drag.y0+(e.clientX-V.drag.x)*0.02;});
  ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{V.drag=null;}));
  addEventListener('resize',()=>{if(V.on)setTimeout(resize,60);});return V;}
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),tA=new THREE.Vector3(),tB=new THREE.Vector3();
function groundAt(px,py,out){ray.setFromCamera({x:px/V.W*2-1,y:-(py/V.H*2-1)},V.cam);return ray.ray.intersectPlane(plane,out)||out.set(0,0,0);}
function pixelHeight(p,h){tA.copy(p).project(V.cam);tB.copy(p);tB.y+=h;tB.project(V.cam);return Math.abs(tA.y-tB.y)*V.H/2;}
/* half the width of what the camera sees at a depth */
const halfW=z=>(V.cam.position.z-z)*Math.tan(V.cam.fov*Math.PI/360)*V.cam.aspect;
function resize(){if(!V||!V.host)return;const w=V.host.clientWidth||100,h=V.host.clientHeight||100;V.W=w;V.H=h;V.r.setSize(w,h,false);V.cam.aspect=w/h;
  if(V.kind==='shop'){let H=1.9,wide=1.7;if(V.hero&&V.hero.J){const s=V.hero.group.scale.x;V.hero.group.scale.setScalar(1);V.hero.group.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(V.hero.group);V.hero.group.scale.setScalar(s);H=Math.max(1.9,b.max.y+.08);wide=Math.max(1.7,Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)*.86);}
    V.cam.fov=26;const d=Math.max(H*1.12/(2*Math.tan(13*Math.PI/180)),wide/(2*Math.tan(13*Math.PI/180)*V.cam.aspect));V.cam.position.set(0,H*.5+d*.15,d);V.cam.lookAt(0,H*.48,0);}
  else{V.cam.fov=22;V.cam.position.set(0,2.45,7.1);V.cam.lookAt(0,1.33,0);}
  V.cam.updateProjectionMatrix();V.cam.updateMatrixWorld(true);if(V.layout)V.layout();}
function clearFx(){for(const f of V.fx)V.scene.remove(f.m);V.fx.length=0;}
function clear(g){while(g.children.length){const o=g.children[0];g.remove(o);o.traverse(q=>{if(q.isInstancedMesh)q.dispose();});}}

/* ---------- things ---------- */
function backdrop(top,bot,ground,hill){V.scene.background=skyTex(top,bot);V.scene.fog=new THREE.Fog(bot,22,60);const w=V.world;
  const g=new THREE.Mesh(new THREE.PlaneGeometry(90,70),groundMat(col(ground),{rep:22}));g.rotation.x=-Math.PI/2;g.position.z=-18;g.receiveShadow=true;w.add(g);
  if(hill)[[-17,-30,10],[0,-34,13],[18,-30,11],[-32,-27,9],[33,-27,9]].forEach(([x,z,s],i)=>{const h=new THREE.Mesh(new THREE.SphereGeometry(s,28,16),std(hill[i%hill.length],{roughness:1}));h.scale.y=.5;h.position.set(x,-.8,z);w.add(h);});}
function petHouse(){const g=new THREE.Group(),W=0xc9925c,D=0xa0703f;g.add(mesh(box(1.5,1.1,1.3),W,{pos:[0,.55,0]}));[-.28,0,.28].forEach(y=>g.add(mesh(box(1.52,.03,1.32),D,{pos:[0,.55+y,0],out:false})));
  const roof=new THREE.Shape();roof.moveTo(-1,0);roof.lineTo(0,.72);roof.lineTo(1,0);roof.closePath();const rg=new THREE.ExtrudeGeometry(roof,{depth:1.6,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1});rg.translate(0,0,-.8);g.add(mesh(rg,0xb3563c,{pos:[0,1.08,0]}));
  const door=new THREE.Shape();door.moveTo(-.3,0);door.lineTo(-.3,.42);door.absarc(0,.42,.3,Math.PI,0,true);door.lineTo(.3,0);door.closePath();const dm=new THREE.Mesh(new THREE.ShapeGeometry(door),new THREE.MeshBasicMaterial({color:0x2a2026}));dm.position.set(0,.01,.66);g.add(dm);
  const hs=new THREE.Shape(),s=.11;hs.moveTo(0,-s);hs.bezierCurveTo(s*1.5,-s*.1,s*.9,s*1.1,0,s*.45);hs.bezierCurveTo(-s*.9,s*1.1,-s*1.5,-s*.1,0,-s);const hm=new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:.04,bevelEnabled:false}),std(0xff6b8a,{emissive:0xff6b8a,emissiveIntensity:.3}));hm.position.set(0,1.36,.84);g.add(hm);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}
function bowl(){const g=new THREE.Group();g.add(mesh(cyl(.3,.22,.2,20),0x6fb3e0,{pos:[0,.1,0]}));g.add(mesh(cyl(.27,.27,.04,20),0xa06a3a,{pos:[0,.2,0],out:false}));[[0,0],[.1,.06],[-.09,.05],[.02,-.1]].forEach(([x,z])=>g.add(mesh(sph(.06,8,6),0xc98f5a,{pos:[x,.23,z],out:false})));return g;}
function rug(){const g=new THREE.Group(),a=new THREE.Mesh(new THREE.CircleGeometry(1,40),std(0xe0a23c,{roughness:1}));a.rotation.x=-Math.PI/2;a.position.y=.015;a.receiveShadow=true;g.add(a);
  for(let i=0;i<14;i++){const d=new THREE.Mesh(new THREE.RingGeometry(.74,.8,6,1,i/14*TAU,TAU/28),new THREE.MeshBasicMaterial({color:0xfff3b0}));d.rotation.x=-Math.PI/2;d.position.y=.02;g.add(d);}g.scale.set(1.25,1,.8);return g;}
function food(id){const g=new THREE.Group();
  if(id==='apple'){g.add(mesh(sph(.16,16,12),0xe2453f,{scale:[1,.92,1]}));g.add(mesh(cyl(.012,.012,.1,6),0x6b4426,{pos:[0,.17,0]}));g.add(mesh(sph(.05,8,6),0x5fae4f,{pos:[.05,.2,0],scale:[1.4,.4,.8]}));}
  else if(id==='meat'){g.add(mesh(sph(.17,16,12),0xb5653a,{scale:[1.25,.9,.9],pos:[.05,0,0]}));g.add(mesh(cyl(.035,.035,.24,10),0xfff7e3,{pos:[-.2,0,0],rot:[0,0,Math.PI/2]}));[-.03,.03].forEach(z=>g.add(mesh(sph(.05,8,6),0xfff7e3,{pos:[-.33,0,z]})));}
  else{g.add(mesh(cyl(.2,.2,.14,20),0xffe9c4,{pos:[0,.07,0]}));g.add(mesh(cyl(.21,.21,.05,20),0xff9ad0,{pos:[0,.165,0]}));g.add(mesh(sph(.06,10,8),0xe2453f,{pos:[0,.23,0]}));}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
function dummy(){const g=new THREE.Group(),wood=0xa0622d,straw=0xe8c98a;g.add(mesh(box(.9,.1,.16),wood,{pos:[0,.05,0]}));g.add(mesh(box(.16,.1,.9),wood,{pos:[0,.05,0]}));g.add(mesh(cyl(.07,.08,.75,10),wood,{pos:[0,.42,0]}));
  g.add(mesh(cyl(.3,.26,.66,20),straw,{pos:[0,.98,0]}));[.78,1.18].forEach(y=>g.add(mesh(new THREE.TorusGeometry(.3,.028,8,24),0x8a5a2b,{pos:[0,y,0],rot:[Math.PI/2,0,0],out:false})));
  g.add(mesh(cyl(.055,.055,1.15,10),wood,{pos:[0,1.16,-.02],rot:[0,0,Math.PI/2]}));[-1,1].forEach(s=>g.add(mesh(sph(.09,10,8),straw,{pos:[s*.6,1.16,-.02]})));
  [[.2,0xe2453f,.305],[.135,0xffffff,.31],[.07,0xe2453f,.315]].forEach(([r,c,z])=>{const d=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:c}));d.position.set(0,.98,z);d.scale.y=1;g.add(d);});
  g.add(mesh(sph(.23,16,12),0xf3e6c8,{pos:[0,1.52,0],scale:[1,.95,.95]}));[-1,1].forEach(s=>{g.add(mesh(box(.085,.022,.02),0x2b2135,{pos:[s*.09,1.56,.215],rot:[0,0,.7],out:false}));g.add(mesh(box(.085,.022,.02),0x2b2135,{pos:[s*.09,1.56,.215],rot:[0,0,-.7],out:false}));});
  g.add(mesh(box(.14,.02,.02),0x2b2135,{pos:[0,1.44,.215],out:false}));g.add(mesh(new THREE.TorusGeometry(.2,.03,6,20),0x8a5a2b,{pos:[0,1.33,0],rot:[Math.PI/2,0,0],out:false}));
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData.h=1.75;return g;}
function fence(len){const g=new THREE.Group(),c=0xe0b77a;for(let x=-len;x<=len;x+=.9){g.add(mesh(box(.14,.95,.1),c,{pos:[x,.47,0]}));g.add(mesh(cone(.1,.14,4),c,{pos:[x,1.0,0],rot:[0,Math.PI/4,0],out:false}));}
  [.35,.72].forEach(y=>g.add(mesh(box(len*2+.3,.09,.05),0xc8955a,{pos:[0,y,-.05],out:false})));return g;}
function rack(){const g=new THREE.Group(),w=0xa0622d;[-.55,.55].forEach(x=>g.add(mesh(cyl(.05,.05,1.5,8),w,{pos:[x,.75,0]})));[.45,1.25].forEach(y=>g.add(mesh(cyl(.04,.04,1.3,8),w,{pos:[0,y,0],rot:[0,0,Math.PI/2]})));
  [['w3',-.28,.1],['w6',.02,-.08],['w7',.3,.06]].forEach(([id,x,rz])=>{const o=weapon(id);if(!o)return;const h=new THREE.Group();h.add(o);o.rotation.set(0,0,0);h.position.set(x,.3,.07);h.rotation.z=rz;h.scale.setScalar(1.25);g.add(h);});return g;}
function banner(){const g=new THREE.Group(),w=0xa0622d;[-.62,.62].forEach(x=>g.add(mesh(cyl(.05,.05,2.3,8),w,{pos:[x,1.15,0]})));g.add(mesh(cyl(.04,.04,1.5,8),w,{pos:[0,2.2,0],rot:[0,0,Math.PI/2]}));
  const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(.5,-1.05);s.lineTo(0,-.8);s.lineTo(-.5,-1.05);s.closePath();const f=new THREE.Mesh(new THREE.ShapeGeometry(s),std(0xd9534f,{side:THREE.DoubleSide}));f.position.set(0,2.14,.03);f.castShadow=true;g.add(f);
  ['a','b','c'].forEach((ch,i)=>{const t=mesh(box(.26,.28,.06),0xffd447,{pos:[(i-1)*.3,1.78,.08]}),p=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),new THREE.MeshBasicMaterial({map:letterTex(ch),transparent:true,toneMapped:false}));p.position.z=.035;t.add(p);g.add(t);});return g;}
function podium(){const g=new THREE.Group();g.add(mesh(cyl(.78,.86,.14,32),0x3a5f8a,{pos:[0,-.07,0]}));g.add(mesh(new THREE.TorusGeometry(.78,.03,8,40),0xffd447,{pos:[0,0,0],rot:[Math.PI/2,0,0],out:false,mat:{metal:1}}));g.children[0].receiveShadow=true;return g;}

/* ---------- the three places ---------- */
function buildPet(){backdrop('#6db9ee','#dff3ff','#8fce63',['#7dba62','#6fae5e','#86c06a']);const w=V.world,r=rng(77),house=petHouse(),bw=bowl(),rg=rug();w.add(house,bw,rg);
  const sc=new Scenery(),hold=new THREE.Group();w.add(hold);[[-9,-7,3.6],[-5.2,-8.5,3.2],[2.2,-9,3.4],[8.5,-7.5,3.8],[13,-9,3.3],[-13.5,-9,3.4],[5.5,-10,3]].forEach(([x,z,h],i)=>{const k=['tree_oak','tree_blossom','tree_fruit','tree_oak','tree_pine'][i%5];if(hasS(k))sc.add(k,x,z,h,r()*TAU);});
  for(let i=0;i<46;i++){const x=(r()-.5)*24,z=1.6-r()*7.5;if(Math.abs(x)<3.2&&z>-1.6)continue;const k=['flowers_mix','flowers_daisy','flowers_tulip','flowers_pink'][i%4];if(hasS(k))sc.add(k,x,z,.3+r()*.16,r()*TAU);}
  [[-6.5,-3.4],[6.8,-4.2],[-2.6,-5]].forEach(([x,z])=>{if(hasS('bush'))sc.add('bush',x,z,.85,r()*TAU);});sc.build(hold);
  V.rug=rg;V.layout=()=>{house.position.set(Math.min(4.6,halfW(-3.2)*.68),0,-3.2);house.rotation.y=-.35;house.scale.setScalar(1.3);bw.position.set(Math.min(3.4,halfW(-.4)*.7),0,-.4);};}
function buildDojo(){backdrop('#7fc0ee','#e6f4ff','#d9c08a');const w=V.world;V.scene.fog=new THREE.Fog(0xe6f4ff,26,70);
  const yard=new THREE.Mesh(new THREE.CircleGeometry(1,48),std(0xf3d9a4,{roughness:1}));yard.rotation.x=-Math.PI/2;yard.position.set(0,.012,.1);yard.scale.set(4.6,1.7,1);yard.receiveShadow=true;w.add(yard);
  const fc=fence(13);fc.position.z=-2.3;w.add(fc);const rk=rack(),bn=banner();w.add(rk,bn);
  [[-15,-34,9,13],[-3,-38,12,17],[10,-35,10,14],[22,-37,11,15],[-27,-36,10,13]].forEach(([x,z,rad,h])=>{const m=new THREE.Mesh(new THREE.ConeGeometry(rad,h,7),std(0x8fa0b8,{roughness:1,flatShading:true}));m.position.set(x,h/2-1,z);w.add(m);const cap=new THREE.Mesh(new THREE.ConeGeometry(rad*.34,h*.34,7),std(0xffffff,{roughness:1,flatShading:true}));cap.position.set(x,h-1-h*.17+.02,z);w.add(cap);});
  const g2=new THREE.Mesh(new THREE.PlaneGeometry(90,30),groundMat(col('#9cc56f'),{rep:16}));g2.rotation.x=-Math.PI/2;g2.position.set(0,.005,-17.5);w.add(g2);
  V.layout=()=>{const hw=halfW(-1.7);rk.position.set(-Math.min(5.2,hw*.74),0,-1.7);rk.rotation.y=.25;bn.position.set(Math.min(5.2,hw*.74),0,-1.7);bn.rotation.y=-.2;};}
function buildShop(){V.scene.background=null;V.scene.fog=null;V.world.add(podium());V.layout=null;}

function item(el,obj,kind,h,fill){V.actors.add(obj);const it={el,obj,kind,h,fill,base:new THREE.Vector3(),cur:new THREE.Vector3(),scale:1,anim:null};V.items.push(it);return it;}
function setHero(gear,base){const s=JSON.stringify(gear)+base;if(s===V.heroSig)return;V.heroSig=s;const old=V.hero,h=new AIHero(gear,{base});V.hero=h;
  h.ready.then(()=>{if(V.hero!==h){h.dispose();return;}if(old){old.group.parent&&old.group.parent.remove(old.group);old.dispose();}
    if(V.kind==='shop'){V.actors.add(h.group);V.pop=V.clock.elapsedTime;resize();}else{const it=V.items.find(q=>q.kind==='hero');if(it){V.actors.remove(it.obj);it.obj=h.group;it.h=h.height;V.actors.add(h.group);}}}).catch(e=>console.warn(e));}
function setPet(p){const s=p?JSON.stringify(p):'';if(s===V.petSig)return;V.petSig=s;const it=V.items.find(q=>q.kind==='pet');if(!it)return;V.actors.remove(it.obj);
  if(!p){it.obj=new THREE.Group();V.actors.add(it.obj);V.pet=null;return;}const o=makePet(p,makeMonster);V.pet=o;it.obj=o;it.h=Math.max(.5,o.userData.h);V.actors.add(o);}

/* open a page's 3D picture (or bring it up to date): kind 'pet' | 'dojo' | 'shop' */
export function open(kind,host,info){ensure();
  if(V.kind!==kind||V.host!==host){if(V.host)V.host.classList.remove('st3');clear(V.world);clear(V.actors);V.items.length=0;clearFx();if(V.hero){V.hero.dispose();V.hero=null;}V.pet=null;V.heroSig=V.petSig='';V.rug=null;
    V.kind=kind;V.host=host;host.classList.add('st3');host.prepend(V.cv);V.cam.fov=22;
    if(kind==='pet'){buildPet();item(info.heroEl,new THREE.Group(),'hero',1.78,.86);item(info.petEl,new THREE.Group(),'pet',1,.8);}
    else if(kind==='dojo'){buildDojo();item(info.heroEl,new THREE.Group(),'hero',1.78,.86);const d=dummy();item(info.dummyEl,d,'dummy',d.userData.h,.92);}
    else buildShop();resize();}
  V.items.forEach(it=>{if(it.kind==='hero')it.el=info.heroEl;if(it.kind==='pet')it.el=info.petEl;if(it.kind==='dummy')it.el=info.dummyEl;});
  setHero(info.gear||{},kind==='dojo'?'ready':'idle');if(kind==='pet')setPet(info.pal||null);
  if(!V.on){V.on=true;V.clock.getDelta();loop();}}
export function close(){if(!V||!V.on)return;V.on=false;cancelAnimationFrame(V.raf);if(V.host)V.host.classList.remove('st3');V.cv.remove();clear(V.world);clear(V.actors);clearFx();V.items.length=0;if(V.hero){V.hero.dispose();V.hero=null;}V.kind='';V.host=null;V.heroSig=V.petSig='';}
export const isOpen=k=>!!(V&&V.on&&(!k||V.kind===k));

function burst(at,n,cols,up){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.07,0),new THREE.MeshBasicMaterial({color:cols[i%cols.length],transparent:true}));m.position.copy(at);const a=Math.random()*TAU,s=1.2+Math.random()*1.8;V.scene.add(m);V.fx.push({m,v:new THREE.Vector3(Math.cos(a)*s,(up||2)+Math.random()*2,Math.sin(a)*s*.6),age:0,life:.7+Math.random()*.4});}}
/* what just happened on the page */
export function ev(type,arg){if(!V||!V.on)return;const t=V.clock.elapsedTime,H=V.items.find(q=>q.kind==='hero'),P=V.items.find(q=>q.kind==='pet'),D=V.items.find(q=>q.kind==='dummy');
  if(type==='wave'&&V.hero)V.hero.play('wave');
  if(type==='anim'&&P)P.anim={k:arg,t0:t,d:arg==='eat'?.9:arg==='joy'?.7:.65};
  if(type==='evolve'&&P){P.anim={k:'evolve',t0:t,d:1};burst(P.cur.clone().add(new THREE.Vector3(0,P.h*P.scale*.5,0)),22,[0xffd447,0xfff3b0,0x9fe3ff,0xff9ad0],2.5);}
  if(type==='feed'&&H&&P){const m=food(arg);V.scene.add(m);V.fx.push({m,age:0,life:.52,from:H.cur.clone().add(new THREE.Vector3(.45*H.scale,1.05*H.scale,.25)),to:P.cur.clone().add(new THREE.Vector3(-.1,P.h*P.scale*.45,.25)),arc:.9,spin:6});}
  if(type==='play'&&H&&P){const m=petItem('pt1');m.scale.setScalar(.3/Math.max(.1,m.userData.h||1));V.scene.add(m);V.fx.push({m,age:0,life:1.05,from:H.cur.clone().add(new THREE.Vector3(.45*H.scale,1.0*H.scale,.25)),to:P.cur.clone().add(new THREE.Vector3(1.1,0,.3)),bounce:1,spin:9});}
  if(type==='hit'&&D){if(V.hero)V.hero.play('slash');D.anim={k:arg?'spin':'hurt',t0:t+.12,d:arg?.6:.34};setTimeout(()=>{if(V.on&&V.kind==='dojo')burst(D.cur.clone().add(new THREE.Vector3(0,1.0*D.scale,.35)),arg?14:6,[0xe8c98a,0xfff3b0,0xc8955a],1.5);},130);}}

function loop(){if(!V.on)return;V.raf=requestAnimationFrame(loop);const dt=Math.min(.05,V.clock.getDelta());if(!V.host||!V.host.isConnected||!V.host.offsetParent){return;}step(dt);}
function step(dt){const t=V.clock.elapsedTime;if(V.cv.parentNode!==V.host)V.host.prepend(V.cv);
  if(V.host.clientWidth!==V.W||V.host.clientHeight!==V.H)resize();
  if(V.kind==='shop'){if(V.hero&&V.hero.J){if(!V.drag)V.turn+=dt*.45;const k=clamp((t-V.pop)/.35,0,1);V.hero.group.scale.setScalar(1+Math.sin(k*Math.PI)*.08);V.hero.update(t,dt,false,1,V.cam,V.turn);V.hero.group.rotation.y=V.turn;}}
  else{const hr=V.host.getBoundingClientRect();
    for(const it of V.items){if(!it.el||!it.el.isConnected)continue;const r=it.el.getBoundingClientRect();if(!r.width||it.el.hidden){it.obj.visible=false;if(it.kind==='pet'&&V.rug)V.rug.visible=false;continue;}it.obj.visible=true;if(it.kind==='pet'&&V.rug)V.rug.visible=true;
      groundAt(r.left-hr.left+r.width*.5,r.top-hr.top+r.height*.95,it.base);it.cur.lerp(it.base,it.cur.lengthSq()?.3:1);
      const ph=pixelHeight(it.cur,it.h)||1;it.scale=lerp(it.scale,clamp(r.height*it.fill/ph,.2,4),.3);const o=it.obj;o.position.copy(it.cur);o.scale.setScalar(it.scale);if(it.kind!=='hero')o.rotation.set(0,0,0);
      const a=it.anim,k=a?clamp((t-a.t0)/a.d,0,1):0;if(a&&t-a.t0>a.d)it.anim=null;
      if(it.kind==='hero'){if(V.hero&&V.hero.J)V.hero.update(t,dt,false,1,V.cam,.62);}
      else if(it.kind==='pet'){let sq=0;o.rotation.y=-.45+Math.sin(t*.7)*.12;
        if(a&&t>=a.t0){if(a.k==='eat')sq=Math.abs(Math.sin(k*Math.PI*3))*.55;else if(a.k==='joy'){o.rotation.z=Math.sin(k*Math.PI*4)*.2;o.position.y+=Math.abs(Math.sin(k*Math.PI*2))*.28*it.scale;}
          else if(a.k==='evolve'){o.scale.setScalar(it.scale*(1+Math.sin(k*Math.PI)*.35));o.rotation.y+=k*TAU*2;}else{o.position.y+=Math.sin(k*Math.PI)*.75*it.h*it.scale;sq=k>.85?(k-.85)*3:0;}}
        o.userData.update&&o.userData.update(t,{squash:sq});if(V.rug){V.rug.position.set(it.home?it.home.x:it.cur.x,0,it.home?it.home.z:it.cur.z);if(!it.el.classList.contains('near')&&!a)(it.home||(it.home=new THREE.Vector3())).copy(it.cur);V.rug.scale.set(1.25*it.h*it.scale,1,.8*it.h*it.scale);}}
      else if(it.kind==='dummy'){o.rotation.y=-.35;if(a&&t>=a.t0){if(a.k==='spin'){const e=1-Math.pow(1-k,3);o.rotation.y=-.35+e*TAU*2;o.position.y+=Math.sin(k*Math.PI)*.25;}else o.rotation.z=-Math.sin(k*Math.PI)*.32;}}}}
  for(let i=V.fx.length-1;i>=0;i--){const f=V.fx[i];f.age+=dt;const k=clamp(f.age/f.life,0,1);
    if(f.from){f.m.position.lerpVectors(f.from,f.to,k);f.m.position.y+=f.bounce?Math.abs(Math.sin(k*Math.PI*2.5))*(1.1-k*.8)+.15:Math.sin(k*Math.PI)*f.arc;f.m.rotation.x+=dt*f.spin;f.m.rotation.z+=dt*f.spin*.6;}
    else{f.v.y-=9*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=dt*9;f.m.material.opacity=1-k*k;}
    if(k>=1){V.scene.remove(f.m);V.fx.splice(i,1);}}
  V.r.render(V.scene,V.cam);}
/* for tests: advance the picture by hand */
export const _t={step:d=>{if(V&&V.on){V.clock.elapsedTime+=d;step(d);}},get v(){return V;}};

/* ---------- small pictures: the hero wearing one thing, a pet's hat or toy, the hero's face for the map ---------- */
const VIEW={w:{yaw:.5,full:1},s:{yaw:-.8,full:1},k:{yaw:2.65,full:1},m:{yaw:.95,full:1},h:{yaw:.35,y0:.98,top:1,hw:.6},b:{yaw:.35,y0:.42,y1:1.24,hw:.52},f:{yaw:.6,y0:0,y1:.5,hw:.48},n:{yaw:.2,y0:.84,y1:1.24,hw:.26},face:{yaw:.3,y0:1.1,y1:1.84,hw:.4}};
const TC=new Map(),TQ=[];let TH=null,busy=false,kill=0;
function thEnsure(){if(TH)return TH;const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(160,160,false);r.outputColorSpace=THREE.SRGBColorSpace;lookUp(r);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.05,60);scene.environment=envFor(r);scene.environmentIntensity=.4;scene.add(new THREE.HemisphereLight(0xffffff,0x8a9aa8,.85));const sun=new THREE.DirectionalLight(0xfff1d6,2.2);sun.position.set(-3,6,6);scene.add(sun);return TH={r,scene,cam};}
function frame(cam,b,asp){const c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),d=Math.max(s.y,s.x/asp)/(2*Math.tan(12*Math.PI/180))*1.12+s.z*.5;cam.aspect=asp;cam.position.set(c.x,c.y+d*.17,c.z+d);cam.lookAt(c);cam.updateProjectionMatrix();}
async function draw(spec){await need({gear:spec.gear||(spec.item?{x:spec.item[1]}:null),kinds:spec.mon&&!spec.mon.pet?[spec.mon.kind]:[],pal:spec.mon&&spec.mon.pet?spec.mon:spec.model?{g:{t:1}}:null});const T=thEnsure(),W=spec.w||160,H=spec.h||160;T.r.setSize(W,H,false);let obj,hero=null,b=new THREE.Box3();
  if(spec.item){const [sl,id]=spec.item;obj=new THREE.Group();const o=sl==='w'?weapon(id):sl==='s'?shield(id):makeMount(id);if(!o)return null;obj.add(o);
    if(sl==='w'){o.rotation.set(0,0,0);obj.rotation.set(0,.5,-.55);}else if(sl==='s')obj.rotation.y=.5;else{obj.rotation.y=.95;o.userData.update&&o.userData.update(1,false);}
    T.scene.add(obj);obj.updateMatrixWorld(true);b.setFromObject(obj);}
  else if(spec.mon){const m=spec.mon;obj=new THREE.Group();const o=m.pet?makePet(m,makeMonster):makeMonster(m.kind,m.pal||null,!!m.boss);if(!o)return null;obj.add(o);o.userData.update&&o.userData.update(.4,{});obj.rotation.y=.42;T.scene.add(obj);obj.updateMatrixWorld(true);b.setFromObject(obj);}
  else if(spec.model){obj=petItem(spec.model);if(!obj)return null;obj.rotation.y=-.5;T.scene.add(obj);obj.updateMatrixWorld(true);b.setFromObject(obj);}
  else{const v=VIEW[spec.view]||VIEW.w;hero=new AIHero(spec.gear||{},{base:'idle'});await hero.ready;obj=hero.group;T.scene.add(obj);for(let i=0;i<3;i++)hero.update(1,.05,false,1,T.cam,v.yaw);obj.rotation.y=v.yaw;obj.updateMatrixWorld(true);
    if(v.full){b.setFromObject(obj);b.min.y=Math.max(b.min.y,-.02);}else{const top=v.top?Math.max(1.9,new THREE.Box3().setFromObject(obj).max.y+.04):v.y1;b.set(new THREE.Vector3(-v.hw,v.y0,-.3),new THREE.Vector3(v.hw,top,.3));}}
  frame(T.cam,b,W/H);T.r.render(T.scene,T.cam);const url=T.r.domElement.toDataURL('image/png');T.scene.remove(obj);if(hero)hero.dispose();return url;}
async function pump(){if(busy)return;busy=true;clearTimeout(kill);
  while(TQ.length){const j=TQ.shift();if(!TC.has(j.key)){try{TC.set(j.key,await draw(j.spec));}catch(e){console.warn('thumb',j.key,e);TC.set(j.key,null);}await new Promise(r=>setTimeout(r,0));}j.res(TC.get(j.key));}
  busy=false;kill=setTimeout(()=>{if(TH&&!busy){TH.r.dispose();TH.r.forceContextLoss&&TH.r.forceContextLoss();TH=null;}},5000);}
export const thumbNow=k=>TC.get(k)||null;
export function thumb(key,spec){if(TC.has(key))return Promise.resolve(TC.get(key));return new Promise(res=>{TQ.push({key,spec,res});pump();});}
