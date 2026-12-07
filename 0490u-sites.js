/* ================= build sites with a purpose =================
   Each road has sites of three kinds, drawn differently so they read at a glance, and placed for what they are good at:
     wall site    within 90 of a road: a tower here stops walkers at its gate (the ring of stones)
     back site    farther than 90: walkers pass it by, only throwers, catapults and flyers can reach it; a timber deck instead of the ring of stones
     high ground  a terrace on a hill: +15% reach
   They are put where a choice matters: inside bends and between two roads (one tower reaches both), at the forks and where roads meet, at the wood's
   edge, along the goat track over Frostfang's frozen lake. The kind is not stored: siteKind(q) reads it from the ground (anchors, hills).
   The dead world uses the same roads, so the same sites. */
const SITES={
  vale:{plots:[[150,228],[90,372],[325,425],[310,510],[355,620],[480,705],[600,795],[680,960],[985,790],[1000,640],[1050,340],[1505,565],[1330,560],[1280,650],[1370,735],[1600,950],[1650,762],[1770,905],[1845,742]],
    hills:[{x:1325,y:695,rx:120,ry:58,sites:[[1280,650],[1370,735]]}]},
  fen:{plots:[[160,530],[250,672],[470,590],[300,420],[380,740],[640,470],[720,220],[900,380],[1060,205],[1130,120],[1240,150],[1260,340],[1443,211],[1560,440],[470,820],[690,760],[820,960],[999,780],[1178,936],[1380,820],[1450,1040],[1565,916],[1690,830],[1830,540],[1890,700],[1130,400],[1250,780]],
    hills:[{x:1185,y:135,rx:110,ry:50,sites:[[1130,120],[1240,150]]}]},
  dunes:{plots:[[200,190],[378,367],[640,210],[700,380],[900,160],[1158,350],[1300,470],[1430,230],[1440,420],[1703,261],[1848,517],[1950,700],[2049,701],[2136,815],[2380,780],[2330,623],[220,1100],[440,1220],[700,1060],[960,1250],[1204,1039],[1360,920],[1500,1180],[1760,980],[1921,859]],
    hills:[{x:1300,y:480,rx:95,ry:45,sites:[[1300,470]]},{x:1360,y:930,rx:95,ry:45,sites:[[1360,920]]}]},
  frost:{plots:[[650,160],[860,298],[1020,130],[1240,242],[1440,95],[1660,290],[1900,120],[2120,345],[1700,420],[1640,820],[180,875],[330,1110],[520,990],[780,1160],[880,870],[1110,950],[1260,1180],[1488,1116],[1660,930],[1870,1100],[2080,900],[300,470],[1960,520],[320,655],[870,680],[1290,525],[1660,690],[2150,535]],
    hills:[{x:1700,y:425,rx:95,ry:45,sites:[[1700,420]]},{x:1640,y:825,rx:95,ry:45,sites:[[1640,820]]}]},
  ash:{plots:[[122,1158],[243,1000],[406,1115],[560,1080],[682,907],[340,780],[600,700],[378,604],[600,545],[573,355],[720,440],[842,234],[1005,349],[1125,188],[1261,335],[1412,202],[1513,375],[1691,280],[1739,474],[1960,380],[1820,620],[2060,760],[1755,893],[1618,949],[1891,1000],[2031,1019],[2111,1198],[2280,1119],[1250,1180],[1370,1010]],
    hills:[{x:1250,y:1185,rx:95,ry:45,sites:[[1250,1180]]}]}};
for(const id in SITES){const L=LV(id),S=SITES[id];L.plots=S.plots.map(q=>q.slice());L.hills=S.hills;L.rocks=S.rocks||null}
/* what kind of site this is: on a hill, or holding a road, or behind the line */
function siteKind(q){if(!q)return'';if(q.special||q.toll)return'';if(q.hi)return'hi';return q.anchors&&q.anchors.length?'wall':'back'}
const SITE_TEXT={wall:'Wall site: a tower here stops walkers at its gate',back:'Back site: walkers pass it by',hi:'High ground: 15% more reach'};
/* ----- the ground: a rock under an island site (S.rocks), and the back sites' timber decks ----- */
{const g0=groundOver;groundOver=(c,L,dz)=>{g0(c,L,dz);for(const r of L.rocks||[]){c.save();ell(c,r.x,r.y+8,r.rx+8,r.ry+7);c.fillStyle='rgba(20,30,40,.35)';c.fill();
      ell(c,r.x,r.y,r.rx,r.ry);fs(c,dz?'#3a3036':'#8a8f96',dz?'#140a0e':'#3c4048',2);ell(c,r.x-r.rx*.2,r.y-r.ry*.25,r.rx*.62,r.ry*.5);c.fillStyle=dz?'#4c3e44':'#a7acb3';c.fill();
      c.strokeStyle=dz?'rgba(200,40,40,.35)':'rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.ellipse(r.x,r.y+2,r.rx+5,r.ry+4,0,.2,Math.PI-.2);c.stroke();c.restore()}};}
{const d0=decorBlock;decorBlock=(L,x,y,hw)=>{if(d0(L,x,y,hw))return true;for(const r of L.rocks||[])if(Math.hypot((x-r.x)/(r.rx+24),(y-r.y)/(r.ry+20))<1)return true;return false};}
let PB_L=null;
{const p0=paintBackground;paintBackground=function(c,L,ox,plots){PB_L=L;try{return p0.apply(this,arguments)}finally{PB_L=null}};}
/* a back site: a deck of planks on short posts, with a little pennant, where a wall site has its ring of stones */
function backDeck(c,x,y,th,dz){c.fillStyle='rgba(40,30,20,.3)';ell(c,x,y+4,35,15);c.fill();
  c.save();ell(c,x,y,31,13);c.clip();c.fillStyle=dz?'#3a2c26':'#9a6c3e';c.fillRect(x-32,y-14,64,28);c.strokeStyle=dz?'rgba(10,4,6,.7)':'rgba(70,44,22,.75)';c.lineWidth=1.4;c.beginPath();
  for(let i=-24;i<=24;i+=8){c.moveTo(x+i,y-14);c.lineTo(x+i-3,y+14)}c.stroke();c.fillStyle=dz?'rgba(120,60,50,.25)':'rgba(255,230,180,.25)';c.fillRect(x-32,y-14,64,6);c.restore();
  c.strokeStyle=dz?'#140a0e':'#4a3020';c.lineWidth=2;ell(c,x,y,31,13);c.stroke();
  for(const q of[[-27,4],[27,4],[0,13]]){c.fillStyle=dz?'#241a18':'#5e3e22';c.fillRect(x+q[0]-2.5,y+q[1]-1,5,6)}
  line(c,x+24,y-2,x+24,y-30,dz?'#1a1012':'#4a3020',2.4);c.fillStyle=dz?'#8a1a1a':'#c9a24a';c.beginPath();c.moveTo(x+25,y-30);c.lineTo(x+38,y-26);c.lineTo(x+25,y-21);c.closePath();c.fill()}
{const b0=plotBase;plotBase=function(c,x,y,th,dz){const L=PB_L;if(L&&L.P&&SITES[L.id]){const hill=(L.hills||[]).some(h=>h.sites.some(s=>Math.abs(s[0]-x)<2&&Math.abs(s[1]-y)<2));if(!hill&&!anchorsFor(L,x,y).length){backDeck(c,x,y,th,dz);return}}return b0(c,x,y,th,dz)};}
/* the kind under a chosen site, while the build ring is open over it */
function siteTag(c){const p=G.sel&&G.sel.plot;if(!p||p.tower||!G.L||!SITES[G.L.id])return;const k=siteKind(p);if(!k)return;const s=LT(SITE_TEXT[k]);c.save();c.font='700 13px "Alegreya Sans","PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='center';
  const w=c.measureText(s).width+16,y=p.y+26;c.fillStyle='rgba(16,14,30,.82)';rr(c,p.x-w/2,y-11,w,20,8);c.fill();c.fillStyle=k==='back'?'#e6c48a':k==='hi'?'#cfe8ff':'#dfe5ee';c.fillText(s,p.x,y+3);c.restore()}
{const d0=drawHawks;drawHawks=function(c){d0(c);siteTag(c)};}
/* the first battle on the first road says what the kinds mean, once */
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){const r=s0.apply(this,arguments);if(!demo&&!sandbox&&G.li===0&&Save.data&&Save.data.seen&&!Save.data.seen.sites&&!G.dead){Save.data.seen.sites=1;Save.store();
      setTimeout(()=>{if(G.mode==='play'&&UI.toast)UI.toast(towerIcon('bastion',1,56),'Build sites','A ring of stones holds the road: a tower there stops walkers. A timber deck is behind the line: walkers pass it by. Terraces on a hill see 20% farther.','How it works')},9000)}return r};}
