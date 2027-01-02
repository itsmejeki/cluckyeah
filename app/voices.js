/* What the animals say, and the little sounds they make (drawn with the browser's own sound maker, no files). */
(function(){
const LINES={
duck:['What the duck?','Just winging it.','Put it on my bill.','Water you looking at?'],
rabbit:['Some bunny loves you.','Hop to it!','I’m all ears.','Hare we go again!'],
frog:['Toad-ally fine.','Hoppy to see you!','That’s ribbiting.','Time’s fun when you’re having flies.'],
puppy:['Having a ruff day?','Pawsome!','I’m all tail wags.','Fur real?'],
kitten:['Right meow?','Purr-fect.','You’ve cat to be kitten me.','Feline good.'],
pig:['Don’t go bacon my heart.','Hog-warts and all.','I’m hamming it up.','Snout about it.'],
sheep:['Ewe are great.','Wool you be my friend?','Not baaa-d at all.','Shear happiness.'],
cow:['Moo-ve over!','That’s legen-dairy.','Holy cow. That’s me.','In a good mooo-d.'],
deer:['Oh deer.','I’m fawned of you.','Doe a stretch with me!','Deer diary, someone poked me.']};
LINES.pig[1]='This little piggy stretched.';
const TICKLE=['Hee hee, that tickles!','Okay, okay, I’m up!','Easy there!'],MAD=['Hey! Enough poking!','That’s it. I’m walking away.','Do I poke you?','Personal space, please!'],HMPH=['Hmph.','Still mad.','Bring seeds. Then we’ll talk.'],YUM=['Yum!','My favorite!','Nom nom nom.','Seed-licious!','You’re the best!'],WHEE=['Wheee!','Again, again!','Higher!'],SORRY=['Okay, I forgive you.','Seeds fix everything.'];
const last={},any=(a,k)=>{let x;do x=a[Math.floor(Math.random()*a.length)];while(a.length>1&&x===last[k]);return last[k]=x};
const say=(k,kind,pun)=>kind==='pun'?(k==='me'?pun():any(LINES[k],k)):any({tickle:TICKLE,mad:MAD,hmph:HMPH,yum:YUM,sorry:SORRY,whee:WHEE}[kind],kind);
/* notes: [shape, from Hz, to Hz, seconds, start, softness in Hz, wobble] */
const V={me:[['sine',2100,2900,.07,0,6000],['sine',2300,3100,.07,.13,6000],['sine',2100,2700,.09,.26,6000]],duck:[['sawtooth',430,300,.13,0,1500],['sawtooth',410,280,.15,.19,1500]],rabbit:[['sine',1150,1500,.06,0,4000],['sine',1250,1650,.06,.11,4000]],
frog:[['square',130,185,.1,0,800,34],['square',140,230,.15,.15,900,34]],puppy:[['square',520,250,.1,0,1300],['square',540,260,.11,.2,1300]],kitten:[['triangle',620,930,.16,0,3000],['triangle',930,520,.26,.16,2600]],pig:[['sawtooth',170,270,.09,0,1000,45],['sawtooth',180,300,.11,.15,1000,45]],
sheep:[['sawtooth',440,390,.55,0,1500,11]],cow:[['sawtooth',150,195,.22,0,620],['sawtooth',195,135,.6,.22,560]],deer:[['sine',760,980,.1,0,3000],['sine',980,620,.2,.1,3000]]};
function sound(ac,k,low){let t=ac.currentTime+.01;for(const[type,a,b,d,s,soft,wob]of V[k]||V.me){const m=low?.72:1,o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),at=t+s*(low?1.15:1),len=d*(low?1.25:1);
  o.type=type;o.frequency.setValueAtTime(a*m,at);o.frequency.exponentialRampToValueAtTime(b*m,at+len);f.type='lowpass';f.frequency.value=soft;const v=type==='sine'?.09:type==='triangle'?.12:.1;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+Math.min(.03,len/3));g.gain.setValueAtTime(v,at+len*.6);g.gain.exponentialRampToValueAtTime(.0001,at+len+.04);
  if(wob){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=wob;q.gain.value=v*.45;l.connect(q).connect(g.gain);l.start(at);l.stop(at+len)}
  o.connect(f).connect(g).connect(ac.destination);o.start(at);o.stop(at+len+.06)}}
window.VOICES={say,sound,LINES};
})();
