/* 咒語勇者3D — models made in Blender, shipped as base64 GLB inside JSON packs (an artifact cannot serve .glb).
   Each model's materials named C and D take the land's palette; nodes with known names are animated here. */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './GLTFLoader.js';
import {unzlibSync} from './fflate.module.js';
const LIB=new Map();let READY=null;
function b64(s){const bin=atob(s),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a.buffer;}
/* small packs made by pack.py: one coloured mesh per model, 16-bit positions, 8-bit colours, differences, deflate */
const GAM=new Float32Array(256).map((_,i)=>Math.pow(i/255,2.2)),VC=new THREE.MeshStandardMaterial({name:'VC',vertexColors:true,roughness:0.55,metalness:0});
function unpack(m){const d=unzlibSync(new Uint8Array(b64(m.d))),n=m.v,q=m.i,pos=new Float32Array(n*3),co=new Float32Array(n*3),ix=new Uint16Array(q);let o=0;
  for(let c=0;c<3;c++){let v=0;for(let i=0;i<n;i++){v=(v+(d[o+i]|d[o+n+i]<<8))&65535;pos[i*3+c]=m.o[c]+v*m.s;}o+=n*2;}
  for(let c=0;c<3;c++){let v=0;for(let i=0;i<n;i++){v=(v+d[o+i])&255;co[i*3+c]=GAM[v];}o+=n;}
  let hw=0;for(let i=0;i<q;i++){const k=d[o+i]|d[o+q+i]<<8;ix[i]=hw-k;if(!k)hw++;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(co,3));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals();
  const me=new THREE.Mesh(g,VC);me.name=m.n;me.castShadow=me.receiveShadow=true;const s=new THREE.Group();s.add(me);return s;}
/* GitHub copy: the two big packs are stored in pieces (the web uploader takes small files only) and joined here */
const PARTS={"models_ai.json":["models_ai.p0.bin","models_ai.p1.bin","models_ai.p2.bin"],"models.json":["models.p0.bin","models.p1.bin"]};
const getPack=url=>PARTS[url]?Promise.all(PARTS[url].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer();}))).then(bs=>{const n=bs.reduce((a,b)=>a+b.byteLength,0),all=new Uint8Array(n);let o=0;for(const b of bs){all.set(new Uint8Array(b),o);o+=b.byteLength;}return JSON.parse(new TextDecoder().decode(all));}):fetch(url).then(r=>r.json());
export function loadPack(url){
  return getPack(url).then(pack=>{if(pack.z){for(const k in pack.m)try{LIB.set(k.startsWith('ai_')?k.slice(3):k,unpack(pack.m[k]));}catch(e){console.warn('model',k,e);}return;}const ld=new GLTFLoader();
    return Promise.all(Object.entries(pack).map(([k,v])=>new Promise(res=>ld.parse(b64(v),'',g=>{const s=g.scene;s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});LIB.set(k.startsWith('ai_')?k.slice(3):k,s);res();},e=>{console.warn('model',k,e);res();}))));});}
/* packs load one after another, so a later pack (the ComfyUI trial models, ai_*) replaces earlier models of the same name */
export function loadAll(urls){return READY||(READY=urls.reduce((p,u)=>p.then(()=>loadPack(u).catch(e=>console.warn(e))),Promise.resolve()));}
export const has=k=>LIB.has(k);
export const raw=k=>LIB.get(k);
const col=c=>new THREE.Color(c);
/* AI models carry their colours per vertex. The same creature in a later level wears that level's palette: the colours are
   turned round the colour wheel by the difference between its first palette and the wanted one (greys are tinted instead).
   shine: 0 plain, 1 richer (grown pets), 2 a slow sheen of colours (fully grown pets) */
const LOOK=new Map();export const LOOKT={value:0};
function look(mat,from,to,shine){const a={h:0,s:0,l:0},b={h:0,s:0,l:0};let rot=0,tint=null;
  if(from&&to){col(from).getHSL(a);col(to).getHSL(b);if(a.s>0.18&&b.s>0.18){rot=(b.h-a.h)*Math.PI*2;if(Math.abs(Math.sin(rot/2))<0.04)rot=0;}else if(col(from).getHex()!==col(to).getHex()){tint=col(to).lerp(col('#ffffff'),0.25);}}
  if(!rot&&!tint&&!shine)return mat;
  const key=[mat.uuid,rot.toFixed(2),tint?tint.getHexString():'',shine||0].join('|');if(LOOK.has(key))return LOOK.get(key);
  const m=mat.clone();m.onBeforeCompile=sh=>{sh.uniforms.uRot={value:rot};sh.uniforms.uTint={value:tint||col('#ffffff')};sh.uniforms.uSh={value:shine||0};sh.uniforms.uT=LOOKT;
    sh.fragmentShader='uniform float uRot;uniform vec3 uTint;uniform float uSh;uniform float uT;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  { vec3 c0=diffuseColor.rgb; float a=uRot; if(uSh>1.5)a+=sin(uT*0.9+vViewPosition.y*1.6)*0.28;
    vec3 k=vec3(0.57735); vec3 c1=c0*cos(a)+cross(k,c0)*sin(a)+k*dot(k,c0)*(1.0-cos(a)); float g=dot(max(c1,0.0),vec3(0.299,0.587,0.114));
    if(uSh>0.5)c1=mix(vec3(g),c1,1.25)*1.06; diffuseColor.rgb=max(c1,0.0)*uTint; }`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  if(uSh>0.5){ float rim=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5); totalEmissiveRadiance+=rim*vec3(1.0,0.86,0.5)*(uSh>1.5?0.55:0.28); }`);};
  m.customProgramCacheKey=()=>'look3';LOOK.set(key,m);return m;}
/* a fresh copy with its own C and D materials */
export function make(kind,pal,opts){const src=LIB.get(kind);if(!src)return null;const o=src.clone(true);opts=opts||{};
  const mats={};o.traverse(m=>{if(!m.isMesh)return;const n=m.material.name;
    if(n==='C'||n==='D'){if(!mats[n]){const mm=m.material.clone();if(pal)mm.color=col(n==='C'?pal[0]:pal[1]);if(opts.gold){mm.color.lerp(col('#ffd447'),0.6);mm.metalness=0.5;mm.roughness=0.3;}mats[n]=mm;}m.material=mats[n];}
    else if(m.material.vertexColors&&(opts.from||opts.shine))m.material=look(m.material,opts.from,pal&&pal[0],opts.shine);
    if(opts.dull){m.material=m.material.clone();m.material.color.lerp(col('#9a9aa2'),0.55);}});
  const N={};o.traverse(n=>{if(n.name&&!N[n.name])N[n.name]=n;});
  const base={};for(const k in N)base[k]={p:N[k].position.clone(),r:N[k].rotation.clone(),s:N[k].scale.clone()};
  const bb=new THREE.Box3().setFromObject(o);
  const g=new THREE.Group();g.add(o);
  g.userData={kind,h:Math.max(0.4,(bb.max.y-Math.min(0,bb.min.y))*(N.float?0.82:1)),fly:!!N.float,N,glb:true,
    update(t,st){st=st||{};const sq=st.squash||0,ph=st.phase||0,tt=t+ph;
      if(N.body){const b=base.body;N.body.scale.set(b.s.x*(1+sq*0.22+Math.sin(tt*2.4)*0.025),b.s.y*(1-sq*0.28+Math.sin(tt*2.4+1.2)*0.03),b.s.z*(1+sq*0.22));}
      if(N.float){N.float.position.y=base.float.p.y+Math.sin(tt*3)*0.07;N.float.rotation.z=Math.sin(tt*1.6)*0.08;N.float.scale.setScalar(1-sq*0.15);}
      const flap=st.fast?22:12;if(N.wingL)N.wingL.rotation.y=base.wingL.r.y+Math.sin(tt*flap)*0.7;if(N.wingR)N.wingR.rotation.y=base.wingR.r.y-Math.sin(tt*flap)*0.7;
      if(N.armL)N.armL.rotation.z=base.armL.r.z+Math.sin(tt*2)*0.15-(st.atk||0)*1.2;if(N.armR)N.armR.rotation.z=base.armR.r.z-Math.sin(tt*2)*0.15+(st.atk||0)*1.6;
      if(N.legL)N.legL.rotation.x=base.legL.r.x+Math.sin(tt*(st.walk?10:2))*(st.walk?0.5:0.06);if(N.legR)N.legR.rotation.x=base.legR.r.x-Math.sin(tt*(st.walk?10:2))*(st.walk?0.5:0.06);
      if(N.tail)N.tail.rotation.y=base.tail.r.y+Math.sin(tt*2.6)*0.35;if(N.top)N.top.rotation.z=base.top.r.z+Math.sin(tt*1.9)*0.08;
      if(N.head)N.head.rotation.y=base.head.r.y+Math.sin(tt*0.8)*0.15;
      if(N.spin)N.spin.rotation.y=tt*2;if(N.glow&&N.glow.children[0])N.glow.scale.setScalar(1+Math.sin(tt*14)*0.06);
      if(N.eyes)N.eyes.scale.y=((tt%3.4)>3.26?0.12:1)*base.eyes.s.y;}};
  return g;}
