/* ================= the title's battle =================
   Behind the title (and the story and the map) a battle plays on a map picked at random each time the title is shown: any of the five roads or the nine
   side stages in the living world, the five dead roads in the dead one (side stages are living only), never the same one twice running. Each map has two
   or three kinds of tower of its own (DEMO_KIT), about nine of them round the place the camera looks at, at mixed levels, and the map's own tower on its
   golden site. The horde is the map's own (the kinds in its waves, no bosses), a small company every few seconds, let in near the view instead of at
   the road's far end */
const DEMO_KIT={vale:['roost','kiln'],fen:['loom','well'],dunes:['gallery','flail'],frost:['bastion','roost','drum'],ash:['kiln','muster'],
  knock1:['bastion','kiln'],knock2:['roost','well'],knock3:['gallery','roost'],salt1:['roost','flail'],salt2:['kiln','loom'],salt3:['gallery','bastion'],
  city1:['flail','drum','roost'],city2:['well','kiln'],city3:['bastion','gallery']};
let demoLast=null;
function demoPick(){const roads=LEVELS.map((L,i)=>i),pool=deadWorld()?roads:roads.concat(SIDE.map(L=>L.id)),c=pool.filter(i=>i!==demoLast);
  const i=c[(Math.random()*c.length)|0];demoLast=i;return i}
function demoSetup(){setupLevel(demoPick(),true)}
/* the towers and the camera: after every other part has set the map up (the side stages' lamps, the kit) */
function demoBuild(){const L=G.L,kit=(DEMO_KIT[L.id]||['roost','kiln']).filter(k=>TOWERS[k]),sp=G.plots.find(p=>p.special&&!p.toll&&TOWERS[p.special]);
  const v=L.view||[FW/2,FH/2],[cx,cy]=demoAim(L,sp?sp.x:v.x!=null?v.x:v[0],sp?sp.y:v.y!=null?v.y:v[1],sp);camLook(cx,cy);
  if(sp){const t=buildTower(sp,sp.special,true);t.buildT=1;t.pop=0}
  const x0=CAM.x+50,x1=CAM.x+VW/CAM.z-50,y0=CAM.y+70,y1=CAM.y+H/CAM.z-30;
  const ps=G.plots.filter(p=>!p.tower&&!p.toll&&!p.special&&p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1).sort((a,b)=>d2(a.x,a.y,cx,cy)-d2(b.x,b.y,cx,cy)).slice(0,9);
  ps.forEach((p,i)=>{const k=kit[i%kit.length],D=TOWERS[k],max=D.max||3,lv=1+((i*7+3)%max);let t=null;try{t=buildTower(p,k,true)}catch(er){}if(!t)return;
    for(let l=1;l<lv;l++)upgradeTower(t,true,D.alt&&i%2?'b':'a');t.buildT=1;t.pop=0});
  /* where each whole road comes into sight: the horde is let in a little before that */
  G.demoIn=[];L.P.forEach((p,pi)=>{if(typeof roadOk==='function'?!roadOk(L,pi):p.thin||p.lava)return;const a=p.pts;
    for(let i=0;i<a.length;i+=3)if(a[i][0]>x0-60&&a[i][0]<x1+60&&a[i][1]>y0-60&&a[i][1]<y1+60){G.demoIn.push({pi,d:Math.max(0,i*STEP-220)});return}});
  const ks=new Set();for(const w of G.waves||[])for(const g of w){const D=EDEF(g[0]);if(D&&!D.boss&&!D.swim)ks.add(g[0])}G.demoFoes=[...ks];if(!G.demoFoes.length)G.demoFoes=['gnaw'];
  G.demoQ=[];G.demoT=1.5}
/* some views show only a sliver of road (the Caldera's Heart in the crater: 330 of road, other maps 1100 or more), so the horde dies out of sight.
   When less than DEMO_ROAD of road is in sight, the camera moves to the spot with the most road (and build sites, below) in sight */
const DEMO_ROAD=800;
function demoRoadSeen(L){const x0=CAM.x+40,x1=CAM.x+VW/CAM.z-40,y0=CAM.y+60,y1=CAM.y+H/CAM.z-60;let n=0;
  L.P.forEach((p,pi)=>{if(p.lava||p.nodraw||p.thin||(typeof roadOk==='function'&&!roadOk(L,pi)&&!p.noRand))return;for(const a of p.pts)if(a[0]>x0&&a[0]<x1&&a[1]>y0&&a[1]<y1)n++});return n*STEP}
/* the view also needs DEMO_SITES build sites in sight (where demoBuild raises its towers). With too few of them or too little road, the camera takes the
   spot with the most road and sites in sight; a golden site in view counts a little but is not required */
const DEMO_SITES=6;
function demoSitesSeen(){const x0=CAM.x+50,x1=CAM.x+VW/CAM.z-50,y0=CAM.y+70,y1=CAM.y+H/CAM.z-30;let n=0;for(const p of G.plots)if(!p.toll&&!p.special&&p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1)n++;return n}
function demoAim(L,x,y,sp){camLook(x,y);if(demoRoadSeen(L)>=DEMO_ROAD&&demoSitesSeen()>=DEMO_SITES)return[x,y];let best=[x,y],bn=-1,bd=0;
  for(let cy=0;cy<=FH;cy+=50)for(let cx=0;cx<=FW;cx+=50){camLook(cx,cy);const inSp=sp&&sp.x>CAM.x+140&&sp.x<CAM.x+VW/CAM.z-140&&sp.y>CAM.y+110&&sp.y<CAM.y+H/CAM.z-90;
    const n=Math.min(demoRoadSeen(L),1600)/100+Math.min(demoSitesSeen(),9)*2+(inSp?2:0),d=d2(cx,cy,x,y);if(n>bn+.5||(Math.abs(n-bn)<=.5&&d<bd)){bn=n;bd=d;best=[cx,cy]}}
  return best}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){s0(i,demo,ti,sandbox,vis);if(demo)demoBuild()}}
/* a small company every five to seven seconds (04-game.js updWaves calls it while G.demo) */
function demoTick(dt){G.demoT-=dt;if(G.demoT<=0&&G.demoIn&&G.demoIn.length){G.demoT=rand(5,7);const ty=pick(G.demoFoes),D=EDEF(ty),big=D.r>=16||(typeof BIG!=='undefined'&&BIG.has(ty)),
    n=big?1+(Math.random()<.4):D.fly?2+(Math.random()*2|0):3+(Math.random()*3|0),w=pick(G.demoIn);for(let i=0;i<n;i++)G.demoQ.push({t:i*.8,type:ty,pi:w.pi,d:w.d})}
  for(let i=G.demoQ.length-1;i>=0;i--){const q=G.demoQ[i];q.t-=dt;if(q.t>0)continue;G.demoQ.splice(i,1);const e=spawn(q.type,q.pi);if(!e)continue;e.pre=false;e.d=Math.min(q.d,e.path.len*.8);place(e)}}
