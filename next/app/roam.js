/* Roaming and feeding. Everyone walks the whole field: far away means higher up, smaller, and behind whoever is nearer.
   Feeding: a handful of seeds lands on the ground, the hungriest friends nearby run over, eat, and show a heart. */
(function(){
const BACK=645,FRONT=922,depth=y=>.42+.9*Math.max(0,(y-BACK)/(FRONT-BACK));
const HEART='<g class="love"><path d="M60-8C48-20 46-32 54-35 58-36 60-32 60-30 60-32 62-36 66-35 74-32 72-20 60-8Z" fill="#E4574F" stroke="#8A6342" stroke-width="2.200" stroke-linejoin="round"/></g>';
const WANT='<g class="want"><circle cx="100" cy="34" r="3" fill="#FFFFFF" stroke="#8A6342" stroke-width="1.600"/><ellipse cx="116" cy="14" rx="17" ry="15" fill="#FFFFFF" stroke="#8A6342" stroke-width="2"/><ellipse cx="116" cy="14" rx="5" ry="7.500" fill="#C98F4B" stroke="#6A4A22" stroke-width="1.800" transform="rotate(20 116 14)"/></g>';
/* cross eyebrows and a huff mark, hidden until someone is poked too much */
const MAD=k=>{const f=k==='frog',y=f?30:k==='sheep'?64:k==='puppy'?57:59,a=f?30:40,b=f?90:80;return `<g class="madface"><path d="M${a} ${y-3}l13 6M${b} ${y-3}l-13 6" stroke="#4A2E22" stroke-width="3.400" stroke-linecap="round" fill="none"/><path d="M12 24c5 0 7-2 7-7M28 24c-5 0-7-2-7-7M12 28c5 0 7 2 7 7M28 28c-5 0-7 2-7 7" stroke="#D5403F" stroke-width="3" stroke-linecap="round" fill="none"/></g>`};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Places in the tree house, in the house's own space (0,0 = foot of the trunk). Animals step between its rooms:
   front (ladder, ramp), deck, door, win (round window), inL / inR (trunk doorways), swing. */
const FOOT=[-170,22],TOP=[-170,-212],DOOR=[-40,-214],HZ=.78,WET=['duck','frog'];
/* where each one shelters, in the order the spots fill up */
const DENS=[['inR',46,-5,.78],['deck',172,-212,.74],['deck',-176,-212,.74],['deck',98,-212,.74],['field',130,24,.86],['door',-40,-214,.74],['field',206,20,.86]];
function start(svg,{calm=false,fed=()=>[],onFed=()=>{},talk=()=>{},from=null}={}){
 const lay=svg.querySelector('.lay'),lo=+svg.dataset.lo,hi=+svg.dataset.hi,hx=+svg.dataset.hx,hs=+svg.dataset.hs,sky=svg.dataset.sky,wet=sky==='rainy',bad=wet||sky==='stormy',th=svg.querySelector('.th');
 const room=k=>k==='field'?lay:th.querySelector(`[data-room=${k}]`);
 const P=[...lay.querySelectorAll(':scope>.mv')].map(e=>({e,pal:e.querySelector('.pal'),k:e.dataset.k,s:+e.dataset.s,hz:clamp(+e.dataset.s,.86,1.02),x:+e.dataset.x,y:+e.dataset.y,tx:+e.dataset.x,ty:+e.dataset.y,z:1,at:'field',hop:!!e.querySelector('.jumps'),t:0,job:null,eat:false,visit:false,den:false}));
 const ys=new Map([...lay.children].map(e=>[e,+e.dataset.y]));
 const fz=(p,y)=>p.s*1.3*depth(y);
 const put=p=>{p.e.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.z.toFixed(3)})`);if(p.at==='field')ys.set(p.e,p.y)};
 const swap=(par,a,b)=>{try{par.moveBefore?par.moveBefore(a,b):par.insertBefore(a,b)}catch(e){par.insertBefore(a,b)}};
 const sort=()=>{for(let e=lay.children[1];e;){const n=e.nextElementSibling;let p=e.previousElementSibling,to=null;while(p&&ys.get(p)>ys.get(e)+2){to=p;p=p.previousElementSibling}if(to)swap(lay,e,to);e=n}};
 /* step into another room without jumping on screen */
 const enter=(p,k)=>{if(k===p.at)return;const was=p.at==='field',is=k==='field';if(was&&!is){p.x=(p.x-hx)/hs;p.y=(p.y-792)/hs;p.z/=hs;ys.delete(p.e)}if(!was&&is){p.x=p.x*hs+hx;p.y=p.y*hs+792;p.z*=hs}p.at=k;if(is)ys.set(p.e,p.y);swap(room(k),p.e,null);p.pal.classList.toggle('up',!is);put(p);if(is)sort()};
 const G=(a,b)=>[a*hs+hx,b*hs+792];
 const hidden=(x,y)=>y<812&&Math.abs(x-hx)<275*hs;
 let raf=0,last=0;const ease=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
 function frame(t){raf=0;if(!svg.isConnected)return;const dt=Math.min(60,t-(last||t));last=t;let on=false;
  for(const p of P){const j=p.job;if(!j)continue;on=true;if(j.hold>t){p.pal.classList.remove('go');continue}if(j.cls&&!p.pal.classList.contains(j.cls))p.pal.classList.add(j.cls);
   j.u=Math.min(1,j.u+dt*(p.out&&!j.run?2.4:1)/j.ms);const u=j.run?j.u:ease(j.u);p.x=j.x0+(j.x-j.x0)*u;p.y=j.y0+(j.y-j.y0)*u-(j.arc||0)*Math.sin(Math.PI*u);p.z=j.z0+(j.z-j.z0)*u;put(p);if(j.u>=1){p.job=null;p.pal.classList.remove('go','run','slide');j.done()}}
  sort();if(on)raf=requestAnimationFrame(frame);else last=0}
 const begin=(p,j)=>{clearTimeout(p.t);p.job={x0:p.x,y0:p.y,z0:p.z,u:0,hold:0,cls:'go',...j};p.pal.classList.remove('trick','go','run','slide');if(p.job.cls)p.pal.classList.add(p.job.cls);p.pal.classList.toggle('run',!!j.run);if(!raf){last=0;raf=requestAnimationFrame(frame)}};
 const move=(p,x,y,run,done,z)=>{p.tx=x;p.ty=y;const far=(Math.abs(x-p.x)+Math.abs(y-p.y)*2)/p.s/1.3/((depth(p.y)+depth(y))/2);begin(p,{x,y,z:z||fz(p,y),run,done,ms:calm?1:clamp(far/((p.hop?.09:.062)*(run?3.2:1)),run?250:900,run?2600:15000)})};
 /* ---- visits to the tree house: each one is a short story told in steps ---- */
 const live=()=>{if(!svg.isConnected)throw 0};
 const walk=(p,x,y,z,fast)=>new Promise(r=>move(p,x,y,fast||p.out,r,z)).then(live);
 const step=(p,x,y,o={})=>new Promise(r=>begin(p,{x,y,z:p.hz*HZ,ms:Math.max(160,Math.hypot(x-p.x,y-p.y)/(o.v||.055)/(p.out||o.fast?2.6:1)),done:r,...o})).then(live);
 const wait=(p,a,b)=>p.out?Promise.resolve():new Promise(r=>{const t=setTimeout(r,rnd(a,b));p.wake=()=>{clearTimeout(t);r()}}).then(live);
 let line=Promise.resolve();const ladder=async(p,fn)=>{const prev=line;let free;line=new Promise(r=>free=r);await prev;try{live();await fn()}finally{free()}};
 const busy=new Set(),door=on=>th.classList.toggle('open',on);
 const climb=async(p,fast)=>{const f=G(...FOOT);await walk(p,f[0]-rnd(0,26)*hs,f[1]+rnd(2,18)*hs,p.hz*.95*hs,fast);await ladder(p,async()=>{enter(p,'front');await step(p,...FOOT,{z:p.hz*.92,fast});await step(p,...TOP,{v:.06,fast,z:p.hz*HZ});enter(p,'deck')})};
 const down=async p=>{if(p.at==='deck'){await step(p,TOP[0],TOP[1]);await ladder(p,async()=>{enter(p,'front');await step(p,...FOOT,{v:.07,z:p.hz*.92});enter(p,'field')})}};
 const inside=async p=>{door(true);await step(p,...DOOR);enter(p,'door');await step(p,-40,-220,{z:p.hz*.6,ms:700});p.pal.classList.add('gone');door(false);await wait(p,300,700)};
 const outside=async p=>{enter(p,'door');p.x=-40;p.y=-220;p.z=p.hz*.6;put(p);door(true);p.pal.classList.remove('gone');await step(p,...DOOR,{ms:700});enter(p,'deck');setTimeout(()=>door(false),900)};
 const say=(p,k)=>{if(Math.random()<.4)talk(p,k,true)};
 const PLAY={
  async deck(p){await climb(p);const n=Math.random()<.5?1:2;for(let i=0;i<n&&!p.out;i++){let x,c=0;do x=Math.random()<.25?rnd(-200,-130):rnd(-90,205);while(P.some(q=>q!==p&&q.at==='deck'&&Math.abs(q.x-x)<62)&&++c<12);await step(p,x,-212);if(Math.random()<.4)trick(p);await wait(p,2500,5200)}
   if(!p.out&&!busy.has('win')&&Math.random()<.6){busy.add('win');try{await PLAY.peek(p)}finally{busy.delete('win')}}await down(p)},
  async peek(p){await inside(p);if(!p.out){enter(p,'win');p.x=-40;p.y=-272;p.z=.34;put(p);p.pal.classList.remove('gone');th.classList.add('peek');await step(p,-40,-309,{z:.34,ms:800,cls:''});await wait(p,4200,7500);await step(p,-40,-272,{z:.34,ms:600,cls:''});th.classList.remove('peek');p.pal.classList.add('gone');await wait(p,200,500)}await outside(p)},
  /* in through the right doorway, through the trunk, out of the left one and down the ramp */
  async trunk(p){const a=G(48,30);await walk(p,...a,p.hz*.95*hs);enter(p,'front');await step(p,47,4,{z:p.hz*HZ});enter(p,'inR');await step(p,46,-5);await wait(p,2200,4600);if(!p.out){await step(p,-28,-5,{ms:900});enter(p,'inL');p.x=28;put(p);await step(p,-46,-5,{ms:900});await wait(p,1600,3600)}await PLAY.leave(p)},
  async swing(p){const a=G(239,26);await walk(p,...a,p.hz*.95*hs);trick(p,500);await wait(p,400,500);enter(p,'swing');await step(p,239,-57,{z:p.hz*.62,arc:46,ms:620,cls:''});th.classList.add('ride');say(p,'whee');await wait(p,11000,19000);await PLAY.leave(p)},
  /* whatever room they are in, get back to the ground */
  async leave(p){if(p.at==='inL'){enter(p,'front');p.x=-46;p.y=-3;put(p);say(p,'whee');await step(p,-74,46,{z:p.hz*.95,ms:520,cls:'slide',run:true});enter(p,'field')}
   else if(p.at==='inR'){enter(p,'front');await step(p,50,30,{z:p.hz*.95});enter(p,'field')}
   else if(p.at==='swing'){th.classList.remove('ride');enter(p,'field');const g=G(206,30);await step(p,g[0],g[1],{z:p.hz*.95*hs,arc:40*hs,ms:560,cls:''})}
   else if(p.at==='door'){await outside(p);await down(p)}else if(p.at==='deck')await down(p)}};
 const SPOT={deck:2,trunk:1,swing:1},count={deck:0,trunk:0,swing:0};
 async function visit(p,what){p.visit=true;count[what]++;try{await PLAY[what](p);live()}catch(e){if(e)console.error(e);return}finally{count[what]--}p.visit=false;p.out=false;p.wake=null;const m=p.meal;p.meal=null;if(m)return m();if(p.eat)return;wander(p,true)}
 const pickPlay=()=>{const n=P.filter(p=>p.visit).length;if(bad||calm||n>=(P.length<3?1:P.length<6?2:3))return null;const open=Object.keys(SPOT).filter(k=>count[k]<SPOT[k]&&(k!=='deck'||count.deck<1||Math.random()<.4));return open.length&&open[Math.floor(Math.random()*open.length)]};
 /* ---- the field ---- */
 const rest=(p,a=800,b=3600)=>{clearTimeout(p.t);if(!calm&&!p.den)p.t=setTimeout(()=>wander(p),rnd(a,b))};
 const trick=(p,ms=1400)=>{p.pal.classList.add('trick');setTimeout(()=>p.pal.classList.remove('trick'),ms)};
 /* of a few random spots, take the roomiest one, so the field fills evenly from front to back */
 function wander(p,walkOnly){if(!svg.isConnected||p.eat||p.job||p.visit||p.den)return;if(!walkOnly){if(Math.random()<.16){trick(p);return rest(p,1600,3200)}if(!p.mad&&Math.random()<.42){const w=pickPlay();if(w)return visit(p,w)}}
  let best=null,top=-1e9;for(let i=0;i<12;i++){const x=rnd(lo,hi),y=rnd(BACK,FRONT-6);if(hidden(x,y))continue;let m=900;for(const q of P)if(q!==p&&q.at==='field')m=Math.min(m,Math.hypot(q.tx-x,(q.ty-y)*2)/(depth(q.ty)+depth(y)));const s=m-Math.max(0,Math.hypot(x-p.x,y-p.y)-520)*.4+rnd(0,40);if(s>top){top=s;best=[x,y]}}
  if(!best)return rest(p);move(p,best[0],best[1],false,()=>rest(p))}
 function love(p){if(p.mad){p.mad=false;p.pal.classList.remove('mad');talk(p,'sorry')}else if(!p.quiet)talk(p,'yum');p.taps=[];const g=p.pal.querySelector('.hop');g.insertAdjacentHTML('beforeend',HEART);const h=g.lastElementChild;setTimeout(()=>h.remove(),1700);p.pal.classList.add('full');onFed(p.k)}
 function munch(p,grains,after){p.pal.classList.add('eat');const one=1900/Math.max(1,grains.length);grains.forEach((g,i)=>setTimeout(()=>{ys.delete(g);g.remove()},(i+.6)*one));setTimeout(()=>{p.pal.classList.remove('eat');love(p);p.eat=false;after&&after()},2000)}
 function feed(x,y,n){
  x=clamp(x,lo-20,hi+20);y=clamp(y,BACK+20,FRONT-4);if(hidden(x,y)||Math.abs(x-hx)<150*hs&&y<838)y=Math.max(y,846);
  const d=depth(y),gs=[];for(let i=0;i<n;i++){const g=document.createElementNS('http://www.w3.org/2000/svg','g'),a=i/n*6.28+rnd(0,.6),gx=x+Math.cos(a)*rnd(8,34)*d,gy=y+Math.sin(a)*rnd(3,11)*d;g.setAttribute('transform',`translate(${gx} ${gy}) scale(${(d*1.5).toFixed(2)})`);g.innerHTML=`<g class="grain" style="animation-delay:${i*45}ms"><ellipse cx="0" cy="-3" rx="3.400" ry="5" fill="${i%5===4?'#FFD23F':'#C98F4B'}" stroke="#6A4A22" stroke-width="1.300" transform="rotate(${rnd(-70,70).toFixed(0)} 0 -3)"/></g>`;ys.set(g,gy);lay.append(g);gs.push(g)}
  sort();
  /* the hungry and the near come first; anyone in the tree house climbs down; anyone sheltering eats where they are */
  const f=fed(),cost=p=>(f.includes(p.k)?700:0)+(p.visit?380:0)+(p.at==='field'?Math.hypot(p.x-x,(p.y-y)*1.6):Math.abs(hx-x)),free=P.filter(p=>!p.eat&&!p.den&&!p.pal.classList.contains('gone')).sort((a,b)=>cost(a)-cost(b)).slice(0,3),near=P.filter(p=>p.den&&!p.eat&&!p.job&&!f.includes(p.k)).slice(0,Math.max(0,3-free.filter(p=>!f.includes(p.k)).length));
  const ate=[...free,...near];if(!ate.length){setTimeout(()=>gs.forEach(g=>{ys.delete(g);g.remove()}),6000);return}
  const mine=free.length?free:near,share=new Map(mine.map((p,i)=>[p,gs.filter((_,j)=>j%mine.length===i)]));
  const spots=[[-52,2],[52,2],[0,-16]].map(([a,b])=>[clamp(x+a*d*1.2,lo-10,hi+10),clamp(y+b*d,BACK,FRONT)]);
  ate.forEach((p,i)=>p.quiet=i>0);const X=p=>p.at==='field'?p.x:hx;free.sort((a,b)=>X(a)-X(b));const order=free.length===3?[0,2,1]:[0,1];
  free.forEach((p,i)=>{p.eat=true;const s=spots[order[i]],eat=()=>move(p,s[0],s[1],true,()=>munch(p,share.get(p)||[],()=>rest(p,1200,3200)));if(p.visit){p.out=true;p.meal=eat;p.wake&&p.wake()}else setTimeout(eat,200+i*90)});
  near.forEach((p,i)=>{p.eat=true;setTimeout(()=>munch(p,share.get(p)||[]),500+i*250)})}
 /* who was tapped: small, far-away animals get a bigger touch area, unless seeds are being tossed */
 const hit=(cx,cy,strict)=>{let best=null,top=1e9;for(const p of P){if(p.pal.classList.contains('gone'))continue;const r=p.pal.querySelector('.hop').getBoundingClientRect(),mx=(r.left+r.right)/2,my=(r.top+r.bottom)/2,px=strict?0:Math.max(6,24-r.width/2),py=strict?0:Math.max(6,24-r.height/2);if(cx<r.left-px||cx>r.right+px||cy<r.top-py||cy>r.bottom+py)continue;const d=Math.hypot(cx-mx,cy-my)-(p.at==='field'?p.y:800)*.02;if(d<top){top=d;best=p}}return best};
 const halt=p=>{if(p.visit||p.den){if(p.job)p.job.hold=performance.now()+900;return}if(p.job){p.job=null;p.pal.classList.remove('go','run');p.tx=p.x;p.ty=p.y}clearTimeout(p.t)};
 const huff=p=>{p.pal.classList.remove('huff');void p.pal.getBoundingClientRect();p.pal.classList.add('huff');setTimeout(()=>p.pal.classList.remove('huff'),900)};
 const loose=p=>!p.visit&&!p.den;
 function poke(p){if(p.eat)return;if(p.mad){if(!p.job)huff(p);return talk(p,'hmph')}
  const t=Date.now();p.taps=(p.taps||[]).filter(x=>t-x<5000);p.taps.push(t);
  if(p.taps.length>=6){p.mad=true;p.taps=[];halt(p);p.pal.classList.remove('trick');p.pal.classList.add('mad');huff(p);talk(p,loose(p)?'mad':'hmph');
   if(loose(p))setTimeout(()=>{if(!p.mad||p.eat||!loose(p))return;let x,y,n=0;do{x=p.x<(lo+hi)/2?rnd((lo+hi)/2,hi):rnd(lo,(lo+hi)/2);y=rnd(BACK,BACK+70)}while(hidden(x,y)&&++n<20);move(p,x,y,false,()=>rest(p,4000,6000))},1100);
   setTimeout(()=>{if(p.mad){p.mad=false;p.pal.classList.remove('mad')}},14000);return}
  halt(p);p.pal.classList.remove('trick');void p.pal.getBoundingClientRect();trick(p,calm?1:680);talk(p,p.taps.length===4?'tickle':'pun');if(loose(p))rest(p,2800,4600)}
 const look=()=>{const f=fed();P.forEach(p=>p.pal.classList.toggle('full',f.includes(p.k)))};
 /* ---- shelter: when rain starts they run in; when it clears they come back out ---- */
 const settle=(p,d)=>{const[k,x,y,z]=d;p.den=true;if(k==='field'){const g=G(x,y);p.x=p.tx=g[0];p.y=p.ty=g[1];p.z=z*p.hz*hs;put(p)}else{enter(p,k);p.x=x;p.y=y;p.z=z*p.hz;put(p)}if(k==='door')door(true)};
 async function shelter(p,d){p.den=true;const[k,x,y,z]=d;try{if(k==='field')await walk(p,...G(x,y),z*p.hz*hs,true);
   else if(k==='deck'||k==='door'){await climb(p,true);if(k==='door')door(true);await step(p,x,y,{fast:true,z:z*p.hz});if(k==='door')enter(p,'door')}
   else{const L=k==='inL';await walk(p,...G(L?-76:48,L?46:30),p.hz*.95*hs,true);enter(p,'front');await step(p,x,2,{fast:true});enter(p,k);await step(p,x,y,{fast:true})}}catch(e){if(e)console.error(e)}}
 async function comeOut(p){p.visit=true;p.den=false;try{await PLAY.leave(p);live()}catch(e){if(e)console.error(e);return}p.visit=false;const m=p.meal;p.meal=null;p.out=false;m?m():wander(p,true)}
 const me=P.find(p=>p.k==='me'),rest3=P.filter(p=>p!==me),dry=rest3.filter(p=>!WET.includes(p.k)),wets=rest3.filter(p=>WET.includes(p.k)),plan=[[me,['inL',-46,-5,.78]],...[...dry,...(wet?[]:wets)].map((p,i)=>[p,DENS[i]]).filter(a=>a[1])].filter(a=>a[0]);
 if(from)P.forEach(p=>{const o=from[p.k];if(!o)return;p.x=p.tx=o.at==='field'?lo+o.fx*(hi-lo):hx+rnd(-230,230)*hs;p.y=p.ty=o.at==='field'?o.y:rnd(822,850)});
 P.forEach(p=>{p.z=fz(p,p.y);put(p)});sort();look();
 if(bad)plan.forEach(([p,d],i)=>from&&!from.bad&&!calm?setTimeout(()=>svg.isConnected&&shelter(p,d),500+i*260):settle(p,d));
 else if(from&&from.bad&&!calm)plan.forEach(([p,d],i)=>{settle(p,d);setTimeout(()=>{if(!svg.isConnected)return;if(p.at==='field'){p.den=false;wander(p,true)}else comeOut(p)},1200+i*900)});
 P.forEach((p,i)=>rest(p,300+i*260,1300+i*420));
 const state=()=>{const o={bad};P.forEach(p=>o[p.k]={at:p.at,fx:p.at==='field'?(p.x-lo)/(hi-lo):.5,y:p.at==='field'?clamp(p.y,BACK,FRONT):840});return o};
 return{hit,poke,feed,look,state,P,visit:(k,w)=>{const p=P.find(p=>p.k===k);if(p&&loose(p)&&!p.eat){halt(p);visit(p,w)}},party(){P.forEach((p,i)=>setTimeout(()=>trick(p,4200),i*110))},mode(on){svg.classList.toggle('feeding',on);look()},who:()=>P.map(p=>p.k)}}
window.ROAM={MAD,start,depth,WANT,BACK,FRONT};
})();
