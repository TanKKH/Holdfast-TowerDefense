/* ================= the dead world: one weakness for every kind, and every dead road its own army =================
   - Every dead kind has one defense or none, as its living kind (0505d-wards.js): plate, weak to magic: Coffin-bearer .8, Khepri the Hollow Shell .7,
     Grave-worm, Bone drake, Hrimgar the Frozen Dead, the Hollow Warlord .6; charms, weak to arrows, skulls and blades: Gravecaller, Ward-wight .8, Grave
     troll, Old Croak Drowned, Pyre-bearer .6, Gorrath .5; light armor .3: Bloat, Skull-sling, Grutt the Hollow Tusk; nothing: Shambler, Spitter, Carrion
     wing, Screamer, Bone-hound rider.
   - Every dead road fights its living road's army (0490t-armies.js, the versions too), dead, and every wave brings a company of Shamblers as well (the dead
     rise: 4 + the wave's number of them). The dead Caldera keeps both its bosses: the Hollow Warlord in the ninth wave and Gorrath, not the Warlord, at the end.
   - DEAD_ARMY[road].hp is the dead road's strength on top of the living road's (tuned with the answer bot). */
const DW_WARDS={gnaw:[0,0],skirm:[0,0],bat:[0,0],sapper:[0,0],warg:[0,0],magma:[0,0],brute:[.3,0],siege:[.3,0],tusk:[.3,0],
  shield:[.8,0],scarab:[.7,0],mole:[.6,0],drake:[.6,0],giant:[.6,0],boss:[.6,0],
  shaman:[0,.8],rune:[0,.8],troll:[0,.6],croak:[0,.6],torch:[0,.6],gorrath:[0,.5]};
for(const k in DW_WARDS){const D=ZENEMIES[k];if(!D)continue;D.armor=DW_WARDS[k][0];D.mres=DW_WARDS[k][1]}
const DEAD_ARMY={vale:{hp:.82},fen:{hp:.85},dunes:{hp:.75},frost:{hp:.9},ash:{hp:.68}};
function deadArmyApply(){for(const id in ARMY_WAVES){const L=LV(id),src=ARMY_WAVES[id],w=src.map(g=>g.map(c=>c.slice()));
    w.forEach((g,i)=>{if(g.some(c=>ENEMIES[c[0]]&&ENEMIES[c[0]].boss))return;g.push(['gnaw',4+i,.9,6,g[0][4],null,null])});
    if(id==='ash'){const last=w[w.length-1];for(const c of last)if(c[0]==='boss')c[0]='gorrath';if(w[8])w[8].push(['boss',1,0,12,0,null,null])}
    L.dwaves=w}}
deadArmyApply();
{const a0=armyApply;armyApply=function(){const r=a0.apply(this,arguments);deadArmyApply();return r}}
/* the dead road's strength, and its boss as small as the living road's (ARMY[road].boss, which 0490t applies only in the living world) */
{const m0=mkEnemy;mkEnemy=function(type,path,d,off,hpf){const A=G.dead&&G.L&&!isSide(G.li)&&DEAD_ARMY[G.L.id];if(A){const B=ARMY[G.L.id],D=EDEF(type);hpf=(hpf||1)*A.hp*(D&&D.boss&&B&&B.boss?B.boss:1)}return m0(type,path,d,off,hpf)}}

/* what the dead cards and the Almanac say */
{const tr=(k,s)=>{if(ZENEMIES[k])ZENEMIES[k].trait+=' '+s},bt=(k,s)=>{if(typeof DBEAT!=='undefined'&&DBEAT[k])DBEAT[k]+=' '+s};
  tr('mole','Its back is plated with coffin lids.');bt('mole','Bloodwell bolts and hexes go through the lids.');
  tr('troll','Spells sink into the stitched flesh.');bt('troll','Arrows, skulls and blades: magic does little to it.');
  tr('drake','Its bone plates turn arrows.');bt('drake','Bloodwell bolts, hexes and fire go through its plates; arrows do less than half.');
  tr('torch','Its funeral shroud turns magic.');bt('torch','Arrows, not Bloodwell bolts: its shroud turns magic.');
  tr('croak','Charms hang all over him: magic does less than half.');bt('croak','Arrows and blades do the work; his charms turn magic.');
  tr('giant','His coat of ice turns arrows and skulls.');bt('giant','Bloodwell bolts, hexes and the hag go through the ice.');
  tr('boss','Its plate turns arrows and skulls.');bt('boss','Bloodwell bolts, hexes and the hag go through its plate.');
  tr('gorrath','What wears him turns magic aside.');bt('gorrath','Arrows, skulls and blades: magic does half.')}

Lang.add(String.raw`
Its back is plated with coffin lids.
它的背上钉满了棺材板。

Bloodwell bolts and hexes go through the lids.
血井的闪电和咒术能穿透棺材板。

Spells sink into the stitched flesh.
法术打进那堆缝起来的肉里就没了。

Its bone plates turn arrows.
它的骨甲能挡开箭。

Bloodwell bolts, hexes and fire go through its plates; arrows do less than half.
血井的闪电、咒术和火焰能穿透它的骨甲；箭连一半伤害都打不出。

Its funeral shroud turns magic.
它的裹尸布能挡开魔法。

Arrows, not Bloodwell bolts: its shroud turns magic.
用箭，别用血井的闪电：它的裹尸布会挡开魔法。

His coat of ice turns arrows and skulls.
他身上那层冰能挡开箭和头骨。

Bloodwell bolts, hexes and the hag go through the ice.
血井的闪电、咒术和老巫婆的火能穿透那层冰。

Its plate turns arrows and skulls.
它的板甲能挡开箭和头骨。

Bloodwell bolts, hexes and the hag go through its plate.
血井的闪电、咒术和老巫婆的火能穿透它的板甲。

What wears him turns magic aside.
附在他身上的东西会把魔法挡开。

Arrows, skulls and blades: magic does half.
用箭、头骨和刀剑：魔法只能打出一半伤害。

Arrows, skulls and blades: magic does little to it.
用箭、头骨和刀剑：魔法对它没什么用。
`);
