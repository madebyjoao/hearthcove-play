// Houses built from the Medieval Village MegaKit (Quaternius, CC0).
// Kit units: a wall module is 2 wide, 3 tall (a storey); a floor tile is 2x2.
// A wall's outside faces +z, its outside face sits at local z=0.09, its inside at z=-0.31.
// The same spec builds the house in town (scaled down) and the dollhouse inside (scaled up), so they match.

const WALLS = {
  plaster: { P: 'Wall_Plaster_Straight', G: 'Wall_Plaster_WoodGrid', W: 'Wall_Plaster_Window_Wide_Round', w: 'Wall_Plaster_Window_Thin_Round', F: 'Wall_Plaster_Window_Wide_Flat', D: 'Wall_Plaster_Door_Round' },
  brick: { P: 'Wall_UnevenBrick_Straight', G: 'Wall_UnevenBrick_Straight', W: 'Wall_UnevenBrick_Window_Wide_Round', w: 'Wall_UnevenBrick_Window_Thin_Round', F: 'Wall_UnevenBrick_Window_Wide_Flat', D: 'Wall_UnevenBrick_Door_Round' },
};
const INSERT = { W: 'Window_Wide_Round1', w: 'Window_Thin_Round1', F: 'Window_Wide_Flat1', D: 'Door_1_Round' };
export const STOREY = 3;

// Turn a side ('front' +z, 'back' -z, 'left' -x, 'right' +x) into a rotation and a place for module k.
function sidePose(b, side, k, y) {
  const { x0, z0, w, d } = b;
  switch (side) {
    case 'front': return { x: x0 + 1 + 2 * k, z: z0 + d - 0.09, ry: 0, y };
    case 'back': return { x: x0 + w - 1 - 2 * k, z: z0 + 0.09, ry: Math.PI, y };
    case 'left': return { x: x0 + 0.09, z: z0 + 1 + 2 * k, ry: -Math.PI / 2, y };
    case 'right': return { x: x0 + w - 0.09, z: z0 + d - 1 - 2 * k, ry: Math.PI / 2, y };
  }
}

// spec: { blocks: [{ x0, z0, w, d, roof: 'z'|'x'|null, chimney: [dx, dz],
//          storeys: [{ room, mat: 'plaster'|'brick', floor: kit floor name, sides: { front: 'WDW', back, left, right } }] }] }
// Side strings list wall modules left to right as seen from outside: P plain, G timber grid, W wide window,
// w thin window, F flat window, D door, '-' open (shared with the next block).
// get(name) returns a fresh clone of a kit model. Parts are tagged in userData for the dollhouse:
//   part: 'wall' | 'insert' | 'floor' | 'corner' | 'roof', room, storey, side
export function buildHouse(THREE, spec, get) {
  const g = new THREE.Group();
  const add = (name, p, tag) => {
    const o = get(name); if (!o) return null;
    o.position.set(p.x, p.y || 0, p.z); o.rotation.y = p.ry || 0; o.userData = { ...tag }; g.add(o); return o;
  };
  for (const b of spec.blocks) {
    const nx = b.w / 2, nz = b.d / 2;
    b.storeys.forEach((st, s) => {
      const y = s * STOREY, mat = st.mat || 'plaster', room = st.room;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
        add(st.floor || (s ? 'Floor_WoodDark' : 'Floor_Brick'), { x: b.x0 + 1 + 2 * i, z: b.z0 + 1 + 2 * j, y: y + 0.02 }, { part: 'floor', room, storey: s });
      for (const side of ['front', 'back', 'left', 'right']) {
        const n = side === 'front' || side === 'back' ? nx : nz;
        const row = st.sides?.[side] || ''.padEnd(n, s ? 'G' : 'P');
        for (let k = 0; k < n; k++) {
          const c = row[k] || 'P'; if (c === '-') continue;
          const p = sidePose(b, side, k, y), tag = { part: 'wall', room, storey: s, side };
          add(WALLS[mat][c] || WALLS[mat].P, p, tag);
          if (INSERT[c]) {
            const ins = add(INSERT[c], p, { ...tag, part: 'insert' });
            if (c === 'D' && ins) ins.translateX(-0.51);
          }
        }
      }
      for (const [cx, cz] of [[b.x0, b.z0], [b.x0 + b.w, b.z0], [b.x0, b.z0 + b.d], [b.x0 + b.w, b.z0 + b.d]])
        add('Corner_Exterior_Wood', { x: cx, z: cz, y }, { part: 'corner', room, storey: s });
    });
    if (b.roof) {
      const top = b.storeys.length * STOREY, cx = b.x0 + b.w / 2, cz = b.z0 + b.d / 2;
      const along = b.roof, span = along === 'z' ? b.w : b.d, len = along === 'z' ? b.d : b.w;
      const r = add(`Roof_RoundTiles_${span}x${len}`, { x: 0, z: 0, y: top }, { part: 'roof' });
      if (r) {
        if (along === 'x') r.rotation.y = Math.PI / 2;
        r.updateMatrixWorld(true);
        const bb = new THREE.Box3().setFromObject(r);
        r.position.x += cx - (bb.min.x + bb.max.x) / 2; r.position.z += cz - (bb.min.z + bb.max.z) / 2;
      }
      const ends = along === 'z' ? [[cx, b.z0 + b.d - 0.09, 0], [cx, b.z0 + 0.09, Math.PI]] : [[b.x0 + b.w - 0.09, cz, Math.PI / 2], [b.x0 + 0.09, cz, -Math.PI / 2]];
      for (const [x, z, ry] of ends) add(`Roof_Front_Brick${span}`, { x, z, y: top, ry }, { part: 'roof' });
      if (b.chimney) add('Prop_Chimney', { x: cx + b.chimney[0], z: cz + b.chimney[1], y: top + 1 }, { part: 'roof' });
    }
  }
  return g;
}

// ---- the houses ----
// Each block that holds a room is 6x6 (3x3 modules); room ids match rules.js ROOMS.
export const HOUSES = {
  tavern: {
    blocks: [
      { x0: -6, z0: -3, w: 6, d: 6, roof: 'x', chimney: [-1.6, -1.2],
        storeys: [{ room: 'inn_common', mat: 'brick', floor: 'Floor_WoodDark', sides: { front: 'WDW', left: 'WPW', back: 'PWP', right: '---' } },
                  { room: 'inn_guest', mat: 'plaster', sides: { front: 'GWG', left: 'GwG', back: 'GWG', right: 'GWG' } }] },
      { x0: 0, z0: -3, w: 6, d: 6, roof: 'z', chimney: [1.2, -1.2],
        storeys: [{ room: 'inn_kitchen', mat: 'plaster', floor: 'Floor_Brick', sides: { front: 'FPF', right: 'WPP', back: 'PwP', left: '---' } }] },
    ],
  },
};
