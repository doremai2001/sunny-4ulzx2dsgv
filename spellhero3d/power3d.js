/* 咒語勇者3D — walking out of the training ground: the hero, in 3D, glowing and stronger.
   The page's own card (the words, the XP bar) stays; this draws the hero where the 2D drawing was, with rings of light
   climbing the body and sparks rising, and a burst and a jump when the level goes up. */
import {THREE,lookUp,envFor} from './battle3d.js';
import {AIHero} from './aihero.js';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const FOV=26,DIST=12,VH=2*DIST*Math.tan(FOV/2*Math.PI/180);
let V=null;
const glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
export function open(host,info){close();const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=THREE.SRGBColorSpace;lookUp(r);r.setClearColor(0,0);
  const cv=r.domElement;cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block';
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(FOV,1,.5,60);cam.position.set(0,0,DIST);cam.lookAt(0,0,0);scene.environment=envFor(r);scene.environmentIntensity=.5;
  scene.add(new THREE.HemisphereLight(0xfff3dc,0x35507a,.95));const sun=new THREE.DirectionalLight(0xfff1d6,2.1);sun.position.set(-3,6,8);scene.add(sun);const lamp=new THREE.PointLight(0xffd447,0,12,1.6);scene.add(lamp);
  const root=new THREE.Group();scene.add(root);const H=new AIHero(info.gear||{},{base:'ready'});H.group.visible=false;root.add(H.group);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(1,40),glow(0xffd447,.55));disc.rotation.x=-Math.PI/2;disc.position.y=.02;root.add(disc);
  const rings=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.62,.035,8,48),glow(0xffe37a,.9));m.rotation.x=Math.PI/2;root.add(m);return m;});
  const shock=new THREE.Mesh(new THREE.TorusGeometry(1,.05,8,64),glow(0xffffff,0));shock.rotation.x=Math.PI/2;shock.position.y=.1;root.add(shock);
  const G=new THREE.OctahedronGeometry(.045,0),sparks=[];for(let i=0;i<34;i++){const m=new THREE.Mesh(G,glow([0xffd447,0xfff3b0,0xffffff,0x9fe3ff][i%4],.95));m.userData={a:Math.random()*TAU,r:.5+Math.random()*.9,sp:.35+Math.random()*.5,ph:Math.random()};root.add(m);sparks.push(m);}
  const burst=[];for(let i=0;i<28;i++){const m=new THREE.Mesh(G,glow([0xffd447,0xffffff,0xff9ad0,0x9fe3ff][i%4],0));m.scale.setScalar(1.8);const a=i/28*TAU,e=.2+Math.random()*1.0;m.userData.v=new THREE.Vector3(Math.cos(a)*Math.cos(e),Math.sin(e)*1.2,Math.sin(a)*Math.cos(e)*.5).multiplyScalar(2.2+Math.random()*1.6);root.add(m);burst.push(m);}
  V={host,r,cv,scene,cam,root,H,disc,rings,shock,sparks,burst,lamp,el:info.heroEl,up:!!info.up,clock:new THREE.Clock(),t:0,raf:0,on:true,won:false,up2:false};
  H.ready.then(()=>{if(V&&V.H===H)H.group.visible=true;});const rays=host.querySelector('.rays');if(rays)rays.after(cv);else host.prepend(cv);frame();return true;}
export function close(){if(!V)return;const v=V;V=null;v.on=false;cancelAnimationFrame(v.raf);v.H.dispose();v.cv.remove();v.r.dispose();v.r.forceContextLoss&&v.r.forceContextLoss();}
export const isOpen=()=>!!V;
function frame(){if(!V||!V.on)return;V.raf=requestAnimationFrame(frame);step(Math.min(.05,V.clock.getDelta()));}
function step(dt){const v=V;v.t+=dt;const t=v.t,w=Math.max(40,v.host.clientWidth),h=Math.max(40,v.host.clientHeight);if(w!==v.w||h!==v.h){v.w=w;v.h=h;v.r.setSize(w,h,false);v.cam.aspect=w/h;v.cam.updateProjectionMatrix();}
  /* stand where the 2D drawing stood, as tall as it was */
  const R=v.host.getBoundingClientRect(),e=v.el&&v.el.getBoundingClientRect(),VW=VH*w/h;let x=0,y=-1.4,s=1.6;if(e&&e.height>4){x=((e.left+e.width/2-R.left)/R.width-.5)*VW;y=(.5-(e.bottom-R.top)/R.height)*VH;s=e.height/R.height*VH/1.95;}
  const rise=clamp(t/1.1,0,1),er=1-Math.pow(1-rise,3),T=v.up?1.3:9e9,f=t-T,jump=f>0&&f<.7?Math.sin(f/.7*Math.PI)*.45:0;
  v.root.position.set(x,y+jump*s,0);v.root.scale.setScalar(s*(.82+.18*er));
  if(!v.won&&t>.55){v.won=true;v.H.play('win');}if(v.up&&!v.up2&&f>0){v.up2=true;v.H.play('win');}
  v.H.update(t,dt,false,1,v.cam,Math.sin(t*.9)*.35);
  v.disc.scale.setScalar(.85+Math.sin(t*5)*.08+(f>0?Math.max(0,.6-f):0));v.disc.material.opacity=.4+.15*Math.sin(t*5);
  v.rings.forEach((m,i)=>{const k=((t*.55+i/3)%1);m.position.y=.1+k*1.9;const wd=.62*(1-.35*k)*(1+.08*Math.sin(t*9+i));m.scale.set(wd/.62,wd/.62,1);m.material.opacity=.85*Math.sin(k*Math.PI);});
  v.sparks.forEach(m=>{const u=m.userData,k=((t*u.sp+u.ph)%1),a=u.a+t*1.4;m.position.set(Math.cos(a)*u.r*(1-.3*k),k*2.6,Math.sin(a)*u.r*.6);m.rotation.set(t*4,t*3,0);m.scale.setScalar((1.2+Math.sin(t*12+u.a)*.6)*Math.sin(k*Math.PI));});
  v.lamp.position.set(x,y+1.2*s,2.2);v.lamp.intensity=14+Math.sin(t*6)*4+(f>0&&f<.5?80*(1-f/.5):0);
  if(f>0&&f<1.2){const k=f/1.2;v.shock.scale.setScalar(.3+k*3.4);v.shock.material.opacity=.9*(1-k);v.burst.forEach(m=>{m.position.set(0,1.1,0).addScaledVector(m.userData.v,f).y-=2.2*f*f;m.material.opacity=1-k;m.rotation.x=f*9;});}else{v.shock.material.opacity=0;v.burst.forEach(m=>m.material.opacity=0);}
  v.r.render(v.scene,v.cam);}
export const _t={stop(){if(V){cancelAnimationFrame(V.raf);V.on=false;}},step(d){if(V){const n=Math.max(1,Math.round(d/.05));for(let i=0;i<n;i++)step(.05);}},get v(){return V;}};
