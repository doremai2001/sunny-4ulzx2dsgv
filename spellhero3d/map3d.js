/* 咒語勇者3D — overworld map trial. Three lands of the hero's level side by side, tap the ground to walk,
   and switch between a fixed 45° follow camera and a free camera you turn with a finger. A trial only: no fights start here. */
import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js';
import {makeHero,makeMonster,makeMount,toon,mesh,cyl,cone,sph,box,setPose,REST,RIDE} from './battle3d.js';
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),col=c=>new THREE.Color(c),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* a seeded random so a land looks the same every time it opens */
function rng(seed){let s=0;for(const c of seed)s=(s*31+c.charCodeAt(0))>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const ZW=26,ZD=30;/* each land is a 26 x 30 field; three side by side */
function hillH(x,z){return Math.sin(x*0.18)*0.35+Math.cos(z*0.15+x*0.05)*0.4+Math.sin((x+z)*0.07)*0.6;}
function treeFor(bio,leaf,r){const t=new THREE.Group();const fc=col(leaf);
  if(bio==='snow'||bio==='mountain'){t.add(mesh(cyl(0.12,0.16,0.7,7),0x8a5a2b,{size:.14,pos:[0,0.35,0]}));[0,1,2].forEach(i=>t.add(mesh(cone(0.75-i*0.18,0.9,8),bio==='snow'?0xe8f4ff:fc,{size:.6,pos:[0,1+i*0.5,0]})));}
  else if(bio==='desert'){t.add(mesh(cyl(0.18,0.2,1.4,9),0x6aa84f,{size:.2,pos:[0,0.7,0]}));[-1,1].forEach(q=>t.add(mesh(cyl(0.11,0.11,0.55,8),0x6aa84f,{size:.11,pos:[q*0.32,0.95,0],rot:[0,0,-q*1.0]})));}
  else if(bio==='beach'){t.add(mesh(cyl(0.1,0.15,2.2,8),0xa0622d,{size:.12,pos:[0.15,1.1,0],rot:[0,0,-0.12]}));for(let i=0;i<6;i++){const a=i/6*TAU;t.add(mesh(box(0.9,0.05,0.26),0x5fae4f,{size:.3,pos:[Math.cos(a)*0.4+0.28,2.2,Math.sin(a)*0.4],rot:[0,-a,-0.45]}));}}
  else if(bio==='space'){t.add(mesh(new THREE.OctahedronGeometry(0.5,0),0x9fe8ff,{size:.5,pos:[0,0.6,0],mat:{emissive:0x2f6f9a,emissiveIntensity:.4}}));}
  else if(bio==='city'||bio==='toy'){t.add(mesh(cyl(0.1,0.14,0.9,8),0x8a5a2b,{size:.12,pos:[0,0.45,0]}));t.add(mesh(sph(0.65,12,10),fc,{size:.65,pos:[0,1.35,0]}));}
  else{t.add(mesh(cyl(0.14,0.2,1.0,8),0x8a5a2b,{size:.18,pos:[0,0.5,0]}));[[0,1.45,0,0.8],[0.38,1.2,0.22,0.55],[-0.36,1.25,-0.1,0.6],[0,1.95,0,0.5]].forEach(([x,y,z,rr])=>t.add(mesh(new THREE.IcosahedronGeometry(rr,1),fc,{size:rr,pos:[x,y,z]})));}
  const s=0.8+r()*0.6;t.scale.setScalar(s);t.rotation.y=r()*TAU;return t;}
function house(c,roof){const g=new THREE.Group();g.add(mesh(box(1.6,1.1,1.4),c,{size:.8,pos:[0,0.55,0]}));
  const rf=mesh(cone(1.35,0.9,4),roof,{size:.9,pos:[0,1.55,0],rot:[0,Math.PI/4,0]});rf.scale.set(1,1,0.85);g.add(rf);
  g.add(mesh(box(0.4,0.65,0.05),0x6b4426,{size:.3,pos:[0,0.33,0.72],out:false}));[-1,1].forEach(s=>g.add(mesh(box(0.3,0.3,0.05),0xbfe3ff,{size:.2,pos:[s*0.5,0.7,0.72],out:false})));return g;}
function dojo(){const g=new THREE.Group();g.add(mesh(cyl(2.2,2.4,0.25,20),0xe3cf9a,{size:2,pos:[0,0.12,0]}));const h=house(0xf3e6c8,0xc9383d);h.scale.setScalar(1.25);h.position.y=0.25;g.add(h);
  [-1.6,1.6].forEach(x=>{g.add(mesh(cyl(0.05,0.05,1.2,6),0x8a5a2b,{size:.06,pos:[x,0.85,1.4]}));g.add(mesh(cyl(0.3,0.3,0.06,16),0xffffff,{size:.3,pos:[x,1.3,1.4],rot:[Math.PI/2,0,0]}));g.add(mesh(cyl(0.18,0.18,0.07,16),0xe2453f,{out:false,pos:[x,1.3,1.43],rot:[Math.PI/2,0,0]}));});return g;}
function lair(){const g=new THREE.Group();g.add(mesh(cyl(3,3.2,0.2,24),0x8f8a80,{size:3,pos:[0,0.1,0]}));
  for(let i=0;i<8;i++){const a=i/8*TAU;g.add(mesh(box(0.5,1.4+(i%2)*0.5,0.5),0x9a948a,{size:.4,pos:[Math.cos(a)*2.7,0.8,Math.sin(a)*2.7],rot:[0,a,0]}));}return g;}
function label(text){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='bold 54px system-ui,sans-serif';x.textAlign='center';x.lineWidth=12;x.strokeStyle='#2b2135';x.strokeText(text,256,84);x.fillStyle='#fff';x.fillText(text,256,84);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(5,1.25,1);s.renderOrder=9;return s;}

export function openMap(host,opts){
  const info=opts.info;host.innerHTML='';host.classList.add('map3d');
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
  host.append(renderer.domElement);renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block';
  const scene=new THREE.Scene();const night=info.w%3===2,sky=night?0x2a3466:info.w%3===1?0xf6c8a0:0xbfe3ff;scene.background=col(sky);scene.fog=new THREE.Fog(sky,24,62);
  const camera=new THREE.PerspectiveCamera(36,1,0.1,200);
  scene.add(new THREE.HemisphereLight(0xffffff,0x6a8a50,night?0.85:1.3));const sun=new THREE.DirectionalLight(night?0xaab8ff:0xfff1d6,night?1.3:2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});sun.shadow.bias=-0.0006;scene.add(sun,sun.target);
  const lands=info.lands,N=lands.length,X0=-(N*ZW)/2,ground=new THREE.Group();scene.add(ground);const solid=[];const mons=[];
  lands.forEach((L,li)=>{const r=rng(L.id),cx=X0+ZW*(li+0.5),GR=new THREE.Color(0x9a9aa2),tone=c=>L.freed?col(c):col(c).lerp(GR,0.4);
    /* rolling ground, coloured by the land, with a darker patch pattern */
    const g=new THREE.PlaneGeometry(ZW,ZD,26,30);g.rotateX(-Math.PI/2);const p=g.attributes.position,cl=[],c1=tone(L.ground),c2=tone(L.ground2||L.ground);
    for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i);p.setY(i,hillH(x,z));const k=(Math.sin(x*0.5)*Math.cos(z*0.4)+1)/2;const cc=c1.clone().lerp(c2,k*0.6);cl.push(cc.r,cc.g,cc.b);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();
    const gm=new THREE.Mesh(g,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toon(0xffffff).gradientMap}));gm.position.x=cx;gm.receiveShadow=true;ground.add(gm);
    /* a winding road through the middle */
    const road=new THREE.Mesh(new THREE.PlaneGeometry(2.4,ZD,1,30),toon(tone(L.road)));road.rotation.x=-Math.PI/2;const rp=road.geometry.attributes.position;
    for(let i=0;i<rp.count;i++){const z=-rp.getY(i);const x=rp.getX(i)+Math.sin(z*0.2+li)*2.2;rp.setX(i,x);rp.setZ(i,hillH(x+cx,z)+0.04);}
    road.geometry.computeVertexNormals();road.position.x=cx;road.receiveShadow=true;ground.add(road);
    for(let i=0;i<34;i++){const x=cx+(r()-0.5)*(ZW-2),z=(r()-0.5)*(ZD-2);if(Math.abs(x-cx-Math.sin(z*0.2+li)*2.2)<2.2)continue;
      const t=treeFor(L.biome,tone(L.leaf).getStyle(),r);t.position.set(x,hillH(x,z),z);ground.add(t);solid.push({x,z,r:0.7});}
    for(let i=0;i<60;i++){const x=cx+(r()-0.5)*ZW,z=(r()-0.5)*ZD;ground.add(mesh(sph(0.08,6,5),[0xffffff,0xffd447,0xff8fb0,0xa58ae6][i%4],{out:false,pos:[x,hillH(x,z)+0.08,z]}));}
    /* a village house, the training hut, the boss lair */
    const hx=cx-6,hz=-6;const h=house(tone('#f3e6c8'),tone('#b8503a'));h.position.set(hx,hillH(hx,hz),hz);h.rotation.y=0.4;ground.add(h);solid.push({x:hx,z:hz,r:1.3});
    const dx=cx+6,dz=6;const d=dojo();d.position.set(dx,hillH(dx,dz)-0.1,dz);d.rotation.y=-0.5;ground.add(d);solid.push({x:dx,z:dz,r:2});
    const lx=cx+5,lz=-9;const lr=lair();lr.position.set(lx,hillH(lx,lz)-0.05,lz);ground.add(lr);
    if(L.boss){const b=makeMonster(L.boss.kind,L.boss.pal,true);const s=2.2/Math.max(1,b.userData.h)*1.6;b.scale.setScalar(s);b.position.set(lx,hillH(lx,lz)+0.2,lz);b.rotation.y=0.3;ground.add(b);mons.push({o:b,boss:1,x:lx,z:lz,home:[lx,lz]});}
    const lb=label((L.icon||'')+' '+L.en+' '+L.zh);lb.position.set(cx,6.5,-ZD/2+3);ground.add(lb);
    /* wandering monsters */
    (L.mobs||[]).forEach((m,k)=>{for(let j=0;j<2;j++){const o=makeMonster(m.kind,m.pal,false);const s=1.0/Math.max(0.6,o.userData.h)*1.1;o.scale.setScalar(s);const x=cx+(r()-0.5)*16,z=(r()-0.5)*18;o.position.set(x,hillH(x,z),z);ground.add(o);
      mons.push({o,x,z,home:[x,z],tx:x,tz:z,wait:r()*3,fly:o.userData.fly});}});
  });
  /* edges: low hills of rock around the whole map */
  const W=N*ZW;for(let i=0;i<=40;i++){const f=i/40;[[X0+f*W,-ZD/2-0.6],[X0+f*W,ZD/2+0.6]].forEach(([x,z])=>ground.add(mesh(new THREE.DodecahedronGeometry(R(0.8,1.5),0),0x9a948a,{size:1,pos:[x,0.2,z]})));}
  for(let i=0;i<=16;i++){const z=-ZD/2+i/16*ZD;[X0-0.6,X0+W+0.6].forEach(x=>ground.add(mesh(new THREE.DodecahedronGeometry(R(0.8,1.5),0),0x9a948a,{size:1,pos:[x,0.2,z]})));}
  /* the hero */
  const hero=makeHero(info.gear),HJ=hero.userData.J,mount=info.gear.m?makeMount(info.gear.m):null,me=new THREE.Group();me.add(hero);if(mount){me.add(mount);hero.position.y=mount.userData.J.saddleY-0.86;}
  me.scale.setScalar(1.05);scene.add(me);const pos=new THREE.Vector3(X0+ZW*0.5,0,8),goal=pos.clone();let face=Math.PI,moving=false;
  let pet=null;if(info.pal){pet=makeMonster(info.pal.kind,info.pal.pal,info.pal.boss);pet.scale.setScalar(0.55/Math.max(0.6,pet.userData.h)*1.1);scene.add(pet);pet.position.copy(pos).add(new THREE.Vector3(-1.2,0,0.6));}
  const marker=new THREE.Mesh(new THREE.RingGeometry(0.3,0.42,24),new THREE.MeshBasicMaterial({color:0xffd447,transparent:true,opacity:.9}));marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
  /* cameras */
  const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=6;orbit.maxDistance=30;orbit.maxPolarAngle=Math.PI*0.47;orbit.enabled=false;
  let mode='fixed';const FIX=new THREE.Vector3(0,8,8);
  function setMode(m){mode=m;orbit.enabled=m==='free';if(m==='free'){orbit.target.copy(pos).add({x:0,y:1,z:0});}ui.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m));hint.textContent=m==='free'?'一根手指拖曳轉動畫面，兩指縮放；點一下地面走路':'點一下地面走路';}
  /* UI */
  const ui=document.createElement('div');ui.className='m3ui';ui.innerHTML='<button data-m="fixed">🎥 45度跟隨</button><button data-m="free">🔄 自由視角</button><button data-x="1">✖ 關閉</button>';host.append(ui);
  const hint=document.createElement('div');hint.className='m3hint';host.append(hint);const toast=document.createElement('div');toast.className='m3toast';host.append(toast);
  ui.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)close();else setMode(b.dataset.m);};
  /* tap to walk: a short press without dragging */
  const ray=new THREE.Raycaster();let down=null;
  renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};});
  renderer.domElement.addEventListener('pointerup',e=>{if(!down)return;const d=Math.hypot(e.clientX-down.x,e.clientY-down.y);if(d>8||performance.now()-down.t>450){down=null;return;}down=null;
    const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height*2-1)},camera);
    const hit=ray.intersectObjects(ground.children,true)[0];if(!hit)return;goal.set(clamp(hit.point.x,X0+0.5,X0+W-0.5),0,clamp(hit.point.z,-ZD/2+0.5,ZD/2-0.5));marker.visible=true;marker.position.set(goal.x,hillH(goal.x,goal.z)+0.06,goal.z);});
  let tToast=0;const say=t=>{toast.textContent=t;toast.classList.add('on');tToast=performance.now()+1800;};
  function resize(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<0.9?48:36;camera.updateProjectionMatrix();FIX.set(0,w/h<0.9?10:8,w/h<0.9?9.5:8);}
  addEventListener('resize',resize);resize();setMode('fixed');
  const clock=new THREE.Clock();let raf=0,alive=true,walkPh=0;const tmp=new THREE.Vector3();
  function frame(){if(!alive)return;raf=requestAnimationFrame(frame);const dt=Math.min(0.05,clock.getDelta()),t=clock.elapsedTime;
    /* walk toward the goal, slide around trees and houses */
    tmp.subVectors(goal,pos);tmp.y=0;const dist=tmp.length();moving=dist>0.15;
    if(moving){const sp=(mount?5.2:3.6)*dt;tmp.normalize();const nx=pos.x+tmp.x*Math.min(sp,dist),nz=pos.z+tmp.z*Math.min(sp,dist);let ok=true;
      for(const s of solid){if(Math.hypot(nx-s.x,nz-s.z)<s.r+0.35){ok=false;break;}}
      if(ok){pos.x=nx;pos.z=nz;}else{const sx=pos.x+tmp.z*sp,sz=pos.z-tmp.x*sp;if(!solid.some(s=>Math.hypot(sx-s.x,sz-s.z)<s.r+0.35)){pos.x=sx;pos.z=sz;}else goal.copy(pos);}
      const want=Math.atan2(tmp.x,tmp.z);let d=want-face;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;face+=d*Math.min(1,dt*10);}else marker.visible=false;
    pos.y=hillH(pos.x,pos.z);me.position.copy(pos);me.rotation.y=face;
    /* body: walking swing, or breathing */
    walkPh+=dt*(moving?(mount?7:9):0);const sw=moving?Math.sin(walkPh):0,P=Object.assign({},REST);
    if(mount){Object.assign(P,RIDE);mount.userData.update(t,moving);}
    else if(moving){P.hpL=[sw*0.6,0,0];P.hpR=[-sw*0.6,0,0];P.knL=[Math.max(0,-sw)*0.9,0,0];P.knR=[Math.max(0,sw)*0.9,0,0];P.shL=[-sw*0.5,0,-0.12];P.shR=[sw*0.5,0,0.15];P.spine=[0.08,0,0];}
    P.head=[0,Math.sin(t*0.7)*0.1,0];setPose(HJ,P);hero.position.y=(mount?mount.userData.J.saddleY-0.86:0)+(moving&&!mount?Math.abs(Math.cos(walkPh))*0.05:Math.sin(t*2)*0.008);
    if(HJ.scarfTail)HJ.scarfTail.rotation.x=0.3+(moving?0.7:0)+Math.sin(t*4)*0.1;if(HJ.cape)HJ.cape.rotation.x=0.15+(moving?0.5:0);
    HJ.eyes.forEach(e=>e.scale.y=(t%4)>3.85?0.1:1);
    if(pet){tmp.set(pos.x-Math.sin(face)*1.3,0,pos.z-Math.cos(face)*1.3);const pp=pet.position;pp.x+=(tmp.x-pp.x)*dt*3;pp.z+=(tmp.z-pp.z)*dt*3;pp.y=hillH(pp.x,pp.z)+Math.abs(Math.sin(t*6))*0.08;pet.rotation.y=face;pet.userData.update&&pet.userData.update(t,{frame:0,squash:0});}
    /* monsters wander near home; touching one shows a note in this trial */
    for(const m of mons){const u=m.o.userData;u.update&&u.update(t,{frame:(t*60|0),squash:0,busy:false});
      if(!m.boss){m.wait-=dt;if(m.wait<=0){m.tx=m.home[0]+R(-3,3);m.tz=m.home[1]+R(-3,3);m.wait=R(2,5);}
        const dx=m.tx-m.x,dz=m.tz-m.z,dd=Math.hypot(dx,dz);if(dd>0.1){m.x+=dx/dd*dt*0.9;m.z+=dz/dd*dt*0.9;m.o.rotation.y=Math.atan2(dx,dz);}m.o.position.set(m.x,hillH(m.x,m.z),m.z);}
      if(Math.hypot(m.x-pos.x,m.z-pos.z)<(m.boss?3:1.1)&&performance.now()>tToast){say(m.boss?'魔王！（試玩版不會開打）':'碰到怪物了！正式版會在這裡進入戰鬥');if(!m.boss){m.x+=(m.x-pos.x)*1.5;m.z+=(m.z-pos.z)*1.5;}}}
    if(performance.now()>tToast)toast.classList.remove('on');
    /* camera */
    const look=tmp.copy(pos).add({x:0,y:1,z:0});
    if(mode==='fixed'){camera.position.lerp(look.clone().add(FIX),Math.min(1,dt*4));camera.lookAt(look);}
    else{const d=look.clone().sub(orbit.target);orbit.target.add(d);camera.position.add(d);orbit.update();}
    sun.position.copy(pos).add({x:-8,y:16,z:10});sun.target.position.copy(pos);
    renderer.render(scene,camera);}
  frame();
  function close(){alive=false;cancelAnimationFrame(raf);removeEventListener('resize',resize);orbit.dispose();renderer.dispose();host.innerHTML='';host.classList.remove('map3d');opts.onClose&&opts.onClose();}
  return {close,setMode,get mode(){return mode;},pos,goal,renderer,scene,camera,frame};
}
