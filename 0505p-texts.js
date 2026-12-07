/* ================= tower texts of one length, and a selected tower says what it does =================
   Every kit tower and twin: its description, level-2 line and both final forms run to one or two sentences (about 90 to 160 letters); the stat list,
   the Send and Rally buttons and the Almanac carry the detail. towerNow(t) (openTower in 05-ui.js) says what a selected tower does at its level.
   The Chinese is at the end. The dead world's kit keeps its own ddesc (046-dead.js). */
Object.assign(TOWERS.roost,{desc:'Quick arrows that reach far, at enemies on foot and in the air. Keep it behind an Ironhold: its walls are thin.'});
Object.assign(TOWERS.well,{desc:'Bolts that ignore armor, leap between enemies and slow them. It mends every tower and your hero in reach, and enemies walk past it.'});
Object.assign(TOWERS.farm,{desc:'Pays a purse each time a wave begins. It cannot fight or hold anyone, so build it at the back where nothing reaches it.'});
Object.assign(TOWERS.gate,{desc:'A toll bar across the road, only on a toll site. Everyone on foot stops and pays, the big ones more. Nothing breaks it: a hit only makes the keeper duck.'});
Object.assign(TOWERS.muster,{desc:"Three levies march to the yard's flag on the road and each holds one enemy. A fallen man is replaced free in 8 seconds. Tap Rally to move the flag."});
Object.assign(TOWERS.gallery,{desc:'A cart of rocket arrows. Each salvo arcs high and falls around the lead enemy a moment later. It outranges any Roost, but cannot aim at flyers.'});
Object.assign(TOWERS.flail,{desc:'When enemies come in reach, its auger bites: a crack runs to the road and splits both ways, and rock bursts up under everything on it. It cannot touch flyers.'});
Object.assign(TOWERS.loom,{desc:'Her hex locks on the toughest enemy in reach and grows stronger each moment it stays there, so big enemies melt. It ignores armor and reaches flyers.'});
Object.assign(TOWERS.drum,{desc:'It never shoots. Every tower in earshot, and your hero, reloads faster, sees farther and sometimes lands a double-damage critical. Build it among your towers.'});
TOWERS.roost.up[1]='Looses two arrows at a time, and reaches a little farther.';
TOWERS.kiln.up[1]='Bigger kegs: a wider blast that hits harder.';
TOWERS.farm.up[1]='A bigger hall, and a bigger purse each wave.';
TOWERS.bastion.up[2]='A taller keep that hits harder. Every 7 seconds a shockwave stuns everything at its gate.';
TOWERS.roost.up[2]='Reach 320, and arrows that find the gaps in plate. Every 1.4 seconds his hawk harries a foe, flyers first: it hits 40% softer and takes double arrows.';
TOWERS.roost.alt.up='Four arrows a volley, each at a different enemy, and a long reach: made for crowds and flocks of flyers.';
TOWERS.kiln.up[2]='Bigger kegs, and every blast leaves the ground burning for a while, hurting everything that walks through it.';
TOWERS.kiln.alt.up='Every 3 seconds a net drags the flyers in reach down to the road for 3 seconds, or pins the thickest crowd on foot for 1.5. Its kegs land on what it holds.';
TOWERS.well.up[2]='Slower, heavier bolts, and every 9 seconds it freezes everything in range. It still mends every tower in reach.';
TOWERS.well.alt.up='Slower, heavier bolts. Every 5 seconds a lance of moonlight strikes the toughest enemy in reach for 240, through armor and half its charms.';
TOWERS.gate.alt.up='Posts a price on every head: kills within 175 of the gate pay 60% more gold. Everyone still pays double at the bar.';
TOWERS.muster.alt.up='Two rangers with great longbows each hold one enemy at the flag and shoot anything within 180, flyers too. Every 6 seconds both loose arrows that strike twice as hard.';
TOWERS.gallery.alt.up='One great bolt every 2.6 seconds at the toughest enemy in reach. It flies on through its whole line: 150 to each, flyers too, through half their armor.';
TOWERS.flail.alt.up='Every 3.6 seconds a stone block drops: 240 to everything on the ground within 100, stunned for 1.2 seconds. No crack, so build it where they come close.';
TOWERS.loom.alt.up='Send her anywhere in reach to throw hex bottles at whatever comes within 180. Each burst hexes and slows all within 40; a full hex turns a walker into a toad.';

/* what a selected tower does at its level: the description, the level-2 line under it, or the final form */
function towerNow(t){const D=t.def,l=t.lvl-1;if(l>=2&&D.up)return`<p>${DWT(t.br==='b'&&D.alt?D.alt.up:D.up[l])}</p>`;
  const d=TDESC(D)||DWT(D.role+'.');return`<p>${d}</p>`+(l===1&&D.up&&D.up[1]?`<p>${DWT(D.up[1])}</p>`:'')}

Lang.add(String.raw`
Quick arrows that reach far, at enemies on foot and in the air. Keep it behind an Ironhold: its walls are thin.
箭矢又快又远，地上的和天上的敌人都能射。把它放在铁堡后面：它的墙很薄。

Bolts that ignore armor, leap between enemies and slow them. It mends every tower and your hero in reach, and enemies walk past it.
闪电无视护甲，在敌人之间跳跃并使其减速。它修复射程内的每座塔和你的英雄，敌人会径直走过它。

Pays a purse each time a wave begins. It cannot fight or hold anyone, so build it at the back where nothing reaches it.
每波开始时发一袋金币。它不能战斗，也拦不住任何人，所以建在后方谁也够不着的地方。

A toll bar across the road, only on a toll site. Everyone on foot stops and pays, the big ones more. Nothing breaks it: a hit only makes the keeper duck.
横在大道上的收费栏杆，只能建在设卡点上。所有步行的敌人都要停下交钱，个头越大交得越多。什么都弄不坏它：挨打只会让守卡人躲一下。

Three levies march to the yard's flag on the road and each holds one enemy. A fallen man is replaced free in 8 seconds. Tap Rally to move the flag.
三个民兵走到兵营插在路上的旗子处，每人拦住一个敌人。倒下一个，8 秒后免费补上。点“集结”可以移旗。

A cart of rocket arrows. Each salvo arcs high and falls around the lead enemy a moment later. It outranges any Roost, but cannot aim at flyers.
一辆装满火箭的车。每轮齐射高高划过，片刻后落在领头敌人周围。它比任何哨塔都打得远，但瞄不了飞行单位。

When enemies come in reach, its auger bites: a crack runs to the road and splits both ways, and rock bursts up under everything on it. It cannot touch flyers.
有敌人进入范围，螺旋钻就咬进地里：一道裂缝冲到路上再向两头裂开，裂缝上的每个敌人脚下都会迸出岩石。打不到飞行单位。

Her hex locks on the toughest enemy in reach and grows stronger each moment it stays there, so big enemies melt. It ignores armor and reaches flyers.
她的咒术锁住范围内最硬的敌人，锁得越久越强，大块头会被慢慢熔掉。咒术无视护甲，也够得着飞行单位。

It never shoots. Every tower in earshot, and your hero, reloads faster, sees farther and sometimes lands a double-damage critical. Build it among your towers.
它从不开火。听得见鼓声的每座塔和你的英雄装填更快、看得更远，还不时打出双倍伤害的暴击。把它建在塔群中间。

Looses two arrows at a time, and reaches a little farther.
一次射出两支箭，射程也远一些。

Bigger kegs: a wider blast that hits harder.
更大的炸药桶：爆炸范围更大，伤害更高。

A bigger hall, and a bigger purse each wave.
更大的厅堂，每波的钱袋也更鼓。

A taller keep that hits harder. Every 7 seconds a shockwave stuns everything at its gate.
更高的堡垒，打得更狠。每 7 秒放出一道冲击波，震晕门前的一切。

Reach 320, and arrows that find the gaps in plate. Every 1.4 seconds his hawk harries a foe, flyers first: it hits 40% softer and takes double arrows.
射程 320，箭能找到护甲的缝隙。猎鹰每 1.4 秒骚扰一个敌人，优先飞行单位：它的攻击减弱 40%，中箭伤害翻倍。

Four arrows a volley, each at a different enemy, and a long reach: made for crowds and flocks of flyers.
每轮四支箭，各射一个不同的敌人，射程也远：专治成群的敌人和飞行单位。

Bigger kegs, and every blast leaves the ground burning for a while, hurting everything that walks through it.
炸药桶更大，每次爆炸都会让地面燃烧一阵，烧伤所有走过的敌人。

Every 3 seconds a net drags the flyers in reach down to the road for 3 seconds, or pins the thickest crowd on foot for 1.5. Its kegs land on what it holds.
每 3 秒抛出一张网，把射程内的飞行敌人拽到路上 3 秒；没有飞行敌人时，就把地面上最密的一群按住 1.5 秒。炸药桶砸向网住的敌人。

Slower, heavier bolts, and every 9 seconds it freezes everything in range. It still mends every tower in reach.
闪电更慢、更重，并且每 9 秒冻结射程内的一切。它照样修复射程内的每座塔。

Slower, heavier bolts. Every 5 seconds a lance of moonlight strikes the toughest enemy in reach for 240, through armor and half its charms.
闪电更慢、更重。每 5 秒一支月光之矛落在射程内最硬的敌人身上，造成 240 伤害，无视护甲并穿透一半护符。

Posts a price on every head: kills within 175 of the gate pay 60% more gold. Everyone still pays double at the bar.
给每颗人头标价：关卡 175 范围内的击杀多得 60% 金币。所有人过栏杆照样付双倍。

Two rangers with great longbows each hold one enemy at the flag and shoot anything within 180, flyers too. Every 6 seconds both loose arrows that strike twice as hard.
两名手持长弓的游侠在旗子处各拦一个敌人，并射击 180 内的任何敌人，包括飞行单位。每 6 秒两人齐射一轮，箭的威力翻倍。

One great bolt every 2.6 seconds at the toughest enemy in reach. It flies on through its whole line: 150 to each, flyers too, through half their armor.
每 2.6 秒朝射程内最硬的敌人射出一支巨弩箭，一路穿透整条线：每个敌人受 150 伤害，飞行单位也不例外，并无视一半护甲。

Every 3.6 seconds a stone block drops: 240 to everything on the ground within 100, stunned for 1.2 seconds. No crack, so build it where they come close.
每 3.6 秒砸下一块巨石：对 100 范围内地面上的一切造成 240 伤害，眩晕 1.2 秒。它没有裂缝，所以要建在敌人会靠近的地方。

Send her anywhere in reach to throw hex bottles at whatever comes within 180. Each burst hexes and slows all within 40; a full hex turns a walker into a toad.
把她派到射程内任意一处，朝 180 内出现的敌人扔咒术瓶。每个瓶子炸开会给 40 内的一切加咒并减速；咒术满级时把地面敌人变成蟾蜍。
`);
