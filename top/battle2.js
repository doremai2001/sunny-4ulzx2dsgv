// 第二批招式：用 battle.js 的零件（BT.X）組出來
{
const {tw,wait,pr,rnd,S,word,sparks,puff,blob,smoke,shock,bolt,flash,shake}=FX,sfx=AU.sfx,{ATK,X,img:PI}=BT,{AX,ball,rockN,clones,cue,open,bump,counter,hurtMe,stream,at,poof,say,unprop,act}=X;
const me=()=>BT.me,fo=()=>BT.fo;
const show=(k,snd="pop",d=.35)=>async()=>{me().prop=PI[k];sfx(snd,.8);await wait(d)};
Object.assign(AX,{
 cut:show("cut","hit1"),opendoor:show("door","door"),bell:show("bell","bell"),charge:async()=>{me().prop=PI.bolt;sfx("zap",.5,1.4);const[x,y]=at(fo());sparks(x,y,24,"#5ff0ff",.6);fo().spin=1.4;await wait(.4)},
 clap:async()=>{me().prop=PI.hand;for(let i=0;i<3;i++){sfx("clap",1,1+i*.05);const[x,y]=at(me(),1.6);sparks(x,y,8,"#ffe45c",.4);await wait(.14)}},bye:show("hand"),hug:show("heart","good"),melon:show("melon"),
 giveice:show("icecube","ice"),givewater:show("bottle","water"),flower:show("flower"),watering:show("can","water"),bagme:show("bag"),ears:show("ears"),bounceball:async()=>{me().prop=PI.ballG;for(let i=0;i<3;i++){sfx("boing",.6,1+i*.1);await wait(.13)}},
 sun:async()=>{me().prop=PI.sun;sfx("good",.7);flash(.3,"#fff3b0");await wait(.35)},night:async()=>{me().prop=PI.moon;sfx("wind",.6,.7);await tw(S,{dark:.62},.35)},rainc:async()=>{me().prop=PI.cloud;sfx("rain");S.rain=1;S.dark=.3;await wait(.6)},
 near:async()=>{sfx("wh1",.7,.8);me().tr=1;await tw(me(),{y:.12},.3,"io")},back:async()=>{sfx("wh1");me().tr=1;await tw(me(),{y:.88},.2)},
 btnBR:async()=>{me().prop=PI.btnB;sfx("tick");await wait(.3);me().prop=PI.btnR;sfx("tick",1,1.3);await wait(.3)},btnRB:async()=>{me().prop=PI.btnR;sfx("tick",1,1.3);await wait(.3);me().prop=PI.btnB;sfx("tick");await wait(.3)},btnX:show("buttons","tick"),
 blow:async()=>{sfx("wind",.8);await stream(me(),fo(),X.WI,14,.4,1.1)}
});
const doit=async a=>{if(a==="water"){sfx("water");await stream(me(),fo(),X.WA,16,.45,1.1)}else if(a==="fire"){sfx("fire");await stream(me(),fo(),X.FI,16,.45,1.1)}else await act(a)};
const clean=()=>{S.rain=0;S.dark=0;unprop();me().spin=1;me().tilt=0};
// 對手露出弱點：選對就趁機撞過去，選錯他就恢復過來
const weak=(pre,post)=>async(ok,a)=>{const f=fo();await pre();if(a==="ramhard"){me().tr=1;sfx("wh2");await tw(me(),{x:0,y:-.22},.16,"in");const[x,y]=at(f);X.clang(x,y,.8,"#fff");f.prop=null;return hurtMe(.9,12)}
  await doit(a);await wait(.25);if(ok){if(post)await post(a);f.wob=.6;f.stars=1;await wait(.35);clean();f.prop=null;await counter(1.55,14)}else{await wait(.4);clean();Object.assign(f,{wob:0,stars:0,prop:null,spin:1,s:1,a:1});sfx("r_foe",.5,1.3);await bump(9)}};
const has=(k,o={})=>async()=>{const f=fo();f.prop=PI[k];Object.assign(f,o);sfx(o.snd||"pop");await wait(.55)};
const rock1=sd=>async(ok,a)=>{const R={x:0,y:-.4,z:.4,s:.9,a:1,k:1.4,svg:PI.rock,r:0};FX.props.push(R);sfx("charge",.5,1.5);await tw(R,{z:1.05,y:-.25,r:1},.3);await act(a);sfx("wh2");await tw(R,{x:ok?sd*.62:(me().x||0),y:.5,z:0,r:6*sd},.2,"in");FX.props.length=0;unprop();const[x,y]=pr(ok?sd*.62:me().x,.5);FX.chips(x,y,20,["#8f95a6","#c3c8d6"]);smoke(x,y,12);shock(x,y,"#fff",.8);shake(24);sfx("boom");if(ok){await wait(.2);await counter()}else await hurtMe(1.3)};
const notes=n=>{const[x,y]=at(fo(),1);for(let i=0;i<n;i++)word("♪",x+rnd(-1,1)*S.R*.8,y+rnd(-.5,.5)*S.R*.5,rnd(.4,.8),["#ff8fd0","#ffe45c","#8fe4ff"][i%3],1)};

Object.assign(ATK,{
 rockL:rock1(-1),rockR:rock1(1),banana3:rockN(3,"banana"),ball5:rockN(5,"ballG"),ball1:rockN(1,"ballG"),turtle:ball("turtle",1,"birdie"),
 clonesB:clones(["book","wood","flower"],{ramBook:"book",ramWood:"wood",ramFlw:"flower"},"book"),hit2:ATK.hit3,
 redlight:cue(async()=>{fo().prop=PI.greenlight;sfx("beep");await wait(.45)},()=>{fo().prop=PI.redlight;sfx("beep",1,1.5);flash(.2,"#ff4a3a")}),
 musicstop:cue(async()=>{sfx("notes");for(let i=0;i<3;i++){notes(3);await wait(.22)}},()=>{sfx("tick",1,.6)}),
 rope:weak(has("rope",{py:.75,pk:1.35,wob:.2})),door:weak(has("door",{snd:"door",px:.7,py:.8,wob:.2})),battery:weak(async()=>{fo().prop=PI.battery;sfx("beep",.8,.5);fo().spin=.3;await tw(fo(),{tilt:.35},.4)}),
 teeth:weak(async()=>{fo().prop=PI.teeth;for(let i=0;i<4;i++){sfx("clap",.6,1.6);fo().py=i%2?1.75:1.95;await wait(.1)}}),bag:weak(async()=>{fo().prop=PI.bag;fo().pk=1.3;fo().spin=.4;await tw(fo(),{tilt:-.35,s:.9},.4)}),
 weak:weak(has("battery",{snd:"beep"}),async()=>{fo().spin=.15;sfx("zap",.5,.7);const[x,y]=at(fo());sparks(x,y,30,"#5ff0ff",.7)}),sunny:weak(has("sun",{snd:"good"}),async()=>{fo().spin=.2;sfx("beep",.8,.4);await tw(fo(),{tilt:.5},.3)}),
 hot:weak(async()=>{fo().prop=PI.sun;sfx("fire",.5);for(let i=0;i<8;i++){const[x,y]=at(fo(),.8);blob(x+rnd(-40,40),y,"#ff8a1f",30,40,.5,160);await wait(.05)}},async()=>{sfx("ice");const[x,y]=at(fo());puff(x,y,16,"#9df0ff",60,160,.7);fo().prop=PI.icecube;fo().spin=.1;await wait(.35)}),
 sore:weak(has("hand",{wob:.2}),async a=>{if(a==="clap"){say(fo(),"？");await tw(fo(),{s:.6},.2)}}),
 seed:weak(async()=>{fo().prop=PI.seed;sfx("dig",.5);await wait(.5)},async()=>{const[x,y]=at(fo(),1.7);smoke(x,y,8);fo().prop=null}),
 buttons:weak(has("buttons",{snd:"beep"}),async()=>{sfx("beep",1,.4);fo().spin=.05;await tw(fo(),{tilt:.6},.4)}),
 magnet:async(ok,a)=>{const f=fo();f.prop=PI.magnet;f.pk=1.4;sfx("magnet");for(let i=0;i<4;i++){const[x,y]=pr(0,-.1+i*.14);shock(x,y,"#ff6a5a",.5,.4);await tw(me(),{y:.5-.03*(i+1),x:i%2?.03:-.03},.1)}if(ok){sfx("boing");me().tr=1;await tw(me(),{z:.85,y:.45},.25);say(f,"？");f.prop=null;await wait(.2);await tw(me(),{y:-.4,z:.35},.14,"in");me().z=0;me().y=-.26;await X.hurtFo(1.6,13)}else{await act(a);sfx("magnet",1,1.4);await tw(me(),{x:0,y:-.2,tilt:0},.3,"in");f.prop=null;await hurtMe(1.3)}},
 peck:async(ok,a)=>{const f=fo();sfx("g_parrot");f.aura=1;await tw(f,{s:1.35},.25,"back");await act(a);for(let i=0;i<3;i++){sfx("wh1",.9,1.3);const ty=ok?.32:me().y-.14;await tw(f,{x:ok?0:me().x,y:ty},.1,"in");const[x,y]=pr(f.x,ty+.12);if(ok){FX.chips(x,y,5);smoke(x,y,3);sfx("hit1",.6,1.3)}else{await tw(f,{s:1},.05);return hurtMe(1.2)}await tw(f,{y:-.2},.1)}await tw(f,{s:1,y:-.42},.2);f.stars=1;await counter()},
 music:async(ok,a)=>{sfx("notes");await act(a);for(let i=0;i<5;i++){const[x,y]=at(fo());shock(x,y,["#ff8fd0","#ffe45c","#8fe4ff"][i%3],1.3,.7);notes(2);if(!ok)await tw(me(),{x:i%2?.2:-.2,tilt:i%2?.45:-.45},.13);else await wait(.13)}if(ok){say(fo(),"？");await wait(.3);unprop();await counter(1.4)}else{unprop();me().tilt=0;await bump(16)}}
});
// 每撞兩下休息一下：真的只撞兩下
ATK.hit2=async(ok,a)=>{const f=fo(),b=+a.slice(5);if(b)await act(a);f.aura=1;f.tr=1;for(let i=0;i<2;i++){const sd=i?1:-1;sfx("wh1",1,1.1);await tw(f,{x:sd*.32,y:.1},.12);await tw(f,{x:sd*.06,y:.36},.09,"in");const[x,y]=at(me());if(i<b){FX.hit(x,y-20,.45,"#8fe4ff");sfx("hit1",1,1+i*.1);word("一二"[i],x+sd*110,y-FX.size()*1.4,.9,"#8fe4ff",.7);await tw(f,{x:sd*.25,y:-.05},.12)}else{unprop();return hurtMe(1.2)}await wait(.12)}unprop();f.aura=0;await tw(f,{x:0,y:-.42},.2);f.prop=PI.zzz;f.spin=.3;sfx("snore",.7);await wait(.45);f.prop=null;await counter(1.45,13)};
}
