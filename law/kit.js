// 材質和造型工具。長度單位：角色身高約 5
const { THREE, Reflector, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, OutputPass, RoundedBoxGeometry, mergeGeometries, N8AOPass } = L3
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Col = c => new THREE.Color(c), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep
const uT = { value: 0 }, uNight = { value: 0 }, uRim = { value: Col('#dcefff') }, uWind = { value: 1 }
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647
const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.65+n3(p*2.3+3.)*.35;}
float ln(float d,float w){float a=fwidth(d)*.8+.001;return 1.-smoothstep(w-a,w+a,abs(d));}`
// 衣服花紋：p 是角色座標（高 500）
const PAT = {
  dots: `{float a=atan(p.x,p.z)*78.;vec2 g=vec2(a/44.,(p.y-96.)/36.);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=fract(g)-.5;float h=h3(vec3(i,3.));vec3 c=h<.34?vec3(.05,.45,.39):h<.67?vec3(.78,.11,.11):vec3(.1,.27,.67);if(p.y>104.&&p.y<205.)diffuseColor.rgb=mix(diffuseColor.rgb,c,1.-smoothstep(.17,.2,length(f*vec2(44.,36.)/38.)));}`,
  plaid: `{float a=atan(p.x,p.z)*96.,q=mod(a+22.,44.)-22.,r=mod(p.y+8.,44.)-22.;diffuseColor.rgb*=1.-.42*ln(q,5.)-.42*ln(r,5.)*(1.-.4*ln(q,5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.69,.4),max(ln(q-13.,1.3),ln(r-13.,1.3))*.8);}`,
  plaid2: `{float q=mod(vU.y*160.+22.,44.)-22.,r=mod(vU.x*150.+8.,44.)-22.;diffuseColor.rgb*=1.-.42*ln(q,5.)-.42*ln(r,5.)*(1.-.4*ln(q,5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.69,.4),max(ln(q-13.,1.3),ln(r-13.,1.3))*.8);}`,
  stripe: `{float y=p.y+5.*sin(atan(p.x,p.z)*2.);float s=max(max(ln(y-200.,7.5),ln(y-164.,7.5)),ln(y-128.,7.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.87,.72),s);}`,
  deer: `{diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),max(ln(p.y-163.,14.),1.-smoothstep(99.,101.,p.y)));}`,
  spots: `{vec3 q=p-vec3(0.,332.,0.);float d=min(min(length(q-vec3(-20.,78.,44.)),length(q-vec3(1.,68.,60.))),length(q-vec3(22.,79.,42.)));d=min(d,min(length(q-vec3(-34.,62.,-54.)),min(length(q-vec3(6.,72.,-48.)),length(q-vec3(40.,50.,-62.)))));d=min(d,min(length(q-vec3(-8.,44.,-78.)),length(q-vec3(30.,16.,-88.))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.79,.6),1.-smoothstep(6.5,7.6,d));}`,
  belly: `{float y=p.y-p.x*p.x*.0016;float s=max(max(ln(y-174.,2.),ln(y-138.,2.)),ln(y-102.,2.));diffuseColor.rgb*=1.-.3*s;}`,
  shell: `{if(p.z<8.){vec2 q=vec2(p.x,p.y-150.)/31.;vec2 r=vec2(1.,1.732),h=r*.5;vec2 a=mod(q+h,r)-h,b=mod(q+r,r)-h;b=mod(q,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float d=max(dot(g,normalize(r)),g.x);diffuseColor.rgb=mix(vec3(.5,.24,.08),diffuseColor.rgb*1.15,smoothstep(.39,.43,d));}}`,
  feather: `{vec2 g=vec2(p.x/32.,(p.y-60.)/32.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-vec2(.5,.62);float d=abs(length(f*vec2(1.,1.25))-.27);if(f.y<0.02&&p.y<196.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.33,.23),(1.-smoothstep(.045,.075,d))*.8);}`,
  hem: `{diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.8,.83),ln(p.y-82.-4.*cos(atan(p.x,p.z)),3.4));}`,
  dotw: `{vec2 g=vec2(p.x,p.y-210.)/13.;g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.98,.93),1.-smoothstep(.25,.32,length(f)));}`,
  star: `{}`, wood: `{float g=fb(vec3(p.x*.02,p.y*.02,p.z*.02)*vec3(1.,6.,1.));diffuseColor.rgb*=.9+.2*g;}`,
}
const KIND = { clay: [.62, .05, 5, .014], gloss: [.26, 0, 1, 0], eye: [.12, 0, 1, 0], spark: [.3, 0, 1, 0], wool: [.96, .05, 11, .055], knit: [.95, .03, 9, .03], straw: [.85, .1, 13, .045], leaf: [.82, .22, 6, .08], ground: [.96, .24, 6, .05], hill: [.96, .2, 2, .03], wood: [.72, .2, 5, .03], wall: [.9, .06, 5, .03], roof: [.8, .14, 4, .05], glow: [.5, 0, 1, 0], glass: [.08, 0, 1, 0], metal: [.35, 0, 1, 0], paper: [.9, .03, 6, .008] }
const mats = new Map(), glowM = []
function mat(c, k = 'clay', { mask, pat, wind = 0, side, uv } = {}) {
  if (!KIND[k]) k = 'clay'; const id = [c, k, mask, pat, wind, side].join(); if (mats.has(id)) return mats.get(id)
  const [ro, mo, f, bp] = KIND[k], m = new THREE.MeshStandardMaterial({ color: Col(c), roughness: ro, side: side ? THREE.DoubleSide : THREE.FrontSide })
  if (k === 'spark') { m.emissive = Col('#fff'); m.emissiveIntensity = .75 } if (k === 'glow') { m.emissive = Col(c); m.emissiveIntensity = .05; glowM.push(m) } if (k === 'glass') { m.envMapIntensity = 1.6 }
  const fuzzy = k === 'clay' || k === 'wool' || k === 'knit' ? .22 : k === 'gloss' || k === 'eye' ? .1 : .1
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT, uRim, uWind, uC2: { value: Col(mask || '#fff') } })
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec2 vU;uniform float uT,uWind;${mask ? 'attribute float mk;varying float vM;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvW=position;vU=uv;${mask ? 'vM=mk;' : ''}${wind ? `{vec4 w0=vec4(position,1.);\n#ifdef USE_INSTANCING\nw0=instanceMatrix*w0;\n#endif\nw0=modelMatrix*w0;float a=max(0.,position.y-${wind > .2 ? '0.' : '.8'}),g=(sin(uT*1.3+w0.x*.35+w0.z*.25)*.6+sin(uT*2.9+w0.x*.9)*.25)*uWind;transformed.x+=g*a*a*${wind.toFixed(4)};transformed.z+=cos(uT*1.7+w0.x*.5)*a*a*${(wind * .5).toFixed(4)}*uWind;}` : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec2 vU;uniform vec3 uRim,uC2;uniform float uT;${mask ? 'varying float vM;' : ''}${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 p=vW*100.;${mask ? '{float a=fwidth(vM)*.7+.02;diffuseColor.rgb=mix(diffuseColor.rgb,uC2,smoothstep(-a,a,vM));}' : ''}${pat ? PAT[pat] : ''}${mo ? `diffuseColor.rgb*=1.+${mo.toFixed(3)}*(fb(vW*${(f * .22).toFixed(2)})-.5)*2.;` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${bp ? `{vec3 q=vW*${f.toFixed(1)};float e=.12,b0=fb(q);vec3 g=vec3(fb(q+vec3(e,0,0)),fb(q+vec3(0,e,0)),fb(q+vec3(0,0,e)))-b0;${k === 'knit' ? 'g*=.4;{float a=atan(vW.x,vW.z)*26.;g+=vec3(cos(atan(vW.x,vW.z)),0.,-sin(atan(vW.x,vW.z)))*cos(a)*.35;}' : ''}g=(viewMatrix*vec4(g/e,0.)).xyz;normal=normalize(normal-(g-dot(g,normal)*normal)*${(bp * 6).toFixed(3)});}` : ''}`)
      .replace('#include <opaque_fragment>', `{float fr=pow(clamp(1.0001-saturate(dot(normal,normalize(vViewPosition))),0.,1.),2.6);outgoingLight+=uRim*fr*${fuzzy.toFixed(2)}*(.35+diffuseColor.rgb);}\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => [k, !!mask, pat, wind].join(); mats.set(id, m); return m
}
const M = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o }
const G = (...c) => { const g = new THREE.Group(); c.flat().forEach(o => o && g.add(o)); return g }
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o }
// 基本形
const rbox = (w, h, d, r = .08, c = '#fff', k = 'clay', o) => M(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat(c, k, o))
const ball = (r, c, k = 'clay', sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 28, 20); g.scale(sx, sy, sz); g.computeVertexNormals(); return M(g, mat(c, k)) }
const cyl = (a, b, h, c, k = 'clay', n = 28) => M(new THREE.CylinderGeometry(a, b, h, n), mat(c, k))
const pill = (r, l, c, k = 'clay') => M(new THREE.CapsuleGeometry(r, l, 8, 18), mat(c, k))
const tubeG = (pts, r, n = 40, s = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p))), n, r, s)
const tube = (pts, r, c, k = 'clay', n) => M(tubeG(pts, r, n), mat(c, k))
const lathe = (pr, c, k = 'clay', n = 48) => M(new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), n), mat(c, k, { side: 1 }))
const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s }
const slab = (sh, d, b, c, k = 'clay', cs = 20) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: cs }); g.translate(0, 0, -(d - 2 * b) / 2); return M(g, mat(c, k)) }
const starS = (r, q = .5, n = 5) => shape([...Array(2 * n)].map((_, i) => { const a = i * Math.PI / n, R = i % 2 ? r * q : r; return [R * Math.sin(a), R * Math.cos(a)] }))
// 載入 bin
const unpack = (bin, e, S = .01 / 20) => {
  let o = e.o; const n = e.n, v = new Int16Array(bin, o, n * 3); o += n * 6; o += -o & 3; const nn = new Int8Array(bin, o, n * 3); o += n * 3; o += -o & 3; const ix = new Uint16Array(bin, o, e.t * 3); o += e.t * 6; o += -o & 3
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = v[i] * S
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nn), 3, true)); g.setIndex(new THREE.BufferAttribute(ix, 1))
  if (e.c2) { const q = new Int16Array(bin, o, n), m = new Float32Array(n); for (let i = 0; i < n; i++) m[i] = q[i] / 8; g.setAttribute('mk', new THREE.BufferAttribute(m, 1)) }
  return g
}
const partMesh = (bin, e) => M(unpack(bin, e), mat(e.c, e.k, { mask: e.c2, pat: e.p }))
