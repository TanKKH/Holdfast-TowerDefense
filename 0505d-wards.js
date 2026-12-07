/* ================= one weakness for every enemy: plate or charms =================
   hurt() (04-game.js) has two kinds of damage: 'phys' (arrows, the Ironhold, kegs, cracks, soldiers, Aveline, Hob, Corin, Tamsin) is cut by armor,
   'magic' (Moonwell bolts, the Witch's hut's hexes, Maeve's fire, Osric's souls) by magic resistance; burning, spells and the road towers are 'true'.
   Every kind on the five living roads has one defense or none, so every tower has a use:
     plate (armor .6 to .8, weak to magic)          Shieldbearer (.8); Khepri (.7); Burrower, Ash wyvern, Hrimgar, Gorrath (.6); the Armored version of anything (.8)
     charms (magic resistance .6 to .8, weak to arrows, kegs and blades)   Bone shaman, Runeguard (.8); Old Croak, Torchbearer, Cave troll (.6); the
                                                    Warded version of anything (.8)
     light armor (.3, no mark)                      Brute, Grutt, Rockslinger
     nothing                                        Gnawling, Skirmisher, Gloomwing, Sapper, Warg rider, Magma spawn (the crowds and the fast ones)
   At .8 a Roost's arrow does a fifth to a Shieldbearer, a Moonwell bolt a fifth to a Bone shaman. A version replaces the kind's defense: Armored is
   plate and no charms, Warded is charms and no plate. The Spiked Ironhold's spikes are 'phys' (04-game.js): spikes are blades.
   Plate shows as a steel shield over the head, charms as a violet rune (the versions wear their own mark; a Veteran Shieldbearer wears the chevron
   and the shield side by side). A blow the defense turns throws a grey spark (plate) or a violet one (charms).
   Tower and hero cards say which damage they do, enemy cards what they are weak to (05-ui.js calls dmgChip / weakChip).
   The side stories' own enemies and the dead world are not changed here. */
const WARDS={gnaw:[0,0],skirm:[0,0],bat:[0,0],sapper:[0,0],warg:[0,0],magma:[0,0],
  brute:[.3,0],tusk:[.3,0],siege:[.3,0],
  shield:[.8,0],mole:[.6,0],scarab:[.7,0],drake:[.6,0],giant:[.6,0],boss:[.6,0],
  shaman:[0,.8],croak:[0,.6],torch:[0,.6],troll:[0,.6],rune:[0,.8]};
for(const k in WARDS){const D=ENEMIES[k];if(!D)continue;D.armor=WARDS[k][0];D.mres=WARDS[k][1]}
const WARD_MARK=.5;   /* the defense at which the mark shows */

/* ---------- the versions: Armored is plate, Warded is charms ---------- */
VARIANT.a.hp=1.1;
VARIANT.w={name:'Warded',hp:1.1,dmg:1,spd:1,armor:0,sc:1.03,gold:1.4,col:[190,150,255],dcol:[215,120,170]};
VTOLD.a=['Armored','A steel ring and a shield overhead: heavy plate. Arrows, kegs and blades do little; Moonwell bolts, hexes and fire go straight through.'];
VTOLD.w=['Warded','A violet ring and a rune overhead: charms that turn magic aside. Moonwell bolts and hexes do little; arrows, kegs and blades go straight through.'];
{const v0=vdef;vdef=function(type,k){const g=v0(type,k);if(g.wd!==k){const D=EDEF(type);g.wd=k;
    if(k==='a'){g.armor=.8;g.mres=0}else if(k==='w'){g.mres=.8;g.armor=0}}return g}}

/* ---------- the marks ---------- */
const markY=e=>{const D=e.def;return(D.fly?e.y-46:e.y)-D.h*(D.sc||1)-(e.hp<e.maxHp?17:9)};
function wdShield(c,x,y,col){c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-4.5,y-3);c.lineTo(x+4.5,y-3);c.lineTo(x+4,y+1.5);c.quadraticCurveTo(x+2,y+5,x,y+6);c.quadraticCurveTo(x-2,y+5,x-4,y+1.5);c.closePath();
  c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=4;c.stroke();c.fillStyle=col;c.fill()}
function wdRune(c,x,y,col){c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x,y-4.5);c.lineTo(x+4.2,y+.8);c.lineTo(x,y+6);c.lineTo(x-4.2,y+.8);c.closePath();
  c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=4;c.stroke();c.fillStyle=col;c.fill();c.beginPath();c.moveTo(x,y-1.6);c.lineTo(x,y+3.2);c.strokeStyle='rgba(20,16,30,.85)';c.lineWidth=1.4;c.stroke()}
{const m0=variantMark;variantMark=function(c,e){if(e.ver!=='w')return m0(c,e);const V=VARIANT.w;wdRune(c,e.x,markY(e),`rgb(${G.dead?V.dcol:V.col})`)}}
function wdMark(c,e){const D=e.def,a=D.armor||0,m=D.mres||0;if(e.ver==='a'||e.ver==='w')return;const plate=a>=WARD_MARK,charm=!plate&&m>=WARD_MARK;if(!plate&&!charm)return;
  const x=e.x+(e.ver||e.elite?11:0),y=e.elite?(D.fly?e.y-46:e.y)-D.h*LATE.esc-(e.hp<e.maxHp?17:9):markY(e);
  if(plate)wdShield(c,x,y,G.dead?'rgb(160,150,140)':'rgb(150,175,200)');else wdRune(c,x,y,G.dead?'rgb(215,120,170)':'rgb(190,150,255)')}
{const r0=renderEnemy;renderEnemy=function(c,e){r0(c,e);if(!e.dead&&!e.under&&edgeA(e)>.5)wdMark(c,e)}}

/* ---------- a blow the defense turns throws a spark: grey off plate, violet off charms (looks only: vrand) ---------- */
{const h0=hurt;hurt=function(e,amt,kind,q){if(!q&&e&&!e.dead&&!e.under&&!e.pre&&!e.thru&&(kind==='phys'?(e.def.armor||0)>=WARD_MARK&&!(e.shredT>0):kind==='magic'&&(e.def.mres||0)>=WARD_MARK)&&vrand()<.5){const m=kind==='magic';
    part(e.x+vrand(-6,6),aimY(e)+vrand(-6,6),vrand(-40,40),vrand(-60,-20),.25,m?3:2.6,m?'#c9a2ff':'#d5dde8','star')}
  return h0.apply(this,arguments)}}

/* ---------- the waves: more plate, and charms where the road had none (a company is [kind, count, gap, delay, road, burrow, version]) ---------- */
{const setV=(road,w,c,kind,v)=>{const g=ARMY_WAVES[road]&&ARMY_WAVES[road][w]&&ARMY_WAVES[road][w][c];if(g&&g[0]===kind)g[6]=v};
  /* Greenwood Vale: one Armored and one Warded company late, to meet both before the Fork */
  setV('vale',5,0,'brute','a');setV('vale',7,4,'skirm','w');
  /* Blackmire Fork: Shieldbearers and Burrowers in plate, the shamans' charms on two packs of Gnawlings */
  setV('fen',5,2,'gnaw','w');setV('fen',6,1,'gnaw','w');
  /* Cinder Dunes: the Skirmishers come Armored from the fifth wave (the Torchbearers wear charms) */
  setV('dunes',4,0,'skirm','a');
  /* Frostfang Pass: Armored Warg riders on the high pass */
  setV('frost',6,1,'warg','a');
  /* Ashen Caldera: the Warlord's host is plate: Brutes Armored from the fifth wave; the last wave's Runeguards are Veteran, not Armored, so they keep their charms */
  setV('ash',4,0,'brute','a');setV('ash',5,2,'brute','a');setV('ash',7,2,'brute','a');setV('ash',11,1,'brute','a');setV('ash',11,2,'rune','v');
  /* the Fork is the road of plate: its army's health eased to x1, so a first meeting with plate does not bury the player */
  ARMY.fen.hp=1;armyApply()}

/* ---------- the Moonwell is the answer to plate, so its bolts must hurt: slow and heavy, about 65 damage a second on one held enemy
   (a Hawkeye Spire does 101 to soft targets and 20 to plate); the Moonlance's bolt 80 ---------- */
TOWERS.well.dmg=[22,36,130];TOWERS.well.alt.dmg=80;

/* ---------- the answer (0505b-answer.js) builds magic first where the army is mostly plate, and fewer kegs there (kegs are physical) ---------- */
/* the Fork: no Tithe barn (its purse comes too late on a road that is mostly plate: 19 lives without it, 13 with) */
ANSWER_FIX.fen=Object.assign(ANSWER_FIX.fen||{},{recipe:['M','S','M'],ring2:['M','S'],rot:['M','S','M','B'],barn:false});
ANSWER_FIX.frost=Object.assign(ANSWER_FIX.frost||{},{recipe:['M','S','S','B'],rot:['S','M','S','M']});
ANSWER_FIX.ash=Object.assign(ANSWER_FIX.ash||{},{recipe:['M','S','M','B'],ring2:['M','S'],rot:['M','S','B','M']});

/* ---------- the cards: which damage a tower or hero does, what an enemy is weak to ---------- */
const DMG_KIND={bastion:'p',muster:'p',roost:'p',gallery:'p',kiln:'p',flail:'p',well:'m',loom:'m',warden:'p',mason:'p',hunter:'p',rider:'p',witch:'m',keeper:'m'};
function dmgChip(type){const k=DMG_KIND[type];return k==='p'?'<li><b>physical</b> damage: armor resists it</li>':k==='m'?'<li><b>magic</b> damage: goes through armor</li>':''}
function weakChip(D,li){const a=D.armor||0,m=D.mres||0,s=a>=.4&&m<.3?'weak to <b>magic</b>':m>=.4&&a<.3?'weak to <b>arrows, kegs and blades</b>':'';return s&&li?'<li>'+s+'</li>':s}

/* ---------- what the cards and the Almanac say ---------- */
ENEMIES.mole.trait+=' Its plated back turns arrows and kegs.';
ENEMIES.croak.trait+=' Charms hang all over him: magic does less than half.';
ENEMIES.torch.trait+=' Its soot-black robes turn magic.';
ENEMIES.troll.trait+=' Spells sink into its stony hide.';
ENEMIES.drake.trait+=' Its scales turn arrows.';
ENEMIES.giant.trait+=' His coat of ice turns arrows and kegs.';
ENEMIES.boss.trait+=' His plate turns arrows and kegs.';
/* HORDE_BEAT is copied over BEAT by 05-ui.js, the last part; a kind only BEAT has waits until the script has run */
{const add=(k,s)=>{if(HORDE_BEAT[k])HORDE_BEAT[k]+=' '+s;else queueMicrotask(()=>{if(BEAT[k])BEAT[k]+=' '+s})};
  add('mole','Moonwell bolts and hexes go through its plates.');add('croak','Arrows and blades do the work; his charms turn magic.');
  add('torch','Arrows, not Moonwell bolts: its robes turn magic.');add('troll','Arrows, kegs and blades: magic does little to it.');
  add('drake','Moonwell bolts, hexes and fire go through its scales; arrows do less than half.');add('giant','Moonwell bolts, hexes and the witch go through the ice.');
  add('boss','Moonwell bolts, hexes and the witch go through his plate.');
  queueMicrotask(()=>{BEAT.shield='Moonwell bolts ignore the armor entirely. Arrows and kegs lose four fifths of their damage.'})}

Lang.add(String.raw`
Warded
护符

Warded {}
护符{}

A violet ring and a rune overhead: charms that turn magic aside. Moonwell bolts and hexes do little; arrows, kegs and blades go straight through.
脚下紫色光环、头顶一个符文：护符会把魔法挡开。月井的闪电和咒术伤害很小；箭、炸药桶和刀剑可以直接打穿。

A steel ring and a shield overhead: heavy plate. Arrows, kegs and blades do little; Moonwell bolts, hexes and fire go straight through.
脚下钢色光环、头顶一面盾牌：厚重的板甲。箭、炸药桶和刀剑伤害很小；月井的闪电、咒术和火焰可以直接穿透。

<li><b>physical</b> damage: armor resists it</li>
<li><b>物理</b>伤害：会被护甲抵挡</li>

<li><b>magic</b> damage: goes through armor</li>
<li><b>魔法</b>伤害：穿透护甲</li>

<li>weak to <b>magic</b></li>
<li>怕<b>魔法</b></li>

<li>weak to <b>arrows, kegs and blades</b></li>
<li>怕<b>箭、炸药桶和刀剑</b></li>

weak to <b>magic</b>
怕<b>魔法</b>

weak to <b>arrows, kegs and blades</b>
怕<b>箭、炸药桶和刀剑</b>

Its plated back turns arrows and kegs.
它背上的甲片能挡开箭和炸药桶。

Charms hang all over him: magic does less than half.
它全身挂满护符：魔法连一半伤害都打不出。

Its soot-black robes turn magic.
它那身被烟熏黑的长袍能挡开魔法。

Spells sink into its stony hide.
法术打在它石头一样的皮上就没了。

Its scales turn arrows.
它的鳞片能挡开箭。

His coat of ice turns arrows and kegs.
他身上那层冰能挡开箭和炸药桶。

His plate turns arrows and kegs.
他的板甲能挡开箭和炸药桶。

Moonwell bolts and hexes go through its plates.
月井的闪电和咒术能穿透它的甲片。

Arrows and blades do the work; his charms turn magic.
靠箭和刀剑来打；他的护符会挡开魔法。

Arrows, not Moonwell bolts: its robes turn magic.
用箭，别用月井的闪电：它的长袍会挡开魔法。

Arrows, kegs and blades: magic does little to it.
用箭、炸药桶和刀剑：魔法对它没什么用。

Moonwell bolts, hexes and fire go through its scales; arrows do less than half.
月井的闪电、咒术和火焰能穿透它的鳞片；箭连一半伤害都打不出。

Moonwell bolts, hexes and the witch go through the ice.
月井的闪电、咒术和女巫的火能穿透那层冰。

Moonwell bolts, hexes and the witch go through his plate.
月井的闪电、咒术和女巫的火能穿透他的板甲。

Moonwell bolts ignore the armor entirely. Arrows and kegs lose four fifths of their damage.
月井的闪电完全无视护甲。箭和炸药桶会损失五分之四的伤害。
`);
