/* 咒語勇者3D — the hero made with ComfyUI + TripoSR + Blender (one piece, coloured per vertex), given a skeleton here.
   The bones sit where the body's joints are, with no rest rotation, so the poses are simple angles (same names and
   conventions as the old jointed hero: L limbs on -x, R holds the weapon on +x, arms hang along -y, front is +z).
   Each vertex is bound to the nearest bones allowed for its part of the body (head, arm, leg, trunk).
   Same outside shape as PaperDoll: group, ready, height, play(), setBase(), update(t,dt,walking,face,cam). */
import * as THREE from './three.module.min.js';
import {raw as rawModel,loadAll} from './models.js';
import {weapon,shield,headgear,makeMount} from './battle3d.js';
import {dressHero} from './outfit3d.js';

const JOINTS={hips:[null,-0.02,0.47,-0.03],spine:['hips',0,0.62,-0.03],chest:['spine',0,0.8,-0.03],neck:['chest',0,0.95,-0.02],head:['neck',0,1.03,0],
  shR:['chest',-0.27,0.92,-0.04],elR:['shR',-0.37,0.78,-0.02],haR:['elR',-0.42,0.64,0],
  shL:['chest',0.25,0.92,-0.04],elL:['shL',0.35,0.78,-0.02],haL:['elL',0.4,0.64,0],
  hpR:['hips',-0.21,0.44,-0.03],knR:['hpR',-0.21,0.24,-0.02],anR:['knR',-0.21,0.08,-0.03],
  hpL:['hips',0.18,0.44,-0.03],knL:['hpL',0.19,0.24,-0.02],anL:['knL',0.19,0.08,-0.03]};
const TIP={head:[0,1.7,0],haR:[-0.44,0.55,0.02],haL:[0.42,0.55,0.02],anR:[-0.21,0.02,0.08],anL:[0.19,0.02,0.08]};
/* the poses were written for the sword arm on +x; mirrored here, so twists and sideways swings change sign */
const MIR=a=>[a[0],-a[1],-a[2]];
const CHILD={hips:'spine',spine:'chest',chest:'neck',neck:'head',shL:'elL',elL:'haL',shR:'elR',elR:'haR',hpL:'knL',knL:'anL',hpR:'knR',knR:'anR'};
const NAMES=Object.keys(JOINTS),HIP_Y=0.47;
const at=n=>new THREE.Vector3(JOINTS[n][1],JOINTS[n][2],JOINTS[n][3]);
const end=n=>CHILD[n]?at(CHILD[n]):new THREE.Vector3(...TIP[n]);

/* which bones a vertex may follow, by where it is on the body */
function allowed(x,y,z){const cx=x+0.02,ax=Math.abs(cx);
  if(y>1.0)return ['head','neck'];
  if(y>0.9&&ax<0.24)return ['neck','chest','head'];
  if(y<0.5&&ax<0.36&&z>-0.22){const s=cx<0?'R':'L';return y<0.44?['hp'+s,'kn'+s,'an'+s]:['hips','hp'+s,'kn'+s];}
  if(cx>0&&y<0.74&&z<-0.08&&ax>0.12)return ['hips','spine'];   // the bag behind his hip
  if(ax>(y<0.74?0.275:0.22)&&y>0.5&&y<0.99&&z>-0.24){const s=cx<0?'R':'L';return ['sh'+s,'el'+s,'ha'+s,'chest'];}
  return y<0.58?['hips','spine']:y<0.78?['hips','spine','chest']:['spine','chest','neck'];}
function segDist(p,a,b){const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq()));return p.distanceTo(a.add(ab.multiplyScalar(t)));}

function skin(geo){const pos=geo.attributes.position,n=pos.count,SI=new Uint16Array(n*4),SW=new Float32Array(n*4),p=new THREE.Vector3();
  const seg={};NAMES.forEach(k=>seg[k]=[at(k),end(k)]);
  for(let i=0;i<n;i++){p.fromBufferAttribute(pos,i);const al=allowed(p.x,p.y,p.z);
    const ws=al.map(k=>{const d=segDist(p,seg[k][0].clone(),seg[k][1]);return [NAMES.indexOf(k),1/Math.pow(d+0.03,4)];}).sort((a,b)=>b[1]-a[1]).slice(0,4);
    const s=ws.reduce((a,b)=>a+b[1],0);ws.forEach(([j,w],k)=>{SI[i*4+k]=j;SW[i*4+k]=w/s;});}
  /* where a hand touched the body in the picture the two are fused: cut those few faces so nothing stretches when he moves */
  const arm=NAMES.map(k=>/^(el|ha)/.test(k)),isArm=i=>{let w=0;for(let k=0;k<4;k++)if(arm[SI[i*4+k]])w+=SW[i*4+k];return w;},ix=geo.index;
  if(ix){const o=[];for(let i=0;i<ix.count;i+=3){const a=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)],w=a.map(isArm);if(Math.max(...w)>.6&&Math.min(...w)<.1&&pos.getY(a[0])<0.82)continue;o.push(...a);}geo.setIndex(o);}
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));}

/* ---- poses: angles per bone [x,y,z]; arms hang along -y, negative x lifts a limb forward ---- */
const REST={hips:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[-0.1,0,0],head:[-0.16,0,0],shL:[0.05,0,-0.12],elL:[-0.45,0,0],haL:[0,0,0],shR:[0.1,0,0.15],elR:[-0.7,0,0],haR:[0,0,0],hpL:[0,0,0],knL:[0,0,0],anL:[0,0,0],hpR:[0,0,0],knR:[0,0,0],anR:[0,0,0]};
const POSES={
  idle:{shL:[0.05,0,-0.18],elL:[-0.2,0,0],shR:[0.05,0,0.18],elR:[-0.25,0,0]},
  ready:{},
  wave:{shR:[-2.5,0,0.5],elR:[-0.4,0,0]},wave2:{shR:[-2.5,0,0.1],elR:[-0.75,0,0]},
  wind:{hips:[0,0.35,0],spine:[0.12,0.25,0],chest:[0,0.35,0],shR:[-2.4,0,0.6],elR:[-1.2,0,0],shL:[-0.4,0,-0.5],elL:[-0.8,0,0],hpL:[-0.5,0,0],knL:[0.7,0,0],hpR:[0.25,0,0],knR:[0.3,0,0]},
  swing:{hips:[0,-0.25,0],spine:[0.25,-0.3,0],chest:[0.1,-0.45,0],shR:[-0.3,0,-0.2],elR:[-0.1,0,0],shL:[0.3,0,-0.6],elL:[-0.6,0,0],hpL:[-0.9,0,0],knL:[0.5,0,0],hpR:[0.5,0,0],knR:[0.6,0,0]},
  follow:{hips:[0,-0.35,0],spine:[0.2,-0.4,0],chest:[0.1,-0.5,0],shR:[0.6,0,-0.5],elR:[-0.2,0,0],shL:[0.3,0,-0.6],elL:[-0.6,0,0],hpL:[-0.8,0,0],knL:[0.6,0,0],hpR:[0.5,0,0],knR:[0.6,0,0]},
  hurt:{spine:[-0.35,0,0.1],chest:[-0.2,0,0],head:[-0.3,0,0],shL:[-0.6,0,-0.6],shR:[-0.4,0,0.75],knL:[0.3,0,0],knR:[0.3,0,0]},
  cheer:{shR:[-2.9,0,0.2],elR:[-0.1,0,0],haR:[1.3,0,0],shL:[-0.3,0,-1.3],elL:[-0.3,0,0],spine:[-0.1,0,0],head:[-0.2,0,0]},
  down:{spine:[0.6,0,0],head:[0.4,0,0],knL:[1.2,0,0],knR:[1.2,0,0],hpL:[-0.6,0,0],hpR:[-0.6,0,0],shL:[0.3,0,-0.2],shR:[0.3,0,0.2]},
  ride:{hpL:[-1.3,0,-0.35],knL:[1.4,0,0],hpR:[-1.3,0,0.35],knR:[1.4,0,0],shL:[-0.3,0,-0.2],elL:[-0.6,0,0]}};
const LIFT={cheer:0.25,down:-0.28};
const SEQ={wave:[['wave',.14],['wave2',.12],['wave',.12],['wave2',.12],['idle',.22]],slash:[['wind',.1],['swing',.08],['follow',.16],['ready',.2]],hurt:[['hurt',.08],['hurt',.3],['ready',.25]],win:[['cheer',.25]],lose:[['down',.4]]};
const TRUNK={hips:1,spine:1,chest:1,neck:1,head:1};
const full=n=>{const o={};for(const k in REST){const a=POSES[n]&&POSES[n][k]||REST[k];o[k]=TRUNK[k]?a.slice():MIR(a);}return o;};
const mix=(A,B,t)=>{const o={};for(const k in A)o[k]=[0,1,2].map(i=>A[k][i]+(B[k][i]-A[k][i])*t);return o;};

export class AIHero{
  constructor(gear,opts){opts=opts||{};this.gear=Object.assign({},gear);this.base=opts.base||'idle';this.group=new THREE.Group();
    this.rig=new THREE.Group();this.group.add(this.rig);this.mounted=!!this.gear.m;this.height=1.78;this.face=1;this.walkT=0;this.queue=[];
    this.p=full(this.base);this.from=this.p;this.to=this.p;this.k=1;this.dur=.2;this.lift=0;
    const sh=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=0.01;sh.scale.set(this.mounted?2.2:1,1,0.6);this.group.add(sh);
    this.ready=loadAll(['models.json','models_ai.json','scenery_ai.json']).then(()=>{this.build();return this;});}
  build(){const src=rawModel('hero');if(!src)throw new Error('no AI hero model');let m0=null;src.traverse(o=>{if(o.isMesh&&!m0)m0=o;});
    const geo=m0.geometry.clone();if(!geo.attributes.skinIndex)skin(geo);
    const bones={},list=[];NAMES.forEach(k=>{const b=new THREE.Bone();b.name=k;bones[k]=b;list.push(b);});
    NAMES.forEach(k=>{const par=JOINTS[k][0],p=at(k);if(par){bones[par].add(bones[k]);p.sub(at(par));}bones[k].position.copy(p);});
    /* clothes: colours on the body and pieces on the bones (outfit3d.js) */
    const hung=[],fit=dressHero(geo,this.gear,(bn,o,x,y,z)=>hung.push([bn,o,x,y,z]),this.mounted),mat=fit.material;this.fit=fit;
    hung.forEach(([bn,o,x,y,z])=>{o.traverse(q=>{if(q.isMesh)q.userData.own=1;});const b=at(bn);o.position.set(x-b.x,y-b.y,z-b.z);bones[bn].add(o);});
    const sm=new THREE.SkinnedMesh(geo,mat);sm.castShadow=true;sm.receiveShadow=true;sm.frustumCulled=false;sm.add(bones.hips);sm.updateMatrixWorld(true);sm.bind(new THREE.Skeleton(list));
    this.rig.add(sm);this.J=bones;this.mesh=sm;
    /* gear: sword in the right hand, shield on the left forearm, a hat over the hood */
    const g=this.gear,w=weapon(g.w);if(w){w.position.set(0,-0.02,0.02);w.scale.setScalar(1.15);bones.haR.add(w);this.weapon=w;}
    const s=shield(g.s);if(s){const hold=new THREE.Group();hold.position.set(0.07,-0.08,0.04);hold.rotation.set(0,Math.PI/2,0);hold.scale.setScalar(1.0);bones.elL.add(hold);hold.add(s);}
    if(g.h){const hg=new THREE.Group();hg.position.set(0,0.35,0.03);hg.scale.setScalar(1.9);bones.head.add(hg);headgear(g.h,{head:hg,face:new THREE.Group()});}
    if(this.mounted){const mt=makeMount(g.m);if(mt){mt.scale.setScalar(mt.userData.ai?1.5:2.0);this.mount=mt;this.group.add(mt);mt.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(mt.userData.J.body||mt);
      this.seat=mt.userData.ai?mt.userData.seat*1.5-0.12:bb.max.y-0.06;this.rig.position.y=this.seat-HIP_Y+0.04;this.height=this.seat+1.78-HIP_Y;this.go('ride',.01);}}}
  setBase(n){this.base=n;if(!this.queue.length)this.go(n,.25);}
  go(n,d){this.from=this.p;this.to=full(this.mounted&&(n==='ready'||n==='idle')?'ride':n);if(this.mounted)['hpL','knL','hpR','knR'].forEach(k=>this.to[k]=MIR(POSES.ride[k]));this.toLift=LIFT[n]||0;this.k=0;this.dur=d||.2;}
  play(name){const s=SEQ[name];if(!s)return;this.queue=s.map(x=>x.slice());const [n,d]=this.queue.shift();this.go(n,d);if(name==='win'||name==='lose')this.base=name==='win'?'cheer':'down';}
  update(t,dt,walking,face,cam,yaw){if(!this.J)return;
    if(this.k<1){this.k=Math.min(1,this.k+dt/this.dur);const e=this.k<.5?2*this.k*this.k:1-Math.pow(-2*this.k+2,2)/2;this.p=mix(this.from,this.to,e);this.lift+=((this.toLift||0)-this.lift)*Math.min(1,dt*10);}
    else if(this.queue.length){const [n,d]=this.queue.shift();this.go(n,d);}
    const P={};for(const k in this.p)P[k]=this.p[k].slice();const br=Math.sin(t*2.1);
    P.spine[0]+=0.02*br;P.chest[0]+=0.015*br;P.shL[2]-=0.03*br;P.shR[2]+=0.03*br;P.head[1]+=Math.sin(t*0.6)*0.08;
    let bob=0.006*br;
    if(walking&&!this.mounted){this.walkT+=dt*8.5;const s=Math.sin(this.walkT),c=Math.cos(this.walkT);
      P.hpL[0]+=-0.55*s;P.hpR[0]+=0.55*s;P.knL[0]+=Math.max(0,c)*0.8;P.knR[0]+=Math.max(0,-c)*0.8;P.shL[0]+=0.45*s;P.shR[0]-=0.45*s;P.spine[1]+=0.08*s;bob+=Math.abs(c)*0.04;}
    if(this.mount&&this.mount.userData.update)this.mount.userData.update(t,walking);if(this.fit)this.fit.update(t,walking&&!this.mounted);
    for(const k in P){const b=this.J[k];if(b)b.rotation.set(P[k][0],P[k][1],P[k][2]);}
    this.J.hips.position.y=JOINTS.hips[2]+bob+this.lift;
    if(face)this.face=face;const want=yaw!==undefined?yaw:this.face*Math.PI*0.18;this.group.rotation.y+=(want-this.group.rotation.y)*Math.min(1,dt*10);}
  dispose(){if(this.mesh){this.mesh.traverse(q=>{if(q.userData.own){q.geometry.dispose();q.material.dispose();}});this.mesh.geometry.dispose();this.mesh.material.dispose();}}}
