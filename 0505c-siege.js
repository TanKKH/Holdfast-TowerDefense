/* ================= a boss's blow on a tower, the Powder barge, the Ironhold's gate =================
   Nothing here draws rand(). */

/* ---------- a boss's blow on a tower ----------
   A boss's blow on a tower (not on a hero or a soldier: 0490m-combat.js has those) is BOSS_WALL.k times as heavy, so a boss left alone at a Spiked
   Ironhold breaks it in about a quarter of a minute and a Thunder Keep in about half, unless it is mended, repaired or the boss falls first.
   At x1 no boss on the five roads could bring a tower down. */
const BOSS_WALL={k:2.2};
{const h0=hurtTower;hurtTower=function(t,amt,src,kind){
  if(!src||!src.def||!src.def.boss||!t||t.hero||kind||t.dead||t.type==='gate')return h0.apply(this,arguments);
  return h0.call(this,t,amt*BOSS_WALL.k,src,kind)}}

/* ---------- the Powder barge: bigger, and it reaches farther ----------
   Drawn BARGE.k larger (its card's tap area and reload bar too); its broadside reaches BARGE.r from its mooring by the Vale's bridge. */
const BARGE={k:1.6,r:340};
ENGINE.barge.r=BARGE.r;ENGINE.barge.h=Math.round(60*BARGE.k);
{const d0=drawEngine;drawEngine=function(c,E,t){if(E.kind!=='barge')return d0(c,E,t);c.save();c.translate(E.x,E.y);c.scale(BARGE.k,BARGE.k);c.translate(-E.x,-E.y);d0(c,E,t);c.restore()}}
{const a0=engineAt;engineAt=function(x,y){const E=G.engine;if(!E||E.demo||E.kind!=='barge')return a0(x,y);return Math.abs(x-E.x)<46*BARGE.k*Math.min(UIZ,1.4)&&y>E.y-E.def.h-20&&y<E.y+24*BARGE.k}}

/* ---------- the Ironhold ----------
   IRONHOLD.held: its blow strikes only the enemies it holds at its gate, as its card says; a crowd that walks past a full gate is the Kiln's.
   Striking every walker in reach made it a wall and a Kiln at once, and Ironholds with Roosts alone won every road. */
const IRONHOLD={held:true};

/* ---------- Chinese for the answer's new captions (0505b-answer.js); same table as 0491-0494 ---------- */
Lang.add(String.raw`
Repair the ruin
修复废墟

Talent
天赋

on the toll site
在收费塔位上

far from the road
远离道路

hired on the crowd.
已雇来轰击人群。

The road's own tower, on its golden site: the masons repair its ruin.
这条路自己的塔，在金色塔位上：工匠们把它从废墟里修起来。

Its men hold the road at the flag while the towers round it shoot.
它的士兵在旗帜处守住道路，让周围的塔开火。

Rockets from far off on the crowd the wall holds.
从远处把火箭射向被城墙拦住的人群。

A crack down the road under the crowd the wall holds.
沿着道路裂开一道地缝，正好在被城墙拦住的人群脚下。

A hex on the toughest enemy in reach, flyers too.
把咒术套在射程内最强的敌人身上，飞行的也行。

Pays a purse every wave, where nothing on the road can reach it.
每一波都发一袋钱，建在路上的敌人够不着的地方。

Every tower in earshot reloads faster and hits harder.
听得见鼓声的每座塔都装填更快、打得更狠。

Everyone on foot stops and pays as they pass.
每个步行经过的敌人都要停下来交钱。
`);
Lang.add(String.raw`
On this road the answer plays the
这条路上，答案改用

, not the
，不用
`);
