// Winter festival: its own frozen board. Serving orders earns snowflakes; a snowflake buys one item from the gift box.
// Merging next to ice melts it. Pure rules, shared with tools/sim_fest.mjs. State: S.fest
export const FC = 6, FR = 7, BOX = 21;                 // the gift box sits in the middle: column 3, row 3
export const FEST = { n: 'Winter festival', items: ['candy_peppermint', 'candycane_small', 'snowball', 'mistletoe_A', 'wreath', 'present_A_red', 'snowman_A', 'train_locomotive', 'train_tender_presents_A', 'christmas_tree_decorated'],
  names: ['Peppermint', 'Candy cane', 'Snowball', 'Mistletoe', 'Wreath', 'Small gift', 'Snowman', 'Toy train', 'Gift wagon', 'Festival tree'] };
export const FMAX = FEST.items.length - 1;
export const DECO = { lights: { n: 'Fairy lights', d: 'Coloured lights on every restored roof' }, snowmen: { n: 'Snowman family', d: 'They visit the square every winter' }, train: { n: 'Toy train', d: 'It runs around the big tree' }, ginger: { n: 'Gingerbread house', d: 'Beside the square' }, grand: { n: 'Grand tree', d: 'The tree on the square grows huge' } };
// first time you make a step
export const FREW = { 2: { energy: 15 }, 3: { coins: 300 }, 4: { deco: 'lights' }, 5: { energy: 30, gems: 5 }, 6: { deco: 'snowmen' }, 7: { deco: 'train' }, 8: { energy: 50, gems: 20 }, 9: { deco: 'grand', gems: 30 } };
export const FMELT = { deco: 'ginger', gems: 10 };     // all the ice gone
export const NEED = [0, 1, 3, 5];                       // the step a merge must reach to crack ice of this thickness
export const FSTART = 30, FDAY = 20, FCOIN = 8, FDROP = [0.85, 0.15, 0];
export const flakesFor = o => 3 + Math.floor((o.xp || 0) / 5);

// 20 December to 6 January, by the phone's calendar. Returns the festival's year (of its December) or 0.
export const festYear = d => d.getMonth() === 11 && d.getDate() >= 20 ? d.getFullYear() : d.getMonth() === 0 && d.getDate() <= 6 ? d.getFullYear() - 1 : 0;
export const festEnd = y => new Date(y + 1, 0, 7).getTime();
const around = i => { const x = i % FC, y = i / FC | 0, o = []; if (x) o.push(i - 1); if (x < FC - 1) o.push(i + 1); if (y) o.push(i - FC); if (y < FR - 1) o.push(i + FC); return o };

export function newFest(y) {
  const b = Array(FC * FR).fill(null), ice = Array(FC * FR).fill(0), bon = {};
  // step under the ice (- nothing, letters are gifts); ice is 1 to 3 thick, thickest in the corners
  const T = ['4 - e 2 - g', '- 2 - - 1 -', '2 - . . - 2', 'c 0 . B . -', '- - . . 1 3', '2 e - 0 - c', 'g - 3 - 2 4'].map(r => r.split(' '));
  T.forEach((r, j) => r.forEach((v, i) => { const k = j * FC + i; if (v === '.' || v === 'B') return; const far = Math.abs(i - 2.5) + Math.abs(j - 3); ice[k] = far > 4 ? 3 : far > 2.6 ? 2 : 1; if (v === '-') return; if (/\d/.test(v)) b[k] = +v; else bon[k] = { e: { energy: 25 }, g: { gems: 8 }, c: { coins: 250 } }[v] }));
  b[14] = 0; b[15] = 0;
  return { y, fl: FSTART, day: 0, b, ice, bon, best: 0, melted: 0, tree: 0 };
}
export const boxAt = BOX;
// create, refresh once a day, or close. Returns { ev: 'new'|'day'|'over'|'', coins }
export function festTick(S, d, day) {
  const y = festYear(d); S.deco ||= {};
  if (S.fest && S.fest.y !== y) { const c = S.fest.fl * FCOIN; S.coins += c; S.fest = null; if (!y) return { ev: 'over', coins: c } }
  if (!y) return { ev: '' };
  if (!S.fest) { S.fest = newFest(y); S.fest.day = day; return { ev: 'new' } }
  if (day > S.fest.day) { S.fest.day = day; S.fest.fl += FDAY; return { ev: 'day' } }
  return { ev: '' };
}
export const festOpen = S => !!S.fest;
export function earnFlakes(S, o) { if (!S.fest) return 0; const n = flakesFor(o); if (S.fest.tree) { S.coins += n * FCOIN; return 0 } S.fest.fl += n; return n }
export const freeCell = F => { // nearest open cell to the box
  let best = -1, bd = 99; for (let i = 0; i < F.b.length; i++) { if (F.b[i] != null || F.ice[i] || i === BOX) continue; const d = Math.hypot(i % FC - BOX % FC, (i / FC | 0) - (BOX / FC | 0)); if (d < bd) { bd = d; best = i } } return best };
export function festTap(S, rnd = Math.random) {
  const F = S.fest; if (F.fl < 1) return { no: 'flakes' }; const i = freeCell(F); if (i < 0) return { no: 'full' };
  let x = rnd(), t = 0; for (; t < 2; t++) { if (x < FDROP[t]) break; x -= FDROP[t] } F.fl--; F.b[i] = t; return { i, t };
}
export const pay = (S, r) => { S.energy += r.energy || 0; S.gems += r.gems || 0; S.coins += r.coins || 0; if (r.deco) (S.deco ||= {})[r.deco] = 1 };
export function festKind(F, a, b) {
  if (a === b || a === BOX || F.b[a] == null || F.ice[a]) return null;
  if (b === BOX || F.ice[b] > 1) return null;
  if (F.b[b] === F.b[a] && F.b[a] < FMAX) return 'merge';
  return F.ice[b] ? null : 'move';
}
// returns { kind, t, cracked: [cells], found: [[cell, reward]], first: reward for a new step, melted }
export function festMove(S, a, b) {
  const F = S.fest, kind = festKind(F, a, b); if (!kind) return null;
  if (kind === 'move') { const x = F.b[b]; F.b[b] = F.b[a]; F.b[a] = x; return { kind } }
  const t = F.b[a] + 1, out = { kind, t, cracked: [], found: [] }; F.b[a] = null; F.b[b] = t;
  const melt = i => { F.ice[i]--; out.cracked.push(i); if (!F.ice[i] && F.bon[i]) { out.found.push([i, F.bon[i]]); pay(S, F.bon[i]); delete F.bon[i] } };
  if (F.ice[b]) melt(b);
  for (const i of around(b)) if (F.ice[i] && t >= NEED[F.ice[i]]) melt(i);
  if (t > F.best) { F.best = t; if (FREW[t]) { out.first = FREW[t]; pay(S, FREW[t]) } if (t === FMAX) { F.tree = 1; out.tree = 1; const c = F.fl * FCOIN; S.coins += c; F.fl = 0; out.left = c } }
  if (!F.melted && F.ice.every(v => !v)) { F.melted = 1; out.melted = FMELT; pay(S, FMELT) }
  return out;
}
// a finished item can be recycled when the board is full: gives back part of its snowflakes
export function festBack(S, i) { const F = S.fest, t = F.b[i]; if (t == null || F.ice[i] || i === BOX) return 0; const n = Math.max(1, Math.floor(2 ** t * 0.4)); F.b[i] = null; F.fl += n; return n }
