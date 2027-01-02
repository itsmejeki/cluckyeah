/* Everything around the main pages: weather and town, the quick timer, nudge buttons, title font, battery saver,
   welcome tour, share card, backup, About, the phone's Back button, Close, and working offline.
   app.js hands over what it needs (x) and uses what comes back. */
window.MORE=function(x){
'use strict';
const{S,C,D,A,P,go,B,ic,I,esc,bird,app,stage,$,toast,show,redo}=x,VERSION='2.0';
const chip=(t,g,on)=>`<button type="button" class="chip" data-go="${g}"${on==null?'':` aria-pressed="${on}"`}>${t}</button>`;
S.wxPick=S.wxPick||'auto';S.saver=S.saver||'auto';S.titleFont=S.titleFont||(['Grandstander','Sniglet','Mali','Itim','Patrick Hand','Nunito'].includes(S.font)?S.font:'Fredoka'); /* a font picked in the old app carries over; Gaegu was just its default */S.routineName=S.routineName||'My routine';
Object.assign(I,{
 timer:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 2.500h5M12 2.500V6"/>',pause:'<path d="M8.500 6v12M15.500 6v12"/>',
 rain:'<path d="M7 14.500a4 4 0 0 1 .5-8 5 5 0 0 1 9.500 1.500 3.300 3.300 0 0 1 0 6.500z"/><path d="M8 18l-1 2.500M12 18l-1 2.500M16 18l-1 2.500"/>',storm:'<path d="M7 14.500a4 4 0 0 1 .5-8 5 5 0 0 1 9.500 1.500 3.300 3.300 0 0 1 0 6.500z"/><path d="M12 13l-2 4h3.500l-2 4"/>',
 snow:'<path d="M7 14a4 4 0 0 1 .5-8A5 5 0 0 1 17 7.500 3.300 3.300 0 0 1 17 14z"/><path d="M8 18v.1M12 19v.1M16 18v.1M10 21.500v.1M14 21.500v.1"/>',cloudy:'<path d="M7 18a4 4 0 0 1 .5-8 5 5 0 0 1 9.500 1.500A3.300 3.300 0 0 1 17 18z"/>',fog:'<path d="M4 9h16M6 13h12M4 17h16"/>',moon:'<path d="M20 14.500A8 8 0 1 1 9.500 4 6.500 6.500 0 0 0 20 14.500z"/>'});

/* ---------- weather: live from Open-Meteo (free, no key), or picked by hand ---------- */
const WORD={sunny:'sunny',clear:'clear',cloudy:'cloudy',fog:'foggy',rain:'rainy',storm:'stormy',snow:'snowy'};
const fresh=()=>S.lastWx&&(Date.now()-S.lastWx.at<3*36e5||S.lastWx.sample);
function kind(){if(S.wxPick!=='auto')return S.wxPick;const w=fresh()?S.lastWx:null;if(!w)return'';const c=w.code;
 return c>=51&&c<=67||c>=80&&c<=82?'rain':c>=95?'storm':c>=71&&c<=77||c===85||c===86?'snow':c===45||c===48?'fog':c===2||c===3?'cloudy':w.isDay?'sunny':'clear'}
const town=()=>((S.wxLoc||{}).name||'Westmont, IL').split(',')[0];
function wxLine(){const k=kind(),t=S.wxPick==='auto'&&fresh()?S.lastWx.temp+'°':'';return `<button type="button" class="wx" data-go="wx" aria-label="Weather. Change your town or the weather">${ic(!k?'cloudy':k==='sunny'?'sun':k==='clear'?'moon':k)}<mark>${!k?'Checking the weather':t?`${t} and ${WORD[k]}, ${esc(town())}`:`${WORD[k][0].toUpperCase()+WORD[k].slice(1)}, picked by you`}</mark></button>`}
function wxChanged(){const w=stage.querySelector('.page:last-of-type .wx');if(w)w.outerHTML=wxLine();const s=x.saver();if(s)s.draw();else if(x.now()==='chick')redo()}
async function weather(){if(document.hidden)return;const L=S.wxLoc;
 try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&current=weather_code,is_day,temperature_2m&temperature_unit=fahrenheit&timezone=auto`),c=(await r.json()).current;
  S.lastWx={code:c.weather_code,isDay:c.is_day,temp:Math.round(c.temperature_2m),at:Date.now()};C.save();wxChanged()}
 catch(e){/* offline: keep the last one */wxChanged()}}
setInterval(weather,18e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!(S.lastWx&&Date.now()-S.lastWx.at<6e5))weather()});
const msg=(id,t)=>{const m=$(id);if(m)m.textContent=t};
const setTown=(name,lat,lon)=>{S.wxLoc={name,lat:+(+lat).toFixed(3),lon:+(+lon).toFixed(3)};S.lastWx=null;S.wxPick='auto';C.save();if(x.now()==='settings')redo();weather()};
go.wx=()=>{show('settings');const c=$('wxcard');c&&c.scrollIntoView({block:'start'})};
go.wxpick=k=>{S.wxPick=k;C.save();redo();if(k==='auto')weather()};
go.townset=async()=>{const q=$('town').value.trim();if(!q)return;msg('townmsg','Looking…');
 try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name='+encodeURIComponent(q.split(',')[0])),g=((await r.json()).results||[])[0];if(!g)return msg('townmsg','Couldn’t find that town.');setTown(g.name+(g.admin1?', '+g.admin1:''),g.latitude,g.longitude);msg('townmsg','Set to '+S.wxLoc.name)}
 catch(e){msg('townmsg','You need internet to look up a town.')}};
go.townhere=()=>{if(!navigator.geolocation)return msg('townmsg','This device can’t share its location.');msg('townmsg','Finding you…');navigator.geolocation.getCurrentPosition(p=>{setTown('Here',p.coords.latitude,p.coords.longitude);msg('townmsg','Got it!')},()=>msg('townmsg','Location wasn’t allowed. Type a town instead.'),{timeout:15000})};

/* ---------- pop-ups ---------- */
let pop=null,popBack=null;
function close(){if(!pop)return false;const p=pop;pop=null;p.classList.remove('in');setTimeout(()=>p.remove(),x.lite()?0:200);popBack&&popBack.isConnected&&popBack.focus({preventScroll:true});return true}
function open(label,html,cls=''){close();popBack=document.activeElement;const o=document.createElement('div');o.className='pop '+cls;o.innerHTML=`<div class="popc" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1">${html}</div>`;app.append(o);pop=o;
 o.addEventListener('click',e=>{if(e.target===o)close()});o.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return}if(e.key==='Tab'){const f=[...o.querySelectorAll('button,a,input,select')].filter(n=>n.offsetWidth&&!n.disabled),i=f.indexOf(document.activeElement);if(f.length){e.preventDefault();f[(i+(e.shiftKey?f.length-1:1)+f.length)%f.length].focus()}}});
 requestAnimationFrame(()=>o.classList.add('in'));o.firstChild.focus({preventScroll:true});return o}
go.popx=close;
const X=`<button type="button" class="x popx" data-go="popx" aria-label="Close">${ic('x')}</button>`;

/* ---------- quick timer: runs on its own, so the clock stays and you can go anywhere in the app ---------- */
const left=()=>{const q=S.qt;return q?Math.max(0,q.paused!=null?q.paused:(q.end-Date.now())/1000):0},mmss=s=>{s=Math.ceil(s);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const secs=s=>s<60?s+' sec':s/60+' min';
function strip(){const q=S.qt;if(!q)return'';return `<div class="qt" role="group" aria-label="Quick timer"><i class="qb"><i id="qbar"></i></i>${ic('timer')}<b class="num" id="qleft" role="timer">${mmss(left())}</b><button type="button" data-go="qtpause" aria-label="${q.paused!=null?'Resume':'Pause'} the timer">${ic(q.paused!=null?'play':'pause')}</button><button type="button" data-go="qtadd" aria-label="Add one minute">+1</button><button type="button" data-go="qtstop" aria-label="Stop the timer">${ic('x')}</button></div>`}
function drawStrip(){const w=stage.querySelector('.page:last-of-type .when');if(!w)return;w.classList.toggle('timing',!!S.qt);const o=w.querySelector('.qt');if(o)o.remove();if(S.qt)w.querySelector('.wx').insertAdjacentHTML('beforebegin',strip());tickQt()}
function tickQt(){const q=S.qt;if(!q)return;const l=left(),e=$('qleft'),t=mmss(l);if(e&&e.textContent!==t)e.textContent=t;const b=$('qbar');if(b)b.style.width=Math.min(100,l/q.total*100)+'%';
 const s=x.saver();if(s){const n=s.el.querySelector('.sq');if(n)n.textContent=t}
 if(l<=0&&q.paused==null){const n=q.total;S.qt=null;C.save();drawStrip();if(s){const n=s.el.querySelector('.sq');n&&(n.textContent='')}[0,900,1800].forEach(d=>setTimeout(()=>C.emit('sound','chime'),d));
  if(x.now()==='home'&&!s)chirp('Time’s up! Cluck cluck!',[['Again, '+secs(n),'qt:'+n],['OK','nuno']]);else toast('Time’s up! Your '+secs(n)+' is done.')}}
setInterval(tickQt,250);
go.timer=()=>{if(S.qt&&x.now()==='home')return toast('Your timer is already running.');open('Quick timer',`${X}<h2>${ic('timer')}Quick timer</h2><p>The clock stays. He’ll chirp when time’s up.</p><div class="row">${[30,45,60,120,180,300,600,900].map(s=>chip(secs(s),'qt:'+s)).join('')}</div><div class="row"><label class="own"><input class="sel ownbox" id="qown" type="number" inputmode="numeric" min="1" max="180" value="20" aria-label="Your own minutes">min</label>${B('Start','qtown','red','play')}</div>`,'small')};
go.qt=s=>{close();clear();S.qt={total:+s,end:Date.now()+s*1000,paused:null};C.save();if(x.now()==='home')drawStrip();else show('home')};
go.qtown=()=>go.qt(60*Math.max(1,Math.min(180,Math.round(+document.getElementById('qown').value)||20)));
go.qtpause=()=>{const q=S.qt;if(!q)return;if(q.paused!=null){q.end=Date.now()+q.paused*1000;q.paused=null}else q.paused=left();C.save();drawStrip()};
go.qtadd=()=>{const q=S.qt;if(!q)return;q.paused!=null?q.paused+=60:q.end+=6e4;q.total+=60;C.save();tickQt()};go.qtstop=()=>{S.qt=null;C.save();drawStrip()};

/* ---------- nudges: what he says can come with buttons ---------- */
let acts=null;
const actsHtml=()=>acts?`<div class="nu">${acts.map(([t,g],i)=>B(t,g,i?'':'red')).join('')}</div>`:'';
function clear(){acts=null;const n=stage.querySelector('.page:last-of-type .nu');if(n)n.remove()}
function chirp(t,a){C.say(t);clear();acts=a;const p=stage.querySelector('.page:last-of-type .pad');if(p)p.insertAdjacentHTML('beforeend',actsHtml())}
function nudge(n){const k=n[1];chirp(n[0],k==='s'?[['Stretch now','nugo:mine'],['Later','nuno']]:k==='b'?[['Breathe now','nugo:breathe'],['Later','nuno']]:null)}
C.on('say',()=>{if(acts)clear()});
go.nuno=()=>{clear();C.say('Okay! I’ll be here.')};go.nugo=k=>{clear();k==='mine'?go.mine():show(k)};

/* ---------- title font and battery saver ---------- */
const FONTS=['Fredoka','Grandstander','Sniglet','Mali','Gaegu','Itim','Patrick Hand','Nunito'],font=()=>{const f=S.titleFont;app.style.setProperty('--disp',`"${f}"`);
 /* wide fonts get a smaller clock, so the time always fits beside him */
 Promise.all([document.fonts.load(`700 100px "${f}"`),document.fonts.load('700 100px Fredoka')]).then(()=>{const g=document.createElement('canvas').getContext('2d'),w=n=>{g.font=`700 100px "${n}"`;return g.measureText('00:00').width};app.style.setProperty('--fz',Math.min(1,w('Fredoka')*(f==='Fredoka'?1:.83)/w(f)).toFixed(3))}).catch(()=>{})};font();
go.font=f=>{S.titleFont=f;C.save();font();redo()};
let bat=null,lock=null,idle=0;
function power(){const on=S.saver==='on'||S.saver==='auto'&&!!bat&&!bat.charging&&bat.level<=.2;x.saving(on);app.classList.toggle('saving',on);rest();if(on){lock&&lock.release().catch(()=>{});lock=null}else awake()}
async function awake(){if(app.classList.contains('saving')||document.hidden||lock)return;try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}catch(e){}}
function rest(){clearTimeout(idle);app.classList.remove('dim');if(app.classList.contains('saving'))idle=setTimeout(()=>{if(!C.running())app.classList.add('dim')},60000)}
['pointerdown','keydown'].forEach(k=>addEventListener(k,rest));addEventListener('pointerdown',awake);document.addEventListener('visibilitychange',awake);
if(navigator.getBattery)navigator.getBattery().then(b=>{bat=b;b.onlevelchange=b.onchargingchange=power;power()}).catch(()=>{});power();
go.saving=k=>{S.saver=k;C.save();power();redo()};

/* ---------- backup ---------- */
const give=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
go.backup=()=>{give(new Blob([JSON.stringify({app:'CluckYeah',saved:new Date().toISOString(),data:S},null,1)],{type:'application/json'}),`cluckyeah-progress-${CluckCore.dayKey(new Date())}.json`);msg('bkmsg','Saved to your Downloads.')};
let load=null;go.restore=()=>$('bkfile').click();
app.addEventListener('change',async e=>{if(e.target.id==='rname'){S.routineName=e.target.value.trim().slice(0,24)||'My routine';C.save();return redo()}if(e.target.id!=='bkfile')return;const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text()),d=j&&j.app==='CluckYeah'?j.data:j;if(!d||!Array.isArray(d.log)||!d.log.every(k=>/^\d{4}-\d\d-\d\d$/.test(k)))throw 0;load=d;open('Load this backup?',`<h2>Load this backup?</h2><p>It has <b>${d.log.length} stretch day${d.log.length===1?'':'s'}</b>. It replaces what’s on this device now.</p><div class="row">${B('Load it','restorego','red')}${B('Keep what I have','popx')}</div>`,'small')}catch(_){msg('bkmsg','That file isn’t a CluckYeah backup.')}});
go.restorego=()=>{close();const keep={wear:{head:null,face:null,neck:null,pin:null,bg:null},season:{},badges:[]};Object.assign(S,keep,load);S.wear=Object.assign({},keep.wear,S.wear);S.qt=null;load=null;C.save();x.setTheme();font();power();redo();msg('bkmsg','Your progress is back!')};

/* ---------- share card: a picture of him in his outfit, with the friends he has earned ---------- */
let card=null;
const pict=(svg,w,h)=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))});
async function paint(){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),F=`"${S.titleFont}",Fredoka,sans-serif`;
 try{await Promise.all([document.fonts.load(`700 80px ${F}`),document.fonts.load('800 40px Nunito')])}catch(e){}
 g.fillStyle='#FAF9F3';g.fillRect(0,0,W,H);g.strokeStyle='#CBD9E2';g.lineWidth=3;for(let y=170;y<H;y+=62){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}g.strokeStyle='#F0B4AE';g.beginPath();g.moveTo(84,0);g.lineTo(84,H);g.stroke();
 g.save();g.translate(W/2,112);g.rotate(-.015);g.fillStyle='#F9CB4E';g.fillRect(-330,-62,660,124);g.fillStyle='#1F2B3D';g.textAlign='center';g.textBaseline='middle';g.font=`700 82px ${F}`;g.fillText('Meet my chick!',0,6);g.restore();
 g.save();g.translate(W/2,600);g.rotate(-.02);g.fillStyle='rgba(31,43,61,.13)';g.fillRect(-392,-382,800,800);g.fillStyle='#FCF0BE';g.fillRect(-400,-390,800,800);g.fillStyle='#9DBBE0';g.fillRect(-100,-418,200,56);g.restore();
 const me=await pict(bird('').replace('viewBox="4 12 112 112"','viewBox="-28 0 176 128"'),1000,727);if(me)g.drawImage(me,40,262,1000,727);
 const pals=PALS.ALL.filter(k=>PALS.DAYS[k]<=C.credits()).slice(0,9),pw=Math.min(150,900/Math.max(1,pals.length));for(let i=0;i<pals.length;i++){const im=await pict(`<svg viewBox="0 -4 124 130">${PALS.defs}${PALS.art(pals[i])}</svg>`,240,252);if(im)g.drawImage(im,W/2+(i-pals.length/2)*pw+4,1030-pw*1.02+96,pw-8,(pw-8)*1.05)}
 g.textAlign='center';g.textBaseline='alphabetic';const n=C.totalDays(),s=C.streak();g.fillStyle='#FAF9F3';g.fillRect(150,1142,780,168);g.fillStyle='#1F2B3D';g.font=`700 58px ${F}`;g.fillText(`${n} stretch day${n===1?'':'s'}, ${s} in a row`,W/2,1200);g.fillStyle='#D5403F';g.font='800 40px Nunito';g.fillText('CluckYeah: stretch, study, breathe',W/2,1256);g.fillStyle='#566173';g.font='800 31px Nunito';g.fillText('itsmejeki.github.io/cluckyeah',W/2,1300);return c}
go.share=async()=>{const c=await paint();card=await new Promise(r=>c.toBlob(r,'image/png'));const can=!!(navigator.canShare&&card&&navigator.canShare({files:[new File([card],'c.png',{type:'image/png'})]}));
 open('Share your chick',`${X}<h2>Share your chick</h2><img class="shot" alt="A picture of your chick with ${C.totalDays()} stretch days" src="${c.toDataURL('image/png')}"><div class="row">${can?B('Share','sharego','red'):''}${B('Save the picture','sharesave',can?'':'red')}</div>`)};
go.sharesave=()=>{give(card,'my-cluckyeah-chick.png');toast('Saved to your Downloads.')};
go.sharego=async()=>{try{await navigator.share({files:[new File([card],'my-cluckyeah-chick.png',{type:'image/png'})],title:'My CluckYeah chick',text:'Meet my CluckYeah chick! https://itsmejeki.github.io/cluckyeah/'})}catch(e){if(e.name!=='AbortError')go.sharesave()}};

/* ---------- welcome tour ---------- */
const big=()=>{const k=C.stage().key;return ['egg','crack1','about','cracking'].includes(k)?'growing':k};
const TOUR=[
 ['Meet your chick','He keeps you company at your desk. <b>Tap him</b> and he tells you a pun.',()=>bird('wave',big(),true)],
 ['Stretch, study, breathe','Pick how your day feels and he shows you what to do. There’s a focus timer with breaks, calm breathing, and a <b>quick timer</b> on Home for anything else.',()=>`<img alt="" src="${FIGS['side-reach']}">`],
 ['He grows with you','Stretch once a day and he grows from an egg to a proud rooster. You also earn outfits and seasonal items. A missed day never takes anything away.',()=>A.stages&&`<svg viewBox="12 14 276 108">${['crack1','tiny','rooster'].map((k,i)=>`<g transform="translate(${i*80-6} 0)">${A.stages[k]}</g>`).join('')}</svg>`],
 ['Catch seeds, feed friends','Catch seeds after a stretch, then feed the animals. New friends move in as you keep going. <b>Tap them</b> too. Just not too much!',()=>`<svg viewBox="0 -6 370 134">${PALS.defs}${['rabbit','duck','pig'].map((k,i)=>`<g transform="translate(${i*124} 0)">${PALS.art(k)}</g>`).join('')}</svg>`],
 ['Playground mode','Open it from <b>Our chick</b> and prop up your screen. It’s a clock with your friends playing at their tree house, and it follows your real weather.',()=>`<div class="tp"><img alt="" src="app/scenes/afternoon.webp">${YARD.pic('afternoon',x.me(),['cow','rabbit','frog'])}</div>`]];
let at=0;
function tour(i=0){at=i;const[t,d,a]=TOUR[i];open('Welcome tour',`<div class="tart">${a()}</div><h2>${t}</h2><p>${d}</p><div class="dots">${TOUR.map((_,k)=>`<i class="${k<i?'d':k===i?'c':''}"></i>`).join('')}</div><div class="row">${i?B('Back','tourgo:'+(i-1)):B('Skip','tourend')}${i<TOUR.length-1?B('Next','tourgo:'+(i+1),'red'):B('Let’s go!','tourend','red')}</div>`,'tour')}
go.tour=()=>tour(0);go.tourgo=i=>tour(+i);go.tourend=()=>{S.toured=true;C.save();close()};

/* ---------- Meet the maker: the one page for who made it, how it works, help and the legal bits ---------- */
P.about=()=>['',`<div class="fit" style="align-content:start"><div class="row"><button type="button" class="x" data-go="settings" aria-label="Back to Settings">${ic('back')}</button><h1 class="tape" style="background:var(--blue)">Meet the maker</h1></div>
 <section class="card t maker" id="maker" style="--tc:var(--pink)"><a class="pola" href="https://www.itsmejeki.com/" target="_blank" rel="noopener" aria-label="Visit itsmejeki.com, opens in a new tab"><img src="app/maker.webp" width="763" height="537" alt="Illustration of Jeki in a pink hoodie, cap and headphones, holding an iced coffee, with Siopao on his shoulder"></a>
  <div class="mk"><h2>Hi, I’m Jeki!</h2><p>I brew coffee, make videos, love to sing and build little apps. I made CluckYeah to turn my tablet into a desk clock that reminds me to stretch.</p><div class="row"><a class="b red" href="https://www.itsmejeki.com/" target="_blank" rel="noopener"><span>Visit itsmejeki.com</span></a></div>
  <a class="bc" href="https://brewscool.com" target="_blank" rel="noopener"><span class="bun" aria-hidden="true">${window.BC&&BC.sio?BC.sio.art('smile'):''}</span><span><b>Brew’s Cool</b><br>My coffee journal app, with Siopao. brewscool.com</span></a></div></section><div class="opts">
 <div class="card t"><span class="lab">How it works</span><ul class="how"><li><b>He grows as you stretch.</b> Once a day is all it takes. A missed day never takes progress away.</li><li><b>Outfits and friends.</b> They open on stretch days. Every 3 study or 5 breathing sessions count as a day too.</li><li><b>Seasonal items.</b> Stretch 3 days in a month to keep that month’s item.</li><li><b>Seeds.</b> Catch them in the mini-game, then feed your friends in Playground mode.</li><li><b>Nudges.</b> Little reminders, never from 9 PM to 8 AM.</li></ul></div>
 <div class="stack"><div class="card y t" style="--tc:var(--mint)"><span class="lab">Help</span><div class="row">${B('Show the welcome tour','tour')}</div><p>Write to <a href="mailto:thejekistudio@gmail.com?subject=CluckYeah%20feedback">thejekistudio@gmail.com</a>.</p><p><a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a></p><p class="soft">Screen: ${innerWidth} × ${innerHeight}</p></div>
 <div class="card t" style="--tc:var(--blue)"><span class="lab">CluckYeah ${VERSION}</span><p>© 2026 The Jeki Studio. CluckYeah, the chick and his friends are original characters.</p><p>Your progress stays on this device. Only the weather check goes online.</p></div></div></div></div>`];
x.HOME.about='';x.ORDER.push('about');

/* ---------- Settings cards ---------- */
const set=(t,s,c)=>`<div class="st"><p><b>${t}</b>${s?`<small>${s}</small>`:''}</p>${c}</div>`;
const seg=(g,l,v)=>`<div class="seg">${l.map(([k,t])=>`<button type="button" data-go="${g}:${k}" aria-pressed="${v===k}">${t}</button>`).join('')}</div>`;
const fontRow=()=>{const n=FONTS.length,i=Math.max(0,FONTS.indexOf(S.titleFont)),b=(d,t)=>`<button type="button" data-go="font:${FONTS[(i+d+n)%n]}" aria-label="${t} font">${ic('back')}</button>`;
 return set('Font',`${i+1} of ${n}`,`<div class="step">${b(-1,'Previous')}<span style="font-family:'${FONTS[i]}'" aria-live="polite">${FONTS[i]}</span>${b(1,'Next')}</div>`)};
go.town=()=>{const b=$('townbox'),o=b.hidden;b.hidden=!o;app.querySelector('.page:last-of-type [data-go=town]').setAttribute('aria-expanded',o);if(o)$('town').focus()};
const settings=()=>`<div class="stack"><div class="card t" id="wxcard" style="--tc:var(--sun)">
 ${set('Weather',esc(S.wxLoc.name),`<button type="button" class="lnk" data-go="town" aria-expanded="false" aria-controls="townbox">Change town</button>`)}
 <div class="row" id="townbox" hidden><input class="sel" id="town" type="text" placeholder="Type a town" aria-label="Type a town" autocomplete="off">${B('Set','townset')}${B('Use my location','townhere')}</div><p class="soft" id="townmsg" role="status"></p>
 ${seg('wxpick',[['auto','Live'],['sunny','Sunny'],['rain','Rain'],['storm','Storm'],['snow','Snow']],S.wxPick)}
 ${set('Battery saver','Auto starts at 20%',seg('saving',[['auto','Auto'],['on','On'],['off','Off']],S.saver))}</div>
 <div class="card t" style="--tc:var(--blue)">${set('Backup','Keep or move your chick',`<div class="two">${B('Save','backup')}${B('Load','restore')}</div>`)}<input type="file" id="bkfile" accept=".json,application/json" hidden><p class="soft" id="bkmsg" role="status"></p>
 <div class="ends">${B('Maker and help','about')}${B('Opening','opening')}${installed?B('Close app','exit'):''}</div></div></div>`;

/* ---------- Back, Close and offline ---------- */
const installed=matchMedia('(display-mode:fullscreen),(display-mode:standalone),(display-mode:minimal-ui)').matches||document.referrer.startsWith('android-app://')||navigator.standalone===true;
let armed=0,about='';const twice=t=>{if(about===t&&Date.now()-armed<2200){armed=0;return true}armed=Date.now();about=t;toast(t);return false};
/* true = handled inside the app; false = let the phone leave */
function back(){if(pop){if(pop.classList.contains('tour'))go.tourend();else close();return true}const o=app.querySelector('.open');if(o){o.click();return true}if(x.saver()){x.closeSaver();return true}
 const n=x.now();if(C.running()){if(twice('Press back again to stop.')){C[C.running()].stop()}return true}
 const up={routine:'stretch',about:'settings',end:'home'}[n];if(up||n!=='home'){show(up||'home');return true}return !twice('Press back again to close.')}
if(installed){const hold=()=>history.pushState({cy:'top'},'');history.replaceState({cy:'root'},'');hold();let t;addEventListener('popstate',()=>{clearTimeout(t);const n=x.now(),home=n==='home'&&!pop&&!x.saver()&&!C.running();if(!back())return history.back();home?t=setTimeout(()=>history.state&&history.state.cy==='root'&&hold(),2200):hold()})}
go.exit=()=>{const android=/Android/i.test(navigator.userAgent),homeI='intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.HOME;launchFlags=0x10000000;end';
 if(android)location.href=document.referrer.startsWith('android-app://')?'intent://close#Intent;scheme=cluckyeah;package=com.thejekistudio.cluckyeah;S.browser_fallback_url='+encodeURIComponent(homeI)+';end':homeI;else try{window.close()}catch(e){}setTimeout(()=>document.visibilityState==='visible'&&toast(android?'Swipe up to close.':'Close this window to exit.'),700)};

return{pop:open,set,seg,fontRow,wxLine,strip,actsHtml,settings,nudge,chirp,clear,back,weather,tour,close,left,sky:()=>{const k=kind();return k==='rain'||k==='storm'||k==='snow'?k:''},mmss,open:()=>!!pop,tick:tickQt}};
