/* ================= Chinese: abilities past level 3 (0505k-abil.js) =================
   Same table as 0491-0494: the English exactly as the game writes it, then the Chinese, a blank line between. Numbers are matched by value. */
Lang.add(String.raw`
;; ---------- the names ----------
Lightning rod
避雷针

Storm bell
风暴钟

Banner of defiance
挑衅战旗

Barbed walls
倒刺墙

Holy strike
圣击

Fourth knight
第四名骑士

Poison arrows
毒箭

Hunter's mark
猎人印记

Deadeye
神射

Two hawks
双鹰

Arrow rain
箭雨

Covering fire
掩护射击

Dragon rocket
巨龙火箭

Seeker
追踪飞弹

Skewer
串刺

Powder bolt
火药巨箭

Cluster kegs
集束炸药

Wall of fire
火墙

Web field
蛛网阵

Barbed web
倒刺网

River of lava
熔岩河

Aftershock
余震

Rockslide
落石

Overload
超载

Blizzard
暴风雪

Frost store
寒冰储备

Full moon
满月

Moonburst
月爆

Thunderhead
雷云

Chain lightning
连锁闪电

Toad rain
蛤蟆雨

The great cat
巨猫

Moneylender
放贷人

Market stall
集市摊位

Golden streak
黄金连胜

Insurance
保险

Signal fire
烽火

Flare
信号弹

Killing rhythm
杀戮节奏

Dread drums
恐惧之鼓

Iron bar
铁栏杆

Sky toll
天空税

Wanted!
通缉！

Price on a crown
首领悬赏

;; ---------- what they do ----------
Every 13/12/11 s a bolt leaps from the spire through 3/4/5 enemies nearby, 70/100/130 magic each. Plate does not help against it.
每13/12/11秒，一道闪电从尖顶跳过附近的3/4/5个敌人，每个70/100/130魔法伤害。板甲挡不住它。

When the shockwave goes off, every tower within 160 reloads 30% faster for 2/3/4 s.
冲击波响起时，160以内所有塔装填快30%，持续2/3/4秒。

Every 14/12/10 s it raises its banner: enemies on foot within 150 leave your hero, your men and your other towers and come to the Bulwark while it has room. Skirmishers throw at it for 3 s.
每14/12/10秒升起战旗：150以内的地面敌人放过你的英雄、士兵和其他塔，只要壁垒还有空位就冲向壁垒。投矛手3秒内只朝它扔。

Whoever strikes the walls takes 25/40/55% of the blow back.
谁打城墙，谁就挨回这一击的25/40/55%。

Every fifth blow of a knight is a holy strike: 60/90/120 magic to everything within 40 of him.
骑士每第五击是圣击：对他身边40以内所有敌人造成60/90/120魔法伤害。

Rank I: a fourth knight. Rank II: every knight has 20% more health. Rank III: every knight hits 20% harder.
I级：多一名骑士。II级：所有骑士生命+20%。III级：所有骑士伤害+20%。

Their arrows poison: 8/13/18 a second for 4 s, through any plate or charms.
箭上带毒：每秒8/13/18伤害，持续4秒，无视板甲和护符。

Each volley marks its targets: they take 15/25/35% more from everything for 5 s.
每次齐射会标记目标：它们5秒内受到的所有伤害+15/25/35%。

Every 15/13/11 s he takes aim at the toughest enemy in reach (a red sight glints on it first) and fires one shot of 200/300/400 that goes through plate. Bosses take half.
每15/13/11秒瞄准射程内最强的敌人（目标身上先亮起红色准星），射出一箭造成200/300/400伤害，穿透板甲。首领只受一半。

A second hawk. Each stoop tears 15/25/35 more, and a harried flyer is 20% slower.
多一只鹰。每次俯冲多撕咬15/25/35伤害，被扰乱的飞行敌人慢20%。

Every 12/10/8 s a cloud of 12/16/20 arrows falls on the thickest crowd in reach, 22 each, flyers too.
每12/10/8秒，一片12/16/20支箭落在射程内最密的敌群上，每支22伤害，飞行的也能射中。

Its arrows go first at whatever is attacking a tower, your men or your hero in reach, and hit them 20/35/50% harder.
优先射击正在攻击射程内的塔、士兵或英雄的敌人，对它们伤害+20/35/50%。

Every 15/12/10 s one great rocket: 180/270/360 fire within 80, and the ground burns for 4 s.
每15/12/10秒发射一枚巨型火箭：80以内180/270/360火焰伤害，地面燃烧4秒。

Every 18/15/12 s a seeker flies at the enemy nearest your gate, anywhere on the field, flyers too: 150/220/300, and it burns.
每18/15/12秒一枚追踪飞弹飞向最接近你城门的敌人，全场任何位置都行，飞行的也算：150/220/300伤害，并点燃它。

Every 14/12/10 s a barbed bolt: 100 to everything it passes, pinned where they stand for 1.5/2/2.5 s. A flyer it hits is dragged to the ground.
每14/12/10秒一支倒钩巨箭：经过的敌人都受到100伤害，被钉在原地1.5/2/2.5秒。射中的飞行敌人被拖到地面。

Every 16/13/10 s a huge bolt with a powder head flies at the thickest crowd and bursts: 160/240/320 within 70, and it throws them back.
每16/13/10秒一支装着火药头的巨箭射向最密的敌群并炸开：70以内160/240/320伤害，把它们炸退。

Every 14/12/10 s it lobs a cluster: 3/4/5 more burning kegs scattered over the crowd, 60 each.
每14/12/10秒抛出一组集束弹：3/4/5个燃烧的炸药桶散落在敌群上，每个60伤害。

Every 18/15/12 s it lays a line of fire across the road ahead of the crowd for 4 s: 25/35/45 a second to whatever crosses.
每18/15/12秒在敌群前方横着路面铺一道火墙，持续4秒：穿过的敌人每秒受到25/35/45伤害。

Every 14/12/10 s it throws 3 webs on the road around it. Whatever walks on a web is 40% slower; a web lasts 4/6/8 s.
每14/12/10秒向身边的路上抛出3张蛛网。踩在网上的敌人慢40%；每张网持续4/6/8秒。

Every 15/13/11 s a red-hot barbed web lands on the thickest crowd for 2.5/3/3.5 s: 30/45/60 a second, burning, to everything on it, and slows them.
每15/13/11秒，一张烧红的倒刺网落在最密的敌群上，持续2.5/3/3.5秒：网上的敌人每秒受到30/45/60灼烧伤害，并被减速。

The crack stays open as lava for 2/3/4 s more: anything that walks over it burns.
裂缝变成岩浆河，多保持2/3/4秒：走过的敌人都会着火。

Every crack opens a second time a moment later, at 40/60/80% of the damage.
每道裂缝过一会儿再裂开一次，伤害为40/60/80%。

Every 14/12/10 s it heaves 3/4/5 boulders onto the road beyond its reach, 90 each within 40, with a short stun.
每14/12/10秒向射程外的路面掷出3/4/5块巨石，每块40以内90伤害，并短暂击晕。

Every 24/22/20 s, as soon as something on the ground comes within its reach, the boiler overloads: the block drops at once, and it works 75% faster for 6/8/10 s.
每24/22/20秒，只要有地面敌人进入它的攻击范围，锅炉就超载：巨石立刻落下，并在6/8/10秒内速度提升75%。

Every 16/13/10 s a blizzard sits on the thickest crowd for 4 s: 60 wide, 50% slower and 15/25/35 a second, flyers too.
每16/13/10秒，一场暴风雪落在最密的敌群上，持续4秒：范围60，敌人慢50%，每秒15/25/35伤害，飞行的也算。

While nothing is in reach it keeps its bolts: up to 2/2/3 icicles hang over the star, and they fly with its next bolt, each at another enemy, 70/100/100% as hard.
射程内没有敌人时，它把冰矢存起来：星星上方最多挂2/2/3根冰锥，下一次出手时一起飞出，各打一个不同的敌人，伤害为70/100/100%。

Every 20/16/12 s three lances fall at once, on the three toughest in reach.
每20/16/12秒同时落下三道月光之矛，打射程内最强的三个敌人。

When a lance kills, the light bursts: 100/150/200 magic to everything within 70.
月光之矛击杀时光芒炸开：70以内所有敌人受到100/150/200魔法伤害。

Every 15/12/10 s the storm cloud drifts over the thickest crowd and drops 3/4/5 bolts there, 70 each.
每15/12/10秒，雷云飘到最密的敌群上空，劈下3/4/5道闪电，每道70伤害。

Her hex leaps on to 1/2/3 more enemies within 90: 50% to the first, 25% to the next.
她的咒术会跳到90以内另外1/2/3个敌人身上：第一个50%，之后的25%。

Every 18/15/12 s she tips her cauldron: everything on foot within 70 is a toad for 3/4/5 s (bosses are only slowed). Toads take 25% more.
每18/15/12秒她倒翻坩埚：70以内所有地面敌人变成蛤蟆3/4/5秒（首领只减速）。蛤蟆受到的伤害+25%。

Every 20/18/16 s she calls her cat, grown as big as a pony, onto the road for 8/10/12 s. It pounces from enemy to enemy, 40/60/80 a swipe.
每20/18/16秒她把自己的猫召到路上，猫长得像小马一样大，持续8/10/12秒。它在敌人之间扑来扑去，每一爪40/60/80伤害。

A Borrow button: take 150/250/350 gold at once, once a battle. The next three purses each pay back a third of it, plus 20%.
多一个“借钱”按钮：每场战斗一次，立刻借150/250/350金币。之后三次钱袋各还三分之一，外加20%利息。

Every build, upgrade, ability and repair within 160 gives back 8/12/16% of its price.
160以内的每次建造、升级、技能和修复，都退回价格的8/12/16%。

Each clean wave in a row adds 25/35/50% of the purse on top of it, up to three times the purse.
连续每一波没倒塔，钱袋就额外多出25/35/50%，最多多出三倍钱袋。

When a tower falls, 30/45/60% of what it cost comes back, and the first fall each battle does not break the streak.
塔倒下时退回它花费的30/45/60%，每场战斗第一次倒塔不打断连胜。

Every 20/17/14 s the beacon flares: every tower in its light reloads twice as fast for 3 s.
每20/17/14秒烽火大亮：光照内所有塔3秒内装填快一倍。

Every 12/10/8 s it throws a flare onto the thickest crowd in its light: 50/75/100 fire within 60, and flyers in it are dazzled, 40% slower for 2 s.
每12/10/8秒向光照内最密的敌群打一发信号弹：60以内50/75/100火焰伤害，里面的飞行敌人被晃花眼，慢40%持续2秒。

Criticals in earshot hit 2.5/2.75/3 times as hard (now 2).
鼓声范围内的暴击伤害为2.5/2.75/3倍（现在是2倍）。

Enemies in earshot walk 8/12/16% slower and hit towers, men and heroes 10/15/20% softer.
鼓声范围内的敌人移动慢8/12/16%，攻击塔、士兵和英雄的伤害−10/15/20%。

Each payer waits 0.8/1.1/1.5 s at the bar (now 0.5).
每个付费的敌人在栏杆前停0.8/1.1/1.5秒（现在0.5秒）。

Flyers over the gate pay 50/75/100% of a toll and are 30% slower for 1/1.5/2 s.
飞过关卡的飞行敌人付50/75/100%的过路费，并慢30%持续1/1.5/2秒。

Every 15/12/10 s it posts the toughest enemy in reach: if it dies within 10 s it pays 3/4/5 times.
每15/12/10秒张贴射程内最强敌人的通缉令：10秒内打死它，金币3/4/5倍。

A boss that dies in reach pays 100/200/300 more gold, and bosses in reach are 10/15/20% slower.
在范围内死掉的首领多给100/200/300金币；范围内的首领慢10/15/20%。

;; ---------- the ring and its words ----------
Timed
定时

Attack
攻击

Support
支援

New trick
新玩法

Simply stronger
直接加强

Rank I of III
I级（共III级）

Rank II of III
II级（共III级）

Rank III of III
III级（共III级）

Not bought yet
还没买

Ready.
已就绪。

Charging.
充能中。

Every rank bought.
所有等级都已买下。

Rank III is for the crowned tower: crown it first (the middle tile).
III级只给加冕的塔：先给它加冕（中间的格子）。

Tap again to buy rank I
再点一次，买I级

Tap again to buy rank II
再点一次，买II级

Tap again to buy rank III
再点一次，买III级

MAX
满级

Its abilities can reach rank III.
它的技能可以升到III级。

Borrow
借钱

Owed
欠款

Once a battle, and it is borrowed
每场一次，已经借过了

Take 150 gold now
现在拿150金币

The purses are paying it back: 3 to go.
钱袋正在还钱：还剩3次。

The next three purses each pay back 60 gold.
之后三次钱袋各还60金币。

Tap again to borrow
再点一次借钱

;; ---------- over the battle ----------
{} I
{} I级

{} II
{} II级

{} III
{} III级

To me!
冲我来！

Toads!
蛤蟆！

Rats!
老鼠！

Wanted
通缉

Wanted x3
通缉 x3

Marked
已标记

Insured +100
保险 +100

Repaid -60
还款 -60

Streak 2 +40
连胜2 +40
`);
Lang.add(String.raw`
Abilities: a level-3 tower buys them in battle, from its ring
技能：3级塔在战斗中从圆环菜单里买

Ranks
等级

rank III only on the crowned tower
III级只给加冕的塔
`);
Lang.add(String.raw`
Abilities
技能

A level-3 tower can now buy two abilities: tap it, and they are the tiles on either side of the Crown. Three ranks each; rank III is only for the crowned tower.
3级塔现在可以买两个技能：点一下塔，王冠两边的格子就是。每个技能三级；III级只给加冕的塔。

New
新
`);
Lang.add(String.raw`
Ranks: 95 / 115 / 145 gold · rank III only on the crowned tower
等级：95 / 115 / 145 金币 · III级只给加冕的塔
`);
