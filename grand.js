// Hand-built pieces for the landmarks: Temple, Dragon Roost, Stargazer Tower and Keep.
// Same shape as PROC in main.js: each takes the entry from rooms.js and returns a Group in room units (walls at ±5).
export function grandPieces(THREE, T) {
  const { mat, mbox, iget, tex: toTex } = T, PI = Math.PI;
  const grp = (x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; return g };
  const put = (g, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o };
  const cyl = (g, r0, r1, h, m, x, y, z, n = 16) => put(g, new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z);
  const ball = (g, r, m, x, y, z, n = 14) => put(g, new THREE.SphereGeometry(r, n, Math.max(6, n * 0.7 | 0)), m, x, y, z);
  const metal = (c, o = {}) => mat(c, { metalness: 0.45, roughness: 0.32, ...o });
  const lit = c => new THREE.MeshBasicMaterial({ color: c });
  const starGeo = (r, d = 0.1) => { const s = new THREE.Shape(); for (let k = 0; k <= 10; k++) { const a = k / 10 * 2 * PI + PI / 2, q = k % 2 ? r * 0.45 : r; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q) } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * 0.08, bevelThickness: r * 0.08, bevelSegments: 1 }) };
  const moonGeo = (r, d = 0.1) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0.9, 2 * PI - 0.9, false); s.absarc(r * 0.45, 0, r * 0.8, 2 * PI - 1.35, 1.35, true); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }) };
  const flame = (g, x, y, z, s = 1, c = 0xffb040) => { const a = put(g, new THREE.ConeGeometry(0.07 * s, 0.26 * s, 7), lit(c), x, y + 0.13 * s, z); a.castShadow = false; return a };
  const canvas = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h); return toTex(cv) };
  const star2 = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI - PI / 2, q = k % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.closePath(); c.fill() };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const egg = (g, x, y, z, c, s = 1) => { const e = ball(g, 0.26 * s, mat(c, { roughness: 0.45 }), x, y, z); e.scale.set(1, 1.3, 1); const d = mat(0xfff4dc); for (let k = 0; k < 7; k++) { const a = k * 2.4, h = -0.2 + k * 0.08, q = ball(g, 0.05 * s, d, x + Math.cos(a) * 0.235 * s * Math.sqrt(1 - h * h), y + h * 1.25 * s * 0.9, z + Math.sin(a) * 0.235 * s * Math.sqrt(1 - h * h), 8); q.castShadow = false } return e };
  const crown = (g, x, y, z, s, m) => { const c = grp(x, y, z); c.scale.setScalar(s); g.add(c); const r = put(c, new THREE.CylinderGeometry(0.3, 0.27, 0.2, 18, 1, true), m.clone(), 0, 0.1, 0); r.material.side = THREE.DoubleSide; for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; const t = put(c, new THREE.ConeGeometry(0.1, 0.26, 4), m, Math.cos(a) * 0.29, 0.3, Math.sin(a) * 0.29); t.rotation.y = -a; ball(c, 0.045, mat([0xd23a4a, 0x3a8ad2, 0x3ab06a][k % 3], { roughness: 0.2 }), Math.cos(a) * 0.29, 0.46, Math.sin(a) * 0.29, 8) } return c };
  const flatTex = (g, tx, w, d, x, y, z, round) => { const m = new THREE.Mesh(round ? new THREE.CircleGeometry(w, 48) : new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 })); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m };
  const P = {
    // a piece from the house builder (drape, telescope…)
    piece(p) { const o = T.piece(THREE, p.f, ...p.at, ...(p.a || [])); if (p.ry != null) o.rotation.y = p.ry; if (p.s) o.scale.setScalar(p.s); if (p.f === 'drape') o.traverse(m => m.castShadow = false); return o },
    stars(p) {
      const g = grp(), m = mat(0xffe690, { emissive: 0xffd040, emissiveIntensity: 0.9 }), b = mat(0xcfe4ff, { emissive: 0x9ac6ff, emissiveIntensity: 0.9 });
      p.at.forEach(([x, y, z], i) => { for (let k = 0; k < 5; k++) { const s = put(g, starGeo(k ? 0.1 + (k % 2) * 0.05 : 0.3, 0.08), k % 2 ? b : m, x + (k ? Math.cos(k * 1.7) * 0.6 : 0), y + (k ? Math.sin(k * 2.1) * 0.5 : 0), z + (k ? Math.sin(k * 1.3) * 0.4 : 0)); s.castShadow = false; s.rotation.y = 0.6; s.userData.bob = i * 2 + k } });
      return g;
    },
    altar(p) {
      const g = grp(p.at[0], 0, p.at[1]), st = mat(p.stone), cl = mat(p.cloth), tr = p.gold ? metal(p.trim) : mat(p.trim);
      mbox(g, 4, 0.2, 2, st, 0, 0.16, 0.1); mbox(g, 2.6, 0.95, 0.9, st, 0, 0.72, 0); mbox(g, 3, 0.16, 1.15, tr, 0, 1.26, 0); mbox(g, 0.95, 0.05, 1.22, cl, 0, 1.36, 0); mbox(g, 0.95, 0.75, 0.04, cl, 0, 0.98, 0.6); mbox(g, 0.95, 0.07, 0.05, tr, 0, 0.62, 0.61);
      for (const x of [-1.05, 1.05]) cyl(g, 0.13, 0.13, 0.9, tr, x, 0.72, 0.46, 10);
      if (p.moon) { const m = put(g, moonGeo(0.55, 0.12), metal(0xf2e2a0, { emissive: 0xf2cf63, emissiveIntensity: 0.5 }), 0, 2.05, -0.1); m.rotation.z = 0.4 }
      else { const s = put(g, new THREE.TorusGeometry(0.42, 0.07, 8, 28), p.gold ? metal(0xffc845) : metal(0x8fb8c0), 0, 1.95, -0.1); s.castShadow = true; for (let k = 0; k < 3; k++) { const w = put(g, new THREE.TorusGeometry(0.17, 0.045, 6, 14, PI), mat(0x2f8fae), -0.22 + k * 0.22, 1.88, -0.1); w.scale.y = 0.8 } }
      for (const x of [-1, 1]) { cyl(g, 0.1, 0.1, 0.36, mat(0xfffaf0), x, 1.54, 0, 10); flame(g, x, 1.74, 0) }
      return g;
    },
    pews(p) {
      const g = grp(), w = mat(p.wood); p.at.forEach(([x, z]) => { mbox(g, 2.8, 0.12, 0.75, w, x, 0.62, z); mbox(g, 2.8, 0.75, 0.1, w, x, 1.1, z + 0.4); mbox(g, 2.9, 0.1, 0.18, w, x, 1.5, z + 0.42); for (const s of [-1.36, 1.36]) { mbox(g, 0.12, 0.62, 0.8, w, x + s, 0.31, z); mbox(g, 0.12, 0.12, 0.8, w, x + s, 0.92, z) } if (p.seat) mbox(g, 2.5, 0.12, 0.66, mat(p.seat), x, 0.73, z - 0.02) }); return g;
    },
    tallcandles(p) {
      const g = grp(), m = metal(p.metal), w = mat(p.wax); p.at.forEach(([x, z]) => { cyl(g, 0.16, 0.42, 0.16, m, x, 0.16, z); cyl(g, 0.055, 0.075, 2, m, x, 1.2, z, 10); ball(g, 0.13, m, x, 1.3, z, 10); mbox(g, 1.3, 0.08, 0.1, m, x, 2.2, z); for (const [dx, h] of [[-0.6, 0.36], [0, 0.56], [0.6, 0.36]]) { cyl(g, 0.16, 0.08, 0.1, m, x + dx, 2.28, z, 12); cyl(g, 0.085, 0.085, h, w, x + dx, 2.33 + h / 2, z, 10); flame(g, x + dx, 2.33 + h, z, 1.1, p.flame) } }); return g;
    },
    // arched window with a picture made of glass
    glass(p) {
      const g = grp(...p.at), W = 2.5, H = 3.1, q = W / 2, sh = new THREE.Shape(); sh.moveTo(-q, -H / 2); sh.lineTo(q, -H / 2); sh.lineTo(q, H / 2 - q); sh.absarc(0, H / 2 - q, q, 0, PI, false); sh.lineTo(-q, -H / 2);
      const col = { wave: ['#bfe8f2', '#8fd0e6', '#e8f6f4', '#2f8fae', '#4fb8c8', '#ffe9a8'], sun: ['#ffe3a0', '#ffcf70', '#fff0c8', '#e8823a', '#d2504a', '#fff6c0'], moon: ['#3a4a9a', '#2c3a80', '#4c5cb4', '#22306c', '#6a5ac0', '#fdf0b8'] }[p.pic];
      const tx = canvas(400, 496, (c, w, h) => {
        const r = rnd(9); for (let y = 0; y < h; y += 62) for (let x = 0; x < w; x += 58) { c.fillStyle = col[(r() * 3) | 0]; c.fillRect(x, y, 58, 62) }
        c.fillStyle = col[5]; if (p.pic === 'moon') { c.beginPath(); c.arc(200, 170, 82, 0.7, 5.6); c.arc(240, 150, 66, 5.2, 1.1, true); c.fill(); for (const [x, y, s] of [[90, 90, 22], [310, 100, 18], [330, 240, 24], [80, 260, 18], [200, 320, 20]]) star2(c, x, y, s) }
        else { c.save(); c.translate(200, 180); for (let k = 0; k < 14; k++) { c.rotate(2 * PI / 14); c.globalAlpha = 0.55; c.beginPath(); c.moveTo(-14, -70); c.lineTo(14, -70); c.lineTo(0, -160); c.fill() } c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, 66, 0, 7); c.fill(); c.restore() }
        for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? col[4] : col[3]; c.beginPath(); c.moveTo(0, h); c.lineTo(0, 350 + k * 48); for (let x = 0; x <= w; x += 8) c.lineTo(x, 350 + k * 48 + Math.sin(x / 32 + k * 1.6) * 16); c.lineTo(w, h); c.fill() }
        c.strokeStyle = '#2a2630'; c.lineWidth = 5; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, 350 + k * 48 + Math.sin(x / 32 + k * 1.6) * 16); c.stroke() } c.beginPath(); c.arc(200, p.pic === 'moon' ? 170 : 180, p.pic === 'moon' ? 104 : 66, 0, 7); c.stroke(); for (const x of [100, 300]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() } for (const y of [120, 250]) { c.beginPath(); c.moveTo(0, y); c.lineTo(100, y); c.moveTo(300, y); c.lineTo(w, y); c.stroke() }
      });
      const geo = new THREE.ShapeGeometry(sh, 20), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / W + 0.5, uv.getY(i) / H + 0.5);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.3 })); m.position.z = 0.04; g.add(m);
      const fr = mat(p.frame); mbox(g, 0.2, H - q, 0.26, fr, -q - 0.05, -q / 2, 0.1); mbox(g, 0.2, H - q, 0.26, fr, q + 0.05, -q / 2, 0.1); mbox(g, W + 0.7, 0.18, 0.42, fr, 0, -H / 2 - 0.05, 0.16); put(g, new THREE.TorusGeometry(q + 0.05, 0.12, 8, 30, PI), fr, 0, H / 2 - q, 0.12);
      const l = new THREE.PointLight(p.pic === 'moon' ? 0x9ab0ff : p.pic === 'sun' ? 0xffd890 : 0xbfeaff, 7, 7, 1.5); l.position.set(0, 0, 1.6); g.add(l); return g;
    },
    // the great bell in its frame
    belfry(p) {
      const g = grp(), w = mat(p.wood), t = p.trim ? metal(p.trim) : mat(0x5a3b26); for (const x of [-1.7, 1.7]) { for (const z of [-1, 1]) { const l = mbox(g, 0.28, 4.6, 0.28, w, x, 2.3, z * 0.62); l.rotation.x = -z * 0.13 } mbox(g, 0.34, 0.3, 2.6, w, x, 0.22, 0); mbox(g, 0.24, 0.22, 1.5, w, x, 1.9, 0) }
      mbox(g, 4.2, 0.36, 0.4, w, 0, 4.55, 0); for (const x of [-1.7, 1.7]) mbox(g, 0.42, 0.44, 0.48, t, x, 4.55, 0);
      const b = grp(0, 4.4, 0); b.userData.swing = 1; g.add(b); const m = metal(p.metal, { side: THREE.DoubleSide }); put(b, new THREE.LatheGeometry([[0, 0], [0.38, -0.03], [0.62, -0.24], [0.72, -0.7], [0.8, -1.3], [0.98, -1.75], [1.22, -2]].map(q => new THREE.Vector2(...q)), 30), m, 0, -0.35, 0); for (const [y, r] of [[-0.95, 0.76], [-2.05, 1.06]]) { const h = put(b, new THREE.TorusGeometry(r, 0.055, 8, 32), t, 0, y, 0); h.rotation.x = PI / 2 } cyl(b, 0.12, 0.12, 0.45, t, 0, -0.18, 0, 10); cyl(b, 0.04, 0.04, 1.8, mat(0x4a4a4e), 0, -1.5, 0, 6); ball(b, 0.2, mat(0x4a4a4e), 0, -2.45, 0, 10); return g;
    },
    bellropes(p) {
      const g = grp(), r = mat(p.rope), t = mat(p.tassel); mbox(g, 2.6, 0.2, 0.24, mat(0x6e4526), 3.2, 5.05, -2.6); [[2.4, 1.2], [3.3, 1.7], [4.2, 1.35]].forEach(([x, y]) => { const h = 5 - y; cyl(g, 0.055, 0.055, h, r, x, y + h / 2, -2.6, 7); for (let k = 0; k < 4; k++) { const b = put(g, new THREE.TorusGeometry(0.065, 0.03, 6, 10), k % 2 ? t : r, x, y + 0.2 + k * 0.12, -2.6); b.rotation.x = PI / 2 } if (p.star) put(g, starGeo(0.24, 0.08), metal(p.tassel), x, y - 0.1, -2.62); else cyl(g, 0.06, 0.16, 0.4, t, x, y - 0.05, -2.6, 8) }); return g;
    },
    rail(p) {
      const g = grp(), a = mat(p.a), b = mat(p.b); mbox(g, 6.6, 0.14, 0.24, a, -1.5, 1.05, 4.55); mbox(g, 6.6, 0.12, 0.2, a, -1.5, 0.22, 4.55); for (let k = 0; k < 14; k++) put(g, new THREE.LatheGeometry([[0.05, 0], [0.1, 0.12], [0.12, 0.28], [0.05, 0.5], [0.06, 0.7]].map(q => new THREE.Vector2(...q)), 8), k % 2 ? a : b, -4.55 + k * 0.47, 0.28, 4.55); for (const x of [-4.75, 1.75]) { mbox(g, 0.3, 1.3, 0.3, a, x, 0.65, 4.55); ball(g, 0.2, b, x, 1.45, 4.55, 10) } return g;
    },
    // three nests; the dragons you keep sleep in them, an empty one has an egg
    nests(p) {
      const g = grp(), at = [[-3, -2.7, 1.3, 0.75], [0.5, -3.2, 1.25, 0.25], [-2.7, 1.5, 1.2, 0.95]], eggC = [0x4fa8c8, 0xd2604a, 0x7a5ac0];
      at.forEach(([x, z, r, ry], i) => { const n = grp(x, 0, z); g.add(n);
        if (p.cushion) { const c = mat(p.cushion), t = metal(p.trim); const q = ball(n, r * 1.12, c, 0, 0.34, 0, 24); q.scale.y = 0.32; const h = put(n, new THREE.TorusGeometry(r * 1.1, 0.07, 8, 34), t, 0, 0.34, 0); h.rotation.x = PI / 2; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; ball(n, 0.13, t, Math.cos(a) * r * 1.2, 0.34, Math.sin(a) * r * 1.2, 8) } }
        else if (p.cloud) { const c = mat(p.cloud, { emissive: p.trim, emissiveIntensity: 0.18 }); for (let k = 0; k < 11; k++) { const a = k / 11 * 2 * PI; ball(n, 0.42 + (k % 3) * 0.08, c, Math.cos(a) * r, 0.34 + (k % 2) * 0.08, Math.sin(a) * r, 12) } const b = ball(n, r, c, 0, 0.26, 0, 18); b.scale.y = 0.28; for (let k = 0; k < 3; k++) { const s = put(n, starGeo(0.13, 0.05), mat(p.straw, { emissive: p.straw, emissiveIntensity: 0.6 }), Math.cos(k * 2.1) * r * 1.2, 0.95, Math.sin(k * 2.1) * r * 1.2); s.userData.bob = k + i } }
        else { const t0 = mat(p.twig), t1 = mat(p.twig2), rr = rnd(i * 77 + 5); const t = put(n, new THREE.TorusGeometry(r, 0.3, 9, 26), t0, 0, 0.36, 0); t.rotation.x = PI / 2; for (let k = 0; k < 40; k++) { const a = k * 2.399, s = cyl(n, 0.045, 0.045, r * 1.05, k % 2 ? t0 : t1, Math.cos(a) * (r + rr() * 0.12), 0.2 + (k % 6) * 0.1, Math.sin(a) * (r + rr() * 0.12), 5); s.rotation.set(1.4 + (k % 3) * 0.12, -a, 0, 'YXZ') } const b = cyl(n, r, r * 0.9, 0.3, mat(p.straw), 0, 0.26, 0, 22); b.receiveShadow = true }
        const d = T.sleeper && T.sleeper(i); if (d) { d.o.position.set(x, 0.46, z); d.o.rotation.y = ry; g.add(d.o);
          const zz = canvas(64, 64, c => { c.fillStyle = '#ffffff'; c.strokeStyle = '#4a5a8a'; c.lineWidth = 8; c.font = '900 56px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeText('z', 32, 32); c.fillText('z', 32, 32) }); for (let k = 0; k < 3; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zz, transparent: true, depthWrite: false })); s.scale.setScalar(0.32 + k * 0.12); s.userData.zzz = { k: k / 3 + i * 0.21, x: x + 0.55, y: 0.6 + d.h, z: z + 0.35 }; s.position.set(x + 0.55 + k * 0.22, 0.6 + d.h + k * 0.4, z + 0.35); g.add(s) } }
        else { egg(g, x, 0.75, z, eggC[i], 1.35); egg(g, x + 0.5, 0.62, z + 0.3, eggC[(i + 1) % 3], 0.95) } });
      return g;
    },
    brazier(p) {
      const g = grp(p.at[0], 0, p.at[1]), m = metal(p.metal), [f0, f1] = p.flame || [0xff7a1a, 0xffd24a]; for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5, l = cyl(g, 0.055, 0.055, 1.3, m, Math.cos(a) * 0.42, 0.62, Math.sin(a) * 0.42, 7); l.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25) }
      const b = put(g, new THREE.SphereGeometry(0.72, 20, 10, 0, 2 * PI, PI / 2, PI / 2), m.clone(), 0, 1.5, 0); b.material.side = THREE.DoubleSide; b.scale.y = 0.75; const r = put(g, new THREE.TorusGeometry(0.72, 0.07, 8, 26), m, 0, 1.5, 0); r.rotation.x = PI / 2; const co = put(g, new THREE.CircleGeometry(0.68, 20), lit(p.flame ? 0x4a86e8 : 0xe0501a), 0, 1.42, 0); co.rotation.x = -PI / 2; co.castShadow = false;
      const flames = []; [[-0.3, 0.1, 0.6], [0.28, -0.12, 0.7], [0, 0, 1.05], [0.05, 0.3, 0.5]].forEach(([x, z, h], k) => { const f = put(g, new THREE.ConeGeometry(0.2, h, 7), lit(k % 2 ? f1 : f0), x, 1.45 + h / 2, z); f.castShadow = false; flames.push(f) });
      const pl = new THREE.PointLight(p.glow || 0xff8a3a, 9, 8, 1.5); pl.position.set(-0.4, 2.2, 0.7); g.add(pl); g.userData.fire = { pl, flames }; if (p.eggs) { egg(g, -1, 0.4, 0.75, 0x6ab04a); egg(g, -0.45, 0.4, 1.05, 0xe8a83a, 0.9); egg(g, 0.1, 0.4, 0.95, 0xc85a8a, 0.95); const s = cyl(g, 0.95, 0.95, 0.12, mat(0xe9c35a), -0.45, 0.12, 0.9, 18); s.castShadow = false } return g;
    },
    treats(p) {
      const g = grp(), m = metal(p.bowl), f = mat(p.food, p.glow ? { emissive: p.food, emissiveIntensity: 0.4 } : {}); p.at.forEach(([x, z], i) => { const b = put(g, new THREE.SphereGeometry(0.5, 18, 8, 0, 2 * PI, PI / 2, PI / 2), m.clone(), x, 0.42, z); b.material.side = THREE.DoubleSide; b.scale.y = 0.66; const r = put(g, new THREE.TorusGeometry(0.5, 0.05, 8, 22), m, x, 0.42, z); r.rotation.x = PI / 2; for (let k = 0; k < 9; k++) { const a = k * 2.4 + i, q = 0.1 + (k % 3) * 0.13; ball(g, 0.14, f, x + Math.cos(a) * q, 0.44 + (k < 3 ? 0.13 : 0), z + Math.sin(a) * q, 8) } }); return g;
    },
    stardesk(p) {
      const g = grp(p.at[0], 0, p.at[1]), a = mat(0x5566b4), b = metal(0xf2cf63); mbox(g, 3, 0.14, 1.3, a, 0, 1.4, 0); mbox(g, 3.1, 0.06, 1.4, b, 0, 1.32, 0); for (const x of [-1.05, 1.05]) { mbox(g, 0.75, 1.24, 1.05, a, x, 0.68, 0); for (let k = 0; k < 3; k++) { mbox(g, 0.6, 0.3, 0.04, mat(0x44559c), x, 0.32 + k * 0.38, 0.54); ball(g, 0.05, b, x, 0.32 + k * 0.38, 0.6, 8) } }
      cyl(g, 0.2, 0.28, 0.1, b, 0.95, 1.52, 0); ball(g, 0.26, mat(0x7ac0ff, { emissive: 0x4a8ad8, emissiveIntensity: 0.5, roughness: 0.2 }), 0.95, 1.86, 0); const r = put(g, new THREE.TorusGeometry(0.36, 0.025, 6, 28), b, 0.95, 1.86, 0); r.rotation.set(1.2, 0.3, 0); r.userData.spin = ['z', 0.6]; return g;
    },
    library(p) {
      const g = grp(p.at[0], 0, p.at[1]), w = mat(p.wood), t = metal(p.trim), rr = rnd(31), cs = p.night ? [0x5a6cc8, 0x8a7ad8, 0x3f8fb0, 0xc6d2ee, 0xf2cf63] : [0xa8323a, 0x2f6146, 0x2f5fae, 0xc98a3a, 0x6a3f7a]; mbox(g, 4.6, 4, 0.08, w, 0, 2.1, -0.32); for (const x of [-2.3, 0, 2.3]) mbox(g, 0.14, 4, 0.75, w, x, 2.1, 0); mbox(g, 4.9, 0.2, 0.9, t, 0, 4.15, 0); mbox(g, 4.8, 0.2, 0.85, w, 0, 0.18, 0); const ms = cs.map(c => mat(c));
      for (let s = 0; s < 4; s++) { const y = 0.28 + s * 0.95; if (s) mbox(g, 4.6, 0.09, 0.72, w, 0, y - 0.04, 0); for (const x0 of [-2.2, 0.1]) { let x = x0; const end = x0 + 2.08; while (x < end - 0.16) { const bw = 0.11 + rr() * 0.12, h = 0.52 + rr() * 0.28; if (rr() < 0.08) { x += 0.25; continue } mbox(g, bw, h, 0.46, ms[(rr() * 5) | 0], x + bw / 2, y + h / 2, 0.05); x += bw + 0.012 } } }
      return g;
    },
    starbrew(p) {
      const g = grp(p.at[0], 0, p.at[1]); const m = metal(0x3a4478); const b = ball(g, 0.85, m, 0, 0.95, 0, 22); b.scale.y = 0.9; const r = put(g, new THREE.TorusGeometry(0.66, 0.1, 8, 28), metal(0xf2cf63), 0, 1.5, 0); r.rotation.x = PI / 2; const li = put(g, new THREE.CircleGeometry(0.66, 24), mat(0x8ad0ff, { emissive: 0x5aa8ff, emissiveIntensity: 0.9 }), 0, 1.55, 0); li.rotation.x = -PI / 2; for (let k = 0; k < 3; k++) { const a = k * 2.094; cyl(g, 0.08, 0.06, 0.4, m, Math.cos(a) * 0.5, 0.22, Math.sin(a) * 0.5, 7) }
      const bm = mat(0xcfe8ff, { emissive: 0x7ac0ff, emissiveIntensity: 0.7, transparent: true, opacity: 0.8 }); for (let k = 0; k < 6; k++) { const q = ball(g, 0.07 + (k % 3) * 0.04, bm, Math.cos(k * 2) * 0.35, 1.7 + k * 0.17, Math.sin(k * 2) * 0.35, 10); q.castShadow = false; q.userData.bob = k } const s = put(g, starGeo(0.2, 0.06), mat(0xffe690, { emissive: 0xffd040, emissiveIntensity: 0.8 }), 0, 2.4, 0); s.userData.bob = 2; const l = new THREE.PointLight(0x7ab8ff, 6, 5, 1.5); l.position.set(0.3, 2.2, 0.3); g.add(l); return g;
    },
    // rug with a woven border; star: strewn with stars
    rugr(p) {
      const k0 = 512 / Math.max(p.w, p.d), tx = canvas(p.w * k0, p.d * k0, (c, w, h) => { c.fillStyle = p.a; c.fillRect(0, 0, w, h); c.strokeStyle = p.b; c.lineWidth = 9; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 3; c.strokeRect(30, 30, w - 60, h - 60); c.fillStyle = p.b; const n = 40; if (p.star) { const r = rnd(12); for (let k = 0; k < 70; k++) star2(c, 40 + r() * (w - 80), 40 + r() * (h - 80), 3 + r() * r() * 13) } else { c.globalAlpha = 0.85; for (let y = 60; y < h - 45; y += n) for (let x = 60 + ((y - 60) / n % 2) * n / 2; x < w - 45; x += n) { c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 6, y); c.lineTo(x, y + 7); c.lineTo(x - 6, y); c.fill() } } });
      const g = grp(); flatTex(g, tx, p.w, p.d, p.at[0], 0.1, p.at[1]); mbox(g, p.w, 0.03, p.d, mat(p.a), p.at[0], 0.08, p.at[1]); return g;
    },
    starrug(p) {
      const tx = canvas(512, 512, (c, w) => { c.fillStyle = '#24346e'; c.fillRect(0, 0, w, w); c.strokeStyle = '#f2cf63'; c.fillStyle = '#f2cf63'; c.lineWidth = 8; for (const r of [244, 205]) { c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke() } for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; star2(c, 256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225, 11) } c.lineWidth = 5; for (let j = 0; j < 2; j++) { c.beginPath(); for (let k = 0; k <= 3; k++) { const a = k / 3 * 2 * PI + j * PI - PI / 2; c.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200) } c.stroke() } star2(c, 256, 256, 72) });
      const g = grp(); flatTex(g, tx, p.r, 0, p.at[0], 0.1, p.at[1], 1); return g;
    },
    starmap(p) {
      const g = grp(...p.at), tx = canvas(1024, 620, (c, w, h) => { c.fillStyle = p.paper; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = p.ink; c.lineWidth = 4; c.globalAlpha = 0.5; for (const r of [120, 200, 275]) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, 7); c.stroke() } for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(w / 2 - Math.cos(k * PI / 6) * 275, h / 2 - Math.sin(k * PI / 6) * 275); c.lineTo(w / 2 + Math.cos(k * PI / 6) * 275, h / 2 + Math.sin(k * PI / 6) * 275); c.stroke() } c.globalAlpha = 1; const r = rnd(55); for (let k = 0; k < 90; k++) star2(c, 30 + r() * (w - 60), 30 + r() * (h - 60), 2 + r() * 6);
        // constellations: a dragon, a boat and a cup
        c.lineWidth = 5; for (const l of [[[90, 180], [150, 120], [215, 150], [260, 95], [300, 170], [235, 220], [160, 260]], [[700, 420], [760, 480], [880, 480], [940, 410], [815, 410], [815, 280], [900, 380]], [[740, 110], [760, 180], [820, 190], [850, 120], [740, 110]], [[430, 250], [500, 200], [590, 260], [560, 360], [460, 370], [430, 250]]]) { c.beginPath(); l.forEach(q => c.lineTo(...q)); c.stroke(); l.forEach(q => star2(c, ...q, 14)) } });
      const f = p.glow || p.frame === 0xe6b23c ? metal(p.frame) : mat(p.frame); mbox(g, 5, 3.1, 0.1, f, 0, 0, 0); const m = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 2.8), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, ...(p.glow ? { emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.7 } : {}) })); m.position.z = 0.07; g.add(m); for (const x of [-2.5, 2.5]) for (const y of [-1.55, 1.55]) ball(g, 0.13, f, x, y, 0.06, 10); return g;
    },
    dais(p) { const g = grp(p.at[0], 0, p.at[1]); cyl(g, p.r, p.r + 0.1, 0.22, mat(p.a), 0, 0.18, 0, 36); const t = put(g, new THREE.TorusGeometry(p.r - 0.12, 0.05, 6, 44), p.glow ? mat(p.b, { emissive: p.b, emissiveIntensity: 0.8 }) : metal(p.b), 0, 0.3, 0); t.rotation.x = PI / 2; return g },
    orb(p) {
      const g = grp(p.at[0], 0, p.at[1]), s = metal(p.stand); cyl(g, 0.5, 0.62, 0.16, s, 0, 0.16, 0, 20); cyl(g, 0.16, 0.26, 1, s, 0, 0.7, 0, 12); cyl(g, 0.46, 0.18, 0.24, s, 0, 1.28, 0, 18); const o = ball(g, 0.6, mat(p.col, { emissive: p.col, emissiveIntensity: 0.55, roughness: 0.12, transparent: true, opacity: 0.88 }), 0, 1.92, 0, 26); o.castShadow = false; const c = put(g, starGeo(0.24, 0.08), lit(0xffffff), 0, 1.92, 0); c.userData.spin = ['y', 0.8]; for (let k = 0; k < (p.rings ? 2 : 1); k++) { const r = put(g, new THREE.TorusGeometry(0.8 + k * 0.14, 0.03, 6, 40), metal(0xf2cf63), 0, 1.92, 0); r.rotation.set(1.1 + k * 0.9, 0.3, 0); r.userData.spin = ['z', 0.5 - k] } const l = new THREE.PointLight(p.col, 8, 6, 1.5); l.position.set(0.4, 2.4, 0.9); g.add(l); return g;
    },
    starfeast(p) {
      const g = grp(p.at[0], 0, p.at[1]), a = mat(0x5566b4), b = metal(0xf2cf63), pl = mat(0xe6edff); mbox(g, 4.8, 0.14, 1.9, a, 0, 1.2, 0); mbox(g, 1.1, 0.03, 2, mat(0x5a6cc8), 0, 1.29, 0); mbox(g, 4.9, 0.06, 2, b, 0, 1.11, 0); for (const x of [-1.7, 1.7]) { cyl(g, 0.2, 0.42, 1, a, x, 0.6, 0, 12); cyl(g, 0.5, 0.5, 0.1, b, x, 0.13, 0, 16) }
      for (let k = 0; k < 6; k++) { const x = -1.8 + (k % 3) * 1.6 + 0.2, z = k < 3 ? -0.62 : 0.62; cyl(g, 0.27, 0.22, 0.05, pl, x, 1.31, z, 18); ball(g, 0.11, mat([0xd2604a, 0xe8b84a, 0x7ab04a][k % 3]), x, 1.4, z, 8); const c = iget('q_Chalice'); if (c) { c.position.set(x + 0.42, 1.28, z); g.add(c) } } for (const x of [-1.2, 1.2]) { cyl(g, 0.07, 0.1, 0.4, pl, x, 1.48, 0, 10); flame(g, x, 1.7, 0, 1.2, 0x9ad0ff) } const pie = cyl(g, 0.42, 0.34, 0.2, mat(0xd8a04a), 0, 1.4, 0, 18); put(g, starGeo(0.2, 0.04), mat(0xb8742a), 0, 1.51, 0).rotation.x = -PI / 2; return g;
    },
    chandelier(p) {
      const g = grp(...p.at), m = metal(p.metal), n = 8, H = 5.75 - p.at[1]; cyl(g, 0.035, 0.035, H - 0.5, m, 0, (H + 0.5) / 2, 0, 6); ball(g, 0.2, m, 0, 0.5, 0, 12); for (const [r, y, c] of [[1.35, 0, n], [0.7, 0.55, 4]]) { const t = put(g, new THREE.TorusGeometry(r, 0.06, 8, 40), m, 0, y, 0); t.rotation.x = PI / 2; for (let k = 0; k < c; k++) { const a = k / c * 2 * PI, x = Math.cos(a) * r, z = Math.sin(a) * r; if (p.star) { const s = put(g, starGeo(0.19, 0.06), mat(0xffe690, { emissive: 0xffd040, emissiveIntensity: 0.9 }), x, y + (k % 2 ? 0.2 : -0.28), z); s.castShadow = false; s.rotation.y = 0.78 } else { cyl(g, 0.12, 0.07, 0.08, m, x, y + 0.08, z, 10); cyl(g, 0.055, 0.055, 0.28, mat(0xfffaf0), x, y + 0.25, z, 8); flame(g, x, y + 0.39, z, 0.9) } if (k % 2 === 0) { const l = cyl(g, 0.02, 0.02, Math.hypot(r, 0.9 - y * 0.6), m, x / 2, y + (0.9 - y * 0.6) / 2, z / 2, 5); l.lookAt(g.position.x + 0, 0, 0); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-x, 0.9 - y * 0.6, -z).normalize()) } } } return g;
    },
    statues(p) {
      const g = grp(), b = mat(p.base), m = p.gold ? metal(p.col) : mat(p.col, p.glow ? { emissive: p.col, emissiveIntensity: 0.18, roughness: 0.4 } : { roughness: 0.95 }); p.at.forEach(([x, z, ry]) => { mbox(g, 1.5, 0.24, 1.5, b, x, 0.18, z); mbox(g, 1.2, 0.7, 1.2, b, x, 0.6, z); mbox(g, 1.36, 0.14, 1.36, p.gold ? metal(0xe6b23c) : b, x, 1, z); const k = T.statue(m); if (k) { k.position.set(x, 1.07, z); k.rotation.y = ry; g.add(k) } }); return g;
    },
    throne(p) {
      const g = grp(0, 0, -3.7), a = p.gold ? metal(p.a) : mat(p.a), b = mat(p.b), s = mat(p.seat), t = p.gold || p.star ? metal(0xf2cf63) : mat(0x6f685f); mbox(g, 4.6, 0.22, 2.7, b, 0, 0.17, 0.4); mbox(g, 3.5, 0.22, 2.1, b, 0, 0.39, 0.15);
      mbox(g, 1.9, 0.75, 1.3, a, 0, 0.88, 0); mbox(g, 1.45, 0.2, 1.2, s, 0, 1.33, 0.05); mbox(g, 1.9, 2.5, 0.28, a, 0, 2.5, -0.6); mbox(g, 1.35, 1.8, 0.1, s, 0, 2.35, -0.42); for (const x of [-0.95, 1]) { mbox(g, 0.28, 0.8, 1.35, a, x - 0.025, 1.55, 0.02); ball(g, 0.2, t, x - 0.025, 1.98, 0.62, 12); cyl(g, 0.15, 0.17, 3.1, a, x - 0.025, 2.35, -0.6, 12); ball(g, 0.23, t, x - 0.025, 4.05, -0.6, 12) }
      const top = put(g, new THREE.CylinderGeometry(0.95, 0.95, 0.28, 28, 1, false, 0, PI), a, 0, 3.72, -0.6); top.rotation.set(PI / 2, PI / 2, 0, 'XYZ'); top.rotation.set(-PI / 2, 0, 0); top.rotation.order = 'YXZ'; top.geometry = new THREE.ExtrudeGeometry((() => { const q = new THREE.Shape(); q.absarc(0, 0, 0.95, 0, PI, false); return q })(), { depth: 0.28, bevelEnabled: false }); top.rotation.set(0, 0, 0); top.position.z = -0.74;
      if (p.star) { put(g, starGeo(0.42, 0.1), mat(0xffe690, { emissive: 0xffd040, emissiveIntensity: 0.7 }), 0, 4.15, -0.5); for (let k = 0; k < 5; k++) { const q = put(g, starGeo(0.15, 0.05), mat(0xffe690, { emissive: 0xffd040, emissiveIntensity: 0.8 }), Math.cos(k / 4 * PI) * 1.6, 4 + Math.sin(k / 4 * PI) * 0.9, -0.5); q.userData.bob = k } } else if (p.gold) { crown(g, 0, 4.55, -0.6, 1.3, metal(0xffd050)); ball(g, 0.2, mat(0xd23a4a, { roughness: 0.15 }), 0, 4, -0.42, 12) } else put(g, new THREE.CylinderGeometry(0.34, 0.34, 0.08, 6), mat(0x2f6fae), 0, 3.95, -0.44).rotation.x = PI / 2;
      return g;
    },
    pillars(p) { const g = grp(), c = mat(p.col), t = metal(p.trim); p.at.forEach(([x, z]) => { mbox(g, 1.15, 0.3, 1.15, c, x, 0.22, z); const s = cyl(g, 0.36, 0.42, 4.7, c, x, 2.7, z, 18); for (const y of [0.46, 4.95]) { const r = put(g, new THREE.TorusGeometry(0.42, 0.07, 8, 26), t, x, y, z); r.rotation.x = PI / 2 } mbox(g, 1.1, 0.4, 1.1, c, x, 5.25, z); if (p.glow) for (let k = 0; k < 5; k++) { const a = k * 2.2, q = put(g, starGeo(0.12, 0.03), mat(0xffe690, { emissive: 0xffd040, emissiveIntensity: 0.9 }), x + Math.sin(a) * 0.41, 1 + k * 0.8, z + Math.cos(a) * 0.41); q.rotation.y = a } }); return g },
    // heaps of coins (one instanced mesh)
    coins(p) {
      const g = grp(), m = metal(p.col), r = rnd(91), at = []; p.at.forEach(([x, z, R]) => { const H = R * 0.55, c = put(g, new THREE.ConeGeometry(R, H, 22), m, x, H / 2 + 0.06, z); c.castShadow = true; for (let k = 0; k < R * R * 75; k++) { const a = r() * 2 * PI, d = Math.sqrt(r()) * R * 1.08; at.push([x + Math.cos(a) * d, 0.09 + Math.max(0, H * (1 - d / R)), z + Math.sin(a) * d, a, d / R < 1 ? 0.46 : 0]) } });
      const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.045, 10), m, at.length), o = new THREE.Object3D(); at.forEach(([x, y, z, a, t], i) => { o.position.set(x, y + r() * 0.05, z); o.rotation.set(0, -a, -t + (r() - 0.5) * 0.7, 'YXZ'); o.updateMatrix(); im.setMatrixAt(i, o.matrix) }); im.castShadow = im.receiveShadow = true; g.add(im);
      const [x, z, R] = p.at[0]; if (p.crown) crown(g, x, R * 0.5, z, 1.5, metal(0xffd860)).rotation.z = 0.2; for (let k = 0; k < (p.gems ? 9 : 4); k++) { const a = k * 2.4 + 1, d = R * (0.35 + (k % 3) * 0.22); put(g, new THREE.OctahedronGeometry(0.17), mat([0xd23a4a, 0x3a8ad2, 0x3ab06a, 0xb08aff][k % 4], { roughness: 0.15, emissive: [0xd23a4a, 0x3a8ad2, 0x3ab06a, 0xb08aff][k % 4], emissiveIntensity: 0.25 }), x + Math.cos(a) * d, 0.2 + R * 0.55 * (1 - d / R), z + Math.sin(a) * d) } const l = new THREE.PointLight(p.col, 5, 5, 1.5); l.position.set(x, 1.9, z + 0.4); g.add(l); return g;
    },
    cases(p) {
      const g = grp(), w = mat(p.wood), t = p.trim === 0x6e4526 ? mat(p.trim) : metal(p.trim), gl = new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }); p.at.forEach(([x, z], i) => { mbox(g, 1.3, 1.1, 1.3, w, x, 0.6, z); mbox(g, 1.44, 0.12, 1.44, t, x, 1.2, z); mbox(g, 1, 0.14, 1, mat([0xa8323a, 0x2f5fae, 0x2f6146][i % 3]), x, 1.32, z); const b = put(g, new THREE.BoxGeometry(1.2, 1.3, 1.2), gl, x, 1.9, z); b.castShadow = false; mbox(g, 1.26, 0.08, 1.26, t, x, 2.58, z); for (const a of [-0.6, 0.6]) for (const c of [-0.6, 0.6]) mbox(g, 0.06, 1.3, 0.06, t, x + a, 1.9, z + c);
        if (i === 0) crown(g, x, 1.4, z, 1.1, metal(0xffd050)); else if (i === 1) { const q = put(g, new THREE.OctahedronGeometry(0.36), mat(0x5ab8ff, { emissive: 0x3a8ad2, emissiveIntensity: 0.5, roughness: 0.1 }), x, 1.95, z); q.userData.spin = ['y', 0.7] } else { const e = egg(g, x, 1.78, z, 0xffc845, 1.2); e.castShadow = false }
        if (p.glow) { const q = put(g, new THREE.TorusGeometry(0.4, 0.03, 6, 24), lit(0x9ad0ff), x, 1.42, z); q.rotation.x = PI / 2 } }); return g;
    },
  };
  return P;
}
