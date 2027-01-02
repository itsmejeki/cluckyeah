/* The playground: Jeki's scene, the tree house, his chick, and the friends he has earned.
   Places are in the scene's own 1400 x 963 space, so everyone stays on the ground at any screen size. */
(function(){
/* darker skies: every color leans toward the sky's own shade, so nobody glows at night */
const TINT={evening:['#2A2F66',.34],stormy:['#3F4C5C',.28],rainy:['#7E94A4',.13],sunset:['#F0A98A',.1],fall:['#E8A650',.07]};
const mix=(s,sc)=>{const t=TINT[sc];if(!t)return s;const b=[1,3,5].map(i=>parseInt(t[0].substr(i,2),16));return s.replace(/#[0-9a-f]{6}\b/gi,h=>/^#(FFE28A|FFC766|FFD873|FFE9A6|F3A64A|E9A94F)$/i.test(h)?h:'#'+[1,3,5].map((i,k)=>Math.round(parseInt(h.substr(i,2),16)*(1-t[1])+b[k]*t[1]).toString(16).padStart(2,'0')).join(''))};
const LANE=[[.1,850],[.34,735],[.9,905],[.5,672],[.22,915],[.12,690],[.72,880],[.42,800],[.93,700]];
/* list = friends who are out; vw, vh = how much of the scene is on screen; the tree house shrinks to keep its top in view */
window.YARD={mix,pic:(sc,me,list,vw=1400,vh=963)=>{
  const lo=700-vw/2,hi=700+vw/2,tight=vw<1100,bad=sc==='rainy'||sc==='stormy',lit=bad||sc==='evening';
  const him=`<g class="hop" style="transform-origin:60px 120px"><g class="rock" style="transform-origin:60px 118px">${me}</g></g>`;
  const who=(k,a)=>`<g class="who" data-k="${k}">${a.replace(/<\/g><\/g>$/,ROAM.MAD(k)+'</g></g>')}${ROAM.WANT}</g>`;
  const pal=(k,x,y,s,a)=>`<g class="mv" data-k="${k}" data-x="${x}" data-y="${y}" data-s="${s}" transform="translate(${x} ${y}) scale(${(s*1.3*ROAM.depth(y)).toFixed(3)})"><g class="pal"><ellipse cx="0" cy="0" rx="34" ry="6" fill="#4A2C12" opacity=".25"/><g transform="translate(-60 -120)">${who(k,a)}</g></g></g>`;
  const all=list.map((k,i)=>[k,lo+70+(vw-140)*LANE[i][0],LANE[i][1],PALS.K[k].s,PALS.art(k)]);all.push(['me',lo+vw*.46,905,1.06,him]);
  const hs=Math.min(1,(vh-178)/592),hx=hi-(tight?345:365)*hs,h=HOUSE.house({snow:sc==='winter',fall:sc==='fall',lit});
  const kids=[[800,`<g class="th" data-y="800" transform="translate(${hx} 792) scale(${hs.toFixed(3)})">${h}</g>`],...all.map(p=>[p[2],pal(...p)])].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
  return PALS.own(`<svg class="cast" viewBox="0 0 1400 963" data-lo="${lo+60}" data-hi="${hi-60}" data-hx="${hx}" data-hs="${hs}" data-sky="${sc}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PALS.defs}<g class="lay">${mix(kids,sc)}</g></svg>`)}};
})();
