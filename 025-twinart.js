
/* ================= art of the second school =================
   same conventions as TOWER_ART: origin = base centre, y up is negative, st = {t, fire, aim, tilt, br, q}; q is the tower's animation state (kept by updTower) */
const WOOD='#b57d47',WOOD2='#8c5c30',WOOD3='#7c5228',STONE='#a9b1bd',STONE2='#8d97a8',IRON='#4d566b',BRASS='#e2b84d';
/* a small archer on a floor: hood, bow drawn to the pull (1 = at rest, 0 = just loosed), the arrow in the air for a moment after */
function archer(c,x,y,cloth,aim,fire,hot){c.save();c.translate(x,y);
  rr(c,-5,-16,10,15,3);fs(c,cloth,OUT,1.5);ell(c,0,-20,5.5,5.5);fs(c,'#f0c9a0',OUT,1.5);
  c.beginPath();c.arc(0,-21,6.2,Math.PI*1.02,Math.PI*1.98);c.lineTo(0,-30);c.closePath();fs(c,cloth,OUT,1.5);
  c.save();c.translate(0,-11);c.rotate(aim||0);const pull=(1-fire)*5,bx=6+10*Math.cos(1.15),by=10*Math.sin(1.15);
  c.strokeStyle='#5b3a1c';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.arc(6,0,10,-1.15,1.15);c.stroke();
  c.strokeStyle='#f4f0e4';c.lineWidth=1;c.beginPath();c.moveTo(bx,-by);c.lineTo(bx-pull,0);c.lineTo(bx,by);c.stroke();
  if(fire<.55){line(c,bx-pull,0,bx-pull+16,0,'#e9e2cf',1.6);if(hot)glow(c,bx-pull+16,0,7,'255,160,60',.9)}
  c.restore();c.restore()}
/* a brazier: an iron basket on legs with a fire in it */
function brazier(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);line(c,-5,0,-3,-9,OUT,2.4);line(c,5,0,3,-9,OUT,2.4);line(c,0,0,0,-9,OUT,2.4);
  rr(c,-8,-15,16,7,2);fs(c,'#3f3b47',OUT,1.5);c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(const q of[-4,0,4]){c.beginPath();c.moveTo(q,-14);c.lineTo(q,-9);c.stroke()}
  const f=.7+.3*Math.sin(t*11)*Math.sin(t*3.7);glow(c,0,-18,16,'255,140,40',.5*f+.2);
  c.fillStyle=`rgba(255,${150+f*60|0},60,.95)`;c.beginPath();c.moveTo(-6,-15);c.quadraticCurveTo(-7,-24,-2,-28-f*4);c.quadraticCurveTo(0,-22,3,-27-f*3);c.quadraticCurveTo(7,-21,6,-15);c.closePath();c.fill();
  c.fillStyle='#ffe08a';c.beginPath();c.moveTo(-3,-15);c.quadraticCurveTo(-3,-20,0,-23-f*2);c.quadraticCurveTo(3,-19,3,-15);c.closePath();c.fill();c.restore()}
/* wall lines on a timber or stone face */
function courses(c,x0,x1,y0,y1,step,col,brick){c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();let r=0;for(let y=y0;y>y1;y-=step,r++){c.moveTo(x0,y);c.lineTo(x1,y);if(brick)for(let x=x0+6+(r%2)*8;x<x1-3;x+=16){c.moveTo(x,y);c.lineTo(x,y+step)}}c.stroke()}

Object.assign(TOWER_ART,{
  /* the Muster yard: a palisade with a gate that opens when a man is mustered (st.fire), a tent, hall, chapter house or kennel behind.
     The rally flag is drawn on the road by drawRally */
  muster(c,l,st){const t=st.t,B=l>=3&&st.br==='b',q=st.q||{},open=st.fire,sm=l>=2;
    /* the yard: trodden ground */
    ell(c,0,-6,34,13);fs(c,'#9f8a62',null);
    /* what stands at the back */
    if(l===1){c.save();c.translate(0,-18);poly(c,[-24,0,0,-34,24,0]);fs(c,'#dcc9a0');poly(c,[2,0,0,-34,24,0]);c.fillStyle='rgba(90,60,20,.18)';c.fill();poly(c,[-7,0,0,-14,7,0]);fs(c,'#3b2a22');
      line(c,0,-34,0,-44,OUT,2.4);line(c,0,-34,0,-44,WOOD3,1.4);c.strokeStyle='rgba(90,60,20,.35)';c.lineWidth=1.2;c.beginPath();for(let i=1;i<4;i++){c.moveTo(-24+i*6,-i*8.5);c.lineTo(24-i*6,-i*8.5)}c.stroke();c.restore();
      /* a rack of spears and a brazier beside the tent */
      c.save();c.translate(-30,-16);line(c,-6,0,6,0,OUT,3);line(c,-6,0,6,0,WOOD2,1.6);for(const x of[-4,0,4]){line(c,x,0,x+1,-26,OUT,3);line(c,x,0,x+1,-26,'#9a7a4a',1.4);poly(c,[x-1,-26,x+3,-26,x+1,-32]);fs(c,'#dfe5ee',OUT,1)}c.restore();brazier(c,30,-14,.8,t)}
    else if(l===2){c.save();c.translate(0,-16);rr(c,-30,-34,60,34,3);fs(c,WOOD);poly(c,[4,0,30,0,30,-34,4,-34]);c.fillStyle='rgba(40,30,20,.18)';c.fill();courses(c,-29,29,-6,-33,7,'rgba(43,33,48,.3)');
      rr(c,-8,-20,16,20,8);fs(c,'#3b2a22');rr(c,14,-28,9,8,1.5);fs(c,'#ffe08a',OUT,1.3);glow(c,18,-24,10,'255,200,90',.5);
      /* the guild's shield on the wall, and the roof */
      c.beginPath();c.moveTo(-22,-30);c.lineTo(-10,-30);c.lineTo(-10,-22);c.quadraticCurveTo(-11,-15,-16,-12);c.quadraticCurveTo(-21,-15,-22,-22);c.closePath();fs(c,'#2f72b3',OUT,1.5);line(c,-16,-29,-16,-14,'#e2b84d',1.4);
      poly(c,[-36,-32,36,-32,22,-54,-22,-54]);fs(c,'#8a4a3a');c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.3;c.beginPath();for(let i=-3;i<=3;i++){c.moveTo(i*11,-32);c.lineTo(i*7,-54)}c.stroke();poly(c,[-36,-32,36,-32,34,-29,-34,-29]);fs(c,'#5a2e24',OUT,1.3);
      line(c,0,-54,0,-70,OUT,2.4);line(c,0,-54,0,-70,WOOD3,1.4);flag(c,0,-70,t,'#2f72b3',14,8);c.restore()}
    else if(!B){c.save();c.translate(0,-16);rr(c,-32,-40,64,40,2);fs(c,STONE);poly(c,[4,0,32,0,32,-40,4,-40]);c.fillStyle='rgba(45,45,95,.17)';c.fill();courses(c,-31,31,-8,-39,9,'rgba(43,33,48,.28)',true);
      for(let i=0;i<5;i++){rr(c,-32+i*13.5,-48,9,9,1.5);fs(c,'#e2c25c')}rr(c,-33,-41,66,4,1.5);fs(c,'#c0c8d3');
      c.beginPath();c.moveTo(-9,0);c.lineTo(-9,-16);c.arc(0,-16,9,Math.PI,0);c.lineTo(9,0);c.closePath();fs(c,'#33242a');c.strokeStyle='#7a8292';c.lineWidth=1.4;c.beginPath();c.moveTo(-4,-1);c.lineTo(-4,-22);c.moveTo(4,-1);c.lineTo(4,-22);c.stroke();
      for(const s of[-1,1]){c.beginPath();c.moveTo(s*22-6,-34);c.lineTo(s*22+6,-34);c.lineTo(s*22+6,-26);c.quadraticCurveTo(s*22+5,-19,s*22,-16);c.quadraticCurveTo(s*22-5,-19,s*22-6,-26);c.closePath();fs(c,'#e2c25c',OUT,1.4);poly(c,[s*22,-31,s*22+3,-26,s*22,-21,s*22-3,-26]);fs(c,'#c8443a',null)}
      line(c,0,-48,0,-76,OUT,2.6);line(c,0,-48,0,-76,'#4d566b',1.5);flag(c,0,-76,t,'#e2c25c',20,11);
      /* the chapter bell swings when a knight rides out */
      c.save();c.translate(26,-52);line(c,-5,0,5,0,OUT,3);line(c,-5,0,5,0,IRON,1.6);c.rotate(Math.sin(t*22)*open*.5);c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-4,-9,0,-9.5);c.quadraticCurveTo(4,-9,4,0);c.closePath();fs(c,BRASS,OUT,1.3);c.restore();c.restore()}
    else{c.save();c.translate(0,-16);rr(c,-32,-26,64,26,3);fs(c,WOOD2);poly(c,[4,0,32,0,32,-26,4,-26]);c.fillStyle='rgba(40,30,20,.2)';c.fill();courses(c,-31,31,-5,-25,6,'rgba(43,33,48,.3)');
      poly(c,[-38,-24,38,-24,24,-44,-24,-44]);fs(c,'#dcc47a');c.strokeStyle='rgba(120,80,20,.35)';c.lineWidth=1.2;c.beginPath();for(let i=-3;i<=3;i++){c.moveTo(i*12,-24);c.lineTo(i*7.5,-44)}c.stroke();poly(c,[-38,-24,38,-24,36,-21,-36,-21]);fs(c,'#a8823f',OUT,1.3);
      rr(c,-9,-18,18,18,9);fs(c,'#2b2130');const peek=.5+.5*Math.sin(t*1.3);if(peek>.6){ell(c,0,-6,6,5);fs(c,'#6d6a74',OUT,1.3);c.fillStyle='#ffe08a';ell(c,-2,-7,1.2,1.2);c.fill();ell(c,2,-7,1.2,1.2);c.fill()}
      for(const x of[-24,22]){ell(c,x,2,6,2.6);fs(c,'#8f8aa8',OUT,1.2)}line(c,-30,-20,-18,-8,'#9a9fab',1.6);c.setLineDash([2,2]);line(c,-30,-20,-18,-8,OUT,1);c.setLineDash([]);
      for(const b of[[12,3,1],[18,1,-1]]){c.save();c.translate(b[0],b[1]);c.rotate(b[2]*.4);line(c,-5,0,5,0,'#f3ecd9',2.4);ell(c,-5,0,1.6,1.6);fs(c,'#f3ecd9',OUT,.8);ell(c,5,0,1.6,1.6);fs(c,'#f3ecd9',OUT,.8);c.restore()}
      line(c,30,-44,30,-66,OUT,2.4);line(c,30,-44,30,-66,WOOD3,1.4);flag(c,30,-66,t,'#4f8a3a',16,9);glow(c,-20,-34,10,'255,200,90',.45);rr(c,-23,-38,6,8,1.5);fs(c,'#ffd27a',OUT,1.2);c.restore()}
    /* the palisade, with the gate in the middle that opens for a man */
    for(const x of[-28,-20,20,28]){line(c,x,2,x,-24,OUT,7.4);line(c,x,2,x,-24,'#9a6a38',5);poly(c,[x-2.6,-24,x+2.6,-24,x,-31]);fs(c,'#dcc9a0',OUT,1.4);line(c,x-2.4,-10,x+2.4,-10,'#5b3a22',1.4)}
    line(c,-30,-14,-18,-14,OUT,3.4);line(c,-30,-14,-18,-14,'#d9c48a',1.8);line(c,18,-14,30,-14,OUT,3.4);line(c,18,-14,30,-14,'#d9c48a',1.8);
    for(const s of[-1,1]){c.save();c.translate(s*14,0);c.rotate(-s*open*1.2);for(const x of[0,6]){line(c,s*x,2,s*x,-20,OUT,6.4);line(c,s*x,2,s*x,-20,WOOD,4.2);poly(c,[s*x-2.2,-20,s*x+2.2,-20,s*x,-26]);fs(c,'#dcc9a0',OUT,1.2)}line(c,0,-8,s*6,-8,'#5b3a22',1.6);c.restore()}
    if(open>0)glow(c,0,-10,18,'255,220,120',open*.6)},

  /* the Archers' gallery: a wall-walk on posts; archers loose in turn (q.ph = each one's share of the reload). Fire: braziers at both ends. Loft: a watch-tower */
  gallery(c,l,st){if(l>=3&&st.br==='b')return ballistaArt(c,st,false);const t=st.t,B=false,q=st.q||{},n=[0,2,3,4,4][B?4:l],w=[0,34,44,54,54][B?4:l],fire=l>=3&&!B,cloth=fire?'#8a4a3a':B?'#2f4a3e':'#3f8f4a',floor=-50;
    /* posts and braces */
    const px=n===2?[-w+8,w-8]:n===3?[-w+8,0,w-8]:[-w+8,-w*.33,w*.33,w-8];
    for(const x of px){line(c,x,2,x,floor,OUT,9);line(c,x,2,x,floor,WOOD3,6);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.2;c.beginPath();c.moveTo(x+1.5,0);c.lineTo(x+1.5,floor+4);c.stroke();
      line(c,x-14,floor+16,x,floor+2,OUT,4.6);line(c,x-14,floor+16,x,floor+2,'#9a6a38',2.6);line(c,x+14,floor+16,x,floor+2,OUT,4.6);line(c,x+14,floor+16,x,floor+2,'#9a6a38',2.6)}
    if(l>=2){c.save();c.translate(w+2,0);for(let i=0;i<5;i++){line(c,-6,-i*9,6,-i*9-5,OUT,3.2);line(c,-6,-i*9,6,-i*9-5,'#9a7a4a',1.6)}line(c,-7,2,-3,-44,OUT,3.4);line(c,-7,2,-3,-44,WOOD3,1.8);line(c,7,0,3,-46,OUT,3.4);line(c,7,0,3,-46,WOOD3,1.8);c.restore()}
    /* the floor, the railing, the archers */
    rr(c,-w-6,floor-10,2*w+12,11,2);fs(c,WOOD);poly(c,[-w-6,floor-10,w+6,floor-10,w+6,floor-7,-w-6,floor-7]);c.fillStyle='rgba(255,255,255,.12)';c.fill();c.strokeStyle='rgba(40,25,10,.4)';c.lineWidth=1.2;c.beginPath();for(let x=-w+2;x<w;x+=9){c.moveTo(x,floor-9);c.lineTo(x,floor)}c.stroke();
    for(let x=-w;x<=w;x+=11){line(c,x,floor-10,x,floor-22,OUT,3.2);line(c,x,floor-10,x,floor-22,WOOD2,1.6)}line(c,-w-3,floor-22,w+3,floor-22,OUT,3.6);line(c,-w-3,floor-22,w+3,floor-22,'#a8713c',2);
    for(let i=0;i<n;i++){const x=-w+10+(2*w-20)*(i/(n-1)),ph=q.ph?q.ph[i]||0:0;archer(c,x,floor-10,cloth,st.aim||0,Math.max(0,1-ph*4),fire)}
    /* the roof, or the loft */
    if(B){rr(c,-13,-108,26,58,3);fs(c,'#4a3424');poly(c,[2,-50,13,-50,13,-108,2,-108]);c.fillStyle='rgba(0,0,0,.25)';c.fill();courses(c,-12,12,-54,-106,8,'rgba(0,0,0,.3)');rr(c,-5,-96,10,10,2);fs(c,'#ffe08a',OUT,1.3);glow(c,0,-91,10,'255,200,90',.55);
      poly(c,[-20,-108,20,-108,0,-130]);fs(c,'#2b2130',OUT,1.6);archer(c,0,-108,'#2f4a3e',(st.aim||0)-.25,q.ph?Math.max(0,1-(q.ph[0]||0)*4):0,false);line(c,0,-130,0,-146,OUT,2.2);flag(c,0,-146,t,'#dfe5ee',13,7);
      for(const s of[-1,1]){poly(c,[s*(w+10),-74,s*16,-74,s*14,-90,s*(w+4),-90]);fs(c,'#3a3540');c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1.2;c.beginPath();for(let x=16;x<w+8;x+=8){c.moveTo(s*x,-74);c.lineTo(s*x-s*2,-90)}c.stroke()}
      for(const s of[-1,1]){line(c,s*(w+8),-74,s*(w+8),floor-22,OUT,3.4);line(c,s*(w+8),-74,s*(w+8),floor-22,WOOD3,1.8)}}
    else{const rh=fire?26:l>=2?24:20,rc=fire?'#6b2f2a':l>=2?'#8a4a3a':'#c9a25a';
      for(const s of[-1,1]){line(c,s*(w+8),floor-32-rh,s*(w+8),floor-22,OUT,3.6);line(c,s*(w+8),floor-32-rh,s*(w+8),floor-22,WOOD3,2)}
      poly(c,[-w-14,floor-32,w+14,floor-32,w+2,floor-32-rh,-w-2,floor-32-rh]);fs(c,rc);
      c.strokeStyle=l>=2?'rgba(0,0,0,.28)':'rgba(120,80,20,.38)';c.lineWidth=1.3;c.beginPath();if(l>=2)for(let y=floor-36;y>floor-30-rh;y-=5){const u=(floor-32-y)/rh,x=lerp(w+14,w+2,u);c.moveTo(-x,y);c.lineTo(x,y)}else for(let i=-4;i<=4;i++){c.moveTo(i*(w+14)/4,floor-32);c.lineTo(i*(w+2)/4,floor-32-rh)}c.stroke();
      poly(c,[-w-14,floor-32,w+14,floor-32,w+12,floor-28,-w-12,floor-28]);fs(c,fire?'#2e1a1f':l>=2?'#5a2e24':'#a8823f',OUT,1.3);
      if(fire){brazier(c,-w-10,floor-22,.85,t);brazier(c,w+10,floor-22,.85,t+1.3)}
      else{line(c,w+10,floor-32-rh,w+10,floor-52-rh,OUT,2);flag(c,w+10,floor-52-rh,t,cloth,13,7)}}},

  /* the Drum tower: a balcony with the drum and a drummer (q.beat = stroke). Hearth: a fire basket on top. War drum: a double drum, two drummers, banners */
  drum(c,l,st){const t=st.t,B=l>=3&&st.br==='b',q=st.q||{},h=[0,56,70,80][l],hearth=l>=3&&!B,timber=l===1,beat=q.beat||0;
    /* the tower */
    poly(c,[-22,0,22,0,18,-h,-18,-h]);fs(c,timber?WOOD:hearth?STONE2:STONE);poly(c,[4,0,22,0,18,-h,4,-h]);c.fillStyle=timber?'rgba(40,30,20,.18)':'rgba(45,45,95,.17)';c.fill();
    if(timber){courses(c,-20,20,-7,-h+3,7,'rgba(43,33,48,.3)');c.strokeStyle=WOOD3;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-14,-10);c.lineTo(12,-h+14);c.moveTo(14,-10);c.lineTo(-12,-h+14);c.stroke()}
    else courses(c,-20,20,-9,-h+4,9,'rgba(43,33,48,.28)',true);
    c.beginPath();c.moveTo(-7,0);c.lineTo(-7,-10);c.arc(0,-10,7,Math.PI,0);c.lineTo(7,0);c.closePath();fs(c,'#33242a');
    if(l>=2){rr(c,-5,-h*.55,10,12,5);fs(c,'#3b2a22');glow(c,0,-h*.55+6,8,'255,200,90',.4);c.fillStyle='#ffd27a';rr(c,-3,-h*.55+2,6,8,3);c.fill()}
    /* the balcony */
    rr(c,-30,-h-4,60,8,2);fs(c,timber?WOOD2:'#5f6b85',OUT,1.6);for(const x of[-28,-15,15,28]){line(c,x,-h-4,x,-h-16,OUT,3.2);line(c,x,-h-4,x,-h-16,timber?WOOD3:'#8d97a8',1.6)}line(c,-30,-h-16,30,-h-16,OUT,3.2);line(c,-30,-h-16,30,-h-16,timber?'#a8713c':'#c0c8d3',1.6);
    const dy=-h-6,dw=B?22:14,dh=B?12:9;
    /* the drum, side on: a red skin laced with gold, a rim each end */
    rr(c,-dw,dy-dh*2,dw*2,dh*2,3);fs(c,'#b8552f',OUT,1.8);c.strokeStyle=BRASS;c.lineWidth=1.4;c.beginPath();for(let x=-dw+4;x<dw;x+=7){c.moveTo(x,dy-dh*2+1);c.lineTo(x+4,dy-1)}c.stroke();
    ell(c,-dw,dy-dh,5,dh-1);fs(c,'#e9e2cf',OUT,1.4);ell(c,dw,dy-dh,5,dh-1);fs(c,'#e9e2cf',OUT,1.4);ell(c,dw,dy-dh,2.4,dh*.5);c.fillStyle='rgba(0,0,0,.12)';c.fill();
    if(beat>0){c.strokeStyle=`rgba(255,224,138,${beat*.8})`;c.lineWidth=2;ell(c,dw+1,dy-dh,6+(1-beat)*8,dh+(1-beat)*6);c.stroke()}
    const drummer=(x,s,ph)=>{c.save();c.translate(x,dy-dh*2+2);c.scale(s,s);rr(c,-5,-16,10,15,3);fs(c,B?'#6b2f2a':'#2f72b3',OUT,1.5);ell(c,0,-20,5.5,5.5);fs(c,'#f0c9a0',OUT,1.5);rr(c,-6,-25,12,4,2);fs(c,BRASS,OUT,1.2);
      const up=Math.max(0,Math.sin(beat*Math.PI+ph))*8;line(c,-6,-13,-12,-16-up,OUT,3.2);line(c,-6,-13,-12,-16-up,'#e9e2cf',1.6);line(c,6,-13,12,-16-(8-up),OUT,3.2);line(c,6,-13,12,-16-(8-up),'#e9e2cf',1.6);c.restore()};
    if(B){drummer(-dw-10,.8,0);drummer(dw+10,.8,1.6)}else drummer(0,.78,0);
    /* the roof, the hearth, the banners */
    if(hearth){rr(c,-18,-h-44,36,8,2);fs(c,'#3f3b47',OUT,1.5);for(const x of[-14,14]){line(c,x,-h-16,x,-h-40,OUT,3.4);line(c,x,-h-16,x,-h-40,'#5f6b85',1.8)}
      const f=.7+.3*Math.sin(t*11)*Math.sin(t*3.7);glow(c,0,-h-54,34,'255,150,50',.45*f+.25);c.fillStyle=`rgba(255,${140+f*60|0},50,.95)`;c.beginPath();c.moveTo(-13,-h-44);c.quadraticCurveTo(-15,-h-62,-5,-h-72-f*8);c.quadraticCurveTo(-1,-h-60,3,-h-70-f*6);c.quadraticCurveTo(12,-h-58,13,-h-44);c.closePath();c.fill();
      c.fillStyle='#ffe08a';c.beginPath();c.moveTo(-6,-h-44);c.quadraticCurveTo(-6,-h-56,0,-h-62-f*4);c.quadraticCurveTo(6,-h-54,6,-h-44);c.closePath();c.fill();
      for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;c.fillStyle=`rgba(60,55,65,${.35*(1-u)})`;ell(c,Math.sin(u*5+i)*10,-h-76-u*36,5+u*7,4+u*5);c.fill()}}
    else{const rh=B?28:22;for(const s of[-1,1]){line(c,s*26,-h-16-rh,s*26,-h-16,OUT,3.4);line(c,s*26,-h-16-rh,s*26,-h-16,timber?WOOD3:'#5f6b85',1.8)}
      poly(c,[-32,-h-16-rh,32,-h-16-rh,0,-h-38-rh]);fs(c,B?'#6b2f2a':timber?'#c9a25a':'#8a4a3a');poly(c,[2,-h-16-rh,32,-h-16-rh,0,-h-38-rh]);c.fillStyle='rgba(0,0,50,.16)';c.fill();poly(c,[-32,-h-16-rh,32,-h-16-rh,30,-h-13-rh,-30,-h-13-rh]);fs(c,B?'#2e1a1f':timber?'#a8823f':'#5a2e24',OUT,1.3);
      if(B){for(const s of[-1,1]){line(c,s*28,-h-16-rh,s*28,-h-40-rh,OUT,2.2);flag(c,s*28,-h-40-rh,t+s,'#c8443a',16,9)}line(c,0,-h-38-rh,0,-h-52-rh,OUT,2.2);ell(c,0,-h-53-rh,3.5,3.5);fs(c,BRASS,OUT,1.4)}
      else{line(c,0,-h-38-rh,0,-h-56-rh,OUT,2.2);flag(c,0,-h-56-rh,t,timber?'#2f72b3':'#e2c25c',15,8)}}}
});

/* ----- the men of the Muster yard (origin = feet, facing right; a = walk phase, k = attack swing 0..1) ----- */
const TROOP_ART={
  levy(c,a,k,t){const bob=Math.abs(Math.sin(a))*1.2,sw=swing(k),s=Math.sin(a)*6;
    for(const q of[[-3.5,s],[3.5,-s]]){line(c,q[0],-12,q[0]+q[1],-1,OUT,6);line(c,q[0],-12,q[0]+q[1],-1,'#4a3a2e',3.8);rr(c,q[0]+q[1]-3.5,-3,8,4,1.5);fs(c,'#2f2420',OUT,1.1)}
    c.translate(0,-bob);rr(c,-7,-30,14,19,3);fs(c,'#8b6a3c',OUT,1.6);line(c,-6,-20,6,-20,'#5b3a22',1.6);rr(c,-2,-21,4,3,.8);fs(c,'#c8a060',OUT,.8);
    ell(c,0,-35,5.8,5.8);fs(c,'#f0c9a0',OUT,1.5);c.beginPath();c.arc(0,-36.5,6.4,Math.PI*1.02,Math.PI*1.98);c.lineTo(5,-33);c.lineTo(-5,-33);c.closePath();fs(c,'#6b4526',OUT,1.3);
    c.fillStyle=OUT;ell(c,2.2,-35.5,1,1.1);c.fill();
    c.save();c.translate(7,-24);c.rotate(-.3+sw*1.1);line(c,-4,-2,-2,16,OUT,5.4);line(c,-4,-2,-2,16,'#9a7a4a',3.2);line(c,0,0,sw*8+8,-14-sw*10,OUT,4);line(c,0,0,sw*8+8,-14-sw*10,'#9a7a4a',2.2);
    const ex=sw*8+8,ey=-14-sw*10;poly(c,[ex-1.6,ey+1,ex+1.6,ey-1,ex+6,ey-9]);c.fillStyle='#cfd4dc';c.fill();c.strokeStyle=OUT;c.lineWidth=1;c.stroke();c.restore()},
  arms(c,a,k,t){const bob=Math.abs(Math.sin(a))*1.2,sw=swing(k),s=Math.sin(a)*6;
    for(const q of[[-3.5,s],[3.5,-s]]){line(c,q[0],-12,q[0]+q[1],-1,OUT,6.4);line(c,q[0],-12,q[0]+q[1],-1,'#5f6679',4);rr(c,q[0]+q[1]-3.5,-3,8,4,1.5);fs(c,'#2f2420',OUT,1.1)}
    c.translate(0,-bob);rr(c,-7.5,-31,15,20,3);fs(c,'#8f9aae',OUT,1.6);c.strokeStyle='rgba(43,33,48,.35)';c.lineWidth=1;c.beginPath();for(let y=-29;y<-13;y+=3){c.moveTo(-6,y);c.lineTo(6,y)}c.stroke();rr(c,-7,-22,14,3,1);fs(c,'#7a4a22',OUT,1);
    ell(c,0,-36,5.8,5.8);fs(c,'#f0c9a0',OUT,1.5);c.beginPath();c.moveTo(-8,-37);c.quadraticCurveTo(0,-47,8,-37);c.lineTo(9,-35);c.lineTo(-9,-35);c.closePath();fs(c,'#c5ccd8',OUT,1.4);c.fillStyle=OUT;ell(c,2.2,-35.5,1,1.1);c.fill();
    c.save();c.translate(-8,-24);c.beginPath();c.moveTo(-6,-8);c.lineTo(6,-8);c.lineTo(6,1);c.quadraticCurveTo(5,7,0,10);c.quadraticCurveTo(-5,7,-6,1);c.closePath();fs(c,'#2f72b3',OUT,1.8);ell(c,0,0,2,2);fs(c,BRASS,OUT,.9);c.restore();
    c.save();c.translate(8,-25);c.rotate(.5-sw*2.2);line(c,0,0,0,9,OUT,5);line(c,0,0,0,9,'#8f9aae',3.2);c.translate(0,9);c.rotate(sw*2.6);line(c,0,3,0,-3,'#7a4a22',2.6);poly(c,[-2.2,-4,2.2,-4,1.4,-22,0,-25,-1.4,-22]);fs(c,'#f3f6fb',OUT,1.2);rr(c,-5,-5,10,2.6,1);fs(c,BRASS,OUT,1);c.restore()},
  knight(c,a,k,t){const bob=Math.abs(Math.sin(a))*1.3,sw=swing(k),s=Math.sin(a)*7;c.scale(1.12,1.12);
    for(const q of[[-4,s],[4,-s]]){line(c,q[0],-13,q[0]+q[1],-1,OUT,7.2);line(c,q[0],-13,q[0]+q[1],-1,'#9aa3b2',4.8);rr(c,q[0]+q[1]-4,-3.5,9,4.5,1.5);fs(c,'#4a5266',OUT,1.2);ell(c,q[0]+q[1]*.5,-8,2.6,2.6);fs(c,'#dfe4ec',OUT,1)}
    c.translate(0,-bob);poly(c,[-8.5,-33,8.5,-33,10,-14,-10,-14]);fs(c,'#d3dae5',OUT,1.6);poly(c,[1,-33,8.5,-33,10,-14,1,-14]);c.fillStyle='rgba(40,50,95,.2)';c.fill();line(c,-5,-30,-5.5,-18,'rgba(255,255,255,.8)',1.4);
    rr(c,-8,-20,16,3.6,1.2);fs(c,'#7a4a22',OUT,1.1);poly(c,[0,-30,3,-26,0,-22,-3,-26]);fs(c,BRASS,OUT,.9);
    rr(c,-3.5,-37,7,4.5,1.4);fs(c,'#8f9aae',OUT,1.1);c.beginPath();c.arc(0,-42,7,Math.PI,0);c.lineTo(7,-36);c.quadraticCurveTo(0,-33,-7,-36);c.closePath();fs(c,'#d3dae5',OUT,1.4);rr(c,-1,-43,8,2.6,1);c.fillStyle='#1b1020';c.fill();line(c,2,-40,2,-37,'#1b1020',1);line(c,4.6,-40,4.6,-37.3,'#1b1020',1);
    c.beginPath();c.moveTo(0,-49);c.quadraticCurveTo(-9,-59,-15+Math.sin(t*3)*1.5,-47);c.quadraticCurveTo(-8,-51,-1,-47.5);c.closePath();fs(c,'#d1483b',OUT,1.3);
    c.save();c.translate(-9,-25);c.beginPath();c.moveTo(-7,-10);c.lineTo(7,-10);c.lineTo(7,1);c.quadraticCurveTo(6,9,0,14);c.quadraticCurveTo(-6,9,-7,1);c.closePath();fs(c,'#e2c25c',OUT,2);poly(c,[0,-6,3,-1,0,6,-3,-1]);fs(c,'#c8443a',null);c.restore();
    c.save();c.translate(9,-27);c.rotate(.45-sw*2.3);line(c,0,0,0,10,OUT,5.8);line(c,0,0,0,10,'#9aa3b2',3.8);c.translate(0,10);c.rotate(.15+sw*3);line(c,0,4,0,-4,'#7a4a22',3);poly(c,[-2.6,-5,2.6,-5,1.7,-30,0,-34,-1.7,-30]);fs(c,'#f3f6fb',OUT,1.3);rr(c,-6,-6.5,12,3,1.2);fs(c,BRASS,OUT,1.1);c.restore()},
  hound(c,a,k,t){const run=Math.sin(a),lunge=swing(k)*5,col='#6d6a74',col2='#55525c';c.translate(lunge,0);
    for(const q of[[-9,run],[-4,-run],[6,-run],[10,run]]){line(c,q[0],-9,q[0]+q[1]*4,-1,OUT,4.6);line(c,q[0],-9,q[0]+q[1]*4,-1,col2,2.6)}
    ell(c,0,-13,12,6);fs(c,col,OUT,1.8);c.fillStyle=col2;ell(c,-2,-11,9,3);c.fill();
    c.save();c.translate(-11,-15);c.rotate(-.6+Math.sin(t*9)*.4);line(c,0,0,-8,-6,OUT,4.2);line(c,0,0,-8,-6,col,2.4);c.restore();
    c.save();c.translate(12,-16);c.rotate(swing(k)*.5);ell(c,0,0,7,5.2);fs(c,col,OUT,1.6);poly(c,[-4,-4,-6,-11,0,-5]);fs(c,col,OUT,1.1);poly(c,[2,-4,5,-11,6,-4]);fs(c,col,OUT,1.1);
      poly(c,[5,1,13,2,5,4]);fs(c,col2,OUT,1.3);c.fillStyle='#f3ecd9';for(const x of[7,9.5,12]){poly(c,[x,2,x+1,4,x+2,2]);c.fill()}c.fillStyle='#ffe08a';ell(c,3,-2,1.6,1.6);c.fill();c.fillStyle=OUT;ell(c,3.4,-2,.7,.7);c.fill();c.restore()}
};
/* the rally flag on the road: a pole, a pennant in the yard's colour, a ring of trodden ground */
function drawRally(c,t,col,moving){c.fillStyle='rgba(40,30,20,.22)';ell(c,0,2,18,7);c.fill();if(moving){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.setLineDash([5,4]);c.lineDashOffset=-t*14;ell(c,0,1,16,6.5);c.stroke();c.setLineDash([])}
  line(c,0,2,0,-30,OUT,3.4);line(c,0,2,0,-30,WOOD3,1.8);ell(c,0,-31,2.4,2.4);fs(c,BRASS,OUT,1);flag(c,0,-30,t,col,16,9)}

/* ----- the engines of the road, in the living world ----- */
const ENGINE_ART={
  /* the Powder barge: a flat hull, three brass mortars, a furled sail, a crew; it rocks on the current. q.flash = mortar flash, q.load = ramming the next charge */
  barge(c,q,t){const rock=Math.sin(t*1.3)*.03,bob=Math.sin(t*1.3+1)*1.2;
    c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.8;for(let i=0;i<3;i++){const u=((t*.25+i/3)%1);c.globalAlpha=1-u;ell(c,0,8,30+u*34,13+u*16);c.stroke()}c.globalAlpha=1;
    c.save();c.translate(0,bob);c.rotate(rock);
    /* hull, bow at the top; planks, a dark waterline */
    poly(c,[-24,36,-26,-10,-16,-40,0,-50,16,-40,26,-10,24,36,0,42]);fs(c,'#5b3a22',OUT,2.6);poly(c,[-22,32,-24,-10,-15,-38,0,-47,15,-38,24,-10,22,32,0,38]);fs(c,WOOD3,null);
    c.strokeStyle='rgba(40,25,10,.45)';c.lineWidth=1.3;c.beginPath();for(let y=-30;y<32;y+=8){const w=y<-10?22-(-10-y)*.6:22;c.moveTo(-w,y);c.lineTo(w,y)}c.stroke();
    poly(c,[-17,28,-18,-8,-11,-32,0,-40,11,-32,18,-8,17,28,0,32]);fs(c,'#a8784a',OUT,1.6);c.strokeStyle='rgba(40,25,10,.3)';c.lineWidth=1;c.beginPath();for(const x of[-10,-4,2,8]){c.moveTo(x,-30);c.lineTo(x,28)}c.stroke();
    /* three mortars on blocks, pointing up and a little over the bow */
    for(let k=0;k<3;k++){const y=-20+k*18,f=q.flash?q.flash[k]||0:0,rc=f*3;rr(c,-9,y-5,18,11,3);fs(c,'#3b2a22',OUT,1.5);c.save();c.translate(0,y-6+rc);c.rotate(-.35);rr(c,-6,-16,12,18,5);fs(c,'#d9a94a',OUT,1.6);rr(c,-6,-16,12,4,2);fs(c,'#f2d16b',OUT,1.3);ell(c,0,-16,5,2.4);c.fillStyle='rgba(0,0,0,.55)';c.fill();
      if(f>0){glow(c,0,-20,18+f*10,'255,200,120',f);c.fillStyle=`rgba(255,240,180,${f})`;ell(c,0,-20,4+f*4,3+f*3);c.fill()}c.restore()}
    /* kegs, the mast with its furled sail, the lantern, the crew */
    for(const k of[[-14,18],[-14,8]]){rr(c,k[0]-5,k[1]-6,10,12,3);fs(c,'#8c5c30',OUT,1.3);line(c,k[0]-5,k[1]-2,k[0]+5,k[1]-2,'#3f3b47',1.2);line(c,k[0]-5,k[1]+2,k[0]+5,k[1]+2,'#3f3b47',1.2)}
    line(c,13,-4,13,-62,OUT,5.4);line(c,13,-4,13,-62,'#9a7a4a',3);line(c,-2,-50,28,-50,OUT,4.4);line(c,-2,-50,28,-50,'#9a7a4a',2.2);rr(c,-1,-49,28,7,3);fs(c,'#e9e2cf',OUT,1.4);c.strokeStyle='#9a7a4a';c.lineWidth=1;c.beginPath();for(const x of[6,13,20]){c.moveTo(x,-49);c.lineTo(x,-42)}c.stroke();
    line(c,13,-62,13,-70,OUT,2);flag(c,13,-70,t,'#c8443a',12,7);
    glow(c,0,-54,16,'255,220,120',.7+.2*Math.sin(t*5));rr(c,-4,-60,8,10,2);fs(c,'#f4c542',OUT,1.4);c.fillStyle='rgba(255,255,255,.5)';rr(c,-2,-58,4,6,1);c.fill();
    const load=q.load||0;const crew=(x,y,cap,arm)=>{c.save();c.translate(x,y);rr(c,-4,-12,8,11,2.5);fs(c,'#5f5a66',OUT,1.3);ell(c,0,-15,4.2,4.2);fs(c,'#f0c9a0',OUT,1.2);c.beginPath();c.arc(0,-16.5,4.6,Math.PI*1.05,Math.PI*1.95);c.lineTo(3,-13);c.lineTo(-3,-13);c.closePath();fs(c,cap,OUT,1.1);
      line(c,-4,-9,-8-arm*4,-5-arm*8,OUT,3);line(c,-4,-9,-8-arm*4,-5-arm*8,'#f0c9a0',1.5);c.restore()};
    crew(-12,30,'#d1483b',0);crew(10,22,'#d1483b',load);c.restore()},
  /* the Clan trebuchet on its crag: A-frames, an arm with a sling (long end) and a boulder counterweight (short end), a windlass, a banner, three crew.
     q.arm = arm angle (rest, thrown, winding back), q.loaded = stone in the sling, q.wind = windlass turn */
  treb(c,q,t){
    /* the crag it stands on */
    shadow(c,52,12,8);poly(c,[-50,8,-42,-18,-26,-34,-4,-40,22,-32,42,-16,52,8]);fs(c,'#8490a2');poly(c,[4,8,4,-40,22,-32,42,-16,52,8]);c.fillStyle='rgba(20,30,70,.2)';c.fill();c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(-32,-6);c.lineTo(-14,-16);c.lineTo(-18,4);c.moveTo(20,-12);c.lineTo(28,2);c.stroke();
    c.beginPath();c.moveTo(-34,-20);c.lineTo(-26,-34);c.lineTo(-4,-40);c.lineTo(22,-32);c.lineTo(28,-26);c.quadraticCurveTo(18,-30,14,-24);c.quadraticCurveTo(4,-32,-2,-26);c.quadraticCurveTo(-12,-34,-18,-26);c.quadraticCurveTo(-26,-30,-34,-20);c.closePath();fs(c,'#fff');
    const base=-30,px=6,py=base-46,a=q.arm==null?.95:q.arm;
    /* the frames and the axle */
    for(const dx of[-16,28]){for(const s of[-1,1]){line(c,dx+s*15,base+4,px+(dx-6)*.35,py+2,OUT,7);line(c,dx+s*15,base+4,px+(dx-6)*.35,py+2,WOOD3,4.2)}line(c,dx-12,base-14,dx+12,base-14,OUT,4.2);line(c,dx-12,base-14,dx+12,base-14,'#9a6a38',2.4)}
    line(c,px-24,py+2,px+12,py+2,OUT,8);line(c,px-24,py+2,px+12,py+2,'#5a4030',5);c.fillStyle='rgba(255,255,255,.6)';rr(c,px-24,py-2,36,3,1.5);c.fill();
    /* the windlass and the banner */
    c.save();c.translate(-30,base-6);ell(c,0,0,6,6);fs(c,'#5a4030',OUT,1.6);c.rotate(q.wind||0);for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,0,0,11,0,OUT,3.2);line(c,0,0,11,0,'#9a7a4a',1.8)}c.restore();
    line(c,36,base-14,36,base-72,OUT,3);line(c,36,base-14,36,base-72,WOOD3,1.6);flag(c,36,base-72,t,'#3a6fc0',22,12);
    /* the clan: one at the windlass, one by the frame, one on the rock */
    const man=(x,y,s,arm)=>{c.save();c.translate(x,y);c.scale(s,s);rr(c,-4.5,-13,9,12,2.5);fs(c,'#3a5f9a',OUT,1.3);rr(c,-4.5,-13,9,3,1);fs(c,'#b89360',OUT,1);ell(c,0,-16.5,4.4,4.4);fs(c,'#f0c9a0',OUT,1.2);c.beginPath();c.arc(0,-18,4.8,Math.PI,0);c.closePath();fs(c,'#9a9fab',OUT,1.1);
      line(c,-4,-9,-8-arm*3,-6-arm*7,OUT,3);line(c,-4,-9,-8-arm*3,-6-arm*7,'#f0c9a0',1.5);c.restore()};
    man(-40,base+6,.9,Math.max(0,Math.sin((q.wind||0)*2)));man(-8,base+8,.85,0);man(46,base+6,.8,.2);
    /* the arm: short end holds the counterweight, long end the sling; the stone sits in the sling while loaded */
    const ca=Math.cos(a),sa=Math.sin(a),lx=px+ca*64,ly=py+sa*64,sx=px-ca*22,sy=py-sa*22;
    line(c,sx,sy,lx,ly,OUT,8.5);line(c,sx,sy,lx,ly,'#9a7a4a',5.4);line(c,sx+1,sy-1,lx+1,ly-1,'rgba(255,255,255,.18)',1.4);
    ell(c,sx,sy+10,15,13);fs(c,'#8490a2',OUT,2.2);c.strokeStyle='rgba(43,33,48,.6)';c.lineWidth=1.4;c.beginPath();c.moveTo(sx-12,sy+2);c.lineTo(sx+12,sy+15);c.moveTo(sx+12,sy+2);c.lineTo(sx-12,sy+15);c.moveTo(sx,sy-3);c.lineTo(sx,sy+23);c.moveTo(sx-15,sy+9);c.lineTo(sx+15,sy+9);c.stroke();c.fillStyle='rgba(255,255,255,.5)';ell(c,sx-5,sy+4,4,2.4);c.fill();
    if(q.loaded){line(c,lx,ly,lx+ca*5,ly+sa*5+16,'#b89360',1.6);line(c,lx,ly,lx+ca*5+4,ly+sa*5+14,'#b89360',1.6);ell(c,lx+ca*5,ly+sa*5+20,13,11);fs(c,'#9fb4c8',OUT,2.2);c.fillStyle='rgba(255,255,255,.7)';ell(c,lx+ca*5-4,ly+sa*5+16,5,3.5);c.fill();c.strokeStyle='rgba(40,60,90,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(lx+ca*5-8,ly+sa*5+18);c.lineTo(lx+ca*5+2,ly+sa*5+24);c.stroke()}
    else{line(c,lx,ly,lx+ca*8,ly+sa*8+10,'#b89360',1.6)}
    ell(c,px,py+2,5,5);fs(c,'#c5ccd8',OUT,1.5)}
};
/* the boulder the trebuchet throws, in the air and rolling (rot) */
function drawBoulder(c,x,y,rot,dead){c.save();c.translate(x,y);c.rotate(rot);if(dead){ell(c,0,0,15,13);fs(c,'#3a3540',OUT,2.2);for(const q of[[-6,-4,.42],[5,-5,.38],[0,5,.4],[-7,6,.3],[8,4,.32]])drawSkull(c,q[0],q[1],q[2]);glow(c,0,0,22,'255,120,60',.8)}
  else{ell(c,0,0,15,13);fs(c,'#9fb4c8',OUT,2.2);c.strokeStyle='rgba(40,60,90,.35)';c.lineWidth=2;c.beginPath();c.moveTo(-9,-4);c.lineTo(2,3);c.moveTo(4,-8);c.lineTo(8,6);c.stroke();c.fillStyle='rgba(255,255,255,.7)';ell(c,-4,-4,6,4);c.fill()}c.restore()}
/* the King's crown on a crowned tower: gold, a glow, the King's pennant */
function drawCrown(c,top,t){const y=-top-20+Math.sin(t*1.8)*2;glow(c,0,y,18,'255,224,138',.35+.15*Math.sin(t*3));poly(c,[-10,y+5,-10,y-6,-5,y-1,0,y-9,5,y-1,10,y-6,10,y+5]);fs(c,'#ffd24d',OUT,1.6);rr(c,-10,y+3,20,4,1.5);fs(c,'#e2a730',OUT,1.3);c.fillStyle='#e8574b';ell(c,0,y-1,2.2,2.2);c.fill();
  line(c,14,y+6,14,y-22,OUT,2.2);line(c,14,y+6,14,y-22,'#4d566b',1.2);flag(c,14,y-22,t,'#c8443a',13,7)}
