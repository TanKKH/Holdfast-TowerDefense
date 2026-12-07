/* ================= Credits button in the map's left drawer =================
   a round button like its neighbours (MAP_ICO, MAP_LBL, MAP_SLOT, MAP_ORDER in 0505v-polish.js), placed before Test; opens Cred.open (0495-credits.js) */
MAP_ICO.bCredM=MAP_SVG(`<path d="M8.6 14.2 6.2 21l3-1.5 2 2.5 1.4-6.4z" fill="#2f62ad" stroke="${MAP_INK}" stroke-width="1.3" stroke-linejoin="round"/>`+
  `<path d="M15.4 14.2 17.8 21l-3-1.5-2 2.5-1.4-6.4z" fill="#2f62ad" stroke="${MAP_INK}" stroke-width="1.3" stroke-linejoin="round"/>`+
  `<circle cx="12" cy="9.8" r="7" fill="#c23b36" stroke="${MAP_INK}" stroke-width="1.5"/><circle cx="12" cy="9.8" r="4.9" fill="none" stroke="#ffd0b0" stroke-width=".9" stroke-dasharray="1 1.3"/>`+
  `<path d="M12 6.3l1.05 2.2 2.4.3-1.75 1.65.45 2.4L12 11.7l-2.15 1.15.45-2.4L8.55 8.8l2.4-.3z" fill="#ffd24d" stroke="${MAP_INK}" stroke-width=".8" stroke-linejoin="round"/>`);
MAP_LBL.bCredM='Credits';MAP_SLOT.bCredM='mapSideT';MAP_BTNS.push('bCredM');
MAP_ORDER.mapSideT.splice(MAP_ORDER.mapSideT.indexOf('bTest'),0,'bCredM');
{const bar=document.querySelector('#sSelect .mapTop');
  if(bar&&!$('bCredM')){const b=document.createElement('button');b.className='btn ghost sm';b.id='bCredM';b.textContent='Credits';b.onclick=()=>Cred.open();bar.appendChild(b)}}
