// 對戰畫面引擎：場地、陀螺、粒子、閃電、衝擊波、鏡頭。game.js 只呼叫 FX.*
const FX=(()=>{
const cv=document.getElementById("cv"),g=cv.getContext("2d");
const INK="#1b1430",TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let W=0,H=0,D=1,bg=null,floor=null,venue="ice",low=false,now=0,last=0;
const S={base:0,cx:0,cy:0,R:0,shake:0,flash:0,fc:"#fff",lastF:-9,zoom:1,zx:0,zy:0,dim:0,ts:1,speed:1,lines:0,lc:"#fff",dark:0,rain:0,rainT:0,wind:0,tint:null,ta:0,stop:0};
let P=[],bolts=[],rings=[],words=[],props=[],beast=null,tops=[];
const EL={water:["#1f8ff0","#8fe4ff","#0b4fa8"],fire:["#ff3b1f","#ffd23c","#a81515"],wind:["#25c7b8","#eafffb","#0b7f86"],fox:["#ff7a1c","#ffe45c","#a83a00"],bear:["#4f9a35","#d9f07a","#2b5c1c"],owl:["#5a5fd0","#ffe88a","#2a2d78"],monkey:["#8a4fd0","#ffd23c","#3f2370"],robot:["#8fa0bb","#5ff0ff","#46536b"],chame:["#35b574","#ff8fd0","#1a6b44"],parrot:["#ee3a3a","#ffd23c","#1f55b8"],star:["#ffb81f","#fff7b8","#c24a9a"]};
const V={ice:{sky:["#0b3b66","#2f8fc4","#bdeaff"],fl:["#e9fbff","#8fd4f2","#4aa3d4"],rim:"#1c5f93",rl:"#9df0ff",cr:["#0a2f55","#124a7c"],sp:"#9df0ff"},
 sand:{sky:["#7a2413","#e8702a","#ffd27a"],fl:["#ffe6a8","#efb558","#c57c2a"],rim:"#7d3b16",rl:"#ffd23c",cr:["#4a1610","#6e2616"],sp:"#ffd98a"},
 forest:{sky:["#0d3b2a","#2f8a4f","#d2f5a0"],fl:["#f4d8a0","#d3a05c","#9a6630"],rim:"#5a3a1c",rl:"#b8f06a",cr:["#0d2a1c","#174030"],sp:"#dfffb0"},
 factory:{sky:["#1b1f2b","#4a5468","#f0a050"],fl:["#e6ecf5","#aab5c8","#69748a"],rim:"#3a4152",rl:"#ffb021",cr:["#151823","#252b3a"],sp:"#ffd9a0"},
 garden:{sky:["#3a9be0","#a8e0f8","#fff3c4"],fl:["#e4fab0","#96d660","#4f9a3a"],rim:"#b03f74",rl:"#ffe45c",cr:["#23502f","#33683f"],sp:"#fffbe0"},
 sky:{sky:["#1f66d0","#6cbcff","#eaf7ff"],fl:["#ffffff","#d6ecff","#97c4ee"],rim:"#3a72c4",rl:"#fff27a",cr:["#23539c","#3570c0"],sp:"#ffffff"},
 night:{sky:["#0a0d2e","#1d2466","#4a4fa8"],fl:["#8b90c9","#575c9c","#31356e"],rim:"#1a1d4a",rl:"#ffe88a",cr:["#070920","#10133a"],sp:"#c9ceff"}};
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
const glows={};
const glow=c=>{if(c.length===4)c="#"+[...c.slice(1)].map(q=>q+q).join("");return glows[c]||(glows[c]=(()=>{const k=mk(128,128),x=k.getContext("2d"),a=x.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,"#fff");a.addColorStop(.18,c);a.addColorStop(.45,c+"66");a.addColorStop(1,c+"00");x.fillStyle=a;x.fillRect(0,0,128,128);return k})())};

/* ---------- 場地（只在換場地或改大小時畫一次） ---------- */
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function paint(){
  const v=V[venue],r=rng(venue.length*977+5);bg=mk(W*D,H*D);const x=bg.getContext("2d");x.scale(D,D);
  const top=S.cy-S.R*.42*1.25,hz=Math.max(H*.3,top+S.R*.12);
  let a=x.createLinearGradient(0,0,0,hz);v.sky.forEach((c,i)=>a.addColorStop(i/2,c));x.fillStyle=a;x.fillRect(0,0,W,H);
  if(venue==="night"){x.fillStyle="#fff";for(let i=0;i<110;i++){x.globalAlpha=.3+r()*.7;const q=.7+r()*1.8;x.fillRect(r()*W,r()*hz*.8,q,q)}x.globalAlpha=1;
    x.fillStyle="#ffe88a";x.beginPath();x.arc(W*.8,hz*.32,Math.min(W,H)*.09,0,TAU);x.fill();x.fillStyle="#f2cf5a";x.beginPath();x.arc(W*.79,hz*.29,Math.min(W,H)*.017,0,TAU);x.arc(W*.815,hz*.37,Math.min(W,H)*.024,0,TAU);x.fill()}
  if(venue==="sand"){x.fillStyle="#fff3b0";x.beginPath();x.arc(W*.5,hz*.62,Math.min(W,H)*.15,0,TAU);x.fill();x.globalAlpha=.25;x.beginPath();x.arc(W*.5,hz*.62,Math.min(W,H)*.21,0,TAU);x.fill();x.globalAlpha=1}
  const ridge=(y,h,n,c,sh,hi)=>{const pts=[];for(let i=0;i<=n;i++)pts.push([W*i/n+(r()-.5)*W/n*.5,y-(i%2?h*(.55+r()*.45):h*r()*.25)]);pts[0][0]=-20;pts[n][0]=W+20;
    x.fillStyle=c;x.beginPath();x.moveTo(-20,H);pts.forEach(p=>x.lineTo(...p));x.lineTo(W+20,H);x.fill();
    if(sh)for(let i=1;i<n;i+=2){const p=pts[i],q=pts[i+1];x.fillStyle=sh;x.beginPath();x.moveTo(...p);x.lineTo(...q);x.lineTo(p[0]+(q[0]-p[0])*.15,y);x.fill();if(hi){x.fillStyle=hi;x.beginPath();x.moveTo(...p);x.lineTo(p[0]-h*.13,p[1]+h*.26);x.lineTo(p[0]-h*.02,p[1]+h*.18);x.lineTo(p[0]+h*.05,p[1]+h*.28);x.lineTo(p[0]+h*.13,p[1]+h*.2);x.fill()}}};
  if(venue==="ice"){ridge(hz+10,hz*.6,9,"#5fb4de","#3e93c2","#f2fdff");ridge(hz+16,hz*.36,13,"#2f7fb0","#23699a","#d8f6ff")}
  if(venue==="night"){ridge(hz+10,hz*.55,8,"#2a2f7a","#1d2159","#8f97e8");ridge(hz+16,hz*.32,12,"#171a4a","#10133a")}
  if(venue==="sand"){for(const[y,c,h]of[[0,"#d9702c",.24],[.1,"#b4501d",.16]]){x.fillStyle=c;x.beginPath();x.moveTo(0,H);x.lineTo(0,hz*(.86+y));for(let i=0;i<=W;i+=12)x.lineTo(i,hz*(.9+y)-Math.pow(Math.abs(Math.sin(i/W*5+y*20)),1.6)*hz*h);x.lineTo(W,H);x.fill()}}
  if(venue==="forest"){for(const[q,c1,c2]of[[.86,"#1f6b40","#4a3422"],[1,"#154a30","#35240f"]])for(let i=0;i<9;i++){const X=(i+r()*.8)*W/8.4,w=W*.016*(q+.3),h=hz*(.62+r()*.3)*q;x.fillStyle=c2;x.fillRect(X-w,hz-h,w*2,h+20);x.fillStyle=c1;x.beginPath();for(let k=0;k<6;k++)x.ellipse(X+(r()-.5)*w*7,hz-h+(r()-.5)*hz*.18,w*(3+r()*2),w*(2.4+r()*1.4),0,0,TAU);x.fill()}x.fillStyle="#d8ff9a";for(let i=0;i<34;i++){x.globalAlpha=.3+r()*.6;x.beginPath();x.arc(r()*W,r()*hz,1.5+r()*2.5,0,TAU);x.fill()}x.globalAlpha=1}
  if(venue==="factory"){for(let i=0;i<7;i++){const X=(i+.2+r()*.5)*W/7,w=W*(.03+r()*.035),h=hz*(.4+r()*.45);x.fillStyle=i%2?"#2b3242":"#363f52";x.fillRect(X-w,hz-h,w*2,h+20);x.fillStyle="#ffc060";for(let a=0;a<3;a++)for(let b=0;b<4;b++)if(r()>.35)x.fillRect(X-w*.7+a*w*.55,hz-h+18+b*h*.2,w*.3,h*.09);if(i%2){x.fillStyle="#ffffff2a";for(let k=0;k<4;k++){x.beginPath();x.arc(X+k*w*.5,hz-h-k*w*.8,w*(.5+k*.25),0,TAU);x.fill()}}}for(const[X,Y,R0]of[[W*.12,hz*.42,hz*.2],[W*.88,hz*.36,hz*.24]]){x.fillStyle="#566179";x.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU,q=i%4<2?R0:R0*.8;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.fill();x.fillStyle="#2b3242";x.beginPath();x.arc(X,Y,R0*.35,0,TAU);x.fill()}}
  if(venue==="garden"){x.fillStyle="#fff7c0";x.beginPath();x.arc(W*.16,hz*.3,Math.min(W,H)*.08,0,TAU);x.fill();for(const[c,y,h]of[["#7fcf6a",.9,.3],["#57b050",1.02,.22]]){x.fillStyle=c;x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=12)x.lineTo(i,hz*y-Math.abs(Math.sin(i/W*4+y*9))*hz*h);x.lineTo(W,H);x.fill()}for(let i=0;i<15;i++){const X=(i+r())*W/15,h=hz*(.2+r()*.34),q=Math.min(W,H)*(.018+r()*.016);x.strokeStyle="#2f7a3a";x.lineWidth=q*.3;x.beginPath();x.moveTo(X,hz+10);x.lineTo(X,hz-h);x.stroke();x.fillStyle=["#ff6fa5","#ffd23c","#ffffff","#c08cff","#ff8a4a"][i%5];x.beginPath();for(let k=0;k<6;k++)x.ellipse(X+Math.cos(k/6*TAU)*q,hz-h+Math.sin(k/6*TAU)*q,q*.7,q*.7,0,0,TAU);x.fill();x.fillStyle="#ffb021";x.beginPath();x.arc(X,hz-h,q*.6,0,TAU);x.fill()}}
  if(venue==="sky"){const cl=(X,Y,q,a)=>{x.globalAlpha=a;x.fillStyle="#fff";x.beginPath();x.ellipse(X,Y,q*2,q*.7,0,0,TAU);x.ellipse(X-q*.8,Y-q*.4,q*.8,q*.7,0,0,TAU);x.ellipse(X+q*.3,Y-q*.7,q,q*.9,0,0,TAU);x.fill();x.globalAlpha=1};for(let i=0;i<16;i++)cl(r()*W,hz*(.1+r()*.95),hz*(.05+r()*.11),.45+r()*.5);["#ff5a5a","#ffb03a","#ffe45c","#5fd07a","#4aa8ff","#a878ff"].forEach((c,i)=>{x.strokeStyle=c;x.globalAlpha=.7;x.lineWidth=hz*.035;x.beginPath();x.arc(W*.5,hz*1.5,hz*(1.35-i*.035),Math.PI,TAU);x.stroke()});x.globalAlpha=1}
  // 觀眾席：一排排的動物頭
  const cy0=hz;x.fillStyle=v.cr[0];x.fillRect(0,cy0,W,H);
  const ears=[0,1,2,3];for(let row=0;row<5;row++){const sz=(11+row*3.4)*Math.min(1.5,Math.max(.8,W/900)),y=cy0+row*sz*1.15;x.fillStyle=row%2?v.cr[0]:v.cr[1];x.fillRect(0,y+sz*.4,W,H);
    for(let i=-1;i<W/(sz*2.1)+1;i++){const X=(i+(row%2)/2)*sz*2.1+(r()-.5)*sz*.4,Y=y+(r()-.5)*sz*.3,k=ears[Math.floor(r()*4)];x.fillStyle=["#f4a259","#e76f6f","#8bc6ec","#f7e08a","#b98cd9","#8fd694","#d9d2c5"][Math.floor(r()*7)];x.globalAlpha=venue==="night"?.34+row*.07:.5+row*.09;
      x.beginPath();x.arc(X,Y,sz*.72,0,TAU);if(k===0){x.arc(X-sz*.55,Y-sz*.55,sz*.3,0,TAU);x.arc(X+sz*.55,Y-sz*.55,sz*.3,0,TAU)}x.fill();
      if(k===1){x.beginPath();x.moveTo(X-sz*.7,Y-sz*.2);x.lineTo(X-sz*.6,Y-sz*1.15);x.lineTo(X-sz*.05,Y-sz*.6);x.moveTo(X+sz*.7,Y-sz*.2);x.lineTo(X+sz*.6,Y-sz*1.15);x.lineTo(X+sz*.05,Y-sz*.6);x.fill()}
      if(k===2){x.beginPath();x.ellipse(X-sz*.28,Y-sz*1.05,sz*.18,sz*.55,-.15,0,TAU);x.ellipse(X+sz*.28,Y-sz*1.05,sz*.18,sz*.55,.15,0,TAU);x.fill()}
      x.fillStyle="#1b1430";x.beginPath();x.arc(X-sz*.24,Y,sz*.09,0,TAU);x.arc(X+sz*.24,Y,sz*.09,0,TAU);x.fill()}}
  x.globalAlpha=1;a=x.createLinearGradient(0,cy0,0,H);a.addColorStop(0,v.cr[0]+"00");a.addColorStop(.28,v.cr[0]);x.fillStyle=a;x.fillRect(0,cy0,W,H);
  // 擂台
  const R=S.R,cx=S.cx,cy=S.cy,k=.42;const E=(rx,dy,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy+dy,rx,rx*k,0,0,TAU);x.fill()};
  E(R*1.2,R*.17,"#0006");for(let i=14;i>=0;i--)E(R*1.12,i*R*.011,i?v.rim:v.rim);
  E(R*1.12,0,INK);E(R*1.105,-R*.004,v.rl);E(R*1.075,0,v.rim);
  for(let i=0;i<28;i++){const t=i/28*TAU;x.fillStyle=i%2?"#fff":v.rl;x.beginPath();x.ellipse(cx+Math.cos(t)*R*1.09,cy+Math.sin(t)*R*1.09*k,R*.012,R*.007,0,0,TAU);x.fill()}
  E(R*1.02,R*.012,INK);
  x.save();x.beginPath();x.ellipse(cx,cy+R*.018,R,R*k,0,0,TAU);x.clip();
  a=x.createRadialGradient(cx,cy-R*.02,R*.05,cx,cy,R);v.fl.forEach((c,i)=>a.addColorStop([0,.62,1][i],c));x.fillStyle=a;x.fillRect(cx-R,cy-R,R*2,R*2);
  x.translate(cx,cy);x.scale(1,k);
  if(venue==="ice"){x.lineCap="round";for(let i=0;i<16;i++){let px=(r()-.5)*1.7*R,py=(r()-.5)*1.7*R,an=r()*TAU;x.strokeStyle=i%3?"#ffffffaa":"#3f9ccb88";x.lineWidth=1+r()*3;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){an+=(r()-.5)*1.4;px+=Math.cos(an)*R*.13;py+=Math.sin(an)*R*.13;x.lineTo(px,py)}x.stroke()}x.fillStyle="#ffffff66";for(let i=0;i<5;i++){x.save();x.rotate(-.7);x.fillRect(-R,-R*.5+i*R*.27,R*2,R*(.02+r()*.05));x.restore()}}
  if(venue==="sand"){for(let i=0;i<13;i++){x.strokeStyle=i%2?"#b86f2266":"#fff4c988";x.lineWidth=R*.014;x.beginPath();const y=-R+i*R*.16;for(let j=-R;j<=R;j+=R*.05)x.lineTo(j,y+Math.sin(j/R*7+i*1.3)*R*.035);x.stroke()}for(let i=0;i<90;i++){x.fillStyle=r()>.5?"#a9651f77":"#fff7d999";x.fillRect((r()-.5)*2*R,(r()-.5)*2*R,3,5)}}
  if(venue==="night"){for(let q=0;q<4;q++)for(let i=0;i<6+q*5;i++){const n=6+q*5,t0=i/n*TAU+q*.4,t1=(i+1)/n*TAU+q*.4,r0=R*q*.26+3,r1=R*(q+1)*.26-3;x.fillStyle=["#9a9fd6","#6b70b0","#7d82c2","#5b60a0"][Math.floor(r()*4)]+"77";x.beginPath();x.arc(0,0,r1,t0+.02,t1-.02);x.arc(0,0,r0,t1-.02,t0+.02,true);x.fill()}}
  if(venue==="forest"){for(let i=1;i<12;i++){x.strokeStyle=i%2?"#8a5a2866":"#fff0c855";x.lineWidth=R*(.008+r()*.014);x.beginPath();for(let a=0;a<=64;a++){const t=a/64*TAU,q=R*i*.086*(1+.03*Math.sin(t*3+i)+.02*Math.sin(t*7+i*2));x.lineTo(Math.cos(t)*q,Math.sin(t)*q)}x.stroke()}x.strokeStyle="#7a4c2099";x.lineWidth=R*.014;for(let i=0;i<5;i++){const t=r()*TAU;x.beginPath();x.moveTo(Math.cos(t)*R*.35,Math.sin(t)*R*.35);x.lineTo(Math.cos(t+.05)*R,Math.sin(t+.05)*R);x.stroke()}}
  if(venue==="factory"){x.strokeStyle="#3a415255";x.lineWidth=R*.012;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*R*.32,-R);x.lineTo(i*R*.32,R);x.moveTo(-R,i*R*.32);x.lineTo(R,i*R*.32);x.stroke()}x.fillStyle="#3a415288";for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){x.beginPath();x.arc(i*R*.32+R*.05,j*R*.32+R*.05,R*.012,0,TAU);x.fill()}for(let i=0;i<36;i++){x.fillStyle=i%2?"#ffb021":"#2b2f3c";x.beginPath();x.arc(0,0,R*.99,i/36*TAU,(i+1)/36*TAU);x.arc(0,0,R*.9,(i+1)/36*TAU,i/36*TAU,true);x.fill()}}
  if(venue==="garden"){for(let i=0;i<150;i++){const a=r()*TAU,q=Math.sqrt(r())*R*.95;x.strokeStyle=r()>.5?"#3f8a3055":"#f4ffc888";x.lineWidth=3;x.beginPath();x.moveTo(Math.cos(a)*q,Math.sin(a)*q);x.lineTo(Math.cos(a)*q+4,Math.sin(a)*q-16);x.stroke()}for(let i=0;i<26;i++){const a=r()*TAU,q=R*(.62+r()*.32),c=["#ff6fa5","#fff","#ffd23c","#c08cff"][i%4],X=Math.cos(a)*q,Y=Math.sin(a)*q;x.fillStyle=c;for(let k=0;k<5;k++){x.beginPath();x.arc(X+Math.cos(k/5*TAU)*8,Y+Math.sin(k/5*TAU)*8,6,0,TAU);x.fill()}x.fillStyle="#ffb021";x.beginPath();x.arc(X,Y,5,0,TAU);x.fill()}}
  if(venue==="sky"){x.fillStyle="#ffffffaa";for(let i=0;i<26;i++){const a=r()*TAU,q=Math.sqrt(r())*R*.9;x.beginPath();x.ellipse(Math.cos(a)*q,Math.sin(a)*q,R*(.06+r()*.1),R*(.05+r()*.06),0,0,TAU);x.fill()}}
  for(const q of[.97,.55]){x.strokeStyle=q>.9?"#0003":"#ffffff99";x.lineWidth=R*(q>.9?.06:.012);x.beginPath();x.arc(0,0,R*q,0,TAU);x.stroke()}
  x.restore();
}
function resize(){D=Math.min(low?1.25:2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;if(W*H*D*D>4.2e6)D=Math.sqrt(4.2e6/(W*H));cv.width=W*D;cv.height=H*D;const land=W>H;S.cx=W/2;S.R=land?Math.min(W*.4,H*.66):Math.min(W*.47,H*.3);S.cy=land?H*.62:H*.5;paint()}

/* ---------- 陀螺 ---------- */
const SH={heavy:(x,r)=>{for(let i=0;i<3;i++){const t=i/3*TAU;x.arc(Math.cos(t)*r*.18,Math.sin(t)*r*.18,r*.88,t-1.05,t+1.05)}x.closePath()},
 light:(x,r)=>{for(let i=0;i<6;i++){const t=i/6*TAU;x.lineTo(Math.cos(t)*r*1.02,Math.sin(t)*r*1.02);x.arc(0,0,r*.76,t+.24,t+TAU/6-.1)}x.closePath()},
 spike:(x,r)=>{for(let i=0;i<9;i++){const t=i/9*TAU;x.lineTo(Math.cos(t)*r*1.18,Math.sin(t)*r*1.18);x.lineTo(Math.cos(t+.36)*r*.78,Math.sin(t+.36)*r*.78)}x.closePath()},
 round:(x,r)=>x.arc(0,0,r,0,TAU)};
const RC={heavy:["#dfe7f2","#8792a8","#4a5268"],light:["#ffe27a","#d99a12","#8a5a00"],spike:["#d7cdf5","#7d6bb8","#40336e"]};
function drawTop(c,x,y,r,t){
  const [c1,c2,c3]=EL[t.el]||EL.water,k=.46,rc=RC[t.ring]||RC.heavy;
  c.save();c.translate(x,y);c.rotate(t.tilt||0);
  const slab=(sh,rad,h0,h1,side,face,n=5)=>{for(let i=0;i<=n;i++){c.save();c.translate(0,-(h0+(h1-h0)*i/n)*r);c.scale(1,k);c.rotate(t.ang);c.beginPath();sh(c,rad*r);c.closePath();c.fillStyle=i===n?face:side;if(i===0||i===n){c.lineWidth=r*.055;c.strokeStyle=INK;c.stroke()}c.fill();c.restore()}};
  // 底座
  c.fillStyle="#5a6278";c.strokeStyle=INK;c.lineWidth=r*.05;
  if(t.base==="wide"){slab(SH.round,.66,.1,.24,"#6a4424","#b98046",3)}
  if(t.base==="spring"){c.lineWidth=r*.1;for(let i=0;i<3;i++){c.strokeStyle=INK;c.beginPath();c.ellipse(0,-r*(.05+i*.09),r*.22,r*.09,0,0,TAU);c.stroke();c.strokeStyle="#e9eef7";c.lineWidth=r*.05;c.stroke();c.lineWidth=r*.1}}
  else{c.beginPath();c.moveTo(-r*.3,-r*.3);c.lineTo(r*.3,-r*.3);c.lineTo(r*.05,r*.02);c.lineTo(-r*.05,r*.02);c.closePath();c.stroke();c.fill()}
  if(t.base==="nail")for(let i=0;i<6;i++){const a=t.ang+i/6*TAU,q=Math.cos(a)*r*.36,z=Math.sin(a)*r*.36*k;c.fillStyle="#e9eef7";c.lineWidth=r*.03;c.beginPath();c.moveTo(q-r*.05,z-r*.24);c.lineTo(q+r*.05,z-r*.24);c.lineTo(q,z-r*.02);c.closePath();c.stroke();c.fill()}
  slab(SH.round,.6,.24,.36,c3,c3,2);
  slab(SH[t.ring]||SH.heavy,1,.34,.5,rc[2],rc[1],5);
  c.save();c.translate(0,-.5*r);c.scale(1,k);c.rotate(t.ang);c.beginPath();(SH[t.ring]||SH.heavy)(c,r*.9);c.closePath();c.fillStyle=rc[0];c.fill();c.restore();
  slab(SH.round,.7,.5,.62,c3,c1,4);
  c.save();c.translate(0,-.62*r);c.scale(1,k);c.rotate(t.ang);
  for(let i=0;i<3;i++){c.rotate(TAU/3);c.fillStyle=c2;c.beginPath();c.moveTo(r*.2,0);c.quadraticCurveTo(r*.42,-r*.3,r*.66,-r*.12);c.quadraticCurveTo(r*.5,r*.02,r*.54,r*.24);c.quadraticCurveTo(r*.36,r*.08,r*.2,0);c.fill()}
  c.restore();
  slab(SH.round,.24,.62,.76,"#c98d00","#ffd83a",3);
  // 固定不轉的反光，看起來才像金屬
  c.globalAlpha=.75;c.strokeStyle="#fff";c.lineCap="round";c.lineWidth=r*.055;c.beginPath();c.ellipse(0,-.52*r,r*.82,r*.82*k,0,Math.PI*1.08,Math.PI*1.38);c.stroke();c.lineWidth=r*.04;c.beginPath();c.ellipse(0,-.64*r,r*.58,r*.58*k,0,Math.PI*1.1,Math.PI*1.5);c.stroke();c.globalAlpha=1;
  if(t.hot>0){c.globalCompositeOperation="lighter";c.globalAlpha=t.hot;c.fillStyle="#fff";c.beginPath();c.ellipse(0,-.45*r,r*1.05,r*.62,0,0,TAU);c.fill();c.globalCompositeOperation="source-over";c.globalAlpha=1}
  if(t.stars>0){for(let i=0;i<4;i++){const a=now*5+i/4*TAU;star(c,Math.cos(a)*r*.75,-r*1.15+Math.sin(a)*r*.2,r*.15,"#ffe45c")}}
  c.restore();
}
function star(c,x,y,r,f){c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=f;c.strokeStyle=INK;c.lineWidth=r*.22;c.stroke();c.fill()}
const Top=(el,ring,base,x,y)=>({el,ring,base,x,y,z:0,s:1,a:1,ang:rnd(TAU),spin:1,tilt:0,wob:0,hot:0,stars:0,aura:0,trail:[],tr:0,prop:null,hide:0});
const pr=(x,y,z=0)=>[S.cx+x*S.R*.94,S.cy+y*S.R*.94*.42-z*S.R];
const size=()=>S.R*.225;

/* ---------- 特效 ---------- */
const cap=()=>low?170:520;
const add=p=>{if(P.length<cap())P.push(p)};
function sparks(x,y,n=30,c="#ffd23c",pw=1){if(low)n=n>>1;for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(120,760)*pw;add({k:0,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.75-rnd(260)*pw,g:900,l:rnd(.25,.8),t:0,c:Math.random()<.35?"#fff":c,w:rnd(1.5,4.5)})}}
function puff(x,y,n=10,c="#ff7a1c",r=40,v=160,l=.6,up=0){if(low)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=rnd(TAU),q=rnd(v);add({k:1,x:x+rnd(-r,r)*.4,y:y+rnd(-r,r)*.3,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.6-up*rnd(.5,1),g:0,l:rnd(.5,1)*l,t:0,c,w:rnd(.6,1.3)*r})}}
const solids={};const solid=c=>solids[c]||(solids[c]=(()=>{const k=mk(96,96),x=k.getContext('2d'),a=x.createRadialGradient(48,48,0,48,48,48);a.addColorStop(0,c);a.addColorStop(.55,c+'dd');a.addColorStop(1,c+'00');x.fillStyle=a;x.fillRect(0,0,96,96);return k})());
function blob(x,y,c,r,v=60,l=.4,up=0){const a=rnd(TAU);add({k:5,x,y,vx:Math.cos(a)*rnd(v),vy:Math.sin(a)*rnd(v)*.6-up,g:0,l:l*rnd(.7,1.2),t:0,c,w:r*rnd(.7,1.25)})}
function smoke(x,y,n=8,c="#ffffff",r=26,v=120){if(low)n=n>>1;for(let i=0;i<n;i++){const a=rnd(TAU);add({k:2,x,y,vx:Math.cos(a)*rnd(v),vy:Math.sin(a)*rnd(v)*.4-rnd(50),g:-20,l:rnd(.5,1.1),t:0,c,w:rnd(.6,1.3)*r})}}
function chips(x,y,n=12,cs=["#8792a8","#dfe7f2"],pw=1){for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(150,620)*pw;add({k:3,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-rnd(200,620)*pw,g:1500,l:rnd(.7,1.5),t:0,c:cs[Math.floor(rnd(cs.length))],w:rnd(5,16),r:rnd(TAU),vr:rnd(-14,14)})}}
const shock=(x,y,c="#fff",r=1,l=.5,flat=.42)=>rings.push({x,y,c,r:r*S.R,l,t:0,flat});
function bolt(x0,y0,x1,y1,c="#ffe45c",w=7,l=.28){const pts=[[x0,y0]];const n=12,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);for(let i=1;i<n;i++){const o=(Math.random()-.5)*L*.16;pts.push([x0+dx*i/n-dy/L*o,y0+dy*i/n+dx/L*o])}pts.push([x1,y1]);const br=[];for(let i=2;i<n;i+=3){const a=Math.atan2(dy,dx)+rnd(-1,1),q=L*rnd(.1,.24);br.push([pts[i],[pts[i][0]+Math.cos(a)*q*.5+rnd(-9,9),pts[i][1]+Math.sin(a)*q*.5],[pts[i][0]+Math.cos(a)*q,pts[i][1]+Math.sin(a)*q]])}bolts.push({pts,br,c,w,l,t:0})}
const flash=(a=.5,c="#fff")=>{const n=performance.now()/1000;if(n-S.lastF<.38)a*=.35;else S.lastF=n;S.flash=Math.max(S.flash,Math.min(low?.18:.55,a));S.fc=c};   // 全畫面閃光：強度有上限、間隔至少 0.38 秒
const shake=a=>S.shake=Math.max(S.shake,a*(low?.35:1));
const word=(s,x,y,sz=1,c="#ffd21f",l=.8)=>words.push({s,x,y,sz:sz*Math.min(W,H)*.15,c,l,t:0,r:rnd(-.2,.2)});
function hit(x,y,pw=1,c="#ffd23c",txt){ // 一次碰撞的全部效果
  sparks(x,y,Math.round(34*pw),c,.7+pw*.35);puff(x,y,6,c,60*pw,120,.3);shock(x,y,"#ffffff",.32+.22*pw,.35,.8);shock(x,y+8,c,.5+.4*pw,.5);P.push({k:4,x,y,vx:0,vy:0,g:0,l:.16,t:0,c:"#fff",w:(90+70*pw)*Math.min(1.3,S.R/380),r:rnd(TAU)});
  flash(.18+.2*pw);shake(8+14*pw);S.stop=Math.max(S.stop,.05+.05*pw);if(txt)word(txt,x+rnd(-60,60),y-S.R*.24,.7+.35*pw);if(pw>1)for(let i=0;i<3;i++)bolt(x,y,x+rnd(-1,1)*S.R*.7,y+rnd(-.7,.2)*S.R*.6,c,5,.22)}

/* ---------- 時間 ---------- */
const tws=[];let timers=[];
const ease={out:t=>1-(1-t)**3,in:t=>t*t*t,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,lin:t=>t,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,bounce:t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375}};
const tw=(o,to,d=.3,e="out")=>new Promise(r=>{const f={};for(const k in to)f[k]=o[k];tws.push({o,to,f,d:Math.max(.001,d),e:ease[e],t:0,r})});
const wait=d=>new Promise(r=>timers.push({t:d,r}));

/* ---------- 每一格 ---------- */
const beamA=[0,1,2,3,4,5];
function frame(ms){
  requestAnimationFrame(frame);const rt=Math.min(.05,(ms-last)/1000||.016);last=ms;if(document.hidden)return;
  let dt=rt*S.speed;if(S.stop>0){S.stop-=rt*S.speed;dt*=.06}else dt*=S.ts;now+=dt;
  for(let i=tws.length-1;i>=0;i--){const a=tws[i];a.t+=dt;const q=Math.min(1,a.t/a.d),v=a.e(q);for(const k in a.to)a.o[k]=a.f[k]+(a.to[k]-a.f[k])*v;if(q>=1){tws.splice(i,1);a.r()}}
  for(let i=timers.length-1;i>=0;i--)if((timers[i].t-=dt)<=0)timers.splice(i,1)[0].r();
  draw(dt,rt);
}
function draw(dt,rt){
  const v=V[venue];g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over";
  S.shake*=Math.exp(-rt*7);const sx=(Math.random()-.5)*S.shake*2,sy=(Math.random()-.5)*S.shake*2;
  g.fillStyle=v.cr[0];g.fillRect(0,0,W,H);g.save();
  g.translate(W/2+sx,H/2+sy);g.scale(S.zoom,S.zoom);g.translate(-W/2-S.zx,-H/2-S.zy);
  g.drawImage(bg,0,0,W,H);
  // 聚光燈
  g.globalCompositeOperation="lighter";if(!low)for(const i of beamA){const a=Math.sin(now*.5+i*1.7)*.3+(i-2.5)*.13,x=W*(i+.5)/6;g.save();g.translate(x,-20);g.rotate(-a);const q=g.createLinearGradient(0,0,0,H*.75);q.addColorStop(0,v.sp+"44");q.addColorStop(1,v.sp+"00");g.fillStyle=q;g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.lineTo(W*.055,H*.75);g.lineTo(-W*.055,H*.75);g.fill();g.restore()}
  const ra=.35+.25*Math.sin(now*3);g.globalAlpha=ra;g.strokeStyle=v.rl;g.lineWidth=S.R*.02;g.beginPath();g.ellipse(S.cx,S.cy,S.R*1.09,S.R*1.09*.42,0,0,TAU);g.stroke();g.globalAlpha=1;g.globalCompositeOperation="source-over";
  if(S.base>0){g.fillStyle=`rgba(8,6,40,${S.base})`;g.fillRect(-W,-H,W*3,H*3)}
  if(S.dark>0){g.fillStyle=`rgba(3,3,18,${S.dark})`;g.fillRect(-W,-H,W*3,H*3)}
  if(beast&&beast.a>0){const b=beast,q=b.s*Math.min(W,H)*.85,[X,Y]=[b.x*W,b.y*H];g.globalCompositeOperation="lighter";g.globalAlpha=b.a*.8;g.drawImage(glow(b.c),X-q*.95,Y-q*.95,q*1.9,q*1.9);g.globalCompositeOperation="source-over";g.globalAlpha=b.a;if(b.img.complete)g.drawImage(b.img,X-q/2*(b.f||1),Y-q/2+Math.sin(now*4)*8,q*(b.f||1),q);g.globalAlpha=1}
  for(const r of rings)if(r.flat<.6)ringD(r);
  // 陀螺
  const u=size();for(const t of tops){t.ang+=dt*t.spin*(16);t.trail.push([t.x,t.y,t.z]);if(t.trail.length>14)t.trail.shift()}
  const zs=[...tops,...props].filter(t=>!t.hide).sort((a,b)=>a.y-b.y);
  for(const t of zs){const w=t.wob?Math.sin(now*11)*t.wob:0;const[x,y]=pr(t.x+(t.wob?Math.cos(now*7)*t.wob*.05:0),t.y,t.z),[,y0]=pr(t.x,t.y,0),r=u*t.s*(1+.18*t.y);
    if(t.svg){g.globalAlpha=t.a;const q=r*2*(t.k||1);if(t.gl){g.globalCompositeOperation="lighter";g.drawImage(glow(t.gl),x-q,y-q*1.4,q*2,q*2);g.globalCompositeOperation="source-over"}g.save();g.translate(x,y-q*.4);g.rotate(t.r||0);if(t.svg.complete)g.drawImage(t.svg,-q/2,-q/2,q,q);g.restore();g.globalAlpha=1;continue}
    const [c1,c2]=EL[t.el]||EL.water;
    g.fillStyle=`rgba(10,6,30,${.42*t.a*clamp(1-t.z*.8,.2,1)})`;g.beginPath();g.ellipse(x,y0+r*.06,r*1.02*clamp(1-t.z*.3,.4,1),r*.46*clamp(1-t.z*.3,.4,1),0,0,TAU);g.fill();
    if(t.tr>0&&t.trail.length>2){g.globalCompositeOperation="lighter";t.trail.forEach((p,i)=>{const[a,b]=pr(...p),q=r*(.5+i/14);g.globalAlpha=t.tr*i/26;g.drawImage(glow(c1),a-q,b-r*.4-q,q*2,q*2)});g.globalAlpha=1;g.globalCompositeOperation="source-over"}
    if(t.aura>0){g.globalCompositeOperation="lighter";for(let i=0;i<7;i++){const a=now*6+i*.9,q=r*(1.1+.35*Math.sin(now*17+i*2));g.globalAlpha=t.aura*.34;g.drawImage(glow(i%2?c2:c1),x+Math.cos(a)*r*.6-q,y-r*.6-Math.abs(Math.sin(now*5+i))*r*.75-q,q*2,q*2.2)}g.globalAlpha=1;g.globalCompositeOperation="source-over"}
    g.save();g.beginPath();if(t.z<0){g.rect(x-r*3,y0-r*5,r*6,r*5+r*.05);g.clip()}g.globalAlpha=t.a;drawTop(g,x,y,r,{...t,tilt:t.tilt+w});g.restore();g.globalAlpha=1;
    if(t.spin>.5){g.globalCompositeOperation="lighter";g.strokeStyle=c2;g.lineWidth=r*.05;for(let i=0;i<3;i++){const a=t.ang*.6+i*TAU/3;g.globalAlpha=.4*t.a;g.beginPath();g.ellipse(x,y-r*.42,r*(1.1+i*.05),r*(.52+i*.03),t.tilt+w,a,a+1.1);g.stroke()}g.globalAlpha=1;g.globalCompositeOperation="source-over";if(t.a>.5&&t.z>=0&&t.z<.05&&Math.random()<dt*22*t.spin&&!S.calm)add({k:0,x:x+rnd(-r*.2,r*.2),y:y0,vx:rnd(-240,240),vy:-rnd(40,220),g:700,l:rnd(.15,.4),t:0,c:c2,w:2})}
    if(t.prop&&t.prop.complete){const q=r*1.7*(t.pk||1);g.save();g.translate(x+r*(t.px||0),y-r*(t.py??1.75)+Math.sin(now*5)*3);g.drawImage(t.prop,-q/2,-q/2,q,q);g.restore()}
  }
  // 粒子
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>=p.l){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const q=1-p.t/p.l;
    if(p.k===0){g.globalCompositeOperation="lighter";g.globalAlpha=q;g.strokeStyle=p.c;g.lineWidth=p.w*q+.5;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);g.stroke()}
    else if(p.k===1){g.globalCompositeOperation="lighter";g.globalAlpha=q*.8;const r=p.w*(1.3-q*.5);g.drawImage(glow(p.c),p.x-r,p.y-r,r*2,r*2)}
    else if(p.k===5){g.globalCompositeOperation="source-over";g.globalAlpha=Math.min(1,q*1.6)*.9;const r=p.w*(1.35-q*.5);g.drawImage(solid(p.c),p.x-r,p.y-r,r*2,r*2)}
    else if(p.k===2){g.globalCompositeOperation="source-over";g.globalAlpha=q*.6;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.w*(1.5-q*.8),0,TAU);g.fill()}
    else if(p.k===3){g.globalCompositeOperation="source-over";g.globalAlpha=Math.min(1,q*3);p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(-p.w,-p.w*.4);g.lineTo(p.w*.7,-p.w*.6);g.lineTo(p.w,p.w*.5);g.lineTo(-p.w*.5,p.w*.6);g.closePath();g.fill();g.stroke();g.restore()}
    else{g.globalCompositeOperation="lighter";g.globalAlpha=q;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.beginPath();for(let j=0;j<16;j++){const a=j/16*TAU,z=j%2?p.w*.22:p.w*(j%4?1:.62)*(1.3-q*.3);g.lineTo(Math.cos(a)*z,Math.sin(a)*z)}g.fill();g.restore()}}
  g.globalAlpha=1;
  for(let i=rings.length-1;i>=0;i--){rings[i].t+=dt;if(rings[i].t>=rings[i].l)rings.splice(i,1)}for(const r of rings)if(r.flat>=.6)ringD(r);
  g.globalCompositeOperation="lighter";g.lineCap="round";g.lineJoin="round";
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.t+=dt;if(b.t>=b.l){bolts.splice(i,1);continue}const q=1-b.t/b.l;for(const[w,c,a]of[[b.w*3.4,b.c,.3],[b.w*1.6,b.c,.75],[b.w*.7,"#fff",1]]){g.globalAlpha=a*q;g.strokeStyle=c;g.lineWidth=w;g.beginPath();b.pts.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke();g.lineWidth=w*.5;for(const z of b.br){g.beginPath();z.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()}}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";
  if(S.rain>0){g.strokeStyle="#cfefff";g.globalAlpha=S.rain*.7;g.lineWidth=2;g.beginPath();for(let i=0;i<(low?40:120);i++){const x=(i*97.3+now*160)%(W*1.2)-W*.1,y=(i*53.7+now*1500*(1+i%3*.2))%(H*1.1)-H*.05;g.moveTo(x,y);g.lineTo(x-7,y-34)}g.stroke();g.globalAlpha=1}
  if(S.wind>0){g.strokeStyle="#fff";g.globalAlpha=S.wind*.6;g.lineWidth=4;for(let i=0;i<16;i++){const y=S.cy-S.R*.6+i*S.R*.075,x=((i*211+now*1900)%(W*1.6))-W*.3;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+80,y-22,x+150,y+22,x+240,y);g.stroke()}g.globalAlpha=1}
  g.restore();
  if(S.dim>0){g.fillStyle=`rgba(14,8,34,${S.dim})`;g.fillRect(0,0,W,H)}
  if(S.lines>0){g.fillStyle=S.lc;const cx=W/2,cy=H*.52,R=Math.hypot(W,H)*.6;for(let i=0;i<(low?22:54);i++){const a=i/(low?22:54)*TAU+Math.random()*.1,r0=R*(.55+Math.random()*.25)/(.6+S.lines*.4),w=.006+Math.random()*.016;g.globalAlpha=S.lines*(.35+Math.random()*.4);g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a-w)*R*1.3,cy+Math.sin(a-w)*R*1.3);g.lineTo(cx+Math.cos(a+w)*R*1.3,cy+Math.sin(a+w)*R*1.3);g.fill()}g.globalAlpha=1}
  for(let i=words.length-1;i>=0;i--){const o=words[i];o.t+=dt;if(o.t>=o.l){words.splice(i,1);continue}const q=o.t/o.l,s=q<.12?1.9-q/.12*.8:1.1-.1*Math.min(1,(q-.12)*6);g.save();g.translate(clamp(o.x,o.sz,W-o.sz),Math.max(o.sz*.8,o.y-q*24));g.rotate(o.r);g.scale(s,s);g.globalAlpha=q>.75?(1-q)*4:1;g.font=`700 ${o.sz}px WK,serif`;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.strokeStyle=INK;g.lineWidth=o.sz*.3;g.strokeText(o.s,0,0);g.strokeStyle="#fff";g.lineWidth=o.sz*.13;g.strokeText(o.s,0,0);g.fillStyle=o.c;g.fillText(o.s,0,0);g.restore()}
  if(S.flash>.01){g.fillStyle=S.fc;g.globalAlpha=S.flash;g.fillRect(0,0,W,H);g.globalAlpha=1;S.flash*=Math.exp(-rt*9)}
}
function ringD(r){const q=r.t/r.l,e=1-(1-q)**3;g.globalCompositeOperation="lighter";g.globalAlpha=(1-q)*.9;g.strokeStyle=r.c;g.lineWidth=S.R*.07*(1-q)+1;g.beginPath();g.ellipse(r.x,r.y,r.r*e+1,(r.r*e+1)*r.flat,0,0,TAU);g.stroke();g.globalAlpha=1;g.globalCompositeOperation="source-over"}
addEventListener("resize",resize);
return{S,EL,get W(){return W},get H(){return H},init(v){venue=v||venue;resize();requestAnimationFrame(frame)},setVenue(v){venue=v;paint()},setLow(v){low=v;resize()},
  Top,get tops(){return tops},set tops(v){tops=v},props,pr,size,drawTop,sparks,puff,blob,smoke,chips,shock,bolt,flash,shake,word,hit,tw,wait,rnd,
  setBeast(b){beast=b},clear(){P=[];bolts=[];rings=[];words=[];props.length=0;beast=null;Object.assign(S,{zoom:1,zx:0,zy:0,dim:0,ts:1,lines:0,base:0,dark:0,rain:0,wind:0,calm:0})}};
})();
