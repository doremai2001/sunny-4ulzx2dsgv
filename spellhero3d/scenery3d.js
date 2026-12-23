/* 咒語勇者3D — woods, bushes and flower beds on the 3D map, made from ComfyUI scenery models (scenery_ai.json).
   A few kinds of each are drawn many times (one InstancedMesh per kind), placed off the roads and away from
   buildings, ponds, boss lairs and walls, thick where the noise says "wood" and as flower beds along the paths.
   Purely for looks: the hero walks through them. */
import * as THREE from './three.module.min.js';
import {raw as rawModel} from './models.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
/* flower beds are built here (the image model drew flowers from above, which did not make good 3D): little stems with round heads */
const PROC=new Map();
function flowerPatch(cols,seed){let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;const parts=[];
  const add=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),cc=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=cc.r;a[i*3+1]=cc.g;a[i*3+2]=cc.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');parts.push(g);};
  for(let i=0;i<9;i++){const x=(r()-0.5)*0.7,z=(r()-0.5)*0.7,h=0.16+r()*0.16,c=cols[i%cols.length];
    const st=new THREE.CylinderGeometry(0.012,0.016,h,5);st.translate(x,h/2,z);add(st,0x4f9a3a);
    const lf=new THREE.SphereGeometry(0.05,6,4);lf.scale(1.4,0.35,0.7);lf.rotateY(r()*3);lf.translate(x+0.03,h*0.35,z);add(lf,0x5fae4f);
    for(let k=0;k<5;k++){const a=k/5*Math.PI*2,pt=new THREE.SphereGeometry(0.032,6,4);pt.scale(1,0.45,1);pt.translate(x+Math.cos(a)*0.038,h,z+Math.sin(a)*0.038);add(pt,c);}
    const ce=new THREE.SphereGeometry(0.024,6,4);ce.translate(x,h+0.012,z);add(ce,0xffd447);}
  const g=mergeGeometries(parts);g.computeBoundingBox();return g;}
PROC.set('flowers_mix',flowerPatch([0xff5a6e,0xffd447,0xa58ae6,0xffffff,0xff9a3c],11));
PROC.set('flowers_daisy',flowerPatch([0xffffff,0xfff6e0],23));
PROC.set('flowers_tulip',flowerPatch([0xe2453f,0xffc93c],37));
PROC.set('flowers_pink',flowerPatch([0xff8fb0,0xffc0d8,0xffffff],41));
const raw=k=>rawModel(k)||(PROC.has(k)?{proc:PROC.get(k)}:null);

/* which scenery each land type grows (trees, then ground cover) */
const KINDS={
  default:{trees:['tree_oak','tree_pine','tree_oak','tree_fruit','tree_tall','tree_birch'],low:['bush','bush_berry','stump','rock','mushrooms'],flowers:['flowers_mix','flowers_daisy','flowers_tulip','flowers_pink']},
  orchard:{trees:['tree_fruit','tree_blossom','tree_oak'],low:['bush','bush_berry'],flowers:['flowers_mix','flowers_tulip']},
  snow:{trees:['tree_snow','tree_pine'],low:['rock','stump'],flowers:[]},
  desert:{trees:['cactus'],low:['rock'],flowers:[]},
  beach:{trees:['tree_palm'],low:['bush','rock'],flowers:['flowers_mix']},
  space:{trees:[],low:['rock','mushrooms'],flowers:[]},
  toy:{trees:['tree_blossom','tree_fruit'],low:['bush_berry','mushrooms'],flowers:['flowers_mix','flowers_tulip','flowers_daisy']},
  town:{trees:['tree_birch','tree_oak','tree_blossom'],low:['bush'],flowers:['flowers_tulip','flowers_mix']},
  fort:{trees:['tree_pine','tree_tall'],low:['rock','stump'],flowers:[]}};
const BIO={snow:'snow',ice:'snow',mountain:'snow',arctic:'snow',desert:'desert',savanna:'desert',canyon:'desert',beach:'beach',lake:'beach',sea:'beach',island:'beach',
  space:'space',moon:'space',orchard:'orchard',fruit:'orchard',garden:'orchard',toy:'toy',candy:'toy',city:'town',village:'town',town:'town',school:'town'};
const SIZE={flowers_pink:[0.35,0.5],well:[1.7,1.9],cart:[1.3,1.5],hay:[0.9,1.1],banner_pole:[3.0,3.4],lamp_post:[2.2,2.5],potplant:[1.1,1.4],barrel:[0.8,1.0],crates:[1.2,1.4],bookshelf:[2.3,2.5],table_feast:[1.1,1.2],armor_stand:[1.9,2.1],candelabra:[1.7,1.9],chest:[0.7,0.9],throne:[2.4,2.6],tree_oak:[2.6,3.4],tree_tall:[3.0,3.8],tree_pine:[2.8,3.8],tree_birch:[2.8,3.4],tree_fruit:[2.3,2.8],tree_blossom:[2.4,3.0],tree_palm:[3.0,3.8],tree_snow:[2.8,3.6],cactus:[1.6,2.2],
  bush:[0.8,1.1],bush_berry:[0.8,1.0],stump:[0.5,0.7],rock:[0.6,1.0],mushrooms:[0.4,0.55],flowers_mix:[0.35,0.5],flowers_tulip:[0.4,0.55],flowers_daisy:[0.3,0.45]};
/* the 2D map's own trees and stones become these */
export const SWAP_IN={pottree:'potplant',potbush:'potplant',barrel:'barrel',crate:'crates',stall:'table_feast',torchstand:'candelabra'};
export const SWAP={tree:'tree_oak',pine:'tree_pine',fruit:'tree_fruit',palm:'tree_palm',snowpine:'tree_snow',acacia:'tree_tall',cactus:'cactus',bush:'bush',drybush:'bush',rock:'rock',stump:'stump'};
export const has=k=>!!raw(k);

function rng(seed){let s=seed>>>0||1;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296;}
const noise=(x,y)=>(Math.sin(x*0.31+1.7)*Math.cos(y*0.27-0.4)+Math.sin((x+y)*0.17)*0.6+Math.cos(x*0.53-y*0.41)*0.35)/1.95;

export class Scenery{
  constructor(){this.items=new Map();}
  add(kind,x,z,h,ry,dull){if(!raw(kind))return false;if(!this.items.has(kind))this.items.set(kind,[]);this.items.get(kind).push([x,z,h,ry,dull]);return true;}
  build(parent){const d=new THREE.Object3D(),grey=new THREE.Color(0.62,0.62,0.68),white=new THREE.Color(1,1,1);
    for(const [kind,list] of this.items){const src=raw(kind);let m0=null;if(src.proc)m0={geometry:src.proc};else src.traverse(o=>{if(o.isMesh&&!m0)m0=o;});if(!m0)continue;
      const geo=m0.geometry;geo.computeBoundingBox();const H=geo.boundingBox.max.y-Math.min(0,geo.boundingBox.min.y)||1;
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.7,metalness:0});
      const im=new THREE.InstancedMesh(geo,mat,list.length);im.castShadow=kind.startsWith('tree')||kind==='cactus';im.receiveShadow=true;
      list.forEach(([x,z,h,ry,dull],i)=>{d.position.set(x,0,z);d.rotation.set(0,ry,0);d.scale.setScalar(h/H);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,dull?grey:white);});
      im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;parent.add(im);}}}

/* fill every land of the level with woods and flowers; avoid = list of [x,z,r] circles (world units) kept clear */
export function grow(W,st,sc,{U,avoid}){
  if(st.indoor)return furnish(W,st,sc,{U,avoid});let n=0;const ZS=560/U;
  if(st.key==='walls')n+=townDeco(W,sc,{U,avoid});
  for(const z of W.zones){const x0=z.zx/U,z0=z.zy/U,r=rng(z.zx*7+z.zy*13+W.w*101);
    const set0=st.key==='isles'?KINDS.beach:st.key==='fort'?KINDS.fort:KINDS[BIO[z.biome]]||KINDS.default,dull=!z.freed;
    const set={trees:set0.trees.filter(has),low:set0.low.filter(has),flowers:set0.flowers.filter(has)};if(!set.trees.length&&set0.trees.length)set.trees=['tree_oak','tree_pine'].filter(has);
    const ry=(z.zy+330)/U,rx=(z.zx+280)/U;
    const clear=(x,y,m)=>{if(Math.abs(y-ry)<1.0+m||Math.abs(x-rx)<1.05+m)return false;           // roads
      if(x-x0<0.9||x0+ZS-x<0.9||y-z0<0.9||z0+ZS-y<0.9)return false;                              // walls and edges
      for(const [ax,az,ar] of avoid)if(Math.hypot(x-ax,y-az)<ar+m)return false;return true;};
    const step=1.15;
    for(let gx=x0+0.6;gx<x0+ZS-0.6;gx+=step)for(let gy=z0+0.6;gy<z0+ZS-0.6;gy+=step){
      const x=gx+(r()-0.5)*step*0.9,y=gy+(r()-0.5)*step*0.9,nz=noise(x,y),dr=Math.min(Math.abs(y-ry),Math.abs(x-rx));
      const edge=Math.min(x-x0,x0+ZS-x,y-z0,z0+ZS-y);
      if(set.trees.length&&(nz>-0.08||edge<3.2)&&dr>2.2&&clear(x,y,0.9)&&r()<0.62+Math.max(0,nz)*0.35+(edge<3.2?0.2:0)){const k=set.trees[Math.floor(r()*set.trees.length)],s=SIZE[k];if(sc.add(k,x,y,s[0]+(s[1]-s[0])*r(),r()*6.28,dull))n++;continue;}
      if(set.low.length&&nz>-0.15&&clear(x,y,0.5)&&r()<0.18){const k=set.low[Math.floor(r()*set.low.length)],s=SIZE[k];if(sc.add(k,x,y,s[0]+(s[1]-s[0])*r(),r()*6.28,dull))n++;continue;}
      if(set.flowers.length&&dr<4.2&&clear(x,y,0.25)&&(nz<0.0||dr<2.0)&&r()<0.45){const k=set.flowers[Math.floor(r()*set.flowers.length)],s=SIZE[k];
        for(let q=0;q<3;q++){const fx=x+(r()-0.5)*0.9,fy=y+(r()-0.5)*0.9;if(clear(fx,fy,0.15)&&sc.add(k,fx,fy,s[0]+(s[1]-s[0])*r(),r()*6.28,dull))n++;}}}}
  return n;}

/* outside the castle walls: lamps along the roads, a banner by every gate, and a well, a cart or hay in each land */
function townDeco(W,sc,{U,avoid}){let n=0;const ZS=560/U;
  for(const z of W.zones){const x0=z.zx/U,z0=z.zy/U,r=rng(z.zx*3+z.zy*5+7),ry=(z.zy+330)/U,rx=(z.zx+280)/U,dull=!z.freed;
    for(let t=x0+2.5;t<x0+ZS-1.5;t+=6.5){const ok=!avoid.some(([ax,az,ar])=>Math.hypot(t-ax,ry-1.6-az)<ar+0.4);if(ok&&sc.add('lamp_post',t,ry-1.6,2.3,0,dull)){avoid.push([t,ry-1.6,0.6]);n++;}}
    for(let t=z0+2.5;t<z0+ZS-1.5;t+=6.5){const ok=!avoid.some(([ax,az,ar])=>Math.hypot(rx+1.7-ax,t-az)<ar+0.4);if(ok&&sc.add('lamp_post',rx+1.7,t,2.3,Math.PI/2,dull)){avoid.push([rx+1.7,t,0.6]);n++;}}
    const spots=[[x0+ZS*0.22,z0+ZS*0.78],[x0+ZS*0.78,z0+ZS*0.82],[x0+ZS*0.25,z0+ZS*0.25]];
    ['well','cart','hay'].forEach((k,i)=>{const [x,y]=spots[(i+Math.floor(r()*3))%3];if(avoid.some(([ax,az,ar])=>Math.hypot(x-ax,y-az)<ar+1.2))return;const s=SIZE[k];if(sc.add(k,x,y,s[0]+(s[1]-s[0])*r(),r()*6.28,dull)){avoid.push([x,y,1.4]);n++;}});}
  (W.links||[]).forEach(l=>{const gx=(l.vert?l.B:l.g)/U,gz=(l.vert?l.g:l.B)/U;[[-1,1],[1,-1]].forEach(([a,b])=>{const x=gx+(l.vert?0.9*a:2.2*a),z=gz+(l.vert?2.2*b:0.9*b);if(sc.add('banner_pole',x,z,3.2,0,false))n++;});});
  return n;}
/* inside the castle: shelves, armour and plants along the walls, candles by the carpets, barrels and crates in corners */
function furnish(W,st,sc,{U,avoid}){let n=0;const ZS=560/U;
  for(const z of W.zones){const x0=z.zx/U,z0=z.zy/U,r=rng(z.zx*11+z.zy*17+W.w),ry=(z.zy+330)/U,rx=(z.zx+280)/U,dull=!z.freed,cx=x0+ZS/2,cz=z0+ZS/2;
    const free=(x,y,m)=>Math.abs(y-ry)>1.2+m&&Math.abs(x-rx)>1.25+m&&!avoid.some(([ax,az,ar])=>Math.hypot(x-ax,y-az)<ar+m);
    const put=(k,x,y,face,m)=>{if(!free(x,y,m))return;const s=SIZE[k],ry2=face?Math.atan2(cx-x,cz-y):r()*6.28;if(sc.add(k,x,y,s[0]+(s[1]-s[0])*r(),ry2,dull)){avoid.push([x,y,m+0.3]);n++;}};
    /* along the four walls */
    const wallK=['bookshelf','armor_stand','potplant','bookshelf','potplant','armor_stand'];
    for(let t=1.6;t<ZS-1.4;t+=2.4){const k=wallK[Math.floor(r()*wallK.length)];
      if(r()<0.6)put(k,x0+t,z0+1.1,true,0.8);if(r()<0.6)put(wallK[Math.floor(r()*6)],x0+t,z0+ZS-1.1,true,0.8);
      if(r()<0.5)put(wallK[Math.floor(r()*6)],x0+1.1,z0+t,true,0.8);if(r()<0.5)put(wallK[Math.floor(r()*6)],x0+ZS-1.1,z0+t,true,0.8);}
    /* candles beside the carpets */
    for(let t=x0+4;t<x0+ZS-3;t+=9)put('candelabra',t,ry-2.1,false,0.6);
    for(let t=z0+4;t<z0+ZS-3;t+=9)put('candelabra',rx+2.2,t,false,0.6);
    /* corners: barrels, crates, a chest, a feast table */
    [[x0+2.2,z0+2.2],[x0+ZS-2.2,z0+2.2],[x0+2.2,z0+ZS-2.2],[x0+ZS-2.2,z0+ZS-2.2]].forEach(([x,y],i)=>put(['barrel','crates','chest','barrel'][(i+Math.floor(r()*4))%4],x,y,true,0.7));
    if(r()<0.7)put('table_feast',x0+ZS*0.72,z0+ZS*0.2,false,1.4);}
  return n;}
