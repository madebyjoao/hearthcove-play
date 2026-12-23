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

// Town plots. Restoring (level 1) and upgrading (2) give a level 1 generator; level 3 gives a level 2.
export const PLOTS = [
  { id: 'tavern', m: 'b_tavern', q: 2, r: -3, n: 'The Drowsy Kraken', d: 'The inn where sailors swap tall tales.', cost: [0, 400, 1200], gen: 'hearth', start: 1 },
  { id: 'home1', m: 'b_home_A', q: -2, r: 4, n: "Fisher's Cottage", d: "Fen's little home by the water.", cost: [150, 500, 1400], gen: 'sea' },
  { id: 'forge', m: 'b_blacksmith', q: 4, r: -2, n: 'Ironbark Forge', d: 'Its fire went out in the storm.', cost: [300, 800, 2000], gen: 'forge' },
  { id: 'market', m: 'b_market', q: -3, r: -1, n: 'Harbour Market', d: 'Stalls for fish, spice and trinkets.', cost: [450, 1000, 2400], gen: 'coin' },
  { id: 'windmill', m: 'b_windmill', q: -7, r: 1, n: 'Old Windmill', d: 'Grinds the flour for the whole cove.', cost: [600, 1300, 3000], gen: 'bake' },
  { id: 'temple', m: 'b_church', q: -2, r: -5, n: 'Temple of the Tide', d: 'The bell that calls the boats home.', cost: [800, 1600, 3600], gen: 'lamp' },
  { id: 'home2', m: 'b_home_B', q: 3, r: 2, n: "Weaver's House", d: 'Sails, nets and warm wool.', cost: [700, 1500, 3400], gen: 'cloth' },
  { id: 'mill', m: 'b_lumbermill', q: -6, r: 5, n: 'Sawmill', d: 'Planks for every repair in town.', cost: [900, 1800, 4000], gen: 'wood' },
  { id: 'home3', m: 'b_home_A', q: 1, r: 6, n: 'Harbour Cottage', d: 'Empty since the storm. Gives energy and gems.', cost: [500, 1200, 2600] },
  { id: 'tower', m: 'b_tower_A', q: 7, r: -1, n: 'Stargazer Tower', d: "Mirel's tower. Something glows inside.", cost: [1500, 3000, 6000], gen: 'alch', need: 5 },
  { id: 'roost', m: 'b_tower_B', q: 7, r: -5, n: 'Dragon Roost', d: 'Dragons nest here and help the town. Each level adds a nest.', cost: [600, 1800, 4000], dragon: 'ember', need: 3 },
  { id: 'keep', m: 'b_castle', q: 4, r: -7, n: 'Hearthcove Keep', d: 'The old keep on the hill. Its vault holds gems.', cost: [3000, 6000, 12000], gen: 'gem', need: 8 },
];
export const plotGifts = (p, lv) => p.gen ? [{ g: p.gen, l: lv === 3 ? 2 : 1 }] : p.dragon ? [{ k: BREEDS[lv - 1], t: 1 }, { k: BREEDS[lv - 1], t: 1 }] : [{ k: 'bolt', t: Math.min(3, lv) }, { k: 'gem', t: lv }];
export const PLOT_XP = 15;

export const VIL = [
  { id: 'v_Barbarian', n: 'Bram, innkeeper' }, { id: 'v_Knight', n: 'Sir Aldo' },
  { id: 'v_Mage', n: 'Mirel the sage' }, { id: 'v_Rogue_Hooded', n: 'Fen the fisher' },
];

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
    disc: { hearth: 1, coin: 1, bolt: 0 }, unl: { hearth: 1, coin: 1 }, roost: [], trophy: {}, emberAcc: 0, tideAcc: 0, tideAt: now, rooms: {},
    plots: Object.fromEntries(PLOTS.map(p => [p.id, p.start || 0])),
  };
}

// v0.1 saves: keep coins, gems, level, xp and the town; new board, plus the generators the town has earned.
export function migrate(s, now = Date.now()) {
  if (s && s.v === SAVE_V) {
    // fields added in 0.3
    s.roost ||= []; s.trophy ||= {}; s.emberAcc ||= 0; s.tideAcc ||= 0; s.tideAt ||= now;
    s.rooms ||= {};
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

// what dropping a on b does: 'merge' | 'gen' | 'unseal' | 'swap' | null
export function mergeKind(a, b) {
  if (!a || !b || a.s) return null;
  if (a.g && b.g && a.g === b.g && (a.l || 1) === (b.l || 1) && (a.l || 1) < GEN_MAX) return 'gen';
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
  const v = VIL[S.oid % VIL.length]; S.oid++;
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
  return { id: S.oid, v: v.id, n: v.n, wants, egg, coins: Math.round(V * 20 + 20), xp: Math.ceil(V / 2) + 2, e: Math.max(1, Math.round(V * 0.4)) };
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
];
export const SPOT_NAMES = { floor: 'Floor', walls: 'Walls', bar: 'Bar counter', tables: 'Tables', fire: 'Fireplace', light: 'Lighting', corner: 'Cosy corner',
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
// buy a spot (or switch style for free if already bought). Returns {energy, roomDone, buildingDone} or null.
export function buySpot(S, room, spot, style) {
  S.rooms ||= {}; S.rooms[room.id] ||= {};
  const had = S.rooms[room.id][spot] != null;
  if (had) { S.rooms[room.id][spot] = style; return { energy: 0, switched: true }; }
  if (!roomOpen(S, room)) return null;
  const c = spotCost(room, spot); if (S.coins < c) return null;
  S.coins -= c; S.rooms[room.id][spot] = style;
  let energy = spotEnergy(room, spot), rd = false, bd = false;
  if (roomDone(S, room)) { rd = true; energy += roomBonus(room); if (buildingDone(S, room.b)) { bd = true; energy += 15 * buildingRooms(room.b).length; S.trophy['home_' + room.b] = 1; } }
  S.energy += energy;
  return { energy, roomDone: rd, buildingDone: bd };
}
