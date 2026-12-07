/* ================= Chinese (4 of 4): the second school, the engines of the road, the Crown =================
   Same shape as the other three parts: English, then Chinese, a blank line between. Names must match everywhere: the hollowed world swaps them by name. */
Lang.add(String.raw`
;; ---------- the twins: names ----------
Muster yard
征兵场

Guild hall
行会厅

Knights' chapter
骑士团

Hound kennel
猎犬舍

Rocket cart
火箭车

Rocket battery
火箭炮台

Dragonfire battery
龙火炮台

Great ballista
巨弩

Delving rig
掘地钻架

Deep bore
深井钻机

Earthsplitter
裂地者

Crusher
碾石机

Witch's hut
女巫小屋

Hex tower
咒术塔

Storm spire
雷暴尖塔

Broom witch
扫帚女巫

Drum tower
鼓楼

Signal tower
信号塔

Hearth beacon
烽火台

War drum
战鼓

;; ---------- the twins, hollowed ----------
Bone pit
骨坑

Charnel hall
停尸厅

Wights' barrow
尸妖冢

Grave-hound pit
墓犬坑

Wraith lodge
怨灵营地

Rangers' lodge
游侠营地

rangers
游侠

wraith archers
怨灵弓手

great longbows
长弓

bows of bone
骨弓

Two rangers with great longbows march to the flag. Each holds one enemy there, but they fight with the bow: each of them shoots whatever comes within 180, flyers too, and every 6 seconds both loose together, arrows that strike twice as hard.
两名手持长弓的游侠走到旗子处，每人在那里拦住一个敌人，但他们用弓作战：每人射击 180 范围内的任何敌人，包括飞行单位；每 6 秒两人齐射一轮，箭的威力翻倍。

Three rangers.
三名游侠。

Volley
齐射

<li>bows reach <b>180</b>, flyers too</li>
<li>弓射程 <b>180</b>，也打飞行单位</li>

<li>a volley every <b>6</b>s</li>
<li>每 <b>6</b> 秒齐射一轮</li>

Bone cart
骨箭车

Bone battery
骨箭炮台

Pyre battery
焚火炮台

Bone ballista
骨弩

Gravedigger's rig
掘墓钻架

Bone bore
骨钻

Hellmouth bore
狱口钻

Coffin crusher
石棺碾

Hag's hovel
鬼婆破屋

Hag tower
鬼婆塔

Corpse-storm spire
尸暴尖塔

Night hag
夜鬼婆

Dirge tower
挽歌塔

Wailing tower
哀嚎塔

Pyre beacon
火葬烽火

Death drum
死亡战鼓

levies
民兵

the drowned
溺死者

knights
骑士

wights
尸妖

hounds
猎犬

grave-hounds
墓犬

;; ---------- roles ----------
Sends men to hold the road where you plant the flag
派人去你插旗的地方拦路

Rains arrows on a spot from very far away
从很远处往一个点上泼箭雨

Splits the road: a crack runs along it and throws up rock
撕裂道路：一道裂缝沿路蔓延，掀起岩石

A witch whose hex grows stronger the longer she holds one enemy
一个女巫，咒术锁住一个敌人越久就越强

Everything in earshot reloads faster, sees farther and hits harder
听得见鼓声的塔装填更快、看得更远、打得更狠

The {}'s twin
{}的孪生塔

;; ---------- descriptions ----------
A palisade yard with a flag. Three levies march to wherever you plant the flag on the road, hold one enemy each and fight; when one falls another is mustered in 12 seconds, free. Tap the yard, then Rally, then the road, to move the flag. Only javelins and torches reach the yard itself.
一座带旗子的栅栏兵营。三个民兵走到你在路上插旗的地方，每人拦一个敌人并还手；倒下一个，12 秒后免费再征一个。先点兵营，再点"集结"，再点路面，就能移旗。只有标枪和火把打得到兵营本身。

Men-at-arms with shields: tougher by half, and the shields turn javelins.
带盾的武装侍从：皮厚一半，盾牌还能挡标枪。

Three knights in plate, each holding two. Every 10 seconds they charge: everything within 60 of the flag is thrown back.
三个板甲骑士，每人拦两个。每 10 秒冲锋一次：旗子 60 范围内的一切被抛回去。

Five hounds that run at the enemy nearest your gate within 220 of the flag, and pull a Sapper down where it runs, so it bursts on the road and not on your tower.
五条猎犬，扑向旗子 220 范围内离你城门最近的敌人，还能把爆破兵在半路扑倒，让它炸在路上而不是炸在你的塔上。

A cart with a rack of rocket arrows. The gunner lights the fuses and the rack looses a salvo at the lead enemy; the rockets arc high and fall around that spot a moment later. It reaches farther than any Roost, and it cannot aim at flyers.
一辆装着火箭架的车。炮手点燃引信，整架火箭朝领头敌人齐射；火箭高高划过，过一会儿落在那一带。它比任何哨塔都打得远，但瞄不了飞行单位。

A third rocket in every salvo, and it reaches farther.
每轮齐射多一支火箭，射程也更远。

Four burning rockets a salvo: each leaves the ground burning for 3 seconds, and every third salvo comes down as one rain of fire on a single spot.
每轮齐射四支燃烧火箭：每支让地面燃烧 3 秒，而每第三轮会化作一场火雨，全落在同一处。

The battery gives way to one great ballista on a turntable. Every 2.6 seconds it drives a bolt in a straight line at the toughest enemy in reach, and the bolt goes on through: 150 to everything it passes, flyers too, ignoring half their armor.
火箭炮台换成转台上的一架巨弩。每 2.6 秒朝射程内最硬的敌人直射一支弩箭，箭会一路穿过去：经过的一切都受 150 伤害，飞行单位也不例外，并无视一半护甲。

A miners' derrick over a hole, and a great auger. When something comes within reach the auger bites: the ground heaves at the rig's foot, hitting whatever is attacking it, and a crack runs to the road and splits there both ways, as far as the enemies go: rock bursts up under everything on the crack, hurts it and tosses it for a moment. A whole column on the road is hit at once, coming or going. It cannot touch flyers.
矿坑上一座矿工井架，架着一根巨大的螺旋钻。有敌人进入范围，钻头就咬进地里：钻架脚下的地面隆起，打中正在攻击它的敌人；一道裂缝冲到路上，再向两头裂开，敌人走到哪里就裂到哪里：裂缝上的每个敌人脚下都会迸出岩石，受到伤害并被掀飞片刻。路上排成一列的敌人，无论是来是去，都会同时被击中。打不到飞行单位。

A steam bore on a stone floor: a longer crack that hits harder.
石台上的蒸汽钻机：裂缝更长，伤害更高。

An iron drill that reaches the fire below: the crack runs with magma, and everything on it catches fire as it opens.
铁钻一直钻到地底的火层：裂缝里流淌着岩浆，裂开的那一刻裂缝上的一切都会着火。

The rig gives way to a stone press and a great stone block. Every 3.6 seconds the block drops: 240 to everything on the ground within 100, stunned for 1.2 seconds and thrown off any tower. There is no crack: it only reaches what comes close, so build it where they will come to it.
钻架换成一座石砌压台和一块巨大的石块。每 3.6 秒石块砸下一次：对 100 范围内地面上的一切造成 240 伤害，眩晕 1.2 秒，并把它们从正在打的塔旁震开。它没有裂缝，只打得到靠近的敌人，所以要建在敌人一定会经过的地方。

A crooked hut on hen's legs and the witch who keeps it. She holds a hex on one enemy at a time, the toughest in reach: the beam starts thin and green and grows thicker, brighter and harder every moment she keeps it there, eight steps of +35% each, so a big enemy melts while a crowd of small ones wastes her time. Switch targets and it starts again. Her hex ignores armor and reaches flyers. She mends nothing.
一座立在母鸡腿上的歪小屋，和住在里面的女巫。她一次只用咒术锁住一个敌人，专挑范围内最硬的：光束起初又细又绿，锁得越久就越粗、越亮、越疼，共八级，每级 +35%，所以大块头会被她熔掉，一群小怪却会白白耗她的时间。一换目标就从头再来。她的咒术无视护甲，够得着飞行单位。她什么都不修。

A leaning stone tower with a witch's-hat roof: a quicker hex that reaches farther.
一座歪斜的石塔，顶着女巫帽似的屋顶：咒术更快，也更远。

A storm gathers over the spire while the hex grows. At full strength she calls the lightning down on the target: 140 to everything within 80.
咒术越强，尖塔上空的雷云就越浓。满级时她召下闪电劈中目标：周围 80 内的一切受 140 伤害。

She leaves the tower on her broom and throws her hexes in bottles. Tap the tower, then Send, then any spot within its reach: she flies there and throws at whatever comes within 180. Each bottle bursts over everything within 34 and takes the hex a step further on each of them: it slows 5% a step, and at full strength turns a ground enemy into a toad for 1.5 seconds.
她骑上扫帚离开塔，把咒术装进瓶子扔出去。先点塔，再点“派遣”，再点射程内任意一处：她飞过去，朝 180 内出现的敌人扔瓶子。每个瓶子在 34 范围内炸开，让其中每个敌人身上的咒术再进一级：每级减速 5%，满级时把地面敌人变成一只蟾蜍 1.5 秒。

A tall tower with a great drum and a brazier. It never shoots. Every tower in earshot, and your hero, reloads faster, sees farther and now and then lands a critical hit for double damage. A gold note over a tower shows it hears the drum. Build it among the towers, not at the back.
一座高塔，一面大鼓，一盆火。它从不开火。听得见鼓声的每座塔和你的英雄都装填更快、看得更远，还不时打出双倍伤害的暴击。塔头上冒出金色音符，就说明它听得见鼓声。把它建在塔群中间，不要放后排。

A taller tower: wider earshot, a faster beat.
更高的塔：鼓声传得更远，节奏更快。

A hearth fire that mends every tower in its light, puts fires out, and lets nothing in its light be set burning.
一盆炉火，修复火光里的每座塔、灭火，而且火光里的塔点不着。

Criticals one hit in three, the hero in earshot hits 30% harder, and when a wave begins everything in earshot looses at once.
三下一暴击，听得见鼓声的英雄打得狠 30%，而且每波开始时范围内的塔全部立刻齐射。

;; ---------- descriptions, hollowed ----------
An open pit ringed with skulls, and a flag of skin. Three of the drowned climb out and walk to wherever you plant the flag, hold one enemy each and fight; when one is cut down another climbs out in 12 seconds. Only bile and pyre torches reach the pit itself.
一个围着骷髅的坑，一面人皮旗。三个溺死者爬出来，走到你插旗的地方，每人拦一个敌人并还手；倒下一个，12 秒后再爬出一个。只有胆汁和火葬火把打得到坑本身。

A cart of bones with a rack of rusted tubes. A dead gunner lights the fuses and the rack looses a salvo of skull-headed rockets at the lead enemy; they fall around that spot a moment later. It reaches farther than any Roost, and it cannot aim at flyers.
一辆骨头车，架着一排锈管。死去的炮手点燃引信，整架骷髅头火箭朝领头敌人齐射，过一会儿落在那一带。它比任何哨塔都打得远，但瞄不了飞行单位。

A gravedigger's derrick of long bones over an open grave, and an auger that was once a spine. When something comes within reach the spine bites: the ground heaves at the rig's foot, hitting whatever is attacking it, and a crack runs to the road and splits there both ways, as far as the enemies go: the dead under the road reach up through it, tear at everything on the crack and toss it for a moment. A whole column on the road is hit at once, coming or going. It cannot touch flyers.
敞开的墓穴上一座长骨搭成的掘墓井架，螺旋钻原本是一根脊骨。有敌人进入范围，脊骨就咬进地里：钻架脚下的地面隆起，打中正在攻击它的敌人；一道裂缝冲到路上，再向两头裂开，敌人走到哪里就裂到哪里：路下的死者从裂缝里伸出手来，撕扯裂缝上的一切，把它们掀飞片刻。路上排成一列的敌人，无论是来是去，都会同时被击中。打不到飞行单位。

A rotten hovel on a dead bird's legs, and the hag who never left it. She holds a hex on one enemy at a time, the toughest in reach: the beam starts thin and sickly green and grows thicker, redder and harder every moment she keeps it there, eight steps of +35% each, so a big enemy melts while a crowd of small ones wastes her time. Switch targets and it starts again. Her hex ignores armor and reaches flyers.
一座立在死鸟腿上的烂屋，和从没离开过它的鬼婆。她一次只用咒术锁住一个敌人，专挑范围内最硬的：光束起初又细又泛着病绿，锁得越久就越粗、越红、越疼，共八级，每级 +35%，所以大块头会被她熔掉，一群小怪却会白白耗她的时间。一换目标就从头再来。她的咒术无视护甲，够得着飞行单位。

A tower of long bones with a drum of stretched skin, and the hanged man who beats it. It never shoots. Every tower in earshot, and your hero, sees farther, reloads faster and lands critical hits. Build it among the towers.
长骨砌成的塔，一面绷着人皮的鼓，和敲鼓的吊死鬼。它从不开火。听得见鼓声的每座塔和你的英雄，都看得更远、装填更快、会打出暴击。把它建在塔群中间。

;; ---------- the Almanac's short lines and chips ----------
The men hold the road at the flag. Only javelins and torches reach the yard.
士兵在旗子处拦路。只有标枪和火把打得到兵营。

Cannot hit flyers. The arrows fall on a spot.
打不到飞行单位。箭落在一个点上。

Cannot hit flyers. Hits everything on the crack at once.
打不到飞行单位。一次打中裂缝上的一切。

Can hit flyers. Ignores armor.
能打飞行单位。无视护甲。

Never shoots. Build it among the towers.
从不开火。建在塔群中间。

A twin not yet won
尚未赢得的孪生塔

Every tower has a twin that does its work the opposite way.
每种塔都有一个孪生塔，用相反的方式干同一件事。

This one is the {}'s.
这一座是{}的。

Win {} at night and it can be equipped on any road's sheet.
在夜里赢下{}，就能在任何一条路的出征页装备它。

Men
士兵

Each man
每人

Haste
急速

Crits
暴击

<li><b>3</b> men, <b>90</b> health each</li>
<li><b>3</b> 个士兵，每人 <b>90</b> 血</li>

<li>charge every <b>10</b>s</li>
<li>每 <b>10</b> 秒冲锋</li>

<li>pull Sappers down</li>
<li>能扑倒爆破兵</li>

<li><b>2</b> rockets a salvo</li>
<li>每轮齐射 <b>2</b> 支火箭</li>

<li>burning rockets, a rain of fire every third salvo</li>
<li>燃烧火箭，每三轮一场火雨</li>

<li>hits flyers, ignores <b>50%</b> armor</li>
<li>能打飞行单位，无视 <b>50%</b> 护甲</li>

<li>a crack at least <b>150</b> long</li>
<li>裂缝至少长 <b>150</b></li>

<li>splits both ways, <b>75</b>+ each</li>
<li>向两头裂开，每头至少 <b>75</b></li>

<li>hits whatever attacks it</li>
<li>打得到攻击它的敌人</li>

<li>tosses <b>0.35</b>s</li>
<li>掀飞 <b>0.35</b> 秒</li>

<li>stuns <b>1.2</b>s</li>
<li>眩晕 <b>1.2</b> 秒</li>

<li>the magma burns <b>3</b>s</li>
<li>岩浆灼烧 <b>3</b> 秒</li>

<li>the magma burns <b>0.6</b>s</li>
<li>岩浆灼烧 <b>0.6</b> 秒</li>

<li>throws them off any tower</li>
<li>把敌人从塔旁震开</li>

<li>the hex grows <b>8</b> steps, +20% each</li>
<li>咒术增长 <b>8</b> 级，每级 +20%</li>

<li>lightning for <b>180</b> at full strength</li>
<li>满级时闪电造成 <b>180</b></li>

<li>slows, then a toad</li>
<li>先减速，再变蟾蜍</li>

<li>hero hits <b>30%</b> harder</li>
<li>英雄打得狠 <b>30%</b></li>

<li>first volley each wave</li>
<li>每波开始时齐射</li>

<li>puts fires out</li>
<li>灭火</li>

;; ---------- the kit row and the sandbox ----------
Towers
塔

Tap a pair to equip its other tower.
点一对塔，换装备它的另一座。

Win {} at night to unlock
在夜里赢下{}即可解锁

Walls
城墙

Bows
弓箭

Powder
火药

Magic
魔法

Back line
后排

Unlocked: {}, the {}'s twin. Equip it on the road sheet.
解锁：{1}，{2}的孪生塔。在出征页装备它。

;; ---------- the yard's flag ----------
Rally
集结

Where the men hold the road
士兵拦路的地方

Tap the road within 150 of the yard to plant the flag. The men walk to it and hold there.
在兵营 150 范围内点路面插旗。士兵会走过去，在那里拦路。

Tap the road within reach to plant the flag. Press Esc to cancel.
在范围内点路面插旗。按 Esc 取消。

3 of 3 men on the road.
3 个士兵中有 3 个在路上。

Charge
冲锋

Pulled down
扑倒

Held fast
缠住

;; ---------- the engines of the road ----------
Powder barge
火药驳船

Drowned barge
沉船

Clan trebuchet
氏族投石机

Gallows engine
绞架投石机

Broadside
齐射

Boulder
巨石

broadside
齐射

boulder
巨石

Hire
雇用

Reloading
装填中

The crew is reloading
船员正在装填

Tap Hire, then a spot on the road inside its reach
先点“雇用”，再点射程内的路面

Broadside: 90 gold
齐射：90 金

Broadside: 135 gold, hired 1 time
齐射：135 金，已雇 1 次

Broadside: 200 gold, hired 2 times
齐射：200 金，已雇 2 次

Boulder: 120 gold
巨石：120 金

Boulder: 180 gold, hired 1 time
巨石：180 金，已雇 1 次

Boulder: 270 gold, hired 2 times
巨石：270 金，已雇 2 次

Pick a spot on the road inside the reach for the {}. Press Esc to cancel.
在射程内的路面上为{}选一个点。按 Esc 取消。

Out of reach
射程外

Not enough gold
金币不够

A flat barge moored on the river, with three brass mortars and a crew who sell a broadside: three shells a second apart on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire in a battle.
停在河上的平底驳船，三门黄铜臼炮，船员卖的是一轮齐射：三发炮弹隔一秒一发，落在你选的点上，每发 110，范围 70，只打地面。一场里每雇一次价格涨一半。

The powder-merchant's barge is moored on the river. Tap it to hire a broadside.
火药商人的驳船停在河上。点它可以雇一轮齐射。

Half under the water, hull green with weed. The crew drowned long ago and still take gold: three shells of corpse-fire on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire.
半沉在水里，船壳长满绿苔。船员早就淹死了，却还收金币：三发尸火炮弹落在你选的点上，每发 110，范围 70，只打地面。每雇一次价格涨一半。

A timber engine on the crag, wound by three of the clan. For gold it throws a boulder cut from the glacier: 260 where it lands within 60, and then it rolls 200 paces on down the road toward your gate, hitting everything it meets for 90 and throwing them back. It smashes a toll bar or a palisade in its way. The price rises by half with every hire.
峭壁上的木制投石机，由三个氏族人上弦。付钱它就扔出一块从冰川上凿下的巨石：落点 260，范围 60，然后沿着路朝你的城门再滚 200 步，碰到的一切受 90 并被抛回去。路上的收费横杆或栅栏会被它撞碎。每雇一次价格涨一半。

The clan's trebuchet stands on the crag. Tap it to hire a boulder.
氏族的投石机架在峭壁上。点它可以雇一块巨石。

The frame is a gibbet and the counterweight a cage of bones. For gold it throws a burning cage of skulls: 260 where it lands within 60, then it rolls on down the road as a ball of skulls, hitting everything it meets for 90 and throwing them back. The price rises by half with every hire.
木架是绞架，配重是一笼骨头。付钱它就扔出一个燃烧的骷髅笼：落点 260，范围 60，然后变成一团骷髅球沿路滚下去，碰到的一切受 90 并被抛回去。每雇一次价格涨一半。

;; ---------- the Crown ----------
The King's Crown
国王的王冠

Crown
加冕

Worn
已戴

One crown a battle, and it is worn
一场只有一顶王冠，已经有人戴着

Costs 250 gold
需要 250 金

{} wears it. Sell or lose that tower and the crown is free again.
{}戴着它。卖掉或失去那座塔，王冠就空出来。

{} would have 40% more health, 20% more damage and 10% more reach.
{}将多 40% 血、20% 伤害和 10% 射程。

Tap again to crown it
再点一次为它加冕

Not granted yet
尚未颁授

Win {} and the King lets one tower a battle wear his crown.
赢下{}，国王就允许每场有一座塔戴上他的王冠。

Crowned
已加冕

Crowned: {}
加冕后：{}

The shockwave comes every 4 seconds.
震荡波每 4 秒一次。

Holds 9 and mends twice as fast.
拦 9 个，自修快一倍。

The hawk stoops twice as often.
猎鹰扑击的频率翻倍。

Six arrows at once.
六箭齐发。

The fire burns twice as long.
火烧两倍时间。

Two shells with every reload.
每次装填两发。

Freezes every 6 seconds.
每 6 秒冰冻一次。

Mends 45 a second and shields whatever it mends for a moment.
每秒修 45，并给修到的东西短暂护盾。

Interest 20%, up to 400.
利息 20%，上限 400。

Tripled after a wave with no tower lost.
没丢塔的那波之后三倍。

Everyone pays five times over.
人人付五倍过路费。

Kills within reach pay 120% more.
范围内的击杀多付 120%。

Five knights.
五个骑士。

Hounds return in 4 seconds.
猎犬 4 秒复活。

Six rockets in every salvo.
每轮齐射六支火箭。

Bolts ignore armor altogether.
弩箭无视全部护甲。

Bites twice: a second crack follows half a second later.
每次咬地两回：半秒后再裂一次。

Stuns for 2 seconds.
眩晕 2 秒。

The lightning comes at six steps.
六级就召下闪电。

Toads for 3 seconds.
变蟾蜍 3 秒。

Mends 24 a second.
每秒修 24。

Criticals one hit in two.
两下一暴击。

;; ---------- favors reworded ----------
Ironholds, and a Muster yard's men, have 15% more health.
铁堡和征兵场的士兵生命增加 15%。

Blasts, cracks and the Crusher deal 15% more damage.
爆炸、裂缝和碾石机的伤害提高 15%。

;; ---------- the witch, the ballista, the drum, the road ----------
Sight
视野

<li>one bolt through everything in line</li>
<li>一箭贯穿整条线上的敌人</li>

<li>flies where you send her, casts within <b>180</b></li>
<li>飞到你派她去的地方，在 <b>180</b> 内施咒</li>

<li>towers in earshot reload <b>30%</b> faster</li>
<li>鼓声里的塔装填快 <b>30%</b></li>

Fire rain
火雨

Toad
蟾蜍

Rat
老鼠

Hexed
中咒

Home
回巢

into a toad
变成一只蟾蜍

into a rat
变成一只老鼠

Only on the road
只能打在路上

Heroes keep to the road
英雄只走大路

Send
派遣

Where the witch flies
女巫飞去哪里

Tap anywhere within 200 of the tower: she flies there and casts at whatever comes within 180. Tap the tower to call her home.
点塔周围 200 内任意一处：她飞过去，对 180 内的敌人施咒。点塔本身可以叫她回来。

Tap anywhere within reach to send the witch. Press Esc to cancel.
点射程内任意一处派出女巫。按 Esc 取消。

Tap the road where {} should stand.
点路面，让{}站过去。

;; ---------- the Delving rig and the Crusher, the Broom witch's bottles ----------
a stone press and a great stone block
一座石砌压台和一块巨大的石块

a tomb press and a stone coffin
一座墓石压台和一口石棺

the block drops
石块砸下

the coffin drops
石棺砸下

runs with magma
流淌着岩浆

runs with hellfire
流淌着地狱火

<li>flies where you send her, throws within <b>180</b></li>
<li>飞到你派她去的地方，朝 <b>180</b> 内扔瓶子</li>

<li>each bottle bursts over <b>34</b></li>
<li>每个瓶子炸开 <b>34</b></li>

Cancel
取消

;; the world map's compass
N
北

;; ---------- the horde grows: six new kinds and a boss for every road ----------
Warg rider
座狼骑手

Cave troll
洞穴巨魔

Runeguard
符文卫士

Rockslinger
投石车

Ash wyvern
灰烬飞龙

Burrower
掘地兽

Grutt the Tusk-Lord
獠牙领主格鲁特

Old Croak
老蟾王

Khepri, the Sun-Scarab
太阳圣甲虫凯普利

Hrimgar the Frost Giant
霜巨人赫林加

Gorrath the Warlord
督军戈拉斯

Bone-hound rider
骨犬骑手

Grave troll
墓穴巨魔

Ward-wight
守墓尸灵

Skull-sling
颅骨投石车

Bone drake
骨龙

Grave-worm
墓蛆

Grutt, the Hollow Tusk
空獠格鲁特

Old Croak, Drowned
溺死的老蟾王

Khepri, the Hollow Shell
空壳凯普利

Hrimgar, the Frozen Dead
冻尸赫林加

Fast. The first time anything tries to hold it, the warg leaps clean over and runs on.
跑得快。第一次有东西想拦住它时，座狼会一跃而过，继续往前跑。

Huge and slow, and whenever nothing has hurt it for two seconds it mends fast. Keep something hitting it.
又大又慢，只要两秒没受伤就会飞快回血。要一直有东西在打它。

Its runes drink spells, and every few seconds it raises its stone and wards everyone around it against the next blows.
它的符文会吸走法术；每隔几秒它举起符文石，给周围所有敌人挡下接下来的攻击。

A goblin catapult. It stops to lob boulders at your towers from farther than most of them can shoot.
哥布林的投石车。它会停下来，从比大多数塔射程更远的地方朝你的塔抛石头。

Flies, and breathes fire on the towers it passes over. Only arrows, bolts and hexes reach it.
会飞，飞过塔的上空时朝塔喷火。只有箭、弩箭和咒术打得到它。

Every few seconds it dives under the road: down there nothing can hit it or hold it, and it moves faster.
每隔几秒它就钻到路下面：在地下时什么都打不到它、拦不住它，而且它跑得更快。

The vale raiders' chief on his war boar. Every few seconds the boar paws the ground and charges: whatever holds it is barged aside and hurt, and soldiers in its way are knocked flat. At half health he blows his horn and the woods empty behind him.
骑着战猪的山谷劫掠者首领。每隔几秒战猪刨地冲锋：拦住它的塔会被撞开并受伤，挡路的士兵会被撞倒。血量过半时他吹响号角，身后的树林里涌出一大群敌人。

A toad the size of a barn, and the witch-doctor who rides it. Its tongue snatches a soldier, or your hero, from far off; held at a tower too long, it leaps right over; and it spits Gnawlings out of the mire.
一只谷仓那么大的蟾蜍，背上骑着巫医。它的舌头能从远处卷走一个士兵，或者你的英雄；被塔拦得太久就一跃而过；还会从泥沼里吐出啮鬼。

Its shell turns arrows and kegs. Twice it burrows under the sand and bursts up far down the road, shaking every tower near it so it cannot shoot for a moment, and its brood crawls out behind it. Spells and hexes work best.
它的甲壳挡得住箭和火药桶。它会两次钻进沙里，在路的远处破土而出，震得附近的塔一时无法射击，身后还爬出一窝幼虫。法术和咒术最管用。

He rips ice out of the road and hurls it at your strongest tower: it is hurt and frozen solid for a moment. Towers near him reload slower in the cold. At half health he stamps, and every soldier near him falls.
他从路上掀起冰块，砸向你最强的塔：那座塔受伤并被冻住片刻。他身边的塔在严寒中装填变慢。血量过半时他一跺脚，周围的士兵全部倒地。

The Warlord who keeps the mountain's door. When his hammer comes down, every tower near him shakes. Hurt him badly and he roars the whole horde into a rage; near the end his armour runs with fire, and he walks faster and shrugs off a third of every blow.
守着山门的督军。他的战锤砸下时，周围的塔都会受到震击。把他打得重伤，他会怒吼让整支大军狂暴；到了最后，他的盔甲流淌着火焰，走得更快，每次受到的伤害减少三分之一。

Fast. The first time anything tries to hold it, the hound leaps clean over and runs on. Gets up once after it falls, unless it burned.
跑得快。第一次有东西想拦住它时，骨犬会一跃而过，继续往前跑。倒下后会再爬起来一次，除非被烧掉。

Stitched together from what the road gave up. Whenever nothing has hurt it for two seconds the stitches pull tight and it mends. Fire, or anything that keeps hitting it, stops that.
用路上捡来的残骸缝成。只要两秒没受伤，缝线就会收紧，它就会回血。火，或者一直有东西在打它，都能阻止回血。

Grave runes drink spells, and every few seconds it raises its tombstone and wards the dead around it against the next blows.
墓碑上的符文会吸走法术；每隔几秒它举起墓碑，给周围的死者挡下接下来的攻击。

A catapult of bones. It stops to lob burning skulls at your towers from farther than most of them can shoot.
骨头做的投石车。它会停下来，从比大多数塔射程更远的地方朝你的塔抛燃烧的颅骨。

Flies, and breathes grave-fire on the towers it passes over. Only arrows, bolts and hexes reach it. It never gets up.
会飞，飞过塔的上空时朝塔喷墓火。只有箭、弩箭和咒术打得到它。它倒下后不会再起来。

The raiders' chief, dead on a dead boar. Every few seconds it charges: whatever holds it is barged aside, and soldiers in its way are knocked flat. At half health the horn sounds and the dead pour out behind him.
劫掠者首领，骑着死去的战猪，自己也已死去。每隔几秒冲锋一次：拦住它的塔会被撞开，挡路的士兵会被撞倒。血量过半时号角响起，身后涌出成群的死者。

The toad came back bloated. Its tongue snatches a soldier or your hero from far off, it leaps over the tower that holds it too long, and it spits Shamblers out of its belly.
蟾蜍浮肿着回来了。它的舌头能从远处卷走一个士兵或你的英雄，被塔拦得太久就跳过去，还会从肚子里吐出蹒跚者。

An empty shell walking. Twice it burrows and bursts up far down the road, shaking the towers near it so they cannot shoot, and its brood crawls out behind it. Spells and hexes work best.
一具会走的空壳。它会两次钻进地里，在路的远处破土而出，震得附近的塔无法射击，身后还爬出一窝幼虫。法术和咒术最管用。

He hurls ice at your strongest tower and freezes it solid for a moment. Towers near him reload slower in the cold. At half health he stamps, and every soldier near him falls.
他把冰块砸向你最强的塔，把它冻住片刻。他身边的塔在严寒中装填变慢。血量过半时他一跺脚，周围的士兵全部倒地。

The war boar paws the ground
战猪在刨地

Something huge is coming out of the mire
有个庞然大物从泥沼里爬出来了

The sand is moving
沙子在动

The mountain sends its giant
大山派出了它的巨人

The Warlord comes down the mountain
督军下山了

It leaps the first thing that tries to hold it, so put a cheap hold first, a Sellsword palisade or a soldier, and the real one behind it.
第一个想拦它的东西会被它跳过，所以先放一个便宜的拦截，比如佣兵栅栏或一个士兵，真正的拦截放在后面。

Keep something hitting it all the time, or it mends. Burning keeps it from mending; a Crusher or a Thunder Mortar stun buys time.
要一直有东西在打它，否则它会回血。燃烧能阻止它回血；碾石机或雷霆臼炮的眩晕能拖延时间。

Arrows, kegs and cracks, not Moonwell bolts or hexes. Kill it first and the wards go with it.
用箭、火药桶和裂缝，别用月井法弹或咒术。先杀掉它，护盾就会跟着消失。

It outranges most towers. A Rocket cart or a Longbow Roost far forward reaches it, and so does your hero.
它的射程比大多数塔都远。放在前面的火箭车或长弓哨塔够得着它，你的英雄也行。

Only Roosts, Moonwells, the witch and the Great ballista touch it. Put out the fires it lights: Repair, a Moonwell, or Hob.
只有哨塔、月井、女巫和巨弩打得到它。它点的火要扑灭：修理、月井或霍布都行。

It can only be hit when it is up. A crack or a blast catches it as it comes out.
只有它露出地面时才打得到。裂缝或爆炸能在它钻出来时逮住它。

Do not hold him with your best Ironhold: the charge breaks the hold and hurts the tower. Keep your soldiers off the road ahead of him when the boar paws the ground.
别用你最好的铁堡去拦他：冲锋会撞开拦截并伤到塔。战猪刨地时，别让士兵站在他前面的路上。

Keep soldiers and your hero out of his reach or he eats them. Let him leap a cheap tower and stop him at the next one.
让士兵和英雄离他远点，否则会被吃掉。让他跳过一座便宜的塔，再在下一座塔把他拦住。

Moonwell bolts and the witch go through the shell. Keep your towers back from the road ahead, where he will burst up.
月井法弹和女巫能穿透甲壳。前方路边别放太多塔，他会从那里破土而出。

Spread your strength: the ice goes to your strongest tower. Pull soldiers back when he reaches half health.
把力量分散开：冰块总是砸向你最强的塔。他血量过半时把士兵撤回来。

Keep towers a little back from the road where he walks: his hammer shakes everything near him. Save Starfall for his last stand.
他走的路边，塔要稍微靠后：他的战锤会震到身边的一切。把星落留到他最后一搏时再用。

It leaps the first thing that tries to hold it, so put a cheap hold first and a real one behind. Fire keeps the rider down.
第一个想拦它的东西会被它跳过，所以先放便宜的拦截，真正的放在后面。火能让骑手倒下后不再起来。

Keep something hitting it all the time, or it mends. A Corpse Kiln stops the stitches for good.
要一直有东西在打它，否则它会回血。尸窑能彻底止住它的缝线。

Arrows and skulls, not Bloodwell bolts. Kill it first and the wards go with it.
用箭和颅骨，别用血井法弹。先杀掉它，护盾就会跟着消失。

It outranges most towers. A Bone cart or a Gallows Roost far forward reaches it; so does the hero.
它的射程比大多数塔都远。放在前面的骨箭车或绞刑哨塔够得着它，英雄也行。

Only Gallows Roosts, Bloodwells, the hag and the Bone ballista touch it. Put out what it lights.
只有绞刑哨塔、血井、老巫婆和骨弩打得到它。它点的火要扑灭。

It can only be hit when it is up. Cracks and blasts catch it as it comes out.
只有它露出地面时才打得到。裂缝和爆炸能在它钻出来时逮住它。

Do not hold him with your best Bonehold: the charge breaks it. Hold him late, near the end of the road, and burn him.
别用你最好的骨堡去拦他：冲锋会撞开它。在路的后段再拦住他，然后烧他。

Keep your soldiers away from him, or he eats them. Let him pass a cheap tower and stop him at the next.
让士兵离他远点，否则会被吃掉。让他越过一座便宜的塔，再在下一座拦住他。

Bloodwell bolts and the hag go through the shell. Keep towers back from where he will surface.
血井法弹和老巫婆能穿透甲壳。他要钻出来的地方别放太多塔。

Spread your towers: the ice goes to the strongest one. Keep soldiers away when he is at half health.
把塔分散开：冰块总是砸向最强的那座。他血量过半时让士兵离远点。

Siege engine
攻城器

Fast
快速

Warder
护盾手

Heavy, mends itself
重型，会自愈

Leap
跳过

Barged
被撞开

The woods answer
树林响应了

The dead answer
死者响应了

It bursts up
破土而出

It surfaces
钻出地面

It burrows
钻进地里

Frozen
冻住了

Rage
狂暴

The dead rage
死者狂暴

Last stand
最后一搏

Charging
冲锋中

Under the ground
在地下

Hurling ice
投掷冰块

Hammer
战锤

Tongue
舌头

Leaping
跳跃中

Calling
召唤中

She leaves the tower on her broom and throws her hexes in bottles. Tap the tower, then Send, then any spot within its reach: she flies there and throws at whatever comes within 180. She brews each bottle before she throws it, and it bursts over everything within 40, taking the hex two steps further on each of them: it slows 5% a step, and at full strength turns a ground enemy into a toad for 1.5 seconds.
她骑上扫帚离开塔，把咒术装进瓶子扔出去。先点塔，再点“派遣”，再点射程内任意一处：她飞过去，朝 180 内出现的敌人扔瓶子。每个瓶子她都要先酿好再扔，瓶子在 40 范围内炸开，让其中每个敌人身上的咒术进两级：每级减速 5%，满级时把地面敌人变成一只蟾蜍 1.5 秒。

Rally
集结

Send
派遣

;; ---------- the Sound effects volume ----------
Sound effects
音效

25%
25%

50%
50%

75%
75%

100%
100%

;; ---------- elites in the later waves ----------
Elites
精英

From the third wave on, some of every company are elites: bigger, with a gold ring at their feet and a gold mark overhead. More than twice the health, they hit harder, and they pay double.
从第三波起，每支队伍里都会有一些精英：体型更大，脚下有金色光环，头顶有金色标记。生命是普通敌人的两倍多，攻击更狠，击杀赏金翻倍。
`);
