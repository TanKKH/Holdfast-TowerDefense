/* ================= the ruins and the works: their pictures =================
   One prefix per group: wR_ the five road towers' ruins (living and dead), wM_ the Mountain Knocks (the Warden's keystone, the clan brazier,
   Gorrath's forge), wS_ the Salt Road (the sluice house, the wreckers' lamp, the Lighthouse's ruin, drawWarship: the King's warship for Signal
   the fleet), wC_ the Last City (the wardens' post, the sellswords' hall, the royal trebuchet, the Free Company's sellsword and crossbowman).
   They fill RUIN_ART[key](c,{t,D}), TOWER_ART / DTOWER_ART[key], TROOP_ART / DTROOP_ART and WK_ANCHOR (0490k-works.js). */

/* ================= the five road towers' ruins, living and dead =================
   RUIN_ART.<key>(c,st), st = {t, D}: each road's golden site starts as the ruin of its own tower, which the player repairs. Drawn at the tower's
   own size with its foot at (0,0) (the game scales it 1.35 like the standing tower; the font is also the ruined Heart of the Mountain at 1.5).
   Still parts are memo pictures (sx5_memo, one or two per ruin, all with the same box so they line up); the live parts are small and cheap:
   a swaying pelt, ripples, trickling sand, sifting snow, a wisp of smoke. */

/* ---------- small tools (wR_) ---------- */
function wR_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}
function wR_f(c,col){c.fillStyle=col;c.fill()}
function wR_s(c,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function wR_bars(c,L,w,col){c.beginPath();for(const b of L){c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3])}c.lineCap='round';wR_s(c,OUT,w+2.6);wR_s(c,col,w)}
function wR_dots(c,L,col){c.beginPath();for(const b of L){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3]||b[2],0,0,TAU)}wR_f(c,col)}
function wR_blobs(c,L,fill,lw){c.beginPath();for(const b of L){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3]||b[2],0,0,TAU)}wR_s(c,OUT,lw||3);wR_f(c,fill)}
function wR_leaf(c,x0,y0,x1,y1,w){const mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;c.moveTo(x0,y0);c.quadraticCurveTo(mx+nx,my+ny,x1,y1);c.quadraticCurveTo(mx-nx,my-ny,x0,y0)}
function wR_skull(c,x,y,s,col,rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s,s);c.beginPath();c.arc(0,-2,6,Math.PI*.78,Math.PI*.22);c.lineTo(3.2,5.4);c.lineTo(-3.2,5.4);c.closePath();fs(c,col||BONE,OUT,1.3/s);
  c.beginPath();c.ellipse(-2.3,-1.3,1.7,2,0,0,TAU);c.moveTo(4,-1.3);c.ellipse(2.3,-1.3,1.7,2,0,0,TAU);c.moveTo(0,1.3);c.lineTo(-.9,3.2);c.lineTo(.9,3.2);c.closePath();wR_f(c,'#1b0b0e');c.restore()}
/* irregular lumps (rubble, cooled lava, clods): [x,y,r,(squash)]; the outline first, then the fill, so only the outside edge shows */
function wR_lumps(c,L,fill,lw,sd){c.beginPath();for(let j=0;j<L.length;j++){const q=L[j],n=7,a0=wR_h(sd+j)*2;for(let i=0;i<n;i++){const a=a0+i/n*TAU,r=q[2]*(.78+.36*wR_h(sd+j*7+i)),x=q[0]+Math.cos(a)*r,y=q[1]+Math.sin(a)*r*(q[3]||.7);if(i)c.lineTo(x,y);else c.moveTo(x,y)}c.closePath()}
  c.lineJoin='round';if(lw)wR_s(c,OUT,lw);wR_f(c,fill)}
/* a beam, post or bone from (x0,y0) to (x1,y1), w thick, its ends snapped jagged by j0 / j1 (0 = sawn square); hi = a light line down its lit side */
function wR_beam(c,x0,y0,x1,y1,w,col,j0,j1,sd,hi,lw){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy*w/2,ny=ux*w/2;
  c.beginPath();c.moveTo(x0+nx,y0+ny);c.lineTo(x1+nx,y1+ny);
  if(j1)for(let i=1;i<5;i++){const f=1-i*.4,d=(i%2?1:-.35)*j1*(.55+.9*wR_h(sd+i));c.lineTo(x1+nx*f+ux*d,y1+ny*f+uy*d)}
  c.lineTo(x1-nx,y1-ny);c.lineTo(x0-nx,y0-ny);
  if(j0)for(let i=1;i<5;i++){const f=-1+i*.4,d=(i%2?1:-.35)*j0*(.55+.9*wR_h(sd+i+9));c.lineTo(x0+nx*f-ux*d,y0+ny*f-uy*d)}
  c.closePath();fs(c,col,OUT,lw||1.3);
  if(hi){c.beginPath();c.moveTo(x0+nx*.42+ux*1.5,y0+ny*.42+uy*1.5);c.lineTo(x1+nx*.42-ux*1.5,y1+ny*.42-uy*1.5);wR_s(c,hi,.9)}}
/* a crystal like tG_crystal, kept only between lo and hi along its length and broken jagged where it is cut: a stump (lo=0) or a fallen top (hi=len) */
function wR_xtal(c,x,y,len,w,rot,C,lo,hi,sd,crack){const sh=len*.8;c.save();c.translate(x,y);c.rotate(rot);c.lineJoin='round';
  const jag=h=>{const P=[];for(let i=0;i<=6;i++){P.push([-w*1.2+i*w*.4,-h+(i%2?1:-1)*Math.min(w*(.08+.2*wR_h(sd+i*3.7+h)),2.6)])}return P};
  const A=lo>0?jag(lo):null,B=hi<len?jag(hi):null;
  c.save();c.beginPath();if(A){c.moveTo(A[0][0],A[0][1]);for(const p of A)c.lineTo(p[0],p[1])}else{c.moveTo(-w*2,3);c.lineTo(w*2,3)}
  if(B){for(let i=B.length-1;i>=0;i--)c.lineTo(B[i][0],B[i][1])}else{c.lineTo(w*2,-len-3);c.lineTo(-w*2,-len-3)}c.closePath();c.clip();
  poly(c,[-w,0,-w*.86,-sh,0,-len,-w*.18,-sh,-w*.24,0]);wR_f(c,C[0]);poly(c,[-w*.24,0,-w*.18,-sh,0,-len,w*.34,-sh,w*.4,0]);wR_f(c,C[1]);poly(c,[w*.4,0,w*.34,-sh,0,-len,w*.86,-sh,w,0]);wR_f(c,C[2]);
  if(crack){c.beginPath();const y0=-(lo+(Math.min(hi,len)-lo)*.15),y1=-(lo+(Math.min(hi,len)-lo)*.85);c.moveTo(-w*.5,y0);c.lineTo(w*.1,lerp(y0,y1,.3));c.lineTo(-w*.25,lerp(y0,y1,.55));c.lineTo(w*.35,y1);c.moveTo(w*.1,lerp(y0,y1,.3));c.lineTo(w*.6,lerp(y0,y1,.4));wR_s(c,C[4]||'rgba(40,60,90,.55)',1);wR_s(c,'rgba(255,255,255,.5)',.5)}
  c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.86,-sh);c.lineTo(0,-len);c.lineTo(w*.86,-sh);c.lineTo(w,0);c.moveTo(-w*.18,-sh);c.lineTo(0,-len);c.lineTo(w*.34,-sh);if(lo<=0){c.moveTo(-w,0);c.lineTo(w,0)}wR_s(c,OUT,1.5);
  c.beginPath();c.moveTo(-w*.62,-len*.12);c.lineTo(-w*.55,-sh*.92);wR_s(c,C[3],1);c.restore();
  /* the broken faces: a rough pale edge along each cut */
  for(const P of[A,B]){if(!P)continue;const s=P===B?1:-1,ww=w*.95;c.save();c.beginPath();c.moveTo(-w*1.02,0);c.lineTo(-w*.86,-sh);c.lineTo(0,-len);c.lineTo(w*.86,-sh);c.lineTo(w*1.02,0);c.lineTo(w*1.02,6);c.lineTo(-w*1.02,6);c.closePath();c.clip();
    c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const p of P)c.lineTo(p[0],p[1]);for(let i=P.length-1;i>=0;i--)c.lineTo(P[i][0]+.6,P[i][1]-s*ww*.32);c.closePath();wR_f(c,C[5]||'#f4f8fb');
    c.beginPath();c.moveTo(P[0][0]+.6,P[0][1]-s*ww*.32);for(const p of P)c.lineTo(p[0]+.6,p[1]-s*ww*.32);wR_s(c,OUT,1.3);c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const p of P)c.lineTo(p[0],p[1]);wR_s(c,'rgba(43,33,48,.6)',.8);c.restore()}
  c.restore()}
/* one hexagonal basalt column (tG_cols' look) from yb up to yt at x, w half wide; brk > 0 snaps its top into a rough broken face */
function wR_col(c,x,yt,w,yb,C,brk,sd){const H=[[x-w,yt],[x-w*.5,yt-2.2],[x+w*.5,yt-2.2],[x+w,yt],[x+w*.5,yt+2.2],[x-w*.5,yt+2.2]];
  if(brk)for(let i=0;i<6;i++)H[i][1]+=(wR_h(sd+i*2.3)-.5)*brk*2-(i===1||i===2?brk*.4:0);
  const M=(a,b,k)=>[(a[0]+b[0])/2+(brk?(wR_h(sd+k)-.5)*w*.3:0),(a[1]+b[1])/2+(brk?(wR_h(sd+k+5)-.5)*brk*1.6:0)];
  const F=[H[0],M(H[0],H[5],1),H[5],M(H[5],H[4],2),H[4],M(H[4],H[3],3),H[3]],Bk=[H[3],M(H[3],H[2],4),H[2],M(H[2],H[1],6),H[1],M(H[1],H[0],7),H[0]];
  const face=(i0,i1,col)=>{c.beginPath();c.moveTo(F[i0][0],yb);for(let i=i0;i<=i1;i++)c.lineTo(F[i][0],F[i][1]);c.lineTo(F[i1][0],yb);c.closePath();wR_f(c,col)};
  face(0,2,C[0]);face(2,4,C[1]);face(4,6,C[2]);
  c.beginPath();c.moveTo(F[0][0],F[0][1]);for(const p of F)c.lineTo(p[0],p[1]);for(const p of Bk)c.lineTo(p[0],p[1]);c.closePath();wR_f(c,brk?C[4]||C[3]:C[3]);
  c.beginPath();c.moveTo(F[0][0],yb);c.lineTo(F[0][0],F[0][1]);for(const p of Bk.slice().reverse())c.lineTo(p[0],p[1]);c.lineTo(F[6][0],yb);c.moveTo(F[0][0],F[0][1]);for(const p of F)c.lineTo(p[0],p[1]);
  c.moveTo(F[2][0],F[2][1]);c.lineTo(F[2][0],yb);c.moveTo(F[4][0],F[4][1]);c.lineTo(F[4][0],yb);c.lineJoin='round';wR_s(c,OUT,1.4)}
function wR_D(st){return st&&st.D!=null?!!st.D:(typeof DEAD!=='undefined'&&!!DEAD)}
function wR_memo(c,key,box,fn){if(typeof sx5_memo==='function')sx5_memo(c,key,box,fn);else{c.save();try{fn(c)}finally{c.restore()}}}
/* a four-point glint */
function wR_glint(c,x,y,a,col){if(a<=.02)return;c.beginPath();c.moveTo(x,y-a);c.lineTo(x+a*.18,y-a*.18);c.lineTo(x+a,y);c.lineTo(x+a*.18,y+a*.18);c.lineTo(x,y+a);c.lineTo(x-a*.18,y+a*.18);c.lineTo(x-a,y);c.lineTo(x-a*.18,y-a*.18);c.closePath();wR_f(c,col)}
/* a thin wisp of smoke rising from (x,y): a wavering line fading as it goes */
function wR_wisp(c,x,y,h,t,rgb,a,lw){for(let k=0;k<2;k++){const u=(t*.2+k*.5)%1,al=a*Math.sin(Math.PI*u);if(al<=.01)continue;const y0=y-u*h*.3,P=[];
  for(let i=0;i<=5;i++)P.push([x+Math.sin(t*1.1-i*1.05+k*2.2)*(.4+i*.85)+i*i*.14,y0-i*h*.13]);
  c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<5;i++)c.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);wR_s(c,`rgba(${rgb},${al.toFixed(3)})`,lw||1.6)}}

/* ======================= the Hunter's hide / the Butcher's blind, collapsed ======================= */
const wR_BOX=[-82,-128,82,36];
function wR_hideStill(c,D){c.lineJoin='round';c.lineCap='round';
  const W1=D?'#3a2a1c':'#906238',W2=D?'#2b1c12':'#5e4126',W3=D?BONE2:'#6e4a26',LT=D?'rgba(255,255,255,.35)':'rgba(255,225,170,.4)';
  /* the ground: leaf litter gone over the fallen blind (old blood soaked in, bones, in the dark) */
  c.fillStyle='rgba(0,0,0,.16)';ell(c,0,1,46,13);c.fill();
  c.fillStyle=D?'rgba(70,8,12,.55)':'rgba(66,92,36,.42)';ell(c,0,0,44,12.5);c.fill();
  if(!D){wR_dots(c,[[-30,6,2.2,1.1],[-20,10,1.8,.9],[6,12,2,1],[30,9,2.2,1],[38,2,1.6,.8],[-40,1,1.8,.9],[14,4,1.6,.8],[-4,13,1.6,.8]],'#b8862a');wR_dots(c,[[-24,9,1.6,.8],[22,11,1.8,.9],[-12,12,1.4,.7],[34,6,1.4,.7]],'#8a4a24')}
  else{wR_dots(c,[[-8,6,15,3.4],[22,9,8,2]],'rgba(84,6,10,.75)');wR_bars(c,[[26,12,33,10],[-28,11,-22,12.4]],1.5,BONE)}
  /* the back stilts: the right stands, the left snapped; the cross brace, one arm whole, one snapped */
  wR_bars(c,[[15,-3,14,-29]],2.8,W2);
  wR_beam(c,-15,-2,-15.4,-16,3.4,W2,0,2.6,11);
  c.beginPath();c.moveTo(-19,-4);c.lineTo(18,-22);wR_s(c,OUT,4.2);wR_s(c,D?'#5a3a2a':'#6e4a26',2);
  wR_beam(c,19,-4,6,-10.4,2.6,D?'#5a3a2a':'#6e4a26',0,1.8,5);
  /* the back-right pole still standing on the floor's high end */
  wR_bars(c,[[16.5,-30,16,-57]],2.2,W2);
  /* the front stilts: the right whole, the left snapped off, its top lying in the litter */
  wR_bars(c,[[21,2,19,-29]],4.4,W3);
  wR_beam(c,-21,2.5,-20.4,-9,4.8,W3,0,2.8,21,LT);
  if(D){wR_dots(c,[[-20.4,-9.6,1.3,.9]],'#8e1b1f');c.beginPath();for(const x of[-22.4,-19.6,19.6,22.4]){c.moveTo(x+2.2,1.6);c.ellipse(x,1.6,2.2,2.2,0,0,TAU)}wR_s(c,OUT,2.4);wR_f(c,BONE)}
  /* the floor: tipped, its low end on the snapped stilts, a plank gone */
  c.save();c.translate(-2,-19);c.rotate(-.43);
  rr(c,-30,-3,59,6,2);fs(c,W1,OUT,1.6);c.beginPath();c.moveTo(-28,0);c.lineTo(28,0);wR_s(c,D?'rgba(0,0,0,.4)':'rgba(40,20,5,.35)',1);
  c.beginPath();for(const x of[-21,-10,13,22]){c.moveTo(x,-2.6);c.lineTo(x,2.6)}wR_s(c,'rgba(40,20,5,.45)',1);
  c.beginPath();c.moveTo(-5,-3.4);c.lineTo(1,-3.4);c.lineTo(0,-.6);c.lineTo(1.4,3.4);c.lineTo(-6,3.4);c.lineTo(-4.4,0);c.closePath();fs(c,D?'#100808':'#24170c',OUT,1.1);
  line(c,-27,-2,27,-2,D?'rgba(255,110,80,.14)':'rgba(255,232,185,.5)',1.2);
  wR_dots(c,[[-25,0,1.8],[8,0,1.8],[25,0,1.8]],D?'#5a3a2a':'#b58a5a');
  if(D){drip(c,-14,2,5,1.2);drip(c,17,2,3,1.1)}
  /* the screen, torn: its left half gone, withies sticking out of the tear (the stitched hide on its bone, in the dark) */
  c.beginPath();c.moveTo(27,-3);c.lineTo(27,-12.5);c.lineTo(3,-12.5);c.lineTo(-.5,-10.6);c.lineTo(2.4,-8.6);c.lineTo(-2.6,-6.6);c.lineTo(.6,-4.6);c.lineTo(-1.4,-3);c.closePath();fs(c,D?'#8a6c5c':'#9a7044',OUT,1.5);
  c.save();c.clip();if(!D){c.beginPath();for(let y=-10.4;y<-3;y+=2.7){c.moveTo(-2,y);for(let x=-2;x<27;x+=4)c.quadraticCurveTo(x+2,y+(((x+2)/4)%2?1.1:-1.1),x+4,y)}wR_s(c,'rgba(70,40,12,.55)',1.1);
    c.beginPath();for(const x of[7,15,23]){c.moveTo(x,-12.5);c.lineTo(x,-3)}wR_s(c,'rgba(60,35,10,.6)',1.6)}
  else{c.beginPath();c.rect(-3,-8,31,5);wR_f(c,'rgba(60,20,20,.3)');c.beginPath();for(const x of[9,20]){for(let y=-11.6;y<-4;y+=2.2){c.moveTo(x-1.3,y);c.lineTo(x+1.3,y+1.3);c.moveTo(x+1.3,y);c.lineTo(x-1.3,y+1.3)}}wR_s(c,'#3a1418',.9)}
  c.restore();
  c.beginPath();c.moveTo(.4,-11);c.lineTo(-6.6,-13.6);c.moveTo(1.4,-8);c.lineTo(-7,-7.4);c.moveTo(-.4,-5);c.lineTo(-6,-2.2);c.moveTo(2,-12.2);c.lineTo(-2,-16.6);wR_s(c,OUT,2.4);wR_s(c,D?BONE2:'#a87a44',1.1);
  if(D){wR_bars(c,[[3,-12.8,27,-12.8]],1.6,BONE2);drip(c,12,-3,4,1.1)}else{wR_blobs(c,[[25.5,-11.6,4.4,3.4],[27,-7,3.2,2.6]],'#5a7a34',2.4)}
  c.restore();
  /* the roof: torn off the poles and slid down to the ground, its far end still caught on the right pole (rags slumped over the bone ridge, in the dark) */
  {const P=[22,-61],Q=[-40,-6],dx=Q[0]-P[0],dy=Q[1]-P[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,at=(s,o)=>[P[0]+ux*s*L+nx*o,P[1]+uy*s*L+ny*o];
    /* bare poles poking out of each end */
    {const L2=[];for(const o of[-3.2,1,5]){const a=at(-.08,o),b=at(1.04,o+1);L2.push([a[0],a[1],b[0],b[1]])}wR_bars(c,L2,2,D?BONE2:W2)}
    const sheet=[at(0,7.5),at(.5,8.4),at(1,7),at(1,-5.5),at(.62,-6.4),at(.56,-3.6),at(.47,-6.2),at(0,-5)];poly(c,[].concat(...sheet));fs(c,D?'#3a3038':'#6b4a2a',OUT,1.6);
    {const a=at(0,-5),b=at(.47,-6.2),d=at(.56,-3.6),e=at(.62,-6.4),f=at(1,-5.5);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.lineTo(f[0],f[1]);const g=at(1,-3.6),h=at(0,-3.2);c.lineTo(g[0],g[1]);c.lineTo(h[0],h[1]);c.closePath();wR_f(c,D?'#1c161c':'#2e2014')}
    /* the torn gap: the poles showing through */
    {const a=at(.38,7),b=at(.5,8),d=at(.52,-2),e=at(.4,-3);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath();wR_f(c,D?'#100a0e':'#24170c');
      const L3=[];for(const o of[-1.4,3.4]){const p=at(.36,o),q=at(.54,o+.5);L3.push([p[0],p[1],q[0],q[1]])}wR_bars(c,L3,1.6,D?BONE2:'#8a6238')}
    if(!D){/* the leafy branches heaped on it, gone thin and brown; a few still green; dead twigs sticking out */
      c.beginPath();for(let i=0;i<9;i++){const s=.05+i*.11;if(s>.34&&s<.5)continue;const p=at(s,5),q=at(s-.05+wR_h(i)*.06,12+wR_h(i*2.2)*4);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];c.moveTo(m[0],m[1]);c.lineTo(m[0]+3,m[1]-2.6)}wR_s(c,OUT,2.4);wR_s(c,'#6b4a2a',1.1);
      const G=[],Y=[],Bn=[],HG=[],HY=[];for(let i=0;i<12;i++){const s=.02+i*.085;if(s>.35&&s<.5)continue;
        for(let j=0;j<3;j++){const ss=s+(j-1)*.028,o=.5+wR_h(i*3.1+j)*7,r=2.8+wR_h(i*1.7+j*2.3)*2.8,p=at(ss,o),k=wR_h(i*5.3+j*1.1);(k<.3?G:k<.66?Y:Bn).push([p[0],p[1],r,r*.72]);if(j!==1)(k<.3?HG:HY).push([p[0]-r*.32,p[1]-r*.34,r*.42,r*.26])}}
      wR_blobs(c,Bn,'#8a5e2a',2.6);wR_blobs(c,Y,'#76763a',2.6);wR_blobs(c,G,'#4f7f36',2.6);wR_dots(c,HY,'#a89a52');wR_dots(c,HG,'#6fa24a');
      wR_dots(c,[at(.25,3).concat([.9,.6]),at(.7,4).concat([.8,.5]),at(.85,2).concat([.9,.6])],'#3d2a18')}
    else{/* black rags, torn into strips at the low edge; the bone ridge snapped */
      c.beginPath();for(let i=0;i<7;i++){const s=.1+i*.12,p=at(s,-5),q=at(s+.03,-11-wR_h(i)*6),r2=at(s+.06,-5.4);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(r2[0],r2[1]);c.closePath()}fs(c,'#2e262e',OUT,1.1);
      c.beginPath();for(let i=0;i<5;i++){const p=at(.08+i*.2,2),q=at(.16+i*.2,5);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])}wR_s(c,'rgba(0,0,0,.45)',1.2);
      const a=at(-.02,8.6),b=at(.4,9.2),d=at(.5,9.6),e=at(.95,9);wR_beam(c,a[0],a[1],b[0],b[1],2.6,BONE2,0,2,4);wR_beam(c,d[0],d[1],e[0],e[1],2.6,BONE2,2,0,8)}
    /* a rope end hanging off the pole top */
    c.beginPath();c.moveTo(22,-60);c.quadraticCurveTo(19,-54,20.4,-48);wR_s(c,OUT,2.2);wR_s(c,D?'#7d7680':'#d9c48a',1)}
  /* the front-right pole, the last thing standing */
  wR_bars(c,[[23,-30,22.4,-64]],2.8,D?BONE2:'#6e4a26');c.beginPath();c.moveTo(22,-60);c.lineTo(24.6,-62);c.lineTo(20.6,-65.4);wR_s(c,OUT,2);
  if(!D)line(c,21.6,-34,21.2,-60,'rgba(255,225,170,.35)',1);
  /* the trophy, still nailed to the last pole but knocked crooked, a tine snapped (the horned ox skull, a horn broken, in the dark) */
  c.save();c.translate(22.4,-66);c.rotate(-.42);
  if(!D){c.beginPath();for(const s of[-1,1]){c.moveTo(s*2.4,-2);c.quadraticCurveTo(s*9,-6,s*11,-16);c.moveTo(s*7,-7);c.lineTo(s*4.6,-13);c.moveTo(s*9.6,-11);c.lineTo(s*14.6,-14.6);if(s<0){c.moveTo(s*10.6,-14);c.lineTo(s*9,-19)}}wR_s(c,OUT,3.6);wR_s(c,'#e9dfc2',1.8);
    c.beginPath();c.moveTo(-6,-5.6);c.quadraticCurveTo(-9.6,-9.4,-10.6,-15);wR_s(c,'rgba(255,255,255,.6)',.8);
    poly(c,[-3.4,-4,3.4,-4,1.6,4.5,-1.6,4.5]);fs(c,'#f3ead2',OUT,1.2);wR_dots(c,[[-1.5,-1,.8,1],[1.5,-1,.8,1]],'#2b2130');wR_dots(c,[[0,-3,.9]],'#4d566b');
    c.beginPath();c.moveTo(11,-16);c.lineTo(12.4,-17.4);c.lineTo(11.2,-18.4);wR_s(c,OUT,1.2)}
  else{c.beginPath();c.moveTo(-3,-3);c.quadraticCurveTo(-12,-4,-13,-12);c.quadraticCurveTo(-12.5,-16,-9,-15);c.moveTo(3,-3);c.quadraticCurveTo(7,-3.4,8.4,-6.4);wR_s(c,OUT,4.2);wR_s(c,BONE2,2.4);
    poly(c,[-4.2,-5,4.2,-5,2,6,-2,6]);fs(c,BONE,OUT,1.2);wR_dots(c,[[-1.8,-1,1.1,1.3],[1.8,-1,1.1,1.3]],'#1b0b0e');c.beginPath();c.moveTo(-1,-5);c.lineTo(.6,-1.6);c.lineTo(-.6,1.4);wR_s(c,'#5a4a3c',.8);wR_dots(c,[[0,-3.6,.9]],'#3a3540')}
  c.restore();
  /* the ladder, slid out at the foot and leaning, a rail broken, rungs gone (ribs for rungs on bone rails, in the dark) */
  {const RL=D?BONE2:'#8a5e32',RG=D?BONE:'#a87444';
    wR_beam(c,36,9,29,-4,2.4,RL,0,1.8,31);wR_beam(c,27,-8,22,-19,2.4,RL,1.6,0,37);wR_beam(c,43,6,27,-22,2.4,RL,0,0,41);
    c.beginPath();for(const u of[.18,.62,.84]){c.moveTo(lerp(36,22,u),lerp(9,-19,u));c.lineTo(lerp(43,27,u),lerp(6,-22,u))}wR_s(c,OUT,2.8);wR_s(c,RG,1.4);
    c.beginPath();c.moveTo(39.6,-2);c.lineTo(35,4.6);wR_s(c,OUT,2.8);wR_s(c,RG,1.4)}
  /* the crossbow, fallen: the stock in the litter, one steel arm bent, the other snapped off, the string slack (bone and gut in the dark) */
  c.save();c.translate(-8,9);c.rotate(-.12);
  c.beginPath();c.moveTo(-13,-1.1);c.lineTo(10,-2);c.lineTo(11,1.5);c.lineTo(-5,2);c.quadraticCurveTo(-9.5,2.4,-13.5,4.6);c.closePath();fs(c,D?BONE2:'#5e381a',OUT,1.2);
  line(c,-10.6,-.3,7.6,-1.2,D?'rgba(255,255,255,.35)':'rgba(255,215,160,.4)',.9);
  c.beginPath();c.moveTo(11,-1.4);c.quadraticCurveTo(10.4,-5.4,4.6,-7.4);wR_s(c,OUT,4);wR_s(c,D?BONE:'#b6bcc6',2.2);
  c.beginPath();c.moveTo(11,1.4);c.lineTo(10.8,3.6);wR_s(c,OUT,4);wR_s(c,D?BONE:'#b6bcc6',2.2);
  c.beginPath();c.moveTo(4.6,-7.4);c.quadraticCurveTo(2,-1,-4,3.6);c.quadraticCurveTo(-8,6,-12,5);wR_s(c,D?'#c2545a':'#e8e0cc',1);
  rr(c,8.8,-2.6,4.4,5.2,1.1);fs(c,D?'#3a3540':'#4d566b',OUT,1);c.restore();
  wR_beam(c,6,14,13.5,11.4,2.2,D?BONE:'#b6bcc6',2,0,51);
  /* spent bolts in the litter, one snapped */
  {c.beginPath();c.moveTo(-26,13);c.lineTo(-15,14.6);c.moveTo(-31,4);c.lineTo(-24,1);wR_s(c,OUT,2.6);wR_s(c,D?BONE:'#7a4a22',1.2);c.beginPath();for(const q of[[-26,13,-1],[-31,4,1]]){c.moveTo(q[0],q[1]);c.lineTo(q[0]-1.8,q[1]-2*q[2]);c.lineTo(q[0]+.6,q[1]-.4*q[2])}wR_f(c,D?'#9c0f14':'#e2683a')}
  /* the basket of spare bolts tipped out, the bolts spilt; the snapped tine lying in the litter (a bucket of bones and the broken horn, in the dark) */
  c.save();c.translate(13,10);c.rotate(1.9);
  c.beginPath();c.moveTo(-4.4,0);c.lineTo(-5.4,-11);c.lineTo(5.4,-11);c.lineTo(4.4,0);c.closePath();fs(c,D?'#3a2a1c':'#9a6a38',OUT,1.3);
  c.beginPath();c.moveTo(-4.8,-4);c.lineTo(4.8,-4);c.moveTo(-5.1,-7.6);c.lineTo(5.1,-7.6);wR_s(c,D?'#1c120c':'#6b4422',1.1);ell(c,0,-11,5.4,1.8);fs(c,D?'#120a0c':'#3a2818',OUT,1.1);c.restore();
  if(!D){const BL=[[22,13,30,14.6],[21,15,27,18.6],[23,11.6,31,10.4]];c.beginPath();for(const q of BL){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}wR_s(c,OUT,2.4);wR_s(c,'#9a6a38',1.1);
    c.beginPath();for(const q of BL){const dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;c.moveTo(q[2]+ux*3,q[3]+uy*3);c.lineTo(q[2]-uy*1.4,q[3]+ux*1.4);c.lineTo(q[2]+uy*1.4,q[3]-ux*1.4);c.closePath()}fs(c,'#dfe5ee',OUT,.8);
    c.beginPath();for(const q of BL){const dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;c.moveTo(q[0]+ux*2.4,q[1]+uy*2.4);c.lineTo(q[0]-uy*1.6,q[1]+ux*1.6);c.lineTo(q[0]+uy*1.6,q[1]-ux*1.6);c.closePath()}wR_f(c,'#e2683a');
    c.beginPath();c.moveTo(31,13);c.quadraticCurveTo(34,9,37,10);c.moveTo(34.4,10.6);c.lineTo(35,7.4);wR_s(c,OUT,3.2);wR_s(c,'#e9dfc2',1.5)}
  else{wR_bars(c,[[22,13,30,15],[21,15,27,18.6]],1.5,BONE);wR_skull(c,29,10,.5,BONE2,-.4);c.beginPath();c.moveTo(31,13);c.quadraticCurveTo(36,12,37,8);wR_s(c,OUT,3.8);wR_s(c,BONE2,2)}
  /* moss and ferns taking it back; toadstools (in the dark: the chopping block overturned, its cleaver in the ground, the red lantern smashed) */
  if(!D){wR_blobs(c,[[-26,-7.6,3.4,2],[-19,-10.6,2.6,1.7],[-20.4,-9.2,2.4,1.5],[-15.2,-15.8,2,1.3],[18.6,1.6,2.6,1.6],[-38,6.4,3,1.8]],'#5f8f3e',2.2);wR_dots(c,[[-26.6,-8.4,1.5,.8],[-19.6,-11.2,1.1,.6],[-38.4,5.6,1.3,.7]],'#8fc35a');
    c.beginPath();for(const q of[[-30,9,-40,-1],[-30,9,-35,-6],[-30,9,-27,-6],[-30,9,-21,1],[33,3,41,-6],[33,3,35,-11],[33,3,27,-9],[3,10,-1,1],[3,10,8,2]])wR_leaf(c,q[0],q[1],q[2],q[3],2.8);fs(c,'#4f8a3c',OUT,1.2);
    c.beginPath();for(const q of[[-30,9,-38,0],[-30,9,-33,-4],[-30,9,-27,-4],[33,3,39,-5],[33,3,34,-9],[3,10,0,3]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}wR_s(c,'#7fbf5a',.9);
    c.beginPath();c.rect(-13.6,1,1.6,4);c.rect(-9.2,2.2,1.4,3.4);wR_f(c,'#efe6cf');c.beginPath();c.moveTo(-16,1.4);c.quadraticCurveTo(-12.8,-4,-9.6,1.4);c.closePath();c.moveTo(-11.2,2.6);c.quadraticCurveTo(-8.5,-1.8,-5.8,2.6);c.closePath();fs(c,'#c8443a',OUT,1);wR_dots(c,[[-13.6,-1,.6],[-11.6,-.4,.5],[-8.8,.6,.5]],'#fff');
    c.beginPath();for(const q of[[-23,-12.4],[-25.6,-10.4]]){c.moveTo(q[0]-2,q[1]);c.quadraticCurveTo(q[0],q[1]-2.6,q[0]+2,q[1]);c.closePath()}fs(c,'#b8864a',OUT,.9)}
  else{/* the butcher's block knocked over on its side, its cut face to us, scored and black with old blood */
    c.beginPath();c.moveTo(-46,-5);c.lineTo(-34,-6.4);c.lineTo(-34,5.4);c.lineTo(-46,6);c.closePath();fs(c,W2,OUT,1.4);line(c,-45,-3,-36,-4,'rgba(255,255,255,.12)',1);
    ell(c,-34,-.5,4,5.9);fs(c,'#6a4a3a',OUT,1.3);c.beginPath();c.ellipse(-34,-.5,2.4,3.6,0,0,TAU);c.moveTo(-34,-.5);c.lineTo(-33.4,-.2);wR_s(c,'#3a2420',.8);c.beginPath();c.moveTo(-36,-4);c.lineTo(-32.4,1);c.moveTo(-35.6,2);c.lineTo(-32.6,-2.6);wR_s(c,'#1c0c0c',.9);wR_dots(c,[[-33,1.6,1.6,2.2]],'rgba(70,6,10,.85)');
    c.save();c.translate(-27,9);c.rotate(.5);poly(c,[-4.6,0,4,0,4.6,-6,-4.6,-7]);fs(c,'#6d727c',OUT,1.1);line(c,0,-6.4,1,-13,OUT,3);line(c,0,-6.4,1,-13,'#3a2a1c',1.6);c.restore();
    c.save();c.translate(7,13);c.rotate(-.5);rr(c,-3,-4,6,8,1.4);fs(c,'#1c1820',OUT,1.1);rr(c,-1.6,-2,3.2,4,1);wR_f(c,'#5a1a1c');c.restore();
    c.beginPath();for(const q of[[12,15,13.6,12],[2,16,3,13.4]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.lineTo(q[0]+2.6,q[1]-.6);c.closePath()}fs(c,'#7a1418',OUT,.8);
    c.beginPath();c.moveTo(-22,14);c.quadraticCurveTo(-27,12,-23,7.4);c.quadraticCurveTo(-18,8,-17,11.6);c.closePath();fs(c,MEAT2,OUT,1.1);wR_dots(c,[[-21.4,11,1.4,.8]],'#e8d0b8');drip(c,-19,12.6,1.4,1)}}
/* what lives: the pelt (a hook and its meat) swaying on the pole, a moth (flies), a leaf falling now and then */
function wR_hideLive(c,D,t){
  const sw=Math.sin(t*1.15)*.07+Math.sin(t*2.6)*.02;c.save();c.translate(24.2,-49);c.rotate(sw);
  if(!D){/* a deer's hide on a thong, creaking round on its peg */
    line(c,0,0,0,3.4,'#d9c48a',1.1);c.beginPath();c.moveTo(-3,3);c.lineTo(-8.4,1.6);c.lineTo(-9,3.4);c.lineTo(-6,5.4);c.quadraticCurveTo(-6.6,11,-5,16);c.lineTo(-8.6,20.6);c.lineTo(-7,22);c.lineTo(-3.4,19.6);c.quadraticCurveTo(-1.6,22.6,-.8,24);c.lineTo(0,28.4);c.lineTo(.9,24);
    c.quadraticCurveTo(1.8,22.6,3.6,19.6);c.lineTo(7.2,22);c.lineTo(8.8,20.6);c.lineTo(5.2,16);c.quadraticCurveTo(6.8,11,6.2,5.4);c.lineTo(9.2,3.4);c.lineTo(8.6,1.6);c.lineTo(3,3);c.closePath();fs(c,'#a8723c',OUT,1.3);
    c.beginPath();c.moveTo(-3.4,5);c.quadraticCurveTo(-4.4,12,-2.6,19);c.lineTo(2.8,19);c.quadraticCurveTo(4.6,12,3.6,5);c.closePath();wR_f(c,'#c9945a');
    c.beginPath();c.moveTo(0,4.4);c.quadraticCurveTo(-.6,14,.2,24);wR_s(c,'#6b4426',1.8);
    c.beginPath();for(const q of[[-4.6,8],[-4.8,12.4],[-3.8,16.4],[4.8,8],[5,12.4],[4,16.4]]){c.moveTo(q[0],q[1]);c.lineTo(q[0]+(q[0]<0?1.4:-1.4),q[1]+1.2)}wR_s(c,'rgba(90,55,25,.6)',.8);wR_dots(c,[[-2,9,.8],[2.2,11.6,.8],[-1.6,15,.7],[1.8,7,.6]],'#f2e6c8')}
  else{line(c,0,0,0,7,'#7d7680',1.3);c.beginPath();c.moveTo(0,7);c.quadraticCurveTo(3,9.6,0,12);c.quadraticCurveTo(-2.4,12,-2,10);wR_s(c,OUT,2.2);wR_s(c,'#8a8f9a',1.2);
    c.beginPath();c.moveTo(-1,11);c.quadraticCurveTo(-5,14,-4,20);c.quadraticCurveTo(-1,24,3,21);c.quadraticCurveTo(4,15,1,11);c.closePath();fs(c,'#7a2a26',OUT,1.2);wR_dots(c,[[-1.4,16,1.6,1]],'#c9a48a');drip(c,0,22,2+Math.abs(Math.sin(t*.7))*2,1)}
  c.restore();
  if(!D){/* a moth about the slumped roof */
    const mx=-6+Math.sin(t*.62)*17+Math.sin(t*1.9)*4,my=-40+Math.sin(t*1.27)*7+Math.cos(t*2.3)*2,fl=Math.abs(Math.sin(t*21));
    c.beginPath();c.ellipse(mx-1.3,my-.4,2.1,1.1+fl*.9,-.5,0,TAU);c.moveTo(mx+3.4,my-.4);c.ellipse(mx+1.3,my-.4,2.1,1.1+fl*.9,.5,0,TAU);fs(c,'#efe6cf','rgba(43,33,48,.8)',.7);wR_dots(c,[[mx,my,.8,1.5]],'#5a4a3a');
    /* a leaf falling off the roof now and then */
    const u=(t/7)%1;if(u<.55){const v=u/.55,x=6-v*24+Math.sin(v*9)*4,y=-52+v*56,a=Math.sin(v*8)*1.1,al=Math.min(1,(1-v)*4);c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(a);c.beginPath();wR_leaf(c,-2.6,0,2.6,0,1.4);fs(c,'#c08a2e',OUT,.8);c.restore()}}
  else{/* flies at the meat on the ground */
    c.beginPath();for(let i=0;i<4;i++){const g=t*(3.1+i*.6)+i*1.7,x=-21+Math.cos(g)*(4+i)+Math.sin(t*1.3+i)*2,y=5+Math.sin(g*1.3)*3-i;c.moveTo(x+.8,y);c.ellipse(x,y,.8,.8,0,0,TAU)}wR_f(c,'#0e0608')}}
RUIN_ART.hide=function(c,st){st=st||{};const D=wR_D(st),t=Math.max(0,+st.t||0);c.save();try{wR_memo(c,'wR_hide'+(D?'D':''),wR_BOX,c=>wR_hideStill(c,D));wR_hideLive(c,D,t)}finally{c.restore()}};

/* ======================= the Mire lantern / the Corpse lantern, fallen in the bog ======================= */
function wR_lanternPool(c,D){c.lineJoin='round';c.lineCap='round';
  c.fillStyle='rgba(0,0,0,.14)';ell(c,0,1.5,39,13);c.fill();
  ell(c,0,0,36,12);fs(c,D?'#2e242a':'#4a4030',OUT,1.7);ell(c,0,-.6,30.5,9);wR_f(c,D?'#3a1016':'#24342a');
  c.beginPath();c.ellipse(-2,-3,25,4.8,0,Math.PI*1.05,Math.PI*1.95);wR_s(c,D?'rgba(0,0,0,.35)':'rgba(10,25,20,.45)',2);
  /* scum on the still water (bile and clots in the dark) */
  if(!D){wR_dots(c,[[-19,-3,7,1.9],[13,4,7.4,1.9],[23,-2.6,4.4,1.3],[-4,6,5,1.3],[5,-5.4,3.4,1]],'rgba(132,152,64,.6)');wR_dots(c,[[-21,-3.4,.8],[-17,-2,.7],[10,4,.8],[15,3.4,.7],[-5,6,.7],[22,-2.4,.6],[-14,-4,.6],[16,5,.6]],'#b8d46a')}
  else{wR_dots(c,[[-18,-3,7,1.8],[14,4,7,1.7],[2,6,4,1.1]],'rgba(130,170,60,.4)');wR_dots(c,[[-8,3,2.4,1],[20,1,1.8,.8]],'#5a0c10')}}
function wR_lanternStill(c,D){c.lineJoin='round';c.lineCap='round';
  if(!D){/* reeds and bulrushes, some broken over; lily pads, one torn */
    c.beginPath();for(const r of[[-31,0,-34,-22],[-25,0,-22,-19],[-34,-1,-39,-15],[27,0,29,-21],[24,1,22,-14]]){c.moveTo(r[0],r[1]);c.quadraticCurveTo(r[2],(r[1]+r[3])/2,r[2],r[3])}
    c.moveTo(-28,1);c.lineTo(-28.6,-14);c.lineTo(-20,-19);c.moveTo(31,-1);c.lineTo(33,-11);c.lineTo(40,-8);wR_s(c,OUT,3);wR_s(c,'#8aa04e',1.6);
    c.beginPath();for(const r of[[-34,-22],[29,-21]]){c.moveTo(r[0]+1.7,r[1]+4.2);c.ellipse(r[0],r[1]+4.2,1.7,3.8,0,0,TAU)}c.moveTo(-17.4,-18.4);c.ellipse(-19,-18,1.7,3.6,1.2,0,TAU);fs(c,'#6b4226',OUT,1);
    c.beginPath();c.moveTo(13,-3);c.ellipse(13,-3,7.4,2.7,0,.35,TAU-.1);c.closePath();c.moveTo(22,4);c.ellipse(22,4,3.6,1.3,0,1,1+TAU-.5);c.closePath();c.moveTo(-1,5.4);c.lineTo(-6,6.6);c.quadraticCurveTo(-10,5,-8,3.6);c.lineTo(-4,4.6);c.closePath();fs(c,'#6a8a40',OUT,1.1);
    c.beginPath();c.moveTo(9,-2.6);c.lineTo(17,-3.6);wR_s(c,'rgba(255,255,255,.22)',.9);wR_dots(c,[[15,-3.2,1.6,.8]],'#a8843a');
    /* the standing stone, tipped, its rune gone dark under the moss */
    c.save();c.translate(28,1);c.rotate(.24);poly(c,[-6,1,-6.4,-13,-3.6,-19,1,-21,2.4,-17,4.6,-16.6,6,0]);fs(c,'#7a877c',OUT,1.6);poly(c,[1.6,-18.4,2.4,-17,4.6,-16.6,6,0,1.4,0]);wR_f(c,'rgba(0,0,0,.22)');line(c,-5,-1,-5.2,-12.4,'rgba(255,255,255,.22)',1.1);
    c.beginPath();c.moveTo(-1,-13);c.quadraticCurveTo(2,-11,-.4,-8);c.quadraticCurveTo(-3,-6,-2,-3);c.moveTo(-3.4,-10);c.lineTo(1.6,-10);wR_s(c,'rgba(20,30,25,.55)',1.3);
    wR_blobs(c,[[-5,-3,2.2,3.6],[4.6,-6,1.4,2.6],[-3.4,-17.6,2,1.1]],'#5f8a40',2);wR_dots(c,[[-5.4,-4.4,1,1.6]],'#8fc35a');c.beginPath();c.moveTo(1,-21);c.lineTo(.4,-16);c.lineTo(2,-12.6);wR_s(c,'rgba(20,30,25,.5)',.9);c.restore()}
  else{/* bones afloat, a snuffed skull-candle, sticks */
    wR_skull(c,21,-3,.66,BONE2);c.beginPath();c.rect(19.6,-11.4,2.8,4.4);fs(c,'#d8d0b0',OUT,.9);line(c,21,-11.4,21,-13,OUT,1);
    c.beginPath();c.moveTo(-20,1);c.quadraticCurveTo(-16,-3,-12,1);c.moveTo(-18,2.6);c.quadraticCurveTo(-14,-1.4,-10,2.6);c.moveTo(4,6);c.quadraticCurveTo(8,3,12,6);wR_s(c,OUT,2.6);wR_s(c,BONE,1.2);
    c.beginPath();c.moveTo(29,-1);c.lineTo(33,-14);c.moveTo(26,0);c.lineTo(24,-10);wR_s(c,OUT,2.6);wR_s(c,'#4a3a34',1.2)}
  /* the post: snapped; the stump stands, the crook lies across the pool into the water (the gibbet's post and arm, in the dark) */
  const bark=D?'#4a3a36':'#5a4630',bark2=D?'#2e2226':'#3a2b1b';
  if(!D){c.beginPath();c.moveTo(5,-2);c.quadraticCurveTo(-4,0,-10,3.4);c.moveTo(9,-2);c.quadraticCurveTo(16,0,21,3);c.moveTo(7,-2);c.quadraticCurveTo(11,1,9,5);wR_s(c,OUT,5.6);wR_s(c,bark,3.2)}
  if(!D){/* the bog-oak post still stands most of its height, bound with its two iron bands (rusting), snapped off jagged just above the upper one */
    c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-3,-18,6,-34,2.4,-47);c.lineTo(4.4,-52.4);c.lineTo(6,-48);c.lineTo(8.4,-54.6);c.lineTo(9.8,-49);c.lineTo(12,-51.6);c.lineTo(11.4,-46.4);c.bezierCurveTo(14,-34,7,-18,13,0);c.closePath();fs(c,bark,OUT,1.9);
    c.beginPath();c.moveTo(7.6,0);c.bezierCurveTo(5,-18,11.5,-34,8.6,-47.6);c.lineTo(9.8,-49);c.lineTo(12,-51.6);c.lineTo(11.4,-46.4);c.bezierCurveTo(14,-34,7,-18,13,0);c.closePath();wR_f(c,'rgba(0,0,0,.25)');
    c.beginPath();c.moveTo(2.4,-47);c.lineTo(4.4,-52.4);c.lineTo(6,-48);c.lineTo(8.4,-54.6);c.lineTo(9.8,-49);c.lineTo(12,-51.6);c.lineTo(11.4,-46.4);c.lineTo(9.4,-48.4);c.lineTo(7,-46.2);c.lineTo(4.6,-48.8);c.closePath();fs(c,'#a8875a',OUT,1);
    c.beginPath();c.moveTo(3.6,-4);c.bezierCurveTo(1.6,-16,7,-30,4.4,-44);c.moveTo(7,-10);c.bezierCurveTo(6,-20,9,-28,7.6,-38);wR_s(c,bark2,1.1);line(c,1.6,-6,2.6,-42,'rgba(255,235,200,.22)',1.4);ell(c,5.6,-29,1.7,2.5);wR_f(c,bark2);
    c.beginPath();c.rect(-.6,-23,13,3.8);c.rect(1,-45.2,11,3.6);fs(c,'#4d566b',OUT,1.1);wR_dots(c,[[2,-21.1,.6],[9.6,-21.1,.6],[3.4,-43.4,.6],[9.6,-43.4,.6]],'#c5ccd8');wR_dots(c,[[5.4,-20.4,1.3,.6],[7.6,-42.6,1.1,.5]],'#a8603a');
    c.beginPath();for(const m of[[1,-19,6],[5,-19,8],[9,-19,5],[2.6,-41.6,5],[10.4,-41.6,7]]){wR_leaf(c,m[0]-.8,m[1],m[0],m[1]+m[2],1.4)}fs(c,'#6f9a4a',OUT,.9)}
  else{wR_beam(c,8.6,2,8.2,-34,5.2,bark,0,3,61,'rgba(255,255,255,.12)');c.beginPath();for(let i=0;i<3;i++){const y=-22-i*3.2;c.moveTo(4.6,y);c.quadraticCurveTo(9,y+2.6,12.4,y-1)}wR_s(c,OUT,2.8);wR_s(c,'#7d7680',1.4);
    c.beginPath();c.moveTo(11.6,-17);c.quadraticCurveTo(14,-10,12,-4);wR_s(c,OUT,2.6);wR_s(c,'#7d7680',1.2)}
  /* the crook: the post's curled top, snapped and fallen at the back of the pool, its arm curling up out of the bog over the lamp
     (the standing tower's own shapes, laid over) */
  if(!D){const T=[-.5,-5.5],A=1.3,ca=Math.cos(A),sa=Math.sin(A),W=(x,y)=>[T[0]-(x*ca-y*sa),T[1]+(x*sa+y*ca)];
    c.save();c.translate(T[0],T[1]);c.scale(-1,1);c.rotate(A);
    c.beginPath();c.moveTo(-5,-2);c.bezierCurveTo(-7,-10,-4,-16,-1,-20);c.lineTo(5.5,-19);c.bezierCurveTo(3.5,-12,2,-6,4,0);c.lineTo(2.6,2.2);c.lineTo(1,-.6);c.lineTo(-1.2,2.4);c.lineTo(-3,-.6);c.closePath();fs(c,bark,OUT,1.8);
    c.beginPath();c.moveTo(1,-20);c.lineTo(5.5,-19);c.bezierCurveTo(3.5,-12,2,-6,4,0);c.lineTo(1.4,0);c.bezierCurveTo(0,-6,1.6,-12,1,-20);c.closePath();wR_f(c,'rgba(0,0,0,.25)');
    c.beginPath();c.moveTo(4,0);c.lineTo(2.6,2.2);c.lineTo(1,-.6);c.lineTo(-1.2,2.4);c.lineTo(-3,-.6);c.lineTo(-5,-2);c.lineTo(-3.4,-3.6);c.lineTo(-1,-1.8);c.lineTo(1.4,-3.4);c.closePath();fs(c,'#a8875a',OUT,1);
    c.beginPath();c.moveTo(0,-18);c.quadraticCurveTo(-6,-30,-14,-27);c.quadraticCurveTo(-21,-24,-22,-16);c.moveTo(3,-19);c.quadraticCurveTo(7,-23,10,-30);wR_s(c,OUT,7.6);wR_s(c,bark,5);
    c.beginPath();c.moveTo(-3.4,-26.4);c.quadraticCurveTo(-8,-29,-13,-26.6);wR_s(c,'rgba(255,235,200,.28)',1.3);
    c.beginPath();c.moveTo(-1.6,-5);c.bezierCurveTo(-3,-10,-1,-14,0,-17);wR_s(c,bark2,1);c.restore();
    /* the water closing over its foot and the end of the arm; moss hanging off the arm; the lamp's chain still on the arm's tip */
    const p0=W(-4.45,-24.56),p1=W(-10.1,-27.56),p2=W(-18.64,-23.8);
    for(const q of[W(0,-3),W(2.4,-18)]){ell(c,q[0],q[1]+1,5.6,1.8);wR_f(c,'#24342a');c.beginPath();c.ellipse(q[0],q[1]+.8,7,2.3,0,0,TAU);wR_s(c,'rgba(210,240,200,.35)',1)}
    c.beginPath();for(const m of[[p0[0]+1.6,p0[1],5],[p1[0]+1.4,p1[1]+1,7],[p2[0],p2[1]+1.6,6],[p2[0]+4.4,p2[1]+.6,4]]){wR_leaf(c,m[0]-.8,m[1],m[0],m[1]+m[2],1.4);wR_leaf(c,m[0]+.8,m[1],m[0]+1.4,m[1]+m[2]*.6,1)}fs(c,'#6f9a4a',OUT,.9);
    const tp=W(-22,-16.4);c.beginPath();c.ellipse(tp[0],tp[1]+2.2,1.2,2,0,0,TAU);wR_s(c,OUT,1.5)}
  {const B=[1,-29],E=[-23,-7];
    if(D){wR_beam(c,B[0],B[1],E[0],E[1],6.4,bark,3,0,73,'rgba(255,255,255,.1)',1.6);wR_beam(c,14,8.6,32,4.4,3.6,bark2,2.4,0,77,'rgba(255,255,255,.08)')
    /* where it goes under: dark water closing over it, a ring */
    ell(c,E[0]-1,E[1]+.6,6.6,2.2);wR_f(c,D?'#3a1016':'#24342a');c.beginPath();c.ellipse(E[0]-1,E[1]+.4,8,2.6,0,0,TAU);wR_s(c,D?'rgba(255,140,120,.25)':'rgba(210,240,200,.35)',1);
    /* the crook's hook rising out of the water beyond it */
    c.beginPath();c.moveTo(-31,-3);c.quadraticCurveTo(-34.6,-10,-31,-16);wR_s(c,OUT,7);wR_s(c,bark,4.4);c.beginPath();c.moveTo(-32.6,-5);c.quadraticCurveTo(-34.4,-10,-32,-14.4);wR_s(c,'rgba(255,235,200,.2)',1);
    ell(c,-31,-2.6,4.6,1.5);wR_f(c,D?'#3a1016':'#24342a');c.beginPath();c.ellipse(-31,-2.8,5.8,1.9,0,0,TAU);wR_s(c,D?'rgba(255,140,120,.22)':'rgba(210,240,200,.32)',1)}}}
/* the lamp, fallen into the pool and half sunk, leaning: drawn upright in its own frame (as the standing lamp), turned and cut at the water */
/* where it lies: [x, y at the water, lean]; the cage (dead) leans left off its arm, the lamp (living) leans back under the crook's tip */
const wR_LP=[-17,6.5,.3],wR_LPD=[-12,8,-.42];
function wR_lampP(D){return D?wR_LPD:wR_LP}
function wR_lampT(c,D){const P=wR_lampP(D);c.translate(P[0],P[1]);c.rotate(P[2]);c.scale(1.2,1.2);c.translate(0,-30)}
/* a point of the lamp's own drawing (its frame before the turn) where it lies now */
function wR_lampW(D,x,y){const P=wR_lampP(D),a=P[2],X=x*1.2,Y=(y-30)*1.2;return[P[0]+X*Math.cos(a)-Y*Math.sin(a),P[1]+X*Math.sin(a)+Y*Math.cos(a)]}
function wR_lamp(c,D){c.lineJoin='round';const P=wR_lampP(D),X=P[0],Y=P[1];
  c.save();c.beginPath();c.rect(X-40,-70,80,70+Y);c.clip();wR_lampT(c,D);
  if(!D){const y0=8;
    c.beginPath();c.moveTo(1.3,2);c.ellipse(0,2,1.3,2,0,0,TAU);c.moveTo(1.3,5.6);c.ellipse(0,5.6,1.3,2,0,0,TAU);wR_s(c,OUT,1.5);
    poly(c,[-11,y0+8,11,y0+8,3.4,y0,-3.4,y0]);fs(c,'#5f6e56',OUT,1.6);poly(c,[2,y0+8,11,y0+8,3.4,y0,1,y0]);wR_f(c,'rgba(0,0,0,.28)');line(c,-7.8,y0+6.8,-2.2,y0+1.4,'rgba(255,255,255,.4)',1.2);wR_dots(c,[[-4,y0+5,1.4,.9],[5,y0+6,1.2,.8]],'#8a5a36');
    rr(c,-11.6,y0+7,23.2,2.6,1);fs(c,'#c49a4a',OUT,1);line(c,-10,y0+7.7,9,y0+7.7,'rgba(255,240,190,.6)',.8);wR_dots(c,[[6,y0+8.3,1.6,.8],[-8,y0+8.4,1,.6]],'#5aa08a');
    rr(c,-8,y0+9.6,16,17,2);wR_f(c,'#3d6450');
    c.beginPath();c.moveTo(-8,y0+9.6);c.lineTo(-4,y0+9.6);c.lineTo(-4,y0+26.6);c.lineTo(-8,y0+26.6);c.closePath();wR_f(c,'rgba(190,230,200,.3)');
    poly(c,[4,y0+15,8,y0+13,8,y0+22,4,y0+21]);wR_f(c,'#0a100c');
    c.beginPath();c.moveTo(-7.4,y0+11);c.lineTo(-5,y0+14);c.lineTo(-6.6,y0+17);c.moveTo(-5,y0+14);c.lineTo(-2,y0+13.4);c.moveTo(4,y0+15);c.lineTo(1,y0+13);c.moveTo(4,y0+21);c.lineTo(1.6,y0+24);c.moveTo(4,y0+18);c.lineTo(1,y0+19);wR_s(c,'rgba(225,245,230,.75)',.8);
    c.beginPath();for(const x of[-4,4]){c.moveTo(x,y0+9.6);c.lineTo(x,y0+26.6)}wR_s(c,'#2a3326',1.5);rr(c,-8,y0+9.6,16,17,2);wR_s(c,OUT,1.8);
    c.beginPath();c.moveTo(-6.4,y0+11.4);c.lineTo(-6.4,y0+15);wR_s(c,'rgba(220,240,225,.6)',1.1);
    rr(c,-9.6,y0+26,19.2,3.6,1.2);fs(c,'#c49a4a',OUT,1.3);wR_dots(c,[[-5,y0+27.6,1.2,.8]],'#5aa08a');
    c.beginPath();c.moveTo(0,y0);c.quadraticCurveTo(2.6,y0-3,0,y0-4.6);wR_s(c,OUT,1.6)}
  else{line(c,0,0,0,5,'#7d7680',1.6);
    c.beginPath();c.moveTo(-6,14);c.quadraticCurveTo(-7.6,25,-5,35);c.lineTo(-2.4,46);c.lineTo(2.4,46);c.lineTo(5,35);c.quadraticCurveTo(7.6,25,6,14);c.closePath();fs(c,'#4a5440',OUT,1.3);
    c.beginPath();for(let i=0;i<3;i++){const y=19+i*3.2;c.moveTo(-5,y+1);c.quadraticCurveTo(0,y-1.8,5,y+1)}wR_s(c,BONE,1.4);
    ell(c,0,9,5.2,5.6);fs(c,BONE2,OUT,1.3);c.beginPath();c.ellipse(-1.9,8.4,1.4,1.6,0,0,TAU);c.moveTo(3.3,8.4);c.ellipse(1.9,8.4,1.4,1.6,0,0,TAU);wR_f(c,'#120a0e');line(c,-1.8,12.2,1.8,12.2,'#1b0b0e',1.1);
    c.beginPath();c.moveTo(0,2.6);c.lineTo(0,48);c.moveTo(-5.8,4.6);c.quadraticCurveTo(-9.4,14,-8.4,25);c.quadraticCurveTo(-7.6,37,-3.8,48);c.moveTo(5.8,4.6);c.quadraticCurveTo(9.4,14,8.4,25);c.quadraticCurveTo(7.6,37,3.8,48);
    for(const q of[[6,5.8],[15.5,9],[28,8.4],[39,5.8]]){c.moveTo(-q[1],q[0]);c.quadraticCurveTo(0,q[0]+2.6,q[1],q[0])}c.moveTo(-3.8,48);c.lineTo(3.8,48);c.moveTo(-5.8,4.6);c.quadraticCurveTo(0,-2.2,5.8,4.6);wR_s(c,OUT,2.2);wR_s(c,'#6d6670',1);
    c.beginPath();c.moveTo(8.4,25);c.lineTo(13,23);c.moveTo(5.8,4.6);c.lineTo(9,1);wR_s(c,OUT,2.2);wR_s(c,'#6d6670',1)}
  c.restore();
  /* the water closing round it: a darker shadow below, a pale lip of scum */
  c.beginPath();c.ellipse(X+1,Y+1.4,15.4,3,0,0,Math.PI);wR_f(c,'rgba(0,0,0,.22)');c.beginPath();c.ellipse(X+1,Y+.2,16.4,3.2,0,Math.PI*.02,Math.PI*.98);wR_s(c,D?'rgba(255,150,130,.32)':'rgba(215,240,205,.5)',1.1)}
/* what lives on the pool: ripples (under the lamp), then a bubble, a faint wisp now and then, the frog (the hand, the crow) */
function wR_lanternRipples(c,D,t){const P=wR_lampP(D);c.beginPath();for(let i=0;i<2;i++){const u=(t*.3+i*.5)%1,r=9+u*13;c.moveTo(P[0]+2+r,P[1]+.6);c.ellipse(P[0]+2,P[1]+.6,r,r*.28,0,0,TAU)}wR_s(c,D?'rgba(255,140,120,.22)':'rgba(220,255,220,.32)',1)}
function wR_lanternLive(c,D,t){const P=wR_lampP(D);
  const b=(t*.4)%1;if(b<.6){const v=b/.6;c.beginPath();c.ellipse(D?1:-4,P[1]+.4-v*.6,.8+v*1.6,.5+v*.8,0,0,TAU);wR_s(c,D?`rgba(255,170,150,${(1-v)*.8})`:`rgba(230,255,220,${(1-v)*.8})`,1)}
  /* now and then the old marsh fire stirs in the cracked glass, lifts out and fades */
  const u=(t/6.5)%1;if(u<.34){const v=u/.34,a=Math.sin(v*Math.PI),x=P[0]+(D?-2:1)+Math.sin(v*5)*1.5,y=P[1]-(D?7:5)-v*15;glow(c,x,y,9,D?'150,255,90':'150,255,120',.24*a);c.beginPath();c.ellipse(x,y,1.3,1.8,0,0,TAU);wR_f(c,D?`rgba(200,255,140,${.6*a})`:`rgba(215,255,190,${.65*a})`)}
  if(!D){/* the frog sitting on the lamp, its throat working */
    const F=wR_lampW(false,-6.4,11.2),fx=F[0],fy=F[1]-2.4,puff=Math.max(0,Math.sin(t*3.1))*1.3;c.beginPath();c.moveTo(fx+4.4,fy);c.ellipse(fx,fy,4.4,3.2,0,0,TAU);c.moveTo(fx+4.6,fy-2.6);c.ellipse(fx+2.4,fy-2.6,2.6,2.2,0,0,TAU);c.moveTo(fx+3.6,fy-5);c.ellipse(fx+1.4,fy-5,1.4,1.4,0,0,TAU);c.moveTo(fx+5.6,fy-4.8);c.ellipse(fx+4.2,fy-4.8,1.4,1.4,0,0,TAU);wR_s(c,OUT,2);wR_f(c,'#7fb35a');
    ell(c,fx+4,fy-.6,1.4+puff,1.2+puff*.8);wR_f(c,'#e2e8b0');wR_dots(c,[[fx+1.6,fy-5.2,.7],[fx+4.4,fy-5,.7]],'#1b1020');wR_dots(c,[[fx-2.4,fy,1,.7],[fx-.6,fy+1.4,.8,.6]],'#4f7a38')}
  else{/* the hand out of the mire, fingers working slowly; the crow on the stump, nodding */
    const fg=Math.sin(t*1.4)*.25;c.beginPath();c.moveTo(-26,6);c.lineTo(-25,-4);for(let i=0;i<4;i++){const g=-2.2+i*.4+fg;c.moveTo(-25,-4);c.lineTo(-25+Math.cos(g)*5.6,-4+Math.sin(g)*5.6)}wR_s(c,OUT,3.2);wR_s(c,ROT3,1.6);
    const nod=Math.max(0,Math.sin(t*1.1))*1.4,cx=8.6,cy=-38;c.beginPath();c.moveTo(cx-2,cy+1);c.quadraticCurveTo(cx-8,cy+3,cx-9,cy+5);c.lineTo(cx-3,cy+3);c.closePath();c.moveTo(cx+3.4,cy);c.ellipse(cx,cy,3.6,2.8,.2,0,TAU);fs(c,'#141018',OUT,1.1);
    c.beginPath();c.moveTo(cx+4.6,cy-3+nod);c.ellipse(cx+2.4,cy-3+nod,2.3,2.1,0,0,TAU);fs(c,'#141018',OUT,1.1);poly(c,[cx+4.2,cy-3.6+nod,cx+7.6,cy-2.6+nod,cx+4.2,cy-2+nod]);wR_f(c,'#57505c');zeye(c,cx+2.8,cy-3.6+nod,.5)}}
RUIN_ART.lantern=function(c,st){st=st||{};const D=wR_D(st),t=Math.max(0,+st.t||0);c.save();try{
  wR_memo(c,'wR_lanP'+(D?'D':''),wR_BOX,c=>wR_lanternPool(c,D));wR_lanternRipples(c,D,t);
  wR_memo(c,'wR_lanS'+(D?'D':''),wR_BOX,c=>{wR_lanternStill(c,D);wR_lamp(c,D)});wR_lanternLive(c,D,t)}finally{c.restore()}};

/* ======================= the Sun obelisk / the Black obelisk, broken in two ======================= */
function wR_obeliskStill(c,D){c.lineJoin='round';c.lineCap='round';
  const S0=D?'#2e2833':'#d3ae72',S1=D?'#3a333f':'#e0c28a',S2=D?'#463e4c':'#ebd3a0',SH=D?'rgba(0,0,0,.35)':'rgba(130,78,22,.24)';
  const SF=D?'#38313f':'#f0d9a6',SR=D?'#1e1924':'#c0915a',PF=D?'#4a3f40':'#f4d470',PR=D?'#2a2228':'#c99a32',BRK=D?'#4e4656':'#f7e6bf',LAP=D?'#4a1216':'#2f5f9a',LN=D?'rgba(255,110,80,.14)':'rgba(255,250,230,.8)';
  /* the sand round it (dried blood in the dark) */
  c.fillStyle='rgba(0,0,0,.12)';ell(c,4,1,48,13);c.fill();c.fillStyle=D?'rgba(80,10,14,.5)':'rgba(240,214,158,.85)';ell(c,2,-1,44,13);c.fill();
  /* the steps, chipped at the corners */
  poly(c,[-34,0,34,0,32,-8,24,-8,22,-6.4,18,-8,-28,-8,-30.4,-6,-33,-5]);fs(c,S0,OUT,1.8);poly(c,[-27,-8,27,-8,25,-16,-14,-16,-16,-14,-20,-16,-25,-16]);fs(c,S1,OUT,1.6);
  c.beginPath();c.rect(-7,-7.4,14,7);c.rect(-6,-15.4,12,7);wR_f(c,D?'#3f3844':'#ead2a0');
  c.beginPath();c.moveTo(15,0);c.lineTo(34,0);c.lineTo(32,-8);c.lineTo(24,-8);c.lineTo(22,-6.4);c.lineTo(18,-8);c.lineTo(15,-8);c.closePath();c.moveTo(12,-8);c.lineTo(27,-8);c.lineTo(25,-16);c.lineTo(12,-16);c.closePath();wR_f(c,SH);
  c.beginPath();for(const x of[-23,-13,13]){c.moveTo(x,-1);c.lineTo(x,-7)}for(const x of[-16,16]){c.moveTo(x,-9);c.lineTo(x,-15)}c.moveTo(-7,-1);c.lineTo(-7,-7.4);c.moveTo(7,-1);c.lineTo(7,-7.4);c.moveTo(-6,-9);c.lineTo(-6,-15.4);c.moveTo(6,-9);c.lineTo(6,-15.4);
    for(const y of[-2.6,-5.2,-10.6,-13.2]){const w=y<-8?6:7;c.moveTo(-w,y);c.lineTo(w,y)}c.moveTo(-28,-4);c.lineTo(-25,-5.6);c.lineTo(-26,-7.6);c.moveTo(20,-12);c.lineTo(22,-14);c.moveTo(3,-1);c.lineTo(1,-4);c.lineTo(2.4,-7);c.moveTo(-2,-9);c.lineTo(0,-12);wR_s(c,D?'rgba(0,0,0,.5)':'rgba(110,65,20,.42)',1.1);
  c.beginPath();c.moveTo(-31,-6.6);c.lineTo(-29,-6.6);c.moveTo(-26,-6.6);c.lineTo(17,-6.6);c.moveTo(-24,-14.6);c.lineTo(-20,-14.6);c.moveTo(-13,-14.6);c.lineTo(23,-14.6);wR_s(c,LN,1.2);
  /* chips knocked off the steps */
  wR_lumps(c,[[-37,4,2.4],[29,5,2],[-21,9,1.6],[12,9,1.8]],S1,1.6,3);
  /* the die: a corner broken off, the lapis panel cracked (the skull niche, in the dark) */
  poly(c,[-17,-30.5,-15.5,-32,11,-32,13,-29.6,16,-31,17,-28,17,-16,-17,-16]);fs(c,S2,OUT,1.6);poly(c,[7,-32,11,-32,13,-29.6,16,-31,17,-28,17,-16,7,-16]);wR_f(c,SH);line(c,-15.6,-30.6,10.6,-30.6,LN,1.1);
  if(!D){rr(c,-11.5,-29.5,23,10.5,3.2);fs(c,'#2f5f9a',OUT,1.1);poly(c,[4,-29.5,11.5,-29.5,11.5,-23,8,-25,6,-22]);fs(c,S2,OUT,1);
    c.beginPath();c.ellipse(0,-24.3,2.5,2.5,0,0,TAU);c.moveTo(-2.4,-25);c.quadraticCurveTo(-6.4,-28.4,-9.6,-25.8);c.quadraticCurveTo(-6.4,-23.6,-2.4,-23.4);wR_f(c,'#d9b85c');
    c.beginPath();c.moveTo(-9,-21);c.lineTo(-5,-23);c.lineTo(-3,-21.4);wR_s(c,'rgba(20,30,60,.6)',.9)}
  else{rr(c,-8,-31,16,13.5,6);fs(c,'#0e0608',OUT,1.2);wR_skull(c,0,-24.2,.62,BONE2);c.beginPath();c.moveTo(-6,-20);c.lineTo(-3,-23);c.lineTo(-4,-26);wR_s(c,'rgba(0,0,0,.6)',1)}
  if(!D){/* the left pillar still stands: its mirror tarnished and cracked, its linen in rags; the right one snapped by the falling shaft */
    c.beginPath();c.rect(-33.4,-42,6.8,34);fs(c,'#e4cc98',OUT,1.4);c.beginPath();c.rect(-29.1,-42,2.5,34);wR_f(c,'rgba(130,80,25,.22)');
    c.beginPath();{const x=-30;c.moveTo(x-7.4,-48.5);c.quadraticCurveTo(x-5,-43,x-3.4,-42);c.lineTo(x+3.4,-42);c.quadraticCurveTo(x+5,-43,x+7.4,-48.5);c.lineTo(x+4,-47.2);c.lineTo(x+2,-48.8);c.quadraticCurveTo(x-3.6,-46.6,x-7.4,-48.5);c.closePath()}fs(c,'#4a8a78',OUT,1.3);
    c.save();c.translate(-30,-55.5);c.rotate(-.55);ell(c,0,0,5.4,8);fs(c,'#b08a3e',OUT,1.6);ell(c,0,0,3.6,6.1);wR_f(c,'#8a7a5a');c.beginPath();c.moveTo(-2,-5);c.lineTo(.6,-1);c.lineTo(-.8,1.4);c.lineTo(1.6,5);c.moveTo(.6,-1);c.lineTo(3,-2);wR_s(c,'#3a3020',.8);c.restore();
    c.beginPath();{const x=-30;c.moveTo(x-4.4,-40);c.lineTo(x+4.4,-40);c.lineTo(x+4.2,-34);c.lineTo(x+2.6,-31);c.lineTo(x+1.4,-35);c.lineTo(x-.6,-28);c.lineTo(x-2,-33);c.lineTo(x-4.2,-30);c.closePath()}fs(c,'#3a6290',OUT,1.2);
    c.beginPath();c.rect(-34.4,-36.6,8.8,1.8);wR_f(c,'#d9b85c');
    wR_beam(c,30,-8,30,-19,6.8,'#e4cc98',0,2.6,81);c.beginPath();c.rect(31,-18,2.4,10);wR_f(c,'rgba(130,80,25,.22)')}
  else{/* the pikes: the left still stands with its head, the right snapped, its skull rolled down; the chains broken */
    c.beginPath();c.moveTo(-28,-6);c.lineTo(-27.2,-50);c.lineCap='round';wR_s(c,OUT,5.6);wR_s(c,'#3a2a1c',3);wR_skull(c,-27,-48.5,.8,BONE,-.2);
    c.beginPath();c.moveTo(-28.6,-52);c.lineTo(-27,-59);c.lineTo(-25.4,-52);fs(c,BONE2,OUT,1);
    wR_beam(c,28,-6,27.6,-24,3.6,'#3a2a1c',0,2.2,83);
    c.beginPath();c.moveTo(-26,-42);c.quadraticCurveTo(-20,-30,-21,-24);wR_s(c,OUT,3.2);c.setLineDash([2.2,1.4]);wR_s(c,'#7d7680',1.8);c.setLineDash([]);
    wR_bars(c,[[-31,-3,-22,-5],[21,-11,28,-13],[-9,-18,-3,-17]],1.6,BONE);wR_skull(c,-21,-19,.62,BONE2);wR_skull(c,-37,-1,.6,BONE2);
    c.beginPath();c.ellipse(-13,-8.4,7,1.4,0,0,TAU);c.moveTo(16,.2);c.ellipse(8,.4,9,2,0,0,TAU);wR_f(c,'rgba(60,8,10,.85)')}
  /* the shaft's stump on the die, snapped across */
  {const J=[[-11.2,-49],[-8,-45.5],[-5,-48.4],[-1.4,-44],[2,-46.6],[5.4,-42.6],[8.4,-45],[11.1,-43.6]];
    c.beginPath();c.moveTo(J[0][0],J[0][1]);for(const p of J)c.lineTo(p[0],p[1]);c.lineTo(15.8,-46.4);for(let i=J.length-1;i>=0;i--)c.lineTo(J[i][0]+2.6,J[i][1]-3.4);c.closePath();fs(c,BRK,OUT,1.2);
    c.beginPath();c.moveTo(-12,-32);c.lineTo(12,-32);c.lineTo(11.1,-43.6);for(let i=J.length-1;i>=0;i--)c.lineTo(J[i][0],J[i][1]);c.closePath();wR_f(c,SF);
    c.beginPath();c.moveTo(12,-32);c.lineTo(16.5,-35);c.lineTo(15.8,-46.4);c.lineTo(11.1,-43.6);c.closePath();wR_f(c,SR);
    line(c,-10.9,-34,-10.2,-47,D?'rgba(180,160,210,.35)':'rgba(255,252,236,.9)',1.6);
    c.beginPath();c.moveTo(-12,-32);c.lineTo(12,-32);c.lineTo(11.8,-35);c.lineTo(-11.8,-35);c.closePath();wR_f(c,PF);c.beginPath();c.moveTo(12,-32);c.lineTo(16.5,-35);c.lineTo(16.3,-38);c.lineTo(11.8,-35);c.closePath();wR_f(c,PR);
    c.beginPath();c.moveTo(-11.8,-35);c.lineTo(11.8,-35);c.lineTo(11.6,-37);c.lineTo(-11.6,-37);c.closePath();wR_f(c,LAP);
    c.beginPath();if(typeof tG_glyph==='function')for(const g of[[-5.6,-41,0],[5.6,-41,2]])tG_glyph(c,g[2],g[0],g[1]);c.moveTo(0,-38.4);c.lineTo(0,-43);c.moveTo(-8.4,-38.4);c.lineTo(-8.4,-45);wR_s(c,D?'rgba(255,80,50,.3)':'rgba(120,75,30,.75)',1.1);
    c.beginPath();c.moveTo(-12,-32);c.lineTo(-11.2,-49);c.moveTo(12,-32);c.lineTo(11.1,-43.6);c.moveTo(-12,-32);c.lineTo(12,-32);c.lineTo(16.5,-35);c.lineTo(15.8,-46.4);c.moveTo(-11.8,-35);c.lineTo(11.8,-35);c.lineTo(16.3,-38);c.moveTo(-11.6,-37);c.lineTo(11.6,-37);wR_s(c,OUT,1.6);
    c.beginPath();c.moveTo(J[0][0],J[0][1]);for(const p of J)c.lineTo(p[0],p[1]);wR_s(c,OUT,1.6)}
  /* sand drifted up over the left of the steps and round the stump */
  if(!D){/* a low mound of sand blown up against the left of the steps */
    c.beginPath();c.moveTo(-56,7);c.bezierCurveTo(-50,-1,-36,-11,-24,-11.4);c.bezierCurveTo(-17,-11.6,-15,-6,-14,4.6);c.quadraticCurveTo(-34,11,-56,7);c.closePath();fs(c,'#e6c88e','rgba(165,115,55,.38)',1.1);
    c.beginPath();c.moveTo(-24,-11.4);c.bezierCurveTo(-17,-11.6,-15,-6,-14,4.6);c.quadraticCurveTo(-20,6.6,-26,7.6);c.quadraticCurveTo(-21,0,-24,-11.4);c.closePath();wR_f(c,'rgba(185,135,65,.22)');
    c.beginPath();c.moveTo(-51,3.4);c.bezierCurveTo(-45,-3.4,-34,-10.2,-24.6,-10.6);wR_s(c,'rgba(255,248,225,.75)',1.2);
    c.beginPath();c.moveTo(-42,2);c.quadraticCurveTo(-37,-1,-32,-1.4);c.moveTo(-31,-5.4);c.quadraticCurveTo(-27,-7.6,-23,-7.4);wR_s(c,'rgba(180,130,65,.3)',1)}
  else{/* skulls heaped where they rolled off the steps */
    wR_bars(c,[[-46,4,-38,6],[-41,-1,-33,1.4],[-28,8,-21,9.6]],1.6,BONE);
    for(const q of[[-37,-3,.62,-.2],[-42,2,.6,.3],[-32,3.6,.64,-.1],[-27,-2,.5,.4]])wR_skull(c,q[0],q[1],q[2],BONE2,q[3]);
    c.beginPath();c.ellipse(-34,8,9,2,0,0,TAU);wR_f(c,'rgba(60,8,10,.75)')}
  /* the upper half: fallen across the steps with its eye, the cap's tip broken; its shadow under it */
  c.save();c.translate(31,-13);c.rotate(.41);c.fillStyle='rgba(60,30,10,.28)';ell(c,0,4,30,5);c.fill();c.restore();
  if(!D){/* the right pillar's head lying where it fell, its mirror on its back in the sand */
    c.save();c.translate(39,8);c.rotate(1.45);c.beginPath();c.rect(-3.4,-16,6.8,14);fs(c,'#e4cc98',OUT,1.3);
    c.beginPath();c.moveTo(-7.4,-22.5);c.quadraticCurveTo(-5,-17,-3.4,-16);c.lineTo(3.4,-16);c.quadraticCurveTo(5,-17,7.4,-22.5);c.quadraticCurveTo(3.6,-20.6,0,-22.8);c.quadraticCurveTo(-3.6,-20.6,-7.4,-22.5);c.closePath();fs(c,'#4a8a78',OUT,1.2);c.restore();
    ell(c,49,10,7,3.4);fs(c,'#c99a3e',OUT,1.4);ell(c,49,10,4.8,2.2);wR_f(c,'#d9c08a');c.beginPath();c.ellipse(48,9.4,3.6,1.4,0,Math.PI*1.1,Math.PI*1.8);wR_s(c,'rgba(255,255,240,.8)',1)}
  else{wR_beam(c,34,9,46,6,3.4,'#3a2a1c',2,0,87);wR_skull(c,44,10,.66,BONE2,.6);c.beginPath();c.moveTo(40.4,12.4);c.ellipse(40,12.6,3,1,0,0,TAU);wR_f(c,'rgba(60,8,10,.8)')}
  c.save();c.translate(6,-27);c.rotate(1.95);
  {const hw=y=>12-3.5*(-32-(y-46))/54;/* the upper half's half width at local y (local 0 = the break) */
    const J=[[-11.1,1.5],[-8,-1.8],[-4.6,1],[-1.2,-2],[2.2,.6],[5.6,-1.6],[8.6,.8],[11.1,-.4]];
    c.beginPath();c.moveTo(J[0][0],J[0][1]);for(const p of J)c.lineTo(p[0],p[1]);c.lineTo(15.4,-2.6);c.lineTo(12,-40);c.lineTo(8.5,-40);c.lineTo(-8.5,-40);c.closePath();wR_f(c,SF);
    poly(c,[11.1,-.4,15.4,-2.6,12,-42.5,8.5,-40]);wR_f(c,SR);
    line(c,-10.2,-2,-7.8,-38,D?'rgba(180,160,210,.35)':'rgba(255,252,236,.85)',1.5);
    c.beginPath();c.moveTo(-8.5,-40);c.lineTo(8.5,-40);c.lineTo(3.4,-52.6);c.lineTo(0,-50.4);c.lineTo(-1.6,-53.8);c.closePath();c.moveTo(-8.8,-37);c.lineTo(8.8,-37);c.lineTo(8.5,-40);c.lineTo(-8.5,-40);c.closePath();wR_f(c,PF);
    c.beginPath();c.moveTo(8.5,-40);c.lineTo(12,-42.5);c.lineTo(5,-53);c.lineTo(3.4,-52.6);c.closePath();c.moveTo(8.8,-37);c.lineTo(12.3,-39.5);c.lineTo(12,-42.5);c.lineTo(8.5,-40);c.closePath();wR_f(c,PR);
    c.beginPath();c.moveTo(-9.1,-34.4);c.lineTo(9.1,-34.4);c.lineTo(8.8,-37);c.lineTo(-8.8,-37);c.closePath();wR_f(c,LAP);
    c.beginPath();if(typeof tG_glyph==='function')for(const g of[[-4.2,-27.6,4],[4.2,-27.6,5],[0,-31.4,2],[-5.4,-4,1],[5.4,-4,3]])tG_glyph(c,g[2],g[0],g[1]);wR_s(c,D?'rgba(255,80,50,.32)':'rgba(120,75,30,.75)',1.1);
    c.beginPath();c.moveTo(J[0][0],J[0][1]);c.lineTo(-8.5,-40);c.lineTo(-1.6,-53.8);c.lineTo(0,-50.4);c.lineTo(3.4,-52.6);c.lineTo(5,-53);c.lineTo(12,-42.5);c.lineTo(15.4,-2.6);c.moveTo(11.1,-.4);c.lineTo(8.5,-40);c.lineTo(3.4,-52.6);c.moveTo(-8.5,-40);c.lineTo(8.5,-40);c.lineTo(12,-42.5);
      c.moveTo(-8.8,-37);c.lineTo(8.8,-37);c.lineTo(12.3,-39.5);c.moveTo(-9.1,-34.4);c.lineTo(9.1,-34.4);c.lineTo(12.6,-37);wR_s(c,OUT,1.7);
    c.beginPath();c.moveTo(J[0][0],J[0][1]);for(const p of J)c.lineTo(p[0],p[1]);c.lineTo(15.4,-2.6);for(let i=J.length-1;i>=0;i--)c.lineTo(J[i][0]+1.6,J[i][1]+2.4);c.closePath();fs(c,BRK,OUT,1.1);
    c.beginPath();c.moveTo(-3,-14);c.lineTo(-1,-20);c.lineTo(-3.4,-24);c.moveTo(6,-8);c.lineTo(9,-12);wR_s(c,D?'rgba(0,0,0,.6)':'rgba(110,65,25,.6)',1);
    /* the sun disc, rays broken off, the eye dark and cracked (iron thorns round a dead red eye, in the dark) */
    const ey=-11;c.beginPath();for(let i=0;i<12;i++){if(i===2||i===7||i===9)continue;const g=i*TAU/12+.2,R1=8.6,R2=(D?14:10.6)+(i%2?0:2.2)-(i===4||i===11?3:0),w=D?.09:.15;c.moveTo(Math.cos(g-w)*R1,ey+Math.sin(g-w)*R1);c.lineTo(Math.cos(g)*R2,ey+Math.sin(g)*R2);c.lineTo(Math.cos(g+w)*R1,ey+Math.sin(g+w)*R1);c.closePath()}fs(c,D?'#4a4452':'#d8b04a',OUT,1.1);
    ell(c,0,ey,9,9);fs(c,D?'#2a2228':'#c9a040',OUT,1.6);ell(c,0,ey,6.8,6.8);wR_f(c,D?'#120a0e':'#8a6a2a');
    c.beginPath();c.moveTo(6.4,ey-6);c.lineTo(9.4,ey-3);c.lineTo(8.6,ey+.6);c.lineTo(6,ey-1);c.closePath();wR_f(c,SF);
    c.beginPath();c.moveTo(-5.8,ey);c.quadraticCurveTo(0,ey-5.6,5.8,ey);c.quadraticCurveTo(0,ey+4.8,-5.8,ey);c.closePath();fs(c,D?'#3a1a1a':'#a89c88',OUT,1.1);
    ell(c,0,ey,3,3);wR_f(c,D?'#1b0508':'#4a3428');ell(c,0,ey,1.3,1.3);wR_f(c,D?'#120306':'#2a1c18');
    c.beginPath();c.moveTo(-7.6,ey-4.4);c.lineTo(-2.6,ey-1);c.lineTo(-.4,ey+1.6);c.lineTo(2.6,ey+.6);c.lineTo(5,ey+5);c.moveTo(-.4,ey+1.6);c.lineTo(-1.6,ey+6.4);wR_s(c,D?'#0a0204':'#2a1c18',1.1);
    if(!D){c.beginPath();c.arc(0,ey,8.2,Math.PI*1.05,Math.PI*1.4);wR_s(c,'rgba(255,250,220,.6)',1.1)}}
  c.restore();
  /* sand blown up over the cap where it lies (dark dust in the dark); a gold fleck in it */
  if(!D){c.beginPath();c.moveTo(42,1);c.quadraticCurveTo(50,-6,58,-4);c.quadraticCurveTo(64,0,62,4);c.quadraticCurveTo(52,6,42,1);c.closePath();fs(c,'#e6c88e','rgba(165,115,55,.4)',1.1);c.beginPath();c.moveTo(48,-1.4);c.quadraticCurveTo(54,-5,59,-3.4);wR_s(c,'rgba(255,248,225,.7)',1.1);
    wR_dots(c,[[-40,8,1.6,1],[22,12,1.4,.9],[-8,13,1.2,.8]],'#f2c94c')}
  else{wR_skull(c,14,10,.6,BONE2,.3);wR_bars(c,[[-2,12,6,13]],1.4,BONE)}}
function wR_obeliskLive(c,D,t){
  if(!D){/* sand blown off the die's top trickling down onto the drift; a few grains blown along the ground */
    c.beginPath();for(let i=0;i<7;i++){const u=(t*1.25+i/7)%1,x=-16.8-u*1.4+Math.sin(i*2.1+t*3)*.35,y=-30.6+u*19.6;c.moveTo(x+.75,y);c.ellipse(x,y,.75,.75,0,0,TAU)}
      for(let i=0;i<5;i++){const u=(t*.42+i/5)%1,x=-46+u*92,y=6-Math.sin(u*Math.PI)*3+Math.sin(t*2+i)*1.2;c.moveTo(x+.6,y);c.ellipse(x,y,.6,.6,0,0,TAU)}wR_f(c,'#c2914a');
    c.beginPath();c.moveTo(-16.8,-30.6);c.quadraticCurveTo(-17.2,-21,-18.2,-11);wR_s(c,'rgba(205,155,85,.5)',1);
    const pu=(t*1.25)%1;if(typeof sx5_puff==='function')sx5_puff(c,-18.4,-10.8,3+pu*2,'225,190,130',.35*(1-pu),.5);
    /* a glint hopping over the gold: the cap's edge, a fleck in the sand, the fallen mirror's rim */
    const P=[[45.6,-12.6],[-40,7.4],[46,8],[22,11.6],[-30.4,-60]],k=Math.floor(t/1.6)%P.length,u=(t/1.6)%1,a=Math.sin(Math.min(1,u*2.2)*Math.PI)*3.4;wR_glint(c,P[k][0],P[k][1],a,'#fffbe6')}
  else{/* the cracked eye's last red light, breathing slowly; the crow on the stump */
    const p=.5+.5*Math.sin(t*1.1);c.save();c.translate(6,-27);c.rotate(1.95);glow(c,0,-11,8+p*3,'255,40,30',.18+.18*p);c.beginPath();c.moveTo(-7.6,-15.4);c.lineTo(-2.6,-12);c.lineTo(-.4,-9.4);c.lineTo(2.6,-10.4);c.lineTo(5,-6);c.moveTo(-.4,-9.4);c.lineTo(-1.6,-4.6);wR_s(c,`rgba(255,${60+50*p|0},40,${.35+.4*p})`,.9);c.restore();
    const nod=Math.max(0,Math.sin(t*1.3))*1.3,cx=-5,cy=-50;c.beginPath();c.moveTo(cx-2,cy+1);c.quadraticCurveTo(cx-8,cy+3,cx-9,cy+5);c.lineTo(cx-3,cy+3);c.closePath();c.moveTo(cx+3.4,cy);c.ellipse(cx,cy,3.6,2.8,.2,0,TAU);fs(c,'#141018',OUT,1.1);
    c.beginPath();c.moveTo(cx+4.6,cy-3+nod);c.ellipse(cx+2.4,cy-3+nod,2.3,2.1,0,0,TAU);fs(c,'#141018',OUT,1.1);poly(c,[cx+4.2,cy-3.6+nod,cx+7.6,cy-2.6+nod,cx+4.2,cy-2+nod]);wR_f(c,'#57505c');zeye(c,cx+2.8,cy-3.6+nod,.5)}}
RUIN_ART.obelisk=function(c,st){st=st||{};const D=wR_D(st),t=Math.max(0,+st.t||0);c.save();try{wR_memo(c,'wR_obl'+(D?'D':''),wR_BOX,c=>wR_obeliskStill(c,D));wR_obeliskLive(c,D,t)}finally{c.restore()}};

/* ======================= the Rime spire / the Bone spire, shattered ======================= */
const wR_DICE=['#d8dfe5','#a2afbc','#68798c','rgba(255,255,255,.55)','rgba(50,70,100,.55)','#f2f6f9'],wR_DBONE=['#c4d4cf','#88a9a0','#4f6f68','rgba(255,255,255,.4)','rgba(30,50,50,.5)','#dfe8e4'];
/* a rib (quadratic A-C-B) snapped at u along it: the stub and its splintered end */
function wR_rib(c,A,C,B,u,col){const P=[(1-u)*(1-u)*A[0]+2*u*(1-u)*C[0]+u*u*B[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*C[1]+u*u*B[1]],Q=[lerp(A[0],C[0],u),lerp(A[1],C[1],u)];
  c.beginPath();c.moveTo(A[0],A[1]);c.quadraticCurveTo(Q[0],Q[1],P[0],P[1]);wR_s(c,OUT,4.4);wR_s(c,col,2.6);
  const dx=P[0]-Q[0],dy=P[1]-Q[1],l=Math.hypot(dx,dy)||1,tx=dx/l,ty=dy/l;poly(c,[P[0]-ty*1.5,P[1]+tx*1.5,P[0]+tx*2.6-ty*.5,P[1]+ty*2.6+tx*.5,P[0]+tx*.8,P[1]+ty*.8,P[0]+tx*2+ty*.9,P[1]+ty*2-tx*.9,P[0]+ty*1.5,P[1]-tx*1.5]);fs(c,BONE,OUT,.9)}
function wR_spireStill(c,D){c.lineJoin='round';c.lineCap='round';
  c.fillStyle='rgba(0,0,0,.12)';ell(c,0,2,46,13.4);c.fill();c.fillStyle=D?'rgba(40,58,66,.6)':'rgba(238,248,255,.92)';ell(c,0,0,43,13);c.fill();
  if(D)wR_dots(c,[[-20,3,7,1.8],[18,4,6,1.5],[-4,8,5,1.2]],'rgba(90,10,16,.6)');
  if(!D){/* the crag, cracked through; its runes dark */
    poly(c,[-32,1,-30,-9,-24,-17,-14,-22,-4,-24,7,-23,17,-20,26,-13,31,-4,32,1]);fs(c,'#66748a',OUT,1.8);
    poly(c,[7,-23,17,-20,26,-13,31,-4,32,1,10,1,12,-12]);wR_f(c,'rgba(20,30,60,.25)');poly(c,[-30,-9,-24,-17,-14,-22,-16,-12,-24,-5]);wR_f(c,'rgba(255,255,255,.12)');
    c.beginPath();c.moveTo(-6,-10);c.lineTo(-6,-3);c.moveTo(-8,-8);c.lineTo(-4,-5);c.moveTo(1,-10);c.lineTo(3,-3);c.lineTo(5,-10);c.moveTo(-23,-8);c.lineTo(-21,-3);c.lineTo(-19,-8);c.lineTo(-21,-6);wR_s(c,'rgba(25,32,55,.55)',1.4);
    c.beginPath();c.moveTo(14,-21);c.lineTo(11,-15);c.lineTo(14,-10);c.lineTo(10,-4);c.lineTo(12,1);wR_s(c,OUT,1.6);c.beginPath();c.moveTo(14.8,-20.6);c.lineTo(11.8,-15);c.lineTo(14.8,-10);wR_s(c,'rgba(255,255,255,.3)',.8);
    c.beginPath();c.moveTo(-30.5,-8);c.lineTo(-24,-17);c.lineTo(-14,-22);c.lineTo(-4,-24);c.lineTo(7,-23);c.lineTo(17,-20);c.lineTo(26,-13);c.lineTo(30.6,-5);c.quadraticCurveTo(27,-6.6,25,-9);c.quadraticCurveTo(22,-8,19.6,-13.4);c.quadraticCurveTo(14,-13.6,9,-17);c.quadraticCurveTo(2,-15.4,-3,-18.6);c.quadraticCurveTo(-9,-15.8,-14,-17.2);c.quadraticCurveTo(-19,-13.4,-24,-12.4);c.quadraticCurveTo(-27,-8.4,-30.5,-8);c.closePath();fs(c,'#f6fbff',OUT,1.3);
    /* a snow drift banked against the crag's left shoulder */
    wR_blobs(c,[[-33,-6,7.4,3.6],[-27,-11,6,3],[-38,-1,5.6,2.6],[-21,-15,4.4,2.2]],'#fbfdff',2.4);
    c.beginPath();for(const q of[[-33,-6,7.4,3.6],[-27,-11,6,3],[-38,-1,5.6,2.6]]){c.moveTo(q[0]+q[2]*.9,q[1]+q[3]*.3);c.ellipse(q[0],q[1],q[2]*.9,q[3]*.8,0,.3,Math.PI-.3)}wR_s(c,'rgba(120,165,205,.6)',1);
    /* the stumps of the crystals, dull and grey, frost-cracked; the great one snapped at half its height */
    wR_xtal(c,-12,-18,42,6,-.3,wR_DICE,0,19,1,1);wR_xtal(c,12.5,-18,34,5.6,.34,wR_DICE,0,13,2,0);
    wR_xtal(c,0,-15,71,10.5,0,wR_DICE,0,33,3,1);
    wR_xtal(c,-21,-12,19,4,-.62,wR_DICE,0,9,4,0);wR_xtal(c,18,-14,17,3.8,.45,wR_DICE,0,15,5,0);wR_xtal(c,7,-4,12,3.2,.22,wR_DICE,0,7,6,0);
    /* snow heaped at their feet, icicles off the lip */
    wR_dots(c,[[-12,-17.4,6.4,2.2],[0,-15.4,9.6,2.8],[12.5,-17.4,6,2],[-21,-11.8,3.8,1.4],[18,-13.6,3.6,1.3]],'#f8fcff');c.beginPath();for(const q of[[-12,-17.4,6.4,2.2],[0,-15.4,9.6,2.8],[12.5,-17.4,6,2]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,.1,Math.PI-.1)}wR_s(c,'rgba(110,160,205,.7)',1.1);
    c.beginPath();for(const q of[[-29,-6,3,6],[-26,-3,2.4,5],[26,-6,2.6,6],[29,-2,2,4.4]]){c.moveTo(q[0]-q[2],q[1]);c.lineTo(q[0],q[1]+q[3]);c.lineTo(q[0]+q[2],q[1])}fs(c,'#dde8f0',OUT,1);
    /* the fallen pieces: the great crystal's top lying on the snow with its dead heart; the right crystal's top; splinters */
    c.fillStyle='rgba(60,90,130,.2)';c.beginPath();c.ellipse(-23,13,20,3.4,.12,0,TAU);c.moveTo(42,10);c.ellipse(32,10,11,2.2,0,0,TAU);c.fill();
    wR_xtal(c,9,8.3,34,5.6,1.55,wR_DICE,13,34,7,0);
    wR_xtal(c,29.7,4.4,71,10.5,-1.7,wR_DICE,36,71,8,1);
    c.save();c.translate(29.7,4.4);c.rotate(-1.7);poly(c,[0,-65,4.2,-55,0,-45,-4.2,-55]);fs(c,'#56708e','rgba(40,55,80,.8)',1);c.beginPath();c.moveTo(-1.4,-61);c.lineTo(1,-56);c.lineTo(-.8,-51);c.moveTo(1,-56);c.lineTo(3,-55);wR_s(c,'rgba(230,240,255,.55)',.7);c.restore();
    
    wR_xtal(c,-37,3,14,3.4,-.42,wR_DICE,0,9,9,0);
    c.beginPath();for(const q of[[14,13,1],[-14,16,-1],[38,1,1],[3,13.6,1]]){c.moveTo(q[0]-1.4,q[1]);c.lineTo(q[0]+q[2]*.5,q[1]-2.2);c.lineTo(q[0]+1.8,q[1]+.3);c.closePath()}fs(c,'#c8d4de',OUT,.9)}
  else{/* the mound of the frozen dead; the spine fallen: three vertebrae still stacked, the rest strewn; ribs snapped; the horned skull down on the ice */
    poly(c,[-31,1,-28,-10,-18,-18,-6,-21,8,-20,19,-16,28,-8,31,1]);fs(c,'#3c4a52',OUT,1.8);poly(c,[8,-20,19,-16,28,-8,31,1,8,1]);wR_f(c,'rgba(0,0,0,.25)');
    for(const q of[[-19,-8,.62],[-7,-12,.58],[14,-9,.6],[3,-3,.55],[24,-1,.5],[-26,-1,.5]])wR_skull(c,q[0],q[1],q[2],BONE2);
    wR_bars(c,[[-12,-3,-4,-6],[7,-15,15,-14],[19,-4,27,-6]],1.5,BONE);
    c.beginPath();c.moveTo(-28,-10);c.quadraticCurveTo(-16,-20,-6,-21);c.quadraticCurveTo(6,-22,19,-16);wR_s(c,'rgba(130,200,185,.3)',1.6);
    wR_xtal(c,-24,-7,15,3.6,-.6,wR_DBONE,0,11,1,0);wR_xtal(c,23,-6,13,3.2,.65,wR_DBONE,0,7,2,0);wR_xtal(c,-10,-1,9,2.8,-.2,wR_DBONE,0,9,3,0);
    for(const s of[-1,1]){wR_rib(c,[s*3,-26],[s*18,-25],[s*15,-44],s<0?.55:.42,BONE2);wR_rib(c,[s*3,-32],[s*16,-31],[s*13,-52],s<0?.32:.5,BONE2)}
    c.beginPath();for(let i=0;i<3;i++){const y=-20-i*6,w=6.4-i*.35;c.moveTo(-w,y);c.lineTo(-w*.5,y-4);c.lineTo(w*.5,y-4);c.lineTo(w,y);c.lineTo(w*.5,y+1.4);c.lineTo(-w*.5,y+1.4);c.closePath()}
    for(const v of[[24,6,.5],[33,2,1.1],[-34,6,-.4],[12,11,.2],[-22,11,.9]]){const x=v[0],y=v[1],k=Math.cos(v[2]),s=Math.sin(v[2]),P=[[-5.6,0],[-2.8,-4],[2.8,-4],[5.6,0],[2.8,1.4],[-2.8,1.4]];c.moveTo(x+P[0][0]*k-P[0][1]*s,y+P[0][0]*s+P[0][1]*k);for(const p of P)c.lineTo(x+p[0]*k-p[1]*s,y+p[0]*s+p[1]*k);c.closePath()}fs(c,BONE,OUT,1.2);
    c.beginPath();for(let i=0;i<3;i++){const y=-20-i*6;c.moveTo(-3,y-.6);c.lineTo(3,y-.6)}wR_s(c,'rgba(60,50,40,.45)',1);
    poly(c,[-5.4,-35,-3,-38.6,-.4,-36.4,2,-39,5.2,-35.6]);fs(c,'#e8dcc4',OUT,1);
    /* the skull, fallen on its side; a horn snapped off beside it; the jaw apart */
    c.save();c.translate(-15,4);c.rotate(-.5);
    c.beginPath();c.moveTo(-7,-14);c.quadraticCurveTo(-18,-14,-17,-26);c.quadraticCurveTo(-16,-31,-12,-30);c.moveTo(7,-14);c.quadraticCurveTo(12,-14,12.6,-17.6);wR_s(c,OUT,5);wR_s(c,BONE2,3);
    c.beginPath();c.moveTo(-8.5,-8);c.quadraticCurveTo(-10.5,-22,0,-22.5);c.quadraticCurveTo(10.5,-22,8.5,-8);c.lineTo(5,-5.5);c.lineTo(-5,-5.5);c.closePath();fs(c,'#c4bba3',OUT,1.5);c.beginPath();c.moveTo(-7,-14);c.quadraticCurveTo(-7.6,-20.4,-2,-21.4);wR_s(c,'rgba(255,255,255,.4)',1.2);
    c.beginPath();c.ellipse(-3.6,-13,2.4,2.6,0,0,TAU);c.moveTo(6,-13);c.ellipse(3.6,-13,2.4,2.6,0,0,TAU);c.moveTo(0,-10);c.lineTo(-1.2,-7.6);c.lineTo(1.2,-7.6);c.closePath();wR_f(c,'#0e1418');
    c.beginPath();c.moveTo(1,-22.4);c.lineTo(2.6,-18);c.lineTo(1.4,-15.4);wR_s(c,'#4a4436',.9);
    c.beginPath();for(const x of[-3.6,-1.2,1.2]){c.moveTo(x-.9,-5.6);c.lineTo(x,-3.8);c.lineTo(x+.9,-5.6)}wR_f(c,BONE);c.restore();
    c.beginPath();c.moveTo(18,9);c.quadraticCurveTo(22,7,24,1);c.quadraticCurveTo(23,-2,20,-2);wR_s(c,OUT,5);wR_s(c,BONE2,3);
    c.beginPath();c.moveTo(-2,12);c.quadraticCurveTo(4,15.4,10,12);c.lineTo(9,9.4);c.lineTo(-1,9.4);c.closePath();fs(c,BONE2,OUT,1.3);
    wR_bars(c,[[-40,4,-33,1],[30,11,37,9]],1.4,BONE)}}
function wR_spireLive(c,D,t){
  /* one dim glint on a shard (a sick glimmer in an eye socket, in the dark) */
  if(!D){const u=(t/3.4)%1,a=u<.3?Math.sin(u/.3*Math.PI):0;wR_glint(c,-27,11.4,a*3,'rgba(255,255,255,.9)');const u2=((t+1.7)/3.4)%1,a2=u2<.3?Math.sin(u2/.3*Math.PI):0;wR_glint(c,-1.6,-44,a2*2.4,'rgba(235,245,255,.7)')}
  else{const p=.5+.5*Math.sin(t*.9);c.save();c.translate(-15,4);c.rotate(-.5);glow(c,-3.6,-13,5+p*2,'130,235,205',.15+.2*p);wR_dots(c,[[-3.6,-13,.8+p*.3]],`rgba(200,255,235,${.35+.35*p})`);c.restore()}
  /* snow sifting down (grey ash, in the dark) */
  c.beginPath();for(let i=0;i<7;i++){const u=(t*.16+i/7)%1,x=Math.sin(i*3.1+u*5)*(12+i*3.4)+(i%2?9:-9),y=-90+u*92,r=.8+(i%3)*.28;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}wR_f(c,D?'rgba(165,170,178,.75)':'rgba(255,255,255,.95)');
  if(!D){c.beginPath();for(let i=0;i<7;i++){const u=(t*.16+i/7)%1,x=Math.sin(i*3.1+u*5)*(12+i*3.4)+(i%2?9:-9),y=-90+u*92,r=.8+(i%3)*.28;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}wR_s(c,'rgba(120,150,190,.45)',.6)}}
RUIN_ART.spire=function(c,st){st=st||{};const D=wR_D(st),t=Math.max(0,+st.t||0);c.save();try{wR_memo(c,'wR_spr'+(D?'D':''),wR_BOX,c=>wR_spireStill(c,D));wR_spireLive(c,D,t)}finally{c.restore()}};

/* ======================= the Magma font / the Blood font, gone cold ======================= */
const wR_BAS=['#67626f','#4c4756','#2f2b37','#7d7886','#57525e'];
function wR_fontStill(c,D){c.lineJoin='round';c.lineCap='round';const py=-26;
  c.fillStyle='rgba(0,0,0,.16)';ell(c,0,1,46,13.4);c.fill();c.fillStyle=D?'rgba(50,8,12,.65)':'rgba(46,40,46,.6)';ell(c,0,-1,42,12.6);c.fill();
  if(!D){/* the back of the ring: columns snapped and leaning outward, the ring tipping to the right */
    const back=[[-24,-36,5,1,-.14],[-14.5,-43,5.4,0,-.08],[-4.5,-33,5.4,1,-.02],[5.5,-39,5.4,1,.04],[15.5,-44,5.4,0,.1],[25,-30,5,1,.18]];
    for(let i=0;i<back.length;i++){const b=back[i];c.save();c.translate(b[0],-20);c.transform(1,0,b[4],1,0,0);wR_col(c,0,b[1]+20,b[2],0,wR_BAS,b[3]?2.6:0,i*7+1);c.restore()}
    /* the pool, cold: a grey crust broken in plates, the vent choked with cooled rock */
    ell(c,0,py+.5,25,7.6);wR_f(c,'#221e28');ell(c,0,py,22,6.4);wR_f(c,'#464250');
    c.beginPath();for(const q of[[-14,py-1,6,2.2],[-15,py+2.4,4,1.4],[11,py-2,6,1.8],[15,py+2,4,1.6]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],.1,0,TAU)}wR_f(c,'#666170');
    c.beginPath();c.moveTo(-20,py);c.lineTo(-12,py+2);c.lineTo(-7,py+.4);c.moveTo(8,py-1.6);c.lineTo(14,py+.8);c.lineTo(20,py-1);c.moveTo(13,py+.4);c.lineTo(12,py+4.6);wR_s(c,'#1e1a24',1.1);
    c.beginPath();c.moveTo(-18,py-2.4);c.quadraticCurveTo(-13,py-4,-8,py-2.8);c.moveTo(6,py-4);c.quadraticCurveTo(11,py-5,16,py-3.4);wR_s(c,'rgba(200,195,210,.3)',1);
    /* the plug of cooled rock choking the vent: a heap of black clinker, cracked across */
    wR_lumps(c,[[0,py-3,9,.62],[-6,py-1.6,5],[6.4,py-1,5.4],[-2,py-8,5.2],[3.4,py-9.6,4.4],[-6.6,py-6,3.6],[7.4,py-6.4,3.4]],'#3c3844',2.2,11);
    wR_lumps(c,[[-2.6,py-9.4,3.2],[3,py-11,2.6],[-6.6,py-7.4,2.2],[7,py-7.6,2],[0,py-5,2.4]],'#57525e',0,12);
    wR_dots(c,[[-3.4,py-10.6,1.4,.6],[2.4,py-12.2,1.2,.5],[-7.2,py-8.4,1,.4],[6.6,py-8.6,1,.4]],'rgba(205,200,215,.6)');
    c.beginPath();c.moveTo(-.6,py-11.6);c.lineTo(.8,py-8.4);c.lineTo(-.4,py-6);c.lineTo(1.6,py-3);c.lineTo(.6,py+.4);wR_s(c,'#100c14',1.7);
    wR_dots(c,[[-3,py-11,1.2,.6],[3,py-11.4,1,.5]],'rgba(225,220,230,.55)')}
  else{/* the ribs round the font: one whole with its skull, the rest snapped; one fallen */
    wR_lumps(c,[[-24.6,-9,4.4,.6],[-16.6,-10,3.6,.6]],'#2a1416',1.6,31);c.beginPath();c.moveTo(-25,-10);c.quadraticCurveTo(-31,-42,-16,-52);wR_s(c,OUT,5.6);wR_s(c,BONE2,3.4);c.beginPath();c.moveTo(-24.6,-14);c.quadraticCurveTo(-29,-40,-15,-50);wR_s(c,'rgba(255,255,255,.3)',1);wR_skull(c,-16.4,-53,.5,BONE);
    wR_rib(c,[-17,-11],[-21,-42],[-8,-50],.5,BONE2);wR_rib(c,[17,-11],[21,-42],[8,-50],.62,BONE2);wR_rib(c,[25,-10],[30,-40],[16,-52],.34,BONE2)}
  /* the cracks in the ground: dark now */
  c.beginPath();c.moveTo(-27,2);c.lineTo(-33,-1);c.lineTo(-38,1);c.moveTo(-20,5);c.lineTo(-25,9);c.moveTo(24,3);c.lineTo(31,6);c.lineTo(36,3);c.moveTo(16,6);c.lineTo(19,10);wR_s(c,D?'#14080a':'#1e1a22',1.6);
  if(!D){/* the front of the ring: the gap where the lava ran out is choked by a snapped column; the others broken or leaning */
    const front=[[-26,-21,5,0,-.12],[-17,-19,4.8,1,-.06],[-8.5,-18.6,4.6,0,-.03],[8.5,-17.6,4.6,1,.03],[17,-19.6,4.8,0,.08],[26,-13,5,1,.14]];
    for(let i=0;i<front.length;i++){const b=front[i];c.save();c.translate(b[0],0);c.transform(1,0,b[4],1,0,0);wR_col(c,0,b[1],b[2],0,wR_BAS,b[3]?2.6:0,i*11+3);c.restore()}
    /* the lava fall, frozen where it last ran out of the gap: a black glassy tongue with a wrinkled skin, down into a cold puddle and a dead channel */
    c.beginPath();c.moveTo(4,1.6);c.quadraticCurveTo(12,5,17,4.4);c.quadraticCurveTo(22,3.8,26,6.4);wR_s(c,OUT,4);wR_s(c,'#3c3846',2.3);wR_s(c,'rgba(190,185,205,.45)',.7);
    ell(c,0,1.2,10,3);fs(c,'#34303e',OUT,1.3);c.beginPath();c.ellipse(-1.2,.6,6.4,1.5,0,0,TAU);wR_f(c,'#5a5666');c.beginPath();c.moveTo(-7,1.6);c.lineTo(-3,.8);c.lineTo(-1,2.2);c.lineTo(3,1);c.lineTo(6.4,2);wR_s(c,'#17141c',.9);
    c.beginPath();c.moveTo(-3.8,-21.4);c.quadraticCurveTo(-4.6,-10,-3.6,-1);c.quadraticCurveTo(-1,1.6,1.6,.2);c.quadraticCurveTo(3.4,1.2,3.8,-1.4);c.quadraticCurveTo(4.6,-10,3.8,-21.4);c.closePath();fs(c,'#2c2834',OUT,1.3);
    c.beginPath();for(let y=-18.4;y<-1;y+=3.3){c.moveTo(-3.2,y);c.quadraticCurveTo(0,y+1.8,3.2,y)}wR_s(c,'rgba(150,145,168,.55)',.9);
    c.beginPath();c.moveTo(-2.6,-19.6);c.quadraticCurveTo(-3.4,-10,-2.4,-2.6);wR_s(c,'rgba(225,220,240,.6)',1.1);
    c.beginPath();c.moveTo(1.4,-12);c.lineTo(2.6,-8.6);c.lineTo(1.2,-6);wR_s(c,'#100c14',1.1);
    /* the last of the lava, frozen where it spilt over two tops: black glassy drapes */
    c.beginPath();for(const q of[[-8.5,-18.6,-1],[17,-19.6,1]]){const x=q[0],y=q[1];c.moveTo(x-3.6,y-1.6);c.quadraticCurveTo(x-4,y+3,x-2.6,y+7);c.quadraticCurveTo(x-1.6,y+9,x-.6,y+5);c.lineTo(x+.4,y+9.6);c.quadraticCurveTo(x+1.8,y+11,x+2.4,y+6);c.quadraticCurveTo(x+3.8,y+2,x+3.6,y-1.6);c.quadraticCurveTo(x,y-3.4,x-3.6,y-1.6);c.closePath()}fs(c,'#2c2832',OUT,1.2);
    c.beginPath();for(const q of[[-8.5,-18.6],[17,-19.6]]){c.moveTo(q[0]-2.6,q[1]-.6);c.quadraticCurveTo(q[0]-2.8,q[1]+3,q[0]-1.8,q[1]+5.6)}wR_s(c,'rgba(200,195,215,.5)',.9);
    c.beginPath();for(const q of[[-26,-11],[-17,-8],[-8.5,-8],[8.5,-7],[17,-12],[26,-6]]){c.moveTo(q[0]-4.4,q[1]);c.lineTo(q[0]+4.4,q[1]+.6)}wR_s(c,'rgba(0,0,0,.35)',1.1);
    /* a column toppled out onto the ash, its end to us; rubble */
    c.save();c.translate(19,9);c.rotate(1.48);wR_col(c,0,-21,4.4,0,wR_BAS,0,0);c.restore();
    wR_lumps(c,[[-6,6,2.6],[9,7,2.2],[-30,6,2.4],[-20,9,1.8],[34,4,2]],'#4a4550',2,21);
    /* obsidian at the foot, dull */
    c.beginPath();for(const q of[[-31,1,-35,-11,-28,-1],[-27,2,-27,-8,-24,1.6],[31,1,36,-6,34,2]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.lineTo(q[4],q[5]);c.closePath()}fs(c,'#1e1a2a',OUT,1.2);
    c.beginPath();c.moveTo(-31.6,-.6);c.lineTo(-34.2,-9);c.moveTo(31.6,.4);c.lineTo(35,-5);wR_s(c,'rgba(170,150,220,.45)',1);
    /* ash settled on the tops and in drifts */
    wR_dots(c,[[-26,-22.4,2.6,.9],[16.5,-20.6,2.6,.9],[-14.5,-44.4,2.4,.8],[15.5,-45.4,2.2,.8],[-30,9,5,1.3],[-12,11,4,1],[30,10,5,1.3]],'rgba(170,165,175,.55)')}
  else{/* the font: its stem snapped, the black bowl fallen off it onto its side, cracked; its blood dried to a black crust spilt from its mouth */
    c.beginPath();c.ellipse(36,3.6,14,4.4,0,0,TAU);wR_f(c,'rgba(36,4,8,.92)');c.beginPath();c.ellipse(37,3,8,2.2,0,0,TAU);wR_f(c,'#3a080c');c.beginPath();c.moveTo(29,2.6);c.lineTo(34,4.4);c.lineTo(39,2.4);c.moveTo(42,4.6);c.lineTo(46,3.6);wR_s(c,'#1a0406',1);
    c.beginPath();c.moveTo(32,1);c.quadraticCurveTo(36,0,40,1.4);wR_s(c,'rgba(255,90,80,.25)',1);
    wR_bars(c,[[40,7,46,5.4],[24,8,29,9]],1.5,BONE);
    /* the stem's stump on its slab */
    rr(c,-27,-3,28,4,1.5);fs(c,'#3a3540',OUT,1.3);poly(c,[-23,0,-3,0,-4,-6,-7,-9,-10,-6.4,-13,-10,-16,-7,-21,-9]);fs(c,'#2a2228',OUT,1.6);poly(c,[-10,-6.4,-7,-9,-4,-6,-3,0,-9,0]);wR_f(c,'rgba(0,0,0,.3)');
    /* the bowl on its side: its foot snapped off, its mouth to the right */
    c.beginPath();c.moveTo(26.4,-26);c.quadraticCurveTo(9,-31,-1,-17.6);c.lineTo(-3.6,-16.6);c.lineTo(-2.4,-13.4);c.lineTo(-4.4,-11);c.lineTo(-2.6,-8);c.lineTo(-.6,-6.4);c.quadraticCurveTo(7,3.4,23.6,2);c.closePath();fs(c,'#3a3540',OUT,1.6);
    c.beginPath();c.moveTo(-.6,-6.4);c.quadraticCurveTo(7,3.4,23.6,2);c.lineTo(24,-6);c.quadraticCurveTo(10,-4,-.4,-10);c.closePath();wR_f(c,'rgba(0,0,0,.28)');
    c.beginPath();c.moveTo(-1,-17.6);c.lineTo(-3.6,-16.6);c.lineTo(-2.4,-13.4);c.lineTo(-4.4,-11);c.lineTo(-2.6,-8);c.lineTo(-.6,-6.4);c.lineTo(1.4,-8.6);c.lineTo(.4,-12);c.lineTo(1.6,-15.4);c.closePath();fs(c,'#4e4656',OUT,1);
    c.beginPath();c.moveTo(4,-25.4);c.quadraticCurveTo(14,-29,24,-26);wR_s(c,'#615a6a',1.4);c.beginPath();c.moveTo(25.6,-26.8);c.quadraticCurveTo(9,-31.6,-.6,-18.6);wR_s(c,'rgba(255,100,85,.4)',1);
    c.save();c.translate(25,-12);c.rotate(-.12);c.beginPath();c.ellipse(0,0,6.4,14.2,0,0,TAU);fs(c,'#2a2430',OUT,1.5);c.beginPath();c.ellipse(.6,0,4.6,12,0,0,TAU);wR_f(c,'#140a0e');
    c.beginPath();c.moveTo(-3.6,4);c.quadraticCurveTo(0,1,4.6,3);c.lineTo(4,9);c.quadraticCurveTo(0,12.6,-3.4,8);c.closePath();wR_f(c,'#3a080c');c.beginPath();c.moveTo(-2,6);c.lineTo(1,7.4);c.lineTo(3.6,5.4);wR_s(c,'#120306',.9);c.restore();
    for(const q of[[8,-19,.6,-.3],[12,-7.6,.62,.2]])wR_skull(c,q[0],q[1],q[2],BONE2,q[3]);
    c.beginPath();c.moveTo(3,-26.6);c.lineTo(5.4,-22);c.lineTo(3.4,-19);c.lineTo(6.4,-14);c.lineTo(4.6,-10);c.lineTo(7,-5);wR_s(c,'#0c080c',1.5);
    poly(c,[17,-25,21,-27,22,-22,18,-21.4]);wR_f(c,'#1c181e');
    wR_skull(c,-22,8,.64,BONE2,-.5);wR_skull(c,4,8,.56,BONE2,.4)}}
function wR_fontLive(c,D,t){
  /* one dull ember breathing in a crack, a thin wisp of smoke off it */
  const p=.5+.5*Math.sin(t*1.25),q=.5+.5*Math.sin(t*2.9+1);
  if(!D){const py=-26;glow(c,.4,py-6,6+p*2,'255,90,30',.14+.16*p);c.beginPath();c.moveTo(.6,py-8);c.lineTo(-.6,py-5.4);c.lineTo(2,py-2.4);wR_s(c,`rgba(255,${80+60*p|0},30,${.5+.4*p})`,1.1);wR_dots(c,[[-.2,py-6.6,.7+.3*q]],`rgba(255,200,120,${.5+.4*p})`);
    wR_wisp(c,-.4,py-10,36,t,'225,222,230',.42,1.6)}
  else{const ex=5.6,ey=-15;glow(c,ex,ey,6+p*2,'255,40,30',.14+.16*p);c.beginPath();c.moveTo(ex-1,ey-3);c.lineTo(ex+.6,ey);c.lineTo(ex-.6,ey+2);wR_s(c,`rgba(255,${50+50*p|0},30,${.45+.45*p})`,1.1);
    wR_wisp(c,ex,ey-2,30,t,'170,90,90',.34,1.5)}}
RUIN_ART.font=function(c,st){st=st||{};const D=wR_D(st),t=Math.max(0,+st.t||0);c.save();try{wR_memo(c,'wR_fnt'+(D?'D':''),wR_BOX,c=>wR_fontStill(c,D));wR_fontLive(c,D,t)}finally{c.restore()}};
/* end of the ruins */


/* ================= the Mountain Knocks' special buildings, ruined and working =================
   RUIN_ART / TOWER_ART (+ DTOWER_ART, living only) / WK_ANCHOR for keystone (the Warden's keystone, The Broken Stair; st.pw Seal the gates
   blazes, st.fire pulses), brazier (the clan brazier, The Lamp Halls) and forge (Gorrath's forge, The Door; st.q.ham = the smith's blow, 0..1).
   Origin = the middle of the foot on the ground, y up negative. Still parts go through tw_still (working) or sx5_memo (ruins); what moves is live. */

const wM_K=.45;                                       /* the ground's squash in this view */
function wM_fr(x){x=+x||0;return x-Math.floor(x)}
function wM_h(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function wM_f(c,col){c.fillStyle=sx5_c(col);c.fill()}
function wM_s(c,col,lw){c.strokeStyle=sx5_c(col);c.lineWidth=lw;c.stroke()}
function wM_tq(t,q,k,d){const v=t&&t.q?t.q[k]:undefined;return v==null||!isFinite(+v)?d:+v}
/* the violet of the stage's rune gates */
const wM_RV='170,120,255',wM_RV1='#a07cff',wM_RV2='#e2d4ff';

/* ---------- an octagonal step (a flat face toward us): its three front faces (lit, middle, shade), its top; h0..h1 its height ---------- */
function wM_octV(R,y){const V=[];for(let j=0;j<8;j++){const a=Math.PI/8+j*Math.PI/4;V.push([Math.cos(a)*R,y+Math.sin(a)*R*wM_K])}return V}
function wM_octStep(c,R,h0,h1,C,seed,broken){const T=wM_octV(R,-h1),B=wM_octV(R,-h0);
  /* the silhouette */
  c.beginPath();c.moveTo(T[3][0],T[3][1]);for(const j of[4,5,6,7,0])c.lineTo(T[j][0],T[j][1]);for(const j of[0,1,2,3])c.lineTo(B[j][0],B[j][1]);c.closePath();sx5_s(c,OUT,2.6);
  /* the three faces toward us */
  const FC=[C.sh,C.mid,C.lit];for(let j=0;j<3;j++){poly(c,[T[j][0],T[j][1],T[j+1][0],T[j+1][1],B[j+1][0],B[j+1][1],B[j][0],B[j][1]]);sx5_f(c,FC[j])}
  /* the top */
  c.beginPath();c.moveTo(T[0][0],T[0][1]);for(let j=1;j<8;j++)c.lineTo(T[j][0],T[j][1]);c.closePath();sx5_f(c,C.top);
  /* the joints of the blocks on the faces, a lit lip along the top edges */
  c.beginPath();for(let j=0;j<3;j++){const n=2+(seed+j)%2;for(let i=1;i<=n;i++){const u=i/(n+1)+(wM_h(seed*3+j*7+i)-.5)*.12,x=lerp(T[j][0],T[j+1][0],u),y=lerp(T[j][1],T[j+1][1],u),y2=lerp(B[j][1],B[j+1][1],u);c.moveTo(x,y+.8);c.lineTo(x,y2-.6)}}
  sx5_s(c,'rgba(30,20,48,.4)',1);
  c.beginPath();for(const j of[3,2,1,0])c.lineTo(T[j][0]+(j===3?1.6:0),T[j][1]+1.2);sx5_s(c,'rgba(255,255,255,.22)',1.2);
  c.beginPath();c.moveTo(T[1][0],T[1][1]);c.lineTo(B[1][0],B[1][1]);c.moveTo(T[2][0],T[2][1]);c.lineTo(B[2][0],B[2][1]);c.moveTo(T[0][0],T[0][1]);c.lineTo(T[1][0],T[1][1]);c.lineTo(T[2][0],T[2][1]);c.lineTo(T[3][0],T[3][1]);sx5_s(c,'rgba(43,33,48,.75)',1.3);
  return{T,B}}

/* ---------- chains: links along a quadratic curve, alternating face-on rings and edge-on bars ---------- */
function wM_chainPts(p0,p1,p2,step){const P=[];let L=0,prev=p0;const n=40;const A=[[0,p0]];for(let i=1;i<=n;i++){const p=sx5_q(p0,p1,p2,i/n);L+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);A.push([L,p]);prev=p}
  const N=Math.max(1,Math.round(L/step));for(let k=0;k<=N;k++){const d=L*k/N;let j=1;while(j<A.length-1&&A[j][0]<d)j++;const a=A[j-1],b=A[j],u=b[0]>a[0]?(d-a[0])/(b[0]-a[0]):0;P.push([lerp(a[1][0],b[1][0],u),lerp(a[1][1],b[1][1],u)])}return P}
function wM_chainG(P,r){const R=r||2.2,rings=new Path2D(),bars=new Path2D();
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,ang=Math.atan2(b[1]-a[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1])*.62+R;
    if(i%2===0)rings.ellipse(mx,my,len,R*1.05,ang,0,TAU);else{bars.moveTo(mx-Math.cos(ang)*len,my-Math.sin(ang)*len);bars.lineTo(mx+Math.cos(ang)*len,my+Math.sin(ang)*len)}}
  return{P,rings,bars}}
function wM_chainDraw(c,G,col,hi){c.lineCap='round';c.strokeStyle=sx5_c(OUT);c.lineWidth=3.6;c.stroke(G.rings);c.lineWidth=4.2;c.stroke(G.bars);
  c.strokeStyle=sx5_c(col);c.lineWidth=1.6;c.stroke(G.rings);c.lineWidth=2;c.stroke(G.bars);
  if(hi){c.strokeStyle=sx5_c(hi);c.lineWidth=.7;c.stroke(G.bars)}}
function wM_chain(c,P,col,hi,r){wM_chainDraw(c,wM_chainG(P,r),col,hi)}
/* a chain hung on a curve, its links kept (Path2D) per key so a swaying chain is not rebuilt every frame */
const wM_CHAINS=new Map();
function wM_chainK(key,p0,p1,p2,step,r){let G=wM_CHAINS.get(key);if(!G){G=wM_chainG(wM_chainPts(p0,p1,p2,step),r);if(wM_CHAINS.size>96)wM_CHAINS.clear();wM_CHAINS.set(key,G)}return G}

/* =====================================================================================================
   1. The Warden's keystone
   ===================================================================================================== */

/* a small picture cache of our own for the live figures' few poses (so they do not crowd sx5_memo's shared pictures): drawn once per scale and
   stamped on whole pixels; drawn live while the scale is still gliding (until it has stood 0.3 s), when turned or mirrored, or while REMAP is set */
const wM_MEMO=new Map(),wM_MEMOZ=new Map();let wM_MEMOPX=0;
function wM_memo(c,key,box,fn){const m=c.getTransform(),s=m.a;
  const live=()=>{c.save();try{fn(c)}finally{c.restore()}};
  if(REMAP||m.b||m.c||Math.abs(m.a-m.d)>1e-6||!(s>0))return live();
  const k=key+'|'+s.toFixed(3);let P=wM_MEMO.get(k);
  if(P){wM_MEMO.delete(k);wM_MEMO.set(k,P)}
  else{const now=performance.now(),z=wM_MEMOZ.get(key);if(!z||Math.abs(z[0]-s)>1e-4){wM_MEMOZ.set(key,[s,now]);return live()}if(now-z[1]<300)return live();
    const w=Math.ceil((box[2]-box[0])*s)+4,h=Math.ceil((box[3]-box[1])*s)+4;if(w*h>2e6)return live();
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.setTransform(s,0,0,s,-box[0]*s+2,-box[1]*s+2);x.lineCap='round';x.lineJoin='round';
    x.save();try{fn(x)}finally{x.restore()}
    P={cv,ox:box[0]*s-2,oy:box[1]*s-2,n:w*h};wM_MEMO.set(k,P);wM_MEMOPX+=P.n;
    while(wM_MEMO.size>1&&(wM_MEMO.size>40||wM_MEMOPX>4e6)){const k0=wM_MEMO.keys().next().value;wM_MEMOPX-=wM_MEMO.get(k0).n;wM_MEMO.delete(k0)}}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(P.cv,Math.round(m.e+P.ox),Math.round(m.f+P.oy));c.restore()}
/* =====================================================================================================
   1. The Warden's keystone: a clan stone turned a little so its right side shows, on a three-step octagonal dais; an iron band with a
      rune-lock round its middle; chains from the band to two low bracing stones.
   ===================================================================================================== */
/* clan signs carved on the stone (angular marks, none of them a letter): k 0..7, centred at (x,y), s half the height; added to the path */
function wM_sig(c,k,x,y,s){const m=(a,b)=>c.moveTo(x+a*s,y+b*s),l=(a,b)=>c.lineTo(x+a*s,y+b*s);
  switch(((k%8)+8)%8){
    case 0:m(0,-1);l(.62,0);l(0,1);l(-.62,0);l(0,-1);m(0,-.45);l(0,.45);break;            /* the kin-knot */
    case 1:m(0,1);l(0,-1);m(-.55,-.35);l(0,-1);l(.55,-.35);m(-.45,.6);l(.45,.6);break;    /* the arrow over the stair */
    case 2:m(-.62,-.1);l(0,-.75);l(.62,-.1);m(-.62,.75);l(0,.1);l(.62,.75);break;         /* two peaks */
    case 3:m(-.55,-1);l(.55,-1);l(-.55,1);l(.55,1);l(-.55,-1);break;                       /* the hourglass */
    case 4:m(-.72,.8);l(0,-.85);l(.72,.8);l(-.72,.8);m(0,.08);l(0,.3);break;               /* the mountain */
    case 5:m(-.62,-.95);l(.62,-.95);l(.62,-.4);l(-.62,-.4);l(-.62,-.95);m(0,-.4);l(0,1);break; /* the hammer */
    case 6:m(0,-1);l(.7,0);l(0,1);l(-.7,0);l(0,-1);m(.04,0);l(-.04,0);break;              /* the watching eye */
    default:m(0,1);l(0,-.2);m(-.62,-1);l(-.62,-.35);l(0,0);l(.62,-.35);l(.62,-1);m(0,-.2);l(0,-1)} /* the root */
}
const wM_KS_TH=.45,wM_KS_C=Math.cos(wM_KS_TH),wM_KS_S=Math.sin(wM_KS_TH);
/* a point of the stone: x across, h up, z toward us (turned by wM_KS_TH) */
function wM_ksP(x,h,z){return[x*wM_KS_C-z*wM_KS_S,(x*wM_KS_S+z*wM_KS_C)*wM_K-h]}
/* the stone's courses: [h, half width, half depth] */
const wM_KS_SHAFT=[[21,13.5,7.5],[104,11,6.5]],wM_KS_COL=[[103,13,7.8],[109,13.4,8.1]],wM_KS_HEAD=[[109,12.2,7.6],[137,20.4,9.8]],wM_KS_CAP=[[137,21.6,10.6],[141,21,10.2]];
const wM_KS_STONE={top:'#aaa6c4',lit:'#8783a3',mid:'#6f6b8c',sh:'#4f4b68'};
const wM_KS_DAIS={top:'#a199b2',lit:'#8d869e',mid:'#79738b',sh:'#5c566f'};
function wM_ksHW(h){const a=wM_KS_SHAFT[0],b=wM_KS_SHAFT[1],u=(h-a[0])/(b[0]-a[0]);return[lerp(a[1],b[1],u),lerp(a[2],b[2],u)]}
function wM_ksHH(h){const a=wM_KS_HEAD[0],b=wM_KS_HEAD[1],u=(h-a[0])/(b[0]-a[0]);return[lerp(a[1],b[1],u),lerp(a[2],b[2],u)]}
/* the faces of a frustum between two courses: the front, the right side, and (top) its lid */
function wM_ksFr(c,A,B,C,top,lw){const P=(q,sx,sz)=>wM_ksP(sx*q[1],q[0],sz*q[2]);
  const FL0=P(A,-1,1),FR0=P(A,1,1),BR0=P(A,1,-1),FL1=P(B,-1,1),FR1=P(B,1,1),BR1=P(B,1,-1),BL1=P(B,-1,-1);
  c.beginPath();c.moveTo(FL0[0],FL0[1]);c.lineTo(FR0[0],FR0[1]);c.lineTo(BR0[0],BR0[1]);c.lineTo(BR1[0],BR1[1]);if(top)c.lineTo(BL1[0],BL1[1]);c.lineTo(FL1[0],FL1[1]);c.closePath();sx5_s(c,OUT,lw||2.6);
  poly(c,[FL0[0],FL0[1],FR0[0],FR0[1],FR1[0],FR1[1],FL1[0],FL1[1]]);sx5_f(c,C.mid);
  poly(c,[FR0[0],FR0[1],BR0[0],BR0[1],BR1[0],BR1[1],FR1[0],FR1[1]]);sx5_f(c,C.sh);
  if(top){poly(c,[FL1[0],FL1[1],FR1[0],FR1[1],BR1[0],BR1[1],BL1[0],BL1[1]]);sx5_f(c,C.top)}
  c.beginPath();c.moveTo(FL0[0]+1.4,FL0[1]-1.5);c.lineTo(FL1[0]+1.4,FL1[1]+1.5);sx5_s(c,'rgba(255,255,255,.22)',1.8);
  c.beginPath();c.moveTo(FR0[0],FR0[1]);c.lineTo(FR1[0],FR1[1]);if(top){c.lineTo(FL1[0],FL1[1]);c.moveTo(FR1[0],FR1[1]);c.lineTo(BR1[0],BR1[1])}sx5_s(c,'rgba(43,33,48,.7)',1.2);
  return{FL0,FR0,BR0,FL1,FR1,BR1,BL1}}
/* the front face's frame at height h (to carve on it): x across the face, y down */
function wM_ksFace(c,h,z){const p=wM_ksP(0,h,z);c.transform(wM_KS_C,wM_KS_S*wM_K,0,1,p[0],p[1])}
/* the signs carved down the shaft [x on the face, h, sign, size] and the warden's seal on the head */
const wM_KS_RUNES=[[0,33,3,4.6],[0,47,0,4.8],[0,82,5,4.6],[0,95,4,4.4]];
function wM_ksRunePath(c){c.beginPath();for(const r of wM_KS_RUNES){const hw=wM_ksHW(r[1]);c.save();wM_ksFace(c,r[1],hw[1]);wM_sig(c,r[2],r[0],0,r[3]);c.restore()}}
function wM_ksSeal(c,R){const h=123,hw=wM_ksHH(h);c.save();wM_ksFace(c,h,hw[1]);c.moveTo(R,0);c.arc(0,0,R,0,TAU);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;c.moveTo(Math.cos(a)*R,Math.sin(a)*R);c.lineTo(Math.cos(a)*(R+2.6),Math.sin(a)*(R+2.6))}wM_sig(c,6,0,0,R*.62);c.restore()}

/* the zigzag of the mountain folds carved round a step's riser (faces 0..2 of an octagon step) */
function wM_zig(c,S,inset){const T=S.T,B=S.B;for(let j=0;j<3;j++){const n=7;for(let i=0;i<=n;i++){const u=i/n,x=lerp(T[j][0],T[j+1][0],u),yt=lerp(T[j][1],T[j+1][1],u)+inset,yb=lerp(B[j][1],B[j+1][1],u)-inset;i?c.lineTo(x,i%2?yt:yb):c.moveTo(x,yb)}}}
function wM_ksDais(c,ruin){
  const s1=wM_octStep(c,60,0,7,wM_KS_DAIS,3),s2=wM_octStep(c,48,7,14,wM_KS_DAIS,5),s3=wM_octStep(c,36,14,21,wM_KS_DAIS,8);
  /* the top step's riser carved with the mountain's folds */
  c.beginPath();wM_zig(c,s3,1.8);sx5_s(c,'rgba(30,20,48,.55)',1.1);c.save();c.translate(.5,.8);c.beginPath();wM_zig(c,s3,1.8);sx5_s(c,'rgba(255,255,255,.12)',.8);c.restore();
  /* worn hollows on the treads, chisel marks, lichen */
  sx5_dots(c,[[-30,14,5,1],[22,15,6,1.1],[-6,6,6,1],[8,-22,8,1.4]],'rgba(255,255,255,.08)');
  c.beginPath();for(let i=0;i<14;i++){const a=wM_h(i+70)*Math.PI*.9+Math.PI*.05,r=lerp(38,58,wM_h(i+90)),x=Math.cos(a)*r,y=Math.sin(a)*r*wM_K-7;if(r<47&&y>0)continue;c.moveTo(x,y);c.lineTo(x+1.6,y-.6)}sx5_s(c,'rgba(30,20,48,.3)',.9);
  sx5_dots(c,[[-46,17,2.2,1.2],[-43.6,18,1.4,.9],[50,10,1.8,1],[33,22,1.6,.9],[-14,-20,1.4,.8],[-57,4,1.6,1]],'#3fae9a');sx5_dots(c,[[-46.4,16.6,.8,.5],[49.6,9.6,.7,.4]],'#9ff2df');
  c.beginPath();c.moveTo(-36,14);c.lineTo(-33,19);c.lineTo(-35,23);c.moveTo(18,8);c.lineTo(21,12);c.moveTo(40,-2);c.lineTo(44,4);c.lineTo(42,9);
  if(ruin){c.moveTo(-10,1);c.lineTo(-6,6);c.lineTo(-9,10);c.lineTo(-5,16);c.moveTo(12,-1);c.lineTo(9,4);c.lineTo(13,9);c.moveTo(-50,4);c.lineTo(-44,8);c.lineTo(-46,13);c.moveTo(26,16);c.lineTo(30,20);c.lineTo(28,24);c.moveTo(-22,-6);c.lineTo(-17,-3);c.lineTo(-19,2)}
  sx5_s(c,'rgba(30,20,48,.55)',1.2);
  return{s1,s2,s3}}
/* a low bracing stone with an iron eye and ring on its top (side -1 left, 1 right); returns where the chain hooks on */
function wM_ksBrace(c,side,ruin){const x=side*82,y=3,i=side;
  c.beginPath();c.moveTo(x-14,y+7);c.lineTo(x+14,y+7);c.lineTo(x+13+(i>0?2:0),y-5);c.lineTo(x+(i>0?6:3),y-15);c.lineTo(x-(i>0?3:6),y-15);c.lineTo(x-13-(i<0?2:0),y-5);c.closePath();fs(c,'#76708c',OUT,2.4);
  poly(c,[x-13-(i<0?2:0),y-5,x+13+(i>0?2:0),y-5,x+(i>0?6:3),y-15,x-(i>0?3:6),y-15]);sx5_f(c,'#9c96b0');
  poly(c,[x+5,y+7,x+14,y+7,x+13+(i>0?2:0),y-5,x+5,y-5]);sx5_f(c,'rgba(30,20,48,.3)');
  c.beginPath();c.moveTo(x-13,y-4.4);c.lineTo(x+13,y-4.4);sx5_s(c,'rgba(43,33,48,.6)',1.1);
  c.beginPath();c.moveTo(x-12,y-3.4);c.lineTo(x-12,y+5.6);sx5_s(c,'rgba(255,255,255,.18)',1.4);
  c.beginPath();wM_sig(c,i>0?2:4,x-1,y+1.4,3.4);sx5_s(c,'rgba(30,20,48,.55)',1.3);
  sx5_dots(c,[[x-9,y+5,2,1],[x+10,y-8,1.6,.8]],'#3fae9a');
  const rx=x-i*2,ry=y-10;c.beginPath();c.ellipse(rx,ry,3.6,1.7,0,0,TAU);fs(c,'#3c3846',OUT,1.3);
  if(!ruin||i<0){c.beginPath();c.ellipse(rx-i,ry-4.2,4.6,5.4,i*.4,0,TAU);sx5_s(c,OUT,3.8);sx5_s(c,'#5c5668',1.9);c.beginPath();c.ellipse(rx-i,ry-4.2,4.6,5.4,i*.4,Math.PI*1.05,Math.PI*1.5);sx5_s(c,'rgba(220,220,245,.45)',.9)}
  else{c.beginPath();c.ellipse(rx+2.6,ry+1.2,5.4,2.3,.2,0,TAU);sx5_s(c,OUT,3.8);sx5_s(c,'#5c5668',1.9)}
  return[rx-i*1.6,ry-8.6]}
/* the band round the middle with its rivets; the shackles; returns where the chains hang */
function wM_ksBand(c){const h0=61.5,h1=71,A=wM_ksHW(h0),B=wM_ksHW(h1);
  const F=wM_ksFr(c,[h0,A[0]+1.5,A[1]+1.5],[h1,B[0]+1.5,B[1]+1.5],{mid:'#4a4656',sh:'#34303e',top:'#5c5668'},false,2);
  c.beginPath();c.moveTo(F.FL1[0]+1,F.FL1[1]+1.2);c.lineTo(F.FR1[0],F.FR1[1]+1.2);c.lineTo(F.BR1[0],F.BR1[1]+1.2);sx5_s(c,'rgba(210,210,235,.42)',1);
  c.beginPath();c.moveTo(F.FL0[0]+1,F.FL0[1]-1.4);c.lineTo(F.FR0[0],F.FR0[1]-1.4);sx5_s(c,'rgba(10,6,20,.35)',1);
  const hw=wM_ksHW(66.2),RV=[];for(const u of[-.84,-.56,.56,.84]){const p=wM_ksP(u*(hw[0]+1.5),66.2,hw[1]+1.5);RV.push([p[0],p[1],1.2])}
  for(const v of[-.45,.4]){const p=wM_ksP(hw[0]+1.5,66.2,v*(hw[1]+1.5));RV.push([p[0],p[1],.9,1.15])}
  sx5_blobs(c,RV,'#8a8698',1);sx5_dots(c,RV.map(q=>[q[0]-.35,q[1]-.4,.45]),'#d0ccdc');
  return wM_ksShackles(c)}
function wM_ksShackles(c){const A=wM_ksHW(62),L=wM_ksP(-(A[0]+2.2),66.2,A[1]+1),R=wM_ksP(A[0]+2.2,66.2,0);
  if(c){c.beginPath();c.ellipse(L[0]-2,L[1]+2.8,3.2,4.2,.5,0,TAU);c.moveTo(R[0]+5.4,R[1]+2.8);c.ellipse(R[0]+2.2,R[1]+2.8,3.2,4.2,-.5,0,TAU);sx5_s(c,OUT,3.6);sx5_s(c,'#5c5668',1.7)}
  return{L:[L[0]-3.4,L[1]+6],R:[R[0]+3.4,R[1]+6]}}
/* the lock: a keyhole-shaped rune plate (its round's middle is the anchor); face coordinates, y down */
function wM_ksLockPath(c){c.beginPath();c.moveTo(-4.8,-1.2);c.arc(0,-4.8,7.6,Math.PI*.7,Math.PI*2.3);c.lineTo(4.8,-1.2);c.lineTo(6.8,10.6);c.quadraticCurveTo(0,13,-6.8,10.6);c.closePath()}
function wM_ksLockAt(c,ruin){const hw=wM_ksHW(66.2);wM_ksFace(c,70.4,hw[1]+2.2);if(ruin){c.translate(1.4,2.2);c.rotate(.3)}}
function wM_ksLock(c,ruin){c.save();wM_ksLockAt(c,ruin);
  wM_ksLockPath(c);fs(c,ruin?'#4a4250':'#5e4a34',OUT,2.1);
  c.save();wM_ksLockPath(c);c.clip();c.beginPath();c.arc(0,-4.8,7.6,Math.PI*.9,Math.PI*1.6);c.moveTo(-6.8,10.6);c.lineTo(-4.8,-1.2);sx5_s(c,ruin?'rgba(200,190,170,.35)':'#f0c95c',2.2);
  c.beginPath();c.arc(0,-4.8,7.6,Math.PI*1.9,Math.PI*2.4);c.moveTo(6.8,10.6);c.lineTo(4.8,-1.2);sx5_s(c,'rgba(20,10,10,.4)',2);c.restore();
  c.beginPath();c.arc(0,-4.8,5,0,TAU);sx5_s(c,ruin?'#2e2a36':'#2a1e22',1.5);
  c.beginPath();wM_ksLockSign(c);sx5_s(c,'#1c1622',1.7);
  sx5_dots(c,[[-4.6,9,1],[4.6,9,1],[0,-11.4,.9]],ruin?'#7a7486':'#e2b84d');
  if(ruin){c.beginPath();c.moveTo(-3,-12);c.lineTo(-1,-6);c.lineTo(-3.4,-1);c.lineTo(-1.6,4);c.lineTo(-2.6,9);sx5_s(c,OUT,1.4)}
  c.restore()}
function wM_ksLockSign(c){wM_sig(c,0,0,-4.8,3.1);c.moveTo(0,2);c.lineTo(0,8.4)}

/* the shaft, the collar, the head and its cap; carvings, chisel marks, lichen (whole) - or the snapped stump (ruin) */
function wM_ksStone(c,ruin){const SC=wM_KS_STONE;
  if(!ruin){wM_ksFr(c,wM_KS_SHAFT[0],wM_KS_SHAFT[1],SC,false);
    wM_ksTexture(c,26,102);
    wM_ksFr(c,wM_KS_COL[0],wM_KS_COL[1],{mid:'#7f7b9c',sh:'#5a5674',top:'#a8a4be'},false,2.2);
    wM_ksFr(c,wM_KS_HEAD[0],wM_KS_HEAD[1],SC,false);
    wM_ksFr(c,wM_KS_CAP[0],wM_KS_CAP[1],{mid:'#7f7b9c',sh:'#5a5674',top:SC.top},true,2.4);
    /* a carved border round the head's face, its lit lower lip */
    const B=[wM_ksP(-10.2,112,7.9),wM_ksP(10.2,112,7.9),wM_ksP(17.2,134,9.4),wM_ksP(-17.2,134,9.4)];
    poly(c,[B[0][0],B[0][1],B[1][0],B[1][1],B[2][0],B[2][1],B[3][0],B[3][1]]);sx5_s(c,'rgba(30,20,48,.5)',1.3);
    c.beginPath();c.moveTo(B[0][0]+.6,B[0][1]+1);c.lineTo(B[1][0]+.6,B[1][1]+1);c.lineTo(B[2][0]+.6,B[2][1]+1);sx5_s(c,'rgba(255,255,255,.14)',.9);
    /* a groove under the collar */
    const g0=wM_ksP(-11.2,99,6.6),g1=wM_ksP(11.2,99,6.6),g2=wM_ksP(11.2,99,-6.6);c.beginPath();c.moveTo(g0[0],g0[1]);c.lineTo(g1[0],g1[1]);c.lineTo(g2[0],g2[1]);sx5_s(c,'rgba(30,20,48,.45)',1.2)}
  else{/* the stump, snapped across above the band: a tall jag on the left, the raw break seen from above */
    const P=(sx,h,sz)=>{const hw=wM_ksHW(h);return wM_ksP(sx*hw[0],h,sz*hw[1])};
    const top=[[-1,93],[-.72,101],[-.46,95],[-.18,98],[.12,89],[.45,92],[.75,86],[1,88]],side=[[1,88],[.3,85],[-.4,90],[-1,84]];
    const FL0=P(-1,21,1),FR0=P(1,21,1),BR0=P(1,21,-1);
    c.beginPath();c.moveTo(FL0[0],FL0[1]);c.lineTo(FR0[0],FR0[1]);c.lineTo(BR0[0],BR0[1]);for(let k=side.length-1;k>=0;k--){const p=P(1,side[k][1],side[k][0]);c.lineTo(p[0],p[1])}
    for(let k=top.length-1;k>=0;k--){const p=P(top[k][0],top[k][1],1);c.lineTo(p[0],p[1])}c.closePath();sx5_s(c,OUT,2.6);
    c.beginPath();c.moveTo(FL0[0],FL0[1]);c.lineTo(FR0[0],FR0[1]);for(let k=top.length-1;k>=0;k--){const p=P(top[k][0],top[k][1],1);c.lineTo(p[0],p[1])}c.closePath();sx5_f(c,SC.mid);
    c.beginPath();c.moveTo(FR0[0],FR0[1]);c.lineTo(BR0[0],BR0[1]);for(let k=side.length-1;k>=0;k--){const p=P(1,side[k][1],side[k][0]);c.lineTo(p[0],p[1])}c.closePath();sx5_f(c,SC.sh);
    wM_ksTexture(c,26,84);
    /* the break's raw face, pale, seen from above */
    c.beginPath();for(let k=0;k<top.length;k++){const p=P(top[k][0],top[k][1],1);k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(const q of side){const p=P(1,q[1],q[0]);c.lineTo(p[0],p[1])}
    for(const q of[[.2,91,-1],[-.6,93,-1],[-1,90,-.2]]){const p=P(q[0],q[1],q[2]);c.lineTo(p[0],p[1])}c.closePath();fs(c,'#a8a3bc',OUT,1.6);
    c.beginPath();for(const L of[[[-.6,96,.4],[-.1,94,0],[.3,90,-.3]],[[-.9,93,-.5],[-.5,95,-.7]]]){L.forEach((q,k)=>{const p=P(q[0],q[1],q[2]);k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])})}sx5_s(c,'rgba(40,30,60,.5)',1);
    c.beginPath();const l0=P(-1,22,1),l1=P(-1,92,1);c.moveTo(l0[0]+1.4,l0[1]-1.5);c.lineTo(l1[0]+1.4,l1[1]+1.5);sx5_s(c,'rgba(255,255,255,.2)',1.8);
    const e0=P(1,21,1),e1=P(1,87,1);c.beginPath();c.moveTo(e0[0],e0[1]);c.lineTo(e1[0],e1[1]);sx5_s(c,'rgba(43,33,48,.7)',1.2);
    c.beginPath();const k0=P(.12,89,1),k1=P(-.2,79,1),k2=P(.15,72,1),k3=P(-.15,50,1),k4=P(.1,40,1);c.moveTo(k0[0],k0[1]);c.lineTo(k1[0],k1[1]);c.lineTo(k2[0],k2[1]);c.moveTo(k2[0]+.4,k2[1]+11);c.lineTo(k3[0],k3[1]);c.lineTo(k4[0],k4[1]);sx5_s(c,OUT,1.5)}
  /* the carved signs: the groove, its lit lower lip */
  c.save();c.translate(.6,.9);wM_ksRunePath(c);sx5_s(c,'rgba(255,255,255,.2)',1.9);c.restore();
  wM_ksRunePath(c);sx5_s(c,ruin?'#3a3548':'#29253a',2.1);
  if(!ruin){c.save();c.translate(.6,.9);wM_ksSeal(c,7.6);sx5_s(c,'rgba(255,255,255,.2)',1.9);c.restore();wM_ksSeal(c,7.6);sx5_s(c,'#29253a',2.3)}
  else{/* chips knocked out of the signs and the edges */const CH=[[-1,40,1],[1,57,-1],[-1,29,1],[-1,76,1]];c.beginPath();for(const q of CH){const hw=wM_ksHW(q[1]);const p=wM_ksP(q[0]*hw[0],q[1],hw[1]);c.moveTo(p[0],p[1]);c.lineTo(p[0]+q[2]*3.2,p[1]+2);c.lineTo(p[0]+q[2]*.6,p[1]+5.2);c.closePath()}fs(c,'#a8a3bc',OUT,1)}
  sx5_dots(c,[[-9,-27,2.2,1.3],[-12,-46,1.5,1],[5,-30,1.3,.8],[-13,-90,1.2,.8]],'rgba(63,174,154,.85)');sx5_dots(c,[[-9.6,-27.6,.8,.5]],'#9ff2df');
  if(!ruin)sx5_dots(c,[[-15,-118,1.5,.9],[9,-113,1,.7]],'rgba(63,174,154,.75)')}
/* chisel marks and specks over the shaft's front between two heights */
function wM_ksTexture(c,h0,h1){c.beginPath();for(let i=0;i<22;i++){const h=lerp(h0,h1,wM_h(i+5)),hw=wM_ksHW(h),u=(wM_h(i+17)*2-1)*.8;if(h>60&&h<73)continue;const p=wM_ksP(u*hw[0],h,hw[1]);c.moveTo(p[0],p[1]);c.lineTo(p[0]+1.8,p[1]+.6)}sx5_s(c,'rgba(30,20,48,.28)',.9);
  sx5_dots(c,[0,1,2,3,4,5,6,7,8,9].map(i=>{const h=lerp(h0,h1,wM_h(i+31)),hw=wM_ksHW(h),p=wM_ksP((wM_h(i+43)*2-1)*.85*hw[0],h,hw[1]);return[p[0],p[1],.7]}),'rgba(255,255,255,.14)')}

/* the glowing signs and seal (live), in the gates' violet: a soft wide pass, the colour, a white-violet core */
function wM_ksGlow(c,a,blaze){
  c.save();c.globalCompositeOperation='lighter';wM_ksRunePath(c);wM_ksSeal(c,7.6);sx5_s(c,'rgba('+wM_RV+','+(.42*a+.25*blaze).toFixed(3)+')',4.8+blaze*2.4);c.restore();
  wM_ksRunePath(c);wM_ksSeal(c,7.6);sx5_s(c,blaze>.5?'#d8c4ff':wM_RV1,1.6);sx5_s(c,blaze>0?'rgba(255,255,255,'+(.55+.45*blaze).toFixed(3)+')':wM_RV2,.75)}
/* glyphs round the head on an ellipse; back = only those behind */
function wM_ksOrbit(c,t,back,n,R,ry,spd,size,a,cy,blaze,K){const L=[];for(let i=0;i<n;i++){const g=t*spd+i*TAU/n,s=Math.sin(g);if((s<0)!==back)continue;L.push([Math.cos(g)*R,cy+s*ry,K?K[i%K.length]:i])}
  if(!L.length)return;
  c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const q of L)wM_sig(c,q[2],q[0],q[1],size);sx5_s(c,'rgba('+wM_RV+','+((back?.22:.38)*a).toFixed(3)+')',4+blaze*2);c.restore();
  c.beginPath();for(const q of L)wM_sig(c,q[2],q[0],q[1],size);sx5_s(c,back?'#7c58c8':wM_RV1,1.7);sx5_s(c,blaze>0?'#ffffff':back?'#b49cf0':wM_RV2,.75)}

function wM_keystone(c,st){const t=+st.t||0,fire=clamp(+st.fire||0,0,1),pw=clamp(+st.pw||0,0,1);c.lineJoin='round';c.lineCap='round';
  const p=.5+.5*Math.sin(t*2.2),a=.55+.3*p+fire*.5+pw*.6,blaze=Math.max(pw,fire*.7),cy=-125;
  tw_still(c,'wM_ksBase',c=>{c.lineJoin='round';c.lineCap='round';
    c.fillStyle='rgba(16,10,30,.32)';ell(c,0,6,98,31);c.fill();
    wM_ksDais(c,false);glow(c,-64,4,22,'160,90,255',.26);
    wM_crystals(c,-64,13,[[-4,0,14,4,-.3],[3,0,21,5,.08],[9,1,11,3.4,.5]]);wM_crystals(c,60,-13,[[-3,0,12,3.6,-.2],[4,0,17,4.2,.25]]);
    wM_shrooms(c,54,25,[[0,0,13,6,-2],[7,1,8,4.4,3],[-6,2,6,3.4,-3]])});
  const RL=wM_stillR(c,'wM_ksBrL',x=>wM_ksBrace(x,-1,false))||[-78.4,-15.6],RR=wM_stillR(c,'wM_ksBrR',x=>wM_ksBrace(x,1,false))||[78.4,-15.6];
  /* the crystals' and the candles' light on the floor */
  wM_ksOrbit(c,t,true,3,34,9,.7,4.4,a,cy,0,[0,4,6]);if(pw>0)wM_ksOrbit(c,t,true,10,45,12,2.6,3.8,pw,cy+3,pw,[1,2,3,5,7]);
  tw_still(c,'wM_ksStone',c=>{c.lineJoin='round';c.lineCap='round';wM_ksStone(c,false)});
  const SH=wM_stillR(c,'wM_ksBand',x=>wM_ksBand(x))||wM_ksShackles(null);
  tw_still(c,'wM_ksLock',c=>{c.lineJoin='round';c.lineCap='round';wM_ksLock(c,false)});
  glow(c,-2,-70,26+fire*16+pw*22,wM_RV,.3*a);glow(c,-2,cy+2,32+pw*26,wM_RV,.28*a);
  wM_ksGlow(c,a,blaze);
  /* the lock's sign, and while sealing the whole plate shines */
  c.save();wM_ksLockAt(c,false);c.beginPath();wM_ksLockSign(c);
  c.save();c.globalCompositeOperation='lighter';sx5_s(c,'rgba('+wM_RV+','+(.5*a).toFixed(3)+')',3.6);c.restore();sx5_s(c,blaze>.3?'#ffffff':wM_RV2,1.1);
  if(pw>0){c.save();c.globalCompositeOperation='lighter';wM_ksLockPath(c);c.fillStyle='rgba(225,210,255,'+(.55*pw).toFixed(3)+')';c.fill();c.restore()}c.restore();
  if(pw>0){glow(c,-2,-70,16,'255,250,255',.6*pw);
    /* the lock still reads as a lock in its blaze: its rim and its sign, violet on the white */
    c.save();wM_ksLockAt(c,false);wM_ksLockPath(c);c.restore();sx5_s(c,'rgba(150,100,240,'+(.7*pw).toFixed(3)+')',1.2);
    c.save();wM_ksLockAt(c,false);c.beginPath();wM_ksLockSign(c);c.restore();sx5_s(c,'rgba(110,60,210,'+(.85*pw).toFixed(3)+')',1.5)}
  /* the chains: a little slack, swaying; taut and lit while sealing; a shimmer runs down each */
  const sag=Math.round((1-pw)*(8.5+Math.sin(t*1.3)*.7)*2)/2;
  for(let s=0;s<2;s++){const p0=s?SH.R:SH.L,p2=s?RR:RL,p1=[(p0[0]+p2[0])/2,(p0[1]+p2[1])/2+sag*1.7];const G=wM_chainK('ks'+s+'|'+sag,p0,p1,p2,3.5,2.1),P=G.P;wM_chainDraw(c,G,'#5c5668','rgba(220,220,245,.5)');
    c.save();c.globalCompositeOperation='lighter';
    if(pw>0){c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const q of P)c.lineTo(q[0],q[1]);sx5_s(c,'rgba('+wM_RV+','+(.45*pw).toFixed(3)+')',3);sx5_s(c,'rgba(240,230,255,'+(.5*pw).toFixed(3)+')',.8)}
    const u=wM_fr(t*.42+s*.5),k=Math.floor(u*(P.length-1));glow(c,P[k][0],P[k][1],7+pw*4,wM_RV,.75);c.restore()}
  wM_ksOrbit(c,t,false,3,34,9,.7,4.4,a,cy,0,[0,4,6]);if(pw>0)wM_ksOrbit(c,t,false,10,45,12,2.6,3.8,pw,cy+3,pw,[1,2,3,5,7]);
  /* a walker rune-struck: a quick ring of light out of the lock */
  if(fire>0){const u=1-fire;c.save();c.globalCompositeOperation='lighter';c.beginPath();c.ellipse(-2,-67,8+u*36,(8+u*36)*.72,0,0,TAU);sx5_s(c,'rgba(226,212,255,'+(fire*.9).toFixed(3)+')',2.6*fire+.6);c.restore();glow(c,-2,-67,32,wM_RV,.6*fire)}
  wM_candles(c,t,[[-30,8.6],[-23,12],[35,13.4],[25,1.4]]);
  c.beginPath();for(let i=0;i<5;i++){const u=wM_fr(t*.3+wM_h(i+3)),x=(wM_h(i+11)-.5)*40+Math.sin(t*1.4+i)*3,y=-30-u*110,r=1.3*(1-u)+.35;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}sx5_f(c,'rgba(215,195,255,'+(.75*a).toFixed(3)+')')}
/* tw_still that hands back what fn returned when it was drawn (null when a picture was stamped) */
function wM_stillR(c,id,fn){let r=null;tw_still(c,id,x=>{x.lineJoin='round';x.lineCap='round';r=fn(x)});return r}

/* violet crystals [dx, dy, length, half width, lean] from (x,y) */
function wM_crystals(c,x,y,L){for(const k of L){c.save();c.translate(x+k[0],y+k[1]);c.rotate(k[4]);const len=k[2],w=k[3];
  poly(c,[-w,0,-w*.8,-len*.75,0,-len,w*.8,-len*.75,w,0]);fs(c,'#7a4ad0',OUT,1.5);poly(c,[-w*.8,-len*.75,0,-len,0,0,-w,0]);sx5_f(c,'#a87aff');poly(c,[0,-len,w*.8,-len*.75,w,0,w*.3,0]);sx5_f(c,'#5a32a0');
  line(c,-w*.5,-len*.2,-w*.35,-len*.7,'rgba(255,240,255,.75)',1);c.restore()}}
/* cave mushrooms [dx, dy, height, cap radius, lean] */
function wM_shrooms(c,x,y,L){for(const q of L){const bx=x+q[0],by=y+q[1],h=q[2],R=q[3],cx=bx+q[4],cyy=by-h;
  c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+q[4]*.2,by-h*.5,cx,cyy);sx5_s(c,OUT,R*.5+2.4);sx5_s(c,'#d9efe6',R*.5);
  c.beginPath();c.moveTo(cx-R,cyy+R*.15);c.bezierCurveTo(cx-R,cyy-R*.95,cx+R,cyy-R*.95,cx+R,cyy+R*.15);c.quadraticCurveTo(cx,cyy-R*.1,cx-R,cyy+R*.15);c.closePath();fs(c,'#2fb3a4',OUT,1.5);
  c.beginPath();c.moveTo(cx-R*.75,cyy-R*.1);c.quadraticCurveTo(cx-R*.6,cyy-R*.62,cx-R*.05,cyy-R*.68);c.quadraticCurveTo(cx-R*.45,cyy-R*.4,cx-R*.75,cyy-R*.1);c.closePath();sx5_f(c,'#7ff0dc');
  sx5_dots(c,[[cx+R*.3,cyy-R*.4,R*.12],[cx-R*.1,cyy-R*.15,R*.1]],'#dcfff6')}}
/* votive candles, live flames */
function wM_candles(c,t,L){c.beginPath();for(const q of L)c.rect(q[0]-1.6,q[1]-5.4,3.2,5.4);fs(c,'#ece2c8',OUT,1.1);
  c.beginPath();for(const q of L){c.moveTo(q[0]+.5,q[1]-5);c.lineTo(q[0]+.5,q[1]-.6)}sx5_s(c,'rgba(140,110,80,.4)',.7);
  for(let i=0;i<L.length;i++){const q=L[i],f=.8+.2*Math.sin(t*13+i*2.1)*Math.sin(t*7+i);if(i%2===0)glow(c,q[0]+3,q[1]-7,12,'255,190,110',.42*f);
    c.beginPath();c.moveTo(q[0]-1.3,q[1]-5.8);c.quadraticCurveTo(q[0]-1.2,q[1]-8.4,q[0]+Math.sin(t*9+i)*.6,q[1]-5.8-4.8*f);c.quadraticCurveTo(q[0]+1.2,q[1]-8.4,q[0]+1.3,q[1]-5.8);c.closePath();sx5_f(c,'#ffcf6a');
    ell(c,q[0],q[1]-6.8,.6,1.3);sx5_f(c,'#fff6d8')}}

/* ---------- the ruin ---------- */
function wM_keystoneRuin(c,st){const t=+st.t||0;c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wM_ruinKS',[-104,-112,104,40],c=>{c.lineJoin='round';c.lineCap='round';
    c.fillStyle='rgba(16,10,30,.32)';ell(c,0,6,98,31);c.fill();
    wM_ksDais(c,true);
    /* the right brace and its chain, broken, lying slack in the dust */
    const BR=wM_ksBrace(c,1,true),BL=wM_ksBrace(c,-1,true);
    wM_chain(c,wM_chainPts([BR[0]+2.6,BR[1]+9.6],[BR[0]-8,BR[1]+24],[BR[0]-30,BR[1]+21],3.5),'#575163','rgba(200,200,220,.3)',2.1);
    wM_ksStone(c,true);
    const SH=wM_ksBand(c);wM_ksLock(c,true);
    /* the left chain hangs from its shackle and lies broken on the steps; a short end from the left ring */
    wM_chain(c,wM_chainPts(SH.L,[SH.L[0]-7,SH.L[1]+38],[SH.L[0]-24,SH.L[1]+58],3.5),'#575163','rgba(200,200,220,.3)',2.1);
    wM_chain(c,wM_chainPts(BL,[BL[0]+9,BL[1]+12],[BL[0]+19,BL[1]+15],3.5),'#575163','rgba(200,200,220,.3)',2.1);
    /* chips and rubble round the stump and the lost corner of the bottom step */
    sx5_lumps(c,[[50,23,5],[59,17,4],[44,28,3.4],[-58,22,4],[-20,28,3.6],[67,9,3],[14,-14,3],[-16,-15,2.6]],'#7a7490',2,7);
    sx5_lumps(c,[[49,21.6,2.4],[58,15.6,2],[-58.6,20.6,2],[13.4,-15.4,1.4]],'#a29cb6',0,9);
    /* a candle knocked over, its wax spilt; a miner's pick with its haft snapped */
    c.save();c.translate(-27,10);c.rotate(1.35);rr(c,-1.6,-5.4,3.2,5.4,.6);fs(c,'#d8cfb4',OUT,1.1);c.restore();sx5_dots(c,[[-24,11.4,2.6,.9]],'#e0d6bc');
    wM_pick(c,-40,17,-.2,true);
    /* the toppled top on the right, across the bottom step */
    wM_ksFallen(c);
    sx5_dots(c,[[-20,9,7,1.2],[30,12,8,1.2],[-4,-2,6,1]],'rgba(190,180,210,.12)')});
  /* live: a dying spark in the lock's sign now and then; dust motes drifting down */
  const g=Math.pow(Math.max(0,Math.sin(t*.9)),12)*.9+.1*Math.pow(Math.sin(t*2.3),2);
  if(g>.02){c.save();wM_ksLockAt(c,true);c.beginPath();wM_ksLockSign(c);c.restore();sx5_s(c,'rgba(200,170,255,'+(.85*g).toFixed(3)+')',1.1);glow(c,0,-69,12,wM_RV,.5*g)}
  c.beginPath();for(let i=0;i<4;i++){const u=wM_fr(t*.07+wM_h(i+40)),x=(wM_h(i+44)-.5)*120+Math.sin(t*.8+i*2)*5,y=-110+u*120,r=.9;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}sx5_f(c,'rgba(220,210,240,'+(.5).toFixed(2)+')')}
/* the stone's top lying on its side across the bottom step: the head's face toward us (its seal), the side that was on the right now up */
function wM_ksFallen(c){const SC=wM_KS_STONE,K=wM_K,ph=-.3,ux=Math.cos(ph),uy=Math.sin(ph)*K,wx=-Math.sin(ph),wy=Math.cos(ph)*K,ox=30,oy=21;
  /* it lies face up: s along it from the break (0) to the cap (57), w across (+ toward us), v up (the stone's old depth) */
  const P=(s,w,v)=>[ox+s*ux+w*wx,oy+s*uy+w*wy-v];
  const HW=s=>s<19?lerp(11,10.6,s/19):s<25?13.2:s<53?lerp(12.2,20.4,(s-25)/28):21.4,DD=s=>2*(s<19?6.6:s<25?8:s<53?lerp(7.6,9.8,(s-25)/28):10.4);
  const S=[0,19,19.01,25,25.01,53,53.01,57];
  /* the front side (toward us) and the cap's end, the top face with the seal */
  c.beginPath();let p=P(0,HW(0),0);c.moveTo(p[0],p[1]);for(const s of S){p=P(s,HW(s),0);c.lineTo(p[0],p[1])}p=P(57,-HW(57),0);c.lineTo(p[0],p[1]);p=P(57,-HW(57),DD(57));c.lineTo(p[0],p[1]);
  for(let i=S.length-1;i>=0;i--){p=P(S[i],-HW(S[i]),DD(S[i]));c.lineTo(p[0],p[1])}p=P(0,HW(0),DD(0));c.lineTo(p[0],p[1]);c.closePath();sx5_s(c,OUT,2.8);
  const quad=(a,b)=>{c.beginPath();for(let i=0;i<a.length;i++){const q=a[i];i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}for(let i=b.length-1;i>=0;i--)c.lineTo(b[i][0],b[i][1]);c.closePath()};
  quad(S.map(s=>P(s,HW(s),0)),S.map(s=>P(s,HW(s),DD(s))));sx5_f(c,SC.sh);
  quad([P(57,HW(57),0),P(57,-HW(57),0)],[P(57,HW(57),DD(57)),P(57,-HW(57),DD(57))]);sx5_f(c,'#3e3a54');
  quad(S.map(s=>P(s,HW(s),DD(s))),S.map(s=>P(s,-HW(s),DD(s))));sx5_f(c,SC.mid);
  /* the old corners and steps */
  c.beginPath();for(const s of[19,25,53]){const a=P(s,HW(s)+.01,0),b=P(s,HW(s),DD(s)),d=P(s,-HW(s),DD(s));c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1])}
  p=P(0,HW(0),DD(0));c.moveTo(p[0],p[1]);for(const s of S){p=P(s,HW(s),DD(s));c.lineTo(p[0],p[1])}p=P(57,HW(57),0);c.moveTo(p[0],p[1]);p=P(57,HW(57),DD(57));c.lineTo(p[0],p[1]);sx5_s(c,'rgba(43,33,48,.7)',1.2);
  c.beginPath();p=P(1,-HW(1)+1,DD(1));c.moveTo(p[0],p[1]);for(const s of[18,26,52]){p=P(s,-HW(s)+1,DD(s));c.lineTo(p[0],p[1])}sx5_s(c,'rgba(255,255,255,.2)',1.4);
  c.beginPath();c.moveTo(...P(19,HW(19),DD(19)));c.lineTo(...P(19,-HW(19),DD(19)));c.lineTo(...P(25,-HW(25),DD(25)));c.lineTo(...P(25,HW(25),DD(25)));c.closePath();sx5_f(c,'rgba(255,255,255,.08)');
  /* the break at the near end: raw, pale, jagged */
  c.beginPath();c.moveTo(...P(0,HW(0),0));c.lineTo(...P(-2,HW(0)*.5,DD(0)*.3));c.lineTo(...P(1,0,DD(0)*.15));c.lineTo(...P(-3,-HW(0)*.4,DD(0)*.5));c.lineTo(...P(0,-HW(0),DD(0)));c.lineTo(...P(2,-HW(0)*.2,DD(0)));c.lineTo(...P(0,HW(0),DD(0)));c.closePath();fs(c,'#a8a3bc',OUT,1.6);
  /* the seal and a sign, dark and chipped, on the face now turned up */
  c.save();c.transform(ux,uy,wx,wy,...P(39.5,0,DD(39.5)));c.beginPath();c.moveTo(7.6,0);c.arc(0,0,7.6,0,TAU);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;c.moveTo(Math.cos(a)*7.6,Math.sin(a)*7.6);c.lineTo(Math.cos(a)*10.2,Math.sin(a)*10.2)}
  c.save();c.rotate(-Math.PI/2);wM_sig(c,6,0,0,4.7);c.restore();c.restore();c.save();c.translate(.6,.9);sx5_s(c,'rgba(255,255,255,.18)',1.9);c.restore();sx5_s(c,'#2e2a40',2.2);
  c.save();c.transform(ux,uy,wx,wy,...P(9,0,DD(9)));c.beginPath();c.rotate(-Math.PI/2);wM_sig(c,5,0,0,4.2);c.restore();sx5_s(c,'#2e2a40',2);
  /* a crack across, a chip off the cap, lichen */
  c.beginPath();c.moveTo(...P(31,HW(31),DD(31)));c.lineTo(...P(33,4,DD(33)));c.lineTo(...P(30,-3,DD(30)));c.lineTo(...P(33,-HW(33)+2,DD(33)));sx5_s(c,OUT,1.3);
  sx5_dots(c,[P(8,HW(8),4),P(46,HW(46),3)].map(q=>[q[0],q[1],1.8,1]),'rgba(63,174,154,.75)')}
/* a miner's pick: (x,y) the head's middle; broken: the haft snapped short and its other half beside it */
function wM_pick(c,x,y,a,broken){c.save();c.translate(x,y);c.rotate(a);
  sx5_bars(c,[[0,0,broken?15:30,2]],2.4,'#8a5e34');if(broken){sx5_bars(c,[[19,6.6,34,9.4]],2.4,'#7a5230');c.beginPath();c.moveTo(15,2);c.lineTo(17,.4);c.lineTo(16,3.4);c.moveTo(19,6.6);c.lineTo(17.4,4.6);sx5_s(c,'#e2c08a',1.1)}
  c.beginPath();c.moveTo(-1.4,-2);c.quadraticCurveTo(-9,-5,-16,1.6);c.quadraticCurveTo(-9,-1.4,-1.4,1.8);c.closePath();c.moveTo(1.4,-2);c.quadraticCurveTo(8,-5,13,-1.4);c.lineTo(12.4,.4);c.quadraticCurveTo(8,-1.2,1.4,1.8);c.closePath();fs(c,'#8a889a',OUT,1.4);
  rr(c,-2.4,-3,4.8,6,1);fs(c,'#5c5a6a',OUT,1.1);
  line(c,-13,-.2,-3,-2.2,'rgba(240,240,255,.6)',.9);c.restore()}

RUIN_ART.keystone=function(c,st){c.save();try{wM_keystoneRuin(c,st||{})}finally{c.restore()}};
TOWER_ART.keystone=function(c,l,st){c.save();try{wM_keystone(c,st||{})}finally{c.restore()}};DTOWER_ART.keystone=TOWER_ART.keystone;

/* =====================================================================================================
   2. The clan brazier: a bronze fire-bowl on three cast clan atlases on a round two-step dais, a heap of coal, sacks of fuel. The fire, its
      sparks and its light are live; st.pw (Flare) throws it two and a half times as high with a fountain of sparks; st.fire makes it jump.
   ===================================================================================================== */
/* bronze: warm and lit by the fire (working), dull and tarnished, green in the folds (ruin) */
const wM_BZ={base:'#b0702f',lit:'#e2a452',hi:'#ffd98a',sh:'#74421c',dk:'#47260e',pat:'#4f8f78',rim:'rgba(255,214,140,.9)'};
const wM_BZR={base:'#7d6446',lit:'#9c8058',hi:'#c4aa7c',sh:'#56432e',dk:'#3a2c1e',pat:'#5e9e86',rim:'rgba(200,220,200,.35)'};
const wM_BR_DAIS={top:'#958ea6',lit:'#867f97',mid:'#706a82',sh:'#544e66'};
/* a round step: its band toward us (lit left to shade right) and its top; h0..h1 */
function wM_roundStep(c,R,h0,h1,C){const ry=R*wM_K;
  c.beginPath();c.ellipse(0,-h1,R,ry,0,Math.PI,TAU);c.lineTo(R,-h0);c.ellipse(0,-h0,R,ry,0,0,Math.PI);c.closePath();sx5_s(c,OUT,2.6);
  const g=c.createLinearGradient(-R,0,R,0);g.addColorStop(0,sx5_c(C.lit));g.addColorStop(.45,sx5_c(C.mid));g.addColorStop(1,sx5_c(C.sh));
  c.beginPath();c.ellipse(0,-h1,R,ry,0,0,Math.PI);c.lineTo(-R,-h0);c.ellipse(0,-h0,R,ry,0,Math.PI,0,true);c.closePath();c.fillStyle=g;c.fill();
  ell(c,0,-h1,R,ry);sx5_f(c,C.top);
  c.beginPath();c.ellipse(0,-h1,R,ry,0,0,Math.PI);sx5_s(c,'rgba(43,33,48,.75)',1.3);c.beginPath();c.ellipse(0,-h1+.9,R-1.5,ry-1,0,Math.PI*.55,Math.PI*.97);sx5_s(c,'rgba(255,255,255,.18)',1.2);
  /* the blocks' joints down the band */
  c.beginPath();for(let i=1;i<9;i++){const a=i/9*Math.PI,x=Math.cos(a)*R,y=Math.sin(a)*ry;c.moveTo(x,y-h1+1);c.lineTo(x,y-h0-.5)}sx5_s(c,'rgba(30,20,48,.4)',1)}
function wM_brDais(c,ruin){wM_roundStep(c,64,0,7,wM_BR_DAIS);wM_roundStep(c,50,7,14,wM_BR_DAIS);
  /* the ring of carved signs round the upper step's band */
  const R=50,ry=R*wM_K;c.beginPath();for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI,x=Math.cos(a)*R,y=Math.sin(a)*ry-10.5;wM_sig(c,i*3,x,y,2.4)}
  c.save();c.translate(.5,.8);sx5_s(c,'rgba(255,255,255,.14)',1.2);c.restore();sx5_s(c,ruin?'rgba(30,20,48,.5)':'#4a3a40',1.3);
  /* a carved ring on the top, worn hollows, cracks, lichen */
  c.beginPath();c.ellipse(0,-14,40,40*wM_K,0,0,TAU);sx5_s(c,'rgba(30,20,48,.3)',1.2);c.beginPath();c.ellipse(0,-13.2,40,40*wM_K,0,Math.PI*.1,Math.PI*.9);sx5_s(c,'rgba(255,255,255,.1)',1);
  sx5_dots(c,[[-36,14,5,1],[30,16,6,1.1],[-50,-2,4,1]],'rgba(255,255,255,.08)');
  c.beginPath();c.moveTo(-40,16);c.lineTo(-37,21);c.lineTo(-39,26);c.moveTo(44,8);c.lineTo(47,13);if(ruin){c.moveTo(-14,4);c.lineTo(-10,9);c.lineTo(-13,14);c.lineTo(-9,20);c.moveTo(20,0);c.lineTo(24,5);c.lineTo(21,10);c.moveTo(56,-4);c.lineTo(52,2)}sx5_s(c,'rgba(30,20,48,.55)',1.2);
  sx5_dots(c,[[-56,10,2,1.1],[-53.4,11,1.3,.8],[58,-6,1.6,.9],[12,26,1.6,.9]],'#3fae9a')}

/* ---------- a cast atlas holding up what is above him; feet at (0,0), facing us, hands at about (+-14,-48).
   part 0 whole, 1 the legs and hips only (snapped at the waist), 2 from the waist up (the fallen half). P = the bronze. ---------- */
function wM_atlas(c,P,part,lift){const L=lift==null?1:lift;c.lineJoin='round';c.lineCap='round';
  if(part!==2){
    /* boots, legs, the mail skirt */
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*2.2,0);c.lineTo(s*2.4,-4.6);c.quadraticCurveTo(s*5,-6.4,s*9,-6);c.quadraticCurveTo(s*12.8,-5.2,s*13,-1.8);c.quadraticCurveTo(s*12.6,.6,s*9,.6);c.closePath()}fs(c,P.sh,OUT,1.5);
    c.beginPath();for(const s of[-1,1]){c.moveTo(s*2.6,-5);c.lineTo(s*9.8,-5);c.lineTo(s*9.4,-13);c.lineTo(s*2.4,-13.4);c.closePath()}fs(c,P.base,OUT,1.5);
    c.beginPath();c.moveTo(-8.6,-6);c.lineTo(-8.2,-12.4);c.moveTo(3.4,-6);c.lineTo(3.4,-12.6);sx5_s(c,P.lit,1.2);c.beginPath();c.moveTo(8.4,-6);c.lineTo(8.2,-12.4);sx5_s(c,P.dk,1);
    c.beginPath();c.moveTo(-6,-1.4);c.lineTo(-11,-2.4);sx5_s(c,P.hi,.9);
    c.beginPath();c.moveTo(-11.8,-11);for(let i=0;i<6;i++){const x=-11.8+i*4.72;c.quadraticCurveTo(x+2.36,-7.6,x+4.72,-11)}c.lineTo(11,-19.6);c.lineTo(-11,-19.6);c.closePath();fs(c,P.base,OUT,1.5);
    c.beginPath();for(let i=0;i<5;i++){const x=-9.4+i*4.72;c.moveTo(x,-12.4);c.arc(x,-12.8,.9,0,TAU)}c.moveTo(-9.6,-16);c.lineTo(9.6,-16);sx5_s(c,P.dk,.9);
    c.beginPath();c.moveTo(4,-11.6);c.lineTo(11,-19);c.lineTo(11.6,-11.6);c.closePath();sx5_f(c,'rgba(40,20,5,.3)');
    if(part===1){/* the break at the waist: raw metal, jagged */c.beginPath();c.moveTo(-11,-19.6);c.lineTo(-7,-23);c.lineTo(-3,-20.4);c.lineTo(1,-24);c.lineTo(5,-20.6);c.lineTo(9,-22.6);c.lineTo(11,-19.6);c.closePath();fs(c,P.lit,OUT,1.3);
      c.beginPath();c.moveTo(-6,-21.4);c.lineTo(-2,-21);c.lineTo(2,-22.4);sx5_s(c,P.dk,.9);return}}
  /* the torso, the belt and its buckle */
  c.beginPath();c.moveTo(-11.4,-19);c.quadraticCurveTo(-14.2,-27,-12.8,-35.4);c.lineTo(12.8,-35.4);c.quadraticCurveTo(14.2,-27,11.4,-19);c.closePath();fs(c,P.base,OUT,1.6);
  c.beginPath();c.moveTo(5,-19.4);c.quadraticCurveTo(11.6,-26,10.4,-35);c.lineTo(12.8,-35.4);c.quadraticCurveTo(14.2,-27,11.4,-19);c.closePath();sx5_f(c,'rgba(40,20,5,.35)');
  c.beginPath();c.moveTo(-11.6,-22);c.quadraticCurveTo(-13,-28,-11.8,-34);sx5_s(c,P.lit,1.4);
  rr(c,-12,-23.6,24,4.6,1.2);fs(c,P.sh,OUT,1.3);rr(c,-3.4,-24.6,6.8,6.6,1.2);fs(c,P.lit,OUT,1.2);rr(c,-1.6,-22.8,3.2,3,.6);sx5_f(c,P.dk);
  /* the arms raised: upper arm out to the elbow, forearm up to an open hand; a bracer; a round pauldron */
  for(const s of[-1,1]){const ex=s*19,ey=-40.4+(1-L)*6,hx=s*14.2,hy=-47.8+(1-L)*10;
    c.beginPath();c.moveTo(s*11,-32.6);c.lineTo(ex,ey);c.lineTo(hx,hy);sx5_s(c,OUT,8);sx5_s(c,P.base,5.6);
    c.beginPath();c.moveTo(s*11.6,-34.4);c.lineTo(ex-s*.6,ey-2.2);c.lineTo(hx-s*1.8,hy-.4);sx5_s(c,s<0?P.hi:P.lit,1.1);
    c.beginPath();c.moveTo(ex+s*.2,ey+2.2);c.lineTo(s*12,-31);sx5_s(c,P.dk,1);
    /* the bracer */
    const bx=lerp(ex,hx,.42),by=lerp(ey,hy,.42);c.save();c.translate(bx,by);c.rotate(Math.atan2(hy-ey,hx-ex)+Math.PI/2);rr(c,-3.6,-2.8,7.2,5.6,1.2);fs(c,P.sh,OUT,1.1);line(c,-2.4,-1.4,2.4,-1.4,P.lit,.8);c.restore();
    /* the hand: a broad palm turned up, the thumb */
    c.beginPath();c.ellipse(hx,hy-.6,3.8,2.2,s*.2,0,TAU);fs(c,P.base,OUT,1.2);c.beginPath();c.moveTo(hx-s*2.6,hy-1.6);c.lineTo(hx-s*4.4,hy-3.6);sx5_s(c,OUT,2.4);sx5_s(c,P.base,1.1);
    c.beginPath();c.moveTo(hx-2.6,hy-2.2);c.lineTo(hx+2.6,hy-2.2);sx5_s(c,P.hi,.9)}
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*11.5+5.4,-33.6);c.ellipse(s*11.5,-33.6,5.4,4.4,s*-.3,0,TAU)}fs(c,P.base,OUT,1.4);
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*11.5-4,-35);c.quadraticCurveTo(s*11.5,-38.6,s*11.5+4,-35.4)}sx5_s(c,P.hi,1.1);
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*7.6,-32.6);c.lineTo(s*15.4,-32.2)}sx5_s(c,P.dk,.9);
  wM_atlasHead(c,P);
  /* green in the folds */
  sx5_dots(c,[[-10,-20.6,1.4,.8],[9,-27,1.2,1.6],[-5.6,-36.4,1.2,.6],[11,-12.4,1.2,.7]],P.pat)}

function wM_atlasHead(c,P){
  /* the head, bowed: the helmet's dome and ridge, a brow band, the big nose, the moustache */
  c.beginPath();c.ellipse(0,-39.8,7.8,6.6,0,0,TAU);fs(c,P.base,OUT,1.5);
  c.beginPath();c.moveTo(-7.4,-37.2);c.quadraticCurveTo(0,-34.8,7.4,-37.2);c.lineTo(7.2,-35.4);c.quadraticCurveTo(0,-33,-7.2,-35.4);c.closePath();fs(c,P.sh,OUT,1.1);
  c.beginPath();c.moveTo(0,-46.2);c.lineTo(0,-36);sx5_s(c,OUT,2.6);sx5_s(c,P.lit,1.2);
  c.beginPath();c.ellipse(-3.2,-42.4,2.6,1.8,-.4,0,TAU);sx5_f(c,'rgba(255,240,200,.35)');
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*1.6,-35);c.quadraticCurveTo(s*3.2,-33.6,s*4.8,-35)}sx5_s(c,P.dk,1.3);
  c.beginPath();c.moveTo(-2.2,-35.2);c.quadraticCurveTo(-2.6,-31.6,0,-30.6);c.quadraticCurveTo(2.6,-31.6,2.2,-35.2);c.closePath();fs(c,P.lit,OUT,1.1);sx5_dots(c,[[-.8,-33,.7,1]],P.hi);
  /* the beard: broad, two braids bound in rings */
  c.beginPath();c.moveTo(-7.4,-34.6);c.quadraticCurveTo(-9.4,-27,-5.2,-21.2);c.lineTo(-2.6,-17.4);c.lineTo(-.4,-20.6);c.lineTo(.4,-20.6);c.lineTo(2.6,-17.4);c.lineTo(5.2,-21.2);c.quadraticCurveTo(9.4,-27,7.4,-34.6);c.quadraticCurveTo(0,-31,-7.4,-34.6);c.closePath();fs(c,P.lit,OUT,1.4);
  c.beginPath();for(const x of[-4.6,-1.6,1.6,4.6]){c.moveTo(x*1.1,-32.6);c.quadraticCurveTo(x*1.2,-27,x*.6,-22)}sx5_s(c,P.sh,.9);
  c.beginPath();c.moveTo(-6,-33.6);c.quadraticCurveTo(-3,-31.6,0,-33.2);c.quadraticCurveTo(3,-31.6,6,-33.6);sx5_s(c,OUT,1.3);
  sx5_blobs(c,[[-2.6,-18,1.5,1.1],[2.6,-18,1.5,1.1]],P.hi,1.1);
}
/* the bowl: rx 48 at the rim, rim at y -84 (the rim's front at -65), the bottom about -46. Parts: back = the outside and the inner far wall,
   mouth = the coals (lit), front = the rolled lip's front half, the relief band, the hooks */
const wM_BWX=48,wM_BWY=-84,wM_BWR=19,wM_BUP=-12;
function wM_bowlOut(c){c.beginPath();c.moveTo(-wM_BWX,wM_BWY);c.bezierCurveTo(-48,-62,-27,-45.4,0,-45.4);c.bezierCurveTo(27,-45.4,48,-62,wM_BWX,wM_BWY);c.ellipse(0,wM_BWY,wM_BWX,wM_BWR,0,0,Math.PI);c.closePath()}
function wM_bowl(c,P,lit){
  /* the outside below the lip, lit on the left and down from the firelight on the floor, green in the gadroons' hollows */
  wM_bowlOut(c);sx5_s(c,OUT,3);
  const g=c.createLinearGradient(-48,0,48,0);g.addColorStop(0,sx5_c(P.lit));g.addColorStop(.35,sx5_c(P.base));g.addColorStop(.8,sx5_c(P.sh));g.addColorStop(1,sx5_c(P.dk));wM_bowlOut(c);c.fillStyle=g;c.fill();
  c.save();wM_bowlOut(c);c.clip();
  /* gadroons: curved ribs from the band down to the bottom */
  c.beginPath();for(let i=-6;i<=6;i++){const u=i/6.6,x0=u*44,y0=-70+19*Math.sqrt(1-u*u)*.98;c.moveTo(x0,y0);c.quadraticCurveTo(x0*.92,y0+12,x0*.42,-46)}sx5_s(c,'rgba(40,18,4,.45)',1.4);
  c.beginPath();for(let i=-6;i<=5;i++){const u=(i+.45)/6.6,x0=u*44,y0=-70+19*Math.sqrt(1-u*u)*.98;c.moveTo(x0,y0+1);c.quadraticCurveTo(x0*.92,y0+12,x0*.42+.4,-47)}sx5_s(c,lit?'rgba(255,220,150,.32)':'rgba(220,210,180,.18)',1.1);
  c.beginPath();c.ellipse(0,-45,30,8,0,0,TAU);sx5_f(c,'rgba(30,14,4,.35)');
  c.restore();
  /* the relief band under the lip: a running zigzag of peaks between two cords, bosses */
  c.beginPath();c.ellipse(0,wM_BWY+4,wM_BWX-.6,wM_BWR,0,.04,Math.PI-.04);sx5_s(c,OUT,2.2);sx5_s(c,P.lit,1);
  c.beginPath();c.ellipse(0,wM_BWY+10,wM_BWX-2.4,wM_BWR-.4,0,.06,Math.PI-.06);sx5_s(c,OUT,2.2);sx5_s(c,P.base,1);
  c.beginPath();for(let i=0;i<=22;i++){const a=.1+i/22*(Math.PI-.2),x=Math.cos(a)*(wM_BWX-1.6),y=wM_BWY+Math.sin(a)*(wM_BWR-.2)+(i%2?5:9);i?c.lineTo(x,y):c.moveTo(x,y)}sx5_s(c,P.dk,1.3);
  const BS=[];for(const a of[.35,.95,Math.PI/2,2.19,2.79]){BS.push([Math.cos(a)*(wM_BWX-1.2),wM_BWY+Math.sin(a)*wM_BWR+7,a===Math.PI/2?3.4:2.1])}sx5_blobs(c,BS,P.base,1.2);sx5_dots(c,BS.map(q=>[q[0]-.6,q[1]-.7,q[2]*.4]),P.hi);
  /* the clan's sign on the middle boss */
  sx5_sign(c,0,wM_BWY+wM_BWR+6.6,2.3,P.lit,.8,null,P.sh)}
/* the lip and the inside: back half of the rolled lip, the inner far wall (firelit), the coals */
function wM_bowlIn(c,P,lit){
  ell(c,0,wM_BWY,wM_BWX,wM_BWR);fs(c,lit?'#5a2a10':'#2a2420',OUT,2.6);
  c.save();ell(c,0,wM_BWY,wM_BWX-3,wM_BWR-2.2);c.clip();
  if(lit){const g=c.createLinearGradient(0,wM_BWY-wM_BWR,0,wM_BWY+4);g.addColorStop(0,'#ffb04a');g.addColorStop(.6,'#c8521a');g.addColorStop(1,'#5a1a08');c.fillStyle=g;c.fillRect(-50,wM_BWY-22,100,30)}
  else{c.fillStyle=sx5_c('#2e2826');c.fillRect(-50,wM_BWY-22,100,30)}
  c.restore();
  /* the back half of the lip */
  c.beginPath();c.ellipse(0,wM_BWY,wM_BWX-1.4,wM_BWR-.8,0,Math.PI,TAU);sx5_s(c,OUT,4.6);sx5_s(c,P.base,2.6);c.beginPath();c.ellipse(0,wM_BWY-.6,wM_BWX-1.4,wM_BWR-.8,0,Math.PI*1.1,Math.PI*1.6);sx5_s(c,lit?P.hi:P.lit,1)}
function wM_coals(c,lit){const CO=[];for(let i=0;i<16;i++){const a=wM_h(i+200)*TAU,r=Math.sqrt(wM_h(i+230))*.86;CO.push([Math.cos(a)*r*40,wM_BWY+2+Math.sin(a)*r*14,3+wM_h(i+260)*2])}
  if(lit){sx5_lumps(c,CO,'#3a1a10',1.6,4);sx5_lumps(c,CO.map(q=>[q[0]+.4,q[1]-.6,q[2]*.55]),'#ff7a2a',0,6);sx5_dots(c,CO.slice(0,8).map(q=>[q[0]+.4,q[1]-1,1,.5]),'#ffe9a8')}
  else{sx5_lumps(c,CO,'#26221f',1.6,4);sx5_lumps(c,CO.map(q=>[q[0]-.4,q[1]-.8,q[2]*.5]),'#4a4644',0,6)}}
function wM_bowlLip(c,P,lit){c.beginPath();c.ellipse(0,wM_BWY,wM_BWX-1.4,wM_BWR-.8,0,0,Math.PI);sx5_s(c,OUT,5.4);sx5_s(c,P.base,3.2);
  c.beginPath();c.ellipse(0,wM_BWY-.7,wM_BWX-1.6,wM_BWR-1.2,0,Math.PI*.12,Math.PI*.88);sx5_s(c,lit?P.hi:P.lit,1.2);
  /* the hooks on the lip that carry the chains */
  const H=[];for(const a of wM_BR_HOOKS){const x=Math.cos(a)*(wM_BWX+.8),y=wM_BWY+Math.sin(a)*(wM_BWR+.4);H.push([x,y,1.8])}sx5_blobs(c,H,P.sh,1.2);
  c.beginPath();for(const q of H){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+(q[0]>0?2.4:-2.4),q[1]+2,q[0]+(q[0]>0?.6:-.6),q[1]+4.2)}sx5_s(c,OUT,2.6);sx5_s(c,P.base,1.1)}
const wM_BR_HOOKS=[.22,.62,2.52,2.92];
function wM_brHook(i){const a=wM_BR_HOOKS[i];return[Math.cos(a)*(wM_BWX+.8)+(i<2?.6:-.6),wM_BWY+Math.sin(a)*(wM_BWR+.4)+4.2]}
/* the chains hanging from the lip: two swags and two hanging ends with rings (still) */
function wM_brChains(c,col,hi){for(const q of[[0,1],[3,2]]){const a=wM_brHook(q[0]),b=wM_brHook(q[1]);wM_chain(c,wM_chainPts(a,[(a[0]+b[0])/2,(a[1]+b[1])/2+13],b,3),col,hi,1.6)}
  for(const i of[1,2]){const a=wM_brHook(i),e=[a[0],a[1]+17];wM_chain(c,wM_chainPts(a,[a[0],a[1]+8],e,3),col,hi,1.6);c.beginPath();c.ellipse(e[0],e[1]+3,3,3.4,0,0,TAU);sx5_s(c,OUT,3.4);sx5_s(c,col,1.6)}}

/* a burlap sack, tied at the neck with a tuft above (x,y its foot) */
function wM_sack(c,x,y,f,SK,SK2,SK3){c.save();c.translate(x,y);c.scale(f,1);
  c.beginPath();c.moveTo(-1,1);c.quadraticCurveTo(-12,1,-11.6,-8);c.quadraticCurveTo(-11,-17,-4.6,-21.4);c.lineTo(-3.4,-23);c.quadraticCurveTo(-6.4,-24.4,-6,-27.2);c.lineTo(-3.6,-25.6);c.lineTo(-2.6,-28.4);c.lineTo(-.8,-25.8);c.lineTo(1.6,-28);c.lineTo(2.2,-25.4);c.quadraticCurveTo(4.6,-25.6,2.6,-23);c.lineTo(3.8,-21.4);c.quadraticCurveTo(11,-16,11,-7);c.quadraticCurveTo(11,1,-1,1);c.closePath();fs(c,SK,OUT,1.8);
  c.beginPath();c.moveTo(4,-19);c.quadraticCurveTo(10,-13,9.6,-5);c.quadraticCurveTo(9,.2,0,.6);c.quadraticCurveTo(7,-3,4,-19);c.closePath();sx5_f(c,SK2);
  c.beginPath();c.moveTo(-9.6,-4);c.quadraticCurveTo(-10,-13,-5,-18.6);sx5_s(c,SK3,1.3);
  c.beginPath();c.moveTo(-4.4,-22.6);c.quadraticCurveTo(0,-21,3.8,-22.6);sx5_s(c,OUT,2.8);sx5_s(c,'#8a5e34',1.3);
  c.beginPath();c.moveTo(-2,-20);c.quadraticCurveTo(-4,-12,-6,-6);c.moveTo(1,-20);c.quadraticCurveTo(2,-12,1,-4);c.moveTo(-8,-10);c.lineTo(-4,-9);c.moveTo(3,-14);c.lineTo(7,-13);sx5_s(c,'rgba(90,70,40,.45)',.9);
  c.beginPath();for(let i=0;i<5;i++){c.moveTo(-8+i*4,-3);c.lineTo(-7+i*4,-15)}sx5_s(c,'rgba(90,70,40,.18)',.8);c.restore()}
/* the heap of coal and its shovel, the sacks (whole) */
function wM_brFuel(c,ruin){
  /* the coal heap on the left */
  const HP=[[-78,12,6],[-70,13,6.4],[-62,12,5],[-74,6,5.6],[-66,6.6,5],[-70,0.6,4.6],[-82,7,4],[-58,7,3.4]];
  if(!ruin){c.beginPath();c.ellipse(-70,13,19,6,0,0,TAU);sx5_f(c,'rgba(16,10,20,.4)');sx5_lumps(c,HP,'#2c2830',1.8,31);sx5_lumps(c,HP.map(q=>[q[0]-1,q[1]-1.4,q[2]*.45]),'#5c5866',0,37);
    sx5_dots(c,HP.slice(0,5).map(q=>[q[0]-1.6,q[1]-2.4,.7]),'rgba(255,200,140,.7)');
    /* the shovel stuck in it */
    sx5_bars(c,[[-71,-2,-82,-34]],2.4,'#8a5e34');c.beginPath();c.moveTo(-72,-24);c.lineTo(-80,-31);sx5_s(c,'rgba(255,220,170,.35)',.9);
    c.beginPath();c.moveTo(-82.4,-34.4);c.lineTo(-84,-37.6);c.lineTo(-80.4,-37.6);c.lineTo(-81.8,-34.4);sx5_s(c,OUT,2.8);sx5_s(c,'#6a4628',1.2);
    poly(c,[-75.6,-5,-66,-4.6,-64.4,4,-70,7,-76,4]);fs(c,'#7a7888',OUT,1.4);c.beginPath();c.moveTo(-74.4,-3.8);c.lineTo(-66.4,-3.4);sx5_s(c,'rgba(240,240,255,.5)',.9)}
  else{c.beginPath();c.ellipse(-66,14,22,6,0,0,TAU);sx5_f(c,'rgba(16,10,20,.35)');sx5_lumps(c,[[-80,14,4.6],[-68,15,5],[-58,13,3.6],[-72,9,4],[-88,12,3]],'#2c2830',1.6,31);
    /* the shovel fallen */
    c.save();c.translate(-60,22);c.rotate(-.12);sx5_bars(c,[[0,0,-26,-3]],2.2,'#7a5432');poly(c,[2,-4.6,10,-4,11,3,4,4.6,0,2]);fs(c,'#6a6878',OUT,1.3);c.restore()}
  /* the sacks on the right: one tied and standing, one slumped open spilling coal (torn, empty and flat in the ruin) */
  const SK='#b49c6c',SK2='#8a744c',SK3='#d4c08e';
  if(!ruin){wM_sack(c,70,15,1,SK,SK2,SK3);
    /* a second sack slumped on its side, open, coal spilling out of its mouth */
    c.beginPath();c.moveTo(98,22);c.quadraticCurveTo(100,12,92,8);c.quadraticCurveTo(84,5,80,9);c.lineTo(77,8);c.lineTo(76,15);c.lineTo(80,15);c.quadraticCurveTo(82,24,98,22);c.closePath();fs(c,SK2,OUT,1.8);
    c.beginPath();c.moveTo(94,10);c.quadraticCurveTo(99,14,97,21);sx5_s(c,'rgba(60,45,25,.45)',1.4);c.beginPath();c.moveTo(84,9);c.quadraticCurveTo(90,8,93,11);sx5_s(c,SK3,1.1);
    c.beginPath();c.ellipse(77.6,11.6,3,4.4,.15,0,TAU);fs(c,'#2a2228',OUT,1.3);
    /* coal in its mouth, the burlap rolled back round it, the untied cord lying loose */
    sx5_lumps(c,[[77.2,13,1.7],[78.2,10.2,1.4]],'#3a3438',.8,53);
    c.beginPath();c.ellipse(78.2,11.6,3.4,4.9,.15,-1.5,1.5);sx5_s(c,OUT,2.6);sx5_s(c,SK3,1.2);
    c.beginPath();c.moveTo(80.4,17);c.quadraticCurveTo(85,19.6,81.6,22.4);c.quadraticCurveTo(79,24,82,25.4);sx5_s(c,OUT,2.4);sx5_s(c,'#8a5e34',1.1);
    sx5_lumps(c,[[74,16,2.4],[70,19,2.2],[75,21,1.8],[66,22,1.6],[78,19,1.6]],'#2c2830',1.2,51);
    c.beginPath();for(let i=0;i<4;i++){c.moveTo(85+i*3,12+i*.4);c.lineTo(84+i*3,20)}sx5_s(c,'rgba(60,45,25,.25)',.8)}
  else{c.beginPath();c.moveTo(62,18);c.quadraticCurveTo(58,12,66,9);c.lineTo(72,6);c.lineTo(70,10);c.lineTo(78,8);c.quadraticCurveTo(86,10,84,17);c.quadraticCurveTo(74,22,62,18);c.closePath();fs(c,SK2,OUT,1.6);
    c.beginPath();c.moveTo(66,12);c.lineTo(78,11);c.moveTo(68,16);c.lineTo(80,15);sx5_s(c,'rgba(60,45,25,.5)',.9);c.beginPath();c.moveTo(72,6);c.lineTo(74,1);c.lineTo(76,7);sx5_s(c,OUT,1.6);sx5_s(c,SK,.8)}}

function wM_brazier(c,st){const t=+st.t||0,fire=clamp(+st.fire||0,0,1),pw=clamp(+st.pw||0,0,1);c.lineJoin='round';c.lineCap='round';
  const f=.85+.15*Math.sin(t*7.3)*Math.sin(t*3.1+1),P=wM_BZ;
  tw_still(c,'wM_brBase',c=>{c.lineJoin='round';c.lineCap='round';
    c.fillStyle='rgba(16,10,30,.32)';ell(c,0,7,100,32);c.fill();
    wM_brDais(c,false);wM_brFuel(c,false);
    /* the two atlases at the back, the bowl over them */
    for(const s of[-1,1]){c.save();c.translate(s*25,-20.6);c.scale(1.1,1.1);wM_atlas(c,P,0);c.restore()}
    c.translate(0,wM_BUP);wM_bowl(c,P,true);wM_bowlIn(c,P,true)});
  /* the coals, breathing */
  c.save();c.translate(0,wM_BUP);
  tw_still(c,'wM_brCoal',c=>{wM_coals(c,true)});
  c.save();c.globalCompositeOperation='lighter';ell(c,0,wM_BWY+1,40,13);c.fillStyle='rgba(255,120,30,'+(.25+.15*f).toFixed(3)+')';c.fill();c.restore();
  /* the fire */
  /* everything here stays inside the picture's box (x +-105, y down to -230 after the bowl's lift): the game stamps the brazier as a picture
     below Ultra, and a Flare starts with st.fire = 1 and st.pw = 1 together */
  const fq=fire*(1-pw),k=(1+fq*.35)*(1+pw*1.34),FL=[[0,-82,54,12,0],[-17,-81,42,9.5,1.3],[17,-81,46,9.5,2.6],[-31,-80,30,7.4,3.9],[31,-80,32,7.4,5.1],[-8,-84,48,8,6.3],[9,-84,44,8,7.7]];
  glow(c,0,-106-pw*10,84+pw*16+fq*8,'255,150,60',.42*f+.18*pw+.2*fire);if(pw>0)glow(c,0,-146,60,'255,232,170',.3*pw);
  sx5_fire(c,FL,t,k,0,.15+pw*.2,['#d8402a','#ff8a2a','#ffcf4a','#fff4cf']);
  if(pw>0){/* the white-gold heart of the flare */const W=[[0,-84,60,8,.4],[-9,-83,46,6,1.9],[9,-83,50,6,3.3]];sx5_tongues(c,W,t+.2,'rgba(255,248,225,'+(.9*pw).toFixed(3)+')',k*.7,0,.3);sx5_tongues(c,W.slice(0,1),t+.4,'rgba(255,255,255,'+pw.toFixed(3)+')',k*.42,0,.3)}
  sx5_sparks(c,0,-96-pw*10,46,92+pw*4,t,pw>0?22:14,11,0,['#ffe07a','#ff9a3a']);
  if(pw>0||fire>0)wM_brFountain(c,t,Math.max(pw,fire*.6));
  /* smoke going up into the dark */
  for(let i=0;i<2;i++){const u=wM_fr(t*.16+i/2);sx5_puff(c,Math.sin(t*.6+i*2)*8+u*8,-140-pw*22-u*30,12+u*12,'70,58,64',.2*(1-u)*Math.min(1,u*4),.8)}
  c.restore();
  tw_still(c,'wM_brFront',c=>{c.lineJoin='round';c.lineCap='round';c.save();c.translate(0,wM_BUP);wM_bowlLip(c,P,true);c.restore();
    c.save();c.translate(0,-2.6);c.scale(1.18,1.18);wM_atlas(c,P,0);c.restore();
    c.translate(0,wM_BUP);wM_brChains(c,'#6e4a26','rgba(255,210,140,.55)')});
  /* firelight on the bronze: the lip, the atlases' shoulders and heads, flickering */
  c.save();c.globalCompositeOperation='lighter';
  c.beginPath();c.ellipse(0,wM_BWY+wM_BUP-.6,wM_BWX-1.4,wM_BWR-.8,0,Math.PI*.05,Math.PI*.95);sx5_s(c,'rgba(255,200,110,'+(.35*f+.3*pw).toFixed(3)+')',2.2);
  glow(c,0,-66,44,'255,170,80',.16*f+.12*pw);c.restore()}
/* Flare: a fountain of sparks thrown up and out, falling back round the bowl */
function wM_brFountain(c,t,a){for(let j=0;j<2;j++){c.beginPath();for(let i=j;i<26;i+=2){const s=i*2.7,life=wM_fr(t*(.55+wM_h(s)*.3)+wM_h(s+1)),ang=-Math.PI/2+(wM_h(s+2)-.5)*1.7,v=60+wM_h(s+3)*50,T=life*1.3;
    const x=Math.cos(ang)*v*T*.7,y=-140+Math.sin(ang)*v*T+95*T*T,r=(1.5-life)*a;if(y>-30||r<=.1)continue;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,j?'#ffcf6a':'#fff6d8')}}

/* ---------- the ruin: the bowl tipped on its side spilling cold coal and ash, the front atlas snapped at the waist, chains snapped, cobwebs ---------- */
function wM_brazierRuin(c,st){const t=+st.t||0;c.lineJoin='round';c.lineCap='round';const P=wM_BZR;
  sx5_memo(c,'wM_ruinBR',[-104,-112,104,40],c=>{c.lineJoin='round';c.lineCap='round';
    c.fillStyle='rgba(16,10,30,.32)';ell(c,0,7,100,32);c.fill();
    wM_brDais(c,true);
    /* a chunk broken out of the lower step */
    poly(c,[-44,22,-36,25,-30,24,-34,19]);fs(c,'#3c364a',OUT,1.2);
    wM_brFuel(c,true);
    /* the two atlases at the back still stand, holding up nothing; a cobweb between their hands */
    for(const s of[-1,1]){c.save();c.translate(s*25,-20.6);c.scale(1.1,1.1);wM_atlas(c,P,0);c.restore()}
    wM_web(c,[-40.6,-73],[9.4,-73],[-25,-45],-.5);
    /* the front atlas: the legs on the step, snapped at the waist */
    c.save();c.translate(0,-2.6);c.scale(1.18,1.18);wM_atlas(c,P,1);c.restore();
    /* ash and cold coal spilt in a fan from the bowl's mouth across the steps */
    c.beginPath();c.moveTo(18,-14);c.quadraticCurveTo(-4,-8,-26,6);c.quadraticCurveTo(-30,16,-14,22);c.quadraticCurveTo(10,26,30,14);c.quadraticCurveTo(36,4,18,-14);c.closePath();sx5_f(c,'rgba(150,145,150,.55)');
    sx5_lumps(c,[[-18,12,3.4],[-8,16,4],[4,18,3.6],[14,12,3.4],[-2,8,3],[10,4,3.4],[-24,4,2.6],[22,6,3],[-12,22,2.4],[6,24,2.2]],'#2a2624',1.5,71);
    sx5_lumps(c,[[-18,11,1.4],[-8,15,1.6],[4,17,1.4],[10,3,1.2]],'#4a4644',0,77);
    /* the bowl, tipped on its side, its mouth toward us and the left */
    wM_brTipped(c,P);
    /* the front atlas's upper half fallen forward off the step, on its back */
    /* what fell of the front atlas: his head and beard rolled off the step, a forearm with its open hand */
    c.save();c.translate(-50,20);c.rotate(-1.9);c.scale(1.25,1.25);c.translate(0,36);wM_atlasHead(c,P);c.restore();
    c.save();c.translate(-30,25);c.rotate(.5);c.beginPath();c.moveTo(-9,0);c.lineTo(5,0);sx5_s(c,OUT,7.6);sx5_s(c,P.base,5.2);c.beginPath();c.moveTo(-8,-1.6);c.lineTo(4,-1.6);sx5_s(c,P.lit,1);
    c.beginPath();c.ellipse(8,0,3.8,2.4,1.4,0,TAU);fs(c,P.base,OUT,1.2);poly(c,[-9,-3,-11,-1,-9,1,-11,3,-9,3]);fs(c,P.lit,OUT,1);rr(c,-4,-3,5,6,1);fs(c,P.sh,OUT,1);c.restore();
    sx5_lumps(c,[[-36,26,3],[-62,22,2.6],[-22,28,2.2]],'#7a6a50',1.2,91);
    /* snapped chains lying about */
    wM_chain(c,wM_chainPts([30,24],[44,30],[58,22],3),'#4e3e2e','rgba(200,190,160,.3)',1.6);wM_chain(c,wM_chainPts([-30,-4],[-36,4],[-44,6],3),'#4e3e2e','rgba(200,190,160,.3)',1.6)});
  /* live: one ember breathing in the spilt coal, a thin thread of smoke off it; a spider on its thread */
  const e=.5+.5*Math.sin(t*1.1),ex=-8,ey=14;glow(c,ex,ey-1,9,'255,110,40',.35+.3*e);sx5_dots(c,[[ex,ey-1.2,1.6,1]],'rgba(255,'+(110+80*e|0)+',50,'+(.6+.4*e).toFixed(3)+')');
  c.beginPath();for(let i=0;i<3;i++){const u=wM_fr(t*.22+i/3),x=ex+Math.sin(t*1.3+u*5+i)*3*u+u*4,y=ey-3-u*30,r=1.4+u*3;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.8,0,0,TAU)}sx5_f(c,'rgba(170,165,175,.2)');
  const sy=-60+Math.sin(t*.7)*5;c.beginPath();c.moveTo(-14,-66);c.lineTo(-14,sy);sx5_s(c,'rgba(230,230,240,.5)',.6);sx5_dots(c,[[-14,sy+1.4,1.6,1.4]],'#1a1418')}
/* a cobweb hung between two points (a sagging rim and a few spokes to the corner c3) */
function wM_web(c,a,b,o,sg){c.save();c.beginPath();const N=6;for(let i=0;i<=N;i++){const u=i/N,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*6;c.moveTo(o[0],o[1]);c.lineTo(x,y)}
  for(const r of[.35,.6,.85]){for(let i=0;i<=N;i++){const u=i/N,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*6,px=lerp(o[0],x,r),py=lerp(o[1],y,r)+2*r;i?c.lineTo(px,py):c.moveTo(px,py)}}
  sx5_s(c,'rgba(235,235,245,.42)',.6);c.restore()}
/* the bowl lying on its side: the mouth (a tall ellipse) facing left and toward us, the round back to the right */
function wM_brTipped(c,P){c.save();c.translate(42,-18);c.rotate(.18);
  const RX=13,RY=40;
  /* the outside: the round back to the right */
  c.beginPath();c.ellipse(0,0,RX,RY,0,-Math.PI/2,Math.PI/2);c.bezierCurveTo(22,40,36,26,36,0);c.bezierCurveTo(36,-26,22,-40,0,-RY);c.closePath();
  const g=c.createLinearGradient(0,-40,0,40);g.addColorStop(0,sx5_c(P.lit));g.addColorStop(.5,sx5_c(P.base));g.addColorStop(1,sx5_c(P.dk));c.fillStyle=g;c.fill();sx5_s(c,OUT,3);
  c.save();c.clip();c.beginPath();for(let i=-5;i<=5;i++){const v=i/5.6;c.moveTo(Math.sqrt(1-v*v)*RX,v*RY);c.quadraticCurveTo(26,v*RY*.9,35,v*RY*.25)}sx5_s(c,'rgba(30,20,8,.4)',1.3);
  sx5_dots(c,[[20,-22,5,3],[26,10,4,6],[10,26,6,3]],P.pat);c.restore();
  /* the band and bosses running round near the lip */
  c.beginPath();c.ellipse(5,0,RX,RY-1,0,-Math.PI/2+.1,Math.PI/2-.1);sx5_s(c,OUT,2.2);sx5_s(c,P.lit,1);
  sx5_blobs(c,[[17,-20,2.2],[18.6,0,3.2],[17,20,2.2]],P.base,1.2);
  /* the mouth: the lip, the dark inside with cold coal and ash spilling out */
  ell(c,0,0,RX,RY);fs(c,'#1e1a1c',OUT,2.6);
  c.save();ell(c,0,0,RX-2,RY-2.4);c.clip();c.beginPath();c.ellipse(5,0,RX,RY,0,0,TAU);sx5_f(c,'#3a3230');sx5_lumps(c,[[-4,20,4],[0,28,4],[-6,10,3.4],[2,14,3]],'#2a2624',1.2,81);sx5_dots(c,[[-2,30,9,4]],'rgba(150,145,150,.6)');c.restore();
  c.beginPath();c.ellipse(0,0,RX-1,RY-1,0,0,TAU);sx5_s(c,OUT,5);sx5_s(c,P.base,3);c.beginPath();c.ellipse(0,0,RX-1,RY-1,0,Math.PI*.6,Math.PI*1.3);sx5_s(c,P.hi,1);
  /* a dent and a crack in the lip, the stubs of the hooks, a snapped length of chain */
  c.beginPath();c.moveTo(-11,-14);c.lineTo(-8,-10);c.lineTo(-12,-6);sx5_s(c,OUT,1.4);
  sx5_blobs(c,[[-12,-24,1.6],[-9,26,1.6]],P.sh,1);
  wM_chain(c,wM_chainPts([-12,-24],[-20,-14],[-22,-2],3),'#4e3e2e','rgba(200,190,160,.3)',1.6);
  c.restore();
  /* a web across the mouth's top */
  wM_web(c,[30,-60],[56,-42],[38,-50],0)}

RUIN_ART.brazier=function(c,st){c.save();try{wM_brazierRuin(c,st||{})}finally{c.restore()}};
TOWER_ART.brazier=function(c,l,st){c.save();try{wM_brazier(c,st||{})}finally{c.restore()}};DTOWER_ART.brazier=TOWER_ART.brazier;

/* =====================================================================================================
   3. Gorrath's forge: a stone hearth under a riveted iron hood and stack, leather bellows worked by a rocking lever, an anvil on a stump, a quench
      barrel, a rack, finished axes and a shield; a smith hammering (st.q.ham = his blow 0..1: the hammer lands as it wraps to 0, when the game
      throws the sparks and plays the clang). st.pw (Reforge): a harder blow, flames roaring under the hood, sparks, the bellows pumping fast.
   ===================================================================================================== */
/* who the smith is: 'orc' (Gorrath's kin: green skin, a tusk, a pointed ear, a braided beard, a leather apron) or 'dwarf' */
var wM_SMITH='orc';
/* the forge's own oblique view: depth z (toward us +) slides the back of things up and to the right, so their right sides show */
function wM_fP(x,h,z){return[x-.28*z,-h+.45*z]}
/* a box x0..x1, z0..z1 (z1 the front), h0..h1: its front, its right side and its top, outlined as one */
function wM_box(c,x0,x1,z0,z1,h0,h1,C,lw,noTop){const P=wM_fP;
  const a=P(x0,h0,z1),b=P(x1,h0,z1),d=P(x1,h0,z0),e=P(x1,h1,z0),f=P(x0,h1,z0),g=P(x0,h1,z1),k=P(x1,h1,z1);
  poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1],f[0],f[1],g[0],g[1]]);sx5_s(c,OUT,lw||2.4);
  poly(c,[a[0],a[1],b[0],b[1],k[0],k[1],g[0],g[1]]);sx5_f(c,C.mid);
  poly(c,[b[0],b[1],d[0],d[1],e[0],e[1],k[0],k[1]]);sx5_f(c,C.sh);
  if(!noTop){poly(c,[g[0],g[1],k[0],k[1],e[0],e[1],f[0],f[1]]);sx5_f(c,C.top)}
  c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(k[0],k[1]);c.lineTo(g[0],g[1]);c.moveTo(k[0],k[1]);c.lineTo(e[0],e[1]);sx5_s(c,'rgba(43,33,48,.7)',1.2);
  c.beginPath();c.moveTo(a[0]+1.3,a[1]-1.4);c.lineTo(g[0]+1.3,g[1]+1.4);sx5_s(c,'rgba(255,255,255,.16)',1.4);
  return{a,b,d,e,f,g,k}}
/* courses of stone blocks on a front face (x0..x1 at z, h0..h1): staggered joints */
function wM_courses(c,x0,x1,z,h0,h1,rh,bw,seed,col){c.beginPath();let r=0;for(let h=h0+rh;h<h1-.5;h+=rh,r++){const p=wM_fP(x0,h,z),q=wM_fP(x1,h,z);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])}
  r=0;for(let h=h0;h<h1-.5;h+=rh,r++){let x=x0+(wM_h(seed+r*3.1)*.8+.2)*bw*(r%2?.5:1);while(x<x1-2){const p=wM_fP(x,h+.4,z),q=wM_fP(x,Math.min(h1,h+rh)-.4,z);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);x+=bw*(.75+.5*wM_h(seed+r*7+x))}}
  sx5_s(c,col||'rgba(30,20,48,.45)',1.1)}

const wM_FG_ST={top:'#9e97ae',mid:'#7d768f',sh:'#5a546c'},wM_FG_ST2={top:'#8a849c',mid:'#6c667f',sh:'#4c4760'};
const wM_IRON={top:'#6a6676',mid:'#4a4656',sh:'#34303e',hi:'rgba(210,210,235,.4)'};
/* the anvil's top (the anchor) and the hearth's fire */
const wM_FG_ANV=[2,-1.4],wM_FG_HEARTH=[-19,-41];

/* ---- the still parts ---- */
function wM_fgFloor(c,ruin){c.fillStyle='rgba(16,10,30,.34)';ell(c,-2,7,100,32);c.fill();
  /* worn flagstones round the forge */
  ell(c,-2,6,94,29);fs(c,ruin?'#6a647a':'#6e687e',OUT,2.2);
  c.save();ell(c,-2,6,94,29);c.clip();
  c.beginPath();for(const L of[[-96,-6,-60,-2,-40,-8],[-90,14,-58,10,-36,18,-10,14,12,22,36,16,60,20,96,12],[-60,-2,-58,10],[-36,18,-34,34],[12,22,10,36],[60,20,62,36],[36,16,40,-2],[62,4,96,-4],[-10,14,-12,-4],[-80,26,-60,22]])
    {c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1])}sx5_s(c,'rgba(30,20,48,.55)',1.3);
  c.beginPath();for(const L of[[-89,15,-58,11],[-35,19,-11,15],[13,23,36,17],[61,21,95,13]]){c.moveTo(L[0],L[1]+1.2);c.lineTo(L[2],L[3]+1.2)}sx5_s(c,'rgba(255,255,255,.1)',1.1);
  /* soot and scale on the floor by the hearth and the anvil */
  sx5_dots(c,[[-20,-4,30,7],[8,22,16,5]],ruin?'rgba(30,24,30,.3)':'rgba(30,20,20,.28)');
  sx5_dots(c,[[18,18,1,.6],[24,24,.8,.5],[-4,26,.9,.5],[30,12,.8,.5],[-12,22,.7,.4]],'#2a2228');
  c.restore();
  c.beginPath();c.ellipse(-2,6,94,29,0,Math.PI*.15,Math.PI*.85);sx5_s(c,'rgba(255,255,255,.08)',1.4)}
/* the fireback, the hearth and its coal bed, the rack */
function wM_fgHearth(c,lit,ruin){
  /* the fireback wall behind the fire (lit hot when working) */
  const FBC={top:'#8a849c',mid:lit?'#7a4a3a':'#5e586e',sh:'#4c4760'};
  if(ruin){/* broken down in steps: what is left of its courses */
    wM_box(c,-60,8,-44,-38,26,36,FBC,2.2);wM_box(c,-60,-18,-44,-38,36,44,FBC,2);wM_box(c,-60,-38,-44,-38,44,51,FBC,2);wM_box(c,-10,2,-44,-38,36,41,FBC,1.8);
    wM_courses(c,-60,8,-38,26,36,5,14,11);wM_courses(c,-60,-18,-38,36,44,8,14,13);wM_courses(c,-60,-38,-38,44,51,7,10,17)}
  else wM_box(c,-60,8,-44,-38,26,58,FBC,2.2);
  if(lit){const p=wM_fP(-26,40,-38);c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(p[0],p[1]+4,2,p[0],p[1]+4,34);g.addColorStop(0,'rgba(255,150,60,.55)');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.fillRect(p[0]-40,p[1]-24,80,40);c.restore()}
  if(!ruin)wM_courses(c,-60,8,-38,26,58,8,14,11,lit?'rgba(40,10,10,.4)':'rgba(30,20,48,.4)');
  /* the hearth */
  const H=wM_box(c,-60,8,-40,-12,0,26,wM_FG_ST,2.6);
  wM_courses(c,-60,8,-12,0,26,8.6,15,3);
  /* an arched ash-pit under the hearth, glowing */
  const ap=wM_fP(-26,0,-12);c.beginPath();c.moveTo(ap[0]-9,ap[1]);c.lineTo(ap[0]-9,ap[1]-8);c.quadraticCurveTo(ap[0],ap[1]-17,ap[0]+9,ap[1]-8);c.lineTo(ap[0]+9,ap[1]);c.closePath();fs(c,lit?'#3a1410':'#1e1a22',OUT,1.8);
  if(lit){c.beginPath();c.ellipse(ap[0],ap[1]-2,7,2.6,0,0,TAU);sx5_f(c,'#c8481a');sx5_dots(c,[[ap[0]-3,ap[1]-2.6,1.4,.8],[ap[0]+2.6,ap[1]-2,1.2,.7]],'#ffb04a')}
  else sx5_lumps(c,[[ap[0]-3,ap[1]-2,2.6],[ap[0]+3,ap[1]-2.4,2.2]],'#8a8690',1,61);
  c.beginPath();c.moveTo(ap[0]-11,ap[1]-8.4);c.quadraticCurveTo(ap[0],ap[1]-19.6,ap[0]+11,ap[1]-8.4);sx5_s(c,'rgba(30,20,48,.5)',1.2);
  /* the coal bed on top: a raised kerb round a pit of coals */
  const q=(x,z)=>wM_fP(x,26,z);const k0=q(-48,-16),k1=q(-4,-16),k2=q(-4,-36),k3=q(-48,-36);poly(c,[k0[0],k0[1],k1[0],k1[1],k2[0],k2[1],k3[0],k3[1]]);fs(c,lit?'#3a1a14':'#2a2630',OUT,1.6);
  const CB=[];for(let i=0;i<12;i++){const x=lerp(-45,-8,wM_h(i+300)),z=lerp(-33,-19,wM_h(i+320)),p=q(x,z);CB.push([p[0],p[1]-1,2.4+wM_h(i+340)*1.6])}
  if(lit){sx5_lumps(c,CB,'#4a1c10',1.2,13);sx5_lumps(c,CB.map(p=>[p[0]+.3,p[1]-.5,p[2]*.5]),'#ff7a2a',0,15)}
  else{sx5_lumps(c,CB,'#2a2624',1.2,13);sx5_lumps(c,CB.map(p=>[p[0]-.3,p[1]-.6,p[2]*.5]),'#8a8690',0,15)}
  c.beginPath();c.moveTo(k0[0],k0[1]);c.lineTo(k1[0],k1[1]);sx5_s(c,OUT,2.2);c.beginPath();c.moveTo(k0[0]+1,k0[1]+1.4);c.lineTo(k1[0]-1,k1[1]+1.4);sx5_s(c,'rgba(255,255,255,.15)',1);
  /* the tuyere where the bellows' pipe goes in, on the left */
  const tu=wM_fP(-60,14,-24);c.beginPath();c.ellipse(tu[0]+1,tu[1],2.4,3,0,0,TAU);fs(c,'#2a2630',OUT,1.2);
  return H}
/* the hood on its two posts, and the stack; whole or (ruin) the posts bent, nothing above */
function wM_fgHood(c){
  /* the posts at the hearth's front corners */
  for(const x of[-58,6]){const a=wM_fP(x,26,-14),b=wM_fP(x,56,-14);sx5_bars(c,[[a[0],a[1],b[0],b[1]]],2.4,'#4a4656');line(c,a[0]-.6,a[1]-1,b[0]-.6,b[1]+2,'rgba(210,210,235,.35)',.8)}
  /* the stack: courses of stone above the hood */
  const S=wM_box(c,-38,-14,-34,-18,80,128,wM_FG_ST2,2.4,true);
  wM_courses(c,-38,-14,-18,80,128,8,12,21,'rgba(30,20,48,.45)');
  /* its cap: a jutting slab and a soot-black mouth */
  wM_box(c,-41,-11,-37,-15,128,133,{top:'#8a849c',mid:'#76708a',sh:'#5a546c'},2.2,true);
  const m0=wM_fP(-38,133,-17),m1=wM_fP(-14,133,-17),m2=wM_fP(-14,133,-35),m3=wM_fP(-38,133,-35);poly(c,[m0[0],m0[1],m1[0],m1[1],m2[0],m2[1],m3[0],m3[1]]);fs(c,'#8a849c',OUT,1.6);
  const n0=wM_fP(-34,133,-21),n1=wM_fP(-18,133,-21),n2=wM_fP(-18,133,-31),n3=wM_fP(-34,133,-31);poly(c,[n0[0],n0[1],n1[0],n1[1],n2[0],n2[1],n3[0],n3[1]]);fs(c,'#1c1820',OUT,1.2);
  c.beginPath();const s0=wM_fP(-36,128,-18),s1=wM_fP(-30,112,-18);c.moveTo(s0[0],s0[1]+1);c.quadraticCurveTo(s0[0]+2,s0[1]+8,s1[0],s1[1]);sx5_s(c,'rgba(20,14,20,.35)',3);
  /* the banner's iron bracket on the stack's side */
  const br=wM_fP(-14,118,-26);sx5_bars(c,[[br[0],br[1],br[0]+16,br[1]-1]],1.8,'#3c3846');sx5_bars(c,[[br[0],br[1]+8,br[0]+10,br[1]-.6]],1.2,'#3c3846');
  /* the hood: a riveted iron pyramid, its front and right faces, the rolled lip */
  const P=wM_fP,b0=P(-60,56,-10),b1=P(8,56,-10),b2=P(8,56,-40),t0=P(-38,82,-18),t1=P(-14,82,-18),t2=P(-14,82,-34),t3=P(-38,82,-34),b3=P(-60,56,-40);
  poly(c,[b0[0],b0[1],b1[0],b1[1],b2[0],b2[1],t2[0],t2[1],t3[0],t3[1],b3[0],b3[1]]);sx5_s(c,OUT,2.6);
  poly(c,[b0[0],b0[1],b1[0],b1[1],t1[0],t1[1],t0[0],t0[1]]);sx5_f(c,'#56525f');
  poly(c,[b1[0],b1[1],b2[0],b2[1],t2[0],t2[1],t1[0],t1[1]]);sx5_f(c,'#3a3644');
  poly(c,[b3[0],b3[1],b0[0],b0[1],t0[0],t0[1],t3[0],t3[1]]);sx5_f(c,'#68646f');
  /* plates and rivets */
  c.beginPath();for(const u of[.34,.66]){const a=[lerp(b0[0],b1[0],u),lerp(b0[1],b1[1],u)],b=[lerp(t0[0],t1[0],u),lerp(t0[1],t1[1],u)];c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}
  for(const v of[.5]){c.moveTo(lerp(b0[0],t0[0],v),lerp(b0[1],t0[1],v));c.lineTo(lerp(b1[0],t1[0],v),lerp(b1[1],t1[1],v));c.lineTo(lerp(b2[0],t2[0],v),lerp(b2[1],t2[1],v))}sx5_s(c,'rgba(20,16,26,.6)',1.2);
  const RV=[];for(const v of[.12,.5,.88])for(let i=0;i<=6;i++){const u=i/6,lo=[lerp(b0[0],b1[0],u),lerp(b0[1],b1[1],u)],hi=[lerp(t0[0],t1[0],u),lerp(t0[1],t1[1],u)];RV.push([lerp(lo[0],hi[0],v),lerp(lo[1],hi[1],v)-(v===.5?1.4:0),.9])}
  for(const v of[.2,.6])for(let i=0;i<3;i++){const u=(i+.5)/3,lo=[lerp(b1[0],b2[0],u),lerp(b1[1],b2[1],u)],hi=[lerp(t1[0],t2[0],u),lerp(t1[1],t2[1],u)];RV.push([lerp(lo[0],hi[0],v),lerp(lo[1],hi[1],v),.8])}
  sx5_dots(c,RV,'#8a8698');sx5_dots(c,RV.map(q=>[q[0]-.3,q[1]-.3,.35]),'#d6d2e2');
  c.beginPath();c.moveTo(b0[0]+2,b0[1]-2);c.lineTo(t0[0]+1,t0[1]+1);sx5_s(c,'rgba(220,220,240,.35)',1.2);
  /* the rolled lip along the bottom */
  c.beginPath();c.moveTo(b3[0],b3[1]);c.lineTo(b0[0],b0[1]);c.lineTo(b1[0],b1[1]);c.lineTo(b2[0],b2[1]);sx5_s(c,OUT,4.6);sx5_s(c,'#5c5868',2.4);
  c.beginPath();c.moveTo(b0[0]+1,b0[1]-.9);c.lineTo(b1[0]-1,b1[1]-.9);sx5_s(c,'rgba(220,220,240,.4)',.8);
  /* the clan's sign riveted on the hood's front */
  const sg=[lerp(lerp(b0[0],b1[0],.5),lerp(t0[0],t1[0],.5),.42),lerp(lerp(b0[1],b1[1],.5),lerp(t0[1],t1[1],.5),.42)];sx5_sign(c,sg[0],sg[1],5.4,'#b8862a',1.2,null,'#7a5418');
  return{sg}}
/* the rack of tongs and hammers at the right, at the back */
function wM_fgRack(c,ruin){if(ruin)return wM_fgRackFallen(c);
  const W='#7a5230',W2='#5a3a20';
  for(const x of[26,58]){const a=wM_fP(x,0,-34),b=wM_fP(x,50,-34);sx5_bars(c,[[a[0],a[1],b[0],b[1]]],3,W)}
  const c0=wM_fP(23,46,-34),c1=wM_fP(61,46,-34);sx5_bars(c,[[c0[0],c0[1],c1[0],c1[1]]],2.6,W);line(c,c0[0]+1,c0[1]-1,c1[0]-1,c1[1]-1,'rgba(255,220,170,.3)',.8);
  const lo=wM_fP(24,10,-34),lo2=wM_fP(60,10,-34);sx5_bars(c,[[lo[0],lo[1],lo2[0],lo2[1]]],2,W2);
  /* tongs, hammers, a file hanging from pegs */
  const pk=x=>wM_fP(x,45,-34);
  for(const q of[[30,'t'],[37,'h'],[44,'t'],[51,'h'],[56,'f']]){const p=pk(q[0]);sx5_dots(c,[[p[0],p[1],1.2]],OUT);
    if(q[1]==='t'){c.beginPath();c.moveTo(p[0],p[1]+1);c.lineTo(p[0]-1.6,p[1]+20);c.moveTo(p[0],p[1]+1);c.lineTo(p[0]+1.6,p[1]+20);sx5_s(c,OUT,2.8);sx5_s(c,'#6a6676',1.2);c.beginPath();c.ellipse(p[0],p[1]+2.4,2,2.6,0,0,TAU);sx5_s(c,OUT,2.2);sx5_s(c,'#6a6676',1);
      c.beginPath();c.moveTo(p[0]-1.6,p[1]+20);c.quadraticCurveTo(p[0]-3,p[1]+23,p[0]-.6,p[1]+25);c.moveTo(p[0]+1.6,p[1]+20);c.quadraticCurveTo(p[0]+3,p[1]+23,p[0]+.6,p[1]+25);sx5_s(c,OUT,2.4);sx5_s(c,'#6a6676',1)}
    else if(q[1]==='h'){sx5_bars(c,[[p[0],p[1]+1,p[0],p[1]+17]],1.6,'#8a5e34');rr(c,p[0]-3.6,p[1]+16,7.2,4.4,1);fs(c,'#5c5a6a',OUT,1.2);line(c,p[0]-2.6,p[1]+17,p[0]+2.4,p[1]+17,'rgba(230,230,250,.5)',.8)}
    else{sx5_bars(c,[[p[0],p[1]+1,p[0],p[1]+6]],1.4,'#8a5e34');sx5_bars(c,[[p[0],p[1]+6,p[0],p[1]+18]],1.2,'#7a7888')}}}
function wM_fgRackFallen(c){const W='#6a4628';
  /* the rack lies on the floor, a post snapped; tongs and hammers strewn */
  sx5_bars(c,[[22,-6,58,-14]],2.8,W);sx5_bars(c,[[26,-4,36,-30]],2.8,W);c.beginPath();c.moveTo(36,-30);c.lineTo(38,-33);c.lineTo(35,-32);sx5_s(c,'#d8b07a',1);sx5_bars(c,[[52,-12,64,-4]],2.4,'#5a3a20');
  c.beginPath();c.moveTo(40,-6);c.lineTo(52,-2);c.moveTo(40,-6);c.lineTo(51,-5);sx5_s(c,OUT,2.6);sx5_s(c,'#6a6676',1.1);
  sx5_bars(c,[[60,0,70,-6]],1.5,'#7a5230');rr(c,57,-1,6,4,1);fs(c,'#5c5a6a',OUT,1.1)}
/* the bellows' trestle and the lever's post (still) */
function wM_fgBellowsStand(c,ruin){const W='#6a4628',W2='#8a5e34';
  /* the trestle under the bellows */
  for(const x of[-92,-66]){const a=wM_fP(x,0,-18),b=wM_fP(x,13,-18);sx5_bars(c,[[a[0]-3,a[1],b[0],b[1]],[a[0]+3,a[1],b[0],b[1]]],2.2,W)}
  const t0=wM_fP(-98,13,-18),t1=wM_fP(-60,13,-18);sx5_bars(c,[[t0[0],t0[1],t1[0],t1[1]]],2.6,W2);line(c,t0[0]+1,t0[1]-1,t1[0]-1,t1[1]-1,'rgba(255,220,170,.3)',.8);
  /* the lever's post behind the bellows' back end, a brace, its pivot */
  const p0=wM_fP(-96,0,-34),p1=wM_fP(-96,ruin?34:60,-34);sx5_bars(c,[[p0[0],p0[1],p1[0],p1[1]]],3.2,W);line(c,p0[0]-1,p0[1]-2,p1[0]-1,p1[1]+3,'rgba(255,220,170,.28)',1);
  sx5_bars(c,[[p0[0]-7,p0[1],p0[0]+7,p0[1]-1],[p0[0]+6,p0[1]-1,p0[0],p0[1]-14]],2.2,W)}
const wM_FG_PIV=wM_fP(-96,58,-34),wM_FG_HINGE=wM_fP(-60,18,-18);
/* the great bellows (seen from the side, the nozzle to the right into the hearth) and the rocking lever (live): open 0..1 lifts the top board */
function wM_fgBellows(c,open,torn){const hx=wM_FG_HINGE[0],hy=wM_FG_HINGE[1],Lb=38,ang=torn?.03:.05+.24*open;
  const tip=[hx-Lb*Math.cos(ang)-4,hy-Lb*Math.sin(ang)],bot=[hx-Lb-4,hy+2];
  /* the iron nozzle into the hearth */
  if(!torn){c.beginPath();c.moveTo(hx-2,hy-1.6);c.lineTo(hx+8,hy-1.4);c.lineTo(hx+8,hy+1.2);c.lineTo(hx-2,hy+2.4);c.closePath();fs(c,'#5c5868',OUT,1.3);line(c,hx,hy-.8,hx+7,hy-.6,'rgba(220,220,240,.45)',.7)}
  /* the leather body: a pear between the boards, bellied, pleated */
  const bel=4+open*5,mx=lerp(hx,bot[0],.55);
  c.beginPath();
  if(!torn){c.moveTo(hx-3,hy);c.lineTo(tip[0],tip[1]+1);c.quadraticCurveTo(bot[0]-bel*1.6,(tip[1]+bot[1])/2,bot[0],bot[1]-.6);c.closePath()}
  else{c.moveTo(hx-3,hy+1);c.lineTo(bot[0]+2,hy+.6);c.quadraticCurveTo(bot[0]-3,hy-3,bot[0]+4,hy-5);c.lineTo(bot[0]+10,hy-2);c.lineTo(bot[0]+14,hy-6);c.lineTo(bot[0]+20,hy-1.6);c.closePath()}
  fs(c,torn?'#5e3a22':'#8a5232',OUT,1.8);
  if(!torn){c.beginPath();for(let i=1;i<=4;i++){const u=i/5,x0=lerp(hx-3,tip[0],u),y0=lerp(hy,tip[1]+1,u),x1=lerp(hx-3,bot[0],u),y1=lerp(hy,bot[1]-.6,u);c.moveTo(x0,y0+.8);c.quadraticCurveTo(lerp(x0,x1,.5)-bel*u*1.3,(y0+y1)/2,x1,y1-.4)}sx5_s(c,'rgba(50,24,10,.6)',1.1);
    c.beginPath();c.moveTo(hx-8,hy-1.4);c.quadraticCurveTo(mx-2,(tip[1]+hy)/2-1,tip[0]+5,tip[1]+3);sx5_s(c,'rgba(255,200,150,.32)',1.2)}
  else{c.beginPath();c.moveTo(bot[0]+8,hy-2);c.lineTo(bot[0]+11,hy-5);c.moveTo(bot[0]+15,hy-1);c.lineTo(bot[0]+17,hy-4);sx5_s(c,OUT,1.2)}
  /* the boards: the bottom one fixed on the trestle, the top one hinged at the nozzle, a stone on it for weight */
  sx5_bars(c,[[hx-1,hy+2,bot[0],bot[1]]],2.4,'#8a5e34');
  if(torn){sx5_bars(c,[[bot[0]+2,hy-6,bot[0]+30,hy-8]],2.2,'#7a5230');c.beginPath();c.moveTo(bot[0]+30,hy-8);c.lineTo(bot[0]+33,hy-10);c.lineTo(bot[0]+31,hy-6.6);sx5_s(c,'#d8b07a',1)}
  else{sx5_bars(c,[[hx-1,hy-.4,tip[0],tip[1]]],2.4,'#a0703e');line(c,hx-3,hy-1.6,tip[0]+2,tip[1]-1.2,'rgba(255,225,180,.45)',.8);
    const sp=[lerp(hx,tip[0],.55),lerp(hy,tip[1],.55)-3.4];sx5_lumps(c,[[sp[0],sp[1],3.6]],'#7a748a',1.3,2);sx5_dots(c,[[sp[0]-1,sp[1]-1.2,1.2,.7]],'#a8a2b8')}
  sx5_dots(c,[[hx-1,hy+.8,1.6]],'#3c3846');
  /* the lever: a beam rocking on its post, a chain from its near end down to the top board, a rope with a grip from its far end */
  const px=wM_FG_PIV[0],py=wM_FG_PIV[1];
  if(torn){const q=wM_fP(-96,34,-34);c.beginPath();c.moveTo(q[0]-1.6,q[1]);c.lineTo(q[0]-.4,q[1]-3.4);c.lineTo(q[0]+.6,q[1]-.6);c.lineTo(q[0]+1.8,q[1]-2.6);sx5_s(c,'#d8b07a',1.1);sx5_bars(c,[[px-10,py+62,px+24,py+52],[px+2,py+44,px+12,py+66]],2.4,'#6a4628');return}
  const la=-.06-.2*open,ex=px+Math.cos(la)*26,ey=py+Math.sin(la)*26,fx=px-Math.cos(la)*12,fy=py-Math.sin(la)*12;
  const at=[lerp(hx,tip[0],.42),lerp(hy,tip[1],.42)-1];c.beginPath();c.moveTo(ex,ey+1);c.lineTo(at[0],at[1]);sx5_s(c,OUT,3);c.setLineDash([2.2,1.4]);sx5_s(c,'#6a6676',1.6);c.setLineDash([]);
  sx5_bars(c,[[fx,fy,ex,ey]],2.8,'#9a6a3a');line(c,fx+1,fy-1.1,ex-1,ey-1.2,'rgba(255,220,170,.4)',.8);
  sx5_dots(c,[[px,py,2]],OUT);sx5_dots(c,[[px,py,1]],'#8a8698');
  c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(fx-1.4,fy+12,fx,fy+22-open*4);sx5_s(c,OUT,2);sx5_s(c,'#c9a46a',1);sx5_bars(c,[[fx-3,fy+22-open*4,fx+3,fy+22-open*4]],1.6,'#8a5e34')}
/* the quench barrel at the front left (water, its glint) */
function wM_fgBarrel(c,ruin){const x=-68,y=20,R=10;
  if(ruin){/* staves fallen apart, the hoops on the floor, dry */
    for(let i=0;i<5;i++){c.save();c.translate(x-8+i*5,y+2-(i%2)*2);c.rotate(-.5+i*.28);rr(c,-1.8,-12,3.6,13,1);fs(c,i%2?'#6a4628':'#7a5230',OUT,1.2);c.restore()}
    c.beginPath();c.ellipse(x+2,y+4,10,4,0,0,TAU);sx5_s(c,OUT,3);sx5_s(c,'#4a4656',1.4);c.beginPath();c.ellipse(x-6,y-2,7,3,.4,0,TAU);sx5_s(c,OUT,3);sx5_s(c,'#4a4656',1.4);return}
  c.beginPath();c.moveTo(x-R,y-18);c.quadraticCurveTo(x-R-2,y-9,x-R,y);c.ellipse(x,y,R,R*.42,0,Math.PI,0,true);c.quadraticCurveTo(x+R+2,y-9,x+R,y-18);c.closePath();fs(c,'#8a5e34',OUT,2);
  c.beginPath();c.moveTo(x+3,y-18);c.quadraticCurveTo(x+R+2,y-9,x+R,y);c.lineTo(x+3,y+4);c.closePath();sx5_f(c,'rgba(40,20,5,.3)');
  c.beginPath();for(const u of[-.55,-.1,.35,.75]){c.moveTo(x+u*R,y-17);c.lineTo(x+u*R*1.04,y+R*.42*Math.sqrt(1-u*u)-.4)}sx5_s(c,'rgba(40,20,5,.45)',1);
  c.beginPath();for(const h of[3,14]){c.ellipse(x,y-h,R+.8,R*.42,0,0,Math.PI)}sx5_s(c,OUT,3);sx5_s(c,'#4a4656',1.4);
  c.beginPath();c.moveTo(x-R+1.4,y-15);c.quadraticCurveTo(x-R,y-9,x-R+1.4,y-3);sx5_s(c,'rgba(255,220,170,.35)',1.2);
  ell(c,x,y-18,R,R*.42);fs(c,'#7a5230',OUT,1.6);ell(c,x,y-17.6,R-1.6,R*.42-1);sx5_f(c,'#1e3a44');
  c.beginPath();c.ellipse(x-2.6,y-18.4,3.4,.9,0,0,TAU);sx5_f(c,'rgba(170,230,240,.45)')}
/* the anvil on its stump at the front */
function wM_fgAnvil(c,ruin){const x=4,y=22;
  /* the stump: a round of oak, its rings on top */
  c.beginPath();c.moveTo(x-12,y-6);c.lineTo(x-12.6,y);c.ellipse(x,y,12.6,5.4,0,Math.PI,0,true);c.lineTo(x+12,y-6);c.closePath();fs(c,'#7a5230',OUT,2);
  c.beginPath();c.moveTo(x+4,y-6);c.lineTo(x+12,y-6);c.lineTo(x+12.6,y);c.quadraticCurveTo(x+9,y+4.6,x+4,y+5.2);c.closePath();sx5_f(c,'rgba(40,20,5,.3)');
  c.beginPath();for(const u of[-.6,-.1,.5]){c.moveTo(x+u*12,y-5);c.lineTo(x+u*12.4,y+4.6*Math.sqrt(1-u*u))}sx5_s(c,'rgba(40,20,5,.45)',1);
  ell(c,x,y-6,12,5);fs(c,'#b88a58',OUT,1.6);c.beginPath();c.ellipse(x,y-6,7.6,3.1,0,0,TAU);c.moveTo(x+3.4,y-6);c.ellipse(x,y-6,3.4,1.4,0,0,TAU);sx5_s(c,'rgba(110,70,30,.55)',.9);
  if(ruin){c.beginPath();c.moveTo(x-2,y-10.6);c.lineTo(x+1,y-6);c.lineTo(x-1,y-2);c.lineTo(x+2,y+3);sx5_s(c,OUT,1.4);
    /* the anvil tipped over beside the stump, on its side, the horn up */
    c.save();c.translate(x+27,y-11.4);c.rotate(Math.PI+.12);wM_anvilShape(c);c.restore();sx5_dots(c,[[x+30,y+6.4,14,2.2]],'rgba(16,10,30,.3)');return}
  c.save();c.translate(x,y-6);wM_anvilShape(c);c.restore()}
/* an anvil standing on (0,0): the foot, the waist, the face (top at -16.6), the horn to the left, the heel to the right */
function wM_anvilShape(c){
  c.beginPath();c.moveTo(-7.6,0);c.lineTo(-5.4,-4);c.lineTo(-3.6,-8.6);c.lineTo(-6,-11);c.lineTo(-11,-11.4);c.quadraticCurveTo(-19,-12,-23,-15.6);c.quadraticCurveTo(-16,-16.2,-11,-16.6);c.lineTo(13,-16.6);c.lineTo(14,-12);c.lineTo(9,-11);c.lineTo(5.6,-8.6);c.lineTo(7.4,-4);c.lineTo(9.4,0);c.closePath();fs(c,'#4a4858',OUT,2);
  /* the face (lit), the horn's top light, the shade under the face */
  c.beginPath();c.moveTo(-11,-16.6);c.lineTo(13,-16.6);c.lineTo(13.4,-14.6);c.lineTo(-11,-14.8);c.quadraticCurveTo(-17,-14.2,-21,-15.2);c.quadraticCurveTo(-16,-16.2,-11,-16.6);c.closePath();sx5_f(c,'#8a8898');
  line(c,-20,-15.8,12,-16.2,'rgba(240,240,255,.6)',.9);
  c.beginPath();c.moveTo(-6,-11);c.lineTo(9,-11);c.lineTo(5.6,-8.6);c.lineTo(-3.6,-8.6);c.closePath();sx5_f(c,'rgba(10,8,20,.35)');
  c.beginPath();c.moveTo(4,-4);c.lineTo(7.4,-4);c.lineTo(9.4,0);c.lineTo(5,0);c.closePath();sx5_f(c,'rgba(10,8,20,.3)');
  sx5_dots(c,[[9,-14.2,.8,.6]],'#1c1822')}
/* the stand of finished work at the right: two axes, a round shield with the clan's sign */
function wM_fgStand(c,ruin){const x=82,y=10,W='#7a5230';
  if(ruin){/* knocked down: the shield face down and cracked, an axe in the dust */
    c.beginPath();c.ellipse(x,y+6,13,5.4,0,0,TAU);fs(c,'#3c5a34',OUT,2);c.beginPath();c.ellipse(x,y+6,13,5.4,0,0,TAU);sx5_s(c,'#5c5668',1.4);c.beginPath();c.moveTo(x-6,y+2);c.lineTo(x-1,y+6);c.lineTo(x-4,y+10);sx5_s(c,OUT,1.3);
    c.save();c.translate(x-10,y-4);c.rotate(1.2);wM_axe(c,'#6a6676');c.restore();sx5_bars(c,[[x-4,y-6,x+14,y-14]],2.2,W);return}
  /* the A-frame */
  sx5_bars(c,[[x-12,y+2,x-2,y-34],[x+12,y+2,x+2,y-34],[x-9,y-10,x+9,y-10]],2.4,W);
  /* two axes leaning in it, heads up */
  c.save();c.translate(x-8,y-30);c.rotate(-.28);wM_axe(c,'#9aa0b0');c.restore();c.save();c.translate(x+8,y-31);c.rotate(.3);c.scale(-1,1);wM_axe(c,'#9aa0b0');c.restore();
  /* the round shield leaning against the front: clan green, an iron rim and boss, the sign in bone */
  const sx=x+1,sy=y-9;c.beginPath();c.ellipse(sx,sy,12.6,13.4,.1,0,TAU);fs(c,'#4f8a3c',OUT,2.2);
  c.beginPath();c.ellipse(sx+2,sy+1,10,11,.1,-.6,1.9);sx5_s(c,'rgba(20,50,15,.35)',4);
  c.beginPath();c.ellipse(sx,sy,12.6,13.4,.1,0,TAU);sx5_s(c,'#5c5668',1.8);c.beginPath();c.ellipse(sx,sy,12.6,13.4,.1,Math.PI*1.05,Math.PI*1.5);sx5_s(c,'rgba(220,220,245,.55)',1);
  sx5_dots(c,[0,1,2,3,4,5,6,7].map(i=>{const a=i*TAU/8+.3;return[sx+Math.cos(a)*11.6,sy+Math.sin(a)*12.4,.7]}),'#c8c4d4');
  sx5_sign(c,sx,sy+1.2,5.6,'#efe3c4',1.2,null,'#c9b48a')}
/* an axe: the haft from (0,0) down 34, the bearded head at the top facing right */
function wM_axe(c,steel){sx5_bars(c,[[0,0,0,34]],1.8,'#8a5e34');
  c.beginPath();c.moveTo(1,1);c.quadraticCurveTo(6,-1,9.4,-4.6);c.quadraticCurveTo(11.6,2,9.4,9.6);c.quadraticCurveTo(6,6,1,6.6);c.closePath();fs(c,steel,OUT,1.4);
  c.beginPath();c.moveTo(9.2,-3.4);c.quadraticCurveTo(10.8,2,9.2,8.4);sx5_s(c,'rgba(255,255,255,.75)',1);rr(c,-1.8,.4,3.6,6.6,1);fs(c,'#5c5668',OUT,1)}

/* ---- the smith (live): feet at (x,y), facing left; ham = his blow 0..1; pw = Reforge ---- */
/* the smith's body (all but the hammer arm), facing right, feet at (0,0): legs, trunk, apron, head and beard, the far arm with the tongs;
   lean and dy are quantized so the few poses are kept as pictures (wM_memo) */
function wM_smithBody(c,lean,dy){c.lineJoin='round';c.lineCap='round';
  const orc=wM_SMITH==='orc',SK=orc?'#86a26a':'#e8b08a',SK2=orc?'#5e7a46':'#bd7c58',SKH=orc?'#a8c48a':'#f8d4b4',HR=orc?'#4a4048':'#c4622d',HR2=orc?'#6a6068':'#ea9050',HR3=orc?'#2a2228':'#8a3a1a';
  const AP='#8a5630',AP2='#64381c',SH='#8a3026',SH2='#5e1e1a',TR='#4a3c48',BT='#3a2618';
  /* legs and boots, wide apart */
  for(const q of[[-6,TR,'#2e1e12'],[5.4,'#564656',BT]]){rr(c,q[0]-3.8,-13,7.6,10.4,2.4);fs(c,q[1],OUT,1.5);c.beginPath();c.moveTo(q[0]-4.6,0);c.quadraticCurveTo(q[0]-5,-5.4,q[0]-.6,-5.4);c.lineTo(q[0]+3.4,-5.4);c.quadraticCurveTo(q[0]+8.6,-4.6,q[0]+8.2,0);c.closePath();fs(c,q[2],OUT,1.4);line(c,q[0]-3,-4.4,q[0]+4,-4.4,'rgba(255,220,180,.2)',.8)}
  c.save();c.translate(lean,dy);
  /* the far arm (behind the body) reaching the tongs to the work */
  const thx=13-lean,thy=-18.4;c.beginPath();c.moveTo(4,-25);c.quadraticCurveTo(9,-19,thx,thy);sx5_s(c,OUT,6.6);sx5_s(c,SK2,4.4);
  c.beginPath();c.moveTo(thx,thy-.6);c.lineTo(30.4-lean,-24.6);c.moveTo(thx,thy+1);c.lineTo(30.4-lean,-23);sx5_s(c,OUT,2.4);sx5_s(c,'#5c5a6a',1);sx5_blobs(c,[[thx,thy+.2,2.5,2.3]],SK2,1.1);
  /* the trunk in a red shirt, the leather apron over it, the belt */
  c.beginPath();c.moveTo(-9.4,-12);c.quadraticCurveTo(-11.6,-21,-8.6,-27.4);c.quadraticCurveTo(-2,-31,5.6,-29);c.quadraticCurveTo(11,-25,10,-12);c.closePath();fs(c,SH,OUT,1.6);
  c.beginPath();c.moveTo(-8,-14);c.quadraticCurveTo(-10,-21,-7.4,-26);sx5_s(c,'rgba(255,170,150,.28)',1.3);
  c.beginPath();c.moveTo(-1.6,-27.6);c.lineTo(8.6,-26.4);c.quadraticCurveTo(11.6,-16,11.2,-4.4);c.quadraticCurveTo(4,-2.4,-3.6,-4.2);c.quadraticCurveTo(-4.4,-16,-1.6,-27.6);c.closePath();fs(c,AP,OUT,1.5);
  c.beginPath();c.moveTo(4.6,-26.6);c.quadraticCurveTo(10.6,-16,10.2,-4.8);c.quadraticCurveTo(7.6,-3.8,5.4,-4);c.quadraticCurveTo(7.4,-14,4.6,-26.6);c.closePath();sx5_f(c,AP2);
  c.beginPath();c.moveTo(-2.6,-9.6);c.lineTo(-2,-21);sx5_s(c,'rgba(255,200,150,.28)',1);rr(c,0,-11.6,6.4,4.4,1);fs(c,AP2,OUT,1);
  sx5_dots(c,[[2,-20,1,.7],[6,-15,.8,.6],[-1,-7,.8,.5]],'rgba(30,14,6,.45)');
  rr(c,-10.2,-15.2,21.4,3.6,1);fs(c,'#3a2618',OUT,1.2);rr(c,-1.4,-15.8,3.8,4.6,.6);fs(c,'#c9a24a',OUT,.9);
  /* the head: a broad face turned to the anvil, a big nose, a heavy brow, a leather cap; the braided beard down to the belt */
  const hx=3.4,hy=-33.4;
  if(orc){c.beginPath();c.moveTo(hx-4.6,hy-1);c.lineTo(hx-11,hy-5);c.lineTo(hx-5.4,hy+1.8);c.closePath();fs(c,SK,OUT,1.2)}
  else{c.beginPath();c.ellipse(hx-5.2,hy+.4,2,2.6,0,0,TAU);fs(c,SK2,OUT,1.1)}
  c.beginPath();c.ellipse(hx,hy,6.8,6.6,0,0,TAU);fs(c,SK,OUT,1.5);
  c.beginPath();c.ellipse(hx+2.6,hy+2.2,3.6,3.4,0,-.6,1.6);sx5_s(c,'rgba(140,50,30,.25)',2);
  c.beginPath();c.moveTo(hx-6.8,hy-1.4);c.quadraticCurveTo(hx-6.4,hy-9,hx+.4,hy-8.8);c.quadraticCurveTo(hx+6.4,hy-8.4,hx+7,hy-3.2);c.quadraticCurveTo(hx,hy-4.8,hx-6.8,hy-1.4);c.closePath();fs(c,'#5a3a22',OUT,1.3);
  c.beginPath();c.moveTo(hx-4.6,hy-5.8);c.quadraticCurveTo(hx-1,hy-8,hx+3,hy-7.2);sx5_s(c,'rgba(255,220,180,.32)',1);
  c.beginPath();c.moveTo(hx+1.4,hy-2.2);c.lineTo(hx+6.4,hy-1.6);sx5_s(c,HR3,1.8);sx5_dots(c,[[hx+4.2,hy-.4,.85,.95]],'#1b1020');
  c.beginPath();c.moveTo(hx+5.6,hy-1.4);c.quadraticCurveTo(hx+10,hy+.8,hx+6.8,hy+3);c.quadraticCurveTo(hx+5.2,hy+2.8,hx+5.2,hy+1.2);fs(c,SKH,OUT,1.1);
  if(orc){c.beginPath();c.moveTo(hx+4.4,hy+4.6);c.lineTo(hx+5.2,hy+1.6);c.lineTo(hx+6,hy+4.4);c.closePath();fs(c,'#efe2b0',OUT,.8)}
  c.beginPath();c.moveTo(hx-3.6,hy+1.2);c.quadraticCurveTo(hx-5.4,hy+8,hx-2.4,hy+14);c.lineTo(hx+.4,hy+19.6);c.lineTo(hx+2.4,hy+14.4);c.lineTo(hx+4.4,hy+19);c.lineTo(hx+5.8,hy+12.6);c.quadraticCurveTo(hx+9,hy+7,hx+7.8,hy+2.6);c.quadraticCurveTo(hx+5,hy+4.2,hx+2.4,hy+3.2);c.quadraticCurveTo(hx-.6,hy+2.6,hx-3.6,hy+1.2);c.closePath();fs(c,HR,OUT,1.4);
  c.beginPath();c.moveTo(hx-1.6,hy+4);c.quadraticCurveTo(hx-2.8,hy+9,hx-.2,hy+13.4);c.moveTo(hx+3.4,hy+5);c.quadraticCurveTo(hx+3,hy+9,hx+4,hy+13.4);sx5_s(c,HR3,.9);
  c.beginPath();c.moveTo(hx-2.8,hy+2.6);c.quadraticCurveTo(hx-4,hy+7,hx-1.8,hy+11);sx5_s(c,HR2,1.1);
  c.beginPath();c.moveTo(hx+1.6,hy+3.2);c.quadraticCurveTo(hx+5,hy+5.2,hx+8.8,hy+3.4);sx5_s(c,OUT,2.4);sx5_s(c,HR2,1.2);
  sx5_blobs(c,[[hx+.4,hy+19.8,1.4,1],[hx+4.4,hy+19.2,1.4,1]],'#8a8698',1);
  c.restore()}
function wM_smith(c,x,y,t,ham,pw,fire){c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
  const orc=wM_SMITH==='orc',SK=orc?'#86a26a':'#e8b08a',SK2=orc?'#5e7a46':'#bd7c58',SKH=orc?'#a8c48a':'#f8d4b4',HR=orc?'#4a4048':'#c4622d',HR2=orc?'#6a6068':'#ea9050',HR3=orc?'#2a2228':'#8a3a1a';
  const AP='#8a5630',AP2='#64381c',SH='#8a3026',SH2='#5e1e1a',TR='#4a3c48',BT='#3a2618';
  /* the blow: rise over 0..0.6 (higher in a Reforge), fall 0.6..0.72, a little rebound after it lands */
  const top=-2.3-.5*pw,hit=-.2;let a;if(ham<.6){const u=ham/.6;a=lerp(hit,top,1-Math.pow(1-u,2.2))}else if(ham<.72){const u=(ham-.6)/.12;a=lerp(top,hit,u*u)}else{const u=(ham-.72)/.28;a=hit-.24*Math.sin(u*Math.PI)*(1-u*.4)}
  const raise=clamp((hit-a)/2.2,0,1.3),lean=-raise*1.4+(ham>=.6&&ham<.8?1.2:0),br=Math.sin(t*2.4)*.35;
  const lq=Math.round(lean*2)/2,dq=Math.round((br*.4-raise*.8)*2)/2;
  wM_memo(c,'wMsmith|'+wM_SMITH+'|'+lq+'|'+dq,[-40,-54,20,6],m=>{m.scale(-1.06,1.06);wM_smithBody(m,lq,dq)});
  c.scale(-1.06,1.06);c.save();c.translate(lq,dq);
  /* the hammer arm on the near side: a thick bare arm swung about the shoulder, a red sleeve, the hammer */
  const sx=-1.6,sy=-25,ua=a*.6+.25,ex=sx+Math.cos(ua)*8,ey=sy+Math.sin(ua)*8,hx2=ex+Math.cos(a)*8.6,hy2=ey+Math.sin(a)*8.6;
  c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(hx2,hy2);sx5_s(c,OUT,7.6);sx5_s(c,SK,5.2);
  c.beginPath();c.moveTo(sx+Math.cos(ua-1.4)*2.2,sy+Math.sin(ua-1.4)*2.2);c.lineTo(ex+Math.cos(ua-1.4)*2,ey+Math.sin(ua-1.4)*2);c.lineTo(hx2+Math.cos(a-1.4)*1.8,hy2+Math.sin(a-1.4)*1.8);sx5_s(c,SKH,1.1);
  c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Math.cos(ua)*4.2,sy+Math.sin(ua)*4.2);sx5_s(c,OUT,8.4);sx5_s(c,SH,6);sx5_dots(c,[[sx+Math.cos(ua)*4.6,sy+Math.sin(ua)*4.6,3,2.6]],SH2);
  const ca=Math.cos(a),sa=Math.sin(a),k0=[hx2-ca*3,hy2-sa*3],k1=[hx2+ca*14,hy2+sa*14];sx5_bars(c,[[k0[0],k0[1],k1[0],k1[1]]],1.9,'#8a5e34');
  c.save();c.translate(k1[0],k1[1]);c.rotate(a);rr(c,-2.8,-4.8,5.6,9.6,1.1);fs(c,'#5c5a6a',OUT,1.3);line(c,-1.6,-3.8,-1.6,3.8,'rgba(235,235,255,.55)',.9);c.restore();
  sx5_blobs(c,[[hx2,hy2,2.7,2.5]],SK,1.1);
  c.restore();c.restore()}
/* the sparks of a blow: from the anvil's top, u 0..1 after the strike */
function wM_fgStrike(c,u,big){const ax=wM_FG_ANV[0],ay=wM_FG_ANV[1];
  if(u<.35)glow(c,ax,ay-1,22+big*14,'255,220,140',(.8+.2*big)*(1-u/.35));
  for(let j=0;j<2;j++){c.beginPath();const n=big?18:10;for(let i=j;i<n;i+=2){const g=-Math.PI*(.08+.84*wM_h(i+400)),v=(30+wM_h(i+410)*34)*(1+big*.5),x=ax+Math.cos(g)*v*u,y=ay+Math.sin(g)*v*u*.8+44*u*u,r=(1.3-u)*(1+big*.3);if(r<=.1)continue;
    const dx=Math.cos(g)*4,dy=Math.sin(g)*3.2+3*u;c.moveTo(x,y);c.lineTo(x-dx*(1-u),y-dy*(1-u))}sx5_s(c,j?'#ffcf6a':'#fff6d8',j?1.6:1)}}

function wM_forge(c,st){const t=+st.t||0,fire=clamp(+st.fire||0,0,1),pw=clamp(+st.pw||0,0,1);c.lineJoin='round';c.lineCap='round';
  /* the game throws its sparks and rings the clang as q.ham wraps to 0, so the hammer lands there: his own swing lands at .72 */
  const ham=wM_fr(wM_fr(wM_tq(st,0,'ham',wM_fr(t*1.1)))+1.72),bel=pw>0?.5+.5*Math.sin(t*7):.5+.5*Math.sin(t*1.7),breath=.7+.3*bel,f=.85+.15*Math.sin(t*9)*Math.sin(t*3.7);
  tw_still(c,'wM_fgBack',c=>{c.lineJoin='round';c.lineCap='round';wM_fgFloor(c,false);wM_fgRack(c,false);wM_fgHearth(c,true,false);wM_fgBellowsStand(c)});
  /* the coals breathing with the bellows, the fire on the hearth */
  const hx=wM_FG_HEARTH[0],hy=wM_FG_HEARTH[1];
  c.save();c.globalCompositeOperation='lighter';const kb=[wM_fP(-48,26,-16),wM_fP(-4,26,-16),wM_fP(-4,26,-36),wM_fP(-48,26,-36)];poly(c,[kb[0][0],kb[0][1],kb[1][0],kb[1][1],kb[2][0],kb[2][1],kb[3][0],kb[3][1]]);c.fillStyle='rgba(255,120,40,'+(.2+.3*breath).toFixed(3)+')';c.fill();c.restore();
  glow(c,hx,hy-4,30+breath*10+pw*24+fire*14,'255,140,50',.24+.2*breath+.2*pw+.3*fire);
  const k=(.75+.35*breath)*(1+pw*.8)*(1+fire*.45);
  sx5_fire(c,[[hx,hy+1,17,7,0],[hx-10,hy+2,12,5,1.4],[hx+10,hy+1.4,13,5,2.8],[hx+3,hy+2,10,4,4.1]],t,k,0,.2+pw*.3);
  sx5_sparks(c,hx,hy-4,26,22+pw*14,t,8,3,0);
  /* the hood, the posts and the stack */
  tw_still(c,'wM_fgHood',c=>{c.lineJoin='round';c.lineCap='round';wM_fgHood(c)});
  /* Reforge: flames roar out under the hood's lip and lick up its front */
  if(pw>0){const L=[];for(let i=0;i<6;i++){const p=wM_fP(-54+i*12,56,-12);L.push([p[0],p[1]+2,16+((i*7)%5)*3,6,i*1.3])}c.save();c.globalAlpha=pw;sx5_fire(c,L,t,pw,-2,.4);c.restore();
    glow(c,-24,-62,46,'255,160,60',.4*pw)}
  /* smoke from the stack, the little clan banner on its bracket */
  {const p=wM_fP(-26,134,-26);for(let i=0;i<3;i++){const u=wM_fr(t*.2+i/3);sx5_puff(c,p[0]+u*12+Math.sin(t*.7+i*2)*3,p[1]-4-u*34,6+u*12,pw>0?'90,70,60':'76,68,78',(.34+pw*.2)*(1-u)*Math.min(1,u*5),.9)}}
  wM_fgBanner(c,t);
  /* the bellows and lever, pumping */
  wM_fgBellows(c,bel,false);
  tw_still(c,'wM_fgFront',c=>{c.lineJoin='round';c.lineCap='round';wM_fgBarrel(c,false);wM_fgAnvil(c,false);wM_fgStand(c,false)});
  /* the work on the anvil, white-orange, cooling between heats */
  const ax=wM_FG_ANV[0],ay=wM_FG_ANV[1];glow(c,ax-2,ay-1,10,'255,150,60',.6);
  c.beginPath();c.moveTo(ax-9,ay-.8);c.lineTo(ax+5,ay-1.4);c.lineTo(ax+5.6,ay+.4);c.lineTo(ax-9,ay+.6);c.closePath();fs(c,'#ff9a3a',OUT,1);line(c,ax-7,ay-.4,ax+4,ay-.8,'#fff0c0',.9);
  /* steam off the barrel now and then */
  const sq=wM_fr(t*.3);if(sq<.5){const u=sq*2;c.beginPath();for(let i=0;i<2;i++){const r=3.4+u*7;c.moveTo(-68+i*4+u*3+r,-4-u*22-i*6);c.ellipse(-68+i*4+u*3,-4-u*22-i*6,r,r*.8,0,0,TAU)}c.fillStyle='rgba(230,230,240,'+(.22*Math.sin(u*Math.PI)).toFixed(3)+')';c.fill()}
  /* the smith */
  wM_smith(c,31,24,t,ham,pw,fire);
  if(ham>=.72){const u=(ham-.72)/.28;wM_fgStrike(c,u,pw)}
  if(pw>0)sx5_sparks(c,ax,ay-2,40,60,t*1.4,16,9,0,['#fff6d8','#ffcf6a']);
}
/* a small clan banner hanging from the bracket on the stack (live) */
function wM_fgBanner(c,t){const br=wM_fP(-14,118,-26),x0=br[0]+5,x1=br[0]+15,y0=br[1]-1,sw=Math.sin(t*1.6)*1.6,sw2=Math.sin(t*2.3+1)*1;
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y0-.6);c.lineTo(x1+sw*.6,y0+14);c.lineTo((x0+x1)/2+sw+sw2*.5,y0+18);c.lineTo(x0+sw*.6,y0+14.4);c.closePath();fs(c,'#4f8a3c',OUT,1.4);
  c.beginPath();c.moveTo(x1-2,y0);c.lineTo(x1-2+sw*.5,y0+14);sx5_s(c,'rgba(20,50,15,.35)',2);
  sx5_sign(c,(x0+x1)/2+sw*.3,y0+7,3.4,'#efe3c4',.8,null,'#c9b48a')}

/* ---------- the ruin: a cold hearth, the hood and stack fallen in pieces, the anvil tipped, bellows torn flat, the rack down, a torn banner ---------- */
function wM_forgeRuin(c,st){const t=+st.t||0;c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wM_ruinFG',[-104,-100,104,40],c=>{c.lineJoin='round';c.lineCap='round';
    wM_fgFloor(c,true);wM_fgRack(c,true);
    /* the fireback broken down, the hearth cold and cracked */
    wM_fgHearth(c,false,true);
    const cr=wM_fP(-30,0,-12);c.beginPath();c.moveTo(cr[0]+14,cr[1]-26);c.lineTo(cr[0]+10,cr[1]-18);c.lineTo(cr[0]+14,cr[1]-10);c.lineTo(cr[0]+11,cr[1]-2);sx5_s(c,OUT,1.5);
    /* the stack's stones fallen round the hearth */
    for(const q of[[-44,-31,.2],[-22,-35,-.15],[28,-12,.4],[44,4,-.3],[-52,24,.1],[-6,-33,.25]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);wM_box(c,-6,6,-5,4,0,6,wM_FG_ST2,1.8);c.restore()}
    /* the posts, one bent, one down */
    const pa=wM_fP(-58,26,-14);sx5_bars(c,[[pa[0],pa[1],pa[0]-4,pa[1]-18],[pa[0]-4,pa[1]-18,pa[0]+4,pa[1]-26]],2.2,'#4a4656');
    wM_fgBellowsStand(c,true);wM_fgBellows(c,0,true);
    /* the hood: crumpled on the floor in front of the hearth, tipped on its side */
    wM_fgHoodFallen(c);
    wM_fgBarrel(c,true);wM_fgAnvil(c,true);wM_fgStand(c,true);
    sx5_lumps(c,[[-30,24,3],[40,26,3.4],[-84,6,2.6],[66,-2,2.4],[10,30,2.2]],'#6c667f',1.4,111);
    /* the banner's pole leaning on the broken fireback */
    sx5_bars(c,[[24,8,-10,-68]],2.2,"#6b4526");sx5_bars(c,[[-16,-62,0,-66]],1.8,"#6b4526")});
  /* live: the torn banner stirs; dust sifting down off the broken wall */
  const sw=Math.sin(t*1.1)*1.4,x0=-14,y0=-63;
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+14,y0-3);c.lineTo(x0+14+sw*.4,y0+9);c.lineTo(x0+10+sw*.7,y0+6);c.lineTo(x0+8+sw*.8,y0+16);c.lineTo(x0+5+sw*.6,y0+10);c.lineTo(x0+2+sw*.5,y0+19);c.lineTo(x0+sw*.3,y0+12);c.closePath();fs(c,'#3e6a30',OUT,1.4);
  c.save();c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+14,y0-3);c.lineTo(x0+14+sw*.4,y0+9);c.lineTo(x0+sw*.3,y0+12);c.closePath();c.clip();sx5_sign(c,x0+7+sw*.3,y0+4.4,3.2,'#d8ccb0',.8,null,'#b0a080');c.restore();
  c.beginPath();for(let i=0;i<4;i++){const u=wM_fr(t*.12+wM_h(i+500)),x=-50+wM_h(i+510)*60+Math.sin(t+i)*2,y=-56+u*60;c.moveTo(x+.8,y);c.arc(x,y,.8,0,TAU)}sx5_f(c,'rgba(210,200,225,.5)')}
/* the iron hood fallen: on its side before the hearth, dented, rivets, a plate sprung */
function wM_fgHoodFallen(c){c.save();c.translate(-30,8);c.rotate(.22);
  poly(c,[-30,0,18,4,8,-22,-16,-26]);fs(c,'#4e4a58',OUT,2.4);poly(c,[18,4,26,-4,14,-24,8,-22]);fs(c,'#363240',OUT,2);
  poly(c,[-16,-26,8,-22,14,-24,-10,-30]);fs(c,'#5e5a68',OUT,1.8);
  c.beginPath();c.moveTo(-14,-2);c.lineTo(-6,-24);c.moveTo(2,2);c.lineTo(2,-22);sx5_s(c,'rgba(20,16,26,.6)',1.2);
  sx5_dots(c,[[-24,-3,.9],[-12,-1,.9],[0,1,.9],[10,2.6,.9],[-18,-14,.9],[4,-12,.9]],'#8a8698');
  c.beginPath();c.moveTo(-30,0);c.lineTo(18,4);sx5_s(c,OUT,4.4);sx5_s(c,'#5c5868',2.2);
  c.beginPath();c.moveTo(-6,-10);c.quadraticCurveTo(-2,-14,2,-11);sx5_s(c,'rgba(220,220,240,.3)',1.2);
  sx5_sign(c,-4,-13,4.6,'#8a6a2a',1,null,'#5a4418');
  c.restore()}

RUIN_ART.forge=function(c,st){c.save();try{wM_forgeRuin(c,st||{})}finally{c.restore()}};
TOWER_ART.forge=function(c,l,st){c.save();try{wM_forge(c,st||{})}finally{c.restore()}};DTOWER_ART.forge=TOWER_ART.forge;

/* ---------- the anchors the game needs (at rest) ---------- */
{const hw=wM_ksHW(66.2),p=wM_ksP(0,70.4,hw[1]+2.2);WK_ANCHOR.keystone={rune:[+p[0].toFixed(1),+(p[1]-4.8).toFixed(1)]}}
WK_ANCHOR.brazier={fire:[0,-116]};
WK_ANCHOR.forge={hearth:[wM_FG_HEARTH[0],wM_FG_HEARTH[1]-3],anvil:[wM_FG_ANV[0],wM_FG_ANV[1]]};


/* ================= the Salt Road's works: ruins to repair and the King's warship =================
   Thick dark outlines, flat fills with a lit and a shaded side, light from the upper left. Origin = the middle of the building's foot (y up is negative).
     TOWER_ART.sluice / RUIN_ART.sluice        the sluice house (Saltmarsh, top 115); WK_ANCHOR.sluice.mouth
     TOWER_ART.wrecklamp / RUIN_ART.wrecklamp  the wreckers' lamp (Wreckers' Cove, top 160); WK_ANCHOR.wrecklamp.lamp
     RUIN_ART.lighthouse                       the Lighthouse's ruin: sx5_lh's rock and tower broken off, its dome on the rocks
     drawWarship(c,t,o)                        the King's galleon for Signal the fleet; WK_ANCHOR.warship.guns
   Still parts: tw_still for the working buildings, sx5_memo for the ruins and the ship. */

function wS_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}
const wS_K={st:'#c8c5bc',st1:'#dedbd2',st2:'#aba79d',st3:'#8b877d',st4:'#6c685f',salt:'#f7f6f0',slime:'#5d7a46',
  sl:'#566479',sl1:'#73839c',sl2:'#424e60',sl3:'#2e3846',lich:'#d6a640',
  wd:'#8e6a46',wd1:'#ad8656',wd2:'#6a4b31',wd3:'#4a3322',wet:'#584634',
  ir:'#3a3e4a',ir1:'#686e7e',ir2:'#23262e',
  wa:'#3e8692',wa1:'#7ccfdf',wa2:'#2a6470',foam:'#f6fcff',
  sand:'#e3cd96',sand2:'#c8ad74',weed:'#5f8a3a',weed2:'#3d6630',kelp:'#7a7a34'};
const wS_SP={mor:'rgba(70,62,58,.34)',hi:'rgba(255,255,255,.42)',dk:'rgba(50,50,70,.12)',lt:'rgba(255,255,255,.24)'};
/* dressed stone clipped to a polygon: staggered blocks, a lit top-left bevel on each, a few darker and lighter blocks (after tA_stones) */
function wS_stones(c,clip,x0,x1,yb,yt,rh,bw,ph,P){P=P||wS_SP;c.save();poly(c,clip);c.clip();
  const M=new Path2D(),H=new Path2D(),D=new Path2D(),L=new Path2D();let r=0;
  for(let y=yb;y>yt;y-=rh,r++){M.moveTo(x0,y);M.lineTo(x1,y);let x=x0-wS_h(r*1.7+ph)*bw,i=0;
    while(x<x1){const w=bw*(.72+.56*wS_h(r*7.1+i*3.3+ph)),k=wS_h(r*5.3+i*9.7+ph*2.1);
      M.moveTo(x+w,y);M.lineTo(x+w,y-rh);H.moveTo(x+1.3,y-1.6);H.lineTo(x+1.3,y-rh+1.2);H.lineTo(x+w-1.6,y-rh+1.2);
      if(k<.17)D.rect(x,y-rh,w,rh);else if(k>.85)L.rect(x,y-rh,w,rh);x+=w;i++}}
  c.fillStyle=P.dk;c.fill(D);c.fillStyle=P.lt;c.fill(L);c.lineCap='butt';c.lineWidth=1;c.strokeStyle=P.hi;c.stroke(H);c.lineWidth=1.2;c.strokeStyle=P.mor;c.stroke(M);c.lineCap='round';c.restore()}
/* a ragged blob [x,y,rx,ry] list as one path (salt crust, weed, sand drifts) */
function wS_rag(c,L,seed){c.beginPath();for(let j=0;j<L.length;j++){const q=L[j],n=9;for(let i=0;i<=n;i++){const a=i/n*TAU,r=.78+.36*wS_h(seed+j*13+i*1.7),x=q[0]+Math.cos(a)*q[2]*r,y=q[1]+Math.sin(a)*q[3]*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}}
/* a standing gull, its feet at (x,y), facing f (+1 right), size s: now and then it lifts its wings or looks back */
function wS_gull(c,x,y,t,ph,f,s){const fl=Math.pow(Math.max(0,Math.sin(t*.9+ph)),10),bob=Math.sin(t*2.4+ph)*.3,back=Math.sin(t*.53+ph*1.7)>.6;
  c.save();c.translate(x,y);c.scale(f*(s||1),s||1);c.translate(0,-2.6);
  c.beginPath();c.moveTo(-1,1.2+bob);c.lineTo(-1,2.6);c.moveTo(1,1+bob);c.lineTo(1,2.6);sx5_s(c,'#f2b630',.9);
  c.beginPath();c.moveTo(-4.4,-1+bob);c.lineTo(-7.6,.4+bob);c.lineTo(-4.2,1.4+bob);c.closePath();fs(c,'#2b2130',OUT,.8);
  c.beginPath();c.ellipse(-.6,-1.4+bob,4.6,2.8,-.12,0,TAU);fs(c,'#f6f6f2',OUT,1.1);
  c.beginPath();c.moveTo(-3,-2.6+bob);c.quadraticCurveTo(-5.6-fl*2,-6-fl*7+bob,-8-fl*2,-3-fl*9+bob);c.quadraticCurveTo(-3,-.4-fl*3+bob,1.4,-1.6+bob);c.closePath();fs(c,'#9aa4b4',OUT,1);
  if(back){c.translate(5.6,0);c.scale(-1,1)}
  c.beginPath();c.ellipse(2.8,-4.6+bob,2.2,2,0,0,TAU);fs(c,'#f6f6f2',OUT,1);
  poly(c,[4.6,-5+bob,7.6,-4.2+bob,4.6,-3.6+bob]);fs(c,'#f2b630',OUT,.7);sx5_dots(c,[[3.2,-5.2+bob,.55]],'#1b1020');
  c.restore()}
/* water drops falling from (x,y0) to the surface y1 every period, a ring where each lands; ph staggers them */
function wS_drips(c,L,t,col){c.beginPath();const R=[];for(const q of L){const per=q[3]||1.1,u=((t+q[4])/per)%1,fall=.42;
    if(u<fall){const k=u/fall,y=lerp(q[1],q[2],k*k);c.moveTo(q[0]+1,y);c.ellipse(q[0],y,1,1.6,0,0,TAU)}else R.push([q[0],q[2],(u-fall)/(1-fall)])}
  sx5_f(c,col||'rgba(225,245,255,.9)');
  if(R.length){c.beginPath();for(const r of R){const w=1.5+r[2]*7;c.moveTo(r[0]+w,r[1]);c.ellipse(r[0],r[1],w,w*.32,0,0,TAU)}sx5_s(c,'rgba(230,248,255,'+(.7).toFixed(2)+')',1)}}

/* =====================================================================================================
   1. The sluice house (Saltmarsh, top 115): a stone house straddling a channel whose mouth opens toward us (down, toward the sea). Two timber
      gates slide in grooves in its foot; a gallery above carries the winch: an iron handwheel (st.q.wheel, radians) between two gear heads whose
      racks lift the gates (st.q.open 0..1, falling back to st.pw when the game gives none). Open: white water gushes out of the mouth.
      While the gates are down they, the gallery, the racks and the lamp are one still picture (wS_slB0).
      The house x -59..59 (the roof), the quays to x +-71, the ridge -113, the chimney -124; the channel x -33..33, its lip at y 25.
   ===================================================================================================== */
const wS_SLG=[[-1,-29.6,-7.4],[1,7.4,29.6]];   /* the gates: side, x0, x1 */
/* the quays either side of the channel, the channel's bed and its lip */
function wS_slQuay(c,R){const K=wS_K;
  c.fillStyle='rgba(20,20,45,.2)';ell(c,0,10,90,25);c.fill();
  if(!R){/* the run-off: damp sand fanning out from the channel's mouth toward the sea, a trickle across it */
    c.fillStyle='rgba(96,74,40,.26)';ell(c,0,34.6,46,4.8);c.fill();c.fillStyle='rgba(70,120,130,.22)';ell(c,0,34.4,30,3);c.fill();
    c.beginPath();for(const x of[-14,-3,9,19]){c.moveTo(x,33);c.quadraticCurveTo(x*1.15+1,36,x*1.3,38.6)}sx5_s(c,'rgba(210,240,250,.45)',1)}
  for(const s of[-1,1]){const X=v=>s*v,Q=[X(33),-14,X(70),-14,X(71),25,X(33),25];
    poly(c,Q);fs(c,K.st1,OUT,2.4);
    c.save();poly(c,Q);c.clip();
    c.beginPath();for(const y of[-4,6,16]){c.moveTo(X(33),y);c.lineTo(X(72),y)}
    for(let r=0;r<4;r++){const y0=-14+r*10;for(let x=44+((r*7)%11);x<70;x+=12){c.moveTo(X(x),y0);c.lineTo(X(x+.6),y0+10)}}sx5_s(c,'rgba(70,62,58,.3)',1.1);
    c.beginPath();for(let r=0;r<4;r++){const y0=-14+r*10;for(let x=44+((r*7)%11);x<70;x+=12){c.moveTo(X(x+1.4),y0+8.6);c.lineTo(X(x+1.4),y0+1.4);c.lineTo(X(x+10),y0+1.4)}}sx5_s(c,'rgba(255,255,255,.4)',.9);
    if(s>0){c.beginPath();c.rect(X(33),-14,X(70)-X(33),39);sx5_f(c,'rgba(40,40,70,.08)')}
    /* the coping along the channel's edge */
    c.beginPath();c.rect(s<0?-39:33,-6,6,31);sx5_f(c,K.st);c.beginPath();for(let y=-1;y<25;y+=7.4){c.moveTo(X(33),y);c.lineTo(X(39),y)}c.moveTo(X(39),-6);c.lineTo(X(39),25);sx5_s(c,'rgba(70,62,58,.35)',1.1);
    c.beginPath();c.moveTo(X(34.2),-5);c.lineTo(X(34.2),24);sx5_s(c,'rgba(255,255,255,.55)',1);
    if(!R){wS_rag(c,[[X(56),-8,7,2.4],[X(64),12,5,2],[X(46),21,6,2.2]],s*3);sx5_f(c,'rgba(255,255,255,.55)')}
    c.restore();
    /* the face toward the sea, its foot green with weed and barnacles */
    const F=[X(33),25,X(71),25,X(70),33,X(33),33];poly(c,F);fs(c,K.st2,OUT,2.4);
    c.save();poly(c,F);c.clip();c.beginPath();c.moveTo(X(33),29);c.lineTo(X(71),29);for(const x of[40,51,62])c.moveTo(X(x),25),c.lineTo(X(x),29);for(const x of[45,57,68])c.moveTo(X(x),29),c.lineTo(X(x),33);sx5_s(c,'rgba(60,52,48,.4)',1.1);
    c.beginPath();c.rect(X(33)-(s<0?0:0),31,X(71)-X(33),3);sx5_f(c,'rgba(70,100,50,.5)');c.restore();
    sx5_dots(c,[[X(41),31,.8],[X(47),30.6,.7],[X(55),31.4,.8],[X(63),30.8,.7]],'#eef0ea')}
  /* the channel's bed (silted with sand and weed in the ruin), its shaded left side, the lip at the mouth and the step below it */
  const B=[-33,-6,33,-6,33,25,-33,25];poly(c,B);fs(c,R?K.sand2:'#3d5658',OUT,2);
  c.save();poly(c,B);c.clip();
  if(!R){c.beginPath();for(const y of[4,14]){c.moveTo(-33,y);c.lineTo(33,y)}for(const x of[-20,-4,12,26])c.moveTo(x,-6),c.lineTo(x,4),c.moveTo(x-8,4),c.lineTo(x-8,14),c.moveTo(x+2,14),c.lineTo(x+2,25);sx5_s(c,'rgba(20,30,34,.45)',1.1)}
  else{wS_rag(c,[[-6,12,30,11],[14,4,16,7]],7);sx5_f(c,K.sand);wS_rag(c,[[-14,9,11,3.4]],11);sx5_f(c,'rgba(60,120,130,.85)');
    wS_rag(c,[[-14,9,12.4,4.2]],11);sx5_s(c,'rgba(255,255,255,.8)',1.2)}
  c.beginPath();c.rect(-33,-6,5,31);sx5_f(c,'rgba(20,20,40,.28)');c.restore();
  poly(c,[-34,23,34,23,34,27,-34,27]);fs(c,K.st1,OUT,1.8);line(c,-32,24,32,24,'rgba(255,255,255,.6)',1);
  poly(c,[-33,27,33,27,33,33,-33,33]);fs(c,R?K.st3:'#566a66',OUT,1.8);
  c.beginPath();c.rect(-33,30.4,66,2.6);sx5_f(c,'rgba(70,110,50,.6)')}
/* the house's walls, the gate bays, the lintel, the gates' grooves, the upper storey */
function wS_slWall(c,R){const K=wS_K;
  const W=[-50,-4,-50,-94,50,-94,50,-4,33,-4,33,3,-33,3,-33,-4];
  if(R){W.splice(4,4,-50,-94,22,-94,28,-88,36,-90,43,-81,50,-83)}
  poly(c,W);fs(c,K.st,OUT,2.6);
  wS_stones(c,W,-50,50,3,-96,8.6,15,1.3);
  c.save();poly(c,W);c.clip();
  /* lit on the left, shaded on the right, bleached by salt toward the foot, green where the water stands */
  c.beginPath();c.rect(-50,-98,9,103);sx5_f(c,'rgba(255,255,255,.12)');c.beginPath();c.rect(38,-98,14,103);sx5_f(c,'rgba(40,40,80,.13)');
  wS_rag(c,[[-42,-6,9,3.6],[-22,-5,7,2.6],[24,-5,8,3],[44,-7,7,3.4],[-46,-30,3,6],[47,-44,2.6,7]],R?21:5);sx5_f(c,R?'rgba(255,255,255,.7)':'rgba(255,255,255,.5)');
  c.beginPath();c.rect(-33,-2,66,6);sx5_f(c,'rgba(60,96,52,.55)');
  /* rust and wet streaks run down from the gallery */
  c.beginPath();for(const x of[-44,-26,-14,16,27,41]){c.moveTo(x-1,-43);c.lineTo(x+1,-43);c.lineTo(x+.6,-43+10+((x*7)%9));c.lineTo(x-.6,-43+8+((x*5)%7));c.closePath()}sx5_f(c,R?'rgba(90,60,40,.3)':'rgba(90,70,50,.16)');
  if(R){c.beginPath();c.moveTo(-12,-94);c.lineTo(-9,-84);c.lineTo(-13,-74);c.lineTo(-9,-64);c.moveTo(40,-81);c.lineTo(36,-70);c.lineTo(39,-56);sx5_s(c,'rgba(40,32,40,.6)',1.3);
    wS_rag(c,[[-30,-74,6,3],[16,-60,5,2.6],[42,-20,4,6]],31);sx5_f(c,'rgba(255,255,255,.45)');
    /* a block fallen out of the wall */
    c.beginPath();c.rect(-41,-27,9,7.6);fs(c,'#2a2428',OUT,1.2);c.beginPath();c.rect(-41,-27,9,2);sx5_f(c,'rgba(0,0,0,.4)');
    wS_rag(c,[[-44,-58,5,4],[24,-74,4,5],[-6,-22,3,3]],33);sx5_f(c,'rgba(70,96,52,.4)');
    c.beginPath();c.rect(-52,-100,104,106);sx5_f(c,'rgba(120,104,80,.13)');
    { const g=c.createLinearGradient(0,-94,0,-70);g.addColorStop(0,'rgba(50,40,40,.35)');g.addColorStop(1,'rgba(50,40,40,0)');c.fillStyle=g;c.beginPath();c.rect(-52,-96,104,28);c.fill()}}
  c.restore();
  /* quoins at the corners */
  c.beginPath();for(const s of[-1,1])for(let i=0;i<10;i++){const y=-4-i*9,w=i%2?6:11;if(R&&s>0&&y<-76)continue;c.rect(s<0?-50:50-w,y-9,w,9)}fs(c,K.st1,'rgba(43,33,48,.55)',1.1);
  /* the string course under the gallery */
  c.beginPath();c.rect(-50,-52,100,3.4);fs(c,K.st1,'rgba(43,33,48,.6)',1.1);
  /* the gate bays: dark tunnels, a lit reveal on the right of each, the lintel's shade */
  for(const g of wS_SLG){const x0=g[1]-.4,x1=g[2]+.4;c.beginPath();c.rect(x0,-31,x1-x0,34);fs(c,'#1c2228',OUT,2);
    c.beginPath();c.rect(x1-4,-31,4,34);sx5_f(c,K.st2);c.beginPath();c.rect(x0,-31,x1-x0-4,4);sx5_f(c,'rgba(0,0,0,.4)');
    c.beginPath();c.moveTo(x0+2,-2);c.lineTo(x1-6,-2);sx5_s(c,'rgba(120,200,220,.25)',1.2)}
  /* the lintel and its keystone with a carved anchor */
  poly(c,[-36,-31,36,-31,36,-40,-36,-40]);fs(c,K.st1,OUT,2.2);
  c.beginPath();for(const x of[-23,-11,11,23]){c.moveTo(x,-31);c.lineTo(x,-40)}sx5_s(c,'rgba(70,62,58,.4)',1.1);line(c,-34,-39,34,-39,'rgba(255,255,255,.55)',1);
  if(R){c.beginPath();c.moveTo(-18,-40);c.lineTo(-16,-36);c.lineTo(-19,-31);sx5_s(c,'rgba(40,32,40,.7)',1.2)}
  poly(c,[-7,-29,7,-29,8,-45,-8,-45]);fs(c,K.st1,OUT,2);c.beginPath();c.rect(3,-44,4.6,15);sx5_f(c,'rgba(40,40,80,.14)');
  c.beginPath();c.arc(0,-41.4,1.6,0,TAU);c.moveTo(0,-39.8);c.lineTo(0,-32.2);c.moveTo(-2.6,-38.6);c.lineTo(2.6,-38.6);c.moveTo(-4,-35.4);c.quadraticCurveTo(-3.4,-31.6,0,-32);c.quadraticCurveTo(3.4,-31.6,4,-35.4);
  sx5_s(c,'rgba(70,60,52,.75)',1.3);if(R){c.beginPath();c.moveTo(2,-45);c.lineTo(4,-41);c.lineTo(8,-42);c.closePath();sx5_f(c,'#6c685f')}
  /* the grooves: timber posts, iron cramps */
  const PO=R?[[-31.5,-50],[-5.5,-50],[5.5,-50],[31.5,-34]]:[[-31.5,-50],[-5.5,-50],[5.5,-50],[31.5,-50]];
  c.beginPath();for(const p of PO)c.rect(p[0]-1.9,p[1],3.8,3-p[1]);fs(c,K.wd2,OUT,1.4);
  c.beginPath();for(const p of PO){c.moveTo(p[0]-.6,p[1]+2);c.lineTo(p[0]-.6,1)}sx5_s(c,'rgba(255,220,180,.25)',.9);
  c.beginPath();for(const p of PO)for(const y of[-14,-38])if(y>p[1]){c.rect(p[0]-2.6,y,5.2,2.4)}fs(c,K.ir,OUT,.9);
  if(R){c.save();c.translate(31.5,-34);c.rotate(.42);c.beginPath();c.rect(-1.9,-16,3.8,16);fs(c,K.wd2,OUT,1.4);poly(c,[-1.9,0,-1,2.4,.4,.6,1.9,2.6,1.9,0]);fs(c,'#c9a77a',OUT,.8);c.restore();
    poly(c,[29.6,-34,30.6,-37,32,-34.6,33.4,-37.4,33.4,-34]);fs(c,'#c9a77a',OUT,.8)}
  /* the upper storey: a shuttered window, the door onto the gallery */
  c.beginPath();c.rect(-45,-84,13,13);fs(c,R?'#14161c':'#2c3446',OUT,1.6);
  if(!R){c.beginPath();c.rect(-43.6,-78,10.2,5.6);sx5_f(c,'#ffd98a');c.beginPath();c.moveTo(-38.5,-84);c.lineTo(-38.5,-71);c.moveTo(-45,-77.5);c.lineTo(-32,-77.5);sx5_s(c,'#3a2e2a',1.2);
    line(c,-43.6,-82.6,-41,-79.6,'rgba(255,255,255,.35)',.9);
    for(const x of[-51,-32]){poly(c,[x,-85,x+6,-84,x+6,-70.4,x,-71.4]);fs(c,'#4d6f94',OUT,1.3);c.beginPath();c.moveTo(x+2,-83.6);c.lineTo(x+2,-71.6);c.moveTo(x+4,-83.8);c.lineTo(x+4,-71.2);sx5_s(c,'rgba(20,30,50,.4)',.8)}}
  else{poly(c,[-32,-84,-27,-87,-25,-73,-30,-70]);fs(c,'#56677c',OUT,1.3);c.beginPath();c.moveTo(-28.6,-84);c.lineTo(-27.4,-73);sx5_s(c,'rgba(20,30,50,.4)',.8);
    c.beginPath();c.moveTo(-45,-84);c.lineTo(-41,-80);c.lineTo(-44,-76);sx5_s(c,'rgba(255,255,255,.2)',.8)}
  c.beginPath();c.rect(-46.4,-71,15.8,2.6);fs(c,K.st1,OUT,1.1);
  const door=()=>{c.beginPath();c.moveTo(33,-54);c.lineTo(33,-71);c.quadraticCurveTo(39.5,-79,46,-71);c.lineTo(46,-54);c.closePath()};
  c.beginPath();c.moveTo(31,-54);c.lineTo(31,-71.6);c.quadraticCurveTo(39.5,-82,48,-71.6);c.lineTo(48,-54);c.closePath();fs(c,K.st1,OUT,1.6);
  door();fs(c,R?'#16141a':K.wd,OUT,1.5);
  if(!R){c.save();door();c.clip();c.beginPath();for(const x of[36.3,39.6,42.9]){c.moveTo(x,-80);c.lineTo(x,-54)}sx5_s(c,'rgba(40,24,12,.5)',1);
    c.beginPath();c.rect(33,-59,13,2);c.rect(33,-69,13,2);sx5_f(c,K.ir);c.restore();sx5_dots(c,[[43.6,-62,1.1]],'#e2b84d')}
  else{poly(c,[33,-54,33,-71,30,-73,27,-58]);fs(c,K.wd2,OUT,1.3);c.beginPath();c.moveTo(31,-70);c.lineTo(29,-60);sx5_s(c,'rgba(30,18,10,.5)',.9)}
  /* the lamp's bracket */
  c.beginPath();c.moveTo(48,-80);c.lineTo(56,-80);c.quadraticCurveTo(59,-80,58,-83);if(R){c.moveTo(56,-80);c.lineTo(58,-76)}sx5_s(c,OUT,3);sx5_s(c,K.ir,1.4)}
/* the slate roof (half fallen in, bare rafters, in the ruin) and the chimney */
function wS_slRoof(c,R){const K=wS_K,RF=[-59,-90,59,-90,37,-117,-37,-117];
  c.beginPath();c.rect(-50,-94,100,10);sx5_f(c,'rgba(30,24,40,.28)');
  if(R){/* the open half: the dark loft, the far gable's top, the rafters and battens left bare */
    const OP=[-6,-90,59,-90,37,-117,-4,-117];poly(c,OP);fs(c,'#2c2428',OUT,2.2);
    c.save();poly(c,OP);c.clip();
    poly(c,[-6,-117,40,-117,44,-109,-6,-109]);sx5_f(c,K.st3);c.beginPath();c.moveTo(-6,-109);c.lineTo(44,-109);for(const x of[4,16,28])c.moveTo(x,-117),c.lineTo(x,-109);sx5_s(c,'rgba(30,24,30,.5)',1);
    c.beginPath();c.rect(-6,-109,70,3);sx5_f(c,'rgba(0,0,0,.35)');
    c.beginPath();c.rect(-6,-96,70,6);sx5_f(c,'rgba(140,110,80,.28)');c.restore();
    const RA=[[2,-90,2,-117],[14,-90,13,-117],[26,-90,24,-114],[38,-90,32,-109],[50,-90,37,-116]];
    sx5_bars(c,RA,2,K.wd2);c.beginPath();for(const r of RA){c.moveTo(r[0]-.6,r[1]-1);c.lineTo(r[2]-.6,r[3]+1)}sx5_s(c,'rgba(255,220,170,.3)',.8);
    sx5_bars(c,[[-4,-99,46,-99],[-4,-108,33,-108]],1.2,K.wd1);
    sx5_bars(c,[[33,-93,47,-104]],1.8,K.wd2)}
  const RS=R?[-59,-90,-6,-90,-2,-95,-8,-101,-3,-107,-7,-112,-4,-117,-37,-117]:RF;
  poly(c,RS);fs(c,K.sl,OUT,2.6);
  c.save();poly(c,RS);c.clip();
  /* slate courses: staggered joints, odd slates lighter or darker, orange lichen, gull streaks */
  const M=new Path2D(),D=new Path2D(),L=new Path2D();let r=0;
  for(let y=-90;y>-118;y-=4.5,r++){M.moveTo(-60,y);M.lineTo(60,y);for(let x=-60+(r%2)*3.5;x<60;x+=7){M.moveTo(x,y);M.lineTo(x+.4,y-4.5);const k=wS_h(r*3.1+x*.37);if(k<.14)D.rect(x,y-4.5,7,4.5);else if(k>.88)L.rect(x,y-4.5,7,4.5)}}
  c.fillStyle='rgba(20,26,40,.22)';c.fill(D);c.fillStyle='rgba(255,255,255,.14)';c.fill(L);c.lineWidth=1;c.strokeStyle='rgba(25,30,45,.55)';c.stroke(M);
  poly(c,[-59,-90,-37,-117,-27,-117,-46,-90]);sx5_f(c,'rgba(255,255,255,.14)');poly(c,[59,-90,37,-117,28,-117,46,-90]);sx5_f(c,'rgba(16,20,40,.25)');
  sx5_dots(c,[[-40,-95,1.6,.9],[-36,-104,1.2,.7],[-18,-97,1.4,.8],[8,-109,1.1,.6],[22,-94,1.6,.9],[-26,-113,1,.6],[34,-101,1.2,.7]].filter(q=>!R||q[0]<-8),K.lich);
  c.beginPath();for(const q of(R?[[-20,-117],[-31,-117]]:[[12,-117],[-30,-117]])){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+1.4,q[1]+8,q[0]-.4,q[1]+16)}sx5_s(c,'rgba(255,255,255,.55)',1.3);
  c.restore();poly(c,RS);sx5_s(c,OUT,2.6);
  /* the hips and the ridge */
  c.beginPath();c.moveTo(-59,-90);c.lineTo(-37,-117);if(!R){c.moveTo(59,-90);c.lineTo(37,-117)}c.moveTo(-37,-117);c.lineTo(R?-4:37,-117);sx5_s(c,OUT,5.4);sx5_s(c,K.sl1,3);
  c.beginPath();c.moveTo(-36,-118);c.lineTo(R?-6:30,-118);sx5_s(c,'rgba(255,255,255,.35)',1);
  if(R){sx5_bars(c,[[-4,-117,37,-117]],2.2,K.wd2);
    /* a few slates still hanging at the torn edge */
    c.beginPath();for(const q of[[-3,-97,.5],[-1,-105,-.3],[0,-113,.4]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.rect(0,-2.2,6,4.4);c.restore()}fs(c,K.sl,OUT,1.1)}
  /* the eaves' board */
  c.beginPath();c.moveTo(-59,-90);c.lineTo(R?-6:59,-90);sx5_s(c,OUT,3.6);sx5_s(c,K.wd2,1.6);
  /* the chimney (broken off in the ruin) */
  const ct=R?-116:-126;poly(c,R?[-29,-104,-29,-118,-25,-115,-22,-120,-18,-116,-15,-117,-15,-104]:[-29,-104,-29,-126,-15,-126,-15,-104]);fs(c,K.st,OUT,2);
  c.beginPath();c.rect(-20,ct,5,22);sx5_f(c,'rgba(40,40,80,.16)');c.beginPath();c.moveTo(-29,-112);c.lineTo(-15,-112);c.moveTo(-22,-112);c.lineTo(-22,-104);sx5_s(c,'rgba(70,62,58,.4)',1);
  if(!R){c.beginPath();c.rect(-31,-130,18,4);fs(c,K.st1,OUT,1.6);c.beginPath();c.ellipse(-22,-130,5.6,1.4,0,0,TAU);sx5_f(c,'#1d1a1e');
    c.beginPath();c.moveTo(-29,-126);c.lineTo(-29,-120);sx5_s(c,'rgba(20,16,20,.3)',2)}
  else{c.beginPath();c.ellipse(-22,-117,4.6,1.2,0,0,TAU);sx5_f(c,'#1d1a1e')}}
/* the gallery: knee braces, the deck, the fascia; the gear heads' iron stands and the shaft (R: broken, planks gone) */
function wS_slGallery(c,R){const K=wS_K;
  /* the cutwater on the pier between the gates */
  poly(c,[-7,-13,0,-4,0,5,-7,3]);fs(c,K.st1,OUT,1.8);poly(c,[0,-4,7,-13,7,3,0,5]);fs(c,K.st2,OUT,1.8);poly(c,[-7,-13,7,-13,0,-4]);fs(c,K.st1,OUT,1.6);
  c.beginPath();c.moveTo(-7,1);c.lineTo(0,3);c.lineTo(7,1);c.lineTo(7,4);c.lineTo(0,6);c.lineTo(-7,4);c.closePath();sx5_f(c,'rgba(70,110,50,.7)');
  /* knee braces */
  sx5_bars(c,[[-47,-37,-49,-43],[47,-37,49,-43],[-19,-37,-21,-43],[19,-37,21,-43]].filter((b,i)=>!R||i!==1),2.2,K.wd2);
  if(R)sx5_bars(c,[[47,-37,53,-32]],2.2,K.wd2);
  /* the deck: planks laid toward us */
  const DK=R?[-57,-54,40,-54,44,-51,38,-49,42,-47,-57,-47]:[-57,-54,57,-54,57,-47,-57,-47];
  poly(c,DK);fs(c,K.wd1,OUT,2);c.save();poly(c,DK);c.clip();c.beginPath();for(let x=-52;x<57;x+=5.6){c.moveTo(x,-54);c.lineTo(x,-47)}sx5_s(c,'rgba(70,44,24,.45)',1);
  c.beginPath();c.rect(-57,-54,114,2);sx5_f(c,'rgba(30,20,10,.3)');
  if(R){c.beginPath();c.rect(-30.2,-54,5.6,7);c.rect(-8,-54,11.2,7);c.rect(20,-54,5.6,7);sx5_f(c,'#231c22')}c.restore();
  /* the fascia */
  const FA=R?[-57,-47,36,-47,30,-43,-57,-43]:[-57,-47,57,-47,57,-43,-57,-43];poly(c,FA);fs(c,K.wd2,OUT,1.8);line(c,-55,-46.2,R?30:55,-46.2,'rgba(255,220,170,.3)',.9);
  if(R){c.save();c.translate(38,-46);c.rotate(.75);c.beginPath();c.rect(0,-2,20,4);fs(c,K.wd2,OUT,1.6);c.restore()}
  /* the gear heads' A-stands, the handwheel's stand, the shaft between them */
  for(const x of(R?[-24]:[-24,0,24])){c.beginPath();c.moveTo(x-6,-50);c.lineTo(x,-66);c.lineTo(x+6,-50);sx5_s(c,OUT,4.6);sx5_s(c,K.ir,2.6);c.beginPath();c.moveTo(x-4.4,-54);c.lineTo(x+4.4,-54);sx5_s(c,OUT,3);sx5_s(c,K.ir,1.4);
    c.beginPath();c.rect(x-7.5,-51,15,2.6);fs(c,K.ir2,OUT,1)}
  if(!R){c.beginPath();c.moveTo(-24,-66);c.lineTo(24,-66);sx5_s(c,OUT,4.4);sx5_s(c,K.ir1,2.2);sx5_dots(c,[[-12,-66,1.6],[12,-66,1.6]],K.ir2)}
  else{c.beginPath();c.moveTo(-24,-66);c.lineTo(-7,-53);sx5_s(c,OUT,4.4);sx5_s(c,'#7a4a32',2.2);poly(c,[-8.6,-55.4,-5.4,-54,-6,-51.6,-8,-52.6]);fs(c,'#9a6a4a',OUT,.8)}}
/* the front rail of the gallery and the ladder up to it (R: most of it gone, the ladder fallen) */
function wS_slRail(c,R){const K=wS_K;
  if(!R){const PX=[-56,-38,-10,10,38,56];sx5_bars(c,PX.map(x=>[x,-46,x,-61]),1.8,K.wd2);
    c.beginPath();c.moveTo(-57,-61);c.lineTo(57,-61);c.moveTo(-57,-54);c.lineTo(57,-54);sx5_s(c,OUT,4.2);sx5_s(c,K.wd1,2.2);line(c,-56,-61.8,56,-61.8,'rgba(255,230,190,.45)',.9);
    /* a coil of rope hung on the rail, a life ring */
    c.beginPath();c.ellipse(-46,-56,4.2,5,0,0,TAU);sx5_s(c,OUT,3.4);sx5_s(c,'#cfae74',1.8);
    c.save();c.beginPath();c.ellipse(46,-53.6,5.4,5.6,0,0,TAU);c.moveTo(48.6,-53.6);c.ellipse(46,-53.6,2.6,2.8,0,0,TAU,true);fs(c,'#f6f2e8',OUT,1.3);c.clip('evenodd');c.beginPath();c.moveTo(46,-53.6);c.arc(46,-53.6,7,-Math.PI/4,Math.PI/4);c.closePath();c.moveTo(46,-53.6);c.arc(46,-53.6,7,Math.PI*3/4,Math.PI*5/4);c.closePath();sx5_f(c,'#d8402a');c.restore();
    /* the ladder from the quay */
    sx5_bars(c,[[-66,22,-58,-56],[-58,22,-51,-52]],1.8,K.wd);c.beginPath();for(let k=1;k<10;k++){const u=k/10,x0=lerp(-66,-58,u),y0=lerp(22,-56,u),x1=lerp(-58,-51,u),y1=lerp(22,-52,u);c.moveTo(x0,y0);c.lineTo(x1,y1)}sx5_s(c,OUT,3);sx5_s(c,K.wd1,1.4)}
  else{sx5_bars(c,[[-56,-46,-56,-61],[-38,-46,-38,-58],[10,-46,11,-55]],1.8,K.wd2);
    c.beginPath();c.moveTo(-57,-61);c.lineTo(-40,-58.6);c.moveTo(-38,-57);c.lineTo(-31,-44);sx5_s(c,OUT,4.2);sx5_s(c,K.wd1,2.2);
    /* the ladder lies on the quay, a rung broken */
    sx5_bars(c,[[-70,16,-44,-4],[-66,22,-40,2]],1.8,K.wd);c.beginPath();for(let k=1;k<6;k++){if(k===3)continue;const u=k/6;c.moveTo(lerp(-70,-44,u),lerp(16,-4,u));c.lineTo(lerp(-66,-40,u),lerp(22,2,u))}sx5_s(c,OUT,3);sx5_s(c,K.wd1,1.4)}}
/* things on the quays: sacks of salt, a barrel, a bollard and a lobster pot (R: slates fallen, sand drifted, a broken pot) */
function wS_slProps(c,R){const K=wS_K;
  const sack=(x,y,s,r)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-9,-9,-5,-13);c.lineTo(-3,-15);c.lineTo(3,-15);c.lineTo(5,-13);c.quadraticCurveTo(9,-9,7,0);c.quadraticCurveTo(0,2.4,-7,0);c.closePath();fs(c,'#e9dfc6',OUT,1.6);
    c.beginPath();c.moveTo(-3,-14);c.lineTo(3,-14);sx5_s(c,'#8a6a3a',1.6);c.beginPath();c.moveTo(2,-11);c.quadraticCurveTo(6,-6,4,-1);sx5_s(c,'rgba(120,100,60,.35)',1.2);c.restore()};
  if(!R){sack(-62,6,1,-.08);sack(-52,10,.9,.1);
    c.save();c.translate(-64,22);rr(c,-6.5,-15,13,15,3.4);fs(c,K.wd,OUT,1.7);c.beginPath();c.moveTo(-6.5,-11);c.lineTo(6.5,-11);c.moveTo(-6.5,-4);c.lineTo(6.5,-4);sx5_s(c,K.ir,1.6);c.beginPath();c.ellipse(0,-15,6.5,2.2,0,0,TAU);fs(c,K.wd1,OUT,1.3);c.restore()}
  else{wS_rag(c,[[-58,-8,13,5],[-63,6,8,4]],43);sx5_f(c,K.sand);sack(-60,12,1,1.35);wS_rag(c,[[-54,20,9,2.6]],41);sx5_f(c,K.sand);
    c.beginPath();c.rect(-46,-1,8,6);fs(c,K.st,OUT,1.4);c.beginPath();c.rect(-46,-1,8,1.6);sx5_f(c,'rgba(255,255,255,.4)')}
  /* right: a bollard with a mooring rope down to the channel, a lobster pot */
  c.save();c.translate(56,4);c.beginPath();c.moveTo(-4.4,0);c.lineTo(-4,-9);c.quadraticCurveTo(0,-12,4,-9);c.lineTo(4.4,0);c.quadraticCurveTo(0,2,-4.4,0);fs(c,K.ir,OUT,1.6);
  c.beginPath();c.ellipse(0,-9.6,5,1.8,0,0,TAU);fs(c,K.ir1,OUT,1.2);line(c,-2.6,-2,-2.6,-8,'rgba(255,255,255,.3)',1);c.restore();
  if(!R){c.beginPath();c.ellipse(56,-1,6.6,2.6,0,0,TAU);sx5_s(c,OUT,3.2);sx5_s(c,'#cfae74',1.6);c.beginPath();c.moveTo(51,0);c.quadraticCurveTo(44,6,38,4);sx5_s(c,OUT,2.6);sx5_s(c,'#cfae74',1.2)}
  c.save();c.translate(62,20);if(R)c.rotate(.3);rr(c,-8,-9,16,9,3.6);fs(c,R?'#8a6a44':'#a8783e',OUT,1.4);c.beginPath();for(const x of[-4,0,4]){c.moveTo(x,-9);c.lineTo(x,0)}c.moveTo(-8,-4.6);c.lineTo(8,-4.6);sx5_s(c,'#6b4526',.9);
  if(R){c.beginPath();c.moveTo(-2,-9);c.lineTo(1,-12);c.moveTo(3,-9);c.lineTo(6,-11);sx5_s(c,'#6b4526',1)}c.restore();
  if(R){/* fallen slates on the right quay, a broken plank */
    c.beginPath();for(const q of[[44,-8,.3],[50,-11,-.4],[66,-4,.6],[40,12,-.2],[47,15,.9],[68,9,.1]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);c.rect(-3,-2,6,4);c.restore()}fs(c,K.sl,OUT,1);
    sx5_bars(c,[[44,22,64,26]],2.2,K.wd2)}}
/* the live water: still and dripping while the gates are down; white water gushing while they are up */
function wS_slWater(c,t,open,pw){const f=open;
  c.save();poly(c,[-33,3,33,3,33,25,-33,25]);c.clip();
  c.beginPath();c.rect(-33,3,66,22);c.fillStyle='rgba(58,128,140,.82)';c.fill();
  if(f>.02){c.beginPath();c.rect(-33,3,66,22);c.fillStyle='rgba(160,225,240,'+(.85*Math.min(1,f*1.6)).toFixed(3)+')';c.fill()}
  c.beginPath();c.rect(-33,3,66,4);sx5_f(c,'rgba(20,40,50,'+(.35*(1-f)).toFixed(3)+')');
  /* ripples drifting toward the mouth */
  c.beginPath();const n=f>.02?16:6;for(let i=0;i<n;i++){const x=-28+((i*37)%56),sp=f>.02?18+f*40:3,y=5+((t*sp+i*5.3)%19),w=f>.02?3+f*4:4;c.moveTo(x-w,y);c.quadraticCurveTo(x,y-1.4,x+w,y)}
  sx5_s(c,f>.02?'rgba(255,255,255,'+(.5+.4*f).toFixed(3)+')':'rgba(200,240,250,.45)',f>.02?1.6:1);
  c.restore();
  if(f<=.02){/* drips through the gates' seams and a trickle over the lip */
    c.beginPath();for(const g of wS_SLG){for(const x of[g[1]+5,g[2]-6]){c.moveTo(x,-9);c.quadraticCurveTo(x+.6,-3,x,3)}}sx5_s(c,'rgba(210,240,255,.55)',1);
    wS_drips(c,[[-23,-1,6,1.3,0],[-12,-1,5,1.7,.6],[14,-1,6,1.5,.3],[25,-1,5,1.2,.9]],t);
    c.beginPath();for(const x of[-8,6]){c.moveTo(x,24);c.quadraticCurveTo(x+.5,28,x,32)}sx5_s(c,'rgba(210,240,255,.6)',1.2);return}
  /* foaming jets out from under the gates */
  const J=[];for(const g of wS_SLG){const cx=(g[1]+g[2])/2;for(let i=0;i<5;i++){const u=(t*1.6+i/5+g[0]*.13)%1;J.push([cx+(i-2)*4.2+Math.sin(t*7+i)*1.2,4+u*12*f,(3+4*f)*(1-u*.5),(2+2.4*f)*(1-u*.4)])}}
  c.beginPath();for(const q of J){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}sx5_f(c,'rgba(255,255,255,'+(.55+.4*f).toFixed(3)+')');
  for(const g of wS_SLG){const x0=g[1],x1=g[2],h=4+8*f;c.beginPath();c.moveTo(x0,3-h);c.lineTo(x1,3-h);c.quadraticCurveTo(x1+2,6,x1+1,8+6*f);c.lineTo(x0-1,8+6*f);c.quadraticCurveTo(x0-2,6,x0,3-h);c.closePath();sx5_f(c,'rgba(235,250,255,'+(.8*f+.1).toFixed(3)+')');
    c.beginPath();for(let k=0;k<4;k++){const x=lerp(x0+2,x1-2,k/3),u=(t*2.2+k*.27)%1;c.moveTo(x,3-h+1+u*4);c.lineTo(x+Math.sin(k+t*5)*.8,8+u*6*f)}sx5_s(c,'rgba(120,200,225,.6)',1.1)}
  /* over the lip: a white fall, churning foam below, spray flying out toward the sea */
  const wf=33*Math.min(1,.4+f*.8);c.beginPath();c.moveTo(-wf,23);c.lineTo(wf,23);c.quadraticCurveTo(wf+3,29,wf+2+6*f,34);c.lineTo(-wf-2-6*f,34);c.quadraticCurveTo(-wf-3,29,-wf,23);c.closePath();sx5_f(c,'rgba(240,252,255,'+(.75+.2*f).toFixed(3)+')');
  c.beginPath();for(let k=0;k<9;k++){const x=lerp(-wf+3,wf-3,k/8),u=(t*2.6+k*.37)%1;c.moveTo(x,24+u*6);c.lineTo(x+(x/wf)*2,30+u*6)}sx5_s(c,'rgba(110,190,215,.55)',1.2);
  const FO=[];for(let i=0;i<10;i++){const u=(t*1.2+i/10)%1,x=lerp(-wf-4,wf+4,(i*.618)%1);FO.push([x+(x/40)*u*12,33+u*3,(2.6+4*f)*(1-u*.6),(1.4+1.4*f)*(1-u*.5)])}
  c.beginPath();for(const q of FO){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}sx5_f(c,'rgba(255,255,255,.92)');
  c.beginPath();for(let i=0;i<14;i++){const u=(t*1.5+i/14)%1,a=-Math.PI*(.12+.76*((i*.37)%1)),sp=(18+((i*7)%9)*3)*f,x=Math.cos(a)*sp*u*1.6,y=29-Math.sin(-a)*sp*u*.9+u*u*12*f,r=1.5*(1-u)+.4;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,'rgba(255,255,255,.85)');
  sx5_puff(c,0,24,22+10*f,'235,248,255',.25*f+(pw>0?.1:0),.45)}
/* a gate: oak boards, iron straps, green slime on the lowest, its rack rising from its top; dy lifts it */
function wS_slGate(c,g,dy,t){const K=wS_K,x0=g[1],x1=g[2],w=x1-x0;c.save();c.beginPath();c.rect(x0-4,-110,w+8,113.4);c.clip();c.translate(0,dy);
  const top=-30;c.beginPath();c.rect(x0,top,w,33);fs(c,K.wd2,OUT,1.8);
  c.beginPath();for(const y of[-22,-14,-6])c.rect(x0,y,w,.9);sx5_f(c,'rgba(20,10,4,.55)');c.beginPath();for(const y of[-29,-21,-13,-5])c.rect(x0+1,y,w-2,1);sx5_f(c,'rgba(255,220,170,.22)');
  c.beginPath();c.rect(x0,-5,w,8);sx5_f(c,'rgba(60,100,50,.55)');
  c.beginPath();c.rect(x0+3,top,2.6,33);c.rect(x1-5.6,top,2.6,33);c.rect(x0,top,w,2.6);fs(c,K.ir,OUT,.8);
  sx5_dots(c,[[x0+4.3,-25,.7],[x0+4.3,-16,.7],[x0+4.3,-8,.7],[x1-4.3,-25,.7],[x1-4.3,-16,.7],[x1-4.3,-8,.7]],'#9aa0ac');
  if(dy<-1){c.beginPath();for(let k=0;k<5;k++){const x=lerp(x0+2,x1-2,k/4),u=(t*3+k*.31)%1;c.moveTo(x,3.4+u*3);c.lineTo(x,3.4+u*3+2.6)}sx5_s(c,'rgba(220,245,255,.8)',1)}
  wS_slRackBar(c,g,top);c.restore()}
function wS_slRackBar(c,g,top){const K=wS_K,rx=(g[1]+g[2])/2+g[0]*-1.8;c.beginPath();c.rect(rx-1.6,top-40,3.2,40);fs(c,K.ir,OUT,1);c.beginPath();c.rect(rx-2.4,top-41.6,4.8,2.4);fs(c,K.ir1,OUT,.8);
  c.beginPath();for(let y=top-38;y<top-2;y+=3){const sx=rx+g[0]*1.6;c.moveTo(sx,y);c.lineTo(sx+g[0]*1.4,y+1);c.lineTo(sx,y+2)}fs(c,K.ir1,OUT,.6);line(c,rx-.5,top-38,rx-.5,top-4,'rgba(255,255,255,.3)',.7)}
/* the rack's part above the gallery's deck, through its iron collar */
function wS_slRack(c,g,dy){const rx=(g[1]+g[2])/2+g[0]*-1.8;c.save();c.beginPath();c.rect(rx-6,-140,12,89);c.clip();wS_slRackBar(c,g,-30+dy);c.restore();
  c.beginPath();c.rect(rx-3,-52,6,2.6);fs(c,wS_K.ir2,OUT,.9)}
/* cogs seen face on, all in one go: L = [[x, y, radius, teeth, angle]] */
function wS_cogs(c,L,col){c.beginPath();for(const q of L){const [x,y,r,n,a]=q;for(let i=0;i<n*2;i++){const a0=a+i*Math.PI/n,rr2=i%2?r:r+2.2,f=i?'lineTo':'moveTo';c[f](x+Math.cos(a0-.18)*rr2,y+Math.sin(a0-.18)*rr2);c.lineTo(x+Math.cos(a0+.18)*rr2,y+Math.sin(a0+.18)*rr2)}c.closePath()}fs(c,col,OUT,1.3);
  c.beginPath();for(const q of L){const [x,y,r,,a]=q,ri=r*.55;c.moveTo(x+ri,y);c.ellipse(x,y,ri,ri,0,0,TAU);for(let i=0;i<4;i++){const b=a+i*Math.PI/2;c.moveTo(x+Math.cos(b)*ri,y+Math.sin(b)*ri);c.lineTo(x,y)}}sx5_s(c,'rgba(0,0,0,.33)',1.1);
  c.beginPath();for(const q of L){c.moveTo(q[0]+1.8,q[1]);c.ellipse(q[0],q[1],1.8,1.8,0,0,TAU)}fs(c,'#9aa0ac',OUT,.9)}
function wS_cog(c,x,y,r,n,a,col){wS_cogs(c,[[x,y,r,n,a]],col)}
/* the handwheel: an iron rim on six spokes, wooden handles; a = its angle */
function wS_wheel(c,x,y,r,a){const K=wS_K;c.save();c.translate(x,y);
  c.beginPath();for(let i=0;i<6;i++){const b=a+i*TAU/6;c.moveTo(Math.cos(b)*r,Math.sin(b)*r);c.lineTo(Math.cos(b)*(r+5),Math.sin(b)*(r+5))}sx5_s(c,OUT,4.2);sx5_s(c,K.wd1,2.4);
  c.beginPath();for(let i=0;i<6;i++){const b=a+i*TAU/6;c.moveTo(0,0);c.lineTo(Math.cos(b)*r,Math.sin(b)*r)}sx5_s(c,OUT,3.6);sx5_s(c,K.ir,1.8);
  c.beginPath();c.ellipse(0,0,r,r,0,0,TAU);sx5_s(c,OUT,5);sx5_s(c,K.ir,3);c.beginPath();c.ellipse(0,0,r,r,0,Math.PI*.95,Math.PI*1.6);sx5_s(c,'rgba(190,200,220,.55)',1.1);
  c.beginPath();c.ellipse(0,0,3.6,3.6,0,0,TAU);fs(c,K.ir1,OUT,1.3);sx5_dots(c,[[-1,-1,1]],'rgba(255,255,255,.6)');
  c.beginPath();for(let i=0;i<6;i++){const b=a+i*TAU/6;c.moveTo(Math.cos(b)*(r+5)+1.6,Math.sin(b)*(r+5));c.ellipse(Math.cos(b)*(r+5),Math.sin(b)*(r+5),1.6,1.6,0,0,TAU)}fs(c,'#c99a62',OUT,.9);
  c.restore()}
/* the lamp at the gallery door, hanging from its bracket (still; its glow flickers live) */
function wS_slLamp(c){const K=wS_K;c.save();c.translate(57.4,-82);line(c,0,0,0,5,OUT,1.4);
  poly(c,[-3.4,5,3.4,5,4.2,7,-4.2,7]);fs(c,K.ir,OUT,1);rr(c,-3.4,7,6.8,8.4,1.2);fs(c,'#ffd57a',OUT,1.3);line(c,0,7,0,15.4,K.ir,.9);line(c,-2.2,8.6,-2.2,13.6,'rgba(255,255,255,.8)',.8);
  poly(c,[-4,15.4,4,15.4,2.6,17.4,-2.6,17.4]);fs(c,K.ir,OUT,1);c.restore()}
function wS_sluice(c,st){const t=+st.t||0,q=st.q||{},pw=clamp(+st.pw||0,0,1),open=q.open!=null?clamp(+q.open||0,0,1):pw,wa=q.wheel!=null?+q.wheel||0:t*.35,K=wS_K;
  c.lineJoin='round';c.lineCap='round';const dy=-open*25,shut=open<=.02;
  tw_still(c,'wS_slA',c=>{c.lineJoin='round';c.lineCap='round';wS_slQuay(c,false);wS_slWall(c,false);wS_slRoof(c,false)});
  wS_slWater(c,t,open,pw);
  if(shut){/* the gates down: gates, gallery, racks and the lamp are one still picture */
    tw_still(c,'wS_slB0',c=>{c.lineJoin='round';c.lineCap='round';for(const g of wS_SLG)wS_slGate(c,g,0,0);wS_slGallery(c,false);for(const g of wS_SLG)wS_slRack(c,g,0);wS_slLamp(c)})}
  else{for(const g of wS_SLG)wS_slGate(c,g,dy,t);
    /* the gush in front of the lifted gates */
    for(const g of wS_SLG){const x0=g[1],x1=g[2],h=-dy;c.beginPath();c.moveTo(x0,3-h*.9);c.quadraticCurveTo((x0+x1)/2,2-h*.9-Math.sin(t*14+g[0])*1.2,x1,3-h*.9);c.lineTo(x1+1,4);c.lineTo(x0-1,4);c.closePath();sx5_f(c,'rgba(245,253,255,.92)');
      c.beginPath();for(let k=0;k<5;k++){const x=lerp(x0+2,x1-2,k/4);c.moveTo(x,3-h*.9+2);c.lineTo(x+.5,4)}sx5_s(c,'rgba(110,190,215,.5)',1)}
    tw_still(c,'wS_slB',c=>{c.lineJoin='round';c.lineCap='round';wS_slGallery(c,false);wS_slLamp(c)});
    for(const g of wS_SLG)wS_slRack(c,g,dy)}
  /* the gears and the handwheel */
  wS_cogs(c,[[-24,-66,6.4,9,-wa*13/6.4],[24,-66,6.4,9,wa*13/6.4+.3]],K.ir1);
  wS_wheel(c,0,-66,12.6,wa);
  /* the lamp's glow */
  glow(c,57.4,-71,15,'255,200,110',.5*(.86+.14*Math.sin(t*9.3)*Math.sin(t*4.1)));
  /* a thread of smoke from the chimney */
  c.beginPath();for(let i=0;i<5;i++){const u=(t*.22+i/5)%1,x=-22+u*10+Math.sin(t*1.4+i*2)*2,y=-132-u*20,r=1.6+u*3.4;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,'rgba(235,235,240,.32)');
  wS_gull(c,14,-117.5,t,1.3,-1,1.15);
  tw_still(c,'wS_slC',c=>{c.lineJoin='round';c.lineCap='round';wS_slRail(c,false);wS_slProps(c,false)})}
function wS_sluiceRuin(c,st){const t=+st.t||0;c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wS_sluiceR',[-96,-136,96,42],c=>{c.lineJoin='round';c.lineCap='round';const K=wS_K;
    wS_slQuay(c,true);wS_slWall(c,true);wS_slRoof(c,true);
    /* the gates, rotted and askew: the left sunk at one corner with boards gone; the right hanging from one chain, its foot torn off */
    c.save();c.translate(-18.5,-14);c.rotate(.12);c.translate(18.5,14);c.save();c.beginPath();c.rect(-40,-50,40,53.4);c.clip();
    c.beginPath();c.rect(-29.6,-30,22.2,33);fs(c,K.wet,OUT,1.8);c.beginPath();for(const y of[-22,-6])c.rect(-29.6,y,22.2,.9);sx5_f(c,'rgba(20,10,4,.55)');
    c.beginPath();c.rect(-28,-21,9,6);c.rect(-17,-13,8,5);sx5_f(c,'#1c2228');
    c.beginPath();c.rect(-26.6,-30,2.6,33);fs(c,'#6a4a3a',OUT,.8);c.beginPath();c.rect(-29.6,-6,22,9);sx5_f(c,'rgba(60,100,50,.6)');c.restore();c.restore();
    wS_wrack(c,[[-27,-30,13,-1],[-12,-30,10,1],[-20,-16,9,0]],'#5f6a2a');
    c.save();c.translate(29,-32);c.rotate(-.42);c.beginPath();c.moveTo(-21,0);c.lineTo(0,0);c.lineTo(0,20);c.lineTo(-4,23);c.lineTo(-8,19);c.lineTo(-13,24);c.lineTo(-17,18);c.lineTo(-21,21);c.closePath();fs(c,K.wet,OUT,1.8);
    c.beginPath();for(const y of[7,14])c.rect(-21,y,21,.9);sx5_f(c,'rgba(20,10,4,.55)');c.beginPath();c.rect(-4.6,0,2.6,20);fs(c,'#6a4a3a',OUT,.8);
    c.beginPath();c.moveTo(-18,18);c.quadraticCurveTo(-19,26,-17,30);c.moveTo(-9,20);c.quadraticCurveTo(-8,27,-10,31);sx5_s(c,K.weed2,1.6);c.restore();
    c.beginPath();c.moveTo(27,-44);c.lineTo(28,-38);c.lineTo(29,-32);sx5_s(c,OUT,2.4);sx5_s(c,'#7a4a32',1.1);
    wS_slGallery(c,true);
    /* the rusty left gear head; the handwheel broken off its axle, lying in the silted channel among the weed */
    wS_cog(c,-24,-66,6.4,9,.4,'#7a4a32');
    c.save();c.translate(10,14);c.scale(1,.42);c.rotate(.3);c.beginPath();for(let i=0;i<6;i++){if(i===2)continue;const b=i*TAU/6;c.moveTo(0,0);c.lineTo(Math.cos(b)*12.6,Math.sin(b)*12.6)}sx5_s(c,OUT,4);sx5_s(c,'#6a4a3a',2);
    c.beginPath();c.ellipse(0,0,12.6,12.6,0,.4,TAU-.3);sx5_s(c,OUT,5.6);sx5_s(c,'#7a4a32',3);c.restore();
    c.beginPath();c.ellipse(10,14,3.6,1.8,0,0,TAU);fs(c,'#5a3a2a',OUT,1.2);
    wS_rag(c,[[2,19,10,2.6],[20,12,6,2]],51);sx5_f(c,K.sand);
    c.beginPath();for(const q of[[-26,20],[-20,22],[22,20],[28,6],[-4,6],[-30,2]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]-2,q[1]-5,q[0]+1,q[1]-9);c.moveTo(q[0]+1,q[1]);c.quadraticCurveTo(q[0]+4,q[1]-4,q[0]+3,q[1]-7)}sx5_s(c,OUT,2.6);sx5_s(c,K.weed,1.3);
    sx5_dots(c,[[-22,13,.9],[-6,18,.8],[26,16,1],[-28,8,.7]],'#f2efe6');
    wS_slRail(c,true);wS_slProps(c,true)});
  /* live: a drip from the left gate into its puddle; a gull on the bare ridge beam */
  wS_drips(c,[[-15,-2,9,1.9,0]],t);
  wS_gull(c,24,-117.5,t,.4,-1,1.15)}

if(typeof TOWER_ART!=='undefined'){TOWER_ART.sluice=function(c,l,st){c.save();try{wS_sluice(c,st||{})}finally{c.restore()}};if(typeof DTOWER_ART!=='undefined')DTOWER_ART.sluice=TOWER_ART.sluice}
RUIN_ART.sluice=function(c,st){c.save();try{wS_sluiceRuin(c,st||{})}finally{c.restore()}};
WK_ANCHOR.sluice={mouth:[0,30]};

/* =====================================================================================================
   2. The wreckers' lamp (Wreckers' Cove, top 160): a salvaged mast in a cairn of black rocks; a gallows yard with a big iron lantern on a chain
      (pivot (40,-146), its middle at rest (40,-109)), a lookout, a ship's bell, nets, a figurehead, wreck timber.
      Working: the lantern sways, leaning toward st.aim (left or right by its cos; toward us or away by its sin, so the chain shows longer or
      shorter from above); st.fire rings the bell and brightens it; st.pw (False light): it blazes red-gold and swings in big arcs.
      Ruin: the mast snapped, the same lantern (rusted) fallen against the rocks, the bell fallen; live: a crab, a glint on the broken pane.
   ===================================================================================================== */
const wS_RK={lit:'#6c7080',base:'#42454f',sh:'#26282f',wet:'rgba(225,240,255,.7)'};
/* a black wet rock: an irregular boulder lit on its upper left, dark on its lower right, a wet shine; flat where it sits */
function wS_rock(c,x,y,rx,ry,seed){const P=[];for(let i=0;i<8;i++){const a=i/8*TAU+wS_h(seed)*.5,r=.82+.3*wS_h(seed+i*1.7);let px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;if(py>y+ry*.5)py=y+ry*.5+(py-y-ry*.5)*.25;P.push(px,py)}
  const path=(dx,dy)=>{c.beginPath();c.moveTo(P[0]+dx,P[1]+dy);for(let i=2;i<P.length;i+=2)c.lineTo(P[i]+dx,P[i+1]+dy);c.closePath()};
  path(0,0);sx5_f(c,wS_RK.lit);c.save();path(0,0);c.clip();path(rx*.22,ry*.3);sx5_f(c,wS_RK.base);path(rx*.5,ry*.62);sx5_f(c,wS_RK.sh);
  c.beginPath();c.moveTo(x-rx*.62,y-ry*.05);c.quadraticCurveTo(x-rx*.5,y-ry*.62,x-rx*.05,y-ry*.72);sx5_s(c,wS_RK.wet,1.3);
  c.beginPath();c.moveTo(x+rx*.1,y-ry*.55);c.lineTo(x+rx*.3,y-ry*.5);sx5_s(c,'rgba(225,240,255,.45)',1);c.restore();
  path(0,0);sx5_s(c,OUT,2.4)}
/* bladder wrack hanging over rocks: [x,y,len,lean] */
function wS_wrack(c,L,col){c.beginPath();for(const q of L){const x1=q[0]+q[3],y1=q[1]+q[2],mx=(q[0]+x1)/2+1.6,my=(q[1]+y1)/2,dx=x1-q[0],dy=y1-q[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*2.8,ny=dx/l*2.8;
    c.moveTo(q[0],q[1]);c.quadraticCurveTo(mx+nx,my+ny,x1,y1);c.quadraticCurveTo(mx-nx*.6,my-ny*.6,q[0],q[1]);c.closePath();
    const bx=lerp(q[0],x1,.62),by=lerp(q[1],y1,.62);c.moveTo(bx,by);c.quadraticCurveTo(bx+nx*1.6+2,by+ny+3,bx+nx*.6+3,by+6);c.quadraticCurveTo(bx+1,by+3,bx,by);c.closePath()}
  fs(c,col||'#6e6428',OUT,1.2);sx5_dots(c,L.map(q=>[q[0]+q[3]*.45+1,q[1]+q[2]*.42,1.1,.9]),'#a0903a');
  c.beginPath();for(const q of L){c.moveTo(q[0]+.4,q[1]+1);c.lineTo(q[0]+q[3]*.85,q[1]+q[2]*.85)}sx5_s(c,'rgba(40,36,10,.5)',.8)}
/* a tapered spar from (x0,y0) w0 wide to (x1,y1) w1 wide: lit edge, shade edge, outline */
function wS_spar(c,x0,y0,x1,y1,w0,w1,col,lit,sh){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  const P=[x0+nx*w0/2,y0+ny*w0/2,x1+nx*w1/2,y1+ny*w1/2,x1-nx*w1/2,y1-ny*w1/2,x0-nx*w0/2,y0-ny*w0/2];poly(c,P);fs(c,col,OUT,2.2);
  c.save();poly(c,P);c.clip();const s=nx>0?1:-1;
  c.beginPath();c.moveTo(x0-s*nx*w0*.3,y0-s*ny*w0*.3);c.lineTo(x1-s*nx*w1*.3,y1-s*ny*w1*.3);sx5_s(c,lit,Math.max(1,w1*.32));
  c.beginPath();c.moveTo(x0+s*nx*w0*.42,y0+s*ny*w0*.42);c.lineTo(x1+s*nx*w1*.42,y1+s*ny*w1*.42);sx5_s(c,sh,Math.max(1,w1*.34));c.restore()}
/* a ship's bell, its crown at (0,0) */
function wS_bell(c,col,rim){c.beginPath();c.moveTo(-3.4,1.6);c.quadraticCurveTo(-4.4,9,-7,12.6);c.lineTo(7,12.6);c.quadraticCurveTo(4.4,9,3.4,1.6);c.quadraticCurveTo(0,-.6,-3.4,1.6);c.closePath();fs(c,col,OUT,1.6);
  c.beginPath();c.moveTo(-2,3);c.quadraticCurveTo(-3,8,-4.6,11);sx5_s(c,'rgba(255,240,190,.55)',1.2);c.beginPath();c.moveTo(3,4);c.quadraticCurveTo(3.8,8,5.4,11.4);sx5_s(c,'rgba(60,30,0,.3)',1.6);
  c.beginPath();c.ellipse(0,12.8,7.4,1.8,0,0,TAU);fs(c,rim,OUT,1.3);c.beginPath();c.ellipse(0,13.2,5.4,1,0,0,TAU);sx5_f(c,'#2a1c10');
  c.beginPath();c.ellipse(-.4,4.8,4,.9,0,0,TAU);sx5_s(c,'rgba(60,30,0,.35)',1)}
/* the iron lantern hanging from its pivot (0,0): chain, hood, three panes seen, the flame inside. L = light 0..1, hot 0 gold .. 1 red-gold */
function wS_lantern(c,t,L,hot,rust){const K=rust?{ir:'#6e4634',ir1:'#9c6a4c',ir2:'#4a2c22'}:wS_K,fl=.82+.18*Math.sin(t*11)*Math.sin(t*4.7+1);
  c.beginPath();for(let y=0;y<11;y+=3.2){c.moveTo(1.3,y+1.6);c.ellipse(0,y+1.6,1.3,1.9,0,0,TAU)}sx5_s(c,OUT,1.8);sx5_s(c,'#6a6e7a',.9);
  c.beginPath();c.ellipse(0,13,2.6,2.6,0,0,TAU);sx5_s(c,OUT,2.4);sx5_s(c,K.ir1,1.1);
  /* the hood */
  poly(c,[-4.4,16,4.4,16,10,24.4,-10,24.4]);fs(c,K.ir,OUT,1.6);poly(c,[-4.4,16,-1,16,-5,24.4,-10,24.4]);sx5_f(c,'rgba(200,210,230,.25)');
  c.beginPath();c.rect(-11.4,24,22.8,3);fs(c,K.ir2,OUT,1.4);
  /* the glass: the front pane wide, the side panes narrow */
  const g0=sx5_mix('#ffe08a','#ff8a3a',hot),g1=sx5_mix('#e8b04a','#d0502a',hot),dark='#2a2e38';
  c.beginPath();c.rect(-9,27,18,21);sx5_f(c,L>0?g1:dark);c.beginPath();c.rect(-5.4,27,10.8,21);sx5_f(c,L>0?g0:'#3a4050');
  if(L>0){/* the flame */const h=(9+5*hot)*fl;c.beginPath();c.moveTo(-3,44);c.quadraticCurveTo(-3.6,44-h*.6,0,44-h);c.quadraticCurveTo(3.6,44-h*.6,3,44);c.closePath();sx5_f(c,sx5_mix('#fff8d8','#ffe0a0',hot));
    c.beginPath();c.moveTo(-1.4,44);c.quadraticCurveTo(-1.4,44-h*.45,0,44-h*.7);c.quadraticCurveTo(1.4,44-h*.45,1.4,44);c.closePath();sx5_f(c,'#ffffff');c.beginPath();c.rect(-3,44,6,2.6);sx5_f(c,'#3a2e2a')}
  c.beginPath();c.moveTo(-3.6,29);c.lineTo(-3.6,45);sx5_s(c,'rgba(255,255,255,.55)',1);
  c.beginPath();for(const x of[-9,-5.4,5.4,9]){c.moveTo(x,27);c.lineTo(x,48)}c.moveTo(-9,37.4);c.lineTo(9,37.4);sx5_s(c,OUT,2.2);sx5_s(c,K.ir,1);
  c.beginPath();c.rect(-9,27,18,21);sx5_s(c,OUT,1.8);
  /* the base and its drip knob */
  poly(c,[-10.4,48,10.4,48,6.4,53.6,-6.4,53.6]);fs(c,K.ir,OUT,1.6);c.beginPath();c.ellipse(0,55.6,2.2,2.2,0,0,TAU);fs(c,K.ir,OUT,1.2)}
/* the keel's broken ribs standing out of the sand */
function wS_ribs(c,R){const wd='#9a8268',wd1='#bca688',wd2='#6e5a46';
  /* the keel half buried, three of the ship's ribs curving up out of it, their ends broken off */
  wS_spar(c,-96,12,-46,6,6.4,5.6,wd,wd1,wd2);
  const RB=[[-60,7,-70,-22,-58,-56,6.6],[-72,8.6,-82,-14,-71,-42,6],[-84,10,-93,-6,-85,-28,5.4]];
  for(const q of RB.slice().reverse()){c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5]);sx5_s(c,OUT,q[6]+2.8);sx5_s(c,wd,q[6]);
    c.beginPath();c.moveTo(q[0]-q[6]*.3,q[1]-2);c.quadraticCurveTo(q[2]-q[6]*.3,q[3],q[4]-q[6]*.28,q[5]+2);sx5_s(c,wd1,q[6]*.3);
    c.beginPath();c.moveTo(q[0]+q[6]*.3,q[1]-2);c.quadraticCurveTo(q[2]+q[6]*.3,q[3],q[4]+q[6]*.28,q[5]+2);sx5_s(c,wd2,q[6]*.26);
    const x=q[4],y=q[5],w=q[6]/2;poly(c,[x-w-.6,y+2,x-w+.6,y-3,x-.6,y,x+.8,y-4,x+w+.6,y+1.6]);fs(c,wd1,OUT,1.1)}
  sx5_dots(c,[[-66,-20,.9],[-62,-40,.9],[-78,-12,.8],[-76,-28,.8],[-90,-4,.8],[-86,-18,.7],[-80,8,.8],[-56,7,.8]],'#3a2e2a');
  c.beginPath();for(const q of RB){c.moveTo(q[0]-4,q[1]+1);c.quadraticCurveTo(q[0],q[1]+4,q[0]+5,q[1]+1)}sx5_s(c,'rgba(140,110,70,.6)',1.6);
  if(R){wS_wrack(c,[[-64,-40,12,-2],[-78,-24,9,2]],'#6a6226')}}
function wS_wlSand(c,R){c.fillStyle='rgba(20,20,45,.2)';ell(c,-2,8,82,19);c.fill();
  wS_rag(c,[[0,4,68,15]],61);sx5_f(c,'rgba(120,92,52,.2)');
  /* tide marks and shells on the damp sand */
  c.beginPath();c.ellipse(4,8,74,17,0,.2,Math.PI-.2);sx5_s(c,'rgba(255,255,255,.3)',1.2);
  sx5_dots(c,[[-46,18,1.4,1],[30,20,1.2,.9],[60,16,1.3,.9],[-20,22,1,.8]],'#f4e8d6')}
/* the cairn: back rocks, (the mast), front rocks */
const wS_RKB=[[-14,-30,24,16,3],[17,-28,21,15,5],[-34,-20,18,13,7],[34,-18,17,12,9]],wS_RKF=[[-27,-12,22,15,11],[0,-16,25,17,13],[27,-10,21,14,15],[-40,3,19,12,17],[-15,4,21,12,19],[11,5,20,11,21],[35,4,17,11,23],[52,8,10,7,25],[-56,9,10,6,27]];
function wS_wlMast(c,top){const wd='#8c6c4a',wd1='#b39064',wd2='#5e4430',K=wS_K;
  wS_spar(c,-4,-26,-3,top,9.4,6.6,wd,wd1,wd2);
  /* iron hoops, old cleats */
  c.beginPath();for(const y of[-48,-74,-104,-136])if(y>top+3){const w=lerp(9.4,6.6,(-26-y)/(-26-top))/2+.6;c.rect(-3.5-w,y,w*2,3)}fs(c,K.ir,OUT,1.1);
  sx5_dots(c,[-48,-74,-104,-136].filter(y=>y>top+3).map(y=>[-6,y+1.5,.7]),'#9aa0ac');
  if(top<-120){sx5_bars(c,[[-9,-58,-9,-52],[3,-90,3,-84]],1.4,'#6a5038')}}
function wS_wreckA(c,R){const K=wS_K;
  wS_wlSand(c,R);wS_ribs(c,R);
  for(const r of wS_RKB)wS_rock(c,r[0],r[1],r[2],r[3],r[4]);
  if(!R){wS_wlMast(c,-160)}else{wS_wlMast(c,-86);
    /* the splintered top of the stump */
    poly(c,[-8.2,-86,-7,-93,-5,-88,-3.6,-97,-1.6,-89,0,-94,1.2,-86]);fs(c,'#d4b88a',OUT,1.3);c.beginPath();c.moveTo(-5,-87);c.lineTo(-3.6,-95);sx5_s(c,'rgba(120,80,40,.5)',.8)}
  /* timber wedges driven in round the mast's foot */
  poly(c,[-12,-28,-8,-40,-7,-27]);fs(c,'#a8865c',OUT,1.3);poly(c,[1,-27,2,-41,6,-29]);fs(c,'#8c6c4a',OUT,1.3);
  for(const r of wS_RKF)wS_rock(c,r[0],r[1],r[2],r[3],r[4]);
  /* barnacles and limpets, weed over the rocks */
  sx5_dots(c,[[-40,-2,1,.8],[-37,0,.8,.6],[-18,-2,1,.8],[-12,0,.8,.6],[8,0,1,.8],[14,2,.8,.6],[32,-2,.9,.7],[-30,-14,.8,.6],[24,-14,.8,.6],[2,-24,.8,.6]],'#eef0ea');
  wS_wrack(c,[[-46,-6,10,-2],[-22,-2,9,1],[-6,-28,11,-2],[40,-12,9,2],[-34,-26,8,2]].concat(R?[[6,-6,10,2],[-52,4,7,-2],[46,0,8,2],[22,-20,9,3]]:[]));
  c.beginPath();for(const q of[[-30,12],[22,13],[46,12],[-50,13]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+4,q[1]+2,q[0]+9,q[1]+1)}sx5_s(c,OUT,3);sx5_s(c,'#6a7a2a',1.6)}
/* the figurehead nailed to the cairn: a sea-maid with flowing hair, faded paint; R cracks it */
function wS_figurehead(c,x,y,r,R){c.save();c.translate(x,y);c.rotate(r);c.scale(1.35,1.35);
  /* the scroll she ends in */
  c.beginPath();c.ellipse(1,-3,6.4,5.4,0,0,TAU);fs(c,R?'#9a8250':'#c9a24c',OUT,1.6);c.beginPath();c.arc(1.6,-3,3,0,Math.PI*1.6);sx5_s(c,'rgba(90,60,20,.6)',1.2);
  /* the gown */
  c.beginPath();c.moveTo(-6,-6);c.quadraticCurveTo(-8,-14,-5,-22);c.lineTo(4,-24);c.quadraticCurveTo(8,-14,7,-6);c.closePath();fs(c,R?'#7f8e9c':'#6f93ba',OUT,1.6);
  c.beginPath();c.moveTo(-3,-8);c.quadraticCurveTo(-4,-14,-2,-20);c.moveTo(2,-8);c.quadraticCurveTo(3,-14,2,-21);sx5_s(c,'rgba(20,30,60,.3)',1);
  /* the arms crossed over her breast */
  c.beginPath();c.moveTo(-6,-18);c.quadraticCurveTo(0,-14,6,-19);c.quadraticCurveTo(1,-17.4,-5.4,-20.6);c.closePath();fs(c,R?'#cbbfa8':'#ead9bd',OUT,1.1);
  /* her hair flowing back, her face turned to the sea */
  c.beginPath();c.moveTo(-1,-31);c.quadraticCurveTo(6,-35,8,-27);c.quadraticCurveTo(10,-18,6,-10);c.quadraticCurveTo(5,-19,2,-23);c.closePath();fs(c,R?'#9a8a5a':'#d6a640',OUT,1.3);
  c.beginPath();c.moveTo(3,-31);c.quadraticCurveTo(7,-26,6,-16);sx5_s(c,'rgba(120,70,10,.45)',.9);
  c.beginPath();c.ellipse(-1.2,-28,3.8,4.6,-.2,0,TAU);fs(c,R?'#cbbfa8':'#ead9bd',OUT,1.3);c.beginPath();c.moveTo(-1,-23.6);c.lineTo(-.4,-21.6);sx5_s(c,OUT,2.6);
  sx5_dots(c,[[-3,-28.6,.6,.7]],'#2b2130');sx5_dots(c,[[-3.6,-25.8,.6,.4]],'#c0605a');
  c.beginPath();c.moveTo(-3,-32.6);c.quadraticCurveTo(1,-34.4,3.4,-31);sx5_s(c,'rgba(255,255,255,.4)',.9);
  if(R){c.beginPath();c.moveTo(-1,-34);c.lineTo(0,-28);c.lineTo(-2,-22);c.lineTo(1,-14);sx5_s(c,'rgba(40,24,16,.7)',1);sx5_dots(c,[[2,-12,1.6,1.2],[-4,-17,1.2,1]],'#8a6a4a')}
  /* the spike through her and a rope round her */
  c.beginPath();c.ellipse(.4,-12,1.6,1.6,0,0,TAU);fs(c,'#5a5e6a',OUT,1);c.beginPath();c.moveTo(.4,-10);c.lineTo(.8,-5);sx5_s(c,'rgba(140,60,30,.6)',1);
  c.restore()}
/* a fishing net hung from (x0,y0)-(x1,y1) sagging to a foot spread over the rocks; floats along its head; torn while R */
function wS_net(c,P,R){const path=()=>{poly(c,P);if(R)for(const h of R){c.moveTo(h[0]+h[2],h[1]);c.ellipse(h[0],h[1],h[2],h[3],0,0,TAU)}};
  path();c.fillStyle='rgba(90,76,52,.28)';c.fill('evenodd');c.save();path();c.clip('evenodd');
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<P.length;i+=2){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1])}
  c.beginPath();for(let k=x0-(y1-y0);k<x1;k+=3.6){c.moveTo(k,y0);c.lineTo(k+(y1-y0)*.8,y1);c.moveTo(k+(y1-y0)*.8,y0);c.lineTo(k,y1)}sx5_s(c,'rgba(60,44,28,.8)',.8);c.restore();
  if(R){c.beginPath();for(const h of R){c.moveTo(h[0]+h[2],h[1]);c.ellipse(h[0],h[1],h[2],h[3],0,0,TAU)}sx5_s(c,'rgba(60,44,28,.55)',.9)}}
function wS_wreckB(c,R){const K=wS_K;
  wS_figurehead(c,24,-6,R?.34:.12,R);
  /* barrels by the cairn: one standing, one lying (R: one stove in) */
  const barrel=(x,y,s,rot)=>{c.save();c.translate(x,y);c.rotate(rot||0);c.scale(s,s);rr(c,-7,-17,14,17,4);fs(c,'#8a5a30',OUT,1.8);c.beginPath();c.moveTo(-7,-13);c.lineTo(7,-13);c.moveTo(-7,-4);c.lineTo(7,-4);sx5_s(c,'#3a3036',2);
    c.beginPath();c.moveTo(-3,-16);c.lineTo(-3,-1);sx5_s(c,'rgba(255,220,170,.3)',1.2);c.beginPath();c.ellipse(0,-17,7,2.4,0,0,TAU);fs(c,'#a8784a',OUT,1.4);c.restore()};
  if(!R){barrel(56,10,1);barrel(68,16,.9,-1.45)}
  else{barrel(66,16,.9,-1.45);
    /* the other barrel stove in: its top half gone, the staves broken off jagged, the dark inside, two staves and its hoop on the sand */
    c.save();c.translate(52,11);
    c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-7.8,-4,-7.2,-8.6);c.lineTo(-5.4,-11.4);c.lineTo(-3.6,-8);c.lineTo(-1.4,-12.6);c.lineTo(.8,-8.4);c.lineTo(3,-10.6);c.lineTo(5,-7.6);c.lineTo(7.2,-9.6);
    c.quadraticCurveTo(7.8,-4,7,0);c.quadraticCurveTo(0,2.4,-7,0);c.closePath();fs(c,'#8a5a30',OUT,1.6);
    c.beginPath();c.ellipse(0,-8.4,6.2,2,0,Math.PI,TAU);c.lineTo(5,-7.6);c.lineTo(3,-8.2);c.lineTo(.8,-7.6);c.lineTo(-1.4,-8.2);c.lineTo(-3.6,-7.4);c.closePath();sx5_f(c,'#24160c');
    c.beginPath();c.moveTo(-7.4,-4.4);c.quadraticCurveTo(0,-2.4,7.4,-4.4);sx5_s(c,'#3a3036',1.8);c.beginPath();c.moveTo(-2.6,-1);c.lineTo(-2.6,-9);c.moveTo(2.6,-1);c.lineTo(2.6,-8);sx5_s(c,'rgba(60,30,10,.45)',.9);
    c.beginPath();c.moveTo(-4.6,-2);c.lineTo(-4.6,-8);sx5_s(c,'rgba(255,220,170,.3)',1.1);
    sx5_bars(c,[[10,6,20,3],[-14,7,-6,9.6]],2.4,'#8a5a30');c.beginPath();c.ellipse(15,9,7,2.4,.1,0,TAU);sx5_s(c,OUT,2.6);sx5_s(c,'#3a3036',1.1);c.restore()}
  /* a coil of rope on the sand */
  c.beginPath();c.ellipse(-30,15,8,3.4,0,0,TAU);c.moveTo(-25,15);c.ellipse(-30,15,5,2,0,0,TAU);sx5_s(c,OUT,3.6);sx5_s(c,'#cfae74',1.8);
  c.beginPath();c.moveTo(-22,15);c.quadraticCurveTo(-14,20,-6,17);sx5_s(c,OUT,2.8);sx5_s(c,'#cfae74',1.3)}
function wS_wreckRig(c){const K=wS_K;
  /* the net hung from the platform over the rocks, cork floats along its head and a green glass float */
  wS_net(c,[-24,-82,2,-82,-2,-50,-8,-30,-30,-24,-44,-30,-34,-52],null);
  c.beginPath();c.moveTo(-24,-82);c.lineTo(-34,-52);c.lineTo(-44,-30);c.moveTo(2,-82);c.lineTo(-2,-50);c.lineTo(-8,-30);sx5_s(c,'rgba(70,52,30,.85)',1.2);
  sx5_blobs(c,[[-21,-80,2.2,1.6],[-14,-80,2.2,1.6],[-7,-80,2.2,1.6],[-37,-44,2,1.5],[-5,-42,2,1.5]],'#d89a4a',2.2);
  c.beginPath();c.ellipse(-26,-46,4,4,0,0,TAU);fs(c,'rgba(110,190,150,.9)',OUT,1.5);c.beginPath();c.ellipse(-27.4,-47.6,1.4,1.2,0,0,TAU);sx5_f(c,'rgba(255,255,255,.8)');
  c.beginPath();c.moveTo(-30,-46);c.lineTo(-22,-46);c.moveTo(-26,-50);c.lineTo(-26,-42);sx5_s(c,'rgba(60,44,28,.7)',.8);
  /* the lookout platform: planks round the mast on two brackets, a rope rail on stanchions */
  sx5_bars(c,[[-20,-72,-8,-80],[12,-72,2,-80]],2,'#6a5038');
  poly(c,[-26,-88,16,-88,18,-80,-28,-80]);fs(c,'#a8865c',OUT,2);c.beginPath();for(const x of[-18,-10,-2,6])c.moveTo(x,-88),c.lineTo(x+.4,-80);sx5_s(c,'rgba(70,44,24,.5)',1);
  c.beginPath();c.rect(-28,-80,46,3);fs(c,'#6a5038',OUT,1.4);
  sx5_bars(c,[[-25,-80,-25,-94],[-4,-80,-4,-96],[15,-80,15,-94]],1.3,'#6a5038');
  c.beginPath();c.moveTo(-25,-93);c.quadraticCurveTo(-14,-89,-4,-95);c.quadraticCurveTo(6,-89,15,-93);sx5_s(c,OUT,2.4);sx5_s(c,'#cfae74',1.2);
  /* a rope ladder from the platform down the cairn */
  c.beginPath();c.moveTo(14,-80);c.quadraticCurveTo(16,-58,22,-34);c.moveTo(20,-80);c.quadraticCurveTo(23,-58,29,-35);sx5_s(c,OUT,2.4);sx5_s(c,'#cfae74',1.1);
  c.beginPath();for(let k=1;k<7;k++){const u=k/7,a=sx5_q([14,-80],[16,-58],[22,-34],u),b=sx5_q([20,-80],[23,-58],[29,-35],u);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}sx5_s(c,OUT,2.6);sx5_s(c,'#a8865c',1.3);
  /* the yard: a gallows arm lashed across the masthead, a knee brace under it, stays to its ends */
  c.beginPath();c.moveTo(-3,-160);c.lineTo(44,-147);c.moveTo(-3,-160);c.lineTo(-33,-147);c.moveTo(-3,-158);c.lineTo(-40,-24);c.moveTo(-3,-158);c.lineTo(40,-20);sx5_s(c,'rgba(43,33,48,.7)',1.1);
  wS_spar(c,-3,-112,24,-146,4,3.4,'#7a5a3e','#9a7a54','#5a4030');
  wS_spar(c,-36,-147,46,-145,5.4,4.6,'#8c6c4a','#b39064','#5e4430');
  c.beginPath();for(let k=0;k<4;k++){c.moveTo(-7.4,-150+k*1.8);c.lineTo(1.4,-142+k*1.8)}sx5_s(c,'#cfae74',1.1);c.beginPath();c.moveTo(-7.4,-142);c.lineTo(1.4,-150);sx5_s(c,'#cfae74',1.1);
  c.beginPath();c.ellipse(-3,-162,4.6,2,0,0,TAU);fs(c,'#6a5038',OUT,1.3);
  /* the bell's bracket at the yard's other end */
  c.beginPath();c.moveTo(-30,-145);c.lineTo(-30,-141);sx5_s(c,OUT,3);sx5_s(c,wS_K.ir,1.4)}
function wS_wreck(c,st){const t=+st.t||0,pw=clamp(+st.pw||0,0,1),fire=clamp(+st.fire||0,0,1),aim=st.aim==null?-.5:+st.aim,ca=Math.cos(aim)||0;
  c.lineJoin='round';c.lineCap='round';
  tw_still(c,'wS_wlA',c=>{c.lineJoin='round';c.lineCap='round';wS_wreckA(c,false);wS_wreckB(c,false);wS_wreckRig(c)});
  /* the pennant at the masthead: a tattered red rag */
  flag(c,-3,-171,t,'#8a2a26',15,7);line(c,-3,-162,-3,-172,OUT,2.4);line(c,-3,-162,-3,-172,'#6a5038',1.1);
  /* the bell, nudged by the wind (rung while the lamp lures) */
  { const a=Math.sin(t*1.3)*.05+(fire+pw*.6)*.3*Math.sin(t*9);c.save();c.translate(-30,-141);c.rotate(a);wS_bell(c,'#c8963c','#a8782a');c.restore()}
  /* the lantern: leaning toward the ship it lures, swinging wide while it blazes */
  /* sw swings it left and right; ph toward us (a ship down the screen, toward the sea) or away: the chain then shows longer or shorter from above */
  const hot=pw,sa=clamp(Math.sin(aim)||0,-1,1),sw=-clamp(ca,-1,1)*.24*(1-pw*.5)+Math.sin(t*1.25)*.06*(1-pw)+Math.sin(t*2.3)*.62*pw,ph=Math.max(0,sa)*.3*(1-pw*.5)+Math.cos(t*2.3)*.42*pw,
    dk=clamp(37*(Math.cos(ph)+.5*Math.sin(ph)-1),-3,6),P=[40,-146],lx=P[0]-Math.sin(sw)*(37+dk),ly=P[1]+Math.cos(sw)*(37+dk),fl=.85+.15*Math.sin(t*11)*Math.sin(t*4.7+1);
  const rgb=pw>0?'255,'+Math.round(lerp(200,120,pw))+','+Math.round(lerp(90,50,pw)):'255,200,90';
  /* (everything stays inside the tower's picture, x -110..110: the light grows brighter, not wider, near the edge) */
  const RM=Math.max(20,102-Math.abs(lx));glow(c,lx,ly,Math.min(RM,(40+30*pw+12*fire)*fl),rgb,.55+.35*pw+.2*fire);
  c.save();c.translate(P[0],P[1]);c.rotate(sw);if(dk>0){c.beginPath();c.moveTo(0,0);c.lineTo(0,dk+1);sx5_s(c,OUT,2.2);sx5_s(c,'#6a6e7a',1)}c.translate(0,dk);wS_lantern(c,t,1,hot);c.restore();
  glow(c,lx,ly,(13+6*pw)*fl,'255,240,200',.55+.3*pw);
  if(pw>0){/* the false light's long glare */c.save();c.globalCompositeOperation='lighter';const a=pw*(.7+.3*Math.sin(t*7)),L=Math.min(58,RM);
    for(const k of[[1,3.2,.55],[.6,1.1,.9]]){const g=c.createLinearGradient(lx-L,0,lx+L,0);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(.5,'rgba(255,235,200,'+(a*k[2]).toFixed(3)+')');g.addColorStop(1,'rgba('+rgb+',0)');
      c.fillStyle=g;c.beginPath();c.ellipse(lx,ly,L*k[0],k[1],0,0,TAU);c.fill()}
    c.translate(lx,ly);c.rotate(t*.8);c.beginPath();for(let i=0;i<6;i++){const b=i*TAU/6,r=Math.min(RM-4,(i%2?20:30)*pw+6);c.moveTo(Math.cos(b)*r,Math.sin(b)*r);c.lineTo(Math.cos(b+.12)*3,Math.sin(b+.12)*3);c.lineTo(Math.cos(b-.12)*3,Math.sin(b-.12)*3);c.closePath()}
    c.fillStyle='rgba('+rgb+','+(a*.5).toFixed(3)+')';c.fill();c.restore()}}
function wS_wreckRuin(c,st){const t=+st.t||0;c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wS_wreckR',[-104,-112,104,40],c=>{c.lineJoin='round';c.lineCap='round';const K=wS_K;
    wS_wreckA(c,true);
    /* the platform's last plank hanging off the stump */
    c.save();c.translate(-8,-80);c.rotate(1.1);c.beginPath();c.rect(0,-2.4,20,4.8);fs(c,'#a8865c',OUT,1.6);c.restore();
    /* the torn net over the front rocks */
    wS_net(c,[-46,-8,-18,-14,-4,-6,-10,6,-34,8,-50,4],[[-30,-4,4,2.6],[-16,0,3,2]]);sx5_blobs(c,[[-40,-6,2,1.5],[-24,-10,2,1.5]],'#b88a4a',2);
    /* the fallen top of the mast lying from the cairn onto the sand, the yard's stump still lashed to it */
    wS_spar(c,30,-42,97,-2,6.8,6,'#8c6c4a','#b39064','#5e4430');poly(c,[27,-46,31,-48,30,-43,33,-41,28,-38]);fs(c,'#d4b88a',OUT,1.2);
    c.beginPath();for(const u of[.4,.7])c.rect(lerp(30,97,u)-1.5,lerp(-42,-2,u)-4,3,8);sx5_f(c,'#3a3e4a');
    wS_spar(c,78,-26,94,6,4.4,4,'#8c6c4a','#b39064','#5e4430');wS_spar(c,62,24,84,27,4.2,4,'#8c6c4a','#b39064','#5e4430');
    wS_wrack(c,[[52,-30,8,2],[74,-16,7,-1]],'#6a6226');
    wS_wreckB(c,true);
    /* the bell fallen on the sand, green with verdigris, weed on it */
    c.save();c.translate(-56,16);c.rotate(-1.75);wS_bell(c,'#6a9a7a','#4e7a5c');c.restore();wS_wrack(c,[[-60,8,6,3]],'#6a6226');
    /* the lantern fallen on the sand before the rocks: on its side, dark, its front pane smashed, a bar bent, its chain trailing, glass about */
    /* the chain it fell with, trailing down over the rocks from the stump */
    c.beginPath();for(let k=0;k<6;k++){const x=-13-k*2.6,y=-17-k*2.4+Math.sin(k*1.7)*.6;c.moveTo(x+1.9,y);c.ellipse(x,y,1.9,1.3,1,0,TAU)}sx5_s(c,OUT,1.8);sx5_s(c,'#7a5a4a',.9);
    c.save();c.translate(-10.5,-15.1);c.rotate(-.7);
    c.fillStyle='rgba(20,20,45,.24)';ell(c,3,40,12,20);c.fill();
    wS_lantern(c,0,0,0,true);
    /* the front pane smashed out (jagged glass left in its corners), a crack across a side pane, a bent bar, a dent in the hood */
    c.beginPath();c.rect(-5.4,27,10.8,21);sx5_f(c,'#0e1014');
    for(const P of[[-5.4,27,1.4,27,-1.4,29.6,-2.6,28.6,-5.4,34],[5.4,48,5.4,40.4,3.6,44,2.4,43,.4,48]]){poly(c,P);fs(c,'rgba(200,232,250,.92)',OUT,.8)}
    c.beginPath();c.moveTo(-8.4,30);c.lineTo(-6.6,35);c.lineTo(-8,41);c.moveTo(6.6,44);c.lineTo(8.4,40);sx5_s(c,'rgba(210,236,250,.75)',.9);
    c.beginPath();c.moveTo(5.4,27);c.quadraticCurveTo(9,37,5.4,48);c.moveTo(-9,37.4);c.quadraticCurveTo(0,40.6,9,37.4);sx5_s(c,OUT,2.4);sx5_s(c,'#6e4634',1);
    c.beginPath();c.moveTo(-6,22);c.lineTo(-2.6,20);c.lineTo(1,23.4);sx5_s(c,'rgba(30,14,10,.7)',1.4);c.restore();
    c.beginPath();for(const q of[[-14,22,.3],[-6,25,-.6],[20,24,1.1],[30,16,.2],[-34,18,-.3],[26,26,.8],[-2,8,-1],[14,6,.5],[-12,12,1.6]]){const x=q[0],y=q[1],a=q[2];c.moveTo(x+Math.cos(a)*3.4,y+Math.sin(a)*1.6);c.lineTo(x+Math.cos(a+2.2)*2.4,y+Math.sin(a+2.2)*1.8);c.lineTo(x+Math.cos(a+4)*2.8,y+Math.sin(a+4)*1.4);c.closePath()}
    fs(c,'rgba(200,232,250,.9)',OUT,.8)});
  /* live: a glint now and then on the broken glass; a crab sidling about the sand */
  { const k=Math.pow(Math.max(0,Math.sin(t*1.7)),18),x=5.4,y=9.4;if(k>.02){c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.beginPath();const r=1+5*k;c.moveTo(-r,0);c.lineTo(0,-.7);c.lineTo(r,0);c.lineTo(0,.7);c.closePath();c.moveTo(0,-r);c.lineTo(.7,0);c.lineTo(0,r);c.lineTo(-.7,0);c.closePath();c.fillStyle='rgba(255,255,255,'+(.9*k).toFixed(3)+')';c.fill();c.restore()}}
  wS_crab(c,44+Math.sin(t*.7)*9,24,t)}
/* a small red crab sidling: its legs pattering while it moves */
function wS_crab(c,x,y,t){const m=Math.cos(t*.7),walk=Math.abs(m)>.2?Math.sin(t*16):0;c.save();c.translate(x,y);
  c.beginPath();for(const s of[-1,1])for(let i=0;i<3;i++){const a=(i-1)*.5,ph=walk*(i%2?1:-1)*.6;c.moveTo(s*3,-1.6+i*.8);c.lineTo(s*(6+ph),-3+i*1.6);c.lineTo(s*(7.4+ph),.4+i*.8)}sx5_s(c,OUT,1.8);sx5_s(c,'#c84a2a',.9);
  c.beginPath();c.ellipse(0,-2,4.4,3,0,0,TAU);fs(c,'#d8582e',OUT,1.2);c.beginPath();c.ellipse(-1,-3,2.2,1.1,0,0,TAU);sx5_f(c,'rgba(255,200,170,.6)');
  for(const s of[-1,1]){c.beginPath();c.ellipse(s*5.4,-5.4,2,1.6,s*.4,0,TAU);fs(c,'#d8582e',OUT,1)}
  sx5_dots(c,[[-1.4,-5.2,.7],[1.4,-5.2,.7]],'#1b1020');c.restore()}

if(typeof TOWER_ART!=='undefined'){TOWER_ART.wrecklamp=function(c,l,st){c.save();try{wS_wreck(c,st||{})}finally{c.restore()}};if(typeof DTOWER_ART!=='undefined')DTOWER_ART.wrecklamp=TOWER_ART.wrecklamp}
RUIN_ART.wrecklamp=function(c,st){c.save();try{wS_wreckRuin(c,st||{})}finally{c.restore()}};
WK_ANCHOR.wrecklamp={lamp:[40,-109]};

/* =====================================================================================================
   3. The Lighthouse's ruin (scale 1 like TOWER_ART.lighthouse / sx5_lh): the same rock, steps and plinth; the banded shaft broken off at about
      two thirds of its height (its rim -78..-101), burnt and faded, the dome fallen on the rocks. Gulls on the stump: one still, one live; live surf.
   ===================================================================================================== */
const wS_LHF=[-16,-98,-12.8,-103,-9.4,-96.6,-5.6,-99.8,-2,-90,2.4,-92.6,5.8,-83.4,9.6,-86,13.2,-77.4,18.2,-74];   /* the break's front edge, slanting down to the right */
const wS_LHB=[-16,-98,-14,-104,-9,-107,-4,-104.6,1,-108,6,-102,10,-103.4,14,-93,17,-86,18.2,-74];             /* the far wall's broken top behind it */
function wS_lhRock(c){const STONE='#8e93a4',STONE2='#b3b8c6',STONE3='#6c7084';
  const rock=(P,hi,sh,lw)=>{poly(c,P);fs(c,STONE,OUT,lw||2.2);if(hi){poly(c,hi);sx5_f(c,STONE2)}if(sh){poly(c,sh);sx5_f(c,STONE3)}};
  rock([-38,-2,-40,-12,-32,-23,-17,-30,0,-33,17,-30,32,-23,40,-12,38,-2],[-40,-12,-32,-23,-17,-30,0,-33,-2,-28,-16,-25,-28,-18,-35,-9],[17,-30,32,-23,40,-12,38,-2,31,-4,30,-14,22,-24],2.4);
  c.beginPath();c.moveTo(-28,-18);c.lineTo(-22,-12);c.moveTo(-2,-28);c.lineTo(-4,-22);c.moveTo(22,-24);c.lineTo(20,-16);c.lineTo(25,-10);sx5_s(c,'rgba(40,40,70,.45)',1.3);
  for(const q of[[-8.5,-26,17],[-9.5,-20.5,19],[-10.5,-15,21]]){c.beginPath();c.rect(q[0],q[1],q[2],5.5);fs(c,STONE3,OUT,1.3);c.beginPath();c.rect(q[0]+.8,q[1]+.7,q[2]-1.6,1.8);sx5_f(c,STONE2)}
  /* a step cracked and slipped */
  poly(c,[4,-20.5,9.5,-20.5,9.8,-15.4,5,-16.4]);fs(c,STONE3,OUT,1.2);
  rock([-45,2,-46,-6,-40,-14,-28,-17,-16,-12,-12,-4,-14,2],[-46,-6,-40,-14,-28,-17,-27,-13,-36,-10,-42,-4],[-16,-12,-12,-4,-14,2,-19,2,-19,-8]);
  rock([13,2,12,-5,17,-13,29,-16,40,-13,46,-5,45,2],[12,-5,17,-13,29,-16,29,-12,20,-9,15,-3],[40,-13,46,-5,45,2,38,2,39,-8]);
  rock([-14,3,-12,-3,-4,-6,2,-4,3,3],[-12,-3,-4,-6,-4,-3,-10,0],null,1.8);rock([4,4,6,-1,12,-3,16,0,15,4],null,[12,-3,16,0,15,4,12,4],1.6);
  c.beginPath();c.moveTo(-36,-6);c.lineTo(-30,-2);c.moveTo(30,-6);c.lineTo(36,-3);sx5_s(c,'rgba(40,40,70,.45)',1.2);
  sx5_blobs(c,[[-36,-15,4.6,2.6],[-22,-26,4,2.2],[33,-19,4.2,2.4],[42,-11,3.2,2],[-11,-7,2.8,1.6],[20,-14,3,1.8]],'#5f9a48',1.8);
  sx5_dots(c,[[-37,-16.4,1.3],[-34.6,-15.4,1.1],[-23,-27.2,1.2],[-20.6,-26.4,1],[33.6,-20.4,1.2],[31.6,-19.2,1],[42.4,-12.4,1],[-11.4,-8.2,.9],[20.4,-15.2,1]],'#f48ab4');
  sx5_dots(c,[[-36.6,-16.6,.5],[-22.6,-27.4,.45],[33.2,-20.6,.5]],'#fff');
  sx5_dots(c,[[-30,-8,1.1,.8],[-27,-6.4,.9,.7],[24,-7,1,.7],[27,-5,.9,.6],[36,-6,.8,.6]],'#e9e6da');
  /* the rope coil gone grey, the lobster pot stove in */
  c.beginPath();c.ellipse(19,-1.4,5.6,2.6,0,0,TAU);fs(c,'#a8987a',OUT,1.3);c.beginPath();c.ellipse(19,-2,3,1.3,0,0,TAU);sx5_s(c,'#7a6a52',1);
  c.save();c.translate(-34.5,-19);c.rotate(-.25);rr(c,-5.5,-4,11,8,3);fs(c,'#8a6a44',OUT,1.3);c.beginPath();for(const x of[-2.5,0,2.5]){c.moveTo(x,-4);c.lineTo(x,4)}c.moveTo(-5.5,0);c.lineTo(5.5,0);sx5_s(c,'#5a3e26',.9);
  c.beginPath();c.moveTo(-1,-4);c.lineTo(1,-7);c.moveTo(3,-4);c.lineTo(5,-6);sx5_s(c,'#5a3e26',1);c.restore()}
/* the jagged rim as a path: front edge f (or the far wall's top) from left to right */
function wS_lhEdge(c,E){for(let i=0;i<E.length;i+=2)c.lineTo(E[i],E[i+1])}
function wS_lhBody(c){const K=wS_K,W1='#e2dccf',W2='#bd7766',SOOT='rgba(34,26,30,';
  /* the plinth course */
  c.beginPath();c.moveTo(-25,-26);c.quadraticCurveTo(0,-20,25,-26);c.lineTo(24,-33);c.quadraticCurveTo(0,-27,-24,-33);c.closePath();fs(c,'#b3b8c6',OUT,2);
  c.beginPath();c.moveTo(-24,-33);c.quadraticCurveTo(0,-27,24,-33);c.quadraticCurveTo(0,-37,-24,-33);sx5_f(c,'#cfd3dc');
  c.beginPath();for(const x of[-15,-4,8,19]){c.moveTo(x,-31+Math.abs(x)*.05);c.lineTo(x+.5,-24.6+Math.abs(x)*.12)}sx5_s(c,'rgba(40,40,70,.35)',1);
  /* the far wall's inside, seen over the break: sooted stone going dark down the hollow shaft, its broken top catching the light */
  const back=()=>{c.beginPath();c.moveTo(-16,-96);wS_lhEdge(c,wS_LHB);c.lineTo(18.2,-72);c.closePath()};
  back();{const g=c.createLinearGradient(0,-106,0,-82);g.addColorStop(0,'#6e6874');g.addColorStop(.55,'#3e3842');g.addColorStop(1,'#1c161c');c.fillStyle=g;c.fill()}sx5_s(c,OUT,2);
  c.save();back();c.clip();c.beginPath();for(const y of[-103,-98,-93,-88])c.moveTo(-18,y),c.lineTo(18,y+1);for(const q of[[-6,-108,-103],[6,-108,-103],[0,-103,-98],[12,-103,-98],[-8,-98,-93],[8,-93,-88]])c.moveTo(q[0],q[1]),c.lineTo(q[0],q[2]);sx5_s(c,'rgba(10,6,10,.4)',1);c.restore();
  c.beginPath();c.moveTo(wS_LHB[0],wS_LHB[1]);wS_lhEdge(c,wS_LHB);for(let i=wS_LHB.length-2;i>=0;i-=2)c.lineTo(wS_LHB[i],wS_LHB[i+1]+2.2);c.closePath();fs(c,'#cfc9bc',OUT,1.1);
  /* the shaft up to its break: bands faded and flaking, lit on the left, shaded on the right */
  const body=()=>{c.beginPath();const w0=sx5_lhw(-30);c.moveTo(-w0,-30);c.lineTo(-16,-98);wS_lhEdge(c,wS_LHF.slice(2));c.lineTo(w0,-30);c.quadraticCurveTo(0,-24,-w0,-30);c.closePath()};
  body();sx5_f(c,W1);c.save();body();c.clip();
  for(const b of[[-44,-58],[-72,-86]]){sx5_lhBand(c,b[0],b[1]);sx5_f(c,W2)}
  /* flakes where the paint has gone: the bare render shows */
  wS_rag(c,[[-12,-50,4,2.6],[8,-55,3.4,2],[14,-47,2.6,2],[-6,-78,3,2.4],[10,-75,4,2.6],[-15,-82,2.4,3],[2,-40,3,1.6],[-14,-66,2.6,1.6],[12,-64,2,1.4]],71);sx5_f(c,'#cbc4b6');
  wS_rag(c,[[-13,-50,1.6,1],[9,-75,1.8,1],[-6,-79,1.2,.8]],73);sx5_f(c,'rgba(255,255,255,.6)');
  c.beginPath();c.moveTo(-22*.62,-24);c.lineTo(-15.5*.62,-110);c.lineTo(-15.5*.3,-110);c.lineTo(-22*.3,-24);c.closePath();sx5_f(c,'rgba(255,255,255,.22)');
  c.beginPath();c.moveTo(22*.38,-24);c.lineTo(15.5*.38,-110);c.lineTo(17,-110);c.lineTo(24,-24);c.closePath();sx5_f(c,'rgba(70,20,50,.2)');
  c.beginPath();c.moveTo(22*.72,-24);c.lineTo(15.5*.72,-110);c.lineTo(17,-110);c.lineTo(24,-24);c.closePath();sx5_f(c,'rgba(70,20,50,.14)');
  /* courses of stone */
  c.beginPath();for(const y of[-37,-51,-65,-79]){const w=sx5_lhw(y);c.moveTo(-w,y);c.quadraticCurveTo(0,y+6,w,y)}
  for(const q of[[-12,-30,-44],[6,-30,-44],[-4,-44,-58],[14,-44,-58],[-14,-58,-72],[4,-58,-72],[-6,-72,-86],[10,-72,-86]]){const ym=(q[1]+q[2])/2,yy=ym+(q[1]-q[2])*.25;c.moveTo(q[0],yy+3);c.lineTo(q[0]*.98,yy-3)}
  sx5_s(c,'rgba(90,60,60,.22)',1);
  /* soot from the old fire: down from the break, up from the window and the door */
  { let g=c.createLinearGradient(0,-104,0,-66);g.addColorStop(0,SOOT+'.62)');g.addColorStop(.45,SOOT+'.22)');g.addColorStop(1,SOOT+'0)');c.fillStyle=g;c.beginPath();c.rect(-24,-110,48,46);c.fill()}
  c.beginPath();c.moveTo(-9.5,-66);c.quadraticCurveTo(-12,-76,-6,-86);c.lineTo(2,-84);c.quadraticCurveTo(0,-74,-1.5,-66);c.closePath();sx5_f(c,SOOT+'.5)');
  c.beginPath();c.moveTo(-6,-42);c.quadraticCurveTo(-9,-50,-3,-58);c.lineTo(4,-56);c.quadraticCurveTo(5,-48,6,-42);c.closePath();sx5_f(c,SOOT+'.4)');
  c.beginPath();for(const q of[[-15,-84,-14,-62],[13,-80,15,-58],[6,-86,7,-70],[-4,-88,-5,-66],[10,-84,11,-74]]){c.moveTo(q[0]-1.4,q[1]);c.quadraticCurveTo(q[0]-.4,(q[1]+q[3])/2,q[2],q[3]);c.quadraticCurveTo(q[0]+1.6,(q[1]+q[3])/2,q[0]+1.4,q[1]);c.closePath()}sx5_f(c,SOOT+'.4)');
  /* the crack down the shaft */
  c.beginPath();c.moveTo(-1.6,-90);c.lineTo(-1.6,-82);c.lineTo(1.4,-74);c.lineTo(-1,-66);c.lineTo(2,-57);c.lineTo(.4,-49);c.lineTo(2.6,-42);c.moveTo(1.4,-74);c.lineTo(5,-70);c.moveTo(.4,-49);c.lineTo(-3,-46);sx5_s(c,'#2a2026',1.5);
  c.beginPath();c.moveTo(-.6,-89);c.lineTo(-.6,-82);c.lineTo(2.4,-74);sx5_s(c,'rgba(255,255,255,.3)',.7);
  /* gull streaks */
  c.beginPath();for(const q of[[-11,-96]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+1,q[1]+7,q[0]-.4,q[1]+13)}sx5_s(c,'rgba(255,255,255,.6)',1.3);
  c.restore();
  /* the outline, the band edges, the broken tops of the front wall */
  c.beginPath();for(const y of[-44,-58,-72]){const w=sx5_lhw(y);c.moveTo(-w,y);c.quadraticCurveTo(0,y+6,w,y)}sx5_s(c,'rgba(43,33,48,.5)',1.3);
  body();sx5_s(c,OUT,2.4);
  c.beginPath();c.moveTo(wS_LHF[0],wS_LHF[1]);wS_lhEdge(c,wS_LHF);for(let i=wS_LHF.length-2;i>=0;i-=2)c.lineTo(wS_LHF[i]+(i?0:.6),wS_LHF[i+1]+2.6);c.closePath();fs(c,'#cfc9bc',OUT,1.2);
  c.beginPath();for(let i=2;i<wS_LHF.length-2;i+=2){c.moveTo(wS_LHF[i]-1.6,wS_LHF[i+1]+1);c.lineTo(wS_LHF[i],wS_LHF[i+1]+.3);c.lineTo(wS_LHF[i]+1.6,wS_LHF[i+1]+1)}sx5_s(c,'rgba(255,255,255,.7)',.9);
  /* the door: burnt out, one board left hanging; the life ring gone, its hook rusted */
  c.beginPath();c.moveTo(-7.4,-28.6);c.lineTo(-7.4,-41);c.quadraticCurveTo(0,-49,7.4,-41);c.lineTo(7.4,-28.6);c.closePath();fs(c,'#a8acb8',OUT,1.6);
  c.beginPath();c.moveTo(-5,-28.4);c.lineTo(-5,-40);c.quadraticCurveTo(0,-45.6,5,-40);c.lineTo(5,-28.4);c.closePath();fs(c,'#1a1418',OUT,1.3);
  poly(c,[1.8,-28.6,1.6,-41,4.6,-40,5,-31]);fs(c,'#4a3020',OUT,1);c.beginPath();c.moveTo(3,-38);c.lineTo(3.4,-31);sx5_s(c,'#2a1a10',.8);
  c.beginPath();c.moveTo(13.6,-52);c.lineTo(13.6,-54.6);c.quadraticCurveTo(15.6,-54,15,-52);sx5_s(c,OUT,2);sx5_s(c,'#8a4a2a',1);
  /* the lower window, black, its sill chipped */
  c.beginPath();c.moveTo(-8.5,-60);c.lineTo(-8.5,-66);c.quadraticCurveTo(-5.5,-70,-2.5,-66);c.lineTo(-2.5,-60);c.closePath();fs(c,'#141016',OUT,1.3);
  c.beginPath();c.rect(-9.1,-60,5.4,1.6);fs(c,'#b3b8c6',OUT,1)}
/* a length of the gallery's railing hanging bent from the break down the right side */
function wS_lhRail(c){const P0=[13,-77],P1=[27,-77],P2=[28,-52];
  /* the balusters hang straight down from the bent rail, a bottom rail torn and dangling */
  const B=[];for(let k=1;k<6;k++){const p=sx5_q(P0,P1,P2,k/6);B.push([p[0],p[1]+1,p[0]+(k%2?.6:-.4),p[1]+8.6])}
  c.beginPath();for(const b of B){c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3])}sx5_s(c,OUT,2.6);sx5_s(c,'#4a3a40',1.1);sx5_dots(c,B.map(b=>[b[2],b[3],1.1]),'#4a3a40');
  c.beginPath();c.moveTo(B[0][2],B[0][3]);c.quadraticCurveTo(B[1][2]+2,B[1][3]+2,B[2][2],B[2][3]);sx5_s(c,OUT,2.6);sx5_s(c,'#4a3a40',1.1);
  c.beginPath();c.moveTo(P0[0],P0[1]);c.quadraticCurveTo(P1[0],P1[1],P2[0],P2[1]);sx5_s(c,OUT,3.8);sx5_s(c,'#4a3a40',1.8);
  c.beginPath();c.moveTo(P0[0]+1,P0[1]-1);c.quadraticCurveTo(P1[0]-1,P1[1]-1,P2[0]-1,P2[1]);sx5_s(c,'rgba(200,190,210,.35)',.8);
  c.beginPath();c.moveTo(11,-79);c.lineTo(15,-76);sx5_s(c,OUT,3);sx5_s(c,'#8a8f9c',1.4);
  /* a corbel still jutting from the rim on the left */
  poly(c,[-16.4,-95,-21,-96,-21,-92,-16.6,-90]);fs(c,'#b3b8c6',OUT,1.3)}
/* the lantern room's dome lying on the rocks, its ribs, the vent ball, the vane bent; broken glazing bars, glass and fallen blocks */
function wS_lhDebris(c){
  /* the lantern room's red dome tipped against the rock, its open rim toward us, a stub of iron glazing still on it; the vane snapped and bent */
  c.save();c.translate(25,-13);c.rotate(.95);
  /* the vane's rod kinked over, the arrow with its tail */
  c.beginPath();c.moveTo(0,-18.4);c.lineTo(-.6,-23.6);c.lineTo(-7.4,-27.4);sx5_s(c,OUT,2.6);sx5_s(c,'#c9a54a',1.1);
  c.save();c.translate(-7.4,-27.4);c.rotate(-.5);poly(c,[-6.6,-1.2,4.4,-1.2,4.4,-2.6,7.6,0,4.4,2.6,4.4,1.2,-6.6,1.2]);fs(c,'#c9a54a',OUT,1.2);
  c.beginPath();c.moveTo(-6.6,0);c.lineTo(-9,-2.6);c.moveTo(-6.6,0);c.lineTo(-9,2.6);c.moveTo(-4.4,0);c.lineTo(-6.8,-2.6);c.moveTo(-4.4,0);c.lineTo(-6.8,2.6);sx5_s(c,OUT,2.2);sx5_s(c,'#c9a54a',.9);c.restore();
  /* the cap: lit on its upper left, its ribs, soot and rust */
  c.beginPath();c.moveTo(-15.6,0);c.quadraticCurveTo(-14.6,-12.4,0,-13.8);c.quadraticCurveTo(14.6,-12.4,15.6,0);c.closePath();fs(c,'#b4554a',OUT,1.8);
  c.beginPath();c.moveTo(-11,-2);c.quadraticCurveTo(-9.6,-10,-2,-12);c.lineTo(-1.2,-9.8);c.quadraticCurveTo(-7,-8.4,-8,-1.4);c.closePath();sx5_f(c,'rgba(255,200,180,.42)');
  c.beginPath();c.moveTo(6,1.4);c.quadraticCurveTo(10,-7.4,4,-13);c.quadraticCurveTo(13.6,-11.4,15.6,0);c.closePath();sx5_f(c,'rgba(40,0,10,.3)');
  c.beginPath();for(const x of[-9,-3,3,9]){c.moveTo(x*1.5,0);c.quadraticCurveTo(x*1.3,-8.4,x*.3,-13.4)}sx5_s(c,'rgba(43,33,48,.55)',1.1);
  wS_rag(c,[[-6,-6,3,2],[8,-4,2.4,1.6]],81);sx5_f(c,'rgba(40,30,34,.45)');
  c.beginPath();c.ellipse(0,-15.6,3.1,2.9,0,0,TAU);fs(c,'#3a2e34',OUT,1.3);sx5_dots(c,[[-1,-16.6,1,.8]],'rgba(255,255,255,.4)');
  /* the open rim: the drum's red band, the dark hollow inside, the far lip catching the light */
  c.beginPath();c.ellipse(0,1,16.6,6.4,0,0,TAU);fs(c,'#8a2a22',OUT,1.8);
  c.beginPath();c.ellipse(0,1.6,13.4,4.4,0,0,TAU);fs(c,'#1c1216','rgba(255,170,150,.45)',1);
  c.beginPath();c.ellipse(0,1.6,13.4,4.4,0,Math.PI*1.08,Math.PI*1.92);sx5_s(c,'rgba(255,190,170,.5)',1.1);
  /* a stub of the glazing: iron bars standing out of the rim, bent, a pane hanging in them */
  poly(c,[-9.4,5.4,-10,10.6,-4.4,9.2,-3.6,6.4]);sx5_f(c,'rgba(190,225,245,.8)');
  c.beginPath();c.moveTo(-10.2,5);c.lineTo(-11,11.4);c.moveTo(-3,6.2);c.lineTo(-3.4,10.2);c.lineTo(-1,12.4);c.moveTo(6,6.4);c.lineTo(7.4,9.4);sx5_s(c,OUT,2.8);sx5_s(c,'#4a3a40',1.2);c.restore();
  /* a length of the glazing's frame lying flat on the rock, two panes still in it */
  poly(c,[-42,-5,-31,-9,-28,-2.6,-39,1.2]);sx5_f(c,'rgba(190,225,245,.6)');
  c.beginPath();c.moveTo(-42,-5);c.lineTo(-31,-9);c.lineTo(-28,-2.6);c.lineTo(-39,1.2);c.closePath();c.moveTo(-36.5,-7);c.lineTo(-33.5,-.7);c.moveTo(-31,-9);c.lineTo(-27.4,-11.4);sx5_s(c,OUT,2.6);sx5_s(c,'#4a3a40',1.1);
  /* fallen blocks of the shaft, red and white */
  c.beginPath();for(const q of[[-28,0,.2],[-20,-1,-.3],[8,4,.4]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);rr(c,-3.6,-2.6,7.2,5.2,1.2);c.restore()}fs(c,'#ddd6c8',OUT,1.3);
  c.beginPath();for(const q of[[-24,4,.1],[40,2,-.5],[24,-28,.3]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);rr(c,-3.4,-2.4,6.8,4.8,1.2);c.restore()}fs(c,'#b06a5a',OUT,1.3);
  /* glass */
  c.beginPath();for(const q of[[-34,-2,.4],[-14,6,-.7],[2,6,1.2],[28,-6,.1],[44,-6,-1],[-44,-2,.9]]){const x=q[0],y=q[1],a=q[2];c.moveTo(x+Math.cos(a)*2.6,y+Math.sin(a)*1.2);c.lineTo(x+Math.cos(a+2.2)*1.8,y+Math.sin(a+2.2)*1.4);c.lineTo(x+Math.cos(a+4)*2,y+Math.sin(a+4)*1);c.closePath()}fs(c,'rgba(210,236,250,.95)',OUT,.7)}
function wS_lhRuin(c,st){const t=+st.t||0;c.lineJoin='round';c.lineCap='round';
  /* the surf: a wet margin round the rock (still), foam lapping in and out (live) */
  sx5_memo(c,'wS_lhR',[-60,-120,60,16],c=>{c.lineJoin='round';c.lineCap='round';
    c.fillStyle='rgba(20,20,45,.22)';ell(c,0,1,48,10);c.fill();
    c.beginPath();c.ellipse(0,0,54,12,0,0,TAU);sx5_f(c,'rgba(80,110,120,.22)');
    wS_lhRock(c);wS_lhBody(c);wS_lhRail(c);wS_lhDebris(c);
    /* a gull hunched on the low end of the break (still); the live one stands on the high end */
    wS_gull(c,9.4,-85.6,0,2.6,1,1)});
  { const u=.5+.5*Math.sin(t*1.1),rx=50+u*5,ry=10+u*1.4;
    c.beginPath();c.ellipse(0,1.5,rx+2,ry+1.6,0,.05,Math.PI-.05);c.ellipse(0,1,rx-8,ry-3,0,Math.PI-.15,.15,true);c.closePath();sx5_f(c,'rgba(120,200,215,'+(.16+.14*u).toFixed(3)+')');
    c.beginPath();for(let i=0;i<22;i++){const a=.08+i*.136+Math.sin(t*1.7+i*2.3)*.03,x=Math.cos(a)*rx,y=Math.sin(a)*ry+1.5,r=(1.4+((i*7)%5)*.4)*(.7+.5*u);c.moveTo(x+r,y);c.ellipse(x,y,r,r*.6,0,0,TAU)}
    sx5_f(c,'rgba(255,255,255,'+(.5+.35*u).toFixed(3)+')');
    c.beginPath();for(let i=0;i<8;i++){const a=.3+i*.36+Math.sin(t*1.3+i)*.06,x=Math.cos(a)*(rx-5),y=Math.sin(a)*(ry-2)+1.5,r=.8+.5*(1-u);c.moveTo(x+r,y);c.ellipse(x,y,r,r*.7,0,0,TAU)}sx5_f(c,'rgba(255,255,255,'+(.3+.4*(1-u)).toFixed(3)+')')}
  wS_gull(c,-12.4,-102.6,t,.9,-1,1)}
RUIN_ART.lighthouse=function(c,st){c.save();try{wS_lhRuin(c,st||{})}finally{c.restore()}};

/* =====================================================================================================
   4. The King's warship for Signal the fleet: drawWarship(c,t,o). A royal galleon seen from the sea (near side toward us, deck from above), facing
      right; origin at the water line under the hull's middle. The hull x -172..168 (stern gallery to -186, beak to 214, bowsprit to 246); near rail
      -50 in the waist, far rail -94; main masthead -284, royal standard to about -300. Eight bronze guns in the waist point up the screen over the
      far rail; their muzzles are WK_ANCHOR.warship.guns (f = +1; index 0 nearest the bow).
      o = {f: +1 bow to the right / -1 left (between while turning), sail 0..1 (set / furled), fire: [8 x 0..1] (1 = that gun just fired: flash,
      recoil, smoke), smoke 0..1 (gun smoke over the deck), moving (optional: a bow wave and a wake)}.
      Still parts (hull, castles, masts, rigging, furled sails) are sx5_memo pictures, mirrored for f -1; sails, flags, crew, guns, glow, smoke and
      water are live. Like drawShip it draws no shadow and no bob: the caller does (fleetDraw in 0490k-works.js, as shipItem does for the black ships).
   ===================================================================================================== */
const wS_wT=x=>{const u=clamp(x,-178,170)/168;return-50-14*u*u};                                       /* the near rail */
const wS_wB=x=>{if(x>0){const a=Math.max(0,(x-80)/88);return 10-74*Math.pow(Math.min(a,1.02),1.8)}const a=Math.max(0,(-x-130)/42);return 10-10*Math.min(a,1)*a};   /* the keel */
const wS_wD=x=>{const u=Math.min(.995,Math.abs(x)/180);return 44*Math.pow(1-u*u,.55)};                  /* the deck's depth as we see it */
const wS_wF=x=>wS_wT(x)-wS_wD(x);                                                                       /* the far rail */
const wS_GX=[98,72,46,20,-6,-32,-58,-84];
const wS_GUN=wS_GX.map(x=>[x,Math.round((wS_wF(x)-7)*10)/10]);
const wS_WM=[[-20,-72,-284,-204,[-196,70,-128],[-248,48,-202]],[60,-73,-250,-184,[-176,60,-124],[-222,44,-180]]];   /* x, foot, top, the top's platform, [course yard, half width, foot], [topsail ...] */
const wS_WC={b:'#2f5fb8',b2:'#234a92',b3:'#183466',g:'#e8c04a',g2:'#b8862a',g3:'#fff0a8',oak:'#5c3c24',oak2:'#7a5232',deck:'#b88a58',deck2:'#8e6440',w:'#f4f0e4',w2:'#d8d0bc',r:'#b8261e'};
function wS_wMemo(c,key,box,F,fn){if(Math.abs(Math.abs(F)-1)>1e-3){c.save();c.scale(F,1);fn(c);c.restore();return}
  if(F>0)sx5_memo(c,key,box,fn);else sx5_memo(c,key+'~',[-box[2],box[1],-box[0],box[3]],x=>{x.scale(-1,1);fn(x)})}
/* a run along a curve y=f(x) from x0 to x1 (added to the current path) */
function wS_run(c,f,x0,x1,st,move){const s=x1>x0?st:-st;let first=move!==false;for(let x=x0;s>0?x<=x1:x>=x1;x+=s){first?c.moveTo(x,f(x)):c.lineTo(x,f(x));first=false}}
/* the deck, the far bulwark and rail, the hatches and stores, the forecastle and the stern castle with its windows */
function wS_wDeck(c){const C=wS_WC,T=wS_wT,F=wS_wF,D=wS_wD;c.lineJoin='round';c.lineCap='round';
  c.beginPath();wS_run(c,F,-172,168,4);wS_run(c,T,168,-172,4,false);c.closePath();fs(c,C.deck,OUT,2.4);
  c.save();c.clip();
  for(const k of[.18,.34,.5,.66,.82]){c.beginPath();wS_run(c,x=>lerp(F(x),T(x),k),-172,168,6);sx5_s(c,'rgba(80,46,20,.45)',1.1)}
  c.beginPath();for(let x=-150;x<160;x+=31)for(const k of[.18,.5]){const y0=lerp(F(x),T(x),k),y1=lerp(F(x),T(x),k+.16),xx=x+(k>.3?15:0);c.moveTo(xx,y0);c.lineTo(xx,y1)}sx5_s(c,'rgba(80,46,20,.35)',1);
  /* the far bulwark's inside, its ports, the rail along its top */
  c.beginPath();wS_run(c,F,-172,168,4);wS_run(c,x=>F(x)+8,168,-172,4,false);c.closePath();sx5_f(c,C.b2);
  c.beginPath();wS_run(c,x=>F(x)+8,-172,168,4);sx5_s(c,'rgba(255,230,160,.35)',1.2);
  c.beginPath();for(const x of wS_GX)c.rect(x-5,F(x)+1.5,10,6.5);sx5_f(c,'#101830');
  c.restore();
  c.beginPath();wS_run(c,F,-172,168,4);sx5_s(c,OUT,4.6);sx5_s(c,C.g2,2.2);
  /* gratings, the capstan, coils of rope, shot in pyramids by the guns, fire buckets */
  const at=(x,k)=>[x,lerp(F(x),T(x),k)];
  for(const q of[[22,.62,30,10],[-58,.6,22,9]]){const p=at(q[0],q[1]);c.beginPath();c.rect(p[0]-q[2]/2,p[1]-q[3]/2,q[2],q[3]);fs(c,C.deck2,OUT,1.8);
    c.beginPath();for(let x=p[0]-q[2]/2+3;x<p[0]+q[2]/2;x+=3.4){c.moveTo(x,p[1]-q[3]/2);c.lineTo(x,p[1]+q[3]/2)}for(let y=p[1]-q[3]/2+2.6;y<p[1]+q[3]/2;y+=2.6){c.moveTo(p[0]-q[2]/2,y);c.lineTo(p[0]+q[2]/2,y)}sx5_s(c,'rgba(40,22,10,.55)',.9)}
  { const p=at(-96,.66);c.beginPath();c.ellipse(p[0],p[1],7,3,0,0,TAU);fs(c,C.oak2,OUT,1.6);c.beginPath();c.rect(p[0]-7,p[1]-8,14,8);fs(c,C.oak2,OUT,1.6);c.beginPath();c.ellipse(p[0],p[1]-8,7,3,0,0,TAU);fs(c,C.deck,OUT,1.6);
    c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;c.moveTo(p[0]+Math.cos(a)*4,p[1]-8+Math.sin(a)*1.7);c.lineTo(p[0]+Math.cos(a)*14,p[1]-8+Math.sin(a)*6)}sx5_s(c,OUT,2.6);sx5_s(c,C.oak2,1.3)}
  for(const q of[[112,.7],[-30,.74],[54,.76]]){const p=at(q[0],q[1]);c.beginPath();c.ellipse(p[0],p[1],7,3,0,0,TAU);c.moveTo(p[0]+4,p[1]);c.ellipse(p[0],p[1],4,1.6,0,0,TAU);sx5_s(c,OUT,3);sx5_s(c,'#d4b07a',1.5)}
  const SHOT=[];for(const x of wS_GX){const p=at(x+11,.3);for(const d of[[-2.6,0],[2.6,0],[0,-2.4]])SHOT.push([p[0]+d[0],p[1]+d[1],2.2])}sx5_blobs(c,SHOT,'#2e3038',2.2);sx5_dots(c,SHOT.map(q=>[q[0]-.7,q[1]-.7,.7]),'rgba(255,255,255,.5)');
  for(const x of[-44,86]){const p=at(x,.8);rr(c,p[0]-3.4,p[1]-6,6.8,6,1.4);fs(c,C.r,OUT,1.3);c.beginPath();c.ellipse(p[0],p[1]-6,3.4,1.2,0,0,TAU);fs(c,'#3a5a8a',OUT,1)}
  /* the forecastle: a raised deck over the bow, its near face blue and gold, a gilded rail */
  const fc0=114,fc1=168,FH=20,FT=x=>T(x)-FH;
  c.beginPath();wS_run(c,x=>FT(x)-D(x),fc0,fc1,3);wS_run(c,FT,fc1,fc0,3,false);c.closePath();fs(c,C.deck,OUT,2.2);
  c.beginPath();wS_run(c,x=>lerp(FT(x)-D(x),FT(x),.5),fc0+2,fc1-3,4);sx5_s(c,'rgba(80,46,20,.4)',1);
  c.beginPath();wS_run(c,FT,fc0,fc1,3);wS_run(c,x=>T(x)+1,fc1,fc0,3,false);c.closePath();fs(c,C.b,OUT,2.2);
  c.beginPath();wS_run(c,x=>FT(x)+4,fc0+2,fc1-2,3);sx5_s(c,C.g,1.6);c.beginPath();for(let x=fc0+9;x<fc1-4;x+=12){const y=lerp(FT(x),T(x),.6);c.moveTo(x+2.6,y);c.ellipse(x,y,2.6,2.6,0,0,TAU)}fs(c,C.g,OUT,1);
  c.beginPath();for(let x=fc0+3;x<=fc1-2;x+=6){const y=FT(x)-D(x)*.12;c.moveTo(x,y);c.lineTo(x,y-7)}sx5_s(c,OUT,2.8);sx5_s(c,C.g,1.3);c.beginPath();wS_run(c,x=>FT(x)-D(x)*.12-7,fc0+3,fc1-2,3);sx5_s(c,OUT,3.2);sx5_s(c,C.g,1.6);
  /* the stern castle: the quarterdeck, the poop above it, two tiers of lit windows in gilded frames, gilded balustrades */
  const tiers=[[-176,-98,26],[-178,-136,46]];
  for(const tr of tiers){const x0=tr[0],x1=tr[1],H=tr[2],CT=x=>T(x)-H;
    c.beginPath();wS_run(c,x=>CT(x)-D(x),x0,x1,3);wS_run(c,CT,x1,x0,3,false);c.closePath();fs(c,C.deck,OUT,2.2);
    c.beginPath();wS_run(c,x=>lerp(CT(x)-D(x),CT(x),.5),x0+2,x1-2,4);sx5_s(c,'rgba(80,46,20,.4)',1);
    c.beginPath();wS_run(c,CT,x0,x1,3);wS_run(c,x=>T(x)-(H>30?26:0)+1,x1,x0,3,false);c.closePath();fs(c,C.b,OUT,2.4);
    c.save();c.beginPath();wS_run(c,CT,x0,x1,3);wS_run(c,x=>T(x)-(H>30?26:0)+1,x1,x0,3,false);c.closePath();c.clip();
    c.beginPath();wS_run(c,x=>CT(x)+3.4,x0,x1,3);sx5_s(c,C.g,1.8);c.beginPath();wS_run(c,x=>T(x)-(H>30?26:0)-2,x0,x1,3);sx5_s(c,C.g2,2);
    c.beginPath();c.rect(x1-6,-200,8,200);sx5_f(c,'rgba(10,20,60,.2)');c.restore();
    /* windows: arched, lit, in gold frames */
    const WX=H>30?[-170,-158,-146]:[-162,-148,-134,-120,-106];
    for(const x of WX){const y0=T(x)-(H>30?26:0)-4,y1=CT(x)+7;c.beginPath();c.moveTo(x-4.4,y0);c.lineTo(x-4.4,y1+3);c.quadraticCurveTo(x,y1-2.4,x+4.4,y1+3);c.lineTo(x+4.4,y0);c.closePath();fs(c,C.g,OUT,1.5);
      c.beginPath();c.moveTo(x-3,y0-1);c.lineTo(x-3,y1+3.4);c.quadraticCurveTo(x,y1,x+3,y1+3.4);c.lineTo(x+3,y0-1);c.closePath();sx5_f(c,'#ffd27a');c.beginPath();c.moveTo(x,y1+1);c.lineTo(x,y0-1);c.moveTo(x-3,(y0+y1)/2+1);c.lineTo(x+3,(y0+y1)/2+1);sx5_s(c,'#8a5a1a',.9)}
    c.beginPath();for(let x=x0+4;x<=x1-2;x+=5.4){const y=CT(x)-D(x)*.1;c.moveTo(x,y);c.lineTo(x,y-7)}sx5_s(c,OUT,2.8);sx5_s(c,C.g,1.3);c.beginPath();wS_run(c,x=>CT(x)-D(x)*.1-7,x0+4,x1-2,3);sx5_s(c,OUT,3.4);sx5_s(c,C.g,1.7)}
  /* the ship's wheel on the quarterdeck, the lanterns' posts at the taffrail */
  { const x=-118,y=lerp(T(x)-26-D(x),T(x)-26,.45);c.beginPath();c.moveTo(x,y+4);c.lineTo(x,y-6);sx5_s(c,OUT,3);sx5_s(c,C.oak2,1.4);c.beginPath();c.ellipse(x,y-8,5.4,5.4,0,0,TAU);sx5_s(c,OUT,3.2);sx5_s(c,C.oak2,1.6);
    c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.moveTo(x+Math.cos(a)*2,y-8+Math.sin(a)*2);c.lineTo(x+Math.cos(a)*7.4,y-8+Math.sin(a)*7.4)}sx5_s(c,OUT,2);sx5_s(c,C.oak2,.9)}
  sx5_bars(c,[[-176,T(-176)-46,-176,T(-176)-62],[-150,T(-150)-46-D(-150)*.6,-150,T(-150)-46-D(-150)*.6-14]],1.6,C.g2)}
/* the masts, tops, yards, shrouds and stays, the bowsprit */
function wS_wMast(c){const C=wS_WC,T=wS_wT,F=wS_wF;c.lineJoin='round';c.lineCap='round';
  /* the bowsprit and its jib-boom */
  wS_spar(c,140,-84,244,-132,6.4,4,'#8a5a34','#ad7a4c','#5e3c22');c.beginPath();c.rect(186,-110,4,7);fs(c,C.g,OUT,1);
  const MS=wS_WM.concat([[-128,-104,-220,-176,null,null]]);
  for(const m of MS){const x=m[0];
    /* shrouds to both rails, ratlines across the near ones */
    c.beginPath();for(const d of[-34,-20,-6]){const xx=x+d;c.moveTo(x,m[3]+6);c.lineTo(xx,F(xx)-1)}sx5_s(c,'rgba(43,33,48,.45)',1.1);
    c.beginPath();for(const d of[6,20,34]){const xx=x+d;c.moveTo(x,m[3]+6);c.lineTo(xx,T(xx)-1)}sx5_s(c,'rgba(43,33,48,.8)',1.3);
    c.beginPath();for(let y=m[3]+22;y<T(x)-14;y+=8){const k=(y-m[3]-6)/(T(x)-m[3]-6);c.moveTo(x+6*k,y);c.lineTo(x+34*k,y)}sx5_s(c,'rgba(43,33,48,.45)',.9);
    if(m[4]){c.beginPath();for(const d of[-14,0,14]){c.moveTo(x,m[2]+4);c.lineTo(x+d,m[3]-2)}sx5_s(c,'rgba(43,33,48,.6)',1)}
    /* the mast: lower mast and topmast, iron bands */
    wS_spar(c,x,m[1],x,m[3],8.4,7,'#8a5a34','#b07e4e','#5e3c22');wS_spar(c,x,m[3]+2,x,m[2],6,4.2,'#8a5a34','#b07e4e','#5e3c22');
    c.beginPath();for(let y=m[3]+14;y<m[1]-8;y+=16)c.rect(x-4.8,y,9.6,2.4);fs(c,'#3a3e4a',OUT,.9);
    /* the top: a round platform with a gilded rim */
    c.beginPath();c.ellipse(x,m[3],15,4.4,0,0,TAU);fs(c,'#7a5232',OUT,1.8);c.beginPath();c.ellipse(x,m[3]+2.4,15,4.4,0,.15,Math.PI-.15);sx5_s(c,C.g,2);
    c.beginPath();c.rect(x-12,m[3]-6,24,5);fs(c,C.b,OUT,1.6);c.beginPath();c.moveTo(x-12,m[3]-3.4);c.lineTo(x+12,m[3]-3.4);sx5_s(c,C.g,1.2);
    /* the yards */
    for(const y of(m[4]?[m[4],m[5]]:[])){sx5_bars(c,[[x-y[1]-6,y[0],x+y[1]+6,y[0]]],3.4,'#6a4426');c.beginPath();c.moveTo(x-y[1]-6,y[0]);c.lineTo(x,y[0]-26);c.lineTo(x+y[1]+6,y[0]);sx5_s(c,'rgba(43,33,48,.55)',1);
      sx5_dots(c,[[x-y[1]-6,y[0],2],[x+y[1]+6,y[0],2]],C.g)}
    c.beginPath();c.ellipse(x,m[2]-2,3.4,2.4,0,0,TAU);fs(c,C.g,OUT,1.2)}
  /* the mizzen's lateen yard */
  wS_spar(c,-172,-128,-92,-214,3.6,2.6,'#6a4426','#8a5a34','#4a2e18');
  /* stays: main to fore, fore to the bowsprit, main and mizzen aft */
  c.beginPath();c.moveTo(-20,-280);c.lineTo(60,-200);c.moveTo(-20,-206);c.lineTo(60,-120);c.moveTo(60,-246);c.lineTo(238,-130);c.moveTo(60,-186);c.lineTo(180,-104);c.moveTo(-20,-282);c.lineTo(-128,-214);c.moveTo(-128,-214);c.lineTo(-178,-122);
  sx5_s(c,'rgba(43,33,48,.75)',1.2);
  /* the flagstaffs: the main truck (the royal standard), the fore and mizzen trucks (pennants), the ensign staff over the stern */
  const ex=-182,ey=T(-182)-46;
  c.beginPath();c.moveTo(-20,-284);c.lineTo(-20,-300);c.moveTo(60,-250);c.lineTo(60,-258);c.moveTo(-128,-218);c.lineTo(-128,-226);sx5_s(c,OUT,2.5);sx5_s(c,C.g2,1.15);
  line(c,ex+2,ey,ex-2,ey-34,OUT,3);line(c,ex+2,ey,ex-2,ey-34,'#7a5232',1.5)}
function wS_wFurl(c){const C=wS_WC;
  for(const m of wS_WM)for(const y of[m[4],m[5]]){const x=m[0],yy=y[0]+4,hw=y[1];c.beginPath();c.moveTo(x-hw,yy-4);for(let i=0;i<=8;i++){const xx=lerp(x-hw,x+hw,i/8);c.quadraticCurveTo(xx-hw/8,yy-8,xx,yy-4)}
    for(let i=8;i>=0;i--){const xx=lerp(x-hw,x+hw,i/8);c.quadraticCurveTo(xx+hw/8,yy+9+(i%2)*2,xx,yy+6)}c.closePath();fs(c,C.w,OUT,2.2);
    c.beginPath();for(let i=0;i<8;i++){const xx=lerp(x-hw,x+hw,(i+.5)/8);c.moveTo(xx-4,yy+4);c.quadraticCurveTo(xx,yy-1,xx+4,yy+4)}sx5_s(c,C.w2,1.6);
    c.beginPath();for(const u of[.2,.5,.8]){const xx=lerp(x-hw,x+hw,u);c.moveTo(xx,yy-7);c.lineTo(xx,yy+9)}sx5_s(c,OUT,3.4);sx5_s(c,C.g,1.8)}
  c.beginPath();c.moveTo(-170,-130);c.quadraticCurveTo(-128,-168,-94,-210);c.quadraticCurveTo(-130,-164,-168,-124);c.closePath();fs(c,C.w,OUT,2)}
/* the hull's near side: blue and gold above, oak below, closed red ports, the quarter gallery, the beak and its gilded lion, the anchor */
function wS_wHull(c){const C=wS_WC,T=wS_wT,B=wS_wB;c.lineJoin='round';c.lineCap='round';
  /* the rudder hung on the sternpost */
  poly(c,[-168,-56,-179,-54,-183,1,-168,2]);fs(c,C.oak2,OUT,2.2);c.beginPath();for(const y of[-44,-28,-12])c.rect(-181,y,13,2.4);fs(c,'#3a3e4a',OUT,.8);c.beginPath();c.moveTo(-176,-52);c.lineTo(-179,-2);sx5_s(c,'rgba(255,220,170,.25)',1.2);
  const hull=()=>{c.beginPath();wS_run(c,T,-172,168,4);wS_run(c,x=>Math.max(T(x)+2,B(x)),168,-172,4,false);c.closePath()};
  hull();fs(c,C.oak,OUT,3);c.save();hull();c.clip();
  const band=(k0,k1,col)=>{c.beginPath();wS_run(c,x=>T(x)+k0,-176,170,4);wS_run(c,x=>T(x)+k1,170,-176,4,false);c.closePath();sx5_f(c,col)};
  band(-2,13,C.b);band(13,29,C.b2);
  for(const k of[34,40,46,52,58]){c.beginPath();wS_run(c,x=>T(x)+k,-176,170,4);sx5_s(c,'rgba(30,16,8,.6)',1.3);c.beginPath();wS_run(c,x=>T(x)+k+1.6,-176,170,4);sx5_s(c,'rgba(255,210,160,.16)',1)}
  c.beginPath();wS_run(c,x=>T(x)+13,-176,170,4);sx5_s(c,OUT,3.6);sx5_s(c,C.g,2);c.beginPath();wS_run(c,x=>T(x)+29.5,-176,170,4);sx5_s(c,OUT,4);sx5_s(c,C.g,2.4);
  /* gilded scrollwork along the upper band */
  c.beginPath();for(let x=-160;x<160;x+=14){const y=T(x)+6;c.moveTo(x-4,y+1.6);c.quadraticCurveTo(x-2,y-3,x,y);c.quadraticCurveTo(x+2,y+3,x+4,y-1.6)}sx5_s(c,C.g,1.3);
  sx5_dots(c,(()=>{const P=[];for(let x=-153;x<160;x+=14)P.push([x,T(x)+6,1]);return P})(),C.g3);
  /* the closed gunports of the lower deck: red lids in gold frames */
  const GP=[];for(let x=-108;x<=136;x+=27.1)GP.push(x);
  c.beginPath();for(const x of GP){const y=T(x)+21;c.rect(x-5.6,y-5.4,11.2,10.2)}fs(c,C.g,OUT,1.4);c.beginPath();for(const x of GP){const y=T(x)+21;c.rect(x-4,y-3.8,8,7)}sx5_f(c,C.r);
  c.beginPath();for(const x of GP){const y=T(x)+21;c.moveTo(x-3,y-2.6);c.lineTo(x+2.6,y-2.6)}sx5_s(c,'rgba(255,190,170,.5)',1);
  /* the boot-top: white above the sea, then the sea itself along the foot */
  c.beginPath();c.rect(-200,-5,420,5);sx5_f(c,'#e8e2d0');c.beginPath();c.rect(-200,-5,420,1.4);sx5_f(c,'rgba(40,30,20,.3)');
  c.beginPath();c.rect(-200,0,420,60);sx5_f(c,'rgba(36,128,168,.72)');c.beginPath();c.rect(-200,0,420,3);sx5_f(c,'rgba(200,240,255,.4)');
  c.beginPath();c.rect(-200,-200,30,260);sx5_f(c,'rgba(255,255,255,.06)');c.beginPath();c.rect(130,-200,60,260);sx5_f(c,'rgba(10,20,50,.16)');
  c.restore();hull();sx5_s(c,OUT,3);
  /* the rail cap, gilded */
  c.beginPath();wS_run(c,x=>T(x)+.5,-172,168,4);sx5_s(c,OUT,5.4);sx5_s(c,C.g,2.6);c.beginPath();wS_run(c,x=>T(x)-.4,-170,166,4);sx5_s(c,C.g3,.9);
  /* channels with deadeyes where the shrouds come down */
  for(const x0 of[-20,60,-128]){c.beginPath();c.rect(x0+3,T(x0+20)+2.4,36,2.2);fs(c,'#6a4426',OUT,1);sx5_dots(c,[8,20,32].map(d=>[x0+d,T(x0+d)+3.4,1.4]),'#2a1a10')}
  /* the stern: its transom post and a gilded quarter gallery, three lit windows, a dome and a finial */
  { const x0=-170,x1=-146,yt=T(-158)-36,yb=T(-158)+18;
    c.beginPath();c.moveTo(x0,yt+8);c.lineTo(x1,yt+8);c.lineTo(x1+2,yb-8);c.quadraticCurveTo((x0+x1)/2,yb+2,x0-4,yb-8);c.closePath();fs(c,C.b,OUT,2.2);
    c.beginPath();c.moveTo(x0+2,yt+12);c.lineTo(x1-1,yt+12);c.moveTo(x0,yb-9);c.lineTo(x1+1,yb-9);sx5_s(c,C.g,2);
    for(const x of[-166,-158,-150]){c.beginPath();c.rect(x-2.8,yt+15,5.6,13);fs(c,'#ffd27a',OUT,1.2);line(c,x,yt+15,x,yt+28,'#8a5a1a',.8)}
    c.beginPath();c.moveTo(x0-2,yt+8);c.quadraticCurveTo((x0+x1)/2,yt-12,x1+2,yt+8);c.closePath();fs(c,C.g,OUT,1.8);c.beginPath();c.moveTo(x0+4,yt+6);c.quadraticCurveTo(x0+8,yt-3,(x0+x1)/2-2,yt-3);sx5_s(c,C.g3,1.2);
    c.beginPath();c.moveTo(x0,yb-8);c.quadraticCurveTo((x0+x1)/2-2,yb-4,(x0+x1)/2-1,yb+2);c.quadraticCurveTo((x0+x1)/2+2,yb-4,x1,yb-8);c.closePath();fs(c,C.g,OUT,1.6);
    c.beginPath();c.ellipse((x0+x1)/2,yt-10,2.4,2.4,0,0,TAU);fs(c,C.g,OUT,1)}
  /* the beak: a pointed platform at the bow, the gilded lion on it */
  c.beginPath();c.moveTo(162,-70);c.lineTo(204,-68);c.lineTo(208,-62);c.lineTo(170,-50);c.quadraticCurveTo(164,-56,162,-70);c.closePath();fs(c,C.b,OUT,2.2);c.beginPath();c.moveTo(166,-66);c.lineTo(204,-65);sx5_s(c,C.g,1.8);
  c.beginPath();c.moveTo(170,-50);c.quadraticCurveTo(176,-40,170,-28);sx5_s(c,OUT,3.4);sx5_s(c,C.g,1.6);
  c.save();c.translate(202,-68);
  /* the lion: hind legs on the beak, rearing forward, a mane of gold, a red tongue */
  c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(-18,-10,-10,-16);c.quadraticCurveTo(-2,-22,4,-22);c.lineTo(10,-14);c.quadraticCurveTo(2,-8,0,0);c.closePath();fs(c,C.g,OUT,1.8);
  c.beginPath();c.moveTo(-14,-2);c.quadraticCurveTo(-24,-6,-24,-16);c.quadraticCurveTo(-22,-22,-18,-20);sx5_s(c,OUT,3.4);sx5_s(c,C.g,1.6);c.beginPath();c.ellipse(-18.6,-20.6,2.2,2.6,0,0,TAU);fs(c,C.g2,OUT,1);
  c.beginPath();c.moveTo(6,-16);c.quadraticCurveTo(14,-14,18,-8);c.lineTo(16,-6);c.quadraticCurveTo(12,-10,6,-10);c.closePath();fs(c,C.g,OUT,1.4);
  c.beginPath();c.moveTo(4,-12);c.quadraticCurveTo(10,-8,12,-2);c.lineTo(9,-2);c.quadraticCurveTo(7,-6,2,-8);c.closePath();fs(c,C.g,OUT,1.4);
  c.beginPath();for(let i=0;i<9;i++){const a=-2.6+i*.55,r=i%2?7.6:10.4;c.lineTo(6+Math.cos(a)*r,-25+Math.sin(a)*r*.9)}c.closePath();fs(c,C.g2,OUT,1.6);
  c.beginPath();c.ellipse(8,-26,5.4,5,0,0,TAU);fs(c,C.g,OUT,1.5);c.beginPath();c.moveTo(11,-27);c.lineTo(17,-26);c.lineTo(16,-22.6);c.lineTo(11,-23);c.closePath();fs(c,C.g,OUT,1.3);
  c.beginPath();c.moveTo(12,-23);c.lineTo(16,-22.4);c.lineTo(13,-20.4);c.closePath();fs(c,'#c8443a',OUT,.8);sx5_dots(c,[[10.4,-28.4,.9]],'#2b2130');
  c.beginPath();c.moveTo(-8,-14);c.quadraticCurveTo(-2,-19,3,-19);sx5_s(c,C.g3,1.2);c.beginPath();c.moveTo(-10,-4);c.lineTo(-9,-11);sx5_s(c,'rgba(120,70,10,.5)',1.2);c.restore();
  /* the anchor at the cathead */
  { const x=144,y=T(144)+2;line(c,x+6,y-6,x,y+4,OUT,3);c.beginPath();c.ellipse(x,y+4,2.6,2.6,0,0,TAU);sx5_s(c,OUT,2.4);sx5_s(c,'#3a3e4a',1.1);
    sx5_bars(c,[[x,y+6,x,y+30],[x-7,y+10,x+7,y+10]],2.2,'#3a3e4a');c.beginPath();c.moveTo(x-9,y+24);c.quadraticCurveTo(x-8,y+32,x,y+32);c.quadraticCurveTo(x+8,y+32,x+9,y+24);sx5_s(c,OUT,4.8);sx5_s(c,'#3a3e4a',2.4);
    poly(c,[x-9,y+24,x-12,y+21,x-7,y+22]);fs(c,'#3a3e4a',OUT,1);poly(c,[x+9,y+24,x+12,y+21,x+7,y+22]);fs(c,'#3a3e4a',OUT,1);c.beginPath();c.rect(x-8,y+8.6,16,2.8);fs(c,'#7a5232',OUT,1)}
  /* the stern lanterns, gilded, alight, on their posts at the taffrail (their glow flickers live); the warm light of the stern castle's windows */
  for(const q of wS_WLAN){c.save();c.translate(q[0],q[1]);c.scale(q[2],q[2]);
    poly(c,[-5,-6,5,-6,4,7,-4,7]);fs(c,'#ffd27a',OUT,1.6);line(c,0,-6,0,7,C.g2,1);poly(c,[-6.4,-6,0,-13,6.4,-6]);fs(c,C.g,OUT,1.4);poly(c,[-5,7,5,7,0,11]);fs(c,C.g,OUT,1.2);
    sx5_dots(c,[[0,-14,1.4]],C.g);c.restore()}
  for(const x of[-162,-148,-134,-120,-106])glow(c,x,T(x)-14,9,'255,190,90',.28)}
const wS_WLAN=[[-176,wS_wT(-176)-66,1.2],[-150,wS_wT(-150)-46-wS_wD(-150)*.6-18,.9]];
/* a set sail: white canvas bellied forward, the King's blue cross (and his gold crown on the courses) */
function wS_wSail(c,x,yT,yB,hwT,hwB,t,cross,crown,moving){const C=wS_WC,bil=(moving?2.6:1.4)*Math.sin(t*1.7+x*.01)+(moving?4:1.6),mid=(yT+yB)/2;
  const path=()=>{c.beginPath();c.moveTo(x-hwT,yT+1);c.quadraticCurveTo(x-hwB-4-bil*.6,mid,x-hwB+3,yB);c.quadraticCurveTo(x,yB+7+bil*1.5,x+hwB-3,yB);c.quadraticCurveTo(x+hwB+4+bil,mid,x+hwT,yT+1);c.closePath()};
  path();fs(c,C.w,OUT,2.4);c.save();path();c.clip();
  c.beginPath();c.rect(x+hwB*.35,yT,hwB,yB-yT+16);sx5_f(c,'rgba(120,100,70,.16)');c.beginPath();c.rect(x-hwB-8,yT,hwB*.32,yB-yT+16);sx5_f(c,'rgba(255,255,255,.5)');
  c.beginPath();for(let k=-3;k<=3;k++){if(!k)continue;const xx=x+k*hwB/3.6;c.moveTo(xx,yT);c.quadraticCurveTo(xx+bil*.5,mid,xx+k*.8,yB+10)}sx5_s(c,'rgba(120,100,70,.18)',1);
  const w=cross,hy=mid-2;c.beginPath();c.moveTo(x-w/2,yT);c.quadraticCurveTo(x-w/2+bil*.5,mid,x-w/2,yB+14);c.lineTo(x+w/2,yB+14);c.quadraticCurveTo(x+w/2+bil*.5,mid,x+w/2,yT);c.closePath();
  c.moveTo(x-hwB-10,hy-w/2);c.quadraticCurveTo(x,hy-w/2+2+bil*.4,x+hwB+10,hy-w/2);c.lineTo(x+hwB+10,hy+w/2);c.quadraticCurveTo(x,hy+w/2+2+bil*.4,x-hwB-10,hy+w/2);c.closePath();sx5_f(c,C.b);
  c.beginPath();c.moveTo(x-w/2+1.4,yT);c.quadraticCurveTo(x-w/2+1.4+bil*.5,mid,x-w/2+1.4,yB+14);sx5_s(c,'rgba(255,255,255,.25)',1.2);
  c.beginPath();c.moveTo(x-hwB,yB+1);c.quadraticCurveTo(x,yB+8+bil*1.5,x+hwB,yB+1);sx5_s(c,'rgba(120,100,70,.3)',2.4);c.restore();
  if(crown){c.beginPath();c.ellipse(x+bil*.3,hy+1,crown*.62,crown*.5,0,0,TAU);fs(c,C.b,OUT,1.6);sx5_crown(c,x+bil*.3,hy+1,crown)}
  /* the sheets down to the rail */
  c.beginPath();c.moveTo(x-hwB+3,yB);c.lineTo(x-hwB+18,wS_wT(x-hwB+18)-4);c.moveTo(x+hwB-3,yB);c.lineTo(x+hwB-18,wS_wT(x+hwB-18)-4);sx5_s(c,'rgba(43,33,48,.7)',1.1)}
function wS_wLateen(c,t){const C=wS_WC,b=1.4*Math.sin(t*1.5)+1.4;c.beginPath();c.moveTo(-94,-210);c.quadraticCurveTo(-126,-168+b,-168,-128);c.quadraticCurveTo(-140,-120+b,-114,-122);c.quadraticCurveTo(-100,-170+b*2,-94,-210);c.closePath();fs(c,C.w,OUT,2.2);
  c.save();c.clip();c.beginPath();c.moveTo(-130,-180);c.lineTo(-122,-176);c.lineTo(-146,-118);c.lineTo(-156,-120);c.closePath();sx5_f(c,C.b);c.beginPath();c.rect(-112,-220,30,110);sx5_f(c,'rgba(120,100,70,.16)');c.restore()}
/* the royal standard, a long pennant, the ensign */
function wS_wStandard(c,x,y,t,w,h){const C=wS_WC,n=6,P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([x+u*w,y+Math.sin(t*4.6+u*4)*2.4*u])}
  const Q=[];for(let i=n;i>=0;i--){const u=i/n;Q.push([x+u*w,y+h-u*2+Math.sin(t*4.6+u*4+.6)*2.4*u])}
  c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const p of P)c.lineTo(p[0],p[1]);for(const p of Q)c.lineTo(p[0],p[1]);c.closePath();fs(c,C.b,OUT,1.6);
  c.save();c.clip();c.beginPath();for(const p of P)c.lineTo(p[0],p[1]+2.4);for(const p of P.slice().reverse())c.lineTo(p[0],p[1]+.5);sx5_f(c,C.g);c.beginPath();for(const p of Q)c.lineTo(p[0],p[1]-2.4);for(const p of Q.slice().reverse())c.lineTo(p[0],p[1]-.5);sx5_f(c,C.g);c.restore();
  const m=P[3];sx5_crown(c,m[0],m[1]+h/2,h*.62)}
function wS_wPennant(c,x,y,t,L,ph){const n=12,A=[],B=[];for(let i=0;i<=n;i++){const u=i/n,px=x+u*L,py=y+Math.sin(t*5.2+ph-u*5)*u*5,w=(1-u*.85)*3;A.push([px,py-w]);B.push([px,py+w])}
  const half=Math.round(n*.4);
  const seg=(i0,i1,col)=>{c.beginPath();c.moveTo(A[i0][0],A[i0][1]);for(let i=i0;i<=i1;i++)c.lineTo(A[i][0],A[i][1]);for(let i=i1;i>=i0;i--)c.lineTo(B[i][0],B[i][1]);c.closePath();fs(c,col,OUT,1.2)};
  seg(0,half,wS_WC.b);seg(half,n,wS_WC.w);c.beginPath();for(let i=half+1;i<n;i+=2){c.moveTo(A[i][0],(A[i][1]+B[i][1])/2);c.lineTo(A[i+1][0],(A[i+1][1]+B[i+1][1])/2)}sx5_s(c,wS_WC.g,1.2)}
function wS_wEnsign(c,x,y,t){const C=wS_WC,w=26,h=17,n=6,P=[],Q=[];for(let i=0;i<=n;i++){const u=i/n;P.push([x+u*w,y+Math.sin(t*4+u*4)*2.2*u]);Q.unshift([x+u*w,y+h-u*1.6+Math.sin(t*4+u*4+.6)*2.2*u])}
  c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const p of P.concat(Q))c.lineTo(p[0],p[1]);c.closePath();fs(c,C.w,OUT,1.5);c.save();c.clip();
  const m=P[2],q=Q[Q.length-3];c.beginPath();c.moveTo(m[0]-2.4,m[1]-2);c.lineTo(q[0]-2.4,q[1]+2);c.lineTo(q[0]+2.4,q[1]+2);c.lineTo(m[0]+2.4,m[1]-2);c.closePath();
  c.moveTo(P[0][0],(P[0][1]+Q[n][1])/2-2.4);for(let i=0;i<=n;i++){const a=P[i],b=Q[n-i];c.lineTo(a[0],(a[1]+b[1])/2-2.4)}for(let i=n;i>=0;i--){const a=P[i],b=Q[n-i];c.lineTo(a[0],(a[1]+b[1])/2+2.4)}c.closePath();sx5_f(c,C.b);c.restore()}
/* the crew, layer by layer: Q = [[x, feet y, kind, phase, lean]]; kind 0 a sailor (white shirt, red cap), 1 a gunner (blue coat, a smouldering
   linstock), 2 the captain (blue and gold, a plumed hat, his sword out) */
function wS_wCrew(c,Q,t){const C=wS_WC;if(!Q.length)return;const P=Q.map(q=>{const b=Math.sin(t*3+q[3])*.6;return{x:q[0]+q[4]*2,y:q[1]+b,k:q[2],l:q[4],f:q[0]}});
  c.beginPath();for(const p of P){c.moveTo(p.f-1.6,p.y-7);c.lineTo(p.f-2,p.y);c.moveTo(p.f+1.6,p.y-7);c.lineTo(p.f+2.2,p.y)}sx5_s(c,OUT,3.4);sx5_s(c,'#e8e4d8',1.8);
  const torso=(p)=>{c.moveTo(p.x-3.6,p.y-6);c.quadraticCurveTo(p.x-4,p.y-13,p.x,p.y-14);c.quadraticCurveTo(p.x+4,p.y-13,p.x+3.6,p.y-6);c.closePath()};
  const has=k=>P.some(p=>p.k===k),blue=P.some(p=>p.k!==0);
  if(has(0)){c.beginPath();for(const p of P)if(p.k===0)torso(p);fs(c,'#f2efe6',OUT,1.3)}
  if(blue){c.beginPath();for(const p of P)if(p.k!==0)torso(p);fs(c,C.b,OUT,1.3);
    c.beginPath();for(const p of P)if(p.k!==0){c.moveTo(p.x,p.y-13.4);c.lineTo(p.x,p.y-6.4)}sx5_s(c,C.g,1)}
  c.beginPath();for(const p of P)c.rect(p.x-3.6,p.y-7.4,7.2,1.6);sx5_f(c,'#4a3020');
  /* arms: sailors haul or wave, gunners hold their linstocks, the captain points his sword */
  const ARM=[],STK=[],SW=[];for(const p of P){const sx=p.x+2.6,sy=p.y-12.6;
    if(p.k===0){const a=Math.sin(t*2.2+p.f)*.4-.6;ARM.push([sx,sy,sx+Math.cos(a)*6,sy-Math.sin(-a)*6]);ARM.push([p.x-2.6,sy,p.x-4.4,sy+5])}
    else if(p.k===1){const hx=sx+4-p.l*3,hy=sy+1-p.l*4;ARM.push([sx,sy,hx,hy]);STK.push([hx-3,hy+8,hx+3,hy-9-p.l*3])}
    else{const hx=sx+6,hy=sy-3-Math.max(0,p.l)*4;ARM.push([sx,sy,hx,hy]);SW.push([hx,hy,hx+11,hy-6-Math.max(0,p.l)*6])}}
  if(STK.length){sx5_bars(c,STK.map(s=>[s[0],s[1],s[2],s[3]]),1.2,'#7a5232');
    /* the smouldering match at each linstock's tip: a soft halo and the glowing coal (one path each for all of them) */
    c.beginPath();for(const s of STK){const r=3.4+.9*Math.sin(t*13+s[0]);c.moveTo(s[2]+r,s[3]);c.ellipse(s[2],s[3],r,r,0,0,TAU)}sx5_f(c,'rgba(255,150,60,.3)');
    sx5_dots(c,STK.map(s=>[s[2],s[3],1.2]),'#ffcf6a')}
  if(SW.length){c.beginPath();for(const s of SW){c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3])}sx5_s(c,OUT,2.6);sx5_s(c,'#dfe4ec',1.2)}
  c.beginPath();for(const a of ARM){c.moveTo(a[0],a[1]);c.lineTo(a[2],a[3])}sx5_s(c,OUT,3.2);sx5_s(c,'#f0c9a0',1.5);
  c.beginPath();for(const p of P){c.moveTo(p.x+3,p.y-17);c.ellipse(p.x,p.y-17,3,3.2,0,0,TAU)}fs(c,'#f0c9a0',OUT,1.2);
  sx5_dots(c,P.map(p=>[p.x+1.4,p.y-17.4,.5,.6]),'#2b2130');
  /* caps and hats */
  if(has(0)){c.beginPath();for(const p of P)if(p.k===0){c.moveTo(p.x-3.2,p.y-18);c.quadraticCurveTo(p.x-2,p.y-22.4,p.x+2,p.y-21.6);c.quadraticCurveTo(p.x-1,p.y-23.6,p.x-5,p.y-21.4);c.quadraticCurveTo(p.x-4.4,p.y-19.4,p.x-3.2,p.y-18)}fs(c,'#c8443a',OUT,1)}
  if(has(1)){c.beginPath();for(const p of P)if(p.k===1){c.moveTo(p.x-3.4,p.y-18.4);c.quadraticCurveTo(p.x,p.y-23,p.x+3.4,p.y-18.4);c.closePath()}fs(c,C.b2,OUT,1)}
  if(has(2)){c.beginPath();for(const p of P)if(p.k===2){c.moveTo(p.x-5,p.y-19);c.quadraticCurveTo(p.x,p.y-25,p.x+5,p.y-19);c.quadraticCurveTo(p.x,p.y-20.4,p.x-5,p.y-19)}fs(c,'#1e2440',OUT,1.1);
    c.beginPath();for(const p of P)if(p.k===2){c.moveTo(p.x-1,p.y-22.4);c.quadraticCurveTo(p.x-7,p.y-28,p.x-10,p.y-24);c.quadraticCurveTo(p.x-6,p.y-24.6,p.x-1,p.y-21)}fs(c,'#f4f2ee',OUT,.9)}}
/* the guns: carriages on the deck, bronze barrels over the far rail; recoil, flash and a puff of smoke when one fires */
function wS_wGuns(c,fire,t){const C=wS_WC,F=wS_wF,T=wS_wT,G=wS_GX.map((x,i)=>{const f=clamp(+fire[i]||0,0,1),r=6.5*Math.min(1,f*1.6);return{x,f,r,ym:F(x)-7+r,yc:lerp(F(x),T(x),.4)+r}});
  /* carriages, red as the King's guns are: two stepped cheeks, an axletree, four trucks */
  sx5_blobs(c,G.flatMap(g=>[[g.x-8,g.yc-11,1.5,2.4],[g.x+8,g.yc-11,1.5,2.4]]),'#5a3a22',1.6);
  c.beginPath();for(const g of G){for(const s of[-1,1]){const x=g.x+s*5;c.moveTo(x-1.6,g.yc);c.lineTo(x-1.6,g.yc-12);c.lineTo(x+1.6,g.yc-12);c.lineTo(x+1.6,g.yc-4);c.lineTo(x+1.6*s+1.6*s,g.yc-4);c.lineTo(x+3.2*s,g.yc);c.closePath()}}fs(c,'#a8342a',OUT,1.3);
  c.beginPath();for(const g of G){c.rect(g.x-7.6,g.yc-2.6,15.2,2.8)}fs(c,'#7a2a22',OUT,1.1);
  sx5_blobs(c,G.flatMap(g=>[[g.x-8.6,g.yc-1.2,1.9,3.2],[g.x+8.6,g.yc-1.2,1.9,3.2]]),'#5a3a22',1.6);sx5_dots(c,G.flatMap(g=>[[g.x-8.6,g.yc-1.2,.7,1],[g.x+8.6,g.yc-1.2,.7,1]]),'#c9a46a');
  /* bronze barrels laid over the far rail: the cascabel toward us, a reinforce ring, the muzzle's swell and its dark bore */
  c.beginPath();for(const g of G){const yb=g.yc-3,ym=g.ym;c.moveTo(g.x-4,yb);c.lineTo(g.x-2.7,ym+2);c.lineTo(g.x+2.7,ym+2);c.lineTo(g.x+4,yb);c.quadraticCurveTo(g.x,yb+3.4,g.x-4,yb);c.closePath()}fs(c,'#c8943a',OUT,1.5);
  c.beginPath();for(const g of G){const yb=g.yc-3,ym=g.ym;c.moveTo(g.x-1.6,yb);c.lineTo(g.x-1.1,ym+3)}sx5_s(c,'#f6d684',1.2);
  c.beginPath();for(const g of G){const yb=g.yc-3,ym=g.ym;c.moveTo(g.x+2.5,yb);c.lineTo(g.x+1.8,ym+3)}sx5_s(c,'rgba(110,60,10,.5)',1.1);
  c.beginPath();for(const g of G){const y1=lerp(g.yc-3,g.ym,.38);c.rect(g.x-3.7,y1-1,7.4,2.2)}fs(c,'#a8742a',OUT,.9);
  c.beginPath();for(const g of G){c.moveTo(g.x+3.4,g.ym+1);c.ellipse(g.x,g.ym+1,3.4,1.9,0,0,TAU)}fs(c,'#d8a84a',OUT,1.3);
  sx5_dots(c,G.map(g=>[g.x,g.ym+1,1.9,1]),'#1a1008');
  sx5_blobs(c,G.map(g=>[g.x,g.yc+.4,1.9,1.7]),'#a8742a',1.5)}
/* a fired gun's flash, its light and the smoke it leaves (drawn over the sails so a broadside always shows) */
function wS_wGunFx(c,fire,t){const F=wS_wF;
  for(let i=0;i<wS_GX.length;i++){const f=clamp(+fire[i]||0,0,1);if(f<=0)continue;const r=6.5*Math.min(1,f*1.6),k=clamp((f-.5)/.5,0,1),mx=wS_GX[i],my=F(mx)-7+r-1;
    if(k>0){glow(c,mx,my-8,30*k+8,'255,190,90',.7*k);c.beginPath();const L=12+26*k,W=5+5*k;c.moveTo(mx-W,my);c.quadraticCurveTo(mx-W*.8,my-L*.6,mx,my-L);c.quadraticCurveTo(mx+W*.8,my-L*.6,mx+W,my);c.closePath();sx5_f(c,'#ff8a2a');
      c.beginPath();c.moveTo(mx-W*.55,my);c.quadraticCurveTo(mx-W*.4,my-L*.45,mx,my-L*.72);c.quadraticCurveTo(mx+W*.4,my-L*.45,mx+W*.55,my);c.closePath();sx5_f(c,'#ffd84a');
      c.beginPath();c.ellipse(mx,my-3,W*.42,L*.22,0,0,TAU);sx5_f(c,'#fffbe6');
      c.beginPath();for(const s of[-1,1]){c.moveTo(mx,my-2);c.lineTo(mx+s*(8+10*k),my-6-6*k);c.lineTo(mx+s*3,my-5)}sx5_f(c,'#ffb84a')}
    const p=1-f,a=Math.min(1,f*2.4)*.85,PU=[[0,0,1],[-5,3,.8],[5,2,.85],[0,-4,.7]].map(d=>[mx+d[0]*(1+p*2)+p*6,my-6-p*24+d[1]*(1+p),(4+p*11)*d[2]]);
    c.beginPath();for(const q of PU){c.moveTo(q[0]+q[2],q[1]+1.4);c.ellipse(q[0],q[1]+1.4,q[2],q[2],0,0,TAU)}sx5_f(c,'rgba(150,146,150,'+(a*.6).toFixed(3)+')');
    c.beginPath();for(const q of PU){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[2],0,0,TAU)}sx5_f(c,'rgba(240,238,230,'+a.toFixed(3)+')')}}
function drawWarship(c,t,o){o=o||{};t=+t||0;const F0=o.f==null?1:+o.f||1,F=(F0<0?-1:1)*Math.max(.24,Math.abs(F0)),sail=clamp(o.sail==null?1:+o.sail,0,1),fire=o.fire||[],smoke=clamp(+o.smoke||0,0,1),T=wS_wT,Fr=wS_wF,D=wS_wD;
  c.save();c.lineJoin='round';c.lineCap='round';
  /* as drawShip: the shadow on the water and the bob are the caller's (fleetDraw, as shipItem); a wake only when o.moving is asked for */
  if(o.moving){c.save();c.scale(F,1);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2.4;c.beginPath();for(let k=0;k<2;k++){const sy=k?14:-2,dy=k?.12:-.04;for(let j=0;j<8;j++){const u=((j/8)+t*.5)%1,x=-178-u*170,y=sy+(x+178)*-dy,w=11-u*6;c.moveTo(x+w,y);c.quadraticCurveTo(x,y-2,x-w,y)}}c.stroke();c.restore()}
  wS_wMemo(c,'wS_wDeck',[-200,-178,184,-34],F,wS_wDeck);
  c.save();c.scale(F,1);
  wS_wGuns(c,fire,t);
  /* the gunners at their guns, the captain on the quarterdeck, a lookout in the main top */
  const lean=i=>clamp((+fire[i]||0)*2-1,0,1),any=Math.max(0,...wS_GX.map((x,i)=>+fire[i]||0)),at=(x,k)=>lerp(Fr(x),T(x),k);
  wS_wCrew(c,[[wS_GX[0]+12,at(wS_GX[0]+12,.78),1,0,lean(0)],[wS_GX[2]+12,at(wS_GX[2]+12,.78),1,1.3,lean(2)],[wS_GX[4]+12,at(wS_GX[4]+12,.78),1,2.6,lean(4)],[wS_GX[6]+12,at(wS_GX[6]+12,.78),1,3.9,lean(6)],
    [-150,T(-150)-46-D(-150)*.4,2,.7,any>.4?1:0],[-20,-210,0,1.9,0]],t);
  c.restore();
  wS_wMemo(c,'wS_wMast',[-200,-306,250,-40],F,wS_wMast);
  if(sail<1){c.globalAlpha=1-sail;wS_wMemo(c,'wS_wFurl',[-176,-262,130,-112],F,wS_wFurl);c.globalAlpha=1}
  c.save();c.scale(F,1);
  if(sail>0){c.globalAlpha=sail;const k=.35+.65*sail;
    wS_wLateen(c,t);
    for(const m of wS_WM){wS_wSail(c,m[0],m[5][0],lerp(m[5][0]+14,m[5][2],k),m[5][1]-4,m[5][1]+4,t+m[0]*.01,10,0,o.moving);wS_wSail(c,m[0],m[4][0],lerp(m[4][0]+14,m[4][2],k),m[4][1]-4,m[4][1]+2,t+m[0]*.013,13,m[0]<0?24:20,o.moving)}
    c.globalAlpha=1}
  /* the royal standard at the main masthead, long pennants at the fore and mizzen, the ensign over the stern */
  wS_wStandard(c,-20,-300,t,32,19);wS_wPennant(c,60,-257,t,62,0);wS_wPennant(c,-128,-225,t,48,1.7);wS_wEnsign(c,-184,T(-182)-80,t);
  wS_wGunFx(c,fire,t);
  c.restore();
  /* the sailors at the near rail (the hull hides their legs) */
  c.save();c.scale(F,1);wS_wCrew(c,[[-72,T(-72)+4,0,.4,0],[30,T(30)+4,0,2.2,0],[132,T(132)-16,0,3.3,0]],t);c.restore();
  wS_wMemo(c,'wS_wHull',[-200,-160,250,22],F,wS_wHull);
  c.save();c.scale(F,1);
  /* the stern lanterns' flickering glow */
  const fl=.85+.15*Math.sin(t*9)*Math.sin(t*5.3);
  for(const q of wS_WLAN)glow(c,q[0],q[1],22*q[2]*fl,'255,200,110',.55);
  /* foam along the water line, the bow wave */
  c.beginPath();for(let x=-168;x<170;x+=9){const y=.4+Math.sin(t*4+x*.17)*.7;c.moveTo(x,y);c.quadraticCurveTo(x+4.5,y-2.4,x+9,y)}sx5_s(c,'rgba(255,255,255,.8)',1.8);
  { const sp=(t*1.2)%1,m=o.moving?1:.45;c.beginPath();c.moveTo(150,1);c.quadraticCurveTo(170,-8*m-Math.sin(t*3)*2*m,186,-2*m);c.quadraticCurveTo(192,1,200,3);c.quadraticCurveTo(178,4,150,4);c.closePath();sx5_f(c,'rgba(255,255,255,.82)');
    c.beginPath();for(let i=0;i<6;i++){const u=(sp+i/6)%1,x=176+u*26+i,y=-3-Math.sin(u*Math.PI)*10*m,r=1.8*(1-u)+.6;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,'rgba(255,255,255,.85)')}
  /* the gun smoke hanging over the deck, drifting astern */
  if(smoke>0){const S=[[-96,-112,26],[-60,-122,30],[-20,-110,28],[20,-124,32],[58,-112,28],[96,-120,26],[124,-104,22]];
    c.beginPath();for(let i=0;i<S.length;i++){const q=S[i],x=q[0]-((t*6+i*13)%40)+Math.sin(t*.7+i)*4,y=q[1]+Math.sin(t*.9+i*2)*3,r=q[2]*(.8+.2*smoke);c.moveTo(x+r,y+3);c.ellipse(x,y+3,r,r*.62,0,0,TAU)}sx5_f(c,'rgba(130,128,136,'+(.28*smoke).toFixed(3)+')');
    c.beginPath();for(let i=0;i<S.length;i++){const q=S[i],x=q[0]-((t*6+i*13)%40)+Math.sin(t*.7+i)*4,y=q[1]+Math.sin(t*.9+i*2)*3,r=q[2]*(.8+.2*smoke)*.86;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.6,0,0,TAU)}sx5_f(c,'rgba(236,234,228,'+(.5*smoke).toFixed(3)+')')}
  c.restore();c.restore()}
WK_ANCHOR.warship={guns:wS_GUN.map(g=>g.slice())};


/* ================= the Last City's works =================
   The golden sites of the king's city start as ruins and are repaired into working buildings (RUIN_ART / TOWER_ART), plus the Free Company's two
   hired men (TROOP_ART). Origin = the middle of the building's foot (the men: between the feet), y up is negative, light from the upper left, the
   right sides in shade, the game's 3/4 view (a face going back is drawn along (vx,vy)).
     archpost   the wardens' post (The Outer Wards)
     sellhall   the sellswords' hall (The Burning Market)
     trebuchet  the royal trebuchet (The King's Keep), side-on, throwing to the right
     TROOP_ART.sellsword / TROOP_ART.xbow: a landsknecht with a two-handed sword, a crossbowman with a pavise.
   Still parts: tw_still (working) and sx5_memo (ruins); what moves is drawn live. */

/* ---------- the palette of the city ---------- */
const wC_K={st:'#c9c1ac',st2:'#ddd6c3',st3:'#a39a84',st4:'#857c68',mort:'rgba(92,72,52,.42)',hi:'rgba(255,255,255,.3)',shade:'rgba(52,40,30,.26)',
  wd:'#8f5e32',wd2:'#64401f',wd3:'#4a2e16',wdL:'#c08a54',inside:'#22160f',plank:'#a0703e',plankD:'#74502a',
  iron:'#3a3440',ironL:'#8a8f9a',steel:'#cfd6e0',steelD:'#8a93a4',steelL:'#f5f8fc',
  blue:'#2f5fb8',blue2:'#1d3f86',blueL:'#5d8ad8',gold:'#e8c04a',gold2:'#b08424',goldL:'#fff0a8',red:'#c8443a',red2:'#8c2a26',
  slate:'#4466ad',slateL:'#6a8ccc',slateD:'#2c4581',slateDD:'#1f3263',soot:'rgba(26,20,18,',char:'#2a211d',charL:'#4e413a',ash:'#8d8780',ember:'255,120,40',
  skin:'#efc29a',skinD:'#c98e66',bow:'#6b3f1c',bowL:'#b07a44',string:'rgba(250,244,228,.92)',shaft:'#c99a5c',fl1:'#f3ecd9',fl2:'#c8443a',
  ground:'rgba(70,60,48,.22)',cob:'#b6ae9a',cobD:'#8c846f',crow:'#1d1a22',crowL:'#4a4a5e'};
function wC_h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)}
function wC_f(c,col){c.fillStyle=col;c.fill()}
function wC_s(c,col,lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
/* a point on a face: corner o, along U by u, up V by v */
function wC_P(o,U,V,u,v){return[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v]}
function wC_quad(c,o,U,V,u0,v0,u1,v1){const a=wC_P(o,U,V,u0,v0),b=wC_P(o,U,V,u1,v0),d=wC_P(o,U,V,u1,v1),e=wC_P(o,U,V,u0,v1);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath()}
/* a wall of dressed stone on the face (o,U,V): rows of blocks, staggered, a lit bevel on each, a few lighter and darker blocks, mortar.
   cols = blocks per row; lit = false for a face in shade (no bevels, a shade wash) */
function wC_wall(c,o,U,V,rows,cols,seed,lit,K){K=K||wC_K;
  c.beginPath();wC_quad(c,o,U,V,0,0,1,1);wC_f(c,K.st);
  const M=new Path2D(),H=new Path2D(),D=new Path2D(),L=new Path2D(),add=(P,u0,v0,u1,v1)=>{const a=wC_P(o,U,V,u0,v0),b=wC_P(o,U,V,u1,v0),d=wC_P(o,U,V,u1,v1),e=wC_P(o,U,V,u0,v1);P.moveTo(a[0],a[1]);P.lineTo(b[0],b[1]);P.lineTo(d[0],d[1]);P.lineTo(e[0],e[1]);P.closePath()};
  const ul=Math.hypot(U[0],U[1]),vl=Math.hypot(V[0],V[1]);
  for(let r=0;r<rows;r++){const v0=r/rows,v1=(r+1)/rows;if(r){const a=wC_P(o,U,V,0,v0),b=wC_P(o,U,V,1,v0);M.moveTo(a[0],a[1]);M.lineTo(b[0],b[1])}
    let u=-(r%2?.5:.15+wC_h(seed+r)*.3)/cols,i=0;
    while(u<1){const w=(.75+.5*wC_h(seed*3+r*7+i))/cols,ua=Math.max(0,u),ub=Math.min(1,u+w),k=wC_h(seed*5+r*11+i*3);
      if(ub<1){const a=wC_P(o,U,V,ub,v0),b=wC_P(o,U,V,ub,v1);M.moveTo(a[0],a[1]);M.lineTo(b[0],b[1])}
      if(k<.16)add(D,ua,v0,ub,v1);else if(k>.84)add(L,ua,v0,ub,v1);
      if(lit&&ub-ua>.02){const du=1.1/ul,dv=1.1/vl,a=wC_P(o,U,V,ua+du,v0+dv),b=wC_P(o,U,V,ua+du,v1-dv),d=wC_P(o,U,V,ub-du,v1-dv);H.moveTo(a[0],a[1]);H.lineTo(b[0],b[1]);H.lineTo(d[0],d[1])}
      u+=w;i++}}
  c.fillStyle='rgba(40,30,20,.13)';c.fill(D);c.fillStyle=K.st2;c.fill(L);
  if(lit){c.lineWidth=.9;c.strokeStyle=K.hi;c.stroke(H)}
  c.lineWidth=1.1;c.strokeStyle=K.mort;c.stroke(M);
  if(!lit){c.beginPath();wC_quad(c,o,U,V,0,0,1,1);wC_f(c,K.shade)}}
/* corner quoins on a vertical edge at x from y0 up to y1: long and short blocks in turn, lit */
function wC_quoins(c,x,y0,y1,n,w,side,K){K=K||wC_K;const h=(y0-y1)/n;c.beginPath();for(let i=0;i<n;i++){const ww=i%2?w*.6:w,yb=y0-i*h;c.rect(side<0?x:x-ww,yb-h,ww,h)}wC_f(c,side<0?K.st2:K.st3);
  c.beginPath();for(let i=1;i<n;i++){const ww=i%2?w*.6:w,yb=y0-i*h;c.moveTo(side<0?x:x-w,yb);c.lineTo(side<0?x+w:x,yb);c.moveTo(side<0?x+ww:x-ww,yb);c.lineTo(side<0?x+ww:x-ww,yb-h)}wC_s(c,K.mort,1)}
/* a soft blot of soot rising from (x,y): a column h high, w wide at the top */
function wC_soot(c,x,y,w,h,a){const g=c.createLinearGradient(x,y,x,y-h);g.addColorStop(0,wC_K.soot+a+')');g.addColorStop(1,wC_K.soot+'0)');c.fillStyle=g;c.beginPath();c.moveTo(x-w*.35,y);c.quadraticCurveTo(x-w*.6,y-h*.5,x-w*.5,y-h);c.lineTo(x+w*.5,y-h);c.quadraticCurveTo(x+w*.6,y-h*.5,x+w*.35,y);c.closePath();c.fill()}
/* a scorch mark licking up a wall from (x,y): three tongues of soot, w wide, h high, alpha a */
function wC_scorch(c,x,y,w,h,a){const g=c.createLinearGradient(x,y,x,y-h);g.addColorStop(0,wC_K.soot+a+')');g.addColorStop(.55,wC_K.soot+(a*.7).toFixed(3)+')');g.addColorStop(1,wC_K.soot+'0)');c.fillStyle=g;
  c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x-w*.62,y-h*.45,x-w*.34,y-h*.78);c.quadraticCurveTo(x-w*.22,y-h*.5,x-w*.1,y-h*.62);c.quadraticCurveTo(x-w*.06,y-h*.86,x+w*.04,y-h);
  c.quadraticCurveTo(x+w*.12,y-h*.62,x+w*.22,y-h*.55);c.quadraticCurveTo(x+w*.3,y-h*.7,x+w*.42,y-h*.74);c.quadraticCurveTo(x+w*.6,y-h*.4,x+w/2,y);c.closePath();c.fill()}
/* a charred beam from (x0,y0) to (x1,y1), w thick: black, cracked across, a grey ash edge */
function wC_charBeam(c,x0,y0,x1,y1,w,seed){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy*w/2,py=ux*w/2;
  c.beginPath();c.moveTo(x0+px,y0+py);for(let i=1;i<=4;i++){const u=i/4,j=(wC_h(seed+i)-.5)*w*.35;c.lineTo(x0+dx*u+px+ux*j,y0+dy*u+py+uy*j)}c.lineTo(x1-px*.7,y1-py*.7);c.lineTo(x0-px,y0-py);c.closePath();fs(c,wC_K.char,OUT,1.4);
  c.beginPath();c.moveTo(x0+px*.55,y0+py*.55);c.lineTo(x1+px*.55,y1+py*.55);wC_s(c,wC_K.charL,Math.max(.8,w*.18));
  c.beginPath();const n=Math.floor(l/5.5);for(let i=1;i<n;i++){const u=(i+(wC_h(seed+i*3)-.5)*.6)/n,x=x0+dx*u,y=y0+dy*u,sd=i%2?1:-1,k=.35+.4*wC_h(seed*2+i);c.moveTo(x+px*sd*.95,y+py*sd*.95);c.lineTo(x+px*sd*(.95-k)+ux*.6,y+py*sd*(.95-k)+uy*.6)}wC_s(c,'#0e0806',.8);
  c.beginPath();for(let i=0;i<3;i++){const u=.2+.3*i+wC_h(seed+i*7)*.1,x=x0+dx*u,y=y0+dy*u;c.moveTo(x-px*.3,y-py*.3);c.lineTo(x-px*.3+ux*2.4,y-py*.3+uy*2.4)}wC_s(c,'rgba(170,160,150,.5)',.7)}
/* a crow standing at (x,y) facing f; it turns its head (look) and now and then dips to peck (dip 0..1) */
function wC_crow(c,x,y,f,look,dip,K){K=K||wC_K;c.save();c.translate(x,y);c.scale(f,1);c.rotate(dip*.5);
  c.beginPath();c.moveTo(-3,-3.6);c.lineTo(-8.4,-1.4);c.lineTo(-7.6,-.2);c.lineTo(-2.4,-1.8);c.closePath();fs(c,K.crow,OUT,.8);
  c.beginPath();c.ellipse(0,-4,4.4,2.9,-.18,0,TAU);fs(c,K.crow,OUT,1.1);c.beginPath();c.moveTo(-3.4,-4.6);c.quadraticCurveTo(0,-6.6,2.6,-4.4);wC_s(c,K.crowL,.8);
  const hx=3.2+dip*1.4,hy=-6.6+dip*3;c.beginPath();c.ellipse(hx,hy,2.3,2.1,0,0,TAU);fs(c,K.crow,OUT,1);
  const lk=look>=0?1:-1;poly(c,[hx+1.6*lk,hy-.8,hx+4.6*lk,hy+.2,hx+1.6*lk,hy+.8]);fs(c,'#3a3540',OUT,.6);sx5_dots(c,[[hx+.9*lk,hy-.6,.55]],'#e8e0c8');
  c.beginPath();c.moveTo(-.6,-1.4);c.lineTo(-1.2,1);c.moveTo(1,-1.4);c.lineTo(1.4,1);wC_s(c,'#3a3540',.8);c.restore()}
/* a thin wisp of smoke rising from (x,y) */
function wC_wisp(c,x,y,t,n,sc,rgb,a){c.beginPath();for(let i=0;i<n;i++){const u=(((t*.22+i/n)%1)+1)%1,px=x+u*10*sc+Math.sin(t*1.3+i*2.2+u*4)*2.4*sc,py=y-u*30*sc,r=(1.2+u*3.6)*sc;c.moveTo(px+r,py);c.ellipse(px,py,r,r*.85,0,0,TAU)}
  c.fillStyle='rgba('+(rgb||'200,196,190')+','+(a||.22)+')';c.fill()}

/* =====================================================================================================
   1. The wardens' post (archpost), The Outer Wards: a square watch tower 165 high. The stone storey: front x -26..18, the side going back by
      (14,-7), 80 high. A timber hoarding on braces: front x -35..21 at y -78, the side going back by (21,-10.5), three archers between its posts.
      A pointed slate roof, apex (4,-162). Anchor: WK_ANCHOR.archpost.bow = the archers' bow hands, centred on the three.
   ===================================================================================================== */
const wC_AP={o:[-26,0],U:[44,0],V:[0,-82],S:[14,-7],hx0:-35,hx1:21,hy:-79,HS:[21,-10.5],par:-90,top:-124,ax:[-25.6,-6.8,11.8]};
/* where the arrows leave: the game shoots from bow.x + (q.arc-1)*15 (left, middle, right archer in turn) and starts the Volley here; centred on the
   three archers (bodies at -25.6, -6.8, 11.8, their bow hands about 12 to the side they face) at the height of their bow hands */
WK_ANCHOR.archpost={bow:[-5,-99]};
/* the ground: a cobbled apron, a shadow under the tower */
function wC_apGround(c,K){c.fillStyle='rgba(30,24,20,.2)';ell(c,6,0,48,13);c.fill();
  const S=[];for(let i=0;i<26;i++){const a=wC_h(i*3.1)*TAU,r=Math.sqrt(wC_h(i*7.7))*1,x=6+Math.cos(a)*r*44,y=1+Math.sin(a)*r*11;S.push([x,y,2+wC_h(i)*1.2,1.2+wC_h(i*2)*.5])}
  c.beginPath();for(const s of S){c.moveTo(s[0]+s[2],s[1]);c.ellipse(s[0],s[1],s[2],s[3],0,0,TAU)}fs(c,K.cob,'rgba(70,60,48,.55)',.9)}
/* the stone storey: plinth, the side face in shade, the front face, quoins, a string course, arrow slits, the door's surround, the arms */
function wC_apStone(c,K,ruin){const A=wC_AP,o=A.o,U=A.U,V=A.V,S=A.S,fr=[o[0]+U[0],0];
  /* the plinth: a battered course round the foot */
  poly(c,[fr[0]+3,2,fr[0]+3+S[0],2+S[1],fr[0]+S[0],-7+S[1],fr[0],-7]);fs(c,K.st3,OUT,1.6);
  poly(c,[o[0]-3,2,fr[0]+3,2,fr[0],-7,o[0],-7]);fs(c,K.st,OUT,1.6);c.beginPath();c.moveTo(o[0]-1.6,-2);c.lineTo(fr[0]+1.6,-2);wC_s(c,K.mort,1);
  c.beginPath();c.moveTo(o[0]-2,-.4);c.lineTo(o[0]-.6,-6);wC_s(c,K.hi,1);
  /* the side face (in shade) and the front face */
  const top=-82;
  wC_wall(c,[fr[0],-7],S,[0,top+7],8,2.2,17,false,K);
  wC_wall(c,[o[0],-7],U,[0,top+7],8,5.5,5,true,K);
  wC_quoins(c,o[0],-7,top,8,6,-1,K);wC_quoins(c,fr[0],-7,top,8,5,1,K);
  c.beginPath();c.moveTo(fr[0],-7);c.lineTo(fr[0],top);wC_s(c,'rgba(40,30,20,.45)',1.2);
  /* a string course under the hoarding's braces */
  if(!ruin){poly(c,[o[0]-1.5,-63,fr[0]+1.5,-63,fr[0]+1.5,-66.5,o[0]-1.5,-66.5]);fs(c,K.st2,OUT,1.3);poly(c,[fr[0]+1.5,-63,fr[0]+1.5+S[0],-63+S[1],fr[0]+1.5+S[0],-66.5+S[1],fr[0]+1.5,-66.5]);fs(c,K.st3,OUT,1.3)}
  /* arrow slits: a cross slit high on the front, a plain one on the side */
  const slit=(x,y,h)=>{c.beginPath();c.rect(x-1.6,y-h/2,3.2,h);c.rect(x-4.4,y-1.4,8.8,2.8);fs(c,'#1c1418',OUT,1.1);c.beginPath();c.rect(x-3.6,y-h/2-2.4,7.2,2.4);c.rect(x-3.6,y+h/2,7.2,2.4);fs(c,K.st2,OUT,1)};
  slit(-4,-51,13);
  {const p=wC_P([fr[0],0],S,[0,1],.5,-44);c.beginPath();c.moveTo(p[0]-1.3,p[1]+6);c.lineTo(p[0]+1.3,p[1]+4.7);c.lineTo(p[0]+1.3,p[1]-6.3);c.lineTo(p[0]-1.3,p[1]-5);c.closePath();fs(c,'#1c1418',OUT,1)}
  /* the door's surround: voussoirs round an arch, the jambs */
  const dx0=-13,dx1=5,dsp=-22,dr=(dx1-dx0)/2,dcx=(dx0+dx1)/2;
  for(let i=0;i<7;i++){const a0=Math.PI+i*Math.PI/7,a1=a0+Math.PI/7,R0=dr,R1=dr+(i===3?6.4:5);c.beginPath();c.moveTo(dcx+Math.cos(a0)*R0,dsp+Math.sin(a0)*R0);c.lineTo(dcx+Math.cos(a0)*R1,dsp+Math.sin(a0)*R1);c.lineTo(dcx+Math.cos(a1)*R1,dsp+Math.sin(a1)*R1);c.lineTo(dcx+Math.cos(a1)*R0,dsp+Math.sin(a1)*R0);c.closePath();fs(c,i===3?K.st2:i%2?K.st3:K.st,OUT,1.2)}
  for(const s of[-1,1])for(let k=0;k<3;k++){const y=-7-k*5,w=k%2?3.4:5;c.beginPath();c.rect(s<0?dx0-w:dx1,y-5,w,5);fs(c,k%2?K.st3:K.st2,OUT,1.1)}
  /* the city's arms over the door: a carved panel, the blue shield with a gold tower, the crown above */
  const ay=-42;poly(c,[-12,ay+6,4,ay+6,4,ay-12,-12,ay-12]);fs(c,K.st2,OUT,1.4);poly(c,[-10.6,ay+4.6,2.6,ay+4.6,2.6,ay-10.6,-10.6,ay-10.6]);wC_f(c,'rgba(60,45,30,.16)');
  c.beginPath();c.moveTo(-9,ay-8);c.lineTo(1,ay-8);c.lineTo(1,ay-1);c.quadraticCurveTo(.6,ay+3.4,-4,ay+5);c.quadraticCurveTo(-8.6,ay+3.4,-9,ay-1);c.closePath();
  if(ruin){fs(c,'#3a4a72',OUT,1.2)}else{fs(c,K.blue,OUT,1.2)}
  poly(c,[-6.6,ay+2,-1.4,ay+2,-1.4,ay-3.6,-.6,ay-3.6,-.6,ay-6,-2,ay-6,-2,ay-4.8,-3.4,ay-4.8,-3.4,ay-6,-4.8,ay-6,-4.8,ay-4.8,-6.2,ay-4.8,-6.2,ay-6,-7.4,ay-6,-7.4,ay-3.6,-6.6,ay-3.6]);
  fs(c,ruin?'#9a8a5a':K.gold,OUT,.7);c.beginPath();c.rect(-4.6,ay-1.6,1.2,3.6);wC_f(c,'#1d3f86');
  sx5_crown(c,-4,ay-13.4,9,ruin?'#a08850':K.gold);
  if(ruin){c.beginPath();c.moveTo(-9.4,ay-9);c.lineTo(-5,ay-3);c.lineTo(-6,ay+1);c.lineTo(-2,ay+6);wC_s(c,'#2a201a',1.2)}
  /* the outline of the storey */
  c.beginPath();c.moveTo(o[0],-7);c.lineTo(o[0],top);c.moveTo(fr[0]+S[0],-7+S[1]);c.lineTo(fr[0]+S[0],top+S[1]);wC_s(c,OUT,2.2)}
/* the oak door (open 0..1 swings it in; hang = hanging by one hinge, askew, for the ruin) */
function wC_apDoor(c,K,hang){const dx0=-13,dx1=5,dsp=-22,dr=9,dcx=-4;
  c.beginPath();c.moveTo(dx0,-7);c.lineTo(dx0,dsp);c.arc(dcx,dsp,dr,Math.PI,0);c.lineTo(dx1,-7);c.closePath();wC_f(c,'#160e0c');
  c.save();c.beginPath();c.moveTo(dx0,-7);c.lineTo(dx0,dsp);c.arc(dcx,dsp,dr,Math.PI,0);c.lineTo(dx1,-7);c.closePath();if(!hang)c.clip();
  if(hang){c.translate(dx1,dsp-4);c.rotate(.42);c.translate(-dx1,-(dsp-4))}
  c.beginPath();c.moveTo(dx0+(hang?3:0),-7);c.lineTo(dx0+(hang?3:0),dsp);c.arc(dcx,dsp,dr,Math.PI,0);c.lineTo(dx1,-7);c.closePath();fs(c,hang?'#4a3020':'#7a4a24',OUT,1.3);
  c.beginPath();for(let x=dx0+3.6;x<dx1;x+=3.6){c.moveTo(x,-7.4);c.lineTo(x,dsp-dr+1)}wC_s(c,hang?'#2a1a10':'#5a3418',1);
  c.beginPath();for(let x=dx0+4.4;x<dx1;x+=3.6){c.moveTo(x,-7.4);c.lineTo(x,dsp-dr+2)}wC_s(c,'rgba(255,210,150,.2)',.8);
  c.beginPath();for(const y of[-11,-24]){c.moveTo(dx0+1,y);c.lineTo(dx1-1,y)}wC_s(c,OUT,2.8);wC_s(c,K.iron,1.5);
  sx5_dots(c,[[dx0+2.6,-11,.7],[dx0+2.6,-24,.7],[dx1-2.6,-11,.7],[dx1-2.6,-24,.7],[dcx,-11,.7],[dcx,-24,.7]],K.ironL);
  if(!hang){c.beginPath();c.ellipse(dx1-4,-17,1.6,1.9,0,0,TAU);wC_s(c,OUT,2.2);wC_s(c,K.gold,1)}
  if(hang){c.beginPath();c.moveTo(dx0+3,-7);c.lineTo(dx0+6,-14);c.lineTo(dx0+4,-20);c.lineTo(dx0+8,-26);wC_s(c,'#1a100c',1.2)}
  c.restore()}
/* a cresset on an iron arm off the wall at (x,y): the arm and the basket (still) */
function wC_cresset(c,x,y,s,K){const L=[x-s*4,y+9,x,y+4,x,y+4,x-s*4,y+1,x-s*4,y+1,x-s*4,y+12];rl_lines(c,L,OUT,2.8);rl_lines(c,L,K.iron,1.3);
  c.beginPath();c.moveTo(x-4.4,y-4);c.lineTo(x+4.4,y-4);c.lineTo(x+2.6,y+3);c.lineTo(x-2.6,y+3);c.closePath();fs(c,K.iron,OUT,1.3);
  rl_lines(c,[x-2.6,y-3.6,x-1.4,y+2.6,x,y-3.6,x,y+2.8,x+2.6,y-3.6,x+1.4,y+2.6],K.ironL,.7);ell(c,x,y-4,4.4,1.3);fs(c,'#3a1a14',OUT,.9);sx5_dots(c,[[x-1.6,y-4.3,1.2,.6],[x+1.4,y-4.4,1.3,.6]],'#ff9a3a')}
/* the hoarding: its braces and floor, the dark inside, the back posts (still: drawn before the archers) */
function wC_apHoardBack(c,K){const A=wC_AP,x0=A.hx0,x1=A.hx1,y=A.hy,HS=A.HS,par=A.par,top=A.top;
  /* the braces under the floor, and the joists' ends */
  const B=[];for(const x of[-23,-10,3,15])B.push(x,-66,x-3,y+1);rl_beams(c,B,2.2,K.wd2,K.wdL);
  {const s0=wC_P([18,0],[14,-7],[0,1],.25,-66),s1=wC_P([18,0],[14,-7],[0,1],.8,-66);rl_beams(c,[s0[0],s0[1],s0[0]-1,s0[1]-13,s1[0],s1[1],s1[0]-1,s1[1]-13],2,K.wd3)}
  /* the side face of the hoarding (in shade): its parapet of planks, the open bays above, the posts */
  const s=(u,yy)=>[x1+HS[0]*u,yy+HS[1]*u];
  {const a=s(0,y),b=s(1,y),d=s(1,top),e=s(0,top);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);wC_f(c,K.inside)}
  /* the front's open bays: the inside, the far wall's posts and a rack of spare bows, the light from the far side */
  poly(c,[x0,par,x1,par,x1,top,x0,top]);wC_f(c,K.inside);
  c.beginPath();c.rect(x0,top,x1-x0,6);wC_f(c,'rgba(0,0,0,.35)');
  {const g=[];for(const x of[-28,-12,4,16])g.push(x+8,par-2,x+8,top+3);rl_lines(c,g,'#3a281c',2.4)}
  c.beginPath();for(const q of[[-30,-106],[-14,-108],[6,-105]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+3,q[1]-6,q[0]+1,q[1]-13)}wC_s(c,'#5a3a1e',1.2)}
/* the hoarding's front: the parapet of planks with arrow slits, the posts, the top plate; the side face's parapet and posts (drawn after the archers) */
function wC_apHoardFront(c,K){const A=wC_AP,x0=A.hx0,x1=A.hx1,y=A.hy,HS=A.HS,par=A.par,top=A.top,s=(u,yy)=>[x1+HS[0]*u,yy+HS[1]*u];
  /* the side's parapet and posts */
  {const a=s(0,y),b=s(1,y),d=s(1,par),e=s(0,par);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,K.plankD,OUT,1.4);
    const g=[];for(let u=.14;u<1;u+=.14){const p=s(u,y),q=s(u,par);g.push(p[0],p[1]-.5,q[0],q[1]+.5)}rl_lines(c,g,'rgba(30,18,8,.5)',.9);
    const sl=s(.5,y-7);c.beginPath();c.moveTo(sl[0]-1,sl[1]+3.6);c.lineTo(sl[0]+1,sl[1]+3);c.lineTo(sl[0]+1,sl[1]-3.4);c.lineTo(sl[0]-1,sl[1]-2.8);c.closePath();wC_f(c,'#120a08');
    const P=[];for(const u of[.5,1]){const p=s(u,y+1),q=s(u,top);P.push(p[0],p[1],q[0],q[1])}rl_beams(c,P,2.6,K.wd2);
    const tp0=s(0,top),tp1=s(1,top);rl_beams(c,[tp0[0],tp0[1]+1,tp1[0],tp1[1]+1],2.6,K.wd2)}
  /* the floor beam with the joists' ends */
  rl_beams(c,[x0-1.5,y+.4,x1+1.5,y+.4],2.6,K.wd,K.wdL);
  c.beginPath();for(const x of[-31,-23,-15,-7,1,9,17])c.rect(x,y+1.4,2.4,2.4);fs(c,K.wd2,OUT,.8);
  /* the parapet: upright planks, lit on the left of each, two arrow slits per bay, a shield of the city hung on it */
  poly(c,[x0,y,x1,y,x1,par,x0,par]);fs(c,K.plank,OUT,1.5);
  {const g=[],hl=[];for(let x=x0+4;x<x1-1;x+=4){g.push(x,y-.6,x,par+.6);hl.push(x+.9,y-1,x+.9,par+1)}rl_lines(c,hl,'rgba(255,225,170,.28)',.8);rl_lines(c,g,'rgba(50,28,10,.55)',.9);
    rl_lines(c,[x0+1,y-3.6,x1-1,y-3.6],'rgba(50,28,10,.4)',1);c.beginPath();c.rect(x0,par,x1-x0,2.6);wC_f(c,'rgba(255,230,180,.22)')}
  c.beginPath();for(const x of[-30.5,-20.8,-11.6,-2,7.2,16.6]){c.rect(x-1,y-9.4,2,6.2);c.rect(x-2.4,y-7,4.8,1.4)}wC_f(c,'#120a08');
  /* the posts and the top plate, a valance of blue cloth with gold under the plate */
  {const P=[];for(const x of[x0+.4,-16.2,2.6,x1-.4])P.push(x,y+1,x,top);rl_beams(c,P,3,K.wd,K.wdL);
    rl_beams(c,[x0-2,top+1,x1+2,top+1],3,K.wd,K.wdL);
    const kn=[];for(const x of[-16.2,2.6]){kn.push(x-.5,top+5,x-6,top+1.4,x+.5,top+5,x+6,top+1.4)}rl_beams(c,kn,1.5,K.wd2)}
  {c.beginPath();c.moveTo(x0-2,top+2.4);c.lineTo(x1+2,top+2.4);const n=8,w=(x1-x0+4)/n;for(let i=n;i>0;i--){const xa=x0-2+i*w,xb=xa-w;c.lineTo(xa,top+4.6);c.quadraticCurveTo((xa+xb)/2,top+8.6,xb,top+4.6)}c.closePath();fs(c,K.blue,OUT,1.3);
    c.beginPath();c.moveTo(x0-1,top+3.6);c.lineTo(x1+1,top+3.6);wC_s(c,K.gold,1.2);const d=[];for(let i=0;i<8;i++)d.push([x0-2+(i+.5)*w,top+6.6,.8]);sx5_dots(c,d,K.gold)}
  /* the city's shield on the parapet */
  {const x=-6.8,yy=y-6.6;c.beginPath();c.moveTo(x-4.4,yy-4.4);c.lineTo(x+4.4,yy-4.4);c.lineTo(x+4.4,yy);c.quadraticCurveTo(x+4,yy+3.6,x,yy+5);c.quadraticCurveTo(x-4,yy+3.6,x-4.4,yy);c.closePath();fs(c,K.blue,OUT,1.2);
    c.beginPath();c.rect(x-.9,yy-4.4,1.8,9);c.rect(x-4.4,yy-1.4,8.8,1.8);wC_f(c,K.gold);c.beginPath();c.moveTo(x+1,yy-4.2);c.lineTo(x+4.2,yy-4.2);c.lineTo(x+4.2,yy);c.quadraticCurveTo(x+3.8,yy+3.4,x+1,yy+4.6);c.closePath();wC_f(c,'rgba(10,20,60,.22)')}}
/* the pointed slate roof over the hoarding: the front face lit, the side in shade, courses of slates, hips, the eaves; the finial */
function wC_apRoof(c,K){const FL=[-39,-122.5],FR=[25,-122.5],BR=[47,-134],AP=[4,-166];
  poly(c,[FL[0],FL[1],FR[0],FR[1],AP[0],AP[1]]);fs(c,K.slate,OUT,2.2);
  poly(c,[FR[0],FR[1],BR[0],BR[1],AP[0],AP[1]]);fs(c,K.slateD,OUT,2.2);
  /* the slates: courses across the front, staggered joints, a lit stripe at the left; courses along the side */
  c.save();poly(c,[FL[0],FL[1],FR[0],FR[1],AP[0],AP[1]]);c.clip();
  c.beginPath();c.moveTo(FL[0],FL[1]);c.lineTo(AP[0],AP[1]);c.lineTo(AP[0]-9,FL[1]);c.closePath();wC_f(c,'rgba(255,255,255,.12)');
  c.beginPath();c.moveTo(AP[0]+4,FL[1]);c.lineTo(AP[0],AP[1]);c.lineTo(FR[0],FR[1]);c.closePath();wC_f(c,'rgba(10,20,60,.16)');
  {const M=new Path2D(),J=new Path2D(),Hh=new Path2D();let r=0;for(let y=FL[1]-4.6;y>AP[1]+2;y-=4.6,r++){M.moveTo(-40,y);M.lineTo(30,y);const o=(r%2)*2.4;for(let x=-40+o;x<30;x+=4.8){J.moveTo(x,y+4.6);J.lineTo(x,y+1.2)}
      if(r%3===1){const x=-30+((r*13)%40);Hh.moveTo(x,y+3.6);Hh.lineTo(x+3.2,y+3.6)}}
    c.lineWidth=1;c.strokeStyle='rgba(15,25,60,.45)';c.stroke(M);c.lineWidth=.8;c.stroke(J);c.lineWidth=1;c.strokeStyle='rgba(200,220,255,.45)';c.stroke(Hh)}
  c.restore();
  c.save();poly(c,[FR[0],FR[1],BR[0],BR[1],AP[0],AP[1]]);c.clip();
  {const M=new Path2D();for(let k=1;k<9;k++){const u=k/9,a=[lerp(FR[0],AP[0],u),lerp(FR[1],AP[1],u)],b=[lerp(BR[0],AP[0],u),lerp(BR[1],AP[1],u)];M.moveTo(a[0],a[1]);M.lineTo(b[0],b[1])}c.lineWidth=1;c.strokeStyle='rgba(8,14,40,.45)';c.stroke(M)}
  c.restore();
  /* the hip between the faces, the eaves' fascia, ridge tiles up the hip */
  c.beginPath();c.moveTo(FR[0],FR[1]);c.lineTo(AP[0],AP[1]);wC_s(c,OUT,3.2);wC_s(c,K.slateL,1.4);
  poly(c,[FL[0],FL[1],FR[0],FR[1],FR[0]+.6,FR[1]+2.6,FL[0]+.6,FL[1]+2.6]);fs(c,K.wd2,OUT,1.2);
  poly(c,[FR[0],FR[1],BR[0],BR[1],BR[0]+.4,BR[1]+2.4,FR[0]+.6,FR[1]+2.6]);fs(c,K.wd3,OUT,1.2);
  {const d=[];for(let k=1;k<7;k++){const u=k/7;d.push([lerp(FR[0],AP[0],u),lerp(FR[1],AP[1],u),1.5,1.1])}sx5_blobs(c,d,K.slateL,1.6)}
  /* a lucarne in the front face: a little gabled window with a shutter */
  {const x=-6,y=-137;poly(c,[x-5,y+6,x+5,y+6,x+5,y-2,x-5,y-2]);fs(c,K.wd2,OUT,1.2);c.beginPath();c.rect(x-3.2,y-1,6.4,6.4);fs(c,'#1c1418',OUT,1);c.beginPath();c.rect(x-3.2,y-1,3.2,6.4);wC_f(c,'rgba(255,200,110,.55)');
    poly(c,[x-6.6,y-1.4,x,y-8,x+6.6,y-1.4]);fs(c,K.slate,OUT,1.3);c.beginPath();c.moveTo(x-5,y-2);c.lineTo(x,y-7);wC_s(c,K.slateL,1)}
  /* the finial: a gold ball and the pole */
  rl_beams(c,[AP[0],AP[1]+2,AP[0],-177],1.5,'#6b4526');ell(c,AP[0],AP[1]+.6,2.6,2);fs(c,K.gold,OUT,1.1);ell(c,AP[0],-177.6,1.8,1.8);fs(c,K.gold,OUT,1)}
/* the long pennant in gold and blue from the pole at (x,y), live */
function wC_pennant(c,x,y,t,L,H,K,tear){const n=9,T=[],B=[];for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*4.2-u*5)*2.6*u+Math.sin(t*2.3-u*3)*1.2*u;T.push([x+u*L,y+w-u*1.6]);B.push([x+u*L*(tear?.9:1),y+H*(1-u*.78)+w-u*1.6])}
  const M=[];for(let i=0;i<=n;i++){M.push([(T[i][0]+B[i][0])/2,(T[i][1]+B[i][1])/2])}
  c.beginPath();c.moveTo(T[0][0],T[0][1]);for(const p of T)c.lineTo(p[0],p[1]);if(tear){c.lineTo(B[n][0]-2,B[n][1]+1)}else{c.lineTo(M[n][0]-5,M[n][1])}for(let i=n;i>=0;i--)c.lineTo(B[i][0],B[i][1]);c.closePath();fs(c,K.blue,OUT,1.4);
  c.beginPath();c.moveTo(T[0][0],T[0][1]);for(const p of T)c.lineTo(p[0],p[1]);if(!tear)c.lineTo(M[n][0]-5,M[n][1]);for(let i=n;i>=0;i--)c.lineTo(M[i][0],M[i][1]);c.closePath();fs(c,K.gold,OUT,1);
  c.beginPath();c.moveTo(T[0][0]+1,T[0][1]+1);for(let i=1;i<6;i++)c.lineTo(T[i][0],T[i][1]+1);wC_s(c,'rgba(255,255,255,.45)',.9)}
/* one archer of the watch, seen from the waist up behind the parapet: (x,y) the waist, F facing; o = {a aim in his own frame, up 0..1 the bow raised,
   pull 0..1, rel 0..1 (the string just loosed), look -1..1, bob, glow, gold (a plume), beard} */
function wC_archer(c,x,y,F,o,K){const a=o.a,up=o.up,pull=o.pull,rel=o.rel;c.save();c.translate(x,y+o.bob);c.scale(F,1);c.lineCap='round';c.lineJoin='round';
  const SF=[2.6,-12],SN=[-2.2,-11.4],al=lerp(-.08,a,up),ca=Math.cos(al),sa=Math.sin(al),G=[lerp(8.6,SF[0]+11*Math.cos(a),up),lerp(-3.4,SF[1]+11*Math.sin(a),up)];
  const BF=(u,v)=>[G[0]+u*ca-v*sa,G[1]+u*sa+v*ca],BL=13.5,tx=-(2.4+3*pull),nx=rel>0?-2.4+Math.sin(rel*40)*rel*1.4:-lerp(2.4,13,pull),nocked=pull>.04&&rel<=0;
  let H=[-1.4,-1.6];if(nocked){const n=BF(nx,0);H=[lerp(H[0],n[0],Math.min(1,pull*5)),lerp(H[1],n[1],Math.min(1,pull*5))]}else if(rel>0){const n=BF(-14-4*(1-rel),-2);H=n}
  /* the quiver on his back: leather, feathers over the shoulder */
  c.beginPath();c.moveTo(-5.4,-1);c.lineTo(-3.4,-15.4);wC_s(c,OUT,5.8);wC_s(c,'#7a4a22',3.8);
  c.beginPath();for(const q of[[-3.6,-15,-5.6,-19.4],[-3,-15.2,-2.4,-19.8],[-4.2,-14.8,-7.6,-18]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}wC_s(c,OUT,2.6);wC_s(c,K.fl2,1.4);
  c.beginPath();c.moveTo(-3,-15.2);c.lineTo(-2.4,-19.8);wC_s(c,K.fl1,1.2);
  /* the body: a padded jack, the tabard of the city halved blue and gold over it */
  c.beginPath();c.moveTo(-5.4,2);c.lineTo(-5.6,-8);c.quadraticCurveTo(-6.2,-12.6,-1.6,-12.8);c.lineTo(2,-12.8);c.quadraticCurveTo(6.6,-12.6,6,-8);c.lineTo(5.8,2);c.closePath();fs(c,'#e2d6b8',OUT,1.4);
  c.beginPath();c.moveTo(-4.4,2);c.lineTo(-4.6,-9.6);c.quadraticCurveTo(-1,-11.6,.4,-11.4);c.lineTo(.4,2);c.closePath();wC_f(c,K.gold);
  c.beginPath();c.moveTo(.4,2);c.lineTo(.4,-11.4);c.quadraticCurveTo(3,-11.4,5,-9.6);c.lineTo(4.8,2);c.closePath();wC_f(c,K.blue);
  c.beginPath();c.moveTo(-4.4,2);c.lineTo(-4.6,-9.6);c.quadraticCurveTo(-1,-11.6,.4,-11.4);c.quadraticCurveTo(3,-11.4,5,-9.6);c.lineTo(4.8,2);wC_s(c,OUT,1);
  c.beginPath();c.moveTo(-3.6,-8.6);c.lineTo(-3.8,0);wC_s(c,K.goldL,1);c.beginPath();c.moveTo(2.4,-11);c.lineTo(2.4,1.6);wC_s(c,'rgba(10,20,60,.3)',1.6);
  c.beginPath();c.moveTo(-5,-11.6);c.lineTo(5.2,1.4);wC_s(c,OUT,2.2);wC_s(c,'#6b4526',1.1);
  /* the head: a mail aventail, the face, a kettle hat (a gold plume on the sergeant's) */
  const lk=o.look,fx=lk>=0?1:-1,fw=.45+.55*Math.abs(lk),hx=1.2,hy=-17.6;
  c.beginPath();c.moveTo(-3.6,-12.4);c.quadraticCurveTo(-4.6,-16,-3.4,-18.6);c.lineTo(4.6,-18.4);c.quadraticCurveTo(5.6,-14.4,4,-12.2);c.closePath();fs(c,'#9aa2b0',OUT,1.1);
  c.beginPath();for(const yy of[-13.6,-15.6]){c.moveTo(-3.2,yy);c.lineTo(4.2,yy)}wC_s(c,'#6a7280',.6);
  c.save();c.translate(hx,hy);c.scale(fx*fw,1);
  c.beginPath();c.moveTo(-2.6,-2.2);c.quadraticCurveTo(2.6,-3.4,3.6,-.6);c.lineTo(5,1.6);c.lineTo(3.6,2.2);c.quadraticCurveTo(3.4,4.4,1,4.6);c.quadraticCurveTo(-2.4,4.6,-2.6,2);c.closePath();fs(c,K.skin,OUT,1.1);
  if(o.beard){c.beginPath();c.moveTo(-1.4,2);c.quadraticCurveTo(.6,5.6,3.4,4.4);c.lineTo(3.6,2.6);c.quadraticCurveTo(1.6,3.2,.4,1.4);c.closePath();wC_f(c,o.beard)}
  sx5_dots(c,[[2,-.2,.75,.9]],'#2b1a12');c.beginPath();c.moveTo(.8,-1.8);c.lineTo(3,-1.9);wC_s(c,'#5a3a22',.7);
  c.restore();
  if(o.gold){c.beginPath();c.moveTo(-1,-23.4);c.bezierCurveTo(-3,-28,-9,-28,-11.4,-23.6);c.quadraticCurveTo(-7,-25,-3,-22);c.closePath();fs(c,K.gold,OUT,1);c.beginPath();c.moveTo(-2,-24.2);c.quadraticCurveTo(-6,-26.4,-9.6,-24.4);wC_s(c,K.goldL,.7)}
  c.beginPath();c.moveTo(-4.2,-19.4);c.bezierCurveTo(-4.2,-25.6,6.6,-25.6,6.6,-19.4);c.closePath();fs(c,K.steel,OUT,1.2);
  c.beginPath();c.moveTo(1.8,-24);c.quadraticCurveTo(6.4,-23.4,6.6,-19.4);c.lineTo(3.4,-19.4);c.quadraticCurveTo(4,-22.6,1.8,-24);c.closePath();wC_f(c,'rgba(30,30,70,.22)');
  c.beginPath();c.arc(1.2,-19.4,4.4,Math.PI*1.12,Math.PI*1.45);wC_s(c,K.steelL,.9);
  c.beginPath();c.moveTo(-7.4,-18.8);c.quadraticCurveTo(1.2,-21.2,9.8,-18.8);c.lineTo(9.6,-17.8);c.quadraticCurveTo(1.2,-19.6,-7.2,-17.8);c.closePath();fs(c,K.steelD,OUT,1);
  /* the bow arm, the longbow, the string and the arrow */
  {const E=rl_ik(SF[0],SF[1],G[0]-.5*ca,G[1]-.5*sa,6,6,.2,1);c.beginPath();c.moveTo(SF[0],SF[1]);c.lineTo(E[0],E[1]);c.lineTo(G[0],G[1]);wC_s(c,OUT,4.4);wC_s(c,'#cfc2a2',2.6)}
  {const T0=BF(tx,-BL),C0=BF(1.4-1.2*pull,-BL*.55),M0=BF(0,-3),M1=BF(0,3),C1=BF(1.4-1.2*pull,BL*.55),T1=BF(tx,BL);
    c.beginPath();c.moveTo(T0[0],T0[1]);c.quadraticCurveTo(C0[0],C0[1],M0[0],M0[1]);c.lineTo(M1[0],M1[1]);c.quadraticCurveTo(C1[0],C1[1],T1[0],T1[1]);wC_s(c,OUT,3.8);wC_s(c,K.bow,2);
    c.beginPath();const h0=BF(tx+.7,-BL+2),h1=BF(.5,-3.4);c.moveTo(h0[0],h0[1]);c.quadraticCurveTo(C0[0]+.4,C0[1],h1[0],h1[1]);wC_s(c,K.bowL,.7);
    const N=BF(nx,0);c.beginPath();c.moveTo(T0[0],T0[1]);c.lineTo(N[0],N[1]);c.lineTo(T1[0],T1[1]);wC_s(c,K.string,.8);
    if(nocked||(up>.6&&rel<=0&&o.ready)){const A0=BF(nx,0),A1=BF(nx+17,0);c.beginPath();c.moveTo(A0[0],A0[1]);c.lineTo(A1[0],A1[1]);wC_s(c,OUT,2.4);wC_s(c,K.shaft,1.1);
      const f0=BF(nx+.4,-1.8),f1=BF(nx+4.4,-1.8),f2=BF(nx+.4,1.8),f3=BF(nx+4.4,1.8);c.beginPath();c.moveTo(A0[0],A0[1]);c.lineTo(f0[0],f0[1]);c.lineTo(f1[0],f1[1]);c.lineTo(BF(nx+4,0)[0],BF(nx+4,0)[1]);c.lineTo(f3[0],f3[1]);c.lineTo(f2[0],f2[1]);c.closePath();wC_f(c,K.fl2);
      const h2=BF(nx+15.6,-1.6),h3=BF(nx+19.4,0),h4=BF(nx+15.6,1.6);poly(c,[h2[0],h2[1],h3[0],h3[1],h4[0],h4[1]]);fs(c,o.glow?'#ffe48a':K.steelL,OUT,.7);
      if(o.glow){glow(c,h3[0],h3[1],7,'255,205,90',.85);glow(c,h3[0],h3[1],3,'255,255,220',.8)}}
    if(rel>.4){const q0=BF(4,0),q1=BF(30,0);c.beginPath();for(const v of[-2,0,2]){const p0=BF(8+(1-rel)*10,v*.5),p1=BF(22+(1-rel)*14,v);c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1])}wC_s(c,'rgba(255,255,255,'+(rel*.7).toFixed(2)+')',.9)}}
  ell(c,G[0],G[1],1.9,1.9);fs(c,K.skin,OUT,.9);
  /* the draw arm and hand */
  {const bd=up>.3?[-ca,-sa+.2]:[-1,.4],E=rl_ik(SN[0],SN[1],H[0],H[1],6.4,6.2,bd[0],bd[1]);c.beginPath();c.moveTo(SN[0],SN[1]);c.lineTo(E[0],E[1]);c.lineTo(H[0],H[1]);wC_s(c,OUT,4.8);wC_s(c,'#e2d6b8',3);
    c.beginPath();c.moveTo(SN[0]-1.6,SN[1]-.4);c.lineTo(SN[0]+1.6,SN[1]-.6);wC_s(c,OUT,3.4);wC_s(c,K.blue,2);ell(c,H[0],H[1],1.9,1.9);fs(c,'#7a4a24',OUT,.9)}
  c.restore()}
/* the three archers: idle they look about; on st.fire the one the game shot from looses (st.q.arc 0 left, 1 middle, 2 right; arrows leave at
   bow.x + (arc-1)*15), else the one nearest the aim. In the Volley all three loose as it is cast (st.q.vol runs 1 -> 0), then nock and hold
   while it lasts. Without q.vol (previews) they loose in turn */
function wC_apArchers(c,st,K){const t=st.t||0,fire=clamp(st.fire||0,0,1),pw=clamp(st.pw||0,0,1),aim=st.aim==null?-.5:+st.aim||0,X=wC_AP.ax,y=wC_AP.par+3;
  const q=st.q&&typeof st.q==='object'?st.q:{},arc=typeof q.arc==='number'&&isFinite(q.arc)?((Math.round(q.arc)%3)+3)%3:-1,vol=typeof q.vol==='number'&&isFinite(q.vol)?q.vol:null;
  const ca=Math.cos(aim),who=arc>=0?arc:ca<-.4?0:ca>.4?2:1,Fa=ca<0?-1:1;let aF=Fa>0?aim:Math.PI-aim;aF=Math.atan2(Math.sin(aF),Math.cos(aF));aF=clamp(aF,-1.3,1);
  for(let i=0;i<3;i++){const bob=Math.sin(t*2.1+i*1.9)*.4,o={a:aF,up:0,pull:0,rel:0,look:0,bob,glow:false,gold:i===1,beard:['#6b4426',null,'#c9a46a'][i],ready:false};let F=i===0?-1:1;
    if(pw>0){F=Fa;o.a=clamp(aF-.55,-1.,-.6)+(i-1)*.07;o.up=Math.min(1,pw*3);o.look=1;o.glow=true;
      if(vol!==null){if(vol>0)o.rel=Math.min(1,vol);else{o.pull=.4;o.ready=true}}
      else{const u=(((t*.8+.15)%1)+1)%1;if(u<.62){o.pull=rl_e(u/.62)}else if(u<.7){o.pull=1}else{o.rel=1-(u-.7)/.3}}}
    else if(fire>0&&i===who){F=Fa;o.look=1;if(fire>.72){o.up=1;o.rel=(fire-.72)/.28}else if(fire>.3){o.up=1;o.pull=(1-(fire-.3)/.42)*.35;o.ready=true}else{o.up=fire/.3;o.pull=.35*fire/.3;o.ready=true}}
    else{/* idle: looking about, now and then over the shoulder */const g=Math.sin(t*.55+i*2.3)+.35*Math.sin(t*1.7+i);o.look=g>.55?-1:g<-.6?-.4:1;o.a=-.1}
    wC_archer(c,X[i],y,F,o,K)}}
/* the props at the foot: ivy up the left corner, a barrel bristling with arrows, spears and a shield leaning on the side wall */
function wC_apProps(c,K){
  /* ivy: a stem and leaves climbing the corner */
  c.beginPath();c.moveTo(-27,-1);c.quadraticCurveTo(-30,-14,-26,-24);c.quadraticCurveTo(-23,-34,-27,-44);wC_s(c,OUT,2.2);wC_s(c,'#5a4a2a',1);
  {const L=[[-28,-3,-1],[-29.6,-8,1],[-30.4,-13,-1],[-28.6,-18,1],[-26.4,-23,-1],[-25,-28,1],[-25.6,-33,-1],[-26.8,-38,1],[-27.2,-43,-1],[-23,-15,1],[-31.6,-21,-1]];
    c.beginPath();for(const q of L){const a=q[2]>0?-.5:-2.6;tG_leaf(c,q[0],q[1],q[0]+Math.cos(a)*6.2,q[1]+Math.sin(a)*6.2,2.9)}fs(c,'#4f7f3a',OUT,1);
    c.beginPath();for(const q of L){const a=q[2]>0?-.5:-2.6;c.moveTo(q[0],q[1]);c.lineTo(q[0]+Math.cos(a)*3.6,q[1]+Math.sin(a)*3.6)}wC_s(c,'#86b85c',.7)}
  /* the barrel of arrows */
  {const x=-34,y=6;c.beginPath();for(let i=0;i<6;i++){const ax=x-3+i*1.3,ty=y-19-(i%2)*2.4;c.moveTo(ax,y-10);c.lineTo(ax+(i-2.5)*.7,ty)}wC_s(c,OUT,2.4);wC_s(c,K.shaft,1.1);
    c.beginPath();for(let i=0;i<6;i++){const ax=x-3+i*1.3+(i-2.5)*.7,ty=y-19-(i%2)*2.4;c.moveTo(ax-1.4,ty+4);c.lineTo(ax,ty);c.lineTo(ax+1.4,ty+4);c.closePath()}fs(c,K.fl2,OUT,.7);
    c.beginPath();c.moveTo(x-5.4,y-11);c.quadraticCurveTo(x-6.6,y-5.4,x-5.4,y);c.quadraticCurveTo(x,y+1.6,x+5.4,y);c.quadraticCurveTo(x+6.6,y-5.4,x+5.4,y-11);c.closePath();fs(c,'#a0703c',OUT,1.3);
    c.beginPath();for(const yy of[-8.6,-2.6]){c.moveTo(x-6,y+yy);c.quadraticCurveTo(x,y+yy+1.5,x+6,y+yy)}wC_s(c,OUT,2.4);wC_s(c,K.iron,1.2);ell(c,x,y-11,5.4,1.7);fs(c,'#3a2416',OUT,1.1);
    c.beginPath();c.moveTo(x+2.2,y-11);c.quadraticCurveTo(x+6.6,y-5.4,x+5.4,y);c.quadraticCurveTo(x+4,y+1,x+2.6,y+1);c.closePath();wC_f(c,'rgba(40,20,10,.2)')}
  /* spears and a round shield against the side wall */
  {const S=[[24,2,27,-38],[27,0,31,-40],[30,-1,33,-36]];c.beginPath();for(const q of S){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}wC_s(c,OUT,2.8);wC_s(c,'#9a7448',1.4);
    rl_polys(c,S.map(q=>{const dx=q[2]-q[0],dy=q[3]-q[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,px=-uy,py=ux,a=q[2],b=q[3];return[a-px,b-py,a+ux*2.6-px*1.8,b+uy*2.6-py*1.8,a+ux*6.6,b+uy*6.6,a+ux*2.6+px*1.8,b+uy*2.6+py*1.8,a+px,b+py]}),K.steel,OUT,.9);
    ell(c,36,-12,6.4,7);fs(c,K.blue,OUT,1.4);c.beginPath();c.arc(36,-12,5,0,TAU);wC_s(c,K.gold,1.2);ell(c,36,-12,1.8,1.8);fs(c,K.steelD,OUT,.8);c.beginPath();c.arc(36,-12,6.4,Math.PI*1.1,Math.PI*1.5);wC_s(c,'rgba(255,255,255,.35)',1)}}
function wC_archpost(c,st){const K=wC_K,t=st.t||0;c.save();c.lineJoin='round';c.lineCap='round';
  tw_still(c,'wC_ap1',c=>{c.lineJoin='round';c.lineCap='round';wC_apGround(c,K);
    /* a sheaf of arrows in a barrel and a rack of spears by the wall */
    wC_apStone(c,K,false);wC_apDoor(c,K,false);wC_cresset(c,-19,-27,1,K);wC_cresset(c,11,-27,-1,K);
    /* the king's banners hanging under the hoarding */
    sx5_kBanner(c,-19.6,-61,8.6,20,0,0,0,0);sx5_kBanner(c,11.6,-61,8.6,20,0,1.7,0,0);
    wC_apProps(c,K);wC_apHoardBack(c,K)});
  /* fire in the cressets */
  for(const q of[[-19,-31],[11,-31]]){glow(c,q[0],q[1]-4,15,'255,160,70',.42+.08*Math.sin(t*9+q[0]));sx5_fire(c,[[q[0]-1.4,q[1],7.4,2.4,q[0]],[q[0]+1.6,q[1],6,2,q[0]+2]],t,1,0,.3)}
  wC_apArchers(c,st,K);
  tw_still(c,'wC_ap2',c=>{c.lineJoin='round';c.lineCap='round';wC_apHoardFront(c,K);wC_apRoof(c,K)});
  wC_pennant(c,4,-176,t,52,10,K);
  c.restore()}
TOWER_ART.archpost=function(c,l,st){wC_archpost(c,st||{})};DTOWER_ART.archpost=TOWER_ART.archpost;

/* the ruin: burnt out; the stone storey scorched and broken, the hoarding and roof fallen in charred beams.
   Live: a wisp of smoke, an ember, a crow on a beam stub */
const wC_APR={front:[-26,-70,-21,-75,-16,-72,-11,-77,-6,-67,0,-62,5,-68,10,-73,14,-79,18,-82],side:[18,-82,22.2,-86,25,-82,28,-85.4,32,-87],
  back:[32,-87,26,-92,20,-89,12,-94,5,-88,-3,-92,-12,-86],left:[-12,-86,-17,-80,-21,-82,-26,-70]};
/* slates, stones and ash scattered on the ground */
function wC_debris(c,K,L){c.beginPath();for(const q of L){const x=q[0],y=q[1],a=q[2];c.moveTo(x+Math.cos(a)*3.4,y+Math.sin(a)*1.6);c.lineTo(x+Math.cos(a+1.9)*2.6,y+Math.sin(a+1.9)*1.4);c.lineTo(x+Math.cos(a+3.3)*3.6,y+Math.sin(a+3.3)*1.7);c.lineTo(x+Math.cos(a+4.6)*2.4,y+Math.sin(a+4.6)*1.2);c.closePath()}fs(c,K.slate,OUT,1);
  c.beginPath();for(const q of L){c.moveTo(q[0]-2,q[1]-.6);c.lineTo(q[0]+1.6,q[1]-1)}wC_s(c,K.slateL,.7)}
function wC_apRuin(c,st){const K=wC_K,t=st.t||0,R=wC_APR;c.save();c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wC_apR',[-72,-118,96,34],c=>{c.lineJoin='round';c.lineCap='round';wC_apGround(c,K);
    /* ash spread round the foot */
    c.fillStyle='rgba(60,54,50,.32)';c.beginPath();c.ellipse(-8,3,40,9,0,0,TAU);c.fill();
    const pts=L=>{for(let i=0;i<L.length;i+=2)i?c.lineTo(L[i],L[i+1]):c.moveTo(L[i],L[i+1])};
    /* the inside over the broken crown: the far walls' inner faces, sooted, and the dark below */
    c.beginPath();pts(R.left.slice().concat(R.front.slice(2),R.side.slice(2),R.back.slice(2)));c.closePath();wC_f(c,'#2a221e');
    c.beginPath();pts(R.back);for(let i=R.back.length-2;i>=0;i-=2)c.lineTo(R.back[i],R.back[i+1]+11);c.closePath();wC_f(c,'#6a5e52');
    c.beginPath();pts(R.left);c.lineTo(-26,-60);c.lineTo(-12,-74);c.closePath();wC_f(c,'#7a6e60');
    c.save();c.beginPath();pts(R.back);for(let i=R.back.length-2;i>=0;i-=2)c.lineTo(R.back[i],R.back[i+1]+11);c.closePath();c.clip();
    c.beginPath();for(let x=-12;x<34;x+=6){c.moveTo(x,-80);c.lineTo(x,-96)}for(const y of[-84,-89]){c.moveTo(-12,y);c.lineTo(34,y)}wC_s(c,'rgba(40,30,24,.4)',.9);c.restore();
    wC_soot(c,10,-78,40,16,.75);
    /* charred floor beams of the hoarding still in their sockets in the far wall, burnt off */
    wC_charBeam(c,-2,-86,-10,-101,3.6,3);wC_charBeam(c,14,-90,22,-106,3.2,7);wC_charBeam(c,24,-88,40,-97,3,11);
    /* the stone storey, cut ragged at the top */
    c.save();c.beginPath();c.moveTo(-40,12);for(let i=0;i<R.front.length;i+=2)c.lineTo(R.front[i],R.front[i+1]);for(let i=2;i<R.side.length;i+=2)c.lineTo(R.side[i],R.side[i+1]);c.lineTo(32,-40);c.lineTo(40,12);c.closePath();c.clip();
    wC_apStone(c,K,true);
    /* soot over the face: above the door, the slit, the arms and from the crown down */
    wC_scorch(c,-4,-20,26,44,.72);wC_scorch(c,-4,-46,14,26,.6);wC_scorch(c,25,-40,8,30,.5);
    /* the crown burnt black where the hoarding burned against it, ragged at its lower edge */
    c.beginPath();c.moveTo(-28,-50);for(let x=-28;x<=34;x+=4){const yy=x<18?-58-wC_h(x)*6:-58-(x-18)*.5-wC_h(x)*6;c.lineTo(x,yy+(x%8?3:0))}c.lineTo(34,-100);c.lineTo(-28,-100);c.closePath();
    {const g=c.createLinearGradient(0,-90,0,-56);g.addColorStop(0,'rgba(26,20,18,.62)');g.addColorStop(1,'rgba(26,20,18,.12)');c.fillStyle=g;c.fill()}
    c.restore();
    /* the broken crown: the wall's top lit where it broke, the outline */
    c.beginPath();pts(R.front);for(let i=2;i<R.side.length;i+=2)c.lineTo(R.side[i],R.side[i+1]);wC_s(c,OUT,3.6);wC_s(c,'#b8ae98',1.6);
    c.beginPath();pts(R.left);wC_s(c,OUT,2.4);wC_s(c,'#9a8e7c',1);c.beginPath();pts(R.back);wC_s(c,OUT,2.4);wC_s(c,'#8e8270',1);
    c.beginPath();c.moveTo(-26,-70);c.lineTo(-26,-7);c.moveTo(32,-87);c.lineTo(32,-14);wC_s(c,OUT,2.2);
    /* cracks down from the breaks */
    c.beginPath();c.moveTo(0,-62);c.lineTo(-2,-56);c.lineTo(1,-50);c.moveTo(-11,-77);c.lineTo(-13,-70);c.lineTo(-11,-64);c.moveTo(25,-82);c.lineTo(24,-74);c.lineTo(26,-68);wC_s(c,'#2a1e18',1.2);
    wC_apDoor(c,K,true);
    /* the left banner torn and burnt on its rod; the right one's rod hanging by a cord */
    sx5_kBanner(c,-19.6,-61,8.6,17,0,0,1,0);c.beginPath();c.moveTo(-24.4,-49);c.lineTo(-22,-46.4);c.lineTo(-19.6,-49.6);c.lineTo(-17,-45.6);c.lineTo(-14.6,-48.6);c.lineTo(-14.6,-52);c.lineTo(-24.4,-52);c.closePath();wC_f(c,'rgba(20,14,12,.55)');
    /* what is left of the hoarding's braces: charred stubs in their sockets under the crown */
    for(const x of[-23,3,15]){c.beginPath();c.rect(x-2,-67,4,4);fs(c,'#140c0a',OUT,1);wC_charBeam(c,x,-65,x-2.6,-57+(x===3?3:0),2.6,x)}
    /* a cresset still on the wall (cold), the other fallen on the ground on its side */
    {const x=-19,y=-27,L=[x-4,y+9,x,y+4,x,y+4,x-4,y+1];rl_lines(c,L,OUT,2.8);rl_lines(c,L,K.iron,1.3);c.beginPath();c.moveTo(x-4.4,y-4);c.lineTo(x+4.4,y-4);c.lineTo(x+2.6,y+3);c.lineTo(x-2.6,y+3);c.closePath();fs(c,K.iron,OUT,1.3);ell(c,x,y-4,4.4,1.3);fs(c,'#2a2420',OUT,.9)}
    {const L=[11,-18,11,-23,11,-23,15,-25];rl_lines(c,L,OUT,2.8);rl_lines(c,L,K.iron,1.3)}
    c.save();c.translate(24,5);c.rotate(1.9);c.beginPath();c.moveTo(-4.4,-4);c.lineTo(4.4,-4);c.lineTo(2.6,3);c.lineTo(-2.6,3);c.closePath();fs(c,K.iron,OUT,1.2);rl_lines(c,[-2.6,-3.6,-1.4,2.6,0,-3.6,0,2.8,2.6,-3.6,1.4,2.6],K.ironL,.6);c.restore();
    /* a long beam of the hoarding fallen against the wall, and the heap of charred timber, slates and stones at the foot */
    wC_charBeam(c,-46,6,-24,-58,4.4,21);
    sx5_lumps(c,[[-42,4,6],[-31,7,5],[30,6,5],[38,2,4],[-6,10,3.4]],K.st3,1.6,40);sx5_lumps(c,[[-43,2.6,3],[29,4.4,2.6]],K.st2,0,44);
    c.beginPath();c.ellipse(-36,4,15,4.6,0,0,TAU);fs(c,K.ash,'rgba(40,34,30,.6)',1);
    wC_charBeam(c,-52,6,-22,1,4,31);wC_charBeam(c,-44,-1,-28,9,3.6,35);wC_charBeam(c,-38,8,-49,-6,3,39);wC_charBeam(c,24,10,48,2,3.4,43);
    /* the roof's tip fallen on its side by the wall: blue slates charred at the break, the gold finial, the pennant's rag */
    {const B0=[30,-17],B1=[38,9],B2=[25,1],A=[68,-3];
      poly(c,[B0[0],B0[1],A[0],A[1],B1[0],B1[1],36,3,33,-3,35,-9]);fs(c,K.slate,OUT,2);
      poly(c,[B1[0],B1[1],A[0],A[1],B2[0]+4,B2[1]+10,30,8]);fs(c,K.slateD,OUT,2);
      c.save();poly(c,[B0[0],B0[1],A[0],A[1],B1[0],B1[1],36,3,33,-3,35,-9]);c.clip();
      c.beginPath();for(let k=1;k<6;k++){const u=k/6;c.moveTo(lerp(B0[0],A[0],u),lerp(B0[1],A[1],u));c.lineTo(lerp(B1[0],A[0],u),lerp(B1[1],A[1],u))}wC_s(c,'rgba(15,25,60,.5)',1);
      c.beginPath();for(let k=0;k<5;k++){const u=k/5+.1,p0=[lerp(B0[0],B1[0],u),lerp(B0[1],B1[1],u)];c.moveTo(p0[0],p0[1]);c.lineTo(lerp(p0[0],A[0],.25),lerp(p0[1],A[1],.25))}wC_s(c,'rgba(15,25,60,.35)',.8);
      {const g=c.createLinearGradient(30,0,48,0);g.addColorStop(0,'rgba(20,14,12,.85)');g.addColorStop(1,'rgba(20,14,12,0)');c.fillStyle=g;c.fillRect(25,-20,26,32)}
      c.beginPath();c.moveTo(B0[0]+4,B0[1]+2);c.lineTo(A[0]-6,A[1]-1);wC_s(c,'rgba(200,220,255,.35)',1);c.restore();
      c.beginPath();c.moveTo(B0[0],B0[1]);c.lineTo(A[0],A[1]);c.lineTo(B1[0],B1[1]);wC_s(c,OUT,2);
      sx5_blobs(c,[[44,-10.4,1.5,1.1],[51,-7.6,1.5,1.1],[58,-5.4,1.4,1]],K.slateL,1.5);
      rl_beams(c,[A[0]-1,A[1],A[0]+9,A[1]+4,A[0]+9,A[1]+4,A[0]+14,A[1]+11],1.4,'#6b4526');ell(c,A[0]+.6,A[1]+.2,2.6,2);fs(c,K.gold,OUT,1.1);
      c.beginPath();c.moveTo(A[0]+14,A[1]+11);c.lineTo(A[0]+20,A[1]+13);c.lineTo(A[0]+17,A[1]+15.6);c.lineTo(A[0]+22,A[1]+18);c.lineTo(A[0]+13,A[1]+17);c.closePath();fs(c,K.gold,OUT,1);
      c.beginPath();c.moveTo(A[0]+13.4,A[1]+14.4);c.lineTo(A[0]+19,A[1]+15.4);c.lineTo(A[0]+13,A[1]+17);c.closePath();wC_f(c,K.blue)}
    wC_debris(c,K,[[-26,10,.3],[-14,12,1.2],[34,9,2.2],[44,7,.8],[-48,10,1.6],[16,13,2.8],[-56,4,.4]]);
    /* the broken bow and spilled arrows */
    c.beginPath();c.moveTo(4,13);c.quadraticCurveTo(10,9,15,11.6);c.moveTo(16.4,10.4);c.quadraticCurveTo(21,7,25,9.4);wC_s(c,OUT,3.4);wC_s(c,K.bow,1.8);
    c.beginPath();c.moveTo(4,13);c.quadraticCurveTo(14,15,25,9.4);wC_s(c,'rgba(250,244,228,.7)',.6);
    {const A=[[-16,14,.15],[-10,15.6,-.2],[38,12,.6]];for(const a of A){c.save();c.translate(a[0],a[1]);c.rotate(a[2]);c.beginPath();c.moveTo(-8,0);c.lineTo(8,0);wC_s(c,OUT,2.2);wC_s(c,K.shaft,1);
      poly(c,[8,-1.4,11,0,8,1.4]);fs(c,K.steelL,OUT,.6);poly(c,[-8,0,-6,-1.6,-3.6,-1.6,-5.4,0,-3.6,1.6,-6,1.6]);wC_f(c,K.fl2);c.restore()}}
    /* weeds already in the cracks of the plinth */
    sx5_blobs(c,[[-27,-1,2.6,1.6],[19,-1.4,2.2,1.4],[33,-8,2,1.2]],'#6f8a3a',1.4)});
  /* live: smoke from the heap, an ember breathing in it, a crow on the beam stub turning its head */
  wC_wisp(c,-36,0,t,4,1,'190,184,176',.24);
  {const e=.5+.5*Math.sin(t*1.7);glow(c,-33,2,6+e*3,K.ember,.35+.3*e);sx5_dots(c,[[-33,2.4,1.2,.7]],'rgba(255,170,80,'+(.5+.5*e).toFixed(2)+')')}
  {const ph=t%7,dip=ph>5.2&&ph<5.9?Math.sin((ph-5.2)/.7*Math.PI):0,look=Math.sin(t*.9)>-.2?1:-1;wC_crow(c,-9.4,-100.4,1,look,dip,K)}
  c.restore()}
RUIN_ART.archpost=function(c,st){wC_apRuin(c,st||{})};

/* =====================================================================================================
   2. The sellswords' hall (sellhall), The Burning Market: the Free Company's guildhall seen gable-on. Stone ground floor: front x -44..22,
      44 high, the long side going back by (28,-12); a jettied timber upper floor and gable (apex (-11,-128)) under a red roof. The weapon rack
      has one empty peg per man hired (st.q.n 0..6); st.fire swings the door open for about a second. Anchor: WK_ANCHOR.sellhall.door = the doorstep.
   ===================================================================================================== */
const wC_HK=Object.assign({},wC_K,{pl:'#efe4cc',plD:'#c3b494',bm:'#4e3220',bmD:'#33200f',bmL:'#83593a',tile:'#a8392a',tileD:'#6c1d14',tileL:'#d6644a',ridge:'#7a2418',
  brick:'#a8553e',brickD:'#7a3a2a',brickL:'#cf7a5a',win:'#ffd27a',winD:'#c8902e',winL:'#fff3c8',blk:'#25202a',blkL:'#4a4252',paper:'#efe6cf',paperD:'#c9bd9f',
  barrel:'#a0703c',barrelD:'#6e4a24',hoop:'#3e3a44'});
const wC_SH={x0:-44,x1:22,gy:-44,ux0:-47,ux1:25,uy:-84,gx0:-49,gx1:27,gb:-86,A:[-11,-128],S:[28,-12]};
WK_ANCHOR.sellhall={door:[-11,2]};
/* the company's coin: a gold coin stamped with five pellets, at (x,y), radius r */
function wC_coin(c,x,y,r,K){ell(c,x,y,r,r);fs(c,K.gold,OUT,Math.max(.8,r*.18));c.beginPath();c.arc(x,y,r*.72,0,TAU);wC_s(c,K.gold2,Math.max(.6,r*.1));
  sx5_dots(c,[[x,y,r*.16],[x-r*.36,y-r*.3,r*.13],[x+r*.36,y-r*.3,r*.13],[x-r*.36,y+r*.3,r*.13],[x+r*.36,y+r*.3,r*.13]],K.gold2);c.beginPath();c.arc(x,y,r*.84,Math.PI*1.1,Math.PI*1.5);wC_s(c,K.goldL,Math.max(.6,r*.12))}
/* crossed two-handed swords over a centre (x,y), s = half length */
function wC_xSwords(c,x,y,s,K){for(const g of[-1,1]){c.save();c.translate(x,y);c.rotate(g*.72);
  poly(c,[-1.1*s/10,-s,0,-s-1.6*s/10,1.1*s/10,-s,1.2*s/10,s*.45,-1.2*s/10,s*.45]);fs(c,K.steel,OUT,Math.max(.7,s*.09));
  c.beginPath();c.moveTo(-3.6*s/10,s*.45);c.lineTo(3.6*s/10,s*.45);wC_s(c,OUT,s*.22);wC_s(c,K.gold,s*.11);
  c.beginPath();c.moveTo(0,s*.47);c.lineTo(0,s*.8);wC_s(c,OUT,s*.2);wC_s(c,'#5a3420',s*.1);ell(c,0,s*.86,s*.09,s*.09);fs(c,K.gold,OUT,s*.05);c.restore()}}
/* a red roof slope: the parallelogram from P (ridge end) to E (eave) along u, back along V by v0..v1: tiles in rows, the eave's shadow; returns the slope's point function */
function wC_tiles(c,P,E,V,v0,v1,n,m,K){const Sx=(u,v)=>[lerp(P[0],E[0],u)+V[0]*v,lerp(P[1],E[1],u)+V[1]*v];
  {const a=Sx(0,v0),b=Sx(0,v1),d=Sx(1,v1),e=Sx(1,v0);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,K.tile,OUT,1.8)}
  const sc=[],alt=[],hl=[];for(let i=1;i<=n;i++){const u=i/n;if(i%2){const a=Sx(u-1/n,v0),b=Sx(u-1/n,v1),d=Sx(u,v1),e=Sx(u,v0);alt.push([a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]])}
    for(let j=0;j<m;j++){const va=v0+(j+(i%2)*.5)/m*(v1-v0),vb=Math.min(v1,va+(v1-v0)/m),p0=Sx(u,va),p1=Sx(u-.4/n,(va+vb)/2),p2=Sx(u,vb);sc.push(p0[0],p0[1],p1[0],p1[1],p1[0],p1[1],p2[0],p2[1])}
    if(i%3!==1){const v=v0+(.1+((i*5)%7)*.12)*(v1-v0),h0=Sx(u-.5/n,v),h1=Sx(u-.5/n,v+.08);hl.push(h0[0],h0[1],h1[0],h1[1])}}
  rl_polys(c,alt,'rgba(60,10,5,.14)');rl_lines(c,sc,K.tileD,1);rl_lines(c,hl,K.tileL,1.2);
  {const e0=Sx(1,v0),e1=Sx(1,v1);poly(c,[e0[0],e0[1],e1[0],e1[1],e1[0],e1[1]+2.6,e0[0],e0[1]+2.6]);wC_f(c,K.tileD)}return Sx}
/* a leaded window x0..x1, y0 (sill) .. y1 (head): lit glass in diamonds, a mullion */
function wC_window(c,x0,x1,y0,y1,K,dark){c.beginPath();c.rect(x0,y1,x1-x0,y0-y1);fs(c,dark?'#2a2026':K.win,OUT,1.4);
  if(!dark){c.beginPath();c.rect(x0,y1,x1-x0,(y0-y1)*.4);wC_f(c,K.winL);
    c.save();c.beginPath();c.rect(x0,y1,x1-x0,y0-y1);c.clip();c.beginPath();for(let d=-20;d<30;d+=3.2){c.moveTo(x0+d,y1);c.lineTo(x0+d+(y0-y1),y0);c.moveTo(x1-d,y1);c.lineTo(x1-d-(y0-y1),y0)}wC_s(c,K.winD,.6);c.restore()}
  c.beginPath();c.moveTo((x0+x1)/2,y1);c.lineTo((x0+x1)/2,y0);wC_s(c,OUT,2.6);wC_s(c,K.bm,1.4)}
/* nailed planks across from (x0,y0) to (x1,y1) */
function wC_planks(c,L){for(const p of L){c.save();const a=Math.atan2(p[3]-p[1],p[2]-p[0]),l=Math.hypot(p[2]-p[0],p[3]-p[1]),w=p[4]||3.6;c.translate(p[0],p[1]);c.rotate(a);rr(c,0,-w/2,l,w,.5);fs(c,'#b48a58',OUT,1.1);
  c.beginPath();c.moveTo(1,-w*.15);c.lineTo(l-1,-w*.15);wC_s(c,'rgba(90,60,30,.45)',.6);sx5_dots(c,[[1.7,0,.55],[l-1.7,0,.55]],'#3a3440');c.restore()}}
/* the hall's lower part: the ground, the side walls (stone below, the jettied upper floor in shade), the front's stone, the door's arch, the window */
function wC_shLower(c,K,ruin){const H=wC_SH,S=H.S;
  /* the ground: cobbles, the shadow of the hall */
  c.fillStyle='rgba(30,24,20,.22)';c.beginPath();c.moveTo(-60,4);c.lineTo(40,6);c.lineTo(70,-8);c.lineTo(52,-16);c.lineTo(-40,-10);c.closePath();c.fill();
  {const P=[];for(let i=0;i<34;i++){const x=-70+wC_h(i*5.1)*150,y=-4+wC_h(i*3.3)*14;P.push([x,y,2+wC_h(i)*1.3,1.1+wC_h(i*2)*.5])}c.beginPath();for(const s of P){c.moveTo(s[0]+s[2],s[1]);c.ellipse(s[0],s[1],s[2],s[3],0,0,TAU)}fs(c,K.cob,'rgba(70,60,48,.55)',.9)}
  wC_wall(c,[H.x1,0],S,[0,H.gy],7,3,23,false,K);
  {const o=[H.ux1,H.gy-2],V=[0,H.uy-H.gy+2];c.beginPath();wC_quad(c,o,S,V,0,0,1,1);fs(c,K.plD,OUT,1.5);
    for(const w of[[.1,.3],[.56,.76]]){const a=wC_P(o,S,V,w[0],.32),b=wC_P(o,S,V,w[1],.32),d=wC_P(o,S,V,w[1],.75),e=wC_P(o,S,V,w[0],.75);poly(c,[a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]]);fs(c,ruin?'#1e161a':K.win,OUT,1.2);
      if(!ruin){const m0=wC_P(o,S,V,(w[0]+w[1])/2,.32),m1=wC_P(o,S,V,(w[0]+w[1])/2,.75);rl_lines(c,[m0[0],m0[1],m1[0],m1[1]],K.bm,1.2);const g0=wC_P(o,S,V,w[0],.6),g1=wC_P(o,S,V,w[1],.6);rl_lines(c,[g0[0],g0[1],g1[0],g1[1]],K.winD,.7)}
      else{const p0=wC_P(o,S,V,w[0]-.03,.4),p1=wC_P(o,S,V,w[1]+.03,.68),p2=wC_P(o,S,V,w[0]-.03,.66),p3=wC_P(o,S,V,w[1]+.03,.38);wC_planks(c,[[p0[0],p0[1],p1[0],p1[1],3],[p2[0],p2[1],p3[0],p3[1],3]])}}
    const L=[];for(const u of[.02,.43,.98]){const a=wC_P(o,S,V,u,0),b=wC_P(o,S,V,u,1);L.push(a[0],a[1],b[0],b[1])}for(const v of[.3,.78]){const a=wC_P(o,S,V,0,v),b=wC_P(o,S,V,1,v);L.push(a[0],a[1],b[0],b[1])}
    {const a=wC_P(o,S,V,.02,0),b=wC_P(o,S,V,.1,.3),d=wC_P(o,S,V,.98,0),e=wC_P(o,S,V,.9,.3),f=wC_P(o,S,V,.43,.8),g=wC_P(o,S,V,.5,1);L.push(a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1],f[0],f[1],g[0],g[1])}
    rl_beams(c,L,1.6,K.bmD);
    const j0=[H.x1+1.5,H.gy-1],j1=[j0[0]+S[0],j0[1]+S[1]];rl_beams(c,[j0[0],j0[1],j1[0],j1[1]],2.4,K.bmD);
    if(ruin){const p=wC_P(o,S,V,.66,.9);wC_scorch(c,p[0],p[1]+14,18,22,.5)}}
  /* a small barred window in the side's stone */
  {const p=wC_P([H.x1,0],S,[0,1],.55,-24);poly(c,[p[0]-4,p[1]+4.4,p[0]+4,p[1]+.9,p[0]+4,p[1]-6.6,p[0]-4,p[1]-3.1]);fs(c,ruin?'#140e10':'#5a3a1a',OUT,1.2);if(!ruin){poly(c,[p[0]-3.2,p[1]+3.4,p[0]+3.2,p[1]+.6,p[0]+3.2,p[1]-2,p[0]-3.2,p[1]+.8]);wC_f(c,'rgba(255,200,110,.6)')}
    rl_lines(c,[p[0]-1.4,p[1]+3.6,p[0]-1.4,p[1]-4,p[0]+1.4,p[1]+2.4,p[0]+1.4,p[1]-5.2],K.iron,1)}
  wC_wall(c,[H.x0,0],[H.x1-H.x0,0],[0,H.gy],7,7,29,true,K);
  wC_quoins(c,H.x0,0,H.gy,7,6,-1,K);wC_quoins(c,H.x1,0,H.gy,7,5,1,K);
  c.beginPath();c.moveTo(H.x0,0);c.lineTo(H.x0,H.gy);c.moveTo(H.x1+S[0],S[1]);c.lineTo(H.x1+S[0],H.gy+S[1]);wC_s(c,OUT,2.2);c.beginPath();c.moveTo(H.x1,0);c.lineTo(H.x1,H.gy);wC_s(c,'rgba(40,30,20,.45)',1.2);
  /* the door's arch: voussoirs and a keystone stamped with the coin, the jambs, the step */
  const dx0=-20,dx1=-2,dsp=-28,dr=9,dcx=-11;
  for(let i=0;i<7;i++){const a0=Math.PI+i*Math.PI/7,a1=a0+Math.PI/7,R0=dr,R1=dr+(i===3?7:5.4);c.beginPath();c.moveTo(dcx+Math.cos(a0)*R0,dsp+Math.sin(a0)*R0);c.lineTo(dcx+Math.cos(a0)*R1,dsp+Math.sin(a0)*R1);c.lineTo(dcx+Math.cos(a1)*R1,dsp+Math.sin(a1)*R1);c.lineTo(dcx+Math.cos(a1)*R0,dsp+Math.sin(a1)*R0);c.closePath();fs(c,i===3?K.st2:i%2?K.st3:K.st,OUT,1.2)}
  wC_coin(c,dcx,dsp-dr-3.4,2.4,K);
  for(const s of[-1,1])for(let k=0;k<4;k++){const y=-k*7,w=k%2?3.4:5;c.beginPath();c.rect(s<0?dx0-w:dx1,y-7,w,7);fs(c,k%2?K.st3:K.st2,OUT,1.1)}
  poly(c,[dx0-7,3,dx1+7,3,dx1+5,-.5,dx0-5,-.5]);fs(c,K.st2,OUT,1.2);
  /* the window right of the door: shutters open, iron bars, the light inside; a bench under it */
  {const x0=4,x1=17,y0=-15,y1=-32;c.beginPath();c.rect(x0-1.5,y1-2,x1-x0+3,2.4);c.rect(x0-2,y0,x1-x0+4,2.4);fs(c,K.st2,OUT,1.1);
    if(ruin){c.beginPath();c.rect(x0,y1,x1-x0,y0-y1);fs(c,'#140e10',OUT,1.3);wC_scorch(c,(x0+x1)/2,y1+2,20,24,.6);wC_planks(c,[[x0-3,y1+3,x1+3,y0-3],[x0-3,y0-4,x1+3,y1+4],[x0-4,(y0+y1)/2,x1+4,(y0+y1)/2-1]])}
    else{c.beginPath();c.rect(x0,y1,x1-x0,y0-y1);fs(c,'#ffce6e',OUT,1.3);c.beginPath();c.rect(x0,y1,x1-x0,6);wC_f(c,K.winL);rl_lines(c,[x0+3.3,y1,x0+3.3,y0,x0+6.5,y1,x0+6.5,y0,x0+9.8,y1,x0+9.8,y0],K.iron,1.1);
      poly(c,[x0-1,y1,x0-6,y1+2,x0-6,y0+2,x0-1,y0]);fs(c,'#6b8a3a',OUT,1.1);poly(c,[x1+1,y1,x1+5,y1+1.6,x1+5,y0+1.6,x1+1,y0]);fs(c,'#56722e',OUT,1.1);rl_lines(c,[x0-3.5,y1+3,x0-3.5,y0-1],'rgba(0,0,0,.25)',.9)}}
  if(!ruin){rr(c,2,-9,18,2.6,1);fs(c,K.wd,OUT,1.1);rl_beams(c,[4,-6.6,4,-1,18,-6.6,18,-1],1.4,K.wd2)}
  if(ruin){wC_scorch(c,-11,-26,30,22,.62);wC_scorch(c,-34,-2,18,30,.4);wC_scorch(c,18,-4,12,26,.38);{const p=wC_P([H.x1,0],S,[0,1],.4,0);wC_scorch(c,p[0],p[1]-2,16,30,.45)}}}
/* the door: two oak leaves that swing in (op 0..1), the light from inside; boarded = nailed shut with crossed planks */
function wC_shDoor(c,K,op,boarded){const dx0=-20,dx1=-2,dsp=-28,dr=9,dcx=-11,arch=()=>{c.beginPath();c.moveTo(dx0,0);c.lineTo(dx0,dsp);c.arc(dcx,dsp,dr,Math.PI,0);c.lineTo(dx1,0);c.closePath()};
  arch();wC_f(c,'#1a120e');
  if(op>0){arch();const g=c.createLinearGradient(0,-36,0,0);g.addColorStop(0,'rgba(255,200,110,'+(.35*op).toFixed(2)+')');g.addColorStop(1,'rgba(255,220,150,'+(.75*op).toFixed(2)+')');c.fillStyle=g;c.fill();
    c.beginPath();c.moveTo(dx0+3,0);c.lineTo(dcx-2,-20);c.lineTo(dcx+2,-20);c.lineTo(dx1-3,0);c.closePath();wC_f(c,'rgba(255,230,170,'+(.35*op).toFixed(2)+')')}
  c.save();arch();c.clip();const w=9*(1-op*.8);
  for(const s of[-1,1]){const hx=s<0?dx0:dx1,x0=s<0?hx:hx-w;c.beginPath();c.rect(x0,dsp-dr-1,w,-dsp+dr+1);fs(c,boarded?'#5a3a24':'#7a4a24',OUT,1.2);
    const L=[];for(let k=1;k<3;k++){const x=x0+w*k/3;L.push(x,0,x,dsp-dr)}rl_lines(c,L,'#4e2e16',1);
    rl_lines(c,[x0,-9,x0+w,-9,x0,-25,x0+w,-25],OUT,2.6);rl_lines(c,[x0,-9,x0+w,-9,x0,-25,x0+w,-25],K.iron,1.3);
    if(op<.3)sx5_dots(c,[[hx-s*(w-2),-17,1]],K.gold)}
  c.restore();
  if(boarded)wC_planks(c,[[dx0-3,-4,dx1+3,-30,4],[dx0-3,-30,dx1+3,-6,4],[dx0-4,-17,dx1+4,-16,4]])}
/* the upper floor and the gable */
function wC_shUpper(c,K,ruin){const H=wC_SH,A=H.A,u0=H.ux0,u1=H.ux1,gy=H.gy,uy=H.uy;
  /* the jetty: its beam, the joists' ends */
  rl_beams(c,[u0-1.6,gy-1,u1+1.6,gy-1],2.6,K.bm,K.bmL);{const B=[];for(let x=-44;x<24;x+=6.6)B.push([x,gy+.6,x+2,gy+.6,x+2,gy+2.4,x,gy+2.4]);rl_polys(c,B,K.bmD,OUT,.8)}
  /* plaster, close studding, crossed braces under the windows, two leaded windows with flower boxes */
  poly(c,[u0,gy-2,u1,gy-2,u1,uy,u0,uy]);fs(c,K.pl,OUT,1.5);
  poly(c,[u1-6,gy-2,u1,gy-2,u1,uy,u1-6,uy]);wC_f(c,'rgba(90,70,40,.12)');
  if(ruin){/* plaster fallen off the laths in patches, soot over the windows */for(const q of[[-31,-49,5,3.4],[12,-80,6,3],[-44,-80,3,2.6],[21,-50,3,4]]){c.save();c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=1+.35*(i%2?1:-1)*wC_h(i+q[0]);c.lineTo(q[0]+Math.cos(a)*q[2]*r,q[1]+Math.sin(a)*q[3]*r)}c.closePath();fs(c,'#8a6a48','#6a5038',1);c.clip();c.beginPath();for(let d=-12;d<12;d+=1.8){c.moveTo(q[0]+d-4,q[1]-6);c.lineTo(q[0]+d+4,q[1]+6)}wC_s(c,'#5a4028',.7);c.restore()}
    wC_scorch(c,-32,-56,26,34,.7);wC_scorch(c,10,-56,26,34,.7)}
  {const L=[u0+1,gy-2,u0+1,uy,u1-1,gy-2,u1-1,uy,-40,gy-2,-40,uy,-24,gy-2,-24,uy,2,gy-2,2,uy,18,gy-2,18,uy,-17.5,gy-2,-17.5,uy,-4.5,gy-2,-4.5,uy,
      u0,-56,u1,-56,u0,-75,u1,-75,
      u0+1,gy-3,-40,-56,-40,gy-3,u0+1,-56,18,gy-3,u1-1,-56,u1-1,gy-3,18,-56,
      -24,gy-3,-40,-56,-40,gy-3,-24,-56,18,gy-3,2,-56,2,gy-3,18,-56,-17.5,-75,-11,-84,-4.5,-75,-11,-84,
      u0+1,-75,-40,uy+1,u1-1,-75,18,uy+1];rl_beams(c,L,1.7,K.bm,K.bmL)}
  for(const w of[[-38,-26],[4,16]]){wC_window(c,w[0],w[1],-58,-73,K,ruin);
    if(!ruin){rr(c,w[0]-1.6,-58,w[1]-w[0]+3.2,3.4,.8);fs(c,'#7a4a24',OUT,1.1);sx5_blobs(c,[[w[0]+1.6,-59,2,1.6],[w[0]+5,-59.6,2.2,1.7],[w[1]-5,-59.4,2.2,1.6],[w[1]-1.6,-59,2,1.5]],'#4f8a3c',1.4);
      sx5_dots(c,[[w[0]+1.4,-60,.9],[w[0]+5.4,-60.8,1],[w[1]-4.6,-60.4,.9],[w[1]-1.4,-59.8,.8]],'#d1483b');sx5_dots(c,[[w[0]+3.4,-59.4,.7],[w[1]-3,-59.8,.7]],'#f2c94c')}
    else{/* smashed and boarded */c.beginPath();c.moveTo(w[0],-73);c.lineTo(w[0]+3,-69);c.lineTo(w[0]+1,-66);c.lineTo(w[0]+5,-63);c.lineTo(w[0],-60);c.closePath();c.moveTo(w[1],-73);c.lineTo(w[1]-4,-70);c.lineTo(w[1]-2,-67);c.lineTo(w[1],-64);c.closePath();wC_f(c,'rgba(200,220,230,.55)');
      wC_planks(c,[[w[0]-2,-71,w[1]+2,-63],[w[0]-2,-62,w[1]+2,-70]])}}
  /* the gable's jetty beam, the gable: plaster, its timbers, a round window lit */
  rl_beams(c,[H.gx0-1,H.gb+1,H.gx1+1,H.gb+1],2.6,K.bm,K.bmL);
  poly(c,[H.gx0,H.gb,H.gx1,H.gb,A[0],A[1]]);fs(c,K.pl,OUT,1.5);poly(c,[A[0],A[1],H.gx1,H.gb,H.gx1-6,H.gb,A[0]+1.4,A[1]+6]);wC_f(c,'rgba(90,70,40,.13)');
  if(ruin)wC_scorch(c,-11,-86.5,30,34,.5);
  {const L=[H.gx0+5,H.gb,A[0]-3,A[1]+5,H.gx1-5,H.gb,A[0]+3,A[1]+5,-36,-104,14,-104,A[0],-104,A[0],A[1]+3,-30,H.gb,-21,-104,8,H.gb,-1,-104,-24,-104,-11,-118,2,-104,-11,-118];rl_beams(c,L,1.7,K.bm,K.bmL)}
  /* the company's arms carved in the gable: a black roundel, a gold rim, the coin under crossed swords (cracked and blackened in the ruin) */
  {const x=A[0],y=-99;c.save();if(ruin){c.translate(x,y);c.rotate(.22);c.translate(-x,-y);/* soot rising from behind it (its foot hidden by the roundel) */wC_scorch(c,x,y+8,9,27,.6)}
    ell(c,x,y,9.4,9.4);fs(c,ruin?'#3a3034':K.blk,OUT,1.8);c.beginPath();c.arc(x,y,8,0,TAU);wC_s(c,ruin?'#7a6a4a':K.gold,1.6);
    sx5_dots(c,[0,1,2,3,4,5,6,7].map(i=>[x+Math.cos(i*Math.PI/4)*8,y+Math.sin(i*Math.PI/4)*8,.8]),ruin?'#5a4a34':K.goldL);
    wC_coin(c,x,y,4.8,ruin?Object.assign({},K,{gold:'#9a8248',gold2:'#6a5a34',goldL:'#b8a070'}):K);wC_xSwords(c,x,y,8.6,ruin?Object.assign({},K,{steel:'#9aa0aa',gold:'#8a7448'}):K);
    if(ruin){c.beginPath();c.moveTo(x-9,y-3);c.lineTo(x-2,y);c.lineTo(x-4,y+5);c.lineTo(x+2,y+9);wC_s(c,'#140e10',1.4);c.beginPath();c.arc(x,y,9.4,0,TAU);wC_f(c,'rgba(20,14,12,.28)')}
    else{c.beginPath();c.arc(x,y,9.4,Math.PI*1.1,Math.PI*1.45);wC_s(c,'rgba(255,255,255,.3)',1.2)}c.restore()}}
/* the roof: the right slope of red tiles (holed to bare rafters in the ruin), the ridge, the chimney, the bargeboards and finial */
function wC_shRoof(c,K,ruin){const H=wC_SH,S=H.S,A=H.A,Pv=[A[0],A[1]-3],ER=[H.gx1+6,H.gb+6];
  const Sx=wC_tiles(c,Pv,ER,S,-.06,1.04,10,9,K);
  if(ruin){for(const hq of[[.34,.4,.22,.24],[.66,.74,.18,.2]]){const pts=[];for(let i=0;i<10;i++){const a=i/10*TAU,r=1+.3*(i%2?1:-1)*wC_h(i*3+hq[0]*7);pts.push(Sx(hq[0]+Math.cos(a)*hq[2]*r,hq[1]+Math.sin(a)*hq[3]*r))}
      c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();fs(c,'#1c1210',OUT,1.6);
      c.save();c.clip();{const g=c.createLinearGradient(0,-130,0,-90);g.addColorStop(0,'#0e0806');g.addColorStop(1,'#2a1a14');c.fillStyle=g;c.fillRect(-20,-150,80,80)}const L=[];for(let k=-3;k<=3;k++){const v=hq[1]+k*.085,a=Sx(0,v),b=Sx(1,v);L.push(a[0],a[1],b[0],b[1])}rl_beams(c,L,1.3,'#3e2a1c');const bt=[];for(const u of[hq[0]-.12,hq[0]+.1]){const a=Sx(u,hq[1]-.3),b=Sx(u,hq[1]+.06);bt.push(a[0],a[1],b[0],b[1])}rl_lines(c,bt,'#2a1a10',1.2);c.restore();
      c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();wC_s(c,OUT,1.6)}
    /* soot licking up the slope from the eave, kept on the tiles */
    {const a=Sx(0,-.06),b=Sx(0,1.04),d=Sx(1,1.04),e=Sx(1,-.06),p=Sx(.9,.55);c.save();poly(c,[a[0],a[1],b[0],b[1],d[0],d[1]+2.6,e[0],e[1]+2.6]);c.clip();wC_scorch(c,p[0],p[1],40,30,.45);c.restore()}}
  {const r=Sx(0,1.04),r0=Sx(0,-.06);c.beginPath();c.moveTo(r0[0],r0[1]);c.lineTo(r[0],r[1]);wC_s(c,OUT,4.8);wC_s(c,K.ridge,2.8);const cp=[];for(let j=0;j<8;j++){if(ruin&&(j===3||j===4))continue;const p=Sx(0,-.06+j/7*1.1);cp.push([p[0],p[1]-.4,1.7,1.2])}sx5_blobs(c,cp,K.ridge,1.2);sx5_dots(c,cp.map(q=>[q[0]-.5,q[1]-.4,.6]),K.tileL)}
  {const p=Sx(.42,.76),x0=p[0]-3,x1=p[0]+4,yb=p[1]+3,top=p[1]-(ruin?8:17),dx=3,dy=-1.3;poly(c,[x1,yb,x1+dx,yb+dy,x1+dx,top+dy,x1,top]);wC_f(c,K.brickD);rr(c,x0,top,x1-x0,yb-top,0);wC_f(c,K.brick);
    c.beginPath();c.moveTo(x0,yb);c.lineTo(x1,yb);c.lineTo(x1+dx,yb+dy);c.lineTo(x1+dx,top+dy);c.lineTo(x1,top);c.lineTo(x0,top);c.closePath();wC_s(c,OUT,1.4);
    const m=[];let r=0;for(let y=yb-2.4;y>top+.6;y-=2.4,r++){m.push(x0+.3,y,x1-.3,y);const q=(r%2)*1.6;m.push(x0+q+1.6,y,x0+q+1.6,y+2.4,x0+q+4.8,y,x0+q+4.8,y+2.4)}rl_lines(c,m,K.brickD,.8);rl_lines(c,[x0+.8,yb-1,x0+.8,top+1],K.brickL,.9);
    if(ruin){poly(c,[x0,top,x0+2,top-2.4,x0+4,top+.6,x1+dx,top+dy-2,x1+dx,top+dy,x1,top]);fs(c,K.brick,OUT,1.2)}
    else{poly(c,[x0-1,top+1.6,x1+1,top+1.6,x1+dx+1,top+dy+1.6,x1+dx+1,top+dy-1.2,x0+dx-1,top+dy-1.2,x0-1,top-1.2]);fs(c,K.brickL,OUT,1.2);poly(c,[x0+.6,top-1,x1-.2,top-1,x1+dx-.8,top+dy-1.2,x0+dx+.6,top+dy-1.2]);wC_f(c,'#1b1214')}}
  const ov=7;if(ruin){rl_beams(c,[lerp(H.gx0-6,A[0],.45),lerp(H.gb+6,A[1]-3,.45),A[0]+ov*.7,A[1]-3-ov*.8,H.gx1+6,H.gb+6,A[0]-ov*.7,A[1]-3-ov*.8],3,K.bm,K.bmL);rl_beams(c,[lerp(H.gx0-6,A[0],.45)-1,lerp(H.gb+6,A[1]-3,.45)+1,H.gx0-12,H.gb-4],3,'#3e2a1c')}
  else rl_beams(c,[H.gx0-6,H.gb+6,A[0]+ov*.7,A[1]-3-ov*.8,H.gx1+6,H.gb+6,A[0]-ov*.7,A[1]-3-ov*.8],3,K.bm,K.bmL);
  rl_ells(c,[[A[0]+ov*.7,A[1]-3-ov*.8,1.8],[A[0]-ov*.7,A[1]-3-ov*.8,1.8]],K.gold,OUT,.8);
  if(!ruin){rl_beams(c,[A[0],A[1]-3,A[0],A[1]-38],1.6,K.bm,K.bmL);ell(c,A[0],A[1]-39,2.2,2.2);fs(c,K.gold,OUT,1)}
  else{rl_beams(c,[A[0],A[1]-3,A[0]+2,A[1]-17],1.6,K.bm);c.beginPath();c.moveTo(A[0]+2,A[1]-17);c.lineTo(A[0]+4.6,A[1]-21);c.lineTo(A[0]+2.6,A[1]-19);c.lineTo(A[0]+3.4,A[1]-23);wC_s(c,OUT,2);wC_s(c,'#c09060',1)}}
/* the company's flag on the pole over the gable: black, a gold border, swallow-tailed, the coin; waving */
function wC_shFlag(c,K,t){const x=wC_SH.A[0]+1,y=wC_SH.A[1]-37,L=24,H=14,n=8,T=[],B=[];for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*4.2-u*4.6)*2.2*u+Math.sin(t*2.1-u*3)*.8*u;T.push([x+u*L,y+w-u*1.4]);B.push([x+u*L,y+H+w-u*2.2])}
  const tail=[(T[n][0]+B[n][0])/2-5,(T[n][1]+B[n][1])/2];
  const path=()=>{c.beginPath();c.moveTo(T[0][0],T[0][1]);for(const p of T)c.lineTo(p[0],p[1]);c.lineTo(tail[0],tail[1]);for(let i=n;i>=0;i--)c.lineTo(B[i][0],B[i][1]);c.closePath()};
  path();fs(c,K.blk,OUT,1.5);c.save();path();c.clip();c.beginPath();c.moveTo(T[0][0],T[0][1]+1.4);for(const p of T)c.lineTo(p[0],p[1]+1.4);c.moveTo(B[0][0],B[0][1]-1.4);for(const p of B)c.lineTo(p[0],p[1]-1.4);wC_s(c,K.gold,1.6);
  c.beginPath();c.moveTo(T[2][0],T[2][1]);c.lineTo(B[2][0],B[2][1]);c.lineTo(B[4][0],B[4][1]);c.lineTo(T[4][0],T[4][1]);c.closePath();wC_f(c,'rgba(255,255,255,.08)');c.restore();
  const m=[(T[3][0]+B[3][0])/2,(T[3][1]+B[3][1])/2];wC_coin(c,m[0],m[1],3.6,K)}
/* the iron bracket for the sign, the banner's pole, a lamp over the door */
function wC_shIron(c,K,ruin){const x=wC_SH.ux0;rl_lines(c,[x,-66,x-15,-66,x-3,-66,x,-60,x-6,-66,x-9,-69],OUT,2.6);rl_lines(c,[x,-66,x-15,-66,x-3,-66,x,-60,x-6,-66,x-9,-69],K.iron,1.2);rl_ells(c,[[x-15,-66,1.1]],K.iron,OUT,.7);
  rl_beams(c,[-11,-76,-11,-80],2,K.bm);rl_lines(c,[-17.6,-77,-4.4,-77],OUT,2.8);rl_lines(c,[-17.6,-77,-4.4,-77],K.bm,1.4);sx5_dots(c,[[-18,-77,1.3],[-4,-77,1.3]],K.gold);
  rl_lines(c,[-1,-40,4,-40,4,-40,4,-37],OUT,2.2);rl_lines(c,[-1,-40,4,-40,4,-40,4,-37],K.iron,1);
  if(!ruin){poly(c,[1.6,-36.4,6.4,-36.4,4,-38]);fs(c,K.iron,OUT,.9);rr(c,2,-36.4,4,5.4,1);fs(c,K.iron,OUT,1)}}
/* the company's sign swinging from the bracket (a = its swing): a round board, the gold coin and the crossed swords; hang1 = hanging by one chain */
function wC_shSign(c,K,a,hang1){const x=wC_SH.ux0-15,y=-66;c.save();c.translate(x+(hang1?4:0),y);c.rotate(a+(hang1?.95:0));
  if(hang1){c.beginPath();c.moveTo(0,0);c.lineTo(0,3);wC_s(c,'#6a6070',.9)}else{rl_lines(c,[-3.4,0,-3.4,3.4,3.4,0,3.4,3.4],'#6a6070',.9)}
  ell(c,0,10,7.6,7.6);fs(c,hang1?'#3a3034':K.blk,OUT,1.5);c.beginPath();c.arc(0,10,6.4,0,TAU);wC_s(c,hang1?'#8a7040':K.gold,1);wC_coin(c,0,10,4.2,K);wC_xSwords(c,0,10,7,K);
  if(hang1){c.beginPath();c.moveTo(-6,6);c.lineTo(-2,10);c.lineTo(-4,14);wC_s(c,'#140e10',1.1)}
  c.beginPath();c.arc(0,10,7,Math.PI*1.1,Math.PI*1.45);wC_s(c,'rgba(255,255,255,.25)',1);c.restore()}
/* the company's banner on its pole over the door: black with gold edges and the coin, swaying (tear: torn and scorched) */
function wC_shBanner(c,K,t,tear){const x0=-17.4,x1=-4.6,y=-77,h=tear?14:24,sw=Math.sin(t*1.5)*1.2,M=(u,v)=>[lerp(x0,x1,u)+sw*v*v+Math.sin(t*2.7+v*3)*.5*v,y+v*h];
  const E=[];for(let i=0;i<=5;i++)E.push(M(0,i/5));if(tear){E.push(M(.2,1.2));E.push(M(.35,.8));E.push(M(.55,1.1));E.push(M(.75,.7));E.push(M(.9,1))}else{E.push(M(.5,1.25))}for(let i=5;i>=0;i--)E.push(M(1,i/5));
  c.beginPath();E.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();fs(c,K.blk,OUT,1.5);
  c.save();c.clip();c.beginPath();for(const u of[.12,.88]){const a=M(u,0),b=M(u,1.3);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}wC_s(c,K.gold,1.4);
  {const a=M(.55,0),b=M(.62,1.3);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(x1+3,y+h*1.3);c.lineTo(x1+3,y);c.closePath();wC_f(c,'rgba(255,255,255,.07)')}
  if(tear){c.beginPath();const p=M(.4,.5);c.ellipse(p[0],p[1],2.4,1.8,.4,0,TAU);wC_f(c,'#140e10');const g=c.createLinearGradient(0,y+h*.4,0,y+h*1.2);g.addColorStop(0,'rgba(20,12,10,0)');g.addColorStop(1,'rgba(20,12,10,.8)');c.fillStyle=g;c.fillRect(x0-3,y,x1-x0+8,h*1.3)}
  c.restore();const p=M(.5,tear?.45:.42);wC_coin(c,p[0],p[1],3.4,K)}
/* the weapon rack: six pegs, two-handed swords and crossbows in turn; the first n are gone with the hired men */
function wC_shRack(c,K,n,ruin){const x0=-80,x1=-52;
  if(ruin){c.save();c.translate(-66,2);c.rotate(-.08);rl_beams(c,[-14,0,12,-3,-12,-6,13,-10],1.8,K.wd2,K.wdL);rl_beams(c,[-12,1,-13,-12,10,-2,9,-14],2,K.wd2);c.restore();return}
  rl_beams(c,[x0,2,x0,-24,x1,2,x1,-24],2.2,K.wd,K.wdL);
  for(let i=0;i<6;i++){if(i<n)continue;const x=x0+2.5+i*4.6;
    if(i%2===0){poly(c,[x-1.3,-12,x,-42,x+1.3,-12]);fs(c,K.steel,OUT,.9);c.beginPath();c.moveTo(x,-14);c.lineTo(x,-38);wC_s(c,K.steelD,.5);
      rl_lines(c,[x-3,-11.6,x+3,-11.6],OUT,2.4);rl_lines(c,[x-3,-11.6,x+3,-11.6],K.gold,1.1);rl_lines(c,[x,-11.4,x,-4],OUT,2.4);rl_lines(c,[x,-11.4,x,-4],'#5a3420',1.2);sx5_dots(c,[[x,-3.4,1]],K.gold)}
    else{c.beginPath();c.moveTo(x,-26);c.lineTo(x,-8);wC_s(c,OUT,3);wC_s(c,'#6b3e1c',1.6);c.beginPath();c.moveTo(x-4,-19);c.quadraticCurveTo(x,-24,x+4,-19);wC_s(c,OUT,2.6);wC_s(c,K.steelD,1.2);
      c.beginPath();c.moveTo(x-4,-19);c.lineTo(x,-15);c.lineTo(x+4,-19);wC_s(c,K.string,.6);c.beginPath();c.ellipse(x,-27.6,1.6,1.4,0,0,TAU);wC_s(c,OUT,1.8);wC_s(c,K.steelD,.8)}}
  rl_beams(c,[x0-2,-22,x1+2,-22,x0-2,-6,x1+2,-6],1.8,K.wd,K.wdL);
  {const P=[];for(let i=0;i<6;i++){const x=x0+2.5+i*4.6;P.push([x-1.4,-22.6,x+1.4,-22.6,x+1.4,-24.4,x-1.4,-24.4])}rl_polys(c,P,K.wd2,OUT,.7)}}
/* the recruiting board: a plank board under a little roof on two posts, notices pinned to it (pictures, no words) */
function wC_shBoard(c,K,ruin){const x0=32,x1=56,y0=-12,y1=-32;
  if(ruin){c.save();c.translate(44,2);c.rotate(.22);c.translate(-44,-2)}
  rl_beams(c,[x0+2,3,x0+2,y1-4,x1-2,3,x1-2,y1-4],2.2,K.wd2,K.wdL);
  c.beginPath();c.rect(x0,y1,x1-x0,y0-y1);fs(c,K.plank,OUT,1.4);rl_lines(c,[x0,y1+6.6,x1,y1+6.6,x0,y1+13.3,x1,y1+13.3],'rgba(60,35,15,.45)',.8);
  poly(c,[x0-3,y1+.5,(x0+x1)/2,y1-7,x1+3,y1+.5]);fs(c,K.wd2,OUT,1.3);c.beginPath();c.moveTo(x0-1,y1-.6);c.lineTo((x0+x1)/2,y1-6);wC_s(c,K.wdL,.9);
  const N=ruin?[[35,-30,7,8,-.08,1]]:[[34.6,-30.4,7,9,-.06,0],[42.6,-30,6.4,8.4,.05,1],[50,-30.6,4.6,6,-.04,2],[36,-20.6,6,7,.08,3],[46,-21,7.6,7.4,-.05,4]];
  for(const q of N){c.save();c.translate(q[0]+q[2]/2,q[1]+q[3]/2);c.rotate(q[4]);c.beginPath();c.rect(-q[2]/2,-q[3]/2,q[2],q[3]);fs(c,ruin?'#bfb39a':K.paper,OUT,.9);
    c.beginPath();c.rect(q[2]/2-1.4,-q[3]/2,1.4,q[3]);wC_f(c,'rgba(120,100,60,.2)');
    if(q[5]===0){wC_xSwords(c,0,-.6,3,K)}else if(q[5]===1){wC_coin(c,0,-.8,2,K)}else if(q[5]===2){sx5_dots(c,[[0,-.6,1.6]],'#c8443a')}
    else if(q[5]===3){c.beginPath();c.moveTo(-2.2,-.2);c.quadraticCurveTo(0,-2.6,2.2,-.2);wC_s(c,'#3a3440',.8);c.beginPath();c.moveTo(0,-1.8);c.lineTo(0,1.4);wC_s(c,'#7a4a24',.9)}else{ell(c,0,-1,1.6,1.8);fs(c,'#e2b884','#5a3a22',.6)}
    c.beginPath();for(let k=0;k<2;k++){c.moveTo(-q[2]/2+1.2,q[3]/2-2.4+k*1.2);c.lineTo(q[2]/2-1.6-k,q[3]/2-2.4+k*1.2)}wC_s(c,'rgba(90,80,70,.55)',.45);
    sx5_dots(c,[[0,-q[3]/2+.7,.5]],'#c8443a');c.restore()}
  if(ruin){c.restore();wC_scorch(c,46,-10,16,24,.5)}}
/* barrels and a crate by the side wall */
function wC_shBarrels(c,K,ruin){const B=ruin?[[64,-6]]:[[62,-8],[71,-3]];
  for(const b of B){const x=b[0],y=b[1];c.beginPath();c.moveTo(x-5.4,y-12);c.quadraticCurveTo(x-6.8,y-6,x-5.4,y);c.quadraticCurveTo(x,y+1.7,x+5.4,y);c.quadraticCurveTo(x+6.8,y-6,x+5.4,y-12);c.closePath();fs(c,K.barrel,OUT,1.3);
    rl_lines(c,[x-2.6,y-11.6,x-2.8,y+.4,x+2.6,y-11.6,x+2.8,y+.4],K.barrelD,.8);c.beginPath();c.moveTo(x+2.4,y-12);c.quadraticCurveTo(x+6.8,y-6,x+5.4,y);c.quadraticCurveTo(x+4,y+1,x+2.6,y+1);c.closePath();wC_f(c,'rgba(40,20,10,.2)');
    c.beginPath();for(const yy of[-9.4,-2.8]){c.moveTo(x-6.2,y+yy);c.quadraticCurveTo(x,y+yy+1.5,x+6.2,y+yy)}wC_s(c,OUT,2.4);wC_s(c,K.hoop,1.2);ell(c,x,y-12,5.4,1.8);fs(c,K.barrelD,OUT,1.1);rl_lines(c,[x-5.8,y-10,x-6,y-2],'rgba(255,220,170,.35)',.8)}
  if(!ruin){rr(c,48,-6,11,8,1);fs(c,K.wd,OUT,1.2);rl_lines(c,[48,-2,59,-2,53.5,-6,53.5,2],K.wd2,.8)}}
/* the sergeant at the door: a landsknecht in black and gold with a halberd. (x,y) = his feet. Live: shifts his weight, taps the halberd, looks about */
function wC_sergeant(c,x,y,t,K){const sh=Math.sin(t*.45)*.05,ph=t%5.3,tap=ph<.5?Math.max(0,Math.sin(ph/.5*Math.PI))*2.4:0,lk=Math.sin(t*.37+1)+.4*Math.sin(t*1.3)>.2?1:-1;
  c.save();c.translate(x,y);c.scale(.9,.9);c.lineCap='round';c.lineJoin='round';
  c.save();c.rotate(-.06+sh);
  const hip=-16,sho=-32,hx=11,hy0=1-tap,hy1=-58-tap;
  /* the halberd's shaft, its head: an axe blade forward, a hook behind, a spike, a gold tassel */
  c.beginPath();c.moveTo(hx,hy0);c.lineTo(hx+.6,hy1);wC_s(c,OUT,3.4);wC_s(c,'#7a4e26',1.9);c.beginPath();c.moveTo(hx-.4,hy0-2);c.lineTo(hx+.2,hy1+4);wC_s(c,'rgba(255,220,170,.35)',.6);
  {const X=hx+.6,Y=hy1;poly(c,[X,Y+10,X+7,Y+8,X+9.4,Y+2.4,X+8,Y-2.4,X,Y+1]);fs(c,K.steel,OUT,1.1);c.beginPath();c.moveTo(X+8.6,Y+6.6);c.quadraticCurveTo(X+10,Y+2.4,X+8.4,Y-1.6);wC_s(c,K.steelL,.8);
    poly(c,[X,Y+6,X-5.6,Y+3,X-6.4,Y+5.6,X,Y+8.4]);fs(c,K.steelD,OUT,.9);poly(c,[X-1.1,Y+1,X,Y-9,X+1.1,Y+1]);fs(c,K.steel,OUT,.9);
    rl_lines(c,[X-1.6,Y+10.6,X+1.6,Y+10.4],OUT,2.4);rl_lines(c,[X-1.6,Y+10.6,X+1.6,Y+10.4],K.gold,1.2);c.beginPath();c.moveTo(X,Y+11);c.quadraticCurveTo(X-1.6,Y+14,X-.8,Y+17);c.lineTo(X+.8,Y+17);c.quadraticCurveTo(X+1.6,Y+14,X,Y+11);fs(c,K.gold,OUT,.8)}
  /* legs: hose striped black and gold, puffed and slashed at the thigh, broad cow-mouth shoes */
  for(const g of[[-3,-1.6],[3.4,1.8]]){const x0=g[0],fx=g[1];
    c.beginPath();c.moveTo(x0*.5,hip);c.lineTo(fx,-3);wC_s(c,OUT,6.4);wC_s(c,K.blk,4);c.beginPath();c.moveTo(x0*.5+.6,hip+4);c.lineTo(fx+.6,-4);wC_s(c,K.gold,1.1);
    c.beginPath();c.ellipse(x0*.5,hip+3,4,4.4,0,0,TAU);fs(c,K.blk,OUT,1.2);c.beginPath();for(const q of[-1.6,0,1.6]){c.moveTo(x0*.5+q,hip+.2);c.lineTo(x0*.5+q*1.1,hip+6)}wC_s(c,K.gold,1);
    c.beginPath();c.moveTo(fx-3,-3.4);c.lineTo(fx+2.4,-3.6);c.quadraticCurveTo(fx+6.6,-3,fx+6.4,0);c.lineTo(fx-3.2,0);c.closePath();fs(c,'#3e2a1c',OUT,1.1)}
  /* the doublet: black, slashed with gold, a belly, a red sash; a katzbalger on the hip */
  c.beginPath();c.moveTo(-6.8,sho+1);c.quadraticCurveTo(-8.4,(sho+hip)/2,-6.6,hip+2);c.lineTo(6.6,hip+2);c.quadraticCurveTo(10.4,(sho+hip)/2+3,7,sho+1.4);c.quadraticCurveTo(0,sho-1.6,-6.8,sho+1);c.closePath();fs(c,K.blk,OUT,1.5);
  c.beginPath();for(let i=0;i<4;i++){const yy=sho+3+i*3.4;c.moveTo(-3.4,yy);c.quadraticCurveTo(-1,yy+1,1.6,yy)}wC_s(c,K.gold,1.1);
  c.beginPath();c.moveTo(3,sho+2);c.quadraticCurveTo(9.6,(sho+hip)/2+2,6,hip+1);wC_s(c,K.blkL,1.2);
  rr(c,-7.2,hip-2.2,14.6,3.2,1.2);fs(c,'#c8443a',OUT,1.1);rl_lines(c,[-6.8,hip+1,-8.6,hip+5],'#c8443a',2);
  c.beginPath();c.moveTo(-4,hip+.6);c.lineTo(-12,hip+9);wC_s(c,OUT,3.4);wC_s(c,'#5a3420',1.8);rl_lines(c,[-2.4,hip-1.4,-5.6,hip+2.6],OUT,2.6);rl_lines(c,[-2.4,hip-1.4,-5.6,hip+2.6],K.gold,1.2);
  /* the far arm akimbo, its puffed sleeve */
  c.beginPath();c.moveTo(-4,sho+2);c.lineTo(-10,sho+8);c.lineTo(-6,hip-1);wC_s(c,OUT,5.2);wC_s(c,K.blk,3.2);c.beginPath();c.ellipse(-6.4,sho+4,3.6,3.2,.6,0,TAU);fs(c,K.blk,OUT,1.1);
  c.beginPath();c.moveTo(-8.6,sho+2.6);c.lineTo(-5,sho+6.4);c.moveTo(-7,sho+1.4);c.lineTo(-3.8,sho+5);wC_s(c,K.gold,.9);ell(c,-6,hip-1,1.8,1.8);fs(c,K.skin,OUT,.9);
  /* the head: a ruddy face, a great moustache, a beret with a feather, turning to look about */
  c.save();c.translate(1.4,sho-5.6);c.scale(lk,1);
  c.beginPath();c.moveTo(-3.4,4.6);c.quadraticCurveTo(-5.4,0,-4,-3.4);c.quadraticCurveTo(-1,-6.6,3.4,-5);c.quadraticCurveTo(5.6,-3,5.4,-.4);c.lineTo(7.2,1.4);c.lineTo(5.4,2.4);c.quadraticCurveTo(5.2,5.4,1.6,5.6);c.closePath();fs(c,'#e8a882',OUT,1.2);
  sx5_dots(c,[[6.2,1.6,1.3,1.1]],'#d4654a');c.beginPath();c.moveTo(1,3.2);c.quadraticCurveTo(4,1.8,7.4,4.4);c.quadraticCurveTo(4.4,4,2.4,4.4);c.quadraticCurveTo(0,5,-1.4,7);c.quadraticCurveTo(-.6,4,1,3.2);fs(c,'#8a8a8e',OUT,.9);
  sx5_dots(c,[[3.2,-1.2,.8,.95]],'#1b1020');c.beginPath();c.moveTo(1.8,-3);c.lineTo(4.6,-2.8);wC_s(c,'#5a5a5e',1);
  c.beginPath();c.moveTo(-5.4,-2.4);c.quadraticCurveTo(-7,-7.4,0,-8.2);c.quadraticCurveTo(7.6,-8.6,8.6,-4.4);c.quadraticCurveTo(2,-5.8,-5.4,-2.4);c.closePath();fs(c,K.blk,OUT,1.2);
  c.beginPath();c.moveTo(-2,-6.6);c.bezierCurveTo(-5,-13,-12,-12,-14,-7);c.quadraticCurveTo(-9,-9.6,-4,-5.4);c.closePath();fs(c,'#f6f2e8',OUT,1);c.beginPath();c.moveTo(-3,-7.4);c.quadraticCurveTo(-8,-10.6,-12.4,-8.4);wC_s(c,K.gold,.9);
  c.restore();
  /* the near arm on the halberd */
  {const S=[2,sho+1.4],Hn=[hx-.6,-30-tap*.5];c.beginPath();c.ellipse(3.6,sho+3.4,3.8,3.4,-.4,0,TAU);fs(c,K.blk,OUT,1.2);c.beginPath();c.moveTo(1.6,sho+1.6);c.lineTo(5.4,sho+5.6);c.moveTo(3.4,sho+.4);c.lineTo(6.6,sho+4);wC_s(c,K.gold,1);
    c.beginPath();c.moveTo(S[0]+2,S[1]+4);c.lineTo(Hn[0]-1,Hn[1]);wC_s(c,OUT,5);wC_s(c,K.blk,3);ell(c,Hn[0],Hn[1],2.1,2.1);fs(c,K.skin,OUT,1)}
  c.restore();c.restore()}
/* the door stays open about a second after a man is hired (st.fire jumps to 1 and is gone in a third of a second): remembered per hall by its st.q */
const wC_SHM=new WeakMap();
function wC_shDoorOpen(st,t,fire){let op=clamp(fire*2.4,0,1);const q=st.q;if(!q||typeof q!=='object')return op;
  let m=wC_SHM.get(q);if(!m){m={f:fire,t0:fire>0?t-(1-fire)/3:-1e9};wC_SHM.set(q,m)}
  if(fire>m.f+.15)m.t0=t;m.f=fire;if(t<m.t0)m.t0=-1e9;const e=t-m.t0;
  return Math.max(op,e<1?1:e<1.35?1-rl_e((e-1)/.35):0)}
function wC_sellhall(c,st){const K=wC_HK,t=st.t||0,fire=clamp(st.fire||0,0,1),q=st.q||{},n=clamp(Math.round(+q.n||0),0,6),op=wC_shDoorOpen(st,t,fire);c.save();c.lineJoin='round';c.lineCap='round';
  tw_still(c,'wC_sh1',c=>{c.lineJoin='round';c.lineCap='round';wC_shLower(c,K,false)});
  wC_shDoor(c,K,op,false);
  tw_still(c,'wC_sh2',c=>{c.lineJoin='round';c.lineCap='round';wC_shUpper(c,K,false);wC_shRoof(c,K,false);wC_shIron(c,K,false)});
  /* live: the lamp, the windows breathing, chimney smoke, the banner, the sign */
  {const f=.8+.2*Math.sin(t*8.3)*Math.sin(t*3.1);glow(c,4,-33,12,'255,200,110',.45*f);rr(c,2.7,-35.6,2.6,3.6,.8);wC_f(c,'#fff2c0')}
  for(const p of[[-32,-66],[10,-66]])glow(c,p[0],p[1],11,'255,200,110',.16+.05*Math.sin(t*1.3+p[0]));
  wC_wisp(c,30,-138,t,4,.9,'215,212,208',.3);
  wC_shFlag(c,K,t);wC_shBanner(c,K,t,false);wC_shSign(c,K,Math.sin(t*1.4)*.1,false);
  wC_sergeant(c,-33,1,t,K);
  tw_still(c,'wC_shRack'+n,c=>{c.lineJoin='round';c.lineCap='round';wC_shRack(c,K,n,false)});
  tw_still(c,'wC_sh3',c=>{c.lineJoin='round';c.lineCap='round';wC_shBoard(c,K,false);wC_shBarrels(c,K,false)});
  c.restore()}
TOWER_ART.sellhall=function(c,l,st){wC_sellhall(c,st||{})};DTOWER_ART.sellhall=TOWER_ART.sellhall;
/* the ruin: roof holed to the rafters, windows boarded, door nailed shut, soot, the sign hanging by one chain, the rack thrown down.
   Live: the sign creaking on its chain, smoke from the roof */
function wC_shards(c,K,L,col){c.beginPath();for(const q of L){const x=q[0],y=q[1],a=q[2],r=q[3]||2.6;c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.5);c.lineTo(x+Math.cos(a+2)*r*.8,y+Math.sin(a+2)*r*.45);c.lineTo(x+Math.cos(a+3.4)*r,y+Math.sin(a+3.4)*r*.5);c.lineTo(x+Math.cos(a+4.8)*r*.7,y+Math.sin(a+4.8)*r*.4);c.closePath()}fs(c,col,OUT,1)}
function wC_shRuin(c,st){const K=wC_HK,t=st.t||0;c.save();c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wC_shR',[-88,-152,94,26],c=>{c.lineJoin='round';c.lineCap='round';
    wC_shLower(c,K,true);wC_shDoor(c,K,0,true);wC_shUpper(c,K,true);wC_shRoof(c,K,true);wC_shIron(c,K,true);wC_shBanner(c,K,0,true);
    /* tiles slid off the roof and heaped against the side wall, stones, a broken barrel, the rack thrown down, the board leaning */
    sx5_lumps(c,[[40,-1,5],[52,-4,4.4],[-36,4,4],[24,6,3.4]],K.st3,1.6,70);sx5_lumps(c,[[39,-2.4,2.6],[51,-5.4,2.2]],K.st2,0,73);
    wC_shards(c,K,[[34,-4,.4,3.4],[44,-7,1.6,3],[48,0,2.4,3.2],[58,-6,.9,2.8],[30,3,2,2.6],[62,1,3,2.6],[-28,8,.6,2.4],[6,9,1.8,2.4],[70,-4,.2,2.4],[-50,6,2.6,2.2]],K.tile);
    wC_shards(c,K,[[40,-6,.9,1.8],[54,-2,2.2,1.6]],K.tileL);
    wC_shRack(c,K,6,true);wC_shBoard(c,K,true);wC_shBarrels(c,K,true);
    {const x=74,y=6;c.beginPath();for(let i=0;i<4;i++){const a=-.5+i*.34;c.save();c.translate(x+i*3.4,y-i*.6);c.rotate(a);rr(c,-1.4,-10,2.8,10,.8);c.restore()}fs(c,K.barrel,OUT,1.1);c.beginPath();c.ellipse(x+5,y+1,8,2.4,0,Math.PI,TAU);wC_s(c,OUT,2.4);wC_s(c,K.hoop,1.1)}
    sx5_blobs(c,[[-44,1,2.6,1.6],[22,1,2.2,1.4],[-6,-46,2,1.2]],'#6f8a3a',1.4)});
  wC_wisp(c,15,-114,t,4,1.1,'120,110,104',.3);
  wC_shSign(c,K,Math.sin(t*.9)*.06+Math.sin(t*2.3)*.02,true);
  c.restore()}
RUIN_ART.sellhall=function(c,st){wC_shRuin(c,st||{})};

/* =====================================================================================================
   3. The royal trebuchet (trebuchet), The King's Keep, drawn side-on throwing to the right (the game mirrors it): a stone platform (x -94..62),
      two A-frames (the near one's apex N (-4,-71), the far one F = (12,-7) behind it), the throwing arm between them (pivot P (2,-74.5), long arm
      74, short arm 21), a counterweight box on the short end, a sling on the long end; a windlass and a trigger post worked by the crew.
      st.q.arm 0..1: 0 cocked (arm down at the back, stone in the trough) through the throw to 1 thrown; the game brings it slowly back to 0 while
      the crew winches. Throw and winch are told apart by which way q.arm moves (kept per building in a WeakMap), or by st.fire when it cannot.
      st.pw (and q.big / q.isBig, the game's great stone waiting or in the air): the crew cheer and a great stone is loaded.
      Anchor: WK_ANCHOR.trebuchet.release = the pouch at arm 0.75 (x = 0, so it holds mirrored too).
   ===================================================================================================== */
const wC_TK=Object.assign({},wC_K,{bl:'#3561b8',blD:'#22417f',blL:'#6a92dc',oak:'#94603a',oakD:'#664024',oakL:'#c99460',rope:'#d9c48a',ropeD:'#8f7a48',
  leather:'#7a4a24',rock:'#a8a59c',rockD:'#77746d',rockL:'#d4d1c8',tunic:'#2f5fb8',tunicD:'#1f3f80',hose:'#5a4a3a',cap:'#c8443a'});
const wC_TB={N:[10,-74],F:[12,-7],P:[16,-77.5],L1:88,L2:23,SL:34,th0:Math.atan2(65.5,-Math.sqrt(88*88-65.5*65.5)),th1:Math.PI*2-Math.PI/3,wx:-90,wy:-22,tx:-47};
/* the arm's angle (radians, screen: 0 = right) for q.arm 0..1 */
function wC_tbTheta(a){return wC_TB.th0+(wC_TB.th1-wC_TB.th0)*a}
/* the sling's angle through the throw (keyed), and the arm tip */
const wC_TBS=[[0,.05],[.16,.3],[.32,1.15],[.48,1.85],[.6,2.5],[.75,4.78],[.86,5.9],[1,6.62]];
function wC_tbSling(a){const K=wC_TBS;if(a<=0)return K[0][1];for(let i=1;i<K.length;i++)if(a<=K[i][0]){const u=(a-K[i-1][0])/(K[i][0]-K[i-1][0]);return lerp(K[i-1][1],K[i][1],u)}return K[K.length-1][1]}
function wC_tbTip(a){const T=wC_TB,th=wC_tbTheta(a);return[T.P[0]+Math.cos(th)*T.L1,T.P[1]+Math.sin(th)*T.L1]}
{const tp=wC_tbTip(.75),ph=wC_tbSling(.75);WK_ANCHOR.trebuchet={release:[+(tp[0]+Math.cos(ph)*wC_TB.SL).toFixed(1),+(tp[1]+Math.sin(ph)*wC_TB.SL).toFixed(1)]}}
const wC_TM=new WeakMap();
/* a painted beam from (x0,y0) to (x1,y1), w wide: outline, colour, a lit edge on its upper-left, gold caps at the ends if cap */
function wC_beam(c,x0,y0,x1,y1,w,col,lit,cap,K){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,px=-dy/l*w/2,py=dx/l*w/2;
  poly(c,[x0+px,y0+py,x1+px,y1+py,x1-px,y1-py,x0-px,y0-py]);fs(c,col,OUT,1.5);
  let ox=px*.55,oy=py*.55;if(ox+oy>0){ox=-ox;oy=-oy}if(lit){c.beginPath();c.moveTo(x0+ox+dx/l*2,y0+oy+dy/l*2);c.lineTo(x1+ox-dx/l*2,y1+oy-dy/l*2);wC_s(c,lit,Math.max(.8,w*.22))}
  if(cap){for(const e of[[x0,y0,1],[x1,y1,-1]]){const cx=e[0]+dx/l*2.4*e[2],cy=e[1]+dy/l*2.4*e[2];poly(c,[cx+px*1.08,cy+py*1.08,cx-px*1.08,cy-py*1.08,cx-px*1.08-dx/l*2.2*e[2],cy-py*1.08-dy/l*2.2*e[2],cx+px*1.08-dx/l*2.2*e[2],cy+py*1.08-dy/l*2.2*e[2]]);fs(c,K.gold,OUT,.9)}}}
/* one A-frame: legs from the sill to the apex (x,y), a cross tie, braces; painted blue with gold caps (dark = the far one, in shade) */
function wC_aframe(c,ox,oy,dark,K){const N=[wC_TB.N[0]+ox,wC_TB.N[1]+oy],y=-11+oy,col=dark?K.blD:K.bl,lit=dark?null:K.blL,L0=-24,L1=44;
  wC_beam(c,-40+ox,y,60+ox,y,6,dark?'#4a2e18':K.oak,dark?null:K.oakL,false,K);
  wC_beam(c,L0+ox,y-2,N[0]-1.6,N[1]+3,6.6,col,lit,false,K);wC_beam(c,L1+ox,y-2,N[0]+1.6,N[1]+3,6.6,col,lit,false,K);
  wC_beam(c,L0+8+ox,-36+oy,L1-8+ox,-36+oy,4.6,col,lit,true,K);wC_beam(c,L0+19+ox,-58+oy,L1-19+ox,-58+oy,3.8,col,lit,true,K);
  /* iron brackets where the ties meet the legs */
  if(!dark){for(const q of[[L0+9,-36],[L1-9,-36],[L0+19.6,-58],[L1-19.6,-58]]){rr(c,q[0]-2.4,q[1]-3,4.8,6,1);fs(c,K.iron,OUT,.9);sx5_dots(c,[[q[0],q[1]-1.4,.6],[q[0],q[1]+1.4,.6]],K.ironL)}}
  wC_beam(c,-36+ox,y-2,L0+6+ox,-34+oy,3.4,dark?'#4a2e18':K.oakD,null,false,K);wC_beam(c,56+ox,y-2,L1-6+ox,-34+oy,3.4,dark?'#4a2e18':K.oakD,null,false,K);
  if(!dark){sx5_dots(c,[[L0+8+ox+2,-36+oy,.8],[L1-8+ox-2,-36+oy,.8],[N[0]+ox,-36+oy,.8]],K.gold);rl_lines(c,[L0+6.4,-38.4,L0+9.6,-33.6,L1-6.4,-38.4,L1-9.6,-33.6],'#cfd3dc',.8)}
  /* the bearing block at the apex: iron straps */
  rr(c,N[0]-5,N[1]-1,10,8,1.6);fs(c,dark?'#2a2630':K.iron,OUT,1.3);sx5_dots(c,[[N[0]-2.6,N[1]+1.4,.7],[N[0]+2.6,N[1]+1.4,.7],[N[0]-2.6,N[1]+5,.7],[N[0]+2.6,N[1]+5,.7]],K.ironL);
  /* gold-capped feet */
  for(const x of[L0,L1]){poly(c,[x+ox-4,y+2.6,x+ox+4,y+2.6,x+ox+3,y-3,x+ox-3,y-3]);fs(c,K.gold,OUT,1)}}
/* the platform: dressed stone with a top of flags, steps at the front, the ground's shadow */
function wC_tbPlatform(c,K){const x0=-100,x1=74,S=[14,-7];c.fillStyle='rgba(30,24,20,.22)';c.beginPath();c.ellipse(-8,2,95,12,0,0,TAU);c.fill();
  poly(c,[x0,-9,x1,-9,x1+S[0],-9+S[1],x0+S[0],-9+S[1]]);fs(c,K.st2,OUT,1.8);
  c.beginPath();for(let x=x0+12;x<x1;x+=12){c.moveTo(x,-9);c.lineTo(x+S[0],-9+S[1])}c.moveTo(x0+S[0]*.5,-9+S[1]*.5);c.lineTo(x1+S[0]*.5,-9+S[1]*.5);wC_s(c,K.mort,1);
  poly(c,[x1,0,x1+S[0],S[1],x1+S[0],-9+S[1],x1,-9]);fs(c,K.st3,OUT,1.6);
  wC_wall(c,[x0,0],[x1-x0,0],[0,-9],2,11,41,true,K);c.beginPath();c.rect(x0,-9,x1-x0,9);wC_s(c,OUT,1.8);
  /* steps up at the front, toward the stone pile */
  for(const q of[[-20,4,24,4.4],[-18,0,20,4]]){c.beginPath();c.rect(q[0],q[1]-q[3],q[2],q[3]);fs(c,K.st,OUT,1.2);c.beginPath();c.rect(q[0]+.8,q[1]-q[3]+.6,q[2]-1.6,1.4);wC_f(c,K.st2)}}
/* the counterweight box hanging from the hinge (hx,hy): iron stirrups, a box of planks painted blue with gold trim, the royal crest; smash = broken open */
function wC_tbBox(c,hx,hy,K){const w=24,h=24,x0=hx-w/2,y0=hy+5,D=[6,-3.5];
  rl_lines(c,[hx-1,hy,x0+3,y0+1,hx+1,hy,x0+w-3,y0+1],OUT,3);rl_lines(c,[hx-1,hy,x0+3,y0+1,hx+1,hy,x0+w-3,y0+1],K.iron,1.5);
  poly(c,[x0,y0,x0+D[0],y0+D[1],x0+w+D[0],y0+D[1],x0+w,y0]);fs(c,K.blL,OUT,1.4);
  poly(c,[x0+w,y0,x0+w+D[0],y0+D[1],x0+w+D[0],y0+h+D[1],x0+w,y0+h]);fs(c,K.blD,OUT,1.4);
  c.beginPath();c.rect(x0,y0,w,h);fs(c,K.bl,OUT,1.6);
  rl_lines(c,[x0+.8,y0+8,x0+w-.8,y0+8,x0+.8,y0+16,x0+w-.8,y0+16],'rgba(15,30,70,.45)',.8);
  c.beginPath();c.rect(x0+1.4,y0+1.4,w-2.8,h-2.8);wC_s(c,K.gold,1.4);sx5_dots(c,[[x0+2.6,y0+2.6,.9],[x0+w-2.6,y0+2.6,.9],[x0+2.6,y0+h-2.6,.9],[x0+w-2.6,y0+h-2.6,.9]],K.gold);
  const sx=hx,sy=y0+h*.56;c.beginPath();c.moveTo(sx-6,sy-6);c.lineTo(sx+6,sy-6);c.lineTo(sx+6,sy+1);c.quadraticCurveTo(sx+5.4,sy+5.4,sx,sy+7.4);c.quadraticCurveTo(sx-5.4,sy+5.4,sx-6,sy+1);c.closePath();fs(c,K.gold,OUT,1.2);
  c.beginPath();c.moveTo(sx-4.4,sy-4.4);c.lineTo(sx+4.4,sy-4.4);c.lineTo(sx+4.4,sy+.8);c.quadraticCurveTo(sx+4,sy+4,sx,sy+5.6);c.quadraticCurveTo(sx-4,sy+4,sx-4.4,sy+.8);c.closePath();wC_f(c,K.blD);
  sx5_crown(c,sx,sy-.6,6,K.gold);c.beginPath();c.moveTo(x0+1,y0+h-1);c.lineTo(x0+1,y0+1);c.lineTo(x0+w-1,y0+1);wC_s(c,'rgba(255,255,255,.22)',1)}
/* the arm: a tapered oak beam from the short end through the pivot to the tip, iron bands, gold end caps */
function wC_tbArm(c,th,K){const T=wC_TB,P=T.P,ca=Math.cos(th),sa=Math.sin(th),px=-sa,py=ca,A=[P[0]-ca*T.L2,P[1]-sa*T.L2],B=[P[0]+ca*T.L1,P[1]+sa*T.L1];
  poly(c,[A[0]+px*4,A[1]+py*4,P[0]+px*3.6,P[1]+py*3.6,B[0]+px*1.6,B[1]+py*1.6,B[0]-px*1.6,B[1]-py*1.6,P[0]-px*3.6,P[1]-py*3.6,A[0]-px*4,A[1]-py*4]);fs(c,K.oak,OUT,1.6);
  let ox=px,oy=py;if(ox+oy>0){ox=-ox;oy=-oy}c.beginPath();c.moveTo(A[0]+ox*2.4,A[1]+oy*2.4);c.lineTo(P[0]+ox*2.2,P[1]+oy*2.2);c.lineTo(B[0]+ox*.9+(-ca)*3,B[1]+oy*.9+(-sa)*3);wC_s(c,K.oakL,1);
  c.beginPath();c.moveTo(A[0]-ox*2.2,A[1]-oy*2.2);c.lineTo(B[0]-ox*1+(-ca)*3,B[1]-oy*1+(-sa)*3);wC_s(c,'rgba(60,30,10,.35)',1.2);
  const band=(u,w)=>{const x=P[0]+ca*u,y=P[1]+sa*u;poly(c,[x+px*(w+.6)-ca,y+py*(w+.6)-sa,x+px*(w+.6)+ca,y+py*(w+.6)+sa,x-px*(w+.6)+ca,y-py*(w+.6)+sa,x-px*(w+.6)-ca,y-py*(w+.6)-sa]);fs(c,K.iron,OUT,.9)};
  for(const u of[-14,-7,8,16,34,52])band(u,u<0?4:u<20?3.4:u<40?2.6:2.1);
  poly(c,[B[0]+px*1.9-ca*4,B[1]+py*1.9-sa*4,B[0]+px*1.9+ca,B[1]+py*1.9+sa,B[0]-px*1.9+ca,B[1]-py*1.9+sa,B[0]-px*1.9-ca*4,B[1]-py*1.9-sa*4]);fs(c,K.gold,OUT,1);
  /* the release prong at the tip */
  c.beginPath();c.moveTo(B[0]+ca,B[1]+sa);c.lineTo(B[0]+ca*4.4+px*1.4,B[1]+sa*4.4+py*1.4);wC_s(c,OUT,2.4);wC_s(c,K.ironL,1.1);
  /* the axle's hub */
  ell(c,P[0],P[1],4,4);fs(c,K.iron,OUT,1.3);ell(c,P[0],P[1],1.6,1.6);fs(c,K.gold,OUT,.8);return{A,B}}
/* the sling: two cords from the tip to the leather pouch, the stone in it (r its radius, 0 = empty); open = flung open after the release */
function wC_tbSlingDraw(c,B,ph,r,open,K,big){const L=wC_TB.SL,px=Math.cos(ph),py=Math.sin(ph),Q=[B[0]+px*L,B[1]+py*L],nx=-py,ny=px;
  c.beginPath();c.moveTo(B[0],B[1]);c.quadraticCurveTo(B[0]+px*L*.5+nx*2,B[1]+py*L*.5+ny*2,Q[0]+nx*(open?4:2.4),Q[1]+ny*(open?4:2.4));c.moveTo(B[0],B[1]);c.quadraticCurveTo(B[0]+px*L*.5-nx*2,B[1]+py*L*.5-ny*2,Q[0]-nx*(open?4:2.4),Q[1]-ny*(open?4:2.4));wC_s(c,OUT,2.2);wC_s(c,K.rope,1);
  if(r>0){ell(c,Q[0]+px*r*.5,Q[1]+py*r*.5,r,r*.95);fs(c,big?'#8e8a80':K.rock,OUT,1.4);sx5_dots(c,[[Q[0]+px*r*.5-r*.35,Q[1]+py*r*.5-r*.35,r*.36,r*.28]],K.rockL);
    if(big){c.beginPath();c.arc(Q[0]+px*r*.5,Q[1]+py*r*.5,r*.82,Math.PI*.15,Math.PI*.85);wC_s(c,'#5a5650',1);c.beginPath();c.ellipse(Q[0]+px*r*.5,Q[1]+py*r*.5,r,r*.32,ph,0,TAU);wC_s(c,OUT,2.2);wC_s(c,K.gold,1)}}
  c.save();c.translate(Q[0],Q[1]);c.rotate(ph+Math.PI/2);c.beginPath();if(open){c.moveTo(-5,-1.4);c.quadraticCurveTo(0,3,5,-1.4);c.lineTo(4,-2.4);c.quadraticCurveTo(0,1,-4,-2.4);c.closePath()}else{c.moveTo(-r-1.6,0);c.quadraticCurveTo(0,r*2.2+3,r+1.6,0);c.quadraticCurveTo(0,r*.9+1,-r-1.6,0);c.closePath()}fs(c,K.leather,OUT,1.1);c.restore()}
/* the windlass at the back: a spoked wheel (rot = its turn) on the drum's axle */
function wC_tbWheel(c,x,y,rot,dark,K){const R=8.4;ell(c,x,y,R,R);wC_s(c,OUT,4.6);wC_s(c,dark?K.oakD:K.oak,2.6);
  c.beginPath();for(let i=0;i<6;i++){const a=rot+i*Math.PI/3;c.moveTo(x+Math.cos(a)*2,y+Math.sin(a)*2);c.lineTo(x+Math.cos(a)*(R+3.4),y+Math.sin(a)*(R+3.4))}wC_s(c,OUT,3.4);wC_s(c,dark?K.oakD:K.oakL,1.6);
  ell(c,x,y,2.6,2.6);fs(c,K.iron,OUT,1)}
/* one of the King's engineers: blue livery with gold, a red cap; pose: winch (hands on the spokes at angle g), mallet (k 0 raised .. 1 struck), cheer, idle */
function wC_tbMan(c,x,y,f,pose,g,k,t,K,hat){c.save();c.translate(x,y);c.scale(f*.82,.82);c.lineCap='round';c.lineJoin='round';
  const jump=pose==='cheer'?Math.abs(Math.sin(t*7))*3:0,lean=pose==='winch'?.22:pose==='mallet'?.06+k*.18:0;c.translate(0,-jump);
  const hip=-15,sho=-31;
  /* legs: brown hose, boots; braced apart when he works */
  const st=pose==='winch'?5.4:3;for(const s of[-1,1]){c.beginPath();c.moveTo(s*2,hip);c.lineTo(s*st+(pose==='winch'&&s<0?-3:0),-2.4);wC_s(c,OUT,6);wC_s(c,K.hose,3.8);
    poly(c,[s*st-2.6+(pose==='winch'&&s<0?-3:0),-4.4,s*st+2+(pose==='winch'&&s<0?-3:0),-4.6,s*st+5+(pose==='winch'&&s<0?-3:0),0,s*st-3+(pose==='winch'&&s<0?-3:0),0]);fs(c,'#4a3020',OUT,1)}
  c.save();c.translate(0,hip);c.rotate(lean);c.translate(0,-hip);
  /* the tunic: the King's blue with a gold border, a belt */
  c.beginPath();c.moveTo(-6.4,sho+1);c.quadraticCurveTo(-7.6,(sho+hip)/2,-6.6,hip+5);c.lineTo(6.8,hip+5);c.quadraticCurveTo(7.8,(sho+hip)/2,6.6,sho+1.2);c.quadraticCurveTo(0,sho-1.4,-6.4,sho+1);c.closePath();fs(c,K.tunic,OUT,1.4);
  c.beginPath();c.moveTo(-6.6,hip+4);c.lineTo(6.8,hip+4);wC_s(c,K.gold,1.6);c.beginPath();c.moveTo(1.8,sho+1);c.lineTo(1.8,hip+4);wC_s(c,K.gold,1.4);c.beginPath();c.moveTo(3.4,sho+1.6);c.quadraticCurveTo(7.4,(sho+hip)/2,6.4,hip+4);wC_s(c,'rgba(10,20,60,.3)',2);
  rr(c,-6.8,hip-2,13.6,2.8,1);fs(c,'#4a3020',OUT,1);
  /* arms: hands where the pose puts them */
  const SN=[-1.6,sho+1.6],SF=[2.2,sho+.8];let HN,HF;
  if(pose==='winch'){HN=[10+Math.cos(g)*3,sho+10+Math.sin(g)*4];HF=[11+Math.cos(g+.6)*3,sho+7+Math.sin(g+.6)*4]}
  else if(pose==='mallet'){const a=lerp(-2.3,.25,k);HN=[SN[0]+Math.cos(a)*10,SN[1]+Math.sin(a)*10];HF=[HN[0]-Math.cos(a)*2.4,HN[1]-Math.sin(a)*2.4]}
  else if(pose==='cheer'){const w=Math.sin(t*9)*1.5;HN=[-5+w,sho-13];HF=[7-w,sho-14]}
  else{HN=[-2.4,hip+1];HF=[6,hip]}
  const arm=(S,H,col,bx,by)=>{const E=rl_ik(S[0],S[1],H[0],H[1],6.6,6.4,bx,by);c.beginPath();c.moveTo(S[0],S[1]);c.lineTo(E[0],E[1]);c.lineTo(H[0],H[1]);wC_s(c,OUT,5);wC_s(c,col,3.2)};
  arm(SF,HF,K.tunicD,.3,1);ell(c,HF[0],HF[1],1.9,1.9);fs(c,K.skin,OUT,.9);
  if(pose==='mallet'){const a=lerp(-2.3,.25,k),ca=Math.cos(a),sa=Math.sin(a),T=[HN[0]+ca*13,HN[1]+sa*13];c.beginPath();c.moveTo(HN[0]-ca*3,HN[1]-sa*3);c.lineTo(T[0],T[1]);wC_s(c,OUT,3);wC_s(c,K.oakL,1.6);
    c.save();c.translate(T[0],T[1]);c.rotate(a);rr(c,-2.4,-4.4,5.6,8.8,1.4);fs(c,K.oak,OUT,1.1);c.restore()}
  /* the head: a face, a red cap with a tail (or a kettle hat) */
  const hx=1.6,hy=sho-5.4;c.beginPath();c.moveTo(hx-3.4,hy+4.8);c.quadraticCurveTo(hx-5.2,hy,hx-3.8,hy-3.4);c.quadraticCurveTo(hx-1,hy-6,hx+3.2,hy-4.6);c.quadraticCurveTo(hx+5.4,hy-2.6,hx+5.2,hy);c.lineTo(hx+6.8,hy+1.6);c.lineTo(hx+5.2,hy+2.4);c.quadraticCurveTo(hx+5,hy+5,hx+1.6,hy+5.4);c.closePath();fs(c,K.skin,OUT,1.1);
  sx5_dots(c,[[hx+3.1,hy-.8,.75,.9]],'#1b1020');if(pose==='cheer'){c.beginPath();c.ellipse(hx+4,hy+3,1.2,1,0,0,TAU);wC_f(c,'#5a1a14')}
  c.beginPath();c.moveTo(hx-2,hy+2.6);c.quadraticCurveTo(hx+1,hy+6,hx+4.6,hy+4);c.lineTo(hx+4.4,hy+2.6);c.quadraticCurveTo(hx+2,hy+3.6,hx-.4,hy+1.4);c.closePath();wC_f(c,hat?'#6b4426':'#a8743c');
  if(hat){c.beginPath();c.moveTo(hx-4.6,hy-1.8);c.bezierCurveTo(hx-4.6,hy-8,hx+6.2,hy-8,hx+6.2,hy-1.8);c.closePath();fs(c,K.steel,OUT,1.1);c.beginPath();c.moveTo(hx-7,hy-1.4);c.quadraticCurveTo(hx+.8,hy-3.6,hx+8.6,hy-1.4);c.lineTo(hx+8.4,hy-.4);c.quadraticCurveTo(hx+.8,hy-2.2,hx-6.8,hy-.4);c.closePath();fs(c,K.steelD,OUT,.9)}
  else{c.beginPath();c.moveTo(hx-4.6,hy-1.6);c.quadraticCurveTo(hx-4,hy-7.4,hx+1.4,hy-7);c.quadraticCurveTo(hx+5.6,hy-6.4,hx+5.4,hy-2.4);c.quadraticCurveTo(hx+.4,hy-3.6,hx-4.6,hy-1.6);c.closePath();fs(c,K.cap,OUT,1.1);
    c.beginPath();c.moveTo(hx-3,hy-6);c.quadraticCurveTo(hx-8,hy-6,hx-8.6,hy-1.6);c.lineTo(hx-6.6,hy-2.6);c.quadraticCurveTo(hx-6,hy-4.6,hx-2.4,hy-4.4);c.closePath();fs(c,K.cap,OUT,1)}
  arm(SN,HN,K.tunic,-.3,1);ell(c,HN[0],HN[1],2,2);fs(c,K.skin,OUT,.9);
  c.restore();c.restore()}
/* the King's standard at the back corner of the platform (clear of the arm's sweep): the pole (still), a blue gonfalon with three tails (live) */
const wC_TSD={x:-98,y0:-12,y1:-154,bar:-148,w:16,h:31};
function wC_tbPole(c,K){const S=wC_TSD;rl_beams(c,[S.x,S.y0,S.x,S.y1],2.2,K.oakD,K.oakL);poly(c,[S.x-3.6,S.y0+1.6,S.x+3.6,S.y0+1.6,S.x+3,S.y0-4,S.x-3,S.y0-4]);fs(c,K.st3,OUT,1.1);rl_lines(c,[S.x-1.6,S.y0-10,S.x+1.6,S.y0-10,S.x-1.6,S.y0-26,S.x+1.6,S.y0-26],OUT,2.4);rl_lines(c,[S.x-1.6,S.y0-10,S.x+1.6,S.y0-10,S.x-1.6,S.y0-26,S.x+1.6,S.y0-26],K.gold,1.1);rl_beams(c,[S.x-1,S.bar,S.x+S.w+1.4,S.bar],1.3,K.oakD);
  rl_lines(c,[S.x,S.bar+6,S.x+5,S.bar],OUT,2.2);rl_lines(c,[S.x,S.bar+6,S.x+5,S.bar],K.iron,1);ell(c,S.x,S.y1-1.6,2.3,2.3);fs(c,K.gold,OUT,1);ell(c,S.x+S.w+1.6,S.bar,1.3,1.3);fs(c,K.gold,OUT,.8)}
function wC_tbStandard(c,t,K){const S=wC_TSD,x0=S.x+1,x1=S.x+S.w,y=S.bar+1.2,h=S.h,a=Math.sin(t*1.3)*1.1,b=Math.sin(t*2.2+1)*.7;
  const P=[[x0,y],[x1,y],[x1+a*.5,y+h*.72+b*.4],[x1-1.6+a,y+h+b],[x0+(x1-x0)*.66+a*.8,y+h*.8],[x0+(x1-x0)*.5+a,y+h+1.4+b*.6],[x0+(x1-x0)*.34+a*.8,y+h*.8],[x0+1.6+a,y+h+b],[x0+a*.5,y+h*.72+b*.4]];
  c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();fs(c,K.bl,OUT,1.4);
  c.save();c.clip();c.beginPath();c.moveTo(x0+1.6,y);c.lineTo(x0+1.6+a*.5,y+h*.74+b*.4);c.moveTo(x1-1.6,y);c.lineTo(x1-1.6+a*.5,y+h*.74+b*.4);c.moveTo(x0,y+1.4);c.lineTo(x1,y+1.4);wC_s(c,K.gold,1.5);
  c.beginPath();c.moveTo(x1-4,y);c.lineTo(x1-4+a*.6,y+h);c.lineTo(x1+4,y+h);c.lineTo(x1+4,y);c.closePath();wC_f(c,'rgba(10,20,60,.25)');c.restore();
  sx5_crown(c,(x0+x1)/2+a*.3,y+h*.36+b*.2,8.4,K.gold);sx5_dots(c,[[(x0+x1)/2+a*.4,y+h*.56+b*.3,1.1]],K.gold)}
/* the round stones piled on the platform at the front */
function wC_tbPile(c,K,x,y){const S=[[0,0],[9,0],[18,0],[27,0],[4.5,-7.4],[13.5,-7.4],[22.5,-7.4],[9,-14.6],[18,-14.6],[13.5,-21.6]];
  for(const s of S){ell(c,x+s[0],y+s[1],4.8,4.4);fs(c,K.rock,OUT,1.3)}sx5_dots(c,S.map(s=>[x+s[0]-1.6,y+s[1]-1.6,1.6,1.1]),K.rockL);
  c.beginPath();for(const s of S){c.moveTo(x+s[0]+4.2,y+s[1]+1);c.arc(x+s[0],y+s[1],4.2,.25,1.6)}wC_s(c,'rgba(60,55,50,.4)',1.1)}
function wC_trebuchet(c,st){const K=wC_TK,T=wC_TB,t=st.t||0,fire=clamp(st.fire||0,0,1),pw=clamp(st.pw||0,0,1),q=st.q||{},arm=clamp(+q.arm||0,0,1);
  /* which way the arm is moving: up in the throw or down under the winch */
  let dir=fire>.3?1:-1;if(q&&typeof q==='object'){let m=wC_TM.get(q);if(!m){m={a:arm,d:dir};wC_TM.set(q,m)}if(arm>m.a+1e-4)m.d=1;else if(arm<m.a-1e-4)m.d=-1;m.a=arm;dir=m.d}
  if(arm<=0)dir=-1;if(arm>=1)dir=1;
  const winching=dir<0&&arm>.004&&arm<1,th=wC_tbTheta(arm),cheer=pw>0&&!(dir>0&&arm>0&&arm<1);
  c.save();c.lineJoin='round';c.lineCap='round';
  tw_still(c,'wC_tb1',c=>{c.lineJoin='round';c.lineCap='round';wC_tbPlatform(c,K);wC_tbPole(c,K);wC_aframe(c,T.F[0],T.F[1],true,K);
    /* the axle across between the frames */
    wC_beam(c,T.N[0]+T.F[0],T.N[1]+T.F[1]+2,T.N[0],T.N[1]+2,5,K.iron,K.ironL,false,K);
    /* the far windlass wheel, the drum */
    wC_tbWheel(c,T.wx+T.F[0],T.wy+T.F[1],.4,true,K);rl_beams(c,[T.wx-2,-11,T.wx+2,T.wy,T.wx+T.F[0]+2,-11+T.F[1],T.wx+T.F[0]+2,T.wy+T.F[1]],3,K.oakD);rl_beams(c,[T.wx,T.wy,T.wx+T.F[0],T.wy+T.F[1]],7,K.oak,K.oakL);
    /* the trigger post with its iron hook */
    wC_beam(c,T.tx,-9,T.tx,-26,4,K.oakD,K.oakL,false,K);rl_lines(c,[T.tx,-25,T.tx+5,-23,T.tx+5,-23,T.tx+5,-19],OUT,2.6);rl_lines(c,[T.tx,-25,T.tx+5,-23,T.tx+5,-23,T.tx+5,-19],K.ironL,1.2);
    /* a coil of rope, a bucket of grease */
    c.beginPath();for(const r of[[6,2.4],[4.4,1.7],[2.8,1.1]]){c.moveTo(-30+r[0],-12);c.ellipse(-30,-12,r[0],r[1],0,0,TAU)}wC_s(c,OUT,2.6);wC_s(c,K.rope,1.2);
    poly(c,[64,-20,71,-20,70,-12,65,-12]);fs(c,K.oakD,OUT,1.2);ell(c,67.5,-20,3.5,1.2);fs(c,'#3a3028',OUT,.9);rl_lines(c,[64.6,-17,70.4,-17],K.iron,1)});
  /* live: the King's standard; the counterweight hanging from the short end, the arm, the sling and its stone, the winch's rope */
  wC_tbStandard(c,t,K);
  const hx=T.P[0]-Math.cos(th)*T.L2,hy=T.P[1]-Math.sin(th)*T.L2;let rest=null;wC_tbBox(c,hx,hy,K);
  const AB=wC_tbArm(c,th,K),B=AB.B;
  /* the great stone: while the power is on, while the game holds it waiting (q.big) and through its own throw (q.isBig) */
  {let ph,r=0,open=false;const big=pw>0||!!q.big||(!!q.isBig&&dir>0&&arm>0&&arm<.75);
    if(dir>0&&arm>0){ph=wC_tbSling(arm);if(arm<.75)r=big?7.4:4.6;else open=true}
    else{const sw=Math.sin(t*1.6)*.12;ph=arm<.12?lerp(.05,Math.PI/2+sw,arm/.12):Math.PI/2+sw;if(arm<.02)r=big?7.4:4.6;open=arm>.02}
    if(arm<.02&&dir<0)rest=[B,ph,r,open,big];else wC_tbSlingDraw(c,B,ph,r,open,K,big);
    if(dir>0&&arm>.75&&arm<.95){const u=(arm-.75)/.2;c.beginPath();const a0=wC_tbSling(.75);for(let i=0;i<3;i++){const p=[B[0]+Math.cos(a0+i*.3)*T.SL*(1.1+u),B[1]+Math.sin(a0+i*.3)*T.SL*(1.1+u)];c.moveTo(p[0]+3,p[1]);c.lineTo(p[0]+14,p[1]-4)}wC_s(c,'rgba(255,255,255,'+(.6*(1-u)).toFixed(2)+')',1.2)}}
  /* the winch rope: hooked to the arm while it is down or coming down, slack on the ground in the throw */
  {const R0=[T.wx,T.wy-3],hk=[lerp(T.P[0],B[0],.86),lerp(T.P[1],B[1],.86)];c.beginPath();if(dir<0||arm<=0){c.moveTo(R0[0],R0[1]);c.quadraticCurveTo((R0[0]+hk[0])/2,Math.max(R0[1],hk[1])+(winching?2:6),hk[0],hk[1])}else{c.moveTo(R0[0],R0[1]);c.quadraticCurveTo(-74,-8,-58,-12)}wC_s(c,OUT,2.2);wC_s(c,K.rope,1)}
  tw_still(c,'wC_tb2',c=>{c.lineJoin='round';c.lineCap='round';wC_aframe(c,0,0,false,K)});
  if(rest)wC_tbSlingDraw(c,rest[0],rest[1],rest[2],rest[3],K,rest[4]);
  /* the near windlass wheel turning while they winch; the crew */
  const rot=arm*-26;wC_tbWheel(c,T.wx,T.wy,rot,false,K);
  wC_tbMan(c,-74,-10,-1,cheer?'cheer':winching?'winch':'idle',-rot*.5+Math.PI,0,t,K,false);
  {let k=0;if(dir>0&&arm>0)k=1;else if(fire>.6)k=1;else if(arm<.02&&!cheer){const ph=t%3.2;k=0}wC_tbMan(c,-59,-10,1,cheer?'cheer':arm<.02||dir>0?'mallet':'idle',0,k,t+.7,K,true)}
  /* a little pennant of the King on the far frame's apex */
  {const x=T.N[0]+T.F[0],y=T.N[1]+T.F[1]-2;rl_beams(c,[x,y,x,y-14],1.3,K.oakD);ell(c,x,y-14.6,1.5,1.5);fs(c,K.gold,OUT,.8);flag(c,x,y-14,t,K.bl,13,6)}
  tw_still(c,'wC_tb3',c=>{c.lineJoin='round';c.lineCap='round';wC_tbPile(c,K,46,-13)});
  if(pw>0&&cheer){for(let i=0;i<3;i++){const u=(((t*.8+i/3)%1)+1)%1;sx5_dots(c,[[-70+i*12+Math.sin(t*3+i)*3,-50-u*20,1.4*(1-u)]],'rgba(255,230,140,'+(1-u).toFixed(2)+')')}}
  c.restore()}
TOWER_ART.trebuchet=function(c,l,st){wC_trebuchet(c,st||{})};DTOWER_ART.trebuchet=TOWER_ART.trebuchet;
/* the ruin: near frame fallen, far one charred and leaning, the arm snapped, the counterweight box smashed, the windlass broken.
   Live: the pennant in tatters, a wisp of smoke */
function wC_tbRuin(c,st){const K=wC_TK,T=wC_TB,t=st.t||0;c.save();c.lineJoin='round';c.lineCap='round';
  sx5_memo(c,'wC_tbR',[-108,-118,98,32],c=>{c.lineJoin='round';c.lineCap='round';wC_tbPlatform(c,K);
    /* the King's standard snapped: the stump of its pole at the back corner, splintered and scorched, a rag of the gonfalon caught on it */
    {const x=wC_TSD.x;rl_beams(c,[x,-12,x+1.6,-62],2,K.oakD);c.beginPath();c.moveTo(x+.2,-60.6);c.lineTo(x-1.6,-67);c.moveTo(x+1.6,-61.6);c.lineTo(x+2.4,-69.6);c.moveTo(x+2.8,-60.8);c.lineTo(x+5,-65);wC_s(c,OUT,2.2);wC_s(c,'#e2b884',1);
      c.beginPath();c.moveTo(x-.6,-62);c.lineTo(x+2.6,-50);wC_s(c,'rgba(16,10,8,.55)',3);
      poly(c,[x+1.2,-49,x+9.4,-47.4,x+8.2,-40.6,x+10.4,-33.6,x+6,-36.4,x+4.2,-30.4,x+2,-38.6]);fs(c,K.blD,OUT,1.2);c.beginPath();c.moveTo(x+1.6,-47.6);c.lineTo(x+9,-46);wC_s(c,'#9a8448',1.1);
      c.beginPath();c.moveTo(x+4.2,-30.4);c.lineTo(x+6,-36.4);c.lineTo(x+10.4,-33.6);c.lineTo(x+9.2,-38);c.lineTo(x+3.6,-37);c.closePath();wC_f(c,'rgba(16,10,8,.5)')}
    c.fillStyle='rgba(30,22,18,.35)';c.beginPath();c.ellipse(6,-14,44,7,0,0,TAU);c.fill();
    /* the far frame, charred, its apex with the axle still in its bearing */
    c.save();c.translate(T.F[0]+10,-18);c.rotate(.06);c.translate(-T.F[0]-10,18);wC_aframe(c,T.F[0],T.F[1],true,K);
    {const N=[T.N[0]+T.F[0],T.N[1]+T.F[1]];c.beginPath();c.moveTo(-24+T.F[0],-15+T.F[1]);c.lineTo(lerp(-24+T.F[0],N[0],.55),lerp(-15+T.F[1],N[1],.55));c.moveTo(44+T.F[0],-15+T.F[1]);c.lineTo(lerp(44+T.F[0],N[0],.4),lerp(-15+T.F[1],N[1],.4));wC_s(c,'rgba(16,10,8,.6)',4.6);
      c.beginPath();for(let i=0;i<6;i++){const u=.1+i*.08,x=lerp(-24+T.F[0],N[0],u),y=lerp(-15+T.F[1],N[1],u);c.moveTo(x-2,y);c.lineTo(x+1.6,y-1)}wC_s(c,'#0e0806',.8)}c.restore();
    /* the stub of the arm on the axle, splintered */
    {const P=[T.P[0]+8,T.P[1]-3],th=-2.25,ca=Math.cos(th),sa=Math.sin(th),px=-sa,py=ca,A=[P[0]-ca*20,P[1]-sa*20],B=[P[0]+ca*26,P[1]+sa*26];
      poly(c,[A[0]+px*4,A[1]+py*4,B[0]+px*3,B[1]+py*3,B[0]+ca*3+px*1,B[1]+sa*3+py*1,B[0]+ca*1-px*.5,B[1]+sa*1-py*.5,B[0]+ca*4-px*2,B[1]+sa*4-py*2,B[0]-px*3,B[1]-py*3,A[0]-px*4,A[1]-py*4]);fs(c,K.oakD,OUT,1.6);
      c.beginPath();c.moveTo(A[0]+px*2,A[1]+py*2);c.lineTo(B[0]+px*1.6,B[1]+py*1.6);wC_s(c,'rgba(255,220,170,.3)',.9);
      c.beginPath();c.moveTo(B[0]+px*2,B[1]+py*2);c.lineTo(B[0]+ca*6+px*1,B[1]+sa*6+py*1);c.moveTo(B[0],B[1]);c.lineTo(B[0]+ca*7.4,B[1]+sa*7.4);c.moveTo(B[0]-px*2,B[1]-py*2);c.lineTo(B[0]+ca*5-px*2.4,B[1]+sa*5-py*2.4);wC_s(c,OUT,2.2);wC_s(c,'#e2b884',1);
      for(const u of[-12,10]){poly(c,[P[0]+ca*u+px*4.4-ca,P[1]+sa*u+py*4.4-sa,P[0]+ca*u+px*4.4+ca,P[1]+sa*u+py*4.4+sa,P[0]+ca*u-px*4.4+ca,P[1]+sa*u-py*4.4+sa,P[0]+ca*u-px*4.4-ca,P[1]+sa*u-py*4.4-sa]);fs(c,K.iron,OUT,.9)}
      ell(c,P[0],P[1],4,4);fs(c,K.iron,OUT,1.3);ell(c,P[0],P[1],1.6,1.6);fs(c,K.gold,OUT,.8);
      /* the box's iron stirrup hanging empty off the short end */
      rl_lines(c,[A[0],A[1],A[0]-2,A[1]+9,A[0],A[1],A[0]+4,A[1]+8],OUT,2.8);rl_lines(c,[A[0],A[1],A[0]-2,A[1]+9,A[0],A[1],A[0]+4,A[1]+8],K.iron,1.3)}
    /* the counterweight box smashed on the platform, planks splayed, its stones rolled out */
    {const x=30,y=-12;poly(c,[x-14,y,x-12,y-13,x-6,y-9,x-2,y-17,x+4,y-10,x+10,y-15,x+14,y-4,x+15,y]);fs(c,K.bl,OUT,1.6);
      poly(c,[x-9,y-2,x-7,y-8,x+1,y-11,x+8,y-6,x+9,y-1]);wC_f(c,'#1c1418');
      sx5_lumps(c,[[x-3,y-4,4],[x+4,y-5,3.6]],K.rockD,1.2,90);
      for(const p of[[x-16,y+1,-.5],[x+15,y+1,.6],[x+2,y+2,.1]]){c.save();c.translate(p[0],p[1]);c.rotate(p[2]);rr(c,-7,-1.6,14,3.2,.6);fs(c,K.bl,OUT,1.1);c.beginPath();c.moveTo(-6,-.4);c.lineTo(6,-.4);wC_s(c,K.gold,.8);c.restore()}
      /* the crest board fallen against it */
      c.save();c.translate(x-20,y-4);c.rotate(-.4);c.beginPath();c.moveTo(-5,-5);c.lineTo(5,-5);c.lineTo(5,1);c.quadraticCurveTo(4.4,4.6,0,6.4);c.quadraticCurveTo(-4.4,4.6,-5,1);c.closePath();fs(c,K.gold,OUT,1.1);c.beginPath();c.moveTo(-3.6,-3.6);c.lineTo(3.6,-3.6);c.lineTo(3.6,.8);c.quadraticCurveTo(3.2,3.4,0,4.6);c.quadraticCurveTo(-3.2,3.4,-3.6,.8);c.closePath();wC_f(c,K.blD);sx5_crown(c,0,-.4,5,'#b8963c');c.beginPath();c.moveTo(-4,-4);c.lineTo(1,0);c.lineTo(-1,4);wC_s(c,'#1c1418',.9);c.restore()}
    const R=[[52,-6],[60,-3],[14,-4],[44,1],[68,2],[4,2]];for(const r of R){ell(c,r[0],r[1],4.6,4.2);fs(c,K.rock,OUT,1.3)}sx5_dots(c,R.map(r=>[r[0]-1.5,r[1]-1.5,1.5,1]),K.rockL);
    /* the near frame fallen: a leg across the platform, the other snapped and leaning, the tie on the ground */
    wC_beam(c,-26,-6,40,-20,5.6,K.bl,K.blL,false,K);wC_beam(c,48,-11,34,-46,5.6,K.bl,K.blL,false,K);
    c.beginPath();c.moveTo(32.6,-46);c.lineTo(33.4,-52);c.moveTo(34.6,-46.4);c.lineTo(37.4,-50.6);c.moveTo(36,-44.6);c.lineTo(38.6,-46.2);wC_s(c,OUT,2.2);wC_s(c,'#e2b884',1);
    wC_beam(c,-14,2,24,-2,4.4,K.blD,null,true,K);
    {const g=c.createLinearGradient(-26,0,40,0);g.addColorStop(0,'rgba(20,14,12,.5)');g.addColorStop(.5,'rgba(20,14,12,0)');g.addColorStop(1,'rgba(20,14,12,.4)');c.fillStyle=g;c.beginPath();c.moveTo(-28,-9);c.lineTo(40,-23);c.lineTo(41,-17);c.lineTo(-25,-3);c.closePath();c.fill()}
    /* the long piece of the arm on the platform, its gold cap, the sling wound round it */
    {const A=[-92,-12],B=[-30,-20];wC_beam(c,A[0],A[1],B[0],B[1],4.2,K.oakD,'rgba(255,220,170,.3)',false,K);c.beginPath();c.moveTo(B[0],B[1]-2);c.lineTo(B[0]+6,B[1]-3);c.moveTo(B[0],B[1]);c.lineTo(B[0]+7,B[1]+1);c.moveTo(B[0]-1,B[1]+2);c.lineTo(B[0]+4,B[1]+3);wC_s(c,OUT,2.2);wC_s(c,'#e2b884',1);
      poly(c,[A[0]-1,A[1]-2.4,A[0]+4,A[1]-3,A[0]+4.4,A[1]+1.6,A[0]-.6,A[1]+2.2]);fs(c,K.gold,OUT,1);
      c.beginPath();c.moveTo(-84,-15);for(let i=0;i<7;i++){const x=-84+i*4.6;c.quadraticCurveTo(x+2.3,-21+(i%2)*10,x+4.6,-14)}c.quadraticCurveTo(-48,-6,-56,-3);c.quadraticCurveTo(-64,0,-60,4);wC_s(c,OUT,2.2);wC_s(c,K.rope,1);
      c.save();c.translate(-58,4);c.rotate(.3);c.beginPath();c.moveTo(-5,-1.4);c.quadraticCurveTo(0,3,5,-1.4);c.lineTo(4,-2.4);c.quadraticCurveTo(0,1,-4,-2.4);c.closePath();fs(c,K.leather,OUT,1.1);c.restore()}
    /* the windlass wheel broken off its post, half its spokes gone */
    {const x=-90,y=-8;c.save();c.translate(x,y);c.scale(1,.5);c.beginPath();c.arc(0,0,8.4,-.4,3.4);wC_s(c,OUT,4.6);wC_s(c,K.oakD,2.6);c.beginPath();for(const a of[.2,1.4,2.6]){c.moveTo(0,0);c.lineTo(Math.cos(a)*11.4,Math.sin(a)*11.4)}wC_s(c,OUT,3.4);wC_s(c,K.oak,1.6);c.restore()}
    rl_beams(c,[T.wx-2,-11,T.wx+1,-25],3,K.oakD);
    /* the stone pile half scattered, ash and charred splinters */
    wC_tbPile(c,K,60,-14);
    c.fillStyle='rgba(60,54,50,.3)';c.beginPath();c.ellipse(-40,-12,16,3.4,0,0,TAU);c.fill();
    wC_charBeam(c,-50,-14,-34,-18,3,51);wC_charBeam(c,-6,-20,8,-26,2.6,57);
    sx5_blobs(c,[[-98,-1,2.6,1.6],[74,-1,2.2,1.4]],'#6f8a3a',1.4)});
  /* live: the King's pennant in tatters on the far frame, a wisp of smoke from the charred leg */
  {const x=T.N[0]+T.F[0]+10,y=T.N[1]+T.F[1]+2;rl_beams(c,[x,y,x+2,y-12],1.3,K.oakD);const fl=[];for(let i=0;i<=5;i++){const u=i/5,w=Math.sin(t*4.4-u*4)*1.8*u;fl.push([x+2+u*12,y-12+w])}
    c.beginPath();c.moveTo(fl[0][0],fl[0][1]);for(const p of fl)c.lineTo(p[0],p[1]);c.lineTo(fl[5][0]-2,fl[5][1]+2.4);c.lineTo(fl[3][0],fl[3][1]+3.4);c.lineTo(fl[2][0],fl[2][1]+5.6);c.lineTo(fl[0][0],fl[0][1]+5.4);c.closePath();fs(c,K.bl,OUT,1.2);
    c.beginPath();c.moveTo(fl[0][0],fl[0][1]+1.2);c.lineTo(fl[3][0],fl[3][1]+1.2);wC_s(c,K.gold,1)}
  wC_wisp(c,4,-16,t,3,.9,'170,164,156',.22);
  c.restore()}
RUIN_ART.trebuchet=function(c,st){wC_tbRuin(c,st||{})};

/* =====================================================================================================
   4. The Free Company's hired men: TROOP_ART.sellsword and TROOP_ART.xbow (DTROOP_ART the same: the side stages are the living world).
      Origin = between the feet, facing right, with the rangers' proportions, outline and light (the shared rl_ / my_ helpers of 0470 and 0471).
      The sellsword (drawn 1.14x): a two-handed sword carried on the shoulder walking, held in guard standing; k: wind-up, sweep, follow-through.
      The crossbowman: s = {aim, draw, shot}; while s.draw runs 0..1 he spans it with a cranequin, lays a bolt and raises it; s.shot is the
      loose and the kick. The bolt lies along s.aim through RSHO, its tip at RSHO + rotate(aim)*(RBOW - RSHO), as the rangers' arrow.
   ===================================================================================================== */
const wC_LK={skin:'#ecb98f',skinD:'#bf8460',beard:'#7a4a24',beardD:'#4e2e14',blk:'#26222c',blkL:'#4a4454',gold:'#e8c04a',goldD:'#a87c22',goldL:'#fff0a8',
  steel:'#d3dae5',steelD:'#97a1b2',steelDD:'#68728a',steelL:'#f8fafd',red:'#c8443a',redD:'#8c2a26',belt:'#4a2e18',shoe:'#2e2630',grip:'#5a3420',leather:'#7a4a24',
  plume1:'#f6f2e8',plume2:'#c8443a',plume3:'#e8c04a',velvet:'#2a2430',velvetL:'#4e4658',wood:'#7a4a24',woodL:'#b07a44',string:'rgba(250,244,228,.95)',D:false};
/* a puffed, slashed sleeve along the segment a->b: a black puff, gold showing through three slashes */
function wC_puff(c,a,b,w,K){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,px=-uy,py=ux,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
  c.beginPath();c.ellipse(mx,my,l/2+1.2,w,Math.atan2(dy,dx),0,TAU);fs(c,K.blk,OUT,1.2);
  c.beginPath();for(const s of[-.32,0,.32]){const x=mx+ux*l*s,y=my+uy*l*s;c.moveTo(x+px*w*.7-ux*.4,y+py*w*.7-uy*.4);c.quadraticCurveTo(x+ux*.9,y+uy*.9,x-px*w*.7-ux*.4,y-py*w*.7-uy*.4)}rl_S(c,K.gold,1.3);
  c.beginPath();c.moveTo(mx-ux*l*.3+px*w*.55,my-uy*l*.3+py*w*.55);c.lineTo(mx+ux*l*.3+px*w*.6,my+uy*l*.3+py*w*.6);rl_S(c,'rgba(255,255,255,.18)',1)}
/* the two-handed sword: near hand H by the cross, angle ang; a long blade with a fuller, a leather ricasso with parrying lugs, curled quillons, a long grip */
function wC_zwei(c,H,ang,K){const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,P=(u,v)=>[H[0]+ca*u+px*v,H[1]+sa*u+py*v];
  const a=P(2.4,1.7),b=P(2.4,-1.7),r0=P(8.6,1.5),r1=P(8.6,-1.5),e0=P(33,1.25),e1=P(33,-1.25),tp=P(37,0);
  poly(c,[a[0],a[1],r0[0],r0[1],e0[0],e0[1],tp[0],tp[1],e1[0],e1[1],r1[0],r1[1],b[0],b[1]]);fs(c,K.steel,OUT,1.1);
  {const f0=P(10,0),f1=P(30,0);c.beginPath();c.moveTo(f0[0],f0[1]);c.lineTo(f1[0],f1[1]);rl_S(c,K.steelD,.8);const h0=P(11,-.9),h1=P(31,-.7);c.beginPath();c.moveTo(h0[0],h0[1]);c.lineTo(h1[0],h1[1]);rl_S(c,K.steelL,.6)}
  {const g0=P(2.8,0),g1=P(8,0);c.beginPath();c.moveTo(g0[0],g0[1]);c.lineTo(g1[0],g1[1]);rl_S(c,OUT,4.2);rl_S(c,K.leather,2.6)}
  {const l0=P(8.6,2.4),l1=P(8.6,-2.4),l2=P(7.2,3.6),l3=P(7.2,-3.6);c.beginPath();c.moveTo(l2[0],l2[1]);c.lineTo(l0[0],l0[1]);c.moveTo(l3[0],l3[1]);c.lineTo(l1[0],l1[1]);rl_S(c,OUT,2.6);rl_S(c,K.steelD,1.2)}
  {const q0=P(1.8,5.6),q1=P(1.8,-5.6),q2=P(4,6.6),q3=P(4,-6.6);c.beginPath();c.moveTo(q2[0],q2[1]);c.quadraticCurveTo(q0[0],q0[1],P(1.8,0)[0],P(1.8,0)[1]);c.quadraticCurveTo(q1[0],q1[1],q3[0],q3[1]);rl_S(c,OUT,3.2);rl_S(c,K.gold,1.6)}
  {const g0=P(1.2,0),g1=P(-8.2,0);c.beginPath();c.moveTo(g0[0],g0[1]);c.lineTo(g1[0],g1[1]);rl_S(c,OUT,3.8);rl_S(c,K.grip,2.3);const w=[];for(let u=0;u>-8;u-=1.6){const p0=P(u,-1.1),p1=P(u-.8,1.1);w.push(p0[0],p0[1],p1[0],p1[1])}rl_lines(c,w,'#3a2010',.6)}
  {const m=P(-9.4,0);ell(c,m[0],m[1],2,2);fs(c,K.gold,OUT,1);sx5_dots(c,[[m[0]-.6,m[1]-.6,.6]],K.goldL)}}
function wC_sellsword(c,a,k,t){const K=wC_LK;a=a||0;k=clamp(k||0,0,1);t=t||0;
  /* the grip (near hand H) and the blade's angle through the blow; walking carries it on the shoulder */
  const walk=a!==0&&k===0;
  const S=my_key(k,[[0,9,-23,-1.42,0],[.26,-3.6,-38,-2.75,-.6],[.48,13.4,-27,-.12,2.2],[.64,11,-18.6,.78,1.6],[1,9,-23,-1.42,0]]);
  let Hx=S[0],Hy=S[1],ang=S[2];const lunge=Math.max(0,S[3])/2;
  if(walk){Hx=6.6;Hy=-27;ang=-2.55+Math.sin(a)*.05}
  else if(k===0){ang+=Math.sin(t*1.6)*.03}
  c.save();c.scale(1.14,1.14);
  const Q=my_pose(a,t,lunge),sho=Q.sho,hip=Q.hip,bob=Q.bob;
  c.translate(S[3]*.7,0);c.lineCap='round';c.lineJoin='round';
  const SF=[2.2,sho-.4],SN=[-1.8,sho+.9],ca=Math.cos(ang),sa=Math.sin(ang),H=my_reach(SN[0],SN[1],Hx,Hy+bob,15.4),F=[H[0]-ca*5.6,H[1]-sa*5.6],Fr=my_reach(SF[0],SF[1],F[0],F[1],13.6);
  /* legs: pluderhose puffed at the thigh, one leg black and one gold, slashed; cow-mouth shoes */
  {const L=Q.L;c.beginPath();for(const l of L){c.moveTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,6.2);
    c.beginPath();c.moveTo(L[0][2],L[0][3]);c.lineTo(L[0][4],L[0][5]);rl_S(c,K.gold,3.8);c.beginPath();c.moveTo(L[1][2],L[1][3]);c.lineTo(L[1][4],L[1][5]);rl_S(c,K.blk,3.8);
    rl_lines(c,[lerp(L[0][2],L[0][4],.3)-1.6,lerp(L[0][3],L[0][5],.3),lerp(L[0][2],L[0][4],.3)+1.6,lerp(L[0][3],L[0][5],.3)+.6,lerp(L[1][2],L[1][4],.3)-1.6,lerp(L[1][3],L[1][5],.3),lerp(L[1][2],L[1][4],.3)+1.6,lerp(L[1][3],L[1][5],.3)+.6],K.red,1.3);
    for(let i=0;i<2;i++){const l=L[i];wC_puff(c,[l[0],l[1]+1],[l[2],l[3]],3.4,i?K:Object.assign({},K,{blk:K.gold,gold:K.blk}))}
    c.beginPath();for(const b of Q.B){const fx=b[0],fy=b[1];c.moveTo(fx-2.6,fy-3.6);c.lineTo(fx+2,fy-3.8);c.quadraticCurveTo(fx+6.6,fy-3.4,fx+6.6,fy-.6);c.quadraticCurveTo(fx+6.6,fy,fx+5.6,fy);c.lineTo(fx-2.8,fy);c.closePath()}fs(c,K.shoe,OUT,1.2);
    c.beginPath();for(const b of Q.B){rl_ml(c,b[0]-2.4,b[1]-3.2,b[0]+2,b[1]-3.4)}rl_S(c,'#5a4a60',1)}
  /* the far arm, its puffed sleeve, the far hand toward the pommel */
  {const E=rl_ik(SF[0],SF[1],Fr[0],Fr[1],6.9,6.8,-.3,1);wC_puff(c,SF,E,3,K);c.beginPath();c.moveTo(E[0],E[1]);c.lineTo(Fr[0],Fr[1]);rl_S(c,OUT,5.2);rl_S(c,K.blk,3.2)}
  /* the doublet showing at the neck and the arm holes; the breastplate (a peascod), the tassets over the hips; a sash; the katzbalger */
  c.beginPath();c.moveTo(-7.4,sho+.6);c.quadraticCurveTo(-9.2,(sho+hip)/2,-7.6,hip+1);c.lineTo(7.4,hip+1);c.quadraticCurveTo(9.4,(sho+hip)/2+1,7.6,sho+1);c.quadraticCurveTo(0,sho-1.8,-7.4,sho+.6);c.closePath();fs(c,K.blk,OUT,1.5);
  c.beginPath();c.moveTo(-6,sho+1.6);c.quadraticCurveTo(-7.4,(sho+hip)/2,-6.4,hip-1);c.lineTo(5.6,hip-1);c.quadraticCurveTo(9.2,(sho+hip)/2+2.4,6.8,sho+2);c.quadraticCurveTo(.4,sho-.2,-6,sho+1.6);c.closePath();fs(c,K.steel,OUT,1.4);
  c.beginPath();c.moveTo(1.8,sho+1);c.quadraticCurveTo(9.2,(sho+hip)/2+2.4,5.6,hip-1);c.lineTo(2.6,hip-1);c.quadraticCurveTo(5.6,(sho+hip)/2,1.8,sho+1);c.closePath();rl_F(c,'rgba(40,50,95,.25)');
  rl_lines(c,[-4.6,sho+3,-5.2,hip-3,1.2,sho+2.2,3.6,hip-2.6],K.steelL,1.1);c.beginPath();c.moveTo(-6.2,sho+3.4);c.quadraticCurveTo(0,sho+5.6,6.8,sho+3.6);rl_S(c,K.steelDD,.9);
  sx5_dots(c,[[-4.4,sho+2.4,.6],[0,sho+3.2,.6],[4.4,sho+2.8,.6]],K.gold);
  for(let i=0;i<2;i++){const y=hip+i*2.8;c.beginPath();c.moveTo(-7.2-Q.fl*.3*i,y);c.lineTo(7.2-Q.fl*.2*i,y);c.lineTo(7.6-Q.fl*.2*i,y+3.2);c.quadraticCurveTo(0,y+4.4,-7.6-Q.fl*.3*i,y+3.2);c.closePath();fs(c,i?K.steelD:K.steel,OUT,1.1)}
  rl_lines(c,[-6.6,hip-1.2,6.6,hip-1.2],OUT,3.4);rl_lines(c,[-6.6,hip-1.2,6.6,hip-1.2],K.red,2);rl_lines(c,[-6.4,hip-.4,-9.2,hip+5.6,-5.4,hip,-7.6,hip+6.4],K.red,1.6);
  c.beginPath();rl_ml(c,-3.4,hip+.4,-12.6-Q.fl*.4,hip+8.6);rl_S(c,OUT,3.6);rl_S(c,K.belt,2);c.beginPath();rl_ml(c,-2,hip-1.6,-4.8,hip+1.6);rl_S(c,OUT,3);rl_S(c,K.gold,1.4);
  /* the head: a morion with its comb and upswept brim, a great plume behind; a forked beard */
  const hx=2.2,hy=sho-6.6,blBack=Math.cos(ang)<-.35;
  c.save();c.translate(hx,hy);
  {const sw=Math.sin(t*3.1)*1.2+(Q.walk?Math.cos(a*2)*1:0);
    c.beginPath();c.moveTo(-3,-7.6);c.bezierCurveTo(-8,-17,-17,-15,-20+sw,-7+sw*.4);c.quadraticCurveTo(-15,-10,-12,-6.4);c.quadraticCurveTo(-11,-10.6,-7.6,-6.6);c.closePath();fs(c,K.plume1,OUT,1.2);
    c.beginPath();c.moveTo(-3.6,-8);c.bezierCurveTo(-7,-14,-13,-14,-16+sw*.8,-9.4+sw*.3);c.quadraticCurveTo(-11,-11,-6,-7);c.closePath();rl_F(c,K.plume2);
    c.beginPath();c.moveTo(-4,-8.4);c.quadraticCurveTo(-8,-12.4,-12+sw*.6,-11.4);rl_S(c,K.plume3,1.1);c.beginPath();c.moveTo(-6,-7);c.quadraticCurveTo(-12,-8,-17+sw,-6.6+sw*.3);rl_S(c,'rgba(120,110,100,.5)',.8)}
  my_head(c,{skin:K.skin,hair:K.beard,D:false},{brow:'#3a2010'});
  /* the beard: forked, the moustache */
  c.beginPath();c.moveTo(.2,1.8);c.quadraticCurveTo(1.4,6.8,4,9.4);c.lineTo(4.6,6.6);c.lineTo(6.4,8.8);c.quadraticCurveTo(7,5,6.2,2.6);c.quadraticCurveTo(3.6,4.2,2,1.4);c.closePath();fs(c,K.beard,OUT,1);
  c.beginPath();c.moveTo(4.2,2.6);c.quadraticCurveTo(6.6,1.8,8.6,3.6);c.quadraticCurveTo(6.6,3.2,4.6,3.6);c.closePath();rl_F(c,K.beardD);
  c.beginPath();c.moveTo(-6.4,-3.2);c.quadraticCurveTo(-6,-9,1,-9.6);c.quadraticCurveTo(7.4,-9.6,7.6,-3.4);c.closePath();fs(c,K.steel,OUT,1.3);
  c.beginPath();c.moveTo(-4.6,-8.4);c.quadraticCurveTo(-2,-14.6,1,-14.4);c.quadraticCurveTo(4.4,-14.2,5.8,-8.6);c.closePath();fs(c,K.steel,OUT,1.2);c.beginPath();c.moveTo(-2.6,-9);c.quadraticCurveTo(-.4,-13,1.2,-13);rl_S(c,K.steelL,.9);
  c.beginPath();c.moveTo(-10.4,-6.6);c.quadraticCurveTo(-7,-2.4,1,-3);c.quadraticCurveTo(8,-2.6,11.4,-6.8);c.quadraticCurveTo(9,-1,1,-1.4);c.quadraticCurveTo(-7,-1.2,-10.4,-6.6);c.closePath();fs(c,K.steelD,OUT,1.2);
  c.beginPath();c.moveTo(-9,-5.4);c.quadraticCurveTo(-4,-2.6,1,-2.4);rl_S(c,K.steelL,.8);c.beginPath();c.moveTo(1,-9.6);c.quadraticCurveTo(6.2,-9,7.4,-4);rl_S(c,'rgba(40,50,95,.25)',1.8);
  rl_ells(c,[[-3.6,-4.4,.5],[.8,-4.6,.5],[5,-4.2,.5]],K.gold);
  c.restore();
  if(blBack)wC_zwei(c,H,ang,K);
  ell(c,Fr[0],Fr[1],2.3,2.3);fs(c,K.leather,OUT,1);
  if(!blBack)wC_zwei(c,H,ang,K);
  if(k>.3&&k<.68)my_swish(c,SN[0]+1,SN[1]+1,36,ang-1.2,ang,false,1-Math.abs(k-.49)/.19);
  /* the near arm: a great puffed sleeve, the forearm, the gauntlet on the grip */
  {const E=rl_ik(SN[0],SN[1],H[0],H[1],8,7.6,-.6,1);wC_puff(c,[SN[0]-.6,SN[1]-.4],E,3.6,K);c.beginPath();c.moveTo(E[0],E[1]);c.lineTo(H[0],H[1]);rl_S(c,OUT,5.6);rl_S(c,K.blk,3.6);
    const m=[lerp(E[0],H[0],.5),lerp(E[1],H[1],.5)];c.beginPath();c.moveTo(m[0]-1,m[1]-1.4);c.lineTo(m[0]+1,m[1]+1.4);rl_S(c,K.gold,1.2);
    ell(c,H[0],H[1],2.5,2.4);fs(c,K.leather,OUT,1.1)}
  c.restore()}
TROOP_ART.sellsword=function(c,a,k,t,s){wC_sellsword(c,a||0,k||0,t||0)};DTROOP_ART.sellsword=TROOP_ART.sellsword;

/* the crossbow in its own frame: x along the stock from the butt (-10) to the stirrup (+19), the prod across at +13; pull 0..1 = the string from
   the prod back to the nut; bolt = a bolt laid in the groove; crank = the cranequin on the butt, its handle at angle crank */
function wC_xbowDraw(c,G,ang,pull,bolt,crank,K){const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,P=(u,v)=>[G[0]+ca*u+px*v,G[1]+sa*u+py*v];
  /* the stock (tiller): a dark wooden beam, its butt, the trigger lever below */
  {const p=[P(-10,1.6),P(-10,-1.8),P(14,-1.2),P(14,1.2),P(-1,2),P(-6,3.4),P(-10,3.2)];poly(c,[].concat(...p));fs(c,K.wood,OUT,1.2);const l0=P(-8.6,-.8),l1=P(12,-.6);c.beginPath();c.moveTo(l0[0],l0[1]);c.lineTo(l1[0],l1[1]);rl_S(c,K.woodL,.8)}
  {const t0=P(-3,2),t1=P(-6.4,5.6);c.beginPath();c.moveTo(t0[0],t0[1]);c.lineTo(t1[0],t1[1]);rl_S(c,OUT,2.2);rl_S(c,K.steelD,1)}
  /* the nut and its housing, the bolt clip */
  {const n=P(0,-1.4);ell(c,n[0],n[1],1.4,1.4);fs(c,K.steelD,OUT,.8)}
  /* the steel prod: thick in the middle, swept forward, bound to the stock; the stirrup in front */
  {const T0=P(11.2-0*pull,-9.4),C0=P(14.6,-5),M=P(13.6,0),C1=P(14.6,5),T1=P(11.2,9.4);c.beginPath();c.moveTo(T0[0],T0[1]);c.quadraticCurveTo(C0[0],C0[1],M[0],M[1]);c.quadraticCurveTo(C1[0],C1[1],T1[0],T1[1]);rl_S(c,OUT,4.2);rl_S(c,K.steel,2.4);
    c.beginPath();c.moveTo(T0[0],T0[1]);c.quadraticCurveTo(C0[0],C0[1],M[0],M[1]);rl_S(c,K.steelL,.7);
    const b0=P(12.6,-1.8),b1=P(14.6,1.8);c.beginPath();c.rect(Math.min(b0[0],b1[0]),Math.min(b0[1],b1[1]),Math.abs(b1[0]-b0[0]),Math.abs(b1[1]-b0[1]));rl_F(c,K.leather);
    const s0=P(14.6,-2.2),s1=P(19.4,-2.4),s2=P(19.4,2.4),s3=P(14.6,2.2);c.beginPath();c.moveTo(s0[0],s0[1]);c.lineTo(s1[0],s1[1]);c.quadraticCurveTo(P(21,0)[0],P(21,0)[1],s2[0],s2[1]);c.lineTo(s3[0],s3[1]);rl_S(c,OUT,2.4);rl_S(c,K.steelD,1.1);
    /* the string from the tips to where it is drawn */
    const nx=lerp(12.4,0,pull),N=P(nx,0);c.beginPath();c.moveTo(T0[0],T0[1]);c.lineTo(N[0],N[1]);c.lineTo(T1[0],T1[1]);rl_S(c,K.string,.9)}
  /* the bolt: a short thick shaft, leather vanes, a square steel head */
  if(bolt){const b0=P(.6,-.6),b1=P(17,-.6);c.beginPath();c.moveTo(b0[0],b0[1]);c.lineTo(b1[0],b1[1]);rl_S(c,OUT,2.6);rl_S(c,'#c99a5c',1.3);
    const h=[P(16,-2.2),P(18.5,-.6),P(16,1)];poly(c,[].concat(...h));fs(c,K.steelL,OUT,.7);const v=[P(.8,-.6),P(3.6,-2.8),P(5,-.6)];poly(c,[].concat(...v));rl_F(c,K.red)}
  /* the cranequin hooked on the butt: its box of gears, the rack along the stock, the crank */
  if(crank!=null){const r0=P(-11,-2.4),r1=P(lerp(12,1,pull),-2.6);c.beginPath();c.moveTo(r0[0],r0[1]);c.lineTo(r1[0],r1[1]);rl_S(c,OUT,2.6);rl_S(c,K.steelDD,1.2);
    const bx=P(-11.6,-1.6);ell(c,bx[0],bx[1],3,3);fs(c,K.steelD,OUT,1.1);const h=[bx[0]+Math.cos(crank)*5,bx[1]+Math.sin(crank)*5];c.beginPath();c.moveTo(bx[0],bx[1]);c.lineTo(h[0],h[1]);rl_S(c,OUT,2.4);rl_S(c,K.steelD,1.2);ell(c,h[0],h[1],1.4,1.4);fs(c,K.wood,OUT,.8)}}
function wC_xbowman(c,a,k,t,s){const K=wC_LK;a=a||0;k=clamp(k||0,0,1);t=t||0;
  let aim,draw,shot;
  if(s){aim=+s.aim||0;draw=clamp(+s.draw||0,0,1);shot=clamp(+s.shot||0,0,1)}
  else{const T=3.4,u=(((t%T)+T)%T)/T;aim=-.25+.12*Math.sin(t*.41);if(u<.5){draw=u/.5;shot=0}else if(u<.62){draw=1;shot=0}else if(u<.8){draw=0;shot=1-(u-.62)/.18}else{draw=0;shot=0}}
  aim=clamp(aim,-1.3,.8);
  /* the game runs s.draw 0 -> 1 over the last half second before the loose: he winds until .7, brings it up by .84 and holds his aim to the shot */
  const walk=a!==0,span=shot<=0&&draw>0&&draw<.7,raise=shot>0?1:draw>=.7?rl_e(Math.min(1,(draw-.7)/.14)):0,rec=shot>0?Math.sin(Math.min(1,shot)*Math.PI*.5)*2:0;
  /* where the crossbow is: at the port (unspanned), nose down at his foot (spanning), at the shoulder (aimed) */
  const port={G:[5,-19.5],ang:.42},down={G:[9,-24],ang:1.28},up={G:[RSHO[0],RSHO[1]],ang:aim-(shot>0?shot*.28:0)};
  let G,ang,pull,bolt,crank=null;
  if(shot>0){G=[up.G[0]-rec*Math.cos(aim),up.G[1]-rec*Math.sin(aim)];ang=up.ang;pull=0;bolt=false}
  else if(raise>0){G=[lerp(down.G[0],up.G[0],raise),lerp(down.G[1],up.G[1],raise)];ang=lerp(down.ang,up.ang,raise);pull=1;bolt=true}
  else if(span){const u=rl_e(Math.min(1,draw/.14));G=[lerp(port.G[0],down.G[0],u),lerp(port.G[1],down.G[1],u)];ang=lerp(port.ang,down.ang,u);pull=clamp((draw-.1)/.52,0,1);bolt=false;crank=draw*TAU*4}
  else{G=port.G.slice();ang=port.ang+(walk?Math.sin(a)*.04:Math.sin(t*1.5)*.02);pull=0;bolt=false}
  const lean=span?.12:0,Q=my_pose(a,t,0),sho=Q.sho,hip=Q.hip,bob=Q.bob;
  c.save();c.lineCap='round';c.lineJoin='round';c.translate(-swing(k)*1.2,0);
  if(!walk&&!span)G[1]+=bob;
  /* the pavise on his back: a tall board shield, black with a gold border and the company's coin, its strap */
  {c.save();c.translate(-6.6,-24+bob*.6);c.rotate(-.1+lean*.5);const w=8.4,h=17;c.beginPath();c.moveTo(-w,-h);c.quadraticCurveTo(0,-h-2.6,w,-h);c.lineTo(w*.9,h);c.lineTo(-w*.9,h);c.closePath();fs(c,K.blk,OUT,1.6);
    c.beginPath();c.moveTo(-w+1.4,-h+1.2);c.quadraticCurveTo(0,-h-1.2,w-1.4,-h+1.2);c.lineTo(w*.9-1.3,h-1.4);c.lineTo(-w*.9+1.3,h-1.4);c.closePath();rl_S(c,K.gold,1.3);
    c.beginPath();c.moveTo(1.2,-h-.8);c.lineTo(1.2,h);rl_S(c,'rgba(255,255,255,.12)',2.6);c.beginPath();c.moveTo(w*.5,-h);c.lineTo(w*.45,h);c.lineTo(w*.9,h);c.lineTo(w,-h);c.closePath();rl_F(c,'rgba(0,0,0,.25)');
    wC_coin(c,0,-2,4.6,{gold:K.gold,gold2:K.goldD,goldL:K.goldL});c.restore()}
  /* the legs: hose in black and gold, knee boots */
  c.save();c.translate(0,0);
  {const L=Q.L;c.beginPath();for(const l of L){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.lineTo(l[4],l[5])}rl_S(c,OUT,6.4);
    c.beginPath();c.moveTo(L[0][0],L[0][1]);c.lineTo(L[0][2],L[0][3]);c.lineTo(L[0][4],L[0][5]);rl_S(c,K.blk,4);c.beginPath();c.moveTo(L[1][0],L[1][1]);c.lineTo(L[1][2],L[1][3]);c.lineTo(L[1][4],L[1][5]);rl_S(c,K.gold,4)}
  my_boots(c,Q,'#4a2e18','#8f6038',7.4,.2);c.restore();
  c.save();c.translate(0,hip);c.rotate(lean);c.translate(0,-hip);
  /* the far arm (sleeve of the brigandine's arming coat) to where it holds the crossbow */
  const ca=Math.cos(ang),sa=Math.sin(ang),px=-sa,py=ca,BP=(u,v)=>[G[0]+ca*u+px*v,G[1]+sa*u+py*v];
  let HF,HN;
  if(shot>0||raise>0){HF=BP(8.6,2.2);HN=BP(-2.6,2.8)}
  else if(span){HF=BP(-2,1.2);const bx=BP(-11.6,-1.6),cr=crank||0;HN=[bx[0]+Math.cos(cr)*5,bx[1]+Math.sin(cr)*5]}
  else{HF=BP(8.4,1.8);HN=BP(-4.4,2.4)}
  const SF=[2.2,sho-.4],SN=[-1.8,sho+.9];
  my_arm(c,SF,my_reach(SF[0],SF[1],HF[0],HF[1],13.2),6.7,6.5,-.3,1,K.velvetL,3.6);
  /* the brigandine: black velvet studded with gold in rows, its skirt; a belt, a quiver of bolts on the hip */
  c.beginPath();c.moveTo(-6.8,sho+.6);c.quadraticCurveTo(-8.4,(sho+hip)/2,-7,hip+1);c.lineTo(-7.8-Q.fl*.6,hip+6.4);c.lineTo(7.6-Q.fl*.3,hip+6);c.lineTo(6.6,hip+1);c.quadraticCurveTo(8.6,(sho+hip)/2+1,6.8,sho+.8);c.quadraticCurveTo(0,sho-1.4,-6.8,sho+.6);c.closePath();fs(c,K.velvet,OUT,1.5);
  {const d=[];for(let r=0;r<5;r++){const y=sho+2.6+r*2.8;for(let x=-5+(r%2)*1.3;x<6;x+=2.6)d.push([x,y,.55])}for(let x=-6.4;x<7;x+=2.4)d.push([x-Q.fl*.4,hip+4.4,.5]);sx5_dots(c,d,K.gold)}
  c.beginPath();c.moveTo(2.4,sho+1);c.quadraticCurveTo(8.4,(sho+hip)/2+1,6.4,hip+1);rl_S(c,K.velvetL,1.1);
  rr(c,-7.2,hip-2.2,14.4,3,1);fs(c,K.belt,OUT,1.1);rr(c,1.6,hip-2.4,2.8,3.4,.6);rl_F(c,K.gold);
  {c.save();c.translate(-6.4,hip+1);c.rotate(.35);rr(c,-2.2,-1,4.4,10,1.2);fs(c,K.leather,OUT,1.1);rl_lines(c,[-1.4,-1,-1.8,-4,0,-1,0,-4.4,1.4,-1,1.8,-4],OUT,2);rl_lines(c,[-1.4,-1,-1.8,-4,0,-1,0,-4.4,1.4,-1,1.8,-4],K.red,1);c.restore()}
  /* the head: a face with a short beard, a kettle hat with a broad brim (lit), its strap */
  const hx=2.2,hy=sho-6.2;
  c.save();c.translate(hx,hy);if(raise>0||shot>0)c.rotate(clamp(aim,-.6,.5)*.35);
  my_head(c,{skin:K.skin,hair:'#3a2a1c',D:false},{});
  c.beginPath();c.moveTo(.2,2);c.quadraticCurveTo(2,5.8,4.6,5.6);c.quadraticCurveTo(6.6,4.6,6.4,2.8);c.lineTo(5.2,3);c.quadraticCurveTo(3,3.8,1.8,1.6);c.closePath();rl_F(c,'#4a3020');
  c.beginPath();c.moveTo(-.6,-2.4);c.lineTo(7.2,-2.6);c.lineTo(6.6,-.8);c.quadraticCurveTo(3,-.4,-.2,-.2);c.closePath();rl_F(c,'rgba(70,30,20,.28)');
  c.beginPath();c.moveTo(-5.8,-3.2);c.bezierCurveTo(-5.8,-10.8,7.4,-11,7.2,-3.4);c.closePath();fs(c,K.steel,OUT,1.3);
  c.beginPath();c.moveTo(1.8,-9.5);c.quadraticCurveTo(7.3,-8.6,7.2,-3.4);c.lineTo(3.4,-3.3);c.quadraticCurveTo(4.2,-7,1.8,-9.5);c.closePath();rl_F(c,'rgba(30,30,60,.24)');
  c.beginPath();c.arc(.7,-3.4,5.6,Math.PI*1.12,Math.PI*1.5);rl_S(c,K.steelL,1.1);c.beginPath();c.moveTo(.7,-10);c.lineTo(.7,-3.6);rl_S(c,K.steelD,.8);
  c.beginPath();c.moveTo(-9.6,-2.2);c.quadraticCurveTo(.6,-5.2,11,-2.6);c.lineTo(11.2,-1.2);c.quadraticCurveTo(.6,-3,-9.8,-.8);c.closePath();fs(c,K.steel,OUT,1.2);
  rl_lines(c,[-8.8,-2.1,1,-4],K.steelL,.8);rl_ells(c,[[-3.4,-3.6,.5],[.8,-4,.5],[5,-3.8,.5]],K.gold);rl_lines(c,[-2.8,-1.4,-1.6,4.4],'#4a2e18',.8);
  c.restore();
  /* the crossbow, then the near arm and hand on the stock or the crank */
  wC_xbowDraw(c,G,ang,pull,bolt,crank,K);
  if(shot>.5){const tip=BP(20,0);c.beginPath();for(const v of[-2,0,2]){const p0=BP(22+(1-shot)*6,v*.5),p1=BP(34+(1-shot)*10,v);c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1])}rl_S(c,`rgba(255,255,255,${(shot*.75).toFixed(2)})`,1);sx5_puff(c,tip[0],tip[1],5,'230,226,216',.3*shot)}
  ell(c,HF[0],HF[1],2.1,2.1);fs(c,K.leather,OUT,1);
  {const E=my_arm(c,SN,my_reach(SN[0],SN[1],HN[0],HN[1],15.2),8,7.6,span?-.2:-.7,1,K.velvetL,3.8);c.beginPath();rl_ml(c,lerp(SN[0],E[0],.2),lerp(SN[1],E[1],.2)-.9,lerp(SN[0],E[0],.85),lerp(SN[1],E[1],.85)-.9);rl_S(c,'rgba(255,255,255,.16)',1);
    sx5_dots(c,[[lerp(SN[0],E[0],.35),lerp(SN[1],E[1],.35),.55],[lerp(SN[0],E[0],.7),lerp(SN[1],E[1],.7),.55]],K.gold);
    ell(c,HN[0],HN[1],2.2,2.2);fs(c,K.leather,OUT,1)}
  c.restore();c.restore()}
TROOP_ART.xbow=function(c,a,k,t,s){wC_xbowman(c,a||0,k||0,t||0,s)};DTROOP_ART.xbow=TROOP_ART.xbow;

