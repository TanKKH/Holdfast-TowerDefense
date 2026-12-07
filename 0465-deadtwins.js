
/* ================= the twins in the hollowed world =================
   Nothing here is a recolour: the twins, their men and the two engines have their own dead designs, with their own light (dtop) where they burn. */
Object.assign(TOWERS.muster,{dnames:['Bone pit','Charnel hall',"Wights' barrow"],ddesc:'An open pit ringed with skulls, and a flag of skin. Three of the drowned climb out and walk to wherever you plant the flag, hold one enemy each and fight; when one is cut down another climbs out in 8 seconds. Only bile and pyre torches reach the pit itself.'});
TOWERS.muster.alt.dname='Wraith lodge';
Object.assign(TOWERS.gallery,{dnames:['Bone cart','Bone battery','Pyre battery'],ddesc:'A cart of bones with a rack of rusted tubes. A dead gunner lights the fuses and the rack looses a salvo of skull-headed rockets at the lead enemy; they fall around that spot a moment later. It reaches farther than any Roost, and it cannot aim at flyers.'});
TOWERS.gallery.alt.dname='Bone ballista';
Object.assign(TOWERS.flail,{dnames:["Gravedigger's rig",'Bone bore','Hellmouth bore'],ddesc:"A gravedigger's derrick of long bones over an open grave, and an auger that was once a spine. When something comes within reach the spine bites: the ground heaves at the rig's foot, hitting whatever is attacking it, and a crack runs to the road and splits there both ways, as far as the enemies go: the dead under the road reach up through it, tear at everything on the crack and toss it for a moment. A whole column on the road is hit at once, coming or going. It cannot touch flyers."});
TOWERS.flail.alt.dname='Coffin crusher';
Object.assign(TOWERS.loom,{dnames:["Hag's hovel",'Hag tower','Corpse-storm spire'],ddesc:"A rotten hovel on a dead bird's legs, and the hag who never left it. She holds a hex on one enemy at a time, the toughest in reach: the beam starts thin and sickly green and grows thicker, redder and harder every moment she keeps it there, eight steps of +35% each, so a big enemy melts while a crowd of small ones wastes her time. Switch targets and it starts again. Her hex ignores armor and reaches flyers."});
TOWERS.loom.alt.dname='Night hag';
Object.assign(TOWERS.drum,{dnames:['Dirge tower','Wailing tower','Pyre beacon'],ddesc:'A tower of long bones with a drum of stretched skin, and the hanged man who beats it. It never shoots. Every tower in earshot, and your hero, sees farther, reloads faster and lands critical hits. Build it among the towers.'});
TOWERS.drum.alt.dname='Death drum';
DWORDS.push(['Muster yard','Bone pit'],["Knights' chapter","Wights' barrow"],['Hound kennel','Grave-hound pit'],["Rangers' lodge",'Wraith lodge'],['great longbows','bows of bone'],['rangers','wraith archers'],['Rocket cart','Bone cart'],['Rocket battery','Bone battery'],['Dragonfire battery','Pyre battery'],['Great ballista','Bone ballista'],['Delving rig',"Gravedigger's rig"],['Deep bore','Bone bore'],['Earthsplitter','Hellmouth bore'],['Crusher','Coffin crusher'],['a stone press and a great stone block','a tomb press and a stone coffin'],['the block drops','the coffin drops'],['runs with magma','runs with hellfire'],["Witch's hut","Hag's hovel"],['Hex tower','Hag tower'],['Storm spire','Corpse-storm spire'],['Broom witch','Night hag'],['into a toad','into a rat'],['Drum tower','Dirge tower'],['Hearth beacon','Pyre beacon'],['War drum','Death drum'],['Powder barge','Drowned barge'],['Clan trebuchet','Gallows engine'],['levies','the drowned'],['knights','wights'],['hounds','grave-hounds']);

const dripRow=(c,xs,y,t)=>{for(let i=0;i<xs.length;i++)drip(c,xs[i],y,4+2*Math.sin(t*2+i),1.3)};
/* a hand reaching out of the ground, fingers moving */
function reachHand(c,x,y,t,s){c.save();c.translate(x,y);c.scale(s||1,s||1);line(c,0,0,2,-14,OUT,5);line(c,0,0,2,-14,ROT,3);for(let i=0;i<4;i++){const a=-1.9+i*.5+Math.sin(t*3+i)*.15;line(c,2,-14,2+Math.cos(a)*7,-14+Math.sin(a)*7,OUT,3);line(c,2,-14,2+Math.cos(a)*7,-14+Math.sin(a)*7,ROT3,1.6)}c.restore()}
/* a hanged figure on a rope, swinging; with a bow when it is an archer */
function hanged(c,x,y0,len,ph,t,bow,aim,fire){c.save();c.translate(x,y0);c.rotate(Math.sin(t*1.5+ph)*.12);line(c,0,0,0,len,'#b89360',1.4);c.translate(0,len);
  c.beginPath();c.arc(0,3,3.6,0,TAU);c.strokeStyle='#b89360';c.lineWidth=1.4;c.stroke();ell(c,0,4,4.4,4.6);fs(c,ROT,OUT,1.3);c.fillStyle='#1b0b0e';ell(c,-1.5,3.5,.9,1);c.fill();zeye(c,1.6,3.5,.7);
  rr(c,-4,8,8,12,2.5);fs(c,RAG,OUT,1.3);line(c,-1.8,20,-2.4,28,OUT,3.2);line(c,-1.8,20,-2.4,28,ROT2,1.7);line(c,1.8,20,2.2,27,OUT,3.2);line(c,1.8,20,2.2,27,ROT2,1.7);drip(c,0,28,3,1);
  if(bow){c.save();c.translate(2,13);c.rotate(aim||0);const pull=(1-fire)*4,bx=5+8*Math.cos(1.1),by=8*Math.sin(1.1);c.lineCap='round';c.beginPath();c.arc(5,0,8,-1.1,1.1);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=BONE;c.lineWidth=1.8;c.stroke();
    c.strokeStyle='#c2545a';c.lineWidth=.9;c.beginPath();c.moveTo(bx,-by);c.lineTo(bx-pull,0);c.lineTo(bx,by);c.stroke();if(fire<.55)line(c,bx-pull,0,bx-pull+13,0,BONE,1.4);c.restore()}
  c.restore()}

Object.assign(DTOWER_ART,{
  /* the Bone pit: an open pit ringed with skulls and ribs, a pole with a lantern of green fire, hands reaching out; a charnel house, a barrow with its blue door, or the hounds' pit with its chains */
  muster(c,l,st){const t=st.t,B=l>=3&&st.br==='b',open=st.fire;
    c.fillStyle='rgba(120,10,14,.45)';ell(c,0,-4,36,15);c.fill();
    if(l===2){c.save();c.translate(0,-18);rr(c,-30,-34,60,34,2);fs(c,'#3a3540');poly(c,[4,0,30,0,30,-34,4,-34]);c.fillStyle='rgba(0,0,0,.25)';c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.3;c.beginPath();for(let y=-6;y>-33;y-=7){c.moveTo(-29,y);c.lineTo(29,y)}c.stroke();
      rr(c,-8,-20,16,20,8);fs(c,'#0e0608');for(let i=0;i<5;i++)drawSkull(c,-24+i*12,-29,.4);poly(c,[-36,-32,36,-32,22,-52,-22,-52]);fs(c,'#2a2228');for(let i=-2;i<=2;i++){line(c,i*12,-32,i*8,-52,BONE2,1.6)}
      glow(c,16,-22,12,'120,255,120',.6);rr(c,13,-27,7,8,1.5);fs(c,'#7fe06a',OUT,1.3);c.restore()}
    else if(l>=3&&!B){c.save();c.translate(0,-16);c.beginPath();c.moveTo(-38,0);c.quadraticCurveTo(-30,-44,0,-46);c.quadraticCurveTo(30,-44,38,0);c.closePath();fs(c,'#33362c');c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(8,-44,0,-46);c.quadraticCurveTo(30,-44,38,0);c.closePath();c.fill();
      for(const q of[[-26,-8],[-14,-22],[14,-22],[26,-8]]){rr(c,q[0]-4,q[1]-10,8,12,2);fs(c,BONE2,OUT,1.2)}rr(c,-10,-26,20,26,3);fs(c,'#0e0608',OUT,1.6);const f=.6+.4*Math.sin(t*5);glow(c,0,-14,18,'90,160,255',.5*f);c.fillStyle=`rgba(140,200,255,${.6*f})`;for(const x of[-5,0,5]){poly(c,[x,-6,x+2.5,-12,x,-18-f*4,x-2.5,-12]);c.fill()}
      line(c,0,-46,0,-66,OUT,2.4);line(c,0,-46,0,-66,'#3a2a1c',1.4);flag(c,0,-66,t,'#5e0a0e',18,10);c.restore()}
    else if(B){c.save();c.translate(0,-16);rr(c,-32,-22,64,22,3);fs(c,'#2a2228');poly(c,[4,0,32,0,32,-22,4,-22]);c.fillStyle='rgba(0,0,0,.25)';c.fill();for(let i=0;i<6;i++){line(c,-28+i*11,-22,-28+i*11,-2,BONE2,2.2)}
      poly(c,[-38,-20,38,-20,24,-38,-24,-38]);fs(c,'#1c1820');c.strokeStyle='#b89360';c.lineWidth=1.2;c.beginPath();for(let i=0;i<5;i++){c.moveTo(-30+i*15,-20);c.lineTo(-30+i*15+Math.sin(t*2+i)*3,-8)}c.stroke();
      rr(c,-9,-16,18,16,9);fs(c,'#0e0608');zeye(c,-3,-8,1.3);zeye(c,3,-8,1.3);for(const q of[[-24,2,.42],[20,0,.38]])drawSkull(c,q[0],q[1],q[2]);
      line(c,30,-38,30,-60,OUT,2.4);line(c,30,-38,30,-60,'#3a2a1c',1.4);flag(c,30,-60,t,'#2a3a2a',16,9);c.restore()}
    else{line(c,-26,-8,-26,-58,OUT,4.2);line(c,-26,-8,-26,-58,'#3a2a1c',2.4);line(c,-26,-58,-10,-58,OUT,4);line(c,-26,-58,-10,-58,'#3a2a1c',2.2);hanged(c,-11,-57,10,0,t,false);
      c.save();c.translate(22,-18);line(c,0,0,0,-30,OUT,3);line(c,0,0,0,-30,'#3a2a1c',1.8);glow(c,0,-36,14,'120,255,120',.55+.2*Math.sin(t*6));rr(c,-4,-42,8,10,2);fs(c,'#1c1820',OUT,1.3);rr(c,-2,-40,4,6,1);c.fillStyle='#7fe06a';c.fill();c.restore()}
    /* the pit itself, the skulls round it, the hands */
    ell(c,0,-2,28,11);fs(c,'#0e0608',OUT,2);c.fillStyle='rgba(156,15,20,.5)';ell(c,0,-2,22,8);c.fill();
    for(let i=0;i<7;i++){const g=i*TAU/7+.4,x=Math.cos(g)*30,y=-2+Math.sin(g)*12;if(i%2)drawSkull(c,x,y,.4);else{line(c,x-4,y,x+4,y-2,OUT,3.6);line(c,x-4,y,x+4,y-2,BONE,2)}}
    reachHand(c,-10,-4,t,.8);reachHand(c,8,-1,t+2,.9);if(open>0){reachHand(c,0,-6,t,1.1*open);glow(c,0,-8,22,'120,255,120',open*.5)}},

  /* the Gibbet row: a beam on posts, cages and the hanged archers below it; the Pyre gibbet burns skulls at both ends; the Hangman's loft is a gallows tower */
  gallery(c,l,st){if(l>=3&&st.br==='b')return ballistaArt(c,st,true);const t=st.t,B=false,q=st.q||{},n=[0,2,3,4,4][B?4:l],w=[0,34,44,54,54][B?4:l],pyre=l>=3&&!B,beam=-74;
    const px=n===2?[-w+8,w-8]:n===3?[-w+8,0,w-8]:[-w+8,-w*.33,w*.33,w-8];
    for(const x of px){line(c,x,2,x,beam,OUT,8.5);line(c,x,2,x,beam,'#2b1c12',5.4);drip(c,x+1,beam+10,6,1.3)}
    line(c,-w-8,beam,w+8,beam,OUT,8);line(c,-w-8,beam,w+8,beam,'#3a2a1c',5);for(const x of[-w-6,w+6]){drawSkull(c,x,beam-8,.45)}
    for(let i=0;i<n;i++){const x=-w+10+(2*w-20)*(i/(n-1)),ph=q.ph?q.ph[i]||0:0;hanged(c,x,beam+2,12+(i%2)*4,i*1.7,t,true,st.aim||0,Math.max(0,1-ph*4))}
    if(B){rr(c,-13,-130,26,58,2);fs(c,'#1c1820');c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1.2;c.beginPath();for(let y=-76;y>-128;y-=8){c.moveTo(-12,y);c.lineTo(12,y)}c.stroke();for(let i=0;i<3;i++)drawSkull(c,-8+i*8,-124,.36);
      line(c,-14,-130,14,-130,OUT,4);line(c,-14,-130,14,-130,'#3a2a1c',2.4);line(c,14,-130,14,-146,OUT,3.4);line(c,14,-130,14,-146,'#3a2a1c',1.8);line(c,14,-146,0,-146,OUT,3.4);line(c,14,-146,0,-146,'#3a2a1c',1.8);hanged(c,1,-145,8,1,t,true,(st.aim||0)-.25,q.ph?Math.max(0,1-(q.ph[0]||0)*4):0);
      glow(c,0,-100,10,'120,255,120',.5);rr(c,-4,-104,8,8,2);fs(c,'#7fe06a',OUT,1.2)}
    else if(pyre){for(const s of[-1,1]){c.save();c.translate(s*(w+10),-4);rr(c,-8,-12,16,10,2);fs(c,'#2a2228',OUT,1.4);for(const q2 of[[-4,-14,.42],[4,-13,.4]])drawSkull(c,q2[0],q2[1],q2[2]);
        const f=.7+.3*Math.sin(t*11+s)*Math.sin(t*3.7);glow(c,0,-26,18,'255,120,40',.5*f+.2);c.fillStyle=`rgba(255,${110+f*60|0},40,.95)`;c.beginPath();c.moveTo(-7,-16);c.quadraticCurveTo(-8,-28,-2,-34-f*5);c.quadraticCurveTo(0,-26,3,-33-f*4);c.quadraticCurveTo(8,-24,7,-16);c.closePath();c.fill();c.restore()}}
    else{line(c,w+8,beam,w+8,beam-20,OUT,2.4);line(c,w+8,beam,w+8,beam-20,'#3a2a1c',1.4);flag(c,w+8,beam-20,t,'#5e0a0e',13,7)}},

  /* the Dirge tower: long bones for walls, a drum of stretched skin, a hanged man for a drummer; the Pyre beacon burns bodies on top; the Death drum is a face twice the size with two drummers */
  drum(c,l,st){const t=st.t,B=l>=3&&st.br==='b',q=st.q||{},h=[0,56,70,80][l],pyre=l>=3&&!B,beat=q.beat||0;
    poly(c,[-22,0,22,0,18,-h,-18,-h]);fs(c,'#3a3540');poly(c,[4,0,22,0,18,-h,4,-h]);c.fillStyle='rgba(0,0,0,.25)';c.fill();
    c.strokeStyle=BONE2;c.lineWidth=2.2;c.lineCap='round';c.beginPath();for(let y=-10;y>-h+6;y-=12){c.moveTo(-16,y);c.lineTo(16,y-3)}c.stroke();for(let y=-16;y>-h+6;y-=24)drawSkull(c,(y/24|0)%2?-10:9,y,.36);
    rr(c,-7,-12,14,12,7);fs(c,'#0e0608');drip(c,-3,-h*.4,6,1.4);
    rr(c,-30,-h-4,60,8,2);fs(c,'#2a2228',OUT,1.6);for(const x of[-28,-15,15,28]){line(c,x,-h-4,x,-h-16,OUT,3.2);line(c,x,-h-4,x,-h-16,BONE2,1.6)}line(c,-30,-h-16,30,-h-16,OUT,3.2);line(c,-30,-h-16,30,-h-16,BONE,1.6);
    const dy=-h-6,dw=B?22:14,dh=B?12:9;
    rr(c,-dw,dy-dh*2,dw*2,dh*2,3);fs(c,'#8a6a5a',OUT,1.8);c.strokeStyle=ROT2;c.lineWidth=1.2;c.beginPath();for(let x=-dw+4;x<dw;x+=7){c.moveTo(x,dy-dh*2+1);c.lineTo(x+3,dy-1)}c.stroke();
    ell(c,dw,dy-dh,5,dh-1);fs(c,'#d9c7b0',OUT,1.4);c.fillStyle='#1b0b0e';ell(c,dw-1,dy-dh-2.5,1.3,1.5);c.fill();ell(c,dw+1.5,dy-dh-2.5,1.3,1.5);c.fill();c.strokeStyle='#1b0b0e';c.lineWidth=1;c.beginPath();c.arc(dw,dy-dh+2,2.4,.2,Math.PI-.2);c.stroke();ell(c,-dw,dy-dh,5,dh-1);fs(c,'#d9c7b0',OUT,1.4);
    if(beat>0){c.strokeStyle=`rgba(255,60,50,${beat*.7})`;c.lineWidth=2;ell(c,dw+1,dy-dh,6+(1-beat)*8,dh+(1-beat)*6);c.stroke()}
    const drummer=(x,ph)=>{line(c,x,dy-dh*2-26,x,dy-dh*2-40,'#b89360',1.4);c.save();c.translate(x,dy-dh*2-24);rr(c,-4,-2,8,12,2.5);fs(c,RAG,OUT,1.3);ell(c,0,-5,4.4,4.6);fs(c,ROT,OUT,1.3);zeye(c,1.6,-5.5,.7);
      const up=Math.max(0,Math.sin(beat*Math.PI+ph))*7;line(c,-5,4,-11,2-up,OUT,3);line(c,-5,4,-11,2-up,BONE,1.5);line(c,5,4,11,2-(7-up),OUT,3);line(c,5,4,11,2-(7-up),BONE,1.5);c.restore()};
    if(B){drummer(-dw-10,0);drummer(dw+10,1.6)}else drummer(0,0);
    if(pyre){rr(c,-18,-h-44,36,8,2);fs(c,'#2a2228',OUT,1.5);for(const x of[-14,14]){line(c,x,-h-16,x,-h-40,OUT,3.4);line(c,x,-h-16,x,-h-40,BONE2,1.8)}for(const q2 of[[-9,-h-48,.46],[2,-h-50,.5],[11,-h-47,.42]])drawSkull(c,q2[0],q2[1],q2[2]);
      const f=.7+.3*Math.sin(t*11)*Math.sin(t*3.7);glow(c,0,-h-58,34,'255,120,40',.45*f+.25);c.fillStyle=`rgba(255,${110+f*60|0},40,.95)`;c.beginPath();c.moveTo(-13,-h-48);c.quadraticCurveTo(-15,-h-66,-5,-h-76-f*8);c.quadraticCurveTo(-1,-h-64,3,-h-74-f*6);c.quadraticCurveTo(12,-h-62,13,-h-48);c.closePath();c.fill();
      for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;c.fillStyle=`rgba(30,20,25,${.4*(1-u)})`;ell(c,Math.sin(u*5+i)*10,-h-80-u*36,5+u*7,4+u*5);c.fill()}}
    else{const rh=B?28:22;for(const s of[-1,1]){line(c,s*26,-h-16-rh,s*26,-h-16,OUT,3.4);line(c,s*26,-h-16-rh,s*26,-h-16,BONE2,1.8)}poly(c,[-32,-h-16-rh,32,-h-16-rh,0,-h-38-rh]);fs(c,B?'#3a3038':'#1c1820');
      poly(c,[-32,-h-16-rh,32,-h-16-rh,30,-h-13-rh,-30,-h-13-rh]);fs(c,'#0e0608',OUT,1.3);line(c,0,-h-38-rh,0,-h-56-rh,OUT,2.2);drawSkull(c,0,-h-58-rh,.5);
      if(B)for(const s of[-1,1]){line(c,s*28,-h-16-rh,s*28,-h-40-rh,OUT,2.2);flag(c,s*28,-h-40-rh,t+s,'#5e0a0e',16,9)}else flag(c,0,-h-58-rh,t,'#7a0e12',15,8)}}
});

/* the drowned, the wights and the grave-hounds of the Bone pit */
const DTROOP_ART={
  levy(c,a,k,t){const sw=swing(k),s=Math.sin(a)*5;zlegs(c,a,3.5,12,ROT2,3.8);rr(c,-7,-30,14,19,3);fs(c,'#3f4a3a',OUT,1.6);c.strokeStyle='#2a6a4a';c.lineWidth=1.2;c.beginPath();c.moveTo(-5,-28);c.lineTo(-3,-14);c.moveTo(4,-26);c.lineTo(5,-16);c.stroke();
    ell(c,0,-35,5.8,5.8);fs(c,ROT,OUT,1.5);c.fillStyle='#1b0b0e';ell(c,-1.8,-35.5,1.1,1.2);c.fill();zeye(c,2.2,-35.5,.8);drip(c,-3,-30,4,1.1);
    c.save();c.translate(7,-24);c.rotate(-.3+sw*1.1);line(c,-4,-2,-2,16,OUT,5.4);line(c,-4,-2,-2,16,'#3a2a1c',3.2);const ex=sw*8+8,ey=-14-sw*10;line(c,0,0,ex,ey,OUT,4);line(c,0,0,ex,ey,'#3a2a1c',2.2);poly(c,[ex-1.6,ey+1,ex+1.6,ey-1,ex+6,ey-9]);fs(c,BONE,OUT,1);c.restore()},
  arms(c,a,k,t){const sw=swing(k);zlegs(c,a,3.5,12,'#4a4450',4);rr(c,-7.5,-31,15,20,3);fs(c,'#5a4a3c',OUT,1.6);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();for(let y=-29;y<-13;y+=3){c.moveTo(-6,y);c.lineTo(6,y)}c.stroke();
    drawSkull(c,0,-36,.78);zeye(c,2,-36.5,.8);c.beginPath();c.moveTo(-8,-38);c.quadraticCurveTo(0,-47,8,-38);c.lineTo(9,-36);c.lineTo(-9,-36);c.closePath();fs(c,'#4a4450',OUT,1.4);
    c.save();c.translate(-8,-24);c.beginPath();c.moveTo(-6,-8);c.lineTo(6,-8);c.lineTo(6,1);c.quadraticCurveTo(5,7,0,10);c.quadraticCurveTo(-5,7,-6,1);c.closePath();fs(c,'#3a2a2e',OUT,1.8);drawSkull(c,0,0,.3);c.restore();
    c.save();c.translate(8,-25);c.rotate(.5-sw*2.2);line(c,0,0,0,9,OUT,5);line(c,0,0,0,9,ROT2,3.2);c.translate(0,9);c.rotate(sw*2.6);line(c,0,3,0,-3,'#3a2a1c',2.6);poly(c,[-2.2,-4,2.2,-4,1.4,-22,0,-25,-1.4,-22]);fs(c,'#8a8f9a',OUT,1.2);c.restore()},
  knight(c,a,k,t){const sw=swing(k);c.scale(1.12,1.12);zlegs(c,a,4,13,'#2a2228',4.6);poly(c,[-8.5,-33,8.5,-33,10,-14,-10,-14]);fs(c,'#2a2228',OUT,1.6);line(c,-5,-30,-5.5,-18,'rgba(140,200,255,.5)',1.4);
    rr(c,-3.5,-37,7,4.5,1.4);fs(c,'#3a3540',OUT,1.1);c.beginPath();c.arc(0,-42,7,Math.PI,0);c.lineTo(7,-36);c.quadraticCurveTo(0,-33,-7,-36);c.closePath();fs(c,'#2a2228',OUT,1.4);rr(c,-1,-43,8,2.6,1);c.fillStyle='#0e0608';c.fill();glow(c,3,-42,5,'90,160,255',.9);
    const f=.6+.4*Math.sin(t*6);glow(c,-6,-52,8,'90,160,255',.5*f);c.fillStyle=`rgba(140,200,255,${.8*f})`;c.beginPath();c.moveTo(0,-49);c.quadraticCurveTo(-9,-60,-14,-50-f*3);c.quadraticCurveTo(-8,-52,-1,-47.5);c.closePath();c.fill();
    c.save();c.translate(-9,-25);c.beginPath();c.moveTo(-7,-10);c.lineTo(7,-10);c.lineTo(7,1);c.quadraticCurveTo(6,9,0,14);c.quadraticCurveTo(-6,9,-7,1);c.closePath();fs(c,'#1c1820',OUT,2);drawSkull(c,0,0,.4);c.restore();
    c.save();c.translate(9,-27);c.rotate(.45-sw*2.3);line(c,0,0,0,10,OUT,5.8);line(c,0,0,0,10,'#2a2228',3.8);c.translate(0,10);c.rotate(.15+sw*3);line(c,0,4,0,-4,'#3a2a1c',3);poly(c,[-2.6,-5,2.6,-5,1.7,-30,0,-34,-1.7,-30]);fs(c,'#8a8f9a',OUT,1.3);c.restore()},
  hound(c,a,k,t){const run=Math.sin(a),lunge=swing(k)*5;c.translate(lunge,0);
    for(const q of[[-9,run],[-4,-run],[6,-run],[10,run]]){line(c,q[0],-9,q[0]+q[1]*4,-1,OUT,4.2);line(c,q[0],-9,q[0]+q[1]*4,-1,BONE2,2.2)}
    ell(c,0,-13,12,6);fs(c,ROT2,OUT,1.8);c.strokeStyle=BONE;c.lineWidth=1.6;c.beginPath();for(let x=-8;x<=6;x+=4){c.moveTo(x,-17);c.lineTo(x,-10)}c.stroke();
    c.save();c.translate(-11,-15);c.rotate(-.6+Math.sin(t*9)*.4);line(c,0,0,-8,-6,OUT,3.6);line(c,0,0,-8,-6,BONE2,1.8);c.restore();
    c.save();c.translate(12,-16);c.rotate(swing(k)*.5);drawSkull(c,2,-1,.75);glow(c,4,-2,7,'255,190,90',.9);c.fillStyle='#ffd27a';ell(c,3,-2,1.6,1.6);c.fill();c.restore()}
};

/* the engines, hollowed */
const DENGINE_ART={
  barge(c,q,t){const tilt=.22,bob=Math.sin(t*1.1)*1;c.save();c.translate(0,bob);c.rotate(tilt);
    c.fillStyle='rgba(60,120,80,.35)';ell(c,0,10,34,16);c.fill();
    poly(c,[-24,30,-26,-14,-16,-40,0,-50,16,-40,26,-14,24,30,0,34]);fs(c,'#1c2a22',OUT,2.6);c.strokeStyle='rgba(120,180,120,.4)';c.lineWidth=1.3;c.beginPath();for(let y=-30;y<28;y+=8){c.moveTo(-20,y);c.lineTo(20,y)}c.stroke();
    /* the waterline cuts the hull: the lower half is under */
    c.fillStyle='rgba(30,60,50,.6)';poly(c,[-30,8,30,8,30,40,-30,40]);c.fill();
    for(const w of[[-14,-20],[10,-8],[-6,2]]){c.strokeStyle='#3f6b4c';c.lineWidth=1.6;c.beginPath();c.moveTo(w[0],w[1]);c.quadraticCurveTo(w[0]+4,w[1]+8,w[0]-2,w[1]+16);c.stroke()}
    for(let k=0;k<3;k++){const y=-20+k*18,f=q.flash?q.flash[k]||0:0;rr(c,-9,y-5,18,11,3);fs(c,'#2a2228',OUT,1.5);c.save();c.translate(0,y-6);c.rotate(-.35);rr(c,-6,-16,12,18,5);fs(c,'#4a5a4a',OUT,1.6);drawSkull(c,0,-10,.36);
      if(f>0){glow(c,0,-20,18+f*10,'120,255,120',f);c.fillStyle=`rgba(200,255,200,${f})`;ell(c,0,-20,4+f*4,3+f*3);c.fill()}c.restore()}
    line(c,13,-4,8,-58,OUT,5.4);line(c,13,-4,8,-58,'#2b1c12',3);for(const r of[[6,-48,10],[9,-36,8]]){c.strokeStyle=RAG;c.lineWidth=3;c.beginPath();c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[0]+6,r[1]+4+Math.sin(t*2)*2,r[0]+2,r[1]+r[2]);c.stroke()}
    glow(c,0,-54,18,'120,255,120',.7+.2*Math.sin(t*5));rr(c,-4,-60,8,10,2);fs(c,'#1c1820',OUT,1.4);c.fillStyle='#7fe06a';rr(c,-2,-58,4,6,1);c.fill();
    const crew=(x,y)=>{c.save();c.translate(x,y);rr(c,-4,-12,8,11,2.5);fs(c,'#2a3a2e',OUT,1.3);ell(c,0,-15,4.2,4.2);fs(c,ROT,OUT,1.2);zeye(c,1.5,-15.5,.6);drip(c,-2,-11,3,1);c.restore()};crew(-12,24);crew(10,16);c.restore()},
  treb(c,q,t){shadow(c,52,12,8);poly(c,[-50,8,-42,-18,-26,-34,-4,-40,22,-32,42,-16,52,8]);fs(c,'#4a3640');poly(c,[4,8,4,-40,22,-32,42,-16,52,8]);c.fillStyle='rgba(0,0,0,.25)';c.fill();c.fillStyle='rgba(156,15,20,.5)';ell(c,0,-6,22,8);c.fill();
    const base=-30,px=6,py=base-46,a=q.arm==null?.95:q.arm;
    for(const dx of[-16,28]){for(const s of[-1,1]){line(c,dx+s*15,base+4,px+(dx-6)*.35,py+2,OUT,7);line(c,dx+s*15,base+4,px+(dx-6)*.35,py+2,'#2b1c12',4.2)}}
    line(c,px-24,py+2,px+12,py+2,OUT,8);line(c,px-24,py+2,px+12,py+2,'#1c1820',5);hanged(c,px-20,py+4,10,0,t,false);
    line(c,36,base-14,36,base-72,OUT,3);line(c,36,base-14,36,base-72,'#2b1c12',1.6);flag(c,36,base-72,t,'#5e0a0e',22,12);drawSkull(c,36,base-76,.45);
    const crew=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);rr(c,-4.5,-13,9,12,2.5);fs(c,RAG,OUT,1.3);ell(c,0,-16.5,4.4,4.4);fs(c,ROT,OUT,1.2);zeye(c,1.5,-17,.6);c.restore()};crew(-40,base+6,.9);crew(46,base+6,.8);
    const ca=Math.cos(a),sa=Math.sin(a),lx=px+ca*64,ly=py+sa*64,sx=px-ca*22,sy=py-sa*22;
    line(c,sx,sy,lx,ly,OUT,8.5);line(c,sx,sy,lx,ly,'#3a2a1c',5.4);
    rr(c,sx-13,sy+2,26,22,3);fs(c,'#1c1820',OUT,2);c.strokeStyle=BONE2;c.lineWidth=1.6;c.beginPath();for(let x=sx-9;x<=sx+9;x+=6){c.moveTo(x,sy+3);c.lineTo(x,sy+23)}c.stroke();drawSkull(c,sx-4,sy+12,.4);drawSkull(c,sx+5,sy+14,.36);
    if(q.loaded){line(c,lx,ly,lx+ca*5,ly+sa*5+16,'#b89360',1.6);const bx=lx+ca*5,by=ly+sa*5+20;glow(c,bx,by,22,'255,120,60',.8);ell(c,bx,by,13,11);fs(c,'#3a3540',OUT,2.2);c.strokeStyle=BONE2;c.lineWidth=1.4;c.beginPath();for(let i=0;i<5;i++){const g=i*Math.PI/5;c.moveTo(bx+Math.cos(g)*12,by+Math.sin(g)*10);c.lineTo(bx-Math.cos(g)*12,by-Math.sin(g)*10)}c.stroke();drawSkull(c,bx,by,.5)}
    else line(c,lx,ly,lx+ca*8,ly+sa*8+10,'#b89360',1.6);
    ell(c,px,py+2,5,5);fs(c,'#57505c',OUT,1.5)}
};
