/* ================= drawing helpers ================= */
const OUT='#2b2130';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function ell(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU)}
function poly(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function fs(c,fill,stroke,lw){if(REMAP){if(typeof fill==='string')fill=REMAP(fill);if(stroke!==null)stroke=REMAP(stroke||OUT)}c.fillStyle=fill;c.fill();if(stroke!==null){c.strokeStyle=stroke||OUT;c.lineWidth=lw||2;c.lineJoin='round';c.stroke()}}
function line(c,x0,y0,x1,y1,col,lw){if(REMAP)col=REMAP(col);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
function shadow(c,rx,ry,y){c.fillStyle='rgba(20,20,45,.24)';ell(c,0,y||0,rx,ry);c.fill()}
function blobs(c,list,fill){if(REMAP)fill=REMAP(fill);c.strokeStyle=OUT;c.lineWidth=4;for(const b of list){ell(c,b[0],b[1],b[2],b[3]||b[2]);c.stroke()}c.fillStyle=fill;for(const b of list){ell(c,b[0],b[1],b[2],b[3]||b[2]);c.fill()}}
function flag(c,x,y,t,col,len,ht){len=len||18;ht=ht||11;c.beginPath();const n=6;
  for(let i=0;i<=n;i++){const u=i/n;c.lineTo(x+u*len,y+Math.sin(t*5+u*4)*2.2*u)}
  for(let i=n;i>=0;i--){const u=i/n;c.lineTo(x+u*len,y+ht-u*2+Math.sin(t*5+u*4+.6)*2.2*u)}
  c.closePath();fs(c,col,OUT,1.5)}
function glow(c,x,y,r,rgb,a){if(NOGLOW)return;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore()}

/* ================= towers =================
   origin = centre of the base on the ground, y up is negative
   st = {t, fire (1 just fired -> 0), aim (radians), tilt} */
const TOWER_ART={
  bastion(c,l,st){
    const h=[0,42,50,58][l],sp=st.fire,B=st.br==='b';
    if(l>=2){const n=l>=3?3:2;for(const s of[-1,1])for(let j=0;j<n;j++){const y=-9-j*13,ex=9+sp*8;poly(c,[s*25,y-4,s*(27+ex),y,s*25,y+4]);fs(c,'#e3e8f0',OUT,1.5)}}
    if(l>=3){for(const s of[-1,1]){rr(c,s*28-7,-h-2,14,h+2,3);fs(c,'#8d97a8');rr(c,s*28-9,-h-9,18,9,2);fs(c,B?'#7fa9e0':'#e2c25c');if(B){rr(c,s*39-6,-h+14,12,h-14,2);fs(c,'#7c8698');rr(c,s*39-7,-h+9,14,7,2);fs(c,'#7fa9e0')}}}
    poly(c,[-30,0,30,0,25,-h,-25,-h]);fs(c,l>=2?'#9aa4b5':'#a9b1bd');
    poly(c,[5,0,30,0,25,-h,5,-h]);c.fillStyle='rgba(45,45,95,.17)';c.fill();
    c.strokeStyle='rgba(43,33,48,.28)';c.lineWidth=1.5;c.beginPath();
    let row=0;for(let y=-11;y>-h+5;y-=11,row++){c.moveTo(-26,y);c.lineTo(26,y);for(let x=-18+(row%2)*9;x<24;x+=18){c.moveTo(x,y);c.lineTo(x,y+11)}}c.stroke();
    if(l>=2){for(const s of[-1,1]){poly(c,[s*30,0,s*18,0,s*28.5,-12]);fs(c,'#4d566b',OUT,1.5)}}
    c.beginPath();c.moveTo(-9,0);c.lineTo(-9,-10);c.arc(0,-10,9,Math.PI,0);c.lineTo(9,0);c.closePath();fs(c,'#33242a');
    c.strokeStyle='#7a8292';c.lineWidth=1.5;c.beginPath();for(const x of[-4.5,0,4.5]){c.moveTo(x,-1);c.lineTo(x,-18+Math.abs(x)*.6)}c.moveTo(-8,-7);c.lineTo(8,-7);c.stroke();
    if(l>=3&&!B)glow(c,0,-9,13,'120,220,255',.45+.25*Math.sin(st.t*3));
    rr(c,-29,-h-5,58,8,2);fs(c,'#c0c8d3');
    for(let i=0;i<4;i++){rr(c,-28+i*15.4,-h-15,10,11,1.5);fs(c,l>=3?(B?'#7fa9e0':'#e2c25c'):l>=2?'#8d97a8':'#b3bbc7')}
    const ey=-h+6;c.beginPath();c.moveTo(-7,ey);c.lineTo(7,ey);c.lineTo(7,ey+6);c.quadraticCurveTo(7,ey+12,0,ey+15);c.quadraticCurveTo(-7,ey+12,-7,ey+6);c.closePath();fs(c,B?'#2f72b3':'#c8443a',OUT,1.5);
    c.fillStyle='#f2d16b';ell(c,0,ey+6,2.4,2.4);c.fill();
    if(l>=3){line(c,0,-h-15,0,-h-42,OUT,2.5);flag(c,0,-h-42,st.t,B?'#2f72b3':'#c8443a',22,12)}
  },
  roost(c,l,st){
    const h=[0,46,54,62][l],B=st.br==='b',cloth=l>=3?(B?'#b8443a':'#2f72b3'):'#3f8f4a';
    poly(c,[-19,0,19,0,15,-14,-15,-14]);fs(c,'#aaa59c');
    poly(c,[-13,-14,13,-14,10,-h,-10,-h]);fs(c,'#b57d47');
    poly(c,[3,-14,13,-14,10,-h,3,-h]);c.fillStyle='rgba(70,35,10,.2)';c.fill();
    c.strokeStyle='#7c5228';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-11,-18);c.lineTo(9,-h+4);c.moveTo(11,-18);c.lineTo(-9,-h+4);c.stroke();
    if(l>=2){rr(c,-17,-12,7,10,2);fs(c,'#8c5c30',OUT,1.5);line(c,-15,-12,-12,-19,'#e9e2cf',1.5);line(c,-13,-12,-14,-20,'#e9e2cf',1.5)}
    rr(c,-23,-h-8,46,10,2);fs(c,'#8c5c30');
    c.save();c.translate(0,-h-8);
    rr(c,-5,-16,10,15,3);fs(c,cloth,OUT,1.5);
    ell(c,0,-20,5.5,5.5);fs(c,'#f0c9a0',OUT,1.5);
    c.beginPath();c.arc(0,-21,6.2,Math.PI*1.02,Math.PI*1.98);c.lineTo(0,-30);c.closePath();fs(c,cloth,OUT,1.5);
    c.save();c.translate(0,-11);c.rotate(st.aim||0);
    const pull=(1-st.fire)*5,bx=6+10*Math.cos(1.15),by=10*Math.sin(1.15);
    c.strokeStyle='#5b3a1c';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.arc(6,0,10,-1.15,1.15);c.stroke();
    c.strokeStyle='#f4f0e4';c.lineWidth=1;c.beginPath();c.moveTo(bx,-by);c.lineTo(bx-pull,0);c.lineTo(bx,by);c.stroke();
    if(st.fire<.55){line(c,bx-pull,0,bx-pull+16,0,'#e9e2cf',1.6);if(l>=2)line(c,bx-pull,2.5,bx-pull+16,2.5,'#e9e2cf',1.6)}
    c.restore();c.restore();
    for(const x of[-21,-7,7,21]){rr(c,x-2,-h-19,4,11,1);fs(c,'#8c5c30',OUT,1.5)}
    rr(c,-24,-h-22,48,4.5,2);fs(c,'#a8713c',OUT,1.5);
    if(l>=2){
      for(const x of[-20,20]){rr(c,x-1.5,-h-42,3,21,1);fs(c,'#7c5228',OUT,1.5)}
      poly(c,[-30,-h-40,0,-h-66,30,-h-40]);fs(c,cloth);
      poly(c,[5,-h-40,0,-h-66,30,-h-40]);c.fillStyle='rgba(0,0,50,.16)';c.fill();
      if(l>=3&&B){for(const x of[-14,14]){rr(c,x-3,-h-20,6,12,2);fs(c,'#8c5c30',OUT,1.3);line(c,x-1,-h-20,x-2,-h-27,'#e9e2cf',1.4);line(c,x+1,-h-20,x+2,-h-28,'#e9e2cf',1.4)}}
      if(l>=3){line(c,-27,-h-41.5,27,-h-41.5,B?'#dfe5ee':'#f2d16b',3);line(c,0,-h-66,0,-h-86,OUT,2.2);ell(c,0,-h-67,3.5,3.5);fs(c,'#f2d16b',OUT,1.5);flag(c,0,-h-86,st.t,'#f2d16b',17,9)}
    }else{line(c,21,-h-19,21,-h-37,OUT,2);flag(c,21,-h-37,st.t,'#3f8f4a',13,7)}
  },
  kiln(c,l,st){
    const h=[0,34,40,46][l],w=27,B=st.br==='b',fl=.7+.3*Math.sin(st.t*11)*Math.sin(st.t*3.7);
    if(l>=2){rr(c,15,-h-20,9,24,2);fs(c,'#4b4450');rr(c,13.5,-h-23,12,5,2);fs(c,'#2f2a33',OUT,1.5)}
    if(l>=3){rr(c,-24,-h-16,9,20,2);fs(c,'#4b4450');rr(c,-25.5,-h-19,12,5,2);fs(c,'#2f2a33',OUT,1.5)}
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w+3,-h);c.quadraticCurveTo(0,-h-7,w-3,-h);c.lineTo(w,0);c.quadraticCurveTo(0,7,-w,0);c.closePath();fs(c,'#7b6f7e');
    c.beginPath();c.moveTo(5,3);c.lineTo(5,-h-3);c.quadraticCurveTo(16,-h-3,w-3,-h);c.lineTo(w,0);c.quadraticCurveTo(16,3,5,3);c.closePath();c.fillStyle='rgba(30,20,50,.2)';c.fill();
    c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1.5;c.beginPath();for(let y=-9;y>-h+4;y-=10){c.moveTo(-w+2,y);c.quadraticCurveTo(0,y+4,w-2,y)}c.stroke();
    if(l>=2){for(const y of[-h*.34,-h*.72]){c.beginPath();c.moveTo(-w+1,y);c.quadraticCurveTo(0,y+5,w-1,y);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=l>=3?(B?'#7fb4d9':'#d8a93f'):'#575060';c.lineWidth=3.2;c.stroke()}}
    c.beginPath();c.moveTo(-9,3);c.lineTo(-9,-8);c.arc(0,-8,9,Math.PI,0);c.lineTo(9,3);c.closePath();fs(c,'#2a171a');
    glow(c,0,-4,l>=3?22:16,l>=3?'255,150,50':'255,130,40',.55*fl+.25);
    c.fillStyle=`rgba(255,${190+fl*40|0},90,.9)`;c.beginPath();c.moveTo(-5,2);c.quadraticCurveTo(-6,-6,-1,-9-fl*3);c.quadraticCurveTo(1,-5,4,-8);c.quadraticCurveTo(7,-3,5,2);c.closePath();c.fill();
    if(l>=3&&!B){c.strokeStyle=`rgba(255,160,60,${.5+fl*.4})`;c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(-20,-6);c.lineTo(-16,-14);c.lineTo(-19,-22);c.moveTo(18,-8);c.lineTo(15,-17);c.lineTo(19,-26);c.lineTo(16,-32);c.stroke()}
    ell(c,0,-h-2,w-4,8);fs(c,'#5d5262');ell(c,0,-h-2,w-10,4.6);c.fillStyle='#22181f';c.fill();
    c.save();c.translate(0,-h-3);c.rotate(st.tilt||0);const rc=st.fire*7,bw=l>=2?11:9;
    const bl=B?13:0;rr(c,-bw,-27-bl+rc,bw*2,29+bl,4);fs(c,B?'#35485c':'#3f3b47');
    rr(c,-bw+3,-25+rc,4,24,2);c.fillStyle='rgba(255,255,255,.14)';c.fill();
    rr(c,-bw-2,-30-bl+rc,bw*2+4,7,3);fs(c,l>=3?(B?'#7fb4d9':'#e2b84d'):'#6f6b79');
    if(l>=2){rr(c,-bw-1,-13+rc,bw*2+2,5,2);fs(c,l>=3?(B?'#7fb4d9':'#e2b84d'):'#6f6b79',OUT,1.5)}
    c.restore();
  },
  well(c,l,st){
    const ph=[0,26,36,44][l],t=st.t,bob=Math.sin(t*2.2)*2.5,cy=-11-ph-10+bob,cw=[0,8,10,12][l],ch=[0,14,17,20][l],n=l>=3?3:l>=2?2:0,B=st.br==='b';
    poly(c,[-22,0,22,0,27,-11,-27,-11]);fs(c,'#8f8aa8');
    poly(c,[4,0,22,0,27,-11,4,-11]);c.fillStyle='rgba(40,30,90,.18)';c.fill();
    if(l>=3){c.fillStyle=`rgba(140,235,255,${.6+.3*Math.sin(t*3)})`;for(const x of[-14,0,14]){poly(c,[x,-8,x+3,-5,x,-2,x-3,-5]);c.fill()}}
    ell(c,0,-11,27,10);fs(c,'#b7b2cf');
    ell(c,0,-11,21,7);fs(c,B?'#ffd27a':'#58d4f4',B?'#b9861d':'#2f7fb0',1.5);
    c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.4;c.lineCap='round';c.beginPath();const sh=Math.sin(t*1.7)*5;c.moveTo(-10+sh,-12);c.lineTo(-3+sh,-12);c.moveTo(3-sh,-9);c.lineTo(9-sh,-9);c.stroke();
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*27,-10);c.quadraticCurveTo(s*37,-12-ph*.62,s*15,-13-ph);c.quadraticCurveTo(s*27,-11-ph*.55,s*19,-12);c.closePath();fs(c,l>=3?(B?'#f3dfae':'#d9d4f0'):'#7f79a6')}
    const shard=(i,front)=>{const a=t*1.7+i*TAU/n,sn=Math.sin(a);if((sn>0)!==front)return;const x=Math.cos(a)*25,y=cy+sn*7;poly(c,[x,y-6,x+3,y,x,y+6,x-3,y]);fs(c,B?'#ffe9a8':'#bff3ff',OUT,1.2)};
    for(let i=0;i<n;i++)shard(i,false);
    if(l>=3){c.save();c.strokeStyle=B?'rgba(255,225,150,.85)':'rgba(190,245,255,.8)';c.lineWidth=2;c.setLineDash([7,6]);c.lineDashOffset=-t*18;ell(c,0,cy,32,9);c.stroke();c.restore()}
    glow(c,0,cy,ch*2.3,B?'255,205,110':'150,215,255',.42+st.fire*.5);
    const g=c.createLinearGradient(0,cy-ch,0,cy+ch);if(B){g.addColorStop(0,'#fff6cf');g.addColorStop(.5,'#ffc04a');g.addColorStop(1,'#ff7a2e')}else{g.addColorStop(0,'#e6d3ff');g.addColorStop(.5,'#9a7df2');g.addColorStop(1,'#5fd0f5')}
    poly(c,[0,cy-ch,cw,cy,0,cy+ch,-cw,cy]);fs(c,g);
    poly(c,[0,cy-ch,0,cy+ch,-cw,cy]);c.fillStyle=`rgba(255,255,255,${.28+st.fire*.6})`;c.fill();
    for(let i=0;i<n;i++)shard(i,true);
  },
  /* the toll house: timber at one and two, stone at three; the bar across the road lifts when it pays (st.fire) */
  farm(c,l,st){
    const t=st.t,B=l>=3&&st.br==='b',lift=st.fire,stone=l>=3&&!B,h=[0,26,34,42][l],w=[0,17,22,26][l],rh=[0,15,19,22][l],ov=6,wood=B?'#6b4a3a':'#b57d47',wood2=B?'#3f2a22':'#8c5c30';
    poly(c,[-31,0,31,0,27,-5,-27,-5]);fs(c,'#9f9a8c');
    poly(c,[-w-2,0,w+2,0,w,-h,-w,-h]);fs(c,stone?'#a9b1bd':wood);
    poly(c,[4,0,w+2,0,w,-h,4,-h]);c.fillStyle='rgba(40,30,20,.18)';c.fill();
    c.strokeStyle=stone?'rgba(43,33,48,.28)':'rgba(43,33,48,.3)';c.lineWidth=1.3;c.beginPath();for(let y=-8;y>-h+3;y-=stone?9:7){c.moveTo(-w+1,y);c.lineTo(w-1,y)}c.stroke();
    if(stone){c.beginPath();let r=0;for(let y=-8;y>-h+3;y-=9,r++)for(let x=-w+8+(r%2)*8;x<w-4;x+=16){c.moveTo(x,y);c.lineTo(x,y+9)}c.stroke()}
    rr(c,-w*.5-6,-15,12,15,3);fs(c,'#3b2a22');line(c,-w*.5,-13,-w*.5,-3,'rgba(255,255,255,.12)',2);
    const wl=.55+.25*Math.sin(t*2.3),wx=w*.42,wy=-h*.58;glow(c,wx,wy,11,'255,200,90',wl*.6);rr(c,wx-5,wy-5,10,10,1.5);fs(c,wl>.7?'#ffe08a':'#ffcf6a',OUT,1.4);line(c,wx,wy-5,wx,wy+5,OUT,1);line(c,wx-5,wy,wx+5,wy,OUT,1);
    if(l===1){rr(c,w*.15,-7,12,7,1.5);fs(c,'#8c5c30');line(c,w*.15,-4,w*.15+12,-4,'#e2b84d',1.4);rr(c,w*.15+4.5,-5.5,3,3,.5);fs(c,'#e2b84d',OUT,1)}
    if(l===2&&!B){for(const q of[[-w+7,-4,5.5],[-w+15,-3,4.5]]){ell(c,q[0],q[1],q[2],q[2]*1.15);fs(c,'#d8c9a0');line(c,q[0]-2,q[1]-q[2]*1.1,q[0]+2,q[1]-q[2]*1.1,'#8c5c30',1.6)}}
    /* roof */
    poly(c,[-w-ov,-h+2,w+ov,-h+2,w*.3,-h-rh,-w*.3,-h-rh]);fs(c,stone?'#5f6b85':B?'#4a2a30':'#c9a25a');
    c.strokeStyle=stone?'rgba(20,20,40,.3)':B?'rgba(0,0,0,.28)':'rgba(120,80,20,.38)';c.lineWidth=1.5;c.beginPath();
    if(stone)for(let y=-h-2;y>-h-rh+3;y-=5){const u=(-h+2-y)/(rh+2),x=lerp(w+ov,w*.3,u);c.moveTo(-x,y);c.lineTo(x,y)}
    else for(let i=-3;i<=3;i++){c.moveTo(i*(w+ov)/3,-h+2);c.lineTo(i*w*.3/3,-h-rh)}c.stroke();
    if(!stone)poly(c,[-w-ov,-h+2,w+ov,-h+2,w+ov-2,-h+6,-w-ov+2,-h+6]);else rr(c,-w-ov,-h+1,2*w+2*ov,3,1);fs(c,stone?'#4a5266':B?'#2e1a1f':'#a8823f',OUT,1.3);
    /* what is on the roof: a coin sign, a mill, a bell, or crossed blades */
    if(l===1){c.save();c.translate(-w-3,-h+8);line(c,0,0,-9,0,OUT,3.4);line(c,0,0,-9,0,wood2,1.8);c.translate(-7,0);c.rotate(Math.sin(t*1.8)*.12);line(c,0,0,0,6,OUT,1.6);ell(c,0,11,5.5,5.5);fs(c,'#f4c542','#7a5207',1.4);ell(c,0,11,2.8,2.8);c.strokeStyle='#7a5207';c.lineWidth=1.1;c.stroke();c.restore()}
    if(l===2){c.save();c.translate(0,-h-rh-1);line(c,0,0,0,-10,OUT,4);line(c,0,0,0,-10,wood2,2.4);c.translate(0,-10);c.rotate(t*1.1);for(let i=0;i<4;i++){c.rotate(Math.PI/2);poly(c,[0,-2,16,-6,19,0,16,4,0,2]);fs(c,'#e9e2cf',OUT,1.3);line(c,3,0,15,0,'rgba(120,80,20,.4)',1.2)}ell(c,0,0,2.6,2.6);fs(c,'#4d566b',OUT,1.2);c.restore()}
    if(stone){const pu=.5+.5*Math.sin(t*2.6);glow(c,0,-h-rh*.42,12,'255,200,90',.4+pu*.3+lift*.5);ell(c,0,-h-rh*.42,7,7);fs(c,'#f4c542','#7a5207',1.6);ell(c,0,-h-rh*.42,3.6,3.6);c.strokeStyle='#7a5207';c.lineWidth=1.2;c.stroke();
      c.save();c.translate(w+ov-4,-h+1);line(c,0,0,0,-9,OUT,3);line(c,0,0,0,-9,'#4a5266',1.6);c.rotate(Math.sin(t*22)*lift*.45);c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-4,-9,0,-9.5);c.quadraticCurveTo(4,-9,4,0);c.closePath();fs(c,'#e2b84d',OUT,1.3);ell(c,0,1,1.6,1.6);fs(c,'#8c5c30',OUT,1);c.restore()}
    if(B){for(const x of[-w-2,w+2]){poly(c,[x-5,-h+3,x+5,-h+3,x+5,-h+21,x,-h+26,x-5,-h+21]);fs(c,'#b7362c',OUT,1.4);drawSkull(c,x,-h+12,.4)}
      rr(c,-7,-h*.74,14,11,1.5);fs(c,'#e9e2cf',OUT,1.2);line(c,-4,-h*.74+4,4,-h*.74+4,'#2b2130',1);line(c,-4,-h*.74+7,2,-h*.74+7,'#2b2130',1);ell(c,4,-h*.74+8.5,1.8,1.8);fs(c,'#b7362c',null);
      for(const sg of[-1,1]){line(c,sg*-7,-h-rh+3,sg*7,-h-rh+15,OUT,3.2);line(c,sg*-7,-h-rh+3,sg*7,-h-rh+15,'#cfd6e0',1.6)}}
    /* the toll bar: a post by the road, the striped arm lifts to let a payer through */
    c.save();c.translate(w+5,0);rr(c,-2.5,-21,5,21,1.5);fs(c,wood2);c.translate(0,-18);c.rotate(-lift*1.25);ell(c,-5,0,4,4);fs(c,'#4d566b',OUT,1.3);line(c,0,0,24,0,OUT,6);line(c,0,0,24,0,'#f1e9d6',3.6);for(let x=3;x<22;x+=8)line(c,x,0,x+4,0,'#c8443a',3.6);c.restore();
    if(lift>0)glow(c,w+8,-30,16+lift*10,'255,220,120',lift*.8);
  },
  /* toll gate on the road itself (st.a = road direction): posts each side, a bar that lifts for a payer (st.fire) or lies broken (st.broke),
     a keeper's booth by the left post (st.duck). Timber at 1, stone gatehouse at 2, customs house or bounty post at 3 */
  gate(c,l,st){const t=st.t,B=l>=3&&st.br==='b',a=st.a==null?Math.PI/2:st.a,nx=-Math.sin(a),ny=Math.cos(a),lift=st.broke?0:st.fire,stone=l>=2&&!B;
    let p1=[-nx*24,-ny*24],p2=[nx*24,ny*24];if(p1[0]>p2[0]){const q=p1;p1=p2;p2=q}
    const bx=p1[0]*1.95,by=p1[1]*1.95,wood='#8c5c30',wood2='#5b3a22',wall=stone?'#a9b1bd':B?'#6b4a3a':'#b57d47',roof=stone?'#5f6b85':B?'#4a2a30':'#c9a25a';
    const post=(x,y,h)=>{c.fillStyle='rgba(20,20,45,.22)';ell(c,x,y+1,7,3);c.fill();rr(c,x-3.2,y-h,6.4,h,1.5);fs(c,stone?'#a9b1bd':wood,OUT,1.4);rr(c,x-4.4,y-h-3,8.8,4,1.2);fs(c,stone?'#5f6b85':wood2,OUT,1.2);
      if(B){line(c,x,y-h-3,x,y-h-12,OUT,3);line(c,x,y-h-3,x,y-h-12,'#4a4450',1.6);drawSkull(c,x,y-h-15,.42)}};
    const booth=()=>{const w=l>=3?13:11,h=l>=3?26:stone?24:20;c.save();c.translate(bx,by);c.fillStyle='rgba(20,20,45,.22)';ell(c,0,1,w+4,5);c.fill();
      rr(c,-w,-h,2*w,h,2);fs(c,wall);poly(c,[2,0,w,0,w,-h,2,-h]);c.fillStyle='rgba(40,30,20,.18)';c.fill();
      c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1.2;c.beginPath();for(let y=-6;y>-h+3;y-=stone?7:6){c.moveTo(-w+1,y);c.lineTo(w-1,y)}c.stroke();
      rr(c,-6,-h*.72,12,10,1.5);fs(c,'#3b2a22');const wl=.55+.25*Math.sin(t*2.3);glow(c,0,-h*.72+5,9,'255,200,90',wl*.5);
      if(!st.duck){ell(c,0,-h*.72+5.5,3.6,3.4);fs(c,'#e8bd92',OUT,1.1);rr(c,-4.2,-h*.72+1,8.4,2.6,1);fs(c,'#3b2a22',OUT,1);c.fillStyle='#1b1020';ell(c,-1.3,-h*.72+5,.6,.7);c.fill();ell(c,1.3,-h*.72+5,.6,.7);c.fill()}
      else{rr(c,-5,-h*.72+1,10,8,1);c.fillStyle='rgba(59,42,34,.9)';c.fill()}
      poly(c,[-w-4,-h+2,w+4,-h+2,w*.4,-h-9,-w*.4,-h-9]);fs(c,roof);poly(c,[-w-4,-h+2,w+4,-h+2,w+2,-h+5,-w-2,-h+5]);fs(c,stone?'#4a5266':B?'#2e1a1f':'#a8823f',OUT,1.2);
      if(stone)for(let x=-w;x<w;x+=6){rr(c,x,-h-2,3.6,3.5,.8);fs(c,'#a9b1bd',OUT,1)}
      if(l===1){c.save();c.translate(w+3,-h+8);line(c,0,0,7,0,OUT,3);line(c,0,0,7,0,wood2,1.6);c.translate(7,0);c.rotate(Math.sin(t*1.8)*.12);line(c,0,0,0,4,OUT,1.4);ell(c,0,8,4.5,4.5);fs(c,'#f4c542','#7a5207',1.3);c.restore()}
      if(l===3&&!B){c.save();c.translate(w+3,-h+6);line(c,0,0,8,0,OUT,3);line(c,0,0,8,0,'#4a5266',1.6);c.translate(8,0);c.rotate(Math.sin(t*1.5)*.1);line(c,0,0,0,5,OUT,1.4);line(c,-6,5,6,5,OUT,3);line(c,-6,5,6,5,'#e2b84d',1.6);for(const x of[-6,6]){line(c,x,5,x,10,'#e2b84d',1);ell(c,x,11.5,3,1.5);fs(c,'#e2b84d',OUT,1)}c.restore()}
      if(B){rr(c,-7,-h*.4,14,10,1.5);fs(c,'#e9e2cf',OUT,1.2);line(c,-4,-h*.4+3.5,4,-h*.4+3.5,'#2b2130',1);line(c,-4,-h*.4+6.5,2,-h*.4+6.5,'#2b2130',1);ell(c,4,-h*.4+7.5,1.6,1.6);fs(c,'#b7362c',null)}
      c.restore()};
    if(by<0)booth();
    post(p1[0],p1[1],30);post(p2[0],p2[1],30);
    if(stone){const x0=p1[0],y0=p1[1]-33,x1=p2[0],y1=p2[1]-33;line(c,x0,y0,x1,y1,OUT,8);line(c,x0,y0,x1,y1,'#a9b1bd',5.5);line(c,x0,y0-2,x1,y1-2,'#5f6b85',2);const mx=(x0+x1)/2,my=(y0+y1)/2;rr(c,mx-7,my-9,14,8,1.5);fs(c,'#5f6b85',OUT,1.3);ell(c,mx,my-5,2.6,2.6);fs(c,'#f4c542','#7a5207',1)}
    if(st.broke){c.save();c.translate(p2[0]-10,p2[1]-2);c.rotate(-.5);line(c,-14,0,8,0,OUT,6);line(c,-14,0,8,0,'#f1e9d6',3.6);line(c,-9,0,-4,0,'#c8443a',3.6);c.restore();c.save();c.translate(p1[0]+12,p1[1]+1);c.rotate(.35);line(c,-6,0,12,0,OUT,6);line(c,-6,0,12,0,'#f1e9d6',3.6);line(c,2,0,7,0,'#c8443a',3.6);c.restore()}
    else{const x0=p1[0],y0=p1[1]-26,dx=p2[0]-x0,dy=p2[1]-26-y0,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-lift*1.15;c.save();c.translate(x0,y0);c.rotate(ang);line(c,0,0,len,0,OUT,6);line(c,0,0,len,0,'#f1e9d6',3.6);for(let x=5;x<len-4;x+=10)line(c,x,0,x+5,0,'#c8443a',3.6);ell(c,0,0,3.6,3.6);fs(c,'#4d566b',OUT,1.2);c.restore()}
    if(by>=0)booth();
    if(lift>0)glow(c,(p1[0]+p2[0])/2,(p1[1]+p2[1])/2-30,16+lift*10,'255,220,120',lift*.8);
  },
  /* the sellswords' palisade: a row of stakes with spears behind them that jab when it hits (st.fire) */
  stake(c,l,st){const t=st.t,jab=st.fire;
    ell(c,0,-2,30,8);fs(c,'#7a5a3a');
    for(const q of[[-14,-.2],[6,.15],[18,-.05]]){c.save();c.translate(q[0],-22);c.rotate(q[1]);const e=-30-jab*10;line(c,0,-6,0,e,OUT,4.6);line(c,0,-6,0,e,'#7a4a22',2.8);poly(c,[-2.8,e,2.8,e,0,e-11]);fs(c,'#dfe5ee',OUT,1.2);c.restore()}
    for(const x of[-9,12]){ell(c,x,-29-jab*2,6,5.5);fs(c,'#8f9aae');rr(c,x-6.5,-29-jab*2,13,3,1);fs(c,'#4a5266',OUT,1.2);c.fillStyle='#1b1020';c.fillRect(x-2.5,-27.5-jab*2,2,1.6);c.fillRect(x+1,-27.5-jab*2,2,1.6)}
    for(const q of[[-22,-.55],[-11,-.3],[0,-.08],[11,.2],[22,.5]]){c.save();c.translate(q[0],0);c.rotate(q[1]*.6);line(c,0,0,0,-28,OUT,8);line(c,0,0,0,-28,'#9a6a38',5.6);poly(c,[-3,-28,3,-28,0,-36]);fs(c,'#dcc9a0',OUT,1.5);line(c,-2.6,-10,2.6,-10,'#5b3a22',1.5);c.restore()}
    c.strokeStyle=OUT;c.lineWidth=3.4;c.beginPath();c.moveTo(-24,-16);c.quadraticCurveTo(0,-11,24,-16);c.stroke();c.strokeStyle='#d9c48a';c.lineWidth=1.8;c.stroke();
    c.save();c.translate(27,-26);line(c,0,0,0,-22,OUT,3.4);line(c,0,0,0,-22,'#7c5228',2);flag(c,0,-22,t,'#b7362c',13,8);c.restore()
  }
};
function drawTower(c,type,l,st){if(type!=='gate')shadow(c,type==='bastion'?(l>=3?40:35):30,11,1);
  if(DEAD){const f=DTOWER_ART[type];if(f)f(c,l,st);else{REMAP=deadCol;TOWER_ART[type](c,l,st);REMAP=null;deadDress(c,type,st)}return}
  TOWER_ART[type](c,l,st)}
function towerIcon(type,l,size,br){const cv=document.createElement('canvas');const k=2;cv.width=cv.height=size*k;const c=cv.getContext('2d');const top=TOWERS[type].top[l-1];
  const s=Math.min(size>100?1.45:1,(size-10)/top);c.setTransform(k*s,0,0,k*s,size*k/2,(size-5)*k);drawTower(c,type,l,{t:1,fire:0,aim:-.5,tilt:.3,br});return cv}

/* ================= enemies =================
   origin = feet, drawn facing right. a = walk phase, k = attack swing 0..1 (0 = idle) */
function legs(c,a,spread,len,col,lw){const s=Math.sin(a)*len*.6;c.strokeStyle=OUT;c.lineWidth=lw+2.4;c.lineCap='round';c.beginPath();c.moveTo(-spread,-len);c.lineTo(-spread+s,0);c.moveTo(spread,-len);c.lineTo(spread-s,0);c.stroke();
  c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
const swing=k=>k>0?Math.sin(k*Math.PI):0;
function goblinHead(c,x,y,skin){
  poly(c,[x-5,y-2,x-14,y-7,x-6,y+3]);fs(c,skin,OUT,1.5);poly(c,[x+4,y-3,x+12,y-9,x+7,y+1]);fs(c,skin,OUT,1.5);
  ell(c,x,y,7.5,6.5);fs(c,skin,OUT,1.6);
  c.fillStyle='#ffe14d';ell(c,x+3.2,y-1,2.3,2.5);c.fill();c.fillStyle='#1b1020';ell(c,x+4,y-1,1,1.3);c.fill();
  line(c,x+1,y+3.2,x+6,y+2.6,OUT,1.2);c.fillStyle='#fff';poly(c,[x+3,y+3,x+4.2,y+5.5,x+5,y+2.8]);c.fill()}
const ENEMY_ART={
  gnaw(c,a,k){
    const bob=Math.abs(Math.sin(a))*1.6;legs(c,a,3.5,7,'#4b6a2c',3.4);c.translate(0,-bob);
    rr(c,-6,-17,12,11,4);fs(c,'#8a6338',OUT,1.6);
    c.save();c.translate(5,-13);c.rotate(-.7+swing(k)*1.7);line(c,0,0,6,0,OUT,4.6);line(c,0,0,6,0,'#84c043',2.6);poly(c,[6,-2,15,-.5,6,2]);fs(c,'#dfe5ee',OUT,1.2);c.restore();
    goblinHead(c,1,-22,'#84c043');
  },
  sapper(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*2;legs(c,a,3.5,7,'#4b6a2c',3.4);c.translate(0,-bob);c.rotate(.12);
    rr(c,-6,-17,12,11,4);fs(c,'#8f2f2b',OUT,1.6);
    line(c,-4,-14,-6,-27,OUT,4.6);line(c,-4,-14,-6,-27,'#84c043',2.6);line(c,5,-14,7,-27,OUT,4.6);line(c,5,-14,7,-27,'#84c043',2.6);
    goblinHead(c,1,-21,'#84c043');rr(c,-6.5,-27,14,4,1.5);fs(c,'#c8443a',OUT,1.2);
    rr(c,-10,-41,21,14,4);fs(c,'#9a6a38');line(c,-4,-41,-4,-27,'#3b2a22',2);line(c,5,-41,5,-27,'#3b2a22',2);
    c.strokeStyle='#e9e2cf';c.lineWidth=1.4;c.beginPath();c.moveTo(9,-41);c.quadraticCurveTo(13,-46,11,-49);c.stroke();
    const f=.6+.4*Math.sin(t*30);glow(c,11,-49,9,'255,210,90',.7*f+.2);c.fillStyle='#fff3b0';ell(c,11,-49,1.8+f,1.8+f);c.fill();
  },
  brute(c,a,k){
    const bob=Math.abs(Math.sin(a))*2;legs(c,a,7,11,'#6b4a36',6);c.translate(0,-bob);
    rr(c,-15,-37,30,28,11);fs(c,'#cf8a4e');
    rr(c,2,-35,12,24,8);c.fillStyle='rgba(90,40,10,.18)';c.fill();
    rr(c,-15,-17,30,8,3);fs(c,'#5b3a2a');ell(c,0,-13,3.5,3.5);fs(c,'#f2d16b',OUT,1.3);
    ell(c,5,-40,9,8);fs(c,'#cf8a4e');
    line(c,2,-44,10,-42.5,OUT,2.4);c.fillStyle='#fff';ell(c,8,-40.5,1.8,1.6);c.fill();c.fillStyle='#000';ell(c,8.6,-40.5,.9,.9);c.fill();
    c.fillStyle='#fff';poly(c,[4,-35,5.5,-40,7,-35]);fs(c,'#fff',OUT,1);poly(c,[9,-35,10.5,-39.5,12,-35]);fs(c,'#fff',OUT,1);
    ell(c,-11,-33,7,6);fs(c,'#7a8290');
    c.save();c.translate(9,-29);c.rotate(-1.15+swing(k)*2.1);line(c,0,0,11,2,OUT,8.5);line(c,0,0,11,2,'#cf8a4e',6);
    rr(c,7,-26,11,28,4.5);fs(c,'#75502c');c.fillStyle='#d9dde5';for(const p of[[9.5,-21],[15,-15],[10,-9]]){ell(c,p[0],p[1],1.8,1.8);c.fill()}c.restore();
  },
  shield(c,a,k){
    const bob=Math.abs(Math.sin(a))*1.4;legs(c,a,4,8,'#40454f',4.4);c.translate(0,-bob);
    line(c,-5,-6,-11,-42,OUT,3.6);line(c,-5,-6,-11,-42,'#9a7a4a',1.8);poly(c,[-13.5,-41,-11.5,-49,-8.5,-41.5]);fs(c,'#dfe5ee',OUT,1.2);
    rr(c,-8,-24,16,17,4);fs(c,'#727b88');
    ell(c,0,-29,7,7);fs(c,'#939cab');rr(c,0,-31,7,2.6,1);c.fillStyle='#1b1020';c.fill();
    c.beginPath();c.moveTo(-3,-36);c.quadraticCurveTo(-11,-41,-9,-31);c.quadraticCurveTo(-6,-36,-1,-35);c.closePath();fs(c,'#c8443a',OUT,1.3);
    c.save();c.translate(swing(k)*4,0);rr(c,3,-28,12,25,3.5);fs(c,'#3f6fb5');rr(c,5.5,-25.5,7,20,2);c.strokeStyle='#f2d16b';c.lineWidth=1.5;c.stroke();ell(c,9,-15.5,2.6,2.6);fs(c,'#f2d16b',OUT,1.2);c.restore();
  },
  /* a Skirmisher's cousin with a pot of pitch on his back and a torch in his hand; the hand is empty for a moment after the throw */
  torch(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*1.6;legs(c,a,3.5,9,'#5a3a30',3.4);c.translate(0,-bob);
    rr(c,-10,-21,7,11,2.5);fs(c,'#3b2a22',OUT,1.3);ell(c,-6.5,-21.5,3.4,2.2);fs(c,'#1b1020',OUT,1.1);
    rr(c,-5,-21,10,13,4);fs(c,'#9a3a2a',OUT,1.6);
    ell(c,1.5,-25,5.5,5.5);fs(c,'#dba56b',OUT,1.5);
    c.beginPath();c.arc(1,-26,6.6,Math.PI*.95,Math.PI*1.9);c.lineTo(-6,-20);c.closePath();fs(c,'#4a2a22',OUT,1.5);
    c.fillStyle='#1b1020';ell(c,4.2,-25,.9,1.1);c.fill();
    const s=swing(k);c.save();c.translate(2,-21);c.rotate(-.5-s*.9);line(c,0,0,5,-5,OUT,4.2);line(c,0,0,5,-5,'#dba56b',2.4);
    if(k<.5){c.translate(5,-6);c.rotate(-.9);line(c,0,0,13,0,OUT,3.4);line(c,0,0,13,0,'#7a4a22',1.8);const f=.8+.2*Math.sin(t*14);glow(c,15,0,12*f,'255,160,60',.85);ell(c,14,0,4,4);fs(c,'#ff9a3c','#2b2130',1);c.fillStyle='#ffe08a';ell(c,14,0,2,2);c.fill()}c.restore()},
  skirm(c,a,k){
    const bob=Math.abs(Math.sin(a))*1.6;legs(c,a,3.5,9,'#6a5334',3.4);c.translate(0,-bob);
    rr(c,-9,-22,6,13,2);fs(c,'#6a4a2a',OUT,1.3);line(c,-7,-22,-8,-27,'#e9e2cf',1.4);line(c,-5,-22,-4,-28,'#e9e2cf',1.4);
    rr(c,-5,-21,10,13,4);fs(c,'#c4953f',OUT,1.6);
    ell(c,1.5,-25,5.5,5.5);fs(c,'#dba56b',OUT,1.5);
    c.beginPath();c.arc(1,-26,6.6,Math.PI*.95,Math.PI*1.9);c.lineTo(-6,-20);c.closePath();fs(c,'#7a5a2c',OUT,1.5);
    c.fillStyle='#1b1020';ell(c,4.2,-25,.9,1.1);c.fill();
    const s=swing(k);c.save();c.translate(2,-21);c.rotate(-.5-s*.9);line(c,0,0,5,-5,OUT,4.2);line(c,0,0,5,-5,'#dba56b',2.4);
    if(k<.5){c.translate(5,-6);c.rotate(.35);line(c,-13,0,15,0,OUT,3);line(c,-13,0,15,0,'#b89360',1.5);poly(c,[14,-2.4,21,0,14,2.4]);fs(c,'#dfe5ee',OUT,1)}c.restore();
  },
  bat(c,a,k,t){
    const f=Math.sin(t*15);
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*3,-2);c.quadraticCurveTo(s*13,-11-f*8,s*23,-3-f*10);c.lineTo(s*18,1-f*6);c.lineTo(s*15,-2-f*5);c.lineTo(s*11,4-f*3);c.lineTo(s*8,0);c.lineTo(s*4,4);c.closePath();fs(c,'#8656b8',OUT,1.6)}
    poly(c,[-5,-5,-7,-13,-1,-7]);fs(c,'#5b3888',OUT,1.4);poly(c,[5,-5,7,-13,1,-7]);fs(c,'#5b3888',OUT,1.4);
    ell(c,0,0,6.5,7.5);fs(c,'#5b3888',OUT,1.6);
    c.fillStyle='#ffd34d';ell(c,-2.4,-2,1.7,1.9);c.fill();ell(c,2.6,-2,1.7,1.9);c.fill();
    c.fillStyle='#fff';poly(c,[-2,2.5,-1,5.5,0,2.5]);c.fill();poly(c,[.5,2.5,1.5,5.5,2.5,2.5]);c.fill();
  },
  shaman(c,a,k,t){
    const sw=Math.sin(a)*.05;c.rotate(sw);
    line(c,9,0,11,-40,OUT,4);line(c,9,0,11,-40,'#7a5a3a',2.2);
    glow(c,11,-44,10+swing(k)*12,'120,255,150',.6+swing(k)*.4);ell(c,11,-44,4,4);fs(c,'#8dff9f',OUT,1.3);
    poly(c,[-9,0,-6,-4,-3,0,0,-4,3,0,6,-4,9,0,6,-24,-6,-24]);fs(c,'#3f837c');
    poly(c,[1,-2,9,0,6,-24,1,-24]);c.fillStyle='rgba(0,20,40,.2)';c.fill();
    line(c,-5,-17,5,-17,'#f2d16b',1.6);
    line(c,-3,-33,-9,-43,OUT,3.4);line(c,-3,-33,-9,-43,'#b89360',1.6);line(c,-6,-38,-11,-37,'#b89360',1.6);
    line(c,3,-33,8,-42,OUT,3.4);line(c,3,-33,8,-42,'#b89360',1.6);
    ell(c,0,-29,6.5,7);fs(c,'#f0e8d4',OUT,1.6);
    c.fillStyle='#1b1020';ell(c,-1.2,-30,1.6,2);c.fill();ell(c,3.6,-30,1.6,2);c.fill();line(c,0,-25,4,-25,'#1b1020',1.1);
  },
  boss(c,a,k,t,e){
    const skin=(e&&e.tint)||'#6f9d4e',bob=Math.abs(Math.sin(a))*2.4;legs(c,a,11,16,'#3f3644',9);c.translate(0,-bob);
    poly(c,[-18,-52,-26,-12,-12,-16,-6,-50]);fs(c,'#8f2f2f');
    rr(c,-21,-57,42,43,14);fs(c,skin);
    rr(c,3,-55,17,39,10);c.fillStyle='rgba(0,0,40,.16)';c.fill();
    rr(c,-15,-42,30,22,7);fs(c,'#4d4d5c');ell(c,0,-31,6,6.5);fs(c,'#f0e8d4',OUT,1.5);c.fillStyle='#1b1020';ell(c,-2,-32,1.5,1.8);c.fill();ell(c,2.4,-32,1.5,1.8);c.fill();
    rr(c,-21,-22,42,8,3);fs(c,'#5b3a2a');
    ell(c,5,-62,12,10);fs(c,skin);
    c.beginPath();c.arc(5,-64,12.5,Math.PI,0);c.lineTo(17.5,-61);c.lineTo(-7.5,-61);c.closePath();fs(c,'#4d4d5c');
    for(const s of[-1,1]){c.beginPath();c.moveTo(5+s*10,-69);c.quadraticCurveTo(5+s*22,-73,5+s*20,-86);c.quadraticCurveTo(5+s*14,-76,5+s*6,-74);c.closePath();fs(c,'#f0e8d4')}
    glow(c,10,-59,6,'255,220,80',.8);c.fillStyle='#ffe14d';ell(c,6,-59,2,1.6);c.fill();ell(c,12.5,-59,2,1.6);c.fill();
    poly(c,[4,-53,6,-59,8,-53]);fs(c,'#fff',OUT,1);poly(c,[11,-53,13,-58.5,15,-53]);fs(c,'#fff',OUT,1);
    ell(c,-16,-50,10,8);fs(c,'#4d4d5c');poly(c,[-20,-56,-18,-65,-13,-57]);fs(c,'#dfe5ee',OUT,1.3);
    c.save();c.translate(15,-45);c.rotate(-1.2+swing(k)*2.2);line(c,0,0,15,3,OUT,12);line(c,0,0,15,3,skin,9);
    line(c,15,8,15,-36,OUT,6);line(c,15,8,15,-36,'#75502c',3.6);rr(c,3,-50,24,18,4);fs(c,'#8d97a8');rr(c,3,-50,24,6,3);c.fillStyle='rgba(255,255,255,.25)';c.fill();c.restore();
  }
};
function enemyPortrait(type,size){const cv=document.createElement('canvas'),k=2;cv.width=cv.height=size*k;const c=cv.getContext('2d'),D=EDEF(type);
  const s=Math.min(Math.min(size/36,(size*.78)/(D.h/1.2+(D.boss?16:type==='sapper'?16:6)))*(D.sc||1),size*.94/(D.r/1.2/(D.sc||1)*3.8));c.setTransform(k*s,0,0,k*s,size*k*.46,(D.fly?size*.52:size*.9)*k);
  EART(type)(c,.9,0,1,{tint:'#6f9d4e'});return cv}

/* a small fire on a wall (origin: the foot of the flame) */
function towerFlame(c,x,y,s,t,i){const f=.7+.3*Math.sin(t*11+i*2.1);glow(c,x,y-12*s,26*s,'255,140,40',.5*f);c.fillStyle='#ff8a2e';c.beginPath();c.moveTo(x-9*s,y);c.quadraticCurveTo(x-11*s,y-16*s,x-2*s,y-(24+f*9)*s);c.quadraticCurveTo(x+2*s,y-12*s,x+6*s,y-17*s);c.quadraticCurveTo(x+11*s,y-7*s,x+9*s,y);c.closePath();c.fill();
  c.fillStyle='#ffe08a';c.beginPath();c.moveTo(x-4*s,y);c.quadraticCurveTo(x-5*s,y-8*s,x,y-(12+f*4)*s);c.quadraticCurveTo(x+5*s,y-6*s,x+4*s,y);c.closePath();c.fill()}
/* small props */
function drawSkull(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.arc(0,-2,9,Math.PI*.85,Math.PI*.15);c.lineTo(5,8);c.lineTo(-5,8);c.closePath();fs(c,'#f6efdc',OUT,1.6);
  c.fillStyle=OUT;ell(c,-3.6,-1.5,2.6,3);c.fill();ell(c,3.6,-1.5,2.6,3);c.fill();poly(c,[0,2,-1.4,5,1.4,5]);c.fill();
  line(c,-2,6,-2,8,OUT,1.1);line(c,0,6,0,8,OUT,1.1);line(c,2,6,2,8,OUT,1.1);c.restore()}
function drawGatepost(c,t){if(DEAD){deadGatepost(c,t);return}
  shadow(c,15,6,1);rr(c,-9,-42,18,43,2);fs(c,'#a9b1bd');rr(c,1,-42,8,43,2);c.fillStyle='rgba(45,45,95,.16)';c.fill();
  line(c,-8,-14,8,-14,'rgba(43,33,48,.3)',1.5);line(c,-8,-28,8,-28,'rgba(43,33,48,.3)',1.5);
  rr(c,-12,-48,24,8,2);fs(c,'#c0c8d3');
  poly(c,[-9,-48,-12,-56,12,-56,9,-48]);fs(c,'#4d4d5c');
  const f=.7+.3*Math.sin(t*13)*Math.sin(t*4.1);glow(c,0,-62,20,'255,160,60',.5*f+.2);
  c.fillStyle='#ff9a3c';c.beginPath();c.moveTo(-7,-56);c.quadraticCurveTo(-8,-66,-1,-70-f*5);c.quadraticCurveTo(1,-64,5,-67);c.quadraticCurveTo(9,-60,7,-56);c.closePath();c.fill();
  c.fillStyle='#ffe38a';c.beginPath();c.moveTo(-3,-56);c.quadraticCurveTo(-4,-62,0,-64-f*3);c.quadraticCurveTo(4,-60,3,-56);c.closePath();c.fill();
  poly(c,[-6,-40,6,-40,6,-20,0,-15,-6,-20]);fs(c,'#c8443a',OUT,1.5);c.fillStyle='#f2d16b';ell(c,0,-30,2.6,2.6);c.fill();
}
function drawRubble(c,a){c.globalAlpha=a;shadow(c,28,10,1);const st=[[-16,-2,11,8,'#9aa3b2'],[2,-6,13,9,'#b3bbc7'],[12,2,9,6,'#8a93a3'],[-6,3,10,6,'#a9b1bd'],[-2,-13,8,6,'#8a93a3']];
  for(const s of st){rr(c,s[0]-s[2]/2,s[1]-s[3]/2,s[2],s[3],2.5);fs(c,s[4],OUT,1.5)}line(c,-12,-8,-20,-20,'#7c5228',3);line(c,10,-9,17,-22,'#7c5228',3);c.globalAlpha=1}

/* the stage-only tower and the Warden */
TOWER_ART.obelisk=function(c,l,st){const f=.6+.4*Math.sin(st.t*3),hot=st.fire;
  poly(c,[-25,0,25,0,21,-9,-21,-9]);fs(c,'#d2ae6e');poly(c,[-18,-9,18,-9,14,-18,-14,-18]);fs(c,'#e3c588');
  poly(c,[-11,-18,11,-18,7,-80,-7,-80]);fs(c,'#eed6a0');poly(c,[2,-18,11,-18,7,-80,2,-80]);c.fillStyle='rgba(120,70,10,.2)';c.fill();
  c.strokeStyle='rgba(120,70,20,.5)';c.lineWidth=1.5;c.lineCap='round';c.beginPath();for(const y of[-26,-34,-42,-70]){c.moveTo(-5,y);c.lineTo(0,y);c.moveTo(-3,y+4);c.lineTo(2,y+4)}c.stroke();
  poly(c,[-7,-80,7,-80,0,-96]);fs(c,'#f2d16b');poly(c,[0,-80,7,-80,0,-96]);c.fillStyle='rgba(150,90,0,.25)';c.fill();
  glow(c,0,-57,13+hot*12,'255,200,90',Math.min(1,.45*f+hot*.6));ell(c,0,-57,5.5,5.5);fs(c,'#fff3c0',OUT,1.4);c.fillStyle='#e8574b';ell(c,0,-57,2.2,2.2);c.fill();
  c.strokeStyle='#f2d16b';c.lineWidth=1.6;for(let i=0;i<8;i++){const a=i*TAU/8+st.t*.6;c.beginPath();c.moveTo(Math.cos(a)*8,-57+Math.sin(a)*8);c.lineTo(Math.cos(a)*(11+hot*3),-57+Math.sin(a)*(11+hot*3));c.stroke()}};
function drawHero(c,a,k){const bob=Math.abs(Math.sin(a))*1.6;legs(c,a,4,9,'#3b4460',4.6);c.translate(0,-bob);
  poly(c,[-6,-26,-14,-5,-2,-9]);fs(c,'#2f72b3',OUT,1.5);
  rr(c,-8,-26,16,18,5);fs(c,'#d9dde5');rr(c,-8,-13,16,4,1.5);fs(c,'#f2d16b',OUT,1.2);
  ell(c,0,-31,7,7);fs(c,'#f0c9a0',OUT,1.5);
  c.beginPath();c.arc(0,-32,7.8,Math.PI*.92,Math.PI*2.02);c.lineTo(2,-33);c.closePath();fs(c,'#b9c1cd',OUT,1.5);
  c.beginPath();c.moveTo(-1,-39.5);c.quadraticCurveTo(-13,-47,-11,-34);c.quadraticCurveTo(-6,-40,0,-38.5);c.closePath();fs(c,'#e8574b',OUT,1.3);
  c.fillStyle='#1b1020';ell(c,3.6,-30,1,1.3);c.fill();
  c.save();c.translate(7,-20);c.rotate(-1+swing(k)*2.1);line(c,0,0,7,0,OUT,4.8);line(c,0,0,7,0,'#d9dde5',2.8);line(c,7,2,7,-19,OUT,4.6);line(c,7,2,7,-19,'#f4f7fb',2.4);line(c,3.5,-1,10.5,-1,'#f2d16b',2.8);c.restore();
  c.beginPath();c.moveTo(-13,-24);c.lineTo(-2,-24);c.lineTo(-2,-15);c.quadraticCurveTo(-2,-8,-7.5,-5);c.quadraticCurveTo(-13,-8,-13,-15);c.closePath();fs(c,'#2f72b3');c.fillStyle='#f2d16b';ell(c,-7.5,-16,2.4,2.4);c.fill()}
function heroPortrait(size){const cv=document.createElement('canvas'),k=2;cv.width=cv.height=size*k;const c=cv.getContext('2d'),s=size/54;c.setTransform(k*s,0,0,k*s,size*k*.5,size*k*.93);drawHero(c,.8,0);return cv}

TOWER_ART.hide=function(c,l,st){
  for(const x of[-17,17]){line(c,x,0,x*.85,-27,OUT,6);line(c,x,0,x*.85,-27,'#7c5228',3.6)}line(c,-15,-6,15,-20,'#7c5228',2.4);
  rr(c,-21,-31,42,8,2);fs(c,'#8c5c30');
  c.save();c.translate(0,-31);rr(c,-5,-15,10,15,3);fs(c,'#6b5a3a',OUT,1.5);ell(c,0,-19,5.2,5.2);fs(c,'#e8bd92',OUT,1.4);c.beginPath();c.arc(0,-20,6,Math.PI*1.02,Math.PI*1.98);c.lineTo(0,-28);c.closePath();fs(c,'#4f6b3a',OUT,1.4);
  c.translate(0,-10);c.rotate(st.aim||0);const rc=st.fire*4;line(c,-4-rc,0,17-rc,0,OUT,5);line(c,-4-rc,0,17-rc,0,'#5b3a1c',3);c.strokeStyle=OUT;c.lineWidth=3.8;c.lineCap='round';c.beginPath();c.arc(9-rc,0,8,-1.2,1.2);c.stroke();c.strokeStyle='#cfd6e0';c.lineWidth=1.8;c.stroke();if(st.fire<.4)line(c,2-rc,0,20-rc,0,'#ffd24d',1.6);c.restore();
  poly(c,[-23,-31,23,-31,20,-43,-20,-43]);fs(c,'#7c5228');c.strokeStyle='rgba(43,33,48,.4)';c.lineWidth=1.3;c.beginPath();for(let x=-16;x<=16;x+=8){c.moveTo(x,-32);c.lineTo(x,-42)}c.stroke();
  line(c,-19,-43,-15,-60,OUT,4);line(c,-19,-43,-15,-60,'#7c5228',2.2);line(c,19,-43,15,-60,OUT,4);line(c,19,-43,15,-60,'#7c5228',2.2);
  blobs(c,[[-17,-47,8,6],[17,-46,8,6],[-7,-63,12,8],[8,-62,12,8],[0,-69,9,6]],'#4c8a3c');c.fillStyle='#6fb352';ell(c,-8,-66,6,3);c.fill();ell(c,7,-65,5,2.6);c.fill()};
TOWER_ART.lantern=function(c,l,st){const p=.6+.4*Math.sin(st.t*2.6);
  for(const q of[[-12,1,7,5],[9,2,8,5],[-1,4,7,4]]){ell(c,q[0],q[1],q[2],q[3]);fs(c,'#8a8f84',OUT,1.5)}
  c.lineCap='round';c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(-9,-30,6,-60);c.strokeStyle=OUT;c.lineWidth=8;c.stroke();c.strokeStyle='#5b4630';c.lineWidth=5;c.stroke();
  c.beginPath();c.moveTo(6,-60);c.quadraticCurveTo(0,-71,-14,-63);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle='#5b4630';c.lineWidth=3.4;c.stroke();
  const sw=Math.sin(st.t*1.6)*.12;c.save();c.translate(-14,-63);c.rotate(sw);line(c,0,0,0,9,OUT,2);glow(c,0,19,28+st.fire*8,'150,255,120',.45*p+.3);
  rr(c,-6,9,12,18,3);fs(c,'#2f3a2a');rr(c,-4,12,8,12,2);c.fillStyle=`rgba(195,255,145,${.7+.3*p})`;c.fill();line(c,0,12,0,24,'#2f3a2a',1.2);poly(c,[-7,9,0,3,7,9]);fs(c,'#3d4a34',OUT,1.5);c.restore();
  c.strokeStyle='#6f9a5c';c.lineWidth=1.6;for(const q of[[-2,-30,8],[4,-44,7]]){c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0]-1,q[1]+q[2]);c.stroke()}};
TOWER_ART.spire=function(c,l,st){const f=st.fire;
  poly(c,[-22,0,22,0,17,-8,-17,-8]);fs(c,'#9fb6ca');glow(c,0,-44,34+f*18,'150,225,255',Math.min(1,.38+f*.5));
  poly(c,[-17,-8,-10,-46,-3,-8]);fs(c,'#a9daf0');poly(c,[5,-8,12,-40,18,-8]);fs(c,'#96cbe6');
  poly(c,[-8,-8,0,-82,8,-8]);fs(c,'#c9ecfa');poly(c,[0,-8,0,-82,8,-8]);c.fillStyle='rgba(60,120,170,.25)';c.fill();
  c.fillStyle='rgba(255,255,255,.85)';poly(c,[-3,-14,0,-68,1,-20]);c.fill();poly(c,[-12,-12,-10,-38,-8,-14]);c.fill();
  for(let i=0;i<3;i++){const a=st.t*1.5+i*TAU/3,x=Math.cos(a)*21,y=-50+Math.sin(a)*6;poly(c,[x,y-4,x+2.2,y,x,y+4,x-2.2,y]);c.fillStyle='#fff';c.fill()}};
TOWER_ART.font=function(c,l,st){const p=.7+.3*Math.sin(st.t*5),b=(st.t*1.3)%1;
  poly(c,[-26,0,26,0,31,-22,-31,-22]);fs(c,'#3d3540');poly(c,[4,0,26,0,31,-22,4,-22]);c.fillStyle='rgba(0,0,20,.25)';c.fill();
  c.strokeStyle=`rgba(255,150,50,${.5+.3*p})`;c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(-18,-3);c.lineTo(-14,-12);c.lineTo(-19,-19);c.moveTo(14,-4);c.lineTo(18,-14);c.stroke();
  glow(c,0,-26,30+st.fire*16,'255,130,40',Math.min(1,.55*p+.2+st.fire*.3));ell(c,0,-23,31,10);fs(c,'#2b2631');ell(c,0,-24,25,7.4);fs(c,'#ff8a2e',OUT,1.5);ell(c,-4,-25,14,3.6);c.fillStyle='#ffd36b';c.fill();
  c.strokeStyle=`rgba(255,240,170,${1-b})`;c.lineWidth=1.5;ell(c,9,-25,2+b*4,1+b*2);c.stroke();
  if(st.fire>.3){const u=st.fire;c.fillStyle='#ffb347';poly(c,[-6,-26,0,-26-u*22,6,-26]);c.fill()}};
