// The Winter festival screen: a frozen board of its own. Rules are in fest.js.
import * as F from './fest.js?v=1949495135';
const CSS = `
#fest{position:absolute;inset:0;z-index:28;display:none;overflow:hidden;background:linear-gradient(#1c2c6e 0,#3c5cb0 30%,#7fa6e0 52%,#e9f2ff 52.3%,#cfe0f8 100%);flex-direction:column;align-items:center;padding:calc(var(--sat) + 66px) calc(var(--sar) + 8px) calc(var(--sab) + 10px) calc(var(--sal) + 8px);gap:8px}
#fest.on{display:flex}#fInfo{margin-top:auto;margin-bottom:auto}
#fest .hill{position:absolute;left:-20%;right:-20%;top:44%;height:26%;border-radius:50%;background:#f4f9ff;z-index:0}#fest .hill+.hill{left:30%;right:-45%;top:47%;background:#e2edfc}
#fest .fl{position:absolute;border-radius:50%;background:#fff;opacity:.85;animation:fall linear infinite}@keyframes fall{from{transform:translate(0,-8vh)}to{transform:translate(5vw,108vh)}}
#fest>:not(.hill):not(.fl){position:relative;z-index:1}
#fHead{width:100%;max-width:480px;display:flex;align-items:center;gap:10px}
#fHead h2{margin:0;font-size:23px;line-height:1.05;flex:1}#fHead h2 small{display:block;font:800 13px Nunito;color:#dbe8ff;text-shadow:none;letter-spacing:0;margin-top:2px}
.flk{display:flex;align-items:center;gap:4px;height:38px;border-radius:19px;background:#fff;border:2px solid #b8d2f6;box-shadow:0 2px 0 #0002;padding:0 14px 0 5px;font:400 19px "Lilita One";color:#2c4a94}.flk svg{width:28px;height:28px}
#fTrack{width:100%;max-width:480px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px 5px}
.fs{position:relative;height:clamp(40px,6.6vh,58px);border-radius:12px;background:#ffffff38;display:grid;place-items:center;border:2px solid #ffffff40}.fs img{position:absolute;inset:3px;width:calc(100% - 6px);height:calc(100% - 6px);object-fit:contain}.fs.no img{filter:brightness(0) opacity(.28)}.fs.ok{background:#fff;border-color:#ffd35a}
.fs i{position:absolute;right:-3px;bottom:-5px;width:24px;height:24px}.fs i svg{width:24px;height:24px}.fs.ok i{display:none}
#fGrid{border-radius:20px;background:linear-gradient(#8fb4e8,#6c93d2);padding:6px;box-shadow:inset 0 2px 0 #cfe2ff,inset 0 -3px 0 #4a6fb4,0 0 0 4px #fff9,0 7px 0 #5478ba,0 12px 26px #0004;touch-action:none;flex:none}
#fGrid .c{position:absolute;border-radius:11px;box-shadow:inset 0 2px 0 #fff9,inset 0 -2px 0 #5a80c022;background:linear-gradient(#f2f8ff,#dbe9fc)}#fGrid .c.b{background:linear-gradient(#e6f0fe,#cddff8)}
#fGrid .c.hl{box-shadow:inset 0 0 0 3px #ffb21c}#fGrid .c.sel{box-shadow:inset 0 0 0 3px #ffb21c,0 0 10px #ffd75a}
#fGrid .c img{position:absolute;inset:6%;width:88%;height:88%;object-fit:contain;filter:drop-shadow(0 3px 2px #2a4a8a44)}
#fest img,#fest svg{pointer-events:none;-webkit-user-drag:none}
#fGrid .c.box{background:linear-gradient(#fff3c8,#ffd97a)}#fGrid .c.box img{animation:hop 1.8s infinite}
#fGrid .c.i1,#fGrid .c.i2,#fGrid .c.i3{background:linear-gradient(135deg,#d6ecff 0 30%,#a9d0f6 31% 55%,#c4e1fc 56% 74%,#96c2f0 75%);box-shadow:inset 0 0 0 2px #fff9,inset 0 -3px 0 #5f94d0}
#fGrid .c.i1 img{opacity:.62;filter:saturate(.5) brightness(1.15)}#fGrid .c.i2 img,#fGrid .c.i3 img{opacity:0}
#fGrid .c.i2{background:linear-gradient(130deg,#9ccaf2 0 28%,#6fa9e2 29% 52%,#8fc0ee 53% 72%,#5c97d6 73%)}#fGrid .c.i3{background:linear-gradient(125deg,#6d9fdc 0 30%,#4676bd 31% 54%,#5f92d2 55% 74%,#3a68b0 75%)}
#fGrid .c .nd{position:absolute;right:2px;bottom:2px;inset:auto 3px 3px auto;width:44%;height:44%;opacity:.95;background:#ffffffd0;border-radius:8px;padding:1px;object-fit:contain;filter:none}
#fGrid .c.crack{animation:crack .45s}@keyframes crack{30%{transform:scale(1.14) rotate(3deg);filter:brightness(1.5)}60%{transform:scale(.94) rotate(-2deg)}}
#fGrid .c.pop img{animation:fpop .35s}@keyframes fpop{0%{transform:scale(.3)}60%{transform:scale(1.2)}}
#fInfo{width:100%;max-width:480px;min-height:86px;background:var(--cream);border:3px solid #fff;border-radius:20px;box-shadow:0 5px 0 #7f9fd055;padding:8px 10px;display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.25}
#fInfo .tx{flex:1}#fInfo .tx b{display:block;font:400 18px "Lilita One"}#fInfo .rb{border:2px solid #fff;border-radius:12px;background:linear-gradient(#ffd75a,#ffaa1d);box-shadow:0 3px 0 #c47a0c;padding:7px 10px;font-size:14px;white-space:nowrap}
#fInfo .fb{flex:none;width:52px;height:52px;border-radius:16px;background:linear-gradient(#7cc4ff,#2f86e6);border:3px solid #fff;box-shadow:0 4px 0 #1f5fa8;display:grid;place-items:center}#fInfo .fb svg{width:32px;height:32px}
#festT{left:calc(var(--sal) + 14px);top:calc(var(--sat) + 248px);width:44px;height:44px;border-radius:14px;display:none}#festT svg{width:32px;height:32px}#festT.live{display:grid}.inroom #festT{display:none!important}
#festT span{position:absolute;left:50%;transform:translateX(-50%);bottom:-9px;background:#2f6fd0;color:#fff;border:2px solid #fff;border-radius:9px;font:800 11px/13px Nunito;padding:0 5px}
.ord.festc{background:#e6f0ff}.ord.festc b{color:#2f5fb0}
.fw{display:grid;gap:8px;justify-items:center}.fw .fpic{width:112px;height:112px;object-fit:contain}
@media (orientation:landscape) and (max-height:520px){#festT{left:calc(var(--sal) + 118px);top:calc(var(--sat) + 144px)}
 #fest.on{display:grid;grid-template-columns:auto minmax(0,340px);grid-template-rows:auto auto 1fr;justify-content:center;align-content:center;column-gap:18px;padding-top:calc(var(--sat) + 56px)}#fGridBox{grid-column:1;grid-row:1/4}#fHead{grid-column:2;grid-row:1}#fTrack{grid-column:2;grid-row:2;max-width:300px;gap:5px;justify-self:center}.fs{height:42px}#fInfo{grid-column:2;grid-row:3;align-self:start}}
`;
export function festUI(o) {
  const { I, toast, burst, flyTo, hud, bump, save, fly, coinImg, gemImg } = o, S = () => o.S(), sv = (id, c = '') => `<svg viewBox="0 0 40 40" class="${c}"><use href="#i-${id}"/></svg>`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'fest'; el.innerHTML = `<div class="hill"></div><div class="hill"></div>${[...Array(26)].map((_, i) => `<div class="fl" style="left:${(i * 37) % 100}%;top:0;width:${3 + i % 4}px;height:${3 + i % 4}px;animation-duration:${7 + i % 7}s;animation-delay:-${(i * 1.7) % 12}s"></div>`).join('')}
    <div id="fHead"><h2 class="tt">Winter festival<small id="fLeft"></small></h2><div class="flk">${sv('flake')}<span id="fN">0</span></div></div><div id="fTrack"></div><div id="fGridBox"><div id="fGrid"></div></div><div id="fInfo"></div>`;
  document.body.insertBefore(el, document.getElementById('hud'));
  const bt = document.createElement('button'); bt.className = 'roundb'; bt.id = 'festT'; bt.setAttribute('aria-label', 'Winter festival'); bt.innerHTML = sv('flake') + '<span></span>'; document.getElementById('dailyT').after(bt);
  const $ = i => document.getElementById(i), grid = $('fGrid'), cells = []; let cs = 50, sel = -1, on = false, wasBoard = false, seen = false;
  grid.style.position = 'relative'; for (let i = 0; i < F.FC * F.FR; i++) { const c = document.createElement('div'); grid.appendChild(c); cells.push(c) }
  const img = t => I[F.FEST.items[t]], nm = t => F.FEST.names[t];
  const rewT = r => [r.deco && F.DECO[r.deco].n, r.energy && `${r.energy} energy`, r.gems && `${r.gems} gems`, r.coins && `${r.coins} coins`].filter(Boolean).join(', ');
  const rewI = r => sv(r.deco ? 'gift' : r.energy ? 'bolt' : r.gems ? 'gem' : 'coin');
  function layout() {
    const land = innerWidth > innerHeight * 1.1, box = $('fGridBox'); let w = Math.min(innerWidth - 24, 480), h;
    if (land) { h = innerHeight - 70; w = innerWidth * 0.5 } else h = innerHeight - parseFloat(getComputedStyle(el).paddingTop) - $('fHead').offsetHeight - $('fTrack').offsetHeight - $('fInfo').offsetHeight - 60;
    cs = Math.floor(Math.max(30, Math.min((w - 12) / F.FC, (h - 12) / F.FR, 78))); grid.style.width = cs * F.FC + 12 + 'px'; grid.style.height = cs * F.FR + 12 + 'px'; grid.style.boxSizing = 'border-box';
    cells.forEach((c, i) => Object.assign(c.style, { left: 6 + i % F.FC * cs + 2 + 'px', top: 6 + (i / F.FC | 0) * cs + 2 + 'px', width: cs - 4 + 'px', height: cs - 4 + 'px' }));
  }
  function cell(i, an) {
    const f = S().fest, c = cells[i], ice = f.ice[i], t = f.b[i]; c.className = 'c' + ((i % F.FC + (i / F.FC | 0)) % 2 ? ' b' : '') + (i === F.BOX ? ' box' : ice ? ' i' + ice : '') + (i === sel ? ' sel' : '');
    c.innerHTML = i === F.BOX ? `<img src="${I.gift_box}" alt="Gift box">` : (t != null ? `<img src="${img(t)}" alt="${ice < 2 ? nm(t) : 'Frozen'}">` : ice === 1 && f.bon[i] ? rewIce(f.bon[i]) : '') + (ice > 1 ? `<img class="nd" src="${img(F.NEED[ice])}" alt="">` : '');
    if (an) { void c.offsetWidth; c.classList.add(an) }
  }
  const rewIce = r => `<img src="${r.energy ? I.bolt3 || I.bolt2 : r.gems ? I.Gems_Pile_Small : I.coins_2}" alt="A gift in the ice">`;
  function draw() { const f = S().fest; if (!f) return; cells.forEach((_, i) => cell(i)); $('fN').textContent = f.tree ? 'Done' : f.fl; track(); const ms = F.festEnd(f.y) - o.now(), d = Math.ceil(ms / 864e5); $('fLeft').textContent = d > 1 ? `${d} days left` : 'Last day!'; info() }
  function track() { const f = S().fest; $('fTrack').innerHTML = F.FEST.items.map((_, t) => `<div class="fs ${f.best >= t ? 'ok' : 'no'}" data-t="${t}"><img src="${img(t)}" alt="">${F.FREW[t] ? `<i>${rewI(F.FREW[t])}</i>` : ''}</div>`).join('') }
  function info(html) {
    const f = S().fest; let b = html;
    if (!b && sel >= 0 && f.b[sel] != null && !f.ice[sel]) { const t = f.b[sel]; b = `<b>${nm(t)}</b>${t < F.FMAX ? 'Merge two to see what comes next.' : 'The star of the festival!'}`; if (t < F.FMAX) { set(b, `<button class="rb" id="fRe">Swap for ${Math.max(1, Math.floor(2 ** t * 0.4))} ${sv('flake', 'bi')}</button>`); $('fRe').onclick = () => { const n = F.festBack(S(), sel), i = sel; sel = -1; cell(i); if (n) { save(); draw() } }; return } }
    if (!b) b = f.tree ? '<b>The grand tree is up!</b>Look at it in town. Snowflakes now turn straight into coins.' : f.fl > 0 ? '<b>Tap the gift box</b>Each gift costs 1 snowflake. Merging next to ice melts it.' : '<b>Out of snowflakes</b>Serve orders to earn more. You also get 20 every day.';
    set(b);
  }
  function set(b, extra = '') { $('fInfo').innerHTML = `<button class="fb" id="fBack" aria-label="Back">${sv('map')}</button><div class="tx">${b}</div>${extra}`; $('fBack').onclick = close }
  const ctr = i => { const r = cells[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
  function reward(r, p, title, src) { // pay-out animation, then a card for decorations
    if (r.energy) setTimeout(() => fly(I.bolt1, p, 'pE', () => { hud(); bump('pE') }), 150); if (r.gems) setTimeout(() => fly(gemImg, p, 'pG', () => { hud(); bump('pG') }), 260); if (r.coins) setTimeout(() => fly(coinImg, p, 'pC', () => { hud(); bump('pC') }), 200);
    if (r.deco) { o.deco(); setTimeout(() => { o.modal(`<div class="fw"><h2 class="tt">${title}</h2><img class="fpic" src="${src}" alt=""><p><b>${F.DECO[r.deco].n}</b> for your town!<br>${F.DECO[r.deco].d}. Yours to keep.${r.gems ? `<br>+${r.gems} gems` : ''}</p><button class="btn tt" id="fSee">See it in town</button></div>`); $('fSee').onclick = () => { o.closeModal(); on = false; o.scene && o.scene(); el.classList.remove('on'); o.see() } }, 700) }
    else toast(`<img src="${src}" alt=""><div class="t tt">${title}</div><div class="s tt">+${rewT(r)}</div>`, 1900);
  }
  function tap(i) {
    const f = S().fest;
    if (i === F.BOX) { if (f.tree) { info(); return } const q = F.festTap(S()); if (q.no) { cells[i].classList.remove('crack'); void cells[i].offsetWidth; cells[i].classList.add('crack'); toast(q.no === 'full' ? '<div class="t tt">The board is full</div><div class="s tt">Merge something, or swap one for snowflakes</div>' : '<div class="t tt">No snowflakes left</div><div class="s tt">Serve orders to earn more</div>'); return }
      const p = ctr(F.BOX); cell(q.i); const im = cells[q.i].querySelector('img'); im.style.visibility = 'hidden'; flyTo(img(q.t), p, cells[q.i], () => { im.style.visibility = ''; cells[q.i].classList.add('pop') }, cs * 0.8); $('fN').textContent = f.fl; save(); if (sel < 0) info(); o.sound && o.sound('tap'); return }
    if (f.ice[i]) { sel = -1; draw(); const n = f.ice[i]; info(`<b>${['', 'Thin ice', 'Thick ice', 'Deep ice'][n]}</b>${n === 1 ? 'Any merge next to it melts it. You can also drop a match right on it.' : `Make a ${nm(F.NEED[n])} or better next to it to crack it.`}`); return }
    sel = f.b[i] != null && sel !== i ? i : -1; draw();
  }
  function move(a, b) {
    const q = F.festMove(S(), a, b); sel = -1; if (!q) { draw(); return } if (q.kind === 'move') { save(); draw(); return }
    save(); draw(); cell(b, 'pop'); const p = ctr(b); burst(p.x, p.y, cs * 1.2); q.cracked.forEach(i => i !== b && cell(i, 'crack')); o.sound && o.sound('merge', { step: q.t }); if (q.cracked.length) o.sound && o.sound('merge', { rate: 0.55, v: 0.6, at: 0.09 }); if (q.first || q.melted) o.sound && o.sound('level', { at: 0.25 }); if (q.found.length) o.sound && o.sound('coin', { at: 0.2 });
    q.found.forEach(([i, r]) => { const c = ctr(i); burst(c.x, c.y, cs); reward(r, c, 'Found in the ice!', r.energy ? I.bolt3 || I.bolt2 : r.gems ? I.Gems_Pile_Small : I.coins_2) });
    if (q.left) toast(`<div class="t tt">+${q.left} coins</div><div class="s tt">for the snowflakes you had left</div>`, 1800);
    if (q.first) reward(q.first, p, q.tree ? 'Festival complete!' : nm(q.t) + '!', img(q.t));
    if (q.melted) setTimeout(() => reward(q.melted, p, 'All the ice is gone!', I.gingerbread_house_decorated), q.first ? 2600 : 300);
    hud();
  }
  // pointer: tap or drag
  let d = null; const at = (x, y) => { const r = grid.getBoundingClientRect(), i = Math.floor((x - r.left - 6) / cs), j = Math.floor((y - r.top - 6) / cs); return i < 0 || j < 0 || i >= F.FC || j >= F.FR ? -1 : j * F.FC + i };
  grid.addEventListener('pointerdown', e => { const i = at(e.clientX, e.clientY); if (i < 0) return; grid.setPointerCapture(e.pointerId); d = { i, x: e.clientX, y: e.clientY, g: null, h: -1 } });
  grid.addEventListener('pointermove', e => { if (!d) return; const f = S().fest;
    if (!d.g && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 && f.b[d.i] != null && !f.ice[d.i] && d.i !== F.BOX) { d.g = document.createElement('div'); d.g.className = 'ghost'; d.g.style.width = d.g.style.height = cs + 'px'; d.g.innerHTML = `<img src="${img(f.b[d.i])}" alt="">`; document.body.appendChild(d.g); cells[d.i].style.opacity = 0.35 }
    if (d.g) { d.g.style.left = e.clientX + 'px'; d.g.style.top = e.clientY + 'px'; const h = at(e.clientX, e.clientY); if (h !== d.h) { if (d.h >= 0) cells[d.h].classList.remove('hl'); d.h = h; if (h >= 0) cells[h].classList.add('hl') } } });
  const up = e => { if (!d) return; const q = d; d = null; if (q.g) { q.g.remove(); cells[q.i].style.opacity = ''; if (q.h >= 0) cells[q.h].classList.remove('hl'); const b = at(e.clientX, e.clientY); if (b >= 0 && b !== q.i) move(q.i, b); return } tap(q.i) };
  grid.addEventListener('pointerup', up); grid.addEventListener('pointercancel', up);
  $('fTrack').addEventListener('click', e => { const s = e.target.closest('.fs'); if (!s) return; const t = +s.dataset.t, f = S().fest, r = F.FREW[t]; info(`<b>${f.best >= t ? nm(t) : 'Step ' + (t + 1)}</b>${r ? (f.best >= t ? 'Reward collected: ' : 'First time you make it: ') + rewT(r) + '.' : 'Keep merging!'}`) });
  function open() { if (!S().fest) return; on = true; seen = true; o.scene && o.scene(); wasBoard = document.getElementById('board').classList.contains('on'); el.classList.add('on'); sel = -1; draw(); layout(); layout() }
  function close() { on = false; o.scene && o.scene(); el.classList.remove('on'); button(); o.back && o.back(wasBoard) }
  function button() { const f = S().fest; bt.classList.toggle('live', !!f); if (f) { bt.querySelector('span').textContent = f.tree ? '✓' : f.fl; bt.classList.toggle('dot', !f.tree && f.fl >= 10 && !seen) } }
  bt.onclick = open; addEventListener('resize', () => { if (on) { layout(); setTimeout(layout, 300) } });
  return { open, close, draw, button, isOpen: () => on, move, tap, layout };
}
