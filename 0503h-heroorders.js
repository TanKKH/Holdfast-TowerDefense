/* ================= heroes you play: their orders =================
   Hero actions as orders of the beats (0500-beats.js): carried out at once alone and written to the chronicle, or queued for their beat online or in
   a replay. An enemy is named by its number (e.uid, given in mkEnemy, 0486h). */
ORDERS.hq=o=>!!heroQuick(o.x,o.y);
ORDERS.hr=o=>!!heroPaid();
ORDERS.hfocus=o=>{const e=G.enemies.find(e=>e.uid===o.u);return !!(e&&heroFocus(e))};
ORDERS.hlead=o=>!!heroLead(o.x,o.y);
simWrap('heroQuick',(x,y)=>({k:'hq',x:x==null?null:x,y:y==null?null:y}));
simWrap('heroPaid',()=>({k:'hr'}));
simWrap('heroFocus',e=>e&&e.uid!=null?{k:'hfocus',u:e.uid}:null);
simWrap('heroLead',(x,y)=>({k:'hlead',x,y}));
