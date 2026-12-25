/* 咒語勇者3D — the real overworld map drawn in 3D with a 45° follow camera.
   The 2D map keeps running every rule (walking, monsters, bosses, chests, training halls, surprises);
   this only draws what it holds, 40 map pixels to one 3D unit, and turns taps on the ground into the same walk target. */
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
import * as THREE from './three.module.min.js';
import {makePet} from './pet3d.js';
import {has as hasM,make as makeM} from './models.js';
import {makeMonster,toon,mesh,cyl,cone,sph,box,lookUp,envFor,groundMat} from './battle3d.js';
import {PaperDoll} from './paper3d.js';
import {AIHero} from './aihero.js';
let AION=true;try{AION=localStorage.getItem('spellquest.ai')!=='off';}catch(e){}
import {Scenery,grow,SWAP,SWAP_IN,has as hasScenery} from './scenery3d.js';
import {settingOf,buildSetting,propKind,extraParts,propClear,floorMat} from './setting3d.js';
const U=27,TAU=Math.PI*2,col=c=>new THREE.Color(c),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GREY=new THREE.Color(0x9a9aa2);
function rngf(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

/* ---------- props, drawn as instances so a whole map costs only a few draw calls ---------- */
const GEO={};const geo=(k,f)=>GEO[k]||(GEO[k]=f());
const G={trunk:()=>geo('trunk',()=>cyl(0.12,0.17,1,7)),ball:()=>geo('ball',()=>new THREE.IcosahedronGeometry(1,3)),cone:()=>geo('cone',()=>cone(1,1,8)),box:()=>geo('box',()=>box(1,1,1)),
  cyl:()=>geo('cyl',()=>cyl(1,1,1,12)),rock:()=>geo('rock',()=>new THREE.DodecahedronGeometry(1,1)),sph:()=>geo('sph',()=>sph(1,12,10)),oct:()=>geo('oct',()=>new THREE.OctahedronGeometry(1,0)),
  pyr:()=>geo('pyr',()=>cone(1,1,4)),disc:()=>geo('disc',()=>cyl(1,1,0.06,16))};
/* each part: [geometry, colour, x,y,z, sx,sy,sz, rx,ry,rz] in units, standing on the ground at 0 */
function partsFor(k,leaf,r){const L=leaf,P=[];const p=(g,c,x,y,z,sx,sy,sz,rx,ry,rz)=>P.push([g,c,x,y,z,sx,sy,sz,rx||0,ry||0,rz||0]);
  if(extraParts(k,L,r,p))return P;
  switch(k){
    case 'tree':case 'fruit':p('trunk',0x8a5a2b,0,0.5,0,1,1,1);p('ball',L,0,1.45,0,0.75,0.7,0.75);p('ball',L,0.35,1.2,0.15,0.5,0.45,0.5);p('ball',L,-0.3,1.25,-0.1,0.55,0.5,0.55);
      if(k==='fruit')for(let i=0;i<5;i++){const a=i/5*TAU;p('sph',0xe2453f,Math.cos(a)*0.55,1.3+Math.sin(i)*0.2,Math.sin(a)*0.55,0.09,0.09,0.09);}break;
    case 'bush':case 'drybush':p('ball',k==='drybush'?0xb0a060:L,0,0.3,0,0.5,0.4,0.5);p('ball',k==='drybush'?0xb0a060:L,0.3,0.25,0.1,0.35,0.3,0.35);break;
    case 'pine':case 'snowpine':p('trunk',0x8a5a2b,0,0.35,0,1,0.7,1);[0,1,2].forEach(i=>p('cone',k==='snowpine'?0xe8f4ff:L,0,0.95+i*0.45,0,0.7-i*0.17,0.8,0.7-i*0.17));break;
    case 'acacia':p('trunk',0x8a5a2b,0,0.75,0,0.8,1.5,0.8);p('sph',L,0,1.55,0,1.0,0.25,0.8);break;
    case 'palm':p('trunk',0xa0622d,0.1,1.1,0,0.7,2.2,0.7,0,0,-0.1);for(let i=0;i<6;i++){const a=i/6*TAU;p('box',0x5fae4f,Math.cos(a)*0.42+0.22,2.2,Math.sin(a)*0.42,0.9,0.05,0.25,0,-a,-0.45);}break;
    case 'rock':p('rock',0xa8a898,0,0.25,0,0.45,0.35,0.4,0,r()*3,0);p('rock',0x9a9a8a,0.35,0.15,0.1,0.25,0.2,0.25);break;
    case 'stump':p('cyl',0x8a5a2b,0,0.18,0,0.28,0.36,0.28);p('disc',0xd9b37a,0,0.37,0,0.26,1,0.26);break;
    case 'hay':p('cyl',0xe7c35a,0,0.35,0,0.45,0.7,0.45,Math.PI/2,0,0);break;
    case 'fence':for(let i=-1;i<=1;i++)p('box',0xc8955a,i*0.45,0.3,0,0.08,0.6,0.08);p('box',0xc8955a,0,0.42,0,1.0,0.07,0.05);p('box',0xc8955a,0,0.22,0,1.0,0.07,0.05);break;
    case 'lamp':p('cyl',0x34495e,0,0.8,0,0.05,1.6,0.05);p('sph',0xfff3a0,0,1.65,0,0.14,0.14,0.14);break;
    case 'reed':for(let i=0;i<4;i++)p('cyl',0x6a8a3a,(i-1.5)*0.1,0.35,0,0.025,0.7+i*0.05,0.025,0,0,(i-1.5)*0.12);break;
    case 'blocks':p('box',0xe2453f,0,0.2,0,0.4,0.4,0.4);p('box',0x2f7fe0,0.42,0.2,0,0.4,0.4,0.4);p('box',0xffd447,0.2,0.6,0,0.4,0.4,0.4,0,0.4,0);break;
    case 'flag':p('cyl',0xdfe7ee,0,0.8,0,0.03,1.6,0.03);p('box',0xe2453f,0.25,1.4,0,0.5,0.3,0.02);break;
    case 'umbrella':p('cyl',0xffffff,0,0.7,0,0.03,1.4,0.03);p('cone',0xff7a5a,0,1.45,0,0.75,0.35,0.75);break;
    case 'snowman':p('sph',0xffffff,0,0.35,0,0.35,0.35,0.35);p('sph',0xffffff,0,0.85,0,0.25,0.25,0.25);p('cone',0xff8a3c,0,0.86,0.25,0.04,0.15,0.04,Math.PI/2,0,0);break;
    case 'cactus':p('cyl',0x6aa84f,0,0.6,0,0.18,1.2,0.18);p('cyl',0x6aa84f,0.28,0.75,0,0.1,0.5,0.1,0,0,-0.9);p('cyl',0x6aa84f,-0.25,0.9,0,0.1,0.4,0.1,0,0,0.9);break;
    case 'crystal':p('oct',0x9fe8ff,0,0.55,0,0.3,0.55,0.3);p('oct',0xc8a8ff,0.3,0.3,0.1,0.18,0.3,0.18);break;
    case 'dish':p('cyl',0x9aa7b4,0,0.4,0,0.06,0.8,0.06);p('sph',0xdfe7ee,0,0.95,0,0.5,0.18,0.5,0.6,0,0);break;
    case 'barn':p('box',0xc9383d,0,0.75,0,2.2,1.5,1.7);p('pyr',0x6b3a2a,0,1.95,0,1.75,0.9,1.4,0,Math.PI/4,0);p('box',0xffffff,0,0.6,0.86,0.9,1.0,0.02);break;
    case 'house':p('box',0xf3e6c8,0,0.6,0,1.7,1.2,1.4);p('pyr',0xb8503a,0,1.65,0,1.45,0.9,1.25,0,Math.PI/4,0);p('box',0x6b4426,0,0.35,0.71,0.4,0.7,0.02);p('box',0xbfe3ff,-0.5,0.75,0.71,0.32,0.32,0.02);p('box',0xbfe3ff,0.5,0.75,0.71,0.32,0.32,0.02);break;
    case 'building':p('box',0xb8c4d0,0,1.6,0,1.6,3.2,1.4);for(let y=0;y<4;y++)for(let x=-1;x<=1;x++)p('box',0x7fb8e0,x*0.45,0.6+y*0.7,0.71,0.28,0.35,0.02);break;
    case 'tower':p('cyl',0xb8b0a0,0,1.4,0,0.8,2.8,0.8);p('cone',0x6a4fd0,0,3.25,0,1.0,1.1,1.0);p('box',0x2b2135,0,1.8,0.79,0.25,0.45,0.02);break;
    default:p('ball',L,0,0.3,0,0.4,0.35,0.4);}
  return P;}
class Batch{constructor(){this.m=new Map();}
  add(parts,x,z,s,ry,dull){const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),base=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),q,new THREE.Vector3(s,s,s));
    for(const [g,c,px,py,pz,sx,sy,sz,rx,ry2,rz] of parts){const cc=dull?col(c).lerp(GREY,0.55):col(c),k=g+'|'+cc.getHexString();
      const loc=new THREE.Matrix4().compose(new THREE.Vector3(px,py,pz),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry2,rz)),new THREE.Vector3(sx,sy,sz));
      if(!this.m.has(k))this.m.set(k,{g,c:cc,list:[]});this.m.get(k).list.push(base.clone().multiply(loc));}}
  build(parent){for(const {g,c,list} of this.m.values()){const im=new THREE.InstancedMesh(G[g](),toon(c),list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=true;im.receiveShadow=true;parent.add(im);}}}

/* the memory stone of a land: a standing stone with a blank tile and three lamps (stars, boss, words) */
function stone3(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x8d8aa5,roughness:.85}),sh=new THREE.Shape();sh.moveTo(-.5,0);sh.bezierCurveTo(-.62,.55,-.5,1.35,0,1.5);sh.bezierCurveTo(.5,1.35,.62,.55,.5,0);sh.closePath();
  const b=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:true,bevelSize:.07,bevelThickness:.08,bevelSegments:4}),m);b.position.z=-.17;b.castShadow=b.receiveShadow=true;g.add(b);
  const tm=new THREE.MeshStandardMaterial({color:0x6f6c88,roughness:.5}),t=new THREE.Mesh(new RoundedBoxGeometry(.36,.4,.1,3,.05),tm);t.position.set(0,1.05,.27);g.add(t);
  const L=[[-.29,.42,'#ffd447'],[0,.34,'#ff7a59'],[.29,.42,'#4fe0a8']].map(([x,y,c])=>{const q=new THREE.MeshStandardMaterial({color:0x1c1830,roughness:.3}),s=new THREE.Mesh(new THREE.SphereGeometry(.115,16,12),q);s.position.set(x,y,.27);g.add(s);return {m:q,c:new THREE.Color(c)};});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.75,1.15,40),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);g.scale.setScalar(1.12);
  g.userData={sig:'',set(o){const k=(o.l||[]).join()+o.st;if(k===this.sig)return;this.sig=k;const on=!!o.st;m.color.set(on?0xb7a2f2:0x8d8aa5);tm.color.set(on?0xfff3b8:0x6f6c88);tm.emissive.set(on?0xffd447:0);tm.emissiveIntensity=on?.55:0;L.forEach((l,i)=>{const v=(o.l||[])[i]||0;l.m.color.set(0x1c1830).lerp(l.c,v>=1?1:v*.8);l.m.emissive.copy(l.c).multiplyScalar(v>=1?.65:v*.25);});
    if(this.lab){g.remove(this.lab);this.lab.material.map.dispose();}this.lab=sprite(o.st==='got'?o.gift:o.st==='wake'?'❗':'❔',o.st==='wake'?3:2.2,'bold 84px');g.add(this.lab);},tick(t,st){if(this.lab)this.lab.position.y=2.05+Math.sin(t*(st==='wake'?6:2.2))*.09;ring.material.opacity=st==='wake'?.45+Math.sin(t*5)*.3:st==='got'?.16:0;}};return g;}
function sprite(text,w,font){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font=(font||'bold 56px')+' system-ui,sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=14;x.strokeStyle='#2b2135';x.strokeText(text,256,84);x.fillStyle='#fff';x.fillText(text,256,84);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true}));s.scale.set(w||5,(w||5)/4,1);s.renderOrder=10;s.userData.text=text;return s;}
function setText(s,text){if(s.userData.text===text)return;const n=sprite(text);s.material.map.dispose();s.material.map=n.material.map;s.userData.text=text;}
/* modelled buildings and things (ComfyUI): h units tall, standing at the origin; grey when the land is still locked */
function aiThing(k,h,dull){if(!hasM(k))return null;const m=makeM(k,null,{dull});m.scale.setScalar(h/m.userData.h);const g=new THREE.Group();g.add(m);return g;}
const HALL={snow:'hall_snow',desert:'hall_desert',savanna:'hall_desert',beach:'hall_beach',lake:'hall_beach',space:'hall_space',toy:'hall_toy',city:'hall_city'};
const HALLH={hall_snow:2.3,hall_desert:3.3,hall_toy:3.2,hall_city:3.4};
function hall(bio){const hk=HALL[bio]||'hall_farm',ai=aiThing(hasM(hk)?hk:'hall_farm',HALLH[hk]||3.2);if(ai){ai.children[0].position.y=0.15;ai.add(mesh(cyl(2.3,2.5,0.18,24),{snow:0xe8f4ff,desert:0xe8c88a,space:0x6f6a8f,toy:0xf7d26a,city:0xb8b8b0}[bio]||0xe3cf9a,{size:2,pos:[0,0.09,0]}));return ai;}
  if(bio==='snow'){const g=new THREE.Group();g.add(mesh(cyl(2.3,2.5,0.18,24),0xe8f4ff,{pos:[0,0.09,0]}));g.add(mesh(sph(1.4,24,14,0,Math.PI*2,0,Math.PI/2),0xf4faff,{pos:[0,0.15,0]}));g.add(mesh(cyl(0.55,0.55,0.9,16,1,false,0,Math.PI),0xe8f4ff,{pos:[0,0.45,1.15],rot:[Math.PI/2,0,Math.PI/2]}));
    for(let i=0;i<5;i++)g.add(mesh(new THREE.TorusGeometry(1.0+i*0.0,0.02,4,30,Math.PI),0xc9dceb,{out:false,pos:[0,0.15+i*0.25,0],rot:[0,i*0.6,0],scale:[1.38-i*0.18,1.38-i*0.18,1]}));return g;}
  if(bio==='desert'||bio==='savanna'){const g=new THREE.Group();g.add(mesh(cyl(2.3,2.5,0.18,24),0xe8c88a,{pos:[0,0.09,0]}));g.add(mesh(cone(1.7,2.2,6),0xf0dcb0,{pos:[0,1.2,0]}));
    for(let i=0;i<6;i++)g.add(mesh(box(0.08,2.25,0.08),0xc23f2c,{out:false,pos:[Math.cos(i*Math.PI/3)*0.85,1.2,Math.sin(i*Math.PI/3)*0.85],rot:[Math.sin(i*Math.PI/3)*0.66,0,-Math.cos(i*Math.PI/3)*0.66]}));g.add(mesh(box(0.7,0.9,0.05),0x6b3a2a,{out:false,pos:[0,0.5,1.0],rot:[-0.6,0,0]}));return g;}
  if(bio==='beach'||bio==='lake'){const g=new THREE.Group();for(const [x,z] of [[-1,-0.8],[1,-0.8],[-1,0.8],[1,0.8]])g.add(mesh(cyl(0.08,0.08,1.0,8),0x8a5a2b,{pos:[x,0.5,z]}));g.add(mesh(box(2.4,0.12,2.0),0xc8955a,{pos:[0,1.0,0]}));
    g.add(mesh(box(2.0,1.0,1.6),0xf3e6c8,{pos:[0,1.55,0]}));g.add(mesh(cone(1.8,1.1,4),0xd9c07a,{pos:[0,2.6,0],rot:[0,Math.PI/4,0]}));g.add(mesh(box(0.5,0.75,0.04),0x6b4426,{out:false,pos:[0,1.45,0.81]}));return g;}
  if(bio==='space'){const g=new THREE.Group();g.add(mesh(cyl(2.3,2.5,0.18,24),0x6f6a8f,{pos:[0,0.09,0]}));g.add(mesh(sph(1.3,24,14,0,Math.PI*2,0,Math.PI/2),0xdfe7ee,{pos:[0,0.15,0],mat:{metal:1}}));g.add(mesh(cyl(0.05,0.05,0.8,8),0x9aa7b4,{pos:[0,1.8,0]}));g.add(mesh(sph(0.12),0xff5a5a,{pos:[0,2.2,0],mat:{emissive:0xff3030,emissiveIntensity:1}}));return g;}
  if(bio==='toy'){const g=new THREE.Group();g.add(mesh(cyl(2.3,2.5,0.18,24),0xf7d26a,{pos:[0,0.09,0]}));[[0,0.6,0,2,1.2,1.6,0x2f7fe0],[0,1.5,0,1.6,0.6,1.3,0xe2453f],[0,2.1,0,1.0,0.6,0.9,0xffd447]].forEach(([x,y,z,a,b,c,k])=>g.add(mesh(box(a,b,c),k,{pos:[x,y,z]})));g.add(mesh(box(0.5,0.8,0.04),0xffffff,{out:false,pos:[0,0.5,0.81]}));return g;}
  if(bio==='city'){const g=new THREE.Group();g.add(mesh(cyl(2.3,2.5,0.18,24),0xb8b8b0,{pos:[0,0.09,0]}));g.add(mesh(box(2.2,2.0,1.6),0xdfe7ee,{pos:[0,1.1,0]}));g.add(mesh(box(2.3,0.15,1.7),0xe2453f,{pos:[0,2.15,0]}));g.add(mesh(box(1.6,0.6,0.04),0x7fb8e0,{out:false,pos:[0,1.4,0.81]}));g.add(mesh(box(0.5,0.8,0.04),0x34495e,{out:false,pos:[0,0.5,0.81]}));return g;}
  const g=new THREE.Group();const roof={snow:0x4f7fbf,desert:0xd98a3a,space:0x6a4fd0,beach:0x3fb0c0,city:0x5a6a7a,toy:0xff7ab0}[bio]||0xc9383d;
  g.add(mesh(cyl(2.3,2.5,0.18,24),0xe3cf9a,{size:2,pos:[0,0.09,0]}));g.add(mesh(box(2.0,1.3,1.6),0xf3e6c8,{size:1,pos:[0,0.82,0]}));
  const rf=mesh(cone(1.7,1.05,4),roof,{size:1,pos:[0,2.0,0],rot:[0,Math.PI/4,0]});rf.scale.z=0.85;g.add(rf);g.add(mesh(box(0.55,0.85,0.04),0x6b4426,{size:.4,out:false,pos:[0,0.6,0.81]}));
  [-1.7,1.7].forEach(x=>{g.add(mesh(cyl(0.05,0.05,1.1,6),0x8a5a2b,{size:.05,pos:[x,0.7,1.3]}));g.add(mesh(cyl(0.28,0.28,0.06,16),0xffffff,{size:.28,pos:[x,1.2,1.3],rot:[Math.PI/2,0,0]}));g.add(mesh(cyl(0.16,0.16,0.07,16),0xe2453f,{out:false,pos:[x,1.2,1.33],rot:[Math.PI/2,0,0]}));});return g;}
function chest(){const ai=aiThing('chest',0.8);if(ai)return ai;const g=new THREE.Group();g.add(mesh(box(0.7,0.4,0.45),0xa0622d,{size:.35,pos:[0,0.2,0]}));g.add(mesh(cyl(0.225,0.225,0.7,12,1,false,0,Math.PI),0xc8955a,{size:.3,pos:[0,0.4,0],rot:[0,0,Math.PI/2]}));
  [-0.2,0.2].forEach(x=>g.add(mesh(box(0.06,0.66,0.47),0xffd447,{out:false,pos:[x,0.33,0]})));return g;}
function tent(){const ai=aiThing('tent',2.1);if(ai)return ai;const g=new THREE.Group();g.add(mesh(cone(1.1,1.5,6),0xff7ab0,{size:1,pos:[0,0.75,0]}));g.add(mesh(cone(0.25,0.4,4),0xffd447,{size:.2,pos:[0,1.65,0]}));
  g.add(mesh(box(0.5,0.8,0.05),0x6a2f5a,{out:false,pos:[0,0.4,0.85],rot:[-0.5,0,0]}));return g;}
function gift(){const ai=aiThing('gift',0.9);if(ai)return ai;const g=new THREE.Group();g.add(mesh(box(0.6,0.5,0.6),0x2f7fe0,{size:.3,pos:[0,0.25,0]}));g.add(mesh(box(0.65,0.12,0.12),0xffd447,{out:false,pos:[0,0.5,0]}));g.add(mesh(box(0.12,0.52,0.62),0xffd447,{out:false,pos:[0,0.26,0]}));return g;}

export function attach(view,api){
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;lookUp(renderer);
  const cv=renderer.domElement;cv.className='v3d-cv';view.prepend(cv);view.classList.add('v3d');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,0.1,160);
  scene.environment=envFor(renderer);scene.environmentIntensity=0.3;const hemi=new THREE.HemisphereLight(0xffffff,0x6a8a50,0.7);scene.add(hemi);const sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});sun.shadow.bias=-0.0006;scene.add(sun,sun.target);
  let stat=new THREE.Group();scene.add(stat);const dyn=new THREE.Group();scene.add(dyn);
  let sig='',heroSig='',doll=null,me=new THREE.Group(),face=1,lastX=0,lastY=0;dyn.add(me);
  let pet=null,petSig='';const monObj=new Map(),lairObj=[],chestObj=[],stoneObj=[],labels=[];let tentO=null,giftO=null,floatBox=null;
  const P=(x,y)=>[x/U,y/U];
  const waves=[];let setting=null,setting0=null;const ZMIN=0.55,ZMAX=2.1;
  function rebuild(){waves.length=0;scene.remove(stat);stat.traverse(o=>{if(o.isInstancedMesh)o.dispose();});stat=new THREE.Group();scene.add(stat);lairObj.length=0;labels.length=0;
    const W=api.world(),st=settingOf(W.w),sky=st.sky;scene.background=col(sky);setting0=st.fog;scene.fog=new THREE.Fog(sky,st.fog[0]*Math.max(1,zoom),st.fog[1]*Math.max(1,zoom));
    hemi.color=col(st.hemi[0]);hemi.groundColor=col(st.hemi[1]);hemi.intensity=st.hemi[2];sun.color=col(st.sun[0]);sun.intensity=st.sun[1];
    const batch=new Batch();
    W.zones.forEach(z=>{const dull=!z.freed,tone=c=>dull?col(c).lerp(GREY,0.55):col(c),[x0,z0]=P(z.zx,z.zy),S=z.ZS/U;
      /* ground with soft colour patches */
      const g=new THREE.PlaneGeometry(S,S,14,14);g.rotateX(-Math.PI/2);const pa=g.attributes.position,cl=[],c1=tone(z.ground),c2=tone(z.ground2);
      for(let i=0;i<pa.count;i++){const x=pa.getX(i)+x0+S/2,zz=pa.getZ(i)+z0+S/2,k=(Math.sin(x*0.6)*Math.cos(zz*0.5)+1)/2;const cc=c1.clone().lerp(c2,k*0.7);cl.push(cc.r,cc.g,cc.b);}
      g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));const gm=new THREE.Mesh(g,st.indoor?floorMat(st,z.ground,dull):groundMat(col('#ffffff'),{vc:true,rep:4}));gm.position.set(x0+S/2,0,z0+S/2);gm.receiveShadow=true;gm.userData.ground=1;stat.add(gm);
      /* the two roads through every land */
      const rc=st.road?(st.indoor?toon(tone(st.road)):groundMat(tone(st.road),{rep:3})):groundMat(tone(z.road),{rep:3});[[x0+S/2,(z.zy+330)/U,S,1.6],[(z.zx+280)/U,z0+S/2,1.7,S]].forEach(([cx,cz,w,d])=>{const r=new THREE.Mesh(new THREE.PlaneGeometry(w,d),rc);r.rotation.x=-Math.PI/2;r.position.set(cx,0.02,cz);r.receiveShadow=true;r.userData.ground=1;stat.add(r);});
      if(z.pond){const pd=z.pond,wt=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshStandardMaterial({color:tone('#4aa0d0'),roughness:0.08,metalness:0.1,transparent:true,opacity:.88}));
        wt.rotation.x=-Math.PI/2;wt.scale.set(pd.rx/U,pd.ry/U,1);wt.position.set((z.zx+pd.x)/U,0.04,(z.zy+pd.y)/U);wt.userData.ground=1;stat.add(wt);
        for(let q=0;q<2;q++){const rg=new THREE.Mesh(new THREE.RingGeometry(0.9,1,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.set((z.zx+pd.x)/U,0.05,(z.zy+pd.y)/U);rg.userData={rx:pd.rx/U,ry:pd.ry/U,ph:q*0.5};stat.add(rg);waves.push(rg);}
        const rim=new THREE.Mesh(new THREE.RingGeometry(1,1.12,32),toon(tone('#cdbb84')));rim.rotation.x=-Math.PI/2;rim.scale.set(pd.rx/U,pd.ry/U,1);rim.position.set((z.zx+pd.x)/U,0.035,(z.zy+pd.y)/U);stat.add(rim);
        if(st.indoor){const fr=mesh(new THREE.TorusGeometry(1.06,0.09,8,40),0xd8ccb4,{out:false,pos:[(z.zx+pd.x)/U,0.1,(z.zy+pd.y)/U],rot:[Math.PI/2,0,0],scale:[pd.rx/U,pd.ry/U,1]});stat.add(fr);
          stat.add(mesh(cyl(0.18,0.26,1.1,12),0xd8ccb4,{pos:[(z.zx+pd.x)/U,0.55,(z.zy+pd.y)/U]}));stat.add(mesh(sph(0.22,12,10),0x9fd0ef,{out:false,pos:[(z.zx+pd.x)/U,1.2,(z.zy+pd.y)/U]}));}}
      /* the training hall and its yard */
      if(z.hall){const h=hall(z.biome);h.scale.setScalar(0.8);h.position.set(z.hall.x/U,0,(z.hall.y+12)/U-0.6);stat.add(h);const lb=sprite('🥋 Training',3.2,'bold 50px');lb.position.set(z.hall.x/U,2.9,(z.hall.y+12)/U-0.6);stat.add(lb);}
      /* the boss lair: stones around the boss, a sign above saying whether it is open */
      const l=z.lair,lg=new THREE.Group();lg.position.set(l.x/U,0,l.y/U);lg.add(mesh(cyl(2,2.15,0.18,24),dull?0x8a8a8a:0x9a948a,{size:2,pos:[0,0.09,0]}));
      for(let i=0;i<8;i++){const a=i/8*TAU,rs=aiThing('runestone',1.25+(i%2)*0.45,dull);if(rs){rs.position.set(Math.cos(a)*1.85,0.15,Math.sin(a)*1.85);rs.rotation.y=Math.PI/2-a;lg.add(rs);}else lg.add(mesh(box(0.4,1.0+(i%2)*0.4,0.4),0x8f8a80,{size:.3,pos:[Math.cos(a)*1.85,0.6,Math.sin(a)*1.85],rot:[0,a,0]}));}
      const boss=makeMonster(l.kind,l.pal,true);boss.scale.setScalar(2.3/Math.max(0.8,boss.userData.h));boss.rotation.y=0.2;lg.add(boss);
      const sign=sprite(l.lock||'🔒',3.2,'bold 54px');sign.position.set(0,4.2,0);lg.add(sign);stat.add(lg);lairObj.push({g:lg,boss,sign,l});
      const zl=sprite((z.step?z.step+'. ':'')+z.label,5.5,'bold 52px');zl.position.set(x0+S/2,4.5,z0+1.2);stat.add(zl);labels.push({s:zl,z});
    });
    /* little tufts of grass everywhere the ground is plain */
    if(!st.indoor){const tuftG=new THREE.ConeGeometry(0.045,0.26,4);tuftG.translate(0,0.13,0);const list=[];let sd=W.w*97+5;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
      W.zones.forEach(z=>{const tc=(!z.freed?col(z.leafT).lerp(GREY,0.55):col(z.leafT));for(let i=0;i<150;i++){const x=(z.zx+rr()*z.ZS)/U,y=(z.zy+rr()*z.ZS)/U;if(Math.abs(y-(z.zy+330)/U)<1||Math.abs(x-(z.zx+280)/U)<1)continue;
        for(let k=0;k<3;k++)list.push([x+(rr()-0.5)*0.18,y+(rr()-0.5)*0.18,0.7+rr()*0.7,(rr()-0.5)*0.5,tc]);}});
      const im=new THREE.InstancedMesh(tuftG,new THREE.MeshStandardMaterial({roughness:1}),list.length),d=new THREE.Object3D();
      list.forEach((t,i)=>{d.position.set(t[0],0,t[1]);d.rotation.set(t[3],rr()*3,t[3]*0.6);d.scale.setScalar(t[2]);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,t[4]);});stat.add(im);}
    /* ComfyUI scenery: the map's own trees and stones are swapped for the modelled ones, then woods and flower beds fill the open ground */
    const sc=new Scenery(),avoid=[];
    W.zones.forEach(z=>{if(z.hall)avoid.push([z.hall.x/U,z.hall.y/U,3.2]);if(z.lair)avoid.push([z.lair.x/U,z.lair.y/U,3.4]);if(z.pond)avoid.push([(z.zx+z.pond.x)/U,(z.zy+z.pond.y)/U,Math.max(z.pond.rx,z.pond.ry)/U+0.9]);});
    api.props().forEach(p=>{if(!propClear(p,W))return;const z=W.zones[p.zi],r=rngf(Math.round(p.x*7+p.y*13)),k=propKind(st,p.k);
      if(st.indoor&&SWAP_IN[k]&&hasScenery(SWAP_IN[k])&&sc.add(SWAP_IN[k],p.x/U,p.y/U,k==='stall'?1.15:k==='torchstand'?1.8:k==='crate'?1.3:1.0,r()*TAU,z&&!z.freed))return;
      if(!st.indoor&&SWAP[k]&&hasScenery(SWAP[k])&&sc.add(SWAP[k],p.x/U,p.y/U,(k==='rock'||k==='stump'?0.8:k.includes('bush')?1:3)*(0.85+r()*0.3)*Math.min(1.3,p.s||1),r()*TAU,z&&!z.freed))return;
      avoid.push([p.x/U,p.y/U,1.3*(p.s||1)]);batch.add(partsFor(k,z?z.leafT:0x5fae4f,r),p.x/U,p.y/U,p.s,r()*TAU,z&&!z.freed);});
    (W.stones||[]).forEach(o=>avoid.push([o.x/U,o.y/U,1.7]));
    grow(W,st,sc,{U,avoid});sc.build(stat);
    batch.build(stat);
    setting=buildSetting(W,stat,{Batch,sprite});
    /* rocky rim around the whole map */
    const rim=new Batch(),WW=W.WW/U,WH=W.WH/U;if(st.rim==='rock')for(let i=0;i<=60;i++){const f=i/60;[[f*WW,-1.2],[f*WW,WH+1.4],[-1.2,f*WH],[WW+1.2,f*WH]].forEach(([x,z])=>rim.add([['rock',0x8f8a80,0,0.4,0,1.2,0.9,1.1]],x,z,0.8+((i*7)%5)/6,i,false));}rim.build(stat);
    if(st.rim!=='sea'){const under=new THREE.Mesh(new THREE.PlaneGeometry(WW+30,WH+30),toon(col(st.indoor?'#3a3038':st.key==='fort'?'#6a6a5a':'#6f8f55')));under.rotation.x=-Math.PI/2;under.position.set(WW/2,-0.02,WH/2);stat.add(under);}
  }
  function ensureHero(){const g=api.gear(),s=JSON.stringify(g);if(s===heroSig)return;heroSig=s;const old=doll;
    const d=AION?new AIHero(g,{base:'idle'}):new PaperDoll(g,{base:'idle'});d.ready.then(()=>{if(heroSig!==s)return;if(old){me.remove(old.group);old.dispose();}me.add(d.group);doll=d;});}
  function ensurePet(){const p=api.pal(),s=p?JSON.stringify(p):'';if(s===petSig)return;petSig=s;if(pet){dyn.remove(pet);pet=null;}if(!p)return;
    pet=makePet(p,makeMonster);pet.scale.setScalar(0.6*pet.userData.size/Math.max(0.6,pet.userData.h));dyn.add(pet);}
  function resize(){const w=view.clientWidth||innerWidth,h=view.clientHeight||innerHeight;renderer.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';camera.aspect=w/h;camera.fov=w/h<0.9?46:36;camera.updateProjectionMatrix();}
  /* taps: the pet opens its page; anywhere else on the ground sets where to walk, held fingers keep steering */
  const ray=new THREE.Raycaster(),gp=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();let down=false;
  const pts=new Map();let pinch0=0,zoom0=1;const pd=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1;};
  const toGround=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height*2-1)},camera);return ray;};
  cv.addEventListener('pointerdown',e=>{e.stopPropagation();pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2){down=false;api.release();pinch0=pd();zoom0=zoomT;try{cv.setPointerCapture(e.pointerId);}catch(x){}return;}if(pts.size>2)return;const rr=toGround(e);if(pet&&rr.intersectObject(pet,true).length){api.openPet();return;}
    if(rr.ray.intersectPlane(gp,hit)){down=true;api.target(hit.x*U,hit.z*U,true);try{cv.setPointerCapture(e.pointerId);}catch(x){}}});
  cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){setZoom(zoom0*pinch0/pd());return;}if(!down)return;const rr=toGround(e);if(rr.ray.intersectPlane(gp,hit))api.target(hit.x*U,hit.z*U,true);});
  ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>{pts.delete(e.pointerId);down=false;api.release();}));
  /* short messages that the 2D map floats over the hero */
  floatBox=document.createElement('div');floatBox.className='v3d-float';view.append(floatBox);
  function float(txt){const f=document.createElement('span');f.textContent=txt;floatBox.append(f);setTimeout(()=>f.remove(),950);}
  const clock=new THREE.Clock();let raf=0,on=false,shown=0;const tmp=new THREE.Vector3(),camBase=new THREE.Vector3(0,9.5,9.5),camOff=camBase.clone();
  /* zoom: buttons, pinch and wheel; remembered between visits */
  let zoom=1,zoomT=1;try{zoomT=Math.min(ZMAX,Math.max(ZMIN,+localStorage.getItem('spellquest.zoom')||1));}catch(x){}
  const setZoom=v=>{zoomT=Math.min(ZMAX,Math.max(ZMIN,v));try{localStorage.setItem('spellquest.zoom',zoomT.toFixed(2));}catch(x){}};
  const zb=document.createElement('div');zb.className='v3d-zoom';zb.innerHTML='<button aria-label="zoom in">＋</button><button aria-label="zoom out">－</button>';view.append(zb);
  zb.addEventListener('pointerdown',e=>e.stopPropagation());
  zb.children[0].onclick=e=>{e.stopPropagation();setZoom(zoomT/1.25);};zb.children[1].onclick=e=>{e.stopPropagation();setZoom(zoomT*1.25);};
  cv.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoomT*Math.exp(e.deltaY*0.0015));},{passive:false});
  function frame(){if(!on)return;raf=requestAnimationFrame(frame);const dt=Math.min(0.05,clock.getDelta()),t=clock.elapsedTime;
    const W=api.world();if(W.sig!==sig){sig=W.sig;rebuild();}ensureHero();ensurePet();
    const h=W.hero,hx=h.x/U,hz=h.y/U;const mdx=hx-lastX;if(Math.abs(mdx)>0.002)face=mdx<0?-1:1;lastX=hx;lastY=hz;
    me.position.set(hx,0,hz);if(doll)doll.update(t,dt,!!h.walk,face,camera);
    if(pet&&W.pal){pet.position.set(W.pal.x/U,Math.abs(Math.sin(t*6))*0.06,W.pal.y/U);pet.rotation.y=face;pet.userData.update&&pet.userData.update(t,{frame:0,squash:0});}
    /* monsters: one model each, rebuilt when its kind or gold changes */
    const seen=new Set();W.mons.forEach((m,i)=>{const k=m.kind+(m.gold?'*':'')+'|'+(m.n||1);let o=monObj.get(m);if(!o||o.k!==k){if(o)dyn.remove(o.g);const g=new THREE.Group(),mo=makeMonster(m.kind,m.pal,false);
        if(m.gold)mo.traverse(q=>{if(q.isMesh&&!q.userData.outline&&q.material.color){q.material=q.material.clone();q.material.color.lerp(col('#ffd447'),0.6);q.material.emissive=col('#5a4400');}});
        mo.scale.setScalar(1.05/Math.max(0.6,mo.userData.h));g.add(mo);for(let j=1;j<(m.n||1);j++){const ex=makeMonster(m.kind,m.pal,false);ex.scale.setScalar(0.7/Math.max(0.6,ex.userData.h));ex.position.set(j===1?-0.55:0.55,0,-0.4);g.add(ex);}
        dyn.add(g);o={g,k,mo,lx:m.x,ly:m.y,f:0};monObj.set(m,o);}
      seen.add(m);o.g.visible=!!m.alive;if(!m.alive)return;const dx=m.x-o.lx,dy=m.y-o.ly;if(Math.hypot(dx,dy)>0.05)o.f=Math.atan2(dx,dy);o.lx=m.x;o.ly=m.y;
      o.g.position.set(m.x/U,0,m.y/U);o.g.rotation.y=o.f;o.g.children.forEach(c=>c.userData.update&&c.userData.update(t+i,{frame:0,squash:0}));});
    for(const [m,o] of monObj)if(!seen.has(m)){dyn.remove(o.g);monObj.delete(m);}
    lairObj.forEach((L,i)=>{const s=W.lairs[i];if(!s)return;L.g.visible=s.alive;setText(L.sign,s.lock);L.boss.userData.update&&L.boss.userData.update(t,{frame:0,squash:0});});
    labels.forEach((lb,i)=>{const z=W.zones[i];if(z)setText(lb.s,(z.step?z.step+'. ':'')+z.label);});
    W.chests.forEach((c,i)=>{let o=chestObj[i];if(!o){o=chest();dyn.add(o);chestObj[i]=o;}o.visible=c.alive;o.position.set(c.x/U,0,c.y/U);o.rotation.y=0.5;});
    if(W.tent&&W.tent.alive){if(!tentO){tentO=tent();dyn.add(tentO);}tentO.visible=true;tentO.position.set(W.tent.x/U,0,W.tent.y/U);}else if(tentO)tentO.visible=false;
    (W.stones||[]).forEach((o,i)=>{let s=stoneObj[i];if(!s){s=stone3();dyn.add(s);stoneObj[i]=s;}s.position.set(o.x/U,0,o.y/U);const far=Math.abs(o.x/U-hx)>24||Math.abs(o.y/U-hz)>24;s.visible=!far;if(far)return;s.userData.set(o);s.userData.tick(t+i,o.st);});
    if(W.gift&&W.gift.alive){if(!giftO){giftO=gift();dyn.add(giftO);}giftO.visible=true;giftO.position.set(W.gift.x/U,Math.abs(Math.sin(t*3))*0.15,W.gift.y/U);giftO.rotation.y=t;}else if(giftO)giftO.visible=false;
    if(setting)setting.update(t,dt);
    waves.forEach(w=>{const k=((t*0.35+w.userData.ph)%1);w.scale.set(w.userData.rx*(0.2+k*0.75),w.userData.ry*(0.2+k*0.75),1);w.material.opacity=0.35*Math.sin(Math.PI*k);});
    /* the 45° camera follows the hero */
    if(Math.abs(zoom-zoomT)>0.001){zoom+=(zoomT-zoom)*Math.min(1,dt*8);camOff.copy(camBase).multiplyScalar(zoom);
      if(scene.fog&&setting0){scene.fog.near=setting0[0]*Math.max(1,zoom);scene.fog.far=setting0[1]*Math.max(1,zoom);}
      const sh=16*Math.max(1,zoom);Object.assign(sun.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh,far:70*Math.max(1,zoom)});sun.shadow.camera.updateProjectionMatrix();}
    tmp.set(hx,0.9,hz);camera.position.lerp(tmp.clone().add(camOff),Math.min(1,dt*5));camera.lookAt(camera.position.x-camOff.x,0.9,camera.position.z-camOff.z);
    sun.position.set(hx-8*Math.max(1,zoom),16*Math.max(1,zoom),hz+10*Math.max(1,zoom));sun.target.position.set(hx,0,hz);
    /* keep the floating messages over the hero's head */
    tmp.set(hx,2.4,hz).project(camera);floatBox.style.left=((tmp.x+1)/2*100)+'%';floatBox.style.top=((1-tmp.y)/2*100)+'%';
    renderer.render(scene,camera);if(doll)shown++;}
  function start(){if(on)return;on=true;shown=0;view.classList.add('v3d');if(!cv.parentNode)view.prepend(cv);resize();const h=api.world().hero;lastX=h.x/U;lastY=h.y/U;camera.position.set(lastX,0.9,lastY).add(camOff);clock.getDelta();frame();}
  function stop(){on=false;cancelAnimationFrame(raf);}
  function off(){stop();view.classList.remove('v3d');cv.remove();}
  addEventListener('resize',()=>{if(on)setTimeout(resize,60);});
  return {start,stop,off,float,resize,refresh(){sig='';},get on(){return on;},get ready(){return on&&!!doll&&shown>1;},scene,camera,renderer};
}
