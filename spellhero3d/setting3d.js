/* 咒語勇者3D — each level of the map is a place in the story, and walls lead the hero from land to land in a set order.
   Level 1 open fields and hedges, Level 2 the castle walls and gatehouses, Level 3 inside the Blank King's castle,
   Level 4 the harbour islands joined by bridges, Level 5 the misty cliff fort, Level 6 the Fog King's palace and bedchamber.
   A gate opens when the boss of a land next to it has been beaten (the rule lives in the game; this file only draws it). */
import * as THREE from './three.module.min.js';
import {toon,mesh,cyl,cone,sph,box} from './battle3d.js';
import {raw as rawModel} from './models.js';
const U=27,TAU=Math.PI*2,col=c=>new THREE.Color(c);
const GREY=new THREE.Color(0x9a9aa2);

export const SETTINGS=[
  {key:'field',wall:'hedge',sky:0xbfe3ff,fog:[22,46],hemi:[0xffffff,0x6a8a50,0.7],sun:[0xfff1d6,2.3],rim:'rock'},
  {key:'walls',wall:'stone',sky:0xf2c49c,fog:[26,62],hemi:[0xfff0e0,0x7a7a60,0.7],sun:[0xffe0b0,2.2],rim:'rock',road:0x9a8f80,castle:true},
  {key:'castle',wall:'inner',sky:0x2a2030,fog:[20,44],hemi:[0xffe6c8,0x5a4a40,0.85],sun:[0xffe2b8,1.6],rim:'wall',indoor:true,floor:0xcfc3ad,road:0x9e2f35,trim:0xd9b04a,banner:0xc23f3f,throne:true},
  {key:'isles',wall:'water',sky:0xaee0ff,fog:[26,56],hemi:[0xffffff,0x5a8aa0,0.75],sun:[0xfff6e0,2.4],rim:'sea',road:0xd8c08a,band:30},
  {key:'fort',wall:'palisade',sky:0xb8a8c8,fog:[12,34],hemi:[0xe8e0ff,0x5a5a6a,0.65],sun:[0xe8dcff,1.7],rim:'rock',road:0x8a7a68},
  {key:'palace',wall:'royal',sky:0x241a38,fog:[20,44],hemi:[0xf0e0ff,0x4a3a5a,0.85],sun:[0xffe2f0,1.5],rim:'wall',indoor:true,floor:0x9a8fb0,road:0x5b3a86,trim:0xe0b84a,banner:0x8a2a5a,bed:true}];
export const settingOf=w=>SETTINGS[Math.max(0,Math.min(5,w|0))];

/* props indoors become things that belong in a castle; the land keeps its colours */
const INDOOR={tree:'pottree',fruit:'pottree',pine:'pottree',snowpine:'pottree',palm:'pottree',acacia:'pottree',cactus:'pottree',umbrella:'pottree',
  bush:'potbush',drybush:'potbush',reed:'potbush',rock:'barrel',stump:'barrel',hay:'barrel',fence:'crate',lamp:'torchstand',flag:'torchstand',dish:'torchstand',
  barn:'stall',house:'stall',building:'stall',tower:'pillar'};
export function propKind(st,k){return st.indoor?(INDOOR[k]||k):k;}
/* extra part lists for the indoor props, same format as mapview's partsFor */
export function extraParts(k,leaf,r,p){
  switch(k){
    case 'pottree':p('cyl',0xb5653a,0,0.22,0,0.3,0.44,0.3);p('cyl',0x6b4a2e,0,0.46,0,0.27,0.04,0.27);p('trunk',0x8a5a2b,0,0.8,0,0.6,0.7,0.6);p('ball',leaf,0,1.35,0,0.5,0.48,0.5);p('ball',leaf,0.22,1.15,0.1,0.32,0.3,0.32);return true;
    case 'potbush':p('cyl',0xb5653a,0,0.16,0,0.24,0.32,0.24);p('ball',leaf,0,0.45,0,0.34,0.26,0.34);return true;
    case 'barrel':p('cyl',0x9a6a3a,0,0.35,0,0.3,0.7,0.3);p('cyl',0x5a5a5a,0,0.15,0,0.31,0.05,0.31);p('cyl',0x5a5a5a,0,0.55,0,0.31,0.05,0.31);if(r()<0.5){p('box',0xb08050,0.55,0.22,0.1,0.44,0.44,0.44,0,r()*2,0);}return true;
    case 'crate':p('box',0xb08050,0,0.25,0,0.5,0.5,0.5);p('box',0x8a5a30,0,0.25,0.255,0.52,0.06,0.02);p('box',0xb08050,0.5,0.2,0.1,0.4,0.4,0.4,0,0.5,0);return true;
    case 'torchstand':p('cyl',0x3a3438,0,0.6,0,0.05,1.2,0.05);p('cyl',0x3a3438,0,0.05,0,0.25,0.1,0.25);p('cyl',0x5a4a3a,0,1.22,0,0.12,0.12,0.08);p('sph',0xffc04a,0,1.36,0,0.12,0.18,0.12);return true;
    case 'stall':p('box',0x8a5a30,0,0.45,0,2.0,0.08,1.1);[[-0.9,-0.45],[0.9,-0.45],[-0.9,0.45],[0.9,0.45]].forEach(([x,z])=>p('box',0x6b4426,x,0.22,z,0.08,0.44,0.08));
      p('box',leaf,0,0.5,0,2.04,0.04,1.14);for(let i=0;i<5;i++)p('sph',[0xe2453f,0xffd447,0x7fb8e0,0x9fe08a,0xf0a0c0][i],-0.7+i*0.35,0.6,(r()-0.5)*0.5,0.13,0.11,0.13);
      [-0.9,0.9].forEach(x=>p('box',0x6b4426,x,1.0,-0.5,0.06,1.1,0.06));p('box',0xc23f3f,0,1.55,-0.45,2.1,0.06,0.5,0.35,0,0);return true;
    case 'pillar':p('cyl',0xe0d6c2,0,1.3,0,0.35,2.6,0.35);p('box',0xc9bca4,0,0.1,0,0.9,0.2,0.9);p('box',0xc9bca4,0,2.65,0,0.9,0.2,0.9);return true;}
  return false;}

/* a small tiled stone floor texture, made once */
let FLOOR=null;function floorTex(){if(FLOOR)return FLOOR;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#7a7468';x.fillRect(0,0,256,256);
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=200+Math.floor(r()*40);x.fillStyle='rgb('+v+','+(v-4)+','+(v-12)+')';x.fillRect(i*64+3,j*64+3,58,58);
    x.fillStyle='rgba(255,255,255,.12)';x.fillRect(i*64+3,j*64+3,58,6);x.fillStyle='rgba(0,0,0,.10)';x.fillRect(i*64+3,j*64+55,58,6);
    for(let k=0;k<6;k++){x.fillStyle='rgba(90,80,70,'+(0.08+r()*0.1)+')';x.beginPath();x.arc(i*64+8+r()*48,j*64+8+r()*48,2+r()*5,0,TAU);x.fill();}}
  FLOOR=new THREE.CanvasTexture(c);FLOOR.wrapS=FLOOR.wrapT=THREE.RepeatWrapping;FLOOR.colorSpace=THREE.SRGBColorSpace;return FLOOR;}
export function floorMat(st,tint,dull){const t=floorTex().clone();t.needsUpdate=true;t.repeat.set(7,7);let c=col(st.floor).lerp(col(tint),0.28);if(dull)c.lerp(GREY,0.5);
  return new THREE.MeshStandardMaterial({color:c,map:t,roughness:0.75,metalness:0.02});}

/* ---------- walls: one module per unit of length, laid along local x; vertical boundaries turn them a quarter round ---------- */
function wallModule(kind,i,st,p){
  switch(kind){
    case 'hedge':p('box',0x3f8a3f,0,0.55,0,1.04,1.1,0.8);p('ball',i%2?0x4f9a48:0x48923f,0,1.08,0,0.56,0.34,0.44);if(i%3===0)p('sph',0xf2c0d0,0.2,0.9,0.42,0.07,0.07,0.07);if(i%4===1)p('sph',0xffffff,-0.25,0.7,-0.42,0.07,0.07,0.07);break;
    case 'stone':p('box',i%2?0xaaa49b:0xa29c93,0,0.9,0,1.03,1.8,0.85);p('box',0x8f8a82,0,0.55,0,1.05,0.05,0.88);p('box',0x8f8a82,0,1.2,0,1.05,0.05,0.88);if(i%2===0)p('box',0xb5afa6,0,1.98,0,0.5,0.36,0.85);break;
    case 'inner':case 'royal':{const R=kind==='royal';p('box',R?0x7a6a96:0xd9cdb4,0,1.2,0,1.03,2.4,0.7);p('box',R?0x4a3a62:0x9a8f7a,0,0.13,0,1.05,0.26,0.76);p('box',R?st.trim:0x6b4a2e,0,2.44,0,1.06,0.12,0.78);
      if(i%4===2){[0.37,-0.37].forEach(z=>{p('box',st.banner,0,1.5,z,0.5,1.1,0.03);p('box',st.trim,0,2.08,z,0.56,0.06,0.04);p('pyr',st.banner,0,0.88,z,0.25,0.18,0.02,Math.PI,0,0);});}
      if(R&&i%4===0)[0.37,-0.37].forEach(z=>p('box',0x9a2a4a,0,1.25,z,0.9,2.2,0.04));
      if(i%4===0)[0.4,-0.4].forEach(z=>{p('box',0x4a3a30,0,1.55,z*1.02,0.08,0.26,0.1);});break;}
    case 'palisade':for(let k=0;k<3;k++){const x=(k-1)*0.34,h=1.7+((i*3+k)%4)*0.12;p('cyl',k%2?0x6b4a2e:0x7a5636,x,h/2,0,0.17,h,0.17);p('cone',0x5a3a22,x,h+0.15,0,0.17,0.3,0.17);}
      p('box',0x4a3020,0,1.15,0.2,1.04,0.12,0.06);p('box',0x4a3020,0,0.5,0.2,1.04,0.12,0.06);if(i%3===0)p('rock',0x8a8690,0.2,0.15,0.42,0.3,0.22,0.25);break;}}
function postModule(kind,st,p){
  switch(kind){case 'hedge':p('ball',0x3f8a3f,0,0.8,0,0.65,0.85,0.65);break;
    case 'stone':p('cyl',0xb0aaa0,0,1.4,0,0.75,2.8,0.75);p('cone',0x6a4a8a,0,3.3,0,0.95,1.0,0.95);p('box',0x2b2135,0,1.9,0.74,0.18,0.4,0.04);break;
    case 'inner':case 'royal':p('box',kind==='royal'?0x6a5a86:0xcabea6,0,1.35,0,1.0,2.7,1.0);p('box',st.trim,0,2.75,0,1.08,0.14,1.08);break;
    case 'palisade':p('cyl',0x5a3a22,0,1.2,0,0.35,2.4,0.35);p('cone',0x4a3020,0,2.55,0,0.35,0.4,0.35);p('sph',0xffb050,0,2.0,0.36,0.1,0.14,0.1);break;}}

/* gate kinds by wall kind */
function makeGate(kind,st,lockSprite){
  const g=new THREE.Group(),doors=[],parts={};g.userData={t:0};
  const door=(c,trim,side)=>{const pv=new THREE.Group();pv.position.set(side*1.15,0,0);const d=mesh(box(1.12,kind==='hedge'?0.95:2.1,0.12),c,{size:.5,pos:[-side*0.56,kind==='hedge'?0.55:1.05,0]});pv.add(d);
    if(trim)pv.add(mesh(box(1.14,0.08,0.14),trim,{out:false,pos:[-side*0.56,kind==='hedge'?0.85:1.8,0]}));if(trim)pv.add(mesh(box(1.14,0.08,0.14),trim,{out:false,pos:[-side*0.56,0.35,0]}));
    pv.add(mesh(sph(0.06,10,8),0xffd447,{out:false,pos:[-side*0.95,kind==='hedge'?0.6:1.0,0.08]}));g.add(pv);doors.push([pv,side]);};
  if(kind==='hedge'){[-1.25,1.25].forEach(x=>g.add(mesh(cyl(0.1,0.12,1.9,10),0x8a5a2b,{size:.1,pos:[x,0.95,0]})));
    const ar=mesh(new THREE.TorusGeometry(1.25,0.12,8,24,Math.PI),0x4f9a48,{size:.3,pos:[0,1.85,0]});g.add(ar);for(let i=0;i<7;i++){const a=i/6*Math.PI;g.add(mesh(sph(0.16,10,8),[0xf2c0d0,0xffffff,0xf0d27a][i%3],{out:false,pos:[Math.cos(a)*1.25,1.85+Math.sin(a)*1.25,0.12]}));}
    door(0xc8955a,0x8a5a2b,-1);door(0xc8955a,0x8a5a2b,1);}
  else if(kind==='stone'){[-1.75,1.75].forEach(x=>{g.add(mesh(cyl(0.7,0.75,3.4,16),0xb0aaa0,{size:.7,pos:[x,1.7,0]}));g.add(mesh(cone(0.9,1.1,16),0x6a4a8a,{size:.9,pos:[x,3.95,0]}));g.add(mesh(cyl(0.03,0.03,0.8,6),0xdfe7ee,{out:false,pos:[x,4.8,0]}));g.add(mesh(box(0.5,0.3,0.02),0xc23f3f,{out:false,pos:[x+0.25,5.0,0]}));});
    g.add(mesh(box(2.6,0.7,1.0),0xa29c93,{size:1,pos:[0,2.75,0]}));for(let i=0;i<3;i++)g.add(mesh(box(0.4,0.35,1.0),0xb5afa6,{size:.4,pos:[-0.8+i*0.8,3.27,0]}));
    const pc=new THREE.Group();for(let i=0;i<6;i++)pc.add(mesh(box(0.06,2.3,0.06),0x3a3438,{out:false,pos:[-1.0+i*0.4,1.15,0]}));for(let j=0;j<5;j++)pc.add(mesh(box(2.2,0.06,0.06),0x3a3438,{out:false,pos:[0,0.25+j*0.48,0]}));
    for(let i=0;i<6;i++)pc.add(mesh(cone(0.05,0.18,4),0x3a3438,{out:false,pos:[-1.0+i*0.4,-0.05,0],rot:[Math.PI,0,0]}));g.add(pc);parts.port=pc;}
  else if(kind==='inner'||kind==='royal'){const R=kind==='royal',sc=R?0x6a5a86:0xcabea6;[-1.6,1.6].forEach(x=>g.add(mesh(box(0.9,2.9,1.0),sc,{size:.9,pos:[x,1.45,0]})));
    g.add(mesh(box(4.1,0.6,1.0),sc,{size:1,pos:[0,2.75,0]}));g.add(mesh(box(4.2,0.12,1.06),st.trim,{out:false,pos:[0,3.1,0]}));
    if(R)g.add(mesh(new THREE.TorusGeometry(0.4,0.08,8,20),st.trim,{out:false,pos:[0,2.75,0.52]}));else g.add(mesh(box(0.7,0.4,0.05),st.banner,{out:false,pos:[0,2.75,0.52]}));
    [-1.6,1.6].forEach(x=>[0.55,-0.55].forEach(z=>{g.add(mesh(box(0.08,0.3,0.12),0x4a3a30,{out:false,pos:[x,1.9,z]}));const f=new THREE.Mesh(sph(0.1,10,8),new THREE.MeshBasicMaterial({color:0xffc050}));f.scale.y=1.5;f.position.set(x,2.12,z);g.add(f);}));
    door(R?0x7a2a3a:0x8a5a30,R?st.trim:0x4a3a30,-1);door(R?0x7a2a3a:0x8a5a30,R?st.trim:0x4a3a30,1);}
  else if(kind==='palisade'){[-1.45,1.45].forEach(x=>{g.add(mesh(cyl(0.38,0.42,3.2,12),0x5a3a22,{size:.4,pos:[x,1.6,0]}));g.add(mesh(cone(0.42,0.6,12),0x4a3020,{size:.4,pos:[x,3.5,0]}));
      g.add(mesh(cyl(0.05,0.05,0.5,6),0x3a2a1a,{out:false,pos:[x,2.4,0.45]}));const f=new THREE.Mesh(sph(0.12,10,8),new THREE.MeshBasicMaterial({color:0xffb050}));f.scale.y=1.5;f.position.set(x,2.72,0.45);g.add(f);});
    g.add(mesh(box(3.3,0.25,0.3),0x4a3020,{size:.3,pos:[0,2.9,0]}));door(0x6b4a2e,0x3a2a1a,-1);door(0x6b4a2e,0x3a2a1a,1);}
  else if(kind==='water'){/* a bridge across the channel: the middle planks come in when the gate opens */
    const deck=new THREE.Group(),mid=new THREE.Group();for(let i=0;i<10;i++){const z=-1.8+i*0.4,pl=mesh(box(2.1,0.1,0.34),i%2?0xb08050:0xa07040,{size:.3,pos:[0,0.28,z]});(i>=2&&i<=7?mid:deck).add(pl);}
    [-1.0,1.0].forEach(x=>[-1.9,1.9].forEach(z=>deck.add(mesh(cyl(0.08,0.08,0.9,8),0x6b4a2e,{size:.08,pos:[x,0.45,z]}))));
    [-1.0,1.0].forEach(x=>{const rp=mesh(box(0.04,0.04,3.8),0xd9c08a,{out:false,pos:[x,0.85,0]});mid.add(rp);});
    [-1.9,1.9].forEach(z=>deck.add(mesh(box(2.2,0.14,0.5),0x8a6a44,{size:.3,pos:[0,0.18,z]})));g.add(deck,mid);parts.mid=mid;}
  if(lockSprite){lockSprite.position.set(0,kind==='water'?2.0:3.9,0);g.add(lockSprite);parts.lock=lockSprite;}
  g.userData.apply=t=>{g.userData.t=t;doors.forEach(([pv,side])=>pv.rotation.y=side*t*1.35);if(parts.port)parts.port.position.y=t*2.15;
    if(parts.mid){parts.mid.children.forEach((m,i)=>{m.position.y=(1-t)*(-1.2-i*0.05);m.visible=t>0.02;});}if(parts.lock)parts.lock.visible=t<0.5;};
  return g;}

/* ---------- the whole setting for one level ---------- */
const PREV=new Map();
export function buildSetting(W,stat,{Batch,sprite,leafOf}){
  const st=settingOf(W.w),links=W.links||[],gates=[],ZS=560,band=(st.band||16)/U,WW=W.WW/U,WH=W.WH/U;
  const linkOf=(a,b)=>links.find(l=>(l.a===a&&l.b===b)||(l.a===b&&l.b===a));
  const batch=new Batch(),flames=[];const wk=st.wall;
  const lay=(vert,B,s0,s1)=>{const L=(s1-s0)/U,n=Math.max(1,Math.round(L));for(let i=0;i<n;i++){const s=s0/U+(i+0.5)*L/n,P=[];
      wallModule(wk,i+Math.round(s0/U),st,(g,c,x,y,z,sx,sy,sz,rx,ry,rz)=>P.push([g,c,x*L/n,y,z,sx*L/n,sy,sz,rx||0,ry||0,rz||0]));
      if((wk==='inner'||wk==='royal')&&(i+Math.round(s0/U))%4===0)[0.43,-0.43].forEach(z=>flames.push(vert?[B/U+z,1.72,s]:[s,1.72,B/U+z]));
      batch.add(P,vert?B/U:s,vert?s:B/U,1,vert?Math.PI/2:0,false);}};
  const post=(x,z)=>{const P=[];postModule(wk,st,(g,c,px,py,pz,sx,sy,sz,rx,ry,rz)=>P.push([g,c,px,py,pz,sx,sy,sz,rx||0,ry||0,rz||0]));if(P.length)batch.add(P,x,z,1,0,false);};
  const water=(cx,cz,w,d)=>{const sand=new THREE.Mesh(new THREE.PlaneGeometry(w+(w>d?0:0.9),d+(w>d?0.9:0)),toon(col(0xe3cf9a)));sand.rotation.x=-Math.PI/2;sand.position.set(cx,0.03,cz);sand.receiveShadow=true;stat.add(sand);
    const wt=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({color:0x3f9fd0,roughness:0.08,metalness:0.1,transparent:true,opacity:.92}));wt.rotation.x=-Math.PI/2;wt.position.set(cx,0.045,cz);stat.add(wt);};
  /* the twelve inside edges between lands */
  for(const vert of [true,false])for(const B of [ZS,2*ZS])for(let r=0;r<3;r++){
    const a=vert?r*3+B/ZS-1:(B/ZS-1)*3+r,b=vert?a+1:a+3,l=linkOf(a,b),s0=r*ZS,s1=(r+1)*ZS,GAP=46;
    if(wk==='water'){const c=(s0+s1)/2/U;vert?water(B/U,c,band*2,ZS/U):water(c,B/U,ZS/U,band*2);}
    else if(l){lay(vert,B,s0+(r===0?0:14),l.g-GAP-6);lay(vert,B,l.g+GAP+6,s1-(r===2?0:14));}
    else lay(vert,B,s0+(r===0?0:14),s1-(r===2?0:14));
    if(l){const id=W.w+':'+Math.min(a,b)+'-'+Math.max(a,b),lk=sprite('🔒👑',2.4,'bold 60px'),gt=makeGate(wk,st,lk);gt.position.set(vert?B/U:l.g/U,0,vert?l.g/U:B/U);gt.rotation.y=vert?Math.PI/2:0;
      const was=PREV.get(id);const t0=l.open?(was===false?0:1):0;gt.userData.apply(t0);gt.userData.open=l.open;gt.userData.delay=was===false&&l.open?0.8:0;PREV.set(id,l.open);stat.add(gt);gates.push(gt);}}
  /* where four lands meet */
  for(const x of [ZS,2*ZS])for(const y of [ZS,2*ZS]){if(wk==='water'){water(x/U,y/U,band*2,band*2);}else post(x/U,y/U);}
  /* the outer edge: walls indoors, sea round the islands */
  if(st.rim==='wall'){for(const [vert,B] of [[true,-12],[true,W.WW+12],[false,-12],[false,W.WH+12]])lay(vert,B,-12,(vert?W.WH:W.WW)+12);
    [[-0.3,-0.3],[WW+0.3,-0.3],[-0.3,WH+0.3],[WW+0.3,WH+0.3]].forEach(([x,z])=>post(x,z));}
  if(st.rim==='sea'){const sea=new THREE.Mesh(new THREE.PlaneGeometry(WW+80,WH+80),new THREE.MeshStandardMaterial({color:0x3a96c8,roughness:0.1,metalness:0.1}));sea.rotation.x=-Math.PI/2;sea.position.set(WW/2,-0.01,WH/2);stat.add(sea);
    [[WW/2,-0.6,WW+1.6,1.4],[WW/2,WH+0.6,WW+1.6,1.4],[-0.6,WH/2,1.4,WH],[WW+0.6,WH/2,1.4,WH]].forEach(([x,z,w,d])=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(w,d),toon(col(0xe8d6a0)));s.rotation.x=-Math.PI/2;s.position.set(x,0.01,z);s.receiveShadow=true;stat.add(s);});
    /* a lighthouse and a few boats out at sea */
    const lh=new THREE.Group();lh.add(mesh(cyl(0.7,0.95,4.2,16),0xffffff,{size:.8,pos:[0,2.1,0]}));[0.8,2.2,3.6].forEach(y=>lh.add(mesh(cyl(0.86-y*0.04,0.88-y*0.04,0.4,16),0xe2453f,{out:false,pos:[0,y,0]})));
    lh.add(mesh(cyl(0.5,0.5,0.6,12),0xfff3a0,{pos:[0,4.5,0],mat:{emissive:0xffe080,emissiveIntensity:0.8}}));lh.add(mesh(cone(0.65,0.6,12),0xe2453f,{pos:[0,5.1,0]}));lh.position.set(-3,0,-3);stat.add(lh);
    [[WW+4,8],[-4,WH-6],[WW*0.6,-4],[WW+5,WH-10]].forEach(([x,z],i)=>{const b=new THREE.Group();b.add(mesh(box(1.6,0.4,0.7),0x9a5a30,{pos:[0,0.2,0]}));b.add(mesh(cyl(0.04,0.04,1.8,6),0x6b4a2e,{pos:[0,1.1,0]}));b.add(mesh(new THREE.ConeGeometry(0.6,1.4,3),0xffffff,{pos:[0.25,1.2,0],rot:[0,0,-0.1]}));b.position.set(x,0,z);b.rotation.y=i;b.userData.boat=i;stat.add(b);gates.push(b);});}
  batch.build(stat);
  if(flames.length){const fm=new THREE.InstancedMesh(new THREE.SphereGeometry(0.1,8,6),new THREE.MeshBasicMaterial({color:0xffc050}),flames.length),d=new THREE.Object3D();
    flames.forEach(([x,y,z],i)=>{d.position.set(x,y,z);d.scale.set(1,1.6,1);d.updateMatrix();fm.setMatrixAt(i,d.matrix);});stat.add(fm);}
  /* Level 2: the castle waits beyond the north edge */
  if(st.castle){const c=new THREE.Group(),S=0x9e988e;c.add(mesh(box(18,4.5,3),S,{size:3,pos:[0,2.25,0]}));for(let i=0;i<9;i++)c.add(mesh(box(1,0.8,3),0xaaa49b,{size:1,pos:[-8+i*2,4.9,0]}));
    [-9.5,9.5,-4,4].forEach((x,i)=>{const h=i<2?7:5.5;c.add(mesh(cyl(1.4,1.5,h,16),0xb0aaa0,{size:1.4,pos:[x,h/2,i<2?0:-2]}));c.add(mesh(cone(1.8,2.6,16),0x6a4a8a,{size:1.8,pos:[x,h+1.3,i<2?0:-2]}));});
    c.add(mesh(box(6,9,5),0xb5afa6,{size:3,pos:[0,4.5,-4]}));c.add(mesh(cone(3.6,4,4),0x5a3a7a,{size:3,pos:[0,11,-4],rot:[0,Math.PI/4,0]}));c.add(mesh(box(2.4,3,0.2),0x2b2135,{out:false,pos:[0,1.5,1.55]}));
    c.add(mesh(cyl(0.05,0.05,2,6),0xdfe7ee,{out:false,pos:[0,14,-4]}));c.add(mesh(box(1.2,0.7,0.03),0xc23f3f,{out:false,pos:[0.6,14.6,-4]}));c.position.set(WW/2,0,-9);stat.add(c);}
  /* Level 3: the Blank King's throne in the last land; Level 6: the Fog King's bedchamber */
  const last=W.zones[8],lair=last&&last.lair;
  if(lair&&(st.throne||st.bed)){const x=lair.x/U,z=lair.y/U,th=new THREE.Group();
    th.add(mesh(box(3.4,0.3,2.4),st.trim,{size:1,pos:[0,0.15,0]}));th.add(mesh(box(1.4,0.9,1.1),st.banner,{size:.6,pos:[0,0.75,-0.4]}));th.add(mesh(box(1.5,2.4,0.3),st.banner,{size:.6,pos:[0,1.5,-0.95]}));
    th.add(mesh(box(1.6,0.2,0.4),st.trim,{out:false,pos:[0,2.75,-0.95]}));[-0.75,0.75].forEach(xx=>th.add(mesh(sph(0.16,12,10),st.trim,{out:false,pos:[xx,2.85,-0.95]})));
    th.position.set(x+0.2,0,z-3.4);
    /* the ComfyUI throne, when there is one, stands in for the built one */
    const ai=rawModel('throne');if(ai){while(th.children.length)th.remove(th.children[0]);const t2=ai.clone(true);const bb=new THREE.Box3().setFromObject(t2);t2.scale.setScalar(2.6/Math.max(0.01,bb.max.y-bb.min.y));t2.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();if(st.bed)o.material.color=new THREE.Color(0.85,0.75,1);}});th.add(t2);}
    stat.add(th);
    const cp=new THREE.Mesh(new THREE.PlaneGeometry(2.4,7),toon(col(st.road)));cp.rotation.x=-Math.PI/2;cp.position.set(x,0.03,z+0.5);stat.add(cp);
    [-1,1].forEach(s=>[0,1].forEach(k=>{const pl=mesh(cyl(0.32,0.36,3,14),st.indoor&&st.bed?0x7a6a96:0xe0d6c2,{size:.35,pos:[x+s*3.0,1.5,z-2.8-k*2.6]});stat.add(pl);}));
    if(st.bed){const bd=new THREE.Group();bd.add(mesh(box(2.4,0.6,3.2),0x5a3a7a,{size:1,pos:[0,0.3,0]}));bd.add(mesh(box(2.3,0.25,3.0),0xf0e8ff,{size:1,pos:[0,0.72,0]}));
      bd.add(mesh(box(2.35,0.18,1.9),0x8a2a5a,{size:1,pos:[0,0.86,0.5]}));[-0.55,0.55].forEach(xx=>bd.add(mesh(box(0.8,0.25,0.5),0xffffff,{size:.4,pos:[xx,0.95,-1.1]})));
      [[-1.15,-1.55],[1.15,-1.55],[-1.15,1.55],[1.15,1.55]].forEach(([a,b])=>bd.add(mesh(cyl(0.07,0.07,3.2,8),st.trim,{out:false,pos:[a,1.6,b]})));
      bd.add(mesh(box(2.6,0.15,3.4),0x5a3a7a,{size:1,pos:[0,3.2,0]}));[-1.2,1.2].forEach(a=>bd.add(mesh(box(0.05,2.2,3.3),0x9a2a5a,{out:false,pos:[a,2.1,0],mat:{transparent:true,opacity:.85}})));
      bd.position.set(x-4.8,0,z-2.2);stat.add(bd);}}
  return {st,gates,update(t,dt){gates.forEach(g=>{if(g.userData.boat!==undefined){g.position.y=Math.sin(t*1.2+g.userData.boat)*0.08;g.rotation.z=Math.sin(t+g.userData.boat)*0.05;return;}
      if(g.userData.delay>0){g.userData.delay-=dt;return;}const want=g.userData.open?1:0,cur=g.userData.t;if(Math.abs(want-cur)>0.001)g.userData.apply(cur+(want-cur)*Math.min(1,dt*1.6));});}};
}
/* props too close to an inside edge are left out so walls stand clear */
export function propClear(p,W){const ZS=560,m=34,x=p.x,y=p.y;if(x<0||y<0||x>W.WW||y>W.WH)return !settingOf(W.w).indoor&&settingOf(W.w).rim!=='sea';
  for(const B of [ZS,2*ZS]){if(Math.abs(x-B)<m||Math.abs(y-B)<m)return false;}
  const st=settingOf(W.w),l=W.zones[8]&&W.zones[8].lair;if(l&&(st.throne||st.bed)){if(Math.hypot(x-l.x,y-(l.y-136))<140)return false;if(st.bed&&Math.hypot(x-(l.x-192),y-(l.y-88))<110)return false;}return true;}
