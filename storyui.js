// Villager stories on screen: the talks in town, the story card on the board, and the journal pages (chapters and friends).
import * as ST from './story.js?v=0de6f16aad';
import { PEOPLE } from './people.js?v=0de6f16aad';
export function storyUI(T) { // T: { R, I, $, S(), fmt, modal, closeModal, toast, hud, save, snd, burst, showView, openBook, dot, town(), idle() }
  const { R, I, $ } = T, svg = (n, c = 'bi') => `<svg viewBox="0 0 40 40" class="${c}"><use href="#i-${n}"/></svg>`, job = Object.fromEntries(PEOPLE.map(p => [p.id, p.job]));
  const css = document.createElement('style'); css.textContent = `
#talk{position:absolute;inset:0;z-index:72;display:none;align-items:flex-end;justify-content:center;padding:0 12px calc(var(--sab) + 16px);background:linear-gradient(transparent 45%,#1a2a4a55)}#talk.on{display:flex}
.tkW{position:relative;width:100%;max-width:520px;padding-top:150px}.tkP{position:absolute;left:-14px;top:-34px;width:212px;height:212px;object-fit:contain;filter:drop-shadow(0 4px 5px #0004);animation:tkIn .28s ease-out}.tkW.me .tkP{left:auto;right:-14px}
.tkB{position:relative;background:var(--cream);border:4px solid #fff;border-radius:24px;box-shadow:0 8px 24px #0004;padding:22px 18px 14px;min-height:124px}.tkN{position:absolute;left:16px;top:-19px;padding:5px 16px 6px;border-radius:14px;border:3px solid #fff;background:linear-gradient(#ffbf4a,#f2952a);font-size:18px;line-height:1.1}.tkW.me .tkN{left:auto;right:16px;background:linear-gradient(#7cc4ff,#2f86e6)}
.tkB p{margin:0;font:800 17px/1.35 Nunito;color:var(--ink);animation:tkIn .25s ease-out}.tkF{display:flex;align-items:center;justify-content:space-between;margin-top:10px}.tkD{display:flex;gap:5px}.tkD i{width:8px;height:8px;border-radius:50%;background:#e6cfa4}.tkD i.on{background:#ffaa1d}.tkF b{font:800 13px Nunito;color:#9a6a3a}
#tkSkip{position:absolute;right:calc(var(--sar) + 14px);top:calc(var(--sat) + 66px);background:#fffaf0;border:3px solid #fff;border-radius:14px;box-shadow:0 3px 0 #0002;padding:8px 16px;min-height:42px;font:800 15px Nunito;color:#8a5a2c}
@keyframes tkIn{from{opacity:0;transform:translateY(10px)}}
.talking #marks,.talking #tchip,.talking .roundb,.talking #restoreAll,.talking #goBoard,.talking #ver,.talking #toast{visibility:hidden!important}
@media (orientation:landscape) and (max-height:520px){.tkW{padding:0 0 0 140px;max-width:640px}.tkW.me{padding:0 140px 0 0}.tkP{width:172px;height:172px;top:auto;bottom:-6px}.tkB{min-height:104px;padding:20px 16px 10px}.tkB p{font-size:16px}#talk{padding-bottom:calc(var(--sab) + 10px)}}
.ord.tale{background:linear-gradient(#fff3fb,#fbe0f0);border-color:#ffd0e6;min-width:172px}.ord.tale .pt{background:linear-gradient(#ffd9ec,#f59cc6)}.ord.tale.ready{border-color:#9be06f}.ord.tale .nm{color:#b0407a}.ord.tale .nm b{background:#e0568f;color:#fff;border-radius:7px;padding:1px 6px;font-size:11px;margin-left:4px}
.jt{display:flex;gap:6px;margin:0 0 10px;padding-right:22px}.jt button{flex:1;position:relative;background:#f3e0bd;border:3px solid #fff;border-radius:14px;padding:7px 4px;min-height:42px;font:800 14px Nunito;color:#8a5a2c}.jt button.on{background:linear-gradient(#ffd75a,#ffaa1d);color:#5a3412}.jt button.dt1::after{content:"";position:absolute;right:-5px;top:-6px;width:14px;height:14px;border-radius:50%;background:#e8402f;border:2px solid #fff}
.jr{max-height:58vh;overflow-y:auto;scrollbar-width:none;display:grid;gap:8px;text-align:left;padding:0 2px 4px;align-items:start}.jr::-webkit-scrollbar{display:none}.jc{background:#fff;border:2px solid #ecd6ae;border-radius:16px;padding:9px 11px;font:700 14px/1.3 Nunito;color:var(--ink)}.jc.now{border-color:#ffaa1d;background:#fffaea}.jc.off{opacity:.6}.jc h4{margin:0 0 3px;font:400 17px/1.15 "Lilita One";color:#5a3412}.jc small{display:block;font:800 12px Nunito;color:#9a6a3a}.jc .st1{display:flex;gap:7px;align-items:center;margin-top:5px}.jc .st1 i{flex:none;width:19px;height:19px;border-radius:50%;border:2px solid #dcc08a;background:#fff;font:900 12px/15px Nunito;text-align:center;color:#fff}.jc .st1.ok i{background:#4caf3f;border-color:#4caf3f}.jc .clu{display:flex;gap:10px;align-items:center;margin-top:7px;background:#eef4ff;border-radius:12px;padding:7px 9px}.jc .clu svg{width:42px;height:42px;flex:none}.jc .clu b{display:block}.jc .rp{margin-top:7px;background:#f3e0bd;border:0;border-radius:10px;padding:8px 12px;min-height:38px;font:800 13px Nunito;color:#8a5a2c}
.jf{display:flex;gap:9px;align-items:center;background:#fff;border:2px solid #ecd6ae;border-radius:16px;padding:6px 10px 6px 6px;min-height:70px;font:700 12.5px/1.25 Nunito;color:#8a5a2c}.jf>img{width:58px;height:58px;object-fit:contain;flex:none;background:linear-gradient(#cfeaff,#9fd2f5);border-radius:14px}.jf.no>img{filter:brightness(0) opacity(.28);background:none}.jf div{flex:1;min-width:0}.jf b{display:block;font:400 16px/1.15 "Lilita One";color:#5a3412}.jf .hs{display:flex;gap:1px;margin:3px 0 1px}.jf .hs svg{width:18px;height:18px}.jf .hs svg.e{filter:grayscale(1) brightness(1.5);opacity:.5}.jf button{flex:none;background:linear-gradient(#ffd75a,#ffaa1d);border:2px solid #fff;box-shadow:0 3px 0 #c47a0c;border-radius:12px;padding:7px 10px;min-height:40px;font:400 14px "Lilita One";color:#5a3412}
.clueC{font:700 15px/1.4 Nunito}.clueC>svg{width:104px;height:104px;display:block;margin:2px auto 6px}.wantR{display:flex;gap:10px;justify-content:center;margin:4px 0 12px}.wantR span{width:74px;height:74px;border-radius:18px;background:#f3e0bd;display:grid;place-items:center}.wantR img{width:60px;height:60px;object-fit:contain}
@media (orientation:landscape) and (max-height:520px){.tkR{display:flex;gap:10px}.tkR .btn{margin:0;flex:1}#modal .card:has(.tkR){max-width:460px}#modal .card:has(.jt){max-width:720px;padding:10px 14px}.jr{max-height:calc(100dvh - 104px);grid-template-columns:1fr 1fr}.jt{margin-bottom:7px}.jt button{min-height:36px;padding:4px}}`; document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'talk'; box.innerHTML = '<button id="tkSkip">Skip</button><div class="tkW"><img class="tkP" alt=""><div class="tkB"><b class="tkN tt"></b><p></p><div class="tkF"><span class="tkD"></span><b>Tap to go on</b></div></div></div>'; $('modal').before(box);
  const W = box.querySelector('.tkW'); let on = null;           // { lines, i, end(), t0 }

  // ---------- a talk ----------
  function say() { const { lines, i } = on, [who, tx] = lines[i], me = who === 'me'; W.classList.toggle('me', me); const im = box.querySelector('.tkP'); if (on.who !== who) { im.src = me ? I.v_Rogue : I['v_' + who]; im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; on.who = who } box.querySelector('.tkN').textContent = me ? 'You' : R.NAMES[who]; const p = box.querySelector('p'), q = p.cloneNode(); q.textContent = tx; p.replaceWith(q); box.querySelector('.tkD').innerHTML = lines.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join(''); on.t0 = performance.now(); T.snd.play('merge', { step: me ? 7 : 2 + i % 3, v: 0.28 }) }
  function talk(lines, who, h, end) { on = { lines, i: 0, end, t0: 0 }; document.body.classList.add('talking'); box.classList.add('on'); T.town()?.stage(who, h); say() }
  function finish() { const f = on.end; on = null; box.classList.remove('on'); document.body.classList.remove('talking'); T.town()?.unstage(); f && f() }
  box.addEventListener('click', e => { if (!on) return; if (e.target.id === 'tkSkip') { finish(); return } if (performance.now() - on.t0 < 260) return; on.i++; if (on.i >= on.lines.length) finish(); else say() });

  // ---------- the scene that is waiting ----------
  function play(sc) {
    const c = ST.CHAPTERS[sc.h], intro = sc.part === 'intro';
    talk(c[sc.part], c.who, sc.h, () => { const S = T.S(); ST.seen(S, sc); T.save(); T.dot();
      if (intro) { const o = ST.storyOrder(S), p = R.PLOTS.find(x => x.id === sc.h);
        T.modal(`<div class="fw"><h2 class="tt">${c.t}</h2><p class="sm">Chapter ${ST.STORY_HOUSES.indexOf(sc.h) + 1}</p>${o ? `<p>${R.NAMES[c.who]} asks for:</p><div class="wantR">${o.wants.map(w => `<span><img src="${I[R.CH[w.k].items[w.t]]}" alt="${R.CH[w.k].names[w.t]}"></span>`).join('')}</div><div class="tkR"><button class="btn tt" id="tkBoard">To the board</button><button class="btn blue tt" id="tkLater">Later</button></div>` : `<p>Restore <b>${p.n}</b> first. Then ${R.NAMES[c.who]} will ask for your help.</p><button class="btn tt" id="tkLater">Show me</button>`}</div>`);
        const b = $('tkBoard'); if (b) b.onclick = () => T.showView('board'); $('tkLater').onclick = () => { T.closeModal(); if (!o) T.town().goHouse(sc.h) } }
      else { const [ic, t, tx] = c.clue, k = ST.STORY_HOUSES.filter(h => ST.chapterDone(S, h)).length; T.snd.play('level'); for (let i = 0; i < 4; i++) setTimeout(() => T.burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.2 + Math.random() * 0.3), 70), i * 140);
        const more = k < ST.STORY_HOUSES.length;
        T.modal(`<div class="clueC"><h2 class="tt">A new clue!</h2>${svg(ic, '')}<p><b>${t}</b><br>${tx}</p><p class="sm">Clue ${k} of 12. You can find it in your journal.${more ? '' : '<br>The next chapters are still being written.'}</p><button class="btn tt" id="tkOk">Good to know</button></div>`);
        $('tkOk').onclick = () => { T.closeModal(); if (!ST.scene(T.S())) { const h = R.openHouse(T.S()); if (h) T.town().goHouse(h) } } } });
  }
  let calm = 0; setInterval(() => { if (on || window.__noStory || window.__testPause || !T.idle()) { calm = 0; return } if (++calm < 2) return; calm = 0; const sc = ST.scene(T.S()); if (sc) play(sc) }, 650);
  function tale(w) { const h = R.HOUSE_ORDER.find(x => R.RESIDENT[x] === w); T.closeModal(); talk(ST.TALES[w], w, h, () => { const S = T.S(); if (!ST.story(S).tale[w]) { ST.story(S).tale[w] = 1; T.save(); T.dot(); T.toast(`${svg('heart', 'tbig')}<div class="t tt">Friends for life</div><div class="s tt">${R.NAMES[w]} will never forget you</div>`, 2400) } }) }

  // ---------- meeting someone in the street ----------
  const today = () => new Date().toDateString();
  function greet(w) { const S = T.S(); if (ST.taleReady(S, w)) { tale(w); return } const r = ST.hello(S, w, today()); if (r) { T.save(); T.dot() }
    T.toast(`<div class="t tt">${R.NAMES[w]}</div><div class="s tt">${ST.line(S, w)}</div>${r ? `<div class="s tt">${r.up ? `${svg('heart')} ${r.up} heart${r.up > 1 ? 's' : ''}! Look in your journal` : `${svg('heart')} +1 friendship`}</div>` : ''}`, r?.up ? 2800 : 2200) }

  // ---------- the board ----------
  const order = () => ST.storyOrder(T.S());
  // after an order was served: friendship, thanks, and what comes next
  function served(o) { const S = T.S(); let up = 0;
    if (o.story) { const a = ST.hearts(S, o.who); ST.storyServed(S, o); up = ST.hearts(S, o.who) > a; const last = !ST.storyOrder(S), end = ST.scene(S)?.part === 'end', p = R.PLOTS.find(x => x.id === o.h);
      setTimeout(() => T.toast(`<img src="${I[o.v]}" alt=""><div class="t tt">${o.n}</div><div class="s tt">${o.ty}</div>${last ? `<div class="s tt">${end ? 'Come and see me in town!' : `Finish ${p.n} to hear the rest`}</div>` : ''}`, last ? 3600 : 2600), 900) }
    else up = ST.befriend(S, ST.whoOf(o), 1);
    if (up && !o.story) setTimeout(() => T.toast(`${svg('heart', 'tbig')}<div class="t tt">${o.n} likes you!</div><div class="s tt">Collect your gift in the journal</div>`, 2000), 1500) }

  // ---------- the journal ----------
  const friendDot = () => ST.anyHeart(T.S()) || ST.anyTale(T.S());
  function chapters() {
    const S = T.S(), cur = ST.chapter(S);
    return R.HOUSE_ORDER.map((h, n) => { const c = ST.CHAPTERS[h], done = c && ST.chapterDone(S, h), s = ST.story(S).ch[h], p = R.PLOTS.find(x => x.id === h);
      if (!c) return n === ST.STORY_HOUSES.length ? '<div class="jc off"><small>Chapters 5 to 12</small><h4>Still being written</h4></div>' : '';
      if (done) return `<div class="jc"><small>Chapter ${n + 1} · ${R.NAMES[c.who]}</small><h4>${c.t}</h4><div class="clu">${svg(c.clue[0], '')}<span><b>${c.clue[1]}</b>${c.clue[2]}</span></div><button class="rp" data-re="${h}">Read again</button></div>`;
      if (h !== cur) return `<div class="jc off"><small>Chapter ${n + 1}</small><h4>${svg('lock')} ${R.NAMES[c.who]}'s story</h4>Finish the chapter before it first.</div>`;
      const row = (ok, t) => `<div class="st1${ok ? ' ok' : ''}"><i>${ok ? '✓' : ''}</i><span>${t}</span></div>`, st = R.houseSteps(S, h), o = ST.storyOrder(S);
      return `<div class="jc now"><small>Chapter ${n + 1} · now</small><h4>${c.t}</h4>${row(s?.i, `Talk to ${R.NAMES[c.who]} in town`)}${row((s?.o || 0) >= c.orders.length, `Help with the story orders: ${s?.o || 0} of ${c.orders.length}${o ? `<br><small>${o.say} (${ST.wantName(o)})</small>` : ''}`)}${row(R.houseDone(S, h), `Finish ${p.n}: ${Math.floor(st.k * 100)}%`)}</div>` }).join('') }
  function friends() {
    const S = T.S(), M = R.met(S);
    return Object.keys(R.NAMES).sort((a, b) => M.includes(b) - M.includes(a)).map(w => { const m = M.includes(w), n = ST.hearts(S, w), got = ST.story(S).got[w] || 0, g = ST.HEART_GIFT[Math.min(got, 4)], gift = g.keep ? ST.KEEPSAKE[w] : g.coins ? svg('coin') + T.fmt(g.coins) : svg('gem') + g.gems;
      return `<div class="jf${m ? '' : ' no'}"><img src="${I['v_' + w]}" alt=""><div><b>${m ? R.NAMES[w] : '???'}</b>${m ? job[w] : 'You have not met yet'}${m ? `<span class="hs">${[0, 1, 2, 3, 4].map(i => svg('heart', i < n ? '' : 'e')).join('')}</span>${n < 5 ? `${ST.points(S, w)} of ${ST.HEARTS[n]} to the next heart` : 'Best friends'}` : ''}</div>${m && n > got ? `<button data-h="${w}">${g.keep ? 'Open gift' : gift}</button>` : m && ST.taleReady(S, w) ? `<button data-ta="${w}">Visit</button>` : ''}</div>` }).join('') }
  function page(tab) { const S = T.S(); if (tab === 'story') return `<div class="jr">${chapters()}</div>`; return `<div class="jr">${friends()}</div>` }
  const tabs = (t, col) => `<div class="jt">${[['story', 'Story', 0], ['friends', 'Friends', friendDot()], ['col', 'Collection', col]].map(([k, n, d]) => `<button data-t="${k}" class="${k === t ? 'on' : ''}${d ? ' dt1' : ''}">${n}</button>`).join('')}</div>`;
  function bind() { const b = $('mBody'); b.querySelectorAll('[data-re]').forEach(e => e.onclick = () => { const h = e.dataset.re, c = ST.CHAPTERS[h]; T.closeModal(); T.goTown(); talk([...c.intro, ...c.end], c.who, h, () => T.openBook('story')) });
    b.querySelectorAll('[data-ta]').forEach(e => e.onclick = () => { T.goTown(); tale(e.dataset.ta) });
    b.querySelectorAll('[data-h]').forEach(e => e.onclick = () => { const w = e.dataset.h, S = T.S(), y = b.querySelector('.jr').scrollTop, r = ST.claimHeart(S, w); if (!r) return; T.save(); T.hud(); T.snd.play('coin'); T.dot(); if (r.keep) { T.town()?.keeps(); T.toast(`<img src="${I['v_' + w]}" alt=""><div class="t tt">A gift from ${R.NAMES[w]}</div><div class="s tt">${ST.KEEPSAKE[w].replace(/^./, c => c.toUpperCase())}, beside their gate</div>`, 2800) } else T.burst(innerWidth / 2, innerHeight * 0.35, 80); T.openBook('friends'); b.querySelector('.jr').scrollTop = y }) }
  return { order, served, greet, tabs, page, bind, talking: () => !!on, dot: () => friendDot(), play: () => { const s = ST.scene(T.S()); if (s) play(s) }, endWaiting: () => ST.scene(T.S())?.part === 'end', keepsakes: () => ST.keepsakes(T.S()) };
}
