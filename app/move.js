/* Moves the 35 stretch drawings. Nothing is redrawn: each picture is bent like rubber around a few joints.
   One joint = [cx,cy, rx,ry, soft, px,py, turn, dx,dy, beat]   (all places are 0-10 across and down the picture)
     cx,cy rx,ry  the part that moves, as an oval. soft = how far the bend fades out (1.3 = tight, 2 = loose)
     px,py turn   the point it turns around, and how many degrees
     dx,dy        how far it slides
     beat         s = side to side, u = ease in, hold, ease out, c = circle, f = fast shake, b = bounce
   line: [yStill, yMoves, dx, dy, beat] leans everything above a height while the feet stay put
   keep: [cx,cy,rx,ry,soft] parts the joints must not bend (mostly the head) */
(function(){
'use strict';
const M={
'neck-rolls':{t:4,j:[[5.1,3.7,1.55,1.5,1.35,5,5,13,.12,.06,'s']]},
'ear-to-shoulder':{t:4.5,j:[[5.3,3.7,1.55,1.5,1.4,5,5,-20,-.25,0,'u']]},
'neck-side-tilts':{t:4.5,j:[[4.5,3.1,2.1,1.7,1.35,5,4.7,-8,-.1,0,'u']]},
'upper-trap-stretch':{t:4.5,j:[[5.4,3,2.2,1.75,1.35,5,4.7,8,.1,0,'u']]},
'shoulder-rolls':{t:2.8,j:[[3,5.5,.9,1.6,1.6,0,0,0,.16,.32,'c'],[7,5.5,.9,1.6,1.6,0,0,0,-.16,.32,'c']],keep:[5,2.9,1.7,1.6,1.15]},
'shoulder-rolls-with-breath':{t:3.6,j:[[2.6,5.5,.9,1.6,1.6,0,0,0,.16,.32,'c'],[6.4,5.6,.8,1.5,1.5,0,0,0,-.16,.32,'c'],[7.4,3.2,.9,.7,1.2,0,0,0,.5,-.15,'u']],keep:[4.5,2.9,1.7,1.6,1.15]},
'shoulder-stretch':{t:4.5,j:[[6,5.3,1.1,.9,1.9,0,0,0,-.4,0,'u']],line:[8,5,-.18,0,'u']},
'wrist-and-forearm-stretch':{t:3.5,j:[[6.6,5.6,.55,.9,1.6,6.6,4.7,16,0,0,'u']],line:[8,4,-.1,0,'u']},
'side-reach':{t:4.5,line:[8.3,3,1.1,.1,'u']},
'hip-circles':{t:2.8,j:[[5,6.3,1.9,.9,2.3,0,0,0,.5,.14,'c']],keep:[4.7,3.3,1.5,1.4,1.2]},
'rag-doll-twists':{t:2.2,j:[[4,6,1.3,.8,1.8,0,0,0,.45,-.05,'s'],[5.2,3.7,1.5,1.5,1.4,5.2,5,5,0,0,'s']],line:[8.2,5,.2,0,'s']},
'loose-arm-swings':{t:2,j:[[2.9,5.6,1.1,.9,1.7,4.3,4.6,15,0,0,'s'],[7.1,5.6,1,.9,1.7,6,4.6,15,0,0,'s']],keep:[5,2.9,1.7,1.6,1.15],line:[8.6,6,.1,0,'s']},
'shake-out-arms-and-hands':{t:2.4,j:[[2,5.5,1.2,1.2,1.9,4,4.7,7,0,0,'f'],[8,5.5,1.2,1.2,1.9,6,4.7,-7,0,0,'f']],keep:[5,2.9,1.7,1.6,1.15]},
'heel-bounces':{t:.9,line:[8.5,7.7,0,-.34,'b']},
'light-hops-in-place':{t:1,line:[8.42,8.05,0,-.75,'b'],j:[[2.8,4.2,.9,.8,1.6,3.8,4.8,10,0,0,'b'],[7.2,4.2,.9,.8,1.6,6.2,4.8,-10,0,0,'b']],keep:[4.9,3,1.65,1.6,1.1]},
'deep-breaths':{t:5,j:[[5,5.8,1.7,.9,1.8,0,0,0,0,-.22,'u'],[3.6,5.7,.4,.8,1.8,0,0,0,-.22,0,'u'],[6.4,5.7,.4,.8,1.8,0,0,0,.22,0,'u'],[5,3.4,1.5,1.5,1.3,0,0,0,0,-.1,'u']]},
'belly-breaths-with-arm-raise':{t:5,j:[[2.2,2.9,.8,1.1,2.2,4.1,4.8,-9,-.15,.1,'u'],[8.2,2.9,.8,1.1,2.2,6.4,4.8,9,.15,.1,'u'],[5.2,6,1.3,.6,1.7,0,0,0,0,-.1,'u']],keep:[5.25,2.8,1.84,1.78,1.05]},
'ankle-circles':{t:1.8,j:[[6.7,7.4,.7,.6,1.8,6.5,7,9,.2,.2,'c']]},
'quad-stretch':{t:4.5,j:[[3.4,6.5,1.2,1,1.5,4.9,6.3,9,.12,-.1,'u']],line:[8.3,5,.12,0,'s']},
'doorway-chest-opener':{t:4.5,j:[[5.4,4.9,1.35,2.2,1.55,0,0,0,.34,.05,'u']]},
'calf-stretch':{t:4.5,line:[7.9,6,.42,.16,'u']},
'standing-hip-flexor-stretch':{t:4.5,line:[7.9,6,.32,.3,'u']},
'hamstring-stretch':{t:4.5,j:[[5.9,3.2,1.95,1.9,1.7,3.6,6,5,0,0,'u']]},
'seated-spinal-twist':{t:4.5,j:[[4.1,3.3,1.7,1.65,1.35,4.2,5,-7,-.3,0,'u']],line:[7.4,5,-.14,0,'u']},
'butterfly-stretch':{t:1.8,j:[[2.5,6.9,.7,.5,2.1,0,0,0,0,-.5,'u'],[7.5,6.9,.7,.5,2.1,0,0,0,0,-.5,'u']]},
'hip-flexor-stretch':{t:4.5,line:[7,5.7,.34,.1,'u']},
'childs-pose':{t:5,j:[[3.9,5,1.1,.5,2,0,0,0,0,-.3,'u']],keep:[6.4,5.4,.9,.9,1.2]},
'cat-cow':{t:4,j:[[4.9,4.8,.9,.6,2.3,0,0,0,0,.4,'s'],[3,5.4,1.05,1.05,1.3,3.9,5.1,8,0,0,'s']]},
'thread-the-needle':{t:4.5,j:[[3.9,5.2,.9,.7,1.9,0,0,0,.28,-.12,'u']],keep:[6.8,5.9,1,1,1.15]},
'knees-to-chest':{t:4,j:[[6.1,5.9,1.2,.9,1.55,6.3,7.3,-11,0,0,'u']],keep:[3.3,6.6,1.1,1.1,1.1]},
'lying-twist':{t:4.5,j:[[3.9,7.5,1.1,.7,1.6,0,0,0,.1,.26,'u'],[6.6,5.3,1,1,1.3,6,5.7,7,0,0,'u'],[4,4.6,.6,.4,1.8,0,0,0,-.12,-.1,'u']]},
'pelvic-tilts':{t:3.5,j:[[4.9,5.5,.9,.45,2,0,0,0,0,-.24,'u'],[5.4,4.5,.4,.5,1.3,0,0,0,0,.22,'u'],[5.4,7.2,.4,.4,1.3,0,0,0,0,-.2,'u']]},
'glute-bridge-hold':{t:4.5,j:[[6.2,5.4,1.4,.7,2,0,0,0,0,.42,'u']],keep:[2.8,6.2,1.05,1.05,1.2]},
'figure-four-stretch':{t:4.5,j:[[6.2,5.2,1.3,1,1.5,6,7,-10,0,0,'u']],keep:[3,6.2,1.05,1.05,1.1]},
'legs-up-the-wall':{t:5,j:[[7.1,4.9,.75,1.7,1.5,7.2,7.4,3.5,0,0,'s']]}
};
/* the solid shadow on the ground under each one: [middle, ground line, half width], same 0-10 places */
const GROUND={"neck-rolls":[4.82,8.88,1.8],"ear-to-shoulder":[4.99,8.88,1.81],"neck-side-tilts":[5.21,8.86,1.99],"upper-trap-stretch":[4.51,8.88,2.04],"shoulder-rolls":[4.94,8.86,2.03],"shoulder-rolls-with-breath":[4.51,8.83,2.01],"shoulder-stretch":[4.35,8.8,1.8],"wrist-and-forearm-stretch":[3.91,8.88,1.71],"side-reach":[5.77,8.86,2.06],"hip-circles":[4.77,8.83,1.96],"rag-doll-twists":[5.05,8.8,1.82],"loose-arm-swings":[5.06,8.85,2.36],"shake-out-arms-and-hands":[4.99,8.8,2.02],"heel-bounces":[4.99,8.84,1.83],"light-hops-in-place":[4.95,8.8,1.9],"deep-breaths":[4.97,8.75,1.79],"belly-breaths-with-arm-raise":[5.24,8.74,2.01],"ankle-circles":[4.93,8.84,2.29],"quad-stretch":[4.74,8.83,2.32],"doorway-chest-opener":[5,8.75,2.7],"calf-stretch":[4.99,8.75,2.65],"standing-hip-flexor-stretch":[4.97,8.8,3.16],"hamstring-stretch":[4.77,8.74,2.96],"seated-spinal-twist":[4.89,8.66,4.23],"butterfly-stretch":[4.98,8.3,3.6],"hip-flexor-stretch":[4.98,8.33,4.33],"childs-pose":[5.02,6.92,4.32],"cat-cow":[4.98,7.63,4.29],"thread-the-needle":[5.03,7.5,4.36],"knees-to-chest":[4.93,8.14,4.29],"lying-twist":[5.15,7.95,4.1],"pelvic-tilts":[4.99,6.68,4.36],"glute-bridge-hold":[5.03,7.56,4.37],"figure-four-stretch":[4.9,7.59,4.32],"legs-up-the-wall":[4.99,8.56,4.35]};
const beats=(k,a)=>{const s=Math.sin(a),e=(1-Math.cos(a))/2,h=e*e*(3-2*e);return k==='u'?[h,h]:k==='c'?[s,-Math.cos(a)]:k==='f'?[Math.sin(a*6)*(.55+.45*e),0]:k==='b'?[Math.abs(Math.sin(a/2)),Math.abs(Math.sin(a/2))]:[s,s]};
const fade=(d,o)=>{if(d<=1)return 1;if(d>=o)return 0;const t=(o-d)/(o-1);return t*t*(3-2*t)};
const oval=(x,y,c)=>Math.hypot((x-c[0])/c[2],(y-c[1])/c[3]);
function bend(m,x,y,a){
  let ox=0,oy=0;const k=m.keep?1-fade(oval(x,y,m.keep),m.keep[4]):1;
  for(const j of m.j||[]){const w=fade(oval(x,y,j),j[4])*k;if(!w)continue;const b=beats(j[10],a);
    if(j[7]){const r=j[7]*Math.PI/180*b[0]*w,c=Math.cos(r),s=Math.sin(r),u=x-j[5],v=y-j[6];ox+=u*c-v*s-u;oy+=u*s+v*c-v}
    ox+=j[8]*b[0]*w;oy+=j[9]*b[1]*w}
  if(m.line){const l=m.line,t=Math.max(0,Math.min(1,(l[0]-y)/(l[0]-l[1]))),w=t*t*(3-2*t),b=beats(l[4],a);ox+=l[2]*b[0]*w;oy+=l[3]*b[1]*w}
  return[x+ox,y+oy];
}
const N=56,calm=matchMedia('(prefers-reduced-motion:reduce)');
function mount(cv,key){
  const m=M[key],src=window.FIGS[key];let gl=null,run=true,dead=false,raf=0,t0=0,at=0,img=new Image();
  const api={pause(v){run=!v;if(run)t0=0},stop(){dead=true;cancelAnimationFrame(raf);const x=gl&&gl.getExtension('WEBGL_lose_context');x&&x.loseContext()},seek(f){at=f*(m?m.t:1);draw()}};
  const flat=()=>{const c=cv.getContext('2d');if(c){cv.width=cv.height=800;c.drawImage(img,0,0)}};
  const pos=new Float32Array((N+1)*(N+1)*2);let buf,n;
  function setup(){
    gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});if(!gl)return false;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p,q;varying vec2 v;void main(){v=q;gl_Position=vec4(p.x/5.-1.,1.-p.y/5.,0.,1.);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,v);}'));
    gl.linkProgram(p);gl.useProgram(p);
    const uv=new Float32Array(pos.length),ix=new Uint16Array(N*N*6);let k=0;
    for(let r=0;r<=N;r++)for(let c=0;c<=N;c++){uv[k++]=c/N;uv[k++]=r/N}
    k=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*(N+1)+c;ix.set([i,i+1,i+N+1,i+1,i+N+2,i+N+1],k);k+=6}n=k;
    const b=(d,nm)=>{const o=gl.createBuffer(),l=gl.getAttribLocation(p,nm);gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,d,nm==='p'?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);return o};
    b(uv,'q');buf=b(pos,'p');
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    for(const[e,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,e,v);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return true;
  }
  function draw(){
    if(!gl||dead)return;const z=Math.max(200,Math.min(1200,Math.round((cv.clientWidth||400)*(devicePixelRatio||1))));if(cv.width!==z)cv.width=cv.height=z;
    const a=at/m.t*Math.PI*2;let k=0;for(let r=0;r<=N;r++)for(let c=0;c<=N;c++){const q=bend(m,c/N*10,r/N*10,a);pos[k++]=q[0];pos[k++]=q[1]}
    if(m.line&&m.line[4]==='b')cv.parentNode.style.setProperty('--lift',beats('b',a)[0].toFixed(3));
    gl.viewport(0,0,z,z);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);
  }
  function loop(t){if(dead)return;raf=requestAnimationFrame(loop);if(run&&!calm.matches){if(t0)at+=Math.min(.1,(t-t0)/1000);t0=t;draw()}}
  img.onload=()=>{if(dead)return;if(!m||!setup())return flat();draw();raf=requestAnimationFrame(loop);api.ready&&api.ready()};img.src=src;
  return api;
}
const shadow=k=>{const g=GROUND[k];if(!g)return'';const h=Math.min(.42,g[2]*.16);return `left:${(g[0]-g[2])*10}%;top:${(g[1]-h)*10}%;width:${g[2]*20}%;height:${h*20}%`};
window.Mover={shadow,mount,list:Object.keys(M)};
})();
