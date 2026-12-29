// 美術：圖示（Fluent Emoji Flat, MIT）、場景、城鎮、角色、象形字的古字形
let IC={};
const ico=(n,x,y,s,f)=>{const b=IC[n]||"";return `<g transform="translate(${x-s/2} ${y-s/2}) scale(${s/32})${f?" translate(32 0) scale(-1 1)":""}">${b}</g>`};
const bubble=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#dff6ff" fill-opacity=".75" stroke="#3aa7d8" stroke-width="${Math.max(1,r*.12)}"/><path d="M${x-r*.5} ${y-r*.2}A${r*.6} ${r*.6} 0 0 1 ${x-r*.05} ${y-r*.6}" stroke="#fff" stroke-width="${r*.16}" fill="none" stroke-linecap="round"/>`;
const BG={
 sky:'<rect width="120" height="100" fill="#cdeefc"/><rect y="78" width="120" height="22" fill="#8fd17a"/>',
 sea:'<rect width="120" height="100" fill="#d8f3ff"/><rect y="62" width="120" height="38" fill="#4db8e8"/><path d="M0 66q10-6 20 0t20 0 20 0 20 0 20 0 20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>',
 plain:'<rect width="120" height="100" fill="#fff6dd"/>',
 water:'<rect width="120" height="100" fill="#7fd0f2"/><path d="M0 92q15-8 30 0t30 0 30 0 30 0V100H0z" fill="#e9cf8d"/>',
 night:'<rect width="120" height="100" fill="#2c3f73"/><rect y="78" width="120" height="22" fill="#4c8a63"/><circle cx="20" cy="18" r="1.5" fill="#fff"/><circle cx="60" cy="10" r="1.2" fill="#fff"/><circle cx="98" cy="24" r="1.5" fill="#fff"/>',
 river:'<rect width="120" height="100" fill="#cdeefc"/><rect y="30" width="120" height="70" fill="#8fd17a"/><path d="M0 44Q30 34 60 44T120 44V88Q90 78 60 88T0 88z" fill="#4db8e8"/>',
 snow:'<rect width="120" height="100" fill="#dbe7f3"/><rect y="74" width="120" height="26" fill="#fff"/>'};
const mt=(x,y,w)=>`<path d="M${x-w/2} ${y}L${x-w*.12} ${y-w*.62}Q${x} ${y-w*.72} ${x+w*.12} ${y-w*.62}L${x+w/2} ${y}z" fill="#8a6a4f"/><path d="M${x-w*.2} ${y-w*.48}L${x-w*.12} ${y-w*.62}Q${x} ${y-w*.72} ${x+w*.12} ${y-w*.62}L${x+w*.2} ${y-w*.48}q${-w*.1} ${w*.09} ${-w*.2} 0t${-w*.2} 0z" fill="#fff"/>`;
const hand=(x,y,s)=>`<g transform="translate(${x-s/2} ${y-s/2}) scale(${s/100})" fill="#e23b2e"><path d="M28 52Q26 44 34 43L68 43Q76 44 74 54L70 82Q66 94 50 94 34 94 31 82z"/><rect x="28" y="14" width="10" height="34" rx="5" transform="rotate(-8 33 40)"/><rect x="41" y="7" width="10" height="42" rx="5"/><rect x="54" y="9" width="10" height="40" rx="5" transform="rotate(5 59 40)"/><rect x="66" y="20" width="9" height="32" rx="4.5" transform="rotate(14 70 45)"/><rect x="10" y="44" width="10" height="32" rx="5" transform="rotate(-48 15 60)"/></g>`;
const doorO=(x,y,open,inside="")=>`<g transform="translate(${x} ${y})"><rect x="-19" y="-58" width="38" height="58" rx="2" fill="#7a4a21"/><rect x="-15" y="-54" width="30" height="54" fill="${open?"#ffe9a8":"#c98545"}"/>${open?inside+'<path d="M-15-54L-34-48V6L-15 0z" fill="#c98545" stroke="#7a4a21" stroke-width="1.5"/><circle cx="-31" cy="-20" r="1.8" fill="#ffd84d"/>':'<rect x="-10" y="-48" width="20" height="18" rx="1" fill="#a9662d"/><rect x="-10" y="-24" width="20" height="18" rx="1" fill="#a9662d"/><circle cx="11" cy="-27" r="2" fill="#ffd84d"/>'}</g>`;
const kid=(x,y,s,arms)=>`<g transform="translate(${x} ${y}) scale(${s/60})"><path d="${arms?"M-24-24L0-32 24-24":"M-12-16L-6-32H6L12-16"}" stroke="#ffb75e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-5-14L-7 2M5-14L7 2" stroke="#3d4f8a" stroke-width="7" stroke-linecap="round"/><rect x="-9" y="-36" width="18" height="24" rx="6" fill="#ff6b4a"/><circle cy="-47" r="13" fill="#ffc46b"/><path d="M-13-48Q-13-62 0-62T13-48Q6-55-2-54T-13-48z" fill="#5a3317"/><circle cx="-4.5" cy="-46" r="1.7" fill="#222"/><circle cx="4.5" cy="-46" r="1.7" fill="#222"/><path d="M-4-41Q0-37 4-41" stroke="#222" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
const dad=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s/80})"><path d="M-15-28L-9-50H9L15-28" stroke="#ffb75e" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-6-22L-7 2M6-22L7 2" stroke="#444" stroke-width="8" stroke-linecap="round"/><rect x="-11" y="-55" width="22" height="36" rx="6" fill="#2f7fc1"/><circle cy="-67" r="13" fill="#ffc46b"/><path d="M-13-66Q-14-82 0-82T13-66Q8-74 0-73T-13-66z" fill="#3b2413"/><path d="M-13-65Q-12-53 0-53T13-65Q8-59 0-59T-13-65z" fill="#3b2413"/><circle cx="-4.5" cy="-67" r="1.6" fill="#222"/><circle cx="4.5" cy="-67" r="1.6" fill="#222"/></g>`;
const boat=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s/60})"><path d="M-34-10H34L24 10H-24z" fill="#c9512f"/><path d="M-34-10H34L32-5H-32z" fill="#fff"/></g>`;
const bowl=(x,y,s,inn)=>`<g transform="translate(${x} ${y}) scale(${s/80})"><path d="M-26-36H26Q44-16 40 8 36 34 0 34T-40 8Q-44-16-26-36z" fill="#c9efff"/><path d="M-37-16H37Q43-4 40 8 36 34 0 34T-40 8Q-43-4-37-16z" fill="#6cc8ee"/>${inn}<path d="M-26-36H26Q44-16 40 8 36 34 0 34T-40 8Q-44-16-26-36z" fill="none" stroke="#2f7fa8" stroke-width="3"/><rect x="-29" y="-41" width="58" height="7" rx="3" fill="#2f7fa8"/></g>`;
const fu=(x,y,s,c="福")=>`<g transform="translate(${x} ${y})"><rect x="${-s/2}" y="${-s/2}" width="${s}" height="${s}" transform="rotate(45)" fill="#d81e2c" stroke="#ffcf4d" stroke-width="${s*.05}"/><text y="${s*.3}" text-anchor="middle" font-size="${s*.86}" fill="#ffe08a" font-family="WK">${c}</text></g>`;
const cloudT=(x,y,s,inn)=>`<g transform="translate(${x} ${y}) scale(${s/60})"><path d="M-26 8Q-38 0-28-12-24-28-6-24 8-34 20-22 36-20 32-4 38 12 20 14 6 24-8 16-22 20-26 8z" fill="#fff" stroke="#8b97b5" stroke-width="2"/>${inn}</g>`;
const talk=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-9-8H9Q12-8 12-5V3Q12 6 9 6H0L-5 11V6H-9Q-12 6-12 3V-5Q-12-8-9-8z" fill="#fff" stroke="#556" stroke-width="1.2"/><circle cx="-5" cy="-1" r="1.4" fill="#556"/><circle cy="-1" r="1.4" fill="#556"/><circle cx="5" cy="-1" r="1.4" fill="#556"/></g>`;
const home=(x,y,s,win="")=>`<g transform="translate(${x} ${y}) scale(${s/80})"><path d="M-34-34H34V0H-34z" fill="#ffe3b0"/><path d="M-42-32L0-66 42-32z" fill="#e0523a"/><rect x="6" y="-24" width="16" height="24" fill="#8a4f24"/><rect x="-27" y="-28" width="26" height="20" fill="${win?"#fff3b8":"#6b7f99"}" stroke="#8a4f24" stroke-width="2.5"/>${win||'<path d="M-14-28V-8M-27-18H-1" stroke="#8a4f24" stroke-width="2"/>'}</g>`;
const wag=(x,y)=>`<path d="M${x} ${y-9}q6 3 5 9M${x} ${y+9}q6-3 5-9M${x+7} ${y-13}q8 5 7 13M${x+7} ${y+13}q8-5 7-13" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const flowers=(l,n="tulip",s=20)=>l.map(([x,y])=>ico(n,x,y,s)).join("");
const bubs=l=>l.map(a=>bubble(...a)).join("");
const face=(x,y,s)=>ico("boy",x,y,s);
const carW=(x,y,inn="",s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${inn}<path d="M-34 2Q-34-10-22-11L-14-26Q-12-29-8-29H12Q16-29 19-26L27-12Q38-10 38 2V8H-34z" fill="#e8402f"/><path d="M-15-12L-9-24H0V-12zM4-12V-24H11L20-12z" fill="#d8f1ff"/><circle cx="-18" cy="8" r="7.5" fill="#333"/><circle cx="-18" cy="8" r="3" fill="#ccc"/><circle cx="22" cy="8" r="7.5" fill="#333"/><circle cx="22" cy="8" r="3" fill="#ccc"/></g>`;
const carP=(x,y,p,s=1)=>carW(x,y,"",s)+`<g transform="translate(${x} ${y}) scale(${s})">${p}</g>`;
// 蜻蜓（Emoji 沒有，自己畫）
const dfly=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s/60})"><ellipse cx="-17" cy="-8" rx="17" ry="6" fill="#bfe9ff" stroke="#5aa7d6" stroke-width="1.5" transform="rotate(14 -17 -8)"/><ellipse cx="-16" cy="5" rx="15" ry="5" fill="#bfe9ff" stroke="#5aa7d6" stroke-width="1.5" transform="rotate(-12 -16 5)"/><ellipse cx="17" cy="-8" rx="17" ry="6" fill="#bfe9ff" stroke="#5aa7d6" stroke-width="1.5" transform="rotate(-14 17 -8)"/><ellipse cx="16" cy="5" rx="15" ry="5" fill="#bfe9ff" stroke="#5aa7d6" stroke-width="1.5" transform="rotate(12 16 5)"/><path d="M0-6V26" stroke="#e4572e" stroke-width="5" stroke-linecap="round"/><circle cy="-11" r="6" fill="#c23b1e"/><circle cx="-3" cy="-13" r="2" fill="#fff"/><circle cx="3" cy="-13" r="2" fill="#fff"/></g>`;
const SC={
 // 生字圖
 "門開":["sky",()=>doorO(66,84,1)],"出":["sky",()=>doorO(48,82,1)+ico("person-walking",84,62,46,1)],
 "手印":["plain",()=>hand(60,50,80)],"泡泡":["sky",()=>bubs([[44,46,22],[82,30,14],[78,68,17],[24,78,9]])],
 "多":["plain",()=>[..."123456789abc"].map((_,i)=>ico("red-apple",18+(i%4)*28,22+(i/4|0)*28,24)).join("")],
 "頭":["plain",()=>`<circle cx="60" cy="52" r="42" fill="none" stroke="#e23b2e" stroke-width="3" stroke-dasharray="7 5"/>`+face(60,52,66)],
 "外":["sky",()=>home(36,80,60)+kid(90,84,46)],"裡":["sky",()=>`<path d="M14 88V40L60 10 106 40V88z" fill="#ffe3b0"/><path d="M6 42L60 6 114 42" stroke="#e0523a" stroke-width="8" fill="none" stroke-linejoin="round"/>`+kid(60,84,48)],
 "尾":["water",()=>ico("goldfish",56,52,74)+`<circle cx="87" cy="53" r="17" fill="none" stroke="#e23b2e" stroke-width="3.4"/>`],
 "吐":["water",()=>ico("goldfish",80,60,54)+bubs([[42,48,8],[28,32,11],[46,18,7]])],
 "缸":["plain",()=>bowl(60,54,88,ico("goldfish",0,4,40))],
 "春":["sky",()=>ico("sun",98,18,24)+ico("cherry-blossom",30,34,30)+ico("cherry-blossom",62,24,24)+flowers([[20,78],[46,80],[72,78],[98,80]],"tulip",26)],
 "福":["plain",()=>fu(60,50,58)],"貼":["plain",()=>`<rect x="24" y="14" width="72" height="74" rx="4" fill="#c98545"/>`+ico("star",60,48,40)+hand(84,72,38)],
 "一木":["sky",()=>ico("deciduous-tree",60,52,74)],"森":["sky",()=>ico("deciduous-tree",60,34,50)+ico("deciduous-tree",34,62,54)+ico("deciduous-tree",86,62,54)],"日月":["plain",()=>ico("sun",36,50,50)+ico("crescent-moon",86,50,44)],
"三人船":["sea",()=>kid(34,60,38)+kid(60,58,40)+kid(86,60,38)+boat(60,68,84)],
"花車笑":["sky",()=>flowers([[40,40],[56,36],[72,40]],"tulip",22)+carW(56,72,"",1.3)+ico("smiling-face-with-smiling-eyes",100,24,24)],
"孩泡":["sky",()=>kid(30,90,52)+bubs([[58,56,6],[72,38,9],[92,54,7],[86,24,6]])],"兩孩泡":["sky",()=>kid(26,92,46)+kid(94,92,46)+bubs([[52,50,7],[66,30,10],[76,56,6],[50,22,5]])],
"星外星":["night",()=>ico("star",60,62,76)+ico("alien",60,34,34)],"外星玩球":["sky",()=>kid(22,92,42,1)+kid(50,92,42)+ico("soccer-ball",74,80,18)+ico("alien",98,70,36)],
"金魚搖":["water",()=>ico("goldfish",52,52,62)+wag(90,52)],"金魚說":["water",()=>ico("goldfish",70,62,58)+talk(34,34)+talk(34,34).replace('translate(34 34)','translate(34 34) scale(1.6)')],
"幸福":["sky",()=>home(60,72,80)+dad(24,94,50)+kid(96,94,40,1)+ico("red-heart",60,16,20)+ico("red-heart",86,26,13)+ico("red-heart",34,26,13)],
"日出":["sky",()=>mt(68,80,92)+ico("sun",24,20,34)],"雨山":["sky",()=>mt(60,80,96)+ico("cloud-with-rain",60,20,44)],"月山":["night",()=>mt(60,80,96)+ico("crescent-moon",90,20,26)],
"雨孩哭":["sky",()=>ico("cloud-with-rain",60,20,46)+ico("crying-face",60,66,40)],"雨孩笑":["sky",()=>ico("cloud-with-rain",60,20,46)+ico("beaming-face-with-smiling-eyes",60,66,40)],"日孩笑":["sky",()=>ico("sun",60,20,34)+ico("beaming-face-with-smiling-eyes",60,66,40)],
"草冒":["sky",()=>'<rect y="68" width="120" height="32" fill="#9b6b43"/><path d="M0 68Q30 62 60 68T120 68" stroke="#7d5433" stroke-width="3" fill="none"/>'+ico("herb",60,50,42)],"花冒":["sky",()=>'<rect y="68" width="120" height="32" fill="#9b6b43"/><path d="M0 68Q30 62 60 68T120 68" stroke="#7d5433" stroke-width="3" fill="none"/>'+ico("tulip",60,48,44)],"土空":["sky",()=>'<rect y="68" width="120" height="32" fill="#9b6b43"/><path d="M0 68Q30 62 60 68T120 68" stroke="#7d5433" stroke-width="3" fill="none"/>'],"日草":["sky",()=>'<rect y="68" width="120" height="32" fill="#9b6b43"/><path d="M0 68Q30 62 60 68T120 68" stroke="#7d5433" stroke-width="3" fill="none"/>'+ico("sun",94,20,32)+ico("herb",46,50,42)+ico("high-voltage",72,36,20)],
"機沒電":["plain",()=>ico("mobile-phone",38,50,58)+ico("low-battery",88,50,44)],"機有電":["plain",()=>ico("mobile-phone",38,50,58)+ico("battery",88,50,44)],"車沒電":["plain",()=>ico("automobile",38,52,54)+ico("low-battery",88,50,44)],
"日山後":["sky",()=>ico("sun",84,40,46)+mt(54,84,96)],
"空虹":["sky",()=>ico("rainbow",60,40,84)],"鳥空":["sky",()=>ico("cloud",24,22,26)+ico("cloud",98,34,22)+ico("bird",60,30,38)],"鳥木":["sky",()=>ico("deciduous-tree",60,54,78)+ico("bird",60,14,24)],"魚水":["water",()=>ico("fish",60,52,44)],
"媽看鳥":["sky",()=>ico("woman",28,62,52)+'<path d="M46 48L76 32" stroke="#556" stroke-width="2.2" stroke-dasharray="3 4" stroke-linecap="round"/>'+ico("bird",92,26,32)],"媽看花":["sky",()=>ico("woman",28,62,52)+'<path d="M46 58L76 66" stroke="#556" stroke-width="2.2" stroke-dasharray="3 4" stroke-linecap="round"/>'+ico("tulip",94,66,36)],"爸看鳥":["sky",()=>ico("man-beard",28,62,52)+'<path d="M46 48L76 32" stroke="#556" stroke-width="2.2" stroke-dasharray="3 4" stroke-linecap="round"/>'+ico("bird",92,26,32)],
"草花":["sky",()=>ico("herb",34,62,44)+ico("rose",86,60,44)],"草草":["sky",()=>ico("herb",34,62,44)+ico("herb",86,62,44)],"花花":["sky",()=>ico("rose",34,60,44)+ico("rose",86,60,44)],
"蜓花":["sky",()=>ico("tulip",60,70,40)+dfly(60,32,40)],"鳥花":["sky",()=>ico("tulip",60,70,40)+ico("bird",60,30,30)],"蜓草":["sky",()=>ico("herb",60,70,40)+dfly(60,32,40)],"蜻蜓":["sky",()=>dfly(60,46,84)],
"鳥虹":["sky",()=>ico("rainbow",70,36,76)+ico("bird",22,64,34)],"三色":["plain",()=>ico("red-circle",24,50,30)+ico("green-circle",60,50,30)+ico("blue-circle",96,50,30)],
"坡跑":["sky",()=>'<path d="M-6 100Q60 26 126 100z" fill="#7cc46a"/>'+ico("person-running",62,36,38)],"坡走":["sky",()=>'<path d="M-6 100Q60 26 126 100z" fill="#7cc46a"/>'+ico("person-walking",62,36,38)],"河跑":["river",()=>ico("person-running",60,76,36)],
"風花":["sky",()=>ico("wind-face",22,40,34)+ico("leaf-fluttering-in-wind",54,24,18)+'<g transform="rotate(20 84 92)">'+ico("tulip",84,66,40)+"</g>"],"風木":["sky",()=>ico("wind-face",22,40,34)+ico("leaf-fluttering-in-wind",54,22,18)+'<g transform="rotate(14 86 92)">'+ico("deciduous-tree",86,54,68)+"</g>"],"雨花":["sky",()=>ico("cloud-with-rain",60,20,44)+ico("tulip",60,70,38)],
"坡音":["sky",()=>'<path d="M-6 100Q60 26 126 100z" fill="#7cc46a"/>'+ico("musical-notes",60,34,34)+ico("musical-note",28,58,18)+ico("musical-note",94,56,18)],"河音":["river",()=>ico("musical-notes",60,62,32)],"坡花":["sky",()=>'<path d="M-6 100Q60 26 126 100z" fill="#7cc46a"/>'+flowers([[38,66],[60,48],[84,66]],"tulip",22)],
"鳥林":["sky",()=>ico("deciduous-tree",24,52,62)+ico("deciduous-tree",96,52,62)+ico("bird",60,52,30)],"人林":["sky",()=>ico("deciduous-tree",24,52,62)+ico("deciduous-tree",96,52,62)+ico("person-standing",60,60,44)],"河中花":["river",()=>ico("cherry-blossom",60,64,24)],
"林":["sky",()=>ico("deciduous-tree",40,54,60)+ico("deciduous-tree",80,54,60)],
 "休":["sky",()=>ico("deciduous-tree",74,46,78)+kid(42,84,46)],
 "河":["river",()=>""],"大人":["plain",()=>kid(60,88,84,1)],"沙":["plain",()=>'<circle cx="60" cy="26" r="7" fill="#c29a5b"/><circle cx="34" cy="66" r="7" fill="#c29a5b"/><circle cx="86" cy="66" r="7" fill="#c29a5b"/>'],
 "上圖":["plain",()=>'<path d="M14 68H106" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/>'+ico("soccer-ball",60,46,36)],
 "下圖":["plain",()=>'<path d="M14 34H106" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/>'+ico("soccer-ball",60,58,36)],
 // 案子 1
 "f:左小":["water",()=>ico("fish",60,50,38)+'<path d="M30 80H12M18 74L11 80 18 86" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 "f:右小":["water",()=>ico("fish",60,50,38,1)+'<path d="M90 80H108M102 74L109 80 102 86" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 "f:左大":["water",()=>ico("fish",60,42,92)+'<path d="M30 88H12M18 82L11 88 18 94" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 "b:右":["sea",()=>boat(52,64,40)+'<path d="M52 56V24L74 48z" fill="#fff"/><path d="M84 34H108M100 27L109 34 100 41" stroke="#e4572e" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 "b:左":["sea",()=>boat(68,64,40)+'<path d="M68 56V24L46 48z" fill="#fff"/><path d="M36 34H12M20 27L11 34 20 41" stroke="#e4572e" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 "c:右":["sky",()=>carW(50,72)+'<path d="M84 28H108M100 21L109 28 100 35" stroke="#e4572e" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 "人船":["sea",()=>kid(60,60,46)+boat(60,66,60)],"人門":["sky",()=>doorO(40,82,0)+kid(82,84,50)],"魚船":["sea",()=>ico("fish",60,44,34)+boat(60,66,60)],
 "山船":["sea",()=>mt(60,63,96)+boat(60,78,42)+'<path d="M60 70V44L78 64z" fill="#fff" stroke="#9bb"/>'],"山車":["sky",()=>mt(60,78,104)+carW(58,82,"",.8)],
 "木船":["sea",()=>ico("deciduous-tree",60,38,56)+boat(60,78,42)+'<path d="M60 70V44L78 64z" fill="#fff" stroke="#9bb"/>'],
 "人魚船":["sea",()=>kid(46,60,44)+ico("fish",78,46,26)+boat(60,66,68)],
 "魚船人岸":["sea",()=>'<path d="M0 56H34V100H0z" fill="#8fd17a"/>'+kid(16,60,44)+ico("fish",78,46,28)+boat(78,66,52)],
 "人船魚水":["sea",()=>kid(66,58,44)+boat(66,64,54)+ico("fish",24,84,28)],
 // 2
 "車花":["sky",()=>ico("tulip",60,32,34)+carW(58,74)],"船花":["sea",()=>ico("tulip",60,42,36)+boat(60,66,60)],"車魚":["sky",()=>ico("fish",58,34,34)+carW(58,74)],
 "山船2":["sea",()=>mt(60,63,96)+boat(60,78,42)],"木車":["sky",()=>ico("deciduous-tree",60,42,68)+carW(58,82,"",.8)],
 "門開人":["sky",()=>doorO(44,82,1)+kid(82,88,50)],"門關人":["sky",()=>doorO(44,82,0)+kid(82,88,50)],"門開魚":["sky",()=>doorO(44,82,1)+ico("fish",84,68,34)],
 "門手印":["sky",()=>doorO(60,86,0)+hand(60,52,30)],"車手印":["sky",()=>carW(56,70,"",1.35)+hand(52,68,24)],"門花":["sky",()=>doorO(60,86,0)+ico("tulip",60,52,30)],
 "花笑":["sky",()=>'<path d="M60 92V56" stroke="#3b9b45" stroke-width="5"/><ellipse cx="72" cy="80" rx="12" ry="5" fill="#3b9b45" transform="rotate(-25 72 80)"/>'+[0,60,120,180,240,300].map(a=>`<circle cx="${60+20*Math.cos(a*Math.PI/180)}" cy="${40+20*Math.sin(a*Math.PI/180)}" r="13" fill="#ff7bac"/>`).join("")+ico("smiling-face-with-smiling-eyes",60,40,32)],
 "木笑":["sky",()=>ico("deciduous-tree",60,50,84)+ico("smiling-face-with-smiling-eyes",60,38,30)],
 "花魚":["sky",()=>'<path d="M60 92V56" stroke="#3b9b45" stroke-width="5"/>'+[0,60,120,180,240,300].map(a=>`<circle cx="${60+20*Math.cos(a*Math.PI/180)}" cy="${40+20*Math.sin(a*Math.PI/180)}" r="13" fill="#ff7bac"/>`).join("")+ico("fish",60,40,30)],
 // 3
 "泡多大":["sky",()=>bubs([[28,30,19],[68,24,17],[98,48,18],[52,62,20],[20,76,15],[88,82,15]])],"泡多小":["sky",()=>bubs([[28,30,5],[68,24,6],[98,48,5],[52,62,6],[20,76,5],[88,82,6]])],"泡一大":["sky",()=>bubs([[60,48,32]])],
 "魚大泡小":["water",()=>ico("fish",76,54,82)+bubs([[26,48,4],[18,36,5],[28,24,4],[16,16,5]])],"魚小泡大":["water",()=>ico("fish",94,66,32)+bubs([[60,54,14],[28,36,20]])],"魚大泡大":["water",()=>ico("fish",80,58,76)+bubs([[24,56,13],[24,22,18]])],
 "山上家":["sky",()=>mt(60,92,130)+home(60,30,36)],"水上家":["sea",()=>home(60,68,56)],"山上車":["sky",()=>mt(60,92,130)+carW(60,22,"",.5)],
 "孩大車":["sky",()=>kid(16,86,34)+carW(72,72,"",1.35)],"孩小車":["sky",()=>kid(36,86,62)+carW(88,82,"",.55)],"孩大船":["sea",()=>'<path d="M0 60H26V100H0z" fill="#8fd17a"/>'+kid(12,64,34)+boat(74,70,78)+'<path d="M72 58V8L104 48z" fill="#fff"/>'],
 "家多花":["sky",()=>home(60,72,72)+flowers([[14,86],[32,90],[50,88],[74,90],[92,88],[108,84]],"tulip",20)],"家多木":["sky",()=>home(60,72,66)+[[14,74],[104,74],[30,82],[90,82]].map(a=>ico("deciduous-tree",a[0],a[1],34)).join("")],"家一花":["sky",()=>home(60,72,72)+ico("tulip",34,86,22)],
 // 4
 "爸孩車":["sky",()=>dad(46,72,62)+kid(72,70,44)+carW(58,78,"",1.15)],"爸車":["sky",()=>dad(58,72,62)+carW(58,78,"",1.15)],"爸孩船":["sea",()=>dad(44,64,62)+kid(76,62,44)+boat(60,68,70)],
 "頭花":["plain",()=>face(60,66,62)+ico("tulip",60,22,34)],"頭魚":["plain",()=>face(60,66,62)+ico("fish",60,24,36)],
 "船下魚":["sea",()=>boat(60,58,56)+'<path d="M60 50V16L82 42z" fill="#fff" stroke="#9bb"/>'+ico("fish",60,85,26)],"船下花":["sea",()=>boat(60,58,56)+'<path d="M60 50V16L82 42z" fill="#fff" stroke="#9bb"/>'+ico("tulip",60,85,26)],
 "想魚":["sky",()=>kid(26,90,54)+cloudT(76,34,72,ico("fish",2,-4,42))+'<circle cx="44" cy="54" r="4" fill="#fff" stroke="#8b97b5"/>'],"想車":["sky",()=>kid(26,90,54)+cloudT(76,34,72,carW(0,-1,"",.55))+'<circle cx="44" cy="54" r="4" fill="#fff" stroke="#8b97b5"/>'],"想花":["sky",()=>kid(26,90,54)+cloudT(76,34,72,ico("tulip",2,-4,34))+'<circle cx="44" cy="54" r="4" fill="#fff" stroke="#8b97b5"/>'],
 "山上兩孩":["sky",()=>mt(60,96,136)+kid(50,32,30)+kid(70,32,30,1)+ico("soccer-ball",86,34,10)],"山上一孩":["sky",()=>mt(60,96,136)+kid(60,32,32,1)],"水上兩孩":["sea",()=>kid(46,58,44)+kid(74,58,44,1)+boat(60,66,62)],
 // 5
 "球外星":["night",()=>`<circle cx="60" cy="50" r="38" fill="#bfe8ff" fill-opacity=".35" stroke="#dff" stroke-width="4"/>`+ico("alien",60,52,46)],"球孩":["night",()=>`<circle cx="60" cy="50" r="38" fill="#bfe8ff" fill-opacity=".35" stroke="#dff" stroke-width="4"/>`+kid(60,76,46)],"家外星":["night",()=>home(60,86,90,ico("alien",-14,-18,19))],
 "車空":["sky",()=>carW(56,68,"",1.35)],"車人":["sky",()=>carW(56,68,"",1.35)+'<g transform="translate(56 68) scale(1.35)">'+ico("boy",-5,-17,13)+ico("girl",9,-17,13)+'</g>'],"船空":["sea",()=>boat(60,66,70)],
 "河多魚":["river",()=>[[22,54,0],[48,64,1],[72,56,0],[98,62,1],[34,78,0],[84,76,0]].map(a=>ico("fish",a[0],a[1],20,a[2])).join("")],"河一魚":["river",()=>ico("fish",60,64,24)],"河多花":["river",()=>flowers([[22,56],[44,66],[66,58],[92,64],[34,76],[80,78]],"cherry-blossom",16)],
 "門兩孩球":["sky",()=>doorO(24,80,0)+kid(60,88,42)+kid(104,88,42)+ico("soccer-ball",82,86,15)],"門一孩球":["sky",()=>doorO(24,80,0)+kid(66,88,42)+ico("soccer-ball",88,86,15)],"門兩孩車":["sky",()=>doorO(20,72,0)+kid(50,72,38)+kid(68,72,38)+carW(84,84,"",.7)],
 "外星船花":["sea",()=>ico("alien",44,42,38)+ico("tulip",80,44,32)+boat(60,66,72)],"外星船魚":["sea",()=>ico("alien",44,42,38)+ico("fish",80,46,30)+boat(60,66,72)],"孩船花":["sea",()=>kid(44,60,46)+ico("tulip",80,44,32)+boat(60,66,72)],
 // 6
 "金魚泡":["water",()=>ico("goldfish",76,58,54)+bubs([[40,46,7],[26,30,9],[44,16,6]])],"金魚":["water",()=>ico("goldfish",60,54,62)],"青魚泡":["water",()=>ico("fish",76,58,54)+bubs([[40,46,7],[26,30,9],[44,16,6]])],
 "紅花兩":["sky",()=>ico("rose",38,56,58)+ico("rose",82,56,58)],"紅花一":["sky",()=>ico("rose",60,56,62)],"黃花兩":["sky",()=>ico("sunflower",38,56,58)+ico("sunflower",82,56,58)],
 "缸滿泡":["plain",()=>bowl(60,54,96,bubs([[-26,-4,8],[-10,-8,7],[8,-4,8],[26,-6,7],[-28,12,7],[-14,8,8],[2,12,7],[18,10,8],[31,8,5],[-16,24,6],[0,26,6],[15,25,6]]))],"缸魚":["plain",()=>bowl(60,54,96,ico("goldfish",0,4,40))],"缸花":["plain",()=>bowl(60,54,96,ico("tulip",0,2,42))],
 "船兩孩說":["sea",()=>kid(38,60,42)+kid(82,60,42)+boat(60,66,78)+talk(30,16)+talk(90,16)],"山兩孩說":["sky",()=>mt(60,74,110)+kid(38,90,42)+kid(82,90,42)+talk(26,42)+talk(94,42)],"船一孩說":["sea",()=>kid(60,60,42)+boat(60,66,78)+talk(80,18)],
 "紅魚搖":["water",()=>ico("redfish",50,52,64)+wag(90,52)],"青魚搖":["water",()=>ico("fish",50,52,64)+wag(90,52)],"紅車":["sky",()=>carW(56,68,"",1.3)],
 // 7
 "門福":["sky",()=>doorO(60,88,0)+fu(60,54,20)],"車福":["sky",()=>carW(56,68,"",1.35)+fu(54,68,15)],
 "春花":["sky",()=>ico("sun",100,18,24)+ico("cherry-blossom",28,30,24)+ico("cherry-blossom",58,22,22)+flowers([[16,74],[38,80],[60,74],[82,80],[104,74]],"tulip",26)],"雪木":["snow",()=>ico("evergreen-tree",40,56,52)+ico("evergreen-tree",84,58,46)+[[20,20],[60,14],[96,24],[62,40]].map(a=>ico("snowflake",a[0],a[1],13)).join("")],"月花":["night",()=>ico("crescent-moon",92,20,24)+'<path d="M36 90V66M70 90V66" stroke="#3b9b45" stroke-width="4" stroke-linecap="round"/><path d="M29 66Q36 50 43 66zM63 66Q70 50 77 66z" fill="#7fbf6a"/>'],
 "房空":["sky",()=>home(60,86,104)],"房人":["sky",()=>home(60,86,104,ico("boy",-14,-18,18))],
 "家爸船":["sea",()=>'<path d="M0 60H52V100H0z" fill="#8fd17a"/>'+home(26,72,48)+dad(88,62,48)+boat(88,68,46)],"爸家船":["sea",()=>'<path d="M0 60H52V100H0z" fill="#8fd17a"/>'+home(26,72,48,ico("man-beard",-14,-18,19))+boat(88,68,46)],"家爸車":["sky",()=>home(28,80,52)+dad(86,74,48)+carW(86,80,"",.8)],
 "家多人":["sky",()=>home(60,66,72)+[14,34,54,74,92,108].map((x,i)=>kid(x,92-(i%2)*4,30)).join("")],"家一人":["sky",()=>home(60,66,72)+kid(36,92,32)]
};
// 數量圖：十格框，每排五個（一到十）
for(let n=1;n<=10;n++)SC["n"+n]=["num",()=>Array.from({length:10},(_,i)=>{const x=20+i%5*20,y=i<5?38:62;return `<rect x="${x-9}" y="${y-11}" width="18" height="22" rx="3" fill="#fff" stroke="#c9b78f" stroke-width="1.2"/>${i<n?`<circle cx="${x}" cy="${y}" r="7" fill="#e4572e"/>`:""}`}).join("")];
BG.num=BG.num||'<rect width="120" height="100" fill="#fff6dd"/>';
const scene=k=>{const s=SC[k]||["plain",()=>""];return `<svg viewBox="0 0 120 100" class="sc">${BG[s[0]]}${s[1]()}</svg>`};
const row=l=>`<svg viewBox="0 0 120 100" class="sc"><rect width="120" height="100" fill="#efe6d3"/>${l.map((n,i)=>ico(n,21+i*39,50,37)).join("")}</svg>`;
const pic=p=>!p?"":p.startsWith("s:")?scene(p.slice(2)):`<svg viewBox="0 0 120 100" class="sc"><rect width="120" height="100" fill="#fff6dd"/>${ico(p,60,50,78)}</svg>`;

// 小牛偵探、橡皮擦大盜（原創；v9 起是 3D 算圖，圖在 t3/，模型程式在 source/build.txt 的 t3d/chars.py）
let FIT="";// 小牛現在穿哪一套：""、ball、space、hero
const OX=(m="")=>`<svg viewBox="0 0 160 200" class="ox" style="overflow:visible"><image href="t3/ox${FIT?"_"+FIT:""}${m?"_"+m:""}.webp" x="-8" y="-20" width="179.7" height="224.6"/></svg>`;
const TH=(m="")=>`<svg viewBox="0 0 140 170" class="th" style="overflow:visible"><image href="t3/th${m?"_"+m:""}.webp" x="-7" y="2" width="153.9" height="179.5"/></svg>`;

// 城鎮的八棟房子（240x260，地面在 y=250）
const SIGN=(x,y,w,c,on,col)=>`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="${-w/2}" width="${w}" height="${w}" rx="8" fill="#fffdf5" stroke="${col}" stroke-width="5"/>${on?`<text y="${w*.31}" text-anchor="middle" font-size="${w*.82}" font-family="WK" fill="#1d2b2f">${c}</text>`:`<path d="M${-w*.28} ${w*.1}q${w*.1}-${w*.3} ${w*.2} 0t${w*.2} 0 ${w*.16}-${w*.1}" stroke="#cfc8b8" stroke-width="${w*.1}" fill="none" stroke-linecap="round"/>`}</g>`;
const HOUSE=[
 (c,on)=>`<path d="M6 250Q4 150 48 118 60 60 118 58 190 54 200 124 238 150 234 250z" fill="#a58c73"/><path d="M48 118Q80 100 92 130M200 124Q170 120 168 150M118 58Q112 84 132 92" stroke="#7d6650" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M72 250Q70 170 120 168T168 250z" fill="#3a2f2a"/><path d="M20 250Q30 222 44 250zM196 250Q210 216 224 250z" fill="#5aa65a"/><circle cx="96" cy="222" r="6" fill="#ffcf4d"/><circle cx="140" cy="216" r="5" fill="#ffcf4d"/>${SIGN(120,122,62,c,on,"#e4572e")}`,
 (c,on)=>`<rect y="212" width="240" height="40" fill="#3aa7d8"/><path d="M0 220q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0" stroke="#fff" stroke-width="4" fill="none"/><path d="M20 206H150V218H20z" fill="#a9662d"/><path d="M34 218V250M80 218V250M134 218V250" stroke="#7a4a21" stroke-width="9"/><rect x="34" y="118" width="92" height="90" fill="#fff"/><path d="M24 120L80 66 136 120z" fill="#1b86b8"/><rect x="98" y="164" width="20" height="44" fill="#1b86b8"/><path d="M154 204H234L218 230H170z" fill="#e4572e"/><path d="M192 200V104L228 184z" fill="#fff" stroke="#c9d6dd" stroke-width="2"/><path d="M186 200V122L160 188z" fill="#ffcf4d"/>${SIGN(66,158,50,c,on,"#1b86b8")}`,
 (c,on)=>`<path d="M30 250V140Q32 74 120 70 208 74 210 140V250z" fill="#d9f5e6"/><path d="M30 140H210M75 250V88M165 250V88M30 195H210" stroke="#3fa27a" stroke-width="6"/><path d="M30 250V140Q32 74 120 70 208 74 210 140V250" stroke="#3fa27a" stroke-width="8" fill="none"/>${[[18,232,"tulip"],[52,236,"rose"],[86,236,"sunflower"],[156,236,"tulip"],[190,236,"rose"],[224,232,"sunflower"]].map(a=>ico(a[2],a[0],a[1],44)).join("")}${SIGN(120,152,64,c,on,"#d4568c")}`,
 (c,on)=>`${ico("deciduous-tree",56,172,160)}<path d="M120 236H228M130 236V250M218 236V250" stroke="#8a4f24" stroke-width="9" stroke-linecap="round"/><path d="M124 214H224" stroke="#a9662d" stroke-width="9" stroke-linecap="round"/>${bubble(150,84,24)}${bubble(200,56,17)}${bubble(206,112,14)}<path d="M174 206V178" stroke="#0b6f66" stroke-width="8"/>${SIGN(174,152,58,c,on,"#0f9b8e")}`,
 (c,on)=>`<rect x="14" y="140" width="212" height="110" fill="#ffd976"/><path d="M8 142L40 112H200L232 142z" fill="#d0562f"/><rect x="82" y="84" width="76" height="166" fill="#fff0c2"/><path d="M74 88L120 44 166 88z" fill="#d0562f"/><path d="M120 44V14" stroke="#555" stroke-width="4"/><path d="M121 14H152L144 24 152 34H121z" fill="#1b86b8"/>${[28,54,170,196].map(x=>`<rect x="${x}" y="164" width="18" height="26" rx="2" fill="#8fd6f2" stroke="#fff" stroke-width="3"/>`).join("")}<path d="M100 250V204Q120 188 140 204V250z" fill="#8a4f24"/>${SIGN(120,136,54,c,on,"#e59a00")}`,
 (c,on)=>`<rect x="40" y="150" width="160" height="100" fill="#8f8ff0"/><path d="M40 152Q40 66 120 62T200 152z" fill="#d9dcff"/><path d="M108 64L150 40 164 66 128 96z" fill="#5b5bd6"/><path d="M148 38L176 22 190 50 164 66z" fill="#3f3fae"/><path d="M40 152H200" stroke="#5b5bd6" stroke-width="8"/><path d="M176 250V210Q176 200 168 200T160 210V250z" fill="#3f3fae"/>${ico("star",30,60,34)}${ico("star",212,100,24)}${SIGN(98,196,60,c,on,"#5b5bd6")}`,
 (c,on)=>`<rect x="20" y="110" width="200" height="140" rx="10" fill="#2f9fc4"/><path d="M12 112Q60 78 120 104 180 78 228 112V128H12z" fill="#e8703a"/><rect x="34" y="176" width="172" height="58" rx="8" fill="#bfeeff"/>${ico("goldfish",74,204,44)}${ico("fish",166,206,38,1)}${bubble(116,196,6)}${bubble(122,216,4)}<path d="M20 128Q34 142 48 128 62 142 76 128M164 128Q178 142 192 128 206 142 220 128" stroke="#fff" stroke-width="5" fill="none"/>${SIGN(120,128,60,c,on,"#e8703a")}`,
 (c,on)=>`<rect x="26" y="138" width="188" height="112" fill="#f2b9a0"/><path d="M4 142Q40 128 56 96H184Q200 128 236 142z" fill="#5b2c22"/><path d="M4 142H236" stroke="#3e1c15" stroke-width="8" stroke-linecap="round"/><path d="M92 250V166H148V250z" fill="#a01522"/><path d="M120 166V250" stroke="#5d0c14" stroke-width="3"/><rect x="66" y="166" width="17" height="72" fill="#d81e2c"/><rect x="157" y="166" width="17" height="72" fill="#d81e2c"/><circle cx="42" cy="172" r="13" fill="#ff4d3a"/><path d="M42 146V159M42 185V198" stroke="#ffcf4d" stroke-width="4"/><circle cx="198" cy="172" r="13" fill="#ff4d3a"/><path d="M198 146V159M198 185V198" stroke="#ffcf4d" stroke-width="4"/>${SIGN(120,112,54,c,on,"#c8102e")}`
];
// 下學期的房子
HOUSE[8]=(c,on)=>`<rect x="8" y="228" width="224" height="24" rx="8" fill="#e9cf8d"/>${ico("sun",120,74,128)}<rect x="52" y="150" width="136" height="82" rx="8" fill="#ffe9a8"/><path d="M40 152L62 112H178L200 152z" fill="#27407a"/><path d="M84 112L74 152M120 112V152M156 112L166 152M51 132H189" stroke="#8fb4ff" stroke-width="3"/>${SIGN(120,192,56,c,on,"#d98a00")}`;
HOUSE[9]=(c,on)=>`<rect y="222" width="240" height="30" fill="#3aa7d8"/>${ico("rainbow",120,116,226)}<path d="M8 236Q120 128 232 236" stroke="#a9662d" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M40 204V182M80 176V152M160 176V152M200 204V182M38 182Q120 108 202 182" stroke="#7a4a21" stroke-width="6" fill="none" stroke-linecap="round"/>${SIGN(120,150,56,c,on,"#3b7dd8")}`;
HOUSE[10]=(c,on)=>`${ico("evergreen-tree",40,150,150)}${ico("deciduous-tree",200,150,150)}<rect x="54" y="204" width="132" height="46" rx="6" fill="#8a4f24"/><path d="M54 204Q120 96 186 204z" fill="#e4572e"/><path d="M74 204Q120 132 166 204z" fill="#fff4d6"/>${ico("musical-notes",120,56,58)}${ico("musical-note",70,92,30)}${ico("musical-note",170,92,30)}${SIGN(120,180,52,c,on,"#2e8b57")}`;
// 房子改用 3D 圖（t3/*.webp）；上面的 HOUSE 是舊的平面畫法，留著備用
const M3=["cave","dock","garden","park","school","observatory","aquarium","thief","sunplaza","rainbow","music"];
const building=(i,on)=>`<span class="bd b3 ${on?"":"er"}" style="--c:${CT.cases[i].col}"><img src="t3/${CT.cases[i].m3||M3[i]}.webp" alt="" draggable="false"><b class="pin">${on?CT.cases[i].sign:"？"}</b></span>`;

// 象形字：古字形（0–100 座標，筆順和今天的字一一對應，才能一筆一筆變過去）
const OLD={
"日":[[30,20,16,38,16,62,30,80],[30,20,50,12,70,20,84,38,84,62,70,80],[44,50,56,50],[30,80,50,88,70,80]],
"月":[[60,8,36,24,26,50,36,76,60,92],[60,8,50,28,47,50,50,72,60,92],[34,42,43,46],[34,56,43,58]],
"山":[[32,84,50,16,68,84],[8,84,22,44,36,82],[64,82,78,44,92,84]],
"木":[[18,20,28,42,50,52,72,42,82,20],[50,8,50,92],[50,54,34,66,24,90],[50,54,66,66,76,90]],
"水":[[50,6,40,28,58,50,42,72,50,94],[24,40,18,54,26,68],[78,14,72,26,80,40],[76,58,70,70,78,86]],
"人":[[56,12,38,34,24,58],[56,12,56,44,62,66,56,92]],
"手":[[28,12,34,32,50,42,66,32,72,12],[14,28,28,50,50,58,72,50,86,28],[10,50,28,68,50,74,72,68,90,50],[50,6,50,50,46,94]],
"門":[[14,10,14,92],[14,12,44,12,44,54],[14,32,44,32],[14,52,44,52],[56,12,56,54],[56,12,86,12,86,92],[56,32,86,32],[56,52,86,52]],
"上":[[38,44,62,44],[38,45,62,45],[12,64,50,72,88,64]],
"下":[[12,36,50,28,88,36],[38,56,62,56],[38,57,62,57]],
"小":[[50,18,50,36],[30,58,24,74],[70,58,76,74]],
"魚":[[50,4,38,14,30,30],[50,4,62,14,70,30],[30,30,22,50,34,70,47,79],[70,30,78,50,66,70,53,79],[30,42,50,48,72,42],[50,24,50,72],[28,58,50,64,72,58],[48,78,32,95],[49,80,43,93],[51,80,57,93],[52,78,68,95]],
"車":[[34,8,66,8],[50,20,28,30,20,50,28,70,50,80],[50,20,72,30,80,50,72,70,50,80],[20,50,80,50],[40,50,60,50],[34,92,66,92],[50,8,50,92]],
"子":[[50,8,36,12,32,24,40,36,50,38,60,36,68,24,64,12,50,8],[50,38,50,66,58,92],[14,34,32,54,50,50,68,54,86,34]],
"大":[[12,54,30,38,50,34,70,38,88,54],[50,6,50,48,26,92],[50,48,62,66,76,92]],
"天":[[50,4,39,9,39,21,50,26,61,21,61,9,50,4],[12,54,30,42,50,38,70,42,88,54],[50,26,50,56,28,94],[50,56,62,70,74,94]]
};
const OLDPIC={"日":"sun","月":"crescent-moon","山":"mountain","木":"deciduous-tree","水":"water-wave","人":"person-standing","手":"raised-hand","門":"door","上":"s:上圖","下":"s:下圖","小":"s:沙","魚":"fish","車":"wheel","子":"baby","大":"s:大人","天":"s:大人"};

// ---------- 追大盜：背影小牛、車子、路邊景物（都是原創） ----------
// 每一關的包裹（100x110，原創）；順序和 CT.pk 相同
// 25 種包裹（3D 算圖，t3/pk_案子_關.webp）
const PACK=[4,3,3,3,3,3,3,3].map((n,c)=>Array.from({length:n},(_,k)=>`<image href="t3/pk_${c}_${k}.webp" x="-16.5" y="-28.5" width="133" height="148"/>`));
const THS=(c,k)=>`<svg viewBox="0 0 200 180"><g class="sack" transform="translate(-4 38) rotate(-8 50 60)"><g transform="scale(1.08)">${PACK[c][k]}</g></g><g transform="translate(54 6)">${TH("look").replace("<svg",'<svg width="140" height="170"')}</g></svg>`;
// 每個案子騎不同的車（下學期跟著借用的場景走）
const RIDES=["cart","boat","scoot","scoot","scoot","ufo","sub","scoot"];
const OXB=(c,lv=0)=>`<svg viewBox="0 0 160 215" style="overflow:visible"><image href="t3/ride_${RIDES[c.road&&c.road[lv]?c.road[lv][0]:c.id%8]}${FIT?"_"+FIT:""}.webp" x="-23.3" y="0" width="206.6" height="241"/></svg>`;
// 路邊景物、天空、遠景都是 3D 算圖：t3/p_名.webp、k_名.webp、far編號.webp、roof編號.webp
const PSZ={flag:1.12,vent:1.15,light:1.15,orange:1.08,redt:1.08,plum:1.08,spine:1.08,snowm:1.23,street:1.08,bldg:1.15,nbldg:1.15,lolly:1.08,candy:1.27,coral:1.08,coral2:1.08,starf:.85,crack:1.15,sailboat:1.35,fish:1.23,goldfish:1.23,redfish:1.23,tulip:1.12,sunflower:1.08,"deciduous-tree":1.08,"evergreen-tree":1.08,"soccer-ball":.88,star:.85,alien:1.15,"crescent-moon":.92,"house-with-garden":1.35,"cherry-blossom":.85};// 圖框比標準大的景物，畫的時候放大回來
const IM={},im3=n=>IM[n]||(IM[n]=Object.assign(new Image,{onload(){this.ok=1},src:`t3/${n}.webp`}));
const ROAD=[[
 {sky:"#4a3b45",far:"spike",fc:"#5f4d57",roof:1,g1:"#7d6250",g2:"#735948",road:"#cbb08c",road2:"#c1a581",edge:"#4d3d33",line:"#8c6a48",rail:1,dust:"#d8c2a8",props:["rock","torch","rock","torch"]},
 {sky:"#2a1f55",far:"spike",fc:"#4b3a8c",roof:1,fx:"spark",g1:"#3b2f73",g2:"#352a69",road:"#7c6bd0",road2:"#7463c8",edge:"#7fe0e8",line:"#d8f4ff",rail:1,dust:"#d8c8ff",props:["pgem","gem","pgem","gem"],size:{pgem:1.4,gem:1.2}},
 {sky:"#0f3a40",far:"hill",fc:"#1b5a5e",roof:1,fx:"fire",g1:"#1f6d63",g2:"#1b645b",road:"#9fcf9a",road2:"#94c590",edge:"#0f3a40",line:"#e0508c",dust:"#d8fff0",props:["mush","mushb","mush","mushb"],size:{mush:1.4,mushb:1.1}},
 {sky:"#4a1a1c",far:"volcano",fc:"#2c1216",roof:0,fx:"ember",g1:"#ff7a2e",g2:"#ff9440",road:"#6b4a4c",road2:"#634345",edge:"#2c1216",line:"#ffcf4d",dust:"#ffb27a",props:["lava","vent","lava","lava"],size:{lava:1.2,vent:1.2}}
],[
 {sky:"#a9e3f5",far:"hill",fc:"#4c9dbb",sk:["sun","cloud"],g1:"#2b95c9",g2:"#268bbd",road:"#66c6ea",road2:"#5bbde3",edge:"#eafaff",line:"#fff",dust:"#fff",props:["buoy","sailboat","fish","buoy"],size:{sailboat:1.5}},
 {sky:"#ff9a6b",far:"sea",fc:"#a34a7a",sk:["bigsun","gull"],g1:"#a8548f",g2:"#9d4b86",road:"#f58e8a",road2:"#ee8482",edge:"#ffe2a8",line:"#ffe2a8",dust:"#ffe2c8",props:["sailboat","buoy","light","sailboat"],size:{sailboat:1.5,light:2.2}},
 {sky:"#2b4157",far:"sea",fc:"#1c2f42",sk:["dcloud","moon"],fx:"rain",g1:"#1f4f6b",g2:"#1b4861",road:"#3f7f9c",road2:"#387591",edge:"#9fd4e8",line:"#ffcf4d",dust:"#d8f4ff",props:["light","buoy","buoy","fish"],size:{light:2.3}}
],[
 {sky:"#ffe0ec",far:"hill",fc:"#e58fb5",sk:["cloud"],fx:"petal",g1:"#7fc66b",g2:"#75bc61",road:"#f6e3b8",road2:"#efdaaa",edge:"#fffdf5",line:"#d4568c",dust:"#fffdf5",props:["tulip","sunflower","rose","tulip"]},
 {sky:"#ffe9b8",far:"trees",fc:"#d9843a",sk:["sun"],fx:"leaf",g1:"#d6a24a",g2:"#cd9840",road:"#a9714a",road2:"#a06a44",edge:"#f6d9a0",line:"#ffe9b8",dust:"#f6d9a0",props:["orange","redt","pump","orange"],size:{orange:1.7,redt:1.6,pump:.6}},
 {sky:"#16264d",far:"trees",fc:"#0f1a38",sk:["moon"],dots:1,fx:"fire",g1:"#1f4a44",g2:"#1b433e",road:"#5f7f9a",road2:"#587690",edge:"#a8d8c0",line:"#ffe27a",dust:"#d8f4ff",props:["grass","sunflower","grass","rose"],size:{grass:1.2}}
],[
 {sky:"#b5ecf2",far:"hill",fc:"#4fb090",sk:["rainbow","cloud"],fx:"bub",g1:"#7ccc87",g2:"#72c27d",road:"#f0dfb8",road2:"#e8d5aa",edge:"#fffdf5",line:"#0f9b8e",dust:"#fffdf5",props:["deciduous-tree","bubble","tulip","bubble"],float:["bubble"],size:{"deciduous-tree":1.5,bubble:.7}},
 {sky:"#d5f0c0",far:"pines",fc:"#3f8f62",sk:["sun"],g1:"#4d9b5c",g2:"#469255",road:"#b98d5e",road2:"#b08456",edge:"#7a5a38",line:"#e8d0a0",dust:"#e8d0a0",props:["evergreen-tree","deciduous-tree","evergreen-tree","mush"],size:{"evergreen-tree":2,"deciduous-tree":1.8,mush:.5}},
 {sky:"#d3e6f5",far:"mount",fc:"#8fb4d4",fx:"snow",g1:"#ffffff",g2:"#edf5fb",road:"#b9d6ea",road2:"#aecee5",edge:"#7fa9c8",line:"#fff",dust:"#fff",props:["spine","snowm","spine","spine"],size:{spine:1.7,snowm:1}}
],[
 {sky:"#bfe8ff",far:"school",fc:"#f2b84b",sk:["cloud"],g1:"#8fcf6d",g2:"#84c562",road:"#dd7747",road2:"#d56d3e",edge:"#fffdf5",line:"#fffdf5",dust:"#ffe0c8",props:["flag","soccer-ball","deciduous-tree","flag"],size:{"deciduous-tree":1.5,"soccer-ball":.55}},
 {sky:"#ffd08a",far:"city",fc:"#e88f5c",sk:["bigsun"],g1:"#cbb9a0",g2:"#c2af95",road:"#7d8790",road2:"#757f88",edge:"#fffdf5",line:"#fff",dust:"#e8ddd0",props:["bldg","street","bldg","deciduous-tree"],size:{bldg:2.1,street:1.5,"deciduous-tree":1.2}},
 {sky:"#23244f",far:"city",fc:"#15163a",win:1,sk:["moon"],dots:1,g1:"#3b3d6b",g2:"#363863",road:"#50547f",road2:"#4a4e78",edge:"#ffcf4d",line:"#ffcf4d",dust:"#c8caea",props:["nbldg","street","nbldg","street"],size:{nbldg:2.2,street:1.5}}
],[
 {sky:"#1b1a45",far:"hill",fc:"#3a388a",dots:1,sk:["ring"],g1:"#28266a",g2:"#232160",road:"#6a6ae6",road2:"#6060da",edge:"#8fdcc8",line:"#ffcf4d",dust:"#ffcf4d",props:["planet","star","alien","crescent-moon"],float:["planet","star","crescent-moon"],size:{star:.6}},
 {sky:"#0c0d22",far:"moonh",fc:"#8b8a9e",dots:1,sk:["earth"],g1:"#a9a8bb",g2:"#a09fb3",road:"#cfceda",road2:"#c5c4d2",edge:"#77768c",line:"#8b8a9e",dust:"#fff",props:["crater","mflag","crater","alien"],size:{crater:1.1,mflag:1.2}},
 {sky:"#5a2a86",far:"clouds",fc:"#ff9fd0",dots:1,fx:"shoot",g1:"#ffb8dc",g2:"#ffadd6",road:"#fff",road2:"#fff",rb:["#ff7b8f","#ffd25e","#6fd3c0"],edge:"#fff",line:"#fff",dust:"#fff",props:["lolly","candy","star","lolly"],float:["star"],size:{lolly:1.3,candy:1.3,star:.7}}
],[
 {sky:"#2fa3c9",far:"hill",fc:"#1b86ab",fx:"bub",ray:1,g1:"#ecd29a",g2:"#e4c88c",road:"#fff0c6",road2:"#f8e6b6",edge:"#d9b46a",line:"#e8703a",dust:"#d8f4ff",props:["weed","goldfish","starf","redfish"],float:["goldfish","redfish"],size:{weed:1.4,starf:.5}},
 {sky:"#071a3a",far:"spike",fc:"#0e2c57",fx:"fire",g1:"#12305c",g2:"#102b54",road:"#2f5f9c",road2:"#2a5791",edge:"#5fe0e8",line:"#5fe0e8",dust:"#9ff0ff",props:["jelly","mushb","jelly","weed"],float:["jelly"],size:{jelly:1.1,weed:1.4}},
 {sky:"#5fd0d6",far:"reef",fc:"#ff8f9d",fx:"bub",ray:1,g1:"#ffd9c0",g2:"#ffceb2",road:"#fff6e6",road2:"#fbeeda",edge:"#ff8f9d",line:"#1ba3a8",dust:"#fff",props:["coral","coral2","redfish","coral"],float:["redfish"],size:{coral:1.4,coral2:1.4}}
],[
 {sky:"#ffc27a",far:"roofs",fc:"#d9583f",g1:"#a83a32",g2:"#9d322b",road:"#f6dcae",road2:"#eed19e",edge:"#ffcf4d",line:"#c8102e",dust:"#fff3da",props:["lamp","house-with-garden","lamp","lamp"],float:["lamp"],size:{"house-with-garden":1.6}},
 {sky:"#1a1440",far:"roofs",fc:"#3a1f5c",dots:1,fx:"works",g1:"#4a2350",g2:"#431f49",road:"#c8505a",road2:"#bf4852",edge:"#ffcf4d",line:"#ffcf4d",dust:"#ffe0a8",props:["lamp","crack","lamp","crack"],float:["lamp"],size:{crack:1.3}},
 {sky:"#d8f0f5",far:"mount",fc:"#9cc7b0",sk:["sun","cloud"],fx:"petal",g1:"#a9d67e",g2:"#9fcd73",road:"#e8d3b0",road2:"#e0c9a3",edge:"#c8102e",line:"#c8102e",dust:"#fff",props:["plum","cherry-blossom","plum","house-with-garden"],size:{plum:1.7,"cherry-blossom":.6,"house-with-garden":1.4}}
]];
ROAD.flat().forEach((T,i)=>T.i=i);
// 遠景與天空（每一幀畫，所以只用簡單形狀）
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const kd=(g,n,x,y,s,a=1)=>{const i=im3("k_"+n);if(i.ok)g.drawImage(i,x-s*a/2,y-s/2,s*a,s)};
const SKY={
 sun:(g,W,H,hy)=>kd(g,"sun",W*.82,hy*.36,hy*.62),
 bigsun:(g,W,H,hy)=>kd(g,"bigsun",W*.5,hy*.98,hy*1.3),
 moon:(g,W,H,hy)=>kd(g,"moon",W*.8,hy*.32,hy*.44),
 ring:(g,W,H,hy)=>kd(g,"ring",W*.8,hy*.36,hy*.7),
 earth:(g,W,H,hy)=>kd(g,"earth",W*.79,hy*.42,hy*.62),
 rainbow:(g,W,H,hy)=>kd(g,"rainbow",W*.5,hy*.5,hy*1.05,2),
 cloud:(g,W,H,hy,T,t)=>{for(const [a,b,s] of[[.14,.3,1],[.62,.18,.7],[.93,.42,.8]])kd(g,"cloud",((a+t*.004)%1.2-.1)*W,b*hy,hy*.5*s)},
 dcloud:(g,W,H,hy)=>{for(const [a,s] of[[.02,1.5],[.3,1.2],[.55,1.6],[.85,1.3]])kd(g,"dcloud",a*W,hy*.1,hy*.62*s)},
 gull:(g,W,H,hy,T,t)=>{for(const [a,b] of[[.2,.3],[.28,.2],[.72,.26]])kd(g,"gull",a*W,b*hy+Math.sin(t*2+a*9)*4,hy*.24)}};
const RN=Array.from({length:200},(_,i)=>{const v=Math.sin(i*12.9898+4)*43758.5453;return v-Math.floor(v)}),rnd=i=>RN[((i%200)+200)%200];
const FAR={
 hill:(g,W,H,hy,o)=>{for(let i=-1;i<=8;i++){const x=i*W/7+o,h=H*(.05+rnd(i+3)*.1);g.moveTo(x-W*.1,hy);g.quadraticCurveTo(x,hy-h*2,x+W*.1,hy)}},
 spike:(g,W,H,hy,o)=>{for(let i=-1;i<=10;i++){const x=i*W/9+o,h=H*(.06+rnd(i+2)*.12);g.moveTo(x-W*.06,hy);g.lineTo(x,hy-h);g.lineTo(x+W*.06,hy)}},
 sea:(g,W,H,hy,o)=>{g.moveTo(W*.02+o,hy);g.quadraticCurveTo(W*.12+o,hy-H*.09,W*.3+o,hy);g.moveTo(W*.72+o,hy);g.quadraticCurveTo(W*.84+o,hy-H*.06,W*.98+o,hy)},
 volcano:(g,W,H,hy,o)=>{for(const [a,s] of[[.22,1],[.78,.75],[.5,.45]]){const x=a*W+o,w=W*.2*s,h=H*.24*s;g.moveTo(x-w,hy);g.lineTo(x-w*.22,hy-h);g.lineTo(x+w*.22,hy-h);g.lineTo(x+w,hy)}g.fill();g.fillStyle="#ff7a2e";g.beginPath();for(const [a,s] of[[.22,1],[.78,.75]]){const x=a*W+o,w=W*.2*s,h=H*.24*s;g.moveTo(x-w*.22,hy-h);g.lineTo(x+w*.22,hy-h);g.lineTo(x+w*.1,hy-h*.55);g.lineTo(x,hy-h*.8);g.lineTo(x-w*.12,hy-h*.4)}},
 trees:(g,W,H,hy,o)=>{g.rect(-60,hy-H*.03,W+120,H*.04);for(let i=-1;i<=16;i++){const x=i*W/15+o,r=H*(.03+rnd(i+4)*.035);g.moveTo(x+r,hy-r*1.2);g.arc(x,hy-r*1.2,r*1.3,0,7)}},
 pines:(g,W,H,hy,o)=>{for(let i=-1;i<=18;i++){const x=i*W/17+o,h=H*(.09+rnd(i+5)*.1);g.moveTo(x-W*.04,hy);g.lineTo(x,hy-h);g.lineTo(x+W*.04,hy)}},
 mount:(g,W,H,hy,o)=>{const M=[[.12,.8],[.36,1.1],[.64,.9],[.9,1.15]];for(const [a,s] of M){const x=a*W+o,h=H*.2*s;g.moveTo(x-W*.2*s,hy);g.lineTo(x,hy-h);g.lineTo(x+W*.2*s,hy)}g.fill();g.fillStyle="#fff";g.beginPath();for(const [a,s] of M){const x=a*W+o,h=H*.2*s,w=W*.2*s;g.moveTo(x,hy-h);g.lineTo(x+w*.3,hy-h*.7);g.lineTo(x+w*.1,hy-h*.76);g.lineTo(x-w*.05,hy-h*.66);g.lineTo(x-w*.3,hy-h*.7)}},
 city:(g,W,H,hy,o,T)=>{for(let i=-1;i<=13;i++){const x=i*W/12+o,h=H*(.06+rnd(i+6)*.15);g.rect(x,hy-h,W/12-3,h)}g.fill();g.fillStyle=T.win?"#ffd966":"#fff0c4";g.beginPath();for(let i=-1;i<=13;i++){const x=i*W/12+o,h=H*(.06+rnd(i+6)*.15);for(let y=hy-h+8,k=0;y<hy-14;y+=16,k++)for(let j=0;j<2;j++)if((i+j+k*2)%3)g.rect(x+W/12*(.2+j*.4),y,W/70,7)}},
 school:(g,W,H,hy,o)=>{const x=W*.5+o,w=W*.36,h=H*.13;g.rect(x-w,hy-h,w*2,h);g.rect(x-w*.16,hy-h*1.6,w*.32,h*.7);g.moveTo(x-w*.22,hy-h*1.55);g.lineTo(x,hy-h*2);g.lineTo(x+w*.22,hy-h*1.55);g.fill();g.fillStyle="#fffdf5";g.beginPath();for(let r=0;r<2;r++)for(let i=0;i<9;i++)if(i!==4)g.rect(x-w*.92+i*w*.21,hy-h*(.84-r*.42),w*.13,h*.24);g.moveTo(x+h*.18,hy-h*1.32);g.arc(x,hy-h*1.32,h*.18,0,7)},
 moonh:(g,W,H,hy,o)=>{g.moveTo(-60,hy);for(let i=0;i<=6;i++){const x=i*W/5+o;g.quadraticCurveTo(x-W*.1,hy-H*(.02+rnd(i+1)*.09),x,hy-H*.015)}g.lineTo(W+80,hy)},
 clouds:(g,W,H,hy,o)=>{g.rect(-60,hy-H*.02,W+120,H*.03);for(let i=-1;i<=11;i++){const x=i*W/10+o,r=H*(.035+rnd(i+7)*.05);g.moveTo(x+r,hy);g.arc(x,hy-r*.5,r*1.3,0,7)}},
 reef:(g,W,H,hy,o)=>{for(let i=-1;i<=9;i++){const x=i*W/8+o,h=H*(.06+rnd(i+8)*.12),w=W*.025;for(const d of[-1,0,1]){g.moveTo(x+d*w*1.5+w*.62,hy-h*(d?.65:1));g.arc(x+d*w*1.5,hy-h*(d?.65:1),w*.62,0,6.283);g.rect(x+d*w*1.5-w*.62,hy-h*(d?.65:1),w*1.24,h)}}},
 roofs:(g,W,H,hy,o)=>{for(let i=-1;i<=7;i++){const x=i*W/6+o,h=H*(.07+rnd(i+9)*.06),w=W*.075;g.rect(x-w,hy-h,w*2,h);g.moveTo(x-w*1.45,hy-h*.95);g.quadraticCurveTo(x-w*.8,hy-h*1.1,x-w*.5,hy-h*1.65);g.lineTo(x+w*.5,hy-h*1.65);g.quadraticCurveTo(x+w*.8,hy-h*1.1,x+w*1.45,hy-h*.95)}}};
// 飄的東西：[顏色, 數量, 畫法]
const FX={
 rain:(x,W,H,t)=>{x.strokeStyle="#cfeaf7";x.lineWidth=2;x.globalAlpha=.55;x.beginPath();for(let i=0;i<60;i++){const a=(rnd(i)*W*1.2+i*31-t*160)%(W*1.2),y=(rnd(i+50)*H+t*900+i*17)%H,q=a<0?a+W*1.2:a;x.moveTo(q,y);x.lineTo(q-6,y+26)}x.stroke()},
 snow:(x,W,H,t)=>{x.fillStyle="#fff";x.globalAlpha=.95;x.beginPath();for(let i=0;i<55;i++){const y=(rnd(i+20)*H+t*(50+i%5*16)+i*23)%H,a=(rnd(i)*W+i*29+Math.sin(t+i)*24)%W,r=2+i%4*1.300;x.moveTo(a+r,y);x.arc(a,y,r,0,7)}x.fill()},
 petal:(x,W,H,t)=>{x.fillStyle="#ff8fb3";for(let i=0;i<22;i++){const y=(rnd(i+20)*H+t*(55+i%5*14)+i*37)%H,a=(rnd(i)*W+i*41+t*38+Math.sin(t*1.500+i)*30)%W;x.globalAlpha=.85;x.beginPath();x.ellipse(a,y,7,4,t*2+i,0,7);x.fill()}},
 leaf:(x,W,H,t)=>{const c=["#e8862e","#cf3f2a","#f2b63c"];for(let i=0;i<24;i++){const y=(rnd(i+20)*H+t*(75+i%5*16)+i*37)%H,a=(rnd(i)*W+i*41+t*50+Math.sin(t*1.500+i)*40)%W;x.globalAlpha=.95;x.fillStyle=c[i%3];x.beginPath();x.ellipse(a,y,10,5,t*2.500+i,0,7);x.fill()}},
 fire:(x,W,H,t)=>{for(let i=0;i<26;i++){const a=(rnd(i)*W+i*47+Math.sin(t*.7+i)*50)%W,y=H*.12+(rnd(i+30)*H*.7+Math.cos(t*.9+i*2)*30),k=.5+.5*Math.sin(t*3+i*1.700);x.globalAlpha=k*.3;x.fillStyle="#fff7a8";x.beginPath();x.arc(a,y,11,0,7);x.fill();x.globalAlpha=k;x.beginPath();x.arc(a,y,3.500,0,7);x.fill()}},
 spark:(x,W,H,t)=>{x.fillStyle="#fff";for(let i=0;i<24;i++){const k=Math.max(0,Math.sin(t*2+i*2.300)),a=(rnd(i)*W+i*53)%W,y=(rnd(i+40)*H*.62+i*19)%(H*.62),r=9*k;x.globalAlpha=k;x.beginPath();x.moveTo(a,y-r);x.lineTo(a+r*.25,y-r*.25);x.lineTo(a+r,y);x.lineTo(a+r*.25,y+r*.25);x.lineTo(a,y+r);x.lineTo(a-r*.25,y+r*.25);x.lineTo(a-r,y);x.lineTo(a-r*.25,y-r*.25);x.fill()}},
 ember:(x,W,H,t)=>{for(let i=0;i<30;i++){const y=H-(rnd(i+20)*H+t*(80+i%5*24)+i*37)%H,a=(rnd(i)*W+i*41+Math.sin(t*2+i)*22)%W;x.globalAlpha=.3+.6*y/H;x.fillStyle=i%2?"#ffcf4d":"#ff7a2e";x.beginPath();x.arc(a,y,2+i%3*1.500,0,7);x.fill()}},
 bub:(x,W,H,t)=>{x.strokeStyle="#fff";x.lineWidth=2.500;x.globalAlpha=.75;for(let i=0;i<18;i++){const y=H-(rnd(i+20)*H+t*(40+i%5*14)+i*61)%H,a=(rnd(i)*W+i*41+Math.sin(t+i)*20)%W;x.beginPath();x.arc(a,y,5+i%4*4,0,7);x.stroke()}},
 shoot:(x,W,H,t)=>{x.lineCap="round";for(let i=0;i<4;i++){const k=(t*.45+i*.27)%1,a=W*(1.1-k*1.200)+i*40,y=H*(.02+i*.05+k*.22);x.globalAlpha=Math.sin(k*3.140);x.strokeStyle="#fff3a8";x.lineWidth=4;x.beginPath();x.moveTo(a,y);x.lineTo(a+60,y-22);x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(a,y,5,0,7);x.fill()}},
 works:(x,W,H,t)=>{const c=["#ffcf4d","#ff7bac","#8fdcc8","#fff"];for(let i=0;i<4;i++){const k=(t*.55+i*.27)%1,n=Math.floor(t*.55+i*.27),a=W*(.1+rnd(n*5+i*3)*.8),y=H*(.05+rnd(n*3+i*7)*.16),r=H*.13*Math.sqrt(k);x.globalAlpha=(1-k);x.fillStyle=c[(n+i)%4];x.beginPath();for(let j=0;j<16;j++){const q=j*.3927,z=j%2?r:r*.6,X=a+Math.cos(q)*z,Y=y+Math.sin(q)*z+k*k*16;x.moveTo(X+4,Y);x.arc(X,Y,3.500,0,7)}x.fill()}}};

// ---------- 存檔的動物頭像（原創） ----------
const eyes='<circle cx="37" cy="50" r="5" fill="#1d2b2f"/><circle cx="63" cy="50" r="5" fill="#1d2b2f"/>',smile='<path d="M41 68Q50 77 59 68" stroke="#1d2b2f" stroke-width="4" fill="none" stroke-linecap="round"/>',nose='<ellipse cx="50" cy="60" rx="6" ry="4.500" fill="#1d2b2f"/>';
const AV=[
 ["小牛","#4aa8c0",'<path d="M27 28Q14 22 18 8 28 20 40 22zM73 28Q86 22 82 8 72 20 60 22z" fill="#ffefc9"/><ellipse cx="17" cy="42" rx="13" ry="8" fill="#8a5a33"/><ellipse cx="83" cy="42" rx="13" ry="8" fill="#8a5a33"/><ellipse cx="50" cy="52" rx="31" ry="34" fill="#9c6839"/><path d="M42 19H58L55 52H45z" fill="#fffdf5"/><ellipse cx="50" cy="72" rx="24" ry="16" fill="#ffc9b8"/><circle cx="42" cy="69" r="3.500" fill="#a8604e"/><circle cx="58" cy="69" r="3.500" fill="#a8604e"/><path d="M42 78Q50 84 58 78" stroke="#a8604e" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="36" cy="46" r="5" fill="#1d2b2f"/><circle cx="64" cy="46" r="5" fill="#1d2b2f"/>'],
 ["兔子","#ffb8d4",'<ellipse cx="36" cy="24" rx="10" ry="25" fill="#fff"/><ellipse cx="64" cy="24" rx="10" ry="25" fill="#fff"/><ellipse cx="36" cy="26" rx="5" ry="17" fill="#ff9fc0"/><ellipse cx="64" cy="26" rx="5" ry="17" fill="#ff9fc0"/><circle cx="50" cy="60" r="31" fill="#fff"/><circle cx="37" cy="56" r="5" fill="#1d2b2f"/><circle cx="63" cy="56" r="5" fill="#1d2b2f"/><path d="M45 64H55L50 70z" fill="#ff7bac"/><path d="M41 73Q46 78 50 72 54 78 59 73" stroke="#1d2b2f" stroke-width="3.500" fill="none" stroke-linecap="round"/>'],
 ["熊貓","#b6e08a",'<circle cx="24" cy="26" r="13" fill="#1d2b2f"/><circle cx="76" cy="26" r="13" fill="#1d2b2f"/><circle cx="50" cy="54" r="35" fill="#fff"/><ellipse cx="35" cy="51" rx="10" ry="12" fill="#1d2b2f" transform="rotate(20 35 51)"/><ellipse cx="65" cy="51" rx="10" ry="12" fill="#1d2b2f" transform="rotate(-20 65 51)"/><circle cx="37" cy="50" r="4" fill="#fff"/><circle cx="63" cy="50" r="4" fill="#fff"/><ellipse cx="50" cy="65" rx="6" ry="4.500" fill="#1d2b2f"/><path d="M42 73Q50 80 58 73" stroke="#1d2b2f" stroke-width="4" fill="none" stroke-linecap="round"/>'],
 ["貓咪","#ffd97a",'<path d="M20 48L20 12 46 28zM80 48L80 12 54 28z" fill="#f29a3f"/><path d="M26 34V22L38 29zM74 34V22L62 29z" fill="#ffd0c2"/><circle cx="50" cy="55" r="33" fill="#f29a3f"/><path d="M50 22V36M39 24L41 35M61 24L59 35" stroke="#c96f1b" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="68" rx="17" ry="12" fill="#fff3e2"/>'+eyes+'<path d="M45 61H55L50 67z" fill="#e4572e"/>'+'<path d="M42 71Q46 76 50 70 54 76 58 71M20 62H32M20 70L32 68M80 62H68M80 70L68 68" stroke="#1d2b2f" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 ["獅子","#9fd8f5",'<path d="M50 6L62 14 76 13 81 26 92 34 88 48 94 61 84 71 81 85 67 86 56 95 44 95 33 86 19 85 16 71 6 61 12 48 8 34 19 26 24 13 38 14z" fill="#c96f1b"/><circle cx="50" cy="53" r="30" fill="#ffc857"/><ellipse cx="50" cy="66" rx="16" ry="12" fill="#fff3e2"/>'+eyes+nose+smile],
 ["青蛙","#ffe27a",'<circle cx="29" cy="28" r="16" fill="#4fae52"/><circle cx="71" cy="28" r="16" fill="#4fae52"/><ellipse cx="50" cy="58" rx="40" ry="32" fill="#63c566"/><circle cx="29" cy="27" r="10" fill="#fff"/><circle cx="71" cy="27" r="10" fill="#fff"/><circle cx="30" cy="28" r="5" fill="#1d2b2f"/><circle cx="70" cy="28" r="5" fill="#1d2b2f"/><path d="M26 62Q50 84 74 62" stroke="#1d2b2f" stroke-width="4.500" fill="none" stroke-linecap="round"/><circle cx="22" cy="58" r="6" fill="#ff9fa8"/><circle cx="78" cy="58" r="6" fill="#ff9fa8"/>'],
 ["企鵝","#c9b6ff",'<ellipse cx="50" cy="54" rx="37" ry="40" fill="#27405e"/><path d="M50 34Q60 24 72 34 84 52 72 74 50 96 28 74 16 52 28 34 40 24 50 34z" fill="#fff"/><circle cx="37" cy="48" r="5" fill="#1d2b2f"/><circle cx="63" cy="48" r="5" fill="#1d2b2f"/><path d="M38 60H62L50 73z" fill="#ff9d2e"/><circle cx="29" cy="62" r="5" fill="#ffb8c4"/><circle cx="71" cy="62" r="5" fill="#ffb8c4"/>'],
 ["狐狸","#5f86c9",'<path d="M16 50L14 10 44 28zM84 50L86 10 56 28z" fill="#e8662a"/><path d="M22 32L21 20 33 28zM78 32L79 20 67 28z" fill="#5b2c17"/><path d="M50 22Q88 22 86 52 74 76 50 92 26 76 14 52 12 22 50 22z" fill="#e8662a"/><path d="M14 52Q34 48 50 70 66 48 86 52 74 76 50 92 26 76 14 52z" fill="#fff"/><circle cx="35" cy="50" r="5" fill="#1d2b2f"/><circle cx="65" cy="50" r="5" fill="#1d2b2f"/><circle cx="50" cy="86" r="6.500" fill="#1d2b2f"/>'],
 ["小熊","#ffc2a1",'<circle cx="24" cy="26" r="14" fill="#7a4b2a"/><circle cx="76" cy="26" r="14" fill="#7a4b2a"/><circle cx="24" cy="26" r="7" fill="#d9a36c"/><circle cx="76" cy="26" r="7" fill="#d9a36c"/><circle cx="50" cy="54" r="35" fill="#8f5a34"/><ellipse cx="50" cy="67" rx="18" ry="14" fill="#e8c39a"/>'+eyes+nose+'<path d="M42 71Q50 79 58 71" stroke="#1d2b2f" stroke-width="4" fill="none" stroke-linecap="round"/>'],
 ["小豬","#8fc7f0",'<path d="M18 40L20 12 44 26zM82 40L80 12 56 26z" fill="#f28aa5"/><circle cx="50" cy="55" r="35" fill="#ffb3c6"/><circle cx="35" cy="48" r="5" fill="#1d2b2f"/><circle cx="65" cy="48" r="5" fill="#1d2b2f"/><ellipse cx="50" cy="62" rx="15" ry="11" fill="#f28aa5"/><ellipse cx="44" cy="62" rx="3" ry="4.500" fill="#a84a63"/><ellipse cx="56" cy="62" rx="3" ry="4.500" fill="#a84a63"/><path d="M41 78Q50 84 59 78" stroke="#a84a63" stroke-width="4" fill="none" stroke-linecap="round"/>']];
const avatar=i=>{const a=AV[i]||AV[0];return `<svg viewBox="-12 -12 124 124"><circle cx="50" cy="50" r="62" fill="${a[1]}"/>${a[2]}</svg>`};
// 下學期的案子沿用上學期的追車場景和包裹
if(window.CT)CT.cases.forEach(c=>{if(c.road)ROAD[c.id]=c.road.map(([a,b])=>ROAD[a][b]);if(c.pk)PACK[c.id]=c.pk.map(([a,b])=>PACK[a][b])});
