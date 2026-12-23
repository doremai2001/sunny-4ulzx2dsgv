/* The hand-drawn hero standing in the 3D world: the paper doll is drawn into a canvas each frame and shown on a card that always faces the camera.
   Its shadow is cut from the same picture, so the ground shows the hero's real outline. */
import * as THREE from './three.module.min.js';
import {load,draw,POSE,walk,mix,HEIGHT,seatOf} from './paperhero.js';
const UNIT=1.78/HEIGHT;               // one drawing unit in world units (the standing hero is 1.78 tall)
const SEQ={slash:[['wind',.1],['swing',.08],['follow',.16],['ready',.2]],hurt:[['hurt',.08],['hurt',.32],['ready',.25]],win:[['cheer',.25]],lose:[['down',.4]]};
export class PaperDoll{
  constructor(gear,opts){opts=opts||{};this.gear=Object.assign({},gear);this.group=new THREE.Group();this.base=opts.base||'idle';
    this.mounted=!!this.gear.m;this.ds=this.mounted?0.42:0.62;              // canvas pixels per drawing unit
    const CW=this.mounted?520:400,CH=this.mounted?560:420;this.cv=document.createElement('canvas');this.cv.width=CW;this.cv.height=CH;this.g=this.cv.getContext('2d');
    this.foot=[CW*(this.mounted?0.5:0.46),CH-14];
    this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=4;
    const w=CW/this.ds*UNIT,h=CH/this.ds*UNIT,geo=new THREE.PlaneGeometry(w,h);geo.translate(w/2-this.foot[0]/CW*w,-h/2+this.foot[1]/CH*h,0);
    this.mat=new THREE.MeshBasicMaterial({map:this.tex,transparent:true,alphaTest:0.35,side:THREE.DoubleSide});
    this.card=new THREE.Mesh(geo,this.mat);this.card.castShadow=true;
    this.card.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:this.tex,alphaTest:0.35});
    this.group.add(this.card);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=0.01;sh.scale.set(this.mounted?2.2:1,1,0.5);this.group.add(sh);
    this.p={...POSE[this.base]};this.from=this.p;this.to=this.p;this.k=1;this.dur=.2;this.queue=[];this.walkT=0;this.face=1;this.H=null;
    this.height=(this.mounted?0:0)+HEIGHT*UNIT;this.ready=load(this.gear,1.4).then(H=>{this.H=H;this.height=(HEIGHT+seatOf(H.mount))*UNIT;return this;});}
  setBase(n){this.base=n;if(!this.queue.length)this.go(n,.25);}
  go(n,d){this.from=this.p;this.to={...POSE[n]};this.k=0;this.dur=d||.2;}
  play(name){const s=SEQ[name];if(!s)return;this.queue=s.map(x=>x.slice());const [n,d]=this.queue.shift();this.go(n,d);if(name==='win'||name==='lose')this.base=name==='win'?'cheer':'down';}
  /* t: seconds; walking: moving on the map; face: 1 right, -1 left; cam: the camera, so the card can face it */
  update(t,dt,walking,face,cam){if(!this.H)return;
    if(walking){this.walkT+=dt*(this.mounted?7:8.5);const w=walk(this.walkT,this.mounted);this.p=mix(this.p,w,Math.min(1,dt*12));this.p.gait=this.mounted?this.walkT:0;}
    else{if(this.k<1){this.k=Math.min(1,this.k+dt/this.dur);const e=this.k<.5?2*this.k*this.k:1-Math.pow(-2*this.k+2,2)/2;this.p=mix(this.from,this.to,e);}
      else if(this.queue.length){const [n,d]=this.queue.shift();this.go(n,d);}
      else if(this.mounted&&this.to!==POSE.ride&&this.base==='idle'){this.go('ride',.2);}
      this.p.gait=0;}
    if(this.mounted&&!walking&&['idle','ready'].includes(this.base)){Object.assign(this.p,{lr:POSE.ride.lr,sr:POSE.ride.sr,ll:POSE.ride.ll,sl:POSE.ride.sl});}
    const blink=(t%3.6)>3.46;const p={...this.p};if(blink&&(p.f==='idle'||p.f==='fight'))p.f='blink';
    const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.cv.width,this.cv.height);g.setTransform(this.ds,0,0,this.ds,this.foot[0],this.foot[1]);
    draw(g,p,this.H,t);this.tex.needsUpdate=true;
    if(face)this.face=face;this.card.scale.x=this.face;
    if(cam){/* turn the card to the camera, standing on its feet */const q=new THREE.Quaternion();this.group.parent&&this.group.parent.getWorldQuaternion(q);q.invert().multiply(cam.quaternion);this.card.quaternion.copy(q);}}
  dispose(){this.tex.dispose();this.mat.dispose();this.card.geometry.dispose();}}
