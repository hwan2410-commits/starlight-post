'use strict';
// ===== 공용 =====
const TW=104,TH=60,HW=52,HH=30,ZPX=92;           // 타일 크기 / 벽 1단 높이
const SPX=1.92;                                  // 도트 1칸 = 화면 1.92
const $=id=>document.getElementById(id);
// 조사 고르기: '거문이(가)' → '거문이', 숫자·따옴표·태그 뒤도 읽는다
const jos=t=>String(t).replace(/([가-힣0-9])((?:<[^>]*>|['”’"\s])*)(이\(가\)|을\(를\)|은\(는\)|과\(와\)|\(으\)로)/g,(m,c,q,j)=>{const k=c>='가'?(c.charCodeAt(0)-44032)%28:[21,8,0,16,0,0,1,8,8,0][+c];return c+q+(j[0]=='('?(k&&k!=8?'으로':'로'):k?j[0]:j[2])});
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const h2=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y,s=0)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h2(a,b,s),h2(a+1,b,s),u),lerp(h2(a,b+1,s),h2(a+1,b+1,s),u),v)};
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const isoX=(x,y)=>(x-y)*HW,isoY=(x,y)=>(x+y)*HH;
const unX=(sx,sy)=>(sx/HW+sy/HH)/2,unY=(sx,sy)=>(sy/HH-sx/HW)/2;
// ===== 에셋 =====
const IMG={},SPR={};let META;
const loadImg=(n,k=0)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IMG[n]=i;ok(i)};i.onerror=()=>k<3?setTimeout(()=>loadImg(n,k+1).then(ok,no),700*(k+1)):no(Error('그림 로드 실패 '+n));i.src='a/'+n+'.webp'+(k?k>1?'?r='+k:'':'?v='+(window.__V||0))});
const mkSpr=k=>{const im=IMG[k],hi=/^(w[fb]|m|c)_/.test(k),U=hi?2:3,e=hi?1:3,c=mkC(im.width*e,im.height*e),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,c.width,c.height);SPR[k]={c,U,f:META.s[k]||META.s2[k]}};
// 첫 화면에 필요한 것만 먼저 받고(A), 나머지는 제목과 인트로가 나오는 동안 뒤에서 받는다(B). 놀이로 들어갈 때 whenReady로 기다린다
const LD={n:0,N:1,done:0,err:0,q:[]};
async function loadAll(prog){
 META=window.__META;const pg=n=>'p'+META.p[n][0],A=[...new Set(['title',pg('i_key'),pg('i_goal'),pg('b_atk'),pg('i_starp')])],ps=new Set(Object.values(META.p).map(v=>'p'+v[0]));
 const B=[...ps,...Object.keys(META.s),...Object.keys(META.tex),...(META.big||[])].filter(k=>!A.includes(k));let n=0;await Promise.all(A.map(k=>loadImg(k).then(()=>prog(++n/A.length))));LD.B=B}
// first: 인트로 그림. 이것부터 받고(길어도 6초), 그다음에 나머지를 받는다
const OPI={};function preOp(us){return us.map(u=>OPI[u]&&!OPI[u].bad?OPI[u].p:(OPI[u]={},OPI[u].p=new Promise(ok=>{const i=new Image();i.onload=()=>{OPI[u].im=i;OPI[u].ok=1;ok()};i.onerror=()=>{OPI[u].bad=1;ok()};i.src=u})))}
function loadRest(first=[]){const L=[...LD.B];LD.N=L.length;
 const go=()=>{const k=L.shift();if(!k)return;const ok=()=>{if(META.s[k])mkSpr(k);if(++LD.n==LD.N){LD.done=1;const q=LD.q;LD.q=[];for(const f of q)f();if(LD.bad)setTimeout(()=>toast('그림 몇 개를 받지 못했다. 연결이 좋을 때 다시 열면 채워진다.'),1500)}go()};loadImg(k).then(ok,()=>{LD.err=1;const T=LD.t=LD.t||{};T[k]=(T[k]||0)+1;
  // 세 번 돌아도 안 되면 빈 그림으로 두고 들어간다(그림 하나 때문에 영영 막히지 않게)
  if(T[k]>=3){IMG[k]=mkC(64,64);LD.bad=1;ok()}else{L.push(k);setTimeout(go,2500)}})};const st=()=>{if(st.on)return;st.on=1;for(let i=0;i<8;i++)go()};if(first.length){Promise.all(preOp(first)).then(st);setTimeout(st,6000)}else st()}
function whenReady(f){if(LD.done)return f();const d=document.createElement('div');d.id='lw';d.innerHTML='<span>편지를 분류하는 중</span><i><b></b></i>';$('st').appendChild(d);const t=setInterval(()=>{d.querySelector('b').style.width=LD.n/LD.N*100+'%';if(LD.err)d.firstElementChild.textContent='연결이 느려요. 다시 받는 중'},120);LD.q.push(()=>{clearInterval(t);d.remove();f()})}
// 도트 스프라이트: 발 위치 기준
// 하얗게 번쩍이는 그림은 처음 쓸 때만 만든다(메모리 절약)
function whiteOf(S){if(S.w)return S.w;const w=mkC(S.c.width,S.c.height),q=w.getContext('2d');q.drawImage(S.c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,w.width,w.height);return S.w=w}
function spr(x,name,fi,sx,sy,flip,o={}){const S=SPR[name];if(!S)return;const f=S.f[fi]||S.f[0];if(!f)return;const k=SPX*(o.s||1),[ax,ay,w,h,cx,cy]=f,U=S.U;
 x.save();x.translate(sx,sy);if(flip)x.scale(-1,1);if(o.r)x.rotate(o.r);const qx=o.qx||1,qy=o.qy||1;x.scale(k*qx,k*qy);if(o.a!==undefined)x.globalAlpha*=o.a;
 const wh=META.h&&META.h[name],wi=S.f[fi]?fi:0;if(wh)wpDraw(x,name,wi,o,0);x.drawImage(S.c,ax*U,ay*U,w*U,h*U,-cx,-cy,w,h);if(wh)wpDraw(x,name,wi,o,1);if(o.white){x.globalAlpha*=o.white;x.drawImage(whiteOf(S),ax*U,ay*U,w*U,h*U,-cx,-cy,w,h)}x.restore();return h*k}
// 소품: [표시폭(px), 기준점 y(아래에서 비율), 칸 점유]
const PD={bigtree:[330,.1],tree:[200,.06],pine:[180,.05],bush:[112,.16],boulder:[132,.18],stump:[112,.2],mush:[128,.12],log:[150,.3],fern:[96,.2],
fence:[108,.22],crate:[84,.28],barrel:[66,.2],crates:[116,.24],sign:[92,.1],lamp:[74,.07],mailbox:[76,.14],camp:[104,.24],tent:[190,.24],mhouse:[250,.2],well:[150,.2],cart:[150,.24],pillar:[92,.13],arch:[210,.13],owl:[122,.13],rubble:[128,.24],
chestB:[92,.27],chestBo:[96,.24],chestS:[68,.27],chestSo:[72,.22],block:[104,.262],plate:[96,.5],plateOn:[96,.5],crack:[116,.2],braz:[76,.12],brazO:[76,.08],brazB:[76,.08],lever:[84,.24],bomb:[46,.1],bombplant:[104,.1],thorn:[122,.26],altar:[134,.14],ship:[430,.12],shipw:[400,.2],crane:[210,.14],scope:[92,.12],flagp:[96,.08],planter:[116,.22],stlamp:[86,.07],teaset:[120,.22],bench:[130,.24],candle:[70,.1],bannerst:[92,.1],urn:[72,.12],scrolls:[96,.24],fcol:[140,.24],sarco:[140,.24],goldp:[118,.22],cushion:[80,.3],oldbook:[130,.18],roots:[130,.2],bluefl:[84,.2],stalag:[104,.16],minecart:[116,.2],beam:[170,.14],stlant:[70,.14],maptable:[124,.2],
grass:[62,.14],daisy:[62,.2],yflower:[62,.2],bflower:[62,.2],mstone:[72,.22],pebble:[56,.4],rmush:[48,.14],cmush:[66,.13],berry:[104,.16],leafy:[92,.16],deadtree:[150,.08],rootarch:[180,.16],lily:[80,.5],rrocks:[96,.4],bridge:[150,.4],vines:[120,.1],
counter:[170,.26],shelf:[136,.17],desk:[132,.25],chair:[62,.15],sackL:[78,.14],parcels:[92,.2],clock:[62,.08],plant:[70,.09],rug:[210,.5],mapboard:[124,.14],sorter:[150,.2],books:[118,.17],door:[150,.18],gate:[136,.22],cave:[170,.2],star:[124,.42],
palm:[190,.05],cactus:[96,.1],saguaro:[96,.07],shrub:[90,.16],orock:[150,.2],bones:[160,.22],pots:[92,.2],stent:[200,.2],obelisk:[96,.12],catstatue:[130,.13],hourglass:[130,.12],spillar:[80,.12],hookp:[84,.14],parcel1:[56,.3],potc:[56,.24],stonedoor:[150,.18],spring:[84,.2],inkp:[130,.5],inkc:[104,.18],dummyw:[78,.12],stageb:[190,.35],throne:[180,.24],cagew:[130,.24],laundry:[170,.12],bigpot:[130,.2],totem:[110,.12],tablet:[110,.14],xtal:[74,.14],snpine:[186,.06],snbare:[160,.07],snrock:[140,.2],snbush:[108,.18],cabin:[250,.2],igloo:[176,.2],snowman:[88,.12],snmail:[86,.16],sncamp:[108,.24],letters:[160,.24],dsled:[164,.24],snlamp:[78,.08],icewall:[112,.24],icicle:[108,.18],snfence:[112,.22],snowl:[116,.14],bookshelf:[156,.12],cabinet:[142,.22],bookpile:[92,.14],floatbook:[92,.2],bellB:[126,.13],bellC:[126,.13],brokenclock:[88,.1],notedesk:[140,.22],bed:[150,.26],noteboard:[158,.12],reception:[196,.24],sealstone:[96,.14],inkpool:[140,.5],inkthorn:[128,.2],blueflame:[82,.12],ladder:[104,.1],i_memo:[58,.2],reeds:[92,.14],sled:[150,.22],mudhouse:[230,.24],mirror:[96,.14]};
const AT={pg:[],m:new Map(),i:-1,x:0,y:0,h:0},SRC={},CPOOL=[];
function atReset(){AT.m.clear();AT.i=-1;AT.x=AT.y=AT.h=0}
// 원본 그림을 그때그때 풀지 않도록 캔버스로 옮겨 둔다
function srcC(k){if(SRC[k])return SRC[k];const im=IMG[k];if(!im)return null;const c=mkC(im.width,im.height);c.getContext('2d').drawImage(im,0,0);return SRC[k]=c}
function propA(n,s){const m=META.p[n],d=PD[n]||[64,.1],z=s<=1.3?1.15:Math.ceil(s*2)/2,k=n+z;let a=AT.m.get(k);if(a)return a;const w=Math.max(1,Math.min(m[3],Math.round(d[0]*z*Q))),h=Math.max(1,Math.round(m[4]*w/m[3])),S=2048,V=1024;
 if(AT.i<0||AT.x+w+2>S||AT.y+Math.max(h+2,AT.h)>V){if(AT.i>=0&&AT.y+AT.h+h+2<=V){AT.x=0;AT.y+=AT.h;AT.h=0}else{AT.i++;AT.x=AT.y=AT.h=0;if(!AT.pg[AT.i])AT.pg[AT.i]=mkC(S,V);else AT.pg[AT.i].getContext('2d').clearRect(0,0,S,V)}}
 a={c:AT.pg[AT.i],x:AT.x+1,y:AT.y+1,w,h};const g=a.c.getContext('2d');g.imageSmoothingQuality='high';if(m[5]){const t=mkC(w,h),q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(IMG['p'+m[0]],m[1],m[2],m[3],m[4],0,0,w,h);q.globalCompositeOperation='color';q.fillStyle=m[5];q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-in';q.drawImage(IMG['p'+m[0]],m[1],m[2],m[3],m[4],0,0,w,h);g.drawImage(t,a.x,a.y)}else g.drawImage(IMG['p'+m[0]],m[1],m[2],m[3],m[4],a.x,a.y,w,h);AT.x+=w+2;AT.h=Math.max(AT.h,h+2);AT.m.set(k,a);return a}
function prop(x,n,sx,sy,o={}){const m=META.p[n];if(!m)return;const d=PD[n]||[64,.1],s=o.s||1,W=d[0]*s,H=m[4]*W/m[3],a=propA(n,s),Y=-H*(1-d[1]);
 if(!o.flip&&!o.r&&!o.qy&&(o.a===undefined||o.a===1)){x.drawImage(a.c,a.x,a.y,a.w,a.h,sx-W/2,sy+Y,W,H);return}
 x.save();x.translate(sx,sy);if(o.flip)x.scale(-1,1);if(o.r)x.rotate(o.r);if(o.a!==undefined)x.globalAlpha*=o.a;if(o.qy)x.scale(1,o.qy);x.drawImage(a.c,a.x,a.y,a.w,a.h,-W/2,Y,W,H);x.restore()}
// 구역에서 쓸 그림을 들어올 때 모두 준비한다
function warmArea(M,A){const P=new Set(['chestB','chestBo','chestS','chestSo','plate','plateOn','braz','brazO','brazB','lever','bomb','star','parcel1','b_hand','b_talk']);for(const e of G.ents){P.add(e.n);P.add(e.k);P.add(e.pr)}for(const t of[...M.trees,...M.deco])P.add(t.n);for(const n of P)if(n&&META.p[n])propA(n,1);
 for(const k of['fx1','fx2','fx3'])srcC(k);for(const u of G.party){const f=FXD['k_'+u.hero];if(f)srcC(f[0]);const S=SPR['h_'+u.hero];if(S)whiteOf(S)}for(const f of G.foes){const S=SPR[f.s];if(S)whiteOf(S)}}
const propH=(n,s=1)=>{const m=META.p[n],d=PD[n];return m[4]*d[0]*s/m[3]*(1-d[1])};
function iconURL(n){iconURL.c=iconURL.c||{};if(iconURL.c[n])return iconURL.c[n];const m=META.p[n];if(!m)return'';const S=n[1]=='_'&&n[0]=='b'?256:120,c=mkC(S,S),x=c.getContext('2d'),k=Math.min((S-4)/m[3],(S-4)/m[4])*(n[1]=='_'&&n[0]=='b'?.94:1);x.imageSmoothingQuality='high';if(n[0]=='b'&&n[1]=='_'){x.shadowColor='#0009';x.shadowBlur=9;x.shadowOffsetY=9}x.drawImage(IMG['p'+m[0]],m[1],m[2],m[3],m[4],S/2-m[3]*k/2,S/2-m[4]*k/2,m[3]*k,m[4]*k);return iconURL.c[n]=c.toDataURL()}
function sprURL(n,fi=0,head){const key=n+fi+(head?'h':'');sprURL.c=sprURL.c||{};if(sprURL.c[key])return sprURL.c[key];const S=SPR[n];if(!S)return'';const f=S.f[fi],w=f[2]*3,h=(head?Math.min(f[3],30):f[3])*3;const sz=Math.max(w,h);const c=mkC(sz,sz),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(S.c,f[0]*3,f[1]*3,w,h,(sz-w)/2,sz-h,w,h);return sprURL.c[key]=c.toDataURL()}
// ===== 소리: 코드로 연주 =====
const AU={on:true,ctx:null,mus:null,vol:.5};
function auInit(){if(AU.ctx)return AU.ctx.resume&&AU.ctx.resume();try{AU.ctx=new(window.AudioContext||window.webkitAudioContext)();AU.g=AU.ctx.createGain();AU.g.gain.value=.5;AU.g.connect(AU.ctx.destination);AU.mg=AU.ctx.createGain();AU.mg.gain.value=.34;AU.mg.connect(AU.g);{const d=AU.ctx.createDelay(1),fb=AU.ctx.createGain(),w=AU.ctx.createGain();d.delayTime.value=.27;fb.gain.value=.34;w.gain.value=.3;AU.mg.connect(d);d.connect(fb);fb.connect(d);d.connect(w);w.connect(AU.g)}const n=AU.ctx.createBuffer(1,22050,44100),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.nz=n;if(AU.want)music(AU.want)}catch(e){}}
function tone(f,t,d,type='square',v=.2,f2,dst){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dst||AU.g);o.start(t);o.stop(t+d+.02)}
function noise(t,d,v,fr,q=1,type='bandpass',dst){const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.nz;s.loop=true;f.type=type;f.frequency.value=fr;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(dst||AU.g);s.start(t);s.stop(t+d+.02)}
const SFX={swing:t=>noise(t,.11,.22,1900,.8),hit:t=>{noise(t,.09,.5,900,.6);tone(210,t,.09,'square',.2,70)},heavy:t=>{noise(t,.22,.7,420,.5);tone(130,t,.24,'square',.32,38)},crit:t=>{noise(t,.12,.6,1400,.6);tone(520,t,.12,'square',.2,130)},hurt:t=>tone(300,t,.2,'sawtooth',.24,90),die:t=>{tone(420,t,.22,'square',.16,60);noise(t+.05,.2,.3,700)},
 shoot:t=>{tone(900,t,.09,'triangle',.24,300);noise(t,.06,.2,3000)},magic:t=>{tone(660,t,.16,'triangle',.22,1320);tone(990,t+.05,.16,'sine',.14,1700)},boom:t=>{noise(t,.55,1,180,.4,'lowpass');tone(95,t,.45,'sine',.6,28)},coin:t=>{tone(988,t,.07,'square',.13);tone(1319,t+.07,.2,'square',.13)},
 star:t=>[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.08,.35,'triangle',.24)),chest:t=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.09,.3,'square',.12)),open:t=>{noise(t,.35,.35,300,.6);tone(120,t,.35,'square',.15,170)},click:t=>{tone(392,t,.09,'sine',.13,440);tone(587,t+.03,.12,'sine',.06)},page:t=>{noise(t,.11,.07,2200,.5);tone(330,t+.01,.1,'sine',.07,392)},step:t=>noise(t,.05,.05,rnd(300,460),.8),roll:t=>{noise(t,.3,.16,420,.6);noise(t+.12,.18,.1,240,.7,'lowpass')},leap:t=>{noise(t,.22,.16,900,.5);tone(220,t,.22,'sine',.14,520)},sk_sword:t=>{noise(t,.32,.7,1500,.4);tone(660,t,.4,'triangle',.24,165);[784,1175,1568].forEach((f,i)=>tone(f,t+.04+i*.05,.4,'sine',.14))},sk_fire:t=>{noise(t,.6,.6,520,.4);tone(130,t,.4,'sawtooth',.16,60)},sk_ink:t=>{tone(180,t,.7,'sine',.3,420);noise(t,.6,.25,700,1.2);tone(520,t+.1,.5,'triangle',.12,260)},sk_ice:t=>{noise(t,.18,.5,4200,.7);[1319,1760,2349].forEach((f,i)=>tone(f,t+i*.04,.5,'sine',.12))},sk_shadow:t=>{noise(t,.14,.45,2600,.7);tone(300,t,.16,'triangle',.2,90)},sk_bell:t=>[523,1046,1568,2093].forEach((f,i)=>tone(f,t,.9+i*.2,'sine',.16/(i+1)*1.5)),pickup:t=>tone(300,t,.12,'square',.14,620),throw:t=>noise(t,.16,.25,900,.7),
 push:t=>noise(t,.25,.4,160,.8,'lowpass'),plate:t=>{tone(392,t,.08,'square',.16);tone(587,t+.07,.18,'square',.16)},fire:t=>noise(t,.5,.4,700,.4),talk:t=>{const f=(sfx.p||250)*rnd(.96,1.06);tone(f,t,.055,'sine',.075,f*.9)},alert:t=>{tone(880,t,.07,'square',.18);tone(1175,t+.08,.16,'square',.18)},heal:t=>[523,784,1047].forEach((f,i)=>tone(f,t+i*.09,.4,'sine',.22)),chain:t=>{tone(440,t,.3,'sawtooth',.2,1760);noise(t,.3,.4,2500)},win:t=>[523,523,523,659,784,1047].forEach((f,i)=>tone(f,t+[0,.12,.24,.36,.54,.72][i],i==5?.9:.2,'square',.17)),fail:t=>[392,349,311,262].forEach((f,i)=>tone(f,t+i*.2,.35,'triangle',.24)),roar:t=>{noise(t,.8,.8,220,.7);tone(90,t,.8,'sawtooth',.4,45)},dash:t=>noise(t,.18,.18,800,.5),block:t=>{tone(1200,t,.08,'square',.15,700);noise(t,.06,.3,3500)},perfect:t=>{tone(1568,t,.12,'sine',.22);tone(2093,t+.05,.3,'sine',.2);noise(t,.25,.22,5200,.8)},stamp:t=>{noise(t,.12,.5,300,.6,'lowpass');tone(150,t,.12,'square',.22,60)},bell:t=>[392,784,1176,1960].forEach((f,i)=>tone(f,t,1.5-i*.2,'sine',.2/(i*.7+1))),ice:t=>{noise(t,.12,.3,5200,.9);tone(2349,t,.16,'sine',.09,1568)},memo:t=>[659,784,988,1319].forEach((f,i)=>tone(f,t+i*.13,.7,'sine',.16)),hook:t=>tone(260,t,.25,'sawtooth',.14,1200)};
function sfx(n,gap=.04){if(!AU.on||SAVE.nsf||!AU.ctx||AU.ctx.state!='running')return;const t=AU.ctx.currentTime;sfx.l=sfx.l||{};if(t-(sfx.l[n]||0)<gap)return;sfx.l[n]=t;try{SFX[n]&&SFX[n](t)}catch(e){}}
const N=n=>440*Math.pow(2,(n-69)/12);
// 곡: 빠르기, 화음(근음,장단), 멜로디(도수), 악기
const SONG={
 lobby:{bpm:84,ch:[[60,0],[57,1],[65,0],[67,0]],mel:'5..3.5.6|5.3.1..2|3..5.6.8|7.5.2...|5..3.5.6|8.7.6..5|6..5.3.1|2.1.....',ld:'triangle',dr:0},
 forest:{bpm:112,ch:[[62,0],[67,0],[59,1],[69,0]],mel:'1.3.5.35|6.5.3.2.|1.2.3.5.|6.8.7.5.|8..76.5.|3.5.6.53|2.3.5.3.|2...1...',ld:'triangle',dr:1},
 battle:{bpm:148,ch:[[57,1],[53,0],[55,0],[52,0]],mel:'1.135.31|6.543.1.|2.245.42|7.5.3.2.|8.875.31|6.686.43|5.75.4.2|3...7...',ld:'square',dr:2},
 cave:{bpm:92,ch:[[57,1],[60,0],[62,1],[52,1]],mel:'1...3...|5..4..3.|2...4...|3.......|6...5...|3..2..1.|2...7...|1.......',ld:'sine',dr:1},
 boss:{bpm:164,ch:[[52,1],[52,1],[60,0],[59,0]],mel:'1.1.31.5|1.1.31.7|6.6.86.5|5.4.2.7.|8.8.7.5.|3.5.7.8.|6.8.6.53|2.4.7...',ld:'sawtooth',dr:2},
 camp:{bpm:126,ch:[[60,0],[65,0],[67,0],[60,0]],mel:'1.1.3.5.|6.6.5...|4.4.3.2.|1.3.5...|8.8.6.5.|6.5.3...|2.3.4.2.|1...1...',ld:'square',dr:2},
 desert:{bpm:104,ch:[[52,1],[53,0],[52,1],[50,1]],mel:'1.2.3.21|7...1...|3.4.5.43|2...3...|5.6.7.65|3.2.1...|2.3.2.17|1.......',ld:'triangle',dr:1},
 snow:{bpm:96,ch:[[65,0],[60,0],[62,1],[58,0]],mel:'5.3.5.8.|7.5.3...|6.5.3.2.|1.2.3...|5.3.5.8.|10.9.7.|6.7.8.6.|5.......'.replace('10.9.7.','8..7.5..'),ld:'sine',dr:1},
 church:{bpm:66,ch:[[60,0],[65,0],[57,1],[67,0]],mel:'1...5...|6...5.3.|4...3.2.|5.......|8...7...|6..5.3..|2...4.3.|1.......',ld:'triangle',dr:0},
 archive:{bpm:78,ch:[[57,1],[56,0],[53,0],[52,0]],mel:'1..3..5.|4..3..2.|1..3..6.|5.......|8..7..5.|6..5..3.|2..4..3.|1...7...',ld:'sine',dr:0},
 duel:{bpm:156,ch:[[62,1],[58,0],[60,0],[57,0]],mel:'5.8.75.4|3.5.4.3.|5.8.75.8|7...5...|8.7.6.5.|4.6.5.3.|2.3.4.5.|7.5.2...',ld:'square',dr:2},
 final:{bpm:168,ch:[[57,1],[53,0],[60,0],[52,0]],mel:'5..3.5.6|5.3.1..2|8.7.6.5.|7...5...|6.8.7.6.|5.6.5.3.|4.3.2.4.|3..2.7..',ld:'sawtooth',dr:2},
 haru:{bpm:62,ch:[[60,0],[57,1],[65,0],[67,0]],mel:'5..3.5.6|5.3.1...|3..5.6.8|7...5...|5..3.5.6|8.7.6...|5..3.2..|1.......',ld:'sine',dr:0},
 sad:{bpm:70,ch:[[57,1],[53,0],[60,0],[55,0]],mel:'3...2...|1.......|5...3...|2.......|6...5...|3.......|2...7...|1.......',ld:'sine',dr:0}};
function music(n){AU.want=n;if(!AU.ctx)return;if(AU.cur==n)return;AU.cur=n;clearInterval(AU.tm);if(!n||!SONG[n])return;const S=SONG[n],st=60/S.bpm/2;let i=0,nt=AU.ctx.currentTime+.08;const mel=S.mel.split('|');
 const sc=m=>m==2?[0,1,4,5,7,8,10,12]:m?[0,2,3,5,7,8,10,12]:[0,2,4,5,7,9,11,12];
 AU.tm=setInterval(()=>{if(!AU.ctx||AU.ctx.state!='running'||document.hidden){nt=AU.ctx.currentTime+.1;return}while(nt<AU.ctx.currentTime+.25){if(AU.on&&!SAVE.nmu){const b=Math.floor(i/8)%mel.length,s=i%8,[r,m]=S.ch[b%S.ch.length];const cr=S.ch[0],c=mel[b][s];const g=AU.mg;
  if(c&&c!='.'){tone(N(cr[0]+12+sc(cr[1])[+c-1]),nt,st*(S.pl||1.9),S.ld,S.ld=='square'||S.ld=='sawtooth'?.13:.3,0,g)}
  if(s%4==0)tone(N(r-24+(s==4?7:0)),nt,st*3.4,'triangle',.42,0,g);
  const ar=[0,m==1?3:4,7,12][(s*(S.ap||3)+b)%4];if(S.tk){if(s%2==0)tone(s%4?1250:1700,nt,.03,'square',.07,0,g)}if(S.ap!==0&&(S.dr!=2||s%2))tone(N(r+ar),nt,st*1.4,'sine',.13,0,g);
  if(S.dr){if(s%4==0)tone(110,nt,.1,'sine',.6,42,g);if(s%4==2)noise(nt,.09,.22,1800,.7,'bandpass',g);if(S.dr==2)noise(nt,.03,.09,7000,1,'highpass',g)}}
  i++;nt+=st}},90)}

// ===== 영웅·장비·몬스터 데이터 (여기에 줄만 추가하면 확장됨) =====
const EL={n:['무','#c8ccd8'],f:['불','#ff7a45'],e:['땅','#d9a24a'],w:['물','#4fb4ff'],l:['빛','#ffe27a'],d:['어둠','#b07cff']};
const ADV={f:'e',e:'w',w:'f',l:'d',d:'l'};
const HERO={
 haram:{n:'하람',t:'견습 우체부',el:'l',wp:'sword',hp:620,atk:62,def:14,r:2,pt:'pt0',ail:'stun',next:'air',c:'#ffd34a',sk:'속달 베기',skd:'앞으로 돌진하며 크게 베어 기절 수치를 많이 쌓는다.',ds:'첫 출근 날 우체국이 습격당한 불운의 신입. 봉투칼 하나로 별빛 편지를 되찾으러 간다.'},
 danpung:{n:'단풍',t:'여우 궁수',el:'f',wp:'bow',hp:470,atk:66,def:9,r:2,pt:'pt1',ail:'air',next:'down',c:'#ff8a4a',sk:'낙엽 화살비',skd:'목표 지점에 화살비를 퍼부어 적을 띄운다.',ds:'속삭임 숲의 자칭 최고 사냥꾼. 택배를 훔친 적은 없다고 주장한다. 열어 보기만 했다고.'},
 mio:{n:'미오',t:'잉크 마녀',el:'d',wp:'staff',hp:430,atk:74,def:8,r:3,pt:'pt2',ail:'down',next:'stun',c:'#7be8ff',sk:'잉크 소용돌이',skd:'주변의 적을 끌어모으는 잉크 웅덩이를 만든다.',ds:'만년필로 마법을 쓰는 마녀. 하루 열네 시간 자는 것이 목표다.'},
 tongtong:{n:'통통',t:'우체통 골렘',el:'e',wp:'shield',hp:980,atk:48,def:30,r:2,pt:'pt3',ail:'stun',next:'air',c:'#ff6a5a',sk:'쾅! 소인',skd:'땅에 거대한 소인을 찍어 주변을 기절시키고 아군을 보호한다.',ds:'삼백 년 동안 편지를 기다린 우체통. 넣어 준 편지는 절대 잃어버리지 않는다.'},
 baekseol:{n:'백설',t:'눈꽃 검객',el:'w',wp:'katana',hp:560,atk:78,def:12,r:3,pt:'qt0',ail:'air',next:'down',c:'#9fd8ff',sk:'설화 일섬',skd:'일직선으로 순간 이동하며 지나간 적을 모두 벤다.',ds:'말수가 적은 검객. 사실은 추위를 몹시 탄다.'},
 rua:{n:'루아',t:'등불 무희',el:'f',wp:'ring',hp:500,atk:71,def:10,r:3,pt:'qt1',ail:'down',next:'stun',c:'#ffb04a',sk:'불꽃 회전무',skd:'두 고리를 돌리며 주위를 연속으로 태운다.',ds:'사막 시장의 인기 무희. 박수 소리가 작으면 처음부터 다시 춘다.'},
 geomun:{n:'거문',t:'너구리 닌자',el:'d',wp:'dagger',hp:480,atk:69,def:9,r:2,pt:'qt2',ail:'down',next:'stun',c:'#c0a0ff',sk:'그림자 배달',skd:'적의 등 뒤로 순간 이동해 연속으로 찌른다.',ds:'전직 택배 도둑. 지금은 야간 배달 담당이다. 달라진 점은 별로 없다.'},
 sera:{n:'세라',t:'별 교회 수녀',el:'l',wp:'bell',hp:540,atk:46,def:12,r:3,pt:'qt3',ail:'stun',next:'air',c:'#9fffcf',sk:'별의 종소리',skd:'종을 울려 동료 모두의 체력을 회복한다.',ds:'상냥한 치유사. 종 하나 무게가 40킬로그램이라는 것은 비밀이다.'}};
const HID=Object.keys(HERO);
// 무기별 공격: [시작, 판정, 끝](초), 거리, 배수
const WPN={
 sword:{n:'검',st:[{t:[.07,.09,.12],rg:1.75,m:1,fx:'slash',f:[4,5]},{t:[.06,.09,.12],rg:1.75,m:1.05,fx:'slash',f:[4,5],fl:1},{t:[.13,.1,.2],rg:2.15,m:1.8,fx:'slash',f:[4,6],big:1,lunge:1}]},
 katana:{n:'도',st:[{t:[.05,.08,.09],rg:1.9,m:.85,fx:'slash',f:[4,5]},{t:[.05,.08,.09],rg:1.9,m:.9,fx:'slash',f:[4,6],fl:1},{t:[.05,.08,.09],rg:1.9,m:.95,fx:'slash',f:[4,5]},{t:[.12,.1,.18],rg:2.4,m:1.7,fx:'slash',f:[4,6],big:1,lunge:1}]},
 dagger:{n:'단검',st:[{t:[.04,.06,.07],rg:1.45,m:.6,fx:'slash',f:[4,5]},{t:[.04,.06,.07],rg:1.45,m:.6,fx:'slash',f:[4,6],fl:1},{t:[.04,.06,.07],rg:1.45,m:.6,fx:'slash',f:[4,5]},{t:[.08,.08,.12],rg:1.7,m:1.2,fx:'slash',f:[4,6],big:1,lunge:1}]},
 shield:{n:'방패',st:[{t:[.13,.1,.18],rg:1.6,m:1.1,fx:'hit',f:[4,5]},{t:[.2,.12,.28],rg:1.9,m:1.9,fx:'quake',f:[4,6],big:1,all:1}]},
 bow:{n:'활',ranged:6.2,st:[{t:[.16,.05,.16],m:.95,pj:'arrow',f:[4,6]},{t:[.14,.05,.16],m:.95,pj:'arrow',f:[4,6]},{t:[.26,.05,.24],m:.75,pj:'arrow',f:[5,6],n:3,big:1}]},
 staff:{n:'지팡이',ranged:5.6,st:[{t:[.2,.05,.2],m:1.1,pj:'ink',f:[4,5]},{t:[.2,.05,.2],m:1.1,pj:'ink',f:[4,5]},{t:[.34,.06,.3],m:2,pj:'inkB',f:[6,5],big:1}]},
 ring:{n:'고리',ranged:4.2,st:[{t:[.13,.05,.16],m:.9,pj:'ring',f:[4,5]},{t:[.13,.05,.16],m:.9,pj:'ring',f:[4,5]},{t:[.18,.08,.2],rg:2,m:1.6,fx:'spin',f:[4,6],big:1,all:1}]},
 bell:{n:'종',ranged:5,st:[{t:[.18,.05,.2],m:1,pj:'star',f:[4,5]},{t:[.18,.05,.2],m:1,pj:'star',f:[4,5]},{t:[.3,.05,.26],m:1.5,pj:'star',f:[6,5],n:3,big:1,heal:.02}]}};
const ITEM={
 wood:{n:'나무 검',i:'w_wood',ty:'sword katana dagger',r:1,atk:12},opener:{n:'황금 봉투칼',i:'w_opener',ty:'sword katana dagger',r:2,atk:26},crystal:{n:'새벽 수정검',i:'w_crystal',ty:'sword katana dagger',r:3,atk:46,crit:.06},blaze:{n:'화염의 대검',i:'w_blaze',ty:'sword katana dagger',r:4,atk:78,crit:.1},
 bow:{n:'나무 활',i:'w_bow',ty:'bow ring',r:1,atk:13},leaf:{n:'새잎 장궁',i:'w_leaf',ty:'bow ring',r:3,atk:48,crit:.08},pen:{n:'잉크 만년필',i:'w_pen',ty:'staff bell',r:2,atk:30},starst:{n:'별무리 지팡이',i:'w_star',ty:'staff bell',r:4,atk:80,crit:.06},
 stamp:{n:'소인 방패',i:'w_stamp',ty:'shield',r:2,atk:18,def:12},iron:{n:'별 문장 방패',i:'w_iron',ty:'shield',r:3,atk:30,def:22},
 coat:{n:'우체부 제복',i:'a_coat',ty:'armor',r:2,hp:140,def:8},ranger:{n:'숲지기 망토',i:'a_ranger',ty:'armor',r:3,hp:230,def:14},
 neck:{n:'별 목걸이',i:'c_neck',ty:'acc',r:2,hp:90,atk:8},ringg:{n:'푸른 보석 반지',i:'c_ring',ty:'acc',r:3,atk:20,crit:.08},boots:{n:'날개 장화',i:'c_boots',ty:'acc',r:4,hp:120,atk:16,spd:.12},
 frost:{n:'서리 봉투칼',i:'w_ice',ty:'sword katana dagger',r:4,atk:96,crit:.1},snowbow:{n:'첫눈 장궁',i:'w_snowbow',ty:'bow ring',r:4,atk:98,crit:.1},seal:{n:'붉은 봉랍 방패',i:'w_seal',ty:'shield',r:4,atk:56,def:38},tome:{n:'기억의 책',i:'w_tome',ty:'staff bell',r:4,atk:100,crit:.08},
 fur:{n:'눈토끼 털옷',i:'a_fur',ty:'armor',r:4,hp:400,def:26},night:{n:'밤하늘 망토',i:'a_night',ty:'armor',r:4,hp:330,def:20,crit:.06},
 bellc:{n:'별 교회 방울',i:'c_bell',ty:'acc',r:3,hp:180,atk:16},scarf:{n:'할머니의 목도리',i:'c_scarf',ty:'acc',r:4,hp:260,atk:30,crit:.05},compass:{n:'별 나침반',i:'c_compass',ty:'acc',r:4,atk:36,crit:.06,spd:.06}};
// 몬스터: s=시트 r=줄
const MON={
 club:{n:'빨간모자 도적',s:'e1',r:0,hp:170,atk:34,sp:2.1,at:[{k:'cone',rg:1.5,w:.55,cd:1.5,m:1}],xp:9},
 sling:{n:'파란모자 도적',s:'e1',r:1,hp:120,atk:28,sp:1.9,keep:4,at:[{k:'shot',rg:6,w:.6,cd:2,m:1,pj:'stone'}],xp:9},
 brute:{n:'냄비 투사',s:'e1',r:2,hp:520,atk:62,sp:1.35,sc:1.12,heavy:1,at:[{k:'circ',rg:1.7,off:1.2,r:1.45,w:.95,cd:2.4,m:1.2,quake:1}],xp:24},
 bomber:{n:'폭탄 버섯',s:'e1',r:3,hp:130,atk:44,sp:1.8,keep:3.6,at:[{k:'lob',rg:5.4,r:1.3,w:.7,cd:2.8,m:1.2}],xp:12},
 blob:{n:'고요의 얼룩',s:'e2',r:0,hp:190,atk:36,sp:1.7,el:'d',at:[{k:'dashc',rg:3,len:3,w:.65,cd:2,m:1}],xp:11},
 moth:{n:'종이 나방',s:'e2',r:1,hp:120,atk:30,sp:2.3,el:'d',fly:26,keep:3,at:[{k:'shot',rg:5,w:.55,cd:2.1,m:.8,pj:'dark',n:3}],xp:11},
 thornp:{n:'깨물이 꽃',s:'e2',r:2,hp:210,atk:34,sp:0,el:'e',root:1,at:[{k:'shot',rg:6.5,w:.7,cd:1.9,m:1,pj:'seed'}],xp:12},
 owl:{n:'부엉이 석상',s:'e2',r:3,hp:420,atk:54,sp:1.6,el:'l',heavy:1,at:[{k:'line',rg:5,len:6,wd:.55,w:.9,cd:2.4,m:1.1}],xp:22},
 lizard:{n:'두건 도마뱀',s:'e3',r:0,hp:220,atk:42,sp:2.6,el:'f',at:[{k:'cone',rg:1.6,w:.42,cd:1.2,m:1}],xp:14},
 pot:{n:'귀신 항아리',s:'e3',r:1,hp:240,atk:44,sp:1.6,el:'d',fly:10,at:[{k:'shot',rg:5.5,w:.6,cd:2,m:.8,pj:'dark',n:5}],xp:16},
 sandg:{n:'모래 골렘',s:'e3',r:2,hp:820,atk:78,sp:1.2,el:'e',sc:1.1,heavy:1,at:[{k:'circ',rg:2,off:1.3,r:1.7,w:1,cd:2.6,m:1.2,quake:1}],xp:34},
 scorp:{n:'태엽 전갈',s:'e3',r:3,hp:260,atk:48,sp:2.3,el:'e',at:[{k:'dashc',rg:3.6,len:3.6,w:.55,cd:2,m:1}],xp:16},
 songi:{n:'도적왕 송이',ttl:'포크 왕관의 주인',s:'b1',boss:1,hp:3300,atk:70,sp:1.7,el:'e',sc:1.12,r0:.8,pat:['slam','charge','slam3','spin','bombs','summon'],sum:['club','sling'],xp:140},
 deer:{n:'편지 먹는 사슴',ttl:'삼켜서 지키는 자',s:'b2',boss:1,hp:5600,atk:82,sp:1.9,el:'d',sc:1.38,r0:.85,pat:['charge','stomp','rain','fan','charge2','summon','ring'],sum:['blob','moth'],xp:260},
 sphinx:{n:'모래시계 파라오',ttl:'해를 붙잡은 고양이',s:'b3',boss:1,hp:8600,atk:98,sp:1.6,el:'e',sc:1.24,r0:.9,pat:['slam','fan','rain','ring','slam3','charge','summon'],sum:['lizard','scorp'],xp:420},
 hare:{n:'눈토끼 도적',s:'e4',r:0,hp:300,atk:50,sp:2.4,el:'w',keep:4,at:[{k:'shot',rg:6.2,w:.55,cd:1.7,m:.8,pj:'snow',n:2}],xp:20},
 frozen:{n:'얼어붙은 편지',s:'e4',r:1,hp:340,atk:56,sp:1.7,el:'w',fly:14,at:[{k:'line',rg:5.5,len:6,wd:.45,w:.75,cd:2.3,m:1,ice:1}],xp:22},
 hedge:{n:'고드름 고슴도치',s:'e4',r:2,hp:320,atk:60,sp:2.5,el:'w',at:[{k:'dashc',rg:4.2,len:4.6,w:.55,cd:1.9,m:1}],xp:22},
 yeti:{n:'설인',s:'e4',r:3,hp:1150,atk:80,sp:1.3,el:'w',sc:1.14,heavy:1,at:[{k:'circ',rg:2,off:1.3,r:1.85,w:.95,cd:2.4,m:1.2,quake:1}],xp:46},
 doll:{n:'백지 인형',s:'e5',r:0,hp:380,atk:62,sp:2.7,el:'l',at:[{k:'cone',rg:1.7,w:.38,cd:1.1,m:1}],xp:28},
 crow:{n:'잉크 까마귀',s:'e5',r:1,hp:300,atk:60,sp:2.8,el:'d',fly:34,keep:3.4,at:[{k:'dashc',rg:4.6,len:5,w:.6,cd:2.1,m:1}],xp:28},
 tome:{n:'깨무는 책',s:'e5',r:2,hp:420,atk:64,sp:1.8,el:'e',keep:3.6,at:[{k:'shot',rg:6,w:.7,cd:2.2,m:.8,pj:'dark',n:5}],xp:30},
 stampg:{n:'도장 병정',s:'e5',r:3,hp:1400,atk:90,sp:1.25,el:'e',sc:1.14,heavy:1,at:[{k:'circ',rg:2.2,off:1.4,r:1.9,w:1,cd:2.3,m:1.2,quake:1}],xp:56},
 baekf:{n:'백설',ttl:'약속을 기억하는 검객',s:'h_baekseol',hs:1,boss:1,hp:8200,atk:88,sp:3.1,el:'w',r0:.3,pat:['slash3','iai','leap','slash3','iai','snowr'],sum:['hare'],xp:320},
 sobok:{n:'반송국장 소복',ttl:'돌아온 편지의 파수꾼',s:'b4',boss:1,hp:12800,atk:84,sp:1.5,el:'w',sc:1.5,r0:.95,pat:['stampq','slide','slam','breath','summon','slam3'],sum:['hare','hedge'],xp:620},
 eoje:{n:'어제',ttl:'하람이 버린 두 번의 기억',s:'h_eoje',hs:1,boss:1,hp:14500,atk:96,sp:3.3,el:'d',r0:.3,pat:['slash3','iai','leap','mirror','fan','iai'],sum:['doll'],xp:700},
 unread:{n:'읽지 않은 편지',ttl:'거절당한 마지막 별빛',s:'b5',boss:1,hp:21500,atk:97,sp:1.6,el:'d',sc:1.8,r0:1.25,fly:10,pat:['fan','stampq','sweep','rain','slam','summon','ring','inkw'],sum:['doll','crow'],xp:1200},
 dummy:{n:'연습용 인형',s:'e2',r:0,hp:99999,atk:0,sp:0,root:1,at:[],xp:0}};
const NPC2={haru:0,haru_w:1,haru_n:2,haru_s:3,boyh:4,girlh:5,snowp:6,fisher:7,husky:8,pengb:9,foxma:10,bear:11,butler:12,mushma:13,bluebird:14,monk:15};
const SPN={lizm:['e3',0],lizw:['e3',0],lizk:['e3',0],golem:['e3',8],jarg:['e3',4]};   // 적 그림을 쓰는 마을 사람
const npcF=s=>SPN[s]?SPN[s]:s in NPC2?['npc2',NPC2[s]]:['npc',NPC[s]];
const NPC={postm:0,cook:1,owlib:2,peng:3,girl:4,granny:5,lumber:6,rabbit:7,fairy:8,kid:9,grandma:10,barrel:11,digger:12,nameless:13,painter:14,cat:15};
const FACE={haram:'pt0',danpung:'pt1',mio:'pt2',tongtong:'pt3',postm:'pt4',songi:'pt5',nameless:'rt1',kid:'pt7',rabbit:'pt8',baekseol:'qt0',rua:'qt1',geomun:'qt2',sera:'qt3',owlib:'qt4',fairy:'qt5',grandma:'qt6',deer:'qt7',sphinx:'qt8',haru:'rt0',eojeM:'rt1',eoje:'rt2',sobok:'rt3',snowp:'rt4',foxma:'rt5',butler:'rt6',unread:'rt7',girlh:'rt8'};
const NAME={lizm:'상인 도마뱀',lizw:'재단사 도마뱀',lizk:'꼬마 도마뱀',golem:'그늘 촌장 터줏돌',jarg:'항아리 유령',catn:'시종 고양이',postm:'봉식 국장',cook:'요리장 국자',owlib:'사서 부엉',peng:'짐꾼 펭구',girl:'인형 소녀',granny:'뜨개 할머니',lumber:'나무꾼 도막',rabbit:'떠돌이 상인 당근',fairy:'게으른 요정 하품',kid:'버섯 꼬마 콩이',grandma:'왕년의 도적 표고 할멈',barrel:'통에 낀 기사',digger:'도굴꾼 삽돌',nameless:'흰 두건',painter:'화가 붓칠',cat:'고양이 소인이',songi:'도적왕 송이',deer:'숲의 수호 사슴',sphinx:'파라오 모래냥',haru:'접수원',eoje:'어제',eojeM:'흰 두건',sobok:'반송국장 소복',unread:'읽지 않은 편지',snowp:'눈사람 우체부',fisher:'얼음낚시 할아범',husky:'썰매개 뭉치',pengb:'꼬마 펭귄',foxma:'단풍의 엄마',bear:'빵집 곰',butler:'모래냥의 집사',mushma:'콩이 엄마',bluebird:'파랑새',monk:'별지기',boyh:'어린 하람',girlh:'어린 여자아이'};

// ===== 맵: 데이터 → 입체 지형 =====
// 바닥 코드: g풀 d흙길 s돌 m그늘 p나무판 t신전 c동굴 o우체국 a모래 b사암 n눈 i얼음 k양탄자 x먹물 w물 #벽
const GT={g:['g0',4],m:['g3',4],d:['g1',4],s:['g2',3.4],t:['g6',4],c:['g7',4],o:['g8',3.2],p:['g4',2.6],a:['h0',4.4],b:['h1',3.4],n:['i0',4],i:['i1',4],r:['i2',3.4],l:['i3',3],e:['i4',4],k:['h4',3],x:['h5',4]};
const GORD='nragymcxdibselotkp';
const THEME={
 forest:{wall:'w0',top:'g',hi:1.15,lo:.42,bg:'#1c3b2a',trees:['tree','tree','pine','bigtree'],low:['bush','fern','grass','leafy','berry'],amb:[255,247,226,.0],scatter:{g:['grass','grass','grass','daisy','yflower','bflower','pebble','rmush','leafy'],m:['cmush','grass','fern','pebble'],d:['pebble']},dens:.13,shaft:1,wx:'leaf',fly:'#ffe98a'},
 night:{wall:'w0',top:'m',hi:1.15,lo:.42,bg:'#0c1c2c',trees:['tree','pine','deadtree','bigtree'],low:['bush','fern','leafy'],amb:[88,104,190,.55],scatter:{g:['grass','cmush','fern','bflower','pebble'],m:['cmush','grass','cmush','fern','pebble'],d:['pebble']},dens:.13,fly:'#8fe8ff'},
 cave:{wall:'w2',top:'c',hi:1.3,lo:.3,bg:'#0d0a12',trees:['boulder','stalag','stalag','rubble'],tdens:.15,low:['mstone','pebble','rubble','mstone'],amb:[134,116,178,.52],scatter:{c:['pebble','cmush','mstone'],s:['pebble']},dens:.07,fly:'#8fe8ff'},
 ruins:{wall:'w1',top:'s',hi:1.35,lo:.34,bg:'#1b2430',trees:['pine','tree'],low:['fern','rubble','grass'],topDecoAlt:1,amb:[190,196,235,.28],scatter:{s:['grass','pebble','fern'],t:['pebble'],g:['grass','daisy','fern','yflower','pebble']},dens:.08,fly:'#8fe8ff',shaft:1},
 temple:{wall:'w7',top:'t',hi:1.5,lo:.3,thin:1,bg:'#120d20',trees:[],low:[],amb:[128,112,200,.5],scatter:{t:['pebble'],m:['cmush','fern']},dens:.05,fly:'#6fe8ff'},
 hollow:{wall:'w3',top:'m',hi:1.3,lo:.4,bg:'#0a1a1c',trees:['bigtree','deadtree'],low:['fern','leafy','cmush'],amb:[104,130,190,.5],scatter:{m:['cmush','leafy','fern','grass','bflower'],x:[]},dens:.13,fly:'#6fe8ff'},
 office:{wall:'w5',alt:'w6',top:'p',hi:1.75,lo:.12,thin:1,bg:'#0d1024',trees:[],low:[],amb:[255,232,200,.0],scatter:{},dens:0,fly:'#ffe9a8'},
 camp:{wall:'w4',top:'d',hi:1.05,lo:.3,bg:'#1c3b2a',trees:['tree','pine'],low:['bush','grass','fern'],amb:[255,214,176,.24],scatter:{g:['grass','rmush','pebble','daisy','grass'],d:['pebble']},dens:.12,wx:'leaf',fly:'#ffb45a'},
 deck:{wall:'none',thin:0,edge:'w0',top:'p',hi:0,lo:0,bg:'#141a3c',trees:[],low:[],amb:[120,130,215,.42],scatter:{g:['grass','daisy','yflower','bflower','daisy','leafy']},dens:.5,fly:'#ffe9a8',sky:1},
 desert:{wall:'h6',top:'a',hi:1.15,lo:.42,bg:'#6b3f22',trees:['orock','saguaro','palm','cactus'],tdens:.22,low:['shrub','cactus'],amb:[255,236,206,.0],scatter:{a:['shrub','pebble','cactus'],b:['pebble'],g:['reeds','grass','yflower']},dens:.045,wx:'dust',fly:'#fff0c0',shaft:.5},
 desertN:{wall:'h6',top:'a',hi:1.15,lo:.42,bg:'#141636',trees:['orock','saguaro','palm','cactus'],tdens:.22,low:['shrub','cactus'],amb:[50,70,190,.8],scatter:{a:['shrub','pebble','cactus'],b:['pebble'],g:['reeds','grass','yflower']},dens:.045,fly:'#ffe9a8'},
 snow:{wall:'h8',top:'n',hi:1.2,lo:.4,bg:'#1d3550',trees:['snpine','snpine','snbare','snrock'],low:['snbush','snrock','snbush','snrock','snbush','snrock','snbush','icicle'],amb:[170,190,240,.26],scatter:{n:['pebble','mstone'],r:['pebble'],i:[]},dens:.05,fly:'#dff4ff',wx:'snow'},
 lodge:{wall:'i7',top:'p',hi:1.3,lo:.14,thin:1,bg:'#1d2a48',trees:[],low:[],amb:[255,224,184,.1],scatter:{},dens:0,fly:'#ffe9a8'},
 pass:{wall:'h8',top:'n',hi:1.3,lo:.4,bg:'#16294a',trees:['snpine','snbare','snrock'],low:['snbush','snrock','snbush','snrock','snbush','snrock','snbush','icicle'],amb:[128,150,220,.42],scatter:{n:['pebble','mstone'],r:['pebble']},dens:.05,fly:'#dff4ff',wx:'storm'},
 archive:{wall:'i6',top:'l',hi:1.7,lo:.16,thin:1,bg:'#070a1c',trees:[],low:[],amb:[120,136,214,.42],scatter:{l:[],e:[]},dens:0,fly:'#8fe8ff',wx:'page'},
 blank:{wall:'i8',top:'e',hi:1.2,lo:.2,thin:1,bg:'#c8d4e8',trees:[],low:[],amb:[214,226,255,.2],scatter:{e:[]},dens:0,fly:'#ffffff',wx:'page'},
 dark:{wall:'w5',alt:'w6',top:'p',hi:1.75,lo:.12,thin:1,bg:'#05071a',trees:[],low:[],amb:[92,108,190,.62],scatter:{},dens:0,fly:'#8fe8ff',wx:'page'},
 tomb:{wall:'h7',top:'b',hi:1.4,lo:.3,thin:2,bg:'#1d1420',trees:[],low:[],amb:[206,160,130,.42],scatter:{b:['pebble'],a:['bones','pebble','pots']},dens:.035,fly:'#ffd27a'}};
class Area{
 constructor(id,o){Object.assign(this,{id,w:36,h:36,theme:'forest',base:'#',music:'forest',name:''},o);this.g=new Array(this.w*this.h).fill(this.base);this.ents=[];this.zones=[];this.hid=new Set();this.seed=o.seed||[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);if(o.make)o.make(this);this.snap()}
 // 벽 속에 놓인 물건·적은 가장 가까운 바닥으로
 snap(){for(const e of this.ents){if(!['star','stamp','coin','en','item','memo'].includes(e.k)||this.at(e.x,e.y)!='#')continue;let b=null,bd=99;for(let j=-4;j<5;j++)for(let i=-4;i<5;i++){const X=e.x+i,Y=e.y+j,c=this.at(X,Y),d=Math.hypot(i,j);if(d<bd&&c!='#'&&c!='w'&&c!='x'&&!this.ents.some(q=>q!==e&&q.x==X&&q.y==Y)){bd=d;b=[X,Y]}}if(b)[e.x,e.y]=b}}
 at(x,y){x|=0;y|=0;return x<0||y<0||x>=this.w||y>=this.h?'#':this.g[y*this.w+x]}
 set(x,y,c){if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y*this.w+x]=c;return this}
 r(x,y,w,h,c='g'){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.set(i,j,c);return this}
 // 자연스러운 둥근 공터
 o(cx,cy,rx,ry,c='g',ro=.22){for(let j=Math.floor(cy-ry-1);j<=cy+ry+1;j++)for(let i=Math.floor(cx-rx-1);i<=cx+rx+1;i++){const d=Math.hypot((i+.5-cx)/rx,(j+.5-cy)/ry);if(d<1+(vn(i*.7,j*.7,this.seed)-.5)*ro*2)this.set(i,j,c)}return this}
 // 길: 점들을 잇는 굵은 선
 p(pts,wd=2,c='d',only){for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[e,f]=pts[k+1],n=Math.max(1,Math.hypot(e-a,f-b)*3);for(let i=0;i<=n;i++){const x=lerp(a,e,i/n),y=lerp(b,f,i/n);for(let v=-wd/2+.5;v<=wd/2-.4;v++)for(let u=-wd/2+.5;u<=wd/2-.4;u++){const X=Math.floor(x+u),Y=Math.floor(y+v);if(only&&!only.includes(this.at(X,Y)))continue;this.set(X,Y,c)}}}return this}
 e(k,x,y,o={}){this.ents.push(Object.assign({k,x,y},o));return this}
 es(k,list,o={}){for(const[x,y,q]of list)this.e(k,x,y,Object.assign({},o,q||{}));return this}
 // 숨은 통로: 벽처럼 보이지만 걸을 수 있음
 secret(x,y,w,h,c='g'){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){this.set(i,j,c);this.hid.add(j*this.w+i)}return this}
 zone(x,y,w,h,o){this.zones.push(Object.assign({x,y,w,h},o));return this}
}
const BACK={forest:['k0',.9],camp:['k0',.9,'rgba(120,70,30,.18)'],ruins:['k0',.9,'rgba(40,50,110,.3)'],night:['k0',.9,'rgba(10,20,70,.5)'],hollow:['k0',.9,'rgba(6,16,60,.55)'],snow:['k4',.9],lodge:['k4',.9,'rgba(20,24,60,.35)'],pass:['k4',.9,'rgba(14,24,70,.45)'],archive:['k6',.6],blank:['k7',.5],dark:['k5',.4,'rgba(4,6,30,.35)'],deck:['k1',.45],office:['k1',.45],desert:['k2',.9],desertN:['k2',.9,'rgba(12,18,78,.6)'],cave:['k3',.8],tomb:['k3',.8,'rgba(70,40,20,.25)'],temple:['k3',.8]};
// 벽을 따라 놓는 장식(길을 막지 않는 칸에만)
const DRESS={snow:['snbush','snrock','snfence','snowman','icicle','snbush'],pass:['snrock','icicle','snbush','snrock'],lodge:['barrel','crate','sackL','parcels','plant','candle'],archive:['bookpile','blueflame','cabinet1','floatbook','bookpile','scrolls'].filter(x=>x!='cabinet1'),dark:['plant','sackL','parcels','scrolls','oldbook'],blank:['bookpile','scrolls'],office:['plant','candle','bannerst','sackL','parcels','scrolls','clock','urn','cushion','oldbook'],forest:['stump','mush','bush','berry','boulder','rubble','fern'],camp:['barrel','crate','sackL','totem','stump','mush','bush','potc'],ruins:['pillar','fcol','rubble','stlant','bluefl','urn','roots'],cave:['stalag','minecart','xtal','roots','stlant','boulder','stalag'],hollow:['roots','bluefl','stump','xtal','bluefl','deadtree'],tomb:['urn','goldp','candle','pots','cushion','sarco','spillar','bannerst'],temple:['stlant','xtal','urn','candle','fcol'],desert:['pots','saguaro','bones','urn','shrub','cactus','rubble'],deck:['planter','bench','parcels','stlamp','sackL','planter'],night:['stump','stlant','bluefl','bush','boulder']};
DRESS.desertN=DRESS.desert;
function dress(A){if(A.dressed)return;A.dressed=1;const w=A.w,h=A.h,L0=DRESS[A.theme]||[],occ=new Set();if(A.nodress||!L0.length)return;for(const e of A.ents){if(e.k=='mpath')for(let j=-1;j<e.h+2;j++)for(let i=-1;i<=e.w;i++)occ.add((e.y+j)*w+e.x+i);if(e.k=='catg')for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)occ.add((e.y+j)*w+e.x+i);const fw=e.fw||3,fh=e.fh||3,r=['block','mirror','sun','sunT','plate','gate','door','warp','lever','hook'].includes(e.k)?2:1;for(let j=-r;j<fh+r-(e.fh?0:2);j++)for(let i=-r;i<fw+r-(e.fw?0:2);i++)occ.add((e.y+j)*w+e.x+i);if(['sun','mirror','sunT','block'].includes(e.k))for(let i=-14;i<15;i++){occ.add(e.y*w+e.x+i);occ.add((e.y+i)*w+e.x)}}
 if(A.slip)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(A.at(x,y)=='i')for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)occ.add((y+j)*w+x+i);
 const ok=(x,y)=>{const c=A.at(x,y);return c!='#'&&c!='w'&&c!='x'&&!A.hid.has(y*w+x)};
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const k=y*w+x;if(occ.has(k)||!ok(x,y))continue;const c=A.at(x,y);if(c=='d'&&A.theme!='camp')continue;if([[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>A.hid.has((y+j)*w+x+i)))continue;const bx=!ok(x-1,y),by=!ok(x,y-1);if(!bx&&!by)continue;if(!ok(x+1,y)||!ok(x,y+1)||!ok(x+1,y+1))continue;if(!bx&&!ok(x-1,y+1)||!by&&!ok(x+1,y-1))continue;if(!bx&&(!ok(x-1,y)))continue;const r=h2(x,y,A.seed+51);if(r>(A.theme=='deck'?.34:.27))continue;const n=pick2(L0,h2(x,y,A.seed+52));A.ents.push({k:n,x,y,fw:1,fh:1,solid:true,s:.86+h2(x,y,53)*.2,flip:h2(x,y,54)>.5});for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)occ.add((y+j)*w+x+i)}
 const S=THEME[A.theme].scatter}
const isW=c=>c=='#';
let MAP=null;
// 숨은 방 가리기: 비밀 통로를 지나야만 닿는 칸을 벽으로 바꿔 둔다. 통로에 들어서면 unveil
function veil(A,x,y,found){if(A.g0)A.g=A.g0;A.sec=null;if(found||!A.hid.size)return;dress(A);const w=A.w,h=A.h;
 const fl=t=>{const s=new Uint8Array(w*h),q=[Math.floor(y)*w+Math.floor(x)];s[q[0]]=1;while(q.length){const k=q.pop(),X=k%w,Y=k/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const i=X+a,j=Y+b,n=j*w+i;if(i<0||j<0||i>=w||j>=h||s[n]||A.at(i,j)=='#'||t&&A.hid.has(n))continue;s[n]=1;q.push(n)}}return s};
 if(A.hid.has(Math.floor(y)*w+Math.floor(x)))return;const a=fl(0),b=fl(1),S=new Set();for(let k=0;k<w*h;k++)if(a[k]&&!b[k]&&!A.hid.has(k))S.add(k);if(!S.size)return;A.g0=A.g;A.g=A.g.slice();for(const k of S)A.g[k]='#';A.sec=S}
function unveil(){const M=MAP,A=M.A;if(!A.sec)return;const S=A.sec;A.g=A.g0;A.sec=null;G.run.st['sec:'+A.id]=1;const N=buildMap(A);N.solid=M.solid;N.bridge=M.bridge;bakeWalls(N);for(const e of G.ents)if(e.sec){e.sec=0;e.hide=0}for(const f of G.foes)if(f.sec){f.sec=0;f.gone=false}miniB();G.md=1;for(const k of S)if(h2(k,3,5)<.6)part(k%A.w+.5,(k/A.w|0)+.5,.4,['#fff2b0','#ffd34a','#fff'],2,1,5,-1,.7)}
function buildMap(A){
 dress(A);
 const T=THEME[A.theme],w=A.w,h=A.h,M={A,T,w,h,chunks:new Map(),seed:A.seed,solid:new Int16Array(w*h),hg:new Float32Array(w*h),deco:[],trees:[],water:false};
 const wk=(x,y)=>{const c=A.at(x,y);return c!='#'&&!A.hid.has(y*w+x)};
 M.dw=new Int16Array(w*h).fill(99);const q=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(wk(x,y)){M.dw[y*w+x]=0;q.push(x,y)}
 for(let i=0;i<q.length;i+=2){const x=q[i],y=q[i+1],d=M.dw[y*w+x];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const k=Y*w+X;if(M.dw[k]>d+1){M.dw[k]=d+1;q.push(X,Y)}}}
 // 벽 높이: 앞쪽(카메라 쪽) 벽은 낮게 해서 캐릭터가 안 가리게
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;if(!isW(A.at(x,y))&&!A.hid.has(k))continue;if(T.wall=='none'){M.hg[k]=0;M.vd=1;continue}
  let front=false;for(let d=1;d<=2&&!front;d++)for(const[a,b]of[[d,0],[0,d],[d,d]])if(wk(x-a,y-b)){front=true;break}
  if(M.dw[k]>(T.thin!==undefined?T.thin:5)){M.hg[k]=0;M.vd=1;continue}
  M.hg[k]=front?T.lo:T.hi*(M.dw[k]>2&&vn(x*.35,y*.35,A.seed)>.6?1.45:1)}
 if(!A.sec)for(const k of A.hid)M.hg[k]=Math.min(M.hg[k]||T.lo,T.lo<.35?.35:T.lo);
 // 나무·풀 배치 (걷는 곳 앞쪽 5칸에는 큰 나무를 두지 않음)
 const frontOf=(x,y)=>{for(let d=1;d<=5;d++)for(const[a,b]of[[d,d],[d,d-1],[d-1,d],[d,Math.max(0,d-2)],[Math.max(0,d-2),d]])if(wk(x-a,y-b))return true;return false};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,c=A.at(x,y),r=h2(x,y,A.seed+3);
  if(M.hg[k]>0){const d=M.dw[k];if(d>6)continue;const lo=M.hg[k]<=T.lo+.01;
   if(A.hid.has(k)&&!A.sec){if(T.low.length&&r<.5)M.trees.push({n:pick2(T.low,r*2),x:x+.5,y:y+.5,z:M.hg[k],s:.9,flip:r>.25});continue}
   if(lo){if(T.low.length&&r<.36)M.trees.push({n:pick2(T.low,h2(x,y,9)),x:x+.3+r,y:y+.5,z:M.hg[k],s:.8+r*.4,flip:h2(x,y,8)>.5})}
   else if(T.trees.length&&r<(T.tdens||.34)*(d>1?1:.75)&&!frontOf(x,y)){const n=pick2(T.trees,h2(x,y,5));if(n=='bigtree'&&(x%3||y%3))continue;M.trees.push({n,x:x+.5,y:y+.5,z:M.hg[k],s:.82+h2(x,y,6)*.4,flip:h2(x,y,7)>.5})}
   else if(T.low.length&&r<.6)M.trees.push({n:pick2(T.low,h2(x,y,4)),x:x+.5,y:y+.5,z:M.hg[k],s:.8,flip:r>.5})}
  else if(c=='w')M.water=true;
  else if(T.scatter[c]&&T.scatter[c].length&&r<T.dens*1.45*(vn(x*.4,y*.4,A.seed+9)*1.6+.25)){const n=pick2(T.scatter[c],h2(x,y,12));M.deco.push({n,x:x+.2+h2(x,y,13)*.6,y:y+.2+h2(x,y,14)*.6,s:.72+h2(x,y,15)*.4,flip:h2(x,y,16)>.5})}}
 M.deco.sort((a,b)=>a.x+a.y-b.x-b.y);
 // 물가 장식
 if(M.water)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(A.at(x,y)=='w'&&h2(x,y,31)<.07)M.trees.push({n:h2(x,y,32)<.55?'lily':'rrocks',x:x+.5,y:y+.5,z:-.12,s:.8,flat:1});
 masks(M);deepWalls(M);return MAP=M}
// 움직이지 않는 벽과 나무는 바닥 조각에 함께 구워 두고, 움직이는 것 앞을 가리는 부분만 그때그때 다시 그린다
const BIGT={bigtree:1,tree:1,pine:1,palm:1};
function deepWalls(M){const{A,w,h}=M;M.wi=[];M.cs=new Array(w*h);M.st=[];M.hw=[];const put=(k,o)=>{(M.cs[k]=M.cs[k]||[]).push(o);M.st.push(o)};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x,hg=M.hg[k];if(hg<=0)continue;if(A.hid.has(k)){M.hw.push(k);continue}const X=isoX(x,y),Y=isoY(x,y);put(k,{k:x+y+1,x,y,l:X-HW-3,t:Y-hg*ZPX-3,r:X+HW+3,b:Y+TH+3})}
 for(const t of M.trees){const k=Math.floor(t.y)*w+Math.floor(t.x);t.hd=A.hid.has(k);if(t.hd)continue;const X=isoX(t.x,t.y),Y=isoY(t.x,t.y)-t.z*ZPX+(t.flat?6:4),W=PD[t.n][0]*(t.s||1)/2+2,m=META.p[t.n],H=m[4]*W*2/m[3];put(k,{k:t.x+t.y+.02,tr:t,big:BIGT[t.n],X,Y,l:X-W,t:Y-H*(1-PD[t.n][1])-2,r:X+W,b:Y+H*PD[t.n][1]+2})}
 M.st.sort((a,b)=>a.k-b.k)}
const stDraw=(x,M,o,ox,oy,q)=>{if(o.tr)prop(x,o.tr.n,o.X+ox,o.Y+oy,{s:o.tr.s,flip:o.tr.flip});else wDraw(x,wallAt(M,o.x,o.y),o.l+ox,o.t+oy,q)};
// 물체 앞(카메라 쪽)에 있으면서 그 물체와 겹치는 벽·나무
function occ(M,key,l,t,r,b,out){out.length=0;const w=M.w,h=M.h,s0=Math.max(0,Math.floor(key-1)),s1=Math.min(w+h-2,Math.ceil((b+430)/HH)),d0=Math.floor((l-170)/HW),d1=Math.ceil((r+170)/HW);for(let s=s0;s<=s1;s++)for(let y=Math.max(0,s-w+1,Math.ceil((s-d1)/2)),e=Math.min(h-1,s,Math.floor((s-d0)/2));y<=e;y++){const c=M.cs[y*w+s-y];if(c)for(const o of c)if(o.k>key&&o.l<r&&o.r>l&&o.t<b&&o.b>t)out.push(o)}if(out.length>1)out.sort((a,b)=>a.k-b.k);return out}
function wallAt(M,x,y){const k=y*M.w+x;let c=M.wi[k];if(c)return c;const w=M.w,h=M.h,hg=M.hg[k],A=M.A,hr=x+1<w?M.hg[k+1]:0,hl=y+1<h?M.hg[k+w]:0;c=wallImg(M.T,A,x,y,hg,!(hl>=hg-.01),!(hr>=hg-.01),A.alt&&A.alt(x,y));M.wi[k]=c;return c}
const pick2=(a,r)=>a[Math.min(a.length-1,Math.floor(r*a.length))];
const MR=20;                                     // 마스크 해상도(칸당)
function masks(M){const{A,w,h}=M;M.mask={};const kinds=new Set(A.g);kinds.delete('#');const W=w*MR,H=h*MR;
 // 벽 아래는 주변 바닥으로 채워 경계가 비지 않게
 const gg=new Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let c=A.at(x,y);if(c=='#'){for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]]){const e=A.at(x+a,y+b);if(e!='#'&&e!='w'){c=e;break}}if(c=='#')c=M.T.top}gg[y*w+x]=c}
 M.gg=gg;const G=(x,y)=>gg[clamp(y,0,h-1)*w+clamp(x,0,w-1)];
 const hard='opkbtle';const all=new Set(gg);
 const nz=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)nz[y*W+x]=(vn(x/7,y/7,3)-.5)*.62+(vn(x/2.6,y/2.6,5)-.5)*.34;
 const kindsA=[...all];M.kinds=GORD.split('').filter(k=>all.has(k));const base=M.kinds[0];M.base=base;
 for(const k of kindsA){if(k==base)continue;const c=mkC(W,H),x2=c.getContext('2d'),im=x2.createImageData(W,H),d=im.data;const hd=hard.includes(k);
  const ord=GORD.indexOf(k);const isK=(x,y)=>{const e=G(x,y);if(e==k)return 1;return 0};
  for(let y=0;y<H;y++){const fy=y/MR-.5,y0=Math.floor(fy),v=fy-y0;for(let x=0;x<W;x++){const fx=x/MR-.5,x0=Math.floor(fx),u=fx-x0;const a=isK(x0,y0),b=isK(x0+1,y0),e=isK(x0,y0+1),f=isK(x0+1,y0+1);let m=(a+b+e+f)==0?0:(a+b+e+f)==4?1:0;if(m==0&&(a+b+e+f)>0){if(hd)m=isK(Math.floor(x/MR),Math.floor(y/MR));else{const q=a*(1-u)*(1-v)+b*u*(1-v)+e*(1-u)*v+f*u*v;m=clamp((q+nz[y*W+x]*.55-.46)*7,0,1)}}
   const i=(y*W+x)*4;d[i+3]=m*255}}
  x2.putImageData(im,0,0);M.mask[k]=c}
 // 벽 아래 그림자
 const q=6,ao=mkC(w*q,h*q),ax=ao.getContext('2d'),im=ax.createImageData(w*q,h*q);const B=new Float32Array(w*q*h*q);
 for(let y=0;y<h*q;y++)for(let x=0;x<w*q;x++){const hh=M.hg[Math.floor(y/q)*w+Math.floor(x/q)];B[y*w*q+x]=hh>0?Math.min(1,hh):0}
 const blur=(S,r)=>{const o=new Float32Array(S.length),W=w*q,H=h*q;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let k=-r;k<=r;k++){const X=x+k;if(X>=0&&X<W){s+=S[y*W+X];n++}}o[y*W+x]=s/n}const p=new Float32Array(S.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let k=-r;k<=r;k++){const Y=y+k;if(Y>=0&&Y<H){s+=o[Y*W+x];n++}}p[y*W+x]=s/n}return p};
 const b1=blur(blur(B,2),2);for(let i=0;i<b1.length;i++)im.data[i*4+3]=Math.min(1,b1[i]*1.5)*150;for(let i=0;i<b1.length;i++){im.data[i*4]=14;im.data[i*4+1]=20;im.data[i*4+2]=46}ax.putImageData(im,0,0);M.ao=ao;
 const v=mkC(w*2,h*2),vx=v.getContext('2d'),vi=vx.createImageData(w*2,h*2);for(let y=0;y<h*2;y++)for(let x=0;x<w*2;x++){const n=vn(x*.16,y*.16,77)*.7+vn(x*.45,y*.45,78)*.3,i=(y*w*2+x)*4,l=n>.5;vi.data[i]=l?255:10;vi.data[i+1]=l?244:30;vi.data[i+2]=l?170:70;vi.data[i+3]=Math.abs(n-.5)*(l?120:200)}vx.putImageData(vi,0,0);M.vary=v;M.vd=1}
const PAT={};
function pat(x,t,per){const im=IMG[t];if(!PAT[t])PAT[t]=x.createPattern(im,'repeat');return PAT[t]}
const isoT=(x,ox,oy,q)=>x.setTransform(HW*q,HH*q,-HW*q,HH*q,ox*q,oy*q);
const CS=448;let Q=1.3;
function chunk(M,cx,cy){const key=cx+','+cy;let c=M.chunks.get(key);if(c){M.chunks.delete(key);M.chunks.set(key,c);return c}
 const{A,T,w,h}=M,S=Math.ceil(CS*Q)+2;const ox=-cx*CS,oy=-cy*CS;
 c=M.free&&M.free.length?M.free.pop():mkC(S,S);const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,S,S);
 // 맵과 안 겹치면 빈 조각
 const L=M.tmp||(M.tmp=mkC(S,S)),l=L.getContext('2d');
 const fillTex=(g,t,per)=>{isoT(g,ox,oy,Q);const k=per/256;g.save();g.scale(k,k);g.fillStyle=pat(g,t);g.fillRect(0,0,w/k,h/k);g.restore()};
 const mask=(g,m,dx=0,dy=0)=>{isoT(g,ox+dx,oy+dy,Q);g.drawImage(m,0,0,w,h)};
 for(const k of M.kinds){const[t,per]=GT[k];
  if(k==M.base){fillTex(x,t,per);continue}
  l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.clearRect(0,0,S,S);fillTex(l,t,per);l.globalCompositeOperation='destination-in';mask(l,M.mask[k]);
  // 가장자리 음영
  if(!'opkbtle'.includes(k)){x.globalAlpha=.34;for(const[a,b]of[[0,-4],[4,0],[-4,0]]){tint(M,k);mask(x,M.tint[k],a,b)}x.globalAlpha=1}
  x.setTransform(1,0,0,1,0,0);x.drawImage(L,0,0)}
 mask(x,M.vary);
 if(M.mask.w){ // 물길: 둑을 그리고 물 자리를 비움
  tint(M,'w');x.globalAlpha=.9;for(let i=0;i<3;i++)mask(x,M.tint.w,0,-2+i*2);x.globalAlpha=1;
  x.globalCompositeOperation='destination-out';mask(x,M.mask.w,0,7);x.globalCompositeOperation='source-over'}
 mask(x,M.ao,-6,10);
 if(M.vd){if(!M.vm){const v=mkC(w*8,h*8),g=v.getContext('2d');g.fillStyle='#000';for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(M.dw[j*w+i]>(T.thin!==undefined?T.thin:5))g.fillRect(i*8,j*8,8,8);M.vm=v}x.globalCompositeOperation='destination-out';mask(x,M.vm);x.setTransform(1,0,0,1,0,0);isoT(x,ox,oy,Q);x.fillStyle='#000';for(const[a,b,c2,d]of[[-9,-9,w+18,9.03],[-9,h-.03,w+18,9],[-9,-9,9.03,h+18],[w-.03,-9,9,h+18]])x.fillRect(a,b,c2,d);x.globalCompositeOperation='source-over'}
 x.setTransform(Q,0,0,Q,ox*Q,oy*Q);
 for(const d of M.deco){const X=isoX(d.x,d.y),Y=isoY(d.x,d.y);if(X<cx*CS-80||X>cx*CS+CS+80||Y<cy*CS-20||Y>cy*CS+CS+110)continue;x.fillStyle='rgba(16,30,40,.2)';x.beginPath();x.ellipse(X-3,Y+2,PD[d.n][0]*d.s*.34,PD[d.n][0]*d.s*.13,0,0,7);x.fill();prop(x,d.n,X,Y,d)}
 {const x0=cx*CS,y0=cy*CS;for(const o of M.st){if(o.l>x0+CS+2||o.r<x0-2||o.t>y0+CS+2||o.b<y0-2)continue;if(o.tr){x.setTransform(Q,0,0,Q,-x0*Q,-y0*Q);prop(x,o.tr.n,o.X,o.Y,{s:o.tr.s,flip:o.tr.flip})}else{x.setTransform(1,0,0,1,0,0);wDraw(x,wallAt(M,o.x,o.y),Math.round((o.l-x0)*Q),Math.round((o.t-y0)*Q),1)}}}
 c.vd=0;c.wt=0;{const th=T.thin!==undefined?T.thin:5;for(let b=0;b<=CS+60;b+=15)for(let a=0;a<=CS;a+=26){const X=Math.floor(unX(cx*CS+a,cy*CS+b)),Y=Math.floor(unY(cx*CS+a,cy*CS+b));if(X<0||Y<0||X>=w||Y>=h){c.vd=1;continue}const g=A.at(X,Y),d=M.dw[Y*w+X];if(g=='w')c.wt=1;else if(g=='x'||g!='#'&&!GT[g]||d>th||T.wall=='none'&&g=='#')c.vd=1}}
 M.chunks.set(key,c);if(M.chunks.size>CMAX){const k0=M.chunks.keys().next().value;(M.free=M.free||[]).push(M.chunks.get(k0));M.chunks.delete(k0)}return c}
// 곧 보일 바닥을 한 번에 하나씩 미리 만들어, 걸을 때 한꺼번에 몰리지 않게 한다
function preChunk(M,ox,oy,all){const x0=Math.floor(-ox/CS)-1,x1=Math.floor((VW-ox)/CS)+1,y0=Math.floor(-oy/CS)-1,y1=Math.floor((VH-oy)/CS)+1;let b=null,bd=1e9;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(M.chunks.has(i+','+j)||!onMap(M,i,j))continue;if(all){chunk(M,i,j);continue}const d=Math.hypot((i+.5)*CS+ox-VW/2-(G.cvx||0)*260,((j+.5)*CS+oy-VH/2-(G.cvy||0)*260)*1.6);if(d<bd){bd=d;b=[i,j]}}if(b)chunk(M,b[0],b[1])}
// 구역 전체 바닥을 가까운 곳부터 만든다. 정해진 시간을 넘기면 나머지는 서 있을 때 이어서 한다
const CMAX=80;function bakeAll(M,ms){if(!M.q){M.q=[];const X=G.cam.x/CS-.5,Y=G.cam.y/CS-.5,x0=Math.floor(-M.h*HW/CS)-1,x1=Math.ceil(M.w*HW/CS)+1,y1=Math.ceil((M.w+M.h)*HH/CS)+1;for(let j=-2;j<=y1;j++)for(let i=x0;i<=x1;i++)if(onMap(M,i,j))M.q.push([Math.hypot(i-X,j-Y),i,j]);M.q.sort((a,b)=>b[0]-a[0])}
 const t=performance.now();do{let q;while((q=M.q.pop())&&M.chunks.has(q[1]+','+q[2]));if(!q||M.chunks.size>=CMAX){M.q=[];return}chunk(M,q[1],q[2])}while(performance.now()-t<ms)}
function onMap(M,i,j){const l=i*CS-170,t=j*CS,W=CS+340,H=CS+430,c=[[l,t],[l+W,t],[l,t+H],[l+W,t+H]].map(([a,b])=>[unX(a,b),unY(a,b)]);return!(c.every(v=>v[0]<0)||c.every(v=>v[1]<0)||c.every(v=>v[0]>M.w)||c.every(v=>v[1]>M.h))}
function tint(M,k){M.tint=M.tint||{};if(M.tint[k])return;const s=M.mask[k],c=mkC(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-in';x.fillStyle=k=='w'?'#4a3626':'#2a3212';x.fillRect(0,0,c.width,c.height);M.tint[k]=c}
// 벽 한 칸 그림(캐시)
const WC=new Map(),WP={pg:[],i:-1,x:0,y:0,h:0,t:null};
WC.clear=function(){Map.prototype.clear.call(this);WP.i=-1;WP.x=WP.y=WP.h=0};
function wpPut(cv,w,h){if(WP.i<0||WP.x+w>2048||WP.y+Math.max(h,WP.h)>1024){if(WP.i>=0&&WP.y+WP.h+h<=1024){WP.x=0;WP.y+=WP.h;WP.h=0}else{WP.i++;WP.x=WP.y=WP.h=0;if(!WP.pg[WP.i])WP.pg[WP.i]=mkC(2048,1024);else WP.pg[WP.i].getContext('2d').clearRect(0,0,2048,1024)}}const r={c:WP.pg[WP.i],x:WP.x,y:WP.y,w,h};r.c.getContext('2d').drawImage(cv,0,0,w,h,r.x,r.y,w,h);WP.x+=w+1;WP.h=Math.max(WP.h,h+1);return r}
function wallImg(T,A,x,y,hg,fL,fR,alt){const per=3,u=x%per,v=y%per,k=[A.theme,u,v,x%4,y%4,hg.toFixed(2),fL,fR,alt].join();let c=WC.get(k);if(c)return c;
 const H=hg*ZPX,m=3,cw=Math.floor((TW+m*2)*Q),ch=Math.floor(((fL||fR?TH+H:TH)+m*2)*Q);if(!WP.t||WP.t.width<cw||WP.t.height<ch)WP.t=mkC(Math.max(cw,WP.t?WP.t.width:0),Math.max(ch,WP.t?WP.t.height:0,320));const g=WP.t.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,WP.t.width,WP.t.height);const O=(a,b,cc,d,e,f)=>g.setTransform(a*Q,b*Q,cc*Q,d*Q,e*Q,f*Q);
 const face=(tx,col,lf)=>{const im=IMG[tx],sw=im.width/per,full=(T.hi||1.3)*ZPX,src=Math.min(1,H/full);
  // 왼쪽면: (0,HH)->(HW,TH)  오른쪽면: (HW,TH)->(TW,HH)
  if(lf)O(HW/sw,HH/sw,0,1,m,HH+m);else O(HW/sw,-HH/sw,0,1,HW+m,TH+m);
  const sx=(lf?u:(per-1-v))*sw;g.drawImage(im,sx,0,sw,im.height*Math.max(src,.02),-.4,-.5,sw+.8,H+1);
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,lf?'rgba(20,20,60,0)':'rgba(20,14,50,.26)');gr.addColorStop(1,lf?'rgba(20,20,60,.22)':'rgba(16,10,44,.5)');g.fillStyle=gr;g.fillRect(-.4,-.5,sw+.8,H+1)};
 const wt=T.edge||(alt&&T.alt?T.alt:T.wall);
 if(fL)face(wt,0,true);if(fR)face(wt,0,false);
 // 윗면
 const[t,p4]=GT[T.top],K=p4/256;O(HW,HH,-HW,HH,HW+m,m);g.save();g.beginPath();g.rect(-.012,-.012,1.024,1.024);g.clip();g.translate(-(x%4),-(y%4));g.scale(K,K);g.fillStyle=pat(g,t);g.fillRect(0,0,5/K,5/K);g.restore();
 g.fillStyle='rgba(255,250,190,.10)';g.fillRect(0,0,1,1);
 if(fL){g.fillStyle='rgba(255,255,190,.28)';g.fillRect(0,.95,1,.05)}if(fR){g.fillStyle='rgba(255,255,190,.18)';g.fillRect(.95,0,.05,1)}
 g.setTransform(1,0,0,1,0,0);c=wpPut(WP.t,cw,ch);WC.set(k,c);return c}
const wDraw=(x,c,a,b,q)=>x.drawImage(c.c,c.x,c.y,c.w,c.h,a,b,c.w*q,c.h*q);
// 구역에 들어올 때 그 구역의 벽 그림을 모두 준비한다
function bakeWalls(M){for(let k=0;k<M.hg.length;k++)if(M.hg[k]>0)wallAt(M,k%M.w,k/M.w|0)}

// ===== 게임 본체 =====
let CV,X,VW=1400,VH=720,DT=0;
const G={mode:'boot',t:0,cam:{x:0,y:0,sh:0,z:1},ents:[],foes:[],party:[],lead:0,fx:[],pj:[],tele:[],pops:[],parts:[],rafts:[],F:{},scr:null,slow:0,stop:0,fade:0,run:null,inp:{x:0,y:0,atk:0},chain:null};
const S2=(x,y,z=0)=>[isoX(x,y)-G.cam.x+VW/2,isoY(x,y)-z*ZPX-G.cam.y+VH/2];
const L=()=>G.party[G.lead];
const cellK=(x,y)=>Math.floor(y)*MAP.w+Math.floor(x);
// 갈고리로만 닿는 곳(착지점에서 걸어서 갈 수 있는 범위). 그 안에서 다시 걸면 밖으로 나온다
const hkK=(x,y)=>Math.round(x*4)+','+Math.round(y*4);
function flood(x,y,max=9e9){const S=new Set(),q=[[Math.round(x*4),Math.round(y*4)]];while(q.length&&S.size<max){const[a,b]=q.pop(),k=a+','+b;if(S.has(k)||blk(a/4,b/4))continue;S.add(k);q.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}return S}
const hookIn=e=>e.inn||(e.inn=flood(e.x+.5+(e.lx||0),e.y+.5+(e.ly||1)));
function hookTo(e,u){const X=e.x+.5+(e.lx||0),Y=e.y+.5+(e.ly||1),I=hookIn(e);if(!I.has(hkK(u.x,u.y))){e.bk=[u.x,u.y];return[X,Y]}
 if(e.bk&&!blk(...e.bk)&&!I.has(hkK(...e.bk)))return e.bk;
 // 이어하기 등으로 들어온 자리를 모르면 고리에서 가장 가까운 바깥 땅
 const c=[];for(let a=-7;a<=7;a+=.5)for(let b=-7;b<=7;b+=.5){const x=e.x+.5+a,y=e.y+.5+b,d=Math.hypot(a,b);if(d<=7&&!blk(x,y)&&!blk(x+.4,y)&&!blk(x-.4,y)&&!blk(x,y+.4)&&!blk(x,y-.4)&&!I.has(hkK(x,y))&&!MAP.A.hid.has(Math.floor(y)*MAP.w+Math.floor(x)))c.push([d,x,y])}
 c.sort((a,b)=>a[0]-b[0]);for(const[,x,y]of c)if(flood(x,y,I.size+400).size>I.size)return[x,y];return c[0]?[c[0][1],c[0][2]]:[X,Y]}
function blk(x,y){const c=MAP.A.at(Math.floor(x),Math.floor(y));return c=='#'||(c=='w'||c=='x')&&!MAP.bridge[cellK(x,y)]&&!(G.rafts.length&&onRaft(x,y))||MAP.solid[cellK(x,y)]>0}
const blkF=(x,y)=>{const c=MAP.A.at(Math.floor(x),Math.floor(y));return c=='#'||MAP.solid[cellK(x,y)]>0};
const blkP=(x,y)=>MAP.A.at(Math.floor(x),Math.floor(y))=='#'&&true;
function mv(u,dx,dy,r=.27,B=blk){let hit=false;const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.2)||1;dx/=n;dy/=n;for(let i=0;i<n;i++){
 let x=u.x+dx,ok=!B(x+Math.sign(dx)*r,u.y-r*.8)&&!B(x+Math.sign(dx)*r,u.y+r*.8);if(ok)u.x=x;else if(dx){hit=true;if(!B(x+Math.sign(dx)*r,u.y)){ // 모서리 미끄러짐
   u.y+=(B(x+Math.sign(dx)*r,u.y-r*.8)?1:-1)*Math.min(.04,Math.abs(dx))}}
 let y=u.y+dy;ok=!B(u.x-r*.8,y+Math.sign(dy)*r)&&!B(u.x+r*.8,y+Math.sign(dy)*r);if(ok)u.y=y;else if(dy){hit=true;if(!B(u.x,y+Math.sign(dy)*r))u.x+=(B(u.x-r*.8,y+Math.sign(dy)*r)?1:-1)*Math.min(.04,Math.abs(dy))}}return hit}
// 화면 방향 → 맵 방향
function s2w(sx,sy){const x=(sx/HW+sy/HH)/2,y=(sy/HH-sx/HW)/2;return[x*HW,y*HW]}
function faceTo(u,wx,wy){const sx=(wx-wy)*HW,sy=(wx+wy)*HH;const l=Math.hypot(sx,sy);if(l<.01)return;u.dx=wx;u.dy=wy;const d=Math.hypot(wx,wy)||1;u.dx/=d;u.dy/=d;if(Math.abs(sx)>l*.08)u.flip=sx<0;u.back=sy<-l*.22}
// ----- 효과 -----
const FXD={slash:['fx1',0],hit:['fx1',1],boom:['fx1',2],ink:['fx1',3],quake:['fx2',0],heal:['fx2',1],spin:['fx2',2],pillar:['fx2',3],sl_v:['fx3',0],sl_i:['fx3',1],sl_f:['fx3',2],sl_g:['fx3',3],k_haram:['sk1',0,2,.8],k_danpung:['sk1',1,2,.8],k_mio:['sk2',0,2,.8],k_tongtong:['sk2',1,2,.8],k_baekseol:['sk3',0,2,.8],k_rua:['sk3',1,2,.8],k_geomun:['sk4',0,2,.8],k_sera:['sk4',1,2,.8]};
function fx(n,x,y,o={}){G.fx.push(Object.assign({n,x,y,z:0,t:0,d:.32,s:200,r:0},o))}
function pop(x,y,t,c='#fff',s=26,z=.9,f){if(f&&f.pp&&f.pp.k<.4&&G.pops.includes(f.pp)){const q=f.pp;q.n+=+t;q.t=''+q.n;q.k=Math.min(q.k,.12);q.s=Math.min(46,Math.max(q.s,s)+1.5);if(s>q.m){q.m=s;q.c=c}return}const o={x:x+rnd(-.15,.15),y:y+rnd(-.15,.15),z,t,c,s,k:0,n:+t,m:s};if(f)f.pp=o;G.pops.push(o);if(G.pops.length>50)G.pops.shift()}
function part(x,y,z,c,n=8,sp=2,sz=5,g=5,life=.6){for(let i=0;i<n;i++){const a=rnd(6.3),v=rnd(.3,1)*sp;G.parts.push({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(.8,2.6)*(g?1:.4),g,c:Array.isArray(c)?pick(c):c,s:sz*rnd(.6,1.3),t:0,d:life*rnd(.7,1.3)})}if(G.parts.length>260)G.parts.splice(0,G.parts.length-260)}
const shake=v=>SAVE.nsh?0:(G.cam.sh=Math.max(G.cam.sh,v>10?10+(v-10)*.35:v));
// ----- 능력치 -----
const gMul=g=>(1+(g.lv||0)*.1)*(1+(g.br||0)*.05);   // 강화·겹치기
function hstat(id){const h=HERO[id],s=SAVE.h[id]||{lv:1,st:0},g=1+(s.lv-1)*.085+(s.st||0)*.1;let o={hp:h.hp*g,atk:h.atk*g,def:h.def*(1+(s.lv-1)*.04),crit:.08,spd:1};for(const u of eqOf(id)){const it=ITEM[u.id],l=gMul(u);o.atk+=(it.atk||0)*l;o.hp+=(it.hp||0)*l;o.def+=(it.def||0)*l;o.crit+=it.crit||0;o.spd+=it.spd||0}const b=1+.02*((SAVE.base&&SAVE.base.train)||0);o.atk*=b;o.hp*=b;for(const k of['hp','atk','def'])o[k]=Math.round(o[k]);return o}
const cp=id=>{const s=hstat(id);return Math.round(s.atk*6+s.hp*.7+s.def*8+s.crit*400)};
function mkHero(id,x,y){const st=hstat(id);return{hero:id,H:HERO[id],W:WPN[HERO[id].wp],s:'h_'+id,x,y,z:0,vx:0,vy:0,dx:.7,dy:0,flip:false,back:false,st,hp:st.hp,mhp:st.hp,an:rnd(9),cb:0,cbT:0,atk:null,dash:0,dcd:0,inv:0,hurt:0,skcd:0,skT:0,kx:0,ky:0,dead:false,tr:[],shield:0}}
// ----- 피해 -----
function elem(a,b){return ADV[a]==b?1.3:ADV[b]==a?.77:1}
const ALLY=.5;   // 자동으로 싸우는 동료의 피해 비율
function hitFoe(f,by,m,o={}){if(f.dead||f.inv>0||f.gone)return;const a=by.st?by.st.atk:by.atk,cr=Math.random()<(by.st?by.st.crit:.05)+(o.cr||0);let d=a*m*(100/(100+(f.def||10)))*elem(by.H?by.H.el:'n',f.M.el||'n')*rnd(.93,1.07);if(cr)d*=1.6;if(by.hero&&by!==L()&&!o.ch)d*=ALLY;if(f.stun>0)d*=1.35;if(by===L()&&by.cnt>0&&!o.ch){d*=1.9;by.cnt=0;o=Object.assign({},o,{big:1,ail:(o.ail||9)+24});pop(f.x,f.y,'반격!','#7be8ff',32,1.9);sfx('chain')}if(f.arm>0){d*=.45;if(!(f.arS>G.t)){f.arS=G.t+.5;sfx('block');part(f.x,f.y,.7,['#cfe0ff','#8fa4e8'],5,2.4,6)}}if(f.sh>0){f.sh-=o.big?2:1;d*=.3;if(f.sh<=0){pop(f.x,f.y,'방패 깨짐','#9fd8ff',26,1.4);sfx('crit')}}if(G.bn&&by.hero&&by!==L())d*=G.bn.ally||1;if(by.hero)d*=buf('atk',1.25);d=Math.max(1,Math.round(d));f.hp-=d;f.flash=.12;f.aggro=true;
 pop(f.x,f.y,d,cr?'#ffd23c':o.big?'#ffb36a':'#ffffff',(cr?36:o.big?31:24)*(by===L()||o.ch?1:.68),f.M.boss?1.7:1.05,f);
 const h=f.M.boss?70:28,sx=rnd(-10,10);if(!(f.hx_>G.t)){f.hx_=G.t+(o.big?.05:.13);fx('hit',f.x,f.y,{z:h/ZPX,s:o.big||cr?190:125,d:.18,ox:sx,tint:by.H&&by.H.c})}if(o.big||cr)part(f.x,f.y,.4,['#fff2b0','#ffd34a'],5,2.6,5);
 sfx(cr?'crit':o.big?'heavy':'hit');
 const kb=(o.kb===undefined?1:o.kb)*(f.M.boss?0:f.M.heavy?.25:1)*(f.M.root?0:1);const kx=o.dx!==undefined?o.dx:f.x-by.x,ky=o.dy!==undefined?o.dy:f.y-by.y,l=Math.hypot(kx,ky)||1;f.kx+=kx/l*kb*4.6;f.ky+=ky/l*kb*4.6;
 if(by===L()){if(!(G.stL>G.t)){G.stop=o.big?.072:cr?.045:.024;G.stL=G.t+(o.big?.22:.12)}shake(o.big?7:2.5)}else if(o.big)shake(3)
 if(!f.M.boss&&!f.M.heavy&&!(f.atk&&f.atk.t>f.atk.a.w*(o.big?.75:.22))){f.hit=.18;if(f.atk&&!f.M.root){f.atk=null;killTele(f)}}
 if(f.stun<=0){f.ail=(f.ail||0)+(o.ail||(o.big?9:3));if(f.ail>=(f.M.boss?160:f.M.heavy?90:70)){f.ail=0;f.stun=f.M.boss?4:3;f.atk=null;f.pat=null;killTele(f);pop(f.x,f.y,'기절!','#7be8ff',34,1.6);sfx('chain');openChain(f,by.H?by.H.next:'stun')}}
 if(f.hp<=0)killFoe(f,by)}
function killTele(f){G.tele=G.tele.filter(t=>t.by!==f)}
function killFoe(f){if(f.dead)return;f.dead=true;if(f.e.elite=='burst')tele({sh:'circ',x:f.x,y:f.y,r:1.9,d:.9,dmg:f.at*1.2,by:null,boom:1});if(f.e.i!==undefined)G.run.kill[MAP.A.id+':'+f.e.i]=1;f.dt=0;killTele(f);sfx('die');part(f.x,f.y,.4,f.M.el=='d'?['#1a1430','#3fd8ff','#2a2050']:['#ffe0a0','#ff8a5a','#fff'],14,3,7);
 G.run.xp+=f.M.xp*(1+G.lv*.12);const g=Math.round(f.M.xp*rnd(1.2,2.2)*(1+G.lv*.1));drop(f.x,f.y,'gold',g);if(Math.random()<.13)drop(f.x,f.y,'heart',1);if(Math.random()<(f.M.boss?1:f.M.heavy?.1:.035))drop(f.x,f.y,'con',rCon());
 if(f.e.g){const a=G.foes.some(q=>!q.dead&&q.e.g==f.e.g);if(!a){setF('clr_'+f.e.g);if(f.M.boss||f.e.slow){G.slow=1}}}
 if(f.e.dieF)setF(f.e.dieF);if(f.M.boss){G.bxy=[f.x-.5,f.y-.5];G.slow=1.3;shake(22);G.fx.length=0;for(let i=0;i<6;i++)setTimeout(()=>MAP&&fx('boom',f.x+rnd(-1,1),f.y+rnd(-1,1),{s:260,z:.4}),i*110);if(G.boss===f)G.boss=null}}
function drop(x,y,k,n){const a=rnd(6.3);G.ents.push({k:'drop',d:k,n,x:x,y:y,vx:Math.cos(a)*2,vy:Math.sin(a)*2,z:.3,vz:3,t:0})}
// 완벽 회피: 맞기 직전에 구르면 시간이 느려지고 다음 공격이 세진다
function perfect(u){if(u.pfT>0)return;u.pfT=.9;u.cnt=2.6;u.skcd=Math.max(0,u.skcd-3);u.dcd=Math.min(u.dcd,.25);G.slow=Math.max(G.slow,.34);G.flash=.07;G.run.pf=(G.run.pf||0)+1;pop(u.x,u.y,'완벽 회피!','#7be8ff',36,1.5);sfx('perfect');for(let i=0;i<4;i++)G.fx.push({n:'ghost',u:u.fs||u.s,f:u.fr||0,fl:u.flip,x:u.x-u.ddx*i*.28,y:u.y-u.ddy*i*.28,t:-i*.03,d:.4});part(u.x,u.y,.4,['#7be8ff','#fff'],14,2.4,6,-1,.6);if(!SAVE.seen.pf){SAVE.seen.pf=1;save();toast('맞기 직전에 구르면 완벽 회피! 다음 공격이 두 배로 강해진다.')}}
function hurtHero(u,d,sx,sy){if(u.dash>0&&u===L()&&!u.dead&&!G.scr&&G.mode=='play'&&ROLL-u.dash<.22){perfect(u);return}if(u.dead||u.inv>0||u.dash>ROLL-.35||G.scr||G.mode!='play')return;if(u.shield>0){u.shield-=d;sfx('block');pop(u.x,u.y,'막음','#9fe8ff',22);u.inv=.3;return}
 if(u!==L())d*=.4;d*=buf('def',.7);d=Math.max(1,Math.round(d*(100/(100+u.st.def*1.6))*rnd(.93,1.07)));u.hp-=d;u.inv=u===L()?.7:.5;u.hurt=.22;u.atk=null;const l=Math.hypot(u.x-sx,u.y-sy)||1;u.kx=(u.x-sx)/l*4;u.ky=(u.y-sy)/l*4;pop(u.x,u.y,d,'#ff5a5a',28,1.1);sfx('hurt');if(u===L()){shake(9);G.red=.35}
 if(u.hp<=0){u.hp=0;u.dead=true;G.run.down=(G.run.down||0)+1;u.slp=null;letGo(u);dropBraz(u);part(u.x,u.y,.5,['#fff','#ffd34a'],16,3,6);if(u===L()){const i=G.party.findIndex(p=>!p.dead);if(i<0)fail();else{G.run.ldw=[G.run.ldw&&G.run.ldw[1]==u.hero?G.run.ldw[0]:u.hero,G.party[i].hero];G.lead=i;toast((n=>{const k=(n.charCodeAt(n.length-1)-0xac00)%28;return n+(k&&k!=8?'으로':'로')})(HERO[L().hero].n)+' 교대!');L().inv=1.5}}}}
// 화로를 든 채 쓰러지면 화로는 제자리로(잃어버리면 길이 막힌다)
function dropBraz(u){const c=u.carry;u.carry=null;if(c&&c.k=='objc'&&c.e&&c.e.pid&&c.e.gone){const e=c.e;e.gone=false;e.x=e.ox;e.y=e.oy;solidE(e,1);return}if(!c||c.k!='brazc')return;const e=c.e;e.gone=false;if(e.ox===undefined)return;let q=null,qd=2.6;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=Math.floor(u.x)+i,Y=Math.floor(u.y)+j,d=dist(X+.5,Y+.5,u.x,u.y);if(d<qd&&!blk(X+.5,Y+.5)&&!MAP.bridge[cellK(X+.5,Y+.5)]&&!MAP.A.hid.has(Y*MAP.w+X)&&los(u.x,u.y,X+.5,Y+.5)&&!G.party.some(p=>!p.dead&&Math.floor(p.x)==X&&Math.floor(p.y)==Y)){qd=d;q=[X,Y]}}e.x=q?q[0]:e.ox;e.y=q?q[1]:e.oy;MAP.solid[e.y*MAP.w+e.x]++;for(const p of G.party)if(p!==u&&Math.floor(p.x)==e.x&&Math.floor(p.y)==e.y){p.x=u.x;p.y=u.y}toast(q?'들고 있던 불씨가 바닥에 떨어졌다.':'들고 있던 불씨가 제자리로 돌아갔다.')}
function healAll(r){for(const u of G.party){if(u.dead)continue;const v=Math.round(u.mhp*r);u.hp=Math.min(u.mhp,u.hp+v);fx('heal',u.x,u.y,{s:170,d:.6,z:.3});pop(u.x,u.y,'+'+v,'#7dffa0',24)}sfx('heal')}
// ----- 연계 -----
function openChain(f,ail){if(!G.party.some(u=>!u.dead&&u!==L()))return;G.chain={f,ail,t:3.2,n:0,used:[]};G.slow=Math.max(G.slow,.25)}
// 닫힌 문이나 물 건너로는 순간이동하지 않는다
function wayTo(x0,y0,x1,y1){const n=Math.ceil(dist(x0,y0,x1,y1)*4)||1;for(let i=1;i<=n;i++)if(blk(lerp(x0,x1,i/n),lerp(y0,y1,i/n)))return false;return true}
function doChain(i){const c=G.chain,u=G.party[i];if(!c||!u||u.dead||c.used.includes(i)||u.H.ail!=c.ail&&c.strict)return false;c.used.push(i);c.n++;c.t=2.6;const f=c.f;sfx('chain');G.slow=.35;G.flash=.25;
 const a=rnd(6.3);u.x=f.x+Math.cos(a)*1.1;u.y=f.y+Math.sin(a)*1.1;if(!wayTo(L().x,L().y,u.x,u.y)){u.x=L().x;u.y=L().y}faceTo(u,f.x-u.x,f.y-u.y);u.pose=.55;u.pf=3;banner2(u.H.n+' 연계 '+c.n,u.H.c,u.hero);
 fx('pillar',f.x,f.y,{s:300,d:.55,z:0,by:1});fx('k_'+u.hero,f.x,f.y,{s:620,d:.6,z:.2,fx_:u.flip});u.sk={t:SKT[2],w:'c'};shake(16);for(const q of G.foes)if(!q.dead&&dist(q.x,q.y,f.x,f.y)<2.4)hitFoe(q,u,3.1+c.n*.7,{big:1,kb:.4,ail:.1,ch:1});
 c.ail=u.H.next;if(f.dead||c.used.length>=G.party.length-(c.used.includes(G.lead)?0:1))G.chain=null;return true}
// ----- 공격 -----
function near(u,rg,B){let b=null,bd=rg;for(const f of G.foes){if(f.dead||f.gone||f.e.passive)continue;const d=dist(u.x,u.y,f.x,f.y)-(f.r0||.35);if(d<bd){bd=d;b=f}}return b}
function los(x0,y0,x1,y1){const n=Math.ceil(dist(x0,y0,x1,y1)*3);for(let i=1;i<n;i++)if(MAP.A.at(Math.floor(lerp(x0,x1,i/n)),Math.floor(lerp(y0,y1,i/n)))=='#')return false;return true}
function startAtk(u){u.lastA=G.t;if(u.atk){if(u===L())u.nx=1;return}if(u.hurt>0||u.carry||u.dead)return;u.nx=0;const W=u.W;if(u.cbT<=0)u.cb=0;const s=W.st[u.cb%W.st.length];const t=near(u,W.ranged||3.2);if(t){faceTo(u,t.x-u.x,t.y-u.y)}u.atk={s,t:0,hit:false,tg:t,n:u.cb%W.st.length};u.cb++;u.cbT=.7+s.t[0]+s.t[1]+s.t[2];if(!W.ranged&&t){const d=dist(u.x,u.y,t.x,t.y);if(d>1.15&&d<3.2){u.lx=u.dx*(d-1)*7;u.ly=u.dy*(d-1)*7}}else if(s.lunge){u.lx=u.dx*5;u.ly=u.dy*5}}
function atkHit(u,s){const a=u.atk;if(s.pj){const n=s.n||1;for(let i=0;i<n;i++){const an=Math.atan2(u.dy,u.dx)+(i-(n-1)/2)*.24;shootH(u,s.pj,an,s.m,s.big,a.tg)}sfx(s.pj=='arrow'?'shoot':'magic');if(s.heal)healAll(s.heal);return}
 sfx('swing');const ang=Math.atan2(isoY(u.dx,u.dy),isoX(u.dx,u.dy));if(s.fx=='slash')fx(WSL[wpOf(u.hero)]||{katana:'sl_i',dagger:'sl_v'}[u.H.wp]||'slash',u.x+u.dx*.8,u.y+u.dy*.8,{z:.38,s:s.big?290:215,d:.2,r:ang,fy:s.fl?-1:1,tint:u.H.c,own:u});else if(s.fx=='quake'){fx('quake',u.x+u.dx*.8,u.y+u.dy*.8,{s:330,d:.4});shake(6);sfx('heavy')}else if(s.fx=='spin')fx('spin',u.x,u.y,{s:330,d:.3,z:.35});else fx('hit',u.x+u.dx,u.y+u.dy,{z:.4,s:150,d:.2});
 for(const f of G.foes){if(f.dead||f.gone||f.e.passive)continue;const d=dist(u.x,u.y,f.x,f.y)-(f.r0||.3);if(d>s.rg)continue;const l=dist(u.x,u.y,f.x,f.y)||1;if(!s.all&&d>.4&&((f.x-u.x)*u.dx+(f.y-u.y)*u.dy)/l<.25)continue;hitFoe(f,u,s.m,{big:s.big,kb:s.big?1.7:.55})}
 if(u===L())for(const e of G.ents)if(K[e.k]&&K[e.k].hit&&!e.gone&&dist(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2,u.x+u.dx*.6,u.y+u.dy*.6)<1.25)K[e.k].hit(e,u)}
function shootH(u,k,an,m,big,tg){G.pj.push({k,x:u.x+Math.cos(an)*.4,y:u.y+Math.sin(an)*.4,z:.42,vx:Math.cos(an),vy:Math.sin(an),sp:k=='arrow'?13:k=='ring'?9:8.5,t:0,d:k=='ring'?.95:k=='arrow'?.6:.85,m,by:u,big,tg:k=='arrow'?null:tg,hero:1,hs:new Set(),pierce:k=='ring'||k=='inkB',an})}
// 무기 스킬
// 스킬: 준비 → 도약 → 타격 → 마무리 4단계. SKT=각 단계가 시작되는 시각
const SKT=[0,.2,.44,.92],SKD=1.3;
function useSkill(u,rt){if(u.grab||u.dead||u.carry||G.scr||u.sk)return;if(u.dash>0||u.skcd>0){if(!rt&&u===L()&&u.skcd<.3)G.inp.buf={t:.4,f:()=>{useSkill(L(),1);return !!L().sk}};return}const h=u.H,w=h.wp;u.skcd=(w=='bell'?14:10)*(G.bn&&G.bn.cd||1);u.atk=null;u.lx=u.ly=0;const t=near(u,6.5);if(t)faceTo(u,t.x-u.x,t.y-u.y);
 u.sk={t:0,w};u.inv=Math.max(u.inv,1.15);if(u===L()){G.cut=.42;banner2(h.sk,h.c,u.hero)}sfx('leap');part(u.x,u.y,.1,[h.c,'#fff'],14,1.6,6,-1.5,.6);
 const tx=t?t.x:u.x+u.dx*2.6,ty=t?t.y:u.y+u.dy*2.6,F='k_'+u.hero;
 const aoe=(x,y,r,m,o)=>{for(const f of G.foes)if(!f.dead&&!f.gone&&!f.e.passive&&dist(x,y,f.x,f.y)<r+(f.r0||.3))hitFoe(f,u,m,Object.assign({big:1,ail:34},o))};
 const later=(d,fn)=>G.tasks.push({t:d,fn:()=>{if(!u.dead)fn()}});const H=SKT[2];
 if(w=='sword'){u.sk.jump=1.15;u.sk.go=t?Math.max(0,Math.min(3.2,dist(u.x,u.y,tx,ty)-1.1)):1.6;later(H+.05,()=>{sfx('sk_sword');const x=u.x+u.dx*1.3,y=u.y+u.dy*1.3;fx(F,x,y,{s:640,d:.6,z:.4,fx_:u.flip});fx('quake',x,y,{s:420,d:.45});aoe(x,y,2.6,3.9,{ail:52});shake(20);G.flash=.12;part(x,y,.3,['#fff2b0','#ffd34a','#ffffff'],26,5,8)});
  for(let i=1;i<=3;i++)later(H+.12+i*.07,()=>{const x=u.x+u.dx*(1.3+i*1.15),y=u.y+u.dy*(1.3+i*1.15);fx('slash',x,y,{s:330-i*30,d:.26,z:.35,r:Math.atan2(isoY(u.dx,u.dy),isoX(u.dx,u.dy))});aoe(x,y,1.2,.5,{big:0,ail:4})})}
 else if(w=='bow'){u.sk.jump=1;u.sk.go=-1.5;for(let i=0;i<14;i++)later(H+.1+i*.05,()=>{const a=rnd(6.3),r=rnd(1.9),x=tx+Math.cos(a)*r,y=ty+Math.sin(a)*r;G.fx.push({n:'arrowfall',x,y,t:0,d:.16});later(.15,()=>{fx('hit',x,y,{s:120,d:.2,z:.1});aoe(x,y,.95,.42,{ail:5,kb:.1,big:0})})});
  for(let i=0;i<2;i++)later(H+.3+i*.34,()=>{sfx('sk_fire');fx(F,tx,ty,{s:i?640:500,d:.6,z:0,fx_:i==1});aoe(tx,ty,2.4,i?2.2:1.2,{ail:i?26:10,kb:i?1:0});shake(i?16:8)})}
 else if(w=='staff'){u.sk.float=.55;later(H,()=>{sfx('sk_ink');fx(F,tx,ty,{s:660,d:1.25,z:0,lp:1})});for(let i=0;i<8;i++)later(H+.1+i*.13,()=>{for(const f of G.foes)if(!f.dead&&!f.M.boss&&!f.M.root&&dist(tx,ty,f.x,f.y)<3.4){f.kx+=(tx-f.x)*2.6;f.ky+=(ty-f.y)*2.6}part(tx+rnd(-1.4,1.4),ty+rnd(-1.4,1.4),.1,['#4fd8ff','#0f1b3a','#fff'],4,1,7,-2.4,.6);aoe(tx,ty,2.5,.55,{ail:7,kb:0,big:0})});later(H+1.2,()=>{fx('ink',tx,ty,{s:460,d:.45});aoe(tx,ty,2.7,1.7,{ail:18});shake(16);sfx('boom')})}
 else if(w=='shield'){u.sk.jump=1.7;u.sk.go=t?Math.max(0,Math.min(2.6,dist(u.x,u.y,tx,ty)-.8)):0;later(H+.05,()=>{sfx('boom');fx(F,u.x,u.y,{s:720,d:.75});fx('quake',u.x,u.y,{s:560,d:.55});aoe(u.x,u.y,3.1,3,{ail:62});shake(26);G.flash=.1;part(u.x,u.y,.1,['#ff8a5a','#b8a890','#8a7a6a'],30,4.6,11);for(const p of G.party)p.shield=u.mhp*.14})}
 else if(w=='katana'){later(H-.02,()=>{const x0=u.x,y0=u.y;for(let i=0;i<16;i++){const nx=u.x+u.dx*.35,ny=u.y+u.dy*.35;if(blk(nx,ny))break;G.fx.push({n:'ghost',u:'m_'+u.hero,f:14,fl:u.flip,x:u.x,y:u.y,t:-i*.012,d:.4});u.x=nx;u.y=ny}const x1=u.x,y1=u.y,mx=(x0+x1)/2,my=(y0+y1)/2;sfx('swing');for(let i=0;i<6;i++){const q=i/5;later(.36+i*.035,()=>{const x=lerp(x0,x1,q),y=lerp(y0,y1,q);fx('hit',x,y,{s:200,d:.22,z:.4});part(x,y,.4,['#bfeaff','#fff','#7ac8ff'],7,2.6,7)})}later(.36,()=>{sfx('sk_ice');fx(F,mx,my,{s:760,d:.6,z:.35,fx_:u.flip});G.flash=.16;shake(16);const n=8,hs=new Set();for(let i=0;i<=n;i++)for(const f of G.foes)if(!hs.has(f)&&!f.dead&&!f.gone&&!f.e.passive&&dist(f.x,f.y,lerp(x0,x1,i/n),lerp(y0,y1,i/n))<1.5+(f.r0||.2)){hs.add(f);hitFoe(f,u,5,{big:1,ail:52,kb:.6})}})})}
 else if(w=='ring'){u.sk.float=.3;later(H-.1,()=>{sfx('sk_fire');fx(F,u.x,u.y,{s:640,d:1.1,z:0,lp:1,own:u})});for(let i=0;i<9;i++)later(H+i*.11,()=>{aoe(u.x,u.y,2.7,i==8?1.8:.58,{ail:i==8?16:6,kb:i==8?1.6:.1,big:i==8});part(u.x+rnd(-1.6,1.6),u.y+rnd(-1.6,1.6),.2,['#ffb04a','#ff6a2a','#ffe27a'],4,1.4,8,-2.6,.6);if(i%3==0)sfx('swing')})}
 else if(w=='dagger'){later(H-.08,()=>{u.sk.hide=1;for(let i=0;i<8;i++)part(u.x,u.y,.4,['#2a1840','#8a5aff'],3,2,9,0,.4)});for(let i=0;i<7;i++)later(H+i*.075,()=>{const z=t&&!t.dead?t:{x:tx,y:ty},a=i*2.4;G.fx.push({n:'ghost',u:'m_'+u.hero,f:13+i%2,fl:Math.cos(a)>0,x:z.x+Math.cos(a)*.9,y:z.y+Math.sin(a)*.9,t:0,d:.2,z:.2});fx('sl_v',z.x,z.y,{s:260,d:.18,z:.4,r:a});aoe(z.x,z.y,1.5,.55,{ail:6,kb:0,big:0});sfx('swing')});later(H+.54,()=>{const z=t&&!t.dead?t:{x:tx,y:ty};let x=z.x-u.dx*1.1,y=z.y-u.dy*1.1;if(wayTo(u.x,u.y,x,y)){u.x=x;u.y=y}u.sk&&(u.sk.hide=0);sfx('sk_shadow');fx(F,z.x,z.y,{s:620,d:.55,z:.4});aoe(z.x,z.y,2.1,2.5,{ail:26});shake(16);G.flash=.08})}
 else{u.sk.float=.5;later(H,()=>{sfx('sk_bell');fx(F,u.x,u.y,{s:700,d:1,z:0});healAll(.3);aoe(u.x,u.y,3.4,1.9,{ail:34,kb:1.6});shake(9)});later(H+.35,()=>{for(const p of G.party)if(!p.dead)part(p.x,p.y,.2,['#9fffcf','#ffe9a0','#fff'],10,.8,7,-2,.9)})}}
// ----- 입력 동작 -----
const ROLL=.46;
function tryDash(rt){const u=L();if(!u||u.dead||G.scr||u.hk)return;if(u.dcd>0||u.sk||u.dash>0){if(!rt)G.inp.buf={t:.26,f:()=>{tryDash(1);return L().dash>0}};return}if(u.carry)return;if(u.grab){if(u.grab.e.mvT>0)return;letGo(u)}let[wx,wy]=[u.dx,u.dy];if(Math.hypot(G.inp.x,G.inp.y)>.2){[wx,wy]=s2w(G.inp.x,G.inp.y)}const l=Math.hypot(wx,wy)||1;wx/=l;wy/=l;faceTo(u,wx,wy);u.dash=ROLL;u.ddx=wx;u.ddy=wy;u.dcd=.66;u.atk=null;u.lx=u.ly=0;sfx('roll');part(u.x,u.y,.05,['#e8dcc0','#cbb894'],7,1.3,8,0,.45)}
function pressAct(){const u=L();if(!u||u.dead||G.scr)return;if(u.grab){if(!(u.grab.e.mvT>0))letGo(u);return}if(u.carry){if(G.near&&G.near.want!==undefined)deliver(G.near,u);else throwIt(u);return}if((u.dash>0||u.sk||u.hurt>0)&&!G.near)G.inp.buf={t:.3,f:()=>{const q=L();if(q.dash>0||q.sk||q.hurt>0||q.atk)return false;startAtk(q);return true}};const e=G.near;if(e){K[e.k].act(e,u);return}G.inp.atk=1;startAtk(u)}
// 폭탄은 보고 있는 쪽의 부서지는 돌을 넘어가지 않고 그 앞에 떨어진다
function crackAim(u,d){let b=null,bs=9;for(const e of G.ents){if(e.k!='crack'||e.gone)continue;const x=e.x+(e.fw||1)/2,y=e.y+(e.fh||1)/2,q=dist(u.x,u.y,x,y);if(q>d+1)continue;const c=((x-u.x)*u.dx+(y-u.y)*u.dy)/(q||1);if(c<(q<1.6?.35:.8)||!los(u.x,u.y,x,y))continue;const s=q+(1-c)*2;if(s<bs){bs=s;b=[x,y]}}return b}
function throwIt(u){const c=u.carry;u.carry=null;const d=c.k=='brazc'?1:3.1;let tx=u.x,ty=u.y;const cr=c.k=='bombc'&&crackAim(u,d);if(cr){const q=dist(u.x,u.y,cr[0],cr[1])||1,g=Math.max(0,q-.8)/q;tx=lerp(u.x,cr[0],g);ty=lerp(u.y,cr[1],g)}else for(let i=1;i<=12;i++){const x=u.x+u.dx*d*i/12,y=u.y+u.dy*d*i/12;if(blkP(x,y)||(c.k=='brazc'||c.k=='objc')&&blk(x,y))break;tx=x;ty=y}
 if(c.k=='brazc'){let best=null,bd=9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const X=Math.floor(u.x)+i,Y=Math.floor(u.y)+j;if(blk(X+.5,Y+.5)||MAP.A.hid.has(Y*MAP.w+X))continue;const q=dist(X+.5,Y+.5,u.x+u.dx,u.y+u.dy);if(q<bd){bd=q;best=[X,Y]}}if(!best){u.carry=c;toast('여기엔 놓을 수 없다');return}const e=c.e;e.gone=false;[e.x,e.y]=best;MAP.solid[e.y*MAP.w+e.x]++;for(const p of G.party)if(Math.floor(p.x)==e.x&&Math.floor(p.y)==e.y){p.x=u.x;p.y=u.y}sfx('push');return}
 sfx('throw');u.pose=.2;u.pf=5;G.ents.push({k:'fly',c,x0:u.x,y0:u.y,x:u.x,y:u.y,tx,ty,t:0,d:cr?.24+.045*dist(u.x,u.y,tx,ty):.38})}
function explode(x,y,by){sfx('boom');shake(15);fx('boom',x,y,{s:330,d:.5,z:.3});fx('quake',x,y,{s:320,d:.4});part(x,y,.3,['#ff9a3a','#ffd34a','#6a5a5a'],18,4,8);for(const f of G.foes)if(!f.dead&&!f.gone&&dist(x,y,f.x,f.y)<1.9)hitFoe(f,by||L(),2.6,{big:1,ail:40,dx:f.x-x,dy:f.y-y});for(const e of G.ents)if(!e.gone&&K[e.k]&&K[e.k].bomb&&dist(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2,x,y)<1.75)K[e.k].bomb(e)}
// ----- 깃발(조건) -----
function setF(k,v=1){if(G.F[k]===v)return;G.F[k]=v;G.fd=1}
const hasF=s=>!s||s.split('&').every(k=>k[0]=='!'?!getF(k.slice(1)):getF(k));
const getF=k=>k.startsWith('$')?SAVE.f[k.slice(1)]:k.startsWith('tool_')?SAVE.tools[k.slice(5)]:G.F[k];
// ----- 맵 오브젝트 -----
const SOL={tree:1,pine:1,bigtree:[2,2],boulder:1,stump:1,mush:1,log:[1,2],crate:1,barrel:1,crates:[2,1],sign:1,lamp:1,mailbox:1,camp:1,tent:[2,2],mhouse:[3,2],well:[2,2],cart:[2,1],pillar:1,arch:0,owl:1,rubble:1,altar:1,braz:1,brazO:1,brazB:1,counter:[3,1],shelf:[2,1],desk:[2,1],chair:1,sackL:1,parcels:1,clock:1,plant:1,mapboard:[2,1],sorter:[2,1],books:[2,1],deadtree:1,rootarch:0,bush:1,berry:1,palm:1,cactus:1,saguaro:1,orock:1,bones:[2,1],pots:1,stent:[2,2],obelisk:1,catstatue:1,hourglass:1,spillar:1,reeds:0,sled:[2,1],mudhouse:[3,2],mirror:1,cave:1,spring:0,inkp:0,inkc:1,dummyw:1,stageb:[2,2],throne:[2,2],cagew:1,laundry:[2,1],bigpot:1,totem:1,tablet:1,xtal:1,parcel1:1,potc:1,cmush:0,thorn:1,fern:0,leafy:0};
Object.assign(SOL,{snpine:1,snbare:1,snrock:1,snbush:1,cabin:[3,2],igloo:[2,2],snowman:1,snmail:1,sncamp:1,letters:[2,1],dsled:[2,1],snlamp:1,icewall:1,icicle:1,snfence:1,snowl:1,bookshelf:[2,1],cabinet:[2,1],bookpile:1,floatbook:1,bellB:1,bellC:1,brokenclock:1,notedesk:[2,1],bed:[2,1],noteboard:[2,1],reception:[3,1],sealstone:1,inkpool:0,inkthorn:1,blueflame:1,ladder:1});
const uid=e=>MAP.A.id+':'+e.i;
const K={
 en:{},
 npc:{solid:1,act(e,u){const f=e.talk;faceTo(u,e.x+.5-u.x,e.y+.5-u.y);e.flip=u.x-u.y<e.x-e.y;if(typeof f=='function')runScr(f(e));else if(f)runScr(talkL(e,f))},lab:'대화'},
 sign:{act(e){runScr(function*(){yield say(null,(typeof e.txt=='function'?e.txt():e.txt)||'…')}())},lab:'읽기'},
 ship:{solid:1,act(e){if(!hasF(e.f)){toast('아직 탈 수 없다.');return}askEnd('ship')},lab:'타기'},
 chest:{solid:1,act(e,u){if(e.open||!hasF(e.need))return;openChest(e,u)},lab:'열기'},
 lever:{solid:1,act(e){pull(e)},hit(e){if(!e.cd&&!e.tg)pull(e)},lab:'당기기'},
 plate:{flat:1}, block:{solid:1,act(e,u){grab(e,u)},lab:'잡기'}, gate:{solid:1}, door:{solid:1,act(e){if(e.open)return;if(e.key){if((G.run.keys[e.key]||0)>0){G.run.keys[e.key]--;e.open=1;G.run.st[uid(e)]=1;solidE(e,-1);sfx('open');toast('열쇠로 문을 열었다!');hud()}else{sfx('block');toast('잠겨 있다. 열쇠가 필요하다.')}}else if(!hasF(e.f))toast(e.msg||'굳게 닫혀 있다.')},lab:'열기'},
 braz:{solid:1,act(e,u){if(e.lit&&!e.fix){if(e.ox===undefined){e.ox=e.x;e.oy=e.y}u.carry={k:'brazc',e,fire:1};e.gone=true;solidE(e,-1);sfx('pickup')}else if(!e.lit)toast('불씨를 가져오면 붙일 수 있겠다.')},lab:'들기'},
 bombplant:{solid:1,act(e,u){if(e.cd>0)return;e.cd=1.2;u.carry={k:'bombc',t:e.fuse||4.2};sfx('pickup')},lab:'따기'},
 pot:{solid:1,act(e,u){if(e.pid){u.carry={k:'objc',n:e.n||'parcels',e};e.gone=true;solidE(e,-1);sfx('pickup');if(e.clue)runScr(function*(){yield say(null,e.clue)}());return}u.carry={k:'objc',n:e.n||'parcels',e};e.gone=true;solidE(e,-1);G.run.st[uid(e)]=1;sfx('pickup')},hit(e){if(!e.pid)breakPot(e)},bomb(e){if(!e.pid)breakPot(e)},lab:'들기'},
 crack:{solid:1,bomb(e){e.gone=true;solidE(e,-1);G.run.st[uid(e)]=1;if(e.set)setF(e.set);part(e.x+.5,e.y+.5,.4,['#a89a8a','#7a6a60','#ffca6a'],22,4,10);sfx('heavy')},hit(e){if(!e.h||G.t-e.h>3){e.h=G.t;toast('금이 간 바위다. 폭탄이라면 부술 수 있을 것 같다.');sfx('block')}}},
 thorn:{solid:1,burn(e){if(e.gone||e.bt)return;e.bt=.01;sfx('fire')},hit(e){if(!e.h||G.t-e.h>3){e.h=G.t;toast('칼이 안 든다. 불에는 약해 보인다.')}}},
 altar:{solid:1,act(e){healAll(1);for(const u of G.party)if(u.dead){u.dead=false;u.hp=u.mhp;u.x=L().x;u.y=L().y}G.run.cp={a:MAP.A.id,x:L().x,y:L().y};toast('모두 회복했다! 쓰러지면 여기서 다시 시작한다.');snapMid(1);sfx('star')},lab:'기도'},
 star:{},stamp:{},key:{},item:{},warp:{flat:1},
 hook:{solid:1,act(e,u){if(!SAVE.tools.hook){toast('갈고리를 걸 수 있을 것 같은 고리다. 지금은 방법이 없다.');return}const[x,y]=hookTo(e,u);u.hk={x0:u.x,y0:u.y,x,y,t:0};u.inv=1;sfx('hook')},rg:7,lab:'갈고리',lb:(e,u)=>hookIn(e).has(hkK(u.x,u.y))?'나가기':'갈고리'},
 mirror:{solid:1,act(e){e.rot=((e.rot||0)+1)%4;sfx('push');G.fd=1},lab:'돌리기'},
 icew:{solid:1,burn(e){if(e.gone||e.bt)return;e.bt=.01;sfx('ice')},hit(e){if(!e.h||G.t-e.h>3){e.h=G.t;toast('두꺼운 얼음벽이다. 불이라면 녹일 수 있을 것 같다.');sfx('block')}}},
 hfire:{}, memo:{}, tbr:{flat:1},
 bell:{solid:1,act(e){if(e.cd>0)return;e.cd=.8;const v=G.F.then?0:1;setF('then',v);sfx('bell');G.flash=.18;shake(6);fx('pillar',e.x+.5,e.y+.5,{s:260,d:.7});toast(v?'종소리에 서고가 옛 모습으로 돌아갔다.':'종소리가 멎고 지금으로 돌아왔다.')},lab:'치기'},
 sun:{solid:1},sunT:{solid:1},
 worm:{},kitty:{},raft:{},song:{},npad:{},mir:{},guard:{},ramp:{},press:{},hand:{},spad:{},drop:{},fly:{},prop:{},fxl:{}};
function solidE(e,v){const fw=e.fw||1,fh=e.fh||1;for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const x=Math.floor(e.x)+i,y=Math.floor(e.y)+j;if(x>=0&&y>=0&&x<MAP.w&&y<MAP.h)MAP.solid[y*MAP.w+x]+=v}}
function pull(e){if(e.once&&e.on)return;if(e.f&&!hasF(e.f)){e.cd=.6;sfx('block');toast(e.msg||'꿈쩍도 하지 않는다. 가까운 발판에 돌을 올려야 움직일 것 같다.');return}if(e.rst){e.cd=.8;e.on=1;setTimeout(()=>e.on=0,500);sfx('bell');for(const q of G.ents)if(q.k=='block'&&!q.mvT&&(q.x!=q.ox||q.y!=q.oy)&&!(Math.floor(L().x)==q.ox&&Math.floor(L().y)==q.oy)){for(const p of G.party)if(p!==L()&&Math.floor(p.x)==q.ox&&Math.floor(p.y)==q.oy){p.x=L().x;p.y=L().y;p.tr=[]}fx('hit',q.x+.5,q.y+.5,{s:150,d:.25});solidE(q,-1);q.slide=null;q.x=q.ox;q.y=q.oy;solidE(q,1);fx('hit',q.x+.5,q.y+.5,{s:150,d:.25})}G.fd=1;toast('돌이 모두 처음 자리로 돌아왔다.');return}e.on=e.on?0:1;e.cd=.4;sfx('plate');if(e.set)setF(e.set,e.on?1:0);if(e.run)runScr(e.run(e));if(e.seq){const q=G.F['q_'+e.seq.id]||[];q.push(e.v);G.F['q_'+e.seq.id]=q;const want=e.seq.o;if(q.join()==want.slice(0,q.length).join()){if(q.length==want.length){setF(e.seq.id);toast('철컥! 순서가 맞았다.');sfx('star')}}else{toast('끼익… 순서가 틀린 것 같다.');sfx('fail');for(const z of G.ents)if(z.seq&&z.seq.id==e.seq.id)z.on=0;G.F['q_'+e.seq.id]=[]}}}
function breakPot(e){if(e.gone)return;e.gone=true;solidE(e,-1);G.run.st[uid(e)]=1;part(e.x+.5,e.y+.5,.3,['#c89a5a','#8a5a2a','#fff2d0'],12,2.8,7);sfx('hit');if(Math.random()<.6)drop(e.x+.5,e.y+.5,'gold',ri(4,12));if(Math.random()<.2)drop(e.x+.5,e.y+.5,'heart',1);if(Math.random()<.06)drop(e.x+.5,e.y+.5,'con',rCon());if(e.set)setF(e.set)}
const chestKey=e=>G.stage.id+'/'+uid(e);
function openChest(e,u){e.open=1;e.ot=0;G.run.st[uid(e)]=1;sfx('chest');fx('pillar',e.x+.5,e.y+.5,{s:e.big?300:210,d:.8});const id=chestKey(e),first=!SAVE.ch[id];const lo=e.loot||{gold:60};SAVE.ch[id]=1;const msg=[];
 const gg=lo.gold?(first?lo.gold:Math.max(20,Math.round(lo.gold*.1))):0;if(gg){SAVE.gold+=gg;msg.push(['i_gold','골드 '+gg])}if(lo.gem&&first){SAVE.gem+=lo.gem;msg.push(['i_gem','보석 '+lo.gem])}if(lo.item&&first){addGear(lo.item).nw=1;msg.push([ITEM[lo.item].i,ITEM[lo.item].n])}if(lo.key){G.run.keys[lo.key]=(G.run.keys[lo.key]||0)+1;msg.push(['i_key',lo.kn||'낡은 열쇠'])}if(lo.tool&&!SAVE.tools[lo.tool]){SAVE.tools[lo.tool]=1;msg.push([lo.ti||'t_bomb',lo.tn])}if(first&&!lo.key&&!lo.tool&&Math.random()<.6)msg.push(addCon(lucky()));if(!first&&!lo.key&&!lo.gold){SAVE.gold+=30;msg.push(['i_gold','골드 30'])}
 save();u.pose=1;u.pf=3;got(msg);if(e.set)setF(e.set);if(lo.run)runScr(lo.run());hud()}
// ----- 불 번짐 -----
function fireAt(x,y,r=1.25){for(const e of G.ents){if(e.gone)continue;if(e.k=='braz'&&!e.lit&&dist(e.x+.5,e.y+.5,x,y)<r+.5)light(e);if((e.k=='thorn'||e.k=='icew')&&dist(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2,x,y)<r+(e.k=='icew'?.55:.2))K[e.k].burn(e)}}
function light(e){e.lit=1;e.lt=e.time||0;sfx('fire');fx('hit',e.x+.5,e.y+.5,{z:.7,s:170,d:.3});const g=e.set;if(g){const a=G.ents.filter(q=>q.k=='braz'&&q.set==g);if(a.every(q=>q.lit)){setF(g);for(const q of a)q.lt=0;sfx('star')}}}

// ----- 햇빛 거울 퍼즐: 광원 → 거울 반사 → 수정 -----
function beams(){const B=[];if(!MAP)return B;const T=G.ents.filter(e=>e.k=='sunT'&&!e.gone);for(const t of T)t.lit=t.set&&getF(t.set)?1:0;for(const s of G.ents){if(s.k!='sun'||!hasF(s.f))continue;let x=s.x,y=s.y,[dx,dy]=s.dir;const pts=[[x+.5,y+.5]];for(let n=0;n<90;n++){x+=dx;y+=dy;if(MAP.A.at(x,y)=='#'){pts.push([x+.5-dx*.5,y+.5-dy*.5]);break}const e=G.ents.find(e=>!e.gone&&e.x==x&&e.y==y&&(e.k=='mirror'||e.k=='sunT'||e.k=='block'||e.k=='gate'&&!e.open||e.k=='crack'));if(!e)continue;pts.push([x+.5,y+.5]);if(e.k=='mirror'){[dx,dy]=(e.rot||0)%2?[-dy,-dx]:[dy,dx]}else{if(e.k=='sunT')e.lit=1;break}}B.push(pts)}for(const t of T)if(t.lit&&t.set&&!getF(t.set)){setF(t.set);sfx('star');fx('pillar',t.x+.5,t.y+.5,{s:260,d:.7})}return B}

// ----- 배달 퍼즐: 주소가 지워진 짐을 주인에게 -----
function deliver(e,u){const c=u.carry,p=c.e;u.carry=null;if(p.pid==e.want){setF('dv_'+p.pid);sfx('star');fx('pillar',e.x+.5,e.y+.5,{s:240,d:.7});const w=e;runScr(function*(){if(typeof w.ok=='function')yield*w.ok();else yield say(w,w.ok||'고맙습니다!');w.want=undefined}())}else{p.gone=false;p.x=p.ox;p.y=p.oy;solidE(p,1);sfx('fail');runScr(function*(){yield say(e,e.no||'제 것이 아닌데요.');yield doit(()=>toast('짐이 원래 자리로 돌아갔다. 단서를 다시 읽어 보자.'))}())}}
// ----- 보스 갑옷 -----
function breakArm(f,t=9){if(!(f.arm>0))return;f.arm=0;f.armT=t;f.stun=Math.max(f.stun,2.4);f.atk=null;f.pat=null;killTele(f);pop(f.x,f.y,'갑옷이 벗겨졌다!','#ffe27a',38,2.1);sfx('crit');sfx('boom');shake(20);G.flash=.15;G.slow=.4;part(f.x,f.y,.8,['#cfe0ff','#8fa4e8','#fff'],34,5,10)}
// ----- 기억 조각 -----
const MEMO={};
function getMemo(id){SAVE.mm=SAVE.mm||{};if(SAVE.mm[id])return;SAVE.mm[id]=1;SAVE.gem+=40;save();sfx('memo');got([['i_memo','기억 조각 “'+MEMO[id].n+'”']])}

// ===== 진행 =====
// 파라오가 해를 놓아준 뒤에는 사막 마을에도 밤이 온다(지난 여정은 삼 년 전이라 그대로 낮)
const w2d=()=>!!SAVE.f.w2||!!SAVE.cl['2-3'],w2n=()=>!G.hard&&w2d()&&!!G.stage&&!!SAVE.cl[G.stage.id];
G.tasks=[];
function enterArea(id,x,y,quiet){const st=G.stage,A=st.areas[id];if(!A){console.error('구역 없음',id);return}
 veil(A,x,y,G.run.st['sec:'+id]);A.th0=A.th0||A.theme;A.theme=A.nt&&w2n()?A.nt:A.th0;WC.clear();atReset();if(MAP)for(const c of MAP.chunks.values())CPOOL.push(c);const M=buildMap(A);M.free=CPOOL;bakeWalls(M);M.bridge={};G.ents=[];G.foes=[];G.pj=[];G.tele=[];G.fx=[];G.parts=[];G.pops=[];G.chain=null;G.near=null;G.rafts=[];G.safe=[x,y];G.zones=A.zones.map((z,i)=>Object.assign({i},z));G.dead0=0;
 const run=G.run;run.area=id;
 
 A.ents.forEach((d,i)=>{const e=Object.assign({},d,{i});if(e.k=='en'){if(run.kill[id+':'+i])return;if(!hasF(e.f)&&!e.wait)return;mkFoe(e);return}
  let k=e.k;if(!K[k]){e.n=k;e.k='prop';k='prop'}
  if(e.n&&e.k=='prop'&&e.solid===undefined){const s=SOL[e.n];e.solid=!!s;if(Array.isArray(s)){e.fw=e.flip?s[1]:s[0];e.fh=e.flip?s[0]:s[1]}}else if(e.solid===undefined)e.solid=!!K[k].solid;
  if(k=='chest'&&run.st[uid(e)]){e.open=1;e.ot=9}if((k=='pot'||k=='crack'||k=='thorn')&&run.st[uid(e)]){e.gone=true}
  if((k=='star')&&(SAVE.st[G.stage.id]&&SAVE.st[G.stage.id].s||{})[uid(e)])e.ghost=1;if((k=='stamp'||k=='key'||k=='item')&&(run.st[uid(e)]||k=='stamp'&&SAVE.pc[G.stage.id+'/'+uid(e)]))e.gone=true;
  if(k=='block'){e.ox=e.x;e.oy=e.y}if(k=='pot'&&e.pid){e.ox=e.x;e.oy=e.y;if(getF('dv_'+e.pid))e.gone=true}if(e.want!==undefined&&getF('dv_'+e.want))e.want=undefined;if(k=='memo'&&SAVE.mm&&SAVE.mm[e.id])e.gone=true;if(k=='icew'&&run.st[uid(e)])e.gone=true;if(k=='tbr'){e.fw=e.fw||1;e.fh=e.fh||1;if(e.cyc){e.ct=e.cyc[2]||0;e.on1=e.ct%e.cyc[0]<e.cyc[1];tbrSet(M,e,e.on1)}else tbrSet(M,e,hasF(e.f))}if(k=='raft'){e.px=e.x;e.py=e.y;e.w=e.w||3;e.h=e.h||3;G.rafts.push(e)}if(k=='door'&&run.st[uid(e)])e.open=1;if(k=='gate'||k=='door'){e.fw=e.fw||1;if(k=='gate')e.open=hasF(e.f)?1:0}
  if(k=='lever'&&e.set&&getF(e.set))e.on=1;if(k=='braz'&&e.set&&getF(e.set))e.lit=1;
  if(e.k=='bridge'||e.br){for(let a=0;a<(e.fw||1);a++)for(let b=0;b<(e.fh||1);b++)M.bridge[(e.y+b)*M.w+e.x+a]=1}
  if((e.k=='npc'||e.k=='prop')&&e.f&&!hasF(e.f)){e.hide=1}
  G.ents.push(e);if(e.solid&&!e.gone&&!e.open&&!e.hide)solidE(e,1);if(A.sec&&A.sec.has(Math.floor(e.y)*M.w+Math.floor(e.x))){e.sec=1;e.hide=1}});if(A.sec)for(const f of G.foes)if(A.sec.has(Math.floor(f.y)*M.w+Math.floor(f.x))){f.sec=1;f.gone=true}
 const p0=[[0,0],[-1.25,.5],[.5,1.25],[-.6,-1.3]];G.party.forEach((u,i)=>{const o=p0[(i-G.lead+4)%4];u.x=x+(i==G.lead?0:o[0]*.7);u.y=y+(i==G.lead?0:o[1]*.7);if(blk(u.x,u.y)){u.x=x+(i==G.lead?0:rnd(-.4,.4));u.y=y+(i==G.lead?0:rnd(-.4,.4));if(blk(u.x,u.y)){u.x=x;u.y=y}}u.grab=null;u.cT=null;u.vx=u.vy=0;u.tr=[];u.atk=null;u.carry=null;u.hk=null;u.kx=u.ky=0;u.lx=u.ly=0});
 G.seen=run.seen[id]=run.seen[id]||new Uint8Array(M.w*M.h);G.boss=null;
 if(!G.scr){G.cam.tg=null;G.cam.hold=0}G.cam.x=isoX(x,y);G.cam.y=isoY(x,y)-40;G.fade=1;if(!quiet&&A.name)areaName(A.name);music(A.nm&&w2n()?A.nm:A.music);G.fd=1;G.pcx=undefined;warmArea(M,A);preChunk(M,VW/2-G.cam.x,VH/2-G.cam.y,1);bakeAll(M,G.manual?0:450);miniB();
 const oi=A.onIn;if(oi&&!run.st['in:'+id]){run.st['in:'+id]=1;runScr(oi())}hud()}
const DIFF={atk:2.3,boss:1.75,hp:1.95,bhp:1.2};   // 난이도 조절: 적 공격, 보스 공격, 적 체력, 보스 체력
function mkFoe(e){const M=MON[e.t],lv=G.lv+(e.lv||0),g=1+(lv-1)*.16,hd=G.hard?1.9:1;const EL_=e.elite;const f={e,M,s:M.s,x:e.x+.5,y:e.y+.5,hx:e.x+.5,hy:e.y+.5,st:'idle',hp:M.hp*g*hd*(e.hp||1)*(M.boss?DIFF.bhp:DIFF.hp),atk:0,at:M.atk*(M.boss?DIFF.boss:DIFF.atk)*(1+(lv-1)*.15)*(G.hard?1.4:1),def:10+lv*1.6,cd:rnd(.15,.7),an:rnd(9),kx:0,ky:0,flash:0,stun:0,inv:0,flip:rnd()<.5,r0:M.r0||0,wt:rnd(2),dx:1,dy:0};if(EL_){f.hp*=2.3;f.at*=1.2;if(EL_=='shield')f.sh=8}if(e.arm)f.arm=1;if(G.bn&&G.bn.foe)f.hp*=G.bn.foe;f.mhp=f.hp;f.gone=!!e.wait&&!hasF(e.wait);if(f.gone&&M.boss&&!e.lateB){f.gone=false;f.hold=1;e.passive=1;f.flip=true}if(e.passive)f.inv=1e9;G.foes.push(f);if(M.boss&&!f.gone&&!e.passive)G.boss=f;return f}
function spawn(t,x,y,o={}){const f=mkFoe(Object.assign({k:'en',t,x:x-.5,y:y-.5,i:-1},o));f.aggro=true;fx('ink',x,y,{s:190,d:.4});return f}
// 대상까지 단순 추적(막히면 옆으로)
function steer(u,tx,ty,sp,dt,r=.27,B=blk){const d=dist(u.x,u.y,tx,ty);if(d<.05)return true;let dx=(tx-u.x)/d,dy=(ty-u.y)/d;if(u.side>0){u.side-=dt;const s=u.sd;[dx,dy]=[dx*.25-dy*s,dy*.25+dx*s]}const x0=u.x,y0=u.y;mv(u,dx*sp*dt,dy*sp*dt,r,B);if(dist(x0,y0,u.x,u.y)<sp*dt*.35&&!(u.side>0)){u.side=.45;u.sd=Math.random()<.5?1:-1}return false}
// 리더까지의 거리 지도(막힌 지형을 돌아가는 길찾기)
function flow(){const M=MAP,u=L(),k0=cellK(u.x,u.y);if(G.ffk===k0&&G.ffm===M&&G.t-G.fft<.8)return G.flw;G.ffk=k0;G.ffm=M;G.fft=G.t;const f=G.flw=new Int16Array(M.w*M.h).fill(-1),q=[k0];f[k0]=0;for(let i=0;i<q.length;i++){const k=q[i],x=k%M.w,y=k/M.w|0;if(f[k]>26)break;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,n=Y*M.w+X;if(X<0||Y<0||X>=M.w||Y>=M.h||f[n]>=0||blk(X+.5,Y+.5))continue;f[n]=f[k]+1;q.push(n)}}return f}
function chase(u,t,sp,dt,r,B){if(los(u.x,u.y,t.x,t.y)&&!(u.stuck>0))return steer(u,t.x,t.y,sp,dt,r,B);const f=flow(),M=MAP,x=Math.floor(u.x),y=Math.floor(u.y);let b=null,bd=f[y*M.w+x];if(bd<0)bd=999;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=f[(y+c)*M.w+x+a];if(n>=0&&n<bd){bd=n;b=[x+a+.5,y+c+.5]}}if(!b)return steer(u,t.x,t.y,sp,dt,r,B);u.side=0;const d=dist(u.x,u.y,...b);mv(u,(b[0]-u.x)/d*sp*dt,(b[1]-u.y)/d*sp*dt,Math.min(r||.26,.3),B||blk)}
function tbrSet(M,e,on){if(!on&&M===MAP&&e.on1)for(const p of G.party){const X=Math.floor(p.x),Y=Math.floor(p.y);if(X>=e.x&&Y>=e.y&&X<e.x+e.fw&&Y<e.y+e.fh&&!p.dead){const c=[[e.x-1,Y],[e.x+e.fw,Y],[X,e.y-1],[X,e.y+e.fh]].filter(q=>!blk(q[0]+.5,q[1]+.5)).sort((a,b)=>dist(...a,X,Y)-dist(...b,X,Y))[0];if(c){p.x=c[0]+.5;p.y=c[1]+.5;p.tr=[]}}}e.on1=on;for(let a=0;a<e.fw;a++)for(let b=0;b<e.fh;b++){const k=(e.y+b)*M.w+e.x+a;if(on)M.bridge[k]=1;else delete M.bridge[k]}}
function bossCard(M){const e=$('bcard');$('arean').className='';e.innerHTML=`<small>${M.ttl||'우두머리'}</small><b>${M.n}</b>`;e.className='';void e.offsetWidth;e.className='on'}
// 추위: 불 곁에서 멀어지면 몸이 언다
function coldTick(dt){const u=L();if(!MAP.A.cold||!u){G.cold=0;return}if(G.scr||u.dead)return;let w=u.carry&&u.carry.fire?1:0;for(const e of G.ents)if(!e.gone&&!e.hide&&(e.k=='braz'&&e.lit||e.k=='hfire'&&!(e.cd>0)||e.k=='prop'&&(e.n=='sncamp'||e.n=='camp'))&&dist(e.x+.5,e.y+.5,u.x,u.y)<2.7){w=2;break}G.cold=clamp((G.cold||0)+(w==2?-.75:w?-.02:MAP.A.cold)*dt,0,1);if(G.cold>=1){G.cdT=(G.cdT||0)-dt;if(G.cdT<=0){G.cdT=1;for(const p of G.party)if(!p.dead){const h=p.inv;p.inv=0;p.hp=Math.max(1,p.hp-p.mhp*.04);p.inv=h;pop(p.x,p.y,Math.round(p.mhp*.04),'#9fd8ff',22,1)}sfx('ice');if(u.hp<=1.5){u.inv=0;hurtHero(u,99,u.x+.1,u.y)}}if(!SAVE.seen.cold){SAVE.seen.cold=1;save();toast('몸이 얼어붙는다! 모닥불 곁에서 녹이자.')}}}
function update(dt){
 if(MAP&&G.party.length)coldTick(dt);{const b=G.inp.buf;if(b){b.t-=dt;if(b.t<=0||G.scr||!L()||L().dead)G.inp.buf=null;else if(b.f())G.inp.buf=null}}
 G.t+=dt;if(G.flash>0)G.flash-=dt;if(G.red>0)G.red-=dt;if(G.fade>0)G.fade-=dt*2.4;if(G.cut>0)G.cut-=dt;
 for(let i=G.tasks.length;i--;){const q=G.tasks[i];q.t-=dt;if(q.t<=0){G.tasks.splice(i,1);if(MAP)q.fn()}}
 if(G.scr)stepScr(dt);
 if(!G.scr&&G.mode=='play')G.run.time+=dt;
 const u=L();if(!u)return;
 // --- 리더 ---
 if(!G.scr&&G.mode=='play'&&!u.dead){const ix=G.inp.x,iy=G.inp.y,m=Math.min(1,Math.hypot(ix,iy));
  if(u.hk){const h=u.hk;h.t+=dt*3.2;const k=Math.min(1,h.t);u.x=lerp(h.x0,h.x,k);u.y=lerp(h.y0,h.y,k);u.z=Math.sin(k*Math.PI)*.7;if(k>=1){u.hk=null;u.z=0;u.tr=[];for(const p of G.party)if(p!==u&&!p.dead){p.x=u.x;p.y=u.y;p.tr=[]}part(u.x,u.y,.05,['#e8dcc0'],8,2,7,0,.4);sfx('hit')}}
  else if(u.dash>0){u.dash-=dt;const k=1-u.dash/ROLL,v=k<.75?8.6-3*k:4;mv(u,u.ddx*v*dt,u.ddy*v*dt);u.z=k<.8?Math.sin(k/.8*Math.PI)*.16:0;if(Math.random()<.35)part(u.x,u.y,.03,['rgba(230,214,180,.8)'],1,.7,8,0,.35);if(u.dash<=0){u.z=0;part(u.x,u.y,.03,['rgba(230,214,180,.8)'],4,1,8,0,.35)}}
  else if(G.sled)sledMove(u,ix,iy,m,dt);
  else if(u.slp)slipMove(u,ix,iy,m,dt);
  else if(u.grab){grabMove(u,ix,iy,m,dt)}
  else if(u.sk){u.mv=0}
  else if(m>.12&&u.hurt<=0){let[wx,wy]=s2w(ix,iy);if(u.atk&&u.atk.hit&&!G.inp.atk&&!u.nx&&m>.3&&u.atk.t>=u.atk.s.t[0]+u.atk.s.t[1]*.6)u.atk=null;const l=Math.hypot(wx,wy);const sl=Math.hypot(ix*1,iy*1.15);wx/=l;wy/=l;const k=1/(Math.hypot((wx-wy)*HW,(wx+wy)*HH*1.35)/HW)*1.18;u.run=m>.5&&!u.carry;u.runT=u.run?(u.runT||0)+dt:0;const sp=(u.carry?3.7:u.run?lerp(5.7,6.1,Math.min(1,u.runT*3)):3.3)*u.st.spd*buf('spd',1.15)*(u.run?1:Math.max(.6,m))*k*(u.atk?u.W.ranged?.5:.3:1);const ice=MAP.A.at(u.x,u.y)=='i';const ac=Math.min(1,dt*(ice?2.1:28));u.vx+=(wx*sp-u.vx)*ac;u.vy+=(wy*sp-u.vy)*ac;{const[a,b]=slideV(u,u.vx,u.vy);mv(u,a*dt,b*dt)}if(!u.atk)faceTo(u,wx,wy);u.mv=1;u.an+=dt*m;if(stepAt(u)){part(u.x-u.dx*.42,u.y-u.dy*.42,.02,['rgba(230,214,180,.7)'],u.run?2:1,.6,u.run?8:6,0,.35);sfx('step',.12)}}
  else{u.mv=0;u.runT=0;u.run=0;if(u.vx||u.vy){const d=Math.exp(-dt*(MAP.A.at(u.x,u.y)=='i'?1.15:34));u.vx*=d;u.vy*=d;if(Math.hypot(u.vx,u.vy)<.25)u.vx=u.vy=0;else if(!u.atk&&u.hurt<=0)mv(u,u.vx*dt,u.vy*dt)}}
  if(G.inp.atk&&!u.carry&&!u.sk&&u.dash<=0){G.inp.hold=(G.inp.hold||0)+dt;if(!u.atk)startAtk(u)}
  trail(u,dt);const tr=u.tr;if(!tr.length||dist(tr[tr.length-1][0],tr[tr.length-1][1],u.x,u.y)>.18){tr.push([u.x,u.y]);if(tr.length>48)tr.shift()}
  reveal(u);const S=MAP.A;if(S.sec&&hasF(S.hint)&&!(G.gl_>G.t)){G.gl_=G.t+1.5;for(const k of S.hid){const X=k%MAP.w+.5,Y=(k/MAP.w|0)+.5;if(dist(X,Y,u.x,u.y)<(S.hint?7:3.2)){part(X,Y,MAP.hg[k]*.6+.2,['#fff6c8','#ffe27a'],3,.5,1.5,-.5,.9);break}}}}
 else u.mv=u.sm||0;
 let fight=false;for(const f of G.foes)if(!f.dead&&!f.gone&&f.aggro&&!f.e.passive&&dist(f.x,f.y,u.x,u.y)<8)fight=true;G.fight=fight;
 G.party.forEach((p,i)=>{if(p.dead)return;hero(p,dt);if(i!=G.lead&&!p.stay)follow(p,i,dt)});
 for(const f of G.foes)foe(f,dt);G.foes=G.foes.filter(f=>!(f.dead&&f.dt>.6));
 sep();beltUp(dt);gimUp(dt);if(!u.dead&&!u.hk&&!u.slp&&!voidC(u.x,u.y)&&!blk(u.x,u.y))G.safe=[u.x,u.y];
 // 예고 범위
 for(const t of G.tele){t.t+=dt;if(t.flw&&t.by&&t.t<t.d*.7){t.x=t.by.x+(t.ox||0);t.y=t.by.y+(t.oy||0)}if(t.t>=t.d&&!t.done){t.done=1;teleHit(t)}}G.tele=G.tele.filter(t=>!t.done);
 proj(dt);ents(dt);
 for(const f of G.fx){f.t+=dt}G.fx=G.fx.filter(f=>f.t<f.d);for(const p of G.pops)p.k+=dt;G.pops=G.pops.filter(p=>p.k<.85);
 for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt*.5;p.vz-=p.g*dt;if(p.z<0&&p.g){p.z=0;p.vz*=-.4;p.vx*=.6;p.vy*=.6}}G.parts=G.parts.filter(p=>p.t<p.d);
 if(G.chain){G.chain.t-=dt/(G.slow>0?.5:1);if(G.chain.t<=0||G.chain.f.dead)G.chain=null}
 if(!G.scr&&G.mode=='play')zones(u);
 if(G.fd){G.fd=0;flags()}
 // 카메라
 const c=G.cam;let tx,ty;if(c.tg){tx=isoX(c.tg.x,c.tg.y);ty=isoY(c.tg.x,c.tg.y)-40}else{const q=1-Math.exp(-dt*3);c.ax=lerp(c.ax||0,u.mv?u.dx*(G.sled?3.4:.55):u.dx*.25,q);c.ay=lerp(c.ay||0,u.mv?u.dy*(G.sled?3.4:.55):u.dy*.25,q);tx=isoX(u.x+c.ax,u.y+c.ay);ty=isoY(u.x+c.ax,u.y+c.ay)-36;if(G.boss&&!G.boss.dead&&dist(G.boss.x,G.boss.y,u.x,u.y)<9){tx=lerp(tx,isoX(G.boss.x,G.boss.y),.3);ty=lerp(ty,isoY(G.boss.x,G.boss.y),.3)}}
 const k=1-Math.exp(-dt*(c.tg?3.4:11));c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;c.sh*=Math.exp(-dt*9);if(c.sh<.3)c.sh=0}
// 벽이나 모서리에 비스듬히 닿으면 멈칫하지 않고 가장 가까운 열린 쪽으로 같은 빠르기로 흘러간다
const SLA=[0,.26,-.26,.52,-.52,.78,-.78,1.02,-1.02,1.25,-1.25];
function slideOk(u,x,y){const r=.27,q=r*.8,s=.14;let X=u.x,Y=u.y;if(Math.abs(x)>.04){X+=x*s;const e=X+Math.sign(x)*r;if(blk(e,Y-q)||blk(e,Y+q))return false}if(Math.abs(y)>.04){Y+=y*s;const e=Y+Math.sign(y)*r;if(blk(X-q,e)||blk(X+q,e))return false}return true}
function slideV(u,vx,vy){const v=Math.hypot(vx,vy);if(v<.6)return[vx,vy];const x=vx/v,y=vy/v;if(slideOk(u,x,y)){u.sts=0;return[vx,vy]}for(let i=1;i<SLA.length;i++){const a=SLA[i]*(u.sts||1),c=Math.cos(a),s=Math.sin(a),X=x*c-y*s,Y=x*s+y*c;if(slideOk(u,X,Y)){if(!u.sts)u.sts=Math.sign(SLA[i]);const q=Math.abs(a),k=q>1.2?.6:q>.9?.85:1;return[X*v*k,Y*v*k]}}return[vx,vy]}
function sep(){const a=G.foes;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];if(p.dead||q.dead||p.gone||q.gone||p.M.root&&q.M.root)continue;const m=.62+p.r0+q.r0,dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<m&&d>.01){const s=(m-d)*.25;if(!p.M.root&&!p.M.boss)mv(p,-dx/d*s,-dy/d*s,.25,blk);if(!q.M.root&&!q.M.boss)mv(q,dx/d*s,dy/d*s,.25,blk)}}}
function hero(u,dt){for(const k of['inv','hurt','dcd','skcd','cbT','pose','cnt','pfT'])if(u[k]>0)u[k]-=dt;
 if(u.kx||u.ky){mv(u,u.kx*dt,u.ky*dt);const d=Math.exp(-dt*10);u.kx*=d;u.ky*=d;if(Math.abs(u.kx)+Math.abs(u.ky)<.1)u.kx=u.ky=0}
 if(u.lx||u.ly){mv(u,u.lx*dt,u.ly*dt);const d=Math.exp(-dt*13);u.lx*=d;u.ly*=d;if(Math.abs(u.lx)+Math.abs(u.ly)<.2)u.lx=u.ly=0}
 const a=u.atk;if(a){a.t+=dt;const[w,h,e]=a.s.t;if(!a.hit&&a.t>=w){a.hit=true;atkHit(u,a.s)}if(a.t>=w+h+e||u.nx&&a.t>=w+h+e*.55){u.atk=null;if(u===L()&&(G.inp.atk||u.nx)){u.nx=0;startAtk(u)}}}
 if(u.carry&&u.carry.k=='bombc'){u.carry.t-=dt;if(u.carry.t<=0){u.carry=null;explode(u.x,u.y);hurtHero(u,60,u.x+.1,u.y)}}
 if(u.carry&&u.carry.fire)fireAt(u.x+u.dx*.6,u.y+u.dy*.6,1.1);
 // 프레임
 const M2=SPR['m_'+u.hero]?'m_'+u.hero:null;u.fs=null;u.hidA=undefined;
 if(u.sk){const q=u.sk,t0=q.t;q.t+=dt;const st=q.t<SKT[1]?0:q.t<SKT[2]?1:q.t<SKT[3]?2:3;if(q.jump){const k=clamp((q.t-SKT[1]*.6)/(SKT[2]-SKT[1]*.6),0,1);u.z=Math.sin(k*Math.PI)*q.jump*(k<1?1:0);if(q.go&&k>0&&k<1)mv(u,u.dx*q.go/(SKT[2]-SKT[1]*.6)*dt,u.dy*q.go/(SKT[2]-SKT[1]*.6)*dt)}if(q.float){const k=clamp(q.t/.35,0,1)*clamp((SKD-q.t)/.2,0,1);u.z=q.float*k+Math.sin(q.t*7)*.03*k}if(q.hide)u.hidA=0;u.fs=M2;u.fr=M2?12+st:[3,3,6,3][st];u.mv=0;if(q.t>=SKD||q.w=='c'&&q.t>SKT[3]+.15){u.sk=null;u.z=0;u.hidA=undefined}return}
 if(u.dash>0&&M2){u.fs=M2;u.fr=8+Math.min(3,Math.floor((1-u.dash/ROLL)*4.4));return}
 const C2=(u.back?'wb_':'wf_')+u.hero;{const sx=isoX(u.x,u.y),sy=isoY(u.x,u.y)*1.35;let d=u.wx===undefined?0:Math.hypot(sx-u.wx,sy-u.wy);u.wx=sx;u.wy=sy;u.ph0=u.ph||0;if(u.mv){if(d>60)d=0;d=clamp(d,70*dt,520*dt);u.ph=u.ph0+d/(2*(u.grab?26:u.carry?37:u.run?STEPR:STEPW));u.idle=0}else{u.idle=(u.idle||0)+dt;u.ph=Math.round(u.ph0*2)/2;u.ph0=u.ph}}
 if(u.carry&&SPR['c_'+u.hero]&&!(u.hurt>0)&&!a){u.fs='c_'+u.hero;u.fr=(u.back?4:0)+(u.mv?Math.floor(u.ph*4)%4:1);return}
 if(u.mv&&SPR[C2]&&!a&&!(u.hurt>0)&&!(u.pose>0)&&!u.carry){const k=Math.floor(u.ph*4)%4;u.fs=C2;u.fr=u.grab&&u.grab.s<0?7-k:k+4;return}
 let f;if(u.hurt>0)f=7;else if(u.pose>0)f=u.pf;else if(a)f=a.t<a.s.t[0]?a.s.f[0]:a.s.f[1];else if(u.carry)f=3;else if(u.mv)f=[1,0,2,0][Math.floor(u.an*9)%4];else f=0;u.fr=f+(u.back&&f!=undefined?8:0);if(!u.mv&&!a)u.an+=dt*.15}
function follow(p,i,dt){const u=L();if(G.scr&&!G.scr.free){if(p.cT&&!p.sm){const dx=p.cT[0]-p.x,dy=p.cT[1]-p.y,d=Math.hypot(dx,dy);if(d<.09||(p.cT[2]-=dt)<=0)p.cT=null;else{const s=Math.min(d,3.2*dt);p.x+=dx/d*s;p.y+=dy/d*s;faceTo(p,dx,dy);p.mv=1;return}}p.mv=p.sm||0;return}const o=(i-G.lead+G.party.length)%G.party.length;for(const q of G.party)if(q!==p&&!q.dead&&q.dash<=0&&!p.atk){const D=dist(p.x,p.y,q.x,q.y),W=onRaft(u.x,u.y)?(q===u?.72:.8):q===u?1.02:.9;if(D<W){const a=D<.05?rnd(6.3):Math.atan2(p.y-q.y,p.x-q.x);mv(p,Math.cos(a)*(W-D)*5*dt,Math.sin(a)*(W-D)*5*dt)}}const d=dist(p.x,p.y,u.x,u.y);if(d>8.5){p.x=u.x;p.y=u.y;p.mv=0;return}
 const W=p.W;if(G.fight&&p.hurt<=0){const t=near(p,7);if(t&&dist(t.x,t.y,u.x,u.y)<7.5){const dd=dist(p.x,p.y,t.x,t.y)-t.r0,want=W.ranged?W.ranged*.72:1.15;
   // 위험 범위 피하기
   for(const q of G.tele)if(q.foe&&q.sh!='ringT'&&q.r<7&&q.t>.18&&inTele(q,p.x,p.y,.45)){let ax,ay;if(q.sh=='circ'){ax=p.x-q.x||.3;ay=p.y-q.y||.3}else{const c=Math.cos(q.an),s=Math.sin(q.an),k=(-(p.x-q.x)*s+(p.y-q.y)*c)>=0?1:-1;ax=-s*k;ay=c*k}const l=Math.hypot(ax,ay)||1;p.atk=null;steer(p,p.x+ax/l*2,p.y+ay/l*2,4.4,dt);p.mv=1;p.run=1;p.an+=dt;return}
   if(dd>want||!los(p.x,p.y,t.x,t.y)){if(!p.atk){steer(p,t.x,t.y,3.7,dt);faceTo(p,t.x-p.x,t.y-p.y);p.mv=1;p.run=1;p.an+=dt}}else{p.mv=0;p.ac=(p.ac||0)-dt;if(!p.atk&&!p.sk&&p.ac<=0){if(p.skcd<=0&&p.auto!==0&&Math.random()<.25&&G.boss){useSkill(p);p.ac=1.4;return}startAtk(p);if(p.cb%p.W.st.length==0)p.ac=rnd(.5,1.1)}}return}}
 const tr=u.tr,q=tr[Math.max(0,tr.length-1-o*6)];if(!q||d<1.35+o*.6){p.mv=0;return}const dq=dist(p.x,p.y,q[0],q[1]);if(dq<.22){p.mv=0;return}const sp=clamp(2.4+dq*2.4,2.6,8.6);p.mv=1;p.run=sp>4.6;p.an+=dt;faceTo(p,q[0]-p.x,q[1]-p.y);if(los(p.x,p.y,q[0],q[1]))steer(p,q[0],q[1],sp,dt);else chase(p,u,sp,dt)}
// ----- 몬스터 -----
function foe(f,dt){if(f.sec)return;if(f.hold&&hasF(f.e.wait)){f.hold=0;f.e.passive=0;f.inv=0;f.aggro=true;G.boss=f;bossCard(f.M);sfx('roar');shake(8)}if(f.dead){f.dt+=dt;return}const M=f.M;if(f.gone){if(hasF(f.e.wait)){f.gone=false;f.aggro=true;fx('ink',f.x,f.y,{s:220,d:.45});sfx('alert');if(M.boss){G.boss=f;bossCard(M)}}return}
 if(f.armT>0){f.armT-=dt;if(f.armT<=0&&f.e.arm){f.arm=1;sfx('block');pop(f.x,f.y,'갑옷이 되살아났다','#9fb4e8',30,2)}}
 if(f.arm>0&&f.e.armF&&getF(f.e.armF)){setF(f.e.armF,0);for(const q of G.ents)if(q.k=='braz'&&q.set==f.e.armF){q.lit=0;q.lt=0}breakArm(f,10)}
 if(f.flash>0)f.flash-=dt;if(f.hit>0)f.hit-=dt;f.an+=dt;
 if(f.kx||f.ky){mv(f,f.kx*dt,f.ky*dt,.26,M.fly?blkF:blk);const d=Math.exp(-dt*9);f.kx*=d;f.ky*=d;if(Math.abs(f.kx)+Math.abs(f.ky)<.1)f.kx=f.ky=0}
 if(f.stun>0){f.stun-=dt;f.fr=M.boss&&!M.mb?7:0;return}
 if(f.e.passive||G.scr&&!G.scr.free||G.mode!='play'){f.mv=f.sm||0;f.fr=M.boss&&!M.mb?(f.pf!==undefined?f.pf:f.mv?Math.floor(f.an*4)%2:0):(f.mv?Math.floor(f.an*6)%2:0);return}
 if(f.ail>0)f.ail-=dt*2.2;
 const u=target(f);if(!u){f.fr=0;return}const d=dist(f.x,f.y,u.x,u.y);
 if(!f.aggro){if(d<(f.e.see||5.2)&&los(f.x,f.y,u.x,u.y)){f.aggro=true;f.wake=.45;pop(f.x,f.y,'!','#ff5a4a',46,1.5);sfx('alert',.3);for(const q of G.foes)if(q!==f&&!q.aggro&&!q.gone&&!q.e.passive&&dist(q.x,q.y,f.x,f.y)<3.6){q.aggro=true;q.wake=.6}}
  else{f.wt-=dt;if(f.wt<0){f.wt=rnd(1.4,3.4);f.wx=f.hx+rnd(-1.2,1.2);f.wy=f.hy+rnd(-1.2,1.2)}const go=!M.root&&!f.e.still&&f.wt>1&&f.wx;if(go&&dist(f.x,f.y,f.wx,f.wy)>.15){mv(f,Math.sign(f.wx-f.x)*.55*dt,Math.sign(f.wy-f.y)*.55*dt);faceTo(f,f.wx-f.x,f.wy-f.y);f.fr=Math.floor(f.an*5)%2}else f.fr=0}return}
 if(f.wake>0){f.wake-=dt;f.fr=0;faceTo(f,u.x-f.x,u.y-f.y);return}
 if(f.hit>0){f.fr=0;return}
 if(M.boss)return bossAI(f,u,d,dt);
 if(d>13&&!f.e.keepA){f.aggro=false;return}
 f.cd-=dt*(f.e.elite=='swift'?1.7:1);const a=f.atk;
 if(a){a.t+=dt;if(a.t<a.a.w)f.fr=2;else{if(!a.done){a.done=1;foeHit(f,a)}f.fr=3;if(a.rush){mv(f,a.dx*a.a.len/.2*dt,a.dy*a.a.len/.2*dt,.26,M.fly?blkF:blk)}if(a.t>a.a.w+(a.rush?.2:.32)){f.atk=null;f.cd=a.a.cd*rnd(.65,1)}}return}
 const at=M.at[f.ai=(f.ai||0)%Math.max(1,M.at.length)];if(!at){f.fr=0;return}
 const see=los(f.x,f.y,u.x,u.y);
 if(f.cd<=0&&d<at.rg+u.x*0&&see){f.atk={a:at,t:0};faceTo(f,u.x-f.x,u.y-f.y);const dx=(u.x-f.x)/d,dy=(u.y-f.y)/d;f.atk.dx=dx;f.atk.dy=dy;f.atk.tx=u.x;f.atk.ty=u.y;const dm=f.at*at.m;
  if(at.k=='cone')tele({sh:'cone',x:f.x,y:f.y,an:Math.atan2(dy,dx),wd:.95,r:at.rg+.35,d:at.w,dmg:dm,by:f});
  else if(at.k=='circ')tele({sh:'circ',x:f.x+dx*at.off,y:f.y+dy*at.off,r:at.r,d:at.w,dmg:dm,by:f,q:at.quake});
  else if(at.k=='line')tele({sh:'line',x:f.x,y:f.y,an:Math.atan2(dy,dx),r:at.len,wd:at.wd,d:at.w,dmg:dm,by:f,beam:at.ice?2:1});
  else if(at.k=='dashc'){tele({sh:'line',x:f.x,y:f.y,an:Math.atan2(dy,dx),r:at.len+.5,wd:.5,d:at.w,dmg:dm,by:f});f.atk.rush=1}
  else if(at.k=='lob')tele({sh:'circ',x:u.x,y:u.y,r:at.r,d:at.w+.62,dmg:dm,by:f,boom:1,free:1});
  return}
 if(M.root){f.fr=0;faceTo(f,u.x-f.x,u.y-f.y);return}
 const kp=f.e.kp||M.keep;let mvd=0;if(kp&&d<kp-.8&&see){steer(f,f.x*2-u.x,f.y*2-u.y,M.sp*.8,dt,.26,M.fly?blkF:blk);mvd=1}else if(d>(kp||at.rg*.72)||!see){chase(f,u,M.sp*(f.e.elite=='swift'?1.45:1),dt,.26,M.fly?blkF:blk);mvd=1}
 faceTo(f,u.x-f.x,u.y-f.y);f.fr=mvd?Math.floor(f.an*6)%2:0}
function target(f){let b=null,bd=1e9;for(const u of G.party){if(u.dead)continue;const d=dist(f.x,f.y,u.x,u.y)*(u===L()?.8:u.H.wp=='shield'?.6:1.1);if(d<bd){bd=d;b=u}}return b}
function foeHit(f,a){const t=a.a;if(t.k=='shot'){const n=t.n||1;for(let i=0;i<n;i++){const an=Math.atan2(a.dy,a.dx)+(i-(n-1)/2)*.3;G.pj.push({k:t.pj,x:f.x,y:f.y,z:.45,vx:Math.cos(an),vy:Math.sin(an),sp:5.2,t:0,d:1.9,dmg:f.at*t.m})}sfx('shoot')}else if(t.k=='lob'){G.ents.push({k:'fly',c:{k:'eb'},x0:f.x,y0:f.y,x:f.x,y:f.y,tx:a.tx,ty:a.ty,t:0,d:.6});sfx('throw')}else if(t.k=='cone')sfx('swing')}
const tele=t=>{t.t=0;t.foe=1;G.tele.push(t);return t};
function inTele(t,x,y,r=.2){const dx=x-t.x,dy=y-t.y,d=Math.hypot(dx,dy);if(t.sh=='circ')return d<t.r+r*.5;if(t.sh=='ringT')return d<t.r&&d>t.r1;const c=Math.cos(t.an),s=Math.sin(t.an),f=dx*c+dy*s,p=Math.abs(-dx*s+dy*c);if(t.sh=='line')return f>-r&&f<t.r+r&&p<t.wd+r*.6;let a=Math.atan2(dy,dx)-t.an;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return d<t.r+r&&(a<t.wd||d<.4)}
function teleHit(t){if(t.dmg>0)for(const u of G.party)if(!u.dead&&inTele(t,u.x,u.y))hurtHero(u,t.dmg,t.x,t.y);
 if(t.q){fx('quake',t.x,t.y,{s:t.r*210,d:.42});shake(t.r*5);sfx('heavy')}if(t.boom){sfx('boom');fx('boom',t.x,t.y,{s:t.r*210,d:.45,z:.3});shake(8);for(const e of G.ents)if(!e.gone&&K[e.k]&&K[e.k].bomb&&dist(e.x+.5,e.y+.5,t.x,t.y)<t.r+.6)K[e.k].bomb(e)}if(t.ink){fx('ink',t.x,t.y,{s:t.r*230,d:.45});sfx('magic')}if(t.ice){fx('hit',t.x,t.y,{s:t.r*210,d:.35,z:.2});part(t.x,t.y,.2,['#bfeaff','#fff','#7ac8ff'],12,3,8);sfx('ice',.05)}if(t.stp){fx('hit',t.x,t.y,{s:170,d:.25});sfx('stamp',.05)}
 if(t.sh=='cone')fx('slash',t.x+Math.cos(t.an)*.8,t.y+Math.sin(t.an)*.8,{z:.35,s:t.r*140,d:.18,r:Math.atan2(isoY(Math.cos(t.an),Math.sin(t.an)),isoX(Math.cos(t.an),Math.sin(t.an)))});if(t.beam==2){for(let i=1;i<t.r*1.6;i++){const X=t.x+Math.cos(t.an)*i*.62,Y=t.y+Math.sin(t.an)*i*.62;fx('hit',X,Y,{s:150,d:.3,z:.2});part(X,Y,.3,['#bfeaff','#fff','#7ac8ff'],5,2,7)}sfx('ice')}else if(t.beam){for(let i=1;i<t.r*1.4;i++)fx('ink',t.x+Math.cos(t.an)*i*.7,t.y+Math.sin(t.an)*i*.7,{s:150,d:.35});sfx('magic')}if(t.cb)t.cb(t)}
// ----- 보스 -----
function bossAI(f,u,d,dt){const M=f.M,ph=f.hp<f.mhp*.5?1:0;if(ph&&!f.rage){f.rage=1;f.pat=null;killTele(f);f.inv=0;f.pf=f.M.mb?undefined:f.M.hs?3:5;if(f.e.ph2)setF(f.e.ph2);f.wake=1.1;sfx('roar');shake(18);G.slow=.4;toast(f.M.n+'이(가) 분노했다!');f.cd=.2;return}
 if(f.jz>0&&!f.pat)f.jz=0;if(f.pat){const p=f.pat;p.t+=dt;p.up(p,dt);if(p.t>=p.d){f.pat=null;f.cd=(ph?.75:1.25)*rnd(.8,1.2)}return}
 f.cd-=dt;faceTo(f,u.x-f.x,u.y-f.y);if(d>1.9+f.r0)chase(f,u,M.sp*(ph?1.25:1),dt,.5);f.fr=d>1.9+f.r0?(M.hs?[1,0,2,0][Math.floor(f.an*9)%4]:Math.floor(f.an*5)%2):0;
 if(f.cd<=0){let L0=M.pat.filter(k=>k!=f.lp&&(k!='summon'||G.foes.filter(q=>!q.dead).length<4)&&(ph||!['slam3','charge2','ring','mirror','inkw'].includes(k)));const n=f.lp=pick(L0);f.pat=PAT_(n,f,u)}}
function PAT_(n,f,u){const dm=f.at,F=f.M.mb?{w:2,h:3,c:3,s:3,r:2}:f.M.hs?{w:4,h:5,c:5,s:6,r:3}:f.M.s=='b4'||f.M.s=='b5'?{w:3,h:4,c:2,s:5,r:5}:f.M.s=='b1'?{w:2,h:3,c:6,s:4,r:5}:f.M.s=='b2'?{w:4,h:5,c:3,s:6,r:4}:{w:2,h:3,c:4,s:6,r:5};const dir=()=>{const d=dist(f.x,f.y,u.x,u.y)||1;return[(u.x-f.x)/d,(u.y-f.y)/d]};
 const P=(d,up)=>({t:0,d,up,k:0});const at=(p,t)=>{if(p.t>=t&&!(p.m=p.m||{})[t]){p.m[t]=1;return true}return false};
 if(n=='slam'||n=='stomp'||n=='slam3'){const N3=n=='slam3'?3:1,w=n=='slam3'?.68:.95;return P(N3*(w+.3)+.35,p=>{for(let i=0;i<N3;i++){const t0=i*(w+.3);if(at(p,t0+.001)){const[dx,dy]=dir();faceTo(f,dx,dy);const self=n=='stomp';tele({sh:'circ',x:self?f.x:f.x+dx*1.9,y:self?f.y:f.y+dy*1.9,r:self?3:2.05,d:w,dmg:dm*1.15,by:f,q:1,cb:t=>{f.fr=F.h;if(f.rage)for(let k=0;k<8;k++){const a=k*Math.PI/4;G.pj.push({k:'dark',x:t.x+Math.cos(a)*.6,y:t.y+Math.sin(a)*.6,z:.35,vx:Math.cos(a),vy:Math.sin(a),sp:4.4,t:0,d:1.6,dmg:dm*.6})}}})}if(p.t>t0&&p.t<t0+w)f.fr=F.w;else if(p.t>=t0+w&&p.t<t0+w+.3)f.fr=F.h}})}
 if(n=='charge'||n=='charge2'){const N2=n=='charge2'?2:1;return P(N2*1.75+.1,(p,dt)=>{for(let i=0;i<N2;i++){const t0=i*1.75;if(at(p,t0+.001)){const[dx,dy]=dir();p.dx=dx;p.dy=dy;p.hitW=0;faceTo(f,dx,dy);tele({sh:'line',x:f.x,y:f.y,an:Math.atan2(dy,dx),r:9,wd:.95,d:.95,dmg:0,by:f});sfx('roar')}if(p.t>t0&&p.t<t0+.95)f.fr=F.w;if(p.t>=t0+.95&&p.t<t0+1.65&&!p.hitW){f.fr=F.c;const h=mv(f,p.dx*12.5*dt,p.dy*12.5*dt,.55);part(f.x,f.y,.05,['#d8c8a8'],2,1,9,0,.4);for(const q of G.party)if(!q.dead&&dist(q.x,q.y,f.x,f.y)<1.35)hurtHero(q,dm*1.25,f.x,f.y);if(h){p.hitW=1;shake(16);sfx('boom');f.stun=2.6;pop(f.x,f.y,'벽에 부딪혀 휘청!','#7be8ff',28,2);f.pat=null;f.cd=.6;return}}}})}
 if(n=='slash3')return P(2.05,(p,dt)=>{for(let i=0;i<3;i++){const t0=i*.62;if(at(p,t0+.001)){const[dx,dy]=dir();p.dx=dx;p.dy=dy;faceTo(f,dx,dy);tele({sh:'cone',x:f.x+dx*.5,y:f.y+dy*.5,an:Math.atan2(dy,dx),wd:.85,r:2.3,d:.46,dmg:dm*.8,by:f,flw:1,ox:dx*.5,oy:dy*.5,cb:()=>{sfx('swing');fx(f.M.s=='h_eoje'?'sl_v':'sl_i',f.x+p.dx,f.y+p.dy,{z:.38,s:320,d:.22,r:Math.atan2(isoY(p.dx,p.dy),isoX(p.dx,p.dy)),fy:i%2?-1:1})}})}if(p.t>t0&&p.t<t0+.46){f.fr=F.w;const d=dist(f.x,f.y,u.x,u.y);if(d>1.2)mv(f,p.dx*4.4*dt,p.dy*4.4*dt,.3)}else if(p.t>=t0+.46&&p.t<t0+.62)f.fr=i%2?F.s:F.h}});
 if(n=='iai')return P(f.rage?2.7:1.5,p=>{for(let i=0;i<(f.rage?2:1);i++){const t0=i*1.2;if(at(p,t0+.001)){const[dx,dy]=dir();p.dx=dx;p.dy=dy;faceTo(f,dx,dy);let l=0;while(l<8.5&&!blk(f.x+dx*(l+.4),f.y+dy*(l+.4)))l+=.25;p.l=l;sfx('leap');tele({sh:'line',x:f.x,y:f.y,an:Math.atan2(dy,dx),r:Math.max(2,l),wd:.62,d:.8,dmg:dm*1.25,by:f,cb:()=>{const x0=f.x,y0=f.y;for(let k=0;k<12;k++){const q=k/11;G.fx.push({n:'ghost',u:f.s,f:F.h,fl:f.flip,x:lerp(x0,x0+dx*l,q),y:lerp(y0,y0+dy*l,q),t:-k*.012,d:.4})}f.x=x0+dx*l;f.y=y0+dy*l;for(let k=1;k<l;k+=1.1)fx('hit',x0+dx*k,y0+dy*k,{s:190,d:.24,z:.4});sfx(f.M.s=='h_eoje'?'sk_shadow':'sk_ice');shake(12)}})}if(p.t>t0&&p.t<t0+.8)f.fr=F.w;else if(p.t>=t0+.8&&p.t<t0+1.15)f.fr=F.s}});
 if(n=='leap')return P(1.75,(p,dt)=>{if(at(p,.001)){p.x0=f.x;p.y0=f.y;p.tx=u.x;p.ty=u.y;const[dx,dy]=dir();faceTo(f,dx,dy);sfx('leap');tele({sh:'circ',x:p.tx,y:p.ty,r:2.1,d:.95,dmg:dm*1.2,by:f,q:1,cb:t=>{for(let k=0;k<(f.rage?12:8);k++){const a=k/(f.rage?12:8)*6.283;G.pj.push({k:f.M.s=='h_eoje'?'dark':'snow',x:t.x+Math.cos(a)*.5,y:t.y+Math.sin(a)*.5,z:.35,vx:Math.cos(a),vy:Math.sin(a),sp:4.6,t:0,d:1.5,dmg:dm*.55})}}})}if(p.t<.95){const k=p.t/.95;f.x=lerp(p.x0,p.tx,k);f.y=lerp(p.y0,p.ty,k);f.jz=Math.sin(k*Math.PI)*170;f.fr=F.w;if(p.t+dt>=.95&&blk(f.x,f.y)){f.x=p.x0;f.y=p.y0}}else{f.jz=0;f.fr=F.h}});
 if(n=='mirror')return P(2.3,p=>{if(at(p,.001)){pop(f.x,f.y,'셋 중 하나!','#c0a0ff',30,1.8);const b=rnd(6.283);for(let i=0;i<3;i++){const a=b+i*2.094,x=u.x+Math.cos(a)*3.6,y=u.y+Math.sin(a)*3.6;if(blk(x,y))continue;if(!p.real){p.real=1;f.x=x;f.y=y}fx('ink',x,y,{s:200,d:.4});G.fx.push({n:'ghost',u:f.s,f:F.w,fl:Math.cos(a)-Math.sin(a)>0,x,y,t:0,d:1.1});tele({sh:'line',x,y,an:Math.atan2(u.y-y,u.x-x),r:7,wd:.55,d:1+i*.22,dmg:dm*1.05,by:f,beam:1})}const[dx,dy]=dir();faceTo(f,dx,dy)}f.fr=p.t<1?F.w:F.s});
 if(n=='stampq')return P(2.9,p=>{f.fr=p.t<.9?F.w:p.t<1.3?F.h:p.t<2.1?F.w:F.h;for(let j=0;j<2;j++)if(at(p,.01+j*1.15)){sfx('roar');const ox=Math.floor(u.x),oy=Math.floor(u.y);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){if(((a+b)%2+2)%2!=j)continue;const x=ox+a*1.7+.5,y=oy+b*1.7+.5;if(blk(x,y))continue;tele({sh:'circ',x,y,r:.98,d:.95,dmg:dm*.95,by:f,q:a==0&&b==0||a==1&&b==0?1:0,stp:1})}}});
 if(n=='slide')return P(4.4,(p,dt)=>{if(at(p,.001)){const[dx,dy]=dir();p.dx=dx;p.dy=dy;p.n=0;faceTo(f,dx,dy);tele({sh:'line',x:f.x,y:f.y,an:Math.atan2(dy,dx),r:9,wd:1.05,d:.9,dmg:0,by:f});sfx('roar')}if(p.t<.9){f.fr=F.w;return}f.fr=F.c;const h=mv(f,p.dx*10.5*dt,p.dy*10.5*dt,.6);if(Math.random()<.7)part(f.x,f.y,.05,['#dff4ff','#fff'],2,1.4,9,0,.45);for(const q of G.party)if(!q.dead&&dist(q.x,q.y,f.x,f.y)<1.45)hurtHero(q,dm*1.15,f.x,f.y);for(const e of G.ents)if(e.k=='hfire'&&!(e.cd>0)&&dist(e.x+.5,e.y+.5,f.x,f.y)<1.5&&f.arm>0){e.cd=14;p.t=9;breakArm(f,11);return}if(h){if(++p.n>=(f.rage?4:3)){f.stun=1.8;pop(f.x,f.y,'미끄러져 휘청!','#7be8ff',28,2);p.t=9;return}shake(12);sfx('boom');const[dx,dy]=dir();const a=Math.atan2(dy,dx)+rnd(-.2,.2);p.dx=Math.cos(a);p.dy=Math.sin(a);faceTo(f,dx,dy)}});
 if(n=='breath')return P(2.7,p=>{f.fr=p.t<.95?F.w:F.s;if(at(p,.001)){const[dx,dy]=dir();p.a=Math.atan2(dy,dx);faceTo(f,dx,dy);tele({sh:'cone',x:f.x,y:f.y,an:p.a,wd:.55,r:6.5,d:.95,dmg:dm*.7,by:f})}for(let i=0;i<9;i++)if(at(p,.95+i*.14)){const a=p.a+(i%3-1)*.34+rnd(-.08,.08);G.pj.push({k:'snow',x:f.x+Math.cos(a),y:f.y+Math.sin(a),z:.6,vx:Math.cos(a),vy:Math.sin(a),sp:7,t:0,d:1.3,dmg:dm*.5});sfx('ice',.1)}});
 if(n=='snowr')return P(2.4,p=>{f.fr=F.r;for(let i=0;i<8;i++)if(at(p,.05+i*.2)){const q=pick(G.party.filter(z=>!z.dead))||u,a=rnd(6.3),r=i%2?rnd(2.4):0;tele({sh:'circ',x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r,r:1.15,d:.95,dmg:dm*.75,by:f,ice:1})}});
 if(n=='sweep')return P(2.8,p=>{f.fr=p.t<1?F.w:F.h;for(let j=0;j<2;j++)if(at(p,.01+j*1.25)){const[dx,dy]=dir(),b=Math.atan2(dy,dx);faceTo(f,dx,dy);for(const s of[-.42,0,.42])tele({sh:'line',x:f.x,y:f.y,an:b+s*(j?1:.62)+(j?.21:0),r:8.5,wd:.5,d:1,dmg:dm,by:f,beam:1})}});
 if(n=='inkw')return P(3.4,p=>{f.fr=F.s;if(at(p,.01))pop(f.x,f.y,'가까이!','#ffe27a',30,2.2);for(let j=0;j<3;j++)if(at(p,.02+j*.75))tele({sh:'ringT',x:f.x,y:f.y,r:9-j*2.3,r1:9-j*2.3-2.2,d:1.25,dmg:dm*.95,by:f,cb:t=>{for(let i=0;i<12;i++){const a=i/12*6.283,r=(t.r+t.r1)/2;fx('ink',t.x+Math.cos(a)*r,t.y+Math.sin(a)*r,{s:210,d:.4})}sfx('magic');shake(7)}})});
 if(n=='spin')return P(3.1,(p,dt)=>{if(at(p,.001))tele({sh:'circ',x:f.x,y:f.y,r:2.1,d:.8,dmg:dm*.8,by:f,flw:1});if(p.t<.8)f.fr=F.w;else{f.fr=F.s;f.flip=Math.floor(p.t*12)%2==0;const[dx,dy]=dir();mv(f,dx*3.1*dt,dy*3.1*dt,.5);p.k-=dt;if(p.k<=0){p.k=.26;fx('spin',f.x,f.y,{s:430,d:.26,z:.4});sfx('swing');for(const q of G.party)if(!q.dead&&dist(q.x,q.y,f.x,f.y)<2.1)hurtHero(q,dm*.6,f.x,f.y)}}});
 if(n=='bombs'||n=='rain')return P(2.5,p=>{f.fr=p.t<1.8?F.r:0;for(let i=0;i<(f.rage?9:6);i++)if(at(p,.05+i*.2)){const a=rnd(6.3),r=i%2?rnd(2.6):0,q=pick(G.party.filter(z=>!z.dead))||u,x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;tele({sh:'circ',x,y,r:1.25,d:1.05,dmg:dm*.85,by:n=='rain'?f:null,boom:n=='bombs',ink:n=='rain'});if(n=='bombs')G.ents.push({k:'fly',c:{k:'eb'},x0:f.x,y0:f.y,x:f.x,y:f.y,tx:x,ty:y,t:0,d:1})}});
 if(n=='fan')return P(1.9,p=>{f.fr=p.t<.6?F.w:F.s;for(let j=0;j<(f.rage?3:2);j++)if(at(p,.6+j*.4)){const[dx,dy]=dir(),b=Math.atan2(dy,dx);faceTo(f,dx,dy);for(let i=-3;i<=3;i++)G.pj.push({k:'dark',x:f.x,y:f.y,z:.7,vx:Math.cos(b+i*.24+(j%2)*.12),vy:Math.sin(b+i*.24+(j%2)*.12),sp:5.6,t:0,d:2,dmg:dm*.7});sfx('magic')}});
 if(n=='ring')return P(2.6,p=>{f.fr=p.t<2?F.s:0;if(at(p,.01))tele({sh:'ringT',x:f.x,y:f.y,r:7,r1:2.2,d:1.7,dmg:dm*1.3,by:f,ink:0,cb:t=>{for(let i=0;i<14;i++){const a=i/14*6.283;fx('ink',t.x+Math.cos(a)*4.3,t.y+Math.sin(a)*4.3,{s:260,d:.5})}shake(14);sfx('boom')}});if(at(p,.02))pop(f.x,f.y,'가까이 붙어!','#ffe27a',30,2.2)});
 if(n=='summon')return P(1.3,p=>{f.fr=F.r;if(at(p,.5)){sfx('roar');for(let i=0;i<(f.rage?3:2);i++){let x,y,k=0;do{x=f.x+rnd(-3,3);y=f.y+rnd(-3,3)}while(blk(x,y)&&k++<20);if(!blk(x,y))spawn(pick(f.M.sum),x,y,{hp:.6})}}});
 return P(.5,()=>{})}
// ----- 투사체 -----
function proj(dt){for(const p of G.pj){p.t+=dt;let sp=p.sp;if(p.k=='ring'){const k=p.t/p.d;sp*=Math.cos(k*Math.PI);if(k>.5){const d=dist(p.x,p.y,p.by.x,p.by.y);p.vx=(p.x-p.by.x)/(d||1);p.vy=(p.y-p.by.y)/(d||1)}if(k>.5&&!p.rt){p.rt=1;p.hs.clear()}}
  if(p.tg&&!p.tg.dead&&p.k!='ring'){const d=dist(p.x,p.y,p.tg.x,p.tg.y)||1;p.vx=lerp(p.vx,(p.tg.x-p.x)/d,dt*7);p.vy=lerp(p.vy,(p.tg.y-p.y)/d,dt*7)}
  p.x+=p.vx*sp*dt;p.y+=p.vy*sp*dt;if(MAP.A.at(Math.floor(p.x),Math.floor(p.y))=='#'&&p.k!='ring'){p.dead=1;continue}
  if(p.hero){for(const f of G.foes)if(!f.dead&&!f.gone&&!f.e.passive&&!p.hs.has(f)&&dist(p.x,p.y,f.x,f.y)<.5+f.r0){p.hs.add(f);hitFoe(f,p.by,p.m,{big:p.big,kb:p.big?1.2:.4,dx:p.vx,dy:p.vy});if(p.k=='ink'||p.k=='inkB')fx('ink',f.x,f.y,{s:p.k=='inkB'?230:130,d:.3});if(!p.pierce){p.dead=1;break}}
   if(p.by===L())for(const e of G.ents)if(!e.gone&&(e.k=='lever'||e.k=='pot'||e.k=='mirror')&&!p.hs.has(e)&&dist(p.x,p.y,e.x+.5,e.y+.5)<.55){p.hs.add(e);K[e.k].hit&&K[e.k].hit(e);p.dead=!p.pierce}}
  else for(const u of G.party)if(!u.dead&&dist(p.x,p.y,u.x,u.y)<.42){if(u.dash>0){if(u===L())hurtHero(u,p.dmg,p.x,p.y);continue}hurtHero(u,p.dmg,p.x-p.vx,p.y-p.vy);p.dead=1;break}
  if(p.t>p.d)p.dead=1}G.pj=G.pj.filter(p=>!p.dead)}
// ----- 블록 밀기 -----
// 발소리·먼지는 발이 땅에 닿는 순간에
function stepAt(u){return Math.floor((u.ph||0)*2+.5)!=Math.floor((u.ph0||0)*2+.5)}
const STEPR=38,STEPW=30;   // 한 걸음에 나아가는 거리(화면 기준)
const buf=(k,v)=>G.bf&&G.bf[k]>G.t?v:1;
// 돌 잡기: 잡은 채로 밀거나 당긴다
function grab(e,u){const cx=e.x+.5,cy=e.y+.5,dx=cx-u.x,dy=cy-u.y;const h=Math.abs(dx)>Math.abs(dy);const ax=h?Math.sign(dx):0,ay=h?0:Math.sign(dy);if(blk(cx-ax,cy-ay)){sfx('block');return}u.grab={e,ax,ay,t:0,off:0};u.atk=null;u.mv=0;u.vx=u.vy=0;u.gx=u.x;u.gy=u.y;sfx('plate');faceTo(u,ax,ay);actLabel();if(!SAVE.seen.grab){SAVE.seen.grab=1;save();toast('잡은 채로 움직이면 밀거나 당길 수 있다. 다시 누르면 놓는다.')}}
function letGo(u){if(!u.grab)return;const g=u.grab,e=g.e;u.grab=null;u.x=e.x+.5-g.ax*.86;u.y=e.y+.5-g.ay*.86;if(blk(u.x,u.y)){u.x=e.x+.5-g.ax;u.y=e.y+.5-g.ay}u.tr=[];sfx('step');actLabel()}
function blockTo(e,nx,ny){const c=MAP.A.at(nx,ny),k=ny*MAP.w+nx;return!(c=='#'||MAP.solid[k]>0||(c=='w'||c=='x')&&!MAP.bridge[k]&&!(c=='w'&&e.sink)||MAP.A.hid.has(k))}
function grabMove(u,ix,iy,m,dt){const g=u.grab,e=g.e;if(e.gone||e.k!='block'||u.hurt>0){letGo(u);return}
 const k=e.mvT>0?e.mvT/e.mvD:0,bx=lerp(e.x,e.fx===undefined?e.x:e.fx,k)+.5,by=lerp(e.y,e.fy===undefined?e.y:e.fy,k)+.5;const tx=bx-g.ax*.86,ty=by-g.ay*.86,q=Math.min(1,dt*18);u.x+=(tx-u.x)*(k>0?1:q);u.y+=(ty-u.y)*(k>0?1:q);faceTo(u,g.ax,g.ay);
 if(e.mvT>0){u.mv=1;return}u.mv=0;g.lean=0;if(m<.35){g.t=0;return}let[wx,wy]=s2w(ix,iy);const l=Math.hypot(wx,wy);wx/=l;wy/=l;const d=wx*g.ax+wy*g.ay;if(Math.abs(d)<.45){g.off+=dt;if(g.off>.35)letGo(u);return}g.off=0;const s=Math.sign(d);g.lean=s;g.t+=dt;if(g.t<.1)return;g.t=0;const nx=e.x+g.ax*s,ny=e.y+g.ay*s;
 if(s>0){if(!blockTo(e,nx,ny)){sfx('block',.4);g.t=-.25;return}}else{const px=nx-g.ax,py=ny-g.ay;if(blk(px+.5,py+.5)||MAP.A.hid.has(py*MAP.w+px)){sfx('block',.4);g.t=-.25;return}}
 for(const p of G.party)if(p!==u&&!p.dead&&[[nx,ny],[nx-g.ax,ny-g.ay]].some(z=>Math.floor(p.x)==z[0]&&Math.floor(p.y)==z[1])){const c=[[g.ay,g.ax],[-g.ay,-g.ax]].map(z=>[p.x+z[0],p.y+z[1]]).find(z=>!blk(...z));if(c){p.x=c[0];p.y=c[1]}}
 solidE(e,-1);e.fx=e.x;e.fy=e.y;e.x=nx;e.y=ny;solidE(e,1);e.mvD=e.mvT=s>0?.34:.4;g.s=s;if(s>0&&MAP.A.at(nx,ny)=='i'){e.slide=[g.ax,g.ay];e.mvD=e.mvT=.2;letGo(u);u.x=e.fx+.5-g.ax*.9;u.y=e.fy+.5-g.ay*.9;if(blk(u.x,u.y)){u.x=e.fx+.5;u.y=e.fy+.5}u.vx=u.vy=0;sfx('ice')}sfx('push');part(e.fx+.5,e.fy+.5,.05,['rgba(230,214,180,.8)'],5,1,6,0,.4);if(MAP.A.at(nx,ny)=='w'&&!MAP.bridge[ny*MAP.w+nx]){solidE(e,-1);MAP.bridge[ny*MAP.w+nx]=1;e.sunk=1;e.k='prop';e.n='block';sfx('heavy');toast('돌이 물에 빠져 디딤돌이 됐다!')}}
// ----- 모래지렁이: 모래를 밟는 발소리를 쫓아온다. 폭탄을 먹이로 알고 삼킨다 -----
const inR=(e,x,y)=>x>=e.x&&y>=e.y&&x<e.x+e.w&&y<e.y+e.h,sandAt=(x,y)=>MAP.A.at(x,y)=='a';
function wormUp(e,u,dt){if(!hasF(e.f)||getF(e.set)||G.scr||G.mode!='play')return;if(e.wx===undefined){e.wx=e.x+e.w/2;e.wy=e.y+e.h/2;e.cd=1.6;e.n=G.F['n_'+e.set]||0}
 if(!inR(e,u.x,u.y)){e.on=0;return}if(!e.on){e.on=1;e.cd=Math.max(e.cd,.8);sfx('quakeL'in sfx?'quakeL':'roar',.3);if(!SAVE.seen.worm){SAVE.seen.worm=1;save();toast('모래 밑에서 무언가 다가온다! 모래 위에서는 쫓아오고, 돌 위는 안전하다.')}}
 if(e.zz>0){e.zz-=dt;return}e.cd-=dt;let tx=null,ty,sp=2.5;const b=G.ents.find(q=>q.k=='fxl'&&q.b&&!q.gone&&sandAt(q.x+.5,q.y+.5)&&inR(e,q.x+.5,q.y+.5));
 for(const q of G.ents)if(q.k=='fxl'&&q.b&&!q.gone&&!q.nt&&!sandAt(q.x+.5,q.y+.5)&&inR(e,q.x+.5,q.y+.5)){q.nt=1;toast('돌 위에 떨어진 폭탄은 지렁이가 모른다. 모래 위에 던지자.')}
 if(b){if(!b.wm){b.wm=1;b.t=Math.max(b.t,2.4);pop(e.wx,e.wy,'!','#ffd34a',40,1.2)}tx=b.x+.5;ty=b.y+.5;sp=7.5;if(dist(e.wx,e.wy,tx,ty)<.5){b.gone=true;e.n++;G.F['n_'+e.set]=e.n;wormSet(e,'eat',tx,ty,1.75,e.n>=e.need);e.zz=e.n>=e.need?9:2.6;e.cd=1.2;sfx('heavy');sfx('boom',.1);shake(12);fx('quake',tx,ty,{s:330,d:.5});part(tx,ty,.5,['#f0d8a0','#d8b070','#b88848'],34,5,11);pop(tx,ty,'꿀꺽!','#ffe27a',44,1.7);G.md=1;if(e.n>=e.need){const S=e.set;setF(S);sfx('star')}else{e.wx=clamp(tx+rnd(-4,4),e.x+1,e.x+e.w-1);e.wy=clamp(ty+rnd(-4,4),e.y+1,e.y+e.h-1);toast(`지렁이가 폭탄을 삼켰다! (${e.n}/${e.need})`)}return}}
 else if(sandAt(u.x,u.y)&&!u.hk){tx=u.x;ty=u.y;sp=u.run?3.7:2.5;if(dist(e.wx,e.wy,tx,ty)<1.15&&e.cd<=0){e.cd=2.4;e.zz=1.05;const X=u.x+(u.mv?u.dx*.5:0),Y=u.y+(u.mv?u.dy*.5:0);sfx('roar',.2);wormSet(e,'hit',X,Y,1.4);tele({sh:'circ',x:X,y:Y,r:1.55,d:.82,dmg:46*DIFF.atk*(1+(G.lv-1)*.15)*(G.hard?1.4:1),q:1,cb:t=>{part(t.x,t.y,.4,['#f0d8a0','#d8b070','#b88848'],30,5,11);e.wx=t.x;e.wy=t.y}});return}}
 else{e.wa=(e.wa||rnd(6))+rnd(-2,2)*dt;tx=e.wx+Math.cos(e.wa)*2;ty=e.wy+Math.sin(e.wa)*2;sp=1.6}
 const d=dist(e.wx,e.wy,tx,ty)||1,nx=e.wx+(tx-e.wx)/d*sp*dt,ny=e.wy+(ty-e.wy)/d*sp*dt;if(inR(e,nx,ny)&&sandAt(nx,ny)){e.wx=nx;e.wy=ny}else{e.wa=rnd(6.28);if(inR(e,nx,ny)&&MAP.A.at(nx,ny)!='#'){e.wx=nx;e.wy=ny}}
 e.pt=(e.pt||0)-dt;if(e.pt<=0){e.pt=.045;part(e.wx+rnd(-.3,.3),e.wy+rnd(-.3,.3),.05,['#f0d8a0','#d8b070','#c89858'],2,1.7,10,3,.5)}}
// ----- 고양이 몰이: 다가가면 달아난다. 울타리 안으로 몰아넣는다 -----
function kittyUp(e,u,dt){e.an=(e.an||0)+dt;if(e.hide)return;const bK=e.rm?(x,y)=>blkK(x,y)||!e.rm.some(r=>x>=r[0]&&y>=r[1]&&x<r[0]+r[2]&&y<r[1]+r[3]):blkK;const P=e.pens?e.pens[e.ps||0]:e.pen||MAP.A.pen,c={x:e.x+.5,y:e.y+.5};if(!e.home&&e.pens&&getF(e.sets[e.ps||0])&&!e.rs_){e.rs_=1;e.ps=e.ps||0;while(e.ps<e.pens.length&&getF(e.sets[e.ps||0]))e.ps=(e.ps||0)+1;if((e.ps||0)>=e.pens.length){const Z=e.pens[e.pens.length-1];e.home=1;e.x=Z[0]+Z[2]/2-.5;e.y=Z[1]+Z[3]/2-.5}else{const Z=e.pens[e.ps-1];e.x=Z[0]+Z[2]/2-.5;e.y=Z[1]+Z[3]/2-.5}return}if(!e.home&&e.pen&&getF(e.set)){e.home=1;e.x=P[0]+P[2]/2-.5;e.y=P[1]+P[3]/2-.5}if(!e.home&&!e.pens&&getF(e.set)){const n='12345'.indexOf(e.set[1]);e.home=1;e.x=P[0]+.4+n%3*1.3;e.y=P[1]+.3+(n/3|0)*1.5}if(e.home){e.mv=0;return}if(G.scr)return;
 if(c.x>=P[0]&&c.y>=P[1]&&c.x<P[0]+P[2]&&c.y<P[1]+P[3]){e.rs_=1;if(e.pens&&(e.ps||0)<e.pens.length-1){setF(e.sets[e.ps||0]);e.ps=(e.ps||0)+1;sfx('star');pop(c.x,c.y,'냥!','#ffe27a',30,1.4);return}e.home=1;e.hp0=e.an;setF(e.pens?e.sets[e.ps||0]:e.set);sfx('star');pop(c.x,c.y,'냐옹!','#ffe27a',30,1.4);part(c.x,c.y,.5,['#fff6d8','#ffb0c0'],10,1.6,6,-1,.6);return}
 const d=dist(c.x,c.y,u.x,u.y);e.tk=(e.tk||0)-dt;if(d<2.7&&los(c.x,c.y,u.x,u.y)){if(e.tk<=0||!e.go){e.tk=.22;let b=null,bs=-1e9;const pc=[P[0]+P[2]/2,P[1]+P[3]/2],pd=dist(c.x,c.y,...pc);for(let i=0;i<16;i++){const a=i/16*6.283,dx=Math.cos(a),dy=Math.sin(a);let l=0;while(l<1.6&&!bK(c.x+dx*(l+.35),c.y+dy*(l+.35)))l+=.2;if(l<.4)continue;const X=c.x+dx*l,Y=c.y+dy*l,s=(dist(X,Y,u.x,u.y)-d)*1.5+l*.35+(pd-dist(X,Y,...pc))*(pd<5?1.3:.7)+(e.dx?(dx*e.dx+dy*e.dy)*.25:0);if(s>bs){bs=s;b=[dx,dy]}}if(b){[e.dx,e.dy]=b;e.go=1}if(!e.m||e.an-e.m>1.6){e.m=e.an;pop(c.x,c.y,'냥!','#fff',22,.8);sfx.p=520;sfx('talk',.2)}}}
 else if(e.go&&d>3.4)e.go=0;
 if(!e.go){e.w0=(e.w0||0)-dt;if(e.w0<0){e.w0=rnd(1.5,3.5);e.wd=Math.random()<.5?[rnd(-1,1),rnd(-1,1)]:null}if(!e.wd){e.mv=0;return}[e.dx,e.dy]=e.wd}
 const o={x:c.x,y:c.y},sp=e.go?(d<1.4?5.6:4.5):1;mv(o,e.dx*sp*dt,e.dy*sp*dt,.22,bK);const m=dist(o.x,o.y,c.x,c.y);e.mv=m>sp*dt*.3?1:0;if(!e.mv){e.tk=0;e.wd=null}e.x=o.x-.5;e.y=o.y-.5;if(Math.abs(e.dx-e.dy)>.1)e.flip=e.dx-e.dy<0}
// ----- 오브젝트 갱신 -----
function reachE(u,e,cx,cy){const n=Math.ceil(dist(u.x,u.y,cx,cy)*5),fw=e.fw||1,fh=e.fh||1;for(let i=1;i<n;i++){const X=Math.floor(lerp(u.x,cx,i/n)),Y=Math.floor(lerp(u.y,cy,i/n));if(X>=e.x&&X<e.x+fw&&Y>=e.y&&Y<e.y+fh)return true;if(MAP.A.at(X,Y)=='#')return false}return true}
function ents(dt){const u=L();let nr=null,nd=1.56;for(const e of G.ents){if(e.gone||e.hide)continue;const cx=e.x+(e.fw||1)/2,cy=e.y+(e.fh||1)/2;
 switch(e.k){
 case'fly':{e.t+=dt;const k=Math.min(1,e.t/e.d);e.x=lerp(e.x0,e.tx,k);e.y=lerp(e.y0,e.ty,k);e.z=Math.sin(k*Math.PI)*1.1+.5*(1-k);if(k>=1){e.gone=true;const c=e.c;if(c.k=='bombc')G.ents.push({k:'fxl',n:'bomb',x:e.tx-.5,y:e.ty-.5,t:Math.min(c.t,.85),b:1});else if(c.k=='objc'&&c.e.pid){const p=c.e;p.gone=false;p.x=Math.floor(e.tx);p.y=Math.floor(e.ty);if(blk(p.x+.5,p.y+.5)){p.x=p.ox;p.y=p.oy}solidE(p,1);for(const q of G.party)if(Math.floor(q.x)==p.x&&Math.floor(q.y)==p.y){q.x=e.x0;q.y=e.y0}sfx('push')}else if(c.k=='objc'){noiseAt(e.tx,e.ty);part(e.tx,e.ty,.2,['#c89a5a','#8a5a2a','#fff2d0'],12,3,7);sfx('hit');for(const f of G.foes)if(!f.dead&&!f.gone&&!f.e.passive&&dist(f.x,f.y,e.tx,e.ty)<1.1)hitFoe(f,L(),1.6,{big:1,ail:20});for(const q of G.ents)if((q.k=='lever')&&dist(q.x+.5,q.y+.5,e.tx,e.ty)<.9&&!q.tg)pull(q);if(Math.random()<.4)drop(e.tx,e.ty,'gold',ri(4,10))}}break}
 case'worm':wormUp(e,u,dt);break;case'raft':raftUp(e,u,dt);break;case'guard':guardUp(e,u,dt);break;case'mpath':case'beat':case'whack':case'burrow':K[e.k].up(e,u,dt);break;case'song':songUp(e,u,dt);break;case'npad':npadUp(e,u,dt);break;case'mir':mirUp(e,u);break;case'tbr':if(e.cyc)cycUp(e,u,dt);break;case'press':pressUp(e,dt);break;case'hand':handUp(e,dt);break;case'spad':spadUp(e,u);break;case'kitty':kittyUp(e,u,dt);break;
 case'fxl':if(e.b){e.t-=dt;if(e.t<=0){e.gone=true;explode(e.x+.5,e.y+.5)}}break;
 case'drop':{e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=.94;e.vy*=.94;e.vz-=9*dt;e.z=Math.max(0,e.z+e.vz*dt);const d=dist(e.x,e.y,u.x,u.y);if(e.t>.45&&d<2.6){const s=9*dt/(d||1);e.x+=(u.x-e.x)*s;e.y+=(u.y-e.y)*s;if(d<.45){e.gone=true;if(e.d=='gold'){G.run.gold+=e.n;SAVE.gold+=e.n;sfx('coin');hud()}else if(e.d=='con'){got([addCon(e.n)]);save();sfx('pickup')}else{for(const p of G.party)if(!p.dead)p.hp=Math.min(p.mhp,p.hp+p.mhp*.1);pop(u.x,u.y,'회복','#7dffa0',24);sfx('heal')}}}if(e.t>20)e.gone=true;break}
 case'star':case'stamp':case'key':case'item':if(hasF(e.f)&&dist(cx,cy,u.x,u.y)<(G.sled?1.2:.62)&&G.mode=='play'&&!u.hk){e.gone=true;take(e)}break;
 case'plate':{const on=[...G.party.filter(p=>!p.dead),...G.ents.filter(q=>q.k=='block'&&!q.mvT).map(q=>({x:q.x+.5,y:q.y+.5}))].some(p=>dist(p.x,p.y,cx,cy)<.58&&(e.who!='block'||p.st===undefined));if(on&&!e.on){e.on=1;e.tm=e.time||0;sfx('plate');if(e.set)setF(e.set);if(e.time)toast(e.time+'초 동안만 열린다! 서둘러!')}else if(!on&&e.on&&!e.hold){if(e.time){e.tm-=dt;if(Math.floor(e.tm*2)!=Math.floor((e.tm+dt)*2))sfx('talk');if(e.tm>0)break}e.on=0;if(e.set)setF(e.set,0)}break}
 case'block':if(e.mvT>0){e.mvT-=dt;if(e.mvT<=0){e.mvT=0;G.fd=1;if(e.slide){const[a,b]=e.slide,X=e.x+a,Y=e.y+b;if(MAP.A.at(e.x,e.y)=='i'&&blockTo(e,X,Y)&&!G.party.some(p=>!p.dead&&Math.floor(p.x)==X&&Math.floor(p.y)==Y)){solidE(e,-1);e.fx=e.x;e.fy=e.y;e.x=X;e.y=Y;solidE(e,1);e.mvD=e.mvT=.085;if(Math.random()<.5)part(e.fx+.5,e.fy+.5,.05,['#dff4ff','#fff'],2,1,6,0,.3)}else{e.slide=null;sfx('push');shake(4)}}}}break;
 case'hfire':case'bell':if(e.cd>0)e.cd-=dt;break;case'memo':if(hasF(e.f)&&dist(cx,cy,u.x,u.y)<.7&&!u.hk){e.gone=true;getMemo(e.id);const m=MEMO[e.id];runScr(function*(){yield say(null,`기억 조각 “${m.n}”`);yield say(null,m.t)}())}break;
 case'braz':if(e.lt>0){e.lt-=dt;if(e.lt<=0&&!getF(e.set)){e.lit=0;sfx('fail')}}break;
 case'bombplant':if(e.cd>0)e.cd-=dt;break;case'lever':if(e.cd>0)e.cd-=dt;break;
 case'icew':case'thorn':if(e.bt){e.bt+=dt;if(Math.random()<.5)part(cx+rnd(-.5,.5),cy+rnd(-.3,.3),.3,e.k=='icew'?['#bfeaff','#fff','#7ac8ff']:['#ff9a3a','#ffd34a','#ff5a2a'],1,1,8,e.k=='icew'?3:-2,.5);if(e.bt>1.1){e.gone=true;solidE(e,-1);G.run.st[uid(e)]=1;if(e.set)setF(e.set);sfx(e.k=='icew'?'ice':'boom')}else if(e.k=='thorn')fireAt(cx,cy,1.6);else if(e.bt>.5)for(const q of G.ents)if(q.k=='icew'&&!q.gone&&!q.bt&&dist(q.x,q.y,e.x,e.y)<1.2)K.icew.burn(q)}break;
 case'chest':if(e.open&&e.ot<9)e.ot+=dt;break;
 case'npc':if(e.path&&!G.scr){}e.an=(e.an||0)+dt;break;
 case'warp':if(hasF(e.f)&&dist(cx,cy,u.x,u.y)<.55&&!G.scr&&G.mode=='play'&&!e.lock&&!G.fight&&!(e.end&&!G.auto&&busy(u))){if(e.end){e.lock=1;askEnd();return}goArea(e.to,e.tx+.5,e.ty+.5)}else if(e.lock&&dist(cx,cy,u.x,u.y)>1.2)e.lock=0;break}
 if(K[e.k]&&K[e.k].act&&!(e.lk2)&&!(G.fight&&['npc','sign','altar','block','burrow'].includes(e.k)||G.fight&&e.k=='mirror'&&!(G.boss&&G.boss.e.arm))&&!(e.k=='block'&&(e.mvT>0||Math.min(Math.abs(cx-u.x),Math.abs(cy-u.y))>.42))&&!(e.k=='chest'&&(e.open||!hasF(e.need)))&&!(e.k=='door'&&e.open)&&!(e.k=='lever'&&e.once&&e.on)&&!(e.k=='braz'&&(e.fix&&e.lit))&&!(e.k=='npc'&&!e.talk&&!e.wants)&&!(e.k=='slot'&&(u.carry?e.wd||!u.carry.e||!u.carry.e.wd:!e.wd||e.lk))&&!(u.carry&&e.want===undefined)){const far=e.k=='hook'?(dist(cx,cy,u.x,u.y)<7&&(((cx-u.x)*u.dx+(cy-u.y)*u.dy)>.5*dist(cx,cy,u.x,u.y)||SAVE.tools.hook&&hookIn(e).has(hkK(u.x,u.y)))?1.2:99):Math.max(0,Math.hypot(Math.max(0,Math.abs(cx-u.x)-(e.fw||1)/2),Math.max(0,Math.abs(cy-u.y)-(e.fh||1)/2)))+.6-(((cx-u.x)*u.dx+(cy-u.y)*u.dy)>0?.12:0);if(far<nd&&(e.k=='hook'||e.k=='block'||reachE(u,e,cx,cy))){nd=far;nr=e}}}
 if(G.ents.some(e=>e.k=='sun')){G.beam=beams();const b=G.boss;if(b&&!b.dead&&b.arm>0){let hit=0;for(const P of G.beam)for(let i=0;i+1<P.length;i++){const[x0,y0]=P[i],[x1,y1]=P[i+1],l=(x1-x0)**2+(y1-y0)**2||1,k=clamp(((b.x-x0)*(x1-x0)+(b.y-y0)*(y1-y0))/l,0,1);if(dist(b.x,b.y,lerp(x0,x1,k),lerp(y0,y1,k))<1)hit=1}b.lit=hit?(b.lit||0)+dt:0;if(b.lit>.35){b.lit=0;breakArm(b,10)}}}else G.beam=null;
 G.ents=G.ents.filter(e=>!e.gone||e.i!==undefined);const n=u.carry?(u.carry.k=='objc'&&u.carry.e.pid&&!G.scr&&nr&&nr.want!==undefined?nr:null):u.grab||G.scr?null:nr;if(n!==G.near||u.carry!==G.cl){G.near=n;G.cl=u.carry;actLabel()}}
function take(e){const u=L(),id=G.stage.id;if(e.k=='star'){const s=SAVE.st[id]=SAVE.st[id]||{s:{}};if(!e.ghost){s.s[uid(e)]=1;SAVE.gem+=50;got([['i_starp','별 조각! 보석 50']])}else{SAVE.gold+=20}G.run.stars++;sfx('star');fx('pillar',u.x,u.y,{s:260,d:.7});u.pose=1;u.pf=3}
 else if(e.k=='stamp'){SAVE.pc[id+'/'+uid(e)]=1;SAVE.stamp+=1;G.run.stamps++;sfx('coin');fx('hit',e.x+.5,e.y+.5,{s:110,d:.2,z:.4});pop(u.x,u.y,'우표 +1','#d9b8ff',22)}
 else if(e.k=='key'){G.run.st[uid(e)]=1;G.run.keys[e.key]=(G.run.keys[e.key]||0)+1;got([['i_key',e.kn||'낡은 열쇠']]);sfx('chest')}
 else{G.run.st[uid(e)]=1;if(e.set)setF(e.set);got([[e.ic||'i_letter',e.nm||'편지']]);sfx('chest')}
 if(e.set)setF(e.set);if(e.run)runScr(e.run());save();hud()}
function goArea(id,x,y){if(G.trans)return;G.trans=1;sfx('dash');$('blk').style.opacity=1;G.tasks.push({t:.26,fn(){G.trans=0;enterArea(id,x,y);for(const e of G.ents)if(e.k=='warp'&&dist(e.x+.5,e.y+.5,x,y)<1.2)e.lock=1;$('blk').style.opacity=0}})}
function flags(){for(const e of G.ents){if(e.k=='gate'){const o=hasF(e.f)?1:0;if(o!=e.open){e.open=o;solidE(e,o?-1:1);sfx('open');e.ga=0;if(!o&&G.party.some(p=>Math.floor(p.x)>=e.x&&Math.floor(p.x)<e.x+(e.fw||1)&&Math.floor(p.y)>=e.y&&Math.floor(p.y)<e.y+(e.fh||1))){e.open=1;solidE(e,-1)}}}
  if(e.k=='door'&&!e.open&&e.f&&hasF(e.f)){e.open=1;solidE(e,-1);sfx('open')}
  if(e.k=='tbr'&&!e.cyc)tbrSet(MAP,e,hasF(e.f));if((e.k=='npc'||e.k=='prop')&&e.f){const h=!hasF(e.f);if(h!=!!e.hide){e.hide=h;solidE(e,h?-1:1)}}}
 const A=MAP.A;(A.on||[]).forEach(([c,g],i)=>{const q='on:'+A.id+i;if(!G.run.st[q]&&hasF(c)){G.run.st[q]=1;runScr(g())}})}
// 전투 중이거나 방금 공격했으면 나가기 창을 띄우지 않는다
const busy=u=>G.fight||!!u.atk||!!u.sk||G.t-(u.lastA||-9)<1.2||G.foes.some(f=>!f.dead&&!f.gone&&!f.e.passive&&f.aggro&&dist(f.x,f.y,u.x,u.y)<11);
function zones(u){for(const z of G.zones){const q='z:'+MAP.A.id+z.i;if(G.run.st[q]&&!z.rep)continue;if(!hasF(z.f))continue;const inn=u.x>=z.x&&u.x<z.x+z.w&&u.y>=z.y&&u.y<z.y+z.h;if(!inn){z.was=0;z.tm=0;continue}if(z.end&&!z.now&&!G.auto&&!z.was){if(busy(u)){z.tm=G.t;continue}if(!(G.t-(z.tm||(z.tm=G.t))>.35))continue}if(z.was)continue;z.was=1;G.run.st[q]=1;if(z.set)setF(z.set);if(z.to)goArea(z.to,z.tx+.5,z.ty+.5);if(z.end){if(z.now)return clearStage();delete G.run.st[q];return askEnd()}if(z.msg)toast(z.msg);if(z.run)runScr(z.run())}}
function reveal(u){const M=MAP,s=G.seen,cx=Math.floor(u.x),cy=Math.floor(u.y);if(G.rc==cy*M.w+cx)return;G.rc=cy*M.w+cx;for(let y=cy-6;y<=cy+6;y++)for(let x=cx-6;x<=cx+6;x++)if(x>=0&&y>=0&&x<M.w&&y<M.h&&(x-cx)**2+(y-cy)**2<40)s[y*M.w+x]=1;G.md=1;
 const h=MAP.A.hid.has(cy*M.w+cx);if(h&&!G.inH){const q=hidKey(MAP.A,cy*M.w+cx);if(!G.run.st[q]){G.run.st[q]=1;toast('숨은 길을 찾았다!');sfx('star')}unveil()}G.inH=h}
function hidKey(A,k){const s=new Set([k]),q=[k];let m=k;while(q.length){const c=q.pop();if(c<m)m=c;const x=c%A.w;for(const n of[x<A.w-1?c+1:-1,x?c-1:-1,c+A.w,c-A.w])if(A.hid.has(n)&&!s.has(n)){s.add(n);q.push(n)}}return'hid:'+A.id+m}

// ===== 그리기 =====
const OCC=[];
function render(){const x=X,M=MAP;x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;if(!M||G.mode=='menu')return;
 const T=M.T;x.fillStyle=T.bg;x.fillRect(0,0,CV.width,CV.height);const sh=G.cam.sh,sx=sh?rnd(-sh,sh):0,sy=sh?rnd(-sh,sh)*.7:0;const ox=Math.round((VW/2-G.cam.x+sx)*Q)/Q,oy=Math.round((VH/2-G.cam.y+sy)*Q)/Q;G.ox=ox;G.oy=oy;
 x.setTransform(Q,0,0,Q,0,0);
 const x0=Math.floor((-ox)/CS),x1=Math.floor((VW-ox)/CS),y0=Math.floor((-oy)/CS),y1=Math.floor((VH-oy)/CS),cl=[];let hv=false,hw=false;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if(!onMap(M,i,j)){hv=true;continue}const c=chunk(M,i,j);cl.push(c,i,j);hv=hv||c.vd;hw=hw||c.wt}
 // 배경과 물은 실제로 비치는 범위에만 그린다
 const area=f=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const q=M.chunks.get(i+','+j);if(q&&onMap(M,i,j)&&!f(q))continue;const l=ox+i*CS,t=oy+j*CS;a=Math.min(a,l);b=Math.min(b,t);c=Math.max(c,l+CS);d=Math.max(d,t+CS)}a=Math.max(0,a);b=Math.max(0,b);c=Math.min(VW,c);d=Math.min(VH,d);return[Math.floor(a*Q)/Q,Math.floor(b*Q)/Q,Math.ceil((c-a)*Q+1)/Q,Math.ceil((d-b)*Q+1)/Q]};
 const BK=hv&&BACK[M.A.theme];if(BK&&IMG[BK[0]]){const ba=area(q=>q.vd);x.save();x.beginPath();x.rect(...ba);x.clip();const im=srcC(BK[0]),S=760,dr=BK[0]=='k1'?G.t*7:0,px=((ox*BK[1]+dr)%S+S)%S-S,py=((oy*BK[1]+dr*.4)%S+S)%S-S;for(let j=py;j<VH;j+=S)for(let i=px;i<VW;i+=S)if(i<ba[0]+ba[2]&&i+S>ba[0]&&j<ba[1]+ba[3]&&j+S>ba[1])x.drawImage(im,i,j,S+1,S+1);if(BK[2]){x.fillStyle=BK[2];x.fillRect(...ba)}x.restore()}
 if(T.sky&&hv){for(let i=0;i<46;i++){x.fillStyle=`rgba(255,250,220,${.3+.5*Math.abs(Math.sin(G.t+i))})`;x.fillRect((h2(i,1)*VW+ox*.05+VW)%VW,(h2(i,2)*VH+oy*.05+VH)%VH,2.4,2.4)}}
 // 물
 if(M.water&&hw){if(!M.wr){M.wr=[];for(let y=0;y<M.h;y++)for(let a=0;a<M.w;a++)if(M.A.at(a,y)=='w'){let b=a;while(b<M.w&&M.A.at(b,y)=='w')b++;M.wr.push([a-.4,y-.4,b-a+.8,1.8]);a=b}}x.save();x.setTransform(HW*Q,HH*Q,-HW*Q,HH*Q,ox*Q,oy*Q);x.beginPath();for(const[a,b,c,d]of M.wr){const l=(a-b-d)*HW+ox,r=(a+c-b)*HW+ox,t=(a+b)*HH+oy,e=(a+c+b+d)*HH+oy;if(r>0&&l<VW&&e>0&&t<VH)x.rect(a,b,c,d)}const k=4/256,wt=M.A.lava?'h5':'g5';x.scale(k,k);const a=G.t*9%256;x.translate(a,a*.5);x.fillStyle=pat(x,wt);x.fill();x.restore()}
 if(T.edge)for(let y=0;y<M.h;y++)for(let i=0;i<M.w;i++){if(M.dw[y*M.w+i])continue;const a=M.dw[(y+1)*M.w+i]!==0,b=M.dw[y*M.w+i+1]!==0||i+1>=M.w;if(!a&&!b)continue;const X0=isoX(i,y)-HW+ox-3,Y0=isoY(i,y)+oy-3;if(X0<-110||X0>VW||Y0<-160||Y0>VH)continue;const im=wallImg(T,M.A,i,y,1.3,a,b,0);x.save();x.beginPath();x.moveTo(X0+3,Y0+HH+3);x.lineTo(X0+3+HW,Y0+TH+3);x.lineTo(X0+3+TW,Y0+HH+3);x.lineTo(X0+3+TW,Y0+260);x.lineTo(X0+3,Y0+260);x.clip();wDraw(x,im,X0,Y0,1/Q);x.restore()}
 // 바닥 조각
 x.setTransform(1,0,0,1,0,0);
 for(let n=0;n<cl.length;n+=3)x.drawImage(cl[n],Math.round((ox+cl[n+1]*CS)*Q),Math.round((oy+cl[n+2]*CS)*Q));
 x.setTransform(Q,0,0,Q,0,0);
 const P=(a,b,z=0)=>[isoX(a,b)+ox,isoY(a,b)-z*ZPX+oy];const vis=(X,Y,m=170)=>X>-m&&X<VW+m&&Y>-60&&Y<VH+m+90;
 // 바닥에 붙은 것
 for(const e of G.ents){if(e.gone||e.hide)continue;const[X,Y]=P(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2);if(!vis(X,Y))continue;
  if(e.k=='plate')prop(x,e.on?'plateOn':'plate',X,Y+4);else if(e.k=='warp'){if(e.sty!='none'&&hasF(e.f)){prop(x,e.n||'star',X,Y+(e.n?0:8));if(!e.n)glow(X,Y-10,70,'90,200,255',.3+.12*Math.sin(G.t*3))}}else if(e.k=='tbr'){const on=e.cyc?e.on1&&!(e.lf<.8&&!(e.frz&&hasF(e.frz))&&Math.floor(G.t*12)%2):hasF(e.f);for(let a=0;a<e.fw;a++)for(let b=0;b<e.fh;b++){const[A2,B2]=P(e.x+a+.5,e.y+b+.5);e.st?prop(x,e.st,A2,B2+(on?0:9)+Math.sin(G.t*1.6+a+b)*1.2,{a:on?1:.3}):paperTile(x,A2,B2,on)}}else if(e.flat||e.n=='rug'||e.n=='inkp'||e.n=='inkpool')prop(x,e.n,X,Y,e);else if(e.k=='prop'&&e.n=='bridge')prop(x,'bridge',X,Y,{s:(e.s||1),flip:e.flip})}
 gimFlat(x,P);for(const t of G.tele)drawTele(x,t,P);const EX=exits();for(const e of EX)if(e.z&&hasF(e.f)){const[X,Y]=P(e.x,e.y);if(vis(X,Y)){prop(x,'star',X,Y+8);glow(X,Y-6,84,'90,200,255',.36+.12*Math.sin(G.t*3))}}
 // 정렬 목록: 움직이는 것과 물건만. 벽·나무는 바닥에 구워져 있다
 const list=[],w=M.w,A=M.A,ld=L(),inHid=ld&&A.hid.has(Math.floor(ld.y)*w+Math.floor(ld.x));let B=null,ey=0;const add=(k,f)=>list.push([k,f,B,ey]);
 const box=(X,Y,a,t,b)=>[X-a,Y-t,X+a,Y+b];
 for(const k of M.hw){const X=k%w,y=k/w|0,hg=M.hg[k],a=isoX(X,y)-HW+ox-3,b=isoY(X,y)-hg*ZPX+oy-3;if(a<-120||a>VW||b<-260||b>VH)continue;B=[a,b,a+TW+6,b+TH+hg*ZPX+6];ey=0;add(X+y+1,()=>{if(inHid)x.globalAlpha=.35;wDraw(x,wallAt(M,X,y),a,b,1/Q);x.globalAlpha=1})}
 for(const t of M.trees)if(t.hd){const[X,Y]=P(t.x,t.y,t.z);if(X<-180||X>VW+180||Y<-20||Y>VH+330)continue;B=box(X,Y,PD[t.n][0]*.6,propH(t.n,t.s)+12,40);ey=0;add(t.x+t.y+.02,()=>prop(x,t.n,X,Y+4,{s:t.s,flip:t.flip}))}
 for(const e of G.ents)if(!e.gone&&!e.hide){const mv=e.k=='drop'||e.k=='fly'||e.k=='fxl',[X,Y]=P(mv?e.x:e.x+(e.fw||1)/2,mv?e.y:e.y+(e.fh||1)/2),n=e.k=='prop'?e.n:e.k=='npc'?e.pr:e.k=='ship'?'ship':PD[e.k]?e.k:0,d=n&&PD[n];ey=e.k=='npc'?1:0;B=e.k=='npc'&&!e.pr?box(X,Y,e.bs?190:80,e.bs?330:190,40):e.k=='fly'?box(X,Y,70,230,60):d?box(X,Y,d[0]*(e.s||1)*.62+12,propH(n,e.s||1)*1.12+24,d[0]*.5+16):box(X,Y,115,190,60);entDraw(x,e,P,vis,add)}
 for(const u of G.party)if(!u.dead){const[X,Y]=P(u.x,u.y);B=box(X,Y,80,185+u.z*ZPX,34);ey=1;add(u.x+u.y,()=>heroDraw(x,u,P))}
 for(const f of G.foes)if(!f.gone){const[X,Y]=P(f.x,f.y),c=(f.M.sc||1)*(f.e.elite?1.2:1);B=f.M.boss&&!f.M.hs?box(X,Y,210*c,300*c+(f.jz||0),60):box(X,Y,84*c,150*c+(f.M.fly||0)*1.3+(f.jz||0),34);ey=1;add(f.x+f.y+(f.M.boss?.4:0),()=>foeDraw(x,f,P))}
 for(const p of G.pj){const[X,Y]=P(p.x,p.y,p.z);B=box(X,Y,50,60,70);ey=0;add(p.x+p.y,()=>pjDraw(x,p,P))}
 list.sort((a,b)=>a[0]-b[0]);for(const l of list){l[1]();const b=l[2];if(b[0]>VW||b[2]<0||b[1]>VH||b[3]<0)continue;const o=occ(M,l[0],b[0]-ox,b[1]-oy,b[2]-ox,b[3]-oy,OCC);if(!o.length)continue;
  // 가리는 것을 그 자리에만 다시 그린다. 나무 뒤의 사람은 비쳐 보인다
  x.save();x.beginPath();const a=Math.floor(b[0]*Q)/Q,t=Math.floor(b[1]*Q)/Q;x.rect(a,t,Math.ceil((b[2]-a)*Q)/Q,Math.ceil((b[3]-t)*Q)/Q);x.clip();if(l[3]&&o.some(q=>q.big))seeThru(x,M,o,ox,oy,a,t,b);else for(const q of o)stDraw(x,M,q,ox,oy,1/Q);x.restore()}
 // 가려진 리더 실루엣
 avalDraw(x,P);
 // 파편
 for(const p of G.parts){const[X,Y]=P(p.x,p.y,p.z);const k=1-p.t/p.d;x.globalAlpha=Math.min(1,k*2);x.fillStyle=p.c;const s=p.s*(.5+k*.5);x.fillRect(X-s/2,Y-s/2,s,s)}x.globalAlpha=1;
 fxDraw(x,P);
 if(G.beam){x.globalCompositeOperation='lighter';for(const b of G.beam){for(const[w,c]of[[26,'rgba(255,200,80,.16)'],[12,'rgba(255,220,120,.4)'],[4,'rgba(255,255,230,.95)']]){x.lineWidth=w*(1+.08*Math.sin(G.t*8));x.strokeStyle=c;x.lineJoin='round';x.lineCap='round';x.beginPath();b.forEach(([a,d],i)=>{const[X,Y]=P(a,d,.5);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}}x.globalCompositeOperation='source-over'}
 for(const p of G.pj)if(0)break;
 // 조명
 const am=M.A.lit&&G.F.lit?M.A.lit:T.amb;if(am[3]>0){x.globalCompositeOperation='multiply';x.fillStyle=`rgba(${am[0]},${am[1]},${am[2]},1)`;x.globalAlpha=am[3];x.fillRect(0,0,VW,VH);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 x.globalCompositeOperation='lighter';lights(x,P,am[3]);
 if(T.shaft&&!G.lo){for(let i=0;i<4;i++){const q=((i*470+ox*.6)%(VW+700)+VW+700)%(VW+700)-350,a=(.05+.022*Math.sin(G.t*.5+i*2))*T.shaft;const k='s'+i;let g=DOT[k];if(!g){g=DOT[k]=mkC(280,190);const z=g.getContext('2d');z.scale(.5,.25);z.translate(370,10);const h=z.createLinearGradient(0,0,-240,VH);h.addColorStop(0,'rgba(255,238,170,1)');h.addColorStop(1,'rgba(255,238,170,0)');z.fillStyle=h;z.beginPath();z.moveTo(0,-10);z.lineTo(90+i*18,-10);z.lineTo(-200+i*18,VH);z.lineTo(-360,VH);z.fill()}x.globalAlpha=Math.min(1,a*2);x.drawImage(g,q-370,-10,560,760);x.globalAlpha=1}}
 for(let i=0;i<(G.lo?7:20);i++){const X=((h2(i,3)*VW*1.3+ox*(.8+h2(i,4)*.3)+Math.sin(G.t*.5+i)*40)%(VW+60)+VW+60)%(VW+60)-30,Y=((h2(i,5)*VH*1.3+oy*(.8+h2(i,4)*.3)+Math.cos(G.t*.4+i*2)*30-G.t*7)%(VH+60)+VH+60)%(VH+60)-30,a=.5+.5*Math.sin(G.t*2+i*1.7);const dc=dotC(T.fly);x.globalAlpha=a*.22;x.drawImage(dc,X-8,Y-8,16,16);x.globalAlpha=a*.95;x.drawImage(dc,X-2.2,Y-2.2,4.4,4.4)}
 x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(G.cut>0){const k=Math.min(1,G.cut*5);x.fillStyle=`rgba(6,8,40,${.5*k})`;x.fillRect(0,0,VW,VH);const u=L();if(u){const[X,Y]=P(u.x,u.y,.4+u.z);x.save();x.globalCompositeOperation='lighter';x.strokeStyle=u.H.c;for(let i=0;i<34;i++){const a=i/34*6.283+h2(i,Math.floor(G.t*24))*.18,r=230+h2(i,Math.floor(G.t*24)+9)*150;x.globalAlpha=.32*k;x.lineWidth=2+h2(i,3)*5;x.beginPath();x.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r*.7);x.lineTo(X+Math.cos(a)*1300,Y+Math.sin(a)*910);x.stroke()}x.restore();x.globalAlpha=1;heroDraw(x,u,P)}}
 // 옛 모습으로 돌아간 서고 / 날씨
 const tq=G.tk=lerp(G.tk||0,G.F&&G.F.then||G.tintT?1:0,Math.min(1,DT*3));if(tq>.02){x.globalCompositeOperation='multiply';x.globalAlpha=tq*.6;x.fillStyle='#ffd9a0';x.fillRect(0,0,VW,VH);x.globalCompositeOperation='lighter';x.globalAlpha=tq*.13;x.fillStyle='#ffb45a';x.fillRect(0,0,VW,VH);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 weather(x,ox,oy);
 // 비네트
 if(!G.vg||G.vg.w!=VW){const c=mkC(256,128),g=c.getContext('2d'),r=g.createRadialGradient(128,60,50,128,64,150);r.addColorStop(0,'rgba(8,10,36,0)');r.addColorStop(1,'rgba(8,10,36,.62)');g.fillStyle=r;g.fillRect(0,0,256,128);G.vg={c,w:VW}}x.drawImage(G.vg.c,0,0,VW,VH);
 hint(x,P);exitSign(x,EX,P);
 // 숫자·체력
 bars(x,P);
 x.textAlign='center';for(const p of G.pops){const[X,Y]=P(p.x,p.y,p.z);const k=p.k/.85,s=p.s*(p.k<.1?.6+p.k*8:1.4-Math.min(.4,(p.k-.1)*4));x.globalAlpha=k>.7?(1-k)/.3:1;popText(x,''+p.t,X,Y-46*Math.min(1,k*2.2),s,p.c)}x.globalAlpha=1;
 if(G.red>0){let g=DOT.red;if(!g){g=DOT.red=mkC(256,118);const z=g.getContext('2d'),h=z.createRadialGradient(128,59,41,128,59,154);h.addColorStop(0,'rgba(255,30,30,0)');h.addColorStop(1,'rgba(255,30,30,1)');z.fillStyle=h;z.fillRect(0,0,256,118)}x.globalAlpha=Math.min(1,G.red*1.3);x.drawImage(g,0,0,VW,VH);x.globalAlpha=1}
 if(G.flash>0){x.fillStyle=`rgba(255,255,255,${G.flash*1.8})`;x.fillRect(0,0,VW,VH)}
 if(G.fade>0){x.fillStyle=`rgba(6,6,20,${Math.min(1,G.fade)})`;x.fillRect(0,0,VW,VH)}
 if(G.scr&&!G.scr.free){x.fillStyle='#06061a';const b=46*Math.min(1,G.scr.lt*4);x.fillRect(0,0,VW,b);x.fillRect(0,VH-b,VW,b)}
 G.cvx=clamp(((G.pcx===undefined?ox:G.pcx)-ox)*.5,-1,1);G.cvy=clamp(((G.pcy===undefined?oy:G.pcy)-oy)*.5,-1,1);G.pcx=ox;G.pcy=oy;if(M.pf>0)M.pf--;else{M.pf=2;preChunk(M,ox,oy);if(M.q&&M.q.length&&(G.scr||L()&&!L().mv&&!G.fight))bakeAll(M,0)}}
let GL;function glow(X,Y,r,c,a){if(!GL)GL={};let g=GL[c];if(!g){g=GL[c]=mkC(128,128);const x=g.getContext('2d'),q=x.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,`rgba(${c},1)`);q.addColorStop(.35,`rgba(${c},.42)`);q.addColorStop(1,`rgba(${c},0)`);x.fillStyle=q;x.fillRect(0,0,128,128)}const x=glow.x||X_();x.globalAlpha=a;x.drawImage(g,X-r,Y-r,r*2,r*2);x.globalAlpha=1}
const X_=()=>X;
const NLT={mudhouse:['255,180,90',120,.35,0],stent:['255,160,80',110,.3,0],well:['255,190,100',110,.5,0],hourglass:['255,210,100',170,.7,0],shipw:['255,190,90',150,.5,0]};
const LT={sncamp:['255,150,60',220,.4,0],snlamp:['255,200,110',130,1.1,0],cabin:['255,190,90',150,.4,0],icicle:['120,215,255',110,.4,0],icewall:['130,215,255',90,.5,0],bellC:['90,225,255',140,.9,0],floatbook:['90,225,255',120,.7,0],notedesk:['255,200,110',110,.7,0],sealstone:['255,220,120',150,.8,0],inkthorn:['70,215,255',110,.5,0],blueflame:['90,190,255',130,.9,0],bookshelf:['255,200,120',90,.8,0],inkpool:['60,220,255',110,.1,0],lamp:['255,190,90',150,.62,-6],stlamp:['255,215,120',170,1.3,0],candle:['255,180,90',130,.8,0],stlant:['255,190,100',120,.6,0],bluefl:['90,180,255',90,.3,0],stalag:['90,220,255',90,.4,0],minecart:['90,220,255',100,.5,0],camp:['255,150,60',210,.3,0],brazO:['255,150,60',190,.75,0],brazB:['90,190,255',190,.75,0],cmush:['70,210,255',90,.3,0],mailbox:['255,120,80',90,.55,0],altar:['140,255,170',150,.5,0],mhouse:['255,190,90',150,.4,0],hourglass:['255,210,100',170,.7,0],xtal:['90,200,255',160,.6,0],inkc:['60,220,255',130,.4,0]};
function lights(x,P,am){const k=MAP.A.theme=='desertN'?.42:.34+am*.6,fl=1+.07*Math.sin(G.t*9)+.05*Math.sin(G.t*23);const put=(n,a,b,z,s=1)=>{const l=LT[n]||(MAP.A.theme=='desertN'?NLT[n]:0);if(!l)return;const[X,Y]=P(a,b,z);if(X<-260||X>VW+260||Y<-200||Y>VH+260)return;glow(X+l[3],Y-l[2]*60*s,l[1]*(1+am*.5)*(l[0][0]=='2'?fl:1),l[0],k*(s<1?.6:1))};
 for(const e of G.ents){if(e.gone||e.hide)continue;const cx=e.x+(e.fw||1)/2,cy=e.y+(e.fh||1)/2;if(e.k=='braz'&&e.lit)put(e.blue?'brazB':'brazO',cx,cy,0);else if(e.k=='prop')put(e.n,cx,cy,0);else if(e.k=='altar')put('altar',cx,cy,0);else if(e.k=='chest'&&e.open&&e.ot<4)glow(...P(cx,cy,.4),130,'255,220,120',.5)}
 if(!MAP.gl)MAP.gl=[...MAP.deco,...MAP.trees].filter(d=>d.n=='cmush'&&h2(d.x*7|0,d.y*7|0,77)<.42);for(const d of MAP.gl)put('cmush',d.x,d.y,d.z||0,.7);
 for(const u of G.party)if(!u.dead){if(u.carry&&u.carry.fire)glow(...P(u.x,u.y,1.2),210,'255,150,60',.6);else if(am>.35&&u===L())glow(...P(u.x,u.y,.4),230,'255,226,170',.26)}
 for(const p of G.pj)glow(...P(p.x,p.y,p.z),46,p.hero?(p.k=='star'||p.k=='ring'?'255,210,100':p.k=='arrow'?'255,170,90':'90,220,255'):p.k=='dark'?'150,90,255':'255,170,90',.6)}
// 자주 그리는 동그라미는 미리 그려 둔 것을 쓴다
const DOT={};function dotC(c){let g=DOT[c];if(!g){g=DOT[c]=mkC(64,64);const q=g.getContext('2d');q.fillStyle=c;q.beginPath();q.arc(32,32,31,0,7);q.fill()}return g}
const shadow=(x,X,Y,r,a=.3)=>{const g=x.globalAlpha;x.globalAlpha=Math.min(1,g*a*(MAP&&MAP.A.shd||1));x.drawImage(dotC('rgb(18,14,44)'),X-r,Y+1-r*.46,r*2,r*.92);x.globalAlpha=g};
// 지금 누를 수 있는 물체 위에 뜨는 표시
// 나가는 곳: 바닥의 푸른 별과 글자, 화면 밖이면 가장자리 화살표
function exits(){const M=MAP;if(M.exs)return M.exs;const L=[];for(const z of G.zones)if(z.end&&!z.now){let b=null,bd=99;const cx=z.x+z.w/2,cy=z.y+z.h/2;for(let y=Math.floor(z.y);y<z.y+z.h;y++)for(let x=Math.floor(z.x);x<z.x+z.w;x++){if(blk(x+.5,y+.5)||M.A.at(x,y)=='#')continue;const d=Math.hypot(x+.5-cx,y+.5-cy);if(d<bd){bd=d;b=[x+.5,y+.5]}}if(b)L.push({x:b[0],y:b[1],f:z.f,z:1})}for(const e of M.A.ents)if(e.k=='warp'&&(e.end||e.nx))L.push({x:e.x+.5,y:e.y+.5,f:e.f,nx:e.nx&&e.to});return M.exs=L}
function exitSign(x,L,P){if(G.scr||G.mode!='play'||G.stage.tower||G.stage.rift)return;const g=GOAL[G.stage.id],last=g&&goalNow()==g[g.length-1][1];for(const e of L){if(!hasF(e.f))continue;const lb=e.nx?'다음 구역':'나가는 곳',[X,Y]=P(e.x,e.y);if(X>70&&X<VW-70&&Y>110&&Y<VH-30){popText(x,lb,X,Y-62+Math.sin(G.t*4)*4,30,'#8fe8ff');continue}
 if(!last&&!(e.nx&&!(G.run.st&&G.run.st['at:'+e.nx])))continue;const cx=VW/2,cy=VH/2,dx=X-cx,dy=Y-cy,k=Math.min((VW/2-150)/Math.max(1,Math.abs(dx)),(VH/2-120)/Math.max(1,Math.abs(dy))),A=cx+dx*k,B=cy+dy*k,a=Math.atan2(dy,dx),o=Math.sin(G.t*5)*5;x.save();x.translate(A+Math.cos(a)*o,B+Math.sin(a)*o);x.rotate(a);x.fillStyle='#10173a';x.beginPath();x.moveTo(34,0);x.lineTo(-8,-24);x.lineTo(-8,24);x.fill();x.fillStyle='#8fe8ff';x.beginPath();x.moveTo(27,0);x.lineTo(-4,-17);x.lineTo(-4,17);x.fill();x.restore();popText(x,lb,A-Math.cos(a)*92,B-Math.sin(a)*46+8,24,'#8fe8ff')}}
function hint(x,P){const e=G.near;if(!e||G.scr||G.mode!='play')return;const m=META.p[['npc','sign'].includes(e.k)?'b_talk':'b_hand'];if(!m||e.k=='npc'&&e.mark&&(typeof e.mark=='function'?e.mark():1))return;const[X,Y0]=P(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2),H={block:96,chest:70,lever:76,pot:66,sign:84,npc:112,altar:112,braz:92,mirror:100,door:150,bombplant:84,hook:130,ship:150}[e.k]||90,Y=Y0-H+Math.sin(G.t*5)*4;const h=hint['c'+m]||(hint['c'+m]=(()=>{const c=mkC(92,92);c.getContext('2d').drawImage(IMG['p'+m[0]],m[1],m[2],m[3],m[4],0,0,92,92);return c})());x.drawImage(h,X-23,Y-46,46,46)}
function heroDraw(x,u,P){const[X,Y]=P(u.x,u.y);shadow(x,X,Y,27);const ld=L(),me=u===ld,cv=!me&&ld&&!ld.dead&&!G.scr&&u.x+u.y>ld.x+ld.y&&Math.abs((u.x-u.y)-(ld.x-ld.y))<1.05&&u.x+u.y-ld.x-ld.y<1.9;u.cva=lerp(u.cva===undefined?1:u.cva,cv?.5:1,.2);if(me&&!G.scr&&G.party.length>1&&!u.z&&!u.hk){x.save();x.strokeStyle='#0c1840a0';x.lineWidth=6;x.beginPath();x.ellipse(X,Y,33,17,0,0,7);x.stroke();x.strokeStyle='#7be8ff';x.lineWidth=3;x.stroke();x.restore()}const bl=u.inv>0&&!u.sk&&u.hurt<=0&&u.dash<=0&&Math.floor(u.inv*14)%2;const br=u.mv?0:Math.sin(G.t*3.2+u.x)*.012;const bob=u.mv&&!u.atk?Math.abs(Math.sin(u.an*14))*3:0;
 let r=0;if(u.dash>0)r=0;const ms=u.fs&&SPR[u.fs];const hop=ms&&u.mv&&u.run&&!u.carry&&!u.grab&&u.dash<=0?(1+Math.cos(((u.ph||0)-.125)*12.566))*1.9:0;spr(x,ms?u.fs:u.s,u.fr||0,X,Y-(ms?hop:bob)-u.z*ZPX+3,u.flip,{a:u.hidA!==undefined?u.hidA:bl?.45:u.cva,qy:1+(ms?0:br),qx:1-(ms?0:br),white:u.hurt>.14?.8:0,r:u.grab&&u.grab.lean?u.grab.lean*(u.flip?-1:1)*.1:0});
 if(u.shield>0){x.strokeStyle='rgba(140,230,255,.75)';x.lineWidth=3;x.beginPath();x.ellipse(X,Y-40,36,48,0,0,7);x.stroke()}
 if(u.carry){const c=u.carry,cb=u.mv?Math.abs(Math.sin((u.ph||0)*6.283))*2:0,y=Y-98-cb-u.z*ZPX+(u.s=='h_tongtong'?6:0);if(c.k=='bombc'){prop(x,'bomb',X,y+6,{s:1+.06*Math.sin(G.t*20)});if(c.t<1.6&&Math.floor(G.t*12)%2)glow(X,y-16,50,'255,80,40',.6)}else if(c.k=='brazc')prop(x,c.e.blue?'brazB':'brazO',X,y+10,{s:.9});else prop(x,c.n,X,y+8,{s:.66})}
 if(u.cnt>0){x.save();x.globalCompositeOperation='lighter';glow(X,Y-42-u.z*ZPX,74+8*Math.sin(G.t*20),'90,225,255',.6);x.restore()}if(u===L()&&!G.scr){x.fillStyle='#7be8ff';x.strokeStyle='#14204a';x.lineWidth=4;const y=Y-(u.carry?172:116)-u.z*ZPX+Math.sin(G.t*5)*3;x.beginPath();x.moveTo(X-12,y);x.lineTo(X+12,y);x.lineTo(X,y+14);x.closePath();x.stroke();x.fill()}
 if(u.hk){const h=u.hk;const[a,b]=P(h.x,h.y,.7);x.strokeStyle='#ffd34a';x.lineWidth=4;x.beginPath();x.moveTo(X,Y-50-u.z*ZPX);x.lineTo(a,b);x.stroke()}}
function foeDraw(x,f,P){const[X,Y]=P(f.x,f.y),M=f.M;if(X<-200||X>VW+200||Y<-100||Y>VH+260)return;const sc=(M.sc||1)*(f.e.elite?1.2:1),z=(M.fly||0)*(1+.25*Math.sin(f.an*4))+(f.jz||0);if(!f.e.fake)shadow(x,X,Y,(M.mb?34:M.boss&&!M.hs?70:28)*sc,.3);if(f.e.elite&&!f.dead){const c={swift:'255,220,90',shield:'120,190,255',burst:'255,110,80'}[f.e.elite];x.globalCompositeOperation='lighter';glow(X,Y-34*sc,78,c,.38+.12*Math.sin(G.t*6));x.globalCompositeOperation='source-over'}if(f.arm>0){x.globalCompositeOperation='lighter';glow(X,Y-70,150,{ink:'70,160,255',sand:'255,200,90',ice:'150,225,255'}[f.e.arm]||'150,200,255',.5+.12*Math.sin(G.t*5));x.globalCompositeOperation='source-over'}const k=f.dead?f.dt/.6:0;const fr=(M.boss&&!M.mb?0:M.r*4)+(f.fr||0);const w=f.atk&&f.atk.t<(f.atk.a?f.atk.a.w:0);
 spr(x,f.s,fr,X+(w?rnd(-1.5,1.5):0)+(f.hit>0?rnd(-3,3):0),Y-z+3,f.flip,{base:M.hs,wp:M.hs?'-':undefined,s:sc,a:f.dead?1-k:1,white:f.flash>0?(f.M.boss?.4:.8):f.dead?.6:(w&&Math.floor(G.t*16)%2?.28:0),qy:f.dead?1-k*.6:1+Math.sin(f.an*(f.stun>0?14:4))*.018,qx:f.dead?1+k*.3:1});
 if(f.stun>0&&!f.dead){const h=(M.boss&&!M.hs&&!M.mb?150:92)*sc;for(let i=0;i<3;i++){const a=G.t*5+i*2.1;x.font='20px GF';x.fillStyle='#ffe27a';x.textAlign='center';x.fillText('★',X+Math.cos(a)*26*sc,Y-h+Math.sin(a)*8)}}}
function pjDraw(x,p,P){const[X,Y]=P(p.x,p.y,p.z);shadow(x,...P(p.x,p.y),9,.2);const an=Math.atan2((p.vx+p.vy)*HH,(p.vx-p.vy)*HW);x.save();x.translate(X,Y);if(p.k=='arrow'){x.rotate(an);const s=p.big?1.3:1;x.scale(s,s);x.fillStyle='#3a2416';x.fillRect(-24,-3,40,6);x.fillStyle='#c98a4a';x.fillRect(-23,-1.5,38,3);x.fillStyle='#fff4d0';x.strokeStyle='#3a2416';x.lineWidth=2;x.beginPath();x.moveTo(26,0);x.lineTo(12,-7);x.lineTo(12,7);x.closePath();x.stroke();x.fill();x.fillStyle='#ff8a4a';x.fillRect(-26,-6,9,12)}
 else if(p.k=='ring'){x.rotate(p.t*22);x.lineWidth=11;x.strokeStyle='#4a2410';x.beginPath();x.ellipse(0,0,17,17,0,0,7);x.stroke();x.lineWidth=6;x.strokeStyle='#ffd34a';x.stroke()}
 else if(p.k=='snow'){x.rotate(p.t*9);x.fillStyle='#3f78b8';x.beginPath();x.arc(0,0,11,0,7);x.fill();x.fillStyle='#e6f6ff';x.beginPath();x.arc(-1,-1,8.4,0,7);x.fill();x.fillStyle='#fff';x.fillRect(-4,-5,4,4)}
 else if(p.k=='stone'){x.fillStyle='#2a2430';x.beginPath();x.arc(0,0,9,0,7);x.fill();x.fillStyle='#b8b0b8';x.beginPath();x.arc(-1,-1,6.4,0,7);x.fill()}
 else if(p.k=='seed'){x.rotate(p.t*14);x.fillStyle='#3a2410';x.beginPath();x.ellipse(0,0,12,8,0,0,7);x.fill();x.fillStyle='#d8a050';x.beginPath();x.ellipse(-1,-1,8.5,5,0,0,7);x.fill()}
 else{const c={ink:['#0f1b3a','#4fd8ff'],inkB:['#0f1b3a','#9ff0ff'],dark:['#1c0f38','#a86bff'],star:['#6a4a10','#ffe27a']}[p.k]||['#222','#fff'],r=(p.k=='inkB'?18:p.k=='dark'?11:12)*(1+.12*Math.sin(p.t*30));x.fillStyle=c[0];x.beginPath();x.arc(0,0,r+3,0,7);x.fill();x.fillStyle=c[1];x.beginPath();x.arc(0,0,r,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-r*.25,-r*.25,r*.42,0,7);x.fill()}x.restore()}
function drawTele(x,t,P){const k=clamp(t.t/t.d,0,1);x.save();const[X,Y]=P(t.x,t.y);x.transform(HW,HH,-HW,HH,X,Y);const path=r=>{x.beginPath();if(t.sh=='circ')x.arc(0,0,r,0,7);else if(t.sh=='ringT'){x.arc(0,0,t.r,0,7);x.arc(0,0,t.r1,0,7,true)}else if(t.sh=='cone'){x.moveTo(0,0);x.arc(0,0,r,t.an-t.wd,t.an+t.wd);x.closePath()}else{x.rotate(t.an);x.rect(-.2,-t.wd,r+.2,t.wd*2);x.rotate(-t.an)}};
 path(t.r);x.fillStyle=`rgba(255,40,30,${.16+.08*Math.sin(G.t*14)})`;x.fill('evenodd');path(t.sh=='ringT'?t.r:t.r*k);x.fillStyle=`rgba(255,60,30,${t.sh=='ringT'?k*.38:.34})`;x.fill('evenodd');path(t.r);x.lineWidth=.13;x.strokeStyle='rgba(70,0,20,.6)';x.stroke();x.lineWidth=.06;x.strokeStyle=k>.72&&Math.floor(G.t*18)%2?'#fff':'rgba(255,214,150,.98)';x.stroke();x.restore()}
function fxDraw(x,P){x.save();for(const f of G.fx){const k=f.t/f.d;if(f.n=='ghost'){const[X,Y]=P(f.x,f.y);x.globalCompositeOperation='source-over';spr(x,f.u,f.f,X,Y+3-(f.z||0)*ZPX,f.fl,{a:.42*(1-k),white:.55});continue}if(f.n=='arrowfall'){const[X,Y]=P(f.x,f.y,(1-k)*3);x.globalCompositeOperation='source-over';x.fillStyle='#3a2416';x.fillRect(X-3,Y-44,6,44);x.fillStyle='#ffb060';x.fillRect(X-1.5,Y-44,3,40);continue}
  const D=FXD[f.n];if(!D)continue;const im=srcC(D[0]);if(!im)continue;const c=f.lp?(k<.12?0:k>.92?3:k>.8?2:1):Math.min(3,Math.floor(k*4)),cs=im.width/4,rh=im.height/(D[2]||4);let[X,Y]=P(f.x,f.y,f.z);X+=f.ox||0;x.globalCompositeOperation='lighter';x.save();x.translate(X,Y);if(f.r&&((f.n=='slash'||f.n[2]=='_')||f.rot))x.rotate(f.r);if(f.fx_)x.scale(-1,1);const s=f.s*(f.lp?1+.05*Math.sin(f.t*22):1+k*.14);const iy=(f.n=='slash'||f.n[2]=='_')?.72*(f.fy||1):1;x.scale(1,iy);x.globalAlpha=(k>.75?(1-k)*4:1)*(f.al||1)*(G.boss&&!G.boss.dead&&(f.n=='hit'||f.n[1]=='_'&&f.n[0]=='k'||f.n=='ink')?.55:1);if(D[2]){const w=s*.66,sh=w*rh/cs,ga=x.globalAlpha,dr=()=>x.drawImage(im,c*cs+2,D[1]*rh+2,cs-4,rh-4,-w/2,-sh*(D[3]||.8),w,sh);x.globalCompositeOperation='source-over';dr();x.globalCompositeOperation='lighter';x.globalAlpha=ga*.22;dr();x.restore();continue}const ay=f.n=='boom'||f.n=='pillar'||f.n=='heal'||f.n=='ink'?.72:.5;x.drawImage(im,c*cs+2,D[1]*cs+2,cs-4,cs-4,-s/2,-s*ay,s,s);x.restore()}x.restore();x.globalAlpha=1;x.globalCompositeOperation='source-over';if(G.fx.some(f=>FXD[f.n]&&FXD[f.n][2]))for(const u of G.party)if(u.sk&&!u.sk.hide&&!u.dead)heroDraw(x,u,P)}
function entDraw(x,e,P,vis,add){const fw=e.fw||1,fh=e.fh||1;let ex=e.x+fw/2,ey=e.y+fh/2;if(e.k=='drop'||e.k=='fly'){ex=e.x;ey=e.y}const[X,Y]=P(ex,ey);if(!vis(X,Y,260))return;const key=ex+ey;
 if(gimEnt(x,e,X,Y,key,add,P))return;
 switch(e.k){
 case'plate':case'warp':case'tbr':return;
 case'worm':{wormDraw(x,e,P,add);if(!e.on||e.zz>0||getF(e.set)||e.wx===undefined)return;const[a,b]=P(e.wx,e.wy);add(e.wx+e.wy,()=>{const w=1+.08*Math.sin(G.t*13);shadow(x,a,b+6,78*w,.34);for(const[c,rx,ry,dx,dy]of[['#8a5a28',60,29,0,1],['#c8924e',56,26,0,-3],['#e6bd78',46,20,-4,-10],['#f8e0aa',26,10,-9,-17]]){x.fillStyle=c;x.beginPath();x.ellipse(a+dx,b+dy,rx*w,ry*w,0,0,7);x.fill()}});return}
 case'flipper':add(key,()=>{shadow(x,X,Y+2,46,.28);flipDraw(x,e,X,Y)});return;
 case'kitty':add(key,()=>{const j=e.home?0:e.mv?Math.abs(Math.sin(e.an*(e.go?17:8)))*(e.go?11:4):0;shadow(x,X,Y,19);spr(x,'npc3',e.home?(G.t-(e.hp1||(e.hp1=G.t))<1.2?3:0):e.mv?1+Math.floor(e.an*(e.go?11:6))%2:0,X,Y+3-j,e.flip,{s:.86,r:e.mv&&e.go?Math.sin(e.an*17)*.07:0,qy:1+(e.mv?0:Math.sin(G.t*3+e.i)*.02)})});return;
 case'prop':{if(e.flat||e.n=='rug'||e.n=='bridge'||e.n=='inkpool')return;let a=1;const u=L();if(u&&key>u.x+u.y&&['tree','bigtree','pine','mhouse','arch','rootarch','mudhouse','stent'].includes(e.n)){const[LX,LY]=P(u.x,u.y);if(Math.abs(LX-X)<PD[e.n][0]*.42&&LY<Y&&LY>Y-propH(e.n,e.s||1))a=.42}add(key+(e.ko||0),()=>{if(SOL[e.n]&&!e.sunk&&!e.ns)shadow(x,X,Y+2,PD[e.n][0]*(e.s||1)*.4,.26);prop(x,e.n,X,Y+(e.sunk?46:0)+(e.dy||0),{s:e.s,flip:e.flip,a});if(e.n=='camp')flame(x,X,Y-30,1)});return}
 case'npc':add(key+(e.ko||0),()=>{const z=(e.z||0)*ZPX,A=e.t0?Math.min(1,(G.t-e.t0)*5):1;if(e.pr){if(!e.ns)shadow(x,X,Y+2,34,.28);prop(x,e.pr,X+(e.shk||e.sk2&&(G.t+e.x*.7)%3.4<.35?Math.sin(G.t*40)*2.4:0),Y+4,{s:e.sc||1});return}if(!e.ns)shadow(x,X,Y-z,e.bs?64:26);if(e.bs)spr(x,e.bs[0],e.bs[1],X,Y+3,e.flip,{s:e.bs[2],qy:1+Math.sin(G.t*3)*.018});else if(HERO[e.s])spr(x,'h_'+e.s,e.pf||0,X,Y+3-z-(1-A)*26,e.flip,{qy:1+Math.sin(G.t*3+e.x)*.014,a:A});else spr(x,...npcF(e.s),X,Y+3-z-(1-A)*26,e.flip,{qy:1+Math.sin(G.t*2.6+e.x)*.016,s:e.sc||1,a:e.gh?.45*A:A});if(e.want!==undefined&&!G.scr){prop(x,'parcel1',X,Y-112+Math.sin(G.t*4)*4,{s:.62})}const m=e.mark&&(typeof e.mark=='function'?e.mark():hasF(e.mf)?e.mark:null);if(m&&!G.scr){x.font='34px GF';x.textAlign='center';x.lineWidth=6;x.strokeStyle='#2a1a10';const y=Y-108+Math.sin(G.t*4)*4;x.strokeText(m,X,y);x.fillStyle=m=='?'?'#7be8ff':'#ffd34a';x.fillText(m,X,y)}});return;
 case'chest':{if(!hasF(e.need))return;add(key,()=>{const o=e.open,n=(e.big?'chestB':'chestS')+(o?'o':'');shadow(x,X,Y+2,e.big?44:32,.28);const j=o&&e.ot<.25?1+(.25-e.ot)*.8:1+(o?0:Math.max(0,Math.sin(G.t*3+e.x)-.93)*.8);prop(x,n,X,Y+4,{s:j,flip:e.flip})});return}
 case'block':{let bx=ex,by=ey;if(e.mvT>0){const k=e.mvT/(e.mvD||.26);bx=lerp(e.x,e.fx,k)+.5;by=lerp(e.y,e.fy,k)+.5}const[a,b]=P(bx,by);add(bx+by,()=>{shadow(x,a,b+8,50,.24);prop(x,'block',a,b);if(G.near===e)glow(a,b-34,84,'255,226,130',.42+.12*Math.sin(G.t*5))});return}
 case'ship':add(key+2,()=>{const b=Math.sin(G.t*1.5)*7;prop(x,'ship',X,Y+(e.dy||0)+b,{s:e.s||1,flip:e.flip});glow(X-20,Y-90+b,150,'255,200,110',.3)});return;
 case'gate':case'door':{const n=e.n||(e.k=='gate'?'gate':'door'),gs=(e.fw||1)+(e.fh||1)>2?1.14:.8;add(key,()=>{if(e.open){e.ga=Math.min(1,(e.ga===undefined?1:e.ga)+DT*3);if(e.ga<1)prop(x,n,X,Y+8+e.ga*64,{flip:e.ax=='x',a:1-e.ga,s:gs});return}prop(x,n,X,Y+8,{flip:e.ax=='x',s:gs});if(e.k=='door'&&e.key){prop(x,'i_lock',X,Y-40+Math.sin(G.t*3)*3,{s:.7})}});return}
 case'lever':add(key,()=>{shadow(x,X,Y+2,34,.25);prop(x,'lever',X,Y+4,{flip:!!e.on});if(e.num){x.font='26px GF';x.textAlign='center';x.lineWidth=5;x.strokeStyle='#1a1430';x.strokeText(e.num,X,Y-66);x.fillStyle='#ffe27a';x.fillText(e.num,X,Y-66)}});return;
 case'braz':add(key,()=>{shadow(x,X,Y+2,30,.28);prop(x,e.lit?(e.blue?'brazB':'brazO'):'braz',X,Y+2,{qy:e.lit?1+Math.sin(G.t*11+e.x)*.02:1})});return;
 case'bombplant':add(key,()=>{shadow(x,X,Y+2,36,.25);prop(x,'bombplant',X,Y+4,{s:e.cd>0?.82:1+Math.sin(G.t*2.4)*.015})});return;
 case'pot':add(key,()=>{shadow(x,X,Y+1,28,.26);prop(x,e.n||'parcels',X,Y+4,{s:e.s||.78})});return;
 case'crack':add(key,()=>{shadow(x,X,Y+2,50,.28);prop(x,'crack',X,Y+6,{s:e.s||1})});return;
 case'thorn':add(key,()=>{prop(x,'thorn',X,Y+6,{flip:e.ax=='x',s:1.05,a:e.bt?1-e.bt/1.3:1});if(e.bt)flame(x,X,Y-20,1.6)});return;
 case'icew':add(key,()=>{shadow(x,X,Y+2,46,.2);prop(x,'icewall',X,Y+6,{a:e.bt?1-e.bt/1.3:.96,s:1.02})});return;
 case'hfire':add(key,()=>{shadow(x,X,Y+2,40,.2);prop(x,'sncamp',X,Y+6,{a:e.cd>0?.45:1});if(!(e.cd>0))flame(x,X,Y-30,1.1)});return;
 case'bell':add(key,()=>{shadow(x,X,Y+2,40,.28);prop(x,G.F.then?'bellB':'bellC',X,Y+5,{r:e.cd>0?Math.sin(e.cd*26)*.05*e.cd:0});if(!G.F.then)glow(X,Y-60,90,'90,220,255',.3)});return;
 case'memo':if(!hasF(e.f))return;add(key,()=>{const b=Math.sin(G.t*3+e.x)*5;shadow(x,X,Y,15,.25);x.globalCompositeOperation='lighter';glow(X,Y-34+b,86,'90,230,255',.6);x.globalCompositeOperation='source-over';prop(x,'i_memo',X,Y-12+b,{s:1})});return;
 case'altar':add(key,()=>{shadow(x,X,Y+2,52,.28);prop(x,'altar',X,Y+6)});return;
 case'sign':add(key,()=>{shadow(x,X,Y+1,26,.25);prop(x,'sign',X,Y+3,{flip:e.flip})});return;
 case'hook':add(key,()=>{shadow(x,X,Y+2,28,.28);prop(x,META.p.hookp?'hookp':'pillar',X,Y+4,{s:META.p.hookp?1:.7});if(SAVE.tools.hook&&G.near===e)glow(X,Y-60,70,'255,220,110',.5)});return;
 case'mirror':add(key,()=>{shadow(x,X,Y+2,34,.28);prop(x,'mirror',X,Y+4,{flip:(e.rot||0)%2==1})});return;
 case'sun':add(key,()=>{shadow(x,X,Y+2,34,.28);prop(x,'hourglass',X,Y+4,{s:.62});glow(X,Y-48,90,'255,220,120',.5)});return;
 case'sunT':add(key,()=>{shadow(x,X,Y+2,30,.28);prop(x,'xtal',X,Y+4);if(e.lit)glow(X,Y-50,110,'255,230,140',.8)});return;
 case'star':case'stamp':case'key':case'item':{if(!hasF(e.f))return;const n={star:'i_starp',stamp:'i_stamp',key:'i_key',item:e.ic||'i_letter'}[e.k];add(key,()=>{const b=Math.sin(G.t*3+e.x)*5,r=e.k=='star'?1.05:e.k=='item'?.9:.62;shadow(x,X,Y,15,.25);x.globalCompositeOperation='lighter';if(!e.ghost)glow(X,Y-34+b,e.k=='star'?80:e.k=='item'?84:46,e.k=='stamp'?'190,140,255':'255,215,100',.55);x.globalCompositeOperation='source-over';prop(x,n,X,Y-14+b,{s:r,a:e.ghost?.45:1})});return}
 case'drop':add(key,()=>{const y=Y-e.z*ZPX-6;shadow(x,X,Y,9,.22);if(e.d=='con')glow(X,y-16,46,'255,226,130',.6);prop(x,e.d=='gold'?'i_gold':e.d=='con'?CON[e.n].i:'i_potion',X,y+6,{s:e.d=='gold'?.4:.55})});return;
 case'fly':add(key+.3,()=>{shadow(x,X,Y,16,.25);const c=e.c;prop(x,c.k=='objc'?c.n:'bomb',X,Y-e.z*ZPX+20,{s:c.k=='objc'?.66:1,r:e.t*7})});return;
 case'fxl':add(key,()=>{shadow(x,X,Y,18,.3);prop(x,e.n,X,Y+4,{s:1+.1*Math.sin(G.t*26)})});return}}
function flame(x,X,Y,s){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const a=G.t*6+i*1.7,h=(a%1.6)/1.6;glow(X+Math.sin(a*2)*7*s,Y-h*26*s,15*s*(1-h),'255,150,50',.55*(1-h))}x.restore()}
// 글자는 한 번 그려 둔 것을 늘이고 줄여 쓴다(테두리 글자를 매번 새로 그리면 느리다)
const PT=new Map(),PS=52;function glyph(t,c){const k=c+t;let g=PT.get(k);if(g)return g;if(PT.size>220)PT.clear();if(!glyph.m)glyph.m=mkC(4,4).getContext('2d');glyph.m.font=PS+'px GF,sans-serif';const w=glyph.m.measureText(t).width,cv=mkC(w+16,PS*1.5),q=cv.getContext('2d');q.font=PS+'px GF,sans-serif';q.lineWidth=10;q.lineJoin='round';q.strokeStyle='rgba(26,16,40,.95)';q.strokeText(t,8,PS*1.08);q.fillStyle=c;q.fillText(t,8,PS*1.08);g={cv,w};PT.set(k,g);return g}
function popText(x,t,X,Y,s,c){const k=s/PS,num=/^[+]?\d+$/.test(t),L=num?[...t].map(a=>glyph(a,c)):[glyph(t,c)];let w=0;for(const g of L)w+=g.w;let q=X-w*k/2;for(const g of L){x.drawImage(g.cv,q-8*k,Y-PS*1.08*k,g.cv.width*k,g.cv.height*k);q+=g.w*k}}
function bars(x,P){for(const f of G.foes){if(f.dead||f.gone||f.M.boss||!f.aggro||f.e.passive)continue;const[X,Y]=P(f.x,f.y);const y=Y-(f.M.sc?116:98)-(f.M.fly||0),w=f.M.heavy?76:56;x.fillStyle='rgba(16,12,34,.85)';x.beginPath();x.roundRect(X-w/2-2,y-2,w+4,11,5);x.fill();x.fillStyle='#ff5a4a';x.beginPath();x.roundRect(X-w/2,y,Math.max(3,w*f.hp/f.mhp),7,3.5);x.fill();if(f.ail>0){x.fillStyle='#7be8ff';x.fillRect(X-w/2,y+9,w*Math.min(1,f.ail/(f.M.heavy?90:70)),2.6)}}}

// 종이 다리 한 칸
function paperTile(x,X,Y,on){x.save();x.translate(X,Y+(on?0:4));x.globalAlpha=on?1:.16+.06*Math.sin(G.t*3+X);x.fillStyle='#4a3a28';x.beginPath();x.moveTo(0,-HH+6);x.lineTo(HW,6);x.lineTo(0,HH+6);x.lineTo(-HW,6);x.fill();const sd=MAP.A.pen;x.fillStyle=on?(sd?'#e6c285':'#f4e6c4'):sd?'#c8a878':'#9fe8ff';x.beginPath();x.moveTo(0,-HH);x.lineTo(HW,0);x.lineTo(0,HH);x.lineTo(-HW,0);x.fill();x.strokeStyle=sd?'rgba(176,132,74,.5)':'rgba(120,90,60,.55)';x.lineWidth=2;for(let i=-2;i<3;i++){x.beginPath();x.moveTo(-26+i*9,-6+i*7);x.lineTo(16+i*9,-24+i*7+14);x.stroke()}x.restore()}
// 날씨: 눈, 눈보라, 낙엽, 모래, 종잇조각
const SB=[];function weather(x,ox,oy){SB.length=0;const w=MAP.A.wx||MAP.T.wx;if(!w)return;const N0={snow:70,storm:150,leaf:14,dust:26,page:22}[w],t=G.t;x.save();for(let i=0;i<N0;i++){const a=h2(i,1),b=h2(i,2),c=h2(i,3),sp=w=='storm'?[-620-300*c,260+120*a]:w=='snow'?[-34+30*Math.sin(t*.6+i),70+70*c]:w=='dust'?[230+160*c,16]:w=='leaf'?[-40,46+30*c]:[-22+20*Math.sin(t*.4+i),26+26*c],pr=.7+c*.5;const X=((a*VW*1.4+t*sp[0]+ox*pr)%(VW+80)+VW+80)%(VW+80)-40,Y=((b*VH*1.4+t*sp[1]+oy*pr)%(VH+80)+VH+80)%(VH+80)-40;
 if(w=='snow'){x.fillStyle='#fff';x.globalAlpha=.35+.5*c;const s=2.5+4*c;x.fillRect(X,Y,s,s)}else if(w=='storm'){const z=Math.min(2,c*3|0);(SB[z]=SB[z]||[]).push(X,Y,X+34+20*c,Y-15)}else if(w=='dust'){x.fillStyle='#ffe0a0';x.globalAlpha=.12+.2*c;x.fillRect(X,Y,16+26*c,2)}else{x.globalAlpha=.75;x.translate(X,Y);x.rotate(t*(.6+c)+i);const s=w=='leaf'?7:10+6*c;x.scale(1,Math.abs(Math.sin(t*1.3+i*2))*.8+.2);x.fillStyle=w=='leaf'?(c>.5?'#c8e05a':'#ffb84a'):'#f4ead0';x.fillRect(-s,-s*.6,s*2,s*1.2);if(w=='page'){x.fillStyle='#b8a888';x.fillRect(-s*.6,-s*.2,s*1.2,1.6);x.fillRect(-s*.6,s*.15,s,1.6)}x.setTransform(Q,0,0,Q,0,0)}}for(let z=0;z<3;z++)if(SB[z]){const l=SB[z],c=(z+.5)/3;x.strokeStyle='#eef8ff';x.globalAlpha=.25+.45*c;x.lineWidth=1.5+2.5*c;x.beginPath();for(let i=0;i<l.length;i+=4){x.moveTo(l[i],l[i+1]);x.lineTo(l[i+2],l[i+3])}x.stroke()}
 if(w=='storm'){x.globalAlpha=.16+.05*Math.sin(t*2);x.fillStyle='#dcecff';x.fillRect(0,0,VW,VH)}x.restore();x.globalAlpha=1;x.setTransform(Q,0,0,Q,0,0)}

function warmArt(){}

// 나무 뒤에 선 사람 비쳐 보이기: 가리는 것들을 따로 겹쳐 그린 한 장을 옅게 얹는다(하나씩 옅게 그리면 순서가 비쳐 네모가 보인다).
// 벽은 비치지 않으므로, 나무에 덮이지 않은 벽 모양만큼은 그대로 다시 얹는다.
const STH=[mkC(8,8),mkC(8,8)];
function seeThru(x,M,o,ox,oy,a,t,b){const w=Math.ceil((b[2]-a)*Q)+2,h=Math.ceil((b[3]-t)*Q)+2;
 const lay=(i,op)=>{const c=STH[i],g=c.getContext('2d');if(op=='new'){if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h)}}g.setTransform(Q,0,0,Q,-a*Q,-t*Q);return g};
 const put=(i,al)=>{x.globalAlpha=al;x.drawImage(STH[i],0,0,w,h,a,t,w/Q,h/Q)};
 let g=lay(0,'new'),wl=0;for(const q of o){stDraw(g,M,q,ox,oy,1/Q);if(!q.big)wl=1}put(0,.42);
 if(wl){g=lay(1,'new');for(const q of o){g.globalCompositeOperation=q.big?'destination-out':'source-over';stDraw(g,M,q,ox,oy,1/Q)}g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.drawImage(STH[0],0,0,w,h,0,0,w,h);g.globalCompositeOperation='source-over';put(1,1)}x.globalAlpha=1}

// 말소리 높이(낮고 부드럽게)
const VOICE={haram:262,danpung:294,mio:233,tongtong:147,postm:165,songi:131,nameless:175,kid:330,baekseol:247,rua:294,geomun:196,sera:277,deer:165,sphinx:185,haru:349,eoje:220,sobok:123,unread:104,snowp:311,foxma:277,boyh:392,girlh:415,bear:147,pengb:370,rabbit:262,grandma:185,fairy:311};
// ===== 연출 스크립트 =====
function runScr(gen,free){if(!gen||!gen.next)return;if(G.scr){(G.scrQ=G.scrQ||[]).push([gen,free]);return}G.scr={gen,cur:null,lt:0,free,res:undefined};if(!free){G.inp.x=G.inp.y=0;G.inp.atk=0;document.body.classList.add('cine');$('arean').className='';$('ipk').className='';$('bSkip').style.display=G.stage&&!G.auto?'block':'none'}for(const p of G.party){p.mv=0;p.atk=null}if(!free){rally();spread()}G.near=null;actLabel()}
// 이야기가 시작되면 쓰러진 동료를 일으키고 멀리 있는 동료를 대장 곁으로 부른다(싸우는 중에는 그대로 둔다)
function rally(){let u=L();if(!u||u.hk||G.foes.some(f=>!f.dead&&!f.gone&&f.aggro&&!f.e.passive&&dist(f.x,f.y,u.x,u.y)<12))return;const X=u.x,Y=u.y;let up=0;
 for(const p of G.party){const d=p.dead;if(d){p.dead=false;p.hp=Math.max(p.hp,p.mhp*.3);p.hurt=0;p.pose=0;p.atk=null;p.sk=null;p.dash=0;p.z=0;p.kx=p.ky=0;p.inv=1;up=1}
  if(p!==u&&(d||dist(p.x,p.y,X,Y)>4)){let b=null;for(let i=0;i<16&&!b;i++){const a=i*2.4+.6,r=1.2+(i>>3)*.5,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r;if(!blk(x,y)&&los(X,Y,x,y)&&!G.party.some(q=>q!==p&&!q.dead&&dist(q.x,q.y,x,y)<.7))b=[x,y]}[p.x,p.y]=b||[X,Y];p.tr=[];p.vx=p.vy=0;faceTo(p,X-p.x+.01,Y-p.y)}}
 // 쓰러져서 바뀐 대장은 원래 대장에게 돌려준다
 const w=G.run.ldw;if(up&&w&&G.party[G.lead]&&G.party[G.lead].hero==w[1]){const i=G.party.findIndex(p=>p.hero==w[0]);if(i>=0)G.lead=i}G.run.ldw=null;if(up)hud()}
// 대화가 시작되면 동료들이 겹치지 않게 양옆으로 벌려 선다
function spread(){const u=L();if(!u)return;const used=[{x:u.x,y:u.y},...G.ents.filter(e=>e.k=='npc'&&!e.gone&&!e.hide).map(e=>({x:e.x+.5,y:e.y+.5}))];for(const p of G.party){if(p===u||p.dead)continue;p.cT=null;let b=null,bd=99;for(let i=0;i<24;i++){const a=i/12*3.1416,r=i<12?1.15:1.75,x=u.x+Math.cos(a)*r,y=u.y+Math.sin(a)*r;if(blk(x,y)||[.2,.35,.5,.65,.8].some(k=>blk(lerp(u.x,x,k),lerp(u.y,y,k)))||[.2,.35,.5,.65,.8].some(k=>blk(lerp(p.x,x,k),lerp(p.y,y,k))))continue;const n=Math.min(...used.map(q=>Math.hypot(isoX(q.x,q.y)-isoX(x,y),(isoY(q.x,q.y)-isoY(x,y))*1.3))),s=(n<78?78-n:0)*.12+dist(x,y,p.x,p.y)*.5+r*.4;if(s<bd){bd=s;b=[x,y]}}if(b&&dist(b[0],b[1],p.x,p.y)<4){p.cT=[...b,1.2];used.push({x:b[0],y:b[1]})}}}
function stepScr(dt){const s=G.scr;s.lt+=dt;for(let i=0;i<30;i++){if(s.cur){const r=s.cur.up(dt);if(r===undefined||r===false)return;s.res=r===true?undefined:r.v;s.cur=null}let n;try{n=s.gen.next(s.res)}catch(e){console.error('연출 오류',e);n={done:true}}if(n.done){endScr();return}s.cur=n.value&&n.value.up?n.value:null;dt=0}}
function endScr(){G.scr=null;for(const e of G.ents)if(e.tmp&&!e.gone){e.gone=true;part(e.x+.5,e.y+.5,.5,['#fff6d8','#ffe27a'],10,1.4,6,-1,.6)}$('bub').style.display='none';G.cam.tg=null;document.body.classList.remove('cine');for(const p of G.party){p.sm=0;p.tr=[]}for(const f of G.foes){f.sm=0;f.pf=undefined}G.fd=1;if(!(G.scrQ&&G.scrQ.length))G.ff=0;$('bSkip').style.display='none';if(G.scrQ&&G.scrQ.length){const[g,f]=G.scrQ.shift();runScr(g,f)}actLabel()}
function who(w){if(!w)return null;if(typeof w=='object')return w;return G.party.find(p=>p.hero==w&&!p.dead)||G.ents.find(e=>e.k=='npc'&&(e.id||e.s)==w&&!e.gone&&!e.hide)||G.foes.find(f=>(f.e.id||f.e.t)==w&&!f.dead)}
const wx=o=>o.fw||o.k=='npc'?[o.x+(o.fw||1)/2,o.y+(o.fh||1)/2]:[o.x,o.y];
// 편성에 없는 동료가 말할 때 곁에 잠깐 나타난다
function popIn(id){const u=L();if(!u)return null;const used=[...G.party,...G.ents.filter(e=>e.k=='npc'&&!e.gone&&!e.hide).map(e=>({x:e.x+.5,y:e.y+.5}))];let b=null,bd=99;for(let i=0;i<24;i++){const a=i/24*6.283,r=i%2?1.5:2.3,x=u.x+Math.cos(a)*r,y=u.y+Math.sin(a)*r;if(blk(x,y)||!los(u.x,u.y,x,y))continue;const n=Math.min(...used.map(q=>dist(q.x,q.y,x,y)));const s=(n<.95?(1.2-n)*6:0)+r+(Math.sin(a)+Math.cos(a)<0?0:.4);if(s<bd){bd=s;b=[x,y]}}if(!b)b=[u.x+.3,u.y+.3];const e={k:'npc',s:id,x:b[0]-.5,y:b[1]-.5,i:900+G.ents.length,solid:false,tmp:1,t0:G.t,flip:b[0]-b[1]>u.x-u.y};G.ents.push(e);sfx('step');part(b[0],b[1],.4,['#fff6d8','#ffe27a'],8,1.2,6,-1,.5);return e}
function bubble(w,t,opts){let o={t:0,n:0,done:false,sel:-1,ob:null};const el=$('bub'),key=typeof w=='string'?w:w&&(w.s&&w.k=='npc'?w.s:w.hero)||null;
 return{up(dt){if(!o.on){o.on=1;o.ob=who(w)||(typeof w=='string'&&HERO[w]?popIn(w):null);G.bub=o;el.style.display='block';const f=key&&(FACE[key]||FACE[key.split('_')[0]]);el.className=w?(f?'':'nof'):'nar';$('bubF').style.display=f?'block':'none';if(f)$('bubF').style.backgroundImage=`url(a/${f}.webp)`;const nm=key?(HERO[key]?HERO[key].n:NAME[key]||NAME[key.split('_')[0]]):'';$('bubN').textContent=nm||'';$('bubN').style.display=nm?'block':'none';$('bubT').textContent='';$('bubO').innerHTML='';if(o.ob&&!G.cam.hold)G.cam.tg={x:wx(o.ob)[0],y:wx(o.ob)[1]};G.tap=0;
   o.full=t;const g=$('bubG');g.textContent=t}
  o.t+=dt;const n=Math.min(t.length,Math.floor(o.t*34));if(n>o.n){if(n%3==0&&t[n-1]!=' '&&t[n-1]!='…'){sfx.p=VOICE[key&&key.split('_')[0]]||(w?250:200);sfx('talk',.075)}o.n=n;$('bubT').textContent=t.slice(0,n)}
  bubPos(o);
  if(G.auto||G.ff&&!opts){G.tap=0;if(opts)return{v:G.auto===2?1:0};el.style.display='none';return true}
  if(G.tap){G.tap=0;if(o.n<t.length){o.t=99;o.n=t.length;$('bubT').textContent=t}else if(!opts){sfx('page');el.style.display='none';return true}}
  if(opts&&o.n>=t.length&&!o.op){o.op=1;$('bubO').innerHTML=opts.map((q,i)=>`<button data-i="${i}">${q}</button>`).join('');for(const b of $('bubO').children)b.onclick=ev=>{ev.stopPropagation();o.sel=+b.dataset.i;sfx('click')}}
  if(opts&&o.sel>=0){el.style.display='none';return{v:o.sel}}return false}}}
function bubPos(o){const el=$('bub');if(!o.ob){el.style.left=VW/2+'px';el.style.top=VH-70+'px';el.style.setProperty('--ax','0px');el.classList.add('noar');return}el.classList.remove('noar');const[a,b]=wx(o.ob);const X=isoX(a,b)-G.cam.x+VW/2,Y=isoY(a,b)-G.cam.y+VH/2-(o.ob.M&&o.ob.M.boss&&!o.ob.M.hs&&!o.ob.M.mb||o.ob.bs?178:112)-(o.ob.z||0)*ZPX;const w=el.offsetWidth/2+16,x=clamp(X,w,VW-w),y=clamp(Y,el.offsetHeight+56,VH-60);el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--ax',clamp(X-x,-w+50,w-50)+'px')}
let say=(w,t)=>bubble(w,t);const ask=(w,t,o)=>bubble(w,t,o);
const wait=t=>({t,up(dt){this.t-=AUT()?dt*20+.2:dt;return this.t<=0}});
const cam=(x,y,t=.7)=>({up(dt){if(!this.i){this.i=t;G.cam.hold=1;G.cam.tg={x,y}}this.i-=AUT()?1:dt;return this.i<=0}});
const camB=()=>({up(){G.cam.hold=0;G.cam.tg=null;return true}});
const doit=f=>({up(){f();return true}});
const setC=(k,v=1)=>doit(()=>setF(k,v)),saveF=k=>doit(()=>{SAVE.f[k]=1;save();G.fd=1}),snd=n=>doit(()=>sfx(n)),quake=v=>doit(()=>shake(v)),mus=n=>doit(()=>music(n));
const face=(w,dx,dy)=>doit(()=>{const o=who(w);if(!o)return;if(o.k=='npc')o.flip=dx-dy<0;else faceTo(o,dx,dy)});
const emo=(w,s,c='#ffd34a')=>doit(()=>{const o=who(w);if(o){const[a,b]=wx(o);pop(a,b,s,c,48,1.35);sfx('alert')}});
const pose=(w,f,t=.8)=>doit(()=>{const o=who(w);if(!o)return;if(o.hero){o.pose=t;o.pf=f}else o.pf=f});
// 걷기: 여러 명 동시에 [who,x,y]
const walk=(L0,sp=3)=>({t:0,up(dt){this.t+=dt;if(!this.o){this.o=L0.map(([w,x,y])=>[who(w),x,y])}let all=true;for(const[o,x,y]of this.o){if(!o)continue;const off=o.k=='npc'?.5:0,ox=o.x+off,oy=o.y+off,d=dist(ox,oy,x,y);if(d<.12||AUT()||this.t>6){o.x=x-off;o.y=y-off;o.mv=o.sm=0;continue}all=false;const s=Math.min(d,sp*dt);const a=(x-ox)/d,b=(y-oy)/d;o.x+=a*s;o.y+=b*s;if(o.k=='npc'){o.flip=a-b<0;o.jump=1}else{faceTo(o,a,b);o.sm=1;o.mv=1;o.an+=dt}}return all}});
const JST={danpung:'1-2',mio:'1-3',tongtong:'1-4',rua:'2-1',geomun:'2-2',baekseol:'3-4',sera:'3-4'};   // 이야기에서 합류하는 스테이지
const joinH=id=>({up(){if(!this.on){this.on=1;this.d=!joinH0(id)||AUT()}if(G.ff&&joinCard.x)joinCard.x();return !!this.d||!joinCard.x}});
const joinH0=id=>{let shown=false;const first=!SAVE.f['j_'+id],had=!!SAVE.h[id];SAVE.f['j_'+id]=1;if(!had){SAVE.h[id]={lv:Math.max(1,G.lv),xp:0,st:0};if(SAVE.party.length<4&&!SAVE.party.includes(id))SAVE.party.push(id)}else if(first)SAVE.sh[id]=shN(id)+1;save();const n=G.ents.find(e=>e.k=='npc'&&(e.id||e.s)==id&&!e.gone);if(!G.party.some(p=>p.hero==id)&&G.party.length<5){const u=L(),h=mkHero(id,u.x,u.y);if(n){h.x=n.x+.5;h.y=n.y+.5;if(blk(h.x,h.y)){h.x=u.x;h.y=u.y}}G.party.push(h)}if(n){if(n.solid)solidE(n,-1);n.gone=true}if(first&&!AUT()){joinCard(id,had);shown=true}hud();return shown};
const heroAt=(id,x,y,o={})=>doit(()=>{if(G.party.some(p=>p.hero==id))return;G.ents.push(Object.assign({k:'npc',s:id,x,y,i:900+G.ents.length,solid:false,flip:true},o))});
const bossAt=(id,sh,sc,x,y)=>doit(()=>{const p=x!==undefined?[x,y]:G.bxy||[L().x+1.5,L().y-1.5];G.ents.push({k:'npc',s:id,x:p[0],y:p[1],i:900+G.ents.length,solid:false,bs:[sh,8,sc],flip:true})});
// 이야기 장면에서 나타나 계속 서 있는 사람에게도 말을 걸 수 있다. 같은 사람이 이미 있으면 둘이 되지 않게 한다
const TKS={'1-1/postm':['배는 동쪽에 묶여 있네. 가까이 가면 탈 수 있을 걸세.','브레이크 말인가? …발로 끌면 되지 않겠나.','편지를 잃어버리지 말게. 자네한테 온 편지라면 더더욱.'],
 '4-1/postm':['북쪽 문을 열어 두었네. 다락으로 올라가 보게.','…진작 말해 주지 못해서 미안하네.'],
 '3-3/snowp':['다섯 개를 전부! 이런 날은 눈이 와도 따뜻하다니까.','마지막 소포는 직접 열어 봐. 받는 사람이 너니까.'],
 '2-S1/barrel':()=>getF('ok')?['셋 세고 찾으시오! 나는 이미 숨었소. …통 안에.']:['다섯 명이오! 가끔 움찔거리는 물건을 잘 보시오.','나는 여기서 셋을 세고 있겠소. 하나, 둘… 그다음이 뭐였더라.']};
const npcAt=(s,x,y,o={})=>doit(()=>{const T=TKS[G.stage.id+'/'+s],q=T&&G.ents.find(e=>e.k=='npc'&&e.s==s&&!e.gone&&!e.hide);if(q){if(dist(q.x,q.y,x,y)<3)return;q.gone=true;if(q.solid)solidE(q,-1)}const e=Object.assign({k:'npc',s,x,y,i:900+G.ents.length,solid:false},T?{talk:()=>talkL(e,typeof T=='function'?T():T)}:{},o);G.ents.push(e)});
const heroNpc=(id,x,y,flip)=>doit(()=>{});
const goneC=w=>doit(()=>{const o=who(w);if(o){o.gone=true;const[a,b]=wx(o);fx('ink',a,b,{s:220,d:.45});if(o.solid)solidE(o,-1)}});
const fadeO=(t=.5)=>({t:0,up(dt){this.t+=AUT()?1:dt;$('blk').style.opacity=1;return this.t>=t}}),fadeI=()=>doit(()=>{$('blk').style.opacity=0});
const areaC=(id,x,y)=>doit(()=>{const s=G.scr;enterArea(id,x,y,true);G.foes=[];G.boss=null;G.scr=s;rally();spread()});
function*talkL(e,list){for(const l of list){if(typeof l=='string')yield say(e,l);else if(Array.isArray(l))yield say(l[0],l[1]);else yield l}}

const AUT=()=>G.auto||G.ff;
// 전면 그림 장면: 줄마다 눌러서 넘긴다
function cgPlay(id,lines,done){SAVE.cg=SAVE.cg||{};SAVE.cg[id]=1;save();const el=$('cg');let i=-1,lk=0;el.className='on';el.innerHTML=`<div class="cgi" style="background-image:url(a/cg_${id}.webp)"></div><div class="tx"></div><i class="nx">눌러서 계속</i>`;
 const nx=()=>{if(++i>=lines.length){el.className='';el.innerHTML='';cgPlay.x=null;done&&done();return}const l=lines[i],w=Array.isArray(l)?l:[null,l];el.querySelector('.tx').innerHTML=(w[0]?`<b>${HERO[w[0]]?HERO[w[0]].n:NAME[w[0]]}</b>`:'')+`<p>${w[1]}</p>`;lk=Date.now()+260;sfx('page')};
 el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(Date.now()>lk)nx()};cgPlay.x=()=>{el.className='';el.innerHTML='';cgPlay.x=null};nx()}
const domStep=(open,shut)=>({up(){if(!this.on){if(AUT())return true;this.on=1;open(()=>this.d=1)}if(G.ff&&!this.d){shut();return true}return !!this.d}});
const cg=(id,lines)=>domStep(d=>cgPlay(id,lines,d),()=>cgPlay.x&&cgPlay.x());
// 하람의 편지: 봉인이 풀린 줄까지만 보인다
const LETTER=['하람에게.','네가 이 편지를 읽을 때쯤이면,<br>나는 이미 너를 잊었을 거야.','그러니 나를 찾지 마.<br>찾아도 나는 너를 모를 테니까.','내 이름은 네가 지워 줘.','출근부에서 말이야. 결근 처리되면 억울하잖아.','…라고 멋있게 끝내려고 했는데, 역시 안 되겠다.','찾아와. 몰라봐도 찾아와.<br>매일 처음 보는 사람처럼 인사해 줘.','나는 매일 너를 새로 좋아하게 될 거야.<br>3분 누나의 직감이야.','첫 출근 축하해. 배는 떨어뜨리지 말고.','하루가.'];
function letPlay(n,done,fresh){const el=$('let');el.className='on';const nw=fresh===undefined?-1:fresh;el.innerHTML=`<div class="pp"><div class="seals">${[1,2,3,4,5].map(i=>`<img src="${iconURL("i_starp")}" class="${i<=(n>4?5:n)?"on":""}">`).join("")}</div><div class="ls${n>6?" fu":""}">${LETTER.map((t,i)=>i<n?`<p class="${i>=nw&&nw>=0?'nw':''}" style="animation-delay:${i>=nw&&nw>=0?.5+(i-nw)*1.5:0}s">${t}</p>`:i<5?`<p class="lk"><i style="width:${190+(i*83)%150}px"></i></p>`:'').join('')}</div></div><i class="nx">눌러서 닫기</i>`;const t0=Date.now(),mn=nw>=0?Math.min(1200+(n-nw)*1500,13000):200;el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(Date.now()-t0<mn){for(const p of el.querySelectorAll('.nw'))p.style.animationDelay='0s';return}el.className='';el.innerHTML='';letPlay.x=null;done&&done()};letPlay.x=()=>{el.className='';el.innerHTML='';letPlay.x=null}}
const letter=(n,from)=>domStep(d=>{sfx('star');letPlay(n,d,from===undefined?n-1:from)},()=>letPlay.x&&letPlay.x());
const lvLetter=()=>SAVE.cl['4-3']?10:SAVE.cl['3-5']?4:SAVE.cl['2-3']?3:SAVE.cl['1-5']?2:1;
// 고르기 카드(균열 축복 등)
const cardPick=(title,L0)=>({up(){if(G.auto)return{v:0};if(!this.on){this.on=1;const el=$('pick');el.className='on';el.innerHTML=`<h2>${title}</h2><div class="cs">${L0.map((c,i)=>`<button data-i="${i}" style="animation-delay:${i*.08}s"><img src="${iconURL(c[0])}"><b>${c[1]}</b><p>${c[2]}</p></button>`).join('')}</div>`;for(const b of el.querySelectorAll('button'))b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();sfx('star');el.className='';el.innerHTML='';this.v=+b.dataset.i}}return this.v===undefined?false:{v:this.v}}});
const memoG=id=>doit(()=>getMemo(id));
const tintS=v=>doit(()=>{G.tintT=v});
const e_=id=>G.ents.find(e=>e.k=='npc'&&(e.id==id||e.s==id)&&!e.gone);

// ===== 확장 기믹: 움직이는 발판, 째깍 다리, 벨트, 도장 프레스, 시곗바늘, 별자리 =====
const voidC=(x,y)=>{const c=MAP.A.at(Math.floor(x),Math.floor(y));return c=='w'||c=='x'};
// 스테이지를 열 수 있는지. 이미 끝낸 곳은 앞에 새 스테이지가 끼어도 다시 잠기지 않는다
const openS=s=>!s.req||!!SAVE.cl[s.req]||!!SAVE.cl[s.id];
// 화면에 보이는 번호는 월드 안의 순서대로 매긴다
function renum(){for(const w in WORLD){let i=1;for(const id of WORLD[w].st){const s=STG[id];if(s&&!s.sub)s.no=w+'-'+i++}}for(const k in MEMO)if(STG[MEMO[k].w])MEMO[k].w=STG[MEMO[k].w].no}
// ----- 움직이는 발판 -----
G.rafts=[];
const onRaft=(x,y,m=0)=>{for(const e of G.rafts)if((!e.f||hasF(e.f))&&x>=e.px+m&&y>=e.py+m&&x<e.px+e.w-m&&y<e.py+e.h-m)return e;return null};
function raftGo(e){e.go=1;e.dr=e.at?-1:1;e.nk=e.at+e.dr;e.wt=0;e.on_=0;const u=L();if(onRaft(u.x,u.y)===e){for(const p of G.party)if(!p.dead){p.x=clamp(p.x,e.px+.4,e.px+e.w-.4);p.y=clamp(p.y,e.py+.4,e.py+e.h-.4);p.kx=p.ky=0}u.tr=[]}sfx('push')}
function raftUp(e,u,dt){if(e.at===undefined){e.at=0;e.wt=0}if(!hasF(e.f)||G.scr&&!G.scr.free)return;const P=e.path,on=onRaft(u.x,u.y,.18)===e&&!u.hk;
 if(!e.go){e.wt+=dt;if(e.auto){if(e.wt>(e.rest||1.4))raftGo(e)}else if(on){e.on_=(e.on_||0)+dt;if(!e.lk&&e.on_>.6)raftGo(e)}else{e.on_=0;e.lk=0;const q=P[e.at?0:P.length-1],d0=dist(u.x,u.y,e.px+e.w/2,e.py+e.h/2),d1=dist(u.x,u.y,q[0]+e.w/2,q[1]+e.h/2);if(d1<6.5&&d1<d0&&e.wt>.5)raftGo(e)}return}
 if(e.hold){if(!hasF(e.hold))return;e.hold=null}
 const T=P[e.nk],d=Math.hypot(T[0]-e.px,T[1]-e.py),s=Math.min(d,(e.sp||2.8)*dt),dx=d?(T[0]-e.px)/d*s:0,dy=d?(T[1]-e.py)/d*s:0,R=G.party.filter(p=>!p.dead&&!p.hk&&onRaft(p.x,p.y)===e),D=G.ents.filter(q=>q.k=='drop'&&onRaft(q.x,q.y)===e);
 e.px+=dx;e.py+=dy;for(const p of R){p.x+=dx;p.y+=dy}for(const q of D){q.x+=dx;q.y+=dy}if(on)for(const q of u.tr){q[0]+=dx;q[1]+=dy}
 if(e.wake&&Math.random()<.4)part(e.px+e.w/2-dx*60,e.py+e.h/2-dy*60,.02,['#d8f4ff','#8fd8ff'],1,1.4,6,1,.6);
 if(d-s<1e-4){e.px=T[0];e.py=T[1];const o=T[2]||{};if(o.set)setF(o.set);if(o.wait&&e.dr>0&&!hasF(o.wait))e.hold=o.wait;if(e.nk==(e.dr>0?P.length-1:0)){e.at=e.nk;e.go=0;e.wt=0;e.on_=0;e.lk=on?1:0;sfx('push')}else e.nk+=e.dr}}
// 빈 곳으로 떨어지면 마지막으로 밟은 땅으로 돌아간다
function fall(){const u=L(),q=G.safe||[u.x,u.y];if(u.carry&&u.carry.fire)dropBraz(u);fx('hit',u.x,u.y,{s:170,d:.3});for(const p of G.party){if(p.dead)continue;p.x=q[0];p.y=q[1];p.tr=[];p.vx=p.vy=p.kx=p.ky=p.lx=p.ly=0;p.dash=0}const h=Math.round(u.mhp*.06);u.hp=Math.max(1,u.hp-h);u.inv=1;u.hurt=.3;pop(u.x,u.y,'앗!','#9fd8ff',32,1.4);sfx('hurt');shake(6);hud()}
// ----- 째깍 다리: cyc=[주기, 켜진 시간, 시작 시각] -----
function cycSet(e,on){if(!on){let f=0;for(const p of G.party){if(p.dead||p.x<e.x||p.y<e.y||p.x>=e.x+e.fw||p.y>=e.y+e.fh)continue;if(p===L())f=1;else{p.x=L().x;p.y=L().y;p.tr=[]}}if(f)fall();for(const q of G.foes)if(!q.dead&&!q.M.fly&&q.x>=e.x&&q.y>=e.y&&q.x<e.x+e.fw&&q.y<e.y+e.fh){q.x=q.hx;q.y=q.hy}}
 e.on1=on;for(let a=0;a<e.fw;a++)for(let b=0;b<e.fh;b++){const k=(e.y+b)*MAP.w+e.x+a;if(on)MAP.bridge[k]=1;else delete MAP.bridge[k]}}
function cycUp(e,u,dt){if(G.scr&&!G.scr.free||e.f&&!hasF(e.f)||e.frz&&hasF(e.frz))return;e.ct=(e.ct||0)+dt;const[p,n]=e.cyc,q=e.ct%p,on=q<n;e.lf=on?n-q:p-q;if(on!=!!e.on1){cycSet(e,on);if(dist(u.x,u.y,e.x+e.fw/2,e.y+e.fh/2)<9)sfx(on?'tick':'tock',.05)}}
SFX.tick=t=>{tone(1400,t,.035,'square',.07);noise(t,.03,.12,3200)};SFX.tock=t=>{tone(820,t,.045,'square',.07);noise(t,.03,.1,1800)};
// ----- 벨트: A.belts=[{x,y,w,h,d:[방향],sp,f,alt:[깃발,[방향]]}] -----
const beltS=b=>b.alt&&getF(b.alt[0])&&b.alt[2]||b.sp||2.4;const beltD=b=>b.alt&&getF(b.alt[0])?b.alt[1]:b.d;
const beltAt=(x,y)=>{for(const b of MAP.A.belts||[])if(x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h&&hasF(b.f))return b;return null};
function beltUp(dt){if(!MAP.A.belts||G.scr&&!G.scr.free)return;for(const p of G.party){if(p.dead||p.hk||p.grab)continue;const b=beltAt(p.x,p.y);if(b){const d=beltD(b),s=beltS(b)*(p.dash>0?.4:1);mv(p,d[0]*s*dt,d[1]*s*dt)}}
 for(const f of G.foes){if(f.dead||f.gone||f.M.fly||f.M.boss||f.e.passive)continue;const b=beltAt(f.x,f.y);if(b){const d=beltD(b),s=beltS(b)*.8;mv(f,d[0]*s*dt,d[1]*s*dt)}}
 for(const e of G.ents){if(e.k!='block'||e.gone||e.mvT>0||e.slide)continue;const b=beltAt(e.x+.5,e.y+.5);if(!b)continue;const g=G.party.find(p=>p.grab&&p.grab.e===e);if(g)letGo(g);const d=beltD(b),X=e.x+d[0],Y=e.y+d[1];if(!blockTo(e,X,Y)||G.party.some(p=>!p.dead&&Math.floor(p.x)==X&&Math.floor(p.y)==Y))continue;solidE(e,-1);e.fx=e.x;e.fy=e.y;e.x=X;e.y=Y;solidE(e,1);e.mvD=e.mvT=Math.min(.5,1/(b.bs||3))}}
function beltDraw(x,P){for(const b of MAP.A.belts||[]){const[X,Y]=P(b.x,b.y),run=hasF(b.f),d=beltD(b),hz=d[0]!=0,n=hz?b.w:b.h,wd=hz?b.h:b.w,s=hz?d[0]:d[1];if(X+(b.w)*HW<0||X-b.h*HW>VW||Y>VH||Y+(b.w+b.h)*HH<0)continue;x.save();x.transform(HW,HH,-HW,HH,X,Y);x.beginPath();x.rect(0,0,b.w,b.h);const cs=MAP.A.bcs;x.fillStyle=cs?cs[0]:'#2b2740';x.fill();x.clip();if(!hz)x.transform(0,1,1,0,0,0);
  const o=run?(G.t*beltS(b)*s%1+1)%1:0;x.fillStyle=cs?(b.alt&&G.bw&&Math.floor(G.t*9)%2?'#ffb9c0':cs[1]):run?(beltS(b)>4?'#8a4a5a':'#4d4870'):'#3a3650';for(let i=-1;i<=n;i++){const a=i+o;x.beginPath();x.moveTo(a,0);x.lineTo(a+.42*s,wd/2);x.lineTo(a,wd);x.lineTo(a+.46,wd);x.lineTo(a+.46+.42*s,wd/2);x.lineTo(a+.46,0);x.fill()}
  x.fillStyle=cs?cs[2]:'#b99a62';x.fillRect(-1,0,n+2,.09);x.fillRect(-1,wd-.09,n+2,.09);x.restore()}}
// ----- 도장 프레스 -----
function pressUp(e,dt){if(!hasF(e.f)||G.scr&&!G.scr.free||e.off_&&hasF(e.off_)){e.ph=0;return}e.ct=(e.ct===undefined?e.off||0:e.ct)+dt;const p=e.per||3;if(e.ct>=p){e.ct-=p;tele({sh:'circ',x:e.x+.5,y:e.y+.5,r:e.r||1.35,d:1,dmg:40*DIFF.atk*(1+(G.lv-1)*.15)*(G.hard?1.4:1),q:1,stp:1,cb:t=>{for(const f of G.foes)if(!f.dead&&!f.gone&&!f.e.passive&&dist(f.x,f.y,t.x,t.y)<t.r+.3)hitFoe(f,L(),2.4,{big:1,ail:24,dx:f.x-t.x,dy:f.y-t.y})}});e.ph=1}if(e.ph>0)e.ph=Math.max(0,e.ph-dt/1.35)}
// ----- 도는 시곗바늘 -----
function handUp(e,dt){if(!hasF(e.f)||G.scr&&!G.scr.free)return;e.a=(e.a||0)+e.sp*dt;const c=Math.cos(e.a),s=Math.sin(e.a),X=e.x+.5,Y=e.y+.5,hit=(q,w)=>{const dx=q.x-X,dy=q.y-Y,f=dx*c+dy*s;return f>.9&&f<e.len&&Math.abs(-dx*s+dy*c)<w};
 for(const p of G.party)if(!p.dead&&!(p.z>.3)&&hit(p,.36)&&(p===L()||Math.random()<.04))hurtHero(p,26*DIFF.atk*(1+(G.lv-1)*.15),p.x+s,p.y-c);
 for(const f of G.foes)if(!f.dead&&!f.gone&&!f.e.passive&&!(f.hdT>G.t)&&hit(f,.45)){f.hdT=G.t+1.2;hitFoe(f,L(),1.6,{big:1,ail:14,dx:-s*Math.sign(e.sp),dy:c*Math.sign(e.sp)})}}
function handDraw(x,e,P){const[X,Y]=P(e.x+.5,e.y+.5);x.save();x.transform(HW,HH,-HW,HH,X,Y+4);x.rotate(e.a||0);const p=(w,c,l)=>{x.fillStyle=c;x.beginPath();x.moveTo(-.7,-w*.6);x.lineTo(l-1,-w);x.lineTo(l-1,-w*2.2);x.lineTo(l,0);x.lineTo(l-1,w*2.2);x.lineTo(l-1,w);x.lineTo(-.7,w*.6);x.fill()};x.translate(.12,.12);p(.17,'rgba(10,8,30,.4)',e.len);x.translate(-.12,-.12);p(.17,'#6a4a1c',e.len);p(.1,'#ffd873',e.len-.15);x.fillStyle='#6a4a1c';x.beginPath();x.arc(0,0,.5,0,7);x.fill();x.fillStyle='#ffe9a8';x.beginPath();x.arc(0,0,.34,0,7);x.fill();x.restore()}
// ----- 별자리: 이어진 별을 한 번씩만 밟아 모두 켠다 -----
const spL=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)==2&&(a.x==b.x||a.y==b.y)&&!(a.no||[]).includes(b.id)&&!(b.no||[]).includes(a.id);
SFX.note=t=>{const f=N(sfx.n||72);tone(f,t,.5,'triangle',.24);tone(f*2,t,.4,'sine',.1)};
function spadUp(e,u){if(!hasF(e.f)||dist(u.x,u.y,e.x+.5,e.y+.5)>.55){e.inn=0;return}if(e.inn||getF(e.g)||G.fight||G.scr)return;e.inn=1;const S=G.ents.filter(q=>q.k=='spad'&&q.g==e.g),l=S.find(q=>q.last);if(l===e)return;if(e.nl){if(!e.on){e.on=1;sfx.n=60+S.filter(q=>q.on).length*2;sfx('note')}return}
 if(!l||!spL(l,e)||e.on){const had=S.filter(q=>q.on).length;for(const q of S)q.on=q.last=0,q.fr=null;e.on=e.last=1;sfx.n=60;sfx('note');if(had>1){sfx('fail');toast(e.on&&l&&!spL(l,e)?'이어지지 않은 별이다. 여기서부터 다시 잇는다.':'이미 지나온 별이다. 여기서부터 다시 잇는다.')}}
 else{e.on=e.last=1;e.fr=l;l.last=0;const n=S.filter(q=>q.on).length;sfx.n=60+[0,2,4,7,9,12,14,16,19,21,24,26,28,31][n%14];sfx('note');part(e.x+.5,e.y+.5,.2,['#ffe9a8','#8fe8ff','#fff'],8,1.4,6,-1.4,.7)}
 if(S.every(q=>q.on)){setF(e.g);sfx('star');G.flash=.12;for(const q of S)fx('hit',q.x+.5,q.y+.5,{s:150,d:.35,z:.2})}}
function spadDraw(x,P){const S=G.ents.filter(e=>e.k=='spad'&&hasF(e.f));if(!S.length)return;x.save();x.lineCap='round';for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j];if(a.g!=b.g||!spL(a,b))continue;const[A,B]=P(a.x+.5,a.y+.5),[C,D]=P(b.x+.5,b.y+.5),lit=getF(a.g)&&(a.fr===b||b.fr===a||!a.fr&&!b.fr)||a.fr===b||b.fr===a;x.strokeStyle=lit?'rgba(255,232,150,.95)':'rgba(170,215,255,.6)';x.lineWidth=lit?6:3;x.setLineDash(lit?[]:[4,10]);x.beginPath();x.moveTo(A,B);x.lineTo(C,D);x.stroke()}x.setLineDash([]);x.restore();
 for(const e of S){const[X,Y]=P(e.x+.5,e.y+.5),on=e.on||getF(e.g);x.globalCompositeOperation='lighter';glow(X,Y,on?70+6*Math.sin(G.t*5+e.x):58,on?'255,224,130':'130,190,255',on?.75:.62+.12*Math.sin(G.t*2.5+e.x));x.globalCompositeOperation='source-over';prop(x,'i_starp',X,Y+12,{s:on?1:.8,a:on?1:.72})}}
// ----- 그리기 묶음 -----
function gimFlat(x,P){beltDraw(x,P);for(const e of G.rafts){if(!hasF(e.f))continue;const b=e.wake?Math.sin(G.t*2.2)*2:Math.sin(G.t*1.6)*1.4;for(let a=0;a<e.w;a++)for(let c=0;c<e.h;c++){const[X,Y]=P(e.px+a+.5,e.py+c+.5);plank(x,X,Y+b,a==e.w-1,c==e.h-1,e.n)}}for(const e of G.ents)if(e.k=='hand'&&hasF(e.f))handDraw(x,e,P);spadDraw(x,P)}
// 발판 한 칸: 있는 나무 바닥 무늬를 잘라 쓰고 옆면만 어둡게 덧댄다
function plank(x,X,Y,r,d,n){const im=IMG[n||'g4'];x.save();x.translate(X,Y);if(r){x.fillStyle=n?'#5a4a72':'#6a4426';x.beginPath();x.moveTo(HW,0);x.lineTo(HW,20);x.lineTo(0,HH+20);x.lineTo(0,HH);x.fill()}if(d){x.fillStyle=n?'#453a5c':'#523318';x.beginPath();x.moveTo(-HW,0);x.lineTo(-HW,20);x.lineTo(0,HH+20);x.lineTo(0,HH);x.fill()}x.transform(HW,HH,-HW,HH,0,-HH);if(im)x.drawImage(im,0,0,im.width*.4,im.height*.4,0,0,1.02,1.02);x.strokeStyle='rgba(50,28,14,.55)';x.lineWidth=.05;x.strokeRect(0,0,1,1);x.restore()}
function gimEnt(x,e,X,Y,key,add){if(e.k=='press'){add(key+.1,()=>{const k=e.ph>0?e.ph:0,h=k?(k>.32?118+10*Math.sin(G.t*30)*(k<.6?1:0):k>.24?118*(k-.24)/.08:118*(1-k/.24)):118;shadow(x,X,Y+2,46,.18+.2*(1-h/118));x.save();x.strokeStyle='#4a3f62';x.lineWidth=12;x.beginPath();x.moveTo(X,Y-h-70);x.lineTo(X,Y-250);x.stroke();x.strokeStyle='#8d7bb0';x.lineWidth=5;x.stroke();x.restore();prop(x,'w_seal',X,Y-h+4,{s:1.5})});return 1}return 0}
// ----- 썰매 내리막: A.sled={path:[[x,y]..],v,av(눈사태 빠르기),end:[구역,x,y]} -----
const plen=P=>{let l=0;for(let i=1;i<P.length;i++)l+=dist(...P[i-1],...P[i]);return l};
const pat_=(P,s)=>{for(let i=1;i<P.length;i++){const l=dist(...P[i-1],...P[i]);if(s<=l||i==P.length-1){const k=clamp(s/l,0,1);return[lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k),(P[i][0]-P[i-1][0])/l,(P[i][1]-P[i-1][1])/l]}s-=l}};
const prj=(P,x,y,s0)=>{let b=s0,bd=1e9,a=0;for(let i=1;i<P.length;i++){const[A,B]=P[i-1],[C,D]=P[i],l=dist(A,B,C,D),k=clamp(((x-A)*(C-A)+(y-B)*(D-B))/l/l,0,1),s=a+k*l,d=dist(x,y,lerp(A,C,k),lerp(B,D,k))+Math.abs(s-s0)*.12;if(d<bd){bd=d;b=s}a+=l}return b};
const blkS=(x,y)=>{const c=MAP.A.at(Math.floor(x),Math.floor(y));return c=='#'||MAP.solid[cellK(x,y)]>0};
function sledOn(){const A=MAP.A,S=A.sled,u=L(),q=pat_(S.path,1);G.sled={s:1,v:2,a:Math.atan2(q[3],q[2]),av:S.av?-9:null,bt:0,cd:0,len:plen(S.path)};u.x=q[0];u.y=q[1];u.carry=u.grab=u.atk=u.sk=null;for(const p of G.party)p.stay=1;if(!SAVE.seen.sled){SAVE.seen.sled=1;save();toast('조이스틱으로 방향을 튼다. 구르기 단추를 누르면 뭉치가 힘껏 달린다!')}}
function sledOff(){G.sled=null;const u=L();u.z=0;u.vx=u.vy=0;u.tr=[];for(const p of G.party){p.stay=0;p.x=u.x;p.y=u.y;p.tr=[]}}
function sledBoost(){const S=G.sled;if(!S||S.cd>0)return;S.bt=1.1;S.cd=3.6;sfx('dash');sfx.p=240;sfx('talk');pop(L().x,L().y,'멍!','#ffe27a',34,1.5)}
function sledBack(t){const S=G.sled,u=L(),P=MAP.A.sled.path,s=Math.max(1,S.s-5),q=pat_(P,s);S.s=s;S.v=2;S.a=Math.atan2(q[3],q[2]);S.jt=0;u.z=0;u.x=q[0];u.y=q[1];if(S.av!==null)S.av=Math.min(S.av,s-11);const h=Math.round(u.mhp*.07);u.hp=Math.max(1,u.hp-h);u.inv=1.2;G.fade=.8;G.run.sf=(G.run.sf||0)+1;pop(u.x,u.y,t,'#9fd8ff',32,1.5);sfx('hurt');shake(12);hud()}
function sledMove(u,ix,iy,m,dt){const S=G.sled,C=MAP.A.sled,P=C.path;S.cd-=dt;S.bt-=dt;const q=pat_(P,S.s),pa=Math.atan2(q[3],q[2]),nrm=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let ta=pa;if(m>.15){const[wx,wy]=s2w(ix,iy);ta=pa+clamp(nrm(Math.atan2(wy,wx)-pa),-1.15,1.15)}S.a+=clamp(nrm(ta-S.a),-3.6*dt,3.6*dt);
 const tv=S.jt>0?8.6:(C.v||7)*(S.bt>0?1.5:1);S.v+=clamp(tv-S.v,-6*dt,(S.bt>0?14:5)*dt);const dx=Math.cos(S.a),dy=Math.sin(S.a),x0=u.x,y0=u.y;
 if(S.jt>0){S.jt-=dt;u.z=Math.sin(Math.max(0,S.jt)/.95*Math.PI)*1.15;if(S.jt<=0){u.z=0;sfx('heavy');shake(7);part(u.x,u.y,.05,['#fff','#dff4ff'],16,3,9)}}
 mv(u,dx*S.v*dt,dy*S.v*dt,.36,blkS);u.dx=dx;u.dy=dy;u.flip=dx-dy<0;u.mv=1;u.run=1;const g=dist(x0,y0,u.x,u.y);
 if(g<S.v*dt*.55&&S.v>3&&!(S.jt>0)){const c=MAP.A.at(Math.floor(u.x+dx*.7),Math.floor(u.y+dy*.7));S.v=2.2;S.a=pa+nrm(pa-S.a)*.6;sfx('boom');shake(12);part(u.x+dx*.5,u.y+dy*.5,.3,['#fff','#dff4ff','#bfe0f5'],18,3.4,9);if(!(u.inv>0)){const h=Math.round(u.mhp*.04);u.hp=Math.max(1,u.hp-h);u.inv=.8;pop(u.x,u.y,h,'#ff5a5a',26,1.1);hud()}}
 S.s=Math.max(S.s-1,prj(P,u.x,u.y,S.s));if(!(S.jt>0)&&voidC(u.x,u.y)){sledBack('풍덩!');return}
 for(const e of G.ents)if(e.k=='ramp'&&!(S.jt>0)&&u.x>=e.x-.1&&u.y>=e.y-.1&&u.x<e.x+e.w+.1&&u.y<e.y+e.h+.1){S.jt=.95;S.v=Math.max(S.v,8.4);sfx('leap')}
 if(Math.random()<.8)part(u.x-dx*.6,u.y-dy*.6,.03,['#fff','#dff4ff'],2,1.3,7,0,.45);
 if(S.av!==null){const gap=S.s-S.av;S.av+=(gap>16?C.av*1.45:gap<5?C.av*.86:C.av)*dt;G.cam.sh=Math.max(G.cam.sh,clamp(7-gap*.5,0,5));if(Math.random()<.15)sfx('roll',.3);if(S.av>S.s-.4){sledBack('눈사태에 휩쓸렸다!');return}}
 if(S.s>=S.len-1.2){const e=C.end;sledOff();if(typeof e=='string')setF(e);else goArea(e[0],e[1],e[2])}}
function sledDraw(x,u,P){const[X,Y]=P(u.x,u.y),S=G.sled,z=u.z*ZPX,r=u.dx-u.dy>0,t=G.t*16,[a,b]=P(u.x+u.dx*1.5,u.y+u.dy*1.5);const dog=()=>{shadow(x,a,b,20);spr(x,'npc2',8,a,b+3-z-Math.abs(Math.sin(t))*7,r,{s:1,r:Math.sin(t)*.06})},rope=()=>{x.strokeStyle='#6a4426';x.lineWidth=3;x.beginPath();x.moveTo(X,Y-20-z);x.lineTo(a,b-22-z);x.stroke()};shadow(x,X,Y,46);const f=()=>{prop(x,'dsled',X,Y+16-z,{s:.95,flip:r});spr(x,'h_'+u.hero,u.hurt>0?7:0,X+(r?-12:12),Y-24-z,!r,{s:.92,a:u.inv>0&&Math.floor(u.inv*14)%2?.5:1})};if(u.dx+u.dy>0){f();rope();dog()}else{dog();rope();f()}}
function avalDraw(x,P){const S=G.sled;if(!S||S.av===null||S.av<-6)return;const C=MAP.A.sled.path;for(let r=3;r>=0;r--)for(let i=-6;i<=6;i++){const s=S.av-r*1.3+Math.sin(G.t*6+i*2+r)*.35,q=pat_(C,Math.max(0,s)),w=i*.8,[X,Y]=P(q[0]-q[3]*w-(s<0?q[2]*-s:0),q[1]+q[2]*w-(s<0?q[3]*-s:0)),R=46+22*h2(i+9,r,5)+8*Math.sin(G.t*9+i+r*2);if(X<-90||X>VW+90||Y<-90||Y>VH+90)continue;x.globalAlpha=.95;x.drawImage(dotC(r>1?'#b9d4ee':r?'#d6e8f8':'#f4faff'),X-R,Y-R*1.25-r*14,R*2,R*2);x.globalAlpha=1}if(Math.random()<.9){const q=pat_(C,Math.max(0,S.av+.6));part(q[0]+rnd(-3,3),q[1]+rnd(-3,3),.5,['#fff','#dff4ff'],3,3,11,4,.7)}}
// 썰매길 만들기: 넓은 눈길과 군데군데 놓인 바위·나무
function track(A,P,w,seed,skip=[]){const T=['snrock','snpine','snowman','snrock','snfence','snbare','icicle'],n=plen(P);for(let s=0;s<=n;s+=.5){const q=pat_(P,s);A.o(q[0],q[1],w/2,w/2,'n',.05)}for(let s=10,i=0;s<n-7;s+=6.2,i++){if(skip.some(([a,b])=>s>a&&s<b))continue;const q=pat_(P,s),o=(h2(i,seed,3)-.5)*(w-3.4),x=Math.floor(q[0]-q[3]*o),y=Math.floor(q[1]+q[2]*o);A.e(T[Math.floor(h2(i,seed,7)*T.length)],x,y,{fw:1,fh:1,solid:true,s:.95});if(i%3==1){const o2=o>0?o-3.2:o+3.2;A.e('snrock',Math.floor(q[0]-q[3]*o2),Math.floor(q[1]+q[2]*o2),{fw:1,fh:1,solid:true,s:.9})}}}
// ----- 잠입: 순찰하는 경비와 상자 쓰기 -----
const inBox=()=>!!MAP.A.sneak&&(G.boxT||0)>.28;
function guardUp(e,u,dt){if(e.gx===undefined){e.gx=e.x+.5;e.gy=e.y+.5;e.pi=0;e.wt=0;e.an=e.a0||0;e.al=0}if(G.scr&&!G.scr.free||!hasF(e.f))return;const P=e.path||[[e.x,e.y]];let tx,ty,ta=null;
 if(e.nt>0){e.nt-=dt;const d=dist(e.gx,e.gy,...e.nz);ta=Math.atan2(e.nz[1]-e.gy,e.nz[0]-e.gx);if(d>.9&&los(e.gx,e.gy,...e.nz)){tx=e.nz[0];ty=e.nz[1]}}
 else if(e.wt>0){e.wt-=dt;const p=P[e.pi];if(p[3]!==undefined)ta=p[3]*Math.PI/4;if(p[4])ta+=Math.sin(G.t*1.6)*p[4]}
 else{const p=P[e.pi];tx=p[0]+.5;ty=p[1]+.5;if(dist(e.gx,e.gy,tx,ty)<.08){tx=undefined;if(P.length>1||p[2]){e.wt=p[2]||.3}e.pi=(e.pi+1)%P.length;if(e.wt>0){const c=e.pi;e.pi=(c+P.length-1)%P.length;e.nx_=c}}else if(e.nx_!==undefined&&e.wt<=0&&0){}}
 if(e.wt<=0&&e.nx_!==undefined&&!(e.nt>0)){e.pi=e.nx_;e.nx_=undefined}
 e.mv=0;if(tx!==undefined){const d=dist(e.gx,e.gy,tx,ty)||1,s=Math.min(d,(e.sp||1.5)*(e.nt>0?1.4:1)*dt);ta=Math.atan2(ty-e.gy,tx-e.gx);e.gx+=(tx-e.gx)/d*s;e.gy+=(ty-e.gy)/d*s;e.mv=1}
 if(ta!==null){const k=Math.atan2(Math.sin(ta-e.an),Math.cos(ta-e.an));e.an+=clamp(k,-3.2*dt,3.2*dt)}e.t=(e.t||0)+dt;
 const d=dist(e.gx,e.gy,u.x,u.y),R=e.r||5,see=d<R&&los(e.gx,e.gy,u.x,u.y)&&(Math.abs(Math.atan2(Math.sin(Math.atan2(u.y-e.gy,u.x-e.gx)-e.an),Math.cos(Math.atan2(u.y-e.gy,u.x-e.gx)-e.an)))<.56||d<.8);
 if(see&&inBox()&&d>=.8){if(!e.q||e.t-e.q>2.5){e.q=e.t;pop(e.gx,e.gy,'?','#ffe27a',40,1.7)}e.al=Math.max(0,e.al-dt*.6)}
 else if(see){if(e.al<=0){sfx('alert',.3);pop(e.gx,e.gy,'!','#ff7a4a',44,1.7)}e.al+=dt*(d<2.2?4.5:d<3.6?2.4:1.7);if(e.al>=1){e.al=0;caught(e,d<.8&&inBox())}}else e.al=Math.max(0,e.al-dt*.8);
 for(const q of MAP.A.snk||[])if(dist(u.x,u.y,q[0]+.5,q[1]+.5)<1.3)G.snk=q}
function noiseAt(x,y){for(const e of G.ents)if(e.k=='guard'&&e.gx!==undefined&&hasF(e.f)&&dist(e.gx,e.gy,x,y)<8.5){e.nt=4;e.nz=[x,y];e.nx_=undefined;e.wt=0;pop(e.gx,e.gy,'?','#ffe27a',44,1.7);sfx('alert',.2)}}
const CAU=['“반송품이 걸어 다닌다! …꿈인가?”','“거기 상자, 멈춰! 우표는 있나?”','“수상한 상자 발견. 다리가 여덟 개다.”','“상자가 왜 숨을 쉬지?”'];
function caught(e,k){if(G.scr)return;const q=G.snk||MAP.A.snk[0];G.run.cau=(G.run.cau||0)+1;runScr(function*(){yield snd('alert');yield say({x:e.gx-.5,y:e.gy-.5,k:'npc',s:'gyb'},k?'“이 상자는 왜 길 한가운데 있지? 입구에 갖다 놔야겠군.”':CAU[G.run.cau%CAU.length]);yield fadeO(.35);yield doit(()=>{for(const p of G.party){p.x=q[0]+.5;p.y=q[1]+.5;p.tr=[];p.vx=p.vy=0}for(const g of G.ents)if(g.k=='guard'){g.gx=undefined;g.nt=0;g.nx_=undefined}G.boxT=0});yield fadeI()}())}
function guardDraw(x,e,P,add){if(e.gx===undefined)return;const[X,Y]=P(e.gx,e.gy),fl=Math.cos(e.an)-Math.sin(e.an)<0;add(e.gx+e.gy,()=>{shadow(x,X,Y,30);spr(x,'npc4',e.al>.6?3:e.mv?Math.floor(e.t*4)%2:2,X,Y+3,fl,{s:1.06});if(e.al>0){x.fillStyle='#14102a';x.fillRect(X-27,Y-122,54,11);x.fillStyle=e.al>.6?'#ff5a3a':'#ffc83a';x.fillRect(X-25,Y-120,50*Math.min(1,e.al),7)}})}
function coneDraw(x,e,P){if(e.gx===undefined||!hasF(e.f))return;const R=e.r||5,[X,Y]=P(e.gx,e.gy);if(X<-400||X>VW+400||Y<-300||Y>VH+300)return;if(!e.cv||G.t-e.ct_>.06){e.ct_=G.t;e.cv=[];for(let i=-7;i<=7;i++){const a=e.an+i/7*.56,c=Math.cos(a),s=Math.sin(a);let l=.4;while(l<R&&!(MAP.A.at(Math.floor(e.gx+c*l),Math.floor(e.gy+s*l))=='#'))l+=.2;e.cv.push([c*l,s*l])}}
 x.save();x.transform(HW,HH,-HW,HH,X,Y);x.beginPath();x.moveTo(0,0);for(const[a,b]of e.cv)x.lineTo(a,b);x.closePath();x.fillStyle=e.al>0?`rgba(255,110,60,${.34+.12*Math.sin(G.t*20)})`:'rgba(255,226,120,.3)';x.fill();x.lineWidth=.05;x.strokeStyle=e.al>0?'rgba(255,120,80,.9)':'rgba(255,236,170,.65)';x.stroke();x.restore()}
function boxDraw(x,u,P){const[X,Y]=P(u.x,u.y);if(inBox()){shadow(x,X,Y,34);prop(x,'pbox',X,Y+12,{s:1.12});return}const b=u.mv?Math.abs(Math.sin((u.ph||0)*6.283))*3:0;shadow(x,X,Y,27);const ms=u.fs&&SPR[u.fs];spr(x,ms?u.fs:u.s,u.fr||0,X,Y+3,u.flip,{});prop(x,'pbox',X,Y-34-b,{s:.98});if(u.carry)prop(x,u.carry.n||'potc',X,Y-104-b,{s:.6})}
{const d0=heroDraw;heroDraw=function(x,u,P){if(G.sled){if(u===L())sledDraw(x,u,P);return}if(MAP.A.sneak){if(u===L())boxDraw(x,u,P);return}d0(x,u,P)};
 const e0=enterArea;enterArea=function(id,x,y,q){G.sled=null;for(const p of G.party)p.stay=0;G.boxT=0;const r=e0(id,x,y,q),A=MAP.A;G.snk=A.snk&&A.snk[0];if(A.sled)sledOn();if(A.sneak)for(const p of G.party)p.stay=1;return r};
 const t0=tryDash;tryDash=function(r){if(G.sled)return sledBoost();if(MAP&&MAP.A.sneak)return;return t0(r)};const s0=useSkill;useSkill=function(u,r){if(G.sled||MAP.A.sneak&&u===L())return;return s0(u,r)};const a0=startAtk;startAtk=function(u){if(G.sled||MAP.A.sneak&&u===L())return;return a0(u)};const b0=useTool;useTool=function(){if(G.sled||MAP&&MAP.A.sneak)return;return b0()};const g0=gimFlat;gimFlat=function(x,P){g0(x,P);if(MAP.A.sneak)for(const e of G.ents)if(e.k=='guard')coneDraw(x,e,P);for(const e of G.ents)if(e.k=='ramp'){for(let a=0;a<e.w;a++)for(let c=0;c<e.h;c++){const[X,Y]=P(e.x+a+.5,e.y+c+.5);plank(x,X,Y-8,a==e.w-1,c==e.h-1)}}};
 const n0=gimEnt;gimEnt=function(x,e,X,Y,k,add,P){if(e.k=='guard'){guardDraw(x,e,P,add);return 1}return n0(x,e,X,Y,k,add)}}
function gimUp(dt){const u=L();if(MAP.A.sneak&&!G.scr){G.boxT=u.mv?0:(G.boxT||0)+dt;for(const p of G.party)if(p!==u){p.x=u.x;p.y=u.y}}}
// ----- 노래 따라 밟기: song이 한 구절씩 들려주고, 버섯(npad)을 같은 순서로 밟는다 -----
const NTC=['#ff8f7a','#ffd34a','#7be89a','#7bb8ff'],NTV=[67,69,72,76];
const padOf=(g,v)=>G.ents.find(e=>e.k=='npad'&&e.g==g&&e.v==v);
function padHit(p){p.hl=.42;sfx.n=NTV[p.v];sfx('note',0);part(p.x+.5,p.y+.5,.6,[NTC[p.v],'#fff'],7,1.3,6,-1.6,.7)}
function songUp(e,u,dt){if(!hasF(e.f)||getF(e.set)||G.scr||G.fight)return;if(e.p===undefined){e.p=0;e.n=0;e.w=.8;e.q=null}
 if(e.w>0){e.w-=dt;if(e.w<=0){e.q=e.seq[e.p].slice();e.pt=0;pop(e.x+.5,e.y+.5,'♪','#ffe27a',40,1.6)}return}
 if(e.q){e.pt-=dt;if(e.pt<=0){const v=e.q.shift();if(v===undefined){e.q=null;e.n=0;toast(`따라 밟아 보자 (${e.p+1}/${e.seq.length})`);return}padHit(padOf(e.g,v));e.pt=.56}}}
function npadUp(e,u,dt){if(e.hl>0)e.hl-=dt;const c=dist(u.x,u.y,e.x+.5,e.y+.5)<.68;if(!c){e.inn=0;return}if(e.inn||G.scr)return;e.inn=1;const s=G.ents.find(q=>q.k=='song'&&q.g==e.g);padHit(e);u.pose=.2;u.pf=3;if(!s||!hasF(s.f)||getF(s.set)||s.w>0||s.q||G.fight||s.p===undefined)return;const S=s.seq[s.p];
 if(S[s.n]===e.v){s.n++;if(s.n>=S.length){s.p++;s.n=0;sfx('star');if(s.p>=s.seq.length)setF(s.set);else{pop(e.x+.5,e.y+.5,'좋아!','#ffe27a',34,1.6);s.w=1.2;if(s['s'+s.p])setF(s['s'+s.p])}}}
 else{s.n=0;s.w=1.3;sfx('fail');toast('음이 틀렸다. 다시 들어 보자.')}}
// ----- 신기루: 그림자가 없는 것은 가짜다 -----
function mirUp(e,u){if(e.gone_)return;if(dist(u.x,u.y,e.x+.5,e.y+.5)<.75){e.gone_=1;e.fo=1;sfx('magic');part(e.x+.5,e.y+.5,.5,['#fff0c0','#ffd98a','#fff'],14,1.6,7,-1.2,.8)}}
const mirA=e=>1-.2*Math.max(0,Math.sin(G.t*1.7+e.x*2.1+e.y)-.78)*4.5;
{const h0=hitFoe;hitFoe=function(f,by,m,o){if(f.e&&f.e.fake){if(f.dead||f.gone)return;f.dead=true;f.dt=.3;killTele(f);f.atk=null;sfx('magic');part(f.x,f.y,.5,['#fff0c0','#ffd98a','#fff'],16,2,7,-1.2,.8);pop(f.x,f.y,'신기루!','#ffe9b0',28,1.4);if(f.e.i!==undefined)G.run.kill[MAP.A.id+':'+f.e.i]=1;return}return h0(f,by,m,o)};
 const m0=mkFoe;mkFoe=function(e){const f=m0(e),w=G.stage&&!G.stage.tower&&!G.stage.rift?WDF[G.stage.w]:0;if(w&&G.stage.id!='1-1'){const b=f.M.boss?1:0;f.at*=w[b*2];f.hp*=w[b*2+1];f.mhp=f.hp}{const u=G.gup||[1,1];if(u[1]>1){f.at*=u[0];f.hp*=u[1];f.mhp=f.hp}}if(e.fake)f.at*=.2;return f};{const e0=enterArea;enterArea=function(...a){G.gup=gearUp(G.stage);return e0.apply(this,a)}}
 const g1=gimEnt;gimEnt=function(x,e,X,Y,k,add,P){if(e.k=='npad'){add(k-.3,()=>{const h=Math.max(0,e.hl||0)/.42;shadow(x,X,Y+2,34,.28);x.globalCompositeOperation='lighter';glow(X,Y-24,60+50*h,['255,130,110','255,210,80','120,235,150','120,180,255'][e.v],.35+.6*h);x.globalCompositeOperation='source-over';prop(x,['songR','songY','songG','songB'][e.v],X,Y+10,{s:.92,qy:1-.22*Math.sin(h*Math.PI)})});return 1}
  if(e.k=='mir'){if(e.gone_){e.fo-=DT*2.2;if(e.fo<=0)return 1}add(k,()=>prop(x,e.n,X,Y,{flip:e.flip,a:e.gone_?Math.max(0,e.fo):mirA(e)}));return 1}return g1(x,e,X,Y,k,add,P)}}

// ----- 난이도: 월드별 [적 공격, 적 체력, 보스 공격, 보스 체력] 배수. 앞 월드가 너무 쉬워서 앞쪽을 더 올렸다 -----
// 장비·겹치기·한계 돌파·도장으로 오른 힘이 그 월드의 기준을 넘으면, 넘은 만큼의 일부를 적에게도 준다
const GPB={1:1.5,2:1.45,3:1.4,4:1.45};
function gearUp(s){if(!s||s.tower||s.rift||!s.w||s.id=='1-1')return[1,1];const q=squad(s);let v=0;for(const h of q){const t=hstat(h),b=1+((SAVE.h[h]||{lv:1}).lv-1)*.085;v+=Math.sqrt(t.atk*t.hp/(HERO[h].atk*HERO[h].hp))/b}v/=q.length||1;const x=Math.max(0,v/(GPB[s.w]||1.45)-1.1);return[1+Math.min(.15,x*.22),1+Math.min(.5,x*.6)]}
const WDF={1:[1.35,1.22,1.25,1.2],2:[1.3,1.18,1.12,1.1],3:[1.28,1.12,1.06,1.04],4:[1.22,1.1,1.12,1.04]};
// 권장 레벨보다 많이 키웠으면 적도 그만큼은 아니어도 따라 강해진다(최대 6레벨)
function lvUp(s,hard){if(s.tower||s.rift||!s.w)return 0;const l=squad(s).map(h=>(SAVE.h[h]||{lv:1}).lv),a=l.reduce((x,y)=>x+y,0)/(l.length||1);return Math.floor(clamp((a-s.lv-(hard?14:0)-2)*.6,0,4))}

// 지역마다 다른 곡. 로비 곡은 로비에서만 쓴다
Object.assign(SONG,{
 office:{bpm:122,ch:[[67,0],[64,1],[60,0],[62,0]],mel:'1.1.3.1.|5.4.3.2.|1.1.3.5.|6.5.4.2.|8.8.7.5.|6.6.5.3.|4.4.3.2.|1.5.1...',ld:'square',pl:.7,dr:1},
 river:{bpm:98,ch:[[65,0],[62,1],[58,0],[60,0]],mel:'3.....5.|4...2...|3.....8.|7.5.....|6.....8.|5...3...|4.3.2.3.|1.......',ld:'sine',ap:1,dr:0},
 ruins:{bpm:86,ch:[[50,1],[48,0],[53,0],[50,1]],mel:'1..5....|4.3.1...|7...5...|.....3.4|5..8....|7.5.4...|3...4.2.|1.......',ld:'triangle',ap:2,dr:1},
 roots:{bpm:76,ch:[[52,1],[55,0],[50,1],[47,1]],mel:'..5...4.|3.......|..4...3.|2...1...|..6...5.|4...3...|..2.3.2.|1.......',ld:'sine',dr:1},
 night:{bpm:68,ch:[[57,1],[62,1],[53,0],[52,1]],mel:'5...3.4.|5.......|4...2.3.|4...1...|8...7.5.|6...5...|3.4.3.2.|1.......',ld:'triangle',ap:1,dr:0},
 market:{bpm:108,ch:[[50,2],[51,0],[50,2],[48,1]],mel:'1.23.21.|5.4.3...|4.34.5.3|2.3.1...|5.65.43.|4.54.32.|3.4.32.1|1...1...',ld:'triangle',pl:1.1,dr:1},
 oasis:{bpm:90,ch:[[52,2],[53,0],[57,1],[52,2]],mel:'5...6.5.|4.3.....|3...4.3.|2.1.....|8...7.6.|5...6.5.|4.3.2.3.|1.......',ld:'sine',ap:2,dr:1},
 temple:{bpm:80,ch:[[49,2],[50,0],[54,1],[49,2]],mel:'1.......|2.1.7...|5.......|4.3.2...|8.......|7.6.5...|3.2.4.3.|1.......',ld:'triangle',ap:1,dr:1},
 storm:{bpm:118,ch:[[50,1],[46,0],[48,0],[45,1]],mel:'5..5..4.|3...2...|3..3..4.|5...7...|8..7..5.|6...4...|5..4..3.|2...1...',ld:'square',ap:1,dr:2},
 sled:{bpm:172,ch:[[62,0],[67,0],[69,0],[62,0]],mel:'1.35.353|6.54.3..|2.46.464|7.65.4..|8.75.865|6.54.653|4.32.436|5.3.1...',ld:'square',pl:.9,dr:2},
 sneak:{bpm:104,ch:[[55,1],[55,1],[51,0],[50,2]],mel:'1..3..1.|..5.4...|1..3..4.|..3.2...|6..5..3.|..4.2...|3.2.7.2.|1.......',ld:'square',pl:.5,ap:0,dr:1},
 dark:{bpm:58,ch:[[48,1],[44,0],[53,1],[43,1]],mel:'5.......|...3....|4.......|...2....|3...5...|8.......|7...5...|.......1',ld:'sine',ap:1,dr:0},
 sort:{bpm:136,ch:[[52,1],[52,1],[48,0],[50,0]],mel:'1.1.5.1.|1.1.4.1.|3.3.6.3.|2.2.5.2.|1.1.8.1.|1.1.7.1.|6.5.4.3.|2.3.2.7.',ld:'square',pl:.5,ap:2,dr:2},
 clock:{bpm:120,ch:[[60,1],[56,0],[58,0],[55,1]],mel:'1...3...|5...3...|4...6...|5.......|8...7...|5...3...|4...3.2.|1.......',ld:'triangle',pl:1.2,ap:2,dr:0,tk:1},
 starr:{bpm:74,ch:[[61,0],[58,1],[54,0],[56,0]],mel:'8...5.8.|7...3...|6...5.6.|5.......|8...7.8.|6...4...|5.3.4.2.|3.......',ld:'sine',ap:1,dr:0}});
// 구역별로 갈아 끼우는 곡: 이야기 뒤에 원래 곡으로 돌아올 때도 같은 표를 따른다
const MZ={'1-1/hall':{lobby:'office'},'1-1/deck':{lobby:'office'},'1-3a/river':{forest:'river'},'1-4/ruin':{cave:'ruins'},'1-5/root':{cave:'roots'},'2-1a/oasis':{desert:'oasis',lobby:'night'},'2-1/town':{lobby:'night'},'2-2/*':{cave:'temple'},'2-3a/dune':{lobby:'night'},'2-4a/shade':{lobby:'market'},'2-S1/*':{lobby:'night'},'3-2a/hill1':{battle:'sled'},'3-2a/hill2':{boss:'sled'},'3-4/pass':{cave:'storm'},'3-4a/store':{archive:'sneak'},'4-1/hall':{cave:'dark'},'4-1a/*':{cave:'sort'},'4-2a/*':{archive:'clock'},'4-2b/obs':{archive:'starr'},'4-4/hall':{lobby:'office'}};
const mzOf=n=>{if(typeof MAP=='undefined'||!MAP||!G.stage)return n;const i=G.stage.id,a=MZ[i+'/'+MAP.A.id]||MZ[i+'/*'];return a&&a[n]||n};
{const m0=music;music=function(n){m0(n&&mzOf(n))}}

// ===== 손맛과 보스 연출 =====
// 1) 반송: 날아오는 탄을 베면 쏜 쪽으로 되돌아간다
const inFront=(u,p,r)=>{const dx=p.x-u.x,dy=p.y-u.y,d=Math.hypot(dx,dy);return d<r&&(d<.75||(dx*u.dx+dy*u.dy)/d/(Math.hypot(u.dx,u.dy)||1)>-.05)};
function shooter(p){let b=null,bs=99;const l=Math.hypot(p.vx,p.vy)||1;for(const f of G.foes){if(f.dead||f.gone||f.e.passive)continue;const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy)||1,s=d*(1.7+(dx*p.vx+dy*p.vy)/d/l);if(d<13&&s<bs){bs=s;b=f}}return b}
function sendBack(p,u){const f=p.src&&!p.src.dead?p.src:shooter(p);p.hero=1;p.by=u;p.big=1;p.m=p.rally?.6:1.5;p.hs=new Set();p.pierce=0;p.t=0;p.d=p.rally?6:1.5;p.sp=Math.max(9.5,p.sp*1.5);if(f){const d=dist(p.x,p.y,f.x,f.y)||1;p.vx=(f.x-p.x)/d;p.vy=(f.y-p.y)/d;p.tg=f}else{p.vx=-p.vx;p.vy=-p.vy}
 G.run.rf=(G.run.rf||0)+1;G.stop=Math.max(G.stop||0,p.rally?.1:.055);shake(p.rally?11:5);sfx('perfect',.05);if(p.rally)sfx('crit');fx('hit',p.x,p.y,{z:.45,s:p.rally?300:190,d:.24});part(p.x,p.y,.45,['#fff','#ffe27a','#7be8ff'],p.rally?16:8,3.6,6);pop(p.x,p.y,'반송!','#ffe27a',p.rally?44:32,1.3)}
function reflect(u,s){const r=u.W.ranged?1.55:1.85;let n=0;for(const p of G.pj)if(!p.hero&&!p.dead&&inFront(u,p,r)){sendBack(p,u);n++}if(n&&!SAVE.seen.rf){SAVE.seen.rf=1;save();toast('반송 성공! 날아오는 것은 베어서 보낸 쪽으로 돌려보낼 수 있다.')}}
{const a0=atkHit;atkHit=function(u,s){if(u===L())reflect(u,s);a0(u,s)};
 const p0=proj;let hin=0;proj=function(dt){p0(dt);if(SAVE.seen.rf||SAVE.seen.rfh||G.scr)return;if(G.pj.some(p=>!p.hero&&dist(p.x,p.y,L().x,L().y)<4)){SAVE.seen.rfh=1;save();toast('날아오는 탄은 피해도 되고, 칼로 쳐서 돌려보내도 된다!')}}}
// 2) 보스마다 다른 필살 동작
const RALLY={songi:{n:1,k:'parcel1',t:'훔친 소포 던지기!',c:'255,150,90'},sobok:{n:2,k:'i_letter',t:'반송 명령!',c:'150,220,255'},eoje:{n:2,k:'i_letter',t:'어제의 편지!',c:'170,110,255'},unread:{n:3,k:'i_letter',t:'읽기 싫어!',c:'255,90,110'}};
{const L_=(k,...n)=>MON[k].pat.push(...n);L_('songi','rally','rally');L_('deer','roots','roots');L_('sphinx','clockb','clockb');L_('sobok','stampf','stampf');L_('eoje','echo','echo');L_('unread','rally','rally');
 const P0=PAT_;PAT_=function(n,f,u){const id=f.e.t,dm=f.at,at=(p,t)=>{if(p.t>=t&&!(p.m=p.m||{})[t]){p.m[t]=1;return true}return false};
  if(n=='rally'){const R=RALLY[id];if(!R)return P0('slam',f,u);const need=R.n+(f.rage?1:0);return{t:0,d:9,k:0,up(p,dt){const h=L();
    if(at(p,.001)){faceTo(f,h.x-f.x,h.y-f.y);pop(f.x,f.y,R.t,'#ffe27a',30,2.3);sfx('roar');p.n=0}
    if(p.t<.9){f.fr=f.M.hs?4:2;if(Math.random()<.5)part(f.x,f.y,1.4,['#fff',`rgb(${R.c})`],1,1.2,7,-1,.4);return}
    const go=(sp)=>{const d=dist(f.x,f.y,h.x,h.y)||1,vx=(h.x-f.x)/d,vy=(h.y-f.y)/d;faceTo(f,vx,vy);p.o={k:'ltr',ic:R.k,gc:R.c,rally:1,src:f,x:f.x+vx*(f.r0+.5),y:f.y+vy*(f.r0+.5),z:.55,vx,vy,sp,t:0,d:5,dmg:dm*1.1};G.pj.push(p.o);p.sw=.3;sfx('throw')};
    if(at(p,.9))go(5.4);if(p.sw>0){p.sw-=dt;f.fr=f.M.hs?5:3}else f.fr=0;const o=p.o;if(!o)return;
    if(!o.hero&&!o.dead&&o.t<1.1){const d=dist(o.x,o.y,h.x,h.y)||1,q=Math.min(1,dt*3);o.vx=lerp(o.vx,(h.x-o.x)/d,q);o.vy=lerp(o.vy,(h.y-o.y)/d,q)}
    if(o.hero&&dist(o.x,o.y,f.x,f.y)<f.r0+1.15){p.n++;o.dead=1;if(p.n<need){part(o.x,o.y,.6,['#fff',`rgb(${R.c})`],12,3,6);fx('hit',o.x,o.y,{z:.5,s:230,d:.2});shake(8);go(5.4+p.n*1.9);return}
     p.t=99;f.stun=Math.max(f.stun,3.4);f.ail=0;pop(f.x,f.y,'반송 완료!','#ffe27a',48,2.3);sfx('boom');sfx('chain');G.stop=.13;G.slow=.5;G.flash=.14;shake(22);fx('boom',f.x,f.y,{s:360,d:.45,z:.5});hitFoe(f,h,5,{big:1,kb:0,ail:.1,ch:1});openChain(f,'stun');return}
    if(o.dead||o.t>=o.d)p.t=99}}}
  // 소복: 머리 위를 따라다니다 떨어지는 반려 도장. 소복 곁으로 끌고 가면 제 발등을 찍는다
  if(n=='stampf'){const N=f.rage?4:3;return{t:0,d:N*1.45+.5,k:0,up(p){f.fr=(p.t%1.45)<1?4:5;if(at(p,.001)){pop(f.x,f.y,'반려 도장!','#ff8a7a',32,2.4);sfx('roar')}
    for(let i=0;i<N;i++)if(at(p,.1+i*1.45)){const h=L();tele({sh:'circ',x:h.x,y:h.y,r:1.75,d:1.35,dmg:dm*1.25,by:f,q:1,stp:1,fol:h,lock:.42,stpf:1,cb:t=>{G.flash=Math.max(G.flash||0,.06);if(dist(t.x,t.y,f.x,f.y)<t.r+f.r0*.6&&!(f.stun>0)){p.t=99;breakArm(f,10);f.stun=Math.max(f.stun,3.6);pop(f.x,f.y,'제 발등을 찍었다!','#ffe27a',42,2.4);G.slow=.4;shake(20);sfx('chain');openChain(f,'stun')}}})}}}}
  // 어제: 하람이 조금 전에 지나온 길을 그대로 따라 벤다
  if(n=='echo'){const H=(G.hist||[]).slice(-(f.rage?16:12));if(H.length<4)return P0('iai',f,u);return{t:0,d:1.5+H.length*.11,k:0,up(p){f.fr=p.t<.7?4:5;if(at(p,.001)){pop(f.x,f.y,'네가 지나온 길이야.','#c0a0ff',30,2.5);sfx('sk_shadow');}
    for(let i=0;i<H.length;i++)if(at(p,.15+i*.11)){const q=H[i];G.fx.push({n:'ghost',u:'h_haram',f:[1,0,2,0][i%4],fl:q[2],x:q[0],y:q[1],t:0,d:1.05});tele({sh:'circ',x:q[0],y:q[1],r:.85,d:.95,dmg:dm*.75,by:f,cb:t=>{fx('sl_v',t.x,t.y,{s:210,d:.2,z:.4,r:i*1.3});part(t.x,t.y,.3,['#a86bff','#1c0f38','#fff'],5,2.4,6);if(i%2)sfx('swing',.05)}})}}}}
  if(n=='roots')return{t:0,d:2.7,k:0,up(p){f.fr=p.t<.8?4:p.t<1.9?5:0;if(at(p,.001)){pop(f.x,f.y,'뿌리가 솟는다!','#a8f07a',28,2.4);sfx('roar');p.L=G.party.filter(q=>!q.dead).map(q=>Math.atan2(q.y-f.y,q.x-f.x));if(f.rage)p.L.push(...p.L.map(a=>a+.5),p.L[0]-.5)}
    for(let i=1;i<=9;i++)if(at(p,.05+i*.13))for(const a of p.L){const x=f.x+Math.cos(a)*(i*.95+.4),y=f.y+Math.sin(a)*(i*.95+.4);if(blk(x,y))continue;tele({sh:'circ',x,y,r:.72,d:.78,dmg:dm*.85,by:f,cb:t=>{G.fx.push({n:'spike',x:t.x,y:t.y,t:0,d:.5,s:rnd(.85,1.2)});part(t.x,t.y,.1,['#6a4a2a','#8ad05a','#4fd8ff'],6,2,7);if(i%2)sfx('block',.05)}})}}};
  if(n=='clockb'){const s=Math.random()<.5?1:-1,N=f.rage?13:10;return{t:0,d:1.2+N*.3,k:0,up(p){f.fr=p.t<.8?2:6;if(at(p,.001)){pop(f.x,f.y,s>0?'시계 방향으로 돈다!':'거꾸로 돈다!','#ffe27a',28,2.4);sfx('roar');p.a=Math.atan2(u.y-f.y,u.x-f.x)-s*.5}
    for(let i=0;i<N;i++)if(at(p,.05+i*.3))for(let j=0;j<(f.rage?3:2);j++){const a=p.a+s*i*.3+j*(f.rage?2.094:3.1416);tele({sh:'line',x:f.x,y:f.y,an:a,r:8,wd:.42,d:.85,dmg:dm*.8,by:f,cb:t=>{for(let k=1;k<8;k++){const X=t.x+Math.cos(t.an)*k,Y=t.y+Math.sin(t.an)*k;part(X,Y,.15,['#ffe9b0','#e0a850','#fff'],4,1.6,7);if(k%2)fx('hit',X,Y,{s:130,d:.22,z:.2})}if(!j)sfx('magic',.05)}})}}}}
  return P0(n,f,u)}}
{const d0=pjDraw;pjDraw=function(x,p,P){if(p.k!='ltr')return d0(x,p,P);const[X,Y]=P(p.x,p.y,p.z);shadow(x,...P(p.x,p.y),24,.3);x.save();x.globalCompositeOperation='lighter';glow(X,Y,74+8*Math.sin(G.t*18),p.hero?'255,226,120':p.gc,.75);x.restore();if(Math.random()<.6)part(p.x,p.y,p.z,p.hero?['#ffe27a','#fff']:['#fff',`rgb(${p.gc})`],1,.6,6,0,.35);x.save();x.translate(X,Y);x.rotate(p.t*9*(p.hero?1.6:1));prop(x,p.ic,0,26,{s:p.ic=='parcel1'?.95:1.05});x.restore()};
 const f0=fxDraw;fxDraw=function(x,P){for(const f of G.fx)if(f.n=='spike'){const k=f.t/f.d,[X,Y]=P(f.x,f.y),h=Math.min(1,k*7)*(k>.7?(1-k)/.3:1);if(h<=0)continue;x.save();x.beginPath();x.rect(X-60,Y-150,120,156);x.clip();prop(x,META.p.stalag?'stalag':'thorn',X,Y+4+(1-h)*80,{s:.62*f.s});x.restore()}f0(x,P)}}
// 3) 보스 기술이 떨어진 자리에 그 보스다운 흔적
const BTH={songi:['#ff7a5a','#fff1d8','#b8e05a'],deer:['#4fd8ff','#2a2050','#7be05a'],sphinx:['#ffd98a','#e0a850','#fff2c8'],baekf:['#bfe6ff','#fff'],sobok:['#fff','#bfe6ff','#7ac8ff'],eoje:['#a86bff','#1c0f38','#fff'],unread:['#f4ead0','#ff5a6a','#fff']};
{const t0=teleHit;teleHit=function(t){const c=t.by&&t.by.M&&t.by.M.boss&&BTH[t.by.e.t];if(c&&t.sh=='circ')part(t.x,t.y,.15,c,Math.round(6+t.r*5),2+t.r*1.4,8,5,.75);t0(t)}}
const BSG={songi:'rally',deer:'roots',sphinx:'clockb',baekf:'snowr',sobok:'stampf',eoje:'echo',unread:'rally'};
{const d0=tryDash;tryDash=function(rt){const u=L(),h=u&&u.dash;d0(rt);const v=L();if(v&&v.dash>0&&!(h>0)){const a=Math.round(Math.atan2(v.ddy,v.ddx)/1.5708)&3,D=G.dh||(G.dh={n:0});D.n=D.a===a?D.n+1:1;D.a=a;D.x=v.ddx;D.y=v.ddy}}}
// 4) 보스 분노: 둘레의 사람을 밀어내고 충격파가 퍼진다 / 화면 가장자리가 물든다
{const b0=bossAI;bossAI=function(f,u,d,dt){const r=f.rage,sg=BSG[f.e.t],pt=f.pat;if(f.rage&&!f.last&&!f.M.mb&&f.hp<f.mhp*.22){f.last=1;f.pat=null;killTele(f);toast((LST[f.e.t]||[f.M.n+'의 마지막 발악!'])[0]);sfx('roar');G.stop=.1;fx('quake',f.x,f.y,{s:520,d:.5});shake(16);f.cd=.7;f.nx=sg}
  // 같은 쪽으로만 구르면 어제가 읽는다
  if(f.e.t=='eoje'&&!f.pat&&G.dh&&G.dh.n>=3&&!(f.rd>G.t)){f.rd=G.t+9;G.dh.n=0;pop(f.x,f.y,'또 그쪽으로 구르네.','#c0a0ff',28,2.3);const h=L();f.pat=PAT_('iai',f,{x:h.x+G.dh.x*2.6,y:h.y+G.dh.y*2.6});return}
  if(f.nx&&!f.pat&&f.cd<=dt){f.pat=PAT_(f.nx,f,u);f.lp=f.nx;f.nx=null;return}
  b0(f,u,d,dt);if(pt&&!f.pat&&f.last)f.cd*=f.e.t=='sphinx'?1:.78;if(!r&&f.rage){G.stop=.16;G.flash=.12;fx('quake',f.x,f.y,{s:620,d:.6});part(f.x,f.y,.6,BTH[f.e.t]||['#fff'],34,5.5,10,3,.9);for(const q of G.party)if(!q.dead){const l=dist(q.x,q.y,f.x,f.y)||1;if(l<4){q.kx=(q.x-f.x)/l*9;q.ky=(q.y-f.y)/l*9;q.inv=Math.max(q.inv,.8)}}}}}
// 따라다니는 도장과 지나온 길 기억
{const u0=update;let ht=0;update=function(dt){u0(dt);for(const t of G.tele)if(t.fol&&t.d-t.t>t.lock&&!t.fol.dead){t.x=lerp(t.x,t.fol.x,Math.min(1,dt*9));t.y=lerp(t.y,t.fol.y,Math.min(1,dt*9))}if(G.boss&&L()&&!G.scr&&(ht+=dt)>.12){ht=0;const u=L(),H=G.hist||(G.hist=[]),l=H[H.length-1];if(!l||dist(l[0],l[1],u.x,u.y)>.45){H.push([u.x,u.y,u.flip]);if(H.length>24)H.shift()}}}
 const e0=enterArea;enterArea=function(...a){G.hist=[];return e0(...a)};
 const d0=drawTele;drawTele=function(x,t,P){d0(x,t,P);if(!t.stpf)return;const[X,Y]=P(t.x,t.y),r=t.d-t.t,h=r>t.lock?150+Math.sin(G.t*9)*6:150*(r/t.lock)**1.6;x.save();x.globalAlpha=.95;prop(x,'w_seal',X,Y-h+10,{s:2.3});x.restore()}}
// 5) 보스 마무리: 멈칫 → 흑백 한 장면 → 이름표
{const k0=killFoe;killFoe=function(f,by){if(f.dead)return;const last=!f.M.boss&&f.aggro&&!G.foes.some(q=>q!==f&&!q.dead&&!q.gone&&q.aggro&&!q.e.passive);k0(f,by);
  if(f.M.boss){G.stop=.42;G.fin={f,t:performance.now(),by:by&&by.hero?by:L()};document.body.classList.add('fin');setTimeout(()=>document.body.classList.remove('fin'),900);sfx('boom');sfx('crit');G.pj=G.pj.filter(p=>p.hero);G.tele=[];setTimeout(()=>{if(!MAP)return;const e=$('bcard');e.innerHTML=`<small>승부 끝</small><b>${f.M.n} 제압!</b>`;e.className='';void e.offsetWidth;e.className='on'},620)}
  else if(last&&f.dead){G.stop=Math.max(G.stop||0,.07);G.slow=Math.max(G.slow,.2);shake(8)}};
 const r0=render;render=function(){r0();const F=G.fin;if(F&&MAP){const t=performance.now()-F.t,x=X;if(t>760||t<0){if(t>760)G.fin=null}else{x.setTransform(Q,0,0,Q,0,0);const P=(a,b,z=0)=>[isoX(a,b)+G.ox,isoY(a,b)-z*ZPX+G.oy],f=F.f,[A,B]=P(f.x,f.y,1);
   if(t<420){x.fillStyle=t<70?'#fff':'#0b0a22';x.fillRect(0,0,VW,VH);const c=t<70?'#0b0a22':'#fff';x.fillStyle=c;x.globalAlpha=t<70?1:.92;for(let i=0;i<22;i++){const a=i/22*6.283+h2(i,1)*.2,w=.012+h2(i,3)*.05,r=150+h2(i,2)*160+t*.25;x.beginPath();x.moveTo(A+Math.cos(a)*r,B+Math.sin(a)*r*.75);x.lineTo(A+Math.cos(a-w)*1500,B+Math.sin(a-w)*1500);x.lineTo(A+Math.cos(a+w)*1500,B+Math.sin(a+w)*1500);x.fill()}x.globalAlpha=1;
    const[X0,Y0]=P(f.x,f.y),fi=f.M.mb?f.M.r*4:f.M.boss&&!f.M.hs?7:0,cut=clamp((t-190)/230,0,1),CY=Y0-86,DR=(ox,oy)=>spr(x,f.s,fi,X0+ox+(cut?0:rnd(-3,3)),Y0+3+oy,f.flip,{s:f.M.sc||1,white:t<70?0:1,a:1});
    if(!cut)DR(0,0);else for(const q of[-1,1]){const o=Math.pow(cut,.6)*48;x.save();x.beginPath();x.moveTo(X0-420,CY+150);x.lineTo(X0+420,CY-150);x.lineTo(X0+420,CY+q*600);x.lineTo(X0-420,CY+q*600);x.closePath();x.translate(q*o,q*o*.35);x.clip();DR(0,0);x.restore()}
    if(t>150){const k=clamp((t-150)/70,0,1),w=(1-clamp((t-240)/180,0,1))*15+1.5;x.save();x.strokeStyle='#ffe27a';x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(X0-420,CY+150);x.lineTo(X0-420+840*k,CY+150-300*k);x.stroke();x.restore()}const u=F.by;if(u&&!u.dead){const[U,V]=P(u.x,u.y);spr(x,u.fs||u.s,u.fr||0,U,V+3,u.flip,{white:t<70?0:1,a:1})}}
   else{if(!F.lt){F.lt=1;const fx0=f.x,fy0=f.y;for(let i=0;i<16;i++){const a=i/16*6.283+rnd(-.2,.2),v=rnd(1.6,4.2);G.fly.push({x:fx0,y:fy0,z:.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(2.4,5.2),r:rnd(6.3),vr:rnd(-7,7),t:0,n:pick(['i_letter','i_letter','i_stamp','i_starp'])})}}x.fillStyle=`rgba(255,255,255,${.8*(1-(t-420)/340)})`;x.fillRect(0,0,VW,VH)}}}
  // 연속 공격 수
  const C=G.cmb;if(C&&C.n>=5&&!G.scr&&G.mode=='play'&&G.t-C.t<2.2){const x=X,k=Math.max(0,1-(G.t-C.t)*6);x.setTransform(Q,0,0,Q,0,0);x.globalAlpha=Math.min(1,(2.2-(G.t-C.t))*2);const c=C.n>=50?'#ff7ad0':C.n>=25?'#ffb03a':C.n>=10?'#ffe27a':'#ffffff';popText(x,''+C.n,VW-196,VH*.38,54+k*22,c);popText(x,'연속',VW-126,VH*.38,24,'#ffffff');x.globalAlpha=1}
  const b=G.boss;if(b&&b.rage&&!b.dead&&!G.scr){const x=X,c=(BTH[b.e.t]||['#f55'])[0];x.setTransform(Q,0,0,Q,0,0);x.globalAlpha=.2+.08*Math.sin(G.t*4);let g=EDG[c];if(!g){g=mkC(160,80);const q=g.getContext('2d'),r=q.createRadialGradient(80,40,30,80,40,92);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,c);q.fillStyle=r;q.fillRect(0,0,160,80);EDG[c]=g}x.drawImage(g,0,0,VW,VH);x.globalAlpha=1}}}
const EDG={};
// 6) 연속 공격: 끊기지 않고 때리면 필살기가 조금씩 빨리 찬다
{const h0=hitFoe;hitFoe=function(f,by,m,o={}){const hp=f.hp;h0(f,by,m,o);if(f.hp<hp&&(by===L()||o.ch)){const C=G.cmb&&G.t-G.cmb.t<2.2?G.cmb:G.cmb={n:0,t:0};C.n++;C.t=G.t;if(C.n==10||C.n%25==0){const u=L();u.skcd=Math.max(0,u.skcd-1.5);sfx('star',.1)}G.run.cb=Math.max(G.run.cb||0,C.n)}}}

// 7) 지금 노리는 적의 발밑 표시, 눈밭에서는 그림자를 진하게, 동료 필살기는 덜 가리게
{const f0=foeDraw;foeDraw=function(x,f,P){if(f===G.tgt&&!f.dead){const[X,Y]=P(f.x,f.y),r=(f.M.boss&&!f.M.hs?(f.M.mb?52:86):34)*(f.M.sc||1),a=G.t*2.4;x.save();x.strokeStyle='rgba(255,236,150,.85)';x.lineWidth=3.5;for(let i=0;i<4;i++){x.beginPath();x.ellipse(X,Y+2,r,r*.5,0,a+i*1.571,a+i*1.571+.85);x.stroke()}x.restore()}f0(x,f,P)};
 const r1=render;render=function(){const u=MAP&&G.mode=='play'&&!G.scr&&L();G.tgt=u&&!u.dead&&!u.carry?u.atk&&u.atk.tg&&!u.atk.tg.dead?u.atk.tg:near(u,u.W.ranged||3.2):null;r1()};
 const e0=enterArea;enterArea=function(id,x,y,q){const A=G.stage&&G.stage.areas[id];if(A&&!A.shd&&(A.theme=='snow'||A.theme=='pass'))A.shd=1.75;return e0(id,x,y,q)};
 let ch=0;const c0=doChain;doChain=function(i){ch=1;const r=c0(i);ch=0;return r};
 const x0=fx;fx=function(n,x,y,o={}){if(!ch&&n[0]=='k'&&n[1]=='_'&&L()&&n.slice(2)!=L().hero){o.s=(o.s||400)*.58;o.al=.5}x0(n,x,y,o)}}

// 우두머리가 삼켰던 편지가 쏟아져 나온다
G.fly=[];{let lt=0;const r1=render;render=function(){r1();const n=performance.now(),dt=Math.min(.05,(n-lt)/1000);lt=n;if(!G.fly.length)return;if(!MAP){G.fly=[];return}const x=X;x.setTransform(Q,0,0,Q,0,0);for(const p of G.fly){p.t+=dt;p.vz-=7*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<.05){p.z=.05;p.vz*=-.3;p.vx*=.6;p.vy*=.6;p.vr*=.5}p.r+=p.vr*dt;x.save();x.globalAlpha=clamp((2.1-p.t)/.5,0,1);x.translate(isoX(p.x,p.y)+G.ox,isoY(p.x,p.y)-p.z*ZPX+G.oy);x.rotate(p.r);prop(x,p.n,0,18,{s:.62});x.restore()}G.fly=G.fly.filter(p=>p.t<2.1)}}

// ===== 저장·화면 =====
const SK='starpost_v1';let SAVE;
const newSave=()=>({v:1,ms:{},mm:{},cg:{},h:{haram:{lv:1,xp:0,st:0}},party:['haram'],lead:'haram',gold:500,gem:600,stamp:0,gear:[],eq:{},st:{},cl:{},hd:{},ch:{},pc:{},f:{},tools:{},q:0,qd:{},base:{prod:1,train:0,t:Date.now()},tower:0,rift:0,shop:{},pull:0,snd:1,seen:{},sh:{},con:{lunch:3,red:1,lens:1},dust:0,deco:{},trs:{},tr:'',qk:'lunch',ttl:''});
function load(){try{const r0=localStorage.getItem(SK)||localStorage.getItem(SK+'_ok'),s=JSON.parse(r0);SAVE=s?Object.assign(newSave(),s):newSave();if(s)try{localStorage.setItem(SK+'_ok',r0)}catch(_){}}catch(e){SAVE=newSave();try{const r=localStorage.getItem(SK);if(r)localStorage.setItem(SK+'_bak',r);const k=JSON.parse(localStorage.getItem(SK+'_ok'));if(k)SAVE=Object.assign(newSave(),k)}catch(_){}}for(const h in JST)if(SAVE.cl[JST[h]])SAVE.f['j_'+h]=1;AU.on=!!SAVE.snd}
function save(){try{localStorage.setItem(SK,JSON.stringify(SAVE));save.f=0}catch(e){if(!save.f){save.f=1;setTimeout(()=>toast('이 브라우저에는 기록이 저장되지 않는다.'),50)}}}
let GID=0;function addGear(id){SAVE.gear.push({u:Date.now()%1e8*100+(GID++%100),id,lv:0});const g=SAVE.gear[SAVE.gear.length-1];return g}
const eqOf=id=>{const e=SAVE.eq[id]||{};return['w','a','c'].map(k=>SAVE.gear.find(g=>g.u==e[k])).filter(Boolean)};
const need=l=>Math.round(40*Math.pow(l,1.55)+20);const maxLv=()=>10+Math.min(60,Object.keys(SAVE.cl).length*4);
function gainXp(id,x){const h=SAVE.h[id];let up=0;h.xp+=x;while(h.lv<maxLv()&&h.xp>=need(h.lv)){h.xp-=need(h.lv);h.lv++;up++}if(h.lv>=maxLv())h.xp=Math.min(h.xp,need(h.lv)-1);return up}
let tT;function toast(t){const e=$('toast');e.textContent=jos(t);e.className='on';clearTimeout(tT);tT=setTimeout(()=>e.className='',2300)}
function areaName(t){const e=$('arean');e.innerHTML=`<i>${G.stage.no}</i><b>${t}</b>`;e.className='';void e.offsetWidth;e.className='on'}
function banner2(t,c,id){const e=$('skb');e.style.setProperty('--c',c);e.innerHTML=`<div class="f" style="background-image:url(a/${HERO[id].pt}.webp)"></div><b>${t}</b>`;e.className='';void e.offsetWidth;e.className='on'}
let gQ=[];function got(l){gQ.push(...l);if(!got.on)gotN()}function gotN(){const g=gQ.shift(),e=$('got');if(!g){got.on=0;return}got.on=1;e.innerHTML=`<img src="${iconURL(g[0])}"><b>${g[1]}</b>`;e.className='';void e.offsetWidth;e.className='on';setTimeout(gotN,1050)}
function joinCard(id,had,done){const h=HERO[id],e=$('join');sfx('win');e.innerHTML=`<div class="ray"></div><div class="f" style="background-image:url(a/${h.pt}.webp)"></div><p>${had?'이미 함께하던 동료':'새로운 동료'}</p><h2>${h.n}</h2><span>${had?h.n+'의 인연 편지 1장을 받았다. 영웅 화면에서 쓸 수 있다.':h.t}</span><i class="nx">눌러서 계속</i>`;e.className='on';const t0=Date.now(),z=()=>{clearTimeout(joinCard.t);e.className='';e.onpointerdown=null;joinCard.x=null;done&&done()};joinCard.x=z;joinCard.t=setTimeout(z,6000);e.onpointerdown=v=>{v.stopPropagation();v.preventDefault();if(Date.now()-t0>500)z()}}
// ----- HUD -----
function hud(){const s=G.stage;if(!s||G.mode!='play')return;$('hGold').textContent=G.run.gold;$('hStamp').textContent=G.run.stamps;const ks=Object.values(G.run.keys).reduce((a,b)=>a+b,0);$('hKey').textContent=ks;$('hKeyB').style.display=ks?'flex':'none';
 const n=G.party.length;let h='';G.party.forEach((u,i)=>{h+=`<div class="pc${i==G.lead?' ld':''}" data-i="${i}"><div class="f" style="background-image:url(${sprURL(u.s,0,1)})"></div><div class="hp"><i></i></div><div class="cd"></div><em>연계!</em></div>`});if($('party').dataset.n!=n+'.'+G.lead+G.party.map(p=>p.hero)){$('party').innerHTML=h;$('party').dataset.n=n+'.'+G.lead+G.party.map(p=>p.hero);for(const c of $('party').children)c.onpointerdown=e=>{e.stopPropagation();e.preventDefault();tapP(+c.dataset.i)}}
 const tb=$('bTool');tb.style.display=SAVE.tools.bomb?'flex':'none'}
function tapP(i){const u=G.party[i];if(!u||u.dead||G.scr)return;if(G.chain&&i!=G.lead){if(doChain(i))return}if(i==G.lead)return stPanel('stat');const o=L();if(o){if(o.grab)letGo(o);if(o.carry&&!u.carry){u.carry=o.carry;o.carry=null}o.vx=o.vy=0}G.lead=i;SAVE.lead=u.hero;save();sfx('click');fx('heal',u.x,u.y,{s:130,d:.3,z:.3});G.party.forEach(p=>p.tr=[]);hud()}
function hudTick(){const u=L();if(!u)return;const ch=$('party').children;G.party.forEach((p,i)=>{const c=ch[i];if(!c)return;const w=Math.round(p.hp/p.mhp*100);if(c._w!=w){c._w=w;c.querySelector('.hp i').style.width=w+'%';c.classList.toggle('low',w<30)}const d=p.dead?1:0;if(c._d!=d){c._d=d;c.classList.toggle('dead',!!d)}const q=!!(G.chain&&i!=G.lead&&!p.dead&&!G.chain.used.includes(i));if(c._q!=q){c._q=q;c.classList.toggle('ch',q)}});
 const s=$('bSkill'),k=u.skcd>0?u.skcd/(u.H.wp=='bell'?14:10):0;const kq=Math.ceil(k*24)/24;if(s._k!==kq){s._k=kq;s.style.setProperty('--k',kq)}const st=u.skcd>0?Math.ceil(u.skcd):'';if(s._t!==st){s._t=st;$('skN').textContent=st;s.classList.toggle('rdy',!st)}if(s._h!=u.hero){s._h=u.hero;$('skL').textContent=u.H.sk;s.style.setProperty('--c',u.H.c);bg('bSkill','b_'+u.hero)}
 const b=G.boss,bb=$('boss');if(b&&!b.dead&&!b.gone&&!G.scr){bb.classList.toggle('arm',b.arm>0);$('coldv').style.opacity=0;if(bb._b!==b){bb._b=b;bb.style.display='block';$('bossN').textContent=b.M.n}$('bossH').style.width=Math.max(0,b.hp/b.mhp*100)+'%';$('bossA').style.width=Math.min(100,(b.stun>0?1:b.ail/160||0)*100)+'%'}else if(bb._b){bb._b=null;bb.style.display='none'}
 {const c=MAP.A.cold?G.cold||0:0;if($('coldv')._v!==(c*50|0)){$('coldv')._v=c*50|0;$('coldv').style.opacity=c}}
 if(G.md||!hudTick.t||G.t-hudTick.t>.25){hudTick.t=G.t;G.md=0;mini();hGoal();itemBtn();buffTick()}}
function actLabel(){const e=G.near,u=L(),b=$('bAtk'),c=u&&u.carry;const t=c?(c.k=='brazc'?'놓기':G.near&&G.near.want!==undefined?K[G.near.k].wl||'전하기':'던지기'):u&&u.grab?'놓기':e?K[e.k].lb?K[e.k].lb(e,u):K[e.k].lab:'';b.classList.toggle('act',!!t);if(actLabel.l!==t){actLabel.l=t;$('atkL').textContent=t;bg('bAtk',!t?'b_atk':t=='대화'||t=='읽기'||t=='전하기'?'b_talk':t=='던지기'?'b_throw':'b_hand')}}
const bg=(i,n)=>{$(i).style.backgroundImage=`url(${iconURL(n)})`};function btnArt(){bg('bAtk','b_atk');bg('bDash','b_roll');bg('bTool','b_bomb');bg('joy','b_joy');$('joy').firstElementChild.style.backgroundImage=`url(${iconURL('b_knob')})`}
function miniB(){const M=MAP,c=mkC(M.w,M.h);G.mc=c}
function mini(){const M=MAP;if(!G.mc||!M)return;const x=G.mc.getContext('2d'),im=x.createImageData(M.w,M.h),d=im.data,s=G.seen;for(let i=0;i<s.length;i++){if(!s[i])continue;const c=M.A.g[i],h=M.A.hid.has(i);let q=c=='#'||h&&!G.inH?[70,80,140,120]:c=='w'||c=='x'?[80,170,240,210]:[236,226,196,225];d.set(q,i*4)}x.putImageData(im,0,0);
 const cv=$('mini'),g=cv.getContext('2d'),W=cv.width,H=cv.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const k=5.4;const u=L();g.setTransform(k*.866,k*.5,-k*.866,k*.5,W/2-(u.x-u.y)*k*.866,H/2-(u.x+u.y)*k*.5);g.imageSmoothingEnabled=false;g.drawImage(G.mc,0,0);const dot=(a,b,c,r)=>{g.fillStyle=c;g.beginPath();g.arc(a,b,r,0,7);g.fill()};for(const e of G.ents){if(e.gone||e.hide||!s[Math.floor(e.y)*M.w+Math.floor(e.x)])continue;if(e.k=='chest'&&!e.open&&hasF(e.need))dot(e.x+.5,e.y+.5,'#ffb83a',.8);else if(e.k=='star'&&hasF(e.f))dot(e.x+.5,e.y+.5,'#fff27a',.9);else if(e.k=='npc')dot(e.x+.5,e.y+.5,'#7dffa0',.7);else if(e.k=='warp'&&hasF(e.f))dot(e.x+.5,e.y+.5,'#6fd8ff',1)}for(const e of exits())if(e.z&&hasF(e.f)&&s[Math.floor(e.y)*M.w+Math.floor(e.x)])dot(e.x,e.y,'#6fd8ff',1);if(G.run.st['lens:'+M.A.id]){const c=.866,R=W/2-8,H2=H/2-8;for(const e of M.A.ents){const q=CK.find(q=>q[0]==e.k);if(!q||cHas(G.stage,M.A.id,e))continue;let dx=(e.x+.5-u.x),dy=(e.y+.5-u.y),X=(dx-dy)*k*c,Y=(dx+dy)*k*.5;const m=Math.max(Math.abs(X)/R,Math.abs(Y)/H2,1);X/=m;Y/=m;g.save();g.setTransform(1,0,0,1,W/2+X,H/2+Y);g.fillStyle='#14204a';g.beginPath();g.arc(0,0,m>1?6.5:7.5,0,7);g.fill();g.fillStyle={star:'#fff27a',stamp:'#d9b8ff',chest:'#ffb83a',memo:'#7dffd8'}[e.k];g.beginPath();g.arc(0,0,m>1?4.2:5.4,0,7);g.fill();g.restore()}}for(const f of G.foes)if(!f.dead&&!f.gone&&f.aggro)dot(f.x,f.y,'#ff5a4a',.75);dot(u.x,u.y,'#14204a',1.2);dot(u.x,u.y,'#fff',.85)}
// ----- 편성 -----
const wOpen=w=>!!WORLD[w]&&(w==1||!!SAVE.cl[{2:'1-5',3:'2-3',4:'3-5',5:'4-4'}[w]]);
const capOf=s=>s.cap?s.cap:s.tower||s.rift?4:s.id=='1-1'?1:['1-2','1-3','1-S1'].includes(s.id)?2:3;
const canGo=(s,h)=>!!SAVE.h[h]&&!(JST[h]==s.id&&!SAVE.f['j_'+h]);
function squad(s){if(s.team)return s.team.slice();if(s.id=='1-1')return['haram'];const n=capOf(s),base=s.tower||s.rift?SAVE.party:(SAVE.sq||SAVE.party);let l=base.filter(h=>canGo(s,h));if(!SAVE.sq||s.tower||s.rift)for(const h of SAVE.party)if(l.length<n&&canGo(s,h)&&!l.includes(h))l.push(h);if(!l.length)l=['haram'];return l.slice(0,n)}
// 확인 창
function confirmBox(t,d,y,n,yes,no){const o=document.createElement('div');o.className='cfm';o.innerHTML=`<div class="scb cf"><h2>${jos(t)}</h2><p>${jos(d)}</p><div class="bt"><button class="b2" id="cN">${n}</button><button class="b1" id="cY">${y}</button></div></div>`;$('st').appendChild(o);sfx('click');const z=f=>e=>{e.stopPropagation();o.remove();f&&f()};o.querySelector('#cN').onclick=z(no);o.querySelector('#cY').onclick=z(yes);o.onpointerdown=e=>e.stopPropagation()}
function askEnd(how){if(G.mode!='play')return;if(G.auto)return clearStage();G.mode='ask';G.inp.x=G.inp.y=0;G.inp.atk=0;const s=G.stage,T=starTotal(s),g=starGot(s.id),P=stampTotal(s),q=stampGot(s.id);confirmBox(how=='ship'?'우편선에 탈까?':'여기서 배달을 마칠까?',`별 조각 ${g}/${T} · 우표 ${q}/${P}<br>${g<T||q<P?'아직 못 찾은 것이 남아 있다. 나중에 다시 와도 된다.':'빠짐없이 다 찾았다!'}`,how=='ship'?'출발하기':'마치고 나가기','더 둘러보기',()=>{G.mode='play';clearStage()},()=>{G.mode='play'})}
// ----- 스테이지 시작/끝 -----
function startStage(id,hard){const s=STG[id];G.stage=s;G.hard=hard?1:0;G.lv=s.lv+(hard?14:0)+lvUp(s,hard);G.F={};G.tasks=[];G.scrQ=[];G.scr=null;G.slow=G.stop=0;G.run={gold:0,xp:0,stars:0,stamps:0,keys:{},st:{},kill:{},seen:{},time:0,cp:null};G.lead=0;G.bn=null;G.bf={};G.icd={};G.cold=0;G.tintT=0;G.ff=0;for(const i of s.cg||[])new Image().src=`a/cg_${i}.webp`;warmArt();
 let ids=squad(s);if(hard&&s.hf)for(const k of s.hf)G.F[k]=1;G.party=ids.map(h=>mkHero(h,0,0));const li=s.team?0:ids.indexOf(SAVE.lead);G.lead=li>=0?li:0;closeAll();$('scr').innerHTML='';$('scr').className='';G.mode='load';$('bcard').className='';document.body.className='play';$('party').dataset.n='';$('blk').style.opacity=1;
 setTimeout(()=>{G.mode='play';const rm=G.resume;G.resume=null;if(rm){G.F=rm.F||{};Object.assign(G.run,rm.run);G.run.bcd=0;enterArea(rm.c.a,rm.c.x,rm.c.y)}else enterArea(s.start[0],s.start[1]+.5,s.start[2]+.5);hud();itemBtn(1);$('blk').style.opacity=0;if(rm){$('hNo').textContent=s.no+' '+s.n;return}$('hNo').textContent=s.no+' '+s.n;if(s.intro&&!hard)runScr(s.intro());if(hard&&s.hint&&!SAVE.hd[s.id])runScr(s.hint())},60)}
function starTotal(s){let n=0;for(const k in s.areas)n+=s.areas[k].ents.filter(e=>e.k=='star').length;return n}
function stampTotal(s){let n=0;for(const k in s.areas)n+=s.areas[k].ents.filter(e=>e.k=='stamp').length;return n}
const starGot=id=>Object.keys((SAVE.st[id]||{s:{}}).s).length,stampGot=id=>Object.keys(SAVE.pc).filter(k=>k.startsWith(id+'/')).length;
// 내용이 길어 화면을 넘으면 그만큼 줄여서 단추까지 모두 보이게 한다
function fitBox(e){if(!e)return;const h=e.offsetHeight,k=Math.min(1,(VH-24)/h);e.style.transform=`translateY(-50%) scale(${k})`}
function clearStage(){if(G.mode!='play')return;const s=G.stage;if(s.outro&&!G.F._o&&!G.hard){G.F._o=1;runScr((function*(){yield*s.outro();G.F._e=1;setTimeout(clearStage,30)})());return}
 G.mode='end';dropMid();music(null);sfx('win');const MS=missions(s),ow=msGet(s.id),nw=MS.map((m,i)=>m[1]()?1:ow[i]||0),msN=nw.filter((v,i)=>v&&!ow[i]).length;if(MS.length&&!G.hard){SAVE.ms=SAVE.ms||{};SAVE.ms[s.id]=nw;SAVE.gem+=msN*30}const id=s.id,first=G.hard?!SAVE.hd[id]:!SAVE.cl[id];if(s.tower){SAVE.tower=Math.max(SAVE.tower,s.tower)}else if(s.rift){}else if(G.hard)SAVE.hd[id]=1;else SAVE.cl[id]=1;
 let xp=Math.round(G.run.xp+(s.xp||(40+s.lv*22)*(s.w>2?1.5:1))),gold=Math.round((80+s.lv*30)*(s.w>2?1.6:1)),gem=first&&!s.rift?(s.tower?40:100):0;SAVE.gold+=gold;SAVE.gem+=gem;gem+=msN*30;const ups=[];for(const p of G.party){const u=gainXp(p.hero,xp);if(u)ups.push(p.H.n+' '+SAVE.h[p.hero].lv+'레벨!')}
 if(first&&s.reward)addGear(s.reward).nw=1;const EX=[];if(first){EX.push(addCon(rCon()),addCon(lucky()))}else if(Math.random()<.65)EX.push(addCon(lucky()));if(!first&&Math.random()<.35){const g=roll(PG.filter(p=>ITEM[p[0]].r<=(s.lv>12||G.hard?3:2)));addGear(g).nw=1;EX.push([ITEM[g].i,ITEM[g].n])}if(s.rift){SAVE.stamp+=s.rift*2}save();
 const T=starTotal(s),GT_=starGot(id);const m=Math.floor(G.run.time/60),sc=Math.floor(G.run.time%60);
 setTimeout(()=>{document.body.className='res';$('scr').className='on res';const mis=MS.length&&!G.hard,lf=mis||T;$('scr').innerHTML=`<div class="rs rz"><h1>${s.tower?'돌파!':s.rift?'채집 완료!':'배달 완료!'}</h1><h3>${s.no} ${s.n}${G.hard?' · 지난 여정':''}</h3><div class="rcw">${lf?`<div class="rcL">${mis?`<b class="rk">${'CBAS'[MS.filter(m=>m[1]()).length]}</b><div class="ms">${MS.map(m=>`<span class="${m[1]()?'ok':''}">${m[0]}</span>`).join('')}</div>`:''}${T?`<p class="stq">숨은 별 조각 <b>${GT_}/${T}</b></p><div class="sts">${Array.from({length:T},(_,i)=>`<img class="${i<GT_?'on':''}" style="animation-delay:${.2+i*.15}s" src="${iconURL('i_starp')}">`).join('')}</div>`:''}${T&&GT_<T?`<p class="hint">${T-GT_}개가 아직 숨어 있다. 벽과 나무 사이를 살펴보자.</p>`:''}${T&&!s.rift&&!s.tower&&typeof sbAny=='function'&&sbAny(s.w)?'<p class="stw">지도에서 별 보상 상자를 열 수 있다!</p>':''}</div>`:''}<div class="rcR"><div class="rw"><span><img src="${iconURL('i_gold')}">${gold+G.run.gold}</span>${gem?`<span><img src="${iconURL('i_gem')}">${gem}</span>`:''}${stampTotal(s)?`<span><img src="${iconURL('i_stamp')}">${stampGot(id)}/${stampTotal(s)}</span>`:''}${s.rift?`<span><img src="${iconURL('i_stamp')}">+${s.rift*2}</span>`:''}${first&&s.reward?`<span><img src="${iconURL(ITEM[s.reward].i)}">${ITEM[s.reward].n}</span>`:''}${EX.map(e=>`<span><img src="${iconURL(e[0])}">${e[1]}</span>`).join('')}</div><div class="hs">${G.party.map(p=>`<div><img src="${sprURL(p.s,3)}"><i><b style="width:${Math.min(100,SAVE.h[p.hero].xp/need(SAVE.h[p.hero].lv)*100)}%"></b></i><span>Lv.${SAVE.h[p.hero].lv}</span></div>`).join('')}</div><p>${ups.join(' · ')||`경험치 ${xp} · 걸린 시간 ${m}분 ${sc}초`}</p></div></div><div class="bt"><button class="b2" id="rA">다시 하기</button><button class="b1" id="rN">${s.tower?'다음 층':'계속'}</button></div></div>`;fitBox($('scr').querySelector('.rs'));
  $('rA').onclick=()=>startStage(id,G.hard);$('rN').onclick=()=>{MAP=null;if(s.after&&first&&!G.hard)return s.after();if(s.tower)return openTower();lobby();if(!s.rift)openMap(s.w)}},700)}
function fail(){if(G.mode!='play')return;G.mode='end';sfx('fail');music('sad');G.slow=1;setTimeout(()=>{$('scr').className='on res';document.body.className='res';$('scr').innerHTML=`<div class="rs fl"><h1>배달 실패…</h1><p>${pick(['수취인 부재보다 슬픈 배달부 부재.','영웅 탭에서 레벨을 올리면 훨씬 수월해진다.','빨간 범위가 다 차기 전에 벗어나자. 구르기는 잠깐 무적이다.','적이 기절하면 왼쪽 위 동료 얼굴을 눌러 연계할 수 있다.'])}</p><div class="bt"><button class="b2" id="rQ">나가기</button><button class="b1" id="rR">${G.run.cp?'제단에서 다시':'다시 도전'}</button></div></div>`;$('rQ').onclick=()=>{MAP=null;dropMid();lobby()};$('rR').onclick=()=>{if(!G.run.cp)return startStage(G.stage.id,G.hard);$('scr').className='';$('scr').innerHTML='';document.body.className='play';G.mode='play';G.party.forEach(p=>{p.dead=false;p.hp=p.mhp});const c=G.run.cp;enterArea(c.a,c.x,c.y,true)}},1100)}
function pause(){if(G.mode!='play'||G.scr)return;G.mode='pause';G.inp.x=G.inp.y=0;G.inp.atk=0;G.inp.hold=0;const s=G.stage;$('scr').className='on pz';$('scr').innerHTML=`<div class="pn sm"><h2>잠시 멈춤</h2><p>${s.no} ${s.n}</p><div class="inf"><span><img src="${iconURL('i_starp')}">${starGot(s.id)}/${starTotal(s)}</span><span><img src="${iconURL('i_stamp')}">${stampGot(s.id)}/${stampTotal(s)}</span></div><button class="b1" id="pR">계속하기</button><div class="p2"><button class="b2" id="pG">임무·수집</button><button class="b2" id="pB">가방</button></div><button class="b2" id="pA">구역 다시 시작</button><div class="p2"><button class="b2" id="pS">소리 ${SAVE.snd?'끄기':'켜기'}</button><button class="b2" id="pF">속도 표시 ${FPS.on?'끄기':'켜기'}</button></div><button class="b3" id="pQ">스테이지 나가기</button></div>`;const bk=()=>{$('scr').className='';$('scr').innerHTML='';G.mode='play'};$('pR').onclick=bk;$('pF').onclick=()=>{fpsSet(FPS.on?0:1);$('pF').textContent='속도 표시 '+(FPS.on?'끄기':'켜기')};$('pG').onclick=()=>stPanel('goal');$('pB').onclick=()=>gameBag();$('pA').onclick=()=>{bk();const A=G.ini||{};const w=G.lastIn;enterArea(MAP.A.id,w?w[0]:L().x,w?w[1]:L().y)};$('pS').onclick=()=>{SAVE.snd=SAVE.snd?0:1;AU.on=!!SAVE.snd;save();G.mode='play';pause()};$('pQ').onclick=()=>confirmBox('스테이지에서 나갈까?','지금까지 모은 별 조각과 우표, 보물은 남는다. 진행 상황과 경험치는 사라지고 처음부터 다시 시작한다.','나가기','계속하기',()=>{MAP=null;dropMid();lobby()})}
const _ea=enterArea;enterArea=function(id,x,y,q){G.lastIn=[x,y];const r=_ea(id,x,y,q);snapMid();return r};
// 하던 배달 기억하기: 제단·구역 이동·화면을 벗어날 때 저장해 두고, 다시 켜면 이어서 한다
function snapMid(here){const s=G.stage;if(G.mode!='play'||!MAP||!s||s.tower||s.rift||G.scr||(G.scrQ&&G.scrQ.length)||!L()||L().dead||L().hk||G.auto)return;const c=here&&!G.fight?{a:MAP.A.id,x:G.safe[0],y:G.safe[1]}:G.run.cp&&here?G.run.cp:{a:MAP.A.id,x:G.lastIn[0],y:G.lastIn[1]};SAVE.mid=JSON.parse(JSON.stringify({id:s.id,h:G.hard,F:G.F,run:G.run,c}));save()}
function dropMid(){if(SAVE.mid){delete SAVE.mid;save()}}
function askMid(){const m=SAVE.mid;if(!m||!STG[m.id])return dropMid();confirmBox('하던 배달이 남아 있다',`${STG[m.id].no} ${STG[m.id].n}. 멈춘 곳부터 이어서 할까?`,'이어하기','그만두기',()=>{G.resume=m;startStage(m.id,m.h)},dropMid)}
// ----- 로비 -----
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e5?Math.floor(n/1e3)+'K':Math.floor(n).toLocaleString();
const nav=(i,l,f,d)=>`<button class="nv" data-f="${f}"><img src="${iconURL(i)}"><span>${l}</span>${d?'<u></u>':''}</button>`;
function cur(){return`<div class="cur">${[['stamp','i_stamp'],['gold','i_gold'],['gem','i_gem']].map(([k,i])=>`<button data-cu="${k}"><img src="${iconURL(i)}">${fmt(SAVE[k])}${MAP?'':'<u>+</u>'}</button>`).join('')}</div>`}
function pend(){const b=SAVE.base,h=Math.min(12,(Date.now()-b.t)/36e5);return Math.floor(h*90*b.prod*(1+Object.keys(SAVE.cl).length*.1)*(1+.03*Object.keys(SAVE.deco||{}).length))}
const QUEST=[['우체국 첫 출근을 마치기','cl:1-1',300,'1-1'],['속삭임 숲 어귀 지나기','cl:1-2',200,'1-2'],['영웅 한 명을 5레벨로 키우기','lv:5',150,0],['버섯 도적단 혼내주기','cl:1-3',300,'1-3'],['영웅 소환을 1번 하기','pull:1',100,0],['부엉이 유적 탐사하기','cl:1-4',300,'1-4'],['별 조각 10개 모으기','star:10',300,0],['편지 먹는 괴물 막기','cl:1-5',500,'1-5'],['별의 탑 3층 오르기','tower:3',200,0],['모래시계 사막에 도착하기','cl:2-1',300,'2-1'],['별 조각 20개 모으기','star:20',500,0],['파라오에게 편지 전하기','cl:2-3',600,'2-3'],['별의 탑 10층 오르기','tower:10',600,0],['돌아온 편지 마을에 닿기','cl:3-1',400,'3-1'],['돌아온 소포의 주인 찾기','cl:3-3',400,'3-3'],['눈보라 고개 넘기','cl:3-4',500,'3-4'],['수취 거절 장부 확인하기','cl:3-5',800,'3-5'],['별 조각 40개 모으기','star:40',800,0],['기억 조각 9개 모으기','memo:9',800,0],['기억의 서고 내려가기','cl:4-2',800,'4-2'],['마지막 편지 읽기','cl:4-3',1500,'4-3']];
const allStar=()=>Object.values(SAVE.st).reduce((a,s)=>a+Object.keys(s.s).length,0);
function qok(q){const[k,v]=q[1].split(':');return k=='cl'?!!SAVE.cl[v]:k=='lv'?Object.values(SAVE.h).some(h=>h.lv>=+v):k=='pull'?SAVE.pull>=+v:k=='star'?allStar()>=+v:k=='memo'?Object.keys(SAVE.mm||{}).length>=+v:SAVE.tower>=+v}
function lobby(){G.mode='menu';MAP=null;G.scr=null;G.scrQ=[];$('bSkip').style.display='none';document.body.className='menu';music('lobby');$('scr').className='on lob';$('bub').style.display='none';
 const q=QUEST[SAVE.q],ok=q&&qok(q),ld=SAVE.h[SAVE.lead]?SAVE.lead:SAVE.party[0],H=HERO[ld],pd=pend();
 $('scr').innerHTML=`<div class="bg" style="background-image:url(a/lobby.webp)"></div><div id="lch"></div><div class="lg"></div>
 <div class="pf" data-f="prof"><div class="f" style="background-image:url(a/${H.pt}.webp)"></div><div><b>${H.n}</b><i>${SAVE.ttl||rankOf()}</i><em>전투력 ${fmt(SAVE.party.reduce((a,h)=>a+cp(h),0))}</em></div></div>${cur()}
 <div class="rt"><button class="sd" data-f="base"><img src="${iconURL('i_coffee')}"><span>우체국 운영</span>${RD('base').length?'<u></u>':''}</button><button class="sd" data-f="tower"><img src="${iconURL('hourglass')||iconURL('i_starp')}"><span>별의 탑</span></button></div>
 <div class="nl">${nav('l_menu','메뉴','menu')}${nav('l_hero','영웅','hero',RD('hero').length)}${nav('i_bag','가방','bag',RD('bag').length)}${nav('l_shop','상점','shop',RD('shop').length)}</div>
 <div class="qs${ok?' ok':''}" data-f="quest"><img src="${iconURL('i_letter')}"><div>${q?`<b>${q[0]}</b><i>${ok?'눌러서 보상 받기':'진행 중 · 눌러서 이동'}</i>`:'<b>모든 안내 임무를 끝냈다!</b><i>지난 여정과 기억 조각에 도전해 보자</i>'}</div>${q?`<em><img src="${iconURL('i_gem')}">${q[2]}</em>`:''}</div>
 <div class="nr">${nav('l_summon',sumOpen()?'소환':'소환 🔒','summon',RD('summon').length)}${nav('l_battle','전투','battle')}${nav('l_adv','모험','map',RD('map').length)}</div><div id="ov"></div>`;if(SAVE.mid&&!G.auto)setTimeout(askMid,350);
 lobWalk();for(const b of $('scr').querySelectorAll('[data-f]'))b.onclick=()=>{sfx('click');({map:()=>openMap(),hero:openHeroes,summon:openSummon,shop:()=>openShop(),menu:openMenu,battle:openBattle,base:openBase,tower:openTower,quest:doQuest,prof:openProfile,bag:()=>openBag()})[b.dataset.f]()}}
const shN=h=>(SAVE.sh&&SAVE.sh[h])||0;
// 빨간 점이 켜지는 까닭. 로비의 점, 들어간 화면 위쪽의 안내, 해당 칸의 점이 모두 이 목록 하나를 따른다
const upAble=h=>!!SAVE.h[h]&&(SAVE.party.includes(h)||(SAVE.sq||[]).includes(h))&&SAVE.h[h].lv<maxLv()&&SAVE.gold>=upCost(SAVE.h[h].lv);
const newSt=()=>Object.values(STG).filter(s=>s.w&&!s.tower&&!s.rift&&wOpen(s.w)&&openS(s)&&(!s.un||s.un())&&!SAVE.cl[s.id]&&!SAVE.seen['st_'+s.id]);
const RDOT='<var class="rd"></var>';
function RD(k){const R=[],add=(t,go)=>R.push({t,go});
 if(k=='hero'){const l=HID.filter(h=>SAVE.h[h]&&shN(h)),u=HID.filter(upAble);if(l.length)add(`한계 돌파할 수 있는 영웅 ${l.length}명`,()=>{hSel=l[0];openHeroes();limitPop(l[0])});if(u.length)add(`골드로 성장할 수 있는 영웅 ${u.length}명`,()=>{hSel=u[(u.indexOf(hSel)+1)%u.length];openHeroes()})}
 else if(k=='bag'){const n=SAVE.gear.filter(g=>g.nw).length;if(n)add(`새 장비 ${n}개 · 모두 확인`,()=>{for(const g of SAVE.gear)delete g.nw;save();openBag('gear')})}
 else if(k=='shop'){if(SAVE.shop.d!=day()||!SAVE.shop.s_free)add('오늘의 무료 보급품을 받을 수 있다',()=>openShop('day'))}
 else if(k=='summon'){if(sumOpen()&&SAVE.gem>=150)add(`모은 보석으로 ${SAVE.gem>=1350?10:1}번 소환할 수 있다`,()=>toast('아래 단추로 소환한다. 보석을 아껴 두어도 괜찮다.'))}
 else if(k=='map'){const l=newSt();if(l.length)add(`새로 열린 스테이지 ${l[0].sub?l[0].n:l[0].no}${l.length>1?` 외 ${l.length-1}곳`:''}`,()=>{openMap(l[0].w);stageCard(l[0])})}
 else if(k=='base'){const p=pend();if(p>=60)add(`받을 수 있는 배달 수입 ${fmt(p)}골드`,()=>toast('왼쪽 칸의 받기를 누르면 골드가 들어온다.'))}
 return R}
const RDK={hv:'hero',bgv:'bag',shv:'shop',smv:'summon',mapv:'map',bsv:'base'};
function rdBar(){const o=$('ov'),w=o&&o.querySelector('.rdw');if(!w)return;const k=RDK[o.className.split(' ').find(c=>RDK[c])],L=k&&!MAP?RD(k):[];w.innerHTML=L.map((r,i)=>`<button data-r="${i}">${RDOT}<span>${r.t}</span></button>`).join('');for(const b of w.children)b.onclick=()=>{sfx('click');L[+b.dataset.r].go()}}
function doQuest(){const q=QUEST[SAVE.q];if(!q)return;if(qok(q)){SAVE.gem+=q[2];SAVE.q++;save();sfx('chest');got([['i_gem','보석 '+q[2]]]);lobby()}else if(q[3])openMap(+q[3][0]);else if(q[1][0]=='l')openHeroes();else if(q[1][0]=='p')openSummon();else if(q[1][0]=='t')openTower();else openMap()}
// 로비에서 돌아다니는 영웅들
let lobT;function lobWalk(){cancelAnimationFrame(lobT);const box=$('lch');const c=mkC(VW,VH);c.width=VW*Q;c.height=VH*Q;c.style.cssText='position:absolute;inset:0;width:100%;height:100%';box.appendChild(c);const x=c.getContext('2d');const k=Math.max(VW/1672,VH/941),X0=(VW-1672*k)/2,Y0=(VH-941*k)/2;const at=(a,b)=>[X0+a*k,Y0+b*k];
 const ids=[...new Set([SAVE.lead,...SAVE.party,...Object.keys(SAVE.h)])].filter(h=>SAVE.h[h]).slice(0,6);const P=ids.map((h,i)=>({h,a:[760,640,1010,1120,700,980][i],b:[610,520,610,520,640,660][i],w:rnd(3),fl:i>1,an:0}));P.push({npc:'cat',a:560,b:560,cat:1,fl:true});if(SAVE.cl['1-1'])P.push({npc:'postm',a:1010,b:440,cat:1});if(SAVE.cl['1-3'])P.push({npc:'kid',a:1190,b:600,cat:1,fl:true});if(SAVE.cl['3-2'])P.push({npc:'foxma',a:470,b:640,cat:1});if(haruHome())P.push({npc:'haru',a:800,b:452,cat:1});if(SAVE.cl['4-4'])P.push({npc:'granny',a:1290,b:640,cat:1,fl:true});haruSpot(at(800,452));lobMore(P);c.onclick=ev=>{const r=c.getBoundingClientRect(),mx=(ev.clientX-r.left)/r.width*VW,my=(ev.clientY-r.top)/r.height*VH;let b=null,bd=62;for(const p of P){if(p.draw)continue;const[X,Y]=at(p.a,p.b),d=Math.hypot(X-mx,Y-38-my);if(d<bd){bd=d;b=[p,X,Y]}}if(b)lobTalk(...b)};decoDraw(x,at,k,P);let l=performance.now();
 const st=t=>{if(!c.isConnected)return;lobT=requestAnimationFrame(st);const dt=Math.min(.05,(t-l)/1e3);l=t;if($('ov').innerHTML&&$('ov').dataset.full)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(Q,0,0,Q,0,0);const T=t/1e3;
  const[fxx,fy]=at(908,520);x.globalCompositeOperation='lighter';glow.x=x;glow(fxx,fy,170+Math.sin(T*9)*8,'255,150,60',.4);for(let i=0;i<5;i++){const h=((T*.9+i*.37)%1);glow(fxx+Math.sin(T*5+i*2)*9,fy-h*46,20*(1-h),'255,190,80',.6*(1-h))}for(let i=0;i<16;i++){const q=(T*.03+h2(i,1))%1;x.fillStyle='#ffe9a8';x.globalAlpha=.3+.6*Math.abs(Math.sin(T*1.5+i));x.beginPath();x.arc(h2(i,2)*VW+Math.sin(T*.6+i)*30,VH*(1-q),2,0,7);x.fill()}glow.x=null;x.globalAlpha=1;x.globalCompositeOperation='source-over';
  for(const p of P.slice().sort((a,b)=>a.b-b.b)){if(p.draw){p.draw();continue}if(!p.cat){p.w-=dt;if(p.w<0){if(p.tx){p.tx=0;p.w=rnd(1.5,5)}else{let a,b,n=0;do{a=rnd(560,1250);b=rnd(470,680)}while((((a-908)/365)**2+((b-560)/135)**2>1||Math.hypot((a-908)/110,(b-535)/62)<1||(SAVE.deco&&Object.keys(SAVE.deco).some(d=>SAVE.deco[d]==1&&DPOS[d]&&Math.hypot((a-DPOS[d][0])/(DPOS[d][2]*.62),(b-DPOS[d][1]+14)/48)<1))||(((a-705)/85)**2+((b-505)/45)**2<1)||(((a-1100)/85)**2+((b-512)/45)**2<1))&&n++<40);p.tx=a;p.ty=b;p.w=4}}if(p.tx){const d=Math.hypot(p.tx-p.a,(p.ty-p.b)*1.7);if(d<4)p.w=0;else{const s=70*dt/d;p.fl=p.tx<p.a;p.bk=p.ty<p.b-20;p.a+=(p.tx-p.a)*s;p.b+=(p.ty-p.b)*s;p.an+=dt}}}
   const[X,Y]=at(p.a,p.b);shadow(x,X,Y,24,.3);const f=p.sp?p.sp[1]:p.npc!==undefined?npcF(p.npc)[1]:(p.tx?[1,0,2,0][Math.floor(p.an*8)%4]:0)+(p.bk&&p.tx?8:0);spr(x,p.sp?p.sp[0]:p.npc!==undefined?npcF(p.npc)[0]:'h_'+p.h,f,X,Y+3,p.fl,{s:p.sc||1.02,qy:1+Math.sin(T*3+p.a)*.013})}};lobT=requestAnimationFrame(st)}
// ----- 창 -----
function ov(t,body,cls=''){$('toast').className='';const o=$('ov');o.dataset.full=1;o.className='on '+cls;o.innerHTML=`<div class="tb"><button class="bk">‹</button><h2>${t}</h2><div class="rdw"></div>${cur()}</div><div class="bd">${body}</div>`;rdBar();o.querySelector('.bk').onclick=()=>{sfx('click');closeOv()};return o.querySelector('.bd')}
function closeOv(){const o=$('ov');if(!o)return;if(o._bk){const f=o._bk;o._bk=null;return f()}o.className='';o.innerHTML='';o.dataset.full='';lobby()}
function closeAll(){}
const refCur=()=>{const c=document.querySelector('#ov .cur');if(c)c.outerHTML=cur()};
const STAR=n=>'★'.repeat(n);
// 모험 지도
let mW=1;function openMap(w){mW=w||mW||1;while(mW>1&&!wOpen(mW))mW--;const W=WORLD[mW];const o=ov('모험','','mapv');const ls=W.st.map(id=>STG[id]).filter(s=>!s.un||s.un());const pre=openS,NS=newSt();
 o.innerHTML=`<div class="mp" style="background-image:url(a/${W.bg}.webp)"></div><div class="mn">${ls.map(s=>{const[a,b]=s.pos,op=pre(s),c=SAVE.cl[s.id],T=starTotal(s),g=starGot(s.id);return`<button class="nd${op?'':' lk'}${c?' cl':''}${s.sub?' sb':''}${s.dun?' dg':''}" data-s="${s.id}" style="--x:${a};--y:${b}"><i>${op?(s.sub?'?':s.no.split('-')[1]):''}</i><span>${s.sub?'':s.no+' '}${op?s.n:'???'}</span>${T&&op?`<em>★ ${g}/${T}</em>`:''}${NS.includes(s)?RDOT:''}</button>`}).join('')}</div><div class="wt"><button class="b2" ${mW==1?'disabled':''} id="wP">‹</button><b>월드 ${mW}. ${W.n}</b><button class="b2" id="wC">수집 현황</button><button class="b2" ${wOpen(mW+1)?'':'disabled'} id="wN">›</button></div>`;
 $('wP').onclick=()=>openMap(mW-1);$('wN').onclick=()=>openMap(mW+1);$('wC').onclick=()=>{sfx('click');openCollect()};
 for(const b of o.querySelectorAll('.nd'))b.onclick=()=>{const s=STG[b.dataset.s];if(!pre(s)){sfx('block');toast(`'${STG[s.req].no} ${STG[s.req].n}'을(를) 먼저 끝내야 한다.`);return}sfx('click');stageCard(s)}}
function pickRow(s){const l=squad(s),n=capOf(s);return`<p class="prn">함께 갈 동료 <b>${l.length}/${n}</b>${s.id=='1-1'?' · 첫 출근은 하람 혼자':''}</p>`+(s.id=='1-1'?['haram']:HID.filter(h=>SAVE.h[h])).map(h=>`<button class="pk${l.includes(h)?' on':''}${canGo(s,h)?'':' no'}" data-p="${h}"><img src="${sprURL('h_'+h)}"><i>Lv.${SAVE.h[h].lv}</i></button>`).join('')}
function stageCard(s,hard){if(s.w&&!SAVE.seen['st_'+s.id]){SAVE.seen['st_'+s.id]=1;save();const n=document.querySelector(`.nd[data-s="${s.id}"] .rd`);if(n)n.remove();rdBar()}const T=starTotal(s),g=starGot(s.id),hop=SAVE.cl[s.id];let d=document.querySelector('.sc');if(d)d.remove();d=document.createElement('div');d.className='sc';d.innerHTML=`<div class="scb"><button class="x">×</button><small>${s.dun?'숨은 던전':s.sub?'곁가지 이야기':'주요 이야기'} · 권장 레벨 ${s.lv+(hard?14:0)}</small><h2>${s.no} ${s.n}</h2><p>${hard?(s.hd||'삼 년 전, 두 번째 하람이 지나간 길. 그때의 적은 훨씬 사나웠다.'):s.d}</p><div class="sts">${T?`<p class="stq">숨은 별 조각 <b>${g}/${T}</b></p>`:''}${Array.from({length:T},(_,i)=>`<img class="${i<g?'on':''}" src="${iconURL('i_starp')}">`).join('')}</div><div class="rw"><span><img src="${iconURL('i_stamp')}">${stampGot(s.id)}/${stampTotal(s)}</span><span><img src="${iconURL('chestB')}">${Object.keys(SAVE.ch).filter(k=>k.startsWith(s.id+'/')).length}/${Object.values(s.areas).reduce((a,A)=>a+A.ents.filter(e=>e.k=='chest').length,0)}</span></div>${missions(s).length&&!hard?`<div class="ms">${missions(s).map((m,i)=>`<span class="${msGet(s.id)[i]?'ok':''}">${m[0]}</span>`).join('')}</div>`:''}<div class="df" ${s.nohard?'style="display:none"':''}><button class="${hard?'':'on'}" id="dN">이번 여정</button><button class="${hard?'on':''}" id="dH" ${hop?'':'disabled'}>지난 여정${hop?'':' 🔒'}</button></div><div class="pr">${pickRow(s)}</div><button class="b1 go" id="sG">출발!</button></div>`;$('ov').appendChild(d);d.querySelector('.x').onclick=()=>d.remove();$('dN').onclick=()=>stageCard(s,0);$('dH').onclick=()=>hop&&stageCard(s,1);for(const p of d.querySelectorAll('[data-p]'))p.onclick=()=>{const h=p.dataset.p,n=capOf(s);let l=squad(s);if(s.id=='1-1')return;if(!canGo(s,h)){toast(HERO[h].n+': 이 스테이지에서 합류한다.');return}if(l.includes(h)){if(l.length<2){toast('적어도 한 명은 가야 한다.');return}l=l.filter(x=>x!=h)}else{if(l.length>=n)l.pop();l.push(h)}SAVE.sq=l;if(!l.includes(SAVE.lead))SAVE.lead=l[0];save();sfx('click');stageCard(s,hard)};$('sG').onclick=()=>{auInit();sfx('open');startStage(s.id,hard)}}
// 영웅
const upCost=l=>Math.round(35*Math.pow(l,1.45)+45);let hSel;
function openHeroes(){hSel=hSel&&SAVE.h[hSel]?hSel:SAVE.lead;const b=ov('영웅','','hv');const id=hSel,h=HERO[id],s=SAVE.h[id],st=hstat(id),inP=SAVE.party.includes(id),e=SAVE.eq[id]||{};
 const slot=(k,l)=>{const g=SAVE.gear.find(z=>z.u==e[k]);return`<button class="sl r${g?ITEM[g.id].r:0}" data-k="${k}"><s>${l}</s>${g?`<img src="${iconURL(ITEM[g.id].i)}"><i>${g.lv?'+'+g.lv:''}</i><b>${ITEM[g.id].n}</b>`:'<em>+</em><b>눌러서 고르기</b>'}</button>`};
 b.innerHTML=`<div class="hl">${HID.map(k=>{const o=SAVE.h[k];return`<button class="hc${o?'':' no'}${k==id?' on':''}" data-h="${k}"><div class="f" style="background-image:url(a/${HERO[k].pt}.webp)"></div><b>${o?'Lv.'+o.lv:'미보유'}</b>${SAVE.party.includes(k)?'<u>편성</u>':''}${o&&shN(k)?`<s>${shN(k)}</s>`:upAble(k)?RDOT:''}</button>`}).join('')}</div>
 <div class="hm"><div class="pt" style="background-image:url(a/${h.pt}.webp)"></div><img class="ps" src="${sprURL('h_'+id)}"></div>
 <div class="hd"><small style="color:${EL[h.el][1]}">${EL[h.el][0]} 속성 · ${WPN[h.wp].n}</small><h2>${h.n} <em>${h.t}</em></h2><div class="str">${'★'.repeat(h.r)}${s.st?` <i>한계 돌파 ${s.st}</i>`:''}<button class="lbB${shN(id)?' hot':''}" id="hL"><img src="${iconURL('i_letter')}">인연 편지 ${shN(id)}장 · 한계 돌파${shN(id)?RDOT:''}</button></div><p>${h.ds}</p><div class="xb"><i style="width:${Math.min(100,s.xp/need(s.lv)*100)}%"></i><b>Lv.${s.lv} / ${maxLv()}</b></div><div class="ss"><span>공격 <b>${st.atk}</b></span><span>체력 <b>${st.hp}</b></span><span>방어 <b>${st.def}</b></span><span>치명 <b>${Math.round(st.crit*100)}%</b></span></div><div class="sk"><b style="color:${h.c}">${h.sk}</b> ${h.skd}</div><div class="es">${slot('w','무기')}${slot('a','갑옷')}${slot('c','장신구')}<button class="ae${betterG(id)?' hot':''}" id="hE">추천<br>장비</button></div><div class="bt"><button class="b1" id="hU">성장 <img src="${iconURL('i_gold')}">${fmt(upCost(s.lv))}${upAble(id)?RDOT:''}</button><button class="b2" id="hP">${inP?(SAVE.lead==id?'대장':'대장으로'):'탑 편성'}</button>${inP&&SAVE.party.length>1?'<button class="b3" id="hO">빼기</button>':''}</div></div>`;
 for(const c of b.querySelectorAll('.hc'))c.onclick=()=>{sfx('click');if(!SAVE.h[c.dataset.h]){const H=HERO[c.dataset.h];toast(JST[c.dataset.h]?`${H.n}: 이야기를 진행하면 만날 수 있다.`:`${H.n}: 소환으로 데려올 수 있다.`);return}hSel=c.dataset.h;openHeroes()};
 $('hU').onclick=()=>{const c=upCost(s.lv);if(s.lv>=maxLv())return toast('스테이지를 더 끝내면 최대 레벨이 올라간다.');if(SAVE.gold<c){sfx('block');return toast('골드가 부족하다.')}SAVE.gold-=c;s.lv++;s.xp=0;save();sfx('star');openHeroes()};
 $('hP').onclick=()=>{if(inP){SAVE.lead=id}else{if(SAVE.party.length>=4)return toast('4명까지 편성할 수 있다. 한 명을 먼저 빼자.');SAVE.party.push(id)}save();sfx('click');openHeroes()};if($('hO'))$('hO').onclick=()=>{SAVE.party=SAVE.party.filter(x=>x!=id);if(SAVE.lead==id)SAVE.lead=SAVE.party[0];save();openHeroes()};
 $('hE').onclick=()=>{autoEq(id);openHeroes()};$('hL').onclick=()=>{sfx('click');limitPop(id)};for(const x of b.querySelectorAll('.sl'))x.onclick=()=>gearPick(id,x.dataset.k)}
// 소환 (보석은 놀면서만 얻음)
const PH=[['haram',0],['danpung',18],['geomun',22],['tongtong',18],['mio',11],['baekseol',11],['rua',10],['sera',10]],PG=[['wood',14],['bow',14],['opener',13],['pen',13],['stamp',13],['coat',9],['neck',9],['crystal',4],['leaf',4],['iron',2.5],['ranger',2],['ringg',1.5],['blaze',.5],['starst',.3],['boots',.2]];const PG3=[['frost',.4],['snowbow',.4],['seal',.4],['tome',.4],['fur',.4],['night',.3],['compass',.3]];
const sumOpen=()=>!!SAVE.cl['1-3'];const poolH=()=>PH.filter(([h,w])=>w&&(!JST[h]||SAVE.f['j_'+h]));
const roll=P=>{let r=rnd(P.reduce((a,p)=>a+p[1],0));for(const p of P)if((r-=p[1])<0)return p[0];return P[1][0]};
const gRate=()=>{const P=wOpen(3)?PG.concat(PG3):PG,t=P.reduce((a,p)=>a+p[1],0),q=r=>P.filter(p=>ITEM[p[0]].r==r).reduce((a,p)=>a+p[1],0)/t*100;return[4,3,2,1].map(r=>`${r}성 ${q(r)<5?q(r).toFixed(1):Math.round(q(r))}%`).join(' · ')+'.'};
let sT='h';function openSummon(){if(!sumOpen()){sfx('block');toast("'1-3 버섯 도적단 소굴'을 끝내면 소환이 열린다.");return}const PO=poolH(),wt=PO.reduce((a,p)=>a+p[1],0),r3=Math.round(PO.filter(p=>HERO[p[0]].r==3).reduce((a,p)=>a+p[1],0)/wt*100);const b=ov('소환','','smv');b.innerHTML=`<div class="mp" style="background-image:url(a/${(META.big||[]).includes('summon')?'summon':'lobby'}.webp)"></div><div class="tabs"><button class="${sT=='h'?'on':''}" data-t="h">영웅 소환</button><button class="${sT=='g'?'on':''}" data-t="g">장비 소환</button></div><div class="smi">${sT=='h'?PO.slice().sort((a,b)=>HERO[b[0]].r-HERO[a[0]].r||JST[a[0]]?1:-1).slice(0,4).map(p=>p[0]).map(h=>`<div class="f" style="background-image:url(a/${HERO[h].pt}.webp)"><b>${HERO[h].n}</b></div>`).join(''):['blaze','starst','boots','crystal'].map(i=>`<div class="f it r${ITEM[i].r}"><img src="${iconURL(ITEM[i].i)}"><b>${ITEM[i].n}</b></div>`).join('')}</div><p class="smp">${sT=='h'?`3성 영웅 ${r3}% · 2성 영웅 ${100-r3}%. 이야기에서 만난 동료만 소환에 나온다. 이미 있는 영웅이 나오면 인연 편지를 받는다. 한계 돌파는 영웅 화면에서 직접 한다.`:gRate()} 보석은 놀면서 모은다.</p><div class="bt"><button class="b2" id="s1">1번 <img src="${iconURL('i_gem')}">150${SAVE.gem>=150&&SAVE.gem<1350?RDOT:''}</button><button class="b1" id="s10">10번 <img src="${iconURL('i_gem')}">1,350${SAVE.gem>=1350?RDOT:''}</button></div>`;
 for(const t of b.querySelectorAll('[data-t]'))t.onclick=()=>{sT=t.dataset.t;sfx('click');openSummon()};$('s1').onclick=()=>pull(1,150);$('s10').onclick=()=>pull(10,1350);
 function pull(n,c){if(SAVE.gem<c){sfx('block');return toast('보석이 부족하다. 별 조각과 임무로 모을 수 있다.')}SAVE.gem-=c;SAVE.pull+=n;const R=[];for(let i=0;i<n;i++){if(sT=='h'){const h=roll(PO);if(SAVE.h[h]){SAVE.sh[h]=shN(h)+1;R.push({h,d:1})}else{SAVE.h[h]={lv:Math.max(1,Math.floor(Object.values(SAVE.h).reduce((a,x)=>Math.max(a,x.lv),1)*.6)),xp:0,st:0};if(SAVE.party.length<4)SAVE.party.push(h);R.push({h})}}else{const g=roll(wOpen(3)?PG.concat(PG3):PG);addGear(g).nw=1;R.push({g})}}save();
  const v=document.createElement('div');v.className='pull';v.innerHTML=`<div class="env"><img src="${iconURL('i_letter')}"></div><p>편지를 눌러 열어 보자</p>`;$('ov').appendChild(v);sfx('magic');let op=0;v.onclick=()=>{if(op==1){v.remove();openSummon();return}if(op)return;op=2;sfx('chest');v.innerHTML=`<div class="fl"></div><div class="rl">${R.map((r,i)=>r.h?`<div class="rc r${HERO[r.h].r+1}" style="animation-delay:${i*.09}s"><div class="f" style="background-image:url(a/${HERO[r.h].pt}.webp)"></div><b>${HERO[r.h].n}</b><i>${r.d?'인연 편지 +1':'새 동료!'}</i></div>`:`<div class="rc r${ITEM[r.g].r}" style="animation-delay:${i*.09}s"><img src="${iconURL(ITEM[r.g].i)}"><b>${ITEM[r.g].n}</b><i>${STAR(ITEM[r.g].r)}</i></div>`).join('')}</div><p>눌러서 닫기</p>`;setTimeout(()=>op=1,500)}}}
// 상점
const day=()=>Math.floor((Date.now()+324e5)/864e5);
// 전투 콘텐츠
function openBattle(){const b=ov('전투','','btv');const r=[1,2,3,4,5];b.innerHTML=`<div class="mp" style="background-image:url(a/map1.webp)"></div><div class="bc"><h3>별의 탑</h3><p>한 층씩 올라가며 점점 강해지는 적을 상대한다. 5층마다 우두머리가 기다린다.</p><b>최고 ${SAVE.tower}층</b><button class="b1" id="bT">오르기</button></div><div class="bc"><h3>시간의 균열</h3><p>다섯 번 몰려오는 적을 막아 낸다. 한 번 막을 때마다 별의 축복을 하나 골라 점점 강해진다. 갈 때마다 다르다.</p><div class="rf">${r.map(i=>{const lk=Object.keys(SAVE.cl).length<i*2-1;return`<button class="b2" data-r="${i}" ${lk?'disabled':''}>${lk?'🔒':i+'단계'}</button>`}).join('')}</div></div>`;$('bT').onclick=openTower;for(const x of b.querySelectorAll('[data-r]'))x.onclick=()=>{mkRift(+x.dataset.r);startStage('rift')}}
function openTower(){if(!$('ov'))lobby();if(!SAVE.cl['1-2']){toast('1-2를 끝내면 별의 탑이 열린다.');return}const b=ov('별의 탑','','twv');const f=SAVE.tower+1;b.innerHTML=`<div class="mp" style="background-image:url(a/title.webp)"></div><div class="tw">${[f+2,f+1,f,f-1,f-2].filter(x=>x>0).map(x=>`<div class="${x==f?'now':x<f?'dn':''}"><b>${x}층</b><span>${x%5==0?'우두머리':x%3==0?'정예 부대':'침입자 무리'}</span></div>`).join('')}</div><div class="bt"><button class="b1" id="tG">${f}층 도전 · 권장 레벨 ${towLv(f)}</button></div>`;$('tG').onclick=()=>{mkTower(f);startStage('tower')}}
// 우체국 운영
function openBase(){const b=ov('우체국 운영','','bsv'),B=SAVE.base,p=pend(),c1=400*B.prod*B.prod,c2=600*(B.train+1)*(B.train+1);b.innerHTML=`<div class="mp" style="background-image:url(a/lobby.webp)"></div><div class="bc"><h3>배달 수입</h3><p>동료들이 쉬는 동안에도 우체국은 돌아간다. 12시간까지 쌓인다.</p><b><img src="${iconURL('i_gold')}">${fmt(p)}</b><button class="b1" id="oG" ${p<1?'disabled':''}>받기${p>=60?RDOT:''}</button></div><div class="bc"><h3>분류실 ${B.prod}단계</h3><p>단계마다 배달 수입이 늘어난다.</p><img class="im" src="${iconURL('sorter')}"><button class="b2" id="oP"><img src="${iconURL('i_gold')}">${fmt(c1)} 확장</button></div><div class="bc"><h3>훈련장 ${B.train}단계</h3><p>모든 영웅의 공격력과 체력이 단계마다 2% 오른다.</p><img class="im" src="${iconURL('barrel')}"><button class="b2" id="oT"><img src="${iconURL('i_gold')}">${fmt(c2)} 확장</button></div>`;$('oG').onclick=()=>{SAVE.gold+=p;B.t=Date.now();save();sfx('coin');got([['i_gold','골드 '+fmt(p)]]);openBase()};const buy=(c,f)=>{if(SAVE.gold<c){sfx('block');return toast('골드가 부족하다.')}SAVE.gold-=c;f();save();sfx('star');openBase()};$('oP').onclick=()=>{const g=pend();buy(c1,()=>{SAVE.gold+=g;B.t=Date.now();B.prod++})};$('oT').onclick=()=>buy(c2,()=>B.train++)}
function openMenu(){const b=ov('메뉴','','mnv');b.innerHTML=`<div class="mp" style="background-image:url(a/title.webp)"></div><div class="bc"><h3>소리</h3><button class="b1" id="mS">${SAVE.snd?'켜짐':'꺼짐'}</button><h3>편지와 기억</h3><p>기억 조각 ${Object.keys(SAVE.mm||{}).length}/${Object.keys(MEMO).length}</p><button class="b1" id="mM">펼쳐 보기</button></div><div class="bc"><h3>조작 방법</h3><p>왼쪽을 끌어 움직이고, 오른쪽 큰 버튼으로 공격한다. 조이스틱을 끝까지 밀면 달린다. 무언가 앞에 서면 버튼이 열기·대화·들기·잡기로 바뀐다. 돌은 잡은 채로 밀거나 당긴다. 적이 기절하면 왼쪽 위 동료 얼굴을 눌러 연계한다. 맞기 직전에 구르면 완벽 회피가 되어 다음 공격이 두 배로 강해진다.</p></div><div class="bc"><h3>기록 저장</h3><p>${CL.st}</p></div><div class="bc"><h3>기록 지우기</h3><p>처음부터 다시 시작한다. 되돌릴 수 없다.</p><button class="b3" id="mR">초기화</button></div>`;$('mS').onclick=()=>{SAVE.snd=SAVE.snd?0:1;AU.on=!!SAVE.snd;save();openMenu()};$('mM').onclick=openAlbum;let k=0;$('mR').onclick=e=>{e.stopPropagation();if(!k++){$('mR').textContent='정말 지우기';return}SAVE=newSave();CL.force=1;save();clPush(1);title()}}
// 타이틀
function title(){G.mode='menu';document.body.className='menu';$('scr').className='on ttl';$('scr').innerHTML=`<div class="bg" style="background-image:url(a/title.webp)"></div><div class="lo"><span>하늘을 나는</span><h1>별빛 우체국</h1></div><p class="ts">화면을 눌러 시작</p>`;$('scr').onclick=()=>{$('scr').onclick=null;auInit();sfx('star');if(!SAVE.cl['1-1']&&!SAVE.mid){SAVE.seen.t=1;save();opStart()}else lobby()}}

// ===== 도전 과제·앨범·접수원·균열 축복 =====
const parOf=s=>s.par||240;
function missions(s){if(s.tower||s.rift||s.nomis)return[];const T=starTotal(s);return[[`별 조각 ${T}개 모두 찾기`,()=>starGot(s.id)>=T],['한 명도 쓰러지지 않기',()=>!(G.run&&G.stage===s&&G.run.down)&&G.stage===s],[`${Math.floor(parOf(s)/60)}분 ${parOf(s)%60?parOf(s)%60+'초 ':''}안에 끝내기`,()=>G.stage===s&&G.run&&G.run.time<=parOf(s)]]}
const msGet=id=>(SAVE.ms&&SAVE.ms[id])||[0,0,0];
// 기억 조각: 숨은 곳에서 줍는 짧은 기록. 순서대로 읽으면 앞뒤가 맞는다
Object.assign(MEMO,{
 m13:{n:'대상의 장부',w:'2-3a',t:'“손님 둘. 삯은 노래 한 곡. 흰 머리 손님은 끝까지 안 불렀지만, 주황 목도리 손님이 두 곡을 불렀으므로 삯은 다 받은 것으로 함.”'},
 m14:{n:'별등 만드는 법',w:'2-4a',t:'“종이를 접고, 불을 넣고, 이름을 하나 붙일 것. 이름이 있어야 오래 켜진다. 마지막 별의 이름은 다음에 와서 정하기로.”'},
 m1:{n:'출근 도장',w:'1-1',t:'“하람. 첫 출근.” 도장이 찍힌 종이다. 같은 자리에 도장이 세 번 겹쳐 있다.'},
 m2:{n:'뜨개 메모',w:'1-2',t:'“목도리 두 개. 주황 실이 모자라 하나가 조금 짧다. 서로 긴 걸 가지라고 싸울 것이 뻔함.”'},
 m3:{n:'소굴 벽의 낙서',w:'1-3',t:'“영수증 꼭 써 줄 것. 송이 아저씨는 영수증을 모은다. 액자에 넣어서.”'},
 m4:{n:'우체통 속 쪽지',w:'1-4',t:'“통통은 거짓말을 못 한다. 그래서 길을 잃으면 통통에게 물어보면 된다. 다음의 나에게.”'},
 m5:{n:'사슴에게 맡긴 말',w:'1-5',t:'“꺼지기 전에 삼켜도 좋아. 꼭 찾으러 올게. 그때 내가 너를 못 알아봐도 화내지 마.”'},
 m6:{n:'사진 뒷면',w:'2-1',t:'“정오의 시장에서. 백설이 웃었다. 아무도 안 믿겠지만 사진이 증거다.” 사진 앞면은 하얗다.'},
 m7:{n:'벽화 설명판',w:'2-2',t:'“별을 봉인하는 아이는 별마다 하루치 기억을 내어 준다. 별이 많은 밤일수록 아이는 말이 없다.”'},
 m8:{n:'안 부친 엽서',w:'2-3',t:'“오늘도 접수대에서 처음 뵙겠다고 인사를 들었다. 천 번쯤 들으면 안 아플 줄 알았다.”'},
 m9:{n:'눈 밑의 이름표',w:'3-1',t:'“접수원 하ㅡ” 뒷글자가 봉투칼로 긁혀 있다. 긁은 자국이 몹시 떨려 있다.'},
 m10:{n:'스케이트 끈',w:'3-2',t:'“3분 먼저 태어났으니까 내가 먼저 탄다.” 삐뚤빼뚤한 글씨 아래에 “불공평해!”라고 적혀 있다.'},
 m11:{n:'종지기의 기록',w:'3-4',t:'“두 번째다. 그 아이는 또 웃으면서 기억을 전부 두고 갔다. 삼 년 뒤에 보자고 했다. 말릴 걸 그랬다.”'},
 m12:{n:'천백 번째 쪽지',w:'4-2',t:'“오늘 처음 만난 사람: 자고 있는 남자애. 목도리가 예쁨. 깨어나면 인사해야지. 내일의 나, 잊지 마.”'}});
const YEARS=[['육 년 전','첫 번째 하람','누나의 마지막 편지에 “수취 거절”을 찍었다. 고요가 태어났고, 편지를 되살리려고 기억을 전부 내놓은 뒤 삼 년을 잤다.','4-2'],['삼 년 전','두 번째 하람','백설과 함께 여행했다. 또 기억을 전부 내놓고 다시 삼 년을 잤다. 버린 기억은 “어제”가 되었다.','3-5'],['지금','세 번째 하람','출근 도장에 “3회째”가 찍혔다. 이번에는 혼자가 아니다.','']];
function openAlbum(){const b=ov('편지와 기억','','alb');$('ov')._bk=()=>{$('ov').className='';openMenu()};const mm=SAVE.mm||{},cs=SAVE.cg||{};b.innerHTML=`<h3 class="at">하람에게 온 편지</h3><button class="b1" id="aL">편지 펼치기</button><h3 class="at" style="margin-top:22px">하람의 세 번</h3><div class="ag yr">${YEARS.map(([w,n,t,k])=>{const o=!k||SAVE.cl[k];return`<div class="am${o?"":" no"}"><b>${w} · ${o?n:"???"}</b><p>${o?t:"아직 모른다."}</p></div>`}).join("")}</div><h3 class="at" style="margin-top:22px">기억 조각 ${Object.keys(mm).length}/${Object.keys(MEMO).length}</h3><div class="ag">${Object.keys(MEMO).map(k=>{const m=MEMO[k],o=mm[k];return`<div class="am${o?'':' no'}"><b>${o?m.n:'???'}</b><p>${o?m.t:m.w+' 어딘가에 숨어 있다.'}</p></div>`}).join('')}</div><h3 class="at" style="margin-top:22px">이야기 그림</h3><div class="ag">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<div class="ac${cs[i]?'':' no'}" ${cs[i]?`data-c="${i}" style="background-image:url(a/cg_${i}.webp)"`:''}></div>`).join('')}</div>`;$('aL').onclick=()=>letPlay(lvLetter());for(const c of b.querySelectorAll('[data-c]'))c.onclick=()=>cgPlay(+c.dataset.c,['&nbsp;'])}
// ----- 접수원 -----
const haruHome=()=>!!SAVE.cl['1-1']&&(!SAVE.cl['3-5']||!!SAVE.cl['4-3']);
function haruLines(){const c=SAVE.cl,n=SAVE.seen.hr||0;
 if(c['4-4'])return['처음 뵙겠습니다, 접수원 하루예요. …이상하다. 오늘은 어제도 뵌 것 같아요.','제 쪽지에 적혀 있어요. “주황 목도리가 오면 웃을 것. 이유는 모름.” 정말로 웃게 되네요.','어제의 제가 그러는데요, 하람 씨는 좋은 사람이래요. 오늘의 저도 같은 생각이에요.','오늘 온 편지가 많아요. 배는 떨어뜨리지 마시고요!'];
 if(c['4-3'])return['처음 뵙겠습니다! 저는 접수원이고, 이름은… 여기 적혀 있네요. 하루예요.'];
 if(c['2-3'])return['처음 뵙겠습니다! …어, 벽에 하람 씨 이름이 스물세 번 적혀 있네요. 제가 적은 걸까요?','처음 뵙겠습니다. 오늘 따라 국장님이 저를 자꾸 피하세요. 제가 뭘 잊었을까요?','저는 매일 아침이 처음이에요. 그래서 매일 우체국이 예뻐요. 조금 자랑이에요.'];
 if(c['1-5'])return['처음 뵙겠습니다! 접수원이에요. 목도리 예쁘네요. 저도 비슷한 게 있는데 누가 줬는지 모르겠어요.','처음 뵙겠습니다! 편지 봉인은 제가 해요. 별빛은 어디서 나냐고요? 글쎄요. 하고 나면 배가 좀 고파요.','신입이세요? 저도 신입 같아요. 근무표를 보니까 오래 다녔더라고요. 신기하죠.'];
 return['처음 뵙겠습니다! 저는 접수원이에요. 이름은… 어, 적어 둔 쪽지가 있었는데.','처음 뵙겠습니다! 어? 어제도 뵀다고요? 에이, 농담도 잘하신다.','처음 뵙겠습니다! 이 간식 드세요. 누가 책상에 두고 갔어요. 제 글씨로 “하람 씨 것”이라고 적혀 있네요.']}
function haruSpot([X,Y]){const d=day(),b=document.createElement('button');if(!haruHome())return;b.className='hs1';b.style.left=X+'px';b.style.top=Y+10+'px';b.innerHTML='<u>오늘의 간식</u>';b.onclick=()=>{const o=document.querySelector('.hb');if(o)o.remove();const L0=haruLines(),n=SAVE.seen.hr=(SAVE.seen.hr||0)+1;let g='';if(SAVE.hrD!=d){SAVE.hrD=d;SAVE.gem+=50;g='<br><b style="display:inline">오늘의 간식: 보석 50</b>';sfx('chest')}else{sfx.p=277;sfx('talk')}save();const h=document.createElement('div');h.className='hb';h.style.left=clamp(X,270,VW-270)+'px';h.style.top=Y-128+'px';h.innerHTML=`<b>${SAVE.cl['4-3']?'하루':'접수원'}</b>${L0[(n-1)%L0.length]}${g}`;$('scr').appendChild(h);b.innerHTML='';clearTimeout(haruSpot.t);haruSpot.t=setTimeout(()=>h.remove(),5200);refCurL()};if(SAVE.hrD==d)b.innerHTML='';$('lch').appendChild(b)}
const refCurL=()=>{const c=document.querySelector('#scr>.cur');if(c)c.outerHTML=cur()};
// ----- 균열 축복 -----
const BOON=[['bn_fire','불씨의 축복','공격력이 25% 오른다.',b=>{for(const u of G.party)u.st.atk*=1.25}],['bn_shield','등딱지의 축복','체력과 방어력이 25% 오른다.',b=>{for(const u of G.party){u.mhp*=1.25;u.hp*=1.25;u.st.def*=1.25}}],['bn_heart','새싹의 축복','모두 체력의 60%를 회복하고 쓰러진 동료가 일어난다.',b=>{for(const u of G.party)if(u.dead){u.dead=false;u.hp=u.mhp*.4;u.x=L().x;u.y=L().y}healAll(.6)}],['bn_feather','깃털의 축복','이동 속도가 12% 빨라지고 구르기를 자주 쓴다.',b=>{for(const u of G.party)u.st.spd*=1.12;b.dash=1}],['c_ring','날카로운 별의 축복','치명타 확률이 18% 오른다.',b=>{for(const u of G.party)u.st.crit+=.18}],['c_bell','종소리의 축복','기술 대기 시간이 35% 짧아진다.',b=>{b.cd=(b.cd||1)*.65}],['i_notes','동료의 축복','동료가 주는 피해가 60% 늘어난다.',b=>{b.ally=(b.ally||1)*1.6}],['i_potion','별빛 물약','공격력이 12% 오르고 체력을 30% 회복한다.',b=>{for(const u of G.party)u.st.atk*=1.12;healAll(.3)}]];
function*boonStep(){const b=G.bn=G.bn||{},L0=[];while(L0.length<3){const q=pick(BOON);if(!L0.includes(q))L0.push(q)}const i=yield cardPick('별의 축복을 하나 고르자',L0);const q=L0[i]||L0[0];yield doit(()=>{q[3](b);toast(q[1]+'을 받았다!');hud()})}

// ===== 지금 할 일·수집 현황 =====
// [끝난 조건, 안내 글]. '@구역'은 그 구역에 들어간 적이 있는지. 앞에서부터 아직 안 끝난 첫 줄을 보여 준다
const GOAL={
 '1-1':[['clr_b1','본관에 나타난 얼룩 물리치기'],['pl1','분류실 문 열기'],['@deck','열린 문으로 나가 선착장 가기'],['clr_d1','선착장의 얼룩 물리치기'],[0,'우편선에 타기']],
 '1-2':[['lev1','개울 건너에서 북쪽 문 손잡이 찾기'],['$foxin','열린 북쪽 문으로 가기'],['clr_f1','동쪽 길목의 냄비 투사 물리치기'],[0,'동쪽 길로 숲을 빠져나가기']],
 '1-3':[['clr_y1','앞마당의 도적 물리치기'],['song','북 세 개를 순서에 맞게 울리기'],['miook','서쪽 막사에서 자는 마녀 만나기'],['clr_k','왕좌의 도적왕 송이 이기기'],[0,'푸른 별 발판으로 돌아가기']],
 '1-4':[['clr_yy','유적 마당의 적 물리치기'],['fire3','꺼진 화로 세 개에 불 붙이기'],['clr_h1','우체통이 있는 홀 지켜 내기'],['n1&n2&n3','동쪽 방 발판 세 개에 돌 올리기'],['north','북쪽 문 열기'],['clr_z1','출구를 지키는 부엉이 석상 물리치기'],[0,'북쪽 출구로 나가기']],
 '1-5':[['ra&rb','두 화로에 불을 옮겨 뿌리 문 열기'],['@heart','나무의 심장으로 들어가기'],['clr_dd','편지 먹는 사슴 달래기'],[0,'나무 밖으로 나가기']],
 '1-S1':[['k1','발판을 밟아 첫 번째 문 열기'],['k2','두 번째 문 열기'],['k3','손잡이로 세 번째 문 열기'],['t1&t2&t3','콩이의 물건 세 개 모두 찾기'],['ok','콩이에게 돌아가 말 걸기'],[0,'연습장 나가기']],
 '1-S2':[['clr_v','폭탄으로 바위를 부수며 창고 지키는 적 물리치기'],[0,'푸른 별 발판으로 나가기']],
 '2-1':[['m1','빛을 잃은 수정 깨우기'],['clr_r1','무대의 도마뱀 도적 물리치기'],['clr_hk','시장 북쪽의 적 물리치기'],['hk','보물 상자에서 갈고리 꺼내기'],[0,'푸른 별 발판으로 가기']],
 '2-2':[['b1','신전 첫 번째 문 열기'],['clr_hall','큰 홀의 적 물리치기'],['clr_gmn','서쪽 방의 수상한 항아리 살피기'],['b2','신전 북쪽 문 열기'],[0,'신전 북쪽으로 나가기']],
 '2-3a':[['met','대상 상인들의 이야기 듣기'],['dv_ca&dv_cb&dv_cc','모래밭 너머의 짐 세 개를 주인에게 돌려주기'],['wz','큰 모래밭의 지렁이에게 폭탄 세 번 먹이기'],[0,'모래밭 끝의 푸른 별 발판으로 가기']],
 '2-4a':[['met','그늘 시장 촌장 만나기'],['k1&k2&k3&k4&k5','시종 고양이 다섯 마리를 울타리로 몰기'],['clr_gd','비밀 통로를 막은 파수꾼 물리치기'],['lit','천장에 마지막 별등 달기'],[0,'푸른 별 발판으로 가기']],
 '2-3':[['s1','첫 번째 수정에 햇빛 비추기'],['s2','두 번째 수정에 햇빛 비추기'],['@throne','시간의 옥좌로 들어가기'],['clr_sx','모래시계 파라오 이기기'],[0,'편지 전하고 나가기']],
 '3-1':[['met','마을 사람을 만나 이야기 듣기'],['clr_po','마을 위쪽의 적 물리치기'],['clr_bs','칼을 찬 검객과 겨루기'],[0,'푸른 별 발판으로 가기']],
 '3-2':[['p1','호수의 첫 번째 발판 누르기'],['p2','호수의 두 번째 발판 누르기'],['clr_pd','호수 건너편의 적 물리치기'],['clr_ig','얼음집 앞의 적 물리치기'],['momgo','얼음벽 너머 얼음집 찾아가기'],[0,'푸른 별 발판으로 가기']],
 '3-3':[['dv_car&dv_fis&dv_pen&dv_bea&dv_hus','소포 다섯 개를 주인에게 전하기'],[0,'푸른 별 발판으로 가기']],
 '3-4':[['clr_bk','눈보라를 뚫고 백설을 도와 설인 물리치기'],['@church','별 교회로 들어가기'],['done','종지기와 이야기하기'],[0,'푸른 별 발판으로 가기']],
 '3-5':[['clr_q','접수대의 적 물리치기'],['day','서랍 손잡이를 순서에 맞게 당기기'],['clr_of','서류실의 적 물리치기'],['@court','국장실로 들어가기'],['clr_sb','반송국장 소복 이기기'],[0,'장부 확인하고 나가기']],
 '3-S1':[['clr_m1','고개의 적 물리치기'],['clr_m2','백설과 끝까지 버티기'],[0,'고개를 넘어가기']],
 '2-S1':[['all','수상한 물건에 숨은 다섯 명 찾기'],[0,'푸른 별 발판으로 가기']],
 '4-1':[['f1&f2&f3','꺼진 화로 세 개에 불 붙이기'],['clr_l','본관의 백지 인형 물리치기'],['@attic','다락방으로 올라가기'],[0,'다락방의 쪽지 살펴보기']],
 '4-2':[['lv','서고 동쪽의 손잡이 당기기'],['pp','서고의 발판 누르기'],['clr_z','서고 가운데의 적 물리치기'],[0,'종을 울리고 안쪽 방으로 가기']],
 '4-3':[['clr_eo','옥상에서 어제와 겨루기'],['@sky','하얀 하늘로 올라가기'],['clr_ur','읽지 않은 편지 이기기'],[0,'앞으로 걸어가기']],
 '4-4':[['dv_a&dv_b&dv_c','편지 세 통을 주인에게 배달하기'],[0,'접수대의 하루에게 인사하기']]};
const gDone=c=>c&&(c[0]=='@'?!!(G.run.st&&G.run.st['at:'+c.slice(1)]):hasF(c));
function goalNow(){const s=G.stage;if(!s)return'';if(s.tower||s.rift)return'몰려오는 적을 모두 물리치기';const l=GOAL[s.id];if(!l)return s.d;for(const g of l)if(!gDone(g[0]))return g[1]+goalCnt(g[0]);return l[l.length-1][1]}
// 여러 개를 모으는 일은 몇 개째인지도 보여 준다
function goalCnt(c){if(c=='all')return` (${G.F.hn||0}/5)`;if(c=='fire3'||c=='f1&f2&f3'){const q=G.ents.filter(e=>e.k=='braz'&&(c=='fire3'?e.set=='fire3':/^f[123]$/.test(e.set||'')));return q.length?` (${q.filter(e=>e.lit).length}/${q.length})`:''}if(c&&c.includes('&')){const p=c.split('&');return` (${p.filter(hasF).length}/${p.length})`}return''}
{const e0=enterArea;enterArea=function(id,x,y,q){if(G.run&&G.run.st)G.run.st['at:'+id]=1;return e0(id,x,y,q)}}
// 스테이지 수집 현황: 별 조각·우표·상자·기억 조각을 구역별로 센다
const CK=[['star','i_starp','별 조각'],['stamp','i_stamp','우표'],['chest','chestS','보물 상자'],['memo','i_memo','기억 조각']];
const cHas=(s,a,e)=>{const u=a+':'+(e.i===undefined?s.areas[a].ents.indexOf(e):e.i);return e.k=='star'?!!((SAVE.st[s.id]||{s:{}}).s[u]):e.k=='stamp'?!!SAVE.pc[s.id+'/'+u]:e.k=='chest'?!!SAVE.ch[s.id+'/'+u]:!!(SAVE.mm&&SAVE.mm[e.id])};
function tally(s){const T={star:[0,0],stamp:[0,0],chest:[0,0],memo:[0,0]},A=[];for(const a in s.areas){const t={star:[0,0],stamp:[0,0],chest:[0,0],memo:[0,0]};for(const e of s.areas[a].ents){if(!t[e.k])continue;const h=cHas(s,a,e)?1:0;t[e.k][0]+=h;t[e.k][1]++;T[e.k][0]+=h;T[e.k][1]++}A.push([a,s.areas[a].name,t])}return{T,A}}
// 예전 판에서 모은 기록: 맵이 바뀌며 번호가 어긋난 것은 같은 스테이지의 같은 종류로 옮겨 개수를 지킨다
function fixColl(){let n=0;for(const id in STG){const s=STG[id];if(!s.w||s.tower||s.rift)continue;const all={star:[],stamp:[],chest:[]};for(const a in s.areas)s.areas[a].ents.forEach((e,i)=>{if(all[e.k])all[e.k].push(a+':'+i)});
  const go=(o,pre,k)=>{if(!o)return;const ks=Object.keys(o).filter(q=>q.startsWith(pre)),ok=new Set(all[k].map(q=>pre+q)),bad=ks.filter(q=>!ok.has(q));if(!bad.length)return;const fr=[...ok].filter(q=>!o[q]);for(const b of bad){delete o[b];const f=fr.shift();if(f)o[f]=1;n++}};
  go((SAVE.st[id]||{}).s,'','star');go(SAVE.pc,id+'/','stamp');go(SAVE.ch,id+'/','chest')}if(n)save();return n}
const tRow=t=>CK.filter(k=>t[k[0]][1]).map(k=>`<span class="${t[k[0]][0]>=t[k[0]][1]?'fu':''}"><img src="${iconURL(k[1])}">${t[k[0]][0]}/${t[k[0]][1]}</span>`).join('');
function hGoal(){const e=$('hGo'),s=G.stage;if(!s)return;const T=s.tower||s.rift?null:tally(s).T,ky=goalNow()+(T?CK.map(k=>T[k[0]]).join('/'):'')+s.id;if(e._k===ky)return;e._k=ky;const t='<b>'+goalNow()+'</b>'+(T?`<i>${tRow(T)}</i>`:'');if(e._t!==t){const g0=e._g,g=goalNow();e._t=t;e.innerHTML=t;if(g0&&g0!=g&&e._s==s.id){e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl')}e._g=g;e._s=s.id}}
// ----- 진행 중 현황 창 -----
let spT='goal';
function toGame(){$('scr').className='';$('scr').innerHTML='';G.mode='play';hud()}
function stPanel(t){if(G.mode=='play'){if(G.scr)return;G.mode='pause';G.inp.x=G.inp.y=0;G.inp.atk=0;G.inp.hold=0}else if(G.mode!='pause')return;if(t)spT=t;$('toast').className='';$('ipk').className='';sfx('click');const s=G.stage,sp=s.tower||s.rift;
 let h='';if(spT=='goal'){const l=GOAL[s.id]||[],y=sp?null:tally(s);let cur=0;
  h=`<div class="gL"><h3>지금 할 일</h3><div class="gnow"><img src="${iconURL('i_goal')}"><b>${goalNow()}</b></div><div class="gls">${l.map(g=>{const d=gDone(g[0]),c=!d&&!cur;if(c)cur=1;return d||c?`<p class="${d?'d':'c'}">${d?'✓':'▸'} ${g[1]}</p>`:''}).join('')}</div>${QUEST[SAVE.q]?`<h3>안내 임무</h3><div class="gq"><img src="${iconURL('i_letter')}"><span>${QUEST[SAVE.q][0]}</span></div>`:''}${sp?'':`<h3>도전 과제</h3><div class="gls">${missions(s).map((m,i)=>`<p class="${msGet(s.id)[i]?'d':'n'}">${msGet(s.id)[i]?'✓':'·'} ${m[0]}</p>`).join('')}</div><p class="gtm">지금까지 ${Math.floor(G.run.time/60)}분 ${Math.floor(G.run.time%60)}초</p>`}</div>
  <div class="gR"><h3>모은 것</h3>${y?`<div class="gT">${CK.filter(k=>y.T[k[0]][1]).map(k=>{const[a,b]=y.T[k[0]];return`<div class="${a>=b?'fu':''}"><img src="${iconURL(k[1])}"><b>${a}<i>/${b}</i></b><span>${a>=b?'모두 찾음':`${k[2]} ${b-a}개 남음`}</span></div>`}).join('')}</div><h3>구역별</h3><div class="gA">${y.A.map(([a,n,t])=>{const v=G.run.st['at:'+a]||CK.some(k=>t[k[0]][0]);return`<div class="${a==MAP.A.id?'on':''}"><b>${v?n:'아직 못 가 본 곳'}${a==MAP.A.id?' · 여기':''}</b><p>${CK.some(k=>t[k[0]][1])?tRow(t):'찾을 것이 없다'}</p></div>`}).join('')}</div><button class="b2 gLn" id="sLn"><img src="${iconURL('u_lens')}">별 돋보기로 남은 것 찾기 (${SAVE.con.lens||0}개)</button>`:'<p>이곳에는 모을 것이 없다.</p>'}</div>`}
 else h=`<div class="gP">${G.party.map(p=>{const e=SAVE.eq[p.hero]||{};return`<div class="gp1${p===L()?' on':''}${p.dead?' dd':''}"><div class="f" style="background-image:url(a/${p.H.pt}.webp)"></div><b>${p.H.n}</b><i>Lv.${(SAVE.h[p.hero]||{lv:1}).lv} · ${EL[p.H.el][0]} · ${WPN[p.H.wp].n}</i><div class="hpb"><u style="width:${p.hp/p.mhp*100}%"></u><s>${Math.max(0,Math.round(p.hp))} / ${Math.round(p.mhp)}</s></div><p>공격 ${Math.round(p.st.atk)} · 방어 ${Math.round(p.st.def)} · 치명 ${Math.round(p.st.crit*100)}%</p><div class="gs">${['w','a','c'].map(k=>{const g=SAVE.gear.find(z=>z.u==e[k]);return g?`<span class="r${ITEM[g.id].r}"><img src="${iconURL(ITEM[g.id].i)}"></span>`:'<span></span>'}).join('')}</div><small>${p.H.sk}: ${p.H.skd}</small></div>`}).join('')}</div>`;
 $('scr').className='on pz';$('scr').innerHTML=`<div class="stp"><div class="stt"><button data-t="goal" class="${spT=='goal'?'on':''}">임무·수집</button><button data-t="stat" class="${spT=='stat'?'on':''}">동료 상태</button><button id="sBg"><img src="${iconURL('i_bag')}">가방</button><b>${s.no} ${s.n}</b><button class="x" id="sX">×</button></div><div class="stb">${h}</div></div>`;
 for(const b of $('scr').querySelectorAll('[data-t]'))b.onclick=()=>stPanel(b.dataset.t);$('sX').onclick=toGame;$('sBg').onclick=()=>gameBag();if($('sLn'))$('sLn').onclick=()=>{if(!(SAVE.con.lens>0)){sfx('block');toast('별 돋보기가 없다. 상점이나 보물 상자에서 얻을 수 있다.');return}toGame();useCon('lens')}}
// 진행 중에 가방 열기
function gameBag(t){if(G.mode=='play'){if(G.scr)return;G.mode='pause';G.inp.x=G.inp.y=0;G.inp.atk=0;G.inp.hold=0}$('scr').className='on';$('scr').innerHTML='<div id="ov"></div>';$('ov')._bk=()=>{reStat();toGame()};openBag(t||'con')}
// 장비를 바꾸면 전투 중인 능력치도 다시 계산한다
function reStat(){if(!G.party)return;if(G.bn){if(reStat.w)toast('바꾼 장비는 이번 균열이 끝난 뒤부터 적용된다.');reStat.w=0;return}for(const u of G.party){const k=u.hp/u.mhp,st=hstat(u.hero);if(st.hp==u.mhp&&st.atk==u.st.atk&&st.def==u.st.def&&st.crit==u.st.crit&&st.spd==u.st.spd)continue;u.st=st;u.mhp=st.hp;if(!u.dead)u.hp=Math.max(1,Math.min(st.hp,st.hp*k))}}
// ----- 전체 수집 현황(지도에서) -----
function openCollect(){const o=ov('수집 현황','','clv');$('ov')._bk=()=>openMap();const L0=Object.values(STG).filter(s=>s.w&&!s.tower&&!s.rift);const N={star:[0,0],stamp:[0,0],chest:[0,0],memo:[0,0]};
 const H=Object.keys(WORLD).filter(w=>WORLD[w].st.length).map(w=>{const l=L0.filter(s=>s.w==+w).sort((a,b)=>WORLD[w].st.indexOf(a.id)-WORLD[w].st.indexOf(b.id));return`<h3>월드 ${w}. ${wOpen(w)?WORLD[w].n:'???'}</h3><div class="cg2">${l.map(s=>{const T=tally(s).T;for(const k in N){N[k][0]+=T[k][0];N[k][1]+=T[k][1]}const hid=s.un&&!s.un(),op=!hid&&openS(s);return`<button class="cc${op?'':' lk'}${CK.every(k=>T[k[0]][0]>=T[k[0]][1])?' fu':''}" data-s="${op?s.id:''}"><b>${hid?'???':s.no+' '+(op?s.n:'???')}</b><p>${op?tRow(T):hid?'아직 모르는 곳':'아직 갈 수 없다'}</p></button>`}).join('')}</div>`}).join('');
 o.innerHTML=`<div class="scy"><div class="ctt">${CK.map(k=>`<span><img src="${iconURL(k[1])}">${k[2]} <b>${N[k[0]][0]}/${N[k[0]][1]}</b></span>`).join('')}</div>${H}</div>`;for(const b of o.querySelectorAll('[data-s]'))b.onclick=()=>{const s=STG[b.dataset.s];if(!s)return sfx('block');$('ov')._bk=null;openMap(s.w);stageCard(s)}}

// ===== 가방·소모품·장비 관리·상점·꾸미기·국원증 =====
Object.assign(ITEM,{
 sciss:{n:'재단사의 가위검',i:'w_sciss',ty:'sword katana dagger',r:2,atk:24,crit:.04},cres:{n:'초승달 검',i:'w_cres',ty:'sword katana dagger',r:3,atk:42,spd:.05},sunb:{n:'사막 태양검',i:'w_sunb',ty:'sword katana dagger',r:4,atk:88,hp:120},
 fbow:{n:'깃털 활',i:'w_fbow',ty:'bow ring',r:2,atk:28},sbow:{n:'해맞이 활',i:'w_sbow',ty:'bow ring',r:4,atk:84,crit:.14},
 mshst:{n:'버섯 지팡이',i:'w_mshst',ty:'staff bell',r:1,atk:13,hp:40},lanst:{n:'달등 지팡이',i:'w_lanst',ty:'staff bell',r:3,atk:50,hp:60},
 lid:{n:'냄비 뚜껑',i:'w_lid',ty:'shield',r:1,atk:8,def:7},iceh:{n:'얼음꽃 방패',i:'w_iceh',ty:'shield',r:3,atk:24,def:27},
 straw:{n:'짚 도롱이',i:'a_straw',ty:'armor',r:1,hp:70,def:4},apron:{n:'잉크 묻은 앞치마',i:'a_apron',ty:'armor',r:2,hp:110,def:6,atk:8},robe:{n:'사막 여행복',i:'a_robe',ty:'armor',r:3,hp:200,def:11,spd:.05},
 acorn:{n:'도토리 목걸이',i:'c_acorn',ty:'acc',r:1,hp:55},collar:{n:'방울 목줄',i:'c_collar',ty:'acc',r:2,atk:12,crit:.04},hour:{n:'모래시계 펜던트',i:'c_hour',ty:'acc',r:3,hp:120,atk:14,spd:.04},clover:{n:'네잎클로버 브로치',i:'c_clover',ty:'acc',r:4,hp:100,atk:18,crit:.14}});
PG.push(['mshst',9],['lid',9],['straw',9],['acorn',9],['sciss',7],['fbow',7],['apron',6],['collar',6],['cres',2],['lanst',2],['iceh',2],['robe',2],['hour',2],['sunb',.25],['sbow',.25],['clover',.25]);
// ----- 소모품 -----
const CON={
 lunch:{n:'별빛 도시락',i:'u_lunch',d:'모두의 체력을 35% 회복한다.',g:180},
 feather:{n:'불씨 깃털',i:'u_feather',d:'쓰러진 동료 모두를 체력 절반으로 일으킨다.',g:450},
 red:{n:'불꽃 사탕',i:'u_red',d:'60초 동안 공격력이 25% 오른다.',g:260},
 blue:{n:'방패 사탕',i:'u_blue',d:'60초 동안 받는 피해가 30% 줄어든다.',g:260},
 green:{n:'바람 사탕',i:'u_green',d:'60초 동안 이동 속도가 15% 빨라진다.',g:200},
 bolt:{n:'번개 엽서',i:'u_bolt',d:'가까운 적 모두에게 번개를 떨어뜨려 기절시킨다.',g:380},
 lens:{n:'별 돋보기',i:'u_lens',d:'지금 구역에 남은 별 조각·우표·상자·기억 조각의 위치를 작은 지도에 보여 준다.',g:350},
 whistle:{n:'귀환 호루라기',i:'u_whistle',d:'마지막으로 기도한 제단이나 구역 입구로 돌아간다. 전투 중에는 쓸 수 없다.',g:120},
 book1:{n:'얇은 교본',i:'u_book1',d:'영웅 한 명에게 경험치 400을 준다.',g:500,xp:400},
 book2:{n:'두꺼운 교본',i:'u_book2',d:'영웅 한 명에게 경험치 2,500을 준다.',g:2600,xp:2500},
 gift:{n:'선물 상자',i:'u_gift',d:'열면 골드, 보석, 소모품, 장비 중 하나가 나온다.',g:900}};
const QKS=['lunch','feather','red','blue','green','bolt','lens','whistle'];
const cn=k=>(SAVE.con&&SAVE.con[k])||0;
function addCon(k,n=1){SAVE.con=SAVE.con||{};SAVE.con[k]=cn(k)+n;return[CON[k].i,CON[k].n+(n>1?' '+n+'개':'')]}
const rCon=()=>roll([['lunch',30],['red',12],['blue',12],['green',12],['bolt',11],['feather',9],['lens',9],['whistle',5]]);
const lucky=()=>roll([['lunch',22],['red',10],['blue',10],['green',10],['bolt',10],['feather',8],['lens',9],['book1',13],['book2',2],['gift',6]]);
function useCon(k){const u=L(),c=CON[k];if(G.mode!='play'||G.scr||!u||u.dead)return;if(cn(k)<1){sfx('block');toast(c.n+'이(가) 없다. 상점이나 보물 상자에서 얻을 수 있다.');return}
 G.icd=G.icd||{};if(G.icd[k]>G.t){sfx('block');toast(`${Math.ceil(G.icd[k]-G.t)}초 뒤에 다시 쓸 수 있다.`);return}
 G.bf=G.bf||{};let cd=12;const bf=(q,col)=>{G.bf[q]=G.t+60;cd=5;for(const p of G.party)if(!p.dead){fx('heal',p.x,p.y,{s:170,d:.6,z:.3});part(p.x,p.y,.4,[col,'#fff'],12,1.6,7,-1,.7)}sfx('star');toast(c.n+': '+c.d)};
 if(k=='lunch'){if(G.party.every(p=>p.dead||p.hp>=p.mhp)){toast('모두 체력이 가득하다.');return}healAll(.35);cd=15}
 else if(k=='feather'){const d=G.party.filter(p=>p.dead);if(!d.length){toast('쓰러진 동료가 없다.');return}for(const p of d){p.dead=false;p.hp=p.mhp*.5;p.x=u.x;p.y=u.y;p.tr=[];p.inv=1.5;fx('pillar',p.x,p.y,{s:260,d:.7})}sfx('heal');toast('동료가 다시 일어섰다!');cd=20}
 else if(k=='red')bf('atk','#ff6a3a');else if(k=='blue')bf('def','#5aa8ff');else if(k=='green')bf('spd','#6adf6a');
 else if(k=='bolt'){const l=G.foes.filter(f=>!f.dead&&!f.gone&&!f.e.passive&&dist(f.x,f.y,u.x,u.y)<6);if(!l.length){toast('가까이에 적이 없다.');return}sfx('boom');G.flash=.14;shake(16);for(const f of l){fx('pillar',f.x,f.y,{s:300,d:.55});part(f.x,f.y,.4,['#ffe27a','#fff'],10,3,7);hitFoe(f,u,2.6,{big:1,ail:f.M.boss?70:80,kb:.4,ch:1})}cd=15}
 else if(k=='lens'){const s=G.stage;if(s.tower||s.rift){toast('이곳에는 찾을 것이 없다.');return}const m=MAP.A,left=m.ents.filter(e=>CK.some(q=>q[0]==e.k)&&!cHas(s,m.id,e));if(!left.length){toast('이 구역은 이미 빠짐없이 찾았다.');return}if(G.run.st['lens:'+m.id]){toast('이미 작은 지도에 표시되어 있다.');return}G.run.st['lens:'+m.id]=1;G.md=1;sfx('memo');toast(`남은 것 ${left.length}개를 작은 지도에 표시했다.`);cd=1}
 else if(k=='whistle'){if(G.fight){toast('전투 중에는 쓸 수 없다.');return}if(u.carry||u.hk||u.sk||G.stage.tower||G.stage.rift){toast('지금은 쓸 수 없다.');return}letGo(u);const q=G.run.cp||{a:MAP.A.id,x:G.lastIn[0],y:G.lastIn[1]};enterArea(q.a,q.x,q.y,true);sfx('star');toast(G.run.cp?'제단으로 돌아왔다.':'구역 입구로 돌아왔다.');cd=20}
 else return;
 SAVE.con[k]--;G.icd[k]=G.t+cd;save();itemBtn(1);hud()}
// 화면 오른쪽 가방 단추: 짧게 누르면 사용, 길게 누르면 고르기
function itemBtn(f){const b=$('bItem');if(!b)return;const k=SAVE.qk||'lunch',n=cn(k),cd=G.icd&&G.icd[k]>G.t?Math.ceil(G.icd[k]-G.t):0,q=k+n+'/'+cd;if(b._q===q&&!f)return;b._q=q;b.classList.toggle('no',!n);b.innerHTML=`<img src="${iconURL(CON[k].i)}"><em>${n}</em>${cd?`<s>${cd}</s>`:''}`;}
function itemPick(){const o=$('ipk');if(o.className){o.className='';return}if(G.mode!='play'||G.scr)return;$('toast').className='';sfx('click');o.innerHTML=`<p>눌러서 바로 쓰기</p><div>${QKS.map(k=>`<button data-k="${k}" class="${cn(k)?'':'no'}"><img src="${iconURL(CON[k].i)}"><em>${cn(k)}</em><span>${CON[k].n}</span></button>`).join('')}</div>`;o.className='on';for(const b of o.querySelectorAll('button'))b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();const k=b.dataset.k;SAVE.qk=k;o.className='';useCon(k);save();itemBtn(1)}}
function buffTick(){const e=$('bfs');let h='';if(G.bf)for(const[k,i]of[['atk','u_red'],['def','u_blue'],['spd','u_green']])if(G.bf[k]>G.t)h+=`<span><img src="${iconURL(i)}">${Math.ceil(G.bf[k]-G.t)}</span>`;if(e._h!==h){e._h=h;e.innerHTML=h}}
// ----- 장비 계산 -----
const TYK=g=>{const t=ITEM[g.id].ty;return t=='armor'?'a':t=='acc'?'c':'w'};
const TYN=t=>t=='armor'?'갑옷':t=='acc'?'장신구':t.split(' ').map(w=>WPN[w].n).join('·')+' 무기';
const canW=(h,g)=>{const t=ITEM[g.id].ty;return t=='armor'||t=='acc'||t.split(' ').includes(HERO[h].wp)};
const ownerOf=u=>Object.keys(SAVE.eq).find(q=>['w','a','c'].some(z=>SAVE.eq[q][z]==u));
const gStat=(g,f=1)=>{const t=ITEM[g.id],l=gMul(g);return[t.atk&&['공격',Math.round(t.atk*l)],t.hp&&['체력',Math.round(t.hp*l)],t.def&&['방어',Math.round(t.def*l)],t.crit&&['치명',Math.round(t.crit*100)+'%'],t.spd&&['속도',Math.round(t.spd*100)+'%']].filter(Boolean)};
const gScore=g=>{const t=ITEM[g.id],l=gMul(g);return((t.atk||0)*6+(t.hp||0)*.7+(t.def||0)*8)*l+(t.crit||0)*400+(t.spd||0)*300};
const upG=g=>120*(g.lv+1)*ITEM[g.id].r,upD=g=>g.lv>=10?12*(g.lv-9)*ITEM[g.id].r:0;
const dustOf=g=>[0,5,15,40,100][ITEM[g.id].r]*(1+(g.br||0))+g.lv*3*ITEM[g.id].r;
const same=g=>SAVE.gear.filter(z=>z.id==g.id&&z.u!=g.u&&!z.lk&&!ownerOf(z.u)).sort((a,b)=>(a.br||0)-(b.br||0)||a.lv-b.lv);
const free=r=>SAVE.gear.filter(g=>ITEM[g.id].r==r&&!g.lk&&!ownerOf(g.u)&&!g.lv&&!g.br);
function wearG(h,g){const k=TYK(g),o=ownerOf(g.u),e=SAVE.eq[h]=SAVE.eq[h]||{};if(o==h){delete e[k];save();sfx('open');toast(`${HERO[h].n}: ${ITEM[g.id].n} 벗음`);return}if(o){const old=e[k];delete SAVE.eq[o][k];const z=SAVE.gear.find(q=>q.u==old);if(z&&canW(o,z))SAVE.eq[o][k]=old}e[k]=g.u;delete g.nw;reStat.w=1;save();sfx('open');toast(o?`${HERO[o].n}에게서 ${HERO[h].n}에게 옮겼다.`:`${HERO[h].n}: ${ITEM[g.id].n} 착용!`)}
function bestG(h,k){const e=SAVE.eq[h]||{};return SAVE.gear.filter(g=>TYK(g)==k&&canW(h,g)&&(!ownerOf(g.u)||ownerOf(g.u)==h)).sort((a,b)=>gScore(b)-gScore(a)||(a.u==e[k]?-1:1))[0]}
function autoEq(h){const e=SAVE.eq[h]=SAVE.eq[h]||{};let n=0;for(const k of['w','a','c']){const g=bestG(h,k);if(g&&e[k]!=g.u){e[k]=g.u;delete g.nw;n++}}save();sfx(n?'star':'click');toast(n?`${HERO[h].n}: 가장 좋은 장비 ${n}개를 입혔다.`:'이미 가장 좋은 장비를 입고 있다.')}
const betterG=h=>['w','a','c'].some(k=>{const g=bestG(h,k);return g&&(SAVE.eq[h]||{})[k]!=g.u});
const wFace=(h,c='')=>`<span class="wf ${c}" style="background-image:url(a/${HERO[h].pt}.webp)"></span>`;
const brS=g=>g.br?`<u>${'◆'.repeat(g.br)}</u>`:'';
const cellG=(g,on)=>{const t=ITEM[g.id],o=ownerOf(g.u);return`<button class="bcl r${t.r}${on?' on':''}" data-u="${g.u}"><img src="${iconURL(t.i)}">${o?wFace(o):''}${g.nw?'<b class="nw1">새것</b>':''}${g.lk?`<img class="lk" src="${iconURL('i_lock')}">`:''}${g.lv?`<i>+${g.lv}</i>`:''}${brS(g)}</button>`};
// ----- 가방 -----
let bT='gear',bF='all',bS=null;
const COLL=()=>{const c=Object.keys(SAVE.cl).length;return[['i_starp','별 조각',allStar(),'고요가 삼킨 별빛. 스테이지마다 숨어 있고, 하나 찾을 때마다 보석 50을 준다. 월드마다 모은 만큼 모험 지도에서 보상 상자를 연다.'],['i_stamp','우표',SAVE.stamp,'맵 곳곳에 떨어진 우표. 당근의 상점에서 물건과 바꾼다.'],['i_dust','별가루',SAVE.dust||0,'장비를 분해하면 나온다. 10강을 넘는 강화와 상점 교환에 쓴다.'],['i_memo','기억 조각',Object.keys(SAVE.mm||{}).length,'누군가 두고 간 짧은 기록. 메뉴의 편지와 기억에서 읽는다.'],...(SAVE.tools.bomb?[['t_bomb','폭탄 주머니',1,'송이에게 받은 주머니. 싸우거나 금 간 바위를 부술 때 꺼낸다. 다 써도 다시 채워진다.']]:[]),...(SAVE.tools.hook?[['hookp','갈고리',1,'시장 상자에서 꺼낸 갈고리. 고리가 달린 말뚝 앞에서 쓸 수 있다.']]:[]),...HID.filter(h=>shN(h)).map(h=>['i_letter',HERO[h].n+'의 인연 편지',shN(h),`소환에서 ${jos(HERO[h].n+'을(를)')} 또 만나 받은 편지. 영웅 화면에서 한계 돌파에 쓰거나 별가루로 바꾼다.`]),...(SAVE.f.gran?[['i_letter','할머니의 부탁',1,'손주들 이름을 꼭 되돌려 주기로 했다.']]:[]),...(c?[['i_letter','하람에게 온 편지',1,'하루가 하람에게 남긴 편지. 이야기가 나아갈수록 읽을 수 있는 줄이 늘어난다.']]:[])]};
function openBag(t){if(t&&t!=bT){bT=t;bS=null}const inG=!!MAP,o=ov('가방','','bgv');const G0=SAVE.gear.filter(g=>bF=='all'||TYK(g)==bF).sort((a,b)=>(b.nw?1:0)-(a.nw?1:0)||ITEM[b.id].r-ITEM[a.id].r||(b.br||0)-(a.br||0)||b.lv-a.lv||(a.id<b.id?-1:a.id>b.id?1:a.u-b.u));
 let cells='',n=0,det='';if(bT=='gear'){if(!G0.some(g=>g.u==bS))bS=G0[0]?G0[0].u:null;cells=G0.map(g=>cellG(g,g.u==bS)).join('');n=G0.length}
 else if(bT=='con'){const l=Object.keys(CON).filter(k=>cn(k));if(!l.includes(bS))bS=l[0]||null;cells=l.map(k=>`<button class="bcl c${k==bS?' on':''}" data-c="${k}"><img src="${iconURL(CON[k].i)}"><i>${cn(k)}</i>${(SAVE.qk||'lunch')==k?'<b class="nw1">단추</b>':''}</button>`).join('');n=l.length}
 else{const l=COLL();if(!(bS>=0&&bS<l.length)||bS===null)bS=0;cells=l.map((c,i)=>`<button class="bcl c${i==bS?' on':''}" data-i="${i}"><img src="${iconURL(c[0])}"><i>${fmt(c[2])}</i></button>`).join('');n=l.length}
 const blank=Math.max(0,(bT=='gear'?36:24)-n);cells+='<span class="bcl em"></span>'.repeat(blank+(n>36?(6-n%6)%6:0));
 o.innerHTML=`<div class="bT"><button data-t="gear" class="${bT=='gear'?'on':''}">장비 ${SAVE.gear.length}${SAVE.gear.some(g=>g.nw)?RDOT:''}</button><button data-t="con" class="${bT=='con'?'on':''}">소모품</button><button data-t="col" class="${bT=='col'?'on':''}">소지품</button>${bT=='gear'?`<span class="bFl">${[['all','전체'],['w','무기'],['a','갑옷'],['c','장신구']].map(([k,l])=>`<button data-f="${k}" class="${bF==k?'on':''}">${l}</button>`).join('')}</span>`:''}</div><div class="bG scy">${cells}</div><div class="bD">${bT=='gear'?gearDet():bT=='con'?conDet(inG):colDet()}</div>${bT=='gear'?`<div class="bB"><span><img src="${iconURL('i_dust')}">별가루 ${fmt(SAVE.dust||0)}</span><button class="b2" id="bCl">정리·합성</button></div>`:''}`;
 const sc=o.querySelector('.bG');if(openBag.s&&openBag.k==bT+bF)sc.scrollTop=openBag.s;sc.onscroll=()=>{openBag.s=sc.scrollTop;openBag.k=bT+bF};
 for(const b of o.querySelectorAll('[data-t]'))b.onclick=()=>{sfx('click');openBag(b.dataset.t)};for(const b of o.querySelectorAll('[data-f]'))b.onclick=()=>{sfx('click');bF=b.dataset.f;openBag()};
 for(const b of o.querySelectorAll('.bcl[data-u]'))b.onclick=()=>{sfx('click');bS=+b.dataset.u;const g=SAVE.gear.find(z=>z.u==bS);if(g&&g.nw){delete g.nw;save()}openBag()};
 for(const b of o.querySelectorAll('.bcl[data-c]'))b.onclick=()=>{sfx('click');bS=b.dataset.c;openBag()};for(const b of o.querySelectorAll('.bcl[data-i]'))b.onclick=()=>{sfx('click');bS=+b.dataset.i;openBag()};
 if(bT=='gear')gearBind(o);else if(bT=='con')conBind(o,inG);if($('bCl'))$('bCl').onclick=tidy}
// 장비 자세히 보기
function gearDet(){const g=SAVE.gear.find(z=>z.u==bS);if(!g)return'<p class="non">장비가 없다.<br>보물 상자, 상점, 소환에서 얻을 수 있다.</p>';const t=ITEM[g.id],o=ownerOf(g.u),k=TYK(g),sm=same(g).length,hs=HID.filter(h=>SAVE.h[h]&&canW(h,g));
 return`<div class="dH"><span class="bcl r${t.r}"><img src="${iconURL(t.i)}">${brS(g)}</span><div><h2>${t.n}${g.lv?` <em>+${g.lv}</em>`:''}</h2><p>${'★'.repeat(t.r)} · ${TYN(t.ty)}${t.wx?` · 월드 ${t.wx} 전용`:''}</p><div class="dS">${gStat(g).map((s,i)=>{const n=g.lv<15?gStat(Object.assign({},g,{lv:(g.lv||0)+1}))[i][1]:s[1];return`<span>${s[0]} <b>${s[1]}</b>${n!=s[1]?`<u>▸${n}</u>`:''}</span>`}).join('')}</div></div><button class="lkb${g.lk?' on':''}" id="gK"><img src="${iconURL('i_lock')}">${g.lk?'잠김':'잠금'}</button></div>
 <div class="dO${o?' on':''}">${o?wFace(o,'big')+`<b>${jos(HERO[o].n+'이(가)')} 착용 중</b>`:'<b>아무도 착용하지 않음</b>'}</div>${t.ef?`<p class="dX"><b>전용 효과</b> ${t.ef}</p>`:''}
 <p class="dT">누구에게 입힐까? 얼굴을 누르면 바로 입는다.</p><div class="dW">${hs.map(h=>{const c=SAVE.gear.find(z=>z.u==(SAVE.eq[h]||{})[k]),d=Math.round(gScore(g)-(c?gScore(c):0));return`<button data-h="${h}" class="${o==h?'on':''}">${wFace(h,'big')}<i class="${o==h?'':d>0?'up':d<0?'dn':''}">${o==h?'벗기':d>0?'▲'+d:d<0?'▼'+-d:'같음'}</i></button>`}).join('')||'<p>입을 수 있는 동료가 아직 없다.</p>'}</div>
 <div class="dA"><button class="b1" id="gU" ${g.lv>=15?'disabled':''}>${g.lv>=15?'강화 끝':`강화 <small><img src="${iconURL('i_gold')}">${fmt(upG(g))}${upD(g)?` <img src="${iconURL('i_dust')}">${upD(g)}`:''}</small>`}</button><button class="b2" id="gM" ${sm&&(g.br||0)<5?'':'disabled'}><img src="${iconURL('i_merge')}">겹치기 <small>${(g.br||0)>=5?'최대':`같은 장비 ${sm}개`}</small></button><button class="b3" id="gX" ${o||g.lk||t.wx?'disabled':''}>분해 <small><img src="${iconURL('i_dust')}">${dustOf(g)}</small></button></div><p class="dN">겹치면 능력치가 5%씩 오른다(최대 5번). 10강부터는 별가루가 든다.</p>`}
function gearBind(o){const g=SAVE.gear.find(z=>z.u==bS);if(!g)return;for(const b of o.querySelectorAll('.dW [data-h]'))b.onclick=()=>{wearG(b.dataset.h,g);openBag()};
 $('gK').onclick=()=>{g.lk=g.lk?0:1;save();sfx('click');openBag()};
 $('gU').onclick=()=>{if(upGear(g))openBag()};
 $('gM').onclick=()=>{const q=same(g)[0];if(!q)return;const go=()=>{SAVE.dust=(SAVE.dust||0)+q.lv*3*ITEM[q.id].r;SAVE.gear=SAVE.gear.filter(z=>z.u!=q.u);{const v=(g.br||0)+1+(q.br||0);g.br=Math.min(5,v);if(v>5)SAVE.dust+=(v-5)*dustOf({id:q.id,lv:0})}save();sfx('win');toast(`${ITEM[g.id].n} ${'◆'.repeat(g.br)}`);openBag()};if(q.lv||q.br)confirmBox('이 장비를 겹칠까?',`${ITEM[q.id].n} +${q.lv}이(가) 사라진다. 강화한 만큼, 그리고 다섯 번을 넘는 겹치기는 별가루로 돌려받는다.`,'겹치기','그만두기',go);else go()};
 $('gX').onclick=()=>{const v=dustOf(g),go=()=>{SAVE.gear=SAVE.gear.filter(z=>z.u!=g.u);SAVE.dust=(SAVE.dust||0)+v;save();sfx('chest');got([['i_dust','별가루 '+v]]);openBag()};if(ITEM[g.id].r>=3||g.lv||g.br)confirmBox('정말 분해할까?',`${ITEM[g.id].n}이(가) 사라지고 별가루 ${v}을(를) 얻는다. 되돌릴 수 없다.`,'분해','그만두기',go);else go()}}
function upGear(g){const c=upG(g),d=upD(g);if(g.lv>=15){toast('최대 강화다.');return}if(SAVE.gold<c){sfx('block');toast('골드가 부족하다.');return}if((SAVE.dust||0)<d){sfx('block');toast('별가루가 부족하다. 안 쓰는 장비를 분해하면 얻는다.');return}SAVE.gold-=c;SAVE.dust=(SAVE.dust||0)-d;g.lv++;save();sfx('star');return 1}
function conDet(inG){const k=bS,c=CON[k];if(!c)return'<p class="non">소모품이 없다.<br>상점, 보물 상자, 적에게서 얻을 수 있다.</p>';const bk=c.xp,q=QKS.includes(k);
 return`<div class="dH"><span class="bcl c"><img src="${iconURL(c.i)}"></span><div><h2>${c.n}</h2><p>${cn(k)}개 가지고 있다</p></div></div><p class="dD">${c.d}</p>${bk?`<p class="dT">누구에게 줄까?</p><div class="dW">${HID.filter(h=>SAVE.h[h]).map(h=>`<button data-b="${h}">${wFace(h,'big')}<i>Lv.${SAVE.h[h].lv}</i></button>`).join('')}</div>`:`<div class="dA">${k=='gift'?'<button class="b1" id="cO">열기</button>':inG?'<button class="b1" id="cU">지금 쓰기</button>':''}${q?`<button class="b2" id="cQ" ${(SAVE.qk||'lunch')==k?'disabled':''}>${(SAVE.qk||'lunch')==k?'단추에 올려 둠':'단추에 올리기'}</button>`:''}</div>${q?'<p class="dN">단추에 올려 두면 모험 중 오른쪽 가방 단추로 바로 쓴다. 길게 누르면 다른 물건으로 바꿀 수 있다.</p>':''}`}`}
function conBind(o,inG){const k=bS,c=CON[k];if(!c)return;for(const b of o.querySelectorAll('[data-b]'))b.onclick=()=>{const h=b.dataset.b;if(SAVE.h[h].lv>=maxLv())return toast('스테이지를 더 끝내면 최대 레벨이 올라간다.');SAVE.con[k]--;const u=gainXp(h,c.xp);save();sfx(u?'win':'star');toast(u?`${HERO[h].n} ${SAVE.h[h].lv}레벨!`:`${HERO[h].n}: 경험치 ${fmt(c.xp)}`);openBag()};
 if($('cQ'))$('cQ').onclick=()=>{SAVE.qk=k;save();sfx('click');openBag()};if($('cU'))$('cU').onclick=()=>{$('ov')._bk=null;reStat();toGame();useCon(k)};
 if($('cO'))$('cO').onclick=()=>{SAVE.con.gift--;const r=Math.random();let m;if(r<.4){const v=ri(6,20)*100;SAVE.gold+=v;m=['i_gold','골드 '+fmt(v)]}else if(r<.6){SAVE.gem+=80;m=['i_gem','보석 80']}else if(r<.85)m=addCon(rCon(),2);else{const g=roll(PG);addGear(g).nw=1;m=[ITEM[g].i,ITEM[g].n]}save();sfx('chest');got([m]);openBag()}}
function colDet(){const c=COLL()[bS];return`<div class="dH"><span class="bcl c"><img src="${iconURL(c[0])}"></span><div><h2>${c[1]}</h2><p>${fmt(c[2])}개</p></div></div><p class="dD">${c[3]}</p>`}
// 안 쓰는 장비 정리: 한꺼번에 분해, 세 개를 합쳐 다음 별 하나
function tidy(){sfx('click');const old=$('ov').querySelector('.sc');if(old)old.remove();const d=document.createElement('div');d.className='sc';const row=r=>{const f=free(r),v=f.reduce((a,g)=>a+dustOf(g),0),c=[0,300,1000,3500][r];return`<div class="tdy r${r}"><b>${'★'.repeat(r)}</b><span>안 쓰는 장비 ${f.length}개</span><button class="b3" data-x="${r}" ${f.length?'':'disabled'}>모두 분해 <img src="${iconURL('i_dust')}">${v}</button><button class="b1" data-m="${r}" ${f.length>=3?'':'disabled'}>3개 합쳐 ${'★'.repeat(r+1)} <img src="${iconURL('i_gold')}">${fmt(c)}</button></div>`};
 d.innerHTML=`<div class="scb gp"><button class="x">×</button><h2>장비 정리</h2><p>착용 중이거나 잠갔거나 강화한 장비는 건드리지 않는다.</p>${[1,2,3].map(row).join('')}</div>`;$('ov').appendChild(d);d.querySelector('.x').onclick=()=>{d.remove();openBag()};
 for(const b of d.querySelectorAll('[data-x]'))b.onclick=()=>{const r=+b.dataset.x,f=free(r),v=f.reduce((a,g)=>a+dustOf(g),0),go=()=>{const s=new Set(f.map(g=>g.u));SAVE.gear=SAVE.gear.filter(g=>!s.has(g.u));SAVE.dust=(SAVE.dust||0)+v;save();sfx('chest');got([['i_dust','별가루 '+v]]);openBag();tidy()};confirmBox('모두 분해할까?',`${r}성 장비 ${f.length}개가 별가루 ${v}이(가) 된다. 되돌릴 수 없다.`,'분해','그만두기',go)};
 for(const b of d.querySelectorAll('[data-m]'))b.onclick=()=>{const r=+b.dataset.m,c=[0,300,1000,3500][r];if(SAVE.gold<c){sfx('block');return toast('골드가 부족하다.')}SAVE.gold-=c;const cnt={};for(const g of SAVE.gear)cnt[g.id]=(cnt[g.id]||0)+1;const s=new Set(free(r).sort((a,b)=>cnt[b.id]-cnt[a.id]).slice(0,3).map(g=>g.u));SAVE.gear=SAVE.gear.filter(g=>!s.has(g.u));const P=PG.concat(wOpen(3)?PG3:[]).map(p=>p[0]).filter(i=>ITEM[i].r==r+1),id=pick(P),g=addGear(id);g.nw=1;save();sfx('win');bS=g.u;openBag();tidy();got([[ITEM[id].i,ITEM[id].n]])}}
// ----- 영웅 화면에서 장비 고르기 -----
function gearPick(id,k){sfx('click');const L0=SAVE.gear.filter(g=>TYK(g)==k&&canW(id,g)).sort((a,b)=>gScore(b)-gScore(a)),e=SAVE.eq[id]=SAVE.eq[id]||{},cur=SAVE.gear.find(g=>g.u==e[k]);const old=$('ov').querySelector('.sc');if(old)old.remove();const d=document.createElement('div');d.className='sc';
 d.innerHTML=`<div class="scb gp"><button class="x">×</button><h2>${HERO[id].n}의 ${{w:'무기',a:'갑옷',c:'장신구'}[k]}</h2><p>장비를 누르면 바로 입는다. 화살표는 지금 장비와 견준 전투력이다.</p><div class="gl">${L0.map(g=>{const t=ITEM[g.id],o=ownerOf(g.u),df=Math.round(gScore(g)-(cur?gScore(cur):0));return`<div class="gi r${t.r}${o==id?' on':''}" data-e="${g.u}"><img src="${iconURL(t.i)}"><div><b>${t.n}${g.lv?' +'+g.lv:''} ${brS(g)}</b><i>${gStat(g).map(s=>s.join(' ')).join(' · ')}</i></div>${o&&o!=id?`<span class="own">${wFace(o,'big')}<b>${HERO[o].n}<br>착용 중</b></span>`:''}<em class="${o==id?'me':df>0?'up':df<0?'dn':''}">${o==id?'착용 중':df>0?'▲'+df:df<0?'▼'+-df:'같음'}</em><button class="b2" data-u="${g.u}">강화 ${g.lv>=15?'끝':fmt(upG(g))}</button></div>`}).join('')||'<p>쓸 수 있는 장비가 없다. 보물 상자나 상점, 소환에서 얻을 수 있다.</p>'}</div></div>`;$('ov').appendChild(d);d.querySelector('.x').onclick=()=>{d.remove();openHeroes()};
 for(const b of d.querySelectorAll('[data-e]'))b.onclick=()=>{const g=SAVE.gear.find(z=>z.u==+b.dataset.e),o=ownerOf(g.u);const go=()=>{wearG(id,g);d.remove();openHeroes()};if(o&&o!=id)confirmBox(`${HERO[o].n}에게서 가져올까?`,`${HERO[o].n}이(가) 입고 있는 ${ITEM[g.id].n}을(를) ${HERO[id].n}에게 옮긴다.`,'옮기기','그만두기',go);else go()};
 for(const b of d.querySelectorAll('[data-u]'))b.onclick=ev=>{ev.stopPropagation();const g=SAVE.gear.find(z=>z.u==+b.dataset.u);if(upGear(g)){const s=d.querySelector('.gl').scrollTop;d.remove();gearPick(id,k);$('ov').querySelector('.gl').scrollTop=s;refCur()}}}
// ----- 한계 돌파: 같은 영웅을 또 만나면 받는 인연 편지를 직접 쓴다 -----
function limitPop(id){const h=HERO[id],s=SAVE.h[id],n=shN(id),a=hstat(id);s.st=(s.st||0)+1;const b=hstat(id);s.st--;const old=$('ov').querySelector('.sc');if(old)old.remove();const d=document.createElement('div');d.className='sc';const row=(l,x,y)=>`<span>${l}<b>${x}</b><em>▸</em><b class="up2">${y}</b></span>`;
 d.innerHTML=`<div class="scb lbp"><button class="x">×</button><h2>${h.n} 한계 돌파</h2><p>인연 편지 1장으로 공격과 체력을 올린다. 지금 ${s.st?s.st+'단계':'아직 안 함'} · 편지 ${n}장</p><div class="lbr">${row('공격',a.atk,b.atk)}${row('체력',a.hp,b.hp)}</div><div class="bt"><button class="b2" id="lD" ${n?'':'disabled'}>별가루 30으로 바꾸기</button><button class="b1" id="lU" ${n?'':'disabled'}><img src="${iconURL('i_letter')}">1장 써서 돌파</button></div>${n?'':'<p class="lbn">소환에서 이미 있는 영웅이 나오면 그 영웅의 인연 편지를 받는다.</p>'}</div>`;$('ov').appendChild(d);d.querySelector('.x').onclick=()=>{d.remove();openHeroes()};
 $('lU').onclick=()=>{if(!shN(id))return;SAVE.sh[id]--;s.st=(s.st||0)+1;save();sfx('win');toast(`${h.n} 한계 돌파 ${s.st}단계!`);openHeroes();limitPop(id)};
 $('lD').onclick=()=>{if(!shN(id))return;confirmBox('편지를 별가루로 바꿀까?',`${h.n}의 인연 편지 1장이 별가루 30이 된다. 되돌릴 수 없다.`,'바꾸기','그만두기',()=>{SAVE.sh[id]--;SAVE.dust=(SAVE.dust||0)+30;save();sfx('chest');got([['i_dust','별가루 30']]);openHeroes();limitPop(id)})}}
// ----- 로비 꾸미기 -----
const DECO={fount:['별 분수','d_fount',['gold',12000]],arch:['꽃 아치','d_arch',['gold',6000]],tele:['별 망원경','d_tele',['stamp',30]],picnic:['소풍 탁자','d_picnic',['gold',4500]],gram:['나팔 축음기','d_gram',['stamp',25]],ltree:['별 등불나무','d_ltree',['dust',160]],mill:['꼬마 풍차','d_mill',['gold',9000]],globe:['눈 유리구슬','d_globe',['stamp',35]],cat:['고양이 집','d_cat',['gold',3000]],sunf:['해바라기 화분','d_sunf',['gold',2000]],mlamp:['버섯 등','d_mlamp',['dust',80]],bunt:['편지 깃발 기둥','d_bunt',['gold',2500]]};
const DPOS={fount:[706,628,168],arch:[846,436,176],tele:[1452,520,96],picnic:[1108,636,140],gram:[596,574,86],ltree:[1086,452,150],mill:[1168,304,122],globe:[694,468,66],cat:[540,548,104],sunf:[1236,560,96],mlamp:[352,640,96],bunt:[1320,622,104]};
const TRL={star:['별 부스러기','tr_star',['stamp',30],['#ffe27a','#fff6c8']],petal:['꽃잎','tr_petal',['gold',7000],['#ffc0d8','#fff0f6']],snow:['눈송이','tr_snow',['dust',150],['#d8f0ff','#ffffff']],fly:['반딧불','tr_fly',['gem',500],['#c8ff6a','#f0ffb0']]};
const decoN=()=>Object.keys(SAVE.deco||{}).length;
function decoDraw(x,at,k,P){if(SAVE.deco)for(const d in SAVE.deco)if(SAVE.deco[d]==1&&DPOS[d]){const[a,b,w]=DPOS[d];P.push({b,deco:d,draw(){const m=META.p[DECO[d][1]];if(!m)return;const[X,Y]=at(a,b),W=w*k,H=W*m[4]/m[3];x.drawImage(IMG['p'+m[0]],m[1],m[2],m[3],m[4],X-W/2,Y-H*.93,W,H)}})}}
let trT=0;function trail(u,dt){if(!SAVE.tr||!TRL[SAVE.tr]||!u.mv||G.scr)return;trT-=dt;if(trT>0)return;trT=u.run?.045:.09;const c=TRL[SAVE.tr][3];part(u.x-u.dx*.25+rnd(-.12,.12),u.y-u.dy*.25+rnd(-.12,.12),rnd(.05,.4),c,1,.35,SAVE.tr=='fly'?6:8,SAVE.tr=='star'||SAVE.tr=='fly'?-.4:.5,.75)}
// ----- 상점 -----
const CUN={gold:['i_gold','골드'],gem:['i_gem','보석'],stamp:['i_stamp','우표'],dust:['i_dust','별가루']};
let sTab='day';const gPrice=r=>[0,['gold',600],['gold',2400],['stamp',45],['stamp',95]][r];
function seedR(n){let s=n*2654435761|0;return()=>{s=Math.imul(s^(s>>>15),2246822519)+0x9E3779B9|0;return((s^(s>>>13))>>>0)/4294967296}}
function shopList(t){const D=day(),R=seedR(D*31+(t=='gear'?(SAVE.shop.rr||0)*7+11:3)),P=(k,n,i,p,lim,fn,x={})=>Object.assign({k,n,i,p,lim,fn},x);
 if(t=='day'){const l=[P('free','무료 보급품','i_gem',null,1,()=>{SAVE.gem+=60;SAVE.gold+=300;return[['i_gem','보석 60'],['i_gold','골드 300'],addCon('lunch')]},{d:'보석 60, 골드 300, 도시락'}),P('gp','골드 주머니','i_gold',['stamp',12],3,()=>{SAVE.gold+=1500;return[['i_gold','골드 1,500']]},{d:'골드 1,500'}),P('gm','보석 꾸러미','i_gem',['stamp',20],2,()=>{SAVE.gem+=200;return[['i_gem','보석 200']]},{d:'보석 200'}),P('gift','선물 상자','u_gift',['gold',700],2,()=>[addCon('gift')],{d:'무엇이 나올까'})];
  const cs=Object.keys(CON).filter(k=>k!='gift');for(let i=0;i<3;i++){const k=cs.splice(R()*cs.length|0,1)[0];l.push(P('dc'+i,CON[k].n+' 2개',CON[k].i,['gold',Math.round(CON[k].g*2*.7/10)*10],1,()=>[addCon(k,2)],{d:'30% 할인',sl:1}))}
  const gs=Object.keys(ITEM).filter(i=>ITEM[i].r==2||ITEM[i].r==3),id=gs[R()*gs.length|0],g0=gPrice(ITEM[id].r);l.push(P('dg',ITEM[id].n,ITEM[id].i,[g0[0],Math.round(g0[1]*.7)],1,()=>{addGear(id).nw=1;return[[ITEM[id].i,ITEM[id].n]]},{d:'30% 할인',sl:1,r:ITEM[id].r,id}));return l}
 if(t=='con')return Object.keys(CON).filter(k=>k!='gift').map(k=>P('c_'+k,CON[k].n,CON[k].i,['gold',CON[k].g],k=='book2'?3:10,()=>[addCon(k)],{d:CON[k].d,own:cn(k)}));
 if(t=='gear'){const l=[],take=(r,n)=>{const q=Object.keys(ITEM).filter(i=>ITEM[i].r==r&&i!='scarf');for(let i=0;i<n;i++)l.push(q.splice(R()*q.length|0,1)[0])};take(1,2);take(2,wOpen(2)?2:4);take(3,wOpen(3)?2:wOpen(2)?4:2);if(wOpen(3))take(4,2);return l.map((id,i)=>P('g'+(SAVE.shop.rr||0)+'_'+i,ITEM[id].n,ITEM[id].i,gPrice(ITEM[id].r),1,()=>{addGear(id).nw=1;return[[ITEM[id].i,ITEM[id].n]]},{d:gStat({id,lv:0}).map(s=>s.join(' ')).join(' · '),r:ITEM[id].r,id}))}
 if(t=='dust'){const box=(r)=>()=>{const id=pick(PG.concat(wOpen(3)?PG3:[]).map(p=>p[0]).filter(i=>ITEM[i].r==r));addGear(id).nw=1;return[[ITEM[id].i,ITEM[id].n]]};return[P('d3','3성 장비 상자','i_dustjar',['dust',120],2,box(3),{d:'3성 장비 하나',r:3}),P('d4','4성 장비 상자','i_dustjar',['dust',420],1,box(4),{d:'4성 장비 하나',r:4}),P('db','두꺼운 교본','u_book2',['dust',45],3,()=>[addCon('book2')],{d:CON.book2.d,own:cn('book2')}),P('df','불씨 깃털 2개','u_feather',['dust',18],3,()=>[addCon('feather',2)],{d:CON.feather.d,own:cn('feather')}),P('dl','별 돋보기 2개','u_lens',['dust',15],3,()=>[addCon('lens',2)],{d:'남은 수집품의 위치를 보여 준다.',own:cn('lens')}),P('dm','보석 100','i_gem',['dust',40],2,()=>{SAVE.gem+=100;return[['i_gem','보석 100']]},{d:'소환에 쓰는 보석'}),P('dt','우표 10장','i_stamp',['dust',40],2,()=>{SAVE.stamp+=10;return[['i_stamp','우표 10']]},{d:'상점에서 쓰는 우표'})]}
 return[...Object.keys(DECO).map(k=>({k:'o_'+k,n:DECO[k][0],i:DECO[k][1],p:DECO[k][2],d:'가지고 있으면 배달 수입 +3%',deco:k})),...Object.keys(TRL).map(k=>({k:'t_'+k,n:TRL[k][0],i:TRL[k][1],p:TRL[k][2],d:'달릴 때 뒤에 남는 자취',trl:k}))]}
function openShop(t){if(t&&t!='go')sTab=t;const D=day();if(SAVE.shop.d!=D)SAVE.shop={d:D};SAVE.deco=SAVE.deco||{};SAVE.trs=SAVE.trs||{};const b=ov('당근의 떠돌이 상점','','shv');const L0=shopList(sTab);const left=()=>{const n=new Date(),m=1440-((Date.now()+324e5)%864e5)/6e4|0;return`${m/60|0}시간 ${m%60}분 뒤 물건이 바뀐다`};
 b.innerHTML=`<div class="sp"><div class="f" style="background-image:url(a/pt8.webp)"></div><p>“${pick(['우표는 숲에 떨어진 게 제일 싸지. 공짜거든.','환불? 그건 다른 토끼 이야기야.','매일 하나씩은 공짜야. 손해 보는 장사라고, 정말로.','도시락은 내가 만든 게 아니야. 그러니까 안심해.','장식은 놓기만 해도 손님이 늘지. 정말이야.'])}”</p><span class="dst"><img src="${iconURL('i_dust')}">별가루 ${fmt(SAVE.dust||0)}</span></div>
 <div class="sT">${[['day','오늘의 물건'],['con','간식·도구'],['gear','장비'],['dust','별가루 교환'],['deco','꾸미기']].map(([k,l])=>`<button data-t="${k}" class="${sTab==k?'on':''}">${l}${k=='day'&&!SAVE.shop.s_free?'<u></u>':''}</button>`).join('')}</div>
 <div class="sg scy">${L0.map((s,i)=>{const n=SAVE.shop['s_'+s.k]||0,so=s.lim&&n>=s.lim,ow=s.deco?SAVE.deco[s.deco]:s.trl?SAVE.trs[s.trl]:0,on=s.deco?ow==1:s.trl?SAVE.tr==s.trl:0;return`<button class="si${so?' so':''}${s.r?' r'+s.r:''}${on?' use':''}${s.k=='free'&&!so?' fr':s.sl?' sale':''}" data-i="${i}">${s.k=='free'&&!so?RDOT:''}${s.sl?'<b class="sl1">할인</b>':''}${s.own!==undefined?`<b class="ow1">보유 ${s.own}</b>`:''}<img src="${iconURL(s.i)}"><b>${s.n}</b><small>${s.d||''}</small><i>${so?'오늘은 끝':ow?(on?(s.trl?'쓰는 중':'놓아 둠'):'넣어 둠'):!s.p?'무료':`<img src="${iconURL(CUN[s.p[0]][0])}">${fmt(s.p[1])}${s.lim>1?`<s>${s.lim-n}개 남음</s>`:''}`}</i></button>`}).join('')}</div>
 <div class="sF"><span>${sTab=='deco'?`장식 ${decoN()}/12 · 배달 수입 +${decoN()*3}%`:left()}</span>${sTab=='gear'?`<button class="b2" id="sR">새로 들이기 <img src="${iconURL('i_gem')}">30</button>`:''}</div>`;
 for(const x of b.querySelectorAll('[data-t]'))x.onclick=()=>{sfx('click');openShop(x.dataset.t)};if($('sR'))$('sR').onclick=()=>{if(SAVE.gem<30){sfx('block');return toast('보석이 부족하다.')}SAVE.gem-=30;SAVE.shop.rr=(SAVE.shop.rr||0)+1;save();sfx('magic');openShop()};
 const sg=b.querySelector('.sg');if(openShop.t==sTab)sg.scrollTop=openShop.s||0;openShop.t=sTab;sg.onscroll=()=>openShop.s=sg.scrollTop;
 for(const x of b.querySelectorAll('.si'))x.onclick=()=>{if(Date.now()<(openShop.lk||0))return;const s=L0[+x.dataset.i],q='s_'+s.k;
  if(s.deco&&SAVE.deco[s.deco]){SAVE.deco[s.deco]=SAVE.deco[s.deco]==1?2:1;save();sfx('click');return openShop()}if(s.trl&&SAVE.trs[s.trl]){SAVE.tr=SAVE.tr==s.trl?'':s.trl;save();sfx('click');return openShop()}
  if(s.lim&&(SAVE.shop[q]||0)>=s.lim)return toast('오늘 살 수 있는 만큼 다 샀다.');if(s.p&&(SAVE[s.p[0]]||0)<s.p[1]){sfx('block');return toast({gold:'골드가 부족하다. 우체국 운영과 스테이지에서 모을 수 있다.',stamp:'우표가 부족하다. 맵 곳곳에 숨어 있다.',gem:'보석이 부족하다. 별 조각과 임무로 모을 수 있다.',dust:'별가루가 부족하다. 가방에서 안 쓰는 장비를 분해해 보자.'}[s.p[0]])}
  const go=()=>{if(s.p)SAVE[s.p[0]]-=s.p[1];let r;if(s.deco){const pr=pend();SAVE.deco[s.deco]=1;r=[[s.i,s.n]]}else if(s.trl){SAVE.trs[s.trl]=1;SAVE.tr=s.trl;r=[[s.i,s.n]]}else{SAVE.shop[q]=(SAVE.shop[q]||0)+1;r=s.fn()}save();sfx('chest');got(r);openShop.lk=Date.now()+450;openShop()};
  if(s.p&&(s.deco||s.trl||s.r>=3||s.p[0]=='gem'||s.p[0]=='gold'&&s.p[1]>=2000))confirmBox(s.n,`${s.d||''}<br>${CUN[s.p[0]][1]} ${fmt(s.p[1])}을(를) 써서 살까?`,'사기','그만두기',go);else go()}}
// ----- 재화를 누르면: 얻는 곳·쓰는 곳 -----
function curPop(k){if(MAP)return;sfx('click');const near=()=>{const l=Object.values(STG).filter(s=>s.w&&!s.tower&&!s.rift&&openS(s)&&(!s.un||s.un())&&stampGot(s.id)<stampTotal(s)).sort((a,b)=>(stampTotal(b)-stampGot(b.id))-(stampTotal(a)-stampGot(a.id)));return l[0]},ns=near(),st=()=>{const l=Object.values(STG).filter(s=>s.w&&!s.tower&&!s.rift&&openS(s)&&(!s.un||s.un())&&starGot(s.id)<starTotal(s));return l[l.length-1]},ss=st();
 const goS=s=>()=>{openMap(s.w);stageCard(s)};const T={
 gold:['골드','영웅을 키우고 장비를 강화하는 데 쓴다.',[['우체국 운영',`쌓인 수입 ${fmt(pend())}`,openBase],['시간의 균열','적을 막고 골드와 우표 얻기',openBattle],['모험','스테이지를 끝낼 때마다',()=>openMap()]],[['영웅 성장','레벨 올리기',openHeroes],['장비 강화','가방에서 강화',()=>openBag('gear')],['상점','간식·도구·장비',()=>openShop('con')]]],
 gem:['보석','소환에 쓴다. 놀면서 모으는 것이고, 돈으로 사는 곳은 없다.',[['무료 보급품',SAVE.shop.s_free&&SAVE.shop.d==day()?'오늘은 받았다':'하루 한 번 60개',()=>openShop('day')],...(QUEST[SAVE.q]?[['안내 임무',QUEST[SAVE.q][0]+' · '+QUEST[SAVE.q][2],doQuest]]:[]),...(ss?[['별 조각 찾기',`${ss.no}에 ${starTotal(ss)-starGot(ss.id)}개 남음`,goS(ss)]]:[])],[['소환',sumOpen()?'새 동료와 장비':'1-3을 끝내면 열린다',openSummon],['장비 새로 들이기','상점 장비 바꾸기',()=>openShop('gear')]]],
 stamp:['우표','당근의 상점에서 물건과 바꾼다.',[...(ns?[['우표 찾기',`${ns.no}에 ${stampTotal(ns)-stampGot(ns.id)}장 남음`,goS(ns)]]:[]),['시간의 균열','한 번 막을 때마다 우표',openBattle],['수집 현황','스테이지마다 남은 우표 보기',()=>{openMap();openCollect()}]],[['상점','골드·보석으로 바꾸기',()=>openShop('day')],['장비','3성·4성 장비',()=>openShop('gear')],['꾸미기','로비 장식',()=>openShop('deco')]]]}[k];
 const o=document.createElement('div');o.className='cfm';const col=(t,l,c)=>`<div class="cpC ${c}"><h3>${t}</h3>${l.map((x,i)=>`<button data-c="${c}" data-i="${i}"><b>${x[0]}</b><i>${x[1]}</i></button>`).join('')}</div>`;o.innerHTML=`<div class="scb cp"><button class="x">×</button><h2><img src="${iconURL(CUN[k][0])}">${T[0]} <em>${fmt(SAVE[k])}</em></h2><p>${T[1]}</p><div class="cpB">${col('얻는 곳',T[2],'get')}${col('쓰는 곳',T[3],'use')}</div></div>`;$('st').appendChild(o);const x=()=>o.remove();o.querySelector('.x').onclick=x;o.onclick=e=>{if(e.target===o)x()};o.onpointerdown=e=>e.stopPropagation();for(const b of o.querySelectorAll('[data-c]'))b.onclick=()=>{x();sfx('click');const v=$('ov');if(v)v._bk=null;(b.dataset.c=='get'?T[2]:T[3])[+b.dataset.i][2]()}}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.cur [data-cu]');if(s)curPop(s.dataset.cu)});
// ----- 국원증 -----
const RANK=[[0,'수습 국원'],[3,'정식 국원'],[7,'선임 국원'],[11,'수석 국원'],[16,'별빛 배달부'],[21,'전설의 배달부']];
const rankOf=()=>{const n=Object.keys(SAVE.cl).filter(k=>STG[k]).length;return RANK.filter(r=>n>=r[0]).pop()[1]};
const TTL=[['배를 떨어뜨린 신입','첫 출근 끝내기',()=>SAVE.cl['1-1']],['버섯 도적단의 친구','버섯 도적단 소굴 끝내기',()=>SAVE.cl['1-3']],['정오를 끝낸 우체부','끝나지 않는 정오 끝내기',()=>SAVE.cl['2-3']],['주인을 찾는 사람','주인을 기다리는 창고 끝내기',()=>SAVE.cl['3-3']],['거절을 거절한 사람','어제와 오늘 끝내기',()=>SAVE.cl['4-3']],['우표 수집가','우표 100장 찾기',()=>Object.keys(SAVE.pc).length>=100],['별 헤는 밤','별 조각 40개 찾기',()=>allStar()>=40],['기억하는 사람','기억 조각 12개 찾기',()=>Object.keys(SAVE.mm||{}).length>=12],['탑을 오르는 발','별의 탑 10층',()=>SAVE.tower>=10],['집 꾸미기 장인','장식 6개 놓기',()=>decoN()>=6]];
function openProfile(){const b=ov('국원증','','pfv'),ld=SAVE.h[SAVE.lead]?SAVE.lead:SAVE.party[0],H=HERO[ld],L0=Object.values(STG).filter(s=>s.w&&!s.tower&&!s.rift),N={star:[0,0],stamp:[0,0],chest:[0,0],memo:[0,0]};for(const s of L0){const T=tally(s).T;for(const k in N){N[k][0]+=T[k][0];N[k][1]+=T[k][1]}}
 b.innerHTML=`<div class="idc"><div class="f" style="background-image:url(a/${H.pt}.webp)"></div><small>하늘 우체국 국원증</small><h2>${H.n}</h2><p class="tt">${SAVE.ttl||'칭호 없음'}</p><p>${rankOf()} · 등급 ${1+Object.keys(SAVE.cl).length}</p><p>전투력 <b>${fmt(SAVE.party.reduce((a,h)=>a+cp(h),0))}</b></p><div class="bt"><button class="b2" id="pB">가방</button><button class="b2" id="pH">영웅</button><button class="b2" id="pC">수집</button></div></div>
 <div class="pfR scy"><h3>대장 바꾸기</h3><div class="dW">${HID.filter(h=>SAVE.h[h]).map(h=>`<button data-h="${h}" class="${h==ld?'on':''}">${wFace(h,'big')}<i>${h==ld?'대장':'Lv.'+SAVE.h[h].lv}</i></button>`).join('')}</div><h3>기록</h3><div class="pfS">${[['끝낸 스테이지',Object.keys(SAVE.cl).filter(k=>STG[k]&&STG[k].w).length+'/'+L0.length],...CK.map(k=>[k[2],N[k[0]].join('/')]),['함께하는 동료',Object.keys(SAVE.h).length+'/'+HID.length],['별의 탑',SAVE.tower+'층'],['로비 장식',decoN()+'/12']].map(r=>`<span>${r[0]}<b>${r[1]}</b></span>`).join('')}</div><h3>칭호</h3><div class="pfT">${TTL.map((t,i)=>{const o=t[2]();return`<button data-l="${i}" class="${o?'':'no'}${SAVE.ttl==t[0]?' on':''}"><b>${o?t[0]:'???'}</b><i>${t[1]}</i></button>`}).join('')}</div></div>`;
 $('pB').onclick=()=>{sfx('click');openBag()};$('pH').onclick=()=>{sfx('click');openHeroes()};$('pC').onclick=()=>{sfx('click');openCollect()};
 for(const x of b.querySelectorAll('[data-h]'))x.onclick=()=>{const h=x.dataset.h;if(!SAVE.party.includes(h)){if(SAVE.party.length>=4)SAVE.party.pop();SAVE.party.unshift(h)}SAVE.lead=h;save();sfx('click');openProfile()};
 for(const x of b.querySelectorAll('[data-l]'))x.onclick=()=>{const t=TTL[+x.dataset.l];if(!t[2]()){sfx('block');return toast('조건: '+t[1])}SAVE.ttl=SAVE.ttl==t[0]?'':t[0];save();sfx('star');openProfile()}}

// ===== 월드 1: 속삭임 숲 =====
const STG={},WORLD={1:{n:'속삭임 숲',bg:'map1',st:[]},2:{n:'모래시계 사막',bg:'map2',st:[]}};
function stage(id,o){o.id=id;o.no=o.no||id;for(const k in o.areas)o.areas[k]=new Area(k,o.areas[k]);STG[id]=o;if(o.w)WORLD[o.w].st.push(id)}
const en=(A,t,l,o={})=>{for(const[x,y,q]of l)A.e('en',x,y,Object.assign({t},o,q||{}))};
const coins=(A,l)=>{for(const[x,y,q]of l)A.e('stamp',x,y,q||{})};
// ---------- 1-1 첫 출근 ----------
stage('1-1',{w:1,n:'첫 출근',lv:1,pos:[14.5,72],hf:['atk1'],start:['hall',11,17],d:'하늘 우체국에 첫 출근한 하람. 오늘따라 편지들이 이상하게 조용하다.',reward:'wood',par:150,cg:[1,2],hint:()=>(function*(){yield say(null,'삼 년 전. 두 번째 하람도 이 문으로 들어왔다. 그날은 고요가 훨씬 많았다.');yield say('haram','하람입니다! 오늘이 첫 출근이에요!');yield say('postm','……그래. 어서 오게. 이번에도.')})(),
 intro:function*(){yield doit(()=>{(SAVE.cg=SAVE.cg||{})[1]=1;save()});yield wait(.4);yield say(null,'주머니 속 편지에는 보낸 사람이 적혀 있지 않다. 별빛 봉인은 다섯 개. 이상하게도 처음 보는 편지 같지가 않다.');yield cam(10,11,1);yield say('postm','다들 모였나? 오늘부터 일할 신입을 소개하지.');yield camB();yield walk([['haram',10.5,13.5]],3.4);yield face('haram',0,-1);yield say('haram','하람입니다! 어, 저… 안 늦었습니다! 시계가 빠른 겁니다!');yield say('cook','저 시계는 삼백 년 동안 한 번도 안 틀렸단다.');yield say('haram','…죄송합니다.');yield say('haru','처음 뵙겠습니다! 접수원이에요. 이름은… 어, 적어 둔 쪽지가 있었는데.');yield say('peng','저분은 매일 아침 저러세요. 저도 천 번쯤 처음 뵀습니다.');yield say('haram','반가워요. 저도 오늘이 처음이에요!');yield say('postm','출근 도장부터 찍게. 저 기계에 손을 대면 되네.');yield snd('stamp');yield say(null,'딸깍. 기계가 종이를 뱉었다. “하람. 출근 3회째.”');yield say('haram','세 번째요? 저 오늘 처음인데.');yield emo('postm','…');yield say('postm','……낡은 기계라 그래. 신경 쓰지 말게.');yield say('postm','자네 앞으로 온 편지 말인데. 봉인 하나는 누가 뗐다가 도로 붙였군. 남은 네 개를 풀어야 열리겠어.');yield say('postm','별빛이 꺼지면 글자가 사라지고, 글자가 사라지면 편지 속 사람도 잊히네. 이름부터.');yield snd('boom');yield quake(20);yield wait(.4);yield mus('battle');yield emo('peng','!');yield say('peng','창문이 깨졌습니다! 까만 게, 까만 게 들어와요!');yield setC('atk1');yield wait(.5);yield say('postm','고요다! 글자를 먹는 놈들이야! 신입, 거기 봉투칼을 들게!');yield say('haram','이거 편지 뜯는 칼 아닌가요?!');yield say('postm','크게 만들면 다 칼이지!');yield say(null,'화면 왼쪽을 끌면 움직이고, 오른쪽 큰 버튼으로 공격한다. 빨간 범위가 차오르면 구르기로 피하자.');},
 outro:function*(){yield npcAt('haru_w',21,13,{id:'haru'});yield say('haru','저기, 신입 씨! 처음 뵙겠습니다! 잘 다녀오세요!');yield say('haram','아까 인사했는데요?');yield say('haru','그랬나요? 그럼 두 번째 뵙겠습니다!');yield say('haram','(이상한 사람이다. 그런데 왜 웃음이 나지.)');yield say('haram','잠깐, 이 배… 조종은 누가 해요?');yield cg(2,['하람을 태운 우편선이 밤하늘로 떠올랐다.','그리고 정확히 3분 뒤, 숲에 떨어졌다.']);},
 areas:{
 hall:{name:'하늘 우체국 본관',theme:'office',music:'lobby',w:36,h:28,alt:(x,y)=>x>=20||(x>6&&x<14&&y<8),make:A=>{
  A.r(5,8,13,13,'o').r(18,13,3,2,'p').r(21,9,10,10,'p').r(23,11,6,6,'k').r(25,19,2,3,'p');
  A.hint='cathint';A.secret(3,18,2,1,'p').r(1,17,2,3,'p');
  A.e('rug',9,12,{fw:3,fh:3,flat:1,solid:false}).e('counter',9,9).e('shelf',13,8).e('shelf',15,8).e('clock',6,8).e('books',5,10,{flip:1}).e('plant',5,8).e('plant',17,8).e('desk',5,14,{flip:1}).e('mapboard',5,19,{flip:1});
  A.es('pot',[[14,19],[15,19,{n:'sackL'}],[16,18]]).e('sackL',16,20).e('parcels',17,17).e('plant',17,20);
  A.e('npc',10,11,{s:'postm',f:'!gone1',talk:()=>(function*(){yield say('postm',getF('clr_b1')?'분류실로 가세! 뒷문이 거기 있네!':'집중하게, 신입! 칼은 편지 방향으로!')})()}).e('npc',8,10,{s:'cook',f:'!gone1',talk:['국자는 요리할 때만 쓰는 게 아니란다. 저리 가, 얼룩!']}).e('npc',13,11,{s:'peng',f:'!gone1',talk:['저는 짐꾼이라서요. 싸움은 근무 시간에 안 넣어 주셨어요.']}).e('npc',12,8,{s:'haru',talk:()=>(function*(){if(getF('clr_b1')){yield say('haru','괜찮아요? 처음 뵙는 분인데 자꾸 걱정이 되네요. 이상하죠?');yield say('haram','고마워요. 다녀올게요!');yield say('haru','네. …“다녀올게요”라는 말, 좋네요. 적어 둬야지.')}else yield say('haru','저는 봉인 담당이에요! 싸움은… 처음 뵙는 담당이에요!')})()}).e('npc',7,19,{s:'cat',talk:()=>(function*(){setF('cathint');yield say('cat','야옹. (졸린 눈으로 지도판 옆 벽을 빤히 쳐다본다.)');yield say('cat','야오옹. (저 벽에서만 찬 바람이 샌다. 그냥 벽이 아닌 것 같다.)')})()});
  en(A,'blob',[[8,16],[14,14],[12,17]],{g:'b1',wait:'atk1',see:12});
  A.e('gate',18,13,{f:'clr_b1',ax:'x',fh:2});
  A.e('shelf',22,9).e('shelf',24,9).e('sorter',27,9).e('parcels',30,9).es('pot',[[30,11],[30,12,{n:'sackL'}],[21,18],[22,18]]).e('desk',21,11,{flip:1});
  A.e('block',24,13).e('plate',27,15,{set:'pl1',who:'block'}).e('door',25,19,{f:'pl1',fw:2,msg:'문이 잠겼다. 바닥의 발판이 문과 이어진 것 같다.'});
  A.e('sign',28,18,{txt:'분류실 규칙. 이 문은 무게를 느껴야 열린다. 어질러 놓고 나가도 된다. 다시 들어오면 전부 제자리다.'});
  A.e('warp',25,21,{to:'deck',tx:9,ty:9,sty:'none'}).e('warp',26,21,{to:'deck',tx:9,ty:9,sty:'none'});
  A.e('chest',1,17,{loot:{gold:120,gem:20}}).e('star',1,19).e('memo',2,18,{id:'m1'});
  coins(A,[[6,20],[29,17],[17,10]]);
  A.on=[['clr_b1',function*(){yield say('postm','제법이군! 저놈들이 별빛 봉인을 노리고 있네. 분류실을 지나 뒤뜰 선착장으로 가세!');yield say('haram','무거운 건 잡아서 밀고, 가벼운 건 들어서 던지면 되죠? 이삿짐 일은 해 봤어요!');yield say('postm','…언제 해 봤나?');yield say('haram','어? 그러게요. 언제였지.');yield setC('gone1');}],['pl1',function*(){yield say('haram','열렸다! 역시 우체국은 힘으로 하는 거구나.')}]]}},
 deck:{name:'하늘 선착장',theme:'deck',music:'battle',w:30,h:24,make:A=>{A.o(13,12,10,7.4,'g',.12).r(6,7,14,9,'p').r(20,10,5,3,'p').r(8,4,4,4,'p').e('crane',18,7).e('scope',10,4).e('flagp',19,14).e('flagp',6,13).e('planter',9,15).e('planter',13,15).e('stlamp',12,15).e('teaset',15,9).e('bench',10,9).e('tree',4,10).e('tree',21,15).e('bush',4,12).e('berry',15,18).e('tree',8,18).e('parcels',22,9);A.e('lamp',6,7).e('lamp',19,7).e('lamp',6,15).e('mailbox',12,7).e('crates',14,7).es('pot',[[18,14],[17,15],[7,14,{n:'sackL'}]]).e('camp',9,12);
  A.e('npc',17,10,{s:'nameless',f:'nm&!nmx'});en(A,'blob',[[14,9],[15,13],[11,14]],{g:'d1',wait:'dk1'});en(A,'moth',[[17,12],[13,8]],{g:'d1',wait:'dk1'});
  coins(A,[[18,8],[8,5],[7,9]]);A.zone(8,8,14,8,{run:function*(){yield mus('sad');yield setC('nm');yield cam(16,10.5,1);yield say('nameless','…또 왔구나.');yield camB();yield say('haram','또라니요? 저 오늘 처음 왔어요! 편지를 왜 훔쳐 가는 건데요!');yield say('nameless','훔치는 게 아니다. 조용하게 해 주는 거지. 말이 없으면 헤어질 일도 없으니까.');yield say('haram','그 목도리… 색만 바랬지 제 거랑 똑같은데요?');yield wait(.4);yield say('nameless','……할머니 솜씨니까.');yield say('nameless','봉인은 모으지 마라. 이번에는 그냥 평범한 신입으로 살아.');yield setC('nmx');yield mus('battle');yield setC('dk1');}});
  A.on=[['clr_d1',function*(){yield mus('lobby');yield npcAt('postm',10,9);yield say('postm','늦었군… 별빛 봉인이 산산이 흩어졌네. 우체국의 편지가 전부 백지가 됐어.');yield say('haram','제 편지는요? …이건 멀쩡해요.');yield say('postm','그럴 테지.');yield say('haram','네?');yield say('postm','아무것도 아니네. 그 편지가 흩어진 조각에 반응하는군. 첫 조각은 저 아래 속삭임 숲에 떨어졌어.');yield say('haram','그럼 제가 갈게요. 조각을 찾으면 이 편지도 열리는 거죠?');yield say('postm','…자네는 매번 같은 말을 하는구먼.');yield say('haram','매번이요?');yield say('postm','신입들은 다 그렇다는 뜻일세.');yield cam(25,11,1);yield say('postm','배는 저기 묶여 있네. 브레이크는… 지난주에 고장 났지.');yield camB();yield setC('ship');}]];
  A.e('ship',25,10,{f:'ship',fw:3,fh:3,solid:true,dy:34}).e('star',9,4,{f:'ship'})}}}});
// ---------- 1-2 속삭임 숲 어귀 ----------
stage('1-2',{w:1,n:'속삭임 숲 어귀',lv:2,pos:[20.5,43.5],req:'1-1',start:['wood',7,35],d:'추락한 우편선 주위로 버섯 도적들이 어슬렁거린다. 숲이 자꾸 누군가의 이름을 속삭인다.',reward:'coat',par:240,hint:()=>(function*(){yield say(null,'삼 년 전. 두 번째 하람 곁에는 흰 머리 검객이 있었다.');yield say('baekseol','착륙이 엉망이군.');yield say('haram','착륙이 아니라 추락이에요!')})(),
 intro:function*(){yield wait(.5);yield say('haram','으으… 브레이크가 고장 났다더니 핸들도 빠졌잖아.');yield say('haram','편지는… 있다. 휴.');yield say(null,'바람이 나뭇잎을 흔든다. 가만히 들으면 사람 이름처럼 들린다. 하람. 하람.');yield say('haram','…기분 탓이겠지? 기분 탓이라고 해 줘, 숲아.');yield say(null,'길은 여러 갈래로 나 있다. 나무 사이, 돌 틈도 잘 살펴보자.');yield say(null,'적의 빨간 범위가 다 차기 직전에 구르면 완벽 회피. 잠깐 느려지고 다음 공격이 두 배로 강해진다.');},
 areas:{
 wood:{name:'속삭임 숲 어귀',theme:'forest',music:'forest',w:50,h:46,make:A=>{
  A.o(8,35,5.4,4.6).o(20,33,5.6,4.4).o(20,20,6.6,5.4).o(37,34,5.6,5).o(22,8,6.6,4.2).o(38,9,6.2,4.6).o(38,21,3.2,2.8).o(44,40,2.6,2.4);
  A.p([[8,35],[20,33]],2).p([[20,33],[20,20]],2).p([[20,33],[37,34]],2).p([[20,15],[21,9]],1.2).p([[22,8],[38,9]],2).p([[38,9],[45,9]],2);
  A.p([[30,0],[29,14],[31,24],[29,45]],3.2,'w');A.r(27,33,6,2,'p').r(27,8,5,2,'p');
  // 북쪽 길목은 문 하나로 좁힘
  for(let y=13;y<=15;y++)for(let x=16;x<=25;x++)if(x!=20)A.set(x,y,'#');A.set(20,13,'d').set(20,14,'d').set(20,15,'d').set(20,12,'d').set(21,12,'d');
  A.e('gate',20,14,{f:'lev1'}).e('sign',22,17,{txt:'북쪽 문은 버섯 도적단이 관리함. 여는 손잡이는 개울 건너에 숨겨 둠. (숨겨 뒀다고 쓰면 안 된다고 누가 덧붙여 놓았다.)'});
  // 추락 지점
  A.e('shipw',4,32,{fw:3,fh:2,solid:true}).e('crates',9,31).es('pot',[[11,34],[6,38],[10,38,{n:'sackL'}],[12,36]]).e('parcels',7,31).e('camp',11,32).e('sign',13,34,{txt:'→ 갈림길. 북쪽: 할머니 댁. 동쪽: 개울. 도적 주의. 특히 버섯.'});
  A.e('mailbox',18,30).e('lamp',22,30).e('stump',23,35).e('boulder',16,35);
  // 할머니 마당
  A.e('mhouse',21,16,{ko:-.4}).e('well',15,17).e('fence',16,23).e('fence',18,24).e('berry',25,19).e('log',25,21).e('npc',19,19,{s:'granny',mark:()=>SAVE.f.gran?null:'!',talk:()=>(function*(){if(SAVE.f.gran){yield say('granny','고맙구나. 뒤뜰 서쪽 나무 틈은 우리 영감이 술 숨기던 길이란다. 비밀이야.');return}if(getF('knit')){yield say('granny','오, 내 털실! 손주들 줄 목도리를 짜던 참이었지. 쌍둥이라 하나만 주면 싸우거든.');yield say('granny','그런데 이상하지. 손주들 이름이… 도무지 생각나질 않아. 편지에 적어 뒀는데 하얘졌더구나.');yield say('haram','…꼭 되돌려 드릴게요. 이름 둘 다요.');yield doit(()=>{SAVE.gold+=250;SAVE.gem+=50;got([['i_gold','골드 250'],['i_gem','보석 50']])});yield saveF('gran');yield say('granny','착하기도 하지. 우리 손주도 딱 너만 할 텐데. 서쪽 나무 틈새를 잘 보렴. 벽처럼 보여도 벽이 아닌 데가 있어.');}else{yield say('granny','젊은이, 도적들이 내 털실 바구니를… 어머, 그 목도리.');yield say('haram','이거요? 언제부터 있었는지 모르겠어요. 정신 차려 보니 두르고 있더라고요.');yield say('granny','내가 뜨는 무늬랑 똑같구나. 세상에 나 말고도 그렇게 뜨는 사람이 있었네.');yield say('granny','아이고, 내 정신 좀 봐. 털실 바구니! 도적들이 개울 건너 동쪽으로 들고 뛰었단다.');}})()});
  A.secret(11,20,3,1).o(7.5,20,3.4,3).e('chest',6,18,{big:1,loot:{item:'neck',gold:200}}).e('star',7,21).e('memo',8,19,{id:'m2'}).e('cmush',9,18).e('owl',5,20);
  // 개울 동쪽
  A.e('lever',39,31,{set:'lev1',once:1}).e('item',40,36,{set:'knit',ic:'i_letter',nm:'할머니의 털실 바구니'}).e('tent',34,30).e('camp',37,33).e('bombplant',34,37).e('crack',42,38,{s:.9}).p([[41,36],[42,38],[44,40]],1.1,'g');
  for(const[x,y]of[[41,39],[42,39],[43,37],[43,38],[41,38]])A.set(x,y,'#');A.set(42,38,'g').set(43,39,'g').set(42,39,'g').set(43,38,'#').set(41,38,'#').set(42,37,'g');
  A.e('chest',44,40,{loot:{gold:160,gem:20}}).e('stamp',45,41).e('stamp',44,41);
  // 폭포 옆 섬(갈고리)
  A.e('hook',37,20,{ly:1.2,lx:.2}).e('star',39,21).e('chest',39,20,{loot:{gem:60}}).e('cmush',37,22);
  // 동굴 입구
  A.e('cave',33,38,{ko:-.3}).e('warp',34,39,{to:'cave',tx:5,ty:15,sty:'none'});A.o(34.4,39,2.6,2.1).set(35,40,'g').set(35,39,'g');
  // 북쪽
  A.e('rootarch',17,8).e('deadtree',26,6).e('npc',17,6,{s:'kid',f:'!$kidmet',mark:'!',talk:()=>(function*(){yield say('kid','훌쩍… 형들이 나는 겁쟁이라고 안 끼워 줘.');yield say('haram','너도 도적이야?');yield say('kid','견습 도적이야! 아직 아무것도 못 훔쳐 봤어. 형들은 하나씩 훔쳤는데.');yield say('haram','나도 견습이야. 첫날에 배를 추락시켰어.');yield say('kid','…형은 나보다 심하다. 조금 힘이 난다.');yield say('kid','나중에 우리 비밀 연습장에 놀러 와! 지도에 그려 줄게!');yield saveF('kidmet');yield doit(()=>toast('곁가지 이야기가 지도에 열렸다!'))})()});
  A.e('chest',26,9,{loot:{gold:140},need:'clr_n1'});A.e('stump',19,6).e('mush',24,5);
  A.e('fence',35,6).e('crate',42,6).e('barrel',41,6).e('tent',37,5).e('pillar',44,12);
  A.e('gate',44,8,{f:'clr_f1',ax:'x',fh:2});for(let y=4;y<=13;y++)if(y<8||y>9)A.set(44,y,'#');A.r(44,8,5,2,'d').zone(47,7,3,4,{end:1});
  // 적
  en(A,'club',[[18,32],[22,34]],{g:'a1'});en(A,'club',[[16,21],[24,22]],{g:'c1'});en(A,'sling',[[23,18]],{g:'c1'});en(A,'club',[[36,32],[39,35]],{g:'e1'});en(A,'sling',[[40,32]],{g:'e1'});en(A,'thornp',[[33,33]],{g:'e1'});
  en(A,'club',[[36,8],[39,11]],{g:'f1'});en(A,'sling',[[40,8]],{g:'f1'});en(A,'brute',[[41,10]],{g:'f1',slow:1});
  en(A,'blob',[[21,10],[24,8]],{g:'n1',wait:'fox'});en(A,'moth',[[20,6]],{g:'n1',wait:'fox'});
  coins(A,[[4,36],[8,38],[21,30],[17,36],[14,20],[23,23],[20,17],[35,36],[41,33],[37,38],[18,9],[33,9],[39,6],[36,12]]);
  A.zone(18,9,8,4,{f:'!$foxin',run:function*(){yield cam(23,7,.6);yield heroAt('danpung',23,6);yield emo('haram','!');yield say(null,'화살 한 대가 하람의 모자를 스치고 나무에 박혔다.');yield say('danpung','거기 도둑! 손 들어! 내 사냥터에서 택배 훔치는 놈이 너지!');yield say('haram','저는 우체부예요! 훔치는 쪽이 아니라 도둑맞은 쪽!');yield say('danpung','또 우체부야? 삼 년 전에도 하나 떨어졌는데. 우체부는 원래 하늘에서 떨어져?');yield say('haram','…배가 문제인 것 같아요.');yield setC('fox');yield mus('battle');yield say('danpung','이야기는 나중에! 저 까만 것들부터 치우자!');}}).zone(18,4,8,9,{f:'$foxin',set:'fox'});
  A.on=[['clr_n1',function*(){if(SAVE.f.foxin)return;yield mus('forest');yield joinH('danpung');yield saveF('foxin');yield say('danpung','제법이네, 견습. 난 단풍. 이 숲에서 제일가는 사냥꾼이야.');yield say('haram','그런데 등에 멘 그거… 우리 우체국 소포 아닌가요?');yield say('danpung','…주운 거야. 열어 보기는 했어. 양말이더라.');yield say('haram','남의 소포를 왜 열어요!');yield say('danpung','찾는 게 있어서 그래. 됐어, 너는 몰라도 돼.');yield say('danpung','도적단이 빛나는 조각을 주워 갔어. 소굴은 동쪽! 적이 기절하면 내 얼굴을 눌러. 바로 이어서 때려 줄게!');}],['lev1',function*(){yield say('haram','어디선가 문 열리는 소리가 났어. 할머니 댁 북쪽인가?')}],['clr_f1',function*(){yield say('danpung','저 냄비 쓴 녀석, 우리 집 냄비 쓰고 있었어.')}]]}},
 cave:{name:'물방울 동굴',theme:'cave',music:'cave',w:26,h:22,make:A=>{A.o(6,14,3.6,3.2,'c').p([[6,14],[12,14]],2,'c').r(11,6,9,9,'c').o(21,6,2.6,2.4,'c').r(15,2,1,4,'c').r(13,1,5,2,'c');A.p([[18,7],[21,6]],1,'c');A.r(19,4,1,5,'#').set(19,7,'c');
  A.e('warp',5,16,{to:'wood',tx:35,ty:40,sty:'star'});A.o(5,16,1.6,1.3,'c');
  A.e('block',13,10).e('block',16,11).e('plate',14,8,{set:'cp1',who:'block'}).e('plate',17,9,{set:'cp2',who:'block'}).e('gate',19,7,{f:'cp1&cp2',ax:'x'}).e('star',22,6).e('chest',21,5,{loot:{gold:180,item:'opener'}});
  A.e('sign',12,13,{txt:'돌 두 개, 자리도 두 개. 구석에 몰린 돌은 혼자서 못 나온다. 동굴을 나갔다 오면 모두 제자리.'}).es('cmush',[[7,12],[19,13],[11,6],[21,8],[17,1]]);
  en(A,'moth',[[13,13],[17,13]]);coins(A,[[13,1],[17,2],[8,15]]);A.e('stamp',18,14)}}}});
// ---------- 1-3 버섯 도적단 소굴 ----------
stage('1-3',{w:1,n:'버섯 도적단 소굴',lv:4,pos:[47,53],req:'1-2',start:['camp',5,36],d:'도적왕 송이가 별빛 조각으로 왕관을 만들 계획이다. 분위기는 왠지 야유회 같다.',reward:'pen',par:240,
 intro:function*(){yield wait(.4);yield cam(20,20,1.2);yield say(null,'요란한 북소리와 버섯볶음 냄새가 난다.');yield camB();yield say('danpung','저기야. 도적들이 문마다 암호를 걸어 놨대.');yield say('haram','정문으로 가서 돌려 달라고 하면 안 될까요?');yield say('danpung','너 진짜 신입이구나.')},
 areas:{
 camp:{name:'버섯 도적단 소굴',theme:'camp',music:'camp',w:46,h:42,make:A=>{
  A.o(6,36,4.4,3.8,'g').p([[6,35],[14,33]],2).r(14,26,12,11,'g').p([[14,33],[25,33]],2).p([[20,33],[20,26]],2);
  A.r(20,22,1,4,'d').r(12,12,16,10,'d').r(14,14,12,6,'g').r(28,16,3,1,'d').r(31,11,11,12,'d').r(33,13,7,8,'g').r(6,14,6,1,'d').r(2,10,5,9,'g').r(26,30,3,1,'g').r(29,26,10,10,'g').p([[29,30],[38,30]],2);
  A.r(36,8,1,3,'d').r(30,1,13,7,'d').r(32,2,9,5,'p');
  // 앞마당
  A.e('sign',10,34,{txt:'[버섯 도적단 모집] 버섯이면 누구나. 간식 제공. 주 4일.'}).e('tent',15,27).e('tent',22,27).e('bigpot',18,30).e('laundry',19,28).e('totem',14,34).e('dummyw',24,33).e('crates',24,35).es('pot',[[15,36],[16,36],[25,28,{n:'sackL'}],[14,31]]).e('log',21,30);
  A.e('gate',20,24,{f:'clr_y1'});
  // 광장: 레버 순서
  A.e('sign',14,19,{txt:'문지기 노래: “둘이서 노래하고, 셋이서 춤추고, 혼자 남아 설거지.”'}).e('lever',15,13,{num:'1',v:1,seq:{id:'song',o:[2,3,1]}}).e('lever',19,13,{num:'2',v:2,seq:{id:'song',o:[2,3,1]}}).e('lever',23,13,{num:'3',v:3,seq:{id:'song',o:[2,3,1]}}).e('camp',20,17).e('mhouse',24,17).e('barrel',13,20).e('crate',26,12);
  A.e('gate',29,16,{f:'song',ax:'x'});
  // 서쪽 창고: 화로로 가시 태우기
  A.e('thorn',9,14,{ax:'x'}).e('chest',3,11,{big:1,loot:{item:'leaf',gold:220}}).e('star',5,17).e('memo',5,13,{id:'m3'}).es('pot',[[3,17],[2,15,{n:'sackL'}],[5,11]]).e('npc',3,14,{s:'grandma',talk:()=>(function*(){yield say('grandma','호오, 가시덤불을 태우고 왔어? 옛날 나 같구먼.');yield say('grandma','내가 왕년에 도적왕이었지. 그땐 낭만이 있었어. 훔치면 꼭 영수증을 써 줬다고.');if(!SAVE.f.gma){yield say('grandma','마음에 들었다. 내 비밀 창고를 알려 주마. 요즘 애들은 폭탄을 너무 아껴.');yield saveF('gma');yield doit(()=>toast('곁가지 이야기가 지도에 열렸다!'))}})()});
  A.e('braz',17,15,{lit:1});
  // 동쪽: 미오
  A.e('desk',35,18).e('books',38,14).e('stump',34,20).es('pot',[[40,20],[41,12],[39,21]]).e('gate',36,9,{f:'miook'});
  // 남동쪽 폭탄밭
  A.e('bombplant',31,33).e('crack',34,28).e('crack',35,28).e('crack',36,28).r(33,24,5,3,'g').e('chest',35,24,{loot:{gold:200,gem:30}}).e('star',34,24).e('stamp',36,25).e('stamp',33,25).e('sign',30,29,{txt:'폭탄꽃: 따면 심지가 탄다. 들고 있지 말고 던질 것. (글씨 절반이 그을려 있다.)'});
  for(let x=29;x<39;x++)for(let y=26;y<28;y++)A.set(x,y,'#');for(const x of[34,35,36])A.set(x,27,'g').set(x,26,'g');for(let x=29;x<39;x++)if(x<34||x>36)A.set(x,28,'#');
  // 왕의 무대
  A.e('throne',36,1).e('totem',33,2).e('totem',40,2).e('altar',37,12).e('chest',41,2,{big:1,need:'clr_k',loot:{gold:400,gem:50}});
  en(A,'club',[[17,33],[21,35],[23,31]],{g:'y1'});en(A,'sling',[[16,29],[24,30]],{g:'y1'});en(A,'bomber',[[21,28]],{g:'y1'});
  en(A,'club',[[16,18],[24,15]],{g:'p1'});en(A,'brute',[[20,19]],{g:'p1'});en(A,'bomber',[[25,20]],{g:'p1'});
  en(A,'club',[[34,31],[36,33]],{g:'q1'});en(A,'bomber',[[37,30]],{g:'q1'});en(A,'thornp',[[32,30]]);
  en(A,'songi',[[36,3]],{g:'k',wait:'king',see:20,keepA:1});
  coins(A,[[4,38],[9,33],[25,33],[14,28],[27,14],[12,15],[21,21],[38,32],[30,35],[32,12],[41,22],[2,18],[6,10],[31,7]]);
  A.zone(31,12,9,10,{run:function*(){yield say(null,'종이가 산더미처럼 쌓인 탁자 뒤에서 코 고는 소리가 들린다.');yield heroAt('mio',36,17);yield say('danpung','누가 갇혀 있나 봐! 구해 주자!');yield say('mio','…안 갇혔는데. 여기가 숲에서 제일 조용해서 자고 있었는데.');yield say(null,'마녀가 실눈을 뜨고 하람을 빤히 보았다.');yield say('mio','아. 또 왔네.');yield say('haram','저 처음 왔는데요?');yield say('mio','그런가. 꿈에서 봤나 봐. 꿈에서는 네가 조금 더 작았어.');yield say('danpung','꿈이 참 자세하네.');yield say('mio','난 미오. 잉크 마녀. 하루 열네 시간은 자야 해. 안 그러면 자꾸 잊어버리거든. 우리 선생님 얼굴 같은 거.');yield say('mio','왕 만나러 가? 그 버섯, 밤마다 빛나는 조각을 자랑해. 눈부셔서 못 자겠어. 같이 가서 꺼 버리자.');yield joinH('mio');yield setC('miook');yield say('mio','문은 내가 잉크로 녹였어. 아, 앞에 제단 있으니까 기도하고 가. 난 서서 자고 있을게.');}});
  A.zone(31,2,11,5,{f:'!king',run:function*(){yield mus('camp');yield cam(36.5,3.5,.8);yield say(null,'훔친 소포로 쌓은 왕좌 앞에 거대한 버섯이 서 있다.');yield camB();yield say('songi','크하하! 이 몸이 바로 도적왕 송이다! 내 왕관 멋지지? 포크로 만들었다!');yield say('haram','그 빛나는 조각, 우리 우체국 거예요. 돌려주세요.');yield say('songi','우체국? 네놈, 우체부냐? …키가 그때보다 크구나.');yield say('haram','그때요?');yield say('songi','시끄럽다! 이번엔 안 빌려준다! 이게 없으면 밤에 화장실을 못 간단 말이다!');yield say('danpung','…무서웠구나.');yield say('songi','무섭기는! 이, 이놈들을 쫓아내라! 아니다, 내가 직접 하마!');yield setC('king');yield mus('boss');}});
  A.on=[['clr_k',function*(){yield mus('camp');yield wait(.8);yield bossAt('songi','b1',1.12);yield npcAt('kid',35,4);yield say('kid','그만해! 우리 아빠 때리지 마!');yield say('haram','아빠였어?!');yield say(null,'도적왕은 바닥에 앉아 엉엉 울기 시작했다.');yield say('kid','엄마 편지가 하얘진 뒤로 아빠가 이상해졌어. 엄마 얼굴이 생각 안 난대. 그래서 빛나는 걸 모은 거야. 환하면 보일까 봐.');yield wait(.4);yield say('haram','조각은 빌려 가는 걸로 할게요. 영수증 써 드릴게요. 글자가 돌아오면 이 집에 제일 먼저 배달하러 올게요.');yield say('songi','…영수증? 그거라면 벌써 있다.');yield say(null,'송이가 왕관 안쪽에서 액자에 넣은 종이를 꺼냈다.');yield say(null,'“별빛 조각 1개 빌려 감. 꼭 돌려 드리겠습니다. 하늘 우체국 하람.” 날짜는 삼 년 전이다.');yield say('haram','……이거, 제 글씨인데요.');yield say('danpung','너 삼 년 전에 여기 왔었어?');yield say('haram','아니요. 그때 저는… 어라. 삼 년 전에 뭐 했지?');yield say('mio','생각 안 날 때는 자면 돼. 나는 그래.');yield doit(()=>{SAVE.tools.bomb=1;save();got([['t_bomb','폭탄 주머니'],['i_starp','별빛 봉인 단서']]);hud()});yield say(null,'폭탄 주머니를 받았다! 오른쪽 주머니 버튼을 누르면 언제든 폭탄을 꺼낼 수 있다. 주머니 안쪽에 삐뚤삐뚤한 글씨가 있다. “막힌 데는 다 이유가 있다. 그 이유를 터뜨려라.”');yield say('kid','그런데 그 조각, 진짜가 아니래. 진짜는 부엉이 유적 너머, 속 빈 나무에 사는 괴물이 가져갔어!');yield setC('done');yield say(null,'푸른 별 발판 위에 서면 우체국으로 돌아간다. 떠나기 전에 왕좌 옆 상자도 챙기자.');}]];A.e('warp',33,5,{f:'done',end:1})}}}});
// ---------- 1-4 부엉이 유적 ----------
stage('1-4',{w:1,n:'부엉이 유적',lv:6,pos:[76,58],req:'1-3',start:['ruin',6,38],d:'오래된 우체국 터라고 한다. 돌 부엉이들은 아직도 우표 없는 손님을 들여보내지 않는다.',reward:'stamp',par:270,
 intro:function*(){yield wait(.4);yield say('mio','여기, 삼백 년 전 우체국이야. 벽에 그렇게 써 있어.');yield say('danpung','삼백 년 전에도 배달이 늦었을까?');yield say('mio','“반송 사유: 용이 먹음.” 응. 늦었네.');yield say('haram','영수증 날짜가 자꾸 걸려요. 누가 제 글씨를 흉내 낸 걸까요?');yield say('danpung','도둑맞을 만큼 예쁜 글씨는 아니던데.');},
 areas:{
 ruin:{name:'부엉이 유적',theme:'ruins',music:'cave',w:48,h:44,make:A=>{
  A.o(7,37,4.6,4,'g').p([[7,37],[16,34]],2,'s').r(14,27,13,11,'s').r(16,29,9,7,'t').r(20,23,1,4,'s').r(12,9,17,14,'s').r(15,12,11,8,'t').r(6,29,8,1,'s').r(2,25,5,8,'s').r(29,15,3,1,'s').r(32,9,12,13,'s').r(34,11,8,9,'t').r(27,32,4,1,'s').r(31,27,12,11,'s').r(20,5,1,4,'s').r(15,1,11,5,'t');
  A.p([[9,37],[12,36]],2,'g');
  // 중앙 뜰
  A.e('owl',16,28).e('owl',24,28).e('pillar',14,36).e('pillar',26,36).e('arch',20,37,{ko:-1}).e('sign',9,37,{txt:'옛 우체국 봉인 규칙. 하나, 봉인은 혼자 하지 말 것. 둘, 한 사람이 하나씩. 셋, 다 같이 하면 아무도 텅 비지 않는다. (아래는 이끼에 덮여 읽을 수 없다.)'}).e('sign',18,35,{txt:'세 개의 불이 밝으면 북쪽 문이 열리리라. 불은 스스로 걷지 못한다.'});
  A.e('braz',17,31,{set:'fire3'}).e('braz',23,31,{set:'fire3'}).e('braz',20,33,{set:'fire3'}).e('gate',20,25,{f:'fire3'});
  A.e('altar',25,35);
  // 서쪽: 블록 방(불씨)
  A.e('gate',12,29,{f:'yard',ax:'x'}).e('braz',3,26,{lit:1}).e('block',4,28).e('block',4,30).e('plate',3,31,{set:'wp',who:'block'}).e('chest',6,26,{need:'wp',loot:{gold:180,key:'ow',kn:'부엉이 열쇠'}}).e('stamp',2,32).e('sign',6,31,{txt:'이 방의 바닥 하나는 무게를 안다. 상자는 그 대답을 기다린다.'});
  // 동쪽: 시간 제한 문
  A.e('door',29,32,{key:'ow',ax:'x'}).e('plate',33,29,{time:7,set:'t1'}).e('gate',40,33,{f:'t1|t1k'.split('|')[0],ax:'x'}).r(40,28,1,10,'#').set(40,33,'s').r(36,28,1,6,'#').r(33,34,4,1,'#').set(36,30,'s').e('star',42,34).e('chest',42,31,{loot:{gold:220,item:'ringg'}}).e('stamp',42,36).e('rubble',32,36).e('pillar',38,28).e('sign',32,28,{txt:'빠른 자에게 별을. (느린 자에게는 교훈을.)'});
  // 북쪽 홀: 통통
  A.e('mailbox',20,13,{f:'!ttup'}).e('pillar',14,10).e('pillar',26,10).e('pillar',14,21).e('pillar',26,21).e('braz',17,11,{lit:1,blue:1,fix:1}).e('braz',23,11,{lit:1,blue:1,fix:1});
  A.e('gate',30,15,{f:'ton',ax:'x'});
  // 북동: 무게 퍼즐
  A.e('block',36,13).e('block',38,16).e('block',36,18).e('plate',35,15,{set:'n1',who:'block'}).e('plate',39,13,{set:'n2',who:'block'}).e('plate',40,18,{set:'n3',who:'block'}).e('chest',42,10,{big:1,need:'n1&n2&n3',loot:{gold:260,gem:40,set:1},set:'nkey'}).e('star',33,20,{f:'n1&n2&n3'}).e('rubble',42,20).e('fern',32,10);
  A.e('lever',43,15,{set:'north',once:1,f:'n1'});
  A.e('gate',20,7,{f:'north'});
  // 비밀방: 폭탄
  A.r(9,18,2,1,'s').e('crack',11,18).set(11,18,'s').o(7.5,17.5,2.4,2.2,'m').e('star',7,16).e('memo',8,17,{id:'m4'}).e('chest',6,18,{loot:{gem:50,gold:150}}).e('cmush',8,19);
  // 북쪽 끝
  A.e('owl',17,2).e('owl',23,2).e('altar',16,4).zone(18,1,5,3,{end:1,f:'clr_z1'});
  en(A,'owl',[[18,32],[22,30]],{g:'yy'});en(A,'blob',[[20,30],[24,33]],{g:'yy'});en(A,'moth',[[4,31]]);en(A,'blob',[[34,31],[34,36]],{});en(A,'owl',[[38,35]]);
  en(A,'blob',[[16,15],[24,15],[20,19]],{g:'h1',wait:'hh'});en(A,'owl',[[17,18],[23,18]],{g:'h1',wait:'hh'});en(A,'moth',[[15,12],[25,12]],{g:'h1',wait:'hh'});
  en(A,'owl',[[37,20]]);en(A,'moth',[[41,12]]);en(A,'owl',[[18,4],[22,4]],{g:'z1'});
  coins(A,[[4,39],[9,35],[15,28],[25,29],[14,33],[13,10],[27,21],[27,12],[33,10],[43,21],[37,36],[31,37],[16,2],[24,3]]);
  A.zone(15,28,11,9,{set:'yardin'});
  A.zone(14,11,13,10,{run:function*(){yield say(null,'먼지 쌓인 빨간 우체통이 홀 한가운데 서 있다.');yield say('haram','옛날 우체통이네. 편지가… 들어 있어. 삼백 년 전 거야.');yield say('mio','안 하얘졌네? 신기하다. 누가 계속 지키고 있었나 봐.');yield snd('boom');yield quake(10);yield setC('ttup');yield heroAt('tongtong',20,13);yield say('tongtong','…통. …통. 투입구에. 손. 넣지. 마십시오.');yield say('danpung','말했다! 우체통이 말했어!');yield setC('hh');yield mus('battle');yield say('tongtong','경고. 침입자. 다수. 편지를. 지킵니다. 통!')}});
  A.on=[['clr_yy',function*(){yield setC('yard');yield say('danpung','서쪽 문이 열렸어. 불씨가 있으면 저 화로들을 켤 수 있겠다.')}],['fire3',function*(){yield say('mio','셋 다 켜졌다. 이제 눈 감아도 돼?');yield say('haram','안 돼요.')}],['clr_h1',function*(){yield mus('cave');yield say('tongtong','임무. 삼백 년째. 수행 중. 편지. 1통. 보관 완료.');yield say('haram','삼백 년 동안 혼자 기다린 거야? 배달부가 올 때까지?');yield say('tongtong','전임 배달부. 은퇴. 후임. 미정. 통.');yield say('tongtong','배달부 확인. 기록 조회. 하람. 방문. 세 번째. 환영합니다. 통.');yield wait(.5);yield say('danpung','얘 고장 났나 봐.');yield say('haram','나 여기 처음이야. 진짜로.');yield say('tongtong','통통은. 거짓말. 못 합니다.');yield say('mio','출근 기계도 세 번째라고 했다며. 기계끼리 짰나 봐.');yield say('tongtong','지난번 하람이. 부탁했습니다. “세 번째가 오면 같이 가 줘.” 통.');yield say('haram','…지난번 나는 또 뭐라고 했어?');yield say('tongtong','“물어봐도 말하지 말 것.” 통.');yield say('haram','아니, 왜!');yield joinH('tongtong');yield setC('ton');yield say('tongtong','보관 편지. 수취인. “속 빈 나무의 수호자에게.” 북쪽입니다. 배달. 부탁합니다.');}],['n1&n2&n3',function*(){yield say('haram','돌 세 개가 다 맞았어! 뭔가 나타났다!')}],['north',function*(){yield say('tongtong','북문. 개방. 통!')}]]}}}});
// ---------- 1-5 속 빈 나무 ----------
stage('1-5',{w:1,n:'속 빈 나무',lv:8,pos:[89,25.5],req:'1-4',start:['root',6,34],d:'편지를 먹는 괴물이 산다는 거대한 나무. 안쪽에서 누군가 울고 있다.',reward:'ranger',par:240,cg:[3],
 intro:function*(){yield wait(.4);yield say('mio','공기가 까매. 글자 맛이 나.');yield say('danpung','글자 맛이 뭔데?');yield say('mio','연필 깎은 맛.');yield say('haram','있잖아요. 나 사실 좀 무서워요. 여기 사람들이 나를 나보다 잘 알아요.');yield say('danpung','잘됐네. 길 잃어도 물어볼 데가 많잖아. 그리고 말 놔. 같이 싸운 게 몇 번인데.');yield say('haram','…응!');},
 outro:function*(){yield areaC('heart',14,17);yield mus('sad');yield bossAt('deer','b2',1.38,14,9);yield say('deer','…고맙다, 작은 배달부. 이번에는 네가 나를 깨워 주는구나.');yield say('haram','이번에는, 이라고요?');yield say('deer','삼 년 전의 너는 꺼져 가는 편지를 한 아름 안고 왔단다. 맡아 달라고. 꺼지기 전에 삼켜도 좋다고.');yield say('haram','편지를 삼킨 게… 제 부탁이었어요?');yield say('deer','꼭 찾으러 온다더니 오지 않았지. 그래도 나는 네가 올 줄 알았다. 그런 눈을 하고 있었거든.');yield say('deer','삼 년을 삼켰더니 편지에 묻은 고요까지 삼켜 버렸구나. 뿔 끝까지 새까매지더구나.');yield say('tongtong','배달 1건. 수취인. 확인. 삼백 년. 늦었습니다. 통.');yield say('deer','옛 친구의 편지구나. “다음 봄에도 만나자.” 후후. 봄이 삼백 번이나 지났는데.');yield snd('star');yield cg(3,['사슴의 뿔에 매달린 편지마다 불이 켜졌다.','하람의 편지에서 봉인 하나가 조용히 떨어졌다.','그리고 첫 줄이 떠올랐다.']);yield letter(2);yield doit(()=>got([['i_starp','첫 번째 별빛 봉인']]));yield say('haram','……누가 나한테 이런 편지를.');yield npcAt('nameless',14,7);yield say('nameless','거기서 멈춰라. 끝까지 읽으면 너는 또 웃으면서 전부 버릴 테니까.');yield say('haram','당신 누구야! 나를 알아?');yield say('nameless','누구보다 잘 알지. 너보다 더.');yield goneC('nameless');yield say('danpung','쫓아갈까?');yield say('haram','아니. 편지부터 열 거야. 내가 뭘 잊었는지 이 안에 있을 것 같아.');yield say('haram','다음 조각은 모래시계 사막이래. 가자.');yield saveF('w1');},
 areas:{
 root:{name:'속 빈 나무 뿌리길',theme:'hollow',music:'cave',w:42,h:40,make:A=>{
  A.o(7,33,4.6,4,'m').p([[7,33],[18,31]],2,'d').o(19,30,5.6,4.6,'m').p([[19,30],[19,18]],2,'d').o(19,17,6,4.6,'m').p([[19,30],[33,30]],2,'d').o(34,29,4.6,4.2,'m').p([[34,29],[34,17]],2,'d').o(34,15,4.2,3.8,'m').p([[19,17],[19,7]],2,'d').o(19,6,4.2,3,'m');
  A.p([[26,38],[26,22],[27,12],[26,2]],2.6,'x');A.r(24,30,5,2,'p');
  for(let y=10;y<=12;y++)for(let x=14;x<=24;x++)if(x!=19)A.set(x,y,'#');A.r(19,9,1,4,'d');
  A.e('gate',19,11,{f:'ra&rb'}).e('sign',21,14,{txt:'두 뿌리가 불을 만나면 심장이 열린다.'});
  A.e('braz',16,15,{set:'ra'}).e('braz',35,13,{set:'rb'}).e('braz',19,28,{lit:1}).e('thorn',34,21).e('thorn',33,21).set(32,21,'#').set(35,21,'#').set(36,21,'#').set(31,21,'#');
  A.e('altar',21,5).e('deadtree',16,32).e('rootarch',15,18).es('cmush',[[10,31],[22,33],[15,14],[37,31],[31,14],[17,4]]).e('stump',23,27);
  A.secret(12,16,2,1,'m').o(9,16,2.6,2.4,'m').e('star',8,15).e('memo',10,15,{id:'m5'}).e('chest',8,17,{big:1,loot:{gold:260,item:'iron'}});
  A.e('crack',38,27).set(38,27,'m').o(40,26,1.5,1.7,'m').e('star',40,25).e('stamp',40,27);A.e('chest',36,14,{loot:{gold:200,gem:30}});
  A.e('hook',9,26,{lx:0,ly:1.2}).o(9,27,2.2,1.8,'m').e('star',10,27).e('chest',8,28,{loot:{gem:80}});
  A.r(8,29,2,1,'#');
  A.e('warp',19,4,{to:'heart',tx:14,ty:21});
  en(A,'blob',[[17,30],[21,32],[20,27]]);en(A,'moth',[[22,29]]);en(A,'owl',[[17,18]]);en(A,'moth',[[21,18],[17,14]]);en(A,'blob',[[33,28],[36,30]]);en(A,'thornp',[[37,28]]);en(A,'owl',[[33,16]]);en(A,'blob',[[36,16]]);
  coins(A,[[4,34],[10,35],[23,31],[15,29],[22,15],[31,31],[37,32],[33,18],[37,15],[17,7],[21,7]])}},
 heart:{name:'나무의 심장',theme:'hollow',music:'sad',w:28,h:28,make:A=>{A.o(14,13,9.4,8.6,'m',.12).p([[14,21],[14,24]],3,'d').o(14,13,5,4.4,'d',.3);A.es('cmush',[[7,8],[21,8],[6,17],[22,17]]).es('inkc',[[9,7],[19,7],[7,13],[21,14]]).es('inkp',[[11,16],[17,11]],{flat:1}).es('rubble',[[8,6],[20,20]]).e('stump',22,12);
  en(A,'deer',[[14,8]],{g:'dd',wait:'dgo',see:30,keepA:1,passive:0,arm:'ink',armF:'lamp'});A.e('braz',14,19,{lit:1}).e('braz',7,11,{set:'lamp'}).e('braz',21,11,{set:'lamp'}).e('braz',20,17,{lit:1});
  A.zone(8,6,13,14,{run:function*(){yield cam(14.5,10,1);yield say(null,'나무 심장 가운데, 가지마다 편지를 매단 검은 사슴이 서 있다.');yield say(null,'“……보내지 못한 말… 전부… 내가… 먹어야……”');yield camB();yield say('haram','울고 있어. 저거, 괴물이 아니야.');yield say('tongtong','수취인. 확인. 저분. 입니다.');yield say('mio','잉크가 갑옷처럼 굳었어. 양쪽 화로에 불을 켜면 녹을 텐데.');yield say('haram','그럼 정신 차리게 해 드려야지. 배달 왔습니다!');yield setC('dgo');yield mus('boss');}});
  A.on=[['clr_dd',function*(){yield wait(1.6);yield setC('fin')}]];A.zone(0,0,28,28,{f:'fin',end:1,now:1})}}}});
// ---------- 곁가지 ----------
stage('1-S1',{outro:function*(){yield say('haram','어? 벽에 그림이 붙어 있네.');yield say('kid','삼 년 전에 온 형이 그려 준 거야. 똑같은 목도리를 한 애가 둘. 하나는 형이고, 하나는 얼굴이 없어.');yield say('haram','…왜 얼굴을 안 그렸대?');yield say('kid','나도 물어봤지. “생각이 안 나서”래. 그러고는 한참 울었어. 어른도 우는구나 했지.')},w:1,sub:1,no:'곁가지 1',n:'겁쟁이 콩이의 연습장',lv:4,pos:[36,36],un:()=>SAVE.f.kidmet,start:['play',6,24],d:'콩이가 혼자 도둑질을 연습하는 곳. 훔칠 물건은 전부 자기 것이다.',reward:'bow',
 intro:function*(){yield wait(.4);yield say('kid','형, 왔구나! 내가 만든 연습장이야. 규칙은 간단해!');yield say('kid','짧은 시간만 열리는 문을 지나서 보물 세 개를 가져와. 보물은… 내 장난감이니까 살살 다뤄 줘.')},
 areas:{play:{name:'콩이의 비밀 연습장',theme:'camp',music:'camp',w:36,h:30,make:A=>{A.o(7,24,4.4,3.6,'g').r(10,21,14,6,'g').r(23,9,8,17,'g').r(8,6,16,8,'g').r(3,8,5,14,'g').r(5,20,2,4,'d');A.p([[8,24],[26,24]],2).p([[26,24],[26,11]],2).p([[26,11],[6,10]],2).p([[5,10],[5,21]],2);
  A.r(16,20,1,8,'#').r(16,23,1,1,'d').e('gate',16,23,{f:'k1',ax:'x'}).e('plate',12,25,{time:5,set:'k1'});A.r(22,16,10,1,'#').set(26,16,'d').e('gate',26,16,{f:'k2'}).e('plate',29,23,{time:6,set:'k2'}).e('crate',27,20).e('crate',25,19).e('barrel',28,19);
  A.r(16,5,1,10,'#').set(16,10,'d').e('gate',16,10,{f:'k3',ax:'x'}).e('lever',22,12,{set:'k3'}).e('block',20,8).e('block',19,11);
  A.e('item',20,25,{set:'t1',ic:'c_neck',nm:'구슬 목걸이(사탕)'}).e('item',30,10,{set:'t2',ic:'w_wood',nm:'전설의 검(나뭇가지)'}).e('item',10,7,{set:'t3',ic:'i_letter',nm:'엄마의 편지(백지)'});
  A.e('npc',5,25,{s:'kid',talk:()=>(function*(){if(hasF('t1&t2&t3')){yield say('kid','우와, 다 가져왔네! 형은 천재 도둑이야!');yield say('haram','칭찬 맞지?');yield say('kid','편지는… 다시 글자가 생기면 읽어 줘. 나 아직 글자 못 읽거든. 형한테만 말하는 거야.');yield say('haram','응. 약속.');yield setC('ok')}else yield say('kid',`보물 세 개야! 지금 ${['t1','t2','t3'].filter(k=>getF(k)).length}개 찾았어.`)})(),mark:()=>hasF('t1&t2&t3')?'!':null});A.zone(3,20,9,8,{f:'ok',end:1});
  A.e('star',12,22,{f:'t1&t2'}).e('star',4,9).e('chest',10,12,{loot:{gold:180,gem:30}});en(A,'club',[[21,23],[14,8]]);en(A,'bomber',[[27,12]]);en(A,'sling',[[11,9]]);coins(A,[[14,22],[24,25],[30,18],[29,10],[23,7],[4,17],[9,13]])}}}});
stage('1-S2',{outro:function*(){yield say(null,'보물 상자 바닥에 누렇게 바랜 쪽지가 깔려 있다.');yield say(null,'“훔친 게 아니라 맡긴 겁니다. 스케이트 한 켤레. 주인은 저보다 3분 먼저 태어난 사람. 이름은 제가 지웠습니다.”');yield say('danpung','스케이트? 여긴 숲인데.');yield say('haram','…내 글씨야. 이것도.')},w:1,sub:1,no:'곁가지 2',n:'표고 할멈의 비밀 창고',lv:6,pos:[58,29.5],un:()=>SAVE.f.gma,start:['vault',5,20],d:'왕년의 도적왕이 숨겨 둔 창고. 폭탄을 아끼지 말라는 가르침이 벽마다 새겨져 있다.',reward:'ringg',
 areas:{vault:{name:'표고 할멈의 비밀 창고',theme:'cave',music:'cave',w:34,h:28,make:A=>{A.o(6,20,3.6,3.2,'c').r(9,18,12,4,'c').r(20,8,8,14,'c').r(6,6,15,6,'c').r(28,10,4,5,'c').r(3,3,4,6,'c').r(12,22,4,3,'c');A.e('sign',8,18,{txt:'첫째 가르침. 막혔으면 터뜨려라.'}).e('bombplant',9,21);A.r(14,18,1,4,'#').set(14,19,'c').set(14,20,'c').e('crack',14,19).e('crack',14,20);
  A.r(20,14,8,1,'#').set(23,14,'c').set(24,14,'c').e('crack',23,14).e('crack',24,14).e('sign',21,20,{txt:'둘째 가르침. 안 막혔어도 터뜨려라.'}).e('bombplant',27,20);A.r(28,10,1,5,'#').set(28,12,'c').e('crack',28,12).e('chest',30,12,{big:1,loot:{gold:300,item:'crystal'}}).e('star',30,10);
  A.e('bombplant',27,9).e('sign',19,7,{txt:'셋째 가르침. 할멈 말을 다 믿지는 마라. 왼쪽 벽은 그냥 걸어서 지나간다.'});A.r(7,3,1,9,'#').secret(7,7,1,1,'c').e('chest',4,4,{big:1,loot:{gold:500,gem:60}}).e('star',5,6);A.set(13,22,'c').r(12,22,4,1,'#').set(13,22,'c').e('crack',13,22).e('star',14,24).e('stamp',12,24);
  en(A,'bomber',[[17,19],[18,21]]);en(A,'brute',[[24,18]],{g:'v'});en(A,'bomber',[[22,10],[25,11]]);en(A,'brute',[[13,9]]);en(A,'club',[[10,8],[11,10]]);coins(A,[[5,22],[19,18],[26,16],[21,9],[8,11],[16,7]]);A.e('warp',13,8,{end:1})}}}});

// ===== 반복 콘텐츠: 별의 탑·시간의 균열 =====
const towLv=f=>2+Math.floor(f*1.15);
function arena(id,th,fl,rs,waves,mus){const c=rs()*3|0;return{name:'',theme:th,music:mus,w:26,h:26,seed:(rs()*999)|0,make:A=>{A.o(13,13,8.6,8,fl,.14);if(c==0)A.o(13,13,2,1.8,'#',.1);else if(c==1)A.r(9,9,1,3,'#').r(16,14,1,3,'#');const ps=[[7,13],[19,12],[13,7],[10,17],[17,17],[8,9],[18,8],[14,19]];waves.forEach((w,i)=>w.forEach((t,j)=>{const[x,y]=ps[(i*3+j*2+(rs()*3|0))%8];A.e('en',x,y,{t,g:'w'+i,wait:i?'clr_w'+(i-1):undefined,see:30,keepA:1,lateB:1})}));if(id=='a'&&mus=='battle'&&waves.length==5)A.on=[0,1,2,3].map(i=>['clr_w'+i,function*(){yield*boonStep()}]);A.zone(0,0,26,26,{f:'clr_w'+(waves.length-1),end:1})}}}
const sr=s=>()=>{s=Math.imul(s^(s>>>15),2246822519)+0x9E3779B9|0;return((s^(s>>>13))>>>0)/4294967296};
const RPOOL=0;const POOL=[['club','sling','blob'],['club','sling','bomber','blob','moth'],['brute','bomber','moth','blob','thornp'],['brute','owl','moth','bomber','blob'],['lizard','scorp','pot','owl','brute'],['sandg','lizard','scorp','pot','owl'],['hare','frozen','hedge','yeti'],['doll','crow','tome','stampg']];
function mkTower(f){const r=sr(f*7919),P=POOL[Math.min(7,Math.floor(f/3.4))],n=Math.min(3,1+Math.floor(f/4)),W=[];if(f%5==0)W.push([['songi','deer','sphinx','baekf','sobok','eoje'][Math.floor(f/5-1)%6]]);else for(let i=0;i<=n-1;i++)W.push(Array.from({length:3+Math.floor(r()*2)+Math.floor(f/8)},()=>P[r()*P.length|0]));const th=[['ruins','s'],['temple','t'],['night','g'],['tomb','b'],['hollow','m'],['snow','n'],['archive','l']][f%(f>12?7:5)];STG.tower={id:'tower',no:'별의 탑',n:f+'층',lv:towLv(f),tower:f,start:['a',13,19],areas:{a:new Area('a',arena('a',th[0],th[1],r,W,f%5?'battle':'boss'))}}}
function mkRift(k){const r=sr(Date.now()|0),P=POOL[Math.min(7,k+(k>3?2:0))],W=Array.from({length:5},(_,i)=>i==4?[k>3?['sphinx','sobok','baekf'][r()*3|0]:['songi','deer'][r()*2|0]]:Array.from({length:3+(i>1?1:0)+(k>2?1:0)},()=>P[r()*P.length|0]));STG.rift={id:'rift',no:'시간의 균열',n:k+'단계',lv:k*4-1,rift:k,xp:90+k*110,start:['a',13,19],areas:{a:new Area('a',arena('a',['camp','ruins','temple','tomb','hollow'][k-1],['g','s','t','b','m'][k-1],r,W,'battle'))}}}

// ===== 월드 2: 모래시계 사막 =====
stage('2-1',{w:2,n:'정오의 시장',lv:11,pos:[21,67],req:'1-5',start:['town',5,30],d:'해가 머리 위에서 꼼짝도 하지 않는 마을. 모두가 삼 년째 점심시간이다.',reward:'boots',par:240,
 intro:function*(){yield wait(.5);if(w2n()){yield say('danpung','별이다! 이 마을에 진짜 밤이 왔어!');yield say('mio','하아암. 드디어 잠잘 수 있는 하늘이네. 근데 이제 안 졸려.');yield say('tongtong','현재 시각. 밤. 삼 년 만에. 시계. 정상. 통.');yield say('haram','모래냥이 약속을 지켰구나. 마을 사람들은 어떻게 지내는지 보고 가자.');return}yield say('danpung','더워! 털이 있는 여우한테 사막은 반칙이야.');yield say('mio','해가 안 움직여. 그림자도. 낮잠 자기엔 너무 밝고.');yield say('tongtong','현재 시각. 정오. 삼 년 전에도. 정오. 통.');yield say('haram','시간이 멈춘 거야? 저기 마을 사람들한테 물어보자.')},
 areas:{town:{name:'정오의 시장',theme:'desert',nt:'desertN',nm:'lobby',music:'desert',w:48,h:42,make:A=>{
  A.o(6,30,4.6,4,'a').p([[6,30],[17,27]],2.4,'b').r(13,20,14,13,'b').o(20,26,4,3.4,'a').p([[20,20],[20,9]],2,'b').o(20,7,6,4.4,'a').p([[26,26],[36,26]],2,'a').o(38,26,5.6,5.2,'a').p([[38,22],[38,10]],2,'a').o(38,9,5.4,4.4,'a').p([[25,7],[34,8]],1,'a');
  A.o(16,37,3.4,2.4,'g').p([[17,32],[16,37]],2,'a').r(14,37,3,2,'w');A.set(29,7,'a').set(30,7,'a').set(29,6,'#').set(30,6,'#').set(29,8,'#').set(30,8,'#');
  A.e('prop',2,27,{n:'ship',fw:3,fh:2,solid:true,s:.8,dy:10}).e('palm',8,27).e('sign',9,31,{txt:()=>w2n()?'어서 오세요, 정오의 시장. 야간 개장합니다! (“정오의” 위에 누가 “오늘부터 밤에도”라고 덧썼다.)':'어서 오세요, 정오의 시장. 영업시간: 점심시간 제외. (지금은 점심시간입니다.)'});
  A.e('stent',14,21).e('stent',22,21).e('mudhouse',14,29,{ko:-.3}).e('pots',18,21).es('pot',[[25,24,{n:'potc'}],[25,25,{n:'potc'}],[14,25,{n:'potc'}],[21,31],[23,31,{n:'potc'}]]).e('hourglass',20,25).e('well',23,28);
  A.e('npc',17,24,{s:'cook',id:'mer',talk:()=>(function*(){if(w2n()){yield say(e_('mer'),'저녁 장사예요! 삼 년 만의 저녁이요. 메뉴판에서 “점심 특선”을 지우는데 손이 떨리더라고요.');yield say(e_('mer'),'새 국자도 샀어요. 세 번째 국자는 은색이랍니다.');return}yield say(e_('mer'),'점심 준비 중이에요. 삼 년째요. 국자가 닳아서 이건 두 번째 국자예요.')})()}).e('npc',22,24,{s:'painter',talk:()=>(function*(){const o=G.ents.find(e=>e.s=='painter');for(const t of w2n()?['노을을 그렸어요! 삼 년 동안 아껴 둔 주황색 물감을 한 통 다 썼답니다.','밤하늘은 까만색이 아니더라고요. 파란색을 일곱 번 겹쳐야 해요. 별은 제일 마지막에 찍고요.','아까 그 흰 머리 검객님 그림은… 아, “아까”가 아니라 삼 년 전이었죠. 이제야 실감이 나요.']:['아까 그려 드린 그림, 마음에 드셨어요? 흰 머리 검객님이 웃은 걸 그린 화가는 저뿐일 거예요.','어, 손님은 그림에서보다 조금 크시네요. 제가 비율을 틀렸나.','가끔은 노을이 그리워요. 주황색 물감이 그대로 남았거든요.'])yield say(o,t)})()}).e('npc',18,30,{s:'barrel',talk:()=>(function*(){if(w2n()){yield say('barrel','쉿! 어두워지니 숨바꼭질이 훨씬 재미있구려. 이번에는 스스로 통에 들어왔소.');yield say('danpung','…찾았다.');yield say('barrel','이럴 수가! 밤눈이 밝은 아가씨로군!');return}yield say('barrel','도와주시오! 통에 끼었소!');yield say('haram','어쩌다가요?');yield say('barrel','숨바꼭질을 하고 있었소. 삼 년 전부터… 아무도 찾으러 오지 않는구려.');yield say('danpung','…찾았다.');yield say('barrel','오오! 고맙소! 이제 내가 술래요!');if(!SAVE.f.brl){yield saveF('brl');yield doit(()=>{SAVE.gem+=60;got([['i_gem','보석 60']])})}})()}).e('npc',9,28,{s:'rabbit',talk:['여기까지 오다니, 단골이 될 상이야. 상점은 로비에서 언제든 열려 있어.']});
  // 북쪽: 거울 연습
  A.e('sun',15,7,{dir:[1,0]}).e('mirror',20,7,{rot:0}).e('sunT',20,4,{set:'m1'}).e('sign',22,9,{txt:()=>w2n()?'햇빛 장치 설명서. 달빛으로도 움직인다. 밤에는 눈으로 봐도 된다. 예쁘다.':'햇빛 장치 설명서. 빛은 게으르다. 누가 꺾어 주지 않으면 앞으로만 간다. (나머지는 모래에 쓸려 지워졌다.) 눈으로 보지 말 것.'}).e('gate',29,7,{f:'m1',ax:'x'}).e('chest',16,10,{loot:{gold:300,item:'ringg'}});
  // 동쪽: 도적 야영지, 루아 무대
  A.e('stageb',38,24,{solid:true,fw:2,fh:2}).e('camp',36,29).e('obelisk',42,23).e('stent',40,28).e('cactus',34,24).e('bones',42,30);
  A.e('altar',36,8).e('gate',38,14,{f:'rua'}).r(35,14,7,1,'#').set(38,14,'a').set(37,14,'#').set(39,14,'#').r(35,13,3,1,'#').r(39,13,3,1,'#').set(38,13,'a');
  A.e('spillar',35,6).e('spillar',41,6).e('catstatue',34,10).e('chest',38,5,{big:1,need:'clr_hk',loot:{tool:'hook',ti:'hookp',tn:'별빛 갈고리',gold:200},run:0,set:'hk'});
  A.e('hook',9,20,{lx:0,ly:-1.2}).o(9,18,2.4,1.8,'a').e('star',9,17).e('chest',10,18,{loot:{gem:80}}).p([[9,20],[9,27]],1,'a').set(9,19,'w').set(8,19,'#').set(10,19,'#').set(9,20,'w').set(9,21,'a');A.ents.find(e=>e.k=='hook').y=18;A.ents.find(e=>e.k=='hook').x=8;Object.assign(A.ents.find(e=>e.k=='hook'),{lx:1,ly:.2});
  A.secret(27,30,2,1,'a').o(31,31,2.4,2,'a').r(28,29,6,1,'#').e('star',32,31).e('memo',31,30,{id:'m6'}).e('stamp',30,32);
  en(A,'lizard',[[10,29],[12,28]]);en(A,'lizard',[[18,8],[23,6]]);en(A,'pot',[[21,10]]);en(A,'scorp',[[31,26],[33,27]]);
  en(A,'lizard',[[36,24],[40,26],[37,28]],{g:'r1',wait:'rs'});en(A,'scorp',[[41,25],[35,27]],{g:'r1',wait:'rs'});en(A,'sandg',[[39,29]],{g:'r1',wait:'rs',slow:1});
  en(A,'sandg',[[37,7],[40,10]],{g:'hk',wait:'hki'});en(A,'pot',[[35,9],[41,8]],{g:'hk',wait:'hki'});
  coins(A,[[4,32],[8,32],[15,24],[25,31],[20,14],[23,4],[17,5],[30,26],[42,27],[36,31],[38,18],[41,7],[17,35],[15,36]]);A.e('star',18,36);
  A.zone(14,23,11,8,{run:function*(){if(w2n()){yield cam(17.5,24.5,.6);yield say(e_('mer'),'어머, 손님! 어제 오셨던 분이죠? “어제”라는 말, 삼 년 만에 써 보네요!');yield camB();yield say('haram','네. 어제 왔어요. …이 말이 이렇게 반가울 줄 몰랐어요.');yield say('tongtong','어제. 존재 확인. 통.');return}yield cam(17.5,24.5,.6);yield doit(()=>{const o=e_('mer');if(o){pop(o.x+.5,o.y+.5,'!','#ffd34a',48,1.35);sfx('alert')}});yield say(e_('mer'),'손님! 거스름돈 안 받아 가셨어요!');yield camB();yield say('haram','저요? 저 방금 도착했는데요.');yield say(e_('mer'),'무슨 소리예요. 방금 나가셨잖아요. 흰 머리 검객님이랑. 그새 키가 크셨나?');yield say('haram','방금이라니…');yield say('danpung','잠깐. 이 마을은 삼 년째 정오잖아. 이 사람들한테 “방금”은 삼 년 전이야.');yield wait(.4);yield say('haram','…그럼 나는 삼 년 전에 정말로 여기 있었던 거네.');yield doit(()=>{SAVE.gold+=120;got([['i_gold','삼 년 묵은 거스름돈 120']])});yield say('tongtong','통통은. 말했습니다. 거짓말. 못 합니다.');}});
  A.zone(34,22,10,9,{run:function*(){if(w2n()){yield say(null,'무대 앞에 도마뱀 도적들이 등불을 들고 모여 앉아 있다.');yield say('rua','어머, 내 관객들! 해가 졌는데 왜 집에 안 갔어?');yield say(null,'도적들이 한목소리로 외쳤다. “앙코르! 야간 공연!”');yield say('danpung','울면서 도망가고 싶다던 애들 맞아?');yield say('rua','좋아, 밤 공연은 몸싸움이 들어간 버전이야!');yield setC('rs');yield mus('battle');return}yield heroAt('rua',38.5,24.5,{z:.62,ko:1.2,pf:3});yield say(null,'무대 위에서 한 무희가 불의 고리를 돌리고 있다. 관객은 도마뱀 도적들뿐이다.');yield say('rua','박수 소리가 작아! 처음부터 다시!');yield say('danpung','도적들이 울고 있는데?');yield say('rua','삼 년째 앙코르 공연 중이거든. 해가 져야 공연이 끝나는데, 해가 안 져!');yield say('rua','어머, 새 관객이네? 얘들아, 손님 자리 좀 치워 드려!');yield setC('rs');yield mus('battle')}});
  A.zone(34,6,9,7,{f:'rua',run:function*(){yield say('haram','저 상자, 제단이 지키고 있는 것 같아.');yield setC('hki');yield mus('battle')}});
  A.on=[['m1',function*(){yield say('mio','빛이 꺾였다. 거울은 부지런하네.')}],['clr_r1',function*(){if(w2n()){yield mus('lobby');yield say('rua','오늘 밤 공연도 대성공! 해가 지니까 박수 소리가 더 잘 들리네.');yield setC('rua');return}yield mus('desert');yield say('rua','꺄! 멋진 난입이었어! 오늘 공연 최고였다고!');yield say('rua','난 루아. …어? 너 앞줄에서 두 시간 울던 애잖아. 편지 한 통 쥐고 펑펑.');yield say('haram','제가요? 편지를 쥐고요?');yield say('rua','열어 보라니까 고개만 젓더라. 공연 망치는 줄 알았다고.');yield say('haram','(안 연 편지가… 하나 있었던 거야?)');yield say('rua','그나저나 시간을 멈춘 건 파라오 모래냥이야. 삼 년 전부터 신전 문을 닫아걸고 아무도 안 만나. 나 좀 데려가. 이 춤만 삼 년째야!');yield joinH('rua');yield setC('rua');}],['hk',function*(){yield say('tongtong','도구 확보. 별빛 갈고리. 고리 달린 기둥에. 걸어서. 날아갑니다. 통.');yield say('haram','속삭임 숲에서 본 그 기둥! 나중에 다시 가 보자.');yield setC('ex')}]];A.e('warp',40,10,{f:'ex',end:1});A.es('stlamp',[[12,24],[24,22],[15,31],[36,22],[41,30],[19,9],[8,33],[26,24],[42,8]],{f:'$w2'}).es('candle',[[20,22],[37,26],[17,22]],{f:'$w2'});}}}});
stage('2-2',{w:2,n:'빛을 잃은 신전',lv:14,pos:[78,57],req:'2-1',start:['tomb',5,33],d:'거울로 햇빛을 옮겨 문을 여는 오래된 신전. 어디선가 야옹 소리가 난다.',reward:'starst',par:270,
 intro:function*(){yield wait(.4);yield say('rua','신전 입구야. 옛날엔 관광 명소였대. 기념품은 고양이 방석.');yield say('mio','방석… 가져가도 돼?')},
 areas:{tomb:{name:'빛을 잃은 신전',theme:'tomb',music:'cave',w:46,h:40,make:A=>{
  A.r(2,29,9,8,'b').r(11,32,4,2,'b').r(15,26,12,12,'b').r(17,28,8,8,'k').r(20,22,2,4,'b').r(12,8,17,14,'b').r(15,11,11,8,'a').r(6,12,6,2,'b').r(2,8,5,9,'b').r(29,13,4,2,'b').r(33,8,11,12,'b').r(27,31,5,2,'b').r(32,27,11,10,'b').r(20,3,2,5,'b').r(16,0,10,4,'b');
  A.e('catstatue',3,30).e('catstatue',9,30).e('sign',8,35,{txt:'파라오 모래냥의 신전. 털 빠짐 주의. 배를 만지지 말 것.'}).e('spillar',15,26).e('spillar',26,26).e('spillar',15,37).e('spillar',26,37);
  // 첫 방: 거울 2개
  A.e('sun',16,31,{dir:[1,0]}).e('mirror',24,31,{rot:0}).e('mirror',24,27,{rot:1}).e('sunT',18,27,{set:'b1'}).e('gate',20,24,{f:'b1',fw:2});
  // 동남: 갈고리+상자
  A.e('door',30,31,{key:'cat',ax:'x'}).set(30,32,'#').e('hourglass',41,28).e('chest',40,29,{big:1,loot:{gold:500,item:'blaze'}}).e('star',36,29).e('altar',34,28).e('pots',42,34);A.r(37,33,4,4,'x').set(39,35,'b').e('hook',38,35,{lx:1,ly:.2,solid:false}).e('star',39,35);A.set(38,35,'b');
  // 큰 홀: 거울 4개
  A.e('sun',13,20,{dir:[1,0],f:'hall'}).e('mirror',27,20,{rot:0}).e('mirror',27,9,{rot:1}).e('mirror',20,14,{rot:0}).e('mirror',13,9,{rot:0}).e('sunT',13,17,{set:'b2'}).e('gate',20,6,{f:'b2',fw:2}).e('sign',18,20,{txt:'빛은 멀리 돌아온 길을 좋아한다. 지름길에 놓인 것은 대개 장식이다. (정말로.)'});
  // 서쪽 방: 거문
  A.e('gate',9,12,{f:'hall',ax:'x',fh:2}).es('pot',[[2,8,{n:'potc'}],[3,8,{n:'potc'}],[6,16,{n:'potc'}]]).e('chest',4,9,{loot:{gold:260,key:'cat',kn:'고양이 발바닥 열쇠'},need:'gm'});
  // 동쪽 방: 블록+거울
  A.e('gate',31,13,{f:'hall',ax:'x',fh:2}).e('sun',34,18,{dir:[0,-1]}).e('mirror',34,10,{rot:0}).e('block',38,10).e('sunT',42,10,{set:'b3'}).e('chest',42,17,{need:'b3',big:1,loot:{gold:320,gem:60}}).e('star',38,17,{f:'b3'}).e('sign',36,18,{txt:'돌이 빛을 가린다. 빛은 참을성이 없다.'});
  A.e('altar',24,20);A.secret(29,18,2,1,'b').r(30,17,2,3,'b').set(32,18,'#').e('star',31,19).e('memo',30,19,{id:'m7'}).e('stamp',31,17);A.secret(29,18,1,1,'b');
  en(A,'pot',[[7,33],[13,32]]);en(A,'lizard',[[18,34],[22,29]]);en(A,'scorp',[[24,35]]);
  en(A,'sandg',[[20,17]],{g:'hall'});en(A,'scorp',[[16,13],[24,13]],{g:'hall'});en(A,'pot',[[18,10],[23,17]],{g:'hall'});
  en(A,'lizard',[[5,14],[3,12]],{g:'gmn',wait:'gmw'});en(A,'scorp',[[5,10]],{g:'gmn',wait:'gmw'});en(A,'sandg',[[40,13]]);en(A,'pot',[[36,14]]);en(A,'scorp',[[35,32],[34,35]]);
  coins(A,[[3,35],[9,33],[16,28],[25,29],[14,11],[26,11],[14,18],[3,15],[6,9],[35,9],[43,19],[33,36],[42,31],[18,1]]);
  A.zone(17,0,8,3,{end:1});
  A.zone(2,8,5,9,{run:function*(){yield npcAt('geomun',4,12,{pr:'bigpot',shk:1});yield cam(4.5,12.5,.5);yield say(null,'항아리 하나가 재채기를 했다.');yield camB();yield doit(()=>{const e=who('geomun');if(e)e.shk=0});yield say('haram','…거기 누구 있어요?');yield say('geomun','없다. 항아리다.');yield say('danpung','항아리가 말을 하네.');yield doit(()=>{const e=G.ents.find(e=>e.k=='npc'&&e.s=='geomun');if(e){e.pr=0;part(e.x+.5,e.y+.5,.5,['#c08a5a','#8a5a3a','#e0b080'],16,3,7);sfx('heavy')}});yield say('geomun','젠장, 들켰군. 난 거문. 신전 보물을 야간 배달하는 전문가다.');yield say('haram','그걸 도둑이라고 하는데요. 저는 하늘 우체국 하람이에요.');yield say('geomun','하람? 야간조에 그런 이름의 선배가 있었는데. 배를 하도 떨어뜨려서 별명이 낙하산이었지.');yield say('haram','……');yield say('geomun','이봐, 뒤! 이야기는 싸우고 나서!');yield setC('gmw');yield mus('battle');}});
  A.on=[['clr_hall',function*(){yield setC('hall');yield say('rua','양쪽 문이 다 열렸어! 햇빛 장치도 켜졌고. …어머, 벽화 좀 봐.');yield say(null,'벽에 두 아이가 그려져 있다. 한 아이가 별을 따면 다른 아이가 그 별을 편지에 붙인다.');yield say('mio','한 명은 얼굴이 없어. 누가 긁어 냈네.');yield wait(.4);yield say('haram','긁힌 폭이… 내 봉투칼이랑 똑같아.');yield say('danpung','야, 하람. 너 지금 얼굴이 하얘.');}],['b1',function*(){yield say('haram','문이 열렸다! 다음 방은 더 크네.')}],['clr_gmn',function*(){yield mus('cave');yield say('geomun','솜씨 좋은데, 신입. 야간조에 자리 하나 비었는데 어때? 아니, 내가 그쪽에 들어가지.');yield say('geomun','그 낙하산 선배한테 빚이 있거든. 첫 근무 날 배에서 떨어진 나를 건져 줬지. 본인도 떨어지는 중이었지만.');yield say('haram','그 선배 이야기 좀 해 줘요. 낙하산 선배.');yield say('geomun','밝은 녀석이었지. 접수대 앞에만 가면 조용해졌지만. 어느 날 안 나오더군. 국장은 “휴가”라고만 했고.');yield say('geomun','열쇠는 저 상자에 있다. 이미 내가 열어 봤지만.');yield joinH('geomun');yield setC('gm');}],['b2',function*(){yield say('mio','빛이 한 바퀴 돌았어. 나도 돌고 싶지 않아.')}]]}}}});
stage('2-3',{w:2,no:'2-5',n:'끝나지 않는 정오',lv:17,pos:[80,24],req:'2-4a',start:['stair',6,24],d:'파라오 모래냥이 멈춰 둔 시간의 한가운데. 그는 누군가를 기다리고 있다.',reward:'blaze',par:270,cg:[4],
 intro:function*(){yield wait(.4);if(w2n()){yield say(null,'옥좌에 남은 모래시계가 거꾸로 돌기 시작했다. 멈춰 있던 그날의 정오가 한 번 더 흐른다.');yield say('geomun','기억 속으로 야간 배달이라. 이번엔 결말을 아니까 마음이 편하군.');return}yield say('geomun','여기부터는 냄새가 달라. 오래된 참치 냄새야.');yield say('haram','왜 시간을 멈췄을까. 나쁜 사람… 고양이일까?')},
 outro:function*(){yield mus('sad');yield bossAt('sphinx','b3',1.24,13,9);yield say('sphinx','그만… 그만하자냥. 짐이 졌다냥.');yield say('haram','왜 해를 멈춘 거예요?');yield say('sphinx','집사가 말했다냥. “해가 지기 전에 돌아올게요.” 해가 지면 집사가 약속을 어긴 게 되지 않냐냥.');yield say('sphinx','삼 년 전에 네가 집사 편지를 가져왔다냥. 무서워서 안 받겠다고 했더니 네가 그랬다냥.');yield say('sphinx','“읽기 싫은 편지는 안 읽어도 돼. 나도 한 통 못 읽었어.” 그러면서 울었다냥.');yield say('haram','……이번엔 제가 읽어 드릴게요.');yield cg(4,['“우리 집 고양이에게. 여행이 조금 길어지고 있어.”','“해가 져도 괜찮아. 밤에는 별을 보렴. 나도 같은 별을 보면서 걷고 있을게.”','삼 년 만에 해가 기울었다. 사막이 천천히 주황색으로 물들었다.']);yield say(null,'멀리 모래밭에서 길고 편안한 하품 소리가 들려왔다. 땅속 시장의 문도 하나둘 열렸다. 누군가 “저 별은 줄이 없어!” 하고 외쳤다.');yield say('mio','꿀꺽이 드디어 자나 봐. 나도 자야지.');yield say('sphinx','……읽으니까 안 무섭다냥. 더 빨리 읽을 걸 그랬다냥.');if(SAVE.cl['2-3a']){yield say('haram','집사님, 저희가 만났어요. 무사하세요. 삼 년 치 짐을 싸고 계세요.');yield say('sphinx','어, 어디서냥!');yield say('geomun','…따뜻한 데서.');yield say('danpung','아주 따뜻한 데서.')}yield snd('star');yield letter(3);yield doit(()=>got([['i_starp','두 번째 별빛 봉인']]));yield say('haram','찾지 말라니. 더 찾고 싶게 써 놨네.');yield say('mio','글씨가 너랑 달라. 예쁘고, 좀 급해.');yield npcAt('nameless',10,12);yield say('nameless','국장에게 물어봐라. 네가 삼 년 동안 어디 있었는지.');yield goneC('nameless');yield say('geomun','야간조의 감으로 말하지. 저 두건, 너랑 걸음걸이가 똑같아.');yield say('haram','……알아요. 저도 봤어요.');yield saveF('w2');},
 areas:{stair:{name:'정오의 회랑',theme:'desert',music:'desert',w:40,h:32,make:A=>{A.o(7,24,4.4,4,'a').p([[7,24],[18,22]],2.4,'b').r(14,16,10,10,'b').p([[23,20],[32,20]],2.4,'a').o(33,20,4.4,4.2,'a').p([[33,20],[33,8]],2,'b').o(32,7,5,3.8,'b').p([[18,16],[18,8]],2,'a').o(17,7,4,3.4,'a');
  A.e('catstatue',14,16).e('catstatue',23,16).e('hourglass',19,20).e('orock',10,21).e('palm',30,17).e('spillar',29,5).e('spillar',35,5).e('altar',34,8).e('bones',30,22);A.r(31,12,5,2,'#').r(33,12,1,2,'b').set(32,12,'#').set(32,13,'#').e('gate',33,12,{f:'s1&s2'}).e('sign',31,15,{txt:'두 개의 해시계가 같은 시각을 가리킬 때. (언제나 정오라서 쉽다고 생각하면 큰일 난다.)'});
  A.e('sun',15,24,{dir:[0,-1]}).e('mirror',15,18,{rot:0}).e('sunT',22,18,{set:'s1'}).e('sun',13,7,{dir:[1,0]}).e('mirror',19,7,{rot:0}).e('block',17,7).e('sunT',19,5,{set:'s2'}).e('chest',14,9,{loot:{gold:300,gem:40}}).e('star',36,20).e('star',20,8,{f:'s2'});A.e('hook',26,14,{lx:0,ly:-1.2}).o(26,12.5,2,1.7,'a').r(25,14,3,1,'w').set(26,14,'a').p([[26,15],[26,19]],1,'a').set(26,15,'w').e('star',26,11).e('memo',27,12,{id:'m8'}).e('chest',25,12,{loot:{item:'crystal',gem:50}});
  en(A,'lizard',[[16,21],[21,23]]);en(A,'scorp',[[20,18]]);en(A,'sandg',[[33,21]]);en(A,'pot',[[35,18],[31,20]]);en(A,'lizard',[[16,8],[18,9]]);en(A,'sandg',[[32,7]]);coins(A,[[4,25],[9,26],[17,25],[23,24],[28,20],[35,22],[33,16],[29,8],[15,6],[18,12]]);
  A.e('warp',32,5,{to:'throne',tx:13,ty:20})}},
 throne:{name:'시간의 옥좌',theme:'tomb',music:'sad',w:28,h:28,make:A=>{A.r(4,4,19,18,'b').r(8,8,11,10,'k').r(12,22,3,3,'b');A.es('spillar',[[5,5],[21,5],[5,20],[21,20]]).e('hourglass',9,4).e('hourglass',18,4).es('catstatue',[[5,12],[21,12]]);en(A,'sphinx',[[13,8]],{g:'sx',wait:'sgo',see:30,keepA:1,arm:'sand'});A.e('sun',5,16,{dir:[1,0],f:'sgo'}).e('mirror',9,16,{rot:0}).e('sun',21,9,{dir:[0,1],f:'sgo'}).e('mirror',21,14,{rot:0});
  A.zone(6,6,15,14,{run:function*(){yield cam(13.5,10,1);yield say(null,'황금 가면을 쓴 거대한 고양이가 모래시계를 등에 지고 앉아 있다.');yield say(null,'“무엄하다냥. 아직 정오다냥. …응? 너냐냥. 또 왔냐냥.”');yield camB();yield say('haram','저를 아세요?');yield say(null,'“편지는 안 받는다냥. 안 받아도 된다고 가르쳐 준 건 너다냥.”');yield say('haram','제가 그런 말을 했다고요? 우체부가?');yield say('geomun','모래로 몸을 굳혔군. 저 거울로 햇빛을 쏘면 부서질 거다.');yield say(null,'“해가 지면 안 된다냥. 절대로… 안 된다냥!”');yield setC('sgo');yield mus('boss');}});A.on=[['clr_sx',function*(){yield wait(1.6);yield setC('fin')}]];A.zone(0,0,28,28,{f:'fin',end:1,now:1})}}}});

// ===== 월드 2 보강: 2-3 꿀꺽이의 모래밭, 2-4 그늘 시장 =====
THEME.shade=Object.assign({},THEME.tomb,{bg:'#0d1030',amb:[84,92,176,.62],scatter:{b:['pebble'],a:['pebble'],g:['cmush']},fly:'#8fe8ff'});
BACK.shade=['k3',.8,'rgba(16,20,80,.45)'];DRESS.shade=['shroomp','lantp','urn','cushp','barrel','crate','sleepb','nightf','cushp','glowcrate'];
// 파라오를 이긴 뒤 처음 하는 경우: 아직 해가 지지 않던 때의 이야기로 들어간다
const w2pre=function*(){if(w2d()&&!w2n()&&!G.hard)yield say(null,'하람은 그날의 이야기를 하나 더 떠올렸다. 파라오를 만나기 전, 해가 아직 지지 않던 때의 이야기다.')};
stage('2-3a',{w:2,no:'2-3',n:'꿀꺽이의 모래밭',lv:15,pos:[27,43.5],req:'2-2',start:['dune',5,24],d:'대상들이 삼 년째 발이 묶인 모래밭. 발소리를 내면 모래 밑에서 무언가 따라온다.',reward:'robe',par:330,
 intro:function*(){yield wait(.4);if(w2n()){yield say('danpung','밤의 사막은 시원하네. 꿀꺽이는 자고 있을까?');yield say(null,'모래 밑에서 “꾸르륵” 하는 소리가 났다. 잘 자고 일어난 배에서 나는 소리다.');yield say('mio','일어났네. 배고프대.');return}
  yield*w2pre();yield say('geomun','신전 뒷길이다. 야간조는 원래 이 길로 다니지. 밤이 없어서 못 다닌 지 삼 년째지만.');yield say('danpung','저기 봐! 짐수레가 잔뜩 서 있어. 길이 막혔나?');yield say('haram','사람들이 다 돌 위에만 올라가 있어. 왜 모래를 안 밟지?')},
 areas:{dune:{name:'꿀꺽이의 모래밭',theme:'desert',nt:'desertN',nm:'lobby',music:'desert',w:62,h:46,make:A=>{
  // 들머리와 대상 야영지(돌바닥)
  A.o(6,24,4.6,4,'b').p([[6,24],[15,23]],2.4,'b').r(13,17,14,13,'b').o(20,23,7.4,6.6,'b');
  A.e('sign',9,22,{txt:()=>w2n()?'조용히! 꿀꺽이가 자는 중. (밤에는 발끝으로 걸을 것. 배고플 때는 예외.)':'모래 위에서 뛰지 말 것. 걷지도 말 것. 되도록 떠 있을 것. — 대상 일동'});
  A.e('camelsit',15,18).e('wagon',23,18).e('stent',14,26).e('fruitst',23,27).e('camp',19,22).e('carpets',17,18).e('pots',25,24).e('altar',21,28).e('palm',13,22).e('well',18,26);
  // 북쪽 모래밭
  A.p([[19,17],[19,14]],2.4,'b').r(12,4,17,11,'a').r(17,13,5,2,'b').r(13,2,5,3,'b').r(23,10,3,3,'s').r(15,8,3,3,'s').r(20,6,3,3,'s').r(26,5,2,3,'b').r(12,11,3,3,'s');
  A.e('worm',12,4,{w:17,h:11,set:'wa',need:1,f:'met'}).e('bombplant',21,13).e('pot',14,3,{pid:'ca',n:'parcels',clue:'자개 상자다. 딸랑딸랑 소리가 난다. 뚜껑에 작은 종이 그려져 있다.'}).e('star',27,6).e('chest',16,2,{loot:{gold:260,gem:30}});
  // 남쪽 모래밭
  A.p([[19,29],[19,33]],2.4,'b').r(10,32,18,11,'a').r(17,32,5,2,'b').r(23,41,5,3,'b').r(13,35,3,3,'s').r(20,37,3,3,'s').r(16,40,3,3,'s').r(25,36,3,3,'s').r(10,40,2,3,'b');
  A.e('worm',10,32,{w:18,h:11,set:'wb',need:1,f:'met'}).e('bombplant',17,33).e('pot',26,42,{pid:'cb',n:'sackL',clue:'묵직한 자루다. 고소한 냄새가 난다. “볶은 콩. 뛰지 말 것. 튀어 나감.”'}).e('star',10,41).e('boat',14,38);
  // 동쪽 모래밭
  A.p([[26,23],[31,23]],2.4,'b').r(30,14,15,17,'a').r(29,22,3,3,'b').r(40,11,5,4,'b').r(34,19,3,3,'s').r(38,24,3,3,'s').r(33,27,3,3,'s').r(41,18,3,3,'s').r(37,15,3,3,'s').r(43,26,3,4,'b');
  A.e('worm',30,14,{w:15,h:17,set:'wc',need:2,f:'met'}).e('bombplant',30,24).e('pot',42,12,{pid:'cc',n:'scrolls',clue:'둘둘 말린 천이다. 펼쳐 보니 밤하늘이 수놓여 있다. 별자리 하나가 비었다.'}).e('chest',44,12,{loot:{gold:320,item:'neck'}});
  // 마지막 큰 모래밭
  A.e('gate',46,27,{f:'dv_ca&dv_cb&dv_cc',ax:'x',fh:2}).r(46,27,2,2,'b').r(48,18,13,18,'a').r(47,26,3,4,'b').r(52,23,3,3,'s').r(57,27,3,3,'s').r(53,31,3,3,'s').r(56,21,3,3,'s').r(52,14,6,5,'b').r(49,34,3,2,'b');
  A.e('worm',48,18,{w:13,h:18,set:'wz',need:3,f:'dv_ca&dv_cb&dv_cc'}).e('bombplant',48,29).e('bombplant',50,34).e('altar',48,26).e('star',59,34).e('warp',55,15,{f:'fin',end:1}).e('obelisk',52,14).e('palm',57,14);
  // 숨은 길
  A.secret(10,19,3,1,'b').o(8.5,16.5,2.4,2.2,'b').r(9,18,2,1,'b').e('memo',8,16,{id:'m13'}).e('chest',7,17,{big:1,loot:{gold:420,item:'crystal'}}).e('stamp',9,15);
  // 상인들
  A.e('npc',20,20,{s:'rabbit',id:'ra',talk:()=>(function*(){if(w2n()){yield say('rabbit','밤 장사가 이렇게 잘될 줄이야. 꿀꺽이도 단골이 됐어. 폭탄 세 개, 외상으로.');return}yield say('rabbit','짐이 있어야 떠나고, 떠나야 팔고, 팔아야 당근을 사지. 삼 년째 당근 한 뿌리로 버티고 있어.')})()});
  A.e('npc',16,21,{s:'camelb',id:'mA',want:'ca',talk:()=>(function*(){if(getF('dv_ca')){yield say(e_('mA'),'딸랑딸랑. 음, 이 소리야. 이게 있어야 우리 식구들이 줄을 맞춰 걷거든.');return}yield say(e_('mA'),'내 방울 상자! 북쪽 모래밭을 건너다가 두고 뛰었어. 땅이 입을 벌리는 걸 봤다고!')})(),ok:function*(){yield say(e_('mA'),'오오, 방울 상자! 소리가 그대로야!');yield say(e_('mA'),'이건 삯이야. …노래로 갚아도 된다고? 그런 말을 하는 손님은 삼 년 만이네.');yield doit(()=>{SAVE.gold+=150;got([['i_gold','골드 150']])})},no:'이건 내 짐이 아니야. 내 건 흔들면 소리가 나.'});
  A.e('npc',23,22,{s:'lizw',id:'mB',want:'cc',talk:()=>(function*(){if(getF('dv_cc')){yield say(e_('mB'),'이 천은 해가 지면 완성할 거예요. 마지막 별자리는 직접 보고 수놓아야 하거든요.');return}yield say(e_('mB'),'밤하늘을 수놓은 천이에요. 동쪽 모래밭 끝에 있어요. 거긴 두 번은 먹여야 조용해지더라고요.')})(),ok:function*(){yield say(e_('mB'),'제 밤하늘! 구겨지지도 않았네요.');yield say(e_('mB'),'다 만들면 눈가리개도 하나 만들까 해요. 아주아주 큰 걸로. 누구 건지는… 아직 비밀이에요.');yield doit(()=>{SAVE.gem+=40;got([['i_gem','보석 40']])})},no:'제 짐은 둘둘 말린 천이에요.'});
  A.e('npc',17,24,{s:'camelk',id:'mC',want:'cb',talk:()=>(function*(){if(getF('dv_cb')){yield say(e_('mC'),'아작아작. 형도 하나 먹을래? 한 개만이야.');return}yield say(e_('mC'),'내 간식 자루… 남쪽 모래밭에 있어. 꿀꺽이가 먹었으면 어떡하지? 걔 콩 먹으면 방귀 뀐단 말이야.')})(),ok:function*(){yield say(e_('mC'),'콩이다! 우체부 형 최고!');yield say(e_('mC'),'나 크면 우체부 할래. 콩만 배달하는 우체부!')},no:'그거 말고! 고소한 냄새 나는 거!'});
  en(A,'shark',[[15,12],[24,8]]);en(A,'mcat',[[22,35]]);en(A,'shark',[[14,40],[24,39]]);en(A,'sandg',[[38,20]]);en(A,'shark',[[35,17],[41,23]]);en(A,'lbat',[[36,28]]);
  en(A,'sandg',[[54,17]],{g:'ze',wait:'zee'});en(A,'gmask',[[53,16],[57,16]],{g:'ze',wait:'zee'});
  coins(A,[[4,26],[13,28],[25,18],[16,5],[24,4],[28,11],[12,34],[21,40],[27,33],[32,16],[36,21],[44,20],[40,28],[50,20],[60,24],[50,31]]);
  A.zone(14,18,11,11,{run:function*(){if(w2n()){yield say('rabbit','어이, 하늘 우체국! 마침 잘 왔어. 짐을 또 두고 왔지 뭐야.');yield say('danpung','또?!');yield say('rabbit','꿀꺽이가 놀자고 쫓아오는데 어떡해. 배를 채워 주면 다시 잘 거야.');yield setC('met');return}
   yield cam(19.5,21,.6);yield say('rabbit','거기 서! 모래 밟지 마! …휴. 하늘 우체국이잖아. 여기까지 걸어왔어?');yield say('haram','당근 씨! 상점은 로비에 있는 거 아니었어요?');yield say('rabbit','그건 분점이지. 본점은 이 수레들이야. 삼 년째 여기 서 있어.');yield camB();
   yield say(e_('mA'),'땅 밑에 꿀꺽이가 있거든. 옛날에는 얌전했어. 낮에는 우리가 지나가고, 밤에는 걔가 돌아다니고.');yield say('mio','…밤이 없어졌네.');yield say(e_('mA'),'그렇지! 해가 안 지니까 밤을 기다리다 잠을 못 잔 거야. 삼 년을!');yield say('mio','삼 년을 못 잤다고? 세상에서 제일 불쌍한 애잖아.');
   yield say('rabbit','눈 밑이 시커메져서는 발소리만 나면 달려들어. 짐도 다 버리고 뛰었지. 저기 모래밭 너머에 짐 세 개가 그대로 있어.');yield say('haram','주인 있는 짐이 길에 서 있으면 안 되죠. 배달할게요.');yield say('tongtong','작전 제안. 폭탄. 심지 소리. 꿀꺽이. 먹이로 착각. 확률. 높음. 통.');yield say('geomun','폭탄을 먹인다고? …야간조에 넣어 주고 싶은 발상이군.');yield setC('met')}});
  A.on=[['wa',function*(){yield say('mio','삼켰다. 배 속에서 뻥 했는데 트림만 하네. 튼튼하다.');yield say('haram','조용할 때 얼른 건너자!')}],
   ['dv_ca&dv_cb&dv_cc',function*(){yield say('rabbit','짐이 다 모였어! 동쪽 문을 열어 줄게. 저 너머가 파라오의 땅이야.');yield say('rabbit','아, 그리고 삼 년 전에도 너랑 똑같은 목도리를 두른 애를 태워 줬어. 흰 머리 검객이랑 둘이.');yield say('haram','…삯은 냈나요?');yield say('rabbit','노래로 냈지. 두 곡. 네가 다 불렀어. 검객은 끝까지 입을 안 열었고.');yield say('danpung','그 노래 좀 들어 보고 싶다.');yield say('rabbit','음정은 묻지 마. 낙타가 울었어.')}],
   ['wz',function*(){yield wait(.5);yield mus('sad');yield cam(54,26,.8);yield quake(8);yield say(null,'모래가 천천히 부풀어 오르더니, 커다란 하품 소리가 사막을 울렸다.');yield say('worm','꾸우우……암.');yield camB();yield say('mio','배부르고, 따뜻하고. 이제 어두워지기만 하면 되는데.');yield say('rua','어둡게만 하면 되는 거야? 그럼 내 무대 막을 덮어 주자! 두꺼워서 빛이 하나도 안 들어와.');yield say(null,'모두가 모래 언덕 위로 무대 막을 끌어다 덮었다. 재단사가 별 하나를 수놓은 커다란 눈가리개를 안고 뛰어왔다.');yield doit(()=>{const e=G.ents.find(q=>q.k=='worm'&&q.set=='wz');if(e)e.slp=1});yield say(null,'잠시 뒤 코 고는 소리가 들렸다.');yield say('mio','잘 자. 부럽다.');yield say('haram','해가 지면 진짜 밤을 배달해 줄게. 조금만 기다려.');yield say('geomun','감동적인데 미안하지만, 코 고는 소리에 신전 파수꾼이 깼다.');yield setC('zee');yield mus('battle')}],
   ['clr_ze',function*(){yield mus('desert');yield say('haram','이제 정말 조용하다. 저 별 발판으로 가자.');yield setC('fin')}]]}}}});
stage('2-4a',{w:2,no:'2-4',n:'그늘 시장',lv:16,pos:[57,34.5],req:'2-3a',start:['shade',25,41],d:'해를 피해 땅속으로 내려간 사람들의 시장. 천장에 종이별이 가득하고, 하나가 비어 있다.',reward:'lanst',par:360,
 intro:function*(){yield wait(.4);if(w2n()){yield say('rua','여긴 아직도 북적거리네. 이제 위에도 밤이 있는데.');yield say('haram','정들었나 봐요. 내려온 김에 고양이들 잘 있나 보고 가요.');return}yield*w2pre();yield say('danpung','시원하다! 땅속에 이런 데가 있었어?');yield say('mio','어두워. 조용해. 이불도 있어. 나 여기 살래.');yield say('tongtong','조도. 낮음. 습도. 적당. 미오의. 이주 희망. 여섯 번째. 통.')},
 areas:{shade:{name:'그늘 시장',theme:'shade',music:'lobby',w:52,h:46,pen:[28,18,5,4],lit:[150,158,236,.34],make:A=>{
  A.r(23,37,5,6,'b').r(24,31,3,6,'b').r(17,18,16,13,'b').r(21,22,7,6,'k');
  // 서쪽: 모래 다리(원래 켜져 있음), 동쪽: 뒤집으면 나타남
  A.r(11,19,6,9,'x').r(3,17,8,13,'b').r(33,19,6,9,'x').r(39,17,9,13,'b');
  A.e('tbr',11,23,{fw:6,fh:2,f:'!flip'}).e('tbr',33,23,{fw:6,fh:2,f:'flip'});
  A.e('lever',20,29,{set:'flip'}).e('flipper',19,30).e('sign',22,30,{txt:'뒤집개. 모래는 늘 한쪽에만 있다. 다른 쪽이 부러우면 당겨 볼 것. 다리 위에서 졸지 말 것.'});
  // 남서 항아리 창고, 남동 창고
  A.p([[18,30],[14,35]],2.4,'b').r(7,33,10,8,'b').p([[31,30],[36,35]],2.4,'b').r(34,33,11,8,'b');
  // 북쪽 비밀 통로와 별등 방
  A.r(24,14,3,4,'b').e('gate',24,16,{f:'k1&k2&k3&k4&k5',fw:3}).r(17,5,17,9,'b').r(24,2,3,3,'b').e('gate',24,4,{f:'clr_gd',fw:3}).r(20,-1,11,4,'b').r(20,0,11,3,'b');
  // 울타리
  A.es('lowf',[[28,22],[29,22],[30,22],[31,22],[32,22]]).e('cushp',30,18).e('fishp',32,19).e('rug',29,19,{flat:1,solid:false,s:.62});
  // 시장 풍경
  A.e('stallp',17,18).e('fruitst',22,18).e('teatab',25,24).e('wellg',18,26).e('shroomp',17,22).e('lantp',20,21).e('lantp',28,28).e('lamp',22,38).e('lamp',28,38).e('starline',30,29).e('altar',26,38).e('moonl',17,29).e('nightf',32,29).e('rockhouse',4,17,{ko:-.3}).e('lantp',9,20).e('lantp',9,27).e('bunk',4,27).e('jarshelf',40,17).e('lantp',40,21).e('lantp',46,28).e('telesc',45,19).e('glowcrate',42,28);
  // 물건
  A.e('chest',5,22,{loot:{gold:300,gem:30}}).e('star',3,29).e('star',47,18).e('chest',46,24,{big:1,loot:{gold:420,item:'ringg'}}).e('chest',43,39,{need:'clr_se',loot:{gold:260,gem:50}});
  A.e('item',42,20,{set:'lstar',ic:'i_starp',nm:'아직 이름 없는 종이별'});
  A.es('pot',[[8,34,{n:'potc'}],[9,34,{n:'potc'}],[12,33,{n:'potc'}],[15,37,{n:'potc'}],[14,40],[8,39,{n:'potc'}],[10,40]]);
  A.secret(5,36,2,1,'b').o(3,36.5,2,2.2,'b').e('star',2,37).e('memo',3,35,{id:'m14'}).e('stamp',3,38);
  A.e('hook',47,34,{lx:.6,ly:1.2}).r(45,33,2,8,'x').r(47,33,4,5,'b').e('chest',49,36,{loot:{item:'cres',gem:60,gold:200}}).e('stamp',49,34);
  // 사람들
  A.e('npc',24,20,{s:'golem',id:'chief',sc:.92,talk:()=>(function*(){const c=e_('chief');if(getF('lstar')&&!getF('lit')&&getF('clr_gd')){yield say(c,'그 별, 찾았구나. 통로 끝 방의 천장이 그 별 자리란다.');return}if(w2n()){yield say(c,'위에 진짜 별이 떴다더구나. 나는 여기 별이 더 좋다. 하나하나 누가 달았는지 아니까.');return}if(getF('k1&k2&k3&k4&k5'.split('&')[0])&&hasF('k1&k2&k3&k4&k5')){yield say(c,'고양이들이 통로를 열었다. 조심하거라. 안쪽 파수꾼은 나처럼 얌전하지 않단다.');return}yield say(c,'고양이는 쫓아가면 달아난단다. 울타리는 열어 두었다만, 제 발로 들어갈 녀석들이 아니지.');yield say(c,'다리가 끊겨 있거든 남쪽 모래시계에게 물어보거라. 그 녀석 기분이 거꾸로 선 게지.')})()});
  A.e('npc',19,24,{s:'lizw',id:'sA',talk:()=>(function*(){const n=e_('sA');yield say(n,w2n()?'위층 손님이 늘었어요! “지하의 정취”가 유행이라나요. 우리는 그냥 살았던 건데.':'해를 가리는 양산을 팔아요. 여긴 해가 없는데 왜 파냐고요? …습관이 무서운 거예요.')})()});
  A.e('npc',29,25,{s:'fennec',id:'sB',talk:()=>(function*(){const n=e_('sB');if(w2n()){yield say(n,'나 진짜 별 봤어! 안 떨어지더라! 줄로 매단 것도 아닌데!');return}yield say(n,'나 여기서 태어났어. 별은 다 종이로 만드는 거 맞지?');yield say('haram','…진짜 별도 있어. 아주 높은 데.');yield say(n,'거짓말. 그렇게 높으면 누가 달아?')})()});
  A.e('npc',7,24,{s:'moleo',id:'sC',talk:()=>(function*(){const n=e_('sC');yield say(n,w2n()?'침대가 남아돌아요. 다들 옥상에서 잔대요. 별 보면서.':'쉿. 밤 만드는 방이에요. 불을 끄고 이불을 덮으면 그게 밤이죠. 한 번에 동전 두 닢.');if(!w2n())yield say('mio','동전 두 닢. 싸다.')})()});
  A.e('npc',43,23,{s:'digger',id:'sD',talk:()=>(function*(){if(w2n()){yield say('digger','이 마을을 판 게 나야. 처음엔 우물을 팠는데 시장이 나왔지.');return}yield say('digger','어이, 거기 종이별 못 봤나? 삼 년 전 꼬마들이 달다 만 별인데, 내가 잘 둔다고 뒀다가 어디 뒀는지 잊었어.');yield say('haram','꼬마들이요?');yield say('digger','주황 목도리랑 흰 머리. 별을 백 개나 접어서 달아 주고 갔지. 하나는 이름을 못 정했다고 남겨 두고.')})()});
  // 시종 고양이 다섯
  A.e('kitty',22,28,{set:'k1',f:'met'}).e('kitty',6,20,{set:'k2'}).e('kitty',44,26,{set:'k3'}).e('kitty',12,37,{set:'k4',f:'kp'}).e('kitty',41,37,{set:'k5',f:'clr_se'});
  A.e('npc',12,36,{s:'jarg',id:'kpot',pr:'bigpot',shk:1,f:'!kp',talk:()=>(function*(){const e=e_('kpot');yield say(null,'커다란 항아리에서 가르랑거리는 소리가 난다.');yield doit(()=>{part(e.x+.5,e.y+.5,.5,['#c08a5a','#8a5a3a','#e0b080'],16,3,7);sfx('heavy')});yield setC('kp');yield say('geomun','항아리에 숨는 솜씨가 제법이군. 선배로서 인정한다.')})()});
  en(A,'lbat',[[9,37],[14,35]]);en(A,'mcat',[[6,26]],{lv:0});en(A,'gmask',[[41,26],[45,22]]);
  en(A,'mcat',[[37,36],[41,38]],{g:'se'});en(A,'gmask',[[43,35]],{g:'se'});en(A,'lbat',[[39,34]],{g:'se'});
  en(A,'sandg',[[22,8]],{g:'gd',wait:'gdw',elite:'shield'});en(A,'lbat',[[19,7],[31,7]],{g:'gd',wait:'gdw'});en(A,'gmask',[[20,11],[29,11]],{g:'gd',wait:'gdw'});en(A,'sandg',[[28,8]],{g:'gd',wait:'gdw'});
  coins(A,[[23,42],[27,40],[22,20],[31,27],[21,25],[4,25],[9,18],[13,23],[35,24],[40,29],[47,21],[8,36],[15,34],[35,39],[44,37],[18,12],[32,6]]);
  A.zone(20,18,8,12,{run:function*(){if(w2n()){yield say(e_('chief'),'오, 별 달아 준 우체부. 마침 잘 왔다. 고양이들이 또 흩어졌단다.');yield say('danpung','이쯤 되면 일부러 그러는 거지?');yield setC('met');return}
   yield cam(24.5,20.5,.6);yield say(e_('chief'),'어서 오너라. 그늘 시장이다. 나는 터줏돌. 이 자리에 너무 오래 앉아 있었더니 촌장이 됐단다.');yield say('danpung','골렘이 말을 해!');yield say(e_('chief'),'위에서 뛰어다니는 애들은 젊어서 그렇다.');yield camB();
   yield say('haram','왜 다들 땅속에 살아요?');yield say(e_('chief'),'해가 안 지니 잠을 잘 수가 있어야지. 하나둘 내려와서 불을 끄고 누웠다. 그러다 보니 시장이 됐고.');yield say(e_('chief'),'천장을 보거라. 저 종이별들 말이다.');yield wait(.3);yield say(null,'어둠 속에 종이별 아흔아홉 개가 희미하게 빛나고 있다. 한 자리만 비어 있다.');
   yield say('haram','우리는 파라오를 만나러 가는 길이에요. 편지를 전해야 해서요.');yield say(e_('chief'),'옥좌로 가는 비밀 통로가 있긴 하다. 파라오의 시종 고양이들만 여는 법을 알지.');yield say(e_('chief'),'다섯 마리가 도망쳐 와서 숨어 지낸단다. 주인이 밤마다, 아니 낮마다 운다고. 듣고 있기 힘들었다더구나.');yield say('mio','고양이 다섯 마리를 모으면 된다는 거지. 누워서 할 수 있는 일은 아니네.');yield say(e_('chief'),'저 울타리로 몰아 주면 내가 잘 말해 보마.');yield setC('met')}});
  A.zone(20,6,11,7,{f:'k1&k2&k3&k4&k5',run:function*(){yield say(null,'벽에 기대 있던 돌무더기가 몸을 일으켰다.');yield say('geomun','얌전하지 않은 쪽이 나왔군.');yield setC('gdw');yield mus('battle')}});
  A.zone(21,0,9,3,{f:'clr_gd',run:function*(){
   if(!getF('lstar')){yield say(null,'천장 한가운데에 빈 갈고리가 하나 달려 있다. 종이별이 있어야 할 자리 같다.');yield say('haram','동쪽 책장 근처를 찾아보자. 다리는 뒤집개로 바꿀 수 있었지.');yield doit(()=>{delete G.run.st['z:shade2']});return}
   yield mus('sad');yield say(null,'빈 갈고리 아래에 낡은 의자가 놓여 있다. 의자 등받이에 봉투칼로 새긴 글씨가 있다. “다음에 와서 달게요.”');yield say('haram','…왔어요.');yield say('danpung','이름을 붙여야 한다며. 뭐라고 할 거야?');yield wait(.4);yield say('haram','“밤”이요. 여기 있는 모두가 기다린 거니까.');yield snd('star');yield doit(()=>{fx('pillar',L().x,L().y,{s:360,d:1});G.flash=.2});yield setC('lit');yield say(null,'백 번째 종이별에 불이 들어왔다. 별빛이 이어지며 그늘 시장이 새벽처럼 밝아졌다.');
   if(w2n()){yield say('mio','몇 번을 봐도 예쁘네. 졸린데 눈을 못 감겠어.');yield setC('fin');return}
   yield say('mio','눈을 감아도 보여. 근데 잠은 잘 오겠다. 좋은 별이야.');yield say('rua','삼 년 전의 너, 꽤 괜찮은 애였나 봐.');yield say('haram','그런데 왜 아무것도 기억이 안 날까. 이렇게 좋은 날이었는데.');yield wait(.3);yield say('geomun','고양이가 벽을 긁는다. 통로가 열렸어. 저 끝이 옥좌다.');yield setC('fin')}});
  A.on=[['k1',function*(){yield say('danpung','한 마리 들어갔다! 쫓지 말고 살살 몰면 되는구나.')}],
   ['k1&k2&k3&k4&k5',function*(){yield wait(.5);yield say(null,'고양이 다섯 마리가 나란히 앉아 터줏돌을 올려다본다.');yield say(e_('chief'),'이 아이들이 네 주인에게 편지를 전하러 간단다. 문을 열어 주겠니?');yield say(null,'“냐옹.” 제일 작은 고양이가 벽의 돌 하나를 꾹 눌렀다.');yield snd('open');yield say('haram','고마워. 너희 주인, 꼭 웃게 만들어 볼게.')}],
   ['clr_se',function*(){yield say('mio','상자 뒤에서 꼬리가 보여. 숨은 거 맞아, 저거?')}],
   ['clr_gd',function*(){yield mus('lobby');yield say('tongtong','파수꾼. 정지 확인. 전방. 별등의 방. 통.')}],
   ['lstar',function*(){yield say('haram','종이별이다. 접힌 자국이 꼼꼼해. …내가 접은 것 같아.')}]];
  A.e('warp',22,1,{f:'fin',end:1})}}}});
WORLD[2].st=['2-1','2-2','2-3a','2-4a','2-3'];

// ===== 월드 3: 돌아온 편지 마을 =====
Object.assign(WORLD,{3:{n:'돌아온 편지 마을',bg:'map3',st:[]},4:{n:'고요한 우체국',bg:'map4',st:[]}});
const RST=(A,x,y)=>A.e('lever',x,y,{rst:1,num:'처음으로'});
// ---------- 3-1 ----------
stage('3-1',{w:3,n:'눈 내리는 반송 마을',lv:16,pos:[21.2,75.7],req:'2-3',par:240,start:['vil',6,33],d:'주인을 못 찾은 편지가 눈처럼 쌓이는 마을. 모두가 하람의 얼굴을 알고 있다.',reward:'fur',
 hint:()=>(function*(){yield say(null,'삼 년 전. 두 번째 하람은 이 마을에서 잠깐 혼자였다. 백설이 먼저 고개로 떠난 뒤였다.')})(),
 intro:function*(){yield wait(.4);yield say(null,'떠나기 전, 하늘 우체국 선착장.');yield npcAt('postm',9,32);yield say('haram','국장님. 저 삼 년 동안 어디 있었어요?');yield emo('postm','…');yield say('postm','……배 시간 늦겠네. 반송 마을은 해가 짧아.');yield say('haram','영수증도, 통통의 기록도, 사막 사람들도 전부 저를 알아요. 저만 저를 몰라요.');yield say('postm','하람 군. 나는 약속을 한 게 있네. 말할 수 없다는 약속을.');yield say('haram','누구랑요?');yield say('postm','……자네랑.');yield goneC('postm');yield wait(.4);yield say(null,'배는 이번에도 추락했다. 눈밭이라 덜 아팠다.');yield say('danpung','여기가 반송 마을이야. 주인 못 찾은 편지는 다 여기로 온대.');yield say('haram','단풍, 여기 와 본 적 있어?');yield say('danpung','아니. …오고 싶었던 적은 있어.')},
 areas:{vil:{name:'눈 내리는 반송 마을',theme:'snow',music:'snow',w:50,h:42,make:A=>{
  A.o(6,33,4.8,4.2,'n').p([[6,33],[18,28]],2,'r').r(13,21,15,12,'r').p([[20,22],[20,14]],2,'r').o(20,11,7,4.8,'n').o(20,11,5.4,3.6,'i').p([[27,27],[38,27]],2,'r').o(39,27,5,4.6,'n').p([[26,10],[34,10]],2,'n').o(38,10,6.4,5.6,'n').o(38,10,4.2,3.6,'r');
  A.e('prop',3,29,{n:'shipw',fw:3,fh:2,solid:true}).e('letters',9,36).e('snlamp',12,30).e('sign',11,32,{txt:'반송 마을. 받는 이를 못 찾은 편지는 여기서 주인을 기다립니다. 기다리다 눈이 되기도 합니다.'});
  A.e('cabin',14,20,{ko:-.3}).e('cabin',22,20,{ko:-.3}).e('igloo',13,30).e('snmail',19,25).e('sncamp',21,27).e('snlamp',18,29).e('snlamp',26,22).e('letters',25,31).e('snowman',16,31).e('dsled',23,24);
  A.e('npc',18,23,{s:'snowp',mark:()=>getF('met')?null:'!',talk:()=>(function*(){if(!getF('met')){yield say('snowp','어서 와! 반송 마을 우체부야. 겨울 한정 정규직이지.');yield say('snowp','어? 그 목도리… 거절 도장 꼬마 아니냐!');yield say('haram','거절 도장이요?');yield say('snowp','삼 년 전에 국장실로 뛰어들어 갔잖아. 편지에 “수취 거절”을 찍고. 그날부터 눈이 안 그쳤어.');yield say('haram','제가… 편지를 거절했다고요? 우체부가요?');yield say('snowp','그러게 말이다. 자세한 건 반송국장님이 아셔. 북쪽 연못 건너편으로 가 봐. 얼음이 미끄러우니까 조심하고!');yield setC('met')}else yield say('snowp','반송국장님은 말이 안 통해. 규정집으로 말하거든. 엉덩이로 밀고 들어오기도 하고.')})()}).e('npc',24,29,{s:'husky',talk:['멍! (꼬리를 흔든다. 목줄이 끊어져 있다.)','멍… (남쪽 하늘을 한참 바라본다.)']}).e('npc',15,26,{s:'fisher',talk:['단풍잎처럼 빨간 여우가 열흘이 멀다 하고 편지를 부치러 왔었지. 이사 간 집이라고 번번이 돌아왔고.','요즘은 호수에서 안 나와. 얼음에 갇힌 게 아니면 좋겠는데.']});
  A.e('gate',20,18,{f:'met'}).set(19,18,'#').set(21,18,'#').set(19,19,'#').set(21,19,'#').r(17,18,2,1,'#').r(22,18,3,1,'#').set(20,18,'r').set(20,19,'r').set(20,17,'r').set(21,17,'#').set(19,17,'#');
  A.e('altar',31,8).e('snowl',33,13).e('snowl',43,6).e('icicle',44,13);
  A.e('chest',42,29,{loot:{gold:500,gem:40}}).e('star',36,30).e('crack',43,25).set(43,25,'n').o(46,24,1.7,1.7,'n').e('star',46,24).e('stamp',47,25);
  A.secret(11,10,3,1,'n').o(9,10,2.6,2.4,'n').e('star',8,9).e('memo',9,11,{id:'m9'}).e('chest',8,11,{big:1,loot:{gold:600,item:'seal'}});
  A.e('snfence',36,23).e('snfence',41,23).e('letters',38,31);
  en(A,'hare',[[38,25],[41,28]]);en(A,'frozen',[[37,29]]);en(A,'hedge',[[40,26]]);
  en(A,'hedge',[[18,10],[23,12]],{g:'po'});en(A,'frozen',[[21,8]],{g:'po'});en(A,'hare',[[25,10]],{g:'po',elite:'swift'});
  en(A,'baekf',[[41,9]],{g:'bs',wait:'bgo',see:30,keepA:1});
  coins(A,[[4,35],[15,29],[26,30],[20,20],[17,12],[24,9],[29,10],[36,27],[40,30],[41,25],[35,8],[41,13]]);
  A.zone(34,6,8,9,{run:function*(){yield mus('sad');yield cam(41,9.5,.9);yield say(null,'눈밭 한가운데, 칼을 찬 검객이 등을 돌리고 서 있다.');yield say(null,'“발소리가 가볍네. 짐을 다 버리고 온 사람처럼.”');yield camB();yield say('haram','저기요, 혹시 저를 아세요?');yield say(null,'“……안다고 하면, 네가 뭐라고 할지도 알아. 두 번 들었으니까.”');yield say(null,'“약속을 잊은 얼굴로 잘도 왔네. 하람.”');yield say('danpung','잠깐, 칼을 왜 뽑아!');yield say(null,'“말로는 안 믿어. 네 칼이 기억하는지 볼 거야.”');yield setC('bgo');yield mus('duel')}});
  A.on=[['clr_bs',function*(){yield mus('sad');yield wait(1);yield doit(()=>{const p=G.bxy;G.ents.push({k:'npc',s:'baekseol',x:p[0],y:p[1],i:950,solid:false,flip:true})});yield say('baekseol','…칼은 그대로네. 나한테 배운 버릇도.');yield say('haram','당신한테 배웠다고요?');yield say('baekseol','기억 안 나면 됐어. 늘 그랬으니까.');yield say('haram','알려 줘요. 제가 무슨 약속을 했어요?');yield wait(.4);yield say('baekseol','“이번에는 잊지 않을게.”');yield say('baekseol','그렇게 말하고, 다음 날 네가 뭐라고 했는지 알아? “처음 뵙겠습니다.”');yield say('haram','……');yield say('baekseol','반송국에 가고 싶으면 마음대로 해. 나는 두 번은 못 봐.');yield goneC('baekseol');yield say('mio','손이 떨리던데. 저 사람.');yield say('haram','…쫓아가야 해. 사과를 하든, 화를 내든. 기억이 나야 뭐든 하지.');yield setC('done')}]];A.e('warp',38,6,{f:'done',end:1})}}}});
// ---------- 3-2 ----------
stage('3-2',{w:3,n:'얼어붙은 호수',lv:17,pos:[35.8,62.9],req:'3-1',par:300,cg:[5],start:['lake',5,36],d:'얼음 아래에서 누가 웃는 소리가 들린다. 단풍은 아까부터 말이 없다.',reward:'snowbow',
 intro:function*(){yield wait(.4);yield say('danpung','…있잖아. 내가 소포를 왜 열어 보는지 궁금하지?');yield say('haram','양말을 좋아하나 했지.');yield say('danpung','엄마가 편지 부친다고 했거든. 배달 여우라서 멀리 다녔어. 내가 이사 간 줄 모르고 옛날 집으로 보냈을 거야.');yield say('danpung','혹시 섞여 있나 해서. 십 년 동안 소포를 백여섯 개 열었어. 양말이 제일 많더라.');yield say('haram','…같이 찾자. 나 우체부잖아.');yield say(null,'얼음 위에서는 몸도 돌도 멈추지 않는다. 돌은 무언가에 닿을 때까지 미끄러진다.')},
 areas:{lake:{name:'얼어붙은 호수',theme:'snow',music:'snow',w:50,h:46,make:A=>{
  A.o(5,36,4.2,4,'n').p([[5,36],[13,35]],2,'n').r(12,30,12,9,'n').r(14,32,8,5,'i').p([[23,34],[30,34]],2,'n').r(29,28,13,12,'n').r(31,30,9,8,'i').p([[35,29],[35,22]],2,'n').o(35,18,7,5.6,'n').o(35,18,5.4,4.2,'i').p([[29,18],[20,18]],2,'n').o(14,17,7.4,6.6,'n').o(14,17,5.8,5,'i').p([[14,12],[14,6]],2,'n').o(14,5,5,3.4,'n');
  A.e('letters',2,33).e('snlamp',9,33).e('sign',10,37,{txt:'얼음은 말리는 법을 모른다. 말려 줄 것이 따로 있어야 한다. 돌을 잃어버렸으면 종 달린 손잡이를 당길 것.'});
  // 방 1: 한 번에 밀기
  A.e('block',15,34).e('plate',22,34,{set:'p1',who:'block'}).e('gate',26,34,{f:'p1',ax:'x'}).r(26,30,1,4,'#').r(26,35,1,4,'#').set(26,34,'n').set(26,33,'#');RST(A,13,31);
  // 방 2: 멈출 돌 먼저
  A.e('block',32,33).e('block',36,31).e('snrock',36,34).e('plate',35,33,{set:'p2',who:'block'}).e('icicle',39,37);RST(A,30,29);
  A.e('gate',35,26,{f:'p2'}).r(31,26,4,1,'#').r(36,26,4,1,'#').set(35,26,'n').set(34,26,'#');
  A.e('chest',40,38,{loot:{gold:450,gem:40}}).e('star',30,38);
  // 연못: 얼음 아래의 기억
  A.e('sncamp',30,21).e('altar',40,21).e('snowl',35,12);
  // 얼음집: 불씨로 녹이기
  A.e('icew',21,18,{ax:'x'}).e('icew',21,17,{ax:'x'}).r(21,14,1,3,'#').r(21,19,1,4,'#').e('braz',32,15,{lit:1});
  A.e('igloo',12,4,{ko:-.2}).e('sncamp',17,5).e('snlamp',10,7).e('icew',14,9).set(14,9,'n').set(13,9,'#').set(15,9,'#').set(13,8,'#').set(15,8,'#').set(13,10,'#').set(15,10,'#').set(14,8,'n').set(14,10,'n');
  A.e('npc',15,5,{s:'foxma',f:'!momgo'}).e('letters',16,3);
  A.e('star',8,17).e('chest',19,21,{loot:{gold:500,item:'ringg'}});
  A.secret(41,17,2,1,'n').o(45,17,2.4,2.4,'n').e('star',46,16).e('memo',45,18,{id:'m10'}).e('chest',46,18,{big:1,loot:{gold:600,gem:80}});
  en(A,'hedge',[[18,31],[17,37]]);en(A,'frozen',[[33,38],[39,31]]);en(A,'hare',[[37,38]]);
  en(A,'hedge',[[33,17],[37,20]],{g:'pd'});en(A,'frozen',[[38,16]],{g:'pd'});en(A,'yeti',[[34,20]],{g:'pd',slow:1});
  en(A,'hare',[[11,15],[17,19]],{g:'ig'});en(A,'yeti',[[14,17]],{g:'ig',elite:'shield'});en(A,'hedge',[[11,19]],{g:'ig'});
  coins(A,[[3,38],[8,36],[13,37],[22,31],[28,34],[31,39],[41,30],[35,24],[31,18],[38,22],[25,18],[18,14],[9,13],[12,7]]);
  A.on=[['p1',function*(){yield say('mio','돌이 나보다 부지런하네.')}],['clr_pd',function*(){yield mus('haru');yield say('haram','어? 얼음 아래에 뭐가 있어.');yield cg(5,['눈을 쓸어 내자 얼음 속에 불빛이 켜졌다.','똑같이 생긴 두 아이가 손을 잡고 얼음을 지치고 있다. 목도리도 똑같다.','남자아이는… 나다. 여자아이의 얼굴에는 하얗게 서리가 앉아 있다.',['haram','누구지. 분명히 아는데. 이름이 혀끝에 있는데.']]);yield say('rua','둘이 정말 많이 닮았다. 남매야?');yield say('haram','…모르겠어요. 저, 가족이 있었던 걸까요?');yield mus('snow');yield say('tongtong','전방. 얼음벽. 불씨로. 녹습니다. 통.')}],['clr_ig',function*(){yield say('danpung','저 얼음집에서 불빛이 새. …입구가 얼었어. 하람, 불씨!')}]];
  A.zone(11,3,8,5,{f:'!momgo',run:function*(){yield mus('haru');yield emo('danpung','!');yield say('danpung','……엄마?');yield say('foxma','어머. 손님이네. 얼음이 문을 막아서 열흘을 꼼짝 못 했지 뭐니.');yield say('foxma','어서 불 쬐렴. …이상하네. 처음 보는 아이인데 왜 눈물이 나지.');yield wait(.5);yield say('danpung','엄마, 나야. 단풍이야.');yield say('foxma','단풍. 예쁜 이름이구나. 편지에 썼던 것 같은데 전부 하얘져서… 십 년을 부쳤는데 십 년을 돌아왔어. 삼백 통쯤.');yield say(null,'얼음집 벽에 하얀 편지가 가득 꽂혀 있다. 봉투마다 작은 여우 도장이 찍혀 있다.');yield say('danpung','…삼백 통. 나는 백여섯 개 열었는데. 엄마가 이겼네.');yield say('haram','단풍아…');yield say('danpung','괜찮아. 얼굴은 까먹어도 도장은 그대로잖아. 이거면 됐어.');yield say('foxma','얘야, 이 도장 하나 가져가렴. 언제든 편지하고. 주소는… 우체국으로 하면 되겠구나.');yield say('danpung','응. 꼭 답장할게. 이번에는 안 이사 가.');if(SAVE.cl['1-S3']){yield say('haram','…단풍아. 이거, 이제 배달해도 되지?');yield say(null,'하람이 가방에서 봉투를 꺼냈다. 글자는 벌써 하얘졌지만, 단풍잎 모양으로 탄 우표는 그대로 붙어 있다.');yield say('haram','받는 분은 “추운 데 어딘가, 멀리 다니는 분”이에요.');yield say('foxma','어머. 나 추운 데 어딘가에 있고, 멀리 다니는데. …내 거네.');yield say('danpung','……이제 누군지 안 물어봐도 되겠네.')}yield setC('momgo');yield wait(.4);yield say('danpung','하람. 편지 원래대로 되돌려. 꼭.');yield say('haram','…응.');yield setC('done')}});
  A.e('warp',17,7,{f:'done',end:1})}}}});
// ---------- 3-3 ----------
const PC=(pid,x,y,n,clue)=>['pot',x,y,{pid,n,clue,s:.9}];
stage('3-3',{w:3,n:'주인을 기다리는 창고',lv:18,pos:[72.3,52.3],req:'3-2',par:300,start:['wh',5,30],d:'주소가 지워진 소포들. 안에 든 것과 쪽지만 보고 주인을 찾아야 한다.',reward:'compass',
 intro:function*(){yield wait(.4);yield npcAt('snowp',8,28);yield say('snowp','마침 잘 왔다! 주소가 하얘진 소포가 다섯 개야. 연말이라 내 손으로는 모자라. 손이 나뭇가지거든.');yield say('haram','주소가 없는데 어떻게 배달해요?');yield say('snowp','들어 보면 쪽지가 보여. 누구 것일지 생각해서 주인한테 가져다주는 거야. 틀리면 짐이 제자리로 돌아오니까 마음 편히 하고.');yield say('mio','드디어 우체부 같은 일을 하네.');yield say('haram','나 우체부야!');yield say(null,'소포를 들고 사람 앞에 서면 버튼이 “전하기”로 바뀐다. 말을 걸어 누구에게 무엇이 필요한지 알아보자.')},
 areas:{wh:{name:'주인을 기다리는 창고',theme:'snow',music:'camp',w:48,h:40,make:A=>{
  A.o(6,30,4.6,4,'n').p([[6,30],[15,28]],2,'r').r(14,20,18,15,'r').r(16,22,14,10,'p').p([[22,21],[22,12]],2,'r').o(22,9,6.4,4.6,'n').p([[31,27],[38,27]],2,'r').o(41,27,4.6,5.4,'n').p([[27,9],[36,9]],2,'n').o(39,9,5.4,4.6,'n').o(39,9,3.4,2.6,'i').p([[16,10],[9,10]],2,'n').o(7,11,4.4,4.6,'n');
  A.e('crates',16,20).e('crates',26,20).e('shelf',19,21).e('shelf',23,21).e('snlamp',13,26).e('snlamp',32,24).e('letters',28,33).e('sncamp',24,34).e('altar',30,31).e('sorter',27,21);
  for(const p of[PC('car',18,25,'parcel1','“달그락 소리가 난다. 쪽지: 녹으면 이걸로 갈아 끼울 것. 겨울마다 새로 보냄.”'),PC('fis',21,24,'parcel1','“비린내가 조금 난다. 쪽지: 바늘에 또 엉덩이 찔리지 말고. 두꺼운 방석을 보내요.”'),PC('pen',24,26,'parcel1','“보송보송하다. 쪽지: 귀가 시려도 울지 않기. 아빠는 바다에서 물고기를 잔뜩 잡고 있단다.”'),PC('bea',19,29,'parcel1','“밀가루가 묻어 있다. 쪽지: 앞발에 반죽이 안 붙는 장갑이래. 새벽마다 고생이 많지.”'),PC('hus',26,29,'parcel1','“새 목줄이 들어 있다. 쪽지: 이제 네가 안 끌어도 돼. 이번엔 내가 너를 태우고 걸을게.”')])A.e(...p);
  const N=(x,y,s,want,hint,ok,no)=>A.e('npc',x,y,{s,want,no,talk:()=>(function*(){const w=G.ents.find(e=>e.k=='npc'&&e.s==s&&e.x==x);if(w&&w.want===undefined)yield say(s,ok[ok.length-1]);else for(const l of hint)yield say(s,l)})(),ok:function*(){for(const l of ok)yield say(s,l)}});
  N(8,29,'snowp','car',['얼굴이 허전하지? 원래 가운데에 하나 더 있어. 날이 풀리면 자꾸 떨어지더라고.'],['오오, 새 코다! 엄마 글씨야. 봄마다 내가 녹는 걸 알면서 겨울마다 보내 주셔.','이 코로 맡는 눈 냄새가 제일이지!'],'나한테 온 게 아닌걸. 나는 먹지도 앉지도 않아.');
  N(42,24,'fisher','fis',['허허. 앉아 있기가 힘들어. 작년 겨울에 뒤를 아주 깊이 찔렸거든.'],['할멈이 보낸 거로구먼. 잔소리를 여기까지 부쳤어. …허허. 따뜻하네.','할멈 잔소리는 삼 년이 지나도 안 식어.'],'이건 내 게 아닐세. 내 건 좀 더 비린내가 날 거야.');
  N(38,7,'pengb','pen',['아빠가 바다에 갔어. 나 안 울어. 귀가 시려서 눈물이 나는 거야.'],['아빠 냄새다! 귀가 따뜻해! 나 이제 진짜로 안 울어. …조금만 울고.','아빠, 물고기 많이 안 잡아도 되니까 빨리 와.'],'이거 아빠 거 아니야. 아빠 건 보송보송해.');
  N(7,9,'bear','bea',['새벽 네 시에 반죽을 시작하는데 말이야. 이 앞발이 문제야. 반은 내 털에 붙어.'],['옆 마을 토끼 할머니가 보냈군! 빵을 얻어먹기만 해서 미안하다더니.','자, 갓 구운 빵이다. 다 같이 먹어라!'],'으음, 내 물건은 아니야. 빵집에는 필요 없어.');
  N(22,7,'husky','hus',['멍… (끊어진 목줄을 물고 와서 발치에 내려놓는다.)','(목걸이에 이름이 새겨져 있다. “뭉치. 썰매 13년 근속.”)'],['멍! 멍멍! (꼬리가 떨어질 듯이 흔들린다.)','(새 목줄에서 눈을 떼지 못한다. 주인이 데리러 온다는 날짜가 적혀 있다.)'],'킁킁. (고개를 돌린다. 주인 냄새가 아닌 모양이다.)');
  A.e('chest',44,30,{loot:{gold:500,gem:40}}).e('star',44,22).e('star',24,5).e('cabin',5,6,{ko:-.3}).e('snowl',42,12).e('icicle',35,6);
  A.secret(32,33,2,1,'n').o(36,34,2.4,2,'n').e('star',37,34).e('chest',36,35,{big:1,loot:{gold:700,item:'bellc'}});
  en(A,'hare',[[40,29],[43,27]]);en(A,'hedge',[[39,25]]);en(A,'frozen',[[25,9],[19,8]]);en(A,'hare',[[41,10]],{elite:'swift'});en(A,'hedge',[[36,10]]);en(A,'yeti',[[9,13]]);en(A,'hare',[[5,13]]);
  coins(A,[[4,32],[10,29],[15,33],[29,22],[22,16],[17,9],[27,7],[33,9],[41,6],[35,27],[42,31],[12,10],[5,14]]);
  A.on=[['dv_bea',function*(){yield doit(()=>healAll(1))}],['dv_car&dv_fis&dv_pen&dv_bea&dv_hus',function*(){yield mus('haru');yield snd('stamp');yield quake(4);yield npcAt('snowp',20,28);yield say('snowp','다섯 개 전부! 너 진짜 우체부구나! …어, 하나가 더 있네. 선반 뒤에 끼어 있었어.');yield say('snowp','받는 사람은… 하람. 보낸 사람은… 하람?');yield say('haram','제가 저한테요?');yield doit(()=>got([['i_key2','별 새긴 큰 열쇠']]));yield say(null,'“세 번째의 나에게. 우체국 지하 기록실 열쇠야. 되도록 쓰지 마. 물론 쓰겠지만.”');yield say(null,'“추신. 국장님을 너무 미워하지 마. 내가 입을 막은 거니까.”');yield say('geomun','글씨가 번졌군. 울면서 쓴 거야.');yield wait(.4);yield say('haram','세 번째의 나. …그럼 지난번의 나는, 자기가 잊을 걸 알고 있었던 거야.');yield say('haram','알면서도 잊기로 한 거야.');yield setC('done')}]];A.e('warp',30,26,{f:'done',end:1})}}}});
// ---------- 3-4 ----------
stage('3-4',{w:3,n:'눈보라 고개',lv:20,pos:[43.9,35.3],req:'3-3',par:270,start:['pass',7,46],d:'모닥불에서 멀어지면 몸이 언다. 고개 위 별 교회에서 종소리가 들린다.',reward:'bellc',
 intro:function*(){yield wait(.4);yield say('mio','눈이 옆으로 와. 반칙이야.');yield say('tongtong','경고. 체온 저하. 모닥불. 곁에서. 녹이십시오. 불씨를 들면. 조금 버팁니다. 통.');yield say('haram','저 위에 교회가 있대. 종지기가 옛날 일을 전부 적어 뒀다고 했어.')},
 areas:{pass:{name:'눈보라 고개',theme:'pass',music:'cave',cold:.06,w:44,h:54,make:A=>{
  A.o(7,46,4.8,4.4,'n').p([[7,46],[20,44]],2.4,'n').o(22,43,4.6,3.8,'n').p([[22,43],[34,38]],2.4,'n').o(36,36,4.8,4.4,'n').p([[36,36],[33,26]],2.4,'n').r(27,23,10,2,'i').o(30,22,5.4,4.2,'n').p([[30,22],[14,24]],2.4,'n').o(12,24,5,4.6,'n').p([[12,24],[14,12]],2.4,'n').o(16,10,6,4.6,'n').p([[20,9],[30,8]],2.4,'n').o(33,8,4.6,4,'n');
  A.e('hfire',8,44).e('hfire',22,41).e('hfire',37,34).e('hfire',30,20).e('hfire',10,23).e('hfire',17,9).e('sign',10,47,{txt:'고개 넘는 법. 하나, 불에서 불로. 둘, 뛰지 말고 달릴 것. 셋, 혼자 가지 말 것. (셋째 줄은 덧쓴 글씨다.)'});
  A.e('icew',28,41).e('icew',28,40,{}).r(28,36,1,4,'#').r(28,42,1,4,'#').set(28,41,'n').set(28,40,'n').e('braz',20,45,{lit:1});
  A.e('icew',21,23,{ax:'x'}).e('icew',21,24,{ax:'x'}).r(21,18,1,5,'#').r(21,25,1,5,'#').set(21,23,'n').set(21,24,'n').e('braz',27,20,{lit:1});
  A.e('letters',34,39).e('snowl',39,33).e('altar',33,23).e('altar',19,12);
  A.e('star',25,45).e('chest',40,38,{loot:{gold:600,gem:50}}).e('star',7,27).e('crack',36,20).set(36,20,'n').set(35,20,'n').o(39,20,2,1.8,'n').e('star',39,19).e('chest',40,21,{big:1,loot:{gold:700,item:'night'}});
  en(A,'hare',[[16,44],[19,46]]);en(A,'frozen',[[34,34],[38,38]]);en(A,'hedge',[[34,37]]);en(A,'yeti',[[30,24]]);en(A,'hare',[[27,21]]);en(A,'hedge',[[24,25],[17,23]]);
  en(A,'yeti',[[13,25]],{g:'bk',wait:'bk',slow:1});en(A,'yeti',[[9,26]],{g:'bk',wait:'bk2'});en(A,'frozen',[[14,21],[9,21]],{g:'bk',wait:'bk'});en(A,'hare',[[15,26]],{g:'bk',wait:'bk'});
  en(A,'hedge',[[14,15],[16,13]]);en(A,'yeti',[[25,9]]);en(A,'frozen',[[28,7]]);
  coins(A,[[5,48],[13,45],[24,41],[31,40],[33,36],[34,30],[28,19],[25,24],[10,26],[13,18],[14,8],[22,9],[34,10]]);
  A.zone(8,20,9,9,{run:function*(){yield heroAt('baekseol',12,23);yield emo('haram','!');yield say(null,'눈보라 속에서 백설이 설인 떼에 둘러싸여 있다. 한쪽 무릎이 눈에 박혀 있다.');yield say('baekseol','…또 너야? 가. 네가 낄 자리 아니야.');yield say('haram','표지판에 써 있던데요. 혼자 가지 말라고. 덧쓴 글씨가 당신 글씨 같던데.');yield say('baekseol','……시끄러워. 왼쪽 맡아.');yield setC('bk');yield mus('battle')}});
  A.on=[['clr_bk',function*(){yield mus('cave');yield say('baekseol','왜 돌아왔어. 기억도 안 나는 사람 때문에.');yield say('haram','기억이 안 나서요. 나중에 떠올랐을 때, 그때 안 도와준 게 생각나면 싫잖아요.');yield wait(.5);yield say('baekseol','…그 말. 세 번 다 똑같네.');yield say('baekseol','이번엔 내가 끝까지 봐. 네가 또 잊으려고 하면 때려서라도 말릴 거야.');yield joinH('baekseol');yield say('baekseol','가자. 종지기가 기다려. 춥다. …아니, 안 추워.')}]];
  A.e('warp',34,6,{to:'church',tx:10,ty:18,f:'clr_bk'})}},
 church:{name:'별 교회',theme:'temple',music:'church',w:24,h:24,make:A=>{A.r(5,5,13,15,'t').r(8,6,7,13,'k').r(9,3,5,2,'t');
  A.e('bellB',11,4).es('blueflame',[[6,7],[16,7],[6,13],[16,13]]).es('spillar',[[6,10],[16,10],[6,17],[16,17]]).e('sealstone',14,5).e('oldbook',8,5).e('memo',16,19,{id:'m11'}).e('chest',6,19,{loot:{gold:500,gem:60}});
  A.e('npc',11,7,{s:'monk',talk:['별이 참 많지요. 저 별 하나하나가 누군가의 하루랍니다.']});
  A.zone(7,8,9,9,{run:function*(){yield heroAt('sera',11,8,{flip:false});yield cam(11.5,9,.7);yield say('sera','어서 오세요. 종지기 세라예요. …하람 님. 이번에는 백설 님과 함께 오셨네요. 다행이에요.');yield camB();yield say('haram','저를 아시는군요. 다들 그래요.');yield say('sera','저는 두 번 배웅했으니까요. 두 번 다, 저 종 아래에서요.');yield say('sera','별빛 봉인이 무엇으로 만들어지는지 아시나요?');yield say('haram','별빛이잖아요. 접수원님이 매일 만드는.');yield say('sera','기억이에요.');yield wait(.6);yield say('sera','봉인하는 사람이 자기 기억을 하루치 떼어 내서 편지에 붙이는 거랍니다. 편지 속 사람이 잊히지 않도록, 대신 잊는 거예요.');yield say('haram','그럼… 매일 봉인하는 접수원님은…');yield say('sera','네. 매일 아침이 처음이시지요.');yield say('sera','그분은 매일 조금씩 내어 주다가 바닥이 나셨고, 하람 님은 한꺼번에 전부 내어 주셨어요. 그래서 그분은 하루를, 하람 님은 삼 년을 잃으신 거예요.');yield mus('sad');yield say('baekseol','삼 년 전에 세상 편지가 한꺼번에 하얘졌어. 너는 그걸 되살리겠다고 네 기억을 전부 내놨고.');yield say('baekseol','나도, 여기 온 길도, 네 이름 말고는 전부. 웃으면서.');yield say('sera','옛날에는 여럿이 하나씩 나눠서 봉인했대요. 그러면 아무도 텅 비지 않는데… 언제부턴가 한 사람이 떠맡게 되었지요.');yield say('sera','편지가 몰린 밤에 누가 그랬대요. “오늘만 내가 할게.” 그 오늘이 삼백 년째예요.');yield say('sera','하루치를 낸 사람은 하룻밤을 자고, 전부를 낸 사람은 삼 년을 잡니다. 깨어나면 오늘이 첫날인 줄 알지요. 하람 님은 벌써 두 번을 그러셨어요.');yield wait(.5);yield say('haram','세 번째 첫 출근.');yield say('haram','…그런데 이상해요. 편지는 왜 한꺼번에 하얘진 거예요? 첫 번째에.');yield say('sera','그건 반송국 장부에 적혀 있어요. 제가 옮기면 제 마음이 섞여요. 직접 읽어 보셔야 해요.');yield say('sera','저 큰 종을 두고 갈 수가 없어서 삼 년째 여기 있었는데, 이참에 짊어지고 따라가겠습니다. 사십 킬로그램이에요.');yield say('danpung','뭐가요?!');yield joinH('sera');yield setC('done')}});A.e('warp',11,16,{f:'done',end:1})}}}});
// ---------- 3-5 ----------
stage('3-5',{w:3,n:'수취 거절',lv:22,pos:[77.8,32.6],req:'3-4',par:300,cg:[6],start:['hall',6,30],d:'돌아온 편지의 장부가 있는 곳. 그 안에 첫 번째 거절이 적혀 있다.',reward:'frost',
 intro:function*(){yield wait(.4);yield say(null,'커다란 문에 규정이 빽빽하게 붙어 있다. 제1조. 한 번 거절한 편지는 돌아오지 않는다.');yield say('baekseol','반송국장 소복. 융통성이라고는 없어. 저번에는 서류가 한 장 모자란다고 문 앞에서 사흘을 세웠어.');yield say('haram','…들어가 보자. 무섭지만, 이제는 모르는 게 더 무서워.')},
 outro:function*(){yield mus('sad');yield bossAt('sobok','b4',1.5,14,9);yield say('sobok','……규정에 없는 끈기로군. 졌네. 장부를 보게.');yield say(null,'낡은 장부의 첫 장. 도장이 하나 찍혀 있다. 수취 거절.');yield say(null,'받는 사람, 하람. 보낸 사람, 칼로 긁혀 있음. 거절한 사람, 하람.');yield say('haram','내가… 나한테 온 편지를 거절했어.');yield say('sobok','봉인사의 마지막 별빛으로 쓴 편지였네.');yield say('sobok','별빛 봉인은 전부 하나로 이어져 있네. 밤하늘 별자리처럼. 그래서 거절당한 별빛은 꺼지면서 곁에 있던 편지까지 데려가지. 하나가 열을, 열이 천을.');yield say('sobok','자네들은 그걸 고요라고 부르더군.');yield quake(8);yield wait(.6);yield say('haram','고요를… 내가 만들었어?');yield npcAt('nameless',11,12);yield say('nameless','그래. 할머니가 우리 이름을 잊은 것도. 송이가 아내 얼굴을 잃은 것도.');yield cg(6,['두건이 벗겨졌다. 가면 아래에는 내 얼굴이 있었다.',['eoje','나는 네가 두 번 버린 기억이야. 첫 번째 여정, 두 번째 여정. 네가 웃으면서 두고 간 전부.'],['eoje','이름도 지어 봤어. 어제. 네가 오늘이라면, 나는 어제겠지.'],['eoje','봉인을 다 풀면 너는 그 편지를 읽고, 미안해서, 또 전부 내놓을 거야. 그러면 나 같은 게 하나 더 생겨.'],['eoje','그러니까 이번에는 내가 먼저 끝낸다. 편지도, 우체국도, 전부 조용하게.']]);yield goneC('nameless');yield snd('star');yield letter(4);yield doit(()=>got([['i_starp','세 번째 별빛 봉인']]));yield say('haram','이름을 지워 달라고 해서… 정말로 지웠구나. 내 손으로.');yield say('haram','누구였어. 누구 이름을 지운 거야, 나.');yield wait(.5);yield say('tongtong','경고. 하늘. 우체국. 불빛. 꺼졌습니다. 통.');yield say('baekseol','…어제가 먼저 갔어.');yield say('haram','접수원님이 거기 있어!');yield saveF('w3')},
 areas:{hall:{name:'반송국 서류실',theme:'lodge',music:'archive',w:42,h:36,make:A=>{
  A.r(3,26,9,8,'p').r(12,29,4,2,'p').r(16,22,14,12,'p').r(18,24,10,8,'k').r(22,18,2,4,'p').r(14,6,18,12,'p').r(17,8,12,8,'k').r(30,27,4,2,'p').r(34,22,6,12,'p').r(9,10,5,2,'p').r(3,6,6,10,'p').r(22,2,2,4,'p');
  A.e('reception',5,26).e('cabinet',9,26).e('snlamp',3,33).e('letters',9,33).e('sign',11,32,{txt:'민원 처리 순서. 접수는 아침에, 분류는 점심에, 도장은 저녁에, 반송은 밤에. 순서를 어기면 처음부터.'});
  A.e('cabinet',16,22).e('cabinet',19,22).e('cabinet',25,22).e('cabinet',28,22).e('bookpile',16,33).e('bookpile',29,33);
  A.e('lever',17,25,{num:'저녁',v:3,seq:{id:'day',o:[1,2,3,4]}}).e('lever',28,25,{num:'아침',v:1,seq:{id:'day',o:[1,2,3,4]}}).e('lever',17,30,{num:'밤',v:4,seq:{id:'day',o:[1,2,3,4]}}).e('lever',28,30,{num:'점심',v:2,seq:{id:'day',o:[1,2,3,4]}}).e('gate',22,20,{f:'day',fw:2});
  A.e('door',32,27,{key:'st',ax:'x',fh:2}).e('chest',37,23,{big:1,loot:{gold:800,item:'tome'}}).e('star',38,32).e('bookpile',35,33).e('stamp',36,30).e('stamp',38,27);
  A.e('gate',12,10,{f:'clr_of',ax:'x',fh:2}).e('chest',4,8,{loot:{gold:500,key:'st',kn:'반송국 열쇠'}}).e('star',4,14).e('bed',6,6).e('notedesk',3,11,{flip:1}).e('sign',7,14,{txt:'국장 일지. “오늘도 편지를 돌려보냈다. 규정이니까. 규정이 아니었다면 한 통쯤은 열어 봤을 것이다.”'});
  A.e('gate',22,4,{f:'clr_of',fw:2}).e('altar',29,7).e('cabinet',16,6).e('cabinet',19,6).e('cabinet',26,6);A.secret(32,12,2,1,'p').r(34,10,4,5,'p').e('star',36,11).e('chest',37,13,{loot:{gem:120}});
  en(A,'hare',[[20,27],[25,30]],{g:'q'});en(A,'frozen',[[22,24]],{g:'q'});en(A,'hedge',[[26,26]],{g:'q'});en(A,'yeti',[[36,29]],{elite:'swift'});
  en(A,'yeti',[[19,10]],{g:'of',wait:'ofg'});en(A,'yeti',[[27,14]],{g:'of',wait:'ofg',elite:'shield'});en(A,'frozen',[[18,14],[27,9]],{g:'of',wait:'ofg'});en(A,'hare',[[23,8],[16,12]],{g:'of',wait:'ofg'});
  coins(A,[[4,31],[10,28],[20,32],[24,23],[22,19],[15,8],[30,16],[21,12],[5,13],[7,8],[35,24],[23,3]]);
  A.zone(17,10,12,7,{run:function*(){yield say(null,'“접수 번호가 없는 방문객은 규정 제9조에 따라 치운다.”');yield setC('ofg');yield mus('battle')}});
  A.on=[['clr_of',function*(){yield mus('archive');yield say('geomun','서쪽 방에 열쇠가 있을 거다. 이번에는 안 열어 봤어. 정말이야.')}]];
  A.e('warp',22,2,{to:'court',tx:14,ty:21,sty:'none'}).e('warp',23,2,{to:'court',tx:14,ty:21,sty:'none'})}},
 court:{name:'국장실',theme:'snow',music:'sad',w:30,h:28,make:A=>{A.o(14.5,12,10.4,8.8,'n',.06).o(14.5,12,8.6,7,'i',.06).r(13,20,4,4,'n');A.e('hfire',7,9).e('hfire',21,9).e('hfire',14,17).es('letters',[[4,14],[23,14]]).es('snowl',[[10,3],[18,3]]);
  en(A,'sobok',[[14,7]],{g:'sb',wait:'sgo',see:30,keepA:1,arm:'ice'});
  A.zone(9,8,12,14,{run:function*(){yield cam(14.5,8,1);yield say(null,'산더미 같은 바다코끼리가 도장 망치를 짚고 앉아 있다.');yield say(null,'“용건은 서면으로. 도장은 세 군데.”');yield camB();yield say('haram','장부를 보여 주세요. 제가 거절한 편지가 있대요.');yield say(null,'“……자네로군. 규정 제1조. 한 번 거절한 편지는 돌아오지 않는다.”');yield say('haram','돌려 달라는 게 아니에요. 알고 싶은 거예요. 제가 뭘 했는지.');yield say(null,'“알면 견딜 수 있겠나? 두 번이나 못 견뎠던 자네가.”');yield say('baekseol','이번엔 혼자가 아니야. 비켜, 할아범.');yield say('sera','얼음 갑옷은 뜨거운 것에 약해요. 배를 깔고 돌진해 오면, 모닥불을 등지고 서 계세요!');yield setC('sgo');yield mus('boss')}});A.on=[['clr_sb',function*(){yield wait(1.6);yield setC('fin')}]];A.zone(0,0,30,28,{f:'fin',end:1,now:1})}}}});
// ---------- 3-S1 백설의 기억 ----------
stage('3-S1',{w:3,sub:1,no:'곁가지 4',n:'백설의 기억',lv:20,pos:[63,75],un:()=>!!SAVE.cl['3-5'],team:['haram','baekseol'],nohard:1,par:180,start:['mem',5,28],d:'삼 년 전, 두 번째 하람과 백설의 마지막 밤. 하람은 이 일을 모른다. 백설은 매일 떠올린다.',reward:'scarf',
 intro:function*(){yield tintS(1);yield mus('haru');yield wait(.4);yield say('baekseol','…삼 년 전 이야기야. 네가 물어봤으니까 한 번만 말해 줄게.');yield say('haram','백설! 별 봐요, 별! 저기 저건 국자자리.');yield say('baekseol','국자가 아니라 봉투야.');yield say('haram','백설은 웃으면 더 좋을 텐데.');yield say('baekseol','추워서 얼굴이 안 움직이는 거야.');yield say('haram','춥구나! 처음부터 그랬죠? 자, 이거 두르세요.')},
 outro:function*(){yield mus('haru');yield heroAt('sera',14,5);yield say('sera','준비되셨어요?');yield say('haram','네. 국장님께 부탁드렸어요. 다음의 저한테는 말하지 말아 달라고. 미안하다는 마음부터 배우게 하기 싫어서요.');yield say('baekseol','하지 마. 다른 방법이 있을 거야. 같이 찾으면 되잖아.');yield say('haram','편지가 하얘지는 게 하루에 백 통이에요. 백 명이 잊히는 거예요. 저 때문에요.');yield say('baekseol','그럼 나는? 나도 네가 잊는 사람 중 하나잖아.');yield wait(.6);yield say('haram','……이번에는 잊지 않을게요.');yield say('baekseol','거짓말.');yield say('haram','약속은 할 수 있잖아요. 못 지켜도요.');yield snd('bell');yield doit(()=>{G.flash=.6});yield wait(1.2);yield say(null,'종이 울리고, 하늘에 별이 한꺼번에 켜졌다.');yield say('haram','어… 처음 뵙겠습니다. 왜 울고 계세요?');yield wait(.8);yield say('baekseol','……눈이 들어가서.');yield tintS(0)},
 areas:{mem:{name:'삼 년 전의 고개',theme:'pass',music:'haru',wx:'snow',w:32,h:34,make:A=>{A.o(6,28,4.4,3.8,'n').p([[6,28],[16,24]],2.4,'n').o(18,23,5,4.4,'n').p([[18,20],[15,10]],2.4,'n').o(14,8,6.4,5,'n').r(12,4,5,4,'t');A.e('bellC',14,3).es('blueflame',[[11,4],[17,4]]).e('sncamp',19,25).e('snpine',3,25).e('letters',22,21).e('star',9,30).e('chest',21,26,{loot:{gold:600,gem:80}}).e('star',19,8);
  en(A,'crow',[[15,22],[20,21]],{g:'m1'});en(A,'doll',[[18,20],[21,24]],{g:'m1'});en(A,'doll',[[12,9],[17,10]],{g:'m2'});en(A,'crow',[[14,6]],{g:'m2'});en(A,'stampg',[[15,9]],{g:'m2',slow:1});coins(A,[[4,30],[12,26],[16,15],[10,8],[19,11]]);
  A.on=[['clr_m1',function*(){yield say('haram','백설, 칼 쓰는 법 하나만 더 알려 주세요.');yield say('baekseol','발을 먼저 빼. 그리고 웃지 마. 싸우는 중에.');yield say('haram','그건 어려운데요.')}],['clr_m2',function*(){yield wait(.6);yield setC('fin')}]];A.zone(0,0,32,34,{f:'fin',end:1,now:1})}}}});
// ---------- 2-S1 숨바꼭질 ----------
stage('2-S1',{w:2,sub:1,no:'곁가지 3',n:'삼 년짜리 숨바꼭질',lv:13,pos:[47,78],un:()=>!!SAVE.f.brl,par:150,start:['hide',6,26],d:'통에서 나온 기사가 술래가 됐다. 삼 년 전에 숨은 다섯 명을 찾아야 한다.',reward:'neck',
 intro:function*(){yield wait(.4);yield npcAt('barrel',8,24);yield say('barrel','이제 내가 술래요! 그런데 통 때문에 다리가 짧아서 못 찾겠소. 도와주시오!');yield say('haram','몇 명이 숨었는데요?');yield say('barrel','다섯이오. 다들 숨바꼭질의 명수라오. 물건인 척하는 데에는 삼 년짜리 경력이 있소.');yield say('mio','삼 년이면 진짜 물건이 됐을 수도 있어.');yield say(null,'가만히 보면 가끔 움찔거리는 물건이 있다. 수상한 물건 앞에서 버튼을 눌러 보자.')},
 areas:{hide:{name:'정오의 뒷골목',theme:'desert',nt:'desertN',nm:'lobby',music:'camp',w:40,h:32,make:A=>{A.o(7,26,4.6,3.8,'a').p([[7,26],[16,20]],2.4,'b').r(13,12,14,11,'b').p([[26,17],[33,17]],2,'a').o(34,17,4.2,4.6,'a').p([[20,12],[20,6]],2,'a').o(20,5,6,3.2,'a').p([[20,22],[21,27]],2,'a').o(22,27,5.4,3,'a');
  A.e('stent',14,12).e('stent',22,12).e('well',19,16).e('mudhouse',23,19,{ko:-.3}).es('pots',[[13,21],[26,13],[32,14]]).es('barrel',[[17,13],[35,20],[24,28],[15,4]]).es('crate',[[26,22],[18,27],[37,16]]).es('potc',[[16,22],[24,5],[31,20]]).e('palm',4,24).e('palm',37,14).e('catstatue',17,3).e('cactus',26,26);
  const H=(x,y,pr,s,l,n)=>A.e('npc',x,y,{s,pr,shk:0,sk2:1,id:'h'+n,talk:()=>(function*(){const e=e_('h'+n);if(!e||!e.pr)return yield*talkL(e,l.slice(-1));e.pr=0;e.shk=0;part(e.x+.5,e.y+.5,.5,['#c08a5a','#8a5a3a','#e0b080'],16,3,7);sfx('star');yield*talkL(e,l);const c=G.F.hn=(G.F.hn||0)+1;yield doit(()=>{toast(`찾았다! ${c}/5`);if(c==5)setF('all')})})()});
  H(18,19,'barrel','girl',['들켰다! 여기 통이 세 개인 거 어떻게 알았어?','인형도 같이 숨어 있었어.'],1);H(33,15,'pots','digger',['쳇. 항아리 연기에는 자신 있었는데.','삼 년 동안 등에 물도 한 번 채워졌다고.'],2);H(24,3,'cactus','lumber',['선인장인 척은 쉽지. 아무도 안 만지거든.','대신 외로웠어.'],3);H(19,28,'crate','peng',['앗, 저는 우체국 짐꾼 펭구의 사촌입니다. 상자는 가업이에요.','사촌한테 안부 전해 주세요.'],4);H(5,28,'bigpot','fairy',['쿨… 응? 숨은 거 아니고 자고 있었는데…','아까 네 옆에 있던 검객, 너 자는 동안 계속 이불 덮어 주더라… 그 사람 울던데… 쿨…','오 분만 더…'],5);
  A.e('star',35,14).e('chest',22,29,{loot:{gold:400,gem:40}}).e('star',15,6);
  en(A,'lizard',[[17,18],[24,16]]);en(A,'pot',[[21,20]]);en(A,'scorp',[[34,19],[20,7]]);en(A,'lizard',[[22,26]]);coins(A,[[5,24],[14,20],[25,21],[19,9],[24,7],[36,18],[25,29]]);
  A.on=[['all',function*(){yield npcAt('barrel',18,14);yield say('barrel','전부 찾았소! 삼 년 만에 게임이 끝났소! …이상하게 섭섭하구려.');yield say('haram','한 판 더 하면 되죠. 이번엔 누가 술래예요?');yield say('barrel','당신이오! 셋 세고 찾으시오!');yield say('danpung','도망가자.');yield setC('ok')}]];A.e('warp',20,14,{f:'ok',end:1})}}}});

// ===== 월드 4: 고요한 우체국 =====
const eojeAt=(x,y,o={})=>doit(()=>G.ents.push(Object.assign({k:'npc',s:'eoje',x,y,i:970+G.ents.length,solid:false,bs:['h_eoje',0,1],flip:false},o)));
const thenS=v=>doit(()=>{setF('then',v);G.fd=1;sfx('bell')});
// ---------- 4-1 ----------
stage('4-1',{w:4,n:'불 꺼진 우체국',lv:23,pos:[25.2,71.7],req:'3-5',par:240,cg:[7],start:['hall',25,20],d:'첫 출근한 그곳으로 돌아왔다. 아무도 하람을 모른다. 이번에는 정말로.',reward:'night',
 intro:function*(){yield wait(.5);yield say(null,'소복이 반송국의 가장 빠른 배를 내어 주었다. 밤새 달려 새벽에 하늘 우체국에 닿았다.');yield say(null,'배는 추락하지 않았다. 처음 있는 일이다. 아무도 그 이야기를 하지 않았다.');yield say('danpung','…여기가 너희 우체국이야? 불이 하나도 없네.');yield say('haram','항상 켜져 있던 곳이야. 내가 아는 한은.');yield say('sera','로비 한가운데 봉인등이 아직 살아 있어요. 화로 셋은 다 꺼졌는데, 저 불만 혼자 버티고 있었나 봐요.')},
 areas:{hall:{name:'불 꺼진 우체국 본관',theme:'dark',music:'cave',w:36,h:28,alt:(x,y)=>x>=20||(x>6&&x<14&&y<8),make:A=>{
  A.r(5,8,13,13,'o').r(18,13,3,2,'p').r(21,9,10,10,'p').r(23,11,6,6,'k').r(25,19,2,3,'p').r(10,5,2,3,'p');
  A.e('rug',9,12,{fw:3,fh:3,flat:1,solid:false}).e('reception',14,9).e('shelf',6,8).e('shelf',8,8).e('brokenclock',13,8).e('books',5,10,{flip:1}).e('plant',5,8).e('plant',17,8).e('desk',5,14,{flip:1}).e('mapboard',5,19,{flip:1}).e('sackL',16,20).e('parcels',17,17).e('shelf',22,9).e('shelf',24,9).e('sorter',27,9).e('parcels',30,9).e('desk',21,11,{flip:1}).e('cabinet',29,14);
  A.e('braz',10,13,{lit:1,blue:1}).e('braz',7,17,{set:'f1'}).e('braz',29,17,{set:'f2'}).e('braz',23,12,{set:'f3'});
  A.e('npc',30,15,{s:'peng',mark:()=>getF('lit')?'!':null,talk:()=>(function*(){if(getF('lit')){yield say('peng','하람 씨! 방금까지 아무것도 생각이 안 났어요. 제 이름도요. 가방에 “펭구”라고 써 있길래 가방 이름인 줄 알았어요.');return}yield say('peng','누, 누구세요! 저는… 저도 누구죠?');yield say('haram','펭구잖아. 나야, 하람.');yield say('peng','죄송해요. 하나도 모르겠어요. 불이 꺼지니까 다 하얘졌어요.')})()}).e('npc',9,18,{s:'cook',talk:()=>(function*(){if(getF('lit')){yield say('cook','아이고, 신입. 어디 다녀왔니. 밥은 먹었고?');yield doit(()=>healAll(1));yield say(null,'국물을 한 그릇 얻어먹었다. 모두 체력을 회복했다.');return}yield say('cook','이 국자로 뭘 하던 사람이었더라… 팼던가?');yield say('haram','…요리요. 요리하셨어요.')})()}).e('npc',7,19,{s:'cat',talk:['야옹. (이 고양이만은 하람을 알아본다. 고양이에게는 편지가 필요 없으니까.)']});
  en(A,'doll',[[24,14],[27,13]]);en(A,'crow',[[26,17]]);en(A,'doll',[[13,17],[8,11]]);en(A,'crow',[[14,12]]);en(A,'stampg',[[12,18]],{elite:'burst'});
  en(A,'doll',[[9,16],[13,14]],{g:'l',wait:'lit0'});en(A,'crow',[[7,12],[15,17]],{g:'l',wait:'lit0'});en(A,'stampg',[[10,10]],{g:'l',wait:'lit0',elite:'shield'});
  A.e('gate',10,6,{f:'up',fw:2}).e('altar',16,14);A.secret(3,12,2,1,'p').r(1,11,2,3,'p').e('star',1,11).e('chest',1,13,{big:1,loot:{gold:900,gem:80}});A.e('star',30,18).e('star',17,20).e('stamp',8,20).e('stamp',30,12);
  coins(A,[[26,20],[22,17],[19,13],[16,10],[12,20],[6,12],[10,8]]);
  A.on=[['f1',function*(){yield say(null,'불빛 속에 지난 아침이 비쳤다. 접수원이 하람의 모자에서 먼지를 털어 주고 있다. “처음 뵙는 분인데, 모자가 비뚤어서요.”')}],['f2',function*(){yield say(null,'불빛 속에 지난 저녁이 비쳤다. 접수원이 하람의 봉투칼을 갈아 두고, 쪽지를 붙인다. “누구 것인지 모르지만 날이 무뎌서.”')}],['f3',function*(){yield say(null,'불빛 속에 지난 밤이 비쳤다. 접수원이 빈 책상에 간식을 놓고 간다. “하람 씨 것.” 하람이 누군지는 모르면서.')}],['f1&f2&f3',function*(){yield setC('lit0');yield mus('battle');yield quake(8);yield say('geomun','옮긴 불에 끌려오는 놈들이 있군. 야간조, 전투 준비!')}],['clr_l',function*(){yield mus('sad');yield setC('lit');yield wait(.6);yield npcAt('postm',10,9);yield say('postm','……하람 군.');yield say('haram','국장님. 전부 봤어요. 장부도, 도장도, 제 얼굴을 한 그 사람도.');yield say('postm','그렇군. 그럼 이제 약속은 끝난 걸세.');yield say('haram','왜 말 안 해 주셨어요. 제가 물어봤는데. 선착장에서.');yield say('postm','두 번째의 자네가 내 책상에 앉아서 한 시간을 부탁했네. “세 번째의 나한테 말하지 마세요. 말하면 이번에도 미안해서 다 내놓을 거예요.”');yield say('postm','“이번에는 스스로 열게 해 주세요. 그럼 다를지도 몰라요.” …그 말을 믿어 보고 싶었네.');yield wait(.4);yield say('haram','접수원님은요? 어디 계세요?');yield say('postm','…다락에 올라가 보게. 자네가 삼 년 동안 자던 방일세.');yield setC('up')}]];
  A.e('warp',10,5,{to:'attic',tx:7,ty:12,sty:'none',f:'up'}).e('warp',11,5,{to:'attic',tx:7,ty:12,sty:'none',f:'up'})}},
 attic:{name:'다락방',theme:'office',music:'haru',w:18,h:18,make:A=>{A.r(4,4,10,10,'p').r(6,6,5,5,'k');A.e('bed',5,5).e('noteboard',9,4).e('noteboard',12,4).e('notedesk',4,9,{flip:1}).es('scrolls',[[12,12],[4,12]]).e('candle',7,4).e('plant',13,7);
  A.e('star',13,13);A.zone(4,4,10,7,{run:function*(){yield say(null,'벽이 전부 쪽지다. 천장까지. 문 뒤까지.');yield say('haram','이거… 전부 접수원님 글씨야.');yield cg(7,['“오늘 처음 만난 사람: 자고 있는 남자애. 목도리가 예쁨.”','“오늘 처음 만난 사람: 자고 있는 남자애. 코를 곤다. 귀엽다.”','“오늘 처음 만난 사람: 자고 있는 남자애. 왜인지 이불을 덮어 주고 싶었다.”','삼 년. 천 장이 넘는 쪽지가 전부 “처음”으로 시작했다.',['haram','매일 처음 만나서. 매일 이불을 덮어 줬어.']]);yield wait(.3);yield npcAt('postm',8,11);yield say('postm','매일 아침 자네를 처음 발견했다네. 그리고 매일 저녁 자네를 걱정하며 내려갔지. 이름도 모르면서.');yield say('haram','국장님. 접수원님 이름이 뭐예요?');yield say('postm','…모르네. 아무도 몰라. 자네가 출근부에서 지웠으니까. 그 이름은 지하 기록실에만 남아 있어.');yield say('postm','그 두건 쓴 자네가 접수원을 데리고 거기로 내려갔네. 해칠 생각은 아닌 것 같더군. 손을 꼭 잡고 있었어.');yield say('haram','열쇠는 저한테 있어요. 두 번째의 제가 보내 줬거든요.');yield say('postm','계단이 무너져서 분류실을 거쳐야 할 걸세. 벨트 위에서는 졸지 말게나.');yield say('baekseol','되도록 쓰지 말라던 그거.');yield say('haram','“물론 쓰겠지만.” 이라고도 했어요.');yield setC('fin')}});A.zone(0,0,18,18,{f:'fin',end:1,now:1})}}}});
// ---------- 4-2 ----------
stage('4-2',{w:4,n:'지하 기록실',lv:25,pos:[47.7,46.2],req:'4-1',par:330,cg:[8],start:['arc',6,37],d:'기억이 책으로 꽂혀 있는 곳. 종을 치면 그때의 방이 겹쳐 보인다.',reward:'tome',
 intro:function*(){yield wait(.4);yield say(null,'계단 아래는 끝이 보이지 않는 서고였다. 책등마다 날짜가 적혀 있다. 전부 하람의 날짜다.');yield say('mio','졸린 냄새. 아니, 꿈 냄새야.');yield say('sera','저 종은 교회 종과 같은 별로 만든 거예요. 울리면 이 방의 “그때”가 겹쳐 보일 거예요. 한 번 더 울리면 “지금”으로 돌아오고요.');yield say('tongtong','주의. 그때의 문은. 그때만. 열립니다. 통.')},
 outro:function*(){yield thenS(1);yield mus('haru');yield npcAt('haru',13,7);yield say(null,'그때의 방. 책상 앞에 접수원이 서 있다. 처음 보는 표정이다. 나를 알아보는 얼굴.');yield say('haru','하람아! 마침 잘 왔다. 자, 이거. 너한테 주는 마지막 편지.');yield say('haram','(그때의 내 목소리가 들린다.) 마지막이라니, 무슨 소리야.');yield say('haru','내일부터는 기억이 하루치씩밖에 안 남는대. 나 너무 많이 썼나 봐. 그래도 봐, 편지가 다 반짝이잖아!');yield say('haru','그러니까 너까지 잊기 전에 써 둔 거야. 천천히 읽어. 울지 말고.');yield mus('sad');yield cg(8,['무서웠다. 읽으면 정말로 마지막이 될 것 같았다.','그래서 나는 도장을 들었다. 수취 거절.',['haram','안 받아! 안 읽을 거야! 안 읽으면 마지막이 아니잖아!'],'별빛이 꺼졌다. 책상 위의 편지가, 그 옆의 편지가, 서고의 편지가 차례로 하얘졌다.','누나는 화내지 않았다. 웃으면서, 내 이름을 부르려다가, 멈췄다.',['haru','…처음 뵙겠습니다. 왜 울고 계세요?']]);yield thenS(0);yield goneC('haru');yield wait(.6);yield say('haram','누나야.');yield say('haram','3분 먼저 태어난 우리 누나. 하루. 이름이 하루였어.');yield doit(()=>{sfx('star');G.flash=.4});yield say('danpung','…하람아.');yield say('haram','도장을 찍기 전에 딱 세 줄을 봤어. 이름을 지워 달라는 줄까지. 그 뒤에 더 있는 줄도 모르고 덮었어.');yield say('haram','출근부에서 이름을 지운 것도 나야. 신전 벽화의 얼굴도. 보면 무너질까 봐, 보이는 대로 전부 긁어 냈어.');yield eojeAt(13,8);yield say('eoje','첫 번째로 버려졌을 때 나는 서고 구석의 그림자였어. 두 번째로 버려지고 나서야 네 얼굴이 생기더라.');yield say('eoje','이제 다 알았네. 축하해. 지금 기분이 내가 삼 년씩 두 번 들고 있던 거야.');yield say('haram','누나 어디 있어.');yield say('eoje','접수대에. 매일 그 자리니까. 나는 옆에서 인사도 못 해. 두건을 벗으면 놀라거든. 네 얼굴이 셋이면.');yield say('eoje','꼭대기로 와. 그 편지 들고. 끝내자.');yield doit(()=>{const o=e_('eoje');if(o){fx('ink',o.x+.5,o.y+.5,{s:220,d:.45});o.gone=true}});yield saveF('w42')},
 areas:{arc:{name:'기억의 서고',theme:'archive',music:'archive',w:44,h:44,make:A=>{
  A.o(6,37,4.2,4,'l',.05).r(10,35,3,3,'l').r(13,31,10,10,'l').r(23,35,4,2,'l').r(27,29,14,11,'l').r(32,23,2,6,'l').r(27,13,12,10,'l').r(23,17,4,2,'l').r(13,13,10,10,'l').r(17,11,2,2,'l').r(9,3,10,8,'l').r(11,5,6,5,'k');
  A.e('sign',4,35,{txt:'서고 안내. 첫 번째 칸, 첫 출근. 두 번째 칸, 첫 출근. 세 번째 칸, 첫 출근. (누군가 마지막 줄에 “이번엔 다르게”라고 적었다.)'}).e('oldbook',7,34);
  // 방 1 소개: 지금은 책장이 길을 막고, 그때는 비어 있다
  A.e('bell',15,33).e('gate',23,35,{f:'then',ax:'x',fh:2,n:'cabinet'}).e('bookshelf',14,31).e('bookshelf',17,31).e('bookshelf',20,31).e('brokenclock',21,39).e('npc',19,33,{s:'haru',f:'then',sc:1,gh:1,talk:['오늘도 별이 예쁘네요. 하나 봉인할 때마다 뭘 하나씩 까먹는데, 뭘 까먹었는지를 모르니까 괜찮아요!']});
  // 방 2 발전: 종이다리(그때) + 지금만 있는 레버
  A.r(30,29,2,11,'x').r(36,29,2,11,'x').e('bell',28,31).e('tbr',30,33,{f:'then',fw:2,fh:1}).e('tbr',36,36,{f:'!then',fw:2,fh:1}).e('bell',34,38).e('bell',40,34).e('lever',39,30,{set:'lv',once:1}).e('gate',32,26,{f:'lv',fw:2});
  A.e('star',39,38).e('chest',28,38,{loot:{gold:700,gem:50}}).e('blueflame',35,30);
  // 방 3 비틀기: 그때 민 돌이 지금 발판을 누른다
  A.e('bell',37,15).e('block',30,18).e('plate',34,18,{set:'pp',who:'block'}).r(32,13,1,5,'#').r(32,19,1,4,'#').e('gate',32,18,{f:'then',n:'cabinet',ax:'x'}).set(32,18,'l').e('gate',26,17,{f:'pp&!then',ax:'x',fh:2}).e('bell',28,21).e('bookpile',28,14).e('memo',38,22,{id:'m12'}).e('star',38,13);
  // 방 4 전투와 마지막 문
  A.e('bell',21,21).e('sealstone',14,13).e('bookshelf',20,13).e('floatbook',14,21).e('gate',17,11,{f:'clr_z&then',fw:2}).e('altar',21,14).e('chest',14,17,{f:'zz'});A.ents.pop();
  A.secret(11,18,2,1,'l').r(8,16,3,5,'l').e('star',8,17).e('chest',9,20,{big:1,loot:{gold:900,item:'scarf'}});
  en(A,'tome',[[17,36],[20,34]]);en(A,'doll',[[18,38]]);en(A,'crow',[[34,33],[33,36]]);en(A,'tome',[[39,36]]);en(A,'doll',[[29,35]]);en(A,'stampg',[[36,20]],{elite:'swift'});en(A,'crow',[[35,14]]);en(A,'tome',[[29,14]]);
  en(A,'stampg',[[16,16]],{g:'z'});en(A,'doll',[[19,18],[15,19]],{g:'z',elite:'swift'});en(A,'tome',[[20,16]],{g:'z'});en(A,'crow',[[18,14]],{g:'z'});
  A.e('desk',12,3).e('bookshelf',9,3).e('bookshelf',16,3).e('blueflame',9,9).e('blueflame',18,9);
  coins(A,[[8,39],[14,39],[21,37],[25,36],[29,32],[33,34],[40,38],[33,25],[30,21],[35,21],[25,18],[19,21],[14,15],[11,8]]);
  A.zone(9,3,10,6,{f:'clr_z',end:1,now:1});
  A.on=[['clr_z',function*(){yield say('rua','저 문, 지금은 벽인데? …아, 그때로 가야 열리는구나!')}]]}}}});
// ---------- 4-3 ----------
stage('4-3',{w:4,n:'어제와 오늘',lv:27,pos:[68.6,31.9],req:'4-2',par:330,cg:[9],start:['top',14,24],d:'우체국 꼭대기. 어제가 편지를 들고 기다린다.',reward:'seal',
 intro:function*(){yield wait(.4);yield say('haram','다들 여기까지 와 줘서 고마워. 이다음은 내가…');yield say('danpung','“내가 혼자” 라고 하면 양말 던진다.');yield say('baekseol','칼집으로 때릴 거야.');yield say('geomun','야간조는 원래 끝까지 간다.');yield say('haram','…같이 가자.')},
 outro:function*(){yield mus('haru');yield say(null,'커다란 편지가 하람의 손바닥만 하게 줄어들었다. 봉인은 하나 남았다.');yield eojeAt(16,10);yield say('eoje','…열어. 이번에는 나도 옆에서 볼게.');yield say('haram','같이 읽자. 원래 네 편지이기도 하잖아.');yield letter(10,4);yield wait(.5);yield say('eoje','……뭐야. 이게 다야?');yield say('eoje','삼 년씩 두 번이나 무서워했는데. 결근 처리 걱정이라니.');yield say('haram','누나답다. 아하하. 진짜 누나답다.');yield say('sera','하람 님. 편지들이 꺼지고 있어요. 삼 년이 다 됐어요.');yield say('haram','알아요. 제 기억을 또 내면 되죠. …라고 두 번이나 생각했는데.');yield wait(.4);yield say('haram','그건 배달이 아니라 도망이었어. 혼자 다 들고 뛰는 거.');yield say('haram','별 하나를 여덟이 나눠 들면 양치질만큼 가볍다고 했지. 다들 미안한데, 부탁이 있어요. 기억을 나눠 주세요. 전부 말고, 한 사람이 하나씩만.');yield say('danpung','나는 양말 백여섯 켤레 기억. 하나도 안 아까워.');yield say('mio','선생님이 화내던 날. 웃는 얼굴은 내가 가질래.');yield say('tongtong','대기 기록. 삼백 년 중. 백 년. 기부합니다. 통.');yield say('rua','실수한 공연! 아, 이건 많은데 다 가져가!');yield say('geomun','훔친 물건 목록. 증거 인멸은 아니다.');yield say('sera','종이 무거웠던 기억이요. 이제 가벼워지겠네요.');yield say('baekseol','…약속을 기다린 삼 년. 이제 필요 없어.');yield say('haram','하나씩만이라고 했는데… 다들 하나가 왜 이렇게 커요.');yield say('sera','남이 덜어 달라고 하면, 사람은 늘 조금 더 주더라고요.');yield say('eoje','그럼 나는 버려졌다는 기억을 낼게. 그것만 빼고, 돌아갈래.');yield say('haram','어서 와. …늦어서 미안.');yield doit(()=>{const o=e_('eoje');if(o)o.gone=true;G.flash=.8;sfx('star');fx('pillar',L().x,L().y,{s:300,d:.9})});yield cg(9,['한 사람이 전부 내지 않아도 됐다.','숲에서, 소굴에서, 사막에서, 눈밭에서 작은 빛이 하나씩 올라왔다. 우리가 배달하며 만난 사람들이었다.','하얗던 편지마다 글자가 돌아왔다. 이름이 돌아왔다.',['haram','배달 완료!']]);yield saveF('w43');yield say('haram','…누나 기억도, 돌아올까요?');yield say('sera','이미 별이 된 기억은 돌아오지 않아요. 하지만 지워졌던 이름은 돌아왔어요. 내일 아침, 명찰이 하나 생길 거예요.');yield say('haram','그럼 됐어요. 기억은 내일부터 또 만들면 되니까.');yield say(null,'그날 밤, 별이 아주 많이 떴다.')},
 areas:{top:{name:'별이 보이는 옥상',theme:'deck',music:'sad',w:30,h:30,make:A=>{A.o(14,14,9.6,8.4,'p',.06).o(14,14,6.4,5.4,'l',.05).r(13,20,4,6,'p');A.es('stlamp',[[7,9],[21,9],[7,19],[21,19]]).e('altar',11,21).e('star',6,14).e('star',22,14);
  A.e('npc',14,9,{s:'eoje',bs:['h_eoje',0,1],f:'!ego'}).e('npc',17,8,{s:'haru',f:'!ego',talk:['…'] });
  en(A,'eoje',[[14,9]],{g:'eo',wait:'ego',see:30,keepA:1,lateB:1});
  A.zone(8,7,13,13,{run:function*(){yield cam(15,10,1);yield say('haru','어? 두건 씨, 손님이 오셨어요. 처음 뵙겠습니다!');yield camB();yield say('haram','……처음 뵙겠습니다.');yield say('eoje','봐. 저 사람은 매일이 처음이야. 너는 그걸 견딜 수 있어? 나는 옆에 살면서 인사 한 번을 못 했어.');yield say('haram','못 견딜 것 같아. 그래서 매일 다시 할 거야. 견디는 게 아니라 인사하는 거니까.');yield say('eoje','말은 잘하지. 첫 번째도, 두 번째도 그렇게 말했어.');yield say('haru','저기, 두 분 싸우세요? 목도리가 똑같은데 친하게 지내시지…');yield say('eoje','누… 접수원님은 안에 들어가 계세요. 금방 끝나요.');yield setC('ego');yield mus('duel')}});
  A.on=[['clr_eo',function*(){yield mus('sad');yield wait(1);yield eojeAt(14,10,{id:'eo2'});yield say('eoje','…강해졌네. 혼자가 아니라서 그런가.');yield say('haram','너도 나잖아. 그러니까 알 거 아냐. 사실은 읽고 싶었다는 거.');yield say('eoje','……무서워. 읽었는데, 정말로 작별 인사면 어떡해.');yield quake(16);yield mus('final');yield say(null,'하람의 가방에서 편지가 혼자 떠올랐다. 거절 도장에서 검은 것이 쏟아져 나온다.');yield say('eoje','고요가… 편지를 삼키고 있어! 두 번이나 거절당한 별빛이야!');yield say('haram','그럼 세 번째는 받아야지. 다들, 이번 배달은 좀 커!');yield setC('un');yield wait(.3)}]];A.e('warp',14,12,{to:'sky',tx:15,ty:22,f:'un'})}},
 sky:{name:'하얀 하늘',theme:'blank',music:'final',w:32,h:30,make:A=>{A.o(15.5,14,11,9.4,'e',.05).r(14,21,4,3,'e');A.e('altar',11,21).e('braz',7,17,{lit:1,blue:1}).e('braz',23,17,{lit:1,blue:1}).e('braz',8,9,{set:'ulamp'}).e('braz',22,9,{set:'ulamp'}).es('bookpile',[[6,12],[25,12]]);
  en(A,'unread',[[15,8]],{g:'ur',wait:'ugo',see:30,keepA:1,arm:'ink',armF:'ulamp'});
  A.zone(8,8,16,15,{run:function*(){yield cam(15.5,9,1);yield say(null,'하얀 하늘 한가운데, 집채만 한 편지가 눈을 떴다. 봉인이 이빨처럼 벌어진다.');yield say('unread','읽지… 마… 읽으면… 끝나…');yield camB();yield say('sera','검은 막이 덮여 있어요! 푸른 불을 위쪽 화로에 옮기면 벗겨질 거예요!');yield say('haram','끝나지 않아. 답장을 쓸 거거든!');yield setC('ugo')}});A.on=[['clr_ur',function*(){yield wait(1.8);yield setC('fin')}]];A.zone(0,0,32,30,{f:'fin',end:1,now:1})}}}});
// ---------- 4-4 ----------
function credPlay(done){const el=$('cg');el.className='on cr';const c=[['별빛 우체국',1],['이야기 속에서 만난 사람들',2],...['haram','danpung','mio','tongtong','rua','geomun','baekseol','sera'].map(h=>[HERO[h].n]),['봉식 국장'],['요리장 국자'],['짐꾼 펭구'],['뜨개 할머니'],['도적왕 송이와 콩이'],['숲의 수호 사슴'],['파라오 모래냥'],['단풍의 엄마'],['반송국장 소복'],['어제'],['그리고 접수원, 하루',2],['배달해 주셔서 고맙습니다',1]];el.innerHTML=`<div class="cw">${c.map(([t,k])=>`<p class="${k==1?'b':k==2?'m':''}">${t}</p>`).join('')}</div><i class="nx">눌러서 마치기</i>`;const t0=Date.now(),fin=()=>{clearTimeout(tm);el.className='';el.innerHTML='';credPlay.x=null;done&&done()},tm=setTimeout(fin,31000);credPlay.x=fin;el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(Date.now()-t0>2500)fin()}}
const credits=()=>domStep(d=>credPlay(d),()=>credPlay.x&&credPlay.x());
stage('4-4',{w:4,n:'마지막 배달',lv:28,pos:[89.5,19.1],req:'4-3',nohard:1,nomis:1,team:['haram'],cg:[10],start:['hall',25,20],d:'전투는 없다. 배달할 편지가 세 통, 그리고 인사할 사람이 한 명 있다.',reward:'scarf',
 intro:function*(){yield wait(.6);yield say(null,'다음 날 아침. 우체국의 불이 전부 켜졌다.');yield say('haram','오늘 배달은 세 통. 다들 여기까지 받으러 왔네. 성질도 급하셔라.');yield say('haram','그리고… 마지막으로 접수대. 떨린다.')},
 outro:function*(){yield mus('haru');yield say('haru','어서 오세요! 하늘 우체국입니다.');yield wait(.5);yield say('haram','처음 뵙겠습니다. 우체부 하람이라고 합니다.');yield say('haru','처음 뵙겠습니다! 저는 접수원… 하루예요. 오늘 아침에 명찰이 새로 생겼더라고요. 이름이 예쁘죠?');yield say('haram','네. 세상에서 제일 예뻐요.');if(SAVE.f.eojl){yield say('haram','먼저, 배달이요. 오래 밀린 편지 한 묶음이에요. 우표는 제가 붙였어요.');yield say('haru','와, 천 통도 넘겠어요! 누가 쓰신 거예요?');yield say('haram','옥상에서 매일 접수원님을 보던 사람이요. 인사할 용기가 없었대요.');yield say('haru','“리본이 파란색이더라. 잘 어울려.” …어머. 매일 한 통씩 읽을래요. 매일 처음 읽는 것처럼 기쁠 거예요.')}yield say('haram','그리고 편지 한 통 접수하러 왔어요. 답장이에요. 많이 늦었지만요.');yield cg(10,['하루는 봉투를 받아 들고 한참을 바라보았다.','“하루에게. 배는 이제 안 떨어뜨려. 아마도.”',['haru','어라. 왜 눈물이 나지. 처음 뵙는 분인데.'],['haram','괜찮아요. 내일도 올게요. 모레도.'],['haru','이상하다.'],['haru','오늘은… 어제도 본 것 같아요.']]);yield credits();yield saveF('end')},
 areas:{hall:{name:'하늘 우체국 본관',theme:'office',music:'lobby',w:36,h:28,alt:(x,y)=>x>=20||(x>6&&x<14&&y<8),make:A=>{A.r(5,8,13,13,'o').r(18,13,3,2,'p').r(21,9,10,10,'p').r(23,11,6,6,'k').r(25,19,2,3,'p');
  A.e('rug',9,12,{fw:3,fh:3,flat:1,solid:false}).e('shelf',13,8).e('shelf',15,8).e('clock',6,8).e('books',5,10,{flip:1}).e('plant',5,8).e('plant',17,8).e('desk',5,14,{flip:1}).e('mapboard',5,19,{flip:1}).e('shelf',22,9).e('shelf',24,9).e('sorter',27,9).e('parcels',30,9).e('desk',21,11,{flip:1}).e('bannerst',10,8).e('cushion',16,19);
  const T=(x,y,s,l,o={})=>A.e('npc',x,y,Object.assign({s,talk:l},o));
  A.e('reception',9,9).e('npc',10,10,{s:'haru',mark:()=>hasF('dv_a&dv_b&dv_c')?'!':null,talk:()=>(function*(){if(hasF('dv_a&dv_b&dv_c'))yield setC('fin');else yield say('haram','(아직이다. 배달부터 끝내고, 제대로 인사하자.)')})()});
  A.e('pot',23,17,{pid:'a',n:'parcel1',s:.9,clue:'“받는 분: 뜨개 할머니. 손주 이름이 또렷하게 적혀 있다. 하루, 하람.”'}).e('pot',25,16,{pid:'b',n:'parcel1',s:.9,clue:'“받는 분: 송이, 콩이. 버섯 향이 난다. 봉투 뒤에 “영수증 재중”이라고 적혀 있다.”'}).e('pot',27,17,{pid:'c',n:'parcel1',s:.9,clue:'“받는 분: 파라오 모래냥. 봉투에 고양이 털이 붙어 있다.”'});
  const D=(x,y,s,w,h,ok,no,q={})=>A.e('npc',x,y,Object.assign({s,want:w,no,talk:h,ok:function*(){for(const l of ok)yield Array.isArray(l)?say(l[0],l[1]):say(s,l)}},q));
  D(7,17,'granny','a',['오늘은 꼭 직접 받고 싶어서 배를 타고 왔단다.'],['세상에. 하루, 하람. 그래, 그래. 3분 먼저 나온 녀석이 하루였지.','목도리가 짧다고 둘이 바꿔 매던 것도 생각난다. 우리 강아지들.',['haram','…다녀왔습니다, 할머니.']],'이건 내 편지가 아닌걸.');
  D(15,17,'songi','b',['크흠. 영수증 들고 왔다! 배달 1순위라고 했으니까!'],[['kid','아빠, 엄마 편지다! 글자가 있어!'],'…얼굴이 보인다. 웃고 있어. 그래, 이렇게 웃었지.','으허엉! 조각은 가져라! 이제 화장실 혼자 갈 수 있다!'],'이 몸의 편지가 아니다! 버섯 냄새가 안 나잖아!',{bs:['b1',8,.8]});A.e('npc',16,16,{s:'kid',talk:['형, 나 이제 글자 읽을 줄 알아! “하”랑 “람”만!']});
  D(16,12,'sphinx','c',['해가 지면 자고, 해가 뜨면 일어난다냥. 요즘은 그게 좋다냥.'],['집사의 두 번째 편지다냥! “곧 돌아간다. 간식 사 간다.”','간식이라니! 해가 빨리 져야 한다냥! 빨리 내일이 와야 한다냥!'],'집사 냄새가 안 난다냥.',{bs:['b3',8,.74]});
  T(13,11,'postm',['출근 도장은 찍었나? “하람. 출근 4회째.” 허허. 이번엔 제대로 세는구먼.','휴가 신청서는 언제든 받겠네. 삼 년짜리는 빼고.']);T(12,19,'cook',['오늘 점심은 하람 정식이다. 국물 많이.']);T(28,12,'peng',['하람 씨! 배에 브레이크 달았어요! 핸들도요! 순서가 이상한가요?']);T(24,13,'snowp',['반송 마을에 눈이 그쳤어! 덕분에 나는 조금 녹고 있지만!']);T(29,15,'foxma',['우리 단풍이는 지붕 위에 있단다. 네가 인사하는 걸 보면 울 것 같다고.']);T(7,13,'cat',['야옹. (접수대 쪽을 한 번 보고, 하람을 본다. 어서 가라는 눈이다.)']);T(22,15,'fairy',['쿨… 아, 엔딩이야? 다 끝나면 깨워 줘…']);
  coins(A,[[26,20],[19,14],[12,15],[8,20],[29,18]]);A.zone(0,0,36,28,{f:'fin',end:1,now:1})}}}});
// ---------- 지난 여정: 두 번째 하람의 이야기 (어려움 난이도에서 처음 열 때) ----------
(()=>{const H={
'1-3':[0,'삼 년 전. 도적단 소굴. 왕관이 아직 포크 두 개짜리였던 시절.','songi:꼬마야, 여긴 도적 소굴이다. 겁도 없냐?','haram:그 조각 하루만 빌려주세요. 영수증 써 드릴게요!','songi:영수증? 도적한테?','baekseol:…저 사람 진짜로 쓰고 있어.'],
'1-4':[0,'삼 년 전. 부엉이 유적.','tongtong:배달부 확인. 하람. 방문. 두 번째.','haram:두 번째? 나 처음인데… 아. 그렇구나. 나, 전에도 잊었구나.','haram:통통, 부탁 하나만. 세 번째가 오면 같이 가 줘. 그리고 물어봐도 말하지 말아 줘.','tongtong:기록. 완료. 통. …울고. 계십니까.','haram:눈에 이끼가 들어가서.'],
'1-5':[0,'삼 년 전. 속 빈 나무.','haram:사슴님, 이 편지들 좀 맡아 주세요. 이제 제 별빛으로는 다 못 지켜요.','deer:꺼지기 시작하면 어찌하랴.','haram:꺼지기 전에 삼켜 주세요. 뱃속은 따뜻하잖아요.','deer:허허. 이상한 배달부로구나.'],
'2-1':[0,'삼 년 전. 정오의 시장. 해가 멈추기 한 시간 전이었다.','haram:백설! 화가님이 우리 그려 준대요! 웃어요!','baekseol:웃고 있어.','haram:어디가요?','baekseol:…여기. 입꼬리.'],
'2-2':[0,'삼 년 전. 빛을 잃기 전의 신전.','-벽에 두 아이가 그려져 있었다. 하람은 한 아이의 얼굴 앞에서 오래 서 있었다.','haram:이 얼굴, 여기도 있네. 우체국 사진에서도, 출근부에서도 내가 다 지웠는데.','baekseol:지우지 마. 후회해.','haram:다음의 제가 이 얼굴을 먼저 보면, 편지를 열기도 전에 무너질 거예요.','-봉투칼이 벽을 긁는 소리가 오래 났다.'],
'2-3':[0,'삼 년 전. 끝나지 않는 정오가 시작된 날.','sphinx:안 받는다냥! 그 편지 읽으면 집사가 안 온다는 소리일 거다냥!','haram:읽기 싫으면 안 읽어도 돼요. 저도 한 통, 못 읽었어요.','sphinx:너도 무섭냐냥?','haram:네. 엄청요.','-그날 해가 멈췄다. 하람은 그게 자기 탓인 줄도 몰랐다.'],
'3-1':[0,'삼 년 전. 반송 마을. 백설과 하람은 처음으로 싸웠다.','baekseol:또 전부 내놓겠다는 거지. 그 얼굴이야.','haram:백설은 어떻게 그렇게 저를 잘 알아요?','baekseol:계속 봤으니까.'],
'3-2':[0,'삼 년 전. 얼어붙은 호수.','haram:여기서 누군가랑 스케이트를 탔던 것 같아요. 엄청 빠른 애였는데.','baekseol:기억이 돌아와?','haram:아뇨. 발이 기억하나 봐요.'],
'3-3':[0,'삼 년 전. 주인을 기다리는 창고.','-하람은 선반 뒤에 소포 하나를 숨겼다. 받는 사람은 하람. 보낸 사람도 하람.','haram:미래의 나야. 되도록 열지 마. …열겠지. 나니까.'],
'3-4':[0,'삼 년 전. 눈보라 고개의 표지판.','-“하나, 불에서 불로. 둘, 뛰지 말고 달릴 것.”','baekseol:뛰지 말고 달리는 건 뭐야.','haram:그러게요. 셋째 줄은 우리가 쓸까요?','-셋, 혼자 가지 말 것. 백설이 썼다.'],
'3-5':[0,'삼 년 전. 반송국.','sobok:서류가 한 장 모자라네.','haram:그럼 기다릴게요.','-사흘 뒤, 소복은 하람에게 담요를 던져 주었다. 서류에는 없는 일이었다.'],
'4-1':[0,'삼 년 전. 하늘 우체국 국장실.','haram:국장님. 세 번째의 저한테는 말하지 말아 주세요.','postm:……약속하지. 대신 자네도 하나 약속하게.','postm:다음에는, 혼자 하지 말게.','haram:그건 다음의 저한테 전해 주세요.','postm:말하지 말라면서.','haram:아. 그러네요.'],
'4-2':[0,'육 년 전. 첫 번째 여정이 끝난 날.','eoje:…여기가 어디지. 나는 왜 두건을 쓰고 있지.','-버려진 기억은 서고 구석에서 눈을 떴다. 아무도 이름을 불러 주지 않았다.','eoje:오늘이 있으면 어제도 있어야지. 그래. 나는 어제야.'],
'4-3':[0,'어제는 매일 밤 옥상에서 접수대를 내려다보았다.','eoje:오늘도 웃네. 오늘도 처음이라서.','eoje:…내가 인사하면, 그것도 처음이 되겠지.','-두건은 삼 년 동안 한 번도 계단을 내려가지 않았다.']};
for(const k in H)if(STG[k])STG[k].hint=()=>(function*(){for(const l of H[k].slice(1)){if(l[0]=='-'||!/^[a-z]+:/.test(l))yield say(null,l.replace(/^-/,''));else{const i=l.indexOf(':');const w=l.slice(0,i),t=l.slice(i+1);yield say(w,t)}}})()})();
// 지난 여정 이야기는 누렇게 바랜 화면으로
for(const k in STG){const h=STG[k].hint;if(h)STG[k].hint=()=>(function*(){yield tintS(1);yield wait(.6);yield*h();yield tintS(0)})()}

// ===== 월드 4 보강: 멈추지 않는 분류실, 멈춘 시계탑, 별을 봉인하는 방 =====
THEME.sort=Object.assign({},THEME.dark,{amb:[126,128,206,.46],wx:null});BACK.sort=BACK.dark;DRESS.sort=['parcels','sackL','crate','scrolls','parcels','barrel'];
THEME.clockw=Object.assign({},THEME.archive,{bg:'#140f1e',amb:[190,150,130,.4],fly:'#ffd27a',wx:null});BACK.clockw=['k6',.6,'rgba(70,36,12,.4)'];DRESS.clockw=['candle','scrolls','oldbook','crate'];
THEME.starr=Object.assign({},THEME.archive,{bg:'#080a24',amb:[116,130,220,.44],wx:null});BACK.starr=BACK.archive;DRESS.starr=['blueflame','floatbook','bookpile','scrolls','candle'];
Object.assign(NAME,{sortm:'분류기 3호',gclock:'괘종시계 뎅 할아범',eletter:'부치지 못한 편지'});Object.assign(VOICE,{sortm:140,gclock:120});
Object.assign(MEMO,{m15:{n:'분류실 근무 수칙',w:'4-1a',t:'“벨트 위에서 졸지 말 것. 졸면 어디로든 배달된다. 실제로 지난달에 요리장이 남쪽 섬까지 갔다. 본인은 휴가였다고 주장.”'},
 m16:{n:'시계탑 정비 기록',w:'4-2a',t:'“아홉 시 삼 분에서 멈춤. 고장 난 곳 없음. 태엽도 멀쩡함. 시계가 멈추기로 마음먹었다고밖에 볼 수 없음.”'},
 m17:{n:'여덟 개의 의자',w:'4-2b',t:'“봉인실에는 의자가 여덟 개다. 일곱 개에는 먼지가 앉았다. 오래전에는 여덟이 둘러앉아 별 하나를 나눠 들었다고 한다. 지금은 하루 혼자 여덟 번 앉는다.”'}});
// ---------- 4-1a 멈추지 않는 분류실 ----------
stage('4-1a',{w:4,n:'멈추지 않는 분류실',lv:24,pos:[38,57],req:'4-1',start:['belt',5,37],d:'불은 꺼졌는데 기계만 돌아간다. 하얀 편지를 받는 사람도 없이 나르고 또 나르고.',reward:'seal',par:330,
 intro:function*(){yield wait(.4);yield say(null,'지하로 가는 계단은 중간부터 무너져 있었다. 남은 길은 하나, 분류실을 지나는 길이다.');yield say('danpung','불은 다 꺼졌는데 기계는 왜 돌아?');yield say('tongtong','분류기 3호. 정지 명령을. 받은 적이. 없습니다. 성실합니다. 통.');yield say('haram','받는 사람도 없는 편지를 계속 나르고 있네. …누가 그만해도 된다고 말해 줘야겠다.')},
 areas:{belt:{name:'멈추지 않는 분류실',theme:'sort',music:'cave',w:52,h:46,
  belts:[{x:11,y:36,w:9,h:3,d:[1,0],sp:2.6},{x:33,y:35,w:8,h:3,d:[-1,0],sp:7.2,alt:['r1',[1,0],2.6]},{x:42,y:22,w:3,h:9,d:[0,1],sp:7.2,alt:['r2',[0,-1],2.6]},
   {x:16,y:14,w:7,h:1,d:[1,0],sp:2.2},{x:23,y:14,w:1,h:1,d:[1,0],sp:2.2,alt:['j1',[0,1]]},{x:24,y:14,w:6,h:1,d:[1,0],sp:2.2},{x:23,y:15,w:1,h:4,d:[0,1],sp:2.2}],
  make:A=>{A.r(2,33,9,9,'p').r(11,36,9,3,'p').r(20,31,13,12,'p').r(33,35,8,3,'p').r(41,31,8,11,'p').r(42,22,3,9,'p').r(38,12,11,10,'p').r(32,15,6,3,'p').r(12,9,20,14,'p').r(5,10,7,3,'p').r(2,6,3,13,'p').r(2,2,14,4,'p');
   A.e('sign',4,34,{txt:'분류실. 벨트가 가는 쪽으로 걸으면 빠르고, 거슬러 걸으면 못 간다. 빨간 벨트는 특히 못 간다.'}).e('sorter',3,33).e('parcels',9,33).e('altar',9,40);
   // 첫 방: 싸움과 방향 손잡이
   A.e('npc',26,33,{s:'sortm',id:'sm',pr:'sorter3',sc:1,fw:2,talk:()=>(function*(){const m=e_('sm');if(getF('bye')){yield say(m,'……퇴근. 처음입니다. 문은 어느 쪽입니까.');return}yield say(m,'수취인 불명. 수취인 불명. 수취인 불명. 다음 편지. 수취인 불명.');yield say('haram','몇 통이나 나른 거야?');yield say(m,'고요 이후. 이백육십만 통. 휴식 요청. 접수한 직원. 없음.')})()});
   en(A,'doll',[[24,35],[29,38]],{g:'a'});en(A,'tome',[[30,34]],{g:'a'});en(A,'crow',[[27,40]],{g:'a'});
   A.e('lever',31,33,{set:'r1',once:1,f:'clr_a',msg:'손잡이에 하얀 인형들이 매달려 있다. 먼저 떼어 내자.'}).e('star',21,42).e('crates',20,31).e('cabinet',23,31).e('chest',32,42,{loot:{gold:420,gem:30}});
   // 둘째 방: 프레스와 세로 벨트
   A.e('press',44,34,{per:2.6,r:1.5,off:.4}).e('press',44,38,{per:2.6,r:1.5,off:1.7}).e('lever',47,40,{set:'r2',once:1}).e('star',47,32).e('mapboard',41,41).e('sackL',48,36);en(A,'crow',[[46,36]]);en(A,'doll',[[42,40]]);
   // 셋째 방: 도장 병정
   A.e('altar',47,20).e('shelf',39,12).e('shelf',42,12).e('parcels',48,13);en(A,'stampg',[[43,16]],{g:'b',elite:'shield'});en(A,'tome',[[46,14],[40,19]],{g:'b'});A.e('gate',37,15,{f:'clr_b',ax:'x',fh:3}).e('stamp',48,12);
   // 갈림길: 소포 두 개를 두 발판으로 보낸다
   A.e('block',14,14).e('block',16,17).e('lever',21,11,{set:'j1'}).e('lever',13,20,{rst:1}).e('plate',30,14,{set:'pa',who:'block'}).e('plate',23,19,{set:'pb',who:'block'}).r(30,14,1,1,'p').e('sign',26,11,{txt:'갈림길 사용법. 소포 둘, 손잡이 하나. 둘 다 같은 길로 보내면 하나는 운다. 마음이 바뀌면 남쪽 손잡이로 처음부터.'}).e('desk',28,9).e('sorter',17,9).e('chest',30,21,{big:1,loot:{gold:700,item:'compass'}});
   A.e('gate',11,10,{f:'pa&pb',ax:'x',fh:3}).e('star',13,22);en(A,'crow',[[27,18],[19,20]]);
   A.secret(5,15,2,1,'p').r(7,14,3,5,'p').e('memo',8,15,{id:'m15'}).e('star',9,18).e('stamp',7,18);
   A.e('ladder',9,2,{solid:false}).e('warp',9,3,{to:'dead',tx:6,ty:14}).e('candle',15,2).e('stamp',3,17).e('parcels',2,8);
   coins(A,[[13,37],[17,37],[22,34],[28,41],[35,36],[39,36],[43,29],[43,25],[45,18],[34,16],[26,16],[20,13],[14,11],[7,11],[3,14],[4,4],[12,4]]);
   A.zone(21,32,11,10,{run:function*(){yield say(null,'“신규 소포 다섯. 분류를 시작합니다.” 어디선가 도장이 날아와 모두의 이마를 스쳤다.');yield say('danpung','나 “취급 주의”래.');yield say('mio','…“이미 반쯤 주무심”.');yield say('geomun','“반송 대상”이라니. 기계 주제에 사람을 볼 줄 아는군.');yield say('haram','나는 “사원”이다! 아직 기억해 주는구나!')}});
   A.on=[['clr_a',function*(){yield say('sera','저 손잡이, 벨트랑 이어져 있는 것 같아요.')}],['r1',function*(){yield say(null,'우우웅. 거꾸로 흐르던 벨트가 동쪽으로 돌기 시작했다.')}],['pa&pb',function*(){yield snd('stamp');yield say(null,'“분류 완료. 두 건.” 삼 년 만의 분류 완료에 기계가 잠시 말을 잃었다.');yield say('haram','서쪽 문이 열렸어!')}]]}},
 dead:{name:'갈 곳 없는 편지 보관실',theme:'sort',music:'sad',w:30,h:24,make:A=>{A.r(4,11,8,8,'p').r(12,13,3,3,'p').r(15,6,12,13,'p').r(17,8,8,8,'k');
   A.es('crates',[[5,11],[15,6],[23,6],[24,17]]).es('sackL',[[4,17],[26,12],[15,17]]).es('parcels',[[11,18],[20,18]]).e('candle',19,7).e('candle',22,7).e('altar',10,12).e('star',26,18).e('chest',16,18,{loot:{gold:500,gem:60}});
   A.e('npc',20,10,{s:'eletter',id:'el',pr:'letterb',sc:1.35,mark:()=>getF('rd')?null:'!',talk:()=>(function*(){if(getF('rd')){yield say(null,'묶음이 있던 자리에 동그랗게 먼지가 없다.');return}
     yield say(null,'우표도 주소도 없는 봉투가 끈으로 묶여 있다. 천 통이 넘는다. 글씨는 전부 하람의 글씨다.');yield say('haram','나는 이런 거 쓴 적 없는데.');yield say('baekseol','…투입구가 옥상에 있어. 거기서 떨어뜨리면 여기로 와.');yield wait(.4);yield say('haram','읽어 볼게.');
     yield say(null,'“접수원님께. 오늘은 리본이 파란색이더라. 잘 어울려. 옥상에서.”');yield say(null,'“접수원님께. 오늘 웃은 횟수 네 번. 세고 있던 건 아니야.”');yield say(null,'“접수원님께. 비가 와서 우산을 문 앞에 뒀는데 고양이가 가져갔어. 미안.”');yield say('mio','이 사람, 삼 년 동안 매일 썼어.');yield say(null,'“누나에게.” 그 뒤는 줄을 그어 지웠다. “접수원님께. 이건 안 부칠게.”');yield wait(.6);yield say('danpung','…어제구나.');yield say('geomun','무서운 녀석인 줄 알았더니. 우표 살 용기가 없었던 거군.');
     yield say('haram','우표가 없으면 기계는 갈 곳 없는 편지로 분류해. 규칙이니까.');yield say('haram','근데 나는 우체부잖아. 받는 사람이 누군지 아는데 그냥 지나갈 수는 없지.');yield doit(()=>{SAVE.f.eojl=1;save();got([['i_letter','부치지 못한 편지 묶음']]);sfx('stamp')});yield say('haram','내가 대신 배달할게. 조금 늦더라도.');yield setC('rd')})()});
   en(A,'doll',[[24,14],[17,14]],{g:'c',wait:'rd2'});en(A,'stampg',[[21,16]],{g:'c',wait:'rd2',elite:'swift'});en(A,'crow',[[25,9],[16,9]],{g:'c',wait:'rd2'});
   A.on=[['rd',function*(){yield wait(.4);yield quake(8);yield say(null,'“경고. 미분류 우편물 반출. 회수합니다.”');yield say('haram','분류할 필요 없어! 받는 사람은 내가 알아!');yield mus('battle');yield setC('rd2')}],['clr_c',function*(){yield mus('haru');yield wait(.5);yield say(null,'벽의 확성기가 지직거렸다. “수취인… 확인. 배달 담당… 하람. 분류… 완료.”');yield say('haram','수고했어, 3호. 이제 쉬어도 돼.');yield say(null,'위쪽에서 울리던 벨트 소리가 천천히 잦아들었다. 우체국이 처음으로 조용해졌다. 무섭지 않은 조용함이었다.');yield say('tongtong','동료의. 퇴근을. 축하합니다. 통.');yield doit(()=>{G.F.bye=1});yield say('sera','저 승강구로 내려가면 지하 기록실이에요.');yield setC('fin')}]];
   coins(A,[[6,13],[13,14],[18,16],[24,10],[25,15]]);A.e('ladder',26,7,{solid:false}).e('warp',26,8,{f:'fin',end:1})}}}});
// ---------- 4-2a 멈춘 시계탑 ----------
stage('4-2a',{w:4,n:'멈춘 시계탑',lv:26,pos:[52,42],req:'4-2',start:['low',6,35],d:'아홉 시 삼 분. 시계는 고장 난 적이 없다. 그저 누군가를 기다리다가 다시 가는 법을 잊었다.',reward:'boots',par:360,
 intro:function*(){yield wait(.4);yield say(null,'꼭대기로 가는 길은 시계탑 안을 지난다. 태엽이 반쯤 풀린 채 째깍, 째깍, 같은 자리에서 떨고 있다.');yield say('haram','아홉 시 삼 분에서 멈췄네.');yield say('danpung','그게 왜?');yield say('haram','…누나가 태어난 게 아홉 시 정각이야. 내가 아홉 시 삼 분이고.');yield say('rua','발판이 박자에 맞춰 나왔다 들어갔다 해. 박자는 나한테 맡겨. 하나, 둘, 지금!')},
 areas:{low:{name:'태엽의 방',theme:'clockw',music:'archive',w:44,h:44,make:A=>{
   A.r(2,31,9,9,'l').r(11,32,17,7,'x').r(14,34,3,3,'l').r(20,34,3,3,'l').r(26,31,10,9,'l').r(14,31,3,1,'x').r(14,29,3,2,'l').r(20,39,3,1,'x').r(20,40,3,2,'l');
   A.e('tbr',11,34,{fw:3,fh:3,cyc:[3.6,2.2,0]}).e('tbr',17,34,{fw:3,fh:3,cyc:[3.6,2.2,1.8]}).e('tbr',23,34,{fw:3,fh:3,cyc:[3.6,2.2,0]}).e('tbr',14,31,{fw:3,fh:3,cyc:[3.6,1.9,1.8]}).e('tbr',20,37,{fw:3,fh:3,cyc:[3.6,1.9,0]}).r(14,32,3,2,'x').r(20,37,3,2,'x');
   A.e('sign',4,32,{txt:'째깍 다리. 사라지기 전에는 깜빡인다. 떨어지면 시계 할아범이 도로 올려 준다. 조금 아프게.'}).e('brokenclock',2,33).e('altar',8,38).e('star',15,29).e('chest',21,41,{loot:{gold:460,gem:40}});
   en(A,'doll',[[30,34],[33,37]],{g:'a'});en(A,'crow',[[28,38],[34,33]],{g:'a'});en(A,'tome',[[31,32]],{g:'a',elite:'swift'});
   A.e('gate',30,30,{f:'clr_a',fw:3}).r(30,22,3,9,'l').e('stamp',35,39);
   // 멈춤 손잡이: 셋이 모두 나와 있을 때 멈춰야 건널 수 있다
   A.r(26,10,12,12,'l').r(12,12,14,7,'x').r(2,10,10,11,'l').e('tbr',21,14,{fw:5,fh:3,cyc:[2.6,1.3,0],frz:'hold'}).e('tbr',16,14,{fw:5,fh:3,cyc:[3.4,1.5,.6],frz:'hold'}).e('tbr',12,14,{fw:4,fh:3,cyc:[4.4,1.9,1.4],frz:'hold'});
   A.e('lever',28,12,{set:'hold'}).e('sign',30,11,{txt:'멈춤 손잡이. 당기면 이 방의 시간이 멎는다. 언제 당길지는 적지 않겠다. 그걸 적으면 시계가 아니다.'}).e('hourglass',35,11,{s:.7}).e('altar',36,20);
   A.e('item',4,12,{set:'t1',ic:'c_hour',nm:'작은 바늘'}).e('chest',3,18,{big:1,loot:{gold:700,item:'seal'}}).e('star',10,20).e('bookpile',2,10);en(A,'stampg',[[7,15]],{elite:'swift'});
   A.secret(38,14,2,1,'l').r(40,12,3,5,'l').e('memo',41,13,{id:'m16'}).e('star',42,16);
   A.e('ladder',37,10,{solid:false}).e('warp',36,12,{to:'mid',tx:6,ty:32});
   coins(A,[[5,36],[15,35],[21,35],[29,33],[31,27],[28,19],[33,14],[23,15],[18,15],[14,15],[8,11],[9,18]]);
   A.zone(27,11,10,8,{run:function*(){yield say('tongtong','다리 셋. 박자가. 모두 다릅니다. 통.');yield say('haram','손잡이는 하나인데 다리는 셋이네. …조금 지켜보자.')}});
   A.on=[['t1',function*(){yield say('haram','작은 바늘이다! 생각보다 크네. 나만 해.')}]]}},
 mid:{name:'추의 방',theme:'clockw',music:'archive',w:46,h:42,make:A=>{
   A.r(3,28,8,9,'l').r(11,27,16,11,'x').r(27,27,10,11,'l').r(29,13,6,14,'x').r(26,3,14,10,'l').r(12,3,14,9,'x').r(3,3,9,10,'l');
   A.e('raft',11,31,{w:3,h:3,path:[[11,31],[24,31]],auto:1,sp:3.4,n:'h4'}).e('raft',30,24,{w:3,h:3,path:[[30,24],[30,19,{set:'mw',wait:'clr_mw'}],[30,13]],sp:2.6,n:'h4'});
   A.e('sign',4,29,{txt:'시계추 승강대. 왼쪽 끝과 오른쪽 끝에서 잠깐 쉰다. 위로 가는 추는 올라서면 움직인다.'}).e('altar',9,35).e('star',5,36).e('brokenclock',8,28);
   en(A,'doll',[[31,31],[34,35]],{g:'b'});en(A,'stampg',[[33,29]],{g:'b',elite:'shield'});en(A,'crow',[[29,36]],{g:'b'});A.e('chest',36,37,{loot:{gold:480,gem:50}}).e('stamp',28,28);
   en(A,'crow',[[29,17],[34,21]],{g:'mw',wait:'mw',kp:1.3,hp:.65,lv:-5});en(A,'crow',[[31,15]],{g:'mw',wait:'mw',kp:1.3,hp:.8,lv:-4});
   A.e('item',38,5,{set:'t2',ic:'c_hour',nm:'큰 바늘'}).e('bookshelf',28,3).e('star',39,12);en(A,'tome',[[30,6],[36,9]]);
   A.r(18,6,3,3,'l').e('tbr',21,6,{fw:5,fh:3,cyc:[4,2.6,0]}).e('tbr',12,6,{fw:6,fh:3,cyc:[4,2.6,2]}).e('item',5,5,{set:'t3',ic:'i_dustjar',nm:'시계추'}).e('chest',4,11,{loot:{gold:300,gem:70}}).e('star',10,4).e('candle',3,3);en(A,'doll',[[7,9]],{elite:'burst'});
   A.e('gate',36,3,{f:'t1&t2&t3',fw:2}).r(36,1,2,2,'l').e('warp',36,1,{to:'face',tx:14,ty:22,sty:'none'}).e('warp',37,1,{to:'face',tx:14,ty:22,sty:'none'});
   coins(A,[[6,30],[30,33],[34,31],[29,9],[33,11],[37,7],[19,7],[8,6],[5,8]]);A.e('altar',36,29);
   A.on=[['mw',function*(){yield say('danpung','올라가다 말았어! 위에서 까마귀가 매달려 있잖아!')}],['clr_mw',function*(){yield say('rua','흔들흔들하는 무대는 처음이었어. 나쁘지 않은데?')}],['t2',function*(){yield say('danpung','큰 바늘 찾았다. 이걸로 꼬치 구우면 백 명은 먹겠다.')}],['t3',function*(){yield say('mio','추가 따뜻해. 베고 자도 될까.');yield say('haram','돌려줘야지!')}],['t1&t2&t3',function*(){yield say('haram','셋 다 모았어. 위로 올라가자. 북쪽 문이 열렸을 거야.')}]]}},
 face:{name:'시계판',theme:'clockw',music:'sad',w:30,h:30,make:A=>{A.o(14.5,14,10.6,9.8,'l',.03).o(14.5,14,8.4,7.6,'k',.03).r(12,21,5,5,'l');
   A.es('stlamp',[[6,8],[22,8],[6,19],[22,19]]).e('altar',10,22).e('star',18,23).e('hand',14,14,{len:9.4,sp:.62,f:'go'});
   A.e('npc',14,5,{s:'gclock',id:'gc',pr:'gclock',sc:1.2,mark:()=>getF('put')?null:'!',talk:()=>(function*(){const c=e_('gc');if(getF('put')){yield say(c,getF('fin')?'뎅. 아홉 시 육 분이다. 좋은 시각이구나.':'삼 분이다! 버티거라!');return}
     yield say(c,'……뎅. 누가 바늘을 들고 왔구나.');yield say('haram','할아버지가 시계예요?');yield say(c,'뎅 할아범이라 부르거라. 고장 난 줄 알았지? 고장 난 적은 한 번도 없다.');yield wait(.3);yield say(c,'그날 접수대 앞에서 한 아이가 울었다. 누나가 자기 이름을 잊었다고. 너무 서럽게 울어서, 삼 분만 기다려 주기로 했다.');yield say(c,'삼 분이 지나면 조금은 나아질 줄 알았지. 그런데 삼 분이 지나도, 삼 년이 지나도 울더구나.');yield say(c,'기다리다 보니 다시 가는 법을 잊었다. 바늘도 떼어 버렸다. 볼 때마다 마음이 급해져서.');yield wait(.4);yield say('haram','……저 때문에 멈춰 주신 거예요?');yield say(c,'시계가 할 수 있는 다정한 일이 그것뿐이라서.');yield say('haram','고맙습니다. 근데 이제 괜찮아요. 저, 가야 할 데가 있거든요.');yield say(c,'그래. 그럼 바늘을 다오. 멈췄던 삼 분이 한꺼번에 지나갈 게다. 밀린 시간은 거칠어. 꽉 잡거라.');yield setC('put')})()});
   en(A,'doll',[[9,9],[20,10],[10,18]],{g:'w1',wait:'go'});en(A,'crow',[[19,17]],{g:'w1',wait:'go'});
   en(A,'tome',[[8,13],[21,14]],{g:'w2',wait:'g2'});en(A,'stampg',[[14,19]],{g:'w2',wait:'g2',elite:'swift'});en(A,'crow',[[11,8],[18,8]],{g:'w2',wait:'g2'});
   en(A,'stampg',[[9,15],[20,15]],{g:'w3',wait:'g3',elite:'shield'});en(A,'doll',[[14,18],[12,9],[17,9]],{g:'w3',wait:'g3',elite:'swift'});
   A.zone(8,8,14,12,{run:function*(){yield say('danpung','여기가 시계판 위구나. 바늘이 하나도 없어.');yield say('haram','저기 커다란 괘종시계가 있어. 말을 걸어 보자.')}});
   A.on=[['put',function*(){yield snd('bell');yield quake(12);yield say(null,'뎅. 커다란 바늘이 돌기 시작했다. 시계 밑에 쌓여 있던 고요가 떠밀려 올라온다.');yield say('geomun','바늘에 맞으면 아프겠는데. 저놈들도 마찬가지고.');yield setC('go');yield mus('battle')}],
    ['clr_w1',function*(){yield snd('bell');yield say(null,'뎅. 일 분이 지났다.');yield say('haram','누나가 그랬어. 자기가 삼 분 먼저 태어나서, 삼 분 더 심심했다고.');yield setC('g2')}],
    ['clr_w2',function*(){yield snd('bell');yield say(null,'뎅. 이 분이 지났다.');yield say('haram','그래서 내가 태어났을 때 이렇게 말했대. “왜 이제 와.”');yield setC('g3')}],
    ['clr_w3',function*(){yield mus('haru');yield snd('bell');yield doit(()=>{G.F.go=0;G.flash=.3});yield wait(.6);yield say(null,'뎅. 삼 분이 지났다. 아홉 시 육 분.');yield say(e_('gc'),'……육 분이다. 삼 년 만에 육 분이야.');yield say('haram','삼 분 늦는 건 괜찮아. 근데 삼 년은 너무 늦었네. 누나가 또 그러겠다. 왜 이제 오냐고.');yield say(e_('gc'),'그럼 뛰거라, 배달부. 시계는 이제 안 기다린다.');yield say('haram','네! …할아버지, 기다려 주셔서 고마웠어요.');yield say(null,'종소리가 탑을 타고 위로 올라갔다. 꼭대기 어딘가에서 누군가 고개를 들었을지도 모른다.');yield setC('fin')}]];
   A.e('warp',14,7,{f:'fin',end:1});coins(A,[[9,12],[19,12],[14,17],[12,24]])}}}});
// ---------- 4-2b 별을 봉인하는 방 ----------
const LOGN={c1:['스케이트','“내일 잊을 것: 스케이트 타는 법. 괜찮다. 안 타면 되니까.”','별자리 속에서 두 아이가 얼음 위를 달렸다. 앞선 아이가 뒤를 돌아보고 웃었다.'],c2:['자장가','“내일 잊을 것: 자장가 2절. 괜찮다. 하람이가 3절까지 안다.”','이불 속의 두 아이. 한 아이가 노래하고, 한 아이는 1절이 끝나기도 전에 잠들었다.'],c3:['할머니 댁','“내일 잊을 것: 할머니 댁 가는 길. 괜찮다. 하람이랑 같이 가면 된다.”','숲길을 걷는 두 아이. 목도리가 짧다고 서로 바꿔 매는 중이다.']};
const starScn=(k,...L0)=>[k,function*(){yield wait(.4);yield mus('haru');yield doit(()=>{fx('pillar',L().x,L().y,{s:320,d:1})});yield say(null,'별이 모두 이어지자 바닥에 그림이 떠올랐다. '+LOGN[k][2]);yield say(null,'옆에 놓인 수첩. '+LOGN[k][1]);yield*(function*(){for(const[w,t]of L0)yield say(w,t)})();yield mus('archive')}];
stage('4-2b',{w:4,n:'별을 봉인하는 방',lv:26,pos:[66,34.5],req:'4-2a',start:['obs',19,37],d:'하루가 혼자 별을 만들던 방. 별 하나에 기억 하루치. 수첩에는 내일 잊을 것이 적혀 있다.',reward:'starst',par:330,
 intro:function*(){yield wait(.4);yield say(null,'옥상 바로 아래, 천장이 유리로 된 방. 바닥에 별들이 박혀 있다.');yield say('sera','봉인실이에요. 편지에 붙일 별빛을 여기서 만들어요. 별과 별을 이으면 별빛이 되고, 별빛이 편지를 지켜요.');yield say('haram','누나가 매일 여기서 일했구나.');yield say('mio','바닥의 별, 이어진 것끼리만 밟아야 하나 봐. 한 번씩만.')},
 areas:{obs:{name:'봉인실',theme:'starr',music:'archive',w:44,h:44,make:A=>{
   A.r(15,33,10,8,'l').r(18,30,4,3,'l').r(13,19,15,11,'l').r(8,22,5,3,'l').r(1,12,10,16,'l').r(28,22,5,3,'l').r(31,10,12,18,'l').r(18,16,4,3,'l').r(13,4,15,12,'l');
   A.e('sign',16,34,{txt:'봉인 순서. 하나, 이어진 것은 이어진 대로. 둘, 지나온 별은 돌아보지 않는다. 셋, 다 켜지면 별빛 하나. 넷, 기억 하루치를 낸다. (넷째 줄은 아주 작게 적혀 있다.)'}).e('notedesk',22,33).e('candle',15,33).e('altar',17,39);
   // 별자리 1: 디귿
   A.es('spad',[[17,27,{id:1}],[17,25,{id:2}],[17,23,{id:3}],[19,23,{id:4}],[21,23,{id:5}],[23,23,{id:6}],[23,25,{id:7}]],{g:'c1'});A.e('notedesk',26,20,{flip:1}).e('bookshelf',14,19).e('star',26,28).e('stamp',13,29);
   A.e('gate',12,22,{f:'c1',ax:'x',fh:3}).e('gate',28,22,{f:'c1',ax:'x',fh:3});
   // 별자리 2: 서쪽 (여덟 별)
   A.es('spad',[[3,25,{id:11}],[3,23,{id:12}],[5,23,{id:13}],[5,25,{id:14}],[7,25,{id:15}],[7,23,{id:16}],[7,21,{id:17}],[5,21,{id:18}],[3,21,{id:19}]],{g:'c2',f:'clr_l'});en(A,'tome',[[4,17],[8,16]],{g:'l'});en(A,'doll',[[6,19]],{g:'l',elite:'swift'});en(A,'crow',[[3,20],[9,20]],{g:'l'});A.e('bed',2,12).e('cushion',5,13).e('chest',9,13,{loot:{gold:520,gem:60}}).e('star',2,27).e('blueflame',10,12);
   // 별자리 3: 동쪽 (열두 별)
   A.es('spad',[[34,25,{id:21}],[36,25,{id:22}],[38,25,{id:23}],[40,25,{id:24}],[34,23,{id:25}],[36,23,{id:26}],[40,23,{id:28}],[34,21,{id:29}],[36,21,{id:30}],[38,21,{id:31}],[40,21,{id:32}],[38,19,{id:33}]],{g:'c3',f:'clr_r'});en(A,'stampg',[[37,15]],{g:'r',elite:'shield'});en(A,'crow',[[34,14],[40,17]],{g:'r'});en(A,'doll',[[35,18],[39,13]],{g:'r'});A.e('mapboard',36,10).e('laundry',32,10).e('chest',42,11,{big:1,loot:{gold:800,item:'night'}}).e('star',42,27).e('blueflame',31,11);
   A.e('gate',18,18,{f:'c2&c3',fw:4});
   A.es('chair',[[15,7],[15,10],[15,13],[25,7],[25,10],[25,13],[18,5],[22,5]]).e('rug',18,8,{fw:4,fh:4,flat:1,solid:false}).e('noteboard',13,4).e('memo',24,6,{id:'m17'}).e('star',14,15).e('stamp',27,15);
   A.secret(28,6,2,1,'l').r(30,4,4,5,'l').e('chest',32,5,{big:1,loot:{gold:900,gem:90}}).e('stamp',33,8);
   A.zone(16,6,9,8,{run:function*(){yield say(null,'둥글게 놓인 의자 여덟 개. 일곱 개에는 먼지가 앉았고, 하나만 닳아서 반들반들하다.');yield say('sera','…옛날에는 여덟 명이 함께 봉인했대요. 별 하나를 여덟이 나눠 들었다고.');yield say('haram','그럼 한 사람 몫은 얼마나 돼요?');yield say('sera','하루의 여덟 조각 중 하나요. 양치질한 기억 정도예요. 없어져도 아무도 몰라요.');yield wait(.4);yield say('haram','그걸 누나는… 혼자서.');yield say(null,'책상 위에 수첩의 마지막 장이 펼쳐져 있다. “내일 잊을 것: 하람이 이름.” 그 아래에 줄을 긋고 다시 썼다. “이건 맨 마지막에.”');yield say('baekseol','…끝까지 안 내려고 했네.');yield say('haram','천장으로 올라가 볼래요. 여덟 개짜리 별자리가 아직 남아 있대요.');yield setC('up')}});
   A.e('ladder',20,4,{solid:false}).e('warp',20,6,{to:'ceil',tx:14,ty:22,f:'up'});
   A.on=[starScn('c1',['haram','누나가 진짜 빨랐어. 내가 늘 졌어.'],['danpung','야, 나 너랑 탔을 때는 내가 이겼다?'],['haram','단풍은 반칙했잖아.']),starScn('c2',['haram','…2절을 잊어서, 매일 1절만 두 번 불러 줬구나. 나는 그게 원래 그런 노래인 줄 알았어.'],['rua','3절은 어떻게 끝나?'],['haram','“아침에 또 만나자”로 끝나.']),starScn('c3',['haram','할머니 댁은 이제 같이 가면 되겠다. 내가 길을 알아.']),
    ['clr_l',function*(){yield say('mio','바닥에 별이 떠올랐어. 아홉 개. 시작하는 자리를 잘 골라야겠다.')}],['clr_r',function*(){yield say('tongtong','별. 열두 개. 막다른 별. 하나. 막다른 곳에서. 시작하거나. 끝내십시오. 통.')}],['c2&c3',function*(){yield say('haram','북쪽 문이 열렸어.')}]];
   coins(A,[[18,36],[22,38],[19,31],[15,21],[25,27],[9,23],[4,15],[30,23],[33,13],[41,14],[19,17],[20,14],[16,14]])}},
 ceil:{name:'별이 가까운 천장',theme:'deck',music:'sad',w:30,h:30,make:A=>{A.o(14.5,14,10,9,'l',.04).o(14.5,14,7.4,6.6,'k',.04).r(12,20,5,6,'l');A.es('stlamp',[[6,8],[22,8],[6,20],[22,20]]).e('altar',10,21).e('star',18,24);
   en(A,'doll',[[10,10],[19,10]],{g:'z',wait:'zg',elite:'swift'});en(A,'stampg',[[14,8]],{g:'z',wait:'zg',elite:'burst'});en(A,'crow',[[8,14],[21,14]],{g:'z',wait:'zg'});en(A,'tome',[[14,18]],{g:'z',wait:'zg'});
   const W8=[['danpung',14,8,'이 별 내가 들게. 가볍네! …여우는 원래 뭘 잘 들고 도망가거든.'],['mio',18,9,'잠든 기억 하나면 돼? 그건 넘쳐. 얼마든지 가져가.'],['tongtong',20,13,'우체통은. 받는 것이. 직업입니다. 통.'],['rua',18,17,'혼자 추는 춤도 좋지만, 군무가 훨씬 멋있어.'],['geomun',14,18,'훔치지 않고 그냥 받는 건 처음이다. 기분이 이상하군.'],['sera',10,17,'같이 들면 하나도 안 무거워요. 40킬로그램도요. …아무것도 아니에요.'],['baekseol',8,13,'…이번에는 나도 들게 해 줘. 저번에는 보기만 했으니까.'],['haram',10,9,'…그럼 마지막은 나. 여덟 개다.']];
   W8.forEach(([h,x,y,t],i)=>{A.e('spad',x,y,{g:'w8',id:40+i,f:'clr_z',nl:1});A.zone(x-.1,y-.1,1.2,1.2,{f:'clr_z'+(i==7?'&'+W8.slice(0,7).map((_,j)=>'h'+j).join('&'):''),run:function*(){yield say(h,t);yield setC('h'+i)}})});
   A.zone(9,9,12,10,{run:function*(){yield say('haram','하늘이 손에 닿을 것 같아.');yield say(null,'유리 천장 너머에서 하얀 것들이 별자리로 몰려들었다. 별빛이 고픈 고요다.');yield setC('zg');yield mus('battle')}});
   A.on=[['clr_z',function*(){yield mus('sad');yield say(null,'바닥에 별 여덟 개가 떠올랐다. 어떤 선으로도 이어져 있지 않다.');yield say('haram','이건 어떻게 이어? 혼자서는 다 못 밟겠는데.');yield say('sera','혼자 하는 별자리가 아니니까요.');yield say(null,'별을 하나씩 밟아 보자. 순서는 상관없다. 하람의 별은 맨 나중에.')}],
    [W8.map((_,j)=>'h'+j).join('&'),function*(){yield mus('haru');yield doit(()=>{for(const e of G.ents)if(e.k=='spad')e.on=1;setF('w8');G.flash=.5;sfx('star');fx('pillar',14.5,14,{s:420,d:1.2})});yield wait(.8);yield say(null,'여덟 별 사이로 한꺼번에 선이 이어졌다. 편지를 나르는 마차 모양이다.');yield say('danpung','어, 됐다! 근데 나 뭐 잊은 거야?');yield say('sera','오늘 아침에 양말을 어느 쪽부터 신었는지요.');yield say('danpung','…그걸 알고 있었다는 게 더 놀라운데?');yield wait(.4);yield say('haram','이렇게 쉬운 거였어. 여덟이 있으면.');yield say('haram','누나도, 첫 번째 나도, 두 번째 나도. 아무도 도와 달라는 말을 안 했구나.');yield say('baekseol','말하면 되는 거였는데.');yield say('haram','네. …이번에는 말할게요.');yield say(null,'위에서 발소리가 멈췄다. 누군가 옥상에서 이쪽을 내려다보고 있다.');yield setC('fin')}]];
   A.e('warp',14,13,{f:'fin',end:1})}}}});
WORLD[4].st=['4-1','4-1a','4-2','4-2a','4-2b','4-3','4-4'];STG['4-2'].req='4-1a';STG['4-3'].req='4-2b';STG['4-3'].pos=[79,28];STG['4-1'].pos=[22,73];STG['4-2'].pos=[70,66];STG['4-4'].pos=[89.5,21.5];
Object.assign(GOAL,{'4-1a':[['clr_a','분류실의 백지 인형 물리치기'],['r1','거꾸로 흐르는 빨간 벨트 건너기'],['clr_b','두 번째 손잡이로 북쪽에 올라가 도장 병정 물리치기'],['pa&pb','소포 두 개를 두 발판으로 보내기'],['@dead','서쪽 문을 지나 보관실로 들어가기'],['rd','끈으로 묶인 편지 살펴보기'],['clr_c','편지를 되찾으려는 고요 물리치기'],[0,'푸른 별 발판으로 가기']],
 '4-2a':[['clr_a','째깍 다리를 건너 적 물리치기'],['t1','멈춤 손잡이로 다리를 세우고 작은 바늘 찾기'],['@mid','위층 추의 방으로 올라가기'],['clr_b','추를 타고 건너가 적 물리치기'],['t2','위로 가는 추를 타고 큰 바늘 찾기'],['t3','서쪽 끝에서 시계추 찾기'],['@face','시계판으로 올라가기'],['put','괘종시계에게 말 걸기'],['clr_w3','도는 바늘을 피하며 삼 분 버티기'],[0,'푸른 별 발판으로 가기']],
 '4-2b':[['c1','첫 번째 별자리 잇기'],['c2&c3','서쪽과 동쪽의 별자리 잇기'],['up','의자 여덟 개가 있는 방 살펴보기'],['@ceil','천장으로 올라가기'],['clr_z','별자리로 몰려든 고요 물리치기'],['w8','별 여덟 개를 하나씩 밟기'],[0,'푸른 별 발판으로 가기']]});

// ===== 월드 3 보강: 뭉치의 마지막 썰매, 반송품으로 위장하기 =====
Object.assign(MEMO,{m18:{n:'썰매 운행표',w:'3-2a',t:'“기사: 뭉치. 근속 13년. 지각 0회. 결근 0회. 비고: 3년 전부터 퇴근도 0회. 언덕에서 안 내려옴.”'},
 m19:{n:'국장의 처리 대기함',w:'3-4a',t:'“이 물건은 규정상 이번 달에 폐기한다.” 줄을 긋고 “다음 달에.” 또 줄을 긋고 “다음 달에.” 서른여섯 번 이어진다.'}});
Object.assign(NAME,{gyb:'반송국 경비원',fgu:'정문 경비원'});Object.assign(VOICE,{gyb:150,fgu:150});SPN.fgu=['e5',12];SPN.gyb=['e5',12];
const HILL1=[[9,9],[50,9],[50,42],[88,42],[88,70]],HILL2=[[9,9],[9,46],[52,46],[52,80],[96,80],[96,116]];
stage('3-2a',{w:3,n:'뭉치의 마지막 썰매',lv:17,pos:[49.5,66.5],req:'3-2',start:['base',6,22],d:'창고로 가는 길이 눈에 묻혔다. 남은 방법은 열세 살 썰매개와 가파른 언덕뿐이다.',reward:'fur',par:270,
 intro:function*(){yield wait(.4);yield say(null,'창고로 가는 길이 눈에 파묻혀 있었다. 표지판 꼭대기만 겨우 보인다.');yield say('danpung','돌아가면 사흘은 걸리겠는데.');yield say('haram','저기 언덕 위에 썰매가 있어! 개도 한 마리 있고!')},
 areas:{base:{name:'언덕 위 썰매장',theme:'snow',music:'snow',w:40,h:34,make:A=>{A.o(6,22,4.6,4.2,'n').p([[6,22],[17,18]],2.6,'n').o(20,17,7.6,6.4,'n').r(17,14,7,6,'r').p([[20,12],[20,6]],2.2,'n').o(20,5,5,3.8,'n').p([[24,20],[31,25]],2.4,'n').o(32,26,5,4.4,'n').p([[27,15],[33,12]],2.4,'n').o(34,11,3.8,3.6,'n');
   A.e('cabin',15,11,{ko:-.3}).e('snlamp',17,20).e('snlamp',24,14).e('sncamp',22,20).e('altar',15,19).e('snfence',26,12).e('sign',9,20,{txt:'뭉치 썰매. 요금은 쓰다듬기 한 번. 두 번은 덤.'}).e('snmail',14,16);
   A.e('npc',20,16,{s:'husky',id:'dog',mark:()=>getF('p1&p2'.split('&')[0])&&getF('p2')&&!getF('rdy')?'!':null,talk:()=>(function*(){if(getF('rdy')){yield say('husky','멍! (썰매 앞에서 앞발을 동동 구른다.)');return}if(getF('p1')&&getF('p2')){yield say(null,'목줄을 채우고 방울을 달아 주었다. 뭉치가 허리를 쭉 폈다. 열세 살로는 안 보인다.');yield say('husky','멍!');yield say('haram','같이 가 줄 거야? 딱 한 번만 부탁할게.');yield say(null,'뭉치가 성큼성큼 걸어가 썰매 앞에 섰다. 그 자리가 원래 자기 자리라는 듯이.');yield setC('rdy');return}yield say('husky','……킁. (남쪽 하늘을 보고 있다. 하람 쪽은 한 번만 돌아본다.)');yield say('danpung','무시당했다.');})()});
   A.e('npc',23,17,{s:'pengb',talk:()=>(function*(){if(getF('rdy')){yield say('pengb','뭉치가 저렇게 신난 거 처음 봐. 형, 꼭 잡아. 얘는 느리게 뛰는 법을 몰라.');return}yield say('pengb','뭉치는 삼 년째 저기 앉아 있어. 주인 할아버지가 바다 건너 병원에 갔거든.');yield say('pengb','금방 온다고 했대. 뭉치는 “금방”이 얼마인지 몰라서 계속 기다리는 거야.');yield say('haram','…목줄이랑 방울은 어디 갔어?');yield say('pengb','눈토끼들이 훔쳐 갔어. 하나는 북쪽 굴에, 하나는 동쪽 숲에. 방울 소리가 나면 뭉치가 일어날 텐데.');yield setC('met')})()});
   A.e('npc',28,19,{s:'pengb',id:'go',pr:'dsled',f:'rdy',talk:()=>(function*(){yield say('haram','다들 꽉 잡아! 뭉치야, 가자!');yield say('mio','나 자는 동안 도착하면 깨워 줘. 아니, 깨우지 마.');yield setC('ride')})()});
   en(A,'hare',[[18,5],[22,4]],{g:'a'});en(A,'hedge',[[20,7]],{g:'a'});A.e('item',20,3,{set:'p1',ic:'c_collar',nm:'낡은 목줄',f:'clr_a'}).e('igloo',16,3).e('star',24,6);
   en(A,'hare',[[31,24],[34,28]],{g:'b',elite:'swift'});en(A,'yeti',[[33,25]],{g:'b'});A.e('item',35,26,{set:'p2',ic:'c_bell',nm:'썰매 방울',f:'clr_b'}).e('snbare',30,28).e('chest',31,29,{loot:{gold:380,gem:40}});
   en(A,'frozen',[[34,10],[36,12]]);A.e('chest',35,9,{loot:{gold:260,item:'bellc'}}).e('star',37,11);
   A.secret(4,17,2,1,'n').o(5,14.5,2.4,2.2,'n').e('memo',5,13,{id:'m18'}).e('stamp',4,15);coins(A,[[8,24],[13,20],[18,20],[25,17],[20,9],[28,22],[33,29],[30,13]]);
   A.on=[['p1',function*(){yield say('haram','목줄이 많이 닳았네. 가운데가 실처럼 가늘어.')}],['p2',function*(){yield snd('bell');yield say(null,'딸랑. 언덕 위에서 뭉치가 벌떡 일어났다.')}],['ride',function*(){yield fadeO(.4);yield doit(()=>{G.tasks.push({t:.05,fn(){enterArea('hill1',9.5,9.5);$('blk').style.opacity=0}})})}]]}},
  hill1:{name:'첫 번째 내리막',theme:'snow',music:'battle',w:100,h:80,sled:{path:HILL1,v:6.6,end:['hill2',9,9]},make:A=>{track(A,HILL1,8.4,11);coins(A,[[16,9],[24,11],[33,7],[41,10],[50,17],[48,26],[51,35],[58,42],[67,40],[77,44],[88,50],[86,58],[89,64]]);A.e('star',46,6).e('star',84,38).r(66,38,4,9,'x').e('ramp',64,38,{w:2,h:9})}},
  hill2:{name:'눈사태 비탈',theme:'pass',music:'boss',w:108,h:126,sled:{path:HILL2,v:7.2,av:5.9,end:['foot',6,12]},make:A=>{track(A,HILL2,8.8,29,[[74,88],[128,142],[196,210]]);A.r(26,41,4,11,'x').e('ramp',24,41,{w:2,h:10}).r(47,66,11,4,'x').e('ramp',47,64,{w:10,h:2}).r(91,96,11,4,'x').e('ramp',91,94,{w:10,h:2});coins(A,[[9,18],[11,28],[7,38],[18,46],[36,44],[44,48],[52,56],[50,76],[62,80],[73,78],[84,82],[96,88],[98,106],[95,112]]);A.e('star',13,42).e('star',56,50).e('star',92,76)}},
  foot:{name:'언덕 아래',theme:'snow',music:'sad',w:34,h:28,make:A=>{A.o(6,12,4.4,4,'n').p([[6,12],[15,13]],2.8,'n').o(18,13,7,6,'n').p([[24,14],[30,14]],2.4,'n').o(30,14,3.2,3.2,'n');A.e('snlamp',14,8).e('snlamp',23,9).e('altar',12,17).e('letters',20,8).e('snbush',4,9).e('chest',17,19,{loot:{gold:420,gem:50}}).e('star',30,12).e('stamp',5,15);
   A.e('npc',8,11,{s:'husky',id:'dog',talk:['멍! (끊어진 목줄을 한 번 보고, 하람을 본다.)','(목을 긁어 주자 눈을 가늘게 뜬다. 줄이 없는 목은 13년 만인 것 같다.)']}).e('dsled',4,13);en(A,'yeti',[[20,11],[17,17]],{g:'c',wait:'cg'});en(A,'hare',[[22,15],[14,10]],{g:'c',wait:'cg'});en(A,'frozen',[[19,16]],{g:'c',wait:'cg'});
   A.zone(0,0,34,28,{run:function*(){yield wait(.3);yield say(null,'눈보라가 가라앉았다. 모두 살아 있다. 다람쥐 한 마리가 배낭에서 기어 나왔다.');yield say('danpung','쟤는 언제 탔어?!');yield say('mio','…깨우지 말랬더니 진짜 안 깨웠네. 재밌었어?');yield wait(.3);yield snd('hit');yield say(null,'툭.');yield say(null,'뭉치의 목줄이 끊어졌다. 13년 동안 한 번도 끊어진 적 없던 줄이다.');yield say('husky','……킁?');yield say('haram','미안해, 뭉치야. 내가 너무 무리하게…');yield say(null,'뭉치는 끊어진 줄을 물고 와서 하람의 발치에 내려놓았다. 화난 얼굴은 아니다. 할 일을 다 한 얼굴이다.');yield say('haram','…주인 할아버지, 꼭 돌아오실 거야. 내가 찾아볼게. 나 우체부잖아.');yield quake(9);yield say('tongtong','경고. 눈사태. 동승자. 있습니다. 설인. 둘. 통.');yield setC('cg');yield mus('battle')}});
   A.on=[['clr_c',function*(){yield mus('snow');yield say('husky','멍!');yield say(null,'뭉치가 앞장서서 걷기 시작했다. 이번에는 아무것도 끌지 않고, 그냥 같이.');yield say('haram','저 앞에 큰 창고가 보여. 뭉치 앞으로 온 소포가 있을지도 몰라.');yield setC('fin')}]];A.e('warp',30,14,{f:'fin',end:1})}}}});
stage('3-4a',{w:3,n:'반송품으로 위장하기',lv:21,pos:[64,24.5],req:'3-4',start:['yard',6,24],d:'정문은 서류가 없으면 못 들어간다. 그러면 사람이 아니라 물건으로 들어가면 된다.',reward:'compass',par:330,
 intro:function*(){yield wait(.4);yield say(null,'반송국 정문. 서류 없는 사람은 못 들어간다는 안내문이 문보다 크다.');yield say('baekseol','저번에는 여기서 사흘을 서 있었어.');yield say('haram','서류가 뭐가 모자랐는데요?');yield say('baekseol','“서류를 떼러 왔다는 서류.”')},
 areas:{yard:{name:'반송국 앞마당',theme:'snow',music:'snow',w:44,h:34,make:A=>{A.o(6,24,4.4,4.2,'n').p([[6,24],[16,20]],2.6,'n').r(14,12,14,13,'r').r(16,14,10,9,'p').p([[28,18],[35,18]],2.4,'n').o(36,17,4.8,5.6,'n').p([[20,24],[21,29]],2.4,'n').o(22,29,5.4,3.4,'n').r(19,9,4,3,'r');
   A.e('gate',19,9,{f:'never',fw:4}).e('snlamp',17,12).e('snlamp',24,12).es('snfence',[[14,12],[15,12],[26,12],[27,12]]).e('snmail',26,15).e('altar',15,22).e('letters',17,16).e('reception',16,18).e('star',38,13).e('star',26,30);
   A.e('npc',21,11,{s:'fgu',id:'fg',talk:()=>(function*(){const g=e_('fg');if(getF('met')){yield say(g,'서류. 없으면. 반송.');return}yield say(g,'용건. 서류. 도장.');yield say('haram','서류는 없는데요, 장부만 잠깐 보면 돼요!');yield say(g,'서류 없음. 반송.');yield say('danpung','사람을 반송한다고?');yield say(g,'물건은 뒷문. 사람은 정문. 정문은 서류.');yield wait(.3);yield say('geomun','…방금 들었나? “물건은 뒷문.”');yield say('haram','거문. 지금 무슨 생각 해요?');yield say('geomun','내가 도둑이던 시절에 제일 잘한 게 뭔지 아나. 택배인 척하기다.');yield say('geomun','커다란 상자 하나에 반송 딱지 세 장. 구겨 넣으면 여섯이든 여덟이든 들어간다.');yield say('sera','도둑질은 안 돼요.');yield say('geomun','도둑질이 아니다. 배달이다. 우리를.');yield setC('met')})()});
   A.e('item',24,28,{set:'l1',f:'met',ic:'i_stamp',nm:'반송 딱지'}).e('item',37,20,{set:'l2',f:'met&clr_a',ic:'i_stamp',nm:'반송 딱지'}).e('item',17,14,{set:'l3',f:'met',ic:'i_stamp',nm:'반송 딱지'});en(A,'hare',[[35,15],[38,18]],{g:'a'});en(A,'hedge',[[34,19]],{g:'a',elite:'swift'});en(A,'hare',[[20,30]]);
   A.e('npc',33,13,{s:'gyb',id:'bx',pr:'parcel1',sc:1.3,f:'met',talk:()=>(function*(){if(!hasF('l1&l2&l3')){yield say('geomun','상자는 좋은 놈이 있군. 딱지가 '+(3-['l1','l2','l3'].filter(getF).length)+'장 모자라다. 마당을 뒤져 보지.');return}yield say('geomun','딱지 셋. 됐다. 다들 들어가.');yield say('danpung','꼬리 밟지 마!');yield say('mio','여기 좋다. 어둡고 따뜻하고. 이제 나 찾지 마.');yield say('tongtong','저는. 원래. 물건으로. 분류됩니다. 통.');yield say('haram','통통은 그냥 걸어가도 됐던 거 아니야?');yield say(null,'잠시 뒤, 경비원 하나가 유난히 무거운 상자를 뒷문으로 옮겼다. 상자에서 재채기 소리가 났다.');yield doit(()=>goArea('store',5,37))})()});
   A.e('chest',21,31,{loot:{gold:360,gem:30}});coins(A,[[8,26],[12,22],[19,17],[23,20],[25,27],[31,18],[36,13],[39,17]]);
   A.zone(17,12,8,6,{run:function*(){yield say('haram','정문 앞에 경비원이 있어. 일단 부탁해 보자.')}});A.on=[['l1&l2&l3',function*(){yield say('geomun','딱지가 다 모였다. 동쪽 마당의 큰 상자로 가지.')}]]}},
  store:{name:'반송품 창고',theme:'lodge',music:'archive',sneak:1,snk:[[5,37],[14,37],[32,30],[39,18],[17,8]],w:52,h:44,make:A=>{
   A.r(3,34,8,7,'p').r(11,36,8,3,'p').r(18,26,12,14,'p').r(20,28,8,10,'k').r(30,29,5,3,'p').r(35,20,11,21,'p').r(34,9,13,8,'p').r(38,17,4,3,'p').r(18,10,16,3,'p').r(18,13,3,8,'p').r(26,13,3,8,'p').r(18,20,11,3,'p').r(5,7,13,9,'p').r(9,3,4,4,'p');
   // 첫 방: 가만히 있으면 상자인 줄 안다
   A.es('crates',[[3,34],[6,34]]).e('sign',9,35,{txt:'경비 수칙. 하나, 움직이는 것은 침입자. 둘, 안 움직이는 것은 물건. 셋, 물건은 의심하지 않는다.'});
   A.e('guard',23,33,{path:[[23,29,1.4,2],[23,37,1.4,6]],sp:1.7,r:5}).es('cabinet',[[18,26],[21,26],[24,26],[27,26]]).e('star',28,38).e('parcels',18,39).e('crates',20,39).e('chest',27,28,{loot:{gold:380,gem:40}});
   // 둘째 방: 소리로 꾀기
   A.es('pot',[[36,28,{n:'potc'}],[37,28,{n:'potc'}],[35,32,{n:'potc'}],[36,39,{n:'potc'}],[37,39,{n:'potc'}]]).e('guard',40,22,{path:[[40,22,0,2,.5]],sp:2,r:6,a0:1.57}).e('guard',43,33,{path:[[43,27,1,2],[43,38,1,6]],sp:1.8,r:5}).e('sign',45,30,{txt:'깨지는 물건 주의. 소리가 나면 경비원이 확인하러 온다.'}).e('star',45,40).e('sorter',35,40).e('snlamp',35,20).e('snlamp',45,20).e('stamp',45,21);
   // 셋째 방: 셋이 도는 길
   A.e('guard',36,15,{path:[[36,10,.8,4],[45,10,.8,2],[45,15,.8,4],[36,15,.8,6]],sp:2.2,r:4.6}).es('shelf',[[39,12],[41,12]]).e('chest',46,9,{big:1,loot:{gold:620,item:'opener'}}).e('letters',37,9);
   A.e('guard',30,11,{path:[[31,11,1.2,4],[20,11,1.2,0]],sp:2,r:5}).e('guard',22,21,{path:[[19,21,1.6,6],[27,21,1.6,6]],sp:1.6,r:4.4}).e('star',22,22).e('cabinet',24,20).e('stamp',27,15);
   // 끝: 국장의 선반
   A.e('guard',12,14,{path:[[15,14,1.2,6],[7,14,1.2,6]],sp:1.7,r:4.8}).e('bookshelf',6,7).e('bookshelf',14,7).e('candle',5,15).e('warp',10,3,{to:'keep',tx:12,ty:18,sty:'none'}).e('warp',11,3,{to:'keep',tx:12,ty:18,sty:'none'}).e('snlamp',9,6).e('snlamp',12,6);
   coins(A,[[9,38],[14,37],[25,31],[21,36],[32,30],[38,35],[41,27],[39,18],[40,10],[35,14],[25,11],[19,16],[27,18],[9,12],[16,9],[10,5]]);
   A.zone(3,34,8,7,{run:function*(){yield say('haram','(소곤) 들어왔어! 다들 조용히.');yield say('geomun','(소곤) 움직이다가 불빛이 오면 멈춰라. 멈추면 상자다. 단, 경비원이 걷는 길 한가운데서는 멈추지 말 것.');yield say('rua','(소곤) 무궁화 꽃이 피었습니다, 네.');yield say(null,'조이스틱에서 손을 떼면 상자가 된다. 노란 불빛에 닿은 채 움직이면 들킨다.')}});
   A.zone(35,27,11,5,{run:function*(){yield say('mio','(소곤) 저 위쪽 경비는 아예 안 움직이네.');yield say('geomun','(소곤) 그럼 움직이게 해야지. 항아리를 던져라. 멀리.')}})}},
  keep:{name:'반송할 수 없는 것들의 선반',theme:'lodge',music:'sad',w:26,h:26,make:A=>{A.r(4,6,17,14,'p').r(7,9,11,8,'k').r(11,17,4,4,'p');A.es('shelf',[[4,6],[7,6],[16,6]]).es('cabinet',[[13,6],[18,6]]).es('letters',[[4,12]]).e('snlamp',5,19).e('snlamp',20,19).e('altar',19,17).e('star',20,8).e('memo',6,17,{id:'m19'}).e('chest',20,13,{loot:{gold:460,gem:60}});
   A.e('npc',10,7,{s:'gyb',id:'sh',pr:'bookpile',sc:1.2,mark:()=>getF('rd')?null:'!',talk:()=>(function*(){if(getF('rd')){yield say(null,'먼지 하나 없이 닦여 있다. 매일 닦은 모양이다.');return}yield say(null,'선반에는 물건마다 꼬리표가 달려 있다. 국장의 네모난 글씨다.');yield say(null,'“주인 없는 장갑 한 짝. 규정상 폐기. …다른 한 짝이 올 때까지 보류.”');yield say(null,'“아이가 쓴 편지. 주소: 달나라. 규정상 반송 불가. …달에 우체국이 생길 때까지 보류.”');yield say('danpung','이 할아범, 버린 게 하나도 없잖아.');yield wait(.3);yield say(null,'맨 아래 칸에 접힌 담요가 있다. “문 앞에 사흘 서 있던 배달부의 것. 세탁함. 돌려줄 주소를 모름.”');yield say('baekseol','……그 담요.');yield say('haram','백설, 알아요?');yield say('baekseol','네가 덮던 거야. 두 번째의 네가. 규정에 없는 일이라면서 던져 줬지.');yield say('haram','…무서운 사람인 줄 알았는데.');yield say('sera','규정 뒤에 숨은 사람일지도 몰라요. 하람 님처럼 다정해서, 하람 님처럼 겁이 많은.');yield say('haram','만나야겠어요. 몰래 말고, 제대로 문 두드리고.');yield setC('rd')})()});
   en(A,'stampg',[[8,11],[16,11]],{g:'z',wait:'zg'});en(A,'frozen',[[12,8]],{g:'z',wait:'zg'});en(A,'hare',[[6,15],[18,15]],{g:'z',wait:'zg'});
   A.on=[['rd',function*(){yield wait(.3);yield snd('alert');yield say(null,'“반송품이. 말을. 한다.” 문가에 경비원들이 서 있다.');yield say('geomun','아쉽군. 완벽한 포장이었는데.');yield say('haram','괜찮아요. 어차피 이제 상자는 안 쓸 거니까!');yield setC('zg');yield mus('battle')}],['clr_z',function*(){yield mus('archive');yield say('tongtong','안쪽. 서류실. 연결 문. 발견. 통.');yield say('haram','가자. 이번에는 배달부로.');yield setC('fin')}]];
   coins(A,[[5,10],[12,15],[17,18],[8,18]]);A.e('warp',12,11,{f:'fin',end:1})}}}});
WORLD[3].st=['3-1','3-2','3-2a','3-3','3-4','3-4a','3-5','3-S1'];STG['3-3'].req='3-2a';STG['3-S1'].pos=[67,72];STG['3-5'].req='3-4a';
Object.assign(GOAL,{'3-2a':[['met','꼬마 펭귄에게 사정 듣기'],['p1&p2','눈토끼들에게서 목줄과 방울 되찾기'],['rdy','뭉치에게 목줄과 방울 달아 주기'],['@hill1','썰매에 타기'],['@foot','장애물을 피해 언덕 아래까지 내려가기'],['clr_c','눈사태에 실려 온 설인 물리치기'],[0,'푸른 별 발판으로 가기']],
 '3-4a':[['met','정문 경비원에게 부탁해 보기'],['l1&l2&l3','마당에서 반송 딱지 세 장 찾기'],['@store','동쪽 마당의 큰 상자에 들어가기'],['@keep','경비원의 눈을 피해 창고 안쪽으로 가기'],['rd','국장의 선반 살펴보기'],['clr_z','경비원들 물리치기'],[0,'푸른 별 발판으로 가기']]});

// ===== 월드 1·2 보강: 노래하는 강, 신기루 오아시스 =====
Object.assign(MEMO,{m20:{n:'강가의 악보',w:'1-3a',t:'“1절은 강이 알고, 2절은 요정이 안다. 3절은 우리 둘만 안다. 누가 물어보면 모른다고 하기.” 글씨가 둘이다. 하나는 내 글씨다.'},
 m21:{n:'신기루 조심 안내',w:'2-1a',t:'“신기루는 보고 싶은 것을 보여 준다. 그래서 다들 따라간다. 돌아온 손님 하나가 말하길, 이름을 불러도 뒤를 안 돌아보더라고 했다.”'}});
Object.assign(NAME,{gdA:'사막 길잡이',mirg:'어린 여자아이'});SPN.gdA=['npc4',12];Object.assign(VOICE,{gdA:200});
stage('1-3a',{w:1,n:'노래하는 강',lv:5,pos:[61,67],req:'1-3',start:['river',5,11],d:'다리가 없어진 강. 물이 멈춰 있다. 이 강은 자장가를 들어야만 흐른다고 한다.',reward:'leaf',par:270,
 intro:function*(){yield wait(.4);yield say('danpung','여기 다리가 있었는데. 어디 갔지?');yield say(null,'강가에 쪽지가 붙어 있다. “다리는 어젯밤 야유회 장작으로 썼다. 미안하다. 송이.”');yield say('mio','영수증도 붙어 있어. “다리 한 개.”');yield say('haram','…그 아저씨, 영수증은 진짜 잘 써.')},
 areas:{river:{name:'노래하는 강',theme:'forest',music:'forest',w:72,h:56,make:A=>{
  A.o(5,11,5,4.6,'g').r(8,9,4,5,'g').r(12,8,22,7,'w').r(27,15,7,16,'w').o(39,28,7,6.4,'g').r(34,26,4,5,'g').r(45,25,17,7,'w').r(55,32,7,14,'w').o(66,43,5,4.6,'g').r(62,41,3,5,'g').r(63,34,4,6,'g').o(65,32,4.4,3.4,'g');
  A.e('npc',7,8,{s:'lumber',talk:()=>(function*(){yield say('lumber','내가 만든 뗏목이야! 못은 하나도 안 썼어. 못이 없었거든.');yield say('danpung','그거 자랑이야?');yield say('lumber','올라서면 움직여. 가운데 서. 가장자리에 서면 물고기가 놀라.')})()}).e('stump',3,8).e('mailbox',9,14).e('altar',4,14).e('sign',8,15,{txt:'뗏목 타는 법. 올라선다. 기다린다. 떨어지지 않는다. — 도막'});
  // 첫 뗏목
  A.e('raft',12,10,{w:3,h:3,wake:1,sp:2.7,path:[[12,10],[21,10,{set:'r1',wait:'clr_r1'}],[29,10],[29,26],[31,27]]});
  en(A,'moth',[[20,8],[24,13]],{g:'r1',wait:'r1',kp:1.2});en(A,'moth',[[26,9]],{g:'r1',wait:'r1',kp:1.2});
  A.r(18,7,3,1,'g').r(33,18,2,3,'g').r(26,21,1,3,'g');en(A,'sling',[[19,7]],{see:9});
  coins(A,[[16,10],[17,12],[24,12],[26,10],[29,14],[31,18],[29,22]]);A.e('star',18,12.0).e('star',31,24);
  // 노래하는 버섯 마당
  A.e('npc',39,24,{s:'fairy',id:'hp',talk:()=>(function*(){const s=G.ents.find(e=>e.k=='song');if(getF('sung')){yield say('fairy','쿨… 강이 흐른다… 자장가를 불러 준 사람이 먼저 자면 어떡해, 라고 하지 마…');return}yield say('fairy','다시 불러 줄게. 잘 들어… 하아암.');yield doit(()=>{if(s&&s.p!==undefined){s.w=.6;s.n=0;s.q=null}})})()});
  A.e('song',39,25,{g:'s',f:'go',set:'sung',s2:'third',seq:[[0,1,2],[2,1,0,3],[3,2,1,2,0]]}).e('npad',36,25,{g:'s',v:0}).e('npad',42,25,{g:'s',v:1}).e('npad',42,31,{g:'s',v:2}).e('npad',36,31,{g:'s',v:3});
  A.e('mush',34,23).e('mush',45,31).e('altar',39,33).e('chest',44,23,{need:'sung',big:1,loot:{gold:220,item:'crystal'}}).e('stamp',40,22);
  en(A,'club',[[37,28],[41,29]],{g:'y'});en(A,'blob',[[40,26]],{g:'y'});
  A.secret(38,19,2,3,'g').o(38.5,17.5,2.6,2,'g').e('memo',38,17,{id:'m20'}).e('star',40,17).e('stamp',37,18);
  // 두 번째 뗏목: 물살이 빨라진다
  A.e('raft',45,27,{w:3,h:3,wake:1,sp:4.4,f:'sung',path:[[45,27],[53,27,{set:'r2',wait:'clr_r2'}],[57,28],[57,36,{set:'r3',wait:'clr_r3'}],[59,42]]});
  en(A,'moth',[[51,26],[55,31]],{g:'r2',wait:'r2',kp:1.2});en(A,'moth',[[57,26]],{g:'r2',wait:'r2',kp:1.2,elite:'swift'});en(A,'moth',[[56,34],[60,34],[57,41]],{g:'r3',wait:'r3',kp:1.2});A.r(54,37,1,3,'g').r(48,32,3,1,'g');en(A,'bomber',[[54,38]],{see:8});
  coins(A,[[50,27],[56,29],[59,32],[57,39]]);A.e('star',55,27).e('star',61,40);
  // 건너편
  en(A,'brute',[[66,42]],{g:'e',elite:'shield'});en(A,'club',[[64,44],[68,41]],{g:'e'});en(A,'sling',[[67,45]],{g:'e'});A.e('chest',66,30,{loot:{gold:180,gem:30}}).e('altar',63,42).e('stamp',68,44).e('warp',69,43,{f:'clr_e',end:1});
  A.zone(35,22,9,12,{run:function*(){yield say('fairy','쿨… 아, 손님. 강이 안 흐르지? 나 때문이야.');yield say('fairy','이 강은 자장가를 들어야 흘러. 매일 밤 내가 불러 줬는데… 어제는 부르다가 내가 먼저 잤어.');yield say('mio','이해해. 완전히 이해해.');yield say('fairy','저 버섯들, 밟으면 소리가 나. 나는 졸려서 조금씩밖에 못 불러. …근데 먼저 쟤네 좀 치워 줄래?');yield setC('met')}});
  A.on=[['r1',function*(){yield say('danpung','뗏목이 멈췄어! 나방이 돛인 줄 알고 달라붙었나 봐!')}],['met&clr_y',function*(){yield say('fairy','고마워. 자, 1절. 나는 눈 감고 부를 테니까, 뒤는 네가 이어 줘.');yield setC('go')}],
   ['third',function*(){yield mus('haru');yield say('fairy','여기까지가 2절. …3절은 나도 몰라. 아무도 몰라. 그냥 여기서 끝내는 거야.');yield wait(.4);yield say('haram','…♪');yield say('danpung','하람?');yield say('haram','어? 나 방금 뭐 흥얼거렸어?');yield say('mio','3절. 처음 듣는 가락인데, 앞이랑 딱 맞아.');yield say('haram','나 이 노래 오늘 처음 들었는데. 입이 먼저 알고 있어.');yield say('fairy','그거 불러 줘! 삼 년 전에도 누가 3절을 불러 줬는데, 그날 강이 제일 예쁘게 흘렀어.');yield say(null,'하람이 흥얼거린 가락을 그대로 밟아 보자.')}],
   ['sung',function*(){yield snd('star');yield quake(6);yield say(null,'멈춰 있던 강물이 졸졸 소리를 내며 흐르기 시작했다.');yield say('fairy','쿨…');yield say('danpung','벌써 잔다.');yield say('haram','(누가 나한테 불러 준 걸까. 이불 냄새가 나는 노래인데.)');yield mus('forest');yield say('danpung','동쪽 물가에 뗏목이 하나 더 있어! 물살이 세졌으니까 꽉 잡아!')}],
   ['r3',function*(){yield say('mio','또 나방. 자장가 듣고 싶으면 줄을 서.')}],['clr_e',function*(){yield say('danpung','다 건넜다! 저 언덕 너머가 부엉이 유적이야.');yield say('haram','가자. …아침에 또 만나자.');yield say('danpung','응? 지금 만나고 있잖아.');yield say('haram','어, 그러게. 그냥 노래 끝에 그런 말이 있었던 것 같아서.')}]]}}}});
WORLD[1].st=['1-1','1-2','1-3','1-3a','1-4','1-5','1-S1','1-S2'];STG['1-4'].req='1-3a';
// ---------- 2-1a 신기루 오아시스 ----------
const poof=e=>doit(()=>{const o=typeof e=='string'?e_(e):e;if(!o)return;o.gone=true;if(o.solid)solidE(o,-1);sfx('magic');part(o.x+.5,o.y+.5,.6,['#fff0c0','#ffd98a','#fff'],22,2,8,-1.2,.9)});
stage('2-1a',{w:2,n:'신기루 오아시스',lv:12,pos:[47,53],req:'2-1',start:['oasis',5,23],d:'보고 싶은 것이 보이는 오아시스. 그중 하나는 정말로 거기 있다.',reward:'robe',par:270,
 intro:function*(){yield wait(.4);yield say('danpung','물이다! 저기 물이랑 나무랑… 엄마?');yield say('rua','눈 감아! 저거 다 신기루야.');yield say('rua','이 사막의 신기루는 못됐어. 물만 보여 주는 게 아니라, 그 사람이 제일 보고 싶은 걸 보여 주거든.');yield say('mio','나는 침대가 보여. 이불도 폭신해 보여. …진짜 못됐다.');yield say('haram','그럼 뭐가 진짜인지 어떻게 알아요?')},
 areas:{oasis:{name:'신기루 오아시스',theme:'desert',nt:'desertN',nm:'lobby',music:'desert',shd:1.8,w:62,h:48,make:A=>{
  A.o(5,23,4.6,4.2,'a').p([[5,23],[14,23]],2.6,'a').o(17,23,7.6,6.8,'a').r(24,21,3,4,'b').r(27,15,18,16,'a').r(45,21,3,4,'a').o(53,23,7,7,'a').o(53,23,4.6,4.4,'g').r(51,22,3,2,'w').p([[53,17],[53,11]],2.6,'a').o(51,8,7,4.6,'a').p([[53,29],[53,36]],2.6,'a').o(51,39,8,5,'a').o(51,39,4.6,3,'b');
  A.e('stent',13,18).e('camp',20,27).e('pots',12,27).e('well',22,19).e('altar',15,27).e('sign',8,21,{txt:'신기루 주의 구역. 따라가지 말 것. 이름을 부르지 말 것. 그림자를 볼 것. (마지막 줄은 모래에 거의 묻혀 있다.)'});
  // 길잡이 셋 가운데 진짜 하나
  const g=(id,x,y,L0,rl)=>A.e('npc',x,y,{s:'gdA',id,ns:rl?0:1,talk:()=>(function*(){const n=e_(id);if(rl){if(getF('gd')){yield say(n,'바위도 똑같다네. 그림자 없는 바위는 그냥 걸어가면 돼.');return}yield say(n,'오, 나를 골랐군. 발밑을 본 모양이야.');yield say(n,'신기루에는 그림자가 없네. 나는 있지? 자, 봐. 통통하지.');yield say('haram','그림자! 그거 하나만 보면 되는구나.');yield say('tongtong','확인. 제 그림자. 네모납니다. 통.');yield poof('g1');yield poof('g3');yield say(n,'가짜들이 도망가는군. 동쪽 문을 열어 줌세. 바위 밭을 지나면 오아시스야.');yield setC('gd')}else{for(const t of L0)yield say(n,t);yield poof(id);yield say('danpung','사라졌어! 가짜였네!')}})()});
  g('g1',14,21,['길 안내? 동전 백 닢만 내면 바다까지 데려다주지. 바로 저 모래 언덕 너머야.','…그런데 자네, 내 발밑은 왜 보나?']);g('g2',19,20,[],1);g('g3',18,25,['나야말로 진짜 길잡이! 아까 그 녀석은 가짜야. 저쪽 녀석도 가짜고.','…나? 나는, 어, 그러니까…']);
  A.e('gate',24,21,{f:'gd',ax:'x',fh:4});
  // 바위 밭: 줄마다 가짜 바위가 있다
  for(const[x,f]of[[30,[17]],[34,[28,20]],[38,[23]],[42,[16,29]]])for(let y=15;y<31;y++)f.includes(y)?A.e('mir',x,y,{n:'orock'}):A.e('orock',x,y,{fw:1,fh:1,solid:true,flip:y%2});
  A.e('star',36,15).e('star',43,30).e('chest',32,30,{loot:{gold:240,gem:30}});en(A,'scorp',[[32,18],[40,27]]);en(A,'scorp',[[36,25],[36,19]],{fake:1});coins(A,[[28,18],[28,28],[32,23],[36,29],[40,18],[43,22]]);
  // 오아시스: 진짜는 넷뿐
  A.es('palm',[[48,18],[57,17],[58,28],[49,29]]).e('altar',47,25);en(A,'lizard',[[51,19],[56,26]],{g:'m',wait:'mg'});en(A,'sandg',[[55,20]],{g:'m',wait:'mg'});en(A,'pot',[[50,27]],{g:'m',wait:'mg'});en(A,'lizard',[[49,20],[57,22],[54,28],[52,27]],{wait:'mg',fake:1});en(A,'sandg',[[51,25],[57,19]],{wait:'mg',fake:1});
  A.e('gate',52,15,{f:'clr_m',fw:3}).e('gate',52,31,{f:'clr_m',fw:3});
  // 북쪽: 보물 상자 셋
  const c=(id,x,y)=>A.e('npc',x,y,{s:'chx',id,pr:'chestB',ns:1,talk:()=>(function*(){yield say(null,'상자에 손을 대자 스르르 녹아내렸다.');yield poof(id);yield say('rua','발밑, 발밑을 보라니까!');yield doit(()=>{spawn('scorp',x+.5,y+.5)})})()});
  c('c1',47,6);c('c2',51,5);A.e('chest',55,6,{big:1,loot:{gold:480,item:'pen'}}).e('star',47,10).e('catstatue',57,9).e('stamp',50,11);
  A.secret(44,7,2,1,'a').o(41.5,7,2.6,2.2,'a').e('memo',41,7,{id:'m21'}).e('stamp',40,6).e('star',42,9);
  // 남쪽: 보고 싶은 것
  A.es('spillar',[[45,36],[57,36],[45,42],[57,42]]).e('chest',46,39,{loot:{gold:260,gem:40}}).e('stamp',56,40);
  A.e('npc',51,38,{s:'boyh',id:'kA',ns:1,f:'see'}).e('npc',52,38,{s:'girlh',id:'kB',ns:1,f:'see'});
  en(A,'sandg',[[48,37]],{g:'z',wait:'zg',elite:'swift'});en(A,'pot',[[55,38]],{g:'z',wait:'zg'});en(A,'sandg',[[54,41],[51,36],[47,41]],{wait:'zg',fake:1});en(A,'pot',[[50,42]],{wait:'zg',fake:1});
  A.zone(48,17,10,12,{run:function*(){yield say(null,'물가에서 도마뱀 도적들이 쉬고 있다. 여섯, 일곱, 여덟… 수가 자꾸 늘어난다.');yield say('rua','신기루가 섞였어! 발밑을 보고 진짜만 노려!');yield setC('mg');yield mus('battle')}});
  A.zone(48,36,8,7,{f:'clr_m',run:function*(){yield mus('sad');yield setC('see');yield wait(.5);yield cam(52,38.5,1);yield say(null,'돌바닥 한가운데에서 아이 둘이 놀고 있다. 똑같은 주황 목도리를 하고.');yield say('danpung','하람, 저거 너 아니야?');yield say('haram','…응. 나야. 옆에는… 누구지.');yield say('haram','얼굴이 안 보여. 자꾸 흐려져.');yield camB();yield say('haram','저기! 너 이름이 뭐야?');yield say(null,'여자아이가 뒤를 돌아보려다가 멈췄다. 두 아이의 발밑에는 그림자가 없다.');yield wait(.5);yield poof('kA');yield poof('kB');yield wait(.6);yield say('rua','…신기루는 보고 싶은 걸 보여 준다고 했잖아.');yield say('haram','근데 저는 저 애가 누군지도 모르는걸요.');yield say('rua','머리는 모르는데 마음은 보고 싶은 거야. 그런 게 제일 오래가.');yield quake(8);yield say('tongtong','경고. 그림자. 있는 것. 둘. 접근 중. 통.');yield setC('zg');yield mus('battle')}});
  A.on=[['clr_m',function*(){yield mus('desert');yield say('danpung','진짜는 넷뿐이었네. 나머지는 다 모래 바람이고.');yield say('rua','남쪽으로 가면 신전 길이야. 북쪽은… 반짝이는 게 보이는데, 진짜인지는 몰라.')}],['clr_z',function*(){yield mus('desert');yield say('rua','신전 앞까지는 이제 금방이야. 그 벽에 오래된 그림이 있거든.');yield say('haram','…그림에도 그림자가 없겠지.');yield say('danpung','하람, 가끔 되게 어려운 말 해.');yield setC('fin')}]];
  coins(A,[[7,25],[12,23],[20,23],[25,22],[46,23],[53,14],[49,8],[54,9],[53,33],[49,41],[55,42]]);A.e('warp',51,42,{f:'fin',end:1})}}}});
WORLD[2].st=['2-1','2-1a','2-2','2-3a','2-4a','2-3','2-S1'];STG['2-2'].req='2-1a';
Object.assign(GOAL,{'1-3a':[['clr_r1','뗏목을 타고 가며 나방 물리치기'],['met&clr_y','버섯 마당의 적을 물리치고 요정 만나기'],['sung','들려준 노래대로 버섯 밟기'],['clr_r3','두 번째 뗏목으로 강 건너기'],['clr_e','건너편의 도적 물리치기'],[0,'푸른 별 발판으로 가기']],
 '2-1a':[['gd','셋 가운데 진짜 길잡이 찾기'],['clr_m','바위 밭을 지나 오아시스의 도적 물리치기'],['see','남쪽 돌바닥으로 가기'],['clr_z','신기루에 섞인 적 물리치기'],[0,'푸른 별 발판으로 가기']]});
// ----- 새 스테이지의 '지난 여정' 이야기 -----
(()=>{const H={
'1-3a':['삼 년 전. 멈춘 강.','haram:요정님, 이 노래 3절도 있어요. 들어 볼래요?','fairy:3절? 그런 게 있었어? 누가 가르쳐 줬는데?','haram:…모르겠어요. 그냥 알아요.'],
'2-1a':['삼 년 전. 신기루 오아시스.','baekseol:따라가지 마.','haram:안 따라가요. 그냥 보는 거예요.','-하람은 해가 두 번 질 만큼 오래, 두 아이를 보고 있었다.','baekseol:…누구야.','haram:모르겠어요. 근데 눈을 떼면 안 될 것 같아요.'],
'3-2a':['삼 년 전. 언덕 위 썰매장.','haram:할아버지, 뭉치는 제가 가끔 보러 올게요.','-할아버지는 웃으며 뭉치의 머리를 쓰다듬었다. “금방 온다.”','haram:(나는 못 올지도 모르는데.) …네. 금방 오세요.'],
'3-4a':['삼 년 전. 반송국 정문. 사흘째 밤.','baekseol:그만하고 돌아가자.','haram:조금만 더요. 국장님이 창문으로 세 번 내다봤어요.','-문이 조금 열리고, 담요 한 장이 날아왔다.','haram:봐요. 네 번째.'],
'4-1a':['어제의 이야기. 옥상의 투입구.','eoje:…오늘도 한 통. 받는 사람은, 비워 두고.','-편지는 어둠 속으로 떨어졌다. 아무도 읽지 않을 것을 알면서도, 어제는 매일 글씨를 고쳐 썼다.'],
'4-2a':['육 년 전. 아홉 시 삼 분.','-접수대 앞에서 한 아이가 울고 있었다.','gclock:…뎅. 삼 분만 기다려 주마.','-그날 우체국의 모든 시계가 멈췄다. 고친 사람은 아무도 없었다.'],
'4-2b':['육 년 전보다도 조금 더 전. 봉인실의 밤.','haru:오늘은 별이 백 개! 내일의 나한테 미안하네.','haru:하람이 이름은… 이건 마지막에. 이건 진짜 마지막에.','-접수원은 혼자서 여덟 번째 의자에 앉았다.']};
for(const k in H)if(STG[k])STG[k].hint=()=>(function*(){yield tintS(1);yield wait(.6);for(const l of H[k]){const i=l.indexOf(':');if(/^[a-z]+:/.test(l))yield say(l.slice(0,i),l.slice(i+1));else yield say(null,l.replace(/^-/,''))}yield tintS(0)})()})();

// ===== 마을 부탁: 스테이지마다 하나씩 붙는 작은 이야기와 중간 우두머리 =====
Object.assign(MON,{
 kukja:{n:'냄비 대장 왕국자',ttl:'숲에서 제일 큰 냄비의 주인',s:'e1',r:2,boss:1,mb:1,hp:3900,atk:58,sp:1.7,el:'e',sc:1.7,r0:.55,pat:['slam','charge','spin','bombs'],sum:['club'],xp:70},
 owlk:{n:'시험관 꾸벅이',ttl:'삼백 년째 근무 중',s:'e2',r:3,boss:1,mb:1,hp:5600,atk:66,sp:1.5,el:'l',sc:1.7,r0:.55,pat:['sweep','stomp','leap','clockb'],sum:['moth'],xp:100},
 clickq:{n:'태엽 전갈 찰칵이',ttl:'너무 많이 감았다',s:'e3',r:3,boss:1,mb:1,hp:7000,atk:74,sp:2.5,el:'e',sc:1.8,r0:.55,pat:['charge','fan','charge2','spin','clockb'],sum:['scorp'],xp:150},
 bigft:{n:'큰발이',ttl:'당근 연쇄 실종의 범인',s:'e4',r:3,boss:1,mb:1,hp:10000,atk:78,sp:1.6,el:'w',sc:1.65,r0:.6,pat:['leap','snowr','slam','breath'],sum:['hedge'],xp:240},
 kwang:{n:'결재 대장 쾅쾅',ttl:'반려. 반려. 반려.',s:'e5',r:3,boss:1,mb:1,hp:9800,atk:84,sp:1.4,el:'e',sc:1.65,r0:.6,pat:['stampq','slam','slam3','summon'],sum:['doll'],xp:360}});
for(const k of['kukja','owlk','clickq','bigft','kwang'])NAME[k]=MON[k].n;
Object.assign(BTH,{kukja:['#ff7a5a','#fff1d8','#c8a070'],owlk:['#cfd8ff','#8fa4e8','#fff'],clickq:['#ffd98a','#e0a850','#fff2c8'],bigft:['#fff','#bfe6ff'],kwang:['#ff5a5a','#fff','#ffd34a']});
// 부탁 표: 끝낸 표시, 진행에 따라 보여 줄 할 일
const SQ={
 '1-2':{k:'sq_pot',n:'할머니의 냄비',s:[['$gran','할머니의 털실 바구니 찾아 드리기'],['$sq_pot0','할머니께 다시 말 걸기'],['$sq_potg','개울 건너 야영지 북쪽에서 냄비 대장 찾기'],['$sq_pot','할머니께 냄비 갖다드리기']]},
 '1-4':{k:'sq_owl',n:'우체부 자격시험',s:[['$sq_owl','동쪽 상자 방 북쪽의 둥지에서 시험 치르기']]},
 '2-1':{k:'sq_toy',n:'고장 난 찰칵이',s:[['$sq_toy0','시장의 꼬마 도마뱀에게 말 걸기'],['$sq_toyg','시장 남쪽 샘 옆 창고에서 찰칵이 멈추기'],['$sq_toy','꼬마 도마뱀에게 돌아가기']]},
 '3-1':{k:'sq_yet',n:'사라진 당근 코',s:[['$sq_yet0','광장의 꼬마 펭귄에게 말 걸기'],['$sq_yetg','마을 북쪽 언덕 끝에서 큰 발자국의 주인 찾기'],['$sq_yet','꼬마 펭귄에게 돌아가기']]},
 '4-1':{k:'sq_stp',n:'삼백 년짜리 휴가 신청서',s:[['$sq_stp0','본관에 불을 켜고 짐꾼 펭구에게 말 걸기'],['$sq_stpg','본관 남쪽 결재실 찾아가기'],['$sq_stp','짐꾼 펭구에게 신청서 돌려주기']]}};
const thx=()=>Object.values(SQ).filter(q=>SAVE.f[q.k]).length,THX=.02;
{const h0=hstat;hstat=function(id){const s=h0(id),n=thx();if(n){s.hp=Math.round(s.hp*(1+n*THX));s.atk=Math.round(s.atk*(1+n*THX))}return s}}
function*thank(k,gold,gem,gear){yield doit(()=>{if(SAVE.f[k])return;SAVE.f[k]=1;SAVE.gold+=gold;SAVE.gem+=gem;const l=[['i_gold','골드 '+fmt(gold)],['i_gem','보석 '+gem]];if(gear&&ITEM[gear]){addGear(gear);l.push([ITEM[gear].i,ITEM[gear].n])}l.push(['i_letter',`감사 도장 ${thx()}/5 · 모두의 체력과 공격 +${thx()*2}%`]);got(l);save();G.fd=1;sfx('star');reStat()})}
const more=(id,ar,f)=>{const A=STG[id].areas[ar];f(A);A.snap();return A},room=(id,k,o)=>{STG[id].areas[k]=new Area(k,o)};
const whoAt=(k,o,talk)=>doit(()=>{const p=G.bxy||[L().x+1,L().y-1],e=Object.assign({k:'npc',s:k,x:p[0],y:p[1],i:900+G.ents.length,solid:false,flip:true,bs:[MON[k].s,MON[k].r*4,MON[k].sc]},o||{});if(talk)e.talk=()=>talkL(e,talk);G.ents.push(e)});
const swap=(k,f)=>doit(()=>{const a=G.ents.find(e=>e.k=='npc'&&e.s==k&&e.i>=900&&!e.gone),b=G.ents.find(e=>e.k=='npc'&&e.s==k&&e.i<900);SAVE.f[f]=1;save();G.fd=1;if(a&&b){b.x=a.x;b.y=a.y;b.hide=0;b.flip=a.flip;a.gone=true}});
const stay=(A,k,x,y,fl,talk)=>A.e('npc',x,y,{s:k,f:'$'+fl,solid:false,bs:[MON[k].s,MON[k].r*4,MON[k].sc],talk(){return talkL(this,talk)}});
// ---------- 1-2 할머니의 냄비 ----------
{const kt=['국이 싱거우면 할머니께 여쭤본다. 이제 그래도 된다고 하셨거든.','냄비 바닥 자국 말이냐? 이제 안 지운다. 무늬다, 무늬.'];
more('1-2','wood',A=>{A.p([[39,30],[41,27],[44,25]],3,'d').e('sign',39,28,{txt:'냄비 대장의 부엌. 손님은 숟가락 지참. 우체부는 사절. 냄비 돌려 달라는 우체부는 더 사절.'}).e('warp',44,25,{to:'pan',tx:12,ty:18,sty:'star'});
 const g=A.ents.find(e=>e.k=='npc'&&e.s=='granny'),t0=g.talk;g.mark=()=>!SAVE.f.gran?'!':SAVE.f.sq_pot?null:SAVE.f.sq_potg?'?':SAVE.f.sq_pot0?null:'!';
 g.talk=()=>{if(!SAVE.f.gran)return t0();return(function*(){if(SAVE.f.sq_pot){yield say('granny','국은 넉넉히 끓여 뒀단다. 그 애가 요새 매일 와서 두 그릇씩 먹어.');yield say('granny','서쪽 나무 틈새는 가 봤니? 우리 영감이 술 숨기던 길이란다.');return}
  if(SAVE.f.sq_potg){yield say('granny','어머, 내 냄비! …바닥이 탔구나?');yield say('haram','죄송해요. 둘이서 한참 문질렀는데 그 자국은 안 지워졌어요.');yield say('granny','지워질 리가 있나. 그건 내가 낸 자국인걸. 신혼 때 첫 국을 홀랑 태웠거든.');yield say('haram','…네?');yield say('granny','그 애가 그걸 보고 삼 년을 끙끙댔겠구나. 자기가 태운 줄 알고.');yield say('granny','가거든 전해 주렴. 화 안 났으니 국 먹으러 오라고. 숟가락은 여기 있다고.');yield*thank('sq_pot',400,60);return}
  if(!SAVE.f.sq_pot0){yield say('granny','참, 이왕 온 김에 하나만 더 부탁해도 될까. 내 큰 냄비가 삼 년째 안 돌아와.');yield say('haram','삼 년이면 빌려 간 게 아니라 훔쳐 간 거 아니에요?');yield say('granny','배고프다길래 내 손으로 들려 보냈으니 빌려준 게 맞지. 냄비를 모자처럼 쓰고 가더구나.');yield say('haram','…그건 좀 수상한데요.');yield say('granny','개울 건너 야영지 북쪽에서 연기가 나던데. 만나거든 밥은 먹고 다니는지도 물어봐 주렴.');yield saveF('sq_pot0');return}
  yield say('granny','개울 건너 야영지 북쪽이란다. 연기 나는 쪽. 서두를 건 없어. 삼 년도 기다렸는걸.')})()}});
room('1-2','pan',{name:'냄비 대장의 부엌',theme:'camp',music:'camp',w:26,h:24,make(A){A.o(12.5,11,8.4,6.8,'g',.12).o(12.5,10,5,4,'d',.1).r(11,16,3,4,'d');
 A.e('bigpot',12,6).e('camp',10,6).e('tent',5,8).e('tent',19,8).e('laundry',16,5).e('crates',7,14).e('barrel',19,13).e('sackL',18,14).e('mush',5,12).e('totem',9,16).e('totem',15,16);
 A.e('warp',12,19,{to:'wood',tx:43,ty:26,sty:'star'}).e('star',20,11).e('stamp',6,11).e('stamp',18,6).e('chest',14,5,{need:'$sq_potg',loot:{gold:260,item:'coat'}});coins(A,[[8,12],[16,12],[12,14],[10,9],[15,9]]);
 A.e('en',12,8,{t:'kukja',g:'kj',wait:'kgo',f:'!$sq_potg',see:30,keepA:1});en(A,'club',[[8,9],[17,10]],{g:'kj',wait:'kgo'});stay(A,'kukja',12,8,'sq_potg',kt);
 A.zone(7,9,12,8,{f:'!$sq_potg',run:function*(){yield cam(12,8,.7);yield say(null,'냄비를 뒤집어쓴 도적이 커다란 솥 앞에서 국물 맛을 보고 있다.');yield say('kukja','음… 싱겁다. 소금!');yield say(null,'졸개가 뛰어왔다. “대장, 소금은 어제 다 먹었습니다!”');yield say('kukja','그럼 울어라! 눈물도 짜다!');yield camB();yield say('haram','저기요. 그 냄비, 뜨개 할머니 거죠?');yield emo('kukja','!');yield say('kukja','누, 누구냐! 이건 내 모자… 아니 내 냄비… 아니 내 왕관이다!');yield say('haram','셋 중에 하나로 정해 주세요.');yield say('kukja','시끄럽다! 국물 맛도 모르는 놈, 네가 건더기다!');yield mus('boss');yield setC('kgo')}});
 A.on=[['clr_kj',function*(){yield mus('camp');yield wait(.7);yield whoAt('kukja',{},kt);yield say('kukja','항복! 항복! 냄비에 금 가겠다!');yield say('haram','할머니가 삼 년째 기다리세요. 왜 안 돌려드렸어요?');yield say('kukja','…돌려주러 갔었다. 세 번이나. 문 앞까지는 갔단 말이다.');yield say('haram','그런데요?');yield say('kukja','바닥을 태워 먹었다. 시커멓게. 그걸 들고 어떻게 문을 두드려.');yield say('haram','같이 닦아 드릴게요. 저 설거지는 잘해요. …아마도요.');yield fadeO(.6);yield say(null,'둘은 해가 기울 때까지 냄비 바닥을 문질렀다. 시커먼 자국은 끝내 조금 남았다.');yield fadeI();yield say('haram','참, 할머니가 물어보래요. 밥은 먹고 다니냐고.');yield say('kukja','……국물이 갑자기 짜네.');yield swap('kukja','sq_potg');yield doit(()=>got([['i_potion','할머니의 큰 냄비']]))}]]}})}
// ---------- 1-4 우체부 자격시험 ----------
{const kt=['합격자에게 두 번째 시험은 없다. 음냐.','삼 년 전 합격자도 너처럼 신발 끈이 풀려 있었지.'];
more('1-4','ruin',A=>{A.r(36,5,3,4,'s').e('warp',37,5,{to:'nest',tx:12,ty:17,sty:'star'}).e('sign',35,10,{txt:'↑ 우체부 자격시험장. 정숙. 시험관이 자고 있어도 시험 중임.'})});
room('1-4','nest',{name:'꾸벅이의 시험장',theme:'ruins',music:'ruins',w:26,h:23,make(A){A.o(12.5,10,8,6.6,'s',.1).o(12.5,9.5,4.6,3.6,'t',.06).r(11,15,3,4,'s');
 A.e('owl',6,7).e('owl',18,7).e('pillar',5,11).e('pillar',19,11).e('stlant',9,4).e('stlant',15,4).e('books',11,3).e('fcol',7,14).e('urn',17,14);A.e('warp',12,18,{to:'ruin',tx:37,ty:7,sty:'star'}).e('star',19,9).e('stamp',5,9).e('stamp',12,5).e('chest',14,4,{need:'$sq_owl',loot:{gold:300,gem:30}});coins(A,[[8,8],[16,8],[9,12],[15,12]]);
 A.e('en',12,8,{t:'owlk',g:'ow',wait:'ogo',f:'!$sq_owl',see:30,keepA:1});en(A,'moth',[[8,6],[16,6]],{g:'ow',wait:'owr'});stay(A,'owlk',12,8,'sq_owl',kt);
 A.zone(7,9,12,7,{f:'!$sq_owl',run:function*(){let w=0;yield cam(12,8,.7);yield say(null,'커다란 부엉이 석상이 꾸벅꾸벅 졸고 있다. 책상 위에는 먼지 쌓인 시험지가 한 장.');yield camB();yield say('haram','(소곤) …지나가도 되나?');yield say('owlk','지각이군.');yield emo('haram','!');yield say('owlk','우체부 자격시험. 삼백 년 동안 응시자가 뜸해서 잠깐 눈을 붙였다. 제1문.');
  let r=yield ask('owlk','편지를 배달할 때 가장 중요한 것은?',['받는 사람','빠른 발','튼튼한 신발']);if(r==0)yield say('owlk','정답. …시시하군. 다들 신발이라고 하던데.');else if(r==1){w++;yield say('owlk','오답. 빠르게 잘못 가면 더 멀어질 뿐이다.')}else{w++;yield say('owlk','오답. 하지만 이해는 간다. 나도 발이 시리다.')}
  r=yield ask('owlk','제2문. 받는 사람을 찾을 수 없는 편지는 어떻게 하나?',['찾을 때까지 걷는다','돌려보낸다','살짝 열어 본다']);if(r==0)yield say('owlk','…전에도 똑같이 답한 녀석이 있었지. 머리 색까지 비슷했는데.');else if(r==1){w++;yield say('owlk','규정대로군. 규정은 정확하고, 외롭지.')}else{w++;yield say('owlk','불합격에 가깝다. 솔직하니 반만 깎겠다.')}
  yield say('owlk',w?`틀린 문제 ${w}개만큼 조교를 부르겠다. 제3문. 실기.`:'필기 만점. 제3문. 실기. 나를 깨워 봐라.');yield say('haram','지금까지 자고 있었어요?!');yield mus('boss');if(w)yield setC('owr');yield setC('ogo');yield doit(()=>{if(!w)for(const f of G.foes)if(f.e.t=='moth')f.dead=true})}});
 A.on=[['clr_ow',function*(){if(SAVE.f.sq_owl)return;yield mus('ruins');yield wait(.6);yield whoAt('owlk',{},kt);yield say('owlk','합격. 잠이 다 달아났군. 삼백 년 치가.');yield say('haram','자격증 같은 건 없나요?');yield say('owlk','깃털이면 되나.');yield say('haram','돌인데요.');yield say('owlk','…마음만 받아라.');yield say('owlk','하나 묻자. 삼 년 전 합격자는 어떻게 지내나. 너랑 똑같이 생긴 녀석이었는데.');yield say('haram','……잘 지낸대요. 아마요.');yield*thank('sq_owl',500,70,'pen');yield swap('owlk','sq_owl')}]]}})}
// ---------- 2-1 고장 난 찰칵이 ----------
{const pk=['찰칵.','(기분 좋은 듯 집게를 두 번 부딪친다.) 찰칵찰칵.'];
more('2-1','town',A=>{A.p([[18,36],[21,37],[23,37]],2,'a').e('warp',23,37,{to:'toys',tx:12,ty:17,sty:'star'}).e('pots',20,35);
 A.e('npc',23,22,{s:'lizk',mark:()=>SAVE.f.sq_toy?null:SAVE.f.sq_toyg?'?':SAVE.f.sq_toy0?null:'!',talk:()=>(function*(){if(SAVE.f.sq_toy){yield say('lizk','찰칵이는 하루에 태엽 세 번만! 약속했어.');return}
  if(SAVE.f.sq_toyg){yield say('lizk','찰칵이 조용해졌다! 안 부서졌지?');yield say('haram','응. 태엽만 풀었어. 자, 여기 열쇠.');yield say('lizk','배에 뭐라고 써 있었어? 나 아직 글자 몰라.');const r=yield ask('haram','(“찰칵이. 다섯 살 생일에. 아빠가.”)',['읽어 준다','글자를 배워서 직접 읽어 보라고 한다']);if(r==0){yield say('haram','“찰칵이. 다섯 살 생일에. 아빠가.”');yield say('lizk','…헤헤. 우리 아빠 글씨야. 대상이라 지금 엄청 멀리 있어.');yield say('haram','답장 쓰고 싶으면 말해. 멀어도 배달해 줄게.')}else{yield say('haram','네가 글자를 배우면 그때 직접 읽어 봐. 좋은 말이야.');yield say('lizk','응! 그럼 나 오늘부터 배울래. 그때까지 비밀로 해 줘!')}yield*thank('sq_toy',900,80);return}
  if(!SAVE.f.sq_toy0){yield say('lizk','형아, 찰칵이 좀 멈춰 줘! 내 태엽 전갈이야. 심심할까 봐 태엽을 백 번 감아 줬더니 안 멈춰.');yield say('haram','백 번이나?');yield say('lizk','백까지밖에 못 세서.');yield say('haram','…더 셀 줄 알았으면 큰일 날 뻔했네.');yield say('lizk','남쪽 샘 옆 창고에 있어. 때려도 되는데 부수면 안 돼!');yield saveF('sq_toy0');return}
  yield say('lizk','남쪽 샘 옆 창고! 찰칵 소리 나는 데야!')})()})});
room('2-1','toys',{name:'태엽 장난감 창고',theme:'tomb',music:'cave',w:26,h:23,make(A){A.o(12.5,10,8.4,6.8,'b',.08).o(12.5,9.5,5,4,'k',.05).r(11,15,3,4,'b');
 A.e('hourglass',6,6).e('hourglass',18,6).e('crates',7,14).e('crate',18,14).e('pots',5,10).e('urn',19,11).e('candle',9,4).e('candle',15,4).e('spillar',5,13).e('spillar',20,8);A.e('warp',12,18,{to:'town',tx:22,ty:37,sty:'star'}).e('star',5,8).e('stamp',12,4).e('stamp',19,9).e('chest',14,4,{need:'$sq_toyg',loot:{gold:600,item:'boots'}});coins(A,[[8,8],[16,8],[9,12],[15,12]]);
 A.e('en',12,8,{t:'clickq',g:'cq',wait:'cgo',f:'!$sq_toyg',see:30,keepA:1});stay(A,'clickq',12,8,'sq_toyg',pk);
 A.zone(7,9,12,7,{f:'!$sq_toyg',run:function*(){yield cam(12,8,.7);yield say(null,'커다란 태엽 전갈이 벽에 쿵 부딪히고, 빙글 돌고, 또 쿵 부딪힌다.');yield camB();yield say('haram','…인사하는 건가?');yield say('clickq','찰칵찰칵찰칵찰칵찰칵!');yield say('haram','아니구나!');yield mus('boss');yield setC('cgo')}});
 A.on=[['clr_cq',function*(){yield mus('cave');yield wait(.6);yield whoAt('clickq',{},pk);yield say(null,'태엽이 스르르 풀리고 전갈이 천천히 멈췄다. 뒤집힌 배에 삐뚤빼뚤한 글씨가 새겨져 있다.');yield say(null,'“찰칵이. 다섯 살 생일에. 아빠가.”');yield say('clickq','찰… 칵.');yield say('haram','세 번만 감아 줄게. 딱 세 번.');yield say('clickq','찰칵, 찰칵, 찰칵!');yield swap('clickq','sq_toyg');yield doit(()=>got([['i_key','찰칵이의 태엽 열쇠']]))}]]}})}
// ---------- 3-1 사라진 당근 코 ----------
{const bt=['크엉. (손에 든 답장을 자랑스럽게 흔든다. 커다란 발도장이 찍혀 있다.)','크어엉. (당근 케이크를 한 조각 내민다. 코가 아니라 진짜 당근이다.)'];
more('3-1','vil',A=>{A.p([[18,8],[16,5],[15,3]],3,'n').e('warp',15,3,{to:'icek',tx:12,ty:17,sty:'star'}).e('snowman',18,6);
 A.e('npc',20,25,{s:'pengb',mark:()=>SAVE.f.sq_yet?null:SAVE.f.sq_yetg?'?':SAVE.f.sq_yet0?null:'!',talk:()=>(function*(){if(SAVE.f.sq_yet){yield say('pengb','큰발이가 밤마다 코를 돌려주러 와! 근데 어제부터 눈사람 하나에 코가 두 개야!');return}
  if(SAVE.f.sq_yetg){yield say('pengb','범인 잡았어? 코는? 눈사람들 코는?');yield say('haram','음… 코는 케이크가 됐어.');yield say('pengb','케이크?!');yield say('haram','대신 이걸 전해 달래. 미안하다는 케이크야.');yield say(null,'꼬마 펭귄이 케이크를 한 입 먹었다. 두 입 먹었다. 접시가 비었다.');yield say('pengb','…용서할게. 내일도 코 가져가도 된다고 전해 줘.');yield*thank('sq_yet',1600,90);return}
  if(!SAVE.f.sq_yet0){yield say('pengb','큰일 났어! 눈사람들 코가 밤마다 없어져! 당근 코만!');yield say('haram','까마귀가 물어 간 거 아닐까?');yield say('pengb','발자국이 내 이불만 해!');yield say('haram','…까마귀는 아니네.');yield say('pengb','발자국은 북쪽 언덕으로 올라갔어. 나는 용감하지만 여기서 기다릴게!');yield saveF('sq_yet0');return}
  yield say('pengb','북쪽 언덕 끝! 발자국이 엄청 커!')})()})});
room('3-1','icek',{name:'큰발이의 얼음 부엌',theme:'snow',music:'snow',w:26,h:23,make(A){A.o(12.5,10,8.4,6.8,'n',.12).o(12.5,9.5,5,4,'r',.08).r(11,15,3,4,'n');
 A.e('sncamp',12,4).e('snowman',6,8).e('snowman',18,8).e('icicle',5,11).e('icicle',20,11).e('crate',8,14).e('barrel',17,14).e('sackL',7,5).e('snlamp',16,4);A.e('warp',12,18,{to:'vil',tx:16,ty:5,sty:'star'}).e('star',19,9).e('stamp',5,9).e('stamp',15,5).e('chest',10,4,{need:'$sq_yetg',loot:{gold:900,gem:50}});coins(A,[[8,8],[16,8],[9,12],[15,12]]);
 A.e('en',12,8,{t:'bigft',g:'bf',wait:'bgo',f:'!$sq_yetg',see:30,keepA:1});stay(A,'bigft',12,8,'sq_yetg',bt);
 A.zone(7,9,12,7,{f:'!$sq_yetg',run:function*(){yield cam(12,8,.7);yield say(null,'얼음 부엌 한가운데에서 커다란 설인이 당근을 썰고 있다. 눈물을 뚝뚝 흘리면서.');yield camB();yield say('haram','양파도 아닌데 왜 울어요?');yield emo('bigft','!');yield say('bigft','크어엉!');yield say('mio','…저 말 알아. “들켰다”래.');yield say('haram','어떻게 알아요?');yield say('mio','잠 못 잔 목소리는 다 통해.');yield mus('boss');yield setC('bgo')}});
 A.on=[['clr_bf',function*(){yield mus('snow');yield wait(.6);yield whoAt('bigft',{},bt);yield say('bigft','크엉… 크어엉. 크엉.');yield say('mio','산꼭대기에 동생이 산대. 편지를 쓰고 싶은데 손이 너무 커서 글씨가 안 써진대. 그래서 글씨 대신 당근 케이크를 구웠대.');yield say('haram','그 말이 저 세 마디에 다 들어 있었어요?');yield say('mio','줄인 거야.');yield say('haram','제가 받아 적을게요. 이래 봬도 우체부니까.');const r=yield ask('haram','첫 줄은 뭐라고 쓸까요?',['밥은 먹었니','발은 안 시리니','보고 싶다']);yield say('bigft',r==2?'크…… 크어어엉!':'크엉! 크엉!');yield say('mio',r==0?'“밥은 먹었니”가 제일 하고 싶던 말이래.':r==1?'“발은 안 시리니.” 발이 크면 그게 제일 걱정이래.':'……번역 안 해도 알겠지.');yield say(null,'편지 끝에는 이름 대신 커다란 발도장을 찍었다. 봉투가 세 장 필요했다.');yield say('mio','우표 값은 당근으로 내겠대.');yield say('haram','그 당근은 눈사람들한테 돌려줘야 해요.');yield swap('bigft','sq_yetg');yield doit(()=>got([['i_letter','발도장이 찍힌 편지'],['i_potion','사과의 당근 케이크']]))}]]}})}
// ---------- 4-1 삼백 년짜리 휴가 신청서 ----------
{const st=['휴가… 중. 용건은… 내일.','(파란 도장을 소중히 닦고 있다.) 승인. 좋은… 말이다.'];
more('4-1','hall',A=>{A.r(8,21,2,3,'p').e('warp',8,23,{to:'appr',tx:12,ty:18,sty:'star'}).e('sign',10,20,{txt:'↓ 결재실. 용건은 짧게. 너무 짧게는 말고.'});
 const g=A.ents.find(e=>e.k=='npc'&&e.s=='peng'),t0=g.talk;g.mark=()=>!getF('lit')||SAVE.f.sq_stp?null:SAVE.f.sq_stpg?'?':SAVE.f.sq_stp0?null:'!';
 g.talk=()=>{if(!getF('lit'))return t0();return(function*(){if(SAVE.f.sq_stp){yield say('peng','휴가 첫날에는 자고, 둘째 날에도 잘 겁니다. 셋째 날 일은 셋째 날에 정하려고요.');return}
  if(SAVE.f.sq_stpg){yield say('peng','제 신청서…! 파란 도장? 승, 승인이라고요?');yield say('haram','삼백 년 만에 첫 승인이래요.');yield say('peng','…어디로 가죠? 삼백 년 동안 그건 생각을 못 했습니다.');yield say('haram','낮잠부터 자요. 펭구 씨는 늘 다른 사람 짐만 들었잖아요.');yield say('peng','…머릿속이 하얘졌을 때도 이상하게 “쉬고 싶다”는 안 잊어버렸더라고요.');yield say('haram','그건 이름보다 깊은 데 적어 두나 봐요.');yield*thank('sq_stp',2600,100);return}
  if(!SAVE.f.sq_stp0){yield*t0();yield say('peng','저, 하람 씨. 이런 때에 죄송한데 부탁 하나만 해도 될까요. 휴가 신청서를 냈는데 아직 결재가 안 나서요.');yield say('haram','언제 냈는데요?');yield say('peng','삼백 년 전입니다.');yield say('haram','……그건 잊어버린 거 아닐까요.');yield say('peng','본관 남쪽 결재실에서 지금도 쾅쾅 소리가 납니다. 일은 하고 계신 것 같은데, 무서워서 못 가겠어요.');yield saveF('sq_stp0');return}
  yield say('peng','본관 남쪽입니다. 쾅쾅 소리가 나는 문이요. …저는 여기서 짐을 들고 있겠습니다.')})()}});
room('4-1','appr',{name:'결재실',theme:'dark',music:'dark',w:26,h:24,make(A){A.r(4,4,17,12,'p').r(7,6,11,8,'k').r(11,16,3,4,'p');
 A.e('sorter',5,4).e('shelf',8,4).e('desk',12,4).e('shelf',16,4).e('books',18,4).e('parcels',4,14).e('sackL',20,14).e('candle',4,9).e('candle',20,9).e('desk',4,12).e('oldbook',19,12);A.e('warp',12,19,{to:'hall',tx:8,ty:21,sty:'star'}).e('star',20,6).e('stamp',4,7).e('stamp',20,11).e('chest',14,5,{need:'$sq_stpg',loot:{gold:1400,gem:60}});coins(A,[[8,8],[16,8],[9,12],[15,12],[12,14]]);
 A.e('en',12,8,{t:'kwang',g:'kw',wait:'wgo',f:'!$sq_stpg',see:30,keepA:1});stay(A,'kwang',12,8,'sq_stpg',st);
 A.zone(6,9,13,7,{f:'!$sq_stpg',run:function*(){yield cam(12,8,.7);yield quake(8);yield say(null,'쾅. 쾅. 커다란 도장 병정이 서류 더미에 빨간 도장을 찍고 있다. 전부 같은 글자다.');yield camB();yield say('kwang','반려.');yield say('haram','아직 아무 말도 안 했는데요.');yield say('kwang','사유. 말이 짧다.');yield say('haram','안녕하세요, 저는 별빛 우체국의 하람이라고 하고요, 다름이 아니라 짐꾼 펭구 씨의 휴가 신청서를 찾으러 왔습니다.');yield say('kwang','반려. 사유. 말이 길다.');yield say('haram','어쩌라는 거예요!');yield mus('boss');yield setC('wgo')}});
 A.on=[['clr_kw',function*(){yield mus('dark');yield wait(.6);yield whoAt('kwang',{},st);yield say('kwang','결재할… 서류가… 이제 없나.');yield say('haram','한 장 남았어요. 여기, 맨 밑에.');yield say(null,'삼백 년 동안 깔려 있던 종이는 납작하고 따뜻했다. “휴가 신청서. 사유: 하늘이 예뻐서.”');yield wait(.4);yield quake(14);yield snd('stamp');yield say('kwang','……승인.');yield say(null,'파란 도장이었다. 잉크가 한 번도 닳지 않은 새 도장.');yield say('kwang','나도… 한 장… 써도 되나.');yield say('haram','뭘요?');yield say('kwang','휴가.');yield say('haram','…사유는요?');yield say('kwang','팔이… 아프다.');yield swap('kwang','sq_stpg');yield doit(()=>got([['i_letter','승인된 휴가 신청서']]))}]]}})}
// 끝판에도 주울 것을 조금 더
more('4-3','top',A=>coins(A,[[8,12],[20,12],[14,20],[9,18],[19,18],[14,8]]));more('4-3','sky',A=>{coins(A,[[8,14],[22,14],[15,20],[10,19],[20,19],[15,8]])});more('4-4','hall',A=>coins(A,[[6,11],[18,17],[10,15],[24,11],[26,17]]));
// 현황 창과 수집 화면에 부탁을 보여 준다
{const s0=stPanel;stPanel=function(t){s0(t);const s=G.stage,q=s&&SQ[s.id],g=document.querySelector('.stp .gL');if(!q||!g||spT!='goal')return;const d=SAVE.f[q.k],i=q.s.findIndex(z=>!hasF(z[0])),h=document.createElement('div');h.innerHTML=`<h3>마을 부탁 · ${q.n}</h3><div class="gls"><p class="${d?'d':'c'}">${d?'✓ 감사 도장을 받았다':'▸ '+q.s[i][1]}</p></div>`;g.insertBefore(h,g.querySelectorAll('h3')[1]||null)};
 const c0=openCollect;openCollect=function(){c0();const c=document.querySelector('.clv .ctt')||document.querySelector('.ctt');if(c){const e=document.createElement('span');e.innerHTML=`<img src="${iconURL('i_letter')}">감사 도장 <b>${thx()}/5</b>`;e.onclick=()=>{sfx('click');toast(`마을 부탁을 들어줄 때마다 모두의 체력과 공격이 2%씩 오른다. 지금 +${thx()*2}%`)};c.appendChild(e)}}}

// ===== 월드 2 새 그림(2026-12-23)과 새 기믹 그림 연결 =====
Object.assign(PD,{wagon:[190,.2],camelsit:[160,.2],fruitst:[176,.2],lantp:[84,.08],flipB:[128,.14],flipO:[128,.14],catgate:[170,.14],carpets:[112,.2],lowf:[108,.22],cushp:[78,.36],fishp:[60,.4],oven:[120,.2],burrow:[130,.34],boat:[170,.26],camelfl:[96,.08],moonl:[84,.12],
 stallp:[182,.2],starline:[176,.1],shroomp:[82,.12],wellg:[136,.2],bunk:[150,.2],jarshelf:[122,.16],teatab:[118,.24],nightf:[78,.12],rockhouse:[230,.2],spirst:[150,.16],fountn:[170,.24],sandfall:[110,.14],catst2:[96,.16],glowcrate:[96,.22],sleepb:[116,.28],telesc:[104,.12],
 raftl:[170,.4],pendul:[130,.1],pressm:[140,.18],gclock:[104,.1],sorter3:[190,.2],songB:[86,.18],songY:[86,.18],songG:[86,.18],songR:[86,.18],sramp:[190,.24],letterb:[88,.26],tileS:[104,.5],tileSo:[104,.5],pbox:[62,.3],chand:[130,.3],rcrate:[104,.24]});
// 지나갈 수 없는 물건(칸 크기). 새 물건을 넣을 때는 여기에도 적을 것
K.flipper={solid:1};
Object.assign(SOL,{wagon:[2,1],camelsit:[2,1],fruitst:[2,2],stallp:[2,2],lantp:0,carpets:[2,1],lowf:0,oven:1,boat:[2,1],camelfl:1,moonl:1,starline:[2,1],shroomp:1,wellg:[2,2],bunk:[2,1],jarshelf:[2,1],teatab:0,nightf:0,rockhouse:[3,2],spirst:1,fountn:[2,2],catst2:1,glowcrate:1,telesc:0,catgate:0,cushp:0,fishp:0,sleepb:0,burrow:0,sandfall:0,gclock:1,sorter3:[2,1],letterb:1,rcrate:1});
Object.assign(SPN,{camelb:['npc3',4],camelk:['npc3',5],moleo:['npc3',6],fennec:['npc3',7],hedgeb:['npc3',8],owla:['npc3',9],lizw:['npc3',10],turtleg:['npc3',11],mumk:['npc3',12],goatb:['npc3',13],meerk:['npc3',14],royalc:['npc3',15]});
Object.assign(NAME,{camelb:'대상 대장 혹부리',camelk:'꼬마 낙타 콩콩',moleo:'두더지 노인',fennec:'사막여우 여름',hedgeb:'고슴도치 빵장수',owla:'부엉이 천문학자',turtleg:'거북 할머니',mumk:'붕대 고양이',goatb:'염소 집사',meerk:'미어캣 형제',worm:'꿀꺽이'});
Object.assign(FACE,{camelb:'ut0',golem:'ut1',catn:'ut2',worm:'ut3',lizm:'ut4',lizw:'ut5',lizk:'ut6',digger:'ut7'});
Object.assign(VOICE,{camelb:150,camelk:420,moleo:170,fennec:400,hedgeb:260,owla:230,turtleg:200,mumk:440,meerk:380,worm:70});
Object.assign(MON,{
 mcat:{n:'붕대 고양이 유령',s:'e6',r:0,hp:220,atk:42,sp:2.7,el:'l',at:[{k:'cone',rg:1.6,w:.42,cd:1.2,m:1}],xp:14},
 shark:{n:'모래상어',s:'e6',r:1,hp:260,atk:48,sp:2.4,el:'e',at:[{k:'dashc',rg:3.8,len:3.9,w:.55,cd:2,m:1}],xp:16},
 lbat:{n:'등불 박쥐',s:'e6',r:2,hp:240,atk:44,sp:1.9,el:'f',fly:26,keep:3.2,at:[{k:'shot',rg:5.5,w:.6,cd:2,m:.8,pj:'dark',n:4}],xp:16},
 gmask:{n:'황금 가면',s:'e6',r:3,hp:270,atk:47,sp:2.4,el:'d',fly:12,at:[{k:'cone',rg:1.9,w:.48,cd:1.5,m:1.05}],xp:16}});
// 꿀꺽이: 덮칠 때 솟아올라 내리찍고, 폭탄을 삼키면 볼이 부풀고, 배가 차면 잔다
function wormDraw(x,e,P,add){const T=e.wt;if(getF(e.set)&&e.set=='wz'&&(e.slp||getF('zee')||getF('fin'))){const p=e.wp||[e.x+6,e.y+8.5],[a,b]=P(...p);add(p[0]+p[1],()=>{shadow(x,a,b+4,84,.34);spr(x,'b6',8,a,b+10,0,{s:.95,qy:1+Math.sin(G.t*1.6)*.035,qx:1-Math.sin(G.t*1.6)*.015});const k=(G.t*.55)%1;popText(x,'z',a+66+k*34,b-104-k*46,22+k*16,'#dfe8ff')});return}
 if(!T||G.t>T.t1)return;const[a,b]=P(T.x,T.y),q=G.t-T.t0,L0=T.t1-T.t0,up=clamp(q/.22,0,1),dn=clamp((T.t1-G.t)/.28,0,1),h=Math.min(up*(2-up),dn);let f=0;
 if(T.k=='hit')f=q<.82?2:3;else if(T.k=='eat')f=q<.3?3:q<1.05?4:T.end?0:5;
 add(T.x+T.y+(f==3?.6:0),()=>{const w=T.k=='eat'&&f==4?Math.sin(q*34)*.03:0;shadow(x,a,b+4,92*h,.36);spr(x,'b6',f,a+(f==2?Math.sin(q*40)*1.6:0),b+12,T.fl,{s:1,qy:Math.max(.05,h)*(1+w),qx:1-w+(1-h)*.18})})}
const wormSet=(e,k,x,y,d,end)=>{const u=L(),[a]=[(x-y)-(u.x-u.y)];e.wt={k,x,y,t0:G.t,t1:G.t+d,fl:a>0?1:0,end};e.wp=[x,y]};
// 돌고 있는 뒤집개
function flipDraw(x,e,X,Y){prop(x,getF('flip')?'flipO':'flipB',X,Y+6);glow(X,Y-56,90,getF('flip')?'255,190,110':'120,180,255',.35)}
more('2-3a','dune',A=>{A.e('camelfl',13,20).e('oven',25,20)});
more('2-4a','shade',A=>{
 A.e('npc',21,19,{s:'hedgeb',id:'sE',talk:()=>(function*(){const n=e_('sE');if(w2n()){yield say(n,'위에서도 굽고 아래에서도 굽지. 밤참이라는 게 생겼거든! 얼마나 그리웠던 말인지.');return}yield say(n,'갓 구운 빵 있어. 여기 사람들은 때를 모르니까 하루에 여섯 끼를 먹어. 나야 좋지만.');yield say('mio','여섯 끼에 이불까지. 정말 여기 살까.')})()});
 A.e('npc',44,20,{s:'owla',id:'sF',talk:()=>(function*(){const n=e_('sF');if(w2n()){yield say(n,'보았나! 진짜 별이야! 내 계산보다 삼 년 늦었지만 별은 늘 그 자리에 있었어.');return}yield say(n,'나는 별을 연구하네. 삼 년째 종이별을 보고 있지. 저 위 아흔아홉 개의 이름을 다 외웠어.');yield say('haram','한 자리가 비었던데요.');yield say(n,'그래. 거기 달릴 별은 이름이 아직 없어. 접은 아이가 못 정했거든.')})()});
 A.e('npc',26,27,{s:'turtleg',id:'sG',talk:()=>(function*(){const n=e_('sG');yield say(n,w2n()?'천천히 올라가 보는 중이란다. 내일쯤 계단 끝에 닿겠지.':'여기 내려오는 데 이틀 걸렸단다. 그런데 하루가 안 가니, 이틀인지 아닌지 알 수가 있나.')})()});
 A.e('npc',8,28,{s:'meerk',id:'sH',talk:()=>(function*(){const n=e_('sH');yield say(n,w2n()?'망보는 일은 끝났어! 이제 밤에는 자. 형은 아직도 서서 자지만.':'우리가 망을 봐. 해가 지는지 안 지는지. 삼 년째 안 졌어. 보고 끝!')})()});
 A.e('sleepb',5,29).e('catst2',17,24).e('sleepb',20,34)});

// ===== 숨은 던전: 월드마다 하나. 작은 열쇠 → 큰 열쇠 → 우두머리, 그리고 첫 번째 하람의 수첩 한 쪽 =====
Object.assign(MEMO,{
 m22:{n:'첫 번째 하람의 수첩 1쪽',w:'1-D',t:'“첫 출근. 누나가 접수대에 있어서 하나도 안 무섭다. 배달 여섯 통, 넘어진 횟수 여섯 번. 내일은 다섯 번만 넘어지기.”'},
 m23:{n:'첫 번째 하람의 수첩 2쪽',w:'2-D',t:'“오늘은 슬픈 편지를 배달했다. 받는 사람이 울었다. 나쁜 소식은 안 갖다주면 좋겠다고 생각했다. 생각만 했다. 아직은.”'},
 m24:{n:'첫 번째 하람의 수첩 3쪽',w:'3-D',t:'“누나가 내 이름을 처음으로 틀렸다. 바로 고쳐 부르고 웃었다. 웃는 데 힘이 드는 사람은 처음 봤다.”'},
 m25:{n:'첫 번째 하람의 수첩 마지막 쪽',w:'4-D',t:'“나한테 편지가 왔다. 누나 글씨다. 봉인을 뜯다가 도로 붙였다. 안 읽으면 아직 아무 일도 안 일어난 거니까. 다음 하람에게. 미안. 대신 읽어 줘.”'}});
Object.assign(MON,{
 thornq:{n:'먹보 덩굴 덥석이',ttl:'젖은 편지를 먹고 자란 꽃',s:'e2',r:2,boss:1,mb:1,hp:5200,atk:66,sp:0,el:'e',root:1,sc:2.1,r0:.7,pat:['fan','roots','rain','roots','summon'],sum:['moth','thornp'],xp:180},
 potk:{n:'항아리 대왕 꿀렁',ttl:'삼백 년 묵은 향신료',s:'e3',r:1,boss:1,mb:1,hp:8600,atk:69,sp:1.8,el:'d',fly:10,sc:1.95,r0:.6,pat:['fan','clockb','rain','ring','summon'],sum:['pot','lizard'],xp:300},
 frozk:{n:'얼어붙은 소포왕',ttl:'받는 사람: 없음',s:'e4',r:1,boss:1,mb:1,hp:13500,atk:82,sp:2,el:'w',fly:14,sc:1.95,r0:.6,pat:['sweep','snowr','leap','breath','summon'],sum:['frozen','hare'],xp:460},
 bookk:{n:'깨무는 백과사전',ttl:'가나다순으로 문다',s:'e5',r:2,boss:1,mb:1,hp:17500,atk:88,sp:1.9,el:'e',sc:2,r0:.65,pat:['fan','stampq','inkw','rain','summon'],sum:['tome','crow'],xp:620}});
for(const k of['thornq','potk','frozk','bookk'])NAME[k]=MON[k].n;
Object.assign(BTH,{thornq:['#8ad05a','#ff7ab0','#4fd8ff'],potk:['#ffd98a','#a86bff','#fff'],frozk:['#bfe6ff','#fff','#7ac8ff'],bookk:['#f4ead0','#ff8a5a','#4fd8ff']});
Object.assign(BSG,{thornq:'roots',potk:'clockb',frozk:'sweep',bookk:'inkw'});
const DX=(A,x,y,o)=>{A.e('door',x,y,o)};
// 우두머리 방 틀
function lair(id,t,g,thm,mus,bs,deco,scene,win,mm,loot){return{name:scene.nm,theme:thm,music:mus,w:28,h:25,make(A){A.o(13.5,11,9,7.2,bs,.1).r(12,17,3,4,bs);deco(A);A.e('altar',9,17).e('en',13,8,{t,g,wait:g+'go',see:30,keepA:1});
 A.e('chest',13,6,{big:1,need:'fin',loot}).e('memo',16,7,{id:mm,f:'fin'}).e('warp',13,20,{end:1,f:'fin'}).e('star',20,10);coins(A,[[8,8],[18,8],[7,12],[19,13]]);
 A.zone(7,9,14,8,{f:'!clr_'+g,run:function*(){yield*scene.run();yield mus_('boss');yield setC(g+'go')}});A.on=[['clr_'+g,function*(){yield mus_(mus);yield wait(.7);yield*win();yield setC('fin')}]]}}}
const mus_=n=>doit(()=>music(n));
// ---------- 1-D 물에 잠긴 우편 창고 ----------
stage('1-D',{w:1,sub:1,no:'숨은 던전 1',n:'물에 잠긴 우편 창고',lv:9,par:420,pos:[83,77],un:()=>!!SAVE.cl['1-5'],start:['main',20,33],d:'강물이 차올라 버려진 옛 창고. 안쪽에서 무언가 우물우물 씹는 소리가 난다.',reward:'compass',
 intro:function*(){yield wait(.4);yield say('danpung','강 밑에 이런 데가 있었어? 물 냄새랑… 종이 씹는 냄새가 나.');yield say('haram','종이 씹는 냄새가 뭔데?');yield say('danpung','맡아 보면 알아. 지금 나는 그거야.');yield say('mio','축축해. 베개로 쓸 만한 게 하나도 없어. 빨리 끝내자.')},
 areas:{main:{name:'물에 잠긴 우편 창고',theme:'cave',music:'roots',w:42,h:37,make(A){A.r(16,29,9,6,'c').r(19,25,3,4,'c').r(13,16,15,9,'c').r(20,12,1,4,'c').r(16,6,9,6,'c').r(28,22,4,3,'c').r(32,12,7,5,'c').r(32,17,7,6,'w').r(32,23,7,4,'c').r(9,20,4,1,'c').r(1,13,8,6,'c').r(4,19,1,1,'c').r(1,20,8,7,'c');
  A.e('sign',17,30,{txt:'옛 우편 창고. 작은 열쇠는 동쪽 물 건너, 큰 열쇠는 서쪽 벽 너머. 순서를 바꾸면 헤맴.'}).e('stlant',16,29).e('stlant',24,29).e('parcels',23,33).e('crates',17,33).e('altar',24,23).e('mapboard',15,16).e('shelf',22,16).e('stlant',14,24).e('xtal',27,17).e('books',17,6).e('stlant',16,11).e('stlant',24,11);
  A.e('raft',33,20,{w:3,h:3,path:[[33,20],[33,17]],auto:1,sp:2.2}).e('chest',36,13,{loot:{key:'sm',kn:'작은 열쇠',gold:160}}).e('sackL',33,12).e('xtal',38,26).e('stlant',38,12);en(A,'thornp',[[37,15]],{g:'e'});en(A,'blob',[[34,14],[36,15]],{g:'e'});en(A,'moth',[[36,20]],{kp:2});en(A,'blob',[[35,25]]);
  DX(A,11,20,{key:'sm',ax:'x'});A.e('bombplant',7,24).e('crack',4,19).e('sign',7,21,{txt:'벽 너머 발판 둘. 길 한가운데서 쉬는 돌이 제일 나쁜 돌이다.'});RST(A,8,17);A.e('block',3,16).e('block',6,15).e('plate',3,14,{set:'pa',who:'block'}).e('plate',2,15,{set:'pb',who:'block'}).e('chest',5,13,{big:1,need:'pa&pb',loot:{key:'big',kn:'커다란 창고 열쇠',gold:240}}).e('star',1,26).e('inkc',2,21).e('stlant',1,13);en(A,'bomber',[[3,23],[6,26]]);
  DX(A,20,13,{key:'big'});A.e('warp',20,7,{to:'lair',tx:13,ty:18,sty:'star'}).e('altar',23,8);A.secret(28,18,2,1,'c').r(29,17,2,3,'c').e('star',30,18).e('chest',30,17,{loot:{gem:50}});
  en(A,'blob',[[16,19],[24,20]],{g:'h'});en(A,'moth',[[20,18]],{g:'h'});en(A,'thornp',[[18,17]],{g:'h'});en(A,'owl',[[20,9]],{elite:'shield'});
  coins(A,[[18,31],[22,32],[20,27],[15,21],[25,18],[30,23],[37,25],[33,24],[38,14],[10,20],[2,18],[8,14],[5,25],[17,9],[23,10]]);
  A.on=[['pa&pb',function*(){yield say('haram','됐다! 어디선가 상자가 떨어지는 소리가 났어.')}]]}},
 lair:lair('1-D','thornq','tq','hollow','roots','m',A=>{A.e('roots',5,8).e('roots',20,7).e('bluefl',6,14).e('bluefl',21,14).e('xtal',9,5).e('inkc',18,16)},{nm:'덩굴의 식탁',run:function*(){yield cam(13,8,.7);yield say(null,'커다란 꽃 한 송이가 젖은 편지 더미를 우물우물 씹고 있다.');yield camB();yield say('haram','저기요! 그거 우편물이에요!');yield say('thornq','덥석.');yield say('danpung','방금 대답 대신 한 통 더 먹었어.');yield say('mio','나 저 기분 알아. 간식 먹는데 말 걸면 싫지.');yield say('thornq','덥석덥석!')}},
  function*(){yield say(null,'꽃이 크게 트림을 하더니 편지 한 뭉치를 토해 냈다. 젖었지만 글씨는 멀쩡하다.');yield say('danpung','이 수첩은 뭐야? 표지에 “하람”이라고 써 있는데.');yield say('haram','…글씨가 지금보다 삐뚤빼뚤해. 첫 번째 나인가 봐.');yield say(null,'덩굴이 하람의 손등을 살짝 물었다. 아프지 않았다. 미안하다는 뜻 같았다.')},'m22',{gold:700,gem:80,item:'ranger'})}});
// ---------- 2-D 거꾸로 선 피라미드 ----------
stage('2-D',{w:2,sub:1,no:'숨은 던전 2',n:'거꾸로 선 피라미드',lv:18,par:480,pos:[84,77],un:()=>!!SAVE.cl['2-3'],start:['main',21,33],d:'지을 때 도면을 뒤집어 본 탓에 땅속으로 자란 피라미드. 아무도 틀렸다고 말해 주지 않았다.',reward:'clover',
 intro:function*(){yield wait(.4);yield say('rua','어릴 때 들었어. 도면을 거꾸로 들고 지은 피라미드가 있다고.');yield say('haram','중간에 아무도 몰랐대요?');yield say('rua','다들 알았대. 말하기가 무서웠을 뿐이지.');yield say('mio','…우체국이랑 비슷하네.')},
 areas:{main:{name:'거꾸로 선 피라미드',theme:'tomb',music:'temple',w:43,h:37,make(A){A.r(17,29,9,6,'b').r(20,25,3,4,'b').r(13,14,17,11,'b').r(16,17,8,4,'k').r(21,10,1,4,'b').r(14,3,15,7,'b').r(9,19,4,1,'b').r(1,13,8,12,'x').r(6,18,3,3,'b').r(6,13,3,2,'b').r(1,13,2,3,'b').r(1,19,4,6,'b').r(30,19,4,1,'b').r(34,14,7,10,'b');
  A.e('sign',18,30,{txt:'입구가 꼭대기요, 꼭대기가 바닥이다. 작은 열쇠는 북쪽, 큰 열쇠는 서쪽, 왕은 동쪽.'}).e('spillar',17,29).e('spillar',25,29).e('goldp',24,33).e('sarco',14,24).e('urn',28,24).e('spillar',13,14).e('spillar',29,14).e('altar',28,23);
  A.e('sun',14,22,{dir:[1,0]}).e('mirror',26,22,{rot:0}).e('mirror',26,16,{rot:1}).e('block',19,16).e('sunT',15,16,{set:'l1'}).e('gate',21,12,{f:'l1'}).e('sign',24,24,{txt:'빛은 돌을 이기지 못한다. 돌은 사람을 이기지 못한다.'});RST(A,17,24);
  A.e('chest',21,4,{need:'clr_n',loot:{key:'sm',kn:'작은 열쇠',gold:260}}).e('spillar',14,3).e('spillar',28,3).e('candle',17,3).e('candle',25,3).e('star',28,9);en(A,'lizard',[[17,6],[25,6]],{g:'n'});en(A,'pot',[[19,5],[23,5]],{g:'n'});en(A,'sandg',[[21,6]],{g:'n',elite:'shield'});
  DX(A,11,19,{key:'sm',ax:'x'});A.e('tbr',6,15,{fw:3,fh:3,cyc:[3.6,2.2,0]}).e('tbr',3,13,{fw:3,fh:2,cyc:[3.6,2.2,1.8]}).e('tbr',1,16,{fw:2,fh:3,cyc:[3.6,2.1,.9]}).e('tbr',5,19,{fw:1,fh:2,f:'sc'}).e('lever',3,21,{set:'sc',once:1}).e('chest',2,23,{big:1,loot:{key:'big',kn:'왕의 큰 열쇠',gold:380}}).e('star',1,13).e('urn',4,24).e('sign',8,18,{txt:'떨어져도 다시 올라온다. 도면을 거꾸로 봤기 때문이다.'});en(A,'scorp',[[2,21]]);
  DX(A,31,19,{key:'big',ax:'x'});A.e('altar',35,22).e('warp',38,18,{to:'lair',tx:13,ty:18,sty:'star'}).e('spillar',34,14).e('spillar',40,14).e('goldp',40,22).e('sarco',36,14);
  A.secret(30,15,2,1,'b').r(31,14,1,3,'b').e('chest',31,14,{loot:{gem:70}}).e('star',31,16);
  en(A,'scorp',[[17,19],[25,19]],{g:'h'});en(A,'lizard',[[21,16]],{g:'h'});en(A,'sandg',[[21,20]],{g:'h'});
  coins(A,[[19,31],[23,32],[21,27],[15,19],[28,17],[22,23],[16,8],[26,8],[21,8],[7,20],[7,13],[2,14],[2,20],[36,20],[39,16]]);
  A.on=[['l1',function*(){yield say('rua','빛이 닿았어! 북쪽 문이 열린다!')}],['clr_n',function*(){yield say('haram','상자다. 천장에서 떨어졌어.');yield say('rua','거꾸로니까. 원래는 바닥에서 솟는 상자야.')}]]}},
 lair:lair('2-D','potk','pk','tomb','temple','b',A=>{A.r(9,8,9,7,'k');A.e('goldp',5,8).e('goldp',21,8).e('pots',6,14).e('pots',20,15).e('candle',9,4).e('candle',17,4).e('sarco',4,11)},{nm:'향신료 창고',run:function*(){yield cam(13,8,.7);yield say(null,'커다란 항아리가 재채기를 참고 있다. 뚜껑이 들썩들썩한다.');yield camB();yield say('potk','누, 누구냐. 나는 왕이다. 에… 에….');yield say('haram','왕이 항아리에 들어 있어요?');yield say('potk','향신료 항아리에 숨었다가 삼백 년이 지났… 에… 에….');yield say('mio','엎드려.');yield say('potk','엣취!!')}},
  function*(){yield say('potk','…시원하다! 삼백 년 만에 코가 뚫렸다!');yield say('haram','그동안 왜 안 나오셨어요?');yield say('potk','도면이 거꾸로라고 말한 게 나였거든. 다 지은 다음 날에. 부끄러워서 숨었지.');yield say('rua','늦게라도 말한 게 어디예요.');yield say('potk','이건 전에 온 우체부가 두고 간 거다. 너랑 닮았는데, 울고 있었다.')},'m23',{gold:1400,gem:100,item:'sunb'})}});
// ---------- 3-D 얼음 소포 창고 ----------
stage('3-D',{w:3,sub:1,no:'숨은 던전 3',n:'얼음 소포 창고',lv:23,par:480,pos:[27,48],un:()=>!!SAVE.cl['3-5'],start:['main',21,33],d:'받는 사람을 못 찾은 소포가 쌓이고 쌓여 얼어 버린 창고. 가끔 상자끼리 말을 건다.',reward:'night',
 intro:function*(){yield wait(.4);yield say('baekseol','반송국보다 더 오래된 창고다. 주소가 없는 짐은 여기로 왔지.');yield say('haram','받는 사람이 없는 소포가 이렇게 많아요?');yield say('sera','“없다”기보다는… 아무도 끝까지 찾아보지 않은 거예요.');yield say('haram','그럼 오늘 찾죠. 몇 개라도.')},
 areas:{main:{name:'얼음 소포 창고',theme:'snow',music:'storm',w:43,h:37,make(A){A.r(17,29,9,6,'n').r(20,25,3,4,'n').r(13,14,17,11,'n').r(17,17,9,5,'r').r(30,19,1,2,'n').r(31,12,9,14,'n').r(32,14,7,9,'i').r(9,19,4,1,'n').r(1,12,8,14,'n').r(1,16,8,1,'#').set(5,16,'n').r(21,10,1,4,'n').r(16,3,11,7,'n');
  A.e('sign',18,30,{txt:'주소 불명 소포 창고. 동쪽: 미끄러움. 서쪽: 얼어 있음. 북쪽: 가장 오래된 짐.'}).e('snlamp',17,29).e('snlamp',25,29).e('parcels',24,33).e('crates',18,33).e('sncamp',21,19).e('snlamp',13,14).e('snlamp',29,14).e('altar',14,23).e('crates',26,24).e('parcels',28,15);
  A.e('block',33,17).e('block',37,14).e('snrock',37,18).e('plate',36,17,{set:'ip',who:'block'}).e('chest',39,25,{need:'ip',loot:{key:'sm',kn:'작은 열쇠',gold:380}}).e('sign',31,22,{txt:'얼음 위에서는 멈춰 주는 것이 있어야 멈춘다. 사람도 그렇다.'}).e('star',39,12).e('icicle',31,12);RST(A,31,24);en(A,'hedge',[[35,20]]);en(A,'hare',[[38,21]]);
  DX(A,11,19,{key:'sm',ax:'x'});A.e('braz',7,24,{lit:1}).e('icew',5,16).e('chest',2,13,{big:1,loot:{key:'big',kn:'서리 낀 큰 열쇠',gold:520}}).e('star',7,13).e('icicle',1,12).e('sncamp',2,23).e('sign',7,20,{txt:'녹이고 싶으면 불을 들고 갈 것. 던지는 것은 본인 책임.'});en(A,'frozen',[[3,20],[4,24]]);en(A,'hedge',[[4,14]]);
  DX(A,21,12,{key:'big'});A.e('altar',17,8).e('warp',21,5,{to:'lair',tx:13,ty:18,sty:'star'}).e('icicle',16,3).e('icicle',26,3).e('parcels',24,4);
  A.secret(30,16,1,1,'n');A.secret(12,16,1,1,'n').r(10,15,2,3,'n').e('chest',10,15,{loot:{gem:80}}).e('star',10,17);
  en(A,'hare',[[16,16],[27,17]],{g:'h'});en(A,'hedge',[[21,15]],{g:'h'});en(A,'yeti',[[21,22]],{g:'h'});
  coins(A,[[19,31],[23,32],[21,27],[15,18],[28,22],[24,15],[31,15],[39,18],[34,25],[7,21],[2,25],[1,20],[6,12],[18,5],[25,7]]);
  A.on=[['ip',function*(){yield say('baekseol','돌이 돌을 세웠군. 혼자였으면 끝까지 미끄러졌을 거다.');yield say('haram','…좋은 말인데 방금 저 보고 하신 거죠.')}]]}},
 lair:lair('3-D','frozk','fk','snow','storm','n',A=>{A.r(9,8,9,7,'i');A.e('crates',5,8).e('crates',20,8).e('parcels',6,14).e('parcels',20,15).e('icicle',9,4).e('icicle',17,4).e('snlamp',4,11)},{nm:'가장 오래된 짐',run:function*(){yield cam(13,8,.7);yield say(null,'소포 하나가 다른 소포들을 깔고 앉아 있다. 얼음으로 된 왕관을 썼다.');yield camB();yield say('frozk','나는 삼백 년 동안 배달되지 않았다. 그러므로 왕이다.');yield say('haram','받는 사람이 누군데요?');yield say('frozk','…글씨가 얼어서 못 읽는다. 읽히기 전까지 나는 누구의 것도 아니다!');yield say('baekseol','외롭다는 말을 길게도 하는군.')}},
  function*(){yield say(null,'얼음이 녹자 겉면의 글씨가 드러났다. “받는 사람: 이 소포를 여는 사람.”');yield say('frozk','…뭐?');yield say('haram','그럼 아무나 열어도 되는 거였네요.');yield say('frozk','삼백 년 동안… 아무나면 됐던 거냐.');yield say('sera','안에는 장갑이 들어 있어요. 여덟 켤레나요. 그리고… 수첩이요.');yield say('haram','장갑은 다 같이 끼고 가요. 손 시려운데 잘됐다.')},'m24',{gold:2200,gem:120,item:'fur'})}});
// ---------- 4-D 지하 구 층 분실물 보관소 ----------
stage('4-D',{w:4,sub:1,no:'숨은 던전 4',n:'지하 구 층 분실물 보관소',lv:29,par:540,pos:[81,55],un:()=>!!SAVE.cl['4-3'],start:['main',22,35],d:'잃어버린 물건과 잊어버린 약속이 가나다순으로 꽂혀 있다. 사서는 없고, 책이 직접 문다.',reward:'tome',
 intro:function*(){yield wait(.4);yield say('geomun','야간조에서도 소문만 돌던 곳이다. 지하 구 층. 승강기에는 팔 층까지밖에 없지.');yield say('haram','그럼 어떻게 내려왔어요?');yield say('geomun','떨어졌잖나. 방금.');yield say('sera','“가”부터 “하”까지 분실물이 꽂혀 있대요. 하람 님은… 제일 마지막 칸이겠네요.')},
 areas:{main:{name:'분실물 보관소',theme:'archive',music:'archive',w:45,h:39,belts:[{x:34,y:14,w:2,h:14,d:[0,1],sp:3.4},{x:38,y:14,w:2,h:14,d:[0,-1],sp:3.4}],make(A){A.r(18,31,9,6,'l').r(21,27,3,4,'l').r(14,16,17,11,'l').r(18,19,9,5,'k').r(31,21,2,1,'l').r(33,14,10,14,'l').r(10,21,4,1,'l').r(0,14,11,14,'l').r(22,12,1,4,'l').r(17,5,11,7,'l');A.r(0,14,1,14,'#');
  A.e('sign',19,32,{txt:'분실물 보관소. 가 칸은 동쪽, 나 칸은 서쪽, 하 칸은 북쪽. 책에게 손가락을 내밀지 말 것.'}).e('stlamp',18,31).e('stlamp',26,31).e('bookpile',25,35).e('bookpile',19,35).e('altar',29,25).e('bookshelf',15,16).e('bookshelf',26,16).e('blueflame',14,26).e('blueflame',30,17).e('candle',18,18).e('candle',26,18);
  A.e('press',36,17,{per:3.2,off:0}).e('press',36,24,{per:3.2,off:1.6}).e('chest',42,20,{loot:{key:'sm',kn:'작은 열쇠',gold:600}}).e('star',42,14).e('sign',33,26,{txt:'벨트는 멈추지 않는다. 도장도 멈추지 않는다. 사람만 멈춘다.'}).e('bookpile',42,27);en(A,'doll',[[41,17],[41,24]]);en(A,'crow',[[41,21]]);
  DX(A,12,21,{key:'sm',ax:'x'});for(const[i,x,y]of[[1,3,16],[2,5,16],[3,7,16],[4,9,16],[5,9,18],[6,7,18],[7,5,18],[8,3,18],[9,3,20],[10,5,20],[11,7,20]])A.e('spad',x,y,{g:'sp',id:i});A.e('chest',2,25,{big:1,need:'sp',loot:{key:'big',kn:'하 칸의 큰 열쇠',gold:800}}).e('sign',9,23,{txt:'잊어버린 약속 열한 개. 한 번씩만 밟아 모두 이을 것. 같은 약속을 두 번 밟으면 처음부터.'}).e('star',1,27).e('blueflame',1,14).e('bookpile',10,27);en(A,'tome',[[4,24],[8,26]],{g:'w'});
  DX(A,22,14,{key:'big'});A.e('altar',18,10).e('warp',22,7,{to:'lair',tx:13,ty:18,sty:'star'}).e('bookshelf',18,5).e('bookshelf',25,5).e('blueflame',17,11).e('blueflame',27,11);en(A,'stampg',[[22,10]],{elite:'swift'});
  A.secret(31,18,1,1,'l').r(32,17,1,3,'l');A.set(32,18,'l').e('star',32,17).e('stamp',32,19);
  en(A,'tome',[[17,20],[27,20]],{g:'h'});en(A,'doll',[[20,18],[25,24]],{g:'h'});en(A,'stampg',[[22,19]],{g:'h'});
  coins(A,[[20,33],[24,34],[22,29],[15,22],[29,20],[22,25],[33,16],[36,20],[37,27],[42,23],[11,21],[2,22],[9,14],[6,22],[20,8],[25,8]]);
  A.on=[['sp',function*(){yield say('sera','약속 열한 개가 전부 이어졌어요. 하나도 안 잊혔네요.');yield say('haram','상자가 나왔다. …“하” 칸이면, 역시 나겠지.')}]]}},
 lair:lair('4-D','bookk','bk','archive','archive','l',A=>{A.r(9,8,9,7,'k');A.e('bookshelf',5,6).e('bookshelf',20,6).e('bookpile',5,14).e('bookpile',21,14).e('blueflame',9,4).e('blueflame',17,4).e('scrolls',4,11)},{nm:'하 칸',run:function*(){yield cam(13,8,.7);yield say(null,'어른 키만 한 백과사전이 스스로 책장을 넘기고 있다. 가, 나, 다… 하.');yield camB();yield say('bookk','하품. 하루살이. 하람.');yield emo('haram','!');yield say('bookk','하람. 이름씨. 하나, 배달하다가 넘어지는 사람. 둘, 편지를 끝까지 읽지 않은 사람.');yield say('haram','…둘째 뜻은 고쳐야 해요.');yield say('bookk','정정 요청은 이빨로 접수합니다.')}},
  function*(){yield say('bookk','…정정합니다. 하람. 이름씨. 하나, 배달하다가 넘어지는 사람.');yield say('haram','그건 그대로예요?');yield say('bookk','둘. 넘어져도 끝까지 배달하는 사람.');yield wait(.4);yield say(null,'책이 마지막 장을 펼쳤다. 책장 사이에 낡은 수첩 한 쪽이 끼워져 있다.');yield say('haram','첫 번째 나. …이제 읽었어. 대신이 아니라, 내가.')},'m25',{gold:3200,gem:150,item:'scarf'})}});
for(const k of['1-D','2-D','3-D','4-D'])STG[k].dun=1;
Object.assign(GOAL,{
 '1-D':[['clr_h|sm','창고 가운데의 적 물리치기'],['smk','동쪽에서 뗏목을 타고 작은 열쇠 찾기'],['pa&pb','서쪽 벽을 부수고 발판 두 개에 돌 올리기'],['@lair','큰 열쇠로 북쪽 문을 열고 들어가기'],['clr_tq','먹보 덩굴 덥석이 이기기'],[0,'푸른 별 발판으로 나가기']],
 '2-D':[['l1','북쪽 문 열기'],['clr_n','북쪽 방의 적 물리치고 작은 열쇠 얻기'],['sc','서쪽의 사라지는 다리를 건너 큰 열쇠 찾기'],['@lair','동쪽 문을 열고 들어가기'],['clr_pk','항아리 대왕 꿀렁 이기기'],[0,'푸른 별 발판으로 나가기']],
 '3-D':[['ip','동쪽 얼음판의 발판 누르기'],['@lair','서쪽에서 큰 열쇠를 찾아 북쪽 문 열기'],['clr_fk','얼어붙은 소포왕 이기기'],[0,'푸른 별 발판으로 나가기']],
 '4-D':[['sp','동쪽 벨트 너머 작은 열쇠를 찾아 서쪽의 약속 잇기'],['@lair','큰 열쇠로 북쪽 문을 열고 들어가기'],['clr_bk','깨무는 백과사전 이기기'],[0,'푸른 별 발판으로 나가기']]});
GOAL['1-D'].splice(0,2);

// ===== 짧은 스테이지 늘리기(2026-12-23): 구역 여덟 곳과 새 기믹 =====
// 새 기믹: 물길 손잡이(tg), 물그림자(refl), 발자국 길(mpath), 꿈틀 벨트(beat), 고양이 구멍(catg), 미끄럼 방(slip), 눈굴(burrow)·두더지 잡기(mole), 낱말 끼우기(slot)
Object.assign(PD,{wmill:[300,.16],cog:[84,.16],sluice:[128,.2],notchp:[72,.14],stepst:[98,.5],burrows:[126,.26],carrotp:[112,.2],beansk:[78,.16],gutbowl:[168,.3],boatpost:[156,.18],pawbtn:[98,.5],toychest:[104,.2],yarnb:[104,.16],icelet:[100,.2],popbook:[170,.3],lectern:[86,.14],
 hw_hoop:[80,.1],hw_kat:[80,.1]});
Object.assign(SOL,{wmill:[3,2],cog:1,sluice:[2,1],notchp:1,burrows:0,carrotp:1,beansk:1,gutbowl:1,boatpost:[2,1],toychest:1,yarnb:1,icelet:1,popbook:[2,2],lectern:1});
Object.assign(K,{mpath:{solid:0},beat:{solid:0},refl:{solid:0},catg:{solid:1},burrow:{solid:0,up(e,u){if(e.lk2&&dist(u.x,u.y,e.x+.5,e.y+.5)>1.7)e.lk2=0},act(e){burGo(e)},lab:'들어가기'},mole:{solid:1,hit(e,u){moleHit(e,u)}},whack:{solid:0},slot:{solid:1,wl:'놓기',lab:'꺼내기',act(e,u){slotTake(e,u)}}});
Object.assign(MON,{
 mothq:{n:'등불 나방 여왕',ttl:'밝은 것은 전부 내 것',s:'e2',r:1,boss:1,mb:1,hp:4700,atk:60,sp:2.2,el:'d',sc:1.75,r0:.5,fly:34,pat:['fan','rain','charge','leap'],sum:['moth'],xp:110},
 mirb:{n:'아지랑이 대장 가물가물',ttl:'어느 쪽이 진짜게',s:'e3',r:0,boss:1,mb:1,hp:5600,atk:66,sp:2.4,el:'f',sc:1.7,r0:.5,pat:['charge','spin','leap','fan'],sum:['scorp'],xp:130},
 mirc:{n:'아지랑이 대장 가물가물',s:'e3',r:0,hp:60,atk:30,sp:2.2,el:'f',sc:1.7,at:[{k:'cone',rg:1.9,w:.55,cd:1.4,m:.5}],xp:2},
 tomes:{n:'얼룩 삼키미',ttl:'글자를 지우는 버릇',s:'e5',r:2,boss:1,mb:1,hp:11800,atk:80,sp:1.7,el:'d',sc:1.75,r0:.6,pat:['inkw','fan','ring','stomp','rain'],sum:['tome','crow'],xp:420}});
for(const k of['mothq','mirb','mirc','tomes'])NAME[k]=MON[k].n;
Object.assign(BTH,{mothq:['#cfd8ff','#a88bff','#fff'],mirb:['#ffe9b0','#ffb36a','#fff'],tomes:['#1a1430','#6b5fd8','#fff']});
Object.assign(MEMO,{m29:{n:'키를 잰 기둥',w:'1-3a',t:'“같은 날, 같은 높이에 금이 두 줄. 왼쪽 금에는 ‘하람’, 오른쪽 금에는 이름을 긁어 낸 자국. 그 밑에 작은 글씨로 ‘3분 먼저 났으니까 내가 더 큰 걸로 치기’.”'},
 m30:{n:'배 속 우체통의 엽서',w:'2-3a',t:'“여기는 따뜻하고 조용합니다. 걱정 마세요. 심장 소리가 자장가 같아요. 밖에 나가면 제일 먼저 하늘을 볼 거예요. 밤하늘이면 더 좋고요.”'},
 m31:{n:'얼음 속 편지',w:'3-2',t:'“단풍아. 오늘은 눈이 와서 배달이 늦었어. 너는 추위를 많이 타니까 답장은 집 안에서 써. 밖에서 쓰면 글씨가 떨려서 엄마가 걱정하거든.”'},
 m32:{n:'쓰다 만 기록',w:'4-2',t:'“접수대에는 언제나 누가 앉아 있었다. 나는 그 사람을 매일 봤다. 그런데 이름을 쓰려고 하면 펜이 멈춘다. 펜이 고장 난 게 아니다.”'}});
// 마지막 발판을 다음 구역으로 잇는다(목록 순서는 그대로)
const cont=(id,ar,to,tx,ty,o={})=>{const e=[...STG[id].areas[ar].ents].reverse().find(e=>e.k=='warp'&&e.end);delete e.end;Object.assign(e,{to,tx,ty,nx:1},o);STG[id].par+=240;return e};
const goalIn=(id,...g)=>{const l=GOAL[id];l.splice(l.length-1,0,...g)};
// ----- 물길 손잡이: 같은 이름의 손잡이가 모두 함께 움직인다 -----
{const p0=pull;pull=function(e){if(!e.tg)return p0(e);const v=getF(e.set)?0:1;for(const q of G.ents)if(q.k=='lever'&&q.set==e.set)q.on=v;e.cd=.5;sfx('plate');setF(e.set,v);shake(5);toast(v?e.t1:e.t0);ashore()};
 // 물이 바뀌어 발밑이 사라진 사람은 가까운 땅으로 옮긴다
 const ashore=()=>{for(const p of G.party){if(p.dead||!blk(p.x,p.y))continue;let b=null,bd=99;for(let j=-7;j<8;j++)for(let i=-7;i<8;i++){const X=Math.floor(p.x)+i+.5,Y=Math.floor(p.y)+j+.5,d=dist(X,Y,p.x,p.y);if(d<bd&&!blk(X,Y)&&!onRaft(X,Y)&&'gnsabekdpy'.includes(MAP.A.at(Math.floor(X),Math.floor(Y)))){bd=d;b=[X,Y]}}if(b){p.x=b[0];p.y=b[1];p.tr=[];p.vx=p.vy=0;p.dash=0;part(p.x,p.y,.1,['#d8f4ff','#8fd8ff'],10,1.6,6,-1,.5)}}const u=L();if(u)G.safe=[u.x,u.y]};
 const e0=enterArea;enterArea=function(...a){const r=e0(...a);for(const e of G.ents){if(e.k=='lever'&&e.tg)e.on=getF(e.set)?1:0;if(e.k=='slot'){const p=G.run.st['sl:'+uid(e)];if(p){e.wd=p;const q=G.ents.find(z=>z.pid==p);if(q&&!q.gone){q.gone=true;solidE(q,-1)}}}}for(const p of G.party)p.slp=null;return r}}
// ----- 물그림자: 왼쪽(진짜 땅)을 오른쪽에 비춘다. cx를 기준으로 좌우가 바뀐다 -----
function reflDraw(x,e,P){const u=L();if(!u)return;x.save();
 if(e.pond){const inv=(sh,fr,X,Y,fl,a)=>{const[A,B]=P(clamp(X,e.x+.7,e.x+e.w-.7),clamp(Y,e.y+.6,e.y+e.h-.6));x.save();x.translate(A+Math.sin(G.t*2.4)*2,B);x.scale(1,-1);spr(x,sh,fr,0,0,fl,{a});x.restore()};
  for(const p of G.party)if(!p.dead&&(!e.tw||p===u)&&p.x<e.x+e.w&&p.y<e.y+e.h&&p.x>e.x-1.6&&p.y>e.y-1.8&&(p.x<e.x||p.y<e.y))inv(p.fs||p.s,p.fr||0,p.x+.75,p.y+.75,p.flip,.5);
  if(e.tw){inv('npc',NPCI('girlh'),u.x+2.35,Math.max(u.y+.75,e.y)-.2,false,.55+.1*Math.sin(G.t*2))}x.restore();return}
 const one=(X,Y,f)=>{if(X<e.x||X>=e.x+e.w||Y<e.y||Y>=e.y+e.h)return;const[a,b]=P(X,Y);f(a,b)};
 for(const p of G.party)if(!p.dead)one(e.cx*2-p.x,p.y,(a,b)=>spr(x,p.fs||p.s,p.fr||0,a+Math.sin(G.t*3+b*.05)*2,b+3,!p.flip,{a:.55}));x.restore()}
const NPCI=s=>{const f=npcF(s);return f[1]};
// ----- 발자국 길: 유령 고양이가 밟은 돌을 순서대로 따라 밟는다 -----
const mpc=(e,i)=>[e.x+e.path[i][0]+.5,e.y+e.path[i][1]+.5];
function mpathUp(e,u,dt){if(getF(e.set)||!hasF(e.f)||G.scr)return;if(e.n===undefined){e.n=0;e.sh=-1;e.sw=0}const sx=e.x+e.path[0][0]+.5,sy=e.y+e.h+.5,near=dist(u.x,u.y,e.x+e.w/2,e.y+e.h+1)<(e.nr||3.4)&&u.y>=e.y+e.h-.05;
 if(e.sh>=0){e.sh+=dt/(e.st||.34);const k=Math.floor(e.sh);if(k!=e.k0){e.k0=k;if(k<e.path.length){const q=mpc(e,e.rev?e.path.length-1-k:k);sfx.n=64+k%8*2;sfx('note');part(q[0],q[1],.3,['#ffe9a8','#fff'],4,1,5,-1,.5)}}if(e.sh>e.path.length+.8){e.sh=-1;e.rd=1;e.tl=G.t+1.6+Math.min(3,e.fl||0)*.8;toast(e.rev?'거꾸로 걸었다. 끝에서부터 되짚어 보자!':'본 순서대로 따라 밟자.')}}
 else if(!e.rd&&near&&!G.fight){e.sw+=dt;if(e.sw>.5){e.sh=0;e.k0=-1;e.sw=0}}
 const cx=Math.floor(u.x)-e.x,cy=Math.floor(u.y)-e.y;if(cx<0||cy<0||cx>=e.w||cy>=e.h)return;const fx_=u.x-Math.floor(u.x)-.5,fy_=u.y-Math.floor(u.y)-.5;if(Math.abs(fx_)>.4||Math.abs(fy_)>.4)return;
 const i=e.path.findIndex(p=>p[0]==cx&&p[1]==cy);if(i>=0&&i<e.n)return;
 if(i==e.n&&e.rd){e.n++;sfx.n=64+i%8*2;sfx('note');part(u.x,u.y,.2,['#ffd34a','#fff'],6,1.2,6,-1,.6);if(e.n==e.path.length){setF(e.set);sfx('star');G.flash=.12}return}
 // 틀린 돌: 처음으로 돌아가고 길을 다시 보여 준다
 e.n=0;e.rd=0;e.sh=-1;e.sw=-.3;e.bad=G.t+.6;sfx('fail');shake(8);for(const p of G.party){if(p.dead)continue;p.x=sx;p.y=sy+.4;p.tr=[];p.vx=p.vy=p.kx=p.ky=p.lx=p.ly=0;p.dash=0}e.fl=(e.fl||0)+1;if(e.fl>1){const h=Math.round(u.mhp*.04);u.hp=Math.max(1,u.hp-h)}if(e.fl==3)toast('밟을 돌이 희미하게 보이기 시작했다.');u.inv=1;pop(u.x,u.y,'어흥!','#ffb0a0',30,1.4);hud()}
function mpathDraw(x,e,P){const dn=getF(e.set),k=e.sh>=0?Math.floor(e.sh):-1;for(let b=0;b<e.h;b++)for(let a=0;a<e.w;a++){const[X,Y]=P(e.x+a+.5,e.y+b+.5);if(X<-90||X>VW+90||Y<-60||Y>VH+60)continue;const i=e.path.findIndex(p=>p[0]==a&&p[1]==b),j=e.rev?e.path.length-1-i:i,on=i>=0&&(dn||i<(e.n||0)||k>=0&&j<=k&&j>k-3),ht=!on&&i>=0&&e.rd&&(e.tl>G.t||e.fl>2);prop(x,on?'tileSo':'tileS',X,Y,{a:e.bad>G.t?.6+.4*Math.sin(G.t*40):1});if(ht){x.globalCompositeOperation='lighter';glow(X,Y,46,'255,214,110',e.tl>G.t?.26*Math.min(1,(e.tl-G.t)*2)+(e.fl>2?.1:0):.13);x.globalCompositeOperation='source-over'}if(on){x.globalCompositeOperation='lighter';glow(X,Y,54,'255,214,110',.4);x.globalCompositeOperation='source-over'}}}
function mpathCat(x,e,P,add){if(!(e.sh>=0)||e.sh>=e.path.length)return;const n=e.path.length,I=q=>mpc(e,e.rev?n-1-q:q),i=Math.floor(e.sh),f=e.sh-i,a=I(i),b=I(Math.min(n-1,i+1)),k=clamp((f-.35)/.65,0,1),X=lerp(a[0],b[0],k),Y=lerp(a[1],b[1],k),z=Math.sin(k*Math.PI)*26;add(X+Y+.6,()=>{const[A,B]=P(X,Y);shadow(x,A,B,17,.24);spr(x,'npc3',1+(k>0&&k<1?1:0),A,B+3-z,b[0]-b[1]<a[0]-a[1],{s:.86,a:.72})})}
// ----- 꿈틀거리는 배 속: 깃발이 켜졌다 꺼지며 벨트 방향이 바뀐다 -----
function beatUp(e,dt){if(G.scr)return;e.t=(e.t||0)+dt;G.bw=e.t>(e.per||3.4)-.8;if(e.t>=(e.per||3.4)){e.t=0;setF(e.set,getF(e.set)?0:1);sfx('hb');shake(3)}else if(!e.w&&e.t>(e.per||3.4)-.5){e.w=1;sfx('hb')}if(e.t<.1)e.w=0}
SFX.hb=t=>{tone(62,t,.16,'sine',.5,40);tone(54,t+.17,.2,'sine',.34,36)};
// ----- 고양이 구멍 -----
const blkK=(x,y)=>blk(x,y)&&!G.ents.some(e=>e.k=='catg'&&Math.floor(x)==e.x&&Math.floor(y)==e.y);
// ----- 미끄럼 방: 얼음에 발을 디디면 무언가에 닿을 때까지 미끄러진다 -----
const isI=(x,y)=>MAP.A.at(Math.floor(x),Math.floor(y))=='i';
function slipStart(u,dx,dy){const cx=Math.floor(u.x)+.5,cy=Math.floor(u.y)+.5;if(blk(cx+dx,cy+dy)){u.slp={dx:0,dy:0};return}u.slp={dx,dy,tx:cx+dx,ty:cy+dy,x:cx,y:cy};faceTo(u,dx,dy);sfx('ice',.1)}
function slipMove(u,ix,iy,m,dt){const s=u.slp;u.vx=u.vy=0;
 if(!s.dx&&!s.dy){const cx=Math.floor(u.x)+.5,cy=Math.floor(u.y)+.5;u.x+=(cx-u.x)*Math.min(1,dt*14);u.y+=(cy-u.y)*Math.min(1,dt*14);u.mv=0;if(!isI(u.x,u.y)){u.slp=null;return}if(m>.35&&dist(u.x,u.y,cx,cy)<.12){const[wx,wy]=s2w(ix,iy);if(Math.abs(wx)>Math.abs(wy))slipStart(u,Math.sign(wx),0);else slipStart(u,0,Math.sign(wy));if(!u.slp.dx&&!u.slp.dy)faceTo(u,wx,wy)}return}
 let l=9.2*dt;u.mv=0;u.pose=.1;u.pf=2;if(Math.random()<.6)part(u.x-s.dx*.4,u.y-s.dy*.4,.03,['#fff','#dff4ff'],1,1,6,0,.35);
 if(s.dx)u.y+=(s.ty-u.y)*Math.min(1,dt*20);else u.x+=(s.tx-u.x)*Math.min(1,dt*20);
 while(l>0){const d=(s.tx-u.x)*s.dx+(s.ty-u.y)*s.dy;if(d>l){u.x+=s.dx*l;u.y+=s.dy*l;break}u.x=s.tx;u.y=s.ty;l-=Math.max(0,d);if(!isI(u.x,u.y)){u.slp=null;u.tr=[];sfx('step');return}if(blk(u.x+s.dx,u.y+s.dy)){s.dx=s.dy=0;sfx('push');shake(4);part(u.x,u.y,.05,['#dff4ff','#fff'],8,2,7,0,.4);return}s.tx+=s.dx;s.ty+=s.dy}}
// ----- 눈굴: 들어가면 짝이 되는 굴로 나온다 -----
function burGo(e){if(e.f&&!hasF(e.f)){toast(e.msg||'안에서 문을 걸어 잠갔다.');sfx('block');return}const q=G.ents.find(z=>z.k=='burrow'&&z.id==e.to);if(!q||G.trans)return;G.trans=1;sfx('dash');$('blk').style.opacity=1;e.kn=1;q.kn=1;G.run.st['bk:'+e.id]=G.run.st['bk:'+q.id]=1;G.tasks.push({t:.3,fn(){G.trans=0;$('blk').style.opacity=0;q.lk2=1;const x=q.x+.5+(q.ox||0),y=q.y+.5+(q.oy===undefined?1.1:q.oy);for(const p of G.party){if(p.dead)continue;p.x=x;p.y=y;p.tr=[];p.vx=p.vy=0;p.dash=0}G.cam.x=isoX(x,y);G.cam.y=isoY(x,y)-36;G.safe=[x,y];sfx('leap');part(x,y,.1,['#fff','#dff4ff'],14,2,8);if(q.nm)areaName(q.nm)}})}
// ----- 두더지 잡기: 굴에서 튀어나오는 토끼를 때린다. 꼬마 펭귄은 때리면 안 된다 -----
function whackUp(e,u,dt){if(!hasF(e.f)||getF(e.set)||G.scr)return;const M=G.ents.filter(q=>q.k=='mole');if(e.n===undefined){e.n=0;e.cd=.8;e.c=0}e.cd-=dt;const need=e.need||8,sp=1-Math.min(.42,e.n*.055);
 if(e.cd<=0&&M.filter(q=>q.up>0).length<(e.n>4?2:1)){const q=pick(M.filter(z=>!(z.up>0)&&!(z.rs>G.t)));if(q){e.c++;q.kind=e.c%5==4?'pengb':'hare';q.up=q.d=(q.kind=='hare'?1.75:1.5)*sp;q.ht=0;q.sh=0;sfx('talk')}e.cd=.55*sp+rnd(.35)}
 for(const q of M){if(!(q.up>0))continue;q.up-=dt;if(q.ht)continue;const X=q.x+.5,Y=q.y+.5;for(const p of G.pj)if(p.hero&&dist(p.x,p.y,X,Y)<.8){moleHit(q,u);break}if(q.kind=='hare'&&!q.sh&&q.up<q.d*.42){q.sh=1;const a=Math.atan2(u.y-Y,u.x-X);G.pj.push({k:'snow',x:X+Math.cos(a)*.5,y:Y+Math.sin(a)*.5,z:.6,vx:Math.cos(a),vy:Math.sin(a),sp:5.6,t:0,d:1.9,dmg:20*DIFF.atk*(1+(G.lv-1)*.15)});sfx('throw')}if(q.up<=0)q.rs=G.t+.5}}
function moleHit(q,u){if(!(q.up>0)||q.ht)return;const e=G.ents.find(z=>z.k=='whack');if(!e||getF(e.set))return;q.ht=1;q.up=.3;q.rs=G.t+.8;const X=q.x+.5,Y=q.y+.5;if(q.kind=='pengb'){sfx('fail');pop(X,Y,'나 아니야!','#9fd8ff',32,1.6);e.n=Math.max(0,e.n-1)}else{e.n++;sfx('crit');shake(8);G.stop=.05;fx('hit',X,Y,{s:190,d:.22,z:.6});pop(X,Y,e.n+'/'+(e.need||8),'#ffd34a',38,1.7);part(X,Y,.6,['#fff','#ffe27a'],12,2.4,7);if(e.n>=(e.need||8)){setF(e.set);G.slow=.8;sfx('win')}}}
function moleDraw(x,e,X,Y,key,add){add(key,()=>{shadow(x,X,Y+2,52,.2);prop(x,'burrows',X,Y+10);if(e.up>0){const k=e.ht?clamp(e.up/.3,0,1):Math.min(1,(e.d-e.up)*7,e.up*7),h=64*k;x.save();x.beginPath();x.rect(X-60,Y-150,120,150);x.clip();if(e.kind=='pengb')spr(x,...npcF('pengb'),X,Y+64-h+(e.ht?rnd(-3,3):0),0,{});else spr(x,'e4',e.ht?3:e.up<e.d*.42&&!e.sh?2:0,X,Y+64-h+(e.ht?rnd(-3,3):0),0,{white:e.ht?.6:0});x.restore()}})}
// ----- 낱말 끼우기: 빈칸(slot)에 낱말 카드를 놓으면 문장이 참이 된다 -----
const WDN=p=>(G.ents.find(z=>z.pid==p)||{}).wd||WDN.t[p]||'';WDN.t={};
function slotPut(e,u){const p=u.carry.e;if(e.wd)return;u.carry=null;const f=e.ac[p.wd];if(!f||f[0]=='!'){p.gone=false;p.x=p.ox;p.y=p.oy;solidE(p,1);sfx('fail');toast(f?f.slice(1)+' 카드가 제자리로 돌아갔다.':`“${e.pre} ${p.wd} ${e.post}” …뜻이 통하지 않는다. 카드가 제자리로 돌아갔다.`);return}
 e.wd=p.pid;G.run.st['sl:'+uid(e)]=p.pid;setF(f);sfx('star');sfx('page');fx('pillar',e.x+.5,e.y+.5,{s:260,d:.7});G.flash=.1;hud()}
function slotTake(e,u){if(!e.wd||e.lk)return;const p=G.ents.find(z=>z.pid==e.wd);if(!p)return;setF(e.ac[p.wd],0);e.wd=null;delete G.run.st['sl:'+uid(e)];u.carry={k:'objc',n:p.n,e:p};sfx('pickup')}
{const d0=deliver;deliver=function(e,u){if(e.k=='slot')return slotPut(e,u);if(e.wants){const p=u.carry.e;u.carry=null;setF('dv_'+p.pid);sfx('star');fx('pillar',e.x+.5,e.y+.5,{s:240,d:.7});runScr(e.ok(p.pid));return}return d0(e,u)}}
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+(c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28?a:b)};
function cardDraw(x,X,Y,t,s=1){x.save();x.translate(X,Y);x.scale(s,s);x.font='30px GF';const w=Math.max(58,x.measureText(t).width+26);x.fillStyle='#2a1c30';x.beginPath();x.roundRect(-w/2-3,-25,w+6,50,9);x.fill();x.fillStyle='#fff8e4';x.beginPath();x.roundRect(-w/2,-22,w,44,7);x.fill();x.strokeStyle='#d9b060';x.lineWidth=2;x.beginPath();x.roundRect(-w/2+4,-18,w-8,36,5);x.stroke();x.textAlign='center';x.fillStyle='#2b2140';x.fillText(t,0,11);x.restore()}
function slotText(x,e,P){if(!e.f||hasF(e.f)){const[X,Y]=P(e.x+.5,e.y+.5),u=L();if(X<-300||X>VW+300||Y<-40||Y>VH+200||!u||dist(u.x,u.y,e.x+.5,e.y+.5)>6.5)return;const w=e.wd?WDN(e.wd):'',A=e.pre,B=e.post;x.save();x.font='27px GF';const a=x.measureText(A).width,b=x.measureText(B).width,c=w?Math.max(58,x.measureText(w).width*1.1+26):70,T=a+b+c+20;let l=clamp(X-T/2,16,Math.max(16,VW-T-16));const y=Y-126;x.fillStyle='rgba(18,20,48,.82)';x.beginPath();x.roundRect(l-16,y-34,T+32,66,14);x.fill();x.textAlign='left';x.fillStyle='#fff6dc';x.fillText(A,l,y+9);if(w)cardDraw(x,l+a+10+c/2,y,w,.92);else{x.strokeStyle='#ffd873';x.lineWidth=3;x.setLineDash([8,6]);x.beginPath();x.roundRect(l+a+10,y-22,c,44,7);x.stroke();x.setLineDash([])}x.fillStyle='#fff6dc';x.fillText(B,l+a+c+20,y+9);x.restore()}}
// ----- 그리기와 움직임에 끼워 넣기 -----
K.mpath.up=mpathUp;K.beat.up=(e,u,dt)=>beatUp(e,dt);K.whack.up=whackUp;
{const g0=gimFlat;gimFlat=function(x,P){g0(x,P);for(const e of G.ents){if(e.gone||e.hide)continue;if(e.k=='mpath'&&hasF(e.f))mpathDraw(x,e,P);else if(e.k=='refl')reflDraw(x,e,P)}};
 const n0=gimEnt;gimEnt=function(x,e,X,Y,k,add,P){switch(e.k){case'mpath':mpathCat(x,e,P,add);return 1;case'beat':case'refl':case'whack':return 1;
  case'catg':add(k,()=>prop(x,'catgate',X,Y+12,{s:.86,flip:e.flip}));return 1;
  case'burrow':add(k,()=>{shadow(x,X,Y+4,58,.2);prop(x,e.n||'burrows',X,Y+12);const kn=e.kn||G.run.st['bk:'+e.id],q=kn&&G.ents.find(z=>z.k=='burrow'&&z.id==e.to);if(G.near===e||kn)popText(x,q?'→ '+(q.nm||''):'?',X,Y-92+Math.sin(G.t*3)*3,24,q?'#bfe8ff':'#ffe27a')});return 1;
  case'mole':moleDraw(x,e,X,Y,k,add);return 1;
  case'slot':add(k,()=>{shadow(x,X,Y+2,32,.26);prop(x,'lectern',X,Y+4);const u=L();if(e.wd){cardDraw(x,X,Y-62,WDN(e.wd),.52)}else if(u&&u.carry&&u.carry.e&&u.carry.e.wd){x.globalCompositeOperation='lighter';glow(X,Y-50,70,'255,214,110',.4+.2*Math.sin(G.t*6));x.globalCompositeOperation='source-over'}});add(k+90,()=>slotText(x,e,P));return 1;
  case'pot':if(e.wd){add(k,()=>{const b=Math.sin(G.t*2.4+e.x)*4;shadow(x,X,Y+2,28,.24);glow(X,Y-22,58,'255,220,140',.3);cardDraw(x,X,Y-24+b,e.wd,.95)});return 1}}return n0(x,e,X,Y,k,add,P)};
 const h0=heroDraw;heroDraw=function(x,u,P){const c=u.carry;if(c&&c.e&&c.e.wd){const n=c.n;c.n='_';h0(x,u,P);c.n=n;const[X,Y]=P(u.x,u.y);cardDraw(x,X,Y-118,c.e.wd,.95);return}h0(x,u,P)};
 const m0=gimUp;gimUp=function(dt){m0(dt);const u=L();if(MAP.A.slip&&u&&!u.dead&&!u.slp&&isI(u.x,u.y)){let dx=u.vx,dy=u.vy;if(Math.hypot(dx,dy)<.2){dx=u.dash>0?u.ddx:u.dx;dy=u.dash>0?u.ddy:u.dy}u.dash=0;u.vx=u.vy=0;u.slp={dx:0,dy:0};if(Math.abs(dx)>Math.abs(dy))slipStart(u,Math.sign(dx),0);else slipStart(u,0,Math.sign(dy))}};
 const t0=tryDash;tryDash=function(r){const u=L();if(u&&u.slp)return;return t0(r)}}
// 구역마다 물·바닥 색을 바꾼 그림(있는 그림에 색을 입힌다)
const TINT={y0:['h0','#ff9c9c',.62],y6:['h6','#d8646e',.66]};
function tintImg(){tintProp();for(const k in TINT){if(IMG[k])continue;const[s,c,a]=TINT[k],im=IMG[s];if(!im)continue;const o=mkC(im.width,im.height),x=o.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='multiply';x.globalAlpha=a;x.fillStyle=c;x.fillRect(0,0,o.width,o.height);IMG[k]=o}}
{const e0=enterArea;enterArea=function(...a){tintImg();return e0(...a)}}
GT.y=['y0',4.4];
THEME.belly=Object.assign({},THEME.cave,{wall:'y6',top:'y',hi:1.1,lo:.36,bg:'#2c0d18',trees:['orock','gutb'],tdens:.05,low:['pebble'],amb:[255,170,160,.34],scatter:{y:['pebble','bones']},dens:.03,fly:'#ffd0b0'});BACK.belly=['k3',.8,'rgba(120,30,50,.4)'];DRESS.belly=['barrel','crate','bones','pots','sackL','parcels','rubble'];
THEME.icav=Object.assign({},THEME.snow,{bg:'#0c1c38',amb:[120,150,230,.5],wx:0,trees:['icicle','snrock','snrock'],low:['snrock','icicle'],fly:'#bfe8ff'});BACK.icav=['k4',.9,'rgba(8,16,60,.55)'];DRESS.icav=['icicle','snrock','xtal','icicle'];
THEME.den=Object.assign({},THEME.snow,{bg:'#141a30',amb:[196,176,190,.4],wx:0,fly:'#ffe9a8'});BACK.den=['k4',.9,'rgba(20,16,40,.6)'];DRESS.den=['snrock','barrel','crate','sackL','carrotp'];
THEME.den.trees=['snrock','icicle','snrock'];THEME.den.low=['snrock','icicle'];THEME.den.bg='#101528';
// 있는 소품에 색만 입힌 것
PD.stepb=PD.stepst;PD.gutb=PD.boulder;if(SOL.boulder!==undefined)SOL.gutb=SOL.boulder;function tintProp(){if(META.p.stepb)return;META.p.stepb=[...META.p.stepst,'#d9707e'];META.p.gutb=[...META.p.boulder,'#b8505e']}

// ===== 늘어난 구역 여덟 곳 =====
// ---------- 1-4 노래하는 강 → 도막의 물레방앗간 ----------
cont('1-3a','river','mill',6,36,{f:'clr_e'});
room('1-3a','mill',{name:'도막의 물레방앗간',theme:'forest',music:'river',w:54,h:60,make(A){
 A.r(8,28,14,13,'w').r(20,13,14,16,'w').r(32,5,10,11,'w').r(5,5,12,7,'w').r(30,28,12,13,'w').r(38,14,14,15,'w');
 A.o(6,35,4.8,4.4,'g').r(8,32,2,6,'g').r(18,27,14,13,'g').r(15,5,18,10,'g').r(40,5,10,8,'g').r(1,3,6,10,'g').r(39,28,12,13,'g').r(42,14,7,4,'g').r(22,39,5,5,'g').o(24.5,51,8.4,6.6,'g').p([[24,44],[24,48]],4,'g');
 const T0='물이 빠졌다. 징검돌이 드러났다.',T1='물이 차올랐다. 뗏목이 떠올랐다.',lv=(x,y)=>A.e('lever',x,y,{set:'hi',tg:1,t0:T0,t1:T1});
 A.e('tbr',10,34,{fw:8,fh:2,f:'!hi',st:'stepst'}).e('tbr',33,8,{fw:7,fh:2,f:'!hi',st:'stepst'}).e('tbr',7,8,{fw:8,fh:2,f:'!hi',st:'stepst'}).e('tbr',32,36,{fw:7,fh:2,f:'!hi',st:'stepst'});
 lv(28,36);lv(28,12);lv(41,38);lv(47,17);
 A.e('raft',23,24,{w:3,h:3,wake:1,sp:3,f:'hi',path:[[23,24],[23,15]]}).e('raft',43,25,{w:3,h:3,wake:1,sp:3,f:'hi',path:[[43,25],[43,18]]});
 A.e('wmill',20,28,{fw:3,fh:2}).e('sluice',27,28).e('altar',19,38).e('crates',29,31).e('sackL',30,33).e('sign',9,33,{txt:'물레방앗간. 물이 있으면 있는 길, 없으면 없는 길. 손잡이는 어느 것이든 똑같다. — 도막'});
 A.e('npc',24,32,{s:'lumber',id:'dm',mark:()=>getF('mill')?null:hasF('g1&g2&g3')?'?':null,talk:()=>(function*(){
  if(getF('fin')){yield say('lumber','다리는 말이야, 두 번째로 놓을 때가 더 튼튼해. 어디가 약한지 아니까.');return}
  if(getF('mill')){yield say('lumber','돈다, 돌아! 남쪽 문도 열렸어. …근데 왜 저렇게 밝지?');return}
  if(hasF('g1&g2&g3')){yield say('lumber','톱니 세 개! 다 찾았구나!');yield say('haram','어느 구멍에 끼워요?');yield say('lumber','맞는 구멍에.');yield say('mio','…명언이네.');yield fadeO(.4);yield snd('push');yield wait(.4);yield snd('plate');yield fadeI();yield cam(22,29,.7);yield quake(9);yield snd('open');yield say(null,'삐걱, 삐걱. 삼 년 동안 멈춰 있던 물레가 천천히 돌기 시작했다. 방앗간 창문마다 등불이 켜졌다.');yield camB();yield say('lumber','등불까지 켜졌네! 저 물레가 등불도 돌리거든. 남쪽 문도 이 힘으로 열려.');yield setC('mill');return}
  yield say('lumber','톱니는 북쪽 창고, 동쪽 섬, 그리고 물 건너 남쪽 바위섬에 있을 거야. 물이 차야 갈 수 있는 데가 있고, 물이 빠져야 갈 수 있는 데가 있어.');yield say('danpung','왜 그렇게 불편하게 만들었어?');yield say('lumber','불편하면 도둑이 안 와. 나도 안 가게 됐지만.')})()});
 A.e('npc',30,38,{s:'cat',id:'pst',pr:'notchp',ns:1,talk:()=>(function*(){yield say(null,'나무 기둥에 키를 잰 금이 줄줄이 새겨져 있다. 두 줄씩, 늘 같은 높이다.');yield say('lumber','우리 방앗간에 놀러 오던 쌍둥이 거야. 셋째 여름까지 있어. 넷째 여름은 없고.');yield say('haram','…왜요?');yield say('lumber','안 왔으니까. 왼쪽 애가 꼭 너만 했는데.')})()}).e('memo',31,39,{id:'m29'});
 // 톱니 세 개
 A.e('item',46,8,{set:'g1',ic:'cog',nm:'나무 톱니'}).e('item',45,15,{set:'g2',ic:'cog',nm:'나무 톱니'}).e('chest',18,6,{need:'clr_wn',set:'g3',big:1,loot:{gold:200,gem:20}});
 A.e('cog',47,6).e('star',3,5).e('chest',2,10,{loot:{gold:180,item:'acorn'}}).e('stamp',5,4).e('stamp',48,12).e('star',48,30).e('chest',49,39,{loot:{gold:220,gem:30}}).e('stamp',40,30);
 en(A,'club',[[20,8],[24,7]],{g:'wn'});en(A,'bomber',[[17,9]],{g:'wn'});en(A,'brute',[[22,11]],{g:'wn',elite:'shield'});
 en(A,'thornp',[[44,6],[48,10]]);en(A,'blob',[[43,10]]);en(A,'bomber',[[4,8]]);en(A,'thornp',[[2,4]]);
 en(A,'club',[[45,33],[42,35]],{g:'ws'});en(A,'sling',[[47,37]],{g:'ws'});en(A,'moth',[[41,22],[47,21]],{kp:1.4});en(A,'moth',[[22,20],[27,19]],{kp:1.4});
 coins(A,[[13,35],[16,34],[24,20],[24,17],[36,9],[38,8],[10,9],[13,8],[35,37],[37,36],[44,23],[45,20],[24,42],[20,52],[29,52]]);
 A.e('gate',22,42,{f:'mill',fw:5}).e('lamp',19,47).e('lamp',30,47).e('altar',17,51).e('warp',24,55,{f:'fin',end:1}).e('star',31,52).e('stamp',18,54);
 A.e('en',24,51,{t:'mothq',g:'mq',wait:'mqgo',see:30,keepA:1});en(A,'moth',[[20,49],[29,49]],{g:'mq',wait:'mqgo'});
 lv(8,37);
 A.onIn=()=>(function*(){yield say('lumber','어이, 여기야! 아까 그 뗏목 어땠어? 못 하나도 안 썼다니까.');yield say('danpung','그래서 세 번 빠졌어.');yield say('lumber','세 번밖에? 이번 건 걸작이네!');yield cam(21,29,.8);yield say('lumber','저게 우리 방앗간이야. 삼 년 전에 딱 멈췄어. 톱니 세 개가 빠져서 떠내려갔거든.');yield say('lumber','저 물레가 돌아야 남쪽 문이 열려. 부엉이 유적으로 가려면 거길 지나야 하고.');yield camB();yield say('haram','찾아올게요. 길 잃은 건 사람이든 톱니든 전문이에요.');yield say('lumber','물 높이는 손잡이로 바꿔. 차면 뗏목, 빠지면 징검돌. 헷갈리면 강을 봐. 징검돌이 보이면 빠진 거야.')})();
 A.zone(18,46,14,9,{f:'mill',run:function*(){yield cam(24,50,.7);yield say(null,'방앗간 등불이 켜지자 숲의 나방이 한꺼번에 날아들었다. 제일 큰 것은 왕관처럼 더듬이를 세우고 있다.');yield say('mothq','빛… 전부… 내 것…');yield camB();yield say('mio','저 심정 알아. 나도 이불 보면 저래.');yield say('danpung','둘 다 무서워!');yield mus('boss');yield setC('mqgo')}});
 A.on=[['g1&g2&g3',function*(){yield say('haram','톱니 세 개 다 모았다! 도막 아저씨한테 가자.')}],
  ['hi',function*(){yield say('tongtong','수위. 상승. 뗏목. 부상. 징검돌. 잠수. 통.')}],
  ['clr_mq',function*(){yield mus('river');yield wait(.6);yield say(null,'여왕 나방이 비틀비틀 날아가 방앗간 등불 옆에 얌전히 앉았다.');yield say('lumber','등불 지킴이 하나 생겼네. 월급은 빛으로 주면 되지?');yield bossAt('songi','b1',1.12,27,50);yield doit(()=>{const e=e_('songi');e.talk=()=>(function*(){yield say('songi','뭘 보나. 다리 놓는 도적왕 처음 보나.');yield say('haram','네, 처음 봐요.');yield say('songi','…나도 처음이다.')})()});yield wait(.3);yield say('danpung','송이! 다리 장작으로 쓴 송이!');yield say('songi','크흠. …갚으러 왔다. 판자 스무 장. 못 이백 개. 영수증도 있다.');yield say('haram','다리를 다시 놓아 준다고요?');yield say('songi','밤새 생각해 봤는데, 다리가 없으면 내가 건너갈 데도 없더라고.');yield say('lumber','못! 못이다! 드디어 못을 써 본다!');yield say('mio','감동적인 장면인데 저 아저씨만 못 보고 있네.');yield say('haram','(기둥에 있던 금 두 줄이 자꾸 생각난다. 왼쪽 애가 꼭 나만 했다고.)');yield setC('fin')}]]}});
goalIn('1-3a',['@mill','푸른 별 발판을 밟고 물레방앗간으로 가기'],['g1&g2&g3','물 높이를 바꾸며 톱니 세 개 찾기'],['mill','도막에게 톱니 가져다주기'],['clr_mq','남쪽 마당의 나방 여왕 물리치기']);
// ---------- 2-2 신기루 오아시스 → 물그림자 정원 ----------
cont('2-1a','oasis','mirw',10,50,{f:'fin'});
room('2-1a','mirw',{name:'물그림자 정원',theme:'desert',nt:'desertN',nm:'lobby',music:'oasis',shd:1.8,w:62,h:56,make(A){
 A.o(10,50,5.4,4,'a').r(6,16,9,33,'a').r(15,16,2,33,'w').r(17,16,9,33,'a').r(5,3,23,11,'b').r(9,13,3,4,'a').r(28,7,7,3,'b').o(44,10,10,8.4,'a').p([[44,17],[44,25]],3.4,'a').o(44,34,9.6,8.4,'g').r(40,30,8,5,'w').o(44,46,6.4,4.6,'a').p([[44,40],[44,45]],3,'a');
 A.e('refl',17,16,{w:9,h:33,cx:16,tw:0});
 const gp={44:9,40:13,36:7,32:12,28:8,24:11,20:9};
 for(const y in gp)for(let x=6;x<15;x++){if(x==gp[y])A.e('mir',x,+y,{n:'orock',flip:(+y)%2});else{A.e('orock',x,+y,{fw:1,fh:1,solid:true,flip:(+y)%2});A.e('orock',31-x,+y,{fw:1,fh:1,solid:true,flip:!((+y)%2),ns:1})}}
 A.e('sign',12,48,{txt:'물그림자 정원. 물은 거짓말을 못 한다. 없는 것은 비추지 않는다.'}).e('altar',7,51).e('palm',13,52).e('reeds',14,47);
 en(A,'scorp',[[8,42],[12,34]]);en(A,'lizard',[[12,26],[8,22]]);en(A,'scorp',[[10,38],[7,30]],{fake:1});A.e('star',6,38).e('stamp',14,30).e('chest',6,26,{loot:{gold:240,gem:20}});
 // 거울 방: 가짜 거울이 섞여 있다. 물동이(가운데 못)에 비치지 않는 것이 가짜
 A.e('sun',6,11,{dir:[1,0]}).e('mirror',16,11,{rot:0}).e('mirror',16,5,{rot:0}).e('mirror',24,5,{rot:1}).e('sunT',24,11,{set:'bm'});
 A.es('mir',[[11,11,{n:'mirror'}],[20,11,{n:'mirror'}],[10,5,{n:'mirror'}],[20,5,{n:'mirror'}],[13,8,{n:'mirror'}],[20,8,{n:'mirror'}]]);
 A.e('gate',28,7,{f:'bm',ax:'x',fh:3}).e('spillar',5,4).e('spillar',27,4).e('spillar',5,13).e('stamp',26,12).e('sign',8,13,{txt:'빛은 진짜 거울에서만 꺾인다. 빛이 그냥 지나가면 가짜다. 가짜 거울은 손을 대면 사라진다.'});
 A.e('en',44,8,{t:'mirb',g:'mb',wait:'mbgo',see:30,keepA:1,ph2:'mb2'});en(A,'mirc',[[40,8],[48,8],[44,13]],{wait:'mbgo',fake:1,keepA:1});en(A,'mirc',[[39,12],[49,12],[44,4]],{wait:'mb2',fake:1,keepA:1});
 A.e('gate',42,18,{f:'clr_mb',fw:4}).e('chest',52,9,{need:'clr_mb',big:1,loot:{gold:420,item:'robe'}}).e('star',37,14);
 A.es('palm',[[37,30],[51,31],[38,39],[50,38]]).e('altar',50,35).e('reeds',39,33).e('reeds',48,31).e('stamp',36,35).e('star',52,34);
 A.e('refl',40,30,{w:8,h:5,cx:44,pond:1});
 A.e('npc',44,29,{s:'fennec',id:'fx',f:'see2',talk:()=>(function*(){yield say(e_('fx'),'나 여기서 매일 물 구경해. 저 여자애는 비가 온 다음 날에만 나와.');yield say('haram','이 사막에 비가 와?');yield say(e_('fx'),'아니. 그러니까 오늘 처음 봤어.')})()});
 A.e('warp',44,48,{f:'fin2',end:1});coins(A,[[10,46],[13,42],[7,37],[11,30],[9,18],[10,14],[8,8],[22,8],[31,8],[44,21],[40,38],[48,40],[42,46],[47,47]]);
 A.onIn=()=>(function*(){yield say('rua','여긴 물그림자 정원이야. 바위가 벽처럼 막고 있네.');yield say('danpung','또 신기루야? 이번엔 그림자까지 다 있는데!');yield say('rua','똑똑해졌거든, 이 녀석들. 근데 물은 못 속여.');yield cam(16,46,.8);yield say('mio','…정말이네. 물에 비친 쪽에는 바위가 하나 비어 있어.');yield camB();yield say('haram','왼쪽이 여기고, 오른쪽이 물에 비친 거니까… 거꾸로 세면 되겠다!')})();
 A.zone(37,4,14,12,{run:function*(){yield cam(44,9,.7);yield say('mirb','흐흐흐. 잘 왔다. 나는 셋이다. 아니, 넷이다. 아니, 방금 하나가 더 왔다.');yield say('geomun','저 녀석, 자기도 자기가 몇인지 모르는군.');yield camB();yield say('haram','진짜 대장님만 나와 주세요!');yield say('mirb','내가 진짜다! …라고 다들 말하겠지. 흐흐흐.');yield mus('boss');yield setC('mbgo')}});
 A.zone(38,26,13,14,{f:'clr_mb',run:function*(){yield mus('sad');yield walk([['haram',42.6,29.3]],3.4);yield cam(44,31.6,1);yield say(null,'정원 한가운데의 연못은 거울처럼 고요하다. 모두의 얼굴이 물에 비친다.');yield say('danpung','나, 미… 어? 하람, 네 옆에 누가 있어.');yield doit(()=>{for(const e of G.ents)if(e.pond)e.tw=1});yield setC('twin');yield wait(.8);yield say(null,'물에 비친 하람의 옆에 여자아이가 하나 서 있다. 물 밖에는 아무도 없다.');yield say('haram','……');yield say('rua','이상해. 신기루는 몸만 있고 그림자가 없거든. 근데 저 애는 반대야.');yield say('rua','그림자만 있고, 몸이 없어.');yield say('mio','있던 사람이라는 뜻이야. 물은 없는 걸 비추지 않으니까.');yield say('haram','저기… 우리 어디서 만난 적 있어?');yield wait(.5);yield say(null,'여자아이가 손을 들어 세 번 흔들었다. 하람도 저도 모르게 똑같이 세 번 흔들고 있었다.');yield say('haram','어, 손이 먼저 움직였어.');yield doit(()=>{for(const e of G.ents)if(e.pond)e.tw=0;part(44.6,30.4,.2,['#dff4ff','#8fd8ff'],16,1.6,7,-1,.8)});yield setC('see2');yield wait(.4);yield say('danpung','…없어졌다.');yield say('haram','응. 근데 이번에는 하나도 안 무서웠어.');yield mus('oasis');yield setC('fin2')}});
 A.on=[['bm',function*(){yield say('mio','빛이 제 길을 찾았네. 동쪽 문이 열렸어.')}],['mb2',function*(){yield say('mirb','진짜를 때리다니! 반칙이다! 다시 섞는다!')}],
  ['clr_mb',function*(){yield mus('oasis');yield say('mirb','으으… 하나만 남으니 쓸쓸하군.');yield say('haram','원래 하나예요, 다들.');yield say('mirb','…그런가? 그거 좀 위로가 되네.');yield say(null,'대장은 모자를 고쳐 쓰고 휘적휘적 걸어갔다. 이번에는 그림자가 똑바로 따라갔다.')}]]}});
goalIn('2-1a',['@mirw','푸른 별 발판을 밟고 물그림자 정원으로 가기'],['bm','바위에 막힌 길을 지나 거울 맞추기'],['clr_mb','아지랑이 대장의 진짜를 찾아 물리치기'],['fin2','남쪽 연못 살펴보기']);
// ---------- 2-3 빛을 잃은 신전 → 모래냥의 놀이방 ----------
{const Z=STG['2-2'].areas.tomb.zones.find(z=>z.end);delete Z.end;Object.assign(Z,{to:'toy',tx:14,ty:62,rep:1});STG['2-2'].par+=240;
room('2-2','toy',{name:'모래냥의 놀이방',theme:'tomb',music:'temple',w:32,h:70,make(A){
 A.r(8,58,13,8,'b').r(12,50,5,8,'b').r(7,44,15,6,'b').r(11,36,7,8,'b').r(5,27,19,9,'b').r(10,18,8,9,'b').r(4,5,20,13,'b').r(9,29,11,5,'k').r(8,7,12,9,'k');
 A.e('warp',9,64,{to:'tomb',tx:20,ty:4,sty:'star'}).e('toychest',9,58).e('yarnb',19,59).e('catstatue',11,58).e('catstatue',18,58).e('altar',19,64).e('candle',8,61);
 A.e('npc',16,60,{s:'mumk',id:'mk',talk:()=>(function*(){const n=e_('mk');if(getF('clr_ty')){yield say(n,'다 놀았다옹. …아니다옹. 하나 더 할까옹?');return}yield say(n,'내 발을 잘 봐라옹. 내가 밟은 돌만 밟으면 된다옹. 순서도 똑같이옹.');yield say('danpung','틀리면?');yield say(n,'처음부터다옹. 나는 안 지겹다옹. 삼 년째 하고 있다옹.')})()});
 A.e('mpath',12,50,{w:5,h:5,set:'mp1',path:[[2,4],[2,3],[1,3],[0,3],[0,2],[0,1],[1,1],[2,1],[3,1],[3,0]]}).e('gate',12,49,{f:'mp1',fw:5});
 en(A,'mcat',[[9,46],[19,46]],{g:'ta'});en(A,'pot',[[14,45]],{g:'ta'});A.e('chest',20,47,{need:'clr_ta',loot:{gold:260,gem:30}}).e('star',7,48).e('stamp',21,45).e('urn',7,44);
 A.e('mpath',11,36,{w:7,h:6,set:'mp2',f:'clr_ta',path:[[3,5],[3,4],[4,4],[5,4],[5,3],[5,2],[4,2],[3,2],[2,2],[1,2],[1,1],[1,0]]}).r(11,42,7,2,'b').e('gate',11,35,{f:'mp2',fw:7});
 en(A,'gmask',[[8,30],[21,30]],{g:'tb'});en(A,'mcat',[[12,29],[17,29]],{g:'tb',elite:'swift'});en(A,'sandg',[[14,31]],{g:'tb'});
 A.e('altar',22,34).e('hourglass',6,28).e('hourglass',22,28).e('yarnb',6,34).e('fishp',9,28).e('cushp',19,33);A.secret(3,31,2,1,'b').o(1.6,31,1.8,2.2,'b').e('stamp',1,30).e('chest',1,32,{big:1,loot:{gold:360,item:'collar'}});
 A.e('mpath',10,18,{w:8,h:7,set:'mp3',f:'clr_tb',rev:1,st:.38,path:[[5,6],[5,5],[6,5],[6,4],[6,3],[5,3],[4,3],[3,3],[3,4],[2,4],[1,4],[1,3],[1,2],[2,2],[2,1],[3,1],[3,0]]}).e('gate',10,17,{f:'mp3',fw:8});
 A.e('throne',13,6,{ko:-.2}).e('toychest',9,6).e('toychest',18,6).e('yarnb',7,8).e('bunk',5,6).e('cushp',11,10).e('cushp',17,11).e('star',22,16).e('stamp',5,16);
 en(A,'gmask',[[8,9],[20,9]],{g:'ty',wait:'tygo'});en(A,'mcat',[[10,13],[18,13],[14,8]],{g:'ty',wait:'tygo'});en(A,'sandg',[[14,11]],{g:'ty',wait:'tygo',elite:'shield'});
 A.e('warp',21,8,{f:'fin3',end:1});coins(A,[[14,57],[10,61],[18,62],[13,47],[16,47],[14,43],[8,32],[20,32],[14,26],[10,8],[18,8],[14,15]]);
 A.onIn=()=>(function*(){const n=e_('mk');yield say('danpung','방이 온통 장난감이야. 신전이 아니라 놀이방이잖아?');yield say(n,'옹? 손님이다옹. 놀러 왔냐옹?');yield say('haram','지나가는 길인데요. 파라오님한테 편지를 전하러 가요.');yield say(n,'그럼 놀아야 한다옹. 여긴 주인님 놀이방이다옹. 놀지 않는 손님은 못 지나간다옹.');yield say('mio','규칙이 마음에 들어.');yield say(n,'발자국 놀이다옹. 내가 걷는 대로 따라 밟는 거다옹. 잘 봐라옹!')})();
 A.zone(6,6,17,10,{f:'mp3',run:function*(){yield cam(14,9,.7);yield say(null,'방 안쪽에서 장난감 병정과 붕대 고양이들이 일제히 고개를 들었다.');yield say(e_('mk'),'마지막은 술래잡기다옹. 다 같이 하는 거다옹!');yield camB();yield say('geomun','저 눈빛은 놀자는 눈빛이 아닌데.');yield say('haram','삼 년 동안 아무도 안 놀아 줬잖아. 제대로 상대해 주자!');yield mus('battle');yield setC('tygo')}});
 A.on=[['mp1',function*(){yield say(e_('mk'),'잘한다옹! 다음은 조금 더 길다옹. 그 전에 저 녀석들도 놀아 줘라옹.')}],
  ['mp2',function*(){yield say('tongtong','보행 기억. 십이 걸음. 저장 완료. 통.')}],
  ['clr_tb',function*(){yield say(e_('mk'),'이번엔 거꾸로 걷는다옹. 출구에서 여기로 온다옹. 너희는 여기서 출구로 가야 한다옹.');yield say('danpung','그럼 뒤집어서 외워야 하잖아!');yield say(e_('mk'),'주인님은 이걸 제일 못했다옹. 매일 졌다옹. 그래도 매일 했다옹.')}],
  ['clr_ty',function*(){yield mus('temple');yield wait(.5);yield say(null,'장난감 병정들이 하품을 하더니 하나둘 상자 안으로 들어가 누웠다.');yield say('mio','놀 만큼 놀면 졸린 거야. 세상의 이치지.');yield say(e_('mk'),'고맙다옹. 해가 안 지니까 놀이가 안 끝났다옹. 놀이는 해가 져야 끝나는 거다옹.');yield say('haram','…파라오님도 놀이방에는 안 와요?');yield say(e_('mk'),'삼 년 전부터 안 온다옹. 어떤 애가 “읽기 싫은 편지는 안 읽어도 된다”고 해서, 그 뒤로 방에서 안 나온다옹.');yield say('danpung','누가 그런 말을 했대?');yield say(e_('mk'),'주황 목도리다옹.');yield wait(.4);yield say('haram','(…또 나다.)');yield say(e_('mk'),'저 별을 밟으면 밖이다옹. 주인님한테 전해라옹. 술래는 아직 기다린다고옹.');yield setC('fin3')}]]}});
goalIn('2-2',['@toy','신전 북쪽 문으로 나가기'],['mp1','고양이가 밟은 돌을 순서대로 따라 밟기'],['clr_ta&mp2','두 번째 발자국 길 건너기'],['clr_tb&mp3','거꾸로 걷는 발자국 길 건너기'],['clr_ty','놀이방의 마지막 술래잡기']);GOAL['2-2'][GOAL['2-2'].length-1]=[0,'푸른 별 발판으로 가기']}
// ---------- 2-4 꿀꺽이의 모래밭 → 꿀꺽이의 배 속 ----------
cont('2-3a','dune','belly',8,26,{f:'fin'});
room('2-3a','belly',{name:'꿀꺽이의 배 속',theme:'belly',music:'cave',w:62,h:56,bcs:['#a8485a','#c8606e','#f0a0a0'],make(A){
 A.o(8,26,5,4.6,'y').r(12,25,9,3,'y').o(29,26,9.4,8,'y').r(27,9,5,11,'y').o(29,6,6.6,4,'y').r(37,25,13,4,'y').o(54,26,5.4,5.4,'y').r(27,33,5,11,'y').o(29,47,8.4,5,'y');
 A.belts=[{x:13,y:25,w:7,h:3,d:[1,0],sp:2.6},{x:27,y:10,w:5,h:9,d:[0,1],sp:3.4,alt:['bt',[0,-1],3.4]},{x:27,y:34,w:5,h:9,d:[0,-1],sp:3.6,alt:['bt',[0,1],3.6]}];
 A.e('beat',1,1,{set:'bt',per:3.2});
 // 동쪽: 신물이 고인 웅덩이 위에 침방울 다리가 생겼다 사라진다
 A.r(39,25,3,4,'x').r(44,25,3,4,'x').e('tbr',39,25,{fw:3,fh:4,cyc:[4.4,2.8,0],st:'stepb'}).e('tbr',44,25,{fw:3,fh:4,cyc:[4.4,2.8,2.2],st:'stepb'});
 A.e('gutbowl',28,24,{fw:2,fh:2,solid:true});A.ents.pop();A.e('npc',29,25,{s:'worm',id:'gut',pr:'gutbowl',ns:1,sc:1,want:'*',wants:['b1','b2','b3'],talk:()=>(function*(){yield say(null,'말랑하고 따뜻한 그릇 같은 곳이다. 노란 물이 보글보글 끓고 있다. 콩을 넣으면 큰일이 날 것 같다.')})(),ok:p=>(function*(){const n=['b1','b2','b3'].filter(k=>getF('dv_'+k)).length;yield snd('boom');yield quake(10+n*6);yield say(null,n==1?'…꾸륵.':n==2?'꾸르르르르륵!':'꾸르르르르르르르르르륵!!!');if(n==1){yield say('danpung','방금 엄청 불길한 소리 났어.');yield say('mio','효과가 있다는 소리야.')}else if(n==2){yield say('tongtong','압력. 상승. 위험. 유쾌. 통.')}})()});
 A.e('boatpost',34,21).e('npc',33,23,{s:'goatb',id:'gt',talk:()=>(function*(){const n=e_('gt');if(getF('poot')){yield say(n,'저는 짐을 조금 더 쌀게요. 삼 년 치라서요. 먼저 가세요.');return}yield say(n,'콩 자루는 북쪽, 동쪽, 남쪽에 하나씩 흘러갔습니다. 바닥이 밀어 주는 쪽으로 걸으면 빨라요. 배가 꿈틀하면 방향이 뒤집힙니다.');yield say('haram','여기서 우체국을 하신다면서요?');yield say(n,'네. 삼켜진 편지가 워낙 많아서요. 배달은 못 해도 분류는 해 둬야죠.')})()});
 A.e('memo',36,29,{id:'m30'}).e('altar',22,30).e('sleepb',24,22).e('boat',26,51).e('wagon',33,50).e('barrel',35,45).e('lamp',22,23);
 const B={n:'beansk',s:1,clue:'볶은 콩 자루다. 고소한 냄새가 난다. 멀리서 “꾸륵” 하는 소리가 났다.'};A.e('pot',29,4,Object.assign({pid:'b1'},B)).e('pot',56,25,Object.assign({pid:'b2'},B)).e('pot',30,49,Object.assign({pid:'b3'},B));
 en(A,'shark',[[26,6],[32,6]]);en(A,'pot',[[29,8]]);en(A,'lbat',[[53,23],[53,29]]);en(A,'shark',[[56,28]],{elite:'swift'});en(A,'shark',[[24,46],[34,47]]);en(A,'pot',[[28,45]]);
 en(A,'pot',[[25,27],[34,28]],{g:'v1',wait:'dv_b1&dv_b2&dv_b3'});en(A,'shark',[[24,23],[33,29]],{g:'v1',wait:'dv_b1&dv_b2&dv_b3'});en(A,'sandg',[[31,21]],{g:'v1',wait:'dv_b1&dv_b2&dv_b3',elite:'burst'});
 A.e('chest',34,4,{loot:{gold:300,gem:30}}).e('star',24,5).e('chest',58,23,{loot:{gold:320,item:'hour'}}).e('star',52,30).e('stamp',57,29).e('chest',22,48,{big:1,loot:{gold:380,gem:40}}).e('star',36,49).e('stamp',21,45).e('stamp',5,24);
 A.e('warp',29,29,{f:'poot',end:1});coins(A,[[8,24],[14,26],[18,26],[29,12],[29,16],[43,26],[48,27],[29,36],[29,40],[24,26],[33,26],[26,48]]);
 A.onIn=()=>(function*(){yield say(null,'별 발판을 밟으려는 순간, 자고 있던 꿀꺽이가 세상에서 제일 큰 하품을 했다.');yield say(null,'그리고 모두를 삼켰다.');yield wait(.5);yield say('danpung','…');yield say('danpung','우리 지금 먹힌 거지?');yield say('geomun','배달부가 배달물이 된 건 처음이군.');yield say('mio','따뜻해. 어두워. 푹신해. 여기 살래.');yield say('tongtong','미오의. 이주 희망. 다섯 번째. 통.');yield say('haram','꿀꺽이는 자는 중이라 우리를 삼킨 줄도 모를 거야. 깨우지 말고 나갈 방법을 찾자.')})();
 A.zone(21,20,16,13,{run:function*(){const n=e_('gt');yield cam(33,23,.7);yield say(n,'어서 오세요. 뱃속 우체국입니다. 부치실 편지가 있나요, 아니면 삼켜지셨나요?');yield say('haram','삼켜졌어요!');yield say(n,'다들 그러시더라고요. 저도 삼 년 전에 그랬습니다. 파라오님 댁 집사였는데 심부름을 나왔다가 그만.');yield say('danpung','삼 년 동안 어떻게 안 나갔어?');yield say(n,'나가는 길은 압니다. 하나는 입인데 자는 동안은 닫혀 있고, 다른 하나는… 말씀드리기가 좀.');yield wait(.3);yield say('danpung','…아. 콩콩이가 그랬잖아. 꿀꺽이가 콩을 먹으면 방귀를 뀐다고!');yield say('geomun','설마.');yield say('mio','설마.');yield say('haram','볶은 콩 자루를 찾자! 세 자루면 충분하겠지?');yield say(n,'가운데 저 그릇에 넣으시면 됩니다. 저는 못 본 걸로 하겠습니다.');yield camB();yield setC('gtm')}});
 A.on=[['dv_b1&dv_b2&dv_b3',function*(){yield say('haram','온다… 온다…!');yield say(null,'배 속이 크게 출렁이며, 구석에 숨어 있던 것들까지 전부 가운데로 쏟아져 나왔다.');yield mus('battle')}],
  ['clr_v1',function*(){yield mus('sad');yield wait(.4);yield say('goatb','이제 정말 때가 됐군요. …저, 우체부님. 분류해 둔 편지 삼백 통, 밖으로 같이 가져가 주시겠어요?');yield say('haram','물론이죠. 삼켜진 편지도 편지니까요.');yield say('goatb','고맙습니다. 저는 사실 나갈 수 있었어요. 콩도 몇 번 봤고요. 그런데 밖에는 밤이 없다길래, 여기 있기로 했습니다. 여기는 어두우니까요.');yield say('haram','곧 밤이 와요. 우리가 배달하러 가는 중이거든요.');yield say('goatb','…그럼 우산을 챙겨야겠네요. 밤에는 별똥별이 떨어진다면서요.');yield quake(26);yield snd('boom');yield say(null,'꾸르르르르르르르륵. 어디선가 따뜻한 바람이 불어오기 시작했다.');yield say('danpung','다들 코 막아!');yield setC('poot')}]]}});
goalIn('2-3a',['@belly','모래밭 끝의 푸른 별 발판으로 가기'],['gtm','배 속 우체국 찾기'],['dv_b1&dv_b2&dv_b3','콩 자루 세 개를 가운데 그릇에 넣기'],['clr_v1','쏟아져 나온 적 물리치기']);GOAL['2-3a'][GOAL['2-3a'].length-1]=[0,'따뜻한 바람을 타고 나가기'];
STG['2-3a'].outro=function*(){if(w2n())return;yield fadeO(.4);yield snd('boom');yield quake(30);yield say(null,'뿌우우우우우우웅!');yield fadeI();yield say(null,'모두 모래밭 한가운데에 나란히 떨어졌다. 꿀꺽이는 여전히 코를 골고 있다. 아까보다 훨씬 편한 얼굴이다.');yield say('danpung','이 이야기는 아무한테도 하지 말자.');yield say('haram','보고서에는 “바람을 타고 이동”이라고 쓸게.');yield say('geomun','…거짓말은 아니군.')};
// ---------- 2-5 그늘 시장 → 고양이 통로 ----------
cont('2-4a','shade','catp',5,38,{f:'fin'});
room('2-4a','catp',{name:'시종 고양이의 통로',theme:'shade',music:'temple',w:64,h:62,make(A){
 // 첫 방: 고양이를 구멍으로 몰기
 A.r(3,30,14,11,'b').r(10,29,1,1,'b').r(7,24,7,5,'b').r(17,34,3,2,'b');
 // 둘째 방: 두 마리
 A.r(20,28,14,14,'b').r(26,27,1,1,'b').r(23,22,7,5,'b').r(27,42,1,1,'b').r(24,43,7,5,'b').r(34,34,3,2,'b');
 // 셋째 방: 한 마리를 두 번
 A.r(37,28,12,14,'b').r(49,35,1,1,'b').r(50,30,9,11,'b').r(42,24,3,4,'b').r(42,20,14,4,'b').r(53,24,3,6,'b').r(55,41,1,1,'b').r(52,42,7,5,'b').r(41,42,3,6,'b').r(35,48,19,11,'b').r(39,50,11,7,'k');
 const cg=(x,y,fl)=>A.e('catg',x,y,{flip:fl}),ks={};
 cg(10,29);cg(26,27);cg(27,42);cg(49,35,1);cg(55,41);
 const pen=(x,y,w,h)=>[x,y,w,h];
 A.e('kitty',8,36,{set:'c1',rm:[[3,30,14,11],[10,29,1,1],[7,24,7,5]],pen:pen(7,24,7,4)}).e('kitty',23,31,{set:'c2',rm:[[20,28,14,14],[26,27,1,1],[23,22,7,5]],pen:pen(23,22,7,4),f:'c1'}).e('kitty',31,38,{set:'c3',rm:[[20,28,14,14],[27,42,1,1],[24,43,7,5]],pen:pen(24,44,7,4),f:'c1'}).e('kitty',40,38,{pens:[pen(51,30,8,10),pen(52,43,7,4)],sets:['c4','c5'],rm:[[37,28,12,14],[49,35,1,1],[50,30,9,11],[55,41,1,1],[52,42,7,5]],set:'c5',f:'c2&c3'});
 for(const[x,y,s]of[[10,25,'c1'],[26,23,'c2'],[27,46,'c3'],[55,45,'c5']])A.e('rug',x,y,{n:'pawbtn',flat:1,solid:false});
 A.e('gate',17,34,{f:'c1',ax:'x',fh:2}).e('gate',34,34,{f:'c2&c3',ax:'x',fh:2}).e('gate',42,27,{f:'c4',fw:3}).e('gate',41,42,{f:'c5',fw:3});
 A.e('altar',4,31).e('sign',7,40,{txt:'시종 고양이 전용 통로. 사람은 문으로. 고양이는 구멍으로. 쫓아오는 발소리를 제일 싫어함.'}).e('lantp',14,31).e('lantp',4,40).e('shroomp',15,39).e('fishp',11,26).e('cushp',8,25);
 A.e('lantp',21,29).e('lantp',32,40).e('jarshelf',29,28).e('fishp',25,24).e('fishp',29,44).e('cushp',28,23).e('star',21,41).e('chest',32,29,{loot:{gold:280,gem:20}}).e('altar',36,30).e('lantp',38,41).e('shroomp',47,29).e('lantp',55,21).e('star',51,21).e('stamp',43,21).e('chest',57,31,{loot:{gold:300,gem:30}}).e('stamp',56,38).e('cushp',54,44).e('stamp',12,40);
 en(A,'gmask',[[30,31]]);en(A,'mcat',[[24,39]]);en(A,'lbat',[[45,31],[46,39]],{g:'cr'});en(A,'gmask',[[42,34]],{g:'cr'});en(A,'mcat',[[48,22],[52,22]]);en(A,'gmask',[[56,34]]);
 A.e('throne',44,49,{ko:-.2}).e('spillar',36,49).e('spillar',52,49).e('spillar',36,57).e('spillar',52,57).e('candle',41,49).e('candle',48,49).e('altar',37,54);
 en(A,'sandg',[[41,52],[48,53]],{g:'cz',wait:'czgo'});en(A,'gmask',[[44,51],[40,55]],{g:'cz',wait:'czgo'});en(A,'mcat',[[46,55],[50,51]],{g:'cz',wait:'czgo',elite:'swift'});
 A.e('chest',51,55,{need:'clr_cz',big:1,loot:{gold:460,item:'lanst'}}).e('star',38,57).e('warp',44,56,{f:'fin5',end:1});
 A.e('npc',45,51,{s:'catn',id:'kc',f:'fin5',talk:()=>(function*(){yield say(e_('kc'),'냐옹. (꼬리로 별 발판을 가리킨다.)');yield say(e_('kc'),'냐아. (주인님은 저 너머에 있다. 큰 소리는 싫어한다.)')})()});
 coins(A,[[6,33],[13,37],[18,34],[22,35],[31,33],[35,35],[40,30],[46,36],[43,25],[54,26],[53,38],[42,45],[39,52],[49,56]]);
 A.onIn=()=>(function*(){yield say('danpung','좁다! 문마다 잠겨 있고, 벽마다 작은 구멍이 있어.');yield say('geomun','고양이 구멍이군. 야간조 시절에 저기로 들어가려다 엉덩이가 끼었지. 사흘 동안.');yield say('mio','그걸 왜 지금 말해.');yield say('haram','저 안쪽 바닥에 발바닥 모양 단추가 있어. 고양이가 밟아야 열리나 봐.');yield say('haram','쟤를 구멍 쪽으로 살살 몰아 보자. 늘 하던 대로!')})();
 A.zone(35,48,19,9,{f:'c5',run:function*(){if(w2n()){yield say('haram','오늘은 대기실이 비었네. …아니구나, 병정들이 아직 연습 중이야.');yield mus('battle');yield setC('czgo');return}
  yield say(null,'커다란 막 뒤에서 누군가 중얼거리는 소리가 들린다. 모두 숨을 죽였다.');yield say('sphinx','에헴. “어서 와라냥, 어리석은 침입자들아!” …너무 무섭나냥.');yield say('sphinx','“잘 왔다냥. 차 한 잔 할래냥?” …너무 다정하다냥. 파라오 같지 않다냥.');yield say('danpung','(소곤) …인사말 연습하는 거야?');yield say('sphinx','삼 년 만의 손님인데 뭐라고 하냥. 편지를 가져왔으면 어떡하냥. 읽기 싫은데 받기는 하고 싶다냥…');yield wait(.4);yield say('haram','(그 마음, 어쩐지 알 것 같다.)');yield say('tongtong','에취. 통.');yield emo('tongtong','!');yield say('sphinx','누, 누구냥! 근위대! 근위대냥!');yield say('geomun','골렘도 재채기를 하는군.');yield say('tongtong','먼지. 삼 년 치. 불가항력. 통.');yield mus('battle');yield setC('czgo')}});
 A.on=[['c1',function*(){yield say('danpung','들어갔다! 단추 밟았어! 천재 고양이야!')}],
  ['c2&c3',function*(){yield say('mio','두 마리 다 갔네. 나보다 부지런해.')}],
  ['c4',function*(){yield say('haram','어라, 저 방에서 멈췄어. 단추는 그 안쪽 방에 있는데.');yield say('rua','북쪽 문이 열렸어! 우리도 저 방으로 돌아 들어가서 한 번 더 몰아 주자.')}],
  ['c5',function*(){yield say('geomun','마지막 문이다. 저 너머가 옥좌의 뒤편, 대기실이지.')}],
  ['clr_cz',function*(){yield mus('temple');if(w2n()){yield setC('fin5');return}yield wait(.4);yield say('sphinx','(막 너머에서) …시끄럽던 게 조용해졌다냥. 이긴 거냥? 진 거냥?');yield say('haram','저기요! 저희 편지 배달 왔어요! 금방 정문으로 다시 갈게요!');yield say('sphinx','……');yield say('sphinx','…천천히 와도 된다냥. 아직 인사말을 못 정했다냥.');yield say('danpung','저 사람, 아니 저 고양이, 나쁜 애는 아닌 것 같지?');yield say('haram','응. 그냥 무서운 거야. 편지가.');yield setC('fin5')}]]}});
goalIn('2-4a',['@catp','푸른 별 발판을 밟고 고양이 통로로 가기'],['c1','고양이를 벽의 작은 구멍으로 몰기'],['c2&c3','둘째 방의 고양이 두 마리 몰기'],['c4&c5','셋째 방의 고양이를 안쪽 단추까지 몰기'],['clr_cz','옥좌 뒤 대기실의 근위대 물리치기']);
// ---------- 3-2 얼어붙은 호수 → 미끄럼 동굴 ----------
cont('3-2','lake','slip',12,66,{f:'done'});
room('3-2','slip',{name:'웃음소리가 나는 얼음 동굴',theme:'icav',music:'snow',slip:1,w:34,h:72,make(A){
 const S=[[8,7,5,1,[[1,3],[1,5],[2,0],[3,3],[6,2],[6,4],[7,1],[7,3]],[]],[10,9,3,5,[[0,3],[1,1],[1,7],[2,8],[3,1],[4,0],[4,5],[4,6],[5,2],[6,3],[6,5],[7,1],[7,3]],[[0,0]]],[11,10,8,6,[[0,0],[0,1],[0,7],[1,0],[2,8],[2,9],[3,2],[3,5],[4,3],[5,0],[6,3],[7,9],[8,4],[8,8],[9,2],[10,6]],[[1,5],[6,4]]]];
 const put=(n,x,y,ic)=>{const[w,h,ex,ox,R]=S[n];A.r(x,y,w,h,'i').r(x+ex,y+h,1,1,'n').r(x+ox,y-1,1,1,'n');for(const[a,b]of R)A.e((a*7+b*3)%3?'snrock':'icelet',x+a,y+b,{fw:1,fh:1,solid:true,s:.92,flip:(a+b)%2})};
 // 아래 → 위로 세 방. 방 사이마다 쉬는 눈밭
 A.o(12,66,6,4,'n').r(10,60,5,4,'n');put(0,6,52);A.r(4,45,15,6,'n');
 put(1,7,35);A.r(4,27,18,7,'n');put(2,6,16);A.r(6,5,17,10,'n').o(14,9,9.6,5.4,'n');
 A.r(5,59,12,3,'n').r(9,44,2,2,'n');
 const L=(s,x,y,t)=>A.e('item',x,y,{set:s,ic:'i_letter',nm:'얼음에 날린 편지',run:()=>(function*(){for(const q of t)yield Array.isArray(q)?say(q[0],q[1]):say(null,q)})()});
 L('l1',7,35,['“단풍아. 오늘은 눈사람을 만들었단다. 꼬리를 붙였더니 꼭 너 같더라.”',['danpung','…꼬리는 내가 더 예뻐.']]);
 L('l2',7,21,['“단풍아. 편지가 또 돌아왔어. 그래도 봉투가 튼튼해서 다행이야. 두 번 더 쓸 수 있겠다.”',['mio','이백 번 돌아온 봉투를 또 쓴 거야?'],['danpung','…엄마는 원래 아껴 써.']]);
 L('l3',12,20,['“단풍아. 답장 안 해도 돼. 읽었는지만 알면 좋겠다. 읽었으면 하늘 보고 꼬리 한 번만 흔들어 줘.”']);
 A.e('sncamp',9,68).e('snlamp',16,64).e('altar',17,47).e('snlamp',5,46).e('sncamp',14,48).e('snlamp',20,28).e('altar',5,30).e('letters',16,28).e('icelet',5,48).e('xtal',21,32).e('snowman',18,8).e('snlamp',7,9).e('igloo',18,11).e('xtal',12,5);
 A.e('sign',8,63,{txt:'미끄럼 조심. 한번 미끄러지면 부딪힐 때까지 간다. 어디에 부딪힐지 먼저 보고 발을 디딜 것. — 이 동굴에서 삼백 번 미끄러진 사람'});
 A.e('star',4,50).e('stamp',18,50).e('star',21,27).e('chest',19,31,{loot:{gold:460,gem:40}}).e('stamp',4,33).e('memo',22,8,{id:'m31'}).e('chest',8,6,{need:'clr_sl',big:1,loot:{gold:640,item:'fur'}}).e('stamp',21,12);
 en(A,'hare',[[7,47],[16,46]],{g:'sa'});en(A,'hedge',[[12,47]],{g:'sa'});en(A,'frozen',[[8,29],[17,30]],{g:'sb'});en(A,'hedge',[[12,28],[14,32]],{g:'sb'});
 en(A,'yeti',[[14,8]],{g:'sl',wait:'slgo',elite:'shield'});en(A,'frozen',[[10,10],[19,10]],{g:'sl',wait:'slgo'});en(A,'hare',[[9,7],[20,8]],{g:'sl',wait:'slgo'});
 A.e('warp',14,5,{f:'fin6',end:1});coins(A,[[12,69],[10,62],[14,61],[8,49],[16,49],[7,32],[17,33],[10,13],[18,13],[14,11]]);
 A.onIn=()=>(function*(){yield say(null,'동굴 안쪽에서 바람 소리가 난다. 아니, 자세히 들으면 웃음소리다.');yield say('danpung','아까 그 소리야. 얼음 밑에서 나던 거.');yield say('haram','바람이 엄마 편지를 몇 장 날려 버렸대. 이 안으로 들어갔나 봐.');yield say('danpung','…엄마가 그것까지 주워 오라고는 안 했어.');yield say('haram','안 했지. 그래서 우리가 줍는 거야.');yield say('tongtong','빙면. 마찰. 없음. 한번 출발. 정지 불가. 통.')})();
 A.zone(6,7,17,8,{f:'l1&l2&l3',run:function*(){yield cam(14,8,.7);yield say(null,'커다란 설인이 얼음 바닥에 배를 깔고 미끄러지며 깔깔 웃고 있다. 웃음소리의 주인이다.');yield say('haram','저기요! 재밌어 보이는데 죄송해요, 지나갈게요!');yield say(null,'설인은 놀이를 방해받은 얼굴로 천천히 일어섰다.');yield camB();yield mus('battle');yield setC('slgo')}});
 A.zone(6,12,17,3,{rep:1,f:'!l1&!slgo',run:function*(){yield say('danpung','잠깐. 저 아래 방 구석에 편지가 하나 남았어. 두고 갈 수는 없어.')}});
 A.zone(6,12,17,3,{rep:1,f:'l1&!l2&!slgo',run:function*(){yield say('danpung','아직 편지가 남았어. 얼음 위에서 봤단 말이야.')}});
 A.zone(6,12,17,3,{rep:1,f:'l1&l2&!l3&!slgo',run:function*(){yield say('danpung','하나 더! 아까 얼음 한가운데 있던 거!')}});
 A.on=[['l1&l2&l3',function*(){yield say('haram','세 통 다 찾았다.');yield say('danpung','…하람. 나 잠깐만.');yield say(null,'단풍은 동굴 천장의 작은 틈을 올려다보며 꼬리를 한 번, 크게 흔들었다.');yield say('mio','보였을까?');yield say('danpung','보였어. 우리 엄마 눈 좋아.')}],
  ['clr_sl',function*(){yield mus('snow');yield wait(.4);yield say(null,'설인은 한숨을 쉬더니, 옆으로 조금 비켜 앉아 얼음을 톡톡 두드렸다. 같이 타자는 뜻이다.');yield say('haram','한 번만 타고 갈까?');yield say('danpung','한 번만이야!');yield fadeO(.6);yield say(null,'셋은 다섯 번을 탔다.');yield fadeI();yield say('haram','(이거, 전에도 해 본 것 같다. 앞에 앉은 애가 자꾸 뒤를 돌아보며 웃었는데.)');yield setC('fin6')}]]}});
goalIn('3-2',['@slip','푸른 별 발판을 밟고 얼음 동굴로 가기'],['l1&l2&l3','미끄러지며 얼음 위의 편지 세 통 줍기'],['clr_sl','동굴 끝에서 노는 설인 물리치기']);
// ---------- 3-4 주인을 기다리는 창고 → 당근 도둑의 눈굴 ----------
cont('3-3','wh','hole',8,32,{f:'done'});
room('3-3','hole',{name:'당근 도둑의 눈굴',theme:'den',music:'camp',w:58,h:62,make(A){
 const R=[['A',8,32,'들머리'],['B',28,32,'얼음 창고'],['C',48,32,'빨래 방'],['D',8,12,'당근 방'],['E',28,12,'이불 방'],['F',48,12,'장난감 방'],['Z',28,51,'도둑들의 안방']];
 for(const[k,x,y]of R)A.o(x+.5,y+.5,k=='Z'?11:6.6,k=='Z'?7.4:5.6,'n',.12).o(x+.5,y+.5,k=='Z'?7:3.4,k=='Z'?4.6:2.8,'r',.08);
 const NM=Object.fromEntries(R.map(r=>[r[0],r[3]])),b=(id,to,x,y,o={})=>A.e('burrow',x,y,Object.assign({id,to,nm:NM[id[0]]},o)),pair=(a,x,y,c,X,Y,o={})=>{b(a,c,x,y,o);b(c,a,X,Y,o)};
 pair('A1',5,29,'E1',25,9);pair('A2',12,30,'B1',24,31);pair('B2',32,30,'D1',5,10);pair('D2',11,9,'F1',45,10);pair('F2',51,9,'C1',52,30);pair('E2',31,9,'C2',45,29);pair('B3',28,28,'Z1',28,46,{f:'p1&p2&p3',msg:'안에서 뭔가로 꽉 막아 놓았다. 훔친 짐을 먼저 찾아야 할 것 같다.'});
 A.e('sign',6,35,{txt:'(삐뚤빼뚤한 글씨) 여기 도둑 업씀. 당근도 업씀. 진짜임.'}).e('snlamp',4,34).e('snlamp',13,34).e('altar',10,29).e('carrotp',8,28);
 A.e('crates',25,28).e('barrel',33,34).e('snlamp',24,35).e('icelet',33,29).e('laundry',48,28,{ko:-.1}).e('snlamp',53,34).e('sackL',44,34).e('carrotp',8,7).e('carrotp',4,13).e('carrotp',12,14).e('snlamp',13,11).e('sleepb',28,9).e('bunk',25,14).e('snlamp',33,13).e('toychest',48,8).e('yarnb',53,13).e('snlamp',44,14);
 A.e('item',9,13,{set:'p1',ic:'parcel1',nm:'당근 냄새가 나는 소포'}).e('item',29,14,{set:'p2',ic:'parcel1',nm:'이빨 자국이 난 소포'}).e('item',48,14,{set:'p3',ic:'parcel1',nm:'끈이 풀린 소포'});
 en(A,'hedge',[[26,33],[30,33]]);en(A,'hare',[[30,30]]);en(A,'hare',[[46,33],[50,34]]);en(A,'frozen',[[48,31]]);en(A,'hare',[[7,14],[10,11]]);en(A,'hedge',[[8,10]]);en(A,'frozen',[[27,12],[30,12]]);en(A,'hare',[[47,12],[50,12]]);en(A,'yeti',[[49,10]]);
 A.e('star',49,36).e('star',4,8).e('star',33,10).e('stamp',29,36).e('stamp',52,14).e('stamp',9,36).e('chest',46,36,{loot:{gold:520,gem:40}}).e('chest',52,7,{loot:{gold:560,item:'bellc'}});
 // 안방: 두더지 잡기
 for(const[x,y]of[[24,50],[28,49],[32,50],[23,53],[27,53],[31,53],[34,52]])A.e('mole',x,y);A.e('whack',28,51,{set:'wk',f:'wkgo',need:9});
 A.e('altar',19,52).e('carrotp',21,48).e('carrotp',36,55).e('snlamp',20,55).e('snlamp',37,50);A.e('chest',37,53,{need:'wk',big:1,loot:{gold:760,gem:60}}).e('warp',28,57,{f:'fin7',end:1});
 A.e('npc',26,51,{s:'pengb',id:'pb',f:'fin7',talk:()=>(function*(){yield say(e_('pb'),'나 여기 놀러 온 거였어! 근데 자꾸 때리려고 해서 무서웠어!');yield say('haram','미안. 진짜로 미안.')})()});
 coins(A,[[8,30],[6,33],[28,34],[31,32],[47,30],[50,33],[6,11],[10,14],[27,14],[30,10],[46,11],[50,10],[25,55],[31,55]]);
 A.onIn=()=>(function*(){yield say('danpung','선반 뒤에 이런 굴이 있었어?');yield say('snowp','(위에서) 어떤 녀석들이 밤마다 소포를 물고 저 굴로 들어가! 세 개나! 나는 녹을까 봐 못 따라가!');yield say('haram','소포 도둑이라니. 우체부 앞에서.');yield say('geomun','…왜 나를 보나.');yield say('mio','경력이 있으니까.');yield say('haram','굴이 여러 개야. 어디로 나올지는 들어가 봐야 알겠다. 한 번 지나간 굴은 이름이 보일 거야.')})();
 A.zone(18,45,20,13,{run:function*(){yield cam(28,50,.7);yield say(null,'굴마다 하얀 귀가 쫑긋쫑긋 솟았다. 눈토끼 삼 남매다. 그 옆에 꼬마 펭귄이 하나 끼어 있다.');yield say('danpung','잡았다, 도둑들!');yield say(null,'“못 잡을걸!” “못 잡을걸!” “못 잡을걸!”');yield say('pengb','나는 구경하러 왔어!');yield camB();yield say('haram','튀어나오는 토끼만 톡 때리자. 아홉 번쯤 맞으면 항복하겠지? 펭귄은 때리면 안 돼!');yield mus('sort');yield setC('wkgo')}});
 A.on=[['p1&p2&p3',function*(){yield say('haram','소포 세 개 다 찾았다! 포장은 뜯었는데… 안에 든 건 그대로네?');yield say('geomun','훔쳐 놓고 안 가져갔다고? 초보군.');yield say('mio','얼음 창고 위쪽 굴에서 소리가 나. 거기가 안방인가 봐.')}],
  ['wk',function*(){yield mus('camp');yield wait(.5);yield say(null,'토끼 삼 남매가 귀를 축 늘어뜨리고 나란히 앉았다. 제일 작은 토끼가 구겨진 쪽지를 내밀었다.');yield say(null,'“받는 사람: 겨울이 추운 아이에게.” 주소는 없고, 그 말만 적혀 있다.');yield say('haram','…이걸 보고 너희 건 줄 알았구나.');yield say(null,'토끼 셋이 동시에 고개를 끄덕였다. 셋 다 맨발이다.');yield say('danpung','하람. 저 소포에 뭐가 들었어?');yield say('haram','…양말 세 켤레.');yield wait(.5);yield say('danpung','…제일 많은 게 양말이라니까.');yield say('haram','받는 사람 맞네. 배달 끝! 여기 서명, 아니 발도장 부탁해요.');yield snd('stamp');yield say(null,'작은 발도장이 세 개 찍혔다. 보낸 사람 자리에는 희미하게 “우체국에서, 하…”까지만 남아 있다.');yield say('haram','하? …나인가?');yield say('mio','네 글씨가 아닌데. 더 동글동글해.');yield setC('fin7')}]]}});
goalIn('3-3',['@hole','푸른 별 발판을 밟고 눈굴로 내려가기'],['p1&p2&p3','굴을 오가며 도둑맞은 소포 세 개 찾기'],['wk','얼음 창고 위쪽 굴로 들어가 튀어나오는 토끼 아홉 번 맞히기']);
// ---------- 4-3 지하 기록실 → 쓰다 만 기록 ----------
STG['4-2'].par+=240;
more('4-2','arc',A=>{const g=A.ents.find(e=>e.k=='gate'&&e.f=='clr_z&then');g.f='bk&then';A.zones.find(z=>z.end).f='bk';A.e('popbook',17,15,{ko:-.1}).e('warp',18,18,{to:'book',tx:5,ty:20,f:'clr_z',nx:1});
 A.on[A.on.findIndex(o=>o[0]=='clr_z')][1]=function*(){yield say('rua','북쪽 문이 꿈쩍도 안 해. 지금은 벽이고, 그때는… 잠겨 있네.');yield say(null,'서고 한가운데에 커다란 책이 펼쳐져 있다. 글자 사이에 빈칸이 숭숭 뚫려 있다.');yield say('sera','쓰다 만 기록이에요. 빈칸이 있으면 그 기억으로는 못 들어가요. 문도 기억이니까요.');yield say('haram','그럼 채우면 되겠네. …어, 책장이 빛난다!')};
 A.on.push(['bk',function*(){yield say('sera','기록이 채워졌어요. 이제 “그때”로 가면 저 문이 열릴 거예요. 종을 쳐 보세요.')}])});
room('4-2','book',{name:'쓰다 만 기록',theme:'blank',music:'starr',w:60,h:56,make(A){
 const W=(pid,x,y,wd)=>A.e('pot',x,y,{pid,wd,n:'i_notes'}),S=(x,y,pre,post,ac)=>A.e('slot',x,y,{pre,post,ac,want:'*'});
 // 첫 쪽: 다리
 A.r(2,16,9,9,'e').r(11,16,6,9,'x').r(17,12,14,17,'e');W('w1',5,17,'다리');S(9,19,'낭떠러지 위에','가 놓여 있었다.',{다리:'s1'});A.e('tbr',11,20,{fw:6,fh:2,f:'s1'}).e('warp',3,23,{to:'arc',tx:16,ty:19,sty:'star'}).e('altar',3,17).e('bookpile',8,24);
 // 둘째 쪽: 별과 밤
 A.r(20,9,8,3,'x').r(20,3,8,6,'e').r(31,19,3,3,'e');W('w2',19,26,'별');S(24,13,'하늘의','을 밟고 건너갔다.',{별:'s2',밤:'!발밑이 캄캄해졌다. 밤은 밟을 수가 없다.',다리:'!하늘의 다리는 너무 높다.'});A.e('tbr',23,9,{fw:2,fh:3,f:'s2'});W('w3',22,5,'밤');
 S(29,17,'','이 오자 파수꾼은 잠들었다.',{밤:'s3',아침:'!파수꾼이 기지개를 켰다. 아까보다 더 또렷한 눈이다.',별:'!파수꾼이 별을 올려다보며 더 말똥말똥해졌다.'});A.e('gate',31,19,{f:'s3',ax:'x',fh:3,n:'cabinet'}).e('chest',26,4,{loot:{gold:700,gem:40}}).e('stamp',21,8);
 en(A,'doll',[[22,18],[26,22]]);en(A,'tome',[[19,16]]);en(A,'crow',[[25,25]]);A.e('bookshelf',18,12).e('blueflame',28,27).e('floatbook',30,13);
 // 셋째 쪽: 불과 물
 A.r(34,12,15,18,'e').r(49,16,3,2,'e').r(52,13,6,8,'e').r(34,30,15,10,'x').r(34,40,12,6,'e').r(46,42,3,2,'e');
 W('w4',45,26,'불');S(36,14,'벽난로에','이 타올랐다.',{불:'s4',물:'!벽난로가 축축해졌다. 재가 투덜거린다.',아침:'!아침이 활활 타오르기에는 조금 이르다.'});A.e('gate',49,16,{f:'s4',ax:'x',fh:2,n:'cabinet'});W('w5',55,15,'물');S(38,28,'마른 강에','이 흘렀다.',{물:'s5',불:'!마른 강이 더 바싹 말랐다.',별:'!강에 별빛이 흘렀다. 예쁘지만 뗏목은 뜨지 않는다.'});
 A.e('raft',40,30,{w:3,h:3,sp:3,f:'s5',n:'i4',path:[[40,30],[40,37]]});S(43,41,'얼어붙은 문은','에 녹았다.',{불:'s6',물:'!물이 문에 닿자마자 얼었다. 문이 더 두꺼워졌다.',아침:'!아침 햇살은 아직 미지근하다.'});A.e('gate',46,42,{f:'s6',ax:'x',fh:2,n:'icewall'});
 A.e('camp',35,12).e('blueflame',48,13).e('blueflame',48,28).e('bookshelf',40,12).e('star',57,19).e('chest',53,14,{loot:{gold:760,item:'tome'}}).e('stamp',47,14).e('altar',35,27).e('star',35,44).e('stamp',45,45);
 en(A,'stampg',[[42,20]],{g:'bc'});en(A,'doll',[[38,22],[46,19]],{g:'bc'});en(A,'crow',[[44,15]],{g:'bc'});en(A,'tome',[[54,18]]);en(A,'doll',[[37,43]]);en(A,'tome',[[41,44]]);
 // 마지막 쪽
 A.r(49,36,10,14,'e').e('reception',53,37,{ko:-.1});A.e('en',54,44,{t:'tomes',g:'bz',wait:'bzgo',see:30,keepA:1});
 S(52,39,'접수대에는 언제나','가 앉아 있었다.',{'●●':'s7',별:'!접수대에 별이 앉았다. 반짝이지만 인사는 하지 않는다.',밤:'!접수대가 깜깜해졌다. 퇴근한 것 같다.',불:'!접수대가 그을릴 뻔했다.',물:'!서류가 다 젖을 뻔했다.',아침:'!아침은 매일 오지만, 언제나 앉아 있지는 않는다.'});A.e('pot',54,46,{pid:'w7',wd:'●●',n:'i_notes',f:'clr_bz'});A.e('star',58,49).e('memo',50,49,{id:'m32'}).e('warp',56,41,{f:'bk',to:'arc',tx:16,ty:19,nx:1});
 coins(A,[[7,21],[13,20],[15,21],[20,20],[27,15],[23,7],[33,20],[40,17],[44,24],[56,17],[41,33],[41,37],[38,44],[52,47]]);
 W('w8',27,26,'아침');
 A.onIn=()=>(function*(){yield say(null,'책 속은 온통 하얗다. 발밑에는 문장이 있고, 문장 사이에는 빈칸이 있다.');yield say('danpung','글씨가 둥둥 떠다녀! 이거 들 수 있어!');yield say('sera','낱말 카드예요. 빈칸에 놓으면 문장이 되고, 문장이 되면 그대로 이루어져요.');yield say('sera','도로 빼면 없던 일이 되고요. 그러니까 한 장을 여러 곳에 쓸 수도 있어요.');yield say('haram','받침대 앞에 서면 문장이 보이네. 맞는 말을 골라 보자. 틀려도 이야기가 조금 이상해질 뿐이겠지.')})();
 A.zone(49,37,10,12,{run:function*(){yield mus('sad');yield say(null,'마지막 쪽에는 접수대가 하나 있다. 의자는 비어 있고, 문장도 비어 있다.');yield say('haram','“접수대에는 언제나 __가 앉아 있었다.”');yield say('haram','…누가?');yield wait(.4);yield say(null,'책장이 부르르 떨리더니, 커다란 얼룩이 글자를 핥으며 기어 나왔다.');yield say('geomun','저놈이 이름을 먹고 있었군.');yield say('haram','그건 먹는 거 아니야! 돌려줘!');yield mus('boss');yield setC('bzgo')}});
 A.on=[['s1',function*(){yield say('mio','진짜 다리가 됐네. 그럼 “침대”는 어디 없나.')}],['s4',function*(){yield say('tongtong','온도. 상승. 문장. 유효. 통.')}],
  ['clr_bz',function*(){yield mus('starr');yield wait(.4);yield say(null,'얼룩이 삼켰던 낱말 하나를 뱉어 냈다. 글자가 뭉개져서 두 글자라는 것밖에 알 수 없다.');yield say('haram','“●●”. …못 읽겠어. 그런데 이게 맞는 카드야. 그건 알겠어.')}],
  ['s7',function*(){yield doit(()=>{for(const e of G.ents)if(e.k=='slot')e.lk=1});yield wait(.5);yield mus('haru');yield snd('star');yield say(null,'“접수대에는 언제나 ●●가 앉아 있었다.”');yield say(null,'빈 의자에 희미한 빛이 고였다. 누군가 손을 흔드는 것 같다.');yield say('haram','아는 사람이야. 매일 아침 나한테 “처음 뵙겠습니다”라고 하는 사람.');yield say('danpung','하람, 너 손 떨려.');yield say('haram','문을 열러 가자. 이번에는 이름까지 읽을 거야.');yield setC('bk')}]]}});
goalIn('4-2',['@book','서고 가운데에 펼쳐진 책 속으로 들어가기'],['s1','빈칸에 낱말을 놓아 다리 만들기'],['s3','알맞은 낱말로 파수꾼 잠재우기'],['s6','얼어붙은 문 열기'],['clr_bz','얼룩 삼키미 물리치기'],['bk','마지막 빈칸 채우기']);
{const l=GOAL['4-2'],i=l.findIndex(g=>g[0]=='clr_z');if(i<0)console.error('4-2 목표')}

// ===== 교환 장부: 식은 호떡에서 시작해 우체국 찬장에서 끝나는 긴 심부름 =====
const TRN=[['식은 호떡','이가 시원찮아서 뜨거운 것을 못 먹는 도적단 할멈에게'],['낡은 북채','노래하는 강 언저리에서 조는 게으른 요정에게'],['자장가 악보','시끄러워서 색이 떨린다는 시장의 화가에게'],['밤하늘색 물감','검은 옷만 짓는 그늘 시장의 재단사에게'],['밤하늘색 목줄','마지막 썰매를 끄는 목 굵은 개에게'],['꽁꽁 언 방울','방울 하나가 빠진 종을 지키는 별 교회 사람에게'],['꺼지지 않는 양초','불 꺼진 우체국에서 부엌을 찾아 헤매는 사람에게'],['작은 찬장 열쇠','첫 출근한 날의 우체국 본관, 작은 찬장에']];
const trI=()=>SAVE.tq||0,trGet=n=>doit(()=>{SAVE.tq=n;save();G.fd=1;const t=TRN[n-1];got([['i_letter',t[0]]]);sfx('chest');setTimeout(()=>MAP&&toast(`${t[0]}: ${t[1]}`),1300)});
function tradeAt(id,ar,s,n,talk){const g=STG[id].areas[ar].ents.find(e=>e.k=='npc'&&e.s==s&&e.talk);if(!g){console.error('교환 상대 없음',id,s);return}const t0=g.talk,m0=g.mark;g.mark=()=>trI()==n&&(n||SAVE.cl['1-1'])?'?':m0?(typeof m0=='function'?m0():hasF(g.mf)?m0:null):null;g.talk=function(){return trI()==n?talk():typeof t0=='function'?t0.call(this):talkL(this,t0)}}
tradeAt('1-1','hall','cook',0,function*(){yield say('cook','신입, 이거 가져가렴. 오늘 아침 호떡인데 다 식어 버렸지 뭐냐.');yield say('haram','식어도 맛있어요!');yield say('cook','먹지 말고. 세상 어딘가에는 식은 호떡이 꼭 필요한 사람이 있는 법이란다.');yield say('haram','…그런 사람이 있어요?');yield say('cook','필요한 걸 필요한 사람한테 갖다주는 거. 우체부가 하는 일이 그거 아니겠니.');yield trGet(1)});
tradeAt('1-3','camp','grandma',1,function*(){yield say('grandma','킁킁. 이 냄새, 호떡이구먼. 뜨거우면 못 먹어. 이가 시원찮거든.');yield say('haram','마침 식었어요. 아주 많이요.');yield say('grandma','완벽하게 식었구먼! 보답으로 왕년의 북채를 주마. 이걸로 도적 사백 명을 재웠지.');yield say('haram','깨운 게 아니라요?');yield say('grandma','내 연주가 그렇게 지루했어.');yield trGet(2)});
tradeAt('1-3a','river','fairy',2,function*(){yield say('fairy','하암… 그 막대기, 박자 맞추기 딱 좋겠다.');yield say('haram','도적 사백 명을 재운 북채래요.');yield say('fairy','…그거 내가 평생 찾던 거야.');yield say(null,'톡. 톡. 톡. 세 번 두드리고 요정이 먼저 잠들었다. 품에서 악보 한 장이 흘러나왔다.');yield say(null,'악보 귀퉁이에 졸린 글씨가 있다. “가져가. 깨우지만 마.”');yield trGet(3)});
tradeAt('2-1','town','painter',3,function*(){yield say('painter','한 달째 하늘색이 안 나옵니다. 시장이 시끄러워서 색이 자꾸 떨려요.');yield say('haram','자장가 악보가 있는데, 흥얼거려 볼까요?');yield say(null,'하람이 콧노래를 불렀다. 시장이 잠깐 조용해졌다. 상인 둘이 졸다가 이마를 부딪쳤다.');yield say('painter','나왔다! 밤하늘색! …이런, 너무 예뻐서 저는 더 못 쓰겠습니다. 남은 건 가져가 주세요.');yield trGet(4)});
tradeAt('2-4a','shade','lizw',4,function*(){yield say('lizw','그늘 시장에서 잘 팔리는 색이 뭔지 알아? 검정. 그다음은 진한 검정. 지겨워 죽겠어.');yield say('haram','밤하늘색은 어때요?');yield say('lizw','…이거야. 바로 이거라고!');yield say(null,'재단사가 눈 깜짝할 사이에 천을 물들이고, 자르고, 꿰맸다.');yield say('lizw','자투리로 목줄을 하나 만들었어. 목이 아주 굵은 애한테 어울릴 거야.');yield trGet(5)});
tradeAt('3-2a','base','husky',5,function*(){yield say('husky','멍!');yield say(null,'뭉치가 목을 쑥 내민다. 목줄을 채워 주자 밤하늘을 두른 것처럼 반짝인다.');yield say('haram','잘 어울린다! 별자리 같아.');yield say(null,'뭉치가 눈밭을 파더니 꽁꽁 언 방울을 물고 왔다. 언제부터 묻어 둔 걸까.');yield say('husky','멍. 멍멍.');yield say('haram','주인 찾아 달라고? …맡겨 둬. 그게 내 일이야.');yield trGet(6)});
tradeAt('3-4','church','monk',6,function*(){yield say('monk','이 종은 소리가 반쪽이야. 삼 년 전에 방울이 떨어져 나갔거든.');yield say('haram','혹시 이거예요?');yield say(null,'뎅. 온전한 종소리가 눈 덮인 고개를 넘어갔다.');yield say('monk','…그날 방울을 찾다가 눈밭에 쓰러졌는데, 누가 나를 여기까지 업어다 줬지. 우체부 모자를 쓴 녀석이었어. 이름을 못 물어봤다.');yield say('haram','……그 사람도 이름을 못 말해 줬을 거예요. 아마.');yield say('monk','이 양초를 가져가게. 꺼지지 않는 초야. 자네, 어두운 데로 갈 것 같은 얼굴이라서.');yield trGet(7)});
tradeAt('4-1','hall','cook',7,function*(){yield say('cook','거기 누구냐. 앞이 안 보여. 여기가 부엌이던가, 아니던가….');yield say('haram','여기요. 초예요.');yield say('cook','따뜻하구나. …이상하지. 너를 보니까 밥은 먹었냐고 묻고 싶어져.');yield say('haram','하나도 안 이상해요.');yield say('cook','주머니에 이런 열쇠가 있더라. 꼬리표에 “하람이 오면”이라고 써 있어. 혹시 네가 하람이냐?');yield say('haram','…네. 저예요.');yield trGet(8)});
STG['1-1'].areas.hall.e('npc',6,9,{s:'cupb',pr:'crate',mark:()=>trI()==8&&SAVE.cl['4-3']?'?':null,talk:()=>(function*(){if(trI()>8){yield say(null,'빈 찬장이다. 맨 아래 칸에서 아직도 따뜻한 밥 냄새가 나는 것 같다.');return}if(trI()<8){yield say(null,'작은 찬장이다. 맨 아래 칸에만 자물쇠가 달려 있다. 먼지가 앉지 않은 걸 보면 누가 매일 닦는 모양이다.');return}
 if(!SAVE.cl['4-3']){yield say(null,'열쇠를 꽂았다가 그만두었다. 아직은 열면 안 될 것 같다. 꼬리표에 적힌 글씨의 주인을 알고 나서.');return}
 yield say(null,'딸깍. 파란 보자기에 싼 도시락 통이 하나 들어 있었다.');yield say(null,'뚜껑에 쪽지가 붙어 있다. “하람이 첫 출근 날 줄 것. 이번에는 꼭 따뜻할 때. 하루.”');yield wait(.4);yield say('haram','…첫 출근 날.');yield say(null,'쪽지 뒷면에는 날짜가 세 개 적혀 있었다. 앞의 두 개에는 줄이 그어져 있고, 마지막 하나는 오늘이다.');yield say('haram','누나. 세 번 만에 받았어.');yield say(null,'도시락은 식어 있었다. 하람은 한 톨도 남기지 않았다. 식은 밥이 꼭 필요한 사람도 있는 법이다.');yield doit(()=>{SAVE.tq=9;SAVE.gem+=300;addGear('hbox');got([[ITEM.hbox.i,ITEM.hbox.n],['i_gem','보석 300']]);save();G.fd=1;sfx('star')})})()});
ITEM.hbox={n:'하루의 도시락 통',i:'u_lunch',ty:'acc',r:4,hp:260,atk:24,def:6};
// ===== 축복 우표: 회복 제단에서 스테이지마다 한 번, 세 장 가운데 한 장을 고른다 =====
const BLS={atk:['붉은 우표','공격 +20%'],def:['푸른 우표','받는 피해 -20%'],ret:['되돌이 우표','반송 피해 2배, 체력 4% 회복'],dash:['바람 우표','완벽 회피하면 체력 6% 회복'],skill:['종소리 우표','필살기 대기 -30%'],last:['눈꽃 우표','쓰러질 때 한 번 버틴다'],crit:['별 우표','치명 확률 +12%'],cmb:['박자 우표','연속 10번마다 폭발'],gold:['당근 우표','얻는 골드 2배']};
const bl=k=>G.run&&G.run.bl==k;
{const a0=K.altar.act;K.altar.act=function(e,u){a0(e,u);if(G.run.bl||G.stage.tower||G.stage.rift||G.stage.id=='1-1')return;const l=Object.keys(BLS).filter(k=>!(k=='skill'&&G.bn));const p=[];while(p.length<3)p.push(l.splice(Math.floor(Math.random()*l.length),1)[0]);
  runScr((function*(){const r=yield ask(null,'제단에 축복 우표 세 장이 놓여 있다. 이번 배달 동안 한 장만 붙일 수 있다.',p.map(k=>`<b>${BLS[k][0]}</b> ${BLS[k][1]}`));yield doit(()=>{const k=p[r||0];G.run.bl=k;G.run.bl1=k=='last'?1:0;got([['i_stamp',BLS[k][0]+' · '+BLS[k][1]]]);sfx('star');for(const q of G.party)fx('heal',q.x,q.y,{s:170,d:.6,z:.3});snapMid(1)})})())};
 const h0=hitFoe;hitFoe=function(f,by,m,o={}){if(by&&by.hero&&G.run&&G.run.bl){if(bl('atk'))m*=1.2;if(bl('crit'))o=Object.assign({},o,{cr:(o.cr||0)+.12})}h0(f,by,m,o);if(bl('cmb')&&G.cmb&&by===L()&&G.cmb.n%10==0&&G.cmb.n&&G.cmb.bx!=G.cmb.n){G.cmb.bx=G.cmb.n;fx('boom',f.x,f.y,{s:300,d:.42,z:.4});sfx('boom');shake(9);for(const q of G.foes)if(!q.dead&&!q.gone&&!q.e.passive&&dist(q.x,q.y,f.x,f.y)<2.2)h0(q,by,1.6,{big:1,kb:1,ch:1})}};
 const u0=hurtHero;hurtHero=function(u,d,x,y){if(bl('def'))d*=.8;if(!(G.run&&G.run.bl1)||u!==L()||u.dead)return u0(u,d,x,y);const H=u.hp;u.hp=1e9;u0(u,d,x,y);u.hp=H-(1e9-u.hp);if(u.hp>0)return;G.run.bl1=0;u.hp=Math.round(u.mhp*.25);u.inv=1.8;pop(u.x,u.y,'버텼다!','#9fe8ff',40,1.7);sfx('perfect');G.slow=Math.max(G.slow,.4);G.flash=.12;fx('pillar',u.x,u.y,{s:240,d:.6})};
 const s0=useSkill;useSkill=function(u,rt){const c=u.sk;s0(u,rt);if(!c&&u.sk&&bl('skill'))u.skcd*=.7};
 const p0=perfect;perfect=function(u){const c=u.pfT>0;p0(u);if(!c&&bl('dash'))healU(u,.06)};
 const b0=sendBack;sendBack=function(p,u){b0(p,u);if(bl('ret')){p.m*=p.rally?1:2;healU(u,.04)}};
 const d0=drop;drop=function(x,y,k,n){return d0(x,y,k,k=='gold'&&bl('gold')?n*2:n)};
 const t0=buffTick;buffTick=function(){t0();const e=$('bls'),k=G.run&&G.run.bl;if(!e)return;const h=k?`<img src="${iconURL('i_stamp')}">${BLS[k][0]}`:'';if(e._h!==h){e._h=h;e.innerHTML=h;e.style.display=h?'flex':'none'}}}
const healU=(u,r)=>{const v=Math.round(u.mhp*r);u.hp=Math.min(u.mhp,u.hp+v);pop(u.x,u.y,'+'+v,'#8dffa8',26,1.3);fx('heal',u.x,u.y,{s:150,d:.5,z:.3})};
// ===== 로비 사람들: 눌러서 말 걸기. 진행에 따라 하는 말이 달라지고, 부탁을 들어준 친구가 놀러 온다 =====
const LFR=[['kukja','sq_pot',1240,520],['owlk','sq_owl',560,470],['clickq','sq_toy',640,690],['bigft','sq_yet',1330,560],['kwang','sq_stp',470,560]];
function lobMore(P){for(const[k,f,a,b]of LFR)if(SAVE.f[f])P.push({npc:k,a,b,cat:1,fl:a>900,sp:[MON[k].s,MON[k].r*4],sc:1.32})}
const cl=id=>!!SAVE.cl[id];
const LTK={haram:[[()=>cl('4-4'),'내일도 출근이다! 이번에는 네 번째가 아니라 이틀째야.'],[()=>cl('4-1'),'다들 나를 잊어도, 내가 기억하면 되는 거지. 아마도.'],[()=>cl('3-5'),'내가 버린 기억은 어디로 갔을까. …배고픈 건 안 버렸나 봐.'],[()=>cl('1-1'),'오늘 배달할 편지는 어디 있지? 아, 손에 들고 있었다.']],
 danpung:[[()=>cl('3-2'),'엄마한테 답장 쓰는 중이야. 첫 줄만 여섯 시간째.'],[()=>cl('2-1'),'사막 양말은 모래가 안 빠져. 백일곱 켤레째는 실패야.'],[()=>1,'소포를 열어 보는 게 아니라 냄새만 맡는 거야. 진짜야.']],
 mio:[[()=>cl('4-2'),'서고에서 잤더니 꿈에 각주가 달렸어.'],[()=>cl('2-3'),'파라오네 베개가 그렇게 좋다던데. 하나만 빌려 올걸.'],[()=>1,'…나한테 말 걸었어? 방금 건 하품이었어.']],
 tongtong:[[()=>cl('4-4'),'기록. 추가. 하람 귀가. 확인. 삼백 년 중. 제일 좋은. 기록입니다. 통.'],[()=>1,'우편함은. 비어 있어야. 정상입니다. 그런데. 가끔. 쓸쓸합니다. 통.']],
 rua:[[()=>1,'모닥불 앞에서는 발이 저절로 움직여. 같이 출래? 발 밟아도 돼.']],geomun:[[()=>cl('3-4'),'눈밭은 싫다. 발자국이 다 남아.'],[()=>1,'나는 여기 없다. 그렇게 알아 둬라.']],
 baekseol:[[()=>cl('4-4'),'기다리는 게 습관이 됐는데, 이제 기다릴 게 없군. …나쁘지 않아.'],[()=>1,'칼집만 가벼워졌다. 삼 년 치만큼.']],sera:[[()=>cl('4-4'),'별이 하나도 안 떨어지는 밤이에요. 다 같이 붙잡고 있으니까요.'],[()=>1,'종은 두고 왔어요. 사십 킬로그램이라서요.']],
 cat:[[()=>trI()>=8&&!SAVE.f.box,'야옹. (찬장이 있는 본관 쪽을 본다.)'],[()=>1,'야옹. (꼬리로 소인을 찍는 시늉을 한다.)']],postm:[[()=>cl('4-4'),'자네 출근 도장 말일세. 그 기계, 이제 버려도 되겠지? 아, 접수대에서 누가 자네를 기다리더군.'],[()=>cl('3-5'),'…물어보고 싶은 게 많은 얼굴이군. 다녀와서 듣겠네.'],[()=>1,'브레이크는 고쳤네. 이번에는 핸들이 없지만.']],
 kid:[[()=>SAVE.f.sq_pot,'왕국자 대장이 요새 설거지를 너무 잘해! 도적단 소문 다 났어!'],[()=>1,'나 오늘은 도적 말고 견습 우체부야. 뭐 훔쳐… 아니, 뭐 배달할까?']],foxma:[[()=>1,'그 애가 양말을 백여섯 켤레나 모았다고요? …전부 짝이 없겠네요.']],haru:[[()=>cl('4-4'),'어제는 “내일 봐”라고 적어 뒀더라고요. 그래서 봤어요!'],[()=>1,'처음 뵙겠습니다! …라고 하기엔 제 수첩에 얼굴이 그려져 있네요?']],granny:[[()=>SAVE.f.sq_pot,'국 끓여 왔단다. 냄비 바닥 자국은 보지 말고.'],[()=>1,'목도리가 좀 풀렸구나. 이리 와 보렴.']],
 kukja:[[()=>1,'국물 한 그릇 할 테냐? 소금은 이제 진짜 소금이다!']],owlk:[[()=>1,'…안 잤다. 채점 중이다. 음냐.']],clickq:[[()=>1,'찰칵! (오늘 태엽은 세 번. 아주 얌전하다.)']],bigft:[[()=>1,'크엉! (산꼭대기에서 온 답장을 보여 준다. 발도장이 두 개로 늘었다.)']],kwang:[[()=>1,'휴가… 삼 일째. 도장이… 찍고 싶다. …참는다.']]};
function lobTalk(p,X,Y){const k=p.npc||p.h,l=(LTK[k]||[]).filter(q=>q[0]());if(!l.length)return;p.li=((p.li===undefined?-1:p.li)+1)%Math.min(2,l.length);let e=$('lbub');if(!e){e=document.createElement('div');e.id='lbub';$('lch').appendChild(e)}sfx.p=VOICE[k]||220;sfx('talk');p.tx=0;p.w=3;e.innerHTML=`<b>${HERO[k]?HERO[k].n:NAME[k]||''}</b>${l[p.li][1]}`;e.className='';void e.offsetWidth;e.className='on';e.style.left=clamp(X,190,VW-190)+'px';e.style.top=Y-104+'px';clearTimeout(lobTalk.t);lobTalk.t=setTimeout(()=>e.className='',3800)}
// ===== 지난 스테이지에 새 도구로 갈 수 있는 곳이 있으면 지도에 표시 =====
const lateT=s=>{if(!SAVE.cl[s.id])return'';const T=tally(s).T;if(CK.every(k=>T[k[0]][0]>=T[k[0]][1]))return'';const has=k=>Object.values(s.areas).some(A=>A.ents.some(e=>e.k==k));return has('hook')&&SAVE.tools.hook&&s.w<2?'hook':has('crack')&&SAVE.tools.bomb&&s.id<'1-3'?'bomb':''};
{const m0=openMap;openMap=function(w){m0(w);for(const b of document.querySelectorAll('.nd[data-s]')){const s=STG[b.dataset.s];if(!openS(s))continue;const t=lateT(s),q=SQ[s.id];let h='';if(t)h+=`<img src="${iconURL(t=='hook'?'hookp':'bomb')}">`;if(q&&SAVE.cl[s.id]&&!SAVE.f[q.k])h+='<u>!</u>';if(h){const e=document.createElement('s');e.className='ndx';e.innerHTML=h;b.appendChild(e)}}};
 const s0=stageCard;stageCard=function(s,hard){s0(s,hard);const d=document.querySelector('.sc .rw');if(!d||hard)return;const t=lateT(s),q=SQ[s.id],l=[];if(q&&SAVE.cl[s.id]&&!SAVE.f[q.k])l.push('마을 부탁: '+q.n);if(t)l.push((t=='hook'?'갈고리':'폭탄')+'로 갈 수 있는 곳이 남아 있다');if(l.length){const e=document.createElement('p');e.className='lt1';e.textContent=l.join(' · ');d.after(e)}};
 const p0=stPanel;stPanel=function(t){p0(t);const g=document.querySelector('.stp .gL');if(!g||spT!='goal'||!trI()||trI()>8)return;const T=TRN[trI()-1],h=document.createElement('div');h.innerHTML=`<h3>교환 장부 · ${trI()}/8</h3><div class="gls"><p class="c">▸ ${T[0]}: ${T[1]}</p></div>`;g.appendChild(h)}}
// ===== 막혔을 때: 같은 할 일에서 오래 머물면 곁에 있는 동료가 원리만 귀띔한다 =====
const HNT={'1-1':{pl1:['바닥에 눌린 자국이 있어. 무거운 걸 올려 두던 자리 같은데.','돌은 앞에 서면 잡을 수 있어. 밀어도 되고 당겨도 돼.'],'@deck':'문이 열린 쪽에서 바람이 들어와.'},'1-2':{lev1:['북쪽 문 어디에도 손잡이가 없네. 다른 데 있나 봐.','개울에는 나무다리가 있었어. 손잡이는 야영지 쪽이야.'],$foxin:'할머니 댁 북쪽 문이 열렸을 거야.'},'1-3':{song:['그 노래, 자꾸 귀에 맴돌아. 둘이서, 셋이서….','북 치는 순서는 도적단 노래에 들어 있어. 표지판을 읽어 봐.']},
 '1-3a':{sung:['버섯이 빛나는 차례가 노래랑 똑같아.','빛난 버섯을 같은 순서로 밟는 거야. 소리로 외우면 쉬워.'],'g1&g2&g3':['물이 빠지면 바닥에서 돌이 나와. 물이 차면 뜨는 것도 있고.','물을 채우면 뗏목, 물을 빼면 징검돌로 건너는 거야.']},'1-4':{fire3:['저쪽 화로는 아직 타고 있어. 나눠 쓰면 좋을 텐데.','불은 화로째 들고 갈 수 있어. 구르면 떨어뜨리니까 조심해.'],'n1&n2&n3':['돌 셋이 서로 길을 막고 있네.','먼저 옮긴 돌이 길을 막을 때도 있어. 순서를 바꿔 보자.']},'1-5':{'ra&rb':['뿌리가 불 쪽을 자꾸 피해.','화로의 불을 들고 가서 옮겨 붙이자. 짧은 길부터.']},
 '2-1':{m1:['빛이 벽에 그냥 부딪히고 있어. 누가 꺾어 주면 좋겠는데.','거울을 돌리면 빛이 직각으로 꺾여. 수정에서부터 거꾸로 따라가 봐.']},'2-1a':{see:['셋 다 똑같이 생겼는데, 뭔가 하나 모자란 애들이 있어.','진짜는 그림자가 있어. 발밑을 봐.'],bm:['물에 비친 모습이 위랑 다른 데가 있어.','물에 안 비치는 바위는 가짜야. 그냥 걸어서 지나가 보자.']},'2-2':{b1:['거울이 둘이네. 하나만 돌려서는 모자란가 봐.','거울 둘을 따로따로 돌려 봐. 첫 번째부터.'],b2:['지름길로 보내면 꼭 벽에 막히네.','네 모퉁이만 돌리면 돼. 가운데는 장식이래.']},'2-3a':{wz:['저 녀석, 입에 들어온 건 뭐든 삼키나 봐.','꿀꺽이는 폭탄을 간식인 줄 알아. 입을 벌렸을 때 던져.']},'2-4a':{'k1&k2&k3&k4&k5':['고양이가 나를 보면 꼭 반대쪽으로 가네.','울타리 맞은편에 서서 다가가 봐. 다리가 끊겼으면 남쪽 손잡이를 당기고.'],c1:['고양이는 발소리가 나는 쪽을 등지고 달아나네.','구멍 맞은편에 서서 천천히 다가가면 돼.']},'2-3':{s1:['밤이 되니까 빛이 다른 데를 비춰.','밤낮이 바뀌면 빛의 방향도 달라져.'],s2:'첫 번째보다 거울이 하나 더 필요해.'},
 '3-2':{p1:['돌이 멈춘 자리는 늘 뭔가에 부딪힌 자리야.','얼음 위의 돌은 부딪칠 때까지 미끄러져. 어디서 부딪칠지부터 보자.'],p2:['발판 뒤에 아무것도 없으면 돌이 그냥 지나가 버려.','멈춰 줄 돌을 먼저 세워 두면 돼.'],momgo:['벽 가까이 화로가 있던데. 괜히 둔 건 아니겠지.','얼음벽은 불에 약해. 화로를 들고 가 보자.']},'3-3':{'dv_car&dv_fis&dv_pen&dv_bea&dv_hus':'주소는 지워졌어도 냄새랑 소리는 남아 있어. 사람들 말을 다시 들어 봐.'},'3-4a':{'l1&l2&l3':['경비원이 상자는 쳐다보지도 않네.','상자를 쓰고 있을 때는 가만히 있으면 상자야.']},'3-5':{day:['서랍마다 하루의 때가 적혀 있어.','아침, 점심, 저녁, 밤. 하루가 흘러가는 순서대로.']},
 '4-1':{'f1&f2&f3':['저 푸른 불만 혼자 살아남았어.','파란 불을 옮겨 붙이는 거야. 가운데 화로에서.']},'4-2':{lv:['종이 울리기 전이랑 뒤랑, 서고가 어딘가 달라.','종을 치면 없던 다리가 생기고, 있던 다리가 사라져.'],pp:['옛날 서고에는 이 길이 있었을까?','지금 길이 막혔으면 옛날로 돌아가서 밀어 보자.'],s6:['한번 쓴 낱말도 다시 집어 들 수 있네.','벽난로에 쓴 “불”을 도로 가져와서 문에 놓아 보자.']},'4-1a':{r1:'센 벨트는 구르기로 건너면 덜 밀려.','pa&pb':['벨트 위에 놓으면 저 혼자 굴러가네.','벨트 위의 돌은 저절로 굴러가. 어디에 내려놓느냐가 중요해.']},'4-2a':{t1:['셋 다 박자가 다른데, 어쩌다 한 번 딱 맞네.','다리 셋이 다 나온 순간에 손잡이를 당기는 거야.'],t3:'다리가 깜빡이면 곧 사라져. 켜질 때 출발하자.'},'4-2b':{c1:['길이 하나뿐인 별이 있어.','막다른 별에서 시작하거나 끝내야 해.'],'c2&c3':'갈림길이 셋인 별은 나중에 지나자.'},
 '1-D':{'pa&pb':['돌이 하나 어중간하게 서 있으면 다른 돌이 못 지나가.','위로 하나, 왼쪽으로 하나. 위로 갈 돌을 끝까지 밀어 두고.']},'2-D':{l1:['빛이 돌에 막혔어.','돌이 빛을 막고 있으면 위에서 아래로 밀어 치우자.'],sc:'다리는 셋이 번갈아 나와. 가운데 땅에서 한 번 쉬어.'},'3-D':{ip:['돌 하나로는 멈춰 줄 게 없네.','위쪽 돌을 먼저 내려보내. 그 돌이 다음 돌을 세워 줄 거야.']},'4-D':{sp:['한쪽 끝에서 다른 쪽 끝까지, 빠뜨리는 약속이 없게.','지그재그로 이어 봐. 갈 수 있는 별은 점선으로 보여.']}};
{const u0=update;let g0='',t0=0,sh=0;update=function(dt){u0(dt);if(!G.stage||G.mode!='play'||G.scr||G.fight||G.auto)return;const l=GOAL[G.stage.id];if(!l)return;const c=(l.find(g=>!gDone(g[0]))||[])[0]||'';const k=G.stage.id+c;if(k!=g0){g0=k;t0=0;sh=0;return}t0+=dt;const h=HNT[G.stage.id]&&HNT[G.stage.id][c];if(!h)return;const H=Array.isArray(h)?h:[h,h],T=Array.isArray(h)?[45,110,230]:[95,210,1e9];
 if(sh<3&&t0>T[sh]){const m=H[Math.min(sh,1)];sh++;const a=G.party.find(p=>p!==L()&&!p.dead);toast((a?a.H.n+': ':'')+m);sfx('talk')}}}

// ===== 하람의 비밀 사서함: 새 도구를 들고 옛 동네로 돌아가야 열리는 방 셋. 두 번째 하람이 남긴 쪽지가 있다 =====
Object.assign(MEMO,{
 m26:{n:'두 번째 하람의 쪽지 1',w:'1-1',t:'“도장 기계가 나더러 두 번째라고 했다. 고장이라고 웃어 넘겼는데, 서랍에서 내 글씨로 된 수첩이 나왔다. 나는 이 수첩을 쓴 적이 없다.”'},
 m27:{n:'두 번째 하람의 쪽지 2',w:'1-3',t:'“백설에게 물었다. 내가 또 잊으면 어떡하지. 백설이 그랬다. 그러면 내가 또 처음 인사하지. 그 말을 적어 둔다. 잊을 테니까.”'},
 m28:{n:'두 번째 하람의 쪽지 3',w:'1-4',t:'“세 번째 나에게. 혼자 들지 마. 나는 끝까지 혼자 들었어. 이걸 읽고 있다면, 옆에 누가 있는지 먼저 세어 봐.”'}});
const BOX3=['m26','m27','m28'],boxN=()=>BOX3.filter(k=>(SAVE.mm||{})[k]).length;
const boxTalk=()=>function*(){if(boxN()>=3&&!SAVE.f.box3){yield say('haram','쪽지가 세 장. 전부 내 글씨인데, 전부 처음 읽어.');yield say('danpung','옆에 누가 있는지 세어 보라잖아. 하나.');yield say('haram','…하나?');yield say('danpung','나. 나머지는 돌아가서 세자. 많아서 여기 다 못 와.');yield doit(()=>{SAVE.f.box3=1;SAVE.gem+=200;save();got([['i_gem','보석 200'],['i_letter','비밀 사서함 세 칸을 모두 열었다']])})}else if(boxN()<3)yield say('haram',['','내 글씨다. 사서함이 셋이라고 적혀 있어. 폭탄이랑 갈고리로 갈 수 있는 곳에.','두 장째. 이제 한 칸 남았어.'][boxN()]||'내 글씨야.')};
// ---------- 1-1 지하 우편실: 폭탄으로 금 간 벽을 열고, 돌 두 개로 발판 셋을 차례로 누른다 ----------
more('1-1','hall',A=>{A.r(11,4,2,4,'o').e('crack',11,7).e('crack',12,7).e('warp',11,4,{to:'cell',tx:11,ty:17,sty:'star'}).e('sign',10,8,{txt:'벽에서 바람이 샌다. 보수 신청은 삼 년 전에 접수됨. 담당자: 하람.'})});
room('1-1','cell',{name:'잊힌 지하 우편실',theme:'archive',music:'roots',w:24,h:22,make(A){A.o(11.5,10.5,8.2,6.6,'l',.08).r(10,15,3,4,'l');
 A.e('warp',11,18,{to:'hall',tx:11,ty:10,sty:'star'}).e('bookshelf',5,6).e('bookshelf',17,6).e('cabinet',8,4).e('cabinet',14,4).e('candle',4,10).e('candle',19,10).e('parcels',6,14).e('crates',16,14).e('sign',9,15,{txt:'편지함 규칙. 무거운 것 둘, 가벼운 것 하나. 가벼운 것은 사람이 해도 됨.'});
 A.e('block',8,10).e('block',15,10).e('plate',8,7,{set:'pa',who:'block'}).e('plate',15,7,{set:'pb',who:'block'}).e('plate',11,12,{set:'pc'});RST(A,5,12);
 A.e('chest',11,5,{big:1,need:'cx',loot:{gold:400,gem:60}}).e('memo',12,8,{id:'m26',f:'cx'}).e('star',18,13).e('stamp',5,8);coins(A,[[7,12],[14,12],[11,8],[17,9]]);
 en(A,'blob',[[9,7],[14,8]],{g:'cl'});A.on=[['pa&pb&pc',function*(){yield setC('cx');yield snd('open');yield say('haram','가벼운 사람 하나, 통과.')}]]}});
// ---------- 1-3 도적단 금고: 갈고리로 울타리를 넘어 별자리를 한 번에 잇는다 ----------
more('1-3','camp',A=>{A.o(16.5,6.5,3.4,2.4,'g',.05).e('hook',16,8,{lx:0,ly:-1.6}).e('warp',18,6,{to:'safe',tx:12,ty:18,sty:'star'}).e('sign',19,12,{txt:'담장 너머는 도적단 금고. 사다리는 대장이 잃어버렸음. 아무도 못 들어감. 대장도.'}).e('bigpot',32,2).e('crates',40,6)});
room('1-3','safe',{name:'아무도 못 여는 금고',theme:'cave',music:'camp',w:26,h:23,make(A){A.o(12.5,11,9,7.2,'c',.08).r(11,16,3,4,'c');
 A.e('warp',12,19,{to:'camp',tx:16,ty:7,sty:'star'}).e('crates',5,7).e('barrel',19,6).e('sackL',6,15).e('totem',4,11).e('totem',21,11).e('xtal',18,15).e('sign',9,16,{txt:'비밀번호: 별을 한 번씩만 밟아 전부 잇기. (까먹지 말 것. 까먹음.)'});
 A.es('spad',[[8,9],[10,9],[12,9],[14,9],[16,9],[8,11],[12,11],[16,11],[8,13],[10,13],[12,13],[14,13],[16,13]].map((q,i)=>[...q,{id:i+1}]),{g:'sf'});
 A.e('chest',12,5,{big:1,need:'sf',loot:{gold:520,gem:60}}).e('memo',14,6,{id:'m27',f:'sf'}).e('star',20,9).e('stamp',5,9);coins(A,[[10,15],[18,12],[7,7],[17,7]]);
 A.on=[['sf',function*(){yield snd('open');yield say('danpung','열렸다! 송이 아저씨도 삼 년 동안 못 연 금고를!');yield say('haram','안에… 도적단 물건이 아니라 내 쪽지가 있어.')}]]}});
// ---------- 1-5 부엉이 관측실: 갈고리로 난간을 넘어, 햇빛 하나로 과녁 둘을 켠다 ----------
more('1-4','ruin',A=>{A.o(31,3.5,3.2,2.4,'s',.05).e('hook',28,3,{lx:1.6,ly:0}).e('warp',32,3,{to:'obsr',tx:12,ty:20,sty:'star'}).e('sign',21,1,{txt:'난간 너머 관측실. 다리는 삼백 년 전에 졸다가 무너뜨렸음. 미안. — 시험관'})});
room('1-4','obsr',{name:'부엉이 관측실',theme:'ruins',music:'ruins',w:26,h:25,make(A){A.o(12.5,11.5,10.6,8.4,'s',.04).r(11,18,3,4,'s');
 A.e('warp',12,21,{to:'ruin',tx:31,ty:4,sty:'star'}).e('owl',8,5).e('owl',16,5).e('pillar',6,12).e('stlant',9,18).e('stlant',15,18).e('books',5,14).e('sign',9,17,{txt:'빛은 하나, 과녁은 둘. 욕심내지 말고 차례로.'});
 A.e('sun',4,9,{dir:[1,0]}).e('mirror',19,9,{rot:0}).e('sunT',19,6,{set:'b1'}).e('mirror',19,15,{rot:0}).e('block',12,15).e('sunT',6,15,{set:'b2'});RST(A,16,18);
 A.e('chest',12,5,{big:1,need:'b1&b2',loot:{gem:90,item:'clover'}}).e('memo',14,7,{id:'m28',f:'b1&b2'}).e('star',21,12).e('stamp',4,12);coins(A,[[9,12],[15,12],[12,8],[17,17]]);
 en(A,'moth',[[10,11],[15,10]],{g:'ob'});A.on=[['b1&b2',function*(){yield snd('open');yield say('mio','아, 별자리다. 낮에도 떠 있었네. 안 보였을 뿐이지.')}]]}});
for(const[id,ar,m]of[['1-1','cell','m26'],['1-3','safe','m27'],['1-4','obsr','m28']])STG[id].areas[ar].on.push(['got_'+m,boxTalk()]);
{const g0=getMemo;getMemo=function(id){const n=!(SAVE.mm&&SAVE.mm[id]);g0(id);if(n&&BOX3.includes(id))setF('got_'+id)}}
// ---------- 마지막 이야기 뒤: 1-1 접수대의 어느 아침 ----------
const epiOn=()=>!!SAVE.cl['4-4']&&!SAVE.f.epi;
{const A=STG['1-1'].areas.hall,g=A.ents.find(e=>e.k=='npc'&&e.s=='haru');if(g){const t0=g.talk,m0=g.mark;g.mark=()=>epiOn()?'!':typeof m0=='function'?m0():m0||null;g.talk=function(){if(!epiOn())return typeof t0=='function'?t0.apply(this,arguments):talkL(this,t0);return(function*(){yield mus('haru');yield doit(()=>{NAME.haru0=NAME.haru;NAME.haru='하루'});
 yield say('haru','아, 잠깐만요! 말하지 마세요. 제가 맞혀 볼게요.');yield say('haram','…네?');yield say('haru','하람 씨죠?');yield emo('haram','!');yield say('haram','기억나요?!');yield say('haru','아니요. 하나도요.');
 yield say('haru','대신 적어 뒀어요. 여기요. “내일 목도리 두른 사람이 오면 내가 먼저 인사할 것. 그 사람은 매일 먼저 하니까.”');yield wait(.5);yield say('haram','(……누나 글씨다.)');yield say('haru','밑에 한 줄 더 있어요. “울면 휴지 줄 것.” 어머, 정말 우시네.');yield say('haram','땀이에요.');yield say('haru','눈에서요?');
 yield snd('stamp');yield say(null,'하람은 출근 도장 기계에 손을 댔다. 딸깍. “하람. 출근 4회째.”');yield say(null,'딸깍. 기계가 종이를 한 장 더 뱉었다. “하루. 출근 1회째.” 어젯밤 누군가 출근부에 이름을 다시 적어 넣었다.');
 yield say('haru','저 오늘이 첫 출근인가 봐요!');yield say('haram','축하해요. 첫날은 원래 좀 떨려요. 세 번 해 봐서 잘 알아요.');yield say('haru','그럼 잘 부탁드려요, 선배님!');yield say('haram','(누나한테 선배 소리를 들었다. 이건 평생 간다.)');
 yield doit(()=>{SAVE.f.epi=1;SAVE.gem+=300;save();got([['i_gem','보석 300'],['i_letter','하루의 첫 출근']]);sfx('star');NAME.haru=NAME.haru0});yield mus('lobby')})()}}}
{const m0=openMap;openMap=function(w){m0(w);if(!epiOn())return;const b=document.querySelector('.nd[data-s="1-1"]');if(b&&!b.querySelector('.ndx u')){const e=document.createElement('s');e.className='ndx';e.innerHTML='<u>!</u>';b.appendChild(e)}};
 const s0=stageCard;stageCard=function(s,h){s0(s,h);if(!epiOn()||s.id!='1-1'||h)return;const d=document.querySelector('.sc .rw');if(d){const e=document.createElement('p');e.className='lt1';e.textContent='접수대에서 누가 기다린다';d.after(e)}}}

// ===== 대화 연기: 말의 내용에 맞춰 뛰고, 놀라고, 고개 숙이고, 머리 위에 감정이 뜬다 =====
const ACT={l:[],e:[]};
const EMO={'!':['#ff5a3c'],'?':['#2f7ae0'],'!?':['#e0403c'],dots:['#5a6078'],tear:['#3aa0ff'],zzz:['#6a5acd'],note:['#e08a1a'],heart:['#ff4f86'],angry:['#e03030'],sweat:['#4ab8e8'],bulb:['#e8a81a']};
function actAdd(o,k,d,h=0){if(!o)return;const p=ACT.l.find(a=>a.o===o);if(p){o.z=p.z0;ACT.l.splice(ACT.l.indexOf(p),1)}ACT.l.push({o,k,d,h,t:0,z0:o.z||0,x0:o.x,y0:o.y})}
function emoAdd(o,k){if(!o||ACT.e.some(e=>e.o===o&&e.k==k&&e.t<.5))return;ACT.e=ACT.e.filter(e=>e.o!==o);ACT.e.push({o,k,t:0})}
function actTick(dt){for(const a of ACT.l){a.t+=dt;const k=Math.min(1,a.t/a.d);let z=0;if(a.k=='hop')z=Math.sin(k*Math.PI)*a.h;else if(a.k=='hop2')z=Math.abs(Math.sin(k*Math.PI*2))*a.h;else if(a.k=='laugh')z=Math.abs(Math.sin(k*Math.PI*4))*a.h;a.o.z=a.z0+z;a.o.sq_=a.k=='bow'?Math.sin(k*Math.PI)*.2:a.k=='shake'?0:0;a.o.sx_=a.k=='shake'?Math.sin(a.t*60)*3*(1-k):0;if(k>=1){a.o.z=a.z0;a.o.sq_=a.o.sx_=0;a.dead=1}}ACT.l=ACT.l.filter(a=>!a.dead);for(const e of ACT.e)e.t+=dt;ACT.e=ACT.e.filter(e=>e.t<1.7&&!e.o.gone)}
const joy=/됐다|열렸다|찾았다|성공|해냈|만세|완벽|이겼|최고|신난/,sad=/훌쩍|흑흑|엉엉|눈물|울었|서러/,slp=/하암|졸려|졸린|자고 싶|잘래|음냐|베개|낮잠/,lol=/하하|히히|헤헤|푸하|킥킥|크크/,sorry=/미안|죄송|잘못했/,thkW=/고마|감사합|고맙/,mad=/시끄럽|이놈|감히|네 이|닥쳐|도둑|용서 못|건더기다/,love=/예쁘|사랑|귀여|좋아해/,idea=/알겠다|그거야|그러면|그럼 |생각났|이거야|바로 이거/,uneasy=/어쩌|큰일|무서|안 돼|망했|아니에요|그게 아니|모르겠/;
function actOn(o,t,w){const n=t.length,L0=G.party.filter(p=>!p.dead);
 if(!w){if(/쾅|쿵|와르르|폭발|무너/.test(t)){shake(12);sfx('heavy')}else if(/뎅|종소리/.test(t)){sfx('bell');shake(4)}else if(/딸깍|찰칵|째깍/.test(t))sfx('plate');else if(/번쩍/.test(t))G.flash=.18;return}
 if(!o)return;const [X,Y]=wx(o);
 // 듣는 사람은 말하는 사람을 바라보고, 말하는 사람은 가장 가까운 사람을 바라본다
 for(const p of L0)if(p!==o&&!p.sm&&dist(p.x,p.y,X,Y)<7)faceTo(p,X-p.x,Y-p.y);
 for(const e of G.ents)if(e.k=='npc'&&e!==o&&!e.gone&&!e.hide&&!e.pr&&!e.ns&&dist(e.x+.5,e.y+.5,X,Y)<4.5)e.flip=(X-e.x-.5)-(Y-e.y-.5)<0;
 let b=null,bd=5;for(const p of L0){if(p===o)continue;const d=dist(p.x,p.y,X,Y);if(d<bd){bd=d;b=p}}if(b&&!o.sm&&!o.pr){if(o.hero&&o.st){faceTo(o,b.x-o.x,b.y-o.y);o.back=false}else if(o.k=='npc')o.flip=(b.x-X)-(b.y-Y)<0}
 if(o.st)o.back=false;const hero=!!o.st,P=(f,d)=>{if(hero){o.pose=d;o.pf=f}},q=t.replace(/[“”"()]/g,'');
 if(/\?!|!\?/.test(t)){emoAdd(o,'!?');actAdd(o,'hop',.32,.42);P(7,.4);sfx('alert',.2);const r=L0.find(p=>p!==o&&p!==L());if(r&&Math.random()<.5)G.tasks.push({t:.22,fn:()=>actAdd(r,'hop',.26,.2)})}
 else if(sad.test(t)){emoAdd(o,'tear');actAdd(o,'bow',.9)}
 else if(slp.test(t)&&n<60){emoAdd(o,'zzz');actAdd(o,'bow',1.2)}
 else if(lol.test(t)){emoAdd(o,'note');actAdd(o,'laugh',.8,.14);P(3,.8)}
 else if(joy.test(t)&&t.includes('!')){emoAdd(o,'note');actAdd(o,'hop2',.6,.36);P(3,.6)}
 else if(sorry.test(t)){emoAdd(o,'sweat');actAdd(o,'bow',.8)}
 else if(thkW.test(t)){actAdd(o,'bow',.7);if(/!/.test(t))emoAdd(o,'heart')}
 else if(mad.test(t)&&t.includes('!')){emoAdd(o,'angry');actAdd(o,'shake',.45);shake(3)}
 else if(/^…+[.!?]?$/.test(q)||q.startsWith('……')){emoAdd(o,'dots');if(n<8)actAdd(o,'bow',1)}
 else if(/!$/.test(q)&&n<=14){emoAdd(o,'!');actAdd(o,'hop',.3,.4)}
 else if(love.test(t))emoAdd(o,'heart');
 else if(idea.test(t)&&n<48){emoAdd(o,'bulb');actAdd(o,'hop',.24,.18)}
 else if(uneasy.test(t)&&n<48){emoAdd(o,'sweat');actAdd(o,'shake',.3)}
 else if(/\?$/.test(q)&&n<=26)emoAdd(o,'?');
 else if(q.startsWith('…'))emoAdd(o,'dots');
 else actAdd(o,/!/.test(t)?'hop2':'hop',/!/.test(t)?.42:.2,/!/.test(t)?.2:.09)}
{const b0=bubble;bubble=function(w,t,opts){const B=b0(w,t,opts),u0=B.up;let on=0;return{up(dt){const r=u0.call(B,dt);if(!on){on=1;const el=$('bub'),q=t.replace(/<[^>]*>/g,'');const sh=w&&/!/.test(t)&&q.length<=16||/\?!/.test(t),ws=/^\(?\(소곤/.test(q)||/^\(.*\)$/.test(q);el.classList.toggle('shout',!!sh);el.classList.toggle('whis',!!ws);const f=$('bubF');f.classList.remove('fj','fs','fd');void f.offsetWidth;f.classList.add(sh?'fs':/^…/.test(q)?'fd':'fj');if(!AUT()&&G.mode=='play')try{actOn(G.bub&&G.bub.ob,q,w)}catch(e){console.error('연기',e)}}return r}}};
 const u1=update;update=function(dt){u1(dt);if(ACT.l.length||ACT.e.length)actTick(dt)};
 const e0=enterArea;enterArea=function(...a){for(const q of ACT.l)q.o.z=q.z0;ACT.l=[];ACT.e=[];return e0(...a)};
 const r0=render;render=function(){r0();if(!ACT.e.length||!MAP)return;const x=X;x.setTransform(Q,0,0,Q,0,0);for(const e of ACT.e){const o=e.o,[a,b]=wx(o),SX=isoX(a,b)+G.ox,SY=isoY(a,b)+G.oy-(o.z||0)*ZPX-(o.bs||o.M&&o.M.boss&&!o.M.hs?168:104);const k=e.t<.14?e.t/.14*1.15:e.t<.22?1.15-(e.t-.14)/.08*.15:1,al=e.t>1.45?(1.7-e.t)/.25:1;x.save();x.globalAlpha=al;x.translate(SX+(o.bs||o.M&&o.M.boss&&!o.M.hs?74:47),SY+42+Math.sin(e.t*7)*2);x.scale(k*1.12,k*1.12);emoDraw(x,e.k,e.t);x.restore()}};
 // 고개 숙이기·떨기는 그릴 때만 반영한다
 const s0=spr;spr=function(x,n,f,X,Y,fl,o){const A=spr.a;if(A){o=Object.assign({},o,{qy:(o&&o.qy||1)*(1-(A.sq_||0)),qx:(o&&o.qx||1)*(1+(A.sq_||0)*.5)});X+=A.sx_||0}return s0(x,n,f,X,Y,fl,o)};
 const h0=heroDraw;heroDraw=function(x,u,P){spr.a=u.sq_||u.sx_?u:null;h0(x,u,P);spr.a=null};
 const n0=entDraw;entDraw=function(x,e,P,vis,add){return n0(x,e,P,vis,e.k=='npc'&&(e.sq_||e.sx_)?(k,f)=>add(k,()=>{spr.a=e;f();spr.a=null}):add)}}
function emoDraw(x,k,t){const c=EMO[k][0];x.fillStyle='#fffaf0';x.strokeStyle='#3a2a48';x.lineWidth=3.5;x.beginPath();x.roundRect(-24,-46,48,42,14);x.moveTo(-12,-5);x.lineTo(-19,9);x.lineTo(1,-5);x.fill();x.stroke();x.beginPath();x.fillRect(-13,-11,14,7);x.fillStyle=c;x.strokeStyle=c;x.textAlign='center';x.lineCap='round';
 if(k=='dots'){const n=Math.min(3,1+Math.floor(t*4));for(let i=0;i<n;i++){x.beginPath();x.arc(-12+i*12,-25,4.2,0,7);x.fill()}}
 else if(k=='tear'||k=='sweat'){for(const[a,b,s]of k=='tear'?[[-8,-27,1],[8,-22,1]]:[[0,-26,1.25]]){x.beginPath();x.moveTo(a,b-12*s);x.quadraticCurveTo(a+9*s,b+1,a,b+7*s);x.quadraticCurveTo(a-9*s,b+1,a,b-12*s);x.fill()}}
 else if(k=='heart'){const s=1+.1*Math.sin(t*12);x.save();x.translate(0,-24);x.scale(s,s);x.beginPath();x.moveTo(0,11);x.bezierCurveTo(-22,-3,-11,-17,0,-6);x.bezierCurveTo(11,-17,22,-3,0,11);x.fill();x.restore()}
 else if(k=='angry'){x.lineWidth=4.5;for(let i=0;i<4;i++){x.save();x.translate(0,-25);x.rotate(i*1.571+.2);x.beginPath();x.moveTo(4,-12);x.quadraticCurveTo(4,-4,12,-4);x.stroke();x.restore()}}
 else if(k=='note'){x.lineWidth=4;x.beginPath();x.ellipse(-6,-17,6,4.6,-.4,0,7);x.fill();x.beginPath();x.moveTo(-.5,-18);x.lineTo(-.5,-37);x.quadraticCurveTo(9,-34,9,-26);x.stroke()}
 else if(k=='bulb'){x.beginPath();x.arc(0,-28,9.5,0,7);x.fill();x.fillStyle='#7a6a50';x.fillRect(-4.5,-18,9,6);x.lineWidth=3;for(let i=0;i<5;i++){const a=-2.6+i*.52;x.beginPath();x.moveTo(Math.cos(a)*13,-28+Math.sin(a)*13);x.lineTo(Math.cos(a)*17,-28+Math.sin(a)*17);x.stroke()}}
 else{x.font=(k=='zzz'?25:34)+'px GF,sans-serif';x.fillText(k=='zzz'?'Zz':k,0,k=='zzz'?-16:-13)}}

// ===== 중간 우두머리의 고유 기술 =====
{const P0=PAT_;const AB=['가','나','다'];
 PAT_=function(n,f,u){const at=(p,t)=>{if(p.t>=t&&!(p.m=p.m||{})[t]){p.m[t]=1;return true}return false},dm=f.at;
  // 받아쓰기: 부르는 글자가 적힌 자리로 뛰어가야 안전하다
  if(n=='quiz'){const N=f.rage?3:2;return{t:0,d:N*2.35+.4,k:0,up(p){f.fr=(p.t%2.35)<1.7?2:3;for(let i=0;i<N;i++)if(at(p,.05+i*2.35)){const h=L(),b=rnd(6.283),Z=[];for(let j=0;j<3;j++)for(let r=2.7;r>.6;r-=.3){const x=h.x+Math.cos(b+j*2.094)*r,y=h.y+Math.sin(b+j*2.094)*r;if(!blk(x,y)){Z.push([x,y,AB[j]]);break}}if(!Z.length)return;const s=pick(Z);pop(f.x,f.y,`“${s[2]}” 자리로!`,'#ffe27a',44,2.4);sfx('alert');tele({sh:'quiz',x:h.x,y:h.y,r:7,z:Z,s,d:1.8,dmg:0,by:f,cb:t=>{shake(9);sfx('heavy');for(const q of Z)fx('quake',q[0],q[1],{s:q===s?120:280,d:.4});const v=L();if(!v.dead&&dist(v.x,v.y,s[0],s[1])>1.25)hurtHero(v,dm*.95,f.x,f.y);else{pop(v.x,v.y,'정답!','#8dffa8',36,1.5);sfx('star');v.skcd=Math.max(0,v.skcd-2);f.ail=(f.ail||0)+30}}})}}}}
  // 재채기: 빨아들인 뒤 내뿜고, 한동안 훌쩍인다
  if(n=='sneeze')return{t:0,d:3.9,k:0,up(p,dt){f.fr=p.t<1.7?2:p.t<2.2?3:0;if(at(p,.001)){pop(f.x,f.y,'에… 에…','#ffe9b0',36,2.2);sfx('leap')}if(p.t<1.6){for(const q of G.party)if(!q.dead&&q.dash<=0){const d=dist(q.x,q.y,f.x,f.y)||1;if(d>1.6)mv(q,(f.x-q.x)/d*2.3*dt,(f.y-q.y)/d*2.3*dt)}const a=rnd(6.3);part(f.x+Math.cos(a)*3.4,f.y+Math.sin(a)*3.4,.5,['#ffe9b0','#e0a850'],1,.4,7,0,.6)}
    if(at(p,.55)){const h=L();p.a=Math.atan2(h.y-f.y,h.x-f.x);faceTo(f,h.x-f.x,h.y-f.y);tele({sh:'cone',x:f.x,y:f.y,an:p.a,wd:.7,r:6.8,d:1.15,dmg:dm*1.3,by:f,cb:()=>{pop(f.x,f.y,'엣취!!','#ffe27a',56,2.2);sfx('boom');shake(18);G.flash=.1;for(let i=0;i<26;i++){const a=p.a+rnd(-.6,.6),v=rnd(1,6);part(f.x+Math.cos(a)*v,f.y+Math.sin(a)*v,.4,['#ffe9b0','#e0a850','#fff'],2,2.6,9)}}})}
    if(at(p,2.2)){f.stun=Math.max(f.stun,2.4);p.t=99;pop(f.x,f.y,'훌쩍…','#9fd8ff',30,2.2);openChain(f,'stun')}}};
  return P0(n,f,u)};
 const i0=inTele;inTele=function(t,x,y,r){return t.sh=='quiz'?dist(x,y,t.s[0],t.s[1])>1.25&&false:i0(t,x,y,r)};
 const d0=drawTele;drawTele=function(x,t,P){if(t.sh!='quiz')return d0(x,t,P);const k=clamp(t.t/t.d,0,1);for(const q of t.z){const[X,Y]=P(q[0],q[1]);x.save();x.fillStyle=`rgba(20,16,50,${.35+.2*k})`;x.strokeStyle='#ffe27a';x.lineWidth=4;x.beginPath();x.ellipse(X,Y,58,30,0,0,7);x.fill();x.stroke();x.restore();popText(x,q[2],X,Y+17,46,'#fff6d8')}popText(x,`“${t.s[2]}” 자리로!`,VW/2,VH*.27,52,'#ffe27a');const[A,B]=P(t.x,t.y);x.save();x.globalAlpha=.1+.16*k;x.fillStyle='#ff3020';x.beginPath();x.ellipse(A,B,560,300,0,0,7);x.fill();x.restore()}}
MON.owlk.pat.push('quiz','quiz');MON.bookk.pat.push('quiz','quiz');MON.potk.pat.push('sneeze','sneeze');MON.clickq.pat.push('slide','slide');MON.kwang.pat.push('stampf','stampf');MON.thornq.pat.push('rally','rally');MON.bigft.pat.push('leap');
RALLY.thornq={n:1,k:'i_letter',t:'퉤!',c:'150,230,120'};
Object.assign(BSG,{owlk:'quiz',bookk:'quiz',potk:'sneeze',clickq:'slide',kwang:'stampf'});

// ===== 마무리 다듬기 =====
// 1) 마지막 국면: 보스마다 싸움터의 규칙이 하나씩 달라진다
const LST={songi:['송이가 솥뚜껑을 마구 던진다! 그림자를 피하자.',2.3],deer:['숲 전체가 사슴 편을 든다! 뿌리가 길을 가른다.',3],sphinx:['시계가 거꾸로 돈다! 모래가 둘레를 조여 온다.',5.5],baekf:['눈보라 속 고드름! 이번에는 멈춰 서야 안전하다.',3.2],sobok:['구역 봉쇄! 도장 찍힌 구역을 벗어나자.',3.4],eoje:['어제가 둘로 갈라진다! 그림자가 등 뒤에서 벤다.',3],unread:['읽지 못한 문장이 화면을 가로지른다!',2.8]};
{const free=(x,y)=>!blk(x,y);const AMB={
 songi(f,h,dm){for(let i=0;i<4;i++){const x=i?h.x+rnd(-4,4):h.x+h.dx*.8,y=i?h.y+rnd(-4,4):h.y+h.dy*.8;if(free(x,y))tele({sh:'circ',x,y,r:1.05,d:1.15+i*.14,dmg:dm*.55,by:f,cb:()=>{fx('quake',x,y,{s:190,d:.35});sfx('heavy',.4)}})}},
 deer(f,h,dm){const a=rnd(6.28);for(const s of[0,1.35]){const an=a+s;tele({sh:'line',x:h.x-Math.cos(an)*5,y:h.y-Math.sin(an)*5,an,r:10,wd:.5,d:1.25,dmg:dm*.6,by:f,cb:()=>{for(let i=-4;i<=4;i++)part(h.x+Math.cos(an)*i,h.y+Math.sin(an)*i,.2,['#8dff9a','#5a8a3a'],3,1.6,7);shake(5);sfx('boom',.35)}})}},
 sphinx(f,h,dm){tele({sh:'ringT',x:f.x,y:f.y,r:9,r1:4.4,d:2.1,dmg:dm*.45,by:f,cb:()=>{fx('quake',f.x,f.y,{s:760,d:.5});shake(7)}})},
 baekf(f,h,dm){const o=rnd(6.28);for(let i=0;i<6;i++){const x=h.x+Math.cos(o+i*1.047)*1.75,y=h.y+Math.sin(o+i*1.047)*1.75;if(free(x,y))tele({sh:'circ',x,y,r:.82,d:1.15,dmg:dm*.6,by:f,cb:()=>{part(x,y,1,['#cfeaff','#fff'],8,2,7);fx('quake',x,y,{s:150,d:.3})}})}},
 sobok(f,h,dm){const qx=h.x<f.x?-1:1,qy=h.y<f.y?-1:1;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=f.x+qx*(1.8+i*2.4),y=f.y+qy*(1.8+j*2.4);if(free(x,y))tele({sh:'circ',x,y,r:1.35,d:1.5,dmg:dm*.6,by:f,cb:()=>{fx('quake',x,y,{s:240,d:.35});sfx('heavy',.4);shake(5)}})}},
 eoje(f,h,dm){const x=h.x*2-f.x,y=h.y*2-f.y,an=Math.atan2(h.y-y,h.x-x),l=Math.min(9,dist(x,y,h.x,h.y)+3);G.fx.push({n:'ghost',u:f.fs||f.s,f:5,fl:!f.flip,x,y,t:-.2,d:1.4});tele({sh:'line',x,y,an,r:l,wd:.55,d:1.1,dmg:dm*.65,by:f,cb:()=>{fx('ink',h.x,h.y,{s:240,d:.35});sfx('sk_shadow',.5)}})},
 unread(f,h,dm){const an=pick([0,.785,1.571,2.356]),px=-Math.sin(an),py=Math.cos(an);for(let i=-1;i<=1;i++){const x=h.x+px*i*2.7-Math.cos(an)*7,y=h.y+py*i*2.7-Math.sin(an)*7;tele({sh:'line',x,y,an,r:14,wd:.62,d:1.35,dmg:dm*.6,by:f,cb:i?null:()=>{shake(6);sfx('boom',.35)}})}}};
 const b0=bossAI;bossAI=function(f,u,d,dt){b0(f,u,d,dt);const A=AMB[f.e.t];if(!f.last||!A||f.dead||f.stun>0||f.chainT>0)return;f.amb=(f.amb===undefined?1.6:f.amb)-dt;if(f.amb<=0){f.amb=LST[f.e.t][1];const h=L();if(!h.dead)A(f,h,f.at)}}}
// 2) 싸우는 동안에는 임무 글과 지도를 흐리게 해 시선을 모은다
{const h0=hudTick;let c=0,v=-1;hudTick=function(){h0();if(++c%12)return;const u=L();const n=u&&G.mode=='play'&&!G.scr&&G.foes.some(f=>!f.dead&&!f.gone&&f.aggro&&!f.e.passive&&dist(f.x,f.y,u.x,u.y)<9)?1:0;if(n!=v){v=n;document.body.classList.toggle('fgt',!!n)}}}
// 3) 경비원이 얼마나 알아챘는지 머리 위 눈금으로 보여 준다
function guardBar(x,P){for(const e of G.ents){if(e.k!='guard'||!(e.al>.02)||e.gx===undefined)continue;const[X,Y]=P(e.gx,e.gy),y=Y-118,k=clamp(e.al,0,1),W=74;x.save();x.fillStyle='#0b1030d8';x.strokeStyle='#fff6d8';x.lineWidth=3;x.beginPath();x.roundRect(X-W/2,y,W,15,7);x.fill();x.stroke();x.fillStyle=k>.65?'#ff4a3a':'#ffc83a';x.beginPath();x.roundRect(X-W/2+3,y+3,(W-6)*k,9,4);x.fill();x.restore()}}
{const r0=render;render=function(){r0();if(!MAP||!G.ents||G.scr||!G.ents.some(e=>e.k=='guard'&&e.al>.02))return;const x=X;x.save();x.setTransform(Q,0,0,Q,0,0);guardBar(x,(a,b)=>[isoX(a,b)+G.ox,isoY(a,b)+G.oy]);x.restore()}}
MON.sphinx.hp=Math.round(MON.sphinx.hp*.86);MON.sphinx.atk=Math.round(MON.sphinx.atk*.92);

// 한꺼번에 뜨는 우두머리의 둥근 위험 범위는 다섯 개까지
{const p0=G.tele.push;const cap=t=>t.by&&t.by.M&&t.by.M.boss&&t.sh=='circ'&&!t.stp&&G.tele.filter(q=>q.by===t.by&&q.sh=='circ').length>=5;const wrap=()=>{const a=G.tele;if(a._c)return;a._c=1;a.push=function(t){return cap(t)?a.length:Array.prototype.push.call(a,t)}};const t0=tick;tick=function(d){wrap();return t0(d)}}
// 결재 대장: 결재, 반려, 보류를 차례로 찍는다 / 백과사전: 글자판이 돈다
{const P0=PAT_;PAT_=function(n,f,u){
 if(n=='seal3'){const W=['결재!','반려!','보류!'],N=f.rage?5:3,dm=f.at;return{t:0,d:N*.62+1.5,k:0,up(p){f.fr=(p.t%.62)<.4?2:3;for(let i=0;i<N;i++){if(p.t>=.1+i*.62&&p.k==i){p.k++;const h=L(),l=Math.hypot(h.vx||0,h.vy||0),x=h.x+(h.mv?h.dx*1.5:0),y=h.y+(h.mv?h.dy*1.5:0),w=W[i%3];const X=blk(x,y)?h.x:x,Y=blk(x,y)?h.y:y;tele({sh:'circ',x:X,y:Y,r:1.7,d:.95,dmg:dm*.95,by:f,q:1,stp:1,cb:()=>{pop(X,Y,w,'#ff7a6a',44,1.6);sfx('heavy');shake(9);fx('quake',X,Y,{s:300,d:.4})}})}}if(p.k>=N&&!p.e&&p.t>N*.62+1){p.e=1;f.stun=Math.max(f.stun,1.3);pop(f.x,f.y,'도장밥이 말랐다…','#9fd8ff',26,2.3)}}}}
 const r=P0(n,f,u);if(n=='quiz'&&f.e.t=='bookk'){const u0=r.up;r.up=function(p,dt){u0(p,dt);const t=G.tele.find(q=>q.sh=='quiz');if(!t||t.t<.25||t.t>t.d-.3)return;const a=.75*dt,c=Math.cos(a),s=Math.sin(a);for(const q of t.z){const x=q[0]-t.x,y=q[1]-t.y,X=t.x+x*c-y*s,Y=t.y+x*s+y*c;q[0]=X;q[1]=Y}}}return r}}
MON.kwang.pat=MON.kwang.pat.map(k=>k=='stampf'?'seal3':k);BSG.kwang='seal3';

// ===== 장비가 모습에 나타나게: 손에 쥔 무기 =====
// META.h[시트][칸]=[손x, 손y, 각도, 길이](도트, 발밑 기준) — mkwp.py / META.w[아이콘]=[손잡이x,y(비율),각도,길이px] — mkgrip.py
const WLEN={wood:22,opener:23,crystal:25,blaze:30,frost:25,sciss:24,cres:26,sunb:27};      // 손에 쥐었을 때 길이(도트)
const WSL={crystal:'sl_i',frost:'sl_i',blaze:'sl_f',cres:'sl_i'};                          // 휘두르는 빛의 색
const wpOf=h=>{const e=SAVE&&SAVE.eq&&SAVE.eq[h],g=e&&e.w&&SAVE.gear.find(z=>z.u==e.w);return g?g.id:null};
const WT=new Map();
// 무기 그림을 각도에 맞춰 돌린 뒤 도트로 다시 찍는다(6도 단위로 한 번씩만 만든다)
function wpTile(id,ang){const a=Math.round(ang/6)*6,k=id+a;let t=WT.get(k);if(t)return t;const i=ITEM[id].i,m=META.p[i],w=META.w[i],im=IMG['p'+m[0]];if(!w||!im)return null;const L=WLEN[id]||21,N=Math.ceil(L*2.3)+2,O=4,A=mkC(N*O,N*O),x=A.getContext('2d'),s=L*O/w[3];
 x.imageSmoothingQuality='high';x.translate(N*O/2,N*O/2);x.rotate((a-w[2])*Math.PI/180);x.scale(s,s);x.drawImage(im,m[1],m[2],m[3],m[4],-w[0]*m[3],-w[1]*m[4],m[3],m[4]);
 const B=mkC(N,N),y=B.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(A,0,0,N,N);const D=y.getImageData(0,0,N,N),d=D.data;for(let q=0;q<d.length;q+=4)d[q+3]=d[q+3]>110?255:0;
 const on=new Uint8Array(N*N);for(let q=0;q<on.length;q++)on[q]=d[q*4+3]?1:0;for(let j=1;j<N-1;j++)for(let i_=1;i_<N-1;i_++){const q=j*N+i_;if(!on[q]&&(on[q-1]||on[q+1]||on[q-N]||on[q+N])){d[q*4]=28;d[q*4+1]=16;d[q*4+2]=30;d[q*4+3]=255}}y.putImageData(D,0,0);
 const C=mkC(N*3,N*3),z=C.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(B,0,0,N*3,N*3);t={c:C,N};if(WT.size>520)for(const q of WT.keys()){WT.delete(q);if(WT.size<=440)break}WT.set(k,t);return t}
// 아무것도 안 끼면 원래 들고 다니던 것. 루아의 고리는 활 아이템마다 같은 생김새의 고리로 바뀐다
const HWD={haram:'w_wood',danpung:'hw_bow',mio:'hw_pen',tongtong:'hw_buck',baekseol:'hw_kat',rua:'hw_hoop',geomun:'hw_dag',sera:'hw_bell'};
const HWR={bow:'hw_hoopw',leaf:'hw_hoopl',fbow:'hw_hoopf',sbow:'hw_hoops',snowbow:'hw_hoopi'};
const HWX={w_pen:'hw_pen'};   // 아이콘에 물보라가 붙어 있어 손에 쥔 그림은 따로 쓴다
const wpIco=(h,o)=>{const id=o||wpOf(h);if(!id||!ITEM[id])return HWD[h];if(h=='rua')return HWR[id]||HWD.rua;const i=ITEM[id].i;return HWX[i]||i};
// 그림 하나를 도트로 찍는다: cv(4배로 그린 판) → N×N 도트 → 3배 확대
function wpDots(A,N){const B=mkC(N,N),y=B.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(A,0,0,N,N);const D=y.getImageData(0,0,N,N),d=D.data;for(let q=0;q<d.length;q+=4)d[q+3]=d[q+3]>110?255:0;
 const on=new Uint8Array(N*N);for(let q=0;q<on.length;q++)on[q]=d[q*4+3]?1:0;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i;if(!on[q]&&(on[q-1]||on[q+1]||on[q-N]||on[q+N])){d[q*4]=28;d[q*4+1]=16;d[q*4+2]=30;d[q*4+3]=255}}y.putImageData(D,0,0);
 const C=mkC(N*3,N*3),z=C.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(B,0,0,N*3,N*3);return{c:C,N}}
// 종류별 맞춤: 0 검(손잡이) 1 지팡이(끝) 2 활(활등) 3 방패 4 고리 5 화살
const HWL={bow:30,staff:37,dagger:17,sword:26};
function wpT2(ico,kd,ang,w,h,f){const a=Math.round(ang/6)*6,W=Math.round(w),H=Math.round(h||0),k=[ico,kd,a,W,H,f].join();let t=WT.get(k);if(t)return t;const m=META.p[ico],g=META.g&&META.g[ico],im=m&&IMG['p'+m[0]];if(!g||!im)return null;const O=4,L=kd>2?Math.max(W,H):W,N=Math.ceil(L*(kd>2?1.25:2.2))+4,A=mkC(N*O,N*O),x=A.getContext('2d');x.imageSmoothingQuality='high';x.translate(N*O/2,N*O/2);
 if(kd>2){x.drawImage(im,m[1],m[2],m[3],m[4],-W*O/2,-H*O/2,W*O,H*O)}
 else{const s=W*O/g[3],q=g[2]*Math.PI/180,c=Math.cos(q),n=Math.sin(q);let X=g[0]*m[3],Y=g[1]*m[4];if(kd==0){X-=c*g[3]*.4;Y-=n*g[3]*.4}else if(kd==1){X+=c*g[3]*.5;Y+=n*g[3]*.5}else{X=g[5]*m[3];Y=g[6]*m[4]}
  if(f){x.rotate((a-180+g[2])*Math.PI/180);x.scale(-s,s)}else{x.rotate((a-g[2])*Math.PI/180);x.scale(s,s)}x.drawImage(im,m[1],m[2],m[3],m[4],-X,-Y,m[3],m[4])}
 t=wpDots(A,N);if(WT.size>520)for(const q of WT.keys()){WT.delete(q);if(WT.size<=440)break}WT.set(k,t);return t}
const hsKey=n=>{const s=n.slice(n.indexOf('_')+1),i=s.indexOf('_');return i<0?s:s.slice(0,i)};
// pass 0: 몸보다 먼저(손과 팔이 앞에 온다), 1: 몸 다음(앞을 보고 든 활)
function wpDraw(x,name,fi,o,pass=0){const H=META.h&&META.h[name],h=H&&H[fi];if(!h)return;const hero=hsKey(name);
 if(!Array.isArray(h[0])){if(pass)return;const id=o.wp||wpOf(hero)||'wood';if(!WLEN[id])return;const t=wpTile(id,h[2]);if(t)x.drawImage(t.c,h[0]-t.N/2,h[1]-t.N/2,t.N,t.N);return}
 const ico=wpIco(hero,o.wp),wt=HERO[hero]&&HERO[hero].wp;for(const[k,a,b,an,l,hh,f]of h){const fr=(k==2||k==5)&&name[1]!='b'&&!(name[0]=='h'&&fi>7);if(fr!=!!pass)continue;if(k==5){x.save();x.translate(a,b);x.rotate(an*Math.PI/180);x.fillStyle='#1c101e';x.fillRect(0,-1.4,l+3,2.8);x.fillStyle='#e8d2a0';x.fillRect(1,-.6,l,1.2);x.fillStyle='#dfe8f2';x.beginPath();x.moveTo(l,-2.2);x.lineTo(l+5,0);x.lineTo(l,2.2);x.fill();x.restore();continue}
  const L=k==0?(wt=='dagger'?HWL.dagger:WLEN[o.wp||wpOf(hero)]||(hero=='haram'?22:HWL.sword)):k==1?HWL.staff:k==2?clamp(l,26,HWL.bow):l,t=wpT2(ico,k,an,k>2?l+1.5:L,k>2?hh+1.5:0,f);if(t)x.drawImage(t.c,a-t.N/2,b-t.N/2,t.N,t.N)}}
// ----- 입은 옷: 옷 그림(h_·m_·wf_·wb_·c_ 뒤에 옷 이름)은 입은 사람 것만 그때 받는다. 다 받기 전에는 원래 모습 -----
const arOf=h=>{const e=SAVE&&SAVE.eq&&SAVE.eq[h],g=e&&e.a&&SAVE.gear.find(z=>z.u==e.a);return g?g.id:null};
const OFS={},OFK=['h_','m_','wf_','wb_','c_'];
function ofLoad(h,a){const k=h+'_'+a;let q=OFS[k];if(q)return q;const L=OFK.map(p=>p+k).filter(n=>META.s2&&META.s2[n]);if(L.length<4)return OFS[k]={no:1};q=OFS[k]={n:0,t:0};
 Promise.all(L.map(n=>loadImg(n).then(()=>{mkSpr(n);delete IMG[n]}))).then(()=>{q.ok=1;if(typeof ofReady=='function')ofReady(h)},()=>setTimeout(()=>delete OFS[k],8000));return q}
const HRX=/^(h|m|wf|wb|c)_([a-z]+)$/;
function ofName(name,ar){const m=HRX.exec(name);if(!m||!HERO[m[2]])return name;const a=ar===undefined?arOf(m[2]):ar;if(!a||!META.s2)return name;const k=name+'_'+a;return META.s2[k]&&ofLoad(m[2],a).ok?k:name}
{const s0=spr;spr=function(x,name,fi,sx,sy,fl,o={}){return s0(x,o.base?name:ofName(name,o.ar),fi,sx,sy,fl,o)}}
{const u0=sprURL;sprURL=function(n,fi=0,head){if(head||!(META.h&&META.h[n]))return u0(n,fi,head);const h_=hsKey(n),id=wpOf(h_)||(h_=='haram'?'wood':''),ar=ofName(n),key=ar+fi+id;u0.w=u0.w||{};if(u0.w[key])return u0.w[key];const f=SPR[n].f[fi],hq=META.h[n][fi]||[0,0,0,0],hd=Array.isArray(hq[0])?hq[0].slice(1):hq,R=Math.max(f[2]-f[4],hd[0]+18),L0=Math.max(f[4],-hd[0]+18),T=Math.max(f[5],-hd[1]+18),w=(R+L0)*3,h=T*3+3,sz=Math.max(w,h),c=mkC(sz,sz),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.scale(3/SPX,3/SPX);x.save();x.translate(((sz-w)/2/3+L0)*SPX,(sz/3)*SPX);spr(x,n,fi,0,0,0);x.restore();return u0.w[key]=c.toDataURL()}}
// 옷 그림을 다 받으면 열려 있는 화면의 모습도 바로 바꾼다
function ofReady(h){const o=$('ov');if(o&&o.isConnected&&!document.querySelector('.cfm')){const c=o.className;const s=[...o.querySelectorAll('.scy')].map(e=>e.scrollTop);if(/\bbgv\b/.test(c))openBag();else if(/\bhv\b/.test(c))openHeroes();[...o.querySelectorAll('.scy')].forEach((e,i)=>{if(s[i])e.scrollTop=s[i]})}
 if(typeof MAP!='undefined'&&MAP)for(const d of document.querySelectorAll('.pc[data-i]')){const u=G.party[+d.dataset.i],f=d.querySelector('.f');if(u&&f)f.style.backgroundImage=`url(${sprURL(u.s,0,1)})`}}

// ===== 계정 저장: 기기 저장이 비워져도 기록이 남도록 같은 기록을 계정에도 둔다 =====
const CL={db:null,doc:null,ok:0,dirty:0,busy:0,last:0,n:0,st:'기기에만 저장 중'};
const clN=s=>Object.keys((s&&s.cl)||{}).length,clScore=s=>clN(s)*1e4+Object.keys((s&&s.hd)||{}).length*5e3+Object.values((s&&s.h)||{}).reduce((a,h)=>a+(h.lv||1),0)*20+Object.keys((s&&s.ch)||{}).length;
const lim=(p,ms)=>Promise.race([Promise.resolve(p),new Promise(r=>setTimeout(()=>r(undefined),ms))]);
function clPack(){const s=Object.assign({},SAVE);let t=JSON.stringify(s);if(t.length>4e5){delete s.mid;t=JSON.stringify(s)}return t}
// 계정 기록을 읽는다. 읽는 데 성공하기 전에는 절대로 덮어쓰지 않는다
async function clInit(){try{if(!window.claude||!claude.use)return null;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return null;const id=await user.id();if(!id)return null;CL.doc=db.doc('data/users/'+id+'/starpost');let q=await CL.doc.get();if(q.metadata&&q.metadata.fromCache){await new Promise(r=>setTimeout(r,2500));q=await CL.doc.get();if(q.metadata&&q.metadata.fromCache&&!q.exists)return null}
 const d=q.exists?q.data():null;let s=null;if(d&&d.s)try{s=JSON.parse(d.s)}catch(e){return null}CL.n=clScore(s);CL.ok=1;CL.st='계정에 저장됨';return{s}}catch(e){return null}}
async function clPush(now){if(!CL.ok||CL.busy||!CL.dirty||G.auto||!now&&Date.now()-CL.last<15e3)return;const n=clScore(SAVE);
 // 갑자기 거의 빈 기록이 되었다면 저장된 기록을 지키고 덮지 않는다
 if(!CL.force&&n<CL.n*.5)return;CL.busy=1;CL.dirty=0;CL.last=Date.now();try{await CL.doc.set({s:clPack(),t:Date.now(),n});CL.n=n;CL.force=0;CL.st='계정에 저장됨'}catch(e){CL.dirty=1;CL.st='계정 저장을 다시 시도하는 중'}CL.busy=0}
{const s0=save;save=function(){if(SAVE&&!G.auto)SAVE.ts=Date.now();s0();CL.dirty=1}}
setInterval(()=>clPush(),3000);document.addEventListener('visibilitychange',()=>{if(document.hidden)clPush(1)});addEventListener('pagehide',()=>clPush(1));
function clUse(s){SAVE=Object.assign(newSave(),s);for(const h in JST)if(SAVE.cl[JST[h]])SAVE.f['j_'+h]=1;AU.on=!!SAVE.snd;if(SAVE.cl['2-3'])SAVE.f.w2=1;fixColl();save()}
// 둘 중 더 나아간 기록을 쓴다. 비슷하면 나중에 저장한 쪽
function clMerge(r){if(!r)return 0;if(!r.s){CL.dirty=1;return 0}const a=clScore(SAVE),b=clScore(r.s);if(b>a||b==a&&(r.s.ts||0)>(SAVE.ts||0)){clUse(r.s);return 1}CL.dirty=1;return 0}
// 늦게 연결되면 시작 화면이나 로비에 있을 때만 바꾼다
let CLP=null;function clStart(){CLP=clInit();return CLP}
function clLate(){if(!CLP||CL.done)return;CLP.then(r=>{const f=()=>{if(CL.done)return;if(G.mode!='menu'||opPlay.x)return setTimeout(f,1500);CL.done=1;if(clMerge(r)){if($('scr').className=='on ttl')title();else lobby();toast('계정에 저장된 기록을 불러왔다.')}};f()})}
// ----- 월드를 골라 시작하기(기록이 사라졌을 때) -----
function fromWorld(w){const keep=SAVE.snd;SAVE=newSave();SAVE.snd=keep;const L0={2:11,3:16,4:23}[w]||1,NEW=['1-3a','2-1a','3-2a','3-4a'];for(let k=1;k<w;k++)for(const id of WORLD[k].st){const s=STG[id];if(s.sub||NEW.includes(id))continue;SAVE.cl[id]=1;if(s.reward)addGear(s.reward)}
 for(const h in JST)if(SAVE.cl[JST[h]]){SAVE.f['j_'+h]=1;SAVE.h[h]={lv:L0,xp:0,st:0}}SAVE.h.haram.lv=L0;SAVE.party=['haram','danpung','mio','tongtong'].filter(h=>SAVE.h[h]);SAVE.tools.bomb=1;SAVE.f.foxin=SAVE.f.w1=1;if(w>2){SAVE.tools.hook=1;SAVE.f.w2=1}if(w>3)SAVE.f.w3=1;SAVE.gold=[0,0,2500,6000,12000][w];SAVE.gem=[0,0,900,1500,2200][w];SAVE.stamp=[0,0,10,20,30][w];SAVE.seen.t=1;SAVE.q=Math.max(0,QUEST.findIndex(q=>!qok(q)));for(const h of SAVE.party)try{autoEq(h)}catch(e){}save();CL.force=0}
function pickWorld(){const o=document.createElement('div');o.className='cfm';o.innerHTML=`<div class="scb cf" style="width:760px"><h2>어디서부터 시작할까?</h2><p>기록이 사라졌을 때 쓰는 길이다. 앞 월드를 끝낸 것으로 하고, 그 월드에 맞는 레벨과 장비로 시작한다. 별 조각과 우표는 비어 있다.</p><div class="bt" style="flex-wrap:wrap">${[2,3,4].map(w=>`<button class="b1" data-w="${w}">월드 ${w}</button>`).join('')}<button class="b2" data-w="0">돌아가기</button></div></div>`;o.onpointerdown=e=>e.stopPropagation();$('st').appendChild(o);for(const b of o.querySelectorAll('button'))b.onclick=e=>{e.stopPropagation();o.remove();sfx('click');const w=+b.dataset.w;if(w){$('scr').onclick=null;fromWorld(w);whenReady(()=>{lobby();openMap(w)})}}}
{const t0=title;title=function(){t0();if(clN(SAVE)>=6)return;const b=document.createElement('button');b.className='b2 tW';b.textContent='월드 골라서 시작하기';b.style.cssText='position:absolute;right:calc(28px + var(--sr,0px));bottom:26px;z-index:3';b.onclick=e=>{e.stopPropagation();auInit();pickWorld()};$('scr').appendChild(b)}}
// ----- 기록 옮기기: 다른 주소나 다른 기기로 기록을 코드로 옮긴다 -----
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
async function codeOut(){const s=Object.assign({},SAVE);delete s.mid;const u=new TextEncoder().encode(JSON.stringify(s));if(window.CompressionStream)try{return'SP2.'+b64(await pipe(u,new CompressionStream('gzip')))}catch(e){}return'SP1.'+b64(u)}
async function codeIn(t){t=String(t).replace(/\s+/g,'');const m=/SP([12])\.([A-Za-z0-9+/=]+)/.exec(t);if(!m)return null;try{let u=unb64(m[2]);if(m[1]=='2')u=await pipe(u,new DecompressionStream('gzip'));const s=JSON.parse(new TextDecoder().decode(u));return s&&typeof s=='object'&&s.cl&&s.h&&s.h.haram?s:null}catch(e){return null}}
function xferBox(inn){const o=document.createElement('div');o.className='cfm';o.innerHTML=`<div class="scb cf" style="width:820px"><h2>${inn?'기록 넣기':'기록 복사'}</h2><p>${inn?'복사해 둔 기록 코드를 아래에 붙여 넣는다. 지금 기록은 이 기록으로 바뀐다.':'이 코드를 복사해 다른 주소나 다른 기기의 “기록 넣기”에 붙여 넣으면 이어서 할 수 있다.'}</p><textarea class="xf" ${inn?'placeholder="SP2. 로 시작하는 코드"':'readonly'} spellcheck="false" autocapitalize="off" autocorrect="off"></textarea><p class="xm">&nbsp;</p><div class="bt"><button class="b2" data-n>닫기</button><button class="b1" data-y>${inn?'이 기록으로 바꾸기':'복사하기'}</button></div></div>`;
 for(const n of['pointerdown','keydown','keyup'])o.addEventListener(n,e=>e.stopPropagation());$('st').appendChild(o);const T=o.querySelector('textarea'),M=o.querySelector('.xm'),Y=o.querySelector('[data-y]');o.querySelector('[data-n]').onclick=()=>{sfx('click');o.remove()};
 if(!inn){codeOut().then(c=>T.value=c);Y.onclick=async()=>{sfx('click');let ok=0;try{await navigator.clipboard.writeText(T.value);ok=1}catch(e){T.focus();T.select();T.setSelectionRange(0,T.value.length);try{ok=document.execCommand('copy')}catch(e){}}M.textContent=ok?'복사했다. 카카오톡 나와의 채팅 같은 곳에 붙여 두면 백업도 된다.':'코드를 길게 눌러 전체 선택한 뒤 복사하면 된다.'}}
 else Y.onclick=async()=>{sfx('click');const s=await codeIn(T.value);if(!s){M.textContent='코드를 읽을 수 없다. 처음부터 끝까지 복사했는지 확인하자.';return}delete s.mid;CL.done=1;clUse(s);CL.force=1;CL.dirty=1;clPush(1);o.remove();$('scr').onclick=null;whenReady(()=>{lobby();toast('기록을 넣었다. 이어서 하자.')})}}
{const m0=openMenu;openMenu=function(){m0();const h=[...document.querySelectorAll('#ov h3')].find(e=>e.textContent=='기록 저장');if(!h)return;const d=document.createElement('div');d.className='xfb';d.innerHTML='<button class="b1">기록 복사</button><button class="b2">기록 넣기</button>';const[a,b]=d.children;a.onclick=()=>{sfx('click');xferBox(0)};b.onclick=()=>{sfx('click');xferBox(1)};h.nextElementSibling.after(d)}}
{const t0=title;title=function(){t0();if(clN(SAVE)>=6)return;const b=document.createElement('button');b.className='b2 tW';b.textContent='기록 넣기';b.style.cssText='position:absolute;right:calc(28px + var(--sr,0px));bottom:104px;z-index:3';b.onclick=e=>{e.stopPropagation();auInit();xferBox(1)};$('scr').appendChild(b)}}

// ===== 첫 이야기(인트로): 여섯 장면. 그림은 a/in_1~6.webp =====
// cam: [배율, x%, y%] 처음 → 끝, L: [나오는 때(초), 글, 옵션(c=화자 색, big=큰 글씨, fade=글자가 지워짐)]
SFX.alarm=t=>{for(let i=0;i<16;i++)tone(i%2?1760:2093,t+i*.07,.06,'square',.09)};
SFX.thunder=t=>{noise(t,.12,.9,2400,.4);noise(t+.05,1.5,.8,130,.4,'lowpass');tone(58,t+.05,1.2,'sine',.4,30)};
SFX.gust=t=>{noise(t,1.6,.16,520,.5);noise(t+.5,1.4,.12,820,.6)};
SFX.dust=t=>{for(let i=0;i<7;i++)tone(1568-i*130,t+i*.09,.3,'sine',.05,900-i*70)};
SFX.rumble=t=>{noise(t,2.6,.7,90,.5,'lowpass');tone(41,t,2.4,'sine',.42,33)};
const OPS=[
 {t:8.4,mu:'sad',cam:[[1.2,6,2],[1,-1,0]],fx:'river',snd:[[.5,'star']],L:[[.7,'편지에는 별빛 봉인이 붙는다.'],[3.6,'빛이 켜져 있는 동안,<br>편지 속 사람은 잊히지 않는다.']]},
 {t:8.6,cam:[[1.03,0,1],[1.22,-3,-3]],fx:'dust',snd:[[1,'dust'],[4.4,'dust']],L:[[.7,'빛이 꺼지면 글자가 사라진다.','fade'],[4.5,'그다음은, 그 사람이다.','fade']]},
 {t:6.4,mu:'dark',cam:[[1.04,0,-2],[1.26,2,4]],fx:'ink',shake:5,snd:[[.1,'rumble'],[2.6,'roar']],L:[[1,'우리는 그것을 <b>고요</b>라고 부른다.']]},
 {t:9.4,mu:'storm',cam:[[1.13,-4,4],[1,1,0]],fx:'storm',snd:[[.1,'thunder'],[3,'gust'],[5.2,'thunder']],L:[[1.2,'또 잊어버리면 어떡하지?','c1'],[5,'그러면 내가 또,<br>처음 인사하지.','c2']]},
 {t:4.2,mu:'',cam:[[1.16,0,6],[1,0,0]],fx:'morn',flash:1,shake:9,shT:1.1,snd:[[.35,'alarm'],[1.4,'alarm']],L:[[.55,'지각이다!!!','big']]},
 {t:7.6,mu:'sled',cam:[[1.12,-4,4],[1,2,0]],fx:'run',snd:[[.2,'gust'],[4.6,'star']],L:[[.7,'오늘은 내 첫 출근 날.'],[3.4,'그런데 나한테<br>편지가 먼저 와 있었다.']]}];
const opURLs=()=>OPS.map((_,i)=>`a/in_${i+1}.webp`);
function opPlay(done){SAVE.seen.op=1;save();const el=$('cg');el.className='on op';el.onpointerdown=null;
 el.innerHTML='<div class="oi"></div><div class="oi"></div><canvas></canvas><div class="ofl"></div><div class="lo olo"><span>하늘을 나는</span><h1>별빛 우체국</h1></div><div class="tx"></div><button class="osk">건너뛰기 ▸▸</button>';
 const I=[...el.querySelectorAll('.oi')],cv=el.querySelector('canvas'),x=cv.getContext('2d'),tx=el.querySelector('.tx'),fl=el.querySelector('.ofl'),lo=el.querySelector('.olo');cv.width=960;cv.height=Math.round(960*VH/VW);const W=cv.width;let H=cv.height;
 let n=-1,t=0,li=0,si=0,last=0,on=true,P=[],bolt=0,cur=0,S,hold=0;preOp(opURLs());const fitC=()=>{const h=Math.round(960*VH/VW);if(Math.abs(h-cv.height)>4){cv.height=h;H=h}};addEventListener('resize',fitC);
 const show=l=>{const o=l[2]||'';let h=l[1];if(o=='fade'){let k=0;h=[...l[1]].map(c=>`<i style="--d:${1.5+(k++)*.075}s;--x:${rnd(-30,30)|0}px;--r:${rnd(-50,50)|0}deg">${c==' '?'&nbsp;':c}</i>`).join('')}tx.className='tx '+o;tx.innerHTML=`<p>${h}</p>`;if(o!='big'&&o!='fade')sfx('page')};
 const go=k=>{n=k;if(n>=OPS.length)return end();S=OPS[n];t=0;li=si=0;P=[];tx.innerHTML='';cur^=1;const a=I[cur],b=I[cur^1];a.style.backgroundImage=`url(a/in_${n+1}.webp)`;a.style.opacity=1;a.style.transition=S.flash?'none':'opacity .9s';b.style.transition=a.style.transition;b.style.opacity=0;if(S.mu!==undefined)music(S.mu);if(S.flash){fl.className='ofl';void fl.offsetWidth;fl.className='ofl go'}lo.classList.remove('go')};
 const end=()=>{if(!on)return;on=false;removeEventListener('resize',fitC);el.classList.add('out');setTimeout(()=>{el.className='';el.innerHTML='';opPlay.x=null;done&&done()},520)};opPlay.x=end;
 // 누르면 다음 글, 글이 끝났으면 다음 장면
 el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(t<.5)return;if(li<S.L.length)t=Math.max(t,S.L[li][0]);else if(S.logo&&t<S.logo)t=S.logo;else go(n+1)};
 const sk=el.querySelector('.osk');sk.onpointerdown=e=>{e.stopPropagation();e.preventDefault();sfx('click');end()};
 const add=o=>{if(P.length<150)P.push(o)};
 const draw=dt=>{x.clearRect(0,0,W,H);const f=S.fx;
  if(f=='river'){if(Math.random()<dt*7)add({x:-20,y:rnd(H*.52,H*.86),z:rnd(.15,.75),t:0,p:rnd(6.3)})}
  else if(f=='dust'){if(Math.random()<dt*34)add({x:rnd(W*.25,W*.75),y:rnd(H*.45,H*.8),z:rnd(.3,1),t:0,p:rnd(6.3)})}
  else if(f=='ink'){if(Math.random()<dt*60)add({x:rnd(W),y:H+20,z:rnd(.3,1),t:0,p:rnd(6.3),w:Math.random()<.14})}
  else if(f=='storm'){for(let i=0;i<4;i++)add({x:rnd(-40,W*1.3),y:-30,z:rnd(.4,1),t:0});if(Math.random()<dt*3.2)add({x:W+30,y:rnd(H*.2,H*.9),z:rnd(.5,1),t:0,p:rnd(6.3),w:1});if(bolt>0){x.fillStyle=`rgba(225,235,255,${bolt*.75})`;x.fillRect(0,0,W,H);bolt-=dt*3.4}}
  else if(f=='morn'){if(Math.random()<dt*24)add({x:rnd(W),y:rnd(-10,H*.6),z:rnd(.3,1),t:0,p:rnd(6.3)})}
  else if(f=='run'){if(Math.random()<dt*5)add({x:W+40,y:rnd(H*.05,H*.95),z:rnd(.3,1),t:0,p:rnd(6.3),w:1})}
  for(const p of P){p.t+=dt;const z=p.z;let a=1;
   if(f=='river'){p.x+=dt*(70+170*z);p.y-=dt*(9+8*z);p.y+=Math.sin(p.t*2+p.p)*.3;a=Math.min(1,p.t*2);env(p.x,p.y,7+17*z,p.p+p.t*.6,a*Math.max(0,1-p.x/W*.9),1)}
   else if(f=='dust'){p.x+=Math.sin(p.t*1.6+p.p)*22*dt+12*dt;p.y-=dt*(24+36*z);a=Math.max(0,1-p.t/2.6);dot(p.x,p.y,1.4+2.4*z,`rgba(235,240,255,${a*.8})`)}
   else if(f=='ink'){p.y-=dt*(90+190*z);p.x+=Math.sin(p.t*2+p.p)*40*dt;if(p.w)sheet(p.x,p.y,8+12*z,p.p+p.t*2,.75);else dot(p.x,p.y,5+18*z,`rgba(6,5,16,${.34*z+.12})`)}
   else if(f=='storm'){if(p.w){p.x-=dt*(330+320*z);p.y+=Math.sin(p.t*5+p.p)*60*dt;sheet(p.x,p.y,9+15*z,p.p+p.t*5,.92)}else{p.x-=dt*330;p.y+=dt*(1000+500*z);x.strokeStyle=`rgba(190,210,255,${.16+.24*z})`;x.lineWidth=1+z;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x+9,p.y-30*z-10);x.stroke()}}
   else if(f=='morn'){p.y+=dt*(34+30*z);p.x+=Math.sin(p.t*2+p.p)*26*dt;x.save();x.translate(p.x,p.y);x.rotate(Math.sin(p.t*2+p.p));x.fillStyle=`rgba(255,255,255,${Math.max(0,.85-p.t*.22)})`;x.beginPath();x.ellipse(0,0,9*z+3,3*z+1,0,0,7);x.fill();x.restore()}
   else if(f=='run'){p.x-=dt*(300+620*z);if(p.w)env(p.x,p.y+Math.sin(p.t*4+p.p)*10,9+18*z,p.p+p.t*3,.9,0);else{x.fillStyle=`rgba(255,255,255,${.12+.16*z})`;x.beginPath();x.ellipse(p.x,p.y,70*z+20,9*z+3,0,0,7);x.fill()}}}
  P=P.filter(p=>p.t<(f=='dust'?2.6:9)&&p.x>-120&&p.x<W*1.5&&p.y<H+60&&p.y>-90)};
 const dot=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 const sheet=(a,b,s,r,al)=>{x.save();x.globalAlpha=al;x.translate(a,b);x.rotate(r);x.scale(1,.55+.45*Math.sin(r*2));x.fillStyle='#f4f2ea';x.fillRect(-s*.7,-s*.5,s*1.4,s);x.restore()};
 const env=(a,b,s,r,al,g)=>{x.save();x.globalAlpha=al;x.translate(a,b);x.rotate(Math.sin(r)*.5);if(g){x.globalCompositeOperation='lighter';const q=x.createRadialGradient(0,0,1,0,0,s*1.7);q.addColorStop(0,'rgba(255,200,90,.42)');q.addColorStop(1,'rgba(255,180,60,0)');x.fillStyle=q;x.fillRect(-s*1.7,-s*1.7,s*3.4,s*3.4);x.globalCompositeOperation='source-over'}x.fillStyle='#fff1cf';x.fillRect(-s*.7,-s*.45,s*1.4,s*.9);x.strokeStyle='#d9a94e';x.lineWidth=Math.max(1,s*.07);x.beginPath();x.moveTo(-s*.7,-s*.45);x.lineTo(0,s*.12);x.lineTo(s*.7,-s*.45);x.stroke();x.fillStyle='#ffb52e';x.beginPath();x.arc(0,s*.1,s*.15,0,7);x.fill();x.restore()};
 const step=T=>{if(!on)return;const dt=Math.min(.05,(T-last)/1e3||.016);last=T;const q=OPI[`a/in_${n+1}.webp`];if(t<.05&&q&&!q.ok&&!q.bad&&(hold+=dt)<8){requestAnimationFrame(step);return}hold=0;t+=dt;
  while(li<S.L.length&&t>=S.L[li][0])show(S.L[li++]);while(si<S.snd.length&&t>=S.snd[si][0]){const s=S.snd[si++][1];sfx(s);if(s=='thunder')bolt=1}
  if(S.logo&&t>S.logo&&!lo.classList.contains('go')){lo.classList.add('go');tx.innerHTML='';sfx('win')}
  const k=clamp(t/S.t,0,1),e=k*k*(3-2*k)*.5+k*.5,[a,b]=S.cam,sh=S.shake&&(!S.shT||t<S.shT)?S.shake*(S.shT?1-t/S.shT:.4+.6*Math.min(1,t/3)):0;
  I[cur].style.transform=`translate(${lerp(a[1],b[1],e)}%,${lerp(a[2],b[2],e)}%) translate(${rnd(-sh,sh)}px,${rnd(-sh,sh)}px) scale(${lerp(a[0],b[0],e)})`;
  draw(dt);if(t>S.t+(S.logo?1.4:0))go(n+1);if(on)requestAnimationFrame(step)};
 go(0);last=performance.now();requestAnimationFrame(step)}
// 처음 하는 사람: 첫 화면 → 인트로 → 1-1. 나머지 그림은 그동안 뒤에서 받는다
function opStart(){const f=()=>whenReady(()=>startStage('1-1'));if(SAVE.seen.op)return f();$('blk').style.transition='none';$('blk').style.opacity=1;opPlay(f);
 // 첫 화면은 바로 치우고 검은 바탕을 깐다. 인트로가 끝나면 그림 없이 검은 화면에서 1-1로 들어간다
 $('scr').innerHTML='';$('scr').className='';setTimeout(()=>{$('blk').style.transition='';if(opPlay.x)$('blk').style.opacity=1},60)}
{const a0=openAlbum;openAlbum=function(){a0();const b=$('aL');if(!b)return;const o=document.createElement('button');o.className='b2';o.style.marginLeft='16px';o.textContent='첫 이야기 다시 보기';o.onclick=()=>opPlay(()=>music('lobby'));b.after(o)}}
{const s0=startStage,l0=lobby;startStage=function(...a){LD.done?s0(...a):whenReady(()=>s0(...a))};lobby=function(...a){LD.done?l0(...a):whenReady(()=>l0(...a))}}

// ===== PC에서 하기: 단추에 키 글자, Esc로 닫기, 글자로 하는 안내 =====
const PCK={on:0,K:{bAtk:'Space',bDash:'Shift',bSkill:'L',bTool:'I',bItem:'U',bPause:'Esc',bGoal:'Tab'},
 T:[['화면 왼쪽을 끌면 움직이고, 오른쪽 큰 버튼으로 공격한다. 빨간 범위가 차오르면 구르기로 피하자.','방향키나 WASD로 움직이고, 스페이스로 공격한다. 빨간 범위가 차오르면 시프트로 굴러 피하자.'],
  ['조이스틱으로 방향을 튼다. 구르기 단추를 누르면 뭉치가 힘껏 달린다!','방향키로 방향을 튼다. 시프트를 누르면 뭉치가 힘껏 달린다!'],
  ['적이 기절하면 왼쪽 위 동료 얼굴을 눌러 연계할 수 있다.','적이 기절하면 숫자 키 1~4로 동료를 불러 연계할 수 있다.']]};
const pcT=t=>{if(PCK.on&&typeof t=='string')for(const[a,b]of PCK.T)if(t.includes(a))t=t.replace(a,b);return t};
{const s0=say;say=function(w,t,...a){return s0(w,pcT(t),...a)};const t0=toast;toast=function(t){t0(pcT(t))}}
function pcMark(){for(const i in PCK.K){const b=$(i);if(b&&!b.querySelector('kbd')){const k=document.createElement('kbd');k.textContent=PCK.K[i];b.appendChild(k)}}
 const P=$('party').children;if(P.length>1)for(let i=0;i<P.length;i++)if(!P[i].querySelector('kbd')){const k=document.createElement('kbd');k.textContent=i+1;P[i].appendChild(k)}}
function pcSet(v){v=v?1:0;if(v==PCK.on)return;PCK.on=v;document.documentElement.classList.toggle('kb',!!v);if(v)pcMark()}
{const h0=hud;hud=function(){const r=h0.apply(this,arguments);if(PCK.on)pcMark();return r};let c=0;const k0=hudTick;hudTick=function(){k0();if(PCK.on&&++c%30==0)pcMark()}}
// 메뉴의 조작 방법과 멈춤 화면에 키 안내
const PCH=[['이동','방향키 · WASD'],['공격 · 대화','스페이스'],['구르기','시프트'],['무기 기술','L'],['도구','I'],['회복 아이템','U'],['동료 교대','1 ~ 4'],['가방','B'],['임무 보기','Tab'],['멈춤 · 닫기','Esc']];
{const m0=openMenu;openMenu=function(){m0();if(!PCK.on)return;const h=[...$('ov').querySelectorAll('h3')].find(e=>e.textContent=='조작 방법');if(!h)return;const p=h.nextElementSibling;p.innerHTML=`<span class="kyl">${PCH.map(k=>`<b>${k[0]}</b><i>${k[1]}</i>`).join('')}</span>맞기 직전에 구르면 다음 공격이 두 배로 강해진다.`}}
{const f0=fail;fail=function(){f0();if(!PCK.on)return;setTimeout(()=>{const p=document.querySelector('.rs.fl p');if(p)p.textContent=pcT(p.textContent)},1130)}}
// 맨 위에 열린 창 하나만 닫는다. 닫을 것이 없으면 false
function pcClose(){const st=$('st');const c=[...st.querySelectorAll('.cfm')].pop();
 if(c){const b=c.querySelector('.x,[data-n],#cN,[data-w="0"]');const h=c.querySelector('h2');if(b&&!(h&&h.textContent.startsWith('하던 배달')))b.click();return true} // 하던 배달 묻는 창은 닫으면 기록이 지워지므로 직접 고르게 둔다
 if($('ipk').className){$('ipk').className='';return true}
 if(G.mode=='play'||G.mode=='end')return false;
 const v=$('ov');if(v&&v.innerHTML){const s=[...v.querySelectorAll('.sc')].pop()||st.querySelector('.sc');const x=s&&s.querySelector('.x');if(x){x.click();return true}const b=v.querySelector('.tb .bk');if(b){b.click();return true}return true}
 for(const i of['sX','pR'])if($(i)){sfx('click');$(i).click();return true}
 return false}
addEventListener('keydown',e=>{const t=e.target;if(t&&/TEXTAREA|INPUT/.test(t.tagName)){if(e.code=='Escape'&&pcClose())e.stopImmediatePropagation();return}
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;if(/^(Arrow|Key[WASDJKLIUB]$|Space|Shift|Tab|Escape|Digit[1-4])/.test(k))pcSet(1);
 if(/^(Space|Tab|Arrow)/.test(k))e.preventDefault();if(e.repeat)return;
 if(k=='Escape'&&pcClose())return e.stopImmediatePropagation();
 if(G.mode=='pause'&&(k=='Tab'&&$('sX')||k=='KeyB'&&$('ov'))){pcClose();return e.stopImmediatePropagation()}
 if((k=='Space'||k=='Enter')&&G.mode=='menu'&&!document.querySelector('.cfm')&&$('scr').classList.contains('ttl')&&$('scr').onclick){e.preventDefault();$('scr').onclick();e.stopImmediatePropagation()}},true);
// 마우스로 누른 단추에 초점이 남으면 스페이스를 칠 때 그 단추가 또 눌린다
addEventListener('click',e=>{const a=document.activeElement;if(a&&a.tagName=='BUTTON')a.blur()});
addEventListener('pointerdown',e=>pcSet(e.pointerType=='mouse'),true);
try{if(matchMedia('(hover:hover) and (pointer:fine)').matches)pcSet(1)}catch(e){}


// ===== 메뉴·멈춤 화면: 왼쪽에서 고르고 오른쪽에서 본다 =====
// 소리는 배경 음악(nmu)과 효과음(nsf)을 따로 끈다. 예전에 소리를 껐던 기록(snd=0)은 둘 다 꺼진 것으로 읽는다.
const SETS=[['mu','배경 음악','장면마다 흐르는 음악'],['sf','효과음','칼, 발소리, 단추 소리'],['sh','화면 흔들림','크게 맞거나 폭발할 때 화면이 흔들린다'],['fp','속도 표시','화면 아래에 초당 장수를 적는다']];
const setOn=k=>k=='mu'?!!SAVE.snd&&!SAVE.nmu:k=='sf'?!!SAVE.snd&&!SAVE.nsf:k=='sh'?!SAVE.nsh:!!FPS.on;
function setFlip(k){const v=!setOn(k);if(k=='mu'||k=='sf'){if(v&&!SAVE.snd){SAVE.snd=1;SAVE.nmu=SAVE.nsf=1}SAVE[k=='mu'?'nmu':'nsf']=v?0:1;AU.on=!!SAVE.snd;auInit()}else if(k=='sh')SAVE.nsh=v?0:1;else fpsSet(v?1:0);save();sfx('click')}
const setHTML=()=>`<div class="mR">${SETS.map(([k,n,d])=>`<button class="mS${setOn(k)?' on':''}" data-set="${k}"><span><b>${n}</b><small>${d}</small></span><i><u></u></i></button>`).join('')}</div>`;
const setBind=b=>{for(const e of b.querySelectorAll('[data-set]'))e.onclick=()=>{setFlip(e.dataset.set);e.classList.toggle('on',setOn(e.dataset.set))}};
// 조작 방법: 실제 단추 그림과 함께
const CTL=[['b_joy','이동','왼쪽 화면을 끌면 걷고, 끝까지 밀면 달린다.','방향키 · WASD'],['b_atk','공격','누르고 있으면 이어서 벤다.','스페이스'],['b_roll','구르기','맞기 직전에 구르면 다음 공격이 두 배로 강하다.','시프트'],['b_haram','무기 기술','단추가 다 차면 쓴다. 적이 빨리 기절한다.','L'],
 ['b_hand','살피기 · 들기','앞에 서면 공격 단추가 바뀐다. 돌은 잡은 채로 밀거나 당긴다.','스페이스'],['@','동료 교대 · 연계','왼쪽 위 얼굴을 누른다. 적이 기절했을 때 누르면 연계한다.','1 ~ 4'],['b_bomb','도구','폭탄처럼 얻은 도구를 쓴다.','I'],['u_lunch','회복 아이템','누르면 바로 먹는다. 길게 누르면 다른 물건으로 바꾼다.','U']];
const ctlHTML=()=>`<div class="mK">${CTL.map(([i,n,d,k])=>`<div><img src="${i=='@'?`a/${HERO.danpung.pt}.webp`:iconURL(i)}" class="${i=='@'?'rd2':''}"><p><b>${n}</b>${PCK.on?`<em>${k}</em>`:''}<span>${d}</span></p></div>`).join('')}</div>`;
// 편지와 기억
let memT='let';const memKey=w=>{for(const a in WORLD){const i=WORLD[a].st.findIndex(id=>id==w||STG[id]&&STG[id].no==w);if(i>=0)return a*100+i}return 9999};
function memHTML(){const mm=SAVE.mm||{},cs=SAVE.cg||{},K=Object.keys(MEMO).sort((a,b)=>memKey(MEMO[a].w)-memKey(MEMO[b].w)),CG=[1,2,3,4,5,6,7,8,9,10],lk=`<img class="lk" src="${iconURL('i_lock')}">`;
 const T=[['let','편지',''],['yr','하람의 세 번',YEARS.filter(y=>!y[3]||SAVE.cl[y[3]]).length+'/3'],['mm','기억 조각',Object.keys(mm).length+'/'+K.length],['cg','이야기 그림',CG.filter(i=>cs[i]).length+'/'+CG.length]];
 const B={let:()=>`<div class="mL"><button data-let="1"><img src="${iconURL('i_letter')}"><b>하람에게 온 편지</b><small>지금까지 되찾은 글자만큼 읽을 수 있다.</small></button><button data-let="2"><img src="${iconURL('i_notes')}"><b>첫 이야기 다시 보기</b><small>별빛 우체국에 처음 출근한 날.</small></button></div>`,
  yr:()=>`<div class="mY">${YEARS.map(([w,n,t,k])=>{const o=!k||SAVE.cl[k];return`<div class="${o?'':'no'}"><em>${w}</em><b>${o?n:'???'}</b><p>${o?t:'아직 모른다.'}</p></div>`}).join('')}</div>`,
  mm:()=>`<div class="mM">${K.map(k=>{const m=MEMO[k],o=mm[k];return`<div class="${o?'':'no'}">${o?`<b>${m.n}</b><p>${m.t}</p>`:`${lk}<span>${m.w} 어딘가에<br>숨어 있다.</span>`}</div>`}).join('')}</div>`,
  cg:()=>`<div class="mG">${CG.map(i=>cs[i]?`<button data-c="${i}" style="background-image:url(a/cg_${i}.webp)"></button>`:`<div>${lk}</div>`).join('')}</div>`};
 return`<div class="mT">${T.map(([k,n,c])=>`<button data-mt="${k}" class="${memT==k?'on':''}">${n}${c?` <i>${c}</i>`:''}</button>`).join('')}</div><div class="mV">${B[memT]()}</div>`}
// 기록
const recHTML=()=>`<div class="mR"><div class="mS"><span><b>기록 저장</b><small>${CL.st}</small></span></div><div class="mS"><span><b>기록 복사</b><small>다른 주소나 다른 기기로 옮길 코드를 만든다.</small></span><button class="b1" data-x="0">복사하기</button></div><div class="mS"><span><b>기록 넣기</b><small>복사해 둔 코드를 붙여 넣어 이어서 한다.</small></span><button class="b2" data-x="1">넣기</button></div><div class="mS dg"><span><b>처음부터 다시 시작</b><small>모든 기록을 지운다. 되돌릴 수 없다.</small></span><button class="b3" data-x="2">초기화</button></div></div>`;
const MTAB=[['set','i_menu','설정',setHTML],['ctl','b_atk','조작 방법',ctlHTML],['mem','i_letter','편지와 기억',memHTML],['rec','i_notes','기록 관리',recHTML]];let mnT='set';
openMenu=function(t){if(typeof t=='string')mnT=t;const b=ov('메뉴','','mn2'),d=()=>{b.innerHTML=`<div class="mp" style="background-image:url(a/title.webp)"></div><div class="mA">${MTAB.map(([k,i,n])=>`<button data-m="${k}" class="${mnT==k?'on':''}"><img src="${iconURL(i)}">${n}</button>`).join('')}</div><div class="mB ${mnT}">${MTAB.find(q=>q[0]==mnT)[3]()}</div>`;
  for(const e of b.querySelectorAll('[data-m]'))e.onclick=()=>{sfx('click');mnT=e.dataset.m;d()};setBind(b);
  for(const e of b.querySelectorAll('[data-mt]'))e.onclick=()=>{sfx('click');memT=e.dataset.mt;d()};
  for(const e of b.querySelectorAll('[data-let]'))e.onclick=()=>{sfx('click');e.dataset.let==1?letPlay(lvLetter()):opPlay(()=>music('lobby'))};
  for(const e of b.querySelectorAll('[data-c]'))e.onclick=()=>cgPlay(+e.dataset.c,['&nbsp;']);
  for(const e of b.querySelectorAll('[data-x]'))e.onclick=()=>{const x=+e.dataset.x;sfx('click');if(x<2)return xferBox(x);confirmBox('기록을 모두 지울까?','처음부터 다시 시작한다. 되돌릴 수 없다.','모두 지우기','그만두기',()=>{SAVE=newSave();CL.force=1;save();clPush(1);title()})}};d()};
openAlbum=()=>openMenu('mem');
// ----- 잠시 멈춤 -----
const RSV='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7"/><path d="M19.8 2.8v4.6h-4.6"/></svg>';
pause=function(){if(G.mode!='play'||G.scr)return;G.mode='pause';G.inp.x=G.inp.y=0;G.inp.atk=0;G.inp.hold=0;const s=G.stage,sp=s.tower||s.rift,y=sp?null:tally(s).T;$('toast').className='';$('ipk').className='';$('scr').className='on pz';
 $('scr').innerHTML=`<div class="pn pz2"><div class="pzL"><small>${s.no||''}</small><h2>${s.n}</h2><div class="gnow"><img src="${iconURL('i_goal')}"><b>${goalNow()}</b></div>${y?`<div class="gT">${CK.filter(k=>y[k[0]][1]).map(k=>{const[a,b]=y[k[0]];return`<div class="${a>=b?'fu':''}"><img src="${iconURL(k[1])}"><b>${a}<i>/${b}</i></b><span>${k[2]}</span></div>`}).join('')}</div>`:''}<p class="gtm">지금까지 ${Math.floor(G.run.time/60)}분 ${Math.floor(G.run.time%60)}초</p></div><div class="pzR"><button class="b1" id="pR">계속하기</button><div class="pzG"><button id="pG"><img src="${iconURL('i_goal')}">임무 보기</button><button id="pB"><img src="${iconURL('i_bag')}">가방</button><button id="pO"><img src="${iconURL('i_menu')}">설정</button><button id="pA">${RSV}구역 다시 시작</button></div><button class="b3" id="pQ">스테이지 나가기</button></div></div>`;
 $('pR').onclick=()=>{sfx('click');toGame()};$('pG').onclick=()=>stPanel('goal');$('pB').onclick=()=>{sfx('click');gameBag()};$('pO').onclick=()=>pzSet('set');
 $('pA').onclick=()=>confirmBox('이 구역을 다시 시작할까?','이 구역에 들어온 곳으로 돌아간다. 모은 것은 그대로 남는다.','다시 시작','계속하기',()=>{toGame();const w=G.lastIn;enterArea(MAP.A.id,w?w[0]:L().x,w?w[1]:L().y)});
 $('pQ').onclick=()=>confirmBox('스테이지에서 나갈까?','지금까지 모은 별 조각과 우표, 보물은 남는다. 진행 상황과 경험치는 사라지고 처음부터 다시 시작한다.','나가기','계속하기',()=>{MAP=null;dropMid();lobby()})};
function pzSet(t){sfx('click');$('scr').innerHTML=`<div class="stp mn2"><div class="stt"><button data-t="set" class="${t=='set'?'on':''}">설정</button><button data-t="ctl" class="${t=='ctl'?'on':''}">조작 방법</button><b></b><button class="x" id="sX">×</button></div><div class="stb ${t}">${t=='set'?setHTML():ctlHTML()}</div></div>`;
 for(const e of $('scr').querySelectorAll('[data-t]'))e.onclick=()=>pzSet(e.dataset.t);setBind($('scr'));$('sX').onclick=()=>{sfx('click');G.mode='play';pause()}}
// ----- 세로로 든 화면(그림을 돌려 놓은 상태)에서 목록 밀기 -----
// 브라우저는 돌리기 전 방향으로 밀기를 판단해 목록이 꼼짝하지 않는다. 돌아가 있을 때만 직접 민다.
let pt=e=>[e.clientX,e.clientY];
{let S=null,v=0,ly=0,lt=0,mv=0,raf=0;const pos=e=>pt(e)[1];const can=el=>{for(;el&&el.id!='st';el=el.parentElement){if(/TEXTAREA|INPUT/.test(el.tagName))return null;const o=getComputedStyle(el).overflowY;if((o=='auto'||o=='scroll')&&el.scrollHeight>el.clientHeight+2)return el}return null};
 const stop=()=>{cancelAnimationFrame(raf)};let y0=0;
 document.addEventListener('pointerdown',e=>{stop();S=null;mv=0;if(!ROT||e.pointerType=='mouse')return;const el=can(e.target);if(!el)return;S=el;y0=ly=pos(e);lt=e.timeStamp;v=0},true);
 document.addEventListener('pointermove',e=>{if(!S)return;const y=pos(e),d=ly-y;if(!mv&&Math.abs(y-y0)<9)return;mv=1;S.scrollTop+=d;const q=Math.max(1,e.timeStamp-lt);v=v*.6+d/q*.4;ly=y;lt=e.timeStamp},true);
 const up=e=>{const el=S;S=null;if(!el||!mv||e.timeStamp-lt>90)return;let l=performance.now();const go=t=>{const q=Math.min(40,t-l);l=t;el.scrollTop+=v*q;v*=Math.pow(.996,q);if(Math.abs(v)>.03&&el.isConnected)raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('click',e=>{if(mv){mv=0;e.stopPropagation();e.preventDefault()}},true)}

// ===== 중간 우두머리 넷의 고유 기술, 3-5 백설과 함께 싸우기 =====
K.lampq={};K.roll={};K.wcard={};
{const tmp=o=>{o.i=960+G.ents.length;o.solid=false;G.ents.push(o);return o},bye=o=>{if(o)o.gone=true};
 // 둘레에서 걸어 갈 수 있는 자리를 고른다
 const spot=(x,y,a,r)=>{for(let q=r;q>.8;q-=.3){const X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q;if(!blk(X,Y)&&!blk(X+.35,Y)&&!blk(X-.35,Y)&&!blk(X,Y+.35)&&!blk(X,Y-.35))return[X,Y]}return null};
 const say1=(f,t,c='#ffe27a',s=34)=>pop(f.x,f.y,t,c,s,2.3);
 const P0=PAT_;PAT_=function(n,f,u){const at=(p,t)=>{if(p.t>=t&&!(p.m=p.m||{})[t]){p.m[t]=1;return true}return false},dm=f.at;
  // 등불 나방 여왕: 등불 셋을 켜고 그 빛을 빨아들인다. 밟아서 다 끄면 앞이 안 보여 떨어진다
  if(n=='lamps'){const T=f.rage?4.6:5.4;return{t:0,d:T+1.3,k:0,L:[],end(){this.L.forEach(bye)},up(p,dt){f.fr=Math.floor(f.an*6)%2;
    if(at(p,.001)){say1(f,'빛… 모아… 내 거…');sfx('magic');const b=rnd(6.283);for(let i=0;i<3;i++){const s=spot(f.x,f.y,b+i*2.094,4.1);if(s){const o=tmp({k:'lampq',x:s[0],y:s[1],b0:i});p.L.push(o);fx('pillar',s[0],s[1],{s:200,d:.5})}}if(p.L.length<2){p.end();p.t=99;return}}
    const on=p.L.filter(o=>!o.gone);for(const o of on){for(const q of G.party)if(q===L()&&!q.dead&&dist(q.x,q.y,o.x,o.y)<.85){o.gone=true;sfx('plate');part(o.x,o.y,.5,['#6a6a8a','#cfd8ff'],12,1.6,7,-1,.9);pop(o.x,o.y,'훅!','#cfd8ff',30,1.3)}
     if(Math.random()<.25)part(o.x+(f.x-o.x)*rnd(0,.9),o.y+(f.y-o.y)*rnd(0,.9),.8,['#ffe27a','#fff4c0'],1,.5,6,-.2,.6)}
    if(!p.dark&&!p.fin&&p.t>.1&&!p.L.some(o=>!o.gone)){p.dark=1;p.t=99;killTele(f);say1(f,'깜깜해…!','#9fd8ff',42);sfx('crit');shake(12);G.flash=.08;f.stun=Math.max(f.stun,3.2);openChain(f,'stun');return}
    for(let i=0;i<3;i++)if(at(p,1+i*1.4)&&p.t<T-.3){const h=L(),a=Math.atan2(h.y-f.y,h.x-f.x);faceTo(f,h.x-f.x,h.y-f.y);tele({sh:'cone',x:f.x,y:f.y,an:a,wd:.42,r:5.2,d:.9,dmg:dm*.6,by:f,cb:()=>{for(let k=0;k<14;k++){const b=a+rnd(-.4,.4),v=rnd(1,5);part(f.x+Math.cos(b)*v,f.y+Math.sin(b)*v,.5,['#cfd8ff','#a88bff'],1,1.4,6)}sfx('swing')}})}
    if(at(p,T)){p.fin=1;for(const o of p.L)if(!o.gone){o.gone=true;f.hp=Math.min(f.mhp,f.hp+f.mhp*.03);tele({sh:'circ',x:o.x,y:o.y,r:2.1,d:.75,dmg:dm*1.05,by:f,cb:t=>{fx('boom',t.x,t.y,{s:360,d:.45,z:.3});sfx('boom');shake(9)}})}}
    if(at(p,T+.02)&&p.fin){say1(f,'다 내 거!','#ffb36a');if(!(G.lmH>1)){G.lmH=(G.lmH||0)+1;G.tasks.push({t:1.2,fn:()=>toast('저 등불, 밟아서 끌 수 있을 것 같다.')})}}}}}
  // 아지랑이 대장: 넷으로 갈라져 한꺼번에 달려든다. 그림자가 있는 하나만 진짜
  if(n=='four'){return{t:0,d:4,k:0,I:[],up(p,dt){const h=L();
    if(at(p,.001)){say1(f,'어느 쪽이 진짜게?');sfx('magic');part(f.x,f.y,.6,['#fff0c0','#ffd98a'],24,2.4,8,-1,.8);const b=rnd(6.283),I=[];for(let i=0;i<4;i++){const s=spot(h.x,h.y,b+i*1.571,4);if(s&&dist(s[0],s[1],h.x,h.y)>2)I.push(s)}if(I.length<3){p.t=99;return}const r=Math.random()*I.length|0;f.x=I[r][0];f.y=I[r][1];p.I=I.filter((_,i)=>i!=r).map(s=>({x:s[0],y:s[1]}));p.hp=f.hp;for(const s of I)fx('ink',s[0],s[1],{s:170,d:.4});faceTo(f,h.x-f.x,h.y-f.y)}
    // 달려들기 전에 진짜를 때리면 들통난다
    if(p.t>.25&&p.t<2.1&&f.hp<p.hp&&h.atk&&dist(h.x,h.y,f.x,f.y)<2.6+(h.W&&h.W.ranged||0)){p.I=[];p.t=99;killTele(f);say1(f,'들켰다!','#8dffa8',44);sfx('crit');shake(12);f.stun=Math.max(f.stun,2.8);openChain(f,'stun');return}
    p.hp=Math.max(0,Math.min(p.hp,f.hp));
    f.fr=p.t<2.1?2:3;
    if(at(p,1.15))for(const s of[{x:f.x,y:f.y,r:1},...p.I]){const a=Math.atan2(h.y-s.y,h.x-s.x);s.dx=Math.cos(a);s.dy=Math.sin(a);if(s.r){p.dx=s.dx;p.dy=s.dy}tele({sh:'line',x:s.x,y:s.y,an:a,r:8.2,wd:.62,d:.95,dmg:0,by:f})}
    if(p.t>=2.1&&p.t<2.85){if(at(p,2.1)){sfx('leap');p.hit=0}mv(f,p.dx*11*dt,p.dy*11*dt,.4);for(const q of p.I){q.x+=q.dx*11*dt;q.y+=q.dy*11*dt}if(!p.hit)for(const q of G.party)if(!q.dead&&dist(q.x,q.y,f.x,f.y)<.95){hurtHero(q,dm*1.15,f.x,f.y);if(q===h)p.hit=1}for(const q of p.I)if(!q.w&&dist(h.x,h.y,q.x,q.y)<.8){q.w=1;pop(h.x,h.y,'스윽','#ffe9b0',22,1.2)}}
    if(at(p,2.86)){for(const q of p.I)part(q.x,q.y,.6,['#fff0c0','#ffd98a','#fff'],14,2,8,-1,.8);p.I=[]}
    if(p.t>=2.86)f.fr=0;if(at(p,2.9)&&!f.rage)p.t=99}}}
  // 얼룩 삼키미: ‘공격’이라는 낱말을 삼킨다. 뱉어 낸 카드를 주울 때까지 대장은 공격할 수 없다
  if(n=='eat'){return{t:0,d:2.3,k:0,up(p,dt){f.fr=p.t<1?2:3;if(G.eat&&!p.go){p.t=99;return}
    if(at(p,.001)){p.go=1;say1(f,'후루룩…','#c9b8ff',40);sfx('roar')}
    if(p.t<1){const h=L(),d=dist(h.x,h.y,f.x,f.y)||1;for(let i=0;i<2;i++)part(h.x+(f.x-h.x)*rnd(0,1),h.y+(f.y-h.y)*rnd(0,1),.8,['#fff6dc','#6b5fd8'],1,.5,6,0,.5)}
    if(at(p,1)){const h=L();let s=null;const a0=Math.atan2(h.y-f.y,h.x-f.x)+(Math.random()<.5?1:-1)*rnd(1.3,2);for(const da of[0,.6,-.6,1.2,-1.2,2])if(!s||dist(s[0],s[1],h.x,h.y)<2.2)s=spot(f.x,f.y,a0+da,3.8)||s;if(!s){p.t=99;return}const o=tmp({k:'wcard',x:s[0],y:s[1],wd:'공격'});G.eat={o,t:7,f};toast('얼룩 삼키미가 ‘공격’을 삼켰다! 떨어진 낱말을 주워야 한다.');sfx('page');G.flash=.08;L().atk=null}
    for(let i=0;i<3;i++)if(at(p,1.2+i*.3)&&G.eat){const h=L();tele({sh:'circ',x:h.x,y:h.y,r:1.15,d:.8,dmg:dm*.7,by:f,cb:t=>{fx('ink',t.x,t.y,{s:220,d:.4});sfx('magic',.05)}})}}}}
  // 큰발이: 눈바위를 굴린다. 벽에 튕기고, 베면 베는 쪽으로 날아가 큰발이에게 되돌릴 수 있다
  if(n=='roll'){return{t:0,d:5.6,k:0,end(){bye(this.o)},up(p,dt){f.fr=p.t<.9?2:p.t<1.3?3:0;const h=L();
    if(at(p,.001)){say1(f,'크으응…!','#bfe6ff',38);sfx('roar');p.a=Math.atan2(h.y-f.y,h.x-f.x);faceTo(f,h.x-f.x,h.y-f.y);tele({sh:'line',x:f.x,y:f.y,an:p.a,r:7,wd:.75,d:.95,dmg:0,by:f})}
    if(at(p,.95)){const s=f.rage?8.6:7.2;p.vx=Math.cos(p.a)*s;p.vy=Math.sin(p.a)*s;p.o=tmp({k:'roll',x:f.x+Math.cos(p.a)*.9,y:f.y+Math.sin(p.a)*.9,ro:0});p.b=0;p.own=0;sfx('heavy');shake(8)}
    const o=p.o;if(!o||o.gone)return;const R=.62;let nx=o.x+p.vx*dt,ny=o.y+p.vy*dt,hit=0;if(blk(nx+Math.sign(p.vx)*R,o.y)){p.vx*=-1;nx=o.x;hit=1}if(blk(o.x,ny+Math.sign(p.vy)*R)){p.vy*=-1;ny=o.y;hit=1}o.x=nx;o.y=ny;o.ro+=(p.vx-p.vy)*dt*1.5;if(Math.random()<.6)part(o.x,o.y,.1,['#fff','#dff0ff'],1,1,6,0,.5);
    if(hit){p.b++;p.free=1;sfx('block');shake(5);part(o.x,o.y,.4,['#fff','#bfe6ff'],9,2.4,8)}if(dist(o.x,o.y,f.x,f.y)>2)p.free=1;
    if(!(p.cd>0)){if(h.atk&&!h.dead&&h.atk.t>=h.atk.s.t[0]*.6&&dist(h.x,h.y,o.x,o.y)<1.75){const l=Math.hypot(p.vx,p.vy)*1.18;p.cd=.5;p.own=1;let a=Math.atan2(h.dy,h.dx);const b=Math.atan2(f.y-o.y,f.x-o.x);if(Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))<.75)a=b;p.vx=Math.cos(a)*l;p.vy=Math.sin(a)*l;p.free=1;G.stop=.05;sfx('crit');shake(8);fx('hit',o.x,o.y,{s:200,d:.25,z:.5});pop(o.x,o.y,'반송!','#ffe27a',34,1.4)}}else p.cd-=dt;
    if(!p.own||p.cd<=0)for(const q of G.party)if(!q.dead&&dist(q.x,q.y,o.x,o.y)<R+.28&&!(p.hq&&p.hq.has(q))){(p.hq=p.hq||new Set).add(q);hurtHero(q,dm*1.05,o.x,o.y)}
    if(p.own&&p.free&&dist(o.x,o.y,f.x,f.y)<R+.75){o.gone=true;part(o.x,o.y,.6,['#fff','#bfe6ff','#8fc8ff'],30,4,9);sfx('boom');shake(16);G.flash=.08;f.hp=Math.max(1,f.hp-f.mhp*.035);f.stun=Math.max(f.stun,3);say1(f,'제 눈에 제가 맞았다!','#8dffa8',40);openChain(f,'stun');p.t=99;return}
    if(p.b>=(f.rage?6:4)||at(p,5.4)){o.gone=true;part(o.x,o.y,.5,['#fff','#bfe6ff'],18,3,8);sfx('block');p.t=99}}}}
  return P0(n,f,u)};
 // 기술이 어떻게 끝나든 꺼내 놓은 것을 치운다
 const b0=foe;foe=function(f,dt){const p=f.pat;b0(f,dt);if(p&&p.end&&(f.pat!==p||f.dead||f.stun>0))p.end();if(f.dead&&G.eat&&G.eat.f===f)eatEnd(0)};
 const eatEnd=v=>{const q=G.eat;if(!q)return;G.eat=null;bye(q.o);const u=L();if(v){sfx('star');u.cnt=Math.max(u.cnt||0,4);pop(u.x,u.y,'‘공격’을 되찾았다! 다음 한 방이 세진다','#ffe27a',30,2);fx('heal',u.x,u.y,{s:190,d:.4,z:.4})}else if(v===undefined)toast('흐려졌던 글자가 돌아왔다.')};
 const u0=update;update=function(dt){u0(dt);const q=G.eat;if(q){q.t-=dt;const u=L();if(!q.f||q.f.dead||q.o.gone||!G.ents.includes(q.o))eatEnd(0);else if(u&&!u.dead&&dist(u.x,u.y,q.o.x,q.o.y)<.9)eatEnd(1);else if(q.t<=0)eatEnd()}
  document.body.classList.toggle('noatk',!!G.eat);
  // 3-5: 두 번째 설인은 첫 설인이 지쳤을 때 온다. 백설도 왼쪽을 맡아 함께 싸운다
  if(G.stage&&G.stage.id=='3-4'&&MAP&&MAP.A.id=='pass'&&hasF('bk')&&!hasF('clr_bk')&&G.mode=='play'&&!(G.scr&&!G.scr.free)){const F=G.foes.filter(f=>f.e.g=='bk'&&!f.dead&&!f.gone);G.bkT=(G.bkT||0)+dt;if(!getF('bk2')){const y=G.foes.find(f=>f.e.g=='bk'&&f.e.t=='yeti'&&f.e.wait=='bk');if(!y||y.dead||y.hp<y.mhp*.45||G.bkT>22){setF('bk2');toast('눈보라 너머에서 하나가 더 온다!')}}
   const b=G.ents.find(e=>e.k=='npc'&&e.s=='baekseol'&&!e.gone);if(b&&F.length){b.at=(b.at===undefined?1.6:b.at)-dt;if(b.at<=0){const h=L();let t=null,m=6.5;for(const f of F){const d=dist(f.x,f.y,b.x+.5,b.y+.5)+(f===G.tgt?1.5:0);if(d<m){m=d;t=f}}if(t){b.at=2.7;const a=Math.atan2(b.y+.5-t.y,b.x+.5-t.x),s=spot(t.x,t.y,a,1.15);G.fx.push({n:'ghost',u:'h_baekseol',f:0,fl:b.flip,x:b.x+.5,y:b.y+.5,t:0,d:.4});if(s){b.x=s[0]-.5;b.y=s[1]-.5}b.flip=(t.x-b.x-.5)-(t.y-b.y-.5)<0;b.jump=.2;fx('sl_v',t.x,t.y,{s:230,d:.22,z:.45,r:rnd(-.5,.5)});part(t.x,t.y,.6,['#dff4ff','#9fd8ff','#fff'],10,2.6,7);sfx('swing');hitFoe(t,{hero:'baekseol',H:HERO.baekseol,st:Object.assign({},h.st,{crit:.1}),atk:h.st.atk,x:b.x+.5,y:b.y+.5,W:WPN[HERO.baekseol.wp]},1.5,{ch:1})}else b.at=.5}}}};
 const a0=startAtk;startAtk=function(u){if(G.eat&&u===L()){u.nx=0;if(!(G.eat.w>G.t)){G.eat.w=G.t+.8;pop(u.x,u.y,'…무엇을 하려고 했지?','#c9b8ff',26,2);sfx('block')}return}return a0(u)};
 const e0=enterArea;enterArea=function(...a){G.eat=null;G.bkT=0;document.body.classList.remove('noatk');return e0.apply(this,a)};
 const n0=entDraw;entDraw=function(x,e,P,vis,add){if(e.k!='lampq'&&e.k!='roll'&&e.k!='wcard')return n0(x,e,P,vis,add);const[X,Y]=P(e.x,e.y);if(!vis(X,Y,200))return;add(e.x+e.y,()=>{
   if(e.k=='lampq'){shadow(x,X,Y,30,.3);x.save();x.globalCompositeOperation='lighter';glow(X,Y-52,120+10*Math.sin(G.t*7+e.b0),'255,216,120',.75);x.restore();prop(x,'stlamp',X,Y+6,{s:.8})}
   else if(e.k=='roll'){shadow(x,X,Y+6,62,.5);x.save();x.strokeStyle='rgba(255,96,60,.9)';x.lineWidth=4;x.beginPath();x.ellipse(X,Y+4,58,29,0,0,7);x.stroke();x.translate(X,Y-40);x.rotate(e.ro);prop(x,'snrock',0,52,{s:1.35});x.restore()}
   else{const b=Math.sin(G.t*4)*6;shadow(x,X,Y+2,34,.3);x.save();x.globalCompositeOperation='lighter';glow(X,Y-30,96,'255,220,140',.55+.2*Math.sin(G.t*8));x.restore();cardDraw(x,X,Y-34+b,e.wd,1.15);popText(x,'▼',X,Y-84+b,30,'#ffe27a')}})};
 // 갈라진 대장: 가짜에는 그림자가 없다
 const f0=foeDraw;foeDraw=function(x,f,P){f0(x,f,P);if(f.pat&&f.pat.I)for(const q of f.pat.I){const s={x:f.x,y:f.y,e:f.e,fl:f.flip};const o=f.e.fake;f.x=q.x;f.y=q.y;f.e.fake=1;const p=f.pat,h=f.hp;f.pat=null;const d=q.dx!==undefined?q.dx-q.dy:(L().x-q.x)-(L().y-q.y);f.flip=d<0;f0(x,f,P);f.pat=p;f.x=s.x;f.y=s.y;f.flip=s.fl;f.e.fake=o}}}
MON.mothq.pat.push('lamps','lamps');MON.mirb.pat.push('four','four');MON.tomes.pat.push('eat','eat');MON.bigft.pat.push('roll','roll');
Object.assign(BSG,{mothq:'lamps',mirb:'four',tomes:'eat',bigft:'roll'});
// 파라오의 시곗바늘: 붉은 융단 위에서 잘 보이게 예고선을 청록으로
{const d0=drawTele;drawTele=function(x,t,P){d0(x,t,P);if(t.sh!='line'||!t.by||t.by.e.t!='sphinx')return;const k=clamp(t.t/t.d,0,1),[X,Y]=P(t.x,t.y);x.save();x.transform(HW,HH,-HW,HH,X,Y);x.rotate(t.an);const b=t.d-t.t<.25&&Math.floor(t.t/.08)%2;x.fillStyle=b?'rgba(230,255,255,.75)':`rgba(40,225,235,${.3+.2*k})`;x.fillRect(0,-t.wd,t.r,t.wd*2);x.fillStyle='rgba(190,255,255,.55)';x.fillRect(0,-t.wd,t.r*k,t.wd*2);x.strokeStyle='#eaffff';x.lineWidth=.075;x.strokeRect(0,-t.wd,t.r,t.wd*2);x.restore()}}

// ===== 곁가지 스테이지 8개: 저마다 규칙 하나, 이야기 하나 =====
const SUBU={},SUBF={},SUBE={},SUBL={},SUBO={};   // 매 순간 / 바닥 그림 / 서 있는 그림 / 빛(어둠 위) / 맨 위에 덮는 것
const inRc=(u,e)=>u.x>=e.x&&u.x<e.x+e.w&&u.y>=e.y&&u.y<e.y+e.h;
const putAll=(x,y)=>{for(const p of G.party){if(p.dead)continue;p.x=x;p.y=y;p.tr=[];p.vx=p.vy=p.kx=p.ky=p.lx=p.ly=0;p.dash=0;p.atk=null}G.safe=[x,y];part(x,y,.3,['#fff','#ffe9a8'],10,1.6,6,-1,.5)};
const note=n=>{sfx.n=n;sfx('note')};
const spin=(x,X,Y,a,f)=>{x.save();x.translate(X,Y);x.rotate(a);f();x.restore()};
{const g0=gimUp;gimUp=function(dt){g0(dt);const u=L();if(!u||!MAP)return;for(const e of G.ents)if(!e.gone&&SUBU[e.k])SUBU[e.k](e,u,dt)};
 const f0=gimFlat;gimFlat=function(x,P){f0(x,P);for(const e of G.ents)if(!e.gone&&!e.hide&&SUBF[e.k])SUBF[e.k](x,e,P)};
 const n0=gimEnt;gimEnt=function(x,e,X,Y,k,add,P){const f=SUBE[e.k];if(f){f(x,e,X,Y,k,add,P);return 1}if(SUBF[e.k]||SUBU[e.k])return 1;return n0(x,e,X,Y,k,add,P)};
 const l0=lights;lights=function(x,P,am){l0(x,P,am);for(const e of G.ents)if(!e.gone&&!e.hide&&SUBL[e.k])SUBL[e.k](x,e,P,am)};
 const h0=hint;hint=function(x,P){for(const e of G.ents)if(!e.gone&&SUBO[e.k])SUBO[e.k](x,e,P);h0(x,P)}}
const newK=(k,o={})=>{K[k]=Object.assign({solid:0},o)};
const bigT=(x,t,c='#fff6dc',y=VH*.27,s=42)=>popText(x,t,VW/2,y,s,c);

// ---------- 움직이는 과녁 ----------
newK('gal');newK('tgt');
SUBU.gal=(e,u,dt)=>{if(getF(e.set)||!hasF(e.f)||G.scr)return;const inn=inRc(u,e);
 if(!e.run){if(!inn){e.sw=0;return}if(!(u.W&&u.W.ranged)){if(!(e.nw>G.t)){e.nw=G.t+4;toast('활을 든 단풍이 앞장서야 한다. 초상화를 누르자.')}return}e.sw=(e.sw||0)+dt;if(e.sw>.7){e.run=1;e.n=0;e.t=e.time;e.fl=e.fl||0;sfx('alert');toast(e.say||`${e.time}초 안에 과녁 ${e.need}개!`)}return}
 e.t-=dt;if(e.t<4&&Math.floor(e.t)!=Math.floor(e.t+dt))sfx('tick');
 if(!inn||!(u.W&&u.W.ranged)){e.run=0;e.sw=0;toast(inn?'활을 든 단풍이 쏴야 한다. 처음부터 다시!':'사대를 벗어나면 처음부터 다시다.');sfx('fail');return}
 if(e.n>=e.need){e.run=0;setF(e.set);G.slow=.6;G.flash=.12;sfx('win');return}
 if(e.t<=0){e.run=0;e.sw=-1.4;e.fl++;sfx('fail');toast(e.fl>1?'과녁이 조금 느려졌다. 다시 해 보자!':'시간이 다 됐다. 다시!')}};
const galOf=e=>G.ents.find(q=>q.k=='gal'&&q.id==e.g);
const tgtAt=(e,T)=>{const p=e.p,n=p.length;if(n==1)return p[0];if(e.lp){let L_=0;const s=[];for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],d=dist(...a,...b);s.push(d);L_+=d}let q=(T/e.per+(e.ph||0))%1*L_;for(let i=0;i<n;i++){if(q<=s[i]){const a=p[i],b=p[(i+1)%n],k=q/s[i];return[lerp(a[0],b[0],k),lerp(a[1],b[1],k)]}q-=s[i]}return p[0]}const k=.5-.5*Math.cos((T/e.per+(e.ph||0))*6.2832);return[lerp(p[0][0],p[1][0],k),lerp(p[0][1],p[1][1],k)]};
SUBU.tgt=(e,u,dt)=>{const g=galOf(e);if(!g)return;const sp=1-.16*Math.min(3,g.fl||0);e.T=(e.T||0)+(e.dn>G.t?0:dt*sp);const[a,b]=tgtAt(e,e.T);e.fl_=a-e.x-(b-e.y)>.001?1:a-e.x-(b-e.y)<-.001?0:e.fl_;e.x=a;e.y=b;if(!g.run||e.dn>G.t||e.off)return;
 for(const p of G.pj)if(p.hero&&!p.dead&&!(p.hs&&p.hs.has(e))&&dist(p.x,p.y,a+.5,b+.5)<(e.rad||.66)){p.hs&&p.hs.add(e);p.dead=1;const X=a+.5,Y=b+.5;
  if(e.bad){g.n=Math.max(0,g.n-2);e.dn=G.t+1;sfx('fail');shake(6);pop(X,Y,'-2','#ff9a8a',40,1.6);if(!g.bs){g.bs=1;toast('우체통을 맞히면 두 개가 깎인다!')}}
  else{g.n+=e.pt||1;e.dn=G.t+(e.rs||1.5);sfx('crit');shake(5);G.stop=.03;fx('hit',X,Y,{s:170,d:.2,z:.6});part(X,Y,.7,['#fff','#ffe27a','#c98a4a'],10,2.4,7);pop(X,Y,Math.min(g.n,g.need)+'/'+g.need,'#ffd34a',36,1.6);if(e.run){e.T+=e.per*.08;sfx('leap')}}break}};
SUBO.gal=(x,e)=>{if(e.run)bigT(x,`${Math.min(e.n,e.need)} / ${e.need}   ${Math.ceil(e.t)}초`,e.t<4?'#ffb0a0':'#fff6dc')};
SUBF.gal=(x,e,P)=>{if(getF(e.set)||!hasF(e.f))return;x.save();x.beginPath();const c=[[0,0],[e.w,0],[e.w,e.h],[0,e.h]].map(([a,b])=>P(e.x+a,e.y+b));c.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.strokeStyle=e.run?'rgba(255,214,110,.95)':'rgba(255,246,220,.7)';x.lineWidth=4;x.setLineDash([14,10]);x.lineDashOffset=-G.t*(e.run?30:8);x.stroke();x.fillStyle='rgba(255,220,130,.1)';x.fill();x.restore()};
SUBF.tgt=(x,e,P)=>{if(e.run||e.p.length<2)return;x.save();x.lineCap='round';for(const[w,c]of[[9,'#4a3324'],[4,'#a9794c']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();e.p.forEach((q,i)=>{const[a,b]=P(q[0]+.5,q[1]+.5);i?x.lineTo(a,b+4):x.moveTo(a,b+4)});if(e.lp)x.closePath();x.stroke()}x.restore()};
SUBE.tgt=(x,e,X,Y,k,add)=>add(k,()=>{const d=e.dn>G.t,q=d?Math.min(1,(e.dn-G.t)*4,1):0;shadow(x,X,Y+2,30,.24);if(e.run){spr(x,'e1',d?3:Math.floor(G.t*7)%2,X+(d?rnd(-2,2):0),Y+4-Math.abs(Math.sin(G.t*9))*(d?0:6),e.fl_,{white:d&&e.dn-G.t>1.2?.6:0});prop(x,'i_stamp',X,Y-84+Math.sin(G.t*5)*3,{s:.6});return}
 const n=e.n||(e.bad?'mailbox':'dummyw');if(d&&!e.bad)spin(x,X,Y+8,-1.25*q,()=>prop(x,n,0,0,{s:e.sc||.95,a:.75}));else prop(x,n,X+(d?Math.sin(G.t*60)*3:0),Y+8,{s:e.sc||(e.bad?.8:.95)})});
// 과녁판이 켜져 있으면 화살이 가까운 과녁 쪽으로 살짝 끌린다(움직임을 앞질러 겨눈다)
{const s0=startAtk;startAtk=function(u){if(u===L()&&u.W&&u.W.ranged&&!u.atk){const g=G.ents.find(e=>e.k=='gal'&&e.run);if(g){let b=null,bs=.62;const A=Math.atan2(u.dy,u.dx);for(const e of G.ents)if(e.k=='tgt'&&e.g==g.id&&!e.bad&&!(e.dn>G.t)){const T=(e.T||0),d0=dist(u.x,u.y,e.x+.5,e.y+.5),[a,c]=tgtAt(e,T+.17+d0/13),an=Math.atan2(c+.5-u.y,a+.5-u.x),q=Math.abs(Math.atan2(Math.sin(an-A),Math.cos(an-A)));if(d0<8&&q<bs){bs=q;b=[a+.5-u.x,c+.5-u.y]}}if(b)faceTo(u,...b)}}return s0(u)}}

// ---------- 줄지어 따라오는 아기 우체통 ----------
newK('duck');newK('bpl',{flat:1});newK('rcart');
const DUK=()=>(G.dk=(G.dk||[]).filter(e=>G.ents.includes(e)));
const dkHome=e=>{let h=[e.hx,e.hy];for(const[f,x,y]of e.at||[])if(getF(f))h=[x,y];return h};
const dkOff=(e,m)=>{const l=DUK(),i=l.indexOf(e);if(i<0)return;for(const q of l.splice(i)){const h=dkHome(q);q.fly={t:0,x:q.x,y:q.y,hx:h[0],hy:h[1]}}if(m)toast(m)};
{const e0=enterArea;enterArea=function(...a){G.dk=[];G.dtr=[];G.brk=0;G.rec=null;const r=e0(...a);for(const e of G.ents)if(e.k=='duck'){if(e.hx===undefined){e.hx=e.x;e.hy=e.y}[e.x,e.y]=dkHome(e)}return r}}
const trAt=(u,d)=>{const T=G.dtr;let x=u.x,y=u.y;for(let i=T.length-1;i>=0;i--){const[a,b]=T[i],l=dist(x,y,a,b);if(l>=d){const k=d/(l||1);return[lerp(x,a,k),lerp(y,b,k)]}d-=l;x=a;y=b}return[x,y]};
SUBU.duck=(e,u,dt)=>{if(getF('ok')&&!e.fly){e.mv=0;return}const l=DUK();if(l.includes(e)&&!e.fly&&!G.scr){const X=e.x+.5,Y=e.y+.5;if(G.tele.some(t=>t.foe&&t.t>=t.d-.04&&inTele(t,X,Y,.1))||G.pj.some(p=>!p.hero&&!p.dead&&dist(p.x,p.y,X,Y)<.45)){sfx('hurt');pop(X,Y,'으앙!','#ffc0b0',34,1.4);dkOff(e,'아이들이 놀라 달아났다. 싸움부터 끝내자.');return}}if(e===G.ents.find(q=>q.k=='duck'&&!q.gone)){const T=G.dtr,z=T[T.length-1];if(z&&dist(z[0],z[1],u.x,u.y)>2)G.dtr=[];if(!z||dist(z[0],z[1],u.x,u.y)>.12)G.dtr.push([u.x,u.y]);if(G.dtr.length>90)G.dtr.shift()}
 if(e.fly){const f=e.fly;f.t+=dt*1.6;const k=Math.min(1,f.t);e.x=lerp(f.x,f.hx,k);e.y=lerp(f.y,f.hy,k);e.z=Math.sin(k*Math.PI)*1.3;if(k>=1){e.z=0;e.fly=null;e.w=G.t+.4}return}
 const i=l.indexOf(e);if(i<0){if(!G.scr&&!(e.w>G.t)&&hasF(e.f)&&dist(e.x+.5,e.y+.5,u.x,u.y)<.95){l.push(e);G.dk=l;sfx('talk');note(76+l.length*3);pop(e.x+.5,e.y+.5,e.cry||'통!','#ffd9c8',30,1.3);e.mv=0;if(l.length==1&&!G.run.st.dk1){G.run.st.dk1=1;toast('아기 우체통이 지나온 길을 그대로 밟고 따라온다.')}}return}
 const[a,b]=trAt(u,.98*(i+1)),ox=e.x,oy=e.y,d=dist(e.x+.5,e.y+.5,a,b),s=Math.min(1,d>1.5?dt*9:dt*22);e.x+=(a-.5-e.x)*s;e.y+=(b-.5-e.y)*s;const v=dist(ox,oy,e.x,e.y)/dt;e.mv=v>.4?Math.min(1,(e.mv||0)+dt*8):Math.max(0,(e.mv||0)-dt*8);if(e.mv>.2){const q=e.x-e.y-(ox-oy);if(Math.abs(q)>.004)e.flip=q<0}};
SUBE.duck=(x,e,X,Y,k,add)=>add(k,()=>{const h=e.mv?Math.abs(Math.sin(G.t*11+e.i))*9*e.mv:Math.max(0,Math.sin(G.t*2+e.i*1.7))*2,z=(e.z||0)*ZPX,hr=!e.fly&&!DUK().includes(e);shadow(x,X,Y+1,17,.24);spin(x,X,Y+3-h-z,e.fly?e.fly.t*6.28:Math.sin(G.t*11+e.i)*.1*(e.mv||0),()=>prop(x,'mailbox',0,0,{s:.56,flip:e.flip}));if(hr&&hasF(e.f)&&!G.scr)popText(x,(G.t+e.i)%3<1.5?'…':e.cry||'통',X,Y-58+Math.sin(G.t*3)*2,20,'#ffe9d8')});
SUBU.bpl=(e,u,dt)=>{e.on=getF(e.set)?1:DUK().some(q=>!q.fly&&dist(q.x,q.y,e.x,e.y)<.56)?1:0;if(e.on&&!e.o1){note(72+(e.nt||0)*4);part(e.x+.5,e.y+.5,.1,['#9fe8ff','#fff'],5,1,5,-1,.4)}e.o1=e.on;if(!e.ld||getF(e.set)||G.scr)return;const l=G.ents.filter(q=>q.k=='bpl'&&q.set==e.set);if(l.every(q=>DUK().some(z=>!z.fly&&dist(z.x,z.y,q.x,q.y)<.56)))e.ok=(e.ok||0)+dt;else e.ok=0;if(e.ok>.05){setF(e.set);sfx('star');G.flash=.1;for(const q of l)fx('pillar',q.x+.5,q.y+.5,{s:200,d:.6})}};
SUBF.bpl=(x,e,P)=>{const[X,Y]=P(e.x+.5,e.y+.5);prop(x,e.on?'tileSo':'tileS',X,Y);prop(x,'mailbox',X,Y+5,{s:.52,a:e.on?.25:.5});if(e.on){x.globalCompositeOperation='lighter';glow(X,Y,56,'160,230,255',.4);x.globalCompositeOperation='source-over'}};
// 광차: 정해진 길을 오가며 줄을 끊는다
SUBU.rcart=(e,u,dt)=>{if(G.scr)return;if(e.f&&!hasF(e.f)||e.stop&&getF(e.stop))return;const[a,b]=e.p,L_=dist(...a,...b);e.t=(e.t===undefined?(e.ph||0):e.t)+dt;const W=e.w8||1.5,T=L_/e.sp,C=2*(T+W);let q=e.t%C,k,m=1;if(q<W){k=0;m=0;e.wn=q>W-.6}else if(q<W+T)k=(q-W)/T;else if(q<2*W+T){k=1;m=0;e.wn=q>2*W+T-.6}else k=1-(q-2*W-T)/T;if(m)e.wn=0;const X=lerp(a[0],b[0],k),Y=lerp(a[1],b[1],k);if(m&&!e.m1)sfx('push');e.m1=m;e.x=X;e.y=Y;e.mv=m;if(!m)return;if(Math.random()<.3)part(X+.5,Y+.5,.05,['#d8c8a8'],1,.8,6,0,.4);
 for(const d of DUK())if(!d.fly&&dist(d.x,d.y,X,Y)<.8){sfx('hurt');shake(6);pop(d.x+.5,d.y+.5,'으앙!','#ffc0b0',34,1.4);dkOff(d,'줄이 끊겼다! 놀란 아이들이 돌아갔다.');break}
 if(dist(u.x,u.y,X+.5,Y+.5)<.85&&!(u.inv>0)&&!(u.dash>0)){hurtHero(u,60*DIFF.atk,X+.5,Y+.5)}};
SUBF.rcart=(x,e,P)=>{x.save();const[a,b]=e.p,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*.27,ny=dx/l*.27;x.strokeStyle='#5b4030';x.lineWidth=8;for(let i=0;i<=l;i+=.7){const X=a[0]+.5+dx*i/l,Y=a[1]+.5+dy*i/l,[p,q]=P(X-nx*1.7,Y-ny*1.7),[r,s]=P(X+nx*1.7,Y+ny*1.7);x.beginPath();x.moveTo(p,q);x.lineTo(r,s);x.stroke()}for(const s of[-1,1])for(const[w,c]of[[7,'#3d3a4a'],[3,'#b9bccb']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();const[p,q]=P(a[0]+.5+nx*s,a[1]+.5+ny*s),[r,t]=P(b[0]+.5+nx*s,b[1]+.5+ny*s);x.moveTo(p,q);x.lineTo(r,t);x.stroke()}x.restore()};
SUBE.rcart=(x,e,X,Y,k,add)=>add(k+1,()=>{const w=e.wn?Math.sin(G.t*50)*3:0;shadow(x,X,Y+4,46,.3);prop(x,'minecart',X+w,Y+10-(e.mv?Math.abs(Math.sin(G.t*24))*2:0),{s:.9});if(e.wn)popText(x,'!',X,Y-86,34,'#ff9a6a')});

// ===== 1-S3 도적단 과녁 축제 =====
stage('1-S3',{w:1,sub:1,no:'곁가지',n:'도적단 과녁 축제',lv:9,pos:[22,60],un:()=>!!SAVE.cl['1-5'],team:['danpung','haram'],nohard:1,par:330,start:['fest',8,25],d:'일 년에 하루, 도적단이 훔친 물건을 상품으로 내거는 날. 단풍은 맨 위 선반의 우표 한 장만 본다.',reward:'leaf',
 intro:function*(){yield mus('camp');yield wait(.3);yield say('kid','단풍 누나 왔다! 하람 형도! 도적단 과녁 축제야! 일 년에 한 번, 훔친 물건을 상품으로 거는 날!');yield say('danpung','훔친 걸 상품으로 주면 결국 돌려주는 거 아냐?');yield say('kid','어? …그러네?');yield say('grandma','쓸데없는 소리. 셋 다 이기면 맨 위 선반에서 하나 골라 가거라.');yield face('danpung',1,-1);yield say('danpung','저기, 저 보라색 우표.');yield say('haram','활시위도 있고 화살도 있는데 우표?');yield say('danpung','…예쁘잖아. 그냥.');yield say('grandma','바닥에 줄 그어 놓은 데가 사대다. 거기 서면 시작이야.')},
 outro:function*(){yield mus('sad');yield say(null,'축제가 끝난 자리에 등불만 남았다. 단풍이 그루터기에 앉아 봉투에 우표를 붙인다.');yield say('haram','누구한테 보내는 거야?');yield say('danpung','…몰라도 돼. 기다리는 게 질려서 내가 먼저 부치는 거야. 그것만 알아 둬.');yield say('haram','주소가 비어 있는데.');yield say('danpung','나도 몰라. 어디 추운 데를 돌아다니고 있겠지.');yield say('haram','그럼 이렇게 적자. “추운 데 어딘가, 멀리 다니는 분에게.”');yield say('danpung','그런 게 배달이 돼?');yield say('haram','우체부한테 맡기면 돼. 내가 들고 다닐게. 추운 데 갈 때까지.');yield wait(.5);yield say('danpung','…너, 누구냐고 또 물어보면 쏜다.')},
 areas:{fest:{name:'과녁 축제 마당',theme:'camp',music:'camp',w:58,h:36,make:A=>{
  // 첫째 마당
  A.o(8,25,5.6,4.6,'g').r(3,18,12,8,'g').r(5,18,8,3,'p').r(3,15,12,3,'w').r(3,10,12,5,'g');
  A.e('gal',5,18,{fw:8,fh:3,w:8,h:3,id:'a',set:'ga',need:6,time:40});
  A.es('tgt',[[5,12],[8,11],[11,12]],{g:'a',per:9}).ents.slice(-3).forEach((e,i)=>e.p=[[4+i*3.2,11.4-(i%2)*.9],[6.4+i*3.2,11.4-(i%2)*.9]]);
  // 이어지는 길과 둘째 마당
  A.p([[13,24],[21,24]],2.4,'d').r(20,18,14,10,'g').r(22,18,10,3,'p').r(20,15,14,3,'w').r(20,10,14,5,'g');A.r(17,20,1,9,'#').r(17,23,1,2,'d').e('gate',17,23,{f:'ga',ax:'x',fh:2});
  A.e('gal',22,18,{fw:10,fh:3,w:10,h:3,id:'b',set:'gb',f:'ga&clr_q',need:9,time:42});
  for(let i=0;i<4;i++)A.e('tgt',22+i*2,11,{g:'b',per:11,ph:i/4,lp:1,p:[[21,10.8],[32,10.8],[32,12.2],[21,12.2]]});
  for(let i=0;i<2;i++)A.e('tgt',24,13.6,{g:'b',bad:1,per:8.5,ph:i/2,p:[[21.4,13.7],[31.6,13.7]]});
  // 셋째 마당
  A.p([[32,24],[41,24]],2.4,'d').r(40,18,15,10,'g').r(42,18,11,3,'p').r(40,15,15,3,'w').r(40,9,15,6,'g');A.r(37,20,1,9,'#').r(37,23,1,2,'d').e('gate',37,23,{f:'gb',ax:'x',fh:2});
  A.e('gal',42,18,{fw:11,fh:3,w:11,h:3,id:'c',set:'gc',f:'gb&thief',need:4,time:50,say:'우표 도둑을 네 번 맞혀라!'});
  A.e('tgt',43,10,{g:'c',run:1,rs:1.1,rad:.6,per:15,lp:1,p:[[41,10],[45,10],[45,13.4],[49,13.4],[49,10],[53,10],[53,12.6],[47,11.6],[41,13.4]]});
  for(let i=0;i<3;i++)A.e('tgt',44,14.2,{g:'c',bad:1,per:10+i*2,ph:i/3,p:[[41.4,14.2],[53.4,14.2]]});
  A.e('npc',4,24,{s:'grandma',talk:['첫째 마당은 맛보기야. 과녁이 움직이는 쪽을 조금 앞질러 쏴.','우표? 옛날에 우편선 털다가 주웠지. 삼백 년 된 거라더라.']}).e('npc',6,27,{s:'kid',talk:['나도 해 봤는데 하나도 못 맞혔어. 활이 나보다 커.','빗나간 화살은 내가 다 주워 와. 용돈 벌이야.']});
  A.e('npc',28,25,{s:'lumber',talk:['둘째 마당에는 우체통이 지나다녀. 우체통을 쏘면 두 개 깎인다.','누가 우체통을 과녁에 섞었냐고? 두목이. 어려워야 재밌다나.']});
  A.e('stallp',11,28).e('starline',4,20).e('starline',21,27).e('bannerst',14,20).e('lantp',33,21).e('fruitst',31,27,{ko:-.1}).e('camp',50,26).e('starline',41,27).e('stump',46,26).e('toychest',5,29);
  en(A,'club',[[21,24],[25,23]],{g:'q'});en(A,'sling',[[23,26]],{g:'q'});en(A,'brute',[[47,23]],{g:'z',wait:'gc'});en(A,'sling',[[43,25],[51,24]],{g:'z',wait:'gc'});en(A,'bomber',[[49,26]],{g:'z',wait:'gc'});
  A.e('star',13,27).e('star',33,26).e('star',54,27,{f:'clr_z'}).e('chest',25,26,{f:'gb',loot:{gold:260,gem:40}});coins(A,[[6,23],[10,27],[15,24],[19,24],[29,22],[32,25],[39,24],[44,26],[52,22]]);
  A.on=[['ga',function*(){yield say('danpung','봤지? 여섯 발에 여섯 개!');yield say('haram','열두 발 쐈는데.');yield say('danpung','반은 바람 재려고 쏜 거야.');yield say('grandma','둘째 마당에는 우체통이 섞여 나온다. 두목 머리에서 나온 거야.');yield say('haram','우체통을 왜 쏴요!');yield say('grandma','그러니까 안 맞혀야지.')}],
   ['clr_q',function*(){yield say('danpung','구경꾼이 왜 덤벼? 줄 서서 하라고!');yield say('haram','상품이 탐났나 봐. 이제 사대가 비었어.')}],
   ['gb',function*(){yield say('kid','우와, 우체통 사이로 쐈어!');yield say(null,'그때 맨 위 선반에서 무언가가 반짝이며 사라졌다.');yield snd('dash');yield emo('danpung','!');yield say('grandma','도둑이야! 도둑이 도둑을 맞았네!');yield say('danpung','내 우표! 거기 서!');yield setC('thief')}],
   ['gc',function*(){yield say('danpung','잡았다! 우표 내려놔. 천천히. 구기지 말고.');yield mus('battle');yield say(null,'도망가던 도적의 친구들이 우르르 몰려나왔다.');yield say('haram','친구가 많네!')}],
   ['clr_z',function*(){yield mus('camp');yield say('danpung','휴. 안 구겨졌다.');yield say('haram','조금 탔는데.');yield say('danpung','…탄 데가 단풍잎 모양이잖아. 더 좋아.');yield setC('ok')}]];
  A.e('warp',47,24,{f:'ok',end:1})}}}});

// ===== 1-S4 아기 우체통 이사하는 날 =====
stage('1-S4',{w:1,sub:1,no:'곁가지',n:'아기 우체통 이사하는 날',lv:8,pos:[78,52],un:()=>!!SAVE.cl['1-4'],team:['tongtong'],nohard:1,par:330,start:['move',6,39],d:'숲 마을마다 새 우체통이 놓이는 날. 통통이 아기 우체통 네 대를 데리고 길을 나선다.',reward:'stamp',
 intro:function*(){yield mus('camp');yield wait(.3);yield say('postm','통통, 부탁하네. 오늘 이 아이들이 처음으로 마을에 나간다네.');yield say('tongtong','확인. 신입. 네 대. 통.');yield say('postm','아직 말을 못 하네. 앞사람 발자국만 보고 따라오니, 자네가 걷는 대로 줄이 생길 걸세.');yield say('tongtong','걷는 대로. 줄. …책임. 무겁다. 통.');yield say('postm','허허. 자네도 처음에는 그랬을 테지.')},
 outro:function*(){yield mus('sad');yield say(null,'네 대가 저마다 자리에 섰다. 통통이 마지막 한 대 앞에 오래 서 있다.');yield say('tongtong','교육. 마지막. 기다림에. 대하여.');yield say('tongtong','하루. 안 온다. 괜찮다. 백 년. 안 온다. 괜찮다.');yield say('tongtong','삼백 년. …왔다. 하람이. 세 번이나. 통.');yield wait(.5);yield say(null,'아기 우체통이 투입구를 열었다 닫았다. 처음으로 소리가 났다.');yield say(null,'“…통.”');yield wait(.6);yield say('tongtong','…합격. 통.');yield say(null,'돌아가는 길, 통통은 네 번 뒤를 돌아보았다. 대당 한 번씩이라고 했다.')},
 areas:{move:{name:'우체통 마을 가는 길',theme:'forest',music:'camp',w:44,h:46,make:A=>{
  // 첫째 마당: 두 대, 곧은 줄
  A.o(7,39,4.8,4,'g').r(8,34,12,9,'g').p([[6,39],[18,38]],2,'d');
  A.e('duck',10,41,{cry:'통',at:[['p1',22,27],['p2',30,15],['vil',9,8]]}).e('duck',12,35,{cry:'톡',at:[['p1',24,27],['p2',32,15],['vil',15,7]]});
  A.e('bpl',16,38,{set:'p1',ld:1,nt:0}).e('bpl',17,38,{set:'p1',nt:1});
  A.p([[18,36],[18,29]],2.4,'d').r(15,32,8,1,'#').r(17,32,2,1,'d').e('gate',17,32,{f:'p1',fw:2});
  // 둘째 마당: 세 대, 꺾인 줄. 광차가 길을 가로지른다
  A.r(14,20,16,12,'g').p([[18,30],[18,28],[27,24]],2,'d');A.e('duck',28,29,{cry:'틱',f:'p1',at:[['p1',28,29],['p2',34,16],['vil',8,13]]});
  A.e('rcart',15,25,{p:[[15,25],[28,25]],sp:4.6,w8:1.7,stop:'p2'});
  A.e('bpl',22,22,{set:'p2',ld:1,nt:0}).e('bpl',22,21,{set:'p2',nt:1}).e('bpl',23,21,{set:'p2',nt:2});
  A.p([[28,22],[34,19]],2.4,'d').r(30,17,1,14,'#').r(30,20,1,3,'d').e('gate',30,20,{f:'p2',ax:'x',fh:3});
  // 셋째 마당: 네 대, 둥글게 모이기. 광차 두 대
  A.r(26,4,16,16,'g').r(31,16,9,6,'g').o(36,18,4,3.4,'g');A.e('duck',39,19,{cry:'퉁',f:'p2',at:[['p2',39,19],['vil',17,12]]});
  A.e('rcart',27,13,{p:[[27,13],[40,13]],sp:5.2,w8:1.5,stop:'p3'}).e('rcart',27,10,{p:[[40,10],[27,10]],sp:4.4,w8:1.3,ph:1.6,stop:'p3'});
  A.es('bpl',[[33,6,{ld:1,nt:0}],[34,6,{nt:1}],[34,7,{nt:2}],[33,7,{nt:3}]],{set:'p3'});
  // 마을
  A.p([[27,6],[17,8]],3.2,'d').r(25,3,1,15,'#').r(25,5,1,3,'d').e('gate',25,5,{f:'p3',ax:'x',fh:3}).o(13,9,8,6,'g').o(8,12,4,4,'g').o(8,7,4,4,'g');
  A.e('mhouse',8,5).e('mhouse',16,5).e('rockhouse',6,12).e('d_bunt',12,6).e('planter',19,11).e('bench',11,13,{ko:-.1}).e('lamp',14,12);
  A.e('npc',13,40,{s:'postm',talk:['발판 그림을 잘 보게. 몇 대가, 어떤 모양으로 서야 하는지 다 그려져 있네.','급하게 돌면 줄도 급하게 돌지. 천천히 가 보게.']}).e('npc',20,29,{s:'lumber',talk:['저 광차, 내가 만들었어. 앞을 보는 법은 아직 못 가르쳤지. 줄이 길면 꼬리부터 조심해.','끝에 닿으면 잠깐 쉬어. 그때 건너면 돼.']});
  en(A,'sling',[[16,27],[27,22]],{g:'y2'});en(A,'bomber',[[24,23]],{g:'y2'});en(A,'moth',[[30,9],[38,8]],{g:'y3'});en(A,'brute',[[35,11]],{g:'y3'});
  A.e('star',3,40).e('star',15,21).e('star',40,5).e('chest',28,21,{loot:{gold:240,gem:40}}).e('chest',40,16,{f:'p2',loot:{gold:260}});coins(A,[[9,37],[14,41],[19,35],[17,30],[24,30],[20,22],[27,28],[33,20],[38,15],[30,8],[37,8],[21,8],[12,10]]);
  A.e('mush',19,41).e('stump',9,43).e('bigtree',27,30).e('log',15,28).e('berry',28,18).e('bigtree',40,21);
  A.on=[['p1',function*(){yield say('tongtong','두 대. 나란히. 합격. 통.');yield say(null,'북쪽 문이 열렸다. 풀숲에서 세 번째 아이가 고개를 내밀었다.')}],
   ['p2',function*(){yield say('tongtong','꺾어도. 안 흩어진다. 우수. 통.');yield say(null,'아기 우체통들이 투입구를 달각거렸다. 웃는 소리 같다.');yield say('tongtong','남은 신입. 한 대. 동쪽 마당.')}],
   ['p3',function*(){yield say(null,'네 대가 등을 맞대고 동그랗게 모였다. 바람이 불어도 한 대도 흔들리지 않는다.');yield say('tongtong','추운 날. 이렇게. 한다. 기억. 통.')}],
   ['vil',function*(){yield mus('camp');yield say('granny','어머, 우리 동네에 우체통이 생기는구나!');yield say('kid','형아 우체통이다! 얘는 내 거 할래!');yield doit(()=>{const S=[[9,8],[15,7],[8,13],[17,12]];G.dk=[];G.ents.filter(e=>e.k=='duck').forEach((e,i)=>{e.fly={t:0,x:e.x,y:e.y,hx:S[i][0],hy:S[i][1]};e.f='none'})});yield snd('leap');yield wait(1);yield say('granny','하나는 광장, 하나는 개울가, 하나는 우리 집 앞에 두자꾸나. 손주들 이름이 생각나면 바로 부치게. 그리고 하나는….');yield say('kid','언덕! 밤에 별이 제일 잘 보이는 데!');yield say('tongtong','언덕. 좋은 자리. 통.');yield setC('ok')}]];
  A.e('npc',12,8,{s:'granny',talk:['매일 닦아 주마. 겨울에는 목도리도 떠 줘야겠구나.']}).e('npc',14,10,{s:'kid',talk:['나 아직 글자는 몰라. 그림 그려서 넣을 거야. 우체통이 심심하지 않게!']});
  A.zone(8,3,13,13,{f:'p3',set:'vil'});A.e('warp',11,11,{f:'ok',end:1})}}}});

// ---------- 박자 무대 ----------
newK('bfl');
const bflC=(e,q)=>[e.x+q[0]+.5,e.y+q[1]+.5];
SUBU.bfl=(e,u,dt)=>{if(getF(e.set)||!hasF(e.f)||G.scr||G.fight)return;if(e.r===undefined){e.r=0;while(e.R[e.r]&&getF(e.set+'r'+e.r))e.r++;e.st=0;e.t=0}const R=e.R[e.r];if(!R)return;if(R.f&&!hasF(R.f))return;
 const inn=u.x>e.x-.4&&u.x<e.x+e.w+.4&&u.y>e.y-.4&&u.y<e.y+e.h+.4;if(!inn){if(e.st){e.st=0;toast('무대를 벗어났다. 처음부터 다시!');sfx('fail')}e.t=0;return}
 const iv=R.iv*(1+.1*Math.min(3,e.fl||0));e.t+=dt;
 if(!e.st){if(e.t>.6){e.st=1;e.t=-iv*3;e.i=0;e.n=0;e.gp=0;e.hit=0;e.show=R.echo?1:0;toast(R.say)}return}
 const b=Math.floor(e.t/iv);if(b!=e.b){e.b=b;sfx(b<0?'tick':b%4==0?'tock':'tick');if(b<0)pop(e.x+e.w/2,e.y+e.h/2,String(-b),'#ffe9a8',44,1.2)}
 const n=R.echo?Math.min(R.echo,R.N.length-e.gp):R.N.length,nq=j=>R.N[e.gp+j];
 if(e.show){if(e.i<n&&e.t>=(e.i+.5)*iv){const q=nq(e.i),[X,Y]=bflC(e,q);e.lt={q,t:G.t};note(R.mel?R.mel[e.gp+e.i]:79-q[1]*3+q[0]);part(X,Y,.2,['#ffd34a','#fff'],6,1.2,6,-1,.5);e.i++}if(e.t>=(n+.6)*iv){e.show=0;e.i=0;e.t=-iv*.6;e.hit=0;e.b=-1;pop(e.x+e.w/2,e.y+e.h/2,'네 차례!','#ffd34a',38,1.5)}return}
 if(e.i<n){const q=nq(e.i),T=(e.i+1)*iv,[X,Y]=bflC(e,q),on=Math.abs(u.x-X)<.72&&Math.abs(u.y-Y)<.72;if(e.t>T-.2&&on)e.hit=1;
  if(e.t>=T+(e.hit?0:.16)){const bl=(q[2]||[]).some(z=>Math.floor(u.x)==e.x+z[0]&&Math.floor(u.y)==e.y+z[1]);
   if(e.hit){e.n++;note(R.mel?R.mel[e.gp+e.i]:79-q[1]*3+q[0]);part(X,Y,.3,['#ffd34a','#fff','#ff9a4a'],10,1.8,7,-1,.6);fx('hit',X,Y,{s:130,d:.2,z:.2});e.lt={q,t:G.t};pop(u.x,u.y,pick(['좋아!','딱!','그거야!']),'#ffd34a',26,1.5)}
   else{sfx(bl?'fail':'block');pop(u.x,u.y,bl?'거긴 짝의 자리!':'늦었어!',bl?'#9fc8ff':'#ffb0a0',26,1.5);if(bl)e.n=Math.max(0,e.n-1)}e.i++;e.hit=0}return}
 e.gp+=n;if(e.gp<R.N.length){e.i=0;e.t=-iv*.6;e.show=1;e.b=-1;return}
 e.st=0;e.t=0;if(e.n>=R.need){setF(e.set+'r'+e.r);e.fl=0;e.r++;sfx('win');G.flash=.1;for(let k=0;k<5;k++)part(e.x+rnd(e.w),e.y+rnd(e.h),1.2,['#ffd34a','#ff8ab0','#8fe0ff','#fff'],8,2,7,2,1.2);if(!e.R[e.r])setF(e.set)}
 else{e.fl=(e.fl||0)+1;e.t=-1.2;sfx('fail');toast(`${e.n}/${R.need} 박수가 작다. 처음부터 다시!`)}};
SUBF.bfl=(x,e,P)=>{const R=e.R[e.r||0],act=e.st&&R&&!G.scr,iv=R?R.iv*(1+.1*Math.min(3,e.fl||0)):1,n=R&&R.echo?Math.min(R.echo,R.N.length-(e.gp||0)):R?R.N.length:0;const L_=[];for(let b=0;b<e.h;b++)for(let a=0;a<e.w;a++){const[X,Y]=P(e.x+a+.5,e.y+b+.5);if(X<-90||X>VW+90||Y<-60||Y>VH+60)continue;let on=0,ring=0,bl=0;
  if(act&&!R.echo)for(const j of[e.i,e.i+1]){const q=j<n&&R.N[j];if(!q)continue;const T=(j+1)*iv,k=(T-e.t)/iv;if(k>1.7||k<-.2)continue;if(q[0]==a&&q[1]==b){on=j==e.i?1:.45;ring=clamp(k,0,1.7)}if(j==e.i&&(q[2]||[]).some(z=>z[0]==a&&z[1]==b))bl=1}
  const lt=e.lt&&e.lt.q[0]==a&&e.lt.q[1]==b?clamp(1-(G.t-e.lt.t)/.6,0,1):0;prop(x,on==1||lt>.3?'tileSo':'tileS',X,Y);
  if(on||lt||bl||ring)L_.push([X,Y,on,lt,bl,ring]);}
 e.L_=L_};
SUBL.bfl=(x,e)=>{for(const[X,Y,on,lt,bl,ring]of e.L_||[]){if(bl)glow(X,Y,78,'70,130,255',.95);if(on)glow(X,Y,70,'255,190,80',.7*on);if(lt)glow(X,Y,110*lt+30,'255,230,150',.9*lt);
  if(ring>0){x.strokeStyle=`rgba(255,230,160,${on==1?1:.4})`;x.lineWidth=4;x.beginPath();x.ellipse(X,Y,26+42*ring,(26+42*ring)*HH/HW,0,0,6.3);x.stroke()}}};
SUBO.bfl=(x,e)=>{const R=e.R[e.r||0];if(e.st&&R&&!G.scr)bigT(x,e.show?'잘 보고 기억해!':`♪ ${e.n} / ${R.need}`,e.show?'#bfe8ff':'#fff6dc')};

// ---------- 돌아보는 고양이 석상 ----------
newK('gz',{solid:1});newK('yarn',{lab:'굴리기',act(e,u){if(e.rl)return;const l=Math.abs(u.dx)>Math.abs(u.dy)?[Math.sign(u.dx),0]:[0,Math.sign(u.dy)];e.rl=1;e.sx=e.sx||[e.x,e.y];e.v=l;e.d=0;e.lk2=1;sfx('push');u.pose=.3;u.pf=4}});
const gzSee=(e,u)=>{const ax=e.x+(e.fw||1)/2,ay=e.y+(e.fh||1)/2,n=Math.ceil(dist(ax,ay,u.x,u.y)*4);let lx=-1,ly=-1;for(let i=1;i<n;i++){const X=Math.floor(lerp(ax,u.x,i/n)),Y=Math.floor(lerp(ay,u.y,i/n));if(X==lx&&Y==ly)continue;lx=X;ly=Y;if(X>=e.x&&X<e.x+(e.fw||1)&&Y>=e.y&&Y<e.y+(e.fh||1))continue;if(X==Math.floor(u.x)&&Y==Math.floor(u.y))continue;if(MAP.A.at(X,Y)=='#'||MAP.solid[Y*MAP.w+X]>0)return false}return true};
SUBU.yarn=(e,u,dt)=>{if(!e.rl)return;if(e.rl==1){const s=5.2*dt,X=e.x+.5+e.v[0]*(s+.35),Y=e.y+.5+e.v[1]*(s+.35);if(blk(X,Y)||e.d>11){e.rl=2;e.t=4.6;sfx('talk')}else{e.x+=e.v[0]*s;e.y+=e.v[1]*s;e.d+=s}for(const g of G.ents)if(g.k=='gz'&&dist(g.x+.5,g.y+.5,e.x+.5,e.y+.5)<(g.yr||9)){if(!(g.dz>G.t)){pop(g.x+.5,g.y+.5,'…!','#ffc0f0',38,2.2);sfx('alert')}g.dz=G.t+4.6;g.dy_=e}}else{e.t-=dt;if(e.t<=0){fx('ink',e.x+.5,e.y+.5,{s:120,d:.3});[e.x,e.y]=e.sx;e.rl=0;e.lk2=0;part(e.x+.5,e.y+.5,.3,['#e08af0','#fff'],8,1.4,6,-1,.5)}}};
SUBE.yarn=(x,e,X,Y,k,add)=>add(k,()=>{shadow(x,X,Y+2,20,.26);spin(x,X,Y-14,e.rl==1?G.t*9*(e.v[0]-e.v[1]>0?1:-1):0,()=>prop(x,'yarnb',0,16,{s:.6}));if(!e.rl&&G.near!==e)glow(X,Y-12,34,'255,170,250',.25+.12*Math.sin(G.t*4))});
SUBU.gz=(e,u,dt)=>{if(G.scr||!hasF(e.f)||e.off&&getF(e.off)){e.ph=0;return}const Z={x:e.z[0],y:e.z[1],w:e.z[2],h:e.z[3]},inn=inRc(u,Z);if(e.ph===undefined||!inn){e.ph=0;e.t=1.2+(e.dl||0);e.lx=u.x;e.ly=u.y;if(!inn)return}
 if(e.dz>G.t){e.ph=3;return}if(e.ph==3){e.ph=0;e.t=e.a||2}
 e.t-=dt;const v=dist(u.x,u.y,e.lx,e.ly)/dt;e.lx=u.x;e.ly=u.y;
 if(e.ph==0){if(e.t<=0){e.ph=1;e.t=.62;sfx('tock');pop(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2,'?','#ffe27a',46,2.4)}}
 else if(e.ph==1){if(e.t<=0){if(e.fk&&Math.random()<e.fk&&!e.f1){e.f1=1;e.ph=0;e.t=.8+rnd(.8)}else{e.f1=0;e.ph=2;e.t=e.lk||1.3;e.gr=.16;sfx('alert');shake(3)}}}
 else{e.gr-=dt;if(e.t<=0){e.ph=0;e.t=(e.a||2)+rnd((e.b||3.2)-(e.a||2));return}
  if(e.gr<0&&(v>.45||u.atk)&&gzSee(e,u)){G.run.cau=(G.run.cau||0)+1;sfx('fail');shake(12);G.flash=.16;pop(u.x,u.y,'야옹!!','#ff8a7a',44,1.6);const h=e.home;for(const p of G.party){p.inv=1}putAll(h[0]+.5,h[1]+.5);for(const g of G.ents)if(g.k=='gz')g.ph=undefined;if(G.run.cau==3)toast('기둥이나 상자 뒤는 석상의 눈이 닿지 않는다.')}}};
SUBF.gz=(x,e,P)=>{if(!hasF(e.f)||e.off&&getF(e.off))return;const a=e.ph==2?.26:e.ph==1?.1+.08*Math.sin(G.t*22):0,u=L();if(!a||!u)return;x.save();x.beginPath();const[X0,Y0,w,h]=e.z;[[0,0],[w,0],[w,h],[0,h]].forEach(([p,q],i)=>{const[a,b]=P(X0+p,Y0+q);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.fillStyle=e.ph==2?`rgba(255,60,50,${a})`:`rgba(255,210,80,${a})`;x.fill();x.restore()};
SUBL.gz=(x,e,P)=>{if(e.ph!=2)return;const u=L();if(!u)return;const see=gzSee(e,u),[X,Y]=P(e.x+(e.fw||1)/2,e.y+(e.fh||1)/2),[a,b]=P(u.x,u.y);glow(X,Y-74,120,'255,80,50',.9);x.strokeStyle=see?'rgba(255,90,60,.6)':'rgba(255,200,160,.16)';x.lineWidth=see?8:4;x.beginPath();x.moveTo(X,Y-74);x.lineTo(a,b-30);x.stroke()};
SUBE.gz=(x,e,X,Y,k,add,P)=>add(k,()=>{shadow(x,X,Y+4,60,.3);const lk=e.ph==2,s=e.sc||1.15;prop(x,e.pr||'catstatue',X+(e.ph==1?Math.sin(G.t*44)*3:0),Y+16,{s,flip:e.ph==3?!e.flip:e.flip});if(e.ph==0||e.ph===undefined)popText(x,'z',X+34,Y-104+Math.sin(G.t*2)*5,26,'#cfd8ff');if(e.ph==3)popText(x,'♥',X,Y-120+Math.sin(G.t*6)*5,36,'#ff9ad8');if(lk){const u=L(),see=u&&gzSee(e,u);popText(x,see?'!':'…',X,Y-128,44,'#ff8a6a')}});

THEME.stgN=Object.assign({},THEME.desertN,{amb:[84,96,190,.62]});BACK.stgN=BACK.desertN;DRESS.stgN=DRESS.desertN;
// ===== 2-S2 루아의 관객 없는 리허설 =====
stage('2-S2',{w:2,sub:1,no:'곁가지',n:'루아의 관객 없는 리허설',lv:15,pos:[30,62],un:()=>!!SAVE.cl['2-3'],team:['rua','haram'],nohard:1,par:360,start:['reh',8,35],d:'큰 무대 공연을 하루 앞둔 밤. 루아가 아무도 없는 무대에서 혼자 연습하고 있다.',reward:'bow',
 intro:function*(){yield mus('sad');yield wait(.3);yield say('rua','어머, 들켰네. 연습하는 건 아무한테도 안 보여 주는데.');yield say('haram','내일이 큰 무대 공연이죠? 다들 기대하던데요.');yield say('rua','응. 삼 년을 내리 추다가, 처음으로 푹 쉬고 하는 공연이야. …그게 문제야.');yield say('haram','문제요?');yield say('rua','해가 안 질 때는 말이야, 박수가 작으면 다들 못 자서 그런 거라고 우겼거든. 이제 다들 푹 자고 오잖아. 핑계가 없어.');yield say('rua','자, 동그란 빛이 오그라들 때 그 칸에 서 있으면 돼. 하나, 둘, 셋에 시작!')},
 outro:function*(){yield mus(null);yield wait(.8);yield say(null,'마지막 음이 멎었다. 시장은 조용했다. 아무도 박수를 치지 않았다. 관객이 없으니까.');yield say('rua','…이 조용한 게 무서웠어. 삼 년 내내. 음악이 끊기면 다들 쓰러질까 봐, 쉬지 않고 췄거든.');yield say('haram','지금은요?');yield wait(.6);yield say('rua','다들 자고 있네. 코 고는 소리 들려? 저기 세 번째 집.');yield say('haram','들려요. 박자가 딱 맞는데요.');yield say('rua','후훗. 최고의 박수네.');yield mus('haru');yield say(null,'짝. 골목 끝에서 작은 소리가 났다. 꼬마 도마뱀이 잠옷 바람으로 서 있었다.');yield say('lizk','…하나도 안 졸았어. 진짜야.');yield say('rua','어머. 내일 공연의 첫 관객이다.')},
 areas:{reh:{name:'불 꺼진 무대 골목',theme:'stgN',music:'sad',w:48,h:44,make:A=>{
  A.o(8,35,5,4.4,'a').r(4,24,11,12,'b').p([[14,28],[22,24],[24,20]],2.6,'b').r(18,11,13,11,'b').p([[30,14],[36,16]],2.6,'b').r(33,9,13,18,'b').o(39,27,6,4,'a');
  A.e('bfl',7,27,{w:5,h:5,fw:5,fh:5,set:'f1',R:[{iv:1.15,need:6,say:'불이 오그라들 때 그 칸에 서 있자. 여섯 번!',N:[[2,2],[3,2],[3,1],[2,1],[1,1],[1,2],[1,3],[2,3]]},
   {iv:1.1,need:7,f:'t1',say:'파란 불은 짝의 자리. 노란 불만 밟자!',N:[[1,2,[[3,2]]],[1,1,[[3,1]]],[3,1,[[1,1]]],[3,2,[[1,2]]],[4,3,[[0,3]]],[3,4,[[1,4]]],[1,4,[[3,4]]],[0,3,[[4,3]]],[1,2,[[3,2]]],[3,2,[[1,2]]]]}]});
  A.e('bfl',21,13,{w:5,h:5,fw:5,fh:5,set:'f2',f:'f1&clr_h1&t2',R:[{iv:1,echo:3,need:9,say:'이번에는 먼저 보고, 똑같은 박자로 따라 추자.',N:[[2,3],[2,2],[2,1],[1,2],[2,2],[3,2],[3,3],[2,2],[1,1],[1,3],[2,3],[3,3]]}]});
  A.e('bfl',36,13,{w:7,h:5,fw:7,fh:5,set:'f3',f:'f2&clr_h2&t3',R:[{iv:.95,need:12,say:'진짜 무대! 노란 불만, 끝까지!',mel:[72,74,76,79,76,74,72,69,72,74,76,79,81,79,76,72],N:[[3,2],[4,2,[[2,2]]],[5,2,[[1,2]]],[5,1,[[1,1]]],[4,0,[[2,0]]],[3,0],[2,1,[[4,1]]],[1,2,[[5,2]]],[1,3,[[5,3]]],[2,4,[[4,4]]],[3,4],[4,3,[[2,3]]],[5,3,[[1,3]]],[4,2,[[2,2]]],[3,2],[3,1]]},
   {iv:.9,echo:4,need:9,f:'t4',say:'마지막. 불이 꺼져도 발은 기억한다.',mel:[76,79,81,84,83,79,76,74,72,76,79,84],N:[[3,3],[4,3],[4,2],[4,1],[3,1],[2,1],[2,2],[2,3],[3,3],[3,2],[3,1],[3,2]]}]});
  A.e('stageb',38,9,{solid:true,fw:2,fh:2}).e('stlamp',34,11).e('stlamp',45,11).e('stlamp',34,20).e('stlamp',45,20).e('starline',5,24).e('starline',19,12).e('starline',27,12).e('carpets',13,34).e('laundry',19,20).e('stent',42,28).e('mudhouse',28,18,{ko:-.3}).e('fountn',36,27).es('bench',[[41,22],[37,22],[33,23]]).e('well',5,38).e('teaset',12,38);
  en(A,'lizard',[[23,20],[26,19],[20,18]],{g:'h1',wait:'t2'});en(A,'pot',[[28,15]],{g:'h1',wait:'t2'});en(A,'scorp',[[37,22],[42,23]],{g:'h2',wait:'t3'});en(A,'lizard',[[35,25],[43,20]],{g:'h2',wait:'t3'});en(A,'sandg',[[39,24]],{g:'h2',wait:'t3'});
  A.e('star',3,36).e('star',30,20).e('star',44,29).e('chest',19,12,{f:'f2',loot:{gold:380,gem:40}});coins(A,[[6,33],[13,26],[17,26],[23,22],[29,12],[32,15],[35,22],[44,24],[38,30]]);
  A.on=[['f1r0',function*(){yield say('rua','잘하네! 그런데 이건 원래 둘이 추는 춤이야. 파란 불은 짝의 자리.');yield say('haram','짝은 누구였어요?');yield say('rua','없어. 언젠가 생길까 봐 비워 둔 거야. 삼 년째 비어 있으니까 밟지 마.');yield setC('t1')}],
   ['f1',function*(){yield say(null,'골목 안쪽에서 창문이 벌컥 열렸다.');yield say('lizm','지금이 몇 신데 쿵쿵거려! 겨우 잠들었단 말이다!');yield say('rua','어머, 미안해요! 저 안쪽 무대로 옮길게요!');yield say(null,'잠을 설친 도마뱀들이 베개를 들고 나왔다.');yield setC('t2')}],
   ['clr_h1',function*(){yield say('rua','다들 잠투정이 심하네. 베개로 맞으니까 아프지는 않다.');yield say('haram','저는 아팠는데요.')}],
   ['f2',function*(){yield say('rua','눈을 감아도 발이 가지? 그게 연습이야.');yield say('haram','루아 씨도 이렇게 외운 거예요?');yield say('rua','나는 졸면서 췄어. 삼 년 중에 일 년은 자면서 췄을걸.');yield say(null,'큰 무대 쪽에서 태엽 도는 소리가 난다. 밤에만 돌아다니는 녀석들이다.');yield setC('t3')}],
   ['clr_h2',function*(){yield say('rua','무대가 비었다. 조명은 내가 켤게. 고리 하나면 충분하지.')}],
   ['f3r0',function*(){yield say('rua','하아, 하아. 거의 다 왔어. 마지막 부분이 남았는데….');yield say('haram','왜 멈춰요?');yield say('rua','여기까지밖에 못 춰 봤거든. 늘 이쯤에서 누가 쓰러져서, 부축하러 내려갔어.');yield say('haram','오늘은 아무도 안 쓰러져요. 끝까지 춰요.');yield setC('t4')}],
   ['f3',function*(){yield wait(.6);yield setC('ok')}]];
  A.zone(0,0,48,44,{f:'ok',end:1,now:1,rep:1})}}}});

// ===== 2-S3 고양이 석상 앞을 지나가는 법 =====
stage('2-S3',{w:2,sub:1,no:'곁가지',n:'고양이 석상 앞을 지나가는 법',lv:17,pos:[64,24],un:()=>!!SAVE.cl['2-3'],team:['geomun'],nohard:1,par:330,start:['hall',15,73],d:'거문이 한밤중에 신전으로 숨어든다. 훔치러 가는 길이 아니다. 삼 년 전에 훔친 것을 돌려놓으러 간다.',reward:'ringg',
 intro:function*(){yield mus('sneak');yield wait(.3);yield say(null,'한밤의 신전. 그림자 하나가 품에 보자기를 안고 서 있다.');yield say('geomun','훔치는 건 오 분이면 된다. 돌려놓는 건 삼 년이 걸렸다.');yield say('geomun','저 석상, 뒤돌아 있을 때는 안 본다. 돌아보면 멈춘다. 숨도 멈춘다.');yield say('geomun','야간조 첫 수업이 그거다. 달리는 법이 아니라 멈추는 법.')},
 outro:function*(){yield tintS(0);yield mus('haru');yield say('sphinx','삼 년 동안 밤마다 찾았다냥. …밤이 없었지만 밤마다 찾았다냥.');yield say('geomun','미안하게 됐다. 비싼 물건인 줄 알았다. 신전에서 제일 안쪽에 있길래.');yield say('sphinx','제일 비싼 물건 맞다냥. 집사가 심부름 가기 전날 감아 준 거다냥.');yield wait(.5);yield say('geomun','…처벌은 달게 받지.');yield say('sphinx','굴려라냥.');yield say('geomun','뭐?');yield say('sphinx','실뭉치는 혼자 못 굴린다냥. 해 뜰 때까지 굴려라냥. 그게 벌이다냥.');yield say(null,'그날 신전에서는 새벽까지 무언가 구르는 소리가 났다.');yield say(null,'야간조 근무 일지에는 한 줄이 적혀 있다. “배달 완료. 수령인이 놓아 주지 않아 퇴근 지연.”')},
 areas:{hall:{name:'눈이 많은 복도',theme:'temple',music:'sneak',w:30,h:80,make:A=>{
  // 첫째 복도
  A.r(10,70,11,7,'t').r(9,55,13,15,'t');A.e('gz',15,54,{z:[9,56,13,12],home:[15,70],a:1.9,b:3,lk:1.3,off:'s1'});A.r(15,54,1,1,'t').r(19,51,2,5,'t').zone(18,52,4,3,{set:'s1'});A.es('candle',[[9,56],[21,56]]).e('spillar',9,62).e('spillar',21,62);
  // 가운데 방
  A.r(8,43,15,8,'t');en(A,'pot',[[11,45],[19,46]],{g:'m',wait:'met'});en(A,'lizard',[[13,48],[17,44]],{g:'m',wait:'met'});en(A,'sandg',[[15,45]],{g:'m',wait:'met'});
  A.r(14,40,2,3,'t').e('gate',14,41,{f:'clr_m',fw:2}).e('altar',10,49);
  // 둘째 복도: 석상 두 개, 기둥
  A.r(5,24,20,16,'t');for(const[x,y,w,h]of[[9,35,2,1],[15,35,3,1],[20,33,1,2],[11,31,2,1],[7,29,1,2],[16,30,1,2],[20,28,2,1],[12,27,2,1]])A.r(x,y,w,h,'#');
  A.e('gz',5,33,{z:[5,25,20,13],home:[14,38],a:2,b:3.2,lk:1.5,fk:.28,flip:1,off:'s2'}).e('gz',24,28,{z:[5,25,20,13],home:[14,38],a:2.4,b:3.6,lk:1.4,fk:.28,dl:1.7,off:'s2'});
  A.r(8,21,2,4,'t').zone(7,22,4,2,{set:'s2'});
  // 셋째 복도: 눈을 떼지 않는 석상과 실뭉치
  A.r(5,3,20,18,'t');A.r(5,11,6,1,'#').r(13,11,5,1,'#').r(20,11,5,1,'#');A.e('gz',14,3,{z:[5,4,20,15],home:[8,20],a:.8,b:1,lk:6,yr:18,off:'put',sc:1.4});
  A.e('yarn',12,19).e('yarn',22,19).e('yarn',15,12).e('crate',14,13).e('crate',16,13);
  A.e('npc',22,4,{s:'cush',pr:'cushion',mark:()=>getF('put')?null:'!',talk:()=>(function*(){if(getF('put')){yield say(null,'보라색 실뭉치가 방석 한가운데 앉아 있다.');return}yield say(null,'방석 위에 동그란 자국이 남아 있다. 삼 년째 아무것도 올려 두지 않은 모양이다.');yield say('geomun','…먼지 하나 없군. 매일 닦은 건가.');yield say(null,'거문이 보자기를 풀어 보라색 실뭉치를 내려놓았다.');yield doit(()=>{const e=G.ents.find(q=>q.pr=='cushion');G.ents.push({k:'npc',s:'yb',pr:'yarnb',x:e.x,y:e.y-.1,i:990,solid:false,ko:2,sc:.7})});yield snd('star');yield setC('put');yield wait(.5);yield tintS(1);yield say('sphinx','야옹.');yield emo('geomun','!');yield bossAt('sphinx','b3',1.1,18,6);yield say('geomun','……야옹.');yield say('sphinx','쥐인 척은 했어도 고양이인 척은 처음 본다냥.');yield setC('ok')})()});
  A.zone(8,43,14,8,{run:function*(){yield say('geomun','순찰대다. 항아리로 변장했군. 삼 년 전에는 내가 쓰던 수법인데.');yield setC('met')}});
  A.es('candle',[[8,44],[21,44],[5,24],[24,38],[5,20],[24,20]]).es('urn',[[24,24],[5,38]]).e('sarco',9,3);
  A.e('star',20,75).e('star',24,36).e('star',6,12).e('chest',21,49,{f:'clr_m',loot:{gold:380,gem:40}}).e('chest',24,4,{big:1,loot:{gold:520}});coins(A,[[12,72],[11,60],[19,64],[10,46],[20,48],[6,26],[18,33],[23,30],[9,14],[21,15]]);
  A.on=[['s1',function*(){yield say('geomun','하나. 저 녀석은 잘 졸았지. 다음부터가 진짜다.')}],['clr_m',function*(){yield say('geomun','조용히 처리했다. …조용했지? 조용했다고 하자.');yield say('geomun','다음 복도는 둘이 번갈아 본다. 게다가 돌아보는 척도 한다. 기둥 뒤로 붙어라.')}],
   ['s2',function*(){yield say('geomun','마지막 석상은 눈을 거의 안 뗀다. 대신 고양이다.');yield say('geomun','고양이는 구르는 걸 못 참지. 바닥에 실뭉치가 많은 이유가 있을 거다.')}]];
  A.zone(0,0,30,24,{f:'ok',end:1,now:1,rep:1})}}}});

// ---------- 눈보라와 냄새 길 ----------
newK('fog');newK('scent');newK('snpit');newK('icz');newK('mbx',{solid:1,lab:'배달',act(e){if(getF(e.set)||!hasF(e.f))return;runScr(e.go())}});
SFX.bark=t=>{tone(420,t,.07,'sawtooth',.2,210);noise(t,.06,.25,1100,1);tone(380,t+.13,.09,'sawtooth',.22,170);noise(t+.13,.07,.25,900,1)};
newK('husk',{lab:'짖어!',act(e,u){if(e.cd>0)return;e.cd=4;G.brk=4;G.brkT=G.t;e.hop=.5;sfx('bark');shake(4);pop(e.x+.5,e.y+.5,'멍! 멍!','#fff',40,1.6);
 for(const z of G.ents)if(z.k=='icz'&&!z.gone&&inRc(u,z)&&!(z.off&&getF(z.off))){sfx('rumble');const D=54*DIFF.atk*(1+(G.lv-1)*.12),drop=(x,y,d)=>{if(!blk(x,y))tele({sh:'circ',x,y,r:1.15,d,dmg:D,cb:t=>{sfx('ice');shake(5);part(t.x,t.y,.4,['#dff4ff','#8fd8ff','#fff'],14,2.6,8)}})};
  for(let i=0;i<3;i++)G.tasks.push({t:.35+i*.75,fn(){const q=L();if(q&&MAP.A.id==e.ar)drop(q.x,q.y,1.05)}});for(let i=0;i<6;i++){const a=rnd(6.3),r=2+rnd(4);G.tasks.push({t:.3+rnd(2),fn(){const q=L();if(q&&MAP.A.id==e.ar)drop(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,1.05)}})}}}});
SUBU.husk=(e,u,dt)=>{e.ar=MAP.A.id;if(G.brk>0)G.brk-=dt;if(e.cd>0)e.cd-=dt;if(e.hop>0)e.hop-=dt;if(G.scr)return;const ld=e.lead&&hasF(e.lead.f)&&!getF(e.lead.set),P_=ld?e.lead.p:null;let tx,ty,sp=5.4;
 if(P_){if(e.li===undefined){e.li=0;if(dist(e.x,e.y,u.x,u.y)>6){let b=0;P_.forEach((q,i)=>{if(dist(q[0],q[1],u.x,u.y)<dist(P_[b][0],P_[b][1],u.x,u.y))b=i});e.li=b;e.x=u.x-.5;e.y=u.y-.5}toast('뭉치가 짖지 않는다. 대신 앞장서서 걷기 시작했다.')}const q=P_[e.li],d=dist(e.x+.5,e.y+.5,q[0]+.5,q[1]+.5),du=dist(e.x,e.y,u.x-.5,u.y-.5);if(d<.3&&e.li<P_.length-1&&du<3.4)e.li++;else if(d<.3&&e.li==P_.length-1&&du<2.6){setF(e.lead.set);return}[tx,ty]=[q[0],q[1]];sp=du>4.4?0:3.5;e.wt=du>4.4&&(e.wt||0)+dt;if(e.wt>2.5){e.wt=.01;sfx('bark');pop(e.x+.5,e.y+.5,'멍?','#fff',30,1.5)}}
 else{const a=trAt2(u,1.15);tx=a[0]-.5;ty=a[1]-.5}
 const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);e.mv=0;if(d>8&&!P_){e.x=u.x-.5;e.y=u.y-.5}else if(d>.12&&sp){const l=Math.min(d,sp*(d>2&&!P_?1.6:1)*dt);e.x+=dx/d*l;e.y+=dy/d*l;e.mv=1;if(Math.abs(dx-dy)>.1)e.flip=dx-dy<0}
 let nb=0;for(const q of G.ents)if(q!==e&&!q.gone&&!q.hide&&K[q.k]&&K[q.k].act&&dist(q.x+.5,q.y+.5,u.x,u.y)<1.7&&!(q.k=='mbx'&&getF(q.set))&&!(q.k=='npc'&&!q.talk)&&!(q.k=='chest'&&q.open))nb=1;e.lk2=nb||e.cd>0||P_||getF(e.off)||G.foes.some(f=>!f.dead&&!f.gone&&f.aggro&&dist(f.x,f.y,u.x,u.y)<9)?1:0};
const trAt2=(u,d)=>{let x=u.x,y=u.y;for(let i=u.tr.length-1;i>=0;i--){const[a,b]=u.tr[i],l=dist(x,y,a,b);if(l>=d){const k=d/(l||1);return[lerp(x,a,k),lerp(y,b,k)]}d-=l;x=a;y=b}return[x-u.dx*d*.6,y-u.dy*d*.6]};
SUBE.husk=(x,e,X,Y,k,add)=>add(k,()=>{const h=e.mv?Math.abs(Math.sin(G.t*12))*7:e.hop>0?Math.sin(e.hop*12.5)**2*12:0;shadow(x,X,Y+1,30,.26);spr(x,...npcF('husky'),X,Y+3-h,e.flip,{qy:1+Math.sin(G.t*3)*.015})});
const scSt=e=>{if(e.S)return e.S;const S=[];for(let i=0;i<e.p.length-1;i++){const[a,b]=e.p[i],[c,d]=e.p[i+1],l=dist(a,b,c,d),n=Math.round(l/.8);for(let j=0;j<n;j++)S.push([lerp(a,c,j/n)+.5,lerp(b,d,j/n)+.5,Math.atan2(d-b,c-a)])}return e.S=S};
SUBU.scent=()=>{};
SUBU.snpit=(e,u,dt)=>{if(!hasF(e.f)||G.scr)return;const s=G.ents.find(q=>q.k=='scent'&&q.id==e.sc),S=scSt(s);if(!e.H){e.H=new Set();e.sh=e.sh||new Set();for(let y=e.y;y<e.y+e.h;y++)for(let x=e.x;x<e.x+e.w;x++){if(blk(x+.5,y+.5)||h2(x,y,97)>(e.dn||.62))continue;let m=99;for(const q of S)m=Math.min(m,dist(q[0],q[1],x+.5,y+.5));if(m<1.45||G.ents.some(q=>q!==e&&['chest','star','mbx','altar','npc','warp','stamp'].includes(q.k)&&dist(q.x,q.y,x,y)<1.3))continue;e.H.add(y*MAP.w+x)}}
 let bi=-1,bd=1.3;S.forEach((q,i)=>{const d=dist(q[0],q[1],u.x,u.y);if(d<bd){bd=d;bi=i}});if(bi>=0)e.sf=S[bi];
 const cx=Math.floor(u.x),cy=Math.floor(u.y);if(!e.H.has(cy*MAP.w+cx)||dist(u.x,u.y,cx+.5,cy+.5)>.46||u.inv>0&&u.dash<=0)return;if(u.dash>.12)return;e.sh.add(cy*MAP.w+cx);sfx('heavy');shake(10);part(cx+.5,cy+.5,.2,['#fff','#dff4ff'],20,2.6,9);pop(u.x,u.y,'푹!','#dff4ff',38,1.2);const t=e.sf||S[0];putAll(t[0],t[1]);const h=Math.round(u.mhp*.06);u.hp=Math.max(1,u.hp-h);u.inv=1;e.fl=(e.fl||0)+1;hud();if(e.fl==2)toast('뭉치 곁에서 버튼을 누르면 뭉치가 짖는다. 냄새 길이 잠깐 보인다.')};
SUBF.snpit=(x,e,P)=>{for(const k of e.sh||[]){const[X,Y]=P(k%MAP.w+.5,(k/MAP.w|0)+.5);x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(X,Y,40,21,0,0,6.3);x.fill();x.fillStyle='#4b6a94';x.beginPath();x.ellipse(X,Y+2,31,15,0,0,6.3);x.fill();x.fillStyle='#22344f';x.beginPath();x.ellipse(X,Y+5,25,10,0,0,6.3);x.fill()}};
SUBE.mbx=(x,e,X,Y,k,add)=>add(k,()=>{shadow(x,X,Y+2,34,.28);prop(x,e.n||'snmail',X,Y+8);if(!getF(e.set)&&hasF(e.f)&&!G.scr)prop(x,'i_letter',X,Y-84+Math.sin(G.t*4)*5,{s:.62})});
SUBO.fog=(x,e)=>{const u=L();if(!u)return;const on=getF(e.off)?0:1;e.a=lerp(e.a===undefined?on:e.a,on,DT*1.5);if(e.a<.02)return;const C=Math.max(0,Math.min(1,(G.brk||0)*1.2));e.r=lerp(e.r||e.rad||1,(e.rad||1)*(1+.45*C)*(G.scr?1.5:1),Math.min(1,DT*5));const px=isoX(u.x,u.y)-G.cam.x+VW/2,py=isoY(u.x,u.y)-G.cam.y+VH/2-30,R=(300+8*Math.sin(G.t*1.7))*e.r,k=.52;let g=DOT.wfog;if(!g){g=DOT.wfog=mkC(256,256);const z=g.getContext('2d'),h=z.createRadialGradient(128,128,34,128,128,126);h.addColorStop(0,'rgba(176,196,226,0)');h.addColorStop(.5,'rgba(172,193,224,.5)');h.addColorStop(1,'rgba(158,181,216,.97)');z.fillStyle=h;z.fillRect(0,0,256,256)}
 x.save();x.globalAlpha=e.a;const w=R*2,H=R*2*.72,l=px-w/2,t=py-H/2;x.drawImage(g,l,t,w,H);x.fillStyle='rgba(158,181,216,.97)';if(t>0)x.fillRect(0,0,VW,t+1);if(t+H<VH)x.fillRect(0,t+H-1,VW,VH-t-H+1);if(l>0)x.fillRect(0,Math.max(0,t),l+1,H);if(l+w<VW)x.fillRect(l+w-1,Math.max(0,t),VW-l-w+1,H);
 x.globalAlpha=e.a*.8;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();for(let i=0;i<46;i++){const X=((h2(i,3)*VW*1.4-G.t*(620+h2(i,7)*420))%(VW+240)+VW+240)%(VW+240)-120,Y=((h2(i,5)*VH*1.4+G.t*(170+h2(i,8)*90))%(VH+80)+VH+80)%(VH+80)-40;x.moveTo(X,Y);x.lineTo(X+34,Y-9)}x.stroke();x.restore()};
SUBO.scent=(x,e)=>{if(!hasF(e.f)||e.off&&getF(e.off)||!(G.brk>0))return;const u=L(),S=scSt(e);if(!u)return;let j0=0,bd=99;S.forEach((q,i)=>{const d=dist(q[0],q[1],u.x,u.y);if(d<bd){bd=d;j0=i}});if(bd>7)return;const T=G.t-G.brkT,fo=Math.min(1,G.brk);for(let j=j0;j<Math.min(S.length,j0+15);j++){const a=clamp((T-(j-j0)*.09)*5,0,1)*fo*(1-(j-j0)/18);if(a<=0)continue;const q=S[j],sd=j%2?.16:-.16,wx_=q[0]-Math.sin(q[2])*sd,wy_=q[1]+Math.cos(q[2])*sd,X=isoX(wx_,wy_)-G.cam.x+VW/2,Y=isoY(wx_,wy_)-G.cam.y+VH/2;x.globalCompositeOperation='lighter';glow(X,Y,30,'255,170,70',.5*a);x.globalCompositeOperation='source-over';x.globalAlpha=a;x.fillStyle='#b8601e';x.beginPath();x.ellipse(X,Y+2,9,6,0,0,6.3);for(const[p,r]of[[-10,-5],[-4,-9],[4,-9],[10,-5]]){x.moveTo(X+p+3.4,Y+r);x.ellipse(X+p,Y+r,3.4,3,0,0,6.3)}x.fill();x.globalAlpha=1}};

// ===== 3-S2 뭉치의 마지막 배달 길 =====
stage('3-S2',{w:3,sub:1,no:'곁가지',n:'뭉치의 마지막 배달 길',lv:19,pos:[40,40],un:()=>!!SAVE.cl['3-2a'],team:['mio','haram'],nohard:1,par:420,start:['road',7,58],d:'눈보라에 길이 지워졌다. 산 위 네 집으로 가는 길을 아는 건 이제 뭉치뿐이다.',reward:'fur',
 intro:function*(){yield mus('sad');yield wait(.3);yield npcAt('snowp',9,57);yield say('snowp','산 위에 네 집이 있어. 우편물이 삼 년 치나 밀렸는데, 길을 아는 사람이 없거든.');yield say('haram','전에는 누가 배달했어요?');yield say('snowp','뭉치네 할아버지. 바다 건너 병원으로 가시기 전까지는.');yield say(null,'뭉치가 일어나 눈보라 쪽으로 코를 내밀었다. 꼬리가 천천히 움직인다.');yield say('mio','…가고 싶대. 나 개 말 조금 알아. 꿈에서 배웠어.');yield say('snowp','눈 밑에 구덩이가 많아. 냄새 길에서 벗어나지 마. 뭉치가 짖으면 냄새가 잠깐 피어오를 거야.')},
 outro:function*(){yield mus('haru');yield say(null,'뭉치가 문 앞에 엎드렸다. 삼 년 동안 언덕에서 기다린 개가, 이번에는 집에서 기다린다.');yield say('mio','답장 써 줄까. 뭐라고 할래.');yield say('husky','…멍.');yield say('mio','“금방 와.” 래.');yield say(null,'미오가 뭉치의 앞발에 잉크를 묻혀 엽서에 꾹 눌렀다. 삐뚤어진 발도장이 하나 찍혔다.');yield say('mio','글자는 하얘져도 도장은 남아. 이거면 돼.');yield say('haram','바다 건너는 처음인데. 제일 빠른 배편으로 부칠게요.');yield wait(.4);yield say(null,'열흘 뒤 병원 창가에 엽서 한 장이 도착했다. 글자는 하얘지고 발도장만 남아 있었다. 할아버지는 그것만 보고도 한참을 웃었다.')},
 areas:{road:{name:'지워진 배달 길',theme:'pass',music:'sad',w:48,h:66,make:A=>{
  A.o(7,58,4.8,4,'n').r(3,38,24,20,'n').r(6,35,6,4,'n');
  A.e('scent',0,0,{id:'s1',f:'!m1',p:[[8,57],[12,53],[20,52],[23,47],[18,43],[11,45],[7,41],[8,37]]}).e('snpit',3,38,{fw:24,fh:18,w:24,h:18,sc:'s1',f:'!m1'});
  A.e('mbx',9,35,{set:'m1',go:()=>(function*(){yield snd('open');yield say('bear','누구야, 이 눈보라에. …뭉치? 뭉치 아니냐!');yield say('husky','멍!');yield say('bear','삼 년 만이네. 할아버지는? …그렇구나. 아직이구나.');yield say('bear','이거 가져가. 할아버지가 늘 받아 가시던 호밀빵이야. 뭉치 몫까지 두 개.');yield setC('m1')})()});
  // 고드름 골짜기
  A.p([[8,36],[8,28]],3.4,'n').r(4,29,10,1,'#').r(7,29,3,1,'n').e('gate',7,29,{f:'m1',fw:3,n:'gate'});
  A.r(4,14,38,15,'n');A.r(17,14,2,6,'#').r(27,22,2,7,'#').r(34,14,2,7,'#');
  A.e('scent',0,0,{id:'s2',f:'m1&!m3',p:[[8,28],[9,22],[14,19],[15,23],[21,24],[22,17],[25,16],[30,18],[31,25],[37,26],[39,21],[38,16]]}).e('snpit',4,14,{fw:38,fh:14,w:38,h:14,sc:'s2',f:'m1&!m3',dn:.5});
  A.e('icz',11,14,{fw:31,fh:15,w:31,h:15,off:'m3'}).es('icicle',[[13,14],[20,14],[25,22],[30,14],[33,28],[41,24]]);
  A.e('mbx',22,15,{set:'m2',go:()=>(function*(){yield snd('open');yield say(null,'문틈으로 긴 귀가 먼저 나왔다. 토끼 할머니다. 눈이 어두운지 코를 먼저 킁킁거린다.');yield say(null,'“이 냄새. 젖은 털에 눈 냄새. …뭉치로구나.”');yield say(null,'뭉치가 머리를 낮췄다. 주름진 앞발이 귀 뒤를 천천히 긁었다.');yield say(null,'“영감은 아직이고? 그래. 올 때까지 내가 네 몫 당근은 남겨 두마.”');yield say('mio','…뭉치, 당근 싫어하는데. 꼬리는 흔드네.');yield setC('m2')})()});
  A.e('mbx',39,15,{set:'m3',f:'m2',go:()=>(function*(){yield snd('open');yield say('fisher','이 날씨에 여기까지? 미쳤구먼. …뭉치가 앞장섰나. 그럼 말이 되지.');yield say('fisher','저 녀석, 앞이 안 보이는 날에도 우리 집 문을 정확히 세 번 긁었어. 십 년을 하루도 안 빼고.');yield say(null,'뭉치가 문을 세 번 긁었다. 북. 북. 북.');yield say('fisher','…그래. 그 소리다.');yield say('fisher','마지막 집은 조심해. 아무도 안 산 지 삼 년이라 고개에 별게 다 꼬였거든.');yield setC('m3')})()});
  // 고개: 싸움
  A.p([[40,16],[42,12],[42,8]],3.4,'n').r(36,12,10,1,'#').r(41,12,3,1,'n').e('gate',41,12,{f:'m3',fw:3}).o(39,6,7,4.4,'n');
  en(A,'hare',[[35,5],[43,5]],{g:'q',wait:'gq'});en(A,'hedge',[[37,8]],{g:'q',wait:'gq'});en(A,'yeti',[[38,4]],{g:'q',wait:'gq'});A.zone(38,3,7,7,{f:'m3',run:function*(){yield say('mio','…뭔가 있어. 안 자고 있어. 싫다.');yield setC('gq')}});
  // 마지막 길: 뭉치가 앞장선다
  A.p([[33,6],[26,8],[20,5],[13,8],[9,6]],4.4,'n').o(8,7,5,4,'n');A.r(31,2,1,9,'#').r(31,5,1,4,'n').e('gate',31,5,{f:'clr_q',ax:'x',fh:4});
  A.e('cabin',5,4).e('snlamp',10,4).e('sled',12,10).e('snbare',4,9);
  A.e('husk',6,57,{lead:{f:'clr_q',set:'hm',p:[[33,6],[29,7],[24,8],[20,6],[15,7],[11,8],[9,7]]},off:'hm'});
  A.e('mbx',8,5,{set:'m4',f:'hm',go:()=>(function*(){yield say(null,'눈을 털어 내자 우체통에 이름이 드러났다. “할아버지와 뭉치.”');yield say('haram','우리가 배달하던 네 번째 집이… 뭉치네 집이었어.');yield say(null,'안에 든 종이는 전부 하얗게 바래 있었다. 그런데 뚜껑 안쪽에 칼로 새긴 글씨가 있었다. 나무에 새긴 건 하얘지지 않는다.');yield say(null,'“이 집에 제일 먼저 올 사람에게.”');yield say(null,'“뭉치와 함께 왔다면, 저 녀석이 길을 기억한 거겠지요. 금방 온다고 했는데 금방이 조금 길어질 모양입니다.”');yield say(null,'“부탁이 하나 있습니다. 가끔 이 길을 같이 걸어 주세요. 일은 쉬어도 되는데, 길은 안 걸으면 잊히거든요.”');yield wait(.5);yield say('haram','…안 잊었어요. 하나도요.');yield setC('m4');yield setC('ok')})()});
  A.e('fog',0,0,{off:'hm',rad:1});
  A.e('npc',6,60,{s:'pengb',talk:['뭉치 곁에서 버튼을 누르면 짖어. 형 말은 안 들어도 그건 들어 줘.','짖고 나면 잠깐 쉬어야 해. 열세 살이잖아.']});
  A.e('altar',11,34).e('altar',44,9);A.e('star',25,40).e('star',5,16).e('star',34,8).e('chest',24,55,{loot:{gold:520,gem:40}}).e('chest',40,27,{loot:{gold:600}});coins(A,[[12,53],[20,51],[22,46],[12,45],[9,31],[14,20],[21,23],[30,19],[36,26],[42,14],[22,6],[14,7]]);
  A.on=[['m1',function*(){yield say('haram','한 집 끝! 다음은 골짜기예요.');yield say('mio','고드름 많네. 크게 짖으면 떨어지겠다.');yield say('haram','…안 짖으면 길이 안 보이는데요.');yield say('mio','짖고, 뛰어. 간단하네. 싫지만.')}],
   ['clr_q',function*(){yield say(null,'눈보라가 더 거세졌다. 이제는 하람의 장갑도 보이지 않는다.');yield say('haram','뭉치야, 냄새 나? …뭉치?');yield say(null,'뭉치는 짖지 않았다. 여기부터는 코가 아니라 몸이 아는 길이라는 듯이.')}],
   ['hm',function*(){yield mus('haru');yield say(null,'바람이 뚝 그쳤다. 눈 덮인 작은 집이 한 채 서 있다.');yield say('husky','…멍.');yield say('haram','여기가 네 번째 집이야?')}]];
  A.zone(0,0,48,66,{f:'ok',end:1,now:1,rep:1})}}}});

// ---------- 이웃까지 울리는 종 ----------
newK('lob',{solid:1,lab:'치기',act(e){if(e.cd>0||getF(e.set)||!hasF(e.f))return;if(e.fz){toast('꽁꽁 얼어서 직접 칠 수 없다. 이웃한 종을 울려야 한다.');sfx('block');e.sk=.3;return}const l=G.ents.filter(q=>q.k=='lob'&&q.set==e.set);e.cd=.35;e.sk=.5;note(60+(e.id*4)%25);const N_=[e,...l.filter(q=>e.nb.includes(q.id))];N_.forEach((q,i)=>G.tasks.push({t:i?.16:0,fn(){if(!getF(e.set)){q.on=q.on?0:1;q.sk=.4;part(q.x+.5,q.y+.5,1.2,q.on?['#ffd873','#fff']:['#8fd8ff','#5a7ab0'],8,1.6,6,-1,.5);if(i)note(67+(q.id*3)%12)}}}));G.lc=(G.lc||0)+1;
 G.tasks.push({t:.5,fn(){if(!getF(e.set)&&l.every(q=>(q.on?1:0)==(q.gl===undefined?1:q.gl))){setF(e.set);sfx('bell');sfx('star');G.flash=.2;shake(8);for(const q of l)fx('pillar',q.x+.5,q.y+.5,{s:260,d:.8})}}})}});
newK('lrs',{solid:1,lab:'처음으로',act(e){if(getF(e.set))return;for(const q of G.ents)if(q.k=='lob'&&q.set==e.set){q.on=q.i0;q.sk=.3}sfx('tock');toast('종을 처음 모습으로 되돌렸다.')}});
SUBU.lob=(e,u,dt)=>{if(e.i0===undefined)e.i0=e.on||0;if(e.cd>0)e.cd-=dt;if(e.sk>0)e.sk-=dt;if(getF(e.set))e.on=e.gl===undefined?1:e.gl};
SUBF.lob=(x,e,P)=>{if(!hasF(e.f))return;const l=G.ents.filter(q=>q.k=='lob'&&q.set==e.set),[X,Y]=P(e.x+.5,e.y+.5),u=L(),nr=G.near===e;x.save();x.lineCap='round';for(const b of e.nb){const q=l.find(z=>z.id==b);if(!q||q.id<e.id&&q.nb.includes(e.id)&&!nr)continue;const[A,B]=P(q.x+.5,q.y+.5);x.strokeStyle=nr?'rgba(255,216,115,.9)':'rgba(190,210,255,.34)';x.lineWidth=nr?7:4;x.setLineDash(nr?[]:[10,9]);x.beginPath();x.moveTo(X,Y);x.lineTo(A,B);x.stroke()}x.setLineDash([]);if(e.gl!==undefined){for(const[w,c]of[[13,'rgba(30,16,40,.75)'],[7,e.gl?'#ffd25a':'#4f8cf0']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.ellipse(X,Y+4,66,36,0,0,6.3);x.stroke()}}x.restore()};
SUBL.lob=(x,e,P)=>{if(!e.on||!hasF(e.f))return;const[X,Y]=P(e.x+.5,e.y+.5);glow(X,Y-44,130,'255,200,100',.62+.06*Math.sin(G.t*5+e.id))};
SUBE.lob=(x,e,X,Y,k,add)=>add(k,()=>{shadow(x,X,Y+3,40,.28);const a=e.sk>0?Math.sin(G.t*36)*.07*e.sk*2:0;spin(x,X,Y+8,a,()=>prop(x,e.on?'bellB':'bellC',0,0,{s:.86}));if(e.fz)prop(x,'icewall',X,Y+12,{s:.78,a:.5})});
SUBE.lrs=(x,e,X,Y,k,add)=>add(k,()=>{shadow(x,X,Y+3,26,.26);prop(x,'flipB',X,Y+6,{s:.8})});
// 격자 종 만들기: g는 [번호 → 칸], 이웃은 상하좌우
const bells=(A,set,x,y,w,h,st,o={})=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i,nb=[];if(i)nb.push(n-1);if(i<w-1)nb.push(n+1);if(j)nb.push(n-w);if(j<h-1)nb.push(n+w);A.e('lob',x+i*(o.st||3),y+j*(o.st||3),{set,id:n,nb,f:o.f,on:st?+st[n]:0,fz:(o.fz||[]).includes(n)?1:0,...(o.gl?{gl:+o.gl[n]}:{})})}};

// ===== 3-S3 세라가 잠근 종탑 =====
stage('3-S3',{w:3,sub:1,no:'곁가지',n:'세라가 잠근 종탑',lv:23,pos:[78,40],un:()=>!!SAVE.cl['3-5'],team:['sera','haram'],nohard:1,par:360,start:['twr',11,58],d:'별 교회 뒤편의 오래된 종탑. 세라가 삼 년 전 자기 손으로 문을 잠갔다.',reward:'bellc',
 intro:function*(){yield mus('archive');yield wait(.3);yield say('haram','교회 뒤에 이런 탑이 있었어요?');yield say('sera','제가 잠갔어요. 삼 년 전에요. 열쇠는 없어요. 대신 종을 전부 울려야 열린답니다.');yield say('haram','왜 잠갔는데요?');yield say('sera','…종지기에게는 규칙이 있어요. 배웅한 사람의 이야기는 옮기지 않는다. 옮기면 제 마음이 섞이니까요.');yield say('sera','저는 딱 한 번 어겼어요. 어긴 자리를 잠가 둔 거예요.');yield say('sera','종 하나를 치면 줄로 이어진 이웃까지 울려요. 켜진 건 꺼지고, 꺼진 건 켜지고요.')},
 outro:function*(){yield mus('haru');yield say('haram','이거… 제 이름이에요.');yield say('sera','두 번째 하람 님이 그러셨어요. 다음의 나한테는 말하지 말아 달라고요. 들으면 또 미안해할 거라고.');yield say('sera','그러겠다고 약속했어요. 그날 밤 여기 올라와서 종 안쪽에 새겼어요. 말은 안 했으니까요. 불을 맞게 켜야만 보이게요.');yield wait(.4);yield say('haram','규칙 어긴 거네요.');yield say('sera','네. 사십 킬로그램짜리 종보다 그게 더 무거웠어요.');yield say('haram','…고마워요. 어겨 줘서.');yield wait(.5);yield say(null,'세라는 탑의 문을 다시 잠그지 않았다. 그날 밤부터 고개를 넘는 사람들은 종탑의 불빛을 보고 길을 찾는다.')},
 areas:{twr:{name:'잠긴 종탑',theme:'lodge',music:'archive',w:26,h:64,make:A=>{
  A.r(5,46,14,14,'p').r(7,48,10,9,'k');for(let i=0;i<4;i++)A.e('lob',6+i*3,52-(i%2)*2,{set:'t1',id:i,nb:[i-1,i+1].filter(q=>q>=0&&q<4),on:0});
  A.r(11,42,3,4,'p').e('gate',11,44,{f:'t1',fw:3});
  A.r(4,28,17,14,'p').r(6,29,13,12,'k');bells(A,'t2',7,30,3,3,'000000000',{f:'t1',st:4});A.e('lrs',19,40,{set:'t2'});
  en(A,'frozen',[[7,36],[17,33]],{g:'h',wait:'t2'});en(A,'doll',[[12,31],[9,39],[16,38]],{g:'h',wait:'t2'});
  A.r(11,24,3,4,'p').e('gate',11,26,{f:'clr_h',fw:3});
  A.r(3,6,19,18,'p').r(5,8,15,15,'k');bells(A,'t3',6,10,3,3,'100000011',{f:'clr_h',st:5,fz:[1,4],gl:'010111010'});A.e('lrs',20,22,{set:'t3'});
  A.e('altar',5,40).es('snlamp',[[5,46],[18,46],[4,28],[20,28],[3,7],[21,7]]).es('candle',[[5,59],[18,59]]).e('shelf',4,33).e('bookpile',20,34).e('bench',6,57).e('bench',16,57);
  A.e('npc',12,8,{s:'grt',pr:'tablet',mark:()=>getF('t3')&&!getF('ok')?'!':null,talk:()=>(function*(){if(!getF('t3')){yield say(null,'종탑 한가운데 매끈한 돌판이 서 있다. 아무 글자도 없다. 빛이 모자란 걸까.');return}yield doit(()=>{G.flash=.3});yield snd('bell');yield say(null,'종 안쪽에 새긴 글자들이 빛을 타고 돌판 위에 모였다.');yield say(null,'“하람이라는 사람이 여기 있었다. 추운 사람을 보면 목도리부터 벗었다. 웃음이 헤펐다. 별을 봉투라고 부르면 국자라고 우겼다.”');yield say(null,'“종지기는 이 이야기를 옮기지 않기로 약속했다. 그래서 말하지 않고 새긴다.”');yield setC('ok')})()});
  A.e('star',17,48).e('star',5,29).e('star',20,8).e('chest',18,57,{loot:{gold:560,gem:40}}).e('chest',4,23,{f:'t3',loot:{gold:640}});coins(A,[[8,56],[14,48],[12,44],[6,34],[18,31],[12,37],[12,25],[8,20],[17,13]]);
  A.on=[['t1',function*(){yield say('haram','네 개 전부 울렸어요!');yield say('sera','첫 층은 문단속 정도예요. 위로 갈수록 저도 고집을 부렸거든요.')}],
   ['t2',function*(){yield say(null,'아홉 개의 종이 한꺼번에 울리자, 벽에서 하얀 것들이 떨어져 나왔다.');yield say('sera','소리에 깬 모양이에요. 삼 년 만의 손님이라 반가운가 봐요.');yield say('haram','반가운 얼굴이 아닌데요!')}],
   ['clr_h',function*(){yield say('sera','마지막 층은 전부 켜면 안 돼요. 바닥의 금빛 고리에는 켜고, 푸른 고리에는 꺼 두어야 해요.');yield say('haram','얼어 있는 종도 있네요.');yield say('sera','눈물이 떨어진 자리예요. …어머, 제가 방금 뭐라고 했나요?')}],
   ['t3',function*(){yield wait(.3);yield say(null,'가운데 다섯 개의 종이 별 모양으로 빛났다. 돌판에 무언가 비친다.')}]];
  A.zone(3,6,19,18,{f:'ok',end:1,now:1,rep:1})}}}});

// ---------- 어제의 나: 움직임을 기억했다가 그대로 되풀이한다 ----------
const GH=()=>G.ents.filter(e=>e.k=='recp'&&e.gh&&!(e.off&&getF(e.off))),recP=()=>Math.max(3,...GH().map(e=>e.gh.length/20))+1.1;
const ghAt=e=>{const l=e.gh;return l[Math.min(l.length-1,Math.floor((G.recT||0)*20))]};
const recEnd=(e,ok)=>{const r=G.rec;G.rec=null;if(!r)return;if(ok&&r.L.length>8){e.gh=r.L;sfx('shadow');toast(G.run.st.rc1?'어제가 되풀이된다.':'방금 한 일을 ‘어제’가 되풀이한다. 이제 오늘의 일을 하자!');G.run.st.rc1=1}G.recT=0;putAll(e.x+.5,e.y+.5);e.w=1;G.flash=.12};
newK('recp',{lab:'기억하기',lb:e=>G.rec&&G.rec.e===e?'그만':e.gh?'다시 기억':'기억하기',act(e,u){if(e.off&&getF(e.off))return;if(G.rec){if(G.rec.e===e&&G.rec.t>.6)recEnd(e,1);return}e.gh=null;G.recT=0;G.rec={e,t:0,L:[],k:0};u.x=e.x+.5;u.y=e.y+.5;sfx('bell');G.flash=.1;toast(`${e.dur}초 동안 움직임을 기억한다!`)}});
newK('gpl',{flat:1});
SUBU.recp=(e,u,dt)=>{e.lk2=e.off&&getF(e.off)||!hasF(e.f)?1:0;if(e!==G.ents.find(q=>q.k=='recp'))return;if(G.scr)return;const r=G.rec;G.recT=(G.recT||0)+dt;if(!r){if(GH().length&&G.recT>recP()){G.recT=0;for(const q of GH())fx('ink',ghAt(q)[0],ghAt(q)[1],{s:140,d:.3})}return}
 r.t+=dt;while(r.L.length<r.t*20)r.L.push([u.x,u.y,u.flip,u.fs||u.s,u.fr||0,u.z||0]);if(r.e.dur-r.t<3&&Math.ceil(r.e.dur-r.t)!=r.k){r.k=Math.ceil(r.e.dur-r.t);sfx('tick')}if(r.t>=r.e.dur)recEnd(r.e,1)};
SUBU.gpl=(e,u,dt)=>{if(e.lt&&getF(e.lt)){e.on=1;if(!getF(e.set))setF(e.set);return}const on=dist(u.x,u.y,e.x+.5,e.y+.5)<.62&&!u.dead||GH().some(q=>{const g=ghAt(q);return dist(g[0],g[1],e.x+.5,e.y+.5)<.62});if(on){if(!e.on){e.on=1;sfx('plate');setF(e.set)}e.ho=.22}else if(e.on&&!(e.lt&&getF(e.lt))){e.ho-=dt;if(e.ho<=0){e.on=0;setF(e.set,0);sfx('tock')}}};
SUBF.gpl=(x,e,P)=>{const[X,Y]=P(e.x+.5,e.y+.5);prop(x,e.on?'plateOn':'plate',X,Y+(e.on?3:0))};
SUBF.recp=(x,e,P)=>{if(!hasF(e.f))return;const[X,Y]=P(e.x+.5,e.y+.5),d=e.off&&getF(e.off),r=G.rec&&G.rec.e===e?G.rec.t/e.dur:e.gh?Math.min(1,(G.recT||0)/recP()):0;x.save();if(d)x.globalAlpha=.4;prop(x,e.gh?'tileSo':'tileS',X,Y,{s:1.35});x.translate(X,Y);x.scale(1,HH/HW*1.1);x.rotate(r*6.283+.75);prop(x,'chand',0,26,{s:.9});x.restore()};
SUBL.recp=(x,e,P)=>{if(e.off&&getF(e.off)||!hasF(e.f))return;glow(...P(e.x+.5,e.y+.5),90,e.gh?'110,210,255':'255,210,110',.5);if(e.gh){const g=ghAt(e);glow(...P(g[0],g[1],.5),74,'110,200,255',.5)}};
SUBE.recp=(x,e,X,Y,k,add,P)=>{if(!e.gh||e.off&&getF(e.off))return;const g=ghAt(e);add(g[0]+g[1]+.02,()=>{const[A,B]=P(g[0],g[1]);shadow(x,A,B,24,.2);spr(x,g[3],g[4],A,B+3-g[5]*ZPX,g[2],{a:.62});popText(x,'어제',A,B-92+Math.sin(G.t*3)*3,22,'#a8e4ff')})};
SUBO.recp=(x,e)=>{if(G.rec&&G.rec.e===e&&!G.scr)bigT(x,`기억하는 중  ${Math.ceil(e.dur-G.rec.t)}초`,'#ffe9a8')};

// ===== 4-S1 어제의 나와 함께 =====
stage('4-S1',{w:4,sub:1,no:'곁가지',n:'어제의 나와 함께',lv:29,pos:[34,30],un:()=>!!SAVE.cl['4-4'],team:['haram'],nohard:1,par:360,start:['clk',9,58],d:'봉인실 아래 태엽 방에서 누가 문을 두드린다. 문은 둘이 있어야 열린다. 하람은 혼자다.',reward:'compass',
 intro:function*(){yield mus('archive');yield wait(.3);yield say(null,'봉식 국장이 준 낡은 지도 끝에, 이름 없는 방이 하나 그려져 있었다.');yield say('haram','발판이 문이랑 너무 멀어. 이건 둘이 와야 하는 방이잖아.');yield say(null,'바닥의 시계판이 희미하게 빛난다. 위에 서자 익숙한 목소리가 귀 안쪽에서 들렸다.');yield say('eoje','…둘이면 되잖아.');yield say('haram','어제?');yield say('eoje','네가 방금 한 일은 벌써 어제 일이야. 그건 내 담당이고.')},
 outro:function*(){yield mus('haru');yield say(null,'문 안쪽은 작은 방이었다. 벽에 키를 잰 금이 두 줄 그어져 있다.');yield say('haram','아래는 첫 번째 나. 위에는 두 번째 나.');yield say(null,'그 위는 비어 있다. 바로 앞에 연필이 한 자루 놓여 있다.');yield say('haram','…혼자서는 못 재겠네. 그럼 이렇게.');yield say(null,'하람은 시계판 위에서 금을 긋는 시늉을 하고, 벽으로 달려가 등을 붙였다. 뒤따라온 ‘어제’가 똑같이 손을 뻗어 머리 위에 금을 그었다.');yield wait(.5);yield say('eoje','삼 년에 이 센티. 우유를 더 마셔.');yield wait(.3);yield say('haram','같이 재면 되잖아. 너도 와.');yield say('eoje','나는 매일 너보다 하루 작아. 잴 필요 없어.');yield say(null,'그래도 하람은 금 옆에 이름을 두 개 적었다. ‘오늘’과 ‘어제’.')},
 areas:{clk:{name:'이름 없는 태엽 방',theme:'clockw',music:'archive',w:40,h:64,make:A=>{
  // 첫째 방: 한 사람이 밟고, 한 사람이 지나간다
  A.r(4,50,22,12,'l').r(6,52,8,8,'e');A.e('recp',10,56,{dur:7,off:'r1'}).e('gpl',21,59,{set:'a1',lt:'r1'});A.r(8,46,3,4,'l').e('gate',8,48,{f:'a1',fw:3});A.zone(7,44,6,3,{set:'r1'});
  // 둘째 방: 문 두 개를 차례로
  A.r(4,32,30,14,'l').r(6,36,8,8,'e');A.e('recp',10,42,{dur:9,f:'r1&clr_h',off:'r2'}).e('gpl',7,34,{set:'b1',lt:'r2'}).e('gpl',17,34,{set:'b2',lt:'r2'});
  A.r(20,32,1,14,'#').r(20,39,1,3,'l').e('gate',20,39,{f:'b1',ax:'x',fh:3}).r(21,32,4,7,'#').r(21,42,4,4,'#').r(25,32,1,14,'#').r(25,39,1,3,'l').e('gate',25,39,{f:'b2',ax:'x',fh:3});A.zone(27,36,7,8,{set:'r2'});
  en(A,'doll',[[8,36],[14,38]],{g:'h',wait:'r1'});en(A,'stampg',[[11,37]],{g:'h',wait:'r1'});
  // 셋째 방: 셋이서 여는 문
  A.r(29,28,3,4,'l').e('gate',29,30,{f:'r2',fw:3});A.r(6,10,29,18,'l').r(17,15,11,9,'e');
  A.r(6,18,9,1,'#').r(14,19,1,9,'#').r(14,22,1,3,'l').e('gate',14,22,{f:'c1',ax:'x',fh:3});
  A.e('recp',21,21,{dur:8,f:'r2',off:'r3'}).e('recp',24,18,{dur:9,f:'r2',off:'r3'});
  A.e('gpl',32,25,{set:'c1',lt:'r3'}).e('gpl',9,25,{set:'c2',lt:'r3'}).e('gpl',22,12,{set:'c3',lt:'r3'});
  A.r(8,4,24,6,'#').r(18,5,8,5,'l').r(20,10,3,1,'l').r(15,9,14,1,'#').r(20,9,3,1,'l').e('gate',20,9,{f:'r3',fw:3});
  A.es('gclock',[[5,50],[24,50],[33,11],[15,11]]).es('pendul',[[4,33],[33,33]]).es('cog',[[24,58],[5,61]]).es('candle',[[6,52],[19,51],[7,27],[33,27],[18,6],[25,6]]).e('altar',33,41).e('desk',18,57);
  A.e('star',25,61).e('star',33,45).e('star',7,20).e('chest',31,33,{loot:{gold:760,gem:50}}).e('chest',12,20,{loot:{gold:800}});coins(A,[[6,60],[16,53],[23,55],[9,47],[5,45],[16,34],[30,42],[30,29],[33,20],[17,26],[9,22]]);
  A.on=[['r1',function*(){yield say('haram','지나왔다! 고마워, 어제.');yield say('eoje','나는 네가 하라는 대로 서 있었을 뿐이야.');yield say('haram','그게 제일 어려운 건데.');yield say(null,'태엽 뒤에서 종이 인형들이 삐걱거리며 일어났다.');yield mus('battle')}],
   ['clr_h',function*(){yield mus('archive');yield say('haram','이번엔 문이 두 개야. 연달아 열려야 해.');yield say('eoje','그럼 연달아 밟으면 되지. 나는 네 걸음을 한 발도 안 틀려.')}],
   ['r2',function*(){yield say('haram','발판이 세 개…. 셋이서 동시에 밟아야 하나 봐.');yield say('eoje','시계판도 두 개네. 내가 두 몫 할게.');yield say('haram','그게 돼?');yield say('eoje','버려진 게 두 번이잖아. 몫도 두 개야.');yield say('haram','…그 농담, 이제 해도 되는 거야?');yield say('eoje','이제는.')}],
   ['c1&c2&c3',function*(){yield doit(()=>{G.slow=.6;G.flash=.3});yield setC('r3');yield snd('bell');yield say(null,'발판 세 개에 세 사람이 섰다. 목도리 세 개가 똑같은 박자로 흔들렸다.');yield say('haram','…안녕. 셋이 다 모인 건 처음이네.')}]];
  A.zone(18,5,8,4,{f:'r3',end:1})}}}});

// ---------- 접수대: 손님의 말을 듣고 맡긴 물건을 찾아 준다 ----------
newK('desk');newK('cust',{solid:1,lab:'듣기',act(e){if(e.dn)return;runScr(function*(){yield say(e,e.q)}())}});
{const d0=deliver;deliver=function(e,u){if(e.k!='cust')return d0(e,u);const p=u.carry.e,D=G.ents.find(q=>q.k=='desk');u.carry=null;if(e.dn){p.gone=false;p.x=p.ox;p.y=p.oy;solidE(p,1);return}
  if(p.nm==e.wt){e.dn=1;e.lk2=1;e.want=undefined;sfx('star');fx('pillar',e.x+.5,e.y+.5,{s:240,d:.7});D.ok=(D.ok||0)+1;runScr(function*(){yield say(e,e.th);yield doit(()=>{e.lv=G.t;solidE(e,-1)})}())}
  else{p.gone=false;p.x=p.ox;p.y=p.oy;solidE(p,1);sfx('fail');D.ms=(D.ms||0)+1;runScr(function*(){yield say(e,pick(['음… 이건 제 것이 아닌데요.','비슷한데 아니에요. 이건 누구 거죠?','어머, 남의 걸 열 뻔했네요.']));if(D.ms%2==0){yield say('haru','괜찮아요. 이름표에 불을 한 번 더 켜 볼게요!');yield doit(()=>{D.nt=G.t+3.2;D.go=2})}}())}}}
const DSK=[
 {t:7,sh:0,sq:1,it:[['별사탕','i_dustjar'],['털장갑','parcel1'],['손목시계','u_gift'],['그림책','letterb']],cu:[['pengb','손이 시린 날 끼는 거! 날개에도 들어가게 크게 떴대.','털장갑','맞아! 이제 눈싸움해도 안 시려!'],['granny','자꾸 오 분씩 늦어서 고쳐 달라고 맡겼단다.','손목시계','째깍째깍. 이제 나만 안 늦으면 되겠구나.']]},
 {t:8,sh:0,sq:0,it:[['우산','parcel1'],['피리','parcel1'],['꽃씨','parcel1'],['안경','parcel1'],['초','parcel1'],['비누','parcel1']],cu:[['bear','비가 와도 빵이 안 젖는 거야. 접히고.','우산','이제 비 오는 날에도 빵을 나를 수 있겠군!'],['kid','땅에 묻어 놓고 내년에 보자고 인사하는 거!','꽃씨','내년에 꽃 피면 보여 주러 올게!'],['painter','안 보이던 게 보이는 겁니다. 코에 걸지요.','안경','오. 제 그림이 이렇게 생겼군요. …다시 그려야겠습니다.']]},
 {t:8,sh:3,sq:0,it:[['방울','parcel1'],['단추','parcel1'],['지도','parcel1'],['열쇠','parcel1'],['엽서','parcel1'],['등불','parcel1']],cu:[['lumber','외투에서 제일 작은데, 없으면 제일 추운 거.','단추','이거 하나 때문에 겨울이 길었어.'],['snowp','흔들면 내가 온 줄 아는 거. 나는 발소리가 안 나거든.','방울','딸랑! 이제 문 앞에서 녹을 때까지 안 기다려도 되겠다.'],['monk','길을 잃어도 괜찮게 해 주는 것이네.','지도','고맙네. 이제 마음 놓고 헤매겠어.']]}];
const DSP=[[6,8],[10,8],[14,8],[18,8],[8,12],[16,12]],CSP=[[7,20],[12,21],[17,20]];
function*deskGo(D,r){const R=DSK[r];yield doit(()=>{for(const q of G.ents)if(q.dk){if(!q.gone&&q.solid)solidE(q,-1);q.gone=true}G.ents=G.ents.filter(q=>!q.dk);D.r=r;D.ok=0;D.ms=0;D.go=0;const o=[...R.it.keys()].sort(()=>Math.random()-.5);const pl=R.it.length==4?DSP.slice(0,4):DSP;o.forEach((k,i)=>{const e={k:'pot',pid:'dk'+k,nm:R.it[k][0],n:R.it[k][1],x:pl[i][0],y:pl[i][1],ox:pl[i][0],oy:pl[i][1],i:950+k,solid:1,dk:1};G.ents.push(e);solidE(e,1);part(e.x+.5,e.y+.5,.4,['#ffe9a8','#fff'],8,1.4,6,-1,.5)});sfx('pickup');dkPush();D.nt=G.t+R.t+.6;D.n0=R.t});
 yield say('haru',r?'다음 짐이에요! 이름표를 잘 봐 두세요.':'선반의 이름표를 잘 봐 두세요. 별빛 잉크라서 금방 흐려지거든요.')}
const dkPush=()=>{for(const p of G.party)for(const q of G.ents)if(q.dk&&!q.gone&&q.solid&&!q.dn&&Math.floor(p.x)==Math.floor(q.x)&&Math.floor(p.y)==Math.floor(q.y)){p.y=Math.floor(q.y)+1.5;p.tr=[]}};
SUBU.desk=(e,u,dt)=>{e.lk2=1;for(const q of G.ents)if(q.dk&&q.k=='pot')q.lk2=e.go==2?0:1;if(e.r===undefined||e.r<0||G.scr)return;if(e.go<2){G.cam.hold=1;G.cam.tg={x:11.5,y:10};e.ch=1}else if(e.ch){e.ch=0;G.cam.hold=0;G.cam.tg=null}const R=DSK[e.r],I=G.ents.filter(q=>q.dk&&q.k=='pot');if(!e.go){if(G.t<e.nt)return;e.go=1;e.sn=0;e.st=G.t+.4;return}
 if(e.go==1){if(e.sn<R.sh){if(e.sw){const[a,b,A,B]=e.sw,k=clamp((G.t-e.s0)/1.05,0,1),q=k*k*(3-2*k),h=Math.sin(k*Math.PI)*1.5;a.x=lerp(A[0],B[0],q);a.y=lerp(A[1],B[1],q)+h*.5;b.x=lerp(B[0],A[0],q);b.y=lerp(B[1],A[1],q)-h*.5;if(k>=1){for(const[z,p]of[[a,B],[b,A]]){z.x=z.ox=p[0];z.y=z.oy=p[1];solidE(z,1)}dkPush();e.sw=null;e.sn++;e.st=G.t+.35}}
   else if(G.t>e.st&&!u.carry&&!I.some(z=>z.gone)){const a=pick(I),b=pick(I.filter(z=>z!==a));for(const z of[a,b])solidE(z,-1);e.sw=[a,b,[a.x,a.y],[b.x,b.y]];e.s0=G.t;sfx('push')}return}
  e.go=2;runScr(custIn(e,R));return}
 if(R.sq&&e.ok==1&&e.cn==1){e.cn=2;runScr(custIn(e,R));return}
 if(e.ok>=R.cu.length&&!e.fin){e.fin=1;const r=e.r;G.tasks.push({t:.6,fn(){e.fin=0;e.r=-1;for(const q of G.ents)if(q.dk&&q.k=='pot'&&!q.gone){solidE(q,-1);q.gone=true;part(q.x+.5,q.y+.5,.4,['#ffe9a8'],6,1.2,6,-1,.5)}setF('d'+(r+1))}})}};
function*custIn(D,R){const l=R.sq?[R.cu[(D.cn||1)-1]]:R.cu;if(R.sq&&!D.cn)D.cn=1;if(D.n0&&R.sh)yield say('haru','어머, 선반 바퀴가 풀렸네요! 짐이 섞였어요. …보셨죠?');yield snd('open');const E=[];yield doit(()=>{l.forEach((c,i)=>{const p=R.sq?CSP[1]:CSP[i],e={k:'cust',s:c[0],q:c[1],wt:c[2],th:c[3],want:'_',x:p[0],y:p[1],i:970+i+(D.cn||0)*4,solid:1,dk:1,t0:G.t,flip:false};G.ents.push(e);solidE(e,1);E.push(e)});dkPush()});yield cam(12.5,18,.6);for(const e of E){yield say(e,e.q)}yield camB();if(!R.sq)yield doit(()=>toast('잊었으면 다시 물어봐도 된다. 세 사람의 짐을 찾아 주자.'))}
SUBE.cust=(x,e,X,Y,k,add)=>add(k,()=>{const o=e.lv?clamp((G.t-e.lv)*1.4,0,1):0;if(o>=1){e.gone=true;return}const A=Math.min(1,(G.t-e.t0)*4)*(1-o);shadow(x,X,Y,26,.26*A);spr(x,...npcF(e.s),X,Y+3+o*20,e.flip,{qy:1+Math.sin(G.t*2.6+e.x)*.016,a:A});if(!e.dn&&!G.scr)popText(x,'?',X,Y-104+Math.sin(G.t*4)*4,34,'#7be8ff')});
SUBO.desk=(x,e)=>{const I=G.ents.filter(q=>q.dk&&q.k=='pot'&&!q.gone);if(!I.length)return;const l=(e.nt||0)-G.t,a=e.go&&!(l>0)?0:clamp(l*1.2,0,1);for(const q of I){const X=isoX(q.x+.5,q.y+.5)-G.cam.x+VW/2,Y=isoY(q.x+.5,q.y+.5)-G.cam.y+VH/2;if(a>.02){x.globalAlpha=a;cardDraw(x,X,Y-92+Math.sin(G.t*2+q.x)*3,q.nm,.95);x.globalAlpha=1}}if(!e.go&&l>0&&!G.scr)bigT(x,`이름표가 흐려지기까지 ${Math.ceil(l)}초`,'#ffe9a8',VH*.2,34)};

// ===== 4-S2 접수대의 하루 =====
stage('4-S2',{w:4,sub:1,no:'곁가지',n:'접수대의 하루',lv:30,pos:[52,84],un:()=>!!SAVE.cl['4-4'],team:['haram'],nohard:1,par:420,start:['desk',12,24],d:'짐꾼이 휴가를 간 날, 하루가 접수대 뒤 보관실까지 혼자 맡았다. 하람이 하루 동안 돕기로 했다.',reward:'bellc',
 intro:function*(){yield mus('lobby');yield wait(.3);yield say('haru','처음 뵙겠습니다! 오늘 도와주실 분이죠?');yield say('haram','네. 하람이에요. 오늘도 잘 부탁드려요.');yield say('haru','오늘도요? 후후, 오늘이 처음인데요.');yield say('haru','여기는 맡긴 물건을 돌려 드리는 창구예요. 손님은 물건 이름을 잘 안 말해요. 다들 오래 맡겨 두셔서, 기억이 이름보다 먼저 나오거든요.');yield say('haru','그러니까 잘 들어 주세요. 그게 일의 전부예요.')},
 outro:function*(){yield mus('sad');yield say(null,'상자 안에는 작은 수첩이 가득했다. 하루에 한 권씩. 전부 다른 날의 하루가 쓴 것이다.');yield say('haru','“오늘은 비가 왔다. 우산을 찾으러 온 곰이 웃었다.” …제 글씨네요.');yield say('haru','“오늘은 아무도 안 왔다. 두건 쓴 사람이 옥상에서 한참 보다가 갔다. 내일의 나에게. 또 보이면 먼저 손을 흔들 것.”');yield say('haram','……흔들었어요?');yield say('haru','모르겠어요. 다음 권에 있을까요?');yield wait(.4);yield say(null,'다음 권 첫 장에는 이렇게 적혀 있었다. “흔들었다! 도망갔다. 두건이 벗겨질 뻔했다.”');yield mus('haru');yield say('haru','매일 읽을래요. 하루에 한 권씩. 삼 년 치면… 삼 년 동안 심심하지 않겠네요.');yield say('haram','같이 읽어요. 매일 올게요.');yield say('haru','그럼 적어 둬야지. “하람 씨, 매일 온다고 함. 처음 듣는 척할 것.”')},
 areas:{desk:{name:'접수대 뒤 보관실',theme:'office',music:'lobby',w:26,h:32,make:A=>{
  A.r(4,6,18,12,'p').r(6,8,14,8,'k').r(4,18,18,9,'o');A.e('desk',12,14,{});
  A.e('npc',12,16,{s:'haru',mark:()=>{const D=G.ents.find(q=>q.k=='desk');return D&&(D.r===undefined||D.r<0)&&!getF('d3')?'!':null},talk:()=>(function*(){const D=G.ents.find(q=>q.k=='desk'),n=['d1','d2','d3'].findIndex(k=>!getF(k));if(n<0){yield say('haru','마지막 상자 하나가 남았네요. 저기 창가에요.');return}if(D.r>=0){yield say('haru','천천히 하세요. 손님들도 급하지 않아요. 몇 년을 맡겨 두셨는걸요.');if(D.go==2&&D.nt<G.t){yield say('haru','이름표에 불을 한 번 더 켜 드릴까요?');yield doit(()=>{D.nt=G.t+2.6})}return}D.cn=0;yield*deskGo(D,n)})()});
  A.es('shelf',[[4,6],[8,6],[15,6],[19,6]]).es('counter',[[8,17,{fw:1}],[16,17]]).e('clock',21,8).es('plant',[[4,26],[21,26]]).e('nightf',4,17).es('bench',[[6,25],[18,25]]).e('mailbox',21,19).e('candle',4,10);
  A.e('npc',20,14,{s:'bx',pr:'rcrate',mark:()=>getF('d3')&&!getF('ok')?'!':null,talk:()=>(function*(){if(!getF('d3')){yield say(null,'구석에 놓인 낡은 상자다. 이름표 자리가 비어 있다.');return}yield say('haram','이건 이름표가 없는데요. 누가 맡긴 거예요?');yield say('haru','글쎄요. 저도 처음 보는… 어?');yield say(null,'하루가 상자 바닥을 뒤집어 보았다. 작은 글씨가 적혀 있다.');yield say('haru','“맡긴 사람. 나. 찾을 사람. 나중의 나.”');yield setC('ok')})()});
  A.e('star',4,20).e('star',20,10).e('star',21,24,{f:'d2'}).e('chest',5,14,{f:'d3',loot:{gold:900,gem:60}});coins(A,[[6,19],[9,24],[15,24],[19,21],[7,14],[13,10],[17,15]]);
  A.on=[['d1',function*(){yield say('haru','두 분 다 웃으면서 가셨어요! 잘 들어 주셨네요.');yield say('haram','어떻게 매일 이걸 해요? 어제 일도 기억이 안 나는데.');yield say('haru','그러니까 오늘 손님 말을 안 놓치죠. 저한테는 오늘밖에 없는걸요.');yield say('haru','다음은 세 분이 한꺼번에 오신대요. 준비되면 말해 주세요!')}],
   ['d2',function*(){yield say('haram','하루 씨는 안 힘들어요? 매일 처음인 거.');yield say('haru','음. 가끔 손이 먼저 움직일 때가 있어요. 모르는 사람 모자를 바로잡아 준다거나.');yield say('haram','…그거 좋은 버릇이에요.');yield say('haru','그렇죠? 마지막 짐이에요. 바퀴 달린 선반이라 조금 불안하지만요.')}],
   ['d3',function*(){yield say('haru','끝! 오늘 맡은 짐은 전부 주인을 찾았어요.');yield say('haram','저 구석에 상자가 하나 남았는데요?')}]];
  A.zone(4,6,18,21,{f:'ok',end:1,now:1,rep:1})}}}});

Object.assign(GOAL,{'1-S3':[['ga','첫째 사대에 서서 과녁 맞히기'],['clr_q','길을 막은 구경꾼 도적 물리치기'],['gb','둘째 사대에서 우체통 사이로 과녁 맞히기'],['gc','셋째 사대에서 우표 도둑 맞히기'],['clr_z','도둑의 친구들 물리치기'],[0,'푸른 별 발판으로 가기']],
 '1-S4':[['p1','아기 우체통 두 대로 발판 그림 완성하기'],['p2','세 대로 꺾인 그림 완성하기'],['p3','네 대로 동그란 그림 완성하기'],['vil','서쪽 마을로 가기'],[0,'푸른 별 발판으로 가기']],
 '2-S2':[['f1r0','첫 무대에서 박자에 맞춰 춤추기'],['f1','파란 불을 피해 다시 추기'],['clr_h1','잠투정하는 도마뱀 달래기'],['f2','안쪽 무대에서 보고 따라 추기'],['clr_h2','큰 무대의 불청객 물리치기'],['f3','큰 무대에서 끝까지 추기'],[0,'마지막 음까지']],
 '2-S3':[['s1','석상이 돌아보면 멈추면서 복도 지나기'],['clr_m','항아리로 변장한 순찰대 물리치기'],['s2','기둥에 숨으며 석상 두 개 지나기'],['put','실뭉치를 굴려 석상의 눈길을 돌리고 방석으로 가기'],[0,'…야옹']],
 '3-S2':[['m1','뭉치를 짖게 해서 냄새 길을 따라 첫 번째 집으로'],['m2','고드름 골짜기에서 두 번째 집 찾기'],['m3','골짜기 끝 세 번째 집 찾기'],['clr_q','고개를 막은 녀석들 물리치기'],['hm','앞장선 뭉치를 놓치지 않고 따라가기'],['m4','네 번째 집 우체통 열어 보기'],[0,'뭉치의 답장']],
 '3-S3':[['t1','첫 층의 종 네 개를 모두 켜기'],['t2','둘째 층의 종 아홉 개를 모두 켜기'],['clr_h','깨어난 것들 물리치기'],['t3','금빛 고리의 종만 켜기'],['ok','돌판 살펴보기'],[0,'종탑의 불빛']],
 '4-S1':[['r1','시계판에서 움직임을 기억시켜 문 지나가기'],['clr_h','깨어난 종이 인형 물리치기'],['r2','‘어제’와 함께 문 두 개를 연달아 열기'],['r3','‘어제’ 둘과 함께 발판 세 개를 동시에 밟기'],[0,'열린 문으로 들어가기']],
 '4-S2':[['d1','하루에게 말을 걸고 손님 두 명의 짐 찾아 주기'],['d2','한꺼번에 온 손님 세 명의 짐 찾아 주기'],['d3','섞여 버린 선반에서 짐 찾아 주기'],['ok','이름표 없는 상자 살펴보기'],[0,'하루의 수첩']]});
WORLD[1].st.push('1-S3','1-S4');WORLD[2].st.push('2-S2','2-S3');WORLD[3].st.push('3-S2','3-S3');WORLD[4].st.push('4-S1','4-S2');for(const w in WORLD)WORLD[w].st=[...new Set(WORLD[w].st)];
{let n=0;for(const w in WORLD)for(const id of WORLD[w].st)if(STG[id]&&STG[id].sub)STG[id].no='곁가지 '+ ++n}
{const Q={'1-S3':[33,64],'1-S4':[90.5,43],'2-S2':[9.5,48],'2-S1':[47,70],'2-S3':[66.5,68],'3-S2':[11.5,57],'3-S3':[89.5,40],'4-S1':[46,22],'4-S2':[50,68]};for(const k in Q)STG[k].pos=Q[k]}
Object.assign(HNT,{'1-S3':{ga:['바닥에 줄 그어 놓은 데가 사대랬지.','움직이는 쪽으로 조금 앞질러 쏴 봐. 화살은 생각보다 느려.'],gb:['우체통이 지나간 바로 뒤가 비어.','앞줄 우체통이 끝에서 돌아설 때 한꺼번에 쏘자.'],gc:['저 도둑, 도는 길이 늘 똑같아.','우체통에 안 가려지는 구석에서 기다리자.']},
 '1-S4':{p1:['발판에 우체통 그림이 있어.','발판 두 개를 한 줄로 지나가면 뒤따라오는 아이들이 밟아.'],p2:['그림이 꺾여 있네.','발판이 꺾인 순서대로 걸어 봐. 줄도 똑같이 꺾여. 광차는 끝에서 쉴 때 건너고.'],p3:['네 개가 네모로 붙어 있어.','발판 둘레를 한 바퀴 빙 돌면 네 대가 동그랗게 모여. 두 철길 사이에서는 줄을 옆으로 눕히면 안전해.']},
 '2-S2':{f1r0:['고리가 오그라들어 칸에 딱 닿는 순간이 박자야.','흐린 칸이 다음 자리야. 미리 몸을 돌려 두자.'],f1:['파란 자리는 비워 두는 거랬지.','파란 칸 위로 지나가는 건 괜찮아. 박자에 서 있지만 않으면 돼.'],f2:['세 칸씩 끊어서 외우자.','소리 높이도 같이 외워. 높은 소리는 북쪽 칸이야.'],f3:['앞에서 배운 게 다 나와.','끝부분은 네 칸씩 보여 주고 네 칸씩 따라 추는 거야.']},
 '2-S3':{s1:['저 석상, 돌아보기 전에 꼭 달그락거려.','물음표가 뜨면 바로 멈춰. 구르기도 하면 안 돼.'],s2:['석상이 벽 너머는 못 봐.','기둥이 석상과 나 사이에 오게 붙어. 가까운 기둥부터 하나씩.'],put:['실뭉치가 여기저기 있네.','실뭉치 앞에서 버튼을 누르면 보는 쪽으로 굴러가. 굴러가는 동안 석상이 그것만 봐.']},
 '3-S2':{m1:['뭉치가 코를 킁킁거려.','뭉치 곁에서 버튼을 눌러 봐. 짖으면 냄새 길이 잠깐 보여.'],m2:['짖으면 머리 위에서 뭐가 떨어져.','짖은 다음 한자리에 서 있지 마. 바닥에 빨간 자리가 뜨면 비켜.'],m3:['세 번째 집은 골짜기 동쪽 끝이야.','냄새 길이 남쪽으로 한 번 크게 돌아가.'],hm:['뭉치가 앞에서 기다려.','너무 멀어지면 뭉치가 멈춰서 짖어. 그쪽으로 가면 돼.']},
 '3-S3':{t1:['종 앞에 서면 어디까지 울리는지 줄이 보여.','양 끝의 종만 쳐 봐. 둘이면 돼.'],t2:['가운데부터 치면 꼬여.','네 귀퉁이와 한가운데. 다섯 번이면 끝나.'],t3:['금빛 고리는 켜고 푸른 고리는 끄고.','언 종은 이웃을 쳐서 바꿔. 꼬이면 모래시계로 처음부터.']},
 '4-S1':{r1:['시계판에 서서 버튼을 누르면 뭔가 시작돼.','기억하는 동안 멀리 있는 발판에 가서 서 있어. 끝나면 ‘어제’가 대신 서 줄 거야.'],r2:['첫 문과 둘째 문이 이어서 열려야 해.','왼쪽 발판에 이 초쯤 서 있다가 오른쪽 발판으로. 그걸 기억시키자.'],r3:['발판 세 개에 시계판 두 개. 하나는 내가 밟는 거네.','첫 시계판으로 동쪽 발판, 둘째 시계판으로 서쪽 작은 방 발판. 북쪽은 내가.']},
 '4-S2':{d1:['하루 씨한테 말을 걸어야 시작돼.','이름표가 떠 있을 때 자리를 외워. 상자를 들고 손님 앞에서 버튼.'],d2:['손님한테 다시 물어봐도 돼.','하루 씨한테 말을 걸면 이름표를 한 번 더 켜 줘.'],d3:['상자가 움직이는 걸 눈으로 따라가.','세 개만 외우면 돼. 헷갈리면 하루 씨한테 부탁하자.'],ok:['창가에 낡은 상자가 하나 남았어.','동쪽 구석 상자야.']}});
{const s0=startStage;startStage=function(id,...a){NAME.haru=id=='4-S2'?'하루':'접수원';return s0(id,...a)}}


// ===== 월드 별 보상: 숨은 별 조각을 모은 만큼 상자 셋을 연다 =====
// 월드 전용 장신구. 무작위 목록(상점·소환)에 섞이지 않도록 열거되지 않게 넣는다.
const WXI={wxf:{n:'새잎 화관',i:'hw_hoopl',ty:'acc',r:4,hp:220,atk:20,wx:1,ef:'적을 쓰러뜨릴 때마다 체력을 2% 회복한다.'},
 wxs:{n:'한낮의 고리',i:'hw_hoops',ty:'acc',r:4,atk:32,crit:.08,wx:2,ef:'완벽 회피하면 무기 기술 대기 시간이 3초 더 줄어든다.'},
 wxd:{n:'눈사슴 화관',i:'hw_hoopi',ty:'acc',r:4,hp:300,atk:26,wx:3,ef:'무기 기술을 쓰면 체력의 15%만큼 막아 주는 막이 생긴다.'},
 wxq:{n:'깃펜 고리',i:'hw_hoopf',ty:'acc',r:4,atk:40,crit:.08,spd:.05,wx:4,ef:'스테이지마다 한 번, 쓰러질 공격을 맞아도 체력 30%로 버틴다.'}};
for(const k in WXI)Object.defineProperty(ITEM,k,{value:WXI[k],enumerable:false});
const wxOn=(u,w)=>!!u&&!!u.hero&&eqOf(u.hero).some(g=>ITEM[g.id].wx==w);
{const k0=killFoe;killFoe=function(f){const d=f.dead;k0(f);if(!d&&f.dead&&!(f.e&&f.e.passive))for(const u of G.party)if(!u.dead&&wxOn(u,1))healU(u,.02)};
 const p0=perfect;perfect=function(u){const c=u.pfT>0;p0(u);if(!c&&wxOn(u,2))u.skcd=Math.max(0,u.skcd-3)};
 const s0=useSkill;useSkill=function(u,rt){const b=u.sk;s0(u,rt);if(!b&&u.sk&&wxOn(u,3))u.shield=Math.max(u.shield||0,Math.round(u.mhp*.15))};
 const h0=hurtHero;hurtHero=function(u,d,x,y){if(!u||u.dead||!G.run||(G.run.wx4||{})[u.hero]||!wxOn(u,4))return h0(u,d,x,y);const H=u.hp;u.hp=1e9;h0(u,d,x,y);u.hp=H-(1e9-u.hp);if(u.hp>0)return;(G.run.wx4=G.run.wx4||{})[u.hero]=1;u.hp=Math.round(u.mhp*.3);u.inv=1.8;pop(u.x,u.y,'버텼다!','#ffe27a',40,1.7);sfx('perfect');G.slow=Math.max(G.slow,.4);G.flash=.12;fx('pillar',u.x,u.y,{s:240,d:.6})}}
// 상자 셋: 3분의 1, 3분의 2, 전부
const SBX={1:'wxf',2:'wxs',3:'wxd',4:'wxq'};
function wStar(w){let a=0,b=0;for(const id of WORLD[w].st){const s=STG[id];if(!s||s.tower||s.rift)continue;a+=Math.min(starGot(id),starTotal(s));b+=starTotal(s)}return[a,b]}
const sbNeed=(w,i)=>{const T=wStar(w)[1];return i==2?T:Math.ceil(T*(i+1)/3)};
const sbHas=(w,i)=>!!((SAVE.sbx||{})[w]||[])[i];
const sbCan=(w,i)=>!sbHas(w,i)&&wStar(w)[0]>=sbNeed(w,i);
const sbAny=w=>!!SBX[w]&&WORLD[w].st.length>0&&[0,1,2].some(i=>sbCan(w,i));
const sbList=(w,i)=>i==0?[['i_gem','보석 150'],['i_gold','골드 '+fmt(1500*w)]]:i==1?[['i_gem','보석 250'],['u_book2','두꺼운 교본 2개'],['i_dust','별가루 '+40*w]]:[[ITEM[SBX[w]].i,ITEM[SBX[w]].n],['i_gem','보석 500']];
function sbTake(w,i){if(!sbCan(w,i))return;const S=SAVE.sbx=SAVE.sbx||{};(S[w]=S[w]||[0,0,0])[i]=1;if(i==0){SAVE.gem+=150;SAVE.gold+=1500*w}else if(i==1){SAVE.gem+=250;addCon('book2',2);SAVE.dust=(SAVE.dust||0)+40*w}else{SAVE.gem+=500;const g=addGear(SBX[w]);g.nw=1;g.lk=1}save();sfx(i==2?'win':'chest');got(sbList(w,i));openMap(w);sbOpen(w)}
function sbOpen(w){const old=document.querySelector('#ov .sc');if(old)old.remove();const[a,b]=wStar(w),X=ITEM[SBX[w]],d=document.createElement('div');d.className='sc';
 d.innerHTML=`<div class="scb sbx"><button class="x">×</button><h2>${WORLD[w].n}의 별 보상</h2><p>스테이지에 숨은 별 조각 <b>${a}/${b}</b></p><div class="sbR">${[0,1,2].map(i=>{const n=sbNeed(w,i),h=sbHas(w,i),c=sbCan(w,i);return`<div class="${h?'got':c?'can':''}${i==2?' big':''}"><em><img src="${iconURL('i_starp')}">${n}</em><img class="bx" src="${iconURL(i==2?(h?'chestBo':'chestB'):(h?'chestSo':'chestS'))}"><ul>${sbList(w,i).map(q=>`<li><img src="${iconURL(q[0])}">${q[1]}</li>`).join('')}</ul><button class="${c?'b1':'b2'}" data-g="${i}" ${c?'':'disabled'}>${h?'받음':c?'받기':n-a+'개 남음'}</button></div>`}).join('')}</div><div class="sbX"><img src="${iconURL(X.i)}"><p><b>${X.n}</b><span>${gStat({id:SBX[w],lv:0}).map(s=>s[0]+' '+s[1]).join(' · ')}</span><span>${X.ef}</span></p></div></div>`;
 $('ov').appendChild(d);d.onclick=e=>{if(e.target==d)d.remove()};d.querySelector('.x').onclick=()=>{sfx('click');d.remove()};for(const e of d.querySelectorAll('[data-g]'))e.onclick=()=>sbTake(w,+e.dataset.g)}
// 화면 끝에 걸린 이름표는 안으로 당긴다
function ndFit(){const st=$('st').getBoundingClientRect(),lo=ROT?st.top:st.left,hi=ROT?st.bottom:st.right;for(const n of document.querySelectorAll('#ov .nd')){const e=n.querySelector('span');e.style.left='';const r=e.getBoundingClientRect(),a=ROT?r.top:r.left,b=ROT?r.bottom:r.right,d=a<lo+6?lo+6-a:b>hi-6?hi-6-b:0;if(d){e.style.position='relative';e.style.left=d/SC+'px'}}}
{const m0=openMap;openMap=function(w){m0(w);ndFit();const h=document.querySelector('#ov .tb h2');if(!h||!SBX[mW])return;const W=mW,[a,b]=wStar(W),e=document.createElement('button');e.className='sbB';
  e.innerHTML=`<img src="${iconURL('i_starp')}"><b>${a}/${b}</b><i><u style="width:${b?a/b*100:0}%"></u></i>${[0,1,2].map(i=>`<img class="q${sbHas(W,i)?' got':sbCan(W,i)?' can':''}" src="${iconURL(i==2?(sbHas(W,i)?'chestBo':'chestB'):(sbHas(W,i)?'chestSo':'chestS'))}">`).join('')}${sbAny(W)?RDOT:''}`;h.after(e);e.onclick=()=>{sfx('click');sbOpen(W)}};
 const r0=RD;RD=function(k){const R=r0(k);if(k=='map')for(const w in SBX)if(wOpen(+w)&&sbAny(+w)){R.unshift({t:`월드 ${w} 별 보상 상자를 열 수 있다`,go:()=>{openMap(+w);sbOpen(+w)}});break}return R}}

// ===== 화면 맞춤·입력·시작 =====
let ROT=0,SC=1;const QX=navigator.maxTouchPoints>0?1.25:1.5;
function fit(){const w=innerWidth,h=innerHeight;ROT=h>w*1.05&&(navigator.maxTouchPoints>0||G.forceRot)?1:0;document.documentElement.classList.toggle('rot',!!ROT);const a=ROT?h:w,b=ROT?w:h;VW=clamp(720*a/b,1180,1700);VH=720;if(a/b<1180/720)VH=1180*b/a;SC=b/VH;if(a/SC>VW+1)VW=a/SC;const st=$('st');st.style.width=VW+'px';st.style.height=VH+'px';st.style.transform=(ROT?'rotate(90deg) ':'')+`scale(${SC}) translate(-50%,-50%)`;st.style.setProperty('--vw',VW+'px');st.style.setProperty('--vh',VH+'px');
 const cs=getComputedStyle(document.documentElement);const pr=document.createElement('div');pr.style.cssText='position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(pr);const c=getComputedStyle(pr);const T=parseFloat(c.paddingTop)||0,R=parseFloat(c.paddingRight)||0,Bt=parseFloat(c.paddingBottom)||0,Lf=parseFloat(c.paddingLeft)||0;pr.remove();st.style.setProperty('--sl',(ROT?T:Lf)/SC+'px');st.style.setProperty('--sr',(ROT?Bt:R)/SC+'px');
 const nq=Math.round(clamp(SC*(devicePixelRatio||1),.875,G.qm||QX)*16)/16;if(Math.abs(nq-Q)>.02||!CV.width){Q=nq;WC.clear();atReset();if(MAP){for(const c of MAP.chunks.values())c.width=0;MAP.chunks.clear();MAP.tmp=null;MAP.wi=[];MAP.q=null}for(const c of CPOOL)c.width=0;CPOOL.length=0}CV.width=Math.round(VW*Q);CV.height=Math.round(VH*Q);G.vg=null}
pt=e=>{if(!ROT)return[(e.clientX-innerWidth/2)/SC+VW/2,(e.clientY-innerHeight/2)/SC+VH/2];return[(e.clientY-innerHeight/2)/SC+VW/2,-(e.clientX-innerWidth/2)/SC+VH/2]};
for(const i of['arean','bcard','skb','got'])setTimeout(()=>{const e=$(i);e.addEventListener('animationend',v=>{if(v.target===e&&i!='got')e.className=''})},0);
function input(){const st=$('st'),joy=$('joy');let id=null,sx=0,sy=0;const setJ=(x,y)=>{let dx=x-sx,dy=y-sy;const l=Math.hypot(dx,dy),m=74;if(l>m){sx+=dx*(1-m/l)*.6;sy+=dy*(1-m/l)*.6;dx*=m/l;dy*=m/l;joy.style.translate=`${sx-joy.x0}px ${sy-joy.y0}px`}joy.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`;G.inp.x=dx/m;G.inp.y=dy/m;joy.classList.toggle('run',l>m*.62);if(l<8)G.inp.x=G.inp.y=0};
 st.addEventListener('pointerdown',e=>{auInit();if(G.scr&&!G.scr.free&&G.mode=='play'){if(!e.target.closest('#bubO'))G.tap=1;return}if(G.mode!='play'||id!==null)return;if(!e.target.closest('#ipk,#bItem'))$('ipk').className='';if(e.target.closest('.rb,.pc,button'))return;const[x,y]=pt(e);if(x>VW*.55)return;id=e.pointerId;sx=x;sy=y;joy.style.display='block';joy.style.left=x+'px';joy.style.top=y+'px';joy.x0=x;joy.y0=y;joy.style.translate='';jm=null;setJ(x,y)});
 let jm=null;addEventListener('pointermove',e=>{if(e.pointerId===id)jm=pt(e)});input.f=()=>{if(jm&&id!==null)setJ(...jm);jm=null};const up=e=>{if(e.pointerId===id){id=null;joy.style.display='none';if(!KEYS.m)G.inp.x=G.inp.y=0}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 const bt=(i,d,u)=>{const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();auInit();if(G.scr&&!G.scr.free){G.tap=1;return}if(G.mode!='play')return;b.classList.add('dn');try{b.setPointerCapture(e.pointerId)}catch(_){}d()});const f=()=>{b.classList.remove('dn');u&&u()};b.addEventListener('pointerup',f);b.addEventListener('pointercancel',f);b.addEventListener('lostpointercapture',f)};
 $('bSkip').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();auInit();if(G.scr){G.ff=1;sfx('click');$('bSkip').style.display='none'}});bt('bAtk',pressAct,()=>G.inp.atk=0);bt('bDash',tryDash);bt('bSkill',()=>L()&&useSkill(L()));bt('bTool',useTool);{let t0=0,tm;bt('bItem',()=>{t0=Date.now();tm=setTimeout(()=>{t0=0;itemPick()},380)},()=>{clearTimeout(tm);if(t0){t0=0;if($('ipk').className)$('ipk').className='';else if(cn(SAVE.qk||'lunch'))useCon(SAVE.qk||'lunch');else itemPick()}})}$('bGoal').onclick=()=>stPanel('goal');$('hGo').onpointerdown=e=>{e.stopPropagation();stPanel('goal')};for(const c of['hSt','hGd'])$(c).onpointerdown=e=>{e.stopPropagation();stPanel('goal')};$('bPause').onclick=pause;
 const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};const mvk=()=>{let x=(KEYS.r?1:0)-(KEYS.l?1:0),y=(KEYS.d?1:0)-(KEYS.u?1:0);KEYS.m=x||y;if(x&&y){x*=.8;y*=.6}G.inp.x=x;G.inp.y=y};
 addEventListener('keydown',e=>{if(e.repeat)return;auInit();if(KM[e.code]){KEYS[KM[e.code]]=1;mvk();return}if(G.scr&&!G.scr.free){if(['Space','Enter','KeyJ'].includes(e.code))G.tap=1;return}if(G.mode!='play')return;if(e.code=='KeyJ'||e.code=='Space')pressAct();else if(e.code=='KeyK'||e.code.startsWith('Shift'))tryDash();else if(e.code=='KeyL')useSkill(L());else if(e.code=='KeyI')useTool();else if(e.code=='KeyU')useCon(SAVE.qk||'lunch');else if(e.code=='KeyB')gameBag();else if(e.code=='Tab'){e.preventDefault();stPanel('goal')}else if(e.code=='Escape')pause();else if(/Digit[1-4]/.test(e.code))tapP(+e.code[5]-1)});addEventListener('keyup',e=>{if(KM[e.code]){KEYS[KM[e.code]]=0;mvk()}if(e.code=='KeyJ'||e.code=='Space')G.inp.atk=0});
 document.addEventListener('touchmove',e=>{if(!e.target.closest('.gl,.hl,.scy,.alb .bd'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=0;G.inp.x=G.inp.y=0;G.inp.atk=0});document.addEventListener('visibilitychange',()=>{if(document.hidden)snapMid(1);if(document.hidden&&G.mode=='play'&&!G.scr)pause()})}
const KEYS={};
function useTool(){const u=L();if(!u||u.carry||G.scr||!SAVE.tools.bomb||G.run.bcd>G.t)return;G.run.bcd=G.t+2.2;u.carry={k:'bombc',t:4.2};sfx('pickup')}
let LT_=0;function frame(t){requestAnimationFrame(frame);const rd=t-LT_;let dt=Math.min(.05,rd/1e3||.016);LT_=t;pace(rd);if(G.manual)return;if(input.f)input.f();const a=performance.now();tick(dt);const b=performance.now();render();if(FPS.on)fps(rd,b-a,performance.now()-b)}
// 화면 속도 표시(멈춤 화면에서 켠다)
const FPS={on:0,n:0,s:0,a:0,b:0,m:0,h:0};function fps(d,a,b){if(d>1000)return;FPS.n++;FPS.s+=d;FPS.a+=a;FPS.b+=b;FPS.m=Math.max(FPS.m,d);if(d>45)FPS.h++;if(FPS.s<1500)return;const e=$('fps'),n=FPS.n;e.textContent=`초당 ${Math.round(n*1e3/FPS.s)}장 · 가장 긴 멈춤 ${Math.round(FPS.m)} · 계산 ${(FPS.a/n).toFixed(1)} · 그리기 ${(FPS.b/n).toFixed(1)} · 끊김 ${FPS.h} · 선명도 ${Q}${G.lo?' 가볍게':''}`;FPS.n=FPS.s=FPS.a=FPS.b=FPS.m=FPS.h=0}
function fpsSet(v){FPS.on=v;$('fps').style.display=v?'block':'none';try{v?localStorage.setItem('starpost_fps',1):localStorage.removeItem('starpost_fps')}catch(e){}}
// 2초 평균이 느리면 선명도를 낮추고, 낮춰도 그대로면(저전력 모드 등) 되돌린다
const PACE={n:0,s:0,st:0,b:0};function pace(d){if(G.mode!='play'||!MAP||G.scr||d>250||PACE.st>3){PACE.n=PACE.s=0;return}PACE.n++;PACE.s+=d;if(PACE.s<2000)return;const a=PACE.s/PACE.n;PACE.n=PACE.s=0;if(PACE.w){PACE.w=0;return}if(PACE.b){if(a>PACE.b*.88){G.qm=PACE.q;PACE.st=9;PACE.b=0;fit();try{localStorage.removeItem('starpost_q')}catch(_){}return}PACE.b=0}
 if(a>21&&Q>1.01){PACE.b=a;PACE.q=G.qm||QX;PACE.st++;G.qm=Math.max(1,Q-.25);PACE.w=1;fit();try{localStorage.setItem('starpost_q',G.qm)}catch(_){}}else if(a>21&&!G.lo){G.lo=1;try{localStorage.setItem('starpost_lo',1)}catch(_){}}}
function tick(dt){DT=dt;if((G.mode=='play'||G.mode=='end')&&MAP){if(G.stop>0){G.stop-=dt;return}let d=dt;if(G.slow>0){G.slow-=dt;d*=.32}update(d);if(MAP&&G.mode=='play')hudTick()}}
async function boot(){CV=$('cv');X=CV.getContext('2d',{alpha:false});load();clStart();try{Q=0;const q=+localStorage.getItem('starpost_q');if(q>=1&&q<QX)G.qm=q;G.lo=localStorage.getItem('starpost_lo')?1:0}catch(e){}fit();addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));
 try{await Promise.all([loadAll(p=>$('ld').querySelector('b').style.width=p*100+'%'),document.fonts.load('20px GF','가').catch(()=>0)])}catch(e){$('ld').firstElementChild.textContent='그림을 불러오지 못했어요. 새로고침해 주세요. ('+e.message+')';return}
 $('iK').src=iconURL('i_key');$('iS').src=iconURL('i_stamp');$('iG').src=iconURL('i_gold');bg('bGoal','i_goal');btnArt();input();try{if(localStorage.getItem('starpost_fps'))fpsSet(1)}catch(e){}$('ld').remove();loadRest(SAVE.seen.op||SAVE.cl['1-1']?[]:opURLs());if(SAVE.cl['2-3'])SAVE.f.w2=1;fixColl();renum();const cr=await lim(CLP,2500);if(cr!==undefined&&cr!==null){CL.done=1;clMerge(cr)}else clLate();title();requestAnimationFrame(frame)}
boot();
