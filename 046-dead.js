/* ================= the hollowed world: its art =================
   Everything here is the dead version of something in the parts above. DEAD (declared in core) picks which one is drawn. */
const ROT='#7d8a6a',ROT2='#56614a',ROT3='#a3ad8e',MEAT='#8e1b1f',MEAT2='#b3262a',GORE='#5a0c10',BONE='#e6dfc8',BONE2='#b8b09a',RAG='#4a3f3a',RAG2='#2e2a30';
const BLOOD=['#9c0f14','#c81e24','#6e0a0e','#4a060a','#7a0e12'];
/* any colour, drained and darkened: used through REMAP for things that have no dead drawing of their own */
const DCOL=new Map();
function deadCol(col){let o=DCOL.get(col);if(o)return o;let r,g,b,a=1;
  if(col[0]==='#'){const h=col.length===4?col[1]+col[1]+col[2]+col[2]+col[3]+col[3]:col.slice(1);r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16)}
  else{const m=col.match(/[\d.]+/g);if(!m||m.length<3){DCOL.set(col,col);return col}r=+m[0];g=+m[1];b=+m[2];a=m[3]==null?1:+m[3]}
  const l=.3*r+.59*g+.11*b,k=.74;r=(r+(l-r)*k)*.66+8;g=(g+(l-g)*k)*.6;b=(b+(l-b)*k)*.62+4;
  o=`rgba(${r|0},${g|0},${b|0},${a})`;DCOL.set(col,o);return o}
function zeye(c,x,y,r){glow(c,x,y,r*3.4,'255,40,30',.85);c.fillStyle='#ff3b2f';ell(c,x,y,r,r);c.fill();c.fillStyle='#ffd9c9';ell(c,x+r*.25,y-r*.25,r*.4,r*.4);c.fill()}
function drip(c,x,y,len,w){w=w||1.4;c.strokeStyle='#9c0f14';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+len);c.stroke();c.fillStyle='#9c0f14';ell(c,x,y+len+1,w*.8,w*1.1);c.fill()}
/* a shamble: the front leg steps, the back one drags and shows bone */
function zlegs(c,a,spread,len,col,lw){const s=Math.sin(a)*len*.6,s2=Math.sin(a-.9)*len*.28-1.5;
  c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=lw+2.4;c.beginPath();c.moveTo(-spread,-len);c.lineTo(-spread+s2,0);c.moveTo(spread,-len);c.lineTo(spread-s,0);c.stroke();
  c.strokeStyle=col;c.lineWidth=lw;c.stroke();
  c.strokeStyle=BONE;c.lineWidth=lw*.5;c.beginPath();c.moveTo(-spread+s2*.45,-len*.55);c.lineTo(-spread+s2,-1);c.stroke()}
function zhead(c,x,y,skin,t){
  poly(c,[x-5,y-2,x-14,y-7,x-6,y+3]);fs(c,skin,OUT,1.5);poly(c,[x+4,y-3,x+8,y-6,x+7,y+1]);fs(c,GORE,OUT,1.3);
  ell(c,x,y,7.5,6.5);fs(c,skin,OUT,1.6);
  c.beginPath();c.arc(x-1.5,y-2.5,4.2,Math.PI*1.05,Math.PI*1.85);c.closePath();fs(c,BONE,OUT,1);
  c.fillStyle='#1b0b0e';ell(c,x+3.2,y-1,2.4,2.5);c.fill();zeye(c,x+3.4,y-1,1.1);
  const jo=1.2+Math.abs(Math.sin(t*3.1))*1.6;c.beginPath();c.moveTo(x-1,y+3);c.lineTo(x+6.5,y+2.2);c.lineTo(x+5.5,y+4+jo);c.lineTo(x,y+4.6+jo*.6);c.closePath();fs(c,'#3a0709',OUT,1.2);
  c.fillStyle=BONE;for(const q of[1.2,3,4.8]){poly(c,[x+q-.6,y+3,x+q,y+4.8,x+q+.6,y+2.9]);c.fill()}
  line(c,x+4.5,y+5+jo,x+4.3,y+8+jo,'#9c0f14',1.2)}

/* ----- the dead: same keys, same feet-at-origin convention as ENEMY_ART ----- */
const ZOMBIE_ART={
  gnaw(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*1.4,sw=swing(k),tw=Math.sin(t*9)*.5;zlegs(c,a,3.5,7,ROT2,3.4);c.translate(0,-bob);c.rotate(.16+Math.sin(a*.5)*.05);
    c.strokeStyle=OUT;c.lineWidth=3.6;c.lineCap='round';c.beginPath();c.moveTo(-1,-8);c.quadraticCurveTo(-5,-3+tw,-2,-1);c.stroke();c.strokeStyle='#c2545a';c.lineWidth=1.8;c.stroke();
    rr(c,-6,-17,12,11,4);fs(c,RAG,OUT,1.6);
    ell(c,1.5,-11.5,3.6,3.2);fs(c,'#6e0a0e',OUT,1.1);c.strokeStyle=BONE;c.lineWidth=1;c.beginPath();c.moveTo(-1,-12.5);c.lineTo(4,-12.5);c.moveTo(-1,-10.5);c.lineTo(4,-10.5);c.stroke();
    line(c,-5,-15,-11,-22,BONE2,1.4);
    c.save();c.translate(4,-14);c.rotate(-.15-sw*.9+Math.sin(a)*.12);line(c,0,0,10,0,OUT,4.4);line(c,0,0,10,0,ROT,2.4);c.strokeStyle=BONE;c.lineWidth=1.1;c.beginPath();for(const d of[-1.6,0,1.6]){c.moveTo(10,d);c.lineTo(13,d*1.5)}c.stroke();c.restore();
    c.save();c.translate(3,-11);c.rotate(.2-sw*.7-Math.sin(a)*.12);line(c,0,0,8,0,OUT,4.2);line(c,0,0,5,0,ROT,2.2);line(c,5,0,8,0,BONE,1.4);c.restore();
    zhead(c,2,-22,ROT,t)},
  sapper(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*2,p=.6+.4*Math.sin(t*14);zlegs(c,a,3.5,7,ROT2,3.4);c.translate(0,-bob);c.rotate(.2);
    rr(c,-6,-17,12,11,4);fs(c,MEAT,OUT,1.6);
    c.strokeStyle='#e9b9b0';c.lineWidth=.9;c.beginPath();c.moveTo(-4,-15);c.lineTo(-3,-8);c.moveTo(0,-16);c.lineTo(0,-8);c.moveTo(4,-15);c.lineTo(3,-8);c.stroke();
    line(c,-4,-14,-7,-28,OUT,4.6);line(c,-4,-14,-7,-28,ROT,2.6);line(c,5,-14,8,-28,OUT,4.6);line(c,5,-14,8,-28,ROT,2.6);
    zhead(c,1,-21,ROT,t*3);
    const r=1+p*.08;c.save();c.translate(0,-37);c.scale(r,r);glow(c,0,0,22,'255,70,40',.35+.4*p);ell(c,0,0,11.5,9.5);fs(c,MEAT2,OUT,1.6);ell(c,-3,-2,5,3.5);c.fillStyle='rgba(255,190,150,.35)';c.fill();
    c.strokeStyle='#4a060a';c.lineWidth=1;c.beginPath();c.moveTo(-9,2);c.quadraticCurveTo(-3,-2,-1,5);c.moveTo(8,-3);c.quadraticCurveTo(3,0,4,6);c.moveTo(-2,-8);c.lineTo(1,-2);c.stroke();
    c.fillStyle=`rgba(255,230,120,${.5+.5*p})`;for(const q of[[-5,3],[5,2],[1,-5]]){ell(c,q[0],q[1],1.6,1.6);c.fill()}c.restore()},
  brute(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*2,p=Math.sin(t*2.6)*.5+.5;zlegs(c,a,7,11,ROT2,6);c.translate(0,-bob);
    c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=5;c.beginPath();c.moveTo(4,-12);c.quadraticCurveTo(10,-4+p*2,5,-1);c.quadraticCurveTo(1,2,-2,-2);c.stroke();c.strokeStyle='#c2545a';c.lineWidth=2.8;c.stroke();
    c.save();c.scale(1+p*.05,1);rr(c,-16,-38,32,30,13);fs(c,ROT);rr(c,2,-36,13,26,9);c.fillStyle='rgba(20,40,10,.2)';c.fill();
    c.beginPath();c.moveTo(-3,-34);c.quadraticCurveTo(3,-24,-2,-11);c.quadraticCurveTo(-7,-24,-3,-34);c.closePath();fs(c,MEAT2,OUT,1.4);
    c.strokeStyle=BONE;c.lineWidth=1.1;c.beginPath();for(const y of[-30,-25,-20,-15]){c.moveTo(-6,y);c.lineTo(2,y+1)}c.stroke();
    for(const q of[[-10,-28,3.2],[9,-30,2.6],[-9,-16,2.4],[10,-17,3]]){glow(c,q[0],q[1],q[2]*2.6,'190,255,90',.35+.3*p);ell(c,q[0],q[1],q[2],q[2]);fs(c,'#c9d86a',OUT,1)}
    c.restore();
    ell(c,5,-40,8,7);fs(c,ROT);c.fillStyle='#1b0b0e';ell(c,8,-41,2.2,2.2);c.fill();zeye(c,8.2,-41,1.1);
    c.beginPath();c.moveTo(3,-37);c.lineTo(11,-37.5);c.lineTo(10,-33.5);c.lineTo(4,-33);c.closePath();fs(c,'#3a0709',OUT,1);c.fillStyle=BONE;poly(c,[5,-37,6,-34.6,7,-37]);c.fill();poly(c,[8,-37.2,9,-35,10,-37.4]);c.fill();
    drip(c,7,-33,3+p*2,1.3);
    c.save();c.translate(9,-29);c.rotate(-1.15+swing(k)*2.1);line(c,0,0,11,2,OUT,8.5);line(c,0,0,11,2,ROT,6);
    line(c,12,2,12,-24,OUT,7.5);line(c,12,2,12,-24,ROT3,5);rr(c,8,-30,11,7,3);fs(c,ROT3,OUT,1.4);ell(c,12,3,3.4,3);fs(c,MEAT2,OUT,1.2);c.fillStyle=BONE;ell(c,12,3,1.3,1.3);c.fill();c.restore()},
  shield(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*1.4;zlegs(c,a,4,8,'#3a3038',4.4);c.translate(0,-bob);
    line(c,-5,-6,-11,-44,OUT,3.6);line(c,-5,-6,-11,-44,'#5b4636',1.8);c.beginPath();c.moveTo(-11,-44);c.quadraticCurveTo(-1,-52,7,-43);c.quadraticCurveTo(-1,-47,-10,-41);c.closePath();fs(c,'#9aa0a8',OUT,1.2);drip(c,5,-43,3,1);
    rr(c,-8,-24,16,17,4);fs(c,RAG2);
    ell(c,0,-29,6.4,6.6);fs(c,BONE);c.fillStyle='#1b0b0e';ell(c,2.6,-30,1.9,2.1);c.fill();ell(c,-1.8,-30,1.5,1.8);c.fill();zeye(c,2.8,-30,.9);
    c.strokeStyle=OUT;c.lineWidth=.9;c.beginPath();for(const x of[-1,1,3]){c.moveTo(x,-25.4);c.lineTo(x,-23.6)}c.stroke();
    c.beginPath();c.arc(-.5,-30,7.6,Math.PI*.9,Math.PI*1.95);c.lineTo(-3,-27);c.quadraticCurveTo(-9,-22,-8,-31);c.closePath();fs(c,RAG2,OUT,1.4);
    c.save();c.translate(swing(k)*4,0);poly(c,[3,-24,6,-31,13,-31,16,-24,14,-2,5,-2]);fs(c,'#4a3424');poly(c,[10,-31,13,-31,16,-24,14,-2,10,-2]);c.fillStyle='rgba(0,0,0,.22)';c.fill();
    line(c,9.5,-27,9.5,-12,BONE2,1.8);line(c,6.5,-22,12.5,-22,BONE2,1.8);
    c.strokeStyle='#8a8f98';c.lineWidth=1.3;c.setLineDash([2,1.6]);c.beginPath();c.moveTo(4,-10);c.lineTo(15,-7);c.stroke();c.setLineDash([]);
    const hw=Math.sin(t*5)*1.2;line(c,14,-16,18+hw,-18,OUT,3);line(c,14,-16,18+hw,-18,ROT,1.6);
    drip(c,7,-2,2.5,1.1);c.restore()},
  /* a Spitter's cousin carrying its own funeral fire in a skull */
  torch(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*1.6,s=swing(k),p=.5+.5*Math.sin(t*6);zlegs(c,a,3.5,9,ROT2,3.4);c.translate(0,-bob);
    rr(c,-5,-21,10,13,4);fs(c,RAG2,OUT,1.6);line(c,-3,-19,-7,-13,OUT,4);line(c,-3,-19,-7,-13,ROT,2.2);ell(c,-7.4,-12.4,1.7,1.7);fs(c,MEAT2,OUT,1);
    ell(c,1.5,-30,5.6,5.2);fs(c,ROT,OUT,1.5);c.fillStyle='#1b0b0e';ell(c,4.1,-31,1.9,2);c.fill();zeye(c,4.3,-31,.9);c.beginPath();c.arc(.9,-30.8,6,Math.PI*.9,Math.PI*1.8);c.lineTo(-3.5,-27);c.closePath();fs(c,RAG2,OUT,1.3);
    c.save();c.translate(1,-21);c.rotate(-.25+s*.9);line(c,0,0,3,-7,OUT,5);line(c,0,0,3,-7,ROT,3);
    if(k<.5){c.translate(3,-8);c.rotate(-.8);line(c,0,0,12,0,OUT,3.4);line(c,0,0,12,0,'#3a2c22',1.8);drawSkull(c,14,0,.42);glow(c,14,-3,12,'255,140,40',.5+.4*p);c.fillStyle='#ff8a2e';c.beginPath();c.moveTo(11,-2);c.quadraticCurveTo(12,-9-p*3,14,-11-p*3);c.quadraticCurveTo(16,-8,17,-2);c.closePath();c.fill()}c.restore()},
  skirm(c,a,k,t){
    const bob=Math.abs(Math.sin(a))*1.6,s=swing(k),p=.5+.5*Math.sin(t*6);zlegs(c,a,3.5,9,ROT2,3.4);c.translate(0,-bob);
    rr(c,-5,-21,10,13,4);fs(c,RAG,OUT,1.6);
    c.strokeStyle=BONE;c.lineWidth=1;c.beginPath();for(const y of[-18,-15.5,-13]){c.moveTo(-2,y);c.lineTo(3.5,y)}c.stroke();
    line(c,-3,-19,-7,-13,OUT,4);line(c,-3,-19,-7,-13,ROT,2.2);ell(c,-7.4,-12.4,1.7,1.7);fs(c,MEAT2,OUT,1);
    c.save();c.translate(1,-21);c.rotate(-.25+s*.9);line(c,0,0,3,-7,OUT,5);line(c,0,0,3,-7,ROT,3);
    glow(c,3.5,-4,9,'170,255,70',.4+.4*p+s*.2);ell(c,4.4,-3.6,3.2+p*.8,3.6+p*.8);fs(c,'#b9e04a',OUT,1.1);
    c.translate(3,-9);ell(c,0,0,5.6,5.2);fs(c,ROT,OUT,1.5);c.fillStyle='#1b0b0e';ell(c,2.6,-1,1.9,2);c.fill();zeye(c,2.8,-1,.9);
    const jo=2+s*4;c.beginPath();c.moveTo(-1,2.6);c.lineTo(5.6,1.6);c.lineTo(6.4,3.4+jo);c.lineTo(.5,4.4+jo*.5);c.closePath();fs(c,'#3a0709',OUT,1.1);c.fillStyle='#b9e04a';ell(c,3.4,3.6+jo*.4,1.6,1.2);c.fill();
    c.beginPath();c.arc(-.6,-.8,6,Math.PI*.9,Math.PI*1.8);c.lineTo(-5,3);c.closePath();fs(c,RAG2,OUT,1.3);c.restore()},
  bat(c,a,k,t){
    const f=Math.sin(t*13);
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*3,-2);c.quadraticCurveTo(s*13,-11-f*8,s*23,-3-f*10);c.lineTo(s*18,1-f*6);c.lineTo(s*15,-2-f*5);c.lineTo(s*11,4-f*3);c.lineTo(s*8,0);c.lineTo(s*4,4);c.closePath();c.fillStyle='rgba(90,12,16,.55)';c.fill();
      c.strokeStyle=OUT;c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(s*3,-2);c.quadraticCurveTo(s*13,-11-f*8,s*23,-3-f*10);c.moveTo(s*12,-8-f*6);c.lineTo(s*15,-2-f*5);c.moveTo(s*8,-6-f*3);c.lineTo(s*8,0);c.stroke();c.strokeStyle=BONE;c.lineWidth=1.5;c.stroke()}
    ell(c,0,1,5.5,7);fs(c,GORE,OUT,1.5);c.strokeStyle=BONE;c.lineWidth=1;c.beginPath();for(const y of[-2,1,4]){c.moveTo(-4,y);c.quadraticCurveTo(0,y+1.6,4,y)}c.stroke();
    ell(c,0,-6,5,4.6);fs(c,BONE,OUT,1.4);poly(c,[-1.6,-4,0,2,1.6,-4]);fs(c,'#3a3038',OUT,1);
    c.fillStyle='#1b0b0e';ell(c,-2.2,-6.6,1.5,1.6);c.fill();ell(c,2.2,-6.6,1.5,1.6);c.fill();zeye(c,-2.2,-6.6,.8);zeye(c,2.2,-6.6,.8);
    drip(c,0,7,2+Math.abs(f)*2,1)},
  shaman(c,a,k,t){
    const s=swing(k),fl=Math.sin(t*2.2)*2;c.translate(0,-5+fl*.6);c.rotate(Math.sin(a)*.05);
    c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=4;c.beginPath();c.moveTo(10,5);c.lineTo(12,-40);c.stroke();c.strokeStyle=BONE2;c.lineWidth=2.2;c.setLineDash([3,1.6]);c.stroke();c.setLineDash([]);
    glow(c,12,-46,12+s*14,'255,40,40',.6+s*.4);drawSkull(c,12,-46,.52);
    c.beginPath();c.moveTo(-6,-26);c.lineTo(6,-26);c.lineTo(10,0);c.lineTo(6,-5);c.lineTo(3,2);c.lineTo(0,-4);c.lineTo(-3,3);c.lineTo(-6,-4);c.lineTo(-10,1);c.closePath();fs(c,'#231a26');
    poly(c,[1,-26,6,-26,10,0,6,-5,3,2,1,-3]);c.fillStyle='rgba(0,0,0,.25)';c.fill();
    line(c,-5,-18,5,-18,MEAT2,1.6);
    c.strokeStyle=BONE;c.lineWidth=1;c.beginPath();for(const y of[-23,-21]){c.moveTo(-2.4,y);c.lineTo(2.6,y)}c.stroke();
    c.save();c.translate(-5,-24);c.rotate(-.6-s*1.1);line(c,0,0,-7,-6,OUT,3.4);line(c,0,0,-7,-6,BONE,1.6);for(const d of[-.5,0,.5])line(c,-7,-6,-7+Math.cos(2.4+d)*4,-6+Math.sin(-2+d)*4,BONE,1);c.restore();
    ell(c,0,-31,6.5,7);fs(c,BONE,OUT,1.6);c.fillStyle='#1b0b0e';ell(c,-1.2,-32,1.8,2.2);c.fill();ell(c,3.6,-32,1.8,2.2);c.fill();zeye(c,-1.2,-32,.85);zeye(c,3.6,-32,.85);
    c.fillStyle='#1b0b0e';poly(c,[1.2,-29.4,.4,-27.6,2,-27.6]);c.fill();c.strokeStyle=OUT;c.lineWidth=.9;c.beginPath();for(const x of[-1,1,3]){c.moveTo(x,-26.2);c.lineTo(x,-24.4)}c.stroke();
    poly(c,[-6,-36,-7,-43,-3.6,-38.6,-1,-45,1.4,-38.6,4.6,-44,6.6,-36]);fs(c,'#3a3038',OUT,1.3);
    for(let i=0;i<3;i++){const g=t*1.8+i*TAU/3;glow(c,Math.cos(g)*15,-20+Math.sin(g)*5,5,'255,60,50',.55)}},
  boss(c,a,k,t,e){
    const g=e&&e.g,bob=Math.abs(Math.sin(a))*2.4,p=.5+.5*Math.sin(t*3.2),core=g?'255,90,20':'255,40,40';zlegs(c,a,11,16,RAG2,9);c.translate(0,-bob);
    c.beginPath();c.moveTo(-18,-52);c.lineTo(-30,-10);c.lineTo(-24,-16);c.lineTo(-21,-6);c.lineTo(-16,-18);c.lineTo(-12,-10);c.lineTo(-6,-50);c.closePath();fs(c,'#4a0b10');
    for(const q of[[-17,-44,-.5],[-19,-34,-.2]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);line(c,0,0,-13,0,BONE2,1.6);line(c,-13,0,-15,-2,MEAT2,1.3);line(c,-13,0,-15,2,MEAT2,1.3);c.restore()}
    rr(c,-21,-57,42,43,14);fs(c,ROT2);rr(c,3,-55,17,39,10);c.fillStyle='rgba(0,0,0,.2)';c.fill();
    c.beginPath();c.moveTo(-12,-46);c.quadraticCurveTo(0,-52,12,-45);c.quadraticCurveTo(15,-32,9,-22);c.quadraticCurveTo(0,-18,-10,-23);c.quadraticCurveTo(-15,-34,-12,-46);c.closePath();fs(c,'#3a0709',OUT,1.6);
    glow(c,0,-34,16+p*7,core,.6+.35*p);c.fillStyle=g?'#ff9a3c':'#ff3b2f';ell(c,0,-34,5.5+p,6+p);c.fill();c.fillStyle='rgba(255,235,200,.8)';ell(c,-1,-36,2,2);c.fill();
    c.lineCap='round';c.beginPath();for(const y of[-43,-37,-31,-25]){c.moveTo(-11,y);c.quadraticCurveTo(-5,y+3,-2,y+1);c.moveTo(11,y);c.quadraticCurveTo(5,y+3,2,y+1)}c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle=BONE;c.lineWidth=1.7;c.stroke();
    rr(c,-21,-22,42,8,3);fs(c,'#33242a');drawSkull(c,0,-18,.5);
    ell(c,5,-62,12,10);fs(c,ROT2);c.save();c.beginPath();c.rect(5,-74,14,24);c.clip();ell(c,5,-62,12,10);fs(c,BONE);c.restore();
    c.beginPath();c.arc(5,-64,12.5,Math.PI,0);c.lineTo(17.5,-61);c.lineTo(-7.5,-61);c.closePath();fs(c,'#33303a');line(c,-2,-70,3,-62,OUT,1.4);
    c.beginPath();c.moveTo(-5,-69);c.quadraticCurveTo(-17,-73,-15,-86);c.quadraticCurveTo(-9,-76,-1,-74);c.closePath();fs(c,BONE2);poly(c,[11,-74,15,-69,21,-75,17,-78,15,-74]);fs(c,BONE2);
    c.fillStyle='#1b0b0e';ell(c,6,-59,2.6,2.2);c.fill();ell(c,12.5,-59,2.8,2.4);c.fill();glow(c,9,-59,9,core,.9);zeye(c,6,-59,1.3);zeye(c,12.5,-59,1.4);
    c.save();c.translate(4,-54);c.rotate(.18+Math.sin(t*2.4)*.07);poly(c,[0,0,13,-1,12,5,2,6]);fs(c,BONE,OUT,1.3);c.fillStyle='#1b0b0e';for(const x of[2.5,5.5,8.5])c.fillRect(x,0,1,2.6);c.restore();drip(c,9,-48,4+p*3,1.5);
    ell(c,-16,-50,10,8);fs(c,'#33303a');poly(c,[-20,-56,-18,-66,-13,-57]);fs(c,BONE,OUT,1.3);
    c.save();c.translate(15,-45);c.rotate(-1.2+swing(k)*2.2);line(c,0,0,15,3,OUT,12);line(c,0,0,15,3,ROT2,9);line(c,5,1,15,3,BONE,3);
    line(c,15,8,15,-36,OUT,6);line(c,15,8,15,-36,'#4a3424',3.6);rr(c,3,-50,24,18,4);fs(c,'#6d6470');rr(c,3,-40,24,8,3);c.fillStyle='rgba(156,15,20,.85)';c.fill();drip(c,8,-32,5,1.6);drip(c,21,-32,3,1.4);c.restore()},
  /* what is left of Gorrath, and what is wearing it */
  gorrath(c,a,k,t){
    c.lineCap='round';for(let i=0;i<5;i++){const g=-2.5+i*.46+Math.sin(t*1.7+i)*.12,l=44+((i*7)%3)*9;c.beginPath();c.moveTo(-8,-50);c.quadraticCurveTo(-8+Math.cos(g)*l*.5,-62+Math.sin(g)*l*.5,-8+Math.cos(g)*l,-50+Math.sin(g)*l+Math.sin(t*3+i)*5);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle='#4a0b10';c.lineWidth=3.4;c.stroke()}
    glow(c,2,-66,58,'255,60,20',.3+.14*Math.sin(t*2));ZOMBIE_ART.boss(c,a,k,t,{g:1})}
};

/* ----- the dead: the living's numbers, under their new names ----- */
const ZENEMIES={};for(const k in ENEMIES)ZENEMIES[k]=Object.assign({},ENEMIES[k]);
Object.assign(ZENEMIES.gnaw,{name:'Shambler',trait:'What is left of a Gnawling. No slower to bite. Arrives in crowds.'});
Object.assign(ZENEMIES.brute,{name:'Bloat',trait:"Swollen and split down the middle. Its club is somebody's leg, and it breaks thin towers just as fast."});
Object.assign(ZENEMIES.shield,{name:'Coffin-bearer',trait:'Carries its own lid. Arrows and kegs barely dent it. Bloodwell bolts go straight through.'});
Object.assign(ZENEMIES.skirm,{name:'Spitter',trait:'Spits bile at any tower in reach, even while walking.'});
Object.assign(ZENEMIES.torch,{name:'Pyre-bearer',trait:'Carries its own funeral fire in a skull and throws it at your towers. What it sets alight burns until it is put out.'});
Object.assign(ZENEMIES.bat,{name:'Carrion wing',trait:'Bone and a little skin. Flies over your towers. Only arrows and Bloodwell bolts reach it.'});
Object.assign(ZENEMIES.sapper,{name:'Screamer',trait:'Runs a sac of corpse gas into the first tower it meets. Shoot it before it arrives.'});
Object.assign(ZENEMIES.shaman,{name:'Gravecaller',trait:'Knits the dead around it back together, and shrugs off magic.'});
Object.assign(ZENEMIES.boss,{name:'Hollow Warlord',trait:'You killed it once already. Pin it at a Bonehold and throw everything at it.'});
const EDEF=k=>(DEAD?ZENEMIES:ENEMIES)[k],EART=k=>(DEAD?ZOMBIE_ART:ENEMY_ART)[k];
/* the living world's words, said the way they are said now */
const DWORDS=[['An Ironhold','A Bonehold'],['an Ironhold','a Bonehold'],['Longbow Roost','Gallows Roost'],['Powder Kiln','Corpse Kiln'],['Ironhold','Bonehold'],['Moonwell','Bloodwell'],['Toll gate','Grave toll'],['Tithe barn','Bone tithe'],['Counting house','Reckoning house'],['Bounty post','Head price'],['Customs house','Charnel customs'],['Gatehouse','Grave gate'],['Treasury','Blood vault'],['Sellsword palisade','Bone palisade'],['Gloomwing','Carrion wing'],['Shieldbearer','Coffin-bearer'],['Skirmisher','Spitter'],['Sapper','Screamer'],['sapper','Screamer'],['Torchbearer','Pyre-bearer'],['Hob Stonewright','Hob the Gravedigger'],['Master mason','Gravedigger'],["Mason's oath",'Blood oath'],['Brute','Bloat'],['Gnawling','Shambler'],['Bone shaman','Gravecaller'],['Warlord','Hollow Warlord'],['javelin','bile'],['Javelin','Bile'],['powder keg','sac of corpse gas']];
const DWT=s=>{if(DEAD)for(const w of DWORDS)s=s.split(w[0]).join(w[1]);return s};

/* ----- towers: what the masons build with now ----- */
Object.assign(TOWERS.bastion,{dnames:['Bonehold','Spiked Bonehold','Screaming Keep'],ddesc:'A squat keep of skulls and long bones. It stops the dead at its gate and grinds them down, and its walls shrug off a third of every blow.'});
Object.assign(TOWERS.roost,{dnames:['Gallows Roost','Twin Gallows',"Hangman's Spire"],ddesc:'The archer never left his post. Fast, far-reaching bone arrows; the only tower besides the Bloodwell that can hit flyers. Thin walls.'});
Object.assign(TOWERS.kiln,{dnames:['Corpse Kiln','Charnel Kiln','Pyre Foundry'],ddesc:'Lobs burning skulls that hurt everything where they land. What a Kiln kills stays dead. Slow to reload, and it cannot aim at flyers.'});
Object.assign(TOWERS.well,{dnames:['Bloodwell','Bloodtide','Stillheart'],ddesc:'The heart over the basin still beats. Its bolts ignore armor, leap between the dead and slow them, and it mends every tower within reach.'});
Object.assign(TOWERS.farm,{dnames:['Bone tithe','Bone hall','Reckoning house'],ddesc:'The villages are gone, and the tithe still comes. The house pays out a purse every time a wave begins and asks nothing of the road. It cannot fight and holds nobody.'});
Object.assign(TOWERS.gate,{dnames:['Grave toll','Grave gate','Charnel customs'],ddesc:'The toll keeper never left his window, and the dead still stop and pay. Nothing can knock it down: a Spitter makes the keeper duck, a Bloat smashes the bar, a Screamer blows it open for a while.'});
TOWERS.farm.alt.dname='Blood vault';TOWERS.gate.alt.dname='Head price';TOWERS.stake.dnames=['Bone palisade'];
TOWERS.bastion.alt.dname='Ossuary';TOWERS.roost.alt.dname='Bonethrower';TOWERS.kiln.alt.dname='Skull Mortar';TOWERS.well.alt.dname='Last Light';
TOWERS.hide.dnames=["Butcher's blind"];TOWERS.lantern.dnames=['Corpse lantern'];TOWERS.obelisk.dnames=['Black obelisk'];TOWERS.spire.dnames=['Bone spire'];TOWERS.font.dnames=['Blood font'];
const NM=(D,l)=>(DEAD&&D.dnames?D.dnames:D.names)[l],ALTN=D=>(DEAD&&D.alt.dname)||D.alt.name,TDESC=D=>DEAD?D.ddesc||DWT(D.desc):D.desc;
const DTOWER_ART={
  bastion(c,l,st){
    const h=[0,42,50,58][l],sp=st.fire,B=st.br==='b',p=.5+.5*Math.sin(st.t*2.4),soul=B?'120,255,150':'255,50,40';
    if(l>=2){const n=l>=3?3:2;for(const s of[-1,1])for(let j=0;j<n;j++){const y=-9-j*13,ex=9+sp*8;poly(c,[s*25,y-3,s*(27+ex),y,s*25,y+3]);fs(c,BONE,OUT,1.5);if(j===0){ell(c,s*(29+ex*.5),y,3,3);fs(c,ROT,OUT,1);drip(c,s*(29+ex*.5),y+3,4,1.2)}}}
    if(l>=3){for(const s of[-1,1]){rr(c,s*28-7,-h-2,14,h+2,3);fs(c,'#4b4450');drawSkull(c,s*28,-h-8,.62);if(B){rr(c,s*39-6,-h+14,12,h-14,2);fs(c,'#3d3540');drawSkull(c,s*39,-h+11,.5)}}}
    poly(c,[-30,0,30,0,25,-h,-25,-h]);fs(c,l>=2?'#57505c':'#625a66');
    poly(c,[5,0,30,0,25,-h,5,-h]);c.fillStyle='rgba(10,0,10,.25)';c.fill();
    c.fillStyle=BONE;c.strokeStyle='rgba(43,33,48,.7)';c.lineWidth=1;let row=0;for(let y=-7;y>-h+7;y-=10,row++)for(let x=-21+(row%2)*5;x<24;x+=10){if(Math.abs(x)<12&&y>-24)continue;
      if(((x+y*3)&3)===0){rr(c,x-4,y-1.5,8,3,1.5);c.fill();c.stroke()}else{ell(c,x,y,3.4,3.6);c.fill();c.stroke();c.fillStyle='#1b0b0e';c.fillRect(x-2,y-1,1.4,1.6);c.fillRect(x+.6,y-1,1.4,1.6);c.fillStyle=BONE}}
    if(l>=2){for(const s of[-1,1]){poly(c,[s*30,0,s*18,0,s*28.5,-12]);fs(c,RAG2,OUT,1.5)}}
    c.beginPath();c.moveTo(-10,0);c.lineTo(-10,-11);c.arc(0,-11,10,Math.PI,0);c.lineTo(10,0);c.closePath();fs(c,'#1b0508');glow(c,0,-8,14+sp*8,soul,.4+.3*p+sp*.3);
    c.fillStyle=BONE;c.strokeStyle=OUT;c.lineWidth=.8;for(const x of[-7,-3.5,0,3.5,7]){const y0=-20.5+x*x*.085;poly(c,[x-1.6,y0,x+1.6,y0,x,y0+5.5-Math.abs(x)*.3]);c.fill();c.stroke();poly(c,[x-1.5,0,x+1.5,0,x,-4.2]);c.fill();c.stroke()}
    rr(c,-29,-h-5,58,8,2);fs(c,'#3d3540');
    for(let i=0;i<4;i++){const x=-23+i*15.4;if(l>=2)drawSkull(c,x,-h-10,.6);else{rr(c,x-5,-h-15,10,11,1.5);fs(c,'#57505c')}}
    for(const q of[[-18,-h+3,9],[-6,-h+3,5],[12,-h+3,12],[21,-h+3,6]])drip(c,q[0],q[1],q[2]+p*2,1.6);
    if(l>=3){if(!B){glow(c,0,-h+18,20,soul,.3+.3*p+sp*.4);drawSkull(c,0,-h+17,1.5);zeye(c,-5.4,-h+14.7,1.5);zeye(c,5.4,-h+14.7,1.5)}else{drawSkull(c,-9,-h+15,.8);drawSkull(c,9,-h+15,.8);drawSkull(c,0,-h+25,.8)}
      line(c,0,-h-15,0,-h-42,OUT,2.5);flag(c,0,-h-42,st.t,B?'#3f6a4a':'#7a0e12',22,13)}
    else drawSkull(c,0,-h+14,.85)},
  roost(c,l,st){
    const h=[0,46,54,62][l],B=st.br==='b',cloth=l>=3?(B?'#3a3038':'#5e0a0e'):RAG2;
    poly(c,[-19,0,19,0,15,-14,-15,-14]);fs(c,'#57505c');drawSkull(c,-8,-6,.5);drawSkull(c,7,-7,.5);
    poly(c,[-13,-14,13,-14,10,-h,-10,-h]);fs(c,'#4a3424');
    poly(c,[3,-14,13,-14,10,-h,3,-h]);c.fillStyle='rgba(0,0,0,.25)';c.fill();
    c.strokeStyle='#2b1c12';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-11,-18);c.lineTo(9,-h+4);c.moveTo(11,-18);c.lineTo(-9,-h+4);c.stroke();
    drip(c,-6,-h+2,10,1.6);drip(c,5,-h+2,6,1.4);
    if(l>=2){rr(c,-17,-12,7,10,2);fs(c,'#3a2a1c',OUT,1.5);line(c,-15,-12,-12,-19,BONE,1.5);line(c,-13,-12,-14,-20,BONE,1.5)}
    rr(c,-23,-h-8,46,10,2);fs(c,'#3a2a1c');
    c.save();c.translate(0,-h-8);
    rr(c,-5,-16,10,15,3);fs(c,cloth,OUT,1.5);c.strokeStyle=BONE;c.lineWidth=1;c.beginPath();for(const y of[-12,-9.5,-7]){c.moveTo(-2.6,y);c.lineTo(2.6,y)}c.stroke();
    ell(c,0,-20,5.3,5.3);fs(c,BONE,OUT,1.5);c.fillStyle='#1b0b0e';ell(c,-1.8,-20.6,1.4,1.6);c.fill();ell(c,2.2,-20.6,1.4,1.6);c.fill();zeye(c,2.2,-20.6,.8);
    c.beginPath();c.arc(0,-21,6.2,Math.PI*1.02,Math.PI*1.98);c.lineTo(0,-30);c.closePath();fs(c,cloth,OUT,1.5);
    c.save();c.translate(0,-11);c.rotate(st.aim||0);
    const pull=(1-st.fire)*5,bx=6+10*Math.cos(1.15),by=10*Math.sin(1.15);
    c.lineCap='round';c.beginPath();c.arc(6,0,10,-1.15,1.15);c.strokeStyle=OUT;c.lineWidth=4;c.stroke();c.strokeStyle=BONE;c.lineWidth=2.2;c.stroke();
    c.strokeStyle='#c2545a';c.lineWidth=1;c.beginPath();c.moveTo(bx,-by);c.lineTo(bx-pull,0);c.lineTo(bx,by);c.stroke();
    if(st.fire<.55){line(c,bx-pull,0,bx-pull+16,0,BONE,1.6);if(l>=2)line(c,bx-pull,2.5,bx-pull+16,2.5,BONE,1.6)}
    c.restore();c.restore();
    for(const x of[-21,-7,7,21]){rr(c,x-2,-h-19,4,11,1);fs(c,'#3a2a1c',OUT,1.5)}
    rr(c,-24,-h-22,48,4.5,2);fs(c,'#4a3424',OUT,1.5);
    const hang=(x,y0,len,ph,s)=>{c.save();c.translate(x,y0);c.rotate(Math.sin(st.t*1.5+ph)*.14);line(c,0,0,0,len,'#b89360',1.3);c.translate(0,len);c.scale(s,s);ell(c,0,3,3.2,3.4);fs(c,ROT,OUT,1.2);rr(c,-3.2,6,6.4,10,2.5);fs(c,RAG,OUT,1.2);line(c,-1.6,16,-2,22,OUT,3);line(c,-1.6,16,-2,22,ROT2,1.6);line(c,1.6,16,2,21,OUT,3);line(c,1.6,16,2,21,ROT2,1.6);drip(c,0,22,3,1);c.restore()};
    if(l>=2){
      for(const x of[-20,20]){rr(c,x-1.5,-h-42,3,21,1);fs(c,'#2b1c12',OUT,1.5)}
      poly(c,[-30,-h-40,0,-h-66,30,-h-40]);fs(c,cloth);
      poly(c,[5,-h-40,0,-h-66,30,-h-40]);c.fillStyle='rgba(0,0,0,.22)';c.fill();
      c.strokeStyle=BONE2;c.lineWidth=1;c.beginPath();for(let i=0;i<5;i++){const x=-18+i*4.4,y=-h-46-i*3.6;c.moveTo(x-2,y-2);c.lineTo(x+2,y+2)}c.stroke();
      line(c,-30,-h-40,-39,-h-40,OUT,4.5);line(c,-30,-h-40,-39,-h-40,'#3a2a1c',2.6);hang(-37,-h-39,8,0,.9);
      if(l>=3){line(c,30,-h-40,39,-h-40,OUT,4.5);line(c,30,-h-40,39,-h-40,'#3a2a1c',2.6);hang(37,-h-39,11,2,.8);
        if(B){for(const x of[-14,14]){rr(c,x-3,-h-20,6,12,2);fs(c,'#3a2a1c',OUT,1.3);line(c,x-1,-h-20,x-2,-h-27,BONE,1.4);line(c,x+1,-h-20,x+2,-h-28,BONE,1.4)}}
        line(c,-27,-h-41.5,27,-h-41.5,B?BONE2:MEAT2,3);line(c,0,-h-66,0,-h-86,OUT,2.2);drawSkull(c,0,-h-68,.5);flag(c,0,-h-86,st.t,'#7a0e12',17,9)}
    }else{line(c,21,-h-19,21,-h-39,OUT,3.4);line(c,21,-h-19,21,-h-39,'#3a2a1c',1.8);line(c,21,-h-39,31,-h-39,OUT,3.4);line(c,21,-h-39,31,-h-39,'#3a2a1c',1.8);hang(30,-h-38,6,0,.8)}},
  kiln(c,l,st){
    const h=[0,34,40,46][l],w=27,B=st.br==='b',fl=.7+.3*Math.sin(st.t*11)*Math.sin(st.t*3.7),band=l>=3?(B?'#8a8f98':'#7a0e12'):'#57505c';
    if(l>=2){rr(c,15,-h-20,9,24,2);fs(c,RAG2);rr(c,13.5,-h-23,12,5,2);fs(c,'#1b161c',OUT,1.5)}
    if(l>=3){rr(c,-24,-h-16,9,20,2);fs(c,RAG2);rr(c,-25.5,-h-19,12,5,2);fs(c,'#1b161c',OUT,1.5)}
    for(const q of[[-29,-6,-.5],[-31,-2,.2],[30,-4,.6]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);line(c,-6,0,6,0,OUT,4.6);line(c,-6,0,6,0,ROT3,2.6);ell(c,-6.4,0,2,2);fs(c,MEAT2,OUT,1);c.restore()}
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w+3,-h);c.quadraticCurveTo(0,-h-7,w-3,-h);c.lineTo(w,0);c.quadraticCurveTo(0,7,-w,0);c.closePath();fs(c,'#3d3540');
    c.beginPath();c.moveTo(5,3);c.lineTo(5,-h-3);c.quadraticCurveTo(16,-h-3,w-3,-h);c.lineTo(w,0);c.quadraticCurveTo(16,3,5,3);c.closePath();c.fillStyle='rgba(0,0,0,.25)';c.fill();
    c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1.5;c.beginPath();for(let y=-9;y>-h+4;y-=10){c.moveTo(-w+2,y);c.quadraticCurveTo(0,y+4,w-2,y)}c.stroke();
    if(l>=2){for(const y of[-h*.34,-h*.72]){c.beginPath();c.moveTo(-w+1,y);c.quadraticCurveTo(0,y+5,w-1,y);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=band;c.lineWidth=3.2;c.stroke()}}
    glow(c,0,-10,l>=3?30:24,'255,120,30',.5*fl+.3);
    c.fillStyle='#1b0508';ell(c,-9,-h*.62,4.2,5);c.fill();ell(c,9,-h*.62,4.2,5);c.fill();c.fillStyle=`rgba(255,${150+fl*60|0},50,.95)`;ell(c,-9,-h*.62+1,2.4,3);c.fill();ell(c,9,-h*.62+1,2.4,3);c.fill();
    c.beginPath();c.moveTo(-10,3);c.lineTo(-10,-9);c.arc(0,-9,10,Math.PI,0);c.lineTo(10,3);c.closePath();fs(c,'#1b0508');
    c.fillStyle=`rgba(255,${170+fl*50|0},70,.92)`;c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(-7,-7,-1,-11-fl*4);c.quadraticCurveTo(1,-6,5,-10);c.quadraticCurveTo(8,-3,6,2);c.closePath();c.fill();
    c.fillStyle='#57505c';c.strokeStyle=OUT;c.lineWidth=.9;for(const x of[-7,-3.5,0,3.5,7]){const y0=-18.6+x*x*.085;poly(c,[x-1.7,y0,x+1.7,y0,x,y0+5]);c.fill();c.stroke()}
    drip(c,-17,-h+3,8,1.5);drip(c,19,-h+2,5,1.4);
    ell(c,0,-h-2,w-4,8);fs(c,RAG2);ell(c,0,-h-2,w-10,4.6);c.fillStyle='#120a0e';c.fill();
    c.save();c.translate(0,-h-3);c.rotate(st.tilt||0);const rc=st.fire*7,bw=l>=2?11:9,bl=B?13:0;
    rr(c,-bw,-27-bl+rc,bw*2,29+bl,4);fs(c,BONE2);c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=1.1;c.beginPath();for(let x=-bw+4;x<bw;x+=4.5){c.moveTo(x,-25-bl+rc);c.lineTo(x,rc)}c.stroke();
    rr(c,-bw-2,-30-bl+rc,bw*2+4,7,3);fs(c,l>=3?band:'#3d3540');
    if(l>=2){rr(c,-bw-1,-13+rc,bw*2+2,5,2);fs(c,l>=3?band:'#3d3540',OUT,1.5)}
    if(B)drawSkull(c,0,-33-bl+rc,.95);
    c.restore()},
  well(c,l,st){
    const ph=[0,26,36,44][l],t=st.t,bob=Math.sin(t*2.2)*2.5,cy=-11-ph-10+bob,n=l>=3?3:l>=2?2:0,B=st.br==='b',
      beat=Math.pow(Math.max(0,Math.sin(t*4.2)),6)+.6*Math.pow(Math.max(0,Math.sin(t*4.2-1)),6),hs=[0,.82,1,1.2][l]*(1+beat*.14+st.fire*.2);
    poly(c,[-22,0,22,0,27,-11,-27,-11]);fs(c,'#4b4450');
    poly(c,[4,0,22,0,27,-11,4,-11]);c.fillStyle='rgba(0,0,0,.22)';c.fill();
    if(l>=3)for(const x of[-14,0,14])drawSkull(c,x,-5,.42);
    ell(c,0,-11,27,10);fs(c,'#625a66');
    ell(c,0,-11,21,7);fs(c,'#8e0f14','#4a060a',1.5);
    c.strokeStyle='rgba(255,120,110,.6)';c.lineWidth=1.4;c.lineCap='round';c.beginPath();const sh=Math.sin(t*1.7)*5;c.moveTo(-10+sh,-12);c.lineTo(-3+sh,-12);c.moveTo(3-sh,-9);c.lineTo(9-sh,-9);c.stroke();
    drip(c,-19,-6,6+Math.sin(t*1.3)*2,1.8);drip(c,15,-5,4+Math.sin(t*1.7+1)*2,1.6);
    c.lineCap='round';for(const s of[-1,1])for(let j=0;j<(l>=2?2:1);j++){const o=j*6;c.beginPath();c.moveTo(s*(26-o),-10);c.quadraticCurveTo(s*(38-o),-12-ph*.62,s*(13-o*.5),-14-ph+j*7);c.strokeStyle=OUT;c.lineWidth=6.5-j;c.stroke();c.strokeStyle=B?'#f3dfae':BONE;c.lineWidth=4-j;c.stroke()}
    const eye=(i,front)=>{const a=t*1.3+i*TAU/n,sn=Math.sin(a);if((sn>0)!==front)return;const x=Math.cos(a)*25,y=cy+sn*7,lx=Math.cos(t*.9+i)*1.4;ell(c,x,y,4.4,4.4);fs(c,'#f3ecd9',OUT,1.2);c.fillStyle=B?'#c98a1c':'#b3151a';ell(c,x+lx,y+.6,2.2,2.2);c.fill();c.fillStyle='#120a0e';ell(c,x+lx,y+.6,1,1);c.fill();
      c.strokeStyle='#9c0f14';c.lineWidth=.7;c.beginPath();c.moveTo(x-4,y-1);c.lineTo(x-1.6,y);c.moveTo(x+4,y+1.4);c.lineTo(x+2,y+1);c.stroke()};
    for(let i=0;i<n;i++)eye(i,false);
    glow(c,0,cy,26*hs,B?'255,205,110':'255,40,40',Math.min(1,.4+beat*.4+st.fire*.4));
    c.lineCap='round';for(const q of[-3,3]){c.beginPath();c.moveTo(q*hs,cy+8*hs);c.quadraticCurveTo(q*3+Math.sin(t*2+q)*3,(cy-11)/2,q*2,-12);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=B?'#e2a730':'#7a0e12';c.lineWidth=1.8;c.stroke()}
    c.save();c.translate(0,cy);c.scale(hs,hs);c.rotate(-.18);
    for(const q of[[-3,-13,-.25],[3,-14,.2]]){c.save();c.translate(q[0],q[1]+3);c.rotate(q[2]);rr(c,-2.4,-5,4.8,8,1.6);fs(c,B?'#e2a730':'#7a0e12',OUT,1.3);c.restore()}
    c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(-5,-15,-14,-9,-11,0);c.bezierCurveTo(-9,7,-3,10,1,15);c.bezierCurveTo(5,9,11,6,12,-1);c.bezierCurveTo(14,-10,5,-14,0,-8);c.closePath();
    if(B){const g=c.createLinearGradient(0,-12,0,14);g.addColorStop(0,'#fff6cf');g.addColorStop(.5,'#ffc04a');g.addColorStop(1,'#ff7a2e');fs(c,g)}else fs(c,'#b3151a');
    c.beginPath();c.moveTo(1,15);c.bezierCurveTo(5,9,11,6,12,-1);c.bezierCurveTo(13,-6,9,-10,5,-10);c.bezierCurveTo(7,-2,5,7,1,15);c.closePath();c.fillStyle='rgba(60,0,10,.3)';c.fill();
    c.strokeStyle=B?'rgba(255,255,255,.7)':'rgba(255,150,140,.7)';c.lineWidth=1.1;c.beginPath();c.moveTo(-7,-6);c.quadraticCurveTo(-9,-1,-6,4);c.stroke();
    c.strokeStyle=B?'#b9861d':'#4a060a';c.lineWidth=1;c.beginPath();c.moveTo(-1,-6);c.quadraticCurveTo(2,0,-1,6);c.moveTo(1,-1);c.lineTo(6,2);c.stroke();
    c.restore();
    if(l>=3&&!B){c.save();c.strokeStyle='rgba(200,235,255,.75)';c.lineWidth=2;c.setLineDash([3,7]);c.lineDashOffset=-t*14;ell(c,0,cy,32,9);c.stroke();c.restore()}
    for(let i=0;i<n;i++)eye(i,true);
    drip(c,0,cy+15*hs,3+beat*5,1.5)}
};
/* the five road towers keep their shapes: drained through deadCol by drawTower, then dressed here */
function deadDress(c,type,st){const top=TOWERS[type].top[0],p=.5+.5*Math.sin(st.t*2.1);
  drip(c,-7,-top*.52,6+p*2,1.6);drip(c,6,-top*.34,4+p*2,1.4);drawSkull(c,-15,-3,.5);drawSkull(c,14,-2,.42);c.fillStyle='rgba(120,10,14,.55)';ell(c,0,3,17,3.6);c.fill()}
function deadGatepost(c,t){
  shadow(c,15,6,1);rr(c,-9,-42,18,43,2);fs(c,'#4b4450');rr(c,1,-42,8,43,2);c.fillStyle='rgba(0,0,0,.25)';c.fill();
  line(c,-8,-14,8,-14,'rgba(0,0,0,.4)',1.5);line(c,-8,-28,8,-28,'rgba(0,0,0,.4)',1.5);
  rr(c,-12,-48,24,8,2);fs(c,'#57505c');poly(c,[-9,-48,-12,-56,12,-56,9,-48]);fs(c,RAG2);
  const f=.7+.3*Math.sin(t*13)*Math.sin(t*4.1);glow(c,0,-62,22,'255,50,40',.5*f+.25);
  c.fillStyle='#c81e24';c.beginPath();c.moveTo(-7,-56);c.quadraticCurveTo(-8,-66,-1,-70-f*5);c.quadraticCurveTo(1,-64,5,-67);c.quadraticCurveTo(9,-60,7,-56);c.closePath();c.fill();
  c.fillStyle='#ff8a6a';c.beginPath();c.moveTo(-3,-56);c.quadraticCurveTo(-4,-62,0,-64-f*3);c.quadraticCurveTo(4,-60,3,-56);c.closePath();c.fill();
  poly(c,[-6,-40,6,-40,6,-22,3,-17,0,-21,-3,-16,-6,-20]);fs(c,'#5e0a0e',OUT,1.5);drawSkull(c,0,-31,.42);
  line(c,-13,-30,-13,-52,OUT,3);line(c,-13,-30,-13,-52,'#3a2a1c',1.6);ell(c,-13,-55,3.6,3.8);fs(c,ROT,OUT,1.2);drip(c,-13,-51,4,1.1);drip(c,6,-20,5,1.3)}

/* ----- scenery (origin = base centre, same sprite box as DEC) ----- */
const DDEC={
  hang(c){shadow(c,20,6,1);c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#231c22',w)};
    br(0,0,-2,-30,6.5);br(-2,-30,-16,-48,3.6);br(-2,-30,14,-50,4);br(14,-50,24,-46,2.6);br(-16,-48,-22,-58,2.2);br(14,-50,10,-62,2.2);br(-2,-18,-12,-26,2.4);br(-16,-48,-8,-56,1.8);
    line(c,22,-46,22,-36,'#b89360',1.3);ell(c,22,-33,3.2,3.4);fs(c,ROT,OUT,1.2);rr(c,18.8,-30,6.4,11,2.5);fs(c,RAG,OUT,1.2);line(c,20.4,-19,20,-12,OUT,3);line(c,20.4,-19,20,-12,ROT2,1.6);line(c,23.6,-19,24,-13,OUT,3);line(c,23.6,-19,24,-13,ROT2,1.6);
    c.fillStyle='rgba(120,10,14,.6)';ell(c,22,0,6,2.2);c.fill();drip(c,22,-12,5,1.1)},
  snag(c){shadow(c,16,5,1);c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#2a2228',w)};
    br(0,0,1,-28,6);br(1,-28,-11,-45,3.2);br(1,-28,12,-42,3.2);br(1,-16,14,-25,2.4);br(-11,-45,-18,-49,2);br(12,-42,11,-54,2);br(-11,-45,-9,-55,1.8);
    c.fillStyle='#120a0e';ell(c,1,-12,2.6,3.6);c.fill();zeye(c,1,-12.6,.8);
    ell(c,13,-28,4,3);fs(c,'#17131a',OUT,1.1);ell(c,16,-31,2.4,2.2);fs(c,'#17131a',OUT,1.1);poly(c,[18,-31.4,21.4,-30.6,18,-30]);fs(c,'#8a8f98',OUT,.8);c.fillStyle='#ff3b2f';ell(c,16.6,-31.4,.6,.6);c.fill()},
  stake(c){shadow(c,12,4,1);line(c,0,0,0,-58,OUT,5);line(c,0,0,0,-58,'#3a2a1c',2.8);poly(c,[-2.2,-56,0,-66,2.2,-56]);fs(c,'#8a8f98',OUT,1.1);
    c.save();c.translate(0,-34);c.rotate(.12);rr(c,-5,-9,10,16,4);fs(c,RAG,OUT,1.4);ell(c,0,-13,4.6,4.8);fs(c,ROT,OUT,1.3);c.fillStyle='#1b0b0e';ell(c,1.6,-13.4,1.2,1.4);c.fill();
    line(c,-4,-6,-9,5,OUT,3.6);line(c,-4,-6,-9,5,ROT,2);line(c,4,-6,8,6,OUT,3.6);line(c,4,-6,8,6,ROT,2);line(c,-2,7,-4,19,OUT,3.8);line(c,-2,7,-4,19,ROT2,2.2);line(c,2,7,3,18,OUT,3.8);line(c,2,7,3,18,ROT2,2.2);
    ell(c,0,-1,2.6,2.2);fs(c,MEAT2,OUT,1);c.restore();
    line(c,0,-28,0,-6,'#9c0f14',2.2);c.fillStyle='rgba(120,10,14,.7)';ell(c,0,1,9,3.2);c.fill()},
  heads(c){shadow(c,16,4,1);for(const q of[[-9,-34,-.08,ROT],[2,-44,.05,ROT3],[11,-30,.12,ROT2]]){c.save();c.translate(q[0],0);c.rotate(q[2]);line(c,0,0,0,q[1],OUT,4);line(c,0,0,0,q[1],'#3a2a1c',2);ell(c,0,q[1]-3,4.4,4.8);fs(c,q[3],OUT,1.3);
      c.fillStyle='#1b0b0e';ell(c,-1.6,q[1]-4,1.1,1.3);c.fill();ell(c,1.8,q[1]-4,1.1,1.3);c.fill();line(c,-1.6,q[1]-.6,1.8,q[1]-.6,'#1b0b0e',1);drip(c,0,q[1]+2,6,1.3);c.restore()}},
  grave(c){shadow(c,15,5,1);c.fillStyle='#2b2228';ell(c,0,2,15,5);c.fill();
    c.save();c.rotate(-.08);c.beginPath();c.moveTo(-9,0);c.lineTo(-9,-18);c.arc(0,-18,9,Math.PI,0);c.lineTo(9,0);c.closePath();fs(c,'#6d6470');c.beginPath();c.moveTo(2,0);c.lineTo(2,-26.8);c.arc(0,-18,9,-1.35,0);c.lineTo(9,0);c.closePath();c.fillStyle='rgba(0,0,0,.2)';c.fill();
    line(c,0,-22,0,-9,'rgba(20,10,20,.6)',1.8);line(c,-4,-18,4,-18,'rgba(20,10,20,.6)',1.8);line(c,-6,-6,-2,-12,'rgba(20,10,20,.5)',1);drip(c,5,-10,5,1.3);c.restore();
    line(c,13,2,14,-9,OUT,4);line(c,13,2,14,-9,ROT,2.2);for(const d of[-.6,-.1,.4,.9])line(c,14,-9,14+Math.sin(d)*5,-9-Math.cos(d)*5,ROT,1.3)},
  cross(c){shadow(c,13,4,1);c.fillStyle='#2b2228';ell(c,0,2,14,4.6);c.fill();c.save();c.rotate(.14);line(c,0,0,0,-34,OUT,6);line(c,0,0,0,-34,'#4a3424',3.6);line(c,-10,-23,10,-23,OUT,6);line(c,-10,-23,10,-23,'#4a3424',3.6);drawSkull(c,0,-23,.5);c.restore();
    drawSkull(c,-10,-3,.5);c.fillStyle='rgba(120,10,14,.6)';ell(c,6,1,6,2);c.fill()},
  skulls(c){shadow(c,20,5,1);c.fillStyle='rgba(120,10,14,.65)';ell(c,0,2,19,4.4);c.fill();for(const q of[[-10,-4,.8],[8,-4,.82],[-1,-5,.9],[-6,-13,.78],[5,-13,.8],[0,-21,.75]])drawSkull(c,q[0],q[1],q[2]);zeye(c,-2.7,-22,.7);drip(c,9,-6,4,1.2)},
  gore(c){c.fillStyle='rgba(110,8,12,.75)';ell(c,0,1,20,7);c.fill();c.fillStyle='rgba(60,4,8,.6)';ell(c,3,2,12,4);c.fill();
    c.lineCap='round';for(let i=0;i<5;i++){const x=-11+i*5.5;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x-1,-15+i,x+6,-16+i*1.4);c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke();c.strokeStyle=BONE;c.lineWidth=2.4;c.stroke()}
    ell(c,-2,-4,8,4.5);fs(c,MEAT2,OUT,1.3);c.beginPath();c.moveTo(-6,-3);c.quadraticCurveTo(0,-9,5,-3);c.quadraticCurveTo(9,2,14,-1);c.strokeStyle=OUT;c.lineWidth=4;c.stroke();c.strokeStyle='#c2545a';c.lineWidth=2.2;c.stroke();
    drawSkull(c,-17,-4,.62);c.fillStyle='#120a0e';for(const q of[[6,-12],[-9,-14],[12,-7]]){ell(c,q[0],q[1],1,1);c.fill()}},
  cage(c){shadow(c,14,4,1);line(c,-10,0,-10,-66,OUT,5.5);line(c,-10,0,-10,-66,'#3a2a1c',3.2);line(c,-10,-64,10,-64,OUT,5);line(c,-10,-64,10,-64,'#3a2a1c',2.8);line(c,-10,-52,-2,-64,'#3a2a1c',2);
    line(c,8,-64,8,-56,'#8a8f98',1.4);c.strokeStyle=OUT;c.lineWidth=3;c.beginPath();c.moveTo(1,-56);c.lineTo(15,-56);c.lineTo(16,-30);c.lineTo(0,-30);c.closePath();c.stroke();
    drawSkull(c,8,-47,.55);rr(c,5,-42,6,9,2);fs(c,RAG,OUT,1.1);line(c,6,-33,5,-26,BONE,1.4);line(c,10,-33,11,-27,BONE,1.4);
    c.strokeStyle='#8a8f98';c.lineWidth=1.5;c.beginPath();for(const x of[1,5.5,10.5,15]){c.moveTo(x,-56);c.lineTo(x+(x>8?.6:-.6),-30)}c.moveTo(0,-43);c.lineTo(16,-43);c.moveTo(1,-56);c.lineTo(15,-56);c.moveTo(0,-30);c.lineTo(16,-30);c.stroke();drip(c,8,-30,6,1.2)},
  ribs(c){shadow(c,30,8,1);c.fillStyle='rgba(120,10,14,.5)';ell(c,0,3,24,5);c.fill();c.lineCap='round';for(let i=0;i<5;i++){const x=-22+i*10,hh=30-Math.abs(i-2)*5;for(const s of[-1,1]){c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+s*2,-hh,x+s*9+2,-hh-4);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=i%2?BONE2:BONE;c.lineWidth=3.6;c.stroke()}}
    line(c,-26,-2,26,-4,OUT,7);line(c,-26,-2,26,-4,BONE,4.4);c.save();c.translate(33,-9);c.scale(1.5,1.5);drawSkull(c,0,0,1);c.restore();poly(c,[40,-19,47,-31,43,-17]);fs(c,BONE2,OUT,1.2)},
  spikes(c){shadow(c,18,5,1);poly(c,[-13,0,-9,-24,-3,-13,-1,0]);fs(c,BONE2);poly(c,[-3,0,2,-36,10,-12,9,0]);fs(c,BONE);poly(c,[6,0,13,-17,17,0]);fs(c,BONE2);
    c.fillStyle='rgba(156,15,20,.8)';poly(c,[0,-20,2,-36,5,-22,3,-14]);c.fill();poly(c,[-10,-14,-9,-24,-7,-15]);c.fill();drip(c,3,-14,6,1.3)},
  hands(c){c.fillStyle='rgba(30,20,24,.5)';ell(c,0,1,15,4.5);c.fill();for(const q of[[-8,-17,-.25],[1,-23,.05],[8,-15,.3]]){c.save();c.translate(q[0],0);c.rotate(q[2]);line(c,0,0,0,q[1],OUT,4.2);line(c,0,0,0,q[1],ROT,2.4);for(const d of[-.7,-.25,.2,.65])line(c,0,q[1],Math.sin(d)*5.5,q[1]-Math.cos(d)*5.5,ROT3,1.4);c.restore()}},
  polyp(c){shadow(c,13,4,1);c.fillStyle='rgba(120,10,14,.6)';ell(c,0,2,10,3);c.fill();for(const q of[[-6,0,1,-16],[5,1,.75,-20]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],q[2]);c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-4,q[3]*.5,0,q[3]);c.strokeStyle=OUT;c.lineWidth=5;c.stroke();c.strokeStyle=MEAT;c.lineWidth=3;c.stroke();
      ell(c,0,q[3]-3,5.4,5.4);fs(c,'#f3ecd9',OUT,1.4);c.fillStyle='#b3151a';ell(c,1.2,q[3]-3,2.6,2.6);c.fill();c.fillStyle='#120a0e';ell(c,1.6,q[3]-3,1.1,1.1);c.fill();c.restore()}},
  mound(c){shadow(c,46,10,1);c.fillStyle='rgba(120,10,14,.6)';ell(c,0,3,44,7);c.fill();c.beginPath();c.moveTo(-46,0);c.quadraticCurveTo(-40,-40,-16,-52);c.quadraticCurveTo(6,-66,28,-46);c.quadraticCurveTo(46,-28,47,0);c.closePath();fs(c,MEAT);
    c.beginPath();c.moveTo(4,0);c.lineTo(6,-59);c.quadraticCurveTo(24,-50,28,-46);c.quadraticCurveTo(46,-28,47,0);c.closePath();c.fillStyle='rgba(30,0,10,.3)';c.fill();
    c.strokeStyle='#4a060a';c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(-34,-10);c.quadraticCurveTo(-24,-30,-28,-40);c.moveTo(22,-10);c.quadraticCurveTo(32,-24,28,-38);c.moveTo(-8,-52);c.lineTo(-2,-42);c.stroke();
    c.beginPath();c.moveTo(-18,-22);c.quadraticCurveTo(0,-34,18,-22);c.quadraticCurveTo(0,-4,-18,-22);c.closePath();fs(c,'#1b0508',OUT,2);
    c.fillStyle=BONE;c.strokeStyle=OUT;c.lineWidth=.9;for(let i=0;i<6;i++){const x=-13+i*5.2,b=Math.sin((i+.5)/6*Math.PI);poly(c,[x-2,-22-b*5,x+2,-22-b*5,x,-17-b*4]);c.fill();c.stroke();poly(c,[x-2,-21+b*7,x+2,-21+b*7,x,-25.5+b*6]);c.fill();c.stroke()}
    for(const q of[[-28,-28,4.5],[26,-30,4],[-4,-46,5]]){ell(c,q[0],q[1],q[2],q[2]);fs(c,'#f3ecd9',OUT,1.3);c.fillStyle='#c98a1c';ell(c,q[0]+1,q[1],q[2]*.5,q[2]*.5);c.fill();c.fillStyle='#120a0e';ell(c,q[0]+1.2,q[1],q[2]*.2,q[2]*.45);c.fill()}},
  maw(c){c.scale(.56,.56);DDEC.mound(c)},
  snowdead(c){shadow(c,15,5,1);ell(c,0,-10,12,11);fs(c,'#b9b3b8');ell(c,0,-27,9,8.5);fs(c,'#b9b3b8');c.fillStyle='rgba(156,15,20,.8)';ell(c,-3,-8,6,7);c.fill();ell(c,2,-25,4,5);c.fill();
    c.save();c.translate(0,-41);c.scale(.8,.8);drawSkull(c,0,0,1);c.restore();zeye(c,-2.9,-42.2,.8);line(c,-8,-29,-17,-36,BONE,1.8);line(c,8,-29,17,-35,BONE,1.8);drip(c,0,-33,5,1.4);drip(c,-6,-16,6,1.4)}
};
/* each living piece becomes one of these; which one is fixed by the piece's own random phase, so a tree is always the same corpse */
const DMAP=new Map([[DEC.oak,[DDEC.hang,DDEC.snag,DDEC.snag]],[DEC.fir,[DDEC.stake,DDEC.snag,DDEC.heads]],[DEC.pine,[DDEC.snag,DDEC.stake,DDEC.snag]],[DEC.bush,[DDEC.gore,DDEC.skulls,DDEC.hands]],[DEC.rock,[DDEC.grave,DDEC.cross]],
  [DEC.cactus,[DDEC.stake,DDEC.heads]],[DEC.mesa,[DDEC.ribs]],[DEC.bones,[DDEC.skulls,DDEC.gore]],[DEC.column,[DDEC.cage,DDEC.grave]],[DEC.palm,[DDEC.hang]],[DEC.ice,[DDEC.spikes]],[DEC.dead,[DDEC.snag,DDEC.hang]],[DEC.crag,[DDEC.mound]],
  [DEC.mang,[DDEC.hang,DDEC.snag]],[DEC.reed,[DDEC.hands,DDEC.polyp]],[DEC.shroom,[DDEC.polyp]],[DEC.char,[DDEC.snag,DDEC.stake]],[DEC.obsid,[DDEC.spikes]],[DEC.basalt,[DDEC.grave,DDEC.cross,DDEC.heads]],[DEC.cone,[DDEC.maw]],[DEC.snowman,[DDEC.snowdead]]]);
const decFn=d=>{if(!DEAD)return d.fn;const a=DMAP.get(d.fn);return a?a[((d.ph||0)*7.3|0)%a.length]:d.fn};

/* ----- ground ----- */
const DTHEMES={
  vale:{g0:'#4a4a3e',g1:'#33362c',blot:['#55543f','#2b2d24','#414234','#5d5947'],edge:'#1c1418',road:'#8f867c',roadHi:'#a39a8c',rim:'#3a3b2f',bank:'#2a1a1c',w0:'#6e0a0e',w1:'#a3151a',plot:'#5d5560',cloud:.12},
  dunes:{g0:'#8c8474',g1:'#6b6257',blot:['#9c9484','#5d554b','#7d7566','#a8a090'],edge:'#2e2622',road:'#b9b0a0',roadHi:'#cbc3b2',rim:'#7d7566',bank:'#3a2a26',w0:'#6e0a0e',w1:'#a3151a',plot:'#6d6470',cloud:.1},
  fen:{g0:'#2f3a30',g1:'#1d2620',blot:['#3a4636','#161d18','#28322a','#445040'],edge:'#120e10',road:'#756c62',roadHi:'#8a8074',rim:'#28322a',bank:'#1a1012',w0:'#4a060a',w1:'#7a0e12',plot:'#4d4650',cloud:.14},
  ash:{g0:'#2a2228',g1:'#17121a',blot:['#352a32','#120d14','#221a22','#40343c'],edge:'#0c080c',road:'#6b6068',roadHi:'#80747c',rim:'#221a22',bank:'#1a0a0c',w0:'#8e0f14',w1:'#d42a2a',plot:'#4d4650',cloud:.12},
  frost:{g0:'#a9a6aa',g1:'#7f7b82',blot:['#bab6ba','#6b6670','#96929a','#8a858c'],edge:'#2e2830',road:'#8a8088',roadHi:'#9d949a',rim:'#96929a',bank:'#4a3038',w0:'#7a0e12',w1:'#b3262a',plot:'#5d5560',cloud:.1}
};
const TH=L=>(DEAD?DTHEMES:THEMES)[L.theme];
/* a pool of blood with drops thrown off it */
function bloodPool(c,x,y,r,R,a){c.fillStyle=`rgba(${R()<.5?'110,8,12':'74,6,10'},${a})`;ell(c,x,y,r,r*(.36+R()*.2));c.fill();c.fillStyle=`rgba(156,15,20,${a*.8})`;ell(c,x-r*.15,y-r*.05,r*.55,r*.2);c.fill();
  for(let i=0,n=3+(R()*5|0);i<n;i++){const g=R()*TAU,q=r*(1+R()*.9),s=1+R()*r*.14;c.fillStyle=`rgba(110,8,12,${a})`;ell(c,x+Math.cos(g)*q,y+Math.sin(g)*q*.5,s,s*.6);c.fill()}}
/* under the road: cracks with something red in them, dead grass, standing blood */
function deadGroundA(c,L,R){c.lineCap='round';c.lineJoin='round';
  for(let i=0,n_=Math.round(40*FW*FH/921600);i<n_;i++){let x=R()*FW,y=R()*FH;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()-.5)*64;y+=(R()-.5)*36;c.lineTo(x,y)}c.strokeStyle='rgba(120,0,10,.3)';c.lineWidth=5;c.stroke();c.strokeStyle='rgba(20,4,8,.8)';c.lineWidth=1.8;c.stroke()}
  c.lineWidth=1.5;for(let i=0,n_=Math.round(620*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,s=3+R()*3.5;c.strokeStyle=R()<.6?'rgba(20,16,14,.45)':'rgba(120,110,80,.35)';c.beginPath();c.moveTo(x-s*.6,y-s);c.lineTo(x,y);c.lineTo(x+s*.5,y-s*.8);c.stroke()}
  for(let i=0,n_=Math.round(26*FW*FH/921600);i<n_;i++)bloodPool(c,R()*FW,R()*FH,10+R()*26,R,.5)}
/* over the road: what was dragged along it, and what was left beside it */
function deadGroundB(c,L,R,far){const o={};c.lineCap='round';
  for(const p of L.P){for(let d=30;d<p.len-30;d+=26+R()*60){pathAt(p,d,o);const off=(R()-.5)*36,x=o.x-o.ty*off,y=o.y+o.tx*off,r=R();
      if(r<.42){const l=30+R()*70;c.strokeStyle=`rgba(110,8,12,${.3+R()*.3})`;c.lineWidth=3+R()*6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+o.tx*l*.5-o.ty*6,y+o.ty*l*.5+o.tx*6,x+o.tx*l,y+o.ty*l);c.stroke()}
      else if(r<.8)bloodPool(c,x,y,6+R()*13,R,.62);
      else{c.fillStyle='rgba(110,8,12,.6)';for(let i=0;i<5;i++){const u=i*9;ell(c,x+o.tx*u+(i%2?4:-4)*o.ty,y+o.ty*u-(i%2?4:-4)*o.tx,2.6,1.8);c.fill()}}}}
  for(let i=0,n_=Math.round(150*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,34))continue;const r=R();
    if(r<.55){const g=R()*TAU,l=4+R()*5;line(c,x-Math.cos(g)*l,y-Math.sin(g)*l*.6,x+Math.cos(g)*l,y+Math.sin(g)*l*.6,'rgba(43,33,48,.8)',3.4);line(c,x-Math.cos(g)*l,y-Math.sin(g)*l*.6,x+Math.cos(g)*l,y+Math.sin(g)*l*.6,BONE,1.8)}
    else if(r<.75)drawSkull(c,x,y,.36+R()*.14);
    else bloodPool(c,x,y,4+R()*8,R,.55)}}
/* things floating in whatever the water is now */
function deadPond(c,w,R){c.save();ell(c,w.x,w.y,w.rx,w.ry);c.clip();for(let i=0;i<9;i++){const g=R()*TAU,q=R()*.78,x=w.x+Math.cos(g)*w.rx*q,y=w.y+Math.sin(g)*w.ry*q,r=R();
    if(r<.4)drawSkull(c,x,y,.5+R()*.2);else if(r<.75){ell(c,x,y,7+R()*4,3+R()*2);fs(c,RAG,OUT,1.3);ell(c,x+8,y-1,3,2.6);fs(c,ROT,OUT,1.1)}else{line(c,x,y,x+2,y-9,OUT,4);line(c,x,y,x+2,y-9,ROT,2.2)}}
  c.strokeStyle='rgba(255,120,110,.35)';c.lineWidth=1.5;for(let i=0;i<8;i++){const x=w.x+(R()-.5)*w.rx*1.5,y=w.y+(R()-.5)*w.ry*1.3;c.beginPath();c.moveTo(x-8,y);c.quadraticCurveTo(x,y-3,x+8,y);c.stroke()}c.restore()}

/* ----- the roads, as they are now ----- */
const DROAD={vale:["Hangman's Vale",'The toll road, and everyone who ever paid on it. One way in. They remember the way.'],fen:['Drownmire','One road in, two gates out. The mire is giving back what it took.'],
  dunes:['Bonemeal Dunes','Two trails meet before the oasis gate. The oasis is red now.'],frost:['Redfrost Pass','The long road and the shortcut join above the lake. Nothing up here stays buried.'],ash:['The Open Mountain','The door is at the top of this road, and he is standing in it. Shut it.']};
for(const L of LEVELS){L.dname=DROAD[L.id][0];L.dblurb=DROAD[L.id][1]}
const LN=L=>DEAD?L.dname:L.name,LB=L=>DEAD?L.dblurb:L.blurb;
/* what stands beside each dead road in place of the living one's easter eggs (SPOT's ddraw) */
const DFEAT={vale:['Watchers and the gibbet','Things have grown on the graves beside this road, and they watch it. Tap one when its eye is open, or the gibbet when the flies are out.'],
  fen:['The glutton and the corpse candles','Something bloated squats by the pond. Tap it when its eyes are lit and it swallows what it can reach. Tap the blood on the low road when the candles burn over it.'],
  dunes:['Begging hands and the bone worm','Hands reach out of the sand. Tap one when it is holding a heart. A heap of skulls on the lower road heaves when what is under it is hungry: tap it.'],
  frost:['The black bell and the frozen man','Tap the bell on the mountain when the mark on it burns, and it buries the shortcut. The frozen man throws when there is a light in his skull.'],
  ash:["The mountain's mouths",'Three mouths have opened in the road. Tap one while its throat glows.']};
for(const L of LEVELS)L.dfeature=DFEAT[L.id];
const LF=L=>DEAD&&L.dfeature?L.dfeature:L.feature;
