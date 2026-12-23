/* 咒語勇者3D — 3D battle preview. Everything here is drawn from simple shapes in code (original designs, no outside models). */
import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js';

const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease={inOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out:t=>1-Math.pow(1-t,3),in:t=>t*t*t,back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}};

/* toon look: three light steps and a dark outline drawn from the back faces */
let GRAD;
function gradMap(){if(GRAD)return GRAD;const d=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]);GRAD=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);GRAD.minFilter=GRAD.magFilter=THREE.NearestFilter;GRAD.needsUpdate=true;return GRAD;}
const MATS={};
function toon(c,o={}){const k=c+JSON.stringify(o);if(MATS[k])return MATS[k];return MATS[k]=new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:gradMap()},o));}
const OUTM=new THREE.MeshBasicMaterial({color:0x2b2135,side:THREE.BackSide});
function mesh(geo,col,o={}){const m=new THREE.Mesh(geo,col instanceof THREE.Material?col:toon(col,o.mat||{}));m.castShadow=true;m.receiveShadow=!!o.recv;
  if(o.out!==false){const ol=new THREE.Mesh(geo,OUTM);ol.scale.setScalar(1+(o.ow||0.022)/Math.max(.05,o.size||0.3));ol.userData.outline=true;m.add(ol);}
  if(o.pos)m.position.set(...o.pos);if(o.rot)m.rotation.set(...o.rot);if(o.scale)m.scale.set(...o.scale);return m;}
const cap=(r,l,s)=>new THREE.CapsuleGeometry(r,l,4,s||12);
function joint(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}

/* ---------- the hero: a jointed body, about six heads tall ---------- */
const SKIN=0xf1c29a,HAIR=0x6b3f1f;
function makeHero(gear){
  const C=Object.assign({tunic:0x2f8f9a,tunicD:0x23737c,shirt:0xf3e6c8,pants:0x8a7a64,boot:0x7a4a25,belt:0x6b4426,scarf:0xe2453f,blade:0xff7a2f,bladeIn:0xffd447,shield:0x2f7fe0},gear||{});
  const root=new THREE.Group(),J={};root.userData.J=J;
  J.hips=joint(root,0,0.92,0);
  J.hips.add(mesh(new THREE.CylinderGeometry(0.14,0.16,0.14,14),C.pants,{size:.17,scale:[1,1,0.8]}));
  J.spine=joint(J.hips,0,0.07,0);
  J.chest=joint(J.spine,0,0.2,0);
  /* tunic: a body that flares into a short skirt */
  const prof=[[0.255,-0.33],[0.245,-0.28],[0.205,-0.2],[0.185,-0.1],[0.2,0.02],[0.215,0.12],[0.2,0.22],[0.15,0.3],[0.07,0.34],[0.001,0.345]].map(([r,y])=>new THREE.Vector2(r,y));
  const tg=new THREE.LatheGeometry(prof,24);tg.scale(1,1,0.78);const tun=mesh(tg,C.tunic,{size:.24,pos:[0,0.02,0]});J.spine.add(tun);
  J.spine.add(mesh(new THREE.TorusGeometry(0.25,0.014,6,28),C.tunicD,{out:false,pos:[0,-0.31,0],rot:[Math.PI/2,0,0],scale:[1,0.78,1]}));
  const lace=new THREE.Mesh(new THREE.PlaneGeometry(0.05,0.18),toon(C.shirt));lace.position.set(0,-0.08,0.168);J.chest.add(lace);
  J.spine.add(mesh(new THREE.CylinderGeometry(0.205,0.205,0.06,16),C.belt,{size:.2,pos:[0,-0.21,0]}));
  J.spine.add(mesh(new THREE.BoxGeometry(0.07,0.06,0.03),0xffd447,{size:.06,pos:[0,-0.21,0.2]}));
  J.neck=joint(J.chest,0,0.2,0);
  J.neck.add(mesh(cap(0.06,0.06),SKIN,{size:.08}));
  /* scarf: a ring and a tail that trails behind when he runs */
  J.neck.add(mesh(new THREE.TorusGeometry(0.1,0.045,8,20),C.scarf,{size:.1,pos:[0,-0.03,0],rot:[Math.PI/2,0,0]}));
  J.scarfTail=joint(J.neck,0.05,-0.03,-0.08);
  J.scarfTail.add(mesh(new THREE.BoxGeometry(0.07,0.22,0.02),C.scarf,{size:.07,pos:[0,-0.1,0]}));
  J.head=joint(J.neck,0,0.17,0.01);
  const head=mesh(new THREE.SphereGeometry(0.155,24,18),SKIN,{size:.16,scale:[0.95,1.05,1]});J.head.add(head);
  J.head.add(mesh(new THREE.SphereGeometry(0.045,10,8),SKIN,{size:.05,pos:[-0.15,0,0]}));J.head.add(mesh(new THREE.SphereGeometry(0.045,10,8),SKIN,{size:.05,pos:[0.15,0,0]}));
  /* face: eyes with a highlight, brows, nose and mouth */
  const face=new THREE.Group();face.position.set(0,0,0.135);J.head.add(face);J.face=face;
  const eyeW=toon(0xffffff),eyeI=new THREE.MeshBasicMaterial({color:0x4a2f18}),eyeH=new THREE.MeshBasicMaterial({color:0xffffff});
  J.eyes=[];
  [-0.055,0.055].forEach(x=>{const e=new THREE.Group();e.position.set(x,0.01,0.01);face.add(e);
    const w=new THREE.Mesh(new THREE.SphereGeometry(0.03,12,10),eyeW);w.scale.set(1,1.15,0.45);e.add(w);
    const i=new THREE.Mesh(new THREE.SphereGeometry(0.019,10,8),eyeI);i.position.z=0.012;i.scale.set(1,1.2,0.4);e.add(i);
    const h=new THREE.Mesh(new THREE.SphereGeometry(0.006,6,6),eyeH);h.position.set(-0.006,0.008,0.02);e.add(h);J.eyes.push(e);
    const b=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.011,0.01),new THREE.MeshBasicMaterial({color:0x4a2c16}));b.position.set(x,0.058,0.005);b.rotation.z=x<0?-0.12:0.12;face.add(b);});
  face.add(mesh(new THREE.SphereGeometry(0.016,8,6),0xe5a882,{out:false,pos:[0,-0.03,0.02]}));
  J.mouth=new THREE.Mesh(new THREE.TorusGeometry(0.028,0.006,6,12,Math.PI),new THREE.MeshBasicMaterial({color:0x8f4a3a}));J.mouth.position.set(0,-0.068,0.0);J.mouth.rotation.z=Math.PI;face.add(J.mouth);
  [-1,1].forEach(s=>face.add(mesh(new THREE.CircleGeometry(0.022,12),0xff9f9f,{out:false,mat:{transparent:true,opacity:.45},pos:[s*0.088,-0.04,-0.005]})));
  /* spiky hair: a cap and a crown of cones */
  const hair=mesh(new THREE.SphereGeometry(0.165,20,14,0,TAU,0,Math.PI*0.55),HAIR,{size:.17,pos:[0,0.02,-0.01]});J.head.add(hair);
  [[0,0.17,-0.02,0,0],[0.08,0.15,0,0,-0.5],[-0.08,0.15,0,0,0.5],[0.04,0.15,0.08,0.5,-0.25],[-0.04,0.15,0.08,0.5,0.25],[0.1,0.1,-0.08,-0.5,-0.6],[-0.1,0.1,-0.08,-0.5,0.6],[0,0.12,-0.12,-0.7,0],[0.13,0.05,0.05,0.2,-1.1],[-0.13,0.05,0.05,0.2,1.1]]
    .forEach(([x,y,z,rx,rz])=>J.head.add(mesh(new THREE.ConeGeometry(0.05,0.14,7),HAIR,{size:.06,pos:[x,y,z],rot:[rx,0,rz]})));
  [-1,1].forEach(s=>J.head.add(mesh(new THREE.ConeGeometry(0.03,0.08,6),HAIR,{size:.04,pos:[s*0.1,0.07,0.12],rot:[1.9,0,s*0.5]})));
  /* arms: shoulder, elbow and hand joints */
  const arm=(s)=>{const sh=joint(J.chest,s*0.24,0.08,0);sh.add(mesh(new THREE.SphereGeometry(0.065,12,10),C.shirt,{size:.07}));
    const up=mesh(cap(0.06,0.17),C.shirt,{size:.07,pos:[0,-0.13,0]});sh.add(up);
    const el=joint(sh,0,-0.27,0);el.add(mesh(cap(0.045,0.16),SKIN,{size:.05,pos:[0,-0.11,0]}));
    el.add(mesh(new THREE.CylinderGeometry(0.052,0.05,0.08,10),0x7a4a25,{size:.05,pos:[0,-0.15,0]}));
    const ha=joint(el,0,-0.24,0);ha.add(mesh(new THREE.SphereGeometry(0.055,12,10),SKIN,{size:.06,scale:[0.9,1,1]}));return [sh,el,ha];};
  [J.shL,J.elL,J.haL]=arm(-1);[J.shR,J.elR,J.haR]=arm(1);
  /* legs */
  const leg=(s)=>{const hp=joint(J.hips,s*0.095,-0.05,0);hp.add(mesh(cap(0.07,0.26),C.pants,{size:.08,pos:[0,-0.19,0]}));
    const kn=joint(hp,0,-0.4,0);kn.add(mesh(cap(0.062,0.2),C.pants,{size:.07,pos:[0,-0.13,0]}));
    kn.add(mesh(new THREE.CylinderGeometry(0.075,0.07,0.22,12),C.boot,{size:.08,pos:[0,-0.24,0]}));
    kn.add(mesh(new THREE.CylinderGeometry(0.08,0.08,0.04,12),0xf3e6c8,{size:.08,pos:[0,-0.12,0]}));
    const an=joint(kn,0,-0.36,0);an.add(mesh(new THREE.BoxGeometry(0.13,0.07,0.22),C.boot,{size:.1,pos:[0,-0.01,0.045]}));return [hp,kn,an];};
  [J.hpL,J.knL,J.anL]=leg(-1);[J.hpR,J.knR,J.anR]=leg(1);
  /* fire sword in the right hand, round shield on the left arm */
  const sw=new THREE.Group();sw.position.set(0,-0.02,0);sw.rotation.x=Math.PI/2;J.haR.add(sw);J.sword=sw;
  sw.add(mesh(new THREE.CylinderGeometry(0.022,0.022,0.14,8),0x34495e,{size:.03,pos:[0,0,0]}));
  sw.add(mesh(new THREE.BoxGeometry(0.22,0.035,0.05),0x34495e,{size:.05,pos:[0,0.08,0]}));
  const bladeShape=new THREE.Shape();bladeShape.moveTo(-0.05,0);bladeShape.lineTo(-0.06,0.42);bladeShape.quadraticCurveTo(-0.02,0.52,0,0.66);bladeShape.quadraticCurveTo(0.02,0.52,0.06,0.42);bladeShape.lineTo(0.05,0);
  const bg=new THREE.ExtrudeGeometry(bladeShape,{depth:0.025,bevelEnabled:true,bevelSize:0.01,bevelThickness:0.01,bevelSegments:1});bg.translate(0,0.09,-0.0125);
  const blade=mesh(bg,C.blade,{size:.3,ow:0.015,mat:{emissive:0x8a2a00,emissiveIntensity:.5}});sw.add(blade);J.blade=blade;
  const ig=new THREE.ExtrudeGeometry((()=>{const s=new THREE.Shape();s.moveTo(-0.022,0);s.lineTo(-0.026,0.36);s.quadraticCurveTo(0,0.48,0.026,0.36);s.lineTo(0.022,0);return s;})(),{depth:0.04,bevelEnabled:false});ig.translate(0,0.11,-0.02);
  sw.add(new THREE.Mesh(ig,new THREE.MeshBasicMaterial({color:C.bladeIn})));
  J.trail=makeTrail();root.add(J.trail.mesh);
  const shd=new THREE.Group();shd.position.set(-0.05,0.02,0.05);shd.rotation.set(0,-Math.PI/2,0);J.elL.add(shd);
  shd.add(mesh(new THREE.CylinderGeometry(0.2,0.2,0.04,24),C.shield,{size:.2,rot:[Math.PI/2,0,0],pos:[0,-0.14,0]}));
  const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?0.045:0.11;i?star.lineTo(Math.cos(a)*r,-Math.sin(a)*r):star.moveTo(Math.cos(a)*r,-Math.sin(a)*r);}
  const st=new THREE.Mesh(new THREE.ShapeGeometry(star),toon(0xffd447));st.position.set(0,-0.14,0.022);shd.add(st);
  root.traverse(o=>{if(o.isMesh&&!o.userData.outline)o.castShadow=true;});
  root.userData.kind='hero';
  return root;
}
/* a ribbon that follows the sword tip during a slash */
function makeTrail(){const N=14,pos=new Float32Array(N*2*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}geo.setIndex(idx);
  const col=new Float32Array(N*2*4);for(let i=0;i<N;i++)for(let k=0;k<2;k++){col.set([1,0.75,0.3,(i/N)*0.85],(i*2+k)*4);}geo.setAttribute('color',new THREE.BufferAttribute(col,4));
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;m.visible=false;
  const pts=[];return {mesh:m,on:false,push(a,b){pts.push([a.clone(),b.clone()]);if(pts.length>N)pts.shift();for(let i=0;i<N;i++){const p=pts[Math.max(0,pts.length-N+i)]||pts[0];if(!p)continue;pos.set([p[0].x,p[0].y,p[0].z],(i*2)*3);pos.set([p[1].x,p[1].y,p[1].z],(i*2+1)*3);}geo.attributes.position.needsUpdate=true;},clear(){pts.length=0;}};}

/* ---------- monsters ---------- */
function eyesOn(g,y,z,sp,r){const W=toon(0xffffff),I=new THREE.MeshBasicMaterial({color:0x1d1638}),H=new THREE.MeshBasicMaterial({color:0xffffff}),out=[];
  [-1,1].forEach(s=>{const e=new THREE.Group();e.position.set(s*sp,y,z);g.add(e);const w=mesh(new THREE.SphereGeometry(r,14,10),W,{size:r,ow:0.012});w.scale.z=0.6;e.add(w);
    const i=new THREE.Mesh(new THREE.SphereGeometry(r*0.55,10,8),I);i.position.z=r*0.45;i.scale.z=0.5;e.add(i);const h=new THREE.Mesh(new THREE.SphereGeometry(r*0.18,6,6),H);h.position.set(-r*0.2,r*0.22,r*0.62);e.add(h);out.push(e);});return out;}
function makeSlime(){/* Gloop: a wobbling jelly with two antennae */
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const geo=new THREE.SphereGeometry(0.42,32,24);geo.translate(0,0.36,0);const base=geo.attributes.position.array.slice();
  const m=mesh(geo,0x5fd38a,{size:.4,mat:{transparent:true,opacity:.92}});body.add(m);
  const shine=new THREE.Mesh(new THREE.SphereGeometry(0.08,10,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));shine.position.set(-0.17,0.6,0.28);shine.scale.set(1,0.6,0.4);body.add(shine);
  const eyes=eyesOn(body,0.44,0.33,0.13,0.085);
  const ant=[];[-1,1].forEach(s=>{const a=joint(body,s*0.12,0.72,0);a.add(mesh(new THREE.CylinderGeometry(0.012,0.016,0.22,6),0x3fa86a,{size:.03,pos:[0,0.1,0]}));a.add(mesh(new THREE.SphereGeometry(0.045,10,8),0x9ff0b8,{size:.05,pos:[0,0.22,0]}));a.rotation.z=s*0.35;ant.push(a);});
  root.userData={kind:'slime',body,eyes,update(t,st){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2],w=Math.sin(t*3+y*6+x*4)*0.02*(y/0.8);p.setXYZ(i,x*(1+w),y,z*(1+w));}p.needsUpdate=true;geo.computeVertexNormals();
    const sq=st.squash||0;body.scale.set(1+sq*0.25+Math.sin(t*2.2)*0.03,1-sq*0.3+Math.sin(t*2.2+1)*0.035,1+sq*0.25);ant.forEach((a,i)=>a.rotation.z=(i?1:-1)*(0.35+Math.sin(t*4+i)*0.15));}};
  return root;}
function makeBat(){/* Flap: a round bat with flapping wings */
  const root=new THREE.Group(),body=new THREE.Group();body.position.y=1.1;root.add(body);
  body.add(mesh(new THREE.SphereGeometry(0.26,20,16),0x6a4fd0,{size:.26}));
  body.add(mesh(new THREE.SphereGeometry(0.17,16,12),0xb9a2ff,{size:.17,pos:[0,-0.04,0.12],scale:[1,1,0.5]}));
  [-1,1].forEach(s=>body.add(mesh(new THREE.ConeGeometry(0.07,0.18,6),0x6a4fd0,{size:.07,pos:[s*0.13,0.26,0],rot:[0,0,-s*0.3]})));
  const eyes=eyesOn(body,0.06,0.2,0.09,0.07);
  const fang=[-1,1].map(s=>{const f=new THREE.Mesh(new THREE.ConeGeometry(0.018,0.05,5),toon(0xffffff));f.position.set(s*0.04,-0.08,0.24);f.rotation.x=Math.PI;body.add(f);return f;});
  const wings=[-1,1].map(s=>{const w=joint(body,s*0.22,0.04,-0.02);const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(s*0.3,0.3,s*0.62,0.12);sh.lineTo(s*0.5,-0.02);sh.quadraticCurveTo(s*0.42,-0.12,s*0.34,-0.04);sh.quadraticCurveTo(s*0.25,-0.14,s*0.16,-0.04);sh.quadraticCurveTo(s*0.08,-0.12,0,-0.06);
    w.add(mesh(new THREE.ShapeGeometry(sh),0x4f38a8,{size:.3,ow:0.01,mat:{side:THREE.DoubleSide}}));return w;});
  root.userData={kind:'bat',body,eyes,update(t){body.position.y=1.1+Math.sin(t*3)*0.08;wings.forEach((w,i)=>w.rotation.y=(i?-1:1)*Math.sin(t*14)*0.9);body.rotation.z=Math.sin(t*1.5)*0.08;}};
  return root;}
function makeStones(){/* Pebb: three stacked stones that sway */
  const root=new THREE.Group(),parts=[];let y=0;
  [[0.36,0x9a9a8a],[0.28,0xa8a898],[0.22,0xb8b8a8]].forEach(([r,c],i)=>{const j=joint(i?parts[i-1]:root,0,i?y:0,0);const g=new THREE.DodecahedronGeometry(r,1);g.scale(1,0.78,1);
    j.add(mesh(g,c,{size:r,pos:[0,r*0.78,0],mat:{flatShading:true}}));parts.push(j);y=r*1.5;});
  const top=parts[2],eyes=eyesOn(top,0.2,0.18,0.08,0.06);
  top.add(mesh(new THREE.ConeGeometry(0.04,0.1,5),0x7ad37a,{size:.05,pos:[0.05,0.38,0],rot:[0,0,-0.3]}));
  root.userData={kind:'stones',body:root,eyes,update(t,st){parts.forEach((p,i)=>{p.rotation.z=Math.sin(t*1.6+i*0.7)*0.05*(i+1);p.rotation.y=Math.sin(t*0.8+i)*0.1;});}};
  return root;}
function makeFlame(){/* Ember: a flickering flame with a warm light */
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const prof=[];for(let i=0;i<=12;i++){const t=i/12,r=Math.sin(Math.PI*Math.pow(t,0.7))*0.34*(1-t*0.35);prof.push(new THREE.Vector2(Math.max(0.001,r),t*0.95));}
  const geo=new THREE.LatheGeometry(prof,24);const base=geo.attributes.position.array.slice();
  body.add(mesh(geo,0xff7a2f,{size:.34,mat:{emissive:0xc04000,emissiveIntensity:.6}}));
  const inner=new THREE.Mesh(new THREE.LatheGeometry(prof.map(v=>new THREE.Vector2(v.x*0.55,v.y*0.75)),16),new THREE.MeshBasicMaterial({color:0xffd447}));inner.position.set(0,0.02,0.1);body.add(inner);
  const eyes=eyesOn(body,0.34,0.27,0.1,0.07);
  const light=new THREE.PointLight(0xff9a40,2.2,3,1.5);light.position.y=0.5;body.add(light);
  root.userData={kind:'flame',body,eyes,update(t){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2],k=y*y*0.25;p.setXYZ(i,x+Math.sin(t*9+y*8)*k*0.4,y*(1+Math.sin(t*7)*0.03),z+Math.cos(t*8+y*7)*k*0.4);}p.needsUpdate=true;light.intensity=2+Math.sin(t*17)*0.4+Math.sin(t*11)*0.3;}};
  return root;}
function makeOgre(){/* Grum: a big jointed ogre with a club — the same skeleton as the hero, heavier proportions */
  const root=new THREE.Group(),J={};const G=0x8fbf5a,GD=0x6a9a3a,PANTS=0x7a4a25;
  J.hips=joint(root,0,1.15,0);J.hips.add(mesh(new THREE.CylinderGeometry(0.32,0.36,0.3,16),PANTS,{size:.35}));
  J.spine=joint(J.hips,0,0.1,0);J.spine.add(mesh(new THREE.SphereGeometry(0.5,20,16),G,{size:.5,pos:[0,0.32,0],scale:[1,0.95,0.85]}));
  J.spine.add(mesh(new THREE.SphereGeometry(0.34,16,12),0xc9e09a,{size:.34,pos:[0,0.22,0.22],scale:[1,1,0.5]}));
  J.chest=joint(J.spine,0,0.55,0);J.head=joint(J.chest,0,0.25,0.08);
  J.head.add(mesh(new THREE.SphereGeometry(0.3,20,16),G,{size:.3,scale:[1.05,0.95,1]}));
  [-1,1].forEach(s=>J.head.add(mesh(new THREE.ConeGeometry(0.06,0.2,8),0xf3e6c8,{size:.07,pos:[s*0.18,0.24,0],rot:[0,0,-s*0.4]})));
  [-1,1].forEach(s=>J.head.add(mesh(new THREE.ConeGeometry(0.035,0.09,6),0xffffff,{size:.04,pos:[s*0.1,-0.13,0.25],rot:[-0.3,0,0]})));
  const eyes=eyesOn(J.head,0.06,0.24,0.11,0.07);
  [-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.035,0.03),new THREE.MeshBasicMaterial({color:0x2b2135}));b.position.set(s*0.11,0.15,0.27);b.rotation.z=s*0.35;J.head.add(b);});
  const arm=s=>{const sh=joint(J.chest,s*0.48,0,0);sh.add(mesh(cap(0.12,0.3),G,{size:.13,pos:[0,-0.22,0]}));const el=joint(sh,0,-0.46,0);el.add(mesh(cap(0.11,0.28),G,{size:.12,pos:[0,-0.2,0]}));const ha=joint(el,0,-0.42,0);ha.add(mesh(new THREE.SphereGeometry(0.13,12,10),GD,{size:.13}));return [sh,el,ha];};
  [J.shL,J.elL,J.haL]=arm(-1);[J.shR,J.elR,J.haR]=arm(1);
  const club=new THREE.Group();club.rotation.x=Math.PI/2;J.haR.add(club);club.add(mesh(new THREE.CylinderGeometry(0.05,0.07,0.5,8),0x8a5a2b,{size:.07,pos:[0,0.2,0]}));
  club.add(mesh(new THREE.CylinderGeometry(0.16,0.1,0.42,10),0x8a5a2b,{size:.16,pos:[0,0.6,0]}));
  [[0.1,0.65,0.1],[-0.12,0.55,0.05],[0.02,0.75,-0.13]].forEach(p=>club.add(mesh(new THREE.ConeGeometry(0.035,0.1,5),0xdddddd,{size:.04,pos:p})));
  const leg=s=>{const hp=joint(J.hips,s*0.2,-0.1,0);hp.add(mesh(cap(0.14,0.3),PANTS,{size:.15,pos:[0,-0.22,0]}));const kn=joint(hp,0,-0.48,0);kn.add(mesh(cap(0.13,0.3),G,{size:.14,pos:[0,-0.2,0]}));const an=joint(kn,0,-0.48,0);an.add(mesh(new THREE.BoxGeometry(0.26,0.12,0.36),GD,{size:.2,pos:[0,0.02,0.06]}));return [hp,kn,an];};
  [J.hpL,J.knL,J.anL]=leg(-1);[J.hpR,J.knR,J.anR]=leg(1);
  root.userData={kind:'ogre',J,body:root,eyes,boss:true,update(t,st){if(st.busy)return;const b=Math.sin(t*1.6);J.spine.rotation.x=0.05+b*0.02;J.chest.position.y=0.55+b*0.015;J.shL.rotation.z=-0.25-b*0.03;J.shR.rotation.z=0.3;J.shR.rotation.x=-0.5;J.elR.rotation.x=-0.6;J.head.rotation.y=Math.sin(t*0.7)*0.15;}};
  return root;}
const MONS={slime:{n:'Gloop 史萊姆',f:makeSlime,hp:1},bat:{n:'Flap 蝙蝠',f:makeBat,hp:1},stones:{n:'Pebb 石頭',f:makeStones,hp:1},flame:{n:'Ember 火苗',f:makeFlame,hp:1},ogre:{n:'Grum 魔王',f:makeOgre,hp:1}};

/* ---------- the world: a small field to fight on ---------- */
function makeWorld(scene){
  const g=new THREE.Group();scene.add(g);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(14,48),toon(0x8cc56a));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;g.add(ground);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(2.4,28),toon(0xd9c08a));path.rotation.x=-Math.PI/2;path.rotation.z=1.2;path.position.y=0.005;path.receiveShadow=true;g.add(path);
  const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(0.035,0.18,4),toon(0x6aa84f),500),d=new THREE.Object3D();
  for(let i=0;i<500;i++){const a=Math.random()*TAU,r=2+Math.random()*11;d.position.set(Math.cos(a)*r,0.09,Math.sin(a)*r);d.rotation.set((Math.random()-.5)*.3,Math.random()*3,(Math.random()-.5)*.3);d.scale.setScalar(0.7+Math.random()*0.8);d.updateMatrix();grass.setMatrixAt(i,d.matrix);}
  grass.receiveShadow=true;g.add(grass);
  const tree=(x,z,s)=>{const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(s);t.add(mesh(new THREE.CylinderGeometry(0.12,0.17,0.9,8),0x8a5a2b,{size:.15,pos:[0,0.45,0]}));
    [[0,1.3,0,0.7],[0.3,1.1,0.2,0.5],[-0.3,1.15,-0.1,0.55],[0,1.75,0,0.45]].forEach(([x,y,z,r])=>t.add(mesh(new THREE.IcosahedronGeometry(r,1),0x5fae4f,{size:r,pos:[x,y,z],mat:{flatShading:true}})));g.add(t);};
  [[-5,-4,1.3],[-6.5,1,1],[5.5,-5,1.4],[7,0,1.1],[-3,-7,1.2],[3,-8,1.5],[-8,-3,1.6],[8,-3,1.2],[0,-9,1.3]].forEach(a=>tree(...a));
  [[2.8,-2.5],[-3.2,1.8],[4,2.5]].forEach(([x,z])=>g.add(mesh(new THREE.DodecahedronGeometry(0.3,0),0xa8a898,{size:.3,pos:[x,0.18,z],mat:{flatShading:true}})));
  const flowers=[0xff8fb0,0xffd447,0xffffff];for(let i=0;i<40;i++){const a=Math.random()*TAU,r=2.5+Math.random()*9;g.add(mesh(new THREE.SphereGeometry(0.05,6,5),flowers[i%3],{out:false,pos:[Math.cos(a)*r,0.08,Math.sin(a)*r]}));}
  return g;}

/* ---------- motion: hand-made poses blended over time ---------- */
const HERO_REST={hips:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0],shL:[0.05,0,-0.12],elL:[-0.45,0,0],shR:[0.1,0,0.15],elR:[-0.7,0,0],hpL:[0,0,0],knL:[0,0,0],anL:[0,0,0],hpR:[0,0,0],knR:[0,0,0],anR:[0,0,0]};
function setPose(J,P){for(const k in P){if(!J[k])continue;const r=P[k];J[k].rotation.set(r[0],r[1],r[2]);}}
function mixPose(A,B,t){const o={};for(const k in A){const a=A[k],b=B[k]||a;o[k]=[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}for(const k in B)if(!o[k])o[k]=B[k];return o;}
function addPose(A,B){const o={};for(const k in A){const a=A[k],b=B[k]||[0,0,0];o[k]=[a[0]+b[0],a[1]+b[1],a[2]+b[2]];}return o;}
/* the slash: wind-up, lunge, cut across, follow through, recover */
const SLASH=[
  {t:0,p:{}},
  {t:0.28,p:{hips:[0,0.35,0],spine:[0.12,0.25,0],chest:[0,0.35,0],shR:[-2.4,0,0.6],elR:[-1.2,0,0],shL:[-0.4,0,-0.5],elL:[-0.8,0,0],hpL:[-0.5,0,0],knL:[0.7,0,0],hpR:[0.25,0,0],knR:[0.3,0,0]},e:'inOut'},
  {t:0.42,p:{hips:[0,-0.25,0],spine:[0.25,-0.3,0],chest:[0.1,-0.45,0],shR:[-0.3,0,-0.2],elR:[-0.1,0,0],shL:[0.3,0,-0.6],elL:[-0.6,0,0],hpL:[-0.9,0,0],knL:[0.5,0,0],hpR:[0.5,0,0],knR:[0.6,0,0]},e:'in'},
  {t:0.62,p:{hips:[0,-0.35,0],spine:[0.2,-0.4,0],chest:[0.1,-0.5,0],shR:[0.6,0,-0.5],elR:[-0.2,0,0],shL:[0.3,0,-0.6],elL:[-0.6,0,0],hpL:[-0.8,0,0],knL:[0.6,0,0],hpR:[0.5,0,0],knR:[0.6,0,0]},e:'out'},
  {t:1,p:{},e:'inOut'}];
function samplePose(keys,t){let a=keys[0],b=keys[keys.length-1];for(let i=0;i<keys.length-1;i++)if(t>=keys[i].t&&t<=keys[i+1].t){a=keys[i];b=keys[i+1];break;}
  const k=b.t>a.t?(t-a.t)/(b.t-a.t):1;return mixPose(Object.assign({},HERO_REST,a.p),Object.assign({},HERO_REST,b.p),(ease[b.e||'inOut'])(clamp(k,0,1)));}

export function openLab(host,opts={}){
  host.innerHTML='';if(getComputedStyle(host).position==='static')host.style.position='relative';
  const W=()=>host.clientWidth,H=()=>host.clientHeight;
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(W(),H());
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xbfe3ff);scene.fog=new THREE.Fog(0xbfe3ff,12,26);
  const hemi=new THREE.HemisphereLight(0xffffff,0x7aa860,1.4);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff1d6,2.4);sun.position.set(-4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:25});sun.shadow.bias=-0.0005;scene.add(sun);
  makeWorld(scene);
  const camera=new THREE.PerspectiveCamera(32,W()/H(),0.1,100);
  const ISO={dir:new THREE.Vector3(0,0.62,0.78).normalize(),look:new THREE.Vector3(0,0.85,0),pos:new THREE.Vector3()};
  let hero=null,mon=null;const HP=new THREE.Vector3(),MP=new THREE.Vector3(),DIR=new THREE.Vector3();let FACE=0;
  const fitCam=()=>{const a=W()/H(),tall=a<0.9;camera.fov=tall?44:32;camera.updateProjectionMatrix();
    if(tall){HP.set(-0.75,0,0.95);MP.set(0.85,0,-0.85);}else{HP.set(-1.6,0,0);MP.set(1.7,0,0);}
    DIR.subVectors(MP,HP).normalize();FACE=Math.atan2(DIR.x,DIR.z)*0.62;
    const half=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),span=tall?1.75:3.1;const d=Math.max(tall?6.8:6.2,span/(half*a));
    ISO.look.set(0,tall?0.7:0.85,tall?0.1:0);ISO.pos.copy(ISO.look).addScaledVector(ISO.dir,d);scene.fog.near=d+2;scene.fog.far=d+16;
    if(hero)hero.position.copy(HP);if(mon)mon.position.copy(MP);};camera.position.copy(ISO.pos);camera.lookAt(ISO.look);
  fitCam();
  const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.copy(ISO.look);orbit.enabled=false;orbit.enableDamping=true;orbit.minDistance=3;orbit.maxDistance=14;orbit.maxPolarAngle=1.45;
  hero=makeHero();hero.position.copy(HP);scene.add(hero);const J=hero.userData.J;
  let monKey='slime';
  const st={anim:null,t0:0,mon:{squash:0,busy:false},hp:5,hpMax:5};
  function spawn(k){if(mon)scene.remove(mon);monKey=k;mon=MONS[k].f();mon.position.copy(MP);if(k==='ogre'){mon.scale.setScalar(0.95);}scene.add(mon);st.hp=st.hpMax=k==='ogre'?6:3;mon.userData.dead=false;hpBar();label.textContent=MONS[k].n;}
  /* screen overlay: buttons and the monster's name and health */
  const ui=document.createElement('div');ui.className='lab-ui';host.appendChild(ui);
  ui.innerHTML='<div class="lab-top"><b class="lab-name"></b><div class="lab-hp"><i></i></div></div><div class="lab-btns"></div><div class="lab-cam"></div>';
  const label=ui.querySelector('.lab-name'),hpi=ui.querySelector('.lab-hp i'),btns=ui.querySelector('.lab-btns'),camb=ui.querySelector('.lab-cam');
  const hpBar=()=>{hpi.style.width=(100*Math.max(0,st.hp)/st.hpMax)+'%';};
  const B=(t,f,box)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;(box||btns).appendChild(b);return b;};
  B('⚔️ 攻擊',()=>play('slash'));B('💥 被打',()=>play('hurt'));B('🏃 走路',()=>play('walk'));B('🎉 勝利',()=>play('win'));
  B('👾 換怪物',()=>{const ks=Object.keys(MONS);spawn(ks[(ks.indexOf(monKey)+1)%ks.length]);});
  const c1=B('🎥 45 度',()=>camMode('iso'),camb),c2=B('🔄 自由視角',()=>camMode('free'),camb);
  if(opts.onClose)B('✖ 關閉',()=>{stop();opts.onClose();},camb);
  function camMode(m){orbit.enabled=m==='free';c1.classList.toggle('on',m==='iso');c2.classList.toggle('on',m==='free');if(m==='iso'){camTween={from:camera.position.clone(),to:ISO.pos.clone(),t0:clock.elapsedTime};orbit.target.copy(ISO.look);}}
  let camTween=null,shake=0;
  /* effects: sparks and number pops in 3D */
  const fx=[];function spark(p,col,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.04,6,5),new THREE.MeshBasicMaterial({color:col,transparent:true}));m.position.copy(p);m.userData.v=new THREE.Vector3((Math.random()-.5)*4,Math.random()*3+1,(Math.random()-.5)*4);m.userData.life=0.6;scene.add(m);fx.push(m);}}
  function pop(p,text,col){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.font='bold 84px sans-serif';x.textAlign='center';x.lineWidth=12;x.strokeStyle='#2b2135';x.strokeText(text,128,96);x.fillStyle=col;x.fillText(text,128,96);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(0.8,0.4,1);s.position.copy(p);s.userData.v=new THREE.Vector3(0,1.2,0);s.userData.life=0.9;s.userData.sprite=true;scene.add(s);fx.push(s);}
  function play(name){if(st.anim&&st.anim.name!=='walk'&&name!=='walk')return;st.anim={name,t0:clock.elapsedTime,hit:false};if(name==='slash')J.trail.clear();}
  const clock=new THREE.Clock();let raf=0;const tipA=new THREE.Vector3(),tipB=new THREE.Vector3();
  function heroUpdate(t,dt){
    let pose=Object.assign({},HERO_REST),y=0,face=FACE;const P=HP.clone();
    const br=Math.sin(t*2.1);pose=addPose(pose,{spine:[0.02*br,0,0],chest:[0.015*br,0,0],shL:[0,0,-0.03*br],shR:[0,0,0.03*br],head:[-0.02*br,Math.sin(t*0.6)*0.08,0]});y=0.008*br;
    const a=st.anim;
    if(a){const e=t-a.t0;
      if(a.name==='slash'){const D=1.15,k=clamp(e/D,0,1);pose=samplePose(SLASH,k);
        /* step in toward the monster and back */
        const go=k<0.42?ease.inOut(clamp((k-0.18)/0.24,0,1)):k<0.7?1:1-ease.inOut((k-0.7)/0.3);P.lerpVectors(HP,MP.clone().addScaledVector(DIR,-1.2),go);y+=Math.sin(Math.PI*clamp((k-0.2)/0.25,0,1))*0.12;
        J.trail.mesh.visible=k>0.3&&k<0.75;
        if(!a.hit&&k>0.5){a.hit=true;hitMon();}
        if(k>=1){st.anim=null;J.trail.mesh.visible=false;}}
      else if(a.name==='hurt'){const D=0.7,k=clamp(e/D,0,1),s=Math.sin(Math.PI*k);pose=addPose(pose,{spine:[-0.35*s,0,0.1*s],chest:[-0.2*s,0,0],head:[-0.3*s,0,0],shL:[-0.6*s,0,-0.5*s],shR:[-0.4*s,0,0.6*s],knL:[0.3*s,0,0],knR:[0.3*s,0,0],hpL:[-0.15*s,0,0],hpR:[-0.15*s,0,0]});P.addScaledVector(DIR,-0.35*s);
        if(e<0.05&&!a.hit){a.hit=true;spark(hero.position.clone().add(new THREE.Vector3(0,1.3,0)),0xff5a5a,10);pop(hero.position.clone().add(new THREE.Vector3(0,2,0)),'-2','#ff6b6b');shake=0.25;if(mon.userData.J)monLunge=t;}
        if(k>=1)st.anim=null;}
      else if(a.name==='walk'){const D=3.2,k=clamp(e/D,0,1),ph=e*TAU*1.6,sw=Math.sin(ph),cw=Math.cos(ph);
        pose=addPose(pose,{hpL:[0.55*sw,0,0],hpR:[-0.55*sw,0,0],knL:[Math.max(0,-cw)*0.9+0.1,0,0],knR:[Math.max(0,cw)*0.9+0.1,0,0],anL:[-0.2*sw,0,0],anR:[0.2*sw,0,0],shL:[-0.5*sw,0,0],shR:[0.5*sw,0,0],elL:[-0.2,0,0],elR:[-0.2,0,0],spine:[0.06,0.12*sw,0],hips:[0,-0.12*sw,0.03*sw]});
        y=Math.abs(Math.sin(ph))*0.05;const ang=k*TAU;P.x+=Math.sin(ang)*0.8;P.z+=(1-Math.cos(ang))*0.6;face=FACE+Math.PI/2+ang;
        if(k>=1)st.anim=null;}
      else if(a.name==='win'){const D=1.6,k=clamp(e/D,0,1),j=Math.sin(Math.PI*clamp(k/0.45,0,1));pose=addPose(pose,{shR:[-2.9*Math.min(1,k*3),0,0.2],elR:[-0.1,0,0],shL:[-0.3,0,-1.2*Math.min(1,k*3)],knL:[0.5*(1-j),0,0],knR:[0.5*(1-j),0,0],spine:[-0.1*j,0,0],head:[-0.2,0,0]});y+=j*0.55;face=FACE*(1-Math.min(1,k*2));
        if(k>=1)st.anim=null;}}
    setPose(J,pose);hero.position.set(P.x,y,P.z);hero.rotation.y=face;
    /* scarf trails and eyes blink */
    J.scarfTail.rotation.x=0.3+Math.sin(t*3)*0.1+(a&&a.name==='slash'?0.8:0);
    const bl=(t%4)>3.85?0.1:1;J.eyes.forEach(e=>e.scale.y=bl);
    if(J.trail.mesh.visible){J.blade.updateWorldMatrix(true,false);tipA.set(0,0.2,0).applyMatrix4(J.blade.matrixWorld);tipB.set(0,0.72,0).applyMatrix4(J.blade.matrixWorld);J.trail.push(tipA,tipB);}
  }
  let monHit=-9,monLunge=-9;
  function hitMon(){const p=mon.position.clone().add(new THREE.Vector3(0,mon.userData.kind==='bat'?1.1:0.6,0));spark(p,0xffd447,18);const dmg=1+(Math.random()<0.3?1:0);pop(p.clone().add(new THREE.Vector3(0,0.6,0)),dmg>1?'-'+dmg*3+'!':'-3',dmg>1?'#ffd447':'#ffffff');shake=0.18;monHit=clock.elapsedTime;st.hp-=dmg;hpBar();
    if(st.hp<=0){mon.userData.dead=true;mon.userData.deadAt=clock.elapsedTime;setTimeout(()=>{spawn(monKey);},2200);}}
  function monUpdate(t,dt){const u=mon.userData;u.update&&u.update(t,st.mon);
    const k=t-monHit;mon.position.copy(MP).addScaledVector(DIR,k<0.4?Math.sin(Math.PI*k/0.4)*0.35:0);st.mon.squash=k<0.5?Math.sin(Math.PI*k/0.5):0;
    if(u.J){const L=t-monLunge;if(L<0.8){st.mon.busy=true;const s=Math.sin(Math.PI*L/0.8);u.J.shR.rotation.x=-0.5-2.2*Math.sin(Math.PI*Math.min(1,L/0.45));u.J.spine.rotation.x=0.05+0.3*s;}else st.mon.busy=false;}
    u.eyes&&u.eyes.forEach(e=>e.scale.y=(t%3.3)>3.18?0.15:1);
    if(u.dead){const d=t-u.deadAt;mon.scale.setScalar(Math.max(0.01,(monKey==='ogre'?0.95:1)*(1-ease.in(clamp(d/0.9,0,1)))));mon.rotation.y+=dt*8;mon.position.y=Math.sin(Math.PI*clamp(d/0.9,0,1))*0.5;if(d<0.05)spark(mon.position.clone().add(new THREE.Vector3(0,0.5,0)),0xffffff,24);}
    else{mon.position.y=0;mon.rotation.y=Math.atan2(-DIR.x,-DIR.z)*0.62;}}
  function loop(){raf=requestAnimationFrame(loop);const dt=Math.min(0.05,clock.getDelta()),t=clock.elapsedTime;
    heroUpdate(t,dt);monUpdate(t,dt);
    for(let i=fx.length-1;i>=0;i--){const m=fx[i];m.userData.life-=dt;m.position.addScaledVector(m.userData.v,dt);if(!m.userData.sprite)m.userData.v.y-=9*dt;m.material.opacity=clamp(m.userData.life*2,0,1);if(m.userData.life<=0){scene.remove(m);fx.splice(i,1);}}
    if(camTween){const k=ease.inOut(clamp((t-camTween.t0)/0.8,0,1));camera.position.lerpVectors(camTween.from,camTween.to,k);camera.lookAt(ISO.look);if(k>=1)camTween=null;}
    if(orbit.enabled)orbit.update();
    if(shake>0){shake-=dt;const s=shake*0.12;camera.position.x+=(Math.random()-.5)*s;camera.position.y+=(Math.random()-.5)*s;}
    renderer.render(scene,camera);}
  const onResize=()=>{renderer.setSize(W(),H());camera.aspect=W()/H();camera.updateProjectionMatrix();fitCam();if(!orbit.enabled){camera.position.copy(ISO.pos);camera.lookAt(ISO.look);}};addEventListener('resize',onResize);
  function stop(){cancelAnimationFrame(raf);removeEventListener('resize',onResize);renderer.dispose();host.innerHTML='';}
  spawn('slime');camMode('iso');loop();
  return {stop,play,spawn,camMode,state:st,three:THREE,scene,camera,renderer,orbit};
}
