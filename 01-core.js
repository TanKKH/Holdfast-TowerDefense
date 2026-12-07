'use strict';
/* ================= core ================= */
const W=1280,H=720,TAU=Math.PI*2,STEP=4;
/* a screen wider than 16:9 gets no black bars: the stage stays 720 high and grows wider (VW, up to VW_MAX). fit() sets VW and OX */
let VW=W,OX=0,SOX=0;const VW_MAX=1760;
/* each road has its own field size L.fw x L.fh (default 1280 x 720); W x H stays the stage. OX: the strip of extra scenery beside a field narrower than
   the screen (0 on big roads); SOX: the stage's own strip, for screens that are not a battle (map, stories). VB: the part of the field in view plus a margin
   (render sets it); weather, clouds and night light wrap round it so their cost does not grow with the field. WX, WY wrap a coordinate into VB */
let FW=W,FH=H;const VB={x:0,y:0,w:W,h:H};
const WX=v=>VB.x+((v-VB.x)%VB.w+VB.w)%VB.w,WY=v=>VB.y+((v-VB.y)%VB.h+VB.h)%VB.h;
const fieldOX=()=>Math.max(0,(VW-FW)/2);
/* run fn with the field set to L's size (a thumbnail or a road prepared while another is on screen) */
function withField(L,fn){const a=FW,b=FH;FW=L.fw||W;FH=L.fh||H;try{return fn()}finally{FW=a;FH=b}}
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
/* determinism: inside a battle beat (SIM.in, 0500-beats.js) rand and pick draw from the battle's seeded stream, so a replay, a resumed battle or the
   other player rolls exactly the same; elsewhere they are Math.random. vrand and vpick are for visuals that must never touch that stream (particles,
   sound, shake, blood, death pieces: how many are made depends on the graphics level and the frame rate) */
function RNG(seed){this.s=seed|0}
RNG.prototype.next=function(){let s=this.s=this.s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SIM={in:0,rng:null};
const _MR=Math.random.bind(Math);
const rnd=()=>SIM.in&&SIM.rng?SIM.rng.next():_MR();
const rand=(a=1,b)=>b===undefined?rnd()*a:a+rnd()*(b-a);
const pick=a=>a[(rnd()*a.length)|0];
const vrand=(a=1,b)=>b===undefined?_MR()*a:a+_MR()*(b-a);
const vpick=a=>a[(_MR()*a.length)|0];
const d2=(ax,ay,bx,by)=>(ax-bx)*(ax-bx)+(ay-by)*(ay-by);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ease={out:t=>1-(1-t)*(1-t),back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function hash2(x,y,s){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v)}

/* smooth road from waypoints, resampled to even 4px steps */
function buildPath(wp){
  const dense=[],P=i=>wp[clamp(i,0,wp.length-1)];
  for(let i=0;i<wp.length-1;i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
    for(let s=0;s<24;s++){const t=s/24,t2=t*t,t3=t2*t;
      const f=k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);
      dense.push([f(0),f(1)]);}}
  dense.push(wp[wp.length-1].slice());
  const pts=[dense[0]];let acc=0;
  for(let i=1;i<dense.length;i++){let a=dense[i-1];const b=dense[i];let seg=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(acc+seg>=STEP){const t=(STEP-acc)/seg;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];pts.push(a);seg=Math.hypot(b[0]-a[0],b[1]-a[1]);acc=0;}
    acc+=seg;}
  return{pts,len:(pts.length-1)*STEP};
}
function pathAt(p,d,o){const f=clamp(d/STEP,0,p.pts.length-1.001),i=f|0,t=f-i,a=p.pts[i],b=p.pts[i+1];
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;o.x=a[0]+dx*t;o.y=a[1]+dy*t;o.tx=dx/l;o.ty=dy/l;return o}
const TMP={x:0,y:0,tx:1,ty:0};
/* DEAD: the world is being drawn (and sounded) in its hollowed form. REMAP: while set, the drawing helpers recolour every fill and stroke through it */
let DEAD=false,REMAP=null,NOGLOW=false;

/* ================= sound (all synthesized) ================= */
const SFX=(()=>{
  let ac=null,master=null,muted=false,dead=false,vol=1;const last={},K=.4;   /* K: master gain of all sound effects at 100% */
  function ctx(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=K*vol;master.connect(ac.destination);}catch(e){ac=null}}
    if(ac&&ac.state==='suspended')ac.resume();return ac}
  function tone(f0,f1,dur,type,vol,delay){const a=ac;if(!a||muted)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(vol||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03)}
  function noise(dur,vol,fc,type,delay){const a=ac;if(!a||muted)return;const t=a.currentTime+(delay||0),n=(a.sampleRate*dur)|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=fc||1200;
    const g=a.createGain();g.gain.value=vol||.2;s.connect(f);f.connect(g);g.connect(master);s.start(t)}
  function swell(f,dur,vol,delay){const a=ac;if(!a||muted)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.45);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
  const lim=(k,ms)=>{const n=performance.now();if(last[k]&&n-last[k]<ms)return false;last[k]=n;return true};
  const on=(k,ms,fn)=>()=>{if(ac&&!muted&&lim(k,ms))fn()};
  return{
    unlock:ctx,setMuted(m){muted=m},
    /* the Sound effects volume (0..1, Settings), and the bus the recorded sounds (0448-sound.js) play into */
    setVol(v){vol=v;muted=v<=0;if(master)master.gain.value=K*v},get vol(){return vol},get master(){return master},
    arrow:on('ar',70,()=>{noise(.07,.1,3200,'bandpass');tone(880,320,.07,'triangle',.05)}),
    thump:on('th',90,()=>{tone(180,60,.16,'sine',.35);noise(.12,.18,700)}),
    boom:on('bo',90,()=>{noise(.5,.5,480);tone(110,34,.42,'sine',.5)}),
    zap:on('za',80,()=>{tone(1400,500,.14,'sawtooth',.06);tone(700,1800,.1,'sine',.07,.02)}),
    clang:on('cl',110,()=>{tone(520,480,.12,'square',.05);noise(.08,.14,2600,'bandpass')}),
    hit:on('hi',70,()=>{if(dead){noise(.1,.26,260);tone(110,55,.11,'sine',.2)}else{noise(.09,.22,420);tone(140,80,.09,'sine',.18)}}),
    die:on('di',60,()=>{if(dead){noise(.18,.34,340);tone(160,48,.24,'sawtooth',.07);tone(90,40,.16,'sine',.2)}else tone(420,140,.14,'triangle',.09)}),
    build:on('bu',80,()=>{noise(.12,.25,900);tone(220,330,.1,'square',.07,.05);tone(330,440,.14,'square',.07,.14)}),
    upgrade:on('up',80,()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,.16,'triangle',.13,i*.07))}),
    coin:on('co',60,()=>{tone(1320,1320,.06,'square',.05);tone(1760,1760,.12,'square',.05,.06)}),
    horn:on('ho',300,()=>{if(dead){tone(98,92,1,'sawtooth',.12);tone(73.4,69,1.1,'sawtooth',.1);tone(103.8,98,.9,'sawtooth',.05,.12)}else{tone(196,196,.5,'sawtooth',.11);tone(147,147,.55,'sawtooth',.09);tone(294,294,.35,'sawtooth',.06,.18)}}),
    /* the hollowed world's own noises */
    setDead(v){dead=!!v},
    groan:on('gr',260,()=>{const f=vrand(70,105);tone(f,f*.72,.7,'sawtooth',.07);tone(f*1.5,f*1.02,.6,'sawtooth',.035,.05);noise(.5,.06,300)}),
    squelch:on('sq',70,()=>{noise(.14,.32,520);noise(.2,.2,180,'lowpass',.04);tone(120,50,.14,'sine',.16)}),
    splat:on('sl',90,()=>{noise(.3,.42,380);tone(85,36,.26,'sine',.3)}),
    scream:on('sc',400,()=>{tone(880,330,.5,'sawtooth',.07);tone(1320,420,.45,'square',.03,.03);noise(.45,.12,2400,'bandpass')}),
    heart:on('hb',300,()=>{tone(62,38,.16,'sine',.6);tone(56,34,.2,'sine',.5,.24)}),
    toll:on('to',500,()=>{[110,164.8,220.5,277.2,331].forEach((f,i)=>tone(f,f*.995,2.6-i*.3,'sine',.11/(1+i*.5)));noise(.05,.2,1800,'bandpass')}),
    rise:on('ri',160,()=>{noise(.45,.2,240);tone(55,120,.4,'sawtooth',.06)}),
    sting(){if(!ac||muted)return;[55,58.3,77.8,110,116.5].forEach(f=>tone(f,f*.5,2.8,'sawtooth',.09));noise(2.2,.42,160);tone(1865,1760,1.6,'sine',.03);tone(1976,1865,1.6,'sine',.03)},
    /* dawn chime: call i plays note i of a rising C major arpeggio as a bell (two overtones) */
    chime(i){if(!ac||muted||!lim('ch',110))return;const f=[392,523.25,659.25,783.99,1046.5][(i|0)%5];tone(f,f,1.5,'sine',.16);tone(f*2,f*2,.9,'sine',.048,.01);tone(f*3,f*3,.5,'sine',.019,.01)},
    dawn(){if(!ac||muted)return;[130.8,196,261.6,329.6,392,523.25].forEach((f,i)=>swell(f,5.2-i*.3,.07/(1+i*.25),i*.22))},
    drone(d){if(!ac||muted)return;tone(41,39,d,'sawtooth',.08);tone(61.7,58,d,'sine',.12);noise(d,.07,140)},
    get muted(){return muted},tap:on('tp',110,()=>{tone(900,650,.04,'square',.05);noise(.04,.1,3000,'bandpass')}),
    note(f,dur,type,vol,delay){tone(f,f,dur,type,vol,delay)},get ac(){return ac},
    door:on('do',200,()=>{noise(.3,.45,260);tone(95,45,.3,'sine',.3)}),
    hum:on('hm',330,()=>{tone(220,226,.4,'sine',.035);tone(331,336,.4,'sine',.025)}),
    thunder:on('tu',500,()=>{noise(1.4,.5,220);tone(70,30,1.2,'sine',.35)}),
    crumble:on('cr',120,()=>{noise(.8,.55,320);tone(90,40,.6,'sine',.4)}),
    heal:on('he',220,()=>{tone(660,990,.25,'sine',.06)}),
    shatter:on('sh',120,()=>{noise(.12,.3,4200,'highpass');noise(.28,.16,1600,'bandpass',.03);tone(1100,300,.22,'triangle',.05)}),
    leak:on('le',150,()=>{tone(300,110,.35,'sawtooth',.13);tone(200,70,.4,'square',.07);if(dead){tone(760,300,.45,'sawtooth',.06,.05);noise(.4,.1,2200,'bandpass',.05)}}),
    click:on('ck',40,()=>{tone(700,500,.05,'triangle',.1)}),
    deny:on('de',120,()=>{tone(180,140,.14,'square',.09)}),
    meteor:on('me',60,()=>{noise(.7,.6,380);tone(160,30,.6,'sine',.6)}),
    /* a falling star lands: a glass crack and a high cold ring */
    star:on('sr',70,()=>{noise(.14,.3,5200,'highpass');tone(1760,880,.55,'sine',.09);tone(2637,1318,.4,'triangle',.04,.03);tone(110,50,.3,'sine',.25)}),
    freeze:on('fr',200,()=>{tone(1800,900,.35,'sine',.07);noise(.3,.1,5000,'highpass')}),
    oath:on('oa',200,()=>{[392,494,587,784].forEach((f,i)=>tone(f,f,.5,'sine',.09,i*.06))}),
    win(){if(!ac||muted)return;if(dead){[220,261.6,329.6,261.6,220].forEach((f,i)=>tone(f,f,.5,'triangle',.12,i*.24));return}[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,f,.22,'triangle',.14,i*.13))},
    lose(){if(!ac||muted)return;[392,349,311,233].forEach((f,i)=>tone(f,f*.97,.4,'sawtooth',.1,i*.28))}
  };
})();

/* ================= data ================= */
const TOWERS={
  bastion:{names:['Ironhold','Spiked Ironhold','Thunder Keep'],role:'Holds the road',
    desc:'A squat keep that stops enemies at its gate and grinds them down. Thick walls shrug off a third of every blow.',
    up:['','Spikes cut anyone who strikes the walls.','Every 7 seconds a shockwave stuns everything at the gate.'],
    cost:[70,100,180],hp:[650,1075,1625],armor:[.3,.4,.5],block:[3,4,5],range:[64,68,74],dmg:[12,20,32],rate:[1.1,1,.9],top:[60,68,100]},
  roost:{names:['Longbow Roost','Twinbow Roost','Hawkeye Spire'],role:'Picks off single targets, on foot or in the air',
    desc:'Fast, far-reaching arrows. The only tower besides the Moonwell that can hit flyers. Thin walls.',
    up:['','Looses two arrows at a time.','Sees far: a reach of 320. His hawk stoops on his prey every 1.4 seconds, flyers first: harried, it hits 40% softer and his arrows hit it twice as hard.'],
    cost:[80,110,190],hp:[250,350,460],armor:[0,0,.1],block:[1,1,1],range:[195,220,320],dmg:[13,17,28],rate:[.65,.6,.7],top:[84,122,148]},   /* the Hawkeye Spire's 320 sets it well apart from the Volley Tower's 235 */
  kiln:{names:['Powder Kiln','Shrapnel Kiln','Wildfire Foundry'],role:'Blasts crowds on the ground',
    desc:'Lobs powder kegs that hurt everything where they land. Slow to reload, and it cannot aim at flyers.',
    up:['','Wider blast.','Blasts leave burning ground behind.'],
    cost:[120,150,240],hp:[350,490,650],armor:[.1,.15,.2],block:[1,1,1],range:[175,190,205],dmg:[36,60,92],rate:[2.4,2.2,2],splash:[54,66,72],top:[70,78,86]},
  well:{names:['Moonwell','Tidewell','Winter Star'],role:'Mends towers and heroes, slows and burns through armor',
    desc:'Its bolts ignore armor, leap between enemies and slow them. It also mends every tower, and your hero, within reach. Enemies walk past it, but javelins and sappers can still hurt it.',
    up:['','Bolts leap to a third enemy. Mends faster.','Every 9 seconds, freezes everything in range.'],
    cost:[100,130,210],hp:[210,300,400],armor:[0,0,0],block:[0,0,0],range:[165,182,200],dmg:[18,28,40],rate:[1.2,1.15,1.05],chain:[2,3,4],slow:[.3,.36,.45],heal:[10,16,24],top:[66,80,92]},
  farm:{names:['Tithe barn','Tithe hall','Counting house'],role:'Pays a purse when each wave begins',
    desc:'A barn where the villages send their tithe. It pays out a purse every time a wave begins and asks nothing of the road, so build it at the back where nothing can reach it. It cannot fight and holds nobody.',
    up:['','A bigger purse.','When a wave begins it also pays interest: a tenth of the gold you are holding, up to 200.'],
    cost:[110,140,220],hp:[200,290,400],armor:[0,0,0],block:[0,0,0],range:[0,0,0],dmg:[0,0,0],rate:[0,0,0],pay:[25,45,80],rake:[0,0,.1],vault:[0,0,0],top:[58,72,84]},
  gate:{names:['Toll gate','Gatehouse','Customs house'],role:'Takes a toll from everyone who passes',
    desc:'A bar across the road itself, raised only on a toll site. Everyone on foot stops for a moment and pays, and the bigger they are the more they pay. Nothing can knock it down: a javelin makes the keeper duck for a moment, a Brute or a Warlord smashes the bar as it passes, and a Sapper blows it open for a while. Tap it to mend the bar.',
    up:['','Everyone pays double, and the bar holds a Gnawling for a full second.','Everyone pays three times over, in blood as well: a twentieth of their health goes with the toll.'],
    cost:[60,90,150],hp:[1,1,1],armor:[0,0,0],block:[0,0,0],range:[30,30,30],dmg:[0,0,0],rate:[0,0,0],toll:[1,2,3],hold:[0,1,1],blood:[0,0,.05],bounty:[0,0,0],brange:[0,0,0],top:[44,58,66]}
};
const ORDER=['bastion','roost','kiln','well','farm'];
/* every tower the Almanac and the unlocks know, the Toll gate included (it is not in the build menu: only a toll site offers it) */
const TOWER_KEYS=['bastion','roost','kiln','well','farm','gate'];

const ENEMIES={
  gnaw:{name:'Gnawling',trait:'Quick and weak. Arrives in crowds.',hp:58,spd:46,dmg:7,rate:1,gold:7,armor:0,lives:1,h:26,r:9},
  brute:{name:'Brute',trait:'Slow and tough. Its club breaks thin towers fast, and it smashes a toll bar rather than pay.',hp:340,spd:27,dmg:29,rate:1.5,gold:24,armor:.1,lives:2,h:44,r:15,toll:3},
  shield:{name:'Shieldbearer',trait:'Arrows and kegs barely dent the armor. Moonwell bolts go straight through.',hp:210,spd:30,dmg:13,rate:1.2,gold:18,armor:.65,lives:1,h:34,r:11,toll:2},
  skirm:{name:'Skirmisher',trait:'Throws javelins at any tower in reach, even while walking.',hp:85,spd:40,dmg:10,rate:1.7,range:150,ranged:true,gold:12,armor:0,lives:1,h:30,r:9,toll:1},
  torch:{name:'Torchbearer',trait:'Throws pitch torches at any tower in reach and sets it burning. A Repair, a Moonwell or Hob puts the fire out; rain and snow stop it catching.',hp:95,spd:38,dmg:6,rate:2.2,range:150,ranged:true,torch:true,gold:14,armor:0,lives:1,h:30,r:9,toll:2},
  bat:{name:'Gloomwing',trait:'Flies over your towers. Only arrows and Moonwell bolts reach it.',hp:68,spd:60,gold:10,fly:true,armor:0,lives:1,h:20,r:10},
  sapper:{name:'Sapper',trait:'Runs a powder keg into the first tower it meets. Shoot it before it arrives.',hp:64,spd:74,dmg:130,gold:12,armor:0,lives:1,h:36,r:9,sap:true,toll:2},
  shaman:{name:'Bone shaman',trait:'Heals everyone around it and shrugs off magic.',hp:150,spd:33,dmg:9,rate:1.4,gold:22,armor:0,mres:.6,lives:1,h:40,r:10,heal:34,toll:3},
  boss:{name:'Warlord',trait:'Wrecks towers in a few swings. Pin it at an Ironhold and throw everything at it.',hp:2900,spd:17,dmg:72,rate:1.7,gold:250,armor:.25,mres:.2,lives:20,h:74,r:22,boss:true,toll:25}
};

/* waves: [type, count, gap seconds, start delay, road index] */
const LEVELS=[
  {id:'vale',name:'Greenwood Vale',blurb:'A quiet toll road through the woods. One way in, one way out.',theme:'vale',seed:11,gold:300,lives:20,hpMul:1,decorN:100,bossTint:'#6f9d4e',
    paths:[[[-40,215],[150,215],[300,255],[350,385],[300,520],[420,612],[600,600],[700,480],[690,335],[790,215],[960,200],[1060,300],[1040,450],[1130,560],[1320,570]]],
    plots:[[108,274],[316,191],[287,371],[359,500],[564,548],[756,508],[639,294],[816,272],[955,135],[1000,316],[1102,442],[1116,621]],
    water:{type:'river',wp:[[560,-30],[530,120],[490,280],[505,440],[490,600],[510,750]]},
    waves:[
      [['gnaw',8,1.1,0,0]],
      [['gnaw',12,.8,0,0]],
      [['gnaw',8,.8,0,0],['brute',2,3,5,0]],
      [['skirm',6,1.4,0,0],['gnaw',10,.7,6,0]],
      [['brute',4,2.6,0,0],['gnaw',14,.6,3,0]],
      [['bat',9,1,0,0],['gnaw',10,.7,2,0],['brute',2,3,10,0]],
      [['sapper',5,2.2,0,0],['brute',5,2.4,3,0],['skirm',7,1.2,6,0]],
      [['gnaw',18,.5,0,0],['brute',6,2.2,4,0],['bat',8,.9,8,0],['sapper',3,2,14,0],['boss',1,0,20,0]]
    ]},
  {id:'dunes',name:'Cinder Dunes',blurb:'Two caravan trails meet before the oasis gate. Watch both.',theme:'dunes',seed:23,gold:360,lives:20,hpMul:1.25,decorN:52,bossTint:'#c98f4e',
    paths:[[[330,-40],[330,110],[430,215],[570,250],[665,340],[700,470],[820,560],[985,540],[1065,420],[1050,285],[1150,195],[1320,185]],
           [[-40,470],[130,470],[250,545],[400,600],[560,610],[700,585],[820,560],[985,540],[1065,420],[1050,285],[1150,195],[1320,185]]],
    plots:[[271,130],[461,161],[545,307],[734,346],[144,410],[292,496],[418,540],[561,548],[858,503],[984,608],[998,427],[1109,307],[1084,159]],
    water:{type:'pond',x:160,y:288,rx:92,ry:50},
    waves:[
      [['gnaw',9,.9,0,0],['gnaw',7,1,3,1]],
      [['shield',4,2.4,0,0],['gnaw',12,.7,2,1]],
      [['skirm',8,1.2,0,1],['brute',3,2.8,2,0]],
      [['bat',10,.8,0,0],['shield',5,2.2,2,1],['gnaw',8,.7,8,0]],
      [['brute',5,2.2,0,0],['shaman',2,5,3,0],['gnaw',16,.55,2,1]],
      [['sapper',6,1.8,0,1],['shield',6,2,2,0],['skirm',6,1.2,8,0]],
      [['bat',8,.7,0,0],['bat',8,.7,1,1],['brute',6,2.2,3,1],['shaman',3,4,4,1]],
      [['shield',10,1.6,0,0],['shaman',3,4,5,0],['sapper',6,1.6,6,1],['gnaw',20,.45,8,1]],
      [['brute',8,1.8,0,0],['shield',6,1.8,2,1],['skirm',8,1,6,1],['bat',10,.7,10,0],['boss',1,0,18,0]]
    ]},
  {id:'frost',name:'Frostfang Pass',blurb:'The long road and the mountain shortcut join above the frozen lake.',theme:'frost',seed:37,gold:420,lives:20,hpMul:1.55,decorN:90,bossTint:'#8fb9d9',
    paths:[[[1320,160],[1130,160],[1010,235],[1015,370],[1120,465],[1085,585],[915,615],[775,540],[745,400],[630,300],[470,295],[385,395],[425,515],[330,590],[160,560],[-40,555]],
           [[700,-40],[705,90],[650,190],[630,300],[470,295],[385,395],[425,515],[330,590],[160,560],[-40,555]]],
    plots:[[1117,99],[1065,264],[988,435],[1186,497],[1015,547],[901,548],[706,541],[779,340],[642,83],[708,223],[490,354],[324,419],[456,584],[295,527]],
    water:{type:'pond',x:185,y:330,rx:105,ry:58,frozen:true},
    waves:[
      [['gnaw',12,.7,0,0],['skirm',4,1.5,4,1]],
      [['shield',6,1.8,0,0],['bat',8,.8,3,1]],
      [['brute',5,2.2,0,0],['sapper',5,1.8,4,1],['gnaw',10,.6,6,0]],
      [['shield',8,1.6,0,0],['shaman',3,3.5,2,0],['skirm',8,1.1,5,1]],
      [['bat',14,.6,0,1],['bat',8,.7,4,0],['brute',4,2.4,6,0]],
      [['sapper',8,1.3,0,0],['sapper',4,1.6,3,1],['shield',8,1.5,6,0],['shaman',2,5,8,0]],
      [['brute',10,1.6,0,0],['skirm',10,1,3,1],['gnaw',24,.4,6,0]],
      [['shield',12,1.3,0,0],['shaman',4,3.5,3,0],['bat',12,.6,6,1],['sapper',6,1.4,10,1]],
      [['brute',8,1.5,0,1],['brute',8,1.5,1,0],['shaman',4,3,4,0],['skirm',12,.9,6,1]],
      [['gnaw',26,.38,0,0],['shield',10,1.3,3,1],['bat',14,.55,8,0],['sapper',6,1.3,12,0],['boss',1,0,20,0],['brute',6,2,22,1]]
    ]}
];

/* tower branches, the stage-only tower */
TOWERS.bastion.alt={name:'Bulwark',up:'Holds 7, shrugs off 60% of every blow and mends itself once nothing has struck it for 3 seconds.',block:7,armor:.6,dmg:26,rate:.9,range:74,hp:1875};
TOWERS.roost.alt={name:'Volley Tower',up:'Looses four arrows at once, each at a different enemy.',dmg:22,rate:.8,range:235,hp:460};
TOWERS.kiln.alt={name:'Thunder Mortar',up:'Reaches a third farther and its blasts stun.',dmg:118,rate:2.6,range:275,splash:64,hp:650};
/* the Dawnwell mends 30 a second, a quarter more than the Winter Star */
TOWERS.well.alt={name:'Dawnwell',up:'Mends a quarter faster than the Winter Star and its bolts leap to six enemies.',dmg:34,rate:1.05,range:200,chain:6,slow:.36,heal:30,hp:375};
TOWERS.farm.alt={name:'Treasury',up:'Pays the same purse, doubled on every wave that follows one in which no tower was lost.',pay:80,rake:0,vault:1,hp:400};
TOWERS.gate.alt={name:'Bounty post',up:'Posts a price on every head: kills within 175 of the gate pay 60% more gold.',toll:2,hold:1,blood:0,bounty:.6,brange:175,hp:1};
/* a supply, not a build: planted on the road itself and gone after temp seconds */
TOWERS.stake={names:['Sellsword palisade'],role:'Holds the road for a little while',desc:'Sharpened stakes and four hired spears. It holds up to four enemies and fights back, but the sellswords leave after 25 seconds.',up:[''],cost:[0],hp:[650],armor:[.2],block:[4],range:[64],dmg:[14],rate:[1],top:[52],max:1,temp:25};
TOWERS.obelisk={names:['Sun obelisk'],role:'Burns the lead enemy with an unbroken beam',desc:'An old thing the desert left standing. Its beam ignores armor and magic resistance, reaches most of the valley and follows flyers. It stands back from the road, so only javelins trouble it.',up:[''],cost:[170],hp:[400],armor:[.2],block:[0],range:[255],dmg:[52],rate:[0],top:[98],max:1};
const HEROES={
  warden:{skill:{name:'Shield slam',text:'Stuns everything around her for 2.5 seconds and makes her untouchable for 6.',cd:30},short:'Aveline',name:'Dame Aveline',title:'Warden of the road',desc:'Plate, shield and a long blade. She holds two enemies by herself and shrugs off a quarter of every blow.',how:'Plug the gap in front of a thin tower, or step in when an Ironhold is about to fall. Everyone who squeezes past takes a swing at her.',names:['Dame Aveline'],armor:[.25],top:[64],hp:420,dmg:26,rate:.8,speed:105,respawn:14,block:2,range:0},
  mason:{skill:{name:'Raise the walls',text:'Every tower within 160 regains 35% of its health at once and is shielded for 3 seconds.',cd:32},dskill:{name:'Last rites',text:'Seals every grave and lays every body within 200 to rest. Towers within 160 are shielded for 3 seconds.',cd:32},short:'Hob',name:'Hob Stonewright',title:'Master mason',desc:'Short, broad, and never without his mallet. Stand him beside a tower and he mends it, 3% a second, as long as nobody is hitting him; when it is whole he walks to the next hurt tower near him. He holds one enemy and answers with the hammer.',how:'Keep him behind the Ironhold that takes the most. He puts a fire out the moment he reaches it, and his skill mends everything near him in one blow. In the long night he cannot mend: he digs fallen towers back out of their graves.',names:['Hob Stonewright'],armor:[.15],top:[62],hp:300,dmg:20,rate:1,speed:110,respawn:14,block:1,range:0,mend:.03},
  hunter:{skill:{name:'Arrow storm',text:'Looses ten heavy arrows at the ten enemies nearest the gate within his sight.',cd:28},short:'Corin',name:'Corin Ashlock',title:'Hunter of the high woods',desc:'A longbow that reaches flyers and never rests. Every fifth arrow is a heavy shot for triple damage. Quick on his feet and thin in a fight: he holds one enemy.',how:'Stand him behind an Ironhold where two roads are in reach, or near the gate to pick off Gloomwings. Keep him a few steps off the road.',names:['Corin Ashlock'],armor:[0],top:[64],hp:260,dmg:19,rate:.55,speed:135,respawn:12,block:1,range:195},
  witch:{skill:{name:'Firestorm',text:'Calls a meteor down on the lead enemy and leaves the ground burning for 6 seconds.',cd:34},short:'Maeve',name:'Maeve Cinderhand',title:'Emberwitch',desc:'Throws fire that bursts where it lands, burning everything near it and ignoring armor. Nobody stops to fight her.',how:'Park her beside your Ironhold, a few steps off the road: everything it holds stands in her fire.',names:['Maeve Cinderhand'],armor:[0],top:[78],hp:200,dmg:30,rate:1.5,speed:95,respawn:16,block:0,range:175,splash:50}
};
const HKEYS=['warden','mason','hunter','witch'];
const DIFFS=[
  {name:'Recruit',text:'Enemies have 25% less health and you start with 20% more gold. Two stars at most.',hp:.75,gold:1.2,dmg:.85,gems:.6,cap:2},
  {name:'Veteran',text:'The road as it was meant to be played.',hp:1,gold:1,dmg:1,gems:1,cap:3},
  {name:'Legend',text:'Enemies have 30% more health and hit towers 20% harder. Pays 60% more gems and crowns the trial.',hp:1.3,gold:.9,dmg:1.2,gems:1.6,cap:3}
];

/* replay rules, the favor tree, market goods */
const RULES={
  day:{name:'Clear day',lines:[],range:1,fix:1,spd:1,hp:1},
  night:{name:'Nightfall',lines:['Towers see 15% less far','Enemies are 15% tougher'],range:.85,fix:1,spd:1,hp:1.15},
  storm:{names:{vale:'Downpour',fen:'Mirefog',dunes:'Sandstorm',frost:'Blizzard',ash:'Ashfall'},lines:['Enemies march 15% faster','Repairs take twice as long'],range:1,fix:2,spd:1.15,hp:1}
};
const VIS=['day','night','storm'];
const ruleName=(r,theme)=>RULES[r].name||RULES[r].names[theme];
function trialMod(L,ti,vis){const tr=vis?{vis}:L.trials[ti],b=RULES[tr.vis];
  return{vis:tr.vis,name:tr.name||ruleName(tr.vis,L.theme),range:(tr.range||1)*b.range,fix:b.fix,spd:b.spd,hp:b.hp,ban:tr.ban||[],spells:tr.spells!==false,lives:tr.lives||L.lives,gold:tr.gold||0,bounty:tr.bounty||1,hero:!tr.nohero}}
function trialLines(L,ti){const tr=L.trials[ti],o=RULES[tr.vis].lines.slice();
  if(tr.range)o.push('Towers see a further '+Math.round((1-tr.range)*100)+'% less far');
  if(tr.ban)o.push('No '+tr.ban.map(k=>NM(TOWERS[k],0)+'s').join(' or '));
  if(tr.spells===false)o.push('No spells and no supplies');
  if(tr.lives)o.push(tr.lives===1?'One life only':'Only '+tr.lives+' lives');
  if(tr.nohero)o.push('No hero');
  if(tr.gold)o.push(tr.gold+' extra gold to start');
  if(tr.bounty)o.push('Kills pay '+Math.round((tr.bounty-1)*100)+'% more');
  if(!o.length)o.push('The road as it is, with no special rules');return o}
/* the favor tree: six banners. Each has one root favor, then forks into two named paths of two favors each; buying into a path seals the other for that branch.
   Ids: root x1; left path x2, x3; right path x4, x5. COST[tier] is the price in stars (6 a branch in all) */
const TREE=[
  {id:'b',name:'Ironhold',icon:'bastion',root:['Deep foundations',"Ironholds, and a Muster yard's men, have 15% more health."],paths:[
    {name:'Stone',creed:'Hold longer.',n:[['Wider gates','Every Ironhold holds one more enemy.'],['Lime mortar','Ironholds mend themselves 1% a second, even while under attack.']]},
    {name:'Iron',creed:'Hurt what it holds.',n:[['Spiked gate','Spikes from the first level, and they cut twice as deep.'],['Shieldwall',"Whoever stands at an Ironhold's gate hits it 25% softer."]]}]},
  {id:'r',name:'Roost',icon:'roost',root:['Bodkin points','Arrows deal 12% more damage.'],paths:[
    {name:'Hawk',creed:'See far. Burn what you see.',n:[['Tall timber','Roosts see 10% farther.'],['Pitch arrows','Arrows set their targets burning.']]},
    {name:'Volley',creed:'Loose faster. Slow them down.',n:[['Quick nock','Roosts reload 15% faster.'],['Hamstring','Every arrow slows its target by a quarter for a second.']]}]},
  {id:'k',name:'Kiln',icon:'kiln',root:['Double-packed kegs','Blasts, cracks and the Crusher deal 15% more damage.'],paths:[
    {name:'Thunder',creed:'Wider, and they stagger.',n:[['Heavy shot','Blasts are 15% wider.'],['Concussion','Blasts slow everything they hit.']]},
    {name:'Wildfire',creed:'Faster, and it burns.',n:[['Quick fuses','Kilns reload 15% faster.'],['Scorch','Every blast leaves the ground burning for 2 seconds.']]}]},
  {id:'w',name:'Moonwell',icon:'well',root:['Spring tide','Moonwells mend 30% faster.'],paths:[
    {name:'Dawn',creed:'Reach farther. Stand longer.',n:[['Long reach','Moonwells reach 12% farther.'],['Moonshield','Moonwells take half damage.']]},
    {name:'Winter',creed:'Colder, until they stop.',n:[['Deep cold','Bolts slow 10% more.'],['Hoarfrost','Every fourth bolt freezes its target for 0.7 seconds.']]}]},
  {id:'h',name:'Hero',icon:'hero',root:['Tempered mail','Your hero has 30% more health.'],paths:[
    {name:'Champion',creed:'Hit harder. Fall less.',n:[['Whetstone','Your hero hits 30% harder.'],['Second wind','Your hero holds one more enemy and returns twice as fast.']]},
    {name:'Captain',creed:'Lead the towers.',n:[['Rallying cry','Towers within 150 of your hero deal 10% more damage.'],['Quick study','The hero skill is ready 25% sooner.']]}]},
  {id:'s',name:'Council',icon:'sp0',root:['Clear skies','Starfall is ready 20% sooner.'],paths:[
    {name:'Stars',creed:'More of the sky.',n:[['Three stars','Starfall drops three stars, a little wider.'],['Starfield','Five stars, and the ground glows for 4 seconds, slowing everything on it by 40%.']]},
    {name:'Crown',creed:'Gold, and the oath.',n:[['Toll rights','Start every road with 80 more gold.'],['Guild oath',"Mason's oath shields towers 2 seconds longer and mends 70%."]]}]}
];
const COST=[0,1,2,3,2,3];
/* three supplies, three jobs: a cheap emergency blast, hired blockers that only stand on the road, and gold */
const GOODS=[
  {id:'oil',name:'Oil pot',what:'A clay pot of burning oil. A small blast where it lands, and the road burns there for 3 seconds. Cheap enough to throw at whatever is about to reach the gate.',price:10,aim:true,start:2},
  {id:'camp',name:'Sellswords',what:'Four hired spears behind a palisade, planted on the road itself. They hold up to four enemies and fight for 25 seconds, then take their pay and go.',price:35,aim:true},
  {id:'charter',name:"Merchant's charter",what:'For 25 seconds every kill pays double gold.',price:30}
];

LEVELS[0].trials=[{vis:'day'},{vis:'night'},{vis:'storm',ban:['kiln']},{vis:'day',name:"Archers' oath",ban:['bastion','kiln'],bounty:1.3}];
LEVELS[0].feature=['Wisp blooms and a beehive','Some of what grows beside this road is awake. Tap a wisp bloom when its light is whole, or the hive when the bees are out.'];
LEVELS[1].trials=[{vis:'day'},{vis:'night',lives:10},{vis:'storm',ban:['roost']},{vis:'day',name:'Dry season',spells:false,gold:120}];
LEVELS[1].feature=['Cactus blooms and the sandworm','Tap a cactus when it flowers. Something under the lower road heaves when it is hungry: tap the mound.'];
LEVELS[2].trials=[{vis:'day'},{vis:'night',ban:['kiln']},{vis:'storm',range:.9},{vis:'day',name:'Thin ice',lives:5,nohero:true}];
LEVELS[2].feature=['The avalanche bell and the snowman','Tap the bell on the mountain when it glints to bury the shortcut in snow. The snowman throws when he is holding a snowball.'];
LEVELS.push({id:'ash',name:'Ashen Caldera',blurb:'Two roads across the black glass, and the ground itself is on your side.',theme:'ash',seed:53,gold:480,lives:20,hpMul:1.9,decorN:70,bossTint:'#b0483a',
  paths:[[[900,-40],[900,110],[800,210],[640,230],[540,330],[570,450],[500,545],[360,560],[250,470],[220,360],[110,300],[-40,290]],
         [[1320,520],[1150,520],[1040,430],[900,430],[790,520],[650,570],[500,545],[360,560],[250,470],[220,360],[110,300],[-40,290]]],
  water:{type:'pond',x:1130,y:245,rx:98,ry:56,lava:true},
  trials:[{vis:'day'},{vis:'night'},{vis:'storm',ban:['well']},{vis:'night',name:'Last stand',lives:1,gold:250}],
  feature:['Lava vents','Three vents sit under the road. Tap one while it glows to make it erupt.'],
  waves:[
    [['gnaw',14,.6,0,0],['skirm',6,1.2,3,1]],
    [['brute',5,2,0,1],['bat',10,.7,2,0]],
    [['shield',8,1.5,0,0],['sapper',6,1.5,3,1],['shaman',2,4,6,0]],
    [['gnaw',24,.4,0,1],['brute',6,1.8,2,0]],
    [['bat',16,.5,0,0],['skirm',12,.9,2,1],['shaman',3,3,5,1]],
    [['shield',12,1.2,0,1],['brute',8,1.6,2,0],['sapper',6,1.3,8,0]],
    [['boss',1,0,4,0],['gnaw',20,.4,0,1],['bat',10,.6,6,1]],
    [['shaman',5,2.5,2,0],['shield',10,1.2,0,0],['brute',8,1.5,3,1]],
    [['sapper',10,1,0,0],['sapper',8,1.1,2,1],['skirm',14,.8,5,0],['bat',14,.5,8,1]],
    [['brute',12,1.3,0,0],['brute',10,1.4,1,1],['shaman',5,2.5,4,1],['shield',10,1.2,6,0]],
    [['gnaw',30,.33,0,0],['gnaw',30,.33,1,1],['bat',16,.5,6,0],['sapper',8,1.1,10,1]],
    [['boss',1,0,6,0],['boss',1,0,14,1],['brute',10,1.4,0,0],['shield',12,1.1,2,1],['shaman',4,3,8,0],['bat',18,.5,10,1]]
  ]});

/* stretches of road that change speed [road, from, to, kind], and holes enemies climb out of [road, where] (fractions of the road) */
LEVELS[1].zones=[[0,.22,.38,'sand']];
LEVELS[2].zones=[[0,.14,.28,'ice']];LEVELS[2].burrows=[[0,.5]];
LEVELS[2].waves[3].push(['gnaw',8,.5,8,0,0]);LEVELS[2].waves[6].push(['brute',3,1.5,10,0,0]);LEVELS[2].waves[9].push(['sapper',4,1.2,16,0,0]);
LEVELS[3].burrows=[[0,.44]];
LEVELS[3].waves[2].push(['gnaw',10,.4,7,0,0]);LEVELS[3].waves[5].push(['brute',4,1.4,9,0,0]);LEVELS[3].waves[8].push(['shield',6,1,10,0,0]);LEVELS[3].waves[10].push(['brute',5,1.2,12,0,0]);
LEVELS.splice(1,0,{id:'fen',name:'Blackmire Fork',blurb:'One road in, two gates out. The mire decides who is slow.',theme:'fen',seed:71,gold:380,lives:20,hpMul:1.12,decorN:84,bossTint:'#5f8f6a',
  paths:[[[-40,360],[150,360],[300,330],[430,360],[540,280],[680,190],[840,180],[960,260],[1100,230],[1320,180]],
         [[-40,360],[150,360],[300,330],[430,360],[540,450],[660,540],[820,560],[950,480],[1100,520],[1320,560]]],
  water:{type:'pond',x:760,y:372,rx:112,ry:54,murk:true},
  trials:[{vis:'day'},{vis:'night',ban:['kiln']},{vis:'storm'},{vis:'day',name:'One gate short',lives:8,gold:100}],
  feature:['The toad and the bog gas','A toad sleeps by the pond. Tap it when its eyes are open and it eats what it can reach. Tap the mud on the low road when it bubbles.'],
  zones:[[1,.47,.63,'mud']],burrows:[[0,.6]],
  waves:[
    [['gnaw',10,.9,0,0]],
    [['gnaw',8,.8,0,1],['gnaw',6,.9,3,0]],
    [['brute',3,2.6,0,1],['skirm',6,1.3,2,0]],
    [['bat',8,.9,0,0],['gnaw',12,.6,2,1],['gnaw',6,.5,9,0,0]],
    [['shield',4,2.2,0,0],['brute',4,2.4,2,1]],
    [['sapper',5,1.8,0,1],['skirm',8,1.1,2,0],['gnaw',8,.5,10,0,0]],
    [['brute',6,2,0,0],['bat',10,.7,3,1],['shield',5,1.8,5,1]],
    [['gnaw',20,.45,0,-1],['sapper',6,1.5,5,-1],['brute',4,1.6,12,0,0]],
    [['brute',6,1.8,0,-1],['shield',6,1.6,3,-1],['bat',10,.7,8,-1],['boss',1,0,16,1]]
  ]});
const ZONE={mud:{mul:.6,name:'Deep mud'},sand:{mul:.6,name:'Quicksand'},ice:{mul:1.4,name:'Black ice'}};

/* one tower per road that exists nowhere else, built on that road's golden site */
TOWERS.hide={names:["Hunter's hide"],role:'One heavy bolt at the lead enemy, from very far away',desc:'A poacher in a blind who never misses. Slow to reload, but the bolt reaches flyers and hits like a keg.',up:[''],cost:[110],hp:[275],armor:[0],block:[0],range:[300],dmg:[75],rate:[3],top:[72],max:1,only:'Greenwood Vale'};
TOWERS.lantern={names:['Mire lantern'],role:'Slows and sickens everything in its light',desc:'Marsh gas in a cage. Anything inside its glow walks 35% slower and loses health every second, armor or not. It does not shoot.',up:[''],cost:[120],hp:[300],armor:[0],block:[0],range:[150],dmg:[8],rate:[.5],top:[70],max:1,only:'Blackmire Fork'};
TOWERS.spire={names:['Rime spire'],role:'Freezes the lead enemy and those beside it',desc:'A shard of the glacier. Every few seconds it freezes whoever is closest to the gate, and anything standing next to them.',up:[''],cost:[150],hp:[350],armor:[.1],block:[0],range:[195],dmg:[40],rate:[4],top:[84],max:1,only:'Frostfang Pass'};
TOWERS.font={names:['Magma font'],role:'Lobs molten rock that keeps burning',desc:'A basalt bowl over a vent. Each glob bursts on the road and leaves it burning. It cannot aim at flyers.',up:[''],cost:[180],hp:[425],armor:[.2],block:[0],range:[205],dmg:[70],rate:[4.2],splash:[60],top:[48],max:1,only:'Ashen Caldera'};
TOWERS.obelisk.only='Cinder Dunes';
const SPECIALS=['hide','lantern','obelisk','spire','font'];
const LV=id=>LEVELS.find(l=>l.id===id);
/* Torchbearers come down the road from Cinder Dunes on */
LV('dunes').waves[3].push(['torch',3,2,4,1]);LV('dunes').waves[5].push(['torch',4,1.8,6,0]);LV('dunes').waves[7].push(['torch',5,1.6,8,1]);
LV('frost').waves[4].push(['torch',3,2,5,0]);LV('frost').waves[6].push(['torch',5,1.6,8,1]);LV('frost').waves[8].push(['torch',6,1.5,10,0]);
LV('ash').waves[1].push(['torch',3,2,5,0]);LV('ash').waves[4].push(['torch',5,1.5,8,0]);LV('ash').waves[7].push(['torch',6,1.4,6,1]);LV('ash').waves[10].push(['torch',8,1.2,14,0]);
LV('vale').special=[430,165,'hide'];LV('fen').special=[560,366,'lantern'];LV('dunes').special=[880,395,'obelisk'];LV('frost').special=[885,318,'spire'];LV('ash').special=[705,395,'font'];
