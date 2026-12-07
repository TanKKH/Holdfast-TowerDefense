/* ================= the bigger roads =================
   Every road is a bigger field (fw x fh) with one idea of its own, golden sites and easter eggs only where they belong.
   This file is plain data; the mechanics are in 0489b-kit.js. Build sites sit at least 64 off every road and 92 apart. */
const MAPS={
  vale:{fw:1920,fh:1080,view:[420,420],decorN:200,gold:400,
    paths:[[[-40,300],[200,300],[380,360],[460,520],[400,700],[520,860],[760,880],[900,760],[930,560],[1060,420],[1260,400],[1420,520],[1440,700],[1560,840],[1760,820],[1960,820]]],
    plots:[[150,228],[90,372],[300,420],[530,410],[355,610],[480,705],[600,795],[680,960],[985,790],[1010,640],[985,345],[1505,565],[1355,650],[1240,770],[1345,830],[1520,925],[1650,762],[1770,905],[1845,742],[230,520],[640,640]],
    water:{type:'river',wp:[[840,-30],[815,200],[770,420],[795,620],[845,800],[825,1110]]},zones:[],burrows:[],
    special:[1180,560,'hide'],spTrials:[1],engine:{kind:'barge',x:814,y:700},
    spotsAt:[['flower',0,.12,1,50],['flower',0,.40,-1,50],['flower',0,.84,1,50],['hive',0,.53,-1,58]],
    cover:[{path:0,f0:.585,f1:.745,kind:'wood'}],hills:[{x:1295,y:805,rx:120,ry:58,sites:[[1240,770],[1345,830]]}]},
  fen:{fw:2048,fh:1152,view:[420,600],decorN:210,gold:500,
    paths:[[[-40,600],[200,600],[380,590],[520,420],[760,300],[1040,290],[1300,250],[1540,330],[1700,500],[1790,620],[1950,610],[2090,610]],
           [[-40,600],[200,600],[380,590],[560,760],[820,880],[1080,840],[1350,910],[1600,820],[1700,700],[1790,620],[1950,610],[2090,610]]],
    plots:[[160,530],[250,672],[470,330],[600,480],[720,220],[900,380],[1060,205],[1260,340],[1443,211],[1560,440],[470,820],[690,760],[820,960],[999,780],[1178,936],[1380,820],[1565,916],[1690,830],[1830,540],[1890,700],[1170,400],[1250,790]],
    water:{type:'pond',x:1010,y:590,rx:300,ry:135,murk:true},zones:[[1,.42,.6,'mud']],burrows:[[0,.55]],
    special:[1688,612,'lantern'],spotsAt:[['toad',1000,425],['gas',1,.47],['gas',1,.56]],
    choose:true,fogs:[[880,300,230,120,7],[1500,370,180,105,-6],[700,860,180,90,5]]},
  dunes:{fw:2560,fh:1440,view:[420,300],decorN:270,gold:500,
    paths:[[[-40,260],[260,260],[520,330],[760,250],[1040,230],[1300,330],[1560,300],[1800,380],[1980,560],[2200,700],[2600,700]],
           [[-40,1180],[280,1180],[560,1100],[820,1180],[1100,1150],[1360,1060],[1640,1100],[1880,1000],[2040,820],[2200,700],[2600,700]]],
    plots:[[200,190],[378,367],[640,210],[700,380],[900,160],[1158,350],[1430,230],[1440,420],[1703,261],[1848,517],[2049,701],[2136,815],[2380,780],[2330,623],[220,1100],[440,1220],[700,1060],[960,1250],[1204,1039],[1500,1180],[1760,980],[1921,859],[2000,1070],[960,400],[1000,1010]],
    water:{type:'pond',x:2420,y:400,rx:110,ry:56},zones:[[0,.32,.42,'sand']],burrows:[],
    special:[2180,595,'obelisk'],spotsAt:[],
    gates:[{a:[0,.30],b:[1,.72],col:'gold'},{a:[1,.30],b:[0,.74],col:'teal'}]},
  frost:{fw:2240,fh:1260,view:[520,640],decorN:220,gold:560,
    paths:[[[760,-40],[760,120],[900,230],[1120,200],[1340,140],[1560,220],[1800,190],[2010,260],[2280,260]],
           [[-40,950],[240,950],[430,1060],[700,1080],[900,960],[1080,1040],[1340,1110],[1560,1000],[1760,1040],[2000,990],[2280,990]],
           [[-40,560],[180,560],[420,600],[700,560],[980,610],[1260,600],[1520,640],[1800,610],[2060,620],[2280,620]]],
    plots:[[650,160],[850,320],[1020,130],[1240,260],[1440,95],[1660,290],[1900,120],[2120,345],[180,875],[330,1110],[520,990],[780,1160],[880,870],[1110,950],[1260,1180],[1488,1116],[1660,930],[1870,1100],[2080,900],[1460,520],[1640,720],[300,470],[1960,520]],
    water:{type:'pond',x:860,y:600,rx:330,ry:120,frozen:true},zones:[[1,.16,.28,'ice']],burrows:[[1,.5]],thin:[2],
    special:[1770,810,'spire'],spRange:260,spTrials:[2],engine:{kind:'treb',x:1500,y:395,r:300},
    spotsAt:[['bell',1220,86],['snowman',360,745]],ridges:[[1120,2240,450],[1240,2240,805]]},
  ash:{fw:2400,fh:1350,view:[420,1000],decorN:150,gold:640,
    paths:[[[-40,1085],[200,1080],[400,1040],[629,974],[507,866],[446,742],[452,614],[525,492],[659,388],[841,311],[1055,268],[1282,262],[1501,295],[1694,363],[1843,460],[1934,578],[1959,706],[1917,832],[1811,946],[1650,1036],[2060,1100],[2260,1190],[2440,1190]],
           [[1170,935],[1200,1030],[1290,1095],[1450,1110],[1620,1092],[1800,1100],[2060,1100],[2260,1190],[2440,1190]]],
    plots:[[122,1158],[243,1000],[406,1115],[537,1087],[682,907],[464,928],[522,740],[378,604],[569,554],[573,355],[763,419],[842,234],[1005,349],[1125,188],[1261,335],[1412,202],[1513,375],[1691,280],[1739,474],[1940,454],[1878,638],[2022,774],[1831,825],[1755,893],[1618,949],[1891,1000],[2031,1019],[2111,1198],[2280,1119],[1050,1210],[1370,1010],[700,1240]],
    water:null,zones:[],burrows:[[0,.5]],noToll:[1],
    special:[1200,650,'font'],spotsAt:[],ring:{cx:1200,cy:690,rx:760,ry:430},lava:{path:1}}
};
/* what the stage sheet says about each road's own idea (the living world, then the dead one) */
const FEAT={
  vale:[['The Old Wood','The road runs under trees no tower can see into. Birds and shaking leaves show where the enemy walks: wait for them where the wood ends. Towers on Beacon hill see farther. The wisp blooms and the hive are still here, and the hive gets angry by itself.'],
    ['The Hanging Wood','The road runs under trees no tower can see into, and the dead hang in them. Wait for what walks underneath where the wood ends. Towers on the hill see farther. The watchers and the gibbet are still here, and the flies come out by themselves.']],
  fen:[['The waystone','At the waystone the horde weighs both ways and takes the one you left weaker. Mirefog drifts over the high road; the Mire lantern burns it away. The toad wakes hungry now and then and eats whatever is nearest, yours too.'],
    ['The waystone','At the waystone the dead weigh both ways and take the one you left weaker. Grave mist drifts over the high road; the Corpse lantern burns it away. The glutton wakes hungry now and then and swallows whatever is nearest, yours too.']],
  dunes:[['The sun gates','Two caravan roads, joined crosswise by two pairs of sun gates. A wave with a sun beside its skull opens them, and walkers step out near the end of the other road. The Sun obelisk can shut them. Sand fronts sweep across and blind your towers. A marksman on the great mesa takes a shot now and then, mostly at the horde.'],
    ['The bone gates','Two roads of bone dust, joined crosswise by two pairs of gates. A wave with a red sun beside its skull opens them, and the dead step out near the end of the other road. The Black obelisk can shut them. Storms of bone dust blind your towers. A dead marksman on the great mesa takes a shot now and then, mostly at the horde.']],
  frost:[['Two passes','Two passes that never meet, each with its own gate, and a goat track over the frozen lake for the light and fast. Ring the bell to bury the high pass until the next wave. The wind rings it too, and the snow buries your towers there as well.'],
    ['Two passes','Two passes that never meet, each with its own gate, and a line of frozen bodies over the lake for the quick ones. Ring the black bell to bury the high pass until the next wave. The wind rings it too, and the red snow buries your towers there as well.']],
  ash:[['The ring of fire','One road round the whole crater. The Heart of the Mountain on its island reaches the whole ring: tell it where to throw. Things climb out of the lava by the pocket, and the crater spits fire at towers near its rim.'],
    ['The ring of blood','One road round the whole crater. The Black Heart on its island reaches the whole ring: tell it where to throw. Things crawl out of the blood by the pocket, and the crater spits fire at towers near its rim.']]};
for(const k in FEAT){MAPS[k].feature=FEAT[k][0];MAPS[k].dfeature=FEAT[k][1]}
/* the roads' one-line blurbs, living and dead */
const BLURB={vale:['A quiet toll road, and then the Old Wood. What goes under the trees, you will not see again until it comes out.','The toll road, and then the Hanging Wood. What goes under the trees comes out again. They remember the way.'],
  fen:['One road in, two ways round the black pool. The horde reads your towers and takes the weaker way.','One road in, two ways round the black pool. The dead read your towers and take the weaker way.'],
  dunes:['Two caravan roads, and the old sun gates between them. Whatever steps in comes out on the other side.','Two roads of bone dust, and gates of black bone between them. The oasis is red now.'],
  frost:['Two passes that never meet, and a goat track over the lake. One purse of gold for both.','Two passes that never meet, and a line of frozen bodies over the lake. Nothing up here stays buried.'],
  ash:['One road all the way round the crater, and the Heart of the Mountain in the middle of it.','One road all the way round the crater. The door is at the top of the mountain, and he is standing in it. Shut it.']};
for(const k in BLURB){MAPS[k].blurb=BLURB[k][0];MAPS[k].dblurb=BLURB[k][1]}
/* how many ways in a road has, for the stage sheet: the goat track and the lava's mouth are not roads in */
const roadsIn=L=>{if(L.ways)return L.ways;const s=[];(L.paths||[]).forEach((p,i)=>{if(L.thin&&L.thin.includes(i))return;if(L.lava&&L.lava.path===i)return;if(!s.some(q=>Math.hypot(q[0]-p[0][0],q[1]-p[0][1])<40))s.push(p[0])});return(s.length>1?'two roads in':'one road in')+(L.thin&&L.thin.length?' and a goat track':'')};
for(const k in MAPS){const L=LV(k),m=MAPS[k];delete L.P;delete L.ext;delete L.mdec;delete L.posts;L._ox=null;Object.assign(L,m)}

/* ----- remap the stage waves onto these roads -----
   Frostfang: roads 0 and 1 swap (0 = high pass, 1 = valley road, where the burrow is); the goat track (2) gets light, fast companies only.
   Ashen Caldera has one road: second-entrance companies come round the ring, burrow ones climb out of the lava (path 1),
   and the last wave's second Warlord climbs out of the far burrow (L.burrows) */
(()=>{const swap01=ws=>{for(const w of ws||[])for(const g of w){if(g[5]!=null){g[4]=1;continue}if(g[4]===0)g[4]=1;else if(g[4]===1)g[4]=0}};
  const F=LV('frost');swap01(F.waves);swap01(F.dwaves);
  const goat={2:[['gnaw',8,.55,4,2]],4:[['warg',3,1.6,3,2]],5:[['skirm',6,1,2,2]],7:[['warg',4,1.3,2,2],['gnaw',12,.4,6,2]],9:[['warg',6,1,4,2],['skirm',8,.8,8,2]]};
  for(const i in goat){const w=F.waves[+i];if(w)w.push(...goat[i].map(g=>g.slice()))}
  const dgoat={2:[['gnaw',10,.5,4,2]],5:[['gnaw',12,.45,3,2]],8:[['gnaw',16,.4,2,2]]};
  for(const i in dgoat){const w=F.dwaves&&F.dwaves[+i];if(w)w.push(...dgoat[i].map(g=>g.slice()))}
  const A=LV('ash'),one=ws=>{for(const w of ws||[]){let bosses=0;for(const g of w){if(g[0]==='boss'||g[0]==='gorrath'||(EDEF(g[0])||{}).boss){bosses++;if(bosses===2&&g[0]!=='gorrath'){g[4]=0;g[5]=0;continue}}
      if(g[5]!=null){g[4]=1;g.length=5;continue}if(g[4]===1||g[4]<0)g[4]=0}}};
  one(A.waves);one(A.dwaves);
  /* the Blackmire: every company on foot chooses its own way at the waystone (road -1, chosen by the kit) */
  const B=LV('fen');for(const ws of[B.waves,B.dwaves])for(const w of ws||[])for(const g of w)if(g[5]==null)g[4]=-1})();
