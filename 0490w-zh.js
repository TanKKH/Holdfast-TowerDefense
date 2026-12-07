/* ================= Chinese: the Harpoon post, the armies, the build sites, the answer =================
   Same table as 0491-0494: the English exactly as the game writes it, then the Chinese, a blank line between. */
Lang.add(String.raw`
;; ---------- the Harpoon post (0490q-hook.js) ----------
Harpoon post
鱼叉塔

Chain windlass
铁链绞盘

Dragon hook
屠龙钩

Net loft
撒网楼

Gibbet hook
绞架钩

Gut windlass
肠索绞盘

Wyrm hook
噬龙钩

Shroud loft
裹尸网楼

Hauls flyers down to the road
把飞行敌人拽到路上

A tall post with a whaler's harpoon gun on a swivel and a crew at the winch. It only shoots at flyers: a harpoon that strikes hauls the flyer down onto the road for a few seconds, where your walls can hold it and kegs and cracks can reach it. It cannot aim at anything on foot.
一根高桩，顶上装着能转动的捕鲸鱼叉炮，脚下有人守着绞盘。它只打飞行敌人：鱼叉命中后会把飞行敌人拽到路上几秒钟，这时你的城墙能拦住它，炸药桶和裂地也能打到它。它瞄不了地面上的敌人。

A gibbet with a bone harpoon on a swivel and the hanged at the winch. It only shoots at flyers: a harpoon that strikes hauls the flyer down onto the road for a few seconds, where your walls can hold it and everything on the ground can reach it. It cannot aim at anything on foot.
一座绞架，上面装着能转动的骨鱼叉，被吊死的人守着绞盘。它只打飞行敌人：鱼叉命中后会把飞行敌人拽到路上几秒钟，这时你的城墙能拦住它，地面上的一切都能打到它。它瞄不了地面上的敌人。

An iron gun and a chain on a great windlass: harder, farther, and it holds them down longer.
铁炮配上大绞盘和铁链：打得更狠、更远，把它们按在地上的时间也更长。

A great barbed hook on a crane. A flyer it drags down is torn: it takes 30% more from everything until it flies again.
吊臂上挂着一只巨大的倒刺钩。被它拽下来的飞行敌人翅膀撕裂：在重新飞起之前，受到的一切伤害增加30%。

The crane gives way to a loft with a net mortar. Every 2.4 seconds it throws a weighted net over the thickest knot of flyers in reach: every flyer within 70 is caught, takes 48 and is hauled down for 3 seconds.
吊臂换成了一座带网炮的阁楼。每2.4秒朝范围内最密集的一群飞行敌人抛出一张带坠石的网：70以内的飞行敌人全被罩住，受到48点伤害，并被拽到地上3秒。

The crane gives way to a loft of shrouds and a mortar of bone. Every 2.4 seconds it throws a weighted shroud over the thickest knot of flyers in reach: every flyer within 70 is caught, takes 48 and is dragged down for 3 seconds.
吊臂换成了挂满裹尸布的阁楼和一门骨炮。每2.4秒朝范围内最密集的一群飞行敌人抛出一块带坠石的裹尸布：70以内的飞行敌人全被罩住，受到48点伤害，并被拖到地上3秒。

Hauled down
拽下来了

Holds down
按住

3 s
3秒

Only shoots flyers, and hauls them down to the road.
只打飞行敌人，并把它们拽到路上。

Fast, far-reaching arrows, at flyers too. Thin walls.
箭矢又快又远，也能射飞行敌人。墙体单薄。

The archer never left his post. Fast, far-reaching bone arrows, at flyers too. Thin walls.
弓手从未离开岗位。骨箭又快又远，也能射飞行敌人。墙体单薄。

Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and harpoons reach it.
从你的塔上方飞过：城墙拦不住它。箭、闪电、咒术和鱼叉打得到它。

Flies, and breathes fire on the towers it passes over. Arrows, bolts, hexes and harpoons reach it.
会飞，飞过塔的上空时朝塔喷火。箭、弩箭、咒术和鱼叉打得到它。

Bone and a little skin. Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and harpoons reach it.
骨头和一点皮。从你的塔上方飞过：城墙拦不住它。箭、闪电、咒术和鱼叉打得到它。

Flies, and breathes grave-fire on the towers it passes over. Arrows, bolts, hexes and harpoons reach it. It never gets up.
会飞，飞过塔的上空时朝塔喷墓火。箭、弩箭、咒术和鱼叉打得到它。它倒下后不会再起来。

;; ---------- stronger versions of the same enemy (0490t-armies.js) ----------
Veteran {}
老兵{}

Armored {}
重甲{}

Swift {}
疾行{}

Veterans
老兵

Armored
重甲

Swift
疾行

Champions
精英

Stronger enemy
强化敌人

A silver ring and a silver mark overhead: the same enemy, tougher and hitting harder.
脚下银色光环，头顶银色标记：还是同一种敌人，但更耐打、攻击更狠。

A steel ring and a shield overhead: a quarter more armor and a little slower. Magic and fire go through armor.
脚下钢色光环，头顶盾形标记：护甲多四分之一，走得稍慢。魔法和火焰能穿透护甲。

A teal ring and a double arrow overhead: much faster, a little frailer. Hold them before they run past.
脚下青色光环，头顶双箭头标记：快得多，稍微脆一点。在它们跑过去之前拦住它们。

A gold ring at the feet and a gold mark overhead: more than twice the health, harder blows, and double the pay.
脚下金色光环，头顶金色标记：生命是普通的两倍多，攻击更狠，赏金翻倍。

;; ---------- the build sites (0490u-sites.js) ----------
Wall site: a tower here stops walkers at its gate
城墙位：建在这里的塔会把步行的敌人拦在门前

Back site: walkers pass it by
后方位：步行的敌人会从旁边走过

High ground: 15% more reach
高地：射程多15%

Build sites
建塔位

A ring of stones holds the road: a tower there stops walkers. A timber deck is behind the line: walkers pass it by. Terraces on a hill see 15% farther.
一圈石头的位置挡在路边：建在那里的塔会拦住步行的敌人。木台在防线后方：步行的敌人会从旁边走过。山上的石台看得远15%。

;; ---------- the answer (0505b-answer.js) ----------
The answer
答案

Take over
接手

Next
下一步

Watch the answer
看答案

Played for you, with a note on every move. Take over whenever you like; no stars.
替你打一遍，每一步都有说明。随时可以接手；不给星。

The battle played for you, step by step, with a note on every move.
替你把这场仗打一遍，一步一步来，每一步都有说明。

Take over whenever you like. No stars.
随时可以接手。不给星。

The road's own tower, on its golden site.
这条路自己的塔，建在金色塔位上。

Stops them at its gate while the towers round it shoot.
把敌人拦在门前，让周围的塔开火。

Arrows at whatever the wall holds, on foot or in the air.
射击被城墙拦住的敌人，地上的、天上的都行。

Kegs on the crowd the wall holds.
把炸药桶扔向被城墙拦住的人群。

Hauls flyers down where the others can hit them.
把飞行敌人拽下来，让其他塔打得到。

Mends the towers round it, and its bolts go through armor.
修补周围的塔，它的闪电无视护甲。

Dame Aveline holds the road beside the first wall.
艾芙琳女爵在第一道城墙旁守住道路。

near the entry
靠近入口

in the middle of the road
在路中段

near the gate
靠近城门

farther out
更外围

back site
后方位

high ground
高地

wall site
城墙位

The omen: Starfall grows stronger.
预兆：星落变得更强。

Starfall on the crowd.
星落砸向人群。

Mason's oath: every tower mends.
石匠之誓：所有塔都在修复。

Shield slam.
盾击。

The road helps
道路相助

the wisp bloom
精灵花

the hive
蜂巢

the toad
蟾蜍

the bog gas
沼气

the avalanche bell
雪崩钟

the snowman
雪人

the cactus bloom
仙人掌花

the sandworm
沙虫

the lava vent
熔岩喷口

Watching the answer: tap Take over to play.
正在看答案：点“接手”就能自己玩。

Every tower is built. Now it holds.
塔都建好了，接下来就看能不能守住。

Your battle now
现在轮到你了

Play on from here. A battle that began with the answer gives no stars.
从这里接着打。从答案开始的战斗不给星。

The answer holds the road
答案守住了大道

12 of 20 lives left.
剩下12条命（共20条）。

They broke through on wave 3 of 9.
他们在第3波（共9波）突破了防线。

You took over from the answer, so this battle gives no stars.
你从答案手里接过了这场仗，所以这一场不给星。

Watched, not played: no stars and no gems. Now win it yourself.
只是看，不是打：没有星，也没有宝石。现在自己去赢下它。

Play it yourself
自己来打

towers standing
还站着的塔

;; ---------- the new final forms, slower Moonwells (0490v-forms.js) ----------
Fowler's Mortar
罗网臼炮

Shroud Mortar
裹尸网臼炮

Moonlance
月光之矛

Pale Lance
苍白之矛

A net mortar on the roof. Every 3 seconds it throws a weighted net over the flyers in reach and hauls them down to the road for 3 seconds; when nothing flies it throws it over the thickest crowd on foot and holds them where they stand for 1.5 seconds. Its kegs land on whatever the net holds.
窑顶装了一门网炮。每3秒朝射程内的飞行敌人抛出一张带坠石的网，把它们拽到路上3秒；没有飞行敌人时，就把网罩在地面上最密的一群敌人身上，原地按住1.5秒。炸药桶正好砸在被网住的敌人身上。

Slower, heavier bolts, and every 9 seconds it freezes everything in range.
闪电更慢、更重，并且每9秒冻结射程内的一切。

Slower, heavier bolts, and every 5 seconds a lance of moonlight falls on the toughest enemy in reach: 240 magic damage, through armor and through half of any charms.
闪电更慢、更重，并且每5秒有一支月光之矛落在射程内最硬的敌人身上：240魔法伤害，无视护甲，并穿透一半的护符。

Two kegs with every reload, and two nets with every throw.
每次装填两个炸药桶，每次抛网两张。

The lance falls every 3 seconds.
每3秒落下一支矛。

Keep something hitting it all the time, or it mends. Burning keeps it from mending; a Crusher stun or a Winter Star freeze buys time.
要一直有东西在打它，否则它会回血。燃烧能阻止它回血；碾石机的眩晕或凛冬之星的冰冻能拖延时间。

A Powder Kiln or a Wildfire Foundry where the road leaves the dark. They are weak, but there are always more.
在道路离开黑暗的地方放一座火药窑或野火铸炉。它们很弱，但总有更多。

Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and nets reach it.
从你的塔上方飞过：城墙拦不住它。箭、闪电、咒术和网打得到它。

Flies, and breathes fire on the towers it passes over. Arrows, bolts, hexes and nets reach it.
会飞，飞过塔的上空时朝塔喷火。箭、闪电、咒术和网打得到它。

Bone and a little skin. Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and shrouds reach it.
骨头和一点皮。从你的塔上方飞过：城墙拦不住它。箭、闪电、咒术和裹尸布打得到它。

Flies, and breathes grave-fire on the towers it passes over. Arrows, bolts, hexes and shrouds reach it. It never gets up.
会飞，飞过塔的上空时朝塔喷墓火。箭、闪电、咒术和裹尸布打得到它。它倒下后不会再起来。

Caught in the net
被网住了

1.5 s
1.5秒
`);
