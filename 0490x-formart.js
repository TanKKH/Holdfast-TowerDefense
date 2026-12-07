/* ================= the Fowler's Mortar and the Moonlance =================
   art for the two final forms added by 0490v-forms.js. Only level 3 branch 'b' is drawn here; the rest falls through to 0469-towerart.js
   (TOWER_ART / DTOWER_ART .kiln and .well are wrapped).
     Fowler's Mortar (kiln 3b; dead: the Shroud Mortar): the kiln's keg mortar (muzzle where 04-game.js launches kegs: (sin tilt*30, -49-cos tilt*30)),
       and on a stage a net mortar on a swivel: loaded (st.q.net), kick and smoke (st.q.nfire), turned to its lob (st.q.naim).
     Moonlance (well 3b; dead: the Pale Lance): a silver lance in the well; the moon orb at (0,-70) is where the bolts leave.
       Light climbs the shaft as it charges (st.q.lance); when it has fallen (st.q.lfire) a shaft of light leaps up.
   fowlerMouthArt(naim,o): the net mortar's mouth for that lob angle (pivot FWM.PX,FWM.PY plus the bell's length along naim), where 0490v-forms.js
   launches the nets. LANCE_ART.strike(c,x,y,u,t,dead): the lance falling on the enemy whose feet are at (x,y), field frame, u 0..1 over 0.6 s.
   st.q undefined (Almanac, icons): calm loops from st.t (the net mortar sweeps slowly, loaded; the lance charges and falls every 4.5 s).
   Still parts go through tw_still: 'fwA'..'fwE' (fowler 'fwD0'/'fwD1' as he pulls, gunner 'fwG0'/'fwG1' as he flinches), 'fmA', 'fmL'.
   Draw calls once stamped: Fowler's Mortar 52 (47 while both mortars fire), Shroud Mortar 56 (52), Moonlance and Pale Lance 11 to 15;
   drawn whole (icons, first frames) about 205 to 220 and 56 to 63; a falling lance 3 or 4. No rand(): every motion comes from st.t and st.q.
   Helpers are prefixed fW_ / fM_, constants FWM, FW_, FM_ */

/* ---------------- the Fowler's Mortar / the Shroud Mortar ---------------- */
const FWM={H:46,RB:28,RT:22.5,PX:-35,PY:-59,NS:1.1,ML:13};
function fW_aim(a){return clamp(Number.isFinite(a)?a:-Math.PI/2,-2.6,-.55)}
function fowlerMouthArt(naim,o){o=o||{};const a=fW_aim(naim),m=FWM.ML*FWM.NS+1;o.x=FWM.PX+Math.cos(a)*m;o.y=FWM.PY+Math.sin(a)*m;return o}
/* battle (st.q set by 0490v-forms.js) or the calm loop */
function fW_state(st){const t=st.t||0,q=st.q;
  if(q&&(q.net!=null||q.naim!=null||q.nfire!=null))return{t,a:fW_aim(q.naim),net:clamp(q.net==null?1:q.net,0,1),nf:clamp(q.nfire||0,0,1)};
  return{t,a:-Math.PI/2+.42*Math.sin(t*.4+.6),net:1,nf:0}}
/* palettes: the kiln's (keys as tC_pal's) and the crew's (keys as HA_L's) */
const FW_PL={gap:'#68725f',st:['#a7b19b','#c6cfb9','#8e9985','#4a5345'],foot:['#59604f','#8d9581'],rimT:'#c4cbb8',rimS:'#7f8975',
  brick:'#b8603f',brickHi:'rgba(255,220,190,.4)',door:'#3f4352',hole:'#24110f',barrel:['#8d8a9c','#514e5e','#26232e'],ring:'#6f6b79',
  band:'#dcc68e',band2:'#a88f58',rivet:'#2b2130',cheek:'#5a4a3a',boss:'#b88a3e',coat:'#2f5f96',fireRGB:'255,140,40',
  flame:['#ffa040','#ffe08a'],coal:'#c8443a',smoke:'225,220,225',flash:['255,190,90','#ffb347','#fff3c4'],spill:'255,190,90',heat:'255,140,40',spark:'rgba(255,190,90,.9)'};
const FW_PD={gap:'#141016',st:['#58525a','#6e6670','#443e47','#1d191f'],foot:['#221b23','#3a3139'],rimT:'#4e464f',rimS:'#2a232b',
  brick:BONE2,brickHi:'rgba(255,255,255,.35)',door:'#221b22',hole:'#0a120c',barrel:['#5e5560','#332c35','#141015'],ring:BONE2,
  band:'#6a2420',band2:'#3e1210',rivet:BONE,cheek:'#2a2229',boss:BONE,coat:RAG,fireRGB:'140,255,150',
  flame:['rgba(130,255,140,.92)','#eaffe0'],coal:'#2f8a3a',smoke:'70,95,70',flash:['130,255,140','#7dff7a','#eaffd8'],spill:'120,255,140',heat:'90,255,110',spark:'rgba(150,255,160,.9)'};
const FW_KL=Object.assign({},HA_L,{coat:'#5b7f3a',coatD:'#44632a',coatL:'#86a862',cap:'#4f6f30',capD:'#3a5422'});
const FW_KD=Object.assign({},HA_D),FW_KD2=Object.assign({},HA_D,{shroud:'#9a927d',shroudD:'#655e4e'});   /* the shroud on the kiln's flank is older, grimier */

/* the stage built out from the kiln's roof, its posts, the net (the shroud) hung to dry under it, the swivel on its deck: drawn before the kiln */
function fW_stage(c,K,D){c.lineCap='round';c.lineJoin='round';
  /* the back posts and their cross brace */
  hA_beams(c,[-40.5,-3,-40.5,-54,-24.5,-3,-24.5,-54],2.4,K.wdDk);
  if(D)hA_bones(c,[-39.6,-9,-25.4,-42,-25.4,-9,-39.6,-42],1.2,BONE2);else hA_beams(c,[-39.6,-9,-25.4,-42,-25.4,-9,-39.6,-42],1.3,K.wdDk);
  /* the deck: top, front face, end */
  c.beginPath();c.moveTo(-47.5,-50);c.lineTo(-28,-50);c.lineTo(-23,-54.5);c.lineTo(-42.5,-54.5);c.closePath();hA_FS(c,K.wd,1.3);
  c.beginPath();c.moveTo(-28,-50);c.lineTo(-23,-54.5);c.lineTo(-23,-51.1);c.lineTo(-28,-46.6);c.closePath();hA_FS(c,K.wdDk,1.1);
  hA_lines(c,[-43,-51.6,-25.8,-51.6,-41,-53.1,-24.4,-53.1],K.grain,.8);
  /* the front posts on stone pads */
  hA_polys(c,[[-48.4,2.6,-42.2,2.6,-42.6,-1.4,-48,-1.4],[-32.8,2.6,-26.6,2.6,-27,-1.4,-32.4,-1.4]],K.st,OUT,1.1);
  hA_beams(c,[-45.3,-1,-45.3,-47,-29.7,-1,-29.7,-47],3.2,K.wd,K.wdL);
  /* the net (shroud) hung from the deck's front beam */
  if(D){hA_shroud(c,K,[-44,-46.4,-31,-46.4,-31.2,-28,-32.6,-22.6,-34.6,-26,-36.8,-21,-39,-25.4,-41.4,-20.8,-43.6,-26.6],[-41,-45.6,-40.4,-26,-37.4,-45.6,-37.2,-24,-34,-45.6,-34.2,-27.4]);
    c.beginPath();c.ellipse(-40.2,-38,1.5,2,0,0,TAU);c.moveTo(-33.8,-38);c.ellipse(-35.2,-38,1.4,1.9,0,0,TAU);c.moveTo(-35.8,-31.4);c.ellipse(-37.6,-31.4,1.8,1.1,0,0,TAU);hA_F(c,'rgba(60,50,40,.45)');
    hA_skulls(c,[[-41.6,-44.6,.42],[-33.6,-44.6,.42]])}
  else fW_netHung(c,K,[-44,-46.4,-31,-46.4,-31.4,-27,-34.2,-23.4,-37.6,-22,-41,-23.6,-43.6,-27.6],[-46,-48,-29,-20],
    [[-41.6,-45.6,1.7,1.3],[-37.5,-45.6,1.7,1.3],[-33.4,-45.6,1.7,1.3]],[[-43.4,-27.8,1.4],[-39.6,-22.8,1.4],[-35.2,-22.6,1.4],[-31.6,-26.8,1.4]]);
  /* the swivel on the deck: a turntable and a stubby post, the firing lever */
  c.beginPath();c.ellipse(-35,-52.4,6,2,0,0,TAU);hA_FS(c,K.iron,1.1);
  rr(c,-37.3,-58.4,4.6,6.4,1.2);hA_FS(c,D?K.wd2:K.wdD,1.2);
  hA_lines(c,[-32.8,-55.4,-29.8,-52.6],OUT,2.6);hA_lines(c,[-32.8,-55.4,-29.8,-52.6],D?BONE2:K.ironL,1.2)}
/* a net hung to dry: a pale cord mesh, the floats along its head, the weights along its foot (the Net loft's hA_net, a little bolder to read small) */
function fW_netHung(c,K,pts,box,floats,weights){c.save();c.beginPath();hA_pts(c,pts);c.fillStyle='rgba(239,230,207,.3)';c.fill();c.clip();
  hA_lines(c,hA_meshL(box[0],box[1],box[2],box[3],4.6),'rgba(246,239,220,.92)',1);c.restore();
  c.beginPath();hA_pts(c,pts);hA_S(c,K.netD,1.2);hA_ells(c,floats,K.float,OUT,.9);hA_ells(c,weights,'#6d6870',OUT,.9)}
/* the deck's front beam again, over the breech that dips into the deck; the fowler and his cord; the sinkers. p: he pulls (1) or not (0) */
function fW_crew(c,K,D,p){c.lineCap='round';c.lineJoin='round';
  rr(c,-47.5,-50,19.5,3.4,.8);hA_FS(c,K.wdD,1.1);if(D)hA_skulls(c,[[-45.3,-48.4,.4],[-29.7,-48.4,.4]]);
  const x=-38.5,hy=p?-19:-23.5,hx=x+4.6;
  /* the cord from the lever down to his hand */
  c.beginPath();c.moveTo(-29.8,-52.6);if(p)c.lineTo(hx+.6,hy-1);else c.quadraticCurveTo(-29.4,-36,hx+.6,hy-1);hA_S(c,OUT,2.2);hA_S(c,D?'#8e3a34':K.rope,1);
  /* the stone sinkers (skulls) by him */
  if(D)hA_skulls(c,[[-49,1,.8],[-44.4,2.4,.75],[-47,-4,.7]]);
  else{hA_ells(c,[[-49,0,3.4,2.8],[-44.6,1.6,3,2.5],[-47.2,-4.4,2.8,2.4]],K.st,OUT,1.2);hA_ells(c,[[-49.6,-.6,.9],[-45.2,1,.8],[-47.8,-5,.8]],'#4a4450')}
  hA_man(c,K,x,4,1,'body');
  hA_man(c,K,x,4,1,'arms',[x+3.4,-4.6],[hx,hy]);
  /* a coil of cord at his hip */
  hA_ells(c,[[x+2.6,-2.6,2.6,1.9]],null,OUT,2.2);hA_ells(c,[[x+2.6,-2.6,2.6,1.9]],null,D?'#8e3a34':K.rope,1);
}
/* the net mortar on its swivel: the Net loft's own gun (hA_gun4, hA_gun4D) turned to its lob, with its kick and puff */
function fW_net(c,K,S,D){const a=S.a,fl=Math.cos(a)<0?-1:1;c.save();c.translate(FWM.PX,FWM.PY);c.rotate(a);c.scale(FWM.NS,FWM.NS*fl);c.lineCap='round';c.lineJoin='round';
  (D?hA_gun4D:hA_gun4)(c,K,S.nf,clamp((S.net-.6)/.4,0,1),S.t);c.restore();
  if(D){const g=.75+.25*Math.sin(S.t*1.9),m=FWM.ML*FWM.NS-S.nf*3;glow(c,FWM.PX+Math.cos(a)*m,FWM.PY+Math.sin(a)*m,11+S.nf*10,K.green,.45*g*(.4+.6*S.net)+S.nf*.4)}
  hA_smoke(c,[FWM.PX,FWM.PY],a,FWM.ML*FWM.NS+3,S.nf,D?'#8fbf8a':undefined)}
/* the kiln's body and footing, the chimney at the back right (the game's smoke rises from (19,-70)) */
function fW_body(c,P,D){const h=FWM.H,Rb=FWM.RB,Rt=FWM.RT;
  tC_chimney(c,19,-h-21,-h+8,9,D?'diron':'brick2',0,D);
  ell(c,0,3,Rb+4.5,(Rb+4.5)*.24+1.6);fs(c,P.foot[0],OUT,1.8);
  ell(c,0,.5,Rb+4,(Rb+4)*.24+1);fs(c,P.foot[1],OUT,1.4);
  tC_bodyPath(c,h,Rb,Rt);c.fillStyle=P.gap;c.fill();
  c.save();tC_bodyPath(c,h,Rb,Rt);c.clip();
  const g=c.createLinearGradient(-Rb,0,Rb,0);g.addColorStop(0,P.st[0]);g.addColorStop(.26,P.st[1]);g.addColorStop(.62,P.st[2]);g.addColorStop(1,P.st[3]);
  const rows=4,da=.4,sk=D?[[-3,1],[2,1],[0,3],[-4,3],[3,4]]:[];
  c.beginPath();const S=tC_stones(c,h,Rb,Rt,rows,da,1,(i,j)=>sk.some(q=>q[0]===i&&q[1]===j));c.fillStyle=g;c.fill();c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(43,33,48,.35)';c.lineWidth=.8;c.stroke();
  c.beginPath();for(const s of S){if(s[1]>.5)continue;const q=s[0];c.moveTo(q[3][0]+.6,q[3][1]+.6);c.lineTo(q[2][0]-.6,q[2][1]+.6)}
  c.strokeStyle=D?'rgba(220,200,230,.18)':'rgba(255,255,245,.45)';c.lineWidth=1;c.stroke();
  if(D){const off=j=>(j%2)*.5;tC_skulls(c,sk.map(q=>{const p=tC_pt((q[0]+off(q[1]))*da,(q[1]+.5)/rows,h,Rb,Rt);return[p[0],p[1]-1,3.6]}),BONE2)}
  c.fillStyle=D?'rgba(0,0,0,.35)':'rgba(28,18,24,.3)';c.beginPath();c.moveTo(-10,-12);c.bezierCurveTo(-14,-h*.6,-6,-h+2,0,-h);c.bezierCurveTo(7,-h+2,13,-h*.6,10,-12);c.closePath();c.fill();
  c.fillStyle='rgba(28,18,30,.3)';c.beginPath();c.ellipse(0,-h+1,Rt+3,Rt*.24+4,0,0,TAU);c.fill();
  if(D){tC_bodyPath(c,h,Rb,Rt);c.strokeStyle='rgba(140,255,150,.2)';c.lineWidth=4;c.stroke()}
  c.restore();
  tC_bodyPath(c,h,Rb,Rt);c.strokeStyle=OUT;c.lineWidth=2;c.lineJoin='round';c.stroke()}
/* the hoops: rope (sinew thorned with bone in the dark); the dead kiln's sockets and brows; the arch and hole of the mouth */
function fW_front(c,P,D,yb,mw,mh){const h=FWM.H,Rb=FWM.RB,Rt=FWM.RT,us=[.3,.68];
  c.beginPath();for(const u of us)tC_hoopPath(c,u,h,Rb,Rt,.6);c.strokeStyle=OUT;c.lineWidth=5.4;c.stroke();c.strokeStyle=P.band;c.lineWidth=3;c.stroke();
  c.save();c.setLineDash([1.6,2.2]);c.strokeStyle=P.band2;c.lineWidth=2.4;c.stroke();c.restore();
  if(D){c.beginPath();for(const u of us)for(const a of[-1.15,-.55,.55,1.15]){const p=tC_pt(a,u,h,Rb+.6,Rt+.6),dx=Math.sin(a)*3.4;c.moveTo(p[0]-1.4,p[1]-1);c.lineTo(p[0]+1.4,p[1]+1);c.lineTo(p[0]+dx,p[1]+2.6);c.closePath()}fs(c,BONE,OUT,.8);
    const ey=yb-mh-6,ex=mw*.7+1;c.beginPath();c.ellipse(-ex,ey,3.6,3.2,.25,0,TAU);c.moveTo(ex+3.6,ey);c.ellipse(ex,ey,3.6,3.2,-.25,0,TAU);fs(c,'#0d0508',OUT,1.3);
    c.strokeStyle=BONE2;c.lineWidth=1.3;c.beginPath();c.moveTo(-ex-4,ey-3.6);c.quadraticCurveTo(-ex,ey-5.6,-ex+3.6,ey-3);c.moveTo(ex+4,ey-3.6);c.quadraticCurveTo(ex,ey-5.6,ex-3.6,ey-3);c.stroke()}
  else{c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.9;c.beginPath();for(const u of us){const R=tC_R(u,Rb,Rt)+.6,y=-h*u;c.moveTo(-R+2,y-.9);c.quadraticCurveTo(-R*.5,y+R*.24*.9-.4,0,y+R*.24*1.05-.9)}c.stroke()}
  fW_flankNet(c,D);
  tC_mouthBack(c,2,yb,mw,mh,P)}
/* a net (a shroud) hung on pegs under the rim, draped over the kiln's shaded flank */
function fW_flankNet(c,D){const N=[8,-41.6,16,-41,24.2,-39.4,26.8,-30,28.3,-21,27.9,-15.8,25.6,-12.6,22,-14.8,18,-12.6,14.2,-15.2,11.2,-18.4,9.6,-30],K=D?FW_KD:FW_KL;
  if(D){hA_shroud(c,FW_KD2,[8,-41.6,16,-41,24.2,-39.4,26.8,-30,28.3,-21,27.6,-14.4,25.4,-11.6,23.6,-15.6,21,-11.4,18.8,-15.2,16,-12.4,13.6,-16.6,11.2,-18.4,9.6,-30],[13,-40.6,13.4,-17,18,-40.4,18.4,-14.6,22.6,-39.6,23.4,-14.8]);
    hA_skulls(c,[[8.4,-41.8,.42],[24.4,-39.6,.42]]);return}
  fW_netHung(c,K,N,[6,-43,30,-10],[[11.6,-41.2,1.7,1.3],[16,-40.9,1.7,1.3],[20.4,-40.3,1.7,1.3]],[[27.6,-16.4,1.4],[24.6,-13.4,1.4],[18.6,-13.4,1.4],[12.8,-16.2,1.4]]);
  hA_ells(c,[[8,-41.8,1.2],[24.4,-39.6,1.2]],K.wdD,OUT,.9)}
/* the gunner (the stoker), drawn whole into a still picture: at rest, or flinching as the keg goes */
function fW_gunner(c,P,D,k){tC_gunner(c,27,7,.95,0,k?.8:0,P,D?['cap','#3a333b','#3a333b']:['cap','#4f6f30','#a0602c'],D,false,false)}
/* where his match (his torch) burns, for its live light */
function fW_match(D,k){const r=k?.8*.12:0,x=(D?-6.2:-8.2)*.95,y=(D?-31:-31.6)*.95,co=Math.cos(r),si=Math.sin(r);return[27+x*co-y*si,7+x*si+y*co]}

function fW_draw(c,st,D){const t=st.t||0,fire=st.fire||0,h=FWM.H,Rb=FWM.RB,Rt=FWM.RT,fl=tC_fl(t),P=D?FW_PD:FW_PL,K=D?FW_KD:FW_KL,S=fW_state(st);
  const yb=Rb*.24-1,mw=10,mh=19,RX=Rt+3.5,RY=RX*.24,ri=Rt-4.5,riy=ri*.24,pull=S.nf>.45?1:0,flinch=fire>.5?1:0;
  c.lineCap='round';c.lineJoin='round';
  /* still: the stage and the net under it, the chimney, the footing, the body */
  tw_still(c,'fwA',c=>{fW_stage(c,K,D);fW_body(c,P,D)});
  /* live: corpse-light through the shroud; the light the mouth spills */
  if(D)glow(c,-37.5,-34,20,'140,255,150',.26+.08*Math.sin(t*1.9));
  c.fillStyle=`rgba(${P.spill},${(D?.12:.2)+.08*fl+fire*.12})`;ell(c,0,yb+4,mw+11,4.5);c.fill();
  /* still: the hoops, the face, the arch and the hole */
  tw_still(c,'fwB',c=>fW_front(c,P,D,yb,mw,mh));
  /* live: the burning eyes, the fire in the maw */
  if(D){const ey=yb-mh-6,ex=mw*.7+1;c.fillStyle=`rgb(${120+fl*60|0},255,${130+fl*40|0})`;c.beginPath();tC_dot(c,-ex+.3,ey+.5,1.5+fl*.4);tC_dot(c,ex-.3,ey+.5,1.5+fl*.4);c.fill()}
  tC_mouthFire(c,yb,mw,mh,fl,fire,t,P,D);
  /* still: the door or the teeth and the grate, the back half of the rim */
  tw_still(c,'fwC',c=>{tC_mouthFront(c,2,yb,mw,mh,P,D,false);ell(c,0,-h+3.5,RX,RY);fs(c,P.rimS,OUT,1.8);ell(c,0,-h,RX,RY);fs(c,P.rimT,OUT,1.6);ell(c,0,-h,ri,riy);fs(c,'#1d1418',OUT,1.2)});
  /* live: the heat down in the rim and the sparks; the net mortar on its swivel */
  c.fillStyle=`rgba(${P.heat},${.32+.18*fl+fire*.3})`;ell(c,0,-h+1.2,ri-3,riy-1.6);c.fill();
  c.fillStyle=P.spark;c.beginPath();for(let i=0;i<3;i++){const u=(t*.55+i/3+.39)%1;tC_dot(c,(i-1)*7+Math.sin(t*2.3+i*2)*3,-h-2-u*20,1*(1-u)+.35)}c.fill();
  fW_net(c,K,S,D);
  /* still: the deck's front beam, the fowler and his cord, the sinkers */
  tw_still(c,'fwD'+pull,c=>fW_crew(c,K,D,pull));
  /* live: the keg mortar on its tilt (the Shrapnel Kiln's barrel, a keg in its bore; a skull in the dark) */
  tC_barrel(c,2,st,P,D,false,h);
  if(D&&fire<.5){const k=1-fire*2;c.save();c.translate(0,-h-3);c.rotate(st.tilt||0);c.translate(0,fire*6);glow(c,0,-34,9,'140,255,150',.4*k+.15);tC_skulls(c,[[0,-34,3.4*k+.4]]);c.fillStyle='#8dff8a';c.beginPath();tC_dot(c,-1.3,-33.8,.7);tC_dot(c,1.3,-33.8,.7);c.fill();c.restore()}
  /* still: the bed's cheek, the front lip of the rim, the keg (the corpse) at the foot */
  tw_still(c,'fwE',c=>{tC_cheek(c,2,P,D,false,h);tC_lip(c,h,RX,RY,ri,riy,P,3,false,D);if(D)tC_corpse(c,-17,10,.08,17,true);else tC_keg(c,-21.5,10.4,.9)});
  /* the gunner: a still picture (two poses); live: his match's ember (the stoker's torch) */
  tw_still(c,'fwG'+flinch,c=>fW_gunner(c,P,D,flinch));
  {const m=fW_match(D,flinch);if(D){const f=.7+.3*Math.sin(t*13+1);glow(c,m[0],m[1]-3,14,P.fireRGB,.45*f+.2);c.fillStyle=P.flame[1];c.beginPath();c.moveTo(m[0]-1.4,m[1]+1.6);c.quadraticCurveTo(m[0]-1.2,m[1]-1.8-f*2,m[0]+Math.sin(t*7)*.6,m[1]-3.4-f*2.4);c.quadraticCurveTo(m[0]+1.4,m[1]-1.4,m[0]+1.4,m[1]+1.6);c.closePath();c.fill()}
    else{const em=.6+.4*Math.sin(t*6.3);glow(c,m[0],m[1],7,'255,150,60',.5+.3*em);c.fillStyle=`rgb(255,${170+em*70|0},90)`;ell(c,m[0],m[1],1.3+em*.3,1.3+em*.3);c.fill()}}
  tC_flash(c,st,h,P,false,D)}

/* ---------------- the Moonlance / the Pale Lance ---------------- */
const FM_PL={g:['#6a78b4','#424d8c','#20285a'],blk:'rgba(255,255,255,.09)',mort:'rgba(10,12,44,.5)',step:4.7,band:'#9aa5d6',top:'#d3d9f0',inner:'#0f1330',liq:'#7cc8f2',hi:'rgba(240,250,255,.9)',
  glow:'190,220,255',wglow:'150,200,255',lite:'rgba(240,248,255,.95)',mote:'rgba(225,240,255,.9)',fill:'235,247,255'};
const FM_PD={g:['#62666e','#3c4048','#1a1c22'],blk:'rgba(0,0,0,.22)',mort:'rgba(0,0,0,.45)',step:4.7,band:'#4c5058',top:'#70747a',inner:'#0a0e0b',liq:'#16301f',hi:'rgba(190,255,205,.6)',
  glow:'180,255,200',wglow:'130,255,170',lite:'rgba(225,255,232,.95)',mote:'rgba(200,255,215,.85)',fill:'205,255,215'};
/* the lance's shape: the blade (y, half width) from its foot to the tip; the crescent's two circles (centre y, radius) */
const FM_BL=[[-84,2.8],[-91,6.2],[-101,0]],FM_CO=[-70,19.5],FM_CI=[-77,16];
function fM_bw(y){const B=FM_BL;for(let i=1;i<B.length;i++)if(y>=B[i][0])return lerp(B[i-1][1],B[i][1],(B[i-1][0]-y)/(B[i-1][0]-B[i][0]));return 0}
/* the horns: where the crescent's two circles cross; the inner circle's angles at the horns, through its bottom */
function fM_horn(){const[y1,r1]=FM_CO,[y2,r2]=FM_CI,y=(r1*r1-r2*r2)/(2*(y2-y1))+(y1+y2)/2;return[Math.sqrt(Math.max(0,r1*r1-(y-y1)*(y-y1))),y]}
function fM_inA(){const[hx,hy]=fM_horn(),y2=FM_CI[0];const a0=Math.atan2(hy-y2,hx);return[a0,Math.PI-a0]}
function fM_crescent(c){const[hx,hy]=fM_horn(),[y1,r1]=FM_CO,[y2,r2]=FM_CI;c.beginPath();c.arc(0,y1,r1,Math.atan2(hy-y1,hx),Math.atan2(hy-y1,-hx));c.arc(0,y2,r2,Math.atan2(hy-y2,-hx),Math.atan2(hy-y2,hx),true);c.closePath()}
function fM_blade(c,ins){c.beginPath();const B=FM_BL;c.moveTo(-(B[0][1]-ins),B[0][0]);c.lineTo(-(B[1][1]-ins),B[1][0]);c.lineTo(0,B[2][0]+ins*2.2);c.lineTo(B[1][1]-ins,B[1][0]);c.lineTo(B[0][1]-ins,B[0][0]);c.closePath()}
/* the plinth, the drum, the rim (still) */
function fM_base(c,P,D){const K=tD_V.K,R=25,yb=-9.5,yt=-28;
  if(D){c.fillStyle='rgba(150,220,170,.16)';ell(c,0,1,36,11.5);c.fill()}
  const s1=D?'#34373c':'#2c3460',s2=D?'#575b60':'#5d699e';tD_cyl(c,33,-1,-5);fs(c,s1,OUT,2);ell(c,0,-5,33,11.9);fs(c,s2,OUT,1.1);tD_cyl(c,29,-5,-9.5);fs(c,s1,OUT,1.8);ell(c,0,-9.5,29,10.4);fs(c,s2,OUT,1.1);
  if(D)tD_skulls(c,[[-24,0,.48],[24,1,.46],[-8,4,.4]],BONE);
  else{c.strokeStyle='#e8ecf8';c.lineWidth=1.4;c.beginPath();for(const q of[[33,-2.6],[29,-7.1]]){c.moveTo(q[0],q[1]);c.ellipse(0,q[1],q[0],q[0]*K,0,0,Math.PI)}c.stroke()}
  tD_drum(c,R,yb,yt+2.6,P,D?4:3);
  if(D)tD_skulls(c,[[1,-8,.44]],BONE2);else{tD_moon(c,-1.6,-8.4,4.8,'#eef1fa');c.fillStyle='rgba(235,240,255,.85)';c.beginPath();for(const q of[[-15,-13,1.6],[-19,-5,1.1],[-9,-3,1],[10,-12,1.3],[16,-5,1.6],[6,-2.6,.9]])fM_star4p(c,q[0],q[1],q[2],q[2]*.32);c.fill()}
  tD_rim(c,R,yt,P);
  /* the faint column of light from the water to the moon */
  c.fillStyle=`rgba(${P.glow},${D?.1:.13})`;poly(c,[-R*.5,yt+1,R*.5,yt+1,5,-70,-5,-70]);c.fill()}
/* a four-pointed star added to the current path */
function fM_star4p(c,x,y,r,r2){c.moveTo(x,y-r);c.lineTo(x+r2,y-r2);c.lineTo(x+r,y);c.lineTo(x+r2,y+r2);c.lineTo(x,y+r);c.lineTo(x-r2,y+r2);c.lineTo(x-r,y);c.lineTo(x-r2,y-r2);c.closePath()}
/* the lance (still): the cradle on the rim, the shaft out of the water, the crescent, the moon in it, the blade */
function fM_lance(c,D){const cy=-70;c.lineCap='round';c.lineJoin='round';
  if(D){/* the cradle: two finger bones from the rim to the spine */
    hA_bones(c,[-17,-30,-3.4,-45,17,-30,3.4,-45],1.8,BONE2);
    /* a spine of vertebrae for the shaft */
    c.beginPath();for(let y=-28;y>-85;y-=3.5){c.moveTo(3.4,y);c.ellipse(0,y,3.4,1.8,0,0,TAU);c.moveTo(-3.6,y+.2);c.lineTo(-5.4,y+1.7);c.lineTo(-2.8,y+1.3);c.moveTo(3.6,y+.2);c.lineTo(5.4,y+1.7);c.lineTo(2.8,y+1.3)}fs(c,BONE2,OUT,1.1);
    c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=.8;c.beginPath();for(let y=-28;y>-85;y-=3.5){c.moveTo(-2.4,y-.6);c.lineTo(.4,y-1.3)}c.stroke();
    /* the splintered bone point */
    c.beginPath();c.moveTo(-3.4,-84);c.lineTo(-5.6,-90.4);c.lineTo(-3.8,-91.4);c.lineTo(-4.2,-95.6);c.lineTo(-1.4,-98);c.lineTo(.4,-101.4);c.lineTo(1.6,-97.6);c.lineTo(3.8,-96.2);c.lineTo(2.8,-92.6);c.lineTo(5.4,-89.6);c.lineTo(3.2,-84);c.closePath();fs(c,BONE,OUT,1.3);
    c.beginPath();c.moveTo(.4,-101);c.lineTo(1.6,-97.6);c.lineTo(3.8,-96.2);c.lineTo(2.8,-92.6);c.lineTo(5.4,-89.6);c.lineTo(3.2,-84);c.lineTo(.4,-84);c.closePath();c.fillStyle='rgba(90,80,60,.35)';c.fill();
    c.strokeStyle='rgba(90,70,50,.6)';c.lineWidth=.8;c.beginPath();c.moveTo(-1.8,-85);c.lineTo(-.8,-94);c.lineTo(-1.6,-97.4);c.stroke();
    /* the jaw: a giant's mandible, horns up, its teeth along the inside, bound to the spine with sinew */
    fM_crescent(c);fs(c,BONE,OUT,1.6);
    c.save();fM_crescent(c);c.clip();c.fillStyle='rgba(80,60,40,.38)';ell(c,9,-55,17,9);c.fill();c.restore();
    {const[y2,r2]=FM_CI,[a0,a1]=fM_inA();c.beginPath();for(let i=1;i<10;i++){const a=a0+(a1-a0)*i/10,w=.11,ca=Math.cos(a),sa=Math.sin(a),L=i%2?3.6:2.8;
      c.moveTo(Math.cos(a-w)*r2,y2+Math.sin(a-w)*r2);c.lineTo(ca*(r2-L),y2+sa*(r2-L));c.lineTo(Math.cos(a+w)*r2,y2+Math.sin(a+w)*r2);c.closePath()}fs(c,'#f3ecd9',OUT,.9)}
    c.strokeStyle='#5a1e1c';c.lineWidth=1.2;{const[a0,a1]=fM_inA();c.beginPath();c.arc(0,FM_CI[0],FM_CI[1]+1.3,a0+.12,a1-.12);c.stroke()}
    rr(c,-4.6,-52.6,9.2,3.4,1.2);fs(c,'#8e3a34',OUT,1);
    /* the dead moon: grey, cratered, cracked */
    ell(c,0,cy,7.5,7.5);fs(c,'#b9c2b4',OUT,1.4);
    c.fillStyle='rgba(60,75,60,.45)';c.beginPath();for(const q of[[-2.6,-71.8,1.7],[2.2,-67.4,1.4],[2.8,-72.8,1.1],[-1.8,-66.2,1]]){c.moveTo(q[0]+q[2],q[1]);c.arc(q[0],q[1],q[2],0,TAU)}c.fill();
    c.strokeStyle='#2a3a2c';c.lineWidth=.9;c.beginPath();c.moveTo(-5,-74.6);c.lineTo(-1.4,-70.6);c.lineTo(-2.8,-67.8);c.lineTo(.8,-63.8);c.stroke();return}
  /* the cradle: two silver arms from the rim to the shaft */
  c.beginPath();for(const s of[-1,1]){c.moveTo(s*17,-30.4);c.quadraticCurveTo(s*14,-42,s*2.8,-46)}c.strokeStyle=OUT;c.lineWidth=4.4;c.stroke();c.strokeStyle='#c9d0e6';c.lineWidth=2.4;c.stroke();
  c.beginPath();c.moveTo(-17,-31);c.quadraticCurveTo(-14.6,-41.6,-4,-45.6);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.8;c.stroke();
  /* the silver shaft out of the water, two grips of blue leather, the collar at the water */
  {const g=c.createLinearGradient(-3.2,0,3.2,0);g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#c6cde3');g.addColorStop(1,'#545d88');
    c.beginPath();c.moveTo(-3.2,-26);c.lineTo(-2.7,-86);c.lineTo(2.7,-86);c.lineTo(3.2,-26);c.closePath();fs(c,g,OUT,1.5)}
  c.beginPath();for(const y of[-38,-48])tC_rp(c,-3.8,y-3.2,7.6,6.4,1.4);fs(c,'#334082',OUT,1);
  c.strokeStyle='rgba(170,190,240,.7)';c.lineWidth=.9;c.beginPath();for(const y of[-38,-48])for(const d of[-1.8,0,1.8]){c.moveTo(-3.4,y+d+.9);c.lineTo(3.4,y+d-.9)}c.stroke();
  ell(c,0,-27.4,5.6,2);fs(c,'#e2e7f4',OUT,1.2);
  /* the leaf-bladed point, its ridge (the lit half and the shaded half) */
  fM_blade(c,0);fs(c,'#5f6a9e',OUT,1.4);
  {const B=FM_BL;c.beginPath();c.moveTo(0,B[0][0]);c.lineTo(-B[0][1],B[0][0]);c.lineTo(-B[1][1],B[1][0]);c.lineTo(0,B[2][0]);c.closePath();c.fillStyle='#a9b3d8';c.fill()}
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=.9;c.beginPath();c.moveTo(-FM_BL[1][1]+1.4,FM_BL[1][0]);c.lineTo(-.6,FM_BL[2][0]+3);c.stroke();
  rr(c,-3.8,-86.4,7.6,3.4,1.3);fs(c,'#e2e7f4',OUT,1);
  /* the crescent moon: silver, lit from the left, a bright inner edge */
  {const g=c.createLinearGradient(-19.5,0,19.5,0);g.addColorStop(0,'#ffffff');g.addColorStop(.42,'#d9dff0');g.addColorStop(1,'#727cab');fM_crescent(c);fs(c,g,OUT,1.7)}
  {const[a0,a1]=fM_inA();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.3;c.beginPath();c.arc(0,FM_CI[0],FM_CI[1]+1.3,Math.PI*.52,a1-.1);c.stroke()}
  c.strokeStyle='rgba(50,60,120,.45)';c.lineWidth=1.2;c.beginPath();c.arc(0,FM_CO[0],FM_CO[1]-1.6,.1,Math.PI*.42);c.stroke();
  /* the full moon in the crescent: pale, its seas */
  {const g=c.createRadialGradient(-2.4,cy-2.8,1,0,cy,7.8);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#e4ecfb');g.addColorStop(1,'#a3b3dc');ell(c,0,cy,7.5,7.5);fs(c,g,OUT,1.4)}
  c.fillStyle='rgba(130,150,205,.45)';c.beginPath();for(const q of[[2.2,-71.8,1.9],[-2,-67,1.5],[3,-66.6,1]]){c.moveTo(q[0]+q[2],q[1]);c.arc(q[0],q[1],q[2],0,TAU)}c.fill()}

/* battle (st.q set by 0490v-forms.js) or the calm loop: the lance charges over 4.5 s and falls */
function fM_state(st){const t=st.t||0,q=st.q,fire=clamp(st.fire||0,0,1);
  if(q&&(q.lance!=null||q.lfire!=null))return{t,ch:clamp(q.lance||0,0,1),lf:clamp(q.lfire||0,0,1),fire};
  const u=(t/4.5+.3)%1;return{t,ch:u,lf:Math.max(0,1-u*4.5/.55),fire}}
function fM_draw(c,st,D){c.save();c.lineCap='round';c.lineJoin='round';
  const S=fM_state(st),t=S.t,P=D?FM_PD:FM_PL,R=25,yt=-28,cy=-70,ch=S.ch,lf=S.lf,fire=S.fire,tip=FM_BL[2][0];
  tw_still(c,'fmA',X=>fM_base(X,P,D));
  tD_shine(c,R,yt,t,P.hi,1);
  glow(c,0,yt+1,R+4,P.wglow,(D?.2:.26)+ch*.12);
  /* the light climbing from the water up the shaft as it charges */
  if(ch>.02){c.strokeStyle=`rgba(${P.glow},${.25+.6*ch})`;c.lineWidth=1.3;c.beginPath();c.moveTo(-.4,yt+.6);c.lineTo(-.4,lerp(yt,cy+7,Math.min(1,ch*1.6)));c.stroke()}
  tw_still(c,'fmL',X=>fM_lance(X,D));
  /* the blade fills with light from its foot to its tip */
  if(ch>.02){const yc=lerp(FM_BL[0][0],tip,ch),B=FM_BL;c.beginPath();c.moveTo(-(B[0][1]-.9),B[0][0]);if(yc<B[1][0])c.lineTo(-(B[1][1]-.9),B[1][0]);c.lineTo(-Math.max(0,fM_bw(yc)-.9),yc);c.lineTo(Math.max(0,fM_bw(yc)-.9),yc);if(yc<B[1][0])c.lineTo(B[1][1]-.9,B[1][0]);c.lineTo(B[0][1]-.9,B[0][0]);c.closePath();
    c.fillStyle=`rgba(${P.fill},${.55+.45*ch})`;c.fill();glow(c,0,yc+2,7+5*ch,P.glow,.35+.4*ch)}
  /* the moon's light (the bolts leave from it), the flare as one leaves */
  glow(c,0,cy,(D?26:28)*(1+fire*.35+ch*.15),P.glow,.34+fire*.4+ch*.14);
  c.fillStyle=P.lite;c.beginPath();const pr=2.2+1.2*Math.sin(t*3.1)+fire*2.4;c.arc(0,cy,pr,0,TAU);c.fill();
  tD_flare(c,cy,fire,28,'255,255,255');
  /* a star kindles at the tip as it comes ready; when the lance has fallen a shaft of light leaps up from it */
  const k=Math.max(0,(ch-.7)/.3);
  if(k>0||lf>0){const s=Math.max(k,lf);glow(c,0,tip,10+14*s,P.glow,.5*s+.2);tD_star4(c,0,tip,3+6*s+Math.sin(t*9)*.6*k,1.1);c.fillStyle=D?'#eaffef':'#ffffff';c.fill()}
  if(lf>0){const w=1.5+3.5*lf,g=c.createLinearGradient(0,tip,0,tip-300);g.addColorStop(0,`rgba(${P.glow},${.9*lf})`);g.addColorStop(1,`rgba(${P.glow},0)`);c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(-w,tip-300,w*2,300);c.restore()}
  tD_motes(c,5,yt,cy+8,R*.5,t,P.mote,1.5);
  c.restore()}

/* ---------------- the lance falling (world coordinates) ----------------
   u 0..1 over 0.6 s: a pillar drops from 420 above to the feet over the first .15, then a flash and a ring, then it fades. Five fills and a stroke at most */
const LANCE_ART={strike(c,x,y,u,t,dead){u=clamp(u,0,1);const col=dead?'170,255,190':'190,220,255',core=dead?'235,255,240':'255,255,255',H=420,top=y-H,d=Math.min(1,u/.15),yb=top+H*d*d,
    k=u<.15?0:(u-.15)/.85,a=u<.15?1:Math.pow(1-k,1.4),w=u<.15?4:1+3*a;
  c.save();c.globalCompositeOperation='lighter';
  /* the pillar, fading upward, and its white core tapering to a point above */
  const g=c.createLinearGradient(0,top,0,yb);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.55,`rgba(${col},${.4*a})`);g.addColorStop(1,`rgba(${col},${.9*a})`);
  c.fillStyle=g;c.fillRect(x-w*2,top,w*4,yb-top);
  const ct=Math.max(top,yb-260);c.fillStyle=`rgba(${core},${.9*a})`;c.beginPath();c.moveTo(x,ct);c.lineTo(x+w*.55,yb);c.lineTo(x-w*.55,yb);c.closePath();c.fill();
  if(u<.15){/* the falling head */c.fillStyle=`rgba(${core},.95)`;c.beginPath();c.moveTo(x,yb+6);c.lineTo(x+4.5,yb-8);c.lineTo(x,yb-22);c.lineTo(x-4.5,yb-8);c.closePath();c.fill()}
  else{/* the flash at the feet, and the ring running out */
    const f=Math.max(0,1-k*2.4);if(f>0){const r=24+26*(1-f),gg=c.createRadialGradient(x,y-6,0,x,y-6,r);gg.addColorStop(0,`rgba(${core},${.95*f})`);gg.addColorStop(.35,`rgba(${col},${.7*f})`);gg.addColorStop(1,`rgba(${col},0)`);c.fillStyle=gg;c.beginPath();c.arc(x,y-6,r,0,TAU);c.fill()}
    const r2=8+46*Math.pow(k,.6);c.strokeStyle=`rgba(${col},${.85*(1-k)})`;c.lineWidth=3*(1-k)+.6;c.beginPath();c.ellipse(x,y,r2,r2*.36,0,0,TAU);c.stroke()}
  c.restore()}};

/* ---------------- the wrappers: level 3 branch b is drawn here, the rest falls through ---------------- */
{const k0=TOWER_ART.kiln;TOWER_ART.kiln=function(c,l,st){if(l>=3&&st&&st.br==='b'){c.save();try{fW_draw(c,st,false)}finally{c.restore()}}else return k0(c,l,st)}}
{const k0=DTOWER_ART.kiln;DTOWER_ART.kiln=function(c,l,st){if(l>=3&&st&&st.br==='b'){c.save();try{fW_draw(c,st,true)}finally{c.restore()}}else return k0(c,l,st)}}
{const w0=TOWER_ART.well;TOWER_ART.well=function(c,l,st){if(l>=3&&st&&st.br==='b'){c.save();try{fM_draw(c,st,false)}finally{c.restore()}}else return w0(c,l,st)}}
{const w0=DTOWER_ART.well;DTOWER_ART.well=function(c,l,st){if(l>=3&&st&&st.br==='b'){c.save();try{fM_draw(c,st,true)}finally{c.restore()}}else return w0(c,l,st)}}
