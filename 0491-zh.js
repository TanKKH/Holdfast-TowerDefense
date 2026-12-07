/* ================= Chinese (1 of 4): towers, enemies, heroes, roads, rules, favors, supplies =================
   Two lines to an entry: the English exactly as the game writes it, then the Chinese. A blank line between entries. Lines starting ;; are notes.
   Numbers may be written as they are: an entry still matches when the number in the game changes. {} in the English stands for any words (see part 049).
   Names must be spelled the same way everywhere, because the hollowed world swaps them by name. */
Lang.add(String.raw`
;; ---------- the game's name stays as it is ----------
Holdfast
Holdfast

Hollowed
Hollowed

Hg
Hg

;; ---------- towers ----------
Ironhold
铁堡

Spiked Ironhold
尖刺铁堡

Thunder Keep
雷霆要塞

Bulwark
壁垒

Holds the road
扼守大道

A squat keep that stops enemies at its gate and grinds them down. Thick walls shrug off a third of every blow.
一座低矮的堡垒，把敌人拦在门前慢慢磨死。厚墙能卸掉每次攻击三分之一的伤害。

Spikes cut anyone who strikes the walls.
尖刺会割伤每一个攻击城墙的敌人。

Every 7 seconds a shockwave stuns everything at the gate.
每 7 秒放出一道冲击波，震晕门前的一切。

Holds 7, shrugs off 60% of every blow and mends itself once nothing has struck it for 3 seconds.
可阻挡 7 个敌人，卸掉每次攻击 60% 的伤害；3 秒内未受攻击时会自我修复。

Longbow Roost
长弓哨塔

Roost
哨塔

Twinbow Roost
双弓哨塔

Hawkeye Spire
鹰眼尖塔

Volley Tower
齐射塔

Picks off single targets, on foot or in the air
逐个点杀目标，地面空中都行

Fast, far-reaching arrows. The only tower besides the Moonwell that can hit flyers. Thin walls.
箭矢又快又远。除了月井，只有它能打到飞行敌人。墙体单薄。

Looses two arrows at a time.
一次射出两支箭。

Sees far: a reach of 320. His hawk stoops on his prey every 1.4 seconds, flyers first: harried, it hits 40% softer and his arrows hit it twice as hard.
目光极远：射程 320。他的猎鹰每 1.4 秒扑向猎物一次，优先飞行单位：被骚扰的敌人攻击减弱 40%，他射向它的箭伤害翻倍。

Looses four arrows at once, each at a different enemy.
一次射出四支箭，每支射向不同的敌人。

Powder Kiln
火药窑

Kiln
火药窑

Shrapnel Kiln
霰弹窑

Wildfire Foundry
野火铸炉

Thunder Mortar
雷霆臼炮

Blasts crowds on the ground
轰炸地面上成群的敌人

Lobs powder kegs that hurt everything where they land. Slow to reload, and it cannot aim at flyers.
抛出炸药桶，炸伤落点的一切。装填缓慢，而且打不到飞行敌人。

Wider blast.
爆炸范围更大。

Blasts leave burning ground behind.
爆炸后留下燃烧的地面。

Reaches a third farther and its blasts stun.
射程远三分之一，爆炸还能震晕敌人。

Moonwell
月井

Tidewell
潮汐井

Winter Star
凛冬之星

Dawnwell
黎明井

Mends towers and heroes, slows and burns through armor
修复塔和英雄，减速并穿透护甲

Its bolts ignore armor, leap between enemies and slow them. It also mends every tower, and your hero, within reach. Enemies walk past it, but javelins and sappers can still hurt it.
它的闪电无视护甲，在敌人之间跳跃并使其减速。它还会修复射程内的每一座塔和你的英雄。敌人会径直走过它，但标枪和爆破兵仍能伤到它。

Bolts leap to a third enemy. Mends faster.
闪电可跳向第三个敌人。修复更快。

Every 9 seconds, freezes everything in range.
每 9 秒冻结射程内的一切。

Mends a quarter faster than the Winter Star and its bolts leap to six enemies.
修复速度比凛冬之星快四分之一，闪电可跳向六个敌人。

Tithe barn
什一仓

Tithe hall
什一堂

Counting house
账房

Treasury
金库

Pays a purse when each wave begins
每波开始时发一袋金币

A barn where the villages send their tithe. It pays out a purse every time a wave begins and asks nothing of the road, so build it at the back where nothing can reach it. It cannot fight and holds nobody.
各村把什一税送到这座谷仓。每波开始时它都会发一袋金币，而且不必靠着大道，所以把它建在后方谁也够不着的地方。它不能战斗，也拦不住任何人。

A bigger purse.
钱袋更鼓。

When a wave begins it also pays interest: a tenth of the gold you are holding, up to 200.
每波开始时还会付利息：你手头金币的十分之一，最多 200。

Pays the same purse, doubled on every wave that follows one in which no tower was lost.
钱袋不变，但只要上一波没有损失任何塔，这一波就翻倍。

Toll gate
收费关卡

Gatehouse
关楼

Customs house
税关

Bounty post
悬赏榜

Takes a toll from everyone who passes
向每个过路者收过路费

A bar across the road itself, raised only on a toll site. Everyone on foot stops for a moment and pays, and the bigger they are the more they pay. Nothing can knock it down: a javelin makes the keeper duck for a moment, a Brute or a Warlord smashes the bar as it passes, and a Sapper blows it open for a while. Tap it to mend the bar.
一道横在大道上的栏杆，只能建在设卡点上。所有步行的敌人都要停一下交钱，个头越大交得越多。它不会被摧毁：标枪会让守卡人躲一会儿，蛮兵或督军路过时会砸断栏杆，爆破兵会把它炸开一阵子。点一下它就能修好栏杆。

Everyone pays double, and the bar holds a Gnawling for a full second.
所有人付双倍，栏杆还能把啮鬼拦住整整一秒。

Everyone pays three times over, in blood as well: a twentieth of their health goes with the toll.
所有人付三倍，还要用血来付：过路费会带走他们二十分之一的生命。

Posts a price on every head: kills within 175 of the gate pay 60% more gold.
给每颗人头标价：关卡 175 范围内的击杀多得 60% 金币。

Sellsword palisade
佣兵栅栏

Holds the road for a little while
暂时守住大道

Sharpened stakes and four hired spears. It holds up to four enemies and fights back, but the sellswords leave after 25 seconds.
削尖的木桩加上四名雇来的长矛手。它最多阻挡四个敌人并会还击，但佣兵 25 秒后就走。

Sun obelisk
太阳方尖碑

Burns the lead enemy with an unbroken beam
用不间断的光束灼烧领头的敌人

An old thing the desert left standing. Its beam ignores armor and magic resistance, reaches most of the valley and follows flyers. It stands back from the road, so only javelins trouble it.
沙漠留下的古老遗物。它的光束无视护甲和魔抗，覆盖大半个山谷，还能追着飞行敌人打。它离大道较远，只有标枪能骚扰它。

Hunter's hide
猎人暗哨

One heavy bolt at the lead enemy, from very far away
从极远处向领头的敌人射出一支重弩箭

A poacher in a blind who never misses. Slow to reload, but the bolt reaches flyers and hits like a keg.
一个藏在暗处、箭无虚发的偷猎者。装填很慢，但弩箭够得着飞行敌人，威力堪比炸药桶。

Mire lantern
沼泽提灯

Slows and sickens everything in its light
让光照内的一切减速并染病

Marsh gas in a cage. Anything inside its glow walks 35% slower and loses health every second, armor or not. It does not shoot.
关在笼子里的沼气。光晕里的一切都慢 35%，并且每秒掉血，有没有护甲都一样。它不会射击。

Rime spire
霜晶尖塔

Freezes the lead enemy and those beside it
冻结领头的敌人和它身旁的敌人

A shard of the glacier. Every few seconds it freezes whoever is closest to the gate, and anything standing next to them.
一块冰川碎片。每隔几秒它就冻住最靠近城门的敌人，以及站在旁边的一切。

Magma font
熔岩泉

Lobs molten rock that keeps burning
抛出持续燃烧的熔岩

A basalt bowl over a vent. Each glob bursts on the road and leaves it burning. It cannot aim at flyers.
架在喷口上的玄武岩石盆。每团熔岩在路上炸开并留下火焰。它打不到飞行敌人。

;; ---------- enemies ----------
Gnawling
啮鬼

Quick and weak. Arrives in crowds.
又快又弱，成群而来。

Brute
蛮兵

Slow and tough. Its club breaks thin towers fast, and it smashes a toll bar rather than pay.
又慢又硬。它的大棒能很快砸毁单薄的塔，遇到关卡宁可砸断栏杆也不交钱。

Shieldbearer
盾卫

Arrows and kegs barely dent the armor. Moonwell bolts go straight through.
箭和炸药桶几乎伤不了它的护甲。月井的闪电能直接穿透。

Skirmisher
游击兵

Throws javelins at any tower in reach, even while walking.
向射程内的任何塔投掷标枪，边走边投。

Torchbearer
火把手

Throws pitch torches at any tower in reach and sets it burning. A Repair, a Moonwell or Hob puts the fire out; rain and snow stop it catching.
向射程内的任何塔投掷沥青火把，把它点着。修理、月井或霍布都能灭火；雨雪天则根本点不着。

Gloomwing
幽翼蝠

Flies over your towers. Only arrows and Moonwell bolts reach it.
从你的塔上方飞过。只有箭和月井的闪电够得着它。

Sapper
爆破兵

sapper
爆破兵

Runs a powder keg into the first tower it meets. Shoot it before it arrives.
抱着火药桶冲向它遇到的第一座塔。在它赶到之前射杀它。

Bone shaman
骨萨满

Heals everyone around it and shrugs off magic.
治疗周围所有敌人，而且不怕魔法。

Warlord
督军

Wrecks towers in a few swings. Pin it at an Ironhold and throw everything at it.
几下就能砸毁一座塔。用铁堡把它拦住，然后把所有火力都砸上去。

Javelin
标枪

javelin
标枪

powder keg
火药桶

;; ---------- heroes ----------
Dame Aveline
艾芙琳女爵

Aveline
艾芙琳

Warden of the road
大道守护者

Shield slam
盾击

Stuns everything around her for 2.5 seconds and makes her untouchable for 6.
震晕她周围的一切 2.5 秒，并使她在 6 秒内不受伤害。

Plate, shield and a long blade. She holds two enemies by herself and shrugs off a quarter of every blow.
板甲、盾牌加一把长剑。她独自就能拦住两个敌人，并卸掉每次攻击四分之一的伤害。

Plug the gap in front of a thin tower, or step in when an Ironhold is about to fall. Everyone who squeezes past takes a swing at her.
让她堵在单薄的塔前，或者在铁堡快倒时顶上去。每个挤过去的敌人都会顺手砍她一下。

Hob Stonewright
石匠霍布

Hob
霍布

Master mason
石匠大师

Raise the walls
筑墙

Every tower within 160 regains 35% of its health at once and is shielded for 3 seconds.
160 范围内的每座塔立刻恢复 35% 生命，并获得 3 秒护盾。

Last rites
安魂礼

Seals every grave and lays every body within 200 to rest. Towers within 160 are shielded for 3 seconds.
封住 200 范围内的每座坟墓，让那里的每具尸体安息。160 范围内的塔获得 3 秒护盾。

Short, broad, and never without his mallet. Stand him beside a tower and he mends it, 3% a second, as long as nobody is hitting him; when it is whole he walks to the next hurt tower near him. He holds one enemy and answers with the hammer.
矮壮敦实，木槌从不离手。让他站在塔旁，只要没人打他，他就以每秒 3% 的速度修塔；修好后他会走向附近下一座受损的塔。他能拦住一个敌人，并用锤子还击。

Keep him behind the Ironhold that takes the most. He puts a fire out the moment he reaches it, and his skill mends everything near him in one blow. In the long night he cannot mend: he digs fallen towers back out of their graves.
让他待在挨打最多的铁堡后面。他一到就能把火扑灭，他的技能一下就能修好身边的一切。在长夜里他没法修塔：他会把倒下的塔从坟墓里挖出来。

Corin Ashlock
柯林·灰锁

Corin
柯林

Hunter of the high woods
高林猎手

Arrow storm
箭雨

Looses ten heavy arrows at the ten enemies nearest the gate within his sight.
向视野内最靠近城门的十个敌人各射出一支重箭。

A longbow that reaches flyers and never rests. Every fifth arrow is a heavy shot for triple damage. Quick on his feet and thin in a fight: he holds one enemy.
一把够得着飞行敌人、从不停歇的长弓。每第五箭是一记三倍伤害的重箭。他脚步快，但不耐打：只能拦住一个敌人。

Stand him behind an Ironhold where two roads are in reach, or near the gate to pick off Gloomwings. Keep him a few steps off the road.
让他站在能同时够到两条路的铁堡后面，或者守在城门附近点杀幽翼蝠。让他离大道几步远。

Maeve Cinderhand
梅芙·烬手

Maeve
梅芙

Emberwitch
余烬女巫

Firestorm
烈焰风暴

Calls a meteor down on the lead enemy and leaves the ground burning for 6 seconds.
召唤一颗陨石砸向领头的敌人，并让地面燃烧 6 秒。

Throws fire that bursts where it lands, burning everything near it and ignoring armor. Nobody stops to fight her.
她投出的火焰落地即爆，灼烧附近的一切并无视护甲。没有敌人会停下来打她。

Park her beside your Ironhold, a few steps off the road: everything it holds stands in her fire.
让她站在铁堡旁边、离大道几步远的地方：铁堡拦住的敌人全都站在她的火里。

;; ---------- roads ----------
Greenwood Vale
绿林谷

A quiet toll road through the woods. One way in, one way out.
一条穿过树林的僻静收费大道。一个入口，一个出口。

Blackmire Fork
黑沼岔口

One road in, two gates out. The mire decides who is slow.
一条路进，两道门出。谁走得慢，由泥沼说了算。

Cinder Dunes
烬沙丘

Two caravan trails meet before the oasis gate. Watch both.
两条商队小道在绿洲大门前汇合。两条都要盯住。

Frostfang Pass
霜牙隘口

The long road and the mountain shortcut join above the frozen lake.
长路和山间捷径在冰湖上方汇合。

Ashen Caldera
灰烬火山口

Two roads across the black glass, and the ground itself is on your side.
两条路横穿黑曜石地，而大地本身站在你这边。

;; the sandbox names each road by its second word
Vale
绿林谷

Fork
黑沼

Dunes
烬沙丘

Pass
霜牙

Caldera
火山口

Wisp blooms and a beehive
幽光花与蜂巢

Some of what grows beside this road is awake. Tap a wisp bloom when its light is whole, or the hive when the bees are out.
这条路边长着的东西，有些是醒着的。幽光花的光圆满时点它，蜜蜂出巢时点蜂巢。

The toad and the bog gas
蟾蜍与沼气

A toad sleeps by the pond. Tap it when its eyes are open and it eats what it can reach. Tap the mud on the low road when it bubbles.
一只蟾蜍在池塘边睡觉。它睁眼时点它，它会吃掉够得着的东西。低处那条路上的泥浆冒泡时也点一下。

Cactus blooms and the sandworm
仙人掌花与沙虫

Tap a cactus when it flowers. Something under the lower road heaves when it is hungry: tap the mound.
仙人掌开花时点它。下方那条路底下有东西，饿了就会拱动：点那个土丘。

The avalanche bell and the snowman
雪崩钟与雪人

Tap the bell on the mountain when it glints to bury the shortcut in snow. The snowman throws when he is holding a snowball.
山上的钟闪光时点它，用雪埋掉捷径。雪人手里有雪球时点他，他就会扔出去。

Lava vents
熔岩喷口

Three vents sit under the road. Tap one while it glows to make it erupt.
大道下面有三个喷口。趁它发光时点一下，让它喷发。

Deep mud
深泥

Quicksand
流沙

Black ice
黑冰

;; ---------- rule sets, trials, difficulty ----------
Clear day
晴日

Nightfall
夜幕

Downpour
暴雨

Mirefog
沼雾

Sandstorm
沙暴

Blizzard
暴风雪

Ashfall
落灰

Archers' oath
弓手之誓

Dry season
旱季

Thin ice
薄冰

Last stand
背水一战

One gate short
少一道门

Towers see 15% less far
塔的视野缩短 15%

Enemies are 15% tougher
敌人生命增加 15%

Enemies march 15% faster
敌人行军加快 15%

Repairs take twice as long
修理耗时翻倍

Towers see a further 10% less far
塔的视野再缩短 10%

No {}s or {}s
禁用{}和{}

No {}s
禁用{}

No spells and no supplies
没有法术，也没有补给

One life only
只有一条命

Only 5 lives
只有 5 条命

No hero
没有英雄

120 extra gold to start
开局额外 120 金币

Kills pay 30% more
击杀多得 30% 金币

The road as it is, with no special rules
大道原貌，没有特殊规则

Recruit
新兵

Enemies have 25% less health and you start with 20% more gold. Two stars at most.
敌人生命减少 25%，开局金币增加 20%。最多获得两颗星。

Veteran
老兵

The road as it was meant to be played.
这条路本来该有的样子。

Legend
传奇

Enemies have 30% more health and hit towers 20% harder. Pays 60% more gems and crowns the trial.
敌人生命增加 30%，对塔的伤害提高 20%。宝石多得 60%，并为这场试炼加冕。

;; ---------- royal favors ----------
Deep foundations
深地基

Ironholds have 15% more health.
铁堡生命增加 15%。

Stone
磐石

Hold longer.
守得更久。

Wider gates
宽门

Every Ironhold holds one more enemy.
每座铁堡多阻挡一个敌人。

Lime mortar
石灰砂浆

Ironholds mend themselves 1% a second, even while under attack.
铁堡每秒自我修复 1%，受攻击时也不停。

Iron
寒铁

Hurt what it holds.
拦住谁，就伤谁。

Spiked gate
尖刺门

Spikes from the first level, and they cut twice as deep.
一级就有尖刺，而且割得加倍深。

Shieldwall
盾墙

Whoever stands at an Ironhold's gate hits it 25% softer.
站在铁堡门前的敌人，对它的伤害降低 25%。

Bodkin points
破甲箭头

Arrows deal 12% more damage.
箭矢伤害提高 12%。

Hawk
苍鹰

See far. Burn what you see.
看得远。看见什么就烧什么。

Tall timber
高木

Roosts see 10% farther.
哨塔视野增加 10%。

Pitch arrows
沥青箭

Arrows set their targets burning.
箭矢会点燃目标。

Volley
齐射

Loose faster. Slow them down.
射得更快。拖慢他们。

Quick nock
快搭箭

Roosts reload 15% faster.
哨塔装填加快 15%。

Hamstring
断筋

Every arrow slows its target by a quarter for a second.
每支箭使目标减速四分之一，持续一秒。

Double-packed kegs
双料炸药桶

Blasts deal 15% more damage.
爆炸伤害提高 15%。

Thunder
雷霆

Wider, and they stagger.
炸得更宽，炸得他们踉跄。

Heavy shot
重弹

Blasts are 15% wider.
爆炸范围扩大 15%。

Concussion
震荡

Blasts slow everything they hit.
爆炸会让命中的一切减速。

Wildfire
野火

Faster, and it burns.
更快，而且会烧。

Quick fuses
快引信

Kilns reload 15% faster.
火药窑装填加快 15%。

Scorch
焦土

Every blast leaves the ground burning for 2 seconds.
每次爆炸都让地面燃烧 2 秒。

Spring tide
大潮

Moonwells mend 30% faster.
月井修复加快 30%。

Dawn
黎明

Reach farther. Stand longer.
够得更远。撑得更久。

Long reach
长臂

Moonwells reach 12% farther.
月井射程增加 12%。

Moonshield
月盾

Moonwells take half damage.
月井受到的伤害减半。

Winter
凛冬

Colder, until they stop.
越来越冷，直到他们停下。

Deep cold
深寒

Bolts slow 10% more.
闪电的减速效果提高 10%。

Hoarfrost
白霜

Every fourth bolt freezes its target for 0.7 seconds.
每第四道闪电冻结目标 0.7 秒。

Hero
英雄

Tempered mail
淬火锁甲

Your hero has 30% more health.
你的英雄生命增加 30%。

Champion
勇士

Hit harder. Fall less.
打得更狠。倒得更少。

Whetstone
磨刀石

Your hero hits 30% harder.
你的英雄伤害提高 30%。

Second wind
再振

Your hero holds one more enemy and returns twice as fast.
你的英雄多阻挡一个敌人，归来速度翻倍。

Captain
队长

Lead the towers.
统领众塔。

Rallying cry
集结号令

Towers within 150 of your hero deal 10% more damage.
你的英雄 150 范围内的塔伤害提高 10%。

Quick study
速学

The hero skill is ready 25% sooner.
英雄技能的冷却缩短 25%。

Council
议会

Clear skies
晴空

Starfall is ready 20% sooner.
星落的冷却缩短 20%。

Stars
群星

More of the sky.
更多的天空。

Three stars
三星

Starfall drops three stars, a little wider.
星落降下三颗星，范围略大。

Starfield
星野

Five stars, and the ground glows for 4 seconds, slowing everything on it by 40%.
五颗星，地面发光 4 秒，使上面的一切减速 40%。

Crown
王冠

Gold, and the oath.
金币，还有誓言。

Toll rights
收费权

Start every road with 80 more gold.
每条路开局多 80 金币。

Guild oath
行会之誓

Mason's oath shields towers 2 seconds longer and mends 70%.
石匠之誓的护盾延长 2 秒，并修复 70%。

;; ---------- spells and supplies ----------
Starfall
星落

Mason's oath
石匠之誓

Oil pot
油罐

A clay pot of burning oil. A small blast where it lands, and the road burns there for 3 seconds. Cheap enough to throw at whatever is about to reach the gate.
一陶罐烧着的油。落地处小范围爆炸，路面燃烧 3 秒。便宜得很，谁快到城门就往谁身上扔。

Sellswords
佣兵

Four hired spears behind a palisade, planted on the road itself. They hold up to four enemies and fight for 25 seconds, then take their pay and go.
四名雇来的长矛手守在栅栏后，直接立在大道上。他们最多阻挡四个敌人，战斗 25 秒，然后领钱走人。

Merchant's charter
商人特许状

For 25 seconds every kill pays double gold.
25 秒内每次击杀都得双倍金币。
`);
