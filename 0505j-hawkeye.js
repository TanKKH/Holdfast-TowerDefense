/* ================= the Hawkeye, a marksman =================
   His arrows find the gaps in plate: they meet only half of it (HAWKEYE.pierce; 04-game.js marks his arrows pierce and scales them by hawkPierce).
   The hawk's claws still meet the whole plate. */
/* a shot every second, 52 an arrow */
const HAWKEYE={pierce:.5,dmg:52,rate:1};
function hawkPierce(e){const a=(e.def.armor||0)*(e.shredT>0?1-e.shredF:1);return 1-a*(1-HAWKEYE.pierce)}
TOWERS.roost.dmg[2]=HAWKEYE.dmg;TOWERS.roost.rate[2]=HAWKEYE.rate;
TOWERS.roost.up[2]='Sees far: a reach of 320. His arrows find the gaps in plate. His hawk stoops on his prey every 1.4 seconds, flyers first: harried, it hits 40% softer and his arrows hit it twice as hard.';
Lang.add(String.raw`Sees far: a reach of 320. His arrows find the gaps in plate. His hawk stoops on his prey every 1.4 seconds, flyers first: harried, it hits 40% softer and his arrows hit it twice as hard.
目光极远：射程 320。他的箭能找到护甲的缝隙。他的猎鹰每 1.4 秒扑向猎物一次，优先飞行单位：被骚扰的敌人攻击减弱 40%，他射向它的箭伤害翻倍。`);
