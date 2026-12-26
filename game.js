const species = [
  { id:'chispa', name:'CHISPA', kind:'CHISPA', emoji:'⚡', type:'ember', desc:'Un pequeño gremlin de bobina. Se alimenta de corriente y chisporrotea cuando se emociona.', hp:42, power:12, move:'Descarga de bujía', move2:'Cortocircuito', color:'#ffad72' },
  { id:'burbuja', name:'BURBUJA', kind:'HIDRO', emoji:'🐟', type:'tide', desc:'Un pececito de radiador que vive en charcos de anticongelante. Es más valiente de lo que parece.', hp:48, power:10, move:'Chorro a presión', move2:'Marea alta', color:'#90d8dc' },
  { id:'musgo', name:'MUSGO', kind:'BROTE', emoji:'🌱', type:'moss', desc:'Una criatura tranquila que anida en filtros de aire olvidados. Huele a tierra mojada.', hp:52, power:9, move:'Latigazo de liana', move2:'Raíces férreas', color:'#c0dc81' },
  { id:'tuerca', name:'TUERCA', kind:'METAL', emoji:'⚙️', type:'metal', desc:'Una bola de rodamientos con patas. Nadie sabe cómo se mueve. Ni siquiera ella.', hp:46, power:11, move:'Golpe de pistón', move2:'Lluvia de tuercas', color:'#d1c18e' },
];
const defaultState = { coins:1240, bolts:8, view:'garage', jobNumber:48, completed:0, dailyDone:false, tasks:[false,false,false], diagnosed:[false,false,false], crew:['chispa'], owned:['chispa'], discovered:['chispa'], expeditionCount:0, sound:false, rankXP:240 };
let state;
try {
  const saved = JSON.parse(localStorage.getItem('taller-salvaje-save') || '{}');
  state = {...defaultState, ...saved};
  state.crew = Array.isArray(saved.crew) && saved.crew.length ? [...new Set(saved.crew.filter(id=>species.some(s=>s.id===id)))].slice(0,3) : ['chispa'];
  state.owned = [...new Set([...(Array.isArray(saved.owned) ? saved.owned : state.crew), ...state.crew])].filter(id=>species.some(s=>s.id===id));
  state.discovered = [...new Set([...(Array.isArray(saved.discovered) ? saved.discovered : []), ...state.owned])].filter(id=>species.some(s=>s.id===id));
  state.tasks = Array.isArray(state.tasks) && state.tasks.length===3 ? state.tasks.map(Boolean) : [...defaultState.tasks];
  state.diagnosed = Array.isArray(state.diagnosed) && state.diagnosed.length===3 ? state.diagnosed.map(Boolean) : [...defaultState.diagnosed];
  state.view = ['garage','wilds','collection'].includes(state.view) ? state.view : 'garage';
  state.coins = Number.isFinite(state.coins) ? Math.max(0,state.coins) : defaultState.coins;
  state.bolts = Number.isFinite(state.bolts) ? Math.max(0,state.bolts) : defaultState.bolts;
} catch { state={...defaultState, crew:[...defaultState.crew], owned:[...defaultState.owned], discovered:[...defaultState.discovered], tasks:[...defaultState.tasks], diagnosed:[...defaultState.diagnosed]}; }
const initialJobCardMarkup = document.getElementById('job-card').innerHTML;
let currentEncounter = null;
let battle = null;
let toastTimer;
const taskData = [
  { icon:'⌁', name:'Bujías de encendido', clue:'Una bujía está carbonizada y falla al acelerar.', cost:1, part:'Bujía', skill:'electricidad' },
  { icon:'◉', name:'Filtro de aire', clue:'El filtro está saturado de polvo y hojas secas.', cost:1, part:'Filtro', skill:'motor' },
  { icon:'⚙', name:'Correa auxiliar', clue:'La correa está cuarteada y patina en frío.', cost:2, part:'Correa', skill:'transmisión' },
];
function save(){ localStorage.setItem('taller-salvaje-save', JSON.stringify(state)); }
function getSpecies(id){ return species.find(s=>s.id===id)||species[0]; }
function num(n){ return n.toLocaleString('es-ES'); }
function notify(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300);}
function renderCommon(){
  document.getElementById('coins').textContent=num(state.coins);
  document.getElementById('bolts').textContent=state.bolts;
  document.getElementById('daily-progress-bar').style.width=state.dailyDone?'100%':'0%';
  document.getElementById('daily-progress-text').textContent=state.dailyDone?'1 / 1 TRABAJO':'0 / 1 TRABAJO';
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===state.view));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${state.view}`));
  const labels={garage:'TU TALLER',wilds:'RUTA SALVAJE',collection:'GARAJE-DEX'};
  document.getElementById('crumb-current').textContent=labels[state.view];
  const rank=3+Math.floor(state.rankXP/500), xp=state.rankXP%500;
  const season=document.querySelector('.season-card');
  if(season){season.querySelector('.season-card small strong').textContent=rank;season.querySelector('.season-progress span').style.width=`${xp/5}%`;season.querySelector('small:last-child').innerHTML=`Rango <strong>${rank}</strong> · ${xp} / 500 XP`;}
}
function renderJob(){
 const completed=state.tasks.every(Boolean);
 const card=document.getElementById('job-card');
 if(state.jobNumber===0){ card.classList.add('job-finished'); }
 const n=String(state.jobNumber||48).padStart(4,'0');
 document.querySelector('.job-kicker b').textContent=`#${n}`;
 if(state.jobNumber===0){
   card.innerHTML=`<div class="job-topline"><div class="job-kicker"><span class="job-dot"></span> ORDEN DE TRABAJO <b>LISTA</b></div><div class="job-status"><span></span> REPARACIÓN COMPLETADA</div></div><div class="job-summary completed-summary"><div class="eyebrow">EL RAYO GT VUELVE A RUGIR</div><h2>¡Trabajo impecable!</h2><p>Don Teo ya está dando una vuelta a la manzana. El taller huele a victoria y a aceite nuevo.</p><div class="job-footer"><div class="reward"><span class="reward-icon">◈</span><span><b>+320</b><small>CRÉDITOS GANADOS</small></span></div><div class="reward xp-reward"><span class="reward-icon">⚙</span><span><b>+4</b><small>TORNILLOS</small></span></div><button class="text-button" id="new-job">ACEPTAR OTRO TRABAJO <span>↗</span></button></div></div>`;
   document.getElementById('new-job').onclick=()=>{state.jobNumber=49+state.completed;state.tasks=[false,false,false];state.diagnosed=[false,false,false];const card=document.getElementById('job-card');card.classList.remove('job-finished');card.innerHTML=initialJobCardMarkup;save();render();notify('Nueva orden recibida. ¡A trabajar!');};
 } else {
   document.querySelector('.job-status').innerHTML='<span></span> EN PROCESO';
   document.querySelector('.job-status').style.color=completed?'#718554':'';
 }
 const list=document.getElementById('repair-list');
 list.innerHTML=taskData.map((t,i)=>{
   const done=state.tasks[i], diagnosed=state.diagnosed[i];
   const label=done?'REPARADO':diagnosed?'REPARAR':'INSPECCIONAR';
   const desc=done?`Pieza nueva instalada · <strong>LISTO</strong>`:diagnosed?`${t.clue} · <strong>${t.cost} ${t.cost===1?'TORNILLO':'TORNILLOS'}</strong>`:'Busca la causa del problema · inspección gratis';
   return `<div class="repair-row ${done?'done':''}"><div class="repair-icon">${done?'✓':t.icon}</div><div class="repair-info"><b>${t.name}</b><small>${desc}</small></div><button class="repair-action" data-task="${i}" ${done?'disabled':''}>${label}</button></div>`;
 }).join('');
 list.querySelectorAll('[data-task]').forEach(b=>b.addEventListener('click',()=>taskAction(+b.dataset.task)));
 const count=state.tasks.filter(Boolean).length;
 document.getElementById('task-counter').textContent=`${count} / 3 LISTO`;
 const finish=document.getElementById('finish-job');
 finish.disabled=!completed||state.jobNumber===0;
 document.getElementById('finish-hint').innerHTML=state.jobNumber===0?'<span>✓</span> El cliente quedó feliz.':completed?'<span>✓</span> Todo funciona. ¡Entrega el coche!':'<span>ⓘ</span> Inspecciona cada sistema y repara las fallas.';
 finish.onclick=finishJob;
 const customerTip=document.getElementById('customer-tip');
  if(customerTip) customerTip.onclick=()=>notify('Nota de Don Teo: «El ruido aparece al acelerar y a veces huele a gasolina.»');
}
function taskAction(i){
 if(!state.diagnosed[i]){state.diagnosed[i]=true;notify(`Falla encontrada: ${taskData[i].clue}`);}
 else if(state.bolts<taskData[i].cost){notify('Te faltan tornillos. Sal a explorar o vuelve después.');}
 else {state.bolts-=taskData[i].cost;state.tasks[i]=true;notify(`${taskData[i].part} reemplazada. ¡Buen trabajo!`);}
 save();renderJob();renderCommon();
}
function finishJob(){if(!state.tasks.every(Boolean))return;state.coins+=320;state.bolts+=4;state.rankXP+=90;state.completed++;state.jobNumber=0;if(!state.dailyDone){state.dailyDone=true;state.coins+=80;notify('¡Trabajo terminado! +320 créditos, +4 tornillos y +80 de encargo diario.');}else notify('¡Trabajo terminado! +320 créditos y +4 tornillos.');save();render();}
function renderCrew(){
  const level=1+Math.floor(state.completed/2);
  document.getElementById('crew-card').innerHTML=state.crew.map((id,index)=>{const s=getSpecies(id);return `<button class="crew-member ${index===0?'crew-active':''}" data-activate="${id}" aria-label="${index===0?'Compañero activo':'Activar a '+s.name}"><span class="creature-portrait ${s.type}">${s.emoji}</span><span class="creature-meta"><b>${s.name}</b><small>NVL. ${level} · ${index===0?'En combate':'En reserva'}</small></span><span class="type-pill">${s.kind}</span><span class="crew-stats">♥ ${s.hp}　✦ ${s.power}</span></button>`;}).join('');
  document.querySelectorAll('[data-activate]').forEach(button=>button.onclick=()=>activateCreature(button.dataset.activate));
}
function activateCreature(id){if(!state.crew.includes(id)||state.crew[0]===id)return;state.crew=[id,...state.crew.filter(member=>member!==id)];save();render();notify(`${getSpecies(id).name} pasa al frente del equipo.`);}
function manageCreature(id,action){
  if(action==='add'&&state.owned.includes(id)&&!state.crew.includes(id)&&state.crew.length<3)state.crew.push(id);
  if(action==='activate')activateCreature(id);
  if(action==='remove'&&state.crew.includes(id)&&state.crew.length>1)state.crew=state.crew.filter(member=>member!==id);
  save();render();
  if(action!=='activate')notify(action==='remove'?'Compañero retirado al garaje-dex.':`${getSpecies(id).name} se une al equipo.`);
}
function renderWilds(){
 const view=document.getElementById('view-wilds');
 const s=currentEncounter?getSpecies(currentEncounter):null;
 view.innerHTML=`<div class="page-head"><div><div class="eyebrow"><span class="live-dot"></span> KM 07 · CAMINO AL DESGUACE</div><h1>RUTA <em>SALVAJE.</em></h1><p>Explora el valle. Entre motores oxidados se esconden compañeros increíbles.</p></div><button class="back-home" data-goto="garage">← VOLVER AL TALLER</button></div><div class="explore-layout"><div class="wild-map"><div class="map-bg"></div><div class="map-topnote">✳ MAPA DEL VALLE · ZONA SEGURA</div><div class="map-road"></div><div class="map-label l1">PUEBLO<br>DEL PISTÓN</div><div class="map-label l2">DESGUACE<br>LA TUERCA</div><div class="map-label l3">BOSQUE DE LOS<br>RADIADORES</div><div class="map-node home">⌂</div><div class="map-caption">TU TALLER</div><div class="map-node active-node">${s?s.emoji:'?'}</div><div class="map-caption active-caption">${s?'¡ENCUENTRO!':'RUMORES'}</div><div class="map-node locked">▣</div></div><div class="encounter-card"><div class="eyebrow">${s?'CRIATURA SALVAJE':'PUNTO DE INTERÉS'}</div><div class="encounter-art"><span class="encounter-emoji">${s?s.emoji:'🔎'}</span></div><h2>${s?s.name:'El desguace'}</h2><p class="creature-desc">${s?s.desc:'Un montón de chatarra, neumáticos viejos y… ¿eso acaba de moverse? Explora para encontrar criaturas.'}</p>${s?`<div class="creature-level"><span>NVL. 2 · ${s.kind}</span><span>♥ ${s.hp} / ${s.hp}</span></div><div class="healthbar"><span style="width:100%"></span></div>`:''}<div class="encounter-buttons">${s?`<button class="primary" id="start-battle">⚔ DESAFIAR</button><button id="leave-encounter">↩ SEGUIR RUTA</button>`:`<button class="primary" id="explore">⌕ BUSCAR EN EL DESGUACE</button><button id="field-notes">✎ NOTAS DE CAMPO</button>`}</div><div class="explore-stats"><span>CRIATURAS VISTAS</span><b>${state.discovered.length} / ${species.length}</b></div></div></div>`;
 view.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));
 const explore=document.getElementById('explore');if(explore)explore.onclick=exploreRoute;
 const start=document.getElementById('start-battle');if(start)start.onclick=()=>openBattle(s.id);
 const leave=document.getElementById('leave-encounter');if(leave)leave.onclick=()=>{currentEncounter=null;renderWilds();notify('Seguiste la ruta. ¡Aún queda mucho por descubrir!');};
 const notes=document.getElementById('field-notes');if(notes)notes.onclick=()=>notify('Apunte: busca huellas cerca de las ruedas apiladas.');
}
function exploreRoute(){state.expeditionCount++;const pool=species.filter(s=>s.id!=='chispa');const found=pool[Math.floor(Math.random()*pool.length)];const salvage=1+Math.floor(Math.random()*3);state.bolts+=salvage;currentEncounter=found.id;if(!state.discovered.includes(found.id))state.discovered.push(found.id);save();renderCommon();renderWilds();notify(`¡Te topaste con ${found.name}! Encontraste ${salvage} ${salvage===1?'tornillo':'tornillos'}.`);}
function renderCollection(){
  const view=document.getElementById('view-collection');
  view.innerHTML=`<div class="page-head"><div><div class="eyebrow">CRIATURAS, MOTORES Y MISTERIOS</div><h1>GARAJE-<em>DEX.</em></h1><p>Conoce a las criaturas que habitan el Valle del Motor. Algunas serán tus mejores mecánicas.</p></div><button class="back-home" data-goto="garage">← VOLVER AL TALLER</button></div><div class="collection-intro"><div><h2>Tu banda de <em>chatarra.</em></h2><p>Hasta 3 compañeros en el equipo. El primero luchará a tu lado.</p></div><div class="collection-count"><b>${state.discovered.length}<span>/${species.length}</span></b><small>DESCUBIERTAS</small></div></div><div class="creature-grid">${species.map(s=>{const known=state.discovered.includes(s.id),owned=state.owned.includes(s.id),inTeam=state.crew.includes(s.id),active=state.crew[0]===s.id;let action='';if(owned){action=inTeam?`<div class="dex-actions"><button data-creature-action="${active?'active':'activate'}" data-creature="${s.id}" ${active?'disabled':''}>${active?'EN COMBATE':'PONER AL FRENTE'}</button><button class="dex-remove" data-creature-action="remove" data-creature="${s.id}" ${state.crew.length<2?'disabled':''}>RETIRAR</button></div>`:`<div class="dex-actions"><button data-creature-action="${state.crew.length<3?'add':'full'}" data-creature="${s.id}" ${state.crew.length>=3?'disabled':''}>${state.crew.length<3?'AÑADIR AL EQUIPO':'EQUIPO LLENO'}</button></div>`;}return `<article class="dex-card ${known?'active-dex':'unknown'}"><span class="caught-badge">${owned?(inTeam?(active?'EN COMBATE':'EN EQUIPO'):'CAPTURADA'):known?'VISTA':'???'}</span><div class="dex-art"><span class="dex-emoji">${known?s.emoji:'?'}</span></div><h3>${known?s.name:'CRIATURA ???'}</h3><p class="dex-description">${known?s.desc:'Aún no has encontrado esta criatura. Sal a explorar para añadirla al garaje-dex.'}</p><span class="dex-tag ${known?s.type:'unknown'}">${known?s.kind:'DESCONOCIDO'}</span><div class="dex-stats"><span>♥ VITALIDAD <b>${known?s.hp:'??'}</b></span><span>✦ POTENCIA <b>${known?s.power:'??'}</b></span></div>${action}</article>`;}).join('')}</div>`;
  view.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));
  view.querySelectorAll('[data-creature-action]').forEach(b=>b.onclick=()=>{if(b.dataset.creatureAction!=='active'&&b.dataset.creatureAction!=='full')manageCreature(b.dataset.creature,b.dataset.creatureAction);});
}
function go(view){state.view=view;save();render();}
function render(){renderCommon();renderJob();renderCrew();renderWilds();renderCollection();}

function openBattle(id){const s=getSpecies(id);battle={enemyId:id,enemyHP:s.hp,playerHP:getSpecies(state.crew[0]||'chispa').hp,playerMax:getSpecies(state.crew[0]||'chispa').hp,turn:'player',ended:false,log:`¡Un ${s.name} salvaje aparece! ¿Qué hará ${getSpecies(state.crew[0]||'chispa').name}?`};drawBattle();document.getElementById('modal-backdrop').classList.add('open');}
function drawBattle(){const own=getSpecies(state.crew[0]||'chispa'),enemy=getSpecies(battle.enemyId),pct=Math.max(0,battle.enemyHP/enemy.hp*100),ppct=Math.max(0,battle.playerHP/battle.playerMax*100);const modal=document.getElementById('modal');modal.innerHTML=`<button class="modal-close" id="close-modal" aria-label="Cerrar">×</button><div class="battle-header"><div><div class="eyebrow">ENCUENTRO SALVAJE · KM 07</div><h2>¡Duelo de <em>motores!</em></h2></div><span class="type-pill ${enemy.type}">${enemy.kind}</span></div><div class="battle-arena"><div class="battle-creature enemy"><span class="battle-emoji">${enemy.emoji}</span><strong>${enemy.name}</strong><small>NVL. 2 · ♥ ${Math.max(0,battle.enemyHP)} / ${enemy.hp}</small><div class="battle-hp"><span style="width:${pct}%"></span></div></div><div class="battle-creature"><span class="battle-emoji">${own.emoji}</span><strong>${own.name}</strong><small>TU COMPAÑERO · ♥ ${Math.max(0,battle.playerHP)} / ${battle.playerMax}</small><div class="battle-hp"><span style="width:${ppct}%"></span></div></div></div><div class="battle-log" id="battle-log">${battle.log}</div><div class="battle-controls">${battle.ended?`<button class="modal-action" id="battle-done">CONTINUAR →</button>`:`<div class="battle-actions"><button data-move="1" ${battle.turn!=='player'?'disabled':''}><span class="move-type">${own.kind}</span><b>${own.move}</b><small>Un golpe preciso · potencia ${own.power}</small></button><button data-move="2" ${battle.turn!=='player'?'disabled':''}><span class="move-type">${own.kind}</span><b>${own.move2}</b><small>Movimiento especial · potencia ${Math.round(own.power*1.3)}</small></button></div><button class="modal-action" id="capture-device" ${battle.turn!=='player'?'disabled':''}>⌁ USAR IMÁN DE CAPTURA · 1 TORNILLO</button>`}</div>`;
 document.getElementById('close-modal').onclick=closeBattle;
 modal.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>playerAttack(+b.dataset.move));
 const cap=document.getElementById('capture-device');if(cap)cap.onclick=captureTry;
 const done=document.getElementById('battle-done');if(done)done.onclick=()=>{closeBattle();render();};
}
function playerAttack(move){if(!battle||battle.ended||battle.turn!=='player')return;const own=getSpecies(state.crew[0]||'chispa'),enemy=getSpecies(battle.enemyId);const base=move===1?own.power:Math.round(own.power*1.3);const damage=base+Math.floor(Math.random()*5);battle.enemyHP=Math.max(0,battle.enemyHP-damage);if(battle.enemyHP===0){battle.ended=true;battle.log=`¡${own.move} hace ${damage} de daño! ${enemy.name} está agotado y se esconde entre la chatarra. Has ganado +35 créditos.`;state.coins+=35;save();drawBattle();return;}battle.log=`¡${own[move===1?'move':'move2']} hace ${damage} de daño!`;battle.turn='enemy';drawBattle();setTimeout(enemyTurn,700);}
function enemyTurn(){if(!battle||battle.ended)return;const enemy=getSpecies(battle.enemyId),damage=5+Math.floor(Math.random()*8);battle.playerHP=Math.max(0,battle.playerHP-damage);if(!battle.playerHP){battle.ended=true;battle.log=`${enemy.name} te gana por velocidad. ${getSpecies(state.crew[0]||'chispa').name} necesita un descanso. ¡Vuelve a intentarlo!`;drawBattle();return;}battle.log=`${enemy.name} contraataca con ${enemy.move}. ${damage} de daño. ¡Tu turno!`;battle.turn='player';drawBattle();}
function captureTry(){if(!battle||battle.ended)return;if(state.bolts<1){battle.log='No tienes tornillos para alimentar el imán de captura.';drawBattle();return;}state.bolts--;const enemy=getSpecies(battle.enemyId);const chance=battle.enemyHP/enemy.hp<.38?.82:.32;save();if(Math.random()<chance){battle.ended=true;const first=!state.owned.includes(enemy.id);if(!state.discovered.includes(enemy.id))state.discovered.push(enemy.id);if(first)state.owned.push(enemy.id);const joined=first&&state.crew.length<3;if(joined)state.crew.push(enemy.id);state.coins+=first?20:5;battle.log=first?`¡Clic! ${enemy.name} queda en tu garaje-dex. ${joined?'Se une al equipo':'Tu equipo está lleno; espera en la reserva'}. +20 créditos.`:`¡Clic! ${enemy.name} ya estaba en tu garaje-dex. Recuperas piezas por +5 créditos.`;save();drawBattle();return;}battle.log='El imán chisporrotea, pero la criatura se escapa. ¡Debilítala un poco más!';battle.turn='enemy';drawBattle();setTimeout(enemyTurn,700);}
function closeBattle(){document.getElementById('modal-backdrop').classList.remove('open');battle=null;render();}
document.getElementById('modal-backdrop').addEventListener('click',e=>{if(e.target.id==='modal-backdrop')closeBattle();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('modal-backdrop').classList.contains('open'))closeBattle();});
document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>go(b.dataset.view));document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));
document.getElementById('sound-toggle').onclick=()=>{state.sound=!state.sound;document.querySelector('#sound-toggle b').textContent=state.sound?'ON':'OFF';save();notify(state.sound?'Sonido activado.':'Sonido desactivado.');};
render();
