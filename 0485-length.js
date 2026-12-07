/* ================= longer waves, not more of them =================
   Each written wave is stretched: every company is 35% to 50% bigger (more further into the road; k runs 0 to 1 over the waves) and comes 45% further
   apart, later companies 45% later, so enemies come at about the same pace and a wave lasts 1.5 to 2 times as long. From the second wave on, the head of
   the next wave follows at 40% of its size (on the other road where a stage has two), so a wave flows into the next one's kind before it ends. The last
   wave is 20% bigger and 20% slower; a boss stays one.
   How strong an enemy is grows with how far into the road its wave is (WV); L.waves.n0 is how many were written. */
const BOSSES={boss:1,gorrath:1};
const isBossKey=k=>!!(BOSSES[k]||(ENEMIES[k]&&ENEMIES[k].boss)||(typeof ZENEMIES!=='undefined'&&ZENEMIES[k]&&ZENEMIES[k].boss));
/* small fry (100 health or less) grow less the further in the wave is (35% bigger at the start, as written by the last waves); the big ones keep growing.
   road: how much of this and of the rest of LATE each road gets, by its place in LEVELS: none on the first road (a new player starts there with no favors),
   a little on the second */
const LATE={hp:.08,gold:.03,floor:.55,elite:.04,most:.18,ehp:2.2,edmg:1.3,egold:2,esc:1.15,road:[0,.6,1,1,1]};
const smallFry=k=>{const D=ENEMIES[k]||(typeof ZENEMIES!=='undefined'&&ZENEMIES[k]);return!!D&&!D.boss&&D.hp<=100};
function longWave(A,B,L,k,last){const two=L.paths.length>1,o=[],cm=last?1.2:1.35+.15*k,ri=LEVELS.indexOf(L),rk=LATE.road[ri]==null?1:LATE.road[ri],cs=lerp(cm,last?1:1.35-.35*k,rk),gm=last?1.2:1.45;let end=0;
  for(const g of A){const h=g.slice();if(!isBossKey(g[0])){h[1]=Math.max(1,Math.round(g[1]*(smallFry(g[0])?cs:cm)));h[2]=Math.round(g[2]*gm*100)/100}h[3]=Math.round(g[3]*gm*10)/10;o.push(h);end=Math.max(end,h[3]+h[1]*h[2])}
  const nx=k>0&&B&&B.find(g=>!isBossKey(g[0]));if(nx){const h=nx.slice();h[1]=Math.max(1,Math.round(nx[1]*.4));h[2]=Math.round(nx[2]*gm*100)/100;h[3]=Math.round(end*.85*10)/10;if(two&&h[5]==null&&h[4]>=0)h[4]=1-h[4];o.push(h)}
  return o}
function lengthenWaves(L,key){const w=L[key];if(!w||w.n0)return;const n=w.length,out=[];for(let i=0;i<n;i++)out.push(longWave(w[i],w[i+1],L,n>1?i/(n-1):0,i===n-1));out.n0=n;L[key]=out}
LEVELS.forEach(L=>{lengthenWaves(L,'waves');lengthenWaves(L,'dwaves')});
/* the wave's place on the road, in the written waves' terms */
const WV=()=>{const w=Math.max(0,G.wave),a=G.waves;return G.sandbox||!a||!a.n0||a.length<2?w:w*(a.n0-1)/(a.length-1)};
/* ----- later waves are harder, and pay less a head -----
   hp: extra health an enemy has for each written wave into the road (a boss keeps .07, its health is set by itself).
   gold: a kill pays this much less for each wave in, down to LATE.floor of its price (a boss always pays in full), so a late crowd does not pay more than
   the player can spend.
   Elites: from the third wave on, some of every company are elites, more the further in (LATE.elite per wave past the second, at most LATE.most): bigger,
   a gold ring at their feet and a gold mark over their heads, LATE.ehp times the health, LATE.edmg times as hard on towers and soldiers, LATE.egold times the pay.
   Each road has LATE.road of the elites, of the falling pay and of the extra growth (see above) */
const lateRoad=()=>LATE.road[G.li]==null?1:LATE.road[G.li];
const eliteShare=()=>G.sandbox||G.demo||(typeof Bench!=='undefined'&&Bench.on)?0:clamp((WV()-1.5)*LATE.elite,0,LATE.most)*lateRoad();
/* the pay for a kill and an elite's strength, set when it walks on (spawn in 04-game.js) */
function lateStamp(e){if(e.def.boss||e.def.king)return;e.gm=Math.max(LATE.floor,1-LATE.gold*WV()*lateRoad());
  if(rand()<eliteShare()){e.elite=true;e.hp*=LATE.ehp;e.maxHp*=LATE.ehp;e.gm*=LATE.egold;
    if(!G.told.elite&&!G.demo&&!G.sandbox&&Save.data&&!Save.data.seen.elite){G.told.elite=1;Save.data.seen.elite=1;Save.store();UI.toast(enemyPortrait(e.type,56),'Elites','From the third wave on, some of every company are elites: bigger, with a gold ring at their feet and a gold mark overhead. More than twice the health, they hit harder, and they pay double.','New enemy')}}}
/* how hard an enemy hits: an elite harder, one harried by a Hawkeye's hawk softer (043-twins.js) */
const foeHit=e=>e?(e.elite?LATE.edmg:1)*hawkSoft(e):1;
/* the elite's marks: a gold ring at its feet (under it) and a gold chevron over its head (over it) */
function eliteRing(c,e){const D=e.def,r=D.r+5,a=.55+.2*Math.sin(G.time*2.2+e.t);c.strokeStyle=DEAD?`rgba(255,90,70,${a})`:`rgba(255,205,80,${a})`;c.lineWidth=2.2;ell(c,e.x,e.y+1,r,r*.42);c.stroke()}
function eliteMark(c,e){const D=e.def,x=e.x,y=(D.fly?e.y-46:e.y)-D.h*LATE.esc-(e.hp<e.maxHp?17:9);c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-5,y+1.5);c.lineTo(x,y-2.5);c.lineTo(x+5,y+1.5);c.moveTo(x-5,y+5.5);c.lineTo(x,y+1.5);c.lineTo(x+5,y+5.5);
  c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=4;c.stroke();c.strokeStyle=DEAD?'#ff7a5a':'#ffd24d';c.lineWidth=2;c.stroke()}
