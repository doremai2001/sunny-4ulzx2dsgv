/* 咒語勇者3D — weapons, shields, hats and mounts made with ComfyUI + TripoSR + Blender.
   Every model stands 1 unit tall on the ground; the tables here say how big it is in the hero's hands and where he holds it. */
import * as THREE from './three.module.min.js';
import {has,raw} from './models.js';
/* weapon: [length, where the hand holds it (share of the length from the bottom), depth squeeze] */
export const WP={w1:[0.68,0.12],w2:[0.28,0],w3:[0.74,0.12],w4:[1.0,0.3],w5:[0.8,0.12],w6:[1.2,0.35],w7:[0.98,0.25],w8:[0.95,0.2],w9:[0.86,0.12],w10:[0.46,0.16],w11:[0.92,0.5],w12:[0.8,0.12],w13:[1.35,0.2],w14:[0.82,0.12],w15:[0.78,0.25]};
export const SP={s1:0.42,s2:0.46,s3:0.46,s4:0.64,s5:0.48,s6:0.32,s7:0.48};
/* hat: [width, y, z, tilt] on the head bone (the hood's top is about 0.2 above it) */
export const HP={h3:[0.53,-0.06,-0.05,-0.5],h4:[0.36,0.04,0,0],h6:[0.54,-0.2,-0.02,0,0.42],h9:[0.52,-0.09,-0.05,-0.6],
  /* hand-modelled shells: [scale, y, z, tilt, 0, 1] — the model's own middle is the middle of the head, so it is placed by that, not by its box */
  h1:[0.38,0.05,0.04,0,0,1],h2:[0.38,0.04,0.04,0,0,1],h5:[0.38,0.04,0.04,0,0,1],h7:[0.375,0.04,0.035,0,0,1],h8:[0.385,0.055,0.04,0,0,1],h10:[0.35,0.045,0.02,0,0,1],h11:[0.37,0.06,0.03,0,0,1]};
function piece(id){const src=raw(id);if(!src)return null;const o=src.clone(true),bb=new THREE.Box3().setFromObject(o);return {o,bb,w:bb.max.x-bb.min.x,h:bb.max.y-bb.min.y};}
export function aiWeapon(id){if(!WP[id]||!has(id))return null;const p=piece(id),[len,grip]=WP[id],g=new THREE.Group(),k=len/p.h;g.rotation.x=Math.PI/2;
  p.o.scale.setScalar(k);p.o.position.y=-grip*len+(id==='w2'?0.03:0);g.add(p.o);g.userData.tip=len*(1-grip);return g;}
export function aiShield(id){if(!SP[id]||!has(id))return null;const p=piece(id),g=new THREE.Group(),k=SP[id]/p.h,d=p.bb.max.z-p.bb.min.z;
  p.o.scale.set(k,k,Math.min(k,0.12/d));p.o.position.y=-SP[id]/2;g.add(p.o);return g;}
/* closed helmets: only the part above the brow is kept, so the hero's face stays free */
const CUTS={};function cutTop(id,o,f){if(!CUTS[id]){let m=null;o.traverse(q=>{if(q.isMesh)m=q;});const g=m.geometry,p=g.attributes.position,ix=g.index,out=[];g.computeBoundingBox();const y=g.boundingBox.min.y+(g.boundingBox.max.y-g.boundingBox.min.y)*f;
    for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);if((p.getY(a)+p.getY(b)+p.getY(c))/3>y)out.push(a,b,c);}const n=g.clone();n.setIndex(out);const mt=m.material.clone();mt.side=THREE.DoubleSide;CUTS[id]={n,mt};}
  o.traverse(q=>{if(q.isMesh){q.geometry=CUTS[id].n;q.material=CUTS[id].mt;}});}
const AS={h4:'ph5'};
export function aiHat(id0,head){const id=AS[id0]||id0;if(!HP[id0]||!has(id))return false;const p=piece(id),[w,y,z,t,cut,own]=HP[id0];if(own){p.o.scale.setScalar(w);p.o.rotation.x=t;p.o.position.set(0,y,z);head.add(p.o);return true;}if(cut)cutTop(id,p.o,cut);const k=w/p.w;p.o.scale.setScalar(k);p.o.rotation.x=t;p.o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(p.o),c=b.getCenter(new THREE.Vector3());p.o.position.set(-c.x,y-(cut?0:b.min.y),z-c.z);head.add(p.o);return true;}
/* mounts: one coloured piece given four (or two) leg bones, a neck and a tail; a vertex follows a leg the lower it is */
const MP={m1:[0.95,4],m2:[1.2,4],m3:[1.25,4],m4:[1.15,4],m5:[1.5,2],m6:[1.25,2],m7:[1.15,4],m8:[1.25,4]};
const CACHE={};
function rigMount(id){if(CACHE[id])return CACHE[id];let m0=null;raw(id).traverse(o=>{if(o.isMesh&&!m0)m0=o;});const geo=m0.geometry.clone(),pos=geo.attributes.position,n=pos.count,[H,legs]=MP[id];
  geo.computeBoundingBox();const b=geo.boundingBox,k=H/(b.max.y-b.min.y);geo.scale(k,k,k);geo.computeBoundingBox();const L=geo.boundingBox,z0=L.min.z,z1=L.max.z,len=z1-z0;
  /* where the legs join: the belly is the lowest point of the middle of the body */
  let belly=1e9,back=0;for(let i=0;i<n;i++){const x=pos.getX(i),y=pos.getY(i),z=(pos.getZ(i)-z0)/len;if(z>0.42&&z<0.58){if(legs===4&&y>H*0.12)belly=Math.min(belly,y);if(Math.abs(x)<0.1)back=Math.max(back,y);}}
  if(legs===2||belly>H*0.6)belly=H*0.42;
  /* split the lower part into feet: front/back by the middle of the length, left/right by x */
  const zs=[],hip=belly*1.05;for(let i=0;i<n;i++)if(pos.getY(i)<belly*0.45)zs.push(pos.getZ(i));zs.sort((a,b)=>a-b);const zm=legs===4?(zs.length?(zs[Math.floor(zs.length*0.06)]+zs[Math.floor(zs.length*0.94)])/2:(z0+z1)/2):0;
  const acc=[0,1,2,3].map(()=>[0,0,0]),legOf=(x,z)=>legs===4?(x<0?0:1)+(z>zm?0:2):(x<0?0:1);
  for(let i=0;i<n;i++)if(pos.getY(i)<belly*0.8){const a=acc[legOf(pos.getX(i),pos.getZ(i))];a[0]+=pos.getX(i);a[1]+=pos.getZ(i);a[2]++;}
  const SI=new Uint16Array(n*4),SW=new Float32Array(n*4);
  for(let i=0;i<n;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),t=Math.max(0,Math.min(1,(hip-y)/(hip*0.45))),w=t*t*(3-2*t);SI[i*4]=0;SI[i*4+1]=1+legOf(x,z);SW[i*4]=1-w;SW[i*4+1]=w;}
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));
  return CACHE[id]={geo,mat:m0.material,hip,back,legs,at:acc.map(a=>a[2]?[a[0]/a[2],a[1]/a[2]]:[0,0])};}
export function aiMount(id){if(!MP[id]||!has(id))return null;const R=rigMount(id),root=new THREE.Group(),body=new THREE.Bone(),bones=[body],legs=[];
  for(let i=0;i<R.legs;i++){const b=new THREE.Bone();b.position.set(R.at[i][0],R.hip,R.at[i][1]);body.add(b);bones.push(b);legs.push(b);}while(bones.length<5){const b=new THREE.Bone();body.add(b);bones.push(b);}
  const m=new THREE.SkinnedMesh(R.geo,R.mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.add(body);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));root.add(m);
  root.userData={ai:true,seat:R.back,J:{body,legs:legs.map(l=>[l,l]),saddleY:R.back},update(t,mv){const ph=t*(mv?9:2.2),a=mv?0.5:0.03;legs.forEach((l,i)=>{l.rotation.x=Math.sin(ph+(R.legs===4?[0,Math.PI,Math.PI,0][i]:i*Math.PI))*a;});
    body.position.y=mv?Math.abs(Math.sin(ph))*0.05:Math.sin(t*2)*0.01;body.rotation.x=mv?Math.sin(ph*2)*0.03:0;}};
  return root;}
