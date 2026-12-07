/* ================= scenes ================= */
const THEMES={
  vale:{g0:'#8cc250',g1:'#69a53e',blot:['#9bd05c','#5d9a38','#7ab547','#a8d868'],edge:'#7b5c34',road:'#d7b377',roadHi:'#e8cf9a',rim:'#7ab547',bank:'#b79b60',w0:'#3a8fcb',w1:'#69bde8',plot:'#b89863',cloud:.07},
  dunes:{g0:'#efcc85',g1:'#dca85c',blot:['#f7dc9c','#cf9650','#e9be74','#fbe6ad'],edge:'#a5733c',road:'#f5e3b6',roadHi:'#fdf3d6',rim:'#e9be74',bank:'#b98f52',w0:'#2a93a3',w1:'#62cbc9',plot:'#c79857',cloud:.05},
  fen:{g0:'#638d5b',g1:'#3f6b4c',blot:['#72a05e','#33604a','#557f50','#7ea862'],edge:'#46371f',road:'#b59868',roadHi:'#cbb382',rim:'#557f50',bank:'#34452f',w0:'#3d6c5c',w1:'#5a9276',plot:'#8f7a52',cloud:.1},
  ash:{g0:'#4d4553',g1:'#352e3b',blot:['#5d5463','#2b2631','#463e4c','#6b6070'],edge:'#1d1922',road:'#8f8792',roadHi:'#a9a1ad',rim:'#463e4c',bank:'#241a1c',w0:'#e2551c',w1:'#ffb23a',plot:'#746b7a',cloud:.09},
  frost:{g0:'#f1f6fa',g1:'#cddcea',blot:['#ffffff','#b9cfe2','#dde9f3','#c5d9ea'],edge:'#6c8094',road:'#a9b8c8',roadHi:'#c6d2de',rim:'#e9f0f6',bank:'#9bb3c8',w0:'#a5d6ec',w1:'#d3f0fa',plot:'#93a5b8',cloud:.05}
};
const SPW=170,SPH=170,SPOX=85,SPOY=150;

/* ----- scenery pieces (origin = base centre) ----- */
const DEC={
  oak(c){shadow(c,21,7,1);rr(c,-4,-21,8,22,2);fs(c,'#7a5230');
    blobs(c,[[0,-46,21],[-15,-33,15],[15,-32,15],[0,-28,16]],'#3f8f3a');
    c.fillStyle='#58a946';for(const b of[[-6,-52,10],[-17,-37,7],[9,-39,8]]){ell(c,b[0],b[1],b[2],b[2]);c.fill()}
    c.fillStyle='#7cc55c';for(const b of[[-9,-56,4],[-19,-40,3],[6,-43,3.5]]){ell(c,b[0],b[1],b[2],b[2]);c.fill()}},
  fir(c){shadow(c,17,6,1);rr(c,-3,-12,6,13,1.5);fs(c,'#6b4526');
    for(let i=0;i<3;i++){const y=-10-i*17,w=19-i*4;poly(c,[-w,y,0,y-30,w,y]);fs(c,'#2f7d4f');poly(c,[2,y,0,y-30,w,y]);c.fillStyle='rgba(0,30,40,.2)';c.fill()}},
  bush(c){shadow(c,16,5,1);blobs(c,[[-8,-7,8],[7,-8,9],[0,-13,8]],'#4f9e3f');c.fillStyle='#6fbb50';ell(c,-3,-15,4,3);c.fill();
    c.fillStyle='#e8574b';for(const b of[[-9,-8],[5,-11],[9,-5]]){ell(c,b[0],b[1],1.8,1.8);c.fill()}},
  rock(c){shadow(c,18,6,1);poly(c,[-15,0,-12,-11,-3,-16,9,-13,15,-5,14,0]);fs(c,'#989ca8');poly(c,[-12,-11,-3,-16,9,-13,2,-9]);c.fillStyle='#bcc0ca';c.fill();
    poly(c,[4,0,9,-13,15,-5,14,0]);c.fillStyle='rgba(30,30,60,.18)';c.fill()},
  cactus(c){shadow(c,14,5,1);const g='#5f9f55';
    c.lineCap='round';c.lineJoin='round';
    const arm=(p)=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.strokeStyle=OUT;c.lineWidth=11;c.stroke();c.strokeStyle=g;c.lineWidth=7.4;c.stroke()};
    arm([-4,-18,-15,-18,-15,-30]);arm([4,-26,14,-26,14,-36]);
    rr(c,-6.5,-44,13,45,6.5);fs(c,g);
    c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(-2,-40);c.lineTo(-2,-4);c.stroke();
    c.strokeStyle='rgba(20,60,20,.3)';c.beginPath();c.moveTo(3,-40);c.lineTo(3,-4);c.stroke();
    ell(c,0,-45,3.5,3);fs(c,'#f277a0',OUT,1.3)},
  palm(c){shadow(c,18,6,1);
    c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-30,8,-56);c.strokeStyle=OUT;c.lineWidth=10;c.stroke();c.strokeStyle='#9a6f3f';c.lineWidth=6.5;c.stroke();
    c.strokeStyle='rgba(60,30,10,.35)';c.lineWidth=1.4;for(let i=1;i<7;i++){const u=i/7,x=(1-u)*(1-u)*0+2*(1-u)*u*-6+u*u*8,y=2*(1-u)*u*-30+u*u*-56;c.beginPath();c.moveTo(x-4,y+1);c.lineTo(x+4,y-1);c.stroke()}
    const leaf=(a,L,col)=>{const cx=Math.cos(a),sy=Math.sin(a);c.beginPath();c.moveTo(8,-56);c.quadraticCurveTo(8+cx*L*.55,-56+sy*L*.5-12,8+cx*L,-56+sy*L*.6+6);c.quadraticCurveTo(8+cx*L*.45,-56+sy*L*.4,8,-56);fs(c,col,OUT,1.6)};
    leaf(3.6,34,'#3f8c42');leaf(-.5,34,'#3f8c42');leaf(2.9,30,'#4fa24c');leaf(.2,30,'#4fa24c');leaf(-1.2,26,'#5cb356');leaf(-2,26,'#5cb356');
    c.fillStyle='#6b4526';ell(c,6,-53,3,3);c.fill();ell(c,11,-52,3,3);c.fill()},
  mesa(c){shadow(c,26,7,1);poly(c,[-23,0,-21,-19,-11,-29,6,-31,19,-21,23,0]);fs(c,'#d19a58');
    poly(c,[6,0,6,-31,19,-21,23,0]);c.fillStyle='rgba(110,50,10,.2)';c.fill();
    c.strokeStyle='rgba(120,60,20,.4)';c.lineWidth=1.6;c.beginPath();c.moveTo(-21,-9);c.lineTo(21,-10);c.moveTo(-20,-18);c.lineTo(19,-20);c.stroke();
    poly(c,[-21,-19,-11,-29,6,-31,19,-21,5,-24,-10,-22]);c.fillStyle='#ecc07c';c.fill()},
  bones(c){shadow(c,22,5,1);c.lineCap='round';
    for(let i=0;i<4;i++){const x=-12+i*7;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x-1,-16+i,x+7,-17+i*1.5);c.strokeStyle=OUT;c.lineWidth=4.6;c.stroke();c.strokeStyle='#f3ecd9';c.lineWidth=2.6;c.stroke()}
    line(c,-16,-1,16,-3,OUT,4.6);line(c,-16,-1,16,-3,'#f3ecd9',2.6);drawSkull(c,22,-6,.75)},
  column(c){shadow(c,20,6,1);rr(c,14,-6,20,9,3);fs(c,'#dccb9f');line(c,19,-5,19,2,'rgba(90,60,20,.35)',1.4);line(c,25,-5,25,2,'rgba(90,60,20,.35)',1.4);
    rr(c,-11,-5,22,6,1.5);fs(c,'#e9d9b0');poly(c,[-8,-5,8,-5,8,-36,3,-40,-2,-35,-8,-42]);fs(c,'#e3d2a6');
    c.strokeStyle='rgba(90,60,20,.35)';c.lineWidth=1.4;c.beginPath();for(const x of[-4,0,4]){c.moveTo(x,-7);c.lineTo(x,-33)}c.stroke();
    poly(c,[2,-5,8,-5,8,-36,3,-40,2,-36]);c.fillStyle='rgba(90,50,10,.16)';c.fill()},
  pine(c){shadow(c,19,6,1);rr(c,-3,-12,6,13,1.5);fs(c,'#5a4030');
    for(let i=0;i<3;i++){const y=-10-i*18,w=21-i*4.5;poly(c,[-w,y,0,y-32,w,y]);fs(c,'#2f6e60');poly(c,[2,y,0,y-32,w,y]);c.fillStyle='rgba(0,20,50,.2)';c.fill();
      c.beginPath();c.moveTo(0,y-32);c.lineTo(-w*.62,y-11);c.quadraticCurveTo(-w*.3,y-15,-w*.12,y-9);c.quadraticCurveTo(w*.15,y-16,w*.34,y-10);c.quadraticCurveTo(w*.5,y-14,w*.62,y-11);c.closePath();fs(c,'#fff',OUT,1.4)}},
  ice(c){shadow(c,18,5,1);poly(c,[-13,0,-9,-22,-3,-13,-1,0]);fs(c,'#a9daf0');poly(c,[-3,0,2,-32,10,-12,9,0]);fs(c,'#c4e9f8');poly(c,[6,0,13,-15,17,0]);fs(c,'#96cbe6');
    c.fillStyle='rgba(255,255,255,.75)';poly(c,[0,-4,2,-28,4,-12]);c.fill();poly(c,[-10,-4,-9,-18,-7,-9]);c.fill()},
  dead(c){shadow(c,12,4,1);c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#6d5a52',w)};
    br(0,0,1,-26,5);br(1,-26,-10,-42,3);br(1,-26,11,-40,3);br(1,-16,13,-24,2.4);br(-10,-42,-16,-46,2);br(11,-40,10,-50,2);
    c.fillStyle='#fff';ell(c,-10,-43,4,2);c.fill();ell(c,11,-41,4,2);c.fill();ell(c,0,-1,7,2.5);c.fill()},
  crag(c){shadow(c,48,10,1);poly(c,[-46,0,-38,-34,-20,-58,4,-68,26,-48,40,-24,47,0]);fs(c,'#8490a2');
    poly(c,[4,0,4,-68,26,-48,40,-24,47,0]);c.fillStyle='rgba(20,30,70,.2)';c.fill();
    c.strokeStyle='rgba(43,33,48,.3)';c.lineWidth=1.6;c.beginPath();c.moveTo(-30,-20);c.lineTo(-12,-30);c.lineTo(-16,-8);c.moveTo(18,-30);c.lineTo(26,-12);c.stroke();
    c.beginPath();c.moveTo(-31,-43);c.lineTo(-20,-58);c.lineTo(4,-68);c.lineTo(26,-48);c.lineTo(31,-40);c.quadraticCurveTo(22,-44,17,-36);c.quadraticCurveTo(8,-46,1,-38);c.quadraticCurveTo(-8,-48,-15,-37);c.quadraticCurveTo(-24,-46,-31,-43);c.closePath();fs(c,'#fff')},
  mang(c){shadow(c,22,7,1);c.lineCap='round';c.lineJoin='round';const br=(pts,w)=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=OUT;c.lineWidth=w+2.6;c.stroke();c.strokeStyle='#4f3d2c';c.lineWidth=w;c.stroke()};
    br([-10,0,-4,-12,0,-30],4);br([9,0,4,-10,0,-30],4);br([0,0,0,-30,-3,-40],6);br([0,-30,-14,-44],3.4);br([0,-30,13,-42],3.4);
    blobs(c,[[-14,-48,13,10],[11,-47,14,10],[-1,-56,15,11]],'#3b6b4e');c.fillStyle='#4f8760';ell(c,-6,-60,8,5);c.fill();ell(c,13,-51,6,4);c.fill();
    c.strokeStyle='#6f9a5c';c.lineWidth=1.6;for(const q of[[-20,-42,9],[-8,-44,13],[6,-40,10],[19,-41,12]]){c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0]+1,q[1]+q[2]);c.stroke()}},
  reed(c){shadow(c,14,4,1);c.lineCap='round';for(const q of[[-8,-22,-.2],[-3,-30,0],[2,-26,.1],[7,-20,.25],[-5,-16,-.3]]){c.beginPath();c.moveTo(q[0],0);c.quadraticCurveTo(q[0]+q[2]*10,q[1]*.5,q[0]+q[2]*22,q[1]);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle='#6f9a4c';c.lineWidth=1.8;c.stroke()}
    for(const q of[[-3,-30],[2.5,-26]]){rr(c,q[0]-2,q[1]-8,4,10,2);fs(c,'#6b4526',OUT,1.2)}},
  shroom(c){shadow(c,13,4,1);for(const q of[[-6,0,1],[5,1,.75]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],q[2]);rr(c,-2.5,-11,5,11,2);fs(c,'#efe6d2',OUT,1.4);c.beginPath();c.moveTo(-10,-10);c.quadraticCurveTo(-9,-22,0,-22);c.quadraticCurveTo(9,-22,10,-10);c.closePath();fs(c,'#c8443a',OUT,1.6);c.fillStyle='#fff';ell(c,-4,-15,2,1.6);c.fill();ell(c,3,-18,1.6,1.3);c.fill();ell(c,5,-13,1.4,1.1);c.fill();c.restore()}},
  char(c){shadow(c,12,4,1);c.lineCap='round';const br=(a,b,x,y,w)=>{line(c,a,b,x,y,OUT,w+2.4);line(c,a,b,x,y,'#2a2228',w)};
    br(0,0,2,-28,5.5);br(2,-28,-9,-44,3);br(2,-28,12,-41,3);br(1,-16,-11,-25,2.4);br(12,-41,16,-50,2);br(-9,-44,-8,-53,2);
    glow(c,1,-8,7,'255,130,40',.5);c.fillStyle='#ff9a3c';ell(c,1,-8,1.6,3);c.fill()},
  obsid(c){shadow(c,19,5,1);poly(c,[-14,0,-9,-26,-3,-14,-1,0]);fs(c,'#2c2438');poly(c,[-3,0,3,-40,11,-14,10,0]);fs(c,'#3a2f4a');poly(c,[6,0,13,-18,18,0]);fs(c,'#241d2e');
    c.fillStyle='rgba(200,170,255,.5)';poly(c,[1,-5,3,-35,5,-14]);c.fill();poly(c,[-10,-5,-9,-21,-7,-10]);c.fill()},
  basalt(c){shadow(c,20,6,1);for(const q of[[-12,18],[-3,27],[7,21],[14,12]]){rr(c,q[0]-5,-q[1],10,q[1],1.5);fs(c,'#4c4452');rr(c,q[0]-5,-q[1],10,4,1.5);fs(c,'#6b6070',OUT,1.4)}},
  cone(c){shadow(c,24,7,1);poly(c,[-24,0,-9,-22,9,-22,24,0]);fs(c,'#3d3540');poly(c,[4,0,3,-22,9,-22,24,0]);c.fillStyle='rgba(0,0,20,.25)';c.fill();
    glow(c,0,-22,18,'255,140,40',.75);ell(c,0,-22,9,3.5);fs(c,'#ffb23a',OUT,1.5);c.strokeStyle='#ff7a2e';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-3,-20);c.lineTo(-7,-8);c.lineTo(-5,0);c.stroke()},
  snowman(c){shadow(c,15,5,1);ell(c,0,-10,12,11);fs(c,'#fff');ell(c,0,-27,9,8.5);fs(c,'#fff');ell(c,0,-41,6.5,6.5);fs(c,'#fff');
    rr(c,-8,-36,16,4,2);fs(c,'#c8443a',OUT,1.3);rr(c,3,-35,4,10,1.5);fs(c,'#c8443a',OUT,1.3);
    c.fillStyle=OUT;ell(c,-2,-43,1,1);c.fill();ell(c,2.5,-43,1,1);c.fill();ell(c,0,-27,1.2,1.2);c.fill();ell(c,0,-21,1.2,1.2);c.fill();
    poly(c,[0,-41,8,-39.5,0,-39]);fs(c,'#f08a3c',OUT,1);line(c,-8,-29,-17,-36,'#6d5a52',1.8);line(c,8,-29,17,-35,'#6d5a52',1.8);
    rr(c,-5,-53,10,7,1);fs(c,'#33242a',OUT,1.3);rr(c,-8,-47,16,2.5,1);fs(c,'#33242a',OUT,1.2)}
};
/* kind: [fn, weight, road clearance, sway, spacing] */
const DECOR_SETS={
  vale:[[DEC.oak,5,60,.022,30],[DEC.fir,3,56,.014,26],[DEC.bush,3,44,.01,22],[DEC.rock,1.4,44,0,26]],
  dunes:[[DEC.cactus,3,50,0,34],[DEC.mesa,3,52,0,46],[DEC.bones,1,46,0,50],[DEC.column,1.2,50,0,54],[DEC.palm,.6,56,.02,40]],
  fen:[[DEC.mang,5,58,.012,32],[DEC.reed,4,42,.03,20],[DEC.shroom,1.5,42,0,24],[DEC.bush,2,44,.01,22],[DEC.rock,1,44,0,26]],
  ash:[[DEC.char,4,50,.006,30],[DEC.obsid,3,48,0,32],[DEC.basalt,3,48,0,34],[DEC.cone,1.2,60,0,70],[DEC.bones,1,46,0,50]],
  frost:[[DEC.pine,6,58,.012,27],[DEC.ice,2,46,0,30],[DEC.dead,1.4,48,.008,30],[DEC.crag,1.5,92,0,80]]
};
/* how big each kind of scenery grows: most are middling, a few are big (lo + (hi - lo) * u^2.2), and a big one keeps further from the road, the sites
   and its neighbours. Kinds not named keep 0.86 to 1.16 */
const DEC_SIZE=new Map([[DEC.oak,[.72,1.75]],[DEC.fir,[.7,1.8]],[DEC.bush,[.6,1.35]],[DEC.rock,[.55,2.3]],[DEC.cactus,[.7,1.55]],[DEC.mesa,[.65,2.2]],
  [DEC.bones,[.8,1.35]],[DEC.column,[.8,1.5]],[DEC.palm,[.85,1.45]],[DEC.mang,[.75,1.7]],[DEC.reed,[.7,1.35]],[DEC.shroom,[.6,1.5]],[DEC.char,[.75,1.55]],
  [DEC.obsid,[.65,2.1]],[DEC.basalt,[.7,1.9]],[DEC.cone,[.8,1.6]],[DEC.pine,[.68,1.85]],[DEC.ice,[.6,1.9]],[DEC.dead,[.7,1.5]],[DEC.crag,[.8,1.6]]]);
const decSize=(fn,R)=>{const q=DEC_SIZE.get(fn);return q?q[0]+(q[1]-q[0])*Math.pow(R(),2.2):.86+R()*.3};

function roadNear(L,x,y){let best=1e9,by=0;for(const p of L.P){const a=p.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],x,y);if(d<best){best=d;by=a[i][1]}}}return{d:Math.sqrt(best),y:by}}
function inWater(L,x,y,m){const w=L.water;if(!w)return false;
  if(w.type==='pond'){const dx=(x-w.x)/(w.rx+m),dy=(y-w.y)/(w.ry+m);return dx*dx+dy*dy<1}
  const a=w.path.pts;for(let i=0;i<a.length;i+=2)if(d2(a[i][0],a[i][1],x,y)<(30+m)*(30+m))return true;return false}

function prepLevel(L){if(L.P)return;withField(L,()=>prepLevel0(L))}
function prepLevel0(L){
  L.P=L.paths.map(buildPath);(L.thin||[]).forEach(i=>{if(L.P[i])L.P[i].thin=true});
  if(L.plots&&L.special&&!L.plots.some(q=>q[2]))L.plots.push(L.special);
  L.forkD=0;if(L.P.length>1&&d2(L.P[0].pts[0][0],L.P[0].pts[0][1],L.P[1].pts[0][0],L.P[1].pts[0][1])<25){const a=L.P[0].pts,b=L.P[1].pts;let i=0;while(i<a.length&&i<b.length&&d2(a[i][0],a[i][1],b[i][0],b[i][1])<36)i++;L.forkD=i*STEP}
  for(const p of L.P)p.zones=[];for(const z of L.zones||[]){const p=L.P[z[0]];p.zones.push({d0:p.len*z[1],d1:p.len*z[2],kind:z[3],mul:ZONE[z[3]].mul})}
  L.caves=(L.burrows||[]).map(q=>{const p=L.P[q[0]];let best=null;for(let k=0;k<5&&!best;k++){const d=p.len*q[1]+k*44;pathAt(p,d,TMP);for(const sg of[1,-1]){const x=TMP.x-TMP.ty*sg*36,y=TMP.y+TMP.tx*sg*36;
        if(x<60||x>FW-60||y<110||y>FH-90)continue;if((L.plots||[]).some(r=>d2(r[0],r[1],x,y)<66*66))continue;best={path:q[0],d,x,y,rx:TMP.x,ry:TMP.y};break}}
    if(!best){pathAt(p,p.len*q[1],TMP);best={path:q[0],d:p.len*q[1],x:TMP.x,y:TMP.y,rx:TMP.x,ry:TMP.y}}return best});
  if(!L.plots){const out=[L.special],hud=(x,y)=>(x<430&&y>585)||(x>880&&y>625)||(x<450&&y<112)||(x>1080&&y<112);
    L.P.forEach((p,pi)=>{let side=pi?-1:1;for(let d=150;d<p.len-150;d+=118){pathAt(p,d,TMP);const x=Math.round(TMP.x-TMP.ty*side*62),y=Math.round(TMP.y+TMP.tx*side*62);side=-side;
        if(x<70||x>FW-70||y<104||y>FH-78||hud(x,y))continue;if(roadNear(L,x,y).d<56||inWater(L,x,y,36))continue;if(L.caves.some(q=>d2(q.x,q.y,x,y)<70*70))continue;if(out.some(q=>d2(q[0],q[1],x,y)<96*96))continue;out.push([x,y])}});L.plots=out}
  if(L.water&&L.water.type==='river')L.water.path=buildPath(L.water.wp);
  /* bridge where the road crosses the river */
  if(L.water&&L.water.path){let best=1e9,bi=0;const r=L.water.path.pts;for(let i=0;i<L.P[0].pts.length;i+=2)for(let j=0;j<r.length;j+=3){const d=d2(L.P[0].pts[i][0],L.P[0].pts[i][1],r[j][0],r[j][1]);if(d<best){best=d;bi=i}}
    const o={};pathAt(L.P[0],bi*STEP,o);L.bridge={x:o.x,y:o.y,a:Math.atan2(o.ty,o.tx),d:bi*STEP}}
  /* toll sites: one fixed spot on the road at each entrance (the fen's two roads share theirs), past the wave marker and before the first build sites,
     so everything pays before it meets a tower */
  L.tolls=[];const tollAt=(pi,d)=>{const q=L.P[pi];d=clamp(d,130,q.len-LEAK-60);pathAt(q,d,TMP);L.tolls.push({x:Math.round(TMP.x),y:Math.round(TMP.y),path:pi,d,a:Math.atan2(TMP.ty,TMP.tx)})};
  L.P.forEach((q,pi)=>{if((pi&&L.forkD)||q.thin||(L.noToll&&L.noToll.includes(pi)))return;tollAt(pi,215)});
  for(const q of L.tolls)L.plots.push([q.x,q.y,'gate',q]);
  /* the road's easter eggs (SPOT): beside(road, share of its length, side, distance) finds a clear spot off the road; on() is a point on it */
  L.spots=[];const sp=(kind,x,y,extra)=>L.spots.push(Object.assign({kind,x:Math.round(x),y:Math.round(y),bx:Math.round(x),by:Math.round(y)},extra));
  const beside=(pi,frac,side,off)=>{const p=L.P[pi];for(const k of[0,30,-30,60,-60,90,-90]){pathAt(p,p.len*frac+k,TMP);for(const sg of[side,-side]){const x=TMP.x-TMP.ty*sg*off,y=TMP.y+TMP.tx*sg*off;
      if(x<50||x>FW-50||y<110||y>FH-80)continue;if(roadNear(L,x,y).d<off-14||inWater(L,x,y,20))continue;if(L.plots.some(r=>d2(r[0],r[1],x,y)<64*64)||L.caves.some(r=>d2(r.x,r.y,x,y)<60*60)||L.spots.some(r=>d2(r.x,r.y,x,y)<70*70))continue;return{x,y}}}return null};
  const on=(pi,frac)=>{pathAt(L.P[pi],L.P[pi].len*frac,TMP);return{x:TMP.x,y:TMP.y}};
  /* a road may say where its eggs are (L.spotsAt): [kind, road, share, side, distance] beside a road, [kind, road, share] on it, [kind, x, y] */
  if(L.spotsAt){for(const q of L.spotsAt){if(q.length===5){const o=beside(q[1],q[2],q[3],q[4]);if(o)sp(q[0],o.x,o.y)}else if(q[1]<10){const o=on(q[1],q[2]);sp(q[0],o.x,o.y)}
      else sp(q[0],q[1],q[2],q[0]==='bell'?{path:0,d0:60,d1:L.P[0].len-150}:undefined)}}
  else{
  if(L.theme==='vale'){for(const q of[[.12,1],[.46,-1],[.8,1]]){const o=beside(0,q[0],q[1],50);if(o)sp('flower',o.x,o.y)}const o=beside(0,.62,-1,58);if(o)sp('hive',o.x,o.y)}
  if(L.theme==='fen'){const w=L.water,o=beside(0,.72,1,52)||{x:w.x+w.rx+36,y:w.y+10};sp('toad',o.x,o.y);for(const f of[.5,.6]){const q=on(1,f);sp('gas',q.x,q.y)}}
  if(L.theme==='dunes'){for(const q of[[0,.22,1],[1,.3,-1],[0,.72,1]]){const o=beside(q[0],q[1],q[2],50);if(o)sp('cactus',o.x,o.y)}const q=on(1,.52);sp('worm',q.x,q.y)}
  if(L.theme==='frost'){sp('bell',800,132,{path:1,d0:40,d1:430});sp('snowman',96,450)}
  if(L.theme==='ash')for(const q of[[0,.3],[1,.3],[0,.74]]){const o=on(q[0],q[1]);sp('vent',o.x,o.y)}}
  const p=L.P[0];L._ox=null;edgeMarks(L);   /* the exit posts and the wave skulls, at the edge of sight (0486-death.js) */
  /* standing scenery */
  const R=rng(L.seed+7),set=DECOR_SETS[L.theme],tw=set.reduce((s,k)=>s+k[1],0),out=[];
  const ok=(x,y,k,s)=>{const g=Math.max(1,s||1),rn=roadNear(L,x,y);if(rn.d<k[2]*Math.max(1,g*.92)+(rn.y<y?24+40*(g-1):0))return false;if(inWater(L,x,y,16*g)||decorBlock(L,x,y,k[4]*(s||1)*.6))return false;
    for(const q of L.plots)if(d2(q[0],q[1],x,y)<62*62*g*g||(Math.abs(q[0]-x)<34*g&&y>q[1]&&y-q[1]<92*g))return false;
    for(const q of L.posts)if(d2(q.x,q.y,x,y)<50*50*g*g)return false;
    for(const q of L.spots)if(d2(q.bx,q.by+30,x,y)<64*64*g*g)return false;
    for(const q of L.caves)if(d2(q.x,q.y,x,y)<58*58*g*g)return false;
    for(const q of out)if(d2(q.x,q.y,x,y)<Math.pow((k[4]*(s||1)+q.sep)/2,2))return false;return true};
  const put=(x,y,k,s)=>out.push({x,y,fn:k[0],sway:k[3],sep:k[4]*s,s,flip:R()<.5,ph:R()*TAU});
  if(L.theme==='dunes'){const w=L.water,pk=set[4];for(const a of[.3,1.2,2.4,3.5,4.4,5.5]){const x=w.x+Math.cos(a)*(w.rx+20),y=w.y+Math.sin(a)*(w.ry+16),s=.95+R()*.4;if(ok(x,y,pk,s))put(x,y,pk,s)}}
  let tries=0;while(out.length<L.decorN&&tries++<9000){const x=R()*FW,y=30+R()*(FH-20);
    const n=vnoise(x*.0075,y*.0075,L.seed),edge=Math.min(x,FW-x,y-10,FH-y)<70?.2:0;if(n+edge<.5)continue;
    let r=R()*tw,k=set[0];for(const q of set){r-=q[1];if(r<=0){k=q;break}}
    const s=decSize(k[0],R);if(ok(x,y,k,s))put(x,y,k,s)}
  L.decor=out;kitPrep(L);
}

function strokeRoad(c,p,w,col,dy){c.lineWidth=w;c.strokeStyle=col;c.lineJoin='round';c.lineCap='round';c.beginPath();const a=p.pts;c.moveTo(a[0][0],a[0][1]+(dy||0));
  for(let i=2;i<a.length;i+=2)c.lineTo(a[i][0],a[i][1]+(dy||0));c.lineTo(a[a.length-1][0],a[a.length-1][1]+(dy||0));c.stroke()}

/* the marks on a road: stones and puddles, two wheel ruts, and its soft overgrown edges */
function roadDetail(c,p,R,th,o){const n=p.len/7|0;for(let i=0;i<n;i++){pathAt(p,R()*p.len,o);const off=(R()-.5)*42,x=o.x-o.ty*off,y=o.y+o.tx*off,s=1+R()*2.2;
      c.fillStyle=R()<.5?'rgba(70,45,20,.2)':'rgba(255,255,255,.28)';ell(c,x,y,s*1.4,s);c.fill()}
    c.setLineDash([14,20]);c.lineWidth=2;c.strokeStyle='rgba(70,45,20,.13)';for(const s of[-9,9]){c.beginPath();for(let d=0;d<p.len;d+=8){pathAt(p,d,o);const x=o.x-o.ty*s,y=o.y+o.tx*s;d?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}c.setLineDash([]);
    /* soft overgrown edges */
    for(let d=0;d<p.len;d+=9){pathAt(p,d,o);for(const s of[-1,1]){if(R()<.3)continue;const off=s*(27+R()*5),x=o.x-o.ty*off,y=o.y+o.tx*off;c.fillStyle=R()<.5?th.rim:th.blot[(R()*th.blot.length)|0];ell(c,x,y,4+R()*5,2.5+R()*3);c.fill()}}}

/* small things on the ground away from the road (far says where there is room) */
function groundB(c,L,R,dz,far){
  if(dz)deadGroundB(c,L,R,far);
  if(!dz&&L.theme==='vale'){const cols=['#fff','#ffe14d','#ff9ac0','#f6f0ff','#ff7b6b'];for(let i=0,n_=Math.round(300*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,36))continue;const col=cols[(R()*cols.length)|0],s=1.6+R()*1.5;
      c.fillStyle=col;for(let j=0;j<5;j++){const a=j*TAU/5;ell(c,x+Math.cos(a)*s,y+Math.sin(a)*s*.8,s*.7,s*.6);c.fill()}c.fillStyle='#f0a030';ell(c,x,y,s*.5,s*.45);c.fill()}}
  if(!dz&&L.theme==='dunes'){for(let i=0,n_=Math.round(260*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,34))continue;if(R()<.6){c.fillStyle=R()<.5?'rgba(120,75,30,.4)':'rgba(255,250,225,.7)';ell(c,x,y,1.5+R()*2.5,1+R()*1.6);c.fill()}
      else{c.strokeStyle='rgba(120,130,60,.7)';c.lineWidth=1.5;c.lineCap='round';for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(x,y);c.lineTo(x+j*2.4,y-6-R()*4);c.stroke()}}}}
  if(!dz&&L.theme==='fen'){const cols=['#f6f0ff','#ffe14d','#c9a0ff'];for(let i=0,n_=Math.round(160*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,34))continue;c.fillStyle=cols[(R()*3)|0];const q=1.4+R();for(let j=0;j<4;j++){const a=j*TAU/4;ell(c,x+Math.cos(a)*q,y+Math.sin(a)*q*.8,q*.7,q*.6);c.fill()}}}
  if(!dz&&L.theme==='ash'){for(let i=0,n_=Math.round(320*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,32))continue;c.fillStyle=R()<.7?'rgba(20,16,24,.5)':'rgba(170,160,175,.5)';ell(c,x,y,1.5+R()*3,1+R()*2);c.fill()}}
  if(!dz&&L.theme==='frost'){for(let i=0,n_=Math.round(300*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,32))continue;if(R()<.75){c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.2;const s=2+R()*2.5;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke()}
      else{c.fillStyle='rgba(95,115,140,.55)';ell(c,x,y,2+R()*3,1.4+R()*2);c.fill()}}}}

/* ---------- the side strips: a screen wider than 16:9 shows OX more on each side of the field. Same ground, the roads running on out of sight, scenery ---------- */
/* the roads as painted: one that leaves by the left or right edge runs straight on through the strip; ext holds those added stretches as paths. Cached per width */
/* what a road's own idea paints into the ground (0489b-kit.js fills these in): under the roads, over them, and where no scenery may stand
   (decorBlock's hw: half the width of the thing to be placed, so a big rock is kept off a set piece by its whole width, not only its middle) */
let groundUnder=(c,L,dz)=>{},groundOver=(c,L,dz)=>{},decorBlock=(L,x,y)=>false;
function roadExt(L,ox){if(L.ext&&L.ext.ox===ox)return L.ext;const RP=[],ext=[],far=ox+90;
  const out=(e,f)=>{if(e[0]>4&&e[0]<FW-4)return null;let dx=e[0]-f[0],dy=e[1]-f[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(Math.abs(dx)<.25)return null;
    const n=Math.ceil((e[0]<FW/2?e[0]+far:FW+far-e[0])/Math.abs(dx)/STEP/2)*2,q=[];for(let i=1;i<=n;i++)q.push([e[0]+dx*STEP*i,e[1]+dy*STEP*i]);return q};
  for(const p of L.P){if(p.nodraw)continue;const a=p.pts,pre=out(a[0],a[Math.min(10,a.length-1)]),post=out(a[a.length-1],a[Math.max(0,a.length-11)]);
    if(!pre&&!post){RP.push(p);continue}RP.push({thin:p.thin,pts:(pre?pre.slice().reverse():[]).concat(a,post||[])});
    if(pre)ext.push(buildPath([pre[pre.length-1],a[0]]));if(post)ext.push(buildPath([a[a.length-1],post[post.length-1]]))}
  return L.ext={ox,RP,ext}}
function extNear(X,x,y){let b=1e9;for(const q of X.ext){const a=q.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],x,y);if(d<b)b=d}}return Math.sqrt(b)}
/* the strips' ground: the field's own ground painted again with other dice, shifted a whole field over and clipped to the strip */
function marginGround(c,L,ox,th,dz){const g=c.createLinearGradient(0,0,0,FH);g.addColorStop(0,th.g0);g.addColorStop(1,th.g1);c.fillStyle=g;c.fillRect(-ox-4,0,FW+2*ox+8,FH);
  for(const s of[-1,1]){c.save();c.beginPath();c.rect(s<0?-ox-4:FW,0,ox+4,FH);c.clip();c.translate(s*FW,0);groundA(c,L,rng(L.seed+(s<0?101:211)),th,dz);c.restore()}}
function marginDetail(c,L,ox,X,th,dz){const far=(x,y,m)=>extNear(X,x,y)>m&&roadNear(L,x,y).d>m;
  for(const s of[-1,1]){c.save();c.beginPath();c.rect(s<0?-ox-4:FW,0,ox+4,FH);c.clip();c.translate(s*FW,0);groundB(c,L,rng(L.seed+(s<0?131:251)),dz,(x,y,m)=>far(x+s*FW,y,m));c.restore()}
  /* the strips lie a little in shadow, so the eye stays on the field */
  for(const s of[-1,1]){const x0=s<0?0:FW,x1=s<0?-ox:FW+ox,g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,dz?'rgba(20,0,4,0)':'rgba(10,12,30,0)');g.addColorStop(1,dz?'rgba(20,0,4,.3)':'rgba(10,12,30,.2)');c.fillStyle=g;c.fillRect(Math.min(x0,x1),0,ox,FH)}}
/* trees, rocks and the rest of the road's scenery in the strips, thicker than on the field so they frame it; render's depth pass draws them (they sway) */
function marginDecor(L,ox){if(L.mdec&&L.mdecOX===ox)return L.mdec;L.mdecOX=ox;const out=L.mdec=[];if(!ox)return out;if(ox===OX&&L.P)edgeMarks(L);
  const X=roadExt(L,ox),R=rng(L.seed+313),set=DECOR_SETS[L.theme],tw=set.reduce((s,k)=>s+k[1],0),n=Math.round(L.decorN*ox/FW*2.6);
  for(let tries=0;out.length<n&&tries<5000;tries++){const s=R()<.5?-1:1,u=R(),x=s<0?-ox-30+u*(ox+40):FW-10+u*(ox+40),y=24+R()*(FH-14);
    let r=R()*tw,k=set[0];for(const q of set){r-=q[1];if(r<=0){k=q;break}}
    if(extNear(X,x,y)<k[2]+24||roadNear(L,x,y).d<k[2]+24)continue;if(L.posts&&L.posts.some(q=>d2(q.x,q.y,x,y)<56*56))continue;
    const sep=q=>d2(q.x,q.y,x,y)<Math.pow((k[4]+q.sep)/2,2);if(L.decor.some(sep)||out.some(sep))continue;
    out.push({x,y,fn:k[0],sway:k[3],sep:k[4],s:Math.min(1.35,decSize(k[0],R)),flip:R()<.5,ph:R()*TAU})}
  return out}

function groundA(c,L,R,th,dz){
  const g=c.createLinearGradient(0,0,0,FH);g.addColorStop(0,th.g0);g.addColorStop(1,th.g1);c.fillStyle=g;c.fillRect(0,0,FW,FH);
  for(let i=0,n_=Math.round(280*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,rx=30+R()*100,ry=rx*(.34+R()*.3);c.globalAlpha=.09+R()*.15;c.fillStyle=th.blot[(R()*th.blot.length)|0];ell(c,x,y,rx,ry);c.fill()}
  c.globalAlpha=1;
  if(!dz&&L.theme==='dunes'){c.lineCap='round';for(let i=0,n_=Math.round(34*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,w=70+R()*150,b=14+R()*26;
      c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x,y-b,x+w/2,y);c.quadraticCurveTo(x,y-b*.3,x-w/2,y);c.fillStyle='rgba(150,95,35,.13)';c.fill();
      c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x,y-b,x+w/2,y);c.strokeStyle='rgba(255,244,205,.5)';c.lineWidth=3;c.stroke()}}
  if(!dz&&L.theme==='frost'){c.lineCap='round';for(let i=0,n_=Math.round(40*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,w=60+R()*140,b=8+R()*14;
      c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x,y+b,x+w/2,y);c.strokeStyle='rgba(120,160,200,.22)';c.lineWidth=4;c.stroke();
      c.beginPath();c.moveTo(x-w/2,y-4);c.quadraticCurveTo(x,y+b-4,x+w/2,y-4);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.stroke()}}
  if(!dz&&L.theme==='fen'){for(let i=0,n_=Math.round(70*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,rx=14+R()*30;c.fillStyle='rgba(40,70,60,.35)';ell(c,x,y,rx,rx*.42);c.fill();c.fillStyle='rgba(120,170,140,.25)';ell(c,x-rx*.2,y-rx*.08,rx*.5,rx*.16);c.fill()}
    c.lineCap='round';c.lineWidth=1.6;for(let i=0,n_=Math.round(700*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,q=3+R()*4;c.strokeStyle=R()<.5?'rgba(30,70,40,.4)':'rgba(170,210,120,.4)';c.beginPath();c.moveTo(x-q*.5,y-q);c.lineTo(x,y);c.lineTo(x+q*.5,y-q);c.stroke()}}
  if(!dz&&L.theme==='ash'){c.lineCap='round';c.lineJoin='round';for(let i=0,n_=Math.round(46*FW*FH/921600);i<n_;i++){let x=R()*FW,y=R()*FH;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()-.5)*60;y+=(R()-.5)*34;c.lineTo(x,y)}c.strokeStyle='rgba(255,120,30,.22)';c.lineWidth=5;c.stroke();c.strokeStyle='rgba(255,190,90,.75)';c.lineWidth=1.6;c.stroke()}}
  if(!dz&&L.theme==='vale'){c.lineCap='round';c.lineWidth=1.6;for(let i=0,n_=Math.round(900*FW*FH/921600);i<n_;i++){const x=R()*FW,y=R()*FH,s=3+R()*3;c.strokeStyle=R()<.5?'rgba(40,100,30,.35)':'rgba(190,235,120,.45)';
      c.beginPath();c.moveTo(x-s*.6,y-s);c.lineTo(x,y);c.lineTo(x+s*.6,y-s);c.stroke()}}

  if(dz)deadGroundA(c,L,R);
}

/* a build site's ring of stones: it never moves, so it is painted into the ground once (World, and the Hollowing's second ground pass with
   plots=true); render draws only the + and the highlight */
function plotBase(c,x,y,th,dz){c.fillStyle='rgba(40,30,20,.28)';ell(c,x,y+3,33,14);c.fill();ell(c,x,y,30,12.5);c.fillStyle=th.plot;c.fill();c.strokeStyle='rgba(43,33,48,.5)';c.lineWidth=1.5;c.stroke();
  c.fillStyle=dz?BONE:'#cfd3da';c.strokeStyle='rgba(43,33,48,.7)';c.lineWidth=1.2;for(let i=0;i<10;i++){const a=i*TAU/10+.3;ell(c,x+Math.cos(a)*30,y+Math.sin(a)*12.5,4,3);c.fill();c.stroke()}}

/* ox: the width of the strip to paint on each side of the field as well (World passes OX; a thumbnail passes nothing); plots: the build sites' stones too */
function paintBackground(c,L,ox,plots){
  ox=ox||0;const th=TH(L),R=rng(L.seed),o={},dz=DEAD,X=ox?roadExt(L,ox):null,RP=X?X.RP:L.P;
  if(X)marginGround(c,L,ox,th,dz);
  groundA(c,L,R,th,dz);

  /* water */
  const w=L.water;
  if(w&&w.type==='river'){strokeRoad(c,w.path,66,'rgba(40,70,30,.25)',3);strokeRoad(c,w.path,62,th.bank);strokeRoad(c,w.path,50,th.w0);strokeRoad(c,w.path,30,th.w1);
    c.globalAlpha=.5;strokeRoad(c,w.path,12,dz?'#d42a2a':'#9fdaf5');c.globalAlpha=1}
  if(w&&w.type==='pond'){ell(c,w.x,w.y+4,w.rx+12,w.ry+10);c.fillStyle='rgba(60,50,30,.2)';c.fill();ell(c,w.x,w.y,w.rx+9,w.ry+7);c.fillStyle=th.bank;c.fill();
    ell(c,w.x,w.y,w.rx,w.ry);c.fillStyle=th.w0;c.fill();ell(c,w.x-6,w.y-4,w.rx*.74,w.ry*.68);c.fillStyle=th.w1;c.fill();
    if(dz)deadPond(c,w,R);
    else if(w.frozen){c.save();ell(c,w.x,w.y,w.rx,w.ry);c.clip();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.6;c.lineCap='round';
        for(let i=0;i<9;i++){let x=w.x+(R()-.5)*w.rx*1.5,y=w.y+(R()-.5)*w.ry*1.3;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()-.5)*50;y+=(R()-.5)*26;c.lineTo(x,y)}c.stroke()}
        c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(w.x-70,w.y-40);c.lineTo(w.x-30,w.y-40);c.lineTo(w.x-80,w.y+40);c.lineTo(w.x-120,w.y+40);c.fill();c.restore()}
    else if(w.murk){for(let i=0;i<16;i++){const a=R()*TAU,q=R()*.8,x=w.x+Math.cos(a)*w.rx*q,y=w.y+Math.sin(a)*w.ry*q,r=5+R()*5;c.beginPath();c.moveTo(x,y);c.arc(x,y,r,.4,TAU-.2);c.closePath();c.save();c.transform(1,0,0,.55,0,y*.45);fs(c,'#5f9a4c','#2f5a34',1.5);c.restore();if(R()<.35){c.fillStyle='#f6c1d8';ell(c,x,y-1,2.4,1.8);c.fill()}}}
    else if(!w.lava){c.strokeStyle='#3f7d3a';c.lineWidth=2;c.lineCap='round';for(let i=0;i<14;i++){const a=R()*TAU,x=w.x+Math.cos(a)*(w.rx-4),y=w.y+Math.sin(a)*(w.ry-3);c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*6,y-9-R()*8);c.stroke()}}}

  groundUnder(c,L,dz);
  /* road */
  for(const p of RP)if(!p.thin)strokeRoad(c,p,64,'rgba(40,30,20,.22)',4);
  for(const p of RP)if(!p.thin)strokeRoad(c,p,58,th.edge);
  for(const p of RP)if(!p.thin)strokeRoad(c,p,50,th.road);
  c.globalAlpha=.55;for(const p of RP)if(!p.thin)strokeRoad(c,p,28,th.roadHi);c.globalAlpha=1;
  for(const p of L.P)if(!p.thin&&!p.nodraw)roadDetail(c,p,R,th,o);
  const SR=L.side&&!dz&&typeof SIDE_GROUND!=='undefined'&&SIDE_GROUND[L.theme]&&SIDE_GROUND[L.theme].road;if(SR)for(const p of L.P)if(!p.thin&&!p.nodraw)SR(c,p,R,th);
  for(const p of L.P)if(p.thin){strokeRoad(c,p,26,'rgba(40,30,20,.16)',3);strokeRoad(c,p,21,th.edge);strokeRoad(c,p,16,th.road);c.globalAlpha=.5;strokeRoad(c,p,7,th.roadHi);c.globalAlpha=1;
    c.fillStyle=dz?'rgba(60,8,12,.5)':'rgba(70,90,120,.4)';for(let d=20,s=1;d<p.len;d+=15,s=-s){pathAt(p,d,o);ell(c,o.x-o.ty*s*3,o.y+o.tx*s*3,2.2,1.5);c.fill()}}
  groundOver(c,L,dz);
  if(X){const R2=rng(L.seed+77);for(const q of X.ext){roadDetail(c,q,R2,th,o);if(SR)SR(c,q,R2,th)}}

  for(const p of L.P)for(const z of p.zones){c.lineCap='butt';c.lineJoin='round';c.beginPath();for(let d=z.d0;d<=z.d1;d+=8){pathAt(p,d,o);d===z.d0?c.moveTo(o.x,o.y):c.lineTo(o.x,o.y)}
    c.lineWidth=48;c.strokeStyle=dz?(z.kind==='mud'?'rgba(60,8,12,.75)':z.kind==='sand'?'rgba(70,56,50,.55)':'rgba(150,30,40,.5)'):z.kind==='mud'?'rgba(74,50,30,.72)':z.kind==='sand'?'rgba(176,120,52,.5)':'rgba(178,226,250,.85)';c.stroke();
    for(let d=z.d0+8;d<z.d1;d+=11){pathAt(p,d,o);const off=(R()-.5)*38,x=o.x-o.ty*off,y=o.y+o.tx*off;
      if(z.kind==='mud'){c.fillStyle=R()<.5?'rgba(40,26,14,.5)':'rgba(120,90,56,.5)';ell(c,x,y,4+R()*7,2+R()*3);c.fill()}
      else if(z.kind==='sand'){c.strokeStyle='rgba(120,74,24,.5)';c.lineWidth=1.6;c.beginPath();c.arc(x,y,3+R()*6,R()*TAU,R()*TAU+3.5);c.stroke()}
      else{c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(x-5,y+3);c.lineTo(x+5,y-3);c.stroke()}}}
  if(L.bridge){const b=L.bridge;if(dz)REMAP=deadCol;c.save();c.translate(b.x,b.y);c.rotate(b.a);
    c.fillStyle='rgba(30,30,50,.25)';c.fillRect(-44,-30,88,66);rr(c,-44,-31,88,62,3);fs(c,'#a8733f');
    c.strokeStyle='rgba(60,30,10,.45)';c.lineWidth=1.6;c.beginPath();for(let x=-34;x<44;x+=11){c.moveTo(x,-30);c.lineTo(x,30)}c.stroke();
    for(const s of[-1,1]){rr(c,-46,s*31-4,92,8,3);fs(c,'#7c5228');for(const x of[-40,0,40]){rr(c,x-4,s*31-6,8,12,2);fs(c,'#93653a',OUT,1.5)}}
    c.restore();REMAP=null}

  /* small ground detail away from the road */
  const far=(x,y,m)=>roadNear(L,x,y).d>m&&!inWater(L,x,y,6)&&!decorBlock(L,x,y);
  groundB(c,L,R,dz,far);
  if(X)marginDetail(c,L,ox,X,th,dz);

  /* shadow where the road leaves the map */
  for(const p0 of L.P){pathAt(p0,p0.len-40,o);const eg=c.createRadialGradient(o.x,o.y,10,o.x,o.y,90);eg.addColorStop(0,'rgba(20,15,35,.4)');eg.addColorStop(1,'rgba(20,15,35,0)');c.fillStyle=eg;c.fillRect(o.x-90,o.y-90,180,180)}

  const v=c.createRadialGradient(FW/2,FH/2,FH*.45,FW/2,FH/2,FH*1.02);v.addColorStop(0,dz?'rgba(30,0,6,0)':'rgba(20,25,60,0)');v.addColorStop(1,dz?'rgba(30,0,6,.55)':'rgba(20,25,60,.34)');c.fillStyle=v;c.fillRect(-ox,0,FW+2*ox,FH);
  if(plots)for(const q of L.plots)if(!q[3])plotBase(c,q[0],q[1],th,dz);
}

/* ================= live world ================= */
/* k: pixels per stage unit on screen. pk: the scale the ground and the scenery sprites are painted at; it follows the camera's zoom (capped) a moment after the zoom settles, so a pinch stays smooth and the picture is sharp afterwards */
/* the ground is one picture of the whole field at pk, capped at BG_PX pixels (a road twice the stage's width would otherwise cost four times the memory,
   about 100 MB on a phone zoomed in). pb is the scale it really has. When the camera wants the ground sharper, the part in view (plus a margin) is painted
   again at the wanted scale into a second picture, the patch, a moment after the view settles */
const BG_PX=()=>typeof GFX!=='undefined'&&GFX.level&&GFX.level()===3?14e6:8.3e6;
const World={k:1,pk:1,pb:1,ox:0,pkWant:null,pkT:0,bg:document.createElement('canvas'),patch:null,pv:null,sprites:new Map(),wx:[],clouds:[],L:null,rule:'day',lc:null,boltAt:0,boltNext:5,
  resize(k){this.k=k;this.pkWant=null;this.repaint(k);if(typeof CAM!=='undefined'&&CAM.z>1)this.zoom(CAM.z)},
  repaint(pk){this.pk=pk;this.ox=OX;const fw=FW+2*OX,pb=Math.min(pk,Math.sqrt(BG_PX()/(fw*FH)));this.pb=pb;this.bg.width=Math.round(fw*pb);this.bg.height=Math.round(FH*pb);this.sprites.clear();this.patch=null;this.pv=null;if(this.L)this.paint()},
  /* the ground under the battle: the whole picture, then the sharp patch if it is wanted and covers the view (painted again when it no longer does) */
  drawGround(c){c.drawImage(this.bg,-this.ox,0,FW+2*this.ox,FH);if(this.pk<=this.pb*1.06)return;
    const x0=CAM.x,y0=CAM.y,x1=x0+VW/CAM.z,y1=y0+H/CAM.z;let P=this.patch;const ok=P&&P.pk===this.pk&&x0>=P.x0-1&&y0>=P.y0-1&&x1<=P.x1+1&&y1<=P.y1+1;
    if(!ok){const now=performance.now();if(this.pv==null)this.pv=now;if(!P||P.pk!==this.pk||now-this.pv>140){P=this.paintPatch(x0,y0,x1,y1);this.pv=null}}else this.pv=null;
    if(P)c.drawImage(P.cv,P.x0,P.y0,P.x1-P.x0,P.y1-P.y0)},
  paintPatch(x0,y0,x1,y1){const pk=this.pk,mw=(x1-x0)*.3,mh=(y1-y0)*.3,ox=this.ox;x0=Math.max(-ox,Math.floor(x0-mw));y0=Math.max(0,Math.floor(y0-mh));x1=Math.min(FW+ox,Math.ceil(x1+mw));y1=Math.min(FH,Math.ceil(y1+mh));
    const P=this.patch||(this.patch={cv:document.createElement('canvas')}),w=Math.max(1,Math.round((x1-x0)*pk)),h=Math.max(1,Math.round((y1-y0)*pk));if(P.cv.width!==w||P.cv.height!==h){P.cv.width=w;P.cv.height=h}
    const c=P.cv.getContext('2d');c.setTransform(pk,0,0,pk,-x0*pk,-y0*pk);c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();paintBackground(c,this.L,ox,true);c.restore();Object.assign(P,{x0,y0,x1,y1,pk});return P},
  zoom(z,now){const pk=Math.min(this.k*z,2.6);if(Math.abs(pk-this.pk)<.04){this.pkWant=null;return}if(now){this.pkWant=null;this.repaint(pk);return}this.pkWant=pk;this.pkT=performance.now()},
  tickZoom(){if(this.pkWant!=null&&performance.now()-this.pkT>220){const pk=this.pkWant;this.pkWant=null;this.repaint(pk)}},
  setLevel(L,rule){prepLevel(L);this.L=L;this.rule=rule||'day';this.boltAt=-9;this.boltNext=4;this.repaint(this.pk);this.wx=[];const st=this.rule==='storm',n=REDUCED?(st?40:0):st?(L.theme==='frost'?260:L.theme==='ash'?200:L.theme==='vale'?150:L.theme==='fen'?100:70):L.theme==='frost'?90:L.theme==='ash'?44:L.theme==='vale'?26:L.theme==='fen'?22:16;
    /* the weather is as thick on the screen at any field size: it wraps round the view (VB, WX, WY), so it is counted by the screen's width */
    for(let i=0,m=Math.round((DEAD&&!REDUCED?Math.max(n,70):n)*VW/W);i<m;i++)this.wx.push({x:vrand(4096),y:vrand(4096),s:vrand(.6,1.4),ph:vrand(TAU)});
    this.clouds=[];for(let i=0;i<4;i++)this.clouds.push({x:vrand(4096),y:vrand(4096),r:vrand(160,300),v:vrand(8,16)})},
  paint(){const c=this.bg.getContext('2d');c.setTransform(this.pb,0,0,this.pb,this.ox*this.pb,0);paintBackground(c,this.L,this.ox,true);marginDecor(this.L,this.ox)},
  /* b: a big one's picture is painted b times finer (1.5 from 1.2 times the size, 2 from 1.6), so it stays sharp */
  sprite(fn,b){b=b||1;const M=b===1?this.sprites:this.sprites.get(b)||this.sprites.set(b,new Map()).get(b);let s=M.get(fn);if(!s){const k=this.pk*b;s=document.createElement('canvas');s.width=Math.ceil(SPW*k);s.height=Math.ceil(SPH*k);const c=s.getContext('2d');
      c.setTransform(k,0,0,k,SPOX*k,SPOY*k);fn(c);M.set(fn,s)}return s},
  /* in the dead world a big rock or cactus becomes a heap of ribs or a stake: those stay nearer their own size */
  drawDecor(c,d,t){const k=DEAD?Math.min(d.s,1.4):d.s,s=this.sprite(decFn(d),k>1.6?2:k>1.2?1.5:1);c.save();c.translate(d.x,d.y);const sw=d.sway?Math.sin(t*1.3+d.ph)*d.sway:0;c.transform(d.flip?-k:k,0,sw*k,k,0,0);c.drawImage(s,-SPOX,-SPOY,SPW,SPH);c.restore()},
  ground(c,t){const L=this.L,w=L.water,th=TH(L),hi=DEAD?'255,120,110':'255,255,255';
    if(w&&w.type==='river'){const p=w.path,o={};c.lineCap='round';c.lineWidth=2;for(let i=0;i<16;i++){const d=(i*97+t*26)%p.len,off=((i*37)%32)-16;pathAt(p,d,o);const a=.5*Math.sin((d/p.len)*Math.PI),x=o.x-o.ty*off,y=o.y+o.tx*off;if(L.bridge&&d2(x,y,L.bridge.x,L.bridge.y)<56*56)continue;
        c.strokeStyle=`rgba(${hi},${a})`;c.beginPath();c.moveTo(x-o.tx*7,y-o.ty*7);c.quadraticCurveTo(x-o.ty*2,y+o.tx*2,x+o.tx*7,y+o.ty*7);c.stroke()}}
    if(w&&w.lava){glow(c,w.x,w.y,w.rx+50,DEAD?'255,30,30':'255,120,30',.28+.1*Math.sin(t*1.7));for(let i=0;i<7;i++){const ph=(t*.35+i*.37)%1,x=w.x+Math.sin(i*2.4+((t*.35+i*.37)|0))*w.rx*.6,y=w.y+Math.cos(i*1.7)*w.ry*.5;c.strokeStyle=DEAD?`rgba(255,150,140,${1-ph})`:`rgba(255,235,150,${1-ph})`;c.lineWidth=2;ell(c,x,y,3+ph*9,(3+ph*9)*.5);c.stroke()}}
    if(w&&w.type==='pond'&&(DEAD?!w.lava:!w.frozen&&!w.lava)){c.lineCap='round';c.lineWidth=2;for(let i=0;i<7;i++){const ph=t*.5+i*1.9,x=w.x+Math.sin(i*2.4)*w.rx*.6+Math.sin(ph)*8,y=w.y+Math.cos(i*1.7)*w.ry*.55;c.strokeStyle=`rgba(${hi},${.25+.25*Math.sin(ph*2)})`;c.beginPath();c.moveTo(x-9,y);c.quadraticCurveTo(x,y-3,x+9,y);c.stroke()}}
    if(w&&w.frozen&&!DEAD){for(let i=0;i<6;i++){const a=Math.max(0,Math.sin(t*1.4+i*2.1));const x=w.x+Math.sin(i*2.4)*w.rx*.65,y=w.y+Math.cos(i*1.7)*w.ry*.55,s=4*a;c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.5;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke()}}
    c.fillStyle=`rgba(20,30,70,${th.cloud})`;for(const cl of this.clouds){const ww=VB.w+2*cl.r,hh=VB.h+cl.r,x=VB.x-cl.r+(((cl.x+t*cl.v-VB.x)%ww)+ww)%ww,y=VB.y-cl.r*.5+(((cl.y-VB.y)%hh)+hh)%hh;ell(c,x,y,cl.r,cl.r*.45);c.fill()}},
  /* darkness with pools of light, or storm haze */
  sky(c,t){const r=this.rule,th=this.L.theme;
    if(r==='night'||DEAD){let lc=this.lc;const nw=Math.ceil(VB.w/2),nh=Math.ceil(VB.h/2);if(!lc||lc.width<nw||lc.height<nh){lc=this.lc=document.createElement('canvas');lc.width=Math.ceil(nw/64)*64;lc.height=Math.ceil(nh/64)*64}
      const x=lc.getContext('2d');x.setTransform(.5,0,0,.5,-VB.x*.5,-VB.y*.5);x.globalCompositeOperation='source-over';x.clearRect(VB.x,VB.y,VB.w,VB.h);x.fillStyle=DEAD?(r==='night'?'rgba(12,2,8,.76)':'rgba(20,3,8,.5)'):'rgba(10,14,56,.64)';x.fillRect(VB.x,VB.y,VB.w,VB.h);x.globalCompositeOperation='destination-out';
      const Li=(px,py,rad,a)=>{const g=x.createRadialGradient(px,py,rad*.12,px,py,rad);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,rad,0,TAU);x.fill()};
      for(const tw of G.towers)Li(tw.x,tw.y-28,tw.burnT>0?160:tw.type==='well'?165:tw.type==='kiln'?135:118,.88);
      if(!G.demo)for(const p of G.plots)if(!p.tower)Li(p.x,p.y,52,.4);
      for(const q of this.L.posts)Li(q.x,q.y-50,130,.9);
      const hh=G.hero;if(hh&&!hh.dead)Li(hh.x,hh.y-20,95,.8);for(const u of G.troops||[])if(!u.dead)Li(u.x,u.y-14,48,.6);if(G.engine)Li(G.engine.x,G.engine.y-30,G.engine.def.lit,.85);for(const rl of G.rollers||[])Li(rl.x,rl.y-10,60,.8);const lw=this.L.water;if(lw&&lw.lava)Li(lw.x,lw.y,lw.rx+110,.85);for(const sp of G.spots){const S=SPOT[sp.kind],on=sp.cd<=0||sp.act>0;Li(sp.x,sp.y-S.h*.5,on?S.lit*(1+.06*Math.sin(t*6+sp.x)):46,on?.9:.4)}
      for(const p of G.projs){if(p.t<0)continue;if(p.k==='bolt'||p.k==='bomb')Li(p.x,p.y,60,.8);else if(p.k==='meteor')Li(p.x,p.y,170,.85);else if(p.k==='star')Li(p.x,p.y,150,.9);else if(p.k==='oil'||(p.k==='jav'&&p.torch))Li(p.x,p.y,70,.8);else if(p.k==='pellet')Li(p.x,p.y,36,.75);else if(p.k==='needle')Li(p.x,p.y,30,.7);else if(p.k==='boulder'||(p.k==='rain'&&p.fire))Li(p.x,p.y,60,.8)}
      for(const f of G.fx){if(f.k==='fire')Li(f.x,f.y,f.r+60,.8);else if(f.k==='starfield'||f.k==='starglow')Li(f.x,f.y,f.r+50,.8*Math.min(1,f.life));else if(f.k==='flash')Li(f.x,f.y,f.r*3.2,.9*f.life/f.max)}
      for(const e of G.enemies){if(e.dead)continue;if(e.def.sap)Li(e.x,e.y-42,50,.75);else if(e.def.heal||e.def.call)Li(e.x,e.y-44,44,.6);else if(e.def.king)Li(e.x,e.y-60,130,.85)}
      for(const o of G.corpses)Li(o.x,o.y,o.boss?72:34,.5);for(const p of G.plots)if(p.grave&&!p.tower&&p.grave.n>0)Li(p.x,p.y-8,64,.7);
      if(G.cast||G.hover)Li(G.ptr.x,G.ptr.y,120,.5);
      c.drawImage(lc,0,0,nw,nh,VB.x,VB.y,nw*2,nh*2);
      if(th==='vale'&&!REDUCED&&!DEAD)for(let i=0;i<16;i++){const fx_=WX(i*283.7+Math.sin(t*.4+i)*60+t*6),fy=WY(i*227.3+Math.cos(t*.5+i*1.7)*40),a=.5+.5*Math.sin(t*3+i*2);glow(c,fx_,fy,7,'210,255,120',a*.9)}}
    if(r==='storm'){c.fillStyle=th==='vale'?'rgba(24,38,78,.3)':th==='fen'?'rgba(170,190,180,.3)':th==='dunes'?'rgba(196,140,70,.27)':th==='ash'?'rgba(30,22,28,.38)':'rgba(225,238,252,.24)';c.fillRect(VB.x,VB.y,VB.w,VB.h);
      if(th==='vale'&&!G.paused){if(t>this.boltNext||t<this.boltAt){this.boltAt=t;this.boltNext=t+rand(7,14);if(G.mode==='play'||G.mode==='bench')SFX.thunder()}
        const f=1-(t-this.boltAt)*2.4;if(f>0&&!REDUCED){c.fillStyle=`rgba(235,240,255,${f*.4})`;c.fillRect(VB.x,VB.y,VB.w,VB.h)}}}
    if(DEAD){deadSky(c,t,1);if(G.moonA>.01)Night.sky(c,t,G.moonA)}},
  weather(c,t){const L=this.L,st=this.rule==='storm';if(!this.wx.length)return;if(DEAD&&!st){deadWeather(c,t,this.wx);return}
    if(L.theme==='frost'){c.fillStyle='rgba(255,255,255,.88)';const vy=st?150:46,vx=st?300:12;for(const p of this.wx){const y=WY(p.y+t*vy*p.s),x=WX(p.x+Math.sin(t*.8+p.ph)*24+t*vx*p.s);ell(c,x,y,1.2+p.s,1.2+p.s);c.fill()}}
    else if(L.theme==='fen'){if(st){for(let i=0;i<9;i++){const x=WX(i*373+t*(14+i*3)),y=WY(i*297);const g=c.createRadialGradient(x,y,10,x,y,230);g.addColorStop(0,'rgba(215,228,220,.3)');g.addColorStop(1,'rgba(215,228,220,0)');c.fillStyle=g;c.fillRect(x-230,y-120,460,240)}
        c.strokeStyle='rgba(215,232,245,.35)';c.lineWidth=1.2;c.beginPath();for(const p of this.wx){const y=WY(p.y+t*520*p.s),x=WX(p.x-t*90);c.moveTo(x,y);c.lineTo(x-2,y+13)}c.stroke()}
      else for(const p of this.wx){const x=WX(p.x+Math.sin(t*.5+p.ph)*50+t*5),y=WY(p.y+Math.cos(t*.6+p.ph*2)*30);glow(c,x,y,6,'200,255,140',.45+.4*Math.sin(t*3+p.ph))}}
    else if(L.theme==='ash'){if(st){c.fillStyle='rgba(190,185,195,.7)';for(const p of this.wx){const y=WY(p.y+t*70*p.s),x=WX(p.x+Math.sin(t*.7+p.ph)*30+t*26);ell(c,x,y,1.4+p.s,1+p.s*.7);c.fill()}}
      else for(const p of this.wx){const y=WY(-(p.y+t*40*p.s)),x=WX(p.x+Math.sin(t*1.1+p.ph)*26);glow(c,x,y,4+p.s*2,'255,150,50',.5+.4*Math.sin(t*4+p.ph))}}
    else if(L.theme==='vale'&&st){c.strokeStyle='rgba(205,228,255,.5)';c.lineWidth=1.5;c.lineCap='round';c.beginPath();for(const p of this.wx){const y=WY(p.y+t*880*p.s),x=WX(p.x-t*250*p.s);c.moveTo(x,y);c.lineTo(x-6,y+21)}c.stroke();
      c.strokeStyle='rgba(205,228,255,.35)';c.lineWidth=1.2;for(let i=0,n=Math.round(14*VW/W);i<n;i++){const ph=(t*1.6+i*.37)%1,x=WX(i*211.7+((t*1.6+i*.37)|0)*97),y=WY(i*137.3+((t*1.6+i*.37)|0)*61);ell(c,x,y,ph*9,ph*4);c.stroke()}}
    else if(L.theme==='vale'){for(const p of this.wx){const y=WY(p.y+t*14*p.s),x=WX(p.x+t*22*p.s+Math.sin(t+p.ph)*20),a=t*2+p.ph;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=p.s>1?'rgba(255,240,150,.7)':'rgba(215,245,160,.75)';ell(c,0,0,3.4,1.6);c.fill();c.restore()}}
    else{c.lineCap='round';c.lineWidth=st?2.6:1.5;const v=st?520:120;for(const p of this.wx){const x=WX(p.x+t*v*p.s),y=WY(p.y)+Math.sin(t*.6+p.ph)*10;c.strokeStyle=st?'rgba(255,238,200,.5)':'rgba(255,246,215,.3)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+30,y-5,x+(st?120:70)*p.s,y);c.stroke()}}}
};
