/* ================= side stories: the stages after the dawn =================
   Three side stories of three stages each, opened once the dawn has come (Save.data.dead===2), in the living world only:
     I   The Mountain Knocks  (knock1-3, inside the mountain: the broken stair, the lamp halls, the door)
     II  The Salt Road        (salt1-3, the coast: the saltmarsh, wreckers' cove, the lighthouse)
     III The Last City        (city1-3, the king's city: the outer wards, the burning market, the king's keep)
   A side stage is a level like LEVELS's (0490c-sidemaps.js) but kept out of LEVELS, so the five roads keep their numbers everywhere (the save's rows, the
   map's stops, the unlocks). It is named by its id: UI.play('knock1',ti), setupLevel('knock1',...), G.li==='knock1'. LVL(i) finds either kind.
   The save keeps a side stage's stars and crowns by name: Save.data.side[id] = {s:[stars per trial], l:[crowns]} (starsOf, legendOf).
   Within a story the stages open in order (the first trial of the one before won). Each story shows its own three pictures the first time its first
   stage is chosen (SIDE_STORY_*, 0490g-sideart.js; Save.data.sideSeen). */
const ARCS=[
  {id:'knock',name:'The Mountain Knocks',short:'Side story I',col:'#9b7cff',stages:['knock1','knock2','knock3'],
    story:['Some nights the mountain knocked. Tonight it did not stop.',"Gorrath's last kin came down to the road with their banners furled. 'He shut it from the inside,' they said. 'It will not hold.'",'The Quartermaster went up the mountain with them, into the dark, to the door.']},
  {id:'salt',name:'The Salt Road',short:'Side story II',col:'#4fb4cf',stages:['salt1','salt2','salt3'],
    story:['The King\'s Road carried salt as well as grain, down to the sea where the boats came in.','With the horde gone, others came for what was left: black sails from beyond the edge of the world.','Hold the shore, Quartermaster. The lighthouse must not go dark.']},
  {id:'city',name:'The Last City',short:'Side story III',col:'#e6c76e',stages:['city1','city2','city3'],
    story:['Every road in the kingdom ends at one city, and every enemy the kingdom ever had knows it.','They came at it all at once: the sails from the sea, what was left of the horde, and a lord of siege engines who wanted the crown.','The walls will fall. The keep must not.']}];
const SIDE=[],SIDE_BY={};
function sideStage(L){L.side=true;SIDE.push(L);SIDE_BY[L.id]=L;L.arc=ARCS.find(a=>a.stages.includes(L.id));L.n=L.arc.stages.indexOf(L.id);return L}
const LVL=i=>typeof i==='string'?SIDE_BY[i]:LEVELS[i];
const isSide=i=>typeof i==='string';
/* stars and crowns, by number for the five roads and by name for a side stage */
function sideRec(id){const d=Save.data;if(!d.side)d.side={};let r=d.side[id];if(!r){const L=SIDE_BY[id],n=L?L.trials.length:2;r=d.side[id]={s:new Array(n).fill(0),l:new Array(n).fill(0)}}return r}
const starsOf=i=>isSide(i)?sideRec(i).s:Save.data.stars[i];
const legendOf=i=>isSide(i)?sideRec(i).l:Save.data.legend[i];
/* the stories open at the dawn; a stage opens when the one before it was won on its first trial */
const sideOn=()=>!!Save.data&&Save.data.dead===2&&!deadWorld();
const sideAny=()=>sideOn()||!!(Save.data&&Save.data.sideAll&&!deadWorld());
const sideOpen=id=>{if(!sideAny())return false;const L=SIDE_BY[id];if(!L)return false;if(L.n===0||Save.data.sideAll)return true;return starsOf(L.arc.stages[L.n-1])[0]>0};
const sideStars=()=>{let n=0;for(const L of SIDE){const r=Save.data.side&&Save.data.side[L.id];if(r)n+=r.s.reduce((a,b)=>a+b,0)}return n};

/* ---------- the world map: each story has a short road of its own and three stops ----------
   The mountain's three climb its east flank to the door; the coast's run along the beach past the harbour; the city's sit round the castle, the King's
   Keep in the fields to its west. Drawn live over the painted map, only once the stories are open. */
const SIDE_MAP={knock:[[2150,540],[2215,430],[2185,330]],salt:[[860,1172],[1130,1166],[1400,1150]],city:[[214,1120],[640,1055],[190,860]]};
const SIDE_ROAD={knock:[[1990,560],[2080,560],[2150,540],[2215,430],[2185,330]],salt:[[700,1150],[860,1172],[1130,1166],[1400,1150]],city:[[357,1040],[214,1120],[357,1040],[480,1062],[640,1055],[480,1062],[357,1040],[262,1012],[205,945],[190,860]]};
const SIDE_RD={};function sideRoad(id){return SIDE_RD[id]||(SIDE_RD[id]=buildPath(SIDE_ROAD[id]))}
function sideNodes(){const out=[];if(!sideAny())return out;for(const a of ARCS)a.stages.forEach((id,j)=>{const p=SIDE_MAP[a.id][j];out.push({id,arc:a,x:p[0],y:p[1]})});return out}
function sideRoads(c,t,inV){if(!sideNodes().length)return;for(const a of ARCS){const P=sideRoad(a.id);if(!P.pts.some((q,i)=>i%8===0&&inV(q[0],q[1],60)))continue;
  strokeRoad(c,P,30,'rgba(40,30,20,.22)',3);strokeRoad(c,P,25,'#8a6a40');strokeRoad(c,P,18,a.id==='knock'?'#9d93a8':a.id==='salt'?'#efe0b4':'#c9c0b0');c.setLineDash([3,13]);strokeRoad(c,P,3,'rgba(110,70,30,.5)');c.setLineDash([])}}
/* a side stop: like the road's (a locked waystone, a war camp, a keep), with the story's own colour on its pennant */
function sideMark(c,d,t){const won=starsOf(d.id)[0]>0,op=sideOpen(d.id),st=won?2:op?1:0;c.save();c.translate(d.x,d.y);c.scale(1.2,1.2);WMAP.mark(c,10+ARCS.indexOf(d.arc)*3+d.arc.stages.indexOf(d.id),st,won&&starsOf(d.id).every(n=>n>=3),t);
  /* the story's pennant */
  const w=Math.sin(t*2+d.x)*2.5;c.translate(st===0?-16:22,st===2?-58:st===1?-46:-40);line(c,0,0,0,-26,OUT,3);line(c,0,0,0,-26,'#6b4a2e',1.6);poly(c,[0,-26,16+w,-21,0,-15]);fs(c,d.arc.col,OUT,1.4);c.restore()}
