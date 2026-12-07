
/* ================= twins, the engines of the road, the Crown =================
   Every tower has a twin for the same role that does the job the opposite way. The player equips one of each pair on the stage sheet (Save.data.kit, five keys by role);
   ORDER is the five equipped and the build menu reads it. TWIN_ROAD names each twin's road; the sandbox has them all.
   The twins' numbers live here in the originals' shape (names, up, cost, hp, armor, block, range, dmg, rate, top, alt), plus their own keys (troops, archers, threads ...).
   Two roads carry an engine (LEVELS[i].engine) that is not the player's: a tap, a confirming tap on its card, a spot inside its reach, and it fires once for gold. */
const ROLES=[['bastion','muster','Walls'],['roost','gallery','Bows'],['kiln','flail','Powder'],['well','loom','Magic'],['farm','drum','Back line']];
const TWIN_ROAD={muster:0,gallery:1,flail:2,loom:3,drum:4};
const roleOf=k=>ROLES.findIndex(r=>r[0]===k||r[1]===k);
const twinOf=k=>{const r=ROLES[roleOf(k)];return r?(r[0]===k?r[1]:r[0]):null};
const isTwin=k=>TWIN_ROAD[k]!=null;
/* a twin is opened with stars in the War Room (twinHas, 0505u-warroom.js) */
const twinOpen=k=>!isTwin(k)||(typeof G!=='undefined'&&G.sandbox)||(typeof Save!=='undefined'&&twinHas(plSave(),k));
/* the five towers the build menu offers: the saved kit, with a twin not yet won falling back to the original */
function applyKit(){const kit=(Save.data&&Save.data.kit)||[];ORDER.length=0;ROLES.forEach((r,i)=>{const k=kit[i];ORDER.push(k&&roleOf(k)===i&&twinOpen(k)?k:r[0])})}
/* a trial that bars a tower bars its role: both of the pair */
const barred=k=>{const r=roleOf(k);return G.mod.ban.some(b=>r>=0?roleOf(b)===r:b===k)};

TOWERS.muster={names:['Muster yard','Guild hall',"Knights' chapter"],role:'Sends men to hold the road where you plant the flag',
  desc:'A palisade yard with a flag. Three levies march to wherever you plant the flag on the road, hold one enemy each and fight; when one falls another is mustered in 8 seconds, free. Tap the yard, then Rally, then the road, to move the flag. Only javelins and torches reach the yard itself.',
  up:['','Men-at-arms with shields: tougher by half, and the shields turn javelins.','Three knights in plate, each holding two. Every 10 seconds they charge: everything within 60 of the flag is thrown back.'],
  cost:[80,110,190],hp:[480,660,880],armor:[0,0,0],block:[0,0,0],range:[150,150,150],dmg:[0,0,0],rate:[0,0,0],top:[62,74,84],
  troops:[3,3,3],thp:[130,200,300],tdmg:[14,22,32],trate:[1,1,1],tarmor:[0,.2,.4],tblock:[1,1,2],tspd:[90,100,100],resp:[8,8,8],charge:[0,0,10],hound:[0,0,0],bow:[0,0,0],brange:[0,0,0],volley:[0,0,0]};
/* the Rangers' lodge: two rangers hold the road at the flag like the others, but fight with great longbows (bow, brange) and loose together every volley
   seconds; the knights are the branch that holds the road */
TOWERS.muster.alt={name:"Rangers' lodge",up:'Two rangers with great longbows march to the flag. Each holds one enemy there, but they fight with the bow: each of them shoots whatever comes within 180, flyers too, and every 6 seconds both loose together, arrows that strike twice as hard.',
  troops:2,thp:320,tdmg:32,trate:1.05,tarmor:.25,tspd:100,resp:9,tblock:1,charge:0,hound:0,bow:1,brange:180,volley:6,hp:880,range:150,block:0,armor:0,dmg:0,rate:0};

TOWERS.gallery={names:['Rocket cart','Rocket battery','Dragonfire battery'],role:'Rains arrows on a spot from very far away',
  desc:'A cart with a rack of rocket arrows. The gunner lights the fuses and the rack looses a salvo at the lead enemy; the rockets arc high and fall around that spot a moment later. It reaches farther than any Roost, and it cannot aim at flyers.',
  up:['','A third rocket in every salvo, and it reaches farther.','Four burning rockets a salvo: each leaves the ground burning for 3 seconds, and every third salvo comes down as one rain of fire on a single spot.'],
  cost:[90,120,200],hp:[300,420,560],armor:[0,.1,.1],block:[1,1,1],range:[260,290,320],dmg:[18,24,32],rate:[1.3,1.2,1.1],archers:[2,3,4],spread:[26,26,26],fire:[0,0,1],loft:[0,0,0],pierce:[0,0,0],top:[72,88,104]};
TOWERS.gallery.alt={name:'Great ballista',up:'The battery gives way to one great ballista on a turntable. Every 2.6 seconds it drives a bolt in a straight line at the toughest enemy in reach, and the bolt goes on through: 150 to everything it passes, flyers too, ignoring half their armor.',
  range:340,dmg:150,rate:2.6,archers:1,spread:0,fire:0,loft:0,pierce:1,hp:560,armor:.1};

TOWERS.flail={names:['Delving rig','Deep bore','Earthsplitter'],role:'Splits the road: a crack runs along it and throws up rock',
  desc:"A miners' derrick over a hole, and a great auger. When something comes within reach the auger bites: the ground heaves at the rig's foot, hitting whatever is attacking it, and a crack runs to the road and splits there both ways, as far as the enemies go: rock bursts up under everything on the crack, hurts it and tosses it for a moment. A whole column on the road is hit at once, coming or going. It cannot touch flyers.",
  up:['','A steam bore on a stone floor: a longer crack that hits harder.','An iron drill that reaches the fire below: the crack runs with magma, and everything on it catches fire as it opens.'],
  cost:[110,150,230],hp:[400,500,760],armor:[.15,.2,.25],block:[1,1,1],range:[175,190,205],dmg:[8,16,40],rate:[2.6,2.4,2.2],len:[150,180,210],burn:[0,0,.7],stun:[.35,.35,.35],crush:[0,0,0],top:[80,96,106]};
TOWERS.flail.alt={name:'Crusher',up:'The rig gives way to a stone press and a great stone block. Every 3.6 seconds the block drops: 240 to everything on the ground within 100, stunned for 1.2 seconds and thrown off any tower. There is no crack: it only reaches what comes close, so build it where they will come to it.',
  range:100,dmg:240,rate:3.6,len:0,burn:0,stun:1.2,crush:1,hp:1100,armor:.35};

TOWERS.loom={names:["Witch's hut",'Hex tower','Storm spire'],role:'A witch whose hex grows stronger the longer she holds one enemy',
  desc:"A crooked hut on hen's legs and the witch who keeps it. She holds a hex on one enemy at a time, the toughest in reach: the beam starts thin and green and grows thicker, brighter and harder every moment she keeps it there, eight steps of +35% each, so a big enemy melts while a crowd of small ones wastes her time. Switch targets and it starts again. Her hex ignores armor and reaches flyers. She mends nothing.",
  up:['',"A leaning stone tower with a witch's-hat roof: a quicker hex that reaches farther.",'A storm gathers over the spire while the hex grows. At full strength she calls the lightning down on the target: 140 to everything within 80.'],
  /* she starts on the toughest in reach (aim mode 2). Each step of a held hex adds ramp (35%) of the first tick, so a big enemy held eight steps takes
     3.8 times the first tick; small ones die before it grows, and a switch of target starts it again. The Broom witch keeps 20% a step (her bottles splash) */
  cost:[100,130,210],hp:[230,320,430],armor:[0,0,0],block:[0,0,0],range:[170,185,200],dmg:[6,10,15],rate:[.36,.33,.3],snap:[0,0,140],silk:[0,0,0],fly:[0,0,0],wr:[0,0,0],pot:[0,0,0],ramp:[.35,.35,.35],top:[92,124,140]};
TOWERS.loom.alt={name:'Broom witch',up:'She leaves the tower on her broom and throws her hexes in bottles. Tap the tower, then Send, then any spot within its reach: she flies there and throws at whatever comes within 180. She brews each bottle before she throws it, and it bursts over everything within 40, taking the hex two steps further on each of them: it slows 5% a step, and at full strength turns a ground enemy into a toad for 1.5 seconds.',
  dmg:58,rate:1.9,range:200,snap:0,silk:1,fly:1,wr:180,pot:40,ramp:.2,hp:430};

TOWERS.drum={names:['Drum tower','Signal tower','Hearth beacon'],role:'Everything in earshot reloads faster, sees farther and hits harder',
  desc:'A tall tower with a great drum and a brazier. It never shoots. Every tower in earshot, and your hero, reloads faster, sees farther and now and then lands a critical hit for double damage. A gold note over a tower shows it hears the drum. Build it among the towers, not at the back.',
  up:['','A taller tower: wider earshot, a faster beat.','A hearth fire that mends every tower in its light, puts fires out, and lets nothing in its light be set burning.'],
  cost:[110,140,220],hp:[240,330,440],armor:[0,0,0],block:[0,0,0],range:[190,215,240],dmg:[0,0,0],rate:[0,0,0],boost:[.1,.12,.15],haste:[.2,.3,.4],crit:[.1,.12,.15],heal:[0,0,12],hero:[0,0,0],volley:[0,0,0],top:[80,96,110]};
TOWERS.drum.alt={name:'War drum',up:'Criticals one hit in three, the hero in earshot hits 30% harder, and when a wave begins everything in earshot looses at once.',
  range:240,boost:.15,haste:.4,crit:.35,heal:0,hero:.3,volley:1,hp:440};

/* the Almanac and the unlocks know them, in pairs; the Toll gate stays at the end */
TOWER_KEYS.length=0;TOWER_KEYS.push('bastion','muster','roost','gallery','kiln','flail','well','loom','farm','drum','gate');

/* ----- the engines of the road: something in the scenery that sells one shot at a time ----- */
const ENGINE={
  barge:{name:'Powder barge',owner:"the powder-merchant's barge",shot:'Broadside',price:90,reload:5,r:240,lit:120,h:60,
    what:'A flat barge moored on the river, with three brass mortars and a crew who sell a broadside: three shells a second apart on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire in a battle.',
    tell:"The powder-merchant's barge is moored on the river. Tap it to hire a broadside.",dname:'Drowned barge',dwhat:'Half under the water, hull green with weed. The crew drowned long ago and still take gold: three shells of corpse-fire on the spot you choose, 110 each within 70, ground only. The price rises by half with every hire.'},
  treb:{name:'Clan trebuchet',owner:"the mountain clan's trebuchet",shot:'Boulder',price:120,reload:7,r:230,lit:110,h:80,
    what:'A timber engine on the crag, wound by three of the clan. For gold it throws a boulder cut from the glacier: 260 where it lands within 60, and then it rolls 200 paces on down the road toward your gate, hitting everything it meets for 90 and throwing them back. It smashes a toll bar or a palisade in its way. The price rises by half with every hire.',
    tell:"The clan's trebuchet stands on the crag. Tap it to hire a boulder.",dname:'Gallows engine',dwhat:'The frame is a gibbet and the counterweight a cage of bones. For gold it throws a burning cage of skulls: 260 where it lands within 60, then it rolls on down the road as a ball of skulls, hitting everything it meets for 90 and throwing them back. The price rises by half with every hire.'}
};
LV('vale').engine={kind:'barge',x:500,y:450};
LV('frost').engine={kind:'treb',x:1205,y:320};

/* ----- the Crown: after the Caldera is won, one level-3 tower a battle may be crowned ----- */
const CROWN={cost:250,hp:1.4,dmg:1.2,range:1.1};
const CROWN_TEXT={
  bastion:{a:'The shockwave comes every 4 seconds.',b:'Holds 9 and mends twice as fast.'},
  roost:{a:'The hawk stoops twice as often.',b:'Six arrows at once.'},
  kiln:{a:'The fire burns twice as long.',b:'Two shells with every reload.'},
  well:{a:'Freezes every 6 seconds.',b:'Mends 45 a second and shields whatever it mends for a moment.'},
  farm:{a:'Interest 20%, up to 400.',b:'Tripled after a wave with no tower lost.'},
  gate:{a:'Everyone pays five times over.',b:'Kills within reach pay 120% more.'},
  muster:{a:'Five knights.',b:'Three rangers.'},
  gallery:{a:'Six rockets in every salvo.',b:'Bolts ignore armor altogether.'},
  flail:{a:'Bites twice: a second crack follows half a second later.',b:'Stuns for 2 seconds.'},
  loom:{a:'The lightning comes at six steps.',b:'Toads for 3 seconds.'},
  drum:{a:'Mends 24 a second.',b:'Criticals one hit in two.'}
};
