/* Playground friends, redrawn from Jeki's animal sheet in the chick's own hand:
   same body outline, same brown line, same eyes and cheeks, in the same 120-wide space (feet at y 120).
   Every leg, ear, wing and tail is its own group, turning on its own joint. */
(function(){
const L='#8A6342',O=`stroke="${L}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`,N=`fill="none" ${O}`;
const B='M60 34C86 34 98 54 98 78 98 102 82 114 60 114 38 114 22 102 22 78 22 54 34 34 60 34Z';
const part=(c,x,y,a)=>`<g class="${c}" style="transform-origin:${x}px ${y}px">${a}</g>`;
const flip=a=>`<g transform="translate(120 0) scale(-1 1)">${a}</g>`;
const two=(c,x,y,a)=>part(c+' pl',x,y,a)+flip(part(c+' pr',x,y,a));
const body=(f,inner='')=>`<path d="${B}" fill="${f}"/>${inner?`<g clip-path="url(#palb)">${inner}</g>`:''}<path d="${B}" ${N}/>`;
const eye=(x,y,r=3.6)=>part('blink',x,y,`<circle cx="${x}" cy="${y}" r="${r}" fill="#4A2E22"/><circle cx="${x+1.2}" cy="${y-1.2}" r="${r*.31}" fill="#fff"/>`);
const face=(y=68,dx=13,c=21)=>eye(60-dx,y)+eye(60+dx,y)+`<g opacity=".8"><ellipse cx="${60-c}" cy="${y+10}" rx="6" ry="3.5" fill="#F7A9A0"/><ellipse cx="${60+c}" cy="${y+10}" rx="6" ry="3.5" fill="#F7A9A0"/></g>`;
const fluff=`<path d="M34 60l3-2M30 69l3-1M86 60l-3-2M90 69l-3-1" opacity=".55" stroke="${L}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
const nose=(y=74)=>`<path d="M56.500 ${y}h7l-3.500 4z" fill="#4A2E22" stroke="#4A2E22" stroke-width="1.600" stroke-linejoin="round"/><path d="M60 ${y+4}c0 5-6 6-7.500 2M60 ${y+4}c0 5 6 6 7.500 2" fill="none" stroke="#4A2E22" stroke-width="1.700" stroke-linecap="round"/>`;
const legs=(f,hoof)=>two('leg',48,108,`<path d="M41.500 106V117Q41.500 121 48 121 54.500 121 54.500 117V106Z" fill="${f}" ${O}/>${hoof?`<path d="M42 116.500H54V117.500Q54 120.400 48 120.400 42 120.400 42 117.500Z" fill="${hoof}"/>`:''}`);
const belly=f=>`<path d="M36 116C33 96 46 88 60 88S87 96 84 116Z" fill="${f}"/>`;
const whisk=`<path d="M30 76l-15-3M30 82l-14 3M90 76l15-3M90 82l14 3" ${N} stroke-opacity=".8"/>`;
const rope=(d,f)=>`<path d="${d}" fill="none" stroke="${L}" stroke-width="9.500" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="5.200" stroke-linecap="round"/>`;
/* wool: round bumps along an oval */
const wool=(n,cx,cy,rx,ry)=>{const p=[...Array(n)].map((_,i)=>{const a=(i/n)*2*Math.PI-Math.PI/2;return[(cx+rx*Math.cos(a)).toFixed(1),(cy+ry*Math.sin(a)).toFixed(1)]});return `M${p[0]}`+p.slice(1).concat([p[0]]).map(q=>`A11.500 11.500 0 0 1 ${q}`).join('')+'Z'};
/* each one: what sits behind the body, the legs, then the body and everything on it */
const K={
duck:{s:1,legs:two('leg',48,110,`<path d="M48 108v7L38 120.500l6-.5 4 2 4-2 6 .5z" fill="#F7A24E" ${O}/>`),
 top:two('wing',25,80,`<path d="M25 78C12 76 8 92 15 98 22 99 28 92 27 84Z" fill="#F6CB4F" ${O}/>`)+body('#FFD968')+part('tuft',60,34,`<path d="M54 35C48 27 53 22 58 28 57 19 65 18 64 27 70 21 74 27 67 35" fill="#FFD968" ${O}/>`)+face(67)+part('bill',60,75,`<path d="M44 72.500C49 75 55 73 60 69 65 73 71 75 76 72.500 73 85 47 85 44 72.500Z" fill="#F7A24E" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M46 74.500C52 80 68 80 74 74.500" fill="none" stroke="${L}" stroke-width="1.400" stroke-linecap="round"/>`)},
rabbit:{s:.92,hop:1,legs:legs('#FFF6E5'),
 top:two('ear',45,38,`<path d="M39 42C27 22 28-1 38-2 49-3 54 18 52 37Z" fill="#FFF6E5" ${O}/><path d="M42 33C35 20 35 7 38.500 5 44 7 47 20 47 32Z" fill="#F7B9B2"/>`)+body('#FFF6E5')+fluff+face(68)+nose(75)+whisk},
puppy:{s:1,back:part('tail wag',88,100,rope('M88 101C102 100 110 92 109 82','#E6B477')),legs:legs('#E6B477'),
 top:body('#E6B477',belly('#FBE6C6'))+two('ear',33,46,`<path d="M37 43C26 33 8 40 6 58 5 73 17 80 24 71 30 63 31 52 37 43Z" fill="#C48B52" ${O}/>`)+face(66,14,24)+`<ellipse cx="60" cy="79" rx="12" ry="9.500" fill="#FFF3DD" stroke="${L}" stroke-width="1.800"/>`+nose(74)},
kitten:{s:.92,back:part('tail',90,104,rope('M88 104C108 108 118 92 110 76','#BFC6CE')),legs:legs('#BFC6CE'),
 top:two('ear',41,42,`<path d="M29 55C25 42 25 29 28 22 29 19 32 19 34 20.500 42 25 49 31 54 37Z" fill="#BFC6CE" ${O}/><path d="M32 45C30 37 30 31 31.500 27.500 37 31 42 35 45 38Z" fill="#F7B9B2"/>`)+body('#BFC6CE','<path d="M50 32v10M60 32v14M70 32v10" stroke="#98A1AC" stroke-width="5" stroke-linecap="round"/>')+face(68)+nose(75)+whisk},
pig:{s:1.02,back:part('tail wag',95,92,`<path d="M95 94C104 94 109 84 103 82 97 81 97 90 104 90 109 90 112 86 113 82" ${N}/>`),legs:legs('#F8BFC1','#8A6342'),
 top:two('ear',40,42,`<path d="M31 52C24 42 20 30 22 25 33 22 46 27 52 37Z" fill="#F8BFC1" ${O}/><path d="M29 41C26 35 25 31 26 28.500 33 27.500 40 31 44 35Z" fill="#F09A9C"/>`)+body('#F8BFC1')+face(67,14,25)+`<ellipse cx="60" cy="78" rx="13.500" ry="9.500" fill="#F29A9B" stroke="${L}" stroke-width="1.800"/><ellipse cx="55.500" cy="78" rx="2" ry="3" fill="#7A4036"/><ellipse cx="64.500" cy="78" rx="2" ry="3" fill="#7A4036"/>`},
sheep:{s:1.05,legs:legs('#F6DFC2','#6B4A33'),
 top:`<path d="${wool(13,60,73,38,38)}" fill="#FFF9EC" ${O}/>`+`<ellipse cx="60" cy="76" rx="29" ry="26" fill="#F9E6CC" ${O}/>`+two('ear',27,66,`<path d="M31 62C18 54 6 58 6 65 10 75 24 76 31 72Z" fill="#F9E6CC" ${O}/>`)+face(73,12,20)+nose(79)+`<path d="M33 62A8.500 8.500 0 0 0 46 62 8.500 8.500 0 0 0 60 62 8.500 8.500 0 0 0 74 62 8.500 8.500 0 0 0 87 62C86 44 34 44 33 62Z" fill="#FFF9EC"/><path d="M33 62A8.500 8.500 0 0 0 46 62 8.500 8.500 0 0 0 60 62 8.500 8.500 0 0 0 74 62 8.500 8.500 0 0 0 87 62" ${N}/>`},
cow:{s:1.12,back:part('tail',94,92,`<path d="M93 92C106 92 110 98 110 106" ${N}/><path d="M110 104C104 110 107 117 111 117 116 116 116 109 110 104Z" fill="#A97F64" ${O}/>`),legs:legs('#FFFFFF','#6B4A33'),
 top:two('horn',44,36,`<path d="M37 42C29 32 30 20 35 17 38 25 45 29 52 36Z" fill="#F6DDB4" ${O}/>`)+body('#FFFDF8','<ellipse cx="29" cy="50" rx="17" ry="16" fill="#A97F64"/><ellipse cx="93" cy="98" rx="15" ry="13" fill="#A97F64"/>')+two('ear',29,57,`<path d="M31 51C20 42 4 44 3 52 6 63 22 65 29 62Z" fill="#A97F64" ${O}/><path d="M25 54C18 50 11 49 8 52 11 58 20 59 25 58Z" fill="#F7B9B2"/>`)+face(67,13,25)+`<ellipse cx="60" cy="83" rx="18" ry="11.500" fill="#F7B5B2" stroke="${L}" stroke-width="1.800"/><ellipse cx="53" cy="80" rx="1.900" ry="2.700" fill="#7A4036"/><ellipse cx="67" cy="80" rx="1.900" ry="2.700" fill="#7A4036"/><path d="M55 87Q60 91 65 87" fill="none" stroke="#7A4036" stroke-width="1.700" stroke-linecap="round"/>`},
deer:{s:1.08,back:part('tail wag',92,96,`<path d="M91 98C104 100 110 92 106 86 100 84 93 88 90 92Z" fill="#FBE6C6" ${O}/>`),legs:legs('#CF9560','#6B4A33'),
 top:two('ear',37,46,`<path d="M33 51C19 47 9 33 11 24 24 22 41 29 46 40Z" fill="#CF9560" ${O}/><path d="M32 45C23 41 17 34 16.500 28.500 25 29 35 34 40 40Z" fill="#FBE0C4"/>`)+body('#CF9560',belly('#FBE6C6'))+`<g fill="#FFEFD3"><circle cx="60" cy="41" r="2.500"/><circle cx="51" cy="44" r="2.100"/><circle cx="69" cy="44" r="2.100"/><circle cx="60" cy="50" r="1.900"/><circle cx="32" cy="59" r="2"/><circle cx="88" cy="59" r="2"/><circle cx="29" cy="68" r="1.900"/><circle cx="91" cy="68" r="1.900"/></g>`+face(68)+nose(75)},
frog:{s:.84,hop:1,legs:two('leg',34,104,`<path d="M36 86C20 84 10 94 12 106 13 114 22 118 32 118L44 112Z" fill="#9CCB6C" ${O}/>`)+two('foot',44,112,`<path d="M34 121.500C28.500 121.500 28.500 115 33.500 115 35 109 51 109 52.500 115 57.500 115 57.500 121.500 52 121.500 49.500 124 46 124 43 121.800 40 124 36.500 124 34 121.500Z" fill="#A9D67A" ${O}/>`),
 top:two('bump',39,46,`<circle cx="39" cy="42" r="12.500" fill="#A9D67A" ${O}/>`)+body('#A9D67A',belly('#DDF0B4'))+`<path d="M29 46A11.400 11.400 0 0 0 49 46L46 38H32Z" fill="#A9D67A"/><path d="M91 46A11.400 11.400 0 0 1 71 46L74 38H88Z" fill="#A9D67A"/>`+eye(39,42,5.6)+eye(81,42,5.6)+`<g opacity=".8"><ellipse cx="37" cy="74" rx="6" ry="3.500" fill="#F7A9A0"/><ellipse cx="83" cy="74" rx="6" ry="3.500" fill="#F7A9A0"/></g>`+part('grin',60,74,`<path d="M49 73Q60 82 71 73" ${N}/>`)}};
const art=k=>{const a=K[k];return `<g class="hop${a.hop?' jumps':''}" style="transform-origin:60px 120px">${a.legs}<g class="rock" style="transform-origin:60px 114px">${a.back||''}<g class="breathe" style="transform-origin:60px 114px">${a.top}</g></g></g>`};
/* every drawing gets its own shape names, so a hidden copy never breaks a visible one */
let U=0;const own=s=>{const u='_'+(++U);return s.replace(/(id="|url\(#)(\w+)/g,'$1$2'+u)};
const defs=`<defs><clipPath id="palb"><path d="${B}"/></clipPath></defs>`;
/* friends are rewards: each opens on a reward day, in between the outfit days */
const DAYS={duck:2,rabbit:7,frog:12,puppy:18,kitten:27,pig:37,sheep:47,cow:62,deer:82},NAMES={duck:'Duck',rabbit:'Rabbit',frog:'Frog',puppy:'Puppy',kitten:'Kitten',pig:'Pig',sheep:'Sheep',cow:'Cow',deer:'Deer'};
window.PALS={K,own,art,defs,DAYS,NAMES,ALL:Object.keys(DAYS)};
})();
