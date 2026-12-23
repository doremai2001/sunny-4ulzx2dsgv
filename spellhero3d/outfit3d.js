/* 咒語勇者3D — what the hero wears, on the ComfyUI hero (one piece, coloured per vertex).
   Clothes are part of his body, so body armour and boots are done two ways at once:
   1. the cloth of that part of the body takes the item's colour (and a metal shine for armour), keeping its folds and shading;
   2. pieces are added on his bones: shoulder plates, belts, skirts of long coats, wings on boots, knee guards.
   Capes, wings, the quiver and the backpack hang on his back; a charm hangs on his chest under the scarf. */
import * as THREE from './three.module.min.js';
const C=c=>new THREE.Color(c),TAU=Math.PI*2;
export const BODY={
  b1:{tunic:'#ffffff',sleeve:'#ffffff',shirt:'#2f7fe0',stripe:'#2f7fe0'},
  b2:{tunic:'#b8c4d0',sleeve:'#8fa0b0',metal:.75,pad:'#dfe7ee',belt:'#6f7d8c'},
  b3:{tunic:'#6a4fd0',sleeve:'#6a4fd0',shirt:'#4f38a8',skirt:'#6a4fd0',trim:'#ffd447',belt:'#ffd447'},
  b4:{tunic:'#ffd447',sleeve:'#e0a800',metal:.8,pad:'#ffe9a0',belt:'#b07a10',gem:'#e2453f'},
  b5:{tunic:'#9aa7b4',sleeve:'#9aa7b4',shirt:'#6f7d8c',metal:.6,mail:1,belt:'#7a4a25'},
  b6:{tunic:'#8fa6bf',sleeve:'#6f86a0',metal:.8,pad:'#b9c9da',belt:'#ffd447',gem:'#2f7fe0',padTrim:'#ffd447'},
  b7:{tunic:'#8e2b2b',sleeve:'#5e1a1a',shirt:'#3a1414',metal:.65,pad:'#8e2b2b',spikes:'#ffd447',belt:'#ffd447',gem:'#ffb02e'},
  b8:{tunic:'#8a5a2b',sleeve:'#f3e6c8',shirt:'#f3e6c8',belt:'#5d3a1e',gem:'#d9b36a'},
  b9:{tunic:'#2f3545',sleeve:'#2f3545',shirt:'#1f2430',pants:'#1f2430',hood:'#2f3545',belt:'#c9383d'},
  b10:{tunic:'#3f7f6a',sleeve:'#3f7f6a',shirt:'#f3e6c8',skirt:'#3f7f6a',trim:'#f3e6c8',belt:'#8a5a2b',gem:'#ffd447'},
  b11:{tunic:'#eef0f4',sleeve:'#c4c9d4',metal:.7,pad:'#ffd447',belt:'#ffd447',gem:'#ffd447',skirt:'#eef0f4',short:1,trim:'#ffd447'}};
export const BOOT={
  f1:{boot:'#b5703a',cuff:'#f3e6c8'},f2:{boot:'#b8c4d0',cuff:'#dfe7ee',metal:.75},f3:{boot:'#ffd447',cuff:'#ffffff',metal:.5,wings:'#ffffff'},
  f4:{boot:'#8fa6bf',cuff:'#6f86a0',metal:.8,knee:'#b9c9da'},f5:{boot:'#8e2b2b',cuff:'#ffd447',metal:.5,toe:'#ffd447'},
  f6:{boot:'#e2453f',cuff:'#ffffff',sole:'#ffffff'},f7:{boot:'#2f3545',cuff:'#1f2430'}};
const M=(hex,metal,o)=>new THREE.MeshStandardMaterial(Object.assign({color:hex,roughness:metal?0.3:0.6,metalness:metal?0.7:0.02},o));
const mesh=(g,m,p,r,s)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;if(p)o.position.set(...p);if(r)o.rotation.set(...r);if(s)o.scale.set(...s);return o;};
const hsv=(r,g,b)=>{r=Math.pow(Math.max(0,r),.4545);g=Math.pow(Math.max(0,g),.4545);b=Math.pow(Math.max(0,b),.4545);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d>1e-5){h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return [h,mx?d/mx:0,mx];};
/* parts of the body, by where a vertex is and what colour the picture gave it */
const BOOTS=1,CUFF=2,PANTS=3,SHIRT=4,TUNIC=5,SLEEVE=6,HOOD=7,SOLE=8;
function parts(geo){const p=geo.attributes.position,c=geo.attributes.color,n=p.count,R=new Uint8Array(n);
  for(let i=0;i<n;i++){const x=p.getX(i)+0.02,y=p.getY(i),z=p.getZ(i),ax=Math.abs(x),[h,s,v]=hsv(c.getX(i),c.getY(i),c.getZ(i)),blue=h>185&&h<265&&s>0.3,red=(h<14||h>335)&&s>0.45;
    if(y<0.045)R[i]=SOLE;else if(y<0.3)R[i]=BOOTS;else if(y<0.41&&!blue)R[i]=CUFF;
    else if(blue)R[i]=y<0.72?PANTS:SHIRT;
    else if(y>0.58&&y<0.79&&ax>0.36&&z>-0.12)R[i]=0;                                        // hands
    else if(x>0&&y<0.74&&z<-0.08&&ax>0.12)R[i]=0;                                           // the bag behind his hip
    else if(y>0.6&&y<1.13&&!red&&!(z<-0.2&&y>0.93)){R[i]=ax>0.26&&y>0.7?SLEEVE:(y<1.05||z>0.02)?TUNIC:0;}
    if(!R[i]&&y>0.93&&!red&&!(z>0.25&&y>1.2&&y<1.57&&ax<0.21)&&(y>=1.13||z<-0.2||(h>18&&h<56&&s>0.38&&v>0.3)))R[i]=HOOD;}
  return R;}
const lum=(c,i)=>0.2126*c.getX(i)+0.7152*c.getY(i)+0.0722*c.getZ(i);
/* give a part a new colour, keeping its light and dark */
function tint(geo,R,code,hex,metalA,m,pick){const c=geo.attributes.color,p=geo.attributes.position,n=c.count,t=C(hex);let s=0,k=0;for(let i=0;i<n;i++)if(R[i]===code){s+=lum(c,i);k++;}if(!k)return;const mean=s/k;
  for(let i=0;i<n;i++)if(R[i]===code&&(!pick||pick(p.getX(i),p.getY(i),p.getZ(i)))){const L=Math.min(1.35,Math.max(0.5,0.45+0.55*lum(c,i)/mean));c.setXYZ(i,t.r*L,t.g*L,t.b*L);if(metalA)metalA[i]=m||0;}c.needsUpdate=true;}
function heroMat(metalA){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.55,metalness:0});
  if(metalA){m.onBeforeCompile=sh=>{sh.vertexShader='attribute float aMetal;varying float vMetal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMetal=aMetal;');
    sh.fragmentShader='varying float vMetal;\n'+sh.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,0.82,vMetal);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.3,vMetal);');};m.customProgramCacheKey=()=>'herometal';}
  return m;}
/* how far the body reaches at a height: [front z, back z, half width of the trunk] */
function girth(geo,y0,dy){const p=geo.attributes.position;let f=-9,b=9,w=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if(Math.abs(y-y0)>(dy||0.03))continue;const x=p.getX(i)+0.02,z=p.getZ(i);if(Math.abs(x)<0.12){f=Math.max(f,z);b=Math.min(b,z);}if(Math.abs(x)<0.25&&Math.abs(z)<0.12)w=Math.max(w,Math.abs(x));}return [f,b,w];}
function heart(s){const h=new THREE.Shape();h.moveTo(0,-s);h.bezierCurveTo(s*1.5,-s*0.1,s*0.9,s*1.1,0,s*0.45);h.bezierCurveTo(-s*0.9,s*1.1,-s*1.5,-s*0.1,0,-s);return new THREE.ExtrudeGeometry(h,{depth:s*0.5,bevelEnabled:true,bevelSize:s*0.12,bevelThickness:s*0.12,bevelSegments:2});}
function wingGeo(kind,s){const h=new THREE.Shape();h.moveTo(0,0);
  if(kind==='feather'){h.quadraticCurveTo(s*0.4,0.62,s*0.86,0.52);h.quadraticCurveTo(s*0.7,0.4,s*0.8,0.28);h.quadraticCurveTo(s*0.6,0.2,s*0.68,0.06);h.quadraticCurveTo(s*0.48,0,s*0.52,-0.14);h.quadraticCurveTo(s*0.3,-0.14,0,-0.18);}
  else{h.lineTo(s*0.3,0.5);h.lineTo(s*0.88,0.62);h.quadraticCurveTo(s*0.66,0.4,s*0.74,0.16);h.quadraticCurveTo(s*0.56,0.2,s*0.5,-0.04);h.quadraticCurveTo(s*0.34,0.02,s*0.26,-0.22);h.quadraticCurveTo(s*0.14,-0.1,0,-0.16);}
  return new THREE.ExtrudeGeometry(h,{depth:0.02,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:1});}

/* put: (bone name, object, x, y, z) hangs an object on a bone at a place given in the standing body's own space */
export function dressHero(geo,gear,put,mounted){const B=BODY[gear.b],F=BOOT[gear.f],R=parts(geo),n=geo.attributes.position.count,anim=[];
  const metalA=(B&&B.metal)||(F&&F.metal)?new Float32Array(n):null;
  if(B){tint(geo,R,TUNIC,B.tunic,metalA,B.metal);tint(geo,R,SLEEVE,B.sleeve||B.tunic,metalA,B.metal?B.metal*0.9:0);
    if(B.shirt)tint(geo,R,SHIRT,B.shirt);if(B.pants)tint(geo,R,PANTS,B.pants);if(B.hood)tint(geo,R,HOOD,B.hood);
    if(B.stripe){[TUNIC,SLEEVE].forEach(k=>tint(geo,R,k,B.stripe,null,0,(x,y)=>y>0.9&&y<0.985));}
    if(B.mail){const c=geo.attributes.color,p=geo.attributes.position;for(let i=0;i<n;i++)if(R[i]===TUNIC||R[i]===SLEEVE){const k=(Math.floor(p.getX(i)*34)+Math.floor(p.getY(i)*34)+Math.floor(p.getZ(i)*34))%2?0.72:1.08;c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}}
    /* shoulder plates */
    if(B.pad)[['shR',-1],['shL',1]].forEach(([bn,s])=>{const g=new THREE.Group(),pm=M(B.pad,1);g.add(mesh(new THREE.SphereGeometry(0.155,20,12,0,TAU,0,Math.PI*0.52),pm,null,null,[1.12,0.82,1.2]));
        if(B.padTrim)g.add(mesh(new THREE.TorusGeometry(0.168,0.016,8,24),M(B.padTrim,1),[0,0.0,0],[Math.PI/2,0,0],[1.08,1.16,1]));
        if(B.spikes)[[0,0.15,0,0],[s*0.09,0.11,0,-s*0.7],[0,0.1,0.1,0],[0,0.1,-0.1,0]].forEach(([x,y,z,rz],i)=>g.add(mesh(new THREE.ConeGeometry(0.035,i?0.11:0.16,8),M(B.spikes,1),[x,y+(i?0.02:0.04),z],[z*4,0,rz])));
        g.rotation.z=-s*0.32;put(bn,g,s*0.335-0.02,1.0,-0.02);});
    /* belt with a buckle */
    if(B.belt){const [f,b,w]=girth(geo,0.86),rx=Math.max(0.18,w)+0.012,rz=(f-b)/2+0.012,g=new THREE.Group();g.add(mesh(new THREE.TorusGeometry(1,0.026/rx,8,32),M(B.belt,B.metal?1:0),null,[Math.PI/2,0,0],[rx,rz,rx]));
      if(B.gem)g.add(mesh(new THREE.OctahedronGeometry(0.042,0),M(B.gem,1,{emissive:B.gem,emissiveIntensity:.25}),[0,0,rz+0.01],null,[1,1.1,0.6]));put('spine',g,-0.02,0.86,(f+b)/2);}
    /* long coats and robes: a skirt from the waist */
    if(B.skirt&&!mounted){const top=0.7,bot=B.short?0.54:0.3,h=top-bot,g=new THREE.Group(),geoS=new THREE.CylinderGeometry(0.27,B.short?0.31:0.37,h,28,3,true),sm=M(B.skirt,B.metal?1:0,{side:THREE.DoubleSide});
      const pp=geoS.attributes.position;for(let i=0;i<pp.count;i++){const a=Math.atan2(pp.getZ(i),pp.getX(i)),k=(0.5-pp.getY(i)/h);pp.setX(i,pp.getX(i)*(1+0.035*k*Math.cos(a*7)));pp.setZ(i,pp.getZ(i)*(1+0.035*k*Math.cos(a*7)));}geoS.computeVertexNormals();
      const s=mesh(geoS,sm,[0,-h/2,0],null,[1,1,0.84]);g.add(s);if(B.trim)g.add(mesh(new THREE.TorusGeometry(B.short?0.312:0.372,0.022,8,36),M(B.trim,B.metal?1:0),[0,-h+0.012,0],[Math.PI/2,0,0],[1,0.84,1]));
      put('hips',g,-0.02,top,-0.03);anim.push((t,w)=>{g.rotation.x=w?Math.sin(t*8.5)*0.05:0;});}}
  if(F){tint(geo,R,BOOTS,F.boot,metalA,F.metal);tint(geo,R,SOLE,F.sole||F.boot,metalA,F.sole?0:F.metal);if(F.cuff)tint(geo,R,CUFF,F.cuff,metalA,F.metal&&!F.wings?F.metal*0.8:0);
    [['anR',-0.21],['anL',0.19]].forEach(([bn,x],k)=>{const s=k?1:-1;
      if(F.wings){const g=new THREE.Group();g.add(mesh(wingGeo('feather',s),M(F.wings,0,{side:THREE.DoubleSide}),null,null,[0.34,0.34,1]));g.children[0].scale.set(0.23,0.23,1);g.children[0].material.emissive=C('#ffffff');g.children[0].material.emissiveIntensity=.25;g.rotation.z=s*0.2;put(bn,g,x+s*0.105,0.19,-0.04);anim.push(t=>{g.rotation.y=s*(0.55+Math.sin(t*7)*0.3);});}
      if(F.toe){const p=geo.attributes.position;let tz=-9,tx=x;for(let i=0;i<p.count;i++)if(p.getY(i)<0.14&&p.getY(i)>0.05&&(p.getX(i)>0)===(x>0)&&p.getZ(i)>tz){tz=p.getZ(i);tx=p.getX(i);}put(bn,mesh(new THREE.ConeGeometry(0.045,0.14,8),M(F.toe,1),null,[1.2,0,-(tx-x)*1.5]),tx,0.1,tz+0.02);}});
    if(F.knee)[['knR',-0.21],['knL',0.19]].forEach(([bn,x])=>{const p=geo.attributes.position;let fz=-9;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-0.37)<0.03&&Math.abs(p.getX(i)-x)<0.07)fz=Math.max(fz,p.getZ(i));put(bn,mesh(new THREE.SphereGeometry(0.075,14,10),M(F.knee,1),null,null,[1.15,1.2,0.5]),x,0.345,fz-0.035);});}
  if(metalA)geo.setAttribute('aMetal',new THREE.BufferAttribute(metalA,1));
  /* on his back */
  const k=gear.k,[cf,cb]=girth(geo,0.98,0.04),bb=girth(geo,0.86,0.03)[1];
  if(k==='k1'||k==='k3'){const royal=k==='k3',len=royal?0.9:0.8,g=new THREE.Group(),pg=new THREE.PlaneGeometry(1,len,8,8),pp=pg.attributes.position;
    for(let i=0;i<pp.count;i++){const u=pp.getX(i),v=0.5-pp.getY(i)/len,wd=0.2+v*(royal?0.2:0.15);pp.setXYZ(i,u*wd*2,-v*len,-Math.cos(u*Math.PI)*0.09*(0.4+v)+Math.sin(u*9)*0.012*v);}pg.computeVertexNormals();
    g.add(mesh(pg,M(royal?'#6a3fb0':'#c9383d',0,{side:THREE.DoubleSide})));g.add(mesh(new THREE.CylinderGeometry(0.04,0.04,0.4,10),M(royal?'#ffffff':'#9c2a2f'),[0,0,-0.05],[0,0,Math.PI/2],[1,1,0.7]));
    if(royal){const tg=new THREE.PlaneGeometry(1,0.07,8,1),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const u=tp.getX(i),v=1-(0.035-tp.getY(i))/len*0.0;tp.setXYZ(i,u*0.8,-len+0.035+tp.getY(i),-Math.cos(u*Math.PI)*0.09*1.4+Math.sin(u*9)*0.012-0.004);}g.add(mesh(tg,M('#ffd447',1,{side:THREE.DoubleSide})));}
    put('chest',g,-0.02,1.03,bb-0.05);anim.push((t,w)=>{g.rotation.x=0.27+(w?0.32+Math.sin(t*8.5)*0.07:Math.sin(t*1.4)*0.035);});}
  if(k==='k2'||k==='k4'){const fe=k==='k2';[-1,1].forEach(s=>{const g=new THREE.Group(),w=mesh(wingGeo(fe?'feather':'bat',s),M(fe?'#ffffff':'#8e2b2b',0,{side:THREE.DoubleSide}),null,null,[1.05,1.05,1]);g.add(w);
      if(!fe)[[0.3,0.5],[0.88,0.62]].forEach(([x,y])=>{const L=Math.hypot(x,y)*1.05,b=mesh(new THREE.CylinderGeometry(0.018,0.026,L,6),M('#5e1a1a'),[s*x*0.525,y*0.525,0.012],[0,0,-s*Math.atan2(x,y)]);g.add(b);});
      else{const fm=M('#dfe6f0');[[0.16,0.02,0.5],[0.3,0.1,0.35],[0.44,0.2,0.2],[0.58,0.32,0.05],[0.7,0.45,-0.1],[0.3,0.3,0.6],[0.48,0.42,0.45]].forEach(([x,y,a])=>{g.add(mesh(new THREE.SphereGeometry(0.1,10,8),fm,[s*x,y,0.02],[0,0,s*(a-1.2)],[0.42,1.25,0.22]));g.add(mesh(new THREE.SphereGeometry(0.1,10,8),fm,[s*x,y,-0.012],[0,0,s*(a-1.2)],[0.42,1.25,0.22]));});}
      g.rotation.y=s*0.55;put('chest',g,s*0.1-0.02,0.93,cb-0.03);anim.push((t,w)=>{g.rotation.y=s*(0.55+Math.sin(t*(w?9:2.2))*(w?0.28:0.1));});});}
  if(k==='k5'){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(0.075,0.062,0.5,12),M('#8a5a2b')));g.add(mesh(new THREE.TorusGeometry(0.077,0.014,6,16),M('#ffd447',1),[0,0.2,0],[Math.PI/2,0,0]));
    [[-0.03,0],[0.03,0.01],[0,-0.03]].forEach(([x,z],i)=>{g.add(mesh(new THREE.CylinderGeometry(0.008,0.008,0.26,5),M('#d9b36a'),[x,0.34,z]));g.add(mesh(new THREE.ConeGeometry(0.03,0.07,4),M(['#e2453f','#ffffff','#2f7fe0'][i]),[x,0.45,z]));});
    g.rotation.set(0.12,0,0.55);put('chest',g,-0.14,0.98,cb-0.14);}
  if(k==='k6'){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(0.36,0.38,0.2),M('#a0622d')));g.add(mesh(new THREE.BoxGeometry(0.38,0.13,0.22),M('#5f8f4a'),[0,0.16,0]));g.add(mesh(new THREE.BoxGeometry(0.2,0.14,0.05),M('#c8955a'),[0,-0.06,-0.11]));
    g.add(mesh(new THREE.CylinderGeometry(0.06,0.06,0.36,10),M('#d9c7a0'),[0,0.27,0],[0,0,Math.PI/2]));put('chest',g,-0.02,0.72,bb-0.12);}
  /* a charm on his chest */
  const nId=gear.n;if(nId){const g=new THREE.Group(),s=0.05,gold=M('#ffd447',1);g.add(mesh(new THREE.TorusGeometry(0.018,0.006,6,12),gold,[0,s*1.5,0]));
    if(nId==='n1'){[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>g.add(mesh(new THREE.SphereGeometry(s*0.62,10,8),M('#4caf50'),[a*s*0.5,b*s*0.5,0],null,[1,1,0.45])));}
    else if(nId==='n2')g.add(mesh(new THREE.OctahedronGeometry(s*1.15,0),M('#ff3b5c',1,{emissive:'#ff3b5c',emissiveIntensity:.3}),null,null,[0.85,1.1,0.5]));
    else if(nId==='n3'){g.add(mesh(new THREE.BoxGeometry(s*1.7,s*2.1,s*0.5),M('#2f7fe0')));g.add(mesh(new THREE.BoxGeometry(s*1.5,s*1.9,s*0.42),M('#ffffff'),[s*0.12,0,0]));g.add(mesh(new THREE.BoxGeometry(s*0.9,s*0.22,s*0.1),gold,[-s*0.05,s*0.4,s*0.24]));}
    else if(nId==='n4')g.add(mesh(heart(s*1.15),M('#ff7ab0',0,{emissive:'#ff7ab0',emissiveIntensity:.2}),[0,0,-s*0.25]));
    else if(nId==='n5'){g.add(mesh(new THREE.SphereGeometry(s*1.05,14,10),gold,null,null,[1.25,0.85,0.4]));g.add(mesh(new THREE.SphereGeometry(s*0.62,12,8),M('#ffffff'),[0,0,s*0.2],null,[1,1,0.5]));g.add(mesh(new THREE.SphereGeometry(s*0.36,10,8),M('#1d1638'),[0,0,s*0.36],null,[1,1,0.5]));}
    else g.add(mesh(new THREE.ConeGeometry(s*0.5,s*2.5,8),M('#f3e6c8'),[0,-s*0.1,0],[Math.PI,0,0.2]));
    const [f]=girth(geo,1.03,0.025);g.scale.setScalar(1.25);put('chest',g,-0.02,1.03,f+0.045);}
  return {material:heroMat(metalA),update(t,walking){for(const f of anim)f(t,walking);}};}
