"use strict";
// 小牛便利商店 v3：特別日子、熟客故事、朋友簿。放在 game4.js 後面、game3.js 前面
let EV="";
// ---------- 特別日子 ----------
// 第一天是普通日；之後從一袋「特別日子＋普通日」裡輪流抽，全部出過才會重複。中途離開，下次還是同一天
const nextEv=()=>{if(!S.days)return"";if(!S.bag.length){const l=shuf([...Object.keys(C.ev),""]);if(l[0]===S.lastEv)l.push(l.shift());S.bag=l}S.lastEv=S.bag[0];save();return S.bag[0]};
const evDeco=()=>{if(!EV)return"";const m={rain:()=>`<div class="evr">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${-(i*.137)%1.100}s"></i>`).join("")}</div>`,party:()=>flags(["#e8503a","#ffd34d","#5fae4b","#2f7fd0","#ff8fb0"]),sale:()=>flags(["#e8503a","#fff"]),trip:()=>flags(["#5fae4b","#ffd34d"]),lamp:()=>`<div class="evl">${Array.from({length:7},(_,i)=>`<span>${lampS(RC[[0,3][i%2]])}</span>`).join("")}</div>`,dark:()=>'<div class="evk"></div>'};return m[EV]?m[EV]():""};
const flags=c=>`<svg class="evf" viewBox="0 0 1000 60" preserveAspectRatio="none"><path d="M0 4Q500 34 1000 4" fill="none" stroke="#8a6a4a" stroke-width="3"/>${Array.from({length:20},(_,i)=>{const x=i*50+6,y=4+60*(x/1000)*(1-x/1000);return `<path d="M${x} ${y}h38l-19 34z" fill="${c[i%c.length]}"/>`}).join("")}</svg>`;
async function evCard(me){const e=C.ev[EV];app.innerHTML=`<div class="ov evc ev-${EV}">${evDeco()}<div class="eic">${icon(e.ic)}</div>${S.txt?`<p>${C.strip(e.say)}</p>`:""}<div class="ewt">${e.want.map(p=>`<span>${icon(p)}<b>＋</b></span>`).join("")}</div>${folk("ox")}<button class="big pulse" id="nx">好了</button></div>`;
 let go;const p=new Promise(r=>go=r);$("#nx").onclick=()=>go();window.__G={s:"card"};chime();say("y_new",200,"y_"+EV,...(["dark","tidy","truck"].includes(EV)?[]:[200,"y_hot"])).then(ok=>{if(ok)setTimeout(go,FAST?1:900)});await p;stop();return me===run}
// 今天的特別工作：[用哪一站的背景, 題目]
function evQ(k){const G=C.gen,j="yj_"+k,say=C.ev[k].job;
 if(k==="rain")return ["len",{id:"y",who:"ox",say,vo:[j],x:"ord",kind:"umb",v:shuf([4,5,6,7,8,9,10]).slice(0,4).sort((a,b)=>a-b)}];
 if(k==="party"){const n=4+rnd(6);return ["frac",{id:"y",who:"ox",say:C.clip["yc_"+n].say,vo:["yc_"+n],x:"cake",a:n}]}
 if(k==="sale"){const p=pick(["candy","cookie","ice","apple","milk","bread"]),old=C.prod[p].p[S.price[p]??1];return ["cash",{id:"y",who:"ox",say,vo:[j],x:"tag",it:p,old,a:Math.max(1,old-2)}]}
 if(k==="trip")return ["frac",{...G.frac[LV("frac")>1?1:0][0](),id:"y"}];
 if(k==="dark")return ["think",{id:"y",who:"ox",say,vo:[j],x:"dark",it:"candle"}];
 if(k==="tidy"){const d={};SP.forEach(p=>d[p]=1+rnd(3));return ["stat",{...C.stat.build,id:"y",key:"build",d,say,vo:[j]}]}
 if(k==="order"){const l=G.phone[LV("phone")>1?2:1],q=l[1]();return ["phone",{...q,id:"y",who:"turtle",say:say+q.say.replace("請聽清楚，我要買這些東西。",""),vo:[j,...q.vo.filter(x=>x!=="zp_i")]}]}
 if(k==="lamp"){const c=shuf([0,1,2,3,4]).slice(0,3),m=pick(LV("shelf")>1?[[0,0,1],[0,1,1],[0,1,2]]:[[0,1],[0,1,2]]),n=m.length===2?5:m.length*2-1;return ["shelf",{id:"y",who:"ox",say,vo:[j],x:"lamp",seq:Array.from({length:n},(_,i)=>c[m[i%m.length]]),a:c[m[n%m.length]],op:shuf(c)}]}
 const q=G.think[LV("think")>1?1:0].map(f=>f()).find(x=>x.x==="jump");return ["think",{...q,id:"y",say:say+q.say,vo:[j,...q.vo]}]}
async function evJob(me,T,tot,at){const [s,q]=evQ(EV);if(!await trans(me,3,[SI.clock,SI.truck,SI.shelf,icon(C.ev[EV].ic,"si"),SI.cash,SI.stat],"y_new","#7a6bd0"))return false;
 const ok=await ask(s,Math.min(2,LV(s)),q,tot,at,me);if(ok===null||me!==run)return false;S.m+=10;T.m+=10;if(ok)T.g++;T.n++;save();kaching();if(EV==="dark")EV="";await say(...(q.x==="dark"?["y_on"]:[]),"y_bonus");return me===run}

// ---------- 熟客故事 ----------
const TH=[2,5,9]; // 來買幾次，就會說第幾段故事
const heart=()=>{const w=$(".who");if(!w)return;const h=el(`<div class="hrt">${icon("heart")}</div>`);w.append(h);setTimeout(()=>h.remove(),1500)};
const giftPic=g=>g[0]==="!"?img("g_"+g.slice(1),"gd"):icon(g);
function storyQ([k],w){const G=C.gen,g=(s,l,x)=>G[s][l].map(f=>f()).find(q=>!x||q.x===x||q.m===x),dk=(it,vo)=>["think",{who:"ox",say:C.clip[vo].say,vo:[vo],x:"dark",it}];
 let r;if(k==="clock")r=["clock",G.clock[LV("clock")>1?1:0][0]()];else if(k==="cake"){const n=4+rnd(6);r=["frac",{who:"ox",say:C.clip["yc_"+n].say,vo:["yc_"+n],x:"cake",a:n}]}
 else if(k==="pat")r=["shelf",{...g("shelf",LV("shelf")>1?2:1,"pat"),say:C.clip.yk_btn.say,vo:["yk_btn"]}];else if(k==="wait")r=["cal",(()=>{let q;do q=G.cal[3][0]();while(q.num>7);return q})()];
 else if(k==="balls")r=dk("ball","yk_ball");else if(k==="nuts")r=dk("nut","yk_nut");else if(k==="line")r=["shelf",G.shelf[LV("shelf")>1?1:0][1]()];else if(k==="bal")r=["len",g("len",0,"bal")];
 else if(k==="group")r=["think",(()=>{let q;do q=g("think",1,"group");while(q.n>12);return q})()];else if(k==="ribs")r=["len",g("len",0,"ord")];else if(k==="clocks")r=["clock",g("clock",1,"ord")];else if(k==="pour")r=["len",g("len",2,"pour")];
 else if(k==="tile")r=["shelf",g("shelf",2,"tile")];else if(k==="jump")r=["think",g("think",LV("think")>1?1:0,"jump")];else r=["frac",(()=>{let q;do q=G.frac[LV("frac")>1?1:0][0]();while(k==="share3"&&q.k!==3);return q})()];
 r[1].id="y";return r}
const talk=(me,w,ids,o={})=>new Promise(async res=>{const ts=ids.map(i=>C.strip(C.clip[i].say));app.innerHTML=`<div class="ov tlk">${o.top||""}<div class="tb2">${folk(w)}<div class="say sy"><button class="spk" aria-label="再聽一次">${I.spk}</button><div class="tx">${S.txt?ts.join("<br>"):""}</div></div></div><button class="big pulse" id="nx">好了</button></div>`;
 let f=0;const go=()=>{if(f)return;f=1;stop();res(me===run)};$("#nx").onclick=go;$(".spk").onclick=()=>say(...ids);window.__G={s:"talk"};if(FAST){setTimeout(go,30);return}await say(...(o.pre||[]),...ids,...(o.post||[]))});
// 每天最多一段；先挑來最多次的客人
async function story(me,T){const w=folks().filter(w=>(S.ep[w]||0)<3&&(S.fr[w]||0)>=TH[S.ep[w]||0]).sort((a,b)=>(S.fr[b]-TH[S.ep[b]||0])-(S.fr[a]-TH[S.ep[a]||0]))[0];if(!w)return true;
 const n=S.ep[w]||0,e=C.friend[w].ep[n],ids=[0,1].map(j=>`w_${w}_${n}${j}`);chime();
 if(!await talk(me,w,ids,e.gift?{top:`<div class="gft">${giftPic(e.gift)}</div>`,post:[300,"w_gift"]}:{pre:["w_story",300]}))return false;
 if(e.job){const [s,q]=storyQ(e.job,w),ok=await ask(s,Math.min(3,LV(s)),q,1,0,me);if(ok===null||me!==run)return false;S.m+=10;T.m+=10;if(ok)T.g++;T.n++;
  app.innerHTML=`<div class="ov tlk">${folk(w)}<div class="gft">${icon("heart")}</div></div>`;await Promise.all([say(`cu_${w}_c_thx`),wait(1500)]);if(me!==run)return false}
 else{S.gift.push(w);confetti();fan()}
 const b4=folks();S.ep[w]=n+1;save();for(const x of folks())if(!b4.includes(x)){fan();confetti();if(!await talk(me,x,[`w_${x}_hi`],{pre:["w_new",250]}))return false}
 return me===run}
// ---------- 朋友簿 ----------
function pals(){run++;stop();const f=folks();app.innerHTML=`<div class="pick" style="background:#ffc2d1"><div class="bar"><button class="rnd" id="bk" aria-label="回商店">${I.home}</button><h2>朋友簿</h2>${purse()}</div><div class="bkg">${C.custWho.map(w=>{const o=f.includes(w),n=S.ep[w]||0,h=S.fr[w]||0,g=C.friend[w].ep[2].gift;return `<button class="fc ${o?"":"lk"}" data-w="${w}" aria-label="${o?C.friend[w].nm:"還沒認識"}">${folk(w)}<b>${o?C.friend[w].nm:"？"}</b><span class="hs3">${[0,1,2].map(i=>`<i class="${i<n?"on":""}">${icon("heart")}</i>`).join("")}</span>${o&&n<3?`<u style="--p:${Math.min(100,h/TH[n]*100)}%"></u>`:""}${n>2?`<em>${giftPic(g)}</em>`:""}</button>`}).join("")}</div></div>`;
 $("#bk").onclick=()=>home();if(!S.seen.book){S.seen.book=1;save()}say("w_book");window.__G={s:"book"};
 $(".bkg").onclick=e=>{const b=e.target.closest(".fc");if(!b)return;const w=b.dataset.w,n=S.ep[w]||0;tick();if(b.classList.contains("lk")){shake(b);return}if(n)say(`w_${w}_${n-1}0`,`w_${w}_${n-1}1`);else say(`cu_${w}_w_${C.friend[w].fav}`)}}
