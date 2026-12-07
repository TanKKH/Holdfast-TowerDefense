/* ================= the side stories' pictures =================
   Lands, enemies, special structures and story scenes for the three side stories. The glue at the end registers them: SIDE_THEMES,
   SIDE_DECOR_SETS (SIDE_GROUND is called by 0490e-sidekit.js and 03-world.js), enemies (cached like 0482-hordeart.js, drawn live in
   ability-only poses) and SIDE_STORY_ART. Anything missing keeps its stand-in from 0490a-sidefoes.js. */

/* ================= the side lands' ground and scenery (deep, coast, city) =================
   SIDE_THEMES has exactly the keys of a THEMES entry. SIDE_DEC pieces follow DEC: drawn once into a picture, origin the base centre,
   inside x -80..80, y -145..20. SIDE_DECOR_SETS rows are [fn, weight, road clearance, sway, spacing] as DECOR_SETS.
   SIDE_GROUND[k](c,R,FW,FH,far) asks far(x,y,m) before every mark, so it can run after the road like groundB. Other names start with sd4_. */

/* ---------- small drawing helpers ---------- */
function sd4_pts(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
/* a flat shape with no outline (shades, highlights) */
function sd4_fill(c,p,col){c.beginPath();sd4_pts(c,p);c.fillStyle=col;c.fill()}
/* a shape with the dark outline */
function sd4_poly(c,p,col,lw){poly(c,p);fs(c,col,OUT,lw||2)}
/* many straight strokes in one path: [x0,y0,x1,y1, ...] */
function sd4_segs(c,s,col,lw){c.beginPath();for(let i=0;i<s.length;i+=4){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+3])}c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.stroke()}
/* outlined beams (timber, iron) */
function sd4_beams(c,s,col,w){sd4_segs(c,s,OUT,w+2.4);sd4_segs(c,s,col,w)}
/* an outlined bent stroke through points */
function sd4_tube(c,p,col,w){c.lineCap='round';c.lineJoin='round';for(const k of[0,1]){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=k?col:OUT;c.lineWidth=k?w:w+2.4;c.stroke()}}
/* an outlined curve: from (x0,y0) bending through (cx,cy) to (x1,y1) */
function sd4_curve(c,x0,y0,cx,cy,x1,y1,col,w){c.lineCap='round';for(const k of[0,1]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.strokeStyle=k?col:OUT;c.lineWidth=k?w:w+2.4;c.stroke()}}
/* many dots in one fill: [x,y,rx,ry?] */
function sd4_dots(c,L,col){c.beginPath();for(const e of L){c.moveTo(e[0]+e[2],e[1]);c.ellipse(e[0],e[1],e[2],e[3]||e[2],0,0,TAU)}c.fillStyle=col;c.fill()}
/* a rounded rect added to the current path */
function sd4_rrp(c,x,y,w,h,r){c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
/* four-pointed glints */
function sd4_spark(c,L,col){c.beginPath();for(const s of L){const x=s[0],y=s[1],r=s[2];c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.7,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.7,y);c.quadraticCurveTo(x,y,x,y-r);c.closePath()}c.fillStyle=col;c.fill()}
const sd4_lp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
/* tile rows over a roof plane: A ridge start, B ridge end, C eave end, D eave start; each row is a run of arcs hanging toward the eave */
function sd4_tiles(c,A,B,C,D,rows,cols,dark,lite){const dx=D[0]-A[0],dy=D[1]-A[1],l=Math.hypot(dx,dy)||1,sg=l/rows*.42,nx=dx/l*sg,ny=dy/l*sg;
  c.save();c.beginPath();sd4_pts(c,[A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]]);c.clip();
  for(const k of[0,1]){c.beginPath();for(let i=1;i<=rows;i++){const u=i/rows,p0=sd4_lp(A,D,u),p1=sd4_lp(B,C,u),o=k?-1.1:0,ox=dx/l*o,oy=dy/l*o,sh=(i%2)*.5/cols;
      c.moveTo(p0[0]+ox,p0[1]+oy);for(let j=0;j<cols;j++){const a=Math.max(0,(j-.5+sh)/cols+.5/cols),b=Math.min(1,(j+.5+sh)/cols+.5/cols);const q=sd4_lp(p0,p1,b),m=sd4_lp(p0,p1,(a+b)/2);
        c.quadraticCurveTo(m[0]+nx*2+ox,m[1]+ny*2+oy,q[0]+ox,q[1]+oy)}}
    c.strokeStyle=k?lite:dark;c.lineWidth=k?.9:1.15;c.lineCap='round';c.stroke()}c.restore()}
/* a front-facing window: x,y its top left; o.lit (warm light), o.sh (shutter colour), o.box (a flower box), o.fr (frame), o.arch */
function sd4_win(c,x,y,w,h,o){o=o||{};const fr=o.fr||'#6b4526';
  if(o.sh){const sw=o.sw||w*.42;for(const s of[-1,1]){const sx=s<0?x-2-sw:x+w+2;rr(c,sx,y-.5,sw,h+1,.8);fs(c,o.sh,OUT,1.1);sd4_segs(c,[sx+sw*.5,y+1.5,sx+sw*.5,y+h-1.5],'rgba(30,20,20,.3)',.8);sd4_segs(c,[sx+1,y+h*.32,sx+sw-1,y+h*.32,sx+1,y+h*.7,sx+sw-1,y+h*.7],'rgba(255,255,255,.22)',.7)}}
  const path=(g)=>{c.beginPath();if(o.arch){c.moveTo(x-g,y+h+g);c.lineTo(x-g,y+w/2);c.arc(x+w/2,y+w/2,w/2+g,Math.PI,0);c.lineTo(x+w+g,y+h+g);c.closePath()}else sd4_rrp(c,x-g,y-g,w+2*g,h+2*g,g>0?1.2:.4)};
  path(1.8);fs(c,fr,OUT,1.3);path(0);c.fillStyle=o.lit?'#ffd57a':'#56708e';c.fill();
  c.save();path(0);c.clip();if(o.lit){c.fillStyle='rgba(255,250,215,.75)';c.fillRect(x,y,w,h*.4);c.fillStyle='rgba(200,110,40,.35)';c.fillRect(x,y+h*.72,w,h*.28)}
  else{c.fillStyle='rgba(30,45,70,.35)';c.fillRect(x,y,w,h*.3);c.fillStyle='rgba(225,240,255,.5)';c.beginPath();c.moveTo(x,y+h*.7);c.lineTo(x+w*.6,y-1);c.lineTo(x+w*.9,y-1);c.lineTo(x,y+h*1.05);c.closePath();c.fill()}c.restore();
  sd4_segs(c,[x+w/2,y+(o.arch?1:0),x+w/2,y+h,x,y+h*(o.arch?.55:.48),x+w,y+h*(o.arch?.55:.48)],fr,1.2);
  rr(c,x-3,y+h+1.2,w+6,2.6,.8);fs(c,o.sill||'#ddd4c2',OUT,1);
  if(o.box){rr(c,x-2.2,y+h+3.4,w+4.4,4.6,1);fs(c,'#8a5a32',OUT,1.1);const L=[],F=[];for(let i=0;i<=Math.round(w/2.6);i++){const fx=x-1.6+i*(w+3.2)/Math.round(w/2.6),fy=y+h+2.4-(i%2)*1.2;L.push([fx,fy+.6,2.2,1.8]);if(i%2===0)F.push([fx+.4,fy-1,1.4])}
    sd4_dots(c,L,'#4f9e3f');sd4_dots(c,L.filter((q,i)=>i%3===1).map(q=>[q[0]-.4,q[1]-.6,1.1,.8]),'#7cc55c');sd4_dots(c,F.filter((q,i)=>i%2===0),o.box);sd4_dots(c,F.filter((q,i)=>i%2===1),'#fff2a8')}}
/* a window on the side wall (in shade), its edges following the wall's slope k */
function sd4_swin(c,x,y,w,h,k,o){o=o||{};const P=[x,y,x+w,y+w*k,x+w,y+w*k+h,x,y+h];
  sd4_poly(c,[x-1.6,y-1.6-1.6*k,x+w+1.6,y+(w+1.6)*k-1.6,x+w+1.6,y+(w+1.6)*k+h+1.6,x-1.6,y-1.6*k+h+1.6],o.fr||'#5b3a22',1.2);sd4_fill(c,P,o.lit?'#f0b860':'#40566f');
  sd4_segs(c,[x+w/2,y+w*k/2,x+w/2,y+w*k/2+h,x,y+h*.5,x+w,y+w*k+h*.5],o.fr||'#5b3a22',1.1);sd4_fill(c,[x,y+h*.75,x+w*.5,y+w*k*.5,x+w*.75,y+w*k*.75,x,y+h],'rgba(200,220,240,.25)')}
/* a plank door, arched or square: x,y its foot's left corner */
function sd4_door(c,x,y,w,h,col,arch){const P=()=>{c.beginPath();c.moveTo(x,y);if(arch){c.lineTo(x,y-h+w/2);c.arc(x+w/2,y-h+w/2,w/2,Math.PI,0)}else{c.lineTo(x,y-h);c.lineTo(x+w,y-h)}c.lineTo(x+w,y);c.closePath()};
  P();fs(c,col,OUT,1.5);c.save();P();c.clip();const s=[];for(let px=x+w/4;px<x+w-.5;px+=w/4)s.push(px,y,px,y-h);sd4_segs(c,s,'rgba(50,25,10,.4)',1);c.fillStyle='rgba(40,20,10,.22)';c.fillRect(x+w*.55,y-h,w*.45,h);c.restore();
  sd4_segs(c,[x+1,y-h*.25,x+w*.7,y-h*.25,x+1,y-h*.68,x+w*.7,y-h*.68],'#4a4650',1.6);sd4_dots(c,[[x+w*.8,y-h*.45,1.1]],'#d9b45a')}
/* a chimney standing on (x,y), w wide, h tall: front, side in shade, a cap */
function sd4_chimney(c,x,y,w,h,col,side){const d=w*.45;sd4_poly(c,[x+w/2,y-h,x+w/2+d,y-h-d*.5,x+w/2+d,y+2-d*.5,x+w/2,y+2],side,1.4);rr(c,x-w/2,y-h,w,h+2,.8);fs(c,col,OUT,1.4);
  const s=[];for(let yy=y-h+4;yy<y;yy+=3.6)s.push(x-w/2+.8,yy,x+w/2-.8,yy);for(let yy=y-h+4,i=0;yy<y-3;yy+=3.6,i++)s.push(x-w/2+(i%2?w*.33:w*.66),yy,x-w/2+(i%2?w*.33:w*.66),yy+3.6);sd4_segs(c,s,'rgba(60,25,15,.35)',.8);
  sd4_poly(c,[x-w/2-1.6,y-h-1,x+w/2+1.6,y-h-1,x+w/2+1.6+d,y-h-1-d*.5,x-w/2-1.6+d,y-h-1-d*.5],'#b4aeb8',1.2);ell(c,x+d*.5,y-h-1-d*.25,w*.3,d*.2);c.fillStyle='#2b2130';c.fill();rr(c,x-w/2-1.6,y-h-1,w+3.2,3.2,.8);fs(c,'#a39da6',OUT,1.2)}
/* courses of stone over a front rectangle */
function sd4_stones(c,x0,y0,x1,y1,rh,bw,col){const s=[];let i=0;for(let y=y1-rh;y>y0+.5;y-=rh,i++)s.push(x0+.6,y,x1-.6,y);i=0;for(let y=y1;y>y0+.5;y-=rh,i++){const yt=Math.max(y0,y-rh);for(let x=x0+(i%2?bw*.5:bw);x<x1-1;x+=bw)s.push(x,y,x,yt)}sd4_segs(c,s,col,.9)}
/* a link chain from (x0,y0) to (x1,y1) */
function sd4_chain(c,x0,y0,x1,y1,n,col,lite,sag){for(let i=0;i<n;i++){const u=(i+.5)/n,x=x0+(x1-x0)*u+Math.sin(u*Math.PI)*(sag||0),y=y0+(y1-y0)*u,a=Math.atan2(y1-y0,x1-x0)-Math.PI/2;c.save();c.translate(x,y);c.rotate(a);
    if(i%2===0){ell(c,0,0,2.4,3.6);c.strokeStyle=OUT;c.lineWidth=3.6;c.stroke();c.strokeStyle=col;c.lineWidth=1.7;c.stroke();c.strokeStyle=lite;c.lineWidth=.7;c.beginPath();c.arc(0,0,2.4,Math.PI*1.1,Math.PI*1.5);c.stroke()}
    else{rr(c,-.9,-3.8,1.8,7.6,.9);fs(c,col,OUT,1.1)}c.restore()}}

/* ================= the three lands' colours ================= */
const SIDE_THEMES={
  deep:{g0:'#6c667c',g1:'#4e485e',blot:['#7a748c','#433d52','#5f5972','#888299'],edge:'#2a2433',road:'#a49b97',roadHi:'#bdb4ad',rim:'#5f5972',bank:'#2c2836',w0:'#1a4f5d',w1:'#286b78',plot:'#7e778d',cloud:.1},
  coast:{g0:'#efe0b6',g1:'#dcc794',blot:['#f7ecca','#d3bd86','#e7d4a4','#c7c48e'],edge:'#a68c63',road:'#f3e8cf',roadHi:'#fdf7ea',rim:'#c7c48e',bank:'#c9ad78',w0:'#2a99ad',w1:'#5fd0cb',plot:'#c8b183',cloud:.05},
  city:{g0:'#a89c8a',g1:'#8c806f',blot:['#b5aa98','#7d7163','#9a8e7c','#c2b8a6'],edge:'#5a4e43',road:'#d4cbbb',roadHi:'#e6dfd2',rim:'#bdb3a2',bank:'#a49a89',w0:'#3a7884',w1:'#5fa3a6',plot:'#9d917f',cloud:.07}
};

/* ================= scenery ================= */
const SIDE_DEC={
  /* ----- deep: inside the mountain ----- */
  /* a cluster of stalagmites, ringed where the water has dripped and dried */
  stalag(c){shadow(c,27,7,1);c.fillStyle='rgba(30,22,48,.2)';ell(c,2,0,23,5);c.fill();
    const cone=(x,h,w,lean,col,hi)=>{
      c.beginPath();c.moveTo(x-w,0);c.quadraticCurveTo(x-w*.62,-h*.5,x+lean-1.8,-h+2.6);c.quadraticCurveTo(x+lean,-h-1.4,x+lean+1.8,-h+2.6);c.quadraticCurveTo(x+w*.62,-h*.5,x+w,0);c.quadraticCurveTo(x,2.6,x-w,0);c.closePath();fs(c,col,OUT,2);
      c.beginPath();c.moveTo(x+w*.2,1.6);c.quadraticCurveTo(x+w*.15+lean*.5,-h*.5,x+lean+.6,-h+1.8);c.quadraticCurveTo(x+w*.62,-h*.5,x+w,0);c.quadraticCurveTo(x+w*.6,1.8,x+w*.2,1.6);c.closePath();c.fillStyle='rgba(28,16,52,.3)';c.fill();
      c.beginPath();c.moveTo(x-w*.74,-1.2);c.quadraticCurveTo(x-w*.5,-h*.5,x+lean-1.2,-h+3.4);c.quadraticCurveTo(x-w*.22+lean*.4,-h*.45,x-w*.32,-1.2);c.closePath();c.fillStyle=hi;c.fill();
      c.beginPath();for(const f of[.2,.42,.62,.8]){const yy=-h*f,hw=w*(1-f)*.86,cx=x+lean*f;c.moveTo(cx-hw,yy);c.quadraticCurveTo(cx,yy+2.4,cx+hw,yy)}c.strokeStyle='rgba(40,26,64,.38)';c.lineWidth=1.1;c.stroke();
      c.beginPath();for(const f of[.2,.42,.62]){const yy=-h*f-1.2,hw=w*(1-f)*.6,cx=x+lean*f-w*.15;c.moveTo(cx-hw,yy);c.quadraticCurveTo(cx-hw*.4,yy+1.2,cx,yy+1)}c.strokeStyle='rgba(230,220,250,.35)';c.lineWidth=.9;c.stroke();
      sd4_dots(c,[[x+lean-.6,-h+4,.9,1.4]],'rgba(240,235,255,.75)')};
    cone(-5,58,12.5,-2,'#888099','#a39bb4');cone(13,40,10,3,'#888099','#a39bb4');
    cone(-19,30,9,-3,'#9c94b0','#bcb4cc');cone(6,24,9,1.5,'#9c94b0','#bcb4cc');cone(22,13,6,1,'#9c94b0','#bcb4cc');
    for(const q of[[-28,0,3.6,2.4],[30,1,3,2],[-9,2,2.6,1.8]]){ell(c,q[0],q[1]-q[3]*.6,q[2],q[3]);fs(c,'#888099',OUT,1.2)}
    c.fillStyle='rgba(70,200,210,.5)';ell(c,15,1.5,6,1.6);c.fill();c.fillStyle='rgba(200,250,255,.6)';ell(c,13,1,2.4,.7);c.fill()},
  /* a cluster of violet crystals on a stone, lit from within */
  crystal(c){shadow(c,24,6,1);glow(c,0,-28,50,'176,110,255',.5);
    sd4_poly(c,[-22,0,-18,-8,-8,-12.5,4,-11.5,15,-8,22,0],'#5d566b',2);sd4_fill(c,[5,0,5,-11.4,15,-8,22,0],'rgba(20,10,40,.32)');sd4_fill(c,[-18,-8,-8,-12.5,4,-11.5,-6,-7.5],'#7a728b');
    const cr=(x,y,len,a,w,k)=>{c.save();c.translate(x,y);c.rotate(a);const t=-len,s=-len*.78;
      poly(c,[-w,3,-w,s,0,t,w,s,w,3]);fs(c,k?'#a974e8':'#9660d8',OUT,1.9);
      sd4_fill(c,[-w,3,-w,s,0,t,-w*.15,s,-w*.15,3],k?'#d6b0ff':'#c39af5');
      sd4_fill(c,[w*.42,3,w*.42,s,0,t,w,s,w,3],'#6538a8');
      sd4_fill(c,[-w*.15,s,0,t,w*.42,s],'#e9d6ff');
      sd4_segs(c,[-w*.6,1,-w*.6,s+2],'rgba(255,248,255,.8)',1.1);sd4_segs(c,[-w*.15,0,-w*.15,s],'rgba(70,30,130,.35)',.8);
      c.restore()};
    cr(-11,-6,31,-.55,5.6,0);cr(12,-6,35,.46,6.2,0);cr(1,-8,50,-.05,7.8,1);cr(-5,-1,19,-.28,4.6,1);cr(16,-1,16,.95,4,1);cr(-18,0,13,-1.05,3.6,1);
    glow(c,1,-40,16,'235,205,255',.55);glow(c,-23,-30,8,'210,170,255',.4);glow(c,26,-27,8,'210,170,255',.4);
    sd4_spark(c,[[-1,-55,4.2],[-24,-33,2.6],[26,-30,2.8],[8,-30,2]],'#fff');
    sd4_dots(c,[[-28,1,1.8,1.2],[27,1.5,1.5,1]],'#b47cf0')},
  /* tall cave mushrooms, teal, their caps spotted with light */
  fungus(c){shadow(c,22,6,1);glow(c,-2,-44,48,'70,235,210',.32);
    const caps=[];
    const sh=(x,h,R,lean,st)=>{const cx=x+lean,cy=-h;
      c.lineCap='round';c.beginPath();c.moveTo(x,1);c.quadraticCurveTo(x-lean*.6,-h*.5,cx,cy+R*.2);c.strokeStyle=OUT;c.lineWidth=st+2.6;c.stroke();c.strokeStyle='#d9efe6';c.lineWidth=st;c.stroke();
      c.beginPath();c.moveTo(x+st*.28,0);c.quadraticCurveTo(x-lean*.6+st*.28,-h*.5,cx+st*.28,cy+R*.3);c.strokeStyle='rgba(30,90,100,.3)';c.lineWidth=st*.42;c.stroke();
      if(h>30){ell(c,x-lean*.15+lean*.5,-h*.62,st*.95,st*.38);fs(c,'#c4e6da',OUT,1.2)}
      c.beginPath();c.moveTo(cx-R,cy+R*.1);c.quadraticCurveTo(cx,cy-R*.12,cx+R,cy+R*.1);c.quadraticCurveTo(cx,cy+R*.46,cx-R,cy+R*.1);c.closePath();fs(c,'#1c6a6c',OUT,1.6);
      c.beginPath();for(let i=-3;i<=3;i++){c.moveTo(cx+i*R*.26,cy+R*.06+Math.abs(i)*R*.01);c.lineTo(cx+i*R*.08,cy+R*.3)}c.strokeStyle='rgba(140,240,220,.45)';c.lineWidth=.8;c.stroke();
      c.beginPath();c.moveTo(cx-R,cy+R*.1);c.bezierCurveTo(cx-R*1.04,cy-R*.98,cx+R*1.04,cy-R*.98,cx+R,cy+R*.1);c.quadraticCurveTo(cx,cy-R*.12,cx-R,cy+R*.1);c.closePath();fs(c,'#2fb3a4',OUT,1.9);
      c.beginPath();c.moveTo(cx+R*.15,cy-R*.72);c.bezierCurveTo(cx+R*.75,cy-R*.66,cx+R*1.02,cy-R*.3,cx+R,cy+R*.1);c.quadraticCurveTo(cx+R*.5,cy-R*.06,cx+R*.1,cy-R*.06);c.quadraticCurveTo(cx+R*.5,cy-R*.4,cx+R*.15,cy-R*.72);c.closePath();c.fillStyle='rgba(15,70,80,.32)';c.fill();
      c.beginPath();c.moveTo(cx-R*.78,cy-R*.15);c.quadraticCurveTo(cx-R*.7,cy-R*.62,cx-R*.1,cy-R*.72);c.quadraticCurveTo(cx-R*.5,cy-R*.45,cx-R*.78,cy-R*.15);c.closePath();c.fillStyle='#7ff0dc';c.fill();
      caps.push([cx,cy,R])};
    sh(-6,60,15,-4,5.2);sh(11,42,11.5,5,4.2);sh(-18,25,8.5,-5,3.3);sh(19,15,6.2,2,2.7);sh(4,9,4.6,1,2.2);
    for(const q of caps){const cx=q[0],cy=q[1],R=q[2];glow(c,cx,cy-R*.35,R*1.5,'130,255,230',.45);
      sd4_dots(c,[[cx-R*.32,cy-R*.42,R*.13,R*.1],[cx+R*.2,cy-R*.55,R*.1,R*.08],[cx+R*.5,cy-R*.22,R*.12,R*.09],[cx-R*.05,cy-R*.2,R*.08,R*.06]],'#dcfff6')}
    for(const q of[[-24,-62,1.3],[14,-70,1.1],[2,-82,1],[24,-52,.9]]){glow(c,q[0],q[1],5,'140,255,230',.6);sd4_dots(c,[[q[0],q[1],q[2]]],'#e6fff9')}},
  /* a broken pillar of the mountain clans, a goblin's face carved in it; the top lies at its foot */
  pillar(c){shadow(c,30,7,1);const ST='#8b8396',HI='#a9a1b4',SD='rgba(26,14,46,.3)';
    /* the fallen top */
    sd4_poly(c,[14,0,15,-9,22,-12,34,-9,36,-2,31,1],ST,1.8);sd4_fill(c,[15,-9,22,-12,34,-9,28,-6.5,18,-6.5],HI);sd4_fill(c,[28,-6.5,34,-9,36,-2,31,1],SD);sd4_segs(c,[18,-3,26,-4.5,22,-9.5,24,-6.5],'rgba(40,26,64,.45)',1);
    /* plinth */
    sd4_poly(c,[-20,0,-20,-7,-17,-10,17,-10,20,-7,20,0],'#7f778b',2);sd4_fill(c,[-17,-10,17,-10,20,-7,-20,-7],HI);sd4_fill(c,[12,0,12,-7,20,-7,20,0],SD);
    /* the side of the shaft going back, then its front */
    sd4_poly(c,[13,-10,18,-13,18,-58,15,-56,13,-60],'#6f6880',1.8);
    const top=[13,-60,10,-56,7,-63,3,-60,-1,-67,-5,-58,-9,-62,-13,-56];
    sd4_poly(c,[-13,-10,13,-10].concat(top),ST,2.1);
    sd4_fill(c,[-13,-56,-9,-62,-5,-58,-1,-67,3,-60,7,-63,10,-56,13,-60,13,-57,10,-53,7,-59,3,-56,-1,-62,-5,-54.5,-9,-58,-13,-52.5],'#c4bdcd');
    sd4_fill(c,[6,-10,13,-10,13,-57,10,-53,7,-59,6,-58],SD);sd4_fill(c,[-13,-10,-9.5,-10,-9.5,-55,-13,-52.5],'rgba(220,210,240,.25)');
    /* carved bands */
    for(const y of[-17,-49]){sd4_segs(c,[-13,y-3.5,13,y-3.5,-13,y+3.5,13,y+3.5],'rgba(30,18,50,.5)',1.1);c.beginPath();for(let x=-13;x<13;x+=4.33){c.moveTo(x,y+3);c.lineTo(x+2.16,y-3);c.lineTo(x+4.33,y+3)}c.strokeStyle='rgba(30,18,50,.45)';c.lineWidth=1;c.stroke();
      c.beginPath();for(let x=-13;x<13;x+=4.33){c.moveTo(x+.6,y+2.4);c.lineTo(x+2.16,y-2)}c.strokeStyle='rgba(230,220,250,.35)';c.lineWidth=.8;c.stroke()}
    /* the goblin face: ears, brow, deep eyes with a faint light, a flat nose, a grin with tusks */
    sd4_poly(c,[-12,-39,-25,-47,-21,-38,-12,-31],ST,1.6);sd4_fill(c,[-13.5,-37.5,-21.5,-43.5,-19.5,-38.5,-13.5,-33.5],'rgba(30,18,50,.35)');
    sd4_poly(c,[12,-39,26,-47,21,-38,12,-31],'#7f778b',1.6);sd4_fill(c,[13.5,-37.5,22,-43.5,19.5,-38.5,13.5,-33.5],'rgba(30,18,50,.35)');
    rr(c,-10.5,-44,21,22,5);c.fillStyle='rgba(30,18,50,.16)';c.fill();
    poly(c,[-10,-42,10,-42,8.5,-38,2,-37.2,0,-39,-2,-37.2,-8.5,-38]);fs(c,HI,OUT,1.2);
    for(const s of[-1,1]){ell(c,s*5,-34.6,3.4,2.5);c.fillStyle='#2b2130';c.fill();glow(c,s*5,-34.6,6,'190,130,255',.55);sd4_dots(c,[[s*5+.5,-34.8,1.1,.9]],'#e2c8ff')}
    poly(c,[-2,-34,2,-34,3.6,-29,0,-28,-3.6,-29]);fs(c,HI,OUT,1.1);
    rr(c,-8,-26.5,16,5.4,2.2);fs(c,'#2b2130',OUT,1);sd4_poly(c,[-5.6,-26.5,-3.4,-26.5,-4.5,-23.6,-1.2,-26.5,1.2,-26.5,0,-23.8,3.4,-26.5,5.6,-26.5,4.5,-23.6],'#d6cfe0',.8);
    sd4_poly(c,[-6.4,-21.1,-4,-21.1,-5.4,-26.2],'#e4dded',.9);sd4_poly(c,[4,-21.1,6.4,-21.1,5.4,-26.2],'#e4dded',.9);
    /* cracks, cave lichen, rubble */
    sd4_segs(c,[-10,-12,-6,-15,-6,-15,-7,-20,9,-52,11,-46,11,-46,8,-43],'rgba(30,18,50,.5)',1);
    sd4_dots(c,[[-12,-27,2,1.4],[-11,-24,1.4,1],[11,-24,1.6,1.2],[-9,-61,1.6,1.1],[-13,-12,1.8,1.2]],'#3fae9a');sd4_dots(c,[[-12.4,-27.6,.8],[10.6,-24.6,.7]],'#9ff2df');
    for(const q of[[-25,0,3.4,2.2],[-28,-2,2.2,1.6],[24,1,2.2,1.6],[40,0,2.6,1.8]]){ell(c,q[0],q[1]-q[3]*.5,q[2],q[3]);fs(c,'#7f778b',OUT,1.1)}},
  /* a rusted chain hanging from a broken post */
  chains(c){shadow(c,24,6,1);const RU='#a2572f',RL='#d08a52',WD='#5e4a3e',WL='#7d6656';
    /* chain links lying in a heap at the foot */
    sd4_poly(c,[-24,0,-22,-6,-12,-8,-3,-6,-2,0],'#6f6880',1.8);sd4_fill(c,[-22,-6,-12,-8,-3,-6,-14,-4],'#8d84a0');
    /* the post (snapped off at the top) with its arm and brace */
    sd4_poly(c,[-15,-4,-6,-4,-6,-62,-8,-66,-10,-61,-12,-68,-15,-63],WD,2);sd4_fill(c,[-9,-4,-6,-4,-6,-62,-8,-66,-9,-63],'rgba(20,10,10,.3)');
    sd4_fill(c,[-15,-63,-12,-68,-10,-61,-8,-66,-6,-62,-6,-60,-8,-63,-10,-58,-12,-64,-15,-60],'#b9a48e');
    sd4_segs(c,[-13,-8,-13,-30,-10.5,-34,-10.5,-56],'rgba(20,10,10,.35)',.9);sd4_segs(c,[-14,-12,-14,-26],'rgba(255,230,200,.2)',1);
    sd4_beams(c,[-6,-54,22,-54],WD,5.4);sd4_segs(c,[-5,-55.6,21,-55.6],WL,1.4);sd4_beams(c,[-6,-36,8,-53],WD,3.6);
    for(const y of[-48,-24]){rr(c,-16,y-2.2,11,4.4,1);fs(c,'#59545e',OUT,1.2)}sd4_dots(c,[[-13.5,-48,.8],[-8,-48,.8],[-13.5,-24,.8],[-8,-24,.8]],'#9a96a2');
    rr(c,16,-57.5,6,7,1);fs(c,'#59545e',OUT,1.2);
    /* the hanging chain, the cuff at its end, a second one broken short */
    sd4_chain(c,19,-50,18,-16,9,RU,RL,1.5);
    c.lineCap='round';c.beginPath();c.arc(18,-11,5.4,Math.PI*1.18,Math.PI*1.82+Math.PI,false);c.strokeStyle=OUT;c.lineWidth=5.2;c.stroke();c.strokeStyle=RU;c.lineWidth=2.8;c.stroke();c.strokeStyle=RL;c.lineWidth=.9;c.beginPath();c.arc(18,-11,5.4,Math.PI*.6,Math.PI*1.05);c.stroke();
    sd4_chain(c,6,-50,5,-36,4,RU,RL,-.6);
    /* links on the ground */
    for(let i=0;i<5;i++){c.save();c.translate(-20+i*4.6+(i%2)*.4,-1.5-Math.sin(i*1.3)*1.2);c.rotate(1.5+(i%2)*.2);if(i%2===0){ell(c,0,0,2.2,3.3);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=RU;c.lineWidth=1.6;c.stroke()}else{rr(c,-.9,-3.4,1.8,6.8,.9);fs(c,RU,OUT,1.1)}c.restore()}
    c.fillStyle='rgba(160,80,40,.35)';ell(c,18,1,7,1.8);c.fill()},

  /* ----- coast ----- */
  /* a bleached log of driftwood, kelp thrown over it, a starfish beside */
  drift(c){shadow(c,33,6,1);const WD='#d4c9b6',WL='#f2ece0',WS='#b4a895';
    /* a stub of branch going up */
    sd4_tube(c,[8,-12,13,-24,20,-31],WD,4.2);sd4_tube(c,[13,-24,9,-33],WD,2.6);sd4_segs(c,[13.6,-23,19,-30],WL,1.2);
    c.beginPath();c.moveTo(-31,-6);c.quadraticCurveTo(-31,-15.5,-23,-15.5);c.quadraticCurveTo(0,-18.5,22,-13.5);c.lineTo(27,-17);c.lineTo(26,-11.5);c.quadraticCurveTo(31,-8,30,-5);c.lineTo(35,-3);c.lineTo(28,-1);c.quadraticCurveTo(24,.5,20,0);c.quadraticCurveTo(0,2,-23,.4);c.quadraticCurveTo(-31,.4,-31,-6);c.closePath();fs(c,WD,OUT,2.2);
    c.beginPath();c.moveTo(-26,-1);c.quadraticCurveTo(0,-5,26,-6.5);c.quadraticCurveTo(29,-4,28,-1);c.quadraticCurveTo(24,.5,20,0);c.quadraticCurveTo(0,2,-23,.4);c.closePath();c.fillStyle='rgba(110,90,70,.25)';c.fill();
    c.beginPath();c.moveTo(-22,-14.5);c.quadraticCurveTo(0,-17.4,20,-12.8);c.quadraticCurveTo(0,-14.4,-22,-12);c.closePath();c.fillStyle=WL;c.fill();
    c.beginPath();for(const q of[[-20,-10,16,-11],[-14,-6,10,-7.4],[-4,-3,24,-4.2],[2,-13.5,18,-9]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo((q[0]+q[2])/2,q[1]-2,q[2],q[3])}c.strokeStyle='rgba(120,100,80,.5)';c.lineWidth=1;c.stroke();
    ell(c,-27,-7.6,4.4,7.2);fs(c,'#ece2cf',OUT,1.6);c.beginPath();c.ellipse(-27,-7.6,2.6,4.6,0,0,TAU);c.moveTo(-26,-7.6);c.ellipse(-27,-7.6,1,2,0,0,TAU);c.strokeStyle='rgba(140,110,80,.55)';c.lineWidth=.9;c.stroke();
    ell(c,4,-8,2.4,1.6);fs(c,'#6b5a48',OUT,1);ell(c,-12,-12,1.6,1.1);c.fillStyle='#7d6a56';c.fill();
    /* kelp thrown over it: flat wavy fronds with their bladders */
    const frond=(p,w,col)=>{const n=p.length/2,Lf=[],Rf=[];for(let i=0;i<n;i++){const a=p[Math.min(i+1,n-1)*2]-p[Math.max(i-1,0)*2],b=p[Math.min(i+1,n-1)*2+1]-p[Math.max(i-1,0)*2+1],l=Math.hypot(a,b)||1,u=i/(n-1),ww=w*(1-u*.55)*(1+.25*Math.sin(i*2.1));
        Lf.push(p[i*2]-b/l*ww,p[i*2+1]+a/l*ww);Rf.unshift(p[i*2]+b/l*ww,p[i*2+1]-a/l*ww)}
      c.beginPath();c.moveTo(Lf[0],Lf[1]);for(let i=2;i<Lf.length;i+=2)c.lineTo(Lf[i],Lf[i+1]);for(let i=0;i<Rf.length;i+=2)c.lineTo(Rf[i],Rf[i+1]);c.closePath();fs(c,col,OUT,1.2);
      c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle='rgba(230,230,150,.45)';c.lineWidth=.7;c.stroke()};
    frond([-9,-15.4,-4,-18.8,1,-18.6,6,-16,8.4,-12],3.4,'#6f6a2c');
    frond([-7,-17.4,-9.6,-12.6,-7,-8,-9.6,-3.6,-7.6,.8],3.8,'#5a5d27');frond([2,-18.4,3.6,-13,1.6,-8,4,-3.4,2.4,1.2],3.4,'#655f29');
    frond([9,1.4,13,-1.4,17,.6,21,-.8,25,1.2],2.4,'#6f6a2c');
    for(const q of[[-8.6,-10.4,1.9],[-7.8,-4.4,1.6],[2.6,-10.6,1.7],[-3,-18.6,1.6],[5.4,-16.4,1.5],[16,0,1.4]]){ell(c,q[0],q[1],q[2],q[2]*1.15);fs(c,'#b0a24c',OUT,.9)}sd4_dots(c,[[-9.2,-10.9,.6],[2,-11.1,.55],[-3.5,-19.1,.5]],'rgba(255,250,200,.85)');
    /* a starfish and a shell */
    c.save();c.translate(-38,-1);c.scale(1,.6);c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.4:6.4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.restore();fs(c,'#ef8a4a',OUT,1.2);sd4_dots(c,[[-38,-1.4,1,.7]],'#ffd09a');
    c.beginPath();c.moveTo(30,2.2);c.lineTo(25.8,-1.6);c.quadraticCurveTo(30,-6.6,34.2,-1.6);c.closePath();fs(c,'#f6c8b4',OUT,1.1);sd4_segs(c,[30,2,28,-2.6,30,2,30,-3.6,30,2,32,-2.6],'rgba(160,90,70,.6)',.7)},
  /* a fisherman's hut on stilts: a thatched roof, nets hung from a spar, a ladder, a fish drying by the door */
  hut(c){const WD='#a08466',WL='#bea07c',WS='#78604a',PO='#6b5440',TH='#d6b46a',TH2='#a8873f';
    shadow(c,40,9,1);
    /* stilts behind, the deck's underside */
    sd4_beams(c,[-14,-4,-14,-36,34,-10,34,-38],'#5c4838',3.4);
    sd4_poly(c,[-34,-30,20,-30,36,-38,-18,-38],'#b39472',1.8);
    {const s=[];for(let x=-28;x<20;x+=6)s.push(x,-30,x+16,-38);sd4_segs(c,s,'rgba(80,55,30,.4)',.9)}
    rr(c,-35,-30,56,4.4,1);fs(c,WS,OUT,1.6);
    sd4_beams(c,[-30,0,-30,-26,-2,1,-2,-26,18,0,18,-26],PO,4);sd4_beams(c,[-30,-6,-2,-22,-2,-6,-30,-22,-2,-5,18,-21],PO,1.8);
    sd4_segs(c,[-31,-2,-31,-24,-3,-1,-3,-24,17,-2,17,-24],'rgba(255,230,190,.25)',1.2);
    sd4_dots(c,[[-30,1,4,1.4],[-2,2,4,1.4],[18,1,4,1.4]],'rgba(70,60,50,.35)');
    /* the hut: side wall, roof's side, front */
    const xl=-24,xr=10,ye=-58,ya=-82,vx=16,vy=-8,xa=(xl+xr)/2;
    sd4_poly(c,[xr,-38,xr+vx,-38+vy,xr+vx,ye+vy,xr,ye],WS,1.8);{const s=[];for(let i=1;i<4;i++){const x=xr+vx*i/4,y=vy*i/4;s.push(x,-38+y,x,ye+y)}sd4_segs(c,s,'rgba(40,25,15,.4)',1)}
    sd4_swin(c,xr+5,-52+vy*5/16,6,7,vy/vx,{fr:'#5b4434'});
    const half=(xr-xl)/2,k=(ye-ya)/half,th=6,yo=ya-th*Math.sqrt(1+k*k),yE=ye+4,dx=(yE-yo)/k,xol=xa-dx,xor=xa+dx;
    c.beginPath();c.moveTo(xa,yo);c.lineTo(xa+vx,yo+vy);c.lineTo(xor+vx,yE+vy);for(let i=1;i<=7;i++){const u=i/7;c.lineTo(xor+vx*(1-u),yE+vy*(1-u)+(i%2?2.4:0))}c.closePath();fs(c,TH,OUT,1.9);
    {const s=[];for(let i=1;i<6;i++){const u=i/6;s.push(xa+(xor-xa)*u+.5,yo+(yE-yo)*u,xa+vx+(xor-xa)*u,yo+vy+(yE-yo)*u)}sd4_segs(c,s,'rgba(140,100,30,.5)',1);const h=[];for(let i=0;i<9;i++){const u=(i+.5)/9,a=.12+((i*5)%7)/9;h.push(xa+(xor-xa)*a+vx*u,yo+(yE-yo)*a+vy*u,xa+(xor-xa)*(a+.18)+vx*u,yo+(yE-yo)*(a+.18)+vy*u)}sd4_segs(c,h,'rgba(255,240,180,.7)',1)}
    sd4_poly(c,[xl,-38,xr,-38,xr,ye,xa,ya,xl,ye],WD,2);
    {const s=[];for(let x=xl+3.4;x<xr-1;x+=3.4){const top=ye-(x<xa?(x-xl):(xr-x))*k;s.push(x,-38.6,x,top+1)}sd4_segs(c,s,'rgba(70,45,20,.4)',.9)}
    sd4_segs(c,[xl+2,-44,xl+2,-54,xa+5,-42,xa+5,-50],'rgba(255,240,210,.3)',.9);
    sd4_door(c,xa-4.5,-38,9,14,'#6b4e36');sd4_fill(c,[xa-4.5,-38,xa-4.5,-52,xa+1,-50,xa+1,-38],'rgba(25,15,10,.5)');
    sd4_beams(c,[xl,-38,xl,ye,xr,-38,xr,ye,xl,ye,xr,ye],'#5b4434',2.2);
    poly(c,[xol,yE,xa,yo,xor,yE,xr,ye,xa,ya,xl,ye]);fs(c,TH2,OUT,1.6);{const s=[];for(let i=1;i<6;i++){const u=i/6;s.push(xa+(xol-xa)*u,yo+(yE-yo)*u,xa+(xl-xa)*u,ya+(ye-ya)*u,xa+(xor-xa)*u,yo+(yE-yo)*u,xa+(xr-xa)*u,ya+(ye-ya)*u)}sd4_segs(c,s,'rgba(100,70,20,.5)',1)}
    c.beginPath();for(let i=0;i<8;i++){const u=i/7,x=xol+(xa-xol)*u;c.moveTo(x,yE+(yo-yE)*u);c.lineTo(x-1,yE+(yo-yE)*u+2.6)}for(let i=1;i<8;i++){const u=i/7,x=xa+(xor-xa)*u;c.moveTo(x,yo+(yE-yo)*u);c.lineTo(x+1,yo+(yE-yo)*u+2.6)}c.strokeStyle='#8a6a2a';c.lineWidth=1;c.stroke();
    sd4_beams(c,[xa,yo,xa+vx,yo+vy],'#8f6f30',2.4);sd4_beams(c,[xa-2,yo-2,xa+3,yo-7,xa+2,yo-2,xa-3,yo-7],'#8f6f30',1.4);
    /* the net hung from a spar off the left of the deck, its cork floats */
    sd4_beams(c,[-33,-38,-33,-64,-33,-62,-16,-66],PO,2.6);
    c.save();c.beginPath();c.moveTo(-33,-61);c.quadraticCurveTo(-24,-58,-17,-64);c.lineTo(-17,-44);c.quadraticCurveTo(-22,-34,-26,-30);c.quadraticCurveTo(-31,-32,-36,-28);c.quadraticCurveTo(-37,-44,-33,-61);c.closePath();c.fillStyle='rgba(120,95,60,.25)';c.fill();c.clip();
    const s=[];for(let d=-80;d<40;d+=4.2){s.push(-50,-60+d,0,-60+d+50);s.push(-50,-60+d+50,0,-60+d)}sd4_segs(c,s,'rgba(70,50,30,.75)',.8);c.restore();
    c.beginPath();c.moveTo(-33,-61);c.quadraticCurveTo(-24,-58,-17,-64);c.moveTo(-36,-28);c.quadraticCurveTo(-31,-32,-26,-30);c.quadraticCurveTo(-22,-34,-17,-44);c.strokeStyle='#5a4430';c.lineWidth=1.3;c.stroke();
    for(const q of[[-30,-60.4],[-23,-60.6],[-34,-36],[-27,-31.5],[-20,-38.5]]){ell(c,q[0],q[1],2.2,1.6);fs(c,'#e0a04a',OUT,1)}ell(c,-36,-46,2.4,2.4);fs(c,'#d9533e',OUT,1.1);sd4_segs(c,[-36.6,-46.8,-35.4,-47.4],'#ffd0c0',.8);
    /* the ladder */
    sd4_beams(c,[22,2,25,-30,29,2,31,-30],'#8a6a4c',1.8);{const s=[];for(let i=1;i<6;i++){const u=i/6;s.push(22+3*u,2-32*u,29+2*u,2-32*u)}sd4_beams(c,s,'#8a6a4c',1.4)}
    /* a fish drying, a creel and a float on the deck */
    sd4_segs(c,[xr-2,-55,xr-2,-50],'#5a4430',.8);c.save();c.translate(xr-2,-44.5);c.beginPath();c.moveTo(0,-5.6);c.quadraticCurveTo(2.6,-1,0,3.6);c.quadraticCurveTo(-2.6,-1,0,-5.6);c.moveTo(0,3);c.lineTo(-2,6);c.lineTo(2,6);c.closePath();fs(c,'#9fb4c4',OUT,1);c.restore();sd4_dots(c,[[xr-2.6,-48,.6]],OUT);
    rr(c,13,-46,9,8,2);fs(c,'#b88d4e',OUT,1.3);sd4_segs(c,[14,-43,21,-43,14,-40.5,21,-40.5],'rgba(90,60,20,.5)',.8);ell(c,17.5,-46,4.5,1.4);c.fillStyle='#5a4126';c.fill()},
  /* a small rowboat beached and keeled over, its oars beside it, a line to a stake */
  boat(c){shadow(c,34,7,1);
    /* the oars lying behind */
    sd4_beams(c,[-30,-6,26,-16],'#c49a62',2);c.save();c.translate(27,-16.4);c.rotate(-.18);ell(c,4,0,6,2.4);fs(c,'#c49a62',OUT,1.2);c.restore();
    c.save();c.translate(0,-2);c.rotate(-.12);
    /* hull */
    const hull=()=>{c.beginPath();c.moveTo(-29,-14);c.lineTo(-26,0);c.quadraticCurveTo(0,8,22,-2);c.quadraticCurveTo(28,-8,31,-20);c.quadraticCurveTo(2,-9,-29,-14);c.closePath()};
    hull();fs(c,'#efe5cf',OUT,2.2);c.save();hull();c.clip();
    c.fillStyle='#b5523a';c.beginPath();c.moveTo(-30,-3);c.quadraticCurveTo(0,5,33,-8);c.lineTo(33,12);c.lineTo(-30,12);c.closePath();c.fill();
    c.fillStyle='#3f78a8';c.beginPath();c.moveTo(-30,-15);c.quadraticCurveTo(2,-10,33,-21);c.lineTo(33,-16);c.quadraticCurveTo(2,-5,-30,-10.5);c.closePath();c.fill();
    c.beginPath();for(const y of[-6,-1.5]){c.moveTo(-30,y-5+3);c.quadraticCurveTo(0,y+4,33,y-12)}c.strokeStyle='rgba(90,60,40,.35)';c.lineWidth=1;c.stroke();
    c.fillStyle='rgba(60,30,30,.18)';c.beginPath();c.moveTo(-30,2);c.quadraticCurveTo(0,10,33,-4);c.lineTo(33,12);c.lineTo(-30,12);c.closePath();c.fill();c.restore();hull();c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();
    /* inside, seen over the gunwale: planks, ribs and two thwarts */
    const inn=()=>{c.beginPath();c.moveTo(-29,-14);c.quadraticCurveTo(-2,-27,31,-20);c.quadraticCurveTo(2,-9,-29,-14);c.closePath()};
    inn();fs(c,'#8a6240',OUT,1.8);c.save();inn();c.clip();sd4_segs(c,[-26,-16,28,-20,-22,-19,24,-22],'rgba(50,30,15,.45)',.9);
    {const s=[];for(let x=-22;x<28;x+=6.5)s.push(x,-24,x+2,-10);sd4_segs(c,s,'rgba(50,30,15,.35)',1.4)}c.fillStyle='rgba(30,15,5,.25)';c.beginPath();c.moveTo(-29,-14);c.quadraticCurveTo(2,-9,31,-20);c.lineTo(31,-16);c.quadraticCurveTo(2,-5,-29,-10);c.closePath();c.fill();c.restore();
    sd4_beams(c,[-12,-21.6,-10,-12.4,9,-22.4,11,-13.6],'#c99a62',2.4);
    c.beginPath();c.moveTo(-29,-14);c.quadraticCurveTo(-2,-27,31,-20);c.strokeStyle='#efe5cf';c.lineWidth=1.4;c.stroke();
    sd4_dots(c,[[30.5,-20,1.6]],'#5a5560');c.restore();
    /* the mooring line to a stake */
    c.beginPath();c.moveTo(29,-24);c.quadraticCurveTo(36,-14,41,-6);c.strokeStyle='#a8875a';c.lineWidth=1.5;c.stroke();sd4_beams(c,[41,1,41,-9],'#7a5a3e',2.2);
    sd4_dots(c,[[-34,1,1.6,1],[14,6,1.2,.8]],'rgba(255,255,255,.7)')},
  /* a tuft of dune grass, seed heads on the tallest */
  grass(c){shadow(c,16,4,1);c.fillStyle='rgba(255,248,222,.45)';ell(c,-1,-1,14,3.4);c.fill();
    /* marram: long blades arching out of a little mound of sand. All are outlined first and filled after, so only the tuft's own edge is dark */
    const B=[[-3,30,-17,'#8fa36e'],[4,31,19,'#8fa36e'],[0,37,-7,'#8fa36e'],[7,25,25,'#8fa36e'],[-7,24,-25,'#8fa36e'],[2,34,9,'#8fa36e'],
      [-1,32,-12,'#a8b981'],[3,28,13,'#a8b981'],[-5,22,-16,'#b8c48c'],[-6,17,-21,'#d6c784'],[6,19,18,'#d6c784'],[-2,24,-8,'#cdbf7c'],[2,21,6,'#e0d396'],[9,13,21,'#d6c784'],[-9,12,-20,'#d6c784']];
    const P=(q)=>{const x=q[0],h=q[1],b=q[2],w=1.7;c.beginPath();c.moveTo(x-w,0);c.quadraticCurveTo(x+b*.2-w*.4,-h*1.12,x+b,-h*.76);c.quadraticCurveTo(x+b*.2+w*.9,-h*.98,x+w,0);c.closePath()};
    const heads=[[0,40,1.5],[-4,34,-4.5]],H=(q)=>{c.beginPath();c.moveTo(q[0]*.3-.8,-4);c.quadraticCurveTo(q[0]+q[2]*.2,-q[1]*.55,q[0]+q[2]-.7,-q[1]);c.lineTo(q[0]+q[2]+.7,-q[1]);c.quadraticCurveTo(q[0]+q[2]*.2+1,-q[1]*.55,q[0]*.3+.8,-4);c.closePath();c.moveTo(q[0]+q[2]+1.6,-q[1]-4);c.ellipse(q[0]+q[2],-q[1]-4,1.6,5.4,q[2]*.05,0,TAU)};
    c.strokeStyle=OUT;c.lineWidth=2.4;c.lineJoin='round';for(const q of heads){H(q);c.stroke()}for(const q of B){P(q);c.stroke()}
    for(const q of heads){H(q);c.fillStyle='#d9c98a';c.fill()}for(const q of B){P(q);c.fillStyle=q[3];c.fill()}
    sd4_segs(c,[0,-4,-1.5,-24,-3,-3,-8,-17,4,-3,9,-16,-5,-2,-11,-10,6,-2,11,-9],'rgba(255,255,225,.55)',.7);sd4_segs(c,[1,-6,6,-26,-1,-6,-6,-22],'rgba(70,90,50,.35)',.7);
    for(const q of heads)sd4_segs(c,[q[0]+q[2],-q[1]-8,q[0]+q[2],-q[1]],'rgba(150,120,50,.6)',.6);
    sd4_dots(c,[[-13,1,1.3,.8],[12,1.6,1.1,.7]],'#f4e0c8')},
  /* nets drying on poles, cork and red floats on the head-rope, a basket at the foot */
  nets(c){shadow(c,32,6,1);const PO='#7a5c42';
    sd4_beams(c,[-27,1,-25,-50,27,1,25,-44,1,1,1,-40],PO,3.2);sd4_segs(c,[-28,-4,-26.4,-46,26,-4,24.4,-40],'rgba(255,230,190,.3)',1);
    const N=()=>{c.beginPath();c.moveTo(-25,-47);c.quadraticCurveTo(-12,-38,1,-39);c.quadraticCurveTo(14,-37,25,-42);c.lineTo(23,-30);c.quadraticCurveTo(18,-20,22,-12);c.quadraticCurveTo(12,-16,4,-10);c.quadraticCurveTo(-6,-15,-14,-12);c.quadraticCurveTo(-20,-18,-25,-14);c.quadraticCurveTo(-27,-30,-25,-47);c.closePath()};
    N();c.fillStyle='rgba(150,125,85,.13)';c.fill();c.save();N();c.clip();const s=[];for(let d=-90;d<60;d+=4.6){s.push(-40,-50+d,20,-50+d+60);s.push(-40,-50+d+60,20,-50+d)}c.translate(5,0);sd4_segs(c,s,'rgba(96,72,44,.62)',.75);c.restore();
    c.save();N();c.clip();c.fillStyle='rgba(60,40,20,.1)';c.fillRect(0,-50,30,50);c.beginPath();for(const x of[-15,-4,10,18]){c.moveTo(x,-42);c.quadraticCurveTo(x+3,-28,x-1,-10)}c.strokeStyle='rgba(80,58,34,.45)';c.lineWidth=1.4;c.stroke();c.restore();
    c.beginPath();c.moveTo(-25,-14);c.quadraticCurveTo(-20,-18,-14,-12);c.quadraticCurveTo(-6,-15,4,-10);c.quadraticCurveTo(12,-16,22,-12);c.strokeStyle='#6a5034';c.lineWidth=1.4;c.stroke();
    sd4_curve(c,-25,-47,-12,-38,1,-39,'#d8c39a',1.2);sd4_curve(c,1,-39,14,-37,25,-42,'#d8c39a',1.2);
    for(const q of[[-19,-43.4,'#e0a04a'],[-11,-40.4,'#d9533e'],[-4,-39.3,'#e0a04a'],[8,-39,'#e0a04a'],[16,-39.6,'#d9533e']]){ell(c,q[0],q[1],2.6,1.9);fs(c,q[2],OUT,1);sd4_dots(c,[[q[0]-.8,q[1]-.6,.9,.6]],'rgba(255,240,220,.7)')}
    for(const q of[[-25,-50],[25,-44],[1,-40]]){ell(c,q[0],q[1],2.2,1.4);fs(c,'#5c4430',OUT,1)}
    /* a creel and a coil of rope */
    c.beginPath();c.moveTo(-36,1);c.lineTo(-38,-9);c.quadraticCurveTo(-31,-11.4,-24,-9);c.lineTo(-26,1);c.closePath();fs(c,'#c59b58',OUT,1.4);sd4_segs(c,[-37,-6,-25,-6,-36.5,-3,-25.5,-3,-34,-9.6,-34,0,-30,-10,-30,1,-27,-9.6,-28,0],'rgba(110,70,20,.5)',.8);ell(c,-31,-9.4,6.6,1.7);c.fillStyle='#5a3e20';c.fill();
    sd4_segs(c,[-33,-10.5,-32,-13,-30,-10.6,-28.4,-12.6],'#9fb4c4',2);
    ell(c,35,-2,7,2.8);fs(c,'#d8c39a',OUT,1.3);ell(c,35,-2.6,4.2,1.6);c.strokeStyle='rgba(120,90,50,.7)';c.lineWidth=.9;c.stroke();ell(c,35,-2.8,1.6,.6);c.fillStyle='#6a5034';c.fill()},
  /* a rock by the tide-line, a crab on it with its claws up, shells round it */
  crab(c){shadow(c,26,6,1);
    sd4_poly(c,[-22,0,-20,-10,-11,-18,2,-20,12,-15,20,-6,22,0],'#9b9387',2.2);sd4_fill(c,[-20,-10,-11,-18,2,-20,8,-17,-4,-14,-14,-11],'#bdb6a9');sd4_fill(c,[8,0,12,-15,20,-6,22,0],'rgba(40,40,70,.22)');
    sd4_segs(c,[-14,-6,-7,-11,-7,-11,-6,-4,6,-12,10,-7],'rgba(43,33,48,.35)',1);
    c.fillStyle='rgba(70,95,45,.85)';ell(c,-16,-1,7,2.4);c.fill();ell(c,15,-1,6,2);c.fill();
    sd4_dots(c,[[-10,-14,1.4,1],[-6,-15.5,1.2,.9],[-8,-12,1,.8],[14,-9,1.2,.9]],'#e9e4da');sd4_dots(c,[[-10,-14,.5],[-6,-15.5,.45],[14,-9,.45]],'#5b5560');
    /* the crab */
    c.save();c.translate(1,-19);const CR='#e2683a',CD='#b44a26';
    c.lineCap='round';const leg=(s,a,b)=>{c.beginPath();c.moveTo(s*4,1);c.lineTo(s*(7+a),-1+b);c.lineTo(s*(9+a),3+b);c.strokeStyle=OUT;c.lineWidth=2.8;c.stroke();c.strokeStyle=CD;c.lineWidth=1.3;c.stroke()};for(const s of[-1,1])for(const q of[[0,-1],[1.6,.6],[2.6,2.4]])leg(s,q[0],q[1]);
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*4,-1);c.lineTo(s*8,-6);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=CR;c.lineWidth=1.5;c.stroke();
      c.save();c.translate(s*9,-9);c.rotate(s*.35);c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(-s*4.4,-1,-s*1,-5.6);c.lineTo(s*.2,-2.4);c.lineTo(s*1.6,-5);c.quadraticCurveTo(s*3.6,0,0,3);c.closePath();fs(c,CR,OUT,1.2);c.restore()}
    ell(c,0,0,6.4,4);fs(c,CR,OUT,1.5);c.beginPath();c.ellipse(0,0,6.4,4,0,Math.PI*.05,Math.PI*.95);c.lineTo(-4,1);c.quadraticCurveTo(0,2.6,4,1);c.closePath();c.fillStyle=CD;c.fill();
    sd4_dots(c,[[-2.2,-1.6,1.6,.9]],'#ffb48a');
    for(const s of[-1,1]){sd4_segs(c,[s*1.8,-3.4,s*2.4,-6.2],OUT,1.4);sd4_dots(c,[[s*2.4,-6.6,1.2]],OUT);sd4_dots(c,[[s*2.2,-7,.4]],'#fff')}
    c.restore();
    /* shells */
    c.beginPath();c.moveTo(-28,2.4);c.lineTo(-32.4,-1.4);c.quadraticCurveTo(-28,-6.4,-23.6,-1.4);c.closePath();fs(c,'#f4b9a2',OUT,1.1);sd4_segs(c,[-28,2,-30,-2.8,-28,2,-28,-3.8,-28,2,-26,-2.8],'rgba(160,80,60,.6)',.7);
    ell(c,26,1,3.6,2.2);fs(c,'#f3e6cc',OUT,1.1);c.beginPath();c.arc(25.6,1,1.6,0,Math.PI*1.5);c.strokeStyle='rgba(140,90,50,.7)';c.lineWidth=.8;c.stroke();
    c.save();c.translate(18,4);c.rotate(-.4);ell(c,0,0,3,1.5);fs(c,'#3d4864',OUT,.9);c.restore();sd4_dots(c,[[17.4,3.2,.9,.5]],'rgba(200,220,255,.7)')},

  /* ----- city ----- */
  /* a narrow town house, gable to the street: stone ground floor, jettied timber storey, red tiles */
  house1(c){const PL='#f3e9d3',PLS='#cfc2a5',BM='#5e3b24',RF='#c9603f',RF2='#8e3a26',ST='#bdb5a6',STS='#958d80';
    const xl=-28,xr=16,ye=-66,ya=-100,vx=20,vy=-10,sf=-26,xa=(xl+xr)/2;
    shadow(c,44,10,1);sd4_fill(c,[xl-2,1,xr+2,1,xr+vx+3,vy+1,xl+vx,vy],'rgba(20,20,45,.18)');
    /* the side going back: stone, then plaster and timber, a little window */
    sd4_poly(c,[xr,0,xr+vx,vy,xr+vx,sf+vy,xr,sf],STS,1.8);sd4_poly(c,[xr,sf,xr+vx,sf+vy,xr+vx,ye+vy,xr,ye],PLS,1.8);
    {const s=[];for(let y=-6;y>sf;y-=6.5)s.push(xr,y,xr+vx,y+vy);sd4_segs(c,s,'rgba(40,30,30,.35)',.9)}
    sd4_swin(c,xr+6,-56+6*vy/vx,7,10,vy/vx,{});
    sd4_beams(c,[xr+vx,sf+vy,xr+vx,ye+vy,xr,sf,xr+vx,sf+vy,xr,ye,xr+vx,ye+vy,xr+vx*.5,sf+vy*.5,xr+vx*.5,ye+vy*.5],BM,2);
    /* ivy climbing the stones at the side */
    {const L=[],H=[],R2=rng(41);for(let i=0;i<24;i++){const u=R2(),x=xr+2.5+u*12,y=-2+u*vy*12/vx-R2()*(24-u*10);L.push([x,y,2,1.6]);if(R2()<.5)H.push([x-.6,y-.5,1,.8])}
      sd4_segs(c,[xr+3,0,xr+5,-12,xr+5,-12,xr+8,-22,xr+9,-3,xr+12,-13],'#4a6a2a',1.1);sd4_dots(c,L.map(q=>[q[0]+.3,q[1]+.4,q[2]+.8,q[3]+.7]),OUT);sd4_dots(c,L,'#3f8a3a');sd4_dots(c,H,'#6fbf55')}
    /* the roof's side, tiled */
    const half=(xr-xl)/2,k=(ye-ya)/half,th=5,yo=ya-th*Math.sqrt(1+k*k),yE=ye+4,dx=(yE-yo)/k,xol=xa-dx,xor=xa+dx;
    const P=[xa,yo],Rr=[xa+vx,yo+vy],E=[xor,yE],B=[xor+vx,yE+vy];
    sd4_poly(c,[P[0],P[1],Rr[0],Rr[1],B[0],B[1],E[0],E[1]],RF,2);sd4_tiles(c,P,Rr,B,E,7,4,'rgba(90,25,12,.55)','rgba(255,190,150,.35)');
    sd4_fill(c,[P[0],P[1],Rr[0],Rr[1],Rr[0]+(B[0]-Rr[0])*.16,Rr[1]+(B[1]-Rr[1])*.16,P[0]+(E[0]-P[0])*.16,P[1]+(E[1]-P[1])*.16],'rgba(255,230,200,.2)');
    const H=(u,a)=>[P[0]+(E[0]-P[0])*u+vx*a,P[1]+(E[1]-P[1])*u+vy*a];
    {const q=H(.32,.62);sd4_chimney(c,q[0],q[1]+3,8,20,'#a5523d','#7b3a2a')}
    /* the front: stone below, plaster and timber above, the gable */
    sd4_poly(c,[xl,0,xr,0,xr,sf,xl,sf],ST,2);sd4_stones(c,xl,sf,xr,0,6.5,8,'rgba(60,50,50,.35)');sd4_segs(c,[xl+1,sf+5.6,xr-1,sf+5.6,xl+1,sf+12,xr-1,sf+12],'rgba(255,255,255,.18)',.8);
    sd4_poly(c,[xl-2,sf,xr+2,sf,xr+2,ye,xa,ya,xl-2,ye],PL,2);
    sd4_fill(c,[xl-2,ye,xa,ya,xr+2,ye,xr+2,ye+3.5,xa,ya+4,xl-2,ye+3.5],'rgba(60,35,15,.2)');
    sd4_beams(c,[xl-1,sf,xl-1,ye,xr+1,sf,xr+1,ye,xa,sf,xa,ye,xl-1,ye,xr+1,ye,xl-1,-46,xa,-46,xa,-46,xr+1,-46,
      xl-1,sf-2,xl+8,-46,xr+1,sf-2,xr-8,-46,xa,ye,xa,ya+3,xa,ya+14,xa-12,ye,xa,ya+14,xa+12,ye,xl+5,ye,xa-6,ya+20],BM,2.2);
    rr(c,xl-4,sf-2.6,xr-xl+8,4.8,1);fs(c,BM,OUT,1.5);sd4_dots(c,[[xl+2,sf+3.8,1.3,1.1],[xl+11,sf+3.8,1.3,1.1],[xl+20,sf+3.8,1.3,1.1],[xl+29,sf+3.8,1.3,1.1],[xl+38,sf+3.8,1.3,1.1]],'#4a2e1a');
    sd4_win(c,xl+5,-60,9,11,{box:'#e8574b'});sd4_win(c,xa+5,-60,9,11,{box:'#ff9ac0',lit:true});
    ell(c,xa,ya+24,4.4,4.4);fs(c,BM,OUT,1.4);ell(c,xa,ya+24,2.8,2.8);c.fillStyle='#56708e';c.fill();sd4_segs(c,[xa-2.8,ya+24,xa+2.8,ya+24,xa,ya+21.2,xa,ya+26.8],BM,1);
    /* the roof's edge on the gable, the ridge */
    poly(c,[xol,yE,xa,yo,xor,yE,xr+2,ye,xa,ya,xl-2,ye]);fs(c,RF2,OUT,1.6);sd4_segs(c,[xol+2.5,yE-1.6,xa,yo+2,xa,yo+2,xor-2.5,yE-1.6],'rgba(255,190,150,.4)',1);
    sd4_beams(c,[P[0],P[1]-.4,Rr[0],Rr[1]-.4],RF2,2.8);
    /* the ground floor: an arched door, a shop window under an awning of boards, a pot of flowers */
    sd4_poly(c,[xa-1,0,xa-1,-14,xa+5.5,-21,xa+12,-14,xa+12,0],'#d8d0c0',1.5);sd4_door(c,xa+.8,0,9.4,18.5,'#8a5530',true);
    sd4_win(c,xl+5,-19,13,10,{fr:'#4e3a2a',sh:'#5b7f4e',sw:4});
    sd4_beams(c,[xa+13,-24,xa+17,-24,xa+17,-24,xa+17,-22],'#3c3842',.9);rr(c,xa+15.2,-21.6,3.6,4.8,.8);fs(c,'#ffd57a',OUT,1.1);poly(c,[xa+14.6,-21.6,xa+19.4,-21.6,xa+17,-23.8]);fs(c,'#3c3842',OUT,.9);glow(c,xa+17,-19.2,7,'255,200,110',.5);
    rr(c,xa+14,-7,6,7,1.4);fs(c,'#b86a3e',OUT,1.2);sd4_dots(c,[[xa+15.6,-9,2.4],[xa+18.6,-10,2.2],[xa+17,-12,2]],'#4f9e3f');sd4_dots(c,[[xa+15.4,-11,1.1],[xa+18.6,-12.4,1.1]],'#ffe14d')},
  /* a wide house, the eaves to the street: a tavern, its sign of a foaming mug, barrels at the door, a dormer and two chimneys */
  house2(c){const PL='#f0d6c2',PLS='#c9ab96',BM='#5b3a22',RF='#b0683e',RF2='#713a22',ST='#c3baa9',STS='#9a9284';
    const xl=-40,xr=22,ye=-54,vx=18,vy=-9,sf=-25,rh=27;
    shadow(c,48,11,1);sd4_fill(c,[xl-2,1,xr+2,1,xr+vx+3,vy+1,xl+vx,vy],'rgba(20,20,45,.18)');
    const ap=[xr+vx/2,ye+vy/2-rh];
    /* the side going back with its gable */
    sd4_poly(c,[xr,0,xr+vx,vy,xr+vx,sf+vy,xr,sf],STS,1.8);sd4_poly(c,[xr,sf,xr+vx,sf+vy,xr+vx,ye+vy,ap[0],ap[1],xr,ye],PLS,1.8);
    sd4_swin(c,xr+6,-44+vy*6/vx,7,10,vy/vx,{lit:true});
    sd4_beams(c,[xr+vx,sf+vy,xr+vx,ye+vy,xr,sf,xr+vx,sf+vy,xr,ye,xr+vx,ye+vy,ap[0],ye+vy/2,ap[0],ap[1]+4],BM,2);
    /* the roof's front, tiled, and the far slope's edge */
    const A=[xl-5+vx/2,ap[1]-3],Bq=[ap[0]+3,ap[1]-3],C=[xr+5,ye+4],D=[xl-5,ye+4];
    sd4_poly(c,[ap[0]+3,ap[1]-3,xr+vx+4,ye+vy+3,xr+vx+1,ye+vy+5,ap[0],ap[1]+1],RF2,1.6);
    sd4_poly(c,[A[0],A[1],Bq[0],Bq[1],C[0],C[1],D[0],D[1]],RF,2);sd4_tiles(c,A,Bq,C,D,6,10,'rgba(80,30,12,.55)','rgba(255,200,160,.35)');
    sd4_fill(c,[A[0],A[1],Bq[0],Bq[1],Bq[0]+(C[0]-Bq[0])*.16,Bq[1]+(C[1]-Bq[1])*.16,A[0]+(D[0]-A[0])*.16,A[1]+(D[1]-A[1])*.16],'rgba(255,230,200,.2)');
    sd4_poly(c,[Bq[0],Bq[1],C[0],C[1],xr+1,ye+3,ap[0]-1,ap[1]+2],RF2,1.4);sd4_poly(c,[A[0],A[1],D[0],D[1],D[0]+3,D[1],A[0]+2,A[1]+2],RF2,1.2);
    sd4_beams(c,[A[0],A[1]-.4,Bq[0],Bq[1]-.4],RF2,2.8);
    sd4_chimney(c,A[0]+11,A[1]+2,9,16,'#a5523d','#7b3a2a');sd4_chimney(c,Bq[0]-9,Bq[1]+2,8,13,'#b89c80','#8d7660');
    /* the dormer */
    {const x0=-17,y0=ye-4,w=14,h=11;sd4_poly(c,[x0,y0,x0+w,y0,x0+w,y0-h,x0,y0-h],PL,1.6);sd4_win(c,x0+3.4,y0-h+2.6,7,7.2,{lit:true});
      sd4_poly(c,[x0-3,y0-h+1,x0+w/2,y0-h-9,x0+w+3,y0-h+1,x0+w+3,y0-h+3.4,x0+w/2,y0-h-6.4,x0-3,y0-h+3.4],RF2,1.4);sd4_fill(c,[x0+w/2,y0-h-6.4,x0+w+3,y0-h+3.4,x0+w,y0-h+3.4,x0+w/2,y0-h-4],'rgba(40,10,5,.25)')}
    /* the front: stone below, timber and plaster above */
    sd4_poly(c,[xl,0,xr,0,xr,sf,xl,sf],ST,2);sd4_stones(c,xl,sf,xr,0,6.25,9,'rgba(60,50,50,.33)');
    sd4_poly(c,[xl,sf,xr,sf,xr,ye,xl,ye],PL,2);sd4_fill(c,[xl,ye,xr,ye,xr,ye+3.6,xl,ye+3.6],'rgba(60,35,15,.22)');
    sd4_beams(c,[xl+1,sf,xl+1,ye,xr-1,sf,xr-1,ye,xl+1,ye+1,xr-1,ye+1,-20,sf,-20,ye,2,sf,2,ye,xl+1,sf,-20,ye,-20,sf,xl+1,ye,2,sf,xr-1,ye,xr-1,sf,2,ye],BM,2.2);
    sd4_win(c,xl+6,-49,9,13,{sh:'#3f7a5a',sw:3.4});sd4_win(c,-13.5,-49,9,13,{});sd4_win(c,8,-49,9,13,{sh:'#3f7a5a',sw:3.4,box:'#ffe14d'});
    rr(c,xl-2,sf-2.6,xr-xl+4,4.6,1);fs(c,BM,OUT,1.5);
    /* the door (arched, double) and a window with a bull's-eye pane */
    sd4_poly(c,[-6,0,-6,-15,2,-22,10,-15,10,0],'#d8d0c0',1.5);sd4_door(c,-4,0,12,19,'#7a4a2a',true);sd4_segs(c,[2,-19,2,0],'rgba(40,20,10,.6)',1);
    sd4_win(c,xl+6,-19,12,10,{lit:true,fr:'#4e3a2a'});
    /* the sign on its bracket, the barrels */
    sd4_beams(c,[xl,-42,xl-15,-42,xl,-36,xl-7,-42],'#3c3842',1.6);sd4_segs(c,[xl-13,-42,xl-13,-38,xl-5,-42,xl-5,-38],'#3c3842',.9);
    rr(c,xl-16,-38,14,11,1.5);fs(c,'#7a5434',OUT,1.4);rr(c,xl-14.6,-36.6,11.2,8.2,1);c.fillStyle='#5e3e24';c.fill();
    rr(c,xl-12,-35,5.6,6,1);fs(c,'#e8b84a',OUT,.9);sd4_dots(c,[[xl-10.8,-35.4,1.6,1.2],[xl-8.6,-35.6,1.4,1.1]],'#fff8e4');c.beginPath();c.arc(xl-6,-32,1.6,-1.2,1.2);c.strokeStyle='#e8b84a';c.lineWidth=1.1;c.stroke();
    for(const q of[[xl-6,0,1],[xl+2.5,1.5,.9]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],q[2]);c.beginPath();c.moveTo(-5.5,0);c.quadraticCurveTo(-7,-7,-5.5,-14);c.lineTo(5.5,-14);c.quadraticCurveTo(7,-7,5.5,0);c.closePath();fs(c,'#a06a3a',OUT,1.4);
      sd4_segs(c,[-6.2,-3.4,6.2,-3.4,-6.2,-10.6,6.2,-10.6],'#55505c',1.4);sd4_segs(c,[-2,-13,-2,-1,2,-13,2,-1],'rgba(60,30,10,.35)',.8);ell(c,0,-14,5.5,1.6);fs(c,'#c48a52',OUT,1);c.restore()}},
  /* a baker's house with a round corner turret */
  house3(c){const PL='#f0d49a',PLS='#c8a96e',BM='#5e3b24',RF='#9a4140',RF2='#62232a',ST='#c5bba8',STS='#9b917f';
    const xl=-12,xr=24,ye=-58,ya=-94,vx=16,vy=-8,sf=-26,xa=(xl+xr)/2;
    shadow(c,44,10,1);sd4_fill(c,[xl-14,1,xr+2,1,xr+vx+3,vy+1,xl+vx,vy],'rgba(20,20,45,.18)');
    sd4_poly(c,[xr,0,xr+vx,vy,xr+vx,sf+vy,xr,sf],STS,1.8);sd4_poly(c,[xr,sf,xr+vx,sf+vy,xr+vx,ye+vy,xr,ye],PLS,1.8);
    sd4_swin(c,xr+5,-50+vy*5/vx,7,10,vy/vx,{});sd4_beams(c,[xr+vx,sf+vy,xr+vx,ye+vy,xr,sf,xr+vx,sf+vy,xr,ye,xr+vx,ye+vy],BM,2);
    const half=(xr-xl)/2,k=(ye-ya)/half,th=5,yo=ya-th*Math.sqrt(1+k*k),yE=ye+4,dx=(yE-yo)/k,xol=xa-dx,xor=xa+dx;
    const P=[xa,yo],Rr=[xa+vx,yo+vy],E=[xor,yE],B=[xor+vx,yE+vy];
    sd4_poly(c,[P[0],P[1],Rr[0],Rr[1],B[0],B[1],E[0],E[1]],RF,2);sd4_tiles(c,P,Rr,B,E,7,3,'rgba(60,10,15,.55)','rgba(255,180,170,.3)');
    const H=(u,a)=>[P[0]+(E[0]-P[0])*u+vx*a,P[1]+(E[1]-P[1])*u+vy*a];
    {const q=H(.3,.7);sd4_chimney(c,q[0],q[1]+3,8,22,'#a5523d','#7b3a2a')}
    sd4_poly(c,[xl,0,xr,0,xr,sf,xl,sf],ST,2);sd4_stones(c,xl,sf,xr,0,6.5,8,'rgba(60,50,50,.33)');
    sd4_poly(c,[xl,sf,xr,sf,xr,ye,xa,ya,xl,ye],PL,2);sd4_fill(c,[xl,ye,xa,ya,xr,ye,xr,ye+3.5,xa,ya+4,xl,ye+3.5],'rgba(60,35,15,.2)');
    sd4_beams(c,[xl+1,sf,xl+1,ye,xr-1,sf,xr-1,ye,xl+1,ye,xr-1,ye,xa,ye,xa,ya+3,xl+4,ye,xa,ya+10,xr-4,ye,xa,ya+10],BM,2.2);
    /* an oriel: a bay window on the first floor, on a carved bracket */
    {const x0=xa-9,w=18,y0=-34,h=18;sd4_poly(c,[x0+3,y0+4,x0+w-3,y0+4,xa+2,y0+9,xa-2,y0+9],BM,1.4);sd4_poly(c,[x0,y0,x0+w,y0,x0+w,y0-h,x0,y0-h],'#7a4e2e',1.6);
      sd4_win(c,x0+2.4,y0-h+3,w-4.8,h-6.4,{fr:'#5b3a22',lit:true});sd4_poly(c,[x0-2,y0-h,x0+w/2,y0-h-7,x0+w+2,y0-h],RF2,1.4);sd4_fill(c,[x0+w/2,y0-h-7,x0+w+2,y0-h,x0+w/2+1,y0-h],'rgba(255,170,160,.25)')}
    sd4_win(c,xa-3.5,ya+20,7,8,{});
    poly(c,[xol,yE,xa,yo,xor,yE,xr,ye,xa,ya,xl,ye]);fs(c,RF2,OUT,1.6);sd4_segs(c,[xol+2.5,yE-1.6,xa,yo+2,xa,yo+2,xor-2.5,yE-1.6],'rgba(255,170,160,.35)',1);sd4_beams(c,[P[0],P[1]-.4,Rr[0],Rr[1]-.4],RF2,2.8);
    rr(c,xl-2,sf-2.6,xr-xl+4,4.6,1);fs(c,BM,OUT,1.5);
    /* the shop: a window of loaves, a door */
    sd4_door(c,xr-11,0,8.5,17,'#7a4a2a');
    rr(c,xl+3,-19,16,11,1.2);fs(c,'#5b3a22',OUT,1.4);c.fillStyle='#ffd57a';c.fillRect(xl+4.6,-17.4,12.8,7.8);sd4_dots(c,[[xl+7.4,-11.6,2.8,1.8],[xl+12.6,-11.6,2.8,1.8],[xl+10,-13.8,2.6,1.7]],'#c97a32');sd4_segs(c,[xl+6,-12.2,xl+8.6,-11.4,xl+11.4,-12.2,xl+14,-11.4],'#f2c27a',.8);
    rr(c,xl+1,-8.4,20,2.8,.8);fs(c,'#ddd4c2',OUT,1);
    /* the turret at the corner */
    const tx=xl-6,tr=11,tt=-74;
    c.beginPath();c.moveTo(tx-tr,tt);c.lineTo(tx-tr,0);c.ellipse(tx,0,tr,tr*.32,0,Math.PI,0,true);c.lineTo(tx+tr,tt);c.closePath();fs(c,'#e6c88d',OUT,2);
    c.save();c.beginPath();c.rect(tx-tr,tt,tr*2,-tt+4);c.clip();c.fillStyle='rgba(90,55,20,.28)';c.fillRect(tx+tr*.25,tt,tr,-tt+4);c.fillStyle='rgba(255,250,230,.3)';c.fillRect(tx-tr*.72,tt,tr*.3,-tt);
      c.beginPath();for(let y=-6;y>sf;y-=6.5){c.moveTo(tx-tr,y);c.ellipse(tx,y,tr,tr*.32,0,Math.PI,0,true)}c.strokeStyle='rgba(60,50,40,.3)';c.lineWidth=.9;c.stroke();c.restore();
    c.beginPath();c.ellipse(tx,sf,tr+.6,tr*.32,0,Math.PI,0,true);c.strokeStyle=BM;c.lineWidth=2.6;c.stroke();
    sd4_win(c,tx-3.5,-50,7,11,{arch:true});rr(c,tx-1.6,-18,3.2,7,1.6);c.fillStyle='#2b2130';c.fill();
    c.beginPath();c.moveTo(tx-tr-3.5,tt+1.6);c.lineTo(tx,tt-40);c.lineTo(tx+tr+3.5,tt+1.6);c.ellipse(tx,tt+1.6,tr+3.5,(tr+3.5)*.32,0,0,Math.PI);c.closePath();fs(c,RF,OUT,2);
    c.save();c.clip();c.beginPath();for(let i=1;i<7;i++){const u=i/7,w=(tr+3.5)*u,y=tt-40+40*u+1.6*u;c.moveTo(tx-w,y);for(let j=-3;j<3;j++){const x0=tx+w*j/3,x1=tx+w*(j+1)/3;c.quadraticCurveTo((x0+x1)/2,y+2.6*u+1.2,x1,y)}}c.strokeStyle='rgba(60,10,15,.5)';c.lineWidth=1.1;c.stroke();
      c.fillStyle='rgba(40,0,10,.28)';c.beginPath();c.moveTo(tx,tt-40);c.lineTo(tx+tr+4,tt+2);c.lineTo(tx+3,tt+6);c.closePath();c.fill();c.fillStyle='rgba(255,200,190,.25)';c.beginPath();c.moveTo(tx,tt-40);c.lineTo(tx-tr-4,tt+2);c.lineTo(tx-tr+1,tt+4);c.closePath();c.fill();c.restore();
    sd4_beams(c,[tx,tt-40,tx,tt-50],'#4a4650',1.3);sd4_dots(c,[[tx,tt-41,1.8]],'#d9b45a');c.beginPath();c.moveTo(tx+.6,tt-50);c.quadraticCurveTo(tx+6,tt-51,tx+11,tt-48.4);c.lineTo(tx+.6,tt-45);c.closePath();fs(c,'#3f78a8',OUT,1.1);
    /* the pretzel */
    sd4_beams(c,[tx-tr,-44,tx-tr-12,-44,tx-tr,-38,tx-tr-5,-44],'#3c3842',1.5);sd4_segs(c,[tx-tr-9,-44,tx-tr-9,-41],'#3c3842',.9);
    c.save();c.translate(tx-tr-9,-34.5);c.beginPath();c.moveTo(-3.6,4);c.bezierCurveTo(-9,0,-6,-7,-1,-5);c.bezierCurveTo(3,-3,-1,2,2.8,4);c.moveTo(3.6,4);c.bezierCurveTo(9,0,6,-7,1,-5);c.bezierCurveTo(-3,-3,1,2,-2.8,4);
      c.strokeStyle=OUT;c.lineWidth=4.4;c.lineCap='round';c.stroke();c.strokeStyle='#e0a03e';c.lineWidth=2.4;c.stroke();c.strokeStyle='rgba(255,240,190,.7)';c.lineWidth=.8;c.stroke();c.restore()},
  /* a market stall: a striped awning, a counter of apples, cabbages and pears, a crate and a sack beside */
  stall(c){shadow(c,36,8,1);const WD='#a8733f',WL='#c99258',WS='#7c5228';
    sd4_beams(c,[-25,-12,-25,-52,29,-12,29,-52],WS,2.4);
    /* the counter: its top, its front */
    sd4_poly(c,[-30,-18,26,-18,31,-24,-25,-24],WL,1.6);sd4_poly(c,[-30,0,26,0,26,-18,-30,-18],WD,2);
    {const s=[];for(let x=-23;x<26;x+=7)s.push(x,-1,x,-17);sd4_segs(c,s,'rgba(60,30,10,.4)',1)}sd4_fill(c,[-30,-17,26,-17,26,-14,-30,-14],'rgba(60,30,10,.25)');
    sd4_poly(c,[26,0,31,-5,31,-24,26,-18],WS,1.6);
    /* the goods */
    const pile=(L,col,hi,lw)=>{for(const q of L){ell(c,q[0],q[1],q[2],q[2]*.92);fs(c,col,OUT,lw||1.1)}sd4_dots(c,L.map(q=>[q[0]-q[2]*.35,q[1]-q[2]*.35,q[2]*.35,q[2]*.28]),hi)};
    rr(c,-28,-27,15,7,1);fs(c,'#c89a62',OUT,1.2);pile([[-25,-27.5,3],[-20.5,-28,3],[-16,-27.5,3],[-22.8,-31,3],[-18.2,-31.2,3]],'#d9453b','#ff9a8a');
    pile([[-7,-27,4.4],[-1,-27,4.4],[-4,-32,4.2]],'#6fae46','#b5e07a',1.3);sd4_segs(c,[-7,-29.6,-7,-24.6,-1,-29.6,-1,-24.6,-4,-34.6,-4,-29.4],'rgba(40,90,30,.6)',.9);
    c.beginPath();c.moveTo(6,-21);c.lineTo(5,-28);c.quadraticCurveTo(13,-30,21,-28);c.lineTo(20,-21);c.closePath();fs(c,'#b88d4e',OUT,1.3);pile([[9,-29.4,2.8],[13.2,-30,2.8],[17.4,-29.4,2.8],[11,-33,2.6],[15.4,-33,2.6]],'#e8c84a','#fff3a8');
    sd4_dots(c,[[22.5,-26.4,3.2,2.2]],'#f0d58a');ell(c,22.5,-26.4,3.2,2.2);c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
    /* the awning: red and cream stripes, its scalloped edge */
    const A=[-28,-60],B=[32,-60],C=[35,-46],D=[-33,-46];
    sd4_poly(c,[A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]],'#f6ecd8',2);
    for(let i=0;i<6;i++){const u0=i/6+.0,u1=u0+1/12,p0=sd4_lp(A,B,u0),p1=sd4_lp(A,B,u1),q0=sd4_lp(D,C,u0),q1=sd4_lp(D,C,u1);sd4_fill(c,[p0[0],p0[1],p1[0],p1[1],q1[0],q1[1],q0[0],q0[1]],'#d9483b')}
    sd4_fill(c,[A[0],A[1],B[0],B[1],B[0]+(C[0]-B[0])*.3,B[1]+(C[1]-B[1])*.3,A[0]+(D[0]-A[0])*.3,A[1]+(D[1]-A[1])*.3],'rgba(255,255,255,.18)');
    poly(c,[A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]]);c.strokeStyle=OUT;c.lineWidth=2;c.stroke();
    for(let i=0;i<12;i++){const x0=D[0]+(C[0]-D[0])*i/12,x1=D[0]+(C[0]-D[0])*(i+1)/12;c.beginPath();c.moveTo(x0,-46);c.quadraticCurveTo((x0+x1)/2,-39.5,x1,-46);c.closePath();fs(c,i%2?'#f6ecd8':'#d9483b',OUT,1.3)}
    sd4_beams(c,[-30,0,-30,-46,25,0,25,-46],WS,2.6);sd4_segs(c,[-31,-3,-31,-43,24,-3,24,-43],'rgba(255,220,170,.3)',1);
    sd4_beams(c,[2,-60,2,-68],WS,1.4);c.beginPath();c.moveTo(2.6,-68);c.lineTo(12,-66);c.lineTo(2.6,-63);c.closePath();fs(c,'#3f78a8',OUT,1.1);
    /* a crate and a sack beside */
    sd4_poly(c,[33,1,45,1,45,-10,33,-10],'#c89a62',1.6);sd4_segs(c,[33.5,-5,44.5,-5,34,0,44,-9.5],'rgba(90,60,20,.5)',1);
    c.beginPath();c.moveTo(-40,1);c.quadraticCurveTo(-43,-8,-38,-14);c.lineTo(-36,-17);c.lineTo(-33,-14);c.quadraticCurveTo(-29,-8,-31,1);c.closePath();fs(c,'#d8c39a',OUT,1.5);sd4_segs(c,[-38,-13.4,-33.4,-13.4],'#8a6a3a',1.2);sd4_fill(c,[-34,-12,-31,-2,-31,1,-35,1],'rgba(90,60,20,.22)')},
  /* the town well: a ring of stones, a little shingled roof on two posts, the winch, its rope and bucket */
  well(c){shadow(c,28,8,1);const ST='#aca394',STL='#c9c1b3',WD='#7c5228';
    sd4_beams(c,[-16,-18,-16,-52,16,-18,16,-52],WD,3.2);sd4_segs(c,[-17,-20,-17,-50],'rgba(255,220,170,.3)',1);
    /* the ring of stones */
    c.beginPath();c.moveTo(-19,-18);c.lineTo(-19,-1);c.ellipse(0,-1,19,6.2,0,Math.PI,0,true);c.lineTo(19,-18);c.closePath();fs(c,ST,OUT,2);
    c.save();c.clip();c.fillStyle='rgba(40,30,40,.22)';c.fillRect(6,-30,16,34);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-15,-30,5,34);
      c.beginPath();for(const y of[-12,-6]){c.moveTo(-19,y);c.ellipse(0,y,19,6.2,0,Math.PI,0,true)}c.strokeStyle='rgba(60,50,50,.4)';c.lineWidth=.9;c.stroke();
      const s=[];for(let r=0;r<3;r++){const y=-18+r*6;for(let j=0;j<6;j++){const a=Math.PI*(j+.5+(r%2)*.5)/6,x=-Math.cos(a)*19;s.push(x,y+Math.sin(a)*6.2,x,y+6+Math.sin(a)*6.2)}}sd4_segs(c,s,'rgba(60,50,50,.4)',.9);c.restore();
    ell(c,0,-18,20.5,7);fs(c,STL,OUT,2);ell(c,0,-18.4,14.5,4.6);fs(c,'#3a3540',OUT,1.2);ell(c,0,-17.6,11,3.2);c.fillStyle='#2f6d78';c.fill();c.fillStyle='rgba(200,240,250,.5)';ell(c,-4,-18.2,4,.9);c.fill();
    {const s=[];for(let j=0;j<12;j++){const a=j/12*TAU,b=a+.12;s.push(Math.cos(a)*17.5,-18+Math.sin(a)*5.8,Math.cos(a)*20,-18+Math.sin(a)*6.8)}sd4_segs(c,s,'rgba(60,50,50,.35)',.9)}
    sd4_segs(c,[-14,-22.4,-4,-24.6],'rgba(255,255,255,.4)',1.1);
    /* winch, rope, bucket */
    sd4_beams(c,[-16,-40,16,-40],'#8a6a4c',3.6);sd4_segs(c,[-6,-41.6,-6,-38.4,-3,-41.6,-3,-38.4,0,-41.6,0,-38.4,3,-41.6,3,-38.4],'#d8c39a',1.4);
    sd4_beams(c,[16,-40,21,-40,21,-40,21,-34],'#55505c',1.3);sd4_dots(c,[[21,-33,1.6]],'#7c5228');
    sd4_segs(c,[1.5,-38,1.5,-31],'#d8c39a',1.1);
    c.beginPath();c.moveTo(-3.6,-31);c.lineTo(6.6,-31);c.lineTo(5.6,-23);c.lineTo(-2.6,-23);c.closePath();fs(c,'#9a6a3a',OUT,1.3);sd4_segs(c,[-3.2,-28.4,6.2,-28.4,-2.8,-25,5.8,-25],'#55505c',1);
    c.beginPath();c.arc(1.5,-31,5,Math.PI,0);c.strokeStyle='#55505c';c.lineWidth=.9;c.stroke();
    /* the little roof */
    const A=[-21,-60],B=[21,-60],C=[27,-49],D=[-27,-49];
    sd4_poly(c,[B[0],B[1],C[0],C[1],C[0]+1,C[1]-4,B[0]+4,B[1]-1],'#5e3e24',1.3);
    sd4_poly(c,[A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]],'#8c6a4e',2);sd4_tiles(c,A,B,C,D,3,8,'rgba(50,30,15,.55)','rgba(255,220,180,.3)');
    sd4_beams(c,[A[0],A[1]-.5,B[0],B[1]-.5],'#6b4a30',2.6);
    sd4_poly(c,[-3.5,-65,3.5,-65,3,-60,-3,-60],'#6b4a30',1.2);
    sd4_dots(c,[[-24,1,1.8,1.1],[22,2.4,1.4,.9]],'rgba(70,90,110,.35)')},
  /* a hay cart at rest, its shafts on the ground, a pitchfork in the load */
  cart(c){shadow(c,40,7,1);const WD='#a8733f',WS='#7c5228',HY='#e7c25a',HL='#f7e19a',HD='#c09335';
    /* the far wheel, the shafts */
    ell(c,-2,-15,10.5,10.5);fs(c,'#7c5228',OUT,2);ell(c,-2,-15,7,7);c.fillStyle='rgba(30,20,10,.5)';c.fill();
    sd4_beams(c,[18,-15,44,-1],'#8a5c32',2.6);
    /* the bed */
    sd4_poly(c,[-30,-24,22,-24,26,-29,-26,-29],'#c48f58',1.4);
    /* hay */
    c.beginPath();c.moveTo(-32,-22);c.quadraticCurveTo(-36,-34,-25,-38);c.quadraticCurveTo(-18,-48,-4,-45);c.quadraticCurveTo(8,-51,17,-42);c.quadraticCurveTo(28,-38,26,-26);c.lineTo(22,-22);c.closePath();fs(c,HY,OUT,2);
    c.beginPath();c.moveTo(-25,-38);c.quadraticCurveTo(-18,-46,-4,-43);c.quadraticCurveTo(6,-48,14,-41);c.quadraticCurveTo(4,-44,-4,-40);c.quadraticCurveTo(-16,-42,-25,-38);c.closePath();c.fillStyle=HL;c.fill();
    c.beginPath();c.moveTo(12,-24);c.quadraticCurveTo(26,-30,22,-38);c.quadraticCurveTo(28,-34,26,-26);c.lineTo(22,-22);c.closePath();c.fillStyle='rgba(150,100,20,.3)';c.fill();
    {const s=[];const R=rng(5);for(let i=0;i<26;i++){const x=-28+R()*50,y=-24-R()*20,a=(R()-.5)*1.2,l=4+R()*5;s.push(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l*.5)}sd4_segs(c,s.slice(0,52),HD,.9);sd4_segs(c,s.slice(52),HL,.9)}
    sd4_segs(c,[-33,-24,-38,-21,-31,-30,-37,-28,24,-30,29,-27],HY,1.2);
    /* the pitchfork */
    sd4_beams(c,[8,-40,20,-62],'#b88d5a',1.6);c.save();c.translate(20,-62);c.rotate(-.5);sd4_segs(c,[-3,0,3,0],OUT,3);sd4_segs(c,[-3,0,3,0],'#8a8f98',1.3);for(const x of[-3,0,3]){sd4_segs(c,[x,0,x,-6],OUT,2.6);sd4_segs(c,[x,0,x,-6],'#b9bec8',1)}c.restore();
    /* the near side of the bed, the near wheel, the near shaft */
    sd4_poly(c,[-30,-24,22,-24,22,-14,-30,-14],WD,2);sd4_segs(c,[-29,-19,21,-19],'rgba(60,30,10,.4)',1);sd4_segs(c,[-29,-23,21,-23],'rgba(255,220,170,.35)',1);sd4_beams(c,[-30,-24,-30,-14,-12,-24,-12,-14,6,-24,6,-14,22,-24,22,-14],WS,1.6);
    sd4_beams(c,[20,-17,48,-2],'#9a6a3a',3);sd4_segs(c,[21,-18.4,46,-4.4],'rgba(255,220,170,.35)',1);
    ell(c,-9,-11,11.5,11.5);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle='#8a5c32';c.lineWidth=3.4;c.stroke();c.strokeStyle='#55505c';c.lineWidth=1;ell(c,-9,-11,12.6,12.6);c.stroke();
    {const s=[];for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;s.push(-9,-11,-9+Math.cos(a)*10,-11+Math.sin(a)*10)}sd4_segs(c,s,OUT,2.6);sd4_segs(c,s,'#b07a44',1.2)}ell(c,-9,-11,3,3);fs(c,'#6b4a30',OUT,1.3);sd4_dots(c,[[-9,-11,1]],'#55505c');
    sd4_dots(c,[[30,1,1.4,.8],[-26,2,1.6,.9],[36,-1,1.2,.7]],HD)},
  /* a street lamp: an iron post on a stone foot, a scrolled arm, a glass lantern lit */
  slamp(c){shadow(c,11,4,1);glow(c,0,-70,26,'255,196,110',.5);const IR='#3d3b48',IL='#6a6878';
    sd4_poly(c,[-7,0,7,0,6,-6,-6,-6],'#a39b8e',1.6);sd4_poly(c,[-4.5,-6,4.5,-6,3.4,-10,-3.4,-10],'#8d8580',1.4);
    rr(c,-2.2,-62,4.4,53,1.6);fs(c,IR,OUT,1.6);sd4_segs(c,[-.9,-59,-.9,-12],IL,1);
    for(const y of[-24,-58]){rr(c,-3.6,y-1.8,7.2,3.6,1);fs(c,IR,OUT,1.2)}
    for(const s of[-1,1]){c.beginPath();c.moveTo(0,-56);c.quadraticCurveTo(s*7,-56,s*7,-61);c.arc(s*5,-61,2,0,Math.PI*1.4,s>0);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=IR;c.lineWidth=1.3;c.stroke()}
    sd4_poly(c,[-4.5,-61,4.5,-61,3,-64,-3,-64],IR,1.3);
    sd4_poly(c,[-6.4,-77,6.4,-77,4.8,-64,-4.8,-64],'#ffd57a',1.6);sd4_fill(c,[-5.4,-75.6,-1.6,-75.6,-1.8,-65.4,-4.2,-65.4],'rgba(255,250,220,.7)');
    glow(c,0,-70,10,'255,240,180',.8);sd4_dots(c,[[0,-69,1.6,2.6]],'#fff8e0');
    sd4_segs(c,[0,-77,0,-64,-6.4,-77,-4.8,-64,6.4,-77,4.8,-64],IR,1.4);
    sd4_poly(c,[-8.4,-77,8.4,-77,0,-85],IR,1.5);sd4_fill(c,[-4,-79,0,-84,-1,-78],'rgba(200,200,220,.3)');sd4_dots(c,[[0,-86.4,1.8]],IR);ell(c,0,-86.4,1.8,1.8);c.strokeStyle=OUT;c.lineWidth=1.1;c.stroke()}
};

/* ================= which scenery stands where: [fn, weight, road clearance, sway, spacing] ================= */
const SIDE_DECOR_SETS={
  deep:[[SIDE_DEC.stalag,5,52,0,34],[SIDE_DEC.crystal,2.4,48,0,32],[SIDE_DEC.fungus,2.4,48,.01,30],[SIDE_DEC.pillar,1,56,0,46],[SIDE_DEC.chains,.8,52,.005,40]],
  coast:[[SIDE_DEC.grass,5,40,.03,20],[SIDE_DEC.drift,2,46,0,42],[SIDE_DEC.crab,1.6,44,0,36],[SIDE_DEC.nets,1,52,.006,52],[SIDE_DEC.boat,1,52,0,56],[SIDE_DEC.hut,.6,74,0,86]],
  city:[[SIDE_DEC.house1,2,88,0,84],[SIDE_DEC.house2,2,90,0,100],[SIDE_DEC.house3,2,90,0,92],[SIDE_DEC.stall,1.2,54,0,56],[SIDE_DEC.well,.6,50,0,46],[SIDE_DEC.cart,.8,52,0,56],[SIDE_DEC.slamp,1.1,40,0,44]]
};

/* ================= the lands' own ground detail ================= */
const SIDE_GROUND={
  /* violet-grey rock floor: seamed plates, basalt columns, faintly lit cracks, pebbles, crystal glints, glowing moss */
  deep(c,R,FW,FH,far){const A=FW*FH/921600,N=n=>Math.round(n*A);c.lineCap='round';c.lineJoin='round';
    for(let i=0,n=N(34);i<n;i++){const x=R()*FW,y=R()*FH,r=26+R()*42;if(!far(x,y,r+22))continue;const m=6+(R()*3|0),p=[];for(let j=0;j<m;j++){const a=j/m*TAU+R()*.5,q=r*(.75+R()*.3);p.push(x+Math.cos(a)*q,y+Math.sin(a)*q*.55)}
      c.beginPath();sd4_pts(c,p);c.fillStyle=R()<.5?'rgba(160,150,190,.07)':'rgba(20,12,36,.08)';c.fill();
      c.save();c.translate(0,1.6);c.strokeStyle='rgba(200,190,230,.14)';c.lineWidth=1.4;c.stroke();c.restore();c.strokeStyle='rgba(24,16,40,.3)';c.lineWidth=1.4;c.stroke()}
    for(let i=0,n=N(7);i<n;i++){const x0=R()*FW,y0=R()*FH,rr0=30+R()*30,s=8+R()*3;if(!far(x0,y0,rr0+24))continue;const g=[[],[],[]],K=Math.ceil(rr0/s);
      for(let q=-K;q<=K;q++)for(let r=-K;r<=K;r++){const cx=x0+s*1.5*q,cy=y0+s*1.732*(r+q/2)*.55,d=Math.hypot((cx-x0)/rr0,(cy-y0)/(rr0*.55));if(d>1-R()*.35)continue;g[(R()*3)|0].push(cx,cy)}
      const hex=(cx,cy)=>{for(let j=0;j<6;j++){const a=j*Math.PI/3,x=cx+Math.cos(a)*s*.92,y=cy+Math.sin(a)*s*.92*.55;j?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()};
      const cols=['rgba(132,122,155,.45)','rgba(100,92,122,.45)','rgba(150,142,175,.4)'];
      for(let k=0;k<3;k++){c.beginPath();for(let j=0;j<g[k].length;j+=2)hex(g[k][j],g[k][j+1]);c.fillStyle=cols[k];c.fill()}
      c.beginPath();for(const L of g)for(let j=0;j<L.length;j+=2)hex(L[j],L[j+1]);c.strokeStyle='rgba(28,20,44,.5)';c.lineWidth=1.1;c.stroke();
      c.beginPath();for(const L of g)for(let j=0;j<L.length;j+=2){const cx=L[j],cy=L[j+1];c.moveTo(cx-s*.85,cy-.4);c.lineTo(cx-s*.42,cy-s*.44);c.lineTo(cx+s*.42,cy-s*.44)}c.strokeStyle='rgba(215,205,240,.3)';c.lineWidth=.9;c.stroke()}
    /* cracks: a wandering line, wider where it starts, branching; most have a faint violet light deep in them */
    for(let i=0,n=N(42);i<n;i++){let x=R()*FW,y=R()*FH;if(!far(x,y,40))continue;const p=[x,y],lit=R()<.62;let a=R()*TAU;
      for(let j=0;j<8;j++){a+=(R()-.5)*1.3;const l=6+R()*9,nx=x+Math.cos(a)*l,ny=y+Math.sin(a)*l*.6;if(j%2&&!far(nx,ny,22))break;x=nx;y=ny;p.push(x,y)}if(p.length<6)continue;
      const br=[];for(let j=4;j<p.length-2;j+=2)if(R()<.45){let bx=p[j],by=p[j+1],ba=Math.atan2(p[j+3]-by,p[j+2]-bx)+(R()<.5?1:-1)*(.7+R()*.6);const q=[bx,by];for(let k=0;k<2;k++){bx+=Math.cos(ba)*(5+R()*5);by+=Math.sin(ba)*(5+R()*5)*.6;ba+=(R()-.5);q.push(bx,by)}br.push(q)}
      const path=(L)=>{c.moveTo(L[0],L[1]);for(let j=2;j<L.length;j+=2)c.lineTo(L[j],L[j+1])};
      c.beginPath();path(p);for(const q of br)path(q);if(lit){c.strokeStyle='rgba(165,105,255,.12)';c.lineWidth=7;c.stroke()}c.strokeStyle='rgba(20,12,34,.6)';c.lineWidth=1.6;c.stroke();
      c.beginPath();path(p.slice(0,Math.min(p.length,8)));c.strokeStyle='rgba(20,12,34,.55)';c.lineWidth=2.8;c.stroke();
      c.beginPath();path(p.slice(0,Math.min(p.length,6)));c.strokeStyle='rgba(225,220,240,.18)';c.lineWidth=1;c.save();c.translate(.4,1.6);c.stroke();c.restore();
      if(lit){c.beginPath();path(p);for(const q of br)path(q);c.strokeStyle='rgba(205,160,255,.6)';c.lineWidth=.8;c.stroke();if(R()<.45)glow(c,p[2],p[3],12,'170,110,255',.24)}}
    {const L=[],H=[],D=[];for(let i=0,n=N(110);i<n;i++){const x0=R()*FW,y0=R()*FH;if(!far(x0,y0,36))continue;for(let j=0,m=1+(R()*3|0);j<m;j++){const x=x0+(R()-.5)*16,y=y0+(R()-.5)*8,s=1.1+R()*2.6;D.push([x+.6,y+.9,s*1.25,s*.8]);(R()<.5?L:H).push([x,y,s*1.15,s*.75])}}
      sd4_dots(c,D,'rgba(28,20,44,.5)');sd4_dots(c,L,'#6f6880');sd4_dots(c,H,'#867f96');sd4_dots(c,L.concat(H).map(q=>[q[0]-q[2]*.3,q[1]-q[3]*.35,q[2]*.4,q[3]*.32]),'rgba(225,215,245,.4)')}
    for(let i=0,n=N(30);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,32))continue;const s=3+R()*3;c.fillStyle='rgba(28,20,44,.35)';ell(c,x+1,y+1.6,s*1.3,s*.6);c.fill();ell(c,x,y,s*1.2,s*.72);c.fillStyle=R()<.5?'#77708a':'#8a839c';c.fill();c.strokeStyle='rgba(30,20,48,.7)';c.lineWidth=1;c.stroke();c.fillStyle='rgba(220,210,240,.35)';ell(c,x-s*.35,y-s*.3,s*.5,s*.24);c.fill()}
    {const L=[];for(let i=0,n=N(130);i<n;i++){const x0=R()*FW,y0=R()*FH;if(!far(x0,y0,34))continue;for(let j=0;j<4;j++)L.push([x0+(R()-.5)*18,y0+(R()-.5)*10,.6+R()*.8])}sd4_dots(c,L,'rgba(215,205,235,.24)')}
    for(let i=0,n=N(24);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,32))continue;glow(c,x,y-2,10,'170,110,255',.25);for(let j=0;j<2+(R()*3|0);j++){const a=-Math.PI/2+(R()-.5)*1.6,l=3+R()*4,w=1.3+R()*.8,bx=x+(R()-.5)*6,by=y+(R()-.5)*2;
        c.beginPath();c.moveTo(bx-w*Math.sin(-a),by);c.lineTo(bx+Math.cos(a)*l,by+Math.sin(a)*l);c.lineTo(bx+w*Math.sin(-a),by);c.closePath();c.fillStyle='#b98af0';c.fill();c.strokeStyle='rgba(50,24,90,.75)';c.lineWidth=.8;c.stroke()}sd4_spark(c,[[x,y-4,2.4]],'rgba(255,245,255,.85)')}
    for(let i=0,n=N(18);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,30))continue;c.fillStyle='rgba(60,200,180,.1)';ell(c,x,y,12,5);c.fill();const L=[];for(let j=0;j<10;j++)L.push([x+(R()-.5)*20,y+(R()-.5)*8,.7+R()*.9]);sd4_dots(c,L,'rgba(120,245,215,.7)')}
    for(let i=0,n=N(6);i<n;i++){const x=R()*FW,y=R()*FH,r=7+R()*9;if(!far(x,y,r+30))continue;c.fillStyle='rgba(22,60,70,.5)';ell(c,x,y,r,r*.42);c.fill();c.fillStyle='rgba(150,220,230,.35)';ell(c,x-r*.3,y-r*.12,r*.45,r*.1);c.fill()}},
  /* pale sand: wind ripples, shells, tracks, dune grass, kelp */
  coast(c,R,FW,FH,far){const A=FW*FH/921600,N=n=>Math.round(n*A);c.lineCap='round';c.lineJoin='round';
    for(let i=0,n=N(16);i<n;i++){const x=R()*FW,y=R()*FH,r=30+R()*40;if(!far(x,y,r+24))continue;c.fillStyle='rgba(140,160,90,.12)';ell(c,x,y,r,r*.45);c.fill()}
    for(let i=0,n=N(64);i<n;i++){const x=R()*FW,y=R()*FH,w=46+R()*90,m=3+(R()*3|0),tl=(R()-.5)*.25,ph=R()*TAU;if(!far(x,y,w*.5+18)||!far(x-w*.45,y,20)||!far(x+w*.45,y,20))continue;
      for(const k of[0,1]){c.beginPath();for(let j=0;j<m;j++){const yy=y+(j-(m-1)/2)*7,ww=w*(1-Math.abs(j-(m-1)/2)*.22);for(let s=0;s<=12;s++){const u=s/12-.5,px=x+u*ww,py=yy+u*ww*tl+Math.sin(u*ww*.28+ph+j)*1.6+(k?0:1.5);s?c.lineTo(px,py):c.moveTo(px,py)}}
        c.strokeStyle=k?'rgba(255,251,236,.62)':'rgba(165,128,74,.26)';c.lineWidth=k?1.4:1.8;c.stroke()}}
    {const L=[],P=[];for(let i=0,n=N(105);i<n;i++){const x0=R()*FW,y0=R()*FH;if(!far(x0,y0,34))continue;for(let j=0;j<4;j++)(R()<.7?L:P).push([x0+(R()-.5)*18,y0+(R()-.5)*10,.5+R()*.8])}sd4_dots(c,L,'rgba(255,255,255,.7)');sd4_dots(c,P,'rgba(230,150,140,.55)')}
    {const L=[],D=[];for(let i=0,n=N(42);i<n;i++){const x0=R()*FW,y0=R()*FH;if(!far(x0,y0,32))continue;for(let j=0,m=1+(R()*3|0);j<m;j++){const x=x0+(R()-.5)*12,y=y0+(R()-.5)*6,s=1.2+R()*2;D.push([x+.5,y+.8,s*1.2,s*.7]);L.push([x,y,s*1.1,s*.7])}}sd4_dots(c,D,'rgba(110,90,60,.35)');sd4_dots(c,L,'#b3aa9c');sd4_dots(c,L.map(q=>[q[0]-q[2]*.3,q[1]-q[3]*.35,q[2]*.4,q[3]*.3]),'rgba(255,255,255,.55)')}
    for(let i=0,n=N(84);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,28))continue;const s=2.4+R()*2,t=R(),ol='rgba(90,60,50,.75)';
      if(t<.45){const col=['#f4bca6','#f6e8cc','#f2a77c','#fff4e4'][(R()*4)|0];c.beginPath();c.moveTo(x,y+s*.55);c.lineTo(x-s,y-s*.25);c.quadraticCurveTo(x,y-s*1.35,x+s,y-s*.25);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ol;c.lineWidth=.8;c.stroke();
        c.beginPath();for(const u of[-.55,-.2,.2,.55]){c.moveTo(x,y+s*.45);c.lineTo(x+u*s*1.2,y-s*.7+Math.abs(u)*s*.4)}c.strokeStyle='rgba(160,90,70,.5)';c.lineWidth=.6;c.stroke()}
      else if(t<.7){ell(c,x,y,s*.9,s*.6);c.fillStyle='#f3e6cc';c.fill();c.strokeStyle=ol;c.lineWidth=.8;c.stroke();c.beginPath();c.arc(x-s*.1,y,s*.38,0,Math.PI*1.6);c.strokeStyle='rgba(150,95,55,.75)';c.lineWidth=.7;c.stroke();c.beginPath();c.moveTo(x+s*.8,y+s*.1);c.lineTo(x+s*1.5,y+s*.25);c.lineTo(x+s*.75,y+s*.45);c.fillStyle='#e6d3b0';c.fill()}
      else{c.save();c.translate(x,y);c.rotate((R()-.5)*1.6);ell(c,0,0,s*.95,s*.42);c.fillStyle='#384260';c.fill();c.strokeStyle='rgba(30,25,45,.8)';c.lineWidth=.7;c.stroke();c.fillStyle='rgba(170,200,240,.6)';ell(c,-s*.2,-s*.12,s*.4,s*.12);c.fill();c.restore()}}
    for(let i=0,n=N(5);i<n;i++){let x=R()*FW,y=R()*FH;if(!far(x,y,50))continue;let a=R()*TAU;const steps=10+(R()*12|0);for(let j=0;j<steps;j++){a+=(R()-.5)*.25;x+=Math.cos(a)*10;y+=Math.sin(a)*6;const sd=(j%2?1:-1)*3.2,px=x-Math.sin(a)*sd,py=y+Math.cos(a)*sd*.6;if(!far(px,py,24))break;
        c.save();c.translate(px,py);c.rotate(Math.atan2(Math.sin(a)*.6,Math.cos(a)));c.fillStyle='rgba(150,112,62,.32)';ell(c,0,0,2.8,1.4);c.fill();ell(c,3.6,0,1.1,1.2);c.fill();c.fillStyle='rgba(255,250,235,.4)';ell(c,-.6,-.8,1.8,.4);c.fill();c.restore()}}
    for(let i=0,n=N(4);i<n;i++){let x=R()*FW,y=R()*FH;if(!far(x,y,40))continue;const a=R()*TAU,s=[];for(let j=0;j<9;j++){x+=Math.cos(a)*7+(R()-.5)*2;y+=Math.sin(a)*4.2+(R()-.5)*2;const sd=(j%2?1:-1)*2,px=x-Math.sin(a)*sd,py=y+Math.cos(a)*sd;if(!far(px,py,22))break;
        for(const d of[-.6,0,.6])s.push(px,py,px+Math.cos(a+d)*3.4,py+Math.sin(a+d)*2.2);s.push(px,py,px-Math.cos(a)*1.4,py-Math.sin(a)*.9)}sd4_segs(c,s,'rgba(140,100,55,.5)',.9)}
    for(let i=0,n=N(70);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,30))continue;const sz=.8+R()*.6;c.fillStyle='rgba(120,110,60,.2)';ell(c,x,y+.5,6*sz,1.8*sz);c.fill();
      for(const k of[0,1]){c.beginPath();for(let j=-3;j<=3;j++){if((j+3)%2!==k)continue;const l=(5+R()*5)*sz;c.moveTo(x+j*.8,y);c.quadraticCurveTo(x+j*1.6,y-l*.6,x+j*2.8,y-l)}c.strokeStyle=k?'rgba(206,190,120,.9)':'rgba(118,140,78,.85)';c.lineWidth=1.3;c.stroke()}}
    for(let i=0,n=N(22);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,30))continue;c.beginPath();c.moveTo(x-7,y);c.bezierCurveTo(x-3,y-4,x+1,y+3,x+7,y-1);c.moveTo(x-2,y+.5);c.quadraticCurveTo(x,y+4,x+4,y+3);c.strokeStyle='rgba(70,95,45,.75)';c.lineWidth=1.8;c.stroke();sd4_dots(c,[[x-3,y-.8,1],[x+4,y-.2,.9]],'rgba(120,150,70,.8)')}
    for(let i=0,n=N(12);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,30))continue;const a=(R()-.5)*1.2,l=5+R()*6;sd4_segs(c,[x,y,x+Math.cos(a)*l,y+Math.sin(a)*l*.5],'rgba(120,95,70,.6)',1.6);sd4_segs(c,[x,y-.5,x+Math.cos(a)*l,y+Math.sin(a)*l*.5-.5],'rgba(240,230,215,.6)',.7)}
    for(let i=0,n=N(3);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,30))continue;c.save();c.translate(x,y);c.rotate(R()*TAU);c.scale(1,.62);c.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5,r=j%2?1.7:4.6;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.restore();c.fillStyle='#ee8a4c';c.fill();c.strokeStyle='rgba(110,50,30,.7)';c.lineWidth=.8;c.stroke()}},
  /* grey-brown cobbles laid in patches, flagstones, raised kerbs, cracks with weeds in them, iron drains, puddles, straw and litter */
  city(c,R,FW,FH,far){const A=FW*FH/921600,N=n=>Math.round(n*A);c.lineCap='round';c.lineJoin='round';
    /* cobbles: rounded stones in staggered rows, worn away at the patch's edge */
    const cob=['#b4a894','#9c907d','#c6bba8','#8c806e'];
    for(let i=0,n=N(27);i<n;i++){const x0=R()*FW,y0=R()*FH,rx=24+R()*40,ry=rx*(.5+R()*.18);if(!far(x0,y0,rx+22))continue;const sw=7.6,sh=5,g=[[],[],[],[]],all=[];
      for(let row=-Math.ceil(ry/sh);row<=Math.ceil(ry/sh);row++){const y=y0+row*sh,off=(row&1)*sw*.5;for(let x=x0-rx-sw+off;x<x0+rx+sw;x+=sw){const dx=(x-x0)/rx,dy=(y-y0)/ry;if(dx*dx+dy*dy>1-R()*.45)continue;const s=[x+(R()-.5)*1.2,y+(R()-.5)*.8,2.9+R()*.8,1.9+R()*.4];g[(R()*4)|0].push(s);all.push(s)}}
      c.globalAlpha=.8;sd4_dots(c,all.map(s=>[s[0]+.3,s[1]+.8,s[2]+.8,s[3]+.7]),'rgba(58,46,36,.5)');for(let k=0;k<4;k++)sd4_dots(c,g[k],cob[k]);
      sd4_dots(c,all.map(s=>[s[0]-s[2]*.3,s[1]-s[3]*.38,s[2]*.45,s[3]*.3]),'rgba(255,250,240,.4)');c.globalAlpha=1}
    /* little paved squares: flagstones raised on a kerb, its stones and its face showing along the front */
    for(let i=0,n=N(6);i<n;i++){const w=56+R()*70,h=24+R()*20,x0=R()*FW,y0=R()*FH;if(!far(x0+w/2,y0+h/2,Math.max(w,h)*.5+24)||!far(x0,y0,18)||!far(x0+w,y0,18)||!far(x0,y0+h+6,18)||!far(x0+w,y0+h+6,18))continue;
      c.fillStyle='rgba(40,30,25,.22)';c.fillRect(x0+2,y0+h+3,w,4.5);
      c.beginPath();sd4_rrp(c,x0,y0,w,h,2);c.fillStyle='rgba(200,191,175,.75)';c.fill();
      const s=[],hl=[];for(let y=y0+9;y<y0+h-1;y+=9)s.push(x0+1,y,x0+w-1,y);for(let y=y0,r=0;y<y0+h-1;y+=9,r++){let x=x0+4+R()*10;while(x<x0+w-5){s.push(x,y+.5,x,Math.min(y+9,y0+h)-.5);hl.push(x+1,y+1.2,x+9,y+1.2);x+=12+R()*9}}
      sd4_segs(c,s,'rgba(60,48,38,.42)',.9);sd4_segs(c,hl,'rgba(255,252,244,.4)',.8);
      c.beginPath();sd4_rrp(c,x0,y0,w,h,2);c.strokeStyle='#d6cdbc';c.lineWidth=2.6;c.stroke();
      c.fillStyle='#8f8574';c.fillRect(x0,y0+h,w,3.4);const k=[];for(let x=x0+11;x<x0+w-2;x+=11)k.push(x,y0+h-1.2,x,y0+h+3.4);sd4_segs(c,k,'rgba(50,40,32,.55)',.9);
      c.beginPath();c.moveTo(x0,y0+h+3.4);c.lineTo(x0+w,y0+h+3.4);c.strokeStyle='rgba(43,33,48,.55)';c.lineWidth=1;c.stroke();c.beginPath();sd4_rrp(c,x0-1.3,y0-1.3,w+2.6,h+2.6,2.6);c.strokeStyle='rgba(43,33,48,.45)';c.lineWidth=.9;c.stroke()}
    for(let i=0,n=N(34);i<n;i++){let x=R()*FW,y=R()*FH;if(!far(x,y,30))continue;const p=[x,y];for(let j=0;j<3;j++){const nx=x+(R()-.5)*34,ny=y+(R()-.5)*20;if(!far(nx,ny,20))break;x=nx;y=ny;p.push(x,y)}if(p.length<4)continue;
      c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.strokeStyle='rgba(55,44,34,.5)';c.lineWidth=1.2;c.stroke();
      if(R()<.5){const wx=p[2],wy=p[3];c.beginPath();for(let j=-2;j<=2;j++){c.moveTo(wx,wy);c.lineTo(wx+j*1.6,wy-3-R()*2.6)}c.strokeStyle='rgba(95,140,60,.9)';c.lineWidth=1.1;c.stroke()}}
    for(let i=0,n=N(4);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,38))continue;c.fillStyle='rgba(50,60,70,.2)';ell(c,x+2,y+7,10,4);c.fill();
      c.beginPath();sd4_rrp(c,x-10,y-6,20,12,2.4);c.fillStyle='#bab09f';c.fill();c.strokeStyle='rgba(43,33,48,.75)';c.lineWidth=1.2;c.stroke();c.beginPath();sd4_rrp(c,x-7,y-3.6,14,7.2,1.4);c.fillStyle='#2e2b33';c.fill();
      sd4_segs(c,[x-4.6,y-3.4,x-4.6,y+3.4,x-1.6,y-3.4,x-1.6,y+3.4,x+1.4,y-3.4,x+1.4,y+3.4,x+4.4,y-3.4,x+4.4,y+3.4],'#6c6874',1.3);sd4_segs(c,[x-9,y-5,x+8,y-5],'rgba(255,255,255,.35)',.9)}
    for(let i=0,n=N(7);i<n;i++){const x=R()*FW,y=R()*FH,r=6+R()*10;if(!far(x,y,r+26))continue;c.fillStyle='rgba(70,82,96,.42)';ell(c,x,y,r,r*.42);c.fill();c.fillStyle='rgba(190,215,235,.4)';ell(c,x-r*.25,y-r*.1,r*.5,r*.1);c.fill()}
    {const L=[],D=[];for(let i=0,n=N(90);i<n;i++){const x0=R()*FW,y0=R()*FH;if(!far(x0,y0,34))continue;for(let j=0;j<4;j++)(R()<.6?D:L).push([x0+(R()-.5)*18,y0+(R()-.5)*10,.6+R()*.9])}sd4_dots(c,D,'rgba(70,58,46,.35)');sd4_dots(c,L,'rgba(235,228,215,.4)')}
    {const s=[],lv=[];for(let i=0,n=N(46);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,28))continue;if(R()<.7){const a=R()*TAU,l=3+R()*4;s.push(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l*.6)}else lv.push([x,y,1.8,1.1])}
      sd4_segs(c,s,'rgba(215,180,90,.75)',1);sd4_dots(c,lv,'rgba(200,120,50,.7)')}
    for(let i=0,n=N(30);i<n;i++){const x=R()*FW,y=R()*FH;if(!far(x,y,28))continue;c.beginPath();for(let j=-2;j<=2;j++){c.moveTo(x+j*.6,y);c.lineTo(x+j*1.8,y-3-R()*3)}c.strokeStyle=R()<.5?'rgba(95,140,60,.85)':'rgba(130,170,80,.85)';c.lineWidth=1.1;c.stroke()}}
};

/* ----- optional road dressing along road p (a buildPath result), painted right after roadDetail(c,p,R,th,o) for each full road and the
   side strips' X.ext stretches. Hung on the land's ground function so SIDE_GROUND keeps its three keys. ----- */
function sd4_slabs(c,p,R,lanes,len,tint,dark,lite){const o={},L=p.len,at=(d,off)=>{pathAt(p,d,o);return[o.x-o.ty*off,o.y+o.tx*off]},js=[],hs=[];
  for(const ln of lanes){for(let d=ln[2]-len;d<L;d+=len){const d0=Math.max(0,d),d1=Math.min(L,d+len);if(d1-d0<2)continue;
      if(R()<tint){const a=at(d0+.8,ln[0]+.8),b=at(d1-.8,ln[0]+.8),e=at(d1-.8,ln[1]-.8),f=at(d0+.8,ln[1]-.8);sd4_fill(c,[a[0],a[1],b[0],b[1],e[0],e[1],f[0],f[1]],R()<.5?'rgba(255,250,240,.14)':'rgba(40,30,50,.09)')}
      if(d>0){const a=at(d,ln[0]),b=at(d,ln[1]);js.push(a[0],a[1],b[0],b[1]);const a2=at(d+1.3,ln[0]+.8),b2=at(d+1.3,ln[1]-.8);hs.push(a2[0],a2[1],b2[0],b2[1])}}}
  sd4_segs(c,hs,lite,.8);sd4_segs(c,js,dark,1.1);
  for(let i=1;i<lanes.length;i++){const off=lanes[i][0];c.beginPath();for(let d=0;d<=L;d+=6){const q=at(Math.min(d,L),off);d?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.strokeStyle=dark;c.lineWidth=1.1;c.stroke()}}
SIDE_GROUND.deep.road=function(c,p,R,th){c.lineCap='round';c.lineJoin='round';sd4_slabs(c,p,R,[[-23,0,0],[0,23,9]],18,.5,'rgba(48,38,58,.38)','rgba(255,255,255,.2)');
  const o={};for(let i=0,n=p.len/90|0;i<n;i++){pathAt(p,R()*p.len,o);const off=(R()-.5)*36,x=o.x-o.ty*off,y=o.y+o.tx*off,a=R()*TAU;sd4_segs(c,[x,y,x+Math.cos(a)*6,y+Math.sin(a)*4,x+Math.cos(a)*6,y+Math.sin(a)*4,x+Math.cos(a+.8)*10,y+Math.sin(a+.8)*6],'rgba(40,30,50,.4)',.9)}};
SIDE_GROUND.city.road=function(c,p,R,th){c.lineCap='round';c.lineJoin='round';const o={},L=p.len,at=(d,off)=>{pathAt(p,d,o);return[o.x-o.ty*off,o.y+o.tx*off]};
  sd4_slabs(c,p,R,[[-22,-7.3,0],[-7.3,7.3,6],[7.3,22,3]],12,.45,'rgba(70,58,46,.36)','rgba(255,255,255,.26)');
  /* kerbstones along both edges */
  for(const s of[-1,1]){const q=[],J=[];for(let d=0;d<L;d+=10.5){const d1=Math.min(L,d+10.5);const a=at(d,s*22.4),b=at(d1,s*22.4),e=at(d1,s*29.4),f=at(d,s*29.4);q.push([a[0],a[1],b[0],b[1],e[0],e[1],f[0],f[1]]);J.push(a[0],a[1],f[0],f[1])}
    c.beginPath();for(const r of q)sd4_pts(c,r);c.fillStyle='#d3cab9';c.fill();sd4_segs(c,J,'rgba(60,48,38,.55)',1);
    for(const k of[22.4,29.4]){c.beginPath();for(let d=0;d<=L;d+=6){const z=at(Math.min(d,L),s*k);d?c.lineTo(z[0],z[1]):c.moveTo(z[0],z[1])}c.strokeStyle=k>23?'rgba(43,33,48,.6)':'rgba(70,58,46,.45)';c.lineWidth=k>23?1.3:1;c.stroke()}
    c.beginPath();for(let d=0;d<=L;d+=6){const z=at(Math.min(d,L),s*23.6);d?c.lineTo(z[0],z[1]):c.moveTo(z[0],z[1])}c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.9;c.stroke()}};
SIDE_GROUND.coast.road=function(c,p,R,th){const o={},W=[],P=[],G=[];for(let i=0,n=p.len/3|0;i<n;i++){pathAt(p,R()*p.len,o);const off=(R()-.5)*44,x=o.x-o.ty*off,y=o.y+o.tx*off,r=R();(r<.55?W:r<.8?P:G).push([x,y,.6+R()*1.1,.5+R()*.7])}
  sd4_dots(c,G,'rgba(150,130,100,.45)');sd4_dots(c,P,'rgba(240,170,150,.6)');sd4_dots(c,W,'rgba(255,255,255,.85)');
  for(let i=0,n=p.len/60|0;i<n;i++){pathAt(p,R()*p.len,o);const off=(R()-.5)*36,x=o.x-o.ty*off,y=o.y+o.tx*off,s=1.8+R()*1.2;c.beginPath();c.moveTo(x,y+s*.5);c.lineTo(x-s,y-s*.25);c.quadraticCurveTo(x,y-s*1.3,x+s,y-s*.25);c.closePath();c.fillStyle=R()<.5?'#f6d2c2':'#fff6e8';c.fill();c.strokeStyle='rgba(120,80,60,.5)';c.lineWidth=.6;c.stroke()}};

/* ================= side story I, "The Mountain Knocks": the things behind the door =================
   PALE_ART the Pale crawler (h 26, r 11). SNUFFER_ART the Lamp-eater (h 46, r 13): P.drinkK 0..1 drinks a lamp's light, the stream starting
   ~21 ahead of the snout. KNOCKER_ART the boss (h 125, r 32, drawn live): P.knockK slams the ring down (lands at .8), P.callK 0..1, k a backhand at .5.
   Signature (c,a,k,t,P,D) as ENEMY_ART: origin the middle of the feet, facing right, y up negative; D = the hollowed world. Colours go through
   REMAP (story silhouettes) and effects outside the body are skipped under it. Idle loops every 2 s and the walk every 2*PI of a, as the
   picture cache expects. Helpers are prefixed sk1_. */

/* ---------- small shared tools ---------- */
/* finest touches (teeth outlines, rivets, wrinkles) only when drawn big enough on screen to see them */
var sk1_hi=true;
function sk1_lod(c){try{const m=c.getTransform();sk1_hi=Math.hypot(m.a,m.b)>=2.2}catch(_){sk1_hi=true}}
function sk1_c(x){return REMAP&&typeof x==='string'?REMAP(x):x}
function sk1_f(c,col){c.fillStyle=sk1_c(col);c.fill()}
function sk1_s(c,col,lw){c.strokeStyle=sk1_c(col);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.stroke()}
function sk1_ss(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
function sk1_seg(u,a,b){return sk1_ss((u-a)/(b-a))}
/* keyframes: K = [[u, v1, v2, ...], ...] sorted by u, eased between */
function sk1_kf(K,u){if(u<=K[0][0])return K[0].slice(1);for(let i=0;i<K.length-1;i++){const A=K[i],B=K[i+1];if(u<=B[0]){const f=sk1_ss((u-A[0])/(B[0]-A[0])),o=[];for(let j=1;j<A.length;j++)o.push(A[j]+(B[j]-A[j])*f);return o}}return K[K.length-1].slice(1)}
/* two-bone reach from root (rx,ry) toward (ax,ay): returns [joint x, joint y, end x, end y]; bend +1 puts the joint clockwise of the line */
function sk1_ik(rx,ry,ax,ay,L1,L2,bend){let dx=ax-rx,dy=ay-ry,d=Math.hypot(dx,dy)||.01;const mx=L1+L2-.05,mn=Math.abs(L1-L2)+.3;
  if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}else if(d<mn){dx*=mn/d;dy*=mn/d;d=mn}
  const b=Math.atan2(dy,dx),al=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),an=b+bend*al;return[rx+Math.cos(an)*L1,ry+Math.sin(an)*L1,rx+dx,ry+dy]}
/* a chain of capsules through P=[x0,y0,x1,y1,..] with radii R, added to the current path (all clockwise, so they fill as one) */
function sk1_cap(c,P,R){for(let i=0;i+3<P.length;i+=2){const ax=P[i],ay=P[i+1],bx=P[i+2],by=P[i+3],ra=R[i/2],rb=R[i/2+1],n=Math.atan2(by-ay,bx-ax)-Math.PI/2;
  c.moveTo(ax+Math.cos(n)*ra,ay+Math.sin(n)*ra);c.lineTo(bx+Math.cos(n)*rb,by+Math.sin(n)*rb);c.arc(bx,by,rb,n,n+Math.PI);c.lineTo(ax-Math.cos(n)*ra,ay-Math.sin(n)*ra);c.arc(ax,ay,ra,n+Math.PI,n+TAU);c.closePath()}}
function sk1_poly(c,p){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
function sk1_el(c,x,y,rx,ry,r){r=r||0;c.moveTo(x+Math.cos(r)*rx,y+Math.sin(r)*rx);c.ellipse(x,y,rx,ry,r,0,TAU)}
/* one silhouette from ['e',x,y,rx,ry,rot] ellipses and ['p',[x,y,..]] polygons (turned clockwise so the union fills) */
function sk1_blob(c,S){for(const s of S){if(s[0]==='e')sk1_el(c,s[1],s[2],s[3],s[4],s[5]);
  else{let p=s[1],A=0;for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;A+=p[i]*p[j+1]-p[j]*p[i+1]}
    if(A<0){const q=[];for(let i=p.length-2;i>=0;i-=2)q.push(p[i],p[i+1]);p=q}
    c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}}}
function sk1_shape(c,S,col,ow){c.beginPath();sk1_blob(c,S);sk1_s(c,OUT,ow*2);sk1_f(c,col)}
function sk1_lines(c,L){c.beginPath();for(const p of L){c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}}
/* cracks of light: a dark edge, the light, a white-hot core (several polylines in one path) */
function sk1_crack(c,L,w,col,core,e,ec){sk1_lines(c,L);sk1_s(c,ec||OUT,w+(e==null?1.9:e));sk1_s(c,col,w);if(core)sk1_s(c,core,w*.42)}
/* drips of blood, all in two paths: L = [[x, y, length, width], ..] */
function sk1_drips(c,L){c.beginPath();for(const d of L){c.moveTo(d[0],d[1]);c.lineTo(d[0],d[1]+d[2])}sk1_s(c,'#9c0f14',1.1);c.beginPath();for(const d of L)sk1_el(c,d[0],d[1]+d[2]+1,d[3]*.8,d[3]*1.1);sk1_f(c,'#9c0f14')}
function sk1_g(c,x,y,r,rgb,a){if(a>.01&&r>.5)glow(c,x,y,r,rgb,Math.min(1,a))}
function sk1_mix(a,b,u){const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*u)).join(',')+')'}
/* a soft puff of smoke (not additive): rgb at alpha a in the middle, gone at the edge */
function sk1_puff(c,x,y,r,rgb,a){if(REMAP||a<=.01||r<=.3)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.55,`rgba(${rgb},${a*.6})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function sk1_q(x0,y0,cx,cy,x1,y1,u){const v=1-u;return[v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1]}
/* a tapered tube along a quadratic curve, w0 wide at the root and w1 at the end, a round end */
function sk1_tube(c,x0,y0,cx,cy,x1,y1,w0,w1){const L=[],R=[],n=12;let ex=0,ey=0;for(let i=0;i<=n;i++){const u=i/n,v=1-u,x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1,dx=2*v*(cx-x0)+2*u*(x1-cx),dy=2*v*(cy-y0)+2*u*(y1-cy),d=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*u)/2;
    L.push(x-dy/d*w,y+dx/d*w);R.push(x+dy/d*w,y-dx/d*w);if(i===n){ex=dx/d;ey=dy/d}}
  c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);const a0=Math.atan2(ey,ex);c.arc(x1,y1,w1/2,a0+Math.PI/2,a0-Math.PI/2,true);
  for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath()}

/* ===================== the Pale crawler ===================== */
function sk1_pale(c,a,k,t,P,D){const PI=Math.PI,walk=a!==0;
  const C=D?{sk:'#b3b096',skF:'#8a8772',hi:'rgba(244,240,208,.55)',sh:'rgba(58,50,30,.36)',grime:'rgba(70,24,24,.5)',ln:'rgba(64,54,40,.62)',inn:'#2c050b',gum:'#7a3a3a',rgb:'255,46,66',lt:'#ff5468',core:'#ffd6dc',claw:'#5a1d1d',tooth:'#d6ccb0',mot:'rgba(110,70,90,.32)'}
    :{sk:'#e0dfd9',skF:'#aba6b3',hi:'rgba(255,255,255,.85)',sh:'rgba(80,66,112,.27)',grime:'rgba(66,58,72,.4)',ln:'rgba(94,82,120,.58)',inn:'#1e0b2c',gum:'#b58a98',rgb:'176,112,255',lt:'#bb8cff',core:'#f6ecff',claw:'#2b2130',tooth:'#f8f5ec',mot:'rgba(150,138,168,.22)'};
  /* the strike keys: [k, body dx, dy, pitch, head turn, jaw, near hand dx, dy (from where it stands), finger curl]; rears .3, bites .5 */
  const K=sk1_kf([[0,0,0,0,0,0,0,0,0],[.3,-2.4,-.6,-.17,-.12,.55,-.5,-13.5,-.9],[.5,4.6,-.6,.06,-.06,1,10.5,-4.5,.35],[.72,1.8,0,.02,0,.35,7,0,0],[1,0,0,0,0,0,0,0,0]],k);
  const br=Math.sin(t*PI),PV=-14;
  const bob=walk?.5-1.15*Math.abs(Math.sin(a+.5)):.2*br;
  const pitch=(walk?.04*Math.sin(2*a+1.3):.01*br)+K[2],bx=K[0],by=bob+K[1];
  const cp=Math.cos(pitch),sp=Math.sin(pitch),W=(x,y)=>[bx+x*cp-(y-PV)*sp,PV+by+x*sp+(y-PV)*cp];
  const bodyT=()=>{c.translate(bx,PV+by);c.rotate(pitch);c.translate(0,-PV)};
  const step=(p,S,L)=>{if(!walk)return[0,0,0];const s=Math.sin(p);return[-S*Math.cos(p),-Math.max(0,s)*L,Math.max(0,s)]};
  /* a limb that tapers through its joints; the hands and feet darkened with the grime of the deep */
  const limb=(P_,R_,col,grime)=>{c.beginPath();sk1_cap(c,P_,R_);sk1_s(c,OUT,1.9);sk1_f(c,col);
    if(grime){const n=P_.length;c.beginPath();sk1_cap(c,[lerp(P_[n-4],P_[n-2],.45),lerp(P_[n-3],P_[n-1],.45),P_[n-2],P_[n-1]],[R_[R_.length-2]*.85,R_[R_.length-1]]);sk1_f(c,C.grime)}};
  /* a hand: three long fingers, knuckles raised like a spider's legs, hooked claws; curl 1 = folded under (lifted), -1 = spread up (raking) */
  const hand=(wx,wy,g,curl,col,far)=>{const F=[];
    for(let i=0;i<3;i++){const L=(i===1?7.4:6.2)*(far?.9:1),gg=g+curl*1.15+(i-1)*(.24+Math.max(0,-curl)*.14),dx=Math.cos(gg),dy=Math.sin(gg),nx=dy,ny=-dx,ar=1.5-Math.abs(curl)*.3;
      F.push([wx+dx*L*.45+nx*ar,wy+dy*L*.45+ny*ar,wx+dx*L,wy+dy*L,dx,dy])}
    c.beginPath();for(const f of F){c.moveTo(wx,wy);c.lineTo(f[0],f[1]);c.lineTo(f[2],f[3])}sk1_s(c,OUT,2.1);sk1_s(c,col,.85);
    c.beginPath();for(const f of F){c.moveTo(f[0],f[1]);c.lineTo(f[2],f[3])}sk1_s(c,C.grime,.85);
    c.beginPath();for(const f of F){const dx=f[4],dy=f[5],tx=f[2],ty=f[3];c.moveTo(tx+dy*.5,ty-dx*.5);c.quadraticCurveTo(tx+dx*1.5+dy*.2,ty+dy*1.5-dx*.2,tx+dx*1.8-dy*.9,ty+dy*1.8+dx*.9);c.lineTo(tx-dy*.45,ty+dx*.45);c.closePath()}
    sk1_f(c,D?MEAT:C.claw);
    if(!far){c.beginPath();for(const f of F)sk1_el(c,f[0],f[1],.6,.55);sk1_s(c,OUT,.7);sk1_f(c,col)}
    ell(c,wx,wy,1.35,1.05);fs(c,col,OUT,.9)};
  const arm=(far,p)=>{const col=far?C.skF:C.sk,sh=W(far?3.6:5.4,far?-17.4:-16.6),f=step(p,4.8,4.4);
    let hx=(far?10.4:13.6)+f[0],hy=-1.4+f[1],curl=f[2],g=.2;
    if(!far&&k>0){hx=13.6+bx+K[5];hy=-1.4+K[6];curl=K[7];g=.2-sk1_seg(k,.05,.3)*(1-sk1_seg(k,.45,.6))*.5}
    const j=sk1_ik(sh[0],sh[1],hx,hy,10.2,11,1);
    limb([sh[0],sh[1],j[0],j[1],j[2],j[3]],[1.75,.9,.66],col,true);
    if(!far){/* the bicep's light edge, the forearm's shade, the bony elbow */
      line(c,lerp(sh[0],j[0],.15)+.5,lerp(sh[1],j[1],.15)-.6,lerp(sh[0],j[0],.7)+.3,lerp(sh[1],j[1],.7)-.4,C.hi,.6);
      ell(c,j[0]-.2,j[1]-.3,.55,.4);sk1_f(c,D?BONE:C.hi)}
    hand(j[2],j[3],g,curl,col,far);return j};
  const leg=(far,p)=>{const col=far?C.skF:C.sk,hp=W(far?-9.6:-8.2,far?-13.9:-13.3),f=step(p,4.4,3.8);
    const tx=(far?-6:-3.4)+f[0]+bx*.35,ty=f[1],ax=tx-3.9,ay=ty-2.6-f[2]*1.4;
    const j=sk1_ik(hp[0],hp[1],ax,ay,6.9,6.6,-1);
    limb([hp[0],hp[1],j[0],j[1],j[2],j[3],tx,ty-.7],[1.95,.95,.7,.58],col,true);
    /* long toes, clawed */
    const dr=f[2]*.9;c.beginPath();c.moveTo(tx-.2,ty-.7);c.lineTo(tx+2.3,ty-.2+dr);c.moveTo(tx-.4,ty-.6);c.lineTo(tx+1.5,ty+.1+dr*1.1);sk1_s(c,OUT,1.8);sk1_s(c,col,.7);
    c.beginPath();c.moveTo(tx+2.1,ty-.5+dr);c.lineTo(tx+3.4,ty+dr*1.2);c.lineTo(tx+2.2,ty+.15+dr);c.closePath();sk1_f(c,D?MEAT:C.claw);
    if(!far){line(c,lerp(hp[0],j[0],.2)+.7,lerp(hp[1],j[1],.2)-.9,lerp(hp[0],j[0],.75)+.5,lerp(hp[1],j[1],.75)-.5,C.hi,.6);ell(c,j[0]+.1,j[1]-.3,.5,.4);sk1_f(c,C.hi)}};
  c.save();
  /* ----- far limbs ----- */
  leg(true,a+.35);arm(true,a+PI);
  /* ----- the body: a deep cage of ribs, a waist sucked to the spine, a small bony rump, the spine in knobs, a jutting shoulder blade ----- */
  c.save();bodyT();
  const ex=1+.035*br;
  const S=[['e',-8.6,-13.4,3.9,3.4,0],['e',1.6,-15.4,6.8*ex,4.7*ex,-.18],['p',[-9.8,-16.4,-1.6,-19.7,-.6,-12.2,-3.6,-12.6,-6.8,-11.2]],
    ['p',[2.4,-20,4.2,-22.2,6,-22.4,8,-19.6,6.2,-17]],['p',[5.6,-19.8,10.4,-18.4,11.6,-14.4,6.6,-13.2]],['e',-8.3,-16.3,1.5,1.25,0]];
  const SPN=[[-12,-14.6,.85],[-10.6,-16.6,.9],[-7.4,-17.6,.95],[-4.6,-18.5,1],[-1.8,-19.5,1.05],[1,-20.4,1.05]];
  for(const q of SPN)S.push(['e',q[0],q[1],q[2],q[2]*.88,0]);
  sk1_shape(c,S,C.sk,1.15);
  c.save();c.beginPath();sk1_blob(c,S);c.clip();
  ell(c,-1.4,-10.2,14,3.8);sk1_f(c,C.sh);ell(c,-12.4,-12.6,2.6,5.6);sk1_f(c,C.sh);ell(c,-4,-13.2,3,2,.2);sk1_f(c,C.sh);ell(c,8.8,-14.2,3.2,2.2,.3);sk1_f(c,C.sh);
  c.beginPath();for(const q of[[-6,-15.6,1.6,1],[3.6,-13.4,1.4,.9],[-1.6,-17.6,1.1,.7],[7.6,-17.6,1,.7]])sk1_el(c,q[0],q[1],q[2],q[3]);sk1_f(c,C.mot);
  ell(c,-3.6,-19.2,9.4,1.3,-.1);sk1_f(c,C.hi);ell(c,4.8,-21.2,1.4,.7,-.2);sk1_f(c,C.hi);ell(c,-8.6,-15.6,2.2,.8);sk1_f(c,C.hi);
  c.restore();
  /* ribs under the skin, the edge of the shoulder blade, a sinew down the neck */
  c.beginPath();for(let i=0;i<5;i++){const x0=-3+i*2.15;c.moveTo(x0,-19.4+i*.2);c.quadraticCurveTo(x0-1.7,-15.6,x0-.5,-12+Math.abs(i-2)*.3)}
  c.moveTo(3.4,-20.8);c.quadraticCurveTo(4.2,-18.4,7.2,-17.2);c.moveTo(7.6,-17.8);c.quadraticCurveTo(9.4,-16.6,10.6,-15.2);sk1_s(c,C.ln,.6);
  if(sk1_hi){c.beginPath();for(let i=0;i<5;i++){const x0=-2.4+i*2.15;c.moveTo(x0,-19+i*.2);c.quadraticCurveTo(x0-1.4,-15.8,x0-.3,-12.6)}sk1_s(c,C.hi,.42)}
  c.beginPath();for(const q of SPN)sk1_el(c,q[0]-.2,q[1]-.38,.4,.3);sk1_f(c,C.hi);
  if(D){/* a torn flank: wet ribs across a dark hole */
    ell(c,1.2,-14.8,3.2,2.4,-.15);fs(c,GORE,OUT,.9);ell(c,1.3,-14.6,2.3,1.6,-.15);sk1_f(c,'#2a0508');
    c.beginPath();for(const y of[-15.9,-13.9]){c.moveTo(-1.4,y);c.quadraticCurveTo(1.3,y+.8,3.9,y-.5)}sk1_s(c,OUT,1.3);sk1_s(c,BONE,.6);drip(c,1.6,-12.6,1.8+Math.abs(Math.sin(t*PI))*1.2,.7)}
  /* a crack of violet light down the spine, its glow in the skin around it */
  sk1_g(c,-2.6,-18.2,4.6,C.rgb,.3+.12*br);
  sk1_crack(c,[[-6,-17.3,-4.9,-17.8,-4.3,-17.3,-2.8,-18.2,-1.5,-17.9,-.2,-18.7],[-4.3,-17.3,-4.5,-16.4]],.45,C.lt,C.core,.7,D?'#3a0a14':'#3c2266');
  c.restore();
  /* ----- near hind leg ----- */
  leg(false,a+PI+.35);
  /* ----- the head: a bald, eyeless skull; a lipless grin from ear to ear, gums and needles bared, violet light in the throat ----- */
  {const N=W(10.6,-14.8),hr=pitch+.26+K[3]+(walk?.06*Math.sin(2*a+.4):.03*Math.sin(t*PI*2)),
     jo=Math.max(0,.08+K[4]*.8+(walk?.06*Math.abs(Math.sin(a*2)):.05*(1+br)));
    c.save();c.translate(N[0],N[1]);c.rotate(hr);c.scale(.86,.86);
    const ca=Math.cos(jo),sa=Math.sin(jo),J=(x,y)=>[.6+x*ca-y*sa,1+x*sa+y*ca];
    /* the lower jaw, hinged far back under the skull */
    const jaw=()=>{c.beginPath();c.moveTo(-.6,-.1);c.lineTo(10,.1);c.quadraticCurveTo(10.6,1.5,9.2,2.1);c.quadraticCurveTo(4,3.2,-.8,1.6);c.closePath()};
    c.save();c.translate(.6,1);c.rotate(jo);jaw();sk1_s(c,OUT,2);sk1_f(c,C.sk);ell(c,4.4,2,5,.8);sk1_f(c,C.sh);
    c.beginPath();c.moveTo(.4,.2);c.lineTo(9.8,.3);sk1_s(c,C.gum,1.1);c.restore();
    /* the throat between the jaws: dark, lit from deep inside */
    const j1=J(10,.1),j0=J(-.2,0);poly(c,[.4,1,10.8,.9,j1[0],j1[1],j0[0],j0[1]]);sk1_f(c,C.inn);
    sk1_g(c,4,1.3+jo*3,3.5+jo*7.5,C.rgb,.5+jo*.55+.12*br);
    {const m=J(3.4,-.2),mx=(m[0]+3.4)/2,my=(m[1]+1)/2;ell(c,mx,my,1.2+jo*1.6,.25+jo*1.5,jo*.5);sk1_f(c,`rgba(${C.rgb},${.35+clamp(jo,0,1)*.55})`);if(jo>.2){ell(c,mx,my,.5+jo*.6,.15+jo*.5,jo*.5);sk1_f(c,C.core)}}
    /* the lower needles */
    c.save();c.translate(.6,1);c.rotate(jo);c.beginPath();for(let x=1.8;x<10;x+=1.2){const h=.9+(x>3.5&&x<7.5?.6:.2);c.moveTo(x-.32,0);c.lineTo(x+.12,-h);c.lineTo(x+.34,0);c.closePath()}
    sk1_f(c,C.tooth);if(sk1_hi)sk1_s(c,OUT,.3);c.restore();
    if(D){const d=J(8.4,2.1);drip(c,d[0],d[1],1.5+Math.abs(Math.sin(t*PI+1))*1.6,.7)}
    /* the skull: a high bald dome behind, the face falling away to a short muzzle; no eyes, no nose but two slits */
    const U=()=>{c.beginPath();c.moveTo(-1.6,-.4);c.quadraticCurveTo(-2.6,-6.6,3.2,-7.3);c.quadraticCurveTo(7.8,-7.5,9.1,-3.8);c.quadraticCurveTo(11.5,-2.6,11,-.1);c.lineTo(10.7,1);c.lineTo(.8,1.15);c.quadraticCurveTo(-1.3,.9,-1.6,-.4);c.closePath()};
    U();sk1_s(c,OUT,2.2);sk1_f(c,C.sk);
    c.save();U();c.clip();ell(c,5,1.4,8,2);sk1_f(c,C.sh);ell(c,-1.8,-1.6,2.2,4.4);sk1_f(c,C.sh);ell(c,2.4,-6.2,3.8,1.1,-.1);sk1_f(c,C.hi);
    /* where the eyes should be: smooth skin over a shallow hollow, a ridge of brow above */
    ell(c,7.4,-3,2.3,1.35,-.3);sk1_f(c,C.sh);ell(c,6.6,-4.6,2.2,.55,-.25);sk1_f(c,C.hi);
    c.beginPath();sk1_el(c,1.6,-3.2,1.2,.8);sk1_el(c,4.4,-5,.8,.5);sk1_f(c,C.mot);
    if(D){ell(c,1.6,-5.2,2.4,1.5,-.3);sk1_f(c,BONE);ell(c,1.8,-4.8,2.4,.55,-.3);sk1_f(c,'rgba(90,70,60,.35)')}
    c.restore();
    /* the gum line bared over the upper teeth; the slits of the nose; a crease behind the grin */
    c.beginPath();c.moveTo(1.2,.7);c.lineTo(10.4,.55);sk1_s(c,C.gum,1);
    c.beginPath();c.moveTo(10.4,-1.4);c.lineTo(10.9,-.9);c.moveTo(10.1,-.7);c.lineTo(10.6,-.3);if(sk1_hi){c.moveTo(.2,-.6);c.quadraticCurveTo(-.4,.6,.6,1.4)}sk1_s(c,OUT,.5);
    /* the upper needles over the lipless edge */
    c.beginPath();for(let x=1.8;x<10.6;x+=1.2){const h=.85+(x>3.6&&x<8.4?.65:.15);c.moveTo(x-.32,1);c.lineTo(x+.06,1+h);c.lineTo(x+.34,1);c.closePath()}sk1_f(c,C.tooth);if(sk1_hi)sk1_s(c,OUT,.3);
    if(D){/* lank hair left on the rotted scalp */const w=Math.sin(t*PI*2)*.4;c.beginPath();c.moveTo(.4,-6.8);c.quadraticCurveTo(-3,-7.2,-4.8+w,-3.6);c.moveTo(2.2,-7.2);c.quadraticCurveTo(-1,-8.6,-3.6+w,-6);c.moveTo(-.8,-5.8);c.quadraticCurveTo(-3,-5,-3.6+w,-1.8);sk1_s(c,'#3b3a30',.55)}
    c.restore()}
  /* ----- near arm, the lunge's rake ----- */
  const nj=arm(false,a);
  if(k>.36&&k<.64&&!REMAP){const u=(k-.36)/.28,al=Math.sin(u*PI)*.8;c.save();c.globalAlpha*=al;c.beginPath();for(let i=0;i<3;i++){const r=9+i*1.6;c.moveTo(nj[2]-r*.9,nj[3]-r*.9+i*1.3);c.quadraticCurveTo(nj[2]-r*.2,nj[3]-r*.15+i*1.2,nj[2]+2,nj[3]+2+i*.9)}sk1_s(c,D?'#ffb0b8':'#ffffff',.8);c.restore()}
  c.restore()}
function PALE_ART(c,a,k,t,P,D){if(D==null)D=typeof DEAD!=='undefined'&&!!DEAD;c.save();try{sk1_lod(c);sk1_pale(c,+a||0,clamp(+k||0,0,1),+t||0,P||{},!!D)}finally{c.restore()}}

/* ===================== the Lamp-eater ===================== */
function sk1_snuff(c,a,k,t,P,D){const PI=Math.PI,walk=a!==0,dk=sk1_ss(clamp(+P.drinkK||0,0,1)),sw=swing(k);
  const L=D?{cl:'#30242a',cl2:'#1c1418',clHi:'#4e3c44',rim:'#5e4850',hood:'#070304',leg:'#4e4246',leg2:'#352c30',legHi:'rgba(230,200,190,.3)',sn:'#a8908a',sn2:'#73585a',snHi:'rgba(255,220,210,.4)',
      claw:'#c9b8a8',rgb:'255,48,60',lt:'#ff4c5c',core:'#ffd4d8',smoke:'70,46,50',stain:'rgba(120,10,16,.6)'}
    :{cl:'#3a3543',cl2:'#25212d',clHi:'#5a5366',rim:'#6c6479',hood:'#0b0810',leg:'#55505f',leg2:'#3c3846',legHi:'rgba(255,255,255,.28)',sn:'#d2b9bd',sn2:'#9a7a86',snHi:'rgba(255,255,255,.55)',
      claw:'#ddd6e2',rgb:'176,112,255',lt:'#bb8cff',core:'#f6ecff',smoke:'86,80,98',stain:'rgba(0,0,0,0)'};
  const cl=sk1_mix(L.cl,'#4a3a34',dk*.35),sn=sk1_mix(L.sn,'#f2c79c',dk*.75),sn2=sk1_mix(L.sn2,'#b0784e',dk*.6),warm=`255,${180+dk*30|0},100`;
  /* the swipe: [k, hand dx, dy from the shoulder, lean, snout lift] */
  const K=sk1_kf([[0,5.8,10.6,0,0],[.3,-3.4,-11,-.12,1],[.5,15,4.4,.16,.4],[.7,12,8.6,.06,.1],[1,5.8,10.6,0,0]],k);
  const br=Math.sin(t*PI),bob=walk?.8*Math.cos(a*2)-.3:.32*br;
  const lean=.06+dk*.36+K[2]+(walk?.025*Math.sin(a*2+.6):.012*br),hipX=dk*2.4,hipY=-19+bob;
  const cs=Math.cos(lean),sl=Math.sin(lean),W=(x,y)=>[hipX+x*cs-(y+19)*sl,hipY+x*sl+(y+19)*cs];
  const bodyT=()=>{c.translate(hipX,hipY);c.rotate(lean);c.translate(0,19)};
  /* ----- smoke behind: the cloak burning off into soot ----- */
  for(let i=0;i<7;i++){const u=(t*.5+i/7)%1,s0=W(-18+i*3,-14-(i%3)*8),x=s0[0]-u*9+Math.sin(t*PI+i*1.7)*1.6,y=s0[1]-u*15,r=2.6+u*5,al=Math.sin(u*PI)*.55;sk1_puff(c,x,y,r,L.smoke,al)}
  /* ----- the legs: thin, sooty, bent backwards at the knee, long clawed toes ----- */
  const leg=(far,p)=>{const col=far?L.leg2:L.leg,hp=[hipX+(far?-3.4:.4),hipY+(far?-.5:0)],s=Math.sin(p),f=walk?[-5.4*Math.cos(p),-Math.max(0,s)*4.8,Math.max(0,s)]:[0,0,0];
    const tx=(far?-2.4:3.2)+f[0]+hipX*.6,ty=f[1],ax=tx-2.2,ay=ty-3.4-f[2]*1.4;
    const j=sk1_ik(hp[0],hp[1],ax,ay,8.6,8.8,1);
    c.beginPath();sk1_cap(c,[hp[0],hp[1],j[0],j[1],j[2],j[3]],[1.5,.95,.8]);sk1_s(c,OUT,1.9);sk1_f(c,col);
    if(!far)line(c,lerp(j[0],j[2],.12)+.45,lerp(j[1],j[3],.12),lerp(j[0],j[2],.82)+.45,lerp(j[1],j[3],.82),D?BONE2:L.legHi,.55);
    const dr=f[2]*.9,T=[[4.4,-.02],[3.4,.3],[2,-.5]].map(q=>{const g=q[1]*.25+dr;return[ax+Math.cos(g)*q[0]+(tx-ax)*.5,ty-.45+Math.sin(g)*q[0]*.5+dr*1.3]});
    c.beginPath();for(const q of T){c.moveTo(ax,ay);c.quadraticCurveTo(ax+(q[0]-ax)*.4,ay+(q[1]-ay)*.2-.5,q[0],q[1])}sk1_s(c,OUT,1.8);sk1_s(c,col,.8);
    c.beginPath();for(const q of T.slice(0,2)){c.moveTo(q[0]-.2,q[1]-.5);c.quadraticCurveTo(q[0]+1.2,q[1]-.4,q[0]+1.5,q[1]+.5+dr);c.lineTo(q[0],q[1]+.4)}sk1_f(c,L.claw)};
  leg(true,a+PI);leg(false,a);
  /* ----- an arm: thin and dark out of a hanging sleeve; three long pale hooks for claws ----- */
  const armPose=far=>{const sh=W(far?4.6:8,far?-31.6:-30.6);let tg;
    if(far)tg=[sh[0]+5+dk*8+(walk?Math.sin(a+PI)*1.3:0),sh[1]+10-dk*8];
    else{tg=[sh[0]+K[0]+dk*7,sh[1]+K[1]-dk*9];if(walk&&k<=0)tg[0]+=Math.sin(a)*1.3}
    return[sh,sk1_ik(sh[0],sh[1],tg[0],tg[1],7.4,8.2,1)]};
  const drawArm=far=>{const A=armPose(far),sh=A[0],j=A[1],col=far?L.leg2:L.leg,g=Math.atan2(j[3]-j[1],j[2]-j[0]),sc=far?sk1_mix(L.cl2,'#3a2a24',dk*.3):cl;
    c.beginPath();sk1_cap(c,[sh[0],sh[1],j[0],j[1],j[2],j[3]],[1.3,1,.85]);sk1_s(c,OUT,1.9);sk1_f(c,col);
    /* claws: long pale hooks that open for the swipe and for the lamp */
    const op=far?.1:sw*.8+dk*.5;c.beginPath();for(let i=-1;i<=1;i++){const gg=g+.2+i*(.28+op*.2),dx=Math.cos(gg),dy=Math.sin(gg),Lc=(5.6-Math.abs(i)*.9)*(far?.85:1),hx=j[2]+dx*.6,hy=j[3]+dy*.6;
      c.moveTo(hx-dy*.6,hy+dx*.6);c.quadraticCurveTo(hx+dx*Lc*.75-dy*.4,hy+dy*Lc*.75+dx*.4,hx+dx*Lc+dy*1.7,hy+dy*Lc-dx*1.7);c.quadraticCurveTo(hx+dx*Lc*.5+dy*.6,hy+dy*Lc*.5-dx*.6,hx+dy*.6,hy-dx*.6);c.closePath()}
    sk1_s(c,OUT,1.5);sk1_f(c,far?sk1_mix(L.claw,'#555060',.5):L.claw);
    ell(c,j[2],j[3],1.2,1.05);fs(c,col,OUT,.8);
    /* the sleeve: soot cloth flaring to a ragged bell below the elbow, hanging lower underneath */
    const ux=lerp(sh[0],j[0],.82),uy=lerp(sh[1],j[1],.82),ga=Math.atan2(uy-sh[1],ux-sh[0]),dx=Math.cos(ga),dy=Math.sin(ga);let nx=-dy,ny=dx;if(ny>0){nx=-nx;ny=-ny}
    const hang=Math.sin(t*PI*2+(far?1:0))*.35+(walk?Math.sin(a*2)*.4:0),Q=(f,n,yy)=>[ux+dx*f+nx*n,uy+dy*f+ny*n+(yy||0)];
    const SL=[[sh[0]+nx*2.2,sh[1]+ny*2.2],Q(0,3.4),Q(1.8,2.6),Q(.8,1.4),Q(2.2,.2),Q(.9,-.9,.6),Q(1.8,-2.3,1.4+hang),Q(-.2,-3.6,2.4+hang),Q(-1.8,-3.4,1.2+hang*.6),Q(-3,-3.6,2.6+hang)];
    c.beginPath();c.moveTo(SL[0][0],SL[0][1]);for(const q of SL)c.lineTo(q[0],q[1]);c.quadraticCurveTo(lerp(sh[0],ux,.35)-nx*3,lerp(sh[1],uy,.35)-ny*3+1,sh[0]-nx*2.3,sh[1]-ny*2.3+.5);c.closePath();
    sk1_s(c,OUT,1.9);sk1_f(c,sc);if(!far){c.beginPath();c.moveTo(lerp(sh[0],ux,.1)+nx*1.5,lerp(sh[1],uy,.1)+ny*1.5);c.lineTo(ux+nx*2.6,uy+ny*2.6);c.moveTo(ux-dx*1.2+nx*.4,uy-dy*1.2+ny*.4);c.lineTo(ux-dx*2.4-nx*2.4,uy-dy*2.4-ny*2.4+1.6);sk1_s(c,L.clHi,.6)}return j};
  drawArm(true);
  /* ----- the cloak: a hump of soot, a deep cowl thrust forward, a hem that frays to long tatters and smoke ----- */
  c.save();bodyT();
  const hem=[],TT=[[-19,-15,0],[-19.6,-9.6,1],[-16.4,-13.4,0],[-15.2,-9.2,1],[-12,-13,0],[-10.4,-10.4,1],[-7.4,-13.2,0],[-5.2,-10,1],[-2.4,-13.4,0],[0,-10.6,1],[2.6,-13.6,0],[5,-11.2,1],[7.4,-14,0],[9.6,-12.8,1],[10.2,-15.6,0]];
  for(let i=0;i<TT.length;i++){const q=TT[i],wv=(Math.sin(t*PI*2+i*1.9)*.45+(walk?Math.sin(a*2+i*.9)*.8:0))*(q[2]?1:.4);hem.push(q[0]+wv*.6-(q[2]&&i<5?Math.sin(t*PI+i)*.6:0),q[1]+wv*.3)}
  const cloak=()=>{c.beginPath();c.moveTo(-6,-43.6);c.quadraticCurveTo(-13,-41.4,-15,-31.6);c.quadraticCurveTo(-16,-22.6,-19,-15);
    for(let i=0;i<hem.length;i+=2)c.lineTo(hem[i],hem[i+1]);
    c.quadraticCurveTo(11.6,-22,11,-28);c.quadraticCurveTo(12.6,-31.4,15.6,-33.2);c.quadraticCurveTo(18.6,-38.2,16.8,-42.4);c.quadraticCurveTo(13.4,-48,6.6,-47.2);
    c.quadraticCurveTo(2.6,-48,-.6,-48.8);c.quadraticCurveTo(1.4,-46.2,.2,-44.4);c.quadraticCurveTo(-2.6,-44.8,-6,-43.6);c.closePath()};
  cloak();sk1_s(c,OUT,2.6);sk1_f(c,cl);
  c.save();cloak();c.clip();
  ell(c,-14,-27,5,18,-.1);sk1_f(c,L.cl2);ell(c,-3,-11.6,17,3.6);sk1_f(c,L.cl2);ell(c,6,-33,6,3,-.3);sk1_f(c,L.cl2);
  ell(c,-6,-42.4,6.4,2,-.3);sk1_f(c,L.clHi);ell(c,9.6,-45.6,5,1.6,-.15);sk1_f(c,L.clHi);
  if(D){c.beginPath();c.moveTo(-9,-36);c.quadraticCurveTo(-5,-33,-6.4,-24);c.quadraticCurveTo(-7.4,-20,-8.6,-24);c.quadraticCurveTo(-10.6,-30,-9,-36);c.moveTo(2,-24);c.quadraticCurveTo(6,-22,5,-16);c.lineTo(3.4,-17.6);c.quadraticCurveTo(1.4,-20,2,-24);sk1_f(c,L.stain)}
  /* folds from the shoulders to the hem; as it drinks, warm light shows through them */
  const FD=[[-9,-40,-12.6,-26,-14,-12.4],[-4,-42,-7,-28,-6.6,-12],[1.6,-40,-.6,-27,.2,-12.4],[6.6,-33,5.6,-24,6.4,-13.4]];
  c.beginPath();for(const q of FD){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5])}sk1_s(c,L.cl2,1.5);
  c.beginPath();for(const q of FD){c.moveTo(q[0]+.9,q[1]);c.quadraticCurveTo(q[2]+1,q[3],q[4]+1,q[5])}sk1_s(c,dk>.02?sk1_mix(L.clHi,'#9a7458',dk*.7):L.clHi,.6);
  /* the edge of the cowl against the shoulders */
  c.beginPath();c.moveTo(.4,-44.4);c.quadraticCurveTo(3.4,-36,10.6,-31.4);sk1_s(c,L.cl2,1.6);c.beginPath();c.moveTo(1.2,-44.4);c.quadraticCurveTo(4.2,-37,11,-32.4);sk1_s(c,L.clHi,.6);
  c.restore();
  if(D){c.beginPath();sk1_el(c,-11.4,-31,1.2,2,.3);sk1_el(c,-3,-17.6,.9,1.4,-.2);sk1_s(c,'#4a1014',1);sk1_f(c,'#120708')}
  /* the mouth of the cowl: dark as a well, a lit rim; deep in it a split of violet where a face should be (warm when it drinks) */
  const mouth=()=>{c.beginPath();c.moveTo(10.8,-45.6);c.quadraticCurveTo(17.6,-43.4,17.3,-35.2);c.quadraticCurveTo(14.6,-32.6,11.2,-34.2);c.quadraticCurveTo(8.4,-39.8,10.8,-45.6);c.closePath()};
  mouth();sk1_s(c,OUT,2.2);sk1_f(c,L.hood);
  c.beginPath();c.moveTo(10.4,-45);c.quadraticCurveTo(16.4,-43.8,17,-38);sk1_s(c,L.rim,1);
  const hg=.42+.18*Math.sin(t*PI*2)+dk*.5;
  sk1_g(c,12.4,-40.6,3+dk*5.4,dk>.4?warm:L.rgb,hg*(.38+dk*.3));if(dk>.4){ell(c,12.8,-40,1.3,2.4,-.25);sk1_f(c,`rgba(${warm},${.45*dk})`)}
  /* ----- the snout: a long ringed proboscis out of the dark of the cowl ----- */
  const sway=walk?Math.sin(a*2+.4)*.9:Math.sin(t*PI)*.7,B=[14.6,-36.6];
  const ctl=[lerp(21.6,22.4,dk),lerp(-37.4-K[3]*3.5,-40.8,dk)],tip=[lerp(24.8+sway*.4,32.6,dk),lerp(-27.4+sway-K[3]*6,-44.6,dk)];
  sk1_tube(c,B[0],B[1],ctl[0],ctl[1],tip[0],tip[1],4,1.6);sk1_s(c,OUT,1.9);sk1_f(c,sn);
  {const n=10,pts=[];for(let i=0;i<=n;i++){const u=i/n,p=sk1_q(B[0],B[1],ctl[0],ctl[1],tip[0],tip[1],u),q=sk1_q(B[0],B[1],ctl[0],ctl[1],tip[0],tip[1],Math.min(1,u+.05)),dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1,w=(4+(1.6-4)*u)/2;pts.push([p[0],p[1],dx/d,dy/d,w])}
    /* the underside in shade, a wet light along the top, soft rings of wrinkle near the root */
    c.beginPath();pts.forEach((p,i)=>{const x=p[0]-p[3]*p[4]*.42,y=p[1]+p[2]*p[4]*.42;i?c.lineTo(x,y):c.moveTo(x,y)});sk1_s(c,sn2,1.2);
    c.beginPath();pts.forEach((p,i)=>{if(i>8)return;const x=p[0]+p[3]*p[4]*.5,y=p[1]-p[2]*p[4]*.5;i?c.lineTo(x,y):c.moveTo(x,y)});sk1_s(c,L.snHi,.65);
    c.beginPath();for(const i of[1,2]){const p=pts[i],w=p[4]*.9;c.moveTo(p[0]-p[3]*w,p[1]+p[2]*w);c.quadraticCurveTo(p[0]+p[2]*.6,p[1]+p[3]*.6,p[0]+p[3]*w,p[1]-p[2]*w)}sk1_s(c,`rgba(90,64,80,${.4-dk*.2})`,.45);
    if(sk1_hi){c.beginPath();for(const i of[4,6,8]){const p=pts[i];c.moveTo(p[0]-p[3]*p[4],p[1]+p[2]*p[4]);c.lineTo(p[0]-p[3]*(p[4]+.8)-p[2]*.5,p[1]+p[2]*(p[4]+.8)-p[3]*.5)}sk1_s(c,OUT,.35)}}
  /* the end: a puckered sucker ringed with tiny hooks */
  {const e=sk1_q(B[0],B[1],ctl[0],ctl[1],tip[0],tip[1],.95),g=Math.atan2(tip[1]-e[1],tip[0]-e[0]);c.save();c.translate(tip[0],tip[1]);c.rotate(g);
    ell(c,.4,0,1.2,1.9+dk*.4);fs(c,sn2,OUT,1);ell(c,.7,0,.55,1.1+dk*.3);sk1_f(c,dk>0?`rgb(255,${200+dk*40|0},${120+dk*60|0})`:'#1a0c14');
    c.beginPath();for(const y of[-1.7,0,1.7]){c.moveTo(.9,y*.95);c.lineTo(2,y*1.2+(y?Math.sign(y)*.5:0))}sk1_s(c,OUT,.8);c.restore();
    if(D&&dk<.5)drip(c,tip[0]+.2,tip[1]+1.6,1.6+Math.abs(Math.sin(t*PI))*2.2,.8)}
  /* swallowed light: beads of it running up the snout into the cowl */
  if(dk>.05){c.beginPath();for(let i=0;i<3;i++){const u=1-((t*1.6+i/3)%1),p=sk1_q(B[0],B[1],ctl[0],ctl[1],tip[0],tip[1],u),r=.8+u*.35;sk1_el(c,p[0],p[1],r*1.3,r)}sk1_f(c,`rgba(255,236,170,${.9*dk})`);
    const m=sk1_q(B[0],B[1],ctl[0],ctl[1],tip[0],tip[1],.5);sk1_g(c,m[0],m[1],8,'255,190,100',.4*dk)}
  /* the cowl's brim, over the root of the snout */
  c.beginPath();c.moveTo(15.2,-34.2);c.quadraticCurveTo(17.4,-36,17.2,-38.6);sk1_s(c,OUT,2.4);sk1_s(c,L.rim,1.1);
  c.restore();
  /* ----- as it drinks, its body glows like a covered lamp ----- */
  if(dk>.02){const g=W(4,-28),g2=W(-4,-36);sk1_g(c,g[0],g[1],16,warm,.42*dk);sk1_g(c,g2[0],g2[1],11,warm,.25*dk)}
  /* ----- the near arm; the swipe's three cuts ----- */
  const nj=drawArm(false);
  if(k>.36&&k<.64&&!REMAP){const u=(k-.36)/.28,al=Math.sin(u*PI)*.85;c.save();c.globalAlpha*=al;c.beginPath();for(let i=0;i<3;i++){const o=(i-1)*1.8;c.moveTo(nj[2]-8+o,nj[3]-12+o*.4);c.quadraticCurveTo(nj[2]+2+o,nj[3]-7+o,nj[2]+6+o*.6,nj[3]+3+o*.4)}sk1_s(c,D?'#ffb0b8':'#ffffff',.9);c.restore()}
  /* ----- soot flakes drifting off it ----- */
  {c.beginPath();for(let i=0;i<6;i++){const u=(t*.5+i/6)%1,x=-14+i*4.6+Math.sin(t*PI+i)*1.6-u*5,y=-44+((i*11)%9)+u*30;sk1_el(c,x,y,.6,.42,i)}sk1_f(c,D?'#2a1418':'#2a2530')}
  /* ----- the stream of light it drinks out of a lamp ahead ----- */
  if(dk>.3&&!REMAP){const cw=W(ctl[0],ctl[1]),tw=W(tip[0],tip[1]);let dx=tw[0]-cw[0],dy=tw[1]-cw[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const nx=-dy,ny=dx,Ls=21,al=sk1_seg(dk,.3,.8);
    const P0=[tw[0]+dx*1.6,tw[1]+dy*1.6],pt=(u,o)=>{const wv=Math.sin(u*PI*2.4-t*9)*2*u*(1-u*.3);return[P0[0]+dx*Ls*u+nx*(wv+o-u*u*3),P0[1]+dy*Ls*u+ny*(wv+o-u*u*3)]};
    const rib=(w0,w1)=>{c.beginPath();const A=[],Bq=[];for(let i=0;i<=10;i++){const u=i/10,w=lerp(w0,w1,u)*(1-Math.pow(u,6)*.6);A.push(pt(u,w));Bq.push(pt(u,-w))}c.moveTo(A[0][0],A[0][1]);for(const p of A)c.lineTo(p[0],p[1]);for(let i=Bq.length-1;i>=0;i--)c.lineTo(Bq[i][0],Bq[i][1]);c.closePath()};
    const E=pt(1,0);sk1_g(c,E[0],E[1],11,'255,200,110',.6*al);
    for(let i=0;i<4;i++){const q=pt(.25+i*.25,0);sk1_puff(c,q[0],q[1],2.6+i*1.6,'255,200,120',.32*al)}rib(.8,4.4);sk1_f(c,`rgba(255,186,96,${.32*al})`);rib(.35,1.5);sk1_f(c,`rgba(255,246,210,${.75*al})`);
    c.beginPath();for(let i=0;i<8;i++){const u=1-((t*1.4+i/8)%1),o=Math.sin(i*2.7+t*3)*2.6*u,p=pt(u,o),r=.45+u*.75;sk1_el(c,p[0],p[1],r,r)}sk1_f(c,`rgba(255,240,180,${.95*al})`);
    sk1_g(c,P0[0],P0[1],5,'255,220,150',.7*al)}
  c.restore()}
function SNUFFER_ART(c,a,k,t,P,D){if(D==null)D=typeof DEAD!=='undefined'&&!!DEAD;c.save();try{sk1_lod(c);sk1_snuff(c,+a||0,clamp(+k||0,0,1),+t||0,P||{},!!D)}finally{c.restore()}}

/* ===================== the Knocker ===================== */
/* a hanging chain from (x,y): n links of length ln, the first at angle g0 from straight down, curving by bend; links on the ground slide along it */
function sk1_chain(c,x,y,n,ln,g0,bend,col,hiCol,drag){const F=[],E=[];let px=x,py=y;
  for(let i=0;i<n;i++){const g=g0+bend*i;let nx=px+Math.sin(g)*ln,ny=py+Math.cos(g)*ln;if(ny>-1.4){ny=-1.4;nx=px-(drag||1)*Math.max(.6,ln-Math.max(0,-1.4-py))}
    const mx=(px+nx)/2,my=(py+ny)/2,an=Math.atan2(ny-py,nx-px);(i%2?E:F).push([mx,my,an]);px=nx;py=ny}
  c.beginPath();for(const l of F)sk1_el(c,l[0],l[1],ln*.62,ln*.36,l[2]);sk1_s(c,OUT,2.7);sk1_s(c,col,1.25);
  c.beginPath();for(const l of E)sk1_el(c,l[0],l[1],ln*.62,ln*.12,l[2]);sk1_s(c,OUT,2.2);sk1_f(c,col);
  if(sk1_hi&&hiCol){c.beginPath();for(const l of F){c.moveTo(l[0]-Math.cos(l[2])*ln*.4-Math.sin(l[2])*ln*.18,l[1]-Math.sin(l[2])*ln*.4+Math.cos(l[2])*ln*.18*-1);c.lineTo(l[0]+Math.cos(l[2])*ln*.1-Math.sin(l[2])*ln*.32,l[1]+Math.sin(l[2])*ln*.1-Math.cos(l[2])*ln*.32)}sk1_s(c,hiCol,.55)}
  return[px,py]}
/* the iron cuff round a wrist at (x,y), the forearm pointing g, r its half-width; returns where the chain hangs from */
function sk1_cuff(c,x,y,g,r,C){c.save();c.translate(x,y);c.rotate(g);rr(c,-3.6,-r,7.2,r*2,2);fs(c,C.iron,OUT,1.6);
  line(c,-2.4,-r+1.3,-2.4,r-1.3,C.iron2,1);
  if(sk1_hi){c.beginPath();for(const y of[-r*.55,0,r*.55])sk1_el(c,0,y,.75,.75);sk1_f(c,C.iron2)}c.restore();
  /* the eye the chain hangs from: on the lowest side of the cuff */
  const s=Math.cos(g)>=0?1:-1,nx=-Math.sin(g)*s,ny=Math.cos(g)*s,ex=x+nx*(r+1.4),ey=y+ny*(r+1.4);ell(c,ex,ey,1.6,1.6);sk1_s(c,OUT,2.4);sk1_s(c,C.iron,1.1);return[ex,ey+1]}
/* the knocker ring: centre (x,y), R mid radius, bw half thickness, g the direction from the fist through the ring (striker on the far side) */
function sk1_ring(c,x,y,R,bw,g,C,D,t){
  c.beginPath();c.arc(x,y,R+bw,0,TAU);c.moveTo(x+R-bw,y);c.arc(x,y,R-bw,0,TAU);c.fillStyle=sk1_c(C.rust);c.fill('evenodd');sk1_s(c,OUT,2.3);
  c.beginPath();c.arc(x,y,R-bw*.15,.15,1.95);sk1_s(c,C.rust2,bw*1.05);
  c.beginPath();c.arc(x,y,R+bw*.25,3.5,5.25);sk1_s(c,C.rustHi,1.5);c.beginPath();c.arc(x,y,R-bw*.55,3.9,4.9);sk1_s(c,'rgba(255,220,180,.35)',.8);
  /* rust: flaking orange, pits */
  if(sk1_hi){c.beginPath();for(let i=0;i<9;i++){const an=i*.73+.4,rr_=R+Math.sin(i*2.1)*bw*.5;sk1_el(c,x+Math.cos(an)*rr_,y+Math.sin(an)*rr_,.7+(i%3)*.25,.5+(i%2)*.2,an)}sk1_f(c,'rgba(214,120,60,.75)');
    c.beginPath();for(let i=0;i<7;i++){const an=i*.97+1.1,rr_=R+Math.cos(i*1.7)*bw*.45;sk1_el(c,x+Math.cos(an)*rr_,y+Math.sin(an)*rr_,.45,.4)}sk1_f(c,'rgba(40,16,10,.6)')}
  /* the striker: a heavy boss on the far side of the ring */
  const sx=x+Math.cos(g)*R,sy=y+Math.sin(g)*R;ell(c,sx,sy,bw*1.45,bw*1.45);fs(c,C.rust,OUT,2);ell(c,sx-bw*.4,sy-bw*.45,bw*.6,bw*.45);sk1_f(c,C.rustHi);
  ell(c,sx+bw*.35,sy+bw*.45,bw*.9,bw*.5);sk1_f(c,'rgba(40,16,10,.35)');
  if(D){ell(c,sx+.6,sy+bw*.6,bw*1.1,bw*.7);sk1_f(c,'rgba(140,16,22,.85)');sk1_drips(c,[[sx+.4,sy+bw*1.3,2+Math.abs(Math.sin(t*1.7))*3,1.2]])}}
/* jagged cracks: two seeded jitter points per segment, kept so a crack holds its shape as it moves */
var sk1_J={};
function sk1_jag(seed,P,amp){let J=sk1_J[seed];if(!J){const r=rng(seed*7919+13);J=[];for(let i=0;i<48;i++)J.push(r()*2-1);sk1_J[seed]=J}
  const o=[P[0],P[1]];let q=0;for(let i=0;i+3<P.length;i+=2){const x0=P[i],y0=P[i+1],x1=P[i+2],y1=P[i+3],dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
    for(const u of[.34,.67]){const j=J[(q++)%48]*amp*Math.min(1,d/5);o.push(x0+dx*u+nx*j,y0+dy*u+ny*j)}o.push(x1,y1)}return o}
/* a tapered sliver along a polyline (thin at both ends), added to the current path */
function sk1_sliver(c,p,w){const n=p.length/2,L=[],R=[];let tot=0;const cum=[0];for(let i=1;i<n;i++){tot+=Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);cum.push(tot)}
  for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=p[b*2]-p[a*2],dy=p[b*2+1]-p[a*2+1],d=Math.hypot(dx,dy)||1,u=cum[i]/(tot||1),ww=w*(.12+.88*Math.pow(Math.sin(Math.PI*(.06+.88*u)),.7))/2;
    L.push(p[i*2]-dy/d*ww,p[i*2+1]+dx/d*ww);R.push(p[i*2]+dy/d*ww,p[i*2+1]-dx/d*ww)}
  c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath()}
/* cracks of light: a soft wash of the light along them, a dark lip, the light, a white-hot core. L = list of [seed, coarse polyline] */
function sk1_crackG(c,L,w,C,gl){const P=L.map(q=>sk1_jag(q[0],q[1],w*.9));
  sk1_lines(c,P);sk1_s(c,`rgba(${C.rgb},${clamp(.18*gl,0,.55)})`,w*(2.6+gl*1.4));
  c.beginPath();for(const p of P)sk1_sliver(c,p,w*1.5);sk1_s(c,C.edge,1.3);sk1_f(c,C.lt);
  c.beginPath();for(const p of P)sk1_sliver(c,p,w*.6);sk1_f(c,C.core)}
/* a cluster of crystals grown out of stone: Q = [[x,y,length,width,angle],..]; three fills (body, lit facet, dark facet) and one outline */
function sk1_crystals(c,Q,C){const pts=q=>{const ca=Math.cos(q[4]),sa=Math.sin(q[4]),P=(u,v)=>[q[0]+ca*u-sa*v,q[1]+sa*u+ca*v],h=q[2],w=q[3]/2;return[P(-1,-w),P(h*.72,-w),P(h,0),P(h*.72,w),P(-1,w),P(h*.72,0)]};
  c.beginPath();for(const q of Q){const p=pts(q);c.moveTo(p[0][0],p[0][1]);for(let i=1;i<5;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()}sk1_s(c,OUT,2.6);sk1_f(c,C.cry);
  c.beginPath();for(const q of Q){const p=pts(q);c.moveTo(p[0][0],p[0][1]);c.lineTo(p[1][0],p[1][1]);c.lineTo(p[2][0],p[2][1]);c.lineTo(p[5][0],p[5][1]);c.closePath()}sk1_f(c,C.cryHi);
  c.beginPath();for(const q of Q){const p=pts(q);c.moveTo(p[4][0],p[4][1]);c.lineTo(p[3][0],p[3][1]);c.lineTo(p[2][0],p[2][1]);c.lineTo(lerp(p[5][0],p[2][0],.3),lerp(p[5][1],p[2][1],.3));c.closePath()}sk1_f(c,C.cryD)}
function sk1_knock(c,a,k,t,P,D){const PI=Math.PI,walk=a!==0,sa=Math.sin(a),ca=Math.cos(a);
  const kn=clamp(+P.knockK||0,0,1),cl=sk1_ss(clamp(+P.callK||0,0,1)),sw=swing(k);
  const C=D?{st:'#6c6766',st2:'#4c4749',st3:'#332f34',hi:'#8a8584',face:'#7a7473',far:'#423d41',farHi:'#534e51',iron:'#3c393f',iron2:'#6c6870',rust:'#64331f',rust2:'#3e1b10',rustHi:'#94522f',
      rgb:'255,40,64',lt:'#ff3d58',core:'#ffd4dc',edge:'#3a0610',cry:'#8e1f32',cryHi:'#e2737f',cryD:'#4e0b18',lichen:'rgba(140,150,104,.55)',seam:'rgba(22,10,16,.6)',seamHi:'rgba(255,230,230,.14)',dust:'92,64,68'}
    :{st:'#8e909b',st2:'#696b78',st3:'#4b4c58',hi:'#c4c5cc',face:'#a3a5ae',far:'#5f606c',farHi:'#73747f',iron:'#4a4852',iron2:'#8e8b98',rust:'#8f5436',rust2:'#5c3020',rustHi:'#d68c55',
      rgb:'170,100,255',lt:'#b788ff',core:'#f8f2ff',edge:'#2c1650',cry:'#8b5fdc',cryHi:'#dcc8ff',cryD:'#55339a',lichen:'rgba(206,222,170,.62)',seam:'rgba(32,28,46,.55)',seamHi:'rgba(255,255,255,.22)',dust:'214,204,188'};
  /* ----- the pose: a heavy stride by default, then the backhand, the knock or the call ----- */
  let hipY=-42+(walk?Math.abs(sa)*4.2-1:Math.sin(t*1.3)*.5),lean=.16+(walk?.03*Math.abs(sa)+.025*sa:0),headT=(walk?.05*Math.sin(a*2+.6):.02*Math.sin(t*.9));
  let nf=walk?[10+sa*15,-Math.max(0,ca)*9]:[11,0],ff=walk?[-10-sa*15,-Math.max(0,-ca)*9]:[-11,0];
  let NT=[25+(walk?-sa*8:0),43+(walk?-Math.abs(sa)*2:0)],FT=[19+(walk?sa*8:0),45];
  if(k>0){const q=sk1_kf([[0,25,43,0,0],[.32,-10,18,-.06,-.1],[.5,48,4,.18,.07],[.66,44,-8,.14,.04],[1,25,43,0,0]],k);NT=[q[0],q[1]];lean+=q[2];headT+=q[3];FT[0]-=sw*6}
  let flash=0,hit=0;
  if(kn>0){const q=sk1_kf([[0,25,43,0,0,0,19,45],[.14,26,14,-.04,-.06,1,12,42],[.5,2,-50,-.16,-.26,3,-10,34],[.66,36,-30,.05,-.08,5,0,38],[.8,36,40,.28,.12,8,8,42],[1,36,40,.28,.12,8,8,42]],kn);
    NT=[q[0],q[1]];lean+=q[2];headT+=q[3];hipY+=q[4];FT=[q[5],q[6]];
    if(kn<.3)nf=[lerp(nf[0],12,sk1_seg(kn,0,.14)),nf[1]*(1-sk1_seg(kn,0,.14))];else nf=[lerp(12,19,sk1_seg(kn,.55,.75)),-Math.sin(sk1_seg(kn,.5,.78)*PI)*5];
    flash=sk1_seg(kn,.74,.8)*(1-sk1_seg(kn,.86,1)*.65);hit=kn>=.78?clamp((kn-.78)/.22,0,1):0}
  if(cl>0){NT=[lerp(NT[0],47,cl),lerp(NT[1],-14,cl)];FT=[lerp(FT[0],-48,cl),lerp(FT[1],-4,cl)];lean=lerp(lean,-.04,cl);headT=lerp(headT,-.32,cl);hipY+=2.5*cl;
    nf=[lerp(nf[0],14,cl),nf[1]*(1-cl)];ff=[lerp(ff[0],-14,cl),ff[1]*(1-cl)]}
  const gl=clamp(.6+.2*Math.sin(t*2.3)+cl*1.2+flash*1.1,0,2.4),gA=Math.min(1,gl);
  const cs=Math.cos(lean),sl=Math.sin(lean),W=(x,y)=>[x*cs-y*sl,hipY+x*sl+y*cs];
  c.save();
  /* ----- the call: an aura, the ground lit from below ----- */
  if(cl>.02&&!REMAP){sk1_g(c,6,-74,100,C.rgb,.3*cl);ell(c,4,0,50,11);sk1_f(c,`rgba(${C.rgb},${.16*cl})`)}
  const arm=(far,T)=>{const s=far?W(10,-56):W(19,-47),tx=s[0]+T[0],ty=s[1]+T[1],j=sk1_ik(s[0],s[1],tx,ty,26,27,1),g=Math.atan2(j[3]-j[1],j[2]-j[0]);
    return{s,j,g,fx:j[2]+Math.cos(g)*6.6,fy:j[3]+Math.sin(g)*6.6}};
  const NA=arm(false,NT),FA=arm(true,FT);
  /* a stone limb: a shaded body, a lit plane along its top, a chip or two */
  const drawArm=(A,far)=>{const s=A.s,j=A.j,col=far?C.far:C.st2;
    c.beginPath();sk1_cap(c,[s[0],s[1],j[0],j[1],j[2],j[3]],[12.4,9.4,11.6]);sk1_s(c,OUT,5);sk1_f(c,col);
    const ua=Math.atan2(j[1]-s[1],j[0]-s[0]),fa=A.g,up=g=>{let nx=Math.sin(g),ny=-Math.cos(g);if(ny>0){nx=-nx;ny=-ny}return[nx,ny]},u1=up(ua),u2=up(fa);
    c.beginPath();sk1_cap(c,[s[0]+u1[0]*2,s[1]+u1[1]*2,j[0]+u1[0]*2,j[1]+u1[1]*2],[10,7.2]);sk1_cap(c,[j[0]+u2[0]*2,j[1]+u2[1]*2,j[2]+u2[0]*2,j[3]+u2[1]*2],[7.6,9.4]);sk1_f(c,far?C.farHi:C.st);
    if(!far){/* the lit plane, a hard-edged facet; chips knocked out of the edge; the elbow */
      c.beginPath();for(const q of[[s,[j[0],j[1]],u1,10,7.2],[[j[0],j[1]],[j[2],j[3]],u2,7.6,9.4]]){const a0=q[0],b0=q[1],n=q[2];c.moveTo(lerp(a0[0],b0[0],.12)+n[0]*q[3]*.3,lerp(a0[1],b0[1],.12)+n[1]*q[3]*.3);
        c.lineTo(lerp(a0[0],b0[0],.85)+n[0]*q[4]*.3,lerp(a0[1],b0[1],.85)+n[1]*q[4]*.3);c.lineTo(lerp(a0[0],b0[0],.78)+n[0]*q[4]*.95,lerp(a0[1],b0[1],.78)+n[1]*q[4]*.95);c.lineTo(lerp(a0[0],b0[0],.2)+n[0]*q[3]*.95,lerp(a0[1],b0[1],.2)+n[1]*q[3]*.95);c.closePath()}
      sk1_f(c,C.hi);
      if(sk1_hi){c.beginPath();for(const q of[[s,[j[0],j[1]],u1,.45,8],[[j[0],j[1]],[j[2],j[3]],u2,.55,7]]){const x=lerp(q[0][0],q[1][0],q[3])-q[2][0]*q[4]*.92,y=lerp(q[0][1],q[1][1],q[3])-q[2][1]*q[4]*.92;sk1_el(c,x,y,2,1.2,Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]))}sk1_f(c,C.st3)}
      ell(c,j[0]+u1[0]*2.4,j[1]+u1[1]*2.4,3.6,2,ua);sk1_f(c,C.hi)}};
  const fist=(A,far)=>{const g=A.g,cg=Math.cos(g),sg=Math.sin(g),col=far?C.far:C.st,fx=A.fx,fy=A.fy;
    c.beginPath();sk1_el(c,fx,fy,12.2,11.2,g);for(let i=0;i<4;i++){const o=(i-1.5)*5.6;sk1_el(c,fx+cg*9.2-sg*o,fy+sg*9.2+cg*o,4,3.6,g)}sk1_s(c,OUT,4.6);sk1_f(c,col);
    if(!far){let nx=-sg,ny=cg;if(ny<0){nx=-nx;ny=-ny}ell(c,fx+nx*4,fy+ny*4,8.6,5.2,g);sk1_f(c,C.st2);ell(c,fx-nx*5.2,fy-ny*5.2,6,2.6,g);sk1_f(c,C.hi)}
    if(sk1_hi||!far){c.beginPath();for(let i=0;i<3;i++){const o=(i-1)*5.6;c.moveTo(fx+cg*5.6-sg*o,fy+sg*5.6+cg*o);c.lineTo(fx+cg*10.2-sg*o,fy+sg*10.2+cg*o)}sk1_s(c,'rgba(30,22,40,.55)',1.3)}};
  /* ----- the far arm, its chain dragging; the far leg ----- */
  const cuffAt=A=>[lerp(A.j[0],A.j[2],.74),lerp(A.j[1],A.j[3],.74)];
  {const cp=cuffAt(FA),sg=Math.cos(FA.g)>=0?1:-1,ex=cp[0]-Math.sin(FA.g)*sg*13.8,ey=cp[1]+Math.cos(FA.g)*sg*13.8+1;sk1_chain(c,ex,ey,9,5,Math.sin(t*1.5+1)*.08+(walk?sa*.15:0)-cl*.2,.06,C.iron,null,1)}
  drawArm(FA,true);fist(FA,true);{const cp=cuffAt(FA);sk1_cuff(c,cp[0],cp[1],FA.g,12.4,C)}
  const legDraw=(far,hipB,ft)=>{const h=W(hipB[0],hipB[1]),ax=ft[0]-1,ay=ft[1]-8,j=sk1_ik(h[0],h[1],ax,ay,21,20,-1),col=far?C.far:C.st2;
    c.beginPath();sk1_el(c,ax+3.4,ft[1]-4.4,10.8,5);for(const q of[[12.4,-2.4,3.6],[8.4,-1.9,3.4],[4.6,-1.8,3.2]])sk1_el(c,ax+q[0],ft[1]+q[1],q[2],q[2]*.82);sk1_s(c,OUT,4.6);sk1_f(c,col);
    if(!far&&sk1_hi){ell(c,ax+2,ft[1]-7,6.6,1.6);sk1_f(c,C.hi);c.beginPath();for(const x of[10.2,6.5])sk1_el(c,ax+x+1.8,ft[1]-1.6,1.1,.75);sk1_f(c,'rgba(30,22,40,.45)')}
    c.beginPath();sk1_cap(c,[h[0],h[1],j[0],j[1],j[2],j[3]],[11.4,8.8,7.8]);sk1_s(c,OUT,5);sk1_f(c,col);
    if(!far){c.beginPath();sk1_cap(c,[h[0]+1.6,h[1]-1,j[0]+1.6,j[1]-.8,j[2]+1.3,j[3]-.6],[9.2,7,6]);sk1_f(c,C.st);
      poly(c,[lerp(h[0],j[0],.15)+4,lerp(h[1],j[1],.15)-4,lerp(h[0],j[0],.8)+5,lerp(h[1],j[1],.8)-2,lerp(h[0],j[0],.75)+8.4,lerp(h[1],j[1],.75),lerp(h[0],j[0],.2)+9.4,lerp(h[1],j[1],.2)-2]);sk1_f(c,C.hi);
      ell(c,j[0]+2.6,j[1]-.6,5.6,4.8,.3);fs(c,C.st,OUT,2);ell(c,j[0]+1.8,j[1]-2,2.8,1.4,.3);sk1_f(c,C.hi)}
    else{ell(c,j[0]+2.4,j[1]-.6,5,4.2,.3);fs(c,col,OUT,1.8)}return j};
  legDraw(true,[-6,-3],ff);
  /* ----- the body: a boulder of a back crowned with crystals, a stooped chest, a belly ----- */
  c.save();c.translate(0,hipY);c.rotate(lean);
  const S=[['e',2,-4,18,12,0],['e',-9,-22,15,16,.35],['e',2,-46,22,19,-.55],['e',18,-30,17,15,-.3],['e',14,-55,13,10,-.3],['e',19,-47,12,11,0],
    ['e',-18,-44,4.4,3.6,-1],['e',-12,-56,5,4,-.7],['e',-4,-63,6,4.4,-.4],['e',6,-66,6,4,-.15]];
  const CR=[[-18,-46,10,4.4,-2.5],[-13,-55,15,5.6,-2.15],[-6,-61,11,4.6,-1.85],[1,-64,20,7.4,-1.65],[8,-64,13,5,-1.4],[13,-61,8,3.6,-1.15],[-15,-50,7,3,-2.85],[4,-66,8,3.4,-1.95]];
  if(cl>.02||flash>.02)sk1_g(c,0,-70,26+cl*14,C.rgb,(.5*cl+.4*flash));
  sk1_crystals(c,CR,C);
  sk1_shape(c,S,C.st,2.6);
  c.save();c.beginPath();sk1_blob(c,S);c.clip();
  c.beginPath();sk1_el(c,-25,-26,9,24,-.35);sk1_el(c,4,6,20,6);sk1_el(c,16,-15,12,5,-.2);sk1_f(c,C.st2);
  if(D){c.beginPath();sk1_el(c,-14,-30,6,4,.4);sk1_el(c,10,-20,5,3,-.2);sk1_el(c,-4,-50,4,2.6,-.5);sk1_f(c,'rgba(46,56,30,.42)')}
  c.beginPath();sk1_el(c,-2,-62,14,4,-.5);sk1_el(c,21,-52,6,2.6,-.2);sk1_f(c,C.hi);c.beginPath();sk1_poly(c,[10,-42,24,-46,30,-34,16,-30]);sk1_poly(c,[-14,-50,-2,-58,2,-48,-10,-44]);sk1_f(c,'rgba(255,255,255,.12)');
  c.restore();
  /* seams in the stone: chiselled fissures with a light lip; pale lichen; pebbles */
  {const SM=[[-24,-34,-17,-40,-10,-38],[-2,-18,6,-21.6,14,-17.6],[6,-6,14,-9,20,-6],[-20,-12,-15,-17,-17,-23],[19,-60,24,-56],[-8,-44,-2,-40]];
    sk1_lines(c,SM);sk1_s(c,C.seam,1.4);if(sk1_hi){c.beginPath();for(const p of SM){c.moveTo(p[0]+.6,p[1]+1.2);for(let i=2;i<p.length;i+=2)c.lineTo(p[i]+.6,p[i+1]+1.2)}sk1_s(c,C.seamHi,.8)}}
  c.beginPath();for(const q of[[-14,-46,2.4],[-10,-44,1.3],[-20,-36,1.6],[9,-58,1.6],[11.6,-60,1],[0,-58,1.2]])sk1_el(c,q[0],q[1],q[2],q[2]*.7);sk1_f(c,C.lichen);
  c.beginPath();for(const q of[[-22,-38,2.2],[16,-56,1.8],[-6,-52,1.6]])sk1_el(c,q[0],q[1],q[2],q[2]*.8);sk1_s(c,OUT,1.4);sk1_f(c,C.st3);
  if(sk1_hi){c.beginPath();for(let i=0;i<22;i++){const x=-28+((i*37)%52),y=-60+((i*23)%58);sk1_el(c,x,y,.5+(i%3)*.25,.4+(i%2)*.2,i)}sk1_f(c,'rgba(30,26,40,.35)');
    c.beginPath();for(let i=0;i<14;i++){const x=-25+((i*29)%46),y=-58+((i*41)%54);sk1_el(c,x,y,.6,.4,i)}sk1_f(c,'rgba(255,255,255,.28)')}
  if(D){/* old spears from the fight at the door, still in its back; blood down the stone */
    const SP=[[-14,-46,-2.6,24],[-5,-55,-2.2,20]],E=q=>[q[0]+Math.cos(q[2])*q[3],q[1]+Math.sin(q[2])*q[3],Math.cos(q[2]),Math.sin(q[2])];
    c.beginPath();for(const q of SP){const e=E(q);c.moveTo(q[0],q[1]);c.lineTo(e[0],e[1])}sk1_s(c,OUT,3.2);sk1_s(c,'#5b4636',1.6);
    c.beginPath();for(const q of SP){const e=E(q);sk1_poly(c,[e[0]-e[3]*1.5,e[1]+e[2]*1.5,e[0]+e[2]*3.4,e[1]+e[3]*3.4,e[0]+e[3]*1.5,e[1]-e[2]*1.5])}sk1_s(c,OUT,1.6);sk1_f(c,'#3a3438');
    c.beginPath();sk1_el(c,-13.6,-45.4,2.2,1.6);sk1_el(c,-4.8,-54.6,1.8,1.3);sk1_f(c,MEAT)}
  /* the cracks of light through its body */
  sk1_crackG(c,[[1,[13,-62,16,-54,13,-48,17,-41,15,-34,19,-27,17,-20]],[2,[13,-48,8,-44,6,-38]],[3,[17,-41,24,-39]],[4,[-22,-24,-16,-30,-17,-37,-10,-42,-8,-50]],[5,[-16,-30,-10,-27,-11,-21]],[6,[-6,-12,0,-7,-2,-1,3,4]]],1.7+gA*.4+cl*.8,C,gl);
  if(D)sk1_drips(c,[[17,-20,3+Math.abs(Math.sin(t*1.3))*3,1.1],[-11,-21,2+Math.abs(Math.sin(t*1.7+1))*3,1],[-13,-44,2.4+Math.abs(Math.sin(t*1.1+2))*2.6,1]]);
  sk1_g(c,4,-40,22+cl*16,C.rgb,.14*gl+.3*cl);
  c.restore();
  legDraw(false,[7,0],nf);
  /* ----- an old rope belt and a loincloth gone to rags, over the join of the legs ----- */
  {c.save();c.translate(0,hipY);c.rotate(lean);const sw2=(walk?Math.sin(a)*2.2:Math.sin(t*1.2)*.5)-(kn>.6?2:0),T2=t*2.2;
    const flap=(x0,x1,len,ph)=>{const n=6;c.moveTo(x0,2);for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u)+sw2*(.5+u*.5),y=2+len*(i%2?.72:1)*(1-Math.abs(u-.5)*.5)+Math.sin(T2+i*1.7+ph)*.8;c.lineTo(x,y)}c.lineTo(x1,2);c.closePath()};
    c.beginPath();flap(-17,-4,15,0);flap(3,22,20,2);sk1_s(c,OUT,3.2);sk1_f(c,D?'#3e3532':'#6b5a4a');
    c.beginPath();c.moveTo(3,3);c.lineTo(22,3);c.lineTo(22+sw2,9);c.lineTo(3+sw2*.5,8);c.closePath();sk1_f(c,'rgba(30,20,20,.3)');
    if(sk1_hi||D){c.beginPath();sk1_el(c,10+sw2*.7,14,2.4,1.4);sk1_el(c,-11+sw2*.6,10,2,1.2);sk1_f(c,D?'rgba(120,20,24,.6)':'rgba(40,30,24,.35)')}
    c.beginPath();c.moveTo(-19,-1);c.quadraticCurveTo(2,6,24,0);sk1_s(c,OUT,5.4);sk1_s(c,D?'#5a4a3e':'#9a8462',3.2);
    if(sk1_hi){c.beginPath();for(let i=0;i<9;i++){const x=-16+i*4.6,y=lerp(-1,0,i/8)+Math.sin(i/8*Math.PI)*3.4;c.moveTo(x-.8,y-1.4);c.lineTo(x+.9,y+1.3)}sk1_s(c,D?'#3a3028':'#6e5a3e',.8)}
    c.restore()}
  /* ----- the head: low, forward and blank like a worn statue, no mouth; one crack of light under the brow ----- */
  {const N=W(37,-46);c.save();c.translate(N[0],N[1]);c.rotate(lean+headT+.1);c.scale(1.04,1.04);
    const H=()=>{c.beginPath();c.moveTo(-5,6);c.quadraticCurveTo(-8.4,-6,-3,-13);c.quadraticCurveTo(3,-17.6,11,-15.6);c.quadraticCurveTo(16.4,-13.6,18.2,-8.6);c.lineTo(17.6,-5.4);c.lineTo(15.8,-4.8);
      c.quadraticCurveTo(16.6,1,16.8,6.6);c.quadraticCurveTo(16.8,11.6,13,13.2);c.quadraticCurveTo(5,15,-.6,12.6);c.quadraticCurveTo(-4.4,10.6,-5,6);c.closePath()};
    H();sk1_s(c,OUT,5.2);sk1_f(c,C.st);
    c.save();H();c.clip();
    c.beginPath();sk1_el(c,-7,2,5,14);sk1_el(c,5,14.6,13,4.4);sk1_f(c,C.st2);ell(c,4,-14,8,2.6,-.15);sk1_f(c,C.hi);
    /* the face plane, lit; the shadow under the brow ledge; the line of the jaw */
    poly(c,[10.6,-4.4,17,-4.6,17.4,7,13.6,12,9.4,4]);sk1_f(c,C.face);
    poly(c,[4,-6.6,18.4,-6.4,18,-2.4,4,-1.6]);sk1_f(c,'rgba(28,22,44,.45)');
    poly(c,[6,-9.4,18.4,-8.8,17.8,-6.6,6,-7.4]);sk1_f(c,'rgba(255,255,255,.22)');
    c.beginPath();c.moveTo(2,5.6);c.quadraticCurveTo(10,7.6,17.6,6.4);c.lineTo(18,16);c.lineTo(2,16);c.closePath();sk1_f(c,'rgba(40,34,58,.28)');c.restore();
    if(sk1_hi){c.beginPath();c.moveTo(2,5.4);c.quadraticCurveTo(10,7.4,17.2,6.2);c.moveTo(-2.4,-10);c.quadraticCurveTo(-4.4,-3,-2.6,3);sk1_s(c,C.seam,1)}
    const FC=[[8,[3,-4,9,-3.4,14,-4.2,19.2,-3.6]]],BR=[[9,[9,-3.6,10.4,-7.6,9,-11]],[10,[14,-4,14.6,1.4]]];
    sk1_crackG(c,FC.concat(BR),1.5+gA*.5+cl*.6,C,gl);
    c.save();c.translate(12,-3.8);c.scale(1,.42);sk1_g(c,0,0,15+gl*7,C.rgb,.6*gl);c.restore();sk1_g(c,18.6,-3.8,5,'255,255,255',.2*gA+.2*cl);
    if(cl>.05||flash>.05){/* the light spills from the crack in a flat blaze */const b=Math.max(cl,flash);c.save();c.globalAlpha*=b;ell(c,18.6,-3.7,10+b*9,1.5);sk1_f(c,`rgba(${C.rgb},.55)`);ell(c,18.6,-3.7,5+b*4,.6);sk1_f(c,'rgba(255,255,255,.85)');c.restore()}
    if(D)sk1_drips(c,[[9,-3,2.2+Math.abs(Math.sin(t*1.9))*3,.9],[15,-3.4,1.4+Math.abs(Math.sin(t*1.4+2))*2.4,.8]]);
    c.restore()}
  /* ----- the near arm: the knocker ring in its fist, its plate fused to the hand, the cuff and chain ----- */
  drawArm(NA,false);
  {const g=NA.g,cg=Math.cos(g),sg=Math.sin(g),R=16.5,bw=4.4,rx=NA.fx+cg*(R+7.6),ry=NA.fy+sg*(R+7.6),j=NA.j;
    sk1_crackG(c,[[11,[lerp(j[0],j[2],.1)-sg*2.6,lerp(j[1],j[3],.1)+cg*2.6,lerp(j[0],j[2],.36)+sg*1.4,lerp(j[1],j[3],.36)-cg*1.4,lerp(j[0],j[2],.6)-sg*2,lerp(j[1],j[3],.6)+cg*2]],[12,[lerp(NA.s[0],j[0],.3)+1,lerp(NA.s[1],j[1],.3),lerp(NA.s[0],j[0],.6)-2,lerp(NA.s[1],j[1],.6)]]],1.4+gA*.3+cl*.6,C,gl);
    /* the escutcheon: a diamond of rusted iron, its corners round the fist */
    c.save();c.translate(NA.fx-cg*1.5,NA.fy-sg*1.5);c.rotate(g+PI/4);rr(c,-12.4,-12.4,24.8,24.8,2.6);fs(c,C.rust2,OUT,2.2);rr(c,-10.6,-10.6,21.2,21.2,1.8);sk1_f(c,C.rust);
    if(sk1_hi){c.beginPath();for(const q of[[-8.4,-8.4],[8.4,-8.4],[8.4,8.4],[-8.4,8.4]])sk1_el(c,q[0],q[1],1.6,1.6);sk1_s(c,OUT,1);sk1_f(c,C.rustHi)}c.restore();
    sk1_ring(c,rx,ry,R,bw,g,C,D,t);
    fist(NA,false);
    /* stone grown over the plate at the knuckles */
    c.beginPath();sk1_el(c,NA.fx-cg*7.6+sg*7.6,NA.fy-sg*7.6-cg*7.6,3.8,2.8,g);sk1_el(c,NA.fx-cg*8.6-sg*8,NA.fy-sg*8.6+cg*8,3.2,2.4,g);sk1_s(c,OUT,2.2);sk1_f(c,C.st);
    const cp=cuffAt(NA),nc=sk1_cuff(c,cp[0],cp[1],g,12.4,C);
    sk1_chain(c,nc[0],nc[1],6,4.8,Math.sin(t*1.8)*.1+(walk?-sa*.18:0)-sw*.9+(kn>.5&&kn<.8?.6:0)+cl*.35,.05,C.iron,C.iron2,-1);
    /* the backhand's sweep */
    if(k>.38&&k<.62&&!REMAP){const u=(k-.38)/.24,s=NA.s;c.save();c.globalAlpha*=Math.sin(u*PI)*.6;c.beginPath();c.arc(s[0],s[1],66,-1.1+u*.2,.35+u*.25);sk1_s(c,D?'#ff9aa8':'#ffffff',6*(1-Math.abs(u-.5)));c.restore()}
    /* the knock: the ring comes down on the ground in front */
    if(hit>0&&!REMAP){const gx=rx+cg*R,u=hit,v=1-u;
      sk1_g(c,gx,-2,26+u*18,C.rgb,.6*v+.3);
      ell(c,gx,0,8+u*36,(8+u*36)*.26);sk1_s(c,`rgba(${C.rgb},${.6*v+.15})`,2.6*v+.6);
      sk1_crackG(c,[[13,[gx,0,gx-10*u-4,1.6,gx-18*u-6,.6]],[14,[gx,0,gx+12*u+4,1.4,gx+22*u+6,2.6]],[15,[gx,0,gx+5*u,3.4,gx+10*u+2,4.6]],[16,[gx,0,gx-6*u,3,gx-13*u-2,5]]],1.5*v+.6,C,gl);
      c.beginPath();for(let i=0;i<8;i++){const g2=-PI*(.08+i*.12),d=7+u*(16+i%3*6),x=gx+Math.cos(g2)*d*1.4,y=-3+Math.sin(g2)*d*.6-u*5;sk1_el(c,x,y,4.4+u*5.4,3.2+u*3.6)}
      sk1_s(c,`rgba(${C.dust},${.35*(1-u*.5)})`,2.4);sk1_f(c,`rgba(${C.dust},${.85*(1-u*.45)})`);
      c.beginPath();for(let i=0;i<6;i++){const g2=-PI*(.2+i*.12),d=4+u*(16+i*4),x=gx+Math.cos(g2)*d*1.4,y=-Math.sin(u*PI)*(8+i*3)+u*3;c.moveTo(x-1.6,y);c.lineTo(x,y-1.8);c.lineTo(x+1.7,y+.2);c.lineTo(x-.2,y+1.6);c.closePath()}fs(c,C.st2,OUT,.9)}}
  /* ----- dust under each foot as it comes down ----- */
  if(walk&&!kn&&!cl&&!REMAP){const ph=((a/TAU)%1+1)%1;for(const f of[[.5,nf],[0,ff]]){const u=((ph-f[0])%1+1)%1/.3;if(u>=1)continue;c.beginPath();for(let i=-1;i<=1;i+=2){const x=f[1][0]+4+i*(11+u*12),r=3.4+u*5;sk1_el(c,x,-1.5-u*3.6,r,r*.6)}sk1_f(c,`rgba(${C.dust},${.6*(1-u)})`)}}
  /* ----- the call: motes of light rising out of the ground ----- */
  if(cl>.05&&!REMAP){const M=[];for(let i=0;i<10;i++){const u=(t*.45+i/10)%1;M.push([-50+((i*37)%100)+Math.sin(t*1.7+i*2)*4,-u*72,u])}
    c.beginPath();for(const m of M)sk1_el(c,m[0],m[1],(1-m[2])*1.7+.5,(1-m[2])*1.7+.5);sk1_f(c,`rgba(${C.rgb},${.85*cl})`);
    c.beginPath();for(const m of M)sk1_el(c,m[0],m[1],(1-m[2])*.7+.2,(1-m[2])*.7+.2);sk1_f(c,`rgba(255,255,255,${.8*cl})`)}
  c.restore()}
function KNOCKER_ART(c,a,k,t,P,D){if(D==null)D=typeof DEAD!=='undefined'&&!!DEAD;c.save();try{sk1_lod(c);sk1_knock(c,+a||0,clamp(+k||0,0,1),+t||0,P||{},!!D)}finally{c.restore()}}

/* ================= side story II, "The Salt Road": the raiders from beyond the sea =================
   CORSAIR_ART goblin corsair (h 36, r 12). HARPOON_ART harpooner (h 46, r 13, ranged: drawn back by .4, the harpoon leaves the hand at .6).
   SERPENT_ART the boss (r ~34): origin the water line, only what is above the water is drawn; P.riseK 0..1 surfaces, P.biteK 0..1 lunges.
   All are (c,a,k,t,P,D) as in 0482-hordeart.js: origin the middle of the feet, facing right, y up negative; P read defensively; colours go through REMAP. */

/* ---------- small shared tools ---------- */
function ss2_c(x){return(typeof REMAP!=='undefined'&&REMAP&&typeof x==='string')?REMAP(x):x}
function ss2_f(c,col){c.fillStyle=ss2_c(col);c.fill()}
function ss2_s(c,col,lw){c.strokeStyle=ss2_c(col);c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}
function ss2_e(c,x,y,rx,ry,col,lw,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);ss2_f(c,col);if(lw)ss2_s(c,OUT,lw)}
/* fill a Path2D, shade inside it (clipped), then outline it */
function ss2_P(c,p,fill,lw,shade){c.fillStyle=ss2_c(fill);c.fill(p);if(shade){c.save();c.clip(p);shade();c.restore()}
  if(lw){c.strokeStyle=ss2_c(OUT);c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
function ss2_L(c,pts,col,lw){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);ss2_s(c,col,lw)}
function ss2_Q(c,x0,y0,cx,cy,x1,y1,col,lw){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);ss2_s(c,col,lw)}
/* an outlined curve: dark under, colour over */
function ss2_QO(c,x0,y0,cx,cy,x1,y1,col,lw){ss2_Q(c,x0,y0,cx,cy,x1,y1,OUT,lw+2.2);ss2_Q(c,x0,y0,cx,cy,x1,y1,col,lw)}
function ss2_ss(u){u=clamp(u,0,1);return u*u*(3-2*u)}
/* keyframes: K = [[k, v0, v1, ...], ...] sorted by k; smooth between them */
function ss2_kf(k,K){if(k<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(k<=K[i][0]){const u=ss2_ss((k-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i].slice(1).map((v,j)=>lerp(K[i-1][j+1],v,u))}return K[K.length-1].slice(1)}
/* two-bone reach: [jointX, jointY, endX, endY]; dir 1 bends the joint forward (+x) for a leg hanging down */
function ss2_ik(hx,hy,fx,fy,l1,l2,dir){let dx=fx-hx,dy=fy-hy,d=Math.hypot(dx,dy)||.001;const m=l1+l2-.01;if(d>m){fx=hx+dx/d*m;fy=hy+dy/d*m;dx=fx-hx;dy=fy-hy;d=m}
  const g=Math.atan2(dy,dx)-dir*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[hx+Math.cos(g)*l1,hy+Math.sin(g)*l1,fx,fy]}
/* a tapered capsule path from (x0,y0) radius r0 to (x1,y1) radius r1 */
function ss2_cap(c,x0,y0,r0,x1,y1,r1){const a=Math.atan2(y1-y0,x1-x0),h=Math.PI/2;c.beginPath();c.arc(x1,y1,r1,a-h,a+h);c.arc(x0,y0,r0,a+h,a+3*h);c.closePath()}
/* a limb segment: filled, a shade capsule on its lower side, a highlight on the other, outlined */
function ss2_seg(c,x0,y0,r0,x1,y1,r1,col,sh,hl,lw){ss2_cap(c,x0,y0,r0,x1,y1,r1);ss2_f(c,col);
  if(sh||hl){const a=Math.atan2(y1-y0,x1-x0);let nx=-Math.sin(a),ny=Math.cos(a);if(nx+ny*.8<0){nx=-nx;ny=-ny}
    if(sh){ss2_cap(c,x0+nx*r0*.46,y0+ny*r0*.46,r0*.54,x1+nx*r1*.46,y1+ny*r1*.46,r1*.54);ss2_f(c,sh)}
    if(hl&&ss2_hi){c.beginPath();c.moveTo(lerp(x0,x1,.18)-nx*r0*.46,lerp(y0,y1,.18)-ny*r0*.46);c.lineTo(lerp(x0,x1,.7)-nx*r1*.46,lerp(y0,y1,.7)-ny*r1*.46);ss2_s(c,hl,Math.min(r0,r1)*.4)}}
  ss2_cap(c,x0,y0,r0,x1,y1,r1);ss2_s(c,OUT,lw||1.3)}
/* several small polygons (teeth, barbs) in one path */
function ss2_teeth(c,T,col,lw){c.beginPath();for(const q of T){c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.closePath()}ss2_f(c,col);if(lw)ss2_s(c,OUT,lw)}
/* many round dots in one path */
function ss2_dots(c,P,r,col,lw){c.beginPath();for(const q of P){c.moveTo(q[0]+(q[2]||r),q[1]);c.arc(q[0],q[1],q[2]||r,0,TAU)}ss2_f(c,col);if(lw)ss2_s(c,OUT,lw)}
/* barnacles: little pale cones with a dark mouth, [x, y, r] each, in two paths */
function ss2_barn(c,L,D){c.beginPath();for(const q of L){const r=q[2];c.moveTo(q[0]-r,q[1]+r*.35);c.quadraticCurveTo(q[0]-r*.8,q[1]-r*.9,q[0]-r*.35,q[1]-r*.95);c.lineTo(q[0]+r*.35,q[1]-r*.95);c.quadraticCurveTo(q[0]+r*.8,q[1]-r*.9,q[0]+r,q[1]+r*.35);c.closePath()}
  ss2_f(c,D?'#a9a48e':'#e4dccb');ss2_s(c,OUT,Math.max(.6,L[0][2]*.42));
  c.beginPath();for(const q of L){const r=q[2];c.moveTo(q[0]+r*.42,q[1]-r*.78);c.ellipse(q[0],q[1]-r*.78,r*.42,r*.2,0,0,TAU)}ss2_f(c,D?'#2a1c1e':'#4a4a52')}
/* a smooth open curve through points (quadratic midpoints) */
function ss2_smooth(c,p,mv){if(mv)c.moveTo(p[0][0],p[0][1]);else c.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);c.lineTo(p[p.length-1][0],p[p.length-1][1])}
/* a tapered tube along points with half-widths wd: builds the path, returns both edges and the unit normals (n points to the L side) */
function ss2_tube(c,pts,wd){const n=pts.length,L=[],R=[],N=[];
  for(let i=0;i<n;i++){const p0=pts[i>0?i-1:0],p1=pts[i<n-1?i+1:n-1];let dx=p1[0]-p0[0],dy=p1[1]-p0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=wd[i];
    N.push([-dy,dx]);L.push([pts[i][0]-dy*w,pts[i][1]+dx*w]);R.push([pts[i][0]+dy*w,pts[i][1]-dx*w])}
  c.beginPath();ss2_smooth(c,L,true);ss2_smooth(c,R.slice().reverse(),false);c.closePath();return{L,R,N}}
/* level of detail: the smallest touches are left out when a figure is drawn small */
var ss2_hi=true;function ss2_lod(c){try{const m=c.getTransform();ss2_hi=Math.hypot(m.a,m.b)>=2.1}catch(_){ss2_hi=true}}
/* water drops falling from (x,y): n drops over a fall of len, phase by t */
function ss2_drops(c,x,y,len,t,n,col,ph){c.beginPath();for(let i=0;i<n;i++){const u=(((t*1.6+i/n+(ph||0))%1)+1)%1,py=y+u*u*len,r=.55+.25*(1-u);c.moveTo(x+r+(i%2?.4:-.3)*u,py);c.ellipse(x+(i%2?.4:-.3)*u,py,r*.8,r*1.15,0,0,TAU)}ss2_f(c,col)}

/* a frond of seaweed along points (it sways with t), w its width: a dark ribbon with a lighter vein and a few bladders */
function ss2_weed(c,pts,t,w){const p=pts.map((q,i)=>[q[0]+Math.sin(t*2.3+i*.9)*.5*i,q[1]+Math.cos(t*1.7+i)*.2*i]),n=p.length,P=[],W=[];
  for(let i=0;i<n-1;i++)for(let j=0;j<3;j++){const u=j/3;P.push([lerp(p[i][0],p[i+1][0],u),lerp(p[i][1],p[i+1][1],u)])}P.push(p[n-1]);
  for(let i=0;i<P.length;i++){const u=i/(P.length-1);W.push(w*(.55+.75*Math.sin(Math.min(1,u*1.3)*Math.PI*.9))*(1+.25*Math.sin(i*2.1+t*3)))}
  const tb=ss2_tube(c,P,W);ss2_f(c,'#4a6228');ss2_s(c,OUT,.75);
  if(ss2_hi){c.beginPath();ss2_smooth(c,P.map((q,i)=>[lerp(q[0],tb.R[i][0],.35),lerp(q[1],tb.R[i][1],.35)]),true);ss2_s(c,'#7a9440',w*.35)}
  const e=P[P.length-1];ss2_dots(c,[[e[0],e[1],w*.6]],w,'#8a9a3a',.55)}
/* ================= the goblin Corsair (and the Drowned corsair) ================= */
/* a bare goblin foot, its ankle at (x,y): a long pointed sole with a claw (bone toes on the dead) */
function ss2_gfoot(c,x,y,ang,col,D){c.save();c.translate(x,y);c.rotate(ang);c.scale(1.18,1.18);const p=new Path2D();p.moveTo(-2,1.7);p.quadraticCurveTo(-2.6,-.9,0,-.9);p.quadraticCurveTo(2.4,-.6,3.6,.6);p.lineTo(5.3,1.5);p.quadraticCurveTo(1.6,2.4,-2,1.7);p.closePath();
  ss2_P(c,p,col,1);if(D)ss2_L(c,[2.6,1.2,4.6,1.6],BONE,.8);else if(ss2_hi)ss2_L(c,[2.4,1.7,3.2,.9],'rgba(43,33,48,.7)',.55);c.restore()}
/* one running leg: p its phase (0..PI in the air going forward, PI..2PI on the ground going back) */
function ss2_cleg(c,hx,hy,p,o){const sp=Math.sin(p);let fx=hx-o.S*Math.cos(p)+1.2,fy=-Math.max(0,sp)*o.lift,ang=sp>0?.75*Math.cos(p)*Math.min(1,sp*3):0;
  if(o.drag){fx=hx-o.S*.3*Math.cos(p)-3.6;fy=0;ang=.55}
  const q=ss2_ik(hx,hy,fx,fy-2,7.2,7,1),kx=q[0],ky=q[1],ax=q[2],ay=q[3];
  ss2_seg(c,kx,ky,1.55,ax,ay,1.15,o.sk,o.shd,null,1.1);
  if(o.D&&!o.far){c.save();ss2_cap(c,kx,ky,1.55,ax,ay,1.15);c.clip();line(c,lerp(kx,ax,.25)+.5,lerp(ky,ay,.25),lerp(kx,ax,.8)+.5,lerp(ky,ay,.8),BONE,1.1);c.restore()}
  ss2_gfoot(c,ax,ay,ang,o.sk,o.D);
  /* the breeches: thigh, then a ragged hem round the knee */
  ss2_seg(c,hx,hy,3,kx,ky,2.5,o.cl,o.clS,null,1.2);
  const g=Math.atan2(ky-hy,kx-hx),dx=Math.cos(g),dy=Math.sin(g),nx=-dy,ny=dx,w=2.75,J=o.D?[1.9,.6,2.4,.3,1.6,.2,2.1]:[1.5,.5,1.7,.6,1.4,.4,1.6];
  c.beginPath();c.moveTo(kx-dx*1.2+nx*w,ky-dy*1.2+ny*w);for(let i=0;i<=6;i++){const u=i/6,s=w-u*2*w,e=J[i];c.lineTo(kx+dx*e+nx*s,ky+dy*e+ny*s)}c.lineTo(kx-dx*1.2-nx*w,ky-dy*1.2-ny*w);c.closePath();ss2_f(c,o.cl);ss2_s(c,OUT,1);
  if(ss2_hi){c.beginPath();c.moveTo(lerp(hx,kx,.35)+nx*1.4,lerp(hy,ky,.35)+ny*1.4);c.lineTo(lerp(hx,kx,.75)+nx*1.6,lerp(hy,ky,.75)+ny*1.6);ss2_s(c,o.seam,.55)}
  return q}
/* a long goblin ear: base at (x,y), side -1 points back; elev lifts it; torn bites it off (the dead) */
function ss2_ear(c,x,y,side,elev,sc,sk,inner,shd,torn){c.save();c.translate(x,y);c.scale(side*sc,sc);c.rotate(-elev);const L=13,W=2.9,p=new Path2D();
  if(torn){p.moveTo(0,-W);p.lineTo(L*.38,-W*1.1);p.lineTo(L*.46,-W*.2);p.lineTo(L*.6,-W*.55);p.lineTo(L*.55,W*.25);p.lineTo(L*.47,W*.15);p.lineTo(L*.4,W*.85);p.lineTo(0,W);p.closePath()}
  else{p.moveTo(0,-W);p.lineTo(L*.32,-W*1.15);p.lineTo(L*.52,-W*1.02);p.lineTo(L*.58,-W*.42);p.lineTo(L*.68,-W*.88);p.lineTo(L,-W*.12);p.lineTo(L*.8,W*.38);p.lineTo(L*.73,W*.08);p.lineTo(L*.62,W*.66);p.lineTo(L*.3,W*1.05);p.lineTo(0,W);p.closePath()}
  ss2_P(c,p,sk,1.15,()=>{ss2_e(c,L*.4,W*.15,L*.36,W*.5,inner);ss2_e(c,L*.5,W*1.5,L*.7,W*.95,shd);if(torn)ss2_e(c,L*.55,0,1.4,W*1.2,MEAT2)});c.restore()}
/* the cutlass in the fist at (0,0) along +x: a brass knuckle-bow, a leather grip, a broad curved blade (rusted and snapped on the dead) */
function ss2_cutlass(c,D){const brass=D?'#7a6a3a':'#e2b84d',brass2=D?'#5a4a2a':'#a8802a';
  /* the knuckle-bow, round the far side of the fist */
  c.beginPath();c.moveTo(1.6,1.8);c.quadraticCurveTo(1.4,4.4,-1.2,3.8);c.quadraticCurveTo(-3.4,3.2,-3.4,.6);ss2_s(c,OUT,2.3);ss2_s(c,brass,1.05);
  rr(c,-3.2,-1,4.6,2,.8);fs(c,D?'#3a2c22':'#5b3a22',OUT,.85);
  if(ss2_hi){c.beginPath();for(const x of[-2.2,-1,.2]){c.moveTo(x,-1);c.lineTo(x+.6,1)}ss2_s(c,D?'#5a4636':'#a8763e',.5)}
  ss2_e(c,-3.6,0,1.15,1.15,brass,.8);
  /* the shell guard */
  c.beginPath();c.ellipse(1.9,0,1.1,2.6,0,0,TAU);ss2_f(c,brass);ss2_s(c,OUT,.85);if(ss2_hi)ss2_e(c,1.6,-1,.4,.9,'rgba(255,255,255,.55)');
  const p=new Path2D();
  if(D){p.moveTo(2.8,-1.1);p.quadraticCurveTo(6.4,-1.4,9.6,-1.3);p.lineTo(10.4,-.4);p.lineTo(9.8,.2);p.lineTo(11,1);p.lineTo(9.6,1.8);p.quadraticCurveTo(6,2,2.8,1.1);p.closePath()}
  else{p.moveTo(2.8,-1.1);p.quadraticCurveTo(9,-1.7,13.6,-1.2);p.quadraticCurveTo(15.6,-.9,17,.7);p.quadraticCurveTo(12.4,3.8,6.2,2.5);p.quadraticCurveTo(4,2,2.8,1.1);p.closePath()}
  ss2_P(c,p,D?'#8a7f74':'#dfe5ee',1,()=>{ss2_e(c,9,3,9,1.6,D?'rgba(110,40,20,.55)':'rgba(70,80,110,.32)');
    if(D){ss2_e(c,5.2,.2,1.3,.9,'rgba(140,60,20,.75)');ss2_e(c,8.2,1,1,.7,'rgba(140,60,20,.75)');ss2_e(c,7,-.6,.6,.45,'rgba(140,30,20,.7)')}
    else{c.beginPath();c.moveTo(3.4,-.3);c.quadraticCurveTo(9,-.8,13.4,-.3);ss2_s(c,'rgba(255,255,255,.75)',.6);if(ss2_hi){c.beginPath();c.moveTo(4,.6);c.quadraticCurveTo(9,.4,12.6,.6);ss2_s(c,'rgba(90,100,130,.45)',.45)}}})}
/* the hook that the far arm ends in: a leather cuff and an iron hook, origin at the wrist, along +x */
function ss2_hook(c,D){c.beginPath();c.moveTo(.8,0);c.lineTo(3.4,0);c.bezierCurveTo(6.6,-.2,6.8,4.6,3.6,4.6);c.quadraticCurveTo(2.2,4.6,1.8,3.2);
  ss2_s(c,OUT,2.4);ss2_s(c,D?'#7a6a5e':'#c5ccd8',1.1);if(ss2_hi&&!D){c.beginPath();c.moveTo(3.6,-.2);c.bezierCurveTo(5.8,-.2,6.2,2,5.6,3);ss2_s(c,'rgba(255,255,255,.7)',.45)}
  if(D){c.beginPath();c.moveTo(4.6,.4);c.lineTo(5.4,1.4);ss2_s(c,'#8a4a2a',.9)}
  rr(c,-1.6,-1.9,3,3.8,.9);fs(c,D?RAG:'#7a5030',OUT,.9);if(ss2_hi){c.beginPath();c.moveTo(-.1,-1.9);c.lineTo(-.1,1.9);ss2_s(c,D?RAG2:'#4a2e1a',.6)}}
/* the head: origin the middle of the skull, facing right */
function ss2_chead(c,t,o){const sk=o.sk,D=o.D,m=o.m||0,red=D?'#5e2626':'#c8443a',red2=D?'#3e1a1c':'#8e2a24';
  /* the bandana's tails, streaming back from the knot */
  {const fl=t*(o.run?17:6),amp=o.run?1.4:.5;for(let i=0;i<2;i++){const ph=fl+i*1.9,yy=-3.4+i*1.9,w1=Math.sin(ph)*amp,w2=Math.sin(ph-1.4)*amp*1.5,L=o.run?13:10.5;
    const p=new Path2D();p.moveTo(-6.4,yy-1);p.quadraticCurveTo(-9.2,yy-1.8+w1,-L-i,yy-.6+w2+(o.run?0:2.4));p.lineTo(-L+.8-i+(D?1.6:0),yy+1.6+w2+(o.run?0:2.4));p.quadraticCurveTo(-9,yy+1.2+w1,-6.4,yy+1);p.closePath();
    ss2_P(c,p,i?red2:red,1,()=>ss2_e(c,-10,yy+1.6,5,1,'rgba(60,0,0,.35)'))}}
  ss2_ear(c,3.4,-3.4,1,o.ef,.8,sk,o.inner,o.shd,false);
  ss2_ear(c,-4.8,-1.6,-1,o.eb,1,sk,o.inner,o.shd,D);
  /* the earring: a gold hoop under the near ear */
  c.beginPath();c.arc(-6.4,1.6,1.45,0,TAU);ss2_s(c,OUT,1.7);ss2_s(c,D?'#9a8040':'#ffd23a',.85);
  /* skull and the jutting jaw */
  const p=new Path2D();p.ellipse(0,-.9,6.9,6.1,0,0,TAU);if(!D){p.moveTo(8,2.6);p.ellipse(3.4,2.6,4.6,3.1,0,0,TAU)}
  c.strokeStyle=ss2_c(OUT);c.lineWidth=3;c.stroke(p);c.fillStyle=ss2_c(sk);c.fill(p);
  c.save();c.clip(p);ss2_e(c,-4.6,2.8,6,7.4,o.shd);ss2_e(c,-.8,-4.8,3.6,1.6,o.hi);
  if(D){ss2_e(c,-3.6,1.6,2.2,1.6,'rgba(30,60,70,.35)');ss2_e(c,4.6,4.4,2.4,1.2,'rgba(30,60,70,.3)')}
  else if(ss2_hi){ss2_e(c,-2.6,-1.8,.8,.7,'rgba(60,90,20,.55)');ss2_e(c,-3.6,.6,.55,.5,'rgba(60,90,20,.55)')}c.restore();
  /* the bandana over the skull, white spots, a knot at the back */
  const bp=new Path2D();bp.moveTo(-7.3,.2);bp.quadraticCurveTo(-8.4,-7.4,-1.6,-8.2);bp.quadraticCurveTo(5,-8.6,7,-4.2);bp.lineTo(6.1,-3.4);bp.quadraticCurveTo(0,-5.6,-6.3,1.4);bp.closePath();
  ss2_P(c,bp,red,1.15,()=>{ss2_e(c,-4,-3,4,6,'rgba(70,0,0,.3)');ss2_e(c,0,-7.8,5.6,1.3,D?'rgba(255,150,150,.12)':'rgba(255,210,190,.4)');
    if(!D)ss2_dots(c,[[-4.4,-5.4,.55],[-1.6,-6.8,.55],[1.6,-6.6,.55],[4.2,-5.4,.5],[-2.2,-4.2,.45],[.8,-5,.45],[-5.4,-2.6,.45]],.5,'#f6efdc');
    else{ss2_dots(c,[[-1.6,-6.8,.5],[1.6,-6.6,.5]],.5,'#8a6a5a');ss2_e(c,-2.6,-4.6,1.3,1,'#2a1416')}});
  {const kp=new Path2D();kp.ellipse(-7.6,-1.6,1.6,1.3,-.5,0,TAU);kp.moveTo(-6.4,.6);kp.ellipse(-7.4,.4,1.2,1,.4,0,TAU);ss2_P(c,kp,red,.9)}
  /* the eye patch and its strap (on the dead it has slipped down the cheek, and the socket glows) */
  if(D){ss2_e(c,2.2,-1.6,2.3,2.4,'#1b0b0e');zeye(c,2.3,-1.5,1.2);
    ss2_Q(c,-5.8,-5.8,-1.6,-3.4,.6,2.2,OUT,1.3);c.save();c.translate(1.4,3.2);c.rotate(.7);ss2_e(c,0,0,2.1,2.5,'#1b1418',.9);c.restore();
    ell(c,6.2,-1.8,1.3,1.8);fs(c,'#c9ccb4',OUT,.8);ss2_L(c,[5.2,-3.4,7.2,-2.6],OUT,1.1)}
  else{ss2_Q(c,-6.4,-5.4,-2,-6.6,1.2,-3.6,OUT,1.25);ss2_Q(c,3.6,-2.4,4.6,-2.4,5.2,-2.9,OUT,1);
    c.save();c.translate(2.3,-1.6);c.rotate(-.15);const pp=new Path2D();pp.moveTo(-2.4,-1.6);pp.quadraticCurveTo(0,-2.9,2.5,-1.7);pp.quadraticCurveTo(2.8,1.6,0,2.6);pp.quadraticCurveTo(-2.7,1.6,-2.4,-1.6);pp.closePath();
    ss2_P(c,pp,'#241a22',.9,()=>ss2_e(c,-.6,-1,1.2,.7,'rgba(255,255,255,.28)'));c.restore();
    ell(c,6.3,-1.8,1.35,2);fs(c,'#ffe14d',OUT,.8);ss2_e(c,6.7,-1.6,.6,1.1,'#1b1020');
    const b2=new Path2D();b2.moveTo(5.1,-2.9);b2.quadraticCurveTo(6.4,-4.8,7.9,-4.4);b2.lineTo(7.9,-3.6);b2.quadraticCurveTo(6.5,-3.7,5.4,-2.3);b2.closePath();ss2_P(c,b2,'#3e5a22',0);
    /* a scar down from the patch */
    if(ss2_hi){c.beginPath();c.moveTo(.6,1.2);c.lineTo(1.6,3.4);c.moveTo(.6,2)  ;c.lineTo(1.5,1.9);c.moveTo(.9,2.8);c.lineTo(1.8,2.7);ss2_s(c,'rgba(70,40,30,.75)',.5)}}
  /* the nose: long and hooked (rotted short on the dead) */
  const np=new Path2D();if(D){np.moveTo(4.8,-.4);np.quadraticCurveTo(7.6,0,8.6,2.2);np.lineTo(7.4,2.4);np.lineTo(7.2,1.6);np.lineTo(6.2,2.6);np.closePath()}
  else{np.moveTo(4.6,-.7);np.quadraticCurveTo(8.8,-.3,10.9,3);np.quadraticCurveTo(8.6,3.5,6.2,2.6);np.closePath()}
  ss2_P(c,np,sk,1.05,()=>ss2_e(c,8,3.4,3.2,1.3,o.shd));if(D)ss2_e(c,7.4,1.6,.6,.5,'#1b0b0e');else if(ss2_hi)ss2_e(c,7,2.1,.5,.38,OUT);
  /* the mouth: a wide grin with a gold tooth (a hanging jaw on the dead) */
  if(D){const jw=o.jaw,ca=Math.cos(jw),sa=Math.sin(jw),J=(x,y)=>[-.2+x*ca-y*sa,2.6+x*sa+y*ca],j1=J(7.6,.4),j2=J(.8,1.2);
    poly(c,[-.4,2.5,8.2,2.9,j1[0],j1[1],j2[0],j2[1]]);fs(c,'#1a2a2a',OUT,1);
    ss2_teeth(c,[1.6,3.4,7.2].map(x=>[x-.6,2.6,x,4.2,x+.6,2.7]),BONE,0);
    c.save();c.translate(-.2,2.6);c.rotate(jw);const jp=new Path2D();jp.moveTo(-.8,-.2);jp.quadraticCurveTo(3,4.2,8.2,2.4);jp.lineTo(8.2,.6);jp.quadraticCurveTo(4,1.6,.4,-.6);jp.closePath();
    ss2_P(c,jp,sk,1.05,()=>ss2_e(c,3,3.2,5,1.4,o.shd));ss2_teeth(c,[2.6,4.6,7].map(x=>[x-.55,1.2,x,-.4,x+.55,1.1]),BONE,0);c.restore();
    const dj=J(6.2,2.4);ss2_drops(c,dj[0],dj[1],5,t*.7,2,'rgba(150,200,210,.8)')}
  else{const mo=.8+m*2.4,mp=new Path2D();mp.moveTo(.4,3.1);mp.quadraticCurveTo(4.2,4.6,8.2,3.6);mp.quadraticCurveTo(5.8,4+mo*1.5,2.8,3.9+mo);mp.quadraticCurveTo(.9,3.8+mo*.6,.4,3.1);mp.closePath();
    ss2_P(c,mp,'#4a1424',.9,()=>{if(m>.3)ss2_e(c,4.4,4.2+mo,2.2,1.2,'#d2566a')});
    ss2_teeth(c,[[1.6,3.55,2.2,4.9,2.8,3.7],[5.2,4.05,5.75,5.2,6.3,3.95],[7.2,4,7.7,2.5,8.3,3.7]],'#fffbe6',.55);ss2_teeth(c,[[3.3,3.85,3.9,5.3,4.5,4]],'#ffd23a',.55)}}
/* the near arm: shoulder S, elbow E, hand H and the blade's angle, for the strike k (carry pose from the run) */
function ss2_carm(k,a,run,D){const S=[1.5,-10.4];let ia=1.18-Math.cos(a)*.34*run,ib=-.12-Math.cos(a)*.22*run,kr0=-.72+Math.sin(a*2)*.08*run;if(D){ia=.7+Math.sin(a)*.1;ib=.35;kr0=-.2}
  const K=ss2_kf(k,[[0,ia,ib,kr0],[.3,-2.3,-2.95,-3.95],[.5,.15,.3,.62],[.7,1.25,1.85,2.15],[1,ia,ib,kr0]]);
  const E=[S[0]+Math.cos(K[0])*5,S[1]+Math.sin(K[0])*5],H=[E[0]+Math.cos(K[1])*4.8,E[1]+Math.sin(K[1])*4.8];return{S,E,H,kr:K[2]}}
function ss2_corsair(c,a,k,t,P,D){
  const sk=D?ROT:'#84c043',skF=D?ROT2:'#6a9a36',shd=D?'rgba(30,40,20,.38)':'rgba(40,70,15,.33)',hi=D?'rgba(220,235,200,.42)':'rgba(225,255,170,.45)';
  const cl=D?'#5a5a50':'#b08a5a',clF=D?'#44443e':'#8a6a44',clS='rgba(50,25,5,.3)',str=D?'#5c6260':'#3a5a8c',crm=D?'#76776a':'#efe6cc',red=D?'#5e2626':'#c8443a',red2=D?'#3e1a1c':'#8e2a24';
  const run=a?1:0,s=swing(k),A=ss2_kf(k,[[0,0,0],[.3,1,0],[.5,0,1],[.72,0,.3],[1,0,0]]),wind=A[0],hit=A[1];
  const bob=D?Math.max(0,Math.sin(a))*1.6:Math.abs(Math.sin(a))*1.8*run,br=Math.sin(t*3.4);
  const lean=(D?.26+Math.sin(a)*.07:.12+.12*run+Math.sin(a*2)*.03)-wind*.28+hit*.28,hy=-13.4-bob+(D?.8:0)+Math.max(0,hit)*.8;
  const LG={S:run?6.6:2.6,lift:run?5.2:2,sk,shd,cl,clS,seam:'rgba(60,30,10,.5)',D};
  /* the far leg (darker), dragging on the dead */
  ss2_cleg(c,-1.2,hy,run?a+Math.PI:Math.PI*1.5+.4,Object.assign({},LG,{sk:skF,cl:clF,far:1,drag:D}));
  c.save();c.translate(0,hy);c.rotate(lean);
  /* the scabbard hanging from the far hip, swinging with the run */
  {const g=2.12+Math.sin(a*2)*.08*run+Math.sin(t*2)*.02;c.save();c.translate(-2.2,.6);c.rotate(g);
    const sp=new Path2D();sp.moveTo(0,-1.3);sp.quadraticCurveTo(6,-1.6,11,-.3);sp.lineTo(11.4,1.1);sp.quadraticCurveTo(6,1.8,0,1.3);sp.closePath();
    ss2_P(c,sp,D?RAG:'#4e3020',1,()=>{ss2_e(c,7,1.4,8,.8,'rgba(30,10,0,.35)');if(ss2_hi&&!D){c.beginPath();c.moveTo(1,-.6);c.lineTo(12,-.4);ss2_s(c,'rgba(255,220,170,.3)',.5)}});
    if(!D){rr(c,9.4,-1.4,2.6,2.8,.9);fs(c,'#e2b84d',OUT,.8);rr(c,-.6,-1.6,1.8,3.2,.5);fs(c,'#e2b84d',OUT,.8)}else{c.beginPath();c.moveTo(9,-.6);c.lineTo(10.6,1);ss2_s(c,RAG2,.8)}c.restore()}
  /* the far arm, ending in the hook; it swings against the legs and pulls back for balance in the slash */
  {let a1,a2;if(D){a1=1.2+Math.sin(a-.8)*.3+s*.4;a2=a1-.2}else{a1=1.5+Math.cos(a)*.62*run+wind*.4-hit*1.1;a2=a1-1.05+hit*.4}
    const sx=-1.6,sy=-10.6,ex=sx+Math.cos(a1)*5,ey=sy+Math.sin(a1)*5,hx=ex+Math.cos(a2)*4.4,hy2=ey+Math.sin(a2)*4.4;
    ss2_seg(c,sx,sy,1.45,ex,ey,1.2,skF,shd,null,1.1);ss2_seg(c,ex,ey,1.2,hx,hy2,1.05,skF,shd,null,1.1);c.save();c.translate(hx,hy2);c.rotate(a2);ss2_hook(c,D);c.restore()}
  /* the sash's tails behind */
  {const fl=Math.sin(t*(run?15:5)+a)*(run?1.2:.4);for(let i=0;i<2;i++){const L=run?6.2+i*1.3:4.6+i,yy=.2+i*1.1,dr=run?2.6+i:5.2+i;const p=new Path2D();p.moveTo(-3.8,yy-1.1);p.quadraticCurveTo(-6.2,yy-.2+fl,-3.6-L,yy+dr-1.2+fl*1.4);
    p.lineTo(-3.6-L+(D?.6:-.2),yy+dr+1.4+fl*1.2);if(D){p.lineTo(-3.6-L+1.6,yy+dr+.2+fl)}p.lineTo(-3.6-L+2.4,yy+dr+1.8+fl);p.quadraticCurveTo(-5.4,yy+1.6+fl*.5,-3.6,yy+1);p.closePath();ss2_P(c,p,i?red2:red,.95)}}
  c.restore();
  /* the seat of the breeches, then the near leg */
  c.save();c.translate(0,hy);c.rotate(lean);ss2_e(c,-.4,.6,4,2.8,cl,1.1);c.restore();
  ss2_cleg(c,1.4,hy,run?a:Math.PI*1.5-.4,LG);
  c.save();c.translate(0,hy);c.rotate(lean);
  /* the neck */
  ss2_seg(c,1.6,-11,2.1,3.2,-14.6,1.9,skF,null,null,1.1);
  /* torso: a striped sea-worn shirt, lean and wiry, breathing */
  c.save();c.scale(1+br*.012,1+br*.02);
  const tp=new Path2D();tp.moveTo(-3.7,1.4);tp.quadraticCurveTo(-5.6,-5,-3.9,-10.4);tp.quadraticCurveTo(-1.6,-13.4,2,-12.9);tp.quadraticCurveTo(5.7,-11.3,5.2,-6.4);tp.quadraticCurveTo(5,-1.8,4,1.5);
  if(D){tp.lineTo(2.8,3.4);tp.lineTo(1.8,1.8);tp.lineTo(.6,3.8);tp.lineTo(-.6,2);tp.lineTo(-1.8,3.6);tp.lineTo(-2.8,1.8)}else{tp.lineTo(3,3);tp.lineTo(1.6,2.1);tp.lineTo(.2,3.2);tp.lineTo(-1.2,2.2);tp.lineTo(-2.6,3)}tp.closePath();
  ss2_P(c,tp,crm,1.35,()=>{c.beginPath();for(let y=-11.6;y<4;y+=2.5){c.moveTo(-6,y-.5);c.quadraticCurveTo(0,y+1.1,6,y-.9)}ss2_s(c,str,1.15);
    ss2_e(c,-5.4,-4,3.8,9.6,D?'rgba(20,30,30,.4)':'rgba(30,30,70,.3)');ss2_e(c,3.6,-8.6,1.6,2.4,'rgba(255,255,255,.3)');
    if(D){/* a hole in the side: dark, wet, ribs across it, a starfish stuck on */ss2_e(c,1.4,-5.4,3,3.4,GORE);ss2_e(c,1.1,-5.7,2.3,2.6,'#2a0508');
      c.beginPath();for(const y of[-7.2,-5.5,-3.8]){c.moveTo(-1.2,y-.3);c.quadraticCurveTo(1.6,y+.9,4.2,y-.2)}ss2_s(c,OUT,1.8);ss2_s(c,BONE,.9);
      ss2_e(c,-3.4,-3,1,1.1,'#2a1e1c');c.beginPath();for(let i=0;i<10;i++){const g=-Math.PI/2+i*Math.PI/5+.3,r=i%2?.8:2.1;c.lineTo(-2.4+Math.cos(g)*r,-9+Math.sin(g)*r)}c.closePath();ss2_f(c,'#b0603e');ss2_s(c,OUT,.6)}
    else if(ss2_hi){rr(c,-4.4,-7.6,2.8,2.8,.4);fs(c,'#c9a46a',null);c.strokeStyle=ss2_c('#4e3420');c.lineWidth=.45;c.setLineDash([.7,.6]);c.strokeRect(-4.4,-7.6,2.8,2.8);c.setLineDash([])}});
  /* the open neck of the shirt with a lace */
  {const vp=new Path2D();vp.moveTo(.6,-12.8);vp.lineTo(4.4,-11.8);vp.lineTo(3,-8.6);vp.closePath();ss2_P(c,vp,sk,.9,()=>ss2_e(c,1.6,-10.6,1.4,2.6,shd));
    if(ss2_hi&&!D){c.beginPath();c.moveTo(2.2,-11.6);c.lineTo(3.8,-10.6);c.moveTo(3.8,-11.4);c.lineTo(2.4,-10);ss2_s(c,'#5b3a22',.5)}}
  c.restore();
  /* the sash: a red band knotted at the back */
  {const p=new Path2D();p.moveTo(-4.2,-1.8);p.quadraticCurveTo(.6,-.6,5.2,-2.2);p.lineTo(4.7,1.4);p.quadraticCurveTo(.4,2.6,-3.9,1.4);p.closePath();
    ss2_P(c,p,red,1.15,()=>{ss2_e(c,-3,.4,3,3,'rgba(60,0,0,.3)');c.beginPath();c.moveTo(-3,-.4);c.quadraticCurveTo(1,.6,4.8,-.6);ss2_s(c,D?'rgba(0,0,0,.25)':'rgba(120,20,20,.6)',.6);ss2_e(c,1,-1.4,2.6,.5,'rgba(255,200,180,.35)')});
    ss2_e(c,-4.2,-.2,1.5,1.7,red2,.9)}
  if(D){/* seaweed draped over the shoulder, and barnacles */ss2_weed(c,[[-1.6,-12.6],[-4.6,-11.2],[-5.4,-6],[-4.4,-1.6]],t+.6,1.1);ss2_barn(c,[[-.6,-12.6,.9],[1,-12.9,.7]],true)}
  /* the head, nodding with the stride */
  const nod=Math.sin(a*2+.5)*.05*run+Math.sin(t*2)*.025-wind*.14+hit*.12,hx0=3.6,hy0=-17.2;
  const AR=ss2_carm(k,a,run,D),behind=k>.12&&k<.44;
  const arm=()=>{const S=AR.S,E=AR.E,H=AR.H,kr=AR.kr;
    c.save();c.translate(H[0],H[1]);c.rotate(kr);ss2_cutlass(c,D);c.restore();
    ss2_seg(c,S[0],S[1],1.5,E[0],E[1],1.25,sk,shd,hi,1.1);ss2_seg(c,E[0],E[1],1.25,H[0],H[1],1.1,sk,shd,null,1.1);
    /* the sleeve's striped cap over the shoulder */
    {const g=Math.atan2(E[1]-S[1],E[0]-S[0]);c.save();c.translate(S[0],S[1]);c.rotate(g);const p=new Path2D();p.moveTo(-2,-2.5);p.quadraticCurveTo(1.8,-3.3,3.5,-1.9);p.quadraticCurveTo(4.3,0,3.4,2);p.quadraticCurveTo(.8,3,-2,2.4);p.closePath();
      ss2_P(c,p,crm,1,()=>{c.beginPath();c.moveTo(.6,-3);c.lineTo(.4,3);c.moveTo(2.6,-3);c.lineTo(2.4,3);ss2_s(c,str,1)});c.restore()}
    ss2_e(c,H[0],H[1],1.55,1.4,sk,.95);if(ss2_hi&&!D)ss2_e(c,H[0]-.5,H[1]-.5,.55,.45,'rgba(255,255,255,.3)')};
  /* the slash's smear: the blade's path through the strike, fading */
  if(k>.36&&k<.6){const fade=k>.5?1-(k-.5)/.1:1,o=[],n=[];
    const k0=Math.max(.33,k-.13);for(let j=0;j<16;j++){const kk=k0+(k-k0)*(j/15),B=ss2_carm(kk,a,run,D),cs=Math.cos(B.kr),sn=Math.sin(B.kr),w=3+7*Math.min(1,j/8);o.push([B.H[0]+cs*17.5,B.H[1]+sn*17.5]);n.push([B.H[0]+cs*(17.5-w*.98),B.H[1]+sn*(17.5-w*.98)])}
    const O=o,N=n.slice().reverse();if(O.length>2){c.beginPath();ss2_smooth(c,O,true);ss2_smooth(c,N,false);c.closePath();
    ss2_f(c,D?`rgba(205,255,220,${.2*fade})`:`rgba(255,255,240,${.45*fade})`);c.beginPath();ss2_smooth(c,O,true);ss2_s(c,D?`rgba(220,255,230,${.55*fade})`:`rgba(255,255,255,${.85*fade})`,1.2)}}
  if(behind)arm();
  c.save();c.translate(hx0,hy0);c.rotate(D?.05+Math.sin(a+.6)*.08+Math.sin(t*1.3)*.05:nod);
  const tw=Math.pow(Math.max(0,Math.sin(t*.9)),40)*.45,lag=Math.sin(a*2-.9)*.12*run;
  ss2_chead(c,t,{sk,shd,hi,inner:D?'#5a2a2c':'#d98c7a',eb:D?-.1+lag*.6:.16+lag+tw+run*.08,ef:D?.3:.42+lag*.6+tw*.6,m:D?0:.3+hit*.7+Math.abs(Math.sin(a))*.15*run,D,jaw:.26+Math.sin(t*3.1)*.08+s*.45,run});
  if(D){/* seaweed draped over the bandana, hanging down the back of the head */ss2_weed(c,[[-1.4,-8.2],[-5.6,-7.2],[-7.8,-2],[-8.4,3.6]],t,1.2);ss2_weed(c,[[-3.8,-7.6],[-8.4,-5.2],[-10.6,.6]],t+1.3,1);ss2_barn(c,[[3.4,-6.8,.85]],true)}
  c.restore();
  if(!behind)arm();
  c.restore();
  /* water still running off the drowned one */
  if(D){ss2_drops(c,-3.4,-12,11,t,3,'rgba(150,200,210,.75)',.2);ss2_drops(c,4.6,-13,12,t*1.2,2,'rgba(150,200,210,.75)',.6)}}
function CORSAIR_ART(c,a,k,t,P,D){c.save();ss2_lod(c);try{ss2_corsair(c,a||0,clamp(k||0,0,1),t||0,P||{},!!D)}finally{c.restore()}}

/* ================= the Harpooner (and the Drowned harpooner) ================= */
/* the throw keys: [k, hand x, hand y, harpoon angle, lean, far hand x, far hand y, head tilt] in the body frame (pelvis at 0,-15, before
   the lean); drawn back by .4, released at .6 (the hand empty after) */
const ss2_HK=[[0,12.6,-25,-.62,0,0,0,0],[.4,-6.4,-41,-.6,-.15,17,-33,-.1],[.6,19,-39,-.18,.16,3,-23,.08],[.8,18,-21,.42,.2,-5,-25,.06],[1,12.6,-25,-.62,0,0,0,0]];
/* the harpoon in the hand at (0,0) along +x (rusted on the dead) */
function ss2_harpoonItem(c,D){const wd=D?'#7a6a52':'#b07c44',ir=D?'#8a7f74':'#d2d8e2',ir2=D?'#5a524c':'#6b7486';
  line(c,-13,0,14.6,0,OUT,3.3);line(c,-13,0,14.6,0,wd,1.7);if(ss2_hi)line(c,-12,-.45,13,-.45,D?'rgba(200,190,160,.3)':'rgba(255,225,180,.55)',.55);
  c.beginPath();c.arc(-13.6,0,1.3,0,TAU);ss2_s(c,OUT,1.8);ss2_s(c,ir2,.8);
  if(ss2_hi&&!D){c.beginPath();for(const x of[11.4,12.4,13.4]){c.moveTo(x-.4,-1.3);c.lineTo(x+.4,1.3)}ss2_s(c,OUT,1.3);ss2_s(c,'#d8b878',.6)}
  rr(c,14.2,-1.25,3.4,2.5,.7);fs(c,ir2,OUT,.9);
  const p=new Path2D();p.moveTo(17.2,-.9);p.lineTo(19.4,-1.3);p.lineTo(18,-4.3);p.lineTo(21.6,-1.4);p.lineTo(25,0);p.lineTo(21.6,1.4);if(D){p.lineTo(19.8,2.2);p.lineTo(19.6,1.3)}else{p.lineTo(18,4.3);p.lineTo(19.4,1.3)}p.lineTo(17.2,.9);p.closePath();
  ss2_P(c,p,ir,1,()=>{ss2_e(c,21,1.6,5,1.4,D?'rgba(120,50,20,.6)':'rgba(60,70,100,.35)');if(D)ss2_e(c,20.4,-.6,1,.7,'rgba(150,70,25,.85)');else{c.beginPath();c.moveTo(18.4,-.4);c.lineTo(24,-.1);ss2_s(c,'rgba(255,255,255,.8)',.5)}})}
/* a spare harpoon's head for the quiver: origin at the shaft's end, along +x */
function ss2_harpoonHead(c,D){const ir=D?'#8a7f74':'#d2d8e2',ir2=D?'#5a524c':'#6b7486';rr(c,-.6,-1.1,2.8,2.2,.6);fs(c,ir2,OUT,.8);
  const p=new Path2D();p.moveTo(2,-.8);p.lineTo(3.8,-1.1);p.lineTo(2.6,-3.4);p.lineTo(5.6,-1.2);p.lineTo(8.4,0);p.lineTo(5.6,1.2);p.lineTo(2.6,3.4);p.lineTo(3.8,1.1);p.lineTo(2,.8);p.closePath();
  ss2_P(c,p,ir,.9,()=>ss2_e(c,5,1.4,4,1.1,D?'rgba(120,50,20,.6)':'rgba(60,70,100,.35)'))}
/* a broad sea-orc head: origin the skull's middle, facing right */
function ss2_ohead(c,t,a,o){const D=o.D,sk=o.sk,skD=o.skD,sh=o.sh,yel=o.yel,yelD=o.yelD,yelL=o.yelL,bs=Math.sin(a*2-.6)*o.walk*.8+Math.sin(t*1.8)*.3;
  /* the ear, poking out under the brim, drooping, two gold rings (torn on the dead) */
  {c.beginPath();if(D){c.moveTo(-3.2,-.8);c.lineTo(-8.4,1.6);c.lineTo(-7.2,2.6);c.lineTo(-8.2,3.8);c.lineTo(-3.6,2.8)}else{c.moveTo(-3.2,-1);c.quadraticCurveTo(-7,0,-10.6,3.4);c.quadraticCurveTo(-6.6,3.4,-3.6,3)}c.closePath();ss2_f(c,skD);ss2_s(c,OUT,1.1);
    if(!D){for(const q of[[-6.2,3.1],[-8,3.7]]){c.beginPath();c.arc(q[0],q[1]+.6,1,0,TAU);ss2_s(c,OUT,1.5);ss2_s(c,'#ffd23a',.7)}}else ss2_e(c,-7,2.2,.8,.6,GORE)}
  /* the skull */
  c.beginPath();c.ellipse(0,-.8,6.8,6.2,0,0,TAU);ss2_f(c,sk);c.save();c.clip();ss2_e(c,2,1,4.6,4.4,sh);c.beginPath();c.arc(-.8,-1.4,4.8,Math.PI*1.05,Math.PI*1.5);ss2_s(c,D?'rgba(220,235,190,.35)':'rgba(230,255,200,.5)',1.3);
  if(D)ss2_e(c,-2,2.6,2.4,1.6,'rgba(30,60,70,.35)');c.restore();c.beginPath();c.ellipse(0,-.8,6.8,6.2,0,0,TAU);ss2_s(c,OUT,1.4);
  /* the jaw: a heavy underbite, two tusks (slack and dripping on the dead) */
  const jo=D?.9+(.5+.5*Math.sin(t*2.6))*.8:0;
  if(D){c.beginPath();c.moveTo(1,1.6);c.lineTo(8.8,1);c.lineTo(8.4,2.6+jo);c.lineTo(1.4,3+jo);c.closePath();ss2_f(c,'#1a2a2a')}
  c.beginPath();c.moveTo(-2,.4+jo*.5);c.quadraticCurveTo(-2.8,6.6+jo,2.4,6.6+jo);c.lineTo(6.6,6.1+jo);c.quadraticCurveTo(9.8,5.6+jo,9.3,1.4+jo);c.lineTo(5,-.2+jo*.6);c.closePath();ss2_f(c,sk);
  c.save();c.clip();ss2_Q(c,-.4,4.8+jo,4,6.2+jo,8,4+jo,sh,1.4);c.restore();ss2_s(c,OUT,1.3);
  c.beginPath();c.moveTo(1.2,2.5+jo);c.quadraticCurveTo(5,3.5+jo,9.1,1.9+jo);ss2_s(c,OUT,1);
  const tc=D?'#d8cfa0':'#f6efd6';poly(c,[2.2,2.9+jo,3.3,-2.4+jo*.4,4.6,2.8+jo]);fs(c,tc,OUT,.95);
  if(D){poly(c,[6.4,2.4+jo,7,.6+jo,8,1.2+jo,8.3,2.3+jo]);fs(c,tc,OUT,.85);ss2_drops(c,6.6,6.4+jo,6,t,2,'rgba(150,200,210,.8)')}else{poly(c,[6.4,2.4,7.8,-1.4,8.6,2.2]);fs(c,tc,OUT,.95)}
  /* the braid of the beard, swinging (strands of weed on the dead) */
  if(D){ss2_weed(c,[[1.6,5.4],[1.2+bs*.5,9],[-.2+bs,12.4]],t,.9)}
  else{c.save();c.translate(2.6,6.2);c.rotate(.12+bs*.08);const bc='#4a3e44';for(let i=0;i<3;i++)ss2_e(c,-.2*i,1.4+i*2.1,1.9-i*.25,1.35,bc,1);
    if(ss2_hi){c.beginPath();for(let i=0;i<3;i++){c.moveTo(-1.2-.2*i,1+i*2.1);c.quadraticCurveTo(-.2*i,1.9+i*2.1,1-.2*i,1+i*2.1)}ss2_s(c,'#6e6268',.5)}
    rr(c,-1.6,6.6,2.8,1.6,.6);fs(c,'#e2b84d',OUT,.8);c.beginPath();c.moveTo(-.6,8.2);c.lineTo(-1.2,10.2);c.moveTo(.2,8.2);c.lineTo(.4,10.4);ss2_s(c,OUT,1.4);ss2_s(c,bc,.7);c.restore()}
  /* the nose: broad, flat, ruddy from the wind (rotted to a hole) */
  ss2_e(c,7,-1.3,2.4,1.9,D?ROT2:o.nose,1);if(ss2_hi||D)ss2_e(c,8,-.8,.7,.5,D?'#1b0b0e':'#5a2a14');if(!D&&ss2_hi)ss2_e(c,6.4,-2,.8,.5,'rgba(255,230,200,.5)');
  /* the eye, squinting under a heavy brow, a scar across it */
  ss2_e(c,3.8,-3,2.3,1.8,D?'#1b0b0e':'rgba(40,60,20,.4)');
  if(D)zeye(c,4,-3,1.05);else{ss2_e(c,3.9,-2.9,1.6,1.1,'#fff4c8',.7);ss2_e(c,4.5,-2.9,.72,.8,'#1b1020');if(ss2_hi){c.beginPath();c.moveTo(2.4,-6.2);c.lineTo(5.2,.2);ss2_s(c,'rgba(70,40,30,.6)',.55)}}
  c.beginPath();c.moveTo(-1,-5.8);c.quadraticCurveTo(3.6,-7.6,8.8,-4.4);c.lineTo(8.2,-3.1);c.quadraticCurveTo(3.6,-4.6,-.6,-3.8);c.closePath();ss2_f(c,skD);ss2_s(c,OUT,1.1);
  /* the chin strap */
  ss2_Q(c,-3,-5.4,-3.4,2.6,-.4,6.4,OUT,1.5);ss2_Q(c,-3,-5.4,-3.4,2.6,-.4,6.4,D?'#3a3026':'#5b3a22',.7);
  c.save();c.translate(-.6,-2.4);c.rotate(-.08);
  /* the sou'wester: a short brim in front, a long one sloping down the back (torn, with weed, on the dead) */
  const bp=new Path2D();bp.moveTo(10.6,-6.8);bp.quadraticCurveTo(4,-4.2,-3.8,-4.2);bp.quadraticCurveTo(-9.6,-3.4,-13,2.6);if(D){bp.lineTo(-12.2,1.4);bp.lineTo(-11.2,3.2)}bp.lineTo(-10.2,3.2);bp.quadraticCurveTo(-7.4,-1.4,-3.4,-1.8);bp.quadraticCurveTo(4,-2.2,9.6,-4.6);bp.closePath();
  ss2_P(c,bp,yelD,1.2,()=>ss2_e(c,-6,-1,6,1.2,'rgba(255,255,255,.25)'));
  const cp=new Path2D();cp.moveTo(-7.2,-3.6);cp.quadraticCurveTo(-8,-10.6,-1.2,-11.4);cp.quadraticCurveTo(5.8,-11.8,7.4,-5.2);cp.quadraticCurveTo(0,-3.4,-7.2,-3.6);cp.closePath();
  ss2_P(c,cp,yel,1.3,()=>{ss2_e(c,4,-6,4.4,6,'rgba(90,50,0,.25)');c.beginPath();c.moveTo(-1.2,-11.2);c.quadraticCurveTo(-3.4,-8,-3.6,-3.8);c.moveTo(2.6,-11);c.quadraticCurveTo(3.2,-8,2.6,-4);ss2_s(c,'rgba(110,70,10,.5)',.6);
    c.beginPath();c.moveTo(-5.6,-6);c.quadraticCurveTo(-4.8,-9.8,-1,-10.4);ss2_s(c,yelL,1.2);if(D){ss2_e(c,1,-8,1.4,1,'#2a2018');ss2_e(c,-3.4,-6,1,.8,'rgba(60,50,20,.6)')}});
  if(D){ss2_weed(c,[[-3,-4.4],[-7.4,-2.4],[-9.6,2.6],[-9.4,7]],t+.4,.8);ss2_barn(c,[[4.4,-8.6,.9],[2.6,-10.6,.7]],true);ss2_drops(c,-12,3.4,9,t*.8,2,'rgba(150,200,210,.8)')}
  else ss2_drops(c,10.2,-5.6,7,t*.6,1,'rgba(200,230,245,.85)',.4);
  c.restore()}
/* the harpooner's sea boot at the ankle (x,y): a tall black boot, a broad sole */
function ss2_boot(c,x,y,ang,D,far){c.save();c.translate(x,y);c.rotate(ang);const p=new Path2D();p.moveTo(-3.4,-2);p.lineTo(2.6,-2.6);p.quadraticCurveTo(7.4,-2,7.6,1.4);p.lineTo(7.6,2.8);p.lineTo(-3.8,2.8);p.quadraticCurveTo(-4.8,.4,-3.4,-2);p.closePath();
  const col=D?(far?'#2a2628':'#3a3436'):(far?'#24212a':'#34303c');ss2_P(c,p,col,1.2,()=>{c.fillStyle=ss2_c(D?'#5a4e44':'#5a4a3a');c.fillRect(-5,1.6,14,2);ss2_e(c,3,-1.2,3,.7,'rgba(255,255,255,.2)')});
  if(D)ss2_e(c,6.6,1.2,.7,.6,BONE,.5);c.restore()}
function ss2_harpooner(c,a,k,t,P,D){
  const walk=a?1:0,s=Math.sin(a),br=Math.sin(t*2.1);
  const sk=D?ROT:'#93ab7c',skD=D?ROT2:'#6e875c',sh=D?'rgba(20,40,30,.28)':'rgba(30,60,20,.26)';
  const yel=D?'#8a7f4c':'#e3ae2c',yelD=D?'#6a603a':'#c28a1c',yelL=D?'rgba(220,210,160,.35)':'rgba(255,240,170,.75)',ysh=D?'rgba(30,25,10,.35)':'rgba(120,70,0,.3)';
  const knit=D?'#3a3e44':'#34466a',knitL=D?'#4c5058':'#4a5f8a',trou=D?'#3a3a3e':'#3f4d66',trouF=D?'#2c2c30':'#2f3a4e',rope=D?'#7a6e58':'#c9a46a',ropeD=D?'#4e4636':'#8a6a3a';
  const Q=ss2_kf(k,ss2_HK),held=!(k>=.6),wb=k<.15?1-k/.15:k>.85?(k-.85)/.15:0;
  const up=Math.abs(s)*2.2*walk,lean=Q[3]+(D?.07+Math.sin(a*.5)*.03:0),rot=s*.04*walk+lean,bx=s*.6*walk,cr=Math.cos(rot),sr=Math.sin(rot);
  const Wp=(x,y)=>[bx+x*cr-(y+15)*sr,-up-15+x*sr+(y+15)*cr];
  const fl=Math.sin(a*2-.8)*1.4*walk+Math.sin(t*1.6)*.3;
  /* the back of the coat's skirt, behind the legs */
  {const p0=Wp(-12.6,-15),p1=Wp(2,-15);c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.lineTo(p1[0]-1+fl*.4,-5.2);c.lineTo(p0[0]-2.6+fl,-6.4);c.closePath();ss2_f(c,yelD);ss2_s(c,OUT,1.3)}
  /* the legs: short and thick, stamping; the far one first and darker */
  for(const i of[-1,1]){const ph=a+(i>0?0:Math.PI),fx=(i>0?4.6:-3.4)+Math.cos(ph)*3.8*walk,lift=Math.max(0,-Math.sin(ph))*(D&&i<0?1.6:3.2)*walk;
    const hp=Wp(i*4.6,-14.4),q=ss2_ik(hp[0],hp[1],fx,-lift-3,7.6,7.4,1),kx=q[0],ky=q[1],ax=q[2],ay=q[3];
    ss2_seg(c,hp[0],hp[1],4.4,kx,ky,3.6,i>0?trou:trouF,'rgba(0,0,20,.25)',null,1.3);
    const bt=D?(i>0?'#3a3436':'#2a2628'):(i>0?'#34303c':'#24212a');
    ss2_seg(c,lerp(kx,ax,.2),lerp(ky,ay,.2),3.6,ax,ay,3.1,bt,'rgba(0,0,0,.25)',i>0?'rgba(255,255,255,.22)':null,1.3);
    ss2_boot(c,ax,ay,lift*.07,D,i<0);
    /* the folded-down top of the boot */
    {const g=Math.atan2(ay-ky,ax-kx),nx=-Math.sin(g),ny=Math.cos(g),cx=lerp(kx,ax,.22),cy=lerp(ky,ay,.22);c.beginPath();c.moveTo(cx+nx*4.4,cy+ny*4.4);c.lineTo(cx-nx*4.4,cy-ny*4.4);c.lineTo(cx-nx*4+Math.cos(g)*2.6,cy-ny*4+Math.sin(g)*2.6);c.lineTo(cx+nx*4+Math.cos(g)*2.6,cy+ny*4+Math.sin(g)*2.6);c.closePath();
      ss2_f(c,D?'#4a4240':(i>0?'#4a4552':'#3a3642'));ss2_s(c,OUT,1.1)}
    if(D&&i>0)ss2_barn(c,[[lerp(kx,ax,.55)+2.6,lerp(ky,ay,.55),.9]],true)}
  /* ----- the body: pivots on the pelvis ----- */
  c.save();c.translate(bx,-up);c.translate(0,-15);c.rotate(rot);c.translate(0,15);
  /* the quiver of harpoons on the back: their heads stand above the shoulder */
  {c.save();c.translate(-12.4,-17);c.rotate(-.2+Math.sin(a*2)*.02*walk);
    for(const j of(D?[[-1.6,-.06,29],[1.4,.16,27]]:[[-1.8,-.08,32],[0,.04,33.6],[1.8,.15,31]])){c.save();c.translate(j[0],-24);c.rotate(j[1]+Math.sin(t*1.7+j[0])*.01);line(c,0,0,0,-(j[2]-24),OUT,2.8);line(c,0,0,0,-(j[2]-24),D?'#7a6a52':'#b07c44',1.3);
      c.translate(0,-(j[2]-24));c.rotate(-Math.PI/2);ss2_harpoonHead(c,D);c.restore()}
    const qp=new Path2D();qp.moveTo(-3.6,-25);qp.lineTo(3.6,-25);qp.lineTo(3,0);qp.quadraticCurveTo(0,1.6,-3,0);qp.closePath();
    ss2_P(c,qp,D?RAG:'#7a5030',1.2,()=>{c.fillStyle=ss2_c('rgba(40,15,0,.32)');c.fillRect(.8,-27,4,30);c.fillStyle=ss2_c('rgba(255,230,190,.22)');c.fillRect(-3,-24,1.2,23);
      if(!D){c.beginPath();for(const y of[-19,-7]){c.moveTo(-4,y);c.lineTo(4,y+.4)}ss2_s(c,OUT,2.2);ss2_s(c,'#4a2e1a',1.1)}else ss2_e(c,0,-12,1.6,2.2,'#1e1416')});
    rr(c,-4.2,-26.4,8.4,2.6,1);fs(c,D?RAG2:'#4a2e1a',OUT,1);c.restore()}
  /* the far arm: swinging with the walk, then pointing at the mark for the throw */
  {const FS=[-8.6,-34.4],ua=1.72+s*.3*walk,fa=ua-.36,E0=[FS[0]+Math.cos(ua)*8,FS[1]+Math.sin(ua)*8],H0=[E0[0]+Math.cos(fa)*7.6,E0[1]+Math.sin(fa)*7.6];
    const FH=[lerp(Q[4],H0[0],wb),lerp(Q[5],H0[1],wb)],j=ss2_ik(FS[0],FS[1],FH[0],FH[1],8,7.8,-1);
    ss2_seg(c,FS[0],FS[1],4.2,j[0],j[1],3.7,yelD,ysh,null,1.4);ss2_seg(c,j[0],j[1],3.7,j[2],j[3],3.4,yelD,ysh,null,1.4);
    const g=Math.atan2(j[3]-j[1],j[2]-j[0]);ss2_seg(c,j[2]-Math.cos(g)*2.6,j[3]-Math.sin(g)*2.6,3.8,j[2]-Math.cos(g)*.6,j[3]-Math.sin(g)*.6,3.8,D?'#5e5434':'#b8861f',null,null,1.1);
    ss2_e(c,j[2]+Math.cos(g)*1.4,j[3]+Math.sin(g)*1.4,3.2,3,skD,1.2)}
  /* the coat: a long oilskin, belted, open over a knitted jumper and a belly */
  const coat=new Path2D();coat.moveTo(-12.4,-6);coat.quadraticCurveTo(-14.4,-12,-13.6,-20);coat.quadraticCurveTo(-16.4,-28,-12.6,-35);coat.quadraticCurveTo(-7.4,-41,1,-40.2);coat.quadraticCurveTo(9,-39.2,12.6,-33.2);
  coat.quadraticCurveTo(16.6+br*.2,-26,15.8+br*.3,-19);coat.quadraticCurveTo(15.2,-14,13.6,-11);coat.lineTo(14.8+fl*.6,-5.6);if(D){coat.lineTo(12,-6.8);coat.lineTo(9.6,-4.6);coat.lineTo(6.6,-6.2);coat.lineTo(3,-4.6);coat.lineTo(-.6,-6)}coat.quadraticCurveTo(1,-4.2,-12.4,-6);coat.closePath();
  ss2_P(c,coat,yel,1.8,()=>{ss2_e(c,-15,-20,8,22,ysh);ss2_e(c,-4,-37,8,3,yelL);c.beginPath();c.moveTo(-15,-7.2);c.quadraticCurveTo(1,-5.2,17,-7.2);ss2_s(c,yelD,2.4);ss2_e(c,2,-4,14,3.4,'rgba(90,50,0,.18)');
    c.beginPath();c.moveTo(-12.4,-35);c.quadraticCurveTo(-8,-31,-6.4,-36.6);ss2_s(c,'rgba(120,70,0,.45)',.8);
    c.beginPath();c.moveTo(-10,-30);c.quadraticCurveTo(-8,-26,-10.4,-22);c.moveTo(-6,-12);c.quadraticCurveTo(-4.6,-9,-6.4,-6.6);c.moveTo(4,-12.6);c.quadraticCurveTo(5.4,-9,4.4,-6);ss2_s(c,ysh,.9);
    if(ss2_hi&&!D){c.beginPath();c.moveTo(-11,-33);c.quadraticCurveTo(-12.6,-28,-11.6,-24);c.moveTo(-3,-13);c.quadraticCurveTo(-2,-10,-3.4,-7.4);ss2_s(c,'rgba(255,255,255,.45)',.8)}
    if(D){/* a tear in the side: the ribs show */ss2_e(c,-6,-26,3.6,4.2,'#2a0508');c.beginPath();for(const y of[-28.4,-26,-23.6]){c.moveTo(-9,y-.4);c.quadraticCurveTo(-6,y+.9,-3,y-.3)}ss2_s(c,OUT,1.8);ss2_s(c,BONE,.9);
      ss2_e(c,4,-10,1.4,1.1,'#2a2018');ss2_barn(c,[[-9,-36.6,1],[-6.8,-37.8,.8],[-10.8,-34.4,.7]],true)}});
  /* the jumper and the belly in the open front of the coat */
  {const jp=new Path2D();jp.moveTo(4.4,-38.6);jp.quadraticCurveTo(11.4,-36.4,13.2,-31);jp.quadraticCurveTo(16.4+br*.2,-25,15.6+br*.3,-19.4);jp.lineTo(10.4,-19);jp.quadraticCurveTo(11.2,-28,4.4,-38.6);jp.closePath();
    ss2_P(c,jp,knit,1.2,()=>{ss2_e(c,13,-29,3,6,knitL);c.beginPath();for(let i=0;i<4;i++){const x=9.4+i*1.6;c.moveTo(x-2.4+i*.4,-34+i*1.4);c.quadraticCurveTo(x+1.2,-27,x+.4,-19)}ss2_s(c,'rgba(0,0,20,.35)',.7);
      ss2_e(c,16,-21,4,3,'rgba(0,0,20,.3)')});
    /* the coat's front edge with wooden toggles */
    c.beginPath();c.moveTo(4.4,-38.6);c.quadraticCurveTo(11.2,-28,10.4,-19);ss2_s(c,OUT,2.6);ss2_s(c,yelD,1.2);
    if(!D)for(const q of[[8.2,-32.6],[10,-26.6]]){c.save();c.translate(q[0],q[1]);c.rotate(.3);rr(c,-1.6,-.6,3.2,1.2,.5);fs(c,'#8a5a2e',OUT,.7);c.restore()}}
  /* the belt and its iron buckle; a gutting knife in it */
  {const bp=new Path2D();bp.moveTo(-13.6,-20.6);bp.quadraticCurveTo(1,-17.6,16,-21.4);bp.lineTo(15.4,-16.6);bp.quadraticCurveTo(1,-13,-13,-15.4);bp.closePath();
    ss2_P(c,bp,D?'#3a3026':'#4a3020',1.4,()=>{c.beginPath();c.moveTo(-13.4,-19.4);c.quadraticCurveTo(1,-16.4,15.8,-20.2);ss2_s(c,'rgba(255,255,255,.14)',.9)});
    rr(c,8.6,-21.2,5.6,5.6,1.2);fs(c,D?'#5a524c':'#8d97a8',OUT,1.1);rr(c,9.8,-20,3.2,3.2,.6);ss2_f(c,D?'#3a3036':'#4a3020');if(!D)line(c,9.4,-20.6,13.4,-20.6,'rgba(255,255,255,.55)',.7)}
  /* the front panel of the skirt, over the near thigh, swinging */
  {const p=new Path2D();p.moveTo(2,-15.4);p.lineTo(14,-16.6);p.quadraticCurveTo(15,-12,14.8+fl*.6,-5.6);if(D){p.lineTo(12.4+fl*.5,-7);p.lineTo(10.6+fl*.5,-4.8)}p.quadraticCurveTo(8,-4.4,2.6+fl*.3,-5.2);p.closePath();
    ss2_P(c,p,yel,1.4,()=>{ss2_e(c,15,-10,4,7,ysh);c.beginPath();c.moveTo(6+fl*.2,-14.6);c.quadraticCurveTo(7+fl*.3,-10,6.4+fl*.4,-5.4);ss2_s(c,ysh,.9);if(ss2_hi&&!D){c.beginPath();c.moveTo(4,-14);c.quadraticCurveTo(4.6,-10,4+fl*.2,-6.4);ss2_s(c,'rgba(255,255,255,.4)',.8)}})}
  /* the turned-up collar behind the head */
  {const p=new Path2D();p.moveTo(-3,-37);p.quadraticCurveTo(-3.6,-45.2,2.4,-46.4);p.lineTo(7.4,-38.8);p.quadraticCurveTo(2,-36.4,-3,-37);p.closePath();ss2_P(c,p,yelD,1.2,()=>ss2_e(c,-1,-41,2,4,ysh))}
  /* the coil of rope over the near shoulder; its end runs to the harpoon's butt (and dangles when the harpoon has gone) */
  const AH=[Q[0],Q[1]],ang=Q[2];
  {const cx=1.4,cy=-28,cs=Math.sin(a*2-.4)*.04*walk;
    for(let i=2;i>=0;i--){c.beginPath();c.ellipse(cx+i*1.3,cy+i*.6,5.4,11.2,.32+cs,0,TAU);ss2_s(c,OUT,3.6);ss2_s(c,i?ropeD:rope,1.9)}
    if(ss2_hi){c.beginPath();for(let j=0;j<26;j++){const th=j/26*TAU,ca=Math.cos(.32+cs),sa=Math.sin(.32+cs),ex=Math.cos(th)*5.4,ey=Math.sin(th)*11.2,x=cx+ex*ca-ey*sa,y=cy+ex*sa+ey*ca;c.moveTo(x-.7,y-.5);c.lineTo(x+.5,y+.7)}ss2_s(c,ropeD,.5)}
    const ex0=cx-1.6,ey0=cy+10.8;
    if(held){const bx2=AH[0]-Math.cos(ang)*13.6,by2=AH[1]-Math.sin(ang)*13.6;ss2_QO(c,ex0,ey0,(ex0+bx2)/2,Math.max(ey0,by2)+5,bx2,by2,rope,1)}
    else{const sw=Math.sin(t*3+a)*1.4;ss2_QO(c,ex0,ey0,ex0+3+sw,ey0+4,ex0+1+sw*1.6,ey0+7.6,rope,1)}}
  /* the throw's whoosh round the release */
  if(k>.46&&k<.7){const w=clamp(1-Math.abs(k-.58)/.12,0,1);c.beginPath();c.moveTo(-8,-46);c.quadraticCurveTo(8,-56,24,-42);ss2_s(c,D?`rgba(210,255,220,${.35*w})`:`rgba(255,255,255,${.6*w})`,2.2)}
  /* the head: hunched forward between the shoulders */
  const head=()=>{c.save();c.translate(10.6,-42.4+Math.sin(a*2-.6)*.4*walk);c.rotate(Q[6]+lean*.4+Math.sin(a*2)*.03*walk);c.scale(1.16,1.16);
    ss2_ohead(c,t,a,{D,sk,skD,sh,yel,yelD,yelL,walk,nose:'#b39a74'});c.restore()};
  /* the near arm and the harpoon (behind the head while it is drawn back) */
  const NS=[6.4,-33.6],j=ss2_ik(NS[0],NS[1],AH[0],AH[1],8,7.8,-1),g=Math.atan2(j[3]-j[1],j[2]-j[0]),hx=j[2]+Math.cos(g)*1.4,hy=j[3]+Math.sin(g)*1.4;
  const harp=()=>{if(held){c.save();c.translate(AH[0],AH[1]);c.rotate(ang);ss2_harpoonItem(c,D);c.restore()}};
  const limb=()=>{ss2_seg(c,NS[0],NS[1],4.4,j[0],j[1],3.9,yel,ysh,yelL,1.4);ss2_seg(c,j[0],j[1],3.9,j[2],j[3],3.5,yel,ysh,null,1.4);
    ss2_seg(c,j[2]-Math.cos(g)*2.8,j[3]-Math.sin(g)*2.8,4,j[2]-Math.cos(g)*.6,j[3]-Math.sin(g)*.6,4,D?'#6a603a':'#d6a22a',null,null,1.2);
    if(D)ss2_e(c,lerp(NS[0],j[0],.5),lerp(NS[1],j[1],.5),1.6,1.2,'#2a2018')};
  const fist=()=>{ss2_e(c,hx,hy,3.3,3.1,sk,1.3);ss2_e(c,hx-.9,hy-1,1.1,.8,D?'rgba(220,235,190,.3)':'rgba(230,255,200,.45)');
    if(ss2_hi){c.save();c.translate(hx,hy);c.rotate(held?ang:g);c.beginPath();c.moveTo(-1.2,-2.8);c.lineTo(-1.2,2.8);c.moveTo(1.1,-3);c.lineTo(1.1,3);ss2_s(c,D?'#2b2130':'rgba(40,60,20,.6)',.7);c.restore()}};
  /* drawn back behind the head, the arm goes behind it but the harpoon passes on the near side */
  if(k>.12&&k<.5){limb();head();harp();fist()}else{head();harp();limb();fist()}
  c.restore();
  if(D){ss2_drops(c,Wp(-12,-6)[0],-6,6,t,2,'rgba(150,200,210,.75)',.3);ss2_drops(c,Wp(12,-6)[0],-5.6,5,t*1.1,2,'rgba(150,200,210,.75)',.7)}}
function HARPOON_ART(c,a,k,t,P,D){c.save();c.scale(.9,.9);ss2_lod(c);try{ss2_harpooner(c,a||0,clamp(k||0,0,1),t||0,P||{},!!D)}finally{c.restore()}}

/* ================= the Sea Serpent (the boss), and the drowned thing it becomes in the hollowed world ================= */
/* its colours: scales, shade, light, belly, belly shade, fin, fin rays, eye */
function ss2_scol(D){return D?{sc:'#5d716a',scD:'#3e4d4a',scL:'#86998f',bel:'#b8b49e',belD:'#8e8a76',fin:'#55665f',finM:'rgba(85,102,95,.9)',ray:BONE2,mouth:'#2a0a10',foam:'#e7c9c4',foamS:'rgba(160,60,60,',ring:'190,90,90',drop:'rgba(200,120,120,.8)',shadow:'rgba(40,0,6,.32)'}
  :{sc:'#2f8f86',scD:'#1f6460',scL:'#62c4ae',bel:'#eadfb2',belD:'#c4b484',fin:'#47b5a4',finM:'rgba(71,181,164,.92)',ray:'#1d5c63',mouth:'#5a1020',foam:'#f4fbff',foamS:'rgba(170,215,230,',ring:'235,248,255',drop:'rgba(225,245,255,.9)',shadow:'rgba(8,34,46,.34)'}}
/* foam where the body meets the water at x, half-width hw: a ring of white lumps (in front) and spray */
function ss2_foam(F,x,hw,t,ph,big){big=big||1;F.r.moveTo(x+hw+3*big,.8);F.r.ellipse(x,.8,hw+3*big,2.6*big,0,0,TAU);const n=Math.max(4,Math.round(hw/3));
  for(let i=0;i<=n;i++){const u=i/n,w=(1-Math.abs(u-.5)*.45)*big,fx=x-hw+u*hw*2,r=(2.7+1.2*Math.sin(t*5+i*2.3+ph))*w,r2=(2.1+Math.sin(t*5+i*2.3+ph))*w,fy=Math.sin(u*Math.PI)*1.6;
    F.a.moveTo(fx+r,fy+1.6);F.a.ellipse(fx,fy+1.6,r,r*.72,0,0,TAU);F.b.moveTo(fx+.6+r2,fy+.4);F.b.ellipse(fx+.6,fy+.4,r2,r2*.7,0,0,TAU)}
  for(let i=0;i<4;i++){const u=(((t*1.3+i*.27+ph)%1)+1)%1,sx=x+(i%2?1:-1)*(hw*.7+u*4),sy=-u*(7+i*2)*(1-u)*2.4*big,r=1.1*(1-u*.5);F.b.moveTo(sx+r,sy);F.b.ellipse(sx,sy,r,r,0,0,TAU)}}
/* the foam of every place, in three draws */
function ss2_foamDraw(c,F,S){c.strokeStyle=ss2_c(S.foamS+'.7)');c.lineWidth=1.4;c.stroke(F.r);c.fillStyle=ss2_c(S.foamS+'.9)');c.fill(F.a);c.fillStyle=ss2_c(S.foam);c.fill(F.b)}
/* a crest fin along the edge points E (outward normals O), heights H: a scalloped membrane, then the rays. torn on the dead */
function ss2_crest(c,E,O,H,S,D,t,ph){const n=E.length,T=[];for(let i=0;i<n;i++){const sw=Math.sin(t*2.6+i*.8+ph)*H[i]*.06;T.push([E[i][0]+O[i][0]*H[i]+sw,E[i][1]+O[i][1]*H[i]])}
  c.beginPath();c.moveTo(E[0][0],E[0][1]);for(let i=0;i<n;i++){if(i>0){const m=[(T[i-1][0]+T[i][0])/2,(T[i-1][1]+T[i][1])/2],b=[(E[i-1][0]+E[i][0])/2,(E[i-1][1]+E[i][1])/2],dip=D&&i%3===1?.75:.4;c.quadraticCurveTo(lerp(m[0],b[0],dip),lerp(m[1],b[1],dip),T[i][0],T[i][1])}else c.lineTo(T[0][0],T[0][1])}
  c.lineTo(E[n-1][0],E[n-1][1]);for(let i=n-2;i>=0;i--)c.lineTo(E[i][0],E[i][1]);c.closePath();ss2_f(c,S.finM);ss2_s(c,OUT,1.3);
  c.beginPath();for(let i=0;i<n;i++){if(H[i]<1)continue;c.moveTo(E[i][0],E[i][1]);c.lineTo(T[i][0],T[i][1])}ss2_s(c,S.ray,1);
  if(D){c.beginPath();for(let i=1;i<n;i+=3){const q=T[i];c.moveTo(q[0]+1,q[1]);c.arc(q[0],q[1],1,0,TAU)}ss2_f(c,BONE)}}
/* scales: small arcs along a tube's points between the edges, opening toward the tail; one stroke */
function ss2_scales(c,pts,tb,S,rows,r){c.beginPath();for(let i=1;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],g=Math.atan2(q[1]-p[1],q[0]-p[0]);
  for(const f of rows){const x=lerp(p[0],tb.R[i][0],f)+(i%2?1.2:0)*Math.cos(g),y=lerp(p[1],tb.R[i][1],f)+(i%2?1.2:0)*Math.sin(g);c.moveTo(x+Math.cos(g+Math.PI/2)*r,y+Math.sin(g+Math.PI/2)*r);c.arc(x,y,r,g+Math.PI/2,g+Math.PI*1.5)}}ss2_s(c,S.scD,.85)}
/* one hump of the body out of the water: centre x, span, top height H (negative = under the surface), half-width w, crest height fin */
function ss2_hump(c,o,S,D,t){const n=10,pts=[],wd=[];for(let i=0;i<=n;i++){const u=i/n,s0=Math.sin(Math.PI*u),sn=Math.pow(s0,.5);pts.push([o.x-o.span/2+o.span*u+s0*o.span*.05,-o.H*sn+(1-sn)*o.w*1.9]);wd.push(o.w*(.92+.08*s0))}
  const tb=ss2_tube(c,pts,wd);c.fillStyle=ss2_c(S.sc);c.fill();
  c.save();c.clip();
  /* light along the back, the belly underneath, its plates, the scales */
  c.beginPath();ss2_smooth(c,tb.L,true);ss2_s(c,'rgba(10,40,40,.22)',o.w*1.5);
  c.beginPath();ss2_smooth(c,pts.map((p,i)=>[lerp(p[0],tb.R[i][0],.62),lerp(p[1],tb.R[i][1],.62)]),true);ss2_s(c,S.scL,o.w*.2);
  c.beginPath();ss2_smooth(c,tb.L,true);ss2_s(c,S.bel,o.w*.62);
  c.beginPath();for(let i=1;i<n;i++){const p=pts[i],l=tb.L[i];c.moveTo(lerp(p[0],l[0],.55),lerp(p[1],l[1],.55));c.lineTo(l[0],l[1])}ss2_s(c,S.belD,.7);
  if(ss2_hi)ss2_scales(c,pts,tb,S,[.15,.62],o.w*.26);
  if(D&&o.ribs){/* the flesh gone from the top: ribs over the dark */const m=pts[5],g=tb.R[5];ss2_e(c,lerp(m[0],g[0],.3),lerp(m[1],g[1],.3),o.span*.16,o.w*.8,'#1e0a0e');
    c.beginPath();for(let j=-2;j<=2;j++){const x=lerp(m[0],g[0],.3)+j*o.span*.055;c.moveTo(x-1,m[1]-o.w*.9);c.quadraticCurveTo(x+1.6,m[1],x,m[1]+o.w*.5)}ss2_s(c,OUT,2.2);ss2_s(c,BONE,1.1)}
  c.restore();
  ss2_tube(c,pts,wd);ss2_s(c,OUT,1.8);
  /* the crest along the back */
  const E=[],O=[],Hh=[];for(let i=1;i<n;i++){const u=i/n;E.push(tb.R[i]);O.push([-tb.N[i][0],-tb.N[i][1]]);Hh.push(o.fin*Math.pow(Math.sin(Math.PI*u),.7)*(o.sail?(.75+.25*Math.sin(u*Math.PI*3+.5)):1))}
  ss2_crest(c,E,O,Hh,S,D,t,o.x*.1);
  if(o.barn)ss2_barn(c,o.barn.map(q=>{const p=tb.R[q[0]];return[p[0]+q[1],p[1]+q[2],q[3]]}),D);
  /* water running down its sides */
  if(o.H>4&&ss2_hi){c.beginPath();for(const i of[3,7]){const p=tb.R[i],l=tb.L[i],u=(t*.9+i*.3)%1;c.moveTo(lerp(p[0],l[0],.2),lerp(p[1],l[1],.2)+u*2);c.lineTo(lerp(p[0],l[0],.2)+(i<5?-1:1)*1.5,lerp(p[1],l[1],.2)+4+u*6)}ss2_s(c,'rgba(235,250,255,.55)',.8)}
  return{pts,tb,wd}}
/* the head: origin where the neck meets the back of the skull, facing +x; J = how far the jaw hangs open */
function ss2_shead(c,J,t,S,D,B){const fl=Math.sin(t*2.2)*.06+B*.18;
  /* the frill behind the skull: three spines and their webbing (torn on the dead) */
  {const sp=[[-21-fl*6,-25-fl*10],[-29-fl*8,-11],[-23-fl*4,3+fl*6]];c.beginPath();c.moveTo(0,-11);c.lineTo(sp[0][0],sp[0][1]);c.quadraticCurveTo(-14,-14,sp[1][0],sp[1][1]);c.quadraticCurveTo(D?-11:-14,-4,sp[2][0],sp[2][1]);c.lineTo(-3,5);c.closePath();
    ss2_f(c,S.finM);ss2_s(c,OUT,1.4);c.beginPath();for(const q of sp){c.moveTo(-2,-3);c.lineTo(q[0],q[1])}ss2_s(c,OUT,2.6);ss2_s(c,D?BONE2:S.ray,1.2);
    if(D){c.beginPath();c.ellipse(-14,-12,2.2,1.6,0,0,TAU);c.moveTo(-13.4,-2);c.ellipse(-15,-2,1.6,1.2,0,0,TAU);ss2_f(c,'rgba(10,0,0,.6)')}}
  /* the mouth's inside, then the lower jaw on its hinge (2,5) with its teeth */
  const ca=Math.cos(J),sa=Math.sin(J),Jp=(x,y)=>[2+x*ca-y*sa,5+x*sa+y*ca],tip=Jp(30,-1.4);
  if(J>.04){poly(c,[2,4.6,34,3,tip[0],tip[1],Jp(4,-1)[0],Jp(4,-1)[1]]);ss2_f(c,S.mouth);
    /* a forked tongue */const tg=Jp(22,-1.5+Math.sin(t*9)*.6);c.beginPath();c.moveTo(4,5.6);c.quadraticCurveTo((4+tg[0])/2,(5.6+tg[1])/2+1.4,tg[0],tg[1]);ss2_s(c,OUT,2.4);ss2_s(c,'#c24a5e',1.2);
    c.beginPath();c.moveTo(tg[0],tg[1]);c.lineTo(tg[0]+3,tg[1]-1.4);c.moveTo(tg[0],tg[1]);c.lineTo(tg[0]+3,tg[1]+1.2);ss2_s(c,'#c24a5e',.9);
    if(!D)glow(c,(18+tip[0])/2,(4+tip[1])/2,12*J,'255,90,60',.25*J)}
  c.save();c.translate(2,5);c.rotate(J);
  c.beginPath();for(const q of[[6,2.6],[10,2.8],[13,4.6],[17,3],[21,3.2],[25,4.4],[28.4,2.6]]){c.moveTo(q[0]-1,-1.2);c.lineTo(q[0],-1.2-q[1]);c.lineTo(q[0]+1,-1.2)}ss2_f(c,D?BONE2:'#fffbe8');ss2_s(c,OUT,.7);
  const jp=new Path2D();jp.moveTo(-2,-1);jp.lineTo(30,-1.4);jp.quadraticCurveTo(33.4,-.8,32,1.8);jp.quadraticCurveTo(22,7.6,6,7.8);jp.quadraticCurveTo(-1.4,7.4,-2,-1);jp.closePath();
  ss2_P(c,jp,S.sc,1.5,()=>{ss2_e(c,14,8.4,20,4.2,S.bel);c.beginPath();for(const x of[6,10,14,18,22,26])c.moveTo(x,4.8),c.lineTo(x-.6,8.4);ss2_s(c,S.belD,.7);ss2_e(c,12,-.6,14,1.2,'rgba(255,255,255,.18)');
    if(D){ss2_e(c,16,4,4,2.2,'#1e0a0e');c.beginPath();for(const x of[13.6,16,18.4]){c.moveTo(x,2.4);c.lineTo(x+.4,5.6)}ss2_s(c,BONE,1)}});
  c.restore();
  /* the skull and the upper jaw */
  const sp=new Path2D();sp.moveTo(-4,6);sp.quadraticCurveTo(-9.6,-4,-2,-11.4);sp.quadraticCurveTo(6,-16.4,15.4,-12.4);sp.quadraticCurveTo(24,-10,31,-6.2);sp.quadraticCurveTo(37.4,-3.6,37.2,0);sp.quadraticCurveTo(36.8,3,33,3.2);sp.lineTo(4,4.8);sp.closePath();
  ss2_P(c,sp,S.sc,1.8,()=>{ss2_e(c,16,6,24,6,S.scD);ss2_e(c,8,-11,12,3.4,S.scL);ss2_e(c,26,-6.4,8,1.6,'rgba(255,255,255,.22)');
    c.beginPath();c.moveTo(4,3.6);c.quadraticCurveTo(20,4,34,2.4);ss2_s(c,S.bel,2.2);
    if(ss2_hi){c.beginPath();for(const q of[[-3,-4],[1,-1],[2,-7],[6,-4],[-1,2],[9,-1]]){c.moveTo(q[0],q[1]+2.2);c.arc(q[0],q[1],2.2,Math.PI*.5,Math.PI*1.5)}ss2_s(c,S.scD,.8);
      c.beginPath();for(const x of[22,25.4,28.6])c.moveTo(x,-9.6+(x-22)*.42),c.lineTo(x+1.4,-6.4+(x-22)*.3);ss2_s(c,S.scD,.7)}
    if(D){/* the bone shows through on the crown and the snout */c.beginPath();c.ellipse(4,-10,7,4.4,0,0,TAU);c.moveTo(33,-6.6);c.ellipse(27,-6.6,6,2.4,0,0,TAU);ss2_f(c,BONE);c.beginPath();c.moveTo(1,-13);c.lineTo(3,-9.6);c.lineTo(1.6,-7.6);c.moveTo(25,-8.6);c.lineTo(27,-6.2);ss2_s(c,'rgba(60,40,40,.7)',.7);
      ss2_e(c,-3,1,3,2.2,'rgba(30,0,0,.5)')}});
  /* the long upper fangs, hanging over the lower jaw */
  c.beginPath();for(const q of[[8,3.4,4.4],[12,3,4.6],[16,4.4,4.8],[20,6.6,4.6],[24,3.4,4],[28,7.4,3.4],[31.6,3,3.2]]){if(D&&q[0]===24)continue;c.moveTo(q[0]-1.2,q[2]);c.quadraticCurveTo(q[0]-.2,q[2]+q[1]*.6,q[0]+.3,q[2]+q[1]);c.lineTo(q[0]+1.2,q[2]-.2)}ss2_f(c,D?BONE:'#fffbe8');ss2_s(c,OUT,.8);
  /* the brow ridge, a spike at its back */
  {const bp=new Path2D();bp.moveTo(5.6,-9.6);bp.quadraticCurveTo(13,-14.2,21.4,-10.4);bp.lineTo(20.6,-8.6);bp.quadraticCurveTo(13,-10.6,7.6,-8);bp.lineTo(1.6,-12.4);bp.closePath();ss2_P(c,bp,S.scD,1.2)}
  /* the eye: glowing yellow, a slit pupil (an empty socket with a red light on the dead) */
  ss2_e(c,14.4,-6.2,4.2,3.1,'#10181a',0,-.12);
  if(D)zeye(c,14.6,-6.2,1.5);
  else{glow(c,14.6,-6.2,12,'255,220,80',.55+.15*Math.sin(t*3));ss2_e(c,14.6,-6.2,3.2,2.2,'#ffe14d',.9,-.12);ss2_e(c,15,-6.2,.65,1.9,'#1b1020');ss2_e(c,13.4,-7,.9,.6,'#fff')}
  /* the nostril, the whiskers, barnacles */
  ss2_e(c,32.4,-3.6,1.2,.7,'#10181a',0,-.4);
  {const sw=Math.sin(t*2.4)*1.6,sw2=Math.sin(t*2.1+1)*1.4;c.beginPath();c.moveTo(33.4,2.4);c.quadraticCurveTo(32,10,24+sw,15+sw*.4);c.moveTo(31,3);c.quadraticCurveTo(28.6,8.6,21+sw2,11+sw2*.5);ss2_s(c,OUT,2);ss2_s(c,S.bel,.95)}
  ss2_barn(c,D?[[3,-12.4,1.5],[8.6,-13.6,1.1],[-4.6,-4,1.3],[22,-9.8,1]]:[[2.6,-12.4,1.5],[7.6,-13.8,1.1],[-4.6,-4,1.3]],D);
  if(D)ss2_weed(c,[[18,9],[17,14],[19,19],[17,24]],t,1.2);
  /* water off the chin */
  ss2_drops(c,30,7,22,t,3,S.drop,0)}
function ss2_serpent(c,a,k,t,P,D){const S=ss2_scol(D),R=ss2_ss(clamp(+P.riseK||0,0,1)),B=ss2_ss(Math.max(clamp(+P.biteK||0,0,1),swing(k))),mv=a?1:0;
  /* below the surface: its long shadow, the rings it makes, its wake */
  {const sh=[];for(let i=0;i<=12;i++){const u=i/12;sh.push([-128+u*148,5.4+Math.sin(a*1.2+u*7)*1.4])}ss2_tube(c,sh,sh.map((q,i)=>2.4+5.4*Math.sin(Math.PI*Math.min(1,i/12*1.1))));ss2_f(c,S.shadow)}
  for(let i=0;i<3;i++){const u=(t*.42+i/3)%1;c.beginPath();c.ellipse(-24,2,58+u*46,(58+u*46)*.2,0,0,TAU);ss2_s(c,`rgba(${S.ring},${(1-u)*(1-u)*.42})`,1.6)}
  const fx=lerp(-14,22,R);
  if(mv){for(let j=0;j<6;j++){const u=((t*.9+j/6)%1),x=fx-6-u*112,sp=3+u*13,al=(1-u)*(u<.08?u/.08:1)*.75;c.beginPath();for(const sd of[-1,1]){const y=.8+sd*sp;c.moveTo(x+6,y-sd*1.6);c.quadraticCurveTo(x,y+sd*.6,x-7,y-sd*.4)}ss2_s(c,`rgba(${S.ring},${al})`,1.5)}}
  /* everything above the water: clip to it */
  c.save();c.beginPath();c.rect(-260,-400,560,400);c.clip();
  /* the tail's end flicking out, far back */
  const tf=Math.sin(a*1.3+t*.8),ty=lerp(9,-16,R)+tf*3*R;
  {const tp=[[-112,12],[-117,ty*.55+2],[-122,ty],[-127,ty-3-tf*3]];ss2_tube(c,tp,[4.4,3.8,2.8,1.4]);ss2_f(c,S.sc);ss2_s(c,OUT,1.5);
    c.save();c.translate(-127,ty-3-tf*3);c.rotate(-2.4+tf*.3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,-7,13,-6);c.quadraticCurveTo(8,-1.6,11,3.6);c.quadraticCurveTo(5,2.6,0,0);c.closePath();ss2_f(c,S.finM);ss2_s(c,OUT,1.2);
    c.beginPath();c.moveTo(0,0);c.lineTo(12,-5.4);c.moveTo(0,0);c.lineTo(10.4,3);c.moveTo(0,0);c.lineTo(9.4,-1.2);ss2_s(c,S.ray,.8);c.restore()}
  /* the humps, rolling: the far one first */
  const h2=lerp(-15,24,R)+Math.sin(a-2.6)*3*mv*R,h1=lerp(-1,31,R)+Math.sin(a-1.3)*4*mv*R;
  const H2=ss2_hump(c,{x:-94+Math.sin(a-2.6)*2*mv,span:38,H:h2,w:7.6,fin:10,barn:[[3,0,1,1.2],[6,1,0,1]],ribs:1},S,D,t);
  const H1=ss2_hump(c,{x:-44+Math.sin(a-1.3)*2*mv,span:50,H:h1,w:9.6,fin:25,sail:1,barn:[[2,0,1,1.4],[8,0,1,1.1]],ribs:0},S,D,t);
  /* the neck, coming up as a column and arching over; it lunges forward and down to bite */
  const up=(1-R)*134,N1=[[16,16],[13,-20],[2,-50],[4,-79],[16,-98],[32,-106]],N2=[[16,16],[18,-18],[24,-44],[38,-60],[54,-62],[70,-52]],sw=Math.sin(t*1.1)*1.6;
  const NP=N1.map((q,i)=>[lerp(q[0],N2[i][0],B)+sw*i/5,lerp(q[1],N2[i][1],B)+up+Math.sin(a-i*.5)*mv*.8]),NW=[15.4,14.6,13.4,12,10.8,9.8];
  let neck=null;
  if(NP[NP.length-1][1]<20){const tb=ss2_tube(c,NP,NW);c.fillStyle=ss2_c(S.sc);c.fill();c.save();c.clip();
    c.beginPath();ss2_smooth(c,NP.map((p,i)=>[lerp(p[0],tb.R[i][0],.5),lerp(p[1],tb.R[i][1],.5)]),true);ss2_s(c,'rgba(10,40,40,.32)',6);
    c.beginPath();ss2_smooth(c,NP.map((p,i)=>[lerp(p[0],tb.R[i][0],.05),lerp(p[1],tb.R[i][1],.05)]),true);ss2_s(c,S.scL,2.4);
    c.beginPath();ss2_smooth(c,tb.L,true);ss2_s(c,S.bel,10);
    c.beginPath();for(let i=0;i<NP.length-1;i++)for(let j=0;j<3;j++){const u=j/3,p=[lerp(NP[i][0],NP[i+1][0],u),lerp(NP[i][1],NP[i+1][1],u)],l=[lerp(tb.L[i][0],tb.L[i+1][0],u),lerp(tb.L[i][1],tb.L[i+1][1],u)];c.moveTo(lerp(p[0],l[0],.42),lerp(p[1],l[1],.42));c.lineTo(l[0],l[1])}ss2_s(c,S.belD,.8);
    if(ss2_hi){const Pm=[],Rm={R:[]};for(let i=0;i<NP.length-1;i++)for(let j=0;j<2;j++){const u=j/2;Pm.push([lerp(NP[i][0],NP[i+1][0],u),lerp(NP[i][1],NP[i+1][1],u)]);Rm.R.push([lerp(tb.R[i][0],tb.R[i+1][0],u),lerp(tb.R[i][1],tb.R[i+1][1],u)])}ss2_scales(c,Pm,Rm,S,[.2,.66],2.6)}
    if(D){/* the flesh rotted off the throat: the windpipe's rings and the bones of the neck */const m=NP[2],l=tb.L[2];ss2_e(c,lerp(m[0],l[0],.3),m[1],5,9,'#1e0a0e');c.beginPath();for(let j=-3;j<=3;j++){c.moveTo(lerp(m[0],l[0],.05),m[1]+j*2.4);c.lineTo(lerp(m[0],l[0],.6),m[1]+j*2.4+.6)}ss2_s(c,OUT,1.9);ss2_s(c,BONE,1)}
    /* water streaming down the throat */
    c.beginPath();for(let j=0;j<3;j++){const u=(t*.7+j/3)%1,i=1+j;const l=tb.L[i],l2=tb.L[i+1];c.moveTo(lerp(l2[0],l[0],u)-2,lerp(l2[1],l[1],u));c.lineTo(lerp(l2[0],l[0],Math.min(1,u+.35))-2,lerp(l2[1],l[1],Math.min(1,u+.35)))}ss2_s(c,`rgba(${S.ring},.6)`,1);
    c.restore();ss2_tube(c,NP,NW);ss2_s(c,OUT,2);
    /* the crest down the back of the neck */
    const E=[],O=[],Hh=[],M=[];for(let i=0;i<NP.length-1;i++)for(let j=0;j<3;j++){const u=j/3;M.push([lerp(tb.R[i][0],tb.R[i+1][0],u),lerp(tb.R[i][1],tb.R[i+1][1],u),lerp(tb.N[i][0],tb.N[i+1][0],u),lerp(tb.N[i][1],tb.N[i+1][1],u)])}
    for(let i=1;i<M.length;i++){E.push([M[i][0],M[i][1]]);O.push([-M[i][2],-M[i][3]]);Hh.push(i%3===0?9:6.4)}ss2_crest(c,E,O,Hh,S,D,t,2);
    ss2_barn(c,[[tb.R[1][0]+1,tb.R[1][1],1.6],[tb.R[1][0]+3,tb.R[1][1]+4,1.2],[lerp(NP[1][0],tb.L[1][0],.5),NP[1][1]+3,1.3],[tb.R[2][0]+1.6,tb.R[2][1]+2,1.1]],D);
    neck=tb;
    /* the head */
    const H=NP[NP.length-1],ha=lerp(.14,.86,B)+Math.sin(t*1.3)*.04-(1-R)*.35,J=lerp(.08+.05*Math.sin(t*2),1.02,Math.pow(B,.7));
    c.save();c.translate(H[0],H[1]);c.rotate(ha);c.scale(1.3,1.3);ss2_shead(c,J,t,S,D,B);c.restore()}
  c.restore();
  /* foam where each part meets the water */
  const crossX=(pts)=>{for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];if((p[1]>=0)!==(q[1]>=0)){const u=p[1]/(p[1]-q[1]);return lerp(p[0],q[0],u)}}return null};
  const F={r:new Path2D(),a:new Path2D(),b:new Path2D()};
  for(const h of[{o:H2,x:-94,s:38,w:7.6},{o:H1,x:-44,s:50,w:9.6}]){const p=h.o.pts;if(p[5][1]<-1){const xl=crossX(p.slice(0,6)),xr=crossX(p.slice(5));if(xl!=null)ss2_foam(F,xl,h.w+3,t,h.x*.1,1);if(xr!=null)ss2_foam(F,xr,h.w+3,t,h.x*.1+1,1)}
    else ss2_foam(F,p[5][0],h.s*.38,t,h.x*.07,.8)}
  if(ty<0)ss2_foam(F,-117,6,t,4,.8);
  if(neck){const x=crossX(NP);if(x!=null)ss2_foam(F,x+2,NW[0]+5,t,7,1.3)}
  ss2_foamDraw(c,F,S);
  /* a bow wave at the front when it moves under the water */
  if(mv&&R<.5){c.beginPath();c.moveTo(fx-6,0);c.quadraticCurveTo(fx+4,-3,fx+10,1.2);ss2_s(c,`rgba(${S.ring},${.8*(1-R*2)})`,1.8)}}
function SERPENT_ART(c,a,k,t,P,D){c.save();ss2_lod(c);try{ss2_serpent(c,a||0,clamp(k||0,0,1),t||0,P||{},!!D)}finally{c.restore()}}

/* ================= side story III, "The Last City": the goblin siege train and its lord =================
   Drawn like NEW_ART in 0482-hordeart.js: (c,a,k,t,P,D), origin the middle of the feet or wheels, facing right, y up negative; P may be {} or missing.
   RAM_ART (h 50, r 28): the blow lands at k .7 near (56,-32). SIEGETOWER_ART (h 115, r 30): P.dropK 0..1 lowers the bridge (lands at .8, reaches
   x 70); the near archer looses at k .5 from near (5,-108). SIEGELORD_ART (h 105, r 30): P.slamK lands at .78 near x 55-60, P.roarK, optional P.rageK;
   k a sweep, through at .5. The ram and tower cache like NEW_ART, but the sprite cache cannot see dropK, so draw the tower live while it is set
   (as sprLive does for throwK); the boss is always live. Cost ~180 / 275 / 160 fills+strokes (the dead ~25 more).
   Colours set by hand go through sc3_c so REMAP silhouettes still work. */

/* ---------- small shared tools ---------- */
function sc3_c(x){return(typeof REMAP!=='undefined'&&REMAP&&typeof x==='string')?REMAP(x):x}
function sc3_f(c,col){c.fillStyle=sc3_c(col);c.fill()}
function sc3_s(c,col,lw){c.strokeStyle=sc3_c(col);c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}
function sc3_e(c,x,y,rx,ry,col,lw){ell(c,x,y,rx,ry);sc3_f(c,col);if(lw)sc3_s(c,OUT,lw)}
function sc3_p(c,p,col,lw){poly(c,p);sc3_f(c,col);if(lw)sc3_s(c,OUT,lw)}
/* a rounded rectangle added to the current path (rr starts a new one) */
function sc3_rr(c,x,y,w,h,r){c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function sc3_path(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function sc3_ln(c,p,col,lw){sc3_path(c,p);sc3_s(c,col,lw)}
/* an outlined stroke: dark under, colour over */
function sc3_lo(c,p,col,lw,ow){sc3_path(c,p);sc3_s(c,OUT,lw+(ow||2.4));sc3_s(c,col,lw)}
/* many round dots in one path (rivets, studs, nail heads) */
function sc3_dots(c,P,r,col,lw){c.beginPath();for(const q of P){c.moveTo(q[0]+r,q[1]);c.arc(q[0],q[1],r,0,TAU)}sc3_f(c,col);if(lw)sc3_s(c,OUT,lw)}
/* a small skull, cheaper than drawSkull (three paths): centre (x,y), s = its half-width */
function sc3_skull(c,x,y,s){c.save();c.translate(x,y);c.scale(s/4,s/4);c.beginPath();c.arc(0,-1,4,Math.PI*.82,Math.PI*.18);c.lineTo(2.4,3.6);c.lineTo(-2.4,3.6);c.closePath();sc3_f(c,'#f6efdc');sc3_s(c,OUT,1.2);
  c.beginPath();c.ellipse(-1.6,-.6,1.2,1.4,0,0,TAU);c.moveTo(2.8,-.6);c.ellipse(1.6,-.6,1.2,1.4,0,0,TAU);c.moveTo(0,1);c.lineTo(-.6,2.2);c.lineTo(.6,2.2);c.closePath();sc3_f(c,OUT);c.restore()}
function sc3_ss(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
/* keyframes: rows [k, v1, v2, ..., ease] (ease of the segment ending at the row: 0 smooth, 1 accelerate, 2 decelerate) */
function sc3_kf(k,K){if(k<=K[0][0])return K[0].slice(1,-1);
  for(let i=1;i<K.length;i++){const A=K[i-1],B=K[i];if(k<=B[0]){let u=(k-A[0])/((B[0]-A[0])||1);const ez=B[B.length-1];u=ez===1?u*u*u:ez===2?1-(1-u)*(1-u)*(1-u):u*u*(3-2*u);
    const o=[];for(let j=1;j<A.length-1;j++)o.push(A[j]+(B[j]-A[j])*u);return o}}
  return K[K.length-1].slice(1,-1)}
/* two-bone reach from (x0,y0) to (x1,y1): the joint; bend +1 puts a knee in front of a downward leg */
function sc3_ik(x0,y0,x1,y1,l1,l2,bend){let dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||.001;const m=(l1+l2)*.999;if(d>m){x1=x0+dx/d*m;y1=y0+dy/d*m;d=m}
  const g=Math.atan2(dy,dx)-bend*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[x0+Math.cos(g)*l1,y0+Math.sin(g)*l1,x1,y1]}
/* detail level: the smallest touches only when a unit covers about two screen pixels */
var sc3_hi=true;
function sc3_lod(c){try{const m=c.getTransform();sc3_hi=Math.hypot(m.a,m.b)>1.9}catch(_){sc3_hi=true}}
function sc3_fx(){return!(typeof REMAP!=='undefined'&&REMAP)}

/* ---------- goblins ---------- */
/* a goblin head, centre at the origin, facing right. o: D dead, helm 0 iron pot / 1 horned bronze cap / 2 none, m mouth open, far darker, ph wobble */
function sc3_gHead(c,x,y,s,t,o){c.save();c.translate(x,y);c.scale(s,s);const D=o.D,far=o.far,sk=D?(far?'#69745a':ROT):(far?'#6fa63a':'#84c043'),
  fl=Math.sin(t*Math.PI+(o.ph||0))*1.2,m=o.m||0,hi=sc3_hi&&!o.lo;
  /* the far ear up and forward, the near ear long and floppy, back (torn on the dead) */
  c.beginPath();c.moveTo(2.5,-3.5);c.lineTo(10.5,-9.4+fl*.5);c.lineTo(5.6,-.4);c.closePath();
  c.moveTo(-3.5,-3);c.quadraticCurveTo(-9.5,-6+fl*.5,-15.5,-6.5+fl);if(D){c.lineTo(-13.5,-4.6+fl);c.lineTo(-14.6,-3.4+fl*.8);c.lineTo(-12,-2.6+fl*.7)}
  c.quadraticCurveTo(-8,.4+fl*.3,-3.6,2.6);c.closePath();sc3_f(c,sk);sc3_s(c,OUT,1.3);
  if(hi){c.beginPath();c.moveTo(-4.5,-1.6);c.quadraticCurveTo(-9,-3.6+fl*.5,-12.5,-4.6+fl*.9);c.quadraticCurveTo(-8,-.6,-4.5,.8);c.closePath();sc3_f(c,D?GORE:'#5f8f30')}
  /* the skull and the long hooked nose, one outline */
  c.beginPath();c.ellipse(0,0,6.8,6.2,0,0,TAU);c.moveTo(4.6,-1.2);c.quadraticCurveTo(10.6,-.8,11.8,2.6);c.quadraticCurveTo(8,3,4.8,2.2);sc3_s(c,OUT,2.6);sc3_f(c,sk);
  c.beginPath();c.arc(0,0,6,Math.PI*.12,Math.PI*.95);c.closePath();sc3_f(c,D?'rgba(20,30,10,.3)':'rgba(30,45,10,.2)');
  /* the eyes: a big near one, the far one peeping past the nose */
  if(D){sc3_e(c,2.6,-.6,2.4,2.4,'#1b0b0e');if(sc3_fx())zeye(c,2.8,-.5,1.15);else sc3_e(c,2.8,-.5,1.1,1.1,'#ff3b2f')}
  else{c.beginPath();c.ellipse(2.6,-.7,2.2,2.3,0,0,TAU);c.moveTo(7.5,-1.2);c.ellipse(6.4,-1.2,1.1,1.6,0,0,TAU);sc3_f(c,'#ffe14d');sc3_s(c,OUT,.8);
    c.beginPath();c.ellipse(3.4,-.5,1,1.3,0,0,TAU);c.moveTo(7.3,-1);c.ellipse(6.8,-1,.5,.9,0,0,TAU);sc3_f(c,'#1b1020');
    c.beginPath();c.moveTo(-.6,-3.6);c.quadraticCurveTo(2.4,-4.8,5,-2.2);c.lineTo(4.6,-1.6);c.quadraticCurveTo(2.2,-3.2,-.4,-2.8);c.closePath();sc3_f(c,'#3d5a1c')}
  /* the mouth: a wide grin, open when it yells (a hanging jaw on the dead) */
  if(D){sc3_p(c,[.5,3.2,6.6,3.2,5.4,6.6+m,1.4,5.8+m],'#3a0709',1);c.beginPath();c.moveTo(2,3.2);c.lineTo(2.6,4.8);c.lineTo(3.2,3.2);c.moveTo(4.4,3.2);c.lineTo(5,4.7);c.lineTo(5.6,3.2);sc3_f(c,BONE);
    if(sc3_fx()&&hi)drip(c,4.4,6.2+m,1.6+Math.abs(Math.sin(t*Math.PI+(o.ph||0)))*1.6,.9)}
  else{c.beginPath();c.moveTo(.6,3.3);c.quadraticCurveTo(4,4.4,7.6,3.4);c.quadraticCurveTo(5.4,4.6+m*2.6,2.6,4.4+m*2);c.closePath();sc3_f(c,'#4a1424');sc3_s(c,OUT,.9);
    c.beginPath();c.moveTo(2.4,3.7);c.lineTo(3,5.2);c.lineTo(3.6,3.9);c.moveTo(5.2,3.9);c.lineTo(5.7,5.1);c.lineTo(6.2,3.7);sc3_f(c,'#fffbe6')}
  /* the helmet, low over the brow: 0 an iron pot with a spike, 1 a bronze cap with horns */
  const hy=-3.2;
  if(o.helm===0){c.beginPath();c.arc(-.4,hy,7,Math.PI,0);c.closePath();c.moveTo(-1.5,hy-6.4);c.lineTo(-.3,hy-10.4);c.lineTo(.9,hy-6.4);sc3_f(c,D?'#6b5a4c':'#8a94a3');sc3_s(c,OUT,1.3);
    rr(c,-9,hy-1.2,17.4,2.8,1.3);sc3_f(c,D?'#56483e':'#646e7e');sc3_s(c,OUT,1.1);
    if(hi){c.beginPath();c.arc(-.4,hy,5.2,Math.PI*1.18,Math.PI*1.48);sc3_s(c,'rgba(255,255,255,.45)',1.1)}}
  else if(o.helm===1){c.beginPath();c.moveTo(-5.6,hy-3.6);c.quadraticCurveTo(-9.5,hy-6,-9.6,hy-11.4);c.quadraticCurveTo(-7,hy-7.4,-3,hy-5.6);c.closePath();
    c.moveTo(3.4,hy-5.8);c.quadraticCurveTo(7.4,hy-8.4,7.4,hy-13);c.quadraticCurveTo(8.8,hy-8,5.8,hy-3.6);c.closePath();sc3_f(c,D?BONE2:'#efe2c4');sc3_s(c,OUT,1);
    c.beginPath();c.arc(-.4,hy,7,Math.PI,0);c.closePath();sc3_f(c,D?'#6b5446':'#c99440');sc3_s(c,OUT,1.4);rr(c,-9,hy-1.2,17.2,2.7,1.2);sc3_f(c,D?'#56483e':'#a8752e');sc3_s(c,OUT,1)}
  c.restore()}
/* a bare goblin foot, ankle at (x,y), pointing right; a long sole and a claw */
function sc3_gFoot(c,x,y,ang,col,D){c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.moveTo(-2.2,1.8);c.quadraticCurveTo(-2.8,-1,0,-1);c.quadraticCurveTo(2.6,-.7,3.9,.6);c.lineTo(5.8,1.6);
  c.quadraticCurveTo(1.6,2.6,-2.2,1.8);c.closePath();sc3_f(c,col);sc3_s(c,OUT,1.1);if(D)sc3_ln(c,[2.6,1.2,4.8,1.6],BONE,.9);c.restore()}
/* a goblin leg from the hip (hx,hy), phase p (0..PI the foot in the air going forward), stride S, lift, leg length L */
function sc3_gLeg(c,hx,hy,p,S,L,lift,col,pants,D){const sp=Math.sin(p),fx=hx-S*Math.cos(p)+1,fy=-Math.max(0,sp)*lift,ang=sp>0?.55*Math.cos(p)*Math.min(1,sp*3):0;
  const q=sc3_ik(hx,hy,fx,fy-1.8,L,L*.95,1);
  c.beginPath();c.moveTo(hx,hy);c.lineTo(q[0],q[1]);c.lineTo(q[2],q[3]);sc3_s(c,OUT,5.4);sc3_s(c,col,3);
  if(pants){c.beginPath();c.moveTo(hx,hy);c.lineTo((hx+q[0]*2)/3,(hy+q[1]*2)/3);sc3_s(c,OUT,6.4);sc3_s(c,pants,4)}
  if(D){const mx=(q[0]+q[2])/2,my=(q[1]+q[3])/2;sc3_ln(c,[q[0],q[1],mx,my],BONE,1)}
  sc3_gFoot(c,q[2],q[3],ang,col,D);return q}

/* ===================== the battering ram ===================== */
/* a solid wheel of planks with an iron tyre, two battens and a hub; rot turns it */
function sc3_swheel(c,x,y,r,rot,D,far){c.save();c.translate(x,y);
  sc3_e(c,0,0,r,r,D?'#2a2226':'#4d566b',1.8);
  if(far){sc3_e(c,0,0,r-1.8,r-1.8,D?'#3a302c':'#5e3e22');sc3_e(c,0,0,2.4,2.4,D?'#4a4040':'#6a7486');c.restore();return}
  ell(c,0,0,r-1.8,r-1.8);sc3_f(c,D?'#6a5a52':'#9a6a38');
  c.save();c.rotate(rot);
  /* the planks, two battens across them, their nails */
  c.beginPath();for(const u of[-.5,0,.5]){const yy=u*(r-1.8),w=Math.sqrt(Math.max(0,(r-1.8)*(r-1.8)-yy*yy));c.moveTo(-w,yy);c.lineTo(w,yy)}sc3_s(c,D?'rgba(20,10,10,.55)':'rgba(60,30,8,.5)',.9);
  c.beginPath();for(const s of[-1,1])sc3_rr(c,s*r*.36-1.6,-(r-2.4),3.2,(r-2.4)*2,1);sc3_f(c,D?'#57494a':'#7c5228');sc3_s(c,OUT,1);
  if(sc3_hi)sc3_dots(c,[[-r*.36,-r*.55],[-r*.36,r*.55],[r*.36,-r*.55],[r*.36,r*.55]],.6,D?BONE2:'#c5ccd8');
  if(D)sc3_ln(c,[-r*.2,-r*.7,r*.05,-r*.2,-r*.1,r*.2],'#1b1418',1);
  c.restore();
  ell(c,0,0,r-1.8,r-1.8);sc3_s(c,OUT,1);
  sc3_e(c,0,0,2.8,2.8,D?BONE:'#7c8494',1.1);sc3_e(c,0,0,.9,.9,OUT);
  c.beginPath();c.arc(0,0,r-.9,Math.PI*1.1,Math.PI*1.5);sc3_s(c,'rgba(255,255,255,.3)',1);
  c.restore()}
/* the iron ram's head on the end of the log (origin = the log's front end, on its axis); a horned skull on the dead */
function sc3_ramHead(c,t,D){
  /* the collar that caps the log */
  rr(c,-7,-6.2,8,12.4,2);sc3_f(c,D?'#5a4a40':'#646e7e');sc3_s(c,OUT,1.4);if(sc3_hi)sc3_dots(c,[[-5,-3.6],[-5,0],[-5,3.6]],.7,D?'#8a4a2a':'#c5ccd8');
  /* the skull: a high brow, a long nose, a blunt striking face */
  const sk=()=>{c.beginPath();c.moveTo(0,-5.6);c.quadraticCurveTo(4,-10,10,-8.6);c.quadraticCurveTo(15,-7.6,17.2,-3.6);c.quadraticCurveTo(19.2,-.4,17.8,3);c.quadraticCurveTo(13,6.6,6,6.2);c.quadraticCurveTo(1.6,6,0,5.6);c.closePath()};
  sk();sc3_f(c,D?BONE:'#8a94a6');
  c.save();sk();c.clip();ell(c,10,6,12,5);sc3_f(c,D?'rgba(110,90,60,.4)':'rgba(20,20,50,.32)');ell(c,8,-7,6,1.8);sc3_f(c,'rgba(255,255,255,.4)');c.restore();
  sk();sc3_s(c,OUT,1.6);
  /* the striking face: a battered plate on the nose (a broken snout on the dead) */
  if(D){sc3_p(c,[14,-1.6,17.6,-2.6,18.6,.6,16.4,1.4],'#1b0b0e');sc3_e(c,16.6,3.6,1.6,1,MEAT)}
  else{c.beginPath();c.moveTo(15.4,-5.2);c.quadraticCurveTo(19.6,-1.4,17.6,3.4);c.lineTo(15.6,2.6);c.quadraticCurveTo(17,-1,14,-4.4);c.closePath();sc3_f(c,'#c5ccd8');sc3_s(c,OUT,1);sc3_e(c,16.2,1,.7,.55,OUT)}
  /* the eye under a heavy brow (a socket with a red spark on the dead) */
  if(D){sc3_e(c,9.6,-3.4,2.4,2,'#1b0b0e');if(sc3_fx())zeye(c,9.8,-3.3,1)}
  else{sc3_e(c,9.6,-3.2,2.2,1.6,'#2b2130');sc3_e(c,10.2,-3.4,.9,.65,'#ff7a1f');c.beginPath();c.moveTo(6.2,-5.6);c.quadraticCurveTo(10,-7,13.2,-4.4);sc3_s(c,OUT,1.5)}
  /* the curled horn, bronze (old bone on the dead): a thick spiral from the brow, back and round */
  c.beginPath();c.moveTo(4.4,-6.8);c.bezierCurveTo(-3.4,-12.6,-8,-2,-4.6,3.6);c.bezierCurveTo(-2,8,5.8,6.8,5.4,1.4);sc3_s(c,OUT,7.2);sc3_s(c,D?'#a89a80':'#c99440',4.8);
  c.beginPath();c.moveTo(3.2,-8);c.bezierCurveTo(-2.6,-11.4,-6.4,-4,-5.4,0);sc3_s(c,D?'rgba(255,255,255,.35)':'#f0cf7a',1.1);
  if(sc3_hi){c.beginPath();for(const q of[[1.2,-9.6,1.4,-6.4],[-3.6,-7.4,-1.6,-5.4],[-6.2,-1.8,-3.6,-1.6],[-5,4.2,-2.6,2.8],[-.6,7.2,.4,4.6]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}sc3_s(c,D?'rgba(43,33,48,.6)':'#8a5a20',.9)}
  if(D){/* a rusted band still round the skull */rr(c,1.6,-7.4,3,13.6,1);sc3_f(c,'#6a4a3a');sc3_s(c,OUT,1);sc3_e(c,3.1,4,1,.7,'#8a4a2a')}}
/* the log, from x -L to its front end at 0, radius R: bark, a lighter top, knots, iron bands, end grain at the back */
function sc3_log(c,L,R,D){
  rr(c,-L,-R,L,R*2,R*.95);sc3_f(c,D?'#3e302c':'#6b4426');sc3_s(c,OUT,1.7);
  rr(c,-L+2.4,-R+1.1,L-4,R*.75,R*.37);sc3_f(c,D?'#5a4840':'#94653a');
  c.beginPath();c.moveTo(-L+4,R*.5);c.lineTo(-L*.62,R*.5);c.moveTo(-L*.5,R*.25);c.lineTo(-L*.12,R*.25);c.moveTo(-L*.86,-R*.05);c.lineTo(-L*.6,-R*.05);c.moveTo(-L*.36,R*.62);c.lineTo(-L*.18,R*.62);
  sc3_s(c,D?'rgba(10,5,5,.55)':'rgba(40,20,6,.6)',.9);
  if(sc3_hi){ell(c,-L*.3,-R*.1,1.6,1.1);sc3_f(c,D?'#2a1e1c':'#4a2c16');ell(c,-L*.72,R*.3,1.3,.9);sc3_f(c,D?'#2a1e1c':'#4a2c16')}
  /* the back end: end grain */
  sc3_e(c,-L+1.2,0,2.2,R-.5,D?'#6e5a50':'#c79a62',1.1);if(sc3_hi){ell(c,-L+1.2,0,1,R*.5);sc3_s(c,D?'#3e302c':'#8a5a2c',.7)}
  /* iron bands */
  c.beginPath();for(const x of[-L+6,-L*.5,-11])sc3_rr(c,x-1.5,-R-.6,3,R*2+1.2,.8);sc3_f(c,D?'#5a4038':'#4d566b');sc3_s(c,OUT,1)}

function sc3_ram(c,a,k,t,P,D){sc3_lod(c);const fx=sc3_fx();c.scale(.9,.9);
  /* the swing: the chains' angle (back -, forward +), then a jolt when it strikes */
  const th=k>0?sc3_kf(k,[[0,0,0],[.3,-.66,2],[.7,1,1],[.8,.86,0],[1,0,0]])[0]:Math.sin(t*Math.PI)*.03+Math.sin(a)*.06;
  const hit=k>=.7?(k-.7)/.3:-1,jolt=hit>=0?Math.sin(hit*Math.PI*3)*Math.exp(-hit*4.5):0;
  const CL=11,PY=-42,lx=CL*Math.sin(th),ly=CL*Math.cos(th)-CL;
  const WR=9,rot=a*1.25,bump=Math.abs(Math.sin(a*1.5))*.5,sway=Math.sin(a)*.012-jolt*.05;
  const wood=D?'#7a6a62':'#b07c44',woodS=D?'#544640':'#7c5228',woodL=D?'#8a7a70':'#c08a50',iron=D?'#4a3e3c':'#4d566b',
    hide=D?['#b9a48f','#a08876','#c4ae98']:['#8a5a3a','#76482c','#9c6844'],hideS=D?'rgba(90,20,20,.3)':'rgba(40,15,5,.3)';
  const pants=D?'#3a3530':'#54412e',gsk=D?ROT:'#84c043',gskF=D?'#55604a':'#6fa63a';
  c.save();c.translate(0,-bump);c.translate(-2,0);c.rotate(sway);c.translate(2,0);if(jolt)c.translate(jolt*1.6,0);
  /* far wheels */
  sc3_swheel(c,-18,-WR-2.4,WR,rot,D,true);sc3_swheel(c,19.5,-WR-2.4,WR,rot,D,true);
  /* the dark inside of the shed, the far posts, the crew's eyes in the gloom */
  rr(c,-37,-43,67,23,2);sc3_f(c,D?'#1e1519':'#33252a');
  for(const x of[-31,24]){rr(c,x,-43,3.4,22,1);sc3_f(c,D?'#3a302c':'#4a3020')}
  if(fx){const bl=Math.sin(t*Math.PI)>.97?.2:1;c.fillStyle=D?'#ff3b2f':'#ffe14d';for(const q of[[-24,-23.4,.5],[-6,-23.8,1.6],[10,-23.2,2.8]]){const ex=q[0]+Math.sin(t*Math.PI+q[2])*1.2;
    ell(c,ex,q[1],1,.85*bl);c.fill();ell(c,ex+2.8,q[1]-.2,.8,.7*bl);c.fill()}}
  /* the legs of the crew under the shed: two goblins, out of step */
  for(const g of[[-8,0],[1,2.4]]){const p=a*1.5+g[1];sc3_gLeg(c,g[0]-.6,-18.4,p+Math.PI,4.6,8.8,2.6,gskF,null,D);sc3_gLeg(c,g[0],-18.4,p,4.6,8.8,2.6,gsk,pants,D)}
  /* chains: from the eave beam to the rings on the log */
  const lyB=-31,R=5.2;
  c.beginPath();for(const px of[-17,10]){const x1=px+lx,y1=lyB-R+ly,n=4;for(let i=0;i<=n;i++){const u=i/n,x=lerp(px,x1,u),y=lerp(PY,y1,u);c.moveTo(x+1.1,y);c.ellipse(x,y,1.1,i%2?.5:1.3,0,0,TAU)}}
  sc3_s(c,OUT,2.2);sc3_s(c,D?'#8a4a2a':'#9aa3b2',1);
  /* the log and its head (speed lines as it flies forward) */
  c.save();c.translate(31+lx,lyB+ly);
  if(k>.5&&k<.76&&fx){const s=(k-.5)/.2,al=Math.sin(Math.min(1,s)*Math.PI)*.75;c.beginPath();for(const y of[-4.5,0,4.5]){c.moveTo(-60,y);c.lineTo(-64-(1-s)*8,y)}c.moveTo(-62,-2.2);c.lineTo(-72,-2.2);sc3_s(c,D?`rgba(200,255,190,${al*.5})`:`rgba(255,255,240,${al})`,1.3)}
  sc3_log(c,60,R,D);c.beginPath();for(const x of[-48,-21]){c.moveTo(x+1.6,-R-.4);c.arc(x,-R-.4,1.6,0,TAU)}sc3_s(c,OUT,2.4);sc3_s(c,D?'#8a4a2a':'#9aa3b2',1.1);
  c.scale(1.2,1.2);sc3_ramHead(c,t,D);c.restore();
  /* the near sill and its iron straps; the near posts and knee braces */
  rr(c,-39,-21.6,72,5.6,1.6);sc3_f(c,wood);sc3_s(c,OUT,1.6);sc3_ln(c,[-37.6,-20.3,31.6,-20.3],D?'rgba(255,255,255,.12)':'rgba(255,235,190,.5)',1);
  c.beginPath();for(const x of[-32,-7,20])sc3_rr(c,x,-22.2,3.2,6.8,.8);sc3_f(c,iron);sc3_s(c,OUT,.9);
  if(sc3_hi)sc3_dots(c,[[-30.4,-18.8],[-5.4,-18.8],[21.6,-18.8]],.55,D?BONE2:'#c5ccd8');
  if(D&&fx){drip(c,-24,-16.2,2.4,1);drip(c,10,-16.2,3.4,1)}
  c.beginPath();for(const x of[-36,28])sc3_rr(c,x,-44,4.6,23,1.2);sc3_f(c,wood);sc3_s(c,OUT,1.5);c.beginPath();for(const x of[-36,28])sc3_rr(c,x+2.8,-43.4,1.4,22,.6);sc3_f(c,'rgba(40,15,5,.3)');
  sc3_lo(c,[-31.4,-36,-26,-43.4],woodS,2);sc3_lo(c,[28,-36,22.6,-43.4],woodS,2);
  /* the push bar at the back, and the near wheels */
  rr(c,-44.6,-21,8,3.8,1.6);sc3_f(c,woodL);sc3_s(c,OUT,1.2);if(sc3_hi)sc3_e(c,-42.8,-19.1,.7,.7,iron);
  sc3_swheel(c,-22,-WR,WR,rot,D,false);sc3_swheel(c,16,-WR,WR,rot,D,false);
  /* the eave beam, then the roof of planks sloping up to the ridge */
  const ridge=-57,eave=-43.4;
  rr(c,-41,-46,74,4.8,1.4);sc3_f(c,woodS);sc3_s(c,OUT,1.4);
  sc3_p(c,[-46,eave,40,eave,29,ridge,-36,ridge],D?'#6a5a52':'#a8743c',1.8);
  {c.beginPath();for(let i=1;i<10;i++){const u=i/10;c.moveTo(lerp(-46,40,u),eave);c.lineTo(lerp(-36,29,u),ridge)}sc3_s(c,D?'rgba(20,10,10,.5)':'rgba(60,30,8,.45)',1)}
  /* the hides: wet, stitched, pegged down, their legs hanging over the eave */
  const hw=Math.sin(a*1.5)*.6+Math.sin(t*Math.PI)*.4;
  const HS=[[-45,eave+3+hw,-41.4,eave-1.4,-38.6,-50,-35.4,ridge-.4,-17,ridge-.6,-15.8,-50,-18.6,eave-.6,-20,eave+3.8+hw*.8,-24.4,eave+.6,-29,eave+4.8+hw,-33,eave+.6,-38.4,eave+3.6+hw],
    [-15,eave+4.4+hw*.7,-15.8,eave-1.6,-13.6,-50,-14.8,ridge-.4,7,ridge-1,9.4,-50,10.4,eave-.6,11.6,eave+3.6+hw,6,eave+.6,.6,eave+5.2+hw*.9,-4.4,eave+.8,-9.6,eave+4.6+hw],
    [14,eave+4+hw,12.6,eave-.6,10.6,-50,12,ridge-.4,28.4,ridge-.6,31.4,-50,35.6,eave-1.4,39.2,eave+3+hw*.8,33.6,eave+.6,28.6,eave+4.4+hw,23,eave+.8,18,eave+4.6+hw*.7]];
  for(let i=0;i<3;i++){const h=HS[i];sc3_path(c,h);c.closePath();sc3_f(c,hide[i]);
    c.save();c.clip();ell(c,(h[6]+h[8])/2+3,eave+2,15,8);sc3_f(c,hideS);
    if(!D){c.beginPath();c.moveTo(h[4]+3,-50.6);c.quadraticCurveTo((h[4]+h[10])/2,-54.6,h[10]-3,-51);sc3_s(c,'rgba(255,255,255,.34)',1.5);
      c.beginPath();c.moveTo(h[4]+5,-47.4);c.quadraticCurveTo((h[4]+h[10])/2-2,-49.2,h[10]-8,-48);sc3_s(c,'rgba(255,255,255,.18)',1)}
    else{ell(c,(h[4]+h[10])/2+2*i-2,-47+i,4.2,2.6);sc3_f(c,MEAT);ell(c,(h[4]+h[10])/2+2*i-1,-47.4+i,2,1.2);sc3_f(c,MEAT2)}
    c.restore();sc3_path(c,h);c.closePath();sc3_s(c,OUT,1.5)}
  /* stitches where the hides were sewn from scraps */
  if(sc3_hi){c.beginPath();for(const s of[[-26,-54],[-3,-53],[21,-53.4]]){for(let j=0;j<4;j++){const y=s[1]+j*2.1,x=s[0]-j*.5;c.moveTo(x-1.3,y-.5);c.lineTo(x+1.3,y+.5)}c.moveTo(s[0],s[1]-.4);c.lineTo(s[0]-1.6,s[1]+6.4)}sc3_s(c,D?'#2b1418':'#3a2418',.75)}
  /* a handprint in red paint (a bloody one on the dead) */
  if(sc3_hi){c.save();c.translate(25,-48.6);c.rotate(.2);sc3_e(c,0,0,2.3,2,D?'#7a0c10':'#b8322a');c.beginPath();for(const q of[[-1.8,-1.6,-2.6,-4],[-.4,-2,-.6,-4.8],[1,-1.8,1.6,-4.4],[2,-.6,3.6,-1.8]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}sc3_s(c,D?'#7a0c10':'#b8322a',1.15);c.restore()}
  /* pegs pinning the hides' corners */
  sc3_dots(c,[[-41,eave-.2],[-16.6,eave+.2],[11.4,eave],[36,eave-.4],[-35,ridge+1.6],[-15,ridge+1.6],[8,ridge+1.6],[27.4,ridge+1.6]],1.05,D?BONE2:'#5b3a22',.8);
  /* the ridge beam, studded with spikes (bones and a skull on the dead) */
  rr(c,-38.6,ridge-3,69,4.4,2);sc3_f(c,woodS);sc3_s(c,OUT,1.5);sc3_ln(c,[-37,ridge-2,29,ridge-2],D?'rgba(255,255,255,.12)':'rgba(255,235,190,.4)',.9);
  {c.beginPath();for(const x of[-28,-16,-4,8,20]){c.moveTo(x-1.4,ridge-2.6);c.lineTo(x+.6,ridge-7.4);c.lineTo(x+1.4,ridge-2.6);c.closePath()}sc3_f(c,D?BONE:'#c5ccd8');sc3_s(c,OUT,1)}
  if(D)sc3_skull(c,2,ridge-9.6,3.8);
  /* water (blood on the dead) dripping off the hides' legs */
  if(fx){const tips=[[-29,eave+4.8+hw],[.6,eave+5.2+hw*.9],[28.6,eave+4.4+hw],[-20,eave+3.8+hw*.8]];for(let i=0;i<tips.length;i++){const ph=(t+i*.37)%1,x=tips[i][0],y=tips[i][1];
    if(D)drip(c,x,y-.6,1.2+ph*2.2,.9);else{c.fillStyle=`rgba(190,225,255,${.9*(1-ph)})`;ell(c,x,y+ph*ph*14,.75,1.05);c.fill()}}}
  /* a red pennant at the back of the ridge (a black rag on the dead) */
  sc3_lo(c,[-34,ridge-2,-35,ridge-15],D?BONE2:'#5b3a22',1.2,2);c.save();c.translate(-35.4,ridge-15);c.scale(-1,1);flag(c,0,0,(t*Math.PI*2+a*1.5)/5,D?'#2a1416':'#b8322a',10,6);c.restore();
  c.restore();
  /* the goblin at the back, shoulder to the post, hands on the bar */
  {const sa=Math.sin(a*1.5),H=[-54,-10.4-(1-Math.abs(sa))*.7],ln=.82,bar=[-43,-19.4-bump];
    sc3_gLeg(c,H[0]+1,H[1],a*1.5+Math.PI,4.8,5.8,2.2,gskF,null,D);
    const Sh=[H[0]+Math.sin(ln)*9.4,H[1]-Math.cos(ln)*9.4];
    sc3_lo(c,[Sh[0]+.6,Sh[1]-.4,Sh[0]+3.6,Sh[1]+1.6,bar[0]+1.8,bar[1]-1],gskF,2.1);sc3_e(c,bar[0]+1.8,bar[1]-1,1.6,1.6,gskF,1);
    sc3_gLeg(c,H[0],H[1],a*1.5,4.8,5.8,2.2,gsk,pants,D);
    c.save();c.translate(H[0],H[1]);c.rotate(ln);rr(c,-4.4,-10.4,8.8,11.4,4);sc3_f(c,D?RAG:'#a8432f');sc3_s(c,OUT,1.4);rr(c,1.2,-9.8,3,10.4,2.4);sc3_f(c,'rgba(30,10,10,.22)');
    rr(c,-4.6,-2.8,9.2,2.3,1);sc3_f(c,D?'#2a2226':'#3b2a22');sc3_s(c,OUT,1);
    if(D){c.beginPath();c.moveTo(-2.6,-8);c.lineTo(1.6,-7.4);c.moveTo(-2.8,-6);c.lineTo(1.6,-5.4);sc3_s(c,BONE,.9)}else sc3_ln(c,[-3,-9.6,2.6,-3],'rgba(255,240,200,.35)',1);c.restore();
    sc3_gHead(c,Sh[0]+2.4,Sh[1]-4.4,.86,t,{D,helm:1,ph:1.3,m:.5});
    sc3_lo(c,[Sh[0]-.4,Sh[1]+.6,Sh[0]+2.6,Sh[1]+4.4,bar[0]+.2,bar[1]+1.4],gsk,2.4);sc3_e(c,bar[0]+.2,bar[1]+1.4,1.8,1.8,gsk,1)}
  /* the blow: a flash at the head, splinters and dust */
  if(hit>=0&&hit<1&&fx){const q=hit,v=1-q,hx=31+lx+22.6+jolt*1.6,hy=lyB+ly;
    glow(c,hx+2,hy,14+q*10,D?'190,255,140':'255,240,200',.7*v);
    c.save();c.translate(hx,hy);c.beginPath();for(let i=0;i<7;i++){const an=-1.3+i*.43,r0=3+q*6,r1=7+q*14;c.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);c.lineTo(Math.cos(an)*r1,Math.sin(an)*r1)}
    sc3_s(c,D?`rgba(210,255,190,${v})`:`rgba(255,255,235,${v})`,1.6*v+.4);
    for(let i=0;i<5;i++){const an=-1.9+i*.55,d=q*(10+i*3),x=-Math.abs(Math.cos(an))*d*.6,y=Math.sin(an)*d+q*q*16;c.save();c.translate(x,y);c.rotate(i*1.3+q*9);rr(c,-2.2,-.6,4.4,1.2,.4);sc3_f(c,D?BONE2:'#c08a50');sc3_s(c,OUT,.8);c.restore()}
    c.beginPath();for(let i=0;i<4;i++){const x=-2-q*(6+i*3),y=-hy-2-q*(2+i*1.6),r=2+q*4;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.8,0,0,TAU)}sc3_f(c,D?`rgba(96,88,80,${.55*v})`:`rgba(214,190,140,${.6*v})`);
    c.restore()}}

function RAM_ART(c,a,k,t,P,D){c.save();try{sc3_ram(c,+a||0,clamp(+k||0,0,1),+t||0,P||{},!!D)}finally{c.restore()}}
/* ===================== the siege tower =====================
   Drawn with depth like the Rockslinger's far wheel: a point d deep (0 near, 1 far side) moves by (8,-4.5)*d, so the front and the top's inside show. */
const sc3_QX=8,sc3_QY=-4.5;
/* a spoked wheel, heavy and iron-shod (the tower's six) */
function sc3_twheel(c,x,y,r,rot,D,far){c.save();c.translate(x,y);
  sc3_e(c,0,0,r,r,D?'#2a2226':'#3e4556',1.8);
  if(far){sc3_e(c,0,0,2.2,2.2,D?'#4a4040':'#6a7486');c.restore();return}
  sc3_e(c,0,0,r-1.9,r-1.9,D?'#5a4c46':'#8a5a2e');sc3_e(c,0,0,r-3.8,r-3.8,D?'#2a2024':'#4a2e1a',1);
  c.rotate(rot);c.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6,cx=Math.cos(q),cy=Math.sin(q);c.moveTo(cx*1.6,cy*1.6);c.lineTo(cx*(r-2.6),cy*(r-2.6))}
  sc3_s(c,OUT,2.8);sc3_s(c,D?BONE2:'#b07c44',1.4);
  if(sc3_hi){c.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6+.5,px=Math.cos(q)*(r-.9),py=Math.sin(q)*(r-.9);c.moveTo(px+.55,py);c.arc(px,py,.55,0,TAU)}sc3_f(c,D?BONE2:'#c5ccd8')}
  sc3_e(c,0,0,2.6,2.6,D?BONE:'#7c8494',1.1);c.restore();
  if(sc3_hi){c.beginPath();c.arc(x,y,r-.9,Math.PI*1.1,Math.PI*1.5);sc3_s(c,'rgba(255,255,255,.28)',1)}}
/* a goblin's upper body behind a wall: shoulders at (x,y), lean ln; returns near and far shoulder. o as sc3_gHead plus col (the tunic) */
function sc3_gUp(c,x,y,ln,t,o){c.save();c.translate(x,y);c.rotate(ln);rr(c,-4.6,-1.6,9.2,12,4);sc3_f(c,o.col);sc3_s(c,OUT,1.4);if(!o.lo){rr(c,1.2,-1,3.2,11,2.4);sc3_f(c,'rgba(30,10,10,.22)')}
  if(o.D&&!o.lo){c.beginPath();c.moveTo(-2.6,2.4);c.lineTo(1.6,3);c.moveTo(-2.8,4.4);c.lineTo(1.6,5);sc3_s(c,BONE,.9)}c.restore();
  const hx=x+Math.sin(ln)*5.6+1.2,hy=y-Math.cos(ln)*5.6-.6;sc3_gHead(c,hx,hy,o.s||.86,t,o);
  return[[x+Math.cos(ln)*2.6,y+Math.sin(ln)*2.6],[x-Math.cos(ln)*2.2,y-Math.sin(ln)*2.2]]}
/* a goblin arm from the shoulder S to the hand H, the elbow bent down */
function sc3_gArm(c,S,H,col,bend,lw){const q=sc3_ik(S[0],S[1],H[0],H[1],5.4,5.4,bend||-1);sc3_lo(c,[S[0],S[1],q[0],q[1],H[0],H[1]],col,lw||2.3);sc3_e(c,H[0],H[1],1.75,1.75,col,1)}
/* a quad from four points */
function sc3_q4(c,A,B,C,E,col,lw){c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1]);c.lineTo(E[0],E[1]);c.closePath();sc3_f(c,col);if(lw)sc3_s(c,OUT,lw)}

function sc3_tower(c,a,k,t,P,D){sc3_lod(c);const fx=sc3_fx(),QX=sc3_QX,QY=sc3_QY,at=(x,y,d)=>[x+QX*d,y+QY*d];
  const dk=clamp(+P.dropK||0,0,1),de=sc3_ss(dk),
    /* the bridge's angle: upright -PI/2 to level 0, falling faster as it goes, a small bounce when it lands */
    fall=dk<.8?-Math.PI/2*(1-Math.pow(dk/.8,1.7)):-Math.sin((dk-.8)/.2*Math.PI)*.08*(1.2-(dk-.8)/.2);
  const WR=7.6,rot=a*5/12,sway=Math.sin(a*.5)*.012+Math.sin(t*Math.PI)*.004,bump=Math.abs(Math.sin(a*1.5))*.4;
  const wood=D?'#6e5f58':'#9a6a38',woodS=D?'#4e423c':'#6e4824',woodD=D?'#3e3430':'#553820',iron=D?'#5a504c':'#7c8698',ironS=D?'#3e3634':'#5a6476',
    hide=D?['#b9a48f','#a08876','#8c7666']:['#8a5a3a','#76482c','#5e3a24'],gsk=D?ROT:'#84c043',gskF=D?'#55604a':'#6fa63a';
  const BY=-13,TY=-86,xl=y=>-29+(BY-y)/(BY-TY)*6,xr=y=>29-(BY-y)/(BY-TY)*6;
  c.save();c.translate(0,-bump);c.translate(0,-8);c.rotate(sway);c.translate(0,8);
  /* far wheels */
  for(const x of[-20,0,20])sc3_twheel(c,x+QX,-WR+QY+.6,WR,rot,D,true);
  /* ----- the body ----- */
  /* the front face, in shade: plates below, hides above, a slit */
  {const n0=[xr(BY),BY],n1=[xr(-50),-50],n2=[xr(TY),TY];
    sc3_q4(c,n0,at(...n0,1),at(...n1,1),n1,D?'#463c3a':'#4a5262',1.5);sc3_q4(c,n1,at(...n1,1),at(...n2,1),n2,hide[2],1.5);
    if(sc3_hi){c.beginPath();for(const y of[-25,-38]){const p=[xr(y),y],q=at(xr(y),y,1);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])}sc3_s(c,'rgba(20,20,40,.5)',1)}
    const s0=at(xr(-66),-66,.42);rr(c,s0[0],s0[1]-5,2.6,10,1);sc3_f(c,'#140c10');sc3_s(c,OUT,1)}
  /* storey one: planks faced with big riveted iron plates, dented and scorched */
  sc3_q4(c,[xl(-50),-50],[xr(-50),-50],[xr(BY),BY],[xl(BY),BY],woodS,1.6);
  {const PL=[[-27.4,-49,17,11.6,-.02],[-9.4,-48.6,17.6,11.4,.01],[9,-49,17.6,11.6,-.01],[-27.6,-35,14,12,.01],[-12.6,-35.2,19,12.4,-.02],[7.4,-35,20,12,.015],[-28,-21.4,19.6,8,0],[-7.4,-21.6,17,8.2,.01],[10.6,-21.4,17.6,8,-.01]];
    c.beginPath();for(const p of PL){const x0=Math.max(p[0],xl(p[1]+p[3])+.6),x1=Math.min(p[0]+p[2],xr(p[1]+p[3])-.6);sc3_rr(c,x0,p[1],x1-x0,p[3],1.6)}sc3_f(c,iron);sc3_s(c,OUT,1.2);
    c.beginPath();for(const p of PL){const x0=Math.max(p[0],xl(p[1]+p[3])+.6);c.moveTo(x0+1.6,p[1]+1.4);c.lineTo(Math.min(p[0]+p[2],xr(p[1]))-2.4,p[1]+1.4)}sc3_s(c,'rgba(255,255,255,.35)',.9);
    if(sc3_hi){const R=[];for(const p of PL){const x0=Math.max(p[0],xl(p[1]+p[3])+.6),x1=Math.min(p[0]+p[2],xr(p[1]+p[3])-.6);R.push([x0+1.8,p[1]+3.2],[x1-1.8,p[1]+3.2],[x0+1.8,p[1]+p[3]-1.8],[x1-1.8,p[1]+p[3]-1.8])}sc3_dots(c,R,.6,D?'#8a4a2a':'#d9dde5')}
    if(D){c.beginPath();for(const q of[[-12,-30,3.2,2.2],[16,-42,2.4,3],[-20,-17,2.6,1.6]]){c.moveTo(q[0]+q[2],q[1]);c.ellipse(q[0],q[1],q[2],q[3],0,0,TAU)}sc3_f(c,'rgba(138,79,42,.75)')}
    else{c.beginPath();c.ellipse(-17,-42,4,2.6,.3,0,TAU);c.moveTo(19,-28);c.ellipse(16,-28,3,2,0,0,TAU);sc3_f(c,'rgba(30,25,30,.35)');c.beginPath();c.arc(1,-30,2.4,Math.PI*.2,Math.PI*1.1);sc3_s(c,'rgba(20,20,40,.45)',1)}
    rr(c,-1.6,-36.4,3.6,11,1.4);sc3_f(c,'#140c10');sc3_s(c,OUT,1.2);if(fx)sc3_e(c,.2,-31,1,.8,D?'#ff3b2f':'#ffe14d')}
  /* storey two: hides hung from the top, sagging, stitched */
  sc3_q4(c,[xl(TY),TY],[xr(TY),TY],[xr(-50),-50],[xl(-50),-50],woodS,1.6);
  const hs=Math.sin(a*1.5)*.4+Math.sin(t*Math.PI)*.3;
  const HH=[[xl(TY)+1,TY+1,2,TY+.4,3,-62,1.6,-47.6+hs,-3,-50.6,-8,-46+hs,-13,-50,-18,-46.4+hs,-23,-49.6,xl(-48)+.4,-46.6+hs],
    [-2,TY+1,xr(TY)-1,TY+.6,xr(-50)-.6,-47.6+hs,22,-50.6,17,-46+hs,12,-50.2,7,-46.2+hs,2,-49.6,-1,-46.4+hs,-1.4,-62]];
  for(let i=0;i<2;i++){const h=HH[i];sc3_path(c,h);c.closePath();sc3_f(c,hide[i]);c.save();c.clip();ell(c,i?16:-12,-50,16,9);sc3_f(c,D?'rgba(90,20,20,.3)':'rgba(40,15,5,.3)');
    if(!D){c.beginPath();c.moveTo(i?2:-22,-80);c.quadraticCurveTo(i?12:-12,-83,i?22:-4,-79);sc3_s(c,'rgba(255,255,255,.3)',1.4)}else{ell(c,i?14:-14,-66,4,2.6);sc3_f(c,MEAT);ell(c,i?15:-13,-66.4,1.8,1.2);sc3_f(c,MEAT2)}
    c.restore();sc3_path(c,h);c.closePath();sc3_s(c,OUT,1.5)}
  /* a patch sewn over a tear, claw marks of war paint (bloody hands on the dead) */
  sc3_p(c,[-6,-63,4.4,-64.4,5.6,-55,-5,-54.2],D?'#7a6456':'#5a3820',1.3);
  if(sc3_hi){c.beginPath();for(let j=0;j<6;j++){const y=-82+j*5,x=-.6-j*.25;c.moveTo(x-1.4,y-.5);c.lineTo(x+1.4,y+.5)}for(let j=0;j<4;j++){c.moveTo(-6.4+j*3.6,-64.8);c.lineTo(-5.6+j*3.6,-62.4);c.moveTo(-5+j*3.4,-55.8);c.lineTo(-4.6+j*3.4,-53)}sc3_s(c,D?'#2b1418':'#3a2418',.8)}
  c.beginPath();for(let i=0;i<3;i++){c.moveTo(-23+i*2.8,-80+i*.6);c.quadraticCurveTo(-21.6+i*2.8,-74,-23.4+i*2.8,-68)}sc3_s(c,D?'#7a0c10':'#b8322a',1.5);
  /* a slit window with an iron frame, a goblin's eye in it; arrows from the walls stuck in the hides */
  rr(c,-15.6,-77,7,13,1.6);sc3_f(c,iron);sc3_s(c,OUT,1.3);rr(c,-13.6,-75.4,3,10,1.2);sc3_f(c,'#140c10');if(fx)sc3_e(c,-12.1,-71,.9,.75,D?'#ff3b2f':'#ffe14d');
  if(D)sc3_skull(c,12,-67,3.4);
  else{c.save();c.translate(12,-68);c.rotate(.15);sc3_e(c,0,0,4,4.4,'#b8322a');sc3_e(c,0,-.4,1.8,1.9,'#2b2130');sc3_e(c,.5,-.8,.6,.6,'#ffe14d');c.restore()}
  {c.beginPath();for(const q of[[-20,-58,-.35],[19,-79,-.2],[6,-54,-.5]]){c.moveTo(q[0],q[1]);c.lineTo(q[0]-Math.cos(q[2])*8,q[1]-Math.sin(q[2])*8)}sc3_s(c,OUT,2);sc3_s(c,D?BONE2:'#c8a46a',.9);
    c.beginPath();for(const q of[[-20,-58,-.35],[19,-79,-.2],[6,-54,-.5]]){const ex=q[0]-Math.cos(q[2])*8,ey=q[1]-Math.sin(q[2])*8;c.moveTo(ex,ey);c.lineTo(ex-2.4,ey-1.8);c.lineTo(ex-1.2,ey);c.lineTo(ex-2.4,ey+1.8);c.closePath()}sc3_f(c,D?'#8a8070':'#f4ecd6');sc3_s(c,OUT,.6)}
  if(sc3_hi)sc3_dots(c,[[-22,-83.6],[-12,-83.8],[-2,-83.8],[8,-83.8],[18,-83.6]],.9,D?BONE2:'#c5ccd8',.6);
  /* the frame: corner posts, the middle beam */
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*28.4,BY+1);c.lineTo(s*32.6,BY+1);c.lineTo(s*28.4,TY-2);c.lineTo(s*24.2,TY-2);c.closePath()}sc3_f(c,wood);sc3_s(c,OUT,1.6);
  sc3_ln(c,[-27.6,BY-1,-23.8,TY],D?'rgba(255,255,255,.1)':'rgba(255,235,190,.45)',1);
  rr(c,xl(-50)-1.6,-52.4,xr(-50)-xl(-50)+3.2,5,1.4);sc3_f(c,wood);sc3_s(c,OUT,1.5);sc3_ln(c,[xl(-50),-51.2,xr(-50),-51.2],D?'rgba(255,255,255,.1)':'rgba(255,235,190,.45)',.9);
  rr(c,-31,BY-5,62,6,1.6);sc3_f(c,woodS);sc3_s(c,OUT,1.6);
  sc3_dots(c,[[-27,-50],[27,-50],[-27,-15],[27,-15]],1,D?BONE2:'#9aa3b2',.8);
  /* ----- the top: a fighting deck jutting out on brackets ----- */
  const FY=-91;
  /* the far wall's inside, the back wall's inside, the gantry post on the far side */
  sc3_q4(c,at(-28.5,FY,1),at(28.5,FY,1),at(28.5,FY-12,1),at(-28.5,FY-12,1),woodD,1.3);
  sc3_q4(c,[-28.5,FY],at(-28.5,FY,1),at(-28.5,FY-12,1),[-28.5,FY-12],woodS,1.3);
  {const g=at(24,FY,1);rr(c,g[0],g[1]-38,3.6,38,1.2);sc3_f(c,woodS);sc3_s(c,OUT,1.3)}
  /* the banner at the back */
  {const pb=at(-24,FY,.5),px=pb[0],py=pb[1]-44;sc3_lo(c,[px,pb[1],px,py],D?BONE2:'#5b3a22',1.6,2.2);
    const pts=[],n=6,L=23,Hh=14.5;for(let i=0;i<=n;i++){const u=i/n;pts.push([px-u*L,py+2+Math.sin(t*6.2832+u*4)*2.2*u+u*1.6])}
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts)c.lineTo(p[0],p[1]);
    for(let i=n;i>=0;i--){const u=i/n,j=(i%2?2.6:0)*(u>.3?1:0)+(D&&i===2?4:0);c.lineTo(px-u*L,py+2+Hh-u*2.4-j+Math.sin(t*6.2832+u*4+.6)*2.2*u)}
    c.closePath();sc3_f(c,D?'#2a1416':'#b8322a');sc3_s(c,OUT,1.5);
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]+Hh*.66);for(let i=1;i<=n;i++){const u=i/n;c.lineTo(px-u*L,py+2+Hh*.66+Math.sin(t*6.2832+u*4+.3)*2.2*u)}sc3_s(c,D?'rgba(0,0,0,.3)':'rgba(80,10,10,.35)',2.2);
    {const u=.46,ex=px-u*L,ey=py+2+Hh*.42+Math.sin(t*6.2832+u*4+.3)*2.2*u;
      if(D){sc3_e(c,ex,ey,2.4,2,'#7a0c10');c.beginPath();for(const q of[[-1.8,-1.6,-2.6,-4],[-.4,-2,-.6,-4.8],[1,-1.8,1.6,-4.4],[2,-.6,3.6,-1.8]]){c.moveTo(ex+q[0],ey+q[1]);c.lineTo(ex+q[2],ey+q[3])}sc3_s(c,'#7a0c10',1.2)}
      else{c.beginPath();c.moveTo(ex-3.2,ey-1.4);c.lineTo(ex-7.6,ey-4.6);c.lineTo(ex-3.4,ey+.8);c.closePath();c.moveTo(ex+3.2,ey-1.4);c.lineTo(ex+7.6,ey-4.6);c.lineTo(ex+3.4,ey+.8);c.closePath();c.moveTo(ex+3.4,ey);c.ellipse(ex,ey,3.4,3.2,0,0,TAU);sc3_f(c,'#2b2130');
        c.beginPath();c.ellipse(ex-1.2,ey-.4,.9,1,0,0,TAU);c.moveTo(ex+2.1,ey-.4);c.ellipse(ex+1.2,ey-.4,.9,1,0,0,TAU);sc3_f(c,'#ffe14d');sc3_p(c,[ex-1.6,ey+1.8,ex,ey+3.4,ex+1.6,ey+1.8],'#f6efdc')}}
    sc3_e(c,px,py-1.4,1.8,1.8,D?BONE:'#e2b84d',1)}
  /* the archers at the back of the deck: the near one draws and looses on k, the far one holds his draw */
  const pull=k>0&&k<.5?sc3_ss(k/.42):0,rel=k>=.5&&k<.64?(k-.5)/.14:-1,reload=k>=.64?sc3_ss((k-.64)/.3):1,arrowOn=k<.5||k>.9;
  for(const A of[{x:-29,d:.9,far:true,ph:2.1,col:D?RAG2:'#6e4a28',dy:3.4},{x:-15,d:.4,far:false,ph:.4,col:D?RAG:'#a8432f',dy:0}]){
    const b=at(A.x,FY-14.4+A.dy+Math.sin(t*Math.PI+A.ph)*.5,A.d),pl=A.far?.75+Math.sin(t*Math.PI)*.05:pull,o={D,helm:1,far:A.far,ph:A.ph,col:A.col,s:.8,m:A.far?0:pl*.5,lo:A.far};
    const sh=sc3_gUp(c,b[0],b[1],.04,t,o),bx=sh[1][0]+10.2,by=b[1]-1.2,hx=bx-5.2-pl*3.6,hy=by;
    sc3_gArm(c,sh[1],[bx,by],gskF,1,2);
    c.beginPath();c.moveTo(bx-.2,by-8.6);c.quadraticCurveTo(bx+4.2,by,bx-.2,by+8.6);sc3_s(c,OUT,3);sc3_s(c,D?'#6a5a50':'#7a4a22',1.6);
    const sx=rel>=0?bx-.2+Math.sin(rel*Math.PI*5)*1.2*(1-rel):hx;c.beginPath();c.moveTo(bx-.2,by-8.6);c.lineTo(sx,hy);c.lineTo(bx-.2,by+8.6);sc3_s(c,D?'rgba(220,210,190,.85)':'#efe2c4',.6);
    if(A.far||arrowOn){const ax0=A.far?hx:hx-(1-reload)*2;sc3_lo(c,[ax0,hy,bx+6,hy],D?BONE2:'#c8a46a',.8,1);
      c.beginPath();c.moveTo(bx+5.6,hy-1.3);c.lineTo(bx+8.6,hy);c.lineTo(bx+5.6,hy+1.3);c.closePath();c.moveTo(ax0-.4,hy);c.lineTo(ax0+1.8,hy-1.6);c.lineTo(ax0+2.4,hy);c.lineTo(ax0+1.8,hy+1.6);c.closePath();sc3_f(c,D?'#8a7f74':'#d8dee8');sc3_s(c,OUT,.5)}
    if(!A.far&&rel>=0&&fx){c.beginPath();for(const d of[-1.2,0,1.2]){c.moveTo(bx+8+rel*8,hy+d);c.lineTo(bx+16+rel*20,hy+d)}sc3_s(c,D?`rgba(210,255,190,${(1-rel)*.6})`:`rgba(255,255,240,${1-rel})`,.8)}
    sc3_gArm(c,sh[0],[hx,hy+.4],A.far?gskF:gsk,1,2.2)}
  /* the stormers behind the bridge: crouched while it is up, standing as it falls, the first out on it at the end */
  const up=sc3_ss((dk-.15)/.55),out=sc3_ss((dk-.62)/.38);
  {/* the second: a cleaver raised behind his head, yelling */const b=at(7+up*1.4,FY-3.6-up*9+Math.sin(t*Math.PI)*.3,.66),ln=.1+up*.22,o={D,helm:0,ph:3.3,col:D?RAG:'#8a3a2a',s:.84,m:up*.9};
    const sh0=[b[0]-Math.cos(ln)*2.2,b[1]-Math.sin(ln)*2.2],H=[b[0]-3.4+up*1.4,b[1]-9.6-up*2.6];
    c.save();c.translate(H[0],H[1]);c.rotate(-1.75-up*.35+Math.sin(t*Math.PI*2)*.06*up);rr(c,-1,-1,6,2,.8);sc3_f(c,D?'#3a2c22':'#6b4423');sc3_s(c,OUT,.9);
    c.beginPath();c.moveTo(4.4,-1.6);c.lineTo(13,-3.2);c.lineTo(13.6,1.8);c.lineTo(10,3.6);c.lineTo(4.4,2);c.closePath();sc3_f(c,D?'#8a7f74':'#d8dee8');sc3_s(c,OUT,1);
    if(D)sc3_e(c,11.6,1.4,1.4,1,'rgba(140,30,20,.8)');else sc3_ln(c,[5.6,-1.2,12.4,-2.4],'rgba(255,255,255,.7)',.6);c.restore();
    sc3_gArm(c,sh0,H,gskF,1,2);
    const sh=sc3_gUp(c,b[0],b[1],ln,t,o);sc3_gArm(c,sh[0],[b[0]+7.4,b[1]+2.6-up*2],gsk,-1,2.2)}
  {/* the first: a round shield and a spear, crouched on the bridge's root to leap */
    const fp=at(16+out*18,FY,.3),cr=out*2.6,ln=.16+out*.4,sy=fp[1]-15+cr+(1-up)*8.4,x=fp[0];
    if(out>.02){sc3_gLeg(c,x-1.8,fp[1]-8+cr,Math.PI*1.25,3.6,4.9,0,gskF,null,D);sc3_gLeg(c,x+.8,fp[1]-8+cr,Math.PI*1.8,3.6,4.9,0,gsk,D?'#3a3530':'#54412e',D)}
    const o={D,helm:0,ph:4.1,col:D?RAG2:'#4f6a8a',s:.86,m:out*.7};const sh=sc3_gUp(c,x-1.4,sy,ln,t,o);
    const sp=[x+4,sy+3.6],an=-.3+out*.2+(1-up)*-.9;sc3_lo(c,[sp[0]-Math.cos(an)*11,sp[1]-Math.sin(an)*11,sp[0]+Math.cos(an)*14,sp[1]+Math.sin(an)*14],D?'#5a4a40':'#8a5a2c',1.2,2);
    c.save();c.translate(sp[0]+Math.cos(an)*14,sp[1]+Math.sin(an)*14);c.rotate(an);sc3_p(c,[0,-1.9,5.6,0,0,1.9],D?'#8a7f74':'#d8dee8',.9);c.restore();
    sc3_gArm(c,sh[0],sp,gsk,1,2.2);
    const shx=sh[1][0]+5.6,shy=sh[1][1]+3.4;sc3_e(c,shx,shy,4.8,5.4,D?'#4a3a34':'#7a4a2a',1.3);
    if(sc3_hi){c.beginPath();c.moveTo(shx-4.6,shy);c.lineTo(shx+4.6,shy);c.moveTo(shx,shy-5.2);c.lineTo(shx,shy+5.2);sc3_s(c,D?'rgba(0,0,0,.45)':'#b8322a',1.1)}sc3_e(c,shx,shy,1.6,1.6,D?BONE2:'#c5ccd8',.9)}
  /* the deck: its floor, the brackets under it, the near wall of pointed planks, two shields hung on it */
  sc3_q4(c,[28.5,FY+4.6],at(28.5,FY+4.6,1),at(28.5,FY,1),[28.5,FY],woodS,1.2);
  rr(c,-29.5,FY,59,4.6,1.4);sc3_f(c,wood);sc3_s(c,OUT,1.5);
  c.beginPath();for(const x of[-22,-8,6,20]){c.moveTo(x-2.6,FY+4.6);c.lineTo(x+2.6,FY+4.6);c.lineTo(x,FY+9.6);c.closePath()}sc3_f(c,woodS);sc3_s(c,OUT,1.1);
  {c.beginPath();const n=9;for(let i=0;i<n;i++){const x0=-28.5+i*6.33,x1=x0+6.33,tp=FY-12.6-(i%2?0:1.4);c.moveTo(x0,FY);c.lineTo(x0,tp+1.6);c.lineTo(x0+3.16,tp);c.lineTo(x1,tp+1.6);c.lineTo(x1,FY)}
    sc3_f(c,D?'#6a5a52':'#a8743c');sc3_s(c,OUT,1.4);
    c.beginPath();for(let i=1;i<n;i++){c.moveTo(-28.5+i*6.33,FY);c.lineTo(-28.5+i*6.33,FY-10.6)}sc3_s(c,'rgba(40,20,5,.45)',.9);
    rr(c,-29,FY-7.4,58,2.6,1);sc3_f(c,D?'#544640':'#7c5228');sc3_s(c,OUT,1)}
  c.beginPath();for(const s of[-17,-1])c.moveTo(s+4.6,FY-5.6),c.ellipse(s,FY-5.6,4.6,4.6,0,0,TAU);sc3_f(c,D?'#5a1a1a':'#b8322a');sc3_s(c,OUT,1.3);
  if(sc3_hi){c.beginPath();for(const s of[-17,-1]){c.moveTo(s-4.2,FY-7.2);c.lineTo(s+4.2,FY-4)}sc3_s(c,D?'#2b2130':'#f0d48a',1.2)}
  sc3_dots(c,[[-17,FY-5.6],[-1,FY-5.6]],1.6,D?BONE2:'#c5ccd8',.9);
  /* the bridge, hinged at the deck's front: outer face while it stands, the cleated walk as it lies */
  {const F0=[28.5,FY],F1=at(28.5,FY,1),L=35,T=3.6,dx=Math.cos(fall),dy=Math.sin(fall),nx=-dy,ny=dx,Lv=[dx*L,dy*L],Tv=[nx*T,ny*T];
    const tip0=[F0[0]+Lv[0],F0[1]+Lv[1]],tip1=[F1[0]+Lv[0],F1[1]+Lv[1]];
    /* chains from the gantry to the tip */
    const g1=at(25.8,FY-36,1),g0=[25.8,FY-36];
    c.beginPath();for(const C of[[g1,tip1],[g0,tip0]]){const n=Math.max(3,Math.round(Math.hypot(C[1][0]-C[0][0],C[1][1]-C[0][1])/2.3));for(let i=0;i<=n;i++){const u=i/n,sag=Math.sin(u*Math.PI)*de*3,x=lerp(C[0][0],C[1][0],u),y=lerp(C[0][1],C[1][1],u)+sag;c.moveTo(x+1,y);c.ellipse(x,y,1,i%2?.5:1.2,0,0,TAU)}}sc3_s(c,OUT,2);sc3_s(c,D?'#8a4a2a':'#9aa3b2',.9);
    const outer=QX*dy-QY*dx<0;
    if(outer){const A=[F0[0]+Tv[0],F0[1]+Tv[1]],B=[F1[0]+Tv[0],F1[1]+Tv[1]];sc3_q4(c,A,B,[B[0]+Lv[0],B[1]+Lv[1]],[A[0]+Lv[0],A[1]+Lv[1]],D?'#5a4c46':'#8a5a2e',1.5);
      c.beginPath();for(const u of[.18,.5,.82]){c.moveTo(A[0]+Lv[0]*u,A[1]+Lv[1]*u);c.lineTo(B[0]+Lv[0]*u,B[1]+Lv[1]*u)}sc3_s(c,OUT,3.2);sc3_s(c,ironS,1.8);
      const m=[(A[0]+B[0])/2+Lv[0]*.66,(A[1]+B[1])/2+Lv[1]*.66];if(Math.abs(dx)<.5){sc3_e(c,m[0],m[1],3,3.6,D?'#7a0c10':'#b8322a');sc3_e(c,m[0],m[1],1.3,1.5,'#2b2130');sc3_e(c,m[0]+.4,m[1]-.3,.5,.5,'#ffe14d')}}
    else{sc3_q4(c,F0,F1,tip1,tip0,D?'#6a5a52':'#b07c44',1.5);
      c.beginPath();for(const u of[.25,.5,.75]){c.moveTo(F0[0]+(F1[0]-F0[0])*u,F0[1]+(F1[1]-F0[1])*u);c.lineTo(F0[0]+(F1[0]-F0[0])*u+Lv[0],F0[1]+(F1[1]-F0[1])*u+Lv[1])}sc3_s(c,'rgba(40,20,5,.45)',.9);
      c.beginPath();for(const u of[.2,.45,.7,.94]){c.moveTo(F0[0]+Lv[0]*u,F0[1]+Lv[1]*u);c.lineTo(F1[0]+Lv[0]*u,F1[1]+Lv[1]*u)}sc3_s(c,OUT,2.4);sc3_s(c,woodS,1.2)}
    sc3_q4(c,tip0,tip1,[tip1[0]+Tv[0],tip1[1]+Tv[1]],[tip0[0]+Tv[0],tip0[1]+Tv[1]],woodS,1.2);
    /* the near edge, its iron hinge, the hook under the tip */
    sc3_q4(c,F0,tip0,[tip0[0]+Tv[0],tip0[1]+Tv[1]],[F0[0]+Tv[0],F0[1]+Tv[1]],wood,1.5);
    c.save();c.translate(F0[0],F0[1]);c.rotate(fall);c.beginPath();for(const x of[8,L*.5+2,L-5])sc3_rr(c,x-1.2,-.5,2.4,T+1,.5);sc3_f(c,ironS);sc3_s(c,OUT,.8);
    c.beginPath();c.moveTo(L-4.4,T);c.quadraticCurveTo(L-2.4,T+5.4,L+1.8,T+6);c.quadraticCurveTo(L-.8,T+3.4,L-1,T);c.closePath();sc3_f(c,D?BONE:'#c5ccd8');sc3_s(c,OUT,1);
    sc3_e(c,0,T*.5,2.3,2.3,iron,1.1);c.restore();
    /* the near gantry post */
    rr(c,24.2,FY-38,3.4,38,1.2);sc3_f(c,wood);sc3_s(c,OUT,1.3);sc3_e(c,25.9,FY-36,2.6,2.6,iron,1.1);
    if(D&&de>.6&&fx)drip(c,tip0[0]-3,tip0[1]+T+1,2+Math.sin(t*2),1)}
  /* near wheels */
  for(const x of[-20,0,20])sc3_twheel(c,x,-WR,WR,rot,D,false);
  c.restore()}

function SIEGETOWER_ART(c,a,k,t,P,D){c.save();try{sc3_tower(c,+a||0,clamp(+k||0,0,1),+t||0,P||{},!!D)}finally{c.restore()}}

/* ===================== the Siege Lord (drawn live, so every part is kept to a few paths) =====================
   Frames: the feet (world); the torso (origin mid-hips, turned by the lean); the head (origin the neck, turned by hT).
   A hammer pose is the grip (between the hands) and the haft's angle, in the torso frame; the arms reach for the hands. */
const sc3_HIP=34,sc3_HAFT=40,sc3_ARM=16.5;
/* palettes: 0 the living lord, 1 the dead one */
const sc3_LP=[
  {st:'#3c3a48',st2:'#27252f',stL:'#54526a',stH:'#6e6c80',stE:'#9896ac',riv:'#c8c2d8',trim:'#a8241e',trimH:'#e0503a',sk:'#b8805a',sk2:'#8c5636',sk3:'#dca07a',
   fur:'#7a5e48',fur2:'#4e3a2c',fur3:'#a8865e',cloth:'#1e1a22',red:'#b0221c',haft:'#4a3324',horn:'#ece0c4',horn2:'#c4b494',beard:'#5a3a28',brz:'#c99440',eye:'#ffcf3a',eyeRGB:'255,190,60',mail:'#4a4856'},
  {st:'#5a4c46',st2:'#342c2a',stL:'#6e5e56',stH:'#7a6c64',stE:'#94867a',riv:'#9a8a78',trim:'#5a1416',trimH:'#7a2a24',sk:ROT,sk2:ROT2,sk3:ROT3,
   fur:'#4a4038',fur2:'#2e2620',fur3:'#6a5c50',cloth:'#141014',red:'#6a0c10',haft:'#3a2a20',horn:BONE,horn2:BONE2,beard:'#6a6660',brz:'#7a6a4a',eye:'#ff3b2f',eyeRGB:'255,40,30',mail:'#3e3836'}];
/* a tapered horn along a quadratic curve (w0 the width at the root); cut < 1 snaps it off there */
function sc3_horn(c,x0,y0,cx,cy,x1,y1,w0,col,col2,ridges,lw,cut){const n=8,L=[],R=[],e=cut||1;
  for(let i=0;i<=n;i++){const u=i/n*e,v=1-u,x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1,dx=2*v*(cx-x0)+2*u*(x1-cx),dy=2*v*(cy-y0)+2*u*(y1-cy),d=Math.hypot(dx,dy)||1,w=w0*(1-u*.94)*.5;
    L.push(x-dy/d*w,y+dx/d*w);R.push(x+dy/d*w,y-dx/d*w)}
  c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);if(cut){const j=L.length-2;c.lineTo((L[j]+R[j])/2+1,(L[j+1]+R[j+1])/2-1.4)}
  for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();sc3_f(c,col);sc3_s(c,OUT,lw||1.5);
  if(col2){c.beginPath();c.moveTo(R[0],R[1]);for(let i=2;i<R.length;i+=2)c.lineTo((R[i]*2+L[i])/3,(R[i+1]*2+L[i+1])/3);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();sc3_f(c,col2)}
  if(ridges&&sc3_hi){c.beginPath();for(let i=1;i<=ridges;i++){const q=Math.round(i*n*.7/(ridges+1))*2;c.moveTo(L[q],L[q+1]);c.lineTo(R[q],R[q+1])}sc3_s(c,'rgba(43,33,48,.5)',.9)}}
/* several spikes in one path: [x, y, angle, length, width] */
function sc3_spikes(c,S,col,lw){c.beginPath();for(const q of S){const ca=Math.cos(q[2]),sa=Math.sin(q[2]),w=q[4]/2;c.moveTo(q[0]-sa*w,q[1]+ca*w);c.lineTo(q[0]+ca*q[3],q[1]+sa*q[3]);c.lineTo(q[0]+sa*w,q[1]-ca*w);c.closePath()}
  sc3_f(c,col);sc3_s(c,OUT,lw||1.2)}
/* a limb: a tapered capsule from (x0,y0) r0 to (x1,y1) r1, with a shade along its lower side */
function sc3_cap(c,x0,y0,r0,x1,y1,r1){const a=Math.atan2(y1-y0,x1-x0),h=Math.PI/2;c.beginPath();c.arc(x1,y1,r1,a-h,a+h);c.arc(x0,y0,r0,a+h,a+3*h);c.closePath()}
function sc3_limb(c,x0,y0,r0,x1,y1,r1,col,sh,lw){sc3_cap(c,x0,y0,r0,x1,y1,r1);sc3_f(c,col);sc3_s(c,OUT,lw||1.7);
  if(sh){const a=Math.atan2(y1-y0,x1-x0);let nx=-Math.sin(a),ny=Math.cos(a);if(nx+ny*.8<0){nx=-nx;ny=-ny}sc3_cap(c,x0+nx*r0*.45,y0+ny*r0*.45,r0*.5,x1+nx*r1*.45,y1+ny*r1*.45,r1*.5);sc3_f(c,sh)}}
/* an arm from the shoulder S to the hand H (eb bends the elbow: +1 one way, -1 the other); returns the elbow */
function sc3_elbow(S,H,eb){const dx=H[0]-S[0],dy=H[1]-S[1],d=Math.min(Math.hypot(dx,dy),sc3_ARM*2-.1)||.1,h=Math.sqrt(Math.max(0,sc3_ARM*sc3_ARM-d*d/4)),ux=dx/d,uy=dy/d;
  return[S[0]+ux*d/2-uy*h*eb,S[1]+uy*d/2+ux*h*eb]}

/* the poses. rows: [u, grip x, grip y, haft angle, lean, crouch, haft foreshortening, near elbow, far elbow, ease] */
const sc3_LREST=[10,-18,1,0,0,1,1,1];
const sc3_LSLAM=[[0,...sc3_LREST,0],[.14,12,-26,.2,-.03,1.5,1,1,1,2],[.32,16,-42,-1.3,-.1,-1,1,1,1,0],[.5,0,-56,-2.5,-.16,-2.5,1,1,-1,2],[.66,14,-40,-.9,.06,2,1,1,1,1],[.78,24,-14,.8,.24,7.5,1,1,1,1],[1,24,-14.6,.78,.22,7,1,1,1,0]];
const sc3_LSWING=[[0,...sc3_LREST,0],[.3,-14,-22,2.9,-.14,2.5,1,1,1,2],[.5,14,-20,1.35,.08,4.5,.42,1,1,1],[.62,20,-24,.12,.2,4,1,1,1,0],[.8,14,-26,-.4,.1,2,1,1,1,0],[1,...sc3_LREST,0]];
const sc3_LROAR=[24,-27,-.4,-.2,-1.5,1,1,1];

function sc3_lord(c,a,k,t,P,D){sc3_lod(c);const fx=sc3_fx(),M=D?1:0,pal=sc3_LP[M];
  const slam=clamp(+P.slamK||0,0,1),roar=clamp(+P.roarK||0,0,1),rage=clamp(+P.rageK||0,0,1);
  /* the pose: a slam, a swing, or the stride, with the roar blended over it */
  let b=slam>0?sc3_kf(slam,sc3_LSLAM):k>0?sc3_kf(k,sc3_LSWING):sc3_LREST.slice();
  const ws=Math.sin(a),wc=Math.cos(a),busy=slam>0||k>0;
  if(!busy){b[0]+=ws*1.2;b[1]+=Math.abs(ws)*1.4+Math.sin(t*1.7)*.4;b[2]+=ws*.13+Math.sin(t*1.7)*.02}
  const rA=sc3_ss(roar/.16)*(1-sc3_ss((roar-.84)/.16));for(let i=0;i<8;i++)b[i]=lerp(b[i],sc3_LROAR[i],rA);
  const rise=busy?0:Math.pow(Math.abs(ws),.7)*2.6,crouch=b[4],lean=b[3]+ws*.025+(D?.04:0)+(rA>.1?Math.sin(t*41)*.01*rA:0);
  const hipY=-sc3_HIP+crouch-rise;
  /* aim the haft so the head lands on the ground (the slam's last frames) */
  let ps=b[2];const aim=slam>.66?sc3_ss((slam-.66)/.12)*(1-rA):0;
  if(aim>0){const cs=Math.cos(lean),sn=Math.sin(lean),gwy=sn*b[0]+cs*b[1]+hipY,wa=Math.asin(clamp((-12-gwy)/sc3_HAFT,-1,1));ps=lerp(ps,wa-lean,aim)}
  const fsh=b[5],gx=b[0],gy=b[1],ux=Math.cos(ps),uy=Math.sin(ps),HL=sc3_HAFT*fsh;
  const hN=[gx+ux*5.6*fsh,gy+uy*5.6*fsh],hF=[gx-ux*5.6*fsh,gy-uy*5.6*fsh],hC=[gx+ux*HL,gy+uy*HL];
  const behind=k>.06&&k<.42&&slam<=0;
  const S={t,a,D,M,pal,rA,rage,ps,fsh,lean,fx};
  c.save();c.lineJoin='round';c.lineCap='round';
  const mW=c.getTransform();
  /* ----- torso frame ----- */
  c.translate(0,hipY);c.rotate(lean);const mT=c.getTransform();
  const br=Math.sin(t*1.9)*.5,SN=[10,-40-br],SF=[-17,-42-br];
  sc3_banner(c,S);
  if(behind)sc3_hammer(c,S,gx,gy);
  /* the far arm's upper half and the far pauldron, behind the body */
  const eF=sc3_elbow(SF,hF,b[7]);sc3_limb(c,SF[0],SF[1],7,eF[0],eF[1],6,pal.sk2,null,1.7);
  sc3_pauldron(c,S,SF[0]-1,SF[1]-1,.86,true);
  if(behind)sc3_forearm(c,S,eF,hF,true);
  /* ----- the legs, in the feet frame ----- */
  c.setTransform(mW);
  {const drag=D?.6:1,fl=[-7-10*wc*drag,Math.max(0,ws)*5*(D?.4:1)],nl=[7+10.5*wc,Math.max(0,-ws)*5];
    if(slam>.7){fl[0]=-9;fl[1]=0;nl[0]=12;nl[1]=0}
    sc3_lleg(c,S,-6,hipY+1,fl[0],fl[1],true);sc3_lleg(c,S,6,hipY+2,nl[0],nl[1],false)}
  c.setTransform(mT);
  sc3_ltorso(c,S);
  if(!behind)sc3_forearm(c,S,eF,hF,true);
  sc3_fur(c,S);
  /* the near upper arm, the near pauldron over it */
  const eN=sc3_elbow(SN,hN,b[6]);sc3_limb(c,SN[0],SN[1],7.6,eN[0],eN[1],6.6,pal.sk,pal.sk2,1.8);
  if(!D&&sc3_hi)sc3_ln(c,[lerp(SN[0],eN[0],.35)-1.4,lerp(SN[1],eN[1],.35)-1,lerp(SN[0],eN[0],.6)+1.2,lerp(SN[1],eN[1],.6)+1.4],pal.sk2,1.1);
  if(D){const m=[lerp(SN[0],eN[0],.55),lerp(SN[1],eN[1],.55)];sc3_e(c,m[0],m[1],3,2.2,MEAT,1);sc3_ln(c,[m[0]-1.8,m[1],m[0]+1.8,m[1]],BONE2,1.2)}
  sc3_pauldron(c,S,SN[0]+1,SN[1]-1.6,1,false);
  /* the head, sunk forward between the shoulders */
  {const hT=-.55*rA+(slam>0?b[3]*.3:0)+Math.sin(t*1.9)*.02+(D?.06+Math.sin(t*1.3)*.04:0);
    c.save();c.translate(16,-41-br-rA*1.6);c.rotate(hT);const jaw=Math.max(rA,slam>.76&&slam<.95?.45:0,k>.44&&k<.62?.35:0)+.04+.04*Math.sin(t*2.2)+(D?.18:0);
    sc3_lhead(c,S,jaw);const mH=c.getTransform();c.restore();
    S.mH=mH}
  if(!behind)sc3_hammer(c,S,gx,gy);
  sc3_forearm(c,S,eN,hN,false);
  /* the roar: rings from the mouth */
  if(rA>.05&&fx){c.save();c.setTransform(S.mH);for(let i=0;i<3;i++){const ph=(t*2.4+i/3)%1,r=6+ph*26;c.beginPath();c.arc(20,-2,r,-.9,.8);sc3_s(c,D?`rgba(255,120,110,${(1-ph)*.8*rA})`:`rgba(255,246,220,${(1-ph)*.85*rA})`,2.6*(1-ph)+.6)}c.restore()}
  /* the head of the hammer in the feet frame (for the slam's burst and the swing's smear) */
  const cs=Math.cos(lean),sn=Math.sin(lean),hw=[cs*hC[0]-sn*hC[1],sn*hC[0]+cs*hC[1]+hipY];
  c.setTransform(mW);
  if(k>.36&&k<.66&&slam<=0&&fx)sc3_smear(c,S,a,t,k);
  if(slam>=.77&&fx)sc3_burst(c,S,(slam-.77)/.23,hw[0]+6);
  /* clanking: a glint on the plates as each foot comes down */
  if(a&&!busy&&fx&&Math.abs(ws)<.2){const f=1-Math.abs(ws)/.2,x=wc>0?24:-20,y=hipY+12;c.beginPath();for(const q of[[.2,-1],[1,-.5],[1,.4]]){c.moveTo(x+q[0]*2.2,y+q[1]*2.2);c.lineTo(x+q[0]*5,y+q[1]*5)}sc3_s(c,`rgba(255,255,240,${.85*f})`,1)}
  c.restore()}

/* the war banner on his back: a pole with a crossbar, black cloth with a red border and a red siege tower, a skull finial. Torso frame */
function sc3_banner(c,S){const {t,a,D,pal,rA}=S,px=-21,top=-88,cb=-83;
  sc3_lo(c,[px+1,-20,px-3,top],D?'#3a2a20':'#4a3324',2,2.6);
  /* the cloth hangs from the bar and streams back: more as he strides, wildly when he roars */
  const amp=1.4+Math.abs(Math.sin(a))*1+rA*5.6,fq=t*(3.6+rA*6),pull=rA*13+Math.abs(Math.sin(a))*1.6,W=27,Hh=34,n=5;
  const X=(u,v)=>px-3-W/2+u*W-pull*v*v+Math.sin(fq+v*3.4+u*1.2)*amp*v,Y=(u,v)=>cb+1+v*Hh+Math.sin(fq*1.3+u*3)*amp*.35*v-pull*.25*v*v*u;
  const edge=[];for(let i=0;i<=n;i++)edge.push(X(0,i/n),Y(0,i/n));
  const tail=D?[[1,1],[.82,.86],[.66,1.04],[.5,.78],[.3,.98],[.14,.8],[0,1]]:[[1,1],[.75,1],[.5,.8],[.25,1],[0,1]];
  c.beginPath();c.moveTo(X(0,0),Y(0,0));c.lineTo(X(1,0),Y(1,0));for(let i=1;i<=n;i++)c.lineTo(X(1,i/n),Y(1,i/n));for(const q of tail)c.lineTo(X(q[0],q[1]),Y(q[0],q[1]));for(let i=n;i>=0;i--)c.lineTo(edge[i*2],edge[i*2+1]);
  c.closePath();sc3_f(c,pal.cloth);sc3_s(c,OUT,1.7);
  /* the red border, the sign: a siege tower on wheels with its bridge out */
  c.beginPath();c.moveTo(X(.1,.05),Y(.1,.05));for(let i=0;i<=4;i++)c.lineTo(X(.1,.05+i*.2),Y(.1,.05+i*.2));c.moveTo(X(.9,.05),Y(.9,.05));for(let i=0;i<=4;i++)c.lineTo(X(.9,.05+i*.2),Y(.9,.05+i*.2));
  sc3_s(c,pal.red,1.5);
  {const cx=X(.5,.48),cy=Y(.5,.48),sk=(X(.5,.6)-X(.5,.36))/8;c.save();c.translate(cx,cy);c.transform(1,0,sk,1,0,0);
    const T=[-4.6,8,4.6,8,3.6,-4.6,4.6,-4.6,4.6,-7.6,2.6,-7.6,2.6,-6,.9,-6,.9,-7.6,-.9,-7.6,-.9,-6,-2.6,-6,-2.6,-7.6,-4.6,-7.6,-4.6,-4.6,-3.6,-4.6];
    c.beginPath();c.moveTo(T[0],T[1]);for(let i=2;i<T.length;i+=2)c.lineTo(T[i],T[i+1]);c.closePath();c.moveTo(4.6,-2.6);c.lineTo(9.6,-2.6);c.lineTo(9.6,-1);c.lineTo(4.6,-1);c.closePath();
    for(const x of[-2.6,2.6]){c.moveTo(x+1.9,9.4);c.arc(x,9.4,1.9,0,TAU)}sc3_f(c,D?'#5a0a0e':pal.red);
    c.beginPath();c.moveTo(-.9,4);c.lineTo(-.9,1);c.arc(0,1,.9,Math.PI,0);c.lineTo(.9,4);c.closePath();sc3_f(c,pal.cloth);
    if(S.rage>0&&S.fx)glow(c,0,0,14,D?'255,40,30':'255,90,40',.35*S.rage);c.restore()}
  if(D&&sc3_hi){c.beginPath();for(const q of[[.3,.3,2.2],[.7,.7,1.8],[.2,.78,1.4]]){const x=X(q[0],q[1]),y=Y(q[0],q[1]);c.moveTo(x+q[2],y);c.ellipse(x,y,q[2],q[2]*1.2,0,0,TAU)}sc3_f(c,'#0a0608');
    drip(c,X(.56,.6),Y(.56,.6),2.6+Math.sin(t*2)*.8,1)}
  /* the crossbar, its tassels, the skull on the top */
  sc3_lo(c,[px-3-W/2-1.6,cb,px-3+W/2+1.6,cb],D?'#3a2a20':'#5b3a22',2,2.4);
  if(sc3_hi){const sw=Math.sin(t*2.6+a*.5)*1.2-pull*.18;c.beginPath();for(const s of[-1,1]){const x=px-3+s*(W/2+1.6);c.moveTo(x,cb);c.quadraticCurveTo(x+sw*.5,cb+4,x+sw,cb+7)}sc3_s(c,OUT,2.4);sc3_s(c,pal.red,1.2)}
  sc3_spikes(c,[[px-3,top-3.6,-Math.PI/2-.04,7,3.4]],D?'#6a5a4a':'#c5ccd8',1.1);
  sc3_skull(c,px-3,top-.4,3.8)}

/* a plated leg from the hip (hx,hy) to the foot at fx (lift off the ground), the knee bent forward; feet frame */
function sc3_lleg(c,S,hx,hy,fx,lift,far){const {pal,D}=S,ay=-8-lift,k=sc3_ik(hx,hy,fx,ay,18,17,1),st=far?pal.st2:pal.st,sh=far?null:'rgba(10,8,20,.3)';
  /* the thigh, in mail */
  sc3_limb(c,hx,hy,8.4,k[0],k[1],6.8,far?'#2e2c36':pal.mail,null,1.7);
  /* the greave */
  sc3_limb(c,k[0],k[1],6.4,fx,ay,5.4,st,sh,1.7);
  if(!far&&sc3_hi)sc3_ln(c,[lerp(k[0],fx,.15)+2.4,lerp(k[1],ay,.15),lerp(k[0],fx,.8)+2,lerp(k[1],ay,.8)],'rgba(255,255,255,.22)',1.3);
  if(D&&far){sc3_ln(c,[lerp(k[0],fx,.3),lerp(k[1],ay,.3),lerp(k[0],fx,.7),lerp(k[1],ay,.7)],BONE2,2.2);sc3_e(c,lerp(k[0],fx,.5)+2,lerp(k[1],ay,.5),2.4,3,MEAT)}
  /* the sabaton: a heavy iron boot with a toe cap */
  const by=-lift;c.beginPath();c.moveTo(fx-7,by-10);c.lineTo(fx+4,by-10.4);c.quadraticCurveTo(fx+13.6,by-7.6,fx+14.4,by);c.lineTo(fx-8,by);c.closePath();sc3_f(c,far?'#1e1c24':pal.st2);sc3_s(c,OUT,1.7);
  if(!far&&sc3_hi){c.beginPath();c.moveTo(fx+3,by-9);c.lineTo(fx+6.6,by-1);c.moveTo(fx+8,by-7.2);c.lineTo(fx+10.4,by-1);sc3_s(c,'rgba(255,255,255,.16)',1.1)}
  sc3_ln(c,[fx-7.4,by-1.4,fx+13.8,by-1.4],OUT,3);
  /* the knee cop with a spike */
  sc3_spikes(c,[[k[0]+5.6,k[1]-.6,-.2,6.4,3.6]],far?'#6e6c80':pal.stE,1.1);sc3_e(c,k[0]+1.2,k[1],5.8,5,far?pal.st2:pal.stH,1.6)}

/* the body: the plate skirt, the great bare gut under a breastplate, the belt, the red tabard with the sign, the banner's strap. Torso frame */
function sc3_ltorso(c,S){const {pal,D,t,a}=S,sw=Math.sin(a)*.07+Math.sin(t*1.6)*.02;
  /* mail under the skirt, then two tassets that swing with the stride */
  c.beginPath();c.moveTo(-21,-4);c.lineTo(23,-4);c.lineTo(22,14);c.quadraticCurveTo(0,17,-21,13);c.closePath();sc3_f(c,pal.mail);sc3_s(c,OUT,1.6);
  if(sc3_hi){c.beginPath();for(let r=0;r<2;r++){const y=10+r*3;for(let x=-19+(r%2)*2;x<21;x+=4){c.moveTo(x-2,y);c.quadraticCurveTo(x,y+2.2,x+2,y)}}sc3_s(c,'rgba(0,0,0,.35)',.9)}
  for(const q of[[-12,1,-sw],[11,0,sw]]){c.save();c.translate(q[0],-3);c.rotate(q[2]);
    c.beginPath();c.moveTo(-11,0);c.lineTo(11,0);c.lineTo(10,14);c.quadraticCurveTo(0,17,-10,14);c.closePath();sc3_f(c,q[1]?pal.st2:pal.stL);sc3_s(c,OUT,1.6);
    if(sc3_hi){c.beginPath();c.moveTo(-10.4,7);c.quadraticCurveTo(0,9.4,10.4,7);sc3_s(c,OUT,1.3)}c.beginPath();c.moveTo(-9.6,14.4);c.quadraticCurveTo(0,17.6,9.6,14.4);sc3_s(c,pal.trim,1.8);c.restore()}
  /* the gut: bare, huge, hanging over the belt (split and stitched on the dead, ribs in the hole) */
  const gut=()=>{c.beginPath();c.moveTo(-22,-7);c.bezierCurveTo(-28,-14,-29,-24,-25,-31);c.lineTo(24,-35);c.bezierCurveTo(33,-29,36,-16,31,-8);c.quadraticCurveTo(25,-2,12,-3.4);c.quadraticCurveTo(-6,-2,-22,-7);c.closePath()};
  gut();sc3_f(c,pal.sk);c.save();gut();c.clip();
  c.beginPath();c.ellipse(31,-9,12,15,0,0,TAU);c.moveTo(-19,-14);c.ellipse(-25,-14,6,14,0,0,TAU);sc3_f(c,pal.sk2);ell(c,17,-22,9,5.6);sc3_f(c,pal.sk3);ell(c,20,-20.6,8,4.8);sc3_f(c,pal.sk);
  if(!D){if(sc3_hi){c.beginPath();c.arc(22,-13,1.3,Math.PI*.1,Math.PI*.9);c.moveTo(4,-26);c.lineTo(10,-17);c.moveTo(5.6,-22.6);c.lineTo(8,-23.6);c.moveTo(7,-20);c.lineTo(9.4,-21);sc3_s(c,pal.sk2,1.1)}
    c.beginPath();for(let i=0;i<3;i++){c.moveTo(-19+i*2.6,-26+i*.3);c.lineTo(-17+i*2.6,-19+i*.4)}sc3_s(c,'rgba(170,40,30,.8)',1.3)}
  else{const hole=[8,-30,14,-28,13,-23,17,-19,12,-15,6,-16,2,-21,4,-26];sc3_p(c,hole,'#2a0609',1.4);if(S.fx)glow(c,10,-22,10,'255,40,30',.35+.2*Math.sin(t*3));
    c.beginPath();for(const y of[-27,-23,-19]){c.moveTo(4,y);c.quadraticCurveTo(9,y+2,14,y)}sc3_s(c,OUT,2.6);sc3_s(c,BONE,1.4);
    c.beginPath();for(let i=0;i<4;i++){const y=-29+i*4;c.moveTo(-2-i,y-1.4);c.lineTo(3-i,y+1.4)}sc3_s(c,'#1a1012',1);
    c.beginPath();for(const q of[[-16,-20,2.4],[24,-12,1.8],[-6,-10,1.6]]){c.moveTo(q[0]+q[2],q[1]);c.arc(q[0],q[1],q[2],0,TAU)}sc3_f(c,'#c9d86a')}
  c.restore();gut();sc3_s(c,OUT,2.1);
  /* the breastplate over the chest, cut away over the gut, trimmed red */
  const cp=()=>{c.beginPath();c.moveTo(-24,-25);c.bezierCurveTo(-30,-35,-26,-45,-18,-48);c.quadraticCurveTo(-2,-53,14,-49);c.bezierCurveTo(22,-47,29,-41,29,-32);c.quadraticCurveTo(27,-28,20,-27.4);c.lineTo(13,-22);c.lineTo(7,-27.6);c.quadraticCurveTo(-9,-29,-24,-25);c.closePath()};
  cp();sc3_f(c,pal.st);c.save();cp();c.clip();ell(c,26,-30,12,9);sc3_f(c,'rgba(8,4,20,.35)');
  c.beginPath();c.moveTo(-22,-30);c.quadraticCurveTo(-24,-42,-14,-46.4);c.quadraticCurveTo(0,-49.6,14,-46.6);sc3_s(c,pal.stH,1.8);
  if(D){ell(c,-8,-36,3.6,2.4);sc3_f(c,'rgba(138,79,42,.65)');ell(c,18,-40,2.4,3);sc3_f(c,'rgba(138,79,42,.65)')}c.restore();
  cp();sc3_s(c,OUT,2.1);
  c.beginPath();c.moveTo(-23,-25.6);c.quadraticCurveTo(-9,-29.6,7,-28.2);c.lineTo(13,-22.8);c.lineTo(20,-28);c.quadraticCurveTo(26.4,-28.6,28.4,-32);sc3_s(c,OUT,4);sc3_s(c,pal.trim,2.1);
  sc3_spikes(c,[[13,-38,-.15,5.2,3.6]],pal.stE,1.1);
  /* the belt under the gut, its buckle */
  c.beginPath();c.moveTo(-23,-9);c.quadraticCurveTo(0,-4,24,-6);c.lineTo(23.4,1);c.quadraticCurveTo(0,2.6,-22,-1.6);c.closePath();sc3_f(c,D?'#2e2420':'#4a3024');sc3_s(c,OUT,1.6);
  rr(c,13,-8,9,9,2);sc3_f(c,pal.brz);sc3_s(c,OUT,1.4);
  if(sc3_hi)sc3_dots(c,[[-18,-30],[-10,-31.6],[-2,-31.6],[22,-31],[-16,-43],[-6,-46],[4,-47],[-18,-4.6],[-11,-3],[-4,-2.2],[4,-2],[17.5,-3.5]],.85,pal.riv);
  /* the red tabard hanging from the belt, the black tower on it */
  {const fl=Math.sin(a)*1.6+Math.sin(t*2.2)*.7;c.beginPath();c.moveTo(0,-2);c.lineTo(12,-2.4);c.quadraticCurveTo(12.4+fl*.3,8,11.6+fl,19);c.lineTo(9+fl,16.4);c.lineTo(6.4+fl*.95,19.6);c.lineTo(3.8+fl*.9,16.6);c.lineTo(1.2+fl*.8,19);c.quadraticCurveTo(-.2+fl*.3,8,0,-2);c.closePath();
    sc3_f(c,D?'#4a0b10':pal.red);sc3_s(c,OUT,1.5);if(sc3_hi)sc3_ln(c,[9.4,0,9+fl*.7,15],'rgba(0,0,0,.25)',1.6);
    if(sc3_hi){c.save();c.translate(6+fl*.4,7.6);c.scale(.66,.66);const T=[-4.4,7,4.4,7,3.4,-4,4.4,-4,4.4,-7,2.2,-7,2.2,-5.4,-2.2,-5.4,-2.2,-7,-4.4,-7,-4.4,-4,-3.4,-4];poly(c,T);sc3_f(c,D?'#1a0a0c':pal.cloth);c.restore()}}
  /* the banner's strap over the shoulder, across the plate */
  c.beginPath();c.moveTo(-17,-46);c.quadraticCurveTo(-4,-40,2,-28.4);sc3_s(c,OUT,4.6);sc3_s(c,D?'#2e2420':'#5b3a2a',2.8);if(sc3_hi)sc3_e(c,-5.6,-40.4,2.1,2.1,pal.brz,1.1);
  if(D&&S.fx)drip(c,12,-15,3+Math.sin(t*1.8)*1.2,1.2)}

/* the fur mantle over the shoulders, its tufts ragged (mangy on the dead). Torso frame */
function sc3_fur(c,S){const {pal,t,D}=S,w=Math.sin(t*2.2)*.5;
  const top=[[-27,-36],[-28,-44],[-22,-51],[-12,-56],[0,-57],[11,-54],[18,-48],[22,-42]];
  c.beginPath();c.moveTo(top[0][0],top[0][1]);for(let i=1;i<top.length;i++){const p=top[i],q=top[i-1];c.quadraticCurveTo((p[0]+q[0])/2-(p[1]-q[1])*.25,(p[1]+q[1])/2+(p[0]-q[0])*.25,p[0],p[1])}
  const bot=D?[[18,-39],[14,-42.6],[11,-38],[6,-42.4],[1,-38.6],[-4,-43],[-9,-38.4],[-14,-42],[-19,-34.6],[-23,-39],[-26,-31]]:[[19,-39],[15,-41.6],[12,-38.4],[8,-41.6],[4,-38],[0,-41.4],[-4,-37.6],[-8,-41],[-12,-37],[-16,-40.4],[-20,-34],[-24,-37.4],[-27,-31]];
  for(const p of bot)c.lineTo(p[0],p[1]+w*.3);c.closePath();sc3_f(c,pal.fur);sc3_s(c,OUT,1.8);
  /* tufts of lighter fur along the top, shade in the folds */
  c.beginPath();for(const q of[[-24,-46,-20,-50.4,-17,-47],[-14,-53.6,-9,-56,-6,-52.6],[-2,-55.6,3,-56.4,6,-53],[9,-53,13,-53,14,-49.4]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5]);c.quadraticCurveTo((q[0]+q[4])/2,q[5]+2.4,q[0],q[1])}sc3_f(c,pal.fur3);
  if(sc3_hi){c.beginPath();for(const q of[[-20,-42,-17,-37],[-10,-47,-8,-41],[2,-49,3,-42],[12,-46,12,-41]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}sc3_s(c,pal.fur2,1.2)}}

/* a pauldron: a dome of plate with three spikes and two lames under it, trimmed red. (x,y) its middle; torso frame */
function sc3_pauldron(c,S,x,y,s,far){const {pal,D}=S;c.save();c.translate(x,y);c.scale(s,s);c.rotate(far?-.15:.12);
  const st=far?pal.st2:pal.st;
  sc3_spikes(c,D&&!far?[[-6,-8,-1.95,10,5],[1.6,-10.4,-1.45,6,4.6],[8.6,-6.4,-.95,9.6,4.6]]:[[-6,-8,-1.95,10,5],[1.6,-10.4,-1.45,11.6,5],[8.6,-6.4,-.95,9.6,4.6]],far?'#8a879a':pal.stE,1.3);
  if(!far){c.beginPath();c.moveTo(-12,6);c.quadraticCurveTo(1,14,14,6.4);c.lineTo(13,11);c.quadraticCurveTo(1,18,-11,10.6);c.closePath();sc3_f(c,pal.st2);sc3_s(c,OUT,1.5)}
  const pl=()=>{c.beginPath();c.moveTo(-13,6.4);c.bezierCurveTo(-14,-5,-6,-11.6,2,-11.4);c.bezierCurveTo(10,-11,15.4,-5,15,6);c.quadraticCurveTo(1,10.6,-13,6.4);c.closePath()};
  pl();sc3_f(c,st);sc3_s(c,OUT,2);
  if(!far){c.save();pl();c.clip();ell(c,10,6,11,9);sc3_f(c,'rgba(8,4,20,.35)');ell(c,-4,-6,6,3);sc3_f(c,'rgba(255,255,255,.2)');if(D){ell(c,3,-2,4,2.6);sc3_f(c,'rgba(138,79,42,.6)')}c.restore();
    c.beginPath();c.moveTo(-12.4,6);c.quadraticCurveTo(1,10.4,14.6,5.6);sc3_s(c,OUT,4);sc3_s(c,pal.trim,2.1);
    if(sc3_hi)sc3_dots(c,[[-8,6.4],[-2,7.8],[4.4,7.8],[10,6.6],[1.6,-2.6]],.9,pal.riv)}
  c.restore()}

/* the forearm from the elbow E to the hand H: a spiked vambrace and a big fist (it grips the haft) */
function sc3_forearm(c,S,E,H,far){const {pal,D}=S,sk=far?pal.sk2:pal.sk;
  sc3_limb(c,E[0],E[1],6.4,H[0],H[1],5.6,sk,far?null:pal.sk2,1.7);
  const ux=H[0]-E[0],uy=H[1]-E[1],l=Math.hypot(ux,uy)||1,nx=-uy/l,ny=ux/l,p0=[E[0]+ux*.32,E[1]+uy*.32],p1=[E[0]+ux*.82,E[1]+uy*.82];
  c.beginPath();c.moveTo(p0[0]+nx*7,p0[1]+ny*7);c.lineTo(p1[0]+nx*6.2,p1[1]+ny*6.2);c.lineTo(p1[0]-nx*6.2,p1[1]-ny*6.2);c.lineTo(p0[0]-nx*7,p0[1]-ny*7);c.closePath();sc3_f(c,far?pal.st2:pal.st);sc3_s(c,OUT,1.6);
  if(!far||sc3_hi){c.beginPath();c.moveTo(p1[0]+nx*6.2,p1[1]+ny*6.2);c.lineTo(p1[0]-nx*6.2,p1[1]-ny*6.2);sc3_s(c,OUT,3.4);sc3_s(c,pal.trim,1.6)}
  if(!far){const o=ny<0?1:-1;sc3_spikes(c,[[lerp(p0[0],p1[0],.35)+nx*6.6*o,lerp(p0[1],p1[1],.35)+ny*6.6*o,Math.atan2(ny*o,nx*o)-.4,5.6,3.4],[lerp(p0[0],p1[0],.75)+nx*6.2*o,lerp(p0[1],p1[1],.75)+ny*6.2*o,Math.atan2(ny*o,nx*o)-.4,5,3.2]],pal.stE,1.1)}
  /* the fist round the haft */
  sc3_e(c,H[0],H[1],6.2,5.8,far?pal.sk2:pal.sk,1.7);
  const ang=Math.atan2(Math.sin(S.ps),Math.cos(S.ps));if(sc3_hi||!far){c.beginPath();for(const d of[-2.6,0,2.6]){const cx=H[0]+Math.cos(ang)*d,cy=H[1]+Math.sin(ang)*d;c.moveTo(cx-Math.sin(ang)*2.2*(far?-1:1),cy+Math.cos(ang)*2.2*(far?-1:1));c.lineTo(cx-Math.sin(ang)*5*(far?-1:1),cy+Math.cos(ang)*5*(far?-1:1))}
  sc3_s(c,OUT,1.1)}
  if(!far){c.save();c.translate(H[0],H[1]);c.rotate(ang);rr(c,-4.4,-6.8,8.8,3.4,1.2);sc3_f(c,pal.st2);sc3_s(c,OUT,1.1);c.restore()}}

/* the war hammer (rust and gore on the dead); torso frame, grip at (gx,gy) */
function sc3_hammer(c,S,gx,gy){const {pal,D,ps,fsh,t}=S;c.save();c.translate(gx,gy);c.rotate(ps);c.scale(fsh,1);
  sc3_lo(c,[-21,0,34,0],pal.haft,4.4,2.6);if(sc3_hi)sc3_ln(c,[-19,-1.1,32,-1.1],'rgba(255,255,255,.16)',1);
  c.beginPath();for(const x of[-12,10,26])sc3_rr(c,x-1.6,-3.2,3.2,6.4,1);sc3_f(c,pal.stH);sc3_s(c,OUT,1);
  /* the head, the spikes on its top and the pommel */
  const L0=31,L1=49,hw=13.5;
  sc3_spikes(c,[[L1-1,0,0,8.4,6],[-24.6,0,Math.PI,4.4,3.4]],pal.stE,1.2);sc3_e(c,-22,0,3.4,3.4,pal.st,1.3);
  rr(c,L0,-hw,L1-L0,hw*2,2.6);sc3_f(c,pal.st);sc3_s(c,OUT,2.1);
  c.save();rr(c,L0,-hw,L1-L0,hw*2,2.6);c.clip();c.fillStyle=sc3_c('rgba(8,4,20,.32)');c.fillRect(L0+10,-hw,10,hw*2);c.fillStyle=sc3_c('rgba(255,255,255,.14)');c.fillRect(L0,-hw,3,hw*2);
  c.fillStyle=sc3_c(D?'#4a0b10':pal.trim);c.fillRect(L0,-3.4,L1-L0,6.8);if(D){c.fillStyle=sc3_c('rgba(138,79,42,.6)');c.fillRect(L0+3,5,6,4);c.fillRect(L0+11,-10,4,5)}c.restore();
  c.beginPath();c.moveTo(L0,-3.4);c.lineTo(L1,-3.4);c.moveTo(L0,3.4);c.lineTo(L1,3.4);sc3_s(c,OUT,1.1);
  /* the striking faces */
  c.beginPath();sc3_rr(c,L0-1.2,-hw-4.4,L1-L0+2.4,5.2,1.6);sc3_rr(c,L0-1.2,hw-.8,L1-L0+2.4,5.2,1.6);sc3_f(c,D?'#6a5e56':'#8e98aa');sc3_s(c,OUT,1.6);
  c.beginPath();c.moveTo(L0+.6,-hw-3);c.lineTo(L1-.6,-hw-3);c.moveTo(L0+.6,hw+.6);c.lineTo(L1-.6,hw+.6);sc3_s(c,D?'rgba(255,255,255,.25)':'#d9dde5',1.1);
  if(sc3_hi)sc3_dots(c,[[L0+3,-hw+3],[L1-3,-hw+3],[L0+3,hw-3],[L1-3,hw-3]],1,pal.riv);
  sc3_e(c,(L0+L1)/2,0,3.2,3.2,pal.brz,1.2);
  if(D){c.beginPath();c.ellipse(L0+5,hw+3,3,1.6,0,0,TAU);sc3_f(c,MEAT);if(S.fx){const p=(t*.9)%1;drip(c,L0+5,hw+4,2+p*3,1.1)}}
  c.restore()}

/* the head: an ogre's tusked underbite, burning eyes, braided beard, horned helm. Head frame: origin the neck, facing right */
function sc3_lhead(c,S,jaw){const {pal,D,t,rA}=S,sk=pal.sk;
  /* the far horn, behind */
  sc3_horn(c,1,-25,-9,-28,-13,-41,7,pal.horn2,null,0,1.5);
  /* the ear, pointed and notched, with a ring */
  c.beginPath();c.moveTo(2,-16);c.lineTo(-9,-21);c.lineTo(-6,-15.6);c.lineTo(-8.6,-13);c.lineTo(1,-9);c.closePath();sc3_f(c,sk);sc3_s(c,OUT,1.4);
  sc3_ln(c,[0,-13.6,-5.6,-17.4],pal.sk2,1.2);if(D)sc3_p(c,[-8.6,-13,-6,-15.6,-9,-21,-6.6,-14],GORE);else if(sc3_hi){c.beginPath();c.arc(-6.8,-12.6,1.4,0,TAU);sc3_s(c,OUT,2);sc3_s(c,pal.brz,1)}
  /* the open mouth */
  if(jaw>.12){c.beginPath();c.moveTo(4,-7);c.lineTo(23,-8);c.lineTo(22,-6+jaw*8);c.quadraticCurveTo(13,-3+jaw*10,5,-5+jaw*5);c.closePath();sc3_f(c,'#3a0d10');sc3_s(c,OUT,1.2);sc3_e(c,14,-5.4+jaw*6.4,4,1.6,'#b3262a')}
  /* the lower jaw, jutting past the face, dropping as he roars */
  c.save();c.translate(3,-5);c.rotate(jaw*.55);c.translate(-3,5);
  /* the beard under the chin, gathered into a braid with a brass ring (grey strings on the dead), swinging */
  {const sw=Math.sin(t*2.4)*.8+Math.sin(S.a)*1-rA*2.4;c.beginPath();c.moveTo(4,1);c.quadraticCurveTo(14,6.6,25,.6);c.quadraticCurveTo(25,7,19,10);
    if(D){c.lineTo(17.6+sw,17);c.lineTo(16,11.6);c.lineTo(13.4+sw,18.6);c.lineTo(12,11);c.lineTo(9+sw*.6,14);c.lineTo(8,8)}
    else{c.quadraticCurveTo(16.6+sw*.4,13,15.6+sw,20);c.lineTo(13.4+sw,20.4);c.quadraticCurveTo(12+sw*.4,13,8,9.6)}c.quadraticCurveTo(4,7,4,1);c.closePath();sc3_f(c,pal.beard);sc3_s(c,OUT,1.5);
    if(sc3_hi){c.beginPath();c.moveTo(9,5.4);c.quadraticCurveTo(12,8,13,11);c.moveTo(15,5.8);c.quadraticCurveTo(16,9,16,11.6);c.moveTo(20,4.4);c.lineTo(19.6,7.6);sc3_s(c,D?'rgba(0,0,0,.35)':'#3a2418',1)}
    if(!D&&sc3_hi){rr(c,12.6+sw*.85,13.6,4.6,2.6,1);sc3_f(c,pal.brz);sc3_s(c,OUT,1)}}
  c.beginPath();c.moveTo(1,-7);c.lineTo(23,-8.4);c.quadraticCurveTo(28.4,-6.6,27,-.6);c.quadraticCurveTo(18,5.6,6,4);c.quadraticCurveTo(-.6,1.6,1,-7);c.closePath();sc3_f(c,sk);sc3_s(c,OUT,1.8);
  ell(c,15,2,8,1.8);sc3_f(c,pal.sk2);if(sc3_hi){ell(c,22,-5,3,1.1);sc3_f(c,pal.sk3)}
  if(D)sc3_p(c,[3,-6.6,8,-7,7.4,-3.4,8.6,1.6,5,2.2],BONE,1.1);
  c.restore();
  /* the face: a heavy brow, a broad flat nose */
  c.beginPath();c.moveTo(0,-8);c.lineTo(0,-19);c.lineTo(19,-19.6);c.quadraticCurveTo(23.6,-17.4,23.4,-14.6);c.quadraticCurveTo(28.4,-13,27.4,-9.4);c.quadraticCurveTo(26,-7,22,-7.6);c.lineTo(5,-6.8);c.quadraticCurveTo(0,-6.8,0,-8);c.closePath();sc3_f(c,sk);sc3_s(c,OUT,1.7);
  ell(c,7,-8.6,6,2.4);sc3_f(c,pal.sk2);ell(c,12,-11.6,4.4,2.2);sc3_f(c,pal.sk3);
  /* the nose, a big flat bulb */
  sc3_e(c,25,-11.4,3.8,3.1,sk,1.4);if(sc3_hi){ell(c,24.2,-12.6,1.8,1);sc3_f(c,pal.sk3)}sc3_e(c,26.6,-9.8,1,.8,OUT);
  if(D){sc3_p(c,[3,-9,5.4,-12,9,-11,9.6,-8.6,6.4,-7.6],BONE,1)}else if(sc3_hi){sc3_ln(c,[19.6,-12,17.4,-8.2],pal.sk2,1.2)}
  /* the tusks, up over the lip from the jaw */
  c.save();c.translate(3,-5);c.rotate(jaw*.55);c.translate(-3,5);sc3_horn(c,11,-7.6,11.6,-11.6,10,-15,4.2,pal.horn,null,0,1.2);sc3_horn(c,21.4,-8.2,23,-12.4,25,-16,4.4,pal.horn,null,0,1.2,D?.55:0);c.restore();
  /* the eye under the brow: small and burning */
  if(D){sc3_e(c,17,-15.4,2.8,2.4,'#140508');if(S.fx)zeye(c,17.2,-15.4,1.3+S.rage*.4)}
  else{if(S.fx)glow(c,16.6,-15.4,7+S.rage*6+rA*3,pal.eyeRGB,.45+.4*S.rage);sc3_p(c,[13,-17,19.6,-16.4,19.2,-13.6,13.6,-14.4],pal.eye,1);sc3_e(c,17.2,-15.2,1,1,'#2b1408')}
  c.beginPath();c.moveTo(11,-17.4);c.quadraticCurveTo(16,-19.4,21.6,-16.4);sc3_s(c,OUT,2.2);
  /* the helm: a dome with a neck guard, a red-trimmed brow band, a crest of spikes, the near horn */
  sc3_spikes(c,[[-1,-28,-2.3,5.4,3.6],[5,-31,-1.85,6.6,3.8],[12,-30.4,-1.35,6,3.6]],pal.stE,1.1);
  const hm=()=>{c.beginPath();c.moveTo(-7.6,-9.4);c.quadraticCurveTo(-8.8,-14,-7.4,-18);c.quadraticCurveTo(-6.6,-31.6,8,-32);c.quadraticCurveTo(21.6,-31.6,24,-21);c.lineTo(24.2,-18.6);c.quadraticCurveTo(14,-20.4,6,-18.6);c.quadraticCurveTo(3.4,-14.6,4.6,-10.6);c.quadraticCurveTo(-1,-8,-7.6,-9.4);c.closePath()};
  hm();sc3_f(c,pal.stL);c.save();hm();c.clip();ell(c,18,-24,9,6);sc3_f(c,'rgba(8,4,20,.32)');ell(c,2,-27,5.6,2.4);sc3_f(c,'rgba(255,255,255,.22)');
  if(D){ell(c,9,-26,3.6,2.2);sc3_f(c,'rgba(138,79,42,.6)')}c.restore();hm();sc3_s(c,OUT,2);
  c.beginPath();c.moveTo(-7.2,-18.4);c.quadraticCurveTo(8,-23.4,24,-19.6);sc3_s(c,OUT,4);sc3_s(c,pal.trim,2.1);
  if(sc3_hi)sc3_dots(c,[[-3,-19.6],[3,-21],[10,-21.6],[17,-21],[-1,-11]],.85,pal.riv);
  sc3_horn(c,11,-26,27,-26,28,-42,8.4,pal.horn,pal.horn2,3,1.7,D?.5:0);
  if(D){c.beginPath();c.moveTo(9,-31.4);c.lineTo(11,-27.6);c.lineTo(9.4,-24.6);sc3_s(c,'#140c10',1.3)}}

/* the swing's smear: where the hammer's head has been, a pale arc (feet frame) */
function sc3_smear(c,S,a,t,k){const u=(k-.36)/.3,al=Math.sin(Math.min(1,u)*Math.PI);
  c.save();c.lineCap='round';c.beginPath();c.ellipse(4,-46,48,11,0,Math.PI*.55,Math.PI*(.55+1.15*Math.min(1,u*1.3)),true);
  sc3_s(c,S.D?`rgba(220,255,200,${.25*al})`:`rgba(255,255,235,${.45*al})`,9);sc3_s(c,S.D?`rgba(220,255,200,${.5*al})`:`rgba(255,255,255,${.8*al})`,2);c.restore()}

/* the slam meets the ground: a flash, rings of shock along the ground, dust, cracks, stones thrown up (q 0..1 after the blow; feet frame) */
function sc3_burst(c,S,q,ix){const D=S.D,v=1-q*.75,big=1.1;
  if(q<.4)glow(c,ix,-8,32*(1-q),D?'190,255,140':'255,240,200',.9*(1-q*2.5));
  c.save();c.beginPath();c.ellipse(ix,0,(10+q*58)*big,(10+q*58)*.28*big,0,0,TAU);sc3_s(c,D?`rgba(210,255,190,${v})`:`rgba(255,250,225,${v})`,4*(1-q)+.8);
  c.beginPath();c.ellipse(ix,0,(5+q*36)*big,(5+q*36)*.28*big,0,0,TAU);sc3_s(c,D?`rgba(140,200,120,${v*.8})`:`rgba(230,200,140,${v*.8})`,2.4*(1-q)+.5);
  /* dust clouds rolling out both ways */
  c.beginPath();for(let i=0;i<8;i++){const s=i%2?1:-1,d=(6+i*4+q*30)*big,x=ix+s*d,y=-3-q*(4+(i%3)*3)-(i>5?4:0),r=3+q*8+(i%3);c.moveTo(x+r,y);c.ellipse(x,y,r,r*.75,0,0,TAU)}
  sc3_f(c,D?`rgba(80,72,66,${.7*v})`:`rgba(206,182,136,${.65*v})`);
  /* cracks in the ground */
  c.beginPath();const s=Math.min(1,q*5);for(const p of[[0,1,9,0,17,1.6,26,.6],[0,1,-8,1.8,-15,.6,-23,1.6],[0,1.4,4,3.6,8,4.8]]){c.moveTo(ix+p[0]*s,p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(ix+p[i]*s,p[i+1])}sc3_s(c,`rgba(30,20,25,${.85*v})`,1.6);
  /* stones and clods */
  for(let i=0;i<6;i++){const an=-Math.PI*(.12+.76*i/5),sp=.6+((i*37)%10)/14,x=ix+Math.cos(an)*sp*q*40,y=-4+Math.sin(an)*sp*q*44+q*q*40;if(y>0)continue;
    c.save();c.translate(x,y);c.rotate(q*7+i);const z=1.1+(i%3)*.4;c.scale(z,z);poly(c,[-2,-1.5,1.5,-2,2.2,1.3,-1.3,1.8]);sc3_f(c,D?(i%2?BONE2:'#3a302c'):(i%2?'#8a7a64':'#5a4a3a'));sc3_s(c,OUT,.9);c.restore()}
  c.restore()}

function SIEGELORD_ART(c,a,k,t,P,D){c.save();try{sc3_lord(c,+a||0,clamp(+k||0,0,1),+t||0,P||{},!!D)}finally{c.restore()}}

/* ================= the side stories' special structures =================
   Origin = the base centre on the ground (y up negative), sizes in scale-1 units, unless noted. Still parts are cached by sx5_memo (per scale,
   the newest 48, at most 12 million pixels; sx5_MEMO_ON=false draws everything live). Helpers are prefixed sx5_. */

/* ---------- small tools ---------- */
function sx5_c(col){return REMAP&&typeof col==='string'?REMAP(col):col}
function sx5_f(c,col){c.fillStyle=sx5_c(col);c.fill()}
function sx5_s(c,col,lw){c.strokeStyle=sx5_c(col);c.lineWidth=lw;c.stroke()}
/* a steady pseudo-random number 0..1 for an index (no state, so frames agree) */
function sx5_h(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
/* beams of one colour: an outline pass and a colour pass */
function sx5_bars(c,L,w,col){c.beginPath();for(const b of L){c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3])}c.lineCap='round';sx5_s(c,OUT,w+2.6);sx5_s(c,col,w)}
/* several dots or blobs of one colour, one fill */
function sx5_dots(c,L,col){c.beginPath();for(const b of L){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3]||b[2],0,0,TAU)}sx5_f(c,col)}
/* outlined blobs as one path: outline first then fill, so only the outside edge shows */
function sx5_blobs(c,L,fill,lw){c.beginPath();for(const b of L){c.moveTo(b[0]+b[2],b[1]);c.ellipse(b[0],b[1],b[2],b[3]||b[2],0,0,TAU)}sx5_s(c,OUT,lw||2.6);sx5_f(c,fill)}
/* mix two #rrggbb colours */
function sx5_mix(a,b,u){const p=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],A=p(a),B=p(b);
  return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*u).toString(16).padStart(2,'0')).join('')}
/* flame tongues as one path: [x, y, height, half width, phase]; k scales them, lean pushes the tips sideways, wild adds a broken flicker */
function sx5_tongues(c,L,t,col,k,lean,wild){c.beginPath();for(let i=0;i<L.length;i++){const q=L[i],ph=q[4]||i*1.7;
  const h=q[2]*k*(.84+.18*Math.sin(t*11+ph*2.3)+.07*Math.sin(t*23+ph)+(wild||0)*.4*Math.sin(t*31+ph*5)*Math.sin(t*7.3+ph)),w=q[3]*k,sw=Math.sin(t*6.5+ph)*w*.5+(lean||0)*h/20;
  c.moveTo(q[0]-w,q[1]);c.bezierCurveTo(q[0]-w*1.35,q[1]-h*.35,q[0]+sw*.4-w*.35,q[1]-h*.72,q[0]+sw,q[1]-h);c.bezierCurveTo(q[0]+sw*.4+w*.35,q[1]-h*.72,q[0]+w*1.35,q[1]-h*.35,q[0]+w,q[1]);c.closePath()}sx5_f(c,col)}
/* a whole fire: four layers from red to a white heart */
function sx5_fire(c,L,t,k,lean,wild,pal){const P=pal||['#d8402a','#ff8a2a','#ffcf4a','#fff4cf'];
  sx5_tongues(c,L,t,P[0],k,lean,wild);sx5_tongues(c,L,t,P[1],k*.76,lean,wild);sx5_tongues(c,L.map(q=>[q[0],q[1]+1,q[2]*.85,q[3]*.8,q[4]]),t,P[2],k*.56,lean,wild);
  sx5_tongues(c,L.slice(0,2).map(q=>[q[0],q[1]+1,q[2]*.6,q[3]*.62,q[4]]),t,P[3],k*.45,lean,wild)}
/* sparks rising from (x,y) over a width w and height H */
function sx5_sparks(c,x,y,w,H,t,n,seed,drift,cols){const C=cols||['#ffe07a','#ff9a3a'];for(let j=0;j<2;j++){c.beginPath();for(let i=j;i<n;i+=2){const s=seed+i*3.1,life=(t*(.7+sx5_h(s)*.5)+sx5_h(s+1))%1,
  px=x+(sx5_h(s+2)-.5)*w+Math.sin(t*4+i*2)*3*life+(drift||0)*life,py=y-life*H*(.6+sx5_h(s+3)*.5),r=.45+(1-life)*1.25;c.moveTo(px+r,py);c.ellipse(px,py,r,r,0,0,TAU)}sx5_f(c,C[j])}}
/* a soft puff of dust or smoke: a radial fade, squashed by sq */
function sx5_puff(c,x,y,r,rgb,a,sq){if(a<=.004)return;c.save();c.translate(x,y);c.scale(1,sq||1);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba('+rgb+','+a.toFixed(3)+')');g.addColorStop(.6,'rgba('+rgb+','+(a*.6).toFixed(3)+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.restore()}
/* a still part as a picture: drawn once per scale and stamped on whole pixels; box = [x0,y0,x1,y1] in the drawing's units. Drawn live under
   REMAP (silhouettes), when the canvas is rotated or skewed, while the scale is still changing (a picture is made once it holds for 0.3 s),
   or when sx5_MEMO_ON is false. Keeps at most sx5_MEMO_MAX pictures and sx5_MEMO_PXMAX pixels, least recently used out first. */
let sx5_MEMO_ON=true,sx5_MEMOPX=0;const sx5_MEMO=new Map(),sx5_MEMOZ=new Map(),sx5_MEMO_MAX=48,sx5_MEMO_PXMAX=12e6;
function sx5_memo(c,key,box,fn){const m=c.getTransform(),s=m.a;
  if(!sx5_MEMO_ON||REMAP||m.b||m.c||Math.abs(m.a-m.d)>1e-6||!(s>0)){c.save();try{fn(c)}finally{c.restore()}return}
  const base=key+'|'+(NOGLOW?1:0)+(DEAD?1:0),k=base+'|'+s.toFixed(3);let P=sx5_MEMO.get(k);
  if(P){sx5_MEMO.delete(k);sx5_MEMO.set(k,P)}
  else{const now=performance.now(),z=sx5_MEMOZ.get(base);let settled=true;if(!z||Math.abs(z[0]-s)>1e-4){sx5_MEMOZ.set(base,[s,now]);settled=false}else if(now-z[1]<300)settled=false;
    const w=Math.ceil((box[2]-box[0])*s)+4,h=Math.ceil((box[3]-box[1])*s)+4;
    if(!settled||w*h>8e6){c.save();try{fn(c)}finally{c.restore()}return}
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.setTransform(s,0,0,s,-box[0]*s+2,-box[1]*s+2);x.lineCap='round';x.lineJoin='round';
    x.save();try{fn(x)}finally{x.restore()}
    P={cv,ox:box[0]*s-2,oy:box[1]*s-2,n:w*h};sx5_MEMO.set(k,P);sx5_MEMOPX+=P.n;
    while(sx5_MEMO.size>1&&(sx5_MEMO.size>sx5_MEMO_MAX||sx5_MEMOPX>sx5_MEMO_PXMAX)){const k0=sx5_MEMO.keys().next().value;sx5_MEMOPX-=sx5_MEMO.get(k0).n;sx5_MEMO.delete(k0)}}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(P.cv,Math.round(m.e+P.ox),Math.round(m.f+P.oy));c.restore()}
/* a point on a quadratic curve */
function sx5_q(p0,p1,p2,u){const v=1-u;return[v*v*p0[0]+2*v*u*p1[0]+u*u*p2[0],v*v*p0[1]+2*v*u*p1[1]+u*u*p2[1]]}
/* a ribbon along a quadratic curve, w0 wide at the start, tapering to nothing (a path) */
function sx5_ribbon(c,p0,p1,p2,w0){const n=12,A=[],B=[];for(let i=0;i<=n;i++){const u=i/n,p=sx5_q(p0,p1,p2,u),q=sx5_q(p0,p1,p2,Math.min(1,u+.01)),r=sx5_q(p0,p1,p2,Math.max(0,u-.01)),
  dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,w=w0*(1-u)*(.6+.4*Math.sin(u*Math.PI+.4));A.push([p[0]-dy/l*w,p[1]+dx/l*w]);B.push([p[0]+dy/l*w,p[1]-dx/l*w])}
  c.beginPath();c.moveTo(A[0][0],A[0][1]);for(const p of A)c.lineTo(p[0],p[1]);for(let i=B.length-1;i>=0;i--)c.lineTo(B[i][0],B[i][1]);c.closePath()}

/* ---------- the clan runes: nine angular signs, added to the current path; (x,y) the middle, s half the height ---------- */
function sx5_rune(c,k,x,y,s){const m=(a,b)=>c.moveTo(x+a*s,y+b*s),l=(a,b)=>c.lineTo(x+a*s,y+b*s);
  switch(((k%9)+9)%9){
    case 0:m(-.25,1);l(-.25,-1);m(-.25,-.4);l(.5,-.9);m(-.25,.15);l(.5,-.35);break;              /* two branches: wealth */
    case 1:m(0,1);l(0,-1);m(-.55,-.4);l(0,-1);l(.55,-.4);break;                                   /* the arrow: war */
    case 2:m(0,-1);l(.55,-.3);l(0,.4);l(-.55,-.3);l(0,-1);m(0,.4);l(0,1);break;                    /* the kin-knot */
    case 3:m(-.45,1);l(-.45,-1);l(.45,1);l(.45,-1);break;                                         /* the mountain's fold */
    case 4:m(.5,-1);l(-.4,0);l(.5,1);m(-.4,-1);l(-.4,1);break;                                    /* the torch */
    case 5:m(-.5,-.9);l(.5,-.4);l(-.5,.4);l(.5,.9);break;                                         /* the sun's path */
    case 6:m(-.3,1);l(-.3,-1);l(.45,-.55);l(-.3,-.05);l(.45,1);break;                             /* the road */
    case 7:m(-.5,-1);l(-.5,1);m(.5,-1);l(.5,1);m(-.5,-1);l(.5,.1);m(.5,-1);l(-.5,.1);break;        /* the clan */
    default:m(-.55,-1);l(.55,-1);m(0,-1);l(0,1);m(-.35,1);l(.35,1)}}                              /* the hammer */
/* Gorrath's clan sign (a hammer over a mountain), centred at (x,y), about 2s high; fill col, outline OUT (lw), shade on the faces away from the light */
function sx5_sign(c,x,y,s,col,lw,snow,shade){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';const L=lw/s;
  c.beginPath();c.moveTo(-1.18,.95);c.lineTo(-.58,.02);c.lineTo(-.32,.3);c.lineTo(.26,-.46);c.lineTo(1.18,.95);c.closePath();fs(c,col,OUT,L);
  if(shade){c.beginPath();c.moveTo(.26,-.46);c.lineTo(1.18,.95);c.lineTo(.52,.95);c.lineTo(.4,.18);c.closePath();sx5_f(c,shade)}
  if(snow){c.beginPath();c.moveTo(.26,-.46);c.lineTo(.52,-.1);c.lineTo(.38,-.15);c.lineTo(.27,-.01);c.lineTo(.15,-.17);c.lineTo(.03,-.13);c.closePath();sx5_f(c,snow)}
  c.rotate(-.24);
  rr(c,-.12,-.66,.24,1.06,.07);fs(c,col,OUT,L);
  if(shade){c.beginPath();c.rect(.02,-.6,.08,.95);sx5_f(c,shade)}
  c.beginPath();c.moveTo(-.7,-1.2);c.lineTo(.7,-1.2);c.lineTo(.64,-.58);c.lineTo(-.64,-.58);c.closePath();fs(c,col,OUT,L);
  if(shade){c.beginPath();c.moveTo(.28,-1.2);c.lineTo(.7,-1.2);c.lineTo(.64,-.58);c.lineTo(.28,-.58);c.closePath();sx5_f(c,shade);c.beginPath();c.moveTo(.28,-1.2);c.lineTo(.28,-.58);sx5_s(c,OUT,L*.7)}
  c.restore()}
/* charcoal: angular lumps [x, y, r] as one outlined path (lw 0: no outline) */
function sx5_lumps(c,L,fill,lw,seed){c.beginPath();for(let j=0;j<L.length;j++){const q=L[j];for(let i=0;i<6;i++){const a=i/6*TAU+sx5_h(seed+j)*2,r=q[2]*(.75+.4*sx5_h(seed+j*7+i)),x=q[0]+Math.cos(a)*r,y=q[1]+Math.sin(a)*r*.62;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
  if(lw)sx5_s(c,OUT,lw);sx5_f(c,fill)}

/* ===================== 1. the Lamp Halls' brazier: drawLampStand(c,t,lit,dim) =====================
   x -25..25, fire to about -82 (sparks to -110). dim 0..1: something drinks its light (the flame shrinks and leans, wisps pulled off to x +100).
   No ground glow: the game lights the hall. */
function drawLampStand(c,t,lit,dim){t=t||0;dim=lit?clamp(+dim||0,0,1):0;c.save();c.lineJoin='round';c.lineCap='round';
  const k=1-.62*dim,warm=lit?1-dim*.55:0,WQ=lit?1-Math.round(dim*8)/8*.55:0,key=(lit?'L':'U')+Math.round(dim*8);
  /* still parts are sx5_memo pictures, one per step of dim: stand and bowl mouth behind the fire, the bowl's front before it */
  sx5_memo(c,'lampB'+key,[-28,-64,28,10],c=>{const warm=WQ,wa=a=>(a*warm).toFixed(3);c.lineJoin='round';c.lineCap='round';
  shadow(c,25,7,1);
  /* the plinth: a foot slab and a block, its corners chipped, a flame carved on its face */
  poly(c,[-23,1,23,1,22,-6,19,-9,-19,-9,-22,-6]);fs(c,'#56536a',OUT,2.2);
  poly(c,[-19,-9,19,-9,22,-6,-22,-6]);sx5_f(c,'#7c7990');
  poly(c,[12,1,23,1,22,-6,15,-6]);sx5_f(c,'rgba(20,12,40,.28)');
  poly(c,[-15,-7,15,-7,15,-19,12,-22,-12,-22,-15,-19]);fs(c,'#6e6a82',OUT,2.2);
  poly(c,[-12,-22,12,-22,15,-19,-15,-19]);sx5_f(c,'#8e8aa2');
  poly(c,[8,-7,15,-7,15,-19,10,-19]);sx5_f(c,'rgba(20,12,40,.26)');
  poly(c,[-15,-19,-11.5,-19,-11.5,-7,-15,-7]);sx5_f(c,'rgba(255,255,255,.12)');
  c.beginPath();c.moveTo(-15,-13);c.lineTo(-11,-13);c.moveTo(5,-13.4);c.lineTo(15,-13);c.moveTo(9,-19);c.lineTo(9,-13.2);c.moveTo(-6,-9);c.lineTo(-4.6,-7);sx5_s(c,'rgba(30,20,45,.4)',1.2);
  c.beginPath();c.moveTo(-5.6,-9.6);c.quadraticCurveTo(-6.6,-14,-2.2,-17.2);c.quadraticCurveTo(-1.6,-14.8,0,-15);c.quadraticCurveTo(1.4,-17.4,.5,-19);c.quadraticCurveTo(6.6,-15,4.6,-10);c.quadraticCurveTo(0,-7.8,-5.6,-9.6);c.closePath();
  sx5_f(c,lit?sx5_mix('#3a2a34','#d8742a',warm):'#3e3a4c');sx5_s(c,lit?'rgba(255,200,120,'+wa(.55)+')':'rgba(255,255,255,.14)',1);
  /* the tripod: the back leg, two front legs bowed out with clawed feet, a ring brace */
  const iron='#3c3846',iron2='#5c5668',rim=lit?'rgba(255,170,80,'+wa(.8)+')':'rgba(190,200,230,.35)';
  sx5_bars(c,[[0,-22,0,-40]],2.4,'#2c2834');
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*12.5,-21.5);c.bezierCurveTo(s*17,-28,s*13,-35,s*6.5,-41)}sx5_s(c,OUT,6.2);sx5_s(c,iron,3.6);
  c.beginPath();c.moveTo(-13.6,-23.6);c.bezierCurveTo(-17.6,-28.6,-13.8,-35.2,-7.6,-40.6);sx5_s(c,rim,1.1);
  c.beginPath();c.moveTo(15.2,-26);c.bezierCurveTo(15.2,-30,13,-34,8.6,-38);sx5_s(c,'rgba(10,5,20,.35)',1.1);
  /* the feet: three toes gripping the stone */
  c.beginPath();for(const s of[-1,1])for(const d of[-1,0,1]){c.moveTo(s*12.5,-22);c.quadraticCurveTo(s*(12.5+d*3.2),-23.5,s*(12.5+d*4.4),-20.6)}sx5_s(c,OUT,3.6);sx5_s(c,iron2,1.6);
  sx5_dots(c,[[-12.5,-22.6,2.2,1.9],[12.5,-22.6,2.2,1.9]],iron);c.beginPath();c.ellipse(-12.5,-22.6,2.2,1.9,0,0,TAU);c.moveTo(14.7,-22.6);c.ellipse(12.5,-22.6,2.2,1.9,0,0,TAU);sx5_s(c,OUT,1.2);
  c.beginPath();c.ellipse(0,-31.5,10.6,2.4,0,0,TAU);sx5_s(c,OUT,3.6);sx5_s(c,iron2,1.5);
  c.beginPath();c.ellipse(0,-31.5,10.6,2.4,0,Math.PI*1.05,Math.PI*1.55);sx5_s(c,rim,.9);
  c.beginPath();c.ellipse(0,-31.5,2.3,2,0,0,TAU);fs(c,iron,OUT,1.2);
  /* the bowl's mouth: the dark inside, the coals; the far claws behind the fire */
  c.beginPath();for(const q of[[-7,-50,-7.6,-56,-5.6,-59],[7,-50,7.6,-56,5.6,-59]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5])}sx5_s(c,OUT,4);sx5_s(c,'#2c2834',1.8);
  c.beginPath();c.ellipse(0,-48,18,5.2,0,0,TAU);fs(c,'#4a4556',OUT,2.4);
  c.beginPath();c.ellipse(0,-48,15.4,3.7,0,0,TAU);sx5_f(c,lit?sx5_mix('#1c1418','#6a2410',warm):'#17141c');
  const CO=[[-9.6,-48.2,3.4],[-4.4,-49.2,3.8],[1.4,-49.6,3.6],[6.6,-48.8,3.4],[11,-48,2.6],[-1.6,-47.2,3.4],[4,-47.4,3]];
  if(lit){sx5_lumps(c,CO,'#3a2224',2,3);
    sx5_lumps(c,CO.map(q=>[q[0]+.4,q[1]-.6,q[2]*.5]),sx5_mix('#a03a1a','#ff7a2a',warm),0,5);
    sx5_dots(c,[[-4,-50.6,1,.5],[1.8,-50.8,.9,.45],[-9.2,-49.2,.7,.35],[6.8,-49.8,.8,.4]],'#ffe08a')}
  else{sx5_lumps(c,CO,'#25212a',2,3);sx5_lumps(c,CO.map(q=>[q[0]-.6,q[1]-1,q[2]*.55]),'#4a4654',0,8);
    sx5_dots(c,[[-4.8,-50.8,1.1,.45],[1.2,-51.2,1,.4],[-10,-49.4,.8,.35],[6.2,-50.4,.9,.35],[10.8,-48.8,.6,.3]],'#8e8a98')}});
  /* the fire */
  const H=31,lean=dim*8;
  const FL=[[0,-48,H,8.4,0],[-7,-47.6,H*.7,6,1.3],[7,-47.6,H*.76,6,2.6],[-12,-47.4,H*.42,3.8,3.9],[12,-47.4,H*.46,3.8,5.1]];
  if(lit){const P=[sx5_mix('#d8402a','#8a4a7a',dim*.7),sx5_mix('#ff8a2a','#d88a8a',dim*.6),sx5_mix('#ffcf4a','#f0d8b0',dim*.5),'#fff4cf'];
    glow(c,0,-58,28*(1-dim*.4),'255,150,60',.5*warm);
    sx5_fire(c,FL,t,k,lean,dim,P);
    sx5_sparks(c,0,-62,18,44*k,t,dim>.5?4:12,7,dim*30)}
  sx5_memo(c,'lampF'+key,[-28,-64,28,10],c=>{const warm=WQ,wa=a=>(a*warm).toFixed(3),iron='#3c3846',iron2='#5c5668',rim=lit?'rgba(255,170,80,'+wa(.8)+')':'rgba(190,200,230,.35)';c.lineJoin='round';c.lineCap='round';
  /* the bowl's front: an iron basin, a band of rivets, two great claws at the sides */
  c.beginPath();c.moveTo(-18,-48);c.bezierCurveTo(-17.4,-40,-9,-37.4,0,-37.4);c.bezierCurveTo(9,-37.4,17.4,-40,18,-48);c.ellipse(0,-48,18,5.2,0,0,Math.PI);c.closePath();fs(c,iron,OUT,2.4);
  c.beginPath();c.moveTo(-17.4,-45.4);c.quadraticCurveTo(0,-38.4,17.4,-45.4);c.lineTo(16.4,-42.6);c.quadraticCurveTo(0,-36.6,-16.4,-42.6);c.closePath();sx5_f(c,'#2a2632');
  c.beginPath();c.moveTo(8,-39);c.bezierCurveTo(13,-40,17.4,-42,18,-48);c.lineTo(15,-45);c.quadraticCurveTo(12,-41,6,-39.6);c.closePath();sx5_f(c,'rgba(10,5,20,.35)');
  sx5_dots(c,[-13,-6.5,0,6.5,13].map(x=>[x,-44+3.25*(1-x*x/303),1.2]),'#8a8698');
  c.beginPath();c.ellipse(0,-48,18,5.2,0,Math.PI*.05,Math.PI*.95);sx5_s(c,OUT,2.4);
  c.beginPath();c.ellipse(0,-47.6,17,4.4,0,Math.PI*.15,Math.PI*.85);sx5_s(c,lit?'rgba(255,190,110,'+wa(.85)+')':'#7a7590',1.2);
  c.beginPath();c.moveTo(-16,-41);c.quadraticCurveTo(-14,-38.6,-9,-38);sx5_s(c,rim,1.1);
  c.beginPath();for(const q of[[-17,-46,-24,-50,-21.6,-58],[17,-46,24,-50,21.6,-58]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5])}sx5_s(c,OUT,5);sx5_s(c,iron2,2.6);
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*21.6,-58);c.quadraticCurveTo(s*19.4,-59.4,s*18.6,-57)}sx5_s(c,OUT,3);sx5_s(c,iron2,1.2);
  c.beginPath();c.moveTo(-18.4,-47);c.quadraticCurveTo(-22.6,-50,-21.4,-56);sx5_s(c,rim,1);
  sx5_dots(c,[[-17.6,-46.4,2.4],[17.6,-46.4,2.4]],iron);c.beginPath();c.ellipse(-17.6,-46.4,2.4,2.4,0,0,TAU);c.moveTo(20,-46.4);c.ellipse(17.6,-46.4,2.4,2.4,0,0,TAU);sx5_s(c,OUT,1.2);});
  if(lit)glow(c,0,-62,13*k,'255,220,140',.45*warm);
  /* dim: the light pulled away in thin wisps, motes running along them */
  if(dim>0){c.save();c.globalCompositeOperation='lighter';const top=-48-H*k*.75;
    for(let i=0;i<3;i++){const p0=[2+i*1.5,top+i*6],p1=[p0[0]+26+i*8,p0[1]-14*Math.sin(t*2.1+i*2)-10+i*5],p2=[p0[0]+66+i*12+Math.sin(t*1.3+i)*6,p0[1]-22+i*14+Math.sin(t*1.7+i)*7];
      const a=dim*(.42+.18*Math.sin(t*3+i*2));
      sx5_ribbon(c,p0,p1,p2,3.6);sx5_f(c,'rgba(255,170,90,'+(a*.16).toFixed(3)+')');
      sx5_ribbon(c,p0,p1,p2,1.1);sx5_f(c,'rgba(255,228,170,'+(a*.8).toFixed(3)+')');
      c.beginPath();for(let j=0;j<3;j++){const u=(t*.7+j/3+i*.21)%1,q=sx5_q(p0,p1,p2,u),r=1.5*(1-u*.6);c.moveTo(q[0]+r,q[1]);c.ellipse(q[0],q[1],r,r,0,0,TAU)}sx5_f(c,'rgba(255,240,200,'+(dim*.75).toFixed(3)+')')}
    c.restore()}
  c.restore()}

/* ===================== 2. Gorrath's great door in its cliff: drawDoor(c,t,open,shake) =====================
   x -167..167, y -304..+15 (the leaves' opening x -78..78, 216 high). open 0..1 swings the leaves in; shake 0..1 is a knock from inside:
   set it to 1 on each knock and let it fall to 0 over about 0.5 s (the jolt runs on t, so t must advance). */
const sx5_DO=[-86,0,-86,-186,-50,-226,50,-226,86,-186,86,0];           /* the opening in the frame */
const sx5_DI=[-78,2,-78,-182,-46,-216,46,-216,78,-182,78,2];           /* the leaves' field, inside the reveal */
const sx5_DF=[-116,0,-116,-194,-62,-256,62,-256,116,-194,116,0];        /* the frame's outer edge */
const sx5_CLIFF=[-160,4,-161,-58,-166,-120,-158,-170,-163,-212,-150,-246,-126,-268,-104,-292,-72,-286,-50,-302,-14,-292,14,-304,40,-292,70,-298,100,-284,126,-268,150,-246,161,-210,167,-160,158,-118,165,-70,160,4];
const sx5_ROCKS=[[-162,4,-161,-58,-146,-72,-118,-60,-116,4],[-161,-58,-166,-120,-150,-138,-120,-128,-116,-100,-118,-60,-146,-72],
  [-166,-120,-158,-170,-163,-212,-140,-226,-116,-196,-120,-128,-150,-138],[-163,-212,-150,-246,-126,-268,-100,-262,-84,-244,-116,-196,-140,-226],
  [-126,-268,-104,-292,-72,-286,-50,-302,-30,-282,-40,-258,-84,-244,-100,-262],[-50,-302,-14,-292,14,-304,40,-292,50,-262,0,-256,-40,-258,-30,-282],
  [40,-292,70,-298,100,-284,126,-268,104,-250,84,-242,50,-262],[126,-268,150,-246,161,-210,140,-196,116,-198,84,-242,104,-250],
  [161,-210,167,-160,158,-118,136,-126,118,-128,116,-198,140,-196],[158,-118,165,-70,150,-56,118,-64,116,-100,118,-128,136,-126],[165,-70,160,4,116,4,118,-64,150,-56]];
/* one door leaf (side -1 left, 1 right), drawn shut; u runs from the seam (0) to the hinge (78). Stone, carvings, straps and cracks are a
   still picture; the violet glow and the knocker are drawn live. */
function sx5_leaf(c,side,t,shake,cg){const X=u=>side*u,P=L=>{const o=[];for(let i=0;i<L.length;i+=2)o.push(X(L[i]),L[i+1]);return o};
  const CR=side<0?[[0,-70,8,-64,14,-72,24,-66,30,-78,40,-74],[0,-160,6,-166,4,-176,12,-184,10,-194],[0,-30,10,-26,16,-34,22,-30]]:[[0,-88,10,-94,18,-86,30,-96,36,-92],[0,-178,8,-170,16,-176,22,-168],[0,-40,6,-46,14,-42,20,-50]];
  sx5_memo(c,'doorLeaf'+side,[side<0?-82:-2,-236,side<0?2:82,6],c=>{c.lineJoin='round';c.lineCap='round';
  c.beginPath();c.rect(Math.min(0,X(80)),-232,80,234);sx5_f(c,side<0?'#57556e':'#4f4d66');
  poly(c,P([4,-2,4,-212,44,-212,74,-180,74,-2]));sx5_s(c,'rgba(255,255,255,.1)',1.4);c.save();c.translate(-1,-1);poly(c,P([4,-2,4,-212,44,-212,74,-180,74,-2]));sx5_s(c,'rgba(15,10,30,.4)',1.4);c.restore();
  /* the grain of the stone: faint courses */
  c.beginPath();for(const y of[-44,-150,-188]){c.moveTo(X(2),y);c.lineTo(X(76),y+(side<0?1.5:-1))}sx5_s(c,'rgba(20,14,34,.25)',1.2);
  /* two raised panels, bevelled (lit edge up and left, shade down and right) */
  const pan=(L)=>{poly(c,P(L));fs(c,side<0?'#6a6884':'#62607c',OUT,2);const xs=[];for(let i=0;i<L.length;i+=2)xs.push(X(L[i]));const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...L.filter((v,i)=>i%2)),y1=Math.max(...L.filter((v,i)=>i%2));
    c.beginPath();c.moveTo(x0+2,y1-2);c.lineTo(x0+2,y0+2+(side>0?0:10));c.lineTo(x1-2-(side>0?10:0),y0+2);sx5_s(c,'rgba(255,255,255,.16)',2);
    c.beginPath();c.moveTo(x1-2,y0+2+(side>0?10:0));c.lineTo(x1-2,y1-2);c.lineTo(x0+2,y1-2);sx5_s(c,'rgba(15,10,30,.35)',2)};
  pan([10,-124,10,-194,56,-194,68,-182,68,-124]);pan([10,-22,10,-96,68,-96,68,-22]);
  /* the carvings: two runes in the upper panel, a roundel with the clan rune in the lower */
  c.beginPath();sx5_rune(c,side<0?1:7,X(39)+1,-171+1,10);sx5_rune(c,side<0?3:6,X(39)+1,-145+1,10);c.moveTo(X(39)+19,-58);c.arc(X(39)+1,-58,18,0,TAU);sx5_rune(c,side<0?8:2,X(39)+1,-58,9);sx5_s(c,'rgba(255,255,255,.18)',3);
  c.beginPath();sx5_rune(c,side<0?1:7,X(39),-171,10);sx5_rune(c,side<0?3:6,X(39),-145,10);c.moveTo(X(39)+18,-59);c.arc(X(39),-59,18,0,TAU);sx5_rune(c,side<0?8:2,X(39),-59,9);sx5_s(c,'#2c2a3c',3.2);
  /* the iron straps, ending in spear points at the seam, a row of rivets */
  for(const y of[-12,-110,-206]){poly(c,P([78,y-5.5,12,y-5.5,5,y,12,y+5.5,78,y+5.5]));fs(c,'#34303e',OUT,2);c.beginPath();c.moveTo(X(76),y-3.6);c.lineTo(X(12),y-3.6);sx5_s(c,'rgba(200,200,230,.22)',1.2)}
  const RV=[];for(const y of[-12,-110,-206])for(let u=18;u<78;u+=12)RV.push([X(u),y,1.9]);sx5_blobs(c,RV,'#8a8698',1.2);sx5_dots(c,RV.map(q=>[q[0]-.5,q[1]-.6,.7]),'#c8c4d4');
  /* the cracks the knocking has made, violet light in them */
  c.beginPath();for(const L of CR){c.moveTo(X(L[0]),L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(X(L[i]),L[i+1])}c.lineJoin='miter';sx5_s(c,'#1c1428',3.4);c.lineJoin='round';
  /* the seam */
  c.beginPath();c.moveTo(0,2);c.lineTo(0,-232);sx5_s(c,OUT,2.2)});
  /* violet seeping into the carvings */
  c.beginPath();sx5_rune(c,side<0?1:7,X(39),-171,10);sx5_rune(c,side<0?3:6,X(39),-145,10);sx5_rune(c,side<0?8:2,X(39),-59,9);sx5_s(c,'rgba(170,110,255,'+(cg*.45).toFixed(3)+')',1.2);
  c.beginPath();for(const L of CR){c.moveTo(X(L[0]),L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(X(L[i]),L[i+1])}c.lineJoin='miter';
  c.save();c.globalCompositeOperation='lighter';sx5_s(c,'rgba(190,130,255,'+cg.toFixed(3)+')',1.4);c.restore();c.lineJoin='round';
  /* the knocker: an iron beast's head, a great ring through its jaws (it swings when the door is struck) */
  const bx=X(26),by=-121,sw=Math.sin(t*11+side)*shake*.42+Math.sin(t*1.3+side)*.03;
  c.save();c.translate(bx,by+7);c.rotate(sw);c.beginPath();c.ellipse(0,15,15,15.5,0,0,TAU);sx5_s(c,OUT,9);sx5_s(c,'#4c4858',5.4);
  c.beginPath();c.ellipse(0,15,15,15.5,0,Math.PI*.95,Math.PI*1.5);sx5_s(c,'rgba(220,220,245,.38)',1.6);c.beginPath();c.ellipse(0,15,15,15.5,0,Math.PI*.1,Math.PI*.6);sx5_s(c,'rgba(10,5,20,.4)',1.6);c.restore();
  c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?9.6:12.4;c.lineTo(bx+Math.cos(a)*r,by+Math.sin(a)*r)}c.closePath();fs(c,'#34303e',OUT,2);
  c.beginPath();c.moveTo(bx-8,by-6);c.lineTo(bx-11,by-14);c.lineTo(bx-4,by-9);c.moveTo(bx+8,by-6);c.lineTo(bx+11,by-14);c.lineTo(bx+4,by-9);fs(c,'#4c4858',OUT,1.4);
  c.beginPath();c.moveTo(bx-7,by-6);c.quadraticCurveTo(bx,by-10,bx+7,by-6);c.quadraticCurveTo(bx+8,by+3,bx+4,by+7);c.lineTo(bx-4,by+7);c.quadraticCurveTo(bx-8,by+3,bx-7,by-6);c.closePath();fs(c,'#5a5668',OUT,1.6);
  c.beginPath();c.moveTo(bx-6,by-4);c.quadraticCurveTo(bx-2,by-7,bx,by-3.6);c.quadraticCurveTo(bx+2,by-7,bx+6,by-4);sx5_s(c,'#2a2632',2);
  sx5_dots(c,[[bx-3,by-1.6,1.5,1.2],[bx+3,by-1.6,1.5,1.2]],'#b48aff');glow(c,bx,by-1.6,8,'170,100,255',.5*cg);
  sx5_dots(c,[[bx-1.8,by+3.6,.8],[bx+1.8,by+3.6,.8]],'#1c1622');c.beginPath();c.moveTo(bx-5,by-1);c.quadraticCurveTo(bx-6.4,by+3,bx-3,by+6);sx5_s(c,'rgba(255,255,255,.22)',1);}
function drawDoor(c,t,open,shake){t=t||0;open=clamp(+open||0,0,1);shake=clamp(+shake||0,0,1);c.save();c.lineJoin='round';c.lineCap='round';
  const jx=Math.sin(t*71)*shake*2.6,jy=-Math.abs(Math.sin(t*47))*shake*1.6,cg=clamp(.42+.16*Math.sin(t*2.3)+.55*shake+.3*open,0,1),th=open*1.32,sxo=Math.cos(th),gap=78*(1-sxo);
  c.fillStyle=sx5_c('rgba(10,8,22,.35)');ell(c,0,3,172,12);c.fill();
  c.save();c.translate(jx*.2,jy*.2);
  /* the cliff: bevelled rocks lit up and left, violet crystals at its feet (a still picture; the crystals' glow is live) */
  sx5_memo(c,'doorCliff',[-172,-310,172,10],c=>{c.lineJoin='round';c.lineCap='round';
  poly(c,sx5_CLIFF);fs(c,'#46445a',OUT,3.6);
  const tones=['#4a4860','#434158','#504e68'];
  for(let i=0;i<sx5_ROCKS.length;i++){const R=sx5_ROCKS[i];c.save();poly(c,R);c.clip();sx5_f(c,tones[i%3]);
    c.save();c.translate(3,3.5);poly(c,R);sx5_s(c,'#62607c',5);c.restore();c.save();c.translate(-3,-3);poly(c,R);sx5_s(c,'#33313f',4);c.restore();c.restore();
    poly(c,R);sx5_s(c,'#2b2130',2.2)}
  c.beginPath();c.moveTo(-150,-30);c.lineTo(-138,-38);c.lineTo(-140,-50);c.moveTo(-158,-150);c.lineTo(-146,-156);c.lineTo(-136,-150);c.moveTo(146,-90);c.lineTo(134,-96);c.lineTo(138,-106);
  c.moveTo(150,-170);c.lineTo(140,-176);c.moveTo(-60,-276);c.lineTo(-48,-270);c.lineTo(-44,-280);c.moveTo(80,-280);c.lineTo(90,-270);sx5_s(c,'rgba(20,14,30,.6)',1.6);
  for(const q of[[-138,2,1],[146,2,-1]]){const x=q[0],s=q[2];
    for(const k of[[-8,0,18,5,-.35],[2,0,28,6.5,.05*s],[11,0,15,4.5,.45],[-1,0,11,3.6,-.6]]){const kx=x+k[0]*s,len=k[2],w=k[3],a=k[4];c.save();c.translate(kx,2);c.rotate(a);
      poly(c,[-w,0,-w*.8,-len*.75,0,-len,w*.8,-len*.75,w,0]);fs(c,'#7a4ad0',OUT,1.6);poly(c,[-w*.8,-len*.75,0,-len,0,0,-w,0]);sx5_f(c,'#a87aff');poly(c,[0,-len,w*.8,-len*.75,w,0,w*.3,0]);sx5_f(c,'#5a32a0');
      line(c,-w*.5,-len*.2,-w*.35,-len*.7,'rgba(255,240,255,.75)',1);c.restore()}}});
  for(const x of[-138,146])glow(c,x,-14,30,'160,90,255',.35+.2*cg);
  c.restore();
  /* behind the leaves: the dark way down, lit violet from the deep */
  if(open>0){c.save();poly(c,sx5_DI);c.clip();c.beginPath();c.rect(-80,-230,160,234);sx5_f(c,'#0a0710');
    c.beginPath();c.moveTo(-78,2);c.lineTo(78,2);c.lineTo(30,-74);c.lineTo(-30,-74);c.closePath();const g=c.createLinearGradient(0,0,0,-74);g.addColorStop(0,'rgba(60,30,100,'+(.9*open).toFixed(3)+')');g.addColorStop(1,'rgba(20,8,40,'+(.9*open).toFixed(3)+')');c.fillStyle=g;c.fill();
    c.beginPath();for(const y of[-6,-18,-30,-41,-51,-60,-67]){const u=(-y)/74,w=78-48*u;c.moveTo(-w,y);c.lineTo(w,y)}sx5_s(c,'rgba(190,140,255,'+(.35*open).toFixed(3)+')',1.4);
    c.beginPath();c.moveTo(-78,2);c.lineTo(-30,-74);c.moveTo(78,2);c.lineTo(30,-74);sx5_s(c,'rgba(140,90,220,'+(.3*open).toFixed(3)+')',1.6);
    glow(c,0,-92,120,'150,80,240',.75*open);glow(c,0,-80,46,'230,200,255',.5*open);
    /* mist drifting up the stair */
    c.beginPath();for(let i=0;i<6;i++){const u=(t*.12+i/6)%1,x=Math.sin(t*.7+i*2)*30,y=-70+u*60,r=10+u*14;c.moveTo(x+r,y);c.ellipse(x,y,r,r*.4,0,0,TAU)}sx5_f(c,'rgba(170,120,240,'+(.12*open).toFixed(3)+')');
    c.restore()}
  /* the two leaves, swinging in about their hinges */
  c.save();poly(c,sx5_DI);c.clip();c.translate(jx,jy);
  for(const side of[-1,1]){c.save();c.translate(side*78,0);c.scale(sxo,1);c.translate(-side*78,0);sx5_leaf(c,side,t,shake,cg);
    if(open>0){c.beginPath();c.rect(Math.min(0,side*80),-232,80,234);sx5_f(c,'rgba(8,4,18,'+(open*.5).toFixed(3)+')')}c.restore()}
  /* violet light along the seam (and along the leaves' edges once they part), and under the door */
  c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const side of[-1,1]){const x=side*(78-78*sxo);c.moveTo(x,2);c.lineTo(x,-216)}sx5_s(c,'rgba(190,130,255,'+(cg*.85).toFixed(3)+')',open>0?2.2:1.6);
  c.beginPath();c.moveTo(-76,-1);c.lineTo(76,-1);sx5_s(c,'rgba(190,130,255,'+(cg*.7).toFixed(3)+')',1.6);c.restore();
  if(open<.05){for(const y of[-40,-110,-180])glow(c,0,y,26,'170,100,255',.35*cg)}
  c.restore();
  /* the frame: the reveal (shaded by the light from the upper left), carved jambs, the lintel and its keystone with Gorrath's seal */
  c.save();c.translate(jx*.25,jy*.25);
  sx5_memo(c,'doorFrame',[-122,-272,122,8],c=>{c.lineJoin='round';c.lineCap='round';
  for(const q of[[[-86,0,-86,-186,-78,-182,-78,0],'#2e2c3c'],[[-86,-186,-50,-226,-46,-216,-78,-182],'#2a2838'],[[-50,-226,50,-226,46,-216,-46,-216],'#262434'],[[50,-226,86,-186,78,-182,46,-216],'#45435a'],[[86,-186,86,0,78,0,78,-182],'#56546c']]){poly(c,q[0]);sx5_f(c,q[1])}
  const frame=()=>{poly(c,sx5_DF);c.moveTo(sx5_DO[0],sx5_DO[1]);for(let i=sx5_DO.length-2;i>=0;i-=2)c.lineTo(sx5_DO[i],sx5_DO[i+1]);c.closePath()};
  frame();sx5_f(c,'#6a6882');
  c.save();frame();c.clip();c.save();c.translate(3,3.5);frame();sx5_s(c,'#86849e',5);c.restore();c.save();c.translate(-3,-3);frame();sx5_s(c,'#45435a',4.4);c.restore();
  /* the blocks of the jambs and the arch */
  c.beginPath();for(const s of[-1,1]){for(const y of[-36,-72,-108,-144,-180]){c.moveTo(s*86,y);c.lineTo(s*116,y-s*.5)}
    for(const u of[.33,.66]){c.moveTo(s*lerp(86,50,u),lerp(-186,-226,u));c.lineTo(s*lerp(116,62,u),lerp(-194,-256,u))}c.moveTo(s*28,-226);c.lineTo(s*31,-256)}
  sx5_s(c,'#3a3850',2.2);
  c.beginPath();for(const s of[-1,1]){for(const y of[-36,-72,-108,-144,-180]){c.moveTo(s*86+(s<0?-1:1)*0,y+2);c.lineTo(s*116,y+1.5)}}sx5_s(c,'rgba(255,255,255,.12)',1.2);
  /* the runes of the old guardians, carved down the jambs */
  c.beginPath();for(const s of[-1,1])for(let i=0;i<5;i++)sx5_rune(c,(i*4+(s<0?0:2))%9,s*101+1,-18-i*36+1,9.5);sx5_s(c,'rgba(255,255,255,.2)',2.8);
  c.beginPath();for(const s of[-1,1])for(let i=0;i<5;i++)sx5_rune(c,(i*4+(s<0?0:2))%9,s*101,-18-i*36,9.5);sx5_s(c,'#2e2c40',3);
  c.restore();frame();c.lineJoin='round';sx5_s(c,OUT,3.2);
  /* the keystone with the seal */
  poly(c,[-30,-266,30,-266,26,-222,-26,-222]);fs(c,'#76748e',OUT,3);poly(c,[-30,-266,30,-266,28.4,-260,-28.6,-260]);sx5_f(c,'#9290aa');poly(c,[20,-260,28.4,-260,26,-222,18,-222]);sx5_f(c,'rgba(20,14,40,.25)');
  sx5_sign(c,1.2,-241.4,12,'#e8d8a8',1.4,null,'#b89a58');});
  /* violet light on the inner edge of the frame */
  c.save();c.globalCompositeOperation='lighter';poly(c,sx5_DO);sx5_s(c,'rgba(170,110,255,'+((.12+.35*open)*cg).toFixed(3)+')',2.4);c.restore();
  c.restore();
  /* the threshold: a worn step before the leaves */
  poly(c,[-126,6,126,6,122,-4,-122,-4]);fs(c,'#5a586e',OUT,2.6);poly(c,[-122,-4,122,-4,124,0,-124,0]);sx5_f(c,'#76748c');
  c.beginPath();c.moveTo(-60,1);c.lineTo(-56,6);c.moveTo(40,1);c.lineTo(44,6);c.moveTo(96,0);c.lineTo(100,6);sx5_s(c,'rgba(20,14,34,.45)',1.4);
  /* open: violet light spilled on the floor, rubble shaken down, dust */
  if(open>0){c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(-gap,-2);c.lineTo(gap,-2);c.lineTo(gap+46,26);c.lineTo(-gap-46,26);c.closePath();
    const g=c.createLinearGradient(0,-2,0,26);g.addColorStop(0,'rgba(170,110,255,'+(.4*open).toFixed(3)+')');g.addColorStop(1,'rgba(170,110,255,0)');c.fillStyle=g;c.fill();c.restore();
    c.save();c.scale(1,.32);glow(c,0,0,46+gap*1.1,'160,90,255',.55*open);c.restore();
    const RB=[[-70,2,7,.05],[-52,6,5,.15],[58,4,8,.1],[76,7,5,.25],[-96,8,6,.35],[30,9,4,.4],[-24,10,5,.5],[104,4,6,.55],[-112,3,4,.6],[8,12,3.6,.7],[88,12,4,.75],[-82,13,3.4,.85]].filter(q=>open>q[3]);
    if(RB.length){sx5_lumps(c,RB.map(q=>[q[0],q[1]-q[2]*.4,q[2]]),'#5e5c74',2.2,21);sx5_lumps(c,RB.map(q=>[q[0]-q[2]*.25,q[1]-q[2]*.7,q[2]*.5]),'#7c7a92',0,33)}
    const dust=Math.sin(open*Math.PI)*.8+open*.22;
    for(let i=0;i<10;i++){const u=(t*.32+sx5_h(i+20))%1,x=(sx5_h(i)-.5)*240+Math.sin(t+i)*6,y=-4-u*46,r=12+u*22;sx5_puff(c,x,y,r,'160,150,175',dust*Math.sin(u*Math.PI)*.55,.7)}}
  /* a knock: grit and dust shaken from the lintel and the cliff, a puff at the foot of the seam */
  if(shake>0){c.beginPath();for(let i=0;i<26;i++){const p=(t*1.15+sx5_h(i+60))%1,x=(sx5_h(i+40)-.5)*230,y0=-228-sx5_h(i+90)*60,y=y0+p*p*(-y0+2),r=.8+sx5_h(i+7)*1.5;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}
    sx5_f(c,'rgba(190,182,205,'+(shake*.9).toFixed(3)+')');
    c.beginPath();for(const x of[-31,29,-90,92]){const p=(t*.9+x*.01)%1;c.moveTo(x,-226+p*30);c.lineTo(x+.6,-226+p*30+40)}sx5_s(c,'rgba(190,182,205,'+(shake*.35).toFixed(3)+')',2.4);
    sx5_lumps(c,[0,1,2,3,4].map(i=>{const p=(t*1.6+sx5_h(i+120))%1;return[(sx5_h(i+130)-.5)*180,-230+p*p*232,1.6+sx5_h(i)*1.4]}),'#5a586e',1,140);
    for(const q of[[0,-6,30],[-62,-4,22],[66,-4,22]])sx5_puff(c,q[0],q[1]-(1-shake)*10,q[2]*(1.5-shake*.5),'170,160,185',shake*.5,.55)}
  c.restore()}

/* ===================== 3. the Lighthouse road tower: TOWER_ART_lighthouse / DTOWER_ART_lighthouse(c,l,st) =====================
   The lens turns to st.aim (radians, screen space: 0 = right, +PI/2 = down) and throws a short cone from (cos(aim)*6, -128+sin(aim)*3); the game
   draws the long beam itself. st.fire 1..0 = the stun flash. Rock x -46..46, roof -155, vane -166. Still parts go through tw_still. */
/* the tower's half width at height y (y from -30 at its foot to -104 under the gallery) */
function sx5_lhw(y){return lerp(22,15.5,(-y-30)/74)}
/* a band of the tower between y0 (lower) and y1 (upper), its edges bowed as rings seen from above */
function sx5_lhBand(c,y0,y1){const w0=sx5_lhw(y0),w1=sx5_lhw(y1);c.beginPath();c.moveTo(-w0,y0);c.quadraticCurveTo(0,y0+6,w0,y0);c.lineTo(w1,y1);c.quadraticCurveTo(0,y1+6,-w1,y1);c.closePath()}
function sx5_lh(c,st,D){const t=st.t||0,fire=clamp(st.fire||0,0,1),aim=st.aim==null?.6:st.aim,ca=Math.cos(aim),sa=Math.sin(aim);
  c.lineJoin='round';c.lineCap='round';
  const LC=D?'255,70,50':'255,236,170',LY=-128;
  const W1=D?'#2e2a34':'#f1ede2',W2=D?'#4a1418':'#c8402e',STONE=D?'#3a3540':'#8e93a4',STONE2=D?'#4c4652':'#b3b8c6',STONE3=D?'#26222b':'#6c7084',IRON=D?'#1e1a22':'#3a2e34';
  tw_still(c,D?'lhRockD':'lhRock',c=>{
  /* the rock: a heap of granite boulders, sea pinks and grass in its cracks (black wet rock, a red pool, bones and a chain in the dark) */
  const rock=(P,hi,sh,lw)=>{poly(c,P);fs(c,STONE,OUT,lw||2.2);if(hi){poly(c,hi);sx5_f(c,STONE2)}if(sh){poly(c,sh);sx5_f(c,STONE3)}};
  rock([-38,-2,-40,-12,-32,-23,-17,-30,0,-33,17,-30,32,-23,40,-12,38,-2],[-40,-12,-32,-23,-17,-30,0,-33,-2,-28,-16,-25,-28,-18,-35,-9],[17,-30,32,-23,40,-12,38,-2,31,-4,30,-14,22,-24],2.4);
  c.beginPath();c.moveTo(-28,-18);c.lineTo(-22,-12);c.moveTo(-2,-28);c.lineTo(-4,-22);c.moveTo(22,-24);c.lineTo(20,-16);c.lineTo(25,-10);sx5_s(c,D?'rgba(0,0,0,.5)':'rgba(40,40,70,.45)',1.3);
  /* the steps up to the door, cut between two boulders */
  for(const q of[[-8.5,-26,17],[-9.5,-20.5,19],[-10.5,-15,21]]){c.beginPath();c.rect(q[0],q[1],q[2],5.5);fs(c,STONE3,OUT,1.3);c.beginPath();c.rect(q[0]+.8,q[1]+.7,q[2]-1.6,1.8);sx5_f(c,STONE2)}
  rock([-45,2,-46,-6,-40,-14,-28,-17,-16,-12,-12,-4,-14,2],[-46,-6,-40,-14,-28,-17,-27,-13,-36,-10,-42,-4],[-16,-12,-12,-4,-14,2,-19,2,-19,-8]);
  rock([13,2,12,-5,17,-13,29,-16,40,-13,46,-5,45,2],[12,-5,17,-13,29,-16,29,-12,20,-9,15,-3],[40,-13,46,-5,45,2,38,2,39,-8]);
  rock([-14,3,-12,-3,-4,-6,2,-4,3,3],[-12,-3,-4,-6,-4,-3,-10,0],null,1.8);rock([4,4,6,-1,12,-3,16,0,15,4],null,[12,-3,16,0,15,4,12,4],1.6);
  c.beginPath();c.moveTo(-36,-6);c.lineTo(-30,-2);c.moveTo(30,-6);c.lineTo(36,-3);sx5_s(c,D?'rgba(0,0,0,.5)':'rgba(40,40,70,.45)',1.2);
  if(!D){sx5_blobs(c,[[-36,-15,4.6,2.6],[-22,-26,4,2.2],[33,-19,4.2,2.4],[42,-11,3.2,2],[-11,-7,2.8,1.6],[20,-14,3,1.8]],'#5f9a48',1.8);
    sx5_dots(c,[[-37,-16.4,1.3],[-34.6,-15.4,1.1],[-23,-27.2,1.2],[-20.6,-26.4,1],[33.6,-20.4,1.2],[31.6,-19.2,1],[42.4,-12.4,1],[-11.4,-8.2,.9],[20.4,-15.2,1]],'#f48ab4');
    sx5_dots(c,[[-36.6,-16.6,.5],[-22.6,-27.4,.45],[33.2,-20.6,.5]],'#fff');
    sx5_dots(c,[[-30,-8,1.1,.8],[-27,-6.4,.9,.7],[24,-7,1,.7],[27,-5,.9,.6],[36,-6,.8,.6]],'#e9e6da');
    /* a coil of rope by the steps, a lobster pot on the boulder */
    c.beginPath();c.ellipse(19,-1.4,5.6,2.6,0,0,TAU);fs(c,'#c9a46a',OUT,1.3);c.beginPath();c.ellipse(19,-2,3,1.3,0,0,TAU);sx5_s(c,'#8a6a3a',1);
    rr(c,-40,-23,11,8,3);fs(c,'#a8783e',OUT,1.3);c.beginPath();for(const x of[-37,-34.5,-32]){c.moveTo(x,-23);c.lineTo(x,-15)}c.moveTo(-40,-19);c.lineTo(-29,-19);sx5_s(c,'#6b4526',.9)}
  else{c.beginPath();c.ellipse(-28,-2,10,2.6,0,0,TAU);sx5_f(c,'#6a0c10');c.beginPath();c.ellipse(-30,-2.6,5,1.1,0,0,TAU);sx5_f(c,'#9c1a1e');
    sx5_bars(c,[[22,-8,32,-11],[30,-4,38,-1]],1.6,BONE2);sx5_skull(c,-38,-19,.6);
    c.beginPath();for(let i=0;i<5;i++){const x=6+i*4.2;c.moveTo(x+2,1+(i%2)*1.4);c.ellipse(x,1+(i%2)*1.4,2,1.3,0,0,TAU)}sx5_s(c,OUT,2.4);sx5_s(c,'#5a5260',1.1);
    sx5_dots(c,[[-30,-9,1,.7],[24,-7,.9,.6],[36,-6,.8,.6]],BONE2)}
  });
  tw_still(c,D?'lhBodyD':'lhBody',c=>{
  /* the plinth course */
  c.beginPath();c.moveTo(-25,-26);c.quadraticCurveTo(0,-20,25,-26);c.lineTo(24,-33);c.quadraticCurveTo(0,-27,-24,-33);c.closePath();fs(c,STONE2,OUT,2);
  c.beginPath();c.moveTo(-24,-33);c.quadraticCurveTo(0,-27,24,-33);c.quadraticCurveTo(0,-37,-24,-33);sx5_f(c,D?'#5a5260':'#cfd3dc');
  c.beginPath();for(const x of[-15,-4,8,19]){c.moveTo(x,-31+Math.abs(x)*.05);c.lineTo(x+.5,-24.6+Math.abs(x)*.12)}sx5_s(c,'rgba(40,40,70,.35)',1);
  /* the tower: white and red bands (black and blood in the dark), lit on the left, shaded on the right */
  const B=[[-30,-44,W1],[-44,-58,W2],[-58,-72,W1],[-72,-86,W2],[-86,-104,W1]];
  for(const b of B){sx5_lhBand(c,b[0],b[1]);sx5_f(c,b[2])}
  c.save();sx5_lhBand(c,-30,-104);c.clip();
  c.beginPath();c.moveTo(-22*.62,-24);c.lineTo(-15.5*.62,-110);c.lineTo(-15.5*.3,-110);c.lineTo(-22*.3,-24);c.closePath();sx5_f(c,D?'rgba(255,220,220,.06)':'rgba(255,255,255,.3)');
  c.beginPath();c.moveTo(22*.38,-24);c.lineTo(15.5*.38,-110);c.lineTo(17,-110);c.lineTo(24,-24);c.closePath();sx5_f(c,D?'rgba(0,0,0,.3)':'rgba(70,20,50,.2)');
  c.beginPath();c.moveTo(22*.72,-24);c.lineTo(15.5*.72,-110);c.lineTo(17,-110);c.lineTo(24,-24);c.closePath();sx5_f(c,D?'rgba(0,0,0,.2)':'rgba(70,20,50,.14)');
  /* the courses of stone in the bands */
  c.beginPath();for(const y of[-37,-51,-65,-79,-95]){const w=sx5_lhw(y);c.moveTo(-w,y);c.quadraticCurveTo(0,y+6,w,y)}
  for(const q of[[-12,-30,-44],[6,-30,-44],[-4,-44,-58],[14,-44,-58],[-14,-58,-72],[4,-58,-72],[-6,-72,-86],[10,-72,-86],[-12,-86,-104],[2,-86,-104]]){const ym=(q[1]+q[2])/2,yy=ym+(q[1]-q[2])*.25;c.moveTo(q[0],yy+3);c.lineTo(q[0]*.98,yy-3)}
  sx5_s(c,D?'rgba(0,0,0,.35)':'rgba(90,60,60,.2)',1);
  if(D){c.beginPath();c.moveTo(8,-40);c.lineTo(4,-50);c.lineTo(9,-56);c.lineTo(6,-66);c.moveTo(-12,-80);c.lineTo(-6,-88);c.lineTo(-9,-96);sx5_s(c,'#0e0a10',1.6);sx5_s(c,'rgba(255,60,40,.4)',.6)}
  c.restore();
  /* the outline of the tower and its band edges */
  c.beginPath();for(const b of B.slice(1)){const w=sx5_lhw(b[0]);c.moveTo(-w,b[0]);c.quadraticCurveTo(0,b[0]+6,w,b[0])}sx5_s(c,D?'rgba(0,0,0,.6)':'rgba(43,33,48,.55)',1.4);
  sx5_lhBand(c,-30,-104);sx5_s(c,OUT,2.4);
  /* the door, its stone surround, a life ring on the wall (a broken one and a skull in the dark) */
  c.beginPath();c.moveTo(-7.4,-28.6);c.lineTo(-7.4,-41);c.quadraticCurveTo(0,-49,7.4,-41);c.lineTo(7.4,-28.6);c.closePath();fs(c,STONE2,OUT,1.6);
  c.beginPath();c.moveTo(-5,-28.4);c.lineTo(-5,-40);c.quadraticCurveTo(0,-45.6,5,-40);c.lineTo(5,-28.4);c.closePath();fs(c,D?'#2a1a1a':'#7a4a28',OUT,1.3);
  c.beginPath();c.moveTo(-1.7,-28.6);c.lineTo(-1.7,-43.4);c.moveTo(1.7,-28.6);c.lineTo(1.7,-43.4);sx5_s(c,D?'#140c0e':'#5a3418',.9);
  c.beginPath();c.moveTo(-5,-32);c.lineTo(1,-32);c.moveTo(-5,-39);c.lineTo(1,-39);sx5_s(c,'#2b2130',1.4);sx5_dots(c,[[3.2,-35.4,.9]],D?'#8a8f9a':'#e2b84d');
  if(!D){c.beginPath();c.ellipse(13.6,-48,4.6,4.8,0,0,TAU);c.moveTo(16,-48);c.ellipse(13.6,-48,2.4,2.6,0,0,TAU);sx5_s(c,OUT,1.4);c.save();c.beginPath();c.ellipse(13.6,-48,4.6,4.8,0,0,TAU);c.moveTo(16,-48);c.ellipse(13.6,-48,2.4,2.6,0,0,TAU,true);c.clip('evenodd');
    sx5_f(c,'#f6f2e8');c.beginPath();c.moveTo(13.6,-48);c.arc(13.6,-48,6,-Math.PI/4,Math.PI/4);c.closePath();c.moveTo(13.6,-48);c.arc(13.6,-48,6,Math.PI*3/4,Math.PI*5/4);c.closePath();sx5_f(c,'#d8402a');c.restore();
    c.beginPath();c.ellipse(13.6,-48,4.6,4.8,0,0,TAU);sx5_s(c,OUT,1.2);line(c,13.6,-53,13.6,-55.4,'#6b4526',1)}
  else{sx5_skull(c,13.6,-50,.55);c.beginPath();c.arc(13.6,-44,4.4,.3,2.6);sx5_s(c,OUT,2.6);sx5_s(c,'#6a5a5a',1.3)}
  /* two windows up the stair, one lit */
  for(const q of[[-5.5,-64,0],[5,-95,1]]){c.beginPath();c.moveTo(q[0]-3,q[1]+4);c.lineTo(q[0]-3,q[1]-2);c.quadraticCurveTo(q[0],q[1]-6,q[0]+3,q[1]-2);c.lineTo(q[0]+3,q[1]+4);c.closePath();
    fs(c,q[2]?(D?'#ff4a2a':'#ffcf6a'):(D?'#0e0a10':'#2e3650'),OUT,1.3);if(!q[2]||D){line(c,q[0]-1.6,q[1]+2,q[0]-1.6,q[1]-1.4,'rgba(255,255,255,.35)',.8)}
    c.beginPath();c.rect(q[0]-3.6,q[1]+4,7.2,1.6);fs(c,STONE2,OUT,1)}
  /* the corbels under the gallery */
  c.beginPath();for(const x of[-14,-7,0,7,14]){c.moveTo(x-2.2,-104+Math.abs(x)*.12);c.lineTo(x-2.2,-110);c.lineTo(x+2.2,-110);c.lineTo(x+1.4,-104+Math.abs(x)*.12);c.closePath()}fs(c,STONE2,OUT,1.3);
  /* the gallery's deck */
  c.beginPath();c.moveTo(-25,-110);c.quadraticCurveTo(0,-104,25,-110);c.lineTo(25,-113.6);c.quadraticCurveTo(0,-107.6,-25,-113.6);c.closePath();fs(c,D?'#3a3540':'#9aa0b0',OUT,1.8);
  c.beginPath();c.ellipse(0,-113.6,25,5.4,0,0,TAU);fs(c,D?'#2a2630':'#7e8496',OUT,1.6);
  /* the back rail, seen through behind the lamp room */
  c.beginPath();c.ellipse(0,-122.6,24,5,0,Math.PI,TAU);sx5_s(c,OUT,2.6);sx5_s(c,IRON,1.2);
  c.beginPath();for(const a of[3.4,3.8,4.2,5.2,5.6,6]){const x=Math.cos(a)*24,y=-113.6+Math.sin(a)*5.4;c.moveTo(x,y);c.lineTo(x,y-9)}sx5_s(c,IRON,1.2);
  /* the lamp room's foot: an iron drum */
  rr(c,-14.5,-120,29,7,1.5);fs(c,D?'#2a1a1e':'#a8342a',OUT,1.6);c.beginPath();c.rect(4,-119,9.6,5.6);sx5_f(c,'rgba(40,0,10,.3)');line(c,-12,-118.6,10,-118.6,D?'rgba(255,90,70,.3)':'rgba(255,200,180,.5)',1);
  });
  /* the cone, when it points up the screen: behind the lamp room */
  const cone=()=>{c.save();c.globalCompositeOperation='lighter';const len=58+fire*26,hw=.2+fire*.14,x0=ca*6,y0=LY+sa*3;
    for(const k of[[1,.55],[.55,.85]]){const h=hw*k[0],g=c.createLinearGradient(x0,y0,x0+ca*len,y0+sa*len);g.addColorStop(0,'rgba('+LC+','+(k[1]*(.7+.3*fire)).toFixed(3)+')');g.addColorStop(1,'rgba('+LC+',0)');
      c.beginPath();c.moveTo(x0-sa*2.6*k[0],y0+ca*2.6*k[0]);c.lineTo(x0+Math.cos(aim-h)*len,y0+Math.sin(aim-h)*len);c.quadraticCurveTo(x0+ca*len*1.06,y0+sa*len*1.06,x0+Math.cos(aim+h)*len,y0+Math.sin(aim+h)*len);c.lineTo(x0+sa*2.6*k[0],y0-ca*2.6*k[0]);c.closePath();c.fillStyle=g;c.fill()}
    c.restore()};
  if(sa<0)cone();
  /* the lamp room: the light inside, the lens drum turned to the aim (its bull's-eye or its dark shutter toward us), the glazing bars */
  const flick=.9+.1*Math.sin(t*9)*Math.sin(t*3.7);
  c.beginPath();c.rect(-13.5,-138.5,27,19);sx5_f(c,D?'#3a0a0c':'#ffe08a');
  glow(c,0,LY,20,LC,.55*flick+fire*.4);
  rr(c,-8,-136,16,15,2.5);fs(c,D?'#5a1418':'#fff3c4',OUT,1.3);
  c.beginPath();for(const y of[-133,-130,-127,-124]){c.moveTo(-7.6,y);c.quadraticCurveTo(0,y+1.6,7.6,y)}sx5_s(c,D?'#9c1a1e':'#e8b84a',.9);
  const v=sa,bx=ca*6.2,sx2=-ca*6.2;
  if(v<0){const w=1.2+4.6*(-v);c.beginPath();c.ellipse(sx2,LY,w,6.4,0,0,TAU);fs(c,D?'#1a1014':'#7a4a2a',OUT,1.2);c.beginPath();c.ellipse(sx2-w*.3,LY-1,w*.4,4.4,0,0,TAU);sx5_f(c,D?'rgba(255,80,60,.3)':'rgba(255,210,150,.45)')}
  if(v>-.15){const w=1+5.2*Math.max(0,v);c.beginPath();c.ellipse(bx,LY,w,6.4,0,0,TAU);fs(c,D?'#ff5a3a':'#ffffff',OUT,1.1);c.beginPath();c.ellipse(bx,LY,w*.62,4,0,0,TAU);c.moveTo(bx+w*.28,LY);c.ellipse(bx,LY,w*.28,1.9,0,0,TAU);sx5_s(c,D?'#9c1a1e':'#f0c040',.8);
    glow(c,bx,LY,10+8*Math.max(0,v),LC,(.6+.4*fire)*Math.max(.25,v))}
  /* the glazing bars and the panes' shine */
  c.beginPath();for(const x of[-13.5,-6.8,0,6.8,13.5]){c.moveTo(x,-138.5);c.lineTo(x,-119.5)}c.moveTo(-13.5,-129);c.lineTo(13.5,-129);sx5_s(c,OUT,2.6);sx5_s(c,IRON,1.2);
  c.beginPath();c.moveTo(-12,-121);c.lineTo(-8.4,-137);c.moveTo(-10,-121);c.lineTo(-7.6,-131);c.moveTo(8.4,-122);c.lineTo(10.4,-131);sx5_s(c,'rgba(255,255,255,'+(D?.18:.55)+')',1);
  if(D){c.beginPath();c.moveTo(-6.8,-133);c.lineTo(-3,-130);c.lineTo(-5,-126);c.moveTo(-3,-130);c.lineTo(0,-131.4);c.moveTo(6.8,-124);c.lineTo(10,-127);sx5_s(c,'rgba(255,200,190,.5)',.7)}
  if(fire>0){c.beginPath();c.rect(-13.5,-138.5,27,19);sx5_f(c,'rgba(255,255,255,'+(fire*.55).toFixed(3)+')')}
  /* the cone, when it points down the screen: in front of the lamp room, behind the keeper */
  if(sa>=0)cone();
  /* the keeper on the gallery wiping the glass (he shields his eyes at the flash): an oilskin and a sou'wester (a drowned man in the dark) */
  const kx=-20.5,ky=-114,wipe=Math.sin(t*3.2),shield=fire>.15;
  { const coat=D?'#5a5640':'#f2c230',coat2=D?'#3e3a2c':'#c9961a',skin=D?ROT:'#efc29a';
    c.beginPath();c.moveTo(kx-4.6,ky);c.lineTo(kx-5.2,ky-10);c.quadraticCurveTo(kx-4.6,ky-14.6,kx,ky-14.6);c.quadraticCurveTo(kx+4.6,ky-14.6,kx+5.2,ky-10);c.lineTo(kx+4.6,ky);c.closePath();fs(c,coat,OUT,1.5);
    c.beginPath();c.moveTo(kx+1.6,ky-14);c.lineTo(kx+1.6,ky-1);c.lineTo(kx+5,ky);c.lineTo(kx+5.2,ky-10);c.closePath();sx5_f(c,coat2);
    sx5_dots(c,[[kx+.4,ky-11,.7],[kx+.4,ky-7.6,.7],[kx+.4,ky-4.2,.7]],D?'#2a2228':'#5a3a1a');
    /* the arm: wiping the pane with a rag, or up against the glare */
    const sx=kx+3.4,sy=ky-12,hx=shield?kx+3:sx+6.4+wipe*1.2,hy=shield?ky-21:sy-2.6+Math.cos(t*3.2)*2.6;
    c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((sx+hx)/2+1,(sy+hy)/2+2,hx,hy);sx5_s(c,OUT,4.4);sx5_s(c,coat,2.6);
    if(!shield){c.beginPath();c.moveTo(hx-1,hy-2.4);c.lineTo(hx+2.4,hy-2);c.lineTo(hx+2.8,hy+2.6);c.lineTo(hx-.4,hy+3.4);c.closePath();fs(c,D?'#6a5a5a':'#e9e6da',OUT,.9)}
    c.beginPath();c.ellipse(hx,hy,1.6,1.6,0,0,TAU);fs(c,skin,OUT,.9);
    /* the head: a white beard, a sou'wester with its brim down the neck */
    const hx2=kx+.6,hy2=ky-18.4;c.beginPath();c.ellipse(hx2,hy2,4.2,4.4,0,0,TAU);fs(c,skin,OUT,1.3);
    if(!D){c.beginPath();c.moveTo(hx2-3.6,hy2+.4);c.quadraticCurveTo(hx2-3.4,hy2+6.4,hx2+.8,hy2+6.8);c.quadraticCurveTo(hx2+4.4,hy2+5.6,hx2+4,hy2+.6);c.quadraticCurveTo(hx2+.4,hy2+2.6,hx2-3.6,hy2+.4);fs(c,'#f4f2ee',OUT,1);
      sx5_dots(c,[[hx2+2.1,hy2-.6,.75,.9]],'#1b1020');c.beginPath();c.ellipse(hx2+3.6,hy2+.6,1.2,1,0,0,TAU);fs(c,'#e89a7a',OUT,.8)}
    else{sx5_dots(c,[[hx2+1.6,hy2+2.4,2,1.4]],'#1a0e10');zeye(c,hx2+2.1,hy2-.6,.8);c.beginPath();c.moveTo(hx2-3,hy2+2);c.quadraticCurveTo(hx2-4,hy2+7,hx2-2,hy2+9);c.moveTo(hx2+1,hy2+4);c.quadraticCurveTo(hx2,hy2+8,hx2+1.4,hy2+10);sx5_s(c,'#3e5a2a',1.2)}
    c.beginPath();c.moveTo(hx2-5.6,hy2-1);c.quadraticCurveTo(hx2-5,hy2-7.6,hx2+.4,hy2-7.4);c.quadraticCurveTo(hx2+5,hy2-7,hx2+5.4,hy2-2.4);c.lineTo(hx2+6.6,hy2-1.6);c.quadraticCurveTo(hx2+1,hy2-3.6,hx2-4,hy2-2.4);c.lineTo(hx2-6.6,hy2+3.6);c.lineTo(hx2-7.4,hy2+.4);c.closePath();fs(c,coat,OUT,1.3);
    line(c,hx2-3.6,hy2-5,hx2+1,hy2-6.2,'rgba(255,255,255,.45)',1)}
  /* the gull on the rail (a crow with a red eye in the dark), now and then it lifts its wings */
  { const gx=22,gy=-121.4,fl=Math.pow(Math.max(0,Math.sin(t*.9+1)),10),bob=Math.sin(t*2.4)*.3,body=D?'#1a1620':'#f6f6f2',wing=D?'#2a2430':'#9aa4b4';
    c.beginPath();c.moveTo(gx-4.4,gy-1+bob);c.lineTo(gx-7.6,gy+.4+bob);c.lineTo(gx-4.2,gy+1.4+bob);c.closePath();fs(c,D?'#1a1620':'#2b2130',OUT,.8);
    c.beginPath();c.ellipse(gx-.6,gy-1.4+bob,4.6,2.8,-.12,0,TAU);fs(c,body,OUT,1.1);
    c.beginPath();c.moveTo(gx-3,gy-2.6+bob);c.quadraticCurveTo(gx-5.6-fl*2,gy-6-fl*7+bob,gx-8-fl*2,gy-3-fl*9+bob);c.quadraticCurveTo(gx-3,gy-.4-fl*3+bob,gx+1.4,gy-1.6+bob);c.closePath();fs(c,wing,OUT,1);
    c.beginPath();c.ellipse(gx+2.8,gy-4.6+bob,2.2,2,0,0,TAU);fs(c,body,OUT,1);
    poly(c,[gx+4.6,gy-5,gx+7.6,gy-4.2,gx+4.6,gy-3.6]);fs(c,D?'#3a3038':'#f2b630',OUT,.7);
    if(D)zeye(c,gx+3.2,gy-5.2,.55);else sx5_dots(c,[[gx+3.2,gy-5.2,.55]],'#1b1020');
    line(c,gx-1,gy+1.2+bob,gx-1,gy+2.6,D?'#3a3038':'#f2b630',.8);line(c,gx+1,gy+1+bob,gx+1,gy+2.6,D?'#3a3038':'#f2b630',.8)}
  /* the front rail */
  c.beginPath();c.ellipse(0,-122.6,24,5,0,0,Math.PI);sx5_s(c,OUT,2.8);sx5_s(c,D?'#3a2a2e':'#4a3a40',1.3);
  c.beginPath();for(let i=0;i<=10;i++){const a=i/10*Math.PI,x=Math.cos(a)*24,y=-113.6+Math.sin(a)*5.4;c.moveTo(x,y);c.lineTo(x,y-9)}sx5_s(c,OUT,2.4);sx5_s(c,D?'#3a2a2e':'#4a3a40',1);
  if(D){c.beginPath();c.moveTo(14,-110);c.quadraticCurveTo(18,-104,15,-98);sx5_s(c,OUT,2.2);sx5_s(c,'#5a5260',1)}
  tw_still(c,D?'lhRoofD':'lhRoof',c=>{
  /* the roof: a dome with ribs, the vent ball, a weathervane (a black crown of spikes in the dark) */
  c.beginPath();c.ellipse(0,-138.6,17.4,3.6,0,0,TAU);fs(c,D?'#1e1a22':'#8a2a22',OUT,1.6);
  c.beginPath();c.moveTo(-15.6,-139.6);c.quadraticCurveTo(-14.6,-152,0,-153.4);c.quadraticCurveTo(14.6,-152,15.6,-139.6);c.quadraticCurveTo(0,-136,-15.6,-139.6);c.closePath();fs(c,D?'#2a2430':'#c8402e',OUT,1.8);
  c.beginPath();c.moveTo(-11,-141.6);c.quadraticCurveTo(-9.6,-149.6,-2,-151.6);c.lineTo(-1.2,-149.4);c.quadraticCurveTo(-7,-148,-8,-141);c.closePath();sx5_f(c,D?'rgba(255,200,200,.1)':'rgba(255,190,170,.55)');
  c.beginPath();c.moveTo(6,-138.2);c.quadraticCurveTo(10,-147,4,-152.6);c.quadraticCurveTo(13.6,-151,15.6,-139.6);c.closePath();sx5_f(c,'rgba(40,0,10,.3)');
  c.beginPath();for(const x of[-9,-3,3,9]){c.moveTo(x*1.5,-138.2);c.quadraticCurveTo(x*1.3,-148,x*.3,-153)}sx5_s(c,'rgba(43,33,48,.5)',1);
  if(D){c.beginPath();for(const x of[-14,-7,0,7,14]){const y=-139.4+Math.abs(x)*.05;c.moveTo(x-1.8,y);c.lineTo(x,y-6-(x?0:3));c.lineTo(x+1.8,y)}fs(c,'#141018',OUT,1.1)}
  c.beginPath();c.ellipse(0,-155.4,3.2,3,0,0,TAU);fs(c,D?'#141018':'#3a2e34',OUT,1.3);sx5_dots(c,[[-1,-156.4,1,.8]],'rgba(255,255,255,.4)');
  line(c,0,-158,0,-166,OUT,2.4);line(c,0,-158,0,-166,D?'#5a5260':'#e2b84d',1);
  if(!D){poly(c,[-6,-163,4,-163,4,-165,6.6,-164,4,-163,4,-161.2,-6,-163]);c.beginPath();c.moveTo(-6,-164);c.lineTo(5,-164);c.lineTo(3,-166);c.moveTo(5,-164);c.lineTo(3,-162);c.moveTo(-6,-164);c.lineTo(-7.6,-166);c.moveTo(-6,-164);c.lineTo(-7.6,-162);sx5_s(c,OUT,2.2);sx5_s(c,'#e2b84d',.9)}
  else{sx5_skull(c,0,-168,.42)}
  });
  /* a thread of lamp smoke from the vent */
  c.beginPath();for(let i=0;i<4;i++){const u=(t*.25+i/4)%1,x=3+u*8+Math.sin(t*1.5+i*2)*2,y=-157-u*22,r=1.4+u*3;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,D?'rgba(40,20,30,.35)':'rgba(230,230,240,.35)');
  /* the flash */
  if(fire>0){glow(c,0,LY,30+fire*46,LC,fire*.85);c.save();c.globalCompositeOperation='lighter';c.translate(bx*.6,LY);c.rotate(t*.6);c.beginPath();
    for(let i=0;i<4;i++){const a=i*Math.PI/2,L=(i%2?16:24)*fire+4;c.moveTo(Math.cos(a)*L,Math.sin(a)*L);c.lineTo(Math.cos(a+.18)*2.4,Math.sin(a+.18)*2.4);c.lineTo(0,0);c.lineTo(Math.cos(a-.18)*2.4,Math.sin(a-.18)*2.4);c.closePath()}
    c.fillStyle='rgba('+LC+','+(fire*.9).toFixed(3)+')';c.fill();c.restore()}}
/* a small skull (the game's tG_skull when it is there, else drawSkull) */
function sx5_skull(c,x,y,s){if(typeof tG_skull==='function')tG_skull(c,x,y,s);else drawSkull(c,x,y,s)}
function TOWER_ART_lighthouse(c,l,st){c.save();try{sx5_lh(c,st||{},false)}finally{c.restore()}}
function DTOWER_ART_lighthouse(c,l,st){c.save();try{sx5_lh(c,st||{},true)}finally{c.restore()}}

/* ===================== 4. the raiders' longboat: drawLongboat(c,t,row,full) =====================
   Origin at the water line under its middle, facing right: hull x -108..+121, pennant -141, oars reach y +17, wake to x -173, spray to x +144.
   row = stroke phase (radians, keep it growing); full 0..1 = how many of the 9 raiders are aboard. */
/* the hull's sheer (top) and keel (bottom) lines at x */
function sx5_bTop(x){const a=Math.max(0,(Math.abs(x)-58)/38);return-20-30*a*a-2*(x/96)*(x/96)}
function sx5_bBot(x){const a=Math.max(0,(Math.abs(x)-68)/28);return 3-55*Math.pow(a,2.1)}
/* the raiders behind the gunwale, drawn together layer by layer (a few draws for the lot): R = [[x, y (the neck), kind, index]];
   kind 0 axe, 1 spear, 2 rower, 3 horn-helmed shouter */
function sx5_raiders(c,R,t,row){if(!R.length)return;const sk='#84c043',sk2='#6a9a36';
  const Q=R.map(q=>[q[0]+(q[2]===2?-Math.cos(row)*2.2:0),q[1]+Math.sin(t*3+q[3]*1.7)*.8,q[2],q[3]]),K=k=>Q.filter(q=>q[2]===k);
  const SP=K(1);if(SP.length){sx5_bars(c,SP.map(q=>[q[0]-5,q[1]+6,q[0]-2,q[1]-34]),1.5,'#8a5a30');
    c.beginPath();for(const q of SP){const x=q[0]-5,y=q[1];c.moveTo(x+3.6,y-42);c.lineTo(x+5.2,y-33);c.lineTo(x+3,y-31);c.lineTo(x+1.2,y-34);c.closePath()}fs(c,'#c8ccd8',OUT,1.1)}
  const AX=K(0);if(AX.length){const R2=AX.map(q=>{const a=-.5+Math.sin(t*2.6+q[3])*.25,cs=Math.cos(a),sn=Math.sin(a),ox=q[0]+6,oy=q[1]+2;return(px,py)=>[ox+px*cs-py*sn,oy+px*sn+py*cs]});
    sx5_bars(c,R2.map(f=>{const p0=f(0,0),p1=f(0,-22);return[p0[0],p0[1],p1[0],p1[1]]}),1.8,'#8a5a30');
    c.beginPath();for(const f of R2){const p=f(-.8,-20),c1=f(7,-25),p1=f(8.6,-17),c2=f(5,-15.4),p2=f(-.8,-15);c.moveTo(p[0],p[1]);c.quadraticCurveTo(c1[0],c1[1],p1[0],p1[1]);c.quadraticCurveTo(c2[0],c2[1],p2[0],p2[1]);c.closePath()}fs(c,'#b8bcc8',OUT,1.2);
    c.beginPath();for(const f of R2){const p=f(1,-19),q=f(6.6,-19.6);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])}sx5_s(c,'rgba(255,255,255,.7)',.9)}
  c.beginPath();for(const q of Q){c.moveTo(q[0]+7,q[1]+4);c.ellipse(q[0],q[1]+4,7,4.6,0,0,TAU)}fs(c,'#7a5232',OUT,1.4);
  c.beginPath();for(const q of Q){const x=q[0],y=q[1];c.moveTo(x-4,y-6);c.lineTo(x-13,y-9.6);c.lineTo(x-5.4,y-2);c.closePath();c.moveTo(x+3.4,y-6.4);c.lineTo(x+9.6,y-11.6);c.lineTo(x+5.2,y-3.4);c.closePath()}fs(c,sk2,OUT,1.2);
  c.beginPath();for(const q of Q){c.moveTo(q[0]+5.4,q[1]-4);c.ellipse(q[0],q[1]-4,5.4,5.6,0,0,TAU)}fs(c,sk,OUT,1.4);
  c.beginPath();for(const q of Q){const x=q[0],y=q[1];c.moveTo(x+3.6,y-5);c.quadraticCurveTo(x+9.4,y-3.6,x+8.4,y-1.4);c.quadraticCurveTo(x+6,y-1.4,x+3.6,y-2.2);c.closePath()}fs(c,sk,OUT,1.1);
  sx5_dots(c,Q.map(q=>[q[0]+2.6,q[1]-5.6,1.3,1.4]),'#fff8c8');sx5_dots(c,Q.map(q=>[q[0]+3.1,q[1]-5.5,.6,.75]),'#1b1020');
  c.beginPath();for(const q of Q){c.moveTo(q[0]+.8,q[1]-7.6);c.lineTo(q[0]+4.2,q[1]-6.6)}const M=Q.filter(q=>q[2]!==2);for(const q of M){c.moveTo(q[0]+2,q[1]+.2);c.lineTo(q[0]+5.4,q[1]-.2)}sx5_s(c,OUT,1.1);
  if(M.length)sx5_dots(c,M.map(q=>[q[0]+3,q[1]+.6,.5,.7]),'#fffbe6');
  c.beginPath();for(const q of Q){const x=q[0],y=q[1];c.moveTo(x-5.8,y-5.4);c.quadraticCurveTo(x-5.6,y-11.6,x,y-11.4);c.quadraticCurveTo(x+5.6,y-11.6,x+5.8,y-5.6);c.closePath()}fs(c,'#7a808e',OUT,1.3);
  c.beginPath();for(const q of Q){c.moveTo(q[0]-3.6,q[1]-9);c.lineTo(q[0]-.4,q[1]-10.4)}sx5_s(c,'rgba(255,255,255,.5)',1);
  const HN=K(3);if(HN.length){c.beginPath();for(const q of HN)for(const s of[-1,1]){const x=q[0],y=q[1];c.moveTo(x+s*4,y-8.6);c.quadraticCurveTo(x+s*10,y-10,x+s*9.6,y-17);c.quadraticCurveTo(x+s*8,y-12,x+s*3,y-10.4)}fs(c,'#efe3c4',OUT,1.1)}
  const RW=K(2);if(RW.length){c.beginPath();for(const q of RW){c.moveTo(q[0]-6,q[1]-6.4);c.lineTo(q[0]+5.8,q[1]-6.4)}sx5_s(c,'#4a4f5c',1.4)}}
function drawLongboat(c,t,row,full){t=t||0;row=row||0;full=clamp(full==null?1:+full,0,1);c.save();c.lineJoin='round';c.lineCap='round';
  /* the water about the hull: its shadow below, the wake trailing back (drawn before the boat, it does not bob) */
  c.beginPath();c.ellipse(-4,6,98,7,0,0,TAU);sx5_f(c,'rgba(10,25,45,.3)');
  c.beginPath();for(let k=0;k<2;k++){const sy=k?7:-2.5,dy=k?.11:-.05;for(let j=0;j<7;j++){const u=((j/7)+t*.35)%1,x=-86-u*80,y=sy+(x+86)*-dy,w=7-u*4;c.moveTo(x+w,y);c.quadraticCurveTo(x,y-1.4-k*.4,x-w,y)}}
  sx5_s(c,'rgba(255,255,255,.55)',1.8);
  c.beginPath();for(let j=0;j<9;j++){const u=((j/9)+t*.35)%1,x=-88-u*74,r=1.4*(1-u)+.4;c.moveTo(x+r,1.6+Math.sin(j*2.3)*3);c.ellipse(x,1.6+Math.sin(j*2.3)*3,r,r*.6,0,0,TAU)}sx5_f(c,'rgba(255,255,255,.5)');
  c.save();c.translate(0,Math.sin(t*1.6)*1.2);
  const N=Math.round(full*9),SL=[[-66,1],[-48,2],[-30,0],[-14,2],[8,3],[24,2],[40,1],[56,2],[72,0]],ORD=[4,1,7,2,6,0,3,8,5],on=new Set(ORD.slice(0,N));
  /* still pictures (sx5_memo): the inside with the mast and its rigging; the hull; the shields, the tail and the dragon */
  sx5_memo(c,'boatIn',[-100,-136,100,8],c=>{c.lineJoin='round';c.lineCap='round';
  /* the far side's rail and the dark inside of the boat */
  c.beginPath();for(let x=-84;x<=84;x+=6){const y=sx5_bTop(x)-6;x===-84?c.moveTo(x,y):c.lineTo(x,y)}for(let x=84;x>=-84;x-=6)c.lineTo(x,sx5_bTop(x)+1);c.closePath();fs(c,'#3a2618',OUT,1.6);
  c.beginPath();for(let x=-84;x<=84;x+=6){const y=sx5_bTop(x)-6;x===-84?c.moveTo(x,y):c.lineTo(x,y)}sx5_s(c,'#8a5a34',1.6);
  /* the mast, the yard and the sail, half raised (black, the red claw of the raiders on it) */
  sx5_bars(c,[[-4,-18,-4,-130]],3.6,'#6b4526');line(c,-5.2,-24,-5.2,-126,'rgba(255,220,170,.35)',1);
  c.beginPath();c.moveTo(-4,-128);c.lineTo(94,-48);c.moveTo(-4,-128);c.lineTo(-94,-50);c.moveTo(-4,-112);c.lineTo(-24,-24);c.moveTo(-4,-112);c.lineTo(16,-24);sx5_s(c,'rgba(43,33,48,.8)',1);});
  const bil=Math.sin(t*1.7)*2.2,yL=-118,yB=-74;
  c.beginPath();c.moveTo(-46,yL+2);c.quadraticCurveTo(-52-bil,(yL+yB)/2,-44,yB);for(let i=0;i<=6;i++){const x=lerp(-44,36,i/6);c.quadraticCurveTo(x-6.6,yB+6+bil*.3+(i%2)*2,x,yB+(i===0||i===6?0:1.6))}
  c.quadraticCurveTo(43+bil,(yL+yB)/2,38,yL+2);c.closePath();fs(c,'#2a2632',OUT,2);
  c.save();c.clip();c.beginPath();c.rect(-40,yL,14,60);c.rect(-12,yL,14,60);c.rect(16,yL,14,60);sx5_f(c,'rgba(255,255,255,.05)');
  c.beginPath();c.moveTo(-46,yL);c.quadraticCurveTo(-49-bil,(yL+yB)/2,-42,yB+6);c.lineTo(-34,yB+6);c.quadraticCurveTo(-40-bil,(yL+yB)/2,-38,yL);c.closePath();sx5_f(c,'rgba(255,255,255,.08)');
  c.beginPath();c.moveTo(38,yL);c.quadraticCurveTo(43+bil,(yL+yB)/2,36,yB+6);c.lineTo(24,yB+6);c.quadraticCurveTo(32+bil,(yL+yB)/2,28,yL);c.closePath();sx5_f(c,'rgba(0,0,0,.25)');
  c.restore();
  /* the claw: three red slashes */
  c.beginPath();for(const d of[-9,0,9]){c.moveTo(-14+d,-110);c.quadraticCurveTo(-6+d,-96,-8+d*1.2,-80);c.quadraticCurveTo(-3+d,-95,-11+d,-110);c.closePath()}fs(c,'#b8261e',OUT,1.2);
  c.beginPath();c.moveTo(-40,yB+2);c.lineTo(34,yB+2);sx5_s(c,'rgba(255,255,255,.12)',1.2);
  sx5_bars(c,[[-50,-117,42,-121]],2.6,'#5a3a22');
  c.beginPath();for(let i=0;i<7;i++){const x=-40+i*12.4,y=-117.6-i*.55;c.moveTo(x+6.2,y);c.ellipse(x,y,6.2,3.4,0,0,TAU)}sx5_s(c,OUT,2.2);sx5_f(c,'#3a3440');
  c.beginPath();for(let i=0;i<7;i++){const x=-40+i*12.4,y=-118.6-i*.55;c.moveTo(x-3,y);c.lineTo(x+2,y-1.2)}sx5_s(c,'rgba(255,255,255,.14)',1);
  line(c,-4,-130,-4,-138,OUT,2.6);line(c,-4,-130,-4,-138,'#6b4526',1.2);flag(c,-4,-139,t,'#b8261e',16,7);
  /* the raiders aboard (behind the near side), from the middle out as the boat fills */
  sx5_raiders(c,SL.map((q,i)=>[q[0],sx5_bTop(q[0])-8,q[1],i]).filter(q=>on.has(q[3])),t,row);
  /* the hull: dark planks laid over one another, a red strake under the rail */
  const hull=()=>{c.beginPath();for(let x=-96;x<=96;x+=4){const y=sx5_bTop(x);x===-96?c.moveTo(x,y):c.lineTo(x,y)}for(let x=96;x>=-96;x-=4)c.lineTo(x,sx5_bBot(x));c.closePath()};
  sx5_memo(c,'boatHull',[-100,-58,100,8],c=>{c.lineJoin='round';c.lineCap='round';
  hull();fs(c,'#6b4628',OUT,2.6);
  c.save();hull();c.clip();
  c.beginPath();for(let x=-96;x<=96;x+=4){const y=sx5_bTop(x);x===-96?c.moveTo(x,y):c.lineTo(x,y)}for(let x=96;x>=-96;x-=4)c.lineTo(x,lerp(sx5_bTop(x),sx5_bBot(x),.26));c.closePath();sx5_f(c,'#8a2a22');
  c.beginPath();for(let x=-96;x<=96;x+=4){const y=lerp(sx5_bTop(x),sx5_bBot(x),.62);x===-96?c.moveTo(x,y):c.lineTo(x,y)}for(let x=96;x>=-96;x-=4)c.lineTo(x,sx5_bBot(x)+2);c.closePath();sx5_f(c,'#4e321c');
  for(const k of[.26,.44,.62,.8]){c.beginPath();for(let x=-96;x<=96;x+=4){const y=lerp(sx5_bTop(x),sx5_bBot(x),k);x===-96?c.moveTo(x,y):c.lineTo(x,y)}sx5_s(c,'#2b1a10',1.4);
    c.beginPath();for(let x=-92;x<=92;x+=4){const y=lerp(sx5_bTop(x),sx5_bBot(x),k)+1.6;x===-92?c.moveTo(x,y):c.lineTo(x,y)}sx5_s(c,k<.3?'rgba(255,170,150,.35)':'rgba(255,210,160,.22)',1)}
  /* rivets in rows, the water's light on the lower planks */
  const RV=[];for(let x=-80;x<=80;x+=10)for(const k of[.35,.71])RV.push([x+(k>.5?5:0),lerp(sx5_bTop(x),sx5_bBot(x),k),.8]);sx5_dots(c,RV,'#c9a46a');
  c.restore();hull();sx5_s(c,OUT,2.6);
  /* the rail */
  c.beginPath();for(let x=-94;x<=94;x+=4){const y=sx5_bTop(x)+.5;x===-94?c.moveTo(x,y):c.lineTo(x,y)}sx5_s(c,OUT,4.4);sx5_s(c,'#9a6a3c',2);});
  c.beginPath();for(let x=-70;x<=70;x+=14){c.moveTo(x,-2.4+Math.sin(t*3+x*.1));c.lineTo(x+7,-2.4+Math.sin(t*3+x*.1+1))}sx5_s(c,'rgba(170,220,255,.25)',1.2);
  /* the oars, in unison: out and down to the water before the hull (nearer water is lower on screen), dipped on the sweep back */
  const OX=[-56,-38,-20,-2,16,34,52],ph=row,dip=Math.max(0,Math.sin(ph)),lift=Math.max(0,-Math.sin(ph)),bx=12*Math.cos(ph)-10,by=15-8*lift;
  const OE=OX.map(x=>[x,sx5_bTop(x)+9,x+bx,by]);
  c.beginPath();for(const o of OE){c.moveTo(o[0],o[1]);c.lineTo(o[2],o[3])}sx5_s(c,OUT,4.2);sx5_s(c,'#c9a46a',2.2);
  c.beginPath();for(const o of OE){const a=Math.atan2(o[3]-o[1],o[2]-o[0]),ex=o[2]-Math.cos(a)*1.6,ey=o[3]-Math.sin(a)*1.6;c.moveTo(ex+Math.cos(a)*6.4,ey+Math.sin(a)*6.4);c.ellipse(ex,ey,6.4,2.7,a,0,TAU)}fs(c,'#b8261e',OUT,1.3);
  if(dip>0){c.beginPath();for(const o of OE){const r=4+(1-dip)*7;c.moveTo(o[2]+r,o[3]+1.6);c.ellipse(o[2],o[3]+1.6,r,r*.34,0,0,TAU)}sx5_s(c,'rgba(255,255,255,'+(.35+.45*dip).toFixed(3)+')',1.3);
    c.beginPath();for(const o of OE){c.moveTo(o[2]+4.6,o[3]+1.2);c.ellipse(o[2],o[3]+1.2,4.6,1.6,0,0,TAU)}sx5_f(c,'rgba(40,90,120,'+(.55*dip).toFixed(3)+')')}
  else{c.beginPath();for(const o of OE)for(let d=0;d<3;d++){const px=o[2]-2+d*2.4,py=o[3]+3+(1-lift)*0+d*1.6+lift*3*(d%2);c.moveTo(px+.8,py);c.ellipse(px,py,.8,1,0,0,TAU)}sx5_f(c,'rgba(255,255,255,'+(.25+.6*lift).toFixed(3)+')')}
  /* the shields along the side, each painted its own way, an iron boss */
  sx5_memo(c,'boatFront',[-114,-104,124,16],c=>{c.lineJoin='round';c.lineCap='round';
  const SH=[-63,-45,-27,-9,9,27,45,63],CS=[['#b8261e','#e2b84d'],['#e2b84d','#2b2130'],['#3f6a3a','#e6dfc8'],['#e6dfc8','#b8261e']];
  c.beginPath();for(const x of SH){const y=sx5_bTop(x)+3.5;c.moveTo(x+8.4,y);c.ellipse(x,y,8.4,8.4,0,0,TAU)}sx5_s(c,OUT,4.4);
  for(let i=0;i<SH.length;i++){const x=SH[i],y=sx5_bTop(x)+3.5;c.beginPath();c.ellipse(x,y,8.4,8.4,0,0,TAU);sx5_f(c,CS[i%4][0])}
  c.save();c.beginPath();for(const x of SH){const y=sx5_bTop(x)+3.5;c.moveTo(x+8.4,y);c.ellipse(x,y,8.4,8.4,0,0,TAU)}c.clip();
  for(let i=0;i<SH.length;i++){const x=SH[i],y=sx5_bTop(x)+3.5,C=CS[i%4];c.beginPath();
    if(i%4===0){c.moveTo(x,y);c.arc(x,y,8.6,-Math.PI/2,0);c.closePath();c.moveTo(x,y);c.arc(x,y,8.6,Math.PI/2,Math.PI);c.closePath()}
    else if(i%4===1){for(let k=0;k<3;k++){const a=k*TAU/3+.3;c.moveTo(x,y);c.arc(x,y,8.6,a,a+.55);c.closePath()}}
    else if(i%4===2){c.rect(x-2.4,y-8.6,4.8,17.2)}else{c.moveTo(x-8.6,y);c.quadraticCurveTo(x,y-4.4,x+8.6,y);c.quadraticCurveTo(x,y+4.4,x-8.6,y)}sx5_f(c,C[1])}
  c.beginPath();for(const x of SH){const y=sx5_bTop(x)+3.5;c.moveTo(x+2,y+6);c.ellipse(x+2,y+6,9,4,0,0,TAU)}sx5_f(c,'rgba(20,10,20,.2)');c.restore();
  c.beginPath();for(const x of SH){const y=sx5_bTop(x)+3.5;c.moveTo(x+7.6,y);c.ellipse(x,y,7.6,7.6,0,0,TAU)}sx5_s(c,'rgba(43,33,48,.7)',1.3);
  c.beginPath();for(const x of SH){const y=sx5_bTop(x)+3.5;c.moveTo(x+2.6,y);c.ellipse(x,y,2.6,2.6,0,0,TAU)}fs(c,'#9aa0b0',OUT,1.2);sx5_dots(c,SH.map(x=>[x-.8,sx5_bTop(x)+2.6,.9]),'#f0f2f8');
  c.beginPath();for(const x of SH){const y=sx5_bTop(x)+3.5;c.moveTo(x-6.6,y-2.4);c.quadraticCurveTo(x-5.4,y-6.4,x-1.6,y-7.2)}sx5_s(c,'rgba(255,255,255,.4)',1.1);
  /* the stern: a tail curling up and back */
  c.beginPath();c.moveTo(-93,-46);c.quadraticCurveTo(-100,-62,-104,-72);c.quadraticCurveTo(-108,-84,-99,-87);c.quadraticCurveTo(-92,-88,-93,-81);c.quadraticCurveTo(-94,-77,-98,-78);sx5_s(c,OUT,7.4);sx5_s(c,'#6b4628',4.6);
  c.beginPath();c.moveTo(-95,-50);c.quadraticCurveTo(-100,-62,-103.4,-71);sx5_s(c,'rgba(255,200,150,.3)',1.2);
  c.beginPath();for(const q of[[-99,-60],[-102,-68],[-104,-76]]){c.moveTo(q[0]+1.6,q[1]);c.lineTo(q[0]+5.2,q[1]-3.4);c.lineTo(q[0]+2.6,q[1]-4.4)}fs(c,'#b8261e',OUT,1);
  /* the prow: a dragon's neck rising to a snarling head, a red crest, a gold eye */
  c.beginPath();c.moveTo(91,-44);c.quadraticCurveTo(100,-62,96,-76);c.quadraticCurveTo(95,-86,103,-90);sx5_s(c,OUT,10);sx5_s(c,'#6b4628',7.2);
  c.beginPath();c.moveTo(94.6,-50);c.quadraticCurveTo(101.6,-64,98.4,-76);sx5_s(c,'rgba(40,20,10,.4)',2);
  c.beginPath();for(const q of[[90,-54,-1],[88.6,-63,-1],[89,-72,-1],[91.6,-81,0]]){c.moveTo(q[0]+2.6,q[1]+3);c.lineTo(q[0]-4.6,q[1]+1);c.lineTo(q[0]+1.6,q[1]-3.4)}fs(c,'#b8261e',OUT,1.1);
  c.beginPath();for(const y of[-52,-60,-68]){c.moveTo(94+(y+52)*-.1,y);c.quadraticCurveTo(97,y+2.4,100,y-.6)}sx5_s(c,'rgba(40,20,10,.5)',1);
  c.save();c.translate(103,-90);
  c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(-7,-8,1,-9);c.lineTo(15,-6.4);c.quadraticCurveTo(18,-5.4,17,-3);c.lineTo(5,-1.4);c.lineTo(15,2.6);c.quadraticCurveTo(14,5.4,10,5);c.lineTo(-1,5.6);c.quadraticCurveTo(-5,6,-6,2);c.closePath();fs(c,'#7a5232',OUT,1.8);
  c.beginPath();c.moveTo(5,-1.4);c.lineTo(15,2.6);c.lineTo(14.4,1.2);c.lineTo(5.4,-.4);c.closePath();c.moveTo(5,-1.4);c.lineTo(17,-3);c.lineTo(16,-2);c.closePath();sx5_f(c,'#8a1a16');
  c.beginPath();for(const x of[8,11,14]){c.moveTo(x,-2.4);c.lineTo(x+.8,-.2);c.lineTo(x+1.6,-2.6)}for(const x of[8.6,11.6]){c.moveTo(x,1.6);c.lineTo(x+.8,-.6);c.lineTo(x+1.6,1.8)}sx5_f(c,'#f3ead2');
  c.beginPath();c.moveTo(-2,-7);c.quadraticCurveTo(-8,-12,-14,-10);c.quadraticCurveTo(-8,-9,-4,-4);c.closePath();c.moveTo(0,-8.4);c.quadraticCurveTo(-3,-15,-9,-17);c.quadraticCurveTo(-4,-12,-1.6,-6);c.closePath();fs(c,'#f3ead2',OUT,1.1);
  c.beginPath();c.ellipse(4,-5.2,2.4,1.8,-.2,0,TAU);fs(c,'#ffd23a',OUT,1);sx5_dots(c,[[4.6,-5.2,.7,1.2]],'#1b1020');glow(c,4,-5.2,7,'255,200,80',.35);
  c.beginPath();c.moveTo(-3,-6.4);c.lineTo(9,-7.2);sx5_s(c,'rgba(255,220,170,.4)',1);sx5_dots(c,[[15.6,-5.6,.7]],'#2b1a10');
  c.restore();});
  /* foam along the hull at the water line, the bow wave */
  c.beginPath();for(let x=-82;x<86;x+=7){const y=.4+Math.sin(t*4+x*.21)*.6;c.moveTo(x,y);c.quadraticCurveTo(x+3.5,y-2.2,x+7,y)}sx5_s(c,'rgba(255,255,255,.8)',1.8);
  c.restore();
  const sp=(t*1.4)%1;c.beginPath();c.moveTo(84,1);c.quadraticCurveTo(96,-6-Math.sin(t*3)*2,104,-2);c.quadraticCurveTo(108,1,112,2);c.quadraticCurveTo(100,3,84,3);c.closePath();sx5_f(c,'rgba(255,255,255,.8)');
  c.beginPath();for(let i=0;i<5;i++){const u=(sp+i/5)%1,x=98+u*16+i,y=-3-Math.sin(u*Math.PI)*8,r=1.4*(1-u)+.5;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,'rgba(255,255,255,.85)');
  c.beginPath();for(const k of[0,1]){const u=(t*.5+k*.5)%1;c.moveTo(100+u*30,3+u*4);c.quadraticCurveTo(108+u*30,1+u*4,114+u*30,4+u*5)}sx5_s(c,'rgba(255,255,255,'+(.5).toFixed(3)+')',1.4);
  c.restore()}

/* ===================== 5. the king's outer city gate: drawCityGate(c,t,hp) =====================
   x -157..157 at the towers' feet, finials -230 (pennants to -238); the road's opening x -38..38, 100 high.
   hp 1 whole, .5 cracked and splintered, below .3 burning, 0 smashed open. */
const sx5_GS='#c9c1ac',sx5_GS2='#ddd6c3',sx5_GS3='#a39a84',sx5_GB='#2f5fb8',sx5_GG='#e8c04a';
/* the king's crown (gold), centred at (x,y), s wide */
function sx5_crown(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s/10,s/10);c.beginPath();c.moveTo(-5,3);c.lineTo(-5.6,-3);c.lineTo(-2.6,-.6);c.lineTo(0,-4.6);c.lineTo(2.6,-.6);c.lineTo(5.6,-3);c.lineTo(5,3);c.closePath();fs(c,col||sx5_GG,OUT,1.4*10/s);
  sx5_dots(c,[[-5.6,-3.4,1],[0,-5,1.1],[5.6,-3.4,1]],col||sx5_GG);c.beginPath();c.rect(-5,1.4,10,1.4);sx5_f(c,'rgba(160,90,10,.45)');sx5_dots(c,[[0,-.6,.9]],'#c8443a');c.restore()}
/* a hanging banner of the king: rod at (x,y), w wide, h long; tear 0..1 rips and burns it */
function sx5_kBanner(c,x,y,w,h,t,ph,tear,burn){const sw=Math.sin(t*1.8+ph)*2.4,hh=h*(1-burn*.45),M=(u,v)=>[x+u*w/2+sw*v*v+Math.sin(t*3.1+ph+v*4)*.8*v,y+v*hh];
  const E=[];for(let i=0;i<=6;i++)E.push(M(-1,i/6));
  if(burn>0){for(let i=0;i<=8;i++){const u=-1+i/4;E.push(M(u,1-((i*37)%5)/5*.16-(i%2)*.06))}}
  else if(tear>0){E.push(M(-.55,1));E.push(M(-.3,.86-tear*.1));E.push(M(-.05,1.02));E.push(M(.2,.9));E.push(M(.35,1.04));E.push(M(.62,.8-tear*.12));E.push(M(1,.94))}
  else{E.push(M(0,.84));E.push(M(1,1))}
  for(let i=6;i>=0;i--)E.push(M(1,i/6));
  const path=()=>{c.beginPath();c.moveTo(E[0][0],E[0][1]);for(const p of E)c.lineTo(p[0],p[1]);c.closePath()};
  path();fs(c,sx5_GB,OUT,1.8);
  c.save();path();c.clip();
  c.beginPath();for(const u of[-.72,.72]){const a=M(u,0),b=M(u,1.1);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}sx5_s(c,sx5_GG,2.2);
  c.beginPath();const p0=M(-.2,0),p1=M(-.1,1.1),p2=M(.25,1.1),p3=M(.3,0);c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.lineTo(p3[0],p3[1]);c.closePath();sx5_f(c,'rgba(255,255,255,.1)');
  c.beginPath();const q0=M(.55,0),q1=M(.6,1.1);c.moveTo(q0[0],q0[1]);c.lineTo(q1[0],q1[1]);c.lineTo(x+w,y+h);c.lineTo(x+w,y);c.closePath();sx5_f(c,'rgba(10,20,60,.25)');
  if(tear>.3){const o=M(.2,.62);c.beginPath();c.moveTo(o[0]-2,o[1]-3);c.lineTo(o[0]+2.6,o[1]-1);c.lineTo(o[0]+1,o[1]+3.4);c.lineTo(o[0]-2.6,o[1]+1.6);c.closePath();sx5_f(c,'rgba(20,14,20,.9)')}
  if(burn>0){c.beginPath();for(const p of E.slice(7,16)){c.moveTo(p[0]+3,p[1]);c.ellipse(p[0],p[1],3,2,0,0,TAU)}sx5_f(c,'#2a1a14')}
  c.restore();
  const cr=M(0,.32);sx5_crown(c,cr[0],cr[1],w*.62);
  if(burn>0){const L=E.slice(7,16).filter((p,i)=>i%2===0).map((p,i)=>[p[0],p[1]+1,8*burn,2.6,i*1.9]);sx5_fire(c,L,t,1,0,0)}
  sx5_bars(c,[[x-w/2-3,y,x+w/2+3,y]],1.8,'#6b4526');sx5_dots(c,[[x-w/2-3,y,1.8],[x+w/2+3,y,1.8]],sx5_GG)}
/* one round tower of the gatehouse (cx its middle), with its banner, damaged by d 0..1 */
function sx5_gTower(c,cx,side,d,t,live){const R=38;
  if(live){/* the live parts: the pennant and the banner */
    const burn=side<0?clamp((d-.72)/.2,0,1):0;
  if(burn<.9){c.save();c.globalAlpha*=1-burn;line(c,cx,-218,cx,-230,OUT,2.6);line(c,cx,-218,cx,-230,sx5_GG,1.2);sx5_dots(c,[[cx,-219,2.6]],sx5_GG);c.beginPath();c.ellipse(cx,-219,2.6,2.6,0,0,TAU);sx5_s(c,OUT,1);
    flag(c,cx,-238,t+side,side<0?sx5_GB:sx5_GG,15,7);line(c,cx,-230,cx,-238,OUT,1.6);c.restore()}
  sx5_kBanner(c,cx+side*-2,-150,30,64,t,side,clamp((d-.38)/.25,0,1),side<0?clamp((d-.78)/.12,0,1):clamp((d-.94)/.06,0,1));
    return}
  /* the battered foot */
  c.beginPath();c.moveTo(cx-45,3);c.lineTo(cx-40,-28);c.quadraticCurveTo(cx,-21,cx+40,-28);c.lineTo(cx+45,3);c.quadraticCurveTo(cx,10,cx-45,3);c.closePath();fs(c,sx5_GS3,OUT,2.4);
  c.beginPath();c.moveTo(cx-45,3);c.lineTo(cx-40,-28);c.lineTo(cx-30,-25);c.lineTo(cx-34,6);c.closePath();sx5_f(c,'rgba(255,255,255,.14)');
  c.beginPath();c.moveTo(cx+24,7);c.lineTo(cx+26,-24);c.lineTo(cx+40,-28);c.lineTo(cx+45,3);c.closePath();sx5_f(c,'rgba(40,30,20,.2)');
  c.beginPath();for(const y of[-6,-16]){c.moveTo(cx-43,y);c.quadraticCurveTo(cx,y+8,cx+43,y)}sx5_s(c,'rgba(70,55,40,.4)',1.2);
  /* the round wall: courses of stone bowed as rings seen from above, lit on the left */
  c.beginPath();c.moveTo(cx-R,-160);c.lineTo(cx-R,-27);c.quadraticCurveTo(cx,-19,cx+R,-27);c.lineTo(cx+R,-160);c.closePath();fs(c,sx5_GS,OUT,2.4);
  c.save();c.clip();
  c.beginPath();c.rect(cx-R*.62,-170,R*.32,150);sx5_f(c,'rgba(255,255,255,.22)');c.beginPath();c.rect(cx+R*.36,-170,R*.64,150);sx5_f(c,'rgba(60,45,30,.16)');c.beginPath();c.rect(cx+R*.72,-170,R*.3,150);sx5_f(c,'rgba(60,45,30,.14)');
  c.beginPath();for(let y=-41;y>-160;y-=15){c.moveTo(cx-R,y);c.quadraticCurveTo(cx,y+8,cx+R,y)}
  for(let k=0;k<8;k++){const y=-41-k*15,o=k%2?.5:0;for(const a of[-1.05,-.45,.15,.75].map(v=>v+o*.6)){if(Math.abs(a)>1.3)continue;const x=cx+Math.sin(a)*R,yy=y+8*(1-Math.sin(a)*Math.sin(a))*.5;c.moveTo(x,yy+.5);c.lineTo(x,yy+14)}}
  sx5_s(c,'rgba(90,70,50,.38)',1.2);
  /* cracks and a breach as it is battered; soot over the slit once it burns */
  if(d>.15){const k=clamp((d-.15)/.25,0,1),P=side<0?[[cx+8,-120],[cx+2,-108],[cx+9,-96],[cx+4,-84],[cx+12,-72]]:[[cx-10,-130],[cx-4,-116],[cx-12,-104],[cx-6,-90]];
    c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++){const u=Math.min(1,k*(P.length-1)-(i-1));if(u<=0)break;c.lineTo(lerp(P[i-1][0],P[i][0],u),lerp(P[i-1][1],P[i][1],u))}c.lineJoin='miter';sx5_s(c,'#3a2c24',1.8);c.lineJoin='round'}
  if(d>.45){c.beginPath();c.moveTo(cx-20,-40);c.lineTo(cx-12,-52);c.lineTo(cx-16,-62);c.moveTo(cx-12,-52);c.lineTo(cx-2,-55);c.moveTo(cx+18,-140);c.lineTo(cx+12,-150);c.lineTo(cx+20,-158);sx5_s(c,'#3a2c24',1.6)}
  if(d>.55){const a=clamp((d-.55)*2.5,0,1);sx5_puff(c,cx,-70,20,'30,22,20',.55*a,1.3)}
  c.restore();
  c.beginPath();c.moveTo(cx-R,-160);c.lineTo(cx-R,-27);c.quadraticCurveTo(cx,-19,cx+R,-27);c.lineTo(cx+R,-160);sx5_s(c,OUT,2.4);
  /* the cross slit */
  c.beginPath();c.rect(cx-2,-74,4,22);c.rect(cx-6,-66,12,4);fs(c,'#1e1820',OUT,1.2);c.beginPath();c.rect(cx-4,-77,8,3);c.rect(cx-4,-52,8,3);fs(c,sx5_GS2,OUT,1.1);
  /* a breach in the wall near the top (stones fallen out, the dark inside) */
  const hole=side<0?d>.45:d>.62;if(hole){const k=clamp((d-(side<0?.45:.62))*4,0,1),hx=cx+side*23,hy=-112,s=.5+.5*k;
    c.beginPath();c.moveTo(hx-11*s,hy+6*s);c.lineTo(hx-7*s,hy-6*s);c.lineTo(hx+1*s,hy-11*s);c.lineTo(hx+10*s,hy-6*s);c.lineTo(hx+12*s,hy+4*s);c.lineTo(hx+4*s,hy+10*s);c.lineTo(hx-5*s,hy+11*s);c.closePath();fs(c,'#231a1c',OUT,1.8);
    c.beginPath();c.moveTo(hx-9*s,hy+5*s);c.lineTo(hx-6*s,hy-4*s);c.lineTo(hx+1*s,hy-8*s);c.lineTo(hx+8*s,hy-4*s);sx5_s(c,'rgba(255,255,255,.18)',1.4);
    c.beginPath();c.moveTo(hx-8*s,hy+8*s);c.lineTo(hx-3*s,hy+3*s);c.lineTo(hx+4*s,hy+5*s);c.lineTo(hx+9*s,hy+2*s);c.lineTo(hx+10*s,hy+5*s);c.lineTo(hx+4*s,hy+9.4*s);c.lineTo(hx-5*s,hy+10.4*s);c.closePath();sx5_f(c,'#5a4a44');
    c.beginPath();c.rect(hx-14*s,hy+7*s,8*s,5*s);c.rect(hx+8*s,hy-12*s,7*s,5*s);fs(c,sx5_GS3,OUT,1.1)}
  /* the corbels and the walk round the top */
  c.beginPath();for(const a of[-1.2,-.8,-.4,0,.4,.8,1.2]){const x=cx+Math.sin(a)*R,w=3.4*Math.cos(a)+.8,y=-158+5*(1-Math.sin(a)*Math.sin(a))*.6;c.moveTo(x-w,y-4);c.lineTo(x+w,y-4);c.lineTo(x+w*.6,y+4);c.lineTo(x-w*.6,y+4);c.closePath()}fs(c,sx5_GS3,OUT,1.3);
  c.beginPath();c.moveTo(cx-43,-176);c.lineTo(cx-43,-164);c.quadraticCurveTo(cx,-155,cx+43,-164);c.lineTo(cx+43,-176);c.quadraticCurveTo(cx,-167,cx-43,-176);c.closePath();fs(c,sx5_GS,OUT,2);
  c.beginPath();c.moveTo(cx-43,-176);c.lineTo(cx-43,-164);c.quadraticCurveTo(cx-30,-161,cx-24,-160.6);c.lineTo(cx-24,-171);c.closePath();sx5_f(c,'rgba(255,255,255,.2)');
  c.beginPath();c.moveTo(cx+24,-160.6);c.quadraticCurveTo(cx+36,-161.6,cx+43,-164);c.lineTo(cx+43,-176);c.lineTo(cx+24,-171);c.closePath();sx5_f(c,'rgba(60,45,30,.18)');
  /* the roof: a cone of blue slates, a gold finial and the king's pennant (it burns at the end on the left tower) */
  const burn=side<0?clamp((d-.72)/.2,0,1):0;
  c.beginPath();c.moveTo(cx-35,-176);c.lineTo(cx,-218);c.lineTo(cx+35,-176);c.quadraticCurveTo(cx,-168,cx-35,-176);c.closePath();fs(c,burn>.5?'#2a3048':'#3d5fa8',OUT,2.2);
  c.save();c.clip();c.beginPath();c.moveTo(cx-35,-176);c.lineTo(cx,-218);c.lineTo(cx-8,-170);c.closePath();sx5_f(c,burn>.5?'rgba(255,255,255,.06)':'#5a7cc4');
  c.beginPath();c.moveTo(cx+10,-170);c.lineTo(cx,-218);c.lineTo(cx+36,-170);c.closePath();sx5_f(c,'rgba(10,20,60,.25)');
  c.beginPath();for(let k=1;k<5;k++){const y=-176-k*8.4,w=35*(1-k*8.4/42);for(let i=-3;i<=3;i++){const x=cx+i*w/3.5;c.moveTo(x-w/7,y+2+(1-(i/3.5)*(i/3.5))*3);c.quadraticCurveTo(x,y+5+(1-(i/3.5)*(i/3.5))*3,x+w/7,y+2+(1-(i/3.5)*(i/3.5))*3)}}sx5_s(c,'rgba(20,30,80,.4)',1);
  if(burn>0){c.beginPath();c.moveTo(cx-6,-196);c.lineTo(cx+4,-204);c.lineTo(cx+14,-192);c.lineTo(cx+10,-182);c.lineTo(cx-4,-180);c.closePath();sx5_f(c,'rgba(20,10,10,'+burn.toFixed(3)+')');
    c.beginPath();for(const q of[[cx-2,-200,cx+10,-186],[cx+6,-202,cx+2,-182]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}sx5_s(c,'rgba(70,40,20,'+burn.toFixed(3)+')',2)}
  c.restore();
  c.beginPath();c.moveTo(cx-35,-176);c.quadraticCurveTo(cx,-168,cx+35,-176);sx5_s(c,OUT,2);
  /* the merlons on the walk, broken one by one */
  for(const a of[-1.15,-.58,0,.58,1.15]){const x=cx+Math.sin(a)*42,w=5.4*Math.cos(a)+1.4,y=-165+7*(1-Math.sin(a)*Math.sin(a))*.55,brk=d>.3+((a*7+side*3+10)%5)/10,gone=d>.86&&Math.abs(a)<.7&&side<0;
    if(gone)continue;c.beginPath();if(brk){c.moveTo(x-w,y);c.lineTo(x-w,y-10);c.lineTo(x-w*.3,y-6);c.lineTo(x+w*.2,y-9);c.lineTo(x+w,y-4);c.lineTo(x+w,y)}else{c.moveTo(x-w,y);c.lineTo(x-w,y-14);c.lineTo(x+w,y-14);c.lineTo(x+w,y)}c.closePath();
    fs(c,a<0?sx5_GS2:a>0?sx5_GS3:sx5_GS,OUT,1.6)}
}

function drawCityGate(c,t,hp){t=t||0;hp=clamp(hp==null?1:+hp,0,1);const d=1-hp,smash=clamp((d-.86)/.14,0,1),fire=clamp((d-.68)/.32,0,1),dq=Math.round(d*20)/20,sq=clamp((dq-.86)/.14,0,1);c.save();c.lineJoin='round';c.lineCap='round';
  c.fillStyle=sx5_c('rgba(20,20,45,.24)');ell(c,0,4,162,14);c.fill();
  /* still pictures (sx5_memo) per twentieth of damage: the curtain with gate and arch, the two towers; torches, banners, fire and smoke are live */
  sx5_memo(c,'gateBack'+dq,[-84,-168,84,16],c=>{const d=dq,smash=sq;c.lineJoin='round';c.lineCap='round';
  /* the curtain between the towers: courses of ashlar, a parapet with merlons */
  const arch=()=>{c.moveTo(-38,2);c.lineTo(-38,-62);c.arc(0,-62,38,Math.PI,0);c.lineTo(38,2);c.closePath()};
  c.beginPath();c.rect(-76,-138,152,140);fs(c,sx5_GS,OUT,2.4);
  c.save();c.beginPath();c.rect(-76,-138,152,140);c.clip();
  c.beginPath();for(let k=0;k<10;k++){const y=-12-k*13.4;c.moveTo(-76,y);c.lineTo(76,y);const o=k%2?13:0;for(let x=-76+o;x<76;x+=26){c.moveTo(x,y);c.lineTo(x,y+13.4)}}sx5_s(c,'rgba(90,70,50,.32)',1.2);
  c.beginPath();for(let k=0;k<10;k++){const y=-12-k*13.4+1.2;c.moveTo(-76,y);c.lineTo(76,y)}sx5_s(c,'rgba(255,255,255,.14)',1);
  if(d>.2){c.beginPath();c.moveTo(-52,-128);c.lineTo(-46,-116);c.lineTo(-50,-104);c.lineTo(-42,-92);if(d>.4){c.moveTo(48,-130);c.lineTo(54,-120);c.lineTo(50,-110);c.moveTo(-60,-30);c.lineTo(-52,-24);c.lineTo(-56,-12)}sx5_s(c,'#3a2c24',1.7)}
  if(d>.5){sx5_puff(c,0,-104,46,'25,18,16',.5*clamp((d-.5)*3,0,1),.7)}
  c.restore();
  /* corbels and the parapet of the curtain */
  c.beginPath();for(let x=-70;x<=70;x+=10){c.moveTo(x-3,-138);c.lineTo(x+3,-138);c.lineTo(x+1.8,-131);c.lineTo(x-1.8,-131);c.closePath()}fs(c,sx5_GS3,OUT,1.2);
  c.beginPath();c.rect(-78,-148,156,10);fs(c,sx5_GS2,OUT,2);
  for(let i=-3;i<=3;i++){const x=i*21,brk=d>.32+((i*3+9)%7)/12,gone=d>.9&&(i===1||i===2);if(gone)continue;c.beginPath();
    if(brk){c.moveTo(x-6,-148);c.lineTo(x-6,-156);c.lineTo(x-1,-153);c.lineTo(x+2,-158);c.lineTo(x+6,-152);c.lineTo(x+6,-148)}else{c.moveTo(x-6,-148);c.lineTo(x-6,-161);c.lineTo(x+6,-161);c.lineTo(x+6,-148)}c.closePath();fs(c,sx5_GS2,OUT,1.6);
    c.beginPath();c.rect(x+2.6,brk?-152:-160,3.4,brk?3:11.6);sx5_f(c,'rgba(60,45,30,.18)')}
  /* the crest over the arch: the king's shield and crown */
  c.beginPath();c.moveTo(-15,-127);c.lineTo(15,-127);c.lineTo(15,-112);c.quadraticCurveTo(14,-103,0,-99);c.quadraticCurveTo(-14,-103,-15,-112);c.closePath();fs(c,sx5_GS2,OUT,1.8);
  c.beginPath();c.moveTo(-11,-124);c.lineTo(11,-124);c.lineTo(11,-112);c.quadraticCurveTo(10,-106,0,-103);c.quadraticCurveTo(-10,-106,-11,-112);c.closePath();fs(c,d>.7?'#3a4a78':sx5_GB,OUT,1.4);sx5_crown(c,0,-114.6,13);
  /* the arch: the way through, the gate in it */
  c.save();c.beginPath();arch();c.clip();
  c.beginPath();c.rect(-40,-102,80,104);sx5_f(c,'#1c1418');
  if(smash>0){/* the passage beyond: the city's light at the far end, firelight */
    c.beginPath();c.moveTo(-20,2);c.lineTo(-20,-34);c.arc(0,-34,20,Math.PI,0);c.lineTo(20,2);c.closePath();sx5_f(c,'#c8945a');c.beginPath();c.rect(-20,-12,40,14);sx5_f(c,'#8a6440');
    c.beginPath();c.moveTo(-14,-12);c.lineTo(-14,-30);c.lineTo(-6,-36);c.lineTo(-6,-12);c.moveTo(4,-12);c.lineTo(4,-40);c.lineTo(14,-34);c.lineTo(14,-12);sx5_f(c,'rgba(60,30,30,.55)');glow(c,0,-20,34,'255,140,60',.35*smash);
    c.beginPath();c.moveTo(-38,2);c.lineTo(-20,-6);c.lineTo(20,-6);c.lineTo(38,2);c.closePath();sx5_f(c,'rgba(60,45,40,.8)')}
  /* the gate: oak planks, iron bands and studs (splintered, shot full of arrows, smashed) */
  const leaf=(s,ang,cut)=>{c.save();c.translate(s*38,-100);c.rotate(ang);c.translate(-s*38,100);
    c.beginPath();if(cut){c.moveTo(s*38,2);c.lineTo(s*38,-104);c.lineTo(0,-104);c.lineTo(0,-60);c.lineTo(s*8,-48);c.lineTo(s*4,-34);c.lineTo(s*14,-22);c.lineTo(s*10,-8);c.lineTo(s*20,2)}else{c.rect(Math.min(0,s*38),-104,38,106)}c.closePath();
    fs(c,'#8a5a30',OUT,1.8);c.save();c.clip();
    c.beginPath();for(let x=9.5;x<38;x+=9.5){c.moveTo(s*x,-104);c.lineTo(s*x,2)}sx5_s(c,'#5a3a1e',1.4);c.beginPath();for(let x=11;x<38;x+=9.5){c.moveTo(s*x,-104);c.lineTo(s*x,2)}sx5_s(c,'rgba(255,210,150,.25)',1);
    c.beginPath();c.rect(Math.min(0,s*38),-104,38,46);sx5_f(c,'rgba(20,10,10,.28)');
    for(const y of[-16,-50]){c.beginPath();c.rect(Math.min(0,s*38),y-4,38,8);fs(c,'#3a3440',OUT,1.4)}
    c.beginPath();c.arc(0,-62,30,s<0?Math.PI:-Math.PI/2,s<0?-Math.PI/2:0);sx5_s(c,OUT,7.4);sx5_s(c,'#3a3440',5);
    const SD=[];for(const y of[-16,-50])for(let x=5;x<38;x+=8)SD.push([s*x,y,1.3]);for(let x=5;x<38;x+=8.4)for(let y=-8;y>-46;y-=12)if(y!==-16)SD.push([s*x,y-((x*3)%5),.9]);sx5_blobs(c,SD,'#9aa0b0',1);
    c.restore();
    if(!cut){c.beginPath();c.ellipse(s*8,-34,4,4.4,0,0,TAU);sx5_s(c,OUT,3.4);sx5_s(c,'#9aa0b0',1.6);sx5_dots(c,[[s*8,-38.4,1.8]],'#3a3440')}
    c.restore()};
  if(smash<1){leaf(-1,-smash*.0,false);leaf(1,0,false)}
  else{leaf(-1,.32,true);c.save();c.beginPath();c.moveTo(38,2);c.lineTo(38,-104);c.lineTo(30,-104);c.lineTo(32,-80);c.lineTo(28,-66);c.lineTo(33,-44);c.lineTo(29,-30);c.lineTo(34,-12);c.lineTo(31,2);c.closePath();fs(c,'#7a4a24',OUT,1.6);c.restore()}
  /* holes splintered through the planks, arrows stuck in them */
  if(d>.3&&smash<1){const H=[[-18,-30,6,.3],[14,-70,7,.42],[-24,-78,5,.55],[22,-24,6,.64],[2,-44,8,.75]].filter(q=>d>q[3]);
    for(const q of H){const k=clamp((d-q[3])*4,0,1),r=q[2]*(.5+.5*k);c.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,rr2=r*(i%2?.55:1.05+.25*sx5_h(i+q[0]));c.lineTo(q[0]+Math.cos(a)*rr2,q[1]+Math.sin(a)*rr2*1.3)}c.closePath();fs(c,'#140c0c',OUT,1.3);
      c.beginPath();for(let i=0;i<9;i+=2){const a=i/9*TAU;c.moveTo(q[0]+Math.cos(a)*r*.9,q[1]+Math.sin(a)*r*1.2);c.lineTo(q[0]+Math.cos(a)*r*1.6,q[1]+Math.sin(a)*r*1.9)}sx5_s(c,'#e2b884',1.4)}}
  c.restore();
  if(d>.18&&smash<1){const A=[[-26,-56,-.3,.18],[10,-84,.25,.26],[30,-40,-.15,.34],[-8,-20,.4,.5],[-30,-90,.1,.6],[18,-58,-.4,.7]].filter(q=>d>q[3]);
    for(const q of A){c.save();c.translate(q[0],q[1]);c.rotate(q[2]+Math.PI);line(c,0,0,13,0,OUT,2.6);line(c,0,0,13,0,'#c9a46a',1.2);c.beginPath();c.moveTo(10,0);c.lineTo(15,-2.6);c.lineTo(16,0);c.lineTo(15,2.6);c.closePath();fs(c,'#e6dfc8',OUT,.8);c.restore()}}
  /* the portcullis's teeth showing under the arch, the voussoirs and quoins round it */
  c.save();c.beginPath();arch();c.clip();c.beginPath();for(let x=-30;x<=30;x+=10){c.moveTo(x,-118);c.lineTo(x,-94)}c.moveTo(-36,-96);c.lineTo(36,-96);sx5_s(c,OUT,4.2);sx5_s(c,'#3a3440',2.2);
  c.beginPath();for(let x=-30;x<=30;x+=10){c.moveTo(x-2.2,-95);c.lineTo(x,-88);c.lineTo(x+2.2,-95)}fs(c,'#5a5664',OUT,1.1);c.restore();
  for(let i=0;i<11;i++){const a0=Math.PI+i*Math.PI/11,a1=a0+Math.PI/11,R0=38,R1=i===5?54:50;c.beginPath();c.moveTo(Math.cos(a0)*R0,-62+Math.sin(a0)*R0);c.lineTo(Math.cos(a0)*R1,-62+Math.sin(a0)*R1);c.lineTo(Math.cos(a1)*R1,-62+Math.sin(a1)*R1);c.lineTo(Math.cos(a1)*R0,-62+Math.sin(a1)*R0);c.closePath();
    fs(c,i===5?sx5_GS2:i%2?sx5_GS3:sx5_GS,OUT,1.6)}
  for(const s of[-1,1])for(let k=0;k<5;k++){const y=-k*12.4,w=k%2?10:14;c.beginPath();c.rect(s<0?-38-w:38,y-12.4,w,12.4);fs(c,k%2?sx5_GS3:sx5_GS2,OUT,1.5)}
  /* torches in iron brackets beside the gate */
  for(const s of[-1,1]){const x=s*60,y=-74;sx5_bars(c,[[x,y+8,x,y]],2.2,'#3a3440');c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.lineTo(x+2.6,y+4);c.lineTo(x-2.6,y+4);c.closePath();fs(c,'#3a3440',OUT,1.2);}});
  if(d<.9)for(const s of[-1,1]){const x=s*60,y=-74;glow(c,x,y-8,22,'255,160,70',.45);sx5_fire(c,[[x,y,13,3.6,s*2]],t,1,0,0)}
  sx5_memo(c,'gateTowers'+dq,[-164,-228,164,26],c=>{const d=dq,smash=sq;c.lineJoin='round';c.lineCap='round';
  /* the towers, in front */
  sx5_gTower(c,-112,-1,d,t,false);sx5_gTower(c,112,1,d,t,false);
  /* rubble at the feet of the walls, splinters of the gate */
  if(d>.25){const k=d,RB=[[-142,4,7,.25],[-86,6,6,.32],[96,5,7,.3],[146,6,6,.4],[-64,7,5,.5],[70,8,6,.55],[-118,9,8,.62],[124,10,7,.7],[-42,8,6,.8],[44,10,7,.84],[-10,10,6,.9],[18,12,5,.94],[-104,12,5,.95],[110,13,6,.97]].filter(q=>k>q[3]);
    sx5_lumps(c,RB,sx5_GS3,2,51);sx5_lumps(c,RB.map(q=>[q[0]-q[2]*.25,q[1]-q[2]*.45,q[2]*.5]),sx5_GS2,0,61)}
  if(smash>0){c.save();for(const q of[[-30,6,.2],[-6,10,-.15],[20,5,.5],[34,11,-.4]]){c.save();c.translate(q[0],q[1]);c.rotate(q[2]);rr(c,-12,-3,24,6,1);fs(c,'#7a4a24',OUT,1.4);c.beginPath();c.moveTo(-12,0);c.lineTo(12,0);sx5_s(c,'#5a3a1e',1);c.restore()}c.restore();
    c.beginPath();for(const q of[[-46,12,-40,4],[50,10,58,3],[-18,16,-12,14],[8,15,14,17]]){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}sx5_s(c,OUT,3);sx5_s(c,'#e2b884',1.4)}});
  sx5_gTower(c,-112,-1,d,t,true);sx5_gTower(c,112,1,d,t,true);
  /* fire and smoke once the gate falls and the roof catches */
  if(fire>0){const F=[[0,4,30,10,.3],[-16,2,22,7,.6],[18,3,24,8,.9],[-112,-188,26,9,.1],[-100,-196,18,6,.4],[-124,-182,16,5,.7],[112,-140,12,4,.2],[-60,-150,14,5,.5]].map((q,i)=>[q[0],q[1],q[2]*(i<3?smash*.7+.3*fire:i<6?clamp((d-.72)/.2,0,1):fire),q[3],q[4]*7]);
    for(const q of F)if(q[2]>2)glow(c,q[0],q[1]-q[2]*.4,q[2]*1.6,'255,140,50',.5);
    sx5_fire(c,F.filter(q=>q[2]>2),t,1,0,0);
    sx5_sparks(c,-112,-200,30,60,t,8*fire|0,91);sx5_sparks(c,0,-10,50,60,t,10*smash|0,97);
    for(const p of[[0,-30,smash],[-112,-215,clamp((d-.72)/.2,0,1)],[112,-150,fire*.6],[-60,-168,fire*.6]]){if(p[2]<=0)continue;for(let i=0;i<4;i++){const u=(t*.18+i/4+p[0]*.001)%1,x=p[0]+u*40+Math.sin(t+i)*6,y=p[1]-u*90,r=10+u*24;sx5_puff(c,x,y,r,'50,44,48',p[2]*.55*Math.sin(u*Math.PI),1)}}}
  c.restore()}

/* ===================== 6. Gorrath's clan banner: drawClanBanner(c,t) =====================
   x -24..24, top -103; marks the allied clan towers. */
function drawClanBanner(c,t){t=t||0;c.save();c.lineJoin='round';c.lineCap='round';
  /* the pole in its cairn and the crossbar with its finial are still pictures (sx5_memo); the cloth, the sign and the ribbons are live */
  sx5_memo(c,'bannerPole',[-26,-106,26,10],c=>{c.lineJoin='round';c.lineCap='round';
  shadow(c,16,5,1);
  /* the pole in its cairn */
  sx5_bars(c,[[0,-2,0,-90]],3.4,'#7a5230');
  c.beginPath();c.moveTo(-1,-6);c.lineTo(-1,-86);sx5_s(c,'rgba(255,220,170,.35)',1);
  for(const y of[-30,-60]){rr(c,-2.8,y-2,5.6,4,1.2);fs(c,'#c9a46a',OUT,1.1)}
  sx5_blobs(c,[[-7,-2,6.4,4.4],[6,-1.6,6,4],[0,-6,5,3.8],[-1,1,7,3]],'#8a86a0',2.2);
  sx5_dots(c,[[-8.4,-3.6,3,1.6],[4.4,-3,2.8,1.4],[-1.4,-7.6,2.4,1.3]],'#aeaac2');});
  /* the cloth: a grid that sways, the lower edge three tails */
  const sw=Math.sin(t*1.9)*4.2+Math.sin(t*3.7)*1.2,M=(u,v)=>{const vv=Math.pow(v,1.4);return[u*15*(1-.06*v)+sw*vv+Math.sin(t*4.2+v*5+u)*1.4*v,-82+v*50+Math.sin(t*3.3+u*2.4)*1.1*v]};
  const edge=[];for(let i=0;i<=8;i++)edge.push(M(-1,i/8));const tails=[[-1,1],[-.5,.8],[0,1.04],[.5,.8],[1,1]];for(const q of tails)edge.push(M(q[0],q[1]));for(let i=8;i>=0;i--)edge.push(M(1,i/8));
  const path=()=>{c.beginPath();c.moveTo(edge[0][0],edge[0][1]);for(const p of edge)c.lineTo(p[0],p[1]);c.closePath()};
  path();fs(c,'#4f8a3c',OUT,2.2);
  c.save();path();c.clip();
  /* the folds: two shaded bands and a lit band that slide with the wind */
  for(const f of[[-.55+Math.sin(t*2.2)*.12,.2,'rgba(20,50,15,.32)'],[.45+Math.sin(t*2.2+1)*.12,.22,'rgba(20,50,15,.28)'],[-.05+Math.sin(t*2.2+.5)*.1,.16,'rgba(190,255,150,.18)']]){
    c.beginPath();for(let i=0;i<=8;i++){const p=M(f[0]-f[1],i/8*1.06);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(let i=8;i>=0;i--){const p=M(f[0]+f[1],i/8*1.06);c.lineTo(p[0],p[1])}c.closePath();sx5_f(c,f[2])}
  /* a darker hem with bone stitches */
  c.beginPath();for(let i=0;i<=8;i++){const p=M(-.8,i/8*.82);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.moveTo(M(.8,0)[0],M(.8,0)[1]);for(let i=0;i<=8;i++){const p=M(.8,i/8*.82);c.lineTo(p[0],p[1])}
  c.setLineDash([2.2,1.8]);sx5_s(c,'#efe3c4',1.1);c.setLineDash([]);
  c.restore();
  /* the sign, carried by the cloth (skewed with it) */
  const o=M(0,.42),ax=M(.5,.42),ay=M(0,.62);c.save();c.transform((ax[0]-o[0])/7.5,(ax[1]-o[1])/7.5,(ay[0]-o[0])/10,(ay[1]-o[1])/10,o[0],o[1]);
  sx5_sign(c,0,0,9.5,'#efe3c4',1.6,'#ffffff','#c9b48a');c.restore();
  /* the crossbar, its ends bound with tusks; ribbons with beads and a feather */
  for(const s of[-1,1]){const x=s*16,bx=x+sw*.25+Math.sin(t*3+s)*1.5;c.beginPath();c.moveTo(x,-82);c.quadraticCurveTo(x+sw*.1,-72,bx,-62);sx5_s(c,OUT,3);sx5_s(c,s<0?'#c8443a':'#e2b84d',1.4);
    sx5_dots(c,[[x+(bx-x)*.45,-72,1.6]],'#efe3c4');c.beginPath();c.ellipse(x+(bx-x)*.45,-72,1.6,1.6,0,0,TAU);sx5_s(c,OUT,.9);
    c.beginPath();c.moveTo(bx,-62);c.quadraticCurveTo(bx-1.6,-56,bx+.6,-52);c.quadraticCurveTo(bx+2.4,-57,bx,-62);fs(c,s<0?'#efe3c4':'#2b2130',OUT,1)}
  sx5_memo(c,'bannerTop',[-26,-106,26,-78],c=>{c.lineJoin='round';c.lineCap='round';
  sx5_bars(c,[[-18,-83,18,-83]],2.6,'#6b4526');
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*17.6,-84.5);c.quadraticCurveTo(s*24,-86,s*23,-93);c.quadraticCurveTo(s*21.4,-88,s*16.6,-82)}fs(c,'#f3ead2',OUT,1.2);
  /* the finial: an iron spearhead between two tusks */
  c.beginPath();c.moveTo(0,-103);c.lineTo(3.6,-94);c.lineTo(1.6,-89.5);c.lineTo(-1.6,-89.5);c.lineTo(-3.6,-94);c.closePath();fs(c,'#9aa0b0',OUT,1.4);
  line(c,-.6,-100.6,-1.8,-94,'rgba(255,255,255,.7)',1);
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*1.5,-90);c.quadraticCurveTo(s*8,-92,s*7.4,-100);c.quadraticCurveTo(s*6,-94.6,s*1.2,-88)}fs(c,'#f3ead2',OUT,1.1);
  rr(c,-2.6,-90,5.2,3.6,1);fs(c,'#c9a46a',OUT,1);});
  c.restore()}

/* ===================== 7. a rune stone: drawRuneStone(c,h,col,lit,t) =====================
   Exactly h high, x about +-(0.27h+3); its runes glow in col ('r,g,b') while lit. Used in rings as gates between broken roads. */
function drawRuneStone(c,h,col,lit,t){h=Math.max(30,+h||90);t=t||0;col=col||'140,200,255';c.save();c.lineJoin='round';c.lineCap='round';
  const hw=Math.max(9,h*.17),seed=Math.round(h*7)%97,p=lit?.75+.25*Math.sin(t*2.4+seed):0,RGB=a=>'rgba('+col+','+a.toFixed(3)+')';
  shadow(c,hw*1.7,hw*.5,1);
  if(lit)glow(c,0,-h*.5,h*.62,col,.28*p);
  /* the stone: a leaning slab, its lit face, its shaded side, a cap of lighter rock */
  const S=[-hw,1,-hw*1.08,-h*.36,-hw*.94,-h*.74,-hw*.6,-h*.96,hw*.12,-h,hw*.76,-h*.9,hw*.98,-h*.6,hw*1.1,-h*.24,hw*1.02,1];
  poly(c,S);fs(c,'#7a7688',OUT,2.4);
  poly(c,[hw*.42,1,hw*.5,-h*.3,hw*.44,-h*.62,hw*.3,-h*.9,hw*.76,-h*.9,hw*.98,-h*.6,hw*1.1,-h*.24,hw*1.02,1]);sx5_f(c,'#5c5870');
  poly(c,[-hw*.94,-h*.74,-hw*.6,-h*.96,hw*.12,-h,hw*.76,-h*.9,hw*.3,-h*.9,-hw*.2,-h*.88,-hw*.7,-h*.72]);sx5_f(c,'#9a96aa');
  poly(c,[-hw,1,-hw*1.08,-h*.36,-hw*.94,-h*.74,-hw*.74,-h*.7,-hw*.86,-h*.36,-hw*.8,1]);sx5_f(c,'rgba(255,255,255,.1)');
  /* cracks, lichen */
  c.beginPath();c.moveTo(hw*.5,-h*.3);c.lineTo(hw*.2,-h*.26);c.lineTo(hw*.32,-h*.18);c.moveTo(-hw*.94,-h*.55);c.lineTo(-hw*.6,-h*.52);c.lineTo(-hw*.66,-h*.46);
  c.moveTo(-hw*.2,-h*.88);c.lineTo(-hw*.1,-h*.82);sx5_s(c,'rgba(30,20,45,.5)',1.2);
  sx5_dots(c,[[-hw*.55,-h*.12,hw*.28,hw*.16],[hw*.7,-h*.08,hw*.22,hw*.12],[-hw*.3,-h*.8,hw*.2,hw*.1]],'#7f9a5a');
  sx5_dots(c,[[-hw*.62,-h*.14,hw*.12,hw*.08],[hw*.62,-h*.66,hw*.14,hw*.08],[hw*.78,-h*.1,hw*.08,hw*.06]],'#d9a441');
  /* the runes, down the face: carved grooves, glowing when lit */
  const n=Math.max(2,Math.floor((h*.66)/(hw*.95))),s=hw*.36,gap=(h*.66)/n,R=[];for(let i=0;i<n;i++)R.push([-hw*.12+(i%2?hw*.05:-hw*.03),-h*.17-gap*(i+.5),(seed+i*4)%9]);
  c.beginPath();for(const r of R)sx5_rune(c,r[2],r[0]+.7,r[1]+.9,s);sx5_s(c,'rgba(255,255,255,.22)',Math.max(1.2,s*.34));
  c.beginPath();for(const r of R)sx5_rune(c,r[2],r[0],r[1],s);sx5_s(c,'#2e2a3a',Math.max(1.6,s*.42));
  if(lit){for(const r of R)glow(c,r[0],r[1],s*2.6,col,.55*p);
    c.beginPath();for(const r of R)sx5_rune(c,r[2],r[0],r[1],s);sx5_s(c,RGB(.95),Math.max(1.1,s*.28));
    c.save();c.globalCompositeOperation='lighter';c.beginPath();for(const r of R)sx5_rune(c,r[2],r[0],r[1],s);sx5_s(c,'rgba(255,255,255,'+(.55*p).toFixed(3)+')',Math.max(.6,s*.12));c.restore();
    /* motes drifting up off the stone */
    c.beginPath();for(let i=0;i<6;i++){const u=(t*.35+sx5_h(seed+i))%1,x=(sx5_h(seed+i+9)-.5)*hw*2.2+Math.sin(t*1.8+i)*2,y=-h*.15-u*h*.95,r=1.3*(1-u)+.3;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}
    sx5_f(c,RGB(.85*p))}
  /* the foot: grass and pebbles */
  c.beginPath();for(const q of[[-hw*.9,1,-hw*1.3,-7],[-hw*.9,1,-hw*.8,-9],[-hw*.6,1,-hw*.3,-6],[hw*.8,1,hw*1.3,-8],[hw*.8,1,hw*.6,-7]]){c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+(q[2]-q[0])*.3,q[1]-4,q[2],q[3])}sx5_s(c,OUT,3);sx5_s(c,'#5f8f42',1.4);
  c.beginPath();c.ellipse(-hw*1.35,0,3.4,2.2,0,0,TAU);c.moveTo(hw*1.55+2.8,.5);c.ellipse(hw*1.55,.5,2.8,1.8,0,0,TAU);fs(c,'#8a86a0',OUT,1.3);
  c.restore()}

/* ================= side story I, "The Mountain Knocks": the opening story =================
   SIDE_STORY_KNOCK.scenes = [s1, s2, s3], each (c,u,T) on the 1280 x 720 story stage, ~8 s: the knocking mountain, the campfire, the climb to the door.
   Built like 0497-story.js with STORY_ART.kit: still things go into cached layers named sy6_* (remade when the resolution changes), live things
   are drawn each frame. Knocks follow u (seconds = u * 8) so they land the same however long a scene shows. People are drawn through sy6_lit.
   fx[i] is for the graphics pass (0496-gfx.js), like STORY_ART.fx; it only touches GFX when the pass calls it. */

/* ---------- shared ---------- */
const sy6_kit=()=>STORY_ART.kit;
/* the knocks: times in seconds into the scene; hits = the ones still ringing, p = seconds since, a = strength */
function sy6_hits(times,s){const r=[];for(let i=0;i<times.length;i++){const p=s-times[i];if(p>=0&&p<4.5)r.push({p,i,a:Math.min(1,.62+i*.09)})}return r}
function sy6_flash(h){let f=0;for(const k of h)f=Math.max(f,k.a*Math.exp(-k.p*3.4));return f}
function sy6_shake(h){let s=0;for(const k of h)s+=k.a*Math.exp(-k.p*4.5)*Math.sin(k.p*48);return REDUCED?0:s}
function sy6_col(s){return REMAP?REMAP(s):s}
/* a pine: stacked tiers, the left half of each tier lit when rim is given */
function sy6_pine(x,X,Y,s,col,rim){const n=4,top=Y-48*s,ty=i=>top+(i+1)*11*s,tw=i=>(6+i*4.6)*s;x.beginPath();x.moveTo(X,top);
  for(let i=0;i<n;i++){x.lineTo(X+tw(i),ty(i));x.lineTo(X+tw(i)*.42,ty(i)-2.4*s)}
  x.lineTo(X+2*s,Y);x.lineTo(X-2*s,Y);
  for(let i=n-1;i>=0;i--){x.lineTo(X-tw(i)*.42,ty(i)-2.4*s);x.lineTo(X-tw(i),ty(i))}
  x.closePath();x.fillStyle=col;x.fill();
  if(rim){x.fillStyle=rim;x.beginPath();for(let i=0;i<n;i++){const y0=i?ty(i-1)-2.4*s:top;x.moveTo(X-(i?tw(i-1)*.3:0),y0);x.lineTo(X-tw(i),ty(i));x.lineTo(X-tw(i)*.35,ty(i)-1.2*s);x.lineTo(X-(i?tw(i-1)*.12:0)+.6*s,y0+3*s);x.closePath()}x.fill()}}
/* stars in a box; a few big ones with a cross */
function sy6_stars(x,R,n,x0,y0,w,h,fade){for(let i=0;i<n;i++){const X=x0+R()*w,Y=y0+Math.pow(R(),1.3)*h,a=(.25+R()*.7)*(fade?1-(Y-y0)/h*.8:1),r=R()<.06?1.6:.5+R()*.8;
  x.fillStyle=`rgba(${R()<.3?'210,200,255':'235,240,255'},${a})`;ell(x,X,Y,r,r);x.fill();if(r>1.4){x.strokeStyle=`rgba(220,220,255,${a*.6})`;x.lineWidth=.8;x.beginPath();x.moveTo(X-5,Y);x.lineTo(X+5,Y);x.moveTo(X,Y-5);x.lineTo(X,Y+5);x.stroke()}}}
/* a road as strips along kit.road's points */
function sy6_road(x,rd,col,edge,rut,spk){const P=rd.P,side=k=>P.map((p,i)=>{const q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*p[2]*k,p[1]+dx/l*p[2]*k]});
  const strip=(k0,k1)=>{const a=side(k0),b=side(k1).reverse();x.beginPath();x.moveTo(a[0][0],a[0][1]);for(const p of a)x.lineTo(p[0],p[1]);for(const p of b)x.lineTo(p[0],p[1]);x.closePath()};
  strip(-.62,.62);x.fillStyle=edge;x.fill();strip(-.5,.5);x.fillStyle=col;x.fill();
  for(const k of[-.24,.24]){const a=side(k);x.beginPath();a.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.strokeStyle=rut;x.lineWidth=2;x.stroke()}
  const R=rng(19);for(let i=0;i<260;i++){const p=P[(R()*P.length)|0],o=(R()-.5)*p[2]*.9;x.fillStyle=R()<.55?'rgba(10,10,25,.35)':spk;ell(x,p[0]+o,p[1]+(R()-.5)*p[2]*.25,.8+p[2]*.03*R(),.5+p[2]*.014);x.fill()}}
/* a thin moon */
function sy6_moon(c,mx,my,r){glow(c,mx,my,r*6.6,'150,160,255',.2);glow(c,mx,my,r*2.3,'210,220,255',.3);c.save();c.beginPath();c.arc(mx,my,r,0,TAU);c.clip();c.fillStyle='rgba(30,34,70,.6)';c.fillRect(mx-r-2,my-r-2,r*2+4,r*2+4);
  c.beginPath();c.arc(mx,my,r,0,TAU);c.arc(mx+r*.47,my-r*.3,r*.93,0,TAU,true);c.fillStyle='#eef1ff';c.fill('evenodd');c.fillStyle='rgba(170,180,225,.4)';ell(c,mx-r*.63,my+r*.2,r*.13,r*.17);c.fill();ell(c,mx-r*.33,my+r*.63,r*.1,r*.08);c.fill();c.restore()}
/* a flock taking off: n birds from (x0,y0) spread w, p seconds since */
function sy6_flock(c,x0,y0,w,p,n,seed,dir,col,s){if(p<0||p>4.2)return;const R=rng(seed);c.strokeStyle=col;c.lineCap='round';
  for(let i=0;i<n;i++){const bx=x0+(R()-.5)*w,d=.15+R()*.35,vx=dir*(40+R()*90),vy=110+R()*80,q=Math.max(0,p-d*.5),sc=s*(.7+R()*.6);if(q<=0)continue;
    const x=bx+vx*q+Math.sin(q*3+i)*6,y=y0-vy*q+14*q*q,a=Math.min(1,q*5)*Math.min(1,(4.2-p)*1.5),fl=Math.sin(q*26+i*1.7)*4*sc;
    c.globalAlpha=a;c.lineWidth=1.9*sc;c.beginPath();c.moveTo(x-7*sc,y-fl);c.quadraticCurveTo(x-3*sc,y-2*sc,x,y);c.quadraticCurveTo(x+3*sc,y-2*sc,x+7*sc,y-fl);c.stroke()}c.globalAlpha=1}

/* ---------- a figure lit from one side ----------
   draw(x) paints the figure (origin between the feet, facing right) into a scratch canvas at screen resolution, shades the side away from the
   light toward dark and warms the lit side with warm, then lays it on c at (x,y), scale s, flipped when flip. */
const sy6_scr={cv:null};
function sy6_lit(c,x,y,s,flip,box,draw,L){const m=c.getTransform(),px=Math.hypot(m.a,m.b)*s,w=Math.ceil(box[2]*px),h=Math.ceil(box[3]*px);if(w<2||h<2)return;
  let cv=sy6_scr.cv;if(!cv||cv.width<w||cv.height<h){cv=sy6_scr.cv=document.createElement('canvas');cv.width=Math.max(w,cv?cv.width:0,64);cv.height=Math.max(h,cv?cv.height:0,64)}
  const x2=cv.getContext('2d');x2.setTransform(1,0,0,1,0,0);x2.globalCompositeOperation='source-over';x2.globalAlpha=1;x2.clearRect(0,0,w+2,h+2);
  x2.setTransform(flip?-px:px,0,0,px,flip?(box[0]+box[2])*px:-box[0]*px,-box[1]*px);x2.lineJoin='round';x2.lineCap='round';
  const n0=NOGLOW;NOGLOW=true;try{draw(x2)}finally{NOGLOW=n0}
  x2.setTransform(1,0,0,1,0,0);x2.globalCompositeOperation='source-atop';
  const left=x+(flip?-(box[0]+box[2]):box[0])*s,top=y+box[1]*s,cx=left+box[2]*s/2,cy=top+box[3]*s/2;
  if(L){let dx=L.x-cx,dy=L.y-cy;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const r=Math.max(w,h)*.5,X=w/2,Y=h/2,fall=clamp(1-d/(L.r||900),0,1);
    const g=x2.createLinearGradient(X-dx*r,Y-dy*r,X+dx*r,Y+dy*r);g.addColorStop(0,`rgba(${L.dark},${L.da})`);g.addColorStop(.5,`rgba(${L.dark},${L.da*.55})`);g.addColorStop(.78,`rgba(${L.dark},${L.da*.12*(1-fall)})`);g.addColorStop(1,`rgba(${L.warm},${L.wa*fall})`);
    x2.fillStyle=g;x2.fillRect(0,0,w,h);if(L.ad){x2.fillStyle=`rgba(${L.dark},${L.ad*(1-fall)})`;x2.fillRect(0,0,w,h)}}
  x2.globalCompositeOperation='source-over';c.drawImage(cv,0,0,w,h,left,top,box[2]*s,box[3]*s)}

/* ---------- the Quartermaster ----------
   (c,a,t,o): a walk phase, t seconds, o.sw lantern swing (radians), o.hold 0 lantern low .. 1 raised. ~50 tall to the hat's crown. */
function sy6_qm(c,a,t,o){o=o||{};const bob=Math.abs(Math.sin(a))*1.3,st=Math.sin(a)*6.5,cw=Math.sin(t*1.7)*1.4+(a?Math.cos(a)*2.2:0),sw=o.sw||0,hold=o.hold||0;
  const CL='#3f4c70',CL2='#2b3452',CL3='#5c6c96',JK='#8e5d36',JK2='#6c4428',SK='#efc29c',SK2='#c9926e',HAT='#4d372a',HAT2='#33241c';
  /* the cloak's far side and tail, behind the legs */
  c.beginPath();c.moveTo(-6,-38);c.quadraticCurveTo(-14,-22,-18+cw,-4.5);c.quadraticCurveTo(-12,-2,-6+cw*.4,-4);c.lineTo(1,-30);c.closePath();fs(c,CL2,OUT,1.8);
  c.strokeStyle='rgba(0,0,10,.3)';c.lineWidth=1;c.beginPath();c.moveTo(-9,-30);c.quadraticCurveTo(-12,-18,-13+cw*.7,-5);c.stroke();
  /* legs and boots */
  for(const q of[[-2.4,st,1],[2.6,-st,0]]){const fx=q[0]+q[1]*.7;line(c,q[0],-16,fx,-3.5,OUT,6.8);line(c,q[0],-16,fx,-3.5,q[2]?'#46382f':'#5c4a3c',4.6);
    rr(c,fx-3.6,-7,9.4,7,2.4);fs(c,'#3a2820',OUT,1.4);rr(c,fx-3.6,-7.4,7.4,2.2,1);fs(c,'#5a4032',OUT,1);line(c,fx-2,-1.2,fx+4.6,-1.2,'rgba(255,255,255,.12)',.9)}
  c.translate(0,-bob);
  /* the far arm, hand on the satchel strap */
  line(c,-3,-34,-5.5,-23,OUT,5.8);line(c,-3,-34,-5.5,-23,CL2,3.8);ell(c,-5.2,-22.4,2.2,2.2);fs(c,SK2,OUT,1.1);
  /* the body: jerkin, shirt at the neck, belt and buckle, the satchel at the hip */
  c.beginPath();c.moveTo(-7.5,-37);c.lineTo(7,-37);c.quadraticCurveTo(9.5,-26,9,-14);c.lineTo(-8.5,-14);c.quadraticCurveTo(-9,-26,-7.5,-37);c.closePath();fs(c,JK,OUT,1.8);
  c.save();c.clip();c.fillStyle=JK2;c.fillRect(2.5,-40,10,30);c.fillStyle='rgba(255,220,170,.22)';c.fillRect(-7,-36,3,20);c.restore();
  line(c,1.6,-36,1.2,-15,'#5a3820',1.2);for(const y of[-32,-27,-22])ell(c,1.4,y,.9,.9),fs(c,'#d8b060',null);
  rr(c,-9,-18.5,18.5,3.6,1.2);fs(c,'#3a2618',OUT,1.2);rr(c,-.8,-19,4,4.6,1);fs(c,'#e2b84d',OUT,1);
  line(c,-6,-36,7,-19,OUT,3.2);line(c,-6,-36,7,-19,'#6a4a2a',1.8);
  c.beginPath();c.moveTo(4,-21);c.lineTo(13,-21);c.quadraticCurveTo(14,-12,11,-10);c.lineTo(5,-10);c.quadraticCurveTo(3,-14,4,-21);c.closePath();fs(c,'#7a5a3a',OUT,1.5);
  c.beginPath();c.moveTo(4,-21);c.lineTo(13,-21);c.lineTo(12.4,-16.5);c.quadraticCurveTo(8.5,-15,4.4,-16.5);c.closePath();fs(c,'#8f6b45',OUT,1.2);ell(c,8.6,-16.3,1.1,1.1);fs(c,'#e2b84d',null);
  /* a rolled map and the ledger in the satchel */
  rr(c,6,-25,2.4,5,1);fs(c,'#e9dcb6',OUT,1);rr(c,9,-24.5,3.2,4,.8);fs(c,'#7a2f2a',OUT,1);
  /* the cloak over the near shoulder, falling down the back; the hood lying on the shoulders */
  c.beginPath();c.moveTo(-8,-39);c.quadraticCurveTo(-12,-24,-15+cw,-9);c.quadraticCurveTo(-10,-7,-6.5,-10);c.quadraticCurveTo(-5.5,-26,-3,-36);c.closePath();fs(c,CL,OUT,1.8);
  line(c,-9.5,-30,-12.6+cw*.8,-11,'rgba(255,255,255,.14)',1.2);
  c.beginPath();c.moveTo(-10,-37);c.quadraticCurveTo(-1,-44,9,-38.5);c.quadraticCurveTo(8.5,-33.5,4,-33);c.quadraticCurveTo(-3,-31.5,-10.5,-33);c.closePath();fs(c,CL3,OUT,1.8);
  c.strokeStyle='rgba(20,24,50,.45)';c.lineWidth=1;c.beginPath();c.moveTo(-6,-35);c.quadraticCurveTo(-2,-36.5,2,-34.5);c.stroke();
  ell(c,6,-36.4,1.8,1.8);fs(c,'#e2b84d',OUT,1);
  /* the head: a weathered face, short beard, the broad hat */
  ell(c,1.6,-45.6,6.2,6.6);fs(c,SK,OUT,1.7);
  c.save();ell(c,1.6,-45.6,6.2,6.6);c.clip();c.fillStyle=SK2;ell(c,-3,-44,4,7);c.fill();c.fillStyle='#6a4a36';c.beginPath();c.moveTo(-5,-44);c.quadraticCurveTo(1,-37,8.6,-43.4);c.lineTo(8.6,-39);c.lineTo(-5,-39);c.closePath();c.fill();c.restore();
  c.beginPath();c.moveTo(-1.6,-44.6);c.quadraticCurveTo(-.6,-39,3.6,-38.4);c.quadraticCurveTo(7.6,-38.6,8.4,-42.6);c.quadraticCurveTo(6,-41.4,4.4,-42);c.quadraticCurveTo(1.6,-41.6,-1.6,-44.6);c.closePath();fs(c,'#6a4a36',OUT,1.1);
  c.beginPath();c.moveTo(4.2,-42.6);c.quadraticCurveTo(6.2,-43.6,8.2,-42.6);c.strokeStyle='#4a3020';c.lineWidth=1.2;c.stroke();
  ell(c,5.2,-46.6,.95,1.2);fs(c,'#1b1020',null);line(c,3.6,-48.8,6.9,-48.4,'#4a3020',1.1);
  c.beginPath();c.moveTo(7.6,-46.2);c.lineTo(9.4,-44);c.lineTo(7.6,-43.4);c.strokeStyle=OUT;c.lineWidth=1;c.stroke();
  ell(c,-1.8,-45.2,1.3,1.8);fs(c,SK2,OUT,1);
  c.beginPath();c.moveTo(-5,-50.5);c.quadraticCurveTo(-6.4,-46,-4.2,-42.6);c.lineTo(-3,-49);c.closePath();fs(c,'#5a3a26',OUT,1);
  /* hat */
  c.beginPath();c.moveTo(-11,-50.6);c.quadraticCurveTo(1,-55.6,14,-50.4);c.quadraticCurveTo(15,-49,13,-48.6);c.quadraticCurveTo(1,-51.4,-10.4,-48.6);c.quadraticCurveTo(-12.4,-49.2,-11,-50.6);c.closePath();fs(c,HAT,OUT,1.6);
  c.beginPath();c.moveTo(-5.6,-51.6);c.quadraticCurveTo(-5,-59.5,1.6,-59.6);c.quadraticCurveTo(7.4,-59.4,7.8,-51.6);c.quadraticCurveTo(1,-53.2,-5.6,-51.6);c.closePath();fs(c,HAT,OUT,1.6);
  c.fillStyle=HAT2;c.beginPath();c.moveTo(3,-59.4);c.quadraticCurveTo(7.4,-59.4,7.8,-51.6);c.lineTo(3.6,-52);c.closePath();c.fill();
  c.beginPath();c.moveTo(-5.5,-53.6);c.quadraticCurveTo(1,-55.4,7.7,-53.4);c.lineTo(7.8,-51.6);c.quadraticCurveTo(1,-53.2,-5.6,-51.6);c.closePath();fs(c,'#7a2f2a',OUT,1.1);
  line(c,-3.4,-56,-2.8,-58,'rgba(255,230,200,.25)',1.2);
  /* the near arm, holding the lantern out */
  const sh=[5,-35],hx=14+hold*2,hy=-25-hold*12,ex=10.5,ey=-29-hold*6;
  c.beginPath();c.moveTo(sh[0],sh[1]);c.lineTo(ex,ey);c.lineTo(hx,hy);c.lineCap='round';c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=6.6;c.stroke();c.strokeStyle=CL;c.lineWidth=4.4;c.stroke();
  ell(c,hx,hy,2.4,2.4);fs(c,SK,OUT,1.2);
  sy6_lantern(c,hx,hy,sw,t,1)}
/* a lantern hanging from (x,y): a ring, an iron hood, glass and a flame. Returns where its flame is */
function sy6_lantern(c,x,y,sw,t,s){c.save();c.translate(x,y);c.rotate(sw);c.scale(s,s);
  line(c,0,0,0,3,OUT,1.4);c.strokeStyle=OUT;c.lineWidth=1.1;ell(c,0,-.6,1.5,1.5);c.stroke();
  poly(c,[-3.4,5,0,2.6,3.4,5]);fs(c,'#3a3440',OUT,1.2);rr(c,-3.6,5,7.2,1.6,.6);fs(c,'#4a4450',OUT,1);
  rr(c,-3,6.6,6,7.4,1.2);fs(c,sy6_col('#ffd98a'),OUT,1.3);const f=.8+.2*Math.sin(t*13+x);c.fillStyle=sy6_col('#fff6d0');ell(c,0,10.6,1.3,2.4*f);c.fill();
  line(c,0,6.6,0,14,'rgba(40,30,30,.6)',.8);rr(c,-3.8,13.8,7.6,1.8,.6);fs(c,'#3a3440',OUT,1);c.restore()}

/* ---------- an old one-eyed orc elder of Gorrath's blood ----------
   (c,t,o): o.talk 0..1 (the jaw drops), o.gest 0..1 (the near hand rises). ~58 tall to the head, ~76 to the staff's skull. */
function sy6_elder(c,t,o){o=o||{};const br=Math.sin(t*1.5)*.6,talk=clamp(o.talk||0,0,1),g=clamp(o.gest||0,0,1);
  const SK='#7f9b64',SK2='#58723f',SK3='#a6c086',FR='#8a8396',FR2='#5d566a',FR3='#b9b2c6',RB='#3d5c35',RB2='#2a4126',RB3='#55784a',HR='#e6e1d4',HR2='#aba596',TK='#efe2b0',LT='#6a4a30';
  /* the staff, in the far hand, planted ahead of him */
  c.save();c.translate(23,0);
  c.beginPath();c.moveTo(-1.6,0);c.quadraticCurveTo(-.4,-20,-2.4,-36);c.quadraticCurveTo(-3.4,-50,-1.4,-66);c.lineTo(1.6,-66);c.quadraticCurveTo(-.2,-50,.8,-36);c.quadraticCurveTo(2.4,-20,1.6,0);c.closePath();fs(c,'#6e4c2e',OUT,1.7);
  line(c,-1.6,-6,-1.4,-30,'rgba(255,225,180,.3)',.9);for(const y of[-17,-44])ell(c,-.6,y,2.6,1.4),fs(c,'#4e3420',OUT,1);
  /* the ram's skull */
  c.save();c.translate(0,-70);ell(c,0,0,4.8,4.2);fs(c,BONE,OUT,1.4);poly(c,[2.6,1,6.6,3.4,2,4]);fs(c,'#d9cfb0',OUT,1);
  for(const s of[-1,1]){c.beginPath();c.moveTo(s*3,-2.4);c.bezierCurveTo(s*10,-8,s*11,2,s*6.4,3);c.bezierCurveTo(s*8.6,-1,s*7,-4,s*3.4,.4);c.closePath();fs(c,'#cbbd94',OUT,1.2);line(c,s*6,-4,s*8,-1.4,'#9a8a62',.8)}
  c.fillStyle=OUT;ell(c,-1.8,-.4,1.2,1.3);c.fill();ell(c,1.8,-.4,1.2,1.3);c.fill();c.restore();
  /* green rags and a string of teeth */
  const rg=Math.sin(t*2.3)*1.6;c.beginPath();c.moveTo(1,-64);c.quadraticCurveTo(6+rg,-58,5+rg*1.4,-48);c.lineTo(3+rg,-50.6);c.lineTo(1.6,-47.6);c.lineTo(.4,-62);c.closePath();fs(c,RB3,OUT,1.1);
  c.beginPath();c.moveTo(-1,-63);c.quadraticCurveTo(-6+rg*.6,-57,-5+rg,-50);c.lineTo(-2.4,-53);c.closePath();fs(c,RB,OUT,1.1);
  c.strokeStyle='#5a4030';c.lineWidth=.9;c.beginPath();c.moveTo(-1.4,-60);c.quadraticCurveTo(-3+rg*.3,-55,-1.8+rg*.4,-51);c.stroke();for(let i=0;i<3;i++){const y=-58.6+i*2.6;poly(c,[-2.6+rg*.13*i,y,-1.6+rg*.13*i,y+2.2,-.8+rg*.13*i,y]);fs(c,BONE,OUT,.6)}
  c.restore();
  /* the far arm, reaching to the staff */
  line(c,4,-39,22,-31,OUT,7.6);line(c,4,-39,22,-31,SK2,5.2);ell(c,22.4,-31,3.2,3);fs(c,SK2,OUT,1.2);line(c,20.6,-33,24.4,-32.6,OUT,1);
  /* legs and big feet */
  const leg=(x,col,fc)=>{rr(c,x-4.2,-16,8.4,13,3);fs(c,col,OUT,1.6);c.strokeStyle='rgba(60,40,20,.5)';c.lineWidth=1;c.beginPath();for(const y of[-13,-9.6,-6.2]){c.moveTo(x-4,y+1);c.lineTo(x+4,y-.6)}c.stroke();
    c.beginPath();c.moveTo(x-5,0);c.quadraticCurveTo(x-5.6,-5.6,x-.6,-5.4);c.lineTo(x+5,-5);c.quadraticCurveTo(x+9.6,-4,x+9,0);c.closePath();fs(c,fc,OUT,1.5);line(c,x-3,-.9,x+7,-.9,'rgba(255,255,255,.12)',.9)};
  leg(-5,'#7a6a50','#3e2e22');
  /* the robe, ragged at the hem */
  c.beginPath();c.moveTo(-14,-32);c.quadraticCurveTo(-17,-20,-16,-9);for(let i=0;i<8;i++){const x=-16+i*4.2;c.lineTo(x+2.1,-6.6+(i%2?1.8:0));c.lineTo(x+4.2,-9.4)}c.lineTo(17,-9.4);c.quadraticCurveTo(18,-22,13,-34);c.closePath();fs(c,RB,OUT,1.8);
  c.save();c.clip();c.fillStyle=RB2;c.beginPath();c.moveTo(6,-36);c.quadraticCurveTo(12,-22,10,-4);c.lineTo(22,-4);c.lineTo(22,-36);c.closePath();c.fill();
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;c.beginPath();c.moveTo(-6,-26);c.quadraticCurveTo(-8,-18,-9,-9);c.moveTo(3,-26);c.quadraticCurveTo(3,-18,2,-9);c.stroke();
  c.strokeStyle='#c9a24a';c.lineWidth=1.4;c.beginPath();c.moveTo(-17,-12.4);c.lineTo(19,-12.6);c.stroke();c.fillStyle='#c9a24a';for(let i=0;i<6;i++){poly(c,[-13+i*6,-12.4,-11.4+i*6,-15,-9.8+i*6,-12.4]);c.fill()}c.restore();
  leg(6,'#8e7e60','#4a3626');
  c.save();c.translate(0,br*.3);
  /* the hunched body: chest and belly in the robe, a hide belt with a bone buckle */
  c.beginPath();c.moveTo(-10,-30);c.quadraticCurveTo(-8,-44,4,-46);c.quadraticCurveTo(16,-46,17.4,-32);c.quadraticCurveTo(18,-22,12,-19);c.lineTo(-9,-19);c.closePath();fs(c,RB3,OUT,1.8);
  c.save();c.clip();c.fillStyle=RB;c.fillRect(-10,-33,30,15);c.fillStyle=RB2;ell(c,15,-26,5,12);c.fill();c.strokeStyle='rgba(255,255,220,.18)';c.lineWidth=1.2;c.beginPath();c.moveTo(1,-43);c.quadraticCurveTo(9,-44,13,-38);c.stroke();c.restore();
  rr(c,-11,-24,29,4.4,1.6);fs(c,LT,OUT,1.3);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=.8;c.beginPath();for(let x=-8;x<16;x+=4){c.moveTo(x,-23.4);c.lineTo(x+1,-20.2)}c.stroke();
  poly(c,[4,-25.4,8,-21.8,4,-18.2,0,-21.8]);fs(c,BONE,OUT,1.1);
  rr(c,-6,-21,6,6,2);fs(c,'#7a5a3a',OUT,1.1);
  /* the wolf pelt over his back and shoulders */
  c.beginPath();c.moveTo(-6,-48);c.quadraticCurveTo(4,-55,12,-48);c.quadraticCurveTo(14,-44,10,-41);c.quadraticCurveTo(2,-41,-4,-38);c.quadraticCurveTo(-11,-30,-12,-16);
  for(let i=0;i<5;i++)c.lineTo(-13-i*1.7,-14+(i%2?-2.6:1.4));c.quadraticCurveTo(-24,-30,-17,-42);c.quadraticCurveTo(-13,-48,-6,-48);c.closePath();fs(c,FR,OUT,1.8);
  c.save();c.clip();c.fillStyle=FR2;c.beginPath();c.moveTo(-26,-32);c.quadraticCurveTo(-16,-36,-8,-30);c.lineTo(-10,-10);c.lineTo(-28,-10);c.closePath();c.fill();
  c.fillStyle=FR3;ell(c,-4,-49,10,3.6);c.fill();
  c.strokeStyle=FR2;c.lineWidth=1.1;c.beginPath();for(let i=0;i<10;i++){const a=i/9,x=-18+a*26,y=-44+Math.abs(a-.45)*10;c.moveTo(x,y);c.quadraticCurveTo(x-2,y+3.4,x-1.2,y+7)}c.stroke();
  c.strokeStyle='rgba(30,25,40,.35)';c.lineWidth=1;c.beginPath();for(let i=0;i<5;i++){const y=-34+i*4.6;c.moveTo(-20+i*.4,y);c.quadraticCurveTo(-16,y+2,-13+i*.3,y+1)}c.stroke();c.restore();
  /* the pelt's paws knotted over the chest */
  c.beginPath();c.moveTo(9,-42);c.quadraticCurveTo(14,-40,14,-36);c.quadraticCurveTo(11,-36.4,8.4,-39);c.closePath();fs(c,FR,OUT,1.2);for(let i=0;i<3;i++){poly(c,[11.8+i*.9,-36.2,12.4+i*.9,-34.4,13+i*.9,-36.2]);fs(c,BONE,OUT,.5)}
  /* the head, low and forward between the shoulders */
  c.save();c.translate(12,-50+br*.4);
  /* the white mane falling back over the pelt */
  c.beginPath();c.moveTo(-3,-10);c.quadraticCurveTo(-13,-9,-17,0);c.quadraticCurveTo(-19,8,-15,14);c.quadraticCurveTo(-13,7,-11,8);c.quadraticCurveTo(-10,4,-7,4);c.closePath();fs(c,HR,OUT,1.4);
  c.strokeStyle=HR2;c.lineWidth=.9;c.beginPath();c.moveTo(-6,-7);c.quadraticCurveTo(-13,-4,-14,8);c.moveTo(-9,-8);c.quadraticCurveTo(-16,-4,-16.6,6);c.stroke();
  /* the ear, long, notched, with two gold rings */
  c.beginPath();c.moveTo(-4,-3);c.lineTo(-15,-9.6);c.lineTo(-12.6,-6.4);c.lineTo(-14.4,-5.4);c.lineTo(-5,2);c.closePath();fs(c,SK,OUT,1.3);line(c,-6,-2,-12.4,-6.4,SK2,1.1);
  c.strokeStyle='#d8b060';c.lineWidth=1;ell(c,-9,-2.4,1.2,1.2);c.stroke();ell(c,-7.4,-.8,1,1);c.stroke();
  /* the skull and the heavy brow */
  c.beginPath();c.moveTo(-6,5);c.quadraticCurveTo(-8.6,-9,1,-11.4);c.quadraticCurveTo(9,-12.4,12.6,-6.6);c.quadraticCurveTo(15.6,-4.6,15,-1);c.lineTo(12,3);c.lineTo(-2,6);c.closePath();fs(c,SK,OUT,1.7);
  c.save();c.clip();c.fillStyle=SK2;ell(c,-5,0,4.6,9);c.fill();c.fillStyle=SK3;ell(c,3,-10,5,1.6);c.fill();c.strokeStyle=SK2;c.lineWidth=.9;c.beginPath();c.moveTo(-2,-7);c.quadraticCurveTo(2,-8.6,6,-7.6);c.stroke();c.restore();
  /* thin white hair on the crown */
  c.beginPath();c.moveTo(-6,-4);c.quadraticCurveTo(-7,-11,1,-11.6);c.quadraticCurveTo(-2.6,-9,-3,-6);c.closePath();fs(c,HR,OUT,1);
  /* the jaw: it drops when he speaks; the tusks ride on it */
  const jo=talk*2.6;c.save();c.translate(0,jo);
  c.beginPath();c.moveTo(-3,2);c.quadraticCurveTo(-1,9.6,7,10.2);c.quadraticCurveTo(15,10.4,16.4,5.6);c.quadraticCurveTo(16.6,2.4,14,1.6);c.lineTo(-2,1);c.closePath();fs(c,SK,OUT,1.6);
  c.save();c.clip();c.fillStyle=SK2;c.beginPath();c.moveTo(-3,3);c.quadraticCurveTo(1,9,9,9.6);c.lineTo(9,12);c.lineTo(-4,12);c.closePath();c.fill();c.restore();
  /* the braided white beard from the chin */
  const bw=Math.sin(t*1.2)*.8;c.beginPath();c.moveTo(3,8);c.quadraticCurveTo(2+bw,15,5+bw,22);c.quadraticCurveTo(7+bw,15,10,9);c.closePath();fs(c,HR,OUT,1.2);
  c.strokeStyle=HR2;c.lineWidth=.8;c.beginPath();for(let i=0;i<4;i++){const y=11+i*2.6,x=5.2+bw*(i/4);c.moveTo(x-1.8,y);c.lineTo(x+1.2,y+1.2)}c.stroke();rr(c,3.4+bw,17.4,4,2.2,.8);fs(c,'#d8b060',OUT,.8);
  /* tusks: the near one snapped short, the far one whole */
  c.beginPath();c.moveTo(12.4,2.6);c.quadraticCurveTo(12.4,-3,15.4,-6.6);c.quadraticCurveTo(14.8,-2.4,15,2.6);c.closePath();fs(c,TK,OUT,1.2);
  c.beginPath();c.moveTo(6,2.8);c.lineTo(6.2,-.6);c.lineTo(7.4,-1.6);c.lineTo(8.2,-.4);c.lineTo(8.6,2.8);c.closePath();fs(c,TK,OUT,1.1);
  c.restore();
  if(jo>.3){c.fillStyle='#2a1018';c.beginPath();c.moveTo(-1,1.2);c.lineTo(14,1.6);c.lineTo(14,1.6+jo);c.lineTo(-1,1.2+jo*.6);c.closePath();c.fill()}
  /* the snout: broad nose over the upper lip */
  c.beginPath();c.moveTo(6,-6);c.quadraticCurveTo(14.6,-6.6,16.6,-2);c.quadraticCurveTo(17.4,1.4,14,1.8);c.lineTo(4,1.6);c.closePath();fs(c,SK,OUT,1.5);
  c.beginPath();c.moveTo(13,-3.6);c.quadraticCurveTo(18.4,-3,17.4,.4);c.quadraticCurveTo(15.6,1.4,14.2,.6);c.closePath();fs(c,SK3,OUT,1.1);ell(c,15.8,-.6,.8,.55);c.fillStyle=OUT;c.fill();
  /* the good eye under the brow: small, hard, yellow */
  ell(c,10,-5.2,2.1,1.7);fs(c,'#ffd24d',OUT,1.1);ell(c,10.6,-5.1,.8,1.05);c.fillStyle='#1b1020';c.fill();c.fillStyle='#fff6c0';ell(c,9.6,-5.8,.5,.4);c.fill();
  c.beginPath();c.moveTo(6.4,-7);c.quadraticCurveTo(10,-10,14,-6.6);c.lineTo(13,-5.8);c.quadraticCurveTo(10,-8,7,-5.8);c.closePath();fs(c,HR,OUT,1);
  /* the patch over the near eye, its strap round the skull, and three old claw scars */
  c.strokeStyle=OUT;c.lineWidth=2.4;c.beginPath();c.moveTo(-6,-6.4);c.quadraticCurveTo(-1,-10.4,5,-6.8);c.stroke();c.strokeStyle='#4a3020';c.lineWidth=1.2;c.stroke();
  c.strokeStyle='#6e3a30';c.lineWidth=.8;c.beginPath();c.moveTo(.6,-11.2);c.lineTo(3.4,1);c.moveTo(3,-11.4);c.lineTo(5.8,.2);c.stroke();
  c.beginPath();c.moveTo(.2,-6.4);c.quadraticCurveTo(3.4,-8.6,6.4,-6);c.quadraticCurveTo(6.6,-2.2,3.4,-1.6);c.quadraticCurveTo(.2,-2.4,.2,-6.4);c.closePath();fs(c,'#3a2418',OUT,1.1);c.fillStyle='rgba(255,220,170,.22)';ell(c,2.6,-5.6,1.4,.8);c.fill();
  c.restore();
  c.restore();
  /* the near arm: from under the pelt; the hand rises, palm out, as he warns them */
  const sx=9,sy=-41,ex=lerp(13,20,g),ey=lerp(-30,-31,g),hx=lerp(18,32,g),hy=lerp(-24,-36,g);
  c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(hx,hy);c.lineCap='round';c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=8.6;c.stroke();c.strokeStyle=SK;c.lineWidth=6.2;c.stroke();
  c.strokeStyle=SK3;c.lineWidth=1.3;c.beginPath();c.moveTo(sx+1,sy-1.8);c.lineTo(ex+1,ey-1.8);c.stroke();
  c.save();c.translate((ex+hx)/2,(ey+hy)/2);c.rotate(Math.atan2(hy-ey,hx-ex));rr(c,-3,-3.6,6,7.2,1.4);fs(c,LT,OUT,1.1);line(c,-1,-3.4,-1,3.4,'#c9a24a',1);c.restore();
  c.save();c.translate(hx,hy);c.rotate(lerp(.5,-.25,g));ell(c,0,0,3.6,3.2);fs(c,SK,OUT,1.3);
  for(let i=0;i<4;i++){const a=lerp(-.2,-1.2,g)+i*.42,l=lerp(4.4,5.6,g);line(c,Math.cos(a)*2,Math.sin(a)*2,Math.cos(a)*l+1.4,Math.sin(a)*l,OUT,2.7);line(c,Math.cos(a)*2,Math.sin(a)*2,Math.cos(a)*l+1.4,Math.sin(a)*l,SK,1.35)}
  line(c,-1,2,-3.6,-.6,OUT,2.7);line(c,-1,2,-3.6,-.6,SK,1.35);c.restore()}

/* ---------- a furled war banner (c,h,t,i): origin the foot of the pole, h its height ---------- */
function sy6_banner(c,h,t,i){const G='#3f8a3a',G2='#2a5e28',G3='#6cb05a',sw=Math.sin(t*2.1+i)*1.4;
  line(c,0,0,0,-h,OUT,4.6);line(c,0,0,0,-h,'#6e4c2e',2.8);line(c,-.5,-3,-.5,-h+6,'rgba(255,230,190,.28)',.9);
  /* the crossbar and the bronze horn */
  line(c,-6,-h+6,6,-h+6,OUT,3.6);line(c,-6,-h+6,6,-h+6,'#6e4c2e',2);
  c.beginPath();c.moveTo(-1.6,-h+1);c.quadraticCurveTo(-3.4,-h-7,1.6,-h-11);c.quadraticCurveTo(-.4,-h-5,1.8,-h+1);c.closePath();fs(c,'#c9953a',OUT,1.2);line(c,-1.2,-h-1,-.4,-h-6,'rgba(255,240,190,.6)',.8);
  /* the furled cloth, a long spindle wound round the pole */
  const y0=-h+8,y1=-h*.4;c.beginPath();c.moveTo(-.5,y0);c.bezierCurveTo(6.4,y0+9,6,y1-12,1.4,y1);c.lineTo(-1.4,y1);c.bezierCurveTo(-6,y1-12,-6.4,y0+9,-.5,y0);c.closePath();fs(c,G,OUT,1.6);
  c.save();c.clip();c.fillStyle=G2;c.fillRect(1.2,y0,8,y1-y0);c.fillStyle=G3;c.fillRect(-4.4,y0+6,1.6,y1-y0-14);
  c.strokeStyle='rgba(10,30,10,.55)';c.lineWidth=1.1;c.beginPath();for(let y=y0+5;y<y1-2;y+=5.5){c.moveTo(-6,y+2.4);c.quadraticCurveTo(0,y-1.2,6,y-2.4)}c.stroke();c.restore();
  /* cords tied round it, the ends stirring */
  for(const f of[.18,.5,.8]){const y=lerp(y0,y1,f),w=Math.sin(f*Math.PI)*4.6+1.4;line(c,-w,y+.8,w,y-.8,OUT,2.2);line(c,-w,y+.8,w,y-.8,'#d8b060',1.1)}
  const ty=lerp(y0,y1,.5);c.strokeStyle=OUT;c.lineWidth=2;c.beginPath();c.moveTo(5,ty-1);c.quadraticCurveTo(8+sw,ty+3,7+sw*1.6,ty+8);c.stroke();c.strokeStyle='#d8b060';c.lineWidth=1;c.stroke();ell(c,7+sw*1.6,ty+8.6,1.3,1.7);fs(c,'#c9953a',OUT,.8);
  /* the corner of the cloth hanging out under the roll */
  c.beginPath();c.moveTo(-1.2,y1-1);c.quadraticCurveTo(-2+sw*.5,y1+5,-4+sw,y1+9);c.lineTo(-.6+sw*.7,y1+7);c.lineTo(1.2,y1-1);c.closePath();fs(c,G2,OUT,1.2)}

/* =============== 1: some nights the mountain knocked =============== */
const sy6_K1=[.45,2.25,3.9,5.35,6.65,7.75];
const sy6_M1=[[220,640],[320,566],[420,500],[500,446],[566,404],[620,366],[668,326],[708,284],[742,244],[770,206],[790,176],[804,150],[814,130],[822,122],[832,132],[842,150],[852,160],[862,152],[874,136],[886,126],[896,130],[908,148],[928,172],[958,204],[1000,242],[1052,290],[1110,342],[1170,396],[1240,452],[1320,516],[1420,590]];
function sy6_m1y(x){const P=sy6_M1;if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return P[P.length-1][1]}
const sy6_CR=[[852,158],[850,172],[853,186],[847,204],[849,220],[841,240],[843,256],[835,278],[836,296]];
const sy6_CRB=[[[849,174],[836,183],[826,181]],[[845,205],[862,215],[868,230]],[[838,241],[822,247],[815,259]],[[830,279],[817,287]]];
/* the fissure as a wedge, wide at the notch and closing as it runs down; k scales its width (for the layers of light) */
function sy6_taper(c,P,w0,w1,k,dx,dy){dx=dx||0;dy=dy||0;const n=P.length,L=[],Q=[];for(let i=0;i<n;i++){const t=i/(n-1),w=(w0*(1-t)+w1)*k,a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1;
    L.push([P[i][0]-ey/l*w+dx,P[i][1]+ex/l*w+dy]);Q.push([P[i][0]+ey/l*w+dx,P[i][1]-ex/l*w+dy])}c.moveTo(L[0][0],L[0][1]);for(const p of L)c.lineTo(p[0],p[1]);for(let i=n-1;i>=0;i--)c.lineTo(Q[i][0],Q[i][1]);c.closePath()}
function sy6_crack(c,dx,dy,k){c.beginPath();sy6_taper(c,sy6_CR,8.5,1.2,k,dx,dy);for(const b of sy6_CRB)sy6_taper(c,b,2.8,.3,k,dx,dy)}
const sy6_SPURS=[[[822,126,2],[808,190,10],[784,250,16],[768,320,26],[738,392,34],[716,462,44],[706,540,54]],[[792,174,2],[744,240,12],[690,306,22],[648,370,30],[606,440,40],[580,520,50]],
  [[852,170,2],[858,236,10],[850,300,18],[862,372,28],[850,444,36],[858,530,46]],[[888,130,2],[910,200,10],[936,262,16],[958,334,24],[984,410,34],[1004,500,44]],
  [[934,176,2],[990,246,10],[1038,316,18],[1076,392,28],[1112,480,38]],[[746,240,2],[700,290,8],[650,330,14],[600,372,20],[548,420,26]]];
function sy6_m1x(y,side){const P=sy6_M1;if(side<0){for(let i=1;i<P.length;i++)if(P[i][1]<=y){const a=P[i-1],b=P[i],t=(y-a[1])/(b[1]-a[1]||1);return a[0]+(b[0]-a[0])*t}return P[0][0]}
  for(let i=P.length-2;i>=0;i--)if(P[i][1]<=y){const a=P[i+1],b=P[i],t=(y-a[1])/(b[1]-a[1]||1);return a[0]+(b[0]-a[0])*t}return P[P.length-1][0]}
function sy6_volcano(x){const R=rng(41),P=sy6_M1,{vg,lin,road}=sy6_kit();
  const shape=()=>{x.beginPath();x.moveTo(P[0][0],720);for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[i];for(let k=1;k<=4;k++){const t=k/4;x.lineTo(a[0]+(b[0]-a[0])*t+(k<4?(R()-.5)*5:0),a[1]+(b[1]-a[1])*t+(k<4?(R()-.5)*5:0))}}x.lineTo(1420,720);x.closePath()};
  shape();x.fillStyle=vg(x,120,640,[[0,'#3c3658'],[.4,'#282342'],[1,'#120f20']]);x.fill();x.save();x.clip();
  /* moonlight from the upper left; the far side of the cone in shadow */
  x.fillStyle=lin(x,520,0,900,0,[[0,'rgba(150,160,240,.2)'],[1,'rgba(150,160,240,0)']]);x.fillRect(200,100,800,620);
  x.fillStyle='rgba(6,4,16,.48)';x.beginPath();x.moveTo(886,126);x.bezierCurveTo(930,260,960,420,1010,720);x.lineTo(1420,720);x.lineTo(1420,590);x.closePath();x.fill();
  /* gullies running down, ledges catching the moon */
  for(let i=0;i<190;i++){const t=R(),y=150+t*470,side=R()<.55?-1:1,X=852+side*R()*(26+t*560);if(y<sy6_m1y(X)+6)continue;x.strokeStyle=side<0?(R()<.62?'rgba(2,0,10,.4)':'rgba(176,182,255,.12)'):'rgba(2,0,10,.34)';x.lineWidth=1+R()*1.7;
    x.beginPath();x.moveTo(X,y);x.quadraticCurveTo(X+side*(4+R()*12),y+12+R()*14,X+side*(3+R()*22),y+24+R()*32);x.stroke()}
  for(let i=0;i<80;i++){const t=.08+R()*.9,y=170+t*450,X=852+(R()-.5)*(50+t*600)*1.45,w=10+R()*24;if(y<sy6_m1y(X)+10)continue;x.strokeStyle='rgba(4,2,12,.5)';x.lineWidth=2.6;x.beginPath();x.moveTo(X-w,y+2);x.quadraticCurveTo(X,y-4-R()*3,X+w,y+3);x.stroke();
    x.strokeStyle=X<870?'rgba(186,190,255,.2)':'rgba(140,130,220,.07)';x.lineWidth=1.3;x.beginPath();x.moveTo(X-w,y-1);x.quadraticCurveTo(X,y-7,X+w*.7,y-1);x.stroke()}
  /* a few great ridges: soft shadow on the right, the moon on the crest */
  for(const S of sy6_SPURS){const Q=road(S).P.map((p,i)=>[p[0]+(i?(R()-.5)*2.4:0),p[1],p[2]]),n=Q.length;
    x.beginPath();x.moveTo(Q[0][0],Q[0][1]);for(const p of Q)x.lineTo(p[0],p[1]);for(let i=n-1;i>=0;i--)x.lineTo(Q[i][0]+Q[i][2]*.9,Q[i][1]+Q[i][2]*.25);x.closePath();
    x.fillStyle=lin(x,Q[0][0],Q[0][1],Q[n-1][0],Q[n-1][1],[[0,'rgba(6,4,18,.34)'],[1,'rgba(6,4,18,.12)']]);x.fill();
    x.strokeStyle=lin(x,Q[0][0],Q[0][1],Q[n-1][0],Q[n-1][1],[[0,'rgba(196,200,255,.3)'],[.7,'rgba(196,200,255,.1)'],[1,'rgba(196,200,255,0)']]);x.lineWidth=1.6;x.beginPath();Q.forEach((p,i)=>i?x.lineTo(p[0]-1.4,p[1]):x.moveTo(p[0]-1.4,p[1]));x.stroke()}
  /* ledges of black rock, moonlit on top */
  for(let i=0;i<18;i++){const y=200+R()*380,xl=sy6_m1x(y,-1),xr=sy6_m1x(y,1),X=xl+30+R()*(xr-xl-60),w=8+R()*16*(.5+(y-190)/380),h=w*(.32+R()*.2),lit=X<880;if(xr-xl<70)continue;
    x.beginPath();x.moveTo(X-w,y+h*.3);x.lineTo(X-w*.8,y-h*.5);x.lineTo(X-w*.2,y-h);x.lineTo(X+w*.5,y-h*.85);x.lineTo(X+w,y-h*.1);x.lineTo(X+w*.7,y+h*.4);x.closePath();
    x.fillStyle=lit?'#2a2540':'#17132a';x.fill();x.strokeStyle='rgba(6,3,14,.85)';x.lineWidth=1.4;x.stroke();
    x.strokeStyle=lit?'rgba(196,200,255,.36)':'rgba(140,130,220,.1)';x.lineWidth=1.2;x.beginPath();x.moveTo(X-w,y+h*.3);x.lineTo(X-w*.8,y-h*.5);x.lineTo(X-w*.2,y-h);x.lineTo(X+w*.4,y-h*.85);x.stroke()}
  /* scree at the foot */
  for(let i=0;i<160;i++){const X=480+R()*640,y=470+R()*80;if(y<sy6_m1y(X)+20)continue;x.fillStyle=R()<.5?'rgba(10,6,20,.5)':'rgba(160,165,240,.12)';ell(x,X,y,1+R()*2.4,.7+R()*1.2);x.fill()}
  /* the old road climbing to the mouth, in switchbacks */
  const sb=[[952,520],[1010,494],[946,462],[1012,430],[952,398],[996,368],[930,340],[888,320]];x.strokeStyle='rgba(8,6,16,.55)';x.lineWidth=4;x.beginPath();sb.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.strokeStyle='rgba(140,140,200,.2)';x.lineWidth=1.8;x.stroke();
  x.beginPath();x.moveTo(866,326);x.lineTo(866,312);x.quadraticCurveTo(878,298,890,312);x.lineTo(890,326);x.closePath();x.fillStyle='#05030a';x.fill();x.strokeStyle='rgba(160,150,220,.3)';x.lineWidth=1.2;x.stroke();
  /* the fissure under the peak, its lips broken */
  sy6_crack(x,0,0,1.5);x.fillStyle='rgba(8,4,18,.6)';x.fill();sy6_crack(x,0,0,1);x.fillStyle='#05030a';x.fill();
  x.restore();shape();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
  x.strokeStyle='rgba(196,200,255,.5)';x.lineWidth=1.6;x.beginPath();for(let i=2;i<=13;i++){const p=P[i];i===2?x.moveTo(p[0]+2,p[1]+3):x.lineTo(p[0]+2,p[1]+3)}x.stroke()}

const sy6_RD1=()=>sy6_kit().road([[560,760,140],[578,660,90],[606,598,58],[672,552,38],[770,522,22],[870,500,12],[936,486,6],[962,478,3]]);
const sy6_RD1b=()=>sy6_kit().road([[612,600,42],[520,568,24],[400,530,13],[290,500,6],[214,484,3]]);
function sy6_s1(c,u,T){const{layer,put,lin,vg,rad,range,hills,cloud,puff,wave}=sy6_kit(),s=u*8,hits=sy6_hits(sy6_K1,s),fl=sy6_flash(hits),sk=sy6_shake(hits);
  const z=1+.07*ease.out(u),fx=840,fy=330;c.save();c.translate(fx,fy);c.scale(z,z);c.translate(-fx+sk*2.2,-fy+Math.abs(sk)*1.2);
  /* sky, stars, a thin moon */
  put(c,layer('sy6_s1sky',W+80,H+60,x=>{x.fillStyle=vg(x,0,H,[[0,'#03040c'],[.3,'#0a0d24'],[.55,'#18163a'],[.68,'#2c2252'],[.76,'#3c2c60'],[1,'#1a1430']]);x.fillRect(0,0,W+80,H+60);
      const R=rng(61);x.fillStyle=lin(x,0,0,W,300,[[0,'rgba(120,110,200,0)'],[.45,'rgba(120,110,200,.07)'],[.6,'rgba(160,130,220,.1)'],[1,'rgba(120,110,200,0)']]);x.fillRect(0,0,W+80,420);
      sy6_stars(x,R,340,0,0,W+80,440,true)}),-40,-30);
  for(let i=0;i<16;i++){const R=rng(300+i),X=R()*W,Y=R()*300,tw=.5+.5*Math.sin(T*(1.5+R()*2)+i*3);c.fillStyle=`rgba(235,235,255,${.35+.6*tw})`;ell(c,X,Y,1.1+tw*.7,1.1+tw*.7);c.fill()}
  sy6_moon(c,214,112,30);
  /* thin clouds drifting, lit violet over the mountain */
  const cl=layer('sy6_s1cl',1800,300,x=>{const R=rng(14);for(let i=0;i<9;i++)cloud(x,320+R()*1160,70+R()*170,240+R()*240,16+R()*12,R,'rgba(70,64,120,.55)','rgba(34,28,66,.75)')});
  const cx=-((T*8)%1800);c.globalAlpha=.9;put(c,cl,cx,-30);put(c,cl,cx+1800,-30);c.globalAlpha=1;
  glow(c,850,110,320,'150,90,255',.08+fl*.22);
  /* far ranges */
  put(c,layer('sy6_s1far',W+80,540,x=>{const R=rng(23);range(x,0,W+80,470,[[20,110,150],[150,150,170],[330,120,150],[520,90,140],[1130,120,160],[1290,150,180]],['#2a2a54','#3a3768','rgba(0,0,20,.28)','rgba(0,0,30,.18)'],100,'80,64,140',R);
      x.globalCompositeOperation='source-atop';x.fillStyle=vg(x,300,480,[[0,'rgba(24,26,70,.55)'],[1,'rgba(30,24,70,.35)']]);x.fillRect(0,0,W+80,540);x.globalCompositeOperation='source-over';
      range(x,0,W+80,490,[[60,120,170],[250,150,210],[450,86,160],[1190,130,190],[1340,100,160]],['#181838','#24234c','rgba(0,0,10,.32)','rgba(0,0,20,.22)'],0,'70,52,120',R)}),-40,0);
  /* the glow behind the peak, breathing, flaring with each knock */
  glow(c,850,170,260+fl*160,'150,80,255',.16+fl*.4);
  /* the volcano, shuddering */
  const mdx=sk*3.2,mdy=-Math.abs(sk)*1.4;
  put(c,layer('sy6_s1volc',W+120,720,x=>{x.translate(40,0);sy6_volcano(x)}),-40+mdx,mdy);
  /* smoke from the crater, lit from beneath */
  for(let i=0;i<12;i++){const ph=(T*.05+i/12)%1,r=18+ph*90,x=852+mdx+Math.sin(i*2.3+T*.3)*ph*30+ph*ph*120,y=128-ph*230;c.globalAlpha=Math.min(1,ph*6)*(1-ph)*.5;c.drawImage(puff('48,38,78'),x-r,y-r,r*2,r*2)}c.globalAlpha=1;
  /* the crack's light: a dim breath between knocks, a burst with each one */
  {const k=.32+.1*Math.sin(T*2.2)+fl*.9;c.save();c.globalCompositeOperation='lighter';c.lineJoin='miter';c.lineCap='round';
    for(const q of[[3,'120,50,255',.13],[1.9,'160,90,255',.32],[1.05,'205,155,255',.8],[.32,'252,244,255',.9]]){sy6_crack(c,mdx,mdy,q[0]);c.fillStyle=`rgba(${q[1]},${Math.min(1,q[2]*k)})`;c.fill()}
    if(fl>.02){const R=rng(7);for(let i=0;i<10;i++){const a=-Math.PI/2+(R()-.5)*2.8,l=180+R()*300,w=.04+R()*.05,x0=845+mdx,y0=214+mdy;c.fillStyle=lin(c,x0,y0,x0+Math.cos(a)*l,y0+Math.sin(a)*l,[[0,`rgba(190,140,255,${.28*fl})`],[1,'rgba(150,90,255,0)']]);
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+Math.cos(a-w)*l,y0+Math.sin(a-w)*l);c.lineTo(x0+Math.cos(a+w)*l,y0+Math.sin(a+w)*l);c.closePath();c.fill()}}
    c.restore();glow(c,845+mdx,220+mdy,60+fl*130,'190,120,255',.32+fl*.5);glow(c,845+mdx,220+mdy,18+fl*34,'245,225,255',.35+fl*.5)}
  /* the knock rolling off the mountain, and dust puffing from the crack */
  for(const h of hits){if(h.p<1.2){const q=h.p/1.2,r=30+q*300;c.strokeStyle=`rgba(190,150,255,${(1-q)*.12*h.a})`;c.lineWidth=5*(1-q)+1;ell(c,845+mdx,220,r,r*.42);c.stroke()}
    if(h.p<2.4){const R=rng(h.i*7+3);for(let j=0;j<7;j++){const q=h.p/2.4,r=10+q*60+R()*20,x=845+(R()-.5)*50+q*(R()-.5)*140,y=220+(R()-.5)*70-q*50;c.globalAlpha=(1-q)*.32;c.drawImage(puff('70,52,110'),x-r,y-r,r*2,r*2)}c.globalAlpha=1}}
  /* rocks shaken loose, tumbling down the moonlit face */
  for(const h of hits){const R=rng(h.i*31+5);for(let j=0;j<8;j++){const d=R()*.25,q=h.p-d;if(q<=0||q>2.8)continue;const dir=R()<.75?-1:1,v=dir*(60+R()*90),x0=826+R()*40,x=x0+v*q;
    const yS=sy6_m1y(x)+6+q*8,bh=Math.abs(Math.sin(q*(5+R()*3)))*(14+R()*14)*Math.exp(-q*.6),y=yS-bh,r=2.2+R()*4.5,a=clamp((2.8-q)*1.5,0,1);if(y>540)continue;
    c.save();c.globalAlpha=a;c.translate(x+mdx,y-r);c.rotate(q*dir*6);poly(c,[-r,-r*.4,-r*.3,-r,r*.8,-r*.6,r,r*.5,0,r*.9,-r*.8,r*.6]);fs(c,'#3e3858',OUT,1.4);c.fillStyle='rgba(190,190,255,.3)';ell(c,-r*.3,-r*.4,r*.4,r*.3);c.fill();c.restore();
    if(bh<3){c.globalAlpha=a*.35;c.drawImage(puff('80,72,110'),x+mdx-12,y-14,24,16);c.globalAlpha=1}}}
  /* violet motes drifting up from the crack */
  for(let i=0;i<10;i++){const ph=(T*.09+i/10)%1,x=845+Math.sin(T*.7+i*2)*20+(i%2?1:-1)*ph*40,y=230-ph*200;glow(c,x+mdx,y,5,'200,150,255',(1-ph)*Math.min(1,ph*5)*(.5+fl))}
  /* mist between the ranges and the forest */
  for(let i=0;i<8;i++){const x=((i*230+T*10)%(W+520))-260,y=478+(i%3)*12;c.globalAlpha=.34;c.drawImage(puff('74,62,124'),x-220,y-26,440,52)}c.globalAlpha=1;
  /* the forest at the mountain's foot */
  put(c,layer('sy6_s1hills',W+80,360,x=>{const R=rng(5);x.translate(40,0);
      const y1=hills(x,-40,W+40,132,22,wave(81,5),'#121a2c','#0a0e1a');
      const tr=[];for(let i=0;i<260;i++){const X=-40+R()*(W+80),Y=y1(X)+6+R()*40;if(X<300&&Y<190)continue;tr.push([X,Y,.45+R()*.3+(Y-120)/380])}
      for(const cl of[[420,140],[560,150],[700,142],[800,152],[1000,146],[1120,156],[1230,146]])for(let i=0;i<26;i++){const X=cl[0]+(R()-.5)*150,Y=cl[1]+(R()-.5)*20+Math.abs(X-cl[0])*.07;tr.push([X,Y,.7+R()*.5])}
      tr.sort((a,b)=>a[1]-b[1]);
      for(const q of tr)sy6_pine(x,q[0],q[1],q[2],R()<.5?'#0a101c':'#0e1524','rgba(110,120,200,.2)');
      x.fillStyle=vg(x,100,230,[[0,'rgba(70,60,130,.22)'],[1,'rgba(70,60,130,0)']]);x.fillRect(-40,100,W+80,130)}),-40,340);
  /* the castle, small and far, its windows lit */
  {const L=layer('sy6_s1castle',340,330,x=>{x.save();x.translate(170,300);const d0=DEAD;DEAD=false;try{sy6_kit().castle(x,0,0,1,0,false)}finally{DEAD=d0}x.restore();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(20,24,62,.64)';x.fillRect(0,0,340,330);
      x.fillStyle=lin(x,0,0,340,0,[[0,'rgba(170,180,255,.22)'],[.6,'rgba(170,180,255,0)']]);x.fillRect(0,0,340,330);x.globalCompositeOperation='source-over'}),sc=.36,bx=196,by=488;c.fillStyle='#0c1220';ell(c,bx,by+4,80,12);c.fill();c.drawImage(L.c,bx-170*sc,by-300*sc,340*sc,330*sc);
    for(const q of[[0,-20],[-46,-30],[46,-30],[0,-96],[-14,-62],[14,-62]]){const f=.7+.3*Math.sin(T*3+q[0]);glow(c,bx+q[0]*sc,by+q[1]*sc,8,'255,190,100',.8*f);c.fillStyle=`rgba(255,214,140,${f})`;ell(c,bx+q[0]*sc,by+q[1]*sc,1.4,1.6);c.fill()}}
  /* the fields, the road to the castle and the road to the mountain, meeting at the post */
  put(c,layer('sy6_s1road',W+80,H,x=>{x.translate(40,0);const R=rng(8);
      x.beginPath();x.moveTo(-40,H);x.lineTo(-40,500);for(let X=-40;X<=W+40;X+=10)x.lineTo(X,490+Math.sin(X*.006+1)*8+Math.sin(X*.021)*4);x.lineTo(W+40,H);x.closePath();x.fillStyle=vg(x,470,H,[[0,'#182034'],[.45,'#0f1424'],[1,'#07090f']]);x.fill();
      for(const hr of[[-40,522,300,508],[330,506,470,502],[730,514,1000,500],[1010,500,1320,518],[-40,568,240,550],[880,566,1320,586]]){let X=hr[0];while(X<hr[2]){const t=(X-hr[0])/(hr[2]-hr[0]),Y=lerp(hr[1],hr[3],t),r=2.4+R()*4.2;
        if(R()<.12){X+=8+R()*16;continue}x.fillStyle='#090c16';ell(x,X,Y-r*.55,r*1.25,r);x.fill();x.fillStyle='rgba(120,130,210,.13)';ell(x,X-r*.35,Y-r*1.15,r*.6,r*.3);x.fill();if(R()<.08)sy6_pine(x,X,Y+1,.5+R()*.3,'#090c16','rgba(110,120,200,.16)');X+=r*1.3}}
      for(let i=0;i<700;i++){const X=-40+R()*(W+80),Y=496+R()*224;x.strokeStyle=R()<.6?'rgba(0,0,10,.45)':'rgba(120,130,200,.16)';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-3-R()*5);x.stroke()}
      sy6_road(x,sy6_RD1b(),'#4a4a66','#2a2a40','rgba(14,14,30,.4)','rgba(190,195,240,.18)');sy6_road(x,sy6_RD1(),'#55557a','#2c2c44','rgba(14,14,30,.4)','rgba(200,205,250,.22)');
      for(let i=0;i<22;i++){const X=R()*W,Y=510+R()*90;if(Y>540&&X>470&&X<800)continue;x.fillStyle='#262a3e';ell(x,X,Y,4+R()*6,2.6+R()*3);x.fill();x.strokeStyle=OUT;x.lineWidth=1.3;x.stroke();x.fillStyle='rgba(170,180,240,.22)';ell(x,X-2,Y-1.6,2.6,1.2);x.fill()}
      /* an old milestone at the fork */
      x.save();x.translate(560,590);x.rotate(-.08);rr(x,-9,-30,18,30,7);fs(x,'#3a3c56',OUT,2.2);x.fillStyle='rgba(180,190,255,.25)';x.fillRect(-7,-26,4,22);x.strokeStyle='rgba(10,10,20,.6)';x.lineWidth=1.4;x.beginPath();x.moveTo(-4,-18);x.lineTo(4,-18);x.moveTo(-4,-12);x.lineTo(3,-12);x.stroke();x.restore()}),-40,0);
  /* birds bursting up out of the forest with each knock */
  for(const h of hits){sy6_flock(c,600+h.i*40,486,280,h.p,13,h.i*13+1,h.i%2?1:-1,'rgba(6,6,14,.95)',1.25);sy6_flock(c,1080-h.i*30,470,220,h.p-.12,8,h.i*17+5,1,'rgba(6,6,14,.95)',1)}
  /* the lone lantern on its post at the fork, swinging */
  {const px=652,py=586;let sw=Math.sin(T*1.3)*.06;for(const h of hits)sw+=.34*h.a*Math.exp(-h.p*1.2)*Math.sin(h.p*6.2);
    const lx=px+30,ly=py-104,fx_=lx+Math.sin(sw)*(8+12*2.4),fy_=ly+Math.cos(sw)*(8+12*2.4);
    c.fillStyle=rad(c,fx_,py+4,110,[[0,'rgba(255,190,110,.28)'],[1,'rgba(255,190,110,0)']]);ell(c,fx_,py+4,110,26);c.fill();glow(c,fx_,fy_,150,'255,170,80',.32);
    c.save();c.translate(px,py);c.fillStyle='rgba(0,0,0,.4)';ell(c,0,2,10,3);c.fill();line(c,0,2,0,-110,OUT,8);line(c,0,2,0,-110,'#3a2c2a',5.2);line(c,-1.3,-2,-1.3,-104,'rgba(170,170,230,.28)',1.3);line(c,1.6,-2,1.6,-104,'rgba(255,190,110,.3)',1.2);
    line(c,-3,-104,34,-104,OUT,6);line(c,-3,-104,34,-104,'#3a2c2a',3.6);line(c,5,-104,0,-90,OUT,4);line(c,5,-104,0,-90,'#3a2c2a',2);line(c,0,-104.8,32,-104.8,'rgba(255,190,110,.35)',1);
    rr(c,-4,-60,8,6,1.5);fs(c,'#5a4a3a',OUT,1.2);c.restore();
    c.save();c.translate(lx,ly);c.rotate(sw);line(c,0,0,0,8,'#1a1420',1.6);c.restore();sy6_lantern(c,lx+Math.sin(sw)*8,ly+Math.cos(sw)*8,sw,T,2.4);
    glow(c,fx_,fy_,50,'255,190,90',.75);glow(c,fx_,fy_,16,'255,240,200',.7)}
  /* the near bank, grasses and a dead tree at the edges */
  put(c,layer('sy6_s1fg',W+80,300,x=>{const R=rng(12);x.translate(40,0);for(const m of[[-40,420,1],[940,W+40,-1]]){x.beginPath();x.moveTo(m[0],300);for(let X=m[0];X<=m[1];X+=8){const t=(X-m[0])/(m[1]-m[0]),e=m[2]>0?t:1-t;x.lineTo(X,170+Math.pow(e,1.6)*120+Math.sin(X*.05)*4)}x.lineTo(m[1],300);x.closePath();
        x.fillStyle=vg(x,160,300,[[0,'#0c1018'],[1,'#05070b']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke()}
      for(let i=0;i<340;i++){const X=-40+R()*(W+80),Y=190+R()*110;if(X>380&&X<980)continue;x.strokeStyle=R()<.7?'#070a10':'rgba(120,130,200,.3)';x.lineWidth=2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*8,Y-10,X+(R()-.5)*10,Y-18-R()*14);x.stroke()}
      /* the dead tree on the right, reaching over */
      const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;x.strokeStyle='#05070c';x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2+Math.sin(a*3)*l*.18,(y0+y1)/2,x1,y1);x.stroke();
        x.strokeStyle='rgba(130,140,220,.22)';x.lineWidth=Math.max(1,w*.25);x.beginPath();x.moveTo(x0-w*.3,y0);x.quadraticCurveTo((x0+x1)/2+Math.sin(a*3)*l*.18-w*.3,(y0+y1)/2,x1-w*.3,y1);x.stroke();
        if(d>0)for(const k of[-.55,.42])br(x1,y1,a+k+(R()-.5)*.35,l*(.66+R()*.12),w*.6,d-1)};
      br(1236,300,-Math.PI/2-.28,110,18,5);
      sy6_pine(x,30,282,2.8,'#05070c','rgba(110,120,200,.14)');sy6_pine(x,104,296,2,'#06080e','rgba(110,120,200,.12)')}),-40+sk*.6,420);
  /* a crow on the dead tree, startled at the first knock */
  {const h0=hits.find(h=>h.i===0),p=h0?h0.p:-1;if(p<0){c.fillStyle='#05070c';ell(c,1163,436,7,5);c.fill();ell(c,1170,431,3.6,3.6);c.fill();poly(c,[1173,431,1179,432,1173,433.5]);c.fill()}else sy6_flock(c,1163,436,4,p+.2,1,77,1,'rgba(5,7,12,1)',1.6)}
  c.restore();
  /* a cold wash of violet over everything at each knock */
  if(fl>.01){c.fillStyle=`rgba(120,70,220,${fl*.1})`;c.fillRect(0,0,W,H)}}

/* =============== 2: the kin at the fire =============== */
const sy6_K2=[.6,2.4,4.2,5.6,7];
const sy6_FX=640,sy6_FY=566;
/* who stands where: x, y (feet), scale, facing (1 right), kind */
const sy6_PARTY=[{k:'wagon',x:150,y:528,s:.78,f:1},{k:'levy',x:268,y:542,s:2.6,f:1,ph:1},{k:'arms',x:372,y:556,s:2.9,f:1,ph:2},{k:'levy',x:330,y:600,s:3.2,f:1,ph:3},{k:'qm',x:500,y:584,s:3.05,f:1},
  {k:'elder',x:790,y:588,s:3.05,f:-1},{k:'gnaw',x:880,y:548,s:2.9,f:-1,ban:1,ph:1},{k:'torch',x:968,y:596,s:3.1,f:-1,ph:2},{k:'skirm',x:1046,y:552,s:2.8,f:-1,ban:1,ph:3},{k:'gnaw',x:1122,y:600,s:3.2,f:-1,ban:1,ph:4}];
const sy6_BOX={qm:[-24,-66,50,70],elder:[-28,-82,68,86],levy:[-20,-60,44,64],arms:[-20,-54,42,58],gnaw:[-20,-70,40,74],torch:[-20,-50,48,54],skirm:[-24,-70,54,74]};
function sy6_s2(c,u,T){const{layer,put,lin,vg,rad,range,hills,puff,fire,smoke,wagon,wave}=sy6_kit(),s=u*8,hits=sy6_hits(sy6_K2,s),fl=sy6_flash(hits),sk=sy6_shake(hits)*.5;
  const fk=.82+.1*Math.sin(T*9.3)+.08*Math.sin(T*23.1);
  const z=1+.06*ease.out(u),zx=640,zy=470;c.save();c.translate(zx,zy);c.scale(z,z);c.translate(-zx+sk*1.4,-zy+Math.abs(sk));
  /* sky and stars */
  put(c,layer('sy6_s2sky',W,H,x=>{x.fillStyle=vg(x,0,H,[[0,'#04050e'],[.35,'#0c0f28'],[.52,'#1e1a44'],[.6,'#33275c'],[1,'#120e22']]);x.fillRect(0,0,W,H);sy6_stars(x,rng(71),300,0,0,W,380,true)}),0,0);
  for(let i=0;i<12;i++){const R=rng(400+i),X=R()*W,Y=R()*260,tw=.5+.5*Math.sin(T*(1.5+R()*2)+i*3);c.fillStyle=`rgba(235,235,255,${.3+.6*tw})`;ell(c,X,Y,1+tw*.7,1+tw*.7);c.fill()}
  sy6_moon(c,170,96,24);
  {const cl=layer('sy6_s1cl',1800,300,x=>{const R=rng(14);for(let i=0;i<9;i++)sy6_kit().cloud(x,320+R()*1160,70+R()*170,240+R()*240,16+R()*12,R,'rgba(70,64,120,.55)','rgba(34,28,66,.75)')}),cx=-((T*8+600)%1800);c.globalAlpha=.75;put(c,cl,cx,-60);put(c,cl,cx+1800,-60);c.globalAlpha=1}
  /* the mountain on the edge of the world, glowing violet, knocking */
  glow(c,900,210,420+fl*160,'140,70,255',.24+fl*.3);glow(c,900,220,140+fl*60,'190,130,255',.2+fl*.3);
  {const bw=16+Math.sin(T*3)*3+fl*14;c.fillStyle=lin(c,900-bw,0,900+bw,0,[[0,'rgba(170,110,255,0)'],[.5,`rgba(200,160,255,${.22+fl*.35})`],[1,'rgba(170,110,255,0)']]);c.fillRect(900-bw,-20,bw*2,230)}
  put(c,layer('sy6_s2far',W,520,x=>{const R=rng(33);range(x,0,W,420,[[90,70,180],[300,100,200],[520,60,160],[1160,90,170]],['#1a1838','#262350','rgba(0,0,10,.3)','rgba(0,0,20,.2)'],0,'60,40,110',R);
      x.beginPath();x.moveTo(600,430);x.lineTo(760,300);x.quadraticCurveTo(840,230,872,206);x.lineTo(888,214);x.lineTo(900,198);x.lineTo(914,212);x.lineTo(930,204);x.quadraticCurveTo(970,240,1050,310);x.lineTo(1220,430);x.closePath();
      x.fillStyle=vg(x,200,430,[[0,'#2a2448'],[1,'#141026']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();x.save();x.clip();x.fillStyle='rgba(4,2,12,.4)';x.beginPath();x.moveTo(905,200);x.lineTo(1230,430);x.lineTo(960,430);x.closePath();x.fill();
      for(let i=0;i<70;i++){const t=R(),y=230+t*190,X=905+(R()-.5)*(30+t*440),w=6+R()*12;x.strokeStyle='rgba(2,0,10,.4)';x.lineWidth=1.6;x.beginPath();x.moveTo(X-w,y+1);x.quadraticCurveTo(X,y-3,X+w,y+2);x.stroke();if(X<905){x.strokeStyle='rgba(176,182,255,.14)';x.lineWidth=1;x.beginPath();x.moveTo(X-w,y-1.4);x.quadraticCurveTo(X,y-5,X+w*.6,y-1.2);x.stroke()}}x.restore()}),0,0);
  {const k=.4+.1*Math.sin(T*2)+fl,P=[[900,204],[897,218],[901,232],[895,248],[897,262]];c.save();c.globalCompositeOperation='lighter';for(const q of[[2.6,'150,80,255',.3],[1.5,'200,150,255',.7],[.5,'250,240,255',1]]){c.beginPath();sy6_taper(c,P,4,.6,q[0]);sy6_taper(c,[[901,232],[910,240],[914,252]],1.6,.2,q[0]);c.fillStyle=`rgba(${q[1]},${Math.min(1,q[2]*k)})`;c.fill()}c.restore();
    glow(c,898,226,40+fl*80,'200,140,255',.4+fl*.5)}
  for(const h of hits)if(h.p<1.3){const q=h.p/1.3,r=20+q*240;c.strokeStyle=`rgba(190,150,255,${(1-q)*.25*h.a})`;c.lineWidth=4*(1-q)+1;ell(c,898,228,r,r*.4);c.stroke()}
  /* hills, a wood, the road coming out of the dark toward the mountain */
  put(c,layer('sy6_s2mid',W,H,x=>{const R=rng(9);
      const y1=hills(x,0,W,426,14,wave(51,4),'#141a30','#0c1020');
      const tr=[];for(let i=0;i<120;i++){const X=R()*W,Y=y1(X)+4+R()*16;if(X>560&&X<760)continue;tr.push([X,Y,.5+R()*.4])}for(const cl of[[130,430],[300,436],[1080,432],[1230,428]])for(let i=0;i<16;i++)tr.push([cl[0]+(R()-.5)*130,cl[1]+R()*14,.8+R()*.6]);
      tr.sort((a,b)=>a[1]-b[1]);for(const q of tr)sy6_pine(x,q[0],q[1],q[2],R()<.5?'#0a0f1c':'#0d1322','rgba(110,120,200,.16)');
      x.beginPath();x.moveTo(0,H);x.lineTo(0,470);for(let X=0;X<=W;X+=10)x.lineTo(X,452+Math.sin(X*.008)*6+Math.sin(X*.03)*3);x.lineTo(W,H);x.closePath();x.fillStyle=vg(x,450,H,[[0,'#151b2e'],[.5,'#0f1322'],[1,'#080a12']]);x.fill();
      sy6_road(x,sy6_kit().road([[-40,640,90],[160,600,74],[400,580,70],[640,574,74],[860,560,58],[1000,520,30],[1060,486,14],[1080,462,5]]),'#34344c','#1e1e32','rgba(10,10,24,.4)','rgba(190,195,240,.12)');
      for(let i=0;i<500;i++){const X=R()*W,Y=470+R()*250;x.strokeStyle=R()<.6?'rgba(0,0,10,.4)':'rgba(120,130,200,.14)';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-3-R()*5);x.stroke()}
      /* an old low wall along the road, half fallen */
      for(let i=0;i<26;i++){const X=40+i*20+(R()-.5)*4,Y=520-i*.9+(R()-.5)*2,h=8+R()*8;if(R()<.18)continue;rr(x,X-9,Y-h,18,h,3);x.fillStyle=R()<.5?'#262a40':'#2c3048';x.fill();x.strokeStyle=OUT;x.lineWidth=1.4;x.stroke();x.fillStyle='rgba(160,170,240,.18)';x.fillRect(X-7,Y-h+1,10,2)}
      for(let i=0;i<14;i++){const X=R()*W,Y=470+R()*40;x.fillStyle='#1e2236';ell(x,X,Y,5+R()*9,3+R()*4);x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke()}
      x.globalCompositeOperation='source-atop';x.save();x.translate(sy6_FX,sy6_FY);x.scale(1,.5);x.fillStyle=rad(x,0,0,760,[[0,'rgba(6,6,18,0)'],[.25,'rgba(6,6,18,.05)'],[.6,'rgba(6,6,18,.42)'],[1,'rgba(6,6,18,.7)']]);x.fillRect(-1300,-700,2600,1600);x.restore();x.globalCompositeOperation='source-over'}),0,0);
  /* the firelight pooled on the ground */
  c.fillStyle=rad(c,sy6_FX,sy6_FY+6,360,[[0,`rgba(255,170,90,${.34*fk})`],[.35,`rgba(255,130,60,${.14*fk})`],[1,'rgba(255,120,50,0)']]);ell(c,sy6_FX,sy6_FY+6,420,110);c.fill();
  /* the people, back to front, each lit from the fire */
  const talk=clamp((u-.12)/.06,0,1)*clamp((.78-u)/.06,0,1),gest=ease.out(clamp((u-.3)/.2,0,1))*(1-ease.out(clamp((u-.86)/.12,0,1)));
  const L=(p)=>({x:sy6_FX,y:sy6_FY-30,warm:'255,176,96',wa:.5*fk,dark:'12,9,36',da:.62,ad:.78,r:760});
  const order=sy6_PARTY.slice().sort((a,b)=>a.y-b.y);
  for(const p of order){if(p.k==='wagon'){c.save();c.translate(p.x,p.y);c.fillStyle='rgba(0,0,0,.4)';ell(c,0,3,90,10);c.fill();c.restore();
      sy6_lit(c,p.x,p.y,p.s,false,[-80,-100,200,104],x=>{x.save();x.translate(-40,0);wagon(x,0,T);x.restore();x.save();x.translate(60,0);x.scale(.9,.9);sy6_kit().horse(x,0,T);x.restore()},{x:sy6_FX,y:sy6_FY-30,warm:'255,176,96',wa:.3*fk,dark:'12,9,36',da:.62,ad:.85,r:760});continue}
    c.fillStyle='rgba(0,0,0,.42)';ell(c,p.x,p.y+2,15*p.s,4*p.s);c.fill();
    const b=sy6_BOX[p.k],ph=p.ph||0;
    sy6_lit(c,p.x,p.y,p.s,p.f<0,b,x=>{
      if(p.k==='qm')sy6_qm(x,0,T,{sw:Math.sin(T*1.4)*.08,hold:.3});
      else if(p.k==='elder')sy6_elder(x,T,{talk:talk*Math.abs(Math.sin(T*7.3))*(.4+.6*Math.abs(Math.sin(T*2.1))),gest});
      else if(p.k==='levy'||p.k==='arms')TROOP_ART[p.k](x,0,0,T+ph*1.3);
      else{if(p.ban){x.save();x.translate(10,1);x.rotate(-.06);sy6_banner(x,58,T,ph);x.restore()}NEW_ART[p.k](x,0,0,T+ph*1.7,{},false)}},L(p))}
  /* the Quartermaster's lantern and the torch, glowing */
  {const q=sy6_PARTY[4],sw=Math.sin(T*1.4)*.08,hx=q.x+(14+.6)*q.s,hy=q.y+(-25-3.6)*q.s,lx=hx+Math.sin(-sw)*10.6*q.s*.5,ly=hy+10.6*q.s;glow(c,lx,ly,60,'255,190,100',.6);glow(c,lx,ly,16,'255,240,200',.6)}
  {const q=sy6_PARTY[7],tx=q.x-15*q.s,ty=q.y-33*q.s;glow(c,tx,ty,70*fk,'255,150,60',.6);glow(c,tx,ty,20,'255,230,170',.6)}
  /* the fire: a ring of stones, logs, flames, sparks, smoke */
  {const x0=sy6_FX,y0=sy6_FY;for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI,X=x0+Math.cos(a)*30,Y=y0+6+Math.sin(a)*8;ell(c,X,Y,7,4.6);fs(c,'#3a3448',OUT,1.6);c.fillStyle=`rgba(255,170,90,${.4*fk})`;ell(c,X-1,Y-2,4,1.6);c.fill()}
    for(const q of[[-.35,-22,20],[.32,-20,22],[.05,-24,24]]){c.save();c.translate(x0,y0+4);c.rotate(q[0]);rr(c,q[1],-4,q[2]*2,8,4);fs(c,'#4a3020',OUT,1.6);c.fillStyle='#ff8a3a';ell(c,q[1]+q[2],-1,6,2);c.fill();c.restore()}
    glow(c,x0,y0-30,170*fk,'255,140,50',.45);fire(c,x0-8,y0,1.1,T,1);fire(c,x0+9,y0+1,.95,T,2);fire(c,x0,y0+2,1.35,T,3);
    for(let i=0;i<4;i++){const ph=(T*.5+i/4)%1;c.globalAlpha=(1-ph)*.6*Math.min(1,ph*5);c.drawImage(puff('46,38,56'),x0+ph*70+Math.sin(T+i)*10-30-ph*20,y0-90-ph*170-30-ph*20,60+ph*40,60+ph*40)}c.globalAlpha=1;
    const R=rng(5);for(let i=0;i<34;i++){const sp=.35+R()*.5,ph=(T*sp+R())%1,X=x0+(R()-.5)*30+Math.sin(T*2+i)*ph*24+ph*ph*40,Y=y0-30-ph*(160+R()*140),a=(1-ph);glow(c,X,Y,5,'255,170,80',a*.9);c.fillStyle=`rgba(255,${200+((1-ph)*55)|0},140,${a})`;ell(c,X,Y,1.5,1.5);c.fill()}
    for(const h of hits)if(h.p<1.5){const R2=rng(h.i*9+2);for(let i=0;i<16;i++){const a=-Math.PI/2+(R2()-.5)*1.6,v=120+R2()*200,q=h.p,X=x0+Math.cos(a)*v*q,Y=y0-20+Math.sin(a)*v*q+160*q*q;if(q>1.2)continue;glow(c,X,Y,6,'255,180,90',1-q/1.2);c.fillStyle='#fff0c0';ell(c,X,Y,1.6,1.6);c.fill()}}}
  /* the near dark: grass, a stump at the corners */
  put(c,layer('sy6_s2fg',W,200,x=>{const R=rng(17);for(const m of[[-10,330,1],[950,W+10,-1]]){x.beginPath();x.moveTo(m[0],200);for(let X=m[0];X<=m[1];X+=8){const t=(X-m[0])/(m[1]-m[0]),e=m[2]>0?t:1-t;x.lineTo(X,90+Math.pow(e,1.6)*100+Math.sin(X*.05)*4)}x.lineTo(m[1],200);x.closePath();x.fillStyle=vg(x,80,200,[[0,'#0b0e16'],[1,'#05060a']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke()}
      for(let i=0;i<260;i++){const X=R()*W,Y=110+R()*90;if(X>320&&X<960)continue;x.strokeStyle=R()<.7?'#06080d':'rgba(110,120,190,.24)';x.lineWidth=2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*8,Y-10,X+(R()-.5)*10,Y-16-R()*14);x.stroke()}}),0,560);
  c.restore();
  if(fl>.01){c.fillStyle=`rgba(120,70,220,${fl*.07})`;c.fillRect(0,0,W,H)}}

/* =============== 3: up the mountain, into the dark, to the door =============== */
const sy6_K3=[.55,2.3,4.65,5.9,7.1],sy6_RISE=280;
/* the camera rises: a layer at depth d is drawn sy6_off(d,u) higher than its final place */
function sy6_off(d,u){const e=.5*u+.25-.25*Math.cos(Math.PI*u);return-d*sy6_RISE*(1-e)}
/* a colour turned to carved stone of the same lightness (for REMAP) */
function sy6_stone(col){if(typeof col!=='string')return col;let r=0,g=0,b=0,a=1;if(col[0]==='#'){const h=col.length===4?col.slice(1).split('').map(v=>v+v).join(''):col.slice(1,7);r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16)}
  else{const m=col.match(/[\d.]+/g);if(!m)return col;r=+m[0];g=+m[1];b=+m[2];a=m[3]!==undefined?+m[3]:1}const l=clamp((.3*r+.59*g+.11*b)/255,0,1),k=Math.pow(l,.8);
  return`rgba(${Math.round(36+k*120)},${Math.round(34+k*114)},${Math.round(48+k*124)},${a})`}
/* a stone bridge: walking edge from A to B (stepped when it climbs), front face th deep with arches, parapet at the back; drawn into x */
function sy6_bridge(x,A,B,o){const R=o.R,th=o.th,dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy),n=Math.abs(dy)>len*.08?Math.max(3,Math.round(Math.abs(dx)/(o.step||13))):0,dep=o.dep||10,col=o.col||'#3a3650';
  const edge=[];if(n){for(let i=0;i<n;i++){const x0=A[0]+dx*i/n,y0=A[1]+dy*i/n,x1=A[0]+dx*(i+1)/n,y1=A[1]+dy*(i+1)/n;if(dy<0){edge.push([x0,y0],[x0,y1])}else{edge.push([x0,y0],[x1,y0])}}edge.push([B[0],B[1]])}else edge.push(A,B);
  /* parapet along the back, its stones broken here and there */
  const pp=t=>[A[0]+dx*t+dep*.5,A[1]+dy*t-dep];
  for(let t=0;t<1;t+=14/len){if(o.gap&&t>o.gap[0]&&t<o.gap[1])continue;if(R()<.12)continue;const p=pp(t),h=7+R()*4;x.fillStyle='#2a2740';x.fillRect(p[0],p[1]-h,12,h+2);x.strokeStyle=OUT;x.lineWidth=1.4;x.strokeRect(p[0],p[1]-h,12,h+2);x.fillStyle='rgba(190,170,255,.2)';x.fillRect(p[0]+1,p[1]-h+1,10,2)}
  /* the walking surface, seen a little from above */
  x.beginPath();x.moveTo(edge[0][0],edge[0][1]);for(const p of edge)x.lineTo(p[0],p[1]);x.lineTo(B[0]+dep*.5,B[1]-dep);x.lineTo(A[0]+dep*.5,A[1]-dep);x.closePath();x.fillStyle=o.top||'#403a58';x.fill();x.strokeStyle=OUT;x.lineWidth=1.6;x.stroke();
  if(n){x.strokeStyle='rgba(10,6,20,.55)';x.lineWidth=1.3;x.beginPath();for(let i=1;i<n;i++){const t=i/n,X=A[0]+dx*t,Y=A[1]+dy*t+(dy<0?dy/n:0);x.moveTo(X,Y);x.lineTo(X+dep*.5,Y-dep)}x.stroke()}
  /* the front face with its arches */
  const bot=t=>[A[0]+dx*t,A[1]+dy*t+th];x.beginPath();x.moveTo(edge[0][0],edge[0][1]);for(const p of edge)x.lineTo(p[0],p[1]);x.lineTo(B[0],B[1]+th);
  const na=o.arches||0;if(na){for(let i=na-1;i>=0;i--){const t0=(i+.5)/na,w=.32/na,p0=bot(t0+w),p1=bot(t0-w),cx=(p0[0]+p1[0])/2,cy=(p0[1]+p1[1])/2,rw=Math.abs(p0[0]-p1[0])/2;x.lineTo(p0[0],p0[1]);x.lineTo(p0[0],p0[1]-th*.2);x.ellipse(cx,cy-th*.2,rw,th*.45,0,0,Math.PI,true);x.lineTo(p1[0],p1[1])}}
  x.lineTo(A[0],A[1]+th);x.closePath();x.fillStyle=col;x.fill();x.save();x.clip();
  x.fillStyle=sy6_lin(x,0,A[1]-20,0,A[1]+th+40,[[0,'rgba(190,170,255,.16)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(0,0,10,.45)']]);x.fillRect(Math.min(A[0],B[0])-20,Math.min(A[1],B[1])-30,Math.abs(dx)+40,Math.abs(dy)+th+80);
  x.strokeStyle='rgba(8,4,18,.5)';x.lineWidth=1.1;x.beginPath();for(let r=1;r<4;r++){const f=r/4;x.moveTo(A[0],A[1]+th*f*.9+4);x.lineTo(B[0],B[1]+th*f*.9+4)}for(let t=0;t<1;t+=22/len){const s_=(Math.round(t*len/22)%2)*.5;for(let r=0;r<3;r++){const f=(r+.5)/4,X=A[0]+dx*(t+s_*11/len),Y=A[1]+dy*(t+s_*11/len)+th*f*.9+4;x.moveTo(X,Y-th*.11);x.lineTo(X,Y+th*.11)}}x.stroke();x.restore();
  x.beginPath();x.moveTo(edge[0][0],edge[0][1]);for(const p of edge)x.lineTo(p[0],p[1]);x.lineTo(B[0],B[1]+th);x.lineTo(A[0],A[1]+th);x.closePath();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
  x.strokeStyle='rgba(205,190,255,.32)';x.lineWidth=1.3;x.beginPath();x.moveTo(edge[0][0],edge[0][1]+1.2);for(const p of edge)x.lineTo(p[0],p[1]+1.2);x.stroke();
  /* piers going down into the dark */
  for(const t of o.piers||[]){const p=bot(t),w=o.pw||26;x.fillStyle=sy6_lin(x,0,p[1],0,p[1]+(o.pd||260),[[0,col],[.5,'#1a1828'],[1,'rgba(10,8,16,0)']]);x.fillRect(p[0]-w/2,p[1]-2,w,o.pd||260);x.strokeStyle='rgba(8,4,18,.7)';x.lineWidth=1.6;x.beginPath();x.moveTo(p[0]-w/2,p[1]);x.lineTo(p[0]-w/2,p[1]+(o.pd||260)*.6);x.moveTo(p[0]+w/2,p[1]);x.lineTo(p[0]+w/2,p[1]+(o.pd||260)*.6);x.stroke();
    x.strokeStyle='rgba(190,170,255,.14)';x.lineWidth=1.2;x.beginPath();x.moveTo(p[0]-w/2+2,p[1]);x.lineTo(p[0]-w/2+2,p[1]+(o.pd||260)*.4);x.stroke()}}
function sy6_lin(x,x0,y0,x1,y1,st){const g=x.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g}
/* a broken span hanging over nothing */
function sy6_stub(x,A,len,dir,th,R){const B=[A[0]+dir*len,A[1]-len*.04],brk=[];for(let i=0;i<=6;i++)brk.push([B[0]-dir*(R()*18+(i%2)*8),B[1]+th*i/6]);
  x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);for(const p of brk)x.lineTo(p[0],p[1]);x.lineTo(A[0]+dir*len*.62,A[1]+th);x.ellipse(A[0]+dir*len*.36,A[1]+th,len*.24,th*.55,0,0,Math.PI,dir>0);x.lineTo(A[0],A[1]+th);x.closePath();
  x.fillStyle='#2a2640';x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();x.save();x.clip();x.strokeStyle='rgba(8,4,18,.5)';x.lineWidth=1;x.beginPath();for(let r=1;r<3;r++){x.moveTo(A[0],A[1]+th*r/3);x.lineTo(B[0],B[1]+th*r/3)}for(let t=.1;t<1;t+=.16){x.moveTo(A[0]+dir*len*t,A[1]);x.lineTo(A[0]+dir*len*t,A[1]+th)}x.stroke();x.restore();
  x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.lineTo(B[0]+5,B[1]-8);x.lineTo(A[0]+5,A[1]-8);x.closePath();x.fillStyle='#36304e';x.fill();x.strokeStyle=OUT;x.lineWidth=1.4;x.stroke();
  x.strokeStyle='rgba(205,190,255,.3)';x.lineWidth=1.2;x.beginPath();x.moveTo(A[0],A[1]+1);x.lineTo(B[0],B[1]+1);x.stroke();
  for(let i=0;i<5;i++){const X=B[0]-dir*(6+R()*16),Y=B[1]+th+10+i*18+R()*10;x.fillStyle=`rgba(42,38,64,${1-i*.17})`;rr(x,X-3,Y-2,5+R()*6,4+R()*4,1.5);x.fill()}}
/* an iron lamp stand with a burning cage */
function sy6_lamp(c,x,y,s,T,i){const{fire}=sy6_kit();c.save();c.translate(x,y);c.scale(s,s);
  for(const d of[-1,1]){line(c,0,-8,d*8,0,OUT,3.6);line(c,0,-8,d*8,0,'#3e3a48',1.9)}line(c,0,0,0,-46,OUT,4.2);line(c,0,0,0,-46,'#3e3a48',2.4);line(c,-.7,-6,-.7,-42,'rgba(210,190,255,.28)',.8);
  c.strokeStyle=OUT;c.lineWidth=3.4;c.beginPath();c.moveTo(0,-46);c.quadraticCurveTo(-1,-54,6,-53);c.stroke();c.strokeStyle='#3e3a48';c.lineWidth=1.8;c.stroke();
  poly(c,[-7,-47,7,-47,4.6,-41,-4.6,-41]);fs(c,'#2c2834',OUT,1.4);for(const bx of[-6,-2,2,6])line(c,bx,-47,bx*1.25,-53,OUT,1.3);
  fire(c,0,-46,.3,T,i);c.restore();glow(c,x,y-54*s,40*s,'255,160,70',.55);glow(c,x,y-50*s,10*s,'255,236,190',.5)}
/* a small figure carrying a light, lit violet from the door above and gold from its own lantern */
function sy6_climber(c,p,x,y,s,f,T,dark){const a=T*7+p.ph,R={qm:[-24,-66,50,70],elder:[-28,-82,68,86],levy:[-20,-60,44,64],arms:[-20,-54,42,58],gnaw:[-20,-70,40,74],torch:[-20,-50,48,54],skirm:[-24,-70,54,74]}[p.k];
  const bob=p.k==='elder'?Math.abs(Math.sin(a*.5))*1.2:0;
  sy6_lit(c,x,y-bob*s,s,f<0,R,q=>{if(p.k==='qm')sy6_qm(q,a,T,{sw:Math.sin(a)*.2,hold:1});else if(p.k==='elder'){q.rotate(Math.sin(a*.5)*.03);sy6_elder(q,T,{})}else if(p.k==='levy'||p.k==='arms')TROOP_ART[p.k](q,a,0,T+p.ph);
    else{if(p.ban){q.save();q.translate(10,1);q.rotate(-.1+Math.sin(a)*.04);sy6_banner(q,58,T,p.ph);q.restore()}NEW_ART[p.k](q,a,0,T+p.ph,{},false)}
    if(p.lan){q.save();q.translate(2,-30);line(q,0,0,13,-12,OUT,2.6);line(q,0,0,13,-12,'#6e4c2e',1.4);sy6_lantern(q,13,-12,Math.sin(a)*.25,T,1);q.restore()}},
    {x:640,y:-300,warm:'190,150,255',wa:.45,dark:'8,6,22',da:.8,ad:dark,r:2000});
  /* where its light is */
  let lx=null,ly=null;const fx=v=>x+(f<0?-v:v)*s;
  if(p.k==='qm'){lx=fx(16+Math.sin(a)*.2*10);ly=y+(-37+10.6)*s}else if(p.k==='torch'){lx=fx(15);ly=y-33*s}else if(p.lan){lx=fx(15);ly=y+(-42+10.6)*s}
  if(lx!==null){glow(c,lx,ly,34*s,'255,180,90',.6);glow(c,lx,ly,9*s,'255,240,200',.6)}}
const sy6_NEAR=[{k:'qm',d:0,ph:0},{k:'elder',d:-.075,ph:1},{k:'gnaw',d:-.13,ph:2,ban:1},{k:'levy',d:-.18,ph:3,lan:1},{k:'skirm',d:-.235,ph:4,ban:1},{k:'arms',d:-.29,ph:5}];
const sy6_MID=[{k:'torch',d:0,ph:1},{k:'gnaw',d:-.08,ph:2,ban:1},{k:'levy',d:-.15,ph:3,lan:1},{k:'gnaw',d:-.22,ph:4,lan:1}];
/* the paths the climbers follow, in their layer's coordinates */
const sy6_N1=[[-80,812],[800,700]],sy6_M2=[[730,592],[250,486]],sy6_FS=[[300,478],[470,430]];
function sy6_s3(c,u,T){const{layer,put,lin,vg,rad,puff,fire}=sy6_kit(),s=u*8,hits=sy6_hits(sy6_K3,s),fl=sy6_flash(hits),sk=sy6_shake(hits);
  let jolt=0;for(const h of hits)jolt+=h.a*Math.exp(-h.p*6)*Math.sin(h.p*40);if(REDUCED)jolt=0;
  const oF=sy6_off(.35,u),oM=sy6_off(.65,u),oN=sy6_off(1,u),oG=sy6_off(1.35,u);
  c.save();c.translate(sk*1.2,Math.abs(sk)*.8);
  /* the dark of the mountain's heart */
  put(c,layer('sy6_s3void',W,H,x=>{x.fillStyle=vg(x,0,H,[[0,'#0e0a1a'],[.4,'#0a0814'],[1,'#030206']]);x.fillRect(0,0,W,H)}),0,0);
  /* the far wall, the door, its two stone guardians, the threshold */
  c.save();c.translate(0,oF);
  glow(c,640,250,520,'120,60,230',.22+fl*.25);
  put(c,layer('sy6_s3far',W,900,x=>sy6_far(x)),0,0);
  /* the door's leaves, jolting */
  const jy=-Math.abs(jolt)*3,jx=jolt*1.6,dsx=268/240,dsy=264/252,DL=layer('sy6_s3door',260,280,x=>sy6_leaves(x));c.drawImage(DL.c,506-10*dsx+jx,148+jy,260*dsx,280*dsy);
  /* light through the cracks and the seam */
  {const k=.35+.12*Math.sin(T*2.4)+fl*.85;c.save();c.translate(506-10*dsx+jx,148+jy);c.scale(dsx,dsy);c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
    for(const q of[[3,'130,60,255',.16],[1.8,'170,110,255',.4],[1.05,'215,175,255',.85],[.45,'252,246,255',1]]){sy6_doorCracks(c,q[0]);c.fillStyle=`rgba(${q[1]},${Math.min(1,q[2]*k)})`;c.fill()}
    for(const q of[[12,'130,60,255',.2],[5,'190,130,255',.55],[1.8,'250,240,255',1]]){c.strokeStyle=`rgba(${q[1]},${Math.min(1,q[2]*k)})`;c.lineWidth=q[0];c.beginPath();c.moveTo(130,4);c.lineTo(130,250);c.stroke()}c.restore();
    glow(c,640,280,150+fl*140,'170,100,255',.25+fl*.4);
    /* rays down into the cavern */
    c.save();c.globalCompositeOperation='lighter';const R=rng(3);for(let i=0;i<7;i++){const x0=560+R()*160,y0=200+R()*170,a=Math.PI/2+(R()-.5)*1.3,l=500+R()*400,w=.04+R()*.05,al=(.05+R()*.05)*(1+fl*3)*(.7+.3*Math.sin(T*1.3+i));
      c.fillStyle=lin(c,x0,y0,x0+Math.cos(a)*l,y0+Math.sin(a)*l,[[0,`rgba(170,120,255,${al})`],[1,'rgba(170,120,255,0)']]);c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+Math.cos(a-w)*l,y0+Math.sin(a-w)*l);c.lineTo(x0+Math.cos(a+w)*l,y0+Math.sin(a+w)*l);c.closePath();c.fill()}c.restore()}
  /* the great braziers at the threshold */
  for(const bx of[452,828]){fire(c,bx,404,1.2,T,bx);glow(c,bx,380,110,'255,150,60',.4)}
  /* dust shaken from the lintel with each knock */
  for(const h of hits){const R=rng(h.i*5+1);for(let i=0;i<22;i++){const q=h.p-R()*.2;if(q<0||q>2.2)continue;const X=520+R()*240,Y=140+q*q*120+q*40+R()*20;c.fillStyle=`rgba(150,140,170,${(1-q/2.2)*.8})`;ell(c,X,Y,1.4+R()*1.6,1.4+R()*1.6);c.fill()}
    if(h.p<1){const q=h.p;c.globalAlpha=(1-q)*.45;for(let i=0;i<5;i++){const r=20+q*60;c.drawImage(puff('110,96,140'),530+i*50-r,150-r*.5+q*20,r*2,r*2)}c.globalAlpha=1}
    if(h.p<1.1){const q=h.p/1.1,r=60+q*420;c.strokeStyle=`rgba(190,150,255,${(1-q)*.3*h.a})`;c.lineWidth=5*(1-q)+1;ell(c,640,280,r,r*.5);c.stroke()}}
  c.fillStyle=lin(c,0,430,0,900,[[0,'rgba(12,8,26,0)'],[.3,'rgba(12,8,26,.35)'],[1,'rgba(8,6,16,.7)']]);c.fillRect(0,430,W,470);
  /* the far climbers nearing the threshold */
  for(let i=0;i<3;i++){const t=clamp(.25+u*.6-i*.18,0,1),A=sy6_FS[0],B=sy6_FS[1],x=lerp(A[0],B[0],t),y=lerp(A[1],B[1],t);if(t<=0)continue;sy6_climber(c,[{k:'gnaw',ph:7,ban:1},{k:'arms',ph:8,lan:1},{k:'gnaw',ph:9,lan:1}][i],x,y,.62,1,T,.55)}
  c.restore();
  /* mist far down in the chasm */
  for(let i=0;i<7;i++){const x=((i*260+T*14)%(W+560))-280,y=640+(i%3)*40+oF*.5;c.globalAlpha=.3;c.drawImage(puff('60,40,110'),x-260,y-40,520,80)}c.globalAlpha=1;
  /* the middle bridges and their lamps */
  c.save();c.translate(0,oM);
  put(c,layer('sy6_s3mid',W,1000,x=>sy6_midL(x)),0,0);
  for(const q of[[700,586,3],[540,552,4],[330,508,5]])sy6_lamp(c,q[0],q[1],1,T,q[2]);
  {const A=sy6_M2[0],B=sy6_M2[1];sy6_MID.forEach(p=>{const t=clamp(.08+u*.62+p.d,0,1),x=lerp(A[0],B[0],t),y=lerp(A[1],B[1],t);sy6_climber(c,p,x,y+1,.95,-1,T,.45)})}
  c.restore();
  for(let i=0;i<6;i++){const x=((i*300-T*10)%(W+600)+W+600)%(W+600)-300,y=760+(i%2)*50+oM;c.globalAlpha=.28;c.drawImage(puff('40,26,80'),x-280,y-50,560,100)}c.globalAlpha=1;
  /* the near bridge, the company on it */
  c.save();c.translate(0,oN);
  put(c,layer('sy6_s3near',W,560,x=>{x.translate(0,-600);sy6_nearL(x)}),0,600);
  for(const q of[[.2,6],[.6,7],[.93,8]]){const A=sy6_N1[0],B=sy6_N1[1];sy6_lamp(c,lerp(A[0],B[0],q[0])+30,lerp(A[1],B[1],q[0])-16,1.5,T,q[1])}
  {const A=sy6_N1[0],B=sy6_N1[1];sy6_NEAR.forEach(p=>{const t=clamp(.45+u*.35+p.d,0,1),x=lerp(A[0],B[0],t),y=lerp(A[1],B[1],t);sy6_climber(c,p,x,y+2,1.55,1,T,.42)})}
  c.restore();
  /* the chasm's dark swallowing the bottom of the frame */
  c.fillStyle=lin(c,0,500,0,H,[[0,'rgba(4,2,8,0)'],[.45,'rgba(4,2,8,.5)'],[1,'rgba(4,2,8,.88)']]);c.fillRect(-20,500,W+40,H-480);
  /* motes of violet light drifting up out of the chasm */
  for(let i=0;i<26;i++){const ph=(T*.05+i*.0385)%1,x=80+(i*173)%1120+Math.sin(T*.6+i)*30,y=780-ph*900;glow(c,x,y,7+(i%3)*3,'170,120,255',.35*(1-ph)*Math.min(1,ph*4))}
  /* the near rock at the edges */
  c.save();c.translate(0,oG);put(c,layer('sy6_s3fgL',240,1240,x=>sy6_fgL(x,-1)),-20,0);put(c,layer('sy6_s3fgR',240,1240,x=>{x.translate(-(W-220),0);sy6_fgL(x,1)}),W-220,0);put(c,layer('sy6_s3fgT',W,240,x=>sy6_fgL(x,0)),0,0);c.restore();
  c.restore();
  if(fl>.01){c.fillStyle=`rgba(130,80,230,${fl*.1})`;c.fillRect(0,0,W,H)}}
/* the door's leaves (into a 260 x 280 layer; the opening is 240 x 252 at its 10,0) */
const sy6_DC=[[[130,96],[112,104],[100,92],[84,98],[70,84],[52,90],[40,78]],[[130,140],[146,150],[160,146],[172,162],[190,164],[204,182],[222,184]],[[84,98],[80,122],[88,146],[82,170]],[[172,162],[176,190],[168,214]],[[130,44],[118,30],[120,12]],[[52,90],[46,112]]];
function sy6_doorCracks(c,k){c.beginPath();sy6_DC.forEach((P,i)=>sy6_taper(c,P,i<2?4.2:2.6,.3,k))}
function sy6_leaves(x){const R=rng(29);for(const sd of[-1,1]){const x0=sd<0?10:130,w=120;x.fillStyle=sy6_lin(x,x0,0,x0+w,0,sd<0?[[0,'#2c2a3e'],[1,'#44425c']]:[[0,'#44425c'],[1,'#2c2a3e']]);x.fillRect(x0,0,w,252);x.strokeStyle=OUT;x.lineWidth=3;x.strokeRect(x0,0,w,252);
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.6;for(let i=1;i<7;i++){x.beginPath();x.moveTo(x0,i*36);x.lineTo(x0+w,i*36+(R()-.5)*4);x.stroke()}
    for(const yy of[26,226]){x.fillStyle='#1e1c28';x.fillRect(x0,yy-9,w,18);x.strokeStyle=OUT;x.lineWidth=1.8;x.strokeRect(x0,yy-9,w,18);for(let i=0;i<6;i++){x.fillStyle='#7a7690';ell(x,x0+10+i*(w-20)/5,yy,3,3);x.fill()}}
    /* a carved warlord's face on each leaf */
    x.save();x.translate(x0+w/2,118);x.strokeStyle='rgba(10,6,20,.55)';x.lineWidth=2.4;x.beginPath();x.moveTo(-34,-30);x.quadraticCurveTo(0,-52,34,-30);x.lineTo(30,10);x.quadraticCurveTo(0,40,-30,10);x.closePath();x.stroke();
    x.beginPath();x.moveTo(-22,-12);x.lineTo(-8,-8);x.moveTo(22,-12);x.lineTo(8,-8);x.moveTo(-14,14);x.lineTo(-10,2);x.moveTo(14,14);x.lineTo(10,2);x.moveTo(-14,16);x.quadraticCurveTo(0,22,14,16);x.stroke();
    x.strokeStyle='rgba(200,190,255,.14)';x.lineWidth=1.4;x.beginPath();x.moveTo(-33,-31);x.quadraticCurveTo(0,-53,33,-31);x.stroke();x.restore();
    rr(x,x0+12,172,w-24,40,4);x.strokeStyle='rgba(10,6,20,.5)';x.lineWidth=2;x.stroke();sy6_runes(x,x0+14,174,w-28,36,R)}
  /* the seal across the seam */
  x.strokeStyle=OUT;x.lineWidth=5;ell(x,130,118,30,30);x.stroke();x.strokeStyle='#5a5670';x.lineWidth=3;x.stroke();x.fillStyle='#2a2838';ell(x,130,118,22,22);x.fill();
  x.strokeStyle='rgba(10,6,20,.6)';x.lineWidth=2;for(let i=0;i<8;i++){const a=i/8*TAU;x.beginPath();x.moveTo(130+Math.cos(a)*10,118+Math.sin(a)*10);x.lineTo(130+Math.cos(a)*20,118+Math.sin(a)*20);x.stroke()}
  /* the cracks, dark */
  sy6_doorCracks(x,1.5);x.fillStyle='rgba(20,14,34,.6)';x.fill();sy6_doorCracks(x,1);x.fillStyle='#07040e';x.fill();x.strokeStyle='#07040e';x.lineWidth=3;x.beginPath();x.moveTo(130,0);x.lineTo(130,252);x.stroke()}
function sy6_runes(x,X,Y,w,h,R){x.strokeStyle='rgba(10,6,20,.55)';x.lineWidth=1.8;x.lineCap='round';for(let j=0;j<Math.floor(w/16);j++){const rx=X+8+j*16,ry=Y+h/2,k=(R()*5)|0;x.beginPath();
  if(k===0){x.moveTo(rx,ry-8);x.lineTo(rx,ry+8);x.moveTo(rx,ry-3);x.lineTo(rx+6,ry-8)}else if(k===1){x.moveTo(rx-5,ry+8);x.lineTo(rx,ry-8);x.lineTo(rx+5,ry+8)}else if(k===2){x.arc(rx,ry,6,0,TAU)}else if(k===3){x.moveTo(rx-5,ry-8);x.lineTo(rx+5,ry);x.lineTo(rx-5,ry+8)}else{x.moveTo(rx,ry-8);x.lineTo(rx,ry+8);x.moveTo(rx-5,ry-3);x.lineTo(rx+5,ry+3)}x.stroke()}}
/* the far layer: cavern wall, the arch and its guardians, the threshold, a stair down */
function sy6_far(x){const R=rng(52);
  x.fillStyle=sy6_vg(x,0,900,[[0,'#1a1628'],[.45,'#141120'],[1,'#07060c']]);x.fillRect(0,0,W,900);
  /* columns and ledges of the cavern wall */
  for(let i=0;i<26;i++){const X=R()*W,w=40+R()*120,y0=R()*500;if(Math.abs(X-640)<300&&y0<460)continue;x.fillStyle=R()<.5?'rgba(40,34,62,.5)':'rgba(10,8,20,.5)';x.beginPath();x.moveTo(X,y0);x.lineTo(X+w*.2,y0-60-R()*80);x.lineTo(X+w*.7,y0-40-R()*90);x.lineTo(X+w,y0+20);x.lineTo(X+w*.9,900);x.lineTo(X+w*.1,900);x.closePath();x.fill()}
  for(let i=0;i<200;i++){const X=R()*W,Y=R()*800;if(Math.abs(X-640)<230&&Y<440)continue;const w=10+R()*34;x.strokeStyle='rgba(0,0,8,.42)';x.lineWidth=1.6;x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X,Y-4-R()*4,X+w,Y+2);x.stroke();
    x.strokeStyle=`rgba(170,140,255,${.05+.12*clamp(1-Math.abs(X-640)/600,0,1)})`;x.lineWidth=1.1;x.beginPath();x.moveTo(X-w,Y-2);x.quadraticCurveTo(X,Y-7-R()*3,X+w*.6,Y-2);x.stroke()}
  for(let i=0;i<14;i++){const X=R()<.5?R()*300:980+R()*300,l=40+R()*110,w=6+R()*12;x.fillStyle='rgba(8,6,14,.6)';x.beginPath();x.moveTo(X-w,0);x.quadraticCurveTo(X-w*.3,l*.6,X,l);x.quadraticCurveTo(X+w*.3,l*.6,X+w,0);x.closePath();x.fill()}
  for(let i=0;i<40;i++){const X=R()*W,Y=R()*700;if(Math.abs(X-640)<260&&Y<450)continue;x.fillStyle=`rgba(190,160,255,${.15+R()*.25})`;ell(x,X,Y,.9,.9);x.fill()}
  /* the cliff face round the door, lit violet */
  x.fillStyle=sy6_rad(x,640,260,420,[[0,'rgba(120,70,220,.28)'],[1,'rgba(120,70,220,0)']]);x.fillRect(200,0,880,700);
  /* the arch: jambs, voussoirs, a carved tympanum */
  rr(x,470,120,340,310,6);x.fillStyle='#2c283e';x.fill();
  x.beginPath();x.arc(640,148,150,Math.PI,0);x.lineTo(790,430);x.lineTo(490,430);x.lineTo(490,148);x.closePath();x.fillStyle='#34304a';x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
  for(let i=0;i<13;i++){const a=Math.PI+i/12*Math.PI,cx=640+Math.cos(a)*150,cy=148+Math.sin(a)*150;x.save();x.translate(cx,cy);x.rotate(a+Math.PI/2);rr(x,-14,-18,28,36,3);fs(x,i===6?'#4a4664':'#3c3854',OUT,2.4);if(i===6){x.fillStyle='#8a70d0';ell(x,0,0,5,7);x.fill()}x.restore()}
  for(const jx of[490,790])for(let j=0;j<8;j++){rr(x,jx-16,152+j*35,32,33,3);fs(x,'#3a3652',OUT,2.2);x.fillStyle='rgba(200,180,255,.12)';x.fillRect(jx-14,154+j*35,10,3)}
  x.beginPath();x.arc(640,148,124,Math.PI,0);x.closePath();x.fillStyle='#262236';x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
  /* the tympanum: the warlord's sigil, an eye in a ring of horns */
  x.save();x.translate(640,110);x.strokeStyle='rgba(8,4,18,.7)';x.lineWidth=3;x.beginPath();x.moveTo(-60,20);x.quadraticCurveTo(-74,-30,-30,-50);x.moveTo(60,20);x.quadraticCurveTo(74,-30,30,-50);x.stroke();
  x.beginPath();x.ellipse(0,0,34,20,0,0,TAU);x.stroke();x.fillStyle='#1a1626';ell(x,0,0,12,12);x.fill();x.restore();
  /* the doorway's dark */
  x.fillStyle='#07050c';x.fillRect(506,148,268,264);
  /* the threshold: three wide steps */
  for(let i=0;i<3;i++){rr(x,430-i*26,412+i*14,420+i*52,16,3);fs(x,i%2?'#3a3652':'#423e5c',OUT,2.2);x.fillStyle='rgba(200,170,255,.22)';x.fillRect(434-i*26,413+i*14,412+i*52,3)}
  /* braziers' stands */
  for(const bx of[452,828]){poly(x,[bx-18,380,bx+18,380,bx+10,396,bx-10,396]);fs(x,'#2a2632',OUT,2);rr(x,bx-4,396,8,16,2);fs(x,'#2a2632',OUT,1.6)}
  /* the two guardians, warlords cut from the rock, lit by the door */
  for(const g of[[356,420,1],[924,420,-1]]){x.fillStyle='rgba(0,0,0,.4)';ell(x,g[0],g[1]+2,70,12);x.fill();rr(x,g[0]-64,g[1]-6,128,22,4);fs(x,'#34304a',OUT,2.4);
    sy6_lit(x,g[0],g[1]-6,2.8,g[2]<0,[-64,-104,134,110],q=>{const r0=REMAP;REMAP=sy6_stone;try{NEW_ART.boss(q,0,0,1.3,{},false)}finally{REMAP=r0}},{x:640,y:280,warm:'190,140,255',wa:.55,dark:'6,4,16',da:.7,ad:.25,r:600})}
  /* a stair falling away to the left from the threshold */
  sy6_bridge(x,[300,478],[452,440],{R,th:26,dep:8,step:10,arches:1,piers:[.1],pw:20,pd:300,col:'#2a2640',top:'#36304e'});
  sy6_stub(x,[860,470],120,1,22,R);
  /* fallen blocks in the dark below */
  for(let i=0;i<10;i++){const X=R()*W,Y=560+R()*200;x.fillStyle='rgba(30,26,44,.6)';rr(x,X,Y,10+R()*20,6+R()*10,2);x.fill()}}
function sy6_vg(x,y0,y1,st){return sy6_lin(x,0,y0,0,y1,st)}
function sy6_rad(x,cx,cy,r,st){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);for(const s of st)g.addColorStop(s[0],s[1]);return g}
/* the middle layer: a pillar out of the chasm, two climbing spans, a broken one */
function sy6_midL(x){const R=rng(63);
  /* walls on both sides */
  for(const sd of[-1,1]){x.beginPath();const x0=sd<0?0:W;x.moveTo(x0,0);for(let y=0;y<=1000;y+=40)x.lineTo(x0-sd*(120+Math.sin(y*.013+sd)*40+R()*24+(y>440&&y<520&&sd<0?110:0)),y);x.lineTo(x0,1000);x.closePath();
    x.fillStyle=sy6_vg(x,0,1000,[[0,'#1e1a2e'],[.6,'#151222'],[1,'#07060c']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
    for(let i=0;i<40;i++){const Y=R()*1000,X=x0-sd*(10+R()*130);x.strokeStyle=R()<.6?'rgba(0,0,8,.45)':'rgba(170,150,255,.1)';x.lineWidth=1.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+sd*(R()*20),Y+12+R()*20);x.stroke()}}
  /* the left ledge where the upper span lands */
  x.beginPath();x.moveTo(0,480);x.lineTo(270,482);x.lineTo(262,500);x.lineTo(230,520);x.lineTo(214,560);x.lineTo(170,600);x.lineTo(120,700);x.lineTo(0,760);x.closePath();x.fillStyle=sy6_vg(x,480,760,[[0,'#262238'],[.4,'#161322'],[1,'#0a0810']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.2;x.stroke();
  x.save();x.clip();for(let i=0;i<22;i++){const X=R()*260,Y=490+R()*260,w=8+R()*24;x.strokeStyle='rgba(4,2,10,.55)';x.lineWidth=1.6;x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X,Y-4,X+w,Y+2);x.stroke();x.strokeStyle='rgba(190,170,255,.1)';x.lineWidth=1;x.beginPath();x.moveTo(X-w,Y-2);x.quadraticCurveTo(X,Y-6,X+w*.6,Y-2);x.stroke()}x.restore();
  x.strokeStyle='rgba(205,190,255,.3)';x.lineWidth=1.3;x.beginPath();x.moveTo(0,481);x.lineTo(270,483);x.stroke();
  /* the pillar */
  x.fillStyle=sy6_vg(x,580,1000,[[0,'#302c46'],[.45,'#1a1828'],[1,'rgba(10,8,16,0)']]);x.beginPath();x.moveTo(680,600);x.lineTo(790,588);x.lineTo(808,1000);x.lineTo(664,1000);x.closePath();x.fill();x.strokeStyle='rgba(8,4,18,.8)';x.lineWidth=2;x.stroke();
  for(let i=0;i<12;i++){const y=606+i*30;x.strokeStyle='rgba(8,4,18,.5)';x.lineWidth=1.2;x.beginPath();x.moveTo(680-i*.4,y);x.lineTo(792+i*.4,y-2);x.stroke();for(let k=0;k<3;k++){const X=692+k*34+(i%2)*16;x.beginPath();x.moveTo(X,y);x.lineTo(X,y+30);x.stroke()}}
  x.strokeStyle='rgba(190,170,255,.16)';x.lineWidth=1.6;x.beginPath();x.moveTo(683,604);x.lineTo(672,860);x.stroke();
  /* a span that fell, its stub */
  sy6_stub(x,[1100,420],170,-1,28,R);
  /* the lower span, climbing right to the pillar; the upper one, climbing left to the ledge */
  sy6_bridge(x,[730,592],[250,486],{R,th:40,dep:12,step:14,arches:2,piers:[.5],pw:26,pd:420,col:'#2c2842',top:'#383250',gap:[.3,.42]})}
/* the near layer: the great stair-bridge the company climbs */
function sy6_nearL(x){const R=rng(74);x.translate(0,-90);
  sy6_bridge(x,[-80,902],[800,790],{R,th:70,dep:18,step:18,arches:3,piers:[.1,.45,.8],pw:44,pd:300,col:'#322e48',top:'#423c5c'});
  /* the landing it climbs to, on a dark crag, with steps cut up its face */
  x.beginPath();x.moveTo(790,790);x.lineTo(930,786);x.lineTo(962,820);x.lineTo(944,930);x.lineTo(900,1040);x.lineTo(850,1160);x.lineTo(806,1040);x.lineTo(776,900);x.closePath();x.fillStyle=sy6_vg(x,780,1160,[[0,'#211d32'],[.3,'#141120'],[1,'rgba(8,6,14,.2)']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke();
  x.save();x.clip();for(let i=0;i<18;i++){const X=780+R()*180,Y=810+R()*300,w=8+R()*22;x.strokeStyle='rgba(4,2,10,.55)';x.lineWidth=1.6;x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X,Y-4,X+w,Y+2);x.stroke()}
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.moveTo(880,786);x.lineTo(962,820);x.lineTo(944,930);x.lineTo(900,1040);x.closePath();x.fill();x.restore();
  x.strokeStyle='rgba(170,130,255,.3)';x.lineWidth=1.6;x.beginPath();x.moveTo(778,900);x.lineTo(790,792);x.lineTo(930,787);x.stroke();
  /* rubble on the steps */
  for(let i=0;i<9;i++){const t=R(),X=lerp(-80,800,t),Y=lerp(902,790,t)-16-R()*6;x.fillStyle='#2e2a42';ell(x,X,Y,3+R()*4,2+R()*2.4);x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke()}}
/* the foreground: black rock at both edges, stalactites above */
function sy6_fgL(x,side){const R=rng(85+side);
  if(side){const sd=side,x0=sd<0?0:W+20;x.beginPath();x.moveTo(x0,0);const wf=y=>20+(sd<0?70:90)+Math.sin(y*.009+sd*2)*50+Math.sin(y*.031)*16;for(let y=0;y<=1240;y+=30)x.lineTo(x0-sd*(wf(y)+R()*10),y);x.lineTo(x0,1240);x.closePath();x.fillStyle='#06050a';x.fill();x.strokeStyle=OUT;x.lineWidth=3;x.stroke();
    x.save();x.clip();x.strokeStyle='rgba(150,110,255,.22)';x.lineWidth=3;x.beginPath();for(let y=0;y<=1240;y+=30)y?x.lineTo(x0-sd*(wf(y)-3),y):x.moveTo(x0-sd*(wf(y)-3),y);x.stroke();x.restore();return}
  for(let i=0;i<9;i++){const X=60+R()*1160,l=60+R()*160,w=14+R()*22;if(X>380&&X<900&&l>100)continue;x.beginPath();x.moveTo(X-w,-10);x.quadraticCurveTo(X-w*.3,l*.5,X,l);x.quadraticCurveTo(X+w*.3,l*.5,X+w,-10);x.closePath();x.fillStyle='#08060e';x.fill();x.strokeStyle='rgba(150,110,255,.18)';x.lineWidth=1.6;x.stroke()}}

/* ---------- graphics pass entries (0496-gfx.js, as STORY_ART.fx): night grade, lights, god rays, sparks at the knocks ---------- */
const sy6_VIO=[.72,.45,1];
const sy6_fl=(K,u)=>sy6_flash(sy6_hits(K,u*8));
const sy6_knockSparks=(K,f)=>{const done=new Set();return(S,u)=>{if(u<.02)done.clear();K.forEach((k,i)=>{if(!done.has(i)&&u*8>=k&&u*8<k+.3){done.add(i);f(S,i,u)}})}};
const sy6_amb=()=>Object.assign({},GFX.AMB.motes,{a:[.7,.55,1],b:[.85,.78,1],al:.35,n:.45});
const sy6_GFX=[
  {look:u=>GFX.look('ash',{lift:[.01,.008,.03],gain:[.96,.94,1.08],sat:.95,con:.28,vig:.45,fog:[.22,.2,.36],fa:.07,sh:[.75,.55,1],sa:0,thr:.62,glint:[.8,.7,1],dark:.5+.0*u}),
    cam:u=>{const z=1+.07*ease.out(u);return{x:840*(z-1)/z,y:330*(z-1)/z,z}},
    ray:u=>({x:845,y:215,a:.08+.25*sy6_fl(sy6_K1,u),c:sy6_VIO,r:900}),
    lights:(li,u,t)=>{const f=sy6_fl(sy6_K1,u);li(845,215,240+200*f,sy6_VIO,.35+.6*f,0);li(682,512,150,GFX.WARM,.6,.3);li(196,480,70,GFX.WARM,.35,.2)},
    get amb(){return sy6_amb()},shake:u=>REDUCED?0:sy6_fl(sy6_K1,u)*.25,
    sparks:sy6_knockSparks(sy6_K1,(S,i)=>{for(let j=0;j<50*S.m;j++){const a=S.R(Math.PI*1.1,Math.PI*1.9),v=S.R(60,220);S.spark(845+S.R(-10,10),S.R(170,260),Math.cos(a)*v,Math.sin(a)*v,S.R(.5,1.2),S.R(1.6,3.2),160,sy6_VIO,1.2)}})},
  {look:u=>GFX.look('ash',{lift:[.01,.006,.025],gain:[1.02,.95,1],sat:1,con:.28,vig:.45,fog:[.2,.18,.32],fa:.05,sh:[1,.6,.35],sa:0,thr:.6,glint:[1,.8,.6],dark:.45}),
    cam:u=>{const z=1+.06*ease.out(u);return{x:640*(z-1)/z,y:470*(z-1)/z,z}},
    ray:u=>({x:898,y:226,a:.06+.2*sy6_fl(sy6_K2,u),c:sy6_VIO,r:900}),
    lights:(li,u,t)=>{const f=sy6_fl(sy6_K2,u);li(640,540,330,GFX.FIRE,.75,.5);li(540,527,90,GFX.WARM,.5,.3);li(922,494,110,GFX.FIRE,.5,.4);li(898,226,200,sy6_VIO,.3+.6*f,0)},
    amb:null,shake:u=>REDUCED?0:sy6_fl(sy6_K2,u)*.12,
    sparks:(S,u,t)=>{S.embers(640,546,22,8,14*S.m,S.dt,GFX.FIRE,160);S.embers(922,490,4,3,4*S.m,S.dt,GFX.FIRE,90)}},
  {look:u=>GFX.look('ash',{fog:[.24,.2,.34],glint:[.8,.7,1],gain:[.98,.96,1.06],sat:.95,con:.3,vig:.5,fa:.1,sh:[.75,.55,1],sa:0,thr:.6,dark:.5}),
    ray:u=>({x:640,y:280+sy6_off(.35,u),a:.12+.25*sy6_fl(sy6_K3,u),c:sy6_VIO,r:1000}),
    lights:(li,u,t)=>{const f=sy6_fl(sy6_K3,u),oF=sy6_off(.35,u),oM=sy6_off(.65,u),oN=sy6_off(1,u);li(640,280+oF,320+200*f,sy6_VIO,.45+.5*f,0);
      for(const bx of[452,828])li(bx,390+oF,150,GFX.FIRE,.6,.4);for(const q of[[700,586],[540,552],[330,508]])li(q[0],q[1]-50+oM,90,GFX.FIRE,.45,.4);
      for(const q of[.2,.6,.93]){const A=sy6_N1[0],B=sy6_N1[1];li(lerp(A[0],B[0],q)+30,lerp(A[1],B[1],q)-16-75+oN,130,GFX.FIRE,.5,.4)}},
    get amb(){return sy6_amb()},shake:u=>REDUCED?0:sy6_fl(sy6_K3,u)*.2,
    sparks:sy6_knockSparks(sy6_K3,(S,i,u)=>{const oF=sy6_off(.35,u);for(let j=0;j<70*S.m;j++)S.spark(S.R(520,760),148+oF+S.R(-4,8),S.R(-20,20),S.R(0,40),S.R(.8,1.6),S.R(1.4,2.6),-180,[.6,.56,.7],.3);
      for(let j=0;j<40*S.m;j++){const a=S.R(0,TAU),v=S.R(80,260);S.spark(640+S.R(-4,4),S.R(170,400)+oF,Math.cos(a)*v,Math.sin(a)*v*.5,S.R(.4,1),S.R(1.6,3),120,sy6_VIO,1.6)}})}];
const SIDE_STORY_KNOCK={scenes:[sy6_s1,sy6_s2,sy6_s3],fx:sy6_GFX};

/* ================= side story II, "The Salt Road": the opening story =================
   SIDE_STORY_SALT = {scenes, fx}: three scenes (c,u,T) on the 1280 x 720 story stage, ~8.5 s each (u 0..1 through the scene, T seconds since
   the story began): the sunset salt coast, black sails and the serpent in the storm, the night landing under the lighthouse. fx[i] as STORY_ART.fx.
   Uses STORY_ART.kit (read when a scene is drawn): still parts go into cached layers sy7a_* / sy7b_* / sy7c_*, moving things are drawn each frame.
   Raiders are ENEMY_ART goblins; towers are always the living drawTower. Top-level names start with sy7_. */
const sy7_lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g};
const sy7_vg=(c,y0,y1,st)=>sy7_lin(c,0,y0,0,y1,st);
const sy7_rad=(c,x,y,r,st,r0)=>{const g=c.createRadialGradient(x,y,r0||0,x,y,r);for(const s of st)g.addColorStop(s[0],s[1]);return g};
function sy7_mix(a,b,t){const p=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],x=p(a),y=p(b);return'#'+x.map((v,i)=>(256+Math.round(v+(y[i]-v)*t)).toString(16).slice(1)).join('')}
const sy7_sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function sy7_living(f){const d0=DEAD;DEAD=false;try{f()}finally{DEAD=d0}}
/* a smooth curve through points (quadratics through the midpoints); move starts a new path piece */
function sy7_curve(c,p,move){move?c.moveTo(p[0][0],p[0][1]):c.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const e=p[p.length-1];c.lineTo(e[0],e[1])}
/* a closed smooth blob through [x,y,...] */
function sy7_blob(c,q){const n=q.length/2,P=i=>[q[(i%n)*2],q[(i%n)*2+1]];c.beginPath();let a=P(0),b=P(1);c.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=1;i<=n;i++){a=P(i);b=P(i+1);c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.closePath()}
/* draws f(g) (local units, box [x,y,w,h]) through a scratch canvas so col can haze it at alpha a; at (x,y), scale s, mirrored when fl<0, turned by rot */
const sy7_scr={};
function sy7_hazed(c,slot,x,y,s,fl,rot,box,col,a,f){const m=c.getTransform(),k=Math.hypot(m.a,m.b)*s,w=Math.ceil(box[2]*k)+2,h=Math.ceil(box[3]*k)+2;if(w<3||h<3)return;
  let cv=sy7_scr[slot];if(!cv)cv=sy7_scr[slot]=document.createElement('canvas');if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
  const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,-box[0]*k,-box[1]*k);g.lineJoin='round';g.lineCap='round';f(g);
  if(a>0){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s*(fl<0?-1:1),s);c.drawImage(cv,0,0,w,h,box[0],box[1],w/k,h/k);c.restore()}

/* ---------- the things the three scenes share ---------- */
/* the red-and-white lighthouse: origin the middle of its foot, 76 x 236 at s=1, the lamp at (0,-177).
   o.lit 0..1 lamp, o.lx the lit side (-1 left, 1 right), o.warm a sunset glow on that side, o.night lit windows */
function sy7_light(c,x,y,s,o){o=o||{};const lx=o.lx||-1,lit=o.lit||0;c.save();c.translate(x,y);c.scale(s,s);
  rr(c,-38,-18,76,20,5);fs(c,'#8e8a98',OUT,2.4);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(-35,-16,70,3);
  c.strokeStyle='rgba(40,30,50,.35)';c.lineWidth=1.3;c.beginPath();c.moveTo(-36,-8);c.lineTo(36,-8);for(const q of[[-22,-18,-8],[4,-18,-8],[26,-18,-8],[-10,-8,1],[16,-8,1]]){c.moveTo(q[0],q[1]);c.lineTo(q[0],q[2])}c.stroke();
  const body=()=>{c.beginPath();c.moveTo(-28,-16);c.lineTo(-18,-150);c.lineTo(18,-150);c.lineTo(28,-16);c.closePath()};
  body();c.fillStyle='#f7f2e9';c.fill();c.save();body();c.clip();
  for(let i=0;i<5;i+=2){const y0=-16-i*26.8,y1=y0-26.8;c.beginPath();c.moveTo(-40,y0);c.quadraticCurveTo(0,y0+5,40,y0);c.lineTo(40,y1);c.quadraticCurveTo(0,y1+5,-40,y1);c.closePath();c.fillStyle='#d23f31';c.fill();
    c.strokeStyle='rgba(255,190,170,.35)';c.lineWidth=1.4;c.beginPath();c.moveTo(-40,y1+1.6);c.quadraticCurveTo(0,y1+6.6,40,y1+1.6);c.stroke()}
  c.strokeStyle='rgba(60,30,40,.13)';c.lineWidth=1;for(let yy=-25;yy>-150;yy-=9){c.beginPath();c.moveTo(-30,yy);c.quadraticCurveTo(0,yy+4,30,yy);c.stroke()}
  c.fillStyle=sy7_lin(c,-28,0,28,0,lx<0?[[0,'rgba(255,255,255,.3)'],[.3,'rgba(255,255,255,0)'],[.58,'rgba(40,20,50,0)'],[1,'rgba(40,20,50,.45)']]:[[0,'rgba(40,20,50,.45)'],[.42,'rgba(40,20,50,0)'],[.7,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.3)']]);c.fillRect(-30,-152,60,140);
  if(o.warm){c.fillStyle=sy7_lin(c,-28,0,28,0,lx<0?[[0,`rgba(255,150,70,${o.warm})`],[.5,'rgba(255,150,70,0)']]:[[.5,'rgba(255,150,70,0)'],[1,`rgba(255,150,70,${o.warm})`]]);c.fillRect(-30,-152,60,140)}
  c.restore();body();c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();
  rr(c,-9,-46,18,30,8);fs(c,'#6a4630',OUT,2);line(c,0,-43,0,-17,'#3a2418',1.4);c.fillStyle='#e0b84a';ell(c,4.5,-30,1.5,1.5);c.fill();
  for(const wy of[-82,-124]){rr(c,-5.5,wy-8,11,15,5.5);fs(c,o.night?'#ffd47a':'#3c4762',OUT,1.8);if(!o.night){c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-3,wy-5,2,6)}}
  for(const bx of[-14,0,14]){poly(c,[bx-5,-150,bx+5,-150,bx,-141]);fs(c,'#4c4858',OUT,1.4)}
  rr(c,-15,-195,30,36,3);fs(c,lit>0?'#ffe7a0':'#34405c',OUT,2.2);
  if(lit>0){c.fillStyle=sy7_rad(c,0,-177,20,[[0,`rgba(255,255,255,${lit})`],[.5,`rgba(255,240,180,${lit*.8})`],[1,'rgba(255,220,120,0)']]);c.fillRect(-14,-194,28,34)}
  else{c.fillStyle='rgba(255,255,255,.25)';poly(c,[-12,-160,-6,-192,-2,-192,-8,-160]);c.fill()}
  c.strokeStyle=OUT;c.lineWidth=2;c.beginPath();for(const bx of[-5,5]){c.moveTo(bx,-195);c.lineTo(bx,-160)}c.stroke();
  rr(c,-31,-161,62,10,3);fs(c,'#4c4858',OUT,2.2);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-29,-159,58,2.5);
  c.strokeStyle=OUT;c.lineWidth=3.2;c.beginPath();c.moveTo(-30,-173);c.lineTo(30,-173);for(let i=-30;i<=30.1;i+=7.5){c.moveTo(i,-173);c.lineTo(i,-161)}c.stroke();c.strokeStyle='#77738a';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.moveTo(-20,-193);c.quadraticCurveTo(-18,-211,0,-217);c.quadraticCurveTo(18,-211,20,-193);c.closePath();fs(c,'#d23f31',OUT,2.4);
  c.fillStyle='rgba(255,255,255,.32)';c.beginPath();c.moveTo(-15,-196);c.quadraticCurveTo(-13,-207,-3,-212);c.quadraticCurveTo(-9,-205,-9,-196);c.closePath();c.fill();
  rr(c,-22,-198,44,6,2.5);fs(c,'#4c4858',OUT,1.8);ell(c,0,-221,4.5,4.5);fs(c,'#4c4858',OUT,1.8);line(c,0,-225,0,-236,OUT,2.4);poly(c,[0,-236,10,-233,0,-230]);fs(c,'#4c4858',OUT,1.2);
  if(lit>0)glow(c,0,-177,50,'255,226,140',.9*lit);
  c.restore()}
/* a fisher's cottage: whitewash, a tiled roof, a lit window. Origin = the middle of its front at the ground; 62 wide, 60 tall at s=1 */
function sy7_cot(c,x,y,s,roof,wall,lit,lx){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(20,15,30,.25)';ell(c,0,1,32,5);c.fill();
  rr(c,-26,-30,52,30,2);fs(c,wall,OUT,2.2);c.fillStyle='rgba(50,30,70,.2)';c.fillRect(lx>0?-24:6,-28,18,27);if(lx>0){c.fillStyle='rgba(255,160,80,.22)';c.fillRect(6,-28,18,27)}
  rr(c,-6,-18,11,18,4);fs(c,'#6a4a32',OUT,1.6);rr(c,lx>0?9:-19,-22,10,9,1.5);fs(c,lit?'#ffc760':'#4a5a7a',OUT,1.6);
  c.beginPath();c.moveTo(-31,-28);c.lineTo(-17,-50);c.lineTo(17,-50);c.lineTo(31,-28);c.closePath();fs(c,roof,OUT,2.2);
  c.strokeStyle='rgba(50,20,20,.3)';c.lineWidth=1.2;c.beginPath();for(let k=1;k<4;k++){const yy=-28-k*5.5,ww=31-k*3.6;c.moveTo(-ww,yy);c.lineTo(ww,yy)}c.stroke();
  line(c,-15,-48,15,-48,'rgba(255,240,220,.4)',2.2);rr(c,8,-58,7,12,1);fs(c,'#a89a94',OUT,1.6);c.restore()}
/* a rocky islet in the DEC.rock style: origin the middle of the flat top (where a building stands); w wide, h down to the water; lx the lit side (-1 left) */
function sy7_rock(c,x,y,w,h,seed,lx,cols){const R=rng(seed);cols=cols||['#8e8698','#bab2c2','#5a5266','#2e4a3e'];lx=lx||-1;c.save();c.translate(x,y);
  const boulder=(bx,by,rw,rh,flat)=>{const j=()=>(R()-.5)*.16,P=[[-1,0],[-1+j(),-.52+j()],[-.6+j(),-.9],[.1+j(),-1],[.66+j(),-.84],[1,-.44+j()],[1,0]].map(p=>[bx+p[0]*rw,by+p[1]*rh]);
    if(flat){P[2][1]=P[3][1]=P[4][1]=by-rh;P[1][1]=by-rh*.7;P[5][1]=by-rh*.72}
    const all=P.flat(),m1=[bx+rw*.5,by-rh*(flat?.82:.46)],m0=[bx-rw*.48,by-rh*(flat?.82:.4)];
    poly(c,all);c.fillStyle=sy7_vg(c,by-rh,by,[[0,cols[0]],[1,cols[2]]]);c.fill();c.save();poly(c,all);c.clip();
    poly(c,[P[1][0],P[1][1],P[2][0],P[2][1],P[3][0],P[3][1],P[4][0],P[4][1],P[5][0],P[5][1],m1[0],m1[1],m0[0],m0[1]]);c.fillStyle=cols[1];c.fill();
    c.fillStyle='rgba(30,20,40,.32)';if(lx<0)poly(c,[P[5][0],P[5][1],P[6][0],P[6][1],bx+rw*.35,by,m1[0],m1[1]]);else poly(c,[P[1][0],P[1][1],P[0][0],P[0][1],bx-rw*.35,by,m0[0],m0[1]]);c.fill();
    c.strokeStyle='rgba(30,20,40,.35)';c.lineWidth=1.3;c.beginPath();c.moveTo(m0[0],m0[1]);c.lineTo(m1[0],m1[1]);c.moveTo(bx+rw*(R()-.5)*.6,by-rh*.3);c.lineTo(bx+rw*(R()-.5)*.6,by-rh*.05);c.stroke();
    c.fillStyle=sy7_vg(c,by-rh*.3,by,[[0,'rgba(46,74,62,0)'],[.35,cols[3]],[1,'#1a2a24']]);c.fillRect(bx-rw,by-rh*.3,rw*2,rh*.3+2);
    c.fillStyle='rgba(235,230,215,.55)';for(let i=0;i<Math.round(rw/5);i++){ell(c,bx+(R()-.5)*rw*1.8,by-R()*rh*.25,1.3,1);c.fill()}c.restore();poly(c,all);c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke()};
  boulder(0,h,w*.3,h,true);boulder(-w*.31,h,w*.15,h*.72);boulder(w*.3,h,w*.16,h*.8);boulder(-w*.44,h+2,w*.09,h*.42);boulder(w*.45,h+2,w*.08,h*.46);boulder(-w*.14,h+5,w*.12,h*.34);boulder(w*.13,h+6,w*.1,h*.3);
  c.restore()}
/* a raider longboat, prow right: origin the hull's middle at the waterline, box sy7_LBOX at s=1. o.row oar stroke (radians), o.sail 0 furled,
   o.oars false shipped, o.crew helmets over the shields, o.wl hull shown below the waterline (grounded), o.sea the oar splash colour */
const sy7_LBOX=[-156,-250,312,274];
function sy7_longboat(c,t,o){o=o||{};const row=o.row||0,set=o.sail!==0;
  const yt=x=>-21-17*Math.pow(Math.min(1,Math.abs(x)/120),2.4),yb=x=>10-48*Math.pow(Math.min(1,Math.abs(x)/120),2.8);
  c.save();c.beginPath();c.rect(-170,-270,340,272+(o.wl||0));c.clip();
  const mx=-4,mt=-198,yd=-178;
  c.strokeStyle='#241c22';c.lineWidth=1.4;c.beginPath();c.moveTo(mx,mt+6);c.lineTo(128,-80);c.moveTo(mx,mt+6);c.lineTo(-124,-74);c.stroke();
  line(c,mx,-20,mx,mt,OUT,8);line(c,mx,-20,mx,mt,'#6a4a32',4.4);line(c,mx-1,-24,mx-1,mt+4,'rgba(255,220,180,.25)',1.4);
  if(set){const L=-68,Rr=58,top=yd+3,bot=-64,bel=o.belly==null?1:o.belly;
    const sail=()=>{c.beginPath();c.moveTo(L,top);c.quadraticCurveTo(-5,top-5,Rr,top);c.quadraticCurveTo(Rr+18*bel,(top+bot)/2,Rr+4,bot);c.quadraticCurveTo(-5,bot+13*bel,L+5,bot);c.quadraticCurveTo(L+13*bel,(top+bot)/2,L,top);c.closePath()};
    sail();c.fillStyle=sy7_lin(c,L,0,Rr+18,0,[[0,'#121015'],[.5,'#2b2530'],[.8,'#1d1920'],[1,'#121015']]);c.fill();c.save();sail();c.clip();
    for(const sx of[-44,-6,32]){c.beginPath();c.moveTo(sx-8,top-6);c.quadraticCurveTo(sx+6*bel,(top+bot)/2,sx-4,bot+18);c.lineTo(sx+10,bot+18);c.quadraticCurveTo(sx+22*bel,(top+bot)/2,sx+8,top-6);c.closePath();c.fillStyle='rgba(122,26,30,.42)';c.fill()}
    c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=2;for(const k of[.25,.5,.75]){c.beginPath();c.moveTo(L+4,top+(bot-top)*k);c.quadraticCurveTo(-5,top+(bot-top)*k+8*bel,Rr+10,top+(bot-top)*k);c.stroke()}
    /* the serpent sigil, bone on black */
    const ex=-2+6*bel,ey=(top+bot)/2+2;c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=10;c.beginPath();c.arc(ex,ey,17,-.6,3.9);c.stroke();c.strokeStyle='#e9dfc4';c.lineWidth=6;c.stroke();
    c.save();c.translate(ex+Math.cos(-.6)*17,ey+Math.sin(-.6)*17);c.rotate(-.6+Math.PI/2+.4);poly(c,[-6,2,0,-12,6,2]);fs(c,'#e9dfc4',OUT,1.6);c.restore();
    c.fillStyle='#c4282c';ell(c,ex,ey,4.5,4.5);c.fill();c.fillStyle=OUT;ell(c,ex,ey,1.4,3.6);c.fill();
    c.fillStyle='rgba(0,0,0,.3)';c.fillRect(L,bot-6,Rr-L+30,12);c.restore();
    sail();c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();
    c.strokeStyle='#241c22';c.lineWidth=1.3;c.beginPath();c.moveTo(L+5,bot);c.lineTo(-70,yt(-70));c.moveTo(Rr+4,bot);c.lineTo(80,yt(80));c.stroke()}
  line(c,-72,yd,64,yd-2,OUT,6.5);line(c,-72,yd,64,yd-2,'#6a4a32',3.4);
  if(!set){rr(c,-66,yd-2,128,12,6);fs(c,'#1d1920',OUT,2);c.strokeStyle='rgba(122,26,30,.6)';c.lineWidth=2;c.beginPath();for(const k of[-40,-8,24])c.moveTo(k,yd-1),c.lineTo(k+6,yd+9);c.stroke()}
  flag(c,mx,mt-6,t*1.6,'#1d1920',24,9);
  /* helmets over the shields */
  if(o.crew!==false)for(let i=0;i<7;i++){const hx=-63+i*21,hy=yt(hx)-16+Math.sin(row+i*.3)*1.6;ell(c,hx,hy+3,6,5.5);fs(c,'#7aa84a',OUT,1.6);c.fillStyle='#fff6d8';ell(c,hx+2.6,hy+3.4,1.6,1.8);c.fill();c.fillStyle=OUT;ell(c,hx+3.1,hy+3.6,.8,1);c.fill();c.beginPath();c.arc(hx,hy+1,6.6,Math.PI,0);c.closePath();fs(c,'#8c8c9c',OUT,1.6);
    c.strokeStyle=OUT;c.lineWidth=3.4;c.beginPath();c.moveTo(hx-5,hy-1);c.quadraticCurveTo(hx-11,hy-4,hx-10,hy-11);c.moveTo(hx+5,hy-1);c.quadraticCurveTo(hx+11,hy-4,hx+10,hy-11);c.stroke();c.strokeStyle='#ece4cf';c.lineWidth=1.8;c.stroke()}
  /* the hull */
  const hull=()=>{c.beginPath();for(let x=-122;x<=122;x+=6)x===-122?c.moveTo(x,yt(x)):c.lineTo(x,yt(x));for(let x=122;x>=-122;x-=6)c.lineTo(x,yb(x));c.closePath()};
  hull();c.fillStyle=sy7_vg(c,-40,10,[[0,'#5a4436'],[.5,'#3a2c26'],[1,'#1e1618']]);c.fill();c.save();hull();c.clip();
  for(let k=1;k<5;k++){c.strokeStyle=k===1?'rgba(150,40,34,.9)':'rgba(10,6,8,.45)';c.lineWidth=k===1?4:1.4;c.beginPath();for(let x=-124;x<=124;x+=6){const y=lerp(yt(x),yb(x),k/5.2);x===-124?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  c.strokeStyle='rgba(255,220,180,.18)';c.lineWidth=1.4;c.beginPath();for(let x=-120;x<=120;x+=6){const y=yt(x)+2.5;x===-120?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.restore();
  hull();c.strokeStyle=OUT;c.lineWidth=2.6;c.stroke();
  /* shields */
  const SH=[['#1d1920','#8e2a24'],['#e2d6b8','#1d1920'],['#8e2a24','#e2d6b8']];for(let i=0;i<9;i++){const x=-84+i*21,y=yt(x)+3,p=SH[i%3];c.beginPath();c.arc(x,y,10.5,0,TAU);fs(c,p[0],OUT,2);
    c.beginPath();c.moveTo(x,y);c.arc(x,y,9.5,i%2?-Math.PI/2:0,i%2?0:Math.PI/2);c.closePath();c.fillStyle=p[1];c.fill();c.beginPath();c.moveTo(x,y);c.arc(x,y,9.5,i%2?Math.PI/2:Math.PI,i%2?Math.PI:Math.PI*1.5);c.closePath();c.fill();
    c.beginPath();c.arc(x,y,3.4,0,TAU);fs(c,'#a8a8b6',OUT,1.4)}
  /* oars, stroking together */
  if(o.oars!==false)for(let i=0;i<8;i++){const x=-74+i*21,y=yt(x)+13,ex=x-6+24*Math.cos(row),ey=30-16*Math.max(0,Math.sin(row));line(c,x,y,ex,ey,OUT,4.6);line(c,x,y,ex,ey,'#b48a52',2.4);
    const wx=x+(ex-x)*((0-y)/(ey-y));if(ey>0&&o.sea){c.fillStyle=o.sea;ell(c,wx,0,5+Math.max(0,-Math.cos(row))*4,2);c.fill()}}
  /* the dragon at the prow, the tail at the stern */
  c.lineCap='round';c.strokeStyle=OUT;c.lineWidth=13;c.beginPath();c.moveTo(112,-30);c.quadraticCurveTo(138,-48,136,-88);c.stroke();c.strokeStyle='#4a3830';c.lineWidth=8.4;c.stroke();c.strokeStyle='#c9a24a';c.lineWidth=2;c.beginPath();c.moveTo(116,-34);c.quadraticCurveTo(136,-50,133,-86);c.stroke();
  for(let i=0;i<4;i++){const y=-44-i*11,x=124+i*3.5;poly(c,[x-2,y,x-12,y-5,x-3,y-7]);fs(c,'#8e2a24',OUT,1.3)}
  c.save();c.translate(136,-94);c.rotate(-.1);poly(c,[-6,-8,-20,-20,-8,-2]);fs(c,'#8e2a24',OUT,1.6);
  c.beginPath();c.moveTo(-8,8);c.quadraticCurveTo(-10,-10,4,-13);c.lineTo(22,-9);c.quadraticCurveTo(29,-7,28,-1);c.lineTo(13,0);c.lineTo(25,5);c.quadraticCurveTo(14,11,2,10);c.closePath();fs(c,'#4a3830',OUT,2);
  c.fillStyle='#f0e6d0';for(const tx of[15,19,23])poly(c,[tx,0,tx+1.5,3,tx+3,0]),c.fill();c.strokeStyle='#c9a24a';c.lineWidth=1.6;c.beginPath();c.moveTo(-4,-8);c.quadraticCurveTo(6,-12,20,-8);c.stroke();
  poly(c,[2,-12,-4,-22,8,-13]);fs(c,'#c9a24a',OUT,1.3);c.fillStyle='#ff5a3a';ell(c,7,-7,2.6,2);c.fill();c.restore();
  c.strokeStyle=OUT;c.lineWidth=12;c.beginPath();c.moveTo(-112,-30);c.quadraticCurveTo(-138,-46,-134,-74);c.arc(-124,-76,10,Math.PI,Math.PI*2.4);c.stroke();c.strokeStyle='#4a3830';c.lineWidth=7.6;c.stroke();
  c.strokeStyle='#c9a24a';c.lineWidth=1.8;c.beginPath();c.moveTo(-116,-34);c.quadraticCurveTo(-136,-48,-132,-72);c.stroke();
  c.restore();
  if(!o.wl){c.fillStyle='rgba(240,246,250,.75)';ell(c,118,0,16,3);c.fill();ell(c,-110,0,12,2.2);c.fill();c.fillStyle='rgba(240,246,250,.35)';ell(c,0,1,118,2.4);c.fill()}}
/* a fishing boat with a patched lug sail, prow to the right. Origin = the waterline middle; box sy7_FBOX at s=1 */
const sy7_FBOX=[-76,-136,154,146];
function sy7_fishboat(c,t,o){o=o||{};const sl0=o.sailc||'#f6e8c8',sl1=o.sail2||'#dcc095';
  const yt=x=>-12-9*Math.pow(Math.min(1,Math.abs(x)/56),2.2),yb=x=>7-22*Math.pow(Math.min(1,Math.abs(x)/56),2.6);
  c.save();c.beginPath();c.rect(-90,-150,180,152);c.clip();
  line(c,-6,-14,-6,-114,OUT,5.4);line(c,-6,-14,-6,-114,'#7a5432',3);
  const sl=()=>{c.beginPath();c.moveTo(-36,-98);c.lineTo(28,-110);c.quadraticCurveTo(48,-66,36,-26);c.quadraticCurveTo(-2,-19,-42,-24);c.quadraticCurveTo(-30,-60,-36,-98);c.closePath()};
  sl();c.fillStyle=sy7_lin(c,-40,0,44,0,[[0,sl1],[.45,sl0],[1,sl1]]);c.fill();c.save();sl();c.clip();c.fillStyle=o.patch||'#d79a62';c.fillRect(8,-74,16,15);c.strokeStyle='rgba(120,80,40,.4)';c.lineWidth=1.1;c.strokeRect(8,-74,16,15);
  c.beginPath();for(let k=1;k<5;k++){c.moveTo(-44,-98+k*16);c.quadraticCurveTo(0,-104+k*18+8,50,-110+k*18)}c.stroke();if(o.warm){c.fillStyle=sy7_lin(c,-40,0,44,0,[[0,'rgba(255,150,80,0)'],[1,`rgba(255,150,80,${o.warm})`]]);c.fillRect(-50,-120,100,100)}c.restore();
  sl();c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();line(c,-40,-97,32,-111,OUT,4.6);line(c,-40,-97,32,-111,'#7a5432',2.2);
  line(c,-6,-114,-6,-122,OUT,2);flag(c,-6,-124,t*1.4,o.flagc||'#c43a2e',14,7);
  /* the fisher at the stern, a basket of the catch at the bow */
  rr(c,-41,-36,13,18,5);fs(c,o.coat||'#3a6aa8',OUT,1.6);ell(c,-34,-40,5.4,5.4);fs(c,'#f0c8a0',OUT,1.5);c.beginPath();c.moveTo(-42,-40);c.quadraticCurveTo(-34,-52,-26,-40);c.closePath();fs(c,'#e8b83a',OUT,1.4);
  line(c,-30,-28,-18,-22,OUT,3.4);line(c,-30,-28,-18,-22,o.coat||'#3a6aa8',1.8);
  rr(c,22,-26,18,12,4);fs(c,'#b88a4a',OUT,1.5);c.fillStyle='#bcd2dc';for(const fx of[26,31,36])ell(c,fx,-27,3,1.6),c.fill();
  const hull=()=>{c.beginPath();for(let x=-58;x<=58;x+=4)x===-58?c.moveTo(x,yt(x)):c.lineTo(x,yt(x));for(let x=58;x>=-58;x-=4)c.lineTo(x,yb(x));c.closePath()};
  hull();c.fillStyle=sy7_vg(c,-22,8,[[0,o.hull||'#b8824a'],[1,'#6a4428']]);c.fill();c.save();hull();c.clip();c.strokeStyle=o.band||'#2f6fb0';c.lineWidth=4.4;c.beginPath();for(let x=-60;x<=60;x+=4){const y=yt(x)+3.5;x===-60?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
  c.strokeStyle='rgba(60,30,10,.4)';c.lineWidth=1.2;c.beginPath();for(let x=-60;x<=60;x+=4){const y=lerp(yt(x),yb(x),.62);x===-60?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.restore();hull();c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();
  c.restore();c.fillStyle='rgba(255,246,236,.6)';ell(c,56,0,9,2);c.fill();ell(c,-50,0,7,1.6);c.fill()}
/* a gull: M wings, f the wingbeat, face 1 right */
function sy7_gull(c,x,y,s,f,face){c.save();c.translate(x,y);c.scale(s*face,s);const w=Math.sin(f);
  for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*2,-1);c.quadraticCurveTo(sd*9,-6-7*w,sd*21,1-13*w);c.quadraticCurveTo(sd*11,-1-4*w,sd*2,3);c.closePath();fs(c,'#f6f6fa',OUT,1.4);
    c.beginPath();c.moveTo(sd*15,-1-9*w);c.lineTo(sd*21,1-13*w);c.quadraticCurveTo(sd*17,-2-8*w,sd*14,1-6*w);c.closePath();c.fillStyle='#2e2e38';c.fill()}
  ell(c,0,1,8,3.4);fs(c,'#ffffff',OUT,1.4);ell(c,7,-.5,3.4,3);fs(c,'#ffffff',OUT,1.2);poly(c,[9.5,-.6,14,.4,9.5,1.4]);fs(c,'#f2b632',OUT,.9);c.restore()}
/* lightning from the clouds down to the sea */
function sy7_bolt(c,x,y0,y1,seed,a){const R=rng(seed),pts=[[x,y0]];let X=x,Y=y0;while(Y<y1){Y=Math.min(y1,Y+14+R()*20);X+=(R()-.5)*46;pts.push([X,Y])}
  const draw=(p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
  c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=a;const br=[];for(let k=0;k<3;k++){const i=1+((R()*(pts.length-3))|0);let bx=pts[i][0],by=pts[i][1];const b=[[bx,by]],d=R()<.5?-1:1;for(let j=0;j<3+(R()*3|0);j++){bx+=d*(8+R()*20);by+=10+R()*14;b.push([bx,by])}br.push(b)}
  draw(pts,12,'rgba(130,160,255,.25)');for(const b of br)draw(b,5,'rgba(150,180,255,.3)');draw(pts,4.5,'rgba(210,225,255,.85)');for(const b of br)draw(b,1.8,'rgba(230,240,255,.85)');draw(pts,2,'#ffffff');c.restore();
  glow(c,x,y0+30,160,'170,190,255',.5*a);glow(c,pts[pts.length-1][0],y1,110,'200,215,255',.7*a)}
/* rows of little wave crests from y0 down to y1, drifting: a light crest and a darker trough under it */
function sy7_waves(c,y0,y1,T,o){const R=rng(o.seed||1),n=o.rows||16;c.lineCap='round';
  for(let j=0;j<n;j++){const v=(j+.5)/n,y=y0+(y1-y0)*Math.pow(v,1.7),sz=(.25+v*2.2)*(o.size||1),m=Math.round((o.per||14)*(1.4-v*.6));
    for(let i=0;i<m;i++){const base=R()*1600-160,sp=(o.drift||8)*(.3+v),x=((base+T*sp)%1600+1600)%1600-160,ph=R()*TAU,a=.5+.5*Math.sin(T*(o.tw||1.4)+ph),w=(14+R()*22)*sz,hh=(2+R()*2)*sz*(o.amp||1),yy=y+(R()-.5)*8*v;
      if(a<.08)continue;
      if(o.dark){c.strokeStyle=o.dark;c.globalAlpha=a*(o.da||.5);c.lineWidth=Math.max(1,1.8*sz);c.beginPath();c.moveTo(x-w,yy+hh*.9);c.quadraticCurveTo(x,yy+hh*2.2,x+w,yy+hh*.9);c.stroke()}
      c.strokeStyle=o.light;c.globalAlpha=a*(o.la||.6);c.lineWidth=Math.max(.8,1.4*sz);c.beginPath();c.moveTo(x-w,yy);c.quadraticCurveTo(x,yy-hh*1.6,x+w,yy);c.stroke()}}c.globalAlpha=1}
/* the sun's (or the beam's) path on the water: flickering dashes widening toward us */
function sy7_glitter(c,x,y0,y1,T,col,a,seed,n){const R=rng(seed||5);c.fillStyle=col;for(let i=0;i<(n||80);i++){const v=R(),y=y0+(y1-y0)*v*v,sp=10+v*v*150,xx=x+(R()-.5)*2*sp*(.35+R()*.65),w=(3+v*26)*(.5+R()),f=Math.sin(T*(2+R()*3)+R()*TAU);if(f<=0)continue;
  c.globalAlpha=a*f*(1-v*.45);c.fillRect(xx-w/2,y,w,1+v*2.4)}c.globalAlpha=1}
/* a band of drifting fog */
function sy7_fog(c,y,h,T,sp,n,col,a,seed,w){const p=STORY_ART.kit.puff(col),R=rng(seed);for(let i=0;i<n;i++){const ww=(w||360)*(.45+R()*.8),q=.2+R()*.18,x=((R()*1800+T*sp*(.7+R()*.6))%1800+1800)%1800-260,yy=y+(R()-.5)*h;
  c.globalAlpha=a*(.5+.5*Math.sin(T*.4+i*1.7));c.drawImage(p,x-ww/2,yy-ww*q/2,ww,ww*q)}c.globalAlpha=1}
/* slanting rain */
function sy7_rain(c,T,n,a,seed){if(n<1)return;const R=rng(seed);c.strokeStyle='#cfdbe6';c.lineWidth=1.3;c.globalAlpha=a;c.beginPath();
  for(let i=0;i<n;i++){const sp=900+R()*500,l=24+R()*30,y=((R()*900+T*sp)%900)-90,x=((R()*1700-T*sp*.28)%1700+1700)%1700-200;c.moveTo(x,y);c.lineTo(x+l*.28,y-l)}c.stroke();c.globalAlpha=1}

/* =============== 1: the salt coast at sunset =============== */
const sy7_SHORE=[[330,305],[460,320],[580,338],[690,358],[782,380],[846,404],[872,436],[904,474],[956,518],[1024,562],[1112,604],[1240,636],[1400,648]];
const sy7_RD1=[[-90,724,76],[100,668,64],[284,612,52],[416,562,42],[528,520,33],[626,486,26],[704,458,20],[770,440,16]];
const sy7_HOUSES=[[722,372,.4,0],[764,380,.42,1],[808,392,.4,2],[690,398,.5,1],[742,404,.5,0],[792,414,.48,2],[834,426,.46,0],[700,446,.6,2],[822,456,.58,1],[866,470,.52,0]];
const sy7_PAN=(i,j)=>{const g=1+j*.1;return[378+i*58*g-j*15*g-j*j*.6,334+i*6.4*g+j*17+j*j*1.5]};
/* a salt worker raking a pan; origin = the feet */
function sy7_worker(c,x,y,s,t,f){c.save();c.translate(x,y);c.scale(s*f,s);const r=Math.sin(t*2.2)*5;
  line(c,-2,-8,-3,0,OUT,3.4);line(c,2,-8,3,0,OUT,3.4);line(c,-2,-8,-3,0,'#5a4a3a',1.8);line(c,2,-8,3,0,'#5a4a3a',1.8);
  line(c,0,-14,14+r,0,OUT,2.6);line(c,0,-14,14+r,0,'#a8824e',1.2);line(c,10+r,0,18+r,0,OUT,2.4);
  rr(c,-4,-19,8,12,3);fs(c,'#f2ece0',OUT,1.3);ell(c,0,-22,3.2,3.2);fs(c,'#f0c8a0',OUT,1.2);ell(c,0,-24.5,6.5,1.8);fs(c,'#e8c560',OUT,1.1);ell(c,0,-26,3,2);fs(c,'#e8c560',OUT,1.1);
  line(c,1,-16,8+r*.6,-11,OUT,2.4);line(c,1,-16,8+r*.6,-11,'#f2ece0',1.2);c.restore()}
function sy7_pans(x){const P=sy7_PAN,cols=[5,6,6,6,6];
  for(let j=0;j<5;j++){for(let i=0;i<cols[j];i++){const a=P(i,j),b=P(i+1,j),cc=P(i+1,j+1),d=P(i,j+1),m=2.6+j*.5;
    poly(x,[a[0],a[1],b[0],b[1],cc[0],cc[1],d[0],d[1]]);x.fillStyle='#cfa978';x.fill();
    const q=[a[0]+m,a[1]+m*.7,b[0]-m,b[1]+m*.7,cc[0]-m,cc[1]-m*.7,d[0]+m,d[1]-m*.7];poly(x,q);const salt=(i*3+j*5)%7===2,pk=(i+j*2)%3;
    x.fillStyle=salt?sy7_vg(x,a[1],d[1],[[0,'#fffaf0'],[1,'#e8dcea']]):sy7_lin(x,a[0],a[1],d[0],d[1],[[0,['#ffe6bc','#ffd6b4','#fcc8bc'][pk]],[.55,['#f8b2a0','#eca2ae','#dca6cc'][pk]],[1,['#c890b8','#b890c8','#a4a0d8'][pk]]]);x.fill();
    x.strokeStyle='rgba(110,70,50,.6)';x.lineWidth=1.3;x.stroke();x.save();poly(x,q);x.clip();
    if(!salt){x.fillStyle='rgba(255,252,240,.55)';x.beginPath();x.moveTo(a[0]+m+4,a[1]+m+1);x.lineTo(b[0]-m-2,b[1]+m+1);x.lineTo(b[0]-m-8,b[1]+m+4);x.lineTo(a[0]+m+2,a[1]+m+4);x.closePath();x.fill();
      x.fillStyle='rgba(255,236,190,.6)';x.fillRect((a[0]+cc[0])/2-8-j,(a[1]+cc[1])/2+1,14+j*2,1.2+j*.2)}
    else{x.strokeStyle='rgba(170,160,200,.5)';x.lineWidth=1;for(let k=1;k<4;k++){x.beginPath();x.moveTo(lerp(a[0],d[0],k/4)+3,lerp(a[1],d[1],k/4));x.lineTo(lerp(b[0],cc[0],k/4)-3,lerp(b[1],cc[1],k/4));x.stroke()}}x.restore()}}
  /* heaps of salt on the dykes */
  for(const h of[[1,1,1],[3,1,1.05],[2,2,1.15],[4,2,1.1],[1,3,1.3],[3,3,1.35],[5,3,1.3],[0,2,1.2],[2,4,1.5],[4,4,1.5],[6,2,1.2]]){const p=P(h[0],h[1]),s=h[2];
    x.beginPath();x.moveTo(p[0]-10*s,p[1]+1);x.quadraticCurveTo(p[0]-3*s,p[1]-14*s,p[0],p[1]-14*s);x.quadraticCurveTo(p[0]+3*s,p[1]-14*s,p[0]+10*s,p[1]+1);x.closePath();fs(x,'#fdfaf2',OUT,1.3);
    x.fillStyle='rgba(150,130,190,.5)';x.beginPath();x.moveTo(p[0]-10*s+1,p[1]);x.quadraticCurveTo(p[0]-3*s,p[1]-13*s,p[0]-.5,p[1]-13.4*s);x.quadraticCurveTo(p[0]-3*s,p[1]-5*s,p[0]-2*s,p[1]+.5);x.closePath();x.fill();
    x.fillStyle='rgba(255,190,120,.55)';x.beginPath();x.moveTo(p[0]+1,p[1]-13*s);x.quadraticCurveTo(p[0]+3*s,p[1]-12*s,p[0]+9*s,p[1]);x.lineTo(p[0]+6*s,p[1]);x.closePath();x.fill()}}
function sy7_land1(x){x.translate(60,0);const K=STORY_ART.kit,R=rng(71),S=sy7_SHORE,lx=1;
  const land=()=>{x.beginPath();x.moveTo(-80,292);x.lineTo(S[0][0],S[0][1]);sy7_curve(x,S,false);x.lineTo(1420,780);x.lineTo(-80,780);x.closePath()};
  land();x.fillStyle=sy7_vg(x,300,720,[[0,'#d6bc7a'],[.2,'#b8ae62'],[.5,'#8c9c4a'],[1,'#4e6c34']]);x.fill();
  x.save();land();x.clip();
  /* a beach along the shore, wider toward us */
  {const inner=S.map((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=3+(p[1]-300)*.11;return[p[0]-dy/l*w,p[1]+dx/l*w]});
    x.beginPath();sy7_curve(x,S,true);for(let i=inner.length-1;i>=0;i--)x.lineTo(inner[i][0],inner[i][1]);x.closePath();x.fillStyle=sy7_vg(x,300,650,[[0,'#f6dcaa'],[1,'#e8c48c']]);x.fill();
    x.beginPath();sy7_curve(x,inner,true);x.strokeStyle='rgba(120,100,50,.35)';x.lineWidth=1.6;x.stroke();x.beginPath();sy7_curve(x,S,true);x.strokeStyle='#cfa474';x.lineWidth=5;x.stroke()}
  for(let i=0;i<900;i++){const X=R()*1400-60,Y=320+R()*400;x.strokeStyle=R()<.5?'rgba(60,84,30,.3)':'rgba(255,220,140,.3)';x.lineWidth=1.2+Y/600;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-2-R()*5*(Y/400));x.stroke()}
  /* a field of barley at harvest below the road, sheaves standing in it, a hedge along it */
  {const F=[430,628,560,584,690,548,792,526,872,556,904,628,862,724,470,744,396,690];sy7_blob(x,F);x.fillStyle=sy7_vg(x,520,720,[[0,'#f2d47c'],[.5,'#e2b85a'],[1,'#c8963e']]);x.fill();
    x.save();sy7_blob(x,F);x.clip();for(let i=0;i<46;i++){const y=500+i*6.2;x.strokeStyle=i%2?'rgba(170,110,40,.3)':'rgba(255,244,190,.45)';x.lineWidth=1.4+i*.04;x.beginPath();x.moveTo(380,y+60);x.quadraticCurveTo(640,y-10,920,y-80);x.stroke()}
    for(let i=0;i<160;i++){const X=420+R()*480,Y=530+R()*190;x.strokeStyle=R()<.5?'rgba(255,236,170,.6)':'rgba(150,100,40,.4)';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+1,Y-4-R()*4);x.stroke()}
    x.fillStyle=sy7_lin(x,820,0,920,0,[[0,'rgba(255,190,110,0)'],[1,'rgba(255,190,110,.35)']]);x.fillRect(380,500,560,260);x.restore();sy7_blob(x,F);x.strokeStyle='rgba(110,80,30,.7)';x.lineWidth=1.8;x.stroke();
    for(const q of[[590,612,.9],[668,590,.85],[748,572,.8],[620,654,1.05],[712,636,1],[800,616,.95]]){const X=q[0],Y=q[1],s=q[2];x.fillStyle='rgba(90,60,20,.3)';ell(x,X-6*s,Y+1,12*s,3*s);x.fill();
      x.beginPath();x.moveTo(X-9*s,Y);x.quadraticCurveTo(X-7*s,Y-14*s,X-3*s,Y-24*s);x.lineTo(X+3*s,Y-24*s);x.quadraticCurveTo(X+7*s,Y-14*s,X+9*s,Y);x.closePath();fs(x,'#f0c862',OUT,1.4);
      x.fillStyle='rgba(150,90,30,.45)';x.beginPath();x.moveTo(X-9*s+1,Y);x.quadraticCurveTo(X-7*s,Y-14*s,X-3*s,Y-23*s);x.lineTo(X-1*s,Y-23*s);x.quadraticCurveTo(X-3*s,Y-12*s,X-3*s,Y);x.closePath();x.fill();
      line(x,X-6*s,Y-12*s,X+6*s,Y-12*s,'#9a6a2a',2*s);for(const d of[-3,0,3])line(x,X+d*s,Y-24*s,X+d*1.8*s,Y-31*s,'#e8b850',1.4*s)}
    for(let i=0;i<=16;i++){const t=i/16,X=lerp(436,866,t),Y=lerp(622,552,t)-Math.sin(t*Math.PI)*28+(R()-.5)*4;K.roundTree(x,X,Y,.52+R()*.18,R,'#3d5a2a','#5f7c32','#e0bc62')}}
  sy7_pans(x);
  /* the village ground */
  x.fillStyle='#d8bc8c';sy7_blob(x,[690,436,760,414,850,430,880,470,830,488,730,486,680,466]);x.fill();x.strokeStyle='rgba(120,90,60,.35)';x.lineWidth=1.4;x.stroke();
  /* nets drying on poles, a boat turned over on the sand, lobster pots */
  for(const n of[[930,520,1],[978,552,1.1]]){const s=n[2];for(const px of[-26,0,26]){line(x,n[0]+px*s,n[1],n[0]+px*s,n[1]-30*s,OUT,3.6*s);line(x,n[0]+px*s,n[1],n[0]+px*s,n[1]-30*s,'#8a6a4a',2*s)}
    x.beginPath();x.moveTo(n[0]-26*s,n[1]-28*s);x.quadraticCurveTo(n[0]-13*s,n[1]-14*s,n[0],n[1]-28*s);x.quadraticCurveTo(n[0]+13*s,n[1]-14*s,n[0]+26*s,n[1]-28*s);x.lineTo(n[0]+26*s,n[1]-10*s);x.quadraticCurveTo(n[0],n[1]-2*s,n[0]-26*s,n[1]-10*s);x.closePath();
    x.fillStyle='rgba(90,70,60,.45)';x.fill();x.save();x.clip();x.strokeStyle='rgba(60,40,30,.6)';x.lineWidth=.8;for(let k=-30;k<30;k+=4){x.beginPath();x.moveTo(n[0]+k*s,n[1]-30*s);x.lineTo(n[0]+(k+12)*s,n[1]);x.moveTo(n[0]+k*s,n[1]-30*s);x.lineTo(n[0]+(k-12)*s,n[1]);x.stroke()}x.restore();
    for(const px of[-13,13]){x.fillStyle='#e8a040';ell(x,n[0]+px*s,n[1]-15*s,2.2*s,2.2*s);x.fill()}}
  x.save();x.translate(1030,598);x.rotate(-.12);x.beginPath();x.moveTo(-34,0);x.quadraticCurveTo(-30,-16,0,-17);x.quadraticCurveTo(30,-16,36,0);x.closePath();fs(x,'#3a7ab0',OUT,2);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(-26,-12,50,3);
  x.strokeStyle='rgba(20,30,50,.4)';x.lineWidth=1.2;x.beginPath();x.moveTo(-30,-6);x.quadraticCurveTo(0,-9,32,-6);x.stroke();x.restore();
  for(const lp_ of[[1000,610],[1066,622]]){rr(x,lp_[0]-7,lp_[1]-10,14,10,3);fs(x,'#a8824e',OUT,1.4);x.strokeStyle='rgba(60,40,20,.5)';x.lineWidth=1;x.beginPath();for(let k=-4;k<=4;k+=4){x.moveTo(lp_[0]+k,lp_[1]-10);x.lineTo(lp_[0]+k,lp_[1])}x.stroke()}
  x.restore();
  x.beginPath();sy7_curve(x,S,true);x.strokeStyle=OUT;x.lineWidth=2.2;x.stroke();
  /* the hill on the left: trees, a farm */
  const hill=()=>{x.beginPath();x.moveTo(-80,252);x.quadraticCurveTo(120,244,262,286);x.quadraticCurveTo(352,312,386,336);x.quadraticCurveTo(330,392,250,430);x.quadraticCurveTo(140,476,-80,500);x.closePath()};
  hill();x.fillStyle=sy7_lin(x,0,250,380,400,[[0,'#5d7a38'],[.55,'#87983f'],[1,'#c7aa58']]);x.fill();x.save();hill();x.clip();
  x.fillStyle=sy7_lin(x,0,0,380,0,[[0,'rgba(30,30,60,.3)'],[.6,'rgba(30,30,60,0)']]);x.fillRect(-80,240,470,280);x.fillStyle=sy7_vg(x,244,300,[[0,'rgba(255,200,120,.5)'],[1,'rgba(255,200,120,0)']]);x.fillRect(-80,240,470,60);
  for(let i=0;i<500;i++){const X=R()*470-80,Y=250+R()*250;x.strokeStyle=R()<.5?'rgba(40,60,20,.35)':'rgba(255,220,140,.3)';x.lineWidth=1.3;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-3-R()*4);x.stroke()}
  for(const w_ of[[[-60,300],[60,316],[150,350],[180,400]],[[190,292],[250,330],[280,380]],[[-60,380],[60,402],[110,450]]]){x.beginPath();sy7_curve(x,w_,true);x.strokeStyle='rgba(60,50,40,.55)';x.lineWidth=4;x.stroke();x.strokeStyle='rgba(230,210,170,.55)';x.lineWidth=1.6;x.stroke()}
  x.restore();hill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke();
  const tr=[];for(let i=0;i<46;i++){const X=R()*400-60,Y=262+R()*200;const top=X<262?252+(X+80)*.1:286+(X-262)*.4;if(Y<top+10||Y>430-(X+80)*.1||(X>120&&X<240&&Y>300&&Y<350))continue;tr.push([X,Y,.75+(Y-260)/200*.6])}
  tr.sort((a,b)=>a[1]-b[1]);for(const q of tr)K.roundTree(x,q[0],q[1],q[2],R,'#3d5a2a','#5f7c32','#e0bc62');
  sy7_cot(x,140,342,.5,'#cc6a3c','#f4e8d4',true,lx);sy7_cot(x,196,348,.42,'#a84a32','#efe2c8',false,lx);
  /* the road, a low wall along it */
  const rd=K.road(sy7_RD1);
  {const WL=rd.P.map((p,i)=>{const q=rd.P[Math.min(rd.P.length-1,i+1)],o=rd.P[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*p[2]*.8,p[1]+dx/l*p[2]*.8+4,p[2]]}),R2=rng(5);
    x.strokeStyle='rgba(40,30,20,.3)';x.lineWidth=5;x.beginPath();WL.forEach((q,i)=>i?x.lineTo(q[0],q[1]+1):x.moveTo(q[0],q[1]+1));x.stroke();
    let next=0,run=0;for(let i=1;i<WL.length;i++){const a=WL[i-1],b=WL[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;while(next<=run+d){const t=(next-run)/d,X=lerp(a[0],b[0],t),Y=lerp(a[1],b[1],t),w=lerp(a[2],b[2],t),sw=2.6+w*.13,sh=2.2+w*.085;
      rr(x,X-sw/2,Y-sh,sw,sh,sh*.45);fs(x,R2()<.5?'#c0b2a0':'#a49686',OUT,.8+w*.014);x.fillStyle='rgba(255,236,200,.5)';x.fillRect(X-sw*.3,Y-sh+.6,sw*.6,Math.max(.6,sh*.22));next+=sw*.92}run+=d}}
  K.paintRoad(x,rd,'#f0d6a0','#b89058','rgba(130,95,55,.35)');
  /* a big tree by the road and bushes below it */
  {const T_=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(30,40,20,.3)';ell(x,6,2,46,9);x.fill();x.beginPath();x.moveTo(-9,0);x.quadraticCurveTo(-4,-30,-12,-58);x.lineTo(4,-60);x.quadraticCurveTo(4,-30,10,0);x.closePath();fs(x,'#6a4a30',OUT,2.4);
      line(x,-2,-46,-26,-66,OUT,7);line(x,-2,-46,-26,-66,'#6a4a30',4);blobs(x,[[-30,-82,30],[4,-100,38],[34,-80,30],[-6,-70,30],[22,-62,22],[-38,-62,20]],'#3d5c2a');
      x.fillStyle='#5a7c32';for(const b of[[0,-104,28],[28,-86,22],[-24,-88,22],[10,-76,22]]){ell(x,b[0]+4,b[1]-2,b[2]*.8,b[2]*.7);x.fill()}
      x.fillStyle='#a8b04a';for(const b of[[18,-112,13],[40,-90,10],[30,-70,8],[-6,-118,9]]){ell(x,b[0],b[1],b[2],b[2]*.8);x.fill()}x.fillStyle='rgba(240,214,120,.55)';for(const b of[[22,-116,6],[42,-94,5]]){ell(x,b[0],b[1],b[2],b[2]*.7);x.fill()}x.restore()};
    T_(40,560,1.15);T_(-30,600,.95);for(const b of[[180,700,.9],[330,700,.8],[930,690,.85]])K.roundTree(x,b[0],b[1],b[2]*1.6,R,'#3d5a2a','#5f7c32','#e0bc62')}
  /* the salt store by the pans */
  x.save();x.translate(640,430);rr(x,-40,-24,80,24,2);fs(x,'#e6d2ac',OUT,2);x.fillStyle='rgba(255,170,90,.25)';x.fillRect(10,-22,28,21);rr(x,-10,-18,20,18,3);fs(x,'#6a4a32',OUT,1.6);
  x.beginPath();x.moveTo(-46,-22);x.lineTo(-36,-40);x.lineTo(36,-40);x.lineTo(46,-22);x.closePath();fs(x,'#8a5a3e',OUT,2);x.strokeStyle='rgba(40,20,10,.3)';x.lineWidth=1.2;x.beginPath();for(let i=-30;i<36;i+=8){x.moveTo(i,-38);x.lineTo(i*1.2,-23)}x.stroke();
  for(const sx of[-56,-70]){x.beginPath();x.moveTo(sx-11,1);x.quadraticCurveTo(sx,-20,sx+11,1);x.closePath();fs(x,'#fdfaf2',OUT,1.4);x.fillStyle='rgba(150,130,190,.5)';x.beginPath();x.moveTo(sx-10,0);x.quadraticCurveTo(sx-3,-14,sx,-18);x.quadraticCurveTo(sx-3,-6,sx-2,0);x.closePath();x.fill()}x.restore();
  /* the chapel and the houses */
  const hs=sy7_HOUSES.slice().sort((a,b)=>a[1]-b[1]);let ch=false;
  for(const h of hs){if(!ch&&h[1]>392){ch=true;x.save();x.translate(770,394);rr(x,-13,-56,26,56,2);fs(x,'#f4eadc',OUT,2);x.fillStyle='rgba(50,30,70,.2)';x.fillRect(-11,-54,9,53);rr(x,-4,-45,8,12,4);fs(x,'#4a3a5a',OUT,1.4);
      x.beginPath();x.moveTo(-16,-54);x.lineTo(0,-92);x.lineTo(16,-54);x.closePath();fs(x,'#4f6a9a',OUT,2);x.fillStyle='rgba(255,170,100,.3)';poly(x,[0,-92,16,-54,6,-54]);x.fill();line(x,0,-92,0,-104,OUT,2.4);line(x,-5,-99,5,-99,OUT,2.4);x.restore()}
    sy7_cot(x,h[0],h[1],h[2],['#cc6a3c','#5a6e98','#a84a32'][h[3]],['#f7eedc','#efe2c8','#f4e6d0'][(h[0]>>3)%3],(h[0]>>2)%2===0,lx)}
  /* the quay */
  x.beginPath();x.moveTo(866,434);x.quadraticCurveTo(944,410,1020,418);x.quadraticCurveTo(1028,425,1020,434);x.quadraticCurveTo(946,426,872,452);x.closePath();fs(x,'#9a8c88',OUT,2.4);
  x.beginPath();x.moveTo(866,434);x.quadraticCurveTo(944,410,1020,418);x.lineTo(1022,424);x.quadraticCurveTo(944,417,870,441);x.closePath();x.fillStyle='#d8c6b2';x.fill();
  x.strokeStyle='rgba(50,40,50,.35)';x.lineWidth=1.2;x.beginPath();for(let i=0;i<14;i++){const t=i/14,X=870+t*150,Y=lerp(442,426,t)-Math.sin(t*Math.PI)*7;x.moveTo(X,Y);x.lineTo(X+1,Y+10)}x.stroke();
  for(const b of[[900,428],[948,418],[992,418]]){rr(x,b[0]-2.5,b[1]-6,5,7,2);fs(x,'#3a3440',OUT,1)}
  line(x,1014,422,1014,396,OUT,3.4);line(x,1014,422,1014,396,'#6a4a32',1.8);rr(x,1009,386,10,10,2);fs(x,'#ffe08a',OUT,1.4);
  /* the lighthouse on its rock, the keeper's cottage beside it */
  sy7_rock(x,1162,478,206,48,9,1);sy7_cot(x,1104,478,.48,'#a84a32','#f4e8d4',true,lx);sy7_light(x,1170,476,1.02,{lx,warm:.55,lit:1})}
function sy7_fg1(x){const R=rng(41);x.translate(80,0);
  x.beginPath();x.moveTo(990,240);x.quadraticCurveTo(1030,120,1150,96);x.quadraticCurveTo(1280,76,1450,84);x.lineTo(1450,240);x.closePath();
  x.fillStyle=sy7_vg(x,80,240,[[0,'#d8b880'],[.3,'#a8925e'],[1,'#5a5236']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke();
  for(let i=0;i<260;i++){const X=1000+R()*450,top=X<1150?96+(1150-X)*.85:96-(X-1150)*.05,Y=top+4+R()*130;x.strokeStyle=R()<.45?'#6a7a3a':R()<.5?'#a8a85a':'#e0c070';x.lineWidth=2.2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*10,Y-10,X-6+(R()-.5)*14,Y-16-R()*18);x.stroke()}
  x.save();x.translate(1220,92);rr(x,-6,-74,12,120,3);fs(x,'#8a6a4a',OUT,2.2);x.fillStyle='rgba(255,190,120,.35)';x.fillRect(1,-72,4,110);x.strokeStyle='rgba(60,40,20,.5)';x.lineWidth=1.2;x.beginPath();x.moveTo(-3,-64);x.lineTo(-2,-24);x.stroke();
  for(let k=0;k<3;k++){ell(x,0,-38+k*5,9,3.4);x.strokeStyle=OUT;x.lineWidth=3.6;x.stroke();x.strokeStyle='#d9c08a';x.lineWidth=2;x.stroke()}x.restore();
  for(let i=0;i<30;i++){const X=-80+R()*1050,Y=196+R()*44;x.strokeStyle=R()<.5?'#4a6a2a':'#8aaa48';x.lineWidth=2;x.beginPath();x.moveTo(X,Y+10);x.quadraticCurveTo(X+(R()-.5)*8,Y,X+(R()-.5)*12,Y-10-R()*10);x.stroke()}}
function sy7_s1(c,u,T){const K=STORY_ART.kit,{layer,put}=K,HZ=300,pan=u*56,z=1+u*.06;
  c.save();c.translate(800,420);c.scale(z,z);c.translate(-800,-420);
  put(c,layer('sy7a_sky',W+120,HZ+40,x=>{x.fillStyle=sy7_vg(x,0,HZ+40,[[0,'#27357a'],[.25,'#5a4c96'],[.55,'#c4688c'],[.78,'#f59a6c'],[.9,'#ffc684'],[1,'#ffe2a6']]);x.fillRect(0,0,W+120,HZ+40);
      const R=rng(3);for(let i=0;i<46;i++){x.fillStyle=`rgba(255,240,230,${R()*.55})`;ell(x,R()*(W+120),R()*110,.9,.9);x.fill()}}),-60-pan*.05,0);
  const sx=930-pan*.12,sy=lerp(236,296,u);glow(c,sx,sy,460,'255,180,110',.45);glow(c,sx,sy,170,'255,236,190',.7);c.fillStyle=sy7_rad(c,sx,sy,44,[[0,'#fffbe8'],[.7,'#ffeab0'],[1,'#ffcf78']]);ell(c,sx,sy,42,42);c.fill();
  const cl=layer('sy7a_cl',1900,280,x=>{const R=rng(17);for(let i=0;i<9;i++){const w=200+R()*220,X=140+i*200+R()*40,Y=46+R()*140;if(X+w/2>1880)continue;K.cloud(x,X,Y,w,15+R()*20,R,'#8a5c98','#ffb890')}
      for(let i=0;i<16;i++){const w=160+R()*280,X=w/2+R()*(1900-w),Y=180+R()*80;x.fillStyle=`rgba(255,${170+R()*50|0},${130+R()*40|0},${.22+R()*.3})`;ell(x,X,Y,w/2,1.6+R()*3);x.fill()}});
  const cx=-((T*6+pan*.3)%1900);c.globalAlpha=.94;put(c,cl,cx,0);put(c,cl,cx+1900,0);c.globalAlpha=1;
  put(c,layer('sy7a_far',W+120,160,x=>{const R=rng(5);K.range(x,0,640,118,[[60,64,170],[230,84,180],[410,52,150],[540,28,110]],['#7a5c98','#bd8aa8','rgba(70,40,110,.3)','rgba(70,40,110,.2)'],0,'255,190,150',R);
      for(const q of[[1080,8,70],[1170,13,60],[1340,6,50]]){x.fillStyle='#a47ca8';x.beginPath();x.moveTo(q[0]-q[2],120);x.quadraticCurveTo(q[0],120-q[1]*2,q[0]+q[2],120);x.closePath();x.fill()}}),-60-pan*.15,HZ-118);
  c.fillStyle=sy7_vg(c,HZ,H,[[0,'#ffd29a'],[.05,'#f6a684'],[.22,'#b97892'],[.5,'#6c5a94'],[1,'#34427c']]);c.fillRect(-80,HZ,W+160,H-HZ+40);c.fillStyle='rgba(255,240,200,.6)';c.fillRect(-80,HZ,W+160,1.6);
  const lp=-pan*.4;c.save();c.translate(lp,0);
  sy7_glitter(c,sx-lp,HZ+2,640,T,'#fff2c8',.95,7,120);
  sy7_waves(c,HZ+3,680,T,{rows:20,per:20,light:'#ffdcbc',dark:'#5a4a86',la:.5,da:.32,drift:5,seed:3});
  /* foam along the shore and round the rock */
  c.save();c.lineCap='round';for(let k=0;k<2;k++){const o=k?7+Math.sin(T*1.3)*3:2.5;c.beginPath();sy7_curve(c,sy7_SHORE.slice(0,11).map(p=>[p[0]+o*.5,p[1]-o*.35]),true);c.setLineDash(k?[3,14]:[10,7]);c.lineDashOffset=-T*(k?10:6);c.strokeStyle=`rgba(255,248,236,${k?.4:.7})`;c.lineWidth=k?1.6:2.4;c.stroke()}c.setLineDash([]);c.restore();
  for(let i=0;i<10;i++){const a=i/10*TAU+T*.4,x=1162+Math.cos(a)*112,y=528+Math.sin(a)*9,f=.5+.5*Math.sin(T*2+i*1.7);c.fillStyle=`rgba(255,248,236,${.6*f})`;ell(c,x,y,10+f*9,2.4);c.fill()}
  put(c,layer('sy7a_land',W+180,H,sy7_land1),-60,0);
  /* life on the land: chimney smoke, salt glinting, the rakers, the lamps */
  for(const h of sy7_HOUSES)if((h[0]>>3)%2===0)K.smoke(c,h[0]+11.5*h[2],h[1]-58*h[2],T,6,12*h[2]+4,70,'235,215,215',.35,h[0]*.01,-30);
  K.smoke(c,140+11.5*.5,342-58*.5,T,6,10,60,'235,215,215',.3,.4,-30);
  for(let i=0;i<14;i++){const f=Math.sin(T*2.4+i*2.1);if(f<.55)continue;const p=sy7_PAN((i*7)%6+.5,(i*3)%5+.5),x=p[0],y=p[1],a=(f-.55)*2.2;c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.3;c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);c.moveTo(x,y-5);c.lineTo(x,y+5);c.stroke();glow(c,x,y,8,'255,240,200',a*.6)}
  for(const w_ of[[2.5,1.95,1],[4.2,3.1,-1],[1.3,3.9,1]]){const p=sy7_PAN(w_[0],w_[1]);sy7_worker(c,p[0],p[1],.62+w_[1]*.06,T+w_[0],w_[2])}
  glow(c,1014,391,18,'255,220,140',.8);glow(c,1170,476-177*1.02,110,'255,220,140',.35+.1*Math.sin(T*2));
  /* the salt wagon going down to the sea */
  {const rd=K.road(sy7_RD1),p=rd.at(lerp(.4,.56,u)),zz=p.w/80,face=p.tx>=0?1:-1;c.save();c.translate(p.x,p.y+3);c.scale(zz,zz);c.fillStyle='rgba(30,30,20,.3)';ell(c,0,2,84,10);c.fill();c.scale(face*.85,.85);c.save();c.translate(-60,0);K.wagon(c,T*3,T);c.restore();c.save();c.translate(40,0);K.horse(c,T*5,T);c.restore();c.restore()}
  /* boats: moored in the harbour, and coming in along the sun's path */
  const D=[];D.push({y:462,f:()=>sy7_hazed(c,'f0',930,462+Math.sin(T*1.6)*1.2,.42,-1,Math.sin(T*1.2)*.03,sy7_FBOX,'',0,g=>sy7_fishboat(g,T,{band:'#b83a32',warm:.35}))});
  D.push({y:494,f:()=>sy7_hazed(c,'f1',990,494+Math.sin(T*1.4+1)*1.2,.48,1,Math.sin(T*1.1+1)*.03,sy7_FBOX,'',0,g=>sy7_fishboat(g,T+1,{coat:'#8a3a32',sailc:'#f0d6b0',warm:.35}))});
  for(let i=0;i<3;i++){const p=.1+i*.3+u*.3,e=Math.pow(p,1.2),x=lerp(906,1050,e)+(i-1)*34*e,y=lerp(306,432,e),s=lerp(.13,.6,e);
    D.push({y,f:()=>sy7_hazed(c,'f'+(i+2),x,y+Math.sin(T*1.5+i)*1.2*s,s,-1,Math.sin(T*1.3+i)*.03,sy7_FBOX,'#f6b08c',.55*(1-e),g=>sy7_fishboat(g,T+i*.7,{sailc:['#f6e8c8','#f2dcb4','#fbeee0'][i],band:['#2f6fb0','#3a8a5a','#b83a32'][i],patch:['#d79a62','#9ab0c8','#c8a0a0'][i],warm:.45}))})}
  D.sort((a,b)=>a.y-b.y);for(const d of D)d.f();
  for(let i=0;i<4;i++){const a=T*.55+i*1.6,x=1170+Math.cos(a)*(78+i*14),y=214+Math.sin(a)*22+i*8;sy7_gull(c,x,y,.42,T*7+i,-Math.sin(a)>=0?1:-1)}
  c.restore();
  put(c,layer('sy7a_fg',W+260,250,sy7_fg1),-80-pan*.9,520);
  for(let i=0;i<3;i++){const x=1420-((T*(34+i*9)+i*560)%1800),y=120+i*44+Math.sin(T*.7+i)*14,f=Math.sin(T*.9+i)>.2?T*7+i:Math.PI*.15;sy7_gull(c,x,y,1.1-i*.22,f,-1)}
  c.restore()}

/* =============== 2: black sails, and the storm with them =============== */
const sy7_FLEET=[[1250,0,0],[1130,.1,1.3],[992,.22,2.1],[836,.36,3.3],[600,.54,4.1],[290,.76,5.2]];
const sy7_FLASH=[[.33,1080,7],[.55,300,11],[.72,640,19],[.9,470,23]];
function sy7_flash(u){let f=0;for(const q of sy7_FLASH){const p=(u-q[0])/.05;if(p>=0&&p<1)f=Math.max(f,(1-p)*(p<.2?1:.55+.45*Math.cos(p*38)))}return f}
/* a rolling sea: bands of swell from the horizon down, each a lit crest over a darker trough, whitecaps where they peak */
function sy7_swell(c,y0,y1,T,o){const n=o.rows||14,R=rng(o.seed||3),Yv=v=>y0+(y1-y0)*Math.pow(v,1.6);c.lineJoin='round';
  for(let j=0;j<n;j++){const v=(j+1)/n,y=Yv(v),gap=y-Yv(j/n),A=o.amp*(.25+v*2),f=.011/(.35+v),ph=R()*TAU,sp=o.sp*(.6+v*.8);
    const Y=X=>y+Math.sin(X*f+T*sp+ph)*A+Math.sin(X*f*2.3-T*sp*1.3+ph*2)*A*.35;
    c.beginPath();c.moveTo(-100,y+A*2+gap*3);for(let X=-100;X<=1380;X+=16)c.lineTo(X,Y(X));c.lineTo(1380,y+A*2+gap*3);c.closePath();
    const cv=k=>Array.isArray(o[k])?sy7_mix(o[k][0],o[k][1],v):o[k];c.fillStyle=sy7_vg(c,y-A*1.3,y+A+gap*1.2,[[0,cv('top')],[.3,cv('mid')],[1,cv('bot')]]);c.fill();
    c.beginPath();let on=false;for(let X=-100;X<=1380;X+=8){const s=-Math.sin(X*f+T*sp+ph)+.5*Math.sin(X*.0031+j*1.7);if(s>-.15){on?c.lineTo(X,Y(X)):c.moveTo(X,Y(X));on=true}else on=false}c.strokeStyle=o.line;c.globalAlpha=o.la*(.4+v*.6)*(o.fade?1-o.fade*v*v:1);c.lineWidth=.8+v*1.4;c.stroke();c.globalAlpha=1;
    if(o.foam>0){c.fillStyle=o.foamc;for(let X=-100;X<=1380;X+=7){const s=-Math.sin(X*f+T*sp+ph);if(s<.8)continue;c.globalAlpha=Math.min(1,(s-.8)*5*o.foam)*(.45+v*.4)*(o.fade?1-o.fade*v*v:1);ell(c,X,Y(X)-.5,2+v*7,.8+v*2);c.fill()}c.globalAlpha=1}}}
/* one coil of the serpent breaking the water: an arch r wide each side and h high over the waterline y, th thick; k 0..1 how far up */
const sy7_SC={dk:'#1d4a47',md:'#2f7464',lt:'#62b89c',bl:'#e2d296',fin:'#b6413a',fin2:'#7a2426'};
function sy7_coil(c,x,y,r,h,th,k,T){const hh=h*k-th*.2;if(hh<=0){c.strokeStyle='rgba(225,235,240,.4)';c.lineWidth=1.6;for(let i=0;i<2;i++){ell(c,x,y,r*(.5+i*.4)+Math.sin(T*2+i)*3,r*(.08+i*.05));c.stroke()}return}
  c.save();c.beginPath();c.rect(x-r-th*3,y-h-th*4,r*2+th*6,h+th*4);c.clip();
  const arc=(dr,dh,a0,a1)=>{c.beginPath();c.ellipse(x,y,Math.max(1,r+dr),Math.max(1,hh+dh),0,a0||Math.PI,a1||TAU)};
  {const O=(a,R)=>[x+Math.cos(a)*(r+R),y+Math.sin(a)*(hh+R)],A0=Math.PI+.62,A1=TAU-.62,n=5;c.beginPath();let p=O(A0,th*.3);c.moveTo(p[0],p[1]);
    for(let i=0;i<=n;i++){const a=lerp(A0,A1,i/n),t=O(a,th*(1.05+.12*Math.sin(i*2.1))),b=O(Math.min(A1,a+(A1-A0)/n*.5),th*.62);c.lineTo(t[0],t[1]);if(i<n)c.lineTo(b[0],b[1])}
    p=O(A1,th*.3);c.lineTo(p[0],p[1]);c.closePath();fs(c,sy7_SC.fin,OUT,1.8);for(let i=0;i<=n;i++){const a=lerp(A0,A1,i/n),t=O(a,th*(1.05+.12*Math.sin(i*2.1))),b=O(a,th*.3);line(c,b[0],b[1],t[0],t[1],sy7_SC.fin2,1.8)}}
  arc(0,0);c.strokeStyle=OUT;c.lineWidth=th+4.6;c.stroke();c.strokeStyle=sy7_SC.dk;c.lineWidth=th;c.stroke();
  c.save();c.translate(0,-th*.12);arc(0,0,Math.PI+.15,TAU-.15);c.strokeStyle=sy7_SC.md;c.lineWidth=th*.62;c.stroke();c.restore();
  c.save();c.translate(0,-th*.28);arc(0,0,Math.PI+.5,TAU-.5);c.strokeStyle=sy7_SC.lt;c.lineWidth=th*.18;c.stroke();c.restore();
  arc(-th*.36,-th*.36);c.strokeStyle=sy7_SC.bl;c.lineWidth=th*.24;c.stroke();
  c.strokeStyle='rgba(120,100,60,.6)';c.lineWidth=1.1;for(let a=Math.PI+.2;a<TAU-.1;a+=.2){const ix=x+Math.cos(a)*(r-th*.22),iy=y+Math.sin(a)*(hh-th*.22),jx=x+Math.cos(a)*(r-th*.47),jy=y+Math.sin(a)*(hh-th*.47);c.beginPath();c.moveTo(ix,iy);c.lineTo(jx,jy);c.stroke()}
  c.fillStyle='rgba(10,30,30,.35)';for(let a=Math.PI+.35;a<TAU-.3;a+=.32){ell(c,x+Math.cos(a)*(r+th*.05),y+Math.sin(a)*(hh+th*.05),th*.12,th*.08);c.fill()}
  c.restore();
  c.fillStyle='rgba(232,242,244,.85)';for(const sd of[-1,1]){ell(c,x+sd*r,y,th*.9+3,th*.22+1.4);c.fill()}
  if(k<.95)for(let i=0;i<6;i++){const ph=(T*1.4+i/6)%1;c.fillStyle=`rgba(225,238,242,${(1-ph)*.75})`;ell(c,x+(i-2.5)*r*.3,y-hh*(1-ph*.7)-th*.4+ph*12,1.5,2.8);c.fill()}}
/* the serpent's neck from the water at (x0,y0) to its head at (hx,hy): th thickness, jaw 0..1, f 1 faces right; nothing below y0 is drawn */
function sy7_serpent(c,x0,y0,hx,hy,th,jaw,T,f){const c1=[x0+f*th*1.6,y0-(y0-hy)*.6],c2=[hx-f*th*2.6,hy+(y0-hy)*.42],N=26,P=[];
  for(let i=0;i<=N;i++){const t=i/N,m=1-t,x=m*m*m*x0+3*m*m*t*c1[0]+3*m*t*t*c2[0]+t*t*t*hx,y=m*m*m*y0+3*m*m*t*c1[1]+3*m*t*t*c2[1]+t*t*t*hy;P.push([x,y])}
  const nrm=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});
  const pl=(off,w,col,i0,i1)=>{c.beginPath();for(let i=i0||0;i<=(i1==null?N:i1);i++){const p=P[i],n=nrm[i],tw=th*(1-.18*i/N);const x=p[0]+n[0]*off*tw,y=p[1]+n[1]*off*tw;i===(i0||0)?c.moveTo(x,y):c.lineTo(x,y)}c.strokeStyle=col;c.lineWidth=w;c.stroke()};
  c.save();c.beginPath();c.rect(-200,-400,W+400,y0+400);c.clip();c.lineCap='round';c.lineJoin='round';
  const bs=-f;for(let i=2;i<N-1;i+=2){const p=P[i],n=nrm[i],tw=th*(1-.18*i/N),bx=p[0]+n[0]*bs*tw*.4,by=p[1]+n[1]*bs*tw*.4,dx=P[i+1][0]-P[i-1][0],dy=P[i+1][1]-P[i-1][1],l=Math.hypot(dx,dy)||1;
    poly(c,[bx-dx/l*tw*.4,by-dy/l*tw*.4,bx+n[0]*bs*tw*.95+dx/l*tw*.2,by+n[1]*bs*tw*.95+dy/l*tw*.2,bx+dx/l*tw*.4,by+dy/l*tw*.4]);fs(c,sy7_SC.fin,OUT,1.6)}
  pl(0,th+5,OUT);pl(0,th,sy7_SC.dk);pl(-f*.08,th*.66,sy7_SC.md);pl(-f*.26,th*.18,sy7_SC.lt,2,N-2);pl(f*.3,th*.28,sy7_SC.bl,0,N-1);
  c.strokeStyle='rgba(120,100,60,.6)';c.lineWidth=1.2;for(let i=1;i<N-1;i++){const p=P[i],n=nrm[i],tw=th*(1-.18*i/N);c.beginPath();c.moveTo(p[0]+n[0]*f*tw*.18,p[1]+n[1]*f*tw*.18);c.lineTo(p[0]+n[0]*f*tw*.44,p[1]+n[1]*f*tw*.44);c.stroke()}
  c.fillStyle='rgba(10,30,30,.35)';for(let i=2;i<N-2;i+=2){const p=P[i],n=nrm[i],tw=th*(1-.18*i/N);ell(c,p[0]-n[0]*f*tw*.12,p[1]-n[1]*f*tw*.12,tw*.1,tw*.07);c.fill()}
  /* the head */
  const sc=th/30,ja=jaw*.62;c.save();c.translate(hx,hy);c.scale(f*sc,sc);c.rotate(-.12+Math.sin(T*1.3)*.05-jaw*.22);
  c.beginPath();c.moveTo(-6,-16);c.lineTo(-60,-54);c.quadraticCurveTo(-50,-36,-66,-24);c.quadraticCurveTo(-46,-16,-62,0);c.quadraticCurveTo(-42,2,-48,18);c.lineTo(-8,8);c.closePath();fs(c,sy7_SC.fin,OUT,2.4);
  for(const q of[[-58,-50],[-62,-22],[-58,-1],[-46,16]])line(c,-10,-4,q[0],q[1],sy7_SC.fin2,2.2);
  c.save();c.translate(-2,8);const jt=[76*Math.cos(ja)+4*Math.sin(ja),76*Math.sin(ja)-4*Math.cos(ja)];poly(c,[0,-4,82,-9,jt[0],jt[1]]);c.fillStyle='#5a1418';c.fill();
  c.fillStyle='#a8384a';ell(c,30,8+ja*30,18,5);c.fill();
  c.rotate(ja);c.beginPath();c.moveTo(0,-2);c.lineTo(76,-4);c.quadraticCurveTo(84,2,76,8);c.quadraticCurveTo(36,16,-6,12);c.closePath();fs(c,sy7_SC.md,OUT,2.2);
  c.fillStyle=sy7_SC.bl;c.beginPath();c.moveTo(4,9);c.quadraticCurveTo(40,13,72,6);c.quadraticCurveTo(40,16,4,12);c.closePath();c.fill();
  for(let tx=14;tx<70;tx+=9){poly(c,[tx,-3,tx+3.5,-11,tx+7,-3]);fs(c,'#f4ecd8',OUT,1)}c.restore();
  for(let tx=14;tx<80;tx+=9){poly(c,[tx,2,tx+3.5,11,tx+7,2]);fs(c,'#f4ecd8',OUT,1)}
  const head=()=>{c.beginPath();c.moveTo(-14,10);c.quadraticCurveTo(-18,-14,4,-22);c.quadraticCurveTo(24,-30,46,-20);c.lineTo(78,-12);c.quadraticCurveTo(90,-9,88,-1);c.lineTo(80,3);c.lineTo(-2,10);c.closePath()};
  head();c.fillStyle=sy7_SC.md;c.fill();c.save();head();c.clip();c.fillStyle=sy7_SC.dk;c.beginPath();c.moveTo(-20,-30);c.quadraticCurveTo(30,-30,90,-14);c.lineTo(90,-6);c.quadraticCurveTo(30,-18,-20,-14);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.22)';ell(c,30,-18,30,4);c.fill();c.fillStyle=sy7_SC.bl;c.fillRect(-20,4,110,8);c.fillStyle='rgba(10,30,30,.35)';for(const sp of[[12,-14],[24,-8],[52,-10],[62,-6],[6,-4]]){ell(c,sp[0],sp[1],2.6,1.8);c.fill()}c.restore();head();c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();
  c.beginPath();c.moveTo(8,-22);c.quadraticCurveTo(-14,-40,-38,-38);c.quadraticCurveTo(-16,-30,-2,-16);c.closePath();fs(c,'#ece2c8',OUT,1.8);
  c.beginPath();c.moveTo(22,-24);c.quadraticCurveTo(36,-30,48,-21);c.lineTo(46,-16);c.quadraticCurveTo(34,-22,22,-18);c.closePath();fs(c,sy7_SC.dk,OUT,1.6);
  ell(c,36,-13,7,5);fs(c,'#ffe066',OUT,1.6);c.fillStyle=OUT;ell(c,37,-13,1.6,4.2);c.fill();glow(c,36,-13,26,'255,220,90',.6);
  c.fillStyle=OUT;ell(c,80,-8,2.6,1.6);c.fill();c.restore();c.restore();
  c.fillStyle='rgba(232,242,244,.85)';ell(c,x0+f*th*.3,y0,th*1.3,th*.26);c.fill()}
function sy7_s2(c,u,T){const K=STORY_ART.kit,{layer,put}=K,HZ=330,st=sy7_sm((u-.06)/.6),fl=sy7_flash(u),z=1+u*.05,mix=(a,b)=>sy7_mix(a,b,st);
  c.save();c.translate(700,420);c.scale(z,z);c.rotate(Math.sin(T*.7)*.004*(1+st));c.translate(-700,-420);
  /* the sky closing from dusk to storm */
  put(c,layer('sy7b_dusk',W+120,HZ+30,x=>{x.fillStyle=sy7_vg(x,0,HZ+30,[[0,'#1c1e4e'],[.35,'#4a3a72'],[.7,'#b85a7a'],[.92,'#f08a5c'],[1,'#ffb478']]);x.fillRect(0,0,W+120,HZ+30);const R=rng(9);for(let i=0;i<70;i++){x.fillStyle=`rgba(255,240,240,${R()*.6})`;ell(x,R()*(W+120),R()*170,.9,.9);x.fill()}}),-60,0);
  if(st>0){c.globalAlpha=st;put(c,layer('sy7b_stormsky',W+120,HZ+30,x=>{x.fillStyle=sy7_vg(x,0,HZ+30,[[0,'#0a0e14'],[.45,'#1a242c'],[.8,'#3a4a48'],[.93,'#7a8c80'],[1,'#a4b2a2']]);x.fillRect(0,0,W+120,HZ+30)}),-60,0);c.globalAlpha=1}
  glow(c,1000,HZ,380,'255,140,90',.5*(1-st));
  if(st<1){const cl=layer('sy7b_dcl',1900,260,x=>{const R=rng(21);for(let i=0;i<8;i++){const w=220+R()*240,X=160+i*210;if(X+w/2>1880)continue;K.cloud(x,X,60+R()*150,w,16+R()*16,R,'#5a3a72','#ff9a7a')}});
    const cx=-((T*8)%1900);c.globalAlpha=1-st;put(c,cl,cx,0);put(c,cl,cx+1900,0);c.globalAlpha=1}
  /* the storm front rolling in over the fleet */
  const sy=lerp(-330,-40,st);{const sl=layer('sy7b_storm',2000,360,x=>{const R=rng(33);for(let i=0;i<20;i++){const w=260+R()*300,X=w/2+R()*(2000-w),Y=90+R()*190;K.cloud(x,X,Y,w,50+R()*40,R,'#3e4a54','#141a20','rgba(8,10,14,.8)')}
      });
    const sx=-((T*14)%2000);c.globalAlpha=Math.min(1,st*1.6);put(c,sl,sx,sy);put(c,sl,sx+2000,sy);c.globalAlpha=1;
    for(let i=0;i<3;i++){const f=Math.sin(T*3.1+i*2.3)*Math.sin(T*1.7+i);if(f>.7&&st>.3)glow(c,200+i*420,sy+200,160,'180,200,255',(f-.7)*1.6*st)}
    for(let i=0;i<5;i++){const x=((i*330-T*20)%1700+1700)%1700-200,top=sy+220,h=HZ-top+30;if(h<20)continue;c.globalAlpha=.42*st;c.drawImage(K.puff('70,82,92'),x-80,top,160,h);c.globalAlpha=.16*st;c.strokeStyle='#a8b8c4';c.lineWidth=1.2;c.beginPath();for(let k=0;k<9;k++){const X=x-50+k*12;c.moveTo(X,top+40+(k%3)*12);c.lineTo(X-h*.12,HZ)}c.stroke();c.globalAlpha=1}}
  for(const q of sy7_FLASH){const p=(u-q[0])/.05;if(p>=0&&p<1)sy7_bolt(c,q[1],sy+230,HZ,q[2],1-p*.7)}
  /* a far headland with the lighthouse, its lamp lit and turning */
  put(c,layer('sy7b_head',420,120,x=>{x.beginPath();x.moveTo(0,120);x.lineTo(0,62);x.quadraticCurveTo(90,40,190,58);x.quadraticCurveTo(260,70,300,92);x.quadraticCurveTo(330,104,420,108);x.lineTo(420,120);x.closePath();x.fillStyle=sy7_vg(x,40,120,[[0,'#3a3048'],[1,'#1e1a28']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke()}),-60,HZ-110);
  sy7_light(c,90,HZ-58,.34,{lx:1,lit:clamp((u-.12)*4,0,1),warm:.4*(1-st),night:true});
  {const lit=clamp((u-.12)*4,0,1),a=T*1.3,lx_=90,ly=HZ-58-177*.34;if(lit>0){c.save();c.globalCompositeOperation='lighter';const dx=Math.cos(a),dy=Math.sin(a)*.25,L=900,wd=.1;c.fillStyle=sy7_lin(c,lx_,ly,lx_+dx*L,ly+dy*L,[[0,`rgba(255,236,170,${.3*lit*(.4+.6*Math.max(0,dx))})`],[1,'rgba(255,236,170,0)']]);
    c.beginPath();c.moveTo(lx_,ly);c.lineTo(lx_+(dx-dy*wd*4)*L,ly+(dy+dx*wd)*L);c.lineTo(lx_+(dx+dy*wd*4)*L,ly+(dy-dx*wd)*L);c.closePath();c.fill();c.restore();glow(c,lx_,ly,30,'255,226,150',.9*lit)}}
  /* the sea */
  c.fillStyle=sy7_vg(c,HZ,H,[[0,mix('#e0886c','#8a9a8c')],[.1,mix('#9a5a7a','#3e5250')],[.45,mix('#40386a','#1e2e34')],[1,mix('#1c1e40','#0a141a')]]);c.fillRect(-80,HZ,W+160,H-HZ+40);
  c.fillStyle=`rgba(255,220,180,${.5*(1-st)})`;c.fillRect(-80,HZ,W+160,1.6);
  sy7_swell(c,HZ+2,H+80,T,{rows:15,amp:2.2+2.4*st,sp:.8+.9*st,top:[mix('#f0a898','#93a49a'),mix('#7a4a80','#3a5256')],mid:[mix('#c07890','#5a7270'),mix('#3a2e62','#1a2c32')],bot:[mix('#8a5a86','#3a4e50'),mix('#1c1c42','#08121a')],line:mix('#ffc8a8','#d4e2de'),la:.5+.2*st,foam:st,foamc:'#e6eeec',seed:5,fade:.55});
  sy7_glitter(c,1000,HZ+2,560,T,'#ffd2a8',.75*(1-st),11,80);
  if(st<1)sy7_waves(c,HZ+3,700,T,{rows:16,per:16,light:'#ffd4bc',dark:'#3a2a5a',la:.4*(1-st),da:.28*(1-st),drift:-6,seed:12});
  /* the fleet, the serpent among it */
  const D=[],tint=mix('#c87888','#5a6a64'),row=T*2.6,NB=[1030-u*30,488];
  sy7_FLEET.forEach((b,i)=>{const d=b[1]+u*.08,y=HZ+8+Math.pow(d,1.5)*270,s=.13+d*.95,x=b[0]-u*(30+120*b[1]),rk=Math.sin(T*1.3+b[2])*.035*(1+1.6*st),bob=Math.sin(T*1.7+b[2])*2.4*s*(1+2*st);
    D.push({y,f:()=>{sy7_hazed(c,'b'+i,x,y+bob,s,-1,rk,sy7_LBOX,tint,.8*Math.pow(1-d,1.6),g=>sy7_longboat(g,T+i,{row:row+b[2]*.2,sea:'rgba(230,240,240,.7)'}));
      c.fillStyle=`rgba(230,240,240,${.4+.3*st})`;ell(c,x-125*s,y+bob,20*s,3.4*s);c.fill();ell(c,x,y+bob+1,120*s,2.4*s);c.fill();
      c.strokeStyle=`rgba(230,240,240,${.3+.15*st})`;c.lineWidth=Math.max(1,2.2*s);c.beginPath();c.moveTo(x+112*s,y+bob+1);c.quadraticCurveTo(x+190*s,y+bob-2*s,x+290*s,y+bob-7*s);c.moveTo(x+112*s,y+bob+3);c.quadraticCurveTo(x+190*s,y+bob+8*s,x+290*s,y+bob+16*s);c.stroke()}})});
  for(let i=0;i<3;i++){const d=.6-i*.03,y=HZ+8+Math.pow(d,1.5)*270,x=NB[0]-130-i*118,k=.22+.78*Math.max(0,Math.sin(T*1.6-i*1.1+1)),s=1-i*.08;
    D.push({y:y+1,f:()=>sy7_coil(c,x,y,40*s,48*s,30*s,k,T)})}
  {const e=sy7_sm((u-.34)/.32),jaw=sy7_sm((u-.66)/.07)*(1-sy7_sm((u-.92)/.08)),hx=lerp(NB[0]+20,880,e)+Math.sin(T*1.1)*10*e,hy=lerp(NB[1]+80,196,e)+Math.sin(T*1.6)*6*e;
    D.push({y:NB[1]+2,f:()=>{if(e<=.02){for(let i=0;i<3;i++){c.strokeStyle=`rgba(230,240,240,${.3+.2*Math.sin(T*3+i)})`;c.lineWidth=2;ell(c,NB[0],NB[1],30+i*18+Math.sin(T*2+i)*4,5+i*3);c.stroke()}return}
      sy7_serpent(c,NB[0],NB[1],hx,hy,50,jaw,T,-1);
      for(let i=0;i<18;i++){const ph=(T*.7+i/18)%1,t=(i%9)/9,x=lerp(NB[0],hx,t)+Math.sin(i*3.1)*30,y=lerp(NB[1],hy,t)+ph*140;if(y>NB[1])continue;c.fillStyle=`rgba(220,236,240,${(1-ph)*.75*e})`;ell(c,x,y,1.8,4);c.fill()}
      for(let i=0;i<6;i++){const ph=(T*.9+i/6)%1;c.globalAlpha=(1-ph)*.6;c.drawImage(K.puff('220,230,235'),NB[0]-60+i*20-30*ph,NB[1]-14-ph*36,50+ph*50,28+ph*24);c.globalAlpha=1}}})}
  D.sort((a,b)=>a.y-b.y);for(const d of D)d.f();
  /* rocks at our feet, the sea breaking on them */
  put(c,layer('sy7b_fg',W+160,200,x=>{x.translate(80,-560);const C=['#3a4450','#5a6672','#1c2228','#1a2a26'];sy7_rock(x,40,632,320,88,4,1,C);sy7_rock(x,1250,650,300,80,6,-1,C)}),-80,560);
  for(const q of[[180,628,0],[1120,640,1.7]]){const ph=(T*.45+q[2])%1.6;if(ph<1){const e=ease.out(ph),g=.45+.45*st;c.globalAlpha=(1-ph)*g*.7;for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.4,r=10+e*(40+30*st);c.drawImage(K.puff('225,235,240'),q[0]+Math.cos(a)*r-18,q[1]+Math.sin(a)*r-18,36,36)}c.globalAlpha=1;
    for(let i=0;i<16;i++){const a=-Math.PI/2+(i/15-.5)*2.2,v=60+(i*37)%50,x=q[0]+Math.cos(a)*v*ph*1.4,y=q[1]+Math.sin(a)*v*ph*1.6+ph*ph*120;c.fillStyle=`rgba(230,240,244,${(1-ph)*g})`;ell(c,x,y,2.2,2.2);c.fill()}}}
  sy7_rain(c,T,Math.round(170*sy7_sm((u-.25)/.4)),.32,4);
  c.restore();
  if(fl>0){c.fillStyle=`rgba(210,222,255,${.3*fl})`;c.fillRect(0,0,W,H)}
  c.fillStyle=sy7_vg(c,0,H,[[0,`rgba(6,10,16,${.3*st})`],[.5,`rgba(6,10,16,${.05*st})`],[1,`rgba(6,10,16,${.3*st})`]]);c.fillRect(0,0,W,H)}

/* =============== 3: night, fog, and the shore to hold =============== */
const sy7_GROUND=[[330,436,1.05,1,-.05],[806,450,1.1,-1,.05]];  /* the grounded longboats: x, y, scale, facing, tilt */
const sy7_RAID=[];{const R=rng(57);for(let i=0;i<16;i++)sy7_RAID.push({b:i%2,o:(i*.618)%1,dx:(R()-.5)*150,ex:(R()-.5)*320,type:['gnaw','skirm','torch','gnaw','shield','skirm','torch','brute'][i%8]})}
function sy7_shoreY(x){return 430+Math.sin(x*.006+1)*10+Math.sin(x*.017)*4}
/* where each raider is this frame: leaping from the boat into the surf, then running up the beach toward the dunes */
function sy7_raiders(T){return sy7_RAID.map(r=>{const g=sy7_GROUND[r.b],p=((T/3.2)+r.o)%1,sx=g[0]+r.dx*g[2]*.8,sy=g[1]-30*g[2],lx=sx+g[3]*26+r.ex*.08,ly=sy7_shoreY(lx)+18,face=r.ex>=0?1:-1;
  if(p<.16){const k=p/.16;return{r,k,leap:true,x:lerp(sx,lx,k),y:lerp(sy,ly,k)-Math.sin(k*Math.PI)*54,s:g[2]*1.3,face,a:1,lx,ly}}
  const k=(p-.16)/.84;return{r,k,leap:false,x:lerp(lx,lx+r.ex,k),y:lerp(ly,712,k),s:lerp(g[2]*1.3,2.5,k),face,a:1-sy7_sm((k-.86)/.12),lx,ly}})}
const sy7_TBOX=[-90,-200,180,230];
function sy7_s3(c,u,T){const K=STORY_ART.kit,{layer,put}=K,HZ=214,z=1+u*.06;
  c.save();c.translate(640,380);c.scale(z,z);c.translate(-640,-380);
  put(c,layer('sy7c_sky',W+120,HZ+40,x=>{x.fillStyle=sy7_vg(x,0,HZ+40,[[0,'#0a1424'],[.5,'#18284a'],[.88,'#344a72'],[1,'#4a5e84']]);x.fillRect(0,0,W+120,HZ+40);const R=rng(12);
      for(let i=0;i<130;i++){x.fillStyle=`rgba(230,236,255,${R()*.8})`;ell(x,R()*(W+120),R()*170,.9+R()*.5,.9+R()*.5);x.fill()}}),-60,0);
  glow(c,230,86,260,'170,190,240',.35);glow(c,230,86,60,'220,230,255',.5);c.strokeStyle='rgba(200,215,255,.18)';c.lineWidth=6;ell(c,230,86,64,64);c.stroke();c.fillStyle=sy7_rad(c,222,80,26,[[0,'#ffffff'],[1,'#d8def0']]);ell(c,230,86,24,24);c.fill();c.fillStyle='rgba(160,172,205,.55)';ell(c,238,80,6,5);c.fill();ell(c,222,95,4.4,3.4);c.fill();ell(c,224,78,3,2.4);c.fill();
  sy7_fog(c,96,10,T,9,3,'110,125,160',.5,17,300);
  /* the sea under the fog */
  c.fillStyle=sy7_vg(c,HZ,470,[[0,'#3a4e74'],[.12,'#22344e'],[1,'#122036']]);c.fillRect(-80,HZ,W+160,300);
  sy7_waves(c,HZ+3,460,T,{rows:14,per:16,light:'#9ab0d8',dark:'#06101c',la:.45,da:.45,drift:-6,seed:9});
  /* the lighthouse and its beam: behind the tower when it points away */
  const LX=1010,LY=298,LS=.96,lmx=LX,lmy=LY-177*LS,ph=T*.9+.6,bdx=Math.cos(ph),bdy=Math.sin(ph),front=bdy>0;
  const beamPath=(L,sw)=>{const dx=bdx,dy=bdy*.34,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,len=L*(.35+.65*l);c.beginPath();c.moveTo(lmx-uy*6,lmy+ux*6);c.lineTo(lmx+ux*len-uy*len*sw,lmy+uy*len+ux*len*sw);c.lineTo(lmx+ux*len+uy*len*sw,lmy+uy*len-ux*len*sw);c.lineTo(lmx+uy*6,lmy-ux*6);c.closePath();return{ux,uy,len}};
  const beam=a=>{const sw=.07+.12*Math.max(0,bdy);c.save();const b=beamPath(1800,sw);c.globalCompositeOperation='lighter';c.fillStyle=sy7_lin(c,lmx,lmy,lmx+b.ux*b.len,lmy+b.uy*b.len,[[0,`rgba(255,240,190,${a})`],[.3,`rgba(255,240,190,${a*.4})`],[1,'rgba(255,240,190,0)']]);c.fill();
    beamPath(1800,sw*.35);c.fillStyle=sy7_lin(c,lmx,lmy,lmx+b.ux*b.len,lmy+b.uy*b.len,[[0,`rgba(255,250,225,${a*.8})`],[.5,'rgba(255,250,225,0)']]);c.fill();c.restore()};
  if(!front)beam(.5);
  /* the boats still coming in, the rock */
  sy7_hazed(c,'n0',860-u*40,262,.3,1,Math.sin(T*1.2)*.03,sy7_LBOX,'#3a4e74',.7,g=>sy7_longboat(g,T,{row:T*2.6}));
  sy7_hazed(c,'n1',560-u*36,338+u*8,.56,1,Math.sin(T*1.3+1)*.03,sy7_LBOX,'#3a4e74',.45,g=>sy7_longboat(g,T+1,{row:T*2.6+1,sea:'rgba(200,215,235,.6)'}));
  /* the beach */
  put(c,layer('sy7c_beach',W+160,330,x=>{x.translate(80,-400);const R=rng(31);x.beginPath();x.moveTo(-90,760);for(let X=-90;X<=1370;X+=10)x.lineTo(X,sy7_shoreY(X));x.lineTo(1370,760);x.closePath();
      x.fillStyle=sy7_vg(x,420,640,[[0,'#7e7a78'],[.08,'#a89c90'],[.5,'#cab89a'],[1,'#a8946e']]);x.fill();
      x.beginPath();for(let X=-90;X<=1370;X+=10)X===-90?x.moveTo(X,sy7_shoreY(X)+5):x.lineTo(X,sy7_shoreY(X)+5);x.strokeStyle='rgba(60,60,70,.5)';x.lineWidth=8;x.stroke();
      for(let i=0;i<600;i++){const X=R()*1460-90,Y=sy7_shoreY(X)+12+R()*200;x.fillStyle=R()<.5?'rgba(90,80,70,.35)':'rgba(240,230,210,.35)';ell(x,X,Y,1+R()*1.6,.7+R());x.fill()}
      for(let i=0;i<7;i++){const X=R()*1300,Y=sy7_shoreY(X)+40+R()*110,L=40+R()*40,a=(R()-.5)*.5;x.save();x.translate(X,Y);x.rotate(a);x.lineCap='round';for(const q of[[9,OUT],[6,'#7a6448']]){x.strokeStyle=q[1];x.lineWidth=q[0];x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(L*.5,-4,L,0);x.moveTo(L*.6,-2);x.lineTo(L*.75,-12);x.stroke()}x.strokeStyle='#b09a78';x.lineWidth=1.6;x.beginPath();x.moveTo(3,-2);x.quadraticCurveTo(L*.5,-5.5,L-3,-2);x.stroke();x.fillStyle='#4a3a2a';ell(x,L*.3,-1,2,1.4);x.fill();x.restore()}
      for(let i=0;i<10;i++){const X=R()*1400-60,Y=sy7_shoreY(X)+40+R()*140,r=4+R()*7;poly(x,[X-r,Y,X-r*.7,Y-r*.8,X+r*.3,Y-r,X+r,Y-r*.3,X+r,Y]);fs(x,'#8a8690',OUT,1.6);x.fillStyle='#b4b0ba';poly(x,[X-r*.7,Y-r*.8,X+r*.3,Y-r,X+r*.2,Y-r*.5,X-r*.5,Y-r*.45]);x.fill()}}),-80,400);
  /* the surf running up the sand */
  for(let k=0;k<3;k++){const ph2=(T*.22+k/3)%1,o=-8+ph2*30,a=Math.sin(ph2*Math.PI);c.beginPath();for(let X=-60;X<=1340;X+=12){const y=sy7_shoreY(X)+o+Math.sin(X*.05+T+k)*2.4;X===-60?c.moveTo(X,y):c.lineTo(X,y)}
    c.strokeStyle=`rgba(225,235,245,${.6*a})`;c.lineWidth=3;c.stroke();c.strokeStyle=`rgba(225,235,245,${.25*a})`;c.lineWidth=10;c.stroke()}
  /* the grounded longboats and the raiders leaping from them */
  const RS=sy7_raiders(T),D=[];sy7_GROUND.forEach((g,i)=>{D.push({y:g[1],f:()=>{sy7_hazed(c,'g'+i,g[0],g[1],g[2],g[3],g[4]+Math.sin(T*.9+i)*.01,sy7_LBOX,'#1a2a40',.12,q=>sy7_longboat(q,T+i*3,{oars:false,sail:i?1:0,belly:.25,wl:10,crew:false}));
    for(let k=0;k<4;k++){const p=(T*.5+k*.25+i*.1)%1;c.strokeStyle=`rgba(225,235,245,${(1-p)*.6})`;c.lineWidth=2;ell(c,g[0],g[1]+6,(120+p*60)*g[2],(8+p*10)*g[2]);c.stroke()}}})});
  for(const q of RS){D.push({y:q.leap?q.ly-1:q.y,f:()=>{if(!q.leap&&q.k<.12){const e=q.k/.12;for(let i=0;i<7;i++){c.fillStyle=`rgba(225,235,245,${(1-e)*.8})`;ell(c,q.lx+(i-3)*9,q.ly-e*34*Math.abs(Math.sin(i*1.7))-4,2,2.8);c.fill()}c.strokeStyle=`rgba(225,235,245,${(1-e)*.7})`;c.lineWidth=2;ell(c,q.lx,q.ly+2,14+e*40,4+e*8);c.stroke()}
    if(q.a<=0)return;c.save();c.globalAlpha=q.a;c.translate(q.x,q.y);if(q.leap)c.rotate((q.k-.5)*.5*q.face);else{c.fillStyle='rgba(0,0,0,.3)';ell(c,0,2,14*q.s,4*q.s);c.fill()}c.scale(q.s*q.face,q.s);
    ENEMY_ART[q.r.type](c,q.leap?1.2:T*11+q.r.o*9,q.leap?.4:0,T+q.r.o*9,{});c.restore()}})}
  D.sort((a,b)=>a.y-b.y);for(const d of D)d.f();
  /* night over it all */
  c.fillStyle=sy7_vg(c,0,H,[[0,'rgba(6,10,30,.5)'],[.5,'rgba(8,14,36,.42)'],[1,'rgba(8,14,36,.5)']]);c.fillRect(-100,-100,W+200,H+200);
  /* the fog, and what the beam finds in it */
  const fogs=(col,m)=>{sy7_fog(c,HZ+14,34,T,8,10,col,.55*m,3,640);sy7_fog(c,HZ+70,50,T,12,10,col,.5*m,5,560);sy7_fog(c,HZ+150,40,T,15,9,col,.45*m,7,520);sy7_fog(c,424,24,T,18,8,col,.34*m,11,460)};
  fogs('80,96,130',1);
  /* the lighthouse stands clear of the fog */
  sy7_hazed(c,'lh',LX,LY,1,1,0,[-136,-246,272,320],'#121c38',.36,g=>{sy7_rock(g,-6,2,210,58,9,-1,['#6a6478','#8e88a0','#3a3446','#1e2e2a']);sy7_cot(g,-60,4,.5,'#a84a32','#e8dcc8',true,-1);sy7_light(g,0,0,LS,{lx:-1,lit:1,night:true})});
  for(let i=0;i<9;i++){const a=i/9*TAU+T*.4,x=LX-6+Math.cos(a)*116,y=LY+60+Math.sin(a)*8,f=.5+.5*Math.sin(T*2+i*1.7);c.fillStyle=`rgba(200,215,235,${.45*f})`;ell(c,x,y,10+f*8,2.2);c.fill()}
  sy7_fog(c,LY+62,14,T,14,5,'80,96,130',.4,19,360);
  if(front){beam(.62*(.45+.55*bdy));c.save();beamPath(1800,.07+.12*bdy);c.clip();c.globalCompositeOperation='lighter';fogs('130,120,90',1.2);c.restore();
    sy7_glitter(c,lmx-bdx*60,LY+64,sy7_shoreY(lmx)-4,T,'#fff0c0',.8*bdy,21,60)}
  glow(c,lmx,lmy,80+60*Math.max(0,bdy),'255,230,150',.8);if(bdy>.8){const f=(bdy-.8)/.2;glow(c,lmx,lmy,300*f,'255,240,200',.55*f);c.fillStyle=`rgba(255,246,220,${.5*f})`;ell(c,lmx,lmy,260*f,2.4);c.fill()}
  c.fillStyle='#fff8e0';ell(c,lmx,lmy,5,7);c.fill();
  /* firelight: torches on the sand */
  for(const q of RS){if(q.r.type!=='torch'||q.a<=0)continue;const s=q.s;glow(c,q.x+q.face*12*s,q.y-34*s,34*s,'255,150,60',.75*q.a);if(!q.leap)glow(c,q.x,q.y,50*s,'255,140,60',.22*q.a)}
  /* the dunes we stand on, the king's towers on them with braziers burning */
  put(c,layer('sy7c_dune',W+160,260,x=>{x.translate(80,-480);const R=rng(77),top=X=>X<300?520+(X+90)/390*76:X<980?596+Math.sin((X-300)/680*Math.PI)*18:596-(X-980)/390*70;
      x.beginPath();x.moveTo(-90,760);for(let X=-90;X<=1370;X+=10)x.lineTo(X,top(X));x.lineTo(1370,760);x.closePath();x.fillStyle=sy7_vg(x,500,740,[[0,'#4a4a50'],[.3,'#34343c'],[1,'#1c1c24']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke();
      x.save();x.clip();x.fillStyle=sy7_vg(x,510,560,[[0,'rgba(150,160,190,.35)'],[1,'rgba(150,160,190,0)']]);x.fillRect(-90,500,1460,60);x.restore();
      for(let i=0;i<520;i++){const X=R()*1460-90,Y=top(X)+2+R()*170;x.strokeStyle=R()<.5?'#2a3424':R()<.5?'#4a5a3a':'#6a7a54';x.lineWidth=2.2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*10,Y-12,X+(R()-.5)*22,Y-22-R()*18);x.stroke()}
      for(let i=0;i<9;i++){const X=230+i*96+R()*30,Y=top(X)+16;x.strokeStyle=OUT;x.lineWidth=7;x.beginPath();x.moveTo(X,Y+10);x.lineTo(X+(R()-.5)*10,Y-26-R()*14);x.stroke();x.strokeStyle='#4a3a2a';x.lineWidth=4;x.stroke()}
      x.strokeStyle='#2a2018';x.lineWidth=2;x.beginPath();for(let i=0;i<9;i++){const X=230+i*96,Y=top(X)+2;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}),-80,480);
  const TW=[['bastion',112,566,2.1,1],['roost',1172,572,2.1,-1]];
  for(const q of TW){c.fillStyle='rgba(0,0,0,.45)';ell(c,q[1],q[2]+4,80,16);c.fill();sy7_hazed(c,'t'+q[0],q[1],q[2],q[3],q[4],0,sy7_TBOX,'#0a1228',.45,g=>sy7_living(()=>drawTower(g,q[0],3,{t:T,fire:0,aim:-.6,tilt:.3,br:'a'})))}
  for(const b of[[250,586],[1030,590]]){rr(c,b[0]-3,b[1]-34,6,36,2);fs(c,'#2a2420',OUT,2);c.beginPath();c.moveTo(b[0]-16,b[1]-40);c.lineTo(b[0]+16,b[1]-40);c.lineTo(b[0]+10,b[1]-28);c.lineTo(b[0]-10,b[1]-28);c.closePath();fs(c,'#3a3434',OUT,2);K.fire(c,b[0],b[1]-40,.7,T,b[0]);glow(c,b[0],b[1]-50,120,'255,150,60',.35)}
  for(const q of TW){glow(c,q[1],q[2]-60*q[3],110,'255,180,90',.3+.08*Math.sin(T*3+q[1]))}
  /* fire arrows from the towers into the surf */
  for(let i=0;i<6;i++){const A=sy7_arrow(i,T),p=A.p,tx=A.tx,ty=A.ty,[x,y]=A.at(p),[x2,y2]=A.at(Math.max(0,p-.05));
    c.strokeStyle='rgba(255,200,120,.35)';c.lineWidth=5;c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.stroke();c.strokeStyle='rgba(255,236,190,.95)';c.lineWidth=1.8;c.stroke();glow(c,x,y,20,'255,150,60',.9);
    if(p>.9){const f=(p-.9)/.1;glow(c,tx,ty,60*f,'255,140,50',.8*(1-f*.5))}}
  c.restore()}

/* fire arrow i at time T: how far along it is (0..1), where it lands, where it is at q */
function sy7_arrow(i,T){const p=(T*.55+i/6)%1,src=i%2?[1150,300]:[130,380],tx=300+i*120,ty=sy7_shoreY(tx)+40;return{p,tx,ty,at:q=>[lerp(src[0],tx,q),lerp(src[1],ty,q)-Math.sin(q*Math.PI)*180]}}

/* ---------- graphics pass entries per scene (0496-gfx.js reads fx[i] as STORY_ART.fx): grade, lights, rays, sparks ---------- */
const sy7_cam=(cx,cy,z)=>(x,y)=>[cx+(x-cx)*z,cy+(y-cy)*z];   /* each scene's own slow zoom, so the lights sit on what they light */
const sy7_FX=[
  {look:()=>GFX.look('coast',{lift:[.03,.01,.04],gain:[1.08,.97,.9],sat:1.1,con:.22,vig:.36,fog:[1,.8,.68],fa:.07,sh:[1,.78,.5],sa:.14,thr:.8,cloud:0,sun:1,glint:[1,.82,.6]}),sun:[-.55,1],
    ray:u=>{const m=sy7_cam(800,420,1+u*.06),p=m(930-u*56*.12,lerp(236,296,u));return{x:p[0],y:p[1],a:.12,c:[1,.8,.55],r:1200}},
    get amb(){return typeof GFX!=='undefined'?Object.assign({},GFX.AMB.motes,{n:.6}):null},
    lights:(li,u,t)=>{const m=sy7_cam(800,420,1+u*.06),lp=-u*56*.4,s=m(930-u*56*.12,lerp(236,296,u)),l=m(1170+lp,295),q=m(1014+lp,391),v=m(770+lp,420);
      li(s[0],s[1],520,GFX.WARM,.4,0);li(l[0],l[1],150,GFX.GOLD,.55+.08*Math.sin(t*2),.1);li(q[0],q[1],60,GFX.GOLD,.45,.1);li(v[0],v[1],150,GFX.WARM,.18,0)}},
  {look:u=>{const st=sy7_sm((u-.06)/.6);return GFX.look('coast',{lift:[.02,.01,.04+.02*st],gain:[1.06-.1*st,.96-.02*st,.94+.08*st],sat:1.06-.26*st,con:.26+.06*st,vig:.38+.16*st,fog:[.7-.2*st,.5,.6],fa:.05+.1*st,sh:[1,.7,.5],sa:.08*(1-st),thr:.74-.1*st,cloud:0,sun:0,dark:.15+.55*st,glint:[.85,.9,1]})},
    ray:u=>{const m=sy7_cam(700,420,1+u*.05),f=sy7_flash(u),st=sy7_sm((u-.06)/.6);if(f>0){const q=sy7_FLASH.find(q=>u>=q[0]&&u<q[0]+.05),p=m(q[1],250);return{x:p[0],y:p[1],a:.35*f,c:[.75,.82,1],r:1400}}
      if(st>=1)return null;const p=m(1000,330);return{x:p[0],y:p[1],a:.12*(1-st),c:[1,.6,.4],r:1100}},
    shake:u=>REDUCED?0:sy7_flash(u)*.18,amb:null,
    lights:(li,u,t)=>{const m=sy7_cam(700,420,1+u*.05),f=sy7_flash(u),e=sy7_sm((u-.34)/.32),NB=[1030-u*30,488],lit=clamp((u-.12)*4,0,1);
      if(f>0){const q=sy7_FLASH.find(q=>u>=q[0]&&u<q[0]+.05),p=m(q[1],320);li(p[0],p[1],700,[.75,.82,1],.6*f,0)}
      const l=m(90,330-58-177*.34);li(l[0],l[1],90,GFX.GOLD,.5*lit,.1);
      if(e>.05){const hx=lerp(NB[0]+20,880,e)+Math.sin(t*1.1)*10*e,hy=lerp(NB[1]+80,196,e)+Math.sin(t*1.6)*6*e,p=m(hx-60,hy-22);li(p[0],p[1],110,[1,.9,.4],.5*e,.15)}}},
  {look:()=>GFX.look('coast',{lift:[0,.012,.045],gain:[.9,.96,1.1],sat:.92,con:.3,vig:.5,fog:[.12,.16,.3],fa:.14,sh:[.6,.7,.9],sa:0,thr:.62,cloud:0,sun:0,dark:1,glint:[.5,.62,.9]}),
    ray:(u,t)=>{const m=sy7_cam(640,380,1+u*.06),l=m(1010,298-177*.96);return{x:l[0],y:l[1],a:.1+.14*Math.max(0,Math.sin(t*.9+.6)),c:[1,.92,.7],r:1300}},amb:null,
    lights:(li,u,t)=>{const m=sy7_cam(640,380,1+u*.06),l=m(1010,298-177*.96),bdy=Math.max(0,Math.sin(t*.9+.6));li(l[0],l[1],220+140*bdy,GFX.GOLD,.7,0);
      for(const b of[[250,546],[1030,550]]){const p=m(b[0],b[1]);li(p[0],p[1],170,GFX.FIRE,.6,.4)}for(const b of[[112,440],[1172,446]]){const p=m(b[0],b[1]);li(p[0],p[1],130,GFX.WARM,.3,0)}
      for(const q of sy7_raiders(t)){if(q.r.type!=='torch'||q.a<=0)continue;const p=m(q.x+q.face*12*q.s,q.y-34*q.s);li(p[0],p[1],70*q.s,GFX.FIRE,.5*q.a,.4)}
      for(let i=0;i<6;i++){const a=sy7_arrow(i,t),h=a.at(a.p),p=m(h[0],h[1]);li(p[0],p[1],50,GFX.FIRE,.5,.2);if(a.p>.9){const g=m(a.tx,a.ty);li(g[0],g[1],90,GFX.FIRE,.6*(1-(a.p-.9)/.1*.5),.3)}}},
    sparks:(S,u,t)=>{if(S.dt<=0)return;const m=sy7_cam(640,380,1+u*.06);for(const b of[[250,546],[1030,550]]){const p=m(b[0],b[1]);S.embers(p[0],p[1],8,4,10*S.m,S.dt,[1,.55,.18],120)}}}];

const SIDE_STORY_SALT={scenes:[sy7_s1,sy7_s2,sy7_s3],fx:sy7_FX};

/* ================= side story III, "The Last City": the opening story =================
   SIDE_STORY_CITY.scenes: three scenes (c,u,T) on the 1280 x 720 stage, ~8 s each, like STORY_ART2's: the city at morning, the siege camp, the
   breach at night. Static layers are painted once at the stage's own resolution (read from the canvas transform) and slid at different speeds;
   moving things are placed by u, so the scenes do not depend on how large T has grown (T only drives cycles). Crowds and troops are stamped
   from small cached pictures. SIDE_STORY_CITY.fx is built on first read; SIDE_STORY_CITY.free() drops the cached pictures when the story ends. */
const SIDE_STORY_CITY=(()=>{
const KIT=()=>STORY_ART.kit;
let K0=1;const LC={};
/* a picture painted once: name, size in stage units, painter, extra zoom it must stay sharp at */
function lay(name,w,h,draw,zm){const k=Math.max(.5,Math.round(K0*(zm||1)*4)/4);let L=LC[name];
  if(!L||L.k!==k){const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w*k));cv.height=Math.max(1,Math.ceil(h*k));const x=cv.getContext('2d');x.scale(k,k);x.lineJoin='round';x.lineCap='round';
    const d0=DEAD;DEAD=false;try{draw(x,w,h)}finally{DEAD=d0}L=LC[name]={c:cv,w,h,k}}return L}
function begin(c){const m=c.getTransform();K0=Math.max(.5,Math.round(Math.hypot(m.a,m.b)*4)/4)}
const put=(c,L,x,y)=>c.drawImage(L.c,x,y,L.w,L.h);
const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g};
const vg=(c,y0,y1,st)=>lin(c,0,y0,0,y1,st);
const rad=(c,x,y,r,st,r0)=>{const g=c.createRadialGradient(x,y,r0||0,x,y,r);for(const s of st)g.addColorStop(s[0],s[1]);return g};
const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const RC=v=>REMAP&&typeof v==='string'?REMAP(v):v;
const asLiving=f=>{const d0=DEAD;DEAD=false;try{f()}finally{DEAD=d0}};
/* fill a path with a lit rim (upper left), a shaded rim (lower right) and the base between, then outline it */
function sh(c,P,base,lite,dark,lw,hl,dk){hl=hl==null?2:hl;dk=dk==null?3:dk;
  c.save();P(c);c.clip();c.fillStyle=RC(lite||base);c.fillRect(-3000,-3000,6000,6000);
  c.save();c.translate(hl,hl);P(c);c.restore();c.fillStyle=RC(dark||base);c.fill();
  c.save();c.translate(hl,hl);P(c);c.restore();c.clip();c.save();c.translate(-dk,-dk);P(c);c.restore();c.fillStyle=RC(base);c.fill();c.restore();
  if(lw!==0){P(c);c.strokeStyle=RC(OUT);c.lineWidth=lw||2.4;c.lineJoin='round';c.stroke()}}
/* a capsule from (x0,y0) to (x1,y1), widths w0 and w1 */
function limbP(x0,y0,x1,y1,w0,w1){return c=>{const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a);c.beginPath();c.moveTo(x0+nx*w0/2,y0+ny*w0/2);c.lineTo(x1+nx*w1/2,y1+ny*w1/2);
  c.arc(x1,y1,w1/2,a+Math.PI/2,a-Math.PI/2,true);c.lineTo(x0-nx*w0/2,y0-ny*w0/2);c.arc(x0,y0,w0/2,a-Math.PI/2,a+Math.PI/2,true);c.closePath()}}
/* two-bone reach: the elbow between shoulder (sx,sy) and hand (hx,hy); s picks the side it bends to */
function ik(sx,sy,hx,hy,l1,l2,s){const dx=hx-sx,dy=hy-sy,d=Math.min(Math.hypot(dx,dy),l1+l2-.01),a=Math.atan2(dy,dx),b=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[sx+Math.cos(a+s*b)*l1,sy+Math.sin(a+s*b)*l1]}
function spike(c,x,y,ang,len,w,col){const ca=Math.cos(ang),sa=Math.sin(ang);poly(c,[x-sa*w,y+ca*w,x+ca*len,y+sa*len,x+sa*w,y-ca*w]);fs(c,col||'#e9e1c6',OUT,1.8);
  c.strokeStyle=RC('rgba(255,255,255,.45)');c.lineWidth=1;c.beginPath();c.moveTo(x-sa*w*.4,y+ca*w*.4);c.lineTo(x+ca*len*.7,y+sa*len*.7);c.stroke()}
/* a waving cloth, (u across, v down) -> point; drawn as one shape */
function cloth(c,map,n,bottom){c.beginPath();for(let i=0;i<=n;i++){const p=map(i/n,0);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(let i=0;i<=n;i++){const v=i/n;const p=map(1,v*(bottom?bottom(1):1));c.lineTo(p[0],p[1])}
  for(let i=n;i>=0;i--){const u=i/n,p=map(u,bottom?bottom(u):1);c.lineTo(p[0],p[1])}for(let i=n;i>=0;i--){const p=map(0,i/n*(bottom?bottom(0):1));c.lineTo(p[0],p[1])}c.closePath()}

/* ================= the Siege Lord =================
   origin between the feet, facing right (three-quarter), ~200 to the horn tips, 300 with the hammer raised.
   k: 0 the hammer head rests on the ground, 1 heaved overhead. o.roar 0..1 opens the jaw and lights the eyes. */
const LA={ir:'#4c4a58',irL:'#82849c',irD:'#2c2a35',irF:'#3d3b48',tr:'#b0352b',trL:'#d8604a',trD:'#741f19',brass:'#d4a84c',brassD:'#946c2a',
  sk:'#8e9b69',skL:'#b4c08b',skD:'#65704a',bone:'#efe6c8',boneD:'#bcae88',wood:'#6e4628',woodL:'#93633a',woodD:'#472a17',lea:'#523326',leaL:'#74503a',leaD:'#36201a',flag:'#1d1820',flagL:'#3b3140'};
/* the host's device: a red crown split by a black hammer, centred, about 34 wide */
function device(c,s){c.save();c.scale(s,s);c.beginPath();c.moveTo(-14,8);c.lineTo(-16,-8);c.lineTo(-8,-1);c.lineTo(0,-12);c.lineTo(8,-1);c.lineTo(16,-8);c.lineTo(14,8);c.closePath();fs(c,LA.tr,OUT,1.6);
  c.fillStyle=RC(LA.trL);c.fillRect(-12,3,24,2.5);c.fillStyle=RC(LA.brass);for(const x of[-16,0,16]){ell(c,x,x?-8:-12,1.8,1.8);c.fill()}
  rr(c,-2.5,-16,5,30,1.5);fs(c,'#14101a',OUT,1.2);rr(c,-8,-21,16,8,2);fs(c,'#14101a',OUT,1.2);c.restore()}
function lordBanner(c,t,b){const A=LA;line(c,26,-70+b,34,-278+b,OUT,8);line(c,26,-70+b,34,-278+b,A.woodD,5);line(c,25,-80+b,32,-270+b,A.woodL,1.4);
  line(c,22,-268+b,96,-272+b,OUT,7);line(c,22,-268+b,96,-272+b,A.wood,4);for(const x of[22,96]){c.beginPath();c.arc(x,-268+b-(x-22)*.055,4.5,0,TAU);fs(c,A.brass,OUT,1.6)}
  poly(c,[34,-278+b,30,-292+b,38,-292+b]);fs(c,A.brass,OUT,1.6);
  const map=(u,v)=>{const w=Math.sin(t*2.7-u*2.4+v*2.2);return[33+u*58+Math.sin(t*2.3+v*3)*8*v+w*2*v,-264+b-u*3+v*112+w*3*u]};
  const bot=u=>1-.17*(1-Math.abs(2*u-1));
  cloth(c,map,8,bot);fs(c,A.flag,OUT,2.4);
  c.save();cloth(c,map,8,bot);c.clip();c.strokeStyle=RC(A.tr);c.lineWidth=5;c.beginPath();for(let i=0;i<=8;i++){const p=map(.1+i/8*.8,.06);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();
  for(const f of[.1,.9]){c.beginPath();for(let i=0;i<=8;i++){const v=.06+i/8*(bot(f)-.16),p=map(f,v);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke()}
  c.beginPath();for(let i=0;i<=10;i++){const u=.1+i/10*.8,p=map(u,bot(u)-.1);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();
  c.fillStyle=RC('rgba(255,255,255,.08)');c.beginPath();for(let i=0;i<=8;i++){const p=map(i/8*.4,0);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(let i=8;i>=0;i--){const p=map(i/8*.3,.9);c.lineTo(p[0],p[1])}c.fill();
  const m=map(.5,.45),q=map(.6,.45),a=Math.atan2(q[1]-m[1],q[0]-m[0]);c.save();c.translate(m[0],m[1]);c.rotate(a);device(c,1.25);c.restore();c.restore();
  for(const u of[0,.5,1]){const p=map(u,bot(u));line(c,p[0],p[1],p[0]+1,p[1]+10,A.tr,2.6);c.fillStyle=RC(A.brass);ell(c,p[0],p[1]+1,2.4,2.4);c.fill()}}
function lordLeg(c,hx,hy,kx,ky,ax,ay,far){const A=LA,base=far?A.irF:A.ir;
  sh(c,limbP(hx,hy,kx,ky,32,25),base,A.irL,A.irD,2.6);
  sh(c,limbP(kx,ky,ax,ay,25,22),base,A.irL,A.irD,2.6);
  c.strokeStyle=RC(A.irD);c.lineWidth=2;c.beginPath();c.moveTo(kx+6,ky+8);c.quadraticCurveTo(ax+9,(ky+ay)/2,ax+7,ay-2);c.stroke();
  c.strokeStyle=RC('rgba(255,255,255,.18)');c.beginPath();c.moveTo(kx-4,ky+8);c.lineTo(ax-5,ay-3);c.stroke();
  const bp=c=>{c.beginPath();c.moveTo(ax-14,ay-6);c.lineTo(ax+8,ay-8);c.quadraticCurveTo(ax+22,ay-3,ax+29,ay+4);c.quadraticCurveTo(ax+33,ay+9,ax+25,ay+9);c.lineTo(ax-16,ay+9);c.quadraticCurveTo(ax-20,ay+1,ax-14,ay-6);c.closePath()};
  sh(c,bp,base,A.irL,A.irD,2.6);c.strokeStyle=RC(A.irD);c.lineWidth=1.8;c.beginPath();for(const d of[6,13,19]){c.moveTo(ax+d,ay-6+d*.18);c.quadraticCurveTo(ax+d+3,ay+1,ax+d-1,ay+8)}c.stroke();
  spike(c,ax+26,ay+2,-.25,9,3.2,A.irL);
  sh(c,c=>{c.beginPath();c.ellipse(kx+2,ky,14,12.5,0,0,TAU)},base,A.irL,A.irD,2.4);
  c.fillStyle=RC(A.brass);for(const a of[0,2.1,4.2]){ell(c,kx+2+Math.cos(a)*9,ky+Math.sin(a)*8,1.6,1.6);c.fill()}
  spike(c,kx+11,ky-2,-.18,17,5,A.bone)}
function fistAt(c,H,b,base){const A=LA;sh(c,c=>{c.beginPath();c.ellipse(H[0],H[1],13.5,12.5,b,0,TAU)},base,A.irL,A.irD,2.4);
  c.strokeStyle=RC(A.irD);c.lineWidth=1.6;c.beginPath();for(const d of[-5.5,0,5.5]){c.moveTo(H[0]+Math.cos(b+1.57)*d+Math.cos(b)*2,H[1]+Math.sin(b+1.57)*d+Math.sin(b)*2);c.lineTo(H[0]+Math.cos(b+1.57)*d+Math.cos(b)*11,H[1]+Math.sin(b+1.57)*d+Math.sin(b)*11)}c.stroke();
  for(const d of[-6,0,6])spike(c,H[0]+Math.cos(b+1.57)*d+Math.cos(b)*10,H[1]+Math.sin(b+1.57)*d+Math.sin(b)*10,b,6,2.4,A.irL)}
function lordArm(c,S,H,s,far,fist){const A=LA,E=ik(S[0],S[1],H[0],H[1],46,46,s);
  sh(c,limbP(S[0],S[1],E[0],E[1],28,23),far?A.skD:A.sk,A.skL,A.skD,2.6);
  const mx=lerp(S[0],E[0],.6),my=lerp(S[1],E[1],.6),a=Math.atan2(E[1]-S[1],E[0]-S[0]);c.save();c.translate(mx,my);c.rotate(a);rr(c,-4,-13,8,26,2);fs(c,A.lea,OUT,1.8);c.fillStyle=RC(A.brass);ell(c,0,0,2,2);c.fill();c.restore();
  c.strokeStyle=RC(far?'rgba(0,0,0,.18)':'rgba(40,50,20,.3)');c.lineWidth=1.6;c.beginPath();c.moveTo(lerp(S[0],E[0],.2)+3,lerp(S[1],E[1],.2));c.quadraticCurveTo(lerp(S[0],E[0],.35)+6,lerp(S[1],E[1],.35),lerp(S[0],E[0],.45)+2,lerp(S[1],E[1],.45));c.stroke();
  sh(c,limbP(E[0],E[1],H[0],H[1],25,22),far?A.irF:A.ir,A.irL,A.irD,2.6);
  const b=Math.atan2(H[1]-E[1],H[0]-E[0]);c.save();c.translate(lerp(E[0],H[0],.62),lerp(E[1],H[1],.62));c.rotate(b);c.fillStyle=RC(A.tr);c.fillRect(-4,-11,8,22);c.strokeStyle=RC(OUT);c.lineWidth=1.6;c.strokeRect(-4,-11,8,22);c.restore();
  sh(c,c=>{c.beginPath();c.ellipse(E[0],E[1],13,12,0,0,TAU)},far?A.irF:A.ir,A.irL,A.irD,2.4);spike(c,E[0]-Math.cos(a)*6,E[1]-Math.sin(a)*6+3,a+Math.PI*.9,14,4.4,A.bone);
  if(fist!==false)fistAt(c,H,b,far?A.irF:A.ir);
  return E}
function hammer(c,hx,hy,ang,t,glowA){const A=LA,ca=Math.cos(ang),sa=Math.sin(ang),hx1=hx+ca*84,hy1=hy+sa*84,px=hx-ca*30,py=hy-sa*30;
  sh(c,limbP(px,py,hx1,hy1,9,9),A.wood,A.woodL,A.woodD,2.4,1.4,2);
  for(const d of[-22,14,44,64]){const x=hx+ca*d,y=hy+sa*d;c.save();c.translate(x,y);c.rotate(ang);rr(c,-3,-6,6,12,1.5);fs(c,A.irD,OUT,1.6);c.restore()}
  c.save();c.translate(hx+ca*28,hy+sa*28);c.rotate(ang);c.strokeStyle=RC(A.lea);c.lineWidth=2.4;c.beginPath();for(let i=-3;i<=3;i++){c.moveTo(i*3-2,-5);c.lineTo(i*3+2,5)}c.stroke();c.restore();
  c.save();c.translate(px,py);c.rotate(ang);rr(c,-7,-7,10,14,3);fs(c,A.ir,OUT,1.8);spike(c,-6,0,Math.PI,9,3.4,A.irL);c.restore();
  c.save();c.translate(hx1,hy1);c.rotate(ang+Math.PI/2);
  sh(c,c=>{c.beginPath();c.moveTo(-38,-18);c.lineTo(30,-20);c.lineTo(34,20);c.lineTo(-38,18);c.closePath()},A.ir,A.irL,A.irD,2.8,2.5,4);
  sh(c,c=>{rr(c,28,-28,14,56,3)},A.ir,A.irL,A.irD,2.6);
  c.strokeStyle=RC(A.irD);c.lineWidth=1.8;c.beginPath();for(const y of[-18,18]){c.moveTo(31,y*.66);c.lineTo(41,y*.66)}c.stroke();
  sh(c,c=>poly(c,[-38,-12,-70,0,-38,12]),A.ir,A.irL,A.irD,2.4,1.4,2);
  poly(c,[-12,-18,-4,-36,4,-18]);fs(c,A.irL,OUT,2);
  rr(c,-26,-19,15,38,2);fs(c,A.tr,OUT,2);c.fillStyle=RC(A.trL);c.fillRect(-24,-17,4,34);
  c.fillStyle=RC(A.brass);for(const y of[-12,0,12]){ell(c,-18.5,y,2,2);c.fill()}for(const x of[-32,4,22]){ell(c,x,-13,1.8,1.8);c.fill();ell(c,x,13,1.8,1.8);c.fill()}
  c.save();c.rotate(-Math.PI/2);drawSkull(c,0,8,.9);c.restore();
  if(glowA)glow(c,38,0,46,'255,140,60',glowA);
  c.restore()}
function lordHead(c,hx,hy,t,roar){const A=LA,jd=roar*8;c.save();c.translate(hx,hy);c.scale(1.12,1.12);c.translate(-hx,-hy);
  const horn=(s,base)=>{const x0=hx+(s<0?-12:22),y0=hy-12,tip=[hx+(s<0?-56:64),hy-58];
    const P=c=>{c.beginPath();c.moveTo(x0,y0-8);c.bezierCurveTo(x0+s*20,y0-12,tip[0]-s*6,y0-16,tip[0],tip[1]);c.bezierCurveTo(tip[0]-s*12,y0-20,x0+s*16,y0+3,x0,y0+7);c.closePath()};
    sh(c,P,base,A.bone,A.boneD,2.4,1.5,2.5);c.strokeStyle=RC(A.boneD);c.lineWidth=1.6;c.beginPath();for(const f of[.3,.5,.68]){const x=lerp(x0+s*8,tip[0],f),y=lerp(y0-2,tip[1],f*f);c.moveTo(x-s*3,y-5);c.lineTo(x+s*3,y+6)}c.stroke();
    c.save();P(c);c.clip();c.fillStyle=RC('#3a2c26');c.beginPath();c.arc(tip[0],tip[1],12,0,TAU);c.fill();c.restore();P(c);c.strokeStyle=RC(OUT);c.lineWidth=2.4;c.stroke()};
  horn(1,'#ded2ae');
  /* an ear under the helm's rim, a ring through it */
  sh(c,c=>{c.beginPath();c.moveTo(hx-14,hy+2);c.quadraticCurveTo(hx-30,hy-2,hx-36,hy-10);c.quadraticCurveTo(hx-28,hy+10,hx-14,hy+12);c.closePath()},A.sk,A.skL,A.skD,2);
  c.beginPath();c.arc(hx-28,hy+6,3.4,0,TAU);c.strokeStyle=RC(OUT);c.lineWidth=3.4;c.stroke();c.strokeStyle=RC(A.brass);c.lineWidth=1.8;c.stroke();
  if(roar>0){poly(c,[hx-6,hy+12,hx+29,hy+10,hx+28,hy+15+jd,hx-4,hy+19+jd]);fs(c,'#3a0c10',OUT,2);c.fillStyle=RC('#7a1a1e');ell(c,hx+12,hy+15+jd*.8,9,jd*.3+1);c.fill()}
  const jaw=c=>{c.beginPath();c.moveTo(hx-18,hy+9+jd*.4);c.quadraticCurveTo(hx+6,hy+16+jd,hx+31,hy+12+jd);c.quadraticCurveTo(hx+37,hy+26+jd,hx+27,hy+33+jd);c.quadraticCurveTo(hx+4,hy+40+jd,hx-13,hy+30+jd*.5);c.closePath()};
  sh(c,jaw,A.sk,A.skL,A.skD,2.4);c.fillStyle=RC(A.skD);ell(c,hx+14,hy+31+jd,8,2.2);c.fill();
  c.fillStyle=RC(A.bone);for(const x of[8,13,18])c.fillRect(hx+x,hy+14+jd,3.6,3.4);
  for(const q of[[hx+1,1],[hx+25,-1]]){const x=q[0],y=hy+19+jd;c.beginPath();c.moveTo(x-4.5,y+3);c.quadraticCurveTo(x-5,y-9,x+q[1]*2,y-18-roar*2);c.quadraticCurveTo(x+4,y-8,x+4.5,y+3);c.closePath();fs(c,A.bone,OUT,1.8);c.fillStyle=RC('rgba(255,255,255,.5)');c.fillRect(x-2.6,y-6,1.4,7)}
  const helm=c=>{c.beginPath();c.moveTo(hx-20,hy+12);c.bezierCurveTo(hx-26,hy-14,hx-14,hy-30,hx+4,hy-31);c.bezierCurveTo(hx+22,hy-31,hx+32,hy-14,hx+30,hy+12);c.quadraticCurveTo(hx+6,hy+16,hx-20,hy+12);c.closePath()};
  sh(c,helm,A.ir,A.irL,A.irD,2.8,2.5,4);
  c.strokeStyle=RC(A.tr);c.lineWidth=3;c.beginPath();c.moveTo(hx-19,hy+8);c.quadraticCurveTo(hx+6,hy+12,hx+29,hy+8);c.stroke();
  for(let i=0;i<4;i++){const x=hx-10+i*9;poly(c,[x-3.5,hy-27+Math.abs(i-1.5)*1.2,x+1,hy-42+Math.abs(i-1.5)*3,x+4.5,hy-27+Math.abs(i-1.5)*1.2]);fs(c,A.irL,OUT,1.6)}
  sh(c,c=>{c.beginPath();c.moveTo(hx-3,hy-12);c.quadraticCurveTo(hx+14,hy-18,hx+31,hy-11);c.lineTo(hx+31,hy-4);c.quadraticCurveTo(hx+14,hy-10,hx-3,hy-4);c.closePath()},A.irL,'#a2a4bc',A.ir,2);
  poly(c,[hx+1,hy-3,hx+30,hy-4,hx+30,hy+1,hx+18,hy+1,hx+18,hy+11,hx+13,hy+11,hx+13,hy+1,hx+1,hy+1]);c.fillStyle=RC('#120c10');c.fill();
  const eg=.6+.4*roar+Math.sin(t*5)*.08;for(const ex of[hx+7,hx+24]){glow(c,ex,hy-1,12+roar*5,'255,120,40',eg*.8);c.fillStyle=RC(roar>.3?'#fff2b0':'#ffb84a');ell(c,ex,hy-1,3.4,1.9);c.fill()}
  c.fillStyle=RC(A.brass);for(const p of[[hx-12,hy+3],[hx-15,hy-8],[hx-7,hy-20],[hx+6,hy-25]]){ell(c,p[0],p[1],1.9,1.9);c.fill()}
  horn(-1,A.bone);c.restore()}
function lord(c,k,t,o){o=o||{};const A=LA,b=Math.sin(t*2.1)*1.3,roar=clamp(o.roar||0,0,1),e=sm(k),lean=-.05*e+.02*roar;
  c.save();c.fillStyle=RC('rgba(15,8,10,.38)');ell(c,-6,2,100,15);c.fill();c.rotate(lean);
  lordBanner(c,t,b);
  /* the grip: from the haft planted at his side, out wide, then up over his head */
  const H0=[-86,-104],M=[-150,-152],H1=[-62,-202],hxp=(1-e)*(1-e)*H0[0]+2*(1-e)*e*M[0]+e*e*H1[0],hyp=(1-e)*(1-e)*H0[1]+2*(1-e)*e*M[1]+e*e*H1[1]+b;
  const ang=lerp(Math.PI/2,4.86,e)+Math.sin(t*3)*.02*e;
  lordLeg(c,24,-52+b*.3,40,-27,36,-8,true);
  lordArm(c,[52,-114+b],[78+roar*4,-64-roar*22+b],-1,true);
  lordLeg(c,-20,-52+b*.3,-34,-27,-30,-8,false);
  /* the body: a belly in lames, a great breastplate over it */
  const T=c=>{c.beginPath();c.moveTo(-50,-110+b);c.bezierCurveTo(-30,-136+b,36,-138+b,54,-112+b);c.bezierCurveTo(70,-96+b,72,-62,50,-46);c.quadraticCurveTo(6,-34,-40,-44);c.bezierCurveTo(-64,-58,-66,-96+b,-50,-110+b);c.closePath()};
  sh(c,T,A.irF,A.ir,A.irD,3,3,6);
  c.save();T(c);c.clip();
  for(const y of[-66,-56]){sh(c,c=>{c.beginPath();c.moveTo(-70,y-6);c.quadraticCurveTo(4,y-16,76,y-6);c.lineTo(76,y+6);c.quadraticCurveTo(4,y-4,-70,y+6);c.closePath()},A.ir,A.irL,A.irD,2,1.5,2)}
  c.restore();
  const CP=c=>{c.beginPath();c.moveTo(-52,-108+b);c.bezierCurveTo(-30,-138+b,38,-140+b,56,-110+b);c.bezierCurveTo(64,-98+b,64,-88+b,58,-80+b);c.quadraticCurveTo(4,-60+b,-56,-80+b);c.bezierCurveTo(-62,-90+b,-60,-100+b,-52,-108+b);c.closePath()};
  sh(c,CP,A.ir,A.irL,A.irD,3,3.5,6);
  c.save();CP(c);c.clip();c.strokeStyle=RC(A.irD);c.lineWidth=2.2;c.beginPath();c.moveTo(8,-136+b);c.quadraticCurveTo(12,-104+b,6,-68+b);c.stroke();c.strokeStyle=RC('rgba(255,255,255,.25)');c.lineWidth=1.8;c.beginPath();c.moveTo(3,-136+b);c.quadraticCurveTo(7,-104+b,1,-68+b);c.stroke();
  c.strokeStyle=RC(A.tr);c.lineWidth=5;c.beginPath();c.moveTo(-58,-84+b);c.quadraticCurveTo(4,-64+b,60,-84+b);c.stroke();
  c.fillStyle=RC(A.brass);for(let i=0;i<9;i++){const f=(i+.5)/9,x=lerp(-52,56,f),y=-83+b+Math.sin(f*Math.PI)*17.5;ell(c,x,y,1.8,1.8);c.fill()}
  c.strokeStyle=RC('rgba(255,255,255,.22)');c.lineWidth=1.3;c.beginPath();c.moveTo(34,-122+b);c.lineTo(44,-110+b);c.moveTo(-34,-104+b);c.lineTo(-26,-96+b);c.moveTo(40,-100+b);c.lineTo(46,-96+b);c.stroke();c.restore();
  c.save();c.translate(6,-104+b);c.rotate(-.03);device(c,1.15);c.restore();
  /* the skirt: a torn red cloth between two plates */
  const sw=Math.sin(t*1.7)*2;
  sh(c,c=>{c.beginPath();c.moveTo(-12,-52);c.lineTo(24,-52);c.lineTo(22+sw,-12);c.lineTo(15+sw,-18);c.lineTo(9+sw,-9);c.lineTo(3+sw,-17);c.lineTo(-4+sw,-10);c.lineTo(-10+sw,-18);c.closePath()},A.tr,A.trL,A.trD,2.2,2,4);
  for(const q of[[-48,-56,-10,-54,-14,-28,-46,-32],[22,-54,56,-58,58,-34,26,-30]])sh(c,c=>poly(c,q),A.ir,A.irL,A.irD,2.4);
  c.strokeStyle=RC(A.irD);c.lineWidth=1.6;c.beginPath();c.moveTo(-46,-44);c.lineTo(-12,-42);c.moveTo(24,-42);c.lineTo(57,-46);c.stroke();
  sh(c,c=>{c.beginPath();c.moveTo(-58,-62);c.quadraticCurveTo(4,-72,64,-60);c.lineTo(62,-48);c.quadraticCurveTo(4,-59,-56,-50);c.closePath()},A.lea,A.leaL,A.leaD,2.2);
  c.fillStyle=RC(A.brass);for(let i=0;i<7;i++){const x=-46+i*17;ell(c,x,-56-Math.sin((i+.5)/7*Math.PI)*5,1.7,1.7);c.fill()}
  drawSkull(c,6,-57,1.2);
  const pd=(cx,cy,rx,ry,base,s)=>{for(let i=2;i>=1;i--)sh(c,c=>{c.beginPath();c.ellipse(cx+s*i*3,cy+i*9,rx-i*3,ry-i*4,s*.25,0,TAU)},base,A.irL,A.irD,2.2);
    sh(c,c=>{c.beginPath();c.ellipse(cx,cy,rx,ry,s*.25,0,TAU)},base,A.irL,A.irD,2.6,2.5,5);c.strokeStyle=RC(A.tr);c.lineWidth=3;c.beginPath();c.ellipse(cx,cy+2,rx-4,ry-5,s*.25,.2*Math.PI,.8*Math.PI);c.stroke();
    for(let i=0;i<3;i++){const a=-Math.PI/2+s*(.15+i*.42);spike(c,cx+Math.cos(a)*(rx-4),cy+Math.sin(a)*(ry-4),a,19-i*2,5.5,A.bone)}};
  pd(54,-118+b,25,21,A.irF,1);
  sh(c,c=>{c.beginPath();c.moveTo(-26,-114+b);c.quadraticCurveTo(-24,-134+b,8,-136+b);c.quadraticCurveTo(38,-134+b,40,-116+b);c.quadraticCurveTo(8,-110+b,-26,-114+b);c.closePath()},A.ir,A.irL,A.irD,2.4);
  lordHead(c,10,-150+b-roar*2,t,roar);
  if(e<.45)hammer(c,hxp,hyp,ang,t,o.glow||0);
  pd(-50,-118+b,30,24,A.ir,-1);
  if(e>=.45)hammer(c,hxp,hyp,ang,t,o.glow||0);
  lordArm(c,[-50,-114+b],[hxp,hyp],-1,false);
  fistAt(c,[hxp,hyp],ang+Math.PI/2,A.ir);
  c.restore()}
/* ================= the engines ================= */
const SW={wood:'#8a5a32',woodL:'#b07a46',woodD:'#5a381e',plank2:'#7a4e2c',hide:'#b38c5c',hideL:'#d0aa74',hideD:'#86643e',hide2:'#9c7448',iron:'#5a5866',ironL:'#8a8a9a',flag:'#1d1820',red:'#b0352b'};
function wheel(c,x,y,r,roll){c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,TAU);fs(c,SW.woodD,OUT,2.6);c.beginPath();c.arc(0,0,r-3,0,TAU);c.strokeStyle=RC(SW.iron);c.lineWidth=2.6;c.stroke();
  c.rotate(roll);c.strokeStyle=RC(SW.wood);c.lineWidth=3;c.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU;c.moveTo(0,0);c.lineTo(Math.cos(a)*(r-4),Math.sin(a)*(r-4))}c.stroke();
  c.beginPath();c.arc(0,0,r*.28,0,TAU);fs(c,SW.iron,OUT,1.6);c.fillStyle=RC(SW.ironL);for(let i=0;i<6;i++){const a=i/6*TAU+.5;ell(c,Math.cos(a)*(r-1.5),Math.sin(a)*(r-1.5),1.3,1.3);c.fill()}c.restore()}
/* a siege tower, origin = base centre, facing right; about 250 tall. o.crew draws goblins on top; o.bridge 0 raised .. 1 down */
function siegeTower(c,t,roll,o){o=o||{};const S=SW,yb=-26,yt=-214,wb=60,wt=47,fx=y=>lerp(wb,wt,(yb-y)/(yb-yt)),br=clamp(o.bridge||0,0,1);
  c.fillStyle=RC('rgba(20,12,10,.3)');ell(c,4,2,80,10);c.fill();
  /* the front face (towards the city), in shade */
  poly(c,[wb,yb,wb+15,yb-5,wt+15,yt-5,wt,yt]);fs(c,S.woodD,OUT,2.4);
  const body=c=>poly(c,[-wb,yb,wb,yb,wt,yt,-wt,yt]);
  body(c);c.fillStyle=RC(S.wood);c.fill();c.save();body(c);c.clip();
  for(let x=-wb,i=0;x<wb;x+=9,i++){c.fillStyle=RC(i%3===0?S.plank2:i%3===1?S.wood:'#94643a');c.fillRect(x,yt,9,yb-yt);c.strokeStyle=RC('rgba(40,20,10,.45)');c.lineWidth=1.2;c.beginPath();c.moveTo(x,yt);c.lineTo(x,yb);c.stroke()}
  c.fillStyle=lin(c,-wb,0,wb,0,[[0,'rgba(255,230,180,.18)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.22)']]);c.fillRect(-wb,yt,wb*2,yb-yt);
  /* X braces in the top storey */
  c.strokeStyle=RC(OUT);c.lineWidth=6;c.beginPath();c.moveTo(-fx(-150),-150);c.lineTo(fx(-208),-208);c.moveTo(fx(-150),-150);c.lineTo(-fx(-208),-208);c.stroke();c.strokeStyle=RC(S.woodL);c.lineWidth=3.4;c.stroke();
  /* hides over the lower storeys, stitched */
  const R=rng(o.seed||5);for(let i=0;i<9;i++){const x0=-wb-4+(i%3)*42+R()*6,y0=yb-4-Math.floor(i/3)*42-R()*6,w=44+R()*8,h=44+R()*8,col=[S.hide,S.hide2,S.hideL][(R()*3)|0];
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+w*.5,y0+3);c.lineTo(x0+w,y0-2);c.lineTo(x0+w+2,y0-h*.6);c.lineTo(x0+w-3,y0-h);c.lineTo(x0+w*.4,y0-h+4);c.lineTo(x0-2,y0-h+1);c.lineTo(x0+2,y0-h*.4);c.closePath();fs(c,col,OUT,1.6);
    c.strokeStyle=RC(S.hideD);c.lineWidth=1.2;c.beginPath();for(let k=0;k<5;k++){const sx=x0+w*.08+k*w*.2,sy=y0-h*.06;c.moveTo(sx-2,sy-2);c.lineTo(sx+2,sy+2)}c.stroke();
    c.fillStyle=RC('rgba(0,0,0,.12)');c.beginPath();c.moveTo(x0+w,y0-2);c.lineTo(x0+w+2,y0-h*.6);c.lineTo(x0+w-3,y0-h);c.lineTo(x0+w*.7,y0-h+2);c.lineTo(x0+w*.8,y0-4);c.closePath();c.fill()}
  c.restore();body(c);c.strokeStyle=RC(OUT);c.lineWidth=2.6;c.stroke();
  /* floors */
  for(const y of[yb,-88,-150,yt]){const w=fx(y)+4;rr(c,-w,y-4,w*2+15,8,2);fs(c,S.woodD,OUT,2);c.fillStyle=RC('rgba(255,220,170,.25)');c.fillRect(-w+2,y-3,w*2+10,2)}
  /* an arrow slit with eyes in it */
  rr(c,-46,-70,22,28,2);fs(c,S.woodD,OUT,1.8);c.strokeStyle=RC(S.iron);c.lineWidth=2;c.beginPath();c.moveTo(-46,-62);c.lineTo(-24,-62);c.moveTo(-46,-50);c.lineTo(-24,-50);c.stroke();
  for(const p of[[-30,-182],[12,-184]]){rr(c,p[0]-2.5,p[1]-10,5,20,2);fs(c,'#140c0c',OUT,1.4);if(Math.sin(t*1.3+p[0]*.3)>.75){c.fillStyle=RC('#ffd24a');ell(c,p[0]-1.5,p[1]-2,1.2,1.2);c.fill();ell(c,p[0]+1.5,p[1]-2,1.2,1.2);c.fill()}}
  /* the crew on top behind the wooden parapet */
  if(o.crew!==false){const ks=['skirm','gnaw','skirm'];for(let i=0;i<3;i++){c.save();c.translate(-28+i*26,yt-2+Math.sin(t*3+i)*1.2);stamp(c,'tc'+ks[i],enemyDraw(ks[i]),0,t+i,.95,false,null);c.restore()}}
  for(let i=0;i<7;i++){const x=-wt-4+i*15;rr(c,x,yt-24,11,24,1.5);fs(c,i%2?S.wood:S.plank2,OUT,2)}rr(c,-wt-6,yt-6,wt*2+12,8,2);fs(c,S.woodD,OUT,2);
  /* the drawbridge on the front, hinged at the top floor */
  c.save();c.translate(wt+14,yt+2);c.rotate(-Math.PI/2*(1-br)+.05*(1-br));rr(c,0,-6,70,12,2);fs(c,S.woodL,OUT,2.4);c.strokeStyle=RC(S.woodD);c.lineWidth=1.4;c.beginPath();for(let x=12;x<70;x+=12){c.moveTo(x,-6);c.lineTo(x,6)}c.stroke();
  c.fillStyle=RC(S.iron);for(const x of[20,58]){c.fillRect(x-2,-6,4,12)}c.restore();
  const bx=wt+14+Math.cos(-Math.PI/2*(1-br)+.05*(1-br))*66,by=yt+2+Math.sin(-Math.PI/2*(1-br)+.05*(1-br))*66;c.strokeStyle=RC('#3a3a44');c.lineWidth=1.6;c.setLineDash([3,2]);c.beginPath();c.moveTo(wt-6,yt-40);c.lineTo(bx,by);c.stroke();c.setLineDash([]);
  line(c,wt-6,yt-24,wt-6,yt-44,OUT,5);line(c,wt-6,yt-24,wt-6,yt-44,S.woodD,3);
  /* the banner of the host */
  const px=-wt+6;line(c,px,yt-20,px,yt-84,OUT,5);line(c,px,yt-20,px,yt-84,S.woodD,3);
  c.beginPath();for(let i=0;i<=6;i++){const u=i/6;c.lineTo(px+u*34,yt-82+Math.sin(t*4-u*3)*3*u)}for(let i=6;i>=0;i--){const u=i/6;c.lineTo(px+u*34-(i===6?6:0),yt-62+Math.sin(t*4-u*3+.5)*3*u-(i===6?-6:0)*0)}c.closePath();fs(c,S.flag,OUT,1.8);
  c.strokeStyle=RC(S.red);c.lineWidth=3;c.beginPath();for(let i=0;i<=6;i++){const u=i/6;c.lineTo(px+u*30,yt-72+Math.sin(t*4-u*3+.25)*3*u)}c.stroke();
  /* wheels */
  for(const x of[-38,0,38])wheel(c,x,-16,18,roll+x*.1)}
/* a covered ram on wheels ("the tortoise"), origin = base centre, facing right, about 200 long; o.swing -1..1 */
function ramShed(c,t,roll,o){o=o||{};const S=SW,sw=o.swing||0,lx=sw*14;
  c.fillStyle=RC('rgba(20,12,10,.3)');ell(c,4,2,104,11);c.fill();
  /* the crew underneath, pushing */
  for(const q of[[-66,'gnaw'],[-28,'brute'],[14,'gnaw']]){c.save();c.translate(q[0],0);stamp(c,'rc'+q[1],enemyDraw(q[1]),t*5+q[0],t,.82,false,null);c.restore()}
  /* the log on its chains, its iron head shaped like a ram's */
  c.strokeStyle=RC('#3a3a44');c.lineWidth=1.8;c.beginPath();for(const x of[-50,26]){c.moveTo(x,-80);c.lineTo(x+lx,-50)}c.stroke();
  sh(c,limbP(-92+lx,-48,98+lx,-48,15,15),S.wood,S.woodL,S.woodD,2.4,1.4,2);c.fillStyle=RC(S.iron);for(const x of[-66,-20,36,78]){c.fillRect(x+lx,-56,6,16)}
  c.save();c.translate(108+lx,-48);c.scale(1.35,1.35);sh(c,c=>{c.beginPath();c.moveTo(-12,-13);c.quadraticCurveTo(16,-18,25,-2);c.quadraticCurveTo(25,9,16,13);c.lineTo(-12,12);c.closePath()},S.iron,S.ironL,'#3a3844',2.4);
  c.beginPath();c.arc(-1,-7,11,-Math.PI*.9,Math.PI*.75);c.strokeStyle=RC(OUT);c.lineWidth=7.5;c.stroke();c.strokeStyle=RC('#d8cba8');c.lineWidth=4.6;c.stroke();
  c.strokeStyle=RC('rgba(120,100,80,.6)');c.lineWidth=1.2;c.beginPath();c.arc(-1,-7,11,-Math.PI*.5,Math.PI*.2);c.stroke();c.fillStyle=RC('#ff6a3a');ell(c,12,-6,2.4,2);c.fill();glow(c,12,-6,8,'255,110,50',.6);c.restore();
  /* the posts and the roof of wet hides on ribs */
  for(const x of[-78,-16,46])rr(c,x-4,-92,8,84,1.5),fs(c,S.woodD,OUT,2);
  const roof=c=>{c.beginPath();c.moveTo(-100,-58);c.quadraticCurveTo(-98,-104,-66,-112);c.lineTo(58,-112);c.quadraticCurveTo(90,-104,92,-58);c.quadraticCurveTo(-4,-66,-100,-58);c.closePath()};
  roof(c);c.fillStyle=RC(S.hideD);c.fill();c.save();roof(c);c.clip();c.fillStyle=lin(c,0,-112,0,-58,[[0,RC(S.hideL)],[.55,RC(S.hide)],[1,RC(S.hideD)]]);c.fillRect(-110,-120,210,70);
  const R=rng(o.seed||3);for(let i=0;i<8;i++){const x0=-96+i*26+R()*6;c.fillStyle=RC(i%2?S.hide2:S.hide);c.globalAlpha=.55;c.beginPath();c.moveTo(x0,-114);c.lineTo(x0+28,-114);c.lineTo(x0+26+R()*6,-56);c.lineTo(x0-2,-56);c.closePath();c.fill();c.globalAlpha=1}
  c.strokeStyle=RC(OUT);c.lineWidth=3.4;c.beginPath();for(let i=0;i<7;i++){const x=-84+i*28;c.moveTo(x,-112);c.quadraticCurveTo(x+3,-86,x-2,-58)}c.stroke();c.strokeStyle=RC(S.woodL);c.lineWidth=1.6;c.stroke();
  c.strokeStyle=RC(S.hideD);c.lineWidth=1.2;c.beginPath();for(let i=0;i<16;i++){const x=-92+i*12,y=-94+(i%3)*8;c.moveTo(x-2,y-2);c.lineTo(x+2,y+2)}c.stroke();
  c.fillStyle=RC('rgba(255,255,255,.18)');c.fillRect(-80,-110,150,5);c.restore();roof(c);c.strokeStyle=RC(OUT);c.lineWidth=2.6;c.stroke();
  for(let i=0;i<6;i++){const x=-60+i*22;spike(c,x,-112,-Math.PI/2+(i-2.5)*.08,9,3,S.ironL)}
  rr(c,-100,-62,194,8,2);fs(c,S.woodD,OUT,2);
  for(const x of[-62,0,58])wheel(c,x,-15,15,roll+x*.07)}
/* a galley under a black sail, origin = waterline centre, facing right; about 190 long */
function galley(c,t,o){o=o||{};const bob=Math.sin(t*1.4+(o.seed||0))*1.5,rk=Math.sin(t*1.1+(o.seed||0))*.02;c.save();c.translate(0,bob);c.rotate(rk);
  const oar=t*2.4+(o.seed||0);c.strokeStyle=RC('#2a1e1c');c.lineWidth=2.2;c.beginPath();for(let i=0;i<8;i++){const x=-64+i*16,a=Math.sin(oar+i*.15)*10;c.moveTo(x,-10);c.lineTo(x-8+a,12)}c.stroke();
  const hull=c=>{c.beginPath();c.moveTo(-96,-40);c.quadraticCurveTo(-88,-20,-80,-14);c.lineTo(76,-16);c.quadraticCurveTo(96,-20,104,-48);c.quadraticCurveTo(96,-22,84,-4);c.quadraticCurveTo(0,8,-82,2);c.quadraticCurveTo(-96,-12,-96,-40);c.closePath()};
  sh(c,hull,'#2e2228','#4e3a40','#1a1216',2.4);c.save();hull(c);c.clip();c.fillStyle=RC('#9a2a22');c.fillRect(-100,-12,210,5);c.restore();hull(c);c.strokeStyle=RC(OUT);c.lineWidth=2.4;c.stroke();
  for(let i=0;i<9;i++){c.beginPath();c.arc(-66+i*16,-16,5.5,0,TAU);fs(c,i%2?'#9a2a22':'#2a2228',OUT,1.4);c.fillStyle=RC('#c9a04a');ell(c,-66+i*16,-16,1.4,1.4);c.fill()}
  /* the prow's horned skull */
  c.save();c.translate(102,-48);c.scale(.6,.6);drawSkull(c,0,0,1);c.strokeStyle=RC(OUT);c.lineWidth=4;c.beginPath();c.moveTo(-6,-8);c.quadraticCurveTo(-14,-20,-6,-26);c.moveTo(6,-8);c.quadraticCurveTo(14,-20,8,-26);c.stroke();c.strokeStyle=RC('#e6dcc0');c.lineWidth=2;c.stroke();c.restore();
  /* the mast, the yard and the black sail */
  line(c,-4,-14,-4,-150,OUT,5.5);line(c,-4,-14,-4,-150,'#4a3020',3.2);
  const bl=Math.sin(t*1.3+(o.seed||0))*3;line(c,-58,-138,50,-142,OUT,5);line(c,-58,-138,50,-142,'#4a3020',2.8);
  const sail=c=>{c.beginPath();c.moveTo(-54,-137);c.lineTo(46,-141);c.quadraticCurveTo(62+bl,-92,44,-44);c.lineTo(-50,-42);c.quadraticCurveTo(-34+bl,-92,-54,-137);c.closePath()};
  sh(c,sail,'#1e1a22','#3c3442','#0e0b10',2.4,3,5);
  c.save();sail(c);c.clip();c.strokeStyle=RC('rgba(255,255,255,.07)');c.lineWidth=1.4;c.beginPath();for(let i=1;i<5;i++){c.moveTo(-54+i*20,-138);c.quadraticCurveTo(-44+i*20+bl,-92,-50+i*19,-42)}c.stroke();c.restore();
  c.beginPath();c.arc(-2,-92,19,0,TAU);c.strokeStyle=RC('#a82a22');c.lineWidth=4;c.stroke();c.save();c.translate(-2,-92);c.scale(1.3,1.3);drawSkull(c,0,0,1);c.restore();
  c.beginPath();for(let i=0;i<=6;i++){const u=i/6;c.lineTo(-4-u*40,-150+Math.sin(t*5-u*4)*3*u)}for(let i=6;i>=0;i--){const u=i/6;c.lineTo(-4-u*40,-144+Math.sin(t*5-u*4)*3*u-u*5)}c.closePath();fs(c,'#a82a22',OUT,1.4);
  c.restore();
  c.strokeStyle=RC('rgba(255,255,255,.55)');c.lineWidth=2;c.beginPath();c.moveTo(80,0);c.quadraticCurveTo(96,4,112,0);c.moveTo(-90,2);c.quadraticCurveTo(-120,6,-150,2);c.stroke()}
/* a river boat with a white sail (the first scene's trade), origin waterline centre, facing right; about 60 long */
function boat(c,t,seed,dir){c.save();c.translate(0,Math.sin(t*1.6+seed)*1);c.scale(dir||1,1);c.beginPath();c.moveTo(-30,-10);c.lineTo(28,-10);c.quadraticCurveTo(36,-12,40,-20);c.quadraticCurveTo(34,0,20,2);c.lineTo(-24,2);c.quadraticCurveTo(-32,-2,-30,-10);c.closePath();fs(c,'#8a5a32',OUT,2);
  c.fillStyle=RC('#c8a24a');c.fillRect(-26,-8,52,2.5);line(c,0,-10,0,-56,OUT,3.4);line(c,0,-10,0,-56,'#5a3a20',1.8);
  c.beginPath();c.moveTo(2,-54);c.quadraticCurveTo(26+Math.sin(t*1.3+seed)*2,-36,4,-14);c.closePath();fs(c,'#fbf6ea',OUT,1.8);c.beginPath();c.moveTo(-2,-50);c.quadraticCurveTo(-18,-34,-2,-16);c.closePath();fs(c,'#ece2cc',OUT,1.8);
  c.strokeStyle=RC('rgba(255,255,255,.7)');c.lineWidth=1.4;c.beginPath();c.moveTo(30,1);c.quadraticCurveTo(40,3,48,0);c.stroke();c.restore()}

/* ================= people on the roads ================= */
const FOLK=[{body:'#7a5a3a',hood:'#a4783e',skin:'#ecb98f',load:'sack'},{body:'#b04a3a',hood:'#f0e2c0',skin:'#ecb98f',load:'basket'},{body:'#5a6a8a',hood:'#3e4a66',skin:'#e0a880',load:'staff'},
  {body:'#2f5fb8',hood:'#c0c8d4',skin:'#ecb98f',load:'spear'},{body:'#6a7a3a',hood:'#4a5a2a',skin:'#d89a70',load:'pack'},{body:'#8a4a8a',hood:'#e8c048',skin:'#ecb98f',load:'none'}];
/* a traveller: origin = feet, facing right, about 30 tall */
function folk(c,kind,a,t){const F=FOLK[kind%FOLK.length],sw=Math.sin(a),bob=Math.abs(Math.cos(a))*1.2;
  line(c,-2,-10,-2-sw*4,0,OUT,4.6);line(c,2,-10,2+sw*4,0,OUT,4.6);line(c,-2,-10,-2-sw*4,-1,'#5a4030',2.6);line(c,2,-10,2+sw*4,-1,'#4a3424',2.6);
  c.save();c.translate(0,-bob);
  if(F.load==='pack'){rr(c,-11,-26,8,12,2);fs(c,'#8a6a3a',OUT,1.6)}
  c.beginPath();c.moveTo(-6,-22);c.quadraticCurveTo(0,-25,6,-22);c.lineTo(7,-8);c.quadraticCurveTo(0,-6,-7,-8);c.closePath();fs(c,F.body,OUT,1.8);c.fillStyle=RC('rgba(0,0,0,.15)');c.fillRect(2,-22,5,14);
  line(c,4,-20,6+sw*2,-12,OUT,3.6);line(c,4,-20,6+sw*2,-12,F.body,2);
  c.beginPath();c.arc(0,-27,5,0,TAU);fs(c,F.skin,OUT,1.6);c.fillStyle=RC(OUT);ell(c,2.6,-27.5,.8,1);c.fill();
  if(kind%FOLK.length===3){c.beginPath();c.arc(0,-29,5.4,Math.PI,0);fs(c,'#c0c8d4',OUT,1.4)}else{c.beginPath();c.arc(-.5,-28.5,5.6,Math.PI*1.05,-.1);c.quadraticCurveTo(-3,-26,-6,-23);c.closePath();fs(c,F.hood,OUT,1.4)}
  if(F.load==='sack'){c.beginPath();c.ellipse(-4,-25,6,4.5,-.4,0,TAU);fs(c,'#e9d7a6',OUT,1.6)}
  else if(F.load==='basket'){c.beginPath();c.moveTo(-1,-34);c.lineTo(9,-34);c.lineTo(8,-29);c.lineTo(0,-29);c.closePath();fs(c,'#c49a5a',OUT,1.4);c.fillStyle=RC('#e85a4a');ell(c,3,-35,1.6,1.4);c.fill();ell(c,6,-35,1.6,1.4);c.fill()}
  else if(F.load==='staff'){line(c,8,-30,9,0,OUT,3);line(c,8,-30,9,0,'#7a5432',1.6)}
  else if(F.load==='spear'){line(c,8,-44,8,0,OUT,3);line(c,8,-44,8,0,'#7a5432',1.6);poly(c,[6.4,-44,8,-50,9.6,-44]);fs(c,'#d8dde6',OUT,1)}
  c.restore()}
/* a knight riding in, origin = feet, facing right */
function rider(c,a,t){const K=KIT();c.save();c.scale(.5,.5);K.horse(c,a,t);c.restore();
  c.save();c.translate(2,-30);line(c,-2,0,4,8,OUT,4);line(c,-2,0,4,7,'#5a6070',2.4);c.beginPath();c.moveTo(-6,-14);c.lineTo(6,-14);c.lineTo(6,0);c.lineTo(-6,0);c.closePath();fs(c,'#2f5fb8',OUT,1.6);
  c.fillStyle=RC('#e8c048');c.fillRect(-1.5,-13,3,12);c.beginPath();c.arc(0,-19,5,0,TAU);fs(c,'#c8ced8',OUT,1.6);c.fillStyle=RC(OUT);c.fillRect(0,-20,5,1.4);
  line(c,4,-8,16,-40,OUT,3);line(c,4,-8,16,-40,'#7a5432',1.6);c.beginPath();c.moveTo(15.4,-38);for(let i=0;i<=4;i++){const u=i/4;c.lineTo(15.6-u*14,-38+Math.sin(t*6-u*3)*1.5*u+u*.5)}c.lineTo(15,-33);c.closePath();fs(c,'#e8c048',OUT,1);c.restore()}

/* ================= crowds, stamped from small pictures =================
   draw(c,a,t) at the origin; one picture per kind, pose and pixel scale: ten walking frames over two strides, six idle frames over two seconds.
   Scales are rounded to steps of about 15%, so a crowd at one depth shares its pictures. */
const SPR={};let sprN=0;const SWF=10;
function stamp(c,id,draw,a,t,s,flip,remap,box){const m=c.getTransform(),px=Math.hypot(m.a,m.b)*s,q=Math.pow(2,Math.round(Math.log2(Math.max(.1,px))*5)/5),W4=4*Math.PI,fr=a?Math.floor((((a%W4)+W4)%W4)/W4*SWF):SWF+Math.floor((((t%2)+2)%2)/2*6),key=id+'|'+fr+'|'+q.toFixed(3)+'|'+(remap||'');
  let S=SPR[key];if(!S){if(sprN>700){for(const k in SPR)delete SPR[k];sprN=0}const B=box||[-58,-96,116,110],cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(B[2]*q));cv.height=Math.max(1,Math.ceil(B[3]*q));const x=cv.getContext('2d');x.setTransform(q,0,0,q,-B[0]*q,-B[1]*q);x.lineJoin='round';x.lineCap='round';
    const r0=REMAP,d0=DEAD;if(remap)REMAP=()=>remap;DEAD=false;try{draw(x,fr<SWF?fr/SWF*W4+.001:0,fr<SWF?fr/SWF*2:(fr-SWF)/6*2)}finally{REMAP=r0;DEAD=d0}S=SPR[key]={cv,B};sprN++}
  c.save();c.scale(flip?-s:s,s);c.drawImage(S.cv,S.B[0],S.B[1],S.B[2],S.B[3]);c.restore()}
const enemyDraw=k=>(x,a,t)=>ENEMY_ART[k](x,a,0,t,{});
const strikeDraw=(k,kk)=>(x,a,t)=>ENEMY_ART[k](x,0,kk,t,{});
/* the king's men, also stamped: TROOP_ART.knight restores the canvas once more than it saves, so draw it only into its own pictures */
const troopDraw=(k,kk)=>(x,a,t)=>TROOP_ART[k](x,a,kk||0,t);const TBOX=[-50,-82,100,96];

/* ================= the city's stones (scene 1, painted once) ================= */
const CW={wall:'#f2eef6',wallL:'#ffffff',wallD:'#bdbbd0',wallDD:'#9a98b4',roof:'#3f6fc2',roofL:'#78a4e6',roofD:'#294d8e',gold:'#ecc24c',goldL:'#fff0a8',goldD:'#b08a2a'};
/* a round tower: base centre, radius, body height; returns the point its flag flies from */
function rTower(x,cx,by,r,h,o){o=o||{};const C=o.pal||CW,ry=r*.32,top=by-h,lw=o.lw||Math.max(1.2,r*.12);
  x.beginPath();x.moveTo(cx-r,top);x.lineTo(cx-r,by);x.ellipse(cx,by,r,ry,0,Math.PI,0,true);x.lineTo(cx+r,top);x.closePath();
  x.fillStyle=lin(x,cx-r,0,cx+r,0,[[0,C.wallL],[.3,C.wall],[.72,C.wallD],[1,C.wallDD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=lw;x.stroke();
  x.save();x.clip();x.strokeStyle='rgba(60,60,100,.16)';x.lineWidth=Math.max(.6,r*.05);for(let y=top+r*.55;y<by;y+=r*.5){x.beginPath();x.ellipse(cx,y,r,ry,0,0,Math.PI);x.stroke()}x.restore();
  if(o.win!==false)for(const f of[.38,.68]){const wy=top+h*f;if(wy>by-r*.4)continue;rr(x,cx-r*.36-r*.1,wy,r*.22,r*.42,r*.1);x.fillStyle=o.lit?'#ffc65a':'#3a3450';x.fill()}
  /* the parapet ring */
  const pr=r*1.14;x.beginPath();x.ellipse(cx,top,pr,pr*.32,0,0,TAU);x.fillStyle=C.wallD;x.fill();x.strokeStyle=OUT;x.lineWidth=lw;x.stroke();
  x.beginPath();x.moveTo(cx-pr,top);x.lineTo(cx-pr,top-r*.42);x.ellipse(cx,top-r*.42,pr,pr*.32,0,Math.PI,0,true);x.lineTo(cx+pr,top);x.ellipse(cx,top,pr,pr*.32,0,0,Math.PI);x.closePath();
  x.fillStyle=lin(x,cx-pr,0,cx+pr,0,[[0,C.wallL],[.35,C.wall],[1,C.wallDD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=lw;x.stroke();
  x.fillStyle=C.wallDD;for(let i=1;i<6;i++){const a=Math.PI-i/6*Math.PI,mx=cx+Math.cos(a)*pr;x.fillRect(mx-r*.07,top-r*.42+Math.sin(a)*pr*.32-1,r*.14,r*.24)}
  if(o.roof===0)return[cx,top-r*.5];
  const rh=r*(o.roof||2.1);x.beginPath();x.moveTo(cx-pr-r*.08,top-r*.5);x.lineTo(cx,top-r*.5-rh);x.lineTo(cx+pr+r*.08,top-r*.5);x.ellipse(cx,top-r*.5,pr+r*.08,(pr+r*.08)*.3,0,0,Math.PI);x.closePath();
  x.fillStyle=lin(x,cx-pr,0,cx+pr,0,[[0,C.roofL],[.4,C.roof],[1,C.roofD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=lw;x.stroke();
  x.save();x.clip();x.strokeStyle='rgba(20,30,70,.28)';x.lineWidth=Math.max(.6,r*.05);for(let i=1;i<6;i++){const f=i/6;x.beginPath();x.moveTo(cx,top-r*.5-rh);x.lineTo(cx-pr+f*pr*2,top-r*.5+Math.sin(f*Math.PI)*pr*.3);x.stroke()}x.restore();
  x.fillStyle=C.gold;x.beginPath();x.arc(cx,top-r*.5-rh,r*.16,0,TAU);x.fill();x.strokeStyle=OUT;x.lineWidth=lw*.7;x.stroke();
  return[cx,top-r*.5-rh-r*.1]}
/* a wall along part of an ellipse; side 1 = the near arc (we see its outer face), -1 = the far arc (its inner face) */
function arcWall(x,E,a0,a1,h,o){o=o||{};const C=o.pal||CW,P=th=>[E.cx+E.rx*Math.cos(th),E.cy+E.ry*Math.sin(th)],n=Math.max(8,Math.ceil(Math.abs(a1-a0)*E.rx/5)),lw=o.lw||1.6,far=o.far;
  const top=[],bot=[];for(let i=0;i<=n;i++){const p=P(a0+(a1-a0)*i/n);top.push([p[0],p[1]-h]);bot.push(p)}
  x.beginPath();top.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));for(let i=n;i>=0;i--)x.lineTo(bot[i][0],bot[i][1]);x.closePath();
  x.fillStyle=far?lin(x,E.cx-E.rx,0,E.cx+E.rx,0,[[0,C.wallDD],[.6,C.wallD],[1,C.wall]]):lin(x,E.cx-E.rx,0,E.cx+E.rx,0,[[0,C.wallL],[.35,C.wall],[.8,C.wallD],[1,C.wallDD]]);x.fill();
  x.save();x.clip();x.strokeStyle='rgba(60,60,100,.15)';x.lineWidth=.8;for(let f=.3;f<1;f+=.3){x.beginPath();top.forEach((p,i)=>{const y=lerp(p[1],bot[i][1],f);i?x.lineTo(p[0],y):x.moveTo(p[0],y)});x.stroke()}
  for(let i=0;i<n;i+=2){const p=top[i],q=bot[i];x.beginPath();x.moveTo(p[0],lerp(p[1],q[1],(i%4?.3:0)));x.lineTo(p[0],lerp(p[1],q[1],(i%4?.6:.3)));x.stroke()}
  x.fillStyle='rgba(30,30,60,.18)';x.beginPath();top.forEach((p,i)=>i?x.lineTo(p[0],p[1]+h*.18):x.moveTo(p[0],p[1]+h*.18));for(let i=n;i>=0;i--)x.lineTo(top[i][0],top[i][1]);x.fill();x.restore();
  x.strokeStyle=OUT;x.lineWidth=lw;x.stroke();
  /* walkway and merlons */
  const mh=o.mh||Math.max(3,h*.16),mw=o.mw||Math.max(3,h*.14);x.fillStyle=far?C.wallDD:C.wallD;
  for(let i=0;i<=n;i+=1){if(i%2)continue;const p=top[i];rr(x,p[0]-mw/2,p[1]-mh,mw,mh+1,.6);x.fillStyle=far?C.wallD:C.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=lw*.7;x.stroke()}
  return{top,bot}}
/* a house seen from the front and a little above: base centre, width, wall height */
function house(x,hx,hy,w,hh,R,o){o=o||{};const d=w*(.45+R()*.2),vx=d*.35,vy=-d*.5,rh=w*(.34+R()*.18),L=hx-w/2,Rr=hx+w/2,T=hy-hh,lw=o.lw||Math.max(.8,w*.06),
  walls=o.walls||['#f6eedc','#efe2c6','#f2e6d2','#e8dccb','#f8f2e6'],roofs=o.roofs||[['#c8603a','#e88a5a','#94402a'],['#b8523a','#d8785a','#843222'],['#d27848','#f0a070','#9a4a28'],['#4a6aa8','#7a9ad0','#30487a']],
  wc=walls[(R()*walls.length)|0],rc=roofs[(R()*roofs.length)|0],gable=R()<.45;
  x.lineWidth=lw;x.strokeStyle=OUT;
  /* side face */
  poly(x,[Rr,hy,Rr+vx,hy+vy,Rr+vx,T+vy,Rr,T]);x.fillStyle=o.side||'#c9bfae';x.fill();x.stroke();
  if(!gable){const RL=[L+vx*.5,T+vy*.5-rh],RR=[Rr+vx*.5,T+vy*.5-rh];
    poly(x,[Rr,T,Rr+vx,T+vy,RR[0],RR[1]]);x.fillStyle=o.side||'#d8cfbe';x.fill();x.stroke();
    x.fillStyle=wc;x.fillRect(L,T,w,hh);x.strokeRect(L,T,w,hh);
    poly(x,[L-w*.06,T+lw,Rr+w*.06,T+lw,RR[0],RR[1],RL[0],RL[1]]);x.fillStyle=lin(x,0,RL[1],0,T,[[0,rc[1]],[1,rc[0]]]);x.fill();x.stroke();
    x.strokeStyle=rc[2];x.lineWidth=lw*.6;x.beginPath();for(let f=.33;f<1;f+=.33){x.moveTo(lerp(L-w*.06,RL[0],f),lerp(T,RL[1],f));x.lineTo(lerp(Rr+w*.06,RR[0],f),lerp(T,RR[1],f))}x.stroke()}
  else{const A=[hx,T-rh];poly(x,[A[0],A[1],Rr+w*.06,T+lw,Rr+w*.06+vx,T+lw+vy,A[0]+vx,A[1]+vy]);x.fillStyle=rc[2];x.fill();x.stroke();
    poly(x,[L-w*.06,T+lw,A[0],A[1],A[0]+vx,A[1]+vy,L-w*.06+vx,T+lw+vy]);x.fillStyle=rc[1];x.fill();x.stroke();
    poly(x,[L,hy,Rr,hy,Rr,T,A[0],A[1]+lw,L,T]);x.fillStyle=wc;x.fill();x.stroke();
    poly(x,[L-w*.08,T+lw*1.5,A[0],A[1]-lw,Rr+w*.08,T+lw*1.5,Rr+w*.08,T+lw*.2,A[0],A[1]-lw*2.4,L-w*.08,T+lw*.2]);x.fillStyle=rc[0];x.fill();x.stroke()}
  /* windows, a door */
  const lit=o.lit,wn=w>13?2:1;for(let i=0;i<wn;i++){const wx=wn===1?hx-w*.1:L+w*(.22+i*.42),wy=T+hh*.25;x.fillStyle=lit&&R()<.8?'#ffc65a':'#4a4058';x.fillRect(wx,wy,w*.16,hh*.26)}
  if(hh>8&&R()<.6){x.fillStyle=o.door||'#6a4428';x.fillRect(hx-w*.08,hy-hh*.42,w*.16,hh*.42)}
  if(R()<.35){const cx=hx+w*.25,cy=T-rh*.4;x.fillStyle='#9a8a7a';x.fillRect(cx,cy-w*.22,w*.12,w*.25);x.strokeStyle=OUT;x.lineWidth=lw*.8;x.strokeRect(cx,cy-w*.22,w*.12,w*.25)}}

/* =============== 1: every road ends at one city - a golden morning, the camera pushing in =============== */
const E1={cx:640,cy:404,rx:256,ry:60},E2={cx:640,cy:302,rx:150,ry:33};
const onE=(E,th,f)=>[E.cx+E.rx*(f||1)*Math.cos(th),E.cy+E.ry*(f||1)*Math.sin(th)];
const PI=Math.PI;
/* the towers: ellipse, angle, radius, body height, roof */
const TW1=[[E1,0,14,50],[E1,.17*PI,14,50],[E1,.33*PI,14,52],[E1,.67*PI,14,52],[E1,.83*PI,14,50],[E1,PI,14,50],
  [E2,0,13,60],[E2,.27*PI,13,62],[E2,.73*PI,13,62],[E2,PI,13,60]];
const TWB=[[E1,1.2*PI,12,46],[E1,1.8*PI,12,46],[E2,1.2*PI,12,58],[E2,1.8*PI,12,58]];
const apexOf=(cx,by,r,h,roof)=>[cx,by-h-r*.5-r*(roof||2.1)-r*.1];
function pennant(c,x,y,t,len,col,col2,ph){const py=y-len*.7;line(c,x,y,x,py-len*.1,OUT,2.4);line(c,x,y,x,py-len*.1,'#7a6a58',1.2);
  const pt=u=>[x+u*len,py+u*len*.1+Math.sin(t*4.2+ph-u*4)*len*.09*u];
  c.beginPath();for(let i=0;i<=6;i++){const p=pt(i/6);c.lineTo(p[0],p[1])}const e=pt(1);c.lineTo(e[0]-len*.16,e[1]+len*.14);c.lineTo(e[0],e[1]+len*.27);
  for(let i=6;i>=0;i--){const p=pt(i/6);c.lineTo(p[0],p[1]+len*.34-i/6*len*.08)}c.closePath();fs(c,col,OUT,1.4);
  c.strokeStyle=col2;c.lineWidth=len*.07;c.beginPath();for(let i=0;i<=5;i++){const p=pt(i/6);c.lineTo(p[0],p[1]+len*.17-i/6*len*.03)}c.stroke()}
/* the royal standard: blue, a gold border and a gold crown */
function royal(c,x,y,t,w,h){const m=(u,v)=>[x+u*w+Math.sin(t*2.6-u*3)*w*.03*u,y+v*h+Math.sin(t*3.1-u*4.2)*h*.16*u+u*h*.06];
  c.beginPath();for(let i=0;i<=8;i++){const p=m(i/8,0);c.lineTo(p[0],p[1])}for(let i=0;i<=4;i++){const p=m(1,i/4);c.lineTo(p[0],p[1])}for(let i=8;i>=0;i--){const p=m(i/8,1);c.lineTo(p[0],p[1])}c.closePath();fs(c,'#2f5fb8',OUT,2);
  c.strokeStyle='#ecc24c';c.lineWidth=h*.09;c.beginPath();for(let i=0;i<=8;i++){const p=m(.06+i/8*.88,.12);c.lineTo(p[0],p[1])}for(let i=8;i>=0;i--){const p=m(.06+i/8*.88,.88);c.lineTo(p[0],p[1])}c.closePath();c.stroke();
  c.fillStyle='rgba(255,255,255,.14)';c.beginPath();for(let i=0;i<=8;i++){const p=m(i/8,.02);c.lineTo(p[0],p[1])}for(let i=8;i>=0;i--){const p=m(i/8,.3);c.lineTo(p[0],p[1])}c.fill();
  const q=m(.5,.52),q2=m(.56,.52),a=Math.atan2(q2[1]-q[1],q2[0]-q[0]);c.save();c.translate(q[0],q[1]);c.rotate(a);const s=h/34;c.scale(s,s);
  c.beginPath();c.moveTo(-10,7);c.lineTo(-12,-6);c.lineTo(-5,0);c.lineTo(0,-10);c.lineTo(5,0);c.lineTo(12,-6);c.lineTo(10,7);c.closePath();fs(c,'#ecc24c',OUT,1.4);c.fillStyle='#c8443a';ell(c,0,3,2,2);c.fill();c.restore()}
function boxT(x,x0,x1,by,h,vx,vy,o){o=o||{};const C=CW,top=by-h,lw=o.lw||1.6;
  poly(x,[x1,by,x1+vx,by+vy,x1+vx,top+vy,x1,top]);x.fillStyle=C.wallDD;x.fill();x.strokeStyle=OUT;x.lineWidth=lw;x.stroke();
  x.fillStyle=lin(x,x0,0,x1,0,[[0,C.wallL],[.35,C.wall],[1,C.wallD]]);x.fillRect(x0,top,x1-x0,h);x.strokeRect(x0,top,x1-x0,h);
  x.strokeStyle='rgba(60,60,100,.14)';x.lineWidth=.8;x.beginPath();for(let y=top+7;y<by;y+=7){x.moveTo(x0,y);x.lineTo(x1,y)}x.stroke();
  if(o.merlon!==false){const n=Math.max(2,Math.round((x1-x0)/7));for(let i=0;i<n;i++){const mx=x0+i*(x1-x0)/(n-1)-2.5;x.fillStyle=C.wall;x.fillRect(mx,top-5,5,5);x.strokeStyle=OUT;x.lineWidth=lw*.7;x.strokeRect(mx,top-5,5,5)}
    for(let i=1;i<3;i++){const mx=x1+vx*i/3-2,my=top+vy*i/3;x.fillStyle=C.wallD;x.fillRect(mx,my-5,4,5);x.strokeRect(mx,my-5,4,5)}}}
/* the gate: an arch, a raised portcullis */
function gateArch(x,cx,by,w,h,lit){x.beginPath();x.moveTo(cx-w/2,by);x.lineTo(cx-w/2,by-h+w/2);x.arc(cx,by-h+w/2,w/2,PI,0);x.lineTo(cx+w/2,by);x.closePath();x.fillStyle=lit?'#ffcf7a':'#3a2c30';x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();
  x.save();x.clip();x.fillStyle=lit?'rgba(255,240,200,.6)':'rgba(255,220,160,.25)';x.fillRect(cx-w/2,by-h*.5,w,h*.5);x.strokeStyle='#5a5a6a';x.lineWidth=1.4;x.beginPath();for(let i=1;i<5;i++){const gx=cx-w/2+i*w/5;x.moveTo(gx,by-h);x.lineTo(gx,by-h*.72)}x.moveTo(cx-w/2,by-h*.78);x.lineTo(cx+w/2,by-h*.78);x.stroke();x.restore()}
function vBanner(x,cx,y,w,h,col,col2){x.beginPath();x.moveTo(cx-w/2,y);x.lineTo(cx+w/2,y);x.lineTo(cx+w/2,y+h);x.lineTo(cx,y+h-w*.45);x.lineTo(cx-w/2,y+h);x.closePath();x.fillStyle=col;x.fill();x.strokeStyle=OUT;x.lineWidth=1.3;x.stroke();
  x.strokeStyle=col2;x.lineWidth=w*.12;x.beginPath();x.moveTo(cx-w*.3,y+2);x.lineTo(cx-w*.3,y+h-w*.4);x.moveTo(cx+w*.3,y+2);x.lineTo(cx+w*.3,y+h-w*.4);x.stroke();x.fillStyle=col2;ell(x,cx,y+h*.4,w*.2,w*.2);x.fill()}
/* the whole city on its hill, painted once in stage units */
function paintCity1(x){const R=rng(71);
  /* the hill: a green dome lit from the left, a crown of rock under the wall, a causeway up to the gate */
  const hillTop=()=>{x.moveTo(150,552);x.bezierCurveTo(250,548,292,486,338,440);x.quadraticCurveTo(362,414,388,400);for(let i=0;i<=40;i++){const p=onE(E1,PI+i/40*PI);x.lineTo(p[0],p[1]-8-Math.sin(i/40*PI)*30)}x.quadraticCurveTo(918,414,942,440);x.bezierCurveTo(988,486,1030,548,1130,552)},hill=()=>{x.beginPath();hillTop();x.closePath()};
  hill();x.fillStyle=vg(x,330,538,[[0,'#b4d87c'],[.5,'#94c25c'],[1,'#76a646']]);x.fill();x.save();hill();x.clip();
  x.fillStyle=lin(x,300,0,1120,0,[[0,'rgba(255,240,190,.2)'],[.45,'rgba(0,0,0,0)'],[1,'rgba(30,40,80,.3)']]);x.fillRect(140,330,1000,230);
  for(let i=0;i<340;i++){const X=170+R()*940,Y=410+R()*128;x.strokeStyle=R()<.5?'rgba(50,90,30,.35)':'rgba(230,250,170,.4)';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*3,Y-3-R()*4);x.stroke()}
  for(let i=0;i<40;i++){const X=180+R()*920,Y=470+R()*66;x.fillStyle=R()<.5?'#6a9a40':'#5a8a38';ell(x,X,Y,5+R()*9,3+R()*3);x.fill()}x.restore();
  x.beginPath();hillTop();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
  const rk=[];for(let i=0;i<=48;i++){const th=PI-i/48*PI,p=onE(E1,th),d=14+Math.sin(th)*18+Math.sin(i*2.7)*3+Math.sin(i*1.3)*3;rk.push([p[0],p[1]+d])}
  const cliff=()=>{x.beginPath();for(let i=0;i<=48;i++){const p=onE(E1,PI-i/48*PI);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}for(let i=48;i>=0;i--)x.lineTo(rk[i][0],rk[i][1]);x.closePath()};
  cliff();x.fillStyle=lin(x,384,0,896,0,[[0,'#eadabb'],[.45,'#cbb595'],[1,'#958274']]);x.fill();x.save();cliff();x.clip();
  for(let i=0;i<90;i++){const X=384+R()*512,Y=404+R()*96,w=6+R()*18;x.strokeStyle='rgba(90,70,60,.38)';x.lineWidth=1.3;x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X,Y-3,X+w,Y+1);x.stroke();x.strokeStyle='rgba(255,248,225,.35)';x.beginPath();x.moveTo(X-w,Y-2);x.quadraticCurveTo(X,Y-5,X+w*.6,Y-2);x.stroke()}
  for(let i=0;i<14;i++){const X=400+R()*480,Y=440+R()*40;x.strokeStyle='rgba(70,50,50,.35)';x.lineWidth=1.4;x.beginPath();x.moveTo(X,Y-12);x.lineTo(X+(R()-.5)*6,Y);x.lineTo(X+(R()-.5)*8,Y+10);x.stroke()}x.restore();
  cliff();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();
  for(let i=0;i<=48;i+=1){const p=rk[i];if(Math.abs(p[0]-640)<34)continue;x.fillStyle=i%2?'#7fae4c':'#98c860';ell(x,p[0]+(R()-.5)*6,p[1]+1,5+R()*6,3+R()*2);x.fill()}
  const tr=[];for(let i=0;i<60;i++){const X=200+R()*880,f=Math.abs(X-640)/440,top=lerp(500,476,f*f)+8,Y=top+R()*(546-top);if(Math.abs(X-640)<56||Y>544)continue;tr.push([X,Y,.62+R()*.4])}
  tr.sort((a,b)=>a[1]-b[1]);for(const q of tr)KIT().roundTree(x,q[0],q[1],q[2],R,'#3f6e2c','#56923a','#8cc65a');
  /* the causeway up to the gate, walled each side */
  x.beginPath();x.moveTo(600,548);x.lineTo(680,548);x.lineTo(658,468);x.lineTo(622,468);x.closePath();x.fillStyle=vg(x,468,548,[[0,'#dcc8a0'],[1,'#efd9aa']]);x.fill();x.strokeStyle=OUT;x.lineWidth=1.6;x.stroke();
  x.strokeStyle='rgba(120,90,60,.35)';x.lineWidth=1;x.beginPath();for(let y=474;y<548;y+=6){const f=(y-468)/80;x.moveTo(lerp(622,600,f),y);x.lineTo(lerp(658,680,f),y)}x.stroke();
  for(const s of[-1,1]){x.beginPath();x.moveTo(640+s*18,468);x.lineTo(640+s*40,548);x.lineTo(640+s*45,546);x.lineTo(640+s*23,466);x.closePath();x.fillStyle=s<0?CW.wall:CW.wallD;x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke();
    for(let k=0;k<6;k++){const f=k/6+.06,px=lerp(640+s*20,640+s*42,f),py=lerp(467,547,f);x.fillStyle=CW.wall;x.fillRect(px-1.6,py-4,3.2,4);x.strokeStyle=OUT;x.lineWidth=.8;x.strokeRect(px-1.6,py-4,3.2,4)}}
  /* the town's floor */
  x.beginPath();x.ellipse(E1.cx,E1.cy,E1.rx-4,E1.ry-3,0,0,TAU);x.fillStyle='#c9bd98';x.fill();
  x.beginPath();x.ellipse(E2.cx,E2.cy+4,E2.rx+12,E2.ry+10,0,0,TAU);x.fillStyle='#d8ccaa';x.fill();
  /* the far sides of the outer wall */
  arcWall(x,E1,PI,1.2*PI,30,{far:1});arcWall(x,E1,1.8*PI,2*PI,30,{far:1});
  /* houses: the back sides first, then the inner ring and keep, then the front */
  const HS=[];for(let ring=0;ring<7;ring++){const f=(ring+.5)/7,E={cx:640,cy:lerp(306,402,f),rx:lerp(160,244,f),ry:lerp(36,56,f)},n=Math.round(lerp(26,40,f));
    for(let i=0;i<n;i++){const th=(i+R()*.7)/n*TAU,p=onE(E,th),w=lerp(12,19,f)*(.8+R()*.45);if(Math.sin(th)>0&&Math.abs(p[0]-640)<15)continue;if(Math.sin(th)<0&&Math.abs(Math.cos(th))<.55)continue;
      if(Math.hypot(p[0]-762,(p[1]-392)*1.6)<30)continue;HS.push({x:p[0],y:p[1],w,hh:w*(.55+R()*.3),back:Math.sin(th)<0,tree:R()<.09})}}
  HS.sort((a,b)=>a.y-b.y);
  const H2=(h)=>{if(h.tree)KIT().roundTree(x,h.x,h.y+2,.75,R,'#3f6e2c','#56923a','#8cc65a');else house(x,h.x,h.y,h.w,h.hh,R,{lw:1.1})};
  for(const h of HS)if(h.back)H2(h);
  for(const t of TWB.slice(0,2)){const p=onE(t[0],t[1]);rTower(x,p[0],p[1],t[2],t[3],{})}
  arcWall(x,E2,PI,2*PI,38,{far:1});for(const t of TWB.slice(2)){const p=onE(t[0],t[1]);rTower(x,p[0],p[1],t[2],t[3],{})}
  /* the keep: a hall, two round towers, the great square tower with its spire */
  boxT(x,588,692,300,54,14,-10,{merlon:false});
  poly(x,[584,248,696,248,708,238,690,222,602,222]);x.fillStyle=lin(x,584,0,708,0,[[0,CW.roofL],[.5,CW.roof],[1,CW.roofD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=1.6;x.stroke();
  for(let i=0;i<6;i++){const wx=596+i*16;if(wx>612&&wx<668)continue;x.beginPath();x.moveTo(wx,290);x.lineTo(wx,272);x.arc(wx+4,272,4,PI,0);x.lineTo(wx+8,290);x.closePath();x.fillStyle='#3a4670';x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke();x.fillStyle='rgba(255,230,160,.6)';x.fillRect(wx+1,274,2,10)}
  for(const s of[-1,1]){rTower(x,640+s*64,304,16,98,{roof:2.4})}
  boxT(x,614,666,300,146,13,-9,{});
  for(const s of[-1,1]){const bx=640+s*26+(s>0?6:0);x.beginPath();x.arc(bx,152,6,0,TAU);x.fillStyle=CW.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke();poly(x,[bx-7,150,bx,128,bx+7,150]);x.fillStyle=s<0?CW.roofL:CW.roof;x.fill();x.stroke();x.fillStyle=CW.gold;ell(x,bx,128,1.8,1.8);x.fill()}
  poly(x,[612,150,640,90,668,150]);x.fillStyle=lin(x,612,0,668,0,[[0,CW.roofL],[.5,CW.roof],[1,CW.roofD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();
  poly(x,[668,150,640,90,679,142]);x.fillStyle=CW.roofD;x.fill();x.stroke();
  x.strokeStyle='rgba(20,30,70,.3)';x.lineWidth=.9;x.beginPath();for(let i=1;i<6;i++){const f=i/6;x.moveTo(lerp(640,612,f),lerp(90,150,f));x.lineTo(lerp(640,668,f),lerp(90,150,f))}x.stroke();
  poly(x,[634,134,640,122,646,134,646,140,634,140]);x.fillStyle=CW.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke();x.fillStyle='#3a4670';x.fillRect(638,130,4,8);
  x.fillStyle=CW.gold;x.beginPath();x.arc(640,88,3,0,TAU);x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke();
  x.beginPath();x.moveTo(632,226);x.lineTo(632,206);x.arc(640,206,8,PI,0);x.lineTo(648,226);x.closePath();x.fillStyle='#3a4670';x.fill();x.strokeStyle=OUT;x.lineWidth=1.4;x.stroke();x.fillStyle='rgba(255,230,160,.65)';x.fillRect(634,206,3,18);
  for(const wy of[172,188]){for(const wx of[626,650]){rr(x,wx,wy,5,10,2.5);x.fillStyle='#3a4670';x.fill()}}
  vBanner(x,621,160,9,46,'#2f5fb8','#ecc24c');vBanner(x,659,160,9,46,'#2f5fb8','#ecc24c');
  /* the inner wall's near side, its towers and its gate */
  arcWall(x,E2,0,PI,38,{});
  for(const t of TW1.slice(6)){const p=onE(t[0],t[1]);rTower(x,p[0],p[1],t[2],t[3],{})}
  boxT(x,626,654,336,46,6,-4,{});gateArch(x,640,336,12,22);for(const s of[-1,1])rTower(x,640+s*17,337,8,52,{roof:2.2});
  /* the near town: houses, gardens, a church with a spire, the market by the gate */
  const fr=HS.filter(h=>!h.back);const extra=[{y:392,ch:1},{y:452,mk:-1},{y:452,mk:1}];const all=fr.concat(extra).sort((a,b)=>a.y-b.y);
  for(const h of all){if(h.ch){house(x,752,392,30,22,rng(4),{lw:1.2,walls:['#f4ecdc'],roofs:[['#4a6aa8','#7a9ad0','#30487a']]});boxT(x,770,782,394,46,5,-4,{merlon:false});poly(x,[768,348,776,306,784,348]);x.fillStyle=CW.roof;x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke();poly(x,[784,348,776,306,788,345]);x.fillStyle=CW.roofD;x.fill();x.stroke();x.fillStyle=CW.gold;ell(x,776,305,1.6,1.6);x.fill();rr(x,773,360,6,8,3);x.fillStyle='#3a4670';x.fill();continue}
    if(h.mk){for(let i=0;i<3;i++){const mx=640+h.mk*(26+i*16),my=448+i*3;x.fillStyle='#8a6a48';x.fillRect(mx-6,my-6,12,6);x.beginPath();x.moveTo(mx-8,my-6);x.lineTo(mx+8,my-6);x.lineTo(mx+6,my-11);x.lineTo(mx-6,my-11);x.closePath();x.fillStyle=['#c8443a','#ecc24c','#2f72b3'][(i+(h.mk>0?1:0))%3];x.fill();x.strokeStyle=OUT;x.lineWidth=1;x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.fillRect(mx-6,my-10,2.5,3);x.fillRect(mx-1,my-10,2.5,3);x.fillRect(mx+4,my-10,2,3)}continue}
    H2(h)}
  /* the avenue from gate to gate */
  x.beginPath();x.moveTo(632,466);x.lineTo(648,466);x.lineTo(645,338);x.lineTo(635,338);x.closePath();x.fillStyle='#ead9b4';x.fill();x.strokeStyle='rgba(120,90,60,.4)';x.lineWidth=.8;x.stroke();
  for(let i=0;i<14;i++){const y=344+i*9,xx=636+((i*7)%8);x.fillStyle=['#2f5fb8','#c8443a','#7a5a3a','#6a7a3a'][i%4];x.fillRect(xx,y-3,2,3);x.fillStyle='#ecb98f';x.fillRect(xx,y-4.4,2,1.6)}
  /* the outer wall's near side, its towers and the great gate */
  arcWall(x,E1,0,PI,30,{});
  for(const t of TW1.slice(0,6)){const p=onE(t[0],t[1]);rTower(x,p[0],p[1],t[2],t[3],{})}
  boxT(x,616,664,468,62,8,-6,{});gateArch(x,640,468,20,34);
  for(const s of[-1,1]){rTower(x,640+s*30,470,17,68,{roof:2.2})}
  vBanner(x,640-30,412,10,40,'#2f5fb8','#ecc24c');vBanner(x,640+30,412,10,40,'#2f5fb8','#ecc24c');
  rr(x,628,416,24,12,2);x.fillStyle='#2f5fb8';x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke();x.fillStyle='#ecc24c';poly(x,[633,425,632,418,636,421,640,416,644,421,648,418,647,425]);x.fill()}
/* the flags the city flies, from the same towers it was painted with */
function flags1(c,t){const F=[];for(const t_ of TW1.concat(TWB)){const p=onE(t_[0],t_[1]);F.push(apexOf(p[0],p[1],t_[2],t_[3]))}
  for(const s of[-1,1])F.push(apexOf(640+s*64,304,16,98,2.4),apexOf(640+s*30,470,17,68,2.2));
  F.forEach((p,i)=>{const big=p[1]>380?1.25:1;pennant(c,p[0],p[1],t,15*big,i%3===1?'#ecc24c':'#2f5fb8',i%3===1?'#2f5fb8':'#ecc24c',i*1.7)});
  line(c,640,88,640,48,OUT,3);line(c,640,88,640,48,'#7a6a58',1.6);c.fillStyle='#ecc24c';ell(c,640,47,2.6,2.6);c.fill();royal(c,641,50,t,58,34)}
/* the roads: every one of them runs to the gate */
let RD1=null;
function roads1(){if(RD1)return RD1;const r=KIT().road;RD1={
  R1:r([[90,770,120],[200,680,86],[330,618,58],[450,578,36],[560,555,22],[620,548,17],[640,547,16]]),
  R2:r([[1190,770,120],[1080,680,86],[950,618,58],[830,578,36],[720,555,22],[660,548,17],[640,547,16]]),
  R3:r([[-40,568,22],[110,564,21],[280,558,19],[440,552,17],[570,548,16],[640,547,16]]),
  R4:r([[1320,568,22],[1170,564,21],[1000,558,19],[840,552,17],[710,548,16],[640,547,16]]),
  B1:r([[40,402,4],[120,418,5],[200,440,6],[250,474,8],[268,512,10],[284,558,14]]),
  B2:r([[1240,398,4],[1160,414,5],[1080,436,6],[1036,462,8],[1012,508,10],[1000,558,14]]),
  B3:r([[488,378,3],[456,392,4],[420,408,5],[388,426,6]]),
  B4:r([[808,378,3],[846,392,4],[884,410,5],[912,428,6]]),
  RVL:r([[318,470,12],[260,478,11],[200,476,10],[130,480,10],[50,476,9],[-30,480,9]]),
  RVR:r([[1310,416,8],[1210,426,9],[1120,444,10],[1050,460,11],[996,472,12],[956,478,12]])};return RD1}
function paintRiver(x,rd){const P=rd.P,side=k=>P.map((p,i)=>{const q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*p[2]*k,p[1]+dx/l*p[2]*k]});
  const strip=(k0,k1)=>{const a=side(k0),b=side(k1).reverse();x.beginPath();x.moveTo(a[0][0],a[0][1]);for(const p of a)x.lineTo(p[0],p[1]);for(const p of b)x.lineTo(p[0],p[1]);x.closePath()};
  strip(-.7,.7);x.fillStyle='#6a8a4a';x.fill();strip(-.55,.55);x.fillStyle='#5f9fd2';x.fill();strip(-.55,0);x.fillStyle='rgba(255,255,255,.12)';x.fill();
  const a=side(-.2);x.strokeStyle='rgba(255,250,220,.6)';x.lineWidth=1.2;x.setLineDash([6,10]);x.beginPath();a.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.setLineDash([])}
function bridge(x,cx,cy,w,ang){x.save();x.translate(cx,cy);x.rotate(ang);rr(x,-w/2,-3,w,6,2);x.fillStyle=CW.wallD;x.fill();x.strokeStyle=OUT;x.lineWidth=1.2;x.stroke();x.beginPath();x.arc(0,3,w*.25,PI,0);x.fillStyle='#4a6a8a';x.fill();x.restore()}
function paintPlain1(x){const R=rng(17),K=KIT(),rd=roads1();
  x.fillStyle=vg(x,360,720,[[0,'#b6d686'],[.35,'#9cc664'],[1,'#6ea040']]);x.fillRect(0,360,W,360);
  /* fields in perspective */
  for(let i=0;i<150;i++){const y=372+Math.pow(R(),1.6)*330,d=(y-370)/350,X=R()*1360-40,w=24+d*220,h=4+d*46,sk=(R()-.5)*w*.4;x.fillStyle=['#efd06a','#a9cf62','#d9dd7a','#d2a85a','#8fc25c','#e9b85a','#c4d878'][(R()*7)|0];x.globalAlpha=.75;
    x.beginPath();x.moveTo(X,y);x.lineTo(X+w,y+sk*.1);x.lineTo(X+w+sk,y+h);x.lineTo(X+sk,y+h-sk*.1);x.closePath();x.fill();x.globalAlpha=.22;x.strokeStyle='#6a8a3a';x.lineWidth=1;for(let k=4;k<w;k+=5+d*6){x.beginPath();x.moveTo(X+k,y+sk*.1*k/w);x.lineTo(X+k+sk,y+h-sk*.1+sk*.1*k/w);x.stroke()}}x.globalAlpha=1;
  /* hedgerows */
  for(let i=0;i<30;i++){let X=R()*1280,Y=380+Math.pow(R(),1.5)*240;const d=(Y-370)/350;x.fillStyle='#4f7f34';for(let k=0;k<26;k++){X+=(2+R()*2)*(1+d*3);Y+=(R()-.5)*1.4;ell(x,X,Y,(1.6+d*4),(1.3+d*3));x.fill()}}
  paintRiver(x,rd.RVL);paintRiver(x,rd.RVR);
  for(const k of['B3','B4','B1','B2','R3','R4','R1','R2'])K.paintRoad(x,rd[k],'#ecd29c','#b98d55','rgba(130,95,55,.3)');
  bridge(x,256,476,22,1.1);bridge(x,1038,458,22,1.25);
  /* farms by the roads and orchards */
  const farms=[[150,532,22],[1120,526,22],[210,452,10],[1170,430,10],[90,420,7],[1210,410,7],[470,560,30],[870,566,30]];for(const f of farms){for(let i=0;i<3;i++)house(x,f[0]+i*f[2]*1.1-f[2],f[1]-i*f[2]*.12,f[2]*(.9+R()*.3),f[2]*.6,R,{lw:Math.max(.8,f[2]*.06)})}
  const trees=[];for(let i=0;i<120;i++){const y=380+Math.pow(R(),1.3)*300,d=(y-370)/350,X=R()*1280;if(Math.abs(X-640)<300&&y<530)continue;if(Math.abs(X-640)<(y-480)*1.1+40&&y>480)continue;trees.push([X,y,.45+d*1.6])}
  for(let i=0;i<10;i++){const cx=R()*1280,cy=400+R()*160,n=6+R()*8;if(Math.abs(cx-640)<330)continue;for(let k=0;k<n;k++)trees.push([cx+(R()-.5)*60,cy+(R()-.5)*16,.6+(cy-370)/350*1.4])}
  trees.sort((a,b)=>a[1]-b[1]);for(const q of trees)K.roundTree(x,q[0],q[1],q[2],R,'#36602a','#4f8a36','#86c25a');
  x.fillStyle=vg(x,370,470,[[0,'rgba(255,230,190,.55)'],[1,'rgba(255,230,190,0)']]);x.fillRect(0,360,W,110)}
/* who is on the roads: [road, phase, kind, lane, speed]; kind 0-5 folk, 6 cart, 7 rider */
const TRAV=[];{const R=rng(5);const add=(k,n,sp,s0)=>{for(let i=0;i<n;i++)TRAV.push({k,ph:(i+R()*.6)/n,kind:R()<.18?6:R()<.14?7:(R()*6)|0,lane:R()-.5,sp:sp*(.8+R()*.4),s0:s0||0})};
  add('R1',7,.016,0);add('R2',7,.016,0);add('R3',5,.016,.1);add('R4',5,.016,.1);add('B1',3,.02,.05);add('B2',3,.02,.05);add('B3',2,.02,.05);add('B4',2,.02,.05)}
function traffic1(c,T,keys){const rd=roads1(),list=[];
  for(const q of TRAV){if(keys.indexOf(q.k[0])<0)continue;const r=rd[q.k],s=q.s0+((q.ph+T*q.sp)%1)*(.985-q.s0),p=r.at(s),fade=q.s0?Math.min(1,(s-q.s0)/.05,(.985-s)/.05):Math.min(1,(.985-s)/.05);if(fade<=0)continue;list.push({q,p,s,fade})}
  list.sort((a,b)=>a.p.y-b.p.y);
  for(const o of list){const p=o.p,q=o.q,z=Math.min(p.w/44,1.05),face=p.tx>=0?1:-1,x=p.x-p.ty*q.lane*p.w*.5,y=p.y+p.tx*q.lane*p.w*.25;c.save();c.globalAlpha=o.fade;c.translate(x,y);
    c.fillStyle='rgba(40,30,20,.25)';ell(c,0,1,(q.kind===6?36:q.kind===7?16:7)*z,2.4*z);c.fill();c.scale(z*face,z);
    if(q.kind===6){c.scale(.42,.42);c.save();c.translate(-60,0);KIT().wagon(c,T*3,T);c.restore();c.save();c.translate(42,0);KIT().horse(c,T*6.5,T);c.restore()}
    else if(q.kind===7)rider(c,T*9+q.ph*9,T);else folk(c,q.kind,T*7+q.ph*20,T);c.restore()}}
function s1(c,u,T){begin(c);const e=sm(u),z=1+.15*e,fx=640,fy=210;
  const cam=f=>{const s=1+(z-1)*f;c.translate(fx,fy);c.scale(s,s);c.translate(-fx,-fy+e*f*6)};
  /* the sky, the sun, the clouds */
  c.save();cam(.08);put(c,lay('sy8_1sky',W+80,H+80,x=>{x.fillStyle=vg(x,0,H,[[0,'#3a74c6'],[.28,'#82b4e6'],[.47,'#ffe2b0'],[.56,'#ffd294'],[1,'#f2bc80']]);x.fillRect(0,0,W+80,H+80)}),-40,-40);
  glow(c,236,236,380,'255,236,180',.5);glow(c,236,236,130,'255,250,225',.85);c.fillStyle='#fff9e6';ell(c,236,236,36,36);c.fill();
  const cl=lay('sy8_1cl',2000,300,x=>{const R=rng(33);for(let i=0;i<12;i++)KIT().cloud(x,60+i*165+R()*60,70+R()*120,120+R()*170,26+R()*24,R,'#ffffff','#f6e2d6','rgba(214,180,196,.8)')});
  const cx=-((T*8)%2000);c.globalAlpha=.95;put(c,cl,cx,-10);put(c,cl,cx+2000,-10);c.globalAlpha=1;c.restore();
  /* the far mountains and forests */
  c.save();cam(.22);put(c,lay('sy8_1far',1400,420,x=>{const R=rng(6),K=KIT();x.translate(-60,0);
      K.range(x,0,1400,350,[[60,140,190],[250,196,220],[420,130,170],[600,176,200],[780,120,170],[960,186,210],[1150,130,180],[1340,156,200]],['#86a3d4','#b8cae8','rgba(50,70,140,.28)','rgba(40,60,130,.2)'],110,'255,226,190',R);
      const y2=K.range(x,0,1400,374,[[140,70,170],[420,92,200],[700,58,160],[980,84,190],[1260,66,170]],['#6a9a76','#94b88a','rgba(20,50,50,.24)','rgba(20,50,40,.18)'],0,'255,226,190',R);
      for(let i=0;i<500;i++){const X=R()*1400,Y=y2(X)+4+R()*40;if(Y>374)continue;x.fillStyle=R()<.5?'#4a7a5c':'#5a8a64';x.beginPath();x.moveTo(X,Y-7-R()*4);x.lineTo(X-3.2,Y);x.lineTo(X+3.2,Y);x.closePath();x.fill()}
      x.fillStyle=vg(x,300,380,[[0,'rgba(255,226,190,0)'],[1,'rgba(255,226,190,.6)']]);x.fillRect(0,300,1400,80)}),0,0);c.restore();
  /* the plain, its rivers, its roads and who is on them */
  c.save();cam(.95);put(c,lay('sy8_1plain',W,H,paintPlain1,1.1),0,0);
  for(const b of[[0,1100,.42],[.33,1180,.45],[.7,1240,.5]]){const s=((b[0]+T*.012)%1),p=roads1().RVR.at(.08+s*.8);c.save();c.translate(p.x,p.y+2);c.scale(p.w/26,p.w/26);boat(c,T,b[1],-1);c.restore()}
  {const p=roads1().RVL.at(.35+((T*.01)%1)*.5);c.save();c.translate(p.x,p.y+2);c.scale(.4,.4);boat(c,T,7,-1);c.restore()}
  KIT().windmill(c,170,470,.55,T);KIT().windmill(c,1176,456,.5,T+1);
  traffic1(c,T,'B');c.restore();
  /* morning mist along the river and the foot of the hill */
  c.save();cam(.9);const pf=KIT().puff('255,244,222');for(let i=0;i<14;i++){const x=((i*157+T*9)%1500)-110,y=478+(i%3)*14+Math.sin(T*.4+i)*4;c.globalAlpha=.22;c.drawImage(pf,x-120,y-18,240,36)}c.globalAlpha=1;c.restore();
  /* the city */
  c.save();cam(1);put(c,lay('sy8_1city',1000,520,x=>{x.translate(-140,-40);paintCity1(x)},1.2),140,40);
  const sp=KIT().puff('240,236,230');for(const q of[[520,380],[760,352],[706,420],[566,432],[826,404],[474,404]]){for(let i=0;i<5;i++){const ph=(T*.12+i/5+q[0]*.01)%1;c.globalAlpha=.4*(1-ph)*Math.min(1,ph*6);const r=3+ph*10;c.drawImage(sp,q[0]+ph*ph*16-r,q[1]-ph*50-r,r*2,r*2)}}c.globalAlpha=1;
  flags1(c,T);
  /* in at the gate */
  for(let i=0;i<6;i++){const f=(T*.05+i/6)%1,y=lerp(550,472,f),s=lerp(.42,.24,f),a=Math.min(1,f*8,(1-f)*6);c.save();c.globalAlpha=a;c.translate(640+((i*7)%5-2)*lerp(5,2,f),y);c.scale(s,s);folk(c,(i*5)%6,T*7+i,T);c.restore()}
  c.restore();c.save();cam(.95);traffic1(c,T,'R');c.restore();c.save();cam(1);
  /* doves round the keep */
  c.fillStyle='#fffaf0';c.strokeStyle='rgba(60,60,90,.6)';c.lineWidth=.8;for(let i=0;i<7;i++){const a=T*.5+i*.9,x=640+Math.cos(a)*(110+i*9),y=150+Math.sin(a)*28+i*6,f=Math.sin(T*10+i*2)*2.2;c.beginPath();c.moveTo(x-4,y-f);c.quadraticCurveTo(x-1.5,y-1,x,y);c.quadraticCurveTo(x+1.5,y-1,x+4,y-f);c.lineTo(x,y+1.4);c.closePath();c.fill();c.stroke()}
  c.restore();
  KIT().birds(c,T,2,120,26,'rgba(60,60,90,.6)',.9);
  /* the near bank: tall grass and flowers each side of the two great roads, a waymark pointing at the gate */
  c.save();cam(1.35);put(c,lay('sy8_1fg',W,200,x=>{const R=rng(43);for(const m of[[-30,250,1],[1030,1310,-1]]){x.beginPath();x.moveTo(m[0],200);for(let X=m[0];X<=m[1];X+=8){const t=(X-m[0])/(m[1]-m[0]),k=m[2]>0?t:1-t;x.lineTo(X,92+Math.pow(k,2)*100+Math.sin(X*.05)*5)}x.lineTo(m[1],200);x.closePath();
        x.fillStyle=vg(x,80,200,[[0,'#6aa444'],[1,'#2e5a24']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.2;x.stroke()}
      for(let i=0;i<300;i++){const X=R()*1280,Y=110+R()*90;if(X>200&&X<1080)continue;x.strokeStyle=R()<.5?'#3a6a2a':'#86c454';x.lineWidth=2;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(R()-.5)*8,Y-9,X+(R()-.5)*10,Y-15-R()*10);x.stroke()}
      for(let i=0;i<50;i++){const X=R()*1280,Y=120+R()*70;if(X>190&&X<1090)continue;x.fillStyle=['#fff6d0','#ffd24d','#ff9ac0','#bfefff'][i%4];for(let k=0;k<5;k++){const a=k/5*TAU;ell(x,X+Math.cos(a)*3,Y+Math.sin(a)*3,2.4,2.4);x.fill()}x.fillStyle='#ffb000';ell(x,X,Y,1.5,1.5);x.fill()}
      /* the waymark: a post, three boards, every one pointing the same way */
      x.save();x.translate(96,120);line(x,0,0,0,-92,OUT,7);line(x,0,0,0,-92,'#7a5432',4.4);for(const q of[[-84,1,-.06],[-66,1,.05],[-48,1,-.03]]){x.save();x.translate(0,q[0]);x.rotate(q[2]);poly(x,[-8,-7,40,-7,50,0,40,7,-8,7]);fs(x,'#c99a5a',OUT,2);x.fillStyle='rgba(90,60,30,.5)';x.fillRect(0,-1.5,32,3);x.restore()}
      x.beginPath();x.moveTo(-3,-96);x.lineTo(0,-104);x.lineTo(3,-96);x.closePath();fs(x,'#ecc24c',OUT,1.4);x.restore()}),0,560);c.restore();
  /* the morning light */
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=.12+i*.16+Math.sin(T*.2+i)*.02,l=1400;c.fillStyle=lin(c,236,236,236+Math.cos(a)*l,236+Math.sin(a)*l,[[0,'rgba(255,230,170,.08)'],[.6,'rgba(255,230,170,.025)'],[1,'rgba(255,230,170,0)']]);c.beginPath();c.moveTo(236,236);c.lineTo(236+Math.cos(a-.05)*l,236+Math.sin(a-.05)*l);c.lineTo(236+Math.cos(a+.05)*l,236+Math.sin(a+.05)*l);c.closePath();c.fill()}c.restore();
  c.fillStyle=lin(c,0,0,W,H,[[0,'rgba(255,214,150,.12)'],[.6,'rgba(255,214,150,0)'],[1,'rgba(60,40,80,.12)']]);c.fillRect(0,0,W,H)}
/* =============== 2: they came at it all at once - the plain fills with the siege; the Siege Lord heaves up his hammer =============== */
/* a squat war drum on three legs, origin = base centre; hit 0..1 just struck */
function drum(c,t,hit){const rx=27,ry=8,top=-25+hit*1.2,bot=-5;
  for(const x of[-20,0,20])line(c,x*.8,0,x,bot,OUT,4.4),line(c,x*.8,0,x,bot,'#5a3a20',2.4);
  c.beginPath();c.moveTo(-rx,bot);c.lineTo(-rx,top);c.ellipse(0,top,rx,ry,0,PI,0);c.lineTo(rx,bot);c.ellipse(0,bot,rx,ry,0,0,PI);c.closePath();
  c.fillStyle=lin(c,-rx,0,rx,0,[[0,'#b4523a'],[.4,'#8e3626'],[1,'#4e1a14']]);c.fill();c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();
  c.strokeStyle='#e8d098';c.lineWidth=1.4;c.beginPath();for(let i=0;i<7;i++){const a0=PI*(i/7),a1=PI*((i+.5)/7),a2=PI*((i+1)/7);c.moveTo(-Math.cos(a0)*rx,top+5+Math.sin(a0)*ry);c.lineTo(-Math.cos(a1)*rx,bot-2+Math.sin(a1)*ry);c.lineTo(-Math.cos(a2)*rx,top+5+Math.sin(a2)*ry)}c.stroke();
  for(const y of[top+3,bot-1]){c.beginPath();c.ellipse(0,y,rx+.5,ry,0,0,PI);c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke();c.strokeStyle='#2a1a1a';c.lineWidth=2.6;c.stroke()}
  c.beginPath();c.ellipse(0,top,rx,ry,0,0,TAU);c.fillStyle=hit>0?lerpCol('#e8d4a8','#fff6de',hit):'#e8d4a8';c.fill();c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();c.fillStyle='rgba(120,80,40,.25)';ell(c,5,top+1.5,rx*.6,ry*.5);c.fill();
  drawSkull(c,-2,top+16,.62);if(hit>0)glow(c,0,top,46,'255,200,140',.4*hit)}
function lerpCol(a,b,t){const p=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],x=p(a),y=p(b);t=clamp(t,0,1);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`}
/* a brute beating a drum: bt 0..1 through one beat, the club meets the skin at .55 */
function drummer(c,t,bt){const k=bt<.55?bt/.55*.47:.47*(1-(bt-.55)/.45),hit=Math.max(0,1-Math.abs(bt-.55)*7);
  c.fillStyle='rgba(30,16,10,.3)';ell(c,20,2,52,7);c.fill();const kb=Math.round(k*16);stamp(c,'dr'+kb,strikeDraw('brute',kb/16),0,t,1,false,null,[-70,-110,150,124]);c.save();c.translate(44,0);drum(c,t,hit);c.restore()}
/* a pole with the host's banner */
function hostBanner(c,x,y,h,t,s){line(c,x,y,x,y-h,OUT,3.6*s);line(c,x,y,x,y-h,'#4a2c18',2*s);const w=22*s,hh=34*s;
  c.beginPath();for(let i=0;i<=5;i++){const v=i/5;c.lineTo(x+1+Math.sin(t*3+v*3)*2*s*v,y-h+2+v*hh)}const tip=[x+w*.5+Math.sin(t*3+3)*2*s,y-h+hh*1.2];c.lineTo(tip[0],tip[1]);for(let i=5;i>=0;i--){const v=i/5;c.lineTo(x+w+Math.sin(t*3+v*3+.4)*2*s*v,y-h+2+v*hh)}c.closePath();fs(c,LA.flag,OUT,1.4*s);
  c.strokeStyle=LA.tr;c.lineWidth=2.4*s;c.beginPath();c.moveTo(x+2,y-h+hh*.12);c.lineTo(x+w-1,y-h+hh*.12);c.stroke();
  c.save();c.translate(x+w*.5,y-h+hh*.5);c.scale(.48*s,.48*s);device(c,1);c.restore()}
/* the march: the far host as one band of heads, spears and banners; then rows of the horde, far to near */
const ROWS2=[{y:430,s:.48,n:36,sp:9},{y:448,s:.54,n:33,sp:10},{y:468,s:.61,n:30,sp:11},{y:492,s:.69,n:27,sp:12},{y:520,s:.79,n:24,sp:14},{y:552,s:.9,n:20,sp:15},{y:586,s:1.02,n:16,sp:17}];
const KINDS2=[['gnaw','skirm','gnaw','torch'],['gnaw','sapper','gnaw','brute'],['skirm','gnaw','warg','gnaw'],['gnaw','torch','gnaw','shaman'],['brute','gnaw','skirm','gnaw'],['gnaw','sapper','gnaw','skirm'],['gnaw','brute','gnaw','torch']];
const BOX2=[-70,-100,140,114];
/* the smaller siege towers, painted once each */
const twPic=(seed,s)=>lay('sy8_2tw'+seed,180,340,x=>{x.translate(90,320);x.scale(s,s);siegeTower(x,0,0,{seed,crew:false})});
function paintHost(x){const R=rng(88);
  for(let i=0;i<420;i++){const X=R()*1600,Y=50+R()*14,h=16+R()*20;x.strokeStyle='#3a2a2e';x.lineWidth=1.3;x.beginPath();x.moveTo(X,Y);x.lineTo(X+1,Y-h);x.stroke();x.fillStyle='#b4a8a8';poly(x,[X-1.6+1,Y-h,X+1,Y-h-5,X+1.6+1,Y-h]);x.fill()}
  for(let i=0;i<22;i++){const X=R()*1600,h=40+R()*16;line(x,X,58,X,58-h,'#2a1c1c',2.2);x.fillStyle=R()<.3?'#8a2a22':'#1d1820';x.beginPath();x.moveTo(X+1,58-h);x.lineTo(X+15,58-h+2);x.lineTo(X+12,58-h+10);x.lineTo(X+15,58-h+18);x.lineTo(X+1,58-h+16);x.closePath();x.fill()}
  for(const b of[[46,3.6,'#5a4040','#a0705a'],[56,4.4,'#4a3234','#8a5a48'],[66,5.4,'#3a2628','#7a4a3a']]){for(let X=-4;X<1604;X+=b[1]*1.5+R()*2){const y=b[0]+(R()-.5)*3,r=b[1]*(.85+R()*.3);
      x.fillStyle=b[2];ell(x,X,y+r*1.4,r*1.4,r*1.1);x.fill();ell(x,X,y,r,r);x.fill();if(R()<.3){x.beginPath();x.moveTo(X-r,y-r*.3);x.lineTo(X-r*.4,y-r*1.9);x.lineTo(X,y-r*.8);x.closePath();x.fill()}
      x.strokeStyle=b[3];x.lineWidth=1;x.beginPath();x.arc(X,y,r,-2.6,-1.2);x.stroke()}}
  x.fillStyle='#3a2628';x.fillRect(0,70,1600,14);
  for(let i=0;i<26;i++){const X=R()*1600,Y=44+R()*12;x.fillStyle='#ffb24a';ell(x,X,Y-8,1.8,2.6);x.fill()}}
function s2(c,u,T){begin(c);const pan=sm(u)*70,raise=sm((u-.1)/.4),roar=sm((u-.5)/.1)*(1-sm((u-.94)/.06)*.3);
  const bt=(T%0.8)/0.8,hitA=Math.max(0,1-Math.abs(bt-.55)*7);
  const P=f=>{c.translate(-pan*f,0)};
  /* the sky: dust and thunderheads, one break of light over the city */
  put(c,lay('sy8_2sky',W,H,x=>{x.fillStyle=vg(x,0,H,[[0,'#241c2c'],[.25,'#4a3444'],[.45,'#9a5a46'],[.54,'#e6a468'],[.62,'#c88a5c'],[1,'#5a4030']]);x.fillRect(0,0,W,H);
      const R=rng(23);for(let i=0;i<14;i++)KIT().cloud(x,R()*W,40+R()*160,220+R()*260,40+R()*40,R,'rgba(70,50,66,.95)','rgba(150,80,60,.9)','rgba(30,20,30,.6)');
      x.fillStyle=rad(x,930,170,320,[[0,'rgba(255,226,170,.55)'],[1,'rgba(255,226,170,0)']]);x.fillRect(0,0,W,H)}),0,0);
  const cl=lay('sy8_2cl',2200,260,x=>{const R=rng(29);for(let i=0;i<13;i++)KIT().cloud(x,80+i*170+R()*50,60+R()*90,240+R()*220,44+R()*30,R,'rgba(56,40,54,.92)','rgba(120,62,52,.9)','rgba(20,12,20,.5)')});
  const cx=-((T*12)%2200);put(c,cl,cx,-70);put(c,cl,cx+2200,-70);
  /* lightning as he roars */
  const fl=[[.6,.03],[.68,.02],[.86,.025]].reduce((m,q)=>Math.max(m,u>q[0]&&u<q[0]+q[1]?1-(u-q[0])/q[1]:0),0);
  if(fl>0&&!REDUCED){const R=rng((u*40)|0);let x=420+R()*200,y=-10;c.strokeStyle=`rgba(230,235,255,${fl})`;c.lineWidth=3;c.beginPath();c.moveTo(x,y);for(let k=0;k<9;k++){x+=(R()-.5)*60;y+=24+R()*18;c.lineTo(x,y)}c.stroke();glow(c,x,y-120,300,'200,210,255',.4*fl)}
  /* the light falling on the city */
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x0=880+i*30+Math.sin(T*.3+i)*8;c.fillStyle=lin(c,0,90,0,380,[[0,'rgba(255,220,160,.1)'],[1,'rgba(255,220,160,0)']]);c.beginPath();c.moveTo(x0,90);c.lineTo(x0+16,90);c.lineTo(x0+60+i*10,380);c.lineTo(x0+10+i*6,380);c.closePath();c.fill()}c.restore();
  /* the far hills, the river and the black sails on it, the city on its hill */
  c.save();P(.12);put(c,lay('sy8_2far',W+120,H,x=>{const R=rng(41),K=KIT();K.range(x,0,W+120,346,[[80,70,170],[300,50,150],[520,64,170],[760,46,150],[1000,80,200],[1250,60,170]],['#5a3e52','#7a5266','rgba(30,10,30,.3)','rgba(30,10,30,.2)'],0,'200,120,90',R);
      x.fillStyle='#7a5a52';x.fillRect(0,338,W+120,60);
      x.beginPath();x.moveTo(0,342);for(let X=0;X<=W+120;X+=20)x.lineTo(X,340+Math.sin(X*.01)*2);for(let X=W+120;X>=0;X-=20)x.lineTo(X,370+Math.sin(X*.013)*3);x.closePath();x.fillStyle=vg(x,340,372,[[0,'#d0a088'],[.5,'#9a8090'],[1,'#6a6078']]);x.fill();
      x.strokeStyle='rgba(255,226,190,.45)';x.lineWidth=1.2;x.setLineDash([12,18]);for(const y of[350,360]){x.beginPath();x.moveTo(y%20,y);x.lineTo(W+120,y);x.stroke()}x.setLineDash([])}),-60,0);
  for(let i=0;i<5;i++){const x=((i*290+T*12)%1450)-150,s=.4+(i%2)*.08;c.save();c.translate(x,364+(i%2)*4);c.scale(s,s);galley(c,T,{seed:i*3});c.restore()}
  put(c,lay('sy8_2city',460,250,x=>{x.save();x.scale(.45,.45);x.translate(-140,-40);paintCity1(x);x.restore();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(150,96,90,.36)';x.fillRect(0,0,460,250);x.fillStyle=vg(x,150,250,[[0,'rgba(120,80,70,0)'],[1,'rgba(120,80,70,.45)']]);x.fillRect(0,0,460,250)}),705,152);
  c.save();c.translate(705-140*.45,152-40*.45);c.scale(.45,.45);flags1(c,T);c.restore();
  glow(c,930,250,200,'255,220,160',.22);c.restore();
  /* the camp at the back: tents, fires, smoke */
  c.save();P(.3);put(c,lay('sy8_2camp',W+200,90,x=>{const R=rng(52);x.fillStyle=vg(x,0,90,[[0,'#8e6a52'],[1,'#86644c']]);x.fillRect(0,10,W+200,80);
      for(let i=0;i<46;i++){const X=R()*(W+200),Y=20+R()*18,s=.42+R()*.4;x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(-20,0);x.lineTo(0,-28);x.lineTo(20,0);x.closePath();x.fillStyle=['#6a3a2c','#7a5236','#5a3428','#8a6040'][(R()*4)|0];x.fill();x.strokeStyle='#2a1a1a';x.lineWidth=2;x.stroke();x.fillStyle='#1a0e0c';poly(x,[-4,0,0,-12,4,0]);x.fill();line(x,0,-28,0,-40,'#2a1a1a',2);x.restore()}
      x.strokeStyle='#3a2418';x.lineWidth=2;for(let X=0;X<W+200;X+=6){x.beginPath();x.moveTo(X,44);x.lineTo(X+1,36-((X*7)%5))}x.stroke()}),-100,368);
  for(let i=0;i<6;i++){const x=-100+i*260+60,y=394;glow(c,x,y,28,'255,140,60',.5+.2*Math.sin(T*7+i));KIT().smoke(c,x,y-6,T,6,40,170,'60,40,40',.42,i*.13,40)}
  c.restore();
  /* the engines and the ranks, row by row */
  const pf=KIT().puff('170,124,90');
  /* the far host, rolling on */
  c.save();P(.34);const hl=lay('sy8_2host',1600,84,paintHost),hx=((T*6)%1600)-1600;put(c,hl,hx-60,352);put(c,hl,hx+1540,352);
  for(let i=0;i<10;i++){const x=((i*157+T*6)%1600)-60,y=396+(i%3)*6;glow(c,x,y,14,'255,150,60',.55+.25*Math.sin(T*8+i))}
  c.restore();
  for(let ri=0;ri<ROWS2.length;ri++){const row=ROWS2[ri],far=1-ri/(ROWS2.length-1);c.save();P(.4+ri*.09);
    if(ri===0){for(const q of[[1080,.46,3,430],[870,.54,7,436]]){KIT().smoke(c,q[0]+u*36,q[3]-6,T,6,70,200,'160,116,84',.35,q[2]*.1,60);put(c,twPic(q[2],q[1]),q[0]+u*36-90,q[3]-320)}}
    if(ri===2){KIT().smoke(c,700+u*36,462,T,6,80,220,'160,116,84',.35,.4,70);put(c,twPic(9,.62),700+u*36-90,468-320);for(const x of[200,1010]){c.save();c.translate(x+u*24,470);stamp(c,'cat',enemyDraw('siege'),0,T+x*.01,.82,false,null,[-70,-90,150,110]);c.restore()}}
    if(ri===4){KIT().smoke(c,600+u*44,514,T,7,100,260,'160,116,84',.4,.7,80);c.save();c.translate(600+u*44,522);c.scale(.94,.94);siegeTower(c,T,T*.32,{seed:11});c.restore();c.save();c.translate(1000+u*50,526);c.scale(.72,.72);ramShed(c,T,T*.35,{swing:Math.sin(T*2.4)});c.restore()}
    for(let i=0;i<row.n;i++){const k=KINDS2[ri][(i+((i*7)>>2))%4],x=((i*1560/row.n+T*row.sp+ri*71+((i*53)%17))%1560)-140,y=row.y+((i*37+ri*13)%11)-5;
      c.save();c.translate(x,y);c.fillStyle='rgba(30,16,10,.28)';ell(c,0,1,14*row.s,4*row.s);c.fill();stamp(c,'2'+k,enemyDraw(k),T*6+i*1.3,T+i,row.s,false,null,BOX2);c.restore();
      if(i%5===2)hostBanner(c,x+8*row.s,y,92*row.s,T+i,row.s*1.15)}
    if(ri===5){for(const q of[[770,556,1.05],[1150,566,1.12]]){c.save();c.translate(q[0],q[1]);c.scale(q[2],q[2]);drummer(c,T,bt);c.restore();
      if(bt>.55){const p=(bt-.55)/.45;c.strokeStyle=`rgba(255,226,180,${.5*(1-p)})`;c.lineWidth=3;ell(c,q[0]+44*q[2],q[1]-26*q[2],24+p*150,(24+p*150)*.38);c.stroke();c.globalAlpha=.4*(1-p);c.drawImage(pf,q[0]+44*q[2]-40-p*30,q[1]-30-p*20,80+p*60,40+p*20);c.globalAlpha=1}}}
    /* dust kicked up behind each row, thicker far off */
    for(let i=0;i<7;i++){const x=((i*227+T*(16+ri*3)+ri*50)%1700)-200,y=row.y-10+Math.sin(i*2+T*.5)*4;c.globalAlpha=.1+far*.22;c.drawImage(pf,x-150,y-30,300,50)}c.globalAlpha=1;
    c.restore()}
  /* the near ground */
  put(c,lay('sy8_2near',W+200,180,x=>{const R=rng(61);x.beginPath();x.moveTo(0,180);x.lineTo(0,70);for(let X=0;X<=W+200;X+=12)x.lineTo(X,62+Math.sin(X*.012)*10+Math.sin(X*.05)*4);x.lineTo(W+200,180);x.closePath();
      x.fillStyle=vg(x,50,180,[[0,'#5e4434'],[1,'#2a1c16']]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
      for(let i=0;i<140;i++){const X=R()*(W+200),Y=76+R()*100;x.fillStyle=R()<.5?'rgba(20,10,8,.4)':'rgba(170,130,100,.3)';ell(x,X,Y,2+R()*6,1+R()*2);x.fill()}
      for(let i=0;i<12;i++){const X=R()*(W+200),Y=86+R()*70,a=(R()-.5)*1.2;x.save();x.translate(X,Y);x.rotate(a);line(x,-26,0,26,0,OUT,4);line(x,-26,0,26,0,'#6a4428',2.2);poly(x,[26,-3,36,0,26,3]);x.fillStyle='#9a9aa8';x.fill();x.restore()}
      x.save();x.globalAlpha=.55;for(let i=0;i<4;i++){drawSkull(x,R()*(W+200),104+R()*50,1)}x.restore();
      x.fillStyle='rgba(20,10,8,.35)';x.fillRect(0,120,W+200,60)}),-pan*1.1-60,560);
  /* the Siege Lord */
  const lx=290-pan,ly=652;glow(c,lx+20,ly-220,260,'255,150,80',.18+.12*roar);
  c.save();c.translate(lx,ly);c.scale(1.7,1.7);lord(c,raise,T,{roar,glow:roar*.6});c.restore();
  if(roar>.2){const wp=KIT().puff('230,220,210');for(let i=0;i<4;i++){const ph=(T*1.4+i/4)%1;c.globalAlpha=.3*roar*(1-ph);const r=8+ph*30;c.drawImage(wp,lx+56+ph*60-r,ly-262+ph*10-r,r*2,r*2)}c.globalAlpha=1}
  /* dust blowing across the front */
  const pd=KIT().puff('150,110,80');for(let i=0;i<7;i++){const x=((i*251+T*40)%1700)-200,y=604+(i%3)*30;c.globalAlpha=.22;c.drawImage(pd,x-160,y-40,320,80)}c.globalAlpha=1;
  /* the dark at the top and the bottom */
  c.fillStyle=vg(c,0,H,[[0,'rgba(20,10,20,.35)'],[.3,'rgba(20,10,20,0)'],[.8,'rgba(40,20,10,0)'],[1,'rgba(30,14,10,.35)']]);c.fillRect(0,0,W,H);
  if(hitA>0&&!REDUCED){c.fillStyle=`rgba(255,200,150,${.035*hitA})`;c.fillRect(0,0,W,H)}}
/* =============== 3: the walls will fall, the keep must not - night; the camera tilts up from the breach to the banner =============== */
const NW={wall:'#c4c9df',wallL:'#e2e5f2',wallD:'#8a8fae',wallDD:'#62668a',roof:'#33508e',roofL:'#5a7ac0',roofD:'#223664',gold:'#ecc24c',goldL:'#fff0a8',goldD:'#b08a2a'};
const OW3={top:626,base:762},IW3={top:398,base:470};
const P3=[[486,748],[528,702],[606,664],[566,616],[616,560],[640,484]];
function along(P,s){s=clamp(s,0,1);const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const d=s*L[L.length-1];let i=1;while(i<P.length-1&&L[i]<d)i++;
  const f=(d-L[i-1])/(L[i]-L[i-1]||1);return[lerp(P[i-1][0],P[i][0],f),lerp(P[i-1][1],P[i][1],f),P[i][0]-P[i-1][0]]}
/* fires: x, y, size */
const FIRE3=[[86,618,1.3],[300,616,1.5],[384,640,1.6],[470,748,1.9],[592,650,1.5],[650,806,1.4],[860,612,1.2],[1190,616,1.4],[372,548,1.1],[808,548,1.2],[262,520,.9],[930,506,.9],[150,690,1.5],[132,656,1.2]];
const NWW={wall:'#a2a7c4',wallL:'#bcc0d8',wallD:'#62668a',wallDD:'#4a4e6e'};
function sWall(x,x0,x1,top,base,mh){const C=NWW;mh=mh||16;
  x.fillStyle=vg(x,top,base,[[0,C.wall],[1,C.wallD]]);x.fillRect(x0,top,x1-x0,base-top);
  x.strokeStyle='rgba(40,40,80,.24)';x.lineWidth=1.1;for(let y=top+13,r=0;y<base;y+=13,r++){x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);for(let xx=x0+(r%2?11:0);xx<x1;xx+=22){x.moveTo(xx,y);x.lineTo(xx,y+13)}x.stroke()}
  x.fillStyle='rgba(20,20,50,.25)';x.fillRect(x0,top,x1-x0,8);x.fillStyle=C.wallDD;x.fillRect(x0,top-5,x1-x0,6);
  for(let xx=x0+4;xx<x1-8;xx+=24){rr(x,xx,top-mh,14,mh,1.5);x.fillStyle=C.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();x.fillStyle='rgba(255,255,255,.25)';x.fillRect(xx+2,top-mh+2,3,mh-4)}
  x.strokeStyle=OUT;x.lineWidth=2.6;x.strokeRect(x0,top,x1-x0,base-top)}
function nBox(x,x0,x1,by,h,vx,vy,o){o=o||{};const C=NW,top=by-h;
  poly(x,[x1,by,x1+vx,by+vy,x1+vx,top+vy,x1,top]);x.fillStyle=C.wallDD;x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
  x.fillStyle=lin(x,x0,0,x1,0,[[0,C.wallL],[.35,C.wall],[1,C.wallD]]);x.fillRect(x0,top,x1-x0,h);x.strokeRect(x0,top,x1-x0,h);
  x.strokeStyle='rgba(40,40,80,.2)';x.lineWidth=1;x.beginPath();for(let y=top+12;y<by;y+=12){x.moveTo(x0,y);x.lineTo(x1,y)}x.stroke();
  if(o.merlon!==false){const n=Math.max(2,Math.round((x1-x0)/14));for(let i=0;i<n;i++){const mx=x0+i*(x1-x0-9)/(n-1);rr(x,mx,top-12,9,12,1.2);x.fillStyle=C.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke()}
    for(let i=1;i<3;i++){rr(x,x1+vx*i/3-3,top+vy*i/3-12,7,12,1.2);x.fillStyle=C.wallD;x.fill();x.stroke()}}}
function win3(x,cx,y,w,h){x.beginPath();x.moveTo(cx-w/2,y+h);x.lineTo(cx-w/2,y+w/2);x.arc(cx,y+w/2,w/2,PI,0);x.lineTo(cx+w/2,y+h);x.closePath();x.fillStyle='#ffc65a';x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();
  x.fillStyle='#fff0b8';x.fillRect(cx-w*.22,y+w*.5,w*.18,h-w*.6);x.strokeStyle='rgba(90,50,20,.6)';x.lineWidth=1.2;x.beginPath();x.moveTo(cx,y+2);x.lineTo(cx,y+h);x.moveTo(cx-w/2,y+h*.55);x.lineTo(cx+w/2,y+h*.55);x.stroke()}
/* the keep, the inner wall and the ward below it, painted once (world units, y 0..800) */
function paintKeep3(x){const R=rng(303),C=NW;
  /* the hall behind and its two round towers */
  nBox(x,470,810,474,170,0,0,{merlon:false});poly(x,[462,306,818,306,790,262,490,262]);x.fillStyle=lin(x,462,0,818,0,[[0,C.roofL],[.5,C.roof],[1,C.roofD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
  for(let i=0;i<8;i++){const wx=490+i*42;if(wx>548&&wx<720)continue;win3(x,wx,348,14,30);win3(x,wx,410,14,30)}
  for(const s of[-1,1])rTower(x,640+s*168,474,38,226,{pal:C,lit:true,roof:2.1,lw:2.4});
  /* the great tower and its spire */
  nBox(x,568,712,474,304,24,-16,{});
  for(const s of[-1,1]){const bx=s<0?566:714;x.beginPath();x.arc(bx,170,12,0,TAU);x.fillStyle=C.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=2;x.stroke();poly(x,[bx-13,166,bx,124,bx+13,166]);x.fillStyle=s<0?C.roofL:C.roof;x.fill();x.stroke();x.fillStyle=C.gold;ell(x,bx,123,3,3);x.fill()}
  poly(x,[560,166,640,74,720,166]);x.fillStyle=lin(x,560,0,720,0,[[0,C.roofL],[.5,C.roof],[1,C.roofD]]);x.fill();x.strokeStyle=OUT;x.lineWidth=2.6;x.stroke();poly(x,[720,166,640,74,738,154]);x.fillStyle=C.roofD;x.fill();x.stroke();
  x.strokeStyle='rgba(10,20,50,.35)';x.lineWidth=1.4;x.beginPath();for(let i=1;i<7;i++){const f=i/7;x.moveTo(lerp(640,560,f),lerp(74,166,f));x.lineTo(lerp(640,720,f),lerp(74,166,f))}x.stroke();
  poly(x,[626,142,640,118,654,142,654,154,626,154]);x.fillStyle=C.wall;x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();win3(x,640,134,9,18);
  x.fillStyle=C.gold;x.beginPath();x.arc(640,72,5,0,TAU);x.fill();x.strokeStyle=OUT;x.lineWidth=1.6;x.stroke();
  for(const wy of[200,262])for(const wx of[606,674])win3(x,wx,wy,16,32);win3(x,640,318,30,62);
  vBanner(x,586,184,18,128,'#2f5fb8','#ecc24c');vBanner(x,694,184,18,128,'#2f5fb8','#ecc24c');
  /* the inner wall, its towers and its gate, open and lit */
  sWall(x,-10,1290,IW3.top,IW3.base,14);
  for(const t of[[228,34,128],[1052,34,128],[-6,30,120],[1286,30,120]])rTower(x,t[0],IW3.base+6,t[1],t[2],{pal:C,lit:true,roof:2.1,lw:2.4});
  nBox(x,598,682,IW3.base,96,10,-6,{});gateArch(x,640,IW3.base,34,54,true);for(const s of[-1,1])rTower(x,640+s*54,IW3.base+4,24,112,{pal:C,lit:true,roof:2.2,lw:2.2});
  /* the ward: a street climbing from the breach to the inner gate, houses each side */
  x.fillStyle=vg(x,470,800,[[0,'#3a3240'],[1,'#2a2430']]);x.fillRect(0,IW3.base,W,330);
  x.lineJoin='round';x.lineCap='round';x.strokeStyle='#1e1a22';x.lineWidth=56;x.beginPath();P3.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.lineTo(480,800);x.stroke();x.strokeStyle='#6e6474';x.lineWidth=50;x.stroke();
  x.strokeStyle='rgba(20,16,24,.4)';x.lineWidth=1.2;x.setLineDash([4,6]);for(const o of[-14,0,14]){x.beginPath();P3.forEach((p,i)=>i?x.lineTo(p[0]+o,p[1]):x.moveTo(p[0]+o,p[1]));x.lineTo(480+o,800);x.stroke()}x.setLineDash([]);
  const near=(hx,hy,w)=>{for(let i=1;i<P3.length;i++){const a=P3[i-1],b=P3[i];if(hy>=Math.min(a[1],b[1])-30&&hy<=Math.max(a[1],b[1])+30){const f=clamp((hy-a[1])/((b[1]-a[1])||1),0,1);if(Math.abs(hx-lerp(a[0],b[0],f))<w*.5+40)return true}}return false};
  const HS=[];[[516,40,50],[560,46,58],[604,52,64]].forEach(r=>{for(let X=-30;X<1320;){const w=r[1]+R()*(r[2]-r[1]);if(!near(X,r[0],w))HS.push([X,r[0]+(R()-.5)*8,w]);X+=w+6+R()*14}});
  HS.sort((a,b)=>a[1]-b[1]);for(const h of HS)house(x,h[0],h[1],h[2],h[2]*.6,R,{lw:2,lit:true,walls:['#b2a898','#a69e92','#bcb2a0','#9c9488'],roofs:[['#6a3a2c','#8a5038','#40221a'],['#4e3c3c','#6e5454','#30242a'],['#304068','#4c608c','#1e2a48']],side:'#7a7268',door:'#3a2418'});
  /* the fires below light it all from beneath; the moon from above */
  x.globalCompositeOperation='source-atop';x.fillStyle=vg(x,260,800,[[0,'rgba(255,120,50,0)'],[.55,'rgba(255,120,50,.16)'],[1,'rgba(255,110,40,.42)']]);x.fillRect(0,0,W,800);
  x.fillStyle=lin(x,0,0,W,0,[[0,'rgba(20,20,60,.25)'],[.5,'rgba(20,20,60,0)'],[1,'rgba(20,20,60,.3)']]);x.fillRect(0,0,W,800);x.globalCompositeOperation='source-over'}
/* the outer wall, broken, the rubble, the ground outside (world y 560..1000) */
const BRL=[[372,596],[380,630],[396,642],[390,670],[414,696],[420,722],[452,746]],BRR=[[536,744],[560,712],[566,686],[586,662],[580,634],[600,596]];
function paintOuter3(x){const R=rng(404),O=OW3;x.translate(0,-560);
  x.fillStyle=vg(x,740,1000,[[0,'#2a2028'],[1,'#120c12']]);x.fillRect(0,740,W,260);
  for(let i=0;i<160;i++){const X=R()*W,Y=770+R()*230;x.fillStyle=R()<.5?'rgba(0,0,0,.35)':'rgba(140,100,90,.18)';ell(x,X,Y,2+R()*7,1+R()*2.4);x.fill()}
  for(let i=0;i<30;i++){const X=R()*W,Y=790+R()*190,a=(R()-.5)*1.4;x.save();x.translate(X,Y);x.rotate(a);line(x,-14,0,14,0,'#3a2a20',2.2);x.restore()}
  const gap=()=>{x.moveTo(BRL[0][0],BRL[0][1]);for(const p of BRL)x.lineTo(p[0],p[1]);x.lineTo(500,752);for(const p of BRR)x.lineTo(p[0],p[1]);x.closePath()};
  x.save();x.beginPath();x.rect(-20,O.top-40,1320,O.base-O.top+70);gap();x.clip('evenodd');sWall(x,-10,1290,O.top,O.base,20);x.restore();
  /* the cut faces of the wall each side of the gap */
  for(const side of[[BRL,14],[BRR,-14]]){const P=side[0],d=side[1];x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));for(let i=P.length-1;i>=0;i--)x.lineTo(P[i][0]+d,P[i][1]+7);x.closePath();x.fillStyle='#4a4458';x.fill();x.strokeStyle=OUT;x.lineWidth=2.4;x.stroke();
    x.strokeStyle='rgba(20,16,30,.5)';x.lineWidth=1.2;x.beginPath();for(let i=1;i<P.length-1;i++){x.moveTo(P[i][0],P[i][1]);x.lineTo(P[i][0]+d,P[i][1]+7)}x.stroke()}
  /* the rubble spilling out of it */
  const st=[];for(let i=0;i<90;i++){const t=R(),X=lerp(330,660,t),hgt=Math.pow(Math.sin(t*PI),1.4)*86,Y=806-R()*hgt;st.push([X,Y,6+R()*11,4+R()*7,(R()-.5)*.8])}st.sort((a,b)=>a[1]-b[1]);
  for(const s of st){x.save();x.translate(s[0],s[1]);x.rotate(s[4]);rr(x,-s[2],-s[3],s[2]*2,s[3]*2,3);x.fillStyle=R()<.5?NW.wall:NW.wallD;x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();x.fillStyle='rgba(255,255,255,.18)';x.fillRect(-s[2]+2,-s[3]+1.5,s[2],2);x.restore()}
  for(let i=0;i<5;i++){const X=380+i*56,Y=760+R()*30;x.save();x.translate(X,Y);x.rotate((R()-.5)*1.2);rr(x,-26,-5,52,10,2);x.fillStyle='#5a3a24';x.fill();x.strokeStyle=OUT;x.lineWidth=1.8;x.stroke();x.restore()}
  /* ladders up the wall */
  for(const lx of[250,800,1130]){x.save();x.translate(lx,O.base+6);x.rotate(.06);line(x,-11,0,-11,-(O.base-O.top)-16,OUT,6);line(x,11,0,11,-(O.base-O.top)-16,OUT,6);line(x,-11,0,-11,-(O.base-O.top)-16,'#6a4428',3.4);line(x,11,0,11,-(O.base-O.top)-16,'#6a4428',3.4);for(let y=-12;y>-(O.base-O.top)-10;y-=16)line(x,-11,y,11,y,'#6a4428',3);x.restore()}
  x.globalCompositeOperation='source-atop';x.fillStyle='rgba(16,12,40,.38)';x.fillRect(0,560,W,440);for(const f of FIRE3.slice(0,8)){const r=150*f[2];x.fillStyle=rad(x,f[0],f[1]+10,r,[[0,'rgba(255,130,50,.42)'],[.5,'rgba(255,110,40,.16)'],[1,'rgba(255,110,40,0)']]);x.fillRect(f[0]-r,f[1]+10-r,r*2,r*2)}
  x.fillStyle=vg(x,560,820,[[0,'rgba(255,120,50,.12)'],[1,'rgba(255,100,40,0)']]);x.fillRect(0,560,W,260);
  x.fillStyle=rad(x,490,720,240,[[0,'rgba(255,150,70,.4)'],[1,'rgba(255,150,70,0)']]);x.fillRect(0,560,W,440);x.globalCompositeOperation='source-over'}
/* a siege tower in the dark, painted once */
function tower3(x,seed,bridge){x.translate(130,330);x.scale(.74,.74);siegeTower(x,0,0,{seed,crew:false,bridge});x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(20,14,40,.5)';x.fillRect(0,0,x.canvas.width,x.canvas.height);
  x.fillStyle=lin(x,0,0,x.canvas.width,0,[[0,'rgba(255,120,50,.25)'],[1,'rgba(255,120,50,0)']]);x.fillRect(0,0,x.canvas.width,x.canvas.height);x.globalCompositeOperation='source-over'}
const DEF3=[];{const R=rng(9);for(let i=0;i<12;i++)DEF3.push({s0:-.12+i*.095+R()*.04,k:['arms','arms','knight','levy'][i%4],turn:i%3===1,ph:R()*9})}
const GOB3=[];{const R=rng(19);for(let i=0;i<12;i++)GOB3.push({s0:-.6+i*.05+R()*.03,k:['gnaw','skirm','gnaw','brute','torch'][i%5],ph:R()*9})}
function s3(c,u,T){begin(c);const e=sm(u),cy=lerp(280,0,e),z=lerp(1.05,1,e);
  c.save();c.translate(640,360);c.scale(z,z);c.translate(-640,-360);
  /* the night sky, the moon behind the smoke */
  c.save();c.translate(0,-cy*.35);put(c,lay('sy8_3sky',W,H+120,x=>{x.fillStyle=vg(x,0,H+120,[[0,'#070816'],[.35,'#141838'],[.7,'#3a1c34'],[1,'#7a2a1e']]);x.fillRect(0,0,W,H+120);const R=rng(8);for(let i=0;i<140;i++){x.fillStyle=`rgba(230,230,255,${R()*.6})`;ell(x,R()*W,R()*420,.9,.9);x.fill()}}),0,-40);
  glow(c,1060,150,140,'200,210,255',.25);c.fillStyle='#e8ecf8';ell(c,1060,150,44,44);c.fill();c.fillStyle='rgba(160,170,210,.5)';ell(c,1048,140,10,8);c.fill();ell(c,1072,164,7,6);c.fill();c.restore();
  c.save();c.translate(0,-cy);
  /* smoke drifting behind the keep, lit from below */
  const sp=KIT().puff('40,26,34'),so=KIT().puff('150,60,30');for(let i=0;i<10;i++){const x=((i*170-T*16)%1500+1500)%1500-110,y=220+(i%4)*70+Math.sin(T*.3+i)*10;c.globalAlpha=.55;c.drawImage(sp,x-200,y-80,400,160);c.globalAlpha=.18;c.drawImage(so,x-160,y-10,320,90)}c.globalAlpha=1;
  glow(c,640,330,460,'255,110,50',.13);
  for(let i=0;i<6;i++){const x=((i*260-T*12)%1700+1700)%1700-200,y=60+(i%3)*60+Math.sin(T*.2+i)*12;c.globalAlpha=.3;c.drawImage(sp,x-240,y-60,480,120);c.globalAlpha=.08;c.drawImage(so,x-200,y+10,400,70)}c.globalAlpha=1;
  /* the keep, the inner wall, the ward */
  put(c,lay('sy8_3keep',W,800,paintKeep3,1.06),0,0);
  for(const p of[[606,216],[674,216],[606,278],[674,278],[640,350]])glow(c,p[0],p[1],40,'255,190,90',.45+.1*Math.sin(T*3+p[0]));glow(c,640,IW3.base-24,70,'255,180,90',.5);
  /* the flags: the royal standard over all, pennants on every cone */
  for(const t of[[472,474,38,226,2.1],[808,474,38,226,2.1],[228,476,34,128,2.1],[1052,476,34,128,2.1],[586,474,24,112,2.2],[694,474,24,112,2.2]]){const a=apexOf(t[0],t[1],t[2],t[3],t[4]);pennant(c,a[0],a[1],T*1.3,30,'#2f5fb8','#ecc24c',t[0]*.01)}
  line(c,640,72,640,22,OUT,5);line(c,640,72,640,22,'#7a6a58',2.6);c.fillStyle='#ecc24c';ell(c,640,20,4,4);c.fill();royal(c,641,24,T*1.25,108,62);
  glow(c,696,70,110,'255,170,90',.14);
  /* archers on the inner wall, loosing down at the breach */
  c.save();c.beginPath();c.rect(0,0,W,IW3.top+2);c.clip();for(let i=0;i<9;i++){const x=110+i*128+((i*37)%30),k=((T*.8+i*.37)%1);const kind=i%3?'arms':'levy',kb=k<.5?Math.round(k*12):0;c.save();c.translate(x,IW3.top+2);stamp(c,'3a'+kind+kb,troopDraw(kind,kb/12),0,T+i,.95,i%2===1,null,TBOX);c.restore()}c.restore();
  for(let i=0;i<12;i++){const ph=(T*.55+i/12)%1,x0=120+((i*97)%1040),y0=IW3.top-10,x1=420+((i*53)%180),y1=700+((i*31)%60),x=lerp(x0,x1,ph),y=lerp(y0,y1,ph)-Math.sin(ph*PI)*120,dx=x1-x0,dy=(y1-y0)-Math.cos(ph*PI)*120*PI;
    const a=Math.atan2(dy,dx);c.strokeStyle='rgba(255,230,180,.7)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(a)*18,y-Math.sin(a)*18);c.stroke();glow(c,x,y,8,'255,170,80',.8)}
  /* fires in the ward */
  for(let i=8;i<FIRE3.length-2;i++){const f=FIRE3[i];KIT().smoke(c,f[0],f[1]-20*f[2],T,5,60*f[2],300,'30,20,26',.55,i*.17,-60);KIT().fire(c,f[0],f[1],f[2],T,i)}
  /* the men-at-arms falling back up the street, the horde after them */
  const fig=[];for(const d of DEF3){const s=d.s0+u*.62;if(s<0||s>1.04)continue;const p=along(P3,s);fig.push({p,d,a:Math.min(1,(1.04-s)/.08),def:1})}
  for(const g of GOB3){const s=clamp(g.s0+u*.7,0,.62);if(g.s0+u*.7<0)continue;const p=along(P3,s);fig.push({p,d:g,a:1,def:0})}
  fig.sort((a,b)=>a.p[1]-b.p[1]);
  for(const f of fig){const sc=lerp(.9,1.45,clamp((f.p[1]-480)/270,0,1));c.save();c.translate(f.p[0]+(f.def?((f.d.ph*7)%14-7):((f.d.ph*9)%24-12)),f.p[1]);c.globalAlpha=f.a;c.fillStyle='rgba(0,0,0,.35)';ell(c,0,1,12*sc,3.5*sc);c.fill();
    if(f.def){const back=f.d.turn,dir=back?-1:(f.p[2]>=0?1:-1),kb=back?Math.round(((T*1.3+f.d.ph)%1)*12):0;stamp(c,'3f'+f.d.k+kb,troopDraw(f.d.k,kb/12),back?0:T*7+f.d.ph,T+f.d.ph,sc,dir<0,null,TBOX)}
    else{stamp(c,'3'+f.d.k,enemyDraw(f.d.k),T*7+f.d.ph,T+f.d.ph,sc,false,'#1c1218')}c.restore()}
  /* the outer wall and what is outside it */
  put(c,lay('sy8_3outer',W,440,paintOuter3,1.06),0,560);
  /* the host outside the walls */
  {const hl=lay('sy8_3host',1600,84,x=>{paintHost(x);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(14,8,20,.6)';x.fillRect(0,0,1600,84);x.fillStyle=vg(x,0,84,[[0,'rgba(255,120,50,.3)'],[1,'rgba(255,120,50,0)']]);x.fillRect(0,0,1600,84);x.globalCompositeOperation='source-over'}),hx=-((T*4)%1600);
    put(c,hl,hx,834);put(c,hl,hx+1600,834);for(let i=0;i<12;i++){const x=((i*131+T*4)%1600)-160,y=876+(i%3)*6;glow(c,x,y,16,'255,140,60',.6+.2*Math.sin(T*8+i));c.fillStyle='#ffd27a';ell(c,x,y-4,1.8,2.6);c.fill()}}
  for(const lx of[250,800,1130])for(let k=0;k<2;k++){const ph=((T*.18+k*.5+lx*.01)%1),y=OW3.base-10-ph*(OW3.base-OW3.top-10);c.save();c.translate(lx+(OW3.base-y)*.06,y);c.globalAlpha=Math.min(1,(1-ph)*5);stamp(c,'3c'+k,enemyDraw(k?'skirm':'gnaw'),T*9+lx,T,.95,false,'#1c1218');c.restore()}
  /* fighting on the wall walk */
  for(let i=0;i<6;i++){const x=640+i*100+((i*31)%40),k=((T*1.1+i*.31)%1),dfd=i%2===0;c.save();c.translate(x,OW3.top-2);if(dfd){const kb=Math.round(k*12);stamp(c,'3wa'+kb,troopDraw('arms',kb/12),0,T+i,.95,true,null,TBOX)}else stamp(c,'3w'+i,enemyDraw(['gnaw','skirm','brute'][i%3]),0,T+i,.95,false,'#1c1218');c.restore()}
  /* through the breach: the horde, and him */
  for(let i=0;i<8;i++){const ph=(T*.22+i/8)%1,x=lerp(360+(i*41)%240,476+(i*17)%50,ph),y=lerp(850,740,ph)-Math.sin(ph*PI)*24;c.save();c.translate(x,y);c.globalAlpha=Math.min(1,ph*5,(1-ph)*5);stamp(c,'3b'+(i%4),enemyDraw(['gnaw','skirm','gnaw','torch'][i%4]),T*8+i,T,1.05,false,'#1c1218');c.restore()}
  {const k=.55+.45*Math.sin(T*2.6),lx=700,ly=812;c.save();c.translate(lx+3,ly);c.scale(-.62,.62);REMAP=()=>'#ff8a3a';NOGLOW=true;try{lord(c,k,T,{roar:.6})}finally{REMAP=null;NOGLOW=false}c.restore();
    c.save();c.translate(lx,ly);c.scale(-.62,.62);REMAP=()=>'#140c10';NOGLOW=true;try{lord(c,k,T,{roar:.6})}finally{REMAP=null;NOGLOW=false}c.restore();for(const ex of[lx-10,lx-21])glow(c,ex,ly-94,10,'255,120,40',.9)}
  /* the siege towers against the wall */
  put(c,lay('sy8_3tl',260,360,x=>tower3(x,5,0)),40,470);put(c,lay('sy8_3tr',260,360,x=>tower3(x,11,1)),860,470);
  for(let i=0;i<3;i++){const ph=(T*.4+i/3)%1,x=lerp(1030,1080,ph),y=OW3.top-4;c.save();c.translate(x,y-Math.sin(ph*PI)*6);c.globalAlpha=Math.min(1,ph*6,(1-ph)*6);stamp(c,'3t'+i,enemyDraw(i%2?'skirm':'gnaw'),T*9+i,T,.9,false,'#1c1218');c.restore()}
  /* fire along the walls, smoke over everything */
  for(let i=0;i<8;i++){const f=FIRE3[i];glow(c,f[0],f[1]-24,100*f[2],'255,110,40',.18);KIT().smoke(c,f[0],f[1]-24*f[2],T,7,110*f[2],520,'24,14,20',.7,i*.13,-90);KIT().fire(c,f[0],f[1],f[2],T,i+20)}
  const sk=KIT().puff('30,18,26'),sl=KIT().puff('190,80,36');for(let i=0;i<8;i++){const x=((i*197-T*22)%1600+1600)%1600-160,y=560+(i%3)*40+Math.sin(T*.4+i)*8;c.globalAlpha=.42;c.drawImage(sk,x-170,y-60,340,120);c.globalAlpha=.16;c.drawImage(sl,x-130,y+10,260,60)}c.globalAlpha=1;
  for(const i of[12,13]){const f=FIRE3[i];KIT().smoke(c,f[0],f[1]-20,T,7,60,320,'26,16,22',.55,i*.1,-60);KIT().fire(c,f[0],f[1],f[2],T,i)}
  /* camp fires out on the plain */
  for(let i=0;i<16;i++){const x=40+i*80+((i*37)%40),y=900+((i*53)%80);glow(c,x,y,22,'255,130,50',.55+.2*Math.sin(T*7+i));c.fillStyle='#ffcf7a';ell(c,x,y,2.4,1.8);c.fill()}
  /* embers */
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<110;i++){const sp_=26+(i*13)%40,ph=(T*sp_/700+i*.0917)%1,x=((i*211)%1300)-10+Math.sin(T*1.3+i)*14+ph*60,y=980-ph*900;c.fillStyle=`rgba(255,${150+((i*7)%80)},70,${(1-ph)*(.5+.5*Math.sin(T*9+i))})`;ell(c,x,y,1.6,1.6);c.fill()}c.restore();
  c.restore();c.restore();
  /* the grade: deep night at the edges, fire-warm at the bottom */
  c.fillStyle=vg(c,0,H,[[0,'rgba(6,6,20,.3)'],[.5,'rgba(6,6,20,0)'],[1,'rgba(60,16,8,.3)']]);c.fillRect(0,0,W,H)}

/* =============== what the graphics pass (0496-gfx.js) adds to each scene, as STORY_ART.fx does: built on first use =============== */
let FX=null;
function fxList(){if(FX)return FX;if(typeof GFX==='undefined'||!GFX.look)return null;const L=GFX.look,A=GFX.AMB;
  FX=[
  {look:()=>L('vale',{lift:[.01,.012,.03],gain:[1.05,1,.92],sat:1.1,con:.2,vig:.32,fog:[1,.9,.78],fa:.06,sh:[1,.88,.6],sa:.12,thr:.8,cloud:.12,sun:1}),sun:[.4,1],
    ray:()=>({x:236,y:236,a:.07,c:[1,.9,.66],r:1000}),amb:Object.assign({},A.motes,{n:.7})},
  {look:()=>L('dead',{lift:[.03,.01,.012],gain:[1.08,.95,.86],sat:1.04,con:.28,vig:.48,fog:[.32,.2,.14],fa:.1,thr:.62,dark:.55}),
    ray:()=>({x:930,y:150,a:.12,c:[1,.86,.6],r:900}),amb:Object.assign({},A.sand||A.motes,{n:.6}),
    lights:(li,u,t)=>{li(930,250,300,GFX.GOLD,.35,0);const r=sm((u-.5)/.1);li(300-sm(u)*70,420,260,GFX.FIRE,.15+.25*r,.2);for(let i=0;i<6;i++)li(-40+i*260,394,90,GFX.FIRE,.35,.3)}},
  {look:()=>L('dead',{lift:[.02,0,.03],gain:[1.08,.95,.85],sat:1.04,con:.3,vig:.5,fog:[.3,.14,.12],fa:.14,thr:.68,dark:.8,glint:[1,.7,.5]}),
    cam:u=>{const e=sm(u),cy=lerp(280,0,e),z=lerp(1.05,1,e);return{x:640-640/z,y:cy+360-360/z,z}},amb:A.embers,
    lights:(li,u,t)=>{for(const f of FIRE3)li(f[0],f[1]-20*f[2],170*f[2]+60,GFX.FIRE,.5,.45);li(640,IW3.base-30,200,GFX.WARM,.5,0);for(const p of[[606,216],[674,216],[606,278],[674,278],[640,350]])li(p[0],p[1],90,GFX.WARM,.4,0);li(1060,150,220,[.8,.85,1],.25,0)},
    sparks:(S,u,t)=>{for(const f of FIRE3)S.embers(f[0],f[1]-30*f[2],18*f[2],8*f[2],7*S.m,S.dt,[1,.55,.18],140*f[2]+40)}}];
  return FX}

/* free(): lets go of every picture painted for these scenes; call it when the story is over (they are painted again if it plays again) */
return{scenes:[s1,s2,s3],get fx(){return fxList()},free(){for(const k in LC)delete LC[k];for(const k in SPR)delete SPR[k];sprN=0}}})();

/* ---------------- the glue ---------------- */
if(typeof SIDE_THEMES!=='undefined'){Object.assign(THEMES,SIDE_THEMES);for(const k in SIDE_THEMES)DTHEMES[k]=SIDE_THEMES[k]}
if(typeof SIDE_DECOR_SETS!=='undefined')Object.assign(DECOR_SETS,SIDE_DECOR_SETS);
/* an enemy's picture: cached frames, drawn live while an ability's pose is on (pose: the field that says so) */
function sideArt(k,f,pose){if(typeof f!=='function')return;NEW_ART[k]=f;const A=sprArt(k,false,f),Z=sprArt(k,true,f);
  ENEMY_ART[k]=pose?(c,a,kk,t,e)=>e&&e[pose]>0?f(c,a,kk,t,e,false):A(c,a,kk,t,e):A;ZOMBIE_ART[k]=pose?(c,a,kk,t,e)=>e&&e[pose]>0?f(c,a,kk,t,e,true):Z(c,a,kk,t,e):Z}
if(typeof PALE_ART==='function')sideArt('pale',PALE_ART);
if(typeof SNUFFER_ART==='function')sideArt('snuffer',SNUFFER_ART,'drinkK');
if(typeof KNOCKER_ART==='function')sideArt('knocker',KNOCKER_ART);
if(typeof CORSAIR_ART==='function')sideArt('corsair',CORSAIR_ART);
if(typeof HARPOON_ART==='function')sideArt('harpoon',HARPOON_ART);
/* the serpent is risen in a portrait (no pose given) and in battle only as its ability says */
if(typeof SERPENT_ART==='function')sideArt('serpent',(c,a,k,t,P,D)=>SERPENT_ART(c,a,k,t,P&&P.riseK!=null?P:Object.assign({},P,{riseK:1}),D));
if(typeof RAM_ART==='function')sideArt('ram',RAM_ART);
if(typeof SIEGETOWER_ART==='function')sideArt('siegetower',SIEGETOWER_ART,'dropK');
if(typeof SIEGELORD_ART==='function')sideArt('siegelord',SIEGELORD_ART);
if(typeof TOWER_ART_lighthouse==='function'){TOWER_ART.lighthouse=TOWER_ART_lighthouse;if(typeof DTOWER_ART_lighthouse==='function')DTOWER_ART.lighthouse=DTOWER_ART_lighthouse}
const SIDE_STORY_ART={};
if(typeof SIDE_STORY_KNOCK!=='undefined')SIDE_STORY_ART.knock=SIDE_STORY_KNOCK;
if(typeof SIDE_STORY_SALT!=='undefined')SIDE_STORY_ART.salt=SIDE_STORY_SALT;
if(typeof SIDE_STORY_CITY!=='undefined')SIDE_STORY_ART.city=SIDE_STORY_CITY;

