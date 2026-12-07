/* ================= art for 0505r-sitekinds.js =================
   the Midge and the Carrion fly (MIDGE_ART, helpers mdA_); blessed and cursed build sites and Gorrath out of the lava (siteBlessBase, siteCurseBase,
   siteLive, siteIcon, lavaRisePool, lavaRiseFront, helpers grA_). Nothing runs at load; drawing never rolls the battle's dice */

/* the Midge (living) and the Carrion fly (dead) */
/* MIDGE_ART(c,a,k,t,P,D): origin = middle of the body, facing right (+x), y up is negative; fits about x -12..12, y -16..6.
   The wings beat 24 times a second: in the game's 32-frame cache (2 s) that alternates up and down, so the picture buzzes.
   Every colour goes through REMAP (silhouettes); translucency is globalAlpha so a silhouette keeps it. Nothing rolls dice */
function mdA_c(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function mdA_e(c,x,y,rx,ry,col,rot){c.fillStyle=mdA_c(col);c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);c.fill()}
function mdA_L(c,pts,col,lw){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=mdA_c(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function mdA_Q(c,x0,y0,cx,cy,x1,y1,col,lw){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.strokeStyle=mdA_c(col);c.lineWidth=lw;c.lineCap='round';c.stroke()}
/* the blur of the beat: a pale fan between the two ends of the stroke */
function mdA_fan(c,x,y,g0,g1,r,col,al){const ga=c.globalAlpha;c.globalAlpha=ga*al;c.beginPath();c.moveTo(x,y);c.arc(x,y,r,g0,g1);c.closePath();c.fillStyle=mdA_c(col);c.fill();c.globalAlpha=ga}
/* one wing from its root (x,y), pointing along angle g: a glassy leaf with a vein (torn along the back edge in the dead world) */
function mdA_wing(c,x,y,g,L,W,D,al,crisp){const ga=c.globalAlpha;c.save();c.translate(x,y);c.rotate(g);c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(L*.28,-W*.78,L*.92,-W*.66,L,-W*.05);
  if(!D)c.bezierCurveTo(L*.96,W*.42,L*.36,W*.5,0,0);
  else{c.lineTo(L*.86,W*.26);c.lineTo(L*.74,W*.02);c.lineTo(L*.62,W*.42);c.lineTo(L*.48,W*.16);c.lineTo(L*.34,W*.44);c.lineTo(L*.2,W*.26);c.closePath()}
  c.globalAlpha=ga*al;c.fillStyle=mdA_c(D?'#ddd5ae':'#eef8ff');c.fill();
  if(crisp){c.globalAlpha=ga*Math.min(1,al*1.25);c.strokeStyle=mdA_c(OUT);c.lineWidth=.85;c.lineJoin='round';c.stroke();
    c.globalAlpha=ga*al*.9;mdA_Q(c,.6,-.2,L*.45,-W*.42,L*.86,-W*.18,D?'#8f8865':'#8fb8d4',.55);
    if(!D){c.globalAlpha=ga*.85;mdA_e(c,L*.42,-W*.28,L*.16,W*.11,'#ffffff',-.08)}}
  c.restore();c.globalAlpha=ga}
/* thin legs dangling under the thorax */
function mdA_legs(c,t,D){const sw=Math.sin(t*TAU*2)*.35;
  for(const q of[[.4,1.8,-1.2,4.8],[1.9,2.3,1.1,5.4],[3.4,1.9,3.9,5]]){const x1=q[2]+sw,y1=q[3];mdA_L(c,[q[0],q[1],(q[0]+x1)/2-.3,(q[1]+y1)/2+.2,x1,y1],OUT,1.15)}}
function MIDGE_ART(c,a,k,t,P,D){t=t||0;D=!!D;P=P||{};const ga=c.globalAlpha;
  /* the beat: b = 1 wings up, -1 wings back; the body bobs a little with it and hovers */
  const b=Math.cos(t*TAU*24),u=(b+1)/2,by=Math.sin(t*TAU*2)*.7+b*.22,pitch=Math.sin(t*TAU)*.05;
  c.save();c.translate(0,by);c.rotate(pitch);
  const WX=1.4,WY=-3.4,gUp=-1.7,gDn=-2.72,g=gDn+(gUp-gDn)*u,L=10.4,W=4.3;
  /* behind the body: the blur fan, the far wing (a step behind the near one), the legs */
  mdA_fan(c,WX,WY,gDn-.14,gUp+.12,L*.96,D?'#d6cea4':'#e6f4ff',D?.2:.26);
  mdA_wing(c,WX-.7,WY+.3,g-.34,L*.9,W*.95,D,.42,false);
  mdA_legs(c,t,D);
  /* the abdomen: amber with dark stripes (dead: bloated, bone-pale, sickly bands and a bruise) */
  const ax=D?-4.5:-4.3,ay=D?1.2:1.2,arx=D?6.9:6.2,ary=D?5.6:4.6,ar=D?-.24:-.3,ca=Math.cos(ar),sa=Math.sin(ar);
  /* the tail tip */
  const tx=ax-ca*arx*.96,ty=ay-sa*arx*.96;c.beginPath();c.moveTo(tx+1.2,ty-1.3);c.lineTo(tx-1.5,ty+.9);c.lineTo(tx+1.6,ty+1.2);c.closePath();fs(c,D?'#6e6650':'#4a2812',OUT,1);
  c.beginPath();c.ellipse(ax,ay,arx,ary,ar,0,TAU);fs(c,D?'#ddd3b2':'#f2ad32',OUT,1.6);
  c.save();c.beginPath();c.ellipse(ax,ay,arx,ary,ar,0,TAU);c.clip();
  mdA_e(c,ax+1,ay+ary*.95,arx*1.1,ary*.62,D?'rgba(90,96,50,.3)':'rgba(150,60,0,.3)',ar);
  const band=(d,col,w)=>{const px=ax+ca*d,py=ay+sa*d;mdA_Q(c,px-sa*-9,py+ca*-9,px+ca*-.9,py+sa*-.9,px-sa*9,py+ca*9,col,w)};
  if(!D){band(1.5,'#6b3414',1.8);band(-1.6,'#6b3414',1.8);band(-4.5,'#6b3414',1.5)}
  else{band(1.4,'#97a070',1.7);band(-2.4,'#97a070',1.5);mdA_e(c,ax-1.6,ay+2.4,2.6,1.6,'rgba(120,80,110,.3)',ar)}
  mdA_e(c,ax+.6,ay-ary*.52,arx*.5,ary*.22,D?'rgba(255,253,240,.75)':'#ffe3a0',ar);
  c.restore();
  /* the thorax */
  c.beginPath();c.ellipse(2.2,-1.1,3.9,3.7,-.2,0,TAU);fs(c,D?'#b8b09a':'#b4621a',OUT,1.5);
  mdA_e(c,1.4,-3,2,1,D?'rgba(255,250,235,.55)':'#f2a84a',-.2);
  /* the head and its feelers */
  mdA_Q(c,6.4,-3,7,-5.6,8.4,-6.8,OUT,1.05);mdA_Q(c,7.6,-2.8,9.2,-4.6,10.6,-5.3,OUT,1.05);
  if(!D){mdA_e(c,8.4,-6.8,.75,.75,OUT);mdA_e(c,10.6,-5.3,.75,.75,OUT)}else mdA_e(c,8.4,-6.8,.6,.6,OUT);
  c.beginPath();c.ellipse(6.3,-.1,3.2,3.1,0,0,TAU);fs(c,D?'#4a3a36':'#5a3216',OUT,1.4);
  /* the proboscis */
  if(!D)mdA_Q(c,8.4,1.6,10.4,2.4,10.9,4.4,OUT,1.25);
  else mdA_Q(c,8.2,1.8,10.2,3.2,10.3,5.2,OUT,1.3);
  /* the big eye */
  if(!D){c.beginPath();c.ellipse(7.2,-.8,2.9,3.1,.1,0,TAU);fs(c,'#86d83e',OUT,1.2);
    c.save();c.beginPath();c.ellipse(7.2,-.8,2.9,3.1,.1,0,TAU);c.clip();mdA_e(c,8.4,.9,2.6,2.2,'rgba(30,90,20,.42)');c.restore();
    mdA_e(c,6.3,-2.1,1,.85,'#ffffff')}
  else{glow(c,7.2,-.8,7,'255,40,30',.55+.15*Math.sin(t*TAU*2));c.beginPath();c.ellipse(7.2,-.8,2.9,3.1,.1,0,TAU);fs(c,'#d8302a',OUT,1.2);
    c.save();c.beginPath();c.ellipse(7.2,-.8,2.9,3.1,.1,0,TAU);c.clip();mdA_e(c,8.4,.9,2.6,2.2,'rgba(90,0,10,.45)');c.restore();
    mdA_e(c,6.4,-2,.9,.8,'#ffd9c9')}
  /* the near wing, glassy, over the body */
  mdA_wing(c,WX,WY,g,L,W,D,.62,true);
  if(D){/* a drip off the tail */const dp=((t*.5+.3)%1+1)%1;c.globalAlpha=ga*(1-dp);mdA_e(c,tx+.2,ty+2+dp*4,.7,.95,'#7a8a3a');c.globalAlpha=ga}
  c.restore();c.globalAlpha=ga}

/* blessed and cursed build sites, Gorrath out of the lava */
/* ---------- small maths: no dice, everything is seeded by position (and moved by t) ---------- */
function grA_h(x,y,i){const s=Math.sin(x*12.9898+y*78.233+i*37.719)*43758.5453;return s-Math.floor(s)}
function grA_cl(u){return u<0?0:u>1?1:u}
function grA_sm(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}

/* ---------- the two kinds' colours (built on first use) ----------
   bless: pale gold and white; curse: black and violet. Hollowed world: bless is bone and old gold, curse black with blood-red light */
function grA_pal(kind,dz){const P=grA_pal.P||(grA_pal.P={
    bless:{tint:'rgba(255,238,170,.34)',s0:'#f8f2df',s1:'#efcf6e',sl:'rgba(92,64,20,.85)',st:'#f2e9cf',stS:'rgba(150,110,40,.24)',pl:'#d9cba4',
      mark:'#f4c843',markL:'#b07814',padM:'rgba(190,132,30,.55)',glow:'255,212,110',mote:'#fff0a8',ring:'255,232,150',tw:'#ffffff'},
    blessD:{tint:'rgba(236,226,206,.16)',s0:'#e6dfc8',s1:'#d4bc76',sl:'rgba(36,14,16,.85)',st:'#e6dfc8',stS:'rgba(70,40,30,.3)',pl:'#b8b09a',
      mark:'#dcc078',markL:'#7a5a30',padM:'rgba(214,194,150,.45)',glow:'255,226,186',mote:'#fff0d6',ring:'255,232,200',tw:'#fff8ea'},
    curse:{tint:'rgba(34,8,56,.46)',s0:'#2c2236',s1:'#4d3666',sl:'#120a18',st:'#3c3048',stS:'#231a2c',
      mark:'#dc9cff',markL:'#7a2cc0',padM:'rgba(160,80,240,.42)',glow:'176,80,255',mote:'#c48cff',ring:'186,110,255',
      crack:'rgba(150,60,230,.4)',crackD:'#22102c',crackC:'#e8bcff',cc:'236,196,255',eye:'#d9a0ff'},
    curseD:{tint:'rgba(18,0,6,.5)',s0:'#1e1216',s1:'#3e1a22',sl:'#070204',st:'#2e1a20',stS:'#160a0e',
      mark:'#ff5a4a',markL:'#8e1418',padM:'rgba(220,40,40,.4)',glow:'255,36,36',mote:'#ff6a5a',ring:'255,70,60',
      crack:'rgba(210,20,30,.42)',crackD:'#1a0507',crackC:'#ffa090',cc:'255,150,130',eye:'#ff6a5a'}});
  return P[kind+(dz?'D':'')]}

/* ---------- shared pieces ---------- */
/* the shadow and the flat pad (the tower's foot stands on it: it stays plain) */
function grA_pad(c,x,y,th,dz,P){c.fillStyle=dz?'rgba(10,0,4,.34)':'rgba(40,30,20,.28)';ell(c,x,y+3,35,15);c.fill();
  ell(c,x,y,31,13);c.fillStyle=th.plot;c.fill();c.fillStyle=P.tint;c.fill();c.strokeStyle='rgba(43,33,48,.5)';c.lineWidth=1.5;c.stroke()}
/* a faint mark cut in the pad round the + (blessed: a sun; cursed: a plain ring) */
function grA_padMark(c,x,y,P,sun){c.strokeStyle=P.padM;c.lineWidth=1.5;ell(c,x,y,13.5,5.6);c.stroke();if(!sun)return;c.beginPath();
  for(let i=0;i<8;i++){const a=i*TAU/8+.39,ca=Math.cos(a),sa=Math.sin(a);c.moveTo(x+ca*16.5,y+sa*6.9);c.lineTo(x+ca*21,y+sa*8.8)}c.stroke()}
/* the ring of ten stones, two colours turn about */
function grA_ring(c,x,y,P){c.lineWidth=1.3;c.strokeStyle=P.sl;for(let i=0;i<10;i++){const a=i*TAU/10+.3;c.fillStyle=i%2?P.s1:P.s0;ell(c,x+Math.cos(a)*31,y+Math.sin(a)*13,4.7,3.3);c.fill();c.stroke()}}
/* snow (or the dead world's grey ash-snow) on the back stones */
function grA_ringSnow(c,x,y,dz){c.fillStyle=dz?'#d6cccc':'#ffffff';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10+.3;if(Math.sin(a)>.2)continue;const sx=x+Math.cos(a)*31,sy=y+Math.sin(a)*13-1.6;c.moveTo(sx+3.8,sy);c.ellipse(sx,sy,3.8,1.7,0,0,TAU)}c.fill()}
/* a small skull lying on its side, and a bone */
function grA_skull(c,x,y,s,dz){c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.18);const b=dz?BONE:'#efe7d2';
  c.beginPath();c.arc(0,-2,9,Math.PI*.85,Math.PI*.15);c.lineTo(5,8);c.lineTo(-5,8);c.closePath();fs(c,b,OUT,1.6/s*1.1);
  c.fillStyle=OUT;ell(c,-3.6,-1.5,2.6,3);c.fill();ell(c,3.6,-1.5,2.6,3);c.fill();poly(c,[0,2,-1.4,5,1.4,5]);c.fill();
  line(c,-2,6,-2,8,OUT,1.1);line(c,1.6,6,1.6,8,OUT,1.1);c.restore()}

/* ---------- the blessed site's shrine stone: a stele with a carved sun, at the back on the left (it peeks out beside a tower) ---------- */
function grA_stele(c,bx,by,P,dz,land){const sand=!dz&&land==='dunes',ash=land==='ash';
  c.fillStyle='rgba(30,20,10,.28)';ell(c,bx+2.5,by+1,10,3.4);c.fill();
  c.beginPath();c.moveTo(bx-6.5,by);c.lineTo(bx-6.5,by-17);c.arc(bx,by-17,6.5,Math.PI,0);c.lineTo(bx+6.5,by);c.closePath();
  fs(c,sand?'#ecd096':P.st,OUT,1.8);c.save();c.clip();c.fillStyle=P.stS;c.fillRect(bx+2.6,by-25,5,26);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(bx-5.2,by-21,1.8,17);c.restore();
  rr(c,bx-7.5,by-2.6,15,4.6,2);fs(c,ash&&!dz?'#8f8792':P.pl,OUT,1.4);
  /* the carved sun */
  c.strokeStyle=P.markL;c.lineWidth=1.2;c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8;c.moveTo(bx+Math.cos(a)*3.7,by-13+Math.sin(a)*3.7);c.lineTo(bx+Math.cos(a)*5.4,by-13+Math.sin(a)*5.4)}c.stroke();
  ell(c,bx,by-13,2.8,2.8);fs(c,P.mark,P.markL,1)}
/* the cursed site's crooked standing stone with a rune, at the back on the right */
function grA_menhir(c,bx,by,P,dz,land){c.fillStyle='rgba(10,0,10,.32)';ell(c,bx,by+1,7.5,3);c.fill();
  c.save();c.translate(bx,by);c.rotate(.16);
  poly(c,[-6.5,1,-7.5,-12,-5,-22,-1,-27,3,-25,4.6,-17,6.2,-6,5.5,1]);fs(c,P.st,OUT,1.8);
  poly(c,[2.3,1,3,-12,3,-25,4.6,-17,6.2,-6,5.5,1]);c.fillStyle=P.stS;c.fill();
  line(c,-4.5,-9,-3.5,-17,'rgba(255,255,255,.14)',1.6);
  /* the rune: a fork pointing down */
  glow(c,0,-14,15,P.glow,.55);
  c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(0,-21);c.lineTo(0,-8);c.moveTo(0,-13);c.lineTo(-3.4,-9);c.moveTo(0,-13);c.lineTo(3.4,-9);c.moveTo(-2.6,-18.5);c.lineTo(2.6,-18.5);
  c.strokeStyle=P.crackD;c.lineWidth=3;c.stroke();c.strokeStyle=P.mark;c.lineWidth=1.5;c.stroke();c.restore()}
/* the rune's strokes in the site's frame (for the live pulse: the stone leans .16) */
function grA_runePath(c,bx,by){const C=.98723,S=.15932,m=(px,py)=>c.moveTo(bx+px*C-py*S,by+px*S+py*C),l=(px,py)=>c.lineTo(bx+px*C-py*S,by+px*S+py*C);
  m(0,-21);l(0,-8);m(0,-13);l(-3.4,-9);m(0,-13);l(3.4,-9);m(-2.6,-18.5);l(2.6,-18.5)}
/* the cursed ground's cracks: from under the pad out through the ring (left, front, right) */
function grA_crackPath(c,x,y){c.moveTo(x-12,y+1);c.lineTo(x-17,y+3.2);c.lineTo(x-21,y+1.2);c.lineTo(x-26,y+3.8);c.lineTo(x-30,y+1);c.lineTo(x-34,y+2.8);c.lineTo(x-38.5,y+1.2);c.moveTo(x-26,y+3.8);c.lineTo(x-28.5,y+7.5);
  c.moveTo(x+3,y+7);c.lineTo(x+6.5,y+10.4);c.lineTo(x+10,y+10.8);c.lineTo(x+12.5,y+13.8);c.lineTo(x+16,y+14.4);c.lineTo(x+17.2,y+16);c.moveTo(x+10,y+10.8);c.lineTo(x+14.5,y+9.6);
  c.moveTo(x+19,y+2);c.lineTo(x+23,y+4.8);c.lineTo(x+27,y+3.4);c.lineTo(x+31,y+6.6);c.lineTo(x+35,y+5.2);c.lineTo(x+39,y+8);c.moveTo(x+31,y+6.6);c.lineTo(x+32,y+10.4)}
function grA_cracks(c,x,y,P){c.lineCap='round';c.lineJoin='round';c.beginPath();grA_crackPath(c,x,y);
  c.strokeStyle=P.crack;c.lineWidth=4.6;c.stroke();c.strokeStyle=P.crackD;c.lineWidth=2.3;c.stroke();c.strokeStyle=P.crackC;c.lineWidth=.95;c.stroke()}

/* ---------- the lands' touches ---------- */
function grA_daisy(c,x,y,col,mid){c.fillStyle=col;c.beginPath();for(let i=0;i<5;i++){const a=i*TAU/5-.3,px=x+Math.cos(a)*2.2,py=y+Math.sin(a)*1.6;c.moveTo(px+1.5,py);c.ellipse(px,py,1.5,1.2,0,0,TAU)}c.fill();
  c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=.8;c.stroke();c.fillStyle=mid;ell(c,x,y,1.2,1);c.fill()}
function grA_candle(c,x,y){c.fillStyle='rgba(10,0,4,.35)';ell(c,x+1,y+.5,3.4,1.3);c.fill();rr(c,x-1.9,y-7,3.8,7.5,1.2);fs(c,BONE,OUT,1.1);line(c,x-.6,y-6.6,x-.6,y-3.2,'#fff8ea',.9);
  glow(c,x,y-10,8,'255,200,120',.75);c.fillStyle='#ffb24a';c.beginPath();c.moveTo(x-1.8,y-7.6);c.quadraticCurveTo(x-1.9,y-10.8,x,y-13);c.quadraticCurveTo(x+1.9,y-10.8,x+1.8,y-7.6);c.closePath();c.fill();
  c.fillStyle='#fff3cc';ell(c,x,y-9,.9,1.4);c.fill()}
function grA_reeds(c,x,y,dz,dark){const st=dz||dark?'#1a1214':'#4f6a34',hd=dz?'#3a2a26':dark?'#2a2030':'#6b4626';c.lineCap='round';
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-.5,y-7,x-1.5,y-13);c.moveTo(x+2.5,y);c.quadraticCurveTo(x+2.5,y-9,x+3,y-16);c.moveTo(x+4.5,y);c.quadraticCurveTo(x+5.5,y-5,x+7,y-9);
  c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle=st;c.lineWidth=1.4;c.stroke();
  c.fillStyle=hd;c.strokeStyle=OUT;c.lineWidth=1;for(const q of[[-1.2,-13,-.1],[3,-16,.05]]){c.save();c.translate(x+q[0],y+q[1]);c.rotate(q[2]);ell(c,0,-2.5,1.5,3.6);c.fill();c.stroke();c.restore()}}
function grA_puddle(c,x,y,dz,curse){ell(c,x,y,8.5,3.2);fs(c,dz?'#3a0508':curse?'#26302c':'#3d6c5c',dz?'#140406':'#2a3a2e',1.3);
  c.fillStyle=dz?'#7a0e12':curse?'rgba(176,96,255,.55)':'#6aa088';ell(c,x-2,y-.8,4,1.1);c.fill()}
function grA_lotus(c,x,y){c.fillStyle='#5f9a4c';ell(c,x+2.5,y+.6,3.4,1.3);c.fill();c.fillStyle='#fbf3f6';c.strokeStyle='rgba(43,33,48,.6)';c.lineWidth=.8;
  for(const a of[-.9,0,.9]){c.save();c.translate(x,y);c.rotate(a);ell(c,0,-2.4,1.2,2.6);c.fill();c.stroke();c.restore()}c.fillStyle='#f4c843';ell(c,x,y-.6,1,.8);c.fill()}
function grA_drift(c,x,y,w,dz){c.beginPath();c.moveTo(x-w,y+1.5);c.quadraticCurveTo(x-w*.2,y-4,x+w,y+1.5);c.quadraticCurveTo(x,y+3.2,x-w,y+1.5);c.closePath();
  c.fillStyle=dz?'#9c9484':'#f6e0aa';c.fill();c.strokeStyle=dz?'rgba(30,20,20,.45)':'rgba(150,100,40,.45)';c.lineWidth=1;c.stroke()}
function grA_shard(c,x,y,dz,curse,s){s=s||1;poly(c,[x-3.5*s,y+1,x-1.5*s,y-9*s,x+1*s,y-5*s,x+3*s,y-11*s,x+4.5*s,y+1]);fs(c,dz?'#120a0e':'#1c1822',OUT,1.3);
  line(c,x-1.2*s,y-6*s,x-.6*s,y-1,curse?(dz?'#a3151a':'#a070e0'):(dz?'#5a2a30':'#7d7488'),1.2);line(c,x+2.9*s,y-8.5*s,x+3.3*s,y-2,curse?(dz?'#ff5a4a':'#d6a8ff'):(dz?'#6a3a3e':'#a9a1ad'),1)}
function grA_ember(c,x,y,dz){glow(c,x,y,6,dz?'255,40,30':'255,130,40',.7);c.fillStyle=dz?'#ff5a4a':'#ffb347';ell(c,x,y,1.3,1);c.fill()}
function grA_crystal(c,x,y,dz,curse){if(curse){poly(c,[x-3,y+1,x-2,y-7,x,y-11,x+2,y-6,x+3,y+1]);fs(c,dz?'rgba(200,190,195,.9)':'rgba(206,176,255,.9)',dz?'#3a2028':'#4a3a78',1.3);
    line(c,x-.6,y-8,x-.4,y-1,dz?'#ff6a5a':'#ffffff',1);poly(c,[x+2,y+1,x+3.4,y-5,x+5,y+1]);fs(c,dz?'rgba(180,170,175,.9)':'rgba(186,150,250,.9)',dz?'#3a2028':'#4a3a78',1.1);return}
  c.lineCap='round';c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(x-Math.cos(a)*4,y-4-Math.sin(a)*4);c.lineTo(x+Math.cos(a)*4,y-4+Math.sin(a)*4)}
  c.strokeStyle=dz?'#5a4a50':'#7fa6c8';c.lineWidth=3;c.stroke();c.strokeStyle=dz?'#e6dfe0':'#ffffff';c.lineWidth=1.4;c.stroke()}
function grA_snowCap(c,x,y,w,dz,tilt){c.save();c.translate(x,y);c.rotate(tilt||0);c.beginPath();c.moveTo(-w,1);c.quadraticCurveTo(-w*.9,-3,-w*.2,-3.6);c.quadraticCurveTo(w*.7,-3.8,w,1);
  c.quadraticCurveTo(w*.6,3.2,w*.25,1.4);c.quadraticCurveTo(0,3.8,-w*.35,1.6);c.quadraticCurveTo(-w*.7,3,-w,1);c.closePath();fs(c,dz?'#d6cccc':'#fbfdff',dz?'#6a4a50':'#8fa6bd',1.2);c.restore()}

/* under: before the standing stone; over: after it */
function grA_land(c,x,y,kind,dz,land,over){const B=kind==='bless',sx=B?x-33.5:x+34,sy=y-6;
  if(land==='vale'){if(!over)return;
    if(B){c.fillStyle=dz?'#5d5947':'#6aa83e';ell(c,sx-2.2,sy-22.6,4.6,2.3);c.fill();c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=1;c.stroke();c.fillStyle=dz?'#7a7560':'#a8d868';ell(c,sx-3,sy-23.4,2,.9);c.fill();
      if(!dz){grA_daisy(c,x+25,y+12,'#ffffff','#f4c843');grA_daisy(c,x+33,y+5.5,'#fff7d6','#f4a52a');grA_daisy(c,x-14,y+15,'#ffffff','#f4c843')}}
    else{c.fillStyle=dz?'#3a3b2f':'#35502c';ell(c,sx-4,sy+.5,5,2);c.fill();ell(c,sx+4.5,sy+1.2,3.2,1.6);c.fill();
      c.lineCap='round';c.beginPath();c.moveTo(x-31,y+7);c.quadraticCurveTo(x-39,y+5,x-38,y-3);c.quadraticCurveTo(x-37,y-7,x-33.5,y-6);
      c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();c.strokeStyle=dz?'#140c0e':'#2a2030';c.lineWidth=1.4;c.stroke();
      c.fillStyle=dz?'#140c0e':'#2a2030';poly(c,[x-37.4,y+4.6,x-40.2,y+5.2,x-38.6,y+2.6]);c.fill();poly(c,[x-38.6,y-1.6,x-41,y-3.2,x-38.4,y-4.4]);c.fill();poly(c,[x-34,y+7.2,x-34.6,y+9.8,x-32.2,y+8.4]);c.fill()}
    return}
  if(land==='fen'){if(B){if(!over)grA_puddle(c,x+27,y+11,dz,false);else{grA_reeds(c,sx-4.5,sy+8,dz,false);if(!dz)grA_lotus(c,x+27.5,y+10.6)}}
    else{if(!over)grA_puddle(c,x+25,y+12.5,dz,true);else grA_reeds(c,x+31.5,y+12,dz,true)}return}
  if(land==='dunes'){if(!over){grA_drift(c,sx+(B?3:-4),sy+2.2,B?11:9,dz);grA_drift(c,x+(B?26:27),y+13.5,8,dz)}
    else if(B){/* the sun disc on the stele's head */const cy=sy-25;c.strokeStyle=dz?'#7a5a30':'#b07814';c.lineWidth=1.6;c.lineCap='round';c.beginPath();
      for(let i=0;i<10;i++){const a=i*TAU/10-Math.PI/2;c.moveTo(sx+Math.cos(a)*5.4,cy+Math.sin(a)*5.4);c.lineTo(sx+Math.cos(a)*7.8,cy+Math.sin(a)*7.8)}c.stroke();
      ell(c,sx,cy,5,5);fs(c,dz?'#dcc078':'#f7cf4a',OUT,1.5);c.fillStyle=dz?'rgba(255,248,230,.5)':'rgba(255,250,210,.7)';ell(c,sx-1.5,cy-1.6,1.8,1.4);c.fill()}
    return}
  if(land==='frost'){if(!over){grA_ringSnow(c,x,y,dz);return}
    if(B){grA_snowCap(c,sx,sy-21.5,7,dz,0);grA_crystal(c,x+27,y+12,dz,false)}else{grA_snowCap(c,sx+2.6,sy-25.4,5.2,dz,.3);grA_crystal(c,x+27,y+12,dz,true)}return}
  if(land==='ash'){if(!over){c.fillStyle=dz?'rgba(70,50,56,.6)':'rgba(120,112,126,.55)';ell(c,sx+(B?1.5:-1.5),sy+2,8.5,2.6);c.fill();return}
    if(B){grA_shard(c,x+28,y+11.5,dz,false,1);grA_ember(c,x-38,y+5,dz);grA_ember(c,x+35,y+4,dz)}
    else{grA_shard(c,x+27,y+12,dz,true,1);grA_shard(c,x-35,y+7,dz,true,.75);grA_ember(c,x-29,y+.5,dz);grA_ember(c,x+31,y+4,dz)}return}}

/* ---------- the two bases: painted once into the ground, in place of plotBase ---------- */
function siteBlessBase(c,x,y,th,dz,land){const P=grA_pal('bless',dz);c.save();c.lineCap='round';c.lineJoin='round';
  grA_pad(c,x,y,th,dz,P);grA_padMark(c,x,y,P,true);grA_ring(c,x,y,P);grA_land(c,x,y,'bless',dz,land,false);
  glow(c,x-33.5,y-19,20,P.glow,.32);grA_stele(c,x-33.5,y-6,P,dz,land);grA_land(c,x,y,'bless',dz,land,true);
  if(dz){grA_candle(c,land==='fen'?x+34:x+25,land==='fen'?y+5:y+12.5);grA_candle(c,x-14,y+15.5)}
  c.restore()}
function siteCurseBase(c,x,y,th,dz,land){const P=grA_pal('curse',dz);c.save();c.lineCap='round';c.lineJoin='round';
  grA_pad(c,x,y,th,dz,P);grA_padMark(c,x,y,P,false);grA_cracks(c,x,y,P);grA_ring(c,x,y,P);grA_land(c,x,y,'curse',dz,land,false);
  grA_menhir(c,x+34,y-6,P,dz,land);grA_land(c,x,y,'curse',dz,land,true);
  grA_skull(c,x-21,y+11.5,.6,dz);c.restore()}

/* ---------- every frame, on the ground under the towers: at most 4 draws a site ----------
   bless: the shrine's light breathes, a ring of light swells out from the stones, motes of light rise off the rim, the carved sun twinkles.
   curse: the rune's glow throbs, the cracks and the rune flare together, violet wisps curl up out of the cracks, the skull's eyes smoulder */
function siteLive(c,x,y,kind,dz,land,t){const P=grA_pal(kind,dz),sd=grA_h(x,y,0)*TAU;
  if(kind==='bless'){const sx=x-33.5,sy=y-19,p=.5+.5*Math.sin(t*2.1+sd);
    glow(c,sx,sy+2,13+p*6,P.glow,.2+.26*p);                                                                     /* 1 */
    const q=(t*.38+sd*.16)%1,r=32+q*9;c.strokeStyle=`rgba(${P.ring},${(.6*(1-q)*(q<.12?q/.12:1)).toFixed(3)})`;c.lineWidth=2.6-1.8*q;ell(c,x,y,r,r*.42);c.stroke();   /* 2 */
    c.beginPath();for(let i=0;i<4;i++){const ph=(t*.42+i*.25+sd*.05)%1,a=i===0?-2.8:i===1?2.45:i===2?.75:-.25,
        mx=x+Math.cos(a)*31+Math.sin(t*1.7+i*2.3)*2.2,my=y+Math.sin(a)*13-4-ph*30,mr=.3+2*Math.sin(ph*Math.PI);c.moveTo(mx+mr,my);c.arc(mx,my,mr,0,TAU)}
    c.fillStyle=P.mote;c.fill();                                                                                /* 3 */
    const w=Math.pow(Math.max(0,Math.sin(t*1.3+sd)),6)*3.4;if(w>.25){c.fillStyle=P.tw;poly(c,[sx,sy-6.5-w,sx+w*.32,sy-6.5-w*.32,sx+w,sy-6.5,sx+w*.32,sy-6.5+w*.32,sx,sy-6.5+w,sx-w*.32,sy-6.5+w*.32,sx-w,sy-6.5,sx-w*.32,sy-6.5-w*.32]);c.fill()}  /* 4 */
    return}
  const mx=x+34,my=y-6,p=Math.max(0,Math.sin(t*2.3+sd)),f=.3+.7*p*p;
  glow(c,mx+2.2,my-13.8,13+p*6,P.glow,.25+.35*p);                                                              /* 1 */
  c.lineCap='round';c.lineJoin='round';c.beginPath();grA_crackPath(c,x,y);grA_runePath(c,mx,my);c.strokeStyle=`rgba(${P.cc},${f.toFixed(3)})`;c.lineWidth=1.9;c.stroke();   /* 2 */
  c.beginPath();for(let i=0;i<3;i++){const ph=(t*.33+i*.333+sd*.05)%1,bx=i===0?x-31:i===1?x+13:x+33,by=i===0?y+1:i===1?y+14:y+5,
      sw=Math.sin(t*2.2+i*2.1)*4,y0=by-2-ph*20,l=11*Math.sin(ph*Math.PI);if(l<1)continue;c.moveTo(bx+sw*.3,y0);c.quadraticCurveTo(bx+sw,y0-l*.5,bx-sw*.5,y0-l)}
  c.strokeStyle=`rgba(${P.ring},.5)`;c.lineWidth=2.2;c.stroke();                                              /* 3 */
  const e=.35+.65*p;c.fillStyle=P.eye;c.globalAlpha=e;c.beginPath();c.moveTo(x-23.2,y+10.9);c.ellipse(x-23.9,y+10.9,.9,1.1,0,0,TAU);c.moveTo(x-18.6,y+10.1);c.ellipse(x-19.5,y+10.1,.9,1.1,0,0,TAU);c.fill();c.globalAlpha=1}  /* 4 */

/* ---------- the same site small, for the Almanac and the info card: centred at 0,0, about 1.6 times, the pad empty ---------- */
function siteIcon(c,kind,dz,land,t){const T=dz?DTHEMES:THEMES,th=T[land]||T.vale;c.save();c.scale(1.6,1.6);
  (kind==='curse'?siteCurseBase:siteBlessBase)(c,0,11,th,dz,land);siteLive(c,0,11,kind,dz,land,t||0);c.restore()}

/* ================= Gorrath out of the lava =================
   the lava bulges under a crust that splits (u 0..0.2), he rises (the game lowers and clips his picture at the pool's centre line y: only the lava
   is drawn here), steps out, and the pool crusts over and fades (cool 0..1).
   At the game's scale (1.2) his picture is x -38..+66 (the hammer) and 105 to 113 high, so the pool is 104 x 40 (narrower would cut his hammer
   through the rock) and the collar over the cut line is flat from x-46 to x+46, thinning out to +-56 */
function grA_lp(dz){const Q=grA_lp.Q||(grA_lp.Q={l:{rim:'#1d1418',cr:'#3b2c2e',crH:'#5e4a4c',m0:'#b8380f',m1:'#e2551c',m2:'#ff8a2a',m3:'#ffd36b',g:'255,130,40',gl:'255,214,120'},
    d:{rim:'#0e0305',cr:'#2a0e12',crH:'#4a1c22',m0:'#3a0608',m1:'#6e0a0e',m2:'#b8161c',m3:'#ff5a4a',g:'255,36,30',gl:'255,110,90'}});return dz?Q.d:Q.l}
/* the crust's seams, the same each time for a pool at x,y */
function grA_seams(c,x,y,RX,RY){c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+grA_h(x,y,i+60)*.7;let px=x+Math.cos(a)*RX*.16,py=y+Math.sin(a)*RY*.16;c.moveTo(px,py);
    for(let j=1;j<4;j++){const q=.16+j*.27,b=a+(grA_h(x,y,i*7+j)-.5)*.6;px=x+Math.cos(b)*RX*q;py=y+Math.sin(b)*RY*q;c.lineTo(px,py)}}}
/* how much of him shows above the surface (the drips must stay on him): the least of (1-u)^2*90 and the game's
   (1-v)^2*h*ES*1.25 = (1-v)^2*158 with v=(u-.2)/.8 (0505r-sitekinds.js: hidden until u .2) */
function grA_vis(u){const v=grA_cl((u-.2)/.8);return 105-Math.max((1-u)*(1-u)*90,158*(1-v)*(1-v))}
function lavaRisePool(c,x,y,u,cool,dz,t){cool=cool||0;if(cool>=1)return;const Q=grA_lp(dz);
  const b=grA_sm(u/.2),s=u<.2?.55+.45*b:1,k=grA_sm(cool*2),fade=cool<.55?1:grA_sm((1-cool)/.45),hot=1-cool,
    RX=52*s,RY=20*s,fl=.5+.5*Math.sin(t*7.3)*Math.sin(t*3.1),rising=u>=.2&&u<1;
  c.save();c.globalAlpha=fade;c.lineCap='round';c.lineJoin='round';
  glow(c,x,y-6,(46+30*s)*(1-k*.4),Q.g,(.16+.36*b*(1-grA_sm((u-.28)/.22))+.06*fl)*hot*hot);   /* bright while it bulges and bursts, then low: a strong light here washes him out (the game's bloom picks it up) */
  /* the rim of crust the lava pushed aside, lumps on it */
  ell(c,x,y+1.5,RX+4,RY+3);c.fillStyle=Q.rim;c.fill();
  c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+.4+grA_h(x,y,i)*.45,lx=x+Math.cos(a)*(RX+3),ly=y+1.5+Math.sin(a)*(RY+2.2),lr=(4.2+grA_h(x,y,i+9)*2.8)*s;c.moveTo(lx+lr,ly);c.ellipse(lx,ly,lr,lr*.55,0,0,TAU)}
  c.fillStyle=Q.cr;c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
  /* molten: three heats */
  ell(c,x,y,RX,RY*.94);c.fillStyle=Q.m1;c.fill();
  ell(c,x-2,y-.8,RX*.74*(1-k*.45)*(.97+.03*fl),RY*.66*(1-k*.45));c.fillStyle=Q.m2;c.fill();
  if(k<.98){ell(c,x-5,y-2.5,RX*.4*(1-k)*(.9+.1*fl),RY*.28*(1-k));c.fillStyle=Q.m3;c.fill()}
  /* after he is out: the crust closes over it, the seams glow a while */
  if(k>0){c.globalAlpha=fade*k;ell(c,x,y,RX*.97,RY*.91);c.fillStyle=Q.cr;c.fill();
    c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+.5,px=x+Math.cos(a)*RX*.5,py=y+Math.sin(a)*RY*.5;c.moveTo(px+RX*.2,py);c.ellipse(px,py,RX*.2,RY*.2,0,0,TAU)}c.fillStyle=Q.crH;c.fill();
    c.globalAlpha=fade*grA_cl(hot*1.6);grA_seams(c,x,y,RX,RY);c.strokeStyle=Q.m2;c.lineWidth=2.8;c.stroke();c.strokeStyle=Q.m3;c.lineWidth=1.1;c.stroke();c.globalAlpha=fade}
  /* rings of the lava moving away from him */
  if(u>=.18&&cool<.3){const ra=u<1?1:1-cool/.3;c.lineWidth=1.8;for(let i=0;i<2;i++){const ph=(t*.75+i*.5)%1,r=26+ph*(RX-28);c.strokeStyle=`rgba(${Q.gl},${(.75*(1-ph)*ra).toFixed(3)})`;ell(c,x,y,r,r*RY/RX);c.stroke()}}
  /* the bulge: a skin of crust lifting, its cracks brightening, then split and pushed aside as his head comes through */
  if(u<.2){const dr=11+19*b,dh=3+13*b,dy=y-1;c.beginPath();c.moveTo(x-dr,dy);c.bezierCurveTo(x-dr*.8,dy-dh*1.33,x+dr*.8,dy-dh*1.33,x+dr,dy);c.ellipse(x,dy,dr,dr*.34,0,0,Math.PI);c.closePath();
    fs(c,Q.cr,OUT,1.6);c.fillStyle=Q.crH;ell(c,x-dr*.3,dy-dh*.72,dr*.3,dh*.17+.5);c.fill();
    c.beginPath();c.moveTo(x-1,dy-dh);c.lineTo(x-dr*.35,dy-dh*.55);c.lineTo(x-dr*.55,dy+1);c.moveTo(x-1,dy-dh);c.lineTo(x+dr*.25,dy-dh*.5);c.lineTo(x+dr*.6,dy-dh*.2);c.moveTo(x+dr*.25,dy-dh*.5);c.lineTo(x+dr*.2,dy+2);
    c.strokeStyle=Q.m3;c.lineWidth=.7+2.6*b*b;c.globalAlpha=fade*(.45+.55*b);c.stroke();c.globalAlpha=fade;
    c.beginPath();c.ellipse(x,dy,dr,dr*.34,0,.1,Math.PI-.1);c.strokeStyle=Q.m3;c.lineWidth=1.8;c.stroke()}
  else if(u<.34){const sp=grA_sm((u-.2)/.14),a=1-sp;c.globalAlpha=fade*a;
    for(const sg of[-1,1]){c.save();c.translate(x+sg*(9+sp*22),y-2+sp*4);c.rotate(sg*(.35+sp*.7));const w=14*(1-sp*.4),h=10*(1-sp*.5);
      c.beginPath();c.moveTo(-w*.5*sg,0);c.quadraticCurveTo(-w*.4*sg,-h,w*.5*sg,-h*.6);c.lineTo(w*.6*sg,1);c.closePath();fs(c,Q.cr,OUT,1.4);
      line(c,-w*.5*sg,0,w*.55*sg,1,Q.m3,1.5);c.restore()}c.globalAlpha=fade}
  /* the back of the swell round his waist (the front is in lavaRiseFront) */
  if(rising){const r1=40+2*Math.sin(t*5);c.beginPath();c.ellipse(x,y-.5,r1,11,0,Math.PI,TAU);c.strokeStyle=Q.m2;c.lineWidth=5;c.stroke();c.strokeStyle=Q.m3;c.lineWidth=2;c.stroke()}
  /* bubbles, more while it bulges */
  if(k<.6){const n=u<.2?5:3;c.beginPath();let pops=null;for(let i=0;i<n;i++){const a=grA_h(x,y,i+10)*TAU,q=.6+.3*grA_h(x,y,i+20),bx=x+Math.cos(a)*RX*q,by=y+Math.sin(a)*RY*q*.85,
        ph=(t*(1.05+.27*i)+grA_h(x,y,i+30))%1,r=(1.3+3.8*ph)*s;if(ph<.86){c.moveTo(bx+r,by);c.arc(bx,by,r,Math.PI,0);c.closePath()}else(pops||(pops=[])).push(bx,by,r)}
    c.fillStyle=Q.m2;c.fill();c.strokeStyle=Q.m0;c.lineWidth=1;c.stroke();
    if(pops){c.beginPath();for(let i=0;i<pops.length;i+=3){const r=pops[i+2]*1.5;c.moveTo(pops[i]+r,pops[i+1]);c.ellipse(pops[i],pops[i+1],r,r*.45,0,0,TAU)}c.strokeStyle=Q.m3;c.lineWidth=1.3;c.stroke()}}
  c.restore()}

/* over him while he rises: lava light, heat and sparks, spray, lava running off him, a molten collar round his waist hiding the cut line at y
   (y-7..y+9 across x-46..x+46). The collar swells from u .15 to .23, so he must stay wholly under (115 or more) until u .2, as 0505r-sitekinds.js does */
function lavaRiseFront(c,x,y,u,dz,t){const Q=grA_lp(dz),f=1-grA_sm((u-.9)/.1);if(f<=0)return;
  const s=u<.2?.55+.45*grA_sm(u/.2):1,vis=grA_vis(u),up=grA_sm((u-.14)/.1),hc=grA_sm((u-.15)/.08);
  c.save();c.globalAlpha=f;c.lineCap='round';c.lineJoin='round';
  if(up>0)glow(c,x,y-12,44,Q.g,.26*up*(1-grA_sm((u-.3)/.2)));
  /* the column of heat and sparks (strongest near u .3) */
  const col=Math.sin(Math.PI*grA_cl((u-.13)/.34));
  if(col>.01){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,y,0,y-160);g.addColorStop(0,`rgba(${Q.g},${(.28*col).toFixed(3)})`);g.addColorStop(1,`rgba(${Q.g},0)`);
    c.fillStyle=g;c.beginPath();c.moveTo(x-32,y);c.lineTo(x-14,y-160);c.lineTo(x+14,y-160);c.lineTo(x+32,y);c.closePath();c.fill();c.restore();
    c.globalAlpha=f*col;c.beginPath();for(let i=0;i<12;i++){const ph=(t*1.45+i*.083+grA_h(x,y,i+40))%1,sx=x+(grA_h(x,y,i+50)-.5)*48*(1+ph*.5)+Math.sin(t*4+i)*3,sy=y-6-ph*140,r=.5+1.9*(1-ph);
      c.moveTo(sx+r,sy);c.arc(sx,sy,r,0,TAU)}c.fillStyle=Q.m3;c.fill();c.globalAlpha=f}
  /* the spray as he breaks through: drops thrown up and out to both sides */
  const q=grA_cl((u-.17)/.26);if(q>0&&q<1){for(let pass=0;pass<2;pass++){const k=pass?.5:1;c.beginPath();for(let i=0;i<8;i++){const sd=(i<4?-1:1)*(.35+(i%4)*.22),h=Math.sin(q*Math.PI)*(12+(i%3)*8)*(1.1-Math.abs(sd)*.4),
        dx=x+sd*(30+q*34),dy=y-4-h+q*q*10,r=(2.8-q*1.6)*k;c.moveTo(dx+r,dy);c.ellipse(dx,dy,r,r*1.3,0,0,TAU)}c.fillStyle=pass?Q.m3:Q.m2;c.fill()}}
  /* lava running down him, only where he is above the surface */
  if(vis>50&&u<.95){const top=y-Math.min(vis-20,46);let h0=0,h1=0,h2=0;c.beginPath();for(let i=0;i<3;i++){const dx=x+(i===0?-14:i===1?2:15),ph=(t*.62+i*.37)%1,y0=top+(i%2)*6,dy=y0+ph*(y-7-y0),l=5+(i%2)*3;
      c.moveTo(dx,dy-l);c.lineTo(dx,dy);if(i===0)h0=dy;else if(i===1)h1=dy;else h2=dy}c.strokeStyle=Q.m2;c.lineWidth=2.6;c.stroke();
    c.beginPath();c.moveTo(x-12.1,h0);c.ellipse(x-14,h0,1.9,2.4,0,0,TAU);c.moveTo(x+3.9,h1);c.ellipse(x+2,h1,1.9,2.4,0,0,TAU);c.moveTo(x+16.9,h2);c.ellipse(x+15,h2,1.9,2.4,0,0,TAU);c.fillStyle=Q.m3;c.fill()}
  /* the collar: flat-topped from x-46 to x+46, thinning out to +-56 */
  const cw=46*s,ce=cw+10;
  if(hc>0){for(let pass=0;pass<2;pass++){c.beginPath();let px0=x-ce,py0=y+1.5;c.moveTo(px0,py0);for(let i=1;i<=14;i++){const px=x-ce+i*ce/7,d=Math.abs(px-x),e=grA_sm((ce-d)/12),py=y+1.5-(6.4+1.8*Math.sin(i*1.9+t*6.5))*e*hc;
      c.quadraticCurveTo(px0,py0,(px0+px)/2,(py0+py)/2);px0=px;py0=py}c.lineTo(px0,py0);
    if(pass===0){c.ellipse(x,y+1.5,ce,8*s,0,0,Math.PI);c.closePath();c.fillStyle=Q.m2;c.fill();c.strokeStyle=Q.m0;c.lineWidth=1.4;c.stroke()}else{c.strokeStyle=Q.m3;c.lineWidth=2.2;c.stroke()}}
  c.fillStyle=Q.m1;c.beginPath();c.ellipse(x,y+3.6,cw*.82,4.4*s,0,0,Math.PI);c.fill()}
  /* the pool's near lip */
  c.beginPath();c.ellipse(x,y+1.5,52*s+4,20*s+3,0,.25,Math.PI-.25);c.strokeStyle=Q.rim;c.lineWidth=3.4;c.stroke();
  c.restore()}
