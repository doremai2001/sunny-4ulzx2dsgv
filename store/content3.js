// 小牛便利商店 v3：隨機出題（C.gen）、特別日子（C.ev）、熟客故事（C.friend）
// 隨機題的句子是「一小句一小句」錄的（C.clip），數字已經在句子裡，所以每次組出來都是完整的句子。
(function(){
const C=CT,L="[:ㄔㄤ2]",H="還[:ㄏㄞ2]",K=C.clip={};
const D="零一二三四五六七八九",N=n=>n===2?"兩":n<10?D[n]:n===10?"十":n<20?"十"+D[n-10]:D[n/10|0]+"十"+(n%10?D[n%10]:"");
const O=n=>n<10?D[n]:N(n); // 序數、時刻用（第二、十二）
const add=(id,who,say)=>K[id]={who,say},rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const r=n=>Math.random()*n|0,ri=(a,b)=>a+r(b-a+1),pk=a=>a[r(a.length)],sf=a=>{a=[...a];for(let i=a.length;i>1;){const j=r(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
// ---------- 錄音的小句子 ----------
for(const h of rng(1,12)){const t=h===2?"兩":O(h);add("zk_h"+h,"ox",t+"點。");add("zk_p"+h,"ox",t+"點半。")}
add("zk_set","ox","請把時鐘撥到這個時間。");add("zk_pick","ox","哪一個時鐘，是這個時間？請點一下。");
add("zk_a1","ox","看看時鐘。再過一個小時，是幾點？請撥給我看。");add("zk_a2","ox","看看時鐘。再過兩個小時，是幾點？請撥給我看。");add("zk_a3","ox","看看時鐘。再過三個小時，是幾點？請撥給我看。");add("zk_b1","ox","看看時鐘。一個小時以前，是幾點？請撥給我看。");
add("zk_dig","ox","旁邊的電子鐘，寫著現在的時間。請把時鐘撥成一樣的。");add("zk_el","ox","看看兩個時鐘。從左邊到右邊，過了幾分鐘？");add("zk_ord","ox","請按照時間，從最早的，排到最晚的。");
add("zd_t","ox","紅色圈圈，是今天。");[["y1","昨天"],["y2","前天"],["t1","明天"],["t2","後天"]].forEach(([k,t])=>add("zd_"+k,"ox",t+"是哪一天？請點出來。"));
for(const n of rng(2,6))add("zd_f"+n,"ox",`再過${N(n)}天，是哪一天？請點出來。`);add("zd_f7","ox","再過一個星期[:ㄑㄧ2]，是哪一天？請點出來。");
[..."日一二三四五六"].forEach((c,i)=>add("zd_w"+i,"ox",`這個星期[:ㄑㄧ2]的星期[:ㄑㄧ2]${c}，是哪一天？請點出來。`));
add("zd_wd","ox","今天是星期[:ㄑㄧ2]幾？請點最上面那一排。");add("zd_ck","ox","有蛋糕的那一天，是生日。"+H+"要再等幾天？");
[["cir","圓形"],["tri","三角形"],["sq","正方形"],["rec","長"+L+"方形"]].forEach(([k,t])=>add("zs_"+k,"ox",`請把${t}的餅乾，全部都找出來。`));
[["ball","圓圓的球"],["can","圓柱形的罐頭"],["box","有平平的面、有角的盒子"]].forEach(([k,t])=>add("zs_"+k,"ox",`請把${t}，全部都找出來。`));
for(const n of rng(2,6))add("zq_f"+n,"ox",`大家在排隊。從前面數[:ㄕㄨ3]過來，第${O(n)}個是誰？`);for(const n of rng(2,5))add("zq_b"+n,"ox",`大家在排隊。從後面數[:ㄕㄨ3]過來，第${O(n)}個是誰？`);
add("zq_l","ox","看看發亮的這一位。從你這邊看，他的左邊是誰？");add("zq_r","ox","看看發亮的這一位。從你這邊看，他的右邊是誰？");
add("zs_tile","ox","地板破了。請把地磚鋪滿，再數[:ㄕㄨ3]數[:ㄕㄨ3]看，一共用了幾塊。");
[["10_5","一個十元，換成五元的硬幣"],["10_1","一個十元，換成一元的硬幣"],["50_10","一個五十元，換成十元的硬幣"],["100_50","一張一百元，換成五十元的硬幣"],["100_10","一張一百元，換成十元的硬幣"]].forEach(([k,t])=>add("zc_"+k,"ox",`請幫我把${t}。`));
add("zl_long","ox",`請把最長${L}的緞帶找出來。`);add("zl_short","ox","請把最短的緞帶找出來。");add("zl_ord","ox",`請把緞帶從最短的，排到最長${L}的。`);add("zl_bal","ox","請放砝[:ㄈㄚ3]碼[:ㄇㄚ3]，讓天平兩邊一樣重。");add("zl_pour","ox","一瓶果汁，可以倒[:ㄉㄠ4]滿幾杯？倒[:ㄉㄠ4]倒[:ㄉㄠ4]看，再數[:ㄕㄨ3]一數[:ㄕㄨ3]。");
for(const n of rng(3,15))add("zl_c"+n,"fox",`請剪一條${N(n)}公分的緞帶給我。`);
// 應用題的句子
for(const n of rng(2,9)){add("za_a"+n,"bear",`架子上有${N(n)}瓶牛奶。`);add("za_x"+n,"bear",`賣掉了${N(n)}瓶。`);add("zb_a"+n,"rabbit",`籃子裡有${N(n)}顆蘋果。`);add("zb_x"+n,"rabbit",`吃掉了${N(n)}顆。`);add("ze_c"+n,"cat",`我有${N(n)}顆糖果。`);add("ze_d"+n,"cat",`小狗有${N(n)}顆。`)}
for(const n of rng(1,9)){add("za_p"+n,"bear",`又送來${N(n)}瓶。`);add("zb_p"+n,"rabbit",`又放進去${N(n)}顆。`);add("zt_h"+n,"peng",`現在有${N(n)}顆蛋。`)}
add("za_q","bear","現在有幾瓶牛奶？");add("za_r","bear",H+"剩下幾瓶牛奶？");add("zb_q","rabbit","現在有幾顆蘋果？");add("zb_r","rabbit",H+"剩下幾顆蘋果？");
add("ze_m","cat","我比小狗多幾顆？");add("ze_l","cat","我比小狗少幾顆？");add("ze_t","cat","我們一共有幾顆糖果？");add("zt_g","peng","一盒蛋，要裝滿十顆。");add("zt_q","peng",H+"差幾顆？");
for(const n of rng(3,12))add("zr_a"+n,"eleph",`公車上，有${N(n)}個人。`);for(const n of rng(1,6)){add("zr_u"+n,"eleph",`${N(n)}個人上車。`);add("zr_d"+n,"eleph",`${N(n)}個人下車。`)}add("zr_q","eleph","現在公車上有幾個人？");
[["milk","瓶牛奶"],["bread","個麵包"],["apple","顆蘋果"],["ice","枝冰棒"]].forEach(([p,t])=>{for(const n of rng(1,5))add(`zp_${p}${n}`,"sheep",N(n)+t+"。")});add("zp_i","sheep","請聽清楚，我要買這些東西。");add("zp_e","sheep","請幫我裝起來。");
for(const n of rng(2,6))add("zm_a"+n,"frog",`一包有${N(n)}顆糖果。`);for(const n of rng(2,6))add("zm_b"+n,"frog",`我要買${N(n)}包。`);add("zm_q","frog","一共有幾顆糖果？");
for(const n of [6,8,9,10,12,15,16,18,20])add("zv_a"+n,"dog",`有${N(n)}顆糖果。`);for(const n of rng(2,5))add("zv_b"+n,"dog",`每${N(n)}顆，裝成一袋。`);add("zv_q","dog","一共可以裝幾袋？");
for(const n of rng(0,10))add("zj_a"+n,"eleph",`貨車停在${O(n)}。`);for(const n of rng(1,6)){add("zj_f"+n,"eleph",`往前開${N(n)}格。`);add("zj_b"+n,"eleph",`往後開${N(n)}格。`)}add("zj_q","eleph","貨車現在在哪裡？請點一下。");
add("zo_op","ox","想一想，要用加的，"+H+"是用減的？");add("zo_op4","ox","想一想，要加、要減、要乘，"+H+"是要除？");add("zo_eq","ox","哪一個算式，說的是這個故事？");
for(const n of rng(2,4))add("zf_s"+n,"ox",`請把糖果平分給${N(n)}個小朋友。每個人要一樣多喔。`);add("zf_h","ox","請點出一半。");add("zf_fr","ox","看看旁邊的分數，請點出一樣多的。");add("zf_dec","ox","看看旁邊的小數，請點出一樣多的。");add("zf_big","ox","哪一個比較大？請點一下。");
for(const n of rng(2,5))add("zg_"+n,"ox",`${N(n)}顆蛋裝一盒。請把蛋全部裝好，再數[:ㄕㄨ3]一數[:ㄕㄨ3]，一共有幾盒。`);
// 提示
add("zh_ord","ox","先找出第一個，再從剩下的裡面，找下一個。");add("zh_line","ox","從收銀台這一邊，是前面。一個一個數[:ㄕㄨ3]。");add("zh_bal","ox","哪一邊比較低，就是哪一邊比較重。");add("zh_share","ox","一次一人給一顆，輪流給，就會一樣多。");add("zh_jump","ox","往前是數字變大，往後是數字變小。一格一格跳。");add("zh_cnt","ox","一個一個點著數[:ㄕㄨ3]，不要漏掉。");
// ---------- 隨機題 ----------
const Q=(id,ids,o)=>({id:"g_"+id,who:K[ids[0]]?.who||"ox",say:ids.map(i=>K[i]?K[i].say:C._say[i]||"").join(""),vo:ids,...o});
C._say={};for(const s of ["clock","cash","cal","len","shelf","phone","frac","think"])C[s].flat().forEach(q=>C._say[q.id]=q.say);
const re=(id,src,o)=>{const b=C._say[src];return {id:"g_"+id,who:o.who||"ox",say:b,vo:[src],...o}};
const G=C.gen={clock:[],cash:[],cal:[],len:[],shelf:[],phone:[],frac:[],think:[]};
const at=(s,...ls)=>f=>ls.forEach(l=>(G[s][l-1]=G[s][l-1]||[]).push(f));
// 時鐘
const hr=()=>ri(1,12);
at("clock",1)(()=>{const h=hr();return Q("k_set",["zk_h"+h,"zk_set"],{a:h*60,s:((h+ri(2,9))%12)*60})});
at("clock",1)(()=>{const l=sf(rng(1,12)).slice(0,3);return Q("k_pick",["zk_h"+l[0],"zk_pick"],{x:"cks",op:sf(l).map(h=>h*60%720),a:l[0]*60%720})});
at("clock",2)(()=>{const h=hr();return Q("k_half",["zk_p"+h,"zk_set"],{a:h*60+30,s:((h+ri(2,9))%12)*60})});
at("clock",2)(()=>{const h=hr();return Q("k_pickh",["zk_p"+h,"zk_pick"],{x:"cks",op:sf([h*60+30,h*60,(h%12+1)*60+30]).map(t=>t%720),a:(h*60+30)%720})});
at("clock",2,3)(()=>{const l=sf(rng(1,11)).slice(0,3).map(h=>h*60+(r(2)?30:0)).sort((a,b)=>a-b);return Q("k_ord",["zk_ord"],{x:"ord",kind:"clock",v:l})});
at("clock",3)(()=>{const n=pk([1,2,3,-1]),s=hr()*60+(Math.abs(n)<2&&r(2)?30:0);return Q("k_after",["zk_"+(n<0?"b1":"a"+n)],{s:s%720,a:(s+n*60+720)%720})});
at("clock",4)(()=>{const t=hr()*60+ri(1,11)*5;return Q("k_dig5",["zk_dig"],{dig:t,a:t%720,s:(t-t%60)%720})});
at("clock",5)(()=>{const t=hr()*60+ri(1,59);return Q("k_dig1",["zk_dig"],{dig:t,a:t%720,s:(t-t%60)%720})});
at("clock",6,7)(()=>{const h=hr()*60,a=ri(0,6)*5,d=ri(1,(55-a)/5)*5;return Q("k_el",["zk_el"],{num:d,c:[h+a,h+a+d]})});
// 月曆
const mo=()=>({f:r(7),n:pk([30,31])});
at("cal",1)(()=>{const m=mo(),t=ri(8,21),w=(m.f+t-1)%7,x=r(7),a=t-w+x;return Q("d_wk",["zd_t","zd_w"+x],{...m,t,a:[a]})});
at("cal",1)(()=>{const m=mo(),t=ri(8,28);return Q("d_wd",["zd_t","zd_wd"],{...m,t,w:(m.f+t-1)%7})});
at("cal",1,2)(()=>{const m=mo(),t=ri(3,27),k=pk(["y1","t1"]);return Q("d_near",["zd_t","zd_"+k],{...m,t,a:[t+(k==="t1"?1:-1)]})});
at("cal",2)(()=>{const m=mo(),t=ri(3,27),k=pk(["y2","t2"]);return Q("d_near2",["zd_t","zd_"+k],{...m,t,a:[t+(k==="t2"?2:-2)]})});
at("cal",3)(()=>{const m=mo(),t=ri(2,20),n=ri(2,7);return Q("d_fwd",["zd_t","zd_f"+n],{...m,t,a:[t+n]})});
at("cal",4,5)(()=>{const m=mo(),t=ri(2,15),n=ri(3,12);return Q("d_wait",["zd_t","zd_ck"],{...m,t,num:n,ck:t+n})});
// 貨架
const FL={cir:["cir"],tri:["tri","tri2","tri3"],sq:["sq","sqr"],rec:["rec","rec2"]},SO={ball:["ball","ball2","ball3"],can:["can","can2","can3"],box:["box","box2","cube","cube2"]};
at("shelf",1)(()=>{const k=pk(Object.keys(FL)),n=ri(2,4),o=Object.keys(FL).filter(x=>x!==k).flatMap(x=>FL[x]);return Q("s_pick",["zs_"+k],{m:"pick",ok:k==="tri"?["tri"]:k==="sq"?["sq"]:k==="rec"?["rec"]:["cir"],set:[...rng(1,n).map(()=>pk(FL[k])),...rng(1,8-n).map(()=>pk(o))]})});
at("shelf",1)(()=>{const n=ri(2,5);return Q("s_front",["zq_f"+n],{x:"line",n:ri(Math.max(n,4),6),k:n})});
at("shelf",2)(()=>{const k=pk(Object.keys(SO)),n=ri(2,4),o=Object.keys(SO).filter(x=>x!==k).flatMap(x=>SO[x]);return Q("s_solid",["zs_"+k],{m:"pick",solid:1,ok:k==="box"?["box","cube"]:[k],set:[...rng(1,n).map(()=>pk(SO[k])),...rng(1,8-n).map(()=>pk(o))]})});
at("shelf",2)(()=>{const b=r(2),n=ri(2,b?5:6);return Q("s_line",["zq_"+(b?"b":"f")+n],{x:"line",n:6,k:b?-n:n})});
at("shelf",2)(()=>{const i=ri(1,4),l=r(2);return Q("s_side",["zq_"+(l?"l":"r")],{x:"line",n:6,mark:i,k:(l?i-1:i+1)+1})});
const pat=u=>()=>{const s=sf(["cir","tri","sq","rec","ell","pen"]).slice(0,3),m={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2]}[pk(u)],n=m.length*2-1+(m.length===2?2:0),q=rng(0,n-1).map(i=>s[m[i%m.length]]),a=s[m[n%m.length]];return re("s_pat","s35",{m:"pat",seq:q,a,op:sf(s)})};
at("shelf",2)(pat(["AB","AB","ABC"]));at("shelf",3)(pat(["AAB","ABB","ABC"]));
at("shelf",3,4)(()=>Q("s_tile",["zs_tile"],{x:"tile",R:ri(2,3),W:ri(3,4)}));at("shelf",6,7)(()=>Q("s_tile2",["zs_tile"],{x:"tile",R:ri(3,4),W:ri(4,6)}));
at("shelf",7)(()=>{const h=ri(2,4),w=ri(3,5),c=rng(1,h).map(()=>"x".repeat(w)),cut=ri(1,w-1);if(r(2))c[0]="x".repeat(w-cut)+".".repeat(cut);return re("s_cells","s72",{who:"cat",m:"fig",fig:{t:"cells",c},a:c.join("").replace(/\./g,"").length})});
// 收銀台：換錢（買東西的題目在程式裡用真的商品和你定的價錢出）
const exch=(a,b)=>()=>Q("c_x",[`zc_${a}_${b}`],{m:"pay",a,den:[b],coin:a,it:[]});
at("cash",2)(exch(10,5));at("cash",2)(exch(10,1));at("cash",3,4)(exch(50,10));at("cash",5)(exch(100,50));at("cash",5)(exch(100,10));
// 量一量
at("len",1)(()=>{const l=sf(rng(3,9)).slice(0,3),s=r(2);return Q("l_cmp",["zl_"+(s?"short":"long")],{m:"cmp",o:"rib",L:l,a:l.indexOf(s?Math.min(...l):Math.max(...l))})});
at("len",1,2)(()=>Q("l_ord",["zl_ord"],{x:"ord",kind:"rib",v:sf(rng(3,10)).slice(0,4).sort((a,b)=>a-b)}));
at("len",1,2)(()=>Q("l_bal",["zl_bal"],{x:"bal",l:[ri(3,7)],on:pk(["melon","apple","teddy","box"])}));
at("len",2)(()=>{const [s,o,u,w]=pk([["l22","rib","block","fox"],["l26","rib","clip","rabbit"],["l21","pencil","clip","peng"]]);return re("l_unit",s,{who:w,m:"unit",o,u,a:ri(3,8)})});
at("len",3)(()=>{const [s,o,w]=pk([["l31","pencil","peng"],["l32","rib","fox"]]);return re("l_ruler",s,{who:w,m:"ruler",o,a:ri(4,11)})});
at("len",3)(()=>{const n=ri(3,15);return Q("l_cut",["zl_c"+n],{m:"cut",a:n})});
at("len",3)(()=>Q("l_pour",["zl_pour"],{x:"pour",a:ri(3,7)}));
at("len",3,4)(()=>{const l=ri(6,10);return Q("l_bal2",["zl_bal"],{x:"bal",l:[l],r:ri(2,l-2),lab:1,on:pk(["melon","box"])})});
at("len",4)(()=>Q("l_bal3",["zl_bal"],{x:"bal",l:[ri(2,6),ri(2,6)],lab:1,on:pk(["apple","box"])}));
at("len",4)(()=>re("l_brk","l44",{who:"dog",m:"ruler",o:"pencil",a:ri(4,8),z:2}));
at("len",6)(()=>re("l_kg","l62",{who:"eleph",m:"scale",a:ri(1,9),max:10,u:"kg",on:["box"]}));at("len",6)(()=>re("l_g","l64",{who:"rabbit",m:"scale",a:ri(1,9)*100,max:1000,u:"g",on:["apple"]}));
at("len",7)(()=>re("l_ml","l71",{who:"cat",m:"cup",a:ri(1,9)*100,read:1,col:"#ffa630"}));
// 應用題：同一個故事可以用在「電話」（算答案）和「想一想」（選加減）
const story=(mx,big)=>{const t=pk(["a","b","e","e"]);let a,b,op,ids,pic,it;
 if(t==="e"){const d=pk(["ze_m","ze_l","ze_t"]);if(d==="ze_t"){do{a=ri(2,9);b=ri(2,9)}while(a===b||a+b>mx)}else{do{a=ri(2,9);b=ri(2,9)}while(a===b);if((d==="ze_m")!==(a>b))[a,b]=[b,a]}
  op=d==="ze_t"?"+":"-";ids=["ze_c"+a,"ze_d"+b,d];pic=[["candy",a],["candy",b]];return {op,x:d==="ze_l"?b:a,y:d==="ze_l"?a:b,a:op==="+"?a+b:Math.abs(a-b),ids,pic,it:"candy"}}
 it=t==="a"?"milk":"apple";
 if(r(2)){a=ri(2,Math.min(9,mx-1));b=ri(1,Math.min(9,mx-a));return {op:"+",x:a,y:b,a:a+b,ids:[`z${t}_a${a}`,`z${t}_p${b}`,`z${t}_q`],pic:[[it,a],[it,b,"+"]],it}}
 a=ri(big?6:3,9);b=ri(2,a-1);return {op:"-",x:a,y:b,a:a-b,ids:[`z${t}_a${a}`,`z${t}_x${b}`,`z${t}_r`],pic:[[it,a,"x"+b]],it}};
C._story=story;
const pack=n=>()=>{const ps=sf(["milk","bread","apple","ice"]).slice(0,n),a={};ps.forEach(p=>a[p]=ri(1,n>2?4:5));return Q("p_pack",["zp_i",...ps.map(p=>`zp_${p}${a[p]}`),"zp_e"],{m:"pack",a})};
at("phone",1)(()=>{const s=story(10);return Q("p_st1",s.ids,{x:"frame",a:s.a,pic:s.pic,it:s.it})});at("phone",1)(pack(2));at("phone",1)(()=>{const s=story(10);return Q("p_st1",s.ids,{m:"num",a:s.a,pic:s.pic})});
at("phone",2)(()=>{const s=story(18,1);return Q("p_st2",s.ids,{x:"frame",a:s.a,pic:s.pic,it:s.it})});at("phone",2)(pack(3));at("phone",2)(()=>{const n=ri(2,9);return Q("p_ten",["zt_g","zt_h"+n,"zt_q"],{x:"egg",have:n,a:10-n})});
const bus=k=>()=>{let n=ri(4,10),ids=["zr_a"+n],pic=[["kid",n]];const s=n;for(let i=0;i<k;i++){const up=n<4||r(2),d=ri(1,up?6:Math.min(6,n-1));n+=up?d:-d;ids.push("zr_"+(up?"u":"d")+d);pic.push(["kid",d,up?"+":"-"])}return Q("p_bus",[...ids,"zr_q"],{m:"num",a:n,pic})};
at("phone",3)(bus(2));at("phone",3)(pack(3));at("phone",3)(()=>{const s=story(18,1);return Q("p_st3",s.ids,{m:"num",a:s.a,pic:s.pic})});at("phone",4)(bus(3));at("phone",4)(pack(4));
const mul=()=>{const a=ri(2,6),b=ri(2,6);return {op:"×",x:a,y:b,a:a*b,ids:["zm_a"+a,"zm_b"+b,"zm_q"],pic:rng(1,b).map(()=>["candy",a])}},dv=()=>{const [a,b]=pk([[6,2],[6,3],[8,2],[8,4],[9,3],[10,2],[10,5],[12,3],[12,4],[15,3],[15,5],[16,4],[18,3],[20,4],[20,5]]);return {op:"÷",x:a,y:b,a:a/b,ids:["zv_a"+a,"zv_b"+b,"zv_q"],pic:rng(1,a/b).map(()=>["candy",b])}};
at("phone",5)(()=>{const s=mul();return Q("p_mul",s.ids,{m:"num",a:s.a,pic:s.pic})});at("phone",6)(()=>{const s=dv();return Q("p_div",s.ids,{m:"num",a:s.a,pic:s.pic})});at("phone",7)(bus(3));
// 切蛋糕
at("frac",1)(()=>{const k=ri(2,3);return Q("f_share",["zf_s"+k],{x:"share",k,n:k*ri(2,4)})});at("frac",2)(()=>{const k=ri(2,4);return Q("f_share2",["zf_s"+k],{x:"share",k,n:k*ri(3,5)})});
at("frac",1)(()=>{const d=pk([4,6,8]);return Q("f_half",["zf_h"],{m:"pie",d,n:d/2,sh:pk(["pie","bar"])})});
at("frac",2)(()=>{const d=pk([3,4,5,6,8]);return Q("f_fr",["zf_fr"],{m:"pie",d,n:ri(1,d-1),sh:pk(["pie","bar"]),fr:1})});
at("frac",3)(()=>{const d=pk([4,5,6,8]),a=ri(1,d-2),b=ri(a+1,d-1),f=sf([[a,d],[b,d]]);return Q("f_big",["zf_big"],{m:"cmp",f,sh:"pie",a:f[0][0]>f[1][0]?0:1})});
at("frac",4)(()=>Q("f_dec",["zf_dec"],{m:"pie",d:10,n:ri(1,9),sh:"bar",dec:1}));
// 想一想
at("think",1)(()=>{const s=story(10);return Q("t_op",[...s.ids,"zo_op"],{m:"op",op:s.op,x:s.x,y:s.y,a:s.a})});
at("think",1)(()=>{const a=ri(0,6),f=ri(1,4);return Q("t_jump1",["zj_a"+a,"zj_f"+f,"zj_q"],{x:"jump",from:a,mv:[f],mx:10})});
at("think",2)(()=>{const a=ri(3,8),f=ri(1,Math.min(5,12-a)),b=ri(1,Math.min(6,a+f)),fst=r(2)&&b<=a;return Q("t_jump2",["zj_a"+a,...(fst?["zj_b"+b,"zj_f"+f]:["zj_f"+f,"zj_b"+b]),"zj_q"],{x:"jump",from:a,mv:fst?[-b,f]:[f,-b],mx:12})});
at("think",2)(()=>{let s;do s=story(18,1);while(s.x===s.y);const e=(x,o,y)=>`${x}${o==="+"?"＋":"－"}${y}`,ok=e(s.x,s.op,s.y),w=[e(s.x,s.op==="+"?"-":"+",s.y),s.op==="+"?e(Math.max(s.x,s.y),"-",Math.min(s.x,s.y)):e(s.y,"-",s.x),e(s.x,"+",s.x)].filter((v,i,l)=>v!==ok&&l.indexOf(v)===i).slice(0,2),op=sf([ok,...w]);return Q("t_eq",[...s.ids,"zo_eq"],{m:"eq",op,a:op.indexOf(ok)})});
at("think",2,3)(()=>{const g=ri(2,5),k=ri(2,4);return Q("t_group",["zg_"+g],{x:"group",g,n:g*k,a:k})});
at("think",3)(()=>{const s=pk([mul,dv,()=>story(18,1)])();return Q("t_op4",[...s.ids,"zo_op4"],{m:"op4",op:s.op,x:s.x,y:s.y,a:s.a})});
// ---------- 特別日子 ----------  want：今天大家比較想買的；job：今天的特別工作
C.ev={
 rain:{ic:"umb",want:["bread","milk"],say:"今天下雨了！大家想在家裡吃麵包，喝牛奶。",job:"門口的雨傘好亂。請把雨傘從最短的，排到最長"+L+"的。"},
 party:{ic:"birthday",want:["cookie","candy"],say:"今天店裡有生日派對！大家想買餅乾和[:ㄏㄢ4]糖果。",job:""},
 sale:{ic:"sale",want:["apple","milk"],say:"今天是特價日！每一樣東西，都便宜兩元。客人會變多喔。",job:"請幫我寫新的價錢。便宜兩元以後，是多少錢？"},
 trip:{ic:"bus",want:["ice","cookie"],say:"今天小朋友要去遠足！他們會來買冰棒和[:ㄏㄢ4]餅乾。",job:""},
 dark:{ic:"bulb",want:["candy","bread"],say:"哎呀，停電了！怎麼暗暗的？",job:"請用手電筒照一照，把蠟燭全部找出來。"},
 tidy:{ic:"broom",want:["apple","ice"],say:"昨天晚上，小花貓跑進店裡，把東西都弄亂了！",job:"請幫忙把東西排整齊。一樣的，要放在同一排。"},
 order:{ic:"phone",want:["bread","apple"],say:"今天有學校打電話來，要訂好多點心！",job:"大訂單來了！請仔細聽，再裝起來。"},
 lamp:{ic:"moon",want:["ice","candy"],say:"今天晚上有燈會！大家想買冰棒和[:ㄏㄢ4]糖果。",job:"請照著規律，把燈籠掛起來。最後一個，要掛哪一個？"},
 truck:{ic:"truck",want:["milk","cookie"],say:"大象伯伯的貨車，在路上迷路了！",job:"請幫大象伯伯，找到貨車停在哪裡。"}
};
for(const k in C.ev){add("y_"+k,"ox",C.ev[k].say);if(C.ev[k].job)add("yj_"+k,"ox",C.ev[k].job)}
for(const n of rng(4,9))add("yc_"+n,"ox",`小壽星今天${N(n)}歲。請在蛋糕上，插${N(n)}枝蠟燭。`);
add("y_hot","ox","進貨的時候，可以多進一點。");add("y_on","ox","燈亮了！謝謝你。");add("y_bonus","ox","特別工作完成了！這是獎金。");add("y_new","ox","今天是特別的一天喔！");
// ---------- 熟客 ----------  fav 喜歡買的；ep 三段故事：[台詞…]、job 要幫的忙、gift 送的禮物
C.friend={
 rabbit:{nm:"兔奶奶",fav:"bread",ep:[{t:["小店長，早安。我的眼鏡不見了。","我看不清楚時鐘，你可以幫我嗎？"],job:["clock",1]},{t:["明天是小兔子的生日。","我想做一個蛋糕給他，你來幫我插蠟燭，好不好？"],job:["cake"]},{t:["小兔子好喜歡那個蛋糕。","這個小蝴蝶結，是我親手做的，送給你。"],gift:"ribbon"}]},
 cat:{nm:"小貓",fav:"candy",ep:[{t:["我偷偷告訴你，我想當歌手。","可是節奏好難記喔。你可以幫我想，接下來是哪一個嗎？"],job:["pat"]},{t:["我每天都有練習唱歌喔！","快要表演了，"+H+"要等幾天呢？"],job:["wait"]},{t:["我的表演成功了！大家都有拍手。","這個音符送給你，是我的幸運符。"],gift:"note"}]},
 dog:{nm:"小狗",fav:"ice",ep:[{t:["我的足球，滾到倉庫裡面了。","裡面好暗喔，我不敢進去。"],job:["balls"]},{t:["我們足球隊，今天要比賽！","大家要排隊進場，你幫我看一下。"],job:["line"]},{t:["我們贏了！而且我有進球喔！","這面獎牌，我想送給你。"],gift:"medal"}]},
 bear:{nm:"大熊",fav:"milk",ep:[{t:["我想做一種新的麵包。","可是麵粉要放多少，才會剛剛好呢？"],job:["bal"]},{t:["新的麵包烤好了！","要裝進盒子裡，才可以拿去賣。"],job:["group"]},{t:["大家都說，新麵包很好吃。","我決定把它叫做小牛麵包。第一個送給你！"],gift:"donut"}]},
 fox:{nm:"狐狸小姐",fav:"apple",ep:[{t:["我正在做一件新衣服。","可是緞帶長"+L+"長"+L+"短短的，好亂喔。"],job:["ribs"]},{t:["衣服上面，要縫一排釦子。","釦子要照著規律排，才會漂亮。"],job:["pat"]},{t:["衣服做好了，大家都說好看！","這頂小皇冠送給你，你戴起來一定很可愛。"],gift:"crown"}]},
 peng:{nm:"企鵝弟弟",fav:"ice",ep:[{t:["我的爺爺，要坐船來看我！","我每天都在看月曆。"],job:["wait"]},{t:["爺爺到了！他坐了好久的船。","我想倒[:ㄉㄠ4]果汁，請大家喝。"],job:["pour"]},{t:["爺爺從很冷的地方，帶了禮物來。","這個雪花球，送給你。"],gift:"!globe"}]},
 frog:{nm:"青蛙",fav:"cookie",ep:[{t:["呱呱！我家門口的路，破了好多洞。","下雨的時候，都會積水。"],job:["tile"]},{t:["路修好了，我請大家吃糖果！","可是要怎麼分，才會公平呢？"],job:["share"]},{t:["我在路旁邊，種了好多花。","最漂亮的這一朵，送給你。"],gift:"flower"}]},
 sheep:{nm:"綿羊媽媽",fav:"milk",ep:[{t:["我家有三個孩子。","每次分點心，都會吵架。你可以幫我嗎？"],job:["share3"]},{t:["孩子們明天第一天上學。","我怕會遲到，請幫我看一下時間。"],job:["clock",1]},{t:["孩子們好喜歡上學！","他們寫了一張卡片，要謝謝你。"],gift:"memo"}]},
 eleph:{nm:"大象伯伯",fav:"bread",ep:[{t:["我開貨車，開了三十年囉。","不過這條新的路，我"+H+"不太熟。"],job:["jump"]},{t:["今天的箱子好重喔。","兩邊要放得一樣重，車子才不會歪一邊。"],job:["bal"]},{t:["謝謝你一直幫我的忙。","這是我第一台貨車的鑰匙，送給你做紀念。"],gift:"key"}]},
 hedge:{nm:"刺蝟郵差",fav:"cookie",need:4,hi:"你好，我是新來的郵差，刺蝟。以後請多多指教！",ep:[{t:["我今天要送好多信。","可是地址寫得好亂，我不知道先送哪一家。"],job:["jump"]},{t:["有一個包裹，上面沒有寫名字。","大家在排隊等，你可以幫我找人嗎？"],job:["line"]},{t:["所有的信都送到了！","這個鈴鐺，是我騎車用的，送給你。"],gift:"bell"}]},
 turtle:{nm:"烏龜老師",fav:"apple",need:9,hi:"你好啊，我是學校的老師，烏龜。我走得很慢，請等我一下喔。",ep:[{t:["我想帶一些點心，去給學生吃。","每一盒，都要裝一樣多。"],job:["group"]},{t:["上課的時鐘，都沒有照順序排好。","你可以幫我排嗎？"],job:["clocks"]},{t:["你好會想辦法，像小老師一樣。","這幾本書，送給你。"],gift:"books"}]},
 squir:{nm:"松鼠妹妹",fav:"candy",need:15,hi:"嗨！我是松鼠妹妹，我剛剛搬到樹上住！",ep:[{t:["我把堅果，藏在好多地方。","可是，我忘記藏在哪裡了。"],job:["nuts"]},{t:["冬天快要到了。","我要把堅果，平分給我的家人。"],job:["share"]},{t:["今年冬天，我們都不會餓肚子了。","這顆星星，是我在樹上找到的，送給你。"],gift:"star"}]}
};
for(const w in C.friend){const f=C.friend[w];f.ep.forEach((e,i)=>e.t.forEach((t,j)=>add(`w_${w}_${i}${j}`,w,t)));if(f.hi)add(`w_${w}_hi`,w,f.hi)}
add("w_story","ox","有客人想跟你說一件事。");add("w_gift","ox","你收到一個禮物！放在朋友簿裡了。");add("w_new","ox","店裡來了一位新朋友！");add("w_book","ox","這是朋友簿。常常來買東西的客人，會變成你的好朋友。");
add("yk_ball","ox","請用手電筒照一照，把足球全部找出來。");add("yk_nut","ox","請用手電筒照一照，把堅果全部找出來。");add("yk_btn","ox","接下來，要放哪一個呢？");
C.custWho.push("hedge","turtle","squir");
})();
