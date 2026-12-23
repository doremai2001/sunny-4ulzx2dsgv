/* 咒語勇者3D — the hero as a hand-drawn paper doll (same drawing method as 機關島大冒險's explorer):
   every body part is an SVG drawing with its joint at the origin, turned into a bitmap once, then put together on a bone rig each frame.
   Gear is drawn in the same style: weapon, shield, head, body, boots, back, charm and mount. All designs are our own. */
const L='#4a2f27',LW=1.95;
const ln=`stroke="${L}" stroke-width="${LW}" stroke-linejoin="round" stroke-linecap="round"`;
const LN=w=>`stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const thin=(d,w=1.5,c=L,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const f=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
let n=0;
const part=(d,fill,inside='',over='',noline)=>{const id='k'+(++n);return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inside}</g>${noline?'':`<path d="${d}" fill="none" ${ln}/>`}${over}`};
const lg=(id,a,b,x1=0,y1=0,x2=0,y2=1)=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const shade=(hex,k)=>{const c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255,m=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('');};

/* ---------- what each piece of gear looks like ---------- */
const BODY={'':{c:'#3a9da6',k:'tunic'},b1:{c:'#f6f6f2',k:'jersey',s:'#2f7fe0'},b2:{c:'#7d8a96',k:'plate',m:'#c9d3dc'},b3:{c:'#6a4fd0',k:'robe',t:'#ffd447'},b4:{c:'#b98a1c',k:'plate',m:'#ffd65a'},
  b5:{c:'#7d8a96',k:'chain'},b6:{c:'#5d6f86',k:'plate',m:'#b9c9da',t:'#ffd447'},b7:{c:'#6e1f1f',k:'plate',m:'#b8372f',spikes:1},b8:{c:'#f3e6c8',k:'vest',v:'#8a5a2b'},
  b9:{c:'#2f3545',k:'ninja'},b10:{c:'#3f7f6a',k:'robe',t:'#f3e6c8'},b11:{c:'#e6e8ee',k:'plate',m:'#ffffff',t:'#ffd447'}};
const BOOT={'':'#8d5a36',f1:'#a0622d',f2:'#8f9aa6',f3:'#e0b02c',f4:'#7c8ea6',f5:'#8e2b2b',f6:'#e2453f',f7:'#2f3545'};
const MOUNT={m1:{c:'#b07a45',m:'#6b3f1e',s:.82},m2:{c:'#8a5a2b',m:'#2b2135',s:1},m3:{c:'#d9b37a',m:'#b08a50',s:1.05,hump:1},m4:{c:'#9aa7b4',m:'#5d6a78',s:.9,wolf:1},
  m5:{c:'#3a3a48',m:'#f4f4f4',s:1,bird:1},m6:{c:'#5fae4f',m:'#3f8a3a',s:1,dino:1},m7:{c:'#8a9a6a',m:'#c9a86a',s:1.1,trike:1},m8:{c:'#2f3545',m:'#1d1638',s:1.08,armor:1}};

function defs(G){const B=BODY[G.b||'']||BODY[''],bc=B.c,boot=BOOT[G.f||'']||BOOT[''],ninja=B.k==='ninja';
  return lg('gSkin','#fcdcba','#f3c39b')+lg('gShirt','#fdf4e0','#e9d5ae')+lg('gTun',shade(bc,.12),shade(bc,-.25))+lg('gPant',ninja?'#3a4152':'#c7a16a',ninja?'#262b38':'#a57f4c')+
   lg('gBoot',shade(boot,.08),shade(boot,-.35))+lg('gHair','#7b4a30','#4d2a1c')+lg('gScarf','#ea6547','#c23f2c')+lg('gIris','#2c5a4c','#63b08c')+lg('gBrass','#ffe08a','#c78a2b')+
   lg('gSteel','#f2f6fa','#8f9cab')+lg('gGold','#fff0a8','#c9921c')+lg('gPlate',shade(B.m||'#c9d3dc',.25),shade(B.m||'#c9d3dc',-.35))+lg('gWood','#c8955a','#8a5a2b')+lg('gRed','#ff6a55','#b52a22')+
   lg('gIce','#e8fbff','#7fd0f0')+lg('gFire','#ffe27a','#ff5a1f')+lg('gBolt','#fff6b0','#f0b400')+lg('gPurple','#a98bff','#5a3fc0')+lg('gGreen','#7ad37a','#2f8f4a')+lg('gCape','#e0473f','#8e1f1f')+lg('gRoyal','#8a63d9','#4a2f8f')+
   `<pattern id="pChain" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="#8f9cab"/><path d="M0 2.5a1.5 1.5 0 0 1 3 0a1.5 1.5 0 0 1 3 0" fill="none" stroke="#5d6875" stroke-width=".9"/><path d="M-1.5 5a1.5 1.5 0 0 1 3 0M1.5 0a1.5 1.5 0 0 0 3 0" fill="none" stroke="#c9d3dc" stroke-width=".7"/></pattern>`;}

/* ---------- body parts (joint at the origin) ---------- */
function bodyParts(G){const B=BODY[G.b||'']||BODY[''],P={};const low=G.f==='f6'||G.f==='f7';
  P.thigh={b:[-44,-26,88,170],s:part('M-29 -14C-33 18 -29 62 -23 118C-22 130 22 131 23 118C29 70 33 26 30 -12C20 -22 -18 -22 -29 -14Z','url(#gPant)',
    f('M-34 -20C-34 30 -28 80 -24 134L-8 134C-14 84 -16 30 -14 -20Z','#5a4020',.45)+f('M18 -20C22 30 18 70 12 100C22 92 32 40 34 -14Z','#ffffff',.25)+f('M-26 112Q0 124 26 108L26 134H-26Z','#5a4020',.3),
    thin('M-20 104Q-4 112 10 106M-18 114Q0 120 16 113',1.4)+thin('M22 6Q12 10 6 4',1.3))};
  const bootTop=low?96:58;
  P.shin={b:[-44,-24,110,180],s:part('M-22 -6C-24 18 -22 40 -19 62L21 60C24 36 24 14 22 -6C16 -17 -15 -17 -22 -6Z','url(#gPant)',
    f('M-28 -14C-28 20 -24 50 -20 70L-7 70C-11 40 -12 10 -10 -14Z','#5a4020',.45)+f('M14 -14Q20 20 14 50L26 50V-14Z','#ffffff',.22),thin('M-18 4Q-2 12 14 5M-14 40Q0 50 16 42',1.4))+
   (low?part('M-23 96C-22 110 -24 128 -21 137L54 137C60 132 56 120 44 116C30 112 24 104 23 94C8 100 -10 100 -23 96Z','url(#gBoot)',f('M-28 90V140H-10V90Z','#000',.25)+f('M-28 128H60V142H-28Z',G.f==='f6'?'#ffffff':'#1d1638',.95),
        G.f==='f6'?thin('M0 108L30 116M4 102L26 110',2,'#ffffff'):thin('M10 98L12 136',2,'#1d1638',.6))
   :part('M-23 58C-20 82 -21 98 -23 112C-26 128 -24 134 -20 137L52 137C58 134 57 122 46 117C34 112 25 104 24 92C23 80 25 68 25 57C10 64 -10 64 -23 58Z','url(#gBoot)',
    f('M-28 50C-24 80 -26 110 -28 140H-10C-12 110 -12 84 -10 58Z','#000',.28)+f('M12 62Q16 90 20 100Q28 114 46 120L50 128Q26 120 14 106Q8 90 6 64Z','#fff',.25)+f('M-28 128H60V142H-28Z','#2a1810',.85),
    `<path d="M-25 56C-10 64 12 64 27 55L26 68C10 75 -10 75 -24 69Z" fill="${shade(BOOT[G.f||'']||BOOT[''],-.2)}" ${ln}/>`+thin('M-24 130H54',1.6)+
    (G.f==='f2'||G.f==='f4'?`<path d="M-22 70Q0 64 24 70L22 104Q2 110 -20 104Z" fill="url(#gSteel)" ${LN(1.6)}/>`+thin('M-18 86Q0 82 20 86',1.2,'#5d6875'):
     G.f==='f5'?[0,1,2].map(i=>`<path d="M${-22+i*2} ${76+i*14}l-10 -4l8 10z" fill="#ffd447" ${LN(1.2)}/>`).join(''):
     thin('M2 84L20 80M3 93L22 90M6 102L25 100',2.4,'#f0dcb4')+thin('M2 84L22 90M3 93L25 100',2,'#f0dcb4'))+
    (G.f==='f3'?`<path d="M-24 76C-44 66 -58 70 -64 62C-56 80 -46 88 -24 90Z" fill="#ffffff" ${LN(1.6)}/>`+thin('M-50 72Q-40 78 -28 80',1,'#b9c4d0'):'')))};
  /* the tunic (or whatever the body slot puts on) */
  const tun='M-33 12C-35 -10 -30 -34 -31 -52C-36 -78 -46 -98 -43 -118C-38 -130 -20 -136 -12 -144L16 -144C22 -136 36 -132 39 -120C44 -98 37 -72 34 -50C33 -30 37 -10 36 12C20 22 -18 22 -33 12Z';
  const hem=B.k==='robe'?'':`<path d="M-34 6C-40 22 -42 36 -40 46C-20 56 22 56 42 44C42 34 40 20 36 6C20 16 -18 16 -34 6Z" fill="url(#gTun)" ${ln}/>`+thin('M-38 40C-18 50 22 50 40 38',1.4,'#fff',.35);
  let torso=hem+part(tun,B.k==='chain'?'url(#pChain)':'url(#gTun)',
    f('M-50 -140V20H-20C-26 -20 -28 -70 -24 -140Z','#000',.22)+f('M14 -146Q30 -100 22 -20H44V-146Z','#fff',.18)+f('M-50 -146H50V-116Q6 -98 -50 -118Z','#000',.18),
    thin('M8 -108C10 -80 9 -50 10 -20',1.4,'#000',.35)+thin('M22 -60Q28 -52 26 -40',1.2,'#000',.3));
  if(B.k==='tunic')torso+=`<path d="M-4 -142L6 -122L16 -142" fill="url(#gShirt)" ${LN(1.6)}/>`+thin('M2 -134L10 -132M3 -128L9 -126',1.3,'#8a5a2b');
  if(B.k==='jersey')torso+=f('M-12 -142L-6 10L4 10L-2 -142Z',B.s,.9)+f('M10 -142L16 10L24 10L18 -142Z',B.s,.9)+`<text x="-2" y="-62" font-family="Arial Black,Arial" font-weight="900" font-size="34" fill="${B.s}" stroke="${L}" stroke-width="1.2" text-anchor="middle">10</text>`;
  if(B.k==='vest')torso+=part('M-43 -118C-38 -130 -22 -136 -13 -143C-8 -120 2 -96 6 -70C8 -46 4 -24 4 -4C-10 0 -24 -2 -34 -8C-35 -26 -30 -40 -31 -52C-36 -78 -46 -98 -43 -118Z',B.v,f('M-50 -140V10H-22C-28 -30 -30 -80 -24 -140Z','#000',.3),thin('M-35 -96Q-26 -90 -16 -94',1.3))+
    part('M17 -143C23 -136 36 -132 39 -120C44 -98 37 -72 34 -50C33 -34 35 -20 36 -8C32 -4 28 -3 24 -4C24 -30 26 -60 27 -78C27 -100 22 -122 17 -143Z',B.v,f('M30 -140V0H44V-140Z','#fff',.2));
  if(B.k==='ninja')torso+=f('M-30 -100Q6 -80 36 -110L36 -96Q6 -66 -30 -86Z','#1d1638',.6);
  if(B.k==='plate')torso+=part('M-30 -126C-18 -134 22 -134 34 -124C40 -100 36 -70 30 -44C16 -36 -14 -36 -28 -44C-36 -70 -38 -100 -30 -126Z','url(#gPlate)',
     f('M-40 -130V-40H-18C-24 -70 -24 -100 -18 -130Z','#000',.25)+f('M12 -128Q28 -100 20 -48H40V-128Z','#fff',.3),
     thin('M2 -128V-46',1.4,'#000',.3)+thin('M-22 -88Q2 -80 28 -88',1.2,'#fff',.5)+(B.t?thin('M-30 -124C-18 -132 22 -132 34 -122',3,B.t):'')+[-110,-70].map(y=>`<circle cx="-20" cy="${y}" r="2.2" fill="url(#gBrass)" stroke="${L}" stroke-width=".8"/><circle cx="26" cy="${y}" r="2.2" fill="url(#gBrass)" stroke="${L}" stroke-width=".8"/>`).join('')+
     (G.b==='b7'?`<path d="M-6 -112l8 -14l8 14z" fill="#ffd447" ${LN(1.2)}/>`:G.b==='b11'?`<path d="M-2 -104h8v12h10v8h-10v18h-8v-18h-10v-8h10z" fill="#ffd447" ${LN(1.2)}/>`:''));
  if(B.k==='robe')torso+=thin('M-31 -52C-30 -30 -32 -10 -33 12M34 -50C33 -30 36 -10 36 12',3,B.t)+thin('M-4 -142L4 12',3,B.t);
  /* belt and buckle */
  torso+=part('M-35 -8C-18 2 20 2 37 -9L38 7C20 18 -18 18 -35 8Z',B.k==='ninja'?'#c23f2c':'#6a3f22',f('M-36 4Q0 18 40 2V20H-36Z','#000',.35),thin('M-34 -4C-18 5 20 5 36 -5',1,'#fff',.4))+
    `<rect x="7" y="-4" width="20" height="17" rx="3" fill="url(#gBrass)" ${LN(1.8)}/><rect x="12" y="0" width="10" height="9" rx="1.5" fill="#6a3f22" stroke="${L}" stroke-width="1.2"/>`;
  if(G.n){const C={n1:'#4caf50',n2:'#ff3b5c',n3:'#2f7fe0',n4:'#ff7ab0',n5:'#ffd447',n6:'#f3e6c8'}[G.n];
    torso+=thin('M-14 -140Q2 -112 18 -140',1.4,'#c78a2b')+(G.n==='n6'?`<path d="M2 -118l-5 12l5 4l5 -4z" fill="${C}" ${LN(1.4)}/>`:G.n==='n4'?`<path d="M2 -104c-10 -8 -10 -16 -3 -17c2 0 3 2 3 3c0 -1 1 -3 3 -3c7 1 7 9 -3 17z" fill="${C}" ${LN(1.4)}/>`:`<circle cx="2" cy="-114" r="6" fill="${C}" ${LN(1.4)}/><circle cx="0" cy="-116" r="1.8" fill="#fff" opacity=".8"/>`);}
  P.torso={b:[-62,-156,124,220],s:torso};
  /* a long robe or coat hangs over the legs */
  if(B.k==='robe')P.skirt={b:[-60,-10,124,200],s:part('M-36 0C-44 60 -52 130 -54 176C-20 186 30 186 60 174C54 128 44 60 38 0C20 10 -18 10 -36 0Z','url(#gTun)',
      f('M-60 0V190H-30C-34 120 -30 60 -24 0Z','#000',.25)+f('M16 6Q34 90 40 184H64V0Z','#fff',.15),thin('M-52 168C-20 178 30 178 58 166',4,B.t)+thin('M2 8L4 178',2,'#000',.25))};
  const sleeve=B.k==='plate'?'url(#gPlate)':B.k==='ninja'?'url(#gTun)':B.k==='chain'?'url(#pChain)':B.k==='robe'?'url(#gTun)':'url(#gShirt)';
  const upArm=far=>part('M-19 -8C-22 12 -20 44 -17 74C-15 86 14 87 17 75C20 48 21 16 18 -8C12 -20 -13 -20 -19 -8Z',sleeve,f('M-24 -20V90H-6C-10 60 -11 20 -8 -20Z','#000',.2)+(far?f('M-30 -30H30V95H-30Z','#3a2010',.22):f('M8 -18Q14 30 9 60L22 60V-18Z','#fff',.4)),
    thin('M-15 8Q-6 14 2 9M-14 58Q0 64 12 57',1.3)+`<path d="M-20 62C-8 70 8 70 20 61L20 78C8 87 -10 87 -20 79Z" fill="${B.k==='robe'?(B.t):'#f7e8c8'}" ${ln}/>`)+
    (B.k==='plate'?`<path d="M-26 -14C-26 -34 26 -34 26 -12C26 6 14 16 0 16C-16 16 -26 6 -26 -14Z" fill="url(#gPlate)" ${ln}/>`+thin('M-18 -6Q0 4 18 -6',1.3,'#fff',.6)+(B.spikes?`<path d="M-6 -30l6 -16l6 16z" fill="#ffd447" ${LN(1.2)}/>`:''):'');
  P.upR={b:[-34,-48,68,144],s:upArm(0)};P.upL={b:[-34,-48,68,144],s:upArm(1)};
  const fore=far=>part('M-13 -8C-15 14 -13 40 -9 62L10 62C13 42 15 16 13 -8C8 -15 -8 -15 -13 -8Z',B.k==='ninja'?'url(#gTun)':'url(#gSkin)',f('M-18 -14V66H-4C-7 40 -7 10 -5 -14Z','#c47a52',.5)+(far?f('M-20 -16H20V70H-20Z','#7a3f20',.22):''),
    `<path d="M-13 38C-4 43 6 43 13 37L12 56C4 60 -5 60 -11 57Z" fill="${B.k==='plate'?'url(#gPlate)':'#6a3f22'}" ${LN(1.8)}/><circle cx="1" cy="48" r="3.6" fill="url(#gBrass)" stroke="${L}" stroke-width="1.1"/>`);
  P.foreR={b:[-26,-22,52,92],s:fore(0)};P.foreL={b:[-26,-22,52,92],s:fore(1)};
  P.fist={b:[-26,-14,56,60],s:part('M-10 -4C-13 6 -13 18 -8 25C-2 30 9 29 13 22C16 14 15 4 11 -3C4 -8 -5 -8 -10 -4Z','url(#gSkin)',f('M-16 -8V30H-4Q-9 12 -5 -8Z','#dd9c74',.55),thin('M-2 27Q-4 20 -1 15M4 28Q2 20 5 15M9 26Q8 19 10 15',1.3)+`<path d="M11 -1C17 3 18 11 12 15C7 17 4 13 6 8Z" fill="#f8d1ab" ${LN(1.7)}/>`)};
  P.open={b:[-26,-14,56,60],s:part('M-9 -4C-12 4 -12 12 -9 18L-11 31C-10 35 -6 35 -5 31L-3 22L-3 37C-2 41 3 41 3 37L4 22L7 35C9 39 13 37 12 33L10 17C13 12 13 4 10 -3C4 -8 -4 -8 -9 -4Z','url(#gSkin)',f('M-16 -8V26H-5Q-8 10 -5 -8Z','#dd9c74',.5),`<path d="M9 1C17 3 22 10 23 17C22 21 18 20 16 17L9 12Z" fill="#f8d1ab" ${LN(1.7)}/>`)};
  P.scarf={b:[-52,-34,104,70],s:part('M-32 -14C-30 -24 28 -26 34 -14C40 0 34 14 18 20C0 26 -26 22 -34 8C-38 0 -36 -8 -32 -14Z','url(#gScarf)',f('M-40 2C-20 22 20 22 40 0V30H-40Z','#8f2a1f',.5)+f('M-28 -18Q4 -8 34 -16L34 -10Q4 -2 -30 -12Z','#ff9a78',.7),thin('M-32 -4C-14 8 18 8 35 -4M-26 10C-8 18 8 18 24 12M-10 -14Q-2 -6 10 -8',1.5)+`<path d="M8 4C18 0 28 4 28 12C27 22 16 26 9 21C3 16 2 8 8 4Z" fill="#d94f38" ${ln}/>`)};
  P.tailA={b:[-26,-12,56,116],s:part('M-9 -6C-12 18 -16 46 -14 84C-6 90 8 90 14 83C12 52 14 18 10 -5Z','url(#gScarf)',f('M-20 -8V96H-4C-8 60 -4 20 -2 -8Z','#8f2a1f',.5),thin('M2 4Q0 40 2 74',1.3)+thin('M-13 76Q0 82 13 75',2.4,'#ffd98a')+thin('M-11 85L-13 94M-4 88L-5 97M4 88L4 97M11 85L13 93',2.2,'#d94f38'))};
  P.neck={b:[-24,-30,48,50],s:part('M-13 -26C-13 -10 -15 2 -20 12H20C15 2 14 -10 14 -26Z','url(#gSkin)',f('M-20 -30H20V-6Q4 2 -16 -12Z','#d08e66',.8),'')};
  return P;}

/* ---------- head: 3/4 view facing right, several faces ---------- */
const FACE='M-24 -32C-20 -16 -4 -4 12 -3C24 -3 33 -14 37 -28C39 -35 38 -42 40 -50C44 -72 34 -94 4 -96C-26 -96 -42 -80 -40 -54C-39 -42 -32 -36 -24 -32Z';
const eye=(m)=>{const E=(x,w,h,far)=>{const y=-45;
  if(m==='happy')return thin(`M${x-w} ${y+3}Q${x} ${y-9} ${x+w} ${y+3}`,3.4,'#33190f');
  if(m==='shut')return thin(`M${x-w} ${y+1}Q${x} ${y+7} ${x+w} ${y}`,3,'#33190f');
  if(m==='ouch')return thin(`M${x-w} ${y-4}L${x+w*.6} ${y}L${x-w} ${y+4}`,3,'#33190f');
  const dy=m==='down'?3:0,dx=m==='fierce'?3:2.2,id='e'+(++n),H=m==='wide'?h+2:m==='fierce'?h-2.5:h;
  const o=`M${x-w} ${y-1}C${x-w*.8} ${y-H*.85} ${x+w*.7} ${y-H*.95} ${x+w} ${y-2}C${x+w} ${y+H*.55} ${x+w*.45} ${y+H*.82} ${x} ${y+H*.82}C${x-w*.55} ${y+H*.82} ${x-w} ${y+H*.4} ${x-w} ${y-1}Z`;
  return `<clipPath id="${id}"><path d="${o}"/></clipPath><path d="${o}" fill="#fffdf8"/><g clip-path="url(#${id})"><ellipse cx="${x+dx}" cy="${y+dy}" rx="${w*.72}" ry="${H*.88}" fill="url(#gIris)" stroke="#1d3a33" stroke-width="1.4"/><ellipse cx="${x+dx}" cy="${y+dy-1}" rx="${w*.32}" ry="${H*.42}" fill="#14241f"/><path d="M${x-w} ${y-H}H${x+w}V${y-H*.35}Q${x} ${y-H*.55} ${x-w} ${y-H*.3}Z" fill="#6f5a55" opacity=".45"/><circle cx="${x+dx-w*.26}" cy="${y+dy-H*.36}" r="${far?1.7:2.5}" fill="#fff"/><circle cx="${x+dx+w*.28}" cy="${y+dy+H*.4}" r="${far?1:1.4}" fill="#fff" opacity=".85"/></g>`+
   `<path d="M${x-w-1.6} ${y+.5}C${x-w*.8} ${y-H*1.02} ${x+w*.7} ${y-H*1.12} ${x+w+1.4} ${y-2.5}C${x+w*.6} ${y-H*.8} ${x-w*.6} ${y-H*.76} ${x-w-1.6} ${y+.5}Z" fill="#33190f"/>`};
  return E(4,9.2,11.5,0)+E(29,6.2,11,1)};
const brow=m=>({up:['M-6 -66Q4 -72 14 -67','M24 -68Q30 -71 36 -66'],flat:['M-7 -61Q4 -66 14 -61','M24 -61Q30 -65 36 -60'],worry:['M-7 -60Q3 -67 14 -66','M24 -67Q31 -65 36 -59'],firm:['M-7 -66Q4 -64 15 -57','M24 -58Q30 -64 36 -64']}[m]).map((d,i)=>thin(d,i?2.8:3.4,'#4d2a1c')).join('');
const mouth=m=>({smile:thin('M11 -20Q19 -13.5 27 -20.5',2.1,'#8a3d2e'),
  grin:`<path d="M9 -22Q19 -25 29 -22.5Q27 -10 18.5 -9.5Q10.5 -10.5 9 -22Z" fill="#8a2f2a" ${LN(1.7)}/><path d="M10.5 -21.6Q19 -23.6 27.6 -21.8L27 -18.6Q19 -20 11.4 -18.4Z" fill="#fff"/><path d="M13 -13.4Q19 -17.4 25 -13.6Q22 -10 18.5 -10Q15 -10.4 13 -13.4Z" fill="#ef8f80"/>`,
  shout:`<path d="M10 -24Q19 -26 28 -23Q28 -8 19 -7Q10 -8 10 -24Z" fill="#8a2f2a" ${LN(1.7)}/><path d="M11.5 -23Q19 -25 26.6 -22.6L26 -20Q19 -21.6 12 -20Z" fill="#fff"/>`,
  ow:thin('M11 -14Q15 -19 19 -15T27 -16',2.2,'#8a3d2e'),sad:thin('M12 -14Q19 -20 26 -14',2.1,'#8a3d2e')}[m]);
const FC={idle:['open','flat','smile'],blink:['shut','flat','smile'],fight:['fierce','firm','smile'],shout:['fierce','firm','shout'],happy:['happy','up','grin'],hurt:['ouch','worry','ow'],sad:['down','worry','sad']};
function headParts(G){const P={};const hide=['h6','h10'].includes(G.h);
  for(const k in FC){const [e,b,m]=FC[k];P['head_'+k]={b:[-60,-112,120,120],s:part(FACE,'url(#gSkin)',
    f('M-44 -100H46V-68Q20 -60 -8 -66T-44 -52Z','#c9845c',.5)+f('M-44 -60V0H14C-4 -4 -20 -16 -25 -34Z','#e0a07a',.55)+`<ellipse cx="-6" cy="-27" rx="9" ry="5" fill="#ef8a6d" opacity=".42"/><ellipse cx="33" cy="-27" rx="5" ry="4.6" fill="#ef8a6d" opacity=".42"/>`,
    `<path d="M-24 -47C-33 -53 -38 -45 -35 -36C-32 -28 -25 -27 -22 -33Z" fill="#f3c39b" ${LN(1.8)}/>`+thin('M-26 -43Q-32 -44 -30 -35',1.3,'#b9704e')+thin('M23 -35Q27.5 -32 23.5 -29.5',1.8,'#b9704e')+f('M22 -44Q25 -38 24 -35L21 -36Z','#fff3e2',.8)+eye(e)+brow(b)+mouth(m))};}
  /* hair: back mass, then spiky front hair that sits over the face */
  P.hairB={b:[-64,-120,124,130],s:hide?'':part('M-20 -100C-50 -96 -58 -66 -52 -40C-54 -34 -58 -28 -60 -24C-52 -24 -48 -26 -46 -28C-46 -20 -48 -14 -51 -9C-42 -11 -36 -16 -33 -21C-31 -15 -31 -11 -32 -6C-24 -10 -18 -20 -18 -30L10 -60L30 -90Z','url(#gHair)',f('M-62 -60C-50 -40 -40 -30 -16 -24V0H-64Z','#33190f',.5),thin('M-46 -56Q-46 -42 -50 -32M-36 -50Q-36 -34 -42 -22',1.4))};
  const spikes='M-42 -56C-46 -70 -50 -84 -58 -96C-46 -94 -42 -100 -40 -108C-36 -112 -40 -122 -46 -132C-32 -126 -24 -128 -18 -134C-16 -142 -18 -150 -22 -158C-10 -150 -2 -146 6 -148C10 -154 12 -162 10 -170C20 -160 26 -150 30 -142C38 -142 46 -146 54 -152C52 -140 48 -130 44 -122C52 -118 58 -114 66 -112C58 -104 50 -98 44 -94C46 -86 44 -74 40 -60C36 -64 32 -70 30 -74C28 -66 24 -60 18 -56C18 -62 18 -68 20 -74C12 -66 6 -60 -2 -56C-2 -62 -1 -68 1 -73C-6 -65 -12 -60 -18 -58C-18 -64 -17 -70 -16 -74C-22 -68 -26 -60 -28 -54C-30 -58 -33 -62 -34 -66C-36 -62 -39 -58 -42 -56Z';
  const bangs='M-40 -84C-42 -70 -41 -58 -36 -44C-31 -48 -29 -53 -28 -58C-26 -50 -24 -44 -21 -40C-18 -48 -17 -56 -16 -66C-12 -60 -8 -57 -2 -55C-3 -62 -2 -68 1 -73C6 -65 12 -60 19 -57C18 -64 19 -69 21 -74C25 -66 31 -61 39 -58C41 -66 41 -76 38 -86Z';
  const capped=['h1','h2','h3','h5','h7','h9'].includes(G.h);
  let hat=hide?'':capped?part(bangs,'url(#gHair)',f('M-44 -92H44V-76Q0 -70 -44 -74Z','#33190f',.6),thin('M-34 -72Q-34 -62 -35 -54M-20 -74Q-21 -62 -22 -52M4 -76Q8 -68 13 -63M25 -78Q29 -70 34 -65',1.3)):part(spikes,'url(#gHair)',f('M-60 -100H70V-84Q0 -70 -60 -86Z','#33190f',.35)+f('M-10 -170Q20 -150 20 -96L70 -96V-170Z','#a06a44',.35),
    thin('M-30 -118Q-22 -104 -26 -88M-6 -138Q2 -116 -2 -96M18 -140Q22 -120 22 -100M40 -120Q36 -104 34 -90',1.4)+thin('M-14 -128Q-8 -116 -10 -104M8 -146Q14 -130 12 -116',2.4,'#b9794c',.85));
  hat+=helmet(G.h);P.hat={b:[-100,-200,210,180],s:hat};return P;}

function helmet(h){
  switch(h){
    case 'h1':return part('M-44 -88C-46 -126 -18 -140 6 -140C34 -140 50 -122 46 -88C20 -96 -20 -96 -44 -88Z','url(#gRed)',f('M-50 -140V-84H-28C-30 -110 -24 -130 -14 -140Z','#000',.25),thin('M2 -140V-92',1.4,'#000',.3))+part('M20 -92C40 -96 66 -92 78 -84C70 -76 46 -78 22 -82Z','#b52a22','',thin('M24 -88Q50 -90 74 -84',1,'#fff',.4))+`<circle cx="2" cy="-140" r="5" fill="#b52a22" ${LN(1.4)}/>`;
    case 'h2':return part('M-46 -72C-50 -120 -24 -146 4 -146C34 -146 52 -120 48 -72C40 -84 30 -90 4 -92C-22 -90 -36 -84 -46 -72Z','url(#gSteel)',f('M-52 -146V-70H-30C-34 -100 -30 -130 -16 -146Z','#000',.2),thin('M2 -146V-92',2.4,'#5d6875')+thin('M-40 -82C-20 -94 26 -94 44 -82',1.6,'#fff',.6))+`<path d="M8 -92h8v40h-8z" fill="url(#gSteel)" ${LN(1.4)}/>`;
    case 'h3':return part('M-86 -78C-60 -96 60 -98 92 -78C80 -70 50 -74 0 -76C-40 -76 -70 -70 -86 -78Z','url(#gPurple)','','')+part('M-40 -84C-30 -120 -10 -150 10 -176C20 -186 34 -192 48 -186C30 -180 26 -160 30 -130C34 -110 40 -96 42 -84C10 -92 -20 -92 -40 -84Z','url(#gPurple)',f('M-50 -190V-80H-20C-14 -120 -4 -160 10 -190Z','#000',.25),
        `<path d="M-6 -126l4 9l10 1l-8 6l3 10l-9 -6l-9 6l3 -10l-8 -6l10 -1z" fill="#ffd447" ${LN(1.2)}/>`+thin('M-38 -88C-10 -96 20 -96 42 -88',3,'#ffd447'));
    case 'h4':return part('M-40 -88L-44 -124L-26 -106L-14 -134L0 -108L14 -134L28 -106L46 -124L42 -88C20 -96 -20 -96 -40 -88Z','url(#gGold)',f('M-50 -140V-84H-30V-140Z','#000',.2),
        `<circle cx="1" cy="-98" r="5" fill="#ff3b5c" ${LN(1.3)}/><circle cx="-24" cy="-96" r="3.5" fill="#2f7fe0" ${LN(1.1)}/><circle cx="26" cy="-96" r="3.5" fill="#2f7fe0" ${LN(1.1)}/>`);
    case 'h5':return part('M-46 -72C-50 -120 -24 -146 4 -146C34 -146 52 -120 48 -72C30 -88 -26 -88 -46 -72Z','url(#gWood)',f('M-52 -146V-70H-30C-34 -100 -30 -130 -16 -146Z','#000',.25),thin('M-40 -84C-20 -96 26 -96 44 -84',3,'#c9a86a'))+
        `<path d="M-40 -112C-60 -116 -74 -136 -72 -160C-62 -142 -52 -132 -36 -126Z" fill="#f6f1e2" ${LN(1.6)}/><path d="M42 -112C62 -116 76 -136 74 -160C64 -142 54 -132 38 -126Z" fill="#f6f1e2" ${LN(1.6)}/>`;
    case 'h6':return part('M-48 -30C-52 -100 -36 -150 4 -150C42 -150 56 -100 52 -30C30 -24 -26 -24 -48 -30Z','url(#gSteel)',f('M-56 -150V-20H-30C-36 -60 -34 -120 -16 -150Z','#000',.22)+f('M20 -146Q40 -100 36 -30H60V-146Z','#fff',.25),
        `<path d="M-18 -62H44V-52H-18Z" fill="#1d1638"/>`+thin('M-18 -40H44M-18 -32H44',1.4,'#5d6875')+thin('M2 -150V-66',2,'#5d6875'))+`<path d="M-10 -150C-20 -170 -6 -190 14 -196C4 -180 8 -164 14 -150Z" fill="url(#gRed)" ${LN(1.6)}/>`;
    case 'h7':return part('M-46 -66C-50 -120 -24 -148 4 -148C34 -148 54 -120 48 -66C30 -84 -26 -84 -46 -66Z','url(#gRed)',f('M-52 -150V-64H-30C-34 -100 -30 -130 -16 -150Z','#000',.3),
        `<path d="M-30 -96L-50 -104L-34 -84Z" fill="url(#gRed)" ${LN(1.4)}/>`+`<circle cx="8" cy="-96" r="5" fill="#4fb3ff" ${LN(1.2)}/>`)+`<path d="M-24 -134C-36 -160 -30 -184 -16 -196C-18 -176 -12 -156 -6 -142Z" fill="url(#gGold)" ${LN(1.6)}/><path d="M24 -136C30 -162 46 -180 60 -186C52 -170 46 -152 38 -138Z" fill="url(#gGold)" ${LN(1.6)}/>`;
    case 'h8':return part('M-44 -92C-30 -104 30 -104 44 -92L42 -78C24 -88 -24 -88 -42 -78Z','url(#gRed)','',[-24,0,24].map(x=>`<circle cx="${x}" cy="-90" r="2" fill="#fff"/>`).join(''))+`<path d="M-42 -86C-60 -82 -70 -70 -66 -56C-58 -66 -50 -72 -40 -78Z" fill="url(#gRed)" ${LN(1.5)}/>`;
    case 'h9':return part('M-86 -78C-60 -98 60 -100 90 -80C80 -70 46 -76 0 -78C-40 -78 -70 -70 -86 -78Z','url(#gGreen)','','')+part('M-40 -84C-42 -114 -30 -132 -6 -134C22 -136 40 -120 40 -84C14 -92 -20 -92 -40 -84Z','url(#gGreen)',f('M-48 -140V-80H-26C-30 -100 -26 -120 -14 -136Z','#000',.25),thin('M-40 -88C-10 -96 20 -96 40 -88',3,'#c23f2c'))+
        `<path d="M14 -94C30 -120 50 -150 72 -170C62 -146 46 -118 24 -92Z" fill="#ffffff" ${LN(1.6)}/>`+thin('M20 -96C36 -120 54 -146 68 -164',1,'#b9c4d0');
    case 'h10':return part('M-50 -20C-56 -96 -38 -150 4 -150C44 -150 58 -96 52 -20C30 -14 -28 -14 -50 -20Z','#2f3545',f('M-56 -150V-20H-32C-38 -70 -34 -120 -16 -150Z','#000',.3)+f('M-20 -68H44V-36H-20Z','url(#gSkin)'),
        thin('M-20 -68H44',2.2)+thin('M-20 -36H44',2.2))+eye('fierce')+brow('firm')+`<path d="M-48 -64C-66 -60 -80 -70 -84 -84C-70 -78 -58 -76 -46 -78Z" fill="#c23f2c" ${LN(1.5)}/>`;
    case 'h11':return [...Array(9)].map((_,i)=>{const a=(-80+i*20)*Math.PI/180,x=Math.sin(a)*58+2,y=-92-Math.cos(a)*56;return `<path d="M${2+Math.sin(a)*40} ${-92-Math.cos(a)*38}L${x-6*Math.cos(a)} ${y-6*Math.sin(a)}L${x+Math.sin(a)*14} ${y-Math.cos(a)*14}L${x+6*Math.cos(a)} ${y+6*Math.sin(a)}Z" fill="#ffb02e" ${LN(1.3)}/>`}).join('')+
        part('M-40 -88C-40 -104 44 -104 44 -88L42 -78C20 -86 -18 -86 -38 -78Z','url(#gGold)','',`<circle cx="2" cy="-92" r="6" fill="#ff7a2f" ${LN(1.2)}/>`);
  }return '';}

/* ---------- weapons (grip at the origin, blade up the -y axis) ---------- */
function weaponPart(w){const hilt=(g,c)=>`<rect x="-5" y="-4" width="10" height="34" rx="4" fill="${c||'url(#gWood)'}" ${LN(1.6)}/>`+thin('M-5 6H5M-5 14H5M-5 22H5',1,'#000',.35)+`<circle cx="0" cy="34" r="7" fill="${g}" ${LN(1.6)}/><path d="M-26 -10H26C28 -6 26 -2 22 -2H-22C-26 -2 -28 -6 -26 -10Z" fill="${g}" ${LN(1.6)}/>`;
  const blade=(len,w,fill,core,glow)=>`${glow?`<path d="M-${w+6} -8L-${w+6} -${len*.7}Q0 -${len+16} ${w+6} -${len*.7}L${w+6} -8Z" fill="${glow}" opacity=".35"/>`:''}<path d="M-${w} -8L-${w} -${len*.72}Q-${w*.4} -${len*.9} 0 -${len}Q${w*.4} -${len*.9} ${w} -${len*.72}L${w} -8Z" fill="${fill}" ${LN(1.8)}/>`+
    `<path d="M-${w*.18} -12L-${w*.18} -${len*.82}L0 -${len*.92}" fill="none" stroke="${core}" stroke-width="${w*.5}" stroke-linecap="round" opacity=".8"/>`+thin(`M${w*.45} -14L${w*.45} -${len*.7}`,1.4,'#fff',.8);
  const pole=(len,c)=>`<rect x="-4.5" y="-${len}" width="9" height="${len+50}" rx="4" fill="${c||'url(#gWood)'}" ${LN(1.6)}/>`+thin(`M1 -${len-8}V40`,1.2,'#fff',.3);
  switch(w){
    case 'w1':return blade(120,9,'url(#gWood)','#a06a3a')+hilt('#8a5a2b');
    case 'w2':return `<circle cx="10" cy="-6" r="30" fill="#fff" ${LN(2)}/>`+`<path d="M10 -22l8 6l-3 10h-10l-3 -10z" fill="#2b2135"/>`+thin('M10 -22V-36M18 -16L32 -20M15 -6L26 6M5 -6L-6 6M2 -16L-12 -20',1.4,'#2b2135');
    case 'w3':return blade(150,10,'url(#gSteel)','#c9d3dc')+hilt('url(#gBrass)');
    case 'w4':return pole(150)+`<path d="M-16 -150C-20 -178 20 -178 16 -150" fill="none" stroke="url(#gBrass)" stroke-width="5"/><circle cx="0" cy="-168" r="14" fill="#7fd8ff" ${LN(1.8)}/><circle cx="-4" cy="-172" r="4" fill="#fff"/>`;
    case 'w5':return blade(160,11,'url(#gFire)','#fff3a0','#ff7a2f')+hilt('#34495e','#2b2135');
    case 'w6':return pole(190)+`<path d="M-9 -186L0 -224L9 -186Z" fill="url(#gSteel)" ${LN(1.6)}/><path d="M-12 -186H12" stroke="#c23f2c" stroke-width="6"/>`;
    case 'w7':return pole(150)+`<path d="M4 -150C36 -170 48 -140 46 -116C40 -126 22 -126 4 -118Z" fill="url(#gSteel)" ${LN(1.8)}/><path d="M-4 -150C-36 -170 -48 -140 -46 -116C-40 -126 -22 -126 -4 -118Z" fill="url(#gSteel)" ${LN(1.8)}/>`;
    case 'w8':return pole(120)+`<rect x="-30" y="-160" width="60" height="40" rx="8" fill="#62748c" ${LN(2)}/><path d="M-30 -146H30" stroke="#ffd447" stroke-width="5"/><path d="M-4 -150l8 -8l-4 8h6l-10 12l4 -10h-6z" fill="#ffd447" ${LN(1)}/>`;
    case 'w9':return blade(170,12,'url(#gIce)','#ffffff','#9fe3ff')+hilt('url(#gGold)','#2f7fe0');
    case 'w10':return blade(80,8,'url(#gSteel)','#c9d3dc')+hilt('#5d6875','#6a3f22');
    case 'w11':return `<path d="M0 -130C40 -100 40 60 0 90" fill="none" stroke="url(#gWood)" stroke-width="9" stroke-linecap="round"/><path d="M0 -130C40 -100 40 60 0 90" fill="none" ${LN(1.4)}/><path d="M0 -130V90" stroke="#f3e6c8" stroke-width="1.6"/>`;
    case 'w12':return blade(150,10,'url(#gIce)','#ffffff','#bff0ff')+hilt('#3f8fd0','#2f5f9a');
    case 'w13':return pole(220,'url(#gSteel)')+`<path d="M-12 -216L0 -270L12 -216Z" fill="url(#gSteel)" ${LN(1.6)}/><path d="M4 -200L40 -192L4 -180Z" fill="#c23f2c" ${LN(1.2)}/>`;
    case 'w14':return blade(160,11,'url(#gBolt)','#fffbe0','#fff38a')+hilt('#6a4fd0','#34495e')+thin('M-6 -60l10 -10l-8 -6l10 -12',2,'#fff');
    case 'w15':return pole(100)+`<path d="M0 -150l9 18l20 3l-14 14l3 20l-18 -9l-18 9l3 -20l-14 -14l20 -3z" fill="url(#gGold)" ${LN(1.8)}/><circle cx="0" cy="-122" r="4" fill="#fff"/>`;
  }return '';}
function shieldPart(s){
  const kite=(fill,inner)=>`<path d="M-30 -40H30V0C30 24 14 40 0 50C-14 40 -30 24 -30 0Z" fill="${fill}" ${LN(2)}/>${inner||''}`+thin('M-24 -34H24',1.4,'#fff',.5);
  switch(s){
    case 's1':return `<circle cx="0" cy="0" r="34" fill="url(#gWood)" ${LN(2)}/>`+thin('M-24 -24L24 24M-24 24L24 -24',1.2,'#6a3f22',.5)+`<circle cx="0" cy="0" r="9" fill="url(#gSteel)" ${LN(1.4)}/>`;
    case 's2':return kite('url(#gSteel)',thin('M0 -38V46',3,'#8f9cab'));
    case 's3':return kite('#2f7fe0',`<path d="M0 -26l7 14l15 2l-11 10l3 15l-14 -7l-14 7l3 -15l-11 -10l15 -2z" fill="#ffd447" ${LN(1.4)}/>`);
    case 's4':return `<rect x="-32" y="-52" width="64" height="104" rx="8" fill="url(#gPlate)" ${LN(2)}/>`+thin('M-26 -30H26M-26 30H26',3,'#ffd447');
    case 's5':return kite('url(#gRed)',`<path d="M0 -24C14 -16 18 2 6 12C14 2 4 -8 0 -4C-4 -8 -14 2 -6 12C-18 2 -14 -16 0 -24Z" fill="#ffd447" ${LN(1.3)}/>`);
    case 's6':return `<circle cx="0" cy="0" r="24" fill="url(#gSteel)" ${LN(2)}/><circle cx="0" cy="0" r="7" fill="url(#gBrass)" ${LN(1.3)}/>`;
    case 's7':return kite('url(#gIce)',`<path d="M-16 -26L8 -26L-8 30Z" fill="#fff" opacity=".6"/>`);
  }return '';}
/* ---------- back gear ---------- */
function backPart(k){
  switch(k){
    case 'k1':case 'k3':{const g=k==='k1'?'url(#gCape)':'url(#gRoyal)';return part('M-30 -140C-56 -90 -70 10 -60 120C-30 132 20 128 42 116C40 20 30 -80 20 -140Z',g,f('M-70 -140V130H-40C-50 40 -46 -60 -30 -140Z','#000',.3),
      thin('M-40 -60Q-46 40 -40 120M-6 -100Q-8 20 -6 124',1.3,'#000',.3)+(k==='k3'?thin('M-58 118C-30 130 20 126 42 114',4,'#ffd447'):''));}
    case 'k2':case 'k4':{const fl=k==='k2'?'#ffffff':'url(#gRed)';return `<path d="M-10 -120C-60 -170 -120 -160 -140 -130C-110 -128 -100 -116 -96 -100C-80 -102 -70 -92 -66 -80C-50 -84 -36 -76 -30 -64Z" fill="${fl}" ${LN(1.8)}/>`+thin('M-20 -110C-60 -140 -100 -142 -130 -132M-30 -94C-60 -114 -80 -110 -96 -104',1.2,k==='k2'?'#b9c4d0':'#5e1a1a');}
    case 'k5':return `<g transform="rotate(-24 -30 -60)"><rect x="-46" y="-130" width="28" height="110" rx="8" fill="url(#gWood)" ${LN(1.8)}/>`+[-40,-32,-24].map(x=>`<path d="M${x} -130V-162" stroke="#8a5a2b" stroke-width="3"/><path d="M${x-5} -160l5 -12l5 12z" fill="#e2453f" ${LN(1)}/>`).join('')+`</g>`;
    case 'k6':return part('M-56 -112C-68 -76 -68 -28 -60 -6C-54 6 0 8 12 0C20 -28 20 -84 10 -108C-6 -120 -40 -122 -56 -112Z','url(#gWood)',f('M-74 -120V10H-46C-52 -30 -52 -80 -44 -120Z','#3a2010',.45),
      `<path d="M-60 -104C-48 -116 -4 -116 10 -104C16 -86 16 -70 14 -58C-6 -48 -46 -50 -64 -62C-65 -78 -64 -92 -60 -104Z" fill="#b87b48" ${ln}/><rect x="-30" y="-64" width="12" height="10" rx="2" fill="url(#gBrass)" ${LN(1.3)}/>`);
  }return '';}

/* ---------- mounts, side view facing right; joint for legs at the hips ---------- */
function mountParts(m){const M=MOUNT[m];if(!M)return {};const P={},c=M.c,d=shade(c,-.3),li=shade(c,.25),g=`<defs>${lg('gM'+m,li,d)}</defs>`,fill=`url(#gM${m})`;
  const legPath=M.bird||M.dino?'M-14 -8C-20 20 -14 44 -6 60C-8 74 -8 86 -8 96L10 96C10 84 10 72 12 58C20 36 20 12 14 -8Z':'M-18 -10C-22 22 -14 42 -9 60C-7 72 -9 84 -10 90L12 90C11 82 9 72 11 60C17 38 20 16 16 -10Z';
  const foot=M.bird||M.dino?`<path d="M-14 92L26 100L24 108H-16Z" fill="${M.dino?d:'#ffb347'}" ${LN(1.6)}/>`:`<path d="M-12 88H14L16 104H-14Z" fill="#3a2a24" ${LN(1.6)}/>`;
  const horse=!(M.bird||M.dino||M.trike||M.wolf);
  P.mleg={b:[-30,-14,70,130],s:g+(horse?part('M-13 -10C-18 12 -12 34 -8 50C-6 60 -7 72 -7 82L-9 90H12L11 82C11 72 10 62 12 50C17 32 18 12 12 -10Z',fill,f('M-20 -12V96H-4C-6 60 -5 20 -2 -12Z','#000',.25)+f('M4 -12Q14 20 8 46H20V-12Z','#fff',.18),thin('M-8 50Q2 54 11 50',1.2,'#000',.3))+
      `<path d="M-10 78C-14 84 -14 88 -12 92H14C16 88 15 84 11 78Z" fill="${M.m}" opacity=".85"/><path d="M-11 88H13L15 100H-13Z" fill="#3a2a24" ${LN(1.6)}/>`:part(legPath,M.bird?'#ffb347':fill,f('M-20 -10V100H-4C-6 60 -6 20 -4 -10Z','#000',.25),'')+foot)};
  const W=M.bird?110:M.dino?120:150,H=M.bird?70:M.dino?70:78;
  let body;
  if(horse)body=g+part('M-70 -18C-80 -40 -58 -50 -36 -44C-8 -38 22 -46 46 -44C66 -42 78 -28 76 -6C74 12 62 28 44 30C18 32 -22 32 -48 28C-66 25 -76 8 -70 -18Z',fill,
      f('M-90 4C-40 30 40 30 90 2V50H-90Z','#000',.2)+f('M-40 -52Q0 -36 50 -50V-60H-40Z','#fff',.22)+f('M40 -46C64 -40 76 -24 72 0L90 0V-50Z','#fff',.12),
      thin('M-58 -6Q-50 14 -34 22M30 22Q46 14 54 -4',1.2,'#000',.28)+thin('M-20 18Q0 24 20 18',1.2,'#000',.25));
  else body=g+part(`M-${W*.5} -${H*.4}C-${W*.6} ${H*.1} -${W*.45} ${H*.5} -${W*.2} ${H*.52}H${W*.25}C${W*.55} ${H*.5} ${W*.62} 0 ${W*.48} -${H*.42}C${W*.3} -${H*.62} -${W*.3} -${H*.62} -${W*.5} -${H*.4}Z`,fill,
    f(`M-${W} 0H${W}V${H}H-${W}Z`,'#000',.18)+f(`M-${W*.4} -${H*.6}Q0 -${H*.4} ${W*.4} -${H*.62}V-${H}H-${W*.4}Z`,'#fff',.2),thin(`M-${W*.3} ${H*.2}Q0 ${H*.36} ${W*.3} ${H*.18}`,1.3,'#000',.3));
  if(M.hump)body+=part(`M-${W*.32} -${H*.5}C-${W*.3} -${H*1.2} -${W*.05} -${H*1.2} -${W*.02} -${H*.55}Z`,fill,'','')+part(`M${W*.04} -${H*.55}C${W*.06} -${H*1.1} ${W*.3} -${H*1.1} ${W*.32} -${H*.5}Z`,fill,'','');
  if(M.armor)body+=`<path d="M-${W*.45} -${H*.46}C-${W*.2} -${H*.7} ${W*.2} -${H*.7} ${W*.45} -${H*.46}L${W*.4} ${H*.1}H-${W*.4}Z" fill="url(#gSteel)" opacity=".92" ${LN(1.6)}/>`+thin(`M-${W*.4} -${H*.1}H${W*.4}`,2.4,'#ffd447');
  if(M.bird)body+=`<path d="M-${W*.1} -${H*.3}C-${W*.5} -${H*.6} -${W*.8} -${H*.3} -${W*.7} ${H*.1}C-${W*.4} ${H*.1} -${W*.2} 0 -${W*.1} -${H*.3}Z" fill="${M.m}" ${LN(1.6)}/>`;
  if(M.trike)body+=[0,1,2].map(i=>`<path d="M${-W*.3+i*W*.25} -${H*.55}l${W*.06} -${H*.3}l${W*.06} ${H*.3}z" fill="${M.m}" ${LN(1.4)}/>`).join('');
  /* saddle with a blanket */
  body+=`<path d="M-34 -44C-30 -8 26 -8 30 -44Z" fill="#2f5f9a" ${LN(1.5)}/>`+thin('M-32 -30Q0 -14 28 -30',2,'#ffd447')+`<path d="M-26 -48C-16 -58 16 -58 26 -48L22 -38C10 -44 -10 -44 -22 -38Z" fill="#8e2b2b" ${LN(1.6)}/>`+thin('M2 -40V-12',2,'#3a2a24')+`<rect x="-3" y="-14" width="10" height="7" rx="2" fill="url(#gBrass)" ${LN(1)}/>`;
  P.mbody={b:[-W*0.9,-H*1.4,W*1.8,H*2.2],s:body};
  let head;
  if(M.bird)head=part('M-8 10C-10 -30 -6 -70 0 -96C10 -100 18 -96 20 -88C16 -60 14 -20 12 10Z','#f3c9a0',f('M-14 -100V12H-2C-4 -30 -2 -70 4 -100Z','#000',.2),'')+part('M-6 -96C-8 -116 8 -124 22 -118C30 -112 30 -100 22 -94C14 -90 0 -88 -6 -96Z','#f3c9a0','','')+`<path d="M22 -112L46 -106L22 -100Z" fill="#ffb347" ${LN(1.5)}/><circle cx="12" cy="-110" r="4" fill="#1d1638"/><circle cx="11" cy="-111" r="1.4" fill="#fff"/>`;
  else if(M.dino||M.trike)head=part('M-14 10C-16 -20 -10 -40 4 -52C24 -60 60 -58 70 -44C76 -32 66 -20 50 -20C34 -20 22 -14 16 10Z',fill,f('M-20 -60V12H0C-4 -16 -2 -40 10 -60Z','#000',.2),
      thin('M30 -26Q50 -24 66 -32',1.6)+`<circle cx="30" cy="-44" r="5" fill="#fff" ${LN(1.2)}/><circle cx="32" cy="-44" r="2.6" fill="#1d1638"/>`+(M.trike?`<path d="M-6 -52C-30 -70 -26 -96 4 -92C20 -86 16 -64 10 -52Z" fill="${M.m}" ${LN(1.6)}/><path d="M18 -54L30 -80L28 -52Z" fill="#f3e6c8" ${LN(1.3)}/><path d="M60 -40L78 -50L66 -32Z" fill="#f3e6c8" ${LN(1.3)}/>`:`<path d="M40 -22l4 6l4 -6l4 6l4 -6" fill="#fff" ${LN(1)}/>`));
  else if(M.wolf)head=part('M-16 10C-18 -20 -10 -46 6 -56C26 -64 56 -58 70 -46C76 -38 70 -30 58 -30C44 -30 30 -24 20 10Z',fill,f('M-24 -80V12H-2C-6 -24 -4 -54 8 -80Z','#000',.2),
      thin('M40 -34Q56 -34 68 -40',1.5)+`<circle cx="30" cy="-46" r="5" fill="#fff" ${LN(1.2)}/><circle cx="32" cy="-46" r="2.6" fill="#1d1638"/><circle cx="31" cy="-47" r="1" fill="#fff"/><path d="M0 -52L4 -76L16 -56Z" fill="${d}" ${LN(1.4)}/><path d="M12 -56L20 -78L28 -58Z" fill="${c}" ${LN(1.4)}/><circle cx="70" cy="-42" r="3.4" fill="#1d1638"/>`);
  else{const lng=M.hump?1.25:1;head=
      /* neck rising in an arch, then a long head with a soft muzzle */
      part(`M-18 14C-16 -14 -4 ${-46*lng} 16 ${-70*lng}C24 ${-80*lng} 40 ${-84*lng} 52 ${-80*lng}C62 ${-76*lng} 74 ${-62*lng} 84 ${-46*lng}C90 ${-38*lng} 88 ${-30*lng} 80 ${-28*lng}C72 ${-26*lng} 64 ${-30*lng} 56 ${-36*lng}C46 ${-34*lng} 32 ${-22*lng} 26 14Z`,fill,
        f(`M-26 20C-20 -20 -6 ${-50*lng} 14 ${-80*lng}L-30 ${-90*lng}Z`,'#000',.22)+f(`M30 ${-84*lng}C50 ${-84*lng} 70 ${-70*lng} 88 ${-48*lng}L90 ${-90*lng}Z`,'#fff',.2)+f(`M70 ${-50*lng}C78 ${-40*lng} 90 ${-36*lng} 90 ${-26*lng}L60 ${-20*lng}Z`,shade(c,.3),.7),
        thin(`M64 ${-36*lng}Q72 ${-32*lng} 78 ${-36*lng}`,1.3,'#000',.4)+`<ellipse cx="80" cy="${-40*lng}" rx="3" ry="2" fill="#2b1a14"/>`+
        `<path d="M40 ${-66*lng}C44 ${-70*lng} 52 ${-70*lng} 54 ${-64*lng}C52 ${-60*lng} 44 ${-60*lng} 40 ${-66*lng}Z" fill="#fff" ${LN(1.2)}/><circle cx="48" cy="${-65*lng}" r="2.6" fill="#1d1638"/><circle cx="47" cy="${-66*lng}" r=".9" fill="#fff"/>`)+
      `<path d="M30 ${-78*lng}L30 ${-100*lng}L42 ${-82*lng}Z" fill="${c}" ${LN(1.4)}/>`+
      (M.hump?'':`<path d="M-20 10C-22 -20 -10 -52 12 -74C20 -82 30 -86 38 -84C26 -78 18 -70 14 -60C8 -64 4 -60 6 -52C-2 -52 -6 -46 -4 -38C-10 -36 -12 -28 -10 -20C-16 -16 -18 -4 -14 10Z" fill="${M.m}" ${LN(1.6)}/>`+thin('M-8 -10Q-2 -40 14 -66M-2 0Q4 -30 22 -70',1.1,'#fff',.25))+
      (M.armor?`<path d="M30 -84L66 -76L62 -58L28 -66Z" fill="url(#gSteel)" ${LN(1.4)}/>`+thin('M36 -60Q58 -50 76 -36',2,'#8e2b2b'):'')+
      (horse&&!M.hump?thin('M74 -38Q60 -30 40 -50',1.6,'#3a2a24')+thin('M40 -50Q24 -60 8 -40',1.6,'#3a2a24'):'');}
  P.mhead={b:[-60,-150,170,180],s:g+head};
  P.mtail={b:[-70,-20,90,110],s:g+(M.bird?`<path d="M0 0C-30 -10 -60 0 -64 20C-40 20 -20 16 0 10Z" fill="${M.m}" ${LN(1.6)}/>`:M.dino||M.trike?part('M0 -12C-30 -8 -60 10 -66 30C-40 24 -16 16 0 12Z',fill,'',''):M.wolf?part('M0 -8C-20 -20 -50 -10 -60 10C-40 16 -20 14 0 8Z',fill,f('M-60 0H0V20H-60Z','#fff',.3),''):
     `<path d="M2 -6C-16 6 -30 30 -32 62C-34 84 -24 98 -16 102C-20 86 -16 70 -10 60C-8 76 -2 90 6 94C2 74 4 56 10 40C12 24 10 8 6 -4Z" fill="${M.m}" ${LN(1.6)}/>`+thin('M-4 6Q-20 40 -18 90M2 10Q-6 50 2 86',1.1,'#fff',.25))};
  P._mount={W,H,s:M.s,biped:!!(M.bird||M.dino)};
  return P;}

/* ---------- poses (degrees; + is clockwise). x/y move the whole body; wr turns the weapon in the hand ---------- */
const Z={x:0,y:0,tr:0,hd:0,ar:8,fr:-14,hr:0,al:-8,fl:-22,hl:0,lr:3,sr:4,ll:-7,sl:6,hR:'fist',hL:'fist',f:'idle',sc:0,wa:120};
export const POSE={
  idle:{...Z},
  ready:{...Z,tr:4,hd:2,ar:-30,fr:-70,hr:0,wa:40,al:-30,fl:-50,lr:-18,sr:14,ll:14,sl:10,f:'fight'},
  wind:{...Z,x:-6,tr:-8,hd:-4,ar:150,fr:30,hr:0,wa:-70,al:-50,fl:-40,lr:-12,sr:18,ll:20,sl:16,f:'shout'},
  swing:{...Z,x:24,tr:14,hd:6,ar:-110,fr:-10,hr:0,wa:115,al:30,fl:-20,lr:-34,sr:30,ll:26,sl:10,f:'shout',sc:.6},
  follow:{...Z,x:28,tr:18,hd:8,ar:-60,fr:30,hr:0,wa:160,al:40,fl:-10,lr:-36,sr:34,ll:28,sl:12,f:'fight',sc:.4},
  hurt:{...Z,x:-14,tr:-14,hd:-14,ar:40,fr:-60,wa:-30,al:30,fl:-60,lr:10,sr:20,ll:-20,sl:24,hR:'fist',hL:'open',f:'hurt'},
  cheer:{...Z,y:-4,tr:-5,hd:-8,ar:152,fr:-8,hr:0,wa:5,al:-148,fl:-10,hl:0,lr:4,sr:2,ll:-8,sl:6,hL:'open',f:'happy'},
  down:{...Z,tr:18,hd:14,ar:20,fr:-30,al:14,fl:-36,lr:-46,sr:80,ll:-34,sl:76,f:'sad',wa:140},
  ride:{...Z,lr:-62,sr:70,ll:-56,sl:68,ar:-20,fr:-50,wa:50,al:-14,fl:-40,f:'idle'}};
export const walk=(t,ride)=>{const s=Math.sin(t),kn=a=>Math.max(0,Math.sin(a))*50+6;return ride?{...POSE.ride,hd:Math.sin(2*t)*2,y:-Math.abs(Math.sin(t))*4}:{...Z,tr:4,hd:-2+Math.sin(2*t),ar:s*26+2,fr:-26-Math.max(0,-s)*16,wa:125+s*8,al:-s*26-2,fl:-30-Math.max(0,s)*16,lr:-s*27-4,sr:kn(t+Math.PI*.5+.35),ll:s*27-4,sl:kn(t+Math.PI*1.5+.35),f:'idle',sc:.5};};
export const mix=(a,b,k)=>{const o={};for(const i in b)o[i]=typeof b[i]==='number'?(a[i]??0)+(b[i]-(a[i]??0))*k:(k<.5?a[i]:b[i]);return o};

/* ---------- put it all together ---------- */
export function buildParts(G){n=0;const P=Object.assign(bodyParts(G),headParts(G));
  if(G.w){const s=weaponPart(G.w);if(s)P.weapon={b:[-60,-290,140,360],s};}
  if(G.s){const s=shieldPart(G.s);if(s)P.shield={b:[-40,-60,80,120],s};}
  if(G.k){const s=backPart(G.k);if(s)P.back={b:[-150,-200,220,340],s};}
  if(G.m)Object.assign(P,mountParts(G.m));
  const D=defs(G),M=P._mount;delete P._mount;
  return {P,D,mount:M};}
export function svgOf(B,k,S){const [x,y,w,h]=B.P[k].b;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.ceil(w*S)}" height="${Math.ceil(h*S)}"><defs>${B.D}</defs>${B.P[k].s}</svg>`;}
export async function load(G,S=1.6){const B=buildParts(G),im={};
  await Promise.all(Object.keys(B.P).map(k=>new Promise((r)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);im[k]=c;r();};i.onerror=()=>{console.warn('part',k);r();};
    i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgOf(B,k,S));})));
  if(im.mleg){const c=document.createElement('canvas');c.width=im.mleg.width;c.height=im.mleg.height;const x=c.getContext('2d');x.drawImage(im.mleg,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(20,10,30,.32)';x.fillRect(0,0,c.width,c.height);im.mlegF=c;B.P.mlegF=B.P.mleg;}
  return {P:B.P,im,mount:B.mount,G};}

const TH=118,SH=115,UA=78,FA=60;
/* draw the hero with feet at (0,0) of the context; t is time in seconds */
export function draw(g,p,H,time=0){const P=H.P,im=H.im,R=d=>d*Math.PI/180,put=k=>{if(!im[k])return;const [x,y,w,h]=P[k].b;g.drawImage(im[k],x,y,w,h);};
  const leg=(t,s)=>{g.save();g.rotate(R(t));put('thigh');g.translate(0,TH);g.rotate(R(s));put('shin');g.restore();};
  const foot=(t,s)=>{const a=R(t),b=R(t+s);return TH*Math.cos(a)+SH*Math.cos(b)+22*Math.cos(b);};
  const br=Math.sin(time*2.1)*.9,M=H.mount;
  g.save();
  if(M){/* the mount stands on the ground; the hero sits on its back */
    const sc=M.s*2.1,gait=p.gait||0,legH=96;g.save();g.scale(sc,sc);g.translate(0,-legH-M.H*0.52);
    const lgs=[[-M.W*.32,0],[M.W*.3,1]],swing=i=>Math.sin(gait+i*Math.PI)*28;
    const mleg=(x,i,far)=>{g.save();g.translate(x,M.H*0.3);g.rotate(R(swing(i)));put(far?'mlegF':'mleg');g.restore();};
    if(!M.biped){mleg(lgs[0][0]+10,1,1);mleg(lgs[1][0]+10,0,1);}else mleg(8,1,1);
    g.save();g.translate(-M.W*.48,-M.H*.25);g.rotate(R(Math.sin(time*3)*8));put('mtail');g.restore();
    g.save();g.translate(0,Math.sin(gait*2)*2);put('mbody');g.save();g.translate(M.W*.42,-M.H*.25);g.rotate(R(Math.sin(time*1.5)*3+(gait?Math.sin(gait*2)*4:0)));put('mhead');g.restore();g.restore();
    if(!M.biped){mleg(lgs[0][0],0);mleg(lgs[1][0],1);}else mleg(-6,0);
    g.restore();g.translate(-6,-(legH+M.H*1.0)*sc+30);}
  if(M)p={...p,lr:POSE.ride.lr,sr:POSE.ride.sr,ll:POSE.ride.ll,sl:POSE.ride.sl,x:p.x*0.3,y:0};
  const low=M?0:Math.max(foot(p.lr,p.sr),foot(p.ll,p.sl));
  g.translate(p.x,p.y-low);
  const top=fn=>{g.save();g.rotate(R(p.tr));g.translate(0,br*.5);fn();g.restore();};
  const arm=(x,y,a,fo,h,up,fore,ha,extra)=>{g.save();g.translate(x,y);g.rotate(R(a));g.save();g.translate(0,UA-4);g.rotate(R(fo));g.save();g.translate(0,FA);g.rotate(R(h));if(extra)extra(a+fo+h);put(ha);g.restore();put(fore);g.restore();put(up);g.restore();};
  /* back gear and far side first */
  top(()=>{if(P.back&&(H.G.k==='k2'||H.G.k==='k4')){g.save();g.translate(-10,-10);g.rotate(R(Math.sin(time*3)*6));put('back');g.restore();}});
  top(()=>{arm(30,-118+br*.4,p.al,p.fl,p.hl,'upL','foreL',p.hL);});
  g.save();g.translate(13,0);leg(p.ll,p.sl);g.restore();
  top(()=>{if(P.back&&H.G.k!=='k2'&&H.G.k!=='k4'){g.save();g.translate(H.G.k==='k6'||H.G.k==='k5'?-2:6,-8);g.rotate(R(H.G.k==='k1'||H.G.k==='k3'?6+p.sc*20+Math.sin(time*1.7)*3:0));put('back');g.restore();}});
  g.save();g.translate(-8,0);leg(p.lr,p.sr);g.restore();
  if(P.skirt)top(()=>{g.save();g.translate(0,0);put('skirt');g.restore();});
  top(()=>{put('torso');
    g.save();g.translate(-30,-128);g.rotate(R(26+Math.sin(time*1.7)*5+p.sc*40+p.y*-.6));put('tailA');g.restore();
    g.save();g.translate(2,-140);put('neck');g.restore();
    g.save();g.translate(2,-150+br*.6);g.rotate(R(p.hd));put('hairB');put('head_'+p.f);put('hat');g.restore();
    g.save();g.translate(2,-138+br*.4);put('scarf');g.restore();
    /* shield on the far forearm, drawn in front so it can be seen */
    if(P.shield){g.save();g.translate(30,-118+br*.4);g.rotate(R(p.al));g.translate(0,UA-4);g.rotate(R(p.fl));g.translate(8,FA*0.55);g.rotate(R(-p.al-p.fl-p.tr));put('shield');g.restore();}
    arm(-34,-116+br*.4,p.ar,p.fr,p.hr,'upR','foreR',p.hR,tot=>{if(P.weapon){g.save();g.translate(2,10);g.rotate(R(p.wa-tot-p.tr));g.scale(.85,.85);put('weapon');g.restore();}});});
  g.restore();}
/* how tall the drawing is, from the feet to the top of the hair, in drawing units */
export const HEIGHT=470;
/* drawing units from the ground to the rider's hips when mounted */
export const seatOf=M=>M?(96+M.H*1.0)*M.s*2.1-30:0;

/* ---------- the same doll as one SVG picture, for the 2D game: every bone becomes a nested group.
   Groups with classes pl-legN/pl-legF/pl-armN/pl-armF/pl-mleg have their joint at their own origin, so CSS can swing them. ---------- */
let SALT=0;
export function composeSVG(G,poseName,opt){opt=opt||{};const B=buildParts(G||{}),P=B.P,M=B.mount,p={...POSE[poseName||'idle']};if(M&&(!poseName||poseName==='idle'))Object.assign(p,POSE.ride);
  if(M)Object.assign(p,{lr:POSE.ride.lr,sr:POSE.ride.sr,ll:POSE.ride.ll,sl:POSE.ride.sl,x:0,y:0});
  const put=k=>P[k]?P[k].s:'',T=(x,y,a)=>`<g transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)})${a?` rotate(${(+a).toFixed(1)})`:''}">`,E='</g>',R=d=>d*Math.PI/180;
  const foot=(t,s)=>{const a=R(t),b=R(t+s);return TH*Math.cos(a)+SH*Math.cos(b)+22*Math.cos(b);};
  const leg=(x,t,s,cls)=>T(x,0,0)+`<g class="pl-leg ${cls}">`+T(0,0,t)+put('thigh')+T(0,TH,s)+put('shin')+E+E+E+E;
  const arm=(x,y,a,fo,h,up,fore,ha,cls,extra)=>T(x,y,0)+`<g class="pl-arm ${cls}">`+T(0,0,a)+T(0,UA-4,fo)+T(0,FA,h)+(extra?extra(a+fo+h):'')+put(ha)+E+put(fore)+E+put(up)+E+E+E;
  let o='';
  if(M){const sc=M.s*2.1,legH=96,lgs=[-M.W*.32,M.W*.3];
    const ml=(x,i,far)=>T(x,M.H*0.3,0)+`<g class="pl-mleg ${i?'b':'a'}">`+put(far?'mlegF':'mleg')+E+E;
    o+=`<g transform="scale(${sc})">`+T(0,-legH-M.H*0.52,0)+(M.biped?ml(8,1,1):ml(lgs[0]+10,1,1)+ml(lgs[1]+10,0,1))+T(-M.W*.48,-M.H*.25,6)+put('mtail')+E+put('mbody')+T(M.W*.42,-M.H*.25,0)+put('mhead')+E+(M.biped?ml(-6,0):ml(lgs[0],0)+ml(lgs[1],1))+E+E;
    o+=T(-6,-(legH+M.H*1.0)*sc+30,0);}
  const low=M?0:Math.max(foot(p.lr,p.sr),foot(p.ll,p.sl));
  o+=T(p.x,p.y-low,0);const top=inner=>T(0,0,p.tr)+inner+E;
  if(P.back&&(G.k==='k2'||G.k==='k4'))o+=top(T(-10,-10,0)+put('back')+E);
  o+=top(arm(30,-118,p.al,p.fl,p.hl,'upL','foreL',p.hL,'pl-armF'));
  o+=leg(13,p.ll,p.sl,'pl-legF');
  if(P.back&&G.k!=='k2'&&G.k!=='k4')o+=top(T(G.k==='k6'||G.k==='k5'?-2:6,-8,G.k==='k1'||G.k==='k3'?6+p.sc*20:0)+put('back')+E);
  o+=leg(-8,p.lr,p.sr,'pl-legN');
  if(P.skirt)o+=top(put('skirt'));
  const shield=P.shield?T(30,-118,p.al)+T(0,UA-4,p.fl)+T(8,FA*0.55,-p.al-p.fl-p.tr)+put('shield')+E+E+E:'';
  o+=top(put('torso')+T(-30,-128,26+p.sc*40+p.y*-.6)+put('tailA')+E+T(2,-140,0)+put('neck')+E+T(2,-150,p.hd)+put('hairB')+put('head_'+(opt.face||p.f))+put('hat')+E+T(2,-138,0)+put('scarf')+E+shield+
    arm(-34,-116,p.ar,p.fr,p.hr,'upR','foreR',p.hR,'pl-armN',tot=>P.weapon?T(2,10,p.wa-tot-p.tr)+'<g transform="scale(.85)">'+put('weapon')+E+E:''));
  o+=E;if(M)o+=E;
  const vb=opt.bust?'-82 -590 168 190':M?'-340 -790 680 810':'-175 -650 370 666';
  let svg=`<svg class="hero-svg pd" viewBox="${vb}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${B.D}</defs>`+(opt.bust?'':`<ellipse cx="${M?0:0}" cy="4" rx="${M?240:90}" ry="${M?20:14}" fill="rgba(0,0,0,.22)"/>`)+o+'</svg>';
  /* every id gets its own suffix, so several heroes with different gear can share a page */
  const sfx='_'+(++SALT).toString(36);svg=svg.replace(/id="([^"]+)"/g,(m,a)=>`id="${a}${sfx}"`).replace(/url\(#([^)]+)\)/g,(m,a)=>`url(#${a}${sfx})`);
  return svg;}
