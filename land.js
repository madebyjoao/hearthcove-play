// The map of the cove: island shape, where every building and public place stands, and the streets.
// Pure (no three.js), so tools/check_land.mjs can prove that nothing stands on anything else.
// Hexes: x = 2q + r, z = r * sqrt(3). Buildings are given as [x, r]; x and r must both be even or both be odd.
const SQ = Math.sqrt(3);
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const key = (q, r) => q + ',' + r;
export const kq = k => k.split(',').map(Number);
export const XZ = (q, r) => [2 * q + r, r * SQ];
const at = (x, r) => [(x - r) / 2, r];

// ---- where the buildings stand ----
const AT = {
  temple: [-13, -9], keep: [-2, -10], roost: [15, -9],
  market: [-16, -4], tavern: [-4, -4], forge: [10, -4],
  windmill: [-22, 0], home2: [8, 2], tower: [20, 0],
  mill: [-17, 5], home1: [-3, 5], home3: [15, 7],
};
export const POS = Object.fromEntries(Object.entries(AT).map(([k, v]) => [k, at(...v)]));
export const TURN = { temple: 0.05, keep: 0, roost: -0.05, market: 0.04, tavern: 0, forge: -0.03, windmill: 0.05, home2: -0.02, tower: -0.05, mill: 0.03, home1: 0, home3: -0.04 };
// a yard with its fence, in town units (houses.js YARD_BOX times the town scale)
export const YARD = { x: 2.8, z0: -2.6, z1: 2.4 };
// ---- land kept for the public places, one next to every house: centre [x, z], half width, half depth ----
const W = 2.1, D = 1.75, front = (id, x, w = W, d = D) => ({ x, z: (AT[id][1] + 2) * SQ - 1.05 - d, w, d });
export const LOTS = {
  temple: front('temple', -7.5), keep: front('keep', 3.5), roost: front('roost', 9.4),
  market: front('market', -10.5), tavern: front('tavern', 1.4), forge: front('forge', 15.5),
  windmill: front('windmill', -16.6), home2: front('home2', 13.5), tower: front('tower', 25.5),
  mill: front('mill', -11.5), home1: front('home1', 2.5), home3: front('home3', 9.6),
};
export const PLAZA = 2.4;                                   // open ground round the big tree
export const PIER = at(-6, 8);                              // the coast hex where the pier starts
export const MOUNT = [['mountain_B_grass_trees', ...at(-8, -12)], ['mountain_A_grass_trees', ...at(-20, -8)], ['mountain_C_grass_trees', ...at(20, -6)], ['hills_B_trees', ...at(8, -12)], ['hills_A_trees', ...at(-23, 5)], ['hills_A_trees', ...at(21, 5)], ['hills_C_trees', ...at(24, -4)]];

// ---- the island: a long hexagon with a cove at the harbour and an uneven coast ----
const inHex = (q, r) => { const x = 2 * q + r; return r >= -13 && r <= 10 && Math.abs(q) <= 15 && Math.abs(q + r) <= 15 };
const BITE = [[-8, 11.5, 3.1], [25, 9, 3], [-29, -6, 3.2], [2, -14.5, 1.6], [24.5, -9.5, 2.2]];      // [x, r, radius in rows]
const inside = (q, r) => { const [x, z] = XZ(q, r); return inHex(q, r) && !BITE.some(([bx, br, R]) => Math.hypot(x - bx, z - br * SQ) < R * SQ) };
export const LAND = new Set(); export const SPAN = 17;
for (let q = -SPAN; q <= SPAN; q++) for (let r = -SPAN; r <= SPAN; r++) if (inside(q, r)) LAND.add(key(q, r));
// no thin tips: a coast hex must have at least 3 neighbours on land, in one piece
for (let go = true; go;) { go = false; for (const k of [...LAND]) { const [q, r] = kq(k), n = DIRS.map(([a, b]) => LAND.has(key(q + a, r + b))), c = n.filter(Boolean).length, turns = n.filter((v, i) => v !== n[(i + 1) % 6]).length; if (c < 2 || turns > 2) { LAND.delete(k); go = true } } }
export const RING = new Map();                              // how many hexes from the water: 0 is the coast
{ let cur = [...LAND].filter(k => { const [q, r] = kq(k); return DIRS.some(([a, b]) => !LAND.has(key(q + a, r + b))) }), d = 0; cur.forEach(k => RING.set(k, 0));
  while (cur.length) { d++; const nx = []; for (const k of cur) { const [q, r] = kq(k); for (const [a, b] of DIRS) { const n = key(q + a, r + b); if (LAND.has(n) && !RING.has(n)) { RING.set(n, d); nx.push(n) } } } cur = nx } }
export const ring = (q, r) => RING.get(key(q, r)) ?? -1;
export const COASTLINE = [...LAND].filter(k => RING.get(k) === 0).map(k => XZ(...kq(k)));

// ---- what stands where ----
const rects = [...Object.entries(POS).map(([id, p]) => { const [x, z] = XZ(...p); return { id, kind: 'yard', x0: x - YARD.x, x1: x + YARD.x, z0: z + YARD.z0, z1: z + YARD.z1 } }),
  ...Object.entries(LOTS).map(([id, l]) => ({ id, kind: 'lot', x0: l.x - l.w, x1: l.x + l.w, z0: l.z - l.d, z1: l.z + l.d }))];
export const RECTS = rects;
export const gapTo = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
export const nearBuilt = (x, z, m) => rects.some(R => gapTo(R, x, z) < m);
const mount = new Set(MOUNT.flatMap(([, q, r]) => [key(q, r), ...DIRS.map(([a, b]) => key(q + a, r + b))]));
export const BLOCKED = new Set([...[...LAND].filter(k => nearBuilt(...XZ(...kq(k)), 0.85)), ...mount]);   // no street here

// ---- streets: from the square to every gate, sharing streets where they can ----
export const ROAD = new Set(['0,0']), LINKS = new Map(), DOOR = {}, LOST = [];
const link = (k, i) => { if (!LINKS.has(k)) LINKS.set(k, new Set()); LINKS.get(k).add(i) };
function path(from, goal) {
  const start = key(...from), end = key(...goal), cost = new Map([[start, 0]]), prev = new Map([[start, null]]), open = [[...from, 0, -1]];
  while (open.length) {
    open.sort((a, b) => a[2] - b[2]); const [q, r, c, was] = open.shift(), k = key(q, r); if (k === end) break; if (c > cost.get(k)) continue;
    DIRS.forEach(([a, b], i) => { const n = [q + a, r + b], nk = key(...n); if (ring(...n) < 1 || BLOCKED.has(nk)) return;
      const nc = c + (ROAD.has(nk) ? 0.45 : 1) + (was >= 0 && was !== i ? 0.12 : 0) + (was >= 0 && Math.min((was - i + 6) % 6, (i - was + 6) % 6) > 1 ? 0.8 : 0);
      if (nc < (cost.get(nk) ?? 1e9)) { cost.set(nk, nc); prev.set(nk, [k, i]); open.push([...n, nc, i]) } }) }
  if (!prev.has(end)) { LOST.push(end); return }
  let k = end; while (prev.get(k)) { const [pk, i] = prev.get(k); ROAD.add(k); ROAD.add(pk); link(pk, i); link(k, (i + 3) % 6); k = pk }
}
for (const [id, [x, r]] of Object.entries(AT)) DOOR[id] = at(x, r + 2);
const far = ([q, r]) => Math.hypot(...XZ(q, r));
for (const id of Object.keys(DOOR).sort((a, b) => far(DOOR[a]) - far(DOOR[b]))) path([0, 0], DOOR[id]);
// the street in front of every public place, and a few links so the streets make loops
export const GATES = {};
for (const id in LOTS) { const l = LOTS[id], r = AT[id][1] + 2; let x = Math.round(l.x); if ((x - r) % 2) x += l.x > x ? 1 : -1; GATES[id] = at(x, r); path(DOOR[id], GATES[id]) }
export const LOOPS = [[[16, -2], [20, 2]], [[-13, -7], [-16, -2]]];
for (const [a, b] of LOOPS) path(at(...a), at(...b));
{ const p = [PIER[0], PIER[1] - 1]; path([0, 0], p); link(key(...p), 1) }
// distance from a point to the middle of the nearest street
const LINES = [...LINKS].flatMap(([k, ls]) => { const [q, r] = kq(k), [x, z] = XZ(q, r); return [...ls].map(i => [x, z, ...XZ(q + DIRS[i][0], r + DIRS[i][1])]) });
export const roadGap = (x, z) => { let m = 99; for (const [a, b, c, d] of LINES) { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t)) } return m };
export const hexAt = (x, z) => { const r = Math.round(z / SQ); return [Math.round((x - r) / 2), r] };
