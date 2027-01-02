/* The rebuilt screens. The rules live in core.js; this file only draws pages and listens. */
(function(){
'use strict';
const D=DATA,A=ART,Q=new URLSearchParams(location.search);
/* /next/ is the test copy: it starts from a copy of your real chick and never touches the real one */
const KEY=/\/next\//.test(location.pathname)?'cluckyeah.next':'cluckyeah.v1';
if(KEY!=='cluckyeah.v1')try{const v=localStorage.getItem('cluckyeah.v1');if(v&&!localStorage.getItem(KEY))localStorage.setItem(KEY,v)}catch(e){}
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let savingOn=false;const lite=()=>calm.matches||savingOn;   // battery saver keeps things as still as the phone's own 'reduce motion'
D.promos=null;   // the chick only tells puns now; Siopao does the promoting, and only when someone taps him
const C=CluckCore.create(D,{key:KEY}),S=C.state;
C.rewards.list=A.rewards;C.rewards.seasonal=window.SEASONS||[];
const app=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let turn=S.turn in TURNS?S.turn:'slide',touch=[0,0];
const setTheme=()=>{const dark=S.themeAuto&&matchMedia('(prefers-color-scheme:dark)').matches;app.dataset.theme=dark?'midnight':S.theme;const c=getComputedStyle(app).getPropertyValue('--paper').trim(),m=document.querySelector('meta[name=theme-color]');if(c&&m)m.content=c};setTheme();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',setTheme);

/* ---- drawings ---- */
const I={home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',stretch:'<circle cx="12" cy="5" r="2.4"/><path d="M12 8v7M12 15l-4 6M12 15l4 6M12 10 5 5M12 10l7-5"/>',study:'<path d="M12 6c-2-2-5-2-8-1.500v14c3-.5 6-.5 8 1.500 2-2 5-2 8-1.500v-14C17 4 14 4 12 6zM12 6v14"/>',breathe:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',chick:'<path d="M12 3c5 0 7.500 4.500 7.500 9.500S16 21 12 21s-7.500-3.500-7.500-8.500S7 3 12 3zM10 13l2 2.500 2-2.500z"/><path d="M8.500 10v.1M15.500 10v.1"/>',share:'<path d="M12 15V4M8 7.500 12 3.500l4 4M6 11H4.500v9h15v-9H18"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',shrink:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M10.300 3h3.400l.5 2.600 1.900 1.100 2.500-.9 1.700 2.900-2 1.700v2.200l2 1.700-1.700 2.900-2.500-.9-1.900 1.100-.5 2.600h-3.400l-.5-2.600-1.900-1.100-2.500.9-1.700-2.900 2-1.700v-2.200l-2-1.700 1.700-2.900 2.500.9 1.900-1.100z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.500 5.500 7 7M17 17l1.500 1.500M18.500 5.500 17 7M7 17l-1.500 1.500"/>',play:'<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',back:'<path d="M14 5l-7 7 7 7"/>',check:'<path d="M5 13l4.500 4.500L19 7"/>'};
const START_SEEDS=10,SEED='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 4 6 8 6 11.500S15.500 21 12 21s-6-3-6-6.500S8 7 12 3z" style="fill:#C98F4B"/></svg>';
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const EGGS=['egg','crack1','about','cracking'],SH='<ellipse class="k-shadow" cx="60" cy="117" rx="30" ry="4.500" fill="rgba(31,43,61,.16)"/>';
function bird(mode,key,plain){key=key||C.stage().key;let back='',worn='',side='';
  if(!plain)for(const k of Object.values(S.wear)){const r=k&&[...A.rewards,...C.rewards.seasonal].find(x=>x.key===k);if(!r)continue;const g=`<g class="r r-${r.key}">${r.art}</g>`;if(r.where==='on'){if(!EGGS.includes(key))worn+=g}else if(r.where==='back')back+=g;else side+=g}
  let art=A.stages[key];if(worn){const i=art.lastIndexOf('</g>');art=art.slice(0,i)+worn+'</g>'}
  return `<svg class="k ${mode||''}" viewBox="4 12 112 112" overflow="visible" role="img" aria-label="Your chick: ${C.stage().name}">${back}${SH}${art}${side}</svg>`}
const pic=(n,c='fig')=>{const f=D.figure[n];return f?`<img class="${c}" alt="" src="${FIGS[fk(n)]}">`:`<span class="${c}"></span>`};
const fk=n=>(D.figure[n]||'').replace(/^.*\/\d+-|\.svg$/g,'');
const logo=()=>`<svg class="k" viewBox="18 14 84 104" aria-hidden="true">${A.stages.tiny}</svg>`;
const arrow='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 3c2 13 10 20 24 22M19 18l8 7-9 5"/></svg>';
const spark=(s)=>`<svg class="spark" style="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 6 3 9 10 10-7 1-9 4-10 10-1-6-3-9-10-10 7-1 9-4 10-10z"/></svg>`;
const mins=l=>Math.max(1,Math.round(l.reduce((a,r)=>a+(r.s||r[1]),0)/60));
const B=(t,go,c='',i='')=>`<button type="button" class="b ${c}" data-go="${go}">${i?ic(i):''}<span>${t}</span></button>`;

/* ---- pages: each returns its own paper. Nothing is shared between two pages ---- */
let fig=null,pick=null,line='Let’s wing it!',ended=null;
const say=()=>`<p class="say" id="say" aria-live="polite"><span>${esc(line)}</span><svg viewBox="0 0 22 18" aria-hidden="true"><path d="M1 0C3 8 1 13 -3 17 8 15 16 9 18 0"/></svg></p>`;
const badges=c=>`<div class="bd ${c}"><span class="lab">Badges</span><ul class="badges">${C.rewards.badges.map(([k,n])=>`<li><button type="button" class="${S.badges.includes(k)?'got':''}" data-go="badge:${k}">${n}</button></li>`).join('')}</ul></div>`;
/* how high his head reaches in the drawing, so the callout always sits just above it: eggs are short, hats are tall */
const headTop=()=>S.wear.head&&!EGGS.includes(C.stage().key)?1:{egg:.82,crack1:.82,about:.82,cracking:.82,young:.88}[C.stage().key]||.93;
/* seasonal items: stretch 3 days in the month to keep them. This month's sits with the outfits; all 14 live in the Keepsakes sticker album */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const sPic=r=>`<svg viewBox="${r.box?[r.box[0]-3,r.box[1]-3,r.box[2]+6,r.box[3]+6].join(' '):'4 12 112 112'}" aria-hidden="true">${r.art}</svg>`;
const sLeft=()=>{const k=CluckCore.dayKey(new Date()).slice(0,7);return Math.max(1,C.rewards.SEASON_NEED-S.log.filter(x=>x.startsWith(k)).length)},kept=()=>C.rewards.seasonal.filter(r=>S.season[r.key]).length;
const seasonal=()=>{const m=new Date().getMonth()+1,n=sLeft();
 return C.rewards.seasonal.filter(r=>r.month===m||S.season[r.key]&&S.wear[r.spot]===r.key).map(r=>{const tag=`<em>${MON[r.month-1]}</em>`;
  return S.season[r.key]?`<button type="button" class="it sn" data-go="wear:${r.key}" aria-pressed="${S.wear[r.spot]===r.key}" aria-label="${esc(r.name)}, seasonal" title="${esc(r.name)}">${sPic(r)}${tag}</button>`:`<button type="button" class="it sn" disabled aria-label="${esc(r.name)}, stretch ${n} more day${n>1?'s':''} this month"><i>${sPic(r)}</i>${tag}${n}<br>day${n>1?'s':''}</button>`}).join('')};
const shelf=()=>{const m=new Date().getMonth()+1,n=sLeft();return `<div class="shelf">${C.rewards.seasonal.map(r=>{const has=S.season[r.key],now=r.month===m,on=has&&S.wear[r.spot]===r.key;
  return `<button type="button" class="kp${has?' has':now?' now':''}" data-go="keep:${r.key}"${has?` aria-pressed="${on}"`:''} aria-label="${esc(r.name)}, ${MONTHS[r.month-1]}${has?'':', not yet'}"><span class="kpi">${sPic(r)}</span><small>${!has&&now?`${n} day${n>1?'s':''}`:MON[r.month-1]}</small></button>`}).join('')}<div class="kpme">${bird('')}</div></div>`};
/* a little speech bubble pointing at whatever was tapped: above it, or below when there's no room, or beside it */
let bubT=0,bubAt=0;function callout(el,text,beside){document.querySelectorAll('.sobub.tip').forEach(x=>x.remove());clearTimeout(bubT);if(!el)return;
 const b=document.createElement('p');b.className='sobub sioq now tip';b.setAttribute('role','status');b.textContent=text;document.body.append(b);bubAt=Date.now();const r=el.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight,c=r.left+r.width/2;
 if(beside&&r.right+w+12<innerWidth){b.classList.add('l');b.style.left=r.right+4+'px';b.style.top=r.top+r.height*.4-h/2+'px';}
 else{const up=r.top-h-10>4,x=Math.max(8,Math.min(innerWidth-w-8,c-w/2));b.classList.add(up?'c':'t');b.style.left=x+'px';b.style.top=(up?r.top-h-10:r.bottom+10)+'px';b.style.setProperty('--tx',c-5-x+'px')}
 bubT=setTimeout(()=>b.remove(),4200)}
addEventListener('scroll',()=>{if(Date.now()-bubAt>300)callout()},true);addEventListener('pointerdown',()=>callout(),true);addEventListener('resize',()=>callout());
const HOWTO={first:['Finish your first stretch.'],s7:['Stretch 7 days in a row.',()=>C.bestStreak(),7],s30:['Stretch 30 days in a row.',()=>C.bestStreak(),30],d50:['Stretch on 50 days. They don’t have to be in a row.',()=>C.totalDays(),50],d100:['Stretch on 100 days. They don’t have to be in a row.',()=>C.totalDays(),100],study:['Finish 10 study sessions.',()=>S.studyDone,10],calm:['Finish 10 breathing sessions.',()=>S.breatheDone,10],season:['Stretch 3 days in one month to keep that month’s item.']};
const P={
 home:()=>{const t=new Date(),n=C.todayCount(),wk=[];if(!C.totalDays())line='Stretch today and your egg starts to crack.';for(let i=6;i>=0;i--){const d=new Date(t);d.setDate(t.getDate()-i);const k=CluckCore.dayKey(d);wk.push(`<li><i class="${S.log.includes(k)?'on ':''}${i?'':'now'}">${S.log.includes(k)?ic('check'):''}</i>${'SMTWTFS'[d.getDay()]}</li>`)}
  return['',`<div class="fit home"><div class="when${S.qt?' timing':''}"><p class="tape date">${t.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p><div class="clock num" id="clock"></div>
  ${M.strip()}${M.wxLine()}<ul class="week" aria-label="Days stretched this week">${wk.join('')}</ul></div>
  <div class="hero"><div class="padbox"><div class="pad" style="--head:${headTop()}"><div class="sheet"></div><button type="button" class="chick" data-go="tap" aria-label="Tap the chick">${bird(t.getHours()>=20?'sleepy':'idle')}</button>
  ${n?`<span class="hint hand h1">${n} done<br>today!${arrow}</span>`:''}<span class="hint hand h2">Day ${C.totalDays()}!${arrow}</span>${spark('left:1em;bottom:9%')}${spark('right:1em;top:12%;width:1.1em')}${say()}${M.actsHtml()}</div></div></div>
  <div class="acts">${B(C.doneToday()?'Stretch again':'Stretch now','mine','red big','play')}${B('Study','study','','study')}${B('Breathe','breathe','','breathe')}${B('Timer','timer','tm','timer')}</div></div>`]},
 stretch:()=>['',`<div class="fit" style="align-content:start"><h1 class="tape">How’s your day?</h1><div class="pols">
  ${Object.entries(D.routines).map(([k,l])=>`<button type="button" class="card t pol" data-go="pick:${esc(k)}">${pic(l[l.length>3?2:0][0])}<b>${esc(k)}</b><small class="soft">${l.length} stretches, ${mins(l)} min</small></button>`).join('')}
  <button type="button" class="card t pol" data-go="pick:mine">${pic(S.routine[0]&&S.routine[0].n||'Neck rolls')}<b>${esc(S.routineName)}</b><small class="soft">${S.routine.length} stretches, ${mins(S.routine)} min</small></button></div>
  <div class="card y quick"><b>Just a quick one?</b><div class="row">${[[30,'30 sec'],[45,'45 sec'],[60,'1 min']].map(([s,t])=>`<button type="button" class="chip" data-go="quick:${s}">${t}</button>`).join('')}</div></div></div>`],
 routine:()=>{const mine=pick==='mine',l=mine?S.routine.map(r=>[r.n,r.s]):D.routines[pick];
  const T=[15,30,45,60,90,120].map(x=>[x,x<60?x+' sec':x/60+' min']);
  return['',`<div class="fit" style="align-content:start"><div class="row"><button type="button" class="x" data-go="stretch" aria-label="Back to Stretch">${ic('back')}</button><h1 class="tape" style="background:var(--pink)">${mine?esc(S.routineName):esc(pick)}</h1><span class="soft">${l.length} stretches, ${mins(l)} min</span></div>
  <ol class="list">${l.map(([n,s],i)=>`<li>${pic(n)}<b>${esc(n)}</b>${mine?`<select class="sel" data-len="${i}" aria-label="Length of ${esc(n)}">${T.map(([v,t])=>`<option value="${v}"${v===s?' selected':''}>${t}</option>`).join('')}</select><button type="button" class="x" data-go="del:${i}" aria-label="Remove ${esc(n)}">${ic('x')}</button>`:`<span class="soft">${s<60?s+' sec':s/60+' min'}</span>`}</li>`).join('')}</ol>
  ${mine?`<div class="row"><label class="rn">Name <input class="sel" id="rname" type="text" maxlength="24" value="${esc(S.routineName)}" autocomplete="off"></label><select class="sel" id="add" aria-label="Add a stretch"><option value="">Add a stretch…</option>${Object.keys(D.figure).map(n=>`<option>${esc(n)}</option>`).join('')}</select><select class="sel" id="rest" aria-label="Rest between">${[0,5,10,15,20,30].map(v=>`<option value="${v}"${v===S.rest?' selected':''}>${v?'Rest '+v+' sec between':'No rests'}</option>`).join('')}</select></div>`:''}
  <div class="bar">${B('Start',mine?'mine':'start','red big','play')}${mine?'':B('Use as my routine','use')}</div></div>`]},
 run:()=>['',`<div class="fit run"><div class="card t show" id="show"><div class="figbox" id="fb"><i class="ground" id="gs"></i><canvas id="fig"></canvas><div class="pic" id="jack" hidden></div></div><span class="flag hand" id="flag"></span><div class="next" id="nx"></div></div>
  <div class="info"><div class="dots" id="dots"></div><h2 id="rn"></h2><p class="feel" id="rf"></p><p class="tip" id="rt"></p><div class="big num" id="big" role="timer"></div>
  <div class="ctl">${B('Pause','pause','ink')}${B('Skip','skip')}${B('Stop','stop')}</div></div></div>`],
 end:()=>{const e=ended||{kind:'stretch',mins:5,count:6},g=e.kind==='game',s=e.kind==='stretch';
  return['grid',`<div class="fit end">${noted(`<div class="chick">${bird('celebrate')}</div>`)}<h1>${g?e.score+' seeds!':s?'Cluck yeah!':e.kind==='study'?'Egg-cellent focus!':'Nice and calm.'}</h1>
  <p>${g?((e.newBest?'That’s your best yet.':'Your best is '+e.best+'.')+` ${S.seeds} in the bag for your friends.`):s?`${e.count>1?e.count+' stretches':'One stretch'}, ${e.mins} min. ${C.doneToday()?'Today is marked.':''}`:e.kind==='study'?'One more session in the nest.':'Carry that feeling with you.'}</p>
  <div class="row">${s&&!C.doneToday()?B('Mark stretched today','mark','red'):''}${g?B('Feed your friends','feed','red'):''}${B('Back to clock','home',g||s&&!C.doneToday()?'':'red')}${B(g?'Play again':'Catch seeds for your friends','game')}</div></div>`]},
 study:()=>['grid',`<div class="fit study"><h1 class="tape" style="background:var(--blue)">What are you working on?</h1><div class="desk">${desk('idle')}</div><div class="set">
  <div class="row">${D.study.kinds.map(k=>`<button type="button" class="chip" data-go="kind:${k}" aria-pressed="${k===S.studyKind}">${k}</button>`).join('')}</div>
  <div><span class="lab">How many minutes?</span><div class="row">${[15,30,45,60].map(m=>`<button type="button" class="chip" data-go="len:${m}" aria-pressed="${m===S.studyMins}">${m}</button>`).join('')}<label class="yours"><input class="sel ownbox" id="own" type="number" min="1" max="180" value="${S.studyMins}" aria-label="Your own length in minutes">yours</label></div></div>
  <div><span class="lab">Break after</span><div class="row">${[[0,'None'],[5,'5 min'],[10,'10 min']].map(([m,t])=>`<button type="button" class="chip" data-go="brk:${m}" aria-pressed="${m===S.studyBreak}">${t}</button>`).join('')}</div></div>
  <div class="bar">${B('Start','studygo','red big','play')}</div></div></div>`],
 studyrun:()=>['grid',`<div class="fit study"><h1 class="tape" style="background:var(--blue)" id="st">${esc(S.studyKind)}</h1><div class="desk">${desk('study')}</div><div class="set">
  <div class="big num" id="big" role="timer"></div><div class="prog"><i id="prog"></i></div><p id="then"></p><div class="ctl">${B('Pause','pause','ink')}${B('Skip','skip')}${B('Stop','stop')}</div><div class="row">${B('Desk stretch','deskst','','stretch')}<span id="play"></span></div></div></div>`],
 breathe:()=>['sun',`<div class="fit" style="align-content:center;gap:1.3em"><h1 class="tape" style="background:var(--card)">Pick a way to breathe</h1><div class="techs">
  ${D.techniques.map((t,i)=>`<button type="button" class="card tech" data-go="tech:${i}" aria-pressed="${i===S.tech}"><b>${esc(t.name)}</b><span>${t.counts}</span><small>${esc(t.what)}</small></button>`).join('')}</div>
  <div class="row"><span class="lab" style="margin:0">How long?</span>${[1,3,5].map(m=>`<button type="button" class="chip" data-go="blen:${m}" aria-pressed="${m===S.brLen}" style="${m===S.brLen?'background:var(--ink);color:var(--paper)':''}">${m} min</button>`).join('')}</div><div class="bar">${B('Start','breathgo','red big','play')}</div></div>`],
 breathrun:()=>['sun',`<div class="fit calm"><div class="pacer"><div class="ring"><div class="ball" id="ball"></div><div class="cue"><span id="cue">Breathe in</span><b class="num" id="cnt">4</b></div></div></div>
  <div class="side">${noted(`<div class="chick">${bird('')}</div>`)}<h2>${esc(D.techniques[S.tech].name)}</h2><p id="rounds"></p><div class="ctl">${B('Pause','pause','ink')}${B('Stop','stop')}</div></div></div>`],
 chick:()=>{const st=C.stage(),nx=D.stages.find(s=>s.days>C.totalDays()),items=[...A.rewards.map((r,i)=>[r,i,C.rewards.dayFor(i)]),...PALS.ALL.map(k=>[k,-1,PALS.DAYS[k]])].sort((a,b)=>a[2]-b[2]),left=i=>C.rewards.dayFor(i)-C.credits();
  return['',`<div class="fit me"><div class="mh"><h1 class="tape" style="background:var(--sun)">Our chick</h1><button type="button" class="shr" data-go="share">${ic('share')}Share</button><button type="button" class="tosaver" data-go="saver">${ic('expand')}Playground mode</button></div><div class="set"><div class="card t now" style="--tc:var(--blue)">${noted(`<div class="chick">${bird(st.key==='rooster'?'crow':'preen')}</div>`)}
   <ul class="stats"><li>Days stretched<b>${C.totalDays()}</b></li><li>Day streak<b>${C.streak()}</b></li><li>Best streak<b>${C.bestStreak()}</b></li></ul></div>
   <ol class="grow">${D.stages.map(s=>`<li class="${C.totalDays()>=s.days?'had':''}${s===st?' at':''}"><svg class="k" viewBox="4 12 112 112" aria-hidden="true">${A.stages[s.key]}</svg>Day ${s.days}</li>`).join('')}</ol>
   <p class="grown">${nx?`<b>${nx.days-C.totalDays()} more day${nx.days-C.totalDays()>1?'s':''}</b> until ${nx.days===1?'his first crack':'he’s '+nx.name}.`:'All grown up. What a bird.'}</p>${badges('lb')}${yard(SCENES.includes(S.scene)?S.scene:scene())}</div>
   <div class="set rt"><div class="card y t dress" style="--tc:var(--pink)"><div class="dh"><span class="lab">Outfits and friends</span><button type="button" class="ksb" data-go="shelf">Keepsakes <b>${kept()} of ${C.rewards.seasonal.length}</b></button></div><div class="closet" tabindex="0" aria-label="Outfits and friends">${seasonal()}${items.map(([r,i])=>i<0?friend(r):C.rewards.isOpen(r,i)?`<button type="button" class="it" data-go="wear:${r.key}" aria-pressed="${S.wear[r.spot]===r.key}" aria-label="${esc(r.name)}" title="${esc(r.name)}"><svg viewBox="${r.box?[r.box[0]-3,r.box[1]-3,r.box[2]+6,r.box[3]+6].join(' '):'4 12 112 112'}">${r.art}</svg></button>`:`<button type="button" class="it" disabled aria-label="${esc(r.name)}, locked">${left(i)}<br>day${left(i)>1?"s":""}</button>`).join('')}</div></div>${badges('rb')}</div></div></div>`]},
 game:()=>['',`<div class="fit game"><div class="score"><b class="num" id="pts">0 seeds</b><span>Best ${S.best}</span><b class="num" id="big">1:00</b></div><div class="field" id="field"><div class="chick" id="pk">${bird('idle')}</div></div><div class="row"><span class="soft">Gold counts as 3. It all feeds your friends.</span>${B('Stop','stop')}</div></div>`],
 settings:()=>{const P5=[['honey','Honey','#FAF9F3','#D5403F'],['pastel','Matcha','#FBFAF1','#8FAE5F'],['cinnamon','Cinnamon','#F7EDE0','#A9482A'],['romaxy','Romaxy','#FEF9FB','linear-gradient(#B2D8E8 22%,#FBE4EC 0 39%,#F3C3D6 0 61%,#FBE4EC 0 78%,#B2D8E8 0)'],['midnight','Midnight','#1B2233','#F4837B']];
  return['',`<div class="fit sets"><h1 class="tape" style="background:var(--pink)">Settings</h1><div class="opts"><div class="stack"><div class="card t">
  ${M.set('Color',S.themeAuto?'Auto':P5.find(p=>p[0]===S.theme)[1],`<div class="sw">${P5.map(([k,n,b,c])=>`<button type="button" data-go="theme:${k}" aria-pressed="${S.theme===k&&!S.themeAuto}" aria-label="${n}" title="${n}" style="background:${b}"><i style="background:${c}"></i></button>`).join('')}</div>`)}
  ${M.set('Page turns','',M.seg('turn',Object.entries(TURNS).map(([k,t])=>[k,t.name]),turn))}${M.fontRow()}</div>
  <div class="card y t togs" style="--tc:var(--mint)">${tog('h24','24-hour clock')}${tog('sound','Beeps')}${tog('nudges','Chick nudges')}${tog('themeAuto','Auto dark')}</div></div>
  ${M.settings()}</div></div>`]}
};
const tog=(k,t)=>`<label class="tog">${t}<input type="checkbox" id="t-${k}" data-tog="${k}"${S[k]?' checked':''}></label>`;
const noted=h=>`<div class="noted"><i class="sheet"></i>${h}</div>`;
const emo=(k,i)=>`<span class="emo hand e${i}" data-n="${k}">${DESK.EMO[S.studyKind][k]}</span>`;
const desk=(m,still)=>`<div class="work"><i class="sheet"></i><svg class="deskart" viewBox="0 -26 320 320" role="img" aria-label="Your chick at his table, ${S.studyKind.toLowerCase()}">${bird(m).replace('<svg class','<svg x="54" y="18" width="212" height="212" class')}<ellipse cx="160" cy="257" rx="150" ry="10" fill="rgba(31,43,61,.14)"/>${DESK.TABLE}${DESK.THINGS[S.studyKind]}</svg><div class="emos" aria-hidden="true">${[0,1,2].map(i=>emo(i,i)).join('')}</div></div>`;
/* which scene he walks in: the weather first, then fall and the time of day */
const SCENES=['morning','afternoon','sunset','evening','fall','rainy','stormy','winter'];
function scene(w=M.sky()){const d=new Date(),h=d.getHours(),m=d.getMonth();if(w==='storm')return'stormy';if(w==='rain')return'rainy';if(w==='snow')return'winter';if(h>=20||h<5)return'evening';if(h>=17)return'sunset';if(m>7&&m<11)return'fall';return h<12?'morning':'afternoon'}
/* friends he has earned; tap one to send it home or call it back */
const mates=()=>S.pals==='none'?[]:PALS.ALL.filter(k=>(S.pals==='all'||PALS.DAYS[k]<=C.credits())&&!(S.away||[]).includes(k));
const friend=k=>{const n=PALS.DAYS[k]-C.credits(),pic=PALS.own(`<svg viewBox="2 -6 118 132">${PALS.defs}${PALS.art(k)}</svg>`),N=PALS.NAMES[k];return n<1||S.pals==='all'?`<button type="button" class="it pl" data-go="pal:${k}" aria-pressed="${!(S.away||[]).includes(k)}" aria-label="${N}, in the playground" title="${N}">${pic}</button>`:`<button type="button" class="it pl" disabled aria-label="A new friend, locked"><i>${pic}</i>${n}<br>day${n>1?'s':''}</button>`};
function newFriends(){const o=PALS.ALL.filter(k=>PALS.DAYS[k]<=C.credits()),had=S.seenPals;S.seenPals=o;if(had&&!Q.has('still'))o.filter(k=>!had.includes(k)).forEach((k,i)=>setTimeout(()=>toast(`New friend: ${PALS.NAMES[k]}!`),3700+i*3000));C.save()}
const yard=sc=>{const st=C.stage().key,me=SH+bird('',st).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(SH,'');return `<div class="play card"><img src="app/scenes/${sc}.webp" alt="Your chick and his friends at their tree house">${YARD.pic(sc,me,mates())}<button type="button" class="max" data-go="saver" aria-label="Open as a screensaver">${ic('expand')}</button></div>`};
const TABS=[['home','Home','--card'],['stretch','Stretch','--pink'],['study','Study','--blue'],['breathe','Breathe','--sun'],['chick','Chick','--mint']];
const HOME={routine:'stretch',run:'stretch',end:'',studyrun:'study',breathrun:'breathe',game:'chick',settings:''};
const ORDER=['home','stretch','routine','run','study','studyrun','breathe','breathrun','chick','game','settings','end'];

/* ---- moving between pages ---- */
app.innerHTML=`<div class="in"><header class="top">${logo()}<b>CluckYeah</b><button type="button" class="gear" data-go="settings" aria-label="Settings">${ic('gear')}</button></header><main class="stage" id="stage"></main>
 <nav class="rail" aria-label="Pages">${logo()}${TABS.map(([k,n,c])=>`<button type="button" class="tab" style="--c:var(${c})" data-go="${k}">${ic(k)}<span>${n}</span></button>`).join('')}<button type="button" class="gear" data-go="settings" aria-label="Settings">${ic('gear')}</button></nav></div>`;
const stage=document.getElementById('stage'),$=i=>stage.querySelector('.page:last-of-type #'+i);
let now='',old=null,play=null;
function make(k){const[c,h]=P[k](),s=document.createElement('section');s.className='page '+c;s.dataset.page=k;s.innerHTML=h;const y=s.querySelector('.cast');if(y)requestAnimationFrame(()=>ROAM.start(y,{calm:lite(),fed:fedToday}));return s}
function tidy(){if(play){const p=play;play=null;p.cancel&&p.cancel()}if(old){old.remove();old=null}stage.querySelectorAll(':scope>.page:not(:last-of-type),:scope>div').forEach(x=>x.remove());const p=stage.lastElementChild;if(p){p.style.cssText=''}}
function show(k,still){
  tidy();if(fig){const f=fig;fig=null;setTimeout(()=>f.stop(),900)}
  const a=stage.lastElementChild,b=make(k),d=ORDER.indexOf(k)>=ORDER.indexOf(now)?1:-1;stage.append(b);now=k;
  app.querySelectorAll('.tab').forEach(t=>{const on=t.dataset.go===(k in HOME?HOME[k]:k);on?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current')});
  if(k==='home')tickClock();if(k==='end')ended=null;
  if(!a)return;if(still||lite()){a.remove();return}
  old=a;a.style.pointerEvents='none';const r=stage.getBoundingClientRect(),m=(TURNS[turn]||TURNS.slide).go(a,b,d,touch[0]-r.left,touch[1]-r.top);play=m;m.finished.then(()=>{if(play===m)tidy()}).catch(()=>{});
}
const redo=()=>{const y=stage.lastElementChild.scrollTop;show(now,true);stage.lastElementChild.scrollTop=y};
function toast(t){const o=document.createElement('div');o.className='toast';o.textContent=t;stage.parentNode.append(o);setTimeout(()=>o.remove(),2800)}

/* ---- the clock, the talking ---- */
function tickClock(){const c=$('clock');if(!c)return;const t=new Date(),h=t.getHours(),p=n=>String(n).padStart(2,'0');c.innerHTML=`${S.h24?p(h):h%12||12}:${p(t.getMinutes())}<span>${S.h24?'':`<u>${h<12?'AM':'PM'}</u>`}<i>${p(t.getSeconds())}</i></span>`}
setInterval(tickClock,1000);
C.on('say',e=>{line=e.text;const s=$('say');if(s)s.firstChild.textContent=line});
C.on('unlocked',n=>setTimeout(()=>toast('New: '+n.join(', ')),700));
let ac;C.on('sound',k=>{if(!S.sound)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();const f={beepShort:[660,.09],beepLong:[880,.3],softBeep:[440,.12],chime:[988,.6],peck:[520,.05],peckGold:[1040,.15]}[k]||[600,.1],o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f[0];g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+f[1]);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+f[1])}catch(e){}});

/* ---- timers: core says what happens, the page shows it ---- */
const time=l=>`${l.m}:<i>${l.s}</i>`;
C.on('stepChange',e=>{
  if(e.kind==='stretch'){if(now!=='run')show('run');
    $('rn').textContent=e.rest?'Rest. Next: '+e.name:e.name;$('rf').textContent='Feel it: '+e.feel;$('rt').textContent=e.short||e.how;$('flag').textContent=e.rest?'shake it out':'slow & easy';$('show').classList.toggle('rest',e.rest);
    $('dots').innerHTML=Array.from({length:e.of},(_,i)=>`<i class="${i+1<e.number?'d':i+1===e.number?'c':''}"></i>`).join('');$('nx').hidden=!e.next||e.rest;if(e.next)$('nx').innerHTML=pic(e.next.name)+`<span>Next<br><b>${esc(e.next.name)}</b></span>`;
    if(fig){fig.stop();fig=null}const has=!!FIGS[fk(e.name)],o=$('fig'),c=o.cloneNode();o.replaceWith(c);c.hidden=!has;c.style.display=has?'':'none';$('jack').hidden=has;$('gs').style.cssText=has?Mover.shadow(fk(e.name)):'display:none';$('fb').style.removeProperty('--lift');if(!has)$('jack').innerHTML=bird('stretch');else fig=Mover.mount(c,fk(e.name))}
  if(e.kind==='study'){if(now!=='studyrun')show('studyrun');$('st').textContent=e.title;$('then').textContent=e.then?`Then a ${e.then} min break`:e.block==='break'?'Rest your eyes a little.':'No break after this one';$('play').innerHTML=e.canPlayGame?B('Peck some seeds','game','red'):''}
  if(e.kind==='breathe'){if(now!=='breathrun')show('breathrun');$('cue').textContent=e.cue;$('rounds').textContent=`Round ${e.round} of ${e.rounds}`;const b=$('ball');b.getBoundingClientRect();b.style.transitionDuration=e.secs+'s';b.style.transform=`scale(${e.circle})`}
});
C.on('tick',e=>{const b=$('big');if(e.kind==='breathe'){const c=$('cnt');if(c)c.textContent=e.left;return}if(b)b.innerHTML=time(e.left);const p=$('prog');if(p&&e.kind==='study')p.style.width=e.progress*100+'%'});
C.on('paused',e=>{const b=stage.querySelector('.page:last-of-type [data-go=pause] span');if(b)b.textContent=e.paused?'Resume':'Pause';fig&&fig.pause(e.paused);if(e.kind==='breathe'){const x=$('ball');if(e.paused){const t=getComputedStyle(x).transform;x.style.transitionDuration='0s';x.style.transform=t}}});
C.on('stopped',k=>{if(!leaving)show({stretch:'stretch',study:'study',breathe:'breathe',game:'chick'}[k])});
C.on('done',e=>{ended=e;closeSaver();newFriends();show('end')});
C.on('seed',s=>{const f=$('field');if(!f)return;f.style.setProperty('--gw',Math.round(Math.sqrt(f.clientWidth*f.clientHeight)));const b=document.createElement('button');b.type='button';b.className='seed'+(s.gold?' g':'');b.id='s'+s.id;b.setAttribute('aria-label',s.gold?'Gold seed':'Seed');b.style.cssText=`left:${8+s.x*84}%;top:${10+s.y*76}%`;b.innerHTML=`<i style="transform:rotate(${s.turn}deg)"></i>`;b.onpointerdown=ev=>{ev.preventDefault();C.game.peck(s.id)};b.onclick=()=>C.game.peck(s.id);f.append(b)});
C.on('seedGone',i=>{const s=$('s'+i);s&&s.remove()});
C.on('pecked',e=>{S.seeds+=e.pts;C.save();const s=$('s'+e.id);if(s){const p=document.createElement('b');p.className='plus';p.textContent='+'+e.pts;p.style.left=s.style.left;p.style.top=s.style.top;s.replaceWith(p);setTimeout(()=>p.remove(),700)}$('pts').textContent=e.score+' seeds';$('pk').style.left=Math.max(0,Math.min(78,e.x*84))+'%'});
let leaving=false;
function quiet(){const r=C.running();if(!r)return;leaving=true;C[r].stop();leaving=false}

/* ---- taps ---- */
const go={tap(){C.say(C.talk.pun());const c=stage.querySelector('.page:last-of-type .pad .chick');c.classList.remove('jump');void c.offsetWidth;c.classList.add('jump')},
 pick(k){pick=k;show('routine')},quick(s){C.stretch.quick(+s)},mine(){if(!S.routine.length)return toast('Add a stretch first.');C.stretch.start(S.routine,S.rest,true)},start(){C.stretch.startRoutine(pick)},
 use(){C.stretch.useRoutine(pick);pick='mine';redo();toast('Saved as your routine')},del(i){C.stretch.edit.remove(+i);redo()},
 pause(){C.pause()},skip(){C[C.running()].skip()},stop(){const r=C.running();r?C[r].stop():show('home')},mark(){C.markToday();show('home')},
 kind(k){C.study.setKind(k);redo()},len(m){S.studyMins=+m;C.save();redo()},brk(m){C.study.setBreak(m);redo()},studygo(){const v=Math.max(1,Math.min(180,+$('own').value||25));C.study.start(v)},deskst(){quiet();C.stretch.startRoutine('Sat a lot')},
 tech(i){S.tech=+i;C.save();redo()},blen(m){S.brLen=+m;C.save();redo()},breathgo(){C.breathe.start()},
 wear(k){const r=[...A.rewards,...C.rewards.seasonal].find(x=>x.key===k);C.rewards.wear(r.spot,k);redo();if(r.pun&&S.wear[r.spot]===k){const q=stage.querySelector('.page:last-of-type .now .chick'),v=q.getBoundingClientRect().top>stage.getBoundingClientRect().top-20;callout(v?q:stage.querySelector(`.page:last-of-type [data-go="wear:${k}"]`),r.pun,v)}},
 shelf(){callout();M.pop('Keepsakes',`<button type="button" class="x popx" data-go="popx" aria-label="Close">${ic('x')}</button><h2>Keepsakes</h2><p id="kpsay" role="status">${kept()?'Tap one and he wears it, any time of year.':'Stretch 3 days in a month to keep that month’s item.'}</p>${shelf()}`,'keeps')},
 keep(k){const r=C.rewards.seasonal.find(x=>x.key===k),m=new Date().getMonth()+1,box=app.querySelector('.pop .shelf'),n=sLeft();let t;
  if(S.season[k]){C.rewards.wear(r.spot,k);const on=S.wear[r.spot]===k;t=on?r.name+' on!':r.name+' is back in the album.';redo();box.outerHTML=shelf();const b=app.querySelector(`.pop [data-go="keep:${k}"]`);b&&b.focus({preventScroll:true});callout(on&&app.querySelector('.pop .kpme svg'),r.pun)}
  else t=r.month===m?`${r.name}: stretch ${n} more day${n>1?'s':''} this month to keep it.`:`${r.name} ${r.month>m?'comes':'comes back'} in ${MONTHS[r.month-1]}. Stretch 3 days that month to keep it.`;
  app.querySelector('#kpsay').textContent=t},
 badge(k,e){const h=HOWTO[k],got=S.badges.includes(k),el=[...stage.querySelectorAll(`.page:last-of-type [data-go="badge:${k}"]`)].find(x=>x.offsetWidth);callout(el,got?'You earned this one! '+h[0]:h[0]+(h[1]?` ${Math.min(h[1](),h[2])} of ${h[2]} so far.`:''))},pal(k){const a=S.away||[];S.away=a.includes(k)?a.filter(x=>x!==k):[...a,k];C.save();redo()},saver(){saver()},feed(){show('chick',true);saver(true)},game(){quiet();show('game');C.game.start()},turn(k){S.turn=turn=k;C.save();const y=stage.lastElementChild.scrollTop;show('settings');stage.lastElementChild.scrollTop=y},theme(k){S.theme=k;S.themeAuto=false;C.save();setTheme();redo()},opening};
function burst(b){const k=app.dataset.press;if(k!=='doodle'&&k!=='seeds'||lite())return;const q=b.getBoundingClientRect(),z=app.getBoundingClientRect(),f=document.createElement('div');f.className='fx';f.style.cssText=`left:${q.left-z.left+q.width/2}px;top:${q.top-z.top+q.height/2}px`;app.append(f);const n=12;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.2,x=Math.cos(a)*(q.width/2+6),y=Math.sin(a)*(q.height/2+6),e=document.createElement('i'),r=a*180/Math.PI,l=k==='doodle';
    e.style.cssText=l?'position:absolute;width:14px;height:3px;border-radius:3px;background:var(--ink)':`position:absolute;width:9px;height:14px;border:1.5px solid #6A4A22;border-radius:50% 50% 50% 50%/70% 70% 30% 30%;background:${i%4?'#C98F4B':'#FFD23F'}`;f.append(e);
    e.animate(l?[{transform:`translate(${x}px,${y}px) rotate(${r}deg) scaleX(.2)`,opacity:1},{transform:`translate(${x*1.16+Math.cos(a)*12}px,${y*1.16+Math.sin(a)*12}px) rotate(${r}deg) scaleX(1.2)`,opacity:1,offset:.6},{transform:`translate(${x*1.2+Math.cos(a)*18}px,${y*1.2+Math.sin(a)*18}px) rotate(${r}deg) scaleX(0)`,opacity:0}]:[{transform:`translate(${x*.5}px,${y*.5}px) scale(.4)`},{transform:`translate(${x*1.3}px,${y*1.5-22}px) rotate(${r}deg)`,offset:.45},{transform:`translate(${x*1.55}px,${y+70}px) rotate(${r*2}deg)`,opacity:0}],{duration:l?420:640,easing:'ease-out',fill:'both'})}
  setTimeout(()=>f.remove(),700)}
let wait=0;
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-go]');if(!b||b.disabled||wait)return;const[k,...v]=b.dataset.go.split(':');touch=ev.detail?[ev.clientX,ev.clientY]:(q=>[q.left+q.width/2,q.top+q.height/2])(b.getBoundingClientRect());
  const run=()=>{wait=0;if(go[k])go[k](v.join(':'));else if(P[k]){quiet();if(k!==now)show(k)}};
  if(b.classList.contains('b')){burst(b);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),470);if(!lite()&&k!=='pause'){wait=setTimeout(run,210);return}}run()});
app.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.len!=null){C.stretch.edit.length(+t.dataset.len,t.value);redo()}else if(t.id==='add'&&t.value){C.stretch.edit.add(t.value,30);redo()}else if(t.id==='rest')C.stretch.edit.rest(t.value);else if(t.id==='own'){const m=Math.max(1,Math.min(180,+t.value||25));S.studyMins=m;C.save();redo()}else if(t.dataset.tog){S[t.dataset.tog]=t.checked;C.save();setTheme()}});

/* ---- feeding: every seed he pecks goes in the bag; a toss uses five; anyone can be fed any day, and nobody ever goes hungry ---- */
if(S.seeds==null)S.seeds=START_SEEDS;
const fedToday=()=>{const d=CluckCore.dayKey(new Date());if(!S.fed||S.fed.d!==d)S.fed={d,l:[]};return S.fed.l};
/* ---- screensaver: the playground fills the app, with the clock in the sky ---- */
let sv=null;
const SKY={morning:'#C2E1EB',afternoon:'#C2E1EB',sunset:'#EFCABE',evening:'#25295A',fall:'#E6D6C2',rainy:'#98B1BD',stormy:'#4D5F6B',winter:'#B6C9D7'};
/* Playground mode is the one place that hides the phone's own bars; Exit, Back or a finished timer brings them back */
function bars(on){try{if(on){document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}else if(parent===window&&document.fullscreenEnabled)document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{sv||document.exitFullscreen().catch(()=>{})}).catch(()=>{})}catch(e){}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)closeSaver()});
function closeSaver(){if(!sv)return;const o=sv;sv=null;bars(true);clearInterval(o.t);clearTimeout(o.h);o.ro.disconnect();o.lock&&o.lock.release().catch(()=>{});o.el.classList.remove('in');setTimeout(()=>o.el.remove(),lite()?0:420);const b=stage.querySelector('.page:last-of-type [data-go=saver]');b&&b.focus({preventScroll:true})}
function saver(feeding){
  if(sv)return;const el=document.createElement('section');el.className='saver';el.setAttribute('role','dialog');el.setAttribute('aria-label','Playground screensaver');
  el.innerHTML=`<div class="scn"></div><div class="sclock"><b class="num"></b><span></span><em class="sq num"></em></div><p class="pun" role="status" hidden></p><div class="fd"><button type="button" class="feedb" aria-pressed="false">${SEED}<span>Feed</span><b class="num"></b></button><p role="status"></p><button type="button" class="more" hidden>Stretch to earn seeds</button></div><button type="button" class="sx" aria-label="Exit Playground mode">${ic('shrink')}Exit</button>`;
  const o=sv={el,key:'',on:false},st=C.stage().key,me=bird('',st).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(SH,'');
  const count=()=>{const f=fedToday(),all=o.yard?o.yard.who():[],n=all.filter(k=>f.includes(k)).length,dry=S.seeds<1;el.querySelector('.feedb b').textContent=S.seeds;el.querySelector('.feedb').setAttribute('aria-pressed',o.on);el.querySelector('.more').hidden=!(o.on&&dry);el.classList.toggle('feeding',o.on);
    el.querySelector('.fd p').textContent=!o.on?'':dry?'The seed bag is empty.':n>=all.length?'Everyone’s full. Cluck yeah!':n?`${n} of ${all.length} fed today`:'Tap the ground to toss seeds.'};
  const onFed=k=>{const f=fedToday(),had=f.includes(k);if(!had){f.push(k);C.save()}count();if(!had&&o.yard.who().every(x=>f.includes(x)))o.yard.party()};
  /* one speech bubble at a time, pinned above whoever is talking */
  const talk=(p,kind,soft)=>{if(soft&&!el.querySelector('.pun').hidden)return;const t=VOICES.say(p.k,kind,()=>C.talk.pun());if(S.sound&&!soft)try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();VOICES.sound(ac,p.k,kind==='mad'||kind==='hmph')}catch(e){}
    const b=el.querySelector('.pun'),follow=()=>{if(!sv||b.hidden)return;const r=p.pal.querySelector('.hop').getBoundingClientRect(),z=el.getBoundingClientRect(),w=b.offsetWidth,c=(r.left+r.right)/2-z.left,x=Math.max(8,Math.min(z.width-w-8,c-w/2)),up=r.top-z.top-b.offsetHeight-12;b.style.transform=`translate(${x}px,${Math.max(8,up)}px)`;b.style.setProperty('--tip',Math.max(16,Math.min(w-16,c-x))+'px');o.f=requestAnimationFrame(follow)};
    b.textContent=t;b.hidden=false;b.classList.toggle('grr',kind==='mad'||kind==='hmph');cancelAnimationFrame(o.f);follow();clearTimeout(o.b);o.b=setTimeout(()=>{b.hidden=true;cancelAnimationFrame(o.f)},Math.max(2200,t.length*75))};
  const toss=(x,y)=>{if(S.seeds<1)return count();const n=Math.min(5,S.seeds);S.seeds-=n;C.save();o.yard.feed(x,y,n);count()};
  const mode=b=>{o.on=b;o.yard&&o.yard.mode(b);count();wake()};
  o.fresh=()=>{o.yard.look();count()};
  const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;const sc=SCENES.includes(S.scene)?S.scene:scene(),vw=Math.round(Math.min(1400,Math.max(800,963*W/H))),k=sc+vw+W+'x'+H;if(k===o.key)return;o.key=k;
    const box=el.querySelector('.scn'),h=Math.min(H,W*963/800);el.dataset.sky=sc;el.style.background=SKY[sc];box.style.height=Math.ceil(h)+'px';box.classList.toggle('fade',h<H-2);el.style.setProperty('--top',Math.max(0,H-h)+'px');
    /* the old sky fades out while everyone keeps their place */
    const was=o.yard&&box.querySelector('.cast'),from=was?o.yard.state():null,old=was&&!lite()?[...box.children].filter(x=>!x.matches('.was')):[];
    box.innerHTML=`<img src="app/scenes/${sc}.webp" alt="">${YARD.pic(sc,me,mates(),vw,vw*h/W)}`;o.yard=ROAM.start(box.querySelector('.cast'),{calm:lite(),fed:fedToday,onFed,talk,from});o.yard.mode(o.on);count();if(old.length){const w=document.createElement('div');w.className='was';w.append(...old);box.append(w);setTimeout(()=>w.remove(),1000)}};
  const tick=()=>{const d=new Date(),h=d.getHours();el.querySelector('.sclock b').innerHTML=`${S.h24?String(h).padStart(2,'0'):h%12||12}:${String(d.getMinutes()).padStart(2,'0')}${S.h24?'':`<u>${h<12?'AM':'PM'}</u>`}`;el.querySelector('.sclock span').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
    /* the clock drifts a little every minute so it never burns into the screen */
    const m=d.getMinutes();el.querySelector('.sclock').style.translate=`${Math.sin(m)*7}px ${Math.cos(m*1.7)*5}px`;if(d.getSeconds()===0)draw()};
  const wake=()=>{el.classList.remove('quiet');clearTimeout(o.h);o.h=setTimeout(()=>o.on||el.classList.add('quiet'),3500)};
  o.draw=draw;app.append(el);bars(false);o.ro=new ResizeObserver(draw);o.ro.observe(el);draw();tick();o.t=setInterval(tick,1000);wake();
  el.onpointermove=el.onpointerdown=wake;el.querySelector('.sx').onclick=closeSaver;
  el.querySelector('.feedb').onclick=()=>mode(!o.on);el.querySelector('.more').onclick=()=>{closeSaver();show('stretch')};
  el.querySelector('.scn').onclick=e=>{const p=o.yard.hit(e.clientX,e.clientY,o.on);if(p)return o.yard.poke(p);if(!o.on)return;const c=el.querySelector('.cast'),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(c.getScreenCTM().inverse());toss(q.x,q.y)};el.onkeydown=e=>{wake();if(e.key==='Escape')closeSaver();if(e.key==='Tab'){const b=[...el.querySelectorAll('button')].filter(x=>x.offsetWidth),i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?b.length-1:1))%b.length].focus()}if(o.on&&e.key==='f'){const c=el.querySelector('.cast');toss(+c.dataset.lo+Math.random()*(c.dataset.hi-c.dataset.lo),700+Math.random()*200)}};
  if(feeding)mode(true);
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('in')));el.querySelector('.sx').focus({preventScroll:true});
  const hold=()=>{if(savingOn)return;try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{sv===o?o.lock=l:l.release()}).catch(()=>{})}catch(e){}};hold();o.hold=hold}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sv)sv.hold()});

/* ---- opening: the egg wobbles, cracks, and he's out ---- */
function opening(){const o=document.createElement('button');o.type='button';o.className='open';o.setAttribute('aria-label','Skip the opening');const sv=(k,c)=>`<span class="noted"><i class="sheet"></i><svg class="k ${c}" viewBox="4 12 112 112" overflow="visible">${SH}${A.stages[k]}</svg></span>`;
  o.innerHTML=sv('egg','egg');app.append(o);const T=[],end=()=>{T.forEach(clearTimeout);o.style.opacity=0;setTimeout(()=>o.remove(),350);if(!S.toured)M.tour()};o.onclick=end;
  const hatch=()=>{o.innerHTML=sv('tiny','celebrate')+'<b>CluckYeah</b><span class="hand" style="font-size:1.5em">stretch, study, breathe</span>';o.classList.add('hatch')};
  if(lite()){hatch();T.push(setTimeout(end,1200));return}T.push(setTimeout(()=>o.innerHTML=sv('crack1','egg'),1100),setTimeout(()=>o.innerHTML=sv('cracking','egg'),2200),setTimeout(hatch,3000),setTimeout(end,4700))}

/* a new thought at random each time one fades out, never two the same */
app.addEventListener('animationiteration',e=>{const t=e.target;if(e.animationName!=='emo')return;const all=DESK.EMO[S.studyKind],box=t.parentNode,shown=[...box.children].map(x=>x.dataset.n),free=all.map((_,i)=>String(i)).filter(i=>!shown.includes(i)),n=free[Math.floor(Math.random()*free.length)];t.innerHTML=all[n];t.dataset.n=n});
setInterval(()=>{if(now==='home'&&C.talk.ask(true)&&!S.asked){S.asked=CluckCore.dayKey(new Date());M.chirp('Have you stretched today?',[['Stretch now','nugo:mine'],['Later','nuno']])}const n=C.nudges.check(now==='home',!document.hidden);if(n)M.nudge(n)},60000);
newFriends();
/* Siopao's lines, in turn: one in five mentions Jeki's site or Brew's Cool, and tapping that bubble opens it */
const SIO=['You found me!','Boo! Did I scare you?','Shh. Hide and seek.','Bao time you stretched!','Coffee tips? itsmejeki.com','Cluck yeah!','I’m not a chicken. I’m a bun.','Steamed? Take a deep breath.','Just bun-ning around.','Log your coffee at brewscool.com','That was un-bao-lievable!','Don’t tell the chick I’m here.','Just checking your posture.','You’re on a roll. Get it?','My human’s videos: itsmejeki.com'];
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.sobub'),m=b&&b.textContent.match(/(itsmejeki|brewscool)\.com/);if(m)window.open(m[1]==='itsmejeki'?'https://www.itsmejeki.com/':'https://brewscool.com','_blank','noopener')});
window.CY={get yard(){return sv&&sv.yard},get me(){return SH+bird('').replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(SH,'')},show,C,P,make,fig:()=>fig,say:t=>{line=t}};
if(window.BC&&BC.sio&&!Q.has('still')){try{BC.sio.side(()=>!['run','game','breathrun'].includes(now)&&!sv&&!savingOn&&!M.open()&&!app.querySelector('.open'),SIO)}catch(e){}}
const M=MORE({S,C,D,A,P,go,B,ic,I,esc,bird,app,stage,$,toast,show,redo,HOME,ORDER,setTheme,closeSaver,lite,now:()=>now,saver:()=>sv,saving:v=>{const was=savingOn;savingOn=v;if(was!==v&&sv){sv.key='';sv.draw()}},me:()=>SH+bird('').replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(SH,'')});
{const g=Q.get('go'),to=['stretch','study','breathe'].includes(g)?g:'home';show(to,true);M.weather();if(to==='home'&&!Q.has('still'))opening()}   // ?go= comes from the app icon's shortcuts
})();
