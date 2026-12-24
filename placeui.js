// Public places and the mayor: the card where you restore a place piece by piece, its markers, and the mayor's page.
const LOOKS = [['Cottage', 'linear-gradient(135deg,#c98a50 50%,#6f9f45 50%)'], ['Seaside', 'linear-gradient(135deg,#fdfdf8 50%,#4f9ccc 50%)'], ['Royal', 'linear-gradient(135deg,#2b4a7c 50%,#e6b23c 50%)']];
const svg = (n, c = 'bi') => `<svg viewBox="0 0 40 40" class="${c}"><use href="#i-${n}"/></svg>`;
export function placeUI(T) { // T: { R, S(), $, fmt, modal, closeModal, toast, hud, save, hit, snd, burst, showView, setPark, dust, goal, fitDist, lot, land(), refresh, peek(), screen(x, y, z) }
  const { R, $ } = T; let cur = null;                   // { id, k: chosen piece, style }
  const st = document.createElement('style'); st.textContent = `
.pcs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 10px}.pcs button{background:#fff;border:3px solid #fff;border-radius:13px;box-shadow:0 2px 0 #0002;padding:5px 9px;font:800 13px/1.15 Nunito;color:var(--ink);min-height:36px}.pcs button.ok{background:#e2f6d3}.pcs button.ok::before{content:"✓ ";color:#3f9a2c}.pcs button.on{border-color:#ffaa1d;background:#fff4d0}
#sheet.place .rib{background:linear-gradient(#7ccf5c,#3f9a3a);padding:7px 14px}#sheet.place .rib small{margin-top:0}#sheet.place .body{padding:10px 12px 12px}#sheet.place .sty{padding:6px 4px;flex-direction:row;justify-content:center;gap:7px}#sheet.place .sty i{width:26px;height:26px;flex:none}#sheet.place .btn{padding:10px}#sheet.place .styles{margin-bottom:8px}
@media (orientation:landscape) and (max-height:520px){#sheet.place .card{margin:0 0 0 auto;max-width:340px}#sheet.place .sty{flex-direction:column;gap:1px}#sheet.place .sty b{font-size:12px}#sheet.place .pcs button{padding:3px 8px;min-height:32px}}
.mk.park .b{background:linear-gradient(#e6f9d8,#b9e89c)}.mk.park.task .b{background:linear-gradient(#d3f7b5,#7fd35a)}
#mayorT{right:calc(var(--sar) + 14px);top:calc(var(--sat) + 84px);width:44px;height:44px;border-radius:14px}#mayorT svg{width:33px;height:33px}.inroom #mayorT{display:none!important}
.may h2{margin:0}.may .sc{font:800 14px Nunito;color:#8a5a2c;margin:2px 0 6px}.may .pb{display:block;height:12px;border-radius:7px;background:#e9d6b2;overflow:hidden;margin:0 0 4px}.may .pb i{display:block;height:100%;background:linear-gradient(90deg,#ffd75a,#ffaa1d);border-radius:7px}.may .nx{font:700 13px Nunito;margin:0 0 10px}.may ul{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:6px;text-align:left}.may li button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:2px solid #ecd6ae;border-radius:13px;padding:7px 11px;font:800 14px Nunito;color:var(--ink);min-height:42px}.may li button b{flex:1;text-align:left;white-space:nowrap}.may li button span{color:#8a5a2c;font-size:12.5px;line-height:1.15;text-align:right}.placing .mk.park{visibility:hidden}.may li.off button{opacity:.62}.may .how{font:700 12.5px/1.35 Nunito;color:#8a5a2c;margin:10px 0 0}
@media (orientation:landscape) and (max-height:520px){#modal .card:has(.may){max-width:640px}.may{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.may ul{margin:0}.may li button{min-height:36px;padding:4px 10px}}`; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.className = 'roundb'; btn.id = 'mayorT'; btn.setAttribute('aria-label', 'Mayor'); btn.innerHTML = svg('medal', ''); $('bookT').after(btn); btn.onclick = () => mayor();
  const ids = Object.keys(R.PLACES), prize = w => [w.coins && `${svg('coin')}${T.fmt(w.coins)}`, w.energy && `${svg('bolt')}${w.energy}`, w.gems && `${svg('gem')}${w.gems}`].filter(Boolean).join(' ');

  // ---- the card of a place ----
  function show(style) { const s = { ...(T.S().parks?.[cur.id] || {}) }; if (cur.k) s[cur.k] = style; T.setPark(cur.id, s) }
  function open(id, k) {
    if (T.peek()) return; const S = T.S(), c = R.PLACES[id]; if (!R.placeOpen(S, id)) return; if (cur && cur.id !== id) end();
    const keys = Object.keys(c.pieces), left = keys.filter(x => S.parks?.[id]?.[x] == null); k = k || left[0] || null; const first = !cur; cur = { id, k, style: k ? S.parks?.[id]?.[k] ?? 0 : 0 }; T.onClose(end);
    $('sheet').classList.add('on', 'place'); document.body.classList.add('placing'); if (k) show(cur.style); draw(); if (first) look();
  }
  function look() { const l = T.lot(cur.id), land = T.land(), g = T.goal; g.dist = T.fitDist() * (land ? 0.42 : 0.44); g.tx = l.x + (land ? 1.9 : 0); g.tz = l.z + (land ? 0.2 : 2.1) }
  function draw() {
    const S = T.S(), { id, k, style } = cur, c = R.PLACES[id], keys = Object.keys(c.pieces), have = R.placeHave(S, id), own = k && S.parks?.[id]?.[k], cost = k && R.pieceCost(id, k), can = S.coins >= cost;
    $('shT').textContent = c.n; $('shL').textContent = have === keys.length ? 'Finished!' : `${have} of ${keys.length} restored`;
    $('shB').innerHTML = `${have ? '' : `<p>${c.d}</p>`}<div class="pcs">${keys.map(x => `<button data-k="${x}" class="${S.parks?.[id]?.[x] != null ? 'ok' : ''}${x === k ? ' on' : ''}">${c.pieces[x]}</button>`).join('')}</div>${!k ? '<p>All done! Tap a piece to change its style.</p>' : `
      <div class="styles">${LOOKS.map(([n, bg], i) => `<button class="sty${i === style ? ' on' : ''}" data-s="${i}"><i style="background:${bg}"></i><b>${n}</b></button>`).join('')}</div>
      ${own != null ? `<button class="btn tt" id="plGo">${own === style ? 'Keep this style' : 'Switch (free)'}</button>` : `<button class="btn tt${can ? '' : ' off'}" id="plGo">${can ? 'Restore' : 'Needs'} ${svg('coin')}${T.fmt(cost)}${can ? ` <small>+${R.pieceEnergy(id, k)}</small>${svg('bolt')}` : ''}</button>${can ? '' : '<button class="btn blue tt" id="plEarn">Earn coins on the board</button>'}`}`}`;
    $('shB').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { T.snd.play('tap'); open(id, b.dataset.k) });
    $('shB').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { T.snd.play('tap'); cur.style = +b.dataset.s; show(cur.style); draw() });
    const go = $('plGo'); if (go) go.onclick = buy; const e = $('plEarn'); if (e) e.onclick = () => { T.closeSheet(); T.showView('board') };
  }
  function buy() {
    const S = T.S(), { id, k, style } = cur, c = R.PLACES[id], own = S.parks?.[id]?.[k] != null, r = R.buyPiece(S, id, k, style); if (!r) return; T.save(); T.hud();
    if (own) { const n = Object.keys(c.pieces).find(x => S.parks[id][x] == null); if (n) open(id, n); else { cur.k = null; draw() } return }
    T.hit('deco'); const l = T.lot(id), a = T.spot(id, k), p = T.screen(l.x + a[0] * 0.2, a[1] * 0.2, l.z + a[2] * 0.2); T.dust(l.x + a[0] * 0.2, l.z + a[2] * 0.2); T.snd.play('build'); T.snd.play('merge', { step: 6, at: 0.12 }); T.burst(p.x, p.y, 70);
    T.setPark(id, S.parks[id]); T.refresh();
    if (r.done) { T.closeSheet(); setTimeout(() => { T.snd.play('level'); for (let i = 0; i < 6; i++) setTimeout(() => T.burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.2 + Math.random() * 0.4), 60 + Math.random() * 50), i * 150); T.toast(`${svg('tree', 'tbig')}<div class="t tt">${c.n} is finished!</div><div class="s tt">+${r.energy} energy, +${r.gems} gems</div>`, 2600) }, 500); return }
    open(id);
  }
  function end() { if (!cur) return; const id = cur.id; cur = null; $('sheet').classList.remove('place'); document.body.classList.remove('placing'); T.setPark(id) }

  // ---- markers over open places that still need work ----
  let last = null;
  function marks(add) {
    const S = T.S(), r = R.rankOf(S); if (!T.peek()) for (const id of ids) if (R.placeOpen(S, id) && !R.placeDone(S, id)) { const n = R.placeHave(S, id), can = S.coins >= R.nextPiece(S, id), e = document.createElement('div'); e.className = 'mk park' + (can ? ' task' : ''); e.innerHTML = `<div class="b">${svg('tree', '')}</div>${n ? '' : `<div class="n">${R.PLACES[id].n}</div>`}`; e.onclick = () => open(id); const l = T.lot(id); add('p_' + id, e, [l.x, 1.5, l.z - 0.6]) }
    btn.classList.toggle('dot', R.rankReady(S));
    if (last != null && r > last) { const n = R.RANKS[r][1]; setTimeout(() => T.toast(`${svg('medal', 'tbig')}<div class="t tt">${n}</div><div class="s tt">Your new title! Tap the medal for your reward</div>`, 2600), 3400) } last = r;
  }

  // ---- the mayor's page ----
  function mayor() {
    const S = T.S(), n = R.townScore(S), i = R.rankOf(S), nx = R.RANKS[i + 1], a = R.RANKS[i][0], ready = R.rankReady(S), w = ready && R.RANKS[(S.mayor || 0) + 1];
    T.modal(`<div class="may"><div>${svg('medal', 'tbig')}<h2 class="tt">${R.RANKS[i][1]}</h2><p class="sc">Town score ${n}</p>${nx ? `<i class="pb"><i style="width:${Math.max(4, Math.round((n - a) / (nx[0] - a) * 100))}%"></i></i><p class="nx">Next title: <b>${nx[1]}</b> at ${nx[0]}</p>` : '<p class="nx">You reached the highest title. Hearthcove will never forget you!</p>'}
      ${ready ? `<button class="btn tt" id="maGo">Collect ${prize(w[2])}</button><p class="sm" style="margin:7px 0 0">Reward for ${w[1]}</p>` : nx ? `<p class="nx">Reward: ${prize(nx[2])}</p>` : ''}<p class="how">Points: house level ${R.POINTS.level}, room decoration ${R.POINTS.spot}, piece of a public place ${R.POINTS.piece}. Extra for every finished house and place.</p></div>
      <ul>${ids.map(id => { const c = R.PLACES[id], o = R.placeOpen(S, id), t = Object.keys(c.pieces).length, h = R.placeHave(S, id); return `<li class="${o ? '' : 'off'}"><button data-p="${id}">${o ? '' : svg('lock')}<b>${c.n}</b><span>${!o ? `Finish ${T.house(c.after)}` : h === t ? 'Finished' : `${h} of ${t}`}</span></button></li>` }).join('')}</ul></div>`);
    const g = $('maGo'); if (g) g.onclick = () => { const r = R.claimRank(S); if (!r) return; T.save(); T.hud(); T.snd.play('coin'); T.snd.play('level', { v: 0.7 }); T.burst(innerWidth / 2, innerHeight * 0.4, 90); btn.classList.toggle('dot', R.rankReady(S)); mayor() };
    $('mBody').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const id = b.dataset.p; T.closeModal(); if (R.placeOpen(S, id)) open(id); else T.goHouse(R.PLACES[id].after) });
  }
  // once, for a town that already has finished houses
  const waiting = () => { const S = T.S(); return !S.ph && ids.some(id => R.placeOpen(S, id)) };
  function hello() { const S = T.S(); S.ph = 1; T.save(); const o = ids.filter(id => R.placeOpen(S, id));
    T.modal(`<div class="fw">${svg('medal', 'tbig')}<h2 class="tt">The town needs a mayor</h2><p>Every finished house now opens a <b>public place</b> next door. Restore it piece by piece, in the style you like.</p><p>Open for you now: <b>${o.map(id => R.PLACES[id].n).join(', ')}</b></p><button class="btn tt" id="plHi">Show me</button></div>`); $('plHi').onclick = () => { T.closeModal(); open(o[0]) } }
  return { open, end, marks, mayor, hello, waiting, busy: () => !!cur };
}
