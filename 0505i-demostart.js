/* ================= the title battle starts mid-fight =================
   on setup, two or three companies already stand on the road the camera sees (a third, half or two thirds along it), and later companies enter
   DEMO_LEAD steps before their road comes into sight. noRand roads (walkers arrive via rune gates) count too; undrawn sea lanes do not */
const DEMO_LEAD=110;
function demoSeed(){const L=G.L,x0=CAM.x+50,x1=CAM.x+VW/CAM.z-50,y0=CAM.y+70,y1=CAM.y+H/CAM.z-30,seen=[],ins=[];
  L.P.forEach((p,pi)=>{if(p.thin||p.lava||p.nodraw||(typeof roadOk==='function'&&!roadOk(L,pi)&&!p.noRand))return;const a=p.pts;let lo=-1,hi=-1;
    for(let i=0;i<a.length;i++)if(a[i][0]>x0&&a[i][0]<x1&&a[i][1]>y0&&a[i][1]<y1){if(lo<0)lo=i;hi=i}
    if(lo<0)return;ins.push({pi,d:Math.max(0,lo*STEP-DEMO_LEAD)});seen.push({pi,d0:lo*STEP,d1:hi*STEP})});
  if(!seen.length)return;G.demoIn=ins;const n=Math.min(3,Math.max(2,seen.length));
  for(let k=0;k<n;k++){const s=seen[k%seen.length],f=n>seen.length?(k<seen.length?.62:.3):.5,ty=pick(G.demoFoes),D=EDEF(ty),
      big=D.r>=16||(typeof BIG!=='undefined'&&BIG.has(ty)),m=big?1:D.fly?2:3,d=s.d0+(s.d1-s.d0)*f;
    for(let i=0;i<m;i++)G.demoQ.push({t:0,type:ty,pi:s.pi,d:Math.max(0,d-i*(big?0:22))})}
  G.demoT=rand(2.5,3.5)}
/* 0490e-sidekit.js sends a walker asked for on a noRand road to a random open one unless a cave (bi) is named; -1 names none and keeps the road */
{const s0=spawn;spawn=function(type,pi,bi){const p=G.demo&&bi==null&&pi>=0&&G.L.P[pi];return s0(type,pi,p&&p.noRand&&!p.nodraw?-1:bi)}}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){s0(i,demo,ti,sandbox,vis);if(demo&&G.demoFoes)demoSeed()}}
