/* ================= the battlefield kit: seeing a road bigger than the screen =================
   Edge alarms: wherever enemies are out of sight, a skull with their number sits on the screen's edge pointing at them; red when they near the end of
   their road (or a boss is among them). Tap it and the view glides there.
   The small map (Settings > Small map, on by default): the whole field top right with your towers, the enemies and a box for the view; tap it to look
   there. Its "-" folds it into a round button and back (Save.data.miniMin, kept between battles; KUI.miniB is the button's rect for kitTap).
   Both are drawn on the battle's canvas in stage units (kitScreen, from render). A hero sent far moves twice as fast until close (045-extra.js). */
const KUI={alarms:[],mini:null,miniBg:null,miniKey:''};
const miniOn=()=>Save.data&&Save.data.mini!==false;
const miniMin=()=>!!(Save.data&&Save.data.miniMin);
/* the folded small map: a round button where the map's top right corner was */
function miniFoldRect(){const M=miniRect(),s=Math.round(46*Math.min(typeof UIZ==='number'?UIZ:1,1.3));return{x:M.x+M.w-s+5,y:M.y-5,w:s,h:s}}
function miniFold(c){const R=miniFoldRect(),r=R.w/2,cx=R.x+r,cy=R.y+r,s=r*.5;ell(c,cx,cy,r,r);fs(c,DEAD?'#1a0a0e':'#1b2538',DEAD?'#c9a24a':'#c9a24a',2.5);
  c.save();c.translate(cx,cy);poly(c,[-s,-s*.62,-s/3,-s*.86,s/3,-s*.62,s,-s*.86,s,s*.62,s/3,s*.86,-s/3,s*.62,-s,s*.86]);fs(c,DEAD?'#d8ccb4':'#f0e2bf',OUT,1.4);
  c.strokeStyle='rgba(43,33,48,.45)';c.lineWidth=1.2;c.beginPath();c.moveTo(-s/3,-s*.86);c.lineTo(-s/3,s*.62);c.moveTo(s/3,-s*.62);c.lineTo(s/3,s*.86);c.stroke();
  c.strokeStyle='#c23b36';c.lineWidth=1.6;c.setLineDash([2.5,2]);c.beginPath();c.moveTo(-s*.75,s*.35);c.quadraticCurveTo(0,-s*.6,s*.7,s*.1);c.stroke();c.setLineDash([]);c.restore();
  KUI.miniB=R}
/* the open small map's "-" on its top left corner (its tap area is wider than its drawing) */
function miniTab(c,M){const r=Math.round(12*Math.min(typeof UIZ==='number'?UIZ:1,1.3)),cx=M.x-1,cy=M.y-1;ell(c,cx,cy,r,r);fs(c,DEAD?'#1a0a0e':'#1b2538',DEAD?'#6e0a0e':'#c9a24a',2.2);
  c.strokeStyle='#fff';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(cx-r*.45,cy);c.lineTo(cx+r*.45,cy);c.stroke();c.lineCap='butt';KUI.miniB={x:cx-r-9,y:cy-r-9,w:2*r+18,h:2*r+18}}
/* the view glides to a point of the field */
function camGlide(x,y){CAM.gx=x;CAM.gy=y}
{const c0=camTick;camTick=function(dt){c0(dt);if(CAM.gx!=null){const tx=CAM.gx-VW/(2*CAM.z),ty=CAM.gy-H/(2*CAM.z),k=1-Math.exp(-dt*7);CAM.x+=(tx-CAM.x)*k;CAM.y+=(ty-CAM.y)*k;camClamp();
  if(Math.abs(tx-CAM.x)<2&&Math.abs(ty-CAM.y)<2||(CAM.x<=-OX+.5||CAM.x>=FW+OX-VW/CAM.z-.5)&&(CAM.y<=.5||CAM.y>=FH-H/CAM.z-.5)&&Math.abs(ty-CAM.y)<2)CAM.gx=CAM.gy=null}}}
function miniRect(){const ui=typeof UIZ==='number'?UIZ:1,w=Math.round(196*Math.min(ui,1.3)),h=Math.round(w*FH/FW),x=VW-w-16-(SOX>0?0:0),y=Math.round(70*ui+(ui>1?14:6));return{x,y,w,h}}
function kitScreen(c,t){KUI.alarms.length=0;KUI.mini=null;KUI.miniB=null;if(G.mode!=='play'&&G.mode!=='bench'||G.demo||!camPans())return;const k=World.k,z=CAM.z;c.save();c.setTransform(k,0,0,k,0,0);
  /* ----- the alarms ----- */
  const ui=typeof UIZ==='number'?UIZ:1,x0=58,x1=VW-58,y0=Math.round(84*ui),y1=H-Math.round(118*ui),cx=VW/2,cy=H/2,N=8,grp=new Map();
  for(const e of G.enemies){if(e.dead||e.out)continue;const sx=(e.x-CAM.x)*z,sy=((e.def.fly?e.y-46:e.y-18)-CAM.y)*z;if(sx>-6&&sx<VW+6&&sy>-6&&sy<H+6)continue;
    const a=Math.atan2(sy-cy,sx-cx),s=((Math.round(a/TAU*N)%N)+N)%N;let g=grp.get(s);if(!g)grp.set(s,g={n:0,ux:0,uy:0,hot:0,x:0,y:0,boss:false,hid:0});
    g.n++;g.ux+=Math.cos(a);g.uy+=Math.sin(a);g.x+=e.x;g.y+=e.y;if(e.def.boss)g.boss=true;if(e.hid)g.hid++;const f=e.d/Math.max(1,e.path.len);if(f>g.hot)g.hot=f}
  /* direction = mean of unit vectors, not of angles: a group on the left holds angles near +PI and -PI, whose plain mean is 0 (pointing right) */
  for(const g of grp.values()){const a=Math.atan2(g.uy,g.ux),dx=Math.cos(a),dy=Math.sin(a);let s=1e9;if(dx>0)s=Math.min(s,(x1-cx)/dx);if(dx<0)s=Math.min(s,(x0-cx)/dx);if(dy>0)s=Math.min(s,(y1-cy)/dy);if(dy<0)s=Math.min(s,(y0-cy)/dy);
    let x=cx+dx*s,y=cy+dy*s;const M=miniOn()&&(miniMin()?miniFoldRect():miniRect());if(M&&x>M.x-34&&y<M.y+M.h+34)y=Math.max(y,M.y+M.h+34);
    const hot=g.hot>.72||g.boss,col=hot?'#e8574b':'#e6c76e',pu=1+.08*Math.sin(t*(hot?9:4)),r=21*Math.min(ui,1.3);
    c.save();c.translate(x,y);c.save();c.rotate(a);poly(c,[r+16,0,r-2,-12,r-2,12]);fs(c,col,OUT,2.5);c.restore();c.scale(pu,pu);
    ell(c,0,0,r,r);fs(c,'#2a1b22',col,3);drawSkull(c,0,2,.78*r/21);
    c.font=`800 ${Math.round(15*Math.min(ui,1.3))}px "Alegreya Sans",sans-serif`;c.textAlign='center';c.lineJoin='round';const tx='×'+g.n;c.strokeStyle='#2b2130';c.lineWidth=4;c.strokeText(tx,0,-r-5);c.fillStyle='#fff';c.fillText(tx,0,-r-5);c.restore();
    KUI.alarms.push({x,y,r:r+12,fx:g.x/g.n,fy:g.y/g.n})}
  /* ----- the small map ----- */
  if(miniOn()&&miniMin())miniFold(c);
  else if(miniOn()){const M=miniRect(),key=G.L.id+'/'+FW+'/'+(DEAD?1:0)+'/'+World.bg.width;
    if(KUI.miniKey!==key){KUI.miniKey=key;const m=KUI.miniBg||(KUI.miniBg=document.createElement('canvas'));m.width=M.w*2;m.height=M.h*2;const x=m.getContext('2d');
      x.drawImage(World.bg,World.ox*World.pb,0,FW*World.pb,FH*World.pb,0,0,m.width,m.height);x.fillStyle=DEAD?'rgba(30,0,6,.25)':'rgba(10,14,30,.2)';x.fillRect(0,0,m.width,m.height)}
    c.save();rr(c,M.x-5,M.y-5,M.w+10,M.h+10,9);fs(c,DEAD?'#1a0a0e':'#1b2538',DEAD?'#6e0a0e':'#c9a24a',2.5);c.drawImage(KUI.miniBg,M.x,M.y,M.w,M.h);
    const sx=M.w/FW,sy=M.h/FH;c.beginPath();rr(c,M.x,M.y,M.w,M.h,4);c.clip();
    c.fillStyle=DEAD?'#ffb0a0':'#7fd1ff';for(const tw of G.towers)if(!tw.dead&&tw.type!=='gate')c.fillRect(M.x+tw.x*sx-2.2,M.y+tw.y*sy-2.2,4.4,4.4);
    c.beginPath();for(const e of G.enemies){if(e.dead||e.pre||e.hid)continue;const px=M.x+e.x*sx,py=M.y+e.y*sy,rr2=e.def.boss?4:2.4;c.moveTo(px+rr2,py);c.arc(px,py,rr2,0,TAU)}c.fillStyle='#ff4a3a';c.fill();
    c.beginPath();for(const e of G.enemies){if(e.dead||!e.hid)continue;const px=M.x+e.x*sx,py=M.y+e.y*sy;c.moveTo(px+2.4,py);c.arc(px,py,2.4,0,TAU)}c.fillStyle='#9bd05c';c.fill();
    const h=G.hero;if(h&&!h.dead){ell(c,M.x+h.x*sx,M.y+h.y*sy,3.4,3.4);fs(c,'#ffd24d',OUT,1.2)}
    c.strokeStyle='#fff';c.lineWidth=1.6;c.strokeRect(M.x+CAM.x*sx,M.y+CAM.y*sy,VW/z*sx,H/z*sy);c.restore();KUI.mini=M;miniTab(c,M)}
  c.restore()}
/* a tap on the screen (stage units): an alarm or the small map moves the view; true when it was used */
function kitTap(x,y){if(G.mode!=='play')return false;const B=KUI.miniB;if(B&&x>B.x&&x<B.x+B.w&&y>B.y&&y<B.y+B.h){SFX.click();Save.data.miniMin=!miniMin();Save.store();return true}for(const a of KUI.alarms)if(d2(x,y,a.x,a.y)<a.r*a.r){SFX.click();camGlide(a.fx,a.fy);return true}
  const M=KUI.mini;if(M&&x>M.x-5&&x<M.x+M.w+5&&y>M.y-5&&y<M.y+M.h+5){SFX.click();camGlide((x-M.x)/M.w*FW,(y-M.y)/M.h*FH);return true}return false}
/* Settings: the small map's row */
{const d0=drawSet;drawSet=function(){d0();const box=$('setRows'),rows=[...box.children],r=document.createElement('div');r.className='srow';
  const l=document.createElement('div');l.className='sl';l.textContent=LT('Small map');const sm=document.createElement('small');sm.textContent=LT('On a road bigger than the screen: the whole road in a corner. Tap it to look there');l.appendChild(sm);r.appendChild(l);
  const q=document.createElement('div');q.className='seg';for(const [v,n] of[[1,'On'],[0,'Off']]){const b=document.createElement('button');b.className=(miniOn()?1:0)===v?'on':'';b.textContent=LT(n);b.onclick=()=>{SFX.unlock();Save.data.mini=!!v;Save.store();SFX.click();drawSet()};q.appendChild(b)}
  r.appendChild(q);const at=rows.find(e=>/Button size|按钮大小/.test(e.textContent));if(at)box.insertBefore(r,at.nextSibling);else box.appendChild(r)}}
