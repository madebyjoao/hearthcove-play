// Buildings made from the Medieval Village MegaKit and Fantasy Props MegaKit (Quaternius, CC0).
// Kit units: a wall module is 2 wide, 3 tall (a storey); a floor tile is 2x2.
// A wall's outside faces +z, its outside face sits at local z=0.09, its inside at z=-0.31.
// The same spec builds the building in town (scaled down) and the dollhouse inside (scaled up), so they match.

const WALLS = {
  plaster: { P: 'Wall_Plaster_Straight', G: 'Wall_Plaster_WoodGrid', W: 'Wall_Plaster_Window_Wide_Round', w: 'Wall_Plaster_Window_Thin_Round', F: 'Wall_Plaster_Window_Wide_Flat', D: 'Wall_Plaster_Door_Round' },
  brick: { P: 'Wall_UnevenBrick_Straight', G: 'Wall_UnevenBrick_Straight', W: 'Wall_UnevenBrick_Window_Wide_Round', w: 'Wall_UnevenBrick_Window_Thin_Round', F: 'Wall_UnevenBrick_Window_Wide_Flat', D: 'Wall_UnevenBrick_Door_Round' },
};
const SAME = { S: 'W', T: 'F', t: 'w', E: 'D', A: 'D' };           // S, T, t = the same window with open shutters; E = big door; A = open arch
const INSERT = { W: 'Window_Wide_Round1', w: 'Window_Thin_Round1', F: 'Window_Wide_Flat1', D: 'Door_1_Round', E: 'Door_8_Round' };
const SHUT = { S: 'WindowShutters_Wide_Round_Open', T: 'WindowShutters_Wide_Flat_Open', t: 'WindowShutters_Thin_Round_Open' };
export const STOREY = 3;
const P2 = Math.PI / 2;
const at = (min, lv) => Array.isArray(min) ? lv >= min[0] && lv <= min[1] : lv >= min;

function sidePose(b, d, side, k, y) {
  const { x0, z0, w } = b;
  switch (side) {
    case 'front': return { x: x0 + 1 + 2 * k, z: z0 + d - 0.09, ry: 0, y };
    case 'back': return { x: x0 + w - 1 - 2 * k, z: z0 + 0.09, ry: Math.PI, y };
    case 'left': return { x: x0 + 0.09, z: z0 + 1 + 2 * k, ry: -Math.PI / 2, y };
    case 'right': return { x: x0 + w - 0.09, z: z0 + d - 1 - 2 * k, ry: Math.PI / 2, y };
  }
}

// ---- colours: roofs in several colours, brighter plaster and wood, windows with a warm glow ----
const ROOFS = { red: null, blue: [70, 122, 190], teal: [52, 150, 146], purple: [118, 88, 178], slate: [104, 118, 138], green: [92, 148, 82], gold: [222, 170, 74] };
export function makeStyler(THREE) {
  const cache = new Map(), roofTex = new Map();
  const recolour = (map, rgb) => {
    const img = map.image, n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'); c.drawImage(img, 0, 0, n, n); const d = c.getImageData(0, 0, n, n), q = d.data;
    let sum = 0; for (let i = 0; i < q.length; i += 16) sum += Math.max(q[i], q[i + 1]); const avg = sum / (q.length / 16);
    for (let i = 0; i < q.length; i += 4) { const l = Math.max(q[i], q[i + 1]) / avg; for (let k = 0; k < 3; k++) q[i + k] = Math.min(255, rgb[k] * l) }
    c.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  return (m, look = {}) => {
    const roof = look.roof || 'red', plaster = look.plaster || 'cream';
    const isRoof = m.name === 'MI_RoundTiles', isPl = m.name === 'MI_Plaster';
    const k = m.uuid + (isRoof ? roof : isPl ? plaster : ''); if (cache.has(k)) return cache.get(k);
    const c = m.clone(); c.name = m.name; c.vertexColors = /_Vertex|Banner|Page_Empty/.test(m.name) && m.vertexColors;   // painted props keep their colours, the rest only used them for shading c.metalness = Math.min(c.metalness ?? 0, 0.25); c.side = m.name === 'MI_VineLeaf' || /Leaf|Vine/.test(m.name) ? THREE.DoubleSide : c.side;
    if (isRoof) { if (ROOFS[roof]) { if (!roofTex.has(roof)) roofTex.set(roof, recolour(m.map, ROOFS[roof])); c.map = roofTex.get(roof); c.color.setRGB(1.25, 1.25, 1.25) } else c.color.setRGB(1.5, 1.35, 1.3) }
    else if (isPl) c.color.setRGB(...({ cream: [1.75, 1.6, 1.38], white: [1.95, 1.92, 1.88], blue: [1.3, 1.6, 1.95], rose: [1.95, 1.5, 1.38], sage: [1.45, 1.7, 1.35], stone: [1.4, 1.38, 1.4] })[plaster]);
    else if (/WindowGlass/.test(m.name)) { c.emissive = new THREE.Color(0xffb347); c.emissiveIntensity = 0.55; c.color.set(0xffdf9e); c.transparent = false; c.opacity = 1; c.roughness = 0.5 }
    else if (/Vine/.test(m.name)) c.color.set(0x6aa63e);
    else if (/Leaves_(Normal|Twisted)/.test(m.name)) c.color.setRGB(3.1, 3.5, 2);
    else if (/Leaves_Pine/.test(m.name)) c.color.setRGB(2.1, 2.7, 2);
    else if (/Leaves/.test(m.name)) c.color.setRGB(1.5, 1.6, 1.2);
    else if (/UnevenBrick/.test(m.name)) c.color.setRGB(1.6, 1.55, 1.5);
    else if (/WoodTrim/.test(m.name)) c.color.setRGB(1.35, 1.3, 1.25);
    else if (c.vertexColors) c.color.multiplyScalar(2.1);
    else if (c.map) c.color.multiplyScalar(1.45);
    cache.set(k, c); return c;
  };
}

// Join every mesh of a still object into a few meshes, one per material (phones draw it many times faster).
const flatC = new Map();
const flatOf = (THREE, m) => { if (m.map || m.transparent || (m.emissiveIntensity > 0 && m.emissive && m.emissive.getHex()) || !m.isMeshStandardMaterial) return null; const k = m.side; if (!flatC.has(k)) flatC.set(k, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: k })); return flatC.get(k) };
export function mergeStatic(THREE, root, name = '') {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible) return; const m0 = [].concat(o.material)[0], m = flatOf(THREE, m0) || m0; if (!by.has(m)) by.set(m, []); by.get(m).push(o) });
  const g = new THREE.Group(); g.name = name;
  for (const [m, list] of by) {
    let nv = 0, ni = 0; for (const o of list) { const p = o.geometry.attributes.position; nv += p.count; ni += o.geometry.index ? o.geometry.index.count : p.count }
    const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), CL = m.vertexColors ? new Float32Array(nv * 3) : null; let a = 0, b = 0;
    for (const o of list) {
      const G = o.geometry, p = G.attributes.position, n = G.attributes.normal, u = G.attributes.uv; M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M); const flip = M.determinant() < 0;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(M); P[(a + i) * 3] = v.x; P[(a + i) * 3 + 1] = v.y; P[(a + i) * 3 + 2] = v.z;
        if (n) { v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); Nn[(a + i) * 3] = v.x; Nn[(a + i) * 3 + 1] = v.y; Nn[(a + i) * 3 + 2] = v.z }
        if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i) }
      }
      if (CL) { const m1 = [].concat(o.material)[0], c = m1 === m ? { r: 1, g: 1, b: 1 } : m1.color, vc = m1.vertexColors && G.attributes.color; for (let i = 0; i < p.count; i++) { CL[(a + i) * 3] = c.r * (vc ? vc.getX(i) : 1); CL[(a + i) * 3 + 1] = c.g * (vc ? vc.getY(i) : 1); CL[(a + i) * 3 + 2] = c.b * (vc ? vc.getZ(i) : 1) } }
      const cnt = G.index ? G.index.count : p.count, ix = i => a + (G.index ? G.index.getX(i) : i);
      for (let i = 0; i < cnt; i += 3) { I[b++] = ix(i); I[b++] = ix(flip ? i + 2 : i + 1); I[b++] = ix(flip ? i + 1 : i + 2) }
      a += p.count;
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (CL) G.setAttribute('color', new THREE.BufferAttribute(CL, 3)); G.setIndex(new THREE.BufferAttribute(I, 1));
    const o = new THREE.Mesh(G, m); o.castShadow = list[0].castShadow; o.receiveShadow = list[0].receiveShadow; g.add(o);
  }
  return g;
}

// spec: { look: {roof, plaster}, blocks: [{ x0, z0, w, d, roof: 'z'|'x'|'tower'|'flat', chimney: [dx, dz],
//          storeys: [{ room, min, mat: 'plaster'|'brick', d (deeper upper floor), floor, sides: { front: 'WDW', back, left, right } }] }],
//          extras: [[name, x, y, z, ry, scale, min]], signs: [[text, x, y, z, w, bg, fg]], make: [[fn, ...args]] }
// Side strings list wall modules left to right as seen from outside: P plain, G timber grid, W wide window,
// w thin window, F flat window, D door, '-' open (shared with the next block); see SAME for the variants.
// lv = how much of it is built (storeys, blocks and extras with min > lv are left out).
// Parts are tagged in userData: part 'wall' | 'insert' | 'floor' | 'corner' | 'roof' | 'extra', room, storey, side.
export function buildHouse(THREE, spec, get, lv = 3, style = null) {
  const g = new THREE.Group(), look = spec.look || {};
  const paint = o => { o.traverse(m => { if (m.isMesh) { if (style) m.material = Array.isArray(m.material) ? m.material.map(x => style(x, look)) : style(m.material, look); m.castShadow = m.receiveShadow = true } }); return o };
  const add = (name, p, tag) => {
    const o = get(name); if (!o) return null; paint(o);
    o.position.set(p.x, p.y || 0, p.z); o.rotation.y = p.ry || 0; if (p.s) Array.isArray(p.s) ? o.scale.set(...p.s) : o.scale.setScalar(p.s); o.userData = { ...tag }; g.add(o); return o;
  };
  for (const b of spec.blocks) {
    const st0 = b.storeys.filter(s => (s.min || 1) <= lv); if (!st0.length) continue;
    const nx = b.w / 2; let topD = b.d;
    st0.forEach((st, s) => {
      const d = st.d || b.d, nz = d / 2, y = s * STOREY, mat = st.mat || 'plaster', room = st.room; topD = d;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
        add(st.floor || (s ? 'Floor_WoodDark' : 'Floor_Brick'), { x: b.x0 + 1 + 2 * i, z: b.z0 + 1 + 2 * j, y: y + 0.02 }, { part: 'floor', room, storey: s });
      if (s && d > (st0[s - 1].d || b.d)) for (let i = 0; i <= nx; i++) add('Prop_Support', { x: Math.min(b.x0 + b.w - 0.15, Math.max(b.x0 + 0.15, b.x0 + 2 * i)), z: b.z0 + (st0[s - 1].d || b.d), y: y - 3 }, { part: 'extra', storey: s - 1, front: 1, support: 1 });
      for (const side of ['front', 'back', 'left', 'right']) {
        const n = side === 'front' || side === 'back' ? nx : nz;
        const row = st.sides?.[side] || ''.padEnd(n, s ? 'G' : 'P');
        for (let k = 0; k < n; k++) {
          const c = row[k] || 'P'; if (c === '-') continue;
          const p = sidePose(b, d, side, k, y), tag = { part: 'wall', room, storey: s, side }, base = SAME[c] || c;
          add(WALLS[mat][base] || WALLS[mat].P, p, tag);
          const ins = INSERT[c] || (c !== 'A' && INSERT[base]);
          if (ins) { const o = add(ins, p, { ...tag, part: 'insert' }); if (base === 'D' && o) o.translateX(-0.51) }
          if (SHUT[c]) add(SHUT[c], p, { ...tag, part: 'insert' });
        }
      }
      for (const [cx, cz] of [[b.x0, b.z0], [b.x0 + b.w, b.z0], [b.x0, b.z0 + d], [b.x0 + b.w, b.z0 + d]])
        add('Corner_Exterior_Wood', { x: cx, z: cz, y }, { part: 'corner', room, storey: s });
    });
    if (!b.roof) continue;
    const top = st0.length * STOREY, cx = b.x0 + b.w / 2, cz = b.z0 + topD / 2, R = { part: 'roof' };
    if (b.roof === 'tower') { const k = b.w / 4; add('Roof_Tower_RoundTiles', { x: cx, z: cz, y: top, s: [k, k * (b.roofH || 1), k] }, R) }
    else if (b.roof === 'flat') {
      for (let i = 0; i < nx; i++) for (let j = 0; j < topD / 2; j++) add('Floor_UnevenBrick', { x: b.x0 + 1 + 2 * i, z: b.z0 + 1 + 2 * j, y: top + 0.05 }, R);
      for (const side of ['front', 'back', 'left', 'right']) { const n = side === 'front' || side === 'back' ? nx : topD / 2;
        for (let k = 0; k < n; k++) { const p = sidePose(b, topD, side, k, top); add('Wall_UnevenBrick_Straight', { ...p, s: [1, 0.2, 1] }, R);
          for (const dx of [-0.5, 0.5]) { const m = add('Wall_UnevenBrick_Straight', { ...p, y: top + 0.6, s: [0.26, 0.24, 1] }, R); if (m) m.translateX(dx) } } }
    } else {
      const along = b.roof, span = along === 'z' ? b.w : topD, len = along === 'z' ? topD : b.w;
      const r = add(`Roof_RoundTiles_${span}x${len}`, { x: 0, z: 0, y: top }, R);
      if (r) {
        if (along === 'x') r.rotation.y = Math.PI / 2;
        r.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(r);
        r.position.x += cx - (bb.min.x + bb.max.x) / 2; r.position.z += cz - (bb.min.z + bb.max.z) / 2;
      }
      const ends = along === 'z' ? [[cx, b.z0 + topD - 0.09, 0], [cx, b.z0 + 0.09, Math.PI]] : [[b.x0 + b.w - 0.09, cz, Math.PI / 2], [b.x0 + 0.09, cz, -Math.PI / 2]];
      for (const [x, z, ry] of ends) add(`Roof_Front_Brick${span}`, { x, z, y: top, ry }, R);
      // roof windows on the slope that faces you (ridge along x)
      if (along === 'x') for (const dx of b.dormers || []) {
        const zf = b.z0 + topD - span / 2 * 0.24; add('Roof_Dormer_RoundTile', { x: cx + dx, z: zf - 1.9, y: top + 0.62, ry: -Math.PI / 2 }, R);
        add('Window_Thin_Round1', { x: cx + dx, z: zf - 0.12, y: top + 0.0, s: 0.86 }, R);
      }
    }
    if (b.chimney) { const [dx, dz, up = 1] = b.chimney; for (let k = 0; k < up; k++) add('Prop_Chimney', { x: cx + dx, z: cz + dz, y: top + 0.6 + k * 2.4 }, R) }
  }
  for (const [n, x, y, z, ry = 0, s, min = 1] of spec.extras || []) if (at(min, lv)) add(n, { x, y, z, ry, s }, { part: 'extra', storey: Math.floor((y + 0.4) / STOREY), front: z > 2.5 ? 1 : 0 });
  for (const [fn, min, ...a] of spec.make || []) if (at(min, lv)) { const o = MAKE[fn](THREE, get, ...a); if (o) { paint2(o); o.userData = { part: 'extra', storey: Math.floor((o.position.y + 0.4) / STOREY), front: 1, ...o.userData }; g.add(o) } }
  return g;
}
const paint2 = o => o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true });

// pieces built in code
const grp = (THREE, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); return g };
const box = (THREE, g, a, b, c, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); g.add(o); return o };
const matC = new Map();
const mat = (THREE, c, o = {}) => { const k = c + JSON.stringify(o); if (!matC.has(k)) matC.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o })); return matC.get(k) };
const signC = new Map();
const MAKE = {
  sign(THREE, get, text, x, y, z, w = 4, bg = '#6b3f22', fg = '#ffe2a0', ry = 0) {
    const k = text + bg; if (!signC.has(k)) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 224; const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, 1024, 224); c.strokeStyle = fg; c.lineWidth = 12; c.strokeRect(16, 16, 992, 192);
      c.fillStyle = fg; let fs = 130; const f = () => c.font = fs + 'px "Lilita One", Nunito, sans-serif'; f(); while (c.measureText(text).width > 920) { fs -= 6; f() } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 512, 120);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; signC.set(k, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })) }
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; const h = w * 0.22;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.14), mat(THREE, 0x4a2c18)); g.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signC.get(k)); f.position.z = 0.08; g.add(f); return g;
  },
  // a balcony n modules wide centred at x, on the wall face z, floor at y
  balcony(THREE, get, x, y, z, n = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); const wd = mat(THREE, 0x6e4526), lt = mat(THREE, 0x8d5c34), w = 2 * n;
    const bx = (a, b, c, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(px, py, pz); g.add(o); return o };
    bx(w + 0.2, 0.16, 1.5, lt, 0, 0, 0.75); bx(w + 0.24, 0.14, 0.14, wd, 0, 1.05, 1.42); bx(w + 0.24, 0.1, 0.1, wd, 0, 0.35, 1.42);
    for (const s of [-1, 1]) { bx(0.14, 0.14, 1.45, wd, s * (w / 2 + 0.03), 1.05, 0.72); bx(0.1, 0.1, 1.45, wd, s * (w / 2 + 0.03), 0.35, 0.72); bx(0.18, 1.3, 0.18, wd, s * (w / 2 + 0.03), 0.6, 1.42);
      const br = bx(0.16, 1.7, 0.16, wd, s * (w / 2 - 0.1), -0.72, 0.6); br.rotation.x = 0.82 }
    for (let k = 1; k < n * 5; k++) bx(0.07, 0.7, 0.07, lt, -w / 2 + k * w / (n * 5), 0.7, 1.42);
    const fl = [0xff7aa8, 0xffd24a, 0xffffff, 0xff9a5a]; for (let k = 0; k < n * 6; k++) { const px = -w / 2 + 0.2 + k * (w - 0.4) / (n * 6 - 1); const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(THREE, 0x4f9a3c)); l.position.set(px, 0.98, 1.56); g.add(l); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), mat(THREE, fl[k % 4])); f.position.set(px + 0.05, 1.12, 1.64); g.add(f) }
    bx(w, 0.24, 0.3, wd, 0, 0.82, 1.56); return g;
  },
  // striped awning over a shop front
  awning(THREE, get, x, y, z, w, a = 0xc8402f, b = 0xfff1da, d = 1.7) {
    const g = new THREE.Group(); g.position.set(x, y, z); const n = Math.round(w / 0.5);
    for (let k = 0; k < n; k++) { const m = mat(THREE, k % 2 ? a : b, { side: THREE.DoubleSide }), px = -w / 2 + (k + 0.5) * w / n; const s = new THREE.Mesh(new THREE.BoxGeometry(w / n, 0.06, d), m); s.position.set(px, -0.3, d / 2 - 0.05); s.rotation.x = 0.36; g.add(s);
      const f = new THREE.Mesh(new THREE.CircleGeometry(w / n / 2, 10, Math.PI, Math.PI), m); f.position.set(px, -0.6, d - 0.1); g.add(f) }
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, y - 0.6, 8), mat(THREE, 0x6e4526)); p.position.set(s * (w / 2 - 0.1), -0.6 - (y - 0.6) / 2, d - 0.15); g.add(p) } return g;
  },
  // windmill sails (they turn)
  sails(THREE, get, x, y, z, r = 5) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.name = 'fan'; g.userData = { part: 'fan' }; const wd = mat(THREE, 0x6e4526), cl = mat(THREE, 0xfff3dc, { side: THREE.DoubleSide });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.9, 12), wd); hub.rotation.x = Math.PI / 2; g.add(hub);
    for (let k = 0; k < 4; k++) { const a = new THREE.Group(); a.rotation.z = k * Math.PI / 2 + 0.4; g.add(a); const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, r, 0.16), wd); p.position.set(0, r / 2, 0.3); a.add(p);
      const c = new THREE.Mesh(new THREE.PlaneGeometry(1.25, r * 0.72), cl); c.position.set(0.68, r * 0.6, 0.27); c.rotation.y = 0.18; a.add(c); for (let j = 0; j < 6; j++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.07, 0.1), wd); s.position.set(0.66, r * (0.26 + j * 0.138), 0.32); a.add(s) }
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.08, r * 0.72, 0.1), wd); e.position.set(1.3, r * 0.6, 0.32); a.add(e) } return g;
  },
  flag(THREE, get, x, y, z, c = 0xc0392b, s = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 3 * s, 8), mat(THREE, 0x6e4526)); p.position.y = 1.5 * s; g.add(p); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.6, -0.15); sh.lineTo(1.2, -0.5); sh.lineTo(1.6, -0.9); sh.lineTo(0, -1); const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(THREE, c, { side: THREE.DoubleSide })); f.scale.setScalar(s); f.position.set(0.05, 2.95 * s, 0); g.add(f); return g;
  },
  // long cloth hanging on a wall
  drape(THREE, get, x, y, z, c = 0x2f6fae, c2 = 0xf2c94c, h = 3.4, w = 1.1) {
    const g = new THREE.Group(); g.position.set(x, y, z); const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, -h); sh.lineTo(0, -h + 0.5); sh.lineTo(-w / 2, -h); const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(THREE, c, { side: THREE.DoubleSide })); g.add(f);
    const d = new THREE.Mesh(new THREE.CircleGeometry(w * 0.3, 20), mat(THREE, c2)); d.position.set(0, -h * 0.38, 0.02); g.add(d); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w + 0.3, 8), mat(THREE, 0x6e4526)); r.rotation.z = Math.PI / 2; g.add(r); return g;
  },
  nest(THREE, get, x, y, z, r = 2.6) {
    const g = new THREE.Group(); g.position.set(x, y, z); const nm = mat(THREE, 0x9a6a3c), nd = mat(THREE, 0x7a4f2a); const t = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.3, 10, 26), nm); t.rotation.x = Math.PI / 2; g.add(t); const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, 0.4, 24), nd); b.position.y = -0.3; g.add(b);
    for (let k = 0; k < 34; k++) { const a = k * 2.399, s = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, r * 1.5, 5), k % 2 ? nm : nd); s.position.set(Math.cos(a) * r, (k % 5) * 0.16 - 0.2, Math.sin(a) * r); s.rotation.set(1.35 + (k % 3) * 0.12, -a, (k % 4) * 0.2, 'YXZ'); g.add(s) }
    return g;
  },
  telescope(THREE, get, x, y, z, ry = 0.5) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; const br = mat(THREE, 0xe0a83a, { metalness: 0.4, roughness: 0.35 }), wd = mat(THREE, 0x6e4526); const t = new THREE.Group(); t.position.y = 1.5; t.rotation.x = -0.75; g.add(t);
    for (const [r, l, p] of [[0.32, 1.3, 0.9], [0.25, 1.1, -0.1], [0.18, 0.7, -0.9]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14), br); c.rotation.x = Math.PI / 2; c.position.z = p; t.add(c) }
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 6), wd), a = k * 2.094; l.position.set(Math.cos(a) * 0.35, 0.72, Math.sin(a) * 0.35); l.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); g.add(l) } return g;
  },
  bell(THREE, get, x, y, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); const pts = [[0, 1], [0.25, 0.98], [0.42, 0.8], [0.5, 0.4], [0.62, 0.1], [0.8, 0]].map(p => new THREE.Vector2(p[0], p[1])); const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat(THREE, 0xe0a83a, { metalness: 0.45, roughness: 0.35, side: THREE.DoubleSide })); b.scale.setScalar(s * 1.2); g.add(b); return g;
  },
  // ---- yard pieces ----
  trough(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0x7a4f2c); box(THREE, g, 2.6, 0.7, 1, wd, 0, 0.45, 0); box(THREE, g, 2.3, 0.05, 0.7, mat(THREE, 0x58b8e0, { roughness: 0.2 }), 0, 0.81, 0); return g },
  hay(THREE, get, x, y, z, n = 2) { const g = grp(THREE, x, y, z), h = mat(THREE, 0xe9c35a), b = mat(THREE, 0x9a6a2c); const at = [[0, 0.5, 0, 0.1], [1.7, 0.5, 0.3, -0.2], [0.8, 1.45, 0.1, 0.4], [-1.6, 0.5, 0.4, 0.5]]; for (let k = 0; k < Math.min(4, n + 1); k++) { const p = at[k], q = grp(THREE, p[0], p[1], p[2]); q.rotation.y = p[3]; g.add(q); box(THREE, q, 1.5, 0.95, 1, h, 0, 0, 0); for (const s of [-0.4, 0.4]) box(THREE, q, 0.09, 0.98, 1.03, b, s, 0, 0) } return g },
  beds(THREE, get, x, y, z, nx = 2, nz = 1) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0x8d5c34), so = mat(THREE, 0x5b3d28), lf = [0x4f9a3c, 0x7cc04a, 0x3c8a4a]; const veg = [0xe8622c, 0xf4f0e0, 0xc0392b, 0x8e5ab0];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = (i - (nx - 1) / 2) * 2.7, cz = (j - (nz - 1) / 2) * 3.4; box(THREE, g, 2.2, 0.4, 2.9, wd, cx, 0.2, cz); box(THREE, g, 1.95, 0.1, 2.65, so, cx, 0.4, cz); const kind = (i + j * 2) % 4;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { const px = cx - 0.62 + a * 0.62, pz = cz - 1 + b * 0.66; const l = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 5), mat(THREE, lf[kind % 3])); l.position.set(px, 0.66, pz); g.add(l); const v = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mat(THREE, veg[kind])); v.position.set(px, 0.5, pz + 0.14); g.add(v) } } return g },
  wheat(THREE, get, x, y, z, w = 4, d = 5) { const g = grp(THREE, x, y, z), so = mat(THREE, 0x8a6238), st = mat(THREE, 0xe9bd4a), hd = mat(THREE, 0xf6d774); box(THREE, g, w, 0.12, d, so, 0, 0.05, 0); const r = rng(w * 100 + d * 10 + x); for (let i = 0; i < w * 2.2; i++) for (let j = 0; j < d * 1.7; j++) { const px = -w / 2 + 0.3 + i * 0.44 + (r() - 0.5) * 0.15, pz = -d / 2 + 0.35 + j * 0.57 + (r() - 0.5) * 0.2; if (px > w / 2 - 0.15) continue; const h = 0.95 + r() * 0.35; const s = new THREE.Mesh(new THREE.ConeGeometry(0.13, h, 4), st); s.position.set(px, h / 2, pz); g.add(s); const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), hd); e.scale.y = 2; e.position.set(px, h + 0.08, pz); g.add(e) } return g },
  woodpile(THREE, get, x, y, z, n = 3) { const g = grp(THREE, x, y, z), bk = mat(THREE, 0x7a5030), en = mat(THREE, 0xe6bd84); for (let a = 0; a < 3; a++) for (let k = 0; k < n - a; k++) { const px = (k - (n - a - 1) / 2) * 0.88, py = 0.42 + a * 0.76; const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3, 10, 1, true), bk); lg.rotation.x = Math.PI / 2; lg.position.set(px, py, 0); g.add(lg); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10), en); e.position.set(px, py, s * 1.5); if (s < 0) e.rotation.y = Math.PI; g.add(e) } } return g },
  ingots(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), m = mat(THREE, 0xa9b4c2, { metalness: 0.3, roughness: 0.35 }); box(THREE, g, 2, 0.2, 1.4, mat(THREE, 0x7a4f2c), 0, 0.1, 0); for (let a = 0; a < 3; a++) for (let k = 0; k < 4 - a; k++) box(THREE, g, 0.38, 0.24, 1.1, m, (k - (3 - a) / 2) * 0.45, 0.33 + a * 0.26, 0); return g },
  pond(THREE, get, x, y, z, r0 = 3) { const g = grp(THREE, x, y, z); const w = new THREE.Mesh(new THREE.CircleGeometry(r0, 28), mat(THREE, 0x4fb9e6, { roughness: 0.15 })); w.rotation.x = -P2; w.position.y = 0.07; g.add(w); const st = mat(THREE, 0xb3aca2), s2 = mat(THREE, 0x948d84); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283, s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36 + (k % 3) * 0.09, 0), k % 2 ? st : s2); s.scale.y = 0.7; s.position.set(Math.cos(a) * r0, 0.12, Math.sin(a) * r0); g.add(s) }
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12, 0.4, 5.6), mat(THREE, 0x4f9a3c)); l.rotation.x = -P2; l.position.set(Math.cos(k * 2) * r0 * 0.55, 0.1, Math.sin(k * 2.3) * r0 * 0.55); g.add(l); if (k % 2) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), mat(THREE, 0xffa6cc)); f.position.set(l.position.x, 0.22, l.position.z); g.add(f) } } return g },
  laundry(THREE, get, x, y, z, big = 0) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0x7a4f2c), cs = big ? [0x8e5ab0, 0x2f9b96, 0xe0a030, 0xc0506a] : [0xffffff, 0x7fb8e6, 0xf6c9a8, 0xffffff]; for (const s of [-1, 1]) { box(THREE, g, 0.18, 3, 0.18, wd, 0, 1.5, s * 2.6); box(THREE, g, 1, 0.14, 0.14, wd, 0, 2.7, s * 2.6) } box(THREE, g, 0.04, 0.04, 5.2, mat(THREE, 0xe8dcc0), 0, 2.72, 0); cs.forEach((c, k) => { const h = big ? 2 : 1.2 + (k % 2) * 0.4; const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.95), mat(THREE, c)); m.position.set(0, 2.7 - h / 2, -1.75 + k * 1.17); m.rotation.z = (k % 2 ? 1 : -1) * 0.07; g.add(m) }); return g },
  beehive(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), c = mat(THREE, 0xe6b84f); box(THREE, g, 1, 0.5, 1, mat(THREE, 0x7a4f2c), 0, 0.25, 0); for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42 - k * 0.09, 0.17, 7, 14), c); t.rotation.x = P2; t.position.y = 0.68 + k * 0.25; g.add(t) } const d = new THREE.Mesh(new THREE.CircleGeometry(0.13, 10), mat(THREE, 0x3a2416)); d.position.set(0, 0.76, 0.6); g.add(d); return g },
  arbor(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0x8d5c34), lf = mat(THREE, 0x4f9a3c), f = [mat(THREE, 0xff8ab0), mat(THREE, 0xffffff)]; for (const s of [-1.6, 1.6]) for (const q of [-0.5, 0.5]) box(THREE, g, 0.16, 3.2, 0.16, wd, s, 1.6, q); for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI; const px = -Math.cos(a) * 1.6, py = 3 + Math.sin(a) * 0.95; const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), lf); l.position.set(px, py, (k % 2 - 0.5) * 0.4); g.add(l); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), f[k % 2]); b.position.set(px * 1.05, py + 0.25, 0.42); g.add(b) } return g },
  nets(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0x7a4f2c), n = mat(THREE, 0x4f7f8f); for (const s of [-2, 2]) box(THREE, g, 0.18, 2.6, 0.18, wd, s, 1.3, 0); box(THREE, g, 4.4, 0.16, 0.16, wd, 0, 2.5, 0); for (let k = 0; k < 13; k++) box(THREE, g, 0.04, 1.8, 0.04, n, -1.8 + k * 0.3, 1.55, 0.05); for (let k = 0; k < 7; k++) box(THREE, g, 3.7, 0.04, 0.04, n, 0, 0.75 + k * 0.29, 0.05); for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(THREE, k % 2 ? 0xe8622c : 0xffffff)); f.position.set(-1.5 + k, 0.62, 0.1); g.add(f) } return g },
  fishrack(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0x7a4f2c), f = mat(THREE, 0x7fb4cc, { roughness: 0.4 }); for (const s of [-1.8, 1.8]) box(THREE, g, 0.16, 2.3, 0.16, wd, 0, 1.15, s); box(THREE, g, 0.12, 0.12, 3.8, wd, 0, 2.2, 0); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), f); b.scale.set(0.5, 2.1, 1); b.position.set(0, 1.62, -1.4 + k * 0.56); g.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 4), f); t.position.set(0, 1.12, -1.4 + k * 0.56); g.add(t) } return g },
  rowboat(THREE, get, x, y, z, ry = 0) { const g = grp(THREE, x, y, z); g.rotation.y = ry; const sh = new THREE.Shape(); sh.moveTo(-2, -0.8); sh.lineTo(1, -0.8); sh.quadraticCurveTo(2.4, -0.4, 2.6, 0); sh.quadraticCurveTo(2.4, 0.4, 1, 0.8); sh.lineTo(-2, 0.8); const h = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 1 }), mat(THREE, 0x3e78a8)); h.rotation.x = -P2; h.position.y = 0.15; g.add(h); const i = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(THREE, 0x9a6a3c)); i.scale.setScalar(0.86); i.rotation.x = -P2; i.position.y = 0.97; g.add(i); for (const s of [-1, 0.5]) box(THREE, g, 0.4, 0.1, 1.6, mat(THREE, 0x6e4526), s, 1.02, 0); return g },
  coop(THREE, get, x, y, z) { const g = grp(THREE, x, y, z), wd = mat(THREE, 0xa86a3c), rf = mat(THREE, 0xb23a32); box(THREE, g, 2.2, 1.3, 1.8, wd, 0, 1.15, 0); for (const s of [-0.9, 0.9]) for (const q of [-0.7, 0.7]) box(THREE, g, 0.18, 0.6, 0.18, mat(THREE, 0x6e4526), s, 0.3, q); for (const s of [-1, 1]) { const r = box(THREE, g, 1.7, 0.12, 2.3, rf, s * 0.68, 2.2, 0); r.rotation.z = -s * 0.75 } box(THREE, g, 0.6, 0.75, 0.05, mat(THREE, 0x3a2416), 0, 1, 0.92); const rp = box(THREE, g, 0.6, 0.07, 1.3, wd, 0, 0.3, 1.4); rp.rotation.x = 0.45; return g },
  // a ring of old standing stones that glow a little
  stones(THREE, get, x, y, z, r0 = 3) { const g = grp(THREE, x, y, z), st = mat(THREE, 0x9aa0ae), gl = mat(THREE, 0x9ad8ff, { emissive: 0x4aa8ff, emissiveIntensity: 0.8 }); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, h = 1.7 + (k % 3) * 0.5; const q = grp(THREE, Math.cos(a) * r0, 0, Math.sin(a) * r0); q.rotation.y = -a; g.add(q); box(THREE, q, 0.5, h, 0.9, st, 0, h / 2, 0); box(THREE, q, 0.52, 0.5, 0.12, gl, 0, h * 0.62, 0) } const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), gl); c.position.y = 1.3; c.scale.y = 1.5; g.add(c); return g },
  // chunky farm animals; userData.critter drives their little moves
  critter(THREE, get, kind, x, y, z, ry = 0) {
    const g = grp(THREE, x, y, z); g.rotation.y = ry; const ball = (r, m, sx, sy, sz, px, py, pz, to = g) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); o.scale.set(sx, sy, sz); o.position.set(px, py, pz); o.castShadow = true; to.add(o); return o };
    const head = grp(THREE, 0, 0, 0), dk = mat(THREE, 0x2a211c); g.add(head); const legs = (m, w, l, h, t) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { const o = box(THREE, g, t, h, t, m, a * w, h / 2, b * l); o.castShadow = true } };
    const eyes = (px, py, pz, r) => { for (const s of [-1, 1]) ball(r, dk, 1, 1, 1, s * px, py, pz, head) };
    if (kind === 'hen') { const w = mat(THREE, ry % 2 > 1 ? 0xd98a4a : 0xffffff), rd = mat(THREE, 0xd8402f), ye = mat(THREE, 0xf2a93b); ball(0.42, w, 0.85, 0.85, 1.1, 0, 0.62, 0); const t = ball(0.24, w, 0.5, 1.2, 0.7, 0, 0.92, -0.42); t.rotation.x = -0.5; head.position.set(0, 0.98, 0.34); ball(0.22, w, 1, 1.1, 1, 0, 0.05, 0, head); ball(0.1, rd, 0.5, 1.1, 1.4, 0, 0.29, 0, head); const b = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 5), ye); b.rotation.x = P2; b.position.set(0, 0.03, 0.27); head.add(b); eyes(0.13, 0.09, 0.15, 0.035); for (const s of [-1, 1]) box(THREE, g, 0.06, 0.3, 0.06, ye, s * 0.14, 0.15, 0); g.scale.setScalar(1.25) }
    else if (kind === 'sheep') { const w = mat(THREE, 0xfdf8ec), f = mat(THREE, 0x4a3d38); legs(f, 0.32, 0.5, 0.7, 0.18); ball(0.8, w, 0.85, 0.8, 1.15, 0, 1.15, 0); for (let k = 0; k < 9; k++) ball(0.34, w, 1, 1, 1, Math.cos(k * 0.7) * 0.5, 1.2 + Math.sin(k * 0.7) * 0.42, -0.75 + (k % 4) * 0.5); head.position.set(0, 1.45, 0.95); ball(0.34, f, 0.85, 1, 1.15, 0, 0, 0.08, head); ball(0.26, w, 1.1, 0.8, 0.9, 0, 0.28, -0.05, head); for (const s of [-1, 1]) ball(0.13, f, 1.7, 0.6, 0.8, s * 0.38, 0.12, 0, head); eyes(0.2, 0.08, 0.34, 0.05) }
    else if (kind === 'horse') { const lt = ry > 0, m = mat(THREE, lt ? 0xa5673a : 0xe0bd92), d = mat(THREE, lt ? 0x3a2416 : 0xfff4e2), nz = mat(THREE, lt ? 0x7a4826 : 0xc79a72), w = mat(THREE, 0xfff8ee); legs(m, 0.36, 0.8, 1.45, 0.27); for (const a of [-1, 1]) for (const b of [-1, 1]) { box(THREE, g, 0.31, 0.45, 0.31, b > 0 ? w : m, a * 0.36, 0.3, b * 0.8); box(THREE, g, 0.33, 0.16, 0.35, mat(THREE, 0x2a211c), a * 0.36, 0.08, b * 0.8) }
      ball(0.72, m, 0.82, 0.86, 1.5, 0, 1.85, 0); ball(0.62, m, 0.9, 0.95, 0.9, 0, 1.95, -0.72); ball(0.6, m, 0.86, 0.95, 0.85, 0, 1.95, 0.7);
      const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.46, 1.35, 8), m); nk.position.set(0, 2.6, 1.05); nk.rotation.x = 0.5; g.add(nk); const mn = box(THREE, g, 0.14, 1.35, 0.34, d, 0, 2.8, 0.76); mn.rotation.x = 0.5;
      head.position.set(0, 3.2, 1.35); const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.33, 1, 8), m); sk.rotation.x = P2 + 0.35; sk.position.set(0, -0.02, 0.38); head.add(sk); ball(0.25, nz, 0.95, 0.85, 0.9, 0, -0.2, 0.88, head); ball(0.34, m, 0.95, 1, 1, 0, 0.08, 0.02, head); eyes(0.29, 0.12, 0.2, 0.06); for (const q of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 5), m); e.position.set(q * 0.17, 0.46, -0.06); head.add(e) } box(THREE, head, 0.16, 0.36, 0.3, d, 0, 0.36, 0.12); box(THREE, head, 0.1, 0.05, 0.6, w, 0, 0.17, 0.5).rotation.x = 0.35;
      const t = ball(0.26, d, 0.55, 2.3, 0.6, 0, 1.55, -1.32); t.rotation.x = 0.22 }
    else { const m = mat(THREE, 0xfff8ee), d = mat(THREE, 0x6a4430), pk = mat(THREE, 0xf2aaa4); legs(m, 0.42, 0.75, 1.05, 0.3); for (const a of [-1, 1]) for (const b of [-1, 1]) box(THREE, g, 0.33, 0.18, 0.33, mat(THREE, 0x2a211c), a * 0.42, 0.09, b * 0.75); ball(0.88, m, 0.86, 0.82, 1.35, 0, 1.6, 0); ball(0.5, d, 0.6, 0.85, 1, 0.52, 1.85, -0.45); ball(0.46, d, 0.6, 0.85, 1, -0.54, 1.75, 0.4); ball(0.42, d, 1.1, 0.5, 1, 0.1, 2.12, 0.15); ball(0.28, pk, 1.1, 0.6, 1, 0, 0.98, -0.5);
      head.position.set(0, 2.05, 1.32); ball(0.42, m, 0.85, 0.95, 1, 0, 0, 0.1, head); ball(0.2, d, 0.9, 1.1, 1, 0.24, 0.1, 0.18, head); ball(0.27, pk, 1.1, 0.75, 0.8, 0, -0.17, 0.46, head); eyes(0.25, 0.1, 0.42, 0.055); for (const q of [-1, 1]) { ball(0.14, d, 1.6, 0.65, 0.6, q * 0.46, 0.14, 0, head); const h = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 6), mat(THREE, 0xefe4c8)); h.position.set(q * 0.23, 0.46, 0); h.rotation.z = -q * 0.45; head.add(h) }
      const t = box(THREE, g, 0.08, 0.9, 0.08, m, 0, 1.45, -1.2); t.rotation.x = 0.15; ball(0.12, d, 1, 1.4, 1, 0, 1, -1.27) }
    const hy = head.position.y; g.remove(head); const by = mergeStatic(THREE, g); while (g.children.length) g.remove(g.children[0]); [...by.children].forEach(c => g.add(c)); const hp = head.position.clone(); head.position.set(0, 0, 0); const hd = mergeStatic(THREE, head); while (head.children.length) head.remove(head.children[0]); [...hd.children].forEach(c => head.add(c)); head.position.copy(hp); g.add(head);
    g.traverse(m => { if (m.isMesh) m.castShadow = true }); g.userData = { critter: { kind, head, hy, ph: x * 1.7 + z, x, z, ry } }; return g;
  },
  // a big water wheel on the side of the sawmill (it turns)
  wheel(THREE, get, x, y, z, r = 2.4) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI / 2; g.userData = { part: 'fan' }; g.name = 'wheel'; const wd = mat(THREE, 0x7a4f2c), dk = mat(THREE, 0x5a3820);
    for (const s of [-0.5, 0.5]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.14, 8, 28), wd); t.position.z = s; g.add(t) } for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 1.2), dk); p.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); p.rotation.z = a; g.add(p); if (k < 6) for (const s of [-0.5, 0.5]) { const q = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 0.14, 0.12), wd); q.rotation.z = a; q.position.z = s; g.add(q) } } return g;
  },
};


// ---- ruins: what the storm left of a building (level 0) ----
export function buildRuin(THREE, spec, get, style) {
  const look = { ...(spec.look || {}), plaster: 'stone' }, g = new THREE.Group(), r = rng(spec.blocks.length * 977 + spec.blocks[0].x0 * -31 + (spec.look?.roof || '').length * 53);
  const b0 = spec.blocks.slice(0, 3).filter(b => b.w * b.d > 16 || spec.blocks.length < 3).slice(0, 2);
  const put = (n, x, y, z, ry, sc, rx = 0, rz = 0) => { const o = get(n); if (!o) return; o.traverse(m => { if (m.isMesh) { m.material = style(m.material, look); m.castShadow = m.receiveShadow = true } }); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); sc && (Array.isArray(sc) ? o.scale.set(...sc) : o.scale.setScalar(sc)); g.add(o); return o };
  for (const b of b0) {
    const st = b.storeys[0], M = WALLS[st.mat || 'plaster'];
    for (let i = 0; i < b.w / 2; i++) for (let j = 0; j < b.d / 2; j++) if (r() < 0.85) put(st.floor || 'Floor_Brick', b.x0 + 1 + 2 * i, 0.02, b.z0 + 1 + 2 * j, 0);
    for (const side of ['back', 'left', 'right', 'front']) { const n = side === 'front' || side === 'back' ? b.w / 2 : b.d / 2, row = st.sides?.[side] || '';
      for (let k = 0; k < n; k++) { const c = row[k] || 'P'; if (c === '-') continue; const q = r(), p = sidePose(b, b.d, side, k, 0), base = SAME[c] || c; if (q < (side === 'front' ? 0.4 : 0.2)) continue; put(M[base] || M.P, p.x, 0, p.z, p.ry, [1, q < 0.6 ? 0.35 + r() * 0.35 : 1, 1]) } }
    for (const [cx, cz] of [[b.x0, b.z0], [b.x0 + b.w, b.z0], [b.x0, b.z0 + b.d], [b.x0 + b.w, b.z0 + b.d]]) put('Corner_Exterior_Wood', cx, 0, cz, 0, [1.1, 0.5 + r() * 0.7, 1.1], (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
    // fallen beams, planks and bricks
    for (let k = 0; k < 7; k++) put('Corner_Exterior_Wood', b.x0 + r() * b.w, 0.2 + r() * 0.9, b.z0 + r() * (b.d + 2), r() * 6, [1, 0.8 + r() * 0.5, 1], 1.2 + r() * 0.5, r());
    for (let k = 0; k < 16; k++) put('Prop_Brick' + (1 + Math.floor(r() * 4)), b.x0 - 1 + r() * (b.w + 2), 0, b.z0 + r() * (b.d + 3), r() * 6, 1.6 + r());
    put('Roof_2x4_RoundTile', b.x0 + 2 + r() * 2, 0.2, b.z0 + b.d + 0.6, r() * 3, 0.9, 0.3, 0.35);
  }
  put('Prop_Crate', b0[0].x0 - 1.4, 0, 2.6, 0.5, 1.1); put('q_Barrel', b0[0].x0 - 1.8, 0.55, 4.4, 0.7, 1.1, 0, 1.57); put('q_Vase_Rubble_Medium', 1.5, 0, 4.6, 0, 1.6);
  return g;
}
const rng = s => { s = Math.max(1, Math.floor(Math.abs(s)) % 2147483646); return () => (s = (s * 16807) % 2147483647) / 2147483647 };

// ---- yards: every building stands on its own fenced plot, 28 wide and 25 deep (x -14..14, z -13..12) ----
// Little buildings in the yard use the same kit. The yard fills up with the building's level.
const HUT = (x0, z0, min, o = {}) => ({ x0, z0, w: 4, d: 4, roof: o.roof || 'x', chimney: o.chimney, storeys: [{ min, mat: o.mat || 'plaster', sides: { front: o.front || 'DF', left: 'PP', back: 'PP', right: 'wP' } }] });
const STABLE = (x0, z0, min) => ({ x0, z0, w: 6, d: 4, roof: 'x', storeys: [{ min, mat: 'brick', floor: 'Floor_UnevenBrick', sides: { front: 'AAA', left: 'PP', back: 'PPP', right: 'PP' } }] });
export const YARDS = {
  tavern: { gate: 0, blocks: [STABLE(-13, -11, 2), HUT(9, -12, 3, { front: 'PD' })], make: [['trough', 2, -10, 0, -5.4], ['hay', 2, -6.2, 0, -8, 3], ['critter', 2, 'horse', -11.4, 0, -5, 0.4], ['critter', 3, 'horse', -8, 0, -6, -0.5], ['critter', 1, 'hen', 10, 0, -3.5, 1], ['critter', 2, 'hen', 11.6, 0, -2, 2], ['beds', 3, 10.8, 0, 2.4, 2, 1]], extras: [['Prop_Wagon', -12, 0, 6, 0.4, 1, 3]] },
  home1: { gate: -1, blocks: [HUT(9, -10, 2, { front: 'DP', roof: 'z' })], make: [['nets', 1, -10, 0, 2], ['fishrack', 2, 11, 0, 0], ['beds', 2, -10.6, 0, -6, 2, 2], ['critter', 1, 'hen', 9, 0, 6, 1], ['critter', 2, 'hen', 10.6, 0, 7, 3], ['critter', 3, 'hen', 8, 0, 8, 5], ['rowboat', 1, -9.6, 0, 8, 0.7], ['coop', 3, 3, 0, -9]] },
  home3: { gate: 0, blocks: [HUT(-12, -10, 2, { front: 'DF' })], make: [['laundry', 1, 9.6, 0, 3], ['beds', 1, -9.8, 0, 2.6, 2, 2], ['beehive', 2, 11, 0, -4], ['beehive', 2, 12.4, 0, -5], ['critter', 2, 'sheep', 9, 0, -8, 1], ['critter', 3, 'sheep', 5.6, 0, -9.4, 2.4], ['arbor', 3, 0, 0, 11]] },
  home2: { gate: -3, blocks: [STABLE(5, -12, 2)], make: [['laundry', 1, 10, 0, 3, 1], ['critter', 1, 'sheep', -10.6, 0, -5, 0.8], ['critter', 1, 'sheep', -11.6, 0, 1, 2.6], ['critter', 2, 'sheep', -9.4, 0, -9, -0.6], ['critter', 3, 'sheep', 12, 0, -5, 1.2], ['hay', 2, 1.6, 0, -9, 2], ['trough', 2, -11, 0, -2], ['beds', 3, 10, 0, 8, 2, 1]] },
  forge: { gate: 3, blocks: [HUT(9, -11, 2, { front: 'DP', mat: 'brick', chimney: [1, -1] }), STABLE(-13, -12, 3)], make: [['woodpile', 1, -11, 0, -3, 3], ['woodpile', 2, 11, 0, 2, 3], ['critter', 3, 'horse', -9.6, 0, -6, 0.6], ['ingots', 1, 8.4, 0, 6.4], ['trough', 3, -12, 0, -6]], extras: [['q_Cauldron', -10, 0, 7, 0, 1.6, 2]] },
  market: { gate: 0, blocks: [HUT(9, -11, 2, { front: 'DF' })], make: [['critter', 1, 'hen', 11, 0, -3, 1], ['critter', 2, 'hen', 12, 0, -1.6, 4], ['critter', 2, 'cow', -10.6, 0, -6, 0.7], ['critter', 3, 'cow', -6.6, 0, -9.6, 2.2], ['hay', 2, -11.6, 0, -10, 3], ['beds', 3, 1.6, 0, -9.4, 3, 1]], extras: [['q_Stall_Empty', -5, 0, 9, 0.15, 1.25, 3], ['q_Stall_Cart_Empty', 10, 0, 8.6, -0.4, 1.25, 3], ['Prop_Wagon', 11.6, 0, -4, 0.2, 1, 2]] },
  windmill: { gate: 0, blocks: [HUT(-13, -11, 2, { front: 'PD', roof: 'z' })], make: [['wheat', 1, 10.5, 0, -7, 4, 6], ['wheat', 2, -10.6, 0, 2, 4, 5], ['wheat', 3, 4, 0, -9.6, 4, 4], ['hay', 1, 11, 0, 3, 2], ['critter', 2, 'hen', 9, 0, 7.6, 1], ['critter', 2, 'hen', 10.4, 0, 6.4, 3], ['critter', 3, 'cow', -10.6, 0, 8, 0.6]] },
  temple: { gate: 1, blocks: [HUT(8, -12, 2, { front: 'DF', mat: 'brick' })], make: [['pond', 1, 10, 0, 2, 3], ['beds', 2, -10.6, 0, -6, 2, 3], ['arbor', 2, 1, 0, 10.6], ['beehive', 3, 6.6, 0, -8], ['critter', 3, 'sheep', -10, 0, 7, 0.7]], extras: [['q_Bench', 9.6, 0, 7, 0.2, 1.2, 2], ['q_Bench', -6, 0, 7.4, 0.4, 1.2, 2]] },
  mill: { gate: 3, blocks: [HUT(9, -12, 2, { front: 'DP' }), STABLE(-3, -12, 3)], make: [['pond', 1, -9.6, 0, 1.4, 3.2], ['woodpile', 1, 10, 0, 1, 4], ['woodpile', 1, 10.4, 0, 6, 4], ['woodpile', 2, -10, 0, -8, 5], ['woodpile', 3, -9, 0, 8.4, 4], ['critter', 3, 'horse', 1.6, 0, -6.4, 0.5]] },
  roost: { gate: -2, blocks: [], make: [['hay', 1, 5, 0, 4, 2], ['pond', 1, 9.6, 0, 6, 2.6], ['nest', 2, 10.6, 0.5, -4, 1.7], ['nest', 3, 8, 0.5, -9.6, 1.7], ['trough', 1, -10, 0, 3], ['critter', 2, 'cow', -11, 0, -4, 0.7], ['critter', 1, 'sheep', -10.4, 0, -8.6, 2]] },
  tower: { gate: -1, blocks: [HUT(8, -11, 2, { front: 'DF', roof: 'z' })], make: [['stones', 1, -10, 0, 2, 3], ['beds', 1, 10, 0, 3, 2, 2], ['pond', 2, -9.6, 0, -7, 2.6], ['beehive', 3, 12, 0, -3], ['arbor', 3, -1, 0, 11]] },
  keep: { gate: 0, blocks: [STABLE(-3, -12.6, 3)], make: [['pond', 2, -9, 0, 7.4, 2.8], ['beds', 1, 9, 0, 7.4, 2, 2], ['critter', 2, 'horse', -11.6, 0, 3, 0.5], ['critter', 3, 'horse', 12, 0, 4.6, -0.6], ['arbor', 2, 0, 0, 11], ['hay', 3, 6, 0, -10, 2]] },
};

// The yard of a building: returns { still: Group (to merge), critters: [Object3D] }. bareGround: also lay the grass patch and path.
export function buildYard(THREE, id, get, lv, style, nget) {
  const y = YARDS[id], spec = HOUSES[id], r = rng(id.length * 7919 + id.charCodeAt(0) * 131), out = { still: null, critters: [] };
  const make = lv ? (y.make || []) : [];
  const g = buildHouse(THREE, { look: spec.look, blocks: lv ? y.blocks : [], extras: lv ? y.extras : [], make: make.filter(m => m[0] !== 'critter') }, get, Math.max(lv, 0.5), style);
  for (const m of make) if (m[0] === 'critter' && at(m[1], lv)) out.critters.push(MAKE.critter(THREE, get, ...m.slice(2)));
  const put = (n, x, z, ry = 0, s = 1, f = get) => { const o = f(n); if (!o) return null; o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) { m.material = style(m.material, spec.look); m.castShadow = m.receiveShadow = true } }); g.add(o); return o };
  // fence round the plot with a gate in front (broken gaps while it is a ruin)
  const gx = y.gate, X = 14, Z0 = -13, Z1 = 12, F = 'Prop_WoodenFence_Single', gap = lv ? 0 : 0.45;
  for (let x = -X + 1; x < X; x += 2) { if (r() >= gap) put(F, x, Z0); if (Math.abs(x - gx) > 1.9 && r() >= gap) put(F, x, Z1) }
  for (let z = Z0 + 1; z < Z1; z += 2.083) { if (r() >= gap) put(F, -X, z, P2, 1.01); if (r() >= gap) put(F, X, z, P2, 1.01) }
  if (lv) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.9, 0.4), mat(THREE, 0x6e4526)); p.position.set(gx + s * 1.8, 0.95, Z1); g.add(p); const c = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.4, 4), mat(THREE, 0x8d5c34)); c.rotation.y = P2 / 2; c.position.set(gx + s * 1.8, 2.1, Z1); g.add(c) }
  // path from the gate to the door
  const ps = [mat(THREE, 0xc9c0b2), mat(THREE, 0xb5ab9c), mat(THREE, 0xd8cfc0)], sg = new THREE.CylinderGeometry(0.5, 0.56, 0.14, 7);
  for (let z = 4.2, k = 0; z < 16; z += 0.72) for (const dx of k++ % 2 ? [-0.9, 0.05, 0.95] : [-0.5, 0.5]) { const o = new THREE.Mesh(sg, ps[(r() * 3) | 0]); o.position.set(gx + dx + (r() - 0.5) * 0.12, 0.04, z + (r() - 0.5) * 0.12); o.rotation.y = r() * 6; const q = 0.78 + r() * 0.22; o.scale.set(q, 1, q * 0.8); o.receiveShadow = true; g.add(o) }
  // greenery along the fence and against the walls
  if (nget) { const G = lv ? ['n_Bush_Common_Flowers', 'n_Flower_3_Group', 'n_Flower_4_Group', 'n_Fern_1', 'n_Plant_7', 'n_Plant_1'] : ['n_Grass_Wispy_Short', 'n_Fern_1', 'n_Grass_Common_Short'];
    for (let k = 0; k < 10 + lv * 5; k++) { const s = r() * 4 | 0, t = r(); let x = s < 2 ? (s ? X - 1 : -X + 1) : -X + 1.2 + t * (2 * X - 2.4), z = s < 2 ? Z0 + 1.2 + t * 22 : s === 2 ? Z0 + 1 : Z1 - 1; if (s === 3 && Math.abs(x - gx) < 2.6) continue; const n = G[(r() * G.length) | 0]; put(n, x, z, r() * 6, (0.9 + r() * 0.6) * (/Flower_/.test(n) ? 0.62 : /Fern|Plant_1/.test(n) ? 0.8 : 1.1), nget) } }
  out.still = g; return out;
}
export const YARD_BOX = { x: 14, z0: -13, z1: 12 };

// ---- the buildings ----
// Blocks with a room are 6x6 (3x3 modules); room ids match rules.js ROOMS. The front is +z.
export const HOUSES = {
  // The Drowsy Kraken: stone ground floor, two timber floors that jut out, a brewery wing and the captain's side with its balcony
  tavern: {
    look: { roof: 'red', plaster: 'cream' },
    blocks: [
      { x0: -3, z0: -3, w: 6, d: 6, roof: 'z', chimney: [-2, -2],
        storeys: [{ room: 'inn_common', mat: 'brick', floor: 'Floor_WoodDark', sides: { front: 'SES', left: '---', back: 'PWP', right: '---' } },
                  { room: 'inn_guest', min: 2, d: 8, sides: { front: 'SFS', left: 'GwGP', back: 'GWG', right: 'PGwG' } },
                  { room: 'inn_quarters', min: 3, d: 8, sides: { front: 'tWt', left: 'PWPw', back: 'PwP', right: 'wPWP' } }] },
      { x0: 3, z0: -3, w: 6, d: 6, roof: 'x', dormers: [-1.4, 1.4], chimney: [2, -1.2],
        storeys: [{ room: 'inn_kitchen', mat: 'brick', floor: 'Floor_Brick', sides: { front: 'SPS', right: 'WPW', back: 'PwP', left: '---' } },
                  { room: 'inn_suite', min: 3, sides: { front: 'SDS', right: 'GWG', back: 'GWG', left: 'PPP' } }] },
      { x0: -9, z0: -3, w: 6, d: 6, roof: 'x', dormers: [0], chimney: [-1.8, -1.2, 1],
        storeys: [{ room: 'inn_brew', min: 2, mat: 'plaster', floor: 'Floor_UnevenBrick', sides: { front: 'TPT', left: 'GWG', back: 'PWP', right: '---' } }] },
    ],
    extras: [
      ['Prop_Vine5', 7.6, 2.6, 3.05, 0, 1.1, 2], ['Prop_Vine6', -6, 2.4, 3.05, 0, 0.9, 3], ['Prop_Vine1', 2.4, 2.9, 3.05, 0, 1.2, 2], ['q_Lantern_Wall', -1.15, 1.15, 3.05, 0, 1.0, 1], ['q_Lantern_Wall', 1.15, 1.15, 3.05, 0, 1.0, 1],
      ['q_Table_Large', 5, 0, 6.2, 0, 1, 1], ['q_Bench', 5, 0, 7.4, 0, 1, 1], ['q_Bench', 5, 0, 5, 0, 1, 1], ['q_Mug', 4.5, 1, 6.2, 0, 1.4, 1], ['q_Mug', 5.6, 1, 6.4, 1, 1.4, 1], ['q_Table_Large', 9, 0, 6.2, 0, 1, 2], ['q_Bench', 9, 0, 7.4, 0, 1, 2], ['q_Bench', 9, 0, 5, 0, 1, 2], ['q_Mug', 8.6, 1, 6.2, 0, 1.4, 2],
      ['q_Barrel_Holder', -5, 0, 4.6, 0, 1.2, 1], ['q_Barrel', -7.4, 0, 4.4, 0, 1.2, 2], ['q_Barrel', -8.5, 0, 4.6, 1, 1.2, 2], ['q_Barrel', -7.9, 1.2, 4.5, 2, 1.1, 3], ['q_Barrel_Apples', -3.6, 0, 4.4, 0, 1.1, 2], ['Prop_Crate', -9.4, 0, 6, 0.3, 1.1, 2], ['Prop_Wagon', -10.6, 0, 1.5, 0.35, 1, 3],
      ['Prop_WoodenFence_Single', 4, 0, 9, 0, 1, 2], ['Prop_WoodenFence_Single', 6, 0, 9, 0, 1, 2], ['Prop_WoodenFence_Single', 8, 0, 9, 0, 1, 2], ['Prop_WoodenFence_Single', 10, 0, 9, 0, 1, 2], ['Prop_WoodenFence_Single', 11, 0, 8, P2, 1, 2], ['Prop_WoodenFence_Single', 11, 0, 6, P2, 1, 2],
    ],
    make: [['sign', [1, 1], 'THE DROWSY KRAKEN', 0, 3.05, 3.35, 4.6], ['sign', 2, 'THE DROWSY KRAKEN', 0, 3.1, 5.2, 5], ['balcony', 3, 6, 3.05, 3.05, 2], ['flag', 3, 0, 13.4, 5.4, 0xc0392b, 0.8]],
  },
  // Fisher's Cottage: stone below, timber above, a net shed on the side
  home1: {
    look: { roof: 'blue', plaster: 'white' },
    blocks: [
      { x0: -4, z0: -3, w: 6, d: 6, roof: 'z', chimney: [-1.8, -1.4], storeys: [{ room: 'fish_loft', mat: 'brick', floor: 'Floor_WoodDark', sides: { front: 'SDS', left: 'WPW', back: 'PWP', right: '---' } }, { room: 'fish_bed', min: 2, sides: { front: 'SWS', left: 'GWG', back: 'GWG', right: 'GPG' } }] },
      { x0: 2, z0: -3, w: 6, d: 4, roof: 'x', dormers: [0], storeys: [{ min: 1, sides: { front: 'TPA', right: 'Ww', back: 'PPP', left: '--' } }] },
    ],
    extras: [['q_Barrel', 3, 0, 2.2, 0, 1.1, 1], ['q_Rope_1', 4.6, 0, 2.6, 0, 1.6, 1], ['q_Bucket_Wooden_1', 5.4, 0, 2.2, 0, 1.4, 1], ['Prop_Crate', 7, 0, 3, 0.4, 1, 2], ['q_Rope_3', 7, 1.1, 3, 0, 1.4, 2], ['Prop_Vine5', -3.2, 2.7, 3.05, 0, 1, 2], ['q_Bench', -3, 0, 4.4, 0, 1, 2], ['q_Lantern_Wall', 0.2, 1.15, 3.05, 0, 1.0, 1],
      ['Prop_WoodenFence_Single', -5, 0, 7, 0, 1, 2], ['Prop_WoodenFence_Single', -3, 0, 7, 0, 1, 2], ['Prop_WoodenFence_Single', 2, 0, 7, 0, 1, 2], ['Prop_WoodenFence_Single', 4, 0, 7, 0, 1, 2], ['Prop_WoodenFence_Single', 6, 0, 7, 0, 1, 2]],
    make: [['flag', 3, 5, 6.6, -1, 0x2f6fae, 0.7]],
  },
  // Harbour Cottage: rosy walls, a balcony that looks over the pier
  home3: {
    look: { roof: 'teal', plaster: 'rose' },
    blocks: [
      { x0: -3, z0: -3, w: 6, d: 6, roof: 'x', dormers: [-1.4, 1.4], chimney: [2.2, -1], storeys: [{ room: 'harb_parlour', floor: 'Floor_WoodDark', mat: 'brick', sides: { front: 'SDS', left: 'WPW', back: 'PWP', right: 'WPW' } }, { room: 'harb_attic', min: 2, sides: { front: 'SDS', left: 'GWG', back: 'GWG', right: 'GWG' } }] },
      { x0: 3, z0: -3, w: 4, d: 4, roof: 'x', storeys: [{ min: 3, sides: { front: 'FP', right: 'WP', back: 'PP', left: '--' } }] },
    ],
    extras: [['Prop_Vine6', 0, 5.4, 3.05, 0, 0.9, 3], ['q_Bench', -2.2, 0, 4.2, 0, 1, 1], ['q_Vase_4', 1.5, 0, 3.8, 0, 1.3, 1], ['q_Barrel', 4.4, 0, 2.4, 0, 1.1, 2], ['q_FarmCrate_Carrot', 5.9, 0, 2.6, 0.3, 1.1, 3], ['q_Lantern_Wall', -1.1, 1.15, 3.05, 0, 1.0, 1]],
    make: [['balcony', 2, 0, 3.05, 3.05, 2]],
  },
  // Weaver's House: two workshops under one long upper floor, cloth drying outside
  home2: {
    look: { roof: 'purple', plaster: 'white' },
    blocks: [
      { x0: -6, z0: -3, w: 6, d: 6, roof: 'z', chimney: [-2, -1.6], storeys: [{ room: 'weave_loom', floor: 'Floor_WoodDark', mat: 'plaster', sides: { front: 'SDS', left: 'WPW', back: 'PWP', right: '---' } }, { min: 3, sides: { front: 'tWt', left: 'GWG', back: 'GWG', right: 'GPG' } }] },
      { x0: 0, z0: -3, w: 6, d: 6, roof: 'x', dormers: [0], storeys: [{ room: 'weave_dye', mat: 'brick', floor: 'Floor_Brick', sides: { front: 'TWT', left: '---', back: 'PWP', right: 'WPW' } }] },
    ],
    extras: [['q_Cauldron', 1.4, 0, 4.6, 0, 1.6, 1], ['q_Cauldron', 3.4, 0, 4.9, 1, 1.6, 2], ['q_Barrel', 5.4, 0, 4.2, 0, 1.1, 1], ['Prop_Vine5', 3, 2.6, 3.05, 0, 1, 2], ['q_Bench', -5, 0, 4.4, 0, 1, 2], ['q_Lantern_Wall', -1.9, 1.15, 3.05, 0, 1.0, 1]],
    make: [['drape', 2, -5.6, 5.7, 3.4, 0x7a4fa8, 0xffe08a, 2.2, 0.9], ['drape', 2, -0.4, 5.7, 3.4, 0x2f8f8a, 0xffe08a, 2.2, 0.9], ['sign', 1, 'WEAVER', -3, 2.95, 3.3, 3, '#5a3a86', '#ffffff']],
  },
  // Ironbark Forge: heavy stone, a tall double chimney and an open workshop front
  forge: {
    look: { roof: 'slate', plaster: 'stone' },
    blocks: [
      { x0: -6, z0: -3, w: 6, d: 6, roof: 'x', dormers: [0], chimney: [-1.6, -1.6, 2], storeys: [{ room: 'forge_work', mat: 'brick', floor: 'Floor_UnevenBrick', sides: { front: 'AWA', left: 'WPW', back: 'PWP', right: '---' } }, { min: 3, sides: { front: 'SFS', left: 'GWG', back: 'GWG', right: 'GPG' } }] },
      { x0: 0, z0: -3, w: 6, d: 6, roof: 'z', storeys: [{ room: 'forge_armoury', min: 1, mat: 'brick', floor: 'Floor_Brick', sides: { front: 'WEW', left: '---', back: 'PWP', right: 'wPw' } }, { min: 2, mat: 'brick', sides: { front: 'wWw', left: 'PPP', back: 'PWP', right: 'WPW' } }] },
    ],
    extras: [['q_Anvil_Log', -3.6, 0, 5, 0.4, 1.3, 1], ['q_Whetstone', -6.2, 0, 4.8, 0.3, 1.1, 2], ['q_WeaponStand', 1, 0, 4.4, 0, 1.2, 2], ['q_Barrel', -1.4, 0, 4.2, 0, 1.1, 1], ['q_Crate_Metal', 5.4, 0, 4.2, 0.2, 1.2, 1], ['q_Dummy', 7.6, 0, 3, -0.4, 1.2, 3], ['q_Workbench', -7.6, 0, 2.2, P2, 1.1, 2], ['q_Torch_Metal', 2, 1.7, 3.1, 0, 1.4, 1], ['q_Torch_Metal', 4, 1.7, 3.1, 0, 1.4, 1]],
    make: [['sign', 1, 'IRONBARK FORGE', 3, 3.05, 3.3, 3.8, '#3a3f4a', '#ffb35a'], ['drape', 3, 0.75, 5.9, 3.12, 0x8e2a2a, 0xf2c94c, 2.4, 0.9], ['drape', 3, 5.25, 5.9, 3.12, 0x8e2a2a, 0xf2c94c, 2.4, 0.9]],
  },
  // Harbour Market: a trading hall with striped awnings and stalls all along the front
  market: {
    look: { roof: 'gold', plaster: 'cream' },
    blocks: [
      { x0: -6, z0: -3, w: 6, d: 6, roof: 'z', storeys: [{ room: 'market_hall', floor: 'Floor_WoodDark', sides: { front: 'FEF', left: 'WPW', back: 'PWP', right: '---' } }, { min: 3, d: 6, sides: { front: 'SWS', left: 'GWG', back: 'GWG', right: 'GPG' } }] },
      { x0: 0, z0: -3, w: 6, d: 6, roof: 'x', dormers: [-1.4, 1.4], chimney: [2, -1.4], storeys: [{ room: 'market_store', mat: 'brick', floor: 'Floor_WoodDark', sides: { front: 'FPF', left: '---', back: 'PWP', right: 'WPW' } }] },
    ],
    extras: [['q_Stall_Empty', -9, 0, 2.6, 0.3, 1.25, 2], ['q_Stall_Cart_Empty', -9.6, 0, 6.4, 0.5, 1.25, 1], ['q_FarmCrate_Apple', 1, 0, 5.2, 0, 1.3, 1], ['q_FarmCrate_Carrot', 2.7, 0, 5.2, 0, 1.3, 1], ['q_FarmCrate_Apple', 4.4, 0, 5.2, 0, 1.3, 2], ['q_Barrel_Apples', 5.8, 0, 5, 0, 1.2, 1], ['q_Bag', -5.6, 0, 5, 0, 1.4, 1], ['q_Bag', -6.6, 0, 4.6, 1, 1.3, 2], ['q_Barrel', -0.6, 0, 4.2, 0, 1.1, 2], ['q_Crate_Wooden', 7.2, 0, -2, 0.2, 1.3, 2], ['q_FarmCrate_Carrot', -9, 1.35, 2.7, 0.3, 0.9, 2]],
    make: [['awning', 1, 3, 3, 3.05, 5.6, 0xc8402f], ['awning', 2, -3, 3, 3.05, 5.6, 0x2f7fae], ['sign', 1, 'HARBOUR MARKET', -3, 3.35, 3.4, 4.4, '#7a4a22', '#fff0c0'], ['flag', 3, -3, 10.4, 2.4, 0xe0a030, 0.8]],
  },
  // Old Windmill: a tall mill tower with turning sails and a bakery wing
  windmill: {
    look: { roof: 'red', plaster: 'white' },
    blocks: [
      { x0: -5, z0: -3, w: 6, d: 6, roof: 'tower', storeys: [{ room: 'mill_floor', mat: 'brick', floor: 'Floor_WoodDark', sides: { front: 'SDS', left: 'WPW', back: 'PWP', right: '---' } }, { mat: 'brick', sides: { front: 'PPP', left: 'PWP', back: 'PwP', right: 'PWP' } }, { min: 2, sides: { front: 'GPG', left: 'GWG', back: 'GWG', right: 'GWG' } }] },
      { x0: 1, z0: -3, w: 6, d: 6, roof: 'x', dormers: [0], chimney: [1.8, -1.4, 1], storeys: [{ room: 'mill_bakery', min: 1, floor: 'Floor_Brick', sides: { front: 'TWT', left: '---', back: 'PWP', right: 'WPW' } }] },
    ],
    extras: [['q_Bag', 2, 0, 4.4, 0, 1.4, 1], ['q_Bag', 3.1, 0, 4.8, 1, 1.3, 1], ['q_Bag', 2.6, 0.9, 4.5, 2, 1.2, 2], ['q_Barrel', 6.2, 0, 4.2, 0, 1.1, 1], ['Prop_Wagon', 9.4, 0, -1.6, 0.4, 1, 2], ['q_FarmCrate_Empty', 4.8, 0, 4.8, 0.2, 1.2, 2], ['Prop_Vine5', 5.4, 2.6, 3.05, 0, 1, 3]],
    make: [['sails', 1, -2, 7.2, 3.7, 5.6], ['awning', 2, 4, 2.9, 3.05, 5.4, 0xd98a2a]],
  },
  // Temple of the Tide: white hall with a bell tower
  temple: {
    look: { roof: 'blue', plaster: 'white' },
    blocks: [
      { x0: -2, z0: -5, w: 6, d: 10, roof: 'z', storeys: [{ room: 'temple_hall', floor: 'Floor_Brick', sides: { front: 'WEW', left: 'WPWPW', back: 'PWP', right: 'WPWPW' } }, { min: 2, sides: { front: 'wWw', left: 'WPWPW', back: 'PWP', right: 'WPWPW' } }] },
      { x0: -6, z0: -1, w: 4, d: 4, roof: 'tower', roofH: 1.15, storeys: [{ mat: 'brick', sides: { front: 'wP', left: 'PW', back: 'PP', right: '--' } }, { mat: 'brick', sides: { front: 'Pw', left: 'WP', back: 'PP', right: 'PP' } }, { min: 2, sides: { front: 'ww', left: 'ww', back: 'ww', right: 'ww' } }, { min: 3, sides: { front: 'AA', left: 'AA', back: 'AA', right: 'AA' } }] },
    ],
    extras: [['q_CandleStick_Stand', -0.6, 0, 6, 0, 1.3, 1], ['q_CandleStick_Stand', 2.6, 0, 6, 0, 1.3, 1], ['q_Vase_2', -1.6, 0, 5.8, 0, 1.4, 2], ['q_Vase_2', 3.6, 0, 5.8, 0, 1.4, 2], ['q_Bench', 6, 0, 3, -0.4, 1.1, 1], ['Prop_Vine6', 1, 5.2, 5.05, 0, 0.7, 3]],
    make: [['bell', 3, -4, 9.6, 1, 1], ['drape', 2, -1.2, 5.6, 5.12, 0x2f8fae, 0xffffff, 2.6, 0.8], ['drape', 2, 3.2, 5.6, 5.12, 0x2f8fae, 0xffffff, 2.6, 0.8]],
  },
  // Sawmill: long timber shed with a water wheel and log piles
  mill: {
    look: { roof: 'green', plaster: 'sage' },
    blocks: [
      { x0: -6, z0: -3, w: 6, d: 6, roof: 'x', dormers: [0], storeys: [{ room: 'saw_shed', floor: 'Floor_WoodDark', sides: { front: 'AWA', left: 'WPW', back: 'PWP', right: '---' } }] },
      { x0: 0, z0: -3, w: 6, d: 6, roof: 'z', chimney: [2, -1.8], storeys: [{ min: 1, mat: 'brick', sides: { front: 'SDS', left: '---', back: 'PWP', right: 'WPW' } }, { min: 2, sides: { front: 'SWS', left: 'GPG', back: 'GWG', right: 'GWG' } }] },
    ],
    extras: [['Prop_Crate', 5.4, 0, 4.4, 0.3, 1, 1], ['q_Workbench', -3, 0, 4.8, 0, 1.2, 1], ['q_Barrel', 1, 0, 4.2, 0, 1.1, 2], ['Prop_Wagon', 8.4, 0, -4.6, 0.5, 1, 3], ['q_Axe_Bronze', -1, 0.8, 4.6, 0.4, 1.3, 1]],
    make: [['wheel', 1, -6.9, 2.3, 0, 2.7], ['sign', 1, 'SAWMILL', 3, 3.05, 3.3, 3, '#3f5a2c', '#fff0c0']],
  },
  // Dragon Roost: a squat stone tower with a giant nest on top and a stable for the keeper
  roost: {
    look: { roof: 'teal', plaster: 'stone' },
    blocks: [
      { x0: -5, z0: -3, w: 6, d: 6, roof: 'flat', storeys: [{ room: 'roost_hatch', mat: 'brick', floor: 'Floor_UnevenBrick', sides: { front: 'WEW', left: 'WPW', back: 'PWP', right: '---' } }, { mat: 'brick', sides: { front: 'PWP', left: 'PWP', back: 'PwP', right: 'PWP' } }, { min: 2, mat: 'brick', sides: { front: 'wPw', left: 'wPw', back: 'wPw', right: 'wPw' } }] },
      { x0: 1, z0: -3, w: 6, d: 4, roof: 'x', dormers: [0], storeys: [{ min: 1, mat: 'plaster', sides: { front: 'AWF', left: '--', back: 'PPP', right: 'Ww' } }] },
    ],
    extras: [['q_Cauldron', 3, 0, 3, 0, 1.6, 1], ['q_FarmCrate_Carrot', 5, 0, 2.4, 0.2, 1.2, 1], ['q_Barrel', 6.4, 0, 2, 0, 1.1, 1], ['q_Torch_Metal', -3.1, 1.7, 3.1, 0, 1.5, 1], ['q_Torch_Metal', -0.9, 1.7, 3.1, 0, 1.5, 1], ['q_Cage_Small', 4.4, 0, 3.6, 0.4, 1.4, 3], ['Prop_Vine6', -2, 5.2, 3.05, 0, 0.8, 2]],
    make: [['drape', 2, -4.2, 5.8, 3.12, 0xe8622c, 0xffd24a, 3, 0.9], ['drape', 2, 0.2, 5.8, 3.12, 0x2f9bd6, 0xffd24a, 3, 0.9]],
  },
  // Stargazer Tower: tall and slim with a purple hat, a study wing and a telescope balcony
  tower: {
    look: { roof: 'purple', plaster: 'blue' },
    blocks: [
      { x0: -4, z0: -3, w: 6, d: 6, roof: 'tower', roofH: 1.35, storeys: [{ room: 'star_study', mat: 'brick', floor: 'Floor_WoodDark', sides: { front: 'SES', left: 'WPW', back: 'PWP', right: '---' } }, { mat: 'brick', sides: { front: 'PWP', left: 'PWP', back: 'PWP', right: 'PWP' } }, { min: 2, sides: { front: 'GWG', left: 'GWG', back: 'GWG', right: 'GWG' } }, { room: 'star_obs', min: 3, sides: { front: 'SDS', left: 'wWw', back: 'wWw', right: 'wWw' } }] },
      { x0: 2, z0: -3, w: 4, d: 4, roof: 'x', chimney: [1, -1], storeys: [{ min: 1, mat: 'brick', sides: { front: 'SP', left: '--', back: 'PP', right: 'WP' } }] },
    ],
    extras: [['q_Book_Stack_1', 3, 0, 2, 0, 1.6, 1], ['q_BookStand', 0.8, 0, 4.6, 0, 1.3, 2], ['q_Lantern_Wall', -2.1, 1.15, 3.05, 0, 1.0, 1], ['q_Lantern_Wall', 0.1, 1.15, 3.05, 0, 1.0, 1], ['Prop_Vine6', -1, 4.4, 3.05, 0, 0.9, 2]],
    make: [['balcony', 3, -1, 9.05, 3.05, 2], ['telescope', 2, 4, 0, 4, -0.4], ['drape', 2, -3.2, 5.9, 3.12, 0x4a3a8a, 0xffe08a, 3, 0.9], ['drape', 2, 1.2, 5.9, 3.12, 0x4a3a8a, 0xffe08a, 3, 0.9]],
  },
  // Hearthcove Keep: a small castle, the biggest building in town
  keep: {
    look: { roof: 'blue', plaster: 'stone' },
    blocks: [
      { x0: -3, z0: -5, w: 6, d: 8, roof: 'z', storeys: [{ room: 'keep_hall', mat: 'brick', floor: 'Floor_Brick', sides: { front: 'WEW', left: '----', back: 'PWP', right: '----' } }, { room: 'keep_throne', mat: 'brick', sides: { front: 'WWW', left: 'PWWP', back: 'PWP', right: 'PWWP' } }, { min: 2, mat: 'brick', sides: { front: 'wWw', left: 'PWWP', back: 'PWP', right: 'PWWP' } }] },
      { x0: -9, z0: -5, w: 6, d: 6, roof: 'flat', storeys: [{ mat: 'brick', sides: { front: 'WPW', left: 'PWP', back: 'PWP', right: '---' } }, { min: 2, mat: 'brick', sides: { front: 'wWw', left: 'PWP', back: 'PWP', right: 'PPP' } }] },
      { x0: 3, z0: -5, w: 6, d: 6, roof: 'flat', storeys: [{ room: 'keep_vault', mat: 'brick', sides: { front: 'WPW', left: '---', back: 'PWP', right: 'PWP' } }, { min: 2, mat: 'brick', sides: { front: 'wWw', left: 'PPP', back: 'PWP', right: 'PWP' } }] },
      { x0: -13, z0: -3, w: 4, d: 4, roof: 'tower', roofH: 1.25, storeys: [{ mat: 'brick', sides: { front: 'wP', left: 'PP', back: 'PP', right: 'PP' } }, { mat: 'brick', sides: { front: 'Pw', left: 'wP', back: 'PP', right: 'PP' } }, { min: 2, mat: 'brick', sides: { front: 'wP', left: 'Pw', back: 'PP', right: 'PP' } }, { min: 3, mat: 'brick', sides: { front: 'ww', left: 'ww', back: 'ww', right: 'ww' } }] },
      { x0: 9, z0: -3, w: 4, d: 4, roof: 'tower', roofH: 1.25, storeys: [{ mat: 'brick', sides: { front: 'Pw', left: 'PP', back: 'PP', right: 'PP' } }, { mat: 'brick', sides: { front: 'wP', left: 'PP', back: 'PP', right: 'wP' } }, { min: 2, mat: 'brick', sides: { front: 'Pw', left: 'PP', back: 'PP', right: 'Pw' } }, { min: 3, mat: 'brick', sides: { front: 'ww', left: 'ww', back: 'ww', right: 'ww' } }] },
    ],
    extras: [['q_Torch_Metal', -1.3, 1.8, 3.1, 0, 1.6, 1], ['q_Torch_Metal', 1.3, 1.8, 3.1, 0, 1.6, 1], ['q_Banner_1', -6, 0, 3, 0, 1.4, 1], ['q_WeaponStand', 6, 0, 3, 0, 1.3, 2], ['q_Dummy', 8.4, 0, 3.4, -0.3, 1.3, 2], ['q_Dummy', 10, 0, 3.8, -0.5, 1.3, 3], ['Prop_Vine6', -6, 2.6, 1.05, 0, 0.9, 2], ['Prop_Vine5', 7.4, 2.8, 1.05, 0, 1, 3]],
    make: [['drape', 1, -2.2, 5.8, 3.12, 0x2f5fae, 0xf2c94c, 3.2, 1], ['drape', 1, 2.2, 5.8, 3.12, 0x2f5fae, 0xf2c94c, 3.2, 1], ['flag', 2, -6, 7, -2, 0x2f5fae, 1], ['flag', 2, 6, 7, -2, 0x2f5fae, 1], ['flag', 3, 0, 13.2, 2.4, 0xf2c94c, 1]],
  },
};

// little moves for the animals: hens peck and wander, the others graze and look around
export function stepCritter(o, t, dt) {
  const c = o.userData.critter, k = t * (c.kind === 'hen' ? 1 : 0.45) + c.ph, h = c.head;
  if (c.kind === 'hen') { const w = Math.sin(k * 0.5) > 0.1; if (w) { const a = c.ph + Math.floor(k / 6.283 * 0.5) * 2.4; const tx = c.x + Math.cos(a) * 1.3, tz = c.z + Math.sin(a) * 1.3, dx = tx - o.position.x, dz = tz - o.position.z, L = Math.hypot(dx, dz); if (L > 0.1) { o.rotation.y = Math.atan2(dx, dz); o.position.x += dx / L * dt * 0.9; o.position.z += dz / L * dt * 0.9; o.position.y = Math.abs(Math.sin(t * 11 + c.ph)) * 0.07 } h.rotation.x = 0 } else { const p = Math.max(0, Math.sin(t * 6 + c.ph)); h.rotation.x = p * 0.9; h.position.y = c.hy - p * 0.34; o.position.y = 0 } }
  else { const g = Math.max(0, Math.min(1, Math.sin(k) * 2.4)); h.rotation.x = g * 0.7 + Math.sin(t * 5 + c.ph) * 0.05 * g; h.position.y = c.hy - g * (c.kind === 'sheep' ? 0.55 : 0.8); h.rotation.y = (1 - g) * Math.sin(k * 1.7) * 0.5 }
}

// tops of the chimneys that are built at this level (for the smoke), in kit units
export function chimneyTops(spec, lv) {
  return spec.blocks.filter(b => b.chimney).map(b => { const n = b.storeys.filter(s => (s.min || 1) <= lv); if (!n.length) return null; const d = n[n.length - 1].d || b.d; return [b.x0 + b.w / 2 + b.chimney[0], n.length * STOREY + 0.8 + (b.chimney[2] || 1) * 2.7, b.z0 + d / 2 + b.chimney[1]] }).filter(Boolean);
}
export function houseHeight(spec, lv) { return Math.max(3, ...spec.blocks.map(b => { const n = b.storeys.filter(s => (s.min || 1) <= lv).length; return n ? n * STOREY + (b.roof === 'tower' ? b.w / 4 * 5.6 * (b.roofH || 1) : b.roof === 'flat' ? 1.4 : 4.6) : 0 })) }
export const critter = (THREE, kind, x, y, z, ry) => MAKE.critter(THREE, null, kind, x, y, z, ry);
