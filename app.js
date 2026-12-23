import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import * as R from './rules.js?v=d72cf475d3';
import {LOOK,STYLE_NAMES} from './rooms.js?v=d72cf475d3';
import {buildHouse,HOUSES} from './houses.js?v=d72cf475d3';
{
const $=id=>document.getElementById(id);
const I=window.ICONS;
const VERSION='0.7.0';
const SAVE='hearthcove-preview-v1'; // keep this key: saves must survive updates
$('ver').textContent='v'+VERSION;
if(navigator.standalone)document.documentElement.classList.add('sa');
const {CH,GEN,PLOTS,COLS,ROWS}=R;

// energy items drawn as svg
const boltSvg=n=>{const b='<path d="M23 2 7 23h11l-3 15 18-22H21z" fill="#ffc21f" stroke="#b9620a" stroke-width="2.5" stroke-linejoin="round"/>';
 const g=[`<g transform="translate(10 6) scale(.8)">${b}</g>`,`<g transform="translate(2 8) scale(.7)">${b}</g><g transform="translate(18 4) scale(.75)">${b}</g>`,
 `<rect x="10" y="8" width="28" height="36" rx="8" fill="#ffe9a8" stroke="#b9620a" stroke-width="2.5"/><rect x="14" y="3" width="20" height="7" rx="2" fill="#c27a3a" stroke="#6b3d14" stroke-width="2"/><g transform="translate(13 12) scale(.6)">${b}</g>`,
 `<circle cx="24" cy="24" r="18" fill="#9ad8ff" stroke="#2f6fb0" stroke-width="2.5"/><circle cx="24" cy="24" r="12" fill="#fff6"/><g transform="translate(12 10) scale(.65)">${b}</g>`][n];
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${g}</svg>`)};
for(let i=0;i<4;i++)I['bolt'+(i+1)]=boltSvg(i);
const icon=c=>c.g?I[GEN[c.g].img]:I[CH[c.k].items[c.t]];
const nameOf=c=>c.g?GEN[c.g].n+' '+['','I','II','III'][c.l||1]:CH[c.k].names[c.t];
const ROMAN=['','I','II','III'];

/* ---------- state ---------- */
let S;
function load(){
  const h=window.claude?.hot?.data;
  if(h&&h.board)return R.migrate(h);
  try{const j=JSON.parse(localStorage.getItem(SAVE));if(j&&j.board)return R.migrate(j)}catch(e){}
  return R.fresh();
}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}
window.claude?.hot?.snapshot?.(()=>S);

/* ---------- HUD ---------- */
const fmt=n=>n.toLocaleString('en-US');
$('ava').innerHTML=`<img src="${I.v_Rogue}" alt="">`;
function hud(){
  $('vE').textContent=S.energy;$('vC').textContent=fmt(S.coins);$('vG').textContent=fmt(S.gems);$('lvl').textContent=S.lvl;
  $('xpb').style.width=Math.min(100,100*S.xp/R.xpNeed(S.lvl))+'%';
}
const bump=id=>{const e=$(id);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')};
setInterval(()=>{
  if(!S)return;
  const now=Date.now();if(R.regen(S,now)+R.tideRegen(S,now)){hud();save()}
  if(S.energy>=R.ENERGY_MAX){$('eT').textContent='Full';return}
  const s=Math.max(0,Math.ceil((R.REGEN_MS-(Date.now()-S.eAt))/1000));$('eT').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
},250);
// ember dragons tap generators for you (charges build up to 5 while you're away from the board)
setInterval(()=>{
  if(!S||!S.roost.length)return;
  S.emberAcc=Math.min(5,S.emberAcc+R.emberRate(S));
  if(!$('board').classList.contains('on')||S.emberAcc<1||drag)return;
  const gens=S.board.map((c,i)=>[c,i]).filter(([c])=>c&&c.g);if(!gens.length)return;
  const need={};S.orders.forEach(o=>o.wants.forEach(w=>need[w.k]=1));
  const pick=gens.filter(([c])=>need[c.g]);const [c,i]=(pick.length?pick:gens)[Math.floor(Math.random()*(pick.length||gens.length))];
  const j=nearestEmpty(i);if(j<0)return;
  S.emberAcc--;const d=R.genDrop(c,Math.random,S);S.board[j]=d;discover(d.k,d.t,false);
  const p=cellCenter(i),r=$('grid').getBoundingClientRect();
  flyTo(I.dr_ember_3,{x:r.left-30,y:r.top-20},{getBoundingClientRect:()=>({left:p.x-20,top:p.y-20,width:40,height:40})},()=>{popItem(i);drawItem(j,'pop');after()},54);
},1000);
// gems -> energy refill (the safety valve)
const REFILL={gems:20,energy:60};
$('pE').onclick=()=>{
  const ok=S.gems>=REFILL.gems;
  modal(`<h2 class="tt">Need energy?</h2><p>Energy refills by itself (1 every ${R.REGEN_MS/1000} s, up to ${R.ENERGY_MAX}). Serving orders and burning items in the hearth fire also give some back.</p>
   <button class="btn tt${ok?'':' off'}" id="mRef"><svg viewBox="0 0 40 40" class="bi"><use href="#i-bolt"/></svg>+${REFILL.energy} for <svg viewBox="0 0 40 40" class="bi"><use href="#i-gem"/></svg>${REFILL.gems}</button>`);
  $('mRef').onclick=()=>{if(S.gems<REFILL.gems)return;S.gems-=REFILL.gems;S.energy+=REFILL.energy;closeModal();hud();bump('pE');save()};
};
function modal(html){$('mBody').innerHTML=html;$('modal').classList.add('on')}
function closeModal(){$('modal').classList.remove('on')}
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('.mx'))closeModal()});

/* ---------- toast & fx ---------- */
let tT;
function toast(html,ms=1400){const t=$('toast');t.innerHTML=html;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
function burst(x,y,size){
  const fl=document.createElement('div');fl.className='fx flash';fl.style.cssText=`left:${x}px;top:${y}px;width:${size*1.3}px;height:${size*1.3}px`;document.body.appendChild(fl);setTimeout(()=>fl.remove(),550);
  const b=document.createElement('div');b.className='fx burst';b.style.cssText=`left:${x}px;top:${y}px;width:${size}px;height:${size}px`;document.body.appendChild(b);setTimeout(()=>b.remove(),500);
  for(let i=0;i<8;i++){const s=document.createElement('div');s.className='fx spark';const a=i/8*Math.PI*2,d=size*.7;
   s.style.cssText=`left:${x-5}px;top:${y-5}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),650)}
}
function flyTo(src,from,el,done,size=40){
  const r=el.getBoundingClientRect();
  const f=document.createElement('img');f.src=src;f.className='fx fly';f.style.cssText=`left:${from.x}px;top:${from.y}px;width:${size}px;height:${size}px`;document.body.appendChild(f);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.left=(r.left+r.width/2)+'px';f.style.top=(r.top+r.height/2)+'px';f.style.transform='translate(-50%,-50%) scale(.6)'}));
  setTimeout(()=>{f.remove();done&&done()},620);
}
const fly=(src,from,toId,done)=>{const r=$(toId).getBoundingClientRect();flyTo(src,from,{getBoundingClientRect:()=>({left:r.left,top:r.top,width:28,height:r.height})},done)};
const coinImg='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#ffc83a" stroke="#b26c0c" stroke-width="2.5"/><circle cx="20" cy="20" r="11" fill="none" stroke="#c98612" stroke-width="2"/></svg>');
const gemImg='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M8 15 14 7h12l6 8-12 17z" fill="#b44ee6" stroke="#5b1590" stroke-width="2.3" stroke-linejoin="round"/></svg>');

/* ---------- BOARD ---------- */
const grid=$('grid');
let cs=50,pad=6,sel=-1;
const cells=[],items=[];
function layout(){
  const land=innerWidth>innerHeight*1.1;
  document.body.classList.toggle('land',land);
  const top=parseFloat(getComputedStyle($('bwrap')).top)||70;
  let availW,availH;
  if(land){availW=innerWidth-300-24;availH=innerHeight-top-12}
  else{availW=Math.min(innerWidth-16,560);availH=innerHeight-top-$('orders').offsetHeight-$('info').offsetHeight-34}
  cs=Math.floor(Math.max(34,Math.min((availW-2*pad)/COLS,(availH-2*pad)/ROWS,76)));
  grid.style.width=(cs*COLS+2*pad)+'px';grid.style.height=(cs*ROWS+2*pad)+'px';
  cells.forEach((c,i)=>{const x=i%COLS,y=i/COLS|0;Object.assign(c.style,{left:pad+x*cs+2+'px',top:pad+y*cs+2+'px',width:cs-4+'px',height:cs-4+'px'})});
  items.forEach((e,i)=>e&&pos(e,i));
}
function pos(e,i){const x=i%COLS,y=i/COLS|0;Object.assign(e.style,{left:pad+x*cs+'px',top:pad+y*cs+'px',width:cs+'px',height:cs+'px'})}
for(let i=0;i<COLS*ROWS;i++){const c=document.createElement('div');c.className='cell '+(((i%COLS)+(i/COLS|0))%2?'b':'a');grid.appendChild(c);cells.push(c)}
function itemHtml(c){return `<img src="${icon(c)}" alt="">${c.g?`<span class="gl">${ROMAN[c.l||1]}</span>`:''}`}
function drawItem(i,anim){
  if(items[i]){items[i].remove();items[i]=null}
  const c=S.board[i];if(!c)return;
  const e=document.createElement('div');e.className='it'+(c.g?' gen g'+(c.l||1):'')+(c.s?' seal':'')+(anim?' '+anim:'');
  e.innerHTML=itemHtml(c);pos(e,i);grid.appendChild(e);items[i]=e;
}
function drawBoard(){for(let i=0;i<COLS*ROWS;i++)drawItem(i);markWanted();drawBar()}
function cellAt(cx,cy){const r=grid.getBoundingClientRect();const x=Math.floor((cx-r.left-pad)/cs),y=Math.floor((cy-r.top-pad)/cs);return x<0||y<0||x>=COLS||y>=ROWS?-1:y*COLS+x}
function cellCenter(i){const r=grid.getBoundingClientRect();return{x:r.left+pad+(i%COLS+.5)*cs,y:r.top+pad+((i/COLS|0)+.5)*cs}}
function nearestEmpty(i){
  const x0=i%COLS,y0=i/COLS|0;let best=-1,bd=1e9;
  S.board.forEach((c,j)=>{if(c)return;const d=Math.hypot(j%COLS-x0,(j/COLS|0)-y0)+Math.random()*.01;if(d<bd){bd=d;best=j}});return best;
}
function chainRow(k,cur){const d=S.disc[k]??-1;return CH[k].items.map((it,t)=>t<=d?`<img src="${I[it]}" class="${t===cur?'cur':''}" alt="">`:'<span>?</span>').join('')}
function showInfo(c){
  if(!c)return;
  $('infIc').src=icon(c);$('infIc').style.visibility='';
  if(c.g){const l=c.l||1,dr=R.GEN_DROP[l];
    const odds=dr.map((p,t)=>p?`${CH[c.g].names[t]} ${Math.round(p*100)}%`:'').filter(Boolean).join(', ');
    $('infTx').innerHTML=`<b>${nameOf(c)}</b>Tap: 1 energy. Makes ${odds}.${l<R.GEN_MAX?` Merge two to level ${ROMAN[l+1]}.`:' Top level!'}<div class="ch">${chainRow(c.g,-1)}</div>`;return}
  const ch=CH[c.k];
  if(ch.dragon&&!c.s){const pw=R.DRAGON_POWER[c.t],sk=R.DRAGON[c.k];
    const can=c.t>=2&&S.plots.roost>0;
    $('infTx').innerHTML=`<b>${ch.names[c.t]}</b>${sk.skill}${pw?': '+sk.per(pw):'. Merge to hatch.'}${c.t>=2&&!S.plots.roost?' Restore the Dragon Roost to send it home.':''}${can?`<button class="send tt" id="sendR">To the Roost</button>`:''}<div class="ch">${chainRow(c.k,c.t)}</div>`;
    const b=$('sendR');if(b)b.onclick=()=>sendToRoost(sel);return}
  const hint=c.s?'Sealed: merge a match into it to free it.':ch.collect?`Worth ${ch.val[c.t]} ${ch.collect}. Merge two for more, or collect it now.`:c.t<ch.items.length-1?'Merge two to make something better.':'The best of its kind!';
  $('infTx').innerHTML=`<b>${ch.names[c.t]}</b>${hint}${ch.collect&&!c.s?`<button class="send tt" id="colB">Collect +${ch.val[c.t]}</button>`:''}<div class="ch">${chainRow(c.k,c.t)}</div>`;
  const cb=$('colB');if(cb)cb.onclick=()=>collect(sel);
}
const TIPS=['Tap an item to see what it becomes.','Drag two alike together to merge them.','Drop junk on the fire to get energy back.','Generators: merge two alike to level them up.','Restore buildings in town to unlock new generators.'];
let tipN=0;
function clearInfo(){$('infTx').innerHTML=`<b>Hearthcove</b>${TIPS[tipN++%TIPS.length]}`}
// clearing the selection also clears the bar, so it never shows an item that is gone
function select(i){if(sel>=0)cells[sel].classList.remove('sel');sel=i;if(i>=0&&S.board[i]){cells[i].classList.add('sel');showInfo(S.board[i])}else{sel=-1;clearInfo()}}
function flyOut(i,j){const el=items[j];if(!el||!el.animate)return;const a=cells[i].getBoundingClientRect(),b=cells[j].getBoundingClientRect();
  const dx=a.left-b.left,dy=a.top-b.top;el.animate([{transform:`translate(${dx}px,${dy}px) scale(.35)`,offset:0},{transform:`translate(${dx*.5}px,${dy*.5-26}px) scale(.8)`,offset:.45},{transform:'translate(0,0) scale(1.14)',offset:.78},{transform:'none'}],{duration:420,easing:'ease-out'})}
function popItem(i){if(!items[i])return;items[i].classList.remove('pop');void items[i].offsetWidth;items[i].classList.add('pop')}
function shake(i){if(!items[i])return;items[i].classList.remove('shake');void items[i].offsetWidth;items[i].classList.add('shake')}

function tapCell(i){
  const c=S.board[i];if(!c){select(-1);return}
  if(c.g){
    if(S.energy<=0){shake(i);$('pE').click();return}
    const j=nearestEmpty(i);if(j<0){toast('<div class="t tt">Board is full</div><div class="s tt">Burn or store something</div>');shake(i);return}
    S.energy--;
    const d=R.genDrop(c,Math.random,S);S.board[j]=d;discover(d.k,d.t,false);if(CH[d.k].dragon&&d.t===0)toast(`<img src="${icon(d)}" alt=""><div class="t tt">A dragon egg!</div><div class="s tt">Merge two to hatch it</div>`,1600);
    popItem(i);drawItem(j);flyOut(i,j);hud();select(i);after();return;
  }
  if(c.s){select(i);return}
  select(i);
}
// coins, gems and energy items are only used after pressing Collect
function collect(i){
  const c=S.board[i];if(!c||c.s||!CH[c.k]?.collect)return;
  const ch=CH[c.k];
  {
    const v=ch.val[c.t],p=cellCenter(i);
    S.board[i]=null;drawItem(i);select(-1);
    if(c.k==='coin')fly(coinImg,p,'pC',()=>{S.coins+=v;hud();bump('pC');save()});
    else if(c.k==='gem')fly(gemImg,p,'pG',()=>{S.gems+=v;hud();bump('pG');save()});
    else fly(I.bolt1,p,'pE',()=>{S.energy+=v;hud();bump('pE');save()});
    after();
  }
}
function discover(k,t,show=true){
  if(t>(S.disc[k]??-1)){S.disc[k]=t;if(show&&t>0)toast(`<img src="${I[CH[k].items[t]]}" alt=""><div class="t tt">New: ${CH[k].names[t]}!</div>`,1500);levelUps(R.addXp(S,3));return true}
  return false;
}
function levelUps(n){if(!n)return;setTimeout(()=>{toast(`<svg viewBox="0 0 40 40" width="90" height="90"><use href="#i-star"/></svg><div class="t tt">Level ${S.lvl}!</div><div class="s tt">+10 gems, +30 energy</div>`,2000);hud();town&&town.refresh()},700)}
function move(a,b){
  if(a===b)return;
  const A=S.board[a],B=S.board[b];
  const k=B?R.mergeKind(A,B):'swap';
  if(k==='merge'||k==='unseal'){
    S.board[a]=null;S.board[b]={k:A.k,t:A.t+1};drawItem(a);drawItem(b,'pop');
    const p=cellCenter(b);burst(p.x,p.y,cs*(k==='unseal'?1.4:1.2));
    discover(A.k,A.t+1);select(b);after();return;
  }
  if(k==='gen'){
    const l=(A.l||1)+1;S.board[a]=null;S.board[b]={g:A.g,l};drawItem(a);drawItem(b,'pop');
    const p=cellCenter(b);burst(p.x,p.y,cs*1.6);toast(`<img src="${I[GEN[A.g].img]}" alt=""><div class="t tt">${GEN[A.g].n} ${ROMAN[l]}!</div><div class="s tt">Makes better items now</div>`,1600);
    select(b);after();return;
  }
  if(k!=='swap'){drawItem(a);shake(b);return}
  S.board[b]=A;S.board[a]=B||null;drawItem(a);drawItem(b);select(b);after();
}
// pointer: tap or drag (drop on the board, the storage chest or the hearth fire)
let drag=null;
const overEl=(el,x,y)=>{const r=el.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom};
grid.addEventListener('pointerdown',e=>{
  const i=cellAt(e.clientX,e.clientY);if(i<0)return;
  grid.setPointerCapture(e.pointerId);
  drag={i,x:e.clientX,y:e.clientY,moved:false,ghost:null,over:-1};
});
grid.addEventListener('pointermove',e=>{
  if(!drag)return;
  const c=S.board[drag.i];
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8&&c&&!c.s){
    drag.moved=true;const g=document.createElement('div');g.className='ghost';g.innerHTML=itemHtml(c);g.style.width=g.style.height=cs+'px';document.body.appendChild(g);drag.ghost=g;
    if(items[drag.i])items[drag.i].style.opacity=.25;
    document.body.classList.add('dragging');
  }
  if(drag.moved){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    const o=cellAt(e.clientX,e.clientY);if(o!==drag.over){if(drag.over>=0)cells[drag.over].classList.remove('hl');drag.over=o;if(o>=0)cells[o].classList.add('hl')}
    $('bagB').classList.toggle('hot',overEl($('bagB'),e.clientX,e.clientY));$('fireB').classList.toggle('hot',overEl($('fireB'),e.clientX,e.clientY));}
});
const endDrag=e=>{
  if(!drag)return;const d=drag;drag=null;document.body.classList.remove('dragging');
  if(d.ghost)d.ghost.remove();if(d.over>=0)cells[d.over].classList.remove('hl');
  $('bagB').classList.remove('hot');$('fireB').classList.remove('hot');
  if(items[d.i])items[d.i].style.opacity='';
  if(!d.moved){tapCell(d.i);return}
  if(overEl($('fireB'),e.clientX,e.clientY)){burn(d.i);return}
  if(overEl($('bagB'),e.clientX,e.clientY)){stash(d.i);return}
  const o=cellAt(e.clientX,e.clientY);if(o<0||o===d.i){drawItem(d.i);return}
  move(d.i,o);
};
grid.addEventListener('pointerup',endDrag);grid.addEventListener('pointercancel',endDrag);

/* hearth fire: burn items for energy */
function burn(i){
  const c=S.board[i];
  if(c.g||c.s||CH[c.k].collect||CH[c.k].dragon){toast(`<div class="t tt">Can't burn that</div><div class="s tt">${c.g?'Generators stay on the board':c.s?'Free it first':CH[c.k].dragon?'Dragons are too precious':'Tap it to collect instead'}</div>`);drawItem(i);return}
  const e=R.burnItem(S,c);S.board[i]=null;drawItem(i);select(-1);
  const r=$('fireB').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,60);
  if(e)fly(I.bolt1,{x:r.left+r.width/2,y:r.top},'pE',()=>{hud();bump('pE')});
  after();
}
/* storage chest */
function stash(i){
  const c=S.board[i];
  if(S.store.length>=S.slots){toast('<div class="t tt">Chest is full</div>');drawItem(i);return}
  S.store.push(c);S.board[i]=null;drawItem(i);select(-1);after();bump('bagB');
}
function openBag(){
  const sl=[...Array(S.slots)].map((_,i)=>{const c=S.store[i];return `<button class="slot" data-i="${i}">${c?itemHtml(c):''}</button>`}).join('');
  const more=S.slots<R.STORE_MAX;
  modal(`<h2 class="tt">Storage chest</h2><p>Drag items onto the chest to keep them. Tap one to put it back on the board.</p><div class="slots">${sl}</div>
   ${more?`<button class="btn tt${S.gems>=R.STORE_COST?'':' off'}" id="mSlot">+${R.STORE_STEP} slots for <svg viewBox="0 0 40 40" class="bi"><use href="#i-gem"/></svg>${R.STORE_COST}</button>`:''}`);
  $('mBody').querySelectorAll('.slot').forEach(b=>b.onclick=()=>{const k=+b.dataset.i;const c=S.store[k];if(!c)return;const j=nearestEmpty(0);if(j<0){toast('<div class="t tt">Board is full</div>');return}
    S.store.splice(k,1);S.board[j]=c;drawItem(j,'pop');after();openBag()});
  const m=$('mSlot');if(m)m.onclick=()=>{if(S.gems<R.STORE_COST)return;S.gems-=R.STORE_COST;S.slots+=R.STORE_STEP;hud();after();openBag()};
}
$('bagB').onclick=openBag;
$('fireB').onclick=()=>modal(`<h2 class="tt">Hearth fire</h2><p>Drag items you don't need onto the fire. It turns them into energy: bigger items give more. Generators and sealed items can't be burned.</p><div class="fm"><i style="width:${Math.round(S.fire*100)}%"></i></div><p class="sm">Next energy: ${Math.round(S.fire*100)}%</p>`);
function drawBar(){
  $('bagN').textContent=`${S.store.length}/${S.slots}`;
  $('fireM').style.height=Math.round(S.fire*100)+'%';
}
/* gifts from the town (new generators) */
function placeGifts(){
  let placed=0;
  while(S.gifts.length){const j=nearestEmpty(3);if(j<0)break;const c=S.gifts.shift();S.board[j]=c;placed++;
    drawItem(j,'pop');const p=cellCenter(j);burst(p.x,p.y,cs*1.5);if(c.g)S.unl[c.g]=1;}
  if(S.gifts.length&&placed===0)toast('<div class="t tt">Make room</div><div class="s tt">Gifts from town are waiting</div>');
  if(placed)after();
}


/* dragon roost */
function sendToRoost(i){
  const c=S.board[i];if(!c||!CH[c.k]?.dragon||c.t<2)return;
  const slots=R.roostSlots(S);
  if(S.roost.length<slots){S.roost.push(c);S.board[i]=null;drawItem(i);select(-1);after();town&&town.dragons();
    toast(`<img src="${icon(c)}" alt=""><div class="t tt">${CH[c.k].names[c.t]} flies home</div><div class="s tt">${R.DRAGON[c.k].per(R.DRAGON_POWER[c.t])}</div>`,2000);return}
  modal(`<h2 class="tt">The Roost is full</h2><p>Swap a dragon? The one you pick comes back to the board.</p><div class="slots s3">${S.roost.map((d,k)=>`<button class="slot" data-k="${k}">${itemHtml(d)}</button>`).join('')}</div><p class="sm">Upgrade the Roost for more nests.</p>`);
  $('mBody').querySelectorAll('.slot').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;const old=S.roost[k];S.roost[k]=S.board[i];S.board[i]=old;drawItem(i,'pop');closeModal();select(-1);after();town&&town.dragons()});
}
function roostHtml(){
  const n=R.roostSlots(S);
  const sl=[0,1,2].map(k=>{const d=S.roost[k];if(k>=n)return `<div class="nest off"><svg viewBox="0 0 40 40"><use href="#i-lock"/></svg><span>Level ${k+1}</span></div>`;
    if(!d)return `<div class="nest"><span>Empty nest</span></div>`;
    return `<div class="nest"><img src="${icon(d)}" alt=""><b>${CH[d.k].names[d.t]}</b><span>${R.DRAGON[d.k].per(R.DRAGON_POWER[d.t])}</span><button class="tb" data-k="${k}">Take back</button></div>`}).join('');
  return `<div class="nests">${sl}</div>`;
}
function wireRoost(){document.querySelectorAll('.nest .tb').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;const j=nearestEmpty(0);if(j<0){S.store.length<S.slots?S.store.push(S.roost[k]):S.gifts.push(S.roost[k])}else S.board[j]=S.roost[k];
  S.roost.splice(k,1);save();town&&town.dragons();town&&town.reopen()})}
/* collection book */
function openBook(){
  const rows=R.BOOK.map(k=>{const ch=CH[k],d=S.disc[k]??-1,done=R.bookDone(S,k),got=S.trophy[k];
    const cells=ch.items.map((it,t)=>t<=d?`<img src="${I[it]}" alt="${ch.names[t]}">`:'<span>?</span>').join('');
    return `<div class="bk${got?' won':''}"><div class="bh"><b>${ch.n}</b><span>${Math.max(0,d+1)}/${ch.items.length}</span>${done&&!got?`<button class="claim tt" data-k="${k}">Claim <svg viewBox="0 0 40 40" class="bi"><use href="#i-gem"/></svg>${R.bookReward(k)}</button>`:got?'<svg viewBox="0 0 40 40" class="tro"><use href="#i-star"/></svg>':''}</div><div class="bc">${cells}</div></div>`}).join('');
  const n=R.BOOK.filter(k=>S.trophy[k]).length;
  modal(`<h2 class="tt">Collection</h2><p class="sm">Find every item in a chain to win gems and a trophy. Trophies: ${n}/${R.BOOK.length}</p><div class="book">${rows}</div>`);
  $('mBody').querySelectorAll('.claim').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(S.trophy[k]||!R.bookDone(S,k))return;S.trophy[k]=1;S.gems+=R.bookReward(k);hud();bump('pG');save();
    toast(`<svg viewBox="0 0 40 40" width="90" height="90"><use href="#i-star"/></svg><div class="t tt">${CH[k].n} complete!</div><div class="s tt">+${R.bookReward(k)} gems</div>`,1800);openBook()});
}
$('bookB').onclick=openBook;$('bookT').onclick=openBook;
const bookDot=()=>{const any=R.BOOK.some(k=>R.bookDone(S,k)&&!S.trophy[k]);$('bookB').classList.toggle('dot',any);$('bookT').classList.toggle('dot',any)};

/* orders */
function drawOrders(){
  while(S.orders.length<4)S.orders.push(R.newOrder(S));
  const h=R.have(S);
  const gift=S.gifts.length?`<div class="ord giftc"><svg viewBox="0 0 40 40"><use href="#i-gift"/></svg><b>${S.gifts.length} gift${S.gifts.length>1?'s':''} from town</b><button class="tt" id="giftP">Place</button></div>`:'';
  // orders you can serve right now jump to the front (keeping their order otherwise)
  const list=[...S.orders.filter(o=>R.orderReady(o,h)),...S.orders.filter(o=>!R.orderReady(o,h))];
  const readyIds=list.filter(o=>R.orderReady(o,h)).map(o=>o.id).join();
  const cards=list.map(o=>{
    const m={...h};
    const ws=o.wants.map(w=>{const k=w.k+w.t;const ok=m[k]>0;if(ok)m[k]--;return `<div class="w${ok?' ok':''}"><img src="${I[CH[w.k].items[w.t]]}" alt="${CH[w.k].names[w.t]}"></div>`}).join('');
    const rd=R.orderReady(o,h);
    return `<div class="ord${rd?' ready':''}" data-id="${o.id}"><div class="pt"><img src="${I[o.v]}" alt=""></div><div class="nm">${o.n}</div><div class="wants">${ws}</div>
    <div class="rw"><span><svg viewBox="0 0 40 40"><use href="#i-coin"/></svg>${Math.round(o.coins*R.goldMult(S))}</span>${o.egg?`<span><img src="${I['dr_'+o.egg+'_0']}" alt="egg"></span>`:''}<span><svg viewBox="0 0 40 40"><use href="#i-bolt"/></svg>${o.e}</span><span><svg viewBox="0 0 40 40"><use href="#i-star"/></svg>${o.xp}</span></div>
    <button class="serve tt" data-id="${o.id}">Serve</button></div>`});
  const nr=readyIds?readyIds.split(',').length:0;
  $('orders').innerHTML=cards.slice(0,nr).join('')+gift+cards.slice(nr).join('');
  // when a new order becomes ready, scroll the row back so it shows
  if(readyIds&&readyIds!==lastReady){const el=$('orders');el.scrollTo({left:0,top:0,behavior:'smooth'})}
  lastReady=readyIds;
}
let lastReady='';
function markWanted(){
  const want=new Set();S.orders.forEach(o=>o.wants.forEach(w=>want.add(w.k+w.t)));
  items.forEach((e,i)=>{if(!e)return;const c=S.board[i];e.classList.toggle('want',!!(c&&!c.g&&!c.s&&want.has(c.k+c.t)))});
}
$('orders').addEventListener('click',e=>{
  if(e.target.closest('#giftP')){placeGifts();return}
  const card0=e.target.closest('.ord');
  const b=e.target.closest('.serve');
  if(!b){if(card0&&!card0.classList.contains('giftc')){const o=S.orders.find(x=>x.id==card0.dataset.id);if(o){const w=o.wants[0];$('infIc').src=I[CH[w.k].items[w.t]];$('infIc').style.visibility='';
    $('infTx').innerHTML=`<b>${o.n}</b>Wants ${o.wants.map(w=>CH[w.k].names[w.t]).join(' and ')}.<div class="ch">${chainRow(w.k,w.t)}</div>`}}return}
  const o=S.orders.find(x=>x.id==b.dataset.id);if(!o||!R.orderReady(o,R.have(S)))return;
  const card=b.closest('.ord'),cr=card.getBoundingClientRect();
  o.wants.forEach(w=>{const i=S.board.findIndex(c=>c&&!c.g&&!c.s&&c.k===w.k&&c.t===w.t);if(i>=0){const p=cellCenter(i);S.board[i]=null;drawItem(i);
    flyTo(I[CH[w.k].items[w.t]],p,{getBoundingClientRect:()=>({left:cr.left,top:cr.top,width:60,height:60})})}});
  const oc=Math.round(o.coins*R.goldMult(S));S.orders=S.orders.filter(x=>x!==o);S.coins+=oc;S.energy+=o.e;if(o.egg)S.gifts.push({k:o.egg,t:0});const ups=R.addXp(S,o.xp);save();
  setTimeout(()=>{
    card.classList.add('out');
    const p={x:cr.left+cr.width/2,y:cr.top+cr.height/2};
    $('vC').textContent=fmt(S.coins-oc);$('vE').textContent=S.energy-o.e;
    fly(coinImg,p,'pC',()=>{hud();bump('pC')});
    setTimeout(()=>fly(I.bolt1,p,'pE',()=>{hud();bump('pE')}),120);
    levelUps(ups);
    setTimeout(()=>{after();if(o.egg)placeGifts()},350);
  },500);
  select(-1);
});
function after(){drawOrders();markWanted();hud();drawBar();bookDot();save()}

$('goTown').onclick=()=>showView('town');
$('goBoard').onclick=()=>showView('board');
function showView(v){
  const b=v==='board';if(b&&town&&town.inside())town.exit();$('board').classList.toggle('on',b);
  ['goBoard','restoreAll','tchip','marks','bookT'].forEach(id=>$(id).style.display=b?'none':'');
  closeSheet();closeModal();
  if(b){layout();drawBoard();drawOrders();markWanted();layout();setTimeout(placeGifts,400)}
  else{town&&town.refresh()}
  townActive=!b;
}
function relayout(){if($('board').classList.contains('on'))layout();town&&town.resize()}
const onRot=()=>[0,120,400,900].forEach(t=>setTimeout(relayout,t));
addEventListener('resize',onRot);addEventListener('orientationchange',onRot);window.visualViewport?.addEventListener('resize',onRot);

/* ---------- TOWN (three.js) ---------- */
let townActive=true,town=null,peek=false,openP=null;
const sheet=$('sheet');
function closeSheet(){sheet.classList.remove('on')}
$('shX').onclick=closeSheet;

// town model: the .glb file on the home-screen app; a base64 copy where .glb can't be served (claude.ai)
async function townBuffer(){
  const bar=$('lbar');
  try{
    const r=await fetch('assets/town.glb?v=138ea14769');if(!r.ok)throw 0;
    const total=+r.headers.get('content-length')||0;
    if(!r.body||!total){bar.style.width='70%';return await r.arrayBuffer()}
    const rd=r.body.getReader(),parts=[];let got=0;
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;bar.style.width=(10+80*got/total)+'%'}
    const u=new Uint8Array(got);let o=0;for(const p of parts){u.set(p,o);o+=p.length}return u.buffer;
  }catch(e){
    await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='assets/town.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
    bar.style.width='80%';return b64ToBuf(window.TOWN_GLB);
  }
}
async function glbBuffer(f,v){
  try{const r=await fetch('assets/'+f+'.glb');if(!r.ok)throw 0;return await r.arrayBuffer()}
  catch(e){await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='assets/'+f+'.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});return b64ToBuf(window[v])}
}
const extraBuffer=()=>glbBuffer('extra','EXTRA_GLB');
function b64ToBuf(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer}
async function startTown(){
  $('lmsg').textContent='Building the town…';
  const gltf=await new GLTFLoader().parseAsync(await townBuffer(),'');
  $('lbar').style.width='95%';
  const lib={};gltf.scene.children.forEach(c=>{lib[c.name]=c;c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})});
  const ex=await new GLTFLoader().parseAsync(await extraBuffer(),'');
  ex.scene.children.forEach(c=>{lib[c.name]=c;c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})});
  const get=n=>{const o=lib[n].clone(true);o.position.set(0,0,0);return o};
  // the house kit (Quaternius Medieval Village MegaKit): buildings are built from it, in town and inside
  const hk=await new GLTFLoader().parseAsync(await glbBuffer('house','HOUSE_GLB'),'');
  const klib={};hk.scene.children.forEach(c=>{klib[c.name]=c;c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})});
  const kget=n=>{const s=klib[n];if(!s){console.warn('kit missing',n);return null}const o=s.clone(true);o.position.set(0,0,0);return o};

  const wrap=$('town');
  const RD=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  RD.setPixelRatio(Math.min(devicePixelRatio,2));RD.outputColorSpace=THREE.SRGBColorSpace;
  RD.toneMapping=THREE.NeutralToneMapping;RD.toneMappingExposure=1.0;
  RD.shadowMap.enabled=true;RD.shadowMap.type=THREE.PCFSoftShadowMap;
  wrap.appendChild(RD.domElement);
  const scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0xcdeeff,38,80);
  const cam=new THREE.PerspectiveCamera(32,1,0.5,200);
  scene.add(new THREE.HemisphereLight(0xffeccf,0x6b8fa0,1.45));
  const sun=new THREE.DirectionalLight(0xffe6c2,2.7);sun.position.set(10,18,8);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.03;
  scene.add(sun);scene.add(sun.target);

  const SQ=Math.sqrt(3);
  const hx=(q,r)=>new THREE.Vector3(2*q+r,0,r*SQ);
  const dist=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
  const DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
  const RAD=6;
  const isLand=(q,r)=>dist(q,r)<=RAD;
  const key=(q,r)=>q+','+r;
  const COAST=[['hex_coast_A',[1]],['hex_coast_B',[1,2]],['hex_coast_C',[0,1,2]],['hex_coast_D',[5,0,1,2]]];
  // road tiles: which hex edges each one joins at rotation 0 (0 E, 1 SE, 2 SW, 3 W, 4 NW, 5 NE)
  const ROADS=[['road_M',[3]],['road_A',[0,3]],['road_B',[3,5]],['road_C',[3,4]],['road_D',[1,3,5]],['road_E',[0,3,5]],['road_F',[0,1,3]],['road_G',[2,3,4]],
    ['road_H',[0,1,3,5]],['road_I',[1,2,4,5]],['road_J',[0,1,2,3]],['road_K',[1,2,3,4,5]],['road_L',[0,1,2,3,4,5]]];
  const fitTile=(set,mask)=>{for(const [n,base] of set)for(let k=0;k<6;k++){const want=base.map(i=>((i-k)%6+6)%6);if(mask.every((w,i)=>w===want.includes(i)))return [n,k]}return null};
  const world=new THREE.Group();scene.add(world);
  // repaint the texture's water strip one bright colour, so tiles and sea match
  let waterMat=null;lib.hex_water.traverse(m=>{if(m.isMesh&&!waterMat)waterMat=m});
  {const mat=waterMat.material,img=mat.map.image,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;
   const cx=cv.getContext('2d');cx.drawImage(img,0,0);{const x1=Math.floor(.15*cv.width),y0=Math.floor(.5*cv.height),y1=Math.floor(.76*cv.height);const d=cx.getImageData(0,y0,x1,y1-y0),q=d.data;
    for(let i=0;i<q.length;i+=4){const r=q[i],g=q[i+1],bb=q[i+2];if(g>90&&r>.7*g&&bb<.45*g){q[i]=r*.52;q[i+1]=Math.min(255,g*1.02);q[i+2]=bb*1.1+12}}cx.putImageData(d,0,y0)}
   cx.fillStyle='#3fb6e6';cx.fillRect(0,Math.floor(.352*cv.height),Math.floor(.26*cv.width),Math.ceil(.05*cv.height));
   const tex=new THREE.CanvasTexture(cv);tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;mat.map=tex;mat.needsUpdate=true}
  const seaGeo=new THREE.PlaneGeometry(400,400);
  {const a=seaGeo.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,.197,.375);}
  const sea=new THREE.Mesh(seaGeo,waterMat.material);
  // shallow water glow around the island
  {const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');const gr=cx.createRadialGradient(128,128,40,128,128,128);
   gr.addColorStop(0,'rgba(150,240,235,.75)');gr.addColorStop(.66,'rgba(120,225,235,.45)');gr.addColorStop(1,'rgba(120,225,235,0)');cx.fillStyle=gr;cx.fillRect(0,0,256,256);
   const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
   const sh=new THREE.Mesh(new THREE.PlaneGeometry(36,33),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}));sh.rotation.x=-Math.PI/2;sh.position.set(0,-.185,.4);sh.renderOrder=1;world.add(sh)}
  sea.rotation.x=-Math.PI/2;sea.position.y=-0.2;sea.receiveShadow=true;world.add(sea);

  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
  const tile=(n,q,r,rot=0,y=0)=>{const o=get(n);o.position.copy(hx(q,r));o.position.y+=y;o.rotation.y=rot;world.add(o);return o};
  const deco=(n,x,z,s=1,ry=null)=>{const o=get(n);o.position.set(x,0,z);o.scale.setScalar(s);o.rotation.y=ry??rnd()*6.28;world.add(o);return o};

  // --- town plan: plots, mountains, roads from the plaza to every door and to the pier ---
  const plotAt=new Map(PLOTS.map(p=>[key(p.q,p.r),p]));
  const MOUNT=[['mountain_B_grass_trees',-3,-2],['mountain_A_grass_trees',-4,-1],['mountain_C_grass_trees',4,-5],['hills_B_trees',0,-5],['hills_C_trees',5,-1],['hills_A_trees',-2,-3]];
  const blocked=new Set([...plotAt.keys(),...MOUNT.map(m=>key(m[1],m[2]))]);
  const inner=(q,r)=>dist(q,r)<=RAD-1;
  // roads: each new path prefers existing road (so paths merge into a few streets); only the links walked are drawn
  const road=new Set(['0,0']);const links=new Map();
  const link=(k,i)=>{if(!links.has(k))links.set(k,new Set());links.get(k).add(i)};
  function path(goal){
    const start=key(0,0),cost=new Map([[start,0]]),prev=new Map([[start,null]]);const open=[[0,0,0]];
    while(open.length){open.sort((x,y)=>x[2]-y[2]);const [q,r,c]=open.shift();const k=key(q,r);if(k===goal)break;if(c>cost.get(k))continue;
      DIRS.forEach(([dq,dr],i)=>{const n=[q+dq,r+dr],nk=key(...n);if(!inner(...n)||blocked.has(nk))return;
        const nc=c+(road.has(nk)?.35:1)+(i%3?0:.05);if(nc<(cost.get(nk)??1e9)){cost.set(nk,nc);prev.set(nk,[k,i]);open.push([...n,nc])}})}
    let k=goal;while(prev.get(k)){const [pk,i]=prev.get(k);road.add(k);road.add(pk);link(pk,i);link(k,(i+3)%6);k=pk}
  }
  const door={};
  const order=[...PLOTS].sort((x,y)=>dist(x.q,x.r)-dist(y.q,y.r));
  for(const p of order){
    const opts=DIRS.map(([dq,dr],i)=>({q:p.q+dq,r:p.r+dr,i})).filter(o=>inner(o.q,o.r)&&!blocked.has(key(o.q,o.r))).sort((a,b)=>(road.has(key(b.q,b.r))-road.has(key(a.q,a.r)))||dist(a.q,a.r)-dist(b.q,b.r));
    const d=opts[0];door[p.id]=d;path(key(d.q,d.r));link(key(d.q,d.r),(d.i+3)%6);
  }
  path(key(-3,5));link(key(-3,5),1);
  // ground tiles
  for(let q=-RAD-1;q<=RAD+1;q++)for(let r=-RAD-1;r<=RAD+1;r++){
    const d=dist(q,r);if(d>RAD)continue;
    if(d===RAD){const mask=DIRS.map(([dq,dr])=>!isLand(q+dq,r+dr));const f=fitTile(COAST,mask);f?tile(f[0],q,r,f[1]*Math.PI/3):tile('hex_grass',q,r);continue}
    if(road.has(key(q,r))){const ls=links.get(key(q,r))||new Set();const mask=DIRS.map((_,i)=>ls.has(i));
      const f=fitTile(ROADS,mask)||['road_L',0];tile(f[0],q,r,f[1]*Math.PI/3);continue}
    tile('hex_grass',q,r);
  }
  // ---- polish: hide the hex seams between grass tiles with thin strips of the same grass ----
  {let gm=null;lib.hex_grass.traverse(m=>{if(m.isMesh&&!gm)gm=m});
   const gp=gm.geometry.attributes.position,gu=gm.geometry.attributes.uv;let top=-1e9;for(let i=0;i<gp.count;i++)top=Math.max(top,gp.getY(i));
   const s=gm.getWorldScale(new THREE.Vector3()).y,o=gm.getWorldPosition(new THREE.Vector3()).y;let topY=top*s+o-lib.hex_grass.position.y;
   let u=0,v=0,n=0;for(let i=0;i<gp.count;i++)if(gp.getY(i)>top-1e-4){u+=gu.getX(i);v+=gu.getY(i);n++}u/=n;v/=n;
   const pos=[],idx=[];const ok=k=>{const [q,r]=k.split(',').map(Number);return dist(q,r)<=RAD-1};
   const done=new Set();
   for(let q=-RAD;q<=RAD;q++)for(let r=-RAD;r<=RAD;r++){if(dist(q,r)>RAD)continue;const k=key(q,r);
     DIRS.forEach(([dq,dr],i)=>{const q2=q+dq,r2=r+dr;if(dist(q2,r2)>RAD)return;const k2=key(q2,r2);const pk=k<k2?k+'|'+k2:k2+'|'+k;if(done.has(pk))return;done.add(pk);
       if(!ok(k)&&!ok(k2))return;                       // two coast tiles: their outer ends are beach
       const a=hx(q,r),b=hx(q2,r2),m=a.clone().add(b).multiplyScalar(.5),d=b.clone().sub(a).normalize(),t=new THREE.Vector3(-d.z,0,d.x);
       const W=.17;// a road crossing this edge keeps its middle free
       const parts=links.get(k)?.has(i)?[[-.6,-.36],[.36,.6]]:[[-.6,.6]];
       for(const [l0,l1] of parts){const b0=pos.length/3;
         for(const [sl,sw] of [[l0,-W],[l1,-W],[l1,W],[l0,W]])pos.push(m.x+t.x*sl+d.x*sw,topY+.004,m.z+t.z*sl+d.z*sw);
         idx.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}})}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(pos.length/3*2).fill(0).map((_,i)=>i%2?v:u),2));
   g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_,i)=>i%3===1?1:0),3));g.setIndex(idx);
   const seam=new THREE.Mesh(g,gm.material);seam.receiveShadow=true;world.add(seam);
  }
  // ---- soft lighter and darker patches so the grass isn't one flat colour ----
  {const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d');const gr=cx.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,128,128);
   const pt=new THREE.CanvasTexture(cv);const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
   for(const [col,op,n] of [[0x2f7a2a,.16,26],[0xd8f27a,.18,22]]){const pm=new THREE.MeshBasicMaterial({color:col,map:pt,transparent:true,opacity:op,depthWrite:false});
     for(let k=0;k<n;k++){const a=rnd()*6.283,rr=Math.sqrt(rnd())*9.5;const x=Math.cos(a)*rr*1.05,z=Math.sin(a)*rr+.5;const m=new THREE.Mesh(pg,pm);m.position.set(x,.008,z);const sc=1.6+rnd()*2.4;m.scale.set(sc,1,sc*(.6+rnd()*.5));m.rotation.y=rnd()*3;m.renderOrder=1;world.add(m)}}}
  // ---- grass tufts and little flowers on the open grass ----
  {const busy=new Set([...road,...blocked]);const spots=[];
   for(let q=-RAD;q<=RAD;q++)for(let r=-RAD;r<=RAD;r++){const d=dist(q,r);if(d>RAD-1||busy.has(key(q,r)))continue;const c=hx(q,r);
     const n=3+Math.floor(rnd()*4);for(let k=0;k<n;k++){const a=rnd()*6.283,rr=.25+rnd()*.6;spots.push([c.x+Math.cos(a)*rr,c.z+Math.sin(a)*rr])}}
   // also along the road edges and near plots, but sparser
   for(const k of road){const [q,r]=k.split(',').map(Number);if(dist(q,r)>RAD-1)continue;const c=hx(q,r);if(rnd()<.6){const a=rnd()*6.283;spots.push([c.x+Math.cos(a)*.85,c.z+Math.sin(a)*.85])}}
   const blade=new THREE.ConeGeometry(.035,.22,3);blade.translate(0,.11,0);
   const tuft=BufferGeometryUtils.mergeGeometries([0,1,2,3].map(k=>{const b=blade.clone();b.rotateZ((k-1.5)*.32);b.rotateY(k*1.7);b.translate((k-1.5)*.03,0,(k%2-.5)*.04);return b}));
   const tm=new THREE.MeshStandardMaterial({color:0x5fae3c,roughness:.9});
   const tufts=new THREE.InstancedMesh(tuft,tm,spots.length);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sv=new THREE.Vector3(),P=new THREE.Vector3(),C=new THREE.Color();
   spots.forEach(([x,z],i)=>{Q.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd()*6.28);const sc=.7+rnd()*.7;Sv.set(sc,sc*(.8+rnd()*.5),sc);P.set(x,0,z);M.compose(P,Q,Sv);tufts.setMatrixAt(i,M);
     C.setHSL(.27+rnd()*.05,.5+rnd()*.15,.36+rnd()*.12);tufts.setColorAt(i,C)});
   tufts.castShadow=false;tufts.receiveShadow=true;world.add(tufts);
   // flowers: a stem dot and a coloured head
   const fl=[];for(let i=0;i<spots.length;i++)if(rnd()<.38)fl.push(spots[i]);
   const head=new THREE.IcosahedronGeometry(.055,0);head.translate(0,.2,0);
   const fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7});const flowers=new THREE.InstancedMesh(head,fm,fl.length);
   const COLS=[0xffffff,0xfff07a,0xff9ec4,0xb9a6ff,0xffb36b];
   fl.forEach(([x,z],i)=>{P.set(x+(rnd()-.5)*.18,0,z+(rnd()-.5)*.18);Q.identity();const sc=.8+rnd()*.6;Sv.set(sc,sc,sc);M.compose(P,Q,Sv);flowers.setMatrixAt(i,M);C.set(COLS[Math.floor(rnd()*COLS.length)]);flowers.setColorAt(i,C)});
   world.add(flowers);
  }
  // ---- the sea: soft wave lines drifting over the water, and sparkles that twinkle ----
  const waves=[];
  {const cv=document.createElement('canvas');cv.width=cv.height=512;const cx=cv.getContext('2d');cx.strokeStyle='rgba(255,255,255,.9)';cx.lineCap='round';
   const r2=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(5);
   for(let k=0;k<46;k++){const x=r2()*512,y=r2()*512,w=18+r2()*34;cx.lineWidth=2.5+r2()*2.5;for(const ox of [-512,0,512])for(const oy of [-512,0,512]){cx.beginPath();cx.moveTo(x+ox-w,y+oy);cx.quadraticCurveTo(x+ox,y+oy-7,x+ox+w,y+oy);cx.stroke()}}
   const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
   for(const [rep,op,y] of [[16,.16,-.176],[9,.1,-.172]]){const tt=t.clone();tt.repeat.set(rep,rep);tt.needsUpdate=true;
     const m=new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshBasicMaterial({map:tt,transparent:true,opacity:op,depthWrite:false}));
     m.rotation.x=-Math.PI/2;m.position.y=y;m.renderOrder=2;world.add(m);waves.push(tt)}}
  const sparkG=new THREE.PlaneGeometry(.22,.06);sparkG.rotateX(-Math.PI/2);
  const sparks=new THREE.InstancedMesh(sparkG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}),140);sparks.renderOrder=3;
  const sparkD=[...Array(140)].map(()=>{const a=Math.random()*6.283,r=13.5+Math.random()*14;return {x:Math.cos(a)*r,z:Math.sin(a)*r*.95+1,ph:Math.random()*6.283,sp:1.2+Math.random()*1.6}});
  world.add(sparks);
  function stepSea(dt,t){
    waves[0].offset.set(t*.004,t*.006);waves[1].offset.set(-t*.003,t*.0045);
    const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S3=new THREE.Vector3(),P=new THREE.Vector3();
    sparkD.forEach((s,i)=>{const k=Math.max(0,Math.sin(t*s.sp+s.ph));const sc=Math.pow(k,6);P.set(s.x,-.165,s.z);S3.set(sc,1,sc);M.compose(P,Q,S3);sparks.setMatrixAt(i,M)});sparks.instanceMatrix.needsUpdate=true;
  }
  // mountains and hills at the back
  MOUNT.forEach(([n,q,r])=>{const p=hx(q,r);deco(n,p.x,p.z,1)});
  // plaza: a festive tree with presents, the well and a snowman nearby
  {const c=hx(0,0);deco('h_christmas_tree_decorated',c.x,c.z,.4,0);
   [['h_present_A_red',.5,.25],['h_present_B_blue',-.45,.35],['h_present_C_yellow',.1,.55]].forEach(([n,x,z])=>deco(n,c.x+x,c.z+z,.28));}
  const freeNear=(q,r)=>DIRS.map(([dq,dr])=>[q+dq,r+dr]).filter(([a,b])=>inner(a,b)&&!road.has(key(a,b))&&!blocked.has(key(a,b)));
  const taken=new Set();
  {const w=freeNear(0,0)[0]||[1,1];const p=hx(...w);deco('b_well',p.x,p.z,1.3,.4);taken.add(key(...w));
   [['barrel',.55,.4],['bucket_water',-.5,.3]].forEach(([n,x,z])=>deco(n,p.x+x,p.z+z,1.3));
   const s=freeNear(0,0).find(([a,b])=>!taken.has(key(a,b)));if(s){const ps=hx(...s);deco('h_snowman_A',ps.x,ps.z,.22,.3);deco('h_candycane_large',ps.x+.55,ps.z+.3,.12);taken.add(key(...s))}}
  // lamp posts along the roads
  let li=0;for(const k of road){if(k==='0,0')continue;const [q,r]=k.split(',').map(Number);if(li++%3)continue;
    const side=DIRS.findIndex(([dq,dr])=>!road.has(key(q+dq,r+dr)));if(side<0)continue;const c=hx(q,r),o=hx(DIRS[side][0],DIRS[side][1]).multiplyScalar(.34);
    deco('h_lantern_mini',c.x+o.x,c.z+o.z,1.35,0)}
  // nature on free ground: a forest to the west, scattered trees and rocks elsewhere, rocks and palms on the shore
  const nearPlot=new Set();PLOTS.forEach(p=>DIRS.forEach(([dq,dr])=>nearPlot.add(key(p.q+dq,p.r+dr))));
  const TREES=['trees_A_small','trees_A_medium','trees_B_small','trees_B_medium','tree_single_A','tree_single_B','trees_A_large','trees_B_large'];
  for(let q=-RAD;q<=RAD;q++)for(let r=-RAD;r<=RAD;r++){
    const d=dist(q,r),k=key(q,r);if(d>RAD||road.has(k)||blocked.has(k)||taken.has(k))continue;
    const p=hx(q,r),x=rnd(),j=()=>(rnd()-.5)*.6;
    if(d===RAD){if(x<.3)deco(TREES[4+(rnd()*2|0)],p.x+j(),p.z+j(),.8);else if(x<.5)deco('rock_single_'+'ABCDE'[rnd()*5|0],p.x+j(),p.z+j(),1.8);continue}
    if(nearPlot.has(k)){if(x<.25)deco('rock_single_'+'DE'[rnd()*2|0],p.x+j(),p.z+j(),1.6);else if(x<.4)deco('tree_single_'+'AB'[rnd()*2|0],p.x+j()*1.3,p.z+j()*1.3,.65);continue}
    const west=p.x<-5,north=p.z<-5;
    if(west&&x<.85)deco(TREES[rnd()*8|0],p.x,p.z,.9);
    else if(north&&x<.7)deco(TREES[rnd()*8|0],p.x,p.z,.85);
    else if(x<.42)deco(TREES[rnd()*6|0],p.x+j(),p.z+j(),.75);
    else if(x<.58)deco(rnd()<.5?'hill_single_A':'hill_single_B',p.x,p.z,.8);
    else if(x<.74){deco('rock_single_'+'ABCDE'[rnd()*5|0],p.x+j(),p.z+j(),1.5);deco('tree_single_'+'AB'[rnd()*2|0],p.x+j()*1.4,p.z+j()*1.4,.55)}
    else if(x<.82)deco(['resource_lumber','crate_A_small','barrel'][rnd()*3|0],p.x+j(),p.z+j(),1.2);
  }
  // water plants around the shore
  for(let k=0;k<26;k++){const a=rnd()*6.28,rr=12.2+rnd()*2.2;deco(rnd()<.5?'waterlily_A':'waterlily_B',Math.cos(a)*rr,Math.sin(a)*rr*.92+.4,1.4)}
  // harbour pier going south
  const pier=new THREE.Group();world.add(pier);
  const base=hx(-3,6);pier.position.set(base.x,0,base.z+.4);
  const postM=new THREE.MeshStandardMaterial({color:0x7a4a2a,roughness:.9});
  const plankM=[0xc8925a,0xb98450,0xd29c63].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}));
  for(let k=0;k<22;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(1.05,.07,.2),plankM[k%3]);p.position.set((rnd()-.5)*.04,-.02,-.4+k*.235);p.castShadow=p.receiveShadow=true;pier.add(p)}
  for(const s of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,5.2),postM);rail.position.set(s*.5,.02,2.1);pier.add(rail)}
  for(let k=0;k<6;k++)for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.7,8),postM);p.position.set(s*.5,-.2,k*1.0-.3);p.castShadow=true;pier.add(p)}
  [['d_barrel_large',.3,3.4,.16],['d_crates_stacked',-.28,4.0,.15],['r_Food_Barrel_Fish',.3,1.2,.18],['t_rope_bundle_A',-.25,2.2,.3],['h_lantern_mini',.45,4.6,.9]].forEach(([n,x,z,s])=>{const o=get(n);o.scale.setScalar(s);o.position.set(x,0,z);o.rotation.y=rnd()*6;pier.add(o)});
  // little boats (built in code)
  function boat(col){
    const g=new THREE.Group();
    const sh=new THREE.Shape();sh.moveTo(-1,-.34);sh.lineTo(.5,-.34);sh.quadraticCurveTo(1.25,-.1,1.3,0);sh.quadraticCurveTo(1.25,.1,.5,.34);sh.lineTo(-1,.34);sh.quadraticCurveTo(-1.18,0,-1,-.34);
    const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.32,bevelEnabled:true,bevelSize:.06,bevelThickness:.08,bevelSegments:2}),new THREE.MeshStandardMaterial({color:0x8a4a2a,roughness:.8}));
    hull.rotation.x=-Math.PI/2;hull.position.y=-.2;hull.castShadow=true;g.add(hull);
    const ins=new THREE.Shape();ins.moveTo(-.85,-.24);ins.lineTo(.45,-.24);ins.quadraticCurveTo(1,-.05,1.05,0);ins.quadraticCurveTo(1,.05,.45,.24);ins.lineTo(-.85,.24);ins.closePath();
    const deck=new THREE.Mesh(new THREE.ShapeGeometry(ins),new THREE.MeshStandardMaterial({color:0xd9a36a,roughness:.9}));deck.rotation.x=-Math.PI/2;deck.position.y=.21;g.add(deck);
    const trim=new THREE.Mesh(new THREE.BoxGeometry(2.0,.06,.06),new THREE.MeshStandardMaterial({color:col}));trim.position.set(.1,.1,.4);g.add(trim);const t2=trim.clone();t2.position.z=-.4;g.add(t2);
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,1.8,8),postM);mast.position.set(.3,.9,0);mast.castShadow=true;g.add(mast);
    const sg=new THREE.PlaneGeometry(1,1.2,4,4);const pa=sg.attributes.position;for(let i=0;i<pa.count;i++){pa.setZ(i,Math.sin((pa.getY(i)+.6)/1.2*Math.PI)*.18)}sg.computeVertexNormals();
    const sail=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0xfff3dc,side:THREE.DoubleSide,roughness:.9}));sail.position.set(-.22,1.05,0);sail.castShadow=true;g.add(sail);
    const boom=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.1,6),postM);boom.rotation.z=Math.PI/2;boom.position.set(-.22,.42,0);g.add(boom);
    const jg=new THREE.BufferGeometry();jg.setAttribute('position',new THREE.Float32BufferAttribute([.34,1.75,0, .34,.35,0, 1.25,.3,0],3));jg.computeVertexNormals();
    const jib=new THREE.Mesh(jg,sail.material);jib.castShadow=true;g.add(jib);
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute([.3,1.82,0, .3,1.64,0, -.25,1.73,0],3));pg.computeVertexNormals();
    g.add(new THREE.Mesh(pg,new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide})));
    g.scale.setScalar(.85);world.add(g);return g;
  }
  const boats=[boat(0x3e78c8),boat(0xd8a020),boat(0xc8503a)];
  boats[0].position.set(base.x+1.5,-.12,base.z+3.6);boats[0].rotation.y=-Math.PI/2;
  boats[1].position.set(base.x-2.8,-.12,base.z+2.6);boats[1].rotation.y=.4;
  boats[2].position.set(base.x+9,-.12,base.z-1.5);boats[2].rotation.y=-.9;
  // clouds hiding locked land to the east, with a lock badge
  const cloudsG=new THREE.Group();world.add(cloudsG);
  const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.96});
  const clouds=[];
  for(let k=0;k<11;k++){const c=get(rnd()<.5?'cloud_big':'cloud_small');c.traverse(m=>{if(m.isMesh){m.material=cloudMat;m.castShadow=false;m.receiveShadow=false}});
    const a=-.6+k*.15;c.position.set(21+Math.cos(a)*3+rnd()*2,.3+rnd()*.8,-4+k*1.3+rnd());c.scale.setScalar(1.5+rnd()*.9);cloudsG.add(c);clouds.push(c)}
  for(let k=0;k<7;k++){const c=get('cloud_small');c.traverse(m=>{if(m.isMesh){m.material=cloudMat;m.castShadow=false}});c.position.set(-20+rnd()*40,4+rnd()*2,-22-rnd()*6);c.scale.setScalar(1.6+rnd());cloudsG.add(c);clouds.push(c)}
  const lockSpot=new THREE.Vector3(22,2.4,2);

  // plots: buildings face their door; yards fill up as they level
  const YARD={
    tavern:[['d_table_small_decorated_A',.17,1],['d_keg',.15,1],['d_barrel_small_stack',.14,1],['h_lantern_mini',.85,2],['d_stool',.28,2],['d_banner_thin_red',.12,3],['flag_red',2,3]],
    market:[['crate_A_big',1.3,1],['r_Food_Crate_Large_Apples',.3,1],['sack',1.3,1],['r_Food_Barrel_Fish',.18,2],['tent',1.2,2],['d_box_stacked',.1,3],['flag_yellow',2,3]],
    forge:[['weaponrack',1.3,1],['t_anvil',.3,1],['r_Iron_Bars_Stack_Small',.3,1],['resource_stone',1.3,2],['barrel',1.3,2],['d_torch_lit',.55,3],['flag_red',2,3]],
    windmill:[['r_Food_Flour',.35,1],['sack',1.3,1],['wheelbarrow',1.4,1],['pallet',1.3,2],['crate_A_small',1.3,2],['flag_yellow',2,3]],
    temple:[['h_lantern_decorated',.17,1],['h_lantern_decorated',.17,1],['d_banner_patternA_blue',.12,2],['bucket_water',1.3,2],['flag_blue',2,3]],
    home1:[['r_Food_Barrel_Fish',.18,1],['t_rope_bundle_A',.35,1],['t_fishing_rod',.22,2],['bucket_water',1.3,2],['flag_blue',2,3]],
    home2:[['r_Textiles_Stack_Large_Colored',.28,1],['barrel',1.2,1],['ladder',1.2,2],['crate_A_small',1.2,2],['flag_green',2,3]],
    home3:[['crate_open',1.3,1],['barrel',1.2,1],['bucket_empty',1.3,2],['sack',1.2,2],['flag_green',2,3]],
    mill:[['r_Wood_Log_Stack',.3,1],['resource_lumber',1.4,1],['trees_A_cut',.9,2],['tree_single_A_cut',.9,2],['wheelbarrow',1.3,3]],
    roost:[['d_barrel_large',.15,1],['flag_red',2,2],['d_banner_patternA_blue',.12,3]],
    tower:[['crate_long_A',1.3,1],['d_torch_lit',.55,2],['flag_blue',2,3]],
    keep:[['flag_red',2.4,1],['flag_red',2.4,1],['d_banner_thin_red',.14,2],['target',1.3,2],['bucket_arrows',1.3,3],['weaponrack',1.3,3]],
  };
  const SLOTS=[75,-75,120,-120,160,-160,180].map(a=>a*Math.PI/180);
  const PSCALE={keep:1.25,tower:1.45,roost:1.4};
  const HSCALE=.105;   // kit houses: 12 kit units wide -> about one hex
  const plotObj={};
  function plotModel(p,lv){
    const g=new THREE.Group(),sc=PSCALE[p.id]||1.6,inv=1/sc;
    const put=(n,s,slot,r=.78)=>{const o=get(n);const a=SLOTS[slot%SLOTS.length];o.position.set(Math.sin(a)*r,0,Math.cos(a)*r);o.scale.setScalar(s*inv);o.rotation.y=a+Math.PI+(slot*1.7%1-.5);g.add(o);return o};
    if(lv===0){
      if(p.id==='keep'){const a=get('building_destroyed');a.scale.setScalar(1.6);g.add(a);const s=get('building_scaffolding');s.scale.setScalar(1.1);s.position.set(.3,0,.2);g.add(s)}
      else if(p.id.startsWith('home')){g.add(get('building_stage_B'))}
      else if(p.id==='tower'){g.add(get('building_stage_A'));const s=get('building_scaffolding');s.scale.setScalar(.7);g.add(s)}
      else g.add(get('building_destroyed'));
      put('d_rubble_half',.13,2,.7);put('resource_stone',1.3,3,.8);const b=put('barrel',1.2,4,.75);b.rotation.z=1.5;b.position.y=.12*inv;put('resource_lumber',1.2,5,.8);
    }else{
      let b;if(HOUSES[p.id]){b=buildHouse(THREE,HOUSES[p.id],kget);b.scale.setScalar(HSCALE);}else b=get(p.m);g.add(b);
      if(p.id==='roost'){const top=new THREE.Box3().setFromObject(b).max.y;const nm=new THREE.MeshStandardMaterial({color:0x8a5a32,roughness:1});
        const nest=new THREE.Mesh(new THREE.TorusGeometry(.42,.13,8,22),nm);nest.rotation.x=Math.PI/2;nest.position.y=top+.05;g.add(nest);
        for(let k=0;k<12;k++){const st=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.5,4),nm);const a=k/12*6.28;st.position.set(Math.cos(a)*.42,top+.12,Math.sin(a)*.42);st.rotation.set(Math.random(),a,1.3);g.add(st)}
        const ec=[0xe8622c,0x2f9bd6,0xf2b632];for(let k=0;k<lv;k++){const e=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),new THREE.MeshStandardMaterial({color:ec[k],roughness:.4}));e.scale.y=1.3;e.position.set(Math.cos(k*2.1)*.15,top+.15,Math.sin(k*2.1)*.15);g.add(e)}}
      (YARD[p.id]||[]).forEach(([n,s,min],i)=>{if(lv>=min)put(n,s,i,n.startsWith('flag')?.62:.8)});
      // a wreath on the door for the season
      if(lv>=1&&!['keep','tower','roost','windmill','mill'].includes(p.id)){const w=get('h_wreath');w.scale.setScalar(.13);const bb=new THREE.Box3().setFromObject(b);w.position.set(0,bb.max.y*.42,bb.max.z+.02);g.add(w)}
    }
    return g;
  }
  const pickables=[];
  function setPlot(p,anim){
    const old=plotObj[p.id];
    const lv=peek?3:S.plots[p.id];
    const g=plotModel(p,lv);g.position.copy(hx(p.q,p.r));
    const d=door[p.id],dv=hx(d.q-p.q,d.r-p.r);g.rotation.y=Math.atan2(dv.x,dv.z);
    // kit houses keep their front towards the camera, turned at most 45° towards their door
    if(HOUSES[p.id]&&lv>=1){const a=Math.atan2(dv.x,dv.z);g.rotation.y=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(a),Math.max(.15,Math.cos(a)))))}
    const sc=PSCALE[p.id]||1.6;g.scale.setScalar(sc);g.userData.base=sc;g.userData.plot=p;g.traverse(m=>{if(m.isMesh)m.userData.plot=p});
    world.add(g);plotObj[p.id]=g;
    if(old){world.remove(old)}
    if(anim){g.scale.setScalar(.01);g.userData.grow=0}
    pickables.length=0;Object.values(plotObj).forEach(o=>o.traverse(m=>{if(m.isMesh)pickables.push(m)}));
  }
  PLOTS.forEach(p=>setPlot(p,false));

  // dust puffs for building
  const puffs=[];const puffMat=new THREE.MeshStandardMaterial({color:0xf3e2c4,roughness:1,transparent:true});
  function dust(at){for(let k=0;k<14;k++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.18+rnd()*.15,0),puffMat.clone());const a=rnd()*6.28;m.position.copy(at).add(new THREE.Vector3(Math.cos(a)*.6,.1,Math.sin(a)*.6));m.userData.v=new THREE.Vector3(Math.cos(a)*1.4,1.2+rnd(),Math.sin(a)*1.4);m.userData.t=0;world.add(m);puffs.push(m)}}

  // camera rig: pan + pinch zoom
  const rig={tx:0,tz:2,dist:30,az:0.0,el:0.8};
  const goal={...rig};
  function fitDist(){const a=wrap.clientWidth/wrap.clientHeight;return a<1?Math.min(50,19.5/Math.max(a,.4)):22}
  goal.dist=rig.dist=fitDist();
  function applyCam(){
    const x=rig.tx+Math.sin(rig.az)*Math.cos(rig.el)*rig.dist, z=rig.tz+Math.cos(rig.az)*Math.cos(rig.el)*rig.dist, y=Math.sin(rig.el)*rig.dist;
    cam.position.set(x,y,z);cam.lookAt(rig.tx,0,rig.tz);
  }
  function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;RD.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  resize();
  // after a rotation, re-frame the island for the new shape (portrait needs to be further away)
  let wasPortrait=wrap.clientWidth<wrap.clientHeight,lastW=0,lastH=0;
  function townResize(){const w=wrap.clientWidth,h=wrap.clientHeight;if(w===lastW&&h===lastH)return;lastW=w;lastH=h;resize();
    const por=w<h,f=fitDist();
    if(por!==wasPortrait){wasPortrait=por;goal.dist=rig.dist=f;goal.tx=rig.tx=0;goal.tz=rig.tz=2}
    else goal.dist=Math.min(Math.max(goal.dist,f*.45),f*1.1);if(inside)fitRoomCam()}
  const ptrs=new Map();let pinch0=0,dist0=0,tapStart=null;
  wrap.addEventListener('pointerdown',e=>{wrap.setPointerCapture(e.pointerId);if(inside)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(ptrs.size===1)tapStart={x:e.clientX,y:e.clientY,t:performance.now()};
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=goal.dist;tapStart=null}});
  wrap.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p||inside)return;
    if(ptrs.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;const k=goal.dist/wrap.clientHeight*1.1;
      goal.tx-=dx*k;goal.tz-=dy*k/Math.sin(rig.el);goal.tx=Math.max(-15,Math.min(22,goal.tx));goal.tz=Math.max(-12,Math.min(15,goal.tz));
      if(tapStart&&Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y)>10)tapStart=null}
    p.x=e.clientX;p.y=e.clientY;
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const f=fitDist();goal.dist=Math.max(f*.4,Math.min(f*1.1,dist0*pinch0/d))}});
  const up=e=>{ptrs.delete(e.pointerId);if(tapStart&&ptrs.size===0&&performance.now()-tapStart.t<400)pick(e.clientX,e.clientY);if(ptrs.size===0)tapStart=null};
  wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);tapStart=null});
  wrap.addEventListener('wheel',e=>{e.preventDefault();if(inside)return;const f=fitDist();goal.dist=Math.max(f*.4,Math.min(f*1.1,goal.dist*(1+e.deltaY*.001)))},{passive:false});
  const ray=new THREE.Raycaster();
  function pick(x,y){const r=wrap.getBoundingClientRect();ray.setFromCamera({x:(x-r.left)/r.width*2-1,y:-(y-r.top)/r.height*2+1},cam);
    const wh=ray.intersectObjects(walkPick,false)[0];if(wh){talk(wh.object.userData.walker);return}
    const h=ray.intersectObjects(pickables,false)[0];if(h&&h.object.userData.plot)openPlot(h.object.userData.plot);else closeSheet()}

  // markers
  const marks=$('marks');const mk={};
  function buildMarks(){
    marks.innerHTML='';
    PLOTS.forEach(p=>{const lv=S.plots[p.id];const locked=p.need&&S.lvl<p.need;
      if(lv>=3||peek)return;
      const e=document.createElement('div');
      const can=!locked&&S.coins>=p.cost[lv];
      e.className='mk '+(locked?'lock':can?'task':'need');
      e.innerHTML=`<div class="b"><svg viewBox="0 0 40 40"><use href="#i-${locked?'lock':can?'hammer':'coin'}"/></svg></div>${locked?`<div class="n">Level ${p.need}</div>`:''}`;
      e.onclick=()=>openPlot(p);marks.appendChild(e);mk[p.id]=e;e.userData=p});
    const l=document.createElement('div');l.className='mk lock';l.innerHTML=`<div class="b"><svg viewBox="0 0 40 40"><use href="#i-lock"/></svg></div><div class="n">Misty Isle · Level 10</div>`;marks.appendChild(l);mk._isle=l;
    const done=PLOTS.filter(p=>S.plots[p.id]>0).length;
    $('tchip').innerHTML=`<div class="chip">Town restored <b>${done}/${PLOTS.length}</b><i class="pb"><i style="width:${Math.round(done/PLOTS.length*100)}%"></i></i></div>`;
  }
  const v3=new THREE.Vector3();
  function placeMarks(){
    const w=wrap.clientWidth,h=wrap.clientHeight;
    for(const [id,e] of Object.entries(mk)){
      if(id==='_isle')v3.copy(lockSpot);else{const p=PLOTS.find(x=>x.id===id);v3.copy(hx(p.q,p.r));v3.y=(p.id==='keep'?2.4:p.id==='tower'?1.4:1.5)*(S.plots[id]?1.15:.75)}
      if(id==='_isle'&&peek){e.style.opacity=0;continue}
      v3.project(cam);
      if(v3.z>1){e.style.opacity=0;continue}
      e.style.opacity=1;e.style.left=((v3.x+1)/2*w)+'px';e.style.top=((1-v3.y)/2*h)+'px';
    }
  }
  function openPlot(p){
    if(peek)return;
    const lv=S.plots[p.id];const locked=p.need&&S.lvl<p.need;
    $('shT').textContent=p.n;$('shL').textContent=`Level ${lv}/3`;
    let h=`<p>${p.d}</p><div class="steps">${[1,2,3].map(k=>`<i class="${k<=lv?'on':''}"></i>`).join('')}</div>`;
    if(p.id==='roost'&&lv>0)h+=roostHtml();
    const rooms=R.buildingRooms(p.id);if(rooms.length&&lv>0){const dn=rooms.filter(r=>R.roomDone(S,r)).length;h+=`<button class="btn blue tt" id="shIn"><svg viewBox="0 0 40 40" class="bi"><use href="#i-door"/></svg>Go inside · ${dn}/${rooms.length} rooms</button>`}
    if(lv>=3)h+=p.id==='roost'?'':`<p>Fully restored. The town loves it!</p>`;
    else if(locked)h+=`<p>Reach <b>level ${p.need}</b> to start this one.</p><button class="btn blue tt" id="shGo">Play the board</button>`;
    else{const c=p.cost[lv];const ok=S.coins>=c;
      const gifts=R.plotGifts(p,lv+1).map(g=>`<span class="gift"><img src="${icon(g)}" alt="">${g.g?GEN[g.g].n+' '+ROMAN[g.l]:CH[g.k].names[g.t]}</span>`).join('');
      h+=`<div class="rewards">Reward: ${gifts}<span class="gift"><svg viewBox="0 0 40 40"><use href="#i-star"/></svg>${R.PLOT_XP*(lv+1)} XP</span></div>`;
      h+=`<div class="cost"><svg viewBox="0 0 40 40"><use href="#i-coin"/></svg>${fmt(c)}</div><button class="btn tt${ok?'':' off'}" id="shDo">${lv===0?'Restore':'Upgrade'}</button>`;
      if(!ok)h+=`<button class="btn blue tt" id="shGo">Earn coins on the board</button>`}
    $('shB').innerHTML=h;sheet.classList.add('on');openP=p;if(p.id==='roost')wireRoost();
    const g=$('shGo');if(g)g.onclick=()=>showView('board');
    const gi=$('shIn');if(gi)gi.onclick=()=>enterBuilding(p.id);
    const d=$('shDo');if(d)d.onclick=()=>{const c=p.cost[lv];if(S.coins<c){d.classList.add('off');return}
      S.coins-=c;hud();closeSheet();buildUp(p)};
    // ease camera to it
    const pp=hx(p.q,p.r);goal.tx=pp.x;goal.tz=pp.z+2.5;
  }
  function buildUp(p){
    const pp=hx(p.q,p.r);
    // scaffolding phase
    const old=plotObj[p.id];const sc=get('building_scaffolding');sc.position.copy(pp);sc.scale.setScalar(.01);sc.userData.grow=0;sc.userData.base=1.2;world.add(sc);
    dust(pp);
    setTimeout(()=>{dust(pp);},500);
    const lv=++S.plots[p.id];const gifts=R.plotGifts(p,lv);S.gifts.push(...gifts);if(p.gen)S.unl[p.gen]=1;const ups=R.addXp(S,R.PLOT_XP*lv);save();
    setTimeout(()=>{world.remove(sc);setPlot(p,true);dust(pp);buildMarks();hud();
      toast(`<img src="${icon(gifts[0])}" alt=""><div class="t tt">${p.n} · ${lv}/3</div><div class="s tt">${gifts[0].g?GEN[gifts[0].g].n+' '+ROMAN[gifts[0].l]+' is on its way to the board':'Gifts are waiting on the board'}</div>`,2200);levelUps(ups)},1100);
    if(old)old.userData.shrink=0;
    growing.push(sc);
  }
  const growing=[];
  $('restoreAll').onclick=()=>{
    peek=!peek;$('restoreAll').textContent=peek?'Back to my town':'Peek: restored town';closeSheet();
    PLOTS.forEach(p=>setPlot(p,true));buildMarks();
  };

  // dragons from the roost fly around town
  const HUE={ember:null,tide:185,gold:38};
  const tintCache={};
  function tinted(mat,b){
    if(!HUE[b]||!mat.map)return mat;const key=mat.uuid+b;if(tintCache[key])return tintCache[key];
    const im=mat.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const cx=cv.getContext('2d');cx.drawImage(im,0,0);
    const d=cx.getImageData(0,0,cv.width,cv.height),q=d.data,hue=HUE[b];
    for(let i=0;i<q.length;i+=4){let r=q[i]/255,gg=q[i+1]/255,bb=q[i+2]/255;const mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb),l=(mx+mn)/2,sa=mx===mn?0:(l>.5?(mx-mn)/(2-mx-mn):(mx-mn)/(mx+mn));if(sa<.25)continue;
      let h=mx===r?(gg-bb)/(mx-mn)+(gg<bb?6:0):mx===gg?(bb-r)/(mx-mn)+2:(r-gg)/(mx-mn)+4;h*=60;
      const nh=((h+hue-20)%360+360)%360/360;const f=(P,Q,t)=>{t=(t+1)%1;return t<1/6?P+(Q-P)*6*t:t<.5?Q:t<2/3?P+(Q-P)*(2/3-t)*6:P};const Q=l<.5?l*(1+sa):l+sa-l*sa,P=2*l-Q;
      q[i]=f(P,Q,nh+1/3)*255;q[i+1]=f(P,Q,nh)*255;q[i+2]=f(P,Q,nh-1/3)*255}
    cx.putImageData(d,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=mat.map.flipY;t.colorSpace=mat.map.colorSpace;const n=mat.clone();n.map=t;tintCache[key]=n;return n;
  }
  const fliers=[];const clips=ex.animations;
  function cloneSkinned(src){const o=src.clone(true);const bones={};o.traverse(b=>{if(b.isBone)bones[b.name]=b});
    o.traverse(m=>{if(m.isSkinnedMesh){const sk=m.skeleton;m.bind(new THREE.Skeleton(sk.bones.map(b=>bones[b.name]),sk.boneInverses),m.bindMatrix)}});return o}
  function dragons(){
    fliers.forEach(f=>world.remove(f.o));fliers.length=0;
    const rp=PLOTS.find(p=>p.id==='roost'),c0=hx(rp.q,rp.r);
    S.roost.forEach((d,k)=>{
      const src=lib[d.t>=4?'chr_dragon2':'chr_dragon1'];const o=cloneSkinned(src);
      o.traverse(m=>{if(m.isMesh){m.material=tinted(m.material,d.k);m.castShadow=true}});
      const s=[0,0,.45,.6,.72,.88][d.t];o.scale.setScalar(s);
      if(d.t===5){const halo=new THREE.Mesh(new THREE.TorusGeometry(.5,.06,8,30),new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0xffb000,emissiveIntensity:.8}));halo.rotation.x=Math.PI/2;halo.position.y=2.6;o.add(halo)}
      const mx=new THREE.AnimationMixer(o);const cl=clips.filter(a=>a.name==='Flying_Idle').find(a=>o.getObjectByName(a.tracks[0].name.split('.')[0]));if(cl)mx.clipAction(cl).play();
      world.add(o);fliers.push({o,mx,c:c0.clone(),r:2.2+k*1.4,h:2.4+k*.5,sp:.35-k*.05,ph:k*2.1});
    });
  }
  dragons();
  // ---------- town life: villagers on the roads, gulls, a sailing boat, smoke, turning sails, jumping fish ----------
  const HIDE=['1H','2H','Shield','Knife','Throwable','Crossbow','Spellbook','Wand','Staff','Axe'];
  const clipFor=(o,name)=>clips.filter(a=>a.name===name).find(a=>o.getObjectByName(a.tracks[0].name.split('.')[0]));
  const LINES=['Lovely day for fishing!','The inn smells of stew again.','Have you seen the dragons? Wonderful!','The keep on the hill looks spooky.','I heard the market has fresh apples.','Mind the gulls, they steal biscuits!','Happy winter festival!','The storm took my roof, but look at it now.','Mirel says the stars are restless.','My feet are tired from all this walking.'];
  const VILLAGERS=[['chr_w_Barbarian','Bram'],['chr_w_Knight','Sir Aldo'],['chr_w_Mage','Mirel'],['chr_w_Rogue_Hooded','Fen'],['chr_w_Rogue','Wren'],['chr_w_Barbarian','Tobin'],['chr_w_Rogue','Ivy'],['chr_w_Mage','Old Nell'],['chr_w_Knight','Pip']];
  const roadList=[...road].filter(k=>k!=='0,0');
  const plotKeys=new Set(PLOTS.map(p=>key(p.q,p.r)));
  const walkers=[],walkPick=[];
  const kq=k=>k.split(',').map(Number);
  VILLAGERS.forEach(([m,name],i)=>{
    if(!lib[m])return;const o=cloneSkinned(lib[m]);
    o.traverse(c=>{if(c.isMesh){c.castShadow=true;if(HIDE.some(h=>c.name.includes(h)))c.visible=false;if(c.visible){c.userData.walker=name;walkPick.push(c)}}});
    o.scale.setScalar(.28);world.add(o);
    const mx=new THREE.AnimationMixer(o);const wc=clipFor(o,'Walking_A'),ic=clipFor(o,'Idle'),cc=clipFor(o,'Cheer');
    const walk=wc&&mx.clipAction(wc),idle=ic&&mx.clipAction(ic),cheer=cc&&mx.clipAction(cc);walk&&walk.play();idle&&(idle.play(),idle.weight=0);
    const start=roadList[Math.floor((i+.5)*roadList.length/VILLAGERS.length)%roadList.length];
    const w={o,mx,walk,idle,cheer,name,from:start,to:start,prev:null,t:1,wait:Math.random()*.6,spd:.45+Math.random()*.1,side:(i%2?.22:-.22)};
    if(walk)walk.timeScale=w.spd/.4;
    o.position.copy(hx(...kq(start)));walkers.push(w);
  });
  function setWalking(w,on){if(!w.walk||!w.idle)return;w.walk.weight=on?1:0;w.idle.weight=on?0:1}
  function nextHex(w){
    const [q,r]=kq(w.to),ns=[...(links.get(w.to)||[])].map(i=>key(q+DIRS[i][0],r+DIRS[i][1]));
    const roadN=ns.filter(k=>!plotKeys.has(k)),plotN=ns.filter(k=>plotKeys.has(k));
    if(plotN.length&&!w.visited&&Math.random()<.25){w.visited=true;w.wait=1.5+Math.random()*2;w.face=hx(...kq(plotN[0]));setWalking(w,false);return}
    w.visited=false;let opts=roadN.filter(k=>k!==w.prev);if(!opts.length)opts=roadN;
    if(!opts.length){w.wait=3;setWalking(w,false);return}
    const n=opts[Math.floor(Math.random()*opts.length)];w.prev=w.to;w.from=w.to;w.to=n;w.t=0;
  }
  function stepWalkers(dt){
    for(const w of walkers){
      w.mx.update(dt);
      if(w.wait>0){w.wait-=dt;if(w.face){const p=w.o.position;w.o.rotation.y=Math.atan2(w.face.x-p.x,w.face.z-p.z)}if(w.wait<=0){w.face=null;setWalking(w,true)}continue}
      if(w.t>=1){nextHex(w);if(w.wait>0)continue}
      const a=hx(...kq(w.from)),b=hx(...kq(w.to)),len=Math.max(.01,a.distanceTo(b));
      w.t=Math.min(1,w.t+w.spd*dt/len);
      const d=b.clone().sub(a).normalize(),side=new THREE.Vector3(-d.z,0,d.x).multiplyScalar(w.side);
      w.o.position.copy(a.lerp(b,w.t)).add(side);w.o.rotation.y=Math.atan2(d.x,d.z);
    }
  }
  function talk(name){const w=walkers.find(x=>x.name===name);if(w){w.wait=3;setWalking(w,false);w.face=new THREE.Vector3(cam.position.x,0,cam.position.z);if(w.cheer){w.cheer.reset().setLoop(THREE.LoopOnce,1).play();w.cheer.weight=1;setTimeout(()=>w.cheer&&(w.cheer.weight=0),1400)}}
    toast(`<div class="t tt">${name}</div><div class="s tt">${LINES[Math.floor(Math.random()*LINES.length)]}</div>`,2200)}
  // gulls circling over the island
  const gullM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),tipM=new THREE.MeshStandardMaterial({color:0x4a4f5a,roughness:.8}),beakM=new THREE.MeshStandardMaterial({color:0xffb43a});
  function gull(){
    const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),gullM);body.scale.set(1,.8,2.2);g.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.085,8,6),gullM);head.position.set(0,.06,.26);g.add(head);
    const beak=new THREE.Mesh(new THREE.ConeGeometry(.03,.1,6),beakM);beak.rotation.x=Math.PI/2;beak.position.set(0,.05,.37);g.add(beak);
    const wings=[];for(const s of [-1,1]){const piv=new THREE.Group();piv.position.set(s*.08,.03,0);const wg=new THREE.Mesh(new THREE.BoxGeometry(.3,.02,.17),gullM);wg.position.x=s*.15;piv.add(wg);
      const op=new THREE.Group();op.position.x=s*.3;op.rotation.z=-s*.55;piv.add(op);
      const ow=new THREE.Mesh(new THREE.BoxGeometry(.26,.02,.12),gullM);ow.position.x=s*.13;op.add(ow);
      const tip=new THREE.Mesh(new THREE.BoxGeometry(.1,.021,.09),tipM);tip.position.x=s*.3;op.add(tip);g.add(piv);wings.push([piv,s])}
    g.scale.setScalar(.45);world.add(g);return {g,wings};
  }
  const gulls=[...Array(9)].map((_,i)=>({...gull(),c:[[-2,3],[6,-4],[-8,8]][i%3],r:4+i%3*2.2+Math.random(),h:3.6+Math.random()*1.8,sp:(.25+Math.random()*.15)*(i%2?1:-1),ph:Math.random()*6.3,fl:Math.random()*6}));
  function stepGulls(t){for(const b of gulls){const a=t*b.sp+b.ph;const x=b.c[0]+Math.cos(a)*b.r,z=b.c[1]+Math.sin(a)*b.r*.8;
    b.g.position.set(x,b.h+Math.sin(t*.7+b.ph)*.4,z);b.g.rotation.set(0,-a+(b.sp>0?0:Math.PI),(b.sp>0?-1:1)*.25);
    const flap=Math.sin(t*.9+b.fl)>-.3?.25+Math.sin(t*8+b.fl)*.45:.3;b.wings.forEach(([p,s])=>p.rotation.z=s*flap)}}
  // the third boat sails round the island
  const sailer=boats[2];
  // chimney smoke from lived-in buildings
  const smokeM=new THREE.MeshStandardMaterial({color:0xe9e4dc,roughness:1,transparent:true,depthWrite:false});
  const puffsS=[];let smokeT=0;
  const SMOKE=['tavern','home1','home2','home3','forge','mill','windmill'];
  function stepSmoke(dt){
    smokeT-=dt;if(smokeT<=0){smokeT=.45;
      for(const id of SMOKE){const o=plotObj[id];if(!o||!(peek||S.plots[id]>0)||o.userData.grow!=null)continue;
        if(!o.userData.top){const bb=new THREE.Box3().setFromObject(o);o.userData.top=new THREE.Vector3((bb.min.x+bb.max.x)/2+.25,bb.max.y-.1,(bb.min.z+bb.max.z)/2)}
        if(Math.random()<.55){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,0),smokeM.clone());m.position.copy(o.userData.top);m.userData.t=0;world.add(m);puffsS.push(m)}}}
    for(let i=puffsS.length-1;i>=0;i--){const m=puffsS[i];m.userData.t+=dt;const t=m.userData.t;m.position.y+=dt*.55;m.position.x+=dt*.18;m.scale.setScalar(1+t*1.6);m.material.opacity=Math.max(0,.7-t*.24);if(t>2.9){world.remove(m);puffsS.splice(i,1)}}
  }
  // windmill sails
  const fan=()=>{const o=plotObj.windmill;let f=null;o&&o.traverse(c=>{if(!f&&/fan/.test(c.name))f=c});return f};
  // fish that jump out of the water now and then
  const fishM=new THREE.MeshStandardMaterial({color:0x5fa8d8,roughness:.4,metalness:.2});
  const fishG=new THREE.Group();{const b=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),fishM);b.scale.set(.6,.9,2);fishG.add(b);const tl=new THREE.Mesh(new THREE.ConeGeometry(.1,.18,4),fishM);tl.rotation.x=-Math.PI/2;tl.position.z=-.3;fishG.add(tl)}
  fishG.visible=false;world.add(fishG);
  const ringM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.15,.22,24),ringM);ring.rotation.x=-Math.PI/2;ring.visible=false;world.add(ring);
  let fish={t:-3,x:0,z:0,a:0};
  function stepFish(dt){
    fish.t+=dt;if(fish.t>1.1&&fish.t<1.12){ring.position.set(fish.x+Math.sin(fish.a)*.9,-.17,fish.z+Math.cos(fish.a)*.9);ring.visible=true;ring.userData.t=0}
    if(ring.visible){ring.userData.t+=dt;ring.scale.setScalar(1+ring.userData.t*4);ringM.opacity=Math.max(0,.8-ring.userData.t);if(ring.userData.t>.9)ring.visible=false}
    if(fish.t>4+Math.random()*.02){const a=Math.random()*6.283,r=13+Math.random()*3;fish={t:0,x:Math.cos(a)*r,z:Math.sin(a)*r*.92,a:Math.random()*6.283}}
    const k=fish.t;fishG.visible=k>=0&&k<=1.1;if(fishG.visible){const s=k/1.1;fishG.position.set(fish.x+Math.sin(fish.a)*(s-.5)*1.8,-.2+Math.sin(s*Math.PI)*1.1,fish.z+Math.cos(fish.a)*(s-.5)*1.8);fishG.rotation.set(-(s-.5)*2.4,fish.a,0)}
  }
  const wakeM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false});const wakes=[];let wakeT=0;
  function stepWake(dt){
    wakeT-=dt;if(wakeT<=0){wakeT=.18;const back=new THREE.Vector3(-1.05,0,0).applyQuaternion(sailer.quaternion);
      const m=new THREE.Mesh(new THREE.RingGeometry(.12,.2,20),wakeM.clone());m.rotation.x=-Math.PI/2;m.position.set(sailer.position.x+back.x,-.16,sailer.position.z+back.z);m.userData.t=0;world.add(m);wakes.push(m)}
    for(let i=wakes.length-1;i>=0;i--){const m=wakes[i];m.userData.t+=dt;const k=m.userData.t;m.scale.setScalar(1+k*2.2);m.material.opacity=Math.max(0,.7-k*.32);if(k>2.2){world.remove(m);wakes.splice(i,1)}}
  }
  function stepLife(dt,t){
    stepWake(dt);
    stepWalkers(dt);stepGulls(t);stepSmoke(dt);stepFish(dt);
    const a=t*.045;sailer.position.set(Math.cos(a)*17,-.12+Math.sin(t*1.3)*.05,Math.sin(a)*15+1);sailer.rotation.y=Math.atan2(-15*Math.cos(a),-17*Math.sin(a));sailer.rotation.z=Math.sin(t*1.1)*.06;
    const f=fan();if(f)f.rotation.z+=dt*1.2;
  }
  // ---------- interiors: decorate rooms inside buildings ----------
  const rScene=new THREE.Scene();rScene.background=new THREE.Color(0x3b2c24);
  const rCam=new THREE.PerspectiveCamera(38,1,.5,200);
  rScene.add(new THREE.HemisphereLight(0xfff1dc,0x6a4a34,1.35));
  const rSun=new THREE.DirectionalLight(0xfff0dc,1.6);rSun.position.set(8,14,10);rSun.castShadow=true;rSun.shadow.mapSize.set(1024,1024);
  Object.assign(rSun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:40});rSun.shadow.bias=-0.0008;rScene.add(rSun);
  let ilib=null;
  async function loadInterior(){
    if(ilib)return;
    let buf;try{const r=await fetch('assets/interior.glb?v=5d8287e8b6');if(!r.ok)throw 0;buf=await r.arrayBuffer()}
    catch(e){await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='assets/interior.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});buf=b64ToBuf(window.INTERIOR_GLB)}
    const g=await new GLTFLoader().parseAsync(buf,'');ilib={_anims:g.animations};
    g.scene.children.forEach(c=>{ilib[c.name]=c;c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})});
  }
  const iget=n=>{const s=ilib[n];if(!s){console.warn('missing',n);return new THREE.Group()}const o=n.startsWith('chr_')?cloneSkinned(s):s.clone(true);o.position.set(0,0,0);return o};
  // patterned textures drawn in code
  const texCache={};
  function makeTex(t){
    const key=t.kind+t.a+t.b;if(texCache[key])return texCache[key];
    const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(5);
    const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);const k=v=>Math.max(0,Math.min(255,Math.round(v*f)));return `rgb(${k(n>>16)},${k(n>>8&255)},${k(n&255)})`};
    c.fillStyle=t.a;c.fillRect(0,0,N,N);
    if(t.kind==='planks'||t.kind==='dusty'){for(let y=0;y<N;y+=64){let x=-r()*200;while(x<N){const w=180+r()*160;c.fillStyle=shade(t.a,.9+r()*.2);c.fillRect(x,y,w,62);c.fillStyle=t.b;c.fillRect(x+w-2,y,3,64);
      c.fillStyle=shade(t.b,1);c.globalAlpha=.25;for(let k=0;k<3;k++){c.fillRect(x,y+10+k*18+r()*6,w,2)}c.globalAlpha=1;x+=w}c.fillStyle=t.b;c.fillRect(0,y+61,N,4)}
      if(t.kind==='dusty'){c.globalAlpha=.25;for(let k=0;k<40;k++){c.fillStyle='#ddd';c.beginPath();c.arc(r()*N,r()*N,10+r()*40,0,7);c.fill()}c.globalAlpha=1}}
    else if(t.kind==='checker'){const s=N/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?t.b:t.a;c.fillRect(i*s,j*s,s,s)}c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=3;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,N);c.stroke();c.beginPath();c.moveTo(0,i*s);c.lineTo(N,i*s);c.stroke()}}
    else if(t.kind==='stone'){c.fillStyle=t.b;c.fillRect(0,0,N,N);for(let y=0;y<N;y+=96){let x=(y/96%2)*-60;while(x<N){const w=100+r()*70;c.fillStyle=shade(t.a,.88+r()*.24);c.beginPath();c.roundRect(x+4,y+4,w-8,88,14);c.fill();x+=w}}}
    else if(t.kind==='beams'){for(let k=0;k<900;k++){c.fillStyle=shade(t.a,.95+r()*.08);c.fillRect(r()*N,r()*N,6,6)}c.fillStyle=t.b;for(let x=0;x<N;x+=170){c.fillRect(x,0,26,N)}c.fillRect(0,N-40,N,40);c.fillRect(0,0,N,22);c.save();c.translate(85,N/2);c.rotate(-.7);c.fillRect(-130,-10,260,20);c.restore()}
    else if(t.kind==='stripes'){for(let x=0;x<N;x+=64){c.fillStyle=t.b;c.fillRect(x,0,32,N)}c.fillStyle='#fffdf6';c.fillRect(0,N-120,N,120);c.fillStyle=t.b;c.fillRect(0,N-128,N,10)}
    else if(t.kind==='dots'){for(let y=32;y<N;y+=64)for(let x=(y/64%2)*32+16;x<N;x+=64){c.fillStyle=t.b;c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283-1.57,rr=k%2?5:12;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()}c.fillStyle='#8e2a2a';c.fillRect(0,N-90,N,90);c.fillStyle=t.b;c.fillRect(0,N-96,N,8)}
    else if(t.kind==='brick'){c.fillStyle=t.b;c.fillRect(0,0,N,N);for(let y=0;y<N;y+=40){for(let x=(y/40%2)*-50;x<N;x+=100){c.fillStyle=shade(t.a,.85+r()*.3);c.fillRect(x+3,y+3,94,34)}}}
    else if(t.kind==='tiles'){c.fillStyle=t.b;c.fillRect(0,0,N,N);const s=64;for(let x=0;x<N;x+=s)for(let y=0;y<N;y+=s){c.fillStyle=shade(t.a,.97+r()*.05);c.fillRect(x+3,y+3,s-6,s-6)}}
    else if(t.kind==='carpet'){c.strokeStyle=t.b;c.lineWidth=6;for(let x=-N;x<N*2;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x+N,N);c.stroke();c.beginPath();c.moveTo(x,N);c.lineTo(x+N,0);c.stroke()}}
    else if(t.kind==='cracked'){for(let k=0;k<1200;k++){c.fillStyle=shade(t.a,.9+r()*.15);c.fillRect(r()*N,r()*N,8,8)}c.strokeStyle=t.b;c.lineWidth=3;for(let k=0;k<7;k++){let x=r()*N,y=r()*N;c.beginPath();c.moveTo(x,y);for(let s=0;s<6;s++){x+=(r()-.5)*70;y+=r()*50;c.lineTo(x,y)}c.stroke()}}
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=4;texCache[key]=tx;return tx;
  }
  const DUSTY_FLOOR={kind:'dusty',a:'#8f877c',b:'#6d665d'},DUSTY_WALL={kind:'cracked',a:'#a8a196',b:'#6f685f'};
  function fireplace(f){
    const g=new THREE.Group();g.position.set(f.x,0,-5);
    const st=new THREE.MeshStandardMaterial({color:f.stone,roughness:.95}),tr=new THREE.MeshStandardMaterial({color:f.trim,roughness:.7}),dk=new THREE.MeshStandardMaterial({color:0x1a1210,roughness:1});
    const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
    box(2.8,2.6,.9,st,0,1.3,.45);box(1.5,1.4,.5,dk,0,.75,.72);box(3.1,.22,1.1,tr,0,2.66,.5);box(1.9,2.3,.6,st,0,3.9,.3);box(3.2,.12,1.3,st,0,.06,.6);
    const logM=new THREE.MeshStandardMaterial({color:0x6b4426,roughness:.9});
    for(const a of [-.4,.4]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,1,8),logM);l.rotation.z=Math.PI/2;l.rotation.y=a;l.position.set(0,.2,.8);g.add(l)}
    const fm=new THREE.MeshBasicMaterial({color:0xffa030});const fm2=new THREE.MeshBasicMaterial({color:0xffe070});
    const flames=[];[[-.25,.5,fm],[.22,.45,fm],[0,.7,fm],[0,.42,fm2]].forEach(([x,h,m])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.18,h,8),m);c.position.set(x,.28+h/2,.85);g.add(c);flames.push(c)});
    const pl=new THREE.PointLight(0xff8a30,10,7,1.6);pl.position.set(0,.9,1.6);g.add(pl);g.userData.fire={flames,pl};
    if(f.festive){const sm=new THREE.MeshStandardMaterial({color:0xc0392b}),wm=new THREE.MeshStandardMaterial({color:0xf4f1ea});
      for(const x of [-1,0,1]){box(.32,.55,.12,sm,x*.95,2.25,1.08);box(.36,.14,.14,wm,x*.95,2.5,1.08);box(.3,.18,.12,sm,x*.95+.12,2.02,1.08)}}
    return g;
  }
  function windowMesh([x,y,z]){
    const g=new THREE.Group();g.position.set(x+.02,y,z);g.rotation.y=Math.PI/2;
    const wood=new THREE.MeshStandardMaterial({color:0x7a4f2c,roughness:.8});
    const glass=new THREE.MeshStandardMaterial({color:0xbfe6ff,emissive:0x8fd0ff,emissiveIntensity:.55,roughness:.2});
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.8),glass);gl.position.z=.01;g.add(gl);
    const bar=(w,h,px,py)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.14),wood);b.position.set(px,py,.07);b.castShadow=true;g.add(b)};
    bar(2.1,.16,0,.98);bar(2.1,.16,0,-.98);bar(.16,2.1,-.98,0);bar(.16,2.1,.98,0);bar(1.8,.08,0,0);bar(.08,1.8,0,0);
    const sill=new THREE.Mesh(new THREE.BoxGeometry(2.3,.12,.4),wood);sill.position.set(0,-1.1,.18);g.add(sill);
    const sunl=new THREE.PointLight(0xcfe9ff,5,6,1.5);sunl.position.set(0,0,1.2);g.add(sunl);
    return g;
  }
  // pieces built in code for rooms that have no ready model
  const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
  const mbox=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  // a little festive garland of leaves and berries along x (or along z on the left wall)
  function garland(g,a0,a1,y,d,alongZ){const gm=mat(0x2f6b46),rb=mat(0xc0392b,{emissive:0xc0392b,emissiveIntensity:.3});const n=Math.max(6,Math.round((a1-a0)*4));
    for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n,yy=y-Math.sin(k/n*Math.PI)*.22;const lf=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),gm);alongZ?lf.position.set(d,yy,a):lf.position.set(a,yy,d);g.add(lf);
      if(k%2){const b=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),rb);alongZ?b.position.set(d+.08,yy-.08,a):b.position.set(a,yy-.08,d+.08);g.add(b)}}}
  const PROC={
    win(p){
      if(p.kind==='square'){return windowMesh(p.at)}
      const g=new THREE.Group();const [x,y,z]=p.at;g.position.set(x+.02,y,z);g.rotation.y=Math.PI/2;
      const glass=mat(0xbfe6ff,{emissive:0x8fd0ff,emissiveIntensity:.55,roughness:.2});
      if(p.kind==='round'){const gl=new THREE.Mesh(new THREE.CircleGeometry(.85,32),glass);gl.position.z=.01;g.add(gl);
        const rim=new THREE.Mesh(new THREE.TorusGeometry(.9,.12,10,40),mat(0xc8963a,{metalness:.6,roughness:.35}));rim.position.z=.08;g.add(rim);
        for(let k=0;k<8;k++){const a=k/8*6.283;const b=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),mat(0x8a6a2a,{metalness:.6}));b.position.set(Math.cos(a)*.9,Math.sin(a)*.9,.18);g.add(b)}}
      else{const w=windowMesh([0,0,0]);w.position.set(0,0,0);w.rotation.y=0;g.add(w);
        const wr=iget('h_wreath');wr.scale.setScalar(.75);wr.position.set(0,0,.25);g.add(wr);
        for(const dx of [-.7,.7]){const c=iget('d_candle_lit');c.scale.setScalar(.5);c.position.set(dx,-1.04,.25);g.add(c)}}
      const l=new THREE.PointLight(0xcfe9ff,5,6,1.5);l.position.set(0,0,1.2);g.add(l);return g},
    loom(p){
      const g=new THREE.Group();g.position.set(p.at[0],0,p.at[1]);const wd=mat(p.wood),cl=mat(p.cloth),th=mat(p.thread);
      for(const sx of [-1.2,1.2])for(const sz of [0,1]){mbox(g,.16,sz?1.4:2.8,.16,wd,sx,sz?.7:1.4,sz)}
      mbox(g,2.6,.16,.18,wd,0,2.75,0);mbox(g,2.6,.14,.16,wd,0,1.35,1);mbox(g,2.6,.12,.12,wd,0,.5,1);mbox(g,.14,.14,1.1,wd,-1.2,1.35,.5);mbox(g,.14,.14,1.1,wd,1.2,1.35,.5);
      for(let k=0;k<26;k++){const x=-1.05+k*2.1/25;const t=new THREE.Mesh(new THREE.BoxGeometry(.025,1.45,.025),th);t.position.set(x,2,.35);t.rotation.x=-.2;g.add(t)}
      const cloth=new THREE.Mesh(new THREE.BoxGeometry(2.2,.6,.04),cl);cloth.position.set(0,1.45,.85);cloth.rotation.x=-1.2;cloth.castShadow=true;g.add(cloth);
      mbox(g,1.6,.14,.5,wd,0,.75,2);mbox(g,.12,.7,.12,wd,-.65,.37,2);mbox(g,.12,.7,.12,wd,.65,.37,2);
      if(p.festive){const gm=mat(0x2f6b46),rb=mat(0xc0392b);for(let k=0;k<12;k++){const x=-1.25+k*2.5/11;const lf=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),gm);lf.position.set(x,2.65-Math.sin(k/11*Math.PI)*.25,.12);g.add(lf);
        if(k%2){const b=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),rb);b.position.set(x,2.52-Math.sin(k/11*Math.PI)*.25,.22);g.add(b)}}}
      return g},
    vats(p){
      const g=new THREE.Group();const tub=mat(p.tub,{side:THREE.DoubleSide}),band=mat(0x3a3a3a,{metalness:.5,roughness:.5});
      [[-3.7,-3.9],[-2.1,-4],[-3.8,-2.3]].forEach(([x,z],k)=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.62,.55,1,24,1,true),tub);t.position.set(x,.5,z);t.castShadow=true;g.add(t);
        const bot=new THREE.Mesh(new THREE.CircleGeometry(.55,24),tub);bot.rotation.x=-Math.PI/2;bot.position.set(x,.02,z);g.add(bot);
        for(const y of [.2,.8]){const b=new THREE.Mesh(new THREE.TorusGeometry(.6+(y-.5)*.06,.035,6,28),band);b.rotation.x=Math.PI/2;b.position.set(x,y,z);g.add(b)}
        const liq=new THREE.Mesh(new THREE.CircleGeometry(.58,24),mat(p.dyes[k],{roughness:.15,emissive:p.dyes[k],emissiveIntensity:.15}));liq.rotation.x=-Math.PI/2;liq.position.set(x,.86,z);g.add(liq)});
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.4,8),mat(0x8d5f31));pole.position.set(-2.9,.9,-3.2);pole.rotation.z=.9;g.add(pole);return g},
    furnace(p){
      const g=new THREE.Group();g.position.set(p.at[0],0,p.at[1]);const st=mat(p.stone),tr=mat(p.trim),dk=mat(0x2a211c);
      mbox(g,2.6,1.9,1.5,st,0,.95,0);mbox(g,2.8,.22,1.7,tr,0,1.95,0);
      const hood=new THREE.Mesh(new THREE.CylinderGeometry(.45,1.15,1.3,4),st);hood.rotation.y=Math.PI/4;hood.position.set(0,2.7,-.1);hood.castShadow=true;g.add(hood);
      mbox(g,.8,1.7,.8,st,0,4.1,-.2);
      mbox(g,1.3,.85,.1,dk,0,1.05,.72);
      const glow=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.6),new THREE.MeshBasicMaterial({color:0xff8a2a}));glow.position.set(0,.98,.78);g.add(glow);
      const flames=[];for(let k=0;k<3;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.16,.5,6),new THREE.MeshBasicMaterial({color:k%2?0xffd24a:0xff7a1a}));f.position.set(-.3+k*.3,.95,.72);g.add(f);flames.push(f)}
      const pl=new THREE.PointLight(0xff8a3a,9,7,1.5);pl.position.set(0,1.3,1.5);g.add(pl);g.userData.fire={pl,flames};
      // bellows
      const lw=mat(0x6b3f22),lt=mat(0x8a5a32);mbox(g,.9,.12,.6,lw,1.85,.55,.3);const bag=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8),lt);bag.scale.set(1.05,.45,.75);bag.position.set(1.85,.78,.3);g.add(bag);mbox(g,.9,.1,.6,lw,1.85,1,.3);
      const noz=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,.6,8),mat(0x555555,{metalness:.6}));noz.rotation.z=Math.PI/2;noz.position.set(1.25,.8,.3);g.add(noz);
      if(p.festive)garland(g,-1.35,1.35,2.12,.86);
      return g},
    stands(p){
      const g=new THREE.Group();const wd=mat(0x6b4a2e),mt=mat(p.metal,{metalness:.75,roughness:.32}),cl=mat(p.cloth);
      p.at.forEach(([x,z,ry])=>{const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry||0;g.add(s);
        mbox(s,.9,.1,.9,wd,0,.05,0);mbox(s,.12,1.6,.12,wd,0,.85,0);
        const leg=new THREE.Mesh(new THREE.CylinderGeometry(.2,.17,.75,10),mt);leg.position.set(0,1.05,0);s.add(leg);
        const torso=new THREE.Mesh(new THREE.CylinderGeometry(.42,.3,.95,12),mt);torso.position.y=1.85;torso.castShadow=true;s.add(torso);
        for(const sx of [-1,1]){const sh=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mt);sh.scale.set(1.2,.8,1);sh.position.set(sx*.46,2.25,0);s.add(sh)}
        const tab=new THREE.Mesh(new THREE.BoxGeometry(.5,.95,.05),cl);tab.position.set(0,1.7,.4);s.add(tab);
        const helm=new THREE.Mesh(new THREE.SphereGeometry(.27,14,10,0,6.283,0,1.9),mt);helm.position.y=2.6;helm.castShadow=true;s.add(helm);
        const plume=new THREE.Mesh(new THREE.ConeGeometry(.08,.4,8),cl);plume.position.y=2.98;s.add(plume);
        if(p.festive){const hat=new THREE.Mesh(new THREE.ConeGeometry(.24,.45,12),mat(0xc0392b));hat.position.set(0,2.95,0);hat.rotation.z=.35;s.add(hat);const pom=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),mat(0xffffff));pom.position.set(.16,3.12,0);s.add(pom)}});
      return g},
    stall(p){
      const g=new THREE.Group();g.position.set(p.at[0],0,p.at[1]);g.rotation.y=p.ry||0;const wd=mat(p.wood||0x8d5f31);
      for(const sx of [-1.5,1.5])for(const sz of [-.55,.55])mbox(g,.14,sz<0?3.1:2.5,.14,wd,sx,sz<0?1.55:1.25,sz);
      mbox(g,3.3,.9,1.2,wd,0,.45,0);mbox(g,3.45,.1,1.35,mat(p.top||0xc9a46a),0,.95,0);
      for(let k=0;k<8;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(3.4/8,.06,1.7),mat(k%2?p.b:p.a));s.position.set(-1.7+3.4/16+k*3.4/8,2.85,.15);s.rotation.x=-.32;s.castShadow=true;g.add(s);
        const fl=new THREE.Mesh(new THREE.ConeGeometry(.21,.3,3),mat(k%2?p.b:p.a));fl.rotation.x=Math.PI;fl.position.set(-1.7+3.4/16+k*3.4/8,2.45,1.02);g.add(fl)}
      if(p.festive)garland(g,-1.6,1.6,2.62,1.05);
      return g},
    sign(p){
      const g=new THREE.Group();const [x,y,z]=p.at;g.position.set(x,y,z);
      const cv=document.createElement('canvas');cv.width=512;cv.height=200;const c=cv.getContext('2d');c.fillStyle=p.bg;c.fillRect(0,0,512,200);c.strokeStyle=p.fg;c.lineWidth=12;c.strokeRect(14,14,484,172);
      c.fillStyle=p.fg;c.font='76px "Lilita One", Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.text,256,108);
      const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const face=new THREE.MeshStandardMaterial({map:tx,roughness:.8}),bm=mat(p.bg);
      const brk=mat(0x3a3a3a,{metalness:.5});mbox(g,1.9,.08,.08,brk,.95,.95,0);
      const bd=new THREE.Mesh(new THREE.BoxGeometry(1.9,.75,.08),[bm,bm,bm,bm,face,face]);bd.position.set(1.05,.4,0);bd.castShadow=true;g.add(bd);
      for(const dx of [.35,1.75]){const ch=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.2,4),brk);ch.position.set(dx,.85,0);g.add(ch)}
      if(p.festive){const wr=iget('h_wreath');wr.scale.setScalar(.4);wr.position.set(2,.42,.06);g.add(wr)}
      return g},
    millstone(p){
      const g=new THREE.Group();g.position.set(p.at[0],0,p.at[1]);const st=mat(p.stone),wd=mat(p.wood||0x7a4f2c);
      const base=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.7,.7,10),wd);base.position.y=.35;base.castShadow=true;g.add(base);
      const lo=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,.35,28),st);lo.position.y=.88;lo.castShadow=true;g.add(lo);
      const up=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.4,28),st);up.position.y=1.26;up.castShadow=true;up.userData.spin=['y',.6];g.add(up);
      for(let k=0;k<8;k++){const gr=new THREE.Mesh(new THREE.BoxGeometry(2.3,.03,.05),mat(0x6d6a66));gr.rotation.y=k*Math.PI/8;gr.position.y=.21;up.add(gr)}
      const sh=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,3.8,10),wd);sh.position.y=3.1;sh.userData.spin=['y',.6];g.add(sh);
      const hop=new THREE.Mesh(new THREE.CylinderGeometry(.75,.22,.8,4,1,true),mat(p.wood||0x7a4f2c,{side:THREE.DoubleSide}));hop.rotation.y=Math.PI/4;hop.position.set(.75,2.2,0);hop.castShadow=true;g.add(hop);
      const fl=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.05,4),mat(0xf3ead6));fl.rotation.y=Math.PI/4;fl.position.set(.75,2.5,0);g.add(fl);
      if(p.festive){const rb=new THREE.Mesh(new THREE.TorusGeometry(1.26,.07,8,36),mat(0xc0392b));rb.rotation.x=Math.PI/2;rb.position.y=1.06;g.add(rb);const bw=iget('h_wreath');bw.scale.setScalar(.6);bw.position.set(1.62,.4,0);bw.rotation.y=Math.PI/2;g.add(bw)}
      return g},
    gears(p){
      const g=new THREE.Group();const wd=mat(p.wood),iron=mat(0x4a4a4e,{metalness:.6,roughness:.4});
      const gear=(r,y,z,dir,col)=>{const w=new THREE.Group();w.position.set(-4.75,y,z);w.rotation.y=Math.PI/2;const m=mat(col);
        const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.18,24),m);d.rotation.x=Math.PI/2;d.castShadow=true;w.add(d);
        const n=Math.round(r*10);for(let k=0;k<n;k++){const a=k/n*6.283;const t=new THREE.Mesh(new THREE.BoxGeometry(.16,.24,.18),m);t.position.set(Math.cos(a)*(r+.08),Math.sin(a)*(r+.08),0);t.rotation.z=a;w.add(t)}
        for(let k=0;k<4;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(r*1.7,.1,.22),wd);s.rotation.z=k*Math.PI/4;w.add(s)}
        const hub=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.3,10),iron);hub.rotation.x=Math.PI/2;w.add(hub);w.userData.spin=['z',dir];g.add(w)};
      gear(1.05,3.1,-1.4,.5,p.a);gear(.62,1.65,-.05,-.85,p.b);gear(.45,3.4,.6,-1.2,p.b);
      mbox(g,.12,4.6,.2,wd,-4.85,2.3,-2.7);mbox(g,.12,4.6,.2,wd,-4.85,2.3,1.4);
      if(p.festive)for(let k=0;k<7;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),mat(k%2?0xc0392b:0xf2c94c,{emissive:k%2?0xc0392b:0xf2c94c,emissiveIntensity:.5}));b.position.set(-4.7,4.55-Math.sin(k/6*Math.PI)*.3,-2.7+k*4.1/6);g.add(b)}
      return g},
    oven(p){
      const g=new THREE.Group();g.position.set(p.at[0],0,p.at[1]);g.rotation.y=p.ry||0;const br=new THREE.MeshStandardMaterial({map:makeTex({kind:'brick',a:p.brick,b:p.mortar}),roughness:.9}),dk=mat(0x2a211c);
      mbox(g,3,1.1,2.4,br,0,.55,0);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(1.25,20,12,0,6.283,0,Math.PI/2),br);dome.scale.set(1,.9,.9);dome.position.y=1.1;dome.castShadow=true;g.add(dome);
      const ch=new THREE.Mesh(new THREE.CylinderGeometry(.25,.3,2.8,10),br);ch.position.set(0,3.2,-.6);g.add(ch);
      const mouth=new THREE.Mesh(new THREE.CircleGeometry(.5,20,0,Math.PI),dk);mouth.position.set(0,1.1,1.11);g.add(mouth);
      const glow=new THREE.Mesh(new THREE.CircleGeometry(.4,20,0,Math.PI),new THREE.MeshBasicMaterial({color:0xff9a3a}));glow.position.set(0,1.1,1.12);g.add(glow);
      const flames=[];for(let k=0;k<2;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.12,.35,6),new THREE.MeshBasicMaterial({color:k?0xffd24a:0xff7a1a}));f.position.set(-.15+k*.3,1.25,1.0);g.add(f);flames.push(f)}
      const pl=new THREE.PointLight(0xff9a4a,9,7,1.5);pl.position.set(0,1.4,2);g.add(pl);g.userData.fire={pl,flames};
      mbox(g,1.4,.08,.5,mat(0x8d5f31),0,1.08,1.45);
      const peel=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.4,6),mat(0x8d5f31));peel.position.set(1.7,1.2,1);peel.rotation.z=.25;g.add(peel);
      if(p.festive)garland(g,-1.5,1.5,1.18,1.25);
      return g},
    sawbench(p){
      const g=new THREE.Group();g.position.set(p.at[0],0,p.at[1]);g.rotation.y=p.ry||0;const wd=mat(p.wood);
      for(const sx of [-1,1]){const tr=new THREE.Group();tr.position.x=sx*1.1;g.add(tr);mbox(tr,.14,.14,1.2,wd,0,1.1,0);
        for(const sz of [-1,1]){const l=mbox(tr,.12,1.25,.12,wd,0,.55,sz*.32);l.rotation.x=sz*.35}}
      const log=new THREE.Mesh(new THREE.CylinderGeometry(.38,.4,3.4,14),mat(p.bark));log.rotation.z=Math.PI/2;log.position.set(0,1.55,0);log.castShadow=true;g.add(log);
      for(const sx of [-1.7,1.7]){const e=new THREE.Mesh(new THREE.CircleGeometry(.37,14),mat(0xe0b77a));e.rotation.y=sx<0?-Math.PI/2:Math.PI/2;e.position.set(sx+.01*Math.sign(sx),1.55,0);g.add(e)}
      const saw=iget('t_saw');saw.scale.setScalar(1.3);saw.position.set(.3,2.25,.1);saw.rotation.z=-.3;g.add(saw);
      const dust=mat(0xe8cf9a);for(let k=0;k<6;k++){const d=new THREE.Mesh(new THREE.SphereGeometry(.25,8,4),dust);d.scale.y=.2;d.position.set(-.6+Math.random()*1.4,.02,-.4+Math.random()*.8);g.add(d)}
      if(p.festive){const rb=new THREE.Mesh(new THREE.TorusGeometry(.42,.05,8,24),mat(0xc0392b));rb.rotation.y=Math.PI/2;rb.position.set(-.6,1.55,0);g.add(rb);const bw=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat(0xc0392b));bw.position.set(-.6,1.98,0);g.add(bw)}
      return g},
    board(p){
      const g=new THREE.Group();const [z0,z1]=p.z;mbox(g,.1,p.h||2,z1-z0,mat(p.wood),-4.9,p.y||2.6,(z0+z1)/2);
      if(p.festive)garland(g,z0,z1,(p.y||2.6)+(p.h||2)/2,-4.75,true);
      return g},
    line(p){
      const g=new THREE.Group();const wd=mat(0x7a4f2c);
      for(const x of [-.8,4.4]){mbox(g,.16,3.4,.16,wd,x,1.7,-3.8)}
      const rope=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,5.2,6),mat(0xd8c49a));rope.rotation.z=Math.PI/2;rope.position.set(1.8,3.25,-3.8);g.add(rope);
      p.cloths.forEach((c,k)=>{const pg=new THREE.PlaneGeometry(1,1.3,4,6);const pa=pg.attributes.position;for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getY(i)*2+k)*.06);pg.computeVertexNormals();
        const cl=new THREE.Mesh(pg,mat(c,{side:THREE.DoubleSide}));cl.position.set(-.1+k*1.2,2.6,-3.8);cl.rotation.y=(k%2?.15:-.1);cl.castShadow=true;g.add(cl);
        for(const dx of [-.4,.4]){const pin=new THREE.Mesh(new THREE.BoxGeometry(.05,.14,.05),wd);pin.position.set(-.1+k*1.2+dx,3.25,-3.78);g.add(pin)}});
      return g},
  };
  // ---------- dollhouse: the whole building, cut open, with every room in place ----------
  // House specs are in kit units; inside we scale by K so a 6x6 block has a 10x10 room (walls at ±5).
  const KS=10/5.2,STH=3*KS;                       // scale, storey height inside
  const houseRoot=new THREE.Group();rScene.add(houseRoot);
  const roomRoot=new THREE.Group();houseRoot.add(roomRoot);
  RD.localClippingEnabled=true;
  // a house spec for buildings without one yet: their rooms side by side
  function autoSpec(b){
    const rooms=R.buildingRooms(b),n=rooms.length;
    return {blocks:rooms.map((r,i)=>({x0:(i-n/2)*6,z0:-3,w:6,d:6,roof:'z',storeys:[{room:r.id,mat:i%2?'brick':'plaster',floor:'Floor_WoodDark',
      sides:{front:'WPW',back:'PWP',left:i?'PPP':'WPW',right:i<n-1?'---':'WPW'}}]}))};
  }
  let inside=null,house=null,cur=null,avatar=null,houseVill=[];
  const roomOf=()=>inside&&R.buildingRooms(inside.b)[inside.i];
  const styleOf=(room,spot)=>cur&&cur.room===room&&inside.preview&&inside.preview.spot===spot?inside.preview.style:S.rooms?.[room.id]?.[spot];
  function applySurface(room,spot){
    const st=styleOf(room,spot),look=LOOK[room.id].spots[spot];
    if(spot==='floor'){const t=st==null?DUSTY_FLOOR:look[st].tex;const tx=makeTex(t).clone();tx.needsUpdate=true;tx.repeat.set(2,2);cur.floorM.map=tx;cur.floorM.needsUpdate=true}
    if(spot==='walls'){const t=st==null?DUSTY_WALL:look[st].tex;cur.wallM.forEach(m=>{const tx=makeTex(t).clone();tx.needsUpdate=true;tx.repeat.set(2,1.15);m.map=tx;m.needsUpdate=true})}
  }
  // the mess left by the storm where a spot hasn't been done yet
  function mess(room,spot,g){
    const a=LOOK[room.id].anchor[spot];if(!a)return;const r=(s=>()=>(s=(s*16807+room.id.length*31+spot.length*7)%2147483647)/2147483647)(spot.charCodeAt(0)*97);
    const x=Math.max(-4,Math.min(4,a[0])),z=Math.max(-4,Math.min(4,a[2]));
    const bits=['r_Wood_Plank_A','r_Wood_Planks_Stack_Small','Prop_Brick1','Prop_Brick2','Prop_Brick3','x_sack','t_bucket_metal'];
    for(let k=0;k<3;k++){const n=bits[Math.floor(r()*bits.length)];const o=n.startsWith('Prop_')?kget(n):iget(n);if(!o)continue;
      o.position.set(x+(r()-.5)*1.6,0,z+(r()-.5)*1.6);o.rotation.set(0,r()*6.28,n.includes('Plank')?(r()-.5)*.5:0);o.scale.multiplyScalar(n.startsWith('Prop_')?KS*.8:n==='x_sack'?6:1);g.add(o)}
    const dust=new THREE.Mesh(new THREE.CircleGeometry(1.1,16),new THREE.MeshStandardMaterial({color:0x8a8070,roughness:1,transparent:true,opacity:.45,depthWrite:false}));
    dust.rotation.x=-Math.PI/2;dust.position.set(x,.02,z);g.add(dust);
  }
  function buildSpot(room,spot){
    if(spot==='floor'||spot==='walls'){applySurface(room,spot);return}
    if(cur.spotG[spot])cur.root.remove(cur.spotG[spot]);
    const g=new THREE.Group();cur.spotG[spot]=g;cur.root.add(g);
    const st=styleOf(room,spot);if(st==null){mess(room,spot,g);return}
    const look=LOOK[room.id].spots[spot][st];
    (look.items||[]).forEach(([n,x,y,z,ry,s])=>{const o=iget(n);o.position.set(x,y,z);o.rotation.y=ry||0;if(s)o.scale.setScalar(s);g.add(o)});
    if(look.fire){const f=fireplace(look.fire);g.add(f)}
    [].concat(look.proc||[]).forEach(pr=>g.add(PROC[pr.k](pr)));
    (look.light||[]).forEach(([x,y,z,c,i])=>{const l=new THREE.PointLight(c,i,8,1.6);l.position.set(x,y,z);g.add(l)});
    if(inside.anim===spot&&cur.room===roomOf()){g.scale.setScalar(.01);g.userData.grow=0;inside.anim=null;swirl(g)}
  }
  // the sparkle swirl when a spot is done
  const swirls=[];
  function swirl(g){const s=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0xfff2a8,transparent:true,depthWrite:false});
    for(let k=0;k<18;k++){const p=new THREE.Mesh(new THREE.OctahedronGeometry(.12),m);p.userData.k=k;s.add(p)}
    let c=new THREE.Vector3();const bb=new THREE.Box3().setFromObject(g);if(!bb.isEmpty())bb.getCenter(c);s.position.set(c.x,0,c.z);s.userData.t=0;cur.root.add(s);swirls.push(s)}
  // one room's decoration, into its own group (the focused room goes into roomRoot)
  function decorate(room,root,open){
    const look=LOOK[room.id];
    cur={room,root,spotG:{},floorM:new THREE.MeshStandardMaterial({roughness:.9}),wallM:[new THREE.MeshStandardMaterial({roughness:.95}),new THREE.MeshStandardMaterial({roughness:.95})]};
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(10,10),cur.floorM);floor.rotation.x=-Math.PI/2;floor.position.y=.01;floor.receiveShadow=true;root.add(floor);
    const wl=new THREE.Mesh(new THREE.PlaneGeometry(10,STH),cur.wallM[0]);wl.rotation.y=Math.PI/2;wl.position.set(-4.99,STH/2,0);wl.receiveShadow=true;root.add(wl);
    const wr=new THREE.Mesh(new THREE.PlaneGeometry(10,STH),cur.wallM[1]);wr.position.set(0,STH/2,-4.99);wr.receiveShadow=true;root.add(wr);
    const edge=new THREE.MeshStandardMaterial({color:0x5a3b26,roughness:.9});
    const bx=(w,h,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),edge);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o)};
    bx(.12,.3,10,-4.92,.15,0);bx(10,.3,.12,0,.15,-4.92);
    if(look.window)root.add(windowMesh(look.window));
    if(open){room.spots.forEach(s=>buildSpot(room,s))}
    else{applySurface(room,'floor');applySurface(room,'walls');room.spots.filter(s=>s!=='floor'&&s!=='walls').slice(0,3).forEach(s=>{const g=new THREE.Group();root.add(g);mess(room,s,g)})}
    if(look.done&&R.roomDone(S,room))look.done.forEach(([n,x,y,z,ry,sc])=>{const o=iget(n);o.position.set(x,y,z);o.rotation.y=ry||0;if(sc)o.scale.setScalar(sc);root.add(o)});
    if(look.villager&&R.roomDone(S,room)){const v=look.villager;const o=iget(v.m);o.position.set(v.x,0,v.z);o.rotation.y=v.ry;
      const H=['1H','2H','Shield','Knife','Throwable','Crossbow','Spellbook','Wand','Staff','Axe'];o.traverse(m=>{if(m.isMesh&&H.some(h=>m.name.includes(h)))m.visible=false});
      const mx=new THREE.AnimationMixer(o);const cl=ilib._anims.filter(a=>a.name==='Idle').find(a=>o.getObjectByName(a.tracks[0].name.split('.')[0]));if(cl)mx.clipAction(cl).play();
      root.add(o);houseVill.push(mx)}
  }
  // fog and boards over a room that is still locked
  function fogRoom(room,pos){
    const g=new THREE.Group();g.position.copy(pos);
    const fm=new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:1,transparent:true,opacity:.93,depthWrite:false});
    const rr=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(room.id.length*131+7);
    for(let k=0;k<16;k++){const c=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7+rr()*1.5,1),fm);c.position.set((rr()-.5)*8,1+rr()*3.4,(rr()-.5)*8);c.scale.y=.7;c.userData.bob=rr()*6;g.add(c)}
    const wd=new THREE.MeshStandardMaterial({color:0x7a5030,roughness:.9});
    for(const [x,z,ry] of [[0,4.6,0],[4.6,0,Math.PI/2]])for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(4.2,.32,.12),wd);b.position.set(x+(ry?0:(k-1)*.3),1+k*.9,z+(ry?(k-1)*.3:0));b.rotation.set(0,ry,(k-1)*.18);b.castShadow=true;g.add(b)}
    g.userData.fog=true;return g;
  }
  // the yard around the house: grass, a path, fences, trees, lamps, and the sea beyond
  function yard(bb){
    const g=new THREE.Group();
    const gm=new THREE.MeshStandardMaterial({color:0x6cc04a,roughness:1});
    const ground=new THREE.Mesh(new THREE.CircleGeometry(60,48),gm);ground.rotation.x=-Math.PI/2;ground.position.y=-.05;ground.receiveShadow=true;g.add(ground);
    const sea=new THREE.Mesh(new THREE.RingGeometry(60,400,48),new THREE.MeshStandardMaterial({color:0x3fb6e6,roughness:.4}));sea.rotation.x=-Math.PI/2;sea.position.y=-.4;g.add(sea);
    const sand=new THREE.Mesh(new THREE.RingGeometry(57,61,48),new THREE.MeshStandardMaterial({color:0xf0d29a,roughness:1}));sand.rotation.x=-Math.PI/2;sand.position.y=-.03;g.add(sand);
    const pm=new THREE.MeshStandardMaterial({color:0xe2b878,roughness:1});
    const path=new THREE.Mesh(new THREE.PlaneGeometry(4,40),pm);path.rotation.x=-Math.PI/2;path.position.set((bb.min.x+bb.max.x)/2-3,.0,bb.max.z+20);path.receiveShadow=true;g.add(path);
    const cross=new THREE.Mesh(new THREE.PlaneGeometry(120,4.4),pm);cross.rotation.x=-Math.PI/2;cross.position.set(0,.005,bb.max.z+12);cross.receiveShadow=true;g.add(cross);
    const put=(n,x,z,s,ry=0)=>{const o=get(n);o.position.set(x,0,z);o.scale.setScalar(s);o.rotation.y=ry;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});g.add(o);return o};
    const rr=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
    const TREES=['tree_single_A','tree_single_B','trees_A_medium','trees_B_medium'].filter(n=>lib[n]);
    const cx0=(bb.min.x+bb.max.x)/2,cz0=(bb.min.z+bb.max.z)/2;
    for(let k=0;k<40;k++){const a=rr()*6.283,d=bb.max.x-bb.min.x>0?18+rr()*30:20;const x=Math.cos(a)*d,z=Math.sin(a)*d*.8-6;if(z>bb.max.z+8&&z<bb.max.z+16)continue;if((x-cx0)+(z-cz0)>-6&&Math.abs((x-cx0)-(z-cz0))<40)continue;if(Math.abs(x-((bb.min.x+bb.max.x)/2-3))<4&&z>bb.max.z)continue;
      put(TREES[k%TREES.length]||'tree_single_A',x,z,5+rr()*3,rr()*6)}
    for(const x of [bb.min.x-4,bb.max.x+4])put('h_lantern_mini',x,bb.max.z+9.5,6);
    for(let k=0;k<10;k++){const a=rr()*6.283,d=14+rr()*20;put(['rock_single_A','rock_single_B','rock_single_C'][k%3],Math.cos(a)*d,Math.sin(a)*d*.8-8,3+rr()*2,rr()*6)}
    // fences along the front
    for(let x=bb.min.x-2;x<bb.max.x+2;x+=2.2){if(Math.abs(x-((bb.min.x+bb.max.x)/2-3))<2.6)continue;const f=kget('Prop_WoodenFence_Single');if(f){f.position.set(x,0,bb.max.z+6);f.scale.setScalar(KS*.7);g.add(f)}}
    // flowers and bushes by the walls
    return g;
  }
  function buildHouseView(){
    houseRoot.clear();houseRoot.add(roomRoot);roomRoot.clear();houseVill=[];avatar=null;
    const b=inside.b,spec=HOUSES[b]||autoSpec(b),list=R.buildingRooms(b);
    const shell=buildHouse(THREE,spec,kget);shell.scale.setScalar(KS);houseRoot.add(shell);
    const walls=[];shell.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
    shell.children.forEach(o=>{if(o.userData.part==='roof')o.visible=false;else walls.push(o)});
    // where each room is
    const rooms={};
    for(const bl of spec.blocks)bl.storeys.forEach((st,s)=>{const r=list.find(x=>x.id===st.room);if(!r)return;
      rooms[r.id]={room:r,storey:s,block:bl,pos:new THREE.Vector3((bl.x0+bl.w/2)*KS,s*STH+.02,(bl.z0+bl.d/2)*KS)}});
    house={spec,shell,walls,rooms,bb:new THREE.Box3().setFromObject(shell)};
    houseRoot.add(yard(house.bb));
    // decorate every room; the focused one goes into roomRoot so it can change live
    const focus=roomOf();
    for(const id in rooms){const it=rooms[id],open=R.roomOpen(S,it.room);
      if(it.room===focus){roomRoot.position.copy(it.pos);decorate(it.room,roomRoot,true);it.root=roomRoot;it.ctx=cur;continue}
      const root=new THREE.Group();root.position.copy(it.pos);houseRoot.add(root);decorate(it.room,root,open);it.root=root;it.ctx=cur;
      if(!open)houseRoot.add(it.fog=fogRoom(it.room,it.pos))}
    cur=rooms[focus.id].ctx;
    // you, standing in the room
    if(lib.chr_w_Rogue){const o=cloneSkinned(lib.chr_w_Rogue);o.traverse(m=>{if(m.isMesh){m.castShadow=true;if(['1H','2H','Shield','Knife','Throwable','Crossbow','Spellbook','Wand','Staff','Axe'].some(h=>m.name.includes(h)))m.visible=false}});
      const mx=new THREE.AnimationMixer(o);const A=n=>{const c=clips.filter(a=>a.name===n).find(a=>o.getObjectByName(a.tracks[0].name.split('.')[0]));return c&&mx.clipAction(c)};
      avatar={o,mx,idle:A('Idle'),walk:A('Walking_A'),cheer:A('Cheer'),to:null};avatar.idle&&avatar.idle.play();o.position.set(2.6,0,2.8);o.rotation.y=-2.4;roomRoot.add(o)}
    setCut();
  }
  // walls between you and the room you're looking at are cut down, the floors above are hidden
  const cutMats=new Map();
  function cutMat(m,y){const k=m.uuid+'|'+y.toFixed(2);if(!cutMats.has(k)){const c=m.clone();c.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,-1,0),y)];cutMats.set(k,c)}return cutMats.get(k)}
  const caps=new THREE.Group();houseRoot.add(caps);
  function setCut(){
    const f=house.rooms[roomOf().id],fx=f.block.x0+f.block.w/2,fz=f.block.z0+f.block.d/2;
    caps.clear();houseRoot.add(caps);const capM=new THREE.MeshStandardMaterial({color:0x6b4428,roughness:.9});
    for(const o of house.walls){const s=o.userData.storey;
      o.visible=s<=f.storey;
      if(!o.userData.orig){o.userData.orig=[];o.traverse(m=>{if(m.isMesh)o.userData.orig.push([m,m.material])})}
      // is this wall in front of (or to the right of) the focused room, on its storey or the ones below?
      const p=o.position,side=o.userData.side;
      const front=o.userData.part==='corner'?(p.x>fx+2.9||p.z>fz+2.9):side==='front'||side==='right'||(side==='left'&&p.x>fx+2.5)||(side==='back'&&p.z>fz+2.5);
      if(o.userData.part==='floor'){o.visible=s<=f.storey;continue}
      const cut=o.userData.part!=='corner'&&front&&s<=f.storey;
      const y=(s*3+.75)*KS;
      o.userData.orig.forEach(([m,mat])=>{m.material=cut?(Array.isArray(mat)?mat.map(x=>cutMat(x,y)):cutMat(mat,y)):mat});
      if(cut&&o.userData.part==='wall'){const c=new THREE.Mesh(new THREE.BoxGeometry(2*KS,.1,.42*KS),capM);c.position.copy(p).multiplyScalar(KS);c.position.y=y;c.rotation.y=o.rotation.y;c.translateZ(-.11*KS);caps.add(c)}
      if(o.userData.part==='corner'&&front&&s<=f.storey)o.visible=false;
    }
    for(const id in house.rooms){const it=house.rooms[id];if(it.root)it.root.visible=it.storey<=f.storey;if(it.fog)it.fog.visible=it.storey<=f.storey;
      // a neighbour in front of or to the right of the focused room has its own walls cut down too
      if(it.ctx&&it!==f){const y=it.pos.y+.75*KS,pl=[new THREE.Plane(new THREE.Vector3(0,-1,0),y)];
        it.ctx.wallM[0].clippingPlanes=it.pos.x>f.pos.x+1&&it.storey===f.storey?pl:null;
        it.ctx.wallM[1].clippingPlanes=it.pos.z>f.pos.z+1&&it.storey===f.storey?pl:null;
        it.ctx.wallM.forEach(m=>m.needsUpdate=true)}}
  }
  const camGoal=new THREE.Vector3(),camAt=new THREE.Vector3();let camInit=false;
  function fitRoomCam(){
    const w=wrap.clientWidth,h=wrap.clientHeight;rCam.aspect=w/h;rCam.updateProjectionMatrix();
    const a=w/h,t=Math.tan(THREE.MathUtils.degToRad(rCam.fov/2)),d=Math.max(6.6/(t*a),7.6/t);
    const it=house&&inside&&house.rooms[roomOf().id];const c=it?it.pos:new THREE.Vector3();
    const side=new THREE.Vector3(1,0,-1).normalize().multiplyScalar(roomPan);
    camAt.set(c.x+side.x,c.y+(a<1?1.6:1.3),c.z+side.z);camGoal.copy(new THREE.Vector3(1,.92,1).normalize().multiplyScalar(d)).add(camAt);
    if(!camInit){rCam.position.copy(camGoal);rCam.lookAt(camAt);camInit=true}
  }
  const camLook=new THREE.Vector3();
  function stepRoomCam(dt){const k=Math.min(1,dt*5);rCam.position.lerp(camGoal,k);camLook.lerp(camAt,k);rCam.lookAt(camLook)}
  // drag sideways to look around the house
  let roomPan=0,rDrag=null;
  wrap.addEventListener('pointerdown',e=>{if(inside)rDrag={x:e.clientX,p:roomPan}});
  wrap.addEventListener('pointermove',e=>{if(!inside||!rDrag)return;const span=house?(house.bb.max.x-house.bb.min.x)*KS*.5:3;roomPan=Math.max(-span,Math.min(span,rDrag.p-(e.clientX-rDrag.x)/wrap.clientWidth*10));fitRoomCam()});
  addEventListener('pointerup',()=>rDrag=null);
  // a soft white fade between the town and the house
  const fade=document.createElement('div');fade.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40;transition:opacity .35s';document.body.appendChild(fade);
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function enterBuilding(b){
    closeSheet();
    const p=PLOTS.find(x=>x.id===b),o=plotObj[b];
    // fly in: the camera swoops to the building and its roof lifts away
    const ld=loadInterior();
    goal.tx=hx(p.q,p.r).x;goal.tz=hx(p.q,p.r).z;goal.dist=fitDist()*.28;
    if(o)o.traverse(m=>{if(m.userData.part==='roof')m.userData.lift=0});
    await wait(650);fade.style.opacity=1;await ld;await wait(300);
    roomPan=0;camInit=false;
    const list=R.buildingRooms(b);let i=list.findIndex(r=>R.roomOpen(S,r)&&!R.roomDone(S,r));if(i<0)i=0;
    inside={b,i,preview:null};document.body.classList.add('inroom');
    buildHouseView();
    // start a little further out and settle onto the room
    fitRoomCam();rCam.position.copy(camGoal).sub(camAt).multiplyScalar(1.6).add(camAt);camLook.copy(camAt);rCam.lookAt(camAt);
    drawRoomUI();fade.style.opacity=0;
    if(o)o.traverse(m=>{if(m.userData.lift!=null){m.position.y-=m.userData.lifted||0;delete m.userData.lift;delete m.userData.lifted}});
  }
  async function exitRoom(){if(!inside)return;fade.style.opacity=1;await wait(250);inside=null;house=null;cur=null;document.body.classList.remove('inroom');closePick();$('rmarks').innerHTML='';buildMarks();
    goal.dist=fitDist()*.6;fade.style.opacity=0}
  function stepAvatar(dt){if(!avatar)return;avatar.mx.update(dt);const o=avatar.o;
    if(avatar.to){const d=avatar.to.clone().sub(o.position);d.y=0;const L=d.length();
      if(L<.15){avatar.to=null;avatar.walk&&avatar.walk.stop();if(avatar.cheer){avatar.cheer.reset().setLoop(THREE.LoopOnce,1).play();avatar.cheer.clampWhenFinished=false;setTimeout(()=>{avatar&&avatar.cheer&&avatar.cheer.stop()},1500)}}
      else{if(avatar.walk&&!avatar.walk.isRunning())avatar.walk.play();o.rotation.y=Math.atan2(d.x,d.z);o.position.addScaledVector(d.normalize(),Math.min(L,dt*2.6))}}}
  function focusRoom(k){inside.i=k;inside.preview=null;closePick();buildHouseView();fitRoomCam();drawRoomUI()}
  $('rBack').onclick=exitRoom;
  function drawRoomUI(){
    const list=R.buildingRooms(inside.b),p=PLOTS.find(x=>x.id===inside.b);
    $('rtabs').innerHTML=list.map((r,k)=>{const open=R.roomOpen(S,r),done=r.spots.filter(s=>S.rooms?.[r.id]?.[s]!=null).length;
      return `<button class="rtab${k===inside.i?' on':''}${open?'':' lock'}" data-k="${k}">${open?'':'<svg viewBox="0 0 40 40"><use href="#i-lock"/></svg>'}<b>${r.n}</b><span>${done}/${r.spots.length}</span></button>`}).join('');
    $('rtabs').querySelectorAll('.rtab').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,r=list[k];
      if(!R.roomOpen(S,r)){const prev=list[k-1];toast(`<div class="t tt">${r.n} is locked</div><div class="s tt">${(S.plots[r.b]||0)<r.need?`Upgrade ${p.n} to level ${r.need}`:`Finish the ${prev.n} first`}</div>`,1800);return}
      focusRoom(k)});
    const room=roomOf(),done=room.spots.filter(s=>S.rooms?.[room.id]?.[s]!=null).length;
    $('rinfo').innerHTML=`<b>${p.n}</b>${R.roomDone(S,room)?'All done! Tap anything to change its style for free.':`${done}/${room.spots.length} decorated. Tap a sparkle to choose a style.`}`;
    const m=$('rmarks');m.innerHTML='';
    room.spots.forEach(s=>{const own=S.rooms?.[room.id]?.[s]!=null;const e=document.createElement('button');e.className='rmk'+(own?' own':'');e.dataset.s=s;
      e.innerHTML=own?'<svg viewBox="0 0 40 40"><use href="#i-brush"/></svg>':`<svg viewBox="0 0 40 40"><use href="#i-spark"/></svg><span>${fmt(R.spotCost(room,s))}</span>`;
      e.onclick=()=>openPick(s);m.appendChild(e)});
  }
  function placeRMarks(){
    const room=roomOf();if(!room||!house)return;const w=wrap.clientWidth,h=wrap.clientHeight,an=LOOK[room.id].anchor,o=house.rooms[room.id].pos;
    $('rmarks').querySelectorAll('.rmk').forEach(e=>{const a=an[e.dataset.s];v3.set(a[0]+o.x,a[1]+o.y,a[2]+o.z).project(rCam);e.style.left=((v3.x+1)/2*w)+'px';e.style.top=((1-v3.y)/2*h)+'px';
      e.style.display=inside.preview&&inside.preview.spot!==e.dataset.s?'none':''})}
  // style picker
  function openPick(spot){
    const room=roomOf(),own=S.rooms?.[room.id]?.[spot];
    inside.preview={spot,style:own??0};buildSpot(room,spot);
    const looks=LOOK[room.id].spots[spot],cost=R.spotCost(room,spot);
    const draw=()=>{const cur=inside.preview.style;
      $('pickB').innerHTML=`<div class="styles">${looks.map((l,k)=>`<button class="sty${k===cur?' on':''}" data-k="${k}"><i style="background:${l.sw}"></i><b>${l.n}</b><span>${STYLE_NAMES[k]}</span></button>`).join('')}</div>
        ${own!=null?`<button class="btn tt" id="pickGo">${own===cur?'Keep this style':'Switch (free)'}</button>`:
        `<div class="pr">Reward: <svg viewBox="0 0 40 40" class="bi"><use href="#i-bolt"/></svg>${R.spotEnergy(room,spot)} energy</div><button class="btn tt${S.coins>=cost?'':' off'}" id="pickGo">Decorate for <svg viewBox="0 0 40 40" class="bi"><use href="#i-coin"/></svg>${fmt(cost)}</button>${S.coins<cost?'<p class="sm">Earn more coins on the board.</p>':''}`}`;
      $('pickB').querySelectorAll('.sty').forEach(b=>b.onclick=()=>{inside.preview.style=+b.dataset.k;buildSpot(room,spot);draw()});
      $('pickGo').onclick=()=>buy(spot)};
    $('pickT').textContent=R.SPOT_NAMES[spot];draw();$('pick').classList.add('on');
  }
  function closePick(){if(!$('pick').classList.contains('on'))return;$('pick').classList.remove('on');if(inside&&inside.preview){const s=inside.preview.spot;inside.preview=null;buildSpot(roomOf(),s)}}
  $('pickX').onclick=closePick;
  function buy(spot){
    const room=roomOf(),style=inside.preview.style,own=S.rooms?.[room.id]?.[spot]!=null;
    if(!own&&S.coins<R.spotCost(room,spot)){toast('<div class="t tt">Not enough coins</div><div class="s tt">Serve orders on the board</div>');return}
    const res=R.buySpot(S,room,spot,style);if(!res)return;
    inside.preview=null;$('pick').classList.remove('on');inside.anim=own?null:spot;save();hud();
    if(own){buildSpot(room,spot);return}
    const a=LOOK[room.id].anchor[spot],ro=house.rooms[room.id].pos;v3.set(a[0]+ro.x,a[1]+ro.y,a[2]+ro.z).project(rCam);const p={x:(v3.x+1)/2*wrap.clientWidth,y:(1-v3.y)/2*wrap.clientHeight};
    burst(p.x,p.y,70);
    if(avatar){const an=LOOK[room.id].anchor[spot];avatar.to=new THREE.Vector3(Math.max(-3.8,Math.min(3.8,an[0]+1.2)),0,Math.max(-3.8,Math.min(3.8,an[2]+1.2)))}
    if(res.roomDone){buildHouseView();toast(`<svg viewBox="0 0 40 40" width="80" height="80"><use href="#i-star"/></svg><div class="t tt">${room.n} finished!</div><div class="s tt">+${res.energy} energy${res.buildingDone?' · Trophy earned':''}</div>`,2400);
      const nx=R.buildingRooms(room.b).find(r=>R.roomOpen(S,r)&&!R.roomDone(S,r));if(nx)setTimeout(()=>toast(`<div class="t tt">${nx.n} unlocked!</div>`,1600),2500)}
    else{buildSpot(room,spot);drawRoomUI()}
    fly(I.bolt1,p,'pE',()=>{bump('pE')});
  }
  buildMarks();
  const clock=new THREE.Clock();
  function frame(){
    requestAnimationFrame(frame);
    if(!townActive)return;
    const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
    if(inside){
      houseVill.forEach(m=>m.update(dt));stepRoomCam(dt);stepAvatar(dt);
      for(let i=swirls.length-1;i>=0;i--){const s=swirls[i];s.userData.t+=dt;const k=s.userData.t;s.children.forEach(p=>{const a=p.userData.k/18*6.283+k*6,r=1.6-k*.9;p.position.set(Math.cos(a)*r,k*3+p.userData.k*.06,Math.sin(a)*r);p.scale.setScalar(Math.max(.01,1-k*.8))});if(k>1.2){s.parent&&s.parent.remove(s);swirls.splice(i,1)}}
      houseRoot.traverse(o=>{if(o.userData.bob!=null)o.position.y+=Math.sin(t*.8+o.userData.bob)*.002;if(o.userData.fire){const f=o.userData.fire;f.pl.intensity=9+Math.sin(t*13)*1.5+Math.sin(t*7.3)*1.2;f.flames.forEach((c,k)=>c.scale.y=1+Math.sin(t*9+k*2)*.18)}
        if(o.userData.spin)o.rotation[o.userData.spin[0]]+=dt*o.userData.spin[1];
        if(o.userData.grow!=null){o.userData.grow=Math.min(1,o.userData.grow+dt*2.6);const g=o.userData.grow,c=1.9;o.scale.setScalar(Math.max(.01,1+(c+1)*Math.pow(g-1,3)+c*Math.pow(g-1,2)));if(g>=1)delete o.userData.grow}});
      RD.render(rScene,rCam);placeRMarks();return;
    }
    for(const k of ['tx','tz','dist'])rig[k]+=(goal[k]-rig[k])*Math.min(1,dt*6);
    applyCam();
    sun.position.set(rig.tx+12,15,rig.tz+7);sun.target.position.set(rig.tx,0,rig.tz);
    boats.forEach((b,i)=>{if(b!==sailer){b.position.y=-.12+Math.sin(t*1.3+i*2)*.04;b.rotation.z=Math.sin(t*1.1+i)*.05}});
    stepLife(dt,t);stepSea(dt,t);
    for(const o of Object.values(plotObj))o.traverse(m=>{if(m.userData.lift!=null){m.userData.lift+=dt;const up=Math.min(1,m.userData.lift*1.8)*9;m.position.y+=up-(m.userData.lifted||0);m.userData.lifted=up}});
    clouds.forEach((c,i)=>{c.position.x+=Math.sin(t*.2+i)*.002});
    fliers.forEach(f=>{const a=t*f.sp+f.ph;f.o.position.set(f.c.x+Math.cos(a)*f.r,f.h+Math.sin(t*1.3+f.ph)*.25,f.c.z+Math.sin(a)*f.r);f.o.rotation.y=-a;f.mx.update(dt)});
    const back=g=>{const c=1.9;return 1+(c+1)*Math.pow(g-1,3)+c*Math.pow(g-1,2)};
    for(const o of Object.values(plotObj)){if(o.userData.grow!=null){o.userData.grow+=dt*2.2;const g=Math.min(1,o.userData.grow);o.scale.setScalar(Math.max(.01,back(g))*(o.userData.base||1));if(g>=1)delete o.userData.grow}}
    growing.forEach(o=>{if(o.userData.grow!=null){o.userData.grow=Math.min(1,o.userData.grow+dt*3);o.scale.setScalar(Math.max(.01,o.userData.grow)*o.userData.base)}});
    for(let i=puffs.length-1;i>=0;i--){const m=puffs[i];m.userData.t+=dt;m.position.addScaledVector(m.userData.v,dt);m.userData.v.multiplyScalar(.93);m.scale.setScalar(1+m.userData.t*2);m.material.opacity=Math.max(0,1-m.userData.t*1.6);if(m.userData.t>.7){world.remove(m);puffs.splice(i,1)}}
    RD.render(scene,cam);placeMarks();
  }
  frame();
  town={inside:()=>inside,enter:enterBuilding,exit:exitRoom,pick:s=>openPick(s),buy:s=>buy(s),resize:townResize,open:id=>openPlot(PLOTS.find(p=>p.id===id)),refresh(){buildMarks();resize()},dragons,life:()=>({walkers:walkers.map(w=>[w.name,+w.o.position.x.toFixed(1),+w.o.position.z.toFixed(1)]),gulls:gulls.length,boat:[+sailer.position.x.toFixed(1),+sailer.position.z.toFixed(1)],head:(()=>{const d=new THREE.Vector3(1,0,0).applyQuaternion(sailer.quaternion);return [+d.x.toFixed(2),+d.z.toFixed(2)]})(),puffs:puffsS.length,fan:!!fan()}),reopen(){if(openP&&sheet.classList.contains('on'))openPlot(openP)}};
  window.__town={RD,scene,cam,rig,goal,boats};
  $('lbar').style.width='100%';setTimeout(()=>$('loading').remove(),150);
}

/* boot */
S=load();
hud();drawOrders();
window.__S=()=>S;window.__hc={town:()=>town,tapCell,openBook,sendToRoost,placeGifts,showView,after,drawBoard};
startTown().catch(e=>{$('lmsg').textContent='Could not load: '+e.message;console.error(e)});
if(location.hash==='#board')showView('board');
}

/* ---------- home-screen app: offline copy + updates ---------- */
{
const onPages=location.protocol==='https:'&&!/claude\.(ai|site)|claudeusercontent/.test(location.hostname)||location.hostname==='localhost';
if(onPages&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const mine=(document.querySelector('script[src*="app.js?v="]')?.getAttribute('src')||'').split('v=')[1];
let busy=0;
async function check(){
  if(!onPages||!mine||busy)return;busy=1;
  try{
    const t=await (await fetch('index.html?check='+Date.now(),{cache:'no-store'})).text();
    const m=t.match(/app\.js\?v=([\w]+)/);
    if(m&&m[1]!==mine){
      const el=document.getElementById('upd');el.classList.add('on');
      // saves happen on every action, so reloading is safe once nothing is being dragged
      const go=()=>{if(document.querySelector('.ghost'))return setTimeout(go,500);location.reload()};
      setTimeout(go,900);
    }
  }catch(e){}
  busy=0;
}
check();setInterval(check,5*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
}
