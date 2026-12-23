/* 咒語勇者3D — the battle screen in 3D at a fixed 45° view.
   The 2D game keeps running underneath (spelling, damage, items, pets); its fighters are hidden and the 3D ones stand where they stand,
   copy their moves (run-ups, knock-backs) and play their own body animation when the game says slash, hurt, hit, fall or win.
   Every shape here is built from simple solids in code: original designs, no outside models. */
import * as THREE from './three.module.min.js';
import {RoomEnvironment} from './RoomEnvironment.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
import {PaperDoll} from './paper3d.js';
import {AIHero} from './aihero.js';
import {loadAll,has as hasModel,make as makeModel,LOOKT} from './models.js';
import {makePet} from './pet3d.js';
import {aiWeapon,aiShield,aiHat,aiMount} from './gear3d.js';
let AION=true;try{AION=localStorage.getItem('spellquest.ai')!=='off';}catch(e){}
export const preload=()=>loadAll(AION?['models.json','models_ai.json','scenery_ai.json']:['models.json']);
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),R=(a,b)=>a+Math.random()*(b-a);
const ease={inOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out:t=>1-Math.pow(1-t,3),in:t=>t*t*t};
const col=c=>new THREE.Color(c);
/* ---------- toon look ---------- */
let GRAD;const gradMap=()=>{if(GRAD)return GRAD;const d=new Uint8Array([95,95,95,255,180,180,180,255,255,255,255,255]);GRAD=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);GRAD.minFilter=GRAD.magFilter=THREE.NearestFilter;GRAD.needsUpdate=true;return GRAD;};
const MATS=new Map();
function toon(c,o){const k=(c&&c.isColor?c.getHexString():String(c))+(o?JSON.stringify(o):'');if(MATS.has(k))return MATS.get(k);o=Object.assign({},o||{});const flat=!!o.flatShading;delete o.flatShading;const metal=!!o.metal;delete o.metal;
  const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:metal?0.32:0.55,metalness:metal?0.6:0.04,flatShading:flat},o));MATS.set(k,m);return m;}
const OUTM=new THREE.MeshBasicMaterial({color:0x2b2135,side:THREE.BackSide});let OUTLINE=false;
function mesh(geo,c,o={}){const m=new THREE.Mesh(geo,c instanceof THREE.Material?c:toon(c,o.mat));m.castShadow=o.shadow!==false;
  if(OUTLINE&&o.out!==false){const ol=new THREE.Mesh(geo,OUTM);ol.scale.setScalar(1+(o.ow||0.022)/Math.max(.05,o.size||0.3));ol.userData.outline=true;m.add(ol);}
  if(o.pos)m.position.set(...o.pos);if(o.rot)m.rotation.set(...o.rot);if(o.scale)m.scale.set(...o.scale);return m;}
const cap=(r,l,s)=>new THREE.CapsuleGeometry(r,l,6,s||20);
const sph=(r,w,h,...a)=>new THREE.SphereGeometry(r,Math.max(24,w||24),Math.max(18,h||18),...a);
const cyl=(a,b,h,s,...x)=>new THREE.CylinderGeometry(a,b,h,Math.max(20,s||20),...x);
const cone=(r,h,s)=>new THREE.ConeGeometry(r,h,s&&s<=8?s:Math.max(16,s||16));
const box=(x,y,z)=>new RoundedBoxGeometry(x,y,z,2,Math.min(x,y,z)*0.18);
function joint(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
function starShape(r1,r2,n){const s=new THREE.Shape();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?r2:r1;i?s.lineTo(Math.cos(a)*r,-Math.sin(a)*r):s.moveTo(Math.cos(a)*r,-Math.sin(a)*r);}return s;}
function eyesOn(g,y,z,sp,r,angry){const W=toon(0xffffff),I=new THREE.MeshBasicMaterial({color:0x1d1638}),H=new THREE.MeshBasicMaterial({color:0xffffff}),out=[];
  [-1,1].forEach(s=>{const e=new THREE.Group();e.position.set(s*sp,y,z);g.add(e);const w=mesh(sph(r,14,10),W,{size:r,ow:0.01});w.scale.z=0.6;e.add(w);
    const i=new THREE.Mesh(sph(r*0.55,10,8),I);i.position.z=r*0.45;i.scale.z=0.5;e.add(i);const h=new THREE.Mesh(sph(r*0.18,6,6),H);h.position.set(-r*0.2,r*0.22,r*0.62);e.add(h);
    if(angry){const b=new THREE.Mesh(box(r*2.2,r*0.35,r*0.3),new THREE.MeshBasicMaterial({color:0x2b2135}));b.position.set(0,r*1.05,r*0.4);b.rotation.z=s*0.45;e.add(b);}out.push(e);});return out;}

/* ---------- the hero, dressed in whatever gear he wears ---------- */
const SKIN=0xf1c29a,HAIR=0x6b3f1f;
const BODY={'':{c:0x2f8f9a,d:0x23737c},b1:{c:0xffffff,d:0x2f7fe0,stripe:0x2f7fe0},b2:{c:0xb8c4d0,d:0x8fa0b0,metal:1,pad:0xdfe7ee},b3:{c:0x6a4fd0,d:0x4f38a8,long:1,trim:0xffd447},b4:{c:0xffd447,d:0xd9a400,metal:1,pad:0xffe9a0},
  b5:{c:0x9aa7b4,d:0x6f7d8c,metal:1},b6:{c:0x8fa6bf,d:0x6f86a0,metal:1,pad:0xb9c9da,trim:0xffd447},b7:{c:0x8e2b2b,d:0x5e1a1a,metal:1,pad:0x8e2b2b,spikes:1},b8:{c:0xf3e6c8,d:0x8a5a2b,vest:0x8a5a2b},
  b9:{c:0x2f3545,d:0x1f2430},b10:{c:0x3f7f6a,d:0x2f6455,long:1,trim:0xf3e6c8},b11:{c:0xeef0f4,d:0xc4c9d4,metal:1,pad:0xffd447,trim:0xffd447}};
const BOOT={'':0x7a4a25,f1:0xa0622d,f2:0xb8c4d0,f3:0xffd447,f4:0x8fa6bf,f5:0x8e2b2b,f6:0xe2453f,f7:0x2f3545};
const CAPE={k1:[0xc9383d,0x9c2a2f],k3:[0x6a3fb0,0xffd447]};
const CHARM={n1:0x4caf50,n2:0xff3b5c,n3:0x2f7fe0,n4:0xff7ab0,n5:0xffd447,n6:0xf3e6c8};
const HIDEHAIR={h1:1,h2:1,h3:1,h5:1,h6:1,h7:1,h9:1,h10:1};
function weapon(id){const ai=aiWeapon(id);if(ai)return ai;const g=new THREE.Group();g.rotation.x=Math.PI/2;let tip=0.66;
  const hilt=(gc,hc)=>{g.add(mesh(cyl(0.022,0.022,0.14,8),hc,{size:.03}));g.add(mesh(box(0.22,0.035,0.05),gc,{size:.05,pos:[0,0.08,0]}));g.add(mesh(sph(0.03,8,6),gc,{size:.03,pos:[0,-0.08,0]}));};
  const blade=(c,inC,len,w,emi)=>{const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(-w*1.1,len*0.7);s.quadraticCurveTo(-w*0.3,len*0.85,0,len);s.quadraticCurveTo(w*0.3,len*0.85,w*1.1,len*0.7);s.lineTo(w,0);
    const bg=new THREE.ExtrudeGeometry(s,{depth:0.025,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:1});bg.translate(0,0.09,-0.0125);
    g.add(mesh(bg,c,{size:.3,ow:0.012,mat:emi?{emissive:emi,emissiveIntensity:.5}:undefined}));
    if(inC){const ig=new THREE.Mesh(box(w*0.6,len*0.75,0.04),new THREE.MeshBasicMaterial({color:inC}));ig.position.y=0.09+len*0.4;g.add(ig);}tip=0.09+len;};
  const shaft=(len,c)=>g.add(mesh(cyl(0.022,0.022,len,8),c||0x8a5a2b,{size:.03,pos:[0,len/2-0.12,0]}));
  switch(id){
    case 'w1':hilt(0x8a5a2b,0x8a5a2b);blade(0xc8955a,null,0.48,0.045);break;
    case 'w2':{const b=mesh(sph(0.13,16,12),0xffffff,{size:.13,pos:[0.02,0.1,0.1]});g.add(b);[[0,0.13,0],[0.1,0.05,0.06],[-0.08,0.04,0.08]].forEach(p=>b.add(mesh(new THREE.CircleGeometry(0.04,5),0x2b2135,{out:false,pos:p})));tip=0.2;break;}
    case 'w3':hilt(0xffd447,0x8a5a2b);blade(0xdfe7ee,0x9fb0bf,0.56,0.045);break;
    case 'w4':shaft(0.9);g.add(mesh(new THREE.TorusGeometry(0.06,0.012,6,14,Math.PI*1.4),0xffd447,{size:.06,pos:[0,0.82,0]}));g.add(mesh(sph(0.06,12,10),0x7fd8ff,{size:.06,pos:[0,0.86,0],mat:{emissive:0x2f9fd8,emissiveIntensity:.6}}));tip=0.9;break;
    case 'w5':hilt(0x34495e,0x34495e);blade(0xff7a2f,0xffd447,0.62,0.055,0x8a2a00);break;
    case 'w6':shaft(1.1);g.add(mesh(cone(0.05,0.2,4),0xdfe7ee,{size:.06,pos:[0,1.06,0]}));tip=1.15;break;
    case 'w7':shaft(0.85);[-1,1].forEach(s=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(s*0.22,0.05,s*0.2,0.2);sh.quadraticCurveTo(s*0.1,0.14,0,0.18);const m=mesh(new THREE.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:false}),0xdfe7ee,{size:.2});m.position.set(0,0.6,-0.015);g.add(m);});tip=0.85;break;
    case 'w8':shaft(0.7);g.add(mesh(box(0.3,0.18,0.18),0x62748c,{size:.15,pos:[0,0.68,0]}));g.add(mesh(box(0.06,0.19,0.19),0xffd447,{size:.1,pos:[0.08,0.68,0]}));tip=0.78;break;
    case 'w9':hilt(0xffd447,0x2f7fe0);blade(0x9fe3ff,0xffffff,0.66,0.05,0x2f8fd8);break;
    case 'w10':hilt(0x34495e,0x7a4a25);blade(0xdfe7ee,0x9fb0bf,0.3,0.04);break;
    case 'w11':{const arc=mesh(new THREE.TorusGeometry(0.42,0.02,6,24,Math.PI),0xa0622d,{size:.05,rot:[0,0,-Math.PI/2],pos:[0,0,0]});arc.rotation.set(Math.PI/2,0,0);const holder=new THREE.Group();holder.rotation.z=-Math.PI/2;holder.add(arc);g.add(holder);
      const str=new THREE.Mesh(cyl(0.004,0.004,0.84,4),new THREE.MeshBasicMaterial({color:0xf3e6c8}));str.rotation.x=Math.PI/2;g.add(str);tip=0.4;break;}
    case 'w12':hilt(0x3f8fd0,0x2f5f9a);blade(0x9fe3ff,0xffffff,0.6,0.05,0x2f8fd8);break;
    case 'w13':shaft(1.2,0xb8c4d0);g.add(mesh(cone(0.06,0.32,8),0xdfe7ee,{size:.07,pos:[0,1.2,0]}));g.add(mesh(box(0.2,0.1,0.01),0xd9534f,{size:.1,pos:[0.1,1.0,0],out:false}));tip=1.35;break;
    case 'w14':hilt(0x6a4fd0,0x34495e);blade(0xffd447,0xfff7c0,0.62,0.05,0xb08a00);break;
    case 'w15':shaft(0.6);{const st=mesh(new THREE.ExtrudeGeometry(starShape(0.12,0.05,5),{depth:0.03,bevelEnabled:false}),0xffd447,{size:.12,pos:[0,0.62,-0.015],mat:{emissive:0xb08a00,emissiveIntensity:.5}});g.add(st);}tip=0.7;break;
    default:return null;}
  g.userData.tip=tip;return g;}
function shield(id){if(!id)return null;const ai=aiShield(id);if(ai)return ai;const g=new THREE.Group();
  const round=(r,c,rim)=>{g.add(mesh(cyl(r,r,0.04,24),c,{size:r,rot:[Math.PI/2,0,0]}));if(rim)g.add(mesh(new THREE.TorusGeometry(r,0.015,6,24),rim,{out:false}));};
  const kite=(w,h,c)=>{const s=new THREE.Shape();s.moveTo(-w,h*0.45);s.lineTo(w,h*0.45);s.lineTo(w,-h*0.05);s.quadraticCurveTo(w*0.9,-h*0.4,0,-h*0.55);s.quadraticCurveTo(-w*0.9,-h*0.4,-w,-h*0.05);s.closePath();
    g.add(mesh(new THREE.ExtrudeGeometry(s,{depth:0.04,bevelEnabled:true,bevelSize:0.01,bevelThickness:0.01,bevelSegments:1}),c,{size:w,pos:[0,0,-0.02]}));};
  const deco=(m,z)=>{m.position.z=z||0.035;g.add(m);};
  switch(id){
    case 's1':round(0.19,0xb07a43,0x8a5a2b);deco(mesh(sph(0.05,10,8),0xdfe7ee,{size:.05}));break;
    case 's2':kite(0.17,0.4,0xb8c4d0);deco(new THREE.Mesh(box(0.03,0.32,0.01),toon(0x8fa0b0)));break;
    case 's3':kite(0.17,0.4,0x2f7fe0);deco(new THREE.Mesh(new THREE.ShapeGeometry(starShape(0.1,0.04,5)),toon(0xffd447)),0.04);break;
    case 's4':{g.add(mesh(box(0.34,0.56,0.04),0x8fa6bf,{size:.3}));deco(new THREE.Mesh(box(0.28,0.03,0.01),toon(0xffd447)),0.03);break;}
    case 's5':kite(0.18,0.42,0x8e2b2b);deco(mesh(sph(0.06,12,8),0xffd447,{size:.06,scale:[1,0.7,0.3]}));break;
    case 's6':round(0.13,0xb8c4d0,0x8fa0b0);deco(mesh(sph(0.04,8,6),0xffd447,{size:.04}));break;
    case 's7':kite(0.17,0.42,0xcfeaf6);deco(new THREE.Mesh(box(0.2,0.3,0.01),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5})),0.04);break;
    default:return null;}
  return g;}
function headgear(id,J){const h=J.head;if(!id)return;if(aiHat(id,h))return;
  const add=(m)=>{h.add(m);return m;};
  switch(id){
    case 'h1':add(mesh(sph(0.168,18,10,0,TAU,0,Math.PI/2),0xff5a5f,{size:.17,pos:[0,0.03,0]}));add(mesh(cyl(0.12,0.12,0.02,16),0xc9383d,{size:.12,pos:[0,0.03,0.14],scale:[1,1,0.8]}));break;
    case 'h2':add(mesh(sph(0.175,18,12,0,TAU,0,Math.PI*0.55),0xb8c4d0,{size:.18,pos:[0,0.01,0]}));add(mesh(box(0.03,0.12,0.04),0xb8c4d0,{size:.04,pos:[0,0,0.16]}));break;
    case 'h3':add(mesh(cyl(0.3,0.3,0.03,24),0x5a3fc0,{size:.3,pos:[0,0.08,0]}));{const c=add(mesh(cone(0.17,0.5,16),0x6a4fd0,{size:.17,pos:[0,0.33,-0.02],rot:[-0.2,0,0]}));c.add(mesh(new THREE.ExtrudeGeometry(starShape(0.05,0.02,5),{depth:0.01,bevelEnabled:false}),0xffd447,{out:false,pos:[0,0,0.13],rot:[0.2,0,0]}));}break;
    case 'h4':for(let i=0;i<8;i++){const a=i/8*TAU;add(mesh(cone(0.03,0.09,4),0xffd447,{size:.04,pos:[Math.sin(a)*0.13,0.17,Math.cos(a)*0.13]}));}add(mesh(cyl(0.14,0.14,0.05,20,1,true),0xffd447,{size:.14,pos:[0,0.12,0]}));add(mesh(sph(0.025,8,6),0xff3b5c,{out:false,pos:[0,0.12,0.145]}));break;
    case 'h5':add(mesh(sph(0.175,18,12,0,TAU,0,Math.PI*0.55),0xc9944a,{size:.18}));[-1,1].forEach(s=>add(mesh(cone(0.04,0.2,8),0xf3e6c8,{size:.05,pos:[s*0.17,0.12,0],rot:[0,0,-s*0.9]})));break;
    case 'h6':add(mesh(cyl(0.17,0.17,0.3,20),0x8fa6bf,{size:.18,pos:[0,0.01,0]}));add(mesh(sph(0.17,18,10,0,TAU,0,Math.PI/2),0x8fa6bf,{size:.17,pos:[0,0.16,0]}));
      add(new THREE.Mesh(box(0.2,0.025,0.02),new THREE.MeshBasicMaterial({color:0x2b2135}))).position.set(0,0.02,0.172);add(mesh(cone(0.05,0.22,8),0xff5a5f,{size:.05,pos:[0,0.38,-0.05],rot:[-0.5,0,0]}));J.face.visible=false;break;
    case 'h7':add(mesh(sph(0.18,18,12,0,TAU,0,Math.PI*0.6),0x8e2b2b,{size:.18}));[-1,1].forEach(s=>add(mesh(cone(0.035,0.2,8),0xffd447,{size:.04,pos:[s*0.12,0.18,-0.04],rot:[-0.5,0,-s*0.5]})));add(mesh(sph(0.03,8,6),0x4fb3ff,{out:false,pos:[0,0.13,0.16]}));break;
    case 'h8':add(mesh(new THREE.TorusGeometry(0.155,0.025,8,24),0xd9534f,{size:.16,pos:[0,0.07,0],rot:[Math.PI/2,0,0]}));add(mesh(box(0.03,0.12,0.03),0xb8403a,{size:.04,pos:[0.06,0.02,-0.17],rot:[0.3,0,0.4]}));break;
    case 'h9':add(mesh(cyl(0.26,0.26,0.025,22),0x2f6a3c,{size:.26,pos:[0,0.08,0]}));add(mesh(cyl(0.13,0.15,0.13,18),0x3f7f4a,{size:.15,pos:[0,0.15,0]}));add(mesh(box(0.02,0.3,0.05),0xf6ecd0,{size:.05,pos:[0.12,0.25,-0.05],rot:[0,0,-0.5]}));break;
    case 'h10':add(mesh(sph(0.175,18,12),0x2f3545,{size:.18}));add(mesh(box(0.24,0.07,0.06),SKIN,{out:false,pos:[0,0.005,0.14]}));J.face.children.forEach(c=>{if(c.position.y<-0.02)c.visible=false;});break;
    case 'h11':for(let i=0;i<9;i++){const a=(i/8-0.5)*2.2;add(mesh(cone(0.025,0.14,4),0xffb02e,{size:.03,pos:[Math.sin(a)*0.17,0.12+Math.cos(a)*0.1,Math.cos(a)*0.04-0.02],rot:[0,0,-a]}));}add(mesh(new THREE.TorusGeometry(0.15,0.02,6,24),0xffd447,{size:.15,pos:[0,0.09,0],rot:[Math.PI/2,0,0]}));break;
  }}
function backgear(id,J){if(!id)return;const ch=J.chest;
  if(CAPE[id]){const [c,t]=CAPE[id];const cp=joint(ch,0,0.12,-0.16);J.cape=cp;const geo=new THREE.PlaneGeometry(0.44,0.95,4,8);geo.translate(0,-0.47,0);cp.add(mesh(geo,c,{size:.4,ow:0.01,mat:{side:THREE.DoubleSide}}));
    if(id==='k3'){const tr=new THREE.Mesh(box(0.44,0.03,0.01),toon(t));tr.position.y=-0.92;cp.add(tr);}return;}
  if(id==='k2'||id==='k4'){const c=id==='k2'?0xffffff:0x8e2b2b;J.wings=[-1,1].map(s=>{const w=joint(ch,s*0.08,0.06,-0.15);const sh=new THREE.Shape();sh.moveTo(0,0);
      if(id==='k2'){sh.quadraticCurveTo(s*0.35,0.45,s*0.62,0.3);sh.quadraticCurveTo(s*0.5,0.2,s*0.56,0.08);sh.quadraticCurveTo(s*0.4,0.02,s*0.44,-0.1);sh.quadraticCurveTo(s*0.25,-0.1,0,-0.12);}
      else{sh.lineTo(s*0.62,0.42);sh.lineTo(s*0.5,0.1);sh.lineTo(s*0.6,-0.02);sh.lineTo(s*0.38,-0.05);sh.lineTo(s*0.4,-0.2);sh.lineTo(0,-0.12);}
      w.add(mesh(new THREE.ShapeGeometry(sh),c,{size:.3,ow:0.008,mat:{side:THREE.DoubleSide}}));w.rotation.y=s*0.5;return w;});return;}
  if(id==='k5'){const q=joint(ch,0.05,0,-0.2);q.rotation.z=-0.5;q.add(mesh(cyl(0.06,0.07,0.42,10),0x8a5a2b,{size:.07}));[-0.02,0.02,0].forEach((x,i)=>q.add(mesh(cyl(0.006,0.006,0.2,4),0xc8955a,{out:false,pos:[x,0.28,(i-1)*0.02]})));return;}
  if(id==='k6'){ch.add(mesh(box(0.3,0.34,0.16),0xa0622d,{size:.25,pos:[0,-0.05,-0.24]}));ch.add(mesh(box(0.32,0.1,0.17),0x5f8f4a,{size:.15,pos:[0,0.14,-0.24]}));}}
function makeHero(gear){
  gear=gear||{};const B0=BODY[gear.b||'']||BODY[''],BOOTC=BOOT[gear.f||'']||BOOT[''];
  const root=new THREE.Group(),J={};root.userData.J=J;
  J.hips=joint(root,0,0.92,0);J.hips.add(mesh(cyl(0.14,0.16,0.14,14),0x8a7a64,{size:.17,scale:[1,1,0.8]}));
  J.spine=joint(J.hips,0,0.07,0);J.chest=joint(J.spine,0,0.2,0);
  const hem=B0.long?-0.72:-0.33,flare=B0.long?0.31:0.255;
  const prof=[[flare,hem],[flare-0.01,hem+0.05],[0.205,-0.2],[0.185,-0.1],[0.2,0.02],[0.215,0.12],[0.2,0.22],[0.15,0.3],[0.07,0.34],[0.001,0.345]].map(([r,y])=>new THREE.Vector2(r,y));
  const tg=new THREE.LatheGeometry(prof,24);tg.scale(1,1,0.78);J.spine.add(mesh(tg,B0.c,{size:.24,pos:[0,0.02,0],mat:B0.metal?{metal:1}:undefined}));
  J.spine.add(mesh(new THREE.TorusGeometry(flare,0.014,6,28),B0.trim||B0.d,{out:false,pos:[0,hem+0.02,0],rot:[Math.PI/2,0,0],scale:[1,0.78,1]}));
  if(B0.stripe)[-0.07,0.07].forEach(x=>J.spine.add(mesh(box(0.05,0.55,0.01),B0.stripe,{out:false,pos:[x,0,0.162]})));
  if(B0.vest)[-1,1].forEach(s=>J.spine.add(mesh(box(0.13,0.5,0.03),B0.vest,{size:.12,pos:[s*0.1,0,0.15],rot:[0,s*0.25,0]})));
  if(!B0.metal&&!B0.vest){const lace=new THREE.Mesh(new THREE.PlaneGeometry(0.05,0.18),toon(0xf3e6c8));lace.position.set(0,0.12,0.168);J.spine.add(lace);}
  if(B0.metal)J.spine.add(mesh(box(0.06,0.2,0.02),B0.trim||B0.d,{out:false,pos:[0,0.12,0.165]}));
  J.spine.add(mesh(cyl(0.205,0.205,0.06,16),0x6b4426,{size:.2,pos:[0,-0.21,0],scale:[1,1,0.82]}));J.spine.add(mesh(box(0.07,0.06,0.03),0xffd447,{size:.06,pos:[0,-0.21,0.17]}));
  J.neck=joint(J.chest,0,0.2,0);J.neck.add(mesh(cap(0.06,0.06),SKIN,{size:.08}));
  if(gear.k!=='k3'){J.neck.add(mesh(new THREE.TorusGeometry(0.1,0.045,8,20),0xe2453f,{size:.1,pos:[0,-0.03,0],rot:[Math.PI/2,0,0]}));J.scarfTail=joint(J.neck,0.05,-0.03,-0.08);J.scarfTail.add(mesh(box(0.07,0.22,0.02),0xe2453f,{size:.07,pos:[0,-0.1,0]}));}
  if(gear.n){J.neck.add(mesh(sph(0.035,10,8),CHARM[gear.n]||0xffd447,{size:.04,pos:[0,-0.16,0.17],mat:{emissive:CHARM[gear.n]||0xffd447,emissiveIntensity:.25}}));}
  J.head=joint(J.neck,0,0.17,0.01);J.head.add(mesh(sph(0.155,24,18),SKIN,{size:.16,scale:[0.95,1.05,1]}));
  [-1,1].forEach(s=>J.head.add(mesh(sph(0.045,10,8),SKIN,{size:.05,pos:[s*0.15,0,0]})));
  const face=new THREE.Group();face.position.set(0,0,0.135);J.head.add(face);J.face=face;J.eyes=[];
  const eyeW=toon(0xffffff),eyeI=new THREE.MeshBasicMaterial({color:0x4a2f18}),eyeH=new THREE.MeshBasicMaterial({color:0xffffff});
  [-0.055,0.055].forEach(x=>{const e=new THREE.Group();e.position.set(x,0.01,0.01);face.add(e);const w=new THREE.Mesh(sph(0.03,12,10),eyeW);w.scale.set(1,1.15,0.45);e.add(w);
    const i=new THREE.Mesh(sph(0.019,10,8),eyeI);i.position.z=0.012;i.scale.set(1,1.2,0.4);e.add(i);const h=new THREE.Mesh(sph(0.006,6,6),eyeH);h.position.set(-0.006,0.008,0.02);e.add(h);J.eyes.push(e);
    const b=new THREE.Mesh(box(0.05,0.011,0.01),new THREE.MeshBasicMaterial({color:0x4a2c16}));b.position.set(x,0.058,0.005);b.rotation.z=x<0?-0.12:0.12;face.add(b);});
  face.add(mesh(sph(0.016,8,6),0xe5a882,{out:false,pos:[0,-0.03,0.02]}));
  J.mouth=new THREE.Mesh(new THREE.TorusGeometry(0.028,0.006,6,12,Math.PI),new THREE.MeshBasicMaterial({color:0x8f4a3a}));J.mouth.position.set(0,-0.068,0);J.mouth.rotation.z=Math.PI;face.add(J.mouth);
  [-1,1].forEach(s=>face.add(mesh(new THREE.CircleGeometry(0.022,12),0xff9f9f,{out:false,mat:{transparent:true,opacity:.45},pos:[s*0.088,-0.04,-0.005]})));
  const hairG=new THREE.Group();J.head.add(hairG);
  hairG.add(mesh(new THREE.SphereGeometry(0.165,20,14,0,TAU,0,Math.PI*0.55),HAIR,{size:.17,pos:[0,0.02,-0.01]}));
  if(!HIDEHAIR[gear.h])[[0,0.17,-0.02,0,0],[0.08,0.15,0,0,-0.5],[-0.08,0.15,0,0,0.5],[0.04,0.15,0.08,0.5,-0.25],[-0.04,0.15,0.08,0.5,0.25],[0.1,0.1,-0.08,-0.5,-0.6],[-0.1,0.1,-0.08,-0.5,0.6],[0,0.12,-0.12,-0.7,0],[0.13,0.05,0.05,0.2,-1.1],[-0.13,0.05,0.05,0.2,1.1]]
    .forEach(([x,y,z,rx,rz])=>hairG.add(mesh(cone(0.05,0.14,7),HAIR,{size:.06,pos:[x,y,z],rot:[rx,0,rz]})));
  [-1,1].forEach(s=>hairG.add(mesh(cone(0.03,0.08,6),HAIR,{size:.04,pos:[s*0.1,0.07,0.12],rot:[1.9,0,s*0.5]})));
  if(gear.h==='h6'||gear.h==='h10')hairG.visible=false;
  headgear(gear.h,J);
  const sleeve=B0.metal?B0.c:0xf3e6c8;
  const arm=s=>{const sh=joint(J.chest,s*0.24,0.08,0);sh.add(mesh(sph(0.065,12,10),sleeve,{size:.07}));if(B0.pad)sh.add(mesh(sph(0.1,14,10,0,TAU,0,Math.PI/2),B0.pad,{size:.1,pos:[0,0.02,0],scale:[1.1,0.8,1.1]}));
    if(B0.spikes)sh.add(mesh(cone(0.03,0.1,6),0xffd447,{size:.04,pos:[s*0.03,0.1,0],rot:[0,0,-s*0.4]}));
    sh.add(mesh(cap(0.06,0.17),sleeve,{size:.07,pos:[0,-0.13,0]}));
    const el=joint(sh,0,-0.27,0);el.add(mesh(cap(0.045,0.16),B0.metal?B0.d:SKIN,{size:.05,pos:[0,-0.11,0]}));el.add(mesh(cyl(0.052,0.05,0.08,10),B0.metal?B0.c:0x7a4a25,{size:.05,pos:[0,-0.15,0]}));
    const ha=joint(el,0,-0.24,0);ha.add(mesh(sph(0.055,12,10),SKIN,{size:.06,scale:[0.9,1,1]}));return [sh,el,ha];};
  [J.shL,J.elL,J.haL]=arm(-1);[J.shR,J.elR,J.haR]=arm(1);
  const leg=s=>{const hp=joint(J.hips,s*0.095,-0.05,0);hp.add(mesh(cap(0.07,0.26),B0.long?B0.c:0x8a7a64,{size:.08,pos:[0,-0.19,0]}));
    const kn=joint(hp,0,-0.4,0);kn.add(mesh(cap(0.062,0.2),0x8a7a64,{size:.07,pos:[0,-0.13,0]}));
    const low=gear.f==='f6'||gear.f==='f7';kn.add(mesh(cyl(0.075,0.07,low?0.1:0.22,12),BOOTC,{size:.08,pos:[0,low?-0.3:-0.24,0]}));if(!low)kn.add(mesh(cyl(0.08,0.08,0.04,12),gear.f==='f4'||gear.f==='f2'?0xdfe7ee:0xf3e6c8,{size:.08,pos:[0,-0.12,0]}));
    if(gear.f==='f3')kn.add(mesh(new THREE.ShapeGeometry((()=>{const w=new THREE.Shape();w.moveTo(0,0);w.quadraticCurveTo(s*0.15,0.1,s*0.2,0.02);w.lineTo(0,-0.05);return w;})()),0xffffff,{size:.1,ow:0.005,pos:[s*0.07,-0.2,-0.02],mat:{side:THREE.DoubleSide}}));
    const an=joint(kn,0,-0.36,0);an.add(mesh(box(0.13,0.07,0.22),BOOTC,{size:.1,pos:[0,-0.01,0.045]}));if(gear.f==='f6')an.add(mesh(box(0.135,0.025,0.225),0xffffff,{out:false,pos:[0,-0.04,0.045]}));return [hp,kn,an];};
  [J.hpL,J.knL,J.anL]=leg(-1);[J.hpR,J.knR,J.anR]=leg(1);
  const w=weapon(gear.w);if(w){w.position.set(0,-0.02,0);J.haR.add(w);J.weapon=w;}
  const sd=shield(gear.s);if(sd){const hold=new THREE.Group();hold.position.set(-0.06,-0.14,0.05);hold.rotation.set(0,-Math.PI/2,0);J.elL.add(hold);hold.add(sd);}
  backgear(gear.k,J);
  return root;}

/* ---------- mounts: an animal with four (or two) jointed legs, the hero sits on its back ---------- */
const MOUNT={m1:{c:0xb07a43,d:0x7a4a25,mane:0x5d3a1e,s:0.8},m2:{c:0x8a5a2b,d:0x5d3a1e,mane:0x2b2135,s:1},m3:{c:0xd9b37a,d:0xb08a50,mane:0xb08a50,s:1.05,hump:1,longneck:1},m4:{c:0x9aa7b4,d:0x6f7d8c,mane:0x6f7d8c,s:0.85,wolf:1},
  m5:{c:0x3a3a48,d:0x22222c,mane:0xffffff,s:1,bird:1},m6:{c:0x5fae4f,d:0x3f8a3a,mane:0x3f8a3a,s:1,dino:1},m7:{c:0x8a9a6a,d:0x5f6f45,mane:0xc9a86a,s:1.15,trike:1},m8:{c:0x2f3545,d:0x1f2430,mane:0x2b2135,s:1.1,armor:1}};
function makeMount(id){const ai=aiMount(id);if(ai)return ai;const M=MOUNT[id];if(!M)return null;const root=new THREE.Group(),J={legs:[]};root.userData.J=J;const s=M.s*1.3;
  const biped=M.bird||M.dino;const bodyY=biped?0.95*s:0.78*s;J.body=joint(root,0,bodyY,0);
  J.body.add(mesh(cap(0.22*s,0.55*s,14),M.c,{size:.25*s,rot:[Math.PI/2,0,0],scale:biped?[1,0.9,0.8]:[1,1,1]}));
  if(M.hump){J.body.add(mesh(sph(0.16*s),M.c,{size:.16*s,pos:[0,0.2*s,-0.15*s]}));J.body.add(mesh(sph(0.15*s),M.c,{size:.15*s,pos:[0,0.18*s,0.15*s]}));}
  if(M.armor)J.body.add(mesh(cap(0.235*s,0.4*s,14),0x8fa6bf,{size:.25*s,rot:[Math.PI/2,0,0],scale:[1.02,0.6,1],pos:[0,0.06*s,0]}));
  J.body.add(mesh(box(0.34*s,0.06*s,0.36*s),0x8e2b2b,{size:.2*s,pos:[0,0.22*s,0.02*s]}));J.saddleY=bodyY+0.25*s;
  const neckLen=(M.longneck||M.bird?0.55:0.4)*s;J.neck=joint(J.body,0,0.12*s,0.42*s);J.neck.rotation.x=M.bird||M.longneck?-0.25:-0.6;
  J.neck.add(mesh(cap(M.bird?0.06*s:0.11*s,neckLen,10),M.bird?0xf3c9a0:M.c,{size:.12*s,pos:[0,neckLen/2,0]}));
  J.head=joint(J.neck,0,neckLen+0.05*s,0);
  if(M.bird){J.head.add(mesh(sph(0.1*s),0xf3c9a0,{size:.1*s}));J.head.add(mesh(cone(0.04*s,0.14*s,8),0xffb347,{size:.05*s,pos:[0,-0.02*s,0.12*s],rot:[Math.PI/2,0,0]}));}
  else if(M.dino){J.head.add(mesh(box(0.2*s,0.18*s,0.36*s),M.c,{size:.18*s,pos:[0,0,0.08*s]}));J.head.add(mesh(box(0.18*s,0.05*s,0.3*s),0xffffff,{out:false,pos:[0,-0.08*s,0.1*s]}));}
  else{J.head.add(mesh(cap(0.1*s,0.22*s,10),M.c,{size:.12*s,pos:[0,0,0.1*s],rot:[Math.PI/2-0.3,0,0]}));
    if(M.wolf)[-1,1].forEach(q=>J.head.add(mesh(cone(0.05*s,0.12*s,6),M.d,{size:.05*s,pos:[q*0.07*s,0.12*s,-0.02*s]})));
    else [-1,1].forEach(q=>J.head.add(mesh(cone(0.035*s,0.1*s,6),M.c,{size:.04*s,pos:[q*0.06*s,0.12*s,-0.03*s]})));}
  if(M.trike){J.head.add(mesh(cyl(0.26*s,0.22*s,0.04*s,18),M.mane,{size:.26*s,pos:[0,0.12*s,-0.08*s],rot:[0.6,0,0]}));[-1,1].forEach(q=>J.head.add(mesh(cone(0.03*s,0.26*s,8),0xf3e6c8,{size:.04*s,pos:[q*0.08*s,0.12*s,0.15*s],rot:[1.2,0,0]})));J.head.add(mesh(cone(0.025*s,0.12*s,8),0xf3e6c8,{size:.03*s,pos:[0,0.02*s,0.28*s],rot:[1.3,0,0]}));}
  eyesOn(J.head,0.05*s,0.12*s,0.08*s,0.032*s);
  if(!M.dino&&!M.trike&&!M.bird)J.neck.add(mesh(box(0.04*s,neckLen*0.9,0.08*s),M.mane,{size:.06*s,pos:[0,neckLen/2,-0.1*s]}));
  J.tail=joint(J.body,0,0.05*s,-0.5*s);J.tail.add(mesh(M.dino||M.trike?cone(0.1*s,0.5*s,8):cap(0.05*s,0.3*s,8),M.dino||M.trike?M.c:M.mane,{size:.08*s,pos:[0,-0.15*s,-0.1*s],rot:[M.dino||M.trike?-1.9:-0.6,0,0]}));
  const legAt=(x,z,len,th)=>{const hp=joint(J.body,x,-0.12*s,z);hp.add(mesh(cap(th,len*0.45,8),M.c,{size:th,pos:[0,-len*0.25,0]}));const kn=joint(hp,0,-len*0.5,0);kn.add(mesh(cap(th*0.8,len*0.4,8),biped?0xffb347:M.d,{size:th,pos:[0,-len*0.22,0]}));
    kn.add(mesh(box(th*2.2,th*0.9,th*2.6),M.d,{size:th,pos:[0,-len*0.47,0.02]}));J.legs.push([hp,kn]);};
  if(biped){legAt(-0.12*s,0,0.95*s,0.06*s);legAt(0.12*s,0,0.95*s,0.06*s);if(M.bird)[-1,1].forEach(q=>J.body.add(mesh(sph(0.16*s),M.d,{size:.16*s,pos:[q*0.18*s,0.06*s,-0.05*s],scale:[0.4,0.8,1.3]})));}
  else{const L=bodyY+0.04*s;[[-0.14,0.32],[0.14,0.32],[-0.14,-0.32],[0.14,-0.32]].forEach(([x,z])=>legAt(x*s,z*s,L,0.065*s));}
  root.userData.update=(t,mv)=>{const ph=t*(mv?9:2.2),a=mv?0.55:0.04;J.legs.forEach(([hp,kn],i)=>{const o=(biped?i:[0,2,3,1][i])*Math.PI/(biped?1:2);hp.rotation.x=Math.sin(ph+o)*a;kn.rotation.x=Math.max(0,-Math.sin(ph+o))*a*1.2;});
    J.body.position.y=bodyY+(mv?Math.abs(Math.sin(ph))*0.04:Math.sin(t*2)*0.01);J.neck.rotation.x+=((M.bird||M.longneck?-0.25:-0.6)+Math.sin(t*1.7)*0.05-J.neck.rotation.x)*0.2;J.tail.rotation.y=Math.sin(t*3)*0.25;};
  return root;}

/* ---------- monsters: one builder per body type, each kind picks a type, its own colours and a few extras ---------- */
function bodyBlob(c,d,o){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const geo=sph(0.42,28,20);geo.translate(0,0.36,0);const base=geo.attributes.position.array.slice();
  b.add(mesh(geo,c,{size:.4,mat:o.glass?{transparent:true,opacity:.85}:undefined}));const eyes=eyesOn(b,0.44,0.33,0.13,0.085,o.angry);
  if(o.ant)[-1,1].forEach(s=>{const a=joint(b,s*0.12,0.72,0);a.rotation.z=s*0.35;a.add(mesh(cyl(0.012,0.016,0.22,6),d,{size:.03,pos:[0,0.1,0]}));a.add(mesh(sph(0.045),o.tipc||d,{size:.05,pos:[0,0.22,0]}));});
  if(o.spikes)for(let i=0;i<10;i++){const a=i/10*TAU;b.add(mesh(cone(0.05,0.16,6),d,{size:.05,pos:[Math.cos(a)*0.4,0.38+Math.sin(i)*0.15,Math.sin(a)*0.4],rot:[Math.sin(a)*1.4,0,-Math.cos(a)*1.4]}));}
  if(o.tent)for(let i=0;i<5;i++){const a=(i/4-0.5)*2.4;const t=joint(b,Math.sin(a)*0.3,0.1,Math.cos(a)*0.2);t.add(mesh(cap(0.045,0.22,6),c,{size:.05,pos:[0,-0.12,0]}));}
  if(o.fluff)for(let i=0;i<14;i++){const a=i/14*TAU,y=R(0.15,0.65);b.add(mesh(sph(0.09,8,6),c,{size:.09,pos:[Math.cos(a)*0.38,y,Math.sin(a)*0.38]}));}
  if(o.ghost){b.add(mesh(cone(0.36,0.5,16),c,{size:.36,pos:[0,0.05,0],rot:[Math.PI,0,0],mat:{transparent:true,opacity:.85}}));}
  if(o.pleats)b.add(mesh(cone(0.09,0.16,8),c,{size:.09,pos:[0,0.82,0]}));
  if(o.cheeks)[-1,1].forEach(s=>b.add(mesh(new THREE.CircleGeometry(0.045,10),0xff9fb0,{out:false,pos:[s*0.24,0.33,0.35],rot:[0,s*0.5,0]})));
  return {g,body:b,eyes,update(t,st){const p=geo.attributes.position;if(st.frame%2===0){for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2],w=Math.sin(t*3+y*6+x*4)*0.02*(y/0.8);p.setXYZ(i,x*(1+w),y,z*(1+w));}p.needsUpdate=true;geo.computeVertexNormals();}
    const sq=st.squash||0;b.scale.set(1+sq*0.25+Math.sin(t*2.2)*0.03,1-sq*0.3+Math.sin(t*2.2+1)*0.035,1+sq*0.25);}};}
function bodyFlyer(c,d,o){const g=new THREE.Group(),b=new THREE.Group();b.position.y=1.05;g.add(b);
  b.add(mesh(sph(0.26,20,16),c,{size:.26,scale:o.long?[0.8,0.9,1.3]:[1,1,1]}));b.add(mesh(sph(0.17,16,12),o.belly||d,{size:.17,pos:[0,-0.04,0.12],scale:[1,1,0.5]}));
  if(o.ears)[-1,1].forEach(s=>b.add(mesh(cone(0.07,0.18,6),c,{size:.07,pos:[s*0.13,0.26,0],rot:[0,0,-s*0.3]})));
  if(o.stripes)[0.05,-0.08].forEach(z=>b.add(mesh(new THREE.TorusGeometry(0.25,0.03,6,20),0x2b2135,{out:false,pos:[0,0,z*2],scale:[1,1,1]})));
  if(o.beak)b.add(mesh(cone(0.04,0.1,6),0xffb347,{size:.04,pos:[0,-0.02,0.27],rot:[Math.PI/2,0,0]}));
  const eyes=eyesOn(b,0.06,0.2,0.09,o.big?0.09:0.07);
  const wc=o.wing||d,wings=[-1,1].map(s=>{const w=joint(b,s*0.22,0.04,-0.02);const sh=new THREE.Shape();sh.moveTo(0,0);
    if(o.bug){sh.ellipse(s*0.25,0.15,0.25,0.15,0,TAU);}else{sh.quadraticCurveTo(s*0.3,0.3,s*0.62,0.12);sh.lineTo(s*0.5,-0.02);sh.quadraticCurveTo(s*0.42,-0.12,s*0.34,-0.04);sh.quadraticCurveTo(s*0.25,-0.14,s*0.16,-0.04);sh.quadraticCurveTo(s*0.08,-0.12,0,-0.06);}
    w.add(mesh(new THREE.ShapeGeometry(sh),wc,{size:.3,ow:0.008,mat:{side:THREE.DoubleSide,transparent:!!o.bug,opacity:o.bug?0.7:1}}));return w;});
  return {g,body:b,eyes,fly:1,update(t){b.position.y=1.05+Math.sin(t*3)*0.08;wings.forEach((w,i)=>w.rotation.y=(i?-1:1)*Math.sin(t*(o.bug?30:14))*0.9);b.rotation.z=Math.sin(t*1.5)*0.08;}};}
function bodyCritter(c,d,o){/* a round body on short legs: crab, snail, mole, hedgehog, pumpkin, caterpillar */
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);const legs=[];
  if(o.segments){for(let i=0;i<5;i++){b.add(mesh(sph(0.17-i*0.012),i%2?c:d,{size:.17,pos:[0,0.17,0.3-i*0.2]}));}const h=joint(b,0,0.36,0.42);h.add(mesh(sph(0.2),c,{size:.2}));const eyes=eyesOn(h,0.05,0.17,0.08,0.06);
    return {g,body:b,eyes,update(t){b.children.forEach((m,i)=>{if(m.isMesh)m.position.y=0.17+Math.max(0,Math.sin(t*4-i))*0.06;});}};}
  const geo=sph(0.34,24,18);b.add(mesh(geo,c,{size:.34,pos:[0,0.38,0],scale:o.flat?[1.2,0.8,1.1]:[1,0.95,1]}));
  if(o.shell){const s=mesh(new THREE.TorusGeometry(0.22,0.12,10,20),d,{size:.25,pos:[0,0.6,-0.12],rot:[0,Math.PI/2,0]});b.add(s);}
  if(o.ribs)for(let i=0;i<6;i++){const a=i/6*Math.PI;b.add(mesh(new THREE.TorusGeometry(0.34,0.02,6,20,Math.PI),d,{out:false,pos:[0,0.38,0],rot:[0,a,Math.PI/2],scale:[1,0.95,1]}));}
  if(o.stem)b.add(mesh(cyl(0.04,0.06,0.14,8),0x5f8f4a,{size:.06,pos:[0,0.76,0]}));
  if(o.quills)for(let i=0;i<16;i++){const a=R(-1.3,1.3),e=R(0.2,1.2);b.add(mesh(cone(0.03,0.18,5),d,{size:.03,pos:[Math.sin(a)*0.3*Math.cos(e-0.6),0.38+Math.sin(e)*0.28,-Math.abs(Math.cos(a))*0.25-0.05],rot:[-1.2+e*0.4,0,-a*0.6]}));}
  if(o.claws)[-1,1].forEach(s=>{const c2=joint(b,s*0.38,0.4,0.15);c2.add(mesh(sph(0.11),d,{size:.11,scale:[1,0.7,1]}));c2.add(mesh(cone(0.05,0.12,6),d,{size:.05,pos:[0,0.08,0.06],rot:[0.6,0,0]}));legs.push(c2);});
  if(o.nose)b.add(mesh(sph(0.06),0xff9fb0,{size:.06,pos:[0,0.34,0.34]}));
  if(o.horns)[-1,1].forEach(s=>b.add(mesh(cone(0.05,0.16,8),o.horns,{size:.05,pos:[s*0.15,0.72,0.05],rot:[0,0,-s*0.4]})));
  if(o.bones){b.add(mesh(box(0.06,0.3,0.03),0xffffff,{out:false,pos:[0,0.35,0.33]}));[0.28,0.38,0.48].forEach(y=>b.add(mesh(box(0.22,0.025,0.02),0xffffff,{out:false,pos:[0,y,0.32]})));}
  const eyes=eyesOn(b,o.eyeY||0.48,0.3,0.11,0.07,o.angry);
  for(let i=0;i<(o.legs||2);i++){const s=i%2?1:-1,z=o.legs>2?(i<2?0.12:-0.12):0.05;const l=joint(b,s*0.17,0.1,z);l.add(mesh(cap(0.05,0.08,6),d,{size:.05,pos:[0,0,0]}));legs.push(l);}
  return {g,body:b,eyes,update(t,st){b.position.y=Math.abs(Math.sin(t*3))*0.03;legs.forEach((l,i)=>l.rotation.x=Math.sin(t*6+i*2)*0.25);}};}
function bodyStack(c,d,o){const g=new THREE.Group(),parts=[];let y=0;const sizes=o.sizes||[0.36,0.28,0.22],cols=o.cols||[c,d,c];
  sizes.forEach((r,i)=>{const j=joint(i?parts[i-1]:g,0,i?y:0,0);const geo=o.round?sph(r,18,14):new THREE.DodecahedronGeometry(r,1);if(!o.round)geo.scale(1,0.78,1);
    j.add(mesh(geo,cols[i%cols.length],{size:r,pos:[0,r*(o.round?0.95:0.78),0],mat:o.round?undefined:{flatShading:true}}));parts.push(j);y=r*(o.round?1.8:1.5);});
  const top=parts[parts.length-1],tr=sizes[sizes.length-1];const eyes=eyesOn(top,tr*0.95,tr*0.82,tr*0.36,tr*0.28,o.angry);
  if(o.hat)top.add(mesh(cyl(0.1,0.12,0.16,12),0x2b2135,{size:.12,pos:[0,tr*1.9,0]}));if(o.carrot)top.add(mesh(cone(0.035,0.14,8),0xff8a3c,{size:.04,pos:[0,tr*0.85,tr*0.95],rot:[Math.PI/2,0,0]}));
  if(o.sprout)top.add(mesh(cone(0.04,0.1,5),0x7ad37a,{size:.05,pos:[0.05,tr*1.75,0],rot:[0,0,-0.3]}));
  return {g,body:g,eyes,update(t){parts.forEach((p,i)=>{p.rotation.z=Math.sin(t*1.6+i*0.7)*0.05*(i+1);p.rotation.y=Math.sin(t*0.8+i)*0.1;});}};}
function bodyFlame(c,d,o){const g=new THREE.Group(),b=new THREE.Group();g.add(b);let y0=0;
  if(o.candle){b.add(mesh(cyl(0.2,0.22,0.5,16),o.candle,{size:.2,pos:[0,0.25,0]}));y0=0.5;}
  const prof=[];for(let i=0;i<=12;i++){const t=i/12,r=Math.sin(Math.PI*Math.pow(t,0.7))*0.34*(1-t*0.35)*(o.candle?0.7:1);prof.push(new THREE.Vector2(Math.max(0.001,r),t*(o.candle?0.7:0.95)));}
  const geo=new THREE.LatheGeometry(prof,22),base=geo.attributes.position.array.slice();const f=mesh(geo,c,{size:.34,pos:[0,y0,0],mat:{emissive:d,emissiveIntensity:.6}});b.add(f);
  const eyes=eyesOn(b,y0+(o.candle?0.24:0.34),o.candle?0.2:0.27,o.candle?0.07:0.1,o.candle?0.05:0.07);
  const light=new THREE.PointLight(0xff9a40,0.8,1.8,2);light.position.y=y0+0.4;b.add(light);
  return {g,body:b,eyes,update(t,st){if(st.frame%2===0){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2],k=y*y*0.25;p.setXYZ(i,x+Math.sin(t*9+y*8)*k*0.4,y,z+Math.cos(t*8+y*7)*k*0.4);}p.needsUpdate=true;}light.intensity=0.75+Math.sin(t*17)*0.15;}};}
function bodyPlant(c,d,o){const g=new THREE.Group(),b=new THREE.Group();g.add(b);
  if(o.cap){b.add(mesh(cyl(0.2,0.24,0.42,16),0xfff3d6,{size:.24,pos:[0,0.21,0]}));b.add(mesh(sph(0.4,20,12,0,TAU,0,Math.PI/2),c,{size:.4,pos:[0,0.4,0],scale:[1,0.7,1]}));for(let i=0;i<5;i++){const a=i/5*TAU+0.4;b.add(mesh(sph(0.06,8,6),0xffffff,{out:false,pos:[Math.cos(a)*0.26,0.6,Math.sin(a)*0.26],scale:[1,0.5,1]}));}const eyes=eyesOn(b,0.25,0.22,0.08,0.06);return {g,body:b,eyes,update(t){b.rotation.z=Math.sin(t*2)*0.05;}};}
  b.add(mesh(sph(0.3,16,12),d,{size:.3,pos:[0,0.3,0]}));for(let i=0;i<7;i++){const a=i/7*TAU;b.add(mesh(new THREE.IcosahedronGeometry(0.2,0),c,{size:.2,pos:[Math.cos(a)*0.25,0.45+Math.sin(i*2)*0.1,Math.sin(a)*0.22],mat:{flatShading:true}}));}
  b.add(mesh(new THREE.IcosahedronGeometry(0.26,0),c,{size:.26,pos:[0,0.7,0],mat:{flatShading:true}}));const eyes=eyesOn(b,0.38,0.3,0.1,0.07);
  return {g,body:b,eyes,update(t){b.rotation.z=Math.sin(t*1.6)*0.05;b.children.forEach((m,i)=>{if(i>0&&m.isMesh)m.rotation.y=Math.sin(t+i)*0.2;});}};}
/* an everyday object with a face: shape decides the body */
function bodyObject(c,d,o){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const S=o.size||1;let ey=0.45*S,ez=0.3*S,es=0.12*S,er=0.07*S;
  const sh=o.shape||'box';
  if(sh==='box'){b.add(mesh(new THREE.BoxGeometry(0.6*S,0.6*S,0.42*S,2,2,2),c,{size:.4*S,pos:[0,0.36*S,0]}));ez=0.22*S;}
  if(sh==='cyl'){b.add(mesh(cyl(0.3*S,0.32*S,0.66*S,20),c,{size:.32*S,pos:[0,0.36*S,0]}));if(o.band)b.add(mesh(cyl(0.325*S,0.325*S,0.08*S,20),d,{out:false,pos:[0,0.18*S,0]}));ez=0.29*S;}
  if(sh==='ball'){b.add(mesh(sph(0.36*S,22,16),c,{size:.36*S,pos:[0,0.38*S,0]}));ez=0.31*S;}
  if(sh==='cone'){b.add(mesh(cone(0.36*S,0.8*S,20),c,{size:.36*S,pos:[0,0.42*S,0]}));ey=0.34*S;ez=0.17*S;}
  if(sh==='tall'){b.add(mesh(new THREE.BoxGeometry(0.34*S,0.9*S,0.3*S),c,{size:.3*S,pos:[0,0.5*S,0]}));ey=0.66*S;ez=0.16*S;es=0.08*S;er=0.05*S;}
  if(sh==='flat'){b.add(mesh(new THREE.BoxGeometry(0.7*S,0.5*S,0.14*S),c,{size:.3*S,pos:[0,0.36*S,0]}));ez=0.08*S;}
  if(sh==='star'){const m=mesh(new THREE.ExtrudeGeometry(starShape(0.42*S,0.18*S,5),{depth:0.16*S,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:1}),c,{size:.4*S,pos:[0,0.42*S,-0.08*S]});b.add(m);ey=0.44*S;ez=0.13*S;es=0.09*S;}
  if(sh==='ring'){b.add(mesh(new THREE.TorusGeometry(0.26*S,0.1*S,12,24),c,{size:.3*S,pos:[0,0.42*S,0]}));ey=0.62*S;ez=0.1*S;es=0.07*S;}
  if(sh==='bowl'){b.add(mesh(sph(0.38*S,22,12,0,TAU,Math.PI/2,Math.PI/2),c,{size:.38*S,pos:[0,0.4*S,0]}));b.add(mesh(cyl(0.38*S,0.38*S,0.04*S,22),o.top||0xf6dfa0,{size:.38*S,pos:[0,0.4*S,0]}));ey=0.26*S;ez=0.33*S;}
  if(o.lid)b.add(mesh(cyl(0.22*S,0.3*S,0.1*S,18),d,{size:.3*S,pos:[0,0.74*S,0]}));
  if(o.knob)b.add(mesh(sph(0.06*S),d,{size:.06*S,pos:[0,0.82*S,0]}));
  if(o.handle)b.add(mesh(new THREE.TorusGeometry(0.13*S,0.035*S,8,14,Math.PI*1.2),d,{size:.1*S,pos:[0.33*S,0.4*S,0],rot:[0,0,-Math.PI*0.6]}));
  if(o.top)if(sh!=='bowl')b.add(mesh(cyl(0.31*S,0.31*S,0.06*S,20),o.top,{size:.3*S,pos:[0,0.72*S,0]}));
  if(o.spout)b.add(mesh(cyl(0.04*S,0.07*S,0.3*S,10),c,{size:.07*S,pos:[-0.36*S,0.42*S,0],rot:[0,0,0.9]}));
  if(o.wheels)[-1,1].forEach(s=>[0.25,-0.25].forEach(z=>b.add(mesh(cyl(0.1*S,0.1*S,0.06*S,14),0x3a3a48,{size:.1*S,pos:[s*0.32*S,0.08*S,z*S],rot:[0,0,Math.PI/2]}))));
  if(o.feet)[-1,1].forEach(s=>b.add(mesh(sph(0.08*S,10,8),d,{size:.08*S,pos:[s*0.16*S,0.04*S,0.04*S],scale:[1,0.6,1.3]})));
  if(o.arms)[-1,1].forEach(s=>{const a=joint(b,s*0.34*S,0.4*S,0);a.add(mesh(cap(0.035*S,0.16*S,6),d,{size:.04*S,pos:[s*0.06*S,-0.06*S,0],rot:[0,0,s*0.9]}));});
  if(o.horns)[-1,1].forEach(s=>b.add(mesh(cone(0.05*S,0.18*S,8),o.horns,{size:.05*S,pos:[s*0.18*S,0.8*S,0],rot:[0,0,-s*0.3]})));
  if(o.crown){for(let i=0;i<5;i++){const a=(i-2)*0.35;b.add(mesh(cone(0.04*S,0.12*S,4),0xffd447,{size:.04*S,pos:[Math.sin(a)*0.18*S,0.86*S,Math.cos(a)*0.06*S]}));}}
  if(o.glow)b.add(new THREE.PointLight(o.glow,1.4,2.5,1.5));
  if(o.text){const cv=document.createElement('canvas');cv.width=128;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#fff';x.font='bold 40px sans-serif';x.textAlign='center';x.fillText(o.text,64,46);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(0.4*S,0.2*S),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));p.position.set(0,0.2*S,ez+0.01);b.add(p);}
  const eyes=eyesOn(b,ey,ez,es,er,o.angry);
  if(!o.angry){const m=new THREE.Mesh(new THREE.TorusGeometry(0.04*S,0.008*S,6,12,Math.PI),new THREE.MeshBasicMaterial({color:0x2b2135}));m.position.set(0,ey-0.1*S,ez+0.005);m.rotation.z=Math.PI;b.add(m);}
  return {g,body:b,eyes,update(t){b.position.y=Math.abs(Math.sin(t*2.4))*0.03*S;b.rotation.z=Math.sin(t*1.8)*0.04;}};}
/* a big two-legged body with joints, for most bosses */
function bodyGiant(c,d,o){const g=new THREE.Group(),J={};const S=o.size||1,skin=o.skin||c;
  J.hips=joint(g,0,1.15*S,0);J.hips.add(mesh(cyl(0.32*S,0.36*S,0.3*S,16),o.pants||d,{size:.35*S}));
  J.spine=joint(J.hips,0,0.1*S,0);const torso=o.robe?cone(0.5*S,1.3*S,20):sph(0.5*S,20,16);
  J.spine.add(mesh(torso,c,{size:.5*S,pos:[0,o.robe?-0.05*S:0.32*S,0],scale:o.robe?[1,1,0.8]:o.boxy?[1.05,1,0.8]:[1,0.95,0.85]}));
  if(o.boxy)J.spine.add(mesh(box(0.8*S,0.7*S,0.55*S),c,{size:.5*S,pos:[0,0.32*S,0]}));
  if(o.plate)J.spine.add(mesh(sph(0.36*S,16,12),o.plate,{size:.36*S,pos:[0,0.28*S,0.24*S],scale:[1,1,0.45]}));
  J.chest=joint(J.spine,0,0.6*S,0);J.head=joint(J.chest,0,0.25*S,0.06*S);
  const hs=o.headSize||0.3;
  if(o.boxhead)J.head.add(mesh(box(0.52*S,0.52*S,0.44*S),o.headc||c,{size:.4*S}));else J.head.add(mesh(sph(hs*S,20,16),o.headc||skin,{size:hs*S,scale:[1.05,0.95,1]}));
  if(o.helm)J.head.add(mesh(sph(hs*1.08*S,20,12,0,TAU,0,Math.PI*0.6),o.helm,{size:hs*S}));
  if(o.hat)J.head.add(mesh(cone(0.26*S,0.7*S,16),o.hat,{size:.26*S,pos:[0,0.5*S,-0.04*S],rot:[-0.2,0,0]}));
  if(o.hornsC)[-1,1].forEach(s=>J.head.add(mesh(cone(0.06*S,0.22*S,8),o.hornsC,{size:.07*S,pos:[s*0.18*S,0.25*S,0],rot:[0,0,-s*0.4]})));
  if(o.tusks)[-1,1].forEach(s=>J.head.add(mesh(cone(0.035*S,0.09*S,6),0xffffff,{size:.04*S,pos:[s*0.1*S,-0.13*S,0.25*S],rot:[-0.3,0,0]})));
  if(o.crown){for(let i=0;i<5;i++){const a=(i-2)*0.4;J.head.add(mesh(cone(0.04*S,0.14*S,4),0xffd447,{size:.04*S,pos:[Math.sin(a)*0.2*S,0.33*S,Math.cos(a)*0.08*S]}));}}
  if(o.antenna)J.head.add(mesh(cyl(0.015*S,0.015*S,0.25*S,6),0x9aa7b4,{size:.02*S,pos:[0,0.38*S,0]}));
  if(o.beard)J.head.add(mesh(cone(0.18*S,0.4*S,10),o.beard,{size:.18*S,pos:[0,-0.32*S,0.12*S],rot:[Math.PI,0,0]}));
  const eyes=eyesOn(J.head,o.boxhead?0.04*S:0.06*S,(o.boxhead?0.23:hs*0.82)*S,0.11*S,0.07*S,true);
  if(o.visor){eyes.forEach(e=>e.visible=false);J.head.add(new THREE.Mesh(box(0.3*S,0.05*S,0.02*S),new THREE.MeshBasicMaterial({color:0xff5a5a}))).position.set(0,0.04*S,hs*S);}
  const arm=s=>{const sh=joint(J.chest,s*0.48*S,0,0);sh.add(mesh(cap(0.12*S,0.3*S),o.sleeve||c,{size:.13*S,pos:[0,-0.22*S,0]}));const el=joint(sh,0,-0.46*S,0);el.add(mesh(cap(0.11*S,0.28*S),skin,{size:.12*S,pos:[0,-0.2*S,0]}));
    const ha=joint(el,0,-0.42*S,0);ha.add(mesh(sph(0.13*S),o.hand||d,{size:.13*S}));return [sh,el,ha];};
  [J.shL,J.elL,J.haL]=arm(-1);[J.shR,J.elR,J.haR]=arm(1);
  if(o.club){const cl=new THREE.Group();cl.rotation.x=Math.PI/2;J.haR.add(cl);cl.add(mesh(cyl(0.05*S,0.07*S,0.5*S,8),o.clubc||0x8a5a2b,{size:.07*S,pos:[0,0.2*S,0]}));
    cl.add(mesh(o.club==='staff'?sph(0.12*S):o.club==='sword'?box(0.08*S,0.9*S,0.03*S):cyl(0.16*S,0.1*S,0.42*S,10),o.club==='staff'?0x7fd8ff:o.club==='sword'?0xdfe7ee:(o.clubc||0x8a5a2b),{size:.16*S,pos:[0,o.club==='sword'?0.7*S:0.6*S,0]}));}
  const leg=s=>{const hp=joint(J.hips,s*0.2*S,-0.1*S,0);hp.add(mesh(cap(0.14*S,0.3*S),o.pants||d,{size:.15*S,pos:[0,-0.22*S,0]}));const kn=joint(hp,0,-0.48*S,0);kn.add(mesh(cap(0.13*S,0.3*S),o.legc||skin,{size:.14*S,pos:[0,-0.2*S,0]}));
    const an=joint(kn,0,-0.48*S,0);an.add(mesh(box(0.26*S,0.12*S,0.36*S),d,{size:.2*S,pos:[0,0.02*S,0.06*S]}));return [hp,kn,an];};
  [J.hpL,J.knL,J.anL]=leg(-1);[J.hpR,J.knR,J.anR]=leg(1);if(o.robe){J.hpL.visible=J.hpR.visible=false;}
  if(o.wingsC)[-1,1].forEach(s=>{const w=joint(J.chest,s*0.25*S,0.1*S,-0.35*S);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*0.9*S,0.6*S);sh.lineTo(s*0.75*S,0.1*S);sh.lineTo(s*0.9*S,-0.1*S);sh.lineTo(s*0.5*S,-0.15*S);sh.lineTo(0,-0.2*S);
    w.add(mesh(new THREE.ShapeGeometry(sh),o.wingsC,{size:.5*S,ow:0.01,mat:{side:THREE.DoubleSide}}));w.rotation.y=s*0.6;J['wing'+s]=w;});
  if(o.tail){const t=joint(J.hips,0,0,-0.3*S);t.add(mesh(cone(0.14*S,0.8*S,10),c,{size:.14*S,pos:[0,-0.1*S,-0.35*S],rot:[-1.9,0,0]}));J.tail=t;}
  return {g,J,body:g,eyes,giant:1,update(t,st){if(st.busy)return;const b=Math.sin(t*1.6);J.spine.rotation.x=0.05+b*0.02;J.shL.rotation.z=-0.25-b*0.03;J.shR.rotation.z=0.3;J.shR.rotation.x=-0.5;J.elR.rotation.x=-0.6;J.head.rotation.y=Math.sin(t*0.7)*0.15;
    if(J['wing-1']){J['wing-1'].rotation.y=-0.6+Math.sin(t*3)*0.25;J.wing1.rotation.y=0.6-Math.sin(t*3)*0.25;}if(J.tail)J.tail.rotation.y=Math.sin(t*2)*0.3;}};}
/* four legs and a long body: boar, toad, scorpion, spider, cobra, octopus, tree */
function bodyBeast(c,d,o){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const S=o.size||1,legs=[];
  if(o.snake){for(let i=0;i<6;i++){b.add(mesh(sph((0.24-i*0.02)*S),i%2?c:d,{size:.24*S,pos:[Math.sin(i*1.2)*0.25*S,0.2*S,-i*0.28*S+0.4*S]}));}
    const n=joint(b,0,0.25*S,0.5*S);n.add(mesh(cap(0.2*S,0.7*S),c,{size:.2*S,pos:[0,0.45*S,0]}));const h=joint(n,0,1.0*S,0.05*S);h.add(mesh(sph(0.28*S),c,{size:.28*S,scale:[1.3,0.9,1]}));
    h.add(mesh(cyl(0.5*S,0.4*S,0.05*S,20),d,{size:.5*S,pos:[0,0,-0.12*S],rot:[Math.PI/2,0,0],scale:[1,1,1.3]}));const eyes=eyesOn(h,0.06*S,0.24*S,0.12*S,0.07*S,true);
    return {g,body:b,eyes,update(t){n.rotation.z=Math.sin(t*1.5)*0.15;n.rotation.x=Math.sin(t*1.1)*0.06;}};}
  if(o.tentacles){b.add(mesh(sph(0.55*S,22,18),c,{size:.55*S,pos:[0,0.95*S,0],scale:[1,1.15,1]}));const eyes=eyesOn(b,0.9*S,0.48*S,0.18*S,0.1*S,true);
    for(let i=0;i<8;i++){const a=i/8*TAU,t=joint(b,Math.sin(a)*0.35*S,0.45*S,Math.cos(a)*0.35*S);t.rotation.set(Math.cos(a)*0.6,0,-Math.sin(a)*0.6);t.add(mesh(cap(0.08*S,0.5*S,8),d,{size:.08*S,pos:[0,-0.3*S,0]}));legs.push(t);}
    return {g,body:b,eyes,update(t){legs.forEach((l,i)=>l.rotation.z+=(Math.sin(t*2+i)*0.25-l.rotation.z+(-Math.sin(i/8*TAU)*0.6))*0.08);b.position.y=Math.sin(t*1.5)*0.05;}};}
  if(o.tree){b.add(mesh(cyl(0.3*S,0.42*S,1.3*S,12),c,{size:.4*S,pos:[0,0.65*S,0]}));for(let i=0;i<6;i++){const a=i/6*TAU;b.add(mesh(new THREE.IcosahedronGeometry(0.4*S,1),d,{size:.4*S,pos:[Math.cos(a)*0.4*S,1.55*S+Math.sin(i)*0.15*S,Math.sin(a)*0.35*S],mat:{flatShading:true}}));}
    b.add(mesh(new THREE.IcosahedronGeometry(0.5*S,1),d,{size:.5*S,pos:[0,1.85*S,0],mat:{flatShading:true}}));const eyes=eyesOn(b,0.95*S,0.36*S,0.14*S,0.08*S,true);
    [-1,1].forEach(s=>{const a=joint(b,s*0.35*S,1.0*S,0);a.rotation.z=s*0.9;a.add(mesh(cyl(0.06*S,0.1*S,0.7*S,8),c,{size:.1*S,pos:[0,0.35*S,0]}));legs.push(a);});
    return {g,body:b,eyes,update(t){b.rotation.z=Math.sin(t*1.2)*0.03;legs.forEach((l,i)=>l.rotation.x=Math.sin(t*1.5+i)*0.15);}};}
  const bodyLen=o.round?0.55:0.75;b.add(mesh(cap(0.38*S,bodyLen*S,16),c,{size:.4*S,pos:[0,0.6*S,0],rot:[Math.PI/2,0,0],scale:o.round?[1.3,0.9,1]:[1,1,1]}));
  if(o.plates)for(let i=0;i<4;i++)b.add(mesh(cyl(0.38*S,0.38*S,0.05*S,16,1,true,0,Math.PI),d,{out:false,pos:[0,0.6*S,0.3*S-i*0.2*S],rot:[0,Math.PI/2,Math.PI/2]}));
  const h=joint(b,0,0.75*S,0.6*S);h.add(mesh(sph(0.34*S),o.headc||c,{size:.34*S,scale:o.flatHead?[1.4,0.8,1.1]:[1,1,1]}));
  if(o.snout)h.add(mesh(cyl(0.12*S,0.14*S,0.14*S,12),0xff9fb0,{size:.14*S,pos:[0,-0.05*S,0.32*S],rot:[Math.PI/2,0,0]}));
  if(o.tusks)[-1,1].forEach(s=>h.add(mesh(cone(0.04*S,0.16*S,6),0xffffff,{size:.04*S,pos:[s*0.16*S,-0.12*S,0.28*S],rot:[-0.6,0,s*0.3]})));
  if(o.horn)h.add(mesh(cone(0.08*S,0.34*S,8),o.horn,{size:.08*S,pos:[0,0.18*S,0.3*S],rot:[0.7,0,0]}));
  if(o.pincers)[-1,1].forEach(s=>{const p=joint(h,s*0.35*S,-0.05*S,0.3*S);p.add(mesh(sph(0.15*S),d,{size:.15*S,scale:[1,0.6,1.3]}));p.add(mesh(cone(0.06*S,0.2*S,6),d,{size:.06*S,pos:[s*0.05*S,0,0.18*S],rot:[Math.PI/2,0,0]}));legs.push(p);});
  if(o.stinger){const t=joint(b,0,0.75*S,-0.5*S);[0,1,2].forEach(i=>t.add(mesh(sph((0.14-i*0.02)*S),c,{size:.14*S,pos:[0,0.22*S*(i+1),-0.12*S*(i<2?1:0.5)]})));t.add(mesh(cone(0.06*S,0.18*S,8),d,{size:.06*S,pos:[0,0.78*S,0.05*S],rot:[0.8,0,0]}));}
  if(o.crest)for(let i=0;i<4;i++)b.add(mesh(cone(0.06*S,0.18*S,6),d,{size:.06*S,pos:[0,1.0*S,0.3*S-i*0.22*S]}));
  const eyes=eyesOn(h,0.12*S,0.28*S,0.13*S,0.075*S,true);
  const nl=o.legs||4;for(let i=0;i<nl;i++){const s=i%2?1:-1,z=(Math.floor(i/2)/(nl/2-1||1)-0.5)*0.7*S;const l=joint(b,s*0.34*S,0.45*S,z);l.rotation.z=s*(o.spread||0.2);
    l.add(mesh(cap(0.08*S,(o.longLegs?0.5:0.3)*S,8),d,{size:.08*S,pos:[0,-(o.longLegs?0.3:0.22)*S,0]}));legs.push(l);}
  return {g,body:b,eyes,update(t){b.position.y=Math.sin(t*2)*0.02;h.rotation.y=Math.sin(t*0.9)*0.12;legs.forEach((l,i)=>l.rotation.x=Math.sin(t*3+i*1.3)*0.12);}};}
function bodyCloud(c,d,o){const g=new THREE.Group(),b=new THREE.Group();b.position.y=o.ground?0:0.9;g.add(b);const S=o.size||1;
  [[0,0.3,0,0.42],[-0.35,0.2,0,0.3],[0.35,0.2,0,0.3],[-0.15,0.55,0,0.3],[0.2,0.52,0,0.28]].forEach(([x,y,z,r])=>b.add(mesh(sph(r*S,16,12),c,{size:r*S,pos:[x*S,y*S,z*S]})));
  const eyes=eyesOn(b,0.32*S,0.4*S,0.12*S,0.08*S,o.angry);
  if(o.bolt)b.add(mesh(new THREE.ExtrudeGeometry((()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(0.1,0);s.lineTo(0.02,-0.18);s.lineTo(0.12,-0.18);s.lineTo(-0.06,-0.45);s.lineTo(0.0,-0.24);s.lineTo(-0.1,-0.24);s.closePath();return s;})(),{depth:0.03,bevelEnabled:false}),0xffd447,{size:.2,pos:[0,0.05*S,0.1],mat:{emissive:0xb08a00,emissiveIntensity:.6}}));
  if(o.cloak){b.add(mesh(cone(0.5*S,1.1*S,20),c,{size:.5*S,pos:[0,-0.3*S,0],mat:{transparent:true,opacity:.95}}));}
  if(o.horn)b.add(mesh(cone(0.12*S,0.4*S,12),0xf0c95a,{size:.12*S,pos:[0.5*S,0.4*S,0.2*S],rot:[0,0,-1.2]}));
  return {g,body:b,eyes,fly:!o.ground,update(t){b.position.y=(o.ground?0:0.9)+Math.sin(t*2)*0.06;b.rotation.y=Math.sin(t*0.8)*0.15;}};}
function bodyPrism(c,d,o){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const S=o.size||1;
  const geo=o.gem?new THREE.OctahedronGeometry(0.4*S,0):cone(0.45*S,1.1*S,o.sides||3);b.add(mesh(geo,c,{size:.4*S,pos:[0,o.gem?0.55*S:0.55*S,0],mat:{flatShading:true,transparent:true,opacity:.92,emissive:d,emissiveIntensity:.15}}));
  const eyes=eyesOn(b,o.gem?0.6*S:0.42*S,o.gem?0.22*S:0.22*S,0.1*S,0.06*S,o.angry);
  return {g,body:b,eyes,update(t){b.rotation.y=Math.sin(t*0.8)*0.3;b.position.y=o.float?0.3+Math.sin(t*2)*0.08:0;}};}
function bodyMumble(c,d,o){const r=bodyCloud(c,d,{size:1.5,cloak:1,horn:1,angry:1});r.body.add(mesh(cone(0.28,0.4,8),0xa58ae6,{size:.28,pos:[0,1.15,0]}));return r;}
function bodyBlank(c,d){const r=bodyGiant(0x2b2135,0x1d1638,{boxhead:1,headc:0xf4f4f4,size:1.05,crown:1,club:'staff',sleeve:0x3a2f5a,pants:0x1d1638,skin:0x3a2f5a});return r;}
/* each kind: [body type, options] */
const KIND={
  gloop:['blob',{ant:1}],flap:['flyer',{ears:1}],capp:['plant',{cap:1}],pebb:['stack',{sprout:1}],boo:['blob',{ghost:1,glass:1}],leafy:['plant',{}],snap:['critter',{claws:1,flat:1,legs:4}],puff:['cloud',{bolt:1}],ember:['flame',{}],
  pom:['blob',{fluff:1}],shelly:['critter',{shell:1,legs:0,eyeY:0.6}],puffo:['blob',{spikes:1}],blocky:['object',{shape:'box',feet:1}],hoot:['flyer',{beak:1,big:1,belly:0xf3e6c8}],wiggle:['critter',{segments:1}],peep:['flyer',{ears:1,big:1}],
  pagey:['object',{shape:'flat',feet:1,arms:1}],chilly:['stack',{round:1,sizes:[0.34,0.24],cols:[0xffffff,0xffffff],carrot:1}],buzz:['flyer',{stripes:1,bug:1,wing:0xe8f6ff}],jelly:['blob',{tent:1,glass:1}],bones:['critter',{bones:1,legs:2}],
  pumpk:['critter',{ribs:1,stem:1,legs:2,angry:1}],frosty:['prism',{gem:1,float:1}],digger:['critter',{nose:1,legs:4,flat:1}],prick:['critter',{quills:1,legs:4}],wick:['flame',{candle:0xfff6e0}],zap:['object',{shape:'ring',glow:0x7fd8ff}],
  sockie:['object',{shape:'tall',feet:1}],cuppa:['object',{shape:'cyl',handle:1,top:0xc08a50,size:0.8}],steamy:['object',{shape:'ball',spout:1,lid:1,knob:1,size:0.9}],scribbo:['object',{shape:'tall',top:0xff9fb0,arms:1}],rubba:['object',{shape:'box',size:0.8}],
  wormy:['critter',{segments:1}],mitts:['object',{shape:'tall',arms:1}],brolly:['object',{shape:'cone'}],glim:['object',{shape:'ball',glow:0xfff3a0,band:1}],crumbs:['object',{shape:'flat',arms:1,size:0.9}],bao:['blob',{pleats:1,cheeks:1}],
  beanie:['blob',{}],clink:['object',{shape:'ring'}],penny:['object',{shape:'flat',arms:1}],swoosh:['flyer',{long:1,wing:0xffffff}],spiky:['plant',{}],nutty:['critter',{legs:2,stem:1}],leafling:['plant',{}],dicey:['object',{shape:'box'}],
  twisty:['critter',{segments:1}],quacky:['flyer',{beak:1,belly:0xffe04a}],alarmo:['object',{shape:'cyl',horns:0xffd447,feet:1}],magna:['object',{shape:'ring',size:1.1}],bubbly:['blob',{glass:1}],waddle:['critter',{legs:2,belly:1,eyeY:0.55}],
  flurry:['prism',{gem:1,float:1}],twinkle:['object',{shape:'star'}],
  /* bosses */
  ogre:['giant',{club:1,tusks:1}],treant:['beast',{tree:1,size:1.1}],cobra:['beast',{snake:1,size:1}],kraken:['beast',{tentacles:1,size:1.1}],golem:['stack',{sizes:[0.6,0.48,0.36],angry:1}],wizard:['giant',{robe:1,hat:0x4f38a8,beard:0xffffff,club:'staff'}],
  knight:['giant',{helm:0xb8c4d0,visor:1,club:'sword',skin:0xb8c4d0,plate:0xdfe7ee}],robot:['giant',{boxy:1,boxhead:1,antenna:1,skin:0x9aa7b4,headc:0xb8c4d0}],dragon:['giant',{wingsC:0x8e2b2b,tail:1,hornsC:0xffd447}],
  boar:['beast',{snout:1,tusks:1,crest:1}],twister:['prism',{sides:16,angry:1,float:1,size:1.4}],toad:['beast',{round:1,flatHead:1,legs:4,spread:0.5}],pot:['object',{shape:'bowl',top:0xc97a4a,arms:1,size:1.6,angry:1}],
  clock:['object',{shape:'cyl',horns:0xffd447,feet:1,size:1.6,angry:1}],scare:['giant',{hat:0xa0622d,skin:0xf0d080,pants:0x5f8f4a}],jack:['object',{shape:'box',size:1.5,angry:1}],sand:['object',{shape:'cone',size:1.6,angry:1}],alien:['giant',{headSize:0.38,antenna:1}],
  spider:['beast',{legs:8,longLegs:1,spread:0.9,round:1}],snowman:['stack',{round:1,sizes:[0.6,0.45,0.34],cols:[0xffffff,0xffffff,0xffffff],hat:1,carrot:1,angry:1}],ink:['object',{shape:'cyl',size:1.4,lid:1,angry:1}],
  cake:['stack',{round:1,sizes:[0.6,0.48,0.36],angry:1}],gear:['object',{shape:'ring',size:1.8,angry:1}],scorp:['beast',{pincers:1,stinger:1,legs:6,spread:0.6,round:1}],planet:['prism',{gem:1,float:1,size:1.8,angry:1}],trophy:['object',{shape:'bowl',top:0xffd447,size:1.6,handle:1,angry:1}],
  blank:['blank',{}],mumble:['mumble',{}],
  lumo:['object',{shape:'cone',size:1.7,glow:0xfff3a0,angry:1}],slate:['object',{shape:'flat',size:1.8,feet:1,angry:1}],vanita:['object',{shape:'ring',size:1.6,crown:1,angry:1}],slurp:['object',{shape:'bowl',size:1.7,angry:1}],busby:['object',{shape:'box',size:1.7,wheels:1,text:'BUS',angry:1}],
  mossmane:['beast',{round:1,crest:1}],bongo:['object',{shape:'cyl',size:1.7,band:1,angry:1}],hourgol:['object',{shape:'tall',size:1.6,top:0xb07a45,angry:1}],moodo:['giant',{robe:1,headSize:0.36}],couchy:['object',{shape:'box',size:1.8,angry:1}],
  compa:['giant',{headSize:0.32}],dasher:['object',{shape:'flat',size:1.6,feet:1,angry:1}],toasty:['object',{shape:'box',size:1.7,angry:1}],topper:['object',{shape:'cyl',size:1.7,band:1,angry:1}],snapcase:['object',{shape:'box',size:1.7,handle:1,wheels:1,angry:1}],
  crystorn:['beast',{horn:0x9fe8ff,plates:1}],palette:['object',{shape:'flat',size:1.8,angry:1}],prismo:['prism',{size:1.6,angry:1}],gloomoth:['flyer',{bug:1,wing:0x8a7ac8,big:1}],stalagor:['stack',{sizes:[0.62,0.5,0.38],angry:1}],
  frostmane:['giant',{skin:0xf4f8ff,hornsC:0xaee8ff}],dunemaw:['beast',{snake:1,size:1.1}],lumina:['blob',{glass:1,angry:1}],comet:['beast',{round:1,horn:0xffd447}],silvane:['flyer',{beak:1,big:1,wing:0xf4f8ff}],phantram:['object',{shape:'box',size:1.7,wheels:1,text:'13',angry:1}]
};
const BUILD={blob:bodyBlob,flyer:bodyFlyer,critter:bodyCritter,stack:bodyStack,flame:bodyFlame,plant:bodyPlant,object:bodyObject,giant:bodyGiant,beast:bodyBeast,cloud:bodyCloud,prism:bodyPrism,mumble:bodyMumble,blank:bodyBlank};
const ALIAS={slime:'gloop',bat:'flap',shroom:'capp',cairn:'pebb',ghost:'boo',bush:'leafy',crab:'snap',cloud:'puff',flame:'ember',fuzz:'pom',snail:'shelly',puffer:'puffo',block:'blocky',owl:'hoot',worm:'wiggle',book:'pagey',yeti:'chilly',wasp:'buzz',skull:'bones',pumpkin:'pumpk',crystal:'frosty',mole:'digger',hedgehog:'prick',candle:'wick',saucer:'zap'};
function makeMonster(kind,pal,boss,opts){const k0=kind;kind=ALIAS[kind]||kind;
  /* in the castle levels some creatures have a grown form of their own (gloop_l2: gate guard, gloop_l3: palace servant) */
  const lv=pal&&pal.w,form=(lv===1||lv===2)?kind+'_l'+(lv+1):'';if(form&&hasModel(form)){const g=makeModel(form,null,opts);if(g)return g;}
  const from=!boss&&window.__basePal?window.__basePal(k0):null;opts=Object.assign({from:from&&from[0]},opts);
  /* models made in Blender come first; the simple built-in shapes are the fallback */
  if(hasModel(kind)){const g=makeModel(kind,pal?[pal[0],pal[1]]:null,opts);if(g)return g;}
  const sp=KIND[kind]||['blob',{}];let [c,d]=pal||['#5fd38a','#3fa86a'];c=col(c);d=col(d);
  const r=BUILD[sp[0]](c,d,Object.assign({},sp[1],boss&&!sp[1].angry&&sp[0]!=='giant'?{angry:1}:{}));
  const root=new THREE.Group();root.add(r.g);root.userData=Object.assign(r,{kind});
  /* how tall it stands, used to size it like the 2D picture */
  const bb=new THREE.Box3().setFromObject(root);root.userData.h=Math.max(0.5,bb.max.y-Math.min(0,bb.min.y));if(r.fly)root.userData.h*=0.62;return root;}

/* ---------- hero poses ---------- */
const REST={hips:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0],shL:[0.05,0,-0.12],elL:[-0.45,0,0],shR:[0.1,0,0.15],elR:[-0.7,0,0],hpL:[0,0,0],knL:[0,0,0],anL:[0,0,0],hpR:[0,0,0],knR:[0,0,0],anR:[0,0,0]};
const RIDE={hpL:[-1.3,0,-0.35],knL:[1.4,0,0],hpR:[-1.3,0,0.35],knR:[1.4,0,0]};
const SLASH=[{t:0,p:{}},
  {t:0.3,p:{hips:[0,0.35,0],spine:[0.12,0.25,0],chest:[0,0.35,0],shR:[-2.4,0,0.6],elR:[-1.2,0,0],shL:[-0.4,0,-0.5],elL:[-0.8,0,0],hpL:[-0.5,0,0],knL:[0.7,0,0],hpR:[0.25,0,0],knR:[0.3,0,0]},e:'inOut'},
  {t:0.5,p:{hips:[0,-0.25,0],spine:[0.25,-0.3,0],chest:[0.1,-0.45,0],shR:[-0.3,0,-0.2],elR:[-0.1,0,0],shL:[0.3,0,-0.6],elL:[-0.6,0,0],hpL:[-0.9,0,0],knL:[0.5,0,0],hpR:[0.5,0,0],knR:[0.6,0,0]},e:'in'},
  {t:0.72,p:{hips:[0,-0.35,0],spine:[0.2,-0.4,0],chest:[0.1,-0.5,0],shR:[0.6,0,-0.5],elR:[-0.2,0,0],shL:[0.3,0,-0.6],elL:[-0.6,0,0],hpL:[-0.8,0,0],knL:[0.6,0,0],hpR:[0.5,0,0],knR:[0.6,0,0]},e:'out'},
  {t:1,p:{},e:'inOut'}];
const mixP=(A,B,t)=>{const o={};for(const k in A){const a=A[k],b=B[k]||a;o[k]=[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}return o;};
const addP=(A,B)=>{const o={};for(const k in A){const a=A[k],b=B[k]||[0,0,0];o[k]=[a[0]+b[0],a[1]+b[1],a[2]+b[2]];}return o;};
function sampleKeys(keys,t,base){let a=keys[0],b=keys[keys.length-1];for(let i=0;i<keys.length-1;i++)if(t>=keys[i].t&&t<=keys[i+1].t){a=keys[i];b=keys[i+1];break;}
  const k=b.t>a.t?(t-a.t)/(b.t-a.t):1;return mixP(Object.assign({},base,a.p),Object.assign({},base,b.p),ease[b.e||'inOut'](clamp(k,0,1)));}
const setPose=(J,P)=>{for(const k in P)if(J[k])J[k].rotation.set(P[k][0],P[k][1],P[k][2]);};

/* ---------- painted ground: speckles and little strokes so a field does not look like plastic ---------- */
let GT=null;export function grassTex(){if(GT)return GT;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,256,256);
  let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){const v=Math.floor(110+r()*40);x.fillStyle=`rgba(${v},${v},${v},${0.25+r()*0.4})`;x.fillRect(r()*256,r()*256,1+r()*3,1+r()*3);}
  for(let i=0;i<900;i++){const px=r()*256,py=r()*256,h=4+r()*7,a=(r()-0.5)*0.8,v=Math.floor(r()<0.5?95:160);x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.lineWidth=1+r();x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.sin(a)*h,py-Math.cos(a)*h);x.stroke();}
  GT=new THREE.CanvasTexture(c);GT.wrapS=GT.wrapT=THREE.RepeatWrapping;GT.colorSpace=THREE.NoColorSpace;GT.anisotropy=4;return GT;}
export function groundMat(c,opts){const t=grassTex().clone();t.needsUpdate=true;t.repeat.set((opts&&opts.rep)||8,(opts&&opts.rep)||8);
  const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.95,metalness:0,map:t},opts&&opts.vc?{vertexColors:true}:{}));
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 tx=texture2D(map,vMapUv); diffuseColor.rgb*=0.55+tx.r*0.9;\n#endif');};return m;}
/* ---------- the look: filmic tone mapping and a soft studio light for reflections, as in 小小市長 ---------- */
function lookUp(r){r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=0.95;}
const ENVS=new WeakMap();function envFor(r){if(ENVS.has(r))return ENVS.get(r);const pm=new THREE.PMREMGenerator(r);const t=pm.fromScene(new RoomEnvironment(),0.04).texture;pm.dispose();ENVS.set(r,t);return t;}
/* ---------- the view ---------- */
let V=null;
function ensure(){if(V)return V;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;lookUp(renderer);
  const cv=renderer.domElement;cv.className='b3d';
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(30,1,0.1,80);
  scene.environment=envFor(renderer);scene.environmentIntensity=0.32;const hemi=new THREE.HemisphereLight(0xffffff,0x7aa860,0.6);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff1d6,2.3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:30});sun.shadow.bias=-0.0006;scene.add(sun,sun.target);
  const world=new THREE.Group();scene.add(world);const actors=new THREE.Group();scene.add(actors);
  V={renderer,cv,scene,camera,hemi,sun,world,actors,on:false,raf:0,clock:new THREE.Clock(),items:[],frame:0,fx:[]};return V;}
const SKY=[[0xbfe3ff,0xfff1d6,2.3],[0xf6c39a,0xffc890,1.9],[0x26305a,0xaab8ff,1.2]];
function skyTex(c){const cv=document.createElement('canvas');cv.width=4;cv.height=256;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#'+c.clone().multiplyScalar(0.82).getHexString());gr.addColorStop(0.6,'#'+c.getHexString());gr.addColorStop(1,'#'+c.clone().lerp(new THREE.Color(1,1,1),0.35).getHexString());x.fillStyle=gr;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;}
function buildWorld(info){const w=V.world;while(w.children.length)w.remove(w.children[0]);
  const s=SKY[(info.w||0)%3],GR=new THREE.Color(0x9a9aa2),dull=c=>info.cursed?c.lerp(GR,0.6):c;const sky=dull(col(s[0]));V.scene.background=skyTex(sky);V.scene.fog=new THREE.Fog(sky,16,34);V.sun.color=col(s[1]);V.sun.intensity=info.cursed?s[2]*0.75:s[2];V.hemi.intensity=(info.w%3)===2?0.45:0.7;
  const SK=['field','walls','castle','isles','fort','palace'][Math.max(0,Math.min(5,info.w|0))],IN=SK==='castle'||SK==='palace';
  if(IN){const bg=col(SK==='castle'?0x2a2030:0x241a38);V.scene.background=bg;V.scene.fog=new THREE.Fog(bg,14,30);V.hemi.color=col(0xffe6c8);V.hemi.intensity=0.85;V.sun.color=col(0xffe2b8);V.sun.intensity=info.cursed?1.2:1.6;}
  if(SK==='isles'){const sk=dull(col(0xaee0ff));V.scene.background=skyTex(sk);V.scene.fog=new THREE.Fog(sk,18,40);V.sun.intensity=info.cursed?1.8:2.4;V.hemi.intensity=0.75;}
  if(SK==='fort'){const sk=dull(col(0xb8a8c8));V.scene.background=skyTex(sk);V.scene.fog=new THREE.Fog(sk,9,24);V.sun.color=col(0xe8dcff);V.sun.intensity=1.7;}
  let gc=dull(col(info.ground||'#8cc56a'));const fc=dull(col(info.leaf||'#5fae4f'));if(SK==='isles')gc=gc.lerp(col(0xe3cf9a),0.45);if(SK==='fort')gc=gc.lerp(col(0x7a7468),0.35);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(22,48),IN?floorMat2(SK,gc):groundMat(gc,{rep:14}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;w.add(ground);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(3,40),IN?toon(dull(col(SK==='castle'?0x9e2f35:0x5b3a86))):groundMat(dull(col(SK==='walls'?0x9a8f80:SK==='fort'?0x8a7a68:SK==='isles'?0xd8c08a:info.road||'#d9c08a')),{rep:4}));path.rotation.x=-Math.PI/2;path.rotation.z=1.35;path.position.y=0.005;path.receiveShadow=true;w.add(path);
  const gr=new THREE.InstancedMesh(cone(0.035,0.18,4),toon(gc.clone().multiplyScalar(0.8)),400),d=new THREE.Object3D();
  if(!IN)for(let i=0;i<400;i++){const a=Math.random()*TAU,r=1.5+Math.random()*14;d.position.set(Math.cos(a)*r,SK==='isles'&&Math.sin(a)*r-3<-2.3?-5:0.09,Math.sin(a)*r-3);d.rotation.set(R(-.3,.3),R(0,3),R(-.3,.3));d.scale.setScalar(R(.7,1.5));d.updateMatrix();gr.setMatrixAt(i,d.matrix);}if(!IN)w.add(gr);
  const bio=SK==='isles'?'beach':info.biome||'farm';
  const tree=(x,z,s)=>{const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(s);
    if(bio==='snow'||bio==='mountain'){t.add(mesh(cyl(0.1,0.14,0.6,8),0x8a5a2b,{size:.12,pos:[0,0.3,0]}));[0,1,2].forEach(i=>t.add(mesh(cone(0.6-i*0.15,0.7,8),bio==='snow'?0xe8f4ff:fc,{size:.5,pos:[0,0.8+i*0.4,0],mat:{flatShading:true}})));}
    else if(bio==='desert'){t.add(mesh(cap(0.16,0.9,10),0x6aa84f,{size:.18,pos:[0,0.6,0]}));[-1,1].forEach(q=>t.add(mesh(cap(0.1,0.3,8),0x6aa84f,{size:.1,pos:[q*0.25,0.75,0],rot:[0,0,-q*0.6]})));}
    else if(bio==='beach'){t.add(mesh(cyl(0.08,0.12,1.6,8),0xa0622d,{size:.1,pos:[0.1,0.8,0],rot:[0,0,-0.15]}));for(let i=0;i<6;i++){const a=i/6*TAU;t.add(mesh(box(0.7,0.04,0.2),0x5fae4f,{size:.3,pos:[Math.cos(a)*0.32+0.2,1.62,Math.sin(a)*0.32],rot:[0,-a,-0.4]}));}}
    else if(bio==='space'){t.add(mesh(new THREE.OctahedronGeometry(0.4,0),0x9fe8ff,{size:.4,pos:[0,0.5,0],mat:{flatShading:true,emissive:0x2f6f9a,emissiveIntensity:.4}}));}
    else{t.add(mesh(cyl(0.12,0.17,0.9,8),0x8a5a2b,{size:.15,pos:[0,0.45,0]}));[[0,1.3,0,0.7],[0.3,1.1,0.2,0.5],[-0.3,1.15,-0.1,0.55],[0,1.75,0,0.45]].forEach(([x,y,z,r])=>t.add(mesh(new THREE.IcosahedronGeometry(r,1),fc,{size:r,pos:[x,y,z],mat:{flatShading:true}})));}
    w.add(t);};
  if(!IN)[[-5.5,-3.2,1.2],[-3,-4.6,1.4],[-0.5,-5.2,1.1],[2.2,-4.4,1.3],[4.8,-3.6,1.5],[7,-4.8,1.2],[-7.5,-4.5,1.3],[-8,0.5,1.1],[8.4,0,1.2],[1,-7.5,1.6],[-4,-8,1.5],[5.5,-8,1.4]].filter(a=>SK==='field'||SK==='isles'&&a[1]>-2.4||(SK==='walls'||SK==='fort')&&a[1]>-3.4).forEach(a=>tree(...a));
  if(!IN)for(let i=0;i<40;i++){const a=Math.random()*TAU,r=2+Math.random()*7;const fl=mesh(sph(0.06,6,5),[0xffffff,0xffd447,0xff8fb0,0xa58ae6][i%4],{out:false,pos:[Math.cos(a)*r,0.06,Math.sin(a)*r-2]});if(!(SK==='isles'&&Math.sin(a)*r-2<-2.3))w.add(fl);}
  if(!IN)[[3.5,-3],[-4.2,-2],[5,1.2],[-6,1.5]].forEach(([x,z])=>w.add(mesh(new THREE.DodecahedronGeometry(0.3,0),0xa8a898,{size:.3,pos:[x,0.18,z],mat:{flatShading:true}})));
  dress(SK,info,w,dull);
  if((info.w||0)%3===2&&!IN){const st=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:300},(_,i)=>i%3===1?R(6,14):i%3===0?R(-20,20):R(-30,-14)),3)),new THREE.PointsMaterial({color:0xffffff,size:0.08}));w.add(st);}
  if(info.misty){for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(R(1.5,3),24),new THREE.MeshBasicMaterial({color:0xd9ccf5,transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(R(-6,6),0.3+i*0.02,R(-6,2));w.add(m);}}
}
/* the battle stage dressed for the level's place in the story: castle wall, castle hall, harbour, misty fort, palace */
let FT=null;function floorMat2(SK,tint){if(!FT){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#7a7468';x.fillRect(0,0,256,256);let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647;
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=200+Math.floor(r()*40);x.fillStyle='rgb('+v+','+(v-4)+','+(v-12)+')';x.fillRect(i*64+3,j*64+3,58,58);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(i*64+3,j*64+3,58,6);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(i*64+3,j*64+55,58,6);}
    FT=new THREE.CanvasTexture(c);FT.wrapS=FT.wrapT=THREE.RepeatWrapping;FT.colorSpace=THREE.SRGBColorSpace;}
  const t=FT.clone();t.needsUpdate=true;t.repeat.set(11,11);return new THREE.MeshStandardMaterial({color:col(SK==='castle'?0xcfc3ad:0x9a8fb0).lerp(tint,0.25),map:t,roughness:0.75});}
function flame(x,y,z,c){const f=new THREE.Mesh(sph(0.11,10,8),new THREE.MeshBasicMaterial({color:c||0xffc050}));f.scale.y=1.6;f.position.set(x,y,z);f.userData.flick=Math.random()*6;return f;}
function dress(SK,info,w0,dull){const w=new THREE.Group();w.position.z=SK==='castle'||SK==='palace'?3.3:2.6;w0.add(w);const add=o=>{w.add(o);return o;};
  if(SK==='walls'){const S=0xa29c93;add(mesh(box(26,2.6,0.9),S,{size:1,pos:[0,1.3,-6.4]}));for(let i=0;i<14;i++)add(mesh(box(0.8,0.5,0.9),0xb5afa6,{size:.4,pos:[-12.6+i*1.95,2.85,-6.4]}));
    [-7,-2.2,2.2,7].forEach((x,i)=>{const big=i===1||i===2;add(mesh(cyl(big?0.9:1.1,big?0.95:1.15,big?4:3.6,16),0xb0aaa0,{size:1,pos:[x,(big?4:3.6)/2,-6.2]}));add(mesh(cone(big?1.1:1.35,1.4,16),0x6a4a8a,{size:1,pos:[x,(big?4:3.6)+0.7,-6.2]}));
      if(!big){add(mesh(cyl(0.03,0.03,1.2,6),0xdfe7ee,{out:false,pos:[x,5.2,-6.2]}));add(mesh(box(0.6,0.35,0.02),0xc23f3f,{out:false,pos:[x+0.3,5.6,-6.2]}));}});
    add(mesh(box(3.4,1.2,1.0),S,{size:1,pos:[0,3.2,-6.3]}));const pc=new THREE.Group();for(let i=0;i<7;i++)pc.add(mesh(box(0.07,2.5,0.07),0x3a3438,{out:false,pos:[-1.2+i*0.4,1.25,0]}));for(let j=0;j<5;j++)pc.add(mesh(box(2.6,0.07,0.07),0x3a3438,{out:false,pos:[0,0.3+j*0.5,0]}));pc.position.set(0,0,-5.9);add(pc);
    add(mesh(box(3.6,0.05,2.6),0x8f8a82,{out:false,pos:[0,0.02,-4.8]}));}
  if(SK==='castle'||SK==='palace'){const R=SK==='palace',wc=R?0x7a6a96:0xd9cdb4,tr=R?0xe0b84a:0x6b4a2e,bn=R?0x8a2a5a:0xc23f3f,gold=R?0xe0b84a:0xd9b04a;
    add(mesh(box(30,4.6,0.8),wc,{size:1,pos:[0,2.3,-6.2]}));add(mesh(box(30.2,0.25,0.9),tr,{out:false,pos:[0,4.65,-6.2]}));add(mesh(box(30.2,0.4,0.9),R?0x4a3a62:0x9a8f7a,{out:false,pos:[0,0.2,-6.15]}));
    [-9,9].forEach(x=>{add(mesh(box(0.8,4.6,14),wc,{size:1,pos:[x,2.3,0.5]}));});
    [-6,-2,2,6].forEach((x,i)=>{add(mesh(box(1.3,2.6,0.04),bn,{out:false,pos:[x,2.6,-5.78]}));add(mesh(box(1.4,0.1,0.06),gold,{out:false,pos:[x,3.93,-5.77]}));add(mesh(new THREE.ConeGeometry(0.65,0.5,3),bn,{out:false,pos:[x,1.05,-5.78],rot:[Math.PI,0,0],scale:[1,1,0.05]}));
      add(mesh(new THREE.TorusGeometry(0.25,0.05,8,16),gold,{out:false,pos:[x,2.9,-5.75]}));});
    [-4,0,4].forEach(x=>{add(mesh(box(0.12,0.4,0.18),0x4a3a30,{out:false,pos:[x,2.5,-5.7]}));add(flame(x,2.8,-5.66));});
    [[-6.5,-4],[6.5,-4],[-7.5,-0.5],[7.5,-0.5]].forEach(([x,z])=>{add(mesh(cyl(0.38,0.42,4.4,16),R?0x6a5a86:0xe0d6c2,{size:.4,pos:[x,2.2,z]}));add(mesh(box(1,0.25,1),gold,{out:false,pos:[x,4.45,z]}));add(mesh(box(1,0.25,1),R?0x4a3a62:0xc9bca4,{out:false,pos:[x,0.12,z]}));});
    if(R){[-8.6,8.6].forEach(x=>[-3,1].forEach(z=>add(mesh(box(0.06,3.6,2.2),0x9a2a4a,{out:false,pos:[x*0.99,2.2,z]}))));const ch=new THREE.Group();ch.add(mesh(new THREE.TorusGeometry(0.9,0.05,8,24),gold,{out:false,rot:[Math.PI/2,0,0]}));for(let i=0;i<6;i++){const a=i/6*TAU;ch.add(flame(Math.cos(a)*0.9,0.15,Math.sin(a)*0.9,0xfff0b0));}ch.position.set(0,4.2,-2.5);add(ch);}
    else{[[-5,-4.8],[5.2,-4.6],[-7.6,2.2]].forEach(([x,z],i)=>{const g=new THREE.Group();g.add(mesh(cyl(0.32,0.32,0.7,14),0x9a6a3a,{size:.3,pos:[0,0.35,0]}));g.add(mesh(cyl(0.33,0.33,0.06,14),0x5a5a5a,{out:false,pos:[0,0.55,0]}));if(i===1)g.add(mesh(box(0.5,0.5,0.5),0xb08050,{size:.3,pos:[0.6,0.25,0.1],rot:[0,0.5,0]}));g.position.set(x,0,z);add(g);});}
    [[-3.8,-4.9],[3.6,-5],[7.8,2.6]].forEach(([x,z])=>{const g=new THREE.Group();g.add(mesh(cyl(0.3,0.22,0.45,14),0xb5653a,{size:.3,pos:[0,0.22,0]}));g.add(mesh(new THREE.IcosahedronGeometry(0.45,1),dull(col(info.leaf||'#5fae4f')),{size:.45,pos:[0,0.85,0],mat:{flatShading:true}}));g.position.set(x,0,z);add(g);});}
  if(SK==='isles'){const sea=new THREE.Mesh(new THREE.PlaneGeometry(80,40),new THREE.MeshStandardMaterial({color:0x3a96c8,roughness:0.08,metalness:0.1}));sea.rotation.x=-Math.PI/2;sea.position.set(0,0.02,-25);add(sea);
    const foam=new THREE.Mesh(new THREE.PlaneGeometry(80,0.5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));foam.rotation.x=-Math.PI/2;foam.position.set(0,0.03,-5.1);add(foam);
    const dk=new THREE.Group();for(let i=0;i<9;i++)dk.add(mesh(box(1.4,0.12,0.38),i%2?0xb08050:0xa07040,{size:.3,pos:[0,0.35,-i*0.45]}));[-0.65,0.65].forEach(x=>[0,-1.8,-3.6].forEach(z=>dk.add(mesh(cyl(0.08,0.08,1,8),0x6b4a2e,{size:.08,pos:[x,0.3,z]}))));dk.position.set(5.5,0,-4.8);add(dk);
    const b=new THREE.Group();b.add(mesh(box(2.2,0.5,0.9),0x9a5a30,{pos:[0,0.25,0]}));b.add(mesh(cyl(0.05,0.05,2.6,6),0x6b4a2e,{pos:[0,1.5,0]}));b.add(mesh(new THREE.ConeGeometry(0.8,2,3),0xffffff,{pos:[0.35,1.6,0]}));b.position.set(-3,0,-9.5);b.userData.bob=1;add(b);
    const lh=new THREE.Group();lh.add(mesh(cyl(0.6,0.85,4,16),0xffffff,{pos:[0,2,0]}));[0.8,2.2,3.5].forEach(y=>lh.add(mesh(cyl(0.79-y*0.05,0.81-y*0.05,0.4,16),0xe2453f,{out:false,pos:[0,y,0]})));lh.add(mesh(cone(0.6,0.6,12),0xe2453f,{pos:[0,4.4,0]}));lh.position.set(-9,0,-13);add(lh);}
  if(SK==='fort'){for(let i=0;i<40;i++){const x=-13+i*0.66,h=2.2+((i*7)%5)*0.18;add(mesh(cyl(0.3,0.32,h,10),i%2?0x6b4a2e:0x7a5636,{size:.3,pos:[x,h/2,-6.3]}));add(mesh(cone(0.32,0.5,10),0x5a3a22,{size:.3,pos:[x,h+0.25,-6.3]}));}
    add(mesh(box(27,0.18,0.12),0x4a3020,{out:false,pos:[0,1.6,-5.95]}));add(mesh(box(27,0.18,0.12),0x4a3020,{out:false,pos:[0,0.7,-5.95]}));
    [-5,5].forEach(x=>{add(mesh(cyl(0.05,0.05,0.6,6),0x3a2a1a,{out:false,pos:[x,2.2,-5.9]}));add(flame(x,2.6,-5.85,0xffb050));});
    for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(R(1.4,2.6),24),new THREE.MeshBasicMaterial({color:0xd9ccf5,transparent:true,opacity:.2,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(R(-9,9),0.04+i*0.01,R(-5.4,-4));w.add(m);}}}
const FXG={spark:null,smoke:null};
function fxBurst(at,opt){if(!V)return;opt=opt||{};const n=opt.n||14;
  FXG.spark=FXG.spark||new THREE.OctahedronGeometry(0.06,0);FXG.smoke=FXG.smoke||new THREE.IcosahedronGeometry(0.16,1);
  for(let i=0;i<n;i++){const smoke=opt.smoke&&i%2===0;const m=new THREE.Mesh(smoke?FXG.smoke:FXG.spark,new THREE.MeshBasicMaterial({color:smoke?0xf4f0ea:(opt.cols||[0xfff3a0,0xffd447,0xffffff])[i%3],transparent:true,opacity:1,depthWrite:false}));
    m.position.copy(at);const a=Math.random()*Math.PI*2,e=Math.random()*1.2,sp=(smoke?1.2:3.2)*(opt.power||1)*(0.5+Math.random());
    const v=new THREE.Vector3(Math.cos(a)*Math.cos(e)*sp,Math.sin(e)*sp+(smoke?0.6:1.5),Math.sin(a)*Math.cos(e)*sp*0.6);V.fxs.push({m,v,life:smoke?0.8:0.45,age:0,smoke,g:smoke?-0.4:6});V.scene.add(m);}}
function fxTick(dt){if(!V.fxs)return;for(let i=V.fxs.length-1;i>=0;i--){const f=V.fxs[i];f.age+=dt;const k=f.age/f.life;f.v.y-=f.g*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=dt*8;f.m.rotation.y+=dt*6;
  f.m.material.opacity=Math.max(0,1-k);f.m.scale.setScalar((f.s||1)*(f.smoke?1+k*1.8:f.keep?1:1-k*0.5));if(f.spin)f.m.material.rotation+=dt*f.spin;if(k>=1){V.scene.remove(f.m);f.m.material.dispose();V.fxs.splice(i,1);}}}
/* ---------- how each boss goes down, in 3D ----------
   Every kind falls in its own way: one topples, one melts, one is pulled up on its thread. The model is a single piece,
   so each fall is a move of the whole body plus the right kind of bits flying off it, in the colours it wears on that level. */
const FTX={};
function emoTex(ch){if(FTX[ch])return FTX[ch];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  if(ch.length===1&&/[a-z]/.test(ch)){x.fillStyle='#ffd447';x.strokeStyle='#2b2135';x.lineWidth=5;x.beginPath();x.roundRect(10,8,76,80,14);x.fill();x.stroke();x.fillStyle='#2b2135';x.font='700 60px "Andika","Baloo 2",system-ui,sans-serif';x.fillText(ch,48,50);}
  else{x.font='72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.fillText(ch,48,54);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return FTX[ch]=t;}
function fxEmo(at,list,n,o){if(!V)return;o=o||{};for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:emoTex(list[i%list.length]),transparent:true,depthWrite:false,toneMapped:false}));m.position.copy(at);m.position.x+=(Math.random()-.5)*(o.jx||.3);m.position.y+=(Math.random()-.5)*(o.jy||.3);
    const a=Math.random()*Math.PI*2,sp=(o.power||2.2)*(.55+Math.random()*.7);V.fxs.push({m,v:new THREE.Vector3(Math.cos(a)*sp,(o.up==null?2.4:o.up)*(.6+Math.random()*.7),Math.sin(a)*sp*.5),life:(o.life||1.2)*(.8+Math.random()*.4),age:0,smoke:false,g:o.g==null?5:o.g,s:o.size||.42,keep:true,spin:o.spin==null?(Math.random()-.5)*8:o.spin});V.scene.add(m);}}
function fxBits(at,cols,n,o){if(!V)return;o=o||{};FXG.shard=FXG.shard||new THREE.TetrahedronGeometry(0.11,0);for(let i=0;i<n;i++){const m=new THREE.Mesh(o.round?FXG.smoke:FXG.shard,new THREE.MeshBasicMaterial({color:cols[i%cols.length],transparent:true,depthWrite:false}));m.position.copy(at);m.position.x+=(Math.random()-.5)*(o.jx||.4);m.position.y+=(Math.random()-.5)*(o.jy||.4);
    const a=Math.random()*Math.PI*2,sp=(o.power||2.6)*(.5+Math.random()*.8);V.fxs.push({m,v:new THREE.Vector3(Math.cos(a)*sp,(o.up==null?2.6:o.up)*(.5+Math.random()*.8),Math.sin(a)*sp*.5),life:(o.life||1.1)*(.8+Math.random()*.4),age:0,smoke:!!o.puff,g:o.g==null?7:o.g,s:(o.size||1)*(.7+Math.random()*.7),keep:!o.puff});V.scene.add(m);}}
const FALL={
  ogre:{mo:'topple',dir:-1,orbit:'⭐',ev:[[1.25,'dust'],[1.28,'quake']]},
  treant:{mo:'sink',ev:[[.1,'emo',['🍃','🍂','🍃'],16,'top',{power:2.6,up:2,g:2.2,life:1.6}],[1.3,'emo',['🌱'],1,'foot',{power:0,up:1.2,g:3,life:1.2,size:.6,spin:0}]]},
  cobra:{mo:'coil',ev:[[.0,'smoke',5,'foot'],[.5,'smoke',5,'foot'],[1.0,'smoke',5,'foot']]},
  kraken:{mo:'sink',puddle:'#2a1f4a',ev:[[.05,'bits',['#2a1f4a','#4a3a7a','d'],12,'mid',{round:1,size:.8}],[.5,'emo',['🫧'],8,'foot',{power:.8,up:2.4,g:-.6,life:1.3,size:.34}]]},
  golem:{mo:'crumble',ev:[[.42,'bits',['c','d','#6f6b64'],18,'mid',{power:3,size:1.5}],[.9,'bits',['c','d','#6f6b64'],10,'foot',{power:2,up:1.2,size:1.2}],[1.0,'quake']]},
  wizard:{mo:'whirl',ev:[[.3,'bits',['#7a5fe0','#b9a6f0','#5a3fc0'],12,'mid',{round:1,puff:1,g:-.5,up:.8,power:1.2}],[.9,'emo',['✨','⭐'],10,'mid',{up:2,g:1}]]},
  knight:{mo:'topple',dir:-1,ev:[[.38,'bits',['#b8c4d0','#8fa0b0','c','#ffd447'],14,'mid',{power:3.2}],[1.2,'quake'],[1.22,'dust']]},
  robot:{mo:'short',ev:[[0,'emo',['⚡'],3,'mid',{power:1.4,up:1,life:.45}],[.3,'emo',['⚡'],3,'top',{power:1.4,up:1,life:.45}],[.6,'emo',['⚡'],3,'mid',{power:1.4,up:1,life:.45}],[.95,'smoke',8,'top'],[1.0,'emo',['🔩','⚙️'],6,'mid',{}]]},
  dragon:{mo:'rear',ev:[[.1,'bits',['#ffb347','#ff7a3a','#ffd447'],10,'top',{round:1,puff:1,g:-.8,up:1,power:1.6}],[.45,'smoke',8,'top'],[1.3,'dust'],[1.32,'quake']]},
  blank:{mo:'fade',puddle:'#ffffff',ev:[[.25,'emo','abcdefghijklmnopqrstuvwxyz'.split(''),20,'top',{power:3.0,up:3.2,g:2.4,life:1.7,size:.32}],[1.0,'emo',['✨'],8,'mid',{up:2,g:1}]]},
  boar:{mo:'roll',dir:-1,ev:[[.4,'dust'],[.9,'dust'],[1.3,'quake'],[1.3,'emo',['💫'],4,'top',{up:1.6,g:1}]]},
  mumble:{mo:'deflate',ev:[[.0,'emo',['🎵','🎶'],5,'mid',{power:3,up:2.4,g:.6,life:1.5}],[.5,'emo',['🎵','🎶'],5,'mid',{power:3,up:2.4,g:.6,life:1.5}],[.3,'bits',['#c9b8f0','#e2d8ff','#a995e0'],8,'mid',{round:1,puff:1,g:-.5,up:.6,power:1.2}]]},
  twister:{mo:'whirl',ev:[[.1,'emo',['☁️','⚡','☁️'],8,'mid',{power:3,up:1.6,g:.8}],[.7,'smoke',8,'mid']]},
  toad:{mo:'jump',ev:[[1.22,'emo',['💧'],10,'foot',{power:2.6,up:2.6}],[1.22,'quake']]},
  pot:{mo:'tip',dir:-1,ev:[[.1,'smoke',8,'top'],[.55,'bits',['c','d','#f2f2f2'],12,'top',{power:2.2,up:1.4,round:1,size:.7}],[.6,'emo',['✨'],5,'top',{}]]},
  clock:{mo:'ring',ev:[[.7,'emo',['⚙️','🔩'],9,'mid',{power:3}],[1.3,'emo',['🔔'],1,'top',{power:0,up:1.6,g:2,size:.7,spin:0}]]},
  scare:{mo:'crumble',ev:[[.8,'bits',['c','d','#f0d27a'],22,'mid',{power:3,size:.9}],[.8,'emo',['🎩'],1,'top',{power:1.2,up:3.4,size:.7}]]},
  jack:{mo:'spring',ev:[[.15,'bits',['#e2453f','#ffd447','#4fa3e0','#5fb85a','#ff9ad0'],20,'top',{power:3.4,up:3}],[1.1,'emo',['✨'],6,'top',{}]]},
  sand:{mo:'melt',ev:[[.35,'bits',['c','d','#f6e6bc'],16,'mid',{round:1,size:.6,power:2.4,up:1}],[.8,'emo',['💧'],6,'mid',{up:1.6}]]},
  alien:{mo:'beam',ev:[[.4,'emo',['✨'],8,'mid',{up:2.6,g:-.5,power:1.2}],[1.2,'emo',['✨'],6,'top',{up:2.6,g:-.5,power:1.2}]]},
  spider:{mo:'thread',ev:[[1.3,'smoke',4,'top']]},
  snowman:{mo:'melt',puddle:'#9fd4f0',ev:[[.3,'emo',['💧'],4,'mid',{power:1.4,up:1.4}],[.7,'emo',['🥕'],1,'top',{power:1.4,up:2.2,size:.5}],[.9,'emo',['💧'],5,'mid',{power:1.4,up:1.4}]]},
  ink:{mo:'melt',puddle:'#1f1f3a',ev:[[.6,'emo',['🪶'],1,'top',{power:.6,up:1.4,g:-.4,life:1.6,size:.6,spin:.6}],[1.0,'bits',['#1f1f3a','#3f3f6a','#1f1f3a'],12,'foot',{round:1,size:.7,up:1.6}]]},
  cake:{mo:'squash',ev:[[.0,'smoke',3,'top'],[.5,'emo',['🍰'],8,'mid',{power:3.2,up:2.8}],[.52,'bits',['c','d','#fff7e3','#e2453f'],14,'mid',{power:2.8}]]},
  gear:{mo:'short',ev:[[.1,'emo',['🔩','⚡'],4,'mid',{power:2.6}],[.5,'emo',['🔩','⚡'],4,'mid',{power:2.6}],[.95,'smoke',6,'top'],[1.2,'quake']]},
  scorp:{mo:'flip',ev:[[.5,'emo',['💫'],6,'top',{up:1.6,g:.6}],[.93,'quake'],[.93,'dust']]},
  planet:{mo:'whirl',up:1,ev:[[.0,'emo',['✨','⭐'],6,'mid',{power:3,g:.6}],[.6,'emo',['✨','⭐'],6,'mid',{power:3,g:.6}]]},
  trophy:{mo:'topple',dir:-1,ev:[[.85,'emo',['🥇','⭐'],9,'mid',{power:3}],[.86,'quake']]}};
function fallStart(it,info,t){const F=FALL[info.kind]||FALL.ogre,h=Math.max(.6,(it.h||1)*it.scale);it.fall={F,t0:t,c:info.c||'#ffd447',d:info.d||'#d9a400',h,cur:it.cur.clone(),scale:it.scale,done:{},orb:null,pud:null,ry:it.obj.rotation.y};
  if(F.orbit){it.fall.orb=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:emoTex(F.orbit),transparent:true,depthWrite:false,toneMapped:false}));s.scale.setScalar(.36);V.actors.add(s);return s;});}
  if(F.puddle){const m=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({color:F.puddle,transparent:true,opacity:.85,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(it.cur);m.position.y=.03;m.scale.setScalar(.01);V.actors.add(m);it.fall.pud=m;}
  if(F.mo==='beam'){const m=new THREE.Mesh(new THREE.CylinderGeometry(h*.42,h*.5,12,20,1,true),new THREE.MeshBasicMaterial({color:0xb6f09a,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.position.copy(it.cur);m.position.y=6;V.actors.add(m);it.fall.beam=m;}
  if(F.mo==='thread'){const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,14,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}));m.position.copy(it.cur);m.position.y=h+7;V.actors.add(m);it.fall.beam=m;}}
function fallPose(it,t,dt){const f=it.fall,F=f.F,d=t-f.t0,o=it.obj,h=f.h,s=f.scale,K=(a,b)=>clamp((d-a)/(b-a),0,1),sm=k=>k*k*(3-2*k),bo=k=>{const n=7.5625,q=2.75;return k<1/q?n*k*k:k<2/q?n*(k-=1.5/q)*k+.75:k<2.5/q?n*(k-=2.25/q)*k+.9375:n*(k-=2.625/q)*k+.984375;};
  const P=w=>f.cur.clone().add(new THREE.Vector3(0,w==='top'?h*.92:w==='foot'?.12:h*.5,.15)),C=l=>l.map(c=>c==='c'?f.c:c==='d'?f.d:c);
  (F.ev||[]).forEach((e,i)=>{if(d>=e[0]&&!f.done[i]){f.done[i]=1;const k=e[1];if(k==='emo')fxEmo(P(e[4]),e[2],e[3],e[5]);else if(k==='bits')fxBits(P(e[4]),C(e[2]),e[3],e[5]);else if(k==='smoke')fxBurst(P(e[3]),{n:e[2]*2,smoke:true,cols:[0xf4f0ea,0xf4f0ea,0xf4f0ea],power:.9});
      else if(k==='dust'){fxBurst(P('foot'),{n:14,smoke:true,cols:[0xe8dcc4,0xe8dcc4,0xe8dcc4],power:1.3});}else if(k==='quake')V.quake=t;}});
  o.position.copy(f.cur);o.scale.setScalar(s);o.rotation.set(0,f.ry,0);let gone=K(1.75,2.0);const mo=F.mo,dir=F.dir||1;
  if(mo==='topple'){const k=bo(K(.25,1.3));o.rotation.z=-dir*k*1.5;o.rotation.x=Math.sin(K(0,.3)*Math.PI)*-.12;if(d<.3)o.position.x+=Math.sin(d*40)*.03;}
  else if(mo==='sink'){const k=sm(K(.2,1.6));o.position.y-=k*h*1.08;o.position.x+=Math.sin(d*26)*.035*(1-k);o.rotation.z=Math.sin(d*5)*.08*(1-k);gone=K(1.6,1.7);}
  else if(mo==='coil'){const k=sm(K(0,1.5));o.rotation.y=f.ry+k*k*18;o.scale.set(s*(1+.25*Math.sin(k*Math.PI)),s*(1-.9*k),s*(1+.25*Math.sin(k*Math.PI)));gone=K(1.5,1.7);}
  else if(mo==='crumble'){const a=K(0,.42),k=sm(K(.42,1.1));o.position.x+=Math.sin(d*55)*.05*(1-k);o.scale.set(s*(1+.3*k),s*(1-.93*k),s*(1+.3*k));o.rotation.z=Math.sin(d*30)*.04*a*(1-k);gone=K(1.5,1.8);}
  else if(mo==='whirl'){const k=K(0,1.5);o.rotation.y=f.ry+k*k*30;o.scale.set(s*(1-.75*sm(k)),s*(1+.25*Math.sin(k*Math.PI)-(k>.8?(k-.8)*5:0)*1.0),s*(1-.75*sm(k)));o.position.y+=(F.up?3.2:.8)*k*k*h*.5;gone=K(1.35,1.55);}
  else if(mo==='short'){const a=K(0,.95),k=bo(K(.95,1.5));o.position.x+=(a<1?(Math.random()-.5)*.09:0);o.rotation.z=(a<1?(Math.random()-.5)*.1:0)+k*.55;o.rotation.x=k*.25;o.scale.set(s,s*(1-.18*k),s);}
  else if(mo==='rear'){const a=sm(K(0,.4)),k=bo(K(.5,1.4));o.rotation.x=-a*.35*(1-k);o.scale.set(s,s*(1+.12*a*(1-k)),s);o.rotation.z=dir*k*1.5;}
  else if(mo==='fade'){const k=sm(K(.1,1.6));o.scale.set(s*(1-.5*k),s*(1-.85*k),s*(1-.5*k));o.rotation.z=Math.sin(d*4)*.1*(1-k);o.position.y+=Math.sin(k*Math.PI)*.15;gone=K(1.5,1.75);}
  else if(mo==='roll'){const k=sm(K(.1,1.3));o.position.x+=dir*k*.7;o.position.y+=Math.abs(Math.sin(k*Math.PI*3))*.3*(1-k)+h*.42*Math.sin(Math.min(1,k*1.2)*Math.PI*.5)*.0;o.rotation.z=-dir*k*Math.PI*3.5;}
  else if(mo==='deflate'){const k=K(0,1.6);const w=1-sm(k)*.88;o.scale.set(s*w*(1+Math.sin(d*22)*.08*(1-k)),s*w*(1-Math.sin(d*22)*.08*(1-k)),s*w);o.position.x+=Math.sin(d*9)*.25*(1-k);o.position.y+=Math.sin(k*Math.PI)*.5;o.rotation.z=Math.sin(d*11)*.3*(1-k);gone=K(1.6,1.8);}
  else if(mo==='jump'){const a=K(.1,1.22),k=K(1.22,1.4);o.position.y+=Math.sin(a*Math.PI)*h*.9;o.scale.set(s*(1+.5*k),s*(1-.86*k)*(1+.15*Math.sin(a*Math.PI)),s*(1+.5*k));}
  else if(mo==='tip'){const k=bo(K(.1,.9));o.rotation.z=-dir*k*1.5;o.position.x+=Math.sin(d*45)*.03*(d<.15?1:0);}
  else if(mo==='ring'){const a=K(0,1.3),k=sm(K(1.3,1.7));o.rotation.z=Math.sin(d*32)*.2*(1-a*.3);o.rotation.y=f.ry+a*a*8;o.scale.setScalar(s*(1+.25*Math.sin(a*Math.PI))*(1-k));gone=K(1.6,1.7);}
  else if(mo==='spring'){const k=K(0,1.5),b=Math.exp(-3*k)*Math.cos(k*22);o.scale.set(s*(1-.25*b),s*(1+.6*b),s*(1-.25*b));o.rotation.z=Math.sin(k*18)*.25*Math.exp(-2.5*k);if(k>=1){o.rotation.z=.4;}}
  else if(mo==='melt'){const k=sm(K(.15,1.5));o.scale.set(s*(1+.55*k),s*(1-.94*k),s*(1+.55*k));o.rotation.z=Math.sin(d*3)*.06*(1-k);gone=K(1.6,1.8);}
  else if(mo==='beam'){const a=sm(K(0,.4)),k=K(.4,1.6);o.position.y+=k*k*9;o.scale.set(s*(1-.45*k),s*(1+.5*k),s*(1-.45*k));o.rotation.y=f.ry+k*6;o.position.x+=Math.sin(d*30)*.03;if(f.beam)f.beam.material.opacity=.42*a*(1-K(1.6,1.9));gone=K(1.5,1.6);}
  else if(mo==='thread'){const a=K(0,.4),k=K(.4,1.5);o.position.y+=k*k*8+Math.sin(a*Math.PI)*-.1;o.position.x+=Math.sin(d*7)*.25*k;o.rotation.z=Math.sin(d*7)*.35*Math.min(1,k*3);if(f.beam){f.beam.position.x=o.position.x;f.beam.material.opacity=.85*(1-K(1.5,1.8));}gone=K(1.5,1.6);}
  else if(mo==='squash'){const a=K(0,.5),k=bo(K(.5,1.0));o.scale.set(s*(1+.6*k)*(1-.06*Math.sin(a*30)),s*(1-.88*k)*(1+.1*a),s*(1+.6*k));}
  else if(mo==='flip'){const k=K(.1,.93);o.position.y+=Math.sin(k*Math.PI)*h*.7;o.rotation.z=dir*sm(k)*Math.PI;o.position.y+=k>=1?h*.75:h*.75*sm(k);const w=K(.93,1.6);o.rotation.x=Math.sin(w*20)*.12*(1-w);}
  if(gone>0){const g=1-sm(gone);o.scale.multiplyScalar(Math.max(.001,g));}
  if(f.orb){const on=d<1.25;f.orb.forEach((sp,i)=>{sp.visible=on;const a=d*7+i*2.094;sp.position.copy(f.cur);sp.position.x+=Math.cos(a)*.45*s+(-dir*bo(K(.25,1.3))*h*.6);sp.position.z+=Math.sin(a)*.3*s+.2;sp.position.y+=h*(1.02-bo(K(.25,1.3))*.75)+Math.sin(a*2)*.05;});}
  if(f.pud){const k=sm(K(.15,1.5));f.pud.scale.setScalar(Math.max(.01,k*h*.62));f.pud.material.opacity=.85*(1-K(2.2,3.2)*.5);}}

function clearActors(){if(V.fxs){V.fxs.forEach(f=>{V.scene.remove(f.m);});}V.fxs=[];while(V.actors.children.length)V.actors.remove(V.actors.children[0]);V.items=[];}
/* where a DOM fighter stands, as a point on the ground */
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),tmpV=new THREE.Vector3(),tmp2=new THREE.Vector3();
function groundAt(px,py,W,H,out){ray.setFromCamera({x:px/W*2-1,y:-(py/H*2-1)},V.camera);return ray.ray.intersectPlane(plane,out)||out.set(0,0,0);}
function pixelHeight(p,h,W,H){tmpV.copy(p).project(V.camera);tmp2.copy(p).add({x:0,y:h,z:0}).project(V.camera);return Math.abs(tmpV.y-tmp2.y)*H/2;}
function placeCamera(W,H){const a=W/H;V.camera.aspect=a;V.camera.fov=a<0.9?40:30;V.camera.updateProjectionMatrix();const d=7.5;V.camera.position.set(0,d*0.62,d*0.78);V.camera.lookAt(0,0.7,0);
  V.sun.position.set(-4,9,6);V.sun.target.position.set(0,0,0);}
/* how wide a model is, so a broad one is sized by its width and stays inside the picture */
const spanX=o=>{const b=new THREE.Box3().setFromObject(o.children[0]||o);return b.max.x-b.min.x;};
function start(arena,info){ensure();V.arena=arena;V.info=info;
  if(V.cv.parentNode!==arena)arena.prepend(V.cv);arena.classList.add('d3');buildWorld(info);clearActors();
  const add=(el,obj,kind,extra)=>{V.actors.add(obj);const it=Object.assign({el,obj,kind,base:new THREE.Vector3(),cur:new THREE.Vector3(),scale:1,anim:null,dead:false},extra);V.items.push(it);return it;};
  /* the hero, riding if he has a mount */
  /* the hero is the hand-drawn paper doll, standing in the 3D scene */
  const hg=new THREE.Group(),pd=AION?new AIHero(info.gear||{},{base:'ready'}):new PaperDoll(info.gear||{},{base:'ready'});hg.add(pd.group);
  V.hero=add(info.heroEl,hg,'hero',{paper:pd,h:pd.height});pd.ready.then(()=>{if(V.hero&&V.hero.paper===pd)V.hero.h=pd.height;});
  info.foes.forEach((f,i)=>{const m=makeMonster(f.kind,f.pal,f.boss);if(f.gold)m.traverse(o=>{if(o.isMesh&&!o.userData.outline&&o.material.color){o.material=o.material.clone();o.material.color.lerp(col('#ffd447'),0.6);o.material.emissive=col('#6a5000');}});
    add(f.el,m,'mon',{i,h:Math.max(m.userData.h,spanX(m)/1.02),boss:f.boss,fly:m.userData.fly});});
  if(info.pal){const p=makePet(info.pal,makeMonster);V.pal=add(info.pal.el,p,'pal',{h:Math.max(p.userData.h,spanX(p)/1.5)/(0.72*p.userData.size)});}else V.pal=null;
  if(!V.on){V.on=true;loop();}
  resize();}
function resize(){if(!V||!V.arena)return;const r=V.arena.getBoundingClientRect();const W=Math.max(10,r.width),H=Math.max(10,r.height);V.renderer.setSize(W,H,false);V.cv.style.width=W+'px';V.cv.style.height=H+'px';V.W=W;V.H=H;placeCamera(W,H);}
function stop(){if(!V)return;V.on=false;cancelAnimationFrame(V.raf);if(V.arena)V.arena.classList.remove('d3');if(V.cv.parentNode)V.cv.remove();clearActors();}
/* the game tells the view what just happened */
function ev(type,i,x){if(!V||!V.on)return;const t=V.clock.elapsedTime;
  if(V.hero&&V.hero.paper&&['slash','hurt','win','lose'].includes(type))V.hero.paper.play(type);
  const m=V.items.find(it=>it.kind==='mon'&&it.i===i);
  const top=it=>it.cur.clone().add(new THREE.Vector3(0,it.h*it.scale*0.55,0.2));
  if(type==='mhit'&&m){m.hit=t;m.kick=1;fxBurst(top(m),{n:12});}
  if(type==='hurt'&&V.hero){fxBurst(top(V.hero),{n:10,cols:[0xff6a5a,0xffb0a0,0xffffff],power:0.8});}
  if(type==='matk'&&m){m.atk=t;}
  if(type==='mdie'&&m&&x&&x.kind){m.dead=true;m.deadAt=t;m.big=true;try{fallStart(m,x,t);}catch(e){console.warn(e);m.fall=null;}if(m.fall)return;}
  if(type==='mdie'&&m){m.dead=true;m.deadAt=t;m.big=!!x;setTimeout(()=>{if(V&&V.on&&m.obj.parent)fxBurst(top(m),{n:x?26:16,smoke:true,power:x?1.4:1});},x?900:350);}
}
function heroPose(it,t){const J=it.J;let P=Object.assign({},REST);const br=Math.sin(t*2.1);
  P=addP(P,{spine:[0.02*br,0,0],chest:[0.015*br,0,0],shL:[0,0,-0.03*br],shR:[0,0,0.03*br],neck:[-0.12,0,0],head:[-0.14-0.02*br,0.25+Math.sin(t*0.6)*0.08,0]});let y=0.008*br;
  if(it.mount)P=Object.assign(P,RIDE);
  const a=it.anim;if(a){const e=t-a.t0;
    if(a.n==='slash'){const k=clamp(e/0.42,0,1);const S=sampleKeys(SLASH,0.25+k*0.75,REST);for(const q in S)if(!it.mount||!/^(hp|kn|an)/.test(q))P[q]=S[q];if(k>=1)it.anim=null;}
    if(a.n==='hurt'){const k=clamp(e/0.6,0,1),s=Math.sin(Math.PI*k);P=addP(P,{spine:[-0.35*s,0,0.1*s],chest:[-0.2*s,0,0],head:[-0.3*s,0,0],shL:[-0.6*s,0,-0.5*s],shR:[-0.4*s,0,0.6*s],knL:[0.3*s,0,0],knR:[0.3*s,0,0]});if(k>=1)it.anim=null;}
    if(a.n==='win'){const k=clamp(e/1.4,0,1),j=Math.sin(Math.PI*clamp(k/0.45,0,1));P=addP(P,{shR:[-2.9*Math.min(1,k*3),0,0.2],shL:[-0.3,0,-1.2*Math.min(1,k*3)],spine:[-0.1*j,0,0],head:[-0.2,0,0]});y+=it.mount?0:j*0.45;}
    if(a.n==='lose'){const k=clamp(e/0.9,0,1);P=addP(P,{spine:[0.6*k,0,0],head:[0.4*k,0,0],knL:[1.2*k,0,0],knR:[1.2*k,0,0],hpL:[-0.6*k,0,0],hpR:[-0.6*k,0,0],shL:[0.3*k,0,0],shR:[0.3*k,0,0]});y-=0.35*k;}}
  setPose(J,P);it.yOff=y;
  if(J.scarfTail)J.scarfTail.rotation.x=0.3+Math.sin(t*3)*0.1+(a&&a.n==='slash'?0.8:0);if(J.cape)J.cape.rotation.x=0.15+Math.sin(t*2)*0.05+(a&&a.n==='slash'?0.4:0);
  if(J.wings)J.wings.forEach((w,i)=>w.rotation.y=(i?-1:1)*(0.5+Math.sin(t*3)*0.15));
  const bl=(t%4)>3.85?0.1:1;J.eyes.forEach(e=>e.scale.y=bl);}
function loop(){if(!V.on)return;V.raf=requestAnimationFrame(loop);const dt=Math.min(0.05,V.clock.getDelta()),t=V.clock.elapsedTime;V.frame++;
  if(!V.W)resize();const ar=V.arena.getBoundingClientRect();
  for(const it of V.items){if(it.fall){fallPose(it,t,dt);continue;}if(!it.el||!it.el.isConnected)continue;const r=it.el.getBoundingClientRect();if(!r.width)continue;
    /* stand on the ground under the middle of the 2D picture, as tall as the picture */
    const fx=r.left-ar.left+r.width*0.5,fy=r.top-ar.top+r.height*(it.kind==='hero'?0.95:0.93);groundAt(fx,fy,V.W,V.H,it.base);
    if(it.fly)it.base.y=0;
    it.cur.lerp(it.base,it.cur.lengthSq()?0.35:1);
    const want=r.height*(it.kind==='hero'?0.86:0.8),ph=pixelHeight(it.cur,it.h,V.W,V.H)||1;it.scale=lerp(it.scale,clamp(want/ph,0.2,4),0.3);
    const o=it.obj;o.position.copy(it.cur);o.scale.setScalar(it.scale);
    if(it.kind==='hero'){const tg=V.items.find(q=>q.kind==='mon'&&!q.dead);it.paper.update(t,dt,false,!tg||tg.cur.x>=it.cur.x-0.2?1:-1,V.camera);}
    else{const u=o.userData;const st={frame:V.frame,squash:0,busy:false};const hk=t-(it.hit||-9);st.squash=hk<0.45?Math.sin(Math.PI*hk/0.45):0;
      if(u.J){const L=t-(it.atk||-9);if(L<0.7){st.busy=true;u.J.shR.rotation.x=-0.5-2.2*Math.sin(Math.PI*Math.min(1,L/0.4));u.J.spine.rotation.x=0.05+0.3*Math.sin(Math.PI*L/0.7);}}
      if(u.glb){const L=t-(it.atk||-9);st.atk=L<0.6?Math.sin(Math.PI*Math.min(1,L/0.6)):0;st.fast=L<0.6;st.phase=it.i*1.3;}
      u.update&&u.update(t,st);if(u.eyes)u.eyes.forEach(e=>e.scale.y=(t%3.3)>3.18?0.15:1);
      if(it.kick>0.01&&V.hero){const d=it.cur.clone().sub(V.hero.cur);d.y=0;d.normalize();o.position.addScaledVector(d,it.kick*0.35*it.scale);it.kick*=Math.pow(0.0005,dt);}
      if(hk<0.14){if(!it.flash){it.flash=new THREE.Mesh(new THREE.SphereGeometry(0.5,16,12),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false}));o.add(it.flash);it.flash.position.y=(it.h||1)*0.5;it.flash.scale.setScalar((it.h||1)*1.1);}it.flash.material.opacity=0.55*(1-hk/0.14);}else if(it.flash)it.flash.material.opacity=0;
      o.rotation.y=(it.kind==='pal'?0.5:(V.hero?Math.atan2(V.hero.cur.x-it.cur.x,V.hero.cur.z-it.cur.z)*0.4:-0.4))+(hk<0.3?Math.sin(Math.PI*hk/0.3)*0.4:0);
      if(it.dead){const d=t-it.deadAt;const k=clamp(d/(it.big?1.4:0.7),0,1);o.scale.setScalar(it.scale*Math.max(0.01,1-ease.in(k)));o.rotation.y+=k*(it.big?12:8);o.position.y+=Math.sin(Math.PI*k)*0.4*it.scale;}}}
  V.scene.position.y=V.quake&&t-V.quake<.45?Math.sin((t-V.quake)*70)*.07*(1-(t-V.quake)/.45):0;
  fxTick(dt);{const tt=V.clock.elapsedTime;V.world.traverse(o=>{if(o.userData.flick!==undefined){const k=1+Math.sin(tt*14+o.userData.flick)*0.12;o.scale.set(k,1.6*k,k);}else if(o.userData.bob){o.position.y=Math.sin(tt*1.3)*0.08;o.rotation.z=Math.sin(tt)*0.05;}});}
  /* sun and shadows follow the fighters */
  V.renderer.render(V.scene,V.camera);}
addEventListener('resize',()=>{if(V&&V.on)setTimeout(resize,50);});
window.B3D={start,stop,ev,resize,makeHero,makeMonster,makeMount,KIND,THREE,preload};
export {weapon,shield,headgear,start,stop,ev,makeHero,makeMonster,makeMount,KIND,THREE,toon,mesh,cyl,cone,sph,box,joint,setPose,REST,RIDE,lookUp,envFor};

/* for tests: which fighters are falling, and how */
export const _falls=()=>V&&V.items?V.items.filter(i=>i.fall).map(i=>i.fall.F.mo):[];
