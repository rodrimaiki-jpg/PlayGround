/* ============================================================
   TALLER SALVAJE v2 — RPG pixel de taller y criaturas
   ============================================================ */
'use strict';

const T=16, VIEW_W=240, VIEW_H=160, SAVE_KEY='taller-salvaje-save';
const DIRS={up:{dx:0,dy:-1},down:{dx:0,dy:1},left:{dx:-1,dy:0},right:{dx:1,dy:0}};
const OPP={up:'down',down:'up',left:'right',right:'left'};

/* ---------- species ---------- */
const species=[
  { id:'chispa', name:'CHISPA', kind:'CHISPA', type:'ember', color:'#ffad72', hp:42, power:12, move:'Descarga de bujía', move2:'Cortocircuito', desc:'Un pequeño gremlin de bobina. Se alimenta de corriente y chisporrotea cuando se emociona.' },
  { id:'burbuja', name:'BURBUJA', kind:'HIDRO', type:'tide', color:'#90d8dc', hp:48, power:10, move:'Chorro a presión', move2:'Marea alta', desc:'Un pececito de radiador que vive en charcos de anticongelante. Es más valiente de lo que parece.' },
  { id:'musgo', name:'MUSGO', kind:'BROTE', type:'moss', color:'#c0dc81', hp:52, power:9, move:'Latigazo de liana', move2:'Raíces férreas', desc:'Una criatura tranquila que anida en filtros de aire olvidados. Huele a tierra mojada.' },
  { id:'tuerca', name:'TUERCA', kind:'METAL', type:'metal', color:'#d1c18e', hp:46, power:11, move:'Golpe de pistón', move2:'Lluvia de tuercas', desc:'Una bola de rodamientos con patas. Nadie sabe cómo se mueve. Ni siquiera ella.' }
];
const SPECIES_BY_ID=Object.fromEntries(species.map(s=>[s.id,s]));
function getSpecies(id){ return SPECIES_BY_ID[id]||species[0]; }

/* ---------- pixel creature sprites (16x16) ---------- */
const SPRITE_MATRIX={
  chispa:[
    '................',
    '...yy......yy...',
    '..yyyy....yyyy..',
    '..yyyyyyyyyyyy..',
    '.yyyyyyyyyyyyyy.',
    '.yykkyyyyyykkyy.',
    '.yykkyyyyyykkyy.',
    '.yrryyyyyyyyrry.',
    '.yyyyyykkkyyyyy.',
    '..yyyyyyyyyyyy..',
    '...dyyyyyyyyd...',
    '..dyyyyyyyyyyd..',
    '..dyyyyyyyyyyd..',
    '...yy.yyyy.yy...',
    '...yy.yyyy.yy...',
    '....o..oo.......'
  ],
  burbuja:[
    '................',
    '................',
    '.....bbbb.......',
    '...bbllllbb..dd.',
    '..bllllllllbbddd',
    '.bllllllllllbbdd',
    '.bllkklllllllbb.',
    'bllkwwkllllllbb.',
    'bbllkkllllpppbbb',
    '.blllllllllllbb.',
    '..blllllllllbbdd',
    '...bbllllbbb..dd',
    '.....bbbb.......',
    '................',
    '................',
    '................'
  ],
  musgo:[
    '.......gg.......',
    '......gggg..gg..',
    '....gggdgggggg..',
    '...ggg..ddgg....',
    '....gg..dd......',
    '.....ccccc......',
    '....ccccccc.....',
    '...cckccckcc....',
    '...cckccckcc....',
    '...ccpppppcc....',
    '....ccccccc.....',
    '...ccccccccc....',
    '....cc...cc.....',
    '...cccc.cccc....',
    '................',
    '................'
  ],
  tuerca:[
    '...ss..ss..ss...',
    '..ssssssssssss..',
    '.ssssssssssssdd.',
    '.ssssssssssssdd.',
    '..ssssssssssss..',
    '.ssssllllllssss.',
    '.sssllwwwwllsss.',
    '.ssslwwkkwwlsss.',
    '.ssslwwkkwwlsss.',
    '.sssllwwwwllsss.',
    '.ssssllllllssss.',
    '..ssssssssssss..',
    '.ssssssssssssdd.',
    '.ssssssssssssdd.',
    '..ssssssssssss..',
    '...ss..ss..ss...'
  ]
};
const SPRITE_PALETTE={
  chispa:{y:'#f8d838',d:'#d09820',k:'#201818',r:'#e85038',o:'#f89838'},
  burbuja:{b:'#48b0e8',d:'#2070b0',l:'#98e0f8',w:'#ffffff',k:'#182030',p:'#f08098'},
  musgo:{g:'#78c850',d:'#3c8838',c:'#f0e4b8',k:'#203020',p:'#e87870'},
  tuerca:{s:'#b0b8c0',d:'#687078',l:'#dce4ec',w:'#ffffff',k:'#181c22'}
};
const MAGNET_MATRIX=[
  '..ll......ll....',
  '..ll......ll....',
  '..rr......rr....',
  '..rr......rr....',
  '..rr......rr....',
  '..rr......rr....',
  '..rr......rr....',
  '..rr......rr....',
  '..rrrr..rrrr....',
  '..rrrrrrrrrr....',
  '...rrrrrrrr.....',
  '....rrrrrr......',
  '.....rrrr.......',
  '......rr........',
  '................',
  '................'
];
const MAGNET_PALETTE={r:'#e85038',l:'#dfe8f0'};

function drawMatrix(g,rows,pal,ox,oy,scale=1,flip=false){
  const width=rows[0].length;
  for(let y=0;y<rows.length;y++){
    const row=rows[y];
    for(let x=0;x<row.length;x++){
      const c=row[x];
      if(c==='.'||c===' ') continue;
      const col=pal[c];
      if(!col) continue;
      g.fillStyle=col;
      const dx=flip?ox+(width-1-x)*scale:ox+x*scale;
      g.fillRect(dx,oy+y*scale,scale,scale);
    }
  }
}
const spriteURLCache={};
function spriteURL(id){
  if(spriteURLCache[id]) return spriteURLCache[id];
  const c=document.createElement('canvas'); c.width=16; c.height=16;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
  drawMatrix(g,SPRITE_MATRIX[id]||SPRITE_MATRIX.chispa,SPRITE_PALETTE[id]||SPRITE_PALETTE.chispa,0,0,1);
  spriteURLCache[id]=c.toDataURL();
  return spriteURLCache[id];
}
let magnetURL=null;
function getMagnetURL(){
  if(magnetURL) return magnetURL;
  const c=document.createElement('canvas'); c.width=16; c.height=16;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
  drawMatrix(g,MAGNET_MATRIX,MAGNET_PALETTE,0,0,1);
  magnetURL=c.toDataURL();
  return magnetURL;
}

/* ============================================================
   SAVE STATE + MIGRATION
   ============================================================ */
function defaultState(){
  return {
    version:2, coins:1240, bolts:8, rankXP:240, completed:0, dailyDone:false, jobNumber:48,
    view:'garage',
    tasks:[false,false,false], diagnosed:[false,false,false],
    crew:['chispa'], owned:['chispa'], discovered:['chispa'],
    expeditionCount:0, battlesWon:0, captures:0, sound:false,
    map:'taller', player:{x:7,y:7,dir:'up'},
    flags:{toolbox:false,scrap:[false,false,false],donoGift:false,ritaGift:false}
  };
}
function loadState(){
  const base=defaultState();
  let saved=null;
  try{ saved=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); }catch{ saved=null; }
  if(!saved||typeof saved!=='object') return base;
  const s={...base};
  const validId=id=>typeof id==='string'&&!!SPECIES_BY_ID[id];
  const uniq=arr=>[...new Set(arr)];
  const num=(v,fallback,min=0)=>Number.isFinite(+v)?Math.max(min,Math.floor(+v)):fallback;

  // crew / owned / discovered (supports old saves that only had some of these)
  const rawOwned=Array.isArray(saved.owned)?saved.owned.filter(validId):[];
  const savedCrew=Array.isArray(saved.crew)?saved.crew.filter(validId):[];
  s.crew=uniq(savedCrew).slice(0,3);
  if(!s.crew.length) s.crew=rawOwned.length?[rawOwned[0]]:['chispa'];
  const owned=rawOwned.length?rawOwned:s.crew;
  s.owned=uniq([...owned,...s.crew]);
  if(!s.owned.length) s.owned=['chispa'];
  let discovered=Array.isArray(saved.discovered)?saved.discovered.filter(validId):[];
  s.discovered=uniq([...discovered,...s.owned]);
  if(!s.discovered.length) s.discovered=[...s.owned];
  if(!s.crew.some(id=>s.owned.includes(id))) s.crew=[s.owned[0]];

  s.coins=num(saved.coins,base.coins);
  s.bolts=num(saved.bolts,base.bolts);
  s.rankXP=num(saved.rankXP,base.rankXP);
  s.completed=num(saved.completed,base.completed);
  s.battlesWon=num(saved.battlesWon,base.battlesWon);
  s.captures=num(saved.captures,base.captures);
  s.expeditionCount=num(saved.expeditionCount,base.expeditionCount);
  s.dailyDone=!!saved.dailyDone;
  s.sound=!!saved.sound;
  s.jobNumber=Number.isFinite(+saved.jobNumber)?Math.max(0,Math.floor(+saved.jobNumber)):48+s.completed;
  s.tasks=Array.isArray(saved.tasks)&&saved.tasks.length===3?saved.tasks.map(Boolean):[...base.tasks];
  s.diagnosed=Array.isArray(saved.diagnosed)&&saved.diagnosed.length===3?saved.diagnosed.map(Boolean):[...base.diagnosed];
  if(s.jobNumber===0){ s.tasks=[true,true,true]; }

  const wantMap=saved.map==='ruta'||saved.map==='taller'?saved.map:(saved.view==='wilds'?'ruta':'taller');
  s.map=wantMap;
  s.view=['garage','wilds','collection'].includes(saved.view)?saved.view:(wantMap==='ruta'?'wilds':'garage');
  const p=saved.player&&typeof saved.player==='object'?saved.player:null;
  s.player={
    x:Number.isFinite(+p?.x)?Math.floor(+p.x):(wantMap==='ruta'?5:7),
    y:Number.isFinite(+p?.y)?Math.floor(+p.y):(wantMap==='ruta'?5:7),
    dir:['up','down','left','right'].includes(p?.dir)?p.dir:(wantMap==='ruta'?'down':'up')
  };
  const f=saved.flags&&typeof saved.flags==='object'?saved.flags:{};
  s.flags={
    toolbox:!!f.toolbox,
    scrap:Array.isArray(f.scrap)&&f.scrap.length===3?f.scrap.map(Boolean):[false,false,false],
    donoGift:!!f.donoGift,
    ritaGift:!!f.ritaGift
  };
  return s;
}
let state=loadState();
let saveFlashTimer=null;
function save(){
  try{ localStorage.setItem(SAVE_KEY,JSON.stringify(state)); }catch{ /* storage unavailable: keep playing */ }
  const chip=document.getElementById('save-chip');
  if(chip){
    chip.classList.remove('flash');
    void chip.offsetWidth;
    chip.classList.add('flash');
    clearTimeout(saveFlashTimer);
    saveFlashTimer=setTimeout(()=>chip.classList.remove('flash'),900);
  }
}

/* ============================================================
   MAPS
   ============================================================ */
const SOLID_TILES=new Set(['t','w','R','H','#','r','F']);
const maps={};
let stateMapBuilt=false;

function fillRect(tiles,x,y,w,h,ch){ for(let yy=y;yy<y+h;yy++) for(let xx=x;xx<x+w;xx++){ if(tiles[yy]&&tiles[yy][xx]!==undefined) tiles[yy][xx]=ch; } }
function hash2(x,y){ let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967295; }

function makeInterior(){
  const w=15,h=10;
  const tiles=Array.from({length:h},()=>Array(w).fill('.'));
  for(let x=0;x<w;x++){ tiles[0][x]='#'; tiles[h-1][x]='#'; }
  for(let y=0;y<h;y++){ tiles[y][0]='#'; tiles[y][w-1]='#'; }
  tiles[9][7]='D';
  const objects=[
    {type:'car', x:2,y:2,w:4,h:2, interact:'car'},
    {type:'shelf', x:4,y:1, variant:0},
    {type:'shelf', x:9,y:1, variant:1},
    {type:'toolbox', x:1,y:2},
    {type:'cabinet', x:10,y:1},
    {type:'computer', x:12,y:1},
    {type:'plant', x:13,y:1},
    {type:'radio', x:13,y:4},
    {type:'bench', x:9,y:6,w:2,h:1},
    {type:'plant', x:1,y:7},
    {type:'plant', x:13,y:7}
  ];
  const npcs=[ {id:'dono', name:'DON TEO', x:9,y:3, dir:'left', palette:'dono'} ];
  return {
    key:'taller', name:'TALLER SALVAJE', sub:'Bahía de reparación', w,h,tiles,objects,npcs,
    warps:{'7,9':{map:'ruta', x:5,y:5, dir:'down'}},
    spawns:{ default:{x:7,y:7,dir:'up'}, fromRoute:{x:7,y:8,dir:'up'} }
  };
}

function makeRoute(){
  const w=30,h=20;
  const tiles=Array.from({length:h},()=>Array(w).fill('g'));
  // bosque del borde (2 casillas de grosor)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(x<2||x>=w-2||y<2||y>=h-2) tiles[y][x]='t';
  }
  // estanque del radiador (arriba a la derecha)
  for(let y=2;y<=6;y++)for(let x=17;x<=28;x++){
    const dx=(x-22.5)/4.3, dy=(y-3.5)/1.9;
    if(dx*dx+dy*dy<=1 && x>=2&&x<=27&&y>=2&&y<=17) tiles[y][x]='w';
  }
  // taller salvaje (tejado + pared + puerta)
  for(let x=3;x<=8;x++){ tiles[2][x]='R'; tiles[3][x]='R'; tiles[4][x]='H'; }
  tiles[4][5]='D';
  // caminos
  for(let y=5;y<=16;y++)for(let x=4;x<=6;x++) tiles[y][x]='p';
  for(let y=8;y<=9;y++)for(let x=4;x<=25;x++) tiles[y][x]='p';
  // hierba alta
  fillRect(tiles,10,10,6,4,'T');
  fillRect(tiles,18,11,8,5,'T');
  fillRect(tiles,12,5,4,2,'T');
  // arboles y rocas decorativas
  const trees=[[9,3],[9,4],[16,5],[16,6],[27,4],[27,5],[27,6],[27,7],[9,12],[9,13],[16,15],[16,16],[23,17],[24,17],[8,16]];
  for(const [x,y] of trees) if(tiles[y][x]==='g') tiles[y][x]='t';
  const rocks=[[10,15],[26,10],[18,7],[3,13],[26,7],[20,16]];
  for(const [x,y] of rocks) if(tiles[y][x]==='g') tiles[y][x]='r';

  const objects=[
    {type:'sign', x:8,y:6, id:'signTaller'},
    {type:'sign', x:17,y:10, id:'signGrass'},
    {type:'sign', x:3,y:15, id:'signRoute'},
    {type:'scrap', x:12,y:7, index:0},
    {type:'scrap', x:16,y:11, index:1},
    {type:'scrap', x:26,y:16, index:2}
  ];
  const npcs=[
    {id:'rita', name:'RITA', x:22,y:6, dir:'down', palette:'rita'},
    {id:'beto', name:'BETO', x:12,y:9, dir:'down', palette:'beto'}
  ];
  // flores deterministas sobre hierba libre (lejos de objetos, PNJ y accesos)
  const reserved=new Set();
  const reserveAround=(x,y)=>{ for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++) reserved.add((x+dx)+','+(y+dy)); };
  objects.forEach(o=>{ for(let dy=0;dy<(o.h||1);dy++)for(let dx=0;dx<(o.w||1);dx++) reserveAround(o.x+dx,o.y+dy); });
  npcs.forEach(n=>reserveAround(n.x,n.y));
  reserveAround(5,5); reserveAround(5,4); reserveAround(4,8); reserveAround(6,8);
  for(let y=2;y<=17;y++)for(let x=2;x<=27;x++){
    if(tiles[y][x]==='g'&&!reserved.has(x+','+y)&&hash2(x*13+5,y*7+9)<0.11) tiles[y][x]='f';
  }
  return {
    key:'ruta', name:'VALLE DEL MOTOR', sub:'Ruta salvaje · Km 07', w,h,tiles,objects,npcs,
    warps:{'5,4':{map:'taller', x:7,y:8, dir:'up'}},
    spawns:{ default:{x:5,y:5,dir:'down'}, fromTaller:{x:5,y:5,dir:'down'} }
  };
}

function buildMaps(){
  if(stateMapBuilt) return;
  stateMapBuilt=true;
  maps.taller=makeInterior();
  maps.ruta=makeRoute();
}
function getMap(key){ buildMaps(); return maps[key]||maps.taller; }
function tileAt(map,x,y){ if(!map||x<0||y<0||x>=map.w||y>=map.h) return null; return map.tiles[y][x]; }
function objectAt(map,x,y){
  if(!map) return null;
  for(const o of map.objects){
    if(x>=o.x&&x<o.x+(o.w||1)&&y>=o.y&&y<o.y+(o.h||1)) return o;
  }
  return null;
}
function npcAt(map,x,y){ return map.npcs.find(n=>n.x===x&&n.y===y)||null; }
function isWalkable(map,x,y){
  if(!map||x<0||y<0||x>=map.w||y>=map.h) return false;
  const ch=tileAt(map,x,y);
  if(SOLID_TILES.has(ch)) return false;
  if(objectAt(map,x,y)) return false;
  if(npcAt(map,x,y)) return false;
  return true;
}

/* ============================================================
   PIXEL TILES (pre-rendered to an offscreen map canvas)
   ============================================================ */
function rect(g,x,y,w,h,c){ g.fillStyle=c; g.fillRect(x,y,w,h); }

function paintGrass(g,x,y,tx,ty){
  rect(g,x,y,16,16,'#78c850');
  if((tx+ty)&1) rect(g,x,y,16,16,'#74c44c');
  for(let k=0;k<3;k++){
    const h=hash2(tx*3+k*17,ty*5+k*23);
    const fx=x+2+Math.floor(h*11), fy=y+3+Math.floor(hash2(tx+k*7,ty+k*11)*10);
    rect(g,fx,fy,1,2,'#58a038'); rect(g,fx+1,fy-1,1,2,'#58a038'); rect(g,fx+2,fy,1,1,'#58a038');
    rect(g,fx+1,fy-2,1,1,'#98da6c');
  }
}
function paintFlower(g,x,y,tx,ty){
  paintGrass(g,x,y,tx,ty);
  const colors=['#f8f8f0','#f8d030','#f08098','#e85038'];
  const cols=[colors[Math.floor(hash2(tx,ty)*colors.length)],colors[Math.floor(hash2(tx+3,ty+5)*colors.length)]];
  const spots=[[2,4],[9,9]];
  spots.forEach(([sx,sy],i)=>{
    const fx=x+sx, fy=y+sy;
    rect(g,fx+2,fy+4,1,3,'#2c7830'); rect(g,fx+1,fy+5,1,1,'#3c9a3c');
    rect(g,fx+1,fy+1,2,1,cols[i]); rect(g,fx,fy+2,1,2,cols[i]); rect(g,fx+3,fy+2,1,2,cols[i]); rect(g,fx+1,fy+4,2,1,cols[i]);
    rect(g,fx+1,fy+2,2,2,i===0?'#f8d030':'#f8f0c0'); rect(g,fx+2,fy+2,1,1,'#e89820');
  });
}
function paintPath(g,map,x,y,tx,ty){
  rect(g,x,y,16,16,'#e6d49c');
  if((tx+ty)&1) rect(g,x,y,16,16,'#e2cf94');
  for(let k=0;k<4;k++){
    const h=hash2(tx*5+k,ty*7+k*3);
    const fx=x+Math.floor(h*14), fy=y+2+Math.floor(hash2(tx+k*11,ty+k*17)*12);
    rect(g,fx,fy,2,1,k%2?'#d2bd82':'#f4e8bc');
  }
  const adj=(dx,dy)=>{ const c=tileAt(map,tx+dx,ty+dy); return c==='g'||c==='f'||c==='T'; };
  if(adj(0,-1)){ rect(g,x,y,16,2,'#78c850'); rect(g,x,y+2,16,1,'#5ea43e'); }
  if(adj(0,1)){ rect(g,x,y+14,16,2,'#78c850'); }
  if(adj(-1,0)){ rect(g,x,y,2,16,'#78c850'); rect(g,x+2,y,1,16,'#5ea43e'); }
  if(adj(1,0)){ rect(g,x+14,y,2,16,'#78c850'); }
}
function paintTallGrass(g,map,x,y,tx,ty){
  paintGrass(g,x,y,tx,ty);
  rect(g,x,y,16,16,'rgba(30,94,46,0.20)');
  const clumps=[[1,3],[6,1],[10,5],[2,9],[6,10],[10,10]];
  for(const [cx,cy] of clumps){
    const bx=x+cx, by=y+cy;
    rect(g,bx,by+2,1,4,'#1f6e30'); rect(g,bx+2,by,1,6,'#1f6e30'); rect(g,bx+4,by+2,1,4,'#1f6e30');
    rect(g,bx-1,by+3,1,3,'#3fa044'); rect(g,bx+1,by+1,1,5,'#3fa044'); rect(g,bx+3,by+1,1,5,'#3fa044'); rect(g,bx+5,by+3,1,3,'#3fa044');
    rect(g,bx+2,by,1,2,'#7ad460'); rect(g,bx+1,by+1,1,1,'#9be478'); rect(g,bx+3,by+1,1,1,'#9be478');
  }
}
function paintTree(g,map,x,y,tx,ty){
  paintGrass(g,x,y,tx,ty);
  rect(g,x+2,y+1,12,15,'#1e5a2c'); rect(g,x+1,y+3,14,11,'#1e5a2c'); rect(g,x+4,y,8,16,'#1e5a2c');
  rect(g,x+3,y+2,10,12,'#2f8038'); rect(g,x+2,y+4,12,8,'#2f8038');
  rect(g,x+4,y+3,5,3,'#46a548'); rect(g,x+3,y+5,3,4,'#46a548'); rect(g,x+9,y+6,4,3,'#3c9442');
  rect(g,x+5,y+3,2,1,'#6cc65c'); rect(g,x+9,y+2,2,1,'#6cc65c'); rect(g,x+12,y+5,1,2,'#6cc65c');
  rect(g,x+5,y+12,7,2,'#1b4c26');
  if(tileAt(map,tx,ty+1)!=='t') rect(g,x+7,y+15,2,1,'#7a4a28');
}
function paintWater(g,map,x,y,tx,ty){
  rect(g,x,y,16,16,'#3890d8');
  for(let k=0;k<3;k++){
    const h=hash2(tx*7+k*3,ty*11+k);
    const wx=x+1+Math.floor(h*9), wy=y+3+Math.floor(hash2(tx+k,ty+k*5)*10);
    rect(g,wx,wy,4,1,'#68bcf0'); rect(g,wx+1,wy+1,2,1,'#a0e0f8');
  }
  const isW=(dx,dy)=>tileAt(map,tx+dx,ty+dy)==='w';
  if(!isW(0,-1)){ rect(g,x,y,16,2,'#a8e4f8'); rect(g,x,y+2,16,1,'#58b0e8'); }
  if(!isW(0,1)){ rect(g,x,y+14,16,2,'#2068b0'); rect(g,x,y+13,16,1,'#2c80c8'); }
  if(!isW(-1,0)){ rect(g,x,y,2,16,'#a8e4f8'); rect(g,x+2,y,1,16,'#58b0e8'); }
  if(!isW(1,0)){ rect(g,x+14,y,2,16,'#2068b0'); rect(g,x+13,y,1,16,'#2c80c8'); }
}
function paintRock(g,map,x,y,tx,ty){
  paintGrass(g,x,y,tx,ty);
  rect(g,x+2,y+5,12,8,'#4a5058'); rect(g,x+4,y+3,8,12,'#4a5058');
  rect(g,x+3,y+6,10,6,'#8a929c'); rect(g,x+5,y+4,6,10,'#8a929c');
  rect(g,x+5,y+5,4,2,'#b8c0c8'); rect(g,x+4,y+7,2,2,'#a8b0b8');
  rect(g,x+4,y+11,8,2,'#646b74'); rect(g,x+7,y+4,1,2,'#d0d6dc');
}
function paintFence(g,map,x,y,tx,ty){
  paintGrass(g,x,y,tx,ty);
  rect(g,x,y+5,16,2,'#b08048'); rect(g,x,y+10,16,2,'#b08048');
  rect(g,x,y+6,16,1,'#8a5e34'); rect(g,x,y+11,16,1,'#8a5e34');
  for(const fx of [x+2,x+11]){ rect(g,fx,y+2,3,13,'#805028'); rect(g,fx,y+2,3,1,'#c89858'); rect(g,fx+2,y+3,1,12,'#5e3a1c'); }
}
function paintRoof(g,map,x,y,tx,ty){
  rect(g,x,y,16,16,'#d85838');
  for(let row=0;row<4;row++){
    const ry=y+row*4;
    rect(g,x,ry,16,1,'#9c3424'); rect(g,x,ry+1,16,1,'#ea6a44');
    for(let col=0;col<2;col++){
      const cx=x+col*8+(row%2?4:0);
      rect(g,cx,ry+1,1,3,'#b84028');
    }
  }
  const isR=(dx,dy)=>tileAt(map,tx+dx,ty+dy)==='R';
  if(!isR(0,-1)){ rect(g,x,y,16,3,'#7c281c'); rect(g,x,y+1,16,1,'#f89868'); }
  if(!isR(-1,0)){ rect(g,x,y,2,16,'#6e241c'); rect(g,x+2,y,1,16,'#f08058'); }
  if(!isR(1,0)){ rect(g,x+14,y,2,16,'#6e241c'); rect(g,x+13,y,1,16,'#a03624'); }
}
function paintWallOutdoor(g,map,x,y,tx,ty){
  rect(g,x,y,16,16,'#e8d8b0');
  rect(g,x,y,16,2,'#c8b088');
  rect(g,x,y+11,16,5,'#d8c49c'); rect(g,x,y+10,16,1,'#b89c74');
  rect(g,x+3,y+5,10,1,'#d2bd96'); rect(g,x+6,y+7,8,1,'#d2bd96');
  if(tx===4||tx===7){
    rect(g,x+2,y+3,12,9,'#5a3c28'); rect(g,x+3,y+4,10,7,'#a8dce8');
    rect(g,x+3,y+4,10,2,'#d8f4fa'); rect(g,x+7,y+4,2,7,'#5a3c28'); rect(g,x+3,y+7,10,1,'#5a3c28');
    rect(g,x+2,y+12,12,1,'#8a6a48');
  } else if(tx===6){
    rect(g,x+2,y+4,12,7,'#273623'); rect(g,x+3,y+5,10,5,'#d3f46a'); rect(g,x+4,y+7,6,1,'#273623'); rect(g,x+11,y+7,1,1,'#273623');
  }
}
function paintDoorOutdoor(g,map,x,y,tx,ty){
  rect(g,x,y,16,16,'#e8d8b0'); rect(g,x,y,16,2,'#c8b088');
  rect(g,x+2,y+1,12,15,'#4a3020'); rect(g,x+3,y+2,10,14,'#2c7880');
  rect(g,x+4,y+3,8,5,'#b8ecf8'); rect(g,x+8,y+3,1,5,'#4a3020'); rect(g,x+4,y+4,2,2,'#e4faff');
  rect(g,x+4,y+9,8,1,'#1e5860'); rect(g,x+4,y+12,8,1,'#1e5860');
  rect(g,x+10,y+10,2,2,'#f8d030'); rect(g,x+11,y+10,1,1,'#fff0a0');
  rect(g,x+1,y+14,14,2,'#3a2a1e'); rect(g,x+4,y+15,8,1,'#d3f46a');
}
function paintInteriorWall(g,map,x,y,tx,ty){
  if(ty===0){
    rect(g,x,y,16,16,'#e4d6b4'); rect(g,x,y,16,2,'#c2ae84');
    rect(g,x,y+12,16,4,'#8a6040'); rect(g,x,y+12,16,1,'#b07c52'); rect(g,x,y+15,16,1,'#5c3c26');
    if(tx===10||tx===11){
      rect(g,x+1,y+3,14,9,'#6a482c'); rect(g,x+2,y+4,12,7,'#a8dce8'); rect(g,x+2,y+4,12,2,'#d8f4fa');
      rect(g,x+7,y+4,2,7,'#6a482c'); rect(g,x+2,y+7,12,1,'#6a482c'); rect(g,x+1,y+11,14,1,'#4a3020');
    } else if(tx>=6&&tx<=8){
      rect(g,x,y+2,16,10,'#273623');
      if(tx===6){ rect(g,x+3,y+4,9,6,'#d3f46a'); rect(g,x+5,y+6,5,1,'#273623'); rect(g,x+5,y+8,3,1,'#273623'); }
      if(tx===7){ rect(g,x+1,y+4,14,6,'#31462b'); rect(g,x+4,y+5,8,1,'#d3f46a'); rect(g,x+4,y+8,5,1,'#8fae3e'); }
      if(tx===8){ rect(g,x+4,y+4,9,6,'#273623'); rect(g,x+7,y+4,3,6,'#d3f46a'); }
    } else if(tx===2||tx===5||tx===13){
      rect(g,x+3,y+3,10,7,'#6a482c'); rect(g,x+4,y+4,8,5,'#c89858');
    }
  } else {
    rect(g,x,y,16,16,'#6e4c36');
    for(let row=0;row<4;row++){
      const ry=y+row*4;
      rect(g,x,ry,16,1,'#4c3224'); rect(g,x,ry+1,16,1,'#82593f');
      const off=(row%2)?4:0;
      rect(g,x+off,ry+1,1,3,'#4c3224'); rect(g,x+off+8,ry+1,1,3,'#4c3224');
    }
    if(ty===9) rect(g,x,y,16,2,'#3a2418');
  }
}
function paintInteriorFloor(g,map,x,y,tx,ty,isMat){
  const alt=((tx>>1)+(ty>>1))&1;
  rect(g,x,y,16,16,alt?'#cac6ae':'#c2bea6');
  rect(g,x,y,16,1,'#b0ac96'); rect(g,x,y,1,16,'#b0ac96');
  if(hash2(tx*3+1,ty*5+2)<0.35) rect(g,x+4+Math.floor(hash2(tx,ty)*7),y+5+Math.floor(hash2(tx+2,ty+3)*7),2,1,'#b4b09a');
  if(isMat){
    rect(g,x+1,y+2,14,12,'#2d3d29'); rect(g,x+2,y+3,12,10,'#405837');
    rect(g,x+3,y+4,10,1,'#7f9c44');
    rect(g,x+7,y+6,2,4,'#d3f46a'); rect(g,x+5,y+8,2,1,'#d3f46a'); rect(g,x+9,y+8,2,1,'#d3f46a'); rect(g,x+5,y+10,6,1,'#d3f46a');
  }
}
function drawTile(g,map,ch,tx,ty){
  const x=tx*16, y=ty*16;
  switch(ch){
    case 'g': paintGrass(g,x,y,tx,ty); break;
    case 'f': paintFlower(g,x,y,tx,ty); break;
    case 'p': paintPath(g,map,x,y,tx,ty); break;
    case 'T': paintTallGrass(g,map,x,y,tx,ty); break;
    case 't': paintTree(g,map,x,y,tx,ty); break;
    case 'w': paintWater(g,map,x,y,tx,ty); break;
    case 'r': paintRock(g,map,x,y,tx,ty); break;
    case 'F': paintFence(g,map,x,y,tx,ty); break;
    case 'R': paintRoof(g,map,x,y,tx,ty); break;
    case 'H': paintWallOutdoor(g,map,x,y,tx,ty); break;
    case 'D':
      if(map.key==='taller') paintInteriorFloor(g,map,x,y,tx,ty,true);
      else paintDoorOutdoor(g,map,x,y,tx,ty);
      break;
    case '#': paintInteriorWall(g,map,x,y,tx,ty); break;
    case '.': default: paintInteriorFloor(g,map,x,y,tx,ty,false); break;
  }
}
const mapCanvasCache={};
function getMapCanvas(key){
  if(mapCanvasCache[key]) return mapCanvasCache[key];
  const map=getMap(key);
  const c=document.createElement('canvas'); c.width=map.w*16; c.height=map.h*16;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
  for(let y=0;y<map.h;y++) for(let x=0;x<map.w;x++) drawTile(g,map,map.tiles[y][x],x,y);
  mapCanvasCache[key]=c;
  return c;
}

/* ============================================================
   CAR SPRITE (shared by the workshop map and the job panel)
   ============================================================ */
const CAR_W=64, CAR_H=40;
const carURLCache={};
function drawCar(g,ox,oy,fixed,scale=1){
  const R=(x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(ox+x*scale,oy+y*scale,w*scale,h*scale); };
  R(4,35,56,3,'rgba(10,16,8,.28)');
  R(8,34,48,2,'#5a6260');
  R(10,36,3,3,'#3c4442'); R(51,36,3,3,'#3c4442');
  // carrocería
  R(5,18,54,10,'#7fa650');
  R(4,20,56,3,'#8fb85c');
  R(3,26,58,3,'#47642e');
  R(14,14,30,4,'#7fa650');
  R(16,11,26,3,'#7fa650');
  R(18,9,22,2,'#9cc064');
  // ventanas
  R(18,12,9,4,'#a8e4f0'); R(29,12,11,4,'#a8e4f0');
  R(19,12,3,2,'#dcf8ff'); R(30,12,3,2,'#dcf8ff');
  R(27,11,2,5,'#6b9243');
  // puerta y franja
  R(4,23,56,2,'#d3f46a');
  R(27,18,1,9,'#4c6e2c'); R(29,20,3,1,'#e8e8d8');
  // luces
  R(58,19,3,3,'#f8e878'); R(57,20,1,1,'#fff8d0');
  R(3,19,2,3,'#e85038');
  R(2,27,3,2,'#3a4a2c'); R(59,27,3,2,'#3a4a2c');
  // ruedas
  R(9,27,12,8,'#1c1e22'); R(42,27,12,8,'#1c1e22');
  R(11,29,8,4,'#2c3034'); R(44,29,8,4,'#2c3034');
  R(13,29,4,4,'#98a0a0'); R(46,29,4,4,'#98a0a0');
  R(14,30,2,2,'#e0e4dc'); R(47,30,2,2,'#e0e4dc');
  if(!fixed){
    R(46,19,7,1,'#47642e'); R(48,20,2,2,'#47642e');
    // bocadillo de alerta
    R(27,1,10,9,'#20281e'); R(28,2,8,7,'#f8d030');
    R(31,3,2,3,'#20281e'); R(31,7,2,1,'#20281e');
  } else {
    // destellos
    R(10,5,1,3,'#fff8c0'); R(9,6,3,1,'#fff8c0');
    R(48,3,1,3,'#d3f46a'); R(47,4,3,1,'#d3f46a');
    R(55,14,1,2,'#fff8c0'); R(54,14,3,1,'#fff8c0');
  }
}
function carURL(fixed){
  const k=fixed?'fixed':'broken';
  if(carURLCache[k]) return carURLCache[k];
  const c=document.createElement('canvas'); c.width=CAR_W*3; c.height=CAR_H*3;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
  drawCar(g,0,0,fixed,3);
  carURLCache[k]=c.toDataURL();
  return carURLCache[k];
}

/* ============================================================
   OBJECTS
   ============================================================ */
function drawObject(g,obj,time,map){
  const ox=obj.x*16, oy=obj.y*16;
  switch(obj.type){
    case 'car': {
      const fixed=state.jobNumber===0;
      drawCar(g,ox,oy,fixed,1);
      if(!fixed){
        for(let i=0;i<3;i++){
          const ph=((time/900)+i*0.37)%1;
          const sx=ox+40+Math.round(ph*10)+i*2, sy=oy+15-Math.round(ph*14), s=1+Math.floor(ph*2);
          g.fillStyle=`rgba(206,212,196,${0.55*(1-ph)})`;
          g.fillRect(sx,sy,2+s,2+s);
        }
        if(Math.floor(time/450)%2===0){ rect(g,ox+28,oy-3,8,8,'#20281e'); rect(g,ox+29,oy-2,6,6,'#f8d030'); rect(g,ox+31,oy-1,2,2,'#20281e'); rect(g,ox+31,oy+2,2,1,'#20281e'); }
      } else {
        const tw=Math.floor(time/300)%3;
        if(tw===0){ rect(g,ox+10,oy+2,1,3,'#fff8c0'); rect(g,ox+9,oy+3,3,1,'#fff8c0'); }
        if(tw===1){ rect(g,ox+53,oy+3,1,3,'#fff8c0'); rect(g,ox+52,oy+4,3,1,'#fff8c0'); }
        if(tw===2){ rect(g,ox+47,oy+0,1,3,'#d3f46a'); rect(g,ox+46,oy+1,3,1,'#d3f46a'); }
      }
      break;
    }
    case 'shelf': {
      rect(g,ox-1,oy-8,18,26,'rgba(15,20,12,.25)');
      rect(g,ox-1,oy-10,17,28,'#2c2118');
      rect(g,ox,oy-9,15,26,'#8a5c34'); rect(g,ox,oy-9,15,2,'#b07a48');
      rect(g,ox+1,oy-6,13,8,'#4e3520'); rect(g,ox+1,oy+4,13,8,'#4e3520');
      rect(g,ox+2,oy-4,3,6,'#d3f46a'); rect(g,ox+6,oy-5,4,7,'#e85038'); rect(g,ox+11,oy-3,2,5,'#5ce0c8');
      rect(g,ox+2,oy+6,4,5,'#98a0a8'); rect(g,ox+7,oy+6,3,5,'#f8d030'); rect(g,ox+11,oy+7,2,4,'#98a0a8');
      rect(g,ox,oy+15,15,2,'#5e3c22');
      break;
    }
    case 'cabinet': {
      rect(g,ox-1,oy-7,18,25,'rgba(15,20,12,.25)');
      rect(g,ox-1,oy-9,17,27,'#2c2118');
      rect(g,ox,oy-8,15,25,'#8a6444'); rect(g,ox,oy-8,15,2,'#b48a62');
      for(let i=0;i<3;i++){
        rect(g,ox+2,oy-5+i*7,11,5,'#6c4c30'); rect(g,ox+2,oy-5+i*7,11,1,'#a88058');
        rect(g,ox+6,oy-3+i*7,3,1,'#d8c898'); rect(g,ox+3,oy-1+i*7,4,1,'#c8a860');
      }
      rect(g,ox,oy+16,15,2,'#5e3c22');
      break;
    }
    case 'computer': {
      rect(g,ox+1,oy+11,15,5,'#6e4a2c'); rect(g,ox+1,oy+11,15,1,'#a8703e'); rect(g,ox+2,oy+15,2,1,'#3a2818'); rect(g,ox+13,oy+15,2,1,'#3a2818');
      rect(g,ox+3,oy-5,11,13,'#222c22'); rect(g,ox+4,oy-4,9,8,'#14322e');
      rect(g,ox+5,oy-3,7,6,'#5ce0c8'); rect(g,ox+6,oy-2,3,1,'#d8fff8'); rect(g,ox+6,oy,2,1,'#14322e'); rect(g,ox+6,oy+1,4,1,'#2c9c8c');
      if(Math.floor(time/600)%2===0) rect(g,ox+9,oy+1,2,1,'#f8f0d8');
      rect(g,ox+7,oy+8,3,3,'#3a4436'); rect(g,ox+5,oy+11,8,2,'#d8d4c0');
      if(Math.floor(time/900)%2===0) rect(g,ox+13,oy-4,1,1,'#d8fff8');
      break;
    }
    case 'toolbox': {
      rect(g,ox+2,oy+13,13,2,'rgba(15,20,12,.25)');
      rect(g,ox+1,oy+5,14,9,'#2c1a14'); rect(g,ox+2,oy+5,12,10,'#c84030'); rect(g,ox+2,oy+5,12,3,'#e85848');
      rect(g,ox+3,oy+2,4,3,'#2c2c30'); rect(g,ox+9,oy+2,4,3,'#2c2c30'); rect(g,ox+3,oy+1,10,1,'#2c2c30');
      rect(g,ox+6,oy+8,4,3,'#f8d030'); rect(g,ox+7,oy+9,2,1,'#2c1a14');
      if(!state.flags.toolbox && Math.floor(time/500)%3===0){ rect(g,ox+12,oy+2,1,3,'#fff8c0'); rect(g,ox+11,oy+3,3,1,'#fff8c0'); }
      break;
    }
    case 'radio': {
      rect(g,ox+3,oy+15,12,2,'rgba(15,20,12,.25)');
      rect(g,ox+3,oy-2,11,18,'#1c221c'); rect(g,ox+4,oy-1,9,15,'#3c4a3c'); rect(g,ox+4,oy-1,9,2,'#6a8066');
      rect(g,ox+5,oy+2,3,5,'#181c18'); rect(g,ox+10,oy+2,2,3,'#181c18'); rect(g,ox+5,oy+8,6,2,'#c8d0c0');
      rect(g,ox+11,oy-1,1,10,'#98a0a0');
      const t=Math.floor(time/350)%2;
      rect(g,ox+14,oy-7-t,2,2,'#d3f46a'); rect(g,ox+15,oy-6-t,1,4,'#d3f46a'); rect(g,ox+17,oy-4-t,2,2,'#5ce0c8'); rect(g,ox+18,oy-3-t,1,4,'#5ce0c8');
      break;
    }
    case 'plant': {
      rect(g,ox+4,oy+14,9,2,'rgba(15,20,12,.25)');
      rect(g,ox+4,oy+9,8,6,'#a85c38'); rect(g,ox+3,oy+8,10,2,'#c87848'); rect(g,ox+4,oy+13,8,2,'#7c4228'); rect(g,ox+5,oy+11,2,2,'#d08858');
      rect(g,ox+7,oy+2,2,7,'#2f7a34'); rect(g,ox+4,oy+3,4,2,'#4a9c48'); rect(g,ox+8,oy+1,4,3,'#3c8c3e');
      rect(g,ox+2,oy+6,4,2,'#2f7a34'); rect(g,ox+10,oy+5,4,2,'#4a9c48'); rect(g,ox+8,oy-1,3,2,'#68b850');
      break;
    }
    case 'bench': {
      const W=(obj.w||2)*16;
      rect(g,ox+3,oy+15,W-6,2,'rgba(15,20,12,.25)');
      rect(g,ox+1,oy+3,W-2,10,'#6a4828'); rect(g,ox+1,oy+3,W-2,2,'#a8703c'); rect(g,ox+1,oy+10,W-2,3,'#4a3018');
      rect(g,ox+3,oy+13,3,3,'#3a2414'); rect(g,ox+W-6,oy+13,3,3,'#3a2414');
      rect(g,ox+4,oy+4,9,5,'#cfe4e8'); rect(g,ox+5,oy+5,6,1,'#5a80a0'); rect(g,ox+5,oy+7,4,1,'#5a80a0');
      rect(g,ox+15,oy+4,2,6,'#b8c0c8'); rect(g,ox+14,oy+3,4,2,'#98a0a8'); rect(g,ox+15,oy+10,2,1,'#7c8488');
      rect(g,ox+21,oy+6,2,2,'#f8d030'); rect(g,ox+24,oy+7,2,2,'#d8d0b0'); rect(g,ox+27,oy+5,2,2,'#98a0a8');
      if(Math.floor(time/700)%4===0) rect(g,ox+25,oy+1,1,3,'#fff8c0');
      break;
    }
    case 'sign': {
      rect(g,ox+6,oy+14,5,2,'rgba(15,20,12,.25)');
      rect(g,ox+7,oy+7,2,9,'#5a3a20'); rect(g,ox+8,oy+7,1,9,'#7a522e');
      rect(g,ox+1,oy-5,14,13,'#2c1f14'); rect(g,ox+2,oy-4,12,11,'#c89858'); rect(g,ox+2,oy-4,12,2,'#e0b878');
      rect(g,ox+4,oy-1,8,1,'#4a3018'); rect(g,ox+4,oy+1,6,1,'#4a3018'); rect(g,ox+4,oy+3,7,1,'#4a3018');
      rect(g,ox+12,oy+5,1,1,'#f8f0d8');
      break;
    }
    case 'scrap': {
      const done=state.flags.scrap[obj.index];
      rect(g,ox+3,oy+14,12,2,'rgba(15,20,12,.25)');
      rect(g,ox+1,oy+8,14,7,'#2c3338');
      rect(g,ox+3,oy+5,10,9,'#7a8288'); rect(g,ox+2,oy+9,12,4,'#8a9298'); rect(g,ox+5,oy+4,7,3,'#a8b0b8');
      rect(g,ox+4,oy+8,3,3,'#b07838'); rect(g,ox+10,oy+9,3,2,'#b07838');
      rect(g,ox+7,oy+7,4,4,'#4a5158'); rect(g,ox+8,oy+8,2,2,'#2c3338');
      rect(g,ox+12,oy+6,2,2,'#f8d030');
      if(!done && Math.floor(time/420)%3===0){ rect(g,ox+13,oy+1,1,3,'#fff8c0'); rect(g,ox+12,oy+2,3,1,'#fff8c0'); }
      break;
    }
    default: break;
  }
}

/* ============================================================
   PERSON SPRITES
   ============================================================ */
const PERSON_PALETTES={
  nico:{cap:'#e04830',capLight:'#f88060',jacket:'#e85038',jacketLight:'#f87860',shirt:'#f8f0e0',pants:'#3058a8',shoes:'#25252c',hair:'#3a2a20',skin:'#f8cfa0',skinShade:'#d89c68',pack:'#d3f46a'},
  dono:{cap:'#7a5a38',capLight:'#a07a50',jacket:'#d8b078',jacketLight:'#e8c894',shirt:'#f4e6c8',pants:'#5a4a3a',shoes:'#2c2118',hair:'#d0d0c8',skin:'#e8b888',skinShade:'#c89464',mustache:true},
  rita:{cap:'#2c9c9c',capLight:'#6cd0c8',jacket:'#f09040',jacketLight:'#ffb06a',shirt:'#f8e0b0',pants:'#3a4a68',shoes:'#2c2c38',hair:'#5a3828',skin:'#f0c090',skinShade:'#cc9868'},
  beto:{cap:'#3878d8',capLight:'#78b0f8',jacket:'#f0c83c',jacketLight:'#ffe070',shirt:'#f8f0d0',pants:'#3c7a44',shoes:'#2a2a30',hair:'#2c241c',skin:'#d8a070',skinShade:'#b88050'}
};
function drawPerson(g,px,py,dir,frame,pal,opts={}){
  const y=py-4;
  const flip=dir==='left';
  const R=(rx,ry,rw,rh,c)=>{
    g.fillStyle=c;
    const dx=flip?px+(16-rx-rw):px+rx;
    g.fillRect(dx,y+ry,rw,rh);
  };
  g.fillStyle='rgba(16,24,12,.24)'; g.fillRect(px+3,py+14,10,2);
  const step=frame||0;
  const liftL=step===1?1:0, liftR=step===2?1:0;
  const hair=pal.hair, skin=pal.skin, shade=pal.skinShade, cap=pal.cap, capL=pal.capLight, jacket=pal.jacket, jacketL=pal.jacketLight, pants=pal.pants, shoes=pal.shoes;
  if(dir==='down'){
    R(4,16,4,3-liftL,pants); R(8,16,4,3-liftR,pants);
    R(3,19-liftL,5,1,shoes); R(9,19-liftR,4,1,shoes);
    R(3,10,10,6,jacket); R(3,10,10,1,jacketL); R(7,10,2,3,pal.shirt); R(6,14,4,1,'#7a2c20');
    R(1,11,2,4,jacket); R(13,11,2,4,jacket); R(1,14,2,2,skin); R(13,14,2,2,skin);
    R(4,5,8,5,skin); R(4,5,2,1,hair); R(10,5,2,1,hair);
    R(5,7,2,2,'#202020'); R(9,7,2,2,'#202020');
    R(4,8,1,2,shade); R(11,8,1,2,shade);
    if(pal.mustache) R(6,9,4,1,hair);
    R(5,1,6,2,cap); R(4,2,8,3,cap); R(3,4,10,1,cap); R(6,1,3,1,capL); R(4,3,2,1,capL);
  } else if(dir==='up'){
    R(4,16,4,3-liftL,pants); R(8,16,4,3-liftR,pants);
    R(3,19-liftL,5,1,shoes); R(9,19-liftR,4,1,shoes);
    R(3,10,10,6,jacket); R(3,10,10,1,jacketL);
    R(1,11,2,4,jacket); R(13,11,2,4,jacket); R(1,14,2,2,skin); R(13,14,2,2,skin);
    R(5,11,6,4,pal.pack||'#8a6a44'); R(5,11,6,1,'#a88058');
    R(5,1,6,2,cap); R(4,2,8,3,cap); R(4,5,8,1,cap); R(6,1,3,1,capL); R(4,3,2,1,capL);
    R(4,6,8,4,hair); R(5,9,6,1,shade);
  } else {
    R(5,16,4,3-liftL,pants); R(8,16,4,3-liftR,pants);
    R(4,19-liftL,4,1,shoes); R(8,19-liftR,5,1,shoes);
    R(5,10,7,6,jacket); R(5,10,7,1,jacketL); R(6,10,2,2,pal.shirt);
    R(5,11,3,4,jacket); R(6,14,3,2,skin);
    R(6,5,6,5,skin); R(4,5,2,4,hair);
    R(10,7,2,2,'#202020'); R(11,8,1,2,shade);
    if(pal.mustache) R(10,9,2,1,hair);
    R(6,1,6,2,cap); R(5,2,7,3,cap); R(8,4,8,1,cap); R(7,1,3,1,capL);
  }
}

/* ============================================================
   BATTLE BACKGROUND
   ============================================================ */
let battleBgURL=null;
function ellipsePixels(g,cx,cy,rx,ry,color){
  g.fillStyle=color;
  for(let y=Math.ceil(cy-ry);y<=Math.floor(cy+ry);y++){
    const dy=(y-cy)/ry;
    const half=rx*Math.sqrt(Math.max(0,1-dy*dy));
    const x0=Math.round(cx-half), x1=Math.round(cx+half);
    if(x1>x0) g.fillRect(x0,y,x1-x0,1);
  }
}
function getBattleBgURL(){
  if(battleBgURL) return battleBgURL;
  const c=document.createElement('canvas'); c.width=240; c.height=160;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
  rect(g,0,0,240,86,'#7fd0ec'); rect(g,0,0,240,24,'#98e0f4');
  const cloud=(x,y)=>{ rect(g,x,y,28,6,'#f4fcff'); rect(g,x+5,y-3,16,4,'#f4fcff'); rect(g,x+10,y-6,7,4,'#f4fcff'); rect(g,x,y+5,28,2,'#c4e8f4'); };
  cloud(22,26); cloud(164,14); cloud(106,40);
  ellipsePixels(g,58,88,72,30,'#6cc084'); ellipsePixels(g,194,88,82,34,'#62b87c'); ellipsePixels(g,126,90,60,22,'#54ac6c');
  rect(g,0,86,240,74,'#8ccc68'); rect(g,0,86,240,4,'#7cc058');
  for(let i=0;i<80;i++){ const hx=Math.floor(hash2(i,3)*240), hy=92+Math.floor(hash2(i,7)*64); rect(g,hx,hy,2,1,i%2?'#70b850':'#9cd878'); }
  const platform=(cx,cy,rx,ry)=>{
    ellipsePixels(g,cx,cy+2,rx+3,ry+2,'#3c7c42');
    ellipsePixels(g,cx,cy,rx,ry,'#4c964e');
    ellipsePixels(g,cx,cy-1,rx-4,ry-3,'#68b456');
    ellipsePixels(g,cx-5,cy-3,rx-14,ry-7,'#84c868');
  };
  platform(174,88,44,13); platform(64,126,52,16);
  for(const [gx,gy] of [[14,112],[30,140],[110,104],[150,136],[214,118],[226,146],[92,150],[132,118]]){
    rect(g,gx,gy,1,3,'#58a444'); rect(g,gx+2,gy-1,1,4,'#58a444'); rect(g,gx+4,gy,1,3,'#72bc58');
  }
  battleBgURL=c.toDataURL();
  return battleBgURL;
}

/* ============================================================
   RUNTIME + CANVAS ENGINE
   ============================================================ */
const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;

let panelType=null;      // 'job' | 'dex' | 'route' | null
let dialogue=null;       // {pages, index, onClose}
let battle=null;         // battle state (defined in battle section)
let battleTimers=[];

const runtime={
  mapKey:'taller',
  player:{x:7,y:7,dir:'up',fromX:7,fromY:7,toX:7,toY:7,t:0,moving:false},
  camX:0,camY:0,time:0,
  warping:false, encounterLock:false, encounterGrace:0, encounterToken:0,
  running:false
};
const heldDirs=[];
let queuedDir=null;   // buffered tap: a very quick tap still moves one tile

function isUiBlocked(){ return !!panelType||!!dialogue||!!battle||runtime.warping||runtime.encounterLock; }

function initMapState(){
  buildMaps();
  if(!maps[state.map]) state.map='taller';
  const map=getMap(state.map);
  const p=state.player;
  if(!isWalkable(map,p.x,p.y)||map.warps[p.x+','+p.y]){
    const sp=map.spawns.default;
    p.x=sp.x; p.y=sp.y; p.dir=sp.dir;
  }
  runtime.mapKey=state.map;
  Object.assign(runtime.player,{x:p.x,y:p.y,dir:p.dir,fromX:p.x,fromY:p.y,toX:p.x,toY:p.y,t:0,moving:false});
  updateCamera();
}

function playerPixelPos(){
  const p=runtime.player;
  return {
    x:(p.moving?p.fromX+(p.toX-p.fromX)*p.t:p.x)*16,
    y:(p.moving?p.fromY+(p.toY-p.fromY)*p.t:p.y)*16
  };
}
function updateCamera(){
  const map=getMap(runtime.mapKey);
  const pp=playerPixelPos();
  const maxX=Math.max(0,map.w*16-VIEW_W), maxY=Math.max(0,map.h*16-VIEW_H);
  runtime.camX=Math.round(Math.max(0,Math.min(maxX,pp.x+8-VIEW_W/2)));
  runtime.camY=Math.round(Math.max(0,Math.min(maxY,pp.y+8-VIEW_H/2)));
}

function tryMove(dir){
  const p=runtime.player;
  p.dir=dir;
  if(p.moving||isUiBlocked()) return;
  const d=DIRS[dir];
  const map=getMap(runtime.mapKey);
  const nx=p.x+d.dx, ny=p.y+d.dy;
  if(!isWalkable(map,nx,ny)) return;
  p.fromX=p.x; p.fromY=p.y; p.toX=nx; p.toY=ny; p.t=0; p.moving=true;
}

function updateMovement(dt){
  const p=runtime.player;
  if(isUiBlocked()){ queuedDir=null; return; }
  if(p.moving){
    const dur=runtime.running?95:150;
    p.t=Math.min(1,p.t+dt/dur);
    if(p.t>=1){
      p.x=p.toX; p.y=p.toY; p.moving=false; p.t=0;
      onStepComplete();
    }
    return;
  }
  let dir=null;
  if(queuedDir){ dir=queuedDir; queuedDir=null; }
  else if(heldDirs.length){ dir=heldDirs[heldDirs.length-1]; }
  if(dir) tryMove(dir);
}

function onStepComplete(){
  const p=runtime.player;
  const map=getMap(runtime.mapKey);
  state.player={x:p.x,y:p.y,dir:p.dir};
  const warp=map.warps[p.x+','+p.y];
  if(warp){ persist(); warpTo(warp.map,warp.x,warp.y,warp.dir); return; }
  if(runtime.encounterGrace>0) runtime.encounterGrace--;
  if(tileAt(map,p.x,p.y)==='T' && !runtime.encounterLock && runtime.encounterGrace<=0){
    if(Math.random()<0.14) triggerEncounter();
  }
  persist();
}
function persist(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(state)); }catch{} }

function triggerEncounter(){
  runtime.encounterLock=true;
  state.expeditionCount=(state.expeditionCount||0)+1;
  const token=++runtime.encounterToken;
  const flash=document.getElementById('encounter-flash');
  flash.classList.remove('play'); void flash.offsetWidth; flash.classList.add('play');
  playSfx('encounter');
  setTimeout(()=>{
    if(token!==runtime.encounterToken||runtime.mapKey!=='ruta'||battle){ runtime.encounterLock=false; return; }
    runtime.encounterLock=false;
    const pool=species.filter(s=>s.id!=='chispa');
    const enemy=pool[Math.floor(Math.random()*pool.length)];
    if(!state.discovered.includes(enemy.id)){ state.discovered.push(enemy.id); save(); updateUI(); }
    openBattle(enemy.id);
  },480);
}

function warpTo(mapKey,x,y,dir,cb){
  if(runtime.warping||battle) return;
  runtime.warping=true; runtime.encounterToken++; runtime.encounterLock=false; heldDirs.length=0; queuedDir=null;
  const fade=document.getElementById('fade-layer');
  fade.classList.add('show');
  playSfx('warp');
  setTimeout(()=>{
    runtime.mapKey=mapKey;
    const p=runtime.player;
    Object.assign(p,{x,y,dir,fromX:x,fromY:y,toX:x,toY:y,t:0,moving:false});
    state.map=mapKey; state.player={x,y,dir};
    runtime.encounterGrace=2;
    updateCamera();
    updateUI();
    save();
    setTimeout(()=>{
      fade.classList.remove('show');
      runtime.warping=false;
      if(typeof cb==='function') cb();
    },90);
  },170);
}

/* ---------- scene rendering ---------- */
function drawScene(){
  const map=getMap(runtime.mapKey);
  const base=getMapCanvas(runtime.mapKey);
  const camX=runtime.camX, camY=runtime.camY, time=runtime.time;
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#101810'; ctx.fillRect(0,0,VIEW_W,VIEW_H);
  ctx.drawImage(base,camX,camY,VIEW_W,VIEW_H,0,0,VIEW_W,VIEW_H);

  // animated overlays (water ripples, tall grass sway)
  const x0=Math.floor(camX/16), y0=Math.floor(camY/16);
  for(let ty=y0;ty<=y0+10&&ty<map.h;ty++){
    for(let tx=x0;tx<=x0+15&&tx<map.w;tx++){
      const ch=map.tiles[ty][tx];
      const sx=tx*16-camX, sy=ty*16-camY;
      if(ch==='w'){
        const isW=(dx,dy)=>tileAt(map,tx+dx,ty+dy)==='w';
        if(isW(0,-1)&&isW(0,1)&&isW(-1,0)&&isW(1,0)){
          const ph=(time/520+tx*0.7+ty*0.4)%1;
          const rx=sx+2+Math.floor(ph*8), ry=sy+5+Math.floor(hash2(tx,ty)*6);
          rect(ctx,rx,ry,3,1,'#a0e0f8');
          if(ph>0.5) rect(ctx,Math.max(sx+1,rx-3),ry+5,2,1,'#68bcf0');
        }
      } else if(ch==='T'){
        const sway=Math.sin(time/420+tx*0.6+ty*0.3)>0?1:-1;
        rect(ctx,sx+4+sway,sy+2,1,4,'#7ad460');
        rect(ctx,sx+9-sway,sy+6,1,4,'#9be478');
        rect(ctx,sx+13+sway,sy+3,1,3,'#68c85a');
      }
    }
  }

  // painter's algorithm for objects, NPCs and player
  const drawables=[];
  for(const obj of map.objects){
    drawables.push({sort:(obj.y+(obj.h||1))*16, draw:()=>drawObject(ctx,obj,time,map)});
  }
  for(const npc of map.npcs){
    const talking=npc.talkUntil&&time<npc.talkUntil;
    const frameN=talking?(Math.floor(time/110)%2?1:2):0;
    drawables.push({sort:(npc.y+1)*16+0.25, draw:()=>drawPerson(ctx,npc.x*16,npc.y*16,npc.dir,frameN,PERSON_PALETTES[npc.palette]||PERSON_PALETTES.nico)});
  }
  const p=runtime.player;
  const pp=playerPixelPos();
  const frameP=p.moving?(Math.floor(time/110)%2?1:2):0;
  drawables.push({sort:pp.y+16+0.5, draw:()=>drawPerson(ctx,Math.round(pp.x),Math.round(pp.y),p.dir,frameP,PERSON_PALETTES.nico)});
  drawables.sort((a,b)=>a.sort-b.sort);
  ctx.save(); ctx.translate(-camX,-camY);
  for(const d of drawables) d.draw();
  ctx.restore();

  // classic "A" bubble over whatever we are facing
  if(!isUiBlocked()&&!p.moving){
    const target=facingTarget();
    if(target) drawPrompt(target.x-camX,target.y-camY);
  }
}

function facingTarget(){
  const p=runtime.player;
  const map=getMap(runtime.mapKey);
  const d=DIRS[p.dir];
  const tx=p.x+d.dx, ty=p.y+d.dy;
  if(map.warps[tx+','+ty]) return {x:tx*16+8, y:ty*16+3};
  const npc=npcAt(map,tx,ty);
  if(npc) return {x:npc.x*16+8, y:npc.y*16-16};
  const obj=objectAt(map,tx,ty);
  if(obj){
    const w=obj.w||1;
    return {x:(obj.x+(w-1)/2)*16+8, y:obj.y*16-14-(obj.type==='sign'?4:0)};
  }
  return null;
}
function drawPrompt(x,y){
  const bx=Math.round(x)-6;
  const bob=Math.floor(runtime.time/380)%2;
  const by=Math.round(Math.max(2,Math.min(VIEW_H-14,y)))-bob;
  rect(ctx,bx,by,13,11,'#10160f');
  rect(ctx,bx+1,by+1,11,9,'#f8f0d8');
  rect(ctx,bx+5,by+2,3,1,'#10160f');
  rect(ctx,bx+4,by+3,1,5,'#10160f');
  rect(ctx,bx+8,by+3,1,5,'#10160f');
  rect(ctx,bx+5,by+5,3,1,'#10160f');
}

/* ---------- sound ---------- */
let audioCtx=null;
function playSfx(type){
  if(!state.sound) return;
  try{
    if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    const now=audioCtx.currentTime;
    const tone=(freq,start,dur,vol=0.04,wave='square')=>{
      const o=audioCtx.createOscillator(), gn=audioCtx.createGain();
      o.type=wave; o.frequency.value=freq;
      gn.gain.setValueAtTime(0.0001,now+start);
      gn.gain.exponentialRampToValueAtTime(vol,now+start+0.012);
      gn.gain.exponentialRampToValueAtTime(0.0001,now+start+dur);
      o.connect(gn); gn.connect(audioCtx.destination);
      o.start(now+start); o.stop(now+start+dur+0.03);
    };
    if(type==='blip') tone(660,0,0.05,0.025);
    else if(type==='open'){ tone(520,0,0.06,0.035); tone(780,0.06,0.08,0.035); }
    else if(type==='error'){ tone(180,0,0.12,0.05,'sawtooth'); tone(140,0.1,0.14,0.04,'sawtooth'); }
    else if(type==='hit'){ tone(160,0,0.1,0.05,'square'); tone(90,0.06,0.12,0.04,'sawtooth'); }
    else if(type==='capture'){ tone(523,0,0.08,0.04); tone(659,0.09,0.08,0.04); tone(880,0.18,0.18,0.04); }
    else if(type==='win'){ tone(523,0,0.08,0.04); tone(659,0.09,0.08,0.04); tone(784,0.18,0.08,0.04); tone(1047,0.27,0.22,0.04); }
    else if(type==='lose'){ tone(392,0,0.15,0.04); tone(330,0.15,0.15,0.04); tone(196,0.3,0.3,0.04); }
    else if(type==='encounter'){ tone(440,0,0.06,0.04); tone(660,0.07,0.06,0.04); tone(880,0.14,0.08,0.04); tone(660,0.23,0.08,0.04); }
    else if(type==='throw'){ tone(740,0,0.07,0.035); tone(520,0.07,0.07,0.035); }
    else if(type==='warp'){ tone(300,0,0.08,0.03); tone(500,0.08,0.1,0.03); }
    else if(type==='repair'){ tone(660,0,0.06,0.035); tone(880,0.07,0.09,0.035); }
  }catch{}
}

/* ---------- dialogue ---------- */
function say(pages,onClose){
  if(typeof pages==='string') pages=[{text:pages}];
  pages=(pages||[]).filter(p=>p&&p.text);
  heldDirs.length=0;
  if(!pages.length){ if(typeof onClose==='function') onClose(); return; }
  dialogue={pages,index:0,onClose:onClose||null};
  renderDialogue();
  playSfx('blip');
}
function renderDialogue(){
  const box=document.getElementById('dialogue');
  if(!dialogue){ box.hidden=true; return; }
  const page=dialogue.pages[dialogue.index];
  box.hidden=false;
  document.getElementById('dialogue-speaker').textContent=page.speaker||'';
  document.getElementById('dialogue-text').textContent=page.text;
}
function advanceDialogue(){
  if(!dialogue) return;
  if(dialogue.index<dialogue.pages.length-1){
    dialogue.index++; playSfx('blip'); renderDialogue(); return;
  }
  const cb=dialogue.onClose; dialogue=null; renderDialogue();
  if(typeof cb==='function') cb();
}
function forceCloseDialogue(){ if(dialogue){ dialogue=null; renderDialogue(); } }

function openHelp(){
  say([
    {speaker:'AYUDA', text:'Muévete con las flechas o WASD (o la cruceta táctil). Mantén Shift para correr.'},
    {speaker:'AYUDA', text:'Pulsa Z, Espacio o E (o el botón A en móvil) para hablar, inspeccionar y entrar. La tecla X o el botón B muestran esta ayuda.'},
    {speaker:'AYUDA', text:'Pisa la hierba alta de la Ruta Salvaje para encontrar criaturas. Debilítalas y lanza el imán para capturarlas.'}
  ]);
}

/* ---------- keyboard ---------- */
const KEY_DIR={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{
  const dir=KEY_DIR[e.code];
  if(dir){
    if(e.code.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(e.code)) e.preventDefault();
    if(!isUiBlocked()){
      if(!heldDirs.includes(dir)) heldDirs.push(dir);
      if(!e.repeat) queuedDir=dir;
    }
    return;
  }
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){ runtime.running=true; return; }
  if(e.code==='Space'||e.code==='Enter'||e.code==='KeyZ'||e.code==='KeyE'){
    if(panelType||battle) return;
    if(dialogue){ if(e.code!=='Enter'||document.activeElement===document.body){ e.preventDefault(); advanceDialogue(); } return; }
    e.preventDefault();
    if(!isUiBlocked()) interact();
    return;
  }
  if(e.code==='KeyX'||e.code==='Escape'){
    if(panelType){ e.preventDefault(); closePanel(); return; }
    if(battle) return;
    if(dialogue){ if(e.code==='Escape'){ e.preventDefault(); } return; }
    if(!runtime.warping){ e.preventDefault(); openHelp(); }
    return;
  }
});
window.addEventListener('keyup',e=>{
  const dir=KEY_DIR[e.code];
  if(dir){ const i=heldDirs.indexOf(dir); if(i>=0) heldDirs.splice(i,1); }
  if(e.code==='ShiftLeft'||e.code==='ShiftRight') runtime.running=false;
});
window.addEventListener('blur',()=>{ heldDirs.length=0; queuedDir=null; runtime.running=false; });
window.addEventListener('pagehide',()=>{ try{ state.player={x:runtime.player.x,y:runtime.player.y,dir:runtime.player.dir}; localStorage.setItem(SAVE_KEY,JSON.stringify(state)); }catch{} });

let lastTs=0;
function frame(ts){
  const dt=Math.min(48,lastTs?ts-lastTs:16); lastTs=ts;
  runtime.time+=dt;
  updateMovement(dt);
  updateCamera();
  drawScene();
  requestAnimationFrame(frame);
}

/* ============================================================
   UI: HUD, TEAM, OBJECTIVES, PANELS
   ============================================================ */
const taskData=[
  {icon:'01', name:'Bujías de encendido', clue:'Una bujía está carbonizada y falla al acelerar.', cost:1, part:'Bujía'},
  {icon:'02', name:'Filtro de aire', clue:'El filtro está saturado de polvo y hojas secas.', cost:1, part:'Filtro'},
  {icon:'03', name:'Correa auxiliar', clue:'La correa está cuarteada y patina en frío.', cost:2, part:'Correa'}
];

let toastTimer=null;
function notify(message){
  const el=document.getElementById('toast');
  el.textContent=message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2700);
}
function num(n){ return String(Math.floor(Number(n)||0)).replace(/\B(?=(\d{3})+(?!\d))/g,'.'); }
function playerLevel(){ return 1+Math.floor(state.completed/2); }

function updateSoundButton(){
  const b=document.getElementById('sound-toggle');
  if(!b) return;
  b.setAttribute('aria-pressed',String(!!state.sound));
  b.querySelector('b').textContent=state.sound?'ON':'OFF';
}
function updateHUD(){
  document.getElementById('coins').textContent=num(state.coins);
  document.getElementById('bolts').textContent=state.bolts;
}
function objectiveInfo(){
  const done=state.tasks.filter(Boolean).length;
  if(state.jobNumber===0){
    return {side:'Trabajo entregado. Acepta otro encargo en el Taller o explora la Ruta Salvaje.', footer:'Objetivo: acepta un nuevo trabajo en el Taller o explora la Ruta Salvaje.'};
  }
  if(state.tasks.every(Boolean)){
    return {side:'¡Rayo GT listo! Entrega el trabajo en la orden del Taller y cobra tu recompensa.', footer:'Objetivo: entrega el trabajo en el Taller (pulsa A frente al Rayo GT).'};
  }
  if(!state.diagnosed.some(Boolean)){
    return {side:'El Rayo GT tose al acelerar. Inspecciona sus 3 sistemas en el Taller.', footer:'Objetivo: examina el Rayo GT en el Taller (pulsa A frente al coche).'};
  }
  return {side:`Repara el Rayo GT: ${done} de 3 sistemas listos.`, footer:`Objetivo: repara las piezas del Rayo GT (${done}/3). ¿Faltan tornillos? Busca en la Ruta Salvaje.`};
}
function updateObjective(){
  const info=objectiveInfo();
  document.getElementById('side-objective').textContent=info.side;
  document.getElementById('objective-text').textContent=info.footer;
  const done=state.tasks.filter(Boolean).length;
  document.getElementById('job-progress-bar').style.width=`${Math.round(done/3*100)}%`;
  document.getElementById('job-progress-text').textContent=state.jobNumber===0?'Trabajo entregado':`${done} / 3 sistemas`;
  const rank=3+Math.floor(state.rankXP/500), xp=state.rankXP%500;
  document.getElementById('rank-text').textContent=`RANGO ${rank}`;
  document.getElementById('rank-progress-bar').style.width=`${Math.round(xp/500*100)}%`;
  document.getElementById('rank-xp-text').textContent=`${xp} / 500 XP de rango`;
  const quest=document.querySelector('.quest-card');
  if(quest) quest.classList.toggle('done',state.dailyDone);
  document.getElementById('daily-text').textContent=state.dailyDone?'¡Encargo completado! +80 créditos cobrados.':'Completa una reparación y entrégala hoy.';
  document.getElementById('daily-bar').style.width=state.dailyDone?'100%':'0%';
}
function updateTeamUI(){
  const level=playerLevel();
  const list=document.getElementById('team-list');
  if(list){
    let html='';
    for(let i=0;i<3;i++){
      const id=state.crew[i];
      if(id){
        const s=getSpecies(id);
        html+=`<button type="button" class="team-member ${i===0?'active-member':''}" data-team-open="${id}" aria-label="${i===0?'Compañero en combate':'Reserva'}: ${s.name}">
          <img class="pixelated" src="${spriteURL(id)}" alt="${s.name}">
          <span class="tm-copy"><b>${s.name}</b><small>NVL. ${level} · ♥ ${s.hp} · ✦ ${s.power}</small></span>
          <span class="tm-role">${i===0?'EN COMBATE':'RESERVA'}</span>
        </button>`;
      } else {
        html+=`<div class="team-empty">RANURA LIBRE</div>`;
      }
    }
    list.innerHTML=html;
    list.querySelectorAll('[data-team-open]').forEach(btn=>btn.onclick=()=>openPanel('dex'));
  }
  const tc=document.getElementById('team-count'); if(tc) tc.textContent=`${state.crew.length} / 3`;
  const qt=document.getElementById('quick-team');
  if(qt){
    const active=getSpecies(state.crew[0]);
    const reserves=state.crew.slice(1).map(id=>`<img class="pixelated" src="${spriteURL(id)}" alt="${getSpecies(id).name}" title="${getSpecies(id).name}">`).join('');
    const empty=3-state.crew.length;
    qt.innerHTML=`<div class="qt-main"><img class="pixelated" src="${spriteURL(active.id)}" alt="${active.name}"><b>${active.name}</b><small>NVL. ${level} · ♥ ${active.hp}</small></div>
      <div class="qt-reserves">${reserves}${empty>0?`<span>+${empty} libre${empty>1?'s':''}</span>`:''}</div>
      <div class="qt-objective"><b>OBJETIVO</b>${objectiveInfo().side}</div>`;
  }
}
function updateLocation(){
  const map=getMap(runtime.mapKey);
  document.getElementById('location-name').textContent=map.name;
  document.getElementById('location-sub').textContent=map.sub;
}
function updateTabs(){
  const active=panelType==='dex'?'collection':panelType==='job'?'garage':panelType==='route'?'wilds':(runtime.mapKey==='ruta'?'wilds':'garage');
  state.view=active;
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.view===active));
}
function updateUI(){
  updateHUD(); updateTeamUI(); updateObjective(); updateLocation(); updateTabs(); updateSoundButton();
}

/* ---------- panels shell ---------- */
const panelOverlay=document.getElementById('panel-overlay');
const panelWindow=document.getElementById('panel-window');
function panelHead(kicker,title){
  return `<div class="panel-head"><div><div class="panel-kicker">${kicker}</div><h2>${title}</h2></div><button type="button" class="panel-close" data-close-panel aria-label="Cerrar ventana">✕</button></div>`;
}
function openPanel(type){
  if(battle||runtime.warping||runtime.encounterLock) return;
  forceCloseDialogue();
  heldDirs.length=0;
  panelType=type;
  panelOverlay.hidden=false;
  document.body.classList.add('modal-open');
  renderPanel();
  updateTabs(); persist();
  playSfx('open');
  const closeBtn=panelWindow.querySelector('.panel-close');
  if(closeBtn) closeBtn.focus({preventScroll:true});
}
function closePanel(){
  if(!panelType) return;
  panelType=null;
  panelOverlay.hidden=true;
  panelWindow.innerHTML='';
  document.body.classList.remove('modal-open');
  updateTabs(); persist();
  playSfx('blip');
}
function renderPanel(){
  if(panelType==='job') renderJobPanel();
  else if(panelType==='dex') renderDexPanel();
  else if(panelType==='route') renderRoutePanel();
}

/* ---------- repair panel ---------- */
function renderJobPanel(){
  const fixed=state.jobNumber===0;
  if(fixed){
    panelWindow.innerHTML=`
      ${panelHead('ORDEN DE TRABAJO · ENTREGADA','¡Trabajo impecable!')}
      <div class="panel-body">
        <div class="job-hero">
          <div class="job-car-box"><img src="${carURL(true)}" alt="Rayo GT reparado"></div>
          <div class="job-hero-copy">
            <h3>EL RAYO GT VUELVE A RUGIR</h3>
            <p>Don Teo ya está dando una vuelta a la manzana. El taller huele a victoria y a aceite nuevo.</p>
            <div class="reward-chips"><span class="chip gold">+320 CR</span><span class="chip lime">+4 TORN</span><span class="chip teal">+90 XP</span></div>
          </div>
        </div>
        <div class="job-complete-box">
          <h3>ORDEN ENTREGADA</h3>
          <p>Has completado <b>${state.completed}</b> reparación${state.completed===1?'':'es'}. Pide otro trabajo a Don Teo o acepta una nueva orden para seguir ganando créditos y tornillos.</p>
          <div class="panel-footer-row">
            <span class="finish-hint">El encargo diario ${state.dailyDone?'ya está cobrado.':'sigue disponible.'}</span>
            <button type="button" class="pixel-btn primary" id="accept-job">ACEPTAR OTRO TRABAJO →</button>
          </div>
        </div>
        <p class="panel-note">Cada reparación terminada da +320 créditos, +4 tornillos y +90 XP de rango. El primer trabajo del día suma +80 créditos extra.</p>
      </div>`;
    const btn=document.getElementById('accept-job');
    if(btn) btn.onclick=acceptNewJob;
    return;
  }
  const number=String(state.jobNumber||48).padStart(4,'0');
  const done=state.tasks.filter(Boolean).length;
  const rows=taskData.map((t,i)=>{
    const isDone=state.tasks[i], diag=state.diagnosed[i];
    const label=isDone?'REPARADO':diag?`REPARAR (${t.cost} ⚙)`:'INSPECCIONAR';
    const desc=isDone?'Pieza nueva instalada · <strong>LISTO</strong>':diag?`${t.clue} · <strong>${t.cost} ${t.cost===1?'tornillo':'tornillos'}</strong>`:'Busca la causa del problema · inspección gratis';
    return `<div class="task-row ${isDone?'done':''}">
      <div class="task-icon">${isDone?'✓':t.icon}</div>
      <div class="task-info"><b>${t.name}</b><small>${desc}</small></div>
      <button type="button" class="task-btn ${diag&&!isDone?'inspect':''}" data-task="${i}" ${isDone?'disabled':''}>${label}</button>
    </div>`;
  }).join('');
  panelWindow.innerHTML=`
    ${panelHead(`ORDEN DE TRABAJO #${number}`,'Bahía de reparación')}
    <div class="panel-body">
      <div class="job-hero">
        <div class="job-car-box"><img src="${carURL(false)}" alt="Rayo GT averiado"></div>
        <div class="job-hero-copy">
          <h3>UN RUGIDO QUE SE APAGA</h3>
          <p>«Mi Rayo ya no tira como antes. Hace un ruido raro al acelerar. ¿Le echas un ojo?» — Don Teo</p>
          <div class="reward-chips"><span class="chip gold">+320 CR</span><span class="chip lime">+4 TORN</span><span class="chip teal">+90 XP</span></div>
        </div>
      </div>
      <div class="task-list">${rows}</div>
      <div class="panel-footer-row">
        <span class="finish-hint" id="job-hint">${done===3?'<b>Todo listo.</b> Entrega el coche para cobrar.':`<b>${done} / 3</b> sistemas reparados. Inspecciona gratis y cambia las piezas con tornillos.`}</span>
        <button type="button" class="pixel-btn primary" id="finish-job" ${done!==3?'disabled':''}>ENTREGAR TRABAJO →</button>
      </div>
      <p class="panel-note">Tornillos disponibles: <b>${state.bolts}</b> ⚙. Si te faltan, explora la Ruta Salvaje: hay chatarra y una caja de herramientas en el taller.</p>
    </div>`;
  panelWindow.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>jobTaskAction(+b.dataset.task));
  const fin=document.getElementById('finish-job');
  if(fin) fin.onclick=finishJob;
}
function jobTaskAction(i){
  if(state.jobNumber===0||i<0||i>=taskData.length) return;
  if(state.tasks[i]) return;
  if(!state.diagnosed[i]){
    state.diagnosed[i]=true;
    save(); playSfx('blip');
    notify(`Falla encontrada: ${taskData[i].clue}`);
  } else {
    if(state.bolts<taskData[i].cost){ notify('Te faltan tornillos. Explora la Ruta Salvaje para conseguir más.'); playSfx('error'); return; }
    state.bolts-=taskData[i].cost; state.tasks[i]=true;
    save(); playSfx('repair');
    notify(`${taskData[i].part} reemplazada. ¡Buen trabajo!`);
  }
  updateUI(); renderPanel();
}
function finishJob(){
  if(state.jobNumber===0||!state.tasks.every(Boolean)) return;
  state.coins+=320; state.bolts+=4; state.rankXP+=90; state.completed+=1; state.jobNumber=0;
  const daily=!state.dailyDone;
  if(daily){ state.dailyDone=true; state.coins+=80; }
  save(); playSfx('win');
  updateUI(); renderPanel();
  notify(`¡Trabajo terminado! +320 CR, +4 tornillos${daily?', +80 encargo diario':''}.`);
}
function acceptNewJob(){
  if(state.jobNumber!==0) return;
  state.jobNumber=48+state.completed;
  state.tasks=[false,false,false]; state.diagnosed=[false,false,false];
  save(); playSfx('open');
  updateUI(); renderPanel();
  notify(`Nueva orden #${String(state.jobNumber).padStart(4,'0')} recibida.`);
}

/* ---------- dex panel ---------- */
function renderDexPanel(){
  const cards=species.map(s=>{
    const known=state.discovered.includes(s.id), owned=state.owned.includes(s.id), inTeam=state.crew.includes(s.id), active=state.crew[0]===s.id;
    let status='???', statusClass='';
    if(owned){
      if(inTeam){ status=active?'EN COMBATE':'EN EQUIPO'; statusClass=active?'in-combat':'in-team'; }
      else { status='CAPTURADA'; statusClass='caught'; }
    } else if(known){ status='VISTA'; statusClass='seen'; }
    let actions='';
    if(owned){
      if(inTeam){
        actions=`<div class="dex-actions">
          <button type="button" data-creature-action="${active?'active':'activate'}" data-creature="${s.id}" ${active?'disabled':''}>${active?'EN COMBATE':'PONER AL FRENTE'}</button>
          <button type="button" class="dex-remove" data-creature-action="remove" data-creature="${s.id}" ${state.crew.length<2?'disabled':''}>RETIRAR</button>
        </div>`;
      } else {
        const full=state.crew.length>=3;
        actions=`<div class="dex-actions"><button type="button" class="dex-single" data-creature-action="${full?'full':'add'}" data-creature="${s.id}" ${full?'disabled':''}>${full?'EQUIPO LLENO (3/3)':'AÑADIR AL EQUIPO'}</button></div>`;
      }
    }
    return `<article class="dex-card ${owned?'owned-card':known?'seen-card':'unknown'}">
      <span class="dex-status ${statusClass}">${status}</span>
      <div class="dex-top">
        <div class="dex-art">${known?`<img class="pixelated" src="${spriteURL(s.id)}" alt="${s.name}">`:'<span class="unknown-mark">?</span>'}</div>
        <div class="dex-meta">
          <h3>${known?s.name:'CRIATURA ???'}</h3>
          <span class="dex-tag ${known?s.type:'unknown'}">${known?s.kind:'DESCONOCIDO'}</span>
          <div class="dex-stats dex-mini-stats"><span>♥ VITALIDAD <b>${known?s.hp:'??'}</b></span><span>✦ POTENCIA <b>${known?s.power:'??'}</b></span></div>
        </div>
      </div>
      <p class="dex-desc">${known?s.desc:'Aún no has encontrado esta criatura. Sal a la Ruta Salvaje y pisa la hierba alta para añadirla al garaje-dex.'}</p>
      ${actions}
    </article>`;
  }).join('');
  panelWindow.innerHTML=`
    ${panelHead('GARAJE-DEX · EQUIPO DE TALLER','Tu banda de chatarra')}
    <div class="panel-body">
      <div class="dex-summary">
        <p>Hasta 3 compañeros en el equipo. El primero lucha en combate; los demás esperan en reserva. Las capturas repetidas dan <b>+5 créditos</b>.</p>
        <span class="dex-count">${state.discovered.length}/${species.length} VISTAS · ${state.owned.length}/${species.length} CAPTURADAS</span>
      </div>
      <div class="dex-grid">${cards}</div>
      <p class="panel-note">Añade criaturas capturadas al equipo o pon una al frente. El equipo nunca puede quedarse vacío.</p>
    </div>`;
  panelWindow.querySelectorAll('[data-creature-action]').forEach(btn=>{
    btn.onclick=()=>{
      const act=btn.dataset.creatureAction;
      if(act==='active'||act==='full') return;
      manageCreature(btn.dataset.creature,act);
    };
  });
}
function manageCreature(id,action){
  if(!state.owned.includes(id)) return;
  if(action==='add'){
    if(state.crew.includes(id)) return;
    if(state.crew.length>=3){ notify('El equipo ya está lleno (3/3). Retira a alguien primero.'); playSfx('error'); return; }
    state.crew.push(id);
    notify(`${getSpecies(id).name} se une al equipo.`);
  } else if(action==='activate'){
    if(!state.crew.includes(id)||state.crew[0]===id) return;
    state.crew=[id,...state.crew.filter(m=>m!==id)];
    notify(`${getSpecies(id).name} pasa al frente del equipo.`);
  } else if(action==='remove'){
    if(!state.crew.includes(id)) return;
    if(state.crew.length<=1){ notify('Debe quedar al menos una criatura en el equipo.'); playSfx('error'); return; }
    state.crew=state.crew.filter(m=>m!==id);
    notify(`${getSpecies(id).name} vuelve a la reserva del garaje-dex.`);
  } else return;
  save(); playSfx('blip'); updateUI(); renderPanel();
}

/* ---------- route guide panel ---------- */
function renderRoutePanel(){
  const wild=species.filter(s=>s.id!=='chispa');
  const rows=wild.map(s=>{
    const seen=state.discovered.includes(s.id), owned=state.owned.includes(s.id);
    return `<div class="route-creature">
      <span class="route-art ${seen?'':'unknown-art'}"><img class="pixelated" src="${spriteURL(s.id)}" alt="${seen?s.name:'criatura desconocida'}"></span>
      <div><b>${seen?s.name:'CRIATURA ???'} <span class="dex-tag ${s.type}" style="margin:0 0 0 4px">${s.kind}</span></b><small>${seen?(owned?'Ya está en tu garaje-dex. Capturarla otra vez da +5 créditos.':s.desc):'Se deja ver entre la hierba alta. ¡Pisa con cuidado!'}</small></div>
    </div>`;
  }).join('');
  panelWindow.innerHTML=`
    ${panelHead('RUTA SALVAJE · GUÍA DE CAMPO','Kilómetro 07')}
    <div class="panel-body">
      <div class="dex-summary">
        <p>La ruta del Valle del Motor esconde criaturas entre la hierba alta. La entrada del taller está al norte, en el camino principal.</p>
        <span class="dex-count">${state.discovered.length}/${species.length} VISTAS</span>
      </div>
      <div class="route-cards">${rows}</div>
      <div class="route-tips">
        <h3>CONSEJOS DE RUTA</h3>
        <ul>
          <li>Camina por la <b>hierba alta</b> para que aparezca una criatura salvaje.</li>
          <li>Baja su vitalidad antes de lanzar el <b>imán de captura</b> (gasta 1 tornillo): así aciertas mucho más.</li>
          <li>Busca <b>chatarra brillante</b> y la caja de herramientas del taller para conseguir tornillos.</li>
          <li>Los tipos se contrarrestan: Chispa vence a Musgo, Musgo a Burbuja y Burbuja a Chispa.</li>
        </ul>
      </div>
      <div class="panel-foot">
        <span class="panel-note">Pulsa A junto a carteles y personajes para hablar con ellos.</span>
        <button type="button" class="pixel-btn primary" data-close-panel>VOLVER A LA RUTA →</button>
      </div>
    </div>`;
}

/* ============================================================
   INTERACTIONS
   ============================================================ */
function interact(){
  if(dialogue){ advanceDialogue(); return; }
  if(isUiBlocked()) return;
  const p=runtime.player;
  const map=getMap(runtime.mapKey);
  const d=DIRS[p.dir];
  const tx=p.x+d.dx, ty=p.y+d.dy;
  const warp=map.warps[tx+','+ty];
  if(warp){ warpTo(warp.map,warp.x,warp.y,warp.dir); return; }
  const npc=npcAt(map,tx,ty);
  if(npc){ talkNPC(npc); return; }
  const obj=objectAt(map,tx,ty);
  if(obj){ handleObject(obj); return; }
  const tile=tileAt(map,tx,ty);
  if(tile==='w'){ say([{speaker:'NICO',text:'El agua del radiador está helada. Mejor no nadar.'}]); return; }
  if(tile==='t'){ say([{speaker:'NICO',text:'Un árbol frondoso. Huele a resina y a aceite de motor.'}]); return; }
}

function faceNpc(npc){
  const p=runtime.player;
  const dx=p.x-npc.x, dy=p.y-npc.y;
  if(Math.abs(dx)>Math.abs(dy)) npc.dir=dx>0?'right':'left';
  else npc.dir=dy>0?'down':'up';
  npc.talkUntil=runtime.time+1800;
}

function talkNPC(npc){
  faceNpc(npc);
  if(npc.id==='dono') talkDono();
  else if(npc.id==='rita') talkRita();
  else if(npc.id==='beto') talkBeto();
  else say([{speaker:npc.name,text:'¡Hola, Nico!'}]);
}
function talkDono(){
  const pages=[];
  if(state.jobNumber===0){
    pages.push({speaker:'DON TEO',text:'¡Ese Rayo GT vuelve a rugir! Eres todo un mecánico.'});
    pages.push({speaker:'DON TEO',text:'Cuando quieras, abre la orden de trabajo y acepta otro encargo. Siempre hay motores esperando.'});
  } else if(state.tasks.every(Boolean)){
    pages.push({speaker:'DON TEO',text:'El Rayo ya suena redondo. ¡Entrega el trabajo en la orden del Taller y cobra tu recompensa!'});
  } else if(!state.diagnosed.some(Boolean)){
    pages.push({speaker:'DON TEO',text:'Mi Rayo tose al acelerar y huele raro. ¿Le echas un ojo?'});
    pages.push({speaker:'DON TEO',text:'Acércate al coche y pulsa A para abrir la orden de trabajo. Inspeccionar cada sistema es gratis.'});
  } else {
    const pending=taskData.map((t,i)=>({t,i})).filter(x=>!state.tasks[x.i]);
    const next=pending[0];
    pages.push({speaker:'DON TEO',text:`Vas por buen camino. Lo siguiente que falta es: ${next.t.name.toLowerCase()}.`});
    pages.push({speaker:'DON TEO',text:state.diagnosed[next.i]?`Ya sabes qué falla: ${next.t.clue} Necesitas ${next.t.cost} tornillo${next.t.cost>1?'s':''}.`:'Inspecciona esa pieza en la orden del taller para descubrir la falla.'});
  }
  if(!state.flags.donoGift){
    state.flags.donoGift=true; state.bolts+=1; save(); updateUI();
    playSfx('capture');
    pages.push({speaker:'DON TEO',text:'Toma, un tornillo de repuesto para lo que necesites. ¡+1 tornillo!'});
  }
  say(pages);
}
function talkRita(){
  const pages=[
    {speaker:'RITA',text:'¡Hola, Nico! La hierba alta está llena de criaturas. Pisa con cuidado y saldrán a tu encuentro.'},
    {speaker:'RITA',text:'Antes de usar el imán de captura, debilítalas: con la vitalidad baja el imán acierta mucho más.'}
  ];
  if(!state.flags.ritaGift){
    state.flags.ritaGift=true; state.bolts+=2; save(); updateUI();
    playSfx('capture');
    pages.push({speaker:'RITA',text:'Te regalo dos tornillos para el imán. ¡Suerte en la ruta! (+2 tornillos)'});
  } else {
    pages.push({speaker:'RITA',text:'Los tornillos también sirven para reparar el Rayo GT de Don Teo. ¡No los malgastes!'});
  }
  say(pages);
}
function talkBeto(){
  say([
    {speaker:'BETO',text:'¡Eh, Nico! ¿Sabías que las criaturas se ayudan entre sí?'},
    {speaker:'BETO',text:'Chispa vence a Musgo; Musgo a Burbuja; y Burbuja apaga a Chispa. ¡Elige bien tu movimiento!'},
    {speaker:'BETO',text:'Si capturas una criatura que ya tienes, te dan 5 créditos por piezas. ¡La primera captura da 20 y se une al equipo!'}
  ]);
}

function handleObject(obj){
  switch(obj.type){
    case 'car': openPanel('job'); break;
    case 'computer': openPanel('dex'); break;
    case 'toolbox': {
      if(!state.flags.toolbox){
        state.flags.toolbox=true; state.bolts+=2; save(); updateUI(); playSfx('capture');
        say([{speaker:'CAJA DE HERRAMIENTAS',text:'Entre las llaves oxidadas encuentras dos tornillos en buen estado. ¡+2 tornillos!'}]);
      } else {
        say([{speaker:'CAJA DE HERRAMIENTAS',text:'Solo quedan llaves oxidadas y una llave inglesa sin dueño.'}]);
      }
      break;
    }
    case 'radio':
      playSfx('blip');
      say([{speaker:'RADIO',text:'«...y el Rayo GT vuelve a rugir en el Valle del Motor...» La vieja radio suena entre interferencias.'}]);
      break;
    case 'bench':
      say([{speaker:'MESA DE TRABAJO',text:'Sobre la mesa hay un manual abierto: «Cómo domar un motor y a su criatura». Lo importante: debilita antes de capturar.'}]);
      break;
    case 'plant':
      say([{speaker:'NICO',text:'Un potus metálico. Parece que le gusta el olor a aceite.'}]);
      break;
    case 'shelf':
      say([{speaker:'ESTANTERÍA',text:'Repuestos, botes de aceite y una radio vieja. Nada que necesites ahora mismo.'}]);
      break;
    case 'cabinet':
      say([{speaker:'ARCHIVADOR',text:'Órdenes de trabajo antiguas, todas firmadas por Don Teo. La próxima está en blanco.'}]);
      break;
    case 'sign': handleSign(obj); break;
    case 'scrap': handleScrap(obj); break;
    default: break;
  }
}
function handleSign(obj){
  const lines={
    signTaller:[{speaker:'CARTEL',text:'TALLER SALVAJE — «Si tose, aquí lo curamos». Bahía de reparación al norte. Entra por la puerta.'}],
    signGrass:[{speaker:'CARTEL',text:'CUIDADO: HIERBA ALTA. Las criaturas salvajes saltan al caminar. Debilítalas antes de usar el imán de captura.'}],
    signRoute:[{speaker:'CARTEL',text:'VALLE DEL MOTOR — Ruta 07. Próximo desguace: Km 12. Taller Salvaje a 200 metros.'}]
  };
  say(lines[obj.id]||[{speaker:'CARTEL',text:'La pintura está tan borrada que no se puede leer.'}]);
}
function handleScrap(obj){
  if(!state.flags.scrap[obj.index]){
    state.flags.scrap[obj.index]=true;
    const gain=1+Math.floor(Math.random()*3);
    state.bolts+=gain; save(); updateUI(); playSfx('capture');
    say([{speaker:'CHATARRA',text:`Entre los engranajes oxidados encuentras ${gain} tornillo${gain===1?'':'s'} aprovechable${gain===1?'':'s'}. ¡+${gain} tornillo${gain===1?'':'s'}!`}]);
  } else {
    say([{speaker:'CHATARRA',text:'Ya registraste este montón. Solo queda chatarra oxidada.'}]);
  }
}

/* ---------- top navigation ---------- */
function handleTab(view){
  if(battle||runtime.warping||runtime.encounterLock) return;
  if(panelType) closePanel();
  forceCloseDialogue();
  heldDirs.length=0;
  playSfx('blip');
  if(view==='garage'){
    if(runtime.mapKey!=='taller'){
      warpTo('taller',7,8,'up',()=>openPanel('job'));
    } else openPanel('job');
  } else if(view==='wilds'){
    if(runtime.mapKey!=='ruta'){
      warpTo('ruta',5,5,'down',()=>notify('Ruta salvaje: pisa la hierba alta para buscar criaturas.'));
    } else openPanel('route');
  } else if(view==='collection'){
    openPanel('dex');
  }
}

/* ============================================================
   BATTLES
   ============================================================ */
const battleWindow=document.getElementById('battle-window');
const battleOverlay=document.getElementById('battle-overlay');
const STRONG={ember:'moss',tide:'ember',moss:'tide'};
function typeMult(atk,def){
  if(STRONG[atk]===def) return {mult:1.5,label:'¡Es muy eficaz!'};
  if(STRONG[def]===atk) return {mult:0.65,label:'No es muy eficaz...'};
  return {mult:1,label:''};
}
function clearBattleTimers(){ battleTimers.forEach(t=>clearTimeout(t)); battleTimers=[]; }
function later(fn,ms){
  const id=setTimeout(()=>{ battleTimers=battleTimers.filter(t=>t!==id); fn(); },ms);
  battleTimers.push(id);
}
function focusBattleMenu(){
  requestAnimationFrame(()=>{
    if(!battle||battleOverlay.hidden) return;
    const btn=battleWindow.querySelector('#battle-menu button:not([disabled])');
    if(btn) btn.focus({preventScroll:true});
  });
}

function openBattle(enemyId){
  if(battle||runtime.warping) return;
  clearBattleTimers();
  const ownId=state.crew[0]||'chispa';
  const own=getSpecies(ownId), enemy=getSpecies(enemyId);
  battle={
    enemyId, enemyLv:2, enemyHP:enemy.hp, enemyMax:enemy.hp, enemyPwr:enemy.power,
    playerId:ownId, playerLv:playerLevel(), playerHP:own.hp, playerMax:own.hp, playerPwr:own.power,
    turn:'player', menu:'main', ended:false, result:null,
    log:`¡Un ${enemy.name} salvaje apareció!`, busy:false
  };
  runtime.encounterLock=false;
  heldDirs.length=0;
  battleOverlay.hidden=false;
  document.body.classList.add('modal-open');
  renderBattle();
  playSfx('encounter');
}

function renderBattle(opts={}){
  if(!battle) return;
  const enemy=getSpecies(battle.enemyId), own=getSpecies(battle.playerId);
  const pct=Math.max(0,Math.round(battle.enemyHP/battle.enemyMax*100));
  const ppct=Math.max(0,Math.round(battle.playerHP/battle.playerMax*100));
  const hpClass=pct>50?'':pct>20?'mid':'low';
  const phpClass=ppct>50?'':ppct>20?'mid':'low';
  let eCls='', pCls='';
  if(opts.enemyHit) eCls+='hit ';
  if(opts.capture) eCls+='wobble ';
  if(opts.caught) eCls+='caught ';
  if(battle.ended&&battle.result==='win') eCls+='fainted ';
  if(opts.playerHit) pCls+='hit ';
  if(battle.ended&&battle.result==='lose') pCls+='fainted ';

  let menuHtml='';
  if(battle.ended){
    const label=battle.result==='lose'?'VOLVER AL TALLER →':'CONTINUAR →';
    menuHtml=`<button type="button" class="pixel-btn primary battle-continue" id="battle-continue">${label}</button>`;
  } else if(battle.menu==='moves'&&battle.turn==='player'){
    menuHtml=`<div class="battle-moves">
      <button type="button" class="pixel-btn" data-move="1"><span class="mv-type">${own.kind} · POT ${own.power}</span>${own.move}</button>
      <button type="button" class="pixel-btn" data-move="2"><span class="mv-type">${own.kind} · POT ${Math.round(own.power*1.3)}</span>${own.move2}</button>
      <button type="button" class="pixel-btn battle-back" data-battle-back>← VOLVER</button>
    </div>`;
  } else {
    const dis=battle.turn!=='player'?'disabled':'';
    menuHtml=`<div class="battle-actions">
      <button type="button" class="pixel-btn" data-menu="fight" ${dis}>LUCHAR</button>
      <button type="button" class="pixel-btn capture-btn" data-menu="capture" ${dis}>IMÁN · 1 TORN</button>
      <button type="button" class="pixel-btn" data-menu="run" ${dis}>HUIR</button>
    </div>`;
  }

  let fxHtml='';
  if(opts.dmgEnemy) fxHtml+=`<span class="dmg-pop enemy">−${opts.dmgEnemy}</span>`;
  if(opts.dmgPlayer) fxHtml+=`<span class="dmg-pop player">−${opts.dmgPlayer}</span>`;
  if(opts.capture) fxHtml+=`<img class="magnet-fly pixelated" src="${getMagnetURL()}" alt="">`;
  if(opts.fxTag) fxHtml+=`<span class="battle-tag">${opts.fxTag}</span>`;

  battleWindow.innerHTML=`
    <div class="battle-scene" id="battle-scene">
      <img class="battle-bg" src="${getBattleBgURL()}" alt="">
      <div class="battle-info enemy">
        <div class="bi-head"><b>${enemy.name}<span class="bi-type ${enemy.type}">${enemy.kind}</span></b><span>NVL. ${battle.enemyLv}</span></div>
        <div class="bi-hp ${hpClass}"><span style="width:${pct}%"></span></div>
      </div>
      <img class="battle-sprite enemy ${eCls}" src="${spriteURL(enemy.id)}" alt="${enemy.name}">
      <div class="battle-info player">
        <div class="bi-head"><b>${own.name}<span class="bi-type ${own.type}">${own.kind}</span></b><span>NVL. ${battle.playerLv}</span></div>
        <div class="bi-hp ${phpClass}"><span style="width:${ppct}%"></span></div>
        <div class="bi-foot"><span class="bi-hpnum">PS ${Math.max(0,battle.playerHP)} / ${battle.playerMax}</span></div>
      </div>
      <img class="battle-sprite player ${pCls}" src="${spriteURL(own.id)}" alt="${own.name}">
      <div class="battle-fx">${fxHtml}</div>
    </div>
    <div class="battle-dock">
      <div class="battle-msg" id="battle-msg">${battle.log}</div>
      <div class="battle-menu" id="battle-menu">${menuHtml}</div>
    </div>`;

  battleWindow.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>{
    if(!battle||battle.turn!=='player'||battle.ended) return;
    const m=b.dataset.menu;
    if(m==='fight'){ battle.menu='moves'; renderBattle(); playSfx('blip'); }
    else if(m==='capture'){ tryCapture(); }
    else if(m==='run'){ tryRun(); }
  });
  battleWindow.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>playerAttack(+b.dataset.move));
  const back=battleWindow.querySelector('[data-battle-back]');
  if(back) back.onclick=()=>{ if(!battle||battle.turn!=='player'||battle.ended) return; battle.menu='main'; renderBattle(); playSfx('blip'); };
  const cont=battleWindow.querySelector('#battle-continue');
  if(cont) cont.onclick=finishBattle;
  if(battle&&!battle.ended&&battle.turn==='player'&&!opts.noFocus) focusBattleMenu();
}

function playerAttack(move){
  if(!battle||battle.ended||battle.turn!=='player') return;
  const own=getSpecies(battle.playerId), enemy=getSpecies(battle.enemyId);
  battle.turn='busy'; battle.menu='main';
  const special=move===2;
  const base=special?Math.round(battle.playerPwr*1.3):battle.playerPwr;
  const eff=typeMult(own.type,enemy.type);
  const dmg=Math.max(1,Math.round((base+Math.floor(Math.random()*5))*eff.mult));
  battle.enemyHP=Math.max(0,battle.enemyHP-dmg);
  battle.log=`¡${own.name} usó ${special?own.move2:own.move}!${eff.label?' '+eff.label:''} −${dmg} PS`;
  playSfx('hit');
  renderBattle({enemyHit:true,dmgEnemy:dmg});
  if(battle.enemyHP<=0){ later(winBattle,520); return; }
  later(enemyTurn,780);
}

function winBattle(){
  if(!battle||battle.ended) return;
  const enemy=getSpecies(battle.enemyId);
  battle.ended=true; battle.result='win'; battle.turn='done';
  state.coins+=35; state.rankXP+=25; state.battlesWon+=1;
  save(); updateUI();
  battle.log=`¡${enemy.name} se debilita! Ganas 35 créditos y 25 XP de rango.`;
  renderBattle(); playSfx('win');
}

function enemyTurn(){
  if(!battle||battle.ended) return;
  const enemy=getSpecies(battle.enemyId), own=getSpecies(battle.playerId);
  battle.turn='busy';
  const special=Math.random()<0.35;
  const base=special?Math.round(battle.enemyPwr*1.3):battle.enemyPwr;
  const eff=typeMult(enemy.type,own.type);
  const dmg=Math.max(1,Math.round((base+Math.floor(Math.random()*5))*eff.mult));
  battle.playerHP=Math.max(0,battle.playerHP-dmg);
  battle.log=`${enemy.name} usó ${special?enemy.move2:enemy.move}!${eff.label?' '+eff.label:''} −${dmg} PS`;
  playSfx('hit');
  renderBattle({playerHit:true,dmgPlayer:dmg});
  later(()=>{
    if(!battle||battle.result) return;
    if(battle.playerHP<=0){ loseBattle(); return; }
    battle.turn='player'; battle.menu='main';
    battle.log=`¿Qué hará ${own.name}?`;
    renderBattle();
  },720);
}

function loseBattle(){
  if(!battle||battle.ended) return;
  const own=getSpecies(battle.playerId);
  battle.ended=true; battle.result='lose'; battle.turn='done';
  battle.log=`¡${own.name} no puede más! Vuelves al taller a recargar fuerzas.`;
  renderBattle(); playSfx('lose');
}

function tryRun(){
  if(!battle||battle.ended||battle.turn!=='player') return;
  battle.turn='busy'; battle.menu='main';
  if(Math.random()<0.8){
    battle.ended=true; battle.result='run'; battle.turn='done';
    battle.log='Escapas del combate sin problemas.';
    renderBattle(); playSfx('blip');
  } else {
    battle.log='¡No pudiste escapar!';
    renderBattle(); playSfx('error');
    later(()=>{ if(battle&&!battle.ended) enemyTurn(); },650);
  }
}

function tryCapture(){
  if(!battle||battle.ended||battle.turn!=='player') return;
  if(state.bolts<1){
    battle.log='No tienes tornillos para alimentar el imán. Busca chatarra en la ruta o habla con Rita.';
    renderBattle(); playSfx('error'); return;
  }
  state.bolts-=1; save(); updateHUD();
  const ratio=battle.enemyHP/battle.enemyMax;
  const chance=Math.min(0.92,ratio<0.38?0.85:0.30+(1-ratio)*0.35);
  battle.turn='busy'; battle.menu='main';
  battle.log='Lanzas el imán de captura...';
  playSfx('throw');
  renderBattle({capture:true});
  const success=Math.random()<chance;
  later(()=>{
    if(!battle||battle.ended) return;
    if(success) captureSuccess();
    else {
      battle.log='El imán chisporrotea y la criatura se escapa. ¡Debilítala más!';
      renderBattle(); playSfx('error');
      later(()=>{ if(battle&&!battle.ended) enemyTurn(); },760);
    }
  },950);
}

function captureSuccess(){
  if(!battle) return;
  const enemy=getSpecies(battle.enemyId);
  battle.ended=true; battle.result='captured'; battle.turn='done';
  if(!state.discovered.includes(enemy.id)) state.discovered.push(enemy.id);
  const first=!state.owned.includes(enemy.id);
  let joined=false;
  if(first){
    state.owned.push(enemy.id); state.captures+=1;
    if(state.crew.length<3){ state.crew.push(enemy.id); joined=true; }
  }
  state.coins+=first?20:5;
  battle.log=first
    ?(joined?`¡Clic! ${enemy.name} se une al equipo. +20 créditos.`:`¡Clic! ${enemy.name} queda en la reserva del garaje-dex. +20 créditos.`)
    :`¡Clic! ${enemy.name} ya estaba en tu garaje-dex. +5 créditos por piezas.`;
  save(); updateUI(); playSfx('capture');
  renderBattle({caught:true,fxTag:'¡CAPTURADA!'});
}

function finishBattle(){
  if(!battle) return;
  const result=battle.result;
  clearBattleTimers();
  battle=null;
  battleOverlay.hidden=true;
  battleWindow.innerHTML='';
  if(panelType) closePanel();
  document.body.classList.remove('modal-open');
  if(document.activeElement&&typeof document.activeElement.blur==='function') document.activeElement.blur();
  runtime.encounterGrace=3;
  updateUI(); save();
  if(result==='lose'){
    warpTo('taller',7,8,'up',()=>{
      say([{speaker:'DON TEO',text:'¡Vaya golpe! Descansa un poco. Tu equipo ya está recuperado, vuelve cuando quieras.'}]);
    });
  } else {
    notify(result==='captured'?'¡Nueva criatura en tu garaje-dex!':result==='win'?'¡Combate ganado! +35 créditos.':'Vuelves a la ruta.');
  }
}

/* ============================================================
   INIT + EVENTS
   ============================================================ */
function init(){
  initMapState();
  updateUI();

  document.querySelectorAll('.tab').forEach(b=>{
    b.addEventListener('click',()=>{ handleTab(b.dataset.view); b.blur(); });
  });
  const brand=document.getElementById('brand-home');
  if(brand) brand.addEventListener('click',e=>{ e.preventDefault(); handleTab('garage'); });

  document.querySelectorAll('[data-open]').forEach(b=>{
    b.addEventListener('click',()=>{ if(!battle) handleTab(b.dataset.open); });
  });

  panelOverlay.addEventListener('click',e=>{ if(e.target===panelOverlay) closePanel(); });
  panelWindow.addEventListener('click',e=>{
    if(e.target.closest('[data-close-panel]')) closePanel();
  });

  document.getElementById('dialogue').addEventListener('click',()=>advanceDialogue());

  document.getElementById('sound-toggle').addEventListener('click',()=>{
    state.sound=!state.sound;
    updateSoundButton(); save();
    if(state.sound){ playSfx('capture'); notify('Sonido activado.'); }
    else notify('Sonido desactivado.');
  });

  const dpad=document.querySelector('.dpad');
  if(dpad){
    dpad.querySelectorAll('[data-dir]').forEach(btn=>{
      const dir=btn.dataset.dir;
      const press=e=>{
        e.preventDefault();
        btn.classList.add('held');
        try{ btn.setPointerCapture&&btn.setPointerCapture(e.pointerId); }catch{}
        if(!isUiBlocked()){
          if(!heldDirs.includes(dir)) heldDirs.push(dir);
          queuedDir=dir;
        }
      };
      const release=()=>{
        btn.classList.remove('held');
        const i=heldDirs.indexOf(dir);
        if(i>=0) heldDirs.splice(i,1);
      };
      btn.addEventListener('pointerdown',press);
      btn.addEventListener('pointerup',release);
      btn.addEventListener('pointercancel',release);
      btn.addEventListener('lostpointercapture',release);
      btn.addEventListener('contextmenu',e=>e.preventDefault());
    });
  }
  const btnAction=document.getElementById('btn-action');
  if(btnAction) btnAction.addEventListener('click',e=>{
    e.preventDefault(); btnAction.blur();
    if(battle||panelType) return;
    if(dialogue){ advanceDialogue(); return; }
    if(!isUiBlocked()) interact();
  });
  const btnMenu=document.getElementById('btn-menu');
  if(btnMenu) btnMenu.addEventListener('click',e=>{
    e.preventDefault(); btnMenu.blur();
    if(battle) return;
    if(panelType){ closePanel(); return; }
    if(dialogue){ advanceDialogue(); return; }
    openHelp();
  });

  const touch=document.getElementById('touch-controls');
  if(touch) touch.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});

  window.addEventListener('resize',updateCamera);

  const isTouch=matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:760px)').matches;
  setTimeout(()=>{
    if(!battle&&!panelType&&!dialogue) notify(isTouch
      ?'Muévete con la cruceta y pulsa A para interactuar.'
      :'Muévete con flechas/WASD o la cruceta. Pulsa A frente a algo para interactuar.');
  },550);

  requestAnimationFrame(frame);

  window.__TS_DEBUG__={
    get state(){ return state; },
    get runtime(){ return runtime; },
    get battle(){ return battle; },
    get panel(){ return panelType; },
    get dialogue(){ return dialogue; },
    get maps(){ return maps; },
    getMap, isWalkable, tileAt, openBattle, handleTab, interact, openPanel, closePanel, warpTo,
    say, advanceDialogue, finishJob, jobTaskAction, acceptNewJob, manageCreature, finishBattle,
    triggerEncounter, playerAttack, enemyTurn, tryCapture, tryRun, winBattle, loseBattle,
    updateUI
  };
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();
