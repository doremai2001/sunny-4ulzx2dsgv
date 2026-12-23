/* 咒語勇者3D — the pet at the hero's side, growing with its level.
   Level 1-2 plain and small; 3-5 bigger; 6-8 richer colours, a warm rim of light and circling stars; 9-10 a slow sheen of
   colours, more stars and a glowing ring underfoot. Its hat sits on the highest point of its body, its toy lies at its feet. */
import * as THREE from './three.module.min.js';
import {has,make,LOOKT} from './models.js';
const tierOf=l=>l>=9?3:l>=6?2:l>=3?1:0;
const HAT={ph1:0.5,ph2:0.42,ph3:0.62,ph4:0.5,ph5:0.42},TOY={pt1:0.34,pt2:0.36,pt3:0.36,pt4:0.46,pt5:0.38};
let STAR=null;function star(c){if(!STAR){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,r=i%2?0.42:1;i?s.lineTo(Math.cos(a)*r,-Math.sin(a)*r):s.moveTo(Math.cos(a)*r,-Math.sin(a)*r);}
    STAR=new THREE.ExtrudeGeometry(s,{depth:0.3,bevelEnabled:true,bevelSize:0.12,bevelThickness:0.12,bevelSegments:2});STAR.translate(0,0,-0.15);STAR.scale(0.055,0.055,0.055);}
  return new THREE.Mesh(STAR,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.55,roughness:.4}));}
/* toys drawn in code: a red and white ball, a little drum, a box */
function simpleToy(id){const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5}),add=(geo,c,y,rx)=>{const m=new THREE.Mesh(geo,M(c));m.position.y=y;if(rx)m.rotation.x=rx;m.castShadow=true;g.add(m);};
  if(id==='pt1'){add(new THREE.SphereGeometry(.5,28,20),0xffffff,.5);add(new THREE.TorusGeometry(.47,.07,10,36),0xe2453f,.5,Math.PI/2);add(new THREE.TorusGeometry(.47,.07,10,36),0xe2453f,.5);}
  else if(id==='pt3'){add(new THREE.CylinderGeometry(.5,.5,.6,28),0xe2453f,.38);add(new THREE.CylinderGeometry(.53,.53,.09,28),0xffd447,.09);add(new THREE.CylinderGeometry(.53,.53,.09,28),0xffd447,.68);add(new THREE.CylinderGeometry(.47,.47,.04,28),0xfff7e3,.74);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,m=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.56,6),M(0xffd447));m.position.set(Math.cos(a)*.51,.38,Math.sin(a)*.51);m.rotation.set(0,-a,0);m.rotateX(i%2?.4:-.4);g.add(m);}}
  else add(new THREE.BoxGeometry(.9,.6,.6),0xa0622d,.3);
  g.userData.h=id==='pt3'?.78:1;return g;}
/* the top of a model: the middle of its highest slice */
function crownOf(o){const v=new THREE.Vector3(),pts=[];let top=-1e9;o.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(o.matrixWorld).invert();
  o.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position)return;const p=m.geometry.attributes.position,M=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),st=Math.max(1,Math.floor(p.count/1500));for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(M);pts.push(v.x,v.y,v.z);if(v.y>top)top=v.y;}});
  let n=0,x=0,z=0,w0=1e9,w1=-1e9,bot=1e9;for(let i=0;i<pts.length;i+=3){bot=Math.min(bot,pts[i+1]);}
  const cut=top-(top-Math.max(0,bot))*0.14;for(let i=0;i<pts.length;i+=3)if(pts[i+1]>cut){n++;x+=pts[i];z+=pts[i+2];w0=Math.min(w0,pts[i]);w1=Math.max(w1,pts[i]);}
  return n?{x:x/n,y:top,z:z/n,w:w1-w0,H:top-Math.max(0,bot)}:{x:0,y:1,z:0,w:.5,H:1};}
/* a hat or a toy by itself (for the shop pictures and the ball he plays with) */
export function petItem(id){return has(id)?make(id,null):id==='pt5'&&has('chest')?make('chest',null):/^pt/.test(id)?simpleToy(id):null;}
export function makePet(p,makeMonster){const lv=p.lv||1,t=tierOf(lv),g=new THREE.Group();
  const mo=makeMonster(p.kind,p.pal,p.boss,{shine:t>=3?2:t>=2?1:0});g.add(mo);const h=mo.userData.h,c=crownOf(mo),u=mo.userData,parts=[];
  const hat=p.g&&p.g.h;if(hat&&has(hat)){const m=make(hat,null),s=HAT[hat]*Math.max(0.55,Math.min(1.1,c.H*0.75));m.scale.setScalar(s/Math.max(0.05,m.userData.h));m.position.set(c.x,c.y-s*(hat==='ph3'?0.6:hat==='ph1'?0.35:0.28),c.z);const at=u.N&&(u.N.body||u.N.float);g.add(m);parts.push([m,m.position.y,!!u.fly]);}
  const toy=p.g&&p.g.t,tm=toy&&(has(toy)?make(toy,null):toy==='pt5'&&has('chest')?make('chest',null):simpleToy(toy));if(tm){const m=tm,s=TOY[toy]*Math.max(0.6,Math.min(1.2,h*0.8));m.scale.setScalar(s/Math.max(0.05,m.userData.h));m.position.set(0.55*Math.max(1,h*0.9),0,0.3);m.rotation.y=-0.4;g.add(m);}
  const stars=[];if(t>=2){const cs=t>=3?[0xffd447,0x9fe3ff,0xff9ad0,0xfff3b0,0xb0ffb8]:[0xfff3b0,0xffd447];cs.forEach((q,i)=>{const s=star(q);s.scale.setScalar(h*(i%2?0.8:1.15));g.add(s);stars.push(s);});}
  let ring=null;if(t>=3){ring=new THREE.Mesh(new THREE.RingGeometry(0.5*h,0.62*h,40),new THREE.MeshBasicMaterial({color:0xffe48a,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=0.03;g.add(ring);}
  g.userData=Object.assign({},u,{h,tier:t,size:1+0.055*(lv-1),update(tt,st){LOOKT.value=tt;u.update&&u.update(tt,st);const sq=(st&&st.squash)||0;
      parts.forEach(([m,y,fl])=>{m.position.y=y*(1-sq*(fl?0.15:0.28)+(fl?0:Math.sin(tt*2.4+1.2)*0.03))+(fl?Math.sin(tt*3)*0.07:0);});
      stars.forEach((s,i)=>{const a=tt*1.1+i/stars.length*Math.PI*2;s.position.set(Math.cos(a)*0.75*h,h*(0.55+0.3*Math.sin(tt*1.3+i*2)),Math.sin(a)*0.75*h);s.rotation.y=tt*2+i;});
      if(ring){ring.material.opacity=.35+.2*Math.sin(tt*2.5);ring.scale.setScalar(1+.05*Math.sin(tt*2.5));}}});
  return g;}
