/* ================= the long night: the dead campaign =================
   Its numbers, its waves and its three rules: the fallen get up, a lost tower becomes a grave, every third wave is a blood moon.
   Also Gorrath, the last boss, and the few things the living campaign lets slip before any of it happens.
   The rules run only while G.dead is true (a battle in the hollowed world, the sandbox's dead world included). */
const RISE_T=2.6,GRAVE_N=4;

/* ----- the dead, with numbers of their own ----- */
Object.assign(ZENEMIES.gnaw,{trait:'What is left of a Gnawling. Kill it and it gets up again a few seconds later, weaker. What fire kills stays down.',hp:54,spd:42,rise:.4});
Object.assign(ZENEMIES.skirm,{trait:'Spits bile at any tower in reach, even while walking. Gets up once after it falls, unless it burned.',range:160,rise:.4});
Object.assign(ZENEMIES.torch,{trait:'Carries its own funeral fire in a skull and throws it at your towers. Gets up once after it falls, unless it burned.',range:160,rise:.4});
Object.assign(ZENEMIES.brute,{trait:'Swollen and split down the middle. When it dies it bursts and hurts every tower close by. Burn it, or kill it before it reaches your walls.',hp:360,spd:25,burst:42});
Object.assign(ZENEMIES.shield,{trait:'Carries its own coffin. Arrows and skulls barely dent the lid, and when the bearer falls, whoever is inside climbs out. Fire takes them both.',drop:'gnaw'});
Object.assign(ZENEMIES.shaman,{trait:'It does not heal. Every few seconds it calls two Shamblers out of the ground and wakes every body lying near it. Shrugs off magic.',hp:165,heal:0,call:2});
Object.assign(ZENEMIES.boss,{trait:'You killed it once already. It will fall, lie still, and get up one more time at a third of its strength, whatever you kill it with.',hp:2500,rise:.35,riseAny:true});
ZENEMIES.gorrath={name:'Gorrath',trait:'What is left of the Warlord who kept the door, and what is wearing him. He pulls Shamblers out of the road as he walks. At half health he calls every grave, every burrow and every body on the road at once.',
  hp:6800,spd:15,dmg:92,rate:1.6,gold:600,armor:.3,mres:.3,lives:99,h:92*ES,r:27*ES,sc:1.25,boss:true,king:true,toll:40};
const DBEAT={gnaw:'Burn them. A Corpse Kiln, burning arrows, Starfall or a lava vent leaves nothing to get up. Anything else has to kill each one twice.',
  brute:'It bursts where it dies, so do not let it die at your Bonehold. Shoot it on the approach, or burn it: a burned Bloat does not burst.',
  shield:'Bloodwell bolts ignore the lid. Whoever is inside climbs out when the bearer falls, unless fire took them both.',
  skirm:'They hurt towers from range, Bloodwells included, and they get up once. Catch them in a Kiln blast and they stay down.',
  torch:'Nothing mends in the long night, so a burning tower is a dying one. Shoot them before they throw; a Bloodwell in reach is the only thing that puts the fire out.',
  bat:'Only Gallows Roosts and Bloodwells can touch it, and nothing can hold it. It is the one thing here that never gets up.',
  sapper:'Towers aim at Screamers first. Give them range and time: a Gallows Roost ahead of your Bonehold usually drops it before it arrives.',
  shaman:'Kill it first. Each one pulls six Shamblers out of the ground before it is done, and wakes every body near it. Arrows and skulls work better than Bloodwell bolts.',
  boss:'You have to kill it twice, and fire will not stop it getting up. Hold it at your strongest Bonehold and keep Starfall for the second time.',
  gorrath:'Hold him at a Bonehold with a Bloodwell behind it. Before he reaches half health, seal your graves and burn the bodies on the road: everything he calls comes at once.'};
const NRULES=[
  {id:'rise',name:'The fallen get up',short:'Shamblers and Spitters rise once, a few seconds after they fall, with 40% of their health. What fire kills stays down.',
    long:['Nothing on the dead road stays dead by itself. A Shambler or a Spitter that falls lies still for a few seconds, a ring closes around the body, and then it gets up and walks on with 40% of its health. It can only do this once.','Fire is the answer. Whatever is killed by a Corpse Kiln, a Blood font, the Black obelisk, burning arrows, Maeve, Starfall, an Oil pot or a lava vent is ash, and ash does not get up. Fire also clears bodies already lying on the road: drop Starfall on a heap of them before the rings close.','A Hollow Warlord gets up once whatever killed it. A Coffin-bearer lets out the Shambler it was carrying. A Gravecaller wakes every body near it at once.'],
    beat:'Put a Kiln where the killing happens, usually just past your first Bonehold. In the Quartermaster, Pitch arrows makes every Roost a fire tower.'},
  {id:'grave',name:'Graves',short:'A lost tower leaves a grave that sends up to four Shamblers. Build on the site again to seal it.',
    long:['When a tower falls on the dead road, whoever was inside does not stay there. The site becomes a grave, and every few seconds a Shambler climbs out of it, up to four.','Building any tower on the site seals the grave at once. The red lights over it show how many are still inside.'],
    beat:'Keep a little gold back. Rebuilding the lost tower is nearly always cheaper than fighting what comes out of it.'},
  {id:'moon',name:'Blood moon',short:'Every third wave. The dead walk a fifth faster and the fallen get up twice as fast.',
    long:['Every third wave on the dead road is fought under a blood moon. While it is up, everything walks 20% faster, bodies get up in half the time, and graves empty quicker.','The moon sets when the wave is cleared. The next-wave box warns you when one is coming.'],
    beat:'Do not send a blood moon wave early unless the road is empty. Have Starfall and the Mason\'s oath ready before it rises.'},
  {id:'fire',name:'Fire',short:'What burns stays down.',
    long:['Fire is the one thing the dead do not come back from. A body that burns leaves ash, a Bloat that burns does not burst, and a Coffin-bearer that burns takes its passenger with it.','These burn: Corpse Kilns at every level, the Blood font, the Black obelisk, Maeve Cinderhand, Starfall, Oil pots, lava vents, burning ground, and arrows once you have Pitch arrows.','These do not: Boneholds, Gallows Roosts without Pitch arrows, Bloodwells, the Corpse lantern, the Bone spire and the Butcher\'s blind.'],
    beat:'Fire cannot reach flyers from a Kiln, and it will not stop a Hollow Warlord getting up. Everything else on the road is afraid of it.'}];
/* the dead road's trials, two a road: 0 the long night, 1 the red vigil, every wave under a blood moon
   (opens once the long night is won on that road; its stars are Save.data.dstars2) */
const nightMod=(L,ti)=>ti===1?{vis:'day',name:'The red vigil',line:'Every wave under a blood moon',moonAll:true,range:1,fix:1,spd:1,hp:1,ban:[],spells:true,lives:L.lives,gold:60,bounty:1,hero:true}
  :{vis:'day',name:'The long night',range:1,fix:1,spd:1,hp:1,ban:[],spells:true,lives:L.lives,gold:0,bounty:1,hero:true};

/* ----- the dead road's own waves: [type, count, gap, delay, road, burrow?]. Every third one is fought under a blood moon ----- */
LV('vale').dwaves=[
  [['gnaw',7,1.2,0,0]],
  [['gnaw',9,.9,0,0],['skirm',2,2,6,0]],
  [['gnaw',8,.9,0,0],['brute',2,3.5,5,0]],
  [['shield',3,2.6,0,0],['gnaw',8,.8,5,0]],
  [['skirm',6,1.4,0,0],['brute',3,2.8,3,0],['gnaw',8,.7,8,0]],
  [['bat',8,1,0,0],['shield',4,2.2,2,0],['shaman',1,0,7,0]],
  [['sapper',4,2.2,0,0],['brute',4,2.5,3,0],['gnaw',12,.6,6,0],['shaman',1,0,10,0]],
  [['gnaw',14,.55,0,0],['shield',4,2,3,0],['bat',7,.9,8,0],['shaman',2,5,10,0],['boss',1,0,20,0]]];
LV('fen').dwaves=[
  [['gnaw',9,1,0,0]],
  [['gnaw',7,.9,0,1],['gnaw',5,1,3,0],['skirm',2,2,7,1]],
  [['brute',2,3,0,1],['skirm',5,1.4,2,0],['gnaw',5,.6,9,0,0]],
  [['bat',7,.9,0,0],['gnaw',10,.7,2,1],['shield',2,2.6,8,0]],
  [['shield',4,2.2,0,0],['brute',3,2.6,2,1],['shaman',1,0,8,1]],
  [['sapper',4,1.9,0,1],['skirm',7,1.2,2,0],['gnaw',8,.5,10,0,0]],
  [['brute',5,2.2,0,0],['bat',8,.8,3,1],['shield',4,2,5,1],['shaman',1,0,9,0]],
  [['gnaw',16,.5,0,-1],['sapper',5,1.6,5,-1],['brute',3,1.8,12,0,0],['shaman',2,5,8,-1]],
  [['brute',5,2,0,-1],['shield',5,1.8,3,-1],['bat',8,.8,8,-1],['gnaw',8,.5,14,0,0],['boss',1,0,16,1]]];
LV('dunes').dwaves=[
  [['gnaw',8,1,0,0],['gnaw',6,1.1,3,1]],
  [['shield',3,2.6,0,0],['gnaw',10,.8,2,1]],
  [['skirm',7,1.3,0,1],['brute',3,2.8,2,0]],
  [['bat',9,.9,0,0],['shield',4,2.3,2,1],['gnaw',7,.7,8,0]],
  [['brute',4,2.3,0,0],['shaman',2,5,3,0],['gnaw',12,.6,2,1]],
  [['sapper',5,1.9,0,1],['shield',5,2.1,2,0],['skirm',6,1.2,8,0]],
  [['bat',7,.8,0,0],['bat',7,.8,1,1],['brute',5,2.3,3,1],['shaman',2,4,4,1]],
  [['shield',8,1.7,0,0],['shaman',2,4,5,0],['sapper',5,1.7,6,1],['gnaw',15,.5,8,1]],
  [['brute',6,1.9,0,0],['shield',5,1.9,2,1],['skirm',7,1.1,6,1],['bat',8,.8,10,0],['boss',1,0,18,0]]];
LV('frost').dwaves=[
  [['gnaw',10,.8,0,0],['skirm',4,1.5,4,1]],
  [['shield',6,1.9,0,0],['bat',8,.9,3,1]],
  [['brute',5,2.3,0,0],['sapper',5,1.9,4,1],['gnaw',10,.7,6,0]],
  [['shield',7,1.7,0,0],['shaman',2,4,2,0],['skirm',8,1.2,5,1],['gnaw',8,.6,8,0,0]],
  [['bat',13,.65,0,1],['bat',8,.8,4,0],['brute',5,2.4,6,0]],
  [['sapper',7,1.4,0,0],['sapper',4,1.7,3,1],['shield',7,1.6,6,0],['shaman',3,4,8,0]],
  [['brute',8,1.7,0,0],['skirm',9,1.1,3,1],['gnaw',22,.42,6,0],['brute',3,1.6,10,0,0]],
  [['shield',10,1.4,0,0],['shaman',3,3.5,3,0],['bat',12,.62,6,1],['sapper',6,1.5,10,1]],
  [['brute',7,1.6,0,1],['brute',7,1.6,1,0],['shaman',3,3,4,0],['skirm',10,1,6,1]],
  [['gnaw',24,.4,0,0],['shield',9,1.4,3,1],['bat',12,.6,8,0],['sapper',6,1.4,12,0],['boss',1,0,20,0],['brute',6,2,22,1],['sapper',4,1.3,16,0,0]]];
LV('ash').dwaves=[
  [['gnaw',12,.65,0,0],['skirm',5,1.3,3,1]],
  [['brute',4,2.1,0,1],['bat',9,.75,2,0]],
  [['shield',6,1.6,0,0],['sapper',5,1.6,3,1],['shaman',1,0,6,0],['gnaw',8,.45,7,0,0]],
  [['gnaw',20,.45,0,1],['brute',5,1.9,2,0]],
  [['bat',13,.55,0,0],['skirm',10,1,2,1],['shaman',2,3,5,1]],
  [['shield',8,1.3,0,1],['brute',5,1.7,2,0],['sapper',5,1.4,8,0],['brute',3,1.5,9,0,0]],
  [['boss',1,0,4,0],['gnaw',16,.45,0,1],['bat',8,.65,6,1]],
  [['shaman',3,3,2,0],['shield',8,1.3,0,0],['brute',6,1.6,3,1]],
  [['sapper',8,1.1,0,0],['sapper',6,1.2,2,1],['skirm',11,.9,5,0],['bat',11,.55,8,1],['shield',4,1.1,10,0,0]],
  [['brute',7,1.5,0,0],['brute',6,1.6,1,1],['shaman',2,4,4,1],['shield',7,1.4,6,0]],
  [['gnaw',22,.38,0,0],['gnaw',22,.38,1,1],['bat',10,.6,6,0],['sapper',5,1.2,10,1],['shaman',2,5,12,1],['brute',3,1.4,12,0,0]],
  [['gorrath',1,0,8,0],['brute',8,1.5,0,0],['shield',9,1.2,2,1],['shaman',2,4,8,1],['bat',14,.55,10,1],['gnaw',14,.5,16,1]]];

/* something comes up out of the ground at a point on a road. hpf: share of its health; x,y: where it actually is (it walks back onto the road from there) */
function raise(type,path,d,off,hpf,x,y){const e=mkEnemy(type,path,clamp(d,8,path.len-LEAK-8),off,hpf);e.risen=true;e.riseT=e.riseMax=e.def.boss?1.8:1.1;e.age=1;place(e);
  if(x!=null){e.ex=x-e.bx;e.ey=y-e.by;e.walkIn=Math.hypot(e.ex,e.ey)>6;place(e)}G.enemies.push(e);return e}
/* a line said out loud over the battlefield */
function say(x,y,s,life){fx({k:'say',x:clamp(x,230,FW-230),y:Math.max(170,y),s,life})}
function drawSay(c){for(const f of G.fx){if(f.k!=='say')continue;const age=f.max-f.life,a=Math.max(0,Math.min(1,age*2.5,f.life*1.6)),y=f.y-age*5;c.save();c.globalAlpha=a;c.font='600 30px "Grenze Gotisch",Georgia,"Noto Serif SC","Songti SC","Microsoft YaHei",serif';c.textAlign='center';
    const w=c.measureText(f.s).width+48;rr(c,f.x-w/2,y-33,w,48,12);c.fillStyle='rgba(12,6,10,.9)';c.fill();c.strokeStyle=G.dead?'#b8b09a':'#a3761c';c.lineWidth=2;c.stroke();
    poly(c,[f.x-10,y+14.5,f.x+10,y+14.5,f.x,y+28]);c.fillStyle='rgba(12,6,10,.9)';c.fill();c.fillStyle='#f7edd3';c.fillText(f.s.slice(0,Math.ceil(age*24)),f.x,y+1);c.restore()}}
/* the living campaign's last enemy has something to say before the win screen. The win waits for it (see updWaves) */
function lastWords(e){if(G.sandbox||G.demo||Save.data.dead||G.li!==LEVELS.length-1||G.wave!==G.waves.length-1)return;
  if(G.enemies.some(o=>o!==e&&!o.dead&&o.def.boss)||G.spawns.some(s=>s.type==='boss'))return;
  say(e.x,aimY(e)-34,'Fool… we were the wall.',3.6);G.lastWords=G.time;SFX.drone(3)}

const Night={
  reset(){G.corpses=[];G.moon=false;G.moonA=0;G.king=null;G.lastWords=-99;G.sbMoon=false},
  isMoon:i=>G.dead&&!G.demo&&(G.sandbox?!!G.sbMoon:!!(G.mod&&G.mod.moonAll)||(i+1)%3===0),
  charred:e=>e.burnT>0||G.time-(e.charT==null?-9:e.charT)<.3,
  tell(k){if(G.demo||G.sandbox||G.told[k])return;G.told[k]=1;const T=NTELL[k];UI.toast(T[0](),T[1],T[2],'The long night')},
  onRoad(x,y){let best=null,bd=1e12;for(const p of G.L.P){const a=p.pts;for(let i=6;i<a.length-16;i+=3){const d=d2(a[i][0],a[i][1],x,y);if(d<bd){bd=d;best={path:p,d:i*STEP}}}}return best},
  /* called for every kill in the hollowed world. True means: leave no body on the ground (it will be needed again, or there is nothing left of it) */
  death(e,reward){const D=e.def;if(!reward)return false;if(D.king){this.kingFalls(e);return false}if(D.fly)return false;
    const fire=this.charred(e);
    if(D.rise&&!e.risen&&(D.riseAny||!fire)){this.corpse(e,e.type,D.rise,D.boss?3.6:RISE_T);this.tell('rise');return true}
    if(fire){this.ash(e);return true}
    if(D.burst){this.burst(e);return true}
    if(D.drop&&!e.risen)this.corpse(e,D.drop,1,1.2,true);
    return false},
  corpse(e,type,hpf,T,coffin){G.corpses.push({type,src:e.type,path:e.path,d:e.d,off:e.off,x:e.x,y:e.y,face:e.face,t:0,T,hpf,coffin:!!coffin,boss:!!e.def.boss,ph:rand(TAU),rot:e.face*rand(1.3,1.75),tint:e.tint})},
  rise(o){const e=raise(o.type,o.path,o.d,o.off,o.hpf,o.x,o.y);e.face=o.face;SFX.rise();
    for(let i=0;i<7;i++)part(o.x+rand(-10,10),o.y+rand(-4,4),rand(-60,60),rand(-150,-50),rand(.4,.8),rand(3,6),pick(['#2b2228','#3a2c22','#5a0c10']),'chunk');
    if(o.coffin)for(let i=0;i<4;i++)part(o.x+rand(-6,6),o.y-rand(2,10),rand(-90,90),rand(-200,-90),rand(.5,.9),rand(5,8),'#4a3424','chunk');
    if(o.boss&&!G.demo){G.shake=Math.max(G.shake,.6);SFX.horn();if(!G.sandbox)UI.banner(e.def.name,'It gets up')}},
  ash(e){Gore.ash(e.x,e.y+2,e.def.r*1.25);for(let i=0;i<6;i++)part(e.x+rand(-7,7),e.y-rand(2,e.def.h*.7),rand(-14,14),rand(-70,-30),rand(.35,.7),rand(3,6),pick(['#ffb347','#ff7a2e','#ffe08a']),'dot');
    for(let i=0;i<2;i++)part(e.x+rand(-6,6),e.y-rand(4,16),rand(-10,10),rand(-34,-16),rand(.7,1.2),rand(6,10),'rgba(40,34,40,.6)','smoke')},
  /* fire reaching bodies that have not got up yet */
  burn(x,y,r,quiet){const cs=G.corpses;let n=0;for(let i=cs.length-1;i>=0;i--){const o=cs[i];if(o.boss||d2(o.x,o.y,x,y)>r*r)continue;cs.splice(i,1);n++;Gore.ash(o.x,o.y+2,12);
      for(let j=0;j<5;j++)part(o.x+rand(-8,8),o.y-rand(0,10),rand(-14,14),rand(-70,-30),rand(.35,.7),rand(3,6),pick(['#ffb347','#ff7a2e','#ffe08a']),'dot')}
    if(n&&!quiet)text(n>1?n+' burned':'Burned',x,y-26,'#ffb347',15);return n},
  burst(e){const r=80,dm=e.def.burst*(1+.05*Math.max(0,G.wave)),y=aimY(e);SFX.splat();SFX.squelch();G.shake=Math.max(G.shake,.28);
    fx({k:'ring',x:e.x,y:e.y,r0:14,r1:r,life:.45,col:'170,230,70',lw:6});
    for(let i=0;i<14;i++){const a=rand(TAU),s=rand(60,210);part(e.x,y,Math.cos(a)*s,Math.sin(a)*s*.7-60,rand(.3,.6),rand(3,6),pick(['#b9e04a','#8fb53a','#d8f07a']),'dot')}
    for(let i=0;i<7;i++)Gore.chunk(e.x+rand(-8,8),y+rand(-10,6),e.y+rand(-14,18),i%3?'gib':'bone',rand(3,5.5));
    for(let i=0;i<5;i++)Gore.bile(e.x+rand(-40,40),e.y+rand(-16,18),rand(6,13));
    for(const t of G.towers.slice())if(d2(t.x,t.y,e.x,e.y)<r*r)hurtTower(t,dm,null,'sap');for(const h of heroesLive())if(d2(h.x,h.y,e.x,e.y)<r*r)hurtTower(h,dm*.6,null);this.tell('burst')},
  /* a Gravecaller's turn: wake the bodies near it, and pull new ones out of the road behind it */
  call(e,dt){e.healT-=dt;if(e.healT>0)return;e.healT=6.5;let n=0;
    for(const o of G.corpses)if(!o.boss&&o.t<o.T-.3&&d2(o.x,o.y,e.x,e.y)<130*130){o.t=o.T-.3;n++}
    e.called=e.called||0;for(let i=0;i<e.def.call&&e.called<6&&G.enemies.length<170;i++){raise('gnaw',e.path,e.d-18-i*14+rand(-4,4),rand(-13,13),1);e.called++;n++}
    if(n){e.atkT=.5;fx({k:'ring',x:e.x,y:e.y,r0:8,r1:130,life:.6,col:'255,50,40',lw:3});SFX.rise();SFX.groan()}},
  grave(t){if(G.demo)return;t.plot.grave={n:GRAVE_N,t:4.5,rush:0,ph:rand(TAU),type:t.type};this.tell('grave')},
  update(dt){
    if(G.demo)G.moon=G.time%52>36;
    G.moonA+=((G.moon?1:0)-G.moonA)*Math.min(1,dt*.8);
    const cs=G.corpses,sp=G.moon?2:1;for(let i=cs.length-1;i>=0;i--){const o=cs[i];o.t+=dt*sp;if(o.t>=o.T){cs.splice(i,1);this.rise(o)}}
    if(G.endT==null&&!G.over&&(G.wave>=0||G.sandbox))for(const p of G.plots){const g=p.grave;if(!g||p.tower||g.n<=0)continue;g.t-=dt*(G.moon?1.6:1);if(g.t>0)continue;
      g.t=g.rush>0?.8:5;if(g.rush>0)g.rush--;g.n--;const a=p.anchors[0]||this.onRoad(p.x,p.y);raise('gnaw',a.path,a.d,rand(-10,10),1,p.x+rand(-4,4),p.y+4);SFX.rise();
      for(let i=0;i<6;i++)part(p.x+rand(-10,10),p.y+rand(-4,4),rand(-60,60),rand(-150,-50),rand(.4,.8),rand(3,6),pick(['#2b2228','#3a2c22','#5a0c10']),'chunk')}
    if(G.moon&&!G.sandbox&&!G.demo&&!G.spawning&&!G.spawns.length&&!G.enemies.some(e=>!e.out)&&!cs.length&&G.wave<G.waves.length-1)G.moon=false;
    const k=G.king;if(k){if(k.dead)G.king=null;else{if(!k.called&&k.hp<k.maxHp*.5){k.called=1;this.kingCall(k)}
      k.sumT=(k.sumT==null?7:k.sumT)-dt;if(k.sumT<=0&&!(k.roarT>0)&&!(k.riseT>0)&&k.stunT<=0){k.sumT=9;k.atkT=.5;SFX.rise();fx({k:'ring',x:k.x,y:k.y,r0:10,r1:90,life:.5,col:'255,50,40',lw:4});for(let i=0;i<3;i++)raise('gnaw',k.path,k.d-28-i*16,rand(-13,13),1)}}}},
  /* half health: every grave, every burrow, every body on the road, and the road itself */
  kingCall(k){const L=G.L;k.roarT=2.4;k.atkT=.5;G.shake=1;G.moon=true;SFX.horn();SFX.scream();SFX.thunder();if(!G.demo)UI.banner('Gorrath calls','Every grave on the road answers');
    fx({k:'ring',x:k.x,y:k.y,r0:20,r1:520,life:1.1,col:'255,40,30',lw:12});fx({k:'ring',x:k.x,y:k.y,r0:10,r1:300,life:.8,col:'255,200,190',lw:5});
    for(const o of G.corpses)o.t=Math.max(o.t,o.T-rand(.2,1.1));
    for(const p of G.plots){const g=p.grave;if(g&&!p.tower){g.n=Math.max(g.n,3);g.rush=g.n;g.t=rand(.3,1.4)}}
    L.caves.forEach((cv_,i)=>{for(let j=0;j<5;j++)G.spawns.push({t:G.waveT+.8+j*.55,type:'gnaw',p:cv_.path,b:i});G.spawns.push({t:G.waveT+4,type:'brute',p:cv_.path,b:i})});G.spawns.sort((a,b)=>a.t-b.t);
    for(let j=0;j<8;j++){const e=raise('gnaw',k.path,rand(50,Math.max(70,k.d-50)),rand(-13,13),1);e.riseT=e.riseMax=1.1+j*.3}},
  /* he goes down, and everything he was holding up goes down with him */
  kingFalls(e){G.king=null;G.spawns.length=0;G.corpses.length=0;G.moon=false;G.lastWords=G.time;for(const p of G.plots)if(p.grave)p.grave.n=0;
    G.shake=1;SFX.thunder();SFX.toll();fx({k:'ring',x:e.x,y:e.y,r0:20,r1:700,life:1.4,col:'255,236,190',lw:14});fx({k:'ring',x:e.x,y:e.y,r0:10,r1:420,life:1,col:'255,255,255',lw:5});
    for(const o of G.enemies.slice())if(o!==e&&!o.dead)kill(o,false);
    say(e.x,aimY(e)-46,'Shut it… behind me.',4);if(!G.demo&&!G.sandbox)UI.banner('Gorrath falls','And everything he called falls with him')},
  /* the bodies that are going to get up, on the ground under everything that still stands */
  ground(c,t){for(const o of G.corpses){const ap=o.showAt?clamp((G.time-o.showAt)/.15,0,1):1;if(ap<=0)continue;const D=ZENEMIES[o.src],u=o.t/o.T,soon=clamp(1-(o.T-o.t)/.9,0,1),R=D.r+9;c.save();c.globalAlpha=ap;c.translate(o.x,o.y);
      c.lineCap='round';c.strokeStyle='rgba(20,3,8,.7)';c.lineWidth=4.4;c.beginPath();c.ellipse(0,2,R,R*.45,0,0,TAU);c.stroke();
      c.strokeStyle=`rgb(255,${70-60*u|0},${50-40*u|0})`;c.lineWidth=2.4;c.beginPath();c.ellipse(0,2,R,R*.45,0,-Math.PI/2,-Math.PI/2+TAU*u);c.stroke();
      c.translate(Math.sin(t*41+o.ph)*soon*1.8,0);
      if(o.coffin){c.rotate(.55*o.face+Math.sin(t*33+o.ph)*soon*.12);poly(c,[-7,-15,7,-15,11,-6,6,15,-6,15,-11,-6]);fs(c,'#4a3424',OUT,1.6);poly(c,[1,-15,7,-15,11,-6,6,15,1,15]);c.fillStyle='rgba(0,0,0,.22)';c.fill();line(c,0,-10,0,6,BONE2,2);line(c,-5,-5,5,-5,BONE2,2)}
      else{c.translate(0,3);c.rotate(o.rot+Math.sin(t*8+o.ph)*.03*(1+soon*4));const s=ES*.9*(D.sc||1);c.scale(s,s);c.globalAlpha=.92*ap;NOGLOW=true;try{ZOMBIE_ART[o.src](c,o.ph,soon*.5,t,o)}finally{NOGLOW=false}}
      c.restore()}},
  /* the blood moon: it hangs over the top edge of the field, and the whole road goes red under it. a = how far up it is */
  sky(c,t,a){c.fillStyle=`rgba(150,6,14,${.15*a})`;c.fillRect(VB.x,VB.y,VB.w,VB.h);const mx=VB.x+40+(VB.w-80)*.7,my=VB.y+40+lerp(-170,-8,ease.out(a));
    if(!REDUCED){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const g=1.05+i*.26+Math.sin(t*.25+i)*.06,l=860;c.beginPath();c.moveTo(mx,my);c.lineTo(mx+Math.cos(g-.07)*l,my+Math.sin(g-.07)*l);c.lineTo(mx+Math.cos(g+.07)*l,my+Math.sin(g+.07)*l);c.closePath();c.fillStyle=`rgba(255,40,30,${.04*a})`;c.fill()}c.restore()}
    moonDisc(c,mx,my,104,t,a)},
  /* Gorrath's health, across the top */
  hud(c,t){const k=G.king;if(!k||k.dead)return;const f=clamp(k.hp/k.maxHp,0,1),w=460,x=VW/2-w/2+22,y=122;c.save();c.setTransform(World.k,0,0,World.k,0,0);
    rr(c,x-56,y-19,w+70,42,10);c.fillStyle='rgba(14,4,6,.86)';c.fill();c.strokeStyle='#6e0a0e';c.lineWidth=2;c.stroke();drawSkull(c,x-30,y+2,1.3);
    c.font='800 22px "Grenze Gotisch",Georgia,"Noto Serif SC","Songti SC","Microsoft YaHei",serif';c.textAlign='left';c.fillStyle=BONE;c.fillText(k.def.name,x,y-1);
    c.font='700 13px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.textAlign='right';c.fillStyle='#b9a3a3';c.fillText(k.called?'He has called them all':'At half health he calls the dead',x+w,y-2);
    rr(c,x,y+5,w,11,4);c.fillStyle='#0c0405';c.fill();if(f>0){rr(c,x,y+5,Math.max(9,w*f),11,4);const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#6e0a0e');g.addColorStop(1,'#ff3b2f');c.fillStyle=g;c.fill()}
    if(!k.called){c.fillStyle=BONE;c.fillRect(x+w*.5-1,y+2,2,17)}c.restore()}
};
/* what burns leaves ash; what bursts leaves bile */
Gore.ash=function(x,y,r){const c=this.ctx();c.fillStyle='rgba(14,10,14,.72)';ell(c,x,y,r*1.15,r*.5);c.fill();c.fillStyle='rgba(70,62,70,.6)';for(let i=0;i<7;i++){const g=rand(TAU),q=r*rand(.2,1.2);ell(c,x+Math.cos(g)*q,y+Math.sin(g)*q*.45,rand(1,2.6),rand(.8,1.6));c.fill()}
  c.fillStyle='rgba(255,120,40,.4)';for(let i=0;i<3;i++){ell(c,x+rand(-r,r)*.6,y+rand(-r,r)*.2,1.3,1);c.fill()}};
Gore.bile=function(x,y,r){const c=this.ctx();c.fillStyle=pick(['rgba(120,150,40,.6)','rgba(150,180,50,.5)','rgba(90,110,30,.6)']);ell(c,x,y,r,r*.42);c.fill();c.fillStyle='rgba(200,230,110,.4)';ell(c,x-r*.2,y-r*.05,r*.45,r*.16);c.fill()};

/* ----- drawings for the rules ----- */
function moonDisc(c,x,y,r,t,a){glow(c,x,y,r*3.2,'255,30,24',.34*a);glow(c,x,y,r*1.7,'255,70,50',.4*a);c.save();c.globalAlpha=a;
  ell(c,x,y,r,r);c.fillStyle='#b3161c';c.fill();c.save();c.clip();
  c.fillStyle='#8e0f14';for(const q of[[-.35,-.2,.3],[.3,.25,.24],[-.1,.48,.18],[.42,-.38,.16],[-.55,.32,.12],[.05,-.6,.1]]){ell(c,x+q[0]*r,y+q[1]*r,q[2]*r,q[2]*r*.9);c.fill()}
  c.fillStyle='rgba(255,160,130,.26)';ell(c,x-r*.3,y-r*.34,r*.72,r*.6);c.fill();
  c.fillStyle='rgba(30,0,4,.3)';c.beginPath();c.arc(x,y,r,0,TAU);c.arc(x-r*.24,y-r*.2,r*.98,0,TAU,true);c.fill('evenodd');
  c.fillStyle='rgba(16,2,6,.6)';for(let i=0;i<3;i++){const cx=x+((t*(7+i*3)+i*90)%(r*5))-r*2.5;ell(c,cx,y-r*.24+i*r*.36,r*.9,r*.12);c.fill()}
  c.restore();c.lineWidth=2;c.strokeStyle='rgba(60,4,8,.9)';ell(c,x,y,r,r);c.stroke();c.restore()}
/* a grave on a build site (origin = centre of the site). n = how many are still inside */
function drawGrave(c,t,n,ph){const live=n>0,p=.5+.5*Math.sin(t*3+ph);if(live)glow(c,0,-6,48,'255,40,30',.22+.2*p);
  for(const s of[[-25,-3,12,8,'#5d5560'],[23,-1,11,7,'#4a434c'],[-14,6,10,6,'#6d6470'],[16,7,8,5,'#5d5560']]){rr(c,s[0]-s[2]/2,s[1]-s[3]/2,s[2],s[3],2.5);fs(c,s[4],OUT,1.4)}
  c.save();c.translate(-3,-9);c.rotate(-.12);c.beginPath();c.moveTo(-10,3);c.lineTo(-10,-20);c.quadraticCurveTo(0,-33,10,-20);c.lineTo(10,3);c.closePath();fs(c,'#8a8f98',OUT,1.8);
  c.beginPath();c.moveTo(2,3);c.lineTo(2,-27);c.quadraticCurveTo(9,-25,10,-20);c.lineTo(10,3);c.closePath();c.fillStyle='rgba(0,0,0,.22)';c.fill();
  line(c,0,-23,0,-9,'#3a3038',2.2);line(c,-5,-18,5,-18,'#3a3038',2.2);line(c,-7,-8,-2,-3,'#3a3038',1.1);drip(c,6,-12,5+p*2,1.3);c.restore();
  ell(c,1,2,20,8.5);fs(c,'#0a0406',OUT,1.8);if(live){c.fillStyle=`rgba(200,30,36,${.22+.3*p})`;ell(c,1,3,13,5);c.fill()}
  for(let i=0;i<Math.min(n,3);i++){const a=Math.sin(t*2.4+i*2.1+ph),l=9+a*2.5;c.save();c.translate([9,-8,16][i],[3,5,0][i]);c.rotate(a*.25+[.2,-.3,.5][i]);line(c,0,0,0,-l,OUT,4.4);line(c,0,0,0,-l,ROT,2.4);for(const d of[-.7,-.2,.3,.75])line(c,0,-l,Math.sin(d)*4.4,-l-Math.cos(d)*4.4,ROT3,1.3);c.restore()}
  if(live)for(let i=0;i<n;i++){ell(c,-3-(n-1)*3.5+i*7,-49,2.4,2.4);fs(c,'#ff3b2f',OUT,1)}}
const nflame=(c,x,y,s,t,i)=>{const f=.7+.3*Math.sin(t*11+i*2.1);glow(c,x,y-12*s,26*s,'255,140,40',.5*f);c.fillStyle='#ff8a2e';c.beginPath();c.moveTo(x-9*s,y);c.quadraticCurveTo(x-11*s,y-16*s,x-2*s,y-(25+f*9)*s);c.quadraticCurveTo(x+2*s,y-13*s,x+6*s,y-18*s);c.quadraticCurveTo(x+12*s,y-7*s,x+9*s,y);c.closePath();c.fill();
  c.fillStyle='#ffe08a';c.beginPath();c.moveTo(x-4.5*s,y);c.quadraticCurveTo(x-5.5*s,y-8*s,x,y-(13+f*4)*s);c.quadraticCurveTo(x+5.5*s,y-6*s,x+4.5*s,y);c.closePath();c.fill()};
/* each is drawn in a box about 104 wide and 100 tall, with the ground at y = 0 */
const RULE_ART={
  rise(c,t){const u=.5+.5*Math.sin(t*1.25);c.fillStyle='rgba(10,4,6,.5)';ell(c,0,3,42,12);c.fill();c.fillStyle='#231c22';ell(c,0,1,30,9);c.fill();
    c.save();c.beginPath();c.rect(-60,-130,120,131);c.clip();c.translate(-2,(1-u)*42+5);c.rotate((1-u)*.32);c.scale(2.5,2.5);ZOMBIE_ART.gnaw(c,0,.5,t);c.restore();
    c.fillStyle='#3a2c22';c.strokeStyle=OUT;c.lineWidth=1.4;for(const q of[[-25,1,9,4.5],[22,2,10,4.5],[-3,6,13,4.5]]){ell(c,q[0],q[1],q[2],q[3]);c.fill();c.stroke()}},
  grave(c,t){c.translate(0,-12);c.scale(1.7,1.7);drawGrave(c,t,1+((t/2.2|0)%4),.7)},
  moon(c,t){moonDisc(c,0,-52,30,t,1);c.fillStyle='#120608';c.strokeStyle=OUT;c.lineWidth=1.6;c.beginPath();c.moveTo(-52,6);c.lineTo(-52,-10);c.lineTo(-40,-20);c.lineTo(-30,-8);c.lineTo(-17,-26);c.lineTo(-5,-9);c.lineTo(8,-20);c.lineTo(22,-5);c.lineTo(36,-16);c.lineTo(52,-6);c.lineTo(52,6);c.closePath();c.fill();c.stroke();
    for(const q of[[-17,-26],[8,-20]]){line(c,q[0],q[1],q[0],q[1]-13,OUT,3);line(c,q[0],q[1],q[0],q[1]-13,BONE2,1.4);line(c,q[0]-4,q[1]-9,q[0]+4,q[1]-9,BONE2,1.4)}},
  fire(c,t){c.fillStyle='rgba(18,10,14,.75)';ell(c,0,2,38,11);c.fill();c.save();c.translate(-4,2);c.rotate(1.5);c.scale(1.7,1.7);c.globalAlpha=.9;NOGLOW=true;REMAP=()=>'#1a1216';try{ZOMBIE_ART.gnaw(c,1,0,1)}finally{NOGLOW=false;REMAP=null}c.restore();
    for(let i=0;i<5;i++){const ph=(t*.5+i*.21)%1;c.fillStyle=`rgba(40,34,40,${.4*(1-ph)})`;ell(c,-6+Math.sin(i*3+t)*14+ph*10,-40-ph*46,8+ph*12,8+ph*12);c.fill()}
    nflame(c,-17,0,1.5,t,0);nflame(c,6,2,1.9,t,1);nflame(c,23,0,1.2,t,2)}
};
const ruleIcon=(id,size)=>UI.live(size,(c,t)=>{const s=size/112;c.translate(size/2,size*.86);c.scale(s,s);RULE_ART[id](c,t)});
const NTELL={rise:[()=>ruleIcon('rise',56),'It is getting up','The fallen rise once more, a few seconds after they drop, with 40% of their health. Watch the ring close around the body. Fire leaves nothing to get up.'],
  grave:[()=>ruleIcon('grave',56),'A grave where a tower stood','It will send up to four Shamblers. Build on the site again to seal it.'],
  moon:[()=>ruleIcon('moon',56),'Blood moon','Every third wave. The dead walk a fifth faster and the fallen get up twice as fast.'],
  burst:[()=>enemyPortrait('brute',56),'A Bloat burst','It hurts every tower close to where it dies. Kill it on the approach, or burn it: a burned Bloat does not burst.']};

/* ----- the living road's last stop has one thing lying beside it that is already wrong. Every so often it moves ----- */
function omenSpot(L){for(const q of[[1,.5],[1,.4],[0,.62],[1,.62],[0,.3],[1,.3]])for(const sg of[1,-1]){pathAt(L.P[q[0]],L.P[q[0]].len*q[1],TMP);const x=TMP.x-TMP.ty*sg*46,y=TMP.y+TMP.tx*sg*46;
    if(x<90||x>FW-90||y<130||y>FH-110||roadNear(L,x,y).d<34||inWater(L,x,y,26))continue;if(L.plots.some(r=>d2(r[0],r[1],x,y)<58*58)||L.caves.some(r=>d2(r.x,r.y,x,y)<60*60)||L.spots.some(r=>d2(r.x,r.y,x,y)<54*54||d2(r.bx,r.by,x,y)<54*54))continue;return{x,y}}
  return null}
function omen(c,t){const L=G.L;if(L.omen===undefined)L.omen=omenSpot(L);const q=L.omen;if(!q)return;const tw=(t+4)%13,a=tw<.7?Math.sin(tw/.7*Math.PI):0;c.save();c.translate(q.x,q.y);
  c.fillStyle='rgba(20,14,18,.32)';ell(c,2,4,24,8);c.fill();
  c.lineCap='round';c.beginPath();for(let i=0;i<4;i++){c.moveTo(-2+i*5,3);c.quadraticCurveTo(-1+i*5,-9,4+i*5,-7+i*.7)}c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle='#e9e2cf';c.lineWidth=1.7;c.stroke();
  drawSkull(c,-13,-4,.62);if(a>0){glow(c,-15.2,-5,5.5,'255,40,30',a);glow(c,-10.8,-5,5.5,'255,40,30',a)}
  c.translate(19,2);c.rotate(-.35-a*.9);line(c,0,0,11,0,OUT,3.6);line(c,0,0,11,0,'#e9e2cf',1.8);for(const d of[-.5,0,.5])line(c,11,0,11+Math.cos(d)*4.2,Math.sin(d)*4.2-a*1.5,'#e9e2cf',1.2);c.restore()}

/* ----- the name on the title screen once the world is dead: bone letters, clawed, bleeding from the top. Now and then it says what happened instead -----
   Drawn on a canvas so it looks the same in every browser. The h1 stays under it, invisible, to keep the layout and the taps. */
const TitleFX={cv:null,A:null,B:null,key:null,t:0,gl:0,next:5,W:640,H:260,X:36,Y:132,fam:'"Grenze Gotisch","Palatino Linotype",Palatino,Georgia,serif',size:128,
  make(txt){const k=2,W_=this.W,H_=this.H,X=this.X,Y=this.Y,S=this.size/128,font=`800 ${this.size}px ${this.fam}`,mk=()=>{const m=document.createElement('canvas');m.width=W_*k;m.height=H_*k;const x=m.getContext('2d');x.scale(k,k);x.font=font;x.textBaseline='alphabetic';x.lineJoin='round';x.lineCap='round';return[m,x]};
    const[mask,mx]=mk();mx.fillStyle='#fff';mx.fillText(txt,X,Y);const tw=mx.measureText(txt).width,R=rng(txt.charCodeAt(4)*7+3),top=Y-104*S;
    /* the letters: old bone, lit from above */
    const[lt,lx]=mk();lx.setTransform(1,0,0,1,0,0);lx.drawImage(mask,0,0);lx.scale(k,k);lx.globalCompositeOperation='source-in';const g=lx.createLinearGradient(0,top,0,Y+6);g.addColorStop(0,'#f6efdc');g.addColorStop(.55,'#d9cfb4');g.addColorStop(1,'#9a8f78');lx.fillStyle=g;lx.fillRect(0,0,W_,H_);
    lx.globalCompositeOperation='source-atop';
    for(let i=0;i<170;i++){lx.fillStyle=`rgba(${R()<.5?'70,52,40':'120,30,26'},${.05+R()*.14})`;lx.beginPath();lx.ellipse(X+R()*tw,top+R()*112*S,1+R()*7,1+R()*4,R()*3,0,TAU);lx.fill()}
    lx.strokeStyle='rgba(40,12,14,.75)';lx.lineWidth=1.1;for(let i=0;i<16;i++){let x=X+R()*tw,y=top+4+R()*90*S;lx.beginPath();lx.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()-.5)*18;y+=6+R()*12;lx.lineTo(x,y)}lx.stroke()}
    /* blood, soaked in from the top, with runs down the faces of the letters */
    const edge=x=>top+26*S+Math.sin(x*.045+tw)*9+Math.sin(x*.13)*5;
    lx.beginPath();lx.moveTo(X-10,0);for(let x=X-10;x<=X+tw+10;x+=6)lx.lineTo(x,edge(x));lx.lineTo(X+tw+10,0);lx.closePath();const bg=lx.createLinearGradient(0,top-6,0,top+54);bg.addColorStop(0,'#5a070b');bg.addColorStop(1,'#b3161c');lx.fillStyle=bg;lx.fill();
    for(let i=0;i<24;i++){const x=X+R()*tw,l=(10+R()*R()*84)*S,w=1.6+R()*4.4;lx.strokeStyle=lx.fillStyle=R()<.3?'#7a0e12':'#a8141a';lx.lineWidth=w;lx.beginPath();lx.moveTo(x,edge(x)-6);lx.lineTo(x,edge(x)+l);lx.stroke();lx.beginPath();lx.ellipse(x,edge(x)+l+1,w*.75,w*.95,0,0,TAU);lx.fill()}
    lx.strokeStyle='rgba(255,170,160,.5)';lx.lineWidth=1.2;for(let i=0;i<22;i++){const x=X+R()*tw,y=top+2+R()*20;lx.beginPath();lx.moveTo(x,y);lx.lineTo(x+(R()-.5)*3,y+5+R()*12);lx.stroke()}
    /* claw marks, cut right through */
    lx.globalCompositeOperation='destination-out';lx.lineWidth=3.2;for(const q of[[.2,-96,.27,-20],[.235,-98,.305,-22],[.27,-96,.34,-24],[.66,-62,.76,-6],[.69,-64,.79,-8]]){lx.beginPath();lx.moveTo(X+tw*q[0],Y+q[1]*S);lx.quadraticCurveTo(X+tw*(q[0]+q[2])/2+6,Y+(q[1]+q[3])/2*S,X+tw*q[2],Y+q[3]*S);lx.stroke()}
    /* put together: a hard shadow, a dark edge, the wound colour that shows through the claw marks, then the letters */
    const[out,ox]=mk();ox.strokeStyle=ox.fillStyle='#120305';ox.lineWidth=11;ox.strokeText(txt,X,Y+7);ox.lineWidth=9;ox.strokeText(txt,X,Y);ox.fillStyle='#4a070b';ox.fillText(txt,X,Y);ox.setTransform(1,0,0,1,0,0);ox.drawImage(lt,0,0);
    /* where a drop can hang: the lowest painted point of a column */
    const drips=[];let d=null;try{d=mx.getImageData(0,0,W_*k,H_*k).data}catch(e){}
    for(let tries=0;drips.length<13&&tries<500;tries++){const x=Math.round(X+8+R()*(tw-16));let y=d?-1:Y;if(d)for(let yy=Math.round((Y+34)*k);yy>(top-6)*k;yy--)if(d[(yy*W_*k+x*k)*4+3]>128){y=yy/k;break}
      if(y<0||drips.some(q=>Math.abs(q.x-x)<15))continue;drips.push({x,y:y-2,len:8+R()*34,w:2.4+R()*2.8,ph:R()*9,T:5+R()*7})}
    return{cv:out,drips,tw}},
  build(){const h=$('ttlH'),cv=this.cv,cs=getComputedStyle(h),fz=parseFloat(cs.fontSize)||128;let lh=parseFloat(cs.lineHeight);if(!(lh>10))lh=fz*.8;this.size=fz;
    this.A=this.make('Holdfast');this.B=this.make('Hollowed');const x=document.createElement('canvas').getContext('2d');x.font=`800 ${fz}px ${this.fam}`;const m=x.measureText('Hg'),asc=m.fontBoundingBoxAscent||fz*.95,desc=m.fontBoundingBoxDescent||fz*.3;
    cv.style.left=-this.X+'px';cv.style.top=Math.round((lh-(asc+desc))/2+asc-this.Y)+'px'},
  frame(dt){const cv=this.cv||(this.cv=$('ttlCv'));if(!cv)return;const F=document.fonts,key=F&&F.check?F.check('800 128px "Grenze Gotisch"'):true;
    if(!this.A||key!==this.key){this.key=key;this.build();if(F&&F.load&&!this.asked){this.asked=1;F.load('800 128px "Grenze Gotisch"').then(()=>{this.key=null},()=>{})}}
    const c=cv.getContext('2d'),k=2,A=this.A,W_=this.W,H_=this.H;if(!REDUCED)this.t+=dt;const t=this.t;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W_,H_);
    /* a slow heartbeat behind the name */
    const hb=Math.pow(Math.max(0,Math.sin(t*2.1)),8)+.6*Math.pow(Math.max(0,Math.sin(t*2.1-.55)),8),cx=this.X+A.tw/2,cy=this.Y-48;
    c.save();c.globalCompositeOperation='lighter';c.translate(cx,cy);c.scale(1,.34);const gr=Math.min(cx-2,W_-cx-2,236),g=c.createRadialGradient(0,0,10,0,0,gr);g.addColorStop(0,`rgba(200,10,16,${.3+.34*hb})`);g.addColorStop(1,'rgba(200,10,16,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,gr,0,TAU);c.fill();c.restore();
    let S=A;if(!REDUCED){this.next-=dt;if(this.next<=0){this.gl=.6;this.next=6+Math.random()*7}if(this.gl>0)this.gl-=dt}
    if(this.gl>0){const u=this.gl/.6,mid=u>.22&&u<.82;S=mid?this.B:A;
      for(let y=0;y<H_;y+=10){const sh=Math.sin(y*1.7+t*60)*13*u*(Math.random()<.5?1:.3),src=mid!==(Math.random()<.18)?this.B:A;c.drawImage(src.cv,0,y*k,W_*k,10*k,sh,y,W_,10)}
      c.globalAlpha=.3;c.globalCompositeOperation='lighter';c.drawImage(this.B.cv,7,0,W_,H_);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    else{c.globalAlpha=Math.sin(t*23)>.987?.7:1;c.drawImage(A.cv,0,0,W_,H_);c.globalAlpha=1}
    /* drops gather under the letters, hang, and fall */
    for(const q of S.drips){const u=((t+q.ph)%q.T)/q.T,grow=Math.min(1,u/.55),len=q.len*(1-(1-grow)*(1-grow)),w=q.w;
      c.strokeStyle='#8e0f14';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x,q.y+len);c.stroke();
      c.strokeStyle='rgba(255,150,140,.45)';c.lineWidth=w*.3;c.beginPath();c.moveTo(q.x-w*.2,q.y+2);c.lineTo(q.x-w*.2,q.y+len*.8);c.stroke();
      c.fillStyle='#8e0f14';c.beginPath();c.ellipse(q.x,q.y+len+w*.4,w*.72,w*.95,0,0,TAU);c.fill();
      if(u>.55){const f=(u-.55)/.45;c.globalAlpha=1-f;c.beginPath();c.ellipse(q.x,q.y+len+4+f*f*52,w*.6,w*.85+f*2,0,0,TAU);c.fill();c.globalAlpha=1}}}
};
