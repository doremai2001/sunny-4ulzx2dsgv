/* 咒語勇者3D — the two small friends of the hidden story, modelled by hand: 小空白 (a blank letter tile) and 小霧 (a little fog).
   Same outside shape as the other creatures: userData {h, fly, update(t,{squash,walk})}. Flags: scarf, crown, sad, open. */
import * as THREE from './three.module.min.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.62},o)),INK=0x2b2135,G={};
const geo=(k,f)=>G[k]||(G[k]=f()),put=(g,ge,m,x,y,z)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
const ball=(r)=>geo('b'+r,()=>new THREE.SphereGeometry(r,20,14)),cap=(r,l)=>geo('c'+r+','+l,()=>new THREE.CapsuleGeometry(r,l,6,12));
function face(g,z,o,ex,ey){const k=M(INK,{roughness:.25}),w=new THREE.MeshBasicMaterial({color:0xffffff}),eyes=[];
  [-1,1].forEach(q=>{const e=new THREE.Group();e.position.set(q*ex,ey,z);const b=put(e,ball(.062),k,0,0,0);b.scale.set(.8,1.12,.5);b.castShadow=false;const s=put(e,ball(.02),w,q*-.004+.016,.03,.03);s.castShadow=false;g.add(e);eyes.push(e);
    const c=put(g,ball(.055),M(0xff9d9d,{transparent:true,opacity:.6}),q*(ex+.105),ey-.12,z-.012);c.scale.set(1,.68,.3);c.castShadow=false;});
  if(o.open){const m=put(g,ball(.05),M(0x5a2f6a),0,ey-.14,z);m.scale.set(.8,1.15,.4);m.castShadow=false;}
  else{const m=put(g,geo('sm',()=>new THREE.TorusGeometry(.062,.013,8,18,Math.PI)),k,0,o.sad?ey-.19:ey-.12,z+.004);m.rotation.z=o.sad?0:Math.PI;m.castShadow=false;}
  return eyes;}
function crown(g,y,s){const m=M(0xeaf6ff,{roughness:.3,metalness:.15}),c=new THREE.Group();c.position.y=y;c.scale.setScalar(s);const r=put(c,geo('cr',()=>new THREE.CylinderGeometry(.2,.19,.09,20,1,true)),m,0,0,0);r.material.side=THREE.DoubleSide;for(let i=0;i<6;i++){const a=i/6*6.283;put(c,geo('cp',()=>new THREE.ConeGeometry(.06,.16,8)),m,Math.cos(a)*.18,.11,Math.sin(a)*.18);}g.add(c);return c;}
export function tileKid(o){o=o||{};const R=new THREE.Group(),b=new THREE.Group();R.add(b);const cream=M(0xfffcf2,{roughness:.55}),limb=M(0xf0e4cb);
  put(b,geo('body',()=>new RoundedBoxGeometry(.68,.76,.3,5,.11)),cream,0,.6,0);
  const line=M(0xcdbfa6);for(let i=0;i<4;i++)put(b,geo('dash',()=>new THREE.BoxGeometry(.075,.022,.01)),line,-.165+i*.11,.33,.152).castShadow=false;
  const eyes=face(b,.152,o,.12,.66),legs=[-1,1].map(q=>{const p=new THREE.Group();p.position.set(q*.14,.24,0);put(p,cap(.055,.1),limb,0,-.1,0);const f=put(p,ball(.075),limb,0,-.185,.03);f.scale.set(1,.6,1.35);R.add(p);return p;});
  const arms=[-1,1].map(q=>{const p=new THREE.Group();p.position.set(q*.35,.62,0);p.rotation.z=q*.5;put(p,cap(.05,.16),limb,0,-.13,0);put(p,ball(.065),limb,0,-.25,0);b.add(p);return p;});let tail=null;
  if(o.scarf){const s=M(0xe2453f,{roughness:.85});const t=put(b,geo('sc',()=>new RoundedBoxGeometry(.76,.13,.39,4,.06)),s,0,.31,0);t.rotation.z=.03;tail=new THREE.Group();tail.position.set(-.24,.3,.18);put(tail,geo('st',()=>new RoundedBoxGeometry(.13,.27,.05,3,.02)),s,0,-.13,.01);b.add(tail);}
  if(o.crown)crown(b,1.02,1.05);
  R.userData={h:o.crown?1.18:1.0,fly:false,update(t,st){st=st||{};const w=st.walk?1:0,sq=st.squash||0,s=Math.sin(t*(w?11:2.2));b.scale.set(1+sq*.18,1-sq*.22+Math.sin(t*2.4)*.012,1+sq*.12);b.position.y=w?Math.abs(s)*.045:0;b.rotation.z=w?s*.06:Math.sin(t*1.3)*.02;legs.forEach((l,i)=>{l.rotation.x=w?(i?s:-s)*.75:0;});arms.forEach((a,i)=>{const q=i?1:-1;a.rotation.x=w?(i?-s:s)*.6:0;a.rotation.z=q*(.5+(st.up||0)*2+Math.sin(t*2+i)*.06);});if(tail)tail.rotation.z=Math.sin(t*3)*.12+(w?.3:0);eyes.forEach(e=>{e.scale.y=(t%3.7)>3.55?.12:1;});}};return R;}
export function fogKid(o){o=o||{};const R=new THREE.Group(),b=new THREE.Group();R.add(b);b.position.y=.08;const m=M(o.grey?0xb9b6c2:0xc9b6f6,{roughness:.8,emissive:0x5a48a0,emissiveIntensity:.12}),P=[[0,.36,0,.34],[-.27,.27,.02,.23],[.28,.28,.02,.24],[-.15,.55,-.02,.22],[.16,.58,-.03,.23],[0,.2,.08,.25],[.02,.4,-.16,.26]],pf=P.map(p=>{const s=put(b,ball(p[3]),m,p[0],p[1],p[2]);return [s,p];});
  const eyes=face(b,.325,o,.125,.42);if(o.scarf){const s=put(b,geo('fs',()=>new THREE.TorusGeometry(.35,.055,10,32)),M(0xe2453f,{roughness:.85}),0,.17,.02);s.rotation.x=Math.PI/2;s.scale.z=1.25;}
  if(o.crown)crown(b,.8,.95);
  R.userData={h:o.crown?.98:.84,fly:false,mat:m,update(t,st){st=st||{};const w=st.walk?1:0,sq=st.squash||0;pf.forEach(([s,p],i)=>{const k=1+Math.sin(t*(w?6:2.1)+i*1.4)*.045;s.scale.setScalar(k);});b.scale.set(1+sq*.2,1-sq*.25+Math.sin(t*2)*.03,1+sq*.2);b.position.y=.08+Math.sin(t*1.8)*.035;b.rotation.z=w?-.1:Math.sin(t*1.1)*.03;eyes.forEach(e=>{e.scale.y=(t%4.1)>3.95?.12:1;});}};return R;}
export const KIDS={tilekid:()=>tileKid({scarf:1}),fogkid:()=>fogKid({scarf:1,open:1})};
