// 3D 世界：鏡頭對應、天空、地形、河、草、後製。畫面座標沿用原本的 1200（或 1600）×900
const PXF = 450 / Math.tan(THREE.MathUtils.degToRad(15)), PITCH = THREE.MathUtils.degToRad(10), CP = Math.cos(PITCH), SP = Math.sin(PITCH), CH0 = 9.12
const W3 = { W: 1200, h: CH0, objs: [], ticks: [], obst: [], q: 0 }
const dirAt = (x, y) => { const xc = (x - W3.W / 2) / PXF, yc = -(y - 450) / PXF; return V3(xc, yc * CP - SP, -yc * SP - CP) }
const tG = y => W3.h / Math.max(.055, SP + (y - 450) / PXF * CP)                                  // 這個畫面高度的地面有多遠
const ground = (x, y) => { const t = tG(y); return dirAt(x, y).multiplyScalar(t).add(V3(0, W3.h, 0)).setY(0) }
const px = y => tG(y) / PXF                                                                        // 那裡的 1 像素等於多少長度
const onZ = (x, y, z) => { const d = dirAt(x, y); return d.multiplyScalar(z / d.z).add(V3(0, W3.h, 0)) }
const atT = (x, y, t) => dirAt(x, y).multiplyScalar(t).add(V3(0, W3.h, 0))
const toPx = p => { const y = p.y - W3.h, f = -(y * SP) - p.z * CP, u = y * CP - p.z * SP; return { x: W3.W / 2 + p.x / f * PXF, y: 450 - u / f * PXF, f } }

const cv = document.getElementById('cv'), TESTGL = window.__gl; let R, scene, cam, sun, hemi, sky, rig, envT, pmrem, comp, passes = {}, water = null
const SKY = { top: { value: Col('#3f9fe0') }, bot: { value: Col('#cfeafa') }, sun: { value: V3(-.5, .8, .6) }, sc: { value: Col('#fff') }, st: { value: 0 }, uT }
const paintC = document.createElement('canvas'); paintC.width = paintC.height = 1024; const pcx = paintC.getContext('2d', { willReadFrequently: true }), PB = { x0: -50, x1: 50, z0: -82, z1: 18 }, uPaint = { value: null }
const pU = x => (x - PB.x0) / (PB.x1 - PB.x0) * 1024, pV = z => (z - PB.z0) / (PB.z1 - PB.z0) * 1024
function boot3d() {
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!TESTGL }); R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping
  scene = new THREE.Scene(); scene.fog = new THREE.Fog('#c4e4f1', 40, 170); cam = new THREE.PerspectiveCamera(30, 1.5, .5, 320); pmrem = new THREE.PMREMGenerator(R)
  sky = new THREE.Mesh(new THREE.SphereGeometry(250, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: SKY, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 top,bot,sun,sc;uniform float st,uT;${NOISE}void main(){vec3 v=normalize(d);float y=max(0.,v.y);vec3 c=mix(bot,top,pow(y*2.1/(1.+y*1.1),.62));float s=max(0.,dot(v,normalize(sun)));c+=sc*(pow(s,6.)*.12+pow(s,60.)*.3+smoothstep(.9988,.9993,s)*2.)*(1.-st);if(st>.01){vec3 g=v*62.,i=floor(g);float h=h3(i);vec3 f=fract(g)-.5;c+=st*step(.984,h)*smoothstep(.27,.0,length(f))*(.55+.45*sin(uT*2.+h*900.))*vec3(1.,.95,.8)*1.6;}gl_FragColor=vec4(c,1.);}` })); sky.frustumCulled = false; scene.add(sky)
  sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 5; scene.add(sun, sun.target); hemi = new THREE.HemisphereLight('#fff', '#8b7', .6); scene.add(hemi); W3.fill = new THREE.DirectionalLight('#fff', .3); W3.fill.position.set(4, 7, 20); W3.nearL = new THREE.PointLight('#fff3dc', 0, 9, 1.2); scene.add(W3.fill, W3.nearL); uPaint.value = new THREE.CanvasTexture(paintC); uPaint.value.flipY = false
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); comp = new EffectComposer(R, rt); passes.ao = new N8AOPass(scene, cam, 4, 4); Object.assign(passes.ao.configuration, { aoRadius: 1.5, distanceFalloff: 1, intensity: 2.6, color: Col('#1a2740'), halfRes: true, gammaCorrection: false }); passes.ao.setQualityMode('Low'); passes.render = new RenderPass(scene, cam); passes.render.enabled = false; comp.addPass(passes.ao); comp.addPass(passes.render)
  passes.dof = new ShaderPass({ uniforms: { tDiffuse: { value: null }, dep: { value: null }, foc: { value: 22 }, near: { value: .5 }, far: { value: 320 }, asp: { value: 1 }, amt: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tDiffuse,dep;uniform float foc,near,far,asp,amt;varying vec2 u;vec3 ok(vec2 p){vec3 c=texture2D(tDiffuse,p).rgb;return c.r>=0.&&c.g>=0.&&c.b>=0.?min(c,vec3(8.)):vec3(.2);}float z(vec2 p){float d=texture2D(dep,p).x;return near*far/(far-d*(far-near));}float coc(float q){return clamp((q-foc-foc*.22)/q,0.,1.)*amt;}
void main(){float q=z(u),c=coc(q);vec3 s=ok(u);if(c<.02){gl_FragColor=vec4(s,1.);return;}float w=1.;for(int i=1;i<18;i++){float f=float(i),a=f*2.39996,r=sqrt(f/18.)*.0075*c;vec2 p=u+vec2(cos(a),sin(a)*asp)*r;float zz=z(p),k=zz<q-1.2?coc(zz):1.;s+=ok(p)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}` })
  comp.addPass(passes.dof); passes.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .2, .5, 1); comp.addPass(passes.bloom); comp.addPass(new OutputPass())
  passes.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.24);vec2 q=u-.5;c*=1.-dot(q,q)*.22;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}' }); comp.addPass(passes.grade)
}
// ---------- 光：白天、黃昏、晚上、室內 ----------
const TODS = {
  day: { top: '#3d9fe4', bot: '#cdebfb', fog: '#c6e6f2', sun: [-9, 15, 9], sc: '#fff1d6', si: 3, hs: '#d6ecff', hg: '#a5c987', hi: .7, ei: .62, ex: .98, st: 0, lan: 0, fi: .55, rim: '#dcefff' },
  eve: { top: '#6b86cf', bot: '#ffcf9a', fog: '#f4cfa2', sun: [-15, 9, 6], sc: '#ffcb88', si: 3.1, hs: '#e6d4f2', hg: '#b9a06a', hi: .95, ei: .72, ex: 1, st: 0, lan: .5, fi: .8, rim: '#ffdcae' },
  night: { top: '#0b1640', bot: '#33528f', fog: '#2a477f', sun: [8, 15, 4], sc: '#a9c4ff', si: 1.35, hs: '#6f92dd', hg: '#2c4c60', hi: 1.25, ei: .95, ex: 1.12, st: 1, lan: 1, fi: 1.15, rim: '#8fb0ff' },
  room: { top: '#f7dfe6', bot: '#f7e2d8', fog: '#f7e2d8', sun: [6, 14, 11], sc: '#fff0dc', si: 2.3, hs: '#fff3f2', hg: '#d9a878', hi: 1.15, ei: .5, ex: .98, st: 0, lan: 0, fi: .3, rim: '#fff0e4' } }
let todA = 'day', todB = 'day', todK = 0, todTo = 0, envD = true; const lampL = []
function setTod() {
  const a = TODS[todA], b = TODS[todB], k = todK, c = n => Col(a[n]).lerp(Col(b[n]), k), f = n => lerp(a[n], b[n], k), sd = V3(...(W3.sunAt || a.sun)).lerp(V3(...b.sun), k)
  SKY.top.value = c('top'); SKY.bot.value = c('bot'); SKY.sun.value.copy(sd); SKY.sc.value = c('sc'); SKY.st.value = f('st'); scene.fog.color = c('fog'); W3.sd = sd; sun.color = c('sc'); sun.intensity = f('si'); W3.fill.color = c('hs'); W3.fill.intensity = f('fi'); hemi.color = c('hs'); hemi.groundColor = c('hg'); hemi.intensity = f('hi'); scene.environmentIntensity = f('ei'); R.toneMappingExposure = f('ex'); uRim.value = c('rim'); uNight.value = f('st'); const l = W3.lan = f('lan')
  glowM.forEach(m => { m.emissiveIntensity = .08 + l * 1.7 }); envD = true
}
function env() { const s = new THREE.Scene(), p = sky.parent; s.add(sky); const g = new THREE.Mesh(new THREE.CircleGeometry(240, 24), new THREE.MeshBasicMaterial({ color: hemi.groundColor.clone().multiplyScalar(.55) })); g.rotation.x = -Math.PI / 2; g.position.y = -4; s.add(g); const t = pmrem.fromScene(s, .03, .1, 400); p.add(sky); scene.environment = t.texture; if (envT) envT.dispose(); envT = t }
// ---------- 地形 ----------
const uG = { c1: { value: Col('#9ed67c') }, c2: { value: Col('#7cc064') }, pc: { value: Col('#ecd8a2') }, sc: { value: Col('#e9d5a0') } }
let gMat
function groundMat() {
  if (gMat) return gMat; gMat = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .97 }); gMat.onBeforeCompile = s => { Object.assign(s.uniforms, uG, { uPaint, uRim }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;uniform vec3 c1,c2,pc,sc;uniform sampler2D uPaint;${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
vec2 pu=vec2((vP.x+50.)/100.,(vP.z+82.)/100.);float nn=fb(vP*.55),n2=fb(vP*2.6+9.);vec4 pt=texture2D(uPaint,pu+(vec2(n3(vP*1.7),n3(vP*1.7+5.))-.5)*.006);diffuseColor.rgb=mix(c2,c1,smoothstep(.25,.75,nn))*(.93+.14*n2);diffuseColor.rgb=mix(diffuseColor.rgb,pc*(.9+.2*n2),smoothstep(.3,.62,pt.r));diffuseColor.rgb=mix(diffuseColor.rgb,sc*(.88+.22*n2),smoothstep(.3,.6,pt.g));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 q=vP*5.;float e=.14,b0=fb(q);vec3 g=vec3(fb(q+vec3(e,0,0)),0.,fb(q+vec3(0,0,e)))-vec3(b0,0.,b0);g=(viewMatrix*vec4(g/e,0.)).xyz;normal=normalize(normal-(g-dot(g,normal)*normal)*.2);}') }; return gMat
}
const lineAt = (L, z) => { for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (z <= a.z && z >= b.z) return lerp(a.x, b.x, (z - a.z) / (b.z - a.z || 1)) } return z > L[0].z ? L[0].x + (z - L[0].z) * (L[0].x - L[1].x) / (L[0].z - L[1].z) : L[L.length - 1].x }
function hillH(x, z) { const d = -z - W3.far; if (d < 0) return 0; const s = smooth(d, 0, 26); return s * (3.1 + 1.9 * Math.sin(x * .085 + 1.2) + 1.5 * Math.sin(x * .19 + z * .03)) + smooth(d, 22, 62) * (4.4 + 3.4 * Math.sin(x * .055 + 2.4) + 1.6 * Math.sin(x * .14)) }
function terrain({ river, far = 52, hills = true } = {}) {
  W3.far = far; const NX = 230, NZ = 190, x0 = -78, x1 = 78, zf = 16, zb = -140, g = new THREE.BufferGeometry(), P = new Float32Array((NX + 1) * (NZ + 1) * 3), ix = []
  for (let j = 0; j <= NZ; j++) { const v = j / NZ, z = zf + (zb - zf) * (v * .55 + v * v * .45); let l = 0, r = -1; if (river) { l = lineAt(river[0], z); r = lineAt(river[1], z) } for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, x = (u * .5 + u * Math.abs(u) * .5) * 78; let y = hills ? hillH(x, z) : 0; if (river && -z < far + 4) { const d = Math.min(x - l, r - x, W3.shore === undefined ? 9 : W3.shore - z + Math.sin(x * .7) * .25); y -= smooth(d, -.05, .5) * .95 } P.set([x, y, z], (j * (NX + 1) + i) * 3); if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b) } } }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = M(g, groundMat(), false, true); rig.add(m)
}
const paintPath = (pts, w, ch = 'r') => { pcx.globalCompositeOperation = 'lighter'; pcx.strokeStyle = pcx.fillStyle = ch === 'r' ? '#f00' : '#0f0'; pcx.lineCap = pcx.lineJoin = 'round'; pcx.beginPath(); pts.forEach((p, i) => i ? pcx.lineTo(pU(p.x), pV(p.z)) : pcx.moveTo(pU(p.x), pV(p.z))); if (w) { pcx.lineWidth = w * 10.24; pcx.stroke() } else { pcx.closePath(); pcx.fill() } pcx.globalCompositeOperation = 'source-over' }
const clearPaint = () => { pcx.globalCompositeOperation = 'source-over'; pcx.fillStyle = '#000'; pcx.fillRect(0, 0, 1024, 1024) }
const curveP = (pts, n = 40) => new THREE.CatmullRomCurve3(pts).getPoints(n)
function riverOf(Lp, Rp) {                             // 兩岸的畫面點 → 世界；近的在前
  const f = L => { const q = L.map(([x, y]) => ground(x, y)); q.sort((a, b) => b.z - a.z); const a = q[0], b = q[1], k = (16 - a.z) / (a.z - b.z); q.unshift(V3(a.x + (a.x - b.x) * k * .4, 0, 16)); const c = q[q.length - 1], d = q[q.length - 2]; q.push(V3(c.x + (c.x - d.x) * .9, 0, c.z - 30)); return q }
  return [f(Lp), f(Rp)]
}
function makeWater(river) {
  const N = 90, z0 = W3.shore === undefined ? 15 : W3.shore + .5, z1 = Math.min(river[0].at(-1).z, river[1].at(-1).z), g = new THREE.BufferGeometry(), P = [], E = [], ix = [], K = 12
  for (let j = 0; j <= N; j++) { const v = j / N, z = z0 + (z1 - z0) * v, l = lineAt(river[0], z) - .25, r = lineAt(river[1], z) + .25; for (let i = 0; i <= K; i++) { const x = lerp(l, r, i / K); P.push(x, -z, 0); E.push(Math.min(x - l, r - x, W3.shore === undefined ? 99 : W3.shore - z + .25) - .25); if (i < K && j < N) { const a = j * (K + 1) + i, b = a + K + 1; ix.push(a, a + 1, b, a + 1, b + 1, b) } } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('ed', new THREE.Float32BufferAttribute(E, 1)); g.setIndex(ix); g.computeVertexNormals()
  const sh = { name: 'w', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT, deep: { value: Col('#2f9ccb') }, shal: { value: Col('#8fe0e8') }, sun: SKY.sun, sc: SKY.sc, nt: uNight, fogC: { value: Col('#fff') }, flat0: { value: 0 }, skyc: { value: Col('#fff') } },
    vertexShader: 'attribute float ed;uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;varying float vE,vD;void main(){vE=ed;vUv=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;vec4 m=viewMatrix*vec4(vW,1.);vD=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 deep,shal,sun,sc,fogC,skyc;uniform float uT,nt,flat0;varying vec4 vUv;varying vec3 vW;varying float vE,vD;${NOISE}
float hgt(vec2 p){return n3(vec3(p*vec2(.8,1.4)+vec2(0.,-uT*.25),uT*.35))*.6+n3(vec3(p*vec2(2.,2.9)+vec2(uT*.12,-uT*.35),uT*.5))*.3+n3(vec3(p*5.,uT*.9))*.1;}
void main(){vec2 p=vW.xz;float e=.07,h=hgt(p);vec3 n=normalize(vec3(-(hgt(p+vec2(e,0.))-h)/e*.2,1.,-(hgt(p+vec2(0.,e))-h)/e*.2));vec3 v=normalize(cameraPosition-vW);vec4 q=vUv;q.xy+=n.xz*.34*q.w*.22;vec3 rf=mix(texture2DProj(tDiffuse,q).rgb,skyc,flat0);float fr=.1+.9*pow(clamp(1.-dot(n,v),0.,1.),3.);
vec3 base=mix(shal,deep,smoothstep(.0,3.2,vE));float c1=n3(vec3(p*1.7+n.xz*2.,uT*.6)),c2=n3(vec3(p*1.7+5.,uT*.6+9.));float ca=pow(max(0.,1.-abs(c1-c2)*1.9),9.);base+=ca*.17*smoothstep(4.,.1,vE)*(1.-nt);base*=mix(1.,.16,nt);base*=mix(vec3(1.),max(vec3(.6),sc),.4);vec3 col=mix(base,rf,clamp(fr*1.15,0.,.8));vec3 hv=normalize(normalize(sun)+v);col+=sc*pow(max(0.,dot(normalize(n*vec3(1.7,1.,1.7)),hv)),380.)*2.2;
float fo=smoothstep(.34,.0,vE-.12-.12*sin(vW.z*1.6+uT*1.2)-.26*n3(vec3(p*2.6,uT*.4)));col=mix(col,vec3(mix(.95,.32,nt)),fo*.62);col=mix(col,fogC,smoothstep(40.,170.,vD)*.8);gl_FragColor=vec4(col,1.);}` }
  water = new Reflector(g, { textureWidth: 640, textureHeight: 640, clipBias: .003, shader: sh, multisample: 0 }); Object.assign(water.material.uniforms, { uT, sun: SKY.sun, sc: SKY.sc, nt: uNight }); water.rotation.x = -Math.PI / 2; water.position.y = -.3; water.frustumCulled = false; const org = water.onBeforeRender; let skip = 0; water.onBeforeRender = (...a) => { const u = water.material.uniforms; u.fogC.value.copy(scene.fog.color); u.skyc.value.copy(SKY.bot.value).lerp(SKY.top.value, .4); if (W3.q >= 2) { u.flat0.value = 1; return } u.flat0.value = 0; if (W3.fr % 2 && water.done) return; water.done = 1; const h = []; for (const o of rig.children) if (o.isInstancedMesh && o.visible) { h.push(o); o.visible = false } const au = R.shadowMap.autoUpdate; org.apply(water, a); h.forEach(o => { o.visible = true }) }; rig.add(water)
  const S = W3.shore; for (const L of river) { let C = L.map(p => V3(p.x, .02, p.z)); if (S !== undefined) C = [V3(lineAt(L, S), .02, S), ...C.filter(p => p.z < S - 1)]; rig.add(tube(C, .36, '#ead7a4', 'ground', 90)) }
  if (S !== undefined) { const a = lineAt(river[0], S), b = lineAt(river[1], S); rig.add(tube([...Array(16)].map((_, i) => { const x = lerp(a, b, i / 15); return V3(x, .02, S + Math.sin(x * .7) * .25) }), .36, '#ead7a4', 'ground', 90)) }
}
// ---------- 草和花 ----------
const inObst = (x, z) => W3.obst.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r)
function grass({ n = 13000, river, y0 = 500 } = {}) {
  if (window.__lite) n = n / 2 | 0; const g = new THREE.BufferGeometry(), w = .035, h = .42; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-w, 0, 0, w, 0, 0, -w * .7, h * .5, .02, w * .7, h * .5, .02, 0, h, .09]), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(15).map((_, i) => i % 3 === 1 ? 1 : 0), 3))
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .95, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = Col('#fff'), r = seeded(77), D = pcx.getImageData(0, 0, 1024, 1024).data; let k = 0
  m.material.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=.62+.5*position.y/.42;{vec4 w0=instanceMatrix*vec4(0.,0.,0.,1.);float k=position.y*position.y*3.;transformed.x+=k*(sin(uT*1.1+w0.x*.35+w0.z*.25)*.12+sin(uT*3.1+w0.x*2.)*.04);transformed.z+=k*cos(uT*1.9+w0.z*1.2)*.05;}'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vH;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);') }
  const zN = ground(600, 905).z, zF = ground(600, y0).z, cl = Array.from({ length: 330 }, () => { const z = lerp(zN + 1.5, zF, Math.pow(r(), .85)), w = -z * .62 + 5; return [(r() * 2 - 1) * w, z] })
  for (let t = 0; k < n && t < n * 5; t++) { const q = cl[t % 330], a = r() * 6.283, d = Math.sqrt(r()) * 2.3, x = q[0] + Math.cos(a) * d, z = q[1] + Math.sin(a) * d; if (river) { const l = lineAt(river[0], z) - .7, rr = lineAt(river[1], z) + .7; if (x > l && x < rr && z < (W3.shore ?? 99) + .7) continue } const i = ((pV(z) | 0) * 1024 + (pU(x) | 0)) * 4; if (D[i] > 60 || D[i + 1] > 60 || inObst(x, z)) continue; o.position.set(x, hillH(x, z), z); o.rotation.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5); o.scale.setScalar(.55 + r() * .8); o.updateMatrix(); m.setMatrixAt(k, o.matrix); c.set(W3.grass || '#86cb66').lerp(Col(r() > .5 ? '#b4e37e' : '#69b65e'), r() * .8); m.setColorAt(k++, c) }
  m.count = k; m.receiveShadow = true; rig.add(m)
}
let KIT = null
const kitG = {}; const kit = n => KIT.j.filter(e => e.g === n).map(e => { const k = e.o; return [kitG[k] = kitG[k] || unpack(KIT.b, e), e] })
function flowers({ n = 22, river, y0 = 590, y1 = 880, seed = 5, s = 1 } = {}) {
  const r = seeded(seed * 991), spots = [], D = pcx.getImageData(0, 0, 1024, 1024).data, cs = ['#F28CA0', '#FFFFFF', '#F9B24D', '#B79BE0', '#FFFFFF', '#F28CA0']
  for (let t = 0; spots.length < n && t < n * 9; t++) { const p = ground(40 + r() * (W3.W - 80), lerp(y0, y1, r())); if (river && p.z < (W3.shore ?? 99) + 1 && p.x > lineAt(river[0], p.z) - 1 && p.x < lineAt(river[1], p.z) + 1) continue; const i = ((pV(p.z) | 0) * 1024 + (pU(p.x) | 0)) * 4; if (D[i] > 60 || inObst(p.x, p.z)) continue; spots.push(p) }
  spots.forEach((p, i) => { const g = G(kit('flowerS').map(([q, e]) => M(q, mat(e.c, 'clay', { wind: .5 }), false)), kit('flowerP').map(([q]) => M(q, mat(cs[i % 6], 'clay', { wind: .5 }))), kit('flowerC').map(([q]) => M(q, mat('#F7CF4A', 'clay', { wind: .5 }), false))); g.position.copy(p); g.scale.setScalar((1.4 + r() * .55) * s); g.rotation.y = r() * 6; g.rotation.x = .25; rig.add(g); reg('flower', g, { r: 50 }) })
}
// ---------- 可以點的東西 ----------
const reg = (o, obj, x = {}) => { W3.objs.push({ o, obj, ...x }); obj.userData.o = o; return obj }
// ---------- 鏡頭 ----------
const CAM = { az: 0, el: 0, zoom: 0, tx: 0, ty: 0, tz: 0, foc: 22, to: { az: 0, zoom: 0, px: 600, py: 450 }, lock: true, k: 2.4 }
function camTick(dt, T) {
  const c = CAM.to, k = 1 - Math.exp(-dt * (CAM.lock ? 5 : CAM.k)), z = CAM.lock ? 0 : c.zoom, az = CAM.lock ? 0 : c.az; CAM.zoom += (z - CAM.zoom) * k; CAM.az += (az - CAM.az) * k; CAM.px = lerp(CAM.px ?? W3.W / 2, CAM.lock ? W3.W / 2 : c.px, k); CAM.py = lerp(CAM.py ?? 450, CAM.lock ? 450 : c.py, k)
  if (CAM.lock && Math.abs(CAM.zoom) < .002 && Math.abs(CAM.az) < .002) { CAM.zoom = CAM.az = 0; CAM.px = W3.W / 2; CAM.py = 450 }
  // 以主要地面為軸心繞一點點，再往說話的人靠近
  const pv = CAM.pivot || ground(W3.W / 2, 720), a = CAM.az + (CAM.lock ? 0 : Math.sin(T * .35) * .02), t = CAM.zoom, base = V3(0, W3.h, 0), look = dirAt(CAM.px, CAM.py), fwd = dirAt(W3.W / 2, 450).lerp(look, 1), tgt = CAM.tgt || pv, pos = base.clone().lerp(tgt, t)
  pos.sub(pv).applyAxisAngle(V3(0, 1, 0), a).add(pv); pos.y = Math.max(1.4, pos.y); fwd.applyAxisAngle(V3(0, 1, 0), a); cam.position.copy(pos); cam.lookAt(pos.clone().add(fwd)); if (W3.shake > 0) { cam.position.x += Math.sin(T * 60) * W3.shake * .25; cam.position.y += Math.cos(T * 47) * W3.shake * .2; W3.shake = Math.max(0, W3.shake - dt * 2) }
  cam.updateMatrixWorld(); const f = CAM.focP ? -CAM.focP.clone().applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert()).z : tG(790); CAM.foc += (f - CAM.foc) * Math.min(1, dt * 4); passes.dof.uniforms.foc.value = CAM.foc; W3.nearL.position.copy(atT(W3.W / 2, 380, 10)); W3.nearL.intensity = uNight.value * 14
}
// ---------- 大小、畫質、每一格 ----------
let dpr = 1, VW = 1, VH = 1
function size3d(bx) {                                  // bx：1200×900 畫框在螢幕上的位置
  const r = cv.parentElement.getBoundingClientRect(); VW = Math.max(2, r.width); VH = Math.max(2, r.height); R.setPixelRatio(dpr); R.setSize(VW, VH, false); comp.setPixelRatio(dpr); comp.setSize(VW, VH); passes.ao.setSize(VW * dpr, VH * dpr)
  const k = bx.k, fov = 2 * Math.atan(VH / 2 / (PXF * k)); cam.fov = fov * 180 / Math.PI; cam.aspect = VW / VH; const cx = bx.x + W3.W * k / 2, cy = bx.y + 450 * k; cam.setViewOffset(VW, VH, VW / 2 - cx, VH / 2 - cy, VW, VH); cam.updateProjectionMatrix(); passes.dof.uniforms.asp.value = VW / VH
}
function tier(q) { W3.q = q; passes.ao.enabled = q < 1; passes.render.enabled = q >= 1; passes.dof.enabled = q < 3 && !!passes.dofOn; if (q >= 3) { sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null } passes.bloom.enabled = false } }
let T3 = 0, envAt = 0
function sunTo() { const c = W3.focus || ground(W3.W / 2, 700); sun.target.position.copy(c); sun.position.copy(c).add(W3.sd.clone().normalize().multiplyScalar(60)); const s = W3.W > 1200 ? 27 : 19; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s * .95, bottom: -s * .75, near: 5, far: 130 }); sun.shadow.camera.updateProjectionMatrix() }
function frame3d(dt) {
  T3 += dt; uT.value = T3; if (Math.abs(todTo - todK) > .001) { todK += clamp(todTo - todK, -dt * 1.1, dt * 1.1); if (Math.abs(todTo - todK) < .001) todK = todTo; setTod(); sunTo() }
  if (envD && (T3 - envAt > .3 || todK === todTo)) { env(); envD = false; envAt = T3 }
  for (const f of W3.ticks) f(dt, T3); camTick(dt, T3)
}
function draw3d(dt) { W3.fr = (W3.fr || 0) + 1; if (W3.fr % (W3.q >= 2 ? 3 : 2) === 0) R.shadowMap.needsUpdate = true; const d = passes.ao.enabled ? passes.ao.beautyRenderTarget && passes.ao.beautyRenderTarget.depthTexture : comp.readBuffer.depthTexture; passes.dof.uniforms.dep.value = d || null; passes.dof.enabled = !!d && W3.q < 3; comp.render(dt) }
const nightTo = k => { todTo = k }
