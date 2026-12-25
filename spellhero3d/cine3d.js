/* 咒語勇者3D — story scenes acted out live in 3D. One valley serves the whole opening, so the child sees the same place
   happy, robbed of its names, full of monsters, and saved. Each shot is a function of the seconds since it began, so it can
   be replayed or jumped to; after its last action it keeps breathing until Next is tapped.
   The hero wears the player's own gear and brings the player's own pet. */
import {THREE,mesh,cyl,cone,sph,box,toon,groundMat,makeMonster,lookUp,envFor} from './battle3d.js';
import {AIHero} from './aihero.js';
import {Scenery,has as hasS} from './scenery3d.js';
import {has as hasM,make as makeM} from './models.js';
import {makePet} from './pet3d.js';
const TAU=Math.PI*2,col=c=>new THREE.Color(c),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
/* 0→1 between seconds a and b, easing in and out */
const seg=(t,a,b)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k);},out=(t,a,b)=>{const k=clamp((t-a)/(b-a),0,1);return 1-Math.pow(1-k,3);};
const pop=(t,a)=>{const k=clamp((t-a)/0.45,0,1);return k<=0?0:k>=1?1:1+Math.pow(2,-9*k)*Math.sin((k*9-0.75)*TAU/3)*-1;};
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647;}

/* ---- letter tiles, like the ones the child spells with ---- */
const TEX={};function letterTex(ch){if(TEX[ch])return TEX[ch];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#2b2135';x.font='700 96px "Andika","Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  if(ch==='_')x.fillRect(30,92,68,12);else x.fillText(ch,64,66);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return TEX[ch]=t;}
function tile(ch,blank){const g=new THREE.Group(),b=mesh(box(0.42,0.46,0.16),blank?0xfffdf5:0xffd447);g.add(b);const f=new THREE.Mesh(new THREE.PlaneGeometry(0.36,0.36),new THREE.MeshBasicMaterial({map:letterTex(ch),transparent:true,depthWrite:false,toneMapped:false}));f.position.z=0.083;g.add(f);
  const k=f.clone();k.rotation.y=Math.PI;k.position.z=-0.083;g.add(k);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
function word(txt,blank){const g=new THREE.Group();g.userData.tiles=txt.split('').map((ch,i)=>{const t=tile(blank?'_':ch,blank);t.position.x=(i-(txt.length-1)/2)*0.48;t.userData.x=t.position.x;g.add(t);return t;});return g;}
/* a soft round puff of smoke made of a few white balls */
function puff(){const g=new THREE.Group(),r=rng(77),M=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true});for(let i=0;i<12;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.3,14,10),M);s.userData.v=[(r()-.5)*2,r()*1.4,(r()-.5)*1.4];g.add(s);}g.visible=false;
  g.userData.play=(t,a)=>{const k=(t-a)/0.8;g.visible=k>0&&k<1;if(!g.visible)return;M.opacity=1-k*k;g.children.forEach(s=>{const v=s.userData.v,e=1-Math.pow(1-k,2);s.position.set(v[0]*e*0.85,0.35+v[1]*e*0.7,v[2]*e*0.7);s.scale.setScalar(0.6+e*0.6);});};return g;}
function emojiSprite(ch){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,toneMapped:false}));}

/* ---- the valley ---- */
function valley(scene){const g=new THREE.Group();scene.add(g);const r=rng(4242);
  /* rolling ground: flat in the middle, rising into hills behind */
  const geo=new THREE.PlaneGeometry(60,50,90,75);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,cl=[],A=col('#8fce63'),B=col('#6fb24c'),C=col('#a9d86f');
  const hgt=(x,z)=>{const d=Math.max(0,Math.hypot(x*0.75,z+1)-7.5);return Math.min(5.5,d*d*0.035)*(0.7+0.5*Math.sin(x*0.35+1)*Math.cos(z*0.3))*(z<3?1:0.25);};
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-6;p.setZ(i,z);p.setY(i,hgt(x,z));const k=(Math.sin(x*0.7)*Math.cos(z*0.6)+1)/2;const c=A.clone().lerp(k>.5?C:B,Math.abs(k-.5)*1.3);cl.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));geo.computeVertexNormals();const gm=new THREE.Mesh(geo,groundMat(col('#ffffff'),{vc:true,rep:14}));gm.receiveShadow=true;g.add(gm);
  /* the road, winding away to the far castle */
  const path=[];for(let i=0;i<=40;i++){const f=i/40,z=14-f*28;path.push([(f<.25?0:Math.sin((f-.25)*5.6)*1.7*(f-.25)*2)+0.1,z,1.05-0.5*f]);}
  const rp=[],ri=[];path.forEach(([x,z,w],i)=>{rp.push(x-w,hgt(x-w,z)+0.03,z,x+w,hgt(x+w,z)+0.03,z);if(i){const a=i*2;ri.push(a-2,a-1,a,a-1,a+1,a);}});const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(rp.map((_,i)=>i%2?0:0).slice(0,path.length*4),2));rg.setIndex(ri);rg.computeVertexNormals();
  const road=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:0xd9b98a,roughness:1,side:THREE.DoubleSide}));road.receiveShadow=true;g.add(road);
  /* far hills and a castle on the horizon */
  [[-15,-26,9,'#7dba62'],[2,-30,12,'#6fae5e'],[17,-27,10,'#86c06a'],[-27,-22,8,'#79b560'],[28,-22,8,'#74b05c']].forEach(([x,z,s,c])=>{const h=new THREE.Mesh(new THREE.SphereGeometry(s,32,20),new THREE.MeshStandardMaterial({color:c,roughness:1}));h.scale.y=0.55;h.position.set(x,-0.6,z);g.add(h);});
  const cs=new THREE.Group(),W=0xd8d2e4,Rf=0x8a6fd0;[[0,3.4,0.8],[-1.5,2.4,0.6],[1.5,2.4,0.6],[-0.8,2.9,.45],[0.9,2.7,.45]].forEach(([x,h,rad])=>{cs.add(mesh(cyl(rad,rad*1.1,h,16),W,{pos:[x,h/2,0]}));cs.add(mesh(cone(rad*1.35,rad*2.1,16),Rf,{pos:[x,h+rad,0]}));});cs.add(mesh(box(3.2,1.5,0.9),W,{pos:[0,0.75,0.1]}));cs.position.set(3.2,5.6,-26);cs.scale.setScalar(1.25);g.add(cs);
  /* woods, flowers and grass */
  const sc=new Scenery(),hold=new THREE.Group(),keep=(x,z)=>Math.abs(x)<5.4&&z>-4.6&&z<6.5;g.add(hold);
  const put=(k,x,z,h)=>{if(hasS(k))sc.add(k,x,z,h,r()*TAU);};
  for(let i=0;i<120;i++){const x=(r()-.5)*42,z=5-r()*22;if(keep(x,z)||Math.abs(x-path[clamp(Math.round((14-z)/28*40),0,40)][0])<2.2||hgt(x,z)>1.3)continue;put(['tree_oak','tree_pine','tree_fruit','tree_blossom','tree_oak'][Math.floor(r()*5)],x,z,2.5+r()*1.5);}
  for(let i=0;i<70;i++){const x=(r()-.5)*15,z=5.5-r()*10,k=Math.abs(x)<1.9;if(k||Math.hypot(x+3.4,z+2.4)<2||Math.hypot(x-3.5,z+2.2)<1||Math.hypot(x-1.9,z+0.3)<0.9)continue;put(['flowers_mix','flowers_daisy','flowers_tulip','flowers_pink'][Math.floor(r()*4)],x,z,0.3+r()*0.18);}
  [[-6.3,1.5],[6.2,0.8],[5.6,3.6],[-5.9,4]].forEach(([x,z])=>put('bush',x,z,0.8+r()*0.3));sc.build(hold);
  const tg=new THREE.ConeGeometry(0.04,0.24,4);tg.translate(0,0.12,0);const N=900,im=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({roughness:1}),N),d=new THREE.Object3D();for(let i=0;i<N;i++){let x,z;do{x=(r()-.5)*22;z=7-r()*15;}while(Math.abs(x-0.1)<1.25&&z>-3);d.position.set(x,hgt(x,z),z);d.rotation.set((r()-.5)*.5,r()*3,(r()-.5)*.5);d.scale.setScalar(0.7+r()*0.8);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col(['#5fae3f','#79c24e','#4f9a3a'][i%3]));}g.add(im);
  /* clouds */
  const clouds=[];const CM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffffff,emissiveIntensity:.35});[[-9,9.5,-20,1.3],[6,11,-22,1.6],[14,8.6,-18,1],[-17,11.5,-24,1.7]].forEach(([x,y,z,s])=>{const c=new THREE.Group();[[0,0,0,1],[0.9,-.1,0,.75],[-0.95,-.12,0,.7],[0.35,.45,0,.7],[-.4,.35,.1,.6]].forEach(q=>{const b=new THREE.Mesh(new THREE.SphereGeometry(q[3],20,14),CM);b.position.set(q[0],q[1],q[2]);c.add(b);});c.scale.set(s*1.4,s*.8,s);c.position.set(x,y,z);scene.add(c);clouds.push([c,x]);});
  return {g,hgt,clouds,CM};}

/* the four things that carry a name in the first shot */
function house(){const g=new THREE.Group();if(hasM('hall_farm')){const m=makeM('hall_farm',null);m.scale.setScalar(2.5/m.userData.h);g.add(m);return g;}
  g.add(mesh(box(2.1,1.3,1.6),0xf6e7c6,{pos:[0,.65,0]}));const rf=mesh(cone(1.75,1.1,4),0xd9553f,{pos:[0,1.82,0],rot:[0,Math.PI/4,0]});rf.scale.z=.85;g.add(rf);g.add(mesh(box(.5,.8,.08),0x7a4a25,{pos:[0,.42,.8]}));[-.68,.68].forEach(x=>g.add(mesh(box(.38,.38,.06),0x9fdcff,{pos:[x,.75,.8]})));g.add(mesh(box(.28,.7,.28),0xb8674a,{pos:[.6,2.05,0]}));return g;}
function thing(k,h){const g=new THREE.Group();if(hasM(k)){const m=makeM(k,null);m.scale.setScalar(h/m.userData.h);g.add(m);}else g.add(mesh(sph(h/2),0x9a948a,{pos:[0,h/2,0]}));return g;}
const mon=(k,h)=>{const g=new THREE.Group(),m=makeMonster(k,null,false);m.scale.setScalar(h/Math.max(.4,m.userData.h));g.add(m);if(m.userData.fly&&k==='hoot'){const b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y;}g.userData.u=m.userData;return g;};

/* ---------- more things for the later stories ---------- */
const SM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));
const sh=o=>{o.traverse(q=>{if(q.isMesh)q.castShadow=true;});return o;};
function note3(c){const g=new THREE.Group(),m=SM(c,{emissive:c,emissiveIntensity:.4,roughness:.4}),h=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8),m);h.scale.set(1.25,.9,.8);h.rotation.z=.4;g.add(h);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.34,6),m);st.position.set(.1,.17,0);g.add(st);const f=new THREE.Mesh(new THREE.BoxGeometry(.14,.06,.03),m);f.position.set(.16,.31,0);f.rotation.z=-.5;g.add(f);return g;}
function heart3(c){const h=new THREE.Shape(),s=.13;h.moveTo(0,-s);h.bezierCurveTo(s*1.5,-s*.1,s*.9,s*1.1,0,s*.45);h.bezierCurveTo(-s*.9,s*1.1,-s*1.5,-s*.1,0,-s);
  const g=new THREE.ExtrudeGeometry(h,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.translate(0,0,-.03);return new THREE.Mesh(g,SM(c,{emissive:c,emissiveIntensity:.35}));}
/* a bell hanging from a wooden post; userData.pivot swings, userData.mat is the bell's own metal */
function bell3(){const g=new THREE.Group(),wood=SM(0x9a6b3f),mat=SM(0xffd447,{metalness:.7,roughness:.3});g.add(new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,2.1,10),wood).translateY(1.05));const arm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.75,8),wood);arm.rotation.z=Math.PI/2;arm.position.set(.3,1.95,0);g.add(arm);
  const pv=new THREE.Group();pv.position.set(.58,1.92,0);g.add(pv);const pts=[[0,0],[.1,-.02],[.16,-.12],[.19,-.3],[.27,-.42],[.3,-.46]].map(([x,y])=>new THREE.Vector2(x,y));const b=new THREE.Mesh(new THREE.LatheGeometry(pts,24),mat);b.material.side=THREE.DoubleSide;pv.add(b);
  pv.add(new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),SM(0xb07a10,{metalness:.6})).translateY(-.47));pv.add(new THREE.Mesh(new THREE.TorusGeometry(.04,.012,6,12),mat).translateY(.03));g.userData={pivot:pv,mat};return sh(g);}
function boat3(){const g=new THREE.Group(),hull=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,TAU,Math.PI/2,Math.PI/2),SM(0xa0622d,{side:THREE.DoubleSide}));hull.scale.set(1.7,.62,.72);hull.position.y=.5;g.add(hull);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(1,.05,8,32),SM(0xffd447));rim.rotation.x=Math.PI/2;rim.scale.set(1.7,.72,1);rim.position.y=.5;g.add(rim);const deck=new THREE.Mesh(new THREE.CircleGeometry(1,24),SM(0xc8955a));deck.rotation.x=-Math.PI/2;deck.scale.set(1.6,.66,1);deck.position.y=.36;g.add(deck);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,2.3,8),SM(0x7a4a25)).translateY(1.5).translateX(.25));const ss=new THREE.Shape();ss.moveTo(0,0);ss.quadraticCurveTo(-.95,.2,-1.15,.1);ss.quadraticCurveTo(-.5,1.0,0,1.75);ss.closePath();
  const sail=new THREE.Mesh(new THREE.ShapeGeometry(ss),SM(0xfff7e3,{side:THREE.DoubleSide}));sail.position.set(.2,.75,0);g.add(sail);const stripe=new THREE.Mesh(new THREE.PlaneGeometry(.62,.16),SM(0xe2453f,{side:THREE.DoubleSide}));stripe.position.set(-.33,.55,.01);sail.add(stripe);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(.34,.2),SM(0xe2453f,{side:THREE.DoubleSide}));flag.position.set(.43,2.56,0);g.add(flag);g.userData={sail,flag};return sh(g);}
function book3(c){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.56,.7,.16),SM(c||0x3fa85a)));g.add(new THREE.Mesh(new THREE.BoxGeometry(.5,.64,.165),SM(0xfff7e3)).translateX(.035));g.add(new THREE.Mesh(new THREE.BoxGeometry(.06,.7,.17),SM(0xffd447,{metalness:.5})).translateX(-.26));
  g.add(new THREE.Mesh(new THREE.OctahedronGeometry(.1,0),SM(0xffd447,{emissive:0xffd447,emissiveIntensity:.4})).translateZ(.09));return sh(g);}
function horn3(){const pts=[[.03,0],[.05,.25],[.08,.5],[.14,.72],[.26,.9],[.4,1.0]].map(([x,y])=>new THREE.Vector2(x,y)),m=new THREE.Mesh(new THREE.LatheGeometry(pts,20),SM(0xffd447,{metalness:.75,roughness:.28,side:THREE.DoubleSide}));const g=new THREE.Group();g.add(m);g.add(new THREE.Mesh(new THREE.TorusGeometry(.4,.03,8,24),SM(0xb07a10,{metalness:.6})).rotateX(Math.PI/2).translateZ(-1.0));return sh(g);}
/* the good king: King Blank's own model with a blue robe and a smile */
function kindKing(){const src=hasM('blank')?makeM('blank',null):null;if(!src)return makeMonster('blank',null,true);
  src.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.color)return;const g=o.geometry.clone(),c=g.attributes.color,t=col('#4f8fd9');for(let i=0;i<c.count;i++){const r=c.getX(i),gg=c.getY(i),b=c.getZ(i),mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);
      if(b===mx&&mx-mn>.03&&r>gg*1.02){const L=Math.min(1.5,.5+(.2126*r+.7152*gg+.0722*b)*5);c.setXYZ(i,t.r*L,t.g*L,t.b*L);}}o.geometry=g;});
  const f=new THREE.Group();f.position.set(.1,1.62,.3);const cream=SM(0xf6ead2,{roughness:.9}),ink=new THREE.MeshBasicMaterial({color:0x3a2a30});
  f.add(new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),cream).translateZ(-.1));const sm=new THREE.Mesh(new THREE.TorusGeometry(.13,.024,6,16,Math.PI),ink);sm.rotation.z=Math.PI;sm.position.set(0,.06,.105);f.add(sm);
  [-1,1].forEach(q=>f.add(new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),SM(0xff9a9a,{roughness:.9})).translateX(q*.3).translateY(.08).translateZ(-.02)));f.children.slice(2).forEach(m=>m.scale.set(1,.7,.4));src.add(f);return src;}
/* the beach of Letter Land, which is also the shore of the Far Isles when the fog is on it */
function shore(scene){const g=new THREE.Group();g.visible=false;scene.add(g);const r=rng(909);
  const sand=new THREE.Mesh(new THREE.PlaneGeometry(80,20),groundMat(col('#ecd9a0'),{rep:14}));sand.rotation.x=-Math.PI/2;sand.position.set(0,0,7.4);sand.receiveShadow=true;g.add(sand);
  const wet=new THREE.Mesh(new THREE.PlaneGeometry(80,1.5),SM(0xd6bf8a,{roughness:.5}));wet.rotation.x=-Math.PI/2;wet.position.set(0,.01,-2.3);g.add(wet);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(160,80),SM(0x3f9fd8,{roughness:.22,metalness:.15}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-.05,-42.5);g.add(sea);
  const foam=[-3.1,-4.6,-6.8,-10].map((z,i)=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(80,.16+i*.04),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75-i*.14}));f.rotation.x=-Math.PI/2;f.position.set(0,.0,z);f.userData.z=z;g.add(f);return f;});
  [[-15,-30,7,'#e6d49a'],[10,-36,9,'#e6d49a'],[27,-27,6,'#e6d49a']].forEach(([x,z,s,c])=>{const h=new THREE.Mesh(new THREE.SphereGeometry(s,28,14),SM(c,{roughness:1}));h.scale.y=.22;h.position.set(x,-.3,z);g.add(h);const t=new THREE.Mesh(new THREE.SphereGeometry(s*.62,24,12),SM('#6fb85c',{roughness:1}));t.scale.y=.42;t.position.set(x,.2,z);g.add(t);});
  const sc=new Scenery(),hold=new THREE.Group();g.add(hold);[[-6.6,-1.4,4.2],[7.4,-1.2,4.6],[-10.5,1.2,4],[10.8,.8,4.2],[-14,-1.6,4.4],[14.5,-1.4,4],[-15,-29,5],[10,-35,6],[27,-26.5,4.5],[8,-34,5]].forEach(([x,z,h])=>{if(hasS('tree_palm'))sc.add('tree_palm',x,z,h,r()*TAU);});
  [[-5,.6],[5.8,1.9],[-8.6,3.4],[8.8,4],[-3.8,5.2]].forEach(([x,z],i)=>{const k=i%2?'rock':'bush';if(hasS(k))sc.add(k,x,z,.6+r()*.3,r()*TAU);});sc.build(hold);
  return {g,foam};}
/* ---------- the books, bells and locked gate that the "how far am I" cards show ---------- */
const PTX={};function picTex(ch){if(PTX[ch])return PTX[ch];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.font='92px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';const wd=x.measureText(ch).width,f=Math.min(1,116/Math.max(1,wd));x.translate(64,70);x.scale(f,f);x.fillText(ch,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return PTX[ch]=t;}
function numTex(ch){const k='#'+ch;if(PTX[k])return PTX[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff7e3';x.font='700 96px "Andika","Baloo 2",system-ui,sans-serif';x.fillText(ch,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return PTX[k]=t;}
const IG={};
function pageCell(c){const g=new THREE.Group();if(c.on){const m=new THREE.Mesh(IG.pg||(IG.pg=new THREE.BoxGeometry(.44,.56,.05)),SM(0xfff7e3,{roughness:.8,emissive:0x3a3324}));m.castShadow=true;g.add(m);const rim=new THREE.Mesh(IG.pr||(IG.pr=new THREE.BoxGeometry(.48,.6,.03)),SM(0xffd447,{metalness:.4,roughness:.4}));rim.position.z=-.02;g.add(rim);
    const f=new THREE.Mesh(IG.pf||(IG.pf=new THREE.PlaneGeometry(.38,.38)),new THREE.MeshBasicMaterial({map:picTex(c.icon||'⭐'),transparent:true,depthWrite:false,toneMapped:false}));f.position.z=.03;g.add(f);}
  else{const m=new THREE.Mesh(IG.ps||(IG.ps=new THREE.BoxGeometry(.4,.52,.03)),SM(0x5f4027,{roughness:1}));m.position.z=-.03;g.add(m);}g.userData.on=!!c.on;return g;}
function bellCell(c){const g=new THREE.Group(),pv=new THREE.Group();pv.position.y=.24;g.add(pv);const pts=[[0,0],[.1,-.02],[.16,-.12],[.19,-.3],[.27,-.42],[.3,-.46]].map(([x,y])=>new THREE.Vector2(x,y));
  const m=new THREE.Mesh(IG.bl||(IG.bl=new THREE.LatheGeometry(pts,18)),SM(c.on?0xffd447:0x8d8a96,{metalness:c.on?.75:.2,roughness:c.on?.28:.8,side:THREE.DoubleSide,emissive:c.on?0x5a4300:0}));m.castShadow=true;pv.add(m);pv.add(new THREE.Mesh(IG.bc||(IG.bc=new THREE.SphereGeometry(.06,10,8)),SM(c.on?0xb07a10:0x6d6a76)).translateY(-.47));
  g.add(new THREE.Mesh(IG.bh||(IG.bh=new THREE.BoxGeometry(.06,.06,.2)),SM(0x6b4a2e)).translateY(.27).translateZ(-.08));g.userData={on:!!c.on,pivot:pv};return g;}
function infoBuild(A){const g=new THREE.Group(),out={g,rows:[],mode:A.mode,now:A.now,gate:null,lock:null,arc:[]},wood=SM(0x8a5a33,{roughness:.9}),dark=SM(0x6b4426,{roughness:.9});
  if(A.mode==='lock'){const st=SM(A.far?0x7a6aa6:0x9a948c,{roughness:.95}),gate=new THREE.Group();[-1.3,1.3].forEach(x=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.36,.42,3.3,14),st);p.position.set(x,1.65,0);p.castShadow=true;gate.add(p);const cap=new THREE.Mesh(new THREE.ConeGeometry(.5,.6,14),SM(A.far?0x5a3fc0:0xc8553f));cap.position.set(x,3.6,0);gate.add(cap);});
    const lin=new THREE.Mesh(new THREE.BoxGeometry(3.1,.42,.6),st);lin.position.y=3.1;gate.add(lin);const door=new THREE.Mesh(new THREE.BoxGeometry(2.1,2.9,.18),SM(0x6b4426,{roughness:.9}));door.position.y=1.45;door.castShadow=true;gate.add(door);
    [.7,1.5,2.3].forEach(y=>gate.add(new THREE.Mesh(new THREE.BoxGeometry(2.14,.12,.2),SM(0x3f3a44,{metalness:.6,roughness:.5})).translateY(y)));gate.add(new THREE.Mesh(new THREE.BoxGeometry(.05,2.9,.2),SM(0x2f2a34)).translateY(1.45));
    const lock=new THREE.Group();lock.add(new THREE.Mesh(new THREE.BoxGeometry(.56,.46,.2),SM(0xffd447,{metalness:.8,roughness:.25})));const sh=new THREE.Mesh(new THREE.TorusGeometry(.17,.05,8,20,Math.PI),SM(0xb8c4d0,{metalness:.9,roughness:.25}));sh.position.y=.23;lock.add(sh);lock.add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.03,12),SM(0x2b2135)).rotateX(Math.PI/2).translateY(.11));
    lock.position.set(0,1.5,.2);gate.add(lock);gate.position.set(1.5,0,.2);gate.rotation.y=-.32;g.add(gate);out.gate=gate;out.lock=lock;
    (A.row||[]).forEach((c,i)=>{const p=pageCell(c),n=(A.row.length-1)/2;p.userData.home=new THREE.Vector3(1.5+(i-n)*.56,4.35-Math.abs(i-n)*.07,.6);g.add(p);out.arc.push(p);});return out;}
  const back=new THREE.Mesh(new THREE.BoxGeometry(5.9,2.75,.14),wood);back.position.set(0,2.2,-.1);back.castShadow=true;g.add(back);[[0,3.62,6.1,.16],[0,.78,6.1,.16]].forEach(([x,y,w,h])=>g.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,.24),dark).translateX(x).translateY(y).translateZ(-.08)));
  [-2.7,2.7].forEach(x=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,3.9,10),dark);l.position.set(x,1.95,-.12);l.castShadow=true;g.add(l);g.add(new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),SM(0xffd447,{metalness:.6,roughness:.3})).translateX(x).translateY(3.95).translateZ(-.12));});
  (A.rows||[]).forEach((row,r)=>{const y=3.0-r*.82,R={cells:[],y};const lab=new THREE.Group();if(A.mode==='bells'){lab.add(new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.08,24),SM(0x5a3fc0,{roughness:.5})).rotateX(Math.PI/2));}else{lab.add(new THREE.Mesh(new THREE.BoxGeometry(.5,.62,.14),SM([0x3fa85a,0x4f8fd9,0xc8553f][r],{roughness:.6})));lab.add(new THREE.Mesh(new THREE.BoxGeometry(.07,.63,.15),SM(0xffd447,{metalness:.5,roughness:.4})).translateX(-.22));lab.add(new THREE.Mesh(new THREE.BoxGeometry(.44,.56,.1),SM(0xfff7e3)).translateX(.035).translateZ(-.035));}
      const n=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:numTex(String((A.ch||0)+r+1)),transparent:true,depthWrite:false,toneMapped:false}));n.position.z=.1;lab.add(n);lab.position.set(-2.5,y,.12);g.add(lab);R.lab=lab;
      row.forEach((c,i)=>{const p=A.mode==='bells'?bellCell(c):pageCell(c);p.userData.home=new THREE.Vector3(-1.82+i*.52,y,.08);p.position.copy(p.userData.home);g.add(p);R.cells.push(p);});
      if(A.now===(A.mode==='bells'?r:(A.ch||0)+r)&&A.mode!=='books'){const hl=new THREE.Mesh(new THREE.BoxGeometry(5.7,.76,.04),new THREE.MeshBasicMaterial({color:0xffe37a,transparent:true,opacity:.35,depthWrite:false}));hl.position.set(0,y,0);g.add(hl);R.hl=hl;}out.rows.push(R);});
  return out;}
/* the Book of Names lying open, for the very end */
function openBook(){const g=new THREE.Group(),cover=SM(0x8f3f2b,{roughness:.7}),page=SM(0xfff7e3,{roughness:.9,emissive:0x4a4230}),line=new THREE.MeshBasicMaterial({color:0xb39e78});
  [-1,1].forEach(q=>{const h=new THREE.Group();h.rotation.y=q*.22;const c=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.06),cover);c.position.set(q*.45,0,-.03);h.add(c);const pg=new THREE.Mesh(new THREE.BoxGeometry(.82,1.02,.09),page);pg.position.set(q*.43,0,.03);h.add(pg);
    for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.56,.028,.01),line);l.position.set(q*.43,.3-i*.2,.08);h.add(l);}g.add(h);});
  const rib=new THREE.Mesh(new THREE.BoxGeometry(.09,1.25,.03),SM(0xe2453f));rib.position.set(0,-.08,.1);g.add(rib);const halo=new THREE.Mesh(new THREE.CircleGeometry(1.25,40),new THREE.MeshBasicMaterial({color:0xffd447,transparent:true,opacity:.3,depthWrite:false,toneMapped:false}));halo.position.z=-.2;g.add(halo);
  const stars=[[0,.86,.2],[-.62,.8,.11],[.66,.84,.13]].map(([x,y,r])=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(r,0),new THREE.MeshBasicMaterial({color:0xffe37a,toneMapped:false}));m.position.set(x,y,.1);m.scale.z=.4;g.add(m);return m;});g.userData={halo,stars};return g;}
const bez=(a,b,c,q,o)=>{const u=1-q;return o.set(u*u*a[0]+2*u*q*b[0]+q*q*c[0],0,u*u*a[1]+2*u*q*b[1]+q*q*c[1]);};
const MOODS={day:{a:'#4fa8ea',b:'#d8f1ff',fog:'#cfeaff',n:24,f:62,sun:2.4,sc:'#fff1d6',hemi:.7,cl:'#ffffff',ce:.35},grey:{a:'#3b3358',b:'#a59cb8',fog:'#9a90ae',n:13,f:44,sun:.9,sc:'#cfc4ff',hemi:.55,cl:'#6f6786',ce:0},
  fog:{a:'#4b3a7c',b:'#b6a4e2',fog:'#a999dc',n:8,f:34,sun:1.05,sc:'#e2d4ff',hemi:.62,cl:'#8f7fc4',ce:.04}};
const SETS={n1:'shore',n2:'shore',n4:'shore',f1:'shore',f2:'shore',m0:'shore',m1:'shore',m2:'shore',m3:'shore',m4:'shore'};

export class Cine{
  constructor(box0,api){this.api=api;this.box=box0;const r=this.r=new THREE.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(2,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;lookUp(r);
    this.cv=r.domElement;this.cv.className='cine-cv';this.black=document.createElement('div');this.black.className='cine-black';box0.prepend(this.black);box0.prepend(this.cv);
    const sc=this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(38,1,.1,140);sc.environment=envFor(r);sc.environmentIntensity=.32;this.hemi=new THREE.HemisphereLight(0xffffff,0x7aa860,.7);this.sun=new THREE.DirectionalLight(0xfff1d6,2.4);const s=this.sun;s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:50});s.shadow.bias=-.0006;s.position.set(-7,13,8);sc.add(this.hemi,s,s.target);
    /* sky: a big dome with a gradient that can turn from morning blue to stormy violet */
    this.sky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:col('#4fa8ea')},b:{value:col('#d8f1ff')}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){float h=clamp(normalize(p).y*1.9,0.,1.);gl_FragColor=vec4(mix(b,a,pow(h,.75)),1.);\n#include <colorspace_fragment>\n}'});
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(90,32,20),this.sky));sc.fog=new THREE.Fog(0xcfeaff,24,62);
    this.V=valley(sc);this.sunBall=mesh(sph(1.15),0xffd447,{shadow:false,mat:{emissive:0xffb020,emissiveIntensity:.9}});this.sunBall.position.set(-4.6,6.9,-16);sc.add(this.sunBall);
    this.home=house();this.home.position.set(-3.5,0,-2.6);this.home.rotation.y=.42;sc.add(this.home);this.tree=thing('tree_oak',3.3);this.tree.position.set(3.7,0,-2.6);sc.add(this.tree);
    this.stump=mesh(cyl(.36,.44,.6,14),0x9a6b3f,{pos:[1.95,.3,-.4]});sc.add(this.stump);this.owl=mon('hoot',.95);this.owl.position.set(1.95,.6,-.4);this.owl.rotation.y=-.25;sc.add(this.owl);
    this.words={};[['sun',this.sunBall,1.75,2.1],['tree',this.tree,3.75,1],['house',this.home,3.05,1],['owl',this.owl,1.35,.72]].forEach(([w,o,dy,s])=>{const g=word(w);g.userData.home=new THREE.Vector3(o.position.x,o.position.y+dy-(w==='sun'?.0:0),o.position.z+(w==='sun'?1:.3));g.userData.s=s;g.position.copy(g.userData.home);sc.add(g);this.words[w]=g;});
    /* the three things that turn into monsters */
    this.trio=[['rock','pebb',-2.05,1.5,.75,1.15],['mushrooms','capp',.1,2.1,.75,1.2],['bush','leafy',2.2,1.5,.95,1.2]].map(([a,b,x,z,h,H],i)=>{const t=thing(a,h),m=mon(b,H),n=word(['rock','fungi','bush'][i].slice(0,4),true),pf=puff(),an=emojiSprite('💢');n.scale.setScalar(.62);an.scale.setScalar(.5);[t,m,pf].forEach(o=>o.position.set(x,0,z));m.rotation.y=-x*.12;n.position.set(x,h+.55,z);sc.add(t,m,n,pf,an);return {t,m,n,pf,an,x,z,h,H};});
    /* King Blank, and the ring of stolen letters round him */
    this.king=new THREE.Group();const k=makeMonster('blank',null,true);k.scale.setScalar(2.9/Math.max(.5,k.userData.h));this.king.add(k);this.king.userData.u=k.userData;sc.add(this.king);
    this.flash=new THREE.PointLight(0xcbb8ff,0,30,1.2);this.flash.position.set(0,6,2);sc.add(this.flash);
    const R=rng(99);this.loose=[];'abcdefghijklmnopqrstuvwxyz'.split('').forEach((ch,i)=>{const t=tile(ch);t.userData={a:R()*TAU,h:R(),v:[(R()-.5)*2,R(),(R()-.5)*2],s:.75+R()*.4,sp:R()};sc.add(t);this.loose.push(t);});
    /* light ring that brings the colours back */
    this.wave=new THREE.Mesh(new THREE.RingGeometry(.82,1,64),new THREE.MeshBasicMaterial({color:0xfff0a8,transparent:true,depthWrite:false,side:THREE.DoubleSide}));this.wave.rotation.x=-Math.PI/2;this.wave.position.y=.06;sc.add(this.wave);
    this.spell=word('spell');this.spell.userData.tiles.forEach((t,i)=>{t.userData.from=[(i-2)*3.4,4.6+((i*7)%3),(i%2?-4:3)];});sc.add(this.spell);
    this.more();
    this.hero=null;this.pet=null;this.arg=null;this.clock=new THREE.Clock();this.t=0;this.key='';this.on=false;this.done={};this.resize();this._rs=()=>this.resize();addEventListener('resize',this._rs);}
  resize(){const w=this.box.clientWidth||innerWidth,h=this.box.clientHeight||innerHeight;this.r.setSize(w,h,false);this.a=w/h;this.cam.aspect=this.a;this.cam.fov=this.a<.8?56:this.a<1.2?46:38;this.cam.updateProjectionMatrix();
    /* the text card covers the bottom: move the picture up so the actors stay in the free part */
    const cd=this.box.querySelector('.card');const ch=cd?cd.offsetHeight+20:0,k=Math.min(.42,ch/h);this.cam.setViewOffset(w,h,0,h*k*.5,w,h);}
  actors(){const g=this.api.gear();if(this.hero){this.scene.remove(this.hero.group);this.hero.dispose();}const H=this.hero=new AIHero(g,{base:'idle'});H.ready.then(()=>{if(this.hero===H)this.scene.add(H.group);}).catch(()=>{});
    if(this.pet){this.scene.remove(this.pet);this.pet=null;}const p=this.api.pet();if(p){this.pet=makePet(p,makeMonster);this.pet.scale.setScalar(.62*this.pet.userData.size/Math.max(.6,this.pet.userData.h));this.scene.add(this.pet);}}
  /* the weather: 0 a happy morning, 1 robbed and grey */
  mood(k,sat,to){const S=this.sky.uniforms,A=MOODS.day,B=MOODS[to||'grey'];S.a.value.set(A.a).lerp(col(B.a),k);S.b.value.set(A.b).lerp(col(B.b),k);this.scene.fog.color.set(A.fog).lerp(col(B.fog),k);this.scene.fog.near=lerp(A.n,B.n,k);this.scene.fog.far=lerp(A.f,B.f,k);
    this.sun.intensity=lerp(A.sun,B.sun,k);this.sun.color.set(A.sc).lerp(col(B.sc),k);this.hemi.intensity=lerp(A.hemi,B.hemi,k);this.V.CM.color.set(A.cl).lerp(col(B.cl),k);this.V.CM.emissiveIntensity=lerp(A.ce,B.ce,k);this.sunBall.material.emissiveIntensity=.9*(1-k*.8);
    const s=(sat===undefined?1-k*.62:sat);if(Math.abs(s-(this._s||0))>.01){this._s=s;this.cv.style.filter=s>.99?'':'saturate('+s.toFixed(2)+')';}}
  once(id,t,at,f){if(t>=at&&!this.done[id]){this.done[id]=1;f();}}
  look(px,py,pz,tx,ty,tz){this.cam.position.set(px,py,pz);this.cam.lookAt(tx,ty,tz);}
  play(key,arg){if(!SHOT[key])return false;const go=()=>{this.key=key;this.arg=arg||null;this.t=0;this.done={};this.setInfo(key==='info'?this.arg:null);if(!this.hero&&!/^o[123]$/.test(key))this.actors();this.show(key);SHOT[key].call(this,0,0);this.black.style.opacity=0;};
    if(!this.on){this.on=true;this.clock.getDelta();go();this.frame();}else{this.black.style.opacity=1;clearTimeout(this._go);this._go=setTimeout(go,230);}this.resize();return true;}
  /* who is on stage in each shot */
  show(k){const W=this.words,v=(o,b)=>{o.visible=b;},op=/^o[1-4]$/.test(k);this.dyn.forEach(o=>v(o,false));for(const b of this.bosses.values())v(b,false);
    const place=SETS[k]||(this.arg&&this.arg.w>=3?'shore':'valley'),sea=place==='shore';this.place=place;this.kind.scale.setScalar(1);v(this.V.g,!sea);v(this.S2.g,sea);[this.home,this.tree,this.stump,this.owl].forEach(o=>v(o,!sea));if(k==='info'){v(this.stump,false);v(this.owl,false);}this.sunBall.position.set(sea?5.2:-4.6,sea?6.6:6.9,sea?-30:-16);this.sunBall.scale.setScalar(sea?1.6:1);
    Object.values(W).forEach(w=>{v(w,k==='o1'||k==='o2');w.userData.tiles.forEach(t=>{t.position.set(t.userData.x,0,0);t.rotation.set(0,0,0);t.scale.setScalar(1);});});
    this.trio.forEach(q=>{v(q.t,op&&k!=='o4');v(q.n,false);v(q.m,k==='o4');v(q.an,false);v(q.pf,false);});v(this.king,k==='o2');this.king.rotation.set(0,0,0);this.loose.forEach(t=>v(t,k==='o2'));v(this.wave,false);v(this.spell,k==='o4');
    if(this.hero){v(this.hero.group,k==='o4');this.hero.setBase(k==='f2'||k==='m0'||k==='boss'||k==='echo'||(k==='info'&&this.arg&&this.arg.mode==='lock')?'ready':'idle');this.hero.queue.length=0;}if(this.pet)v(this.pet,k==='o4');this.flash.intensity=0;}
  /* the extra cast: built once, hidden until a shot shows them */
  more(){const sc=this.scene,D=this.dyn=[],add=o=>{o.visible=false;sc.add(o);D.push(o);return o;};this.bosses=new Map();this.S2=shore(sc);
    this.kind=add(new THREE.Group());{const k=kindKing();k.scale.setScalar(2.9/2.7);this.kind.add(k);this.kind.userData.u=k.userData;}
    this.mum=add(new THREE.Group());{const m=makeMonster('mumble',null,true),h=Math.max(.5,m.userData.h);m.scale.setScalar(2.6/h);if(m.userData.fly){const b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y;}this.mum.add(m);this.mum.userData.u=m.userData;}
    this.tag=add(word('____',true));this.kd=add(word('kind'));this.mb=add(word('mumble'));this.wA=add(word('sea'));this.wB=add(word('boat'));this.wAb=add(word('___',true));this.wBb=add(word('____',true));this.wRing=add(word('ring'));this.wIsle=add(word('isle'));
    this.bells=[0,1,2].map(()=>add(bell3()));this.boat=add(boat3());this.book=add(book3());this.horn=add(horn3());this.pf1=add(puff());
    this.notes=[0xffd447,0xff9ad0,0x9fe3ff,0xb6f09a,0xffb347,0xffffff,0xd0a8ff,0xffd447,0xff9ad0,0x9fe3ff].map(c=>add(note3(c)));this.hearts=[0xff6b8a,0xffd447,0xb07aff,0xff6b8a,0xffd447,0xb07aff,0xff9ad0,0xffd447].map(c=>add(heart3(c)));
    const fm=new THREE.MeshStandardMaterial({color:0xb9a2ee,transparent:true,opacity:.34,roughness:1,depthWrite:false});this.fogM=fm;const R=rng(31);this.puffs=[];for(let i=0;i<16;i++){const p=add(new THREE.Mesh(new THREE.SphereGeometry(1,14,10),fm));p.userData={x:(R()-.5)*28,z:-11+R()*7.5,s:1.4+R()*1.8,ph:R()*TAU};this.puffs.push(p);}
    this.rings=[0,1,2].map(i=>add(new THREE.Mesh(new THREE.TorusGeometry(1,.035,8,40),new THREE.MeshBasicMaterial({color:0xc9a8ff,transparent:true,opacity:.7}))));this.rings.forEach(r=>r.rotation.x=Math.PI/2);
    this.sparks=[];for(let i=0;i<18;i++)this.sparks.push(add(new THREE.Mesh(new THREE.OctahedronGeometry(.09,0),new THREE.MeshBasicMaterial({color:[0xffd447,0xfff3b0,0x9fe3ff,0xff9ad0][i%4]}))));
    this.mute=[0,1,2].map(()=>{const s=add(emojiSprite('🔕'));s.scale.setScalar(.6);return s;});}
  setInfo(A){if(this.info){this.scene.remove(this.info.g);this.info.g.traverse(o=>{if(o.isMesh&&o.geometry&&!Object.values(IG).includes(o.geometry))o.geometry.dispose();});this.info=null;}if(A&&A.mode){this.info=infoBuild(A);this.scene.add(this.info.g);}}
  /* the long ending's own cast and props, made the first time it plays */
  finInit(){if(this.F)return;const F=this.F={rain:[],cast:[],book:openBook(),t2:-1,t3:-1},R=rng(404),sc=this.scene;
    'abcdefghijklmnopqrstuvwxyz'.split('').forEach((ch,i)=>{const t=tile(ch);t.userData.r={x:(R()-.5)*15,z:-7+R()*8.5,sp:.22+R()*.14,ph:R(),rx:R()*4,ry:R()*4};sc.add(t);F.rain.push(t);});
    F.book.visible=false;sc.add(F.book);let list=[];try{list=(this.api.cast&&this.api.cast())||[];}catch(e){}
    const spots=[[-2.5,1.7],[2.8,2.0],[-3.6,1.1]];list.slice(0,3).forEach((c,i)=>{let g;try{g=new THREE.Group();const m=makeMonster(c.kind,c.pal||null,false);m.scale.setScalar(1.05/Math.max(.4,m.userData.h));if(m.userData.fly){const b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y+.15;}g.add(m);g.userData.u=m.userData;}catch(e){return;}sc.add(g);F.cast.push({o:g,end:spots[i],lag:3+i});});}
  /* a boss by kind, 2.6 tall; echo = the ghostly one the fog brings back */
  boss(kind,pal,echo){const key=kind+(echo?'*':'')+(pal?pal[0]:'');let g=this.bosses.get(key);if(g)return g;g=new THREE.Group();const m=makeMonster(kind,pal||null,true),h=Math.max(.5,m.userData.h);m.scale.setScalar(2.6/h);if(m.userData.fly){const b=new THREE.Box3().setFromObject(m);m.position.y=-b.min.y+.25;}
    if(echo)m.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.78;o.material.emissive=col('#7a4fd0');o.material.emissiveIntensity=.35;}});
    g.add(m);g.userData.u=m.userData;this.scene.add(g);this.bosses.set(key,g);return g;}
  /* small helpers the shots share */
  hp(t,dt,x,z,yaw,walk,y){const H=this.hero;if(!H)return;H.group.visible=true;H.group.position.set(x,y||0,z);H.update(t,dt||.016,!!walk,1,this.cam,yaw);}
  pp(t,x,z,yaw,hop){const p=this.pet;if(!p)return;p.visible=true;p.position.set(x,hop||0,z);p.rotation.y=yaw;p.userData.update&&p.userData.update(t,{});}
  act(o,t,x,y,z,ry,st){o.visible=true;o.position.set(x,y,z);o.rotation.set(0,ry||0,0);const u=o.userData.u;u&&u.update&&u.update(t,st||{});return o;}
  face(o){o.rotation.y=Math.atan2(this.cam.position.x-o.position.x,this.cam.position.z-o.position.z);}
  /* a word whose letters pop in one after another from time a; returns when the last has landed */
  pops(g,t,a,gap,x,y,z,s){g.visible=t>=a;g.position.set(x,y+Math.sin(t*1.6)*.04,z);g.scale.setScalar(s||.8);this.face(g);g.userData.tiles.forEach((q,i)=>{q.position.set(q.userData.x,0,0);q.rotation.set(0,0,0);q.scale.setScalar(Math.max(.001,pop(t,a+i*gap)));});return a+g.userData.tiles.length*gap;}
  fog(t,k){this.fogM.opacity=.36*k;this.puffs.forEach((p,i)=>{const o=p.userData;p.visible=k>.02;p.position.set(o.x+Math.sin(t*.12+o.ph)*2.2,.5+o.s*.35,o.z+(1-k)*-12+Math.sin(t*.2+o.ph)*.6);p.scale.set(o.s*1.5,o.s*.6,o.s);});}
  ring(t,x,z,y,r0){this.rings.forEach((r,i)=>{const k=((t*.5+i/3)%1);r.visible=true;r.position.set(x,y+k*2.2,z);r.scale.setScalar(r0*(1.15-k*.45));r.material.opacity=.7*(1-k);});}
  stars(t,t0,x,y,z,n){const f=t-t0;this.sparks.forEach((s,i)=>{const on=i<(n||18)&&f>0&&f<1.3;s.visible=on;if(!on)return;const a=i*2.4,r=f*(1.6+(i%5)*.35);s.position.set(x+Math.cos(a)*r,y+Math.sin(a*1.7)*r*.6+f*.8-f*f*.7,z+Math.sin(a)*r*.5);s.scale.setScalar(1.3*(1-f/1.3));s.rotation.set(f*5,f*4,0);});}
  rise(list,t,x0,x1,y0,y1,z,sp){list.forEach((h,i)=>{const k=((t*(sp||.28)+i/list.length)%1);h.visible=true;h.position.set(lerp(x0,x1,(i*.618)%1)+Math.sin(t*1.3+i)*.25,lerp(y0,y1,k),z+((i*.37)%1)*1.2);h.scale.setScalar(Math.sin(k*Math.PI)*1.25);h.rotation.y=Math.sin(t*1.5+i)*.6;});}
  swing(b,t,amp,x,z,ry){b.visible=true;b.position.set(x,0,z);b.rotation.y=ry||0;b.userData.pivot.rotation.z=Math.sin(t*7)*amp;b.userData.mat.color.set(amp>.02?'#ffd447':'#9a96a6');}
  waves(t){this.S2.foam.forEach((f,i)=>{f.position.z=f.userData.z+Math.sin(t*.8+i*1.3)*.35;});const b=this.boat;if(b.visible){b.position.y=Math.sin(t*1.4)*.06-.02;b.rotation.z=Math.sin(t*1.1)*.035;b.userData.flag.rotation.y=Math.sin(t*5)*.4;}}
  frame(){if(!this.on)return;this.raf=requestAnimationFrame(()=>this.frame());if(this.box.hidden){this.stop();return;}const dt=Math.min(.05,this.clock.getDelta());this.step(dt);}
  step(dt){this.t+=dt;const t=this.t;this.V.clouds.forEach(([c,x],i)=>{c.position.x=x+Math.sin(t*.05+i)*1.5;});SHOT[this.key].call(this,t,dt);if(this.place==='shore')this.waves(t);
    for(const k in this.words){const w=this.words[k];if(w.visible)w.rotation.y=Math.atan2(this.cam.position.x-w.position.x,this.cam.position.z-w.position.z);}
    const u=this.owl.userData.u;u.update&&u.update(t,{});this.r.render(this.scene,this.cam);}
  stop(){this.on=false;cancelAnimationFrame(this.raf);clearTimeout(this._go);}
  dispose(){this.stop();removeEventListener('resize',this._rs);this.cv.remove();this.black.remove();if(this.hero)this.hero.dispose();this.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});this.r.dispose();this.r.forceContextLoss&&this.r.forceContextLoss();}
}
const wide=c=>c.a<.8?1.62:c.a<1.2?1.12:1;
const SHOT={
  /* 1. A happy morning: down from the sky into the valley, and every thing gets its name */
  o1(t,dt){this.mood(0);const k=seg(t,.2,4.6),w=wide(this),dr=Math.sin(t*.22)*.35;
    this.look(lerp(-1.5,.2,k)+dr,lerp(9.5,3.0,k),lerp(15,10.2,k)*w,lerp(-3,.1,k),lerp(8.2,2.35,k),lerp(-10,-2,k));
    [['sun',1.5],['house',3.4],['tree',4.2],['owl',5]].forEach(([n,a],i)=>{const g=this.words[n],s=g.userData.s;g.userData.tiles.forEach((q,j)=>{const at=a+j*.13;q.scale.setScalar(Math.max(.001,pop(t,at)));q.position.y=Math.sin(t*2+j*.7+i)*.035;});g.scale.setScalar(s);g.position.copy(g.userData.home);
      this.once(n,t,a,()=>[0,1,2].forEach(q=>this.api.tone([523,659,784][q]*(1+i*.06),.16,'triangle',.05,q*.09)));});
    const h=Math.max(0,Math.sin((t-5.2)*5))*(t>5.2&&t<7.1?.32:0);this.owl.position.y=.6+h;this.owl.rotation.y=-.25+Math.sin(t*1.1)*.2;this.sunBall.rotation.y=t*.2;},
  /* 2. King Blank drops out of the storm, tears the names apart and hurls the letters away */
  o2(t,dt){const d=seg(t,.6,3);this.mood(d,1-seg(t,4.6,7.2)*.62);const land=3.3,fall=clamp((t-1.9)/(land-1.9),0,1),w=wide(this),sh=t>land&&t<land+.6?(land+.6-t)*.28:0;
    const kz=-1.1,ky=t<land?lerp(11,0,fall*fall):0;this.king.visible=t>1.85;const sq=t>land?Math.max(0,1-(t-land)*2.6):0,u=this.king.userData.u;u.update&&u.update(t,{squash:sq});this.king.position.set(0,ky+(t>4.2?Math.abs(Math.sin(t*1.6))*.05:0),kz);this.king.rotation.y=Math.sin(t*.8)*.14;
    this.once('wind',t,.5,()=>{for(let i=0;i<5;i++)this.api.tone(150-i*14,.8,'sine',.05,i*.35);});this.once('land',t,land,()=>{this.api.tone(55,.7,'sine',.3);this.api.tone(80,.4,'square',.07);});
    this.flash.intensity=(t>1.7&&t<1.86)||(t>2.1&&t<2.2)||(t>land&&t<land+.12)?260:t>4.4&&t<7?18+10*Math.sin(t*20):0;
    const z=seg(t,0,3.1),y=seg(t,6.2,8.4);this.look(Math.sin(t*.25)*.5+sh*Math.sin(t*90),lerp(lerp(2.8,1.3,z),2.2,y)+sh*Math.cos(t*77),lerp(lerp(10.2,8.2,z),10.4,y)*w+seg(t,4,5)*(1-y)*.9,0,lerp(lerp(2.2,2.3,z),2.75,Math.max(y,seg(t,3.9,4.8))),kz);
    /* the names: they shiver, then letter after letter is sucked into the ring over his head */
    let n=0;for(const k of ['house','tree','owl','sun']){const g=this.words[k],s=g.userData.s;g.scale.setScalar(s);g.position.copy(g.userData.home);g.updateMatrixWorld(true);g.userData.tiles.forEach((q,j)=>{const a=4.3+n*.09,e=seg(t,a,a+.95);n++;
        const shake=t>1.2?.03*seg(t,1.2,3.4)*(1-e):0;const an=t*2.6+n*.9,goal=new THREE.Vector3(Math.cos(an)*1.35,3.3+Math.sin(an*2)*.2,kz+Math.sin(an)*1.35);g.worldToLocal(goal);
        q.position.set(lerp(q.userData.x,goal.x,e)+shake*Math.sin(t*60+j),lerp(0,goal.y,e)+shake*Math.cos(t*53+j)+Math.sin(e*Math.PI)*1.1/s,lerp(0,goal.z,e));q.rotation.set(e*4,e*6,e*3);q.scale.setScalar(t>7?.001:1-e*.25/s);});}
    this.once('suck',t,4.3,()=>{for(let i=0;i<14;i++)this.api.tone(900-i*45,.12,'triangle',.04,i*.1);});this.once('blow',t,7,()=>{this.api.tone(70,.9,'sawtooth',.07);for(let i=0;i<8;i++)this.api.tone(400+i*120,.1,'triangle',.04,i*.05);});
    /* the burst: all the letters of the alphabet fly over the valley and keep tumbling down */
    const b=out(t,7,8.9);this.loose.forEach((q,i)=>{const o=q.userData;q.visible=t>7;if(!q.visible)return;const f=t-7,r0=1.7+o.sp*3.3,y0=1.6+b*(o.h*3.6);let yy=y0-((f*.28+o.h*2)%1.0)*0-Math.sin(f*.5+i)*.3;
        q.position.set(Math.cos(o.a+f*.16)*r0*b,Math.max(.25,yy-Math.max(0,f-2)*.12*(o.h>.6?0:1)),kz+Math.sin(o.a+f*.16)*r0*b*.7+b*1.6);q.rotation.set(f*(1+o.sp),f*(1.3-o.sp),f*.6);q.scale.setScalar(o.s*Math.min(1,f*3));});},
  /* 3. Nameless things: frightened, angry - and suddenly monsters */
  o3(t,dt){this.mood(1,.42+.12*Math.sin(t*.5));const w=wide(this),A=[1.1,2.7,4.3],cx=lerp(lerp(-1.5,.1,seg(t,1.9,2.9)),lerp(0,.05,1),seg(t,4.9,6)),x=t<3.5?lerp(-1.6,.1,seg(t,2,3)):t<5.3?lerp(.1,1.7,seg(t,3.6,4.6)):lerp(1.7,0,seg(t,5.6,7)),far=seg(t,5.6,7.2);
    this.look(x*.75+Math.sin(t*.3)*.25,lerp(1.75,2.0,far),(lerp(7.0,8.2,far))*(1+(w-1)*(.4+.6*far)),x,lerp(1.25,1.25,far),1.2);
    this.trio.forEach((q,i)=>{const a=A[i],f=t-a;q.n.visible=t<a+.1;q.n.position.y=q.h+.6+Math.sin(t*2.2+i)*.05;q.n.rotation.y=Math.atan2(this.cam.position.x-q.x,this.cam.position.z-q.z);
      const s=f>-.9&&f<0?(f+.9)*.12:0;q.t.visible=f<.08;q.t.position.x=q.x+Math.sin(t*55)*s;q.t.rotation.z=Math.sin(t*48)*s*.8;q.pf.userData.play(t,a);q.m.visible=f>=.08;
      if(q.m.visible){const j=f<.8?Math.sin(clamp(f/.8,0,1)*Math.PI)*.7:Math.abs(Math.sin(f*3.1+i))*.13;q.m.position.set(q.x,j,q.z);const g=pop(t,a+.02);q.m.scale.setScalar(Math.max(.01,g));const u=q.m.userData.u;u.update&&u.update(t+i,{squash:f>.8&&f<1.1?(1.1-f)*2.4:0});q.m.rotation.y=-q.x*.12+Math.sin(f*2+i)*.22;}
      q.an.visible=f>.9;q.an.position.set(q.x+.42,q.m.position.y+q.H+.18,q.z+.2);q.an.scale.setScalar(.42+.06*Math.sin(t*9+i));
      this.once('sh'+i,t,a-.85,()=>[0,1,2,3,4].forEach(z=>this.api.tone(180+z*20,.06,'square',.03,z*.15)));this.once('pop'+i,t,a,()=>{this.api.tone(120,.25,'sine',.2);this.api.tone(500+i*90,.18,'sawtooth',.05,.08);this.api.tone(300+i*60,.2,'sawtooth',.05,.22);});});},
  /* 4. The Spell Hero runs in, spells the word, and the colours come back */
  o4(t,dt){const B=5.9,k=seg(t,B,B+1.5);this.mood(1-k,lerp(.38,1,k));const w=wide(this),run=clamp(t/2.1,0,1),hx=lerp(-6.4,0,run<1?run:1),hz=lerp(1.1,2.2,run);
    const H=this.hero;if(H){H.group.position.set(hx,0,hz);const go=t<2.1;if(!go)this.once('face',t,2.1,()=>{H.setBase('ready');});this.once('win',t,B-.25,()=>H.play('win'));H.update(t,dt||.016,go&&t>0,1,this.cam,go?1.45:Math.sin(t*.5)*.12);}
    if(this.pet){const px=lerp(-7.9,-1.45,clamp((t-.2)/2.2,0,1)),jump=t>B?Math.abs(Math.sin(t*6))*.25:Math.abs(Math.sin(t*9))*(t<2.4?.12:.02);this.pet.position.set(px,jump,1.7);this.pet.rotation.y=t<2.4?1.3:.25;this.pet.userData.update&&this.pet.userData.update(t,{});}
    const c0=seg(t,1.2,2.9),c1=seg(t,B-.3,B+2.4);this.look(lerp(lerp(-2.6,.9,c0),Math.sin((t-B)*.16)*1.1,c1),lerp(lerp(1.5,1.7,c0),2.3,c1),lerp(lerp(7.4,8.1,c0),9.0,c1)*w,lerp(lerp(-1.8,0,c0),0,c1),lerp(lerp(1.45,1.95,c0),2.05,c1),lerp(2,.8,c1));
    this.spell.position.set(0,2.5+Math.sin(t*1.7)*.05,hz);this.spell.scale.setScalar(.8);this.spell.rotation.y=Math.atan2(this.cam.position.x,this.cam.position.z-hz)*.7;
    this.spell.userData.tiles.forEach((q,i)=>{const a=2.8+i*.5,e=out(t,a,a+.6),F=q.userData.from;q.visible=t>a-.02;q.position.set(lerp(F[0],q.userData.x,e),lerp(F[1]-2.8,0,e)+(t>B?Math.abs(Math.sin((t-B)*4-i*.5))*.12:0),lerp(F[2],0,e));q.rotation.set((1-e)*5,(1-e)*7,0);this.once('l'+i,t,a+.5,()=>this.api.tone([523,587,659,784,1047][i],.2,'triangle',.08));});
    const f=t-B;this.wave.visible=f>0&&f<1.7;if(this.wave.visible){this.wave.position.set(0,.07,hz);this.wave.scale.setScalar(.3+out(f,0,1.6)*15);this.wave.material.opacity=.85*(1-f/1.7);}this.flash.intensity=f>0&&f<.7?45*(1-f/.7):0;this.flash.position.set(0,3.4,hz+1.2);
    this.once('win2',t,B,()=>[523,659,784,1047,1319].forEach((q,i)=>this.api.tone(q,.35,'triangle',.08,i*.08)));
    this.trio.forEach((q,i)=>{const X=[-3.3,3.1,4.6][i],Z=[-.4,-.2,1.4][i],s=t>B?Math.abs(Math.sin(t*4.2+i)):0;q.m.scale.setScalar(.85);q.m.position.set(X,s*.35,Z);q.m.rotation.y=t<2.6?-1:Math.atan2(-X,3.5)*.6;const u=q.m.userData.u;u.update&&u.update(t+i,{});q.an.visible=t<B;q.an.position.set(X+.35,q.H*.85+.2,Z+.2);q.an.scale.setScalar(.36);});
    /* the names come home */
    ['house','tree','owl'].forEach((n,i)=>{const g=this.words[n],a=B+1+i*.35;g.visible=t>a;g.position.copy(g.userData.home);g.scale.setScalar(g.userData.s);g.userData.tiles.forEach((q,j)=>{q.position.set(q.userData.x,Math.sin(t*2+j)*.03,0);q.rotation.set(0,0,0);q.scale.setScalar(Math.max(.001,pop(t,a+j*.1)));});});}
};
Object.assign(SHOT,{
  /* ----- the first ending ----- */
  e1(t,dt){this.mood(1,.42);const w=wide(this),K=this.act(this.king,t,1.5,-.22,1.3,-.45,{squash:.2+.05*Math.sin(t*2.2)});K.rotation.z=-.4+Math.sin(t*1.1)*.03;
    this.hp(t,dt,-1.5,1.9,.95);this.pp(t,-2.8,2.4,1.1,0);const g=this.tag;g.visible=true;g.position.set(1.15,3.1+Math.sin(t*1.5)*.05,1.3);g.scale.setScalar(.7);this.face(g);
    this.trio.forEach((q,i)=>{q.m.visible=true;q.m.scale.setScalar(.8);q.m.position.set([-4.3,3.9,5][i],0,[.2,-.7,1.3][i]);q.m.rotation.y=[.9,-.8,-1][i];const u=q.m.userData.u;u.update&&u.update(t+i,{});});
    const k=seg(t,.3,5.5);this.look(lerp(-.9,.3,k),lerp(2.4,1.75,k),lerp(10.4,7.6,k)*w,.15,1.4,1.3);this.once('s',t,.7,()=>[392,330,262].forEach((f,i)=>this.api.tone(f,.5,'sine',.08,i*.45)));},
  e2(t,dt){const w=wide(this),A=1.5,G=1.0,B=A+4*G+.5,kk=seg(t,B,B+1.8);this.mood(1-kk*.55,lerp(.42,.82,kk));const up=seg(t,B,B+1.2),K=this.act(this.king,t,1.5,lerp(-.22,0,up),1.3,-.45,{squash:.2*(1-up)});K.rotation.z=lerp(-.4,-.08,up);
    this.hp(t,dt,-1.5,1.9,.95);this.pp(t,-2.8,2.4,1.1,t>B?Math.abs(Math.sin(t*6))*.2:0);this.once('wv',t,.7,()=>this.hero&&this.hero.play('wave'));this.once('wv2',t,A+2*G,()=>this.hero&&this.hero.play('wave'));
    const g=this.kd,tg=this.tag;g.visible=tg.visible=true;[g,tg].forEach(o=>{o.position.set(1.15,3.1+Math.sin(t*1.5)*.05,1.3);o.scale.setScalar(.7);this.face(o);});g.updateMatrixWorld(true);const hand=new THREE.Vector3(-1.05,1.25,2.2);
    g.userData.tiles.forEach((q,i)=>{const a=A+i*G,e=out(t,a,a+.75),from=g.worldToLocal(hand.clone());q.visible=t>a;q.position.set(lerp(from.x,q.userData.x,e),lerp(from.y,0,e)+Math.sin(e*Math.PI)*1.6,lerp(from.z,0,e));q.rotation.set((1-e)*5,(1-e)*6,0);q.scale.setScalar(.4+.6*e);tg.userData.tiles[i].visible=e<.92;
      this.once('k'+i,t,a+.7,()=>this.api.tone([392,440,494,587][i],.3,'triangle',.09));});
    const f=t-B;this.wave.visible=f>0&&f<1.7;if(this.wave.visible){this.wave.position.set(1.5,.07,1.3);this.wave.scale.setScalar(.3+out(f,0,1.6)*13);this.wave.material.opacity=.85*(1-f/1.7);}this.once('ch',t,B,()=>[523,659,784,1047].forEach((q,i)=>this.api.tone(q,.35,'triangle',.08,i*.09)));
    const k=seg(t,0,4);this.look(lerp(-.2,.5,k),lerp(1.9,2.0,k),lerp(8.6,8.0,k)*w,.2,1.75,1.3);},
  e3(t,dt){const w=wide(this),A=1.3;this.mood(lerp(.45,0,seg(t,0,2.4)),lerp(.82,1,seg(t,0,2.2)));const hop=t>A?Math.abs(Math.sin((t-A)*4.2))*.3:0;
    this.king.visible=false;if(t<A){const K=this.act(this.king,t,1.5,0,1.3,-.45,{});K.rotation.z=-.08+Math.sin(t*14)*.03;}else this.act(this.kind,t,1.5,hop,1.3,-.35+Math.sin(t*1.2)*.2,{squash:hop<.04?.25:0});
    this.pf1.position.set(1.5,.6,1.5);this.pf1.scale.setScalar(1.5);this.pf1.userData.play(t,A);this.flash.position.set(1.5,3,2.5);this.flash.intensity=t>A&&t<A+.5?120*(1-(t-A)/.5):0;this.stars(t,A,1.5,1.8,1.5);
    this.once('pf',t,A,()=>{this.api.tone(140,.3,'sine',.18);[784,988,1175,1568].forEach((q,i)=>this.api.tone(q,.3,'triangle',.07,.1+i*.08));});
    this.pops(this.kd,t,-9,.1,1.15,3.25+hop*.5,1.3,.72);this.hp(t,dt,-1.5,1.9,.95);this.pp(t,-2.8,2.4,1.1,Math.abs(Math.sin(t*6))*.22);this.once('win',t,A+1.1,()=>this.hero&&this.hero.play('win'));
    this.trio.forEach((q,i)=>{q.m.visible=true;q.m.scale.setScalar(.8);q.m.position.set([-4.3,3.9,5][i],t>A?Math.abs(Math.sin(t*4+i))*.3:0,[.2,-.7,1.3][i]);q.m.rotation.y=[.9,-.8,-1][i];const u=q.m.userData.u;u.update&&u.update(t+i,{});});
    const k=seg(t,.2,4.5);this.look(lerp(.2,1.0,k)+Math.sin(t*.3)*.2,lerp(2.0,1.9,k),lerp(8.2,6.9,k)*w,lerp(.2,1.0,k),1.85,1.3);},
  e4(t,dt){this.mood(0);const w=wide(this);this.hp(t,dt,0,2.2,Math.sin(t*.5)*.15);this.once('win',t,.4,()=>this.hero&&this.hero.play('win'));this.pp(t,-1.4,2.0,.3,Math.abs(Math.sin(t*6))*.25);
    const hop=Math.abs(Math.sin(t*4.2))*.3;this.act(this.kind,t,2.4,hop,1.5,-.4,{squash:hop<.04?.25:0});this.pops(this.kd,t,-9,.1,2.2,3.3+hop*.5,1.5,.62);
    this.trio.forEach((q,i)=>{q.m.visible=true;q.m.scale.setScalar(.85);q.m.position.set([-3.3,-2.5,4.6][i],Math.abs(Math.sin(t*4.2+i))*.35,[-.4,1.6,1.2][i]);q.m.rotation.y=[.7,.6,-.8][i];const u=q.m.userData.u;u.update&&u.update(t+i,{});});
    ['house','sun'].forEach((n,i)=>{const g=this.words[n];g.visible=true;g.position.copy(g.userData.home);g.scale.setScalar(g.userData.s);g.userData.tiles.forEach((q,j)=>{q.position.set(q.userData.x,Math.sin(t*2+j)*.03,0);q.scale.setScalar(Math.max(.001,pop(t,.5+i*.3+j*.1)));});});
    this.rise(this.hearts,t,-3,3,1.6,4.4,1.2,.22);this.once('f',t,.3,()=>[523,659,784,1047,1319].forEach((q,i)=>this.api.tone(q,.35,'triangle',.08,i*.08)));
    const k=seg(t,0,6);this.look(Math.sin(t*.16)*1.3,lerp(2.0,2.5,k),lerp(7.8,9.6,k)*w,0,lerp(1.6,1.8,k),1);},
  /* ----- the fog comes ----- */
  n1(t,dt){this.mood(0);const w=wide(this);this.hp(t,dt,-1.0,1.8,.25);this.pp(t,-2.3,2.2,.5,Math.abs(Math.sin(t*5))*.15);const hop=Math.abs(Math.sin(t*3))*.16;this.act(this.kind,t,1.3,hop,1.5,-.3,{});
    this.boat.visible=true;this.boat.position.set(5.2,0,-3.5);this.boat.rotation.y=.25;this.boat.userData.sail.scale.set(1,.15,1);
    this.trio.forEach((q,i)=>{q.m.visible=i<2;q.m.scale.setScalar(.8);q.m.position.set([-4.4,-3.3][i]||0,Math.abs(Math.sin(t*3.4+i*2))*.3,[.4,-.9][i]||0);q.m.rotation.y=.7;const u=q.m.userData.u;u.update&&u.update(t+i,{});});
    this.rise(this.notes.slice(0,5),t,-4.5,3.5,1.4,3.6,-.5,.16);this.once('s',t,.4,()=>[523,659,784,659,880].forEach((q,i)=>this.api.tone(q,.3,'triangle',.06,i*.22)));
    const k=seg(t,0,7);this.look(lerp(-2.2,1.6,k),2.3,9.6*w,lerp(-1.2,.8,k),1.6,0);},
  n2(t,dt){const w=wide(this),k=seg(t,.4,4),S=4.9;this.mood(k,1-.3*k,'fog');this.fog(t,k);this.hp(t,dt,-1.7,2.5,2.75);this.pp(t,-2.9,2.9,2.7,0);
    const up=seg(t,2.0,4.2),M=this.act(this.mum,t,.3,lerp(-3.6,.25,up)+Math.sin(t*1.6)*.12,-2.0,Math.sin(t*.7)*.15,{});M.scale.setScalar(1.3);
    this.boat.visible=true;this.boat.position.set(5.2,0,-3.5);this.boat.rotation.y=.25;this.boat.userData.sail.scale.set(1,.15,1);
    const sw=t<S+1.5;[[this.wA,this.wAb,-3.9,2.0,-1.6],[this.wB,this.wBb,5.1,3.1,-3.5]].forEach(([a,b,x,y,z])=>{this.pops(a,t,-9,.1,x,y,z,.85);this.pops(b,t,-9,.1,x,y,z,.85);a.visible=sw;b.visible=!sw;if(sw&&t>1.5){a.position.x+=Math.sin(t*50)*.02*seg(t,1.5,S);}});
    this.notes.forEach((q,i)=>{const a=S+i*.14,e=seg(t,a,a+1.1),src=i%2?[5.1,3.1,-3.5]:[-3.9,2.0,-1.6];q.visible=t>a&&e<1;q.position.set(lerp(src[0],.3,e),lerp(src[1],2.6,e)+Math.sin(e*Math.PI)*1.2,lerp(src[2],-1.6,e));q.scale.setScalar(1.2*(1-e*.6));q.rotation.z=e*4;});
    this.once('wind',t,.5,()=>{for(let i=0;i<6;i++)this.api.tone(130-i*10,.9,'sine',.05,i*.4);});this.once('rise',t,2.2,()=>this.api.tone(60,1.4,'sawtooth',.06));this.once('suck',t,S,()=>{for(let i=0;i<10;i++)this.api.tone(1100-i*70,.12,'triangle',.05,i*.13);});
    const c=seg(t,1.5,4.5);this.look(Math.sin(t*.2)*.4,lerp(2.2,2.7,c),lerp(10.5,9.4,c)*w,0,lerp(1.6,2.5,c),-1);},
  n3(t,dt){const w=wide(this);this.mood(1,.55,'fog');this.fog(t,.55);this.hp(t,dt,2.3,2.6,-.95);this.pp(t,3.4,3.1,-1,0);
    const up=seg(t,.5,2.2),B=this.act(this.boss('ogre',null,true),t,.4,lerp(-3.4,0,up)+(t>2.2?Math.abs(Math.sin(t*2.2))*.12:0),.3,.2,{});if(t>.6)this.ring(t,.4,.3,.2,1.9);
    [3.0,4.1,5.2].forEach((stop,i)=>{const amp=t<stop?.55:.55*Math.max(0,1-(t-stop)*2.2);this.swing(this.bells[i],t+i*.4,amp,[-5.3,-4.0,-2.7][i],[1.9,1.1,1.8][i],.5);const m=this.mute[i];m.visible=t>stop+.5;m.position.set([-4.7,-3.4,-2.1][i],2.75+Math.sin(t*2+i)*.05,[1.9,1.1,1.8][i]+.1);
      this.once('d'+i,t,.3+i*.35,()=>this.api.tone([784,880,988][i],.6,'sine',.07));this.once('x'+i,t,stop,()=>this.api.tone(180,.25,'square',.05));});
    this.once('gr',t,.6,()=>{this.api.tone(70,1.2,'sawtooth',.07);this.api.tone(105,1.0,'sawtooth',.05,.3);});
    const k=seg(t,0,5);this.look(lerp(.8,-1.0,k),lerp(2.0,2.3,k),lerp(9.4,10.4,k)*w,lerp(.6,-.9,k),1.7,.8);},
  n4(t,dt){const w=wide(this);this.mood(.22,.92,'fog');this.fog(t,.2);this.hp(t,dt,-1.0,1.9,.5);this.pp(t,-.1,2.6,.4,Math.abs(Math.sin(t*6))*.2);
    const hop=Math.abs(Math.sin(t*6))*.34;this.act(this.kind,t,.9,hop,1.3,-.5+Math.sin(t*2)*.25,{squash:hop<.04?.25:0});this.once('wv',t,1.0,()=>this.hero&&this.hero.play('wave'));
    this.swing(this.bells[0],t,t>1.4?.6:.05,-4.2,1.0,.45);this.pops(this.wRing,t,1.5,.16,-3.7,3.1,1.0,.66);[1.5,2.2,2.9,3.6].forEach((a,i)=>this.once('d'+i,t,a,()=>{this.api.tone(880,.6,'sine',.09);this.api.tone(1320,.5,'sine',.04);}));
    const s=out(t,3.8,5);this.boat.visible=true;this.boat.position.set(3.9,0,-3.4);this.boat.rotation.y=.3;this.boat.userData.sail.scale.set(1,.15+.85*s,1);this.once('sail',t,3.8,()=>[392,523,659].forEach((q,i)=>this.api.tone(q,.3,'triangle',.07,i*.1)));
    const k=seg(t,3.2,5.6);this.look(lerp(-1.8,1.6,k),2.2,lerp(9.2,9.8,k)*w,lerp(-1.6,1.5,k),1.6,lerp(.9,-1.2,k));},
  /* ----- the Far Isles ----- */
  f1(t,dt){const w=wide(this),p=seg(t,.3,4.2),bx=lerp(8,2.6,p),bz=lerp(-15,-3.5,p),L=4.5,e=seg(t,L,L+1);this.mood(.85,.75,'fog');this.fog(t,.85);
    this.boat.visible=true;this.boat.position.set(bx,0,bz);this.boat.rotation.y=lerp(.9,.35,p);this.boat.userData.sail.scale.set(1,lerp(1,.15,seg(t,4,5)),1);
    this.hp(t,dt,lerp(bx,.3,e),lerp(bz+.1,1.8,e),lerp(.6,.2,e),e>0&&e<1,lerp(.42,0,e)+Math.sin(e*Math.PI)*.9);const e2=seg(t,L+.5,L+1.5);this.pp(t,lerp(bx-.7,-1.1,e2),lerp(bz,2.3,e2),.4,lerp(.45,0,e2)+Math.sin(e2*Math.PI)*.8);
    this.pops(this.wIsle,t,L+1.3,.14,-2.9,3.0,-.4,.68);this.once('land',t,L+.95,()=>this.api.tone(110,.2,'sine',.15));this.once('s',t,.4,()=>[330,392,440,392].forEach((q,i)=>this.api.tone(q,.5,'sine',.06,i*.6)));
    const k=seg(t,1,5.5);this.look(lerp(.6,.2,k),lerp(2.6,2.2,k),lerp(10.6,9.2,k)*w,lerp(2.2,.3,k),1.4,lerp(-3,.2,k));},
  f2(t,dt){const w=wide(this);this.mood(.85,.75,'fog');this.fog(t,.8);this.hp(t,dt,-1.8,1.9,.95);this.pp(t,-3,2.4,1,0);const A=this.arg;
    const B=this.act(this.boss('cake',A&&A.pal),t,1.9,Math.abs(Math.sin(t*2.4))*.14,.5,-.35,{});this.ring(t,1.9,.5,.2,1.8);const b=this.book;b.visible=true;b.position.set(1.9,3.5+Math.sin(t*1.7)*.12,.5);b.rotation.y=t*1.2;b.scale.setScalar(1.15);
    this.once('g',t,.5,()=>{this.api.tone(82,.9,'sawtooth',.06);this.api.tone(123,.7,'sawtooth',.04,.25);});const k=seg(t,.2,4.5);this.look(lerp(-.6,.1,k),lerp(2.1,1.8,k),lerp(9.4,7.9,k)*w,.2,lerp(1.6,1.9,k),.9);},
  /* ----- the Fog King ----- */
  m0(t,dt){const w=wide(this);this.mood(1,.62,'fog');this.fog(t,1);this.hp(t,dt,-2.4,2.5,1.0);this.pp(t,-3.5,2.9,1,0);const M=this.act(this.mum,t,1.4,.3+Math.sin(t*1.5)*.14,-.4,-.3+Math.sin(t*.6)*.1,{});M.scale.setScalar(1.55);
    const h=this.horn;h.visible=true;h.position.set(3.7,2.1+Math.sin(t*1.5)*.1,.4);h.rotation.set(0,0,.5);h.scale.setScalar(1.25);const mx=3.7-Math.sin(.5)*1.25,my=3.2;
    this.notes.forEach((q,i)=>{const k=((t*.32+i/this.notes.length)%1),a=k*9+i,r=(1-k)*2.6;q.visible=true;q.position.set(mx+Math.cos(a)*r,my+(1-k)*1.6+Math.sin(a)*r*.35,.4+Math.sin(a)*r*.5);q.scale.setScalar(1.1*(1-k*.8));});
    this.flash.position.set(1,5,2);this.flash.intensity=(t>1.1&&t<1.25)||(t>2.6&&t<2.72)?220:0;this.once('th',t,1.1,()=>this.api.tone(55,.8,'sawtooth',.09));this.once('th2',t,2.6,()=>this.api.tone(49,.9,'sawtooth',.09));
    const k=seg(t,0,5);this.look(lerp(-2.2,-1.2,k),lerp(1.3,1.0,k),lerp(9.6,8.2,k)*w,.7,lerp(2.2,2.5,k),0);},
  m1(t,dt){const w=wide(this),sk=seg(t,.4,2.8);this.mood(lerp(1,.75,sk),.68,'fog');this.fog(t,lerp(1,.7,sk));const M=this.act(this.mum,t,1.4,lerp(.3,-.25,sk),1.0,-.4,{squash:.15*sk});M.scale.setScalar(lerp(1.55,.6,sk));M.rotation.z=.22*sk+Math.sin(t*1.2)*.04;
    const h=this.horn;h.visible=true;h.position.set(lerp(3.7,2.9,sk),lerp(2.1,.28,sk*sk),lerp(.4,1.7,sk));h.rotation.set(0,0,lerp(.5,1.5,sk));h.scale.setScalar(lerp(1.25,.8,sk));
    const wk=seg(t,3,4.8);this.hp(t,dt,lerp(-2.6,-.5,wk),lerp(2.4,1.8,wk),1.0,wk>0&&wk<1);this.pp(t,lerp(-3.7,-1.7,wk),2.6,1,0);const g=this.tag;g.visible=t>2.8;g.position.set(1.3,1.75+Math.sin(t*1.5)*.05,1.0);g.scale.setScalar(.55);this.face(g);
    this.once('sh',t,.4,()=>{for(let i=0;i<8;i++)this.api.tone(500-i*45,.2,'sine',.05,i*.25);});this.once('sad',t,3,()=>[330,294,247].forEach((q,i)=>this.api.tone(q,.5,'sine',.07,i*.5)));
    const k=seg(t,.3,5);this.look(lerp(-.6,.5,k),lerp(2.2,1.6,k),lerp(9.6,7.2,k)*w,lerp(.8,.5,k),lerp(1.8,1.0,k),1.1);},
  m2(t,dt){const w=wide(this),A=1.6,G=.85,B=A+6*G+.4,kk=seg(t,B,B+1.8),n=clamp(Math.floor((t-A)/G)+1,0,6);this.mood(lerp(.75,.12,kk),lerp(.68,1,kk),'fog');this.fog(t,lerp(.7,0,kk));
    const s=lerp(.6,1.0,n/6),hop=t>B?Math.abs(Math.sin(t*4.4))*.3:0,M=this.act(this.mum,t,1.4,lerp(-.25,.1,n/6)+hop,1.0,-.4,{});M.scale.setScalar(s);
    this.hp(t,dt,-1.2,1.9,.9);this.pp(t,-.2,2.6,.8,t>B?Math.abs(Math.sin(t*6))*.22:0);this.act(this.kind,t,-2.9,Math.abs(Math.sin(t*3))*.14,1.2,.7,{});this.once('wv',t,.6,()=>this.hero&&this.hero.play('wave'));this.once('win',t,B+.2,()=>this.hero&&this.hero.play('win'));
    const g=this.mb;this.pops(g,t,A,G,1.4,1.75+s*1.45,1.0,.6);g.userData.tiles.forEach((q,i)=>{const a=A+i*G;this.once('l'+i,t,a,()=>{this.api.tone([262,294,330,349,392,440][i],.35,'triangle',.1);});});
    this.notes.forEach((q,i)=>{const j=i%6,a=A+j*G+(i>5?.2:0),e=seg(t,a,a+1.4);q.visible=t>a&&e<1;q.position.set(1.4+(j-2.5)*.5+Math.sin(e*5+i)*.3,2.4+e*2.2,1.0+((i*.37)%1));q.scale.setScalar(1.2*Math.sin(e*Math.PI));});
    const f=t-B;this.wave.visible=f>0&&f<1.7;if(this.wave.visible){this.wave.position.set(1.4,.07,1.0);this.wave.scale.setScalar(.3+out(f,0,1.6)*14);this.wave.material.opacity=.85*(1-f/1.7);}this.once('ch',t,B,()=>[523,659,784,1047,1319].forEach((q,i)=>this.api.tone(q,.4,'triangle',.08,i*.08)));
    const k=seg(t,0,4);this.look(lerp(-.8,.2,k),2.1,lerp(9.6,8.6,k)*w,lerp(-.3,.3,k),1.8,1);},
  m3(t,dt){const w=wide(this);this.mood(0);const hop=Math.abs(Math.sin(t*4.4))*.4,M=this.act(this.mum,t,.2,.1+hop,.9,Math.sin(t*2)*.4,{});M.scale.setScalar(1);
    [[-4.1,.6,.4],[3.7,.3,-.4],[5.6,1.9,-.5]].forEach(([x,z,ry],i)=>{this.swing(this.bells[i],t+i*.35,.62,x,z,ry);});[0,.45,.9,1.35,1.8,2.6,3.4,4.2].forEach((a,i)=>this.once('d'+i,t,a,()=>{this.api.tone([784,988,1175,880,1047,1319,988,1175][i],.7,'sine',.07);}));
    this.rise(this.notes,t,-4.6,5.6,1.5,4.8,.2,.2);this.boat.visible=true;this.boat.position.set(-5.6,0,-3.6);this.boat.rotation.y=-.3;this.boat.userData.sail.scale.set(1,1,1);
    this.look(Math.sin(t*.22)*2.4,2.5,9.6*w,.3,1.9,.5);},
  m4(t,dt){this.mood(0);const w=wide(this);this.hp(t,dt,0,2.2,Math.sin(t*.5)*.15);this.once('win',t,.4,()=>this.hero&&this.hero.play('win'));this.pp(t,-1.3,2.7,.3,Math.abs(Math.sin(t*6))*.25);
    const h1=Math.abs(Math.sin(t*4.2))*.3,h2=Math.abs(Math.sin(t*4.2+1.2))*.35;this.act(this.kind,t,-2.15,h1,1.4,.5,{});const M=this.act(this.mum,t,2.15,.1+h2,1.2,-.5,{});M.scale.setScalar(.95);
    this.trio.forEach((q,i)=>{q.m.visible=i<2;q.m.scale.setScalar(.8);q.m.position.set([-4.6,4.7][i]||0,Math.abs(Math.sin(t*4+i*2))*.32,[.2,.4][i]||0);q.m.rotation.y=[.8,-.8][i]||0;const u=q.m.userData.u;u.update&&u.update(t+i,{});});
    this.rise(this.hearts,t,-3.2,3.2,1.7,4.6,1.2,.22);this.swing(this.bells[0],t,.5,-6.2,-.6,.5);this.once('f',t,.3,()=>[523,659,784,1047,1319,1568].forEach((q,i)=>this.api.tone(q,.35,'triangle',.08,i*.08)));
    const k=seg(t,0,6);this.look(Math.sin(t*.16)*1.4,lerp(2.0,2.6,k),lerp(7.9,9.8,k)*w,0,lerp(1.6,1.8,k),1);},
  /* ----- walking up to a boss: any land's boss in the look of its level ----- */
  boss(t,dt){const w=wide(this),A=this.arg||{},far=A.w>=3;if(A.freed)this.mood(0);else if(far){this.mood(.85,.75,'fog');this.fog(t,.75);}else this.mood(1,.45);
    this.hp(t,dt,-1.8,1.9,.95);this.pp(t,-3,2.4,1,0);const roar=t>1.3&&t<1.9?Math.sin((t-1.3)/.6*Math.PI):0,B=this.act(this.boss(A.kind||'ogre',A.pal,A.echo),t,1.9,Math.abs(Math.sin(t*2.3))*.13,.6,-.35,{squash:-roar*.3});B.scale.setScalar(1+roar*.12);
    if(A.echo||(far&&!A.freed))this.ring(t,1.9,.6,.2,1.9);const b=this.book;b.visible=!A.echo;b.position.set(1.9,3.55+Math.sin(t*1.7)*.12,.6);b.rotation.y=t*1.2;b.scale.setScalar(1.1);
    if(A.echo){this.swing(this.bells[0],t,.04,-4.4,.6,.5);const m=this.mute[0];m.visible=true;m.position.set(-3.8,2.75+Math.sin(t*2)*.05,.7);}
    this.flash.position.set(1.5,4.5,2.5);this.flash.intensity=A.final&&((t>1.3&&t<1.42)||(t>2.2&&t<2.3))?200:0;this.once('g',t,1.3,()=>{this.api.tone(75,.8,'sawtooth',.08);this.api.tone(112,.6,'sawtooth',.05,.2);});
    const k=seg(t,.2,4.5);this.look(lerp(-.7,0,k),lerp(2.2,1.6,k),lerp(9.6,7.7,k)*w,.2,lerp(1.6,1.95,k),.9);},
  echo(t,dt){this.arg=Object.assign({},this.arg,{echo:1});SHOT.boss.call(this,t,dt);},
  /* ----- the long ending: the names rain back, everyone walks home, and the book closes the story.
     The page's own class (s2, s3) says which part we are in, so the 3D keeps step with the words and the credits. ----- */
  fin(t,dt){this.finInit();const F=this.F,w=wide(this),cl=this.box.classList,W=this.words;
    /* this scene runs beside the page's own timers and credits, so it keeps real time even when frames are slow (tests set `manual` and step it) */
    if(!this.manual){if(!F.w0)F.w0=performance.now();t=(performance.now()-F.w0)/1000;}if(cl.contains('s2')&&F.t2<0)F.t2=t;if(cl.contains('s3')&&F.t3<0){F.t3=t;if(F.t2<0)F.t2=t-30;}
    const u=F.t2<0?-1:t-F.t2,v=F.t3<0?-1:t-F.t3,tmp=this._fv||(this._fv=new THREE.Vector3()),back=Math.max(seg(t,1.5,8.5),u<0?0:seg(u,0,1.5));this.mood(1-back,lerp(.35,1,back));
    /* letters fall like rain while the first part lasts */
    const rk=u<0?1:1-seg(u,0,2.5);F.rain.forEach((q,i)=>{const r=q.userData.r,k=((t*r.sp+r.ph)%1);q.visible=rk>.01;q.position.set(r.x+Math.sin(t+i)*.3,10.5-k*10.6,r.z);q.rotation.set(t*1.3+r.rx,t*1.1+r.ry,0);q.scale.setScalar(1.25*rk*Math.min(1,(1-k)*8));});
    [['sun',2],['house',3.6],['tree',5.2],['owl',6.8]].forEach(([n,a0],ni)=>{const a=u>=0?Math.min(a0,F.t2+ni*.3):a0,g=W[n];g.visible=t>a&&v<0;g.position.copy(g.userData.home);g.scale.setScalar(g.userData.s);g.userData.tiles.forEach((q,j)=>{q.position.set(q.userData.x,Math.sin(t*2+j)*.03,0);q.rotation.set(0,0,0);q.scale.setScalar(Math.max(.001,pop(t,a+j*.22)));this.once(n+j,t,a+j*.22,()=>this.api.tone(520+j*70,.16,'triangle',.05));});});
    const joy=v>=0;this.trio.forEach((q,i)=>{q.m.visible=true;q.m.scale.setScalar(.85);q.m.position.set([-4.4,3.9,5][i],(t>6||joy)?Math.abs(Math.sin(t*(joy?4.2:3)+i*2))*(joy?.36:.2):0,[.5,1.8,-.3][i]);q.m.rotation.y=[.8,-.7,-.9][i];const uu=q.m.userData.u;uu.update&&uu.update(t+i,{});});
    /* the walk home: each one follows the road to its own place by the house */
    const A=[.7,-9.5],B=[.3,-2.2],walk=(lag,end)=>{const q=u<0?0:clamp((u-lag*1.5)/11,0,1),e=q*q*(3-2*q);bez(A,B,end,e,tmp);const x=tmp.x,z=tmp.z;bez(A,B,end,Math.min(1,e+.02),tmp);const yaw=q>=1?0:Math.atan2(tmp.x-x,tmp.z-z);return {x,z,yaw,go:q>0&&q<1,in:q>0};},hop=(i,g)=>joy?Math.abs(Math.sin(v*4.2+i*1.3))*.42:g?Math.abs(Math.sin(t*6+i))*.2:0;
    if(u<0){this.hp(t,dt,-1.3,2.5,2.85);this.pp(t,-2.4,2.9,2.9,0);this.kind.visible=false;F.cast.forEach(c=>c.o.visible=false);}
    else{const h=walk(0,[0,2.3]);this.hp(t,dt,h.x,h.z,h.yaw,h.go,hop(0,false)*.6);if(joy)this.once('win',t,F.t3+.2,()=>this.hero&&this.hero.play('win'));
      const k=walk(1,[1.6,1.6]);this.act(this.kind,t,k.x,hop(1,k.go)*.7,k.z,k.yaw,{}).visible=k.in;this.kind.scale.setScalar(.8);const p=walk(2,[-1.25,2.5]);this.pp(t,p.x,p.z,p.yaw,hop(2,p.go));if(this.pet)this.pet.visible=p.in;
      F.cast.forEach((c,i)=>{const m=walk(c.lag,c.end);c.o.visible=m.in;c.o.position.set(m.x,hop(3+i,m.go),m.z);c.o.rotation.y=m.yaw;const uu=c.o.userData.u;uu&&uu.update&&uu.update(t+i,{});});}
    /* the end: hearts, sparks, and the open book where the page keeps its place for it */
    const el=joy&&this.box.querySelector('#endBook'),bk=F.book;bk.visible=false;if(joy){this.rise(this.hearts,t,-3.4,3.4,1.5,4.2,1.4,.2);this.stars(t,F.t3+1.7*Math.floor(v/1.7),[-2.6,2.4,0][Math.floor(v/1.7)%3],4.2,-1);
      if(el){const r=el.getBoundingClientRect(),R=this.box.getBoundingClientRect();if(r.height>4&&R.height>4){const d=6.5;tmp.set(((r.left+r.width/2-R.left)/R.width)*2-1,-(((r.top+r.height/2-R.top)/R.height)*2-1),.5).unproject(this.cam).sub(this.cam.position).normalize();
          bk.position.copy(this.cam.position).addScaledVector(tmp,d);bk.quaternion.copy(this.cam.quaternion);bk.rotateX(-.25+Math.sin(t*1.5)*.05);bk.translateY(Math.sin(t*3)*.03);const hh=2*d*Math.tan(this.cam.fov*Math.PI/360)*r.height/R.height;bk.scale.setScalar(hh/1.55*seg(v,.2,1.2));bk.visible=true;
          bk.userData.halo.material.opacity=.26+.1*Math.sin(t*3);bk.userData.stars.forEach((m,i)=>{m.rotation.z=t*(1+i*.3);m.scale.setScalar(1+.2*Math.sin(t*4+i));m.scale.z=.4;});}}}
    /* camera: a slow look over the valley, then down the road at the walkers, kept low so the words above stay clear */
    if(u<0){const k=seg(t,0,10);this.look(lerp(-3.5,1.2,k),lerp(5.6,3.2,k),lerp(13.5,11,k)*w,lerp(-.5,.2,k),lerp(2.4,2.0,k),lerp(-3,-.5,k));}
    else{const k=seg(u,0,4),j=joy?seg(v,0,2):0;const pf=this.a<.8?1:0;this.look(lerp(1.2,-.6,k)+Math.sin(t*.14)*.5*(1-pf)+j*.6*(1-pf),lerp(3.2,2.1,k)+j*.2+pf*k*.7,lerp(11,11.6,k)*w*(1-.26*pf*k)+j*.4,.2*(1-pf),lerp(2.0,2.75,k)+j*.15+pf*k*2.3,lerp(-.5,-1,k));}},
  /* ----- how far am I: the books' pages, the bells, or the locked gate ----- */
  info(t,dt){const w=wide(this),A=this.arg||{},I=this.info;if(!I)return;const far=A.w>=3;
    if(A.mode==='lock'){if(far){this.mood(.9,.72,'fog');this.fog(t,.8);}else this.mood(.85,.5);this.hp(t,dt,-1.5,2.4,1.0);this.pp(t,-2.7,2.9,1,0);const sh=(t%2.4)<.5?Math.sin(t*38)*.16:0;I.lock.rotation.z=sh;I.lock.position.y=1.5+Math.abs(sh)*.1;this.once('rat',t,.1,()=>[0,.12,.24].forEach(q=>this.api.tone(190,.07,'square',.05,q)));
      I.arc.forEach((p,i)=>{const h=p.userData.home,k=pop(t,.5+i*.16);p.position.set(h.x,h.y+Math.sin(t*1.6+i)*.05,h.z);p.scale.setScalar(Math.max(.001,k)*1.15);this.face(p);if(p.userData.on)this.once('p'+i,t,.5+i*.16,()=>this.api.tone(660+i*40,.14,'triangle',.06));});
      const k=seg(t,.2,4.5);this.look(lerp(-1.2,-.4,k),lerp(2.5,2.7,k),lerp(12.6,11.8,k)*w,.6,2.55,.4);return;}
    const bells=A.mode==='bells',big=A.mode==='book'||bells;if(far&&!bells)this.mood(.25,.95,'fog');else this.mood(bells?.18:0,1,'fog');
    I.g.position.set(.35,0,-.3);this.hp(t,dt,-2.7,2.2,.75);this.pp(t,3.3,2.3,-.6,big?Math.abs(Math.sin(t*6))*.2:0);if(big)this.once('win',t,1.6,()=>this.hero&&this.hero.play('win'));
    let n=0;I.rows.forEach((R,r)=>{const cur=!!R.hl;R.lab.rotation.y=cur?Math.sin(t*2)*.5:Math.sin(t*.9+r)*.15;R.lab.position.y=R.y+(cur?Math.abs(Math.sin(t*4))*.08:0);if(R.hl)R.hl.material.opacity=.22+.16*Math.sin(t*4);
      R.cells.forEach((p,i)=>{const a=.25+(r*9+i)*.045,k=pop(t,a),h=p.userData.home,on=p.userData.on;p.scale.setScalar(Math.max(.001,k));p.position.set(h.x,h.y+(on&&cur?Math.sin(t*5-i*.6)*.06:0),h.z);
        if(bells){if(on)p.userData.pivot.rotation.z=Math.sin(t*(cur?9:5)+i)*(cur?.5:.22);}else p.rotation.y=on?Math.sin(t*1.4+i*.7)*(cur?.35:.12):0;
        if(on){n++;if(n<=12)this.once('c'+r+'_'+i,t,a,()=>this.api.tone(bells?784+((i*3)%5)*110:520+i*35,.12,bells?'sine':'triangle',.045));}});});
    if(big){this.stars(t,1.5,.35,2.4,.6);this.once('fan',t,1.5,()=>[523,659,784,1047].forEach((q,i)=>this.api.tone(q,.3,'triangle',.08,i*.09)));if(bells)this.rise(this.notes.slice(0,6),t,-2.2,3,3.6,5.2,.2,.2);}
    const k=seg(t,0,4);this.look(.35+Math.sin(t*.25)*.3,lerp(2.6,2.4,k),lerp(11.8,11.0,k)*w,.35,2.0,0);}
});
export const SHOTS=Object.keys(SHOT);

export {kindKing,boat3,heart3,note3,bell3,book3,house,picTex};
