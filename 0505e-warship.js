/* ================= the Powder barge becomes a warship =================
   A three-masted galleon moored in the pool under the Vale's waterfall (the falls scenery at 823,130, its pool 98 by 32; 0489s-scenery.js), its
   broadside to the battlefield; it bobs and pitches, with its shadow, reflection, rings and foam on the water. The dead world's is the Drowned
   warship (rotten hull, rags, green lights, a skull figurehead) in the blood pool.
   - Drawn among the other things by its foot (ENGINE.barge.zy, read in render, 04-game.js); its picture's room is ENGINE.barge.box. Nothing stands
     in the pool, so nothing covers it.
   - The broadside: three cannon shots a second apart from its three great guns, flat and fast (WARSHIP.spd, a low arc), not lobbed shells; 110 each
     within 70. From the pool it reaches WARSHIP.r = 700, about half the road. 0505c's BARGE.k is set back to 1. */
const WARSHIP={r:700,spd:900,arc:22,rot:0};
BARGE.k=1;BARGE.r=WARSHIP.r;ENGINE.barge.r=WARSHIP.r;ENGINE.barge.h=128;ENGINE.barge.zy=24;ENGINE.barge.box=[132,172,138,40];   /* its picture's room round it: left, up, right, down (render, 04-game.js) */
LV('vale').engine={kind:'barge',x:823,y:138};
Object.assign(ENGINE.barge,{name:'Powder warship',owner:"the powder-merchant's warship",dname:'Drowned warship',
  what:'A merchant warship moored in the pool under the falls, three great brass guns on the side it shows you and a crew who sell a broadside: three cannonballs a second apart on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire in a battle.',
  tell:"The powder-merchant's warship is moored under the falls. Tap it to hire a broadside.",
  dwhat:'Half under the water, hull green with weed, moored in the blood under the falls. The crew drowned long ago and still take gold: three balls of corpse-fire on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire.'});

/* the ship's own frame: bow up, (0,0) on the water in the middle; turned WARSHIP.rot to lie along the river */
const wsRot=(x,y)=>{const a=WARSHIP.rot,s=Math.sin(a),k=Math.cos(a);return{x:x*k-y*s,y:x*s+y*k}};
const WS_GUN=[-36,0,36];   /* the three great guns on the near side, stern to bow */
function wsMuzzle(E,side,k){return{x:E.x+WS_GUN[k],y:E.y-15}}
const WS_LIVE={hull0:'#3a2314',hull1:'#7a4e2c',hull2:'#5a3720',wale:'#24150c',trim:'#e0b552',deck:'#a87a48',bronze:'#c48a3a',bronze2:'#f0c46a',lid:'#b8403a',win:'255,214,130',
  sail:'#f2ead6',sail2:'#d8cbaa',sailSh:'rgba(150,120,80,.28)',flag:'#c8443a',ens:'#2f4f9a',wood:'#9a7a4a',wood2:'#6f5432',skin:'#f0c9a0',cap:'#d1483b',coat:'#3a4f8a',lamp:'#f4c542',
  water:'64,150,215',water2:'120,200,240',foam:'255,255,255',dark:'20,40,90',flash:'255,200,120',rope:'rgba(40,30,30,.6)'};
const WS_DEAD={hull0:'#18201a',hull1:'#3a4836',hull2:'#28322a',wale:'#10160f',trim:'#7d8a58',deck:'#4f5a44',bronze:'#55634a',bronze2:'#7f8f6e',lid:'#4f5e3a',win:'170,255,160',
  sail:'#8f9480',sail2:'#6c7060',sailSh:'rgba(20,30,20,.35)',flag:'#2a2630',ens:'#3a3240',wood:'#5a5040',wood2:'#3d3529',skin:'#b9c4a8',cap:'#2f3a2c',coat:'#3f4a3a',lamp:'#9dff9a',
  water:'120,16,22',water2:'170,40,40',foam:'235,150,150',dark:'40,4,10',flash:'170,255,150',rope:'rgba(30,25,25,.7)'};
/* the hull's upper edge (the sheer) at x: the stern castle high on the left, the waist, the forecastle, the bow on the right */
const wsTop=x=>x<-48?-40+(x+80)*.06:x<-40?-38+(x+48)*1.5:x<36?-26+Math.pow((x-0)/36,2)*2:x<44?-24-(x-36)*.4:-27-(x-44)*.12;
function wsHullPath(c){c.beginPath();c.moveTo(-80,-41);for(let x=-80;x<=66;x+=4)c.lineTo(x,wsTop(x));c.lineTo(68,-30);c.quadraticCurveTo(84,-22,86,-8);c.quadraticCurveTo(84,2,74,8);c.lineTo(-64,10);c.quadraticCurveTo(-74,6,-76,-2);c.closePath()}

function wsDraw(c,q,t,D){
  const W=D?WS_DEAD:WS_LIVE,bob=Math.sin(t*1.2)*1.2,pitch=Math.sin(t*.8)*.012+(D?.035:0),fl=q.flash||[0,0,0];c.lineJoin='round';c.lineCap='round';let g;
  /* ---- the pool round it: its shadow, rings spreading, the reflection below the waterline ---- */
  c.fillStyle=`rgba(${W.dark},.3)`;ell(c,4,6,96,13);c.fill();
  c.lineWidth=1.3;for(let i=0;i<3;i++){const u=(t*.18+i/3)%1;c.strokeStyle=`rgba(${W.foam},${(1-u)*.3})`;ell(c,4,4,92+u*22,11+u*8);c.stroke()}
  c.save();c.beginPath();c.rect(-90,2,190,22);c.clip();c.globalAlpha=.22;c.translate(0,4);c.scale(1,-.5);wsHullPath(c);c.fillStyle=W.hull1;c.fill();c.restore();
  c.strokeStyle=`rgba(${W.water2},.5)`;c.lineWidth=1.2;for(let i=0;i<5;i++){const x=-70+i*36+Math.sin(t*1.3+i)*6,y=11+(i%2)*5;c.beginPath();c.moveTo(x-10,y);c.quadraticCurveTo(x,y-2,x+10,y);c.stroke()}
  /* ---- the ship: bobbing and pitching a little ---- */
  c.save();c.translate(0,bob);c.rotate(pitch);
  const R=(x0,y0,x1,y1)=>{c.strokeStyle=W.rope;c.lineWidth=.8;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
  const spar=(x0,y0,x1,y1,w0,w1)=>{const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a);c.beginPath();c.moveTo(x0+nx*w0,y0+ny*w0);c.lineTo(x1+nx*w1,y1+ny*w1);c.lineTo(x1-nx*w1,y1-ny*w1);c.lineTo(x0-nx*w0,y0-ny*w0);c.closePath();fs(c,W.wood,OUT,1.3)};
  const MZ={x:-50,b:-34,h:58},MM={x:-6,b:-26,h:92},MF={x:36,b:-26,h:80},BS={x:116,y:-52};
  /* the bowsprit and its jib-boom, the stays, the far shrouds behind the sails */
  spar(64,-30,BS.x,BS.y,3,1.4);
  R(BS.x,BS.y,MF.x,MF.b-MF.h+4);R(BS.x-14,BS.y+6,MF.x,MF.b-MF.h*.62);R(MF.x,MF.b-MF.h+2,MM.x,MM.b-MM.h+8);R(MM.x,MM.b-MM.h+4,MZ.x,MZ.b-MZ.h+4);R(MZ.x,MZ.b-MZ.h+2,-80,-44);
  /* the masts */
  for(const m of[MZ,MM,MF])spar(m.x,m.b,m.x,m.b-m.h,2.8,1.4);
  /* the jibs */
  for(const [a,b,k] of[[[MF.x+1,MF.b-MF.h+8],[BS.x-2,BS.y+1],.95],[[MF.x+1,MF.b-MF.h*.6],[BS.x-16,BS.y+8],.9]]){c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+b[0])/2+6,(a[1]+b[1])/2-2,b[0],b[1]);c.lineTo(MF.x+3,MF.b-6);c.closePath();
    g=c.createLinearGradient(MF.x,0,b[0],0);g.addColorStop(0,W.sail2);g.addColorStop(.6,W.sail);g.addColorStop(1,W.sail2);c.fillStyle=g;c.fill();c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke()}
  /* the spanker on the mizzen, and the square sails: set courses and topsails, furled royals */
  c.beginPath();c.moveTo(MZ.x-1,MZ.b-MZ.h+10);c.lineTo(-84,MZ.b-MZ.h+18);c.quadraticCurveTo(-88,-50,-82,-44);c.lineTo(MZ.x-1,MZ.b-6);c.closePath();g=c.createLinearGradient(-84,0,MZ.x,0);g.addColorStop(0,W.sail2);g.addColorStop(1,W.sail);c.fillStyle=g;c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke();
  line(c,MZ.x,MZ.b-MZ.h+10,-86,MZ.b-MZ.h+18,OUT,3);line(c,MZ.x,MZ.b-MZ.h+10,-86,MZ.b-MZ.h+18,W.wood,1.6);
  const sail=(m,y0,y1,w,mark)=>{const bx=m.x,bl=Math.sin(t*1.5+bx)*1.4;spar(bx-w,y0,bx+w,y0,1.5,1.5);
    c.beginPath();c.moveTo(bx-w+1,y0+2);c.lineTo(bx+w-1,y0+2);c.quadraticCurveTo(bx+w+4,(y0+y1)/2,bx+w-2,y1);c.quadraticCurveTo(bx,y1+6+bl,bx-w+2,y1);c.quadraticCurveTo(bx-w-4,(y0+y1)/2,bx-w+1,y0+2);c.closePath();
    g=c.createLinearGradient(bx-w,0,bx+w,0);g.addColorStop(0,W.sail2);g.addColorStop(.42,W.sail);g.addColorStop(1,W.sail2);c.fillStyle=g;c.fill();c.strokeStyle=OUT;c.lineWidth=1.4;c.stroke();
    c.strokeStyle=W.sailSh;c.lineWidth=.9;c.beginPath();for(const u of[-.6,-.2,.2,.6]){c.moveTo(bx+u*w,y0+3);c.quadraticCurveTo(bx+u*w*1.08,(y0+y1)/2,bx+u*w*.96,y1+3)}c.stroke();
    if(D){c.fillStyle='rgba(20,28,20,.75)';for(const [x,y,r] of[[-.45,.45,3.4],[.35,.7,2.6],[.12,.25,2]]){ell(c,bx+x*w,y0+(y1-y0)*y,r,r*1.2);c.fill()}
      c.strokeStyle='rgba(143,148,128,.8)';c.lineWidth=1.3;c.beginPath();for(const x of[-.7,-.25,.3,.75]){c.moveTo(bx+x*w,y1+2);c.lineTo(bx+x*w+Math.sin(t*2+x*9)*2,y1+8)}c.stroke()}
    else if(mark){const my=y0+(y1-y0)*.4;c.fillStyle='rgba(200,68,58,.88)';c.fillRect(bx-w+3,y0+(y1-y0)*.7,w*2-6,4);ell(c,bx,my,6.6,6.6);fs(c,'#2f333d',OUT,1.3);ell(c,bx-1.8,my-2,2,1.7);c.fillStyle='rgba(255,255,255,.5)';c.fill();c.strokeStyle=W.trim;c.lineWidth=1;ell(c,bx,my,8.8,8.8);c.stroke()}};
  const furl=(m,yy,w)=>{spar(m.x-w,yy,m.x+w,yy,1.2,1.2);rr(c,m.x-w+2,yy-.5,w*2-4,5,2.5);fs(c,W.sail2,OUT,1);c.strokeStyle=OUT;c.lineWidth=.7;c.beginPath();for(let x=m.x-w+5;x<m.x+w-2;x+=5){c.moveTo(x,yy-.5);c.lineTo(x,yy+4.5)}c.stroke()};
  sail(MM,MM.b-82,MM.b-61,21,false);sail(MM,MM.b-57,MM.b-30,30,true);furl(MM,MM.b-89,12);
  sail(MF,MF.b-71,MF.b-53,18,false);sail(MF,MF.b-49,MF.b-28,25,false);furl(MF,MF.b-76,11);furl(MZ,MZ.b-50,12);
  /* the crow's nest and its lookout, the pennants, the ensign at the stern */
  rr(c,MM.x-6,MM.b-86,12,5,2);fs(c,W.wood2,OUT,1.2);ell(c,MM.x+3,MM.b-87.5,2.2,2.2);fs(c,W.skin,OUT,.8);
  for(const [m,len] of[[MZ,12],[MM,30],[MF,16]]){const tp=m.b-m.h;line(c,m.x,tp,m.x,tp-9,OUT,2);flag(c,m.x,tp-9,t,W.flag,len,6)}
  line(c,-81,-40,-81,-64,OUT,2.4);line(c,-81,-40,-81,-64,W.wood,1.3);flag(c,-81,-64,t+1,W.ens,18,11);
  /* the near shrouds and their ratlines, down to the chains on the hull's side */
  for(const m of[MZ,MM,MF]){const hy=m.b-m.h*.62;for(const s of[-1,1])R(m.x,hy,m.x+s*12,wsTop(m.x+s*12)+3);c.strokeStyle=W.rope;c.lineWidth=.7;c.beginPath();for(let i=1;i<6;i++){const u=i/6,y=hy+(wsTop(m.x)+3-hy)*u,w=12*u;c.moveTo(m.x-w,y);c.lineTo(m.x+w,y)}c.stroke()}
  /* the far rail, and heads of the crew showing over the near one */
  line(c,-44,-31,62,-33,OUT,2.6);line(c,-44,-31,62,-33,W.wood2,1.4);
  for(const [x,cap] of[[-24,W.cap],[8,W.cap],[22,W.cap],[50,W.cap]]){ell(c,x,wsTop(x)-2.5,2.8,2.8);fs(c,W.skin,OUT,.9);ell(c,x,wsTop(x)-4,3,1.7);fs(c,cap,OUT,.8)}
  ell(c,-64,-44.5,3,3);fs(c,W.skin,OUT,.9);c.beginPath();c.moveTo(-68,-46);c.lineTo(-64,-50);c.lineTo(-60,-46);c.closePath();fs(c,'#1d1a22',OUT,.8);
  /* the hull: shaded top to bottom, planks following the sheer */
  g=c.createLinearGradient(0,-40,0,10);g.addColorStop(0,W.hull1);g.addColorStop(.55,W.hull2);g.addColorStop(1,W.hull0);wsHullPath(c);c.fillStyle=g;c.fill();
  c.save();wsHullPath(c);c.clip();c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=.9;c.beginPath();for(let k=4;k<44;k+=4.2){for(let x=-80;x<=88;x+=4){const y=wsTop(Math.min(x,66))+k;if(x===-80)c.moveTo(x,y);else c.lineTo(x,y)}}c.stroke();
  /* the wale: two dark bands with a gilded line between, the upper rail gilt */
  for(const [k,w] of[[12,4],[21,3.2]]){c.strokeStyle=W.wale;c.lineWidth=w;c.beginPath();for(let x=-80;x<=88;x+=4){const y=wsTop(Math.min(x,66))+k;if(x===-80)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
  c.strokeStyle=W.trim;c.lineWidth=1.1;c.beginPath();for(let x=-80;x<=88;x+=4){const y=wsTop(Math.min(x,66))+16.5;if(x===-80)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke();c.restore();
  wsHullPath(c);c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();
  c.strokeStyle=W.trim;c.lineWidth=1.5;c.beginPath();for(let x=-79;x<=66;x+=4){const y=wsTop(x)+1.2;if(x===-79)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke();
  c.fillStyle=W.trim;for(let x=-76;x<=64;x+=6){ell(c,x,wsTop(x)-1.6,.9,1.4);c.fill()}
  /* the small closed ports of the upper battery, and the three great guns run out below them, their lids raised */
  for(const x of[-58,-18,18,52]){const y=wsTop(x)+8;rr(c,x-2.6,y-2.4,5.2,4.8,1);fs(c,W.lid,OUT,.8)}
  for(let k=0;k<3;k++){const x=WS_GUN[k],y=-15,f=fl[k]||0,rc=f*2.2;
    c.save();c.translate(x,y-8);c.rotate(-.5);rr(c,-4.6,-3,9.2,4,1);fs(c,W.lid,OUT,1);c.restore();
    rr(c,x-5.4,y-5,10.8,10,1.6);fs(c,'#120a06',W.trim,1.3);
    ell(c,x,y+.6-rc*.3,4.4-rc*.5,3.8-rc*.4);fs(c,W.bronze,OUT,1.2);ell(c,x-1.2,y-.6,1.6,1);c.fillStyle=W.bronze2;c.fill();ell(c,x,y+1-rc*.3,2.1,1.8);c.fillStyle='#0c0806';c.fill();
    if(f>0){glow(c,x,y+6,18+f*14,W.flash,f);c.fillStyle=`rgba(255,245,200,${f})`;ell(c,x,y+7,4+f*6,3+f*4);c.fill()}}
  /* the stern: the quarter gallery with its lit windows and the lanterns */
  c.beginPath();c.moveTo(-80,-40);c.lineTo(-62,-40);c.quadraticCurveTo(-58,-30,-62,-20);c.lineTo(-82,-20);c.quadraticCurveTo(-86,-30,-80,-40);c.closePath();g=c.createLinearGradient(0,-40,0,-20);g.addColorStop(0,W.hull1);g.addColorStop(1,W.hull2);c.fillStyle=g;c.fill();c.strokeStyle=OUT;c.lineWidth=1.6;c.stroke();
  line(c,-80,-39,-62,-39,W.trim,1.4);line(c,-82,-21,-62,-21,W.trim,1.4);
  for(const x of[-76,-68]){rr(c,x-2.8,-34,5.6,8,1.5);c.fillStyle=`rgba(${W.win},${.8+.15*Math.sin(t*3+x)})`;c.fill();c.strokeStyle=OUT;c.lineWidth=.8;c.stroke();line(c,x,-34,x,-26,'rgba(60,35,15,.6)',.6)}
  glow(c,-72,-30,20,W.win,.3);
  for(const x of[-84,-74]){line(c,x,-41,x,-48,OUT,1.6);glow(c,x,-51,12,W.win,.6+.15*Math.sin(t*4+x));rr(c,x-2.2,-54,4.4,5.4,1.2);fs(c,W.lamp,OUT,.9)}
  /* the bow: the figurehead under the bowsprit (the dead world's a skull), the anchor at the cathead and its cable into the water */
  if(D){ell(c,80,-22,3.6,3.2);fs(c,'#e6dfcf',OUT,1.1);c.fillStyle='#1b1418';ell(c,79,-22.5,.8,.8);c.fill();ell(c,81.5,-22.5,.8,.8);c.fill()}
  else{c.beginPath();c.moveTo(74,-26);c.quadraticCurveTo(86,-28,84,-18);c.quadraticCurveTo(80,-20,74,-20);c.closePath();fs(c,W.trim,OUT,1.1)}
  c.strokeStyle=D?'#3a3a30':'#2e2c34';c.lineWidth=1.3;c.setLineDash([2,1.4]);c.beginPath();c.moveTo(68,-22);c.quadraticCurveTo(76,-10,82,4);c.stroke();c.setLineDash([]);
  c.beginPath();c.moveTo(64,-22);c.lineTo(64,-12);c.moveTo(60,-14);c.quadraticCurveTo(64,-9,68,-14);c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();c.strokeStyle=D?'#5a5f52':'#6d7380';c.lineWidth=1.1;c.stroke();
  if(D){c.strokeStyle='rgba(70,120,60,.85)';c.lineWidth=1.6;c.beginPath();for(const x of[-60,-30,-4,26,56])c.moveTo(x,0),c.quadraticCurveTo(x+3,5,x+1+Math.sin(t*2+x)*1.4,11);c.stroke()}
  c.restore();
  /* ---- the water over its foot: the hull sinks into the pool, foam breaks along the waterline, the bow wave ---- */
  c.save();c.translate(0,bob*.3);
  c.beginPath();c.moveTo(-90,24);for(let x=-90;x<=96;x+=4)c.lineTo(x,(D?-3:0)+Math.sin(t*2.6+x*.12)*1.4+Math.sin(t*1.7-x*.05)*.8);c.lineTo(96,24);c.closePath();
  g=c.createLinearGradient(0,-2,0,22);g.addColorStop(0,`rgba(${W.water2},.85)`);g.addColorStop(.35,`rgba(${W.water},.9)`);g.addColorStop(1,`rgba(${W.water},.0)`);c.fillStyle=g;c.fill();
  for(let x=-80;x<=86;x+=5){const k=Math.sin(t*3.1+x*.41),r=1.8+k*1;if(r<.6)continue;c.fillStyle=`rgba(${W.foam},${.5+.3*k})`;ell(c,x,(D?-3:0)+Math.sin(t*2.6+x*.12)*1.4,r*1.6,r*.8);c.fill()}
  c.strokeStyle=`rgba(${W.foam},.8)`;for(let i=0;i<2;i++){const u=(t*.6+i*.5)%1;c.globalAlpha=1-u;c.lineWidth=2-u;c.beginPath();c.moveTo(82+u*10,-2-u*2);c.quadraticCurveTo(90+u*12,-6+u,96+u*16,2+u*3);c.stroke()}c.globalAlpha=1;
  c.restore()}

ENGINE_ART.barge=(c,q,t)=>wsDraw(c,q,t,false);
DENGINE_ART.barge=(c,q,t)=>wsDraw(c,q,t,true);

/* the broadside: the volley's shots are fired here from the side that faces the spot, flat and fast (the base engineTick lobs them like mortar shells) */
{const f0=engineFire;engineFire=function(E,x,y){const r=f0.apply(this,arguments);if(E.kind==='barge')E.q.side=x<E.x?-1:1;return r}}
{const t0=engineTick;engineTick=function(E,dt){if(E.kind!=='barge')return t0(E,dt);const due=E.volley.filter(v=>!v.gone&&v.t-dt<=0);if(due.length)E.volley=E.volley.filter(v=>!due.includes(v));t0(E,dt);
  const q=E.q,side=q.side||1;for(const v of due){q.flash[v.k]=1;SFX.thump();G.shake=Math.max(G.shake,.15);const m=wsMuzzle(E,side,v.k),mx=m.x,my=m.y+6;
    for(let i=0;i<7;i++)part(mx+rand(-6,6),my+rand(-3,3),rand(-30,30),rand(10,40),rand(.4,.8),rand(5,9),'rgba(200,200,205,.7)','smoke');fx({k:'flash',x:mx,y:my,r:22,life:.12});
    const L=Math.hypot(v.x-mx,v.y-my);G.projs.push({k:'bomb',cball:true,x0:mx,y0:my,x1:v.x,y1:v.y,dmg:110*G.L.hpMul,r:70,fire:false,scorch:false,stun:.5,slowK:false,t:0,dur:clamp(L/WARSHIP.spd,.22,.85),h:WARSHIP.arc,x:mx,y:my,px:mx,py:my})}}}
/* the cannonball in flight: an iron ball with a streak of smoke behind (the dead world's a ball of green corpse-fire) */
{const b0=SHOT_ART.bomb;SHOT_ART.bomb=function(c,p,D){if(!p.cball)return b0(c,p,D);const dx=(p.px-p.x)*3,dy=(p.py-p.y)*3;
  c.strokeStyle=D?'rgba(150,255,150,.35)':'rgba(220,220,225,.5)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(dx,dy);c.stroke();
  if(D){glow(c,0,0,12,'140,255,140',.8);ell(c,0,0,4.6,4.6);fs(c,'#9dff9a',OUT,1.2)}else{ell(c,0,0,4.6,4.6);fs(c,'#2f333d',OUT,1.2);ell(c,-1.4,-1.6,1.6,1.4);c.fillStyle='rgba(255,255,255,.55)';c.fill()}}}
/* the icon in the toasts and on the engine's card: the whole ship, masts and pennant too */
{const i0=engineIcon;engineIcon=function(kind,size){if(kind!=='barge')return i0(kind,size);const cv2=document.createElement('canvas');cv2.width=cv2.height=size*2;const c=cv2.getContext('2d'),k=size/215;
  c.setTransform(2*k,0,0,2*k,size*.86,size*1.5);wsDraw(c,{flash:[0,0,0],load:0,side:1},1,DEAD);return cv2}}
/* the tap box: the hull and the sails above it */
{const a0=engineAt;engineAt=function(x,y){const E=G.engine;if(!E||E.demo||E.kind!=='barge')return a0(x,y);const dx=x-E.x,dy=y-E.y,z=Math.min(UIZ,1.4);
  return dx>-90*z&&dx<100*z&&dy>-E.def.h-20&&dy<18*z}}

Lang.add(String.raw`
Powder warship
火药战舰

Drowned warship
沉没的战舰

the powder-merchant's warship
火药商人的战舰

A merchant warship moored in the pool under the falls, three great brass guns on the side it shows you and a crew who sell a broadside: three cannonballs a second apart on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire in a battle.
停在瀑布下水潭里的商人战舰，朝着你的这一舷有三门黄铜巨炮，船员卖的是一轮舷侧齐射：三发炮弹隔一秒一发，打在你选的点上，每发 110，范围 70，只打地面。一场里每雇一次，价格涨一半。

The powder-merchant's warship is moored under the falls. Tap it to hire a broadside.
火药商人的战舰停在瀑布下面。点它可以雇一轮舷侧齐射。

Half under the water, hull green with weed, moored in the blood under the falls. The crew drowned long ago and still take gold: three balls of corpse-fire on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire.
半沉在水里，船壳长满绿苔，停在瀑布下的血潭里。船员早就淹死了，却还收金币：三团尸火炮弹打在你选的点上，每发 110，范围 70，只打地面。每雇一次价格涨一半。
`);
