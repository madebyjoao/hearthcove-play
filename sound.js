// Music and sounds (CC0, picked by the player). Everything goes through Web Audio, one track decoded at a time.
// Settings live in S.set: music, sfx (0 = off) and loud (1 = play even when the phone is on silent).
const MUSIC = { day: { v: 0.42, rest: 5 }, eve: { v: 0.5, rest: 6 }, fest: { v: 0.42, len: 44.306 } };   // rest: seconds of quiet before it starts again; len: a seamless loop
const SFX = { tap: 0.35, merge: 0.6, coin: 0.7, serve: 0.4, level: 0.5, build: 0.55 };
const STEP = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];      // merges climb a happy scale with the item's step
export function makeSound(url) {
  let ctx = null, mg, sg, set = {}, want = 'day', cur = null, token = 0, awake = true; const buf = {}, last = {}, log = [];
  const load = async f => { const r = await fetch(url(f)); if (!r.ok) throw Error(f); const a = await r.arrayBuffer(); return new Promise((ok, no) => { const p = ctx.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no) }) };
  function session() { try { if (navigator.audioSession) navigator.audioSession.type = set.loud ? 'playback' : 'ambient' } catch (e) {} }
  // phones only allow sound after a touch
  function unlock() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; session(); try { ctx = new A() } catch (e) { return } mg = ctx.createGain(); sg = ctx.createGain(); mg.connect(ctx.destination); sg.connect(ctx.destination); for (const k in SFX) load('s_' + k).then(b => buf[k] = b).catch(() => {}); api.ctx = ctx }
    if (awake && ctx.state !== 'running') ctx.resume().catch(() => {}); music();
  }
  function fade(t, to, s, end) { const g = t.g.gain, n = ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(to, n + s); if (end) { clearTimeout(t.again); try { t.src && t.src.stop(n + s + 0.05) } catch (e) {} } }
  async function music() {
    if (!ctx) return; const k = set.music === 0 ? null : want; if (cur && cur.k === k) return; if (cur) { fade(cur, 0, 1.6, true); cur = null } if (!k) { token++; return }
    const me = ++token, t = cur = { k, g: ctx.createGain() }; t.g.gain.value = 0; t.g.connect(mg); let b; try { b = await load('m_' + k) } catch (e) { if (cur === t) { cur = null; } return } if (me !== token) return;
    const m = MUSIC[k]; (function go() { if (cur !== t) return; const s = t.src = ctx.createBufferSource(); s.buffer = b; if (m.len) { const pad = b.duration > m.len + 0.03 ? 0.026 : 0; s.loop = true; s.loopStart = pad; s.loopEnd = Math.min(b.duration, pad + m.len) } s.connect(t.g); s.start(); s.onended = () => { if (cur === t && !m.len) t.again = setTimeout(go, m.rest * 1000) } })(); fade(t, m.v, 2.5);
  }
  const api = {
    log, tap: n => { mg.connect(n); sg.connect(n) },   // log and tap are for the tests
    play2(k, o) { last[k] = -9; api.play(k, o) },          // several of the same in a row
    options(s) { const loud = set.loud; set = s || {}; if (ctx) { if (loud !== set.loud) session(); music() } },
    // which track fits right now: the festival board, the evening or the day
    scene(k) { if (k !== want) { want = k; music() } }, now: () => cur && cur.k,
    play(k, o = {}) {
      log.push(k); if (log.length > 60) log.shift(); if (!ctx || set.sfx === 0 || ctx.state !== 'running' || !buf[k]) return; const n = ctx.currentTime; if (n - (last[k] ?? -9) < 0.05) return; last[k] = n;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[k]; s.playbackRate.value = (o.step != null ? 2 ** (STEP[Math.min(o.step, 9)] / 12) * 0.84 : 1) * (o.rate || 1) * (o.step == null && k !== 'level' ? 0.96 + Math.random() * 0.08 : 1); g.gain.value = SFX[k] * (o.v || 1); s.connect(g); g.connect(sg); s.start(n + (o.at || 0));
    },
  };
  for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { awake = !document.hidden; if (!ctx) return; if (awake) ctx.resume().catch(() => {}); else ctx.suspend().catch(() => {}) });
  return api;
}
