/* Page turns, picked in Settings (Jeki, Jan 1, 2027). Each one gets the page that leaves (a), the page that arrives (b),
   the way we go (d: 1 forward, -1 back) and the spot that was tapped (x, y). */
window.TURNS={
 slide:{name:'Slide',say:'Slides the way the tabs run',ms:340,go(a,b,d){const s=a.clientWidth>a.clientHeight,m=v=>s?`translateY(${v}%)`:`translateX(${v}%)`,o={duration:340,easing:'cubic-bezier(.3,.1,.2,1)',fill:'both'};a.animate([{transform:'none'},{transform:m(-100*d)}],o);return b.animate([{transform:m(100*d)},{transform:'none'}],o)}},
 tape:{name:'Tape down',say:'The new page drops in and sticks',ms:520,go(a,b){b.style.zIndex=3;return b.animate([{transform:'translateY(-105%) rotate(-7deg)'},{transform:'translateY(0) rotate(2deg)',offset:.62,easing:'ease-out'},{transform:'translateY(-1.5%) rotate(-.8deg)',offset:.8},{transform:'none'}],{duration:520,easing:'cubic-bezier(.4,0,.5,1)',fill:'both'})}},
 egg:{name:'Egg crack',say:'The screen cracks open like an egg',ms:760,go(a,b){const z=[];for(let i=0;i<=10;i++)z.push(i*10+'% '+(i%2?54:46)+'%');
   const c=a.cloneNode(true);c.querySelectorAll('canvas').forEach(x=>x.remove());a.after(c);c.scrollTop=a.scrollTop;for(const p of[a,c])p.style.zIndex=4;
   a.style.clipPath='polygon(0 0,100% 0,'+z.slice().reverse().join(',')+')';c.style.clipPath='polygon('+z.join(',')+',100% 100%,0 100%)';
   const o={duration:760,easing:'cubic-bezier(.6,0,.35,1)',fill:'both'},m=v=>[{transform:'none'},{transform:'rotate(-1.2deg)',offset:.14},{transform:'rotate(1.2deg)',offset:.28},{transform:'none',offset:.38},{transform:`translateY(${v}%) rotate(${v/12}deg)`}];
   const k=c.animate(m(62),o);k.onfinish=()=>c.remove();return a.animate(m(-62),o)}}
};
