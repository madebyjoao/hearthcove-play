// Hearthcove game rules: pure data and functions (no DOM), shared by the game and the pacing sim.
export const COLS = 7, ROWS = 9;
export const SAVE_V = 2;
export const ENERGY_MAX = 120;
export const REGEN_MS = 20000;      // 1 energy every 20 s
export const BURN_RATE = 0.3;       // hearth fire: 30% of an item's energy value comes back
export const BOLT_CHANCE = 0.05;

// Chains. Item value in energy = 2^tier (what it costs to make from scratch).
export const CH = {
  hearth: { n: 'Hearth', items: ['f_carrot', 'Food_Apple_Red', 'f_cheese', 'Food_Basket_A_Berries', 'f_ham', 'stew_bowl', 'pot_A_stew', 'food_dinner', 'table_medium_tablecloth_decorated_B'],
    names: ['Carrot', 'Apple', 'Cheese', 'Berry basket', 'Roast ham', 'Stew bowl', 'Stew pot', 'Harbour feast', 'Banquet table'] },
  sea: { n: 'Fishing', items: ['fishing_worm', 'fishing_hook_A', 'fishing_floater', 'fishing_rod', 'rope_bundle_A', 'fishing_tacklebox', 'Food_Barrel_Fish', 'compass_base', 'map_rolled'],
    names: ['Worm', 'Hook', 'Float', 'Fishing rod', 'Rope coil', 'Tackle box', 'Fish barrel', 'Compass', 'Sea chart'] },
  forge: { n: 'Forge', items: ['Iron_Nugget_Small', 'Iron_Nuggets', 'Iron_Bar', 'Iron_Bars_Stack_Small', 'dagger_A', 'sword_A', 'axe_C', 'sword_G', 'shield_D', 'sword_shield_gold'],
    names: ['Iron ore', 'Ore pile', 'Iron bar', 'Bar stack', 'Dagger', 'Training sword', 'Battle axe', 'Frost blade', "Knight's shield", 'Town crest'] },
  bake: { n: 'Bakery', items: ['Food_Flour', 'food_ingredient_bun', 'cookie', 'gingerbread_man', 'milk', 'hot_chocolate', 'hot_chocolate_decorated', 'gingerbread_house', 'gingerbread_house_decorated'],
    names: ['Flour sack', 'Bun', 'Cookie', 'Gingerbread man', 'Milk', 'Cocoa', 'Candy cocoa', 'Gingerbread house', 'Frosted house'] },
  lamp: { n: 'Temple lights', items: ['candle', 'candle_lit', 'candle_triple', 'lantern', 'torch_mounted', 'lantern_mini', 'lantern_decorated', 'bell', 'bell_decorated'],
    names: ['Candle', 'Lit candle', 'Candle trio', 'Oil lantern', 'Wall torch', 'Lamp post', 'Festive lamp', 'Temple bell', 'Festival bell'] },
  cloth: { n: 'Weaving', items: ['Textiles_A', 'Textiles_B', 'Textiles_C', 'Textiles_Stack_Small', 'Textiles_Stack_Large', 'Textiles_Stack_Large_Colored', 'pillow_A', 'banner_patternA_blue', 'banner_triple_red', 'banner_shield_yellow'],
    names: ['Cloth roll', 'Folded cloth', 'Wool bolt', 'Cloth stack', 'Linen pile', 'Dyed bolts', 'Cushion', 'Sea banner', 'Triple banner', 'Town banner'] },
  wood: { n: 'Carpentry', items: ['Wood_Log_A', 'Wood_Log_Stack', 'Wood_Plank_A', 'Wood_Planks_Stack_Small', 'Wood_Planks_Stack_Large', 'Containers_Crate_Medium_Wood', 'barrel_large', 'chair_A_wood', 'table_medium', 'cabinet_medium_decorated'],
    names: ['Log', 'Log pile', 'Plank', 'Plank bundle', 'Lumber stack', 'Crate', 'Barrel', 'Chair', 'Table', 'Dresser'] },
  alch: { n: 'Alchemy', items: ['bottle_C_green', 'bottle_B_green', 'bottle_A_green', 'bottle_A_labeled_green', 'spellbook_closed', 'spellbook_open', 'wand_A', 'staff_C', 'staff_D', 'wand_B'],
    names: ['Vial', 'Flask', 'Potion', 'Elixir', 'Old tome', 'Open tome', 'Crystal wand', 'Sage staff', 'Sun staff', 'Orb of the tides'] },
  coin: { n: 'Coins', collect: 'coins', items: ['coins_0', 'coins_1', 'coins_2', 'coins_3', 'bars_1', 'bars_6', 'chest', 'chest_coins'],
    names: ['Coin', 'Coins', 'Coin pile', 'Coin heap', 'Gold bar', 'Gold bars', 'Treasure chest', 'Golden chest'], val: [5, 11, 24, 52, 110, 230, 480, 1000] },
  gem: { n: 'Gems', collect: 'gems', items: ['Gem_Small', 'Gem_Medium', 'Gem_Large', 'Gems_Pile_Small', 'Gems_Pile_Large', 'Gems_Sack', 'Gems_Chest'],
    names: ['Gem shard', 'Gem', 'Big gem', 'Gem pile', 'Gem heap', 'Gem sack', 'Gem chest'], val: [1, 2, 5, 11, 24, 50, 110] },
  ember: { n: 'Ember dragon', dragon: 1, items: ['dr_ember_0', 'dr_ember_1', 'dr_ember_2', 'dr_ember_3', 'dr_ember_4', 'dr_ember_5'],
    names: ['Ember egg', 'Cracked ember egg', 'Ember hatchling', 'Young ember', 'Ember dragon', 'Elder ember'] },
  tide: { n: 'Tide dragon', dragon: 1, items: ['dr_tide_0', 'dr_tide_1', 'dr_tide_2', 'dr_tide_3', 'dr_tide_4', 'dr_tide_5'],
    names: ['Tide egg', 'Cracked tide egg', 'Tide hatchling', 'Young tide', 'Tide dragon', 'Elder tide'] },
  gold: { n: 'Gold dragon', dragon: 1, items: ['dr_gold_0', 'dr_gold_1', 'dr_gold_2', 'dr_gold_3', 'dr_gold_4', 'dr_gold_5'],
    names: ['Gold egg', 'Cracked gold egg', 'Gold hatchling', 'Young gold', 'Gold dragon', 'Elder gold'] },
  bolt: { n: 'Energy', collect: 'energy', items: ['bolt1', 'bolt2', 'bolt3', 'bolt4'], names: ['Spark', 'Double spark', 'Storm jar', 'Thunder orb'], val: [2, 5, 12, 30] },
};
export const BREEDS = ['ember', 'tide', 'gold'];
// Dragon helpers: power by stage (hatchling 1, young 2, dragon 4, elder 7)
export const DRAGON_POWER = [0, 0, 1, 2, 4, 7];
export const DRAGON = {
  ember: { skill: 'Taps a generator for you', per: p => `${(0.5 * p).toFixed(1).replace('.0', '')} free taps a minute` },
  tide: { skill: 'Extra energy refill', per: p => `+${(0.5 * p).toFixed(1).replace('.0', '')} energy a minute` },
  gold: { skill: 'More coins from orders', per: p => `+${5 * p}% coins from orders` },
};
export const EGG_CHANCE = { 1: 0.01, 2: 0.03, 3: 0.05 };
export const ORDER_EGG = 0.12;
export const roostSlots = S => Math.min(3, S.plots.roost || 0);
export const power = (S, b) => S.roost.filter(d => d.k === b).reduce((a, d) => a + DRAGON_POWER[d.t], 0);
export const emberRate = S => 0.5 * power(S, 'ember') / 60;   // free taps per second
export const tideRate = S => 0.5 * power(S, 'tide') / 60;     // energy per second
export const goldMult = S => 1 + 0.05 * power(S, 'gold');
export const ORDER_CHAINS = ['hearth', 'sea', 'forge', 'bake', 'lamp', 'cloth', 'wood', 'alch'];

// Generators: three levels, made by merging two of the same level.
export const GEN = {
  hearth: { img: 'stove_single', n: 'Hearth stove' },
  sea: { img: 'bucket_water', n: 'Bait bucket' },
  forge: { img: 'g_blacksmith', n: 'Little forge' },
  bake: { img: 'g_windmill', n: 'Mill oven' },
  lamp: { img: 'shelf_small_candles', n: 'Candle shelf' },
  cloth: { img: 'tent', n: "Weaver's tent" },
  wood: { img: 'g_lumbermill', n: 'Saw bench' },
  alch: { img: 'keg_decorated', n: 'Alchemy bench' },
  coin: { img: 'trunk_large_A', n: 'Sea trunk' },
  gem: { img: 'g_castle', n: 'Royal vault' },
};
export const GEN_MAX = 3;
export const GEN_DROP = { 1: [1, 0, 0], 2: [0.6, 0.4, 0], 3: [0.3, 0.5, 0.2] };

// Town plots (where they stand is in land.js). Restoring (level 1) and upgrading (2) give a level 1 generator; level 3 gives a level 2.
export const PLOTS = [
  { id: 'tavern', m: 'b_tavern', n: 'The Drowsy Kraken', d: 'The inn where sailors swap tall tales.', cost: [0, 400, 1200], gen: 'hearth', start: 1 },
  { id: 'home1', m: 'b_home_A', n: "Fisher's Cottage", d: "Fen's little home by the water.", cost: [150, 500, 1400], gen: 'sea' },
  { id: 'forge', m: 'b_blacksmith', n: 'Ironbark Forge', d: 'Its fire went out in the storm.', cost: [300, 800, 2000], gen: 'forge' },
  { id: 'market', m: 'b_market', n: 'Harbour Market', d: 'Stalls for fish, spice and trinkets.', cost: [450, 1000, 2400], gen: 'coin' },
  { id: 'windmill', m: 'b_windmill', n: 'Old Windmill', d: 'Grinds the flour for the whole cove.', cost: [600, 1300, 3000], gen: 'bake' },
  { id: 'temple', m: 'b_church', n: 'Temple of the Tide', d: 'The bell that calls the boats home.', cost: [800, 1600, 3600], gen: 'lamp' },
  { id: 'home2', m: 'b_home_B', n: "Weaver's House", d: 'Sails, nets and warm wool.', cost: [700, 1500, 3400], gen: 'cloth' },
  { id: 'mill', m: 'b_lumbermill', n: 'Sawmill', d: 'Planks for every repair in town.', cost: [900, 1800, 4000], gen: 'wood' },
  { id: 'home3', m: 'b_home_A', n: 'Harbour Cottage', d: 'Empty since the storm. Gives energy and gems.', cost: [500, 1200, 2600] },
  { id: 'tower', m: 'b_tower_A', n: 'Stargazer Tower', d: "Mirel's tower. Something glows inside.", cost: [1500, 3000, 6000], gen: 'alch' },
  { id: 'roost', m: 'b_tower_B', n: 'Dragon Roost', d: 'Dragons nest here and help the town. Each level adds a nest.', cost: [600, 1800, 4000], dragon: 'ember' },
  { id: 'keep', m: 'b_castle', n: 'Hearthcove Keep', d: 'The old keep on the hill. Its vault holds gems.', cost: [3000, 6000, 12000], gen: 'gem' },
];
// Level III takes four level I trunks. You start with one, so the Market's second level gives gold instead of a fifth.
export const plotGifts = (p, lv) => p.gen === 'coin' && lv === 2 ? [{ k: 'coin', t: 5 }] : p.gen ? [{ g: p.gen, l: lv === 3 ? 2 : 1 }] : p.dragon ? [{ k: BREEDS[lv - 1], t: 1 }, { k: BREEDS[lv - 1], t: 1 }] : [{ k: 'bolt', t: Math.min(3, lv) }, { k: 'gem', t: lv }];
export const PLOT_XP = 15;

// who lives where; you meet a villager when their house opens (the first four are around from the start)
export const RESIDENT = { tavern: 'bram', home1: 'fen', forge: 'aldo', roost: 'olaf', home3: 'marlo', market: 'tansy', windmill: 'tobin', home2: 'nell', temple: 'sable', mill: 'wren', tower: 'mirel', keep: 'pip' };
export const NAMES = { bram: 'Bram', fen: 'Fen', aldo: 'Sir Aldo', olaf: 'Big Olaf', marlo: 'Marlo', tansy: 'Tansy', tobin: 'Tobin', nell: 'Old Nell', sable: 'Brother Sable', wren: 'Wren', mirel: 'Mirel', pip: 'Sir Pip' };
const EARLY = ['bram', 'aldo', 'mirel', 'fen'];
export const met = S => [...EARLY, ...HOUSE_ORDER.filter(h => !EARLY.includes(RESIDENT[h]) && ((S.plots[h] || 0) > 0 || openHouse(S) === h)).map(h => RESIDENT[h])];

export const xpNeed = lvl => 30 + 15 * (lvl - 1);
export const STORE_START = 4, STORE_MAX = 12, STORE_STEP = 2, STORE_COST = 20;

export function freshBoard() {
  const b = Array(COLS * ROWS).fill(null);
  const put = (x, y, c) => b[y * COLS + x] = c;
  put(3, 0, { g: 'hearth', l: 1 }); put(6, 8, { g: 'coin', l: 1 });
  put(2, 1, { k: 'hearth', t: 0 }); put(4, 1, { k: 'hearth', t: 0 }); put(3, 2, { k: 'hearth', t: 1 });
  put(0, 2, { k: 'coin', t: 1 }); put(6, 3, { k: 'bolt', t: 0 });
  // sealed items: merge a match into them to free them
  put(1, 5, { k: 'hearth', t: 1, s: 1 }); put(5, 5, { k: 'hearth', t: 2, s: 1 }); put(3, 6, { k: 'hearth', t: 3, s: 1 });
  put(0, 8, { k: 'coin', t: 2, s: 1 }); put(4, 8, { k: 'bolt', t: 1, s: 1 });
  return b;
}

export function fresh(now = Date.now()) {
  return {
    v: SAVE_V, coins: 200, gems: 40, energy: ENERGY_MAX, eAt: now, fire: 0, xp: 0, lvl: 1,
    board: freshBoard(), store: [], slots: STORE_START, gifts: [], orders: [], oid: 0,
    disc: { hearth: 1, coin: 1, bolt: 0 }, unl: { hearth: 1, coin: 1 }, roost: [], trophy: {}, emberAcc: 0, tideAcc: 0, tideAt: now, rooms: {}, hb: 1,
    plots: Object.fromEntries(PLOTS.map(p => [p.id, p.start || 0])),
  };
}

// v0.1 saves: keep coins, gems, level, xp and the town; new board, plus the generators the town has earned.
export function migrate(s, now = Date.now()) {
  if (s && s.v === SAVE_V) {
    // fields added in 0.3
    s.roost ||= []; s.trophy ||= {}; s.emberAcc ||= 0; s.tideAcc ||= 0; s.tideAt ||= now;
    s.rooms ||= {};
    { const old = { v_Barbarian: 'bram', v_Knight: 'aldo', v_Mage: 'mirel', v_Rogue_Hooded: 'fen' }; for (const o of s.orders || []) if (old[o.v]) { o.n = NAMES[old[o.v]]; o.v = 'v_' + old[o.v] } }   // 0.16: new portraits
    for (const p of PLOTS) s.plots[p.id] ??= 0;
    return s;
  }
  const n = fresh(now);
  if (!s || !s.board) return n;
  n.coins = s.coins | 0; n.gems = s.gems | 0; n.lvl = Math.max(1, s.lvl | 0); n.xp = s.xp | 0;
  const old = s._before || s.plots || {};
  for (const p of PLOTS) {
    const lv = Math.min(3, old[p.id] | 0); n.plots[p.id] = Math.max(lv, p.start || 0);
    for (let k = (p.start || 0) + 1; k <= lv; k++) n.gifts.push(...plotGifts(p, k));
  }
  return n;
}

// tide dragons: extra energy over real time (also while away), never above the cap
export function tideRegen(S, now) {
  const dt = Math.max(0, (now - (S.tideAt || now)) / 1000); S.tideAt = now;
  if (S.energy >= ENERGY_MAX) { S.tideAcc = 0; return 0; }
  S.tideAcc += dt * tideRate(S);
  const add = Math.min(Math.floor(S.tideAcc), ENERGY_MAX - S.energy); S.tideAcc -= Math.floor(S.tideAcc);
  S.energy += add; return add;
}
export function regen(S, now) {
  if (S.energy >= ENERGY_MAX) { S.eAt = now; return 0; }
  const n = Math.floor((now - S.eAt) / REGEN_MS);
  if (n <= 0) return 0;
  const add = Math.min(n, ENERGY_MAX - S.energy);
  S.energy += add; S.eAt = S.energy >= ENERGY_MAX ? now : S.eAt + n * REGEN_MS;
  return add;
}

export const maxTier = k => CH[k].items.length - 1;
export const itemValue = c => 2 ** c.t;

// one generator tap (energy is checked by the caller)
export function genDrop(c, rnd = Math.random, S = null) {
  if (S && S.plots.roost > 0 && rnd() < EGG_CHANCE[c.l || 1]) return { k: BREEDS[Math.floor(rnd() * 3)], t: 0 };
  let k = c.g;
  const boltP = c.g === 'coin' || c.g === 'gem' ? 0.22 : BOLT_CHANCE;
  if (rnd() < boltP) k = 'bolt';
  const tb = GEN_DROP[c.l || 1]; let x = rnd(), t = 0;
  for (; t < tb.length - 1; t++) { if (x < tb[t]) break; x -= tb[t]; }
  return { k, t: Math.min(t, maxTier(k)) };
}

export const SPARE = { k: 'coin', t: 6 };   // a generator you no longer need, dropped on its level III twin, becomes this
// what dropping a on b does: 'merge' | 'gen' | 'spare' | 'unseal' | 'swap' | null
export function mergeKind(a, b) {
  if (!a || !b || a.s) return null;
  if (a.g && b.g && a.g === b.g && (a.l || 1) === (b.l || 1) && (a.l || 1) < GEN_MAX) return 'gen';
  if (a.g && b.g && a.g === b.g && (a.l || 1) !== (b.l || 1) && Math.max(a.l || 1, b.l || 1) === GEN_MAX) return 'spare';
  if (a.g || b.g) return b.s ? null : 'swap';
  if (a.k === b.k && a.t === b.t && a.t < maxTier(a.k)) return b.s ? 'unseal' : 'merge';
  if (b.s) return null;
  return 'swap';
}

export function burnItem(S, c) {
  S.fire += BURN_RATE * itemValue(c);
  const e = Math.floor(S.fire); S.fire -= e; S.energy += e;
  return e;
}

export function newOrder(S, rnd = Math.random) {
  const pool = ORDER_CHAINS.filter(k => S.unl[k]);
  const who = met(S), v = who[S.oid % who.length]; S.oid++;
  const r = rnd(), n = r < 0.55 ? 1 : (r < 0.92 || S.lvl < 6) ? 2 : 3;
  const wants = [];
  for (let i = 0; i < n; i++) {
    const k = pool[Math.floor(rnd() * pool.length)];
    const top = Math.min(maxTier(k), 6, 2 + Math.floor(S.lvl / 3));
    const lo = Math.max(1, top - 3);
    const t = lo + Math.floor(rnd() ** 0.8 * (top - lo + 1));
    wants.push({ k, t: Math.min(t, top) });
  }
  const V = wants.reduce((a, w) => a + 2 ** w.t, 0);
  const egg = S.plots.roost > 0 && rnd() < ORDER_EGG ? BREEDS[Math.floor(rnd() * 3)] : null;
  return { id: S.oid, v: 'v_' + v, n: NAMES[v], wants, egg, coins: Math.round(V * 20 + 20), xp: Math.ceil(V / 2) + 2, e: Math.max(1, Math.round(V * 0.4)) };
}

export function addXp(S, x) {
  S.xp += x; let ups = 0;
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; ups++; S.gems += 10; S.energy += 30; }
  return ups;
}

export function have(S) {
  const m = {};
  S.board.forEach(c => { if (c && !c.g && !c.s) { const k = c.k + c.t; m[k] = (m[k] || 0) + 1; } });
  return m;
}
export function orderReady(o, h) {
  const m = { ...h };
  return o.wants.every(w => { const k = w.k + w.t; if (m[k] > 0) { m[k]--; return true; } return false; });
}
export const plotCost = (p, lv) => p.cost[lv];

// collection book
export const BOOK = ['hearth', 'sea', 'forge', 'bake', 'lamp', 'cloth', 'wood', 'alch', 'ember', 'tide', 'gold', 'coin', 'gem', 'bolt'];
export const bookDone = (S, k) => (S.disc[k] ?? -1) >= maxTier(k);
export const bookReward = k => 3 * CH[k].items.length;

// ---------- interiors (decorating rooms) ----------
// Every room has Floor and Walls (light weights) plus furniture spots. Cost per spot = room cost x weight.
// Rewards are energy only: a little per spot, a bonus per room, a bonus + trophy per building.
const SPOTW = { floor: 0.08, walls: 0.08 };
export const ROOMS = [
  { id: 'inn_common', b: 'tavern', n: 'Common room', need: 1, cost: 600, spots: ['floor', 'walls', 'bar', 'tables', 'fire', 'light', 'corner'] },
  { id: 'inn_kitchen', b: 'tavern', n: 'Kitchen', need: 2, cost: 1200, spots: ['floor', 'walls', 'stove', 'worktable', 'shelves', 'pots', 'pantry'] },
  { id: 'inn_brew', b: 'tavern', n: 'Brewery', need: 2, cost: 1800, spots: ['floor', 'walls', 'kettle', 'kegs', 'bottling', 'hops', 'light'] },
  { id: 'inn_guest', b: 'tavern', n: 'Guest room', need: 3, cost: 2400, spots: ['floor', 'walls', 'bed', 'rug', 'wardrobe', 'lamp'] },
  { id: 'inn_suite', b: 'tavern', n: "Captain's suite", need: 3, cost: 3200, spots: ['floor', 'walls', 'bed', 'desk', 'chart', 'chest', 'rug', 'light'] },
  { id: 'inn_quarters', b: 'tavern', n: "Bram's quarters", need: 3, cost: 4000, spots: ['floor', 'walls', 'bed', 'fire', 'books', 'chair', 'desk', 'rug'] },
  { id: 'fish_loft', b: 'home1', n: 'Net loft', need: 1, cost: 500, spots: ['floor', 'walls', 'nets', 'bench', 'lantern', 'crates'] },
  { id: 'fish_bed', b: 'home1', n: "Fen's bedroom", need: 2, cost: 1100, spots: ['floor', 'walls', 'bed', 'rug', 'chest', 'seat'] },
  { id: 'harb_parlour', b: 'home3', n: 'Parlour', need: 1, cost: 900, spots: ['floor', 'walls', 'couch', 'fire', 'rug', 'table', 'light'] },
  { id: 'harb_attic', b: 'home3', n: 'Attic', need: 2, cost: 1900, spots: ['floor', 'walls', 'bed', 'chests', 'window', 'light'] },
  { id: 'weave_loom', b: 'home2', n: 'Loom room', need: 1, cost: 1100, spots: ['floor', 'walls', 'loom', 'yarn', 'shelves', 'rug'] },
  { id: 'weave_dye', b: 'home2', n: 'Dye room', need: 2, cost: 2200, spots: ['floor', 'walls', 'vats', 'line', 'table', 'light'] },
  { id: 'forge_work', b: 'forge', n: 'Workshop', need: 1, cost: 800, spots: ['floor', 'walls', 'anvil', 'furnace', 'rack', 'bench', 'light'] },
  { id: 'forge_armoury', b: 'forge', n: 'Armoury', need: 3, cost: 2600, spots: ['floor', 'walls', 'racks', 'stands', 'banners', 'display'] },
  { id: 'market_hall', b: 'market', n: 'Trading hall', need: 1, cost: 900, spots: ['floor', 'walls', 'counter', 'stalls', 'goods', 'light', 'sign'] },
  { id: 'market_store', b: 'market', n: 'Storeroom', need: 2, cost: 1800, spots: ['floor', 'walls', 'shelves', 'crates', 'barrels', 'desk'] },
  { id: 'mill_floor', b: 'windmill', n: 'Mill floor', need: 1, cost: 1000, spots: ['floor', 'walls', 'millstone', 'sacks', 'gears', 'light'] },
  { id: 'mill_bakery', b: 'windmill', n: 'Bakery', need: 2, cost: 2000, spots: ['floor', 'walls', 'oven', 'bread', 'shelves', 'rug', 'light'] },
  { id: 'saw_shed', b: 'mill', n: "Carpenter's shed", need: 1, cost: 1400, spots: ['floor', 'walls', 'saw', 'lumber', 'bench', 'tools', 'light'] },
  { id: 'temple_hall', b: 'temple', n: 'Prayer hall', need: 1, cost: 1200, spots: ['floor', 'walls', 'altar', 'pews', 'candles', 'banners', 'glass'] },
  { id: 'temple_bell', b: 'temple', n: 'Bell tower', need: 3, cost: 3000, spots: ['floor', 'walls', 'bell', 'ropes', 'lanterns', 'railing'] },
  { id: 'roost_hatch', b: 'roost', n: 'Hatchery', need: 1, cost: 2000, spots: ['floor', 'walls', 'nests', 'warmer', 'bowls', 'lanterns'] },
  { id: 'star_study', b: 'tower', n: "Mirel's study", need: 1, cost: 3000, spots: ['floor', 'walls', 'desk', 'books', 'potions', 'rug', 'light'] },
  { id: 'star_obs', b: 'tower', n: 'Observatory', need: 3, cost: 6000, spots: ['floor', 'walls', 'starmap', 'scope', 'orb', 'chair', 'light'] },
  { id: 'keep_hall', b: 'keep', n: 'Great hall', need: 1, cost: 5000, spots: ['floor', 'walls', 'feast', 'fire', 'banners', 'chand', 'rug', 'statues'] },
  { id: 'keep_throne', b: 'keep', n: 'Throne room', need: 2, cost: 8000, spots: ['floor', 'walls', 'throne', 'carpet', 'banners', 'torches', 'pillars'] },
  { id: 'keep_vault', b: 'keep', n: 'Royal vault', need: 3, cost: 12000, spots: ['floor', 'walls', 'hoard', 'gold', 'cases', 'light'] },
];
export const SPOT_NAMES = {
  altar: 'Altar', pews: 'Pews', candles: 'Candles', glass: 'Stained glass', bell: 'Great bell', ropes: 'Bell ropes', lanterns: 'Lanterns', railing: 'Railing', nests: 'Nests', warmer: 'Egg warmer', bowls: 'Treat bowls',
  potions: 'Potion shelf', starmap: 'Star map', scope: 'Telescope', orb: 'Crystal orb', feast: 'Banquet table', chand: 'Chandelier', statues: 'Statues', throne: 'Throne', carpet: 'Royal carpet', torches: 'Torches', pillars: 'Pillars',
  hoard: 'Treasure chests', gold: 'Gold piles', cases: 'Display cases',
  floor: 'Floor', walls: 'Walls', bar: 'Bar counter', tables: 'Tables', fire: 'Fireplace', light: 'Lighting', corner: 'Cosy corner',
  stove: 'Stove', worktable: 'Work table', shelves: 'Shelves', pots: 'Pots and pans', pantry: 'Pantry', bed: 'Bed', rug: 'Rug', wardrobe: 'Wardrobe', lamp: 'Lamp',
  nets: 'Nets and ropes', bench: 'Workbench', lantern: 'Lantern', crates: 'Crates', chest: 'Sea chest', seat: 'Window seat', couch: 'Couch', table: 'Table',
  chests: 'Chests', window: 'Window', loom: 'Loom', yarn: 'Yarn baskets', vats: 'Dye vats', line: 'Drying lines',
  kettle: 'Brew kettle', kegs: 'Kegs', bottling: 'Bottling table', hops: 'Ingredients', chart: 'Sea chart', books: 'Bookcase', chair: 'Armchair',
  anvil: 'Anvil', furnace: 'Furnace', rack: 'Weapon rack', racks: 'Weapon racks', stands: 'Armour stands', banners: 'Banners', display: 'Trophy table',
  counter: 'Counter', stalls: 'Stall', goods: 'Goods', sign: 'Shop sign', barrels: 'Barrels', desk: 'Desk', millstone: 'Millstone', sacks: 'Flour sacks',
  gears: 'Gears', oven: 'Bread oven', bread: 'Bread table', saw: 'Saw bench', lumber: 'Lumber', tools: 'Tool wall' };
export function spotCost(room, spot) {
  const fixed = room.spots.filter(s => SPOTW[s]).reduce((a, s) => a + SPOTW[s], 0);
  const w = SPOTW[spot] ?? (1 - fixed) / room.spots.filter(s => !SPOTW[s]).length;
  return Math.max(10, Math.round(room.cost * w / 10) * 10);
}
export const spotEnergy = (room, spot) => Math.round(2 + spotCost(room, spot) / 600);
export const roomBonus = room => Math.round(15 + room.cost / 200);
export const buildingRooms = b => ROOMS.filter(r => r.b === b);
export const roomDone = (S, room) => room.spots.every(s => S.rooms?.[room.id]?.[s] != null);
export function roomOpen(S, room) {
  const list = buildingRooms(room.b), i = list.indexOf(room);
  if (Object.values(S.rooms?.[room.id] || {}).some(v => v != null)) return true;   // never lock a room you have started
  return (S.plots[room.b] || 0) >= room.need && (i === 0 || roomDone(S, list[i - 1]));
}
export const buildingDone = (S, b) => buildingRooms(b).length > 0 && buildingRooms(b).every(r => roomDone(S, r));
// ---------- one house at a time ----------
// The town is restored in this order. A house is finished at level 3 with every room decorated; only then does the next one open.
// What you already built stays and works; a house that isn't open can't be upgraded or newly decorated (changing styles is always free).
export const HOUSE_ORDER = ['tavern', 'home1', 'forge', 'roost', 'home3', 'market', 'windmill', 'home2', 'temple', 'mill', 'tower', 'keep'];
export const houseDone = (S, id) => (S.plots[id] || 0) >= 3 && buildingDone(S, id);
export const openHouse = S => HOUSE_ORDER.find(id => !houseDone(S, id)) || null;            // null: the whole town is finished
export const houseOpen = (S, id) => !!S.free || openHouse(S) === id;                        // S.free: tests only
export const housesDone = S => HOUSE_ORDER.filter(id => houseDone(S, id)).length;
// progress of one house: 3 levels plus every decoration
export function houseSteps(S, id) {
  const rs = buildingRooms(id), spots = rs.reduce((a, r) => a + r.spots.length, 0), have = rs.reduce((a, r) => a + r.spots.filter(s => S.rooms?.[r.id]?.[s] != null).length, 0), lv = S.plots[id] || 0;
  return { lv, spots, have, rooms: rs.length, roomsDone: rs.filter(r => roomDone(S, r)).length, k: (lv + have) / (3 + spots) };
}
// buy a spot (or switch style for free if already bought). Returns {energy, roomDone, buildingDone} or null.
export function buySpot(S, room, spot, style) {
  S.rooms ||= {}; S.rooms[room.id] ||= {};
  const had = S.rooms[room.id][spot] != null;
  if (had) { S.rooms[room.id][spot] = style; return { energy: 0, switched: true }; }
  if (!roomOpen(S, room) || !houseOpen(S, room.b)) return null;
  const c = spotCost(room, spot); if (S.coins < c) return null;
  S.coins -= c; S.rooms[room.id][spot] = style;
  let energy = spotEnergy(room, spot), rd = false, bd = false;
  if (roomDone(S, room)) { rd = true; energy += roomBonus(room); if (buildingDone(S, room.b)) { bd = true; energy += 15 * buildingRooms(room.b).length; S.trophy['home_' + room.b] = 1; } }
  S.energy += energy;
  return { energy, roomDone: rd, buildingDone: bd };
}

// ---------- public places ----------
// Each finished house opens a public place next door. It is restored piece by piece, each piece in one of three styles.
// S.parks = { id: { piece: style } }. Places are extra: they never hold up the next house.
export const PLACES = {
  green: { n: 'Harbour Green', after: 'tavern', d: 'The old town garden, right by the square.', cost: 2400, pieces: { paths: 'Paths', centre: 'Fountain', trees: 'Trees', beds: 'Flower beds', benches: 'Benches', lamps: 'Lamps', fence: 'Fence and gate' } },
  pond: { n: 'Lily Pond', after: 'home1', d: "Fen's favourite spot for a quiet afternoon.", cost: 2400, pieces: { paths: 'Path', centre: 'Pond', bridge: 'Bridge', trees: 'Trees', benches: 'Benches', lamps: 'Lamps', fence: 'Fence and gate' } },
  play: { n: 'Ember Playground', after: 'forge', d: 'The smith promised the children a slide.', cost: 3000, pieces: { paths: 'Paths', centre: 'Slide tower', swings: 'Swings', seesaw: 'Seesaw', sand: 'Sandpit', trees: 'Trees', fence: 'Fence and gate' } },
  hill: { n: 'Skyview Hill', after: 'roost', d: 'The best place to watch the dragons fly.', cost: 3600, pieces: { paths: 'Paths', centre: 'Hill and steps', scope: 'Telescope', trees: 'Trees', benches: 'Benches', lamps: 'Lamps', fence: 'Fence and gate' } },
  market: { n: 'Flower Market', after: 'home3', d: 'Fresh flowers every morning.', cost: 3600, pieces: { paths: 'Paving', centre: 'Flower tower', stalls: 'Stalls', beds: 'Flower beds', benches: 'Benches', lamps: 'Lamps', fence: 'Fence and gate' } },
  band: { n: 'Bandstand', after: 'market', d: 'Where the town dances on Sundays.', cost: 4200, pieces: { paths: 'Paths', centre: 'Bandstand', seats: 'Seats', beds: 'Flower beds', trees: 'Trees', lamps: 'Lamps', fence: 'Fence and gate' } },
};
const PIECEW = { centre: 1.9, stalls: 1.4, scope: 1.3, bridge: 1.3 };
export const placeOpen = (S, id) => houseDone(S, PLACES[id].after);
export const pieceCost = (id, k) => { const c = PLACES[id], ks = Object.keys(c.pieces), t = ks.reduce((a, x) => a + (PIECEW[x] || 0.85), 0); return Math.round(c.cost * (PIECEW[k] || 0.85) / t / 10) * 10 };
export const pieceEnergy = (id, k) => Math.round(2 + pieceCost(id, k) / 150);
export const PLACE_BONUS = { energy: 25, gems: 5 };
export const placeHave = (S, id) => Object.keys(PLACES[id].pieces).filter(k => S.parks?.[id]?.[k] != null).length;
export const placeDone = (S, id) => placeHave(S, id) === Object.keys(PLACES[id].pieces).length;
export const nextPiece = (S, id) => Object.keys(PLACES[id].pieces).filter(k => S.parks?.[id]?.[k] == null).map(k => pieceCost(id, k)).sort((a, b) => a - b)[0] ?? null;
// restore a piece (or change its style for free). Returns { energy, gems, done } or null.
export function buyPiece(S, id, k, style) {
  if (!placeOpen(S, id)) return null; const own = S.parks?.[id]?.[k] != null, c = pieceCost(id, k); if (!own && S.coins < c) return null;
  ((S.parks ||= {})[id] ||= {})[k] = style; if (own) return { energy: 0, gems: 0, switched: true };
  S.coins -= c; const done = placeDone(S, id), energy = pieceEnergy(id, k) + (done ? PLACE_BONUS.energy : 0), gems = done ? PLACE_BONUS.gems : 0; S.energy += energy; S.gems += gems; return { energy, gems, done };
}
// ---------- the mayor ----------
// Everything restored counts for the town score; the score raises your rank, and every rank has a reward to collect once.
export const POINTS = { level: 2, spot: 1, piece: 2, house: 5, place: 6 };
export function townScore(S) {
  let n = 0; for (const p of PLOTS) n += (S.plots[p.id] || 0) * POINTS.level + (houseDone(S, p.id) ? POINTS.house : 0);
  for (const r of ROOMS) n += r.spots.filter(s => S.rooms?.[r.id]?.[s] != null).length * POINTS.spot;
  for (const id in PLACES) n += placeHave(S, id) * POINTS.piece + (placeDone(S, id) ? POINTS.place : 0); return n;
}
export const RANKS = [ // [score, name, reward]
  [0, 'Newcomer'], [15, 'Helping Hand', { coins: 150, energy: 15 }], [35, 'Caretaker', { coins: 250, gems: 5 }], [60, 'Town Builder', { coins: 350, energy: 25 }], [90, 'Councillor', { coins: 500, gems: 10 }],
  [130, 'Deputy Mayor', { coins: 700, energy: 35 }], [175, 'Mayor', { coins: 1000, gems: 20 }], [230, 'Beloved Mayor', { coins: 1200, energy: 50 }], [290, 'Grand Mayor', { coins: 1600, gems: 25 }], [350, 'Lord Mayor', { coins: 2000, energy: 60 }], [410, 'Legend of the Cove', { coins: 3000, gems: 50 }],
];
export const rankOf = S => { const n = townScore(S); let i = 0; while (i + 1 < RANKS.length && n >= RANKS[i + 1][0]) i++; return i };
export const rankReady = S => rankOf(S) > (S.mayor || 0);          // S.mayor: the last rank whose reward was collected
export function claimRank(S) { if (!rankReady(S)) return null; const i = S.mayor = (S.mayor || 0) + 1, [, n, w] = RANKS[i]; S.coins += w.coins || 0; S.energy += w.energy || 0; S.gems += w.gems || 0; return { i, n, ...w } }

// ---------- daily gifts and daily tasks ----------
// S.daily = { day, giftN (gifts opened so far), giftDay (day of the last one), tasks: [{ id, goal, have, got, k?, t? }], chest }
// Days are the phone's own calendar days. A missed day never resets the calendar: you carry on where you stopped.
export const dayKey = now => { const d = new Date(now); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const msToTomorrow = now => { const d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - now; };
export const TASK_E = 10, CHEST = { energy: 20, gems: 5 };
export const chestCoins = S => 50 + 20 * S.lvl;
// the gift for the nth opening (0-based): { energy, coins, gems, items: [board items], img, n }
export function dailyGift(S, n) {
  const day = n % 7, week = Math.floor(n / 7), roost = (S.plots.roost || 0) > 0;
  switch (day) {
    case 0: return { n: '30 energy', energy: 30, img: 'bolt2' };
    case 1: { const c = 100 + 40 * S.lvl; return { n: c + ' coins', coins: c, img: 'coins_2' }; }
    case 2: return { n: '2 storm jars', items: [{ k: 'bolt', t: 2 }, { k: 'bolt', t: 2 }], img: 'bolt3' };
    case 3: return { n: '10 gems', gems: 10, img: 'Gems_Pile_Small' };
    case 4: return { n: '50 energy', energy: 50, img: 'bolt4' };
    case 5: return { n: '2 gold bars', items: [{ k: 'coin', t: 4 }, { k: 'coin', t: 4 }], img: 'bars_1' };
    default: { const g = 20 + 5 * Math.min(week, 4), b = BREEDS[week % 3];
      return { n: roost ? `Dragon egg, ${g} gems, 60 energy` : `Treasure chest, ${g} gems, 60 energy`, energy: 60, gems: g, items: [roost ? { k: b, t: 1 } : { k: 'coin', t: 5 }], img: roost ? `dr_${b}_1` : 'chest', big: 1 }; }
  }
}
export const giftReady = S => !!S.daily && S.daily.giftDay < S.daily.day;
export function claimGift(S) {
  if (!giftReady(S)) return null;
  const g = dailyGift(S, S.daily.giftN); S.daily.giftN++; S.daily.giftDay = S.daily.day;
  S.energy += g.energy || 0; S.coins += g.coins || 0; S.gems += g.gems || 0; (g.items || []).forEach(c => S.gifts.push({ ...c })); return g;
}
// what each task counts, and when it may be picked. ctx.animals = animals living in town.
const TASKS = {
  serve: { goal: (S, r) => 3 + Math.floor(r * 3), n: t => `Serve ${t.goal} orders` },
  merge: { goal: (S, r) => 25 + 5 * Math.floor(r * 4), n: t => `Merge ${t.goal} times` },
  tap: { goal: (S, r) => 30 + 10 * Math.floor(r * 3), n: t => `Use generators ${t.goal} times` },
  burn: { goal: (S, r) => 4 + Math.floor(r * 3), n: t => `Burn ${t.goal} items in the hearth fire` },
  collect: { goal: (S, r) => 3 + Math.floor(r * 3), n: t => `Collect ${t.goal} coin, gem or energy items` },
  make: { goal: () => 2, n: t => `Make ${t.goal} × ${CH[t.k].names[t.t]}` },
  deco: { goal: () => 1, n: () => 'Decorate a room or a public place', ok: S => { const c = cheapestSpot(S); return c != null && c <= Math.max(S.coins, 250 + 60 * S.lvl); } },
  hello: { goal: () => 3, n: t => `Say hello to ${t.goal} villagers in town` },
  pet: { goal: () => 3, n: t => `Pet the animals ${t.goal} times`, ok: (S, ctx) => (ctx.animals || 0) > 0 },
};
export const taskText = t => TASKS[t.id].n(t);
export function cheapestSpot(S) {
  let m = null; for (const r of ROOMS) if (houseOpen(S, r.b) && roomOpen(S, r)) for (const s of r.spots) if (S.rooms?.[r.id]?.[s] == null) { const c = spotCost(r, s); if (m == null || c < m) m = c; } return m;
}
export function newTasks(S, ctx = {}, rnd = Math.random, prev = []) {
  const pick = pool => { let p = pool.filter(id => !TASKS[id].ok || TASKS[id].ok(S, ctx)); const q = p.filter(id => !prev.includes(id)); if (q.length) p = q; return p[Math.floor(rnd() * p.length)]; };
  return ['serve', pick(['merge', 'tap', 'burn', 'collect']), pick(['deco', 'hello', 'pet', 'make'])].map(id => {
    const t = { id, goal: TASKS[id].goal(S, rnd()), have: 0, got: 0 };
    if (id === 'make') { const pool = ORDER_CHAINS.filter(k => S.unl[k]); t.k = pool[Math.floor(rnd() * pool.length)]; t.t = Math.min(maxTier(t.k), 5, 2 + Math.floor(S.lvl / 4)); }
    return t;
  });
}
// Call often: starts a new day when the date changes. Rewards you forgot to collect yesterday are paid out.
// Returns null, or { paid } when a new day started.
export function rollDaily(S, now, ctx = {}, rnd = Math.random) {
  const day = dayKey(now), d = S.daily;
  if (!d) { S.daily = { day, giftN: 0, giftDay: day - 1, tasks: newTasks(S, ctx, rnd), chest: 0 }; return { paid: 0 }; }
  if (d.day - day > 1) { d.day = day; d.giftDay = Math.min(d.giftDay, day); return null; }   // the phone's clock had been far ahead
  if (day <= d.day) return null;                                                          // same day, or the clock went back a little
  let paid = 0; for (const t of d.tasks) if (t.have >= t.goal && !t.got) paid += TASK_E;
  S.energy += paid; const prev = d.tasks.map(t => t.id);
  d.day = day; d.tasks = newTasks(S, ctx, rnd, prev); d.chest = 0; return { paid };
}
// something happened: count it. Returns the tasks that were just finished.
export function dailyHit(S, id, n = 1, k, t) {
  const out = []; for (const x of S.daily?.tasks || []) if (x.id === id && x.have < x.goal && (id !== 'make' || (x.k === k && x.t === t))) { x.have = Math.min(x.goal, x.have + n); if (x.have >= x.goal) out.push(x); } return out;
}
export const taskReady = t => t.have >= t.goal && !t.got;
export function claimTask(S, i) { const t = S.daily.tasks[i]; if (!t || !taskReady(t)) return 0; t.got = 1; S.energy += TASK_E; return TASK_E; }
export const chestReady = S => !!S.daily && !S.daily.chest && S.daily.tasks.every(t => t.got);
export function claimChest(S) { if (!chestReady(S)) return null; const c = { ...CHEST, coins: chestCoins(S) }; S.daily.chest = 1; S.energy += c.energy; S.gems += c.gems; S.coins += c.coins; return c; }
export const dailyWaiting = S => !!S.daily && (giftReady(S) || S.daily.tasks.some(taskReady) || chestReady(S));
