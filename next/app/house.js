/* The tree house, redrawn from Jeki's picture to match the chick's line and the painted scenes.
   0,0 is the middle of the trunk on the ground. slots = places to shelter: [x, y, size, layer]. */
(function(){
const L='#7A5230',O=`stroke="${L}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`,T=`fill="none" stroke="${L}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
const part=(c,x,y,a)=>`<g class="${c}" style="transform-origin:${x}px ${y}px">${a}</g>`;
/* a leafy cloud: round bumps from point to point, darker at the bottom right */
const bumps=p=>`M${p[0]}`+p.slice(1).concat([p[0]]).map((q,i)=>{const a=p[i],r=(Math.hypot(q[0]-a[0],q[1]-a[1])*.56).toFixed(1);return `A${r} ${r} 0 0 1 ${q}`}).join('')+'Z';
let n=0;
const leaf=(p,c,snow,dy=-20)=>{const d=bumps(p),id='lf'+(n++);return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c[1]}"/><g clip-path="url(#${id})"><path d="${d}" fill="${c[0]}" transform="translate(-7 ${dy})"/>${snow?`<path d="${d}" fill="#F6FAFC" transform="translate(-4 ${dy*2.6})"/>`:''}</g><path d="${d}" fill="none" ${O}/>`};
const limb=(d,w)=>`<path d="${d}" fill="none" stroke="${L}" stroke-width="${w+6.800}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#BC8A5E" stroke-width="${w}" stroke-linecap="round"/>`;
const post=(x,y,h)=>`<rect x="${x-7}" y="${y-h}" width="14" height="${h}" rx="5" fill="#D6A068" ${O}/><path d="M${x+2.500} ${y-h+7}V${y-6}" stroke="#B9814C" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
const rail=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${L}" stroke-width="12.500" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#E0AE74" stroke-width="6.200" stroke-linecap="round"/>`;
const arch=(x,w,h,y=-3)=>`M${x-w/2} ${y}V${y-h+w/2}A${w/2} ${w/2} 0 0 1 ${x+w/2} ${y-h+w/2}V${y}Z`;
const flower=(x,y,c,m)=>`<path d="M${x} ${y}v-26" ${T}/><path d="M${x} ${y}c-14-2-17-12-15-15 8 0 14 6 15 15zM${x} ${y}c12-1 16-10 15-14-8 0-14 6-15 14z" fill="#8FB563" stroke="${L}" stroke-width="2"/>${[0,72,144,216,288].map(a=>`<circle cx="${x}" cy="${y-41}" r="5.800" fill="${c}" stroke="${L}" stroke-width="2" transform="rotate(${a} ${x} ${y-33})"/>`).join('')}<circle cx="${x}" cy="${y-33}" r="4.400" fill="${m}"/>`;
const pane=(x,y,rx,ry,lit)=>`<ellipse cx="${x}" cy="${y}" rx="${rx+6}" ry="${ry+6}" fill="#D6A068" ${O}/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${lit?'#FFE28A':'#CFE3DD'}" ${O}/><path d="M${x-rx} ${y}h${rx*2}M${x} ${y-ry}v${ry*2}" ${T}/>`;
function house({snow,lit,fall}={}){
 n=0;const c=fall?['#EBB05F','#CF8643']:snow?['#A9BF93','#7F9C78']:['#A9C977','#86AB5A'],b=fall?['#D98F49','#B97036']:snow?['#8FAA86','#6F8D6C']:['#8FB563','#729850'];
 const room=k=>`<g class="room" data-room="${k}"></g>`;
 const hollow=(x,w,h,k)=>`<path d="${arch(x,w+14,h+9)}" fill="#D6A068" ${O}/><clipPath id="hc${k}"><path d="${arch(x,w,h)}"/></clipPath><path d="${arch(x,w,h)}" fill="#7A4C2E"/><g clip-path="url(#hc${k})">${lit?`<circle cx="${x}" cy="-40" r="52" fill="#FFC766" opacity=".55"/>`:''}<path d="M${x-w} -4V-20Q${x} -30 ${x+w} -20V-4Z" fill="#A87345"/>${room('in'+k)}</g><path d="${arch(x,w,h)}" fill="none" ${O}/>`;
 return `<ellipse cx="0" cy="3" rx="215" ry="17" fill="#4A2C12" opacity=".2"/>`
 /* leaves and limbs at the back */
 +part('leafy',0,-260,leaf([[-250,-310],[-262,-385],[-205,-452],[-128,-498],[-62,-560],[40,-572],[118,-520],[196,-478],[258,-408],[262,-330],[196,-276],[90,-262],[-70,-262],[-180,-268]],b,snow,-26))
 +limb('M-58-190C-100-250-150-262-206-322',24)+limb('M60-190C110-250 150-262 204-318',24)+limb('M0-330C-4-380 2-410 6-446',26)+limb('M4-400C26-424 40-430 56-448',14)
 +limb('M70-150C130-176 190-176 296-226',17)
 +part('leafy late',0,-420,leaf([[-96,-432],[-112,-496],[-52,-552],[40,-560],[112,-520],[128,-456],[76,-428],[20,-440],[-40,-426]],c,snow))
 +part('leafy',-200,-320,leaf([[-284,-318],[-300,-376],[-250,-428],[-180,-436],[-126,-392],[-130,-336],[-178,-306],[-232,-300]],c,snow))
 +part('leafy late',200,-320,leaf([[132,-330],[126,-388],[176,-436],[246,-430],[298,-384],[290,-322],[240,-298],[184,-304]],c,snow))
 +`<g fill="none" stroke="${b[1]}" stroke-width="2.600" stroke-linecap="round" opacity=".75"><path d="M-238-372c4-12 14-14 20-12-2 10-10 14-20 12zM-214-360c6-4 12-3 16 1M40-500c4-12 14-14 20-12-2 10-10 14-20 12zM220-372c4-12 14-14 20-12-2 10-10 14-20 12z"/></g>`
 /* bunting */
 +part('sway',70,-470,`<path d="M30-478Q70-448 116-470" ${T}/><path d="M42-471l16 7-12 18z" fill="#F4A9A3" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/><path d="M66-462l16 0-8 19z" fill="#F9CB4E" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/><path d="M90-463l15-5-3 20z" fill="#A3DECB" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/>`)
 /* trunk and its two doorways */
 +`<path d="M-98-206C-84-130-92-54-160 2-130 12-104 8-88 4-50 14 50 14 86 4 108 10 134 10 160 2 98-52 86-130 100-206Z" fill="#BC8A5E" ${O}/><path d="M70-200C60-120 74-46 110 6 130 9 146 8 158 2 98-52 86-130 98-204Z" fill="#9C6C43" opacity=".55"/><path d="M-92-200H96L92-176C30-164-40-166-90-178Z" fill="#8A5A36" opacity=".45"/><path d="M-70-150c-3 14-3 24-1 34M-20-158c-3 12-2 20 0 28M24-160c-2 12-1 20 2 30M72-140c-3 14-2 26 2 38M-96-46c-6 10-12 18-20 26M104-44c4 8 8 14 14 20" fill="none" stroke="#8A5A36" stroke-width="2.600" stroke-linecap="round"/>`
 +hollow(-46,66,98,'L')+hollow(46,66,98,'R')
 /* deck, then the house on it */
 +`<path d="M-204-240H206L232-206H-232Z" fill="#E9BC84" ${O}/><path d="M-216-224H219M-120-240l-14 34M-20-240l-4 34M70-240l6 34M150-240l18 34" stroke="#C48F58" stroke-width="2.200" fill="none"/>`
 +`<path d="M34-222V-318L132-326V-232Z" fill="#DDAA6E" ${O}/><path d="M38-250l90-8M38-278l90-7M38-302l90-7" stroke="#BD8750" stroke-width="2.200"/>`
 +`<path d="M-114-222V-318L-40-398 34-318V-222Z" fill="#F0C991" ${O}/><path d="M-111-250H31M-111-278H31M-111-306H31M-92-334H12M-66-362H-14" stroke="#D5A366" stroke-width="2.200"/>`
 +`<path d="M-40-412L92-416 152-320 46-306Z" fill="#E28D63" ${O}/><path d="M-10-384q11 12 22 0 11 12 22 0 11 12 22 0 11 12 22 0M14-352q12 13 24 0 12 13 24 0 12 13 24 0 12 13 24 0M36-326q12 11 24-1 12 11 24-2 12 11 24-2" fill="none" stroke="#B9643F" stroke-width="2.600" stroke-linecap="round"/>`
 +`<path d="M-40-412L-134-312-118-300-40-384 32-302 46-306Z" fill="#C9724A" ${O}/><path d="M-40-412L-134-312-127-306-40-398 36-304 46-306Z" fill="#E28D63" ${O}/>`
 +`<path d="M74-388V-436H104V-374Z" fill="#E0B27C" ${O}/><rect x="68" y="-448" width="42" height="15" rx="4" fill="#EBC492" ${O}/>`
 +(snow?`<path d="M-140-316C-120-346-70-398-42-428-10-420 40-424 70-424 84-420 96-420 100-418 120-392 140-358 158-326 146-318 138-330 126-328 112-336 104-350 92-344 78-340 72-366 54-364 30-360 24-384 2-388-16-392-28-398-42-396-62-376-76-352-92-340-106-326-122-306-140-316Z" fill="#F8FBFD" stroke="#8FA6B6" stroke-width="3" stroke-linejoin="round"/><path d="M66-446q22-16 46 0-4 8-12 6-12 6-22 0-8 2-12-6z" fill="#F8FBFD" stroke="#8FA6B6" stroke-width="3"/>`:'')
 +(snow||lit?`<g class="smoke" fill="#FFFFFF" opacity=".75"><circle cx="90" cy="-462" r="9"/><circle cx="98" cy="-480" r="12"/><circle cx="90" cy="-502" r="15"/></g>`:'')
 +`<ellipse cx="-40" cy="-338" rx="22" ry="23" fill="#D6A068" ${O}/><clipPath id="wn"><ellipse cx="-40" cy="-338" rx="16" ry="17"/></clipPath><ellipse cx="-40" cy="-338" rx="16" ry="17" fill="${lit?'#FFE28A':'#CFE3DD'}"/><path class="bars" d="M-56-338h32M-40-355v34" ${T}/><g clip-path="url(#wn)">${room('win')}</g><ellipse cx="-40" cy="-338" rx="16" ry="17" fill="none" ${O}/>`+pane(84,-276,15,19,lit)
 +`<path d="${arch(-40,58,84,-222)}" fill="#D6A068" ${O}/><path d="${arch(-40,58-8,78,-222)}" fill="${lit?'#E9A94F':'#7A4C2E'}" ${O}/><clipPath id="dr"><path d="${arch(-40,50,78,-222)}"/></clipPath><g clip-path="url(#dr)">${room('door')}</g>${part('doorp',-65,-250,`<path d="${arch(-40,50,78,-222)}" fill="#CF9458" ${O}/><path d="M-49-224v-70M-31-224v-70" stroke="#AE743C" stroke-width="2.200"/><circle cx="-25" cy="-256" r="3.600" fill="#F3D08C" stroke="${L}" stroke-width="2"/>`)}`
 +room('deck')
 +rail(40,-240,220,-240)+rail(40,-222,220,-222)+rail(-222,-240,-196,-240)+post(38,-205,48)+post(100,-205,48)+post(160,-205,48)+post(222,-205,48)+post(-222,-205,48)+post(-112,-205,48)+rail(-112,-238,-100,-238)
 +`<rect x="-236" y="-208" width="472" height="17" rx="4" fill="#CF9458" ${O}/><path d="M-120-206v13M10-206v13M130-206v13" stroke="#AE743C" stroke-width="2"/>`
 /* ladder and ramp */
 +`<path d="M-196-176h40M-201-144h40M-206-112h40M-211-80h40M-216-48h40M-221-16h40" stroke="${L}" stroke-width="12"/><path d="M-196-176h40M-201-144h40M-206-112h40M-211-80h40M-216-48h40M-221-16h40" stroke="#E0AE74" stroke-width="6"/>`+[[-192,-232],[-148,-188]].map(([a,z])=>rail(a,-204,z,18)).join('')
 +`<path d="M-78-6H-14L-36 40H-112Z" fill="#E9BC84" ${O}/><path d="M-84 6h64M-91 17h66M-100 28h69" stroke="#C48F58" stroke-width="2.400"/><path d="M-112 40H-36V47H-112Z" fill="#CF9458" ${O}/><path d="M14-4h64l8 14H10z" fill="#DCC4A6" ${O}/>`+room('front')
 /* swing on its own branch */
 +part('swing',240,-204,`<path d="M210-192V-62M268-208V-62" ${T}/><rect x="198" y="-64" width="82" height="13" rx="4" fill="#D6A068" ${O}/>${room('swing')}<path class="lap" d="M198-57h82v6h-82z" fill="#D6A068" stroke="${L}" stroke-width="2"/>`)
 +part('leafy',300,-226,leaf([[268,-226],[276,-262],[312,-270],[336,-242],[326,-206],[290,-198]],c,snow,-10))
 /* lantern and birdhouse */
 +part('sway late',-262,-312,`<path d="M-262-312V-262" ${T}/><path d="M-280-244L-262-264-244-244Z" fill="#8D7361" ${O}/>${lit?'<circle class="glow" cx="-262" cy="-226" r="46" fill="#FFD873" opacity=".35"/>':''}<path d="M-277-243H-247L-251-212H-273Z" fill="#FFE9A6" ${O}/><path d="M-262-236c7 8 6 17 0 17s-7-9 0-17z" fill="#F3A64A"/><rect x="-277" y="-213" width="30" height="8" rx="4" fill="#8D7361" ${O}/>`)
 +part('sway',262,-316,`<path d="M262-316v24" ${T}/><path d="M244-274V-242L282-240V-276Z" fill="#F0C991" ${O}/><path d="M238-270L262-294 288-272" fill="none" stroke="${L}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M238-270L262-294 288-272" fill="none" stroke="#E28D63" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="263" cy="-260" r="6" fill="#7A4C2E"/>`)
 +(snow?'':flower(-262,10,'#F4A9A3','#F9CB4E')+flower(276,12,'#F9CB4E','#EE9A3F'))
 +`<path d="M-150 12c-2-10-8-14-10-15M-146 12c0-10 2-14 4-18M-142 12c3-8 7-11 11-12M150 12c-2-10-8-14-10-15M154 12c0-10 2-14 4-18M158 12c3-8 7-11 11-12" fill="none" stroke="${snow?'#9DB3A0':'#6F9447'}" stroke-width="4" stroke-linecap="round"/>`}
window.HOUSE={house};
})();
