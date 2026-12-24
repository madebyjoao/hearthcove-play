// Light, seasons and weather for the town: day, dusk and night by the phone's clock, snow in winter.
// Pure helpers first (no three.js), then makeSky(), which owns the snow shader, falling snow and glowing lamps.
const lerp = (a, b, k) => a + (b - a) * k;
const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return A.map((v, i) => Math.round(lerp(v, B[i], k))).reduce((n, v) => n * 256 + v, 0) };
export const css = n => '#' + n.toString(16).padStart(6, '0');
export const isWinter = d => [11, 0, 1].includes(d.getMonth());

const DAY = { sun: 0xffe6c2, si: 2.7, hs: 0xffeccf, hg: 0x6b8fa0, hi: 1.45, fog: 0xcdeeff, sky: [0x5fb8f5, 0x9fdcff, 0xd9f3ff, 0xbfe8ff], win: 0.55, lamp: 0, flat: 1, pos: [24, 30, 14] };
const DUSK = { sun: 0xffa050, si: 2.5, hs: 0xffd8c4, hg: 0x7a78a8, hi: 1.3, fog: 0xf0b8a8, sky: [0x5c64b8, 0xd98a9a, 0xffc48e, 0xeaa890], win: 1.5, lamp: 0.75, flat: 0.8, pos: [30, 17, 12] };
const NIGHT = { sun: 0x9db8ff, si: 1.25, hs: 0x9aacea, hg: 0x3a4676, hi: 1.25, fog: 0x2a3b78, sky: [0x16205a, 0x263a80, 0x3e5ba6, 0x2c4688], win: 3.2, lamp: 1, flat: 0.42, pos: [18, 30, 16] };
const DAWN = { ...DUSK, sun: 0xffc090, sky: [0x6f8fd8, 0xf0b0b8, 0xffdcae, 0xf2c8b0], fog: 0xf6d2c4, win: 1.1, lamp: 0.4, flat: 0.88, pos: [-26, 18, 14] };
const blend = (a, b, k) => ({ sun: mix(a.sun, b.sun, k), si: lerp(a.si, b.si, k), hs: mix(a.hs, b.hs, k), hg: mix(a.hg, b.hg, k), hi: lerp(a.hi, b.hi, k), fog: mix(a.fog, b.fog, k), sky: a.sky.map((v, i) => mix(v, b.sky[i], k)), win: lerp(a.win, b.win, k), lamp: lerp(a.lamp, b.lamp, k), flat: lerp(a.flat, b.flat, k), pos: a.pos.map((v, i) => lerp(v, b.pos[i], k)) });

// sunrise and sunset move with the season (about right for western Europe)
export function sunTimes(d) { const n = (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5, k = (1 + Math.cos((n - 172) / 365 * 2 * Math.PI)) / 2; return { rise: 8.4 - 2.4 * k, set: 17 + 4.6 * k } }
// the light at a moment: { ...colours, night 0..1 }
export function lightAt(d) {
  const h = d.getHours() + d.getMinutes() / 60, { rise, set } = sunTimes(d);
  const keys = [[0, NIGHT, 1], [rise - 0.9, NIGHT, 1], [rise, DAWN, 0.4], [rise + 1.1, DAY, 0], [set - 1.3, DAY, 0], [set, DUSK, 0.45], [set + 0.6, DUSK, 0.6], [set + 1.5, NIGHT, 1], [24.01, NIGHT, 1]];
  for (let i = 1; i < keys.length; i++) if (h <= keys[i][0]) { const [a, A, x] = keys[i - 1], [b, B, y] = keys[i], k = Math.max(0, (h - a) / (b - a)); return { ...blend(A, B, k), night: lerp(x, y, k) } }
  return { ...NIGHT, night: 1 };
}

export function makeSky(THREE, { scene, sun, hemi, world, skyEl, boardEl, rScene, rHemi, rSun, get }) {
  const U = { snow: { value: 0 } }, seen = new WeakSet(), glass = new Set(), flats = [], dummy = new THREE.Color();
  // --- snow lying on everything that faces up ---
  const HEAD = `uniform float uSnow;
float sh2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float sn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh2(i),sh2(i+vec2(1.,0.)),f.x),mix(sh2(i+vec2(0.,1.)),sh2(i+vec2(1.,1.)),f.x),f.y);}
`;
  const BODY = kind => `#include <normal_fragment_maps>
if(uSnow>.001){
  vec3 wn=normalize((vec4(normalize(vNormal)${kind === 3 ? '' : '*(gl_FrontFacing?1.:-1.)'},0.)*viewMatrix).xyz),wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,c0=diffuseColor.rgb;
  float nz=sn2(wp.xz*3.1)*.6+sn2(wp.xz*9.7)*.4,up=smoothstep(${kind === 3 ? '-.1,.45' : '.36,.62'},wn.y+(nz-.5)*${kind === 3 ? '1.1' : '.36'}),w=${kind === 3 ? '.82' : kind === 4 ? '(.18+.5*smoothstep(.45,.7,nz))' : '.95'};
  ${kind === 2 ? 'w*=1.-.55*step(c0.r+.18,c0.b);' : kind === 1 ? `float grass=step(c0.b*1.25,c0.g)*step(c0.r*.98,c0.g),water=step(c0.r+.08,c0.b);
  w=mix(mix(.36,.98-.22*smoothstep(.6,.85,sn2(wp.xz*.55+7.)),grass),0.,water);` : ''}
  diffuseColor.rgb=mix(c0,vec3(.86,.92,1.),up*w*uSnow);
}`;
  function snowy(m, tile = false) { // kinds: 0 anything, 1 the island's tiles (roads keep some colour), 2 plain colours (ponds turn icy), 3 leaves
    for (const x of [].concat(m)) {
      if (!x || !x.isMeshStandardMaterial || seen.has(x)) continue; seen.add(x);
      if (/WindowGlass/.test(x.name)) { glass.add(x); continue }
      const kind = tile ? 1 : /Paving/.test(x.name) ? 4 : /Leaves|Leaf|Vine/.test(x.name) ? 3 : x.vertexColors && !x.map ? 2 : 0;
      x.onBeforeCompile = s => { s.uniforms.uSnow = U.snow; s.fragmentShader = HEAD + s.fragmentShader.replace('#include <normal_fragment_maps>', BODY(kind)) };
      x.customProgramCacheKey = () => 'snow' + kind; x.needsUpdate = true;
    }
  }
  // --- falling snow: a box of flakes that follows the camera ---
  const N = 620, BOX = new THREE.Vector3(34, 17, 34), pos = new Float32Array(N * 3), rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * BOX.x; pos[i * 3 + 1] = Math.random() * BOX.y; pos[i * 3 + 2] = Math.random() * BOX.z; rnd[i] = Math.random() }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); fg.setAttribute('rn', new THREE.BufferAttribute(rnd, 1));
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, at: { value: new THREE.Vector3() }, box: { value: BOX }, px: { value: 1 }, a: { value: 1 } },
    vertexShader: 'attribute float rn;uniform float t,px;uniform vec3 at,box;varying float v;void main(){vec3 p=position;p.y-=t*(.9+rn*.8);p.x+=t*.35+sin(t*.7+rn*30.)*.5;p.z+=cos(t*.5+rn*50.)*.4;vec3 o=at-vec3(box.x*.5,0.,box.z*.5);p=mod(p-o,box)+o;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.085+rn*.085)*projectionMatrix[1][1]/-m.z;v=smoothstep(0.,1.5,p.y)*(1.-smoothstep(box.y-3.,box.y,p.y));}',
    fragmentShader: 'uniform float a;varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.15,d)*a*v);}' });
  const flakes = new THREE.Points(fg, fm); flakes.frustumCulled = false; flakes.renderOrder = 9; flakes.visible = false; scene.add(flakes);
  // --- warm light around lamps, doors and the tree ---
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; { const c = gc.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) }
  const gt = new THREE.CanvasTexture(gc), poolG = new THREE.PlaneGeometry(1, 1); poolG.rotateX(-Math.PI / 2);
  const poolM = new THREE.MeshBasicMaterial({ map: gt, color: 0xff9a3c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });
  const haloM = new THREE.PointsMaterial({ map: gt, color: 0xffb45c, size: 2.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });
  let pools = null, halos = null;
  function lamps(list, spots) { // list: lamp heads [x, y, z]; spots: light on the ground [x, z, size]
    for (const o of [pools, halos]) if (o) { world.remove(o); o.geometry !== poolG && o.geometry.dispose() }
    pools = new THREE.InstancedMesh(poolG, poolM, spots.length); const M = new THREE.Matrix4(); spots.forEach(([x, z, s], i) => { M.makeScale(s, 1, s).setPosition(x, 0.03, z); pools.setMatrixAt(i, M) }); pools.renderOrder = 3; pools.frustumCulled = false;
    halos = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3)), haloM); halos.frustumCulled = false; halos.renderOrder = 8; world.add(pools, halos); show();
  }
  // coloured lights that twinkle on the big tree
  let fairy = null;
  function fairyLights(x, z, h, r) {
    if (fairy) { world.remove(fairy); fairy.geometry.dispose() }
    const n = 90, p = [], c = [], C = [0xff5a4a, 0xffd34a, 0x6ad0ff, 0x7dff8a, 0xff8ae0].map(v => new THREE.Color(v)); for (let k = 0; k < n; k++) { const y = k / n, a = k * 0.62, q = r * (1 - y) * 0.96 + 0.02; p.push(x + Math.cos(a) * q, 0.18 * h + y * h * 0.76, z + Math.sin(a) * q); const cc = C[k % 5]; c.push(cc.r, cc.g, cc.b) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); fairy = new THREE.Points(g, new THREE.PointsMaterial({ map: gt, size: 0.24, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); fairy.renderOrder = 8; world.add(fairy);
  }
  // the same lights along the eaves of restored houses (a festival prize)
  let roofs = null;
  function roofLights(p) {
    if (roofs) { world.remove(roofs); roofs.geometry.dispose(); roofs = null } if (!p.length) return;
    const C = [0xff5a4a, 0xffd34a, 0x6ad0ff, 0x7dff8a, 0xff8ae0].map(v => new THREE.Color(v)), c = []; for (let k = 0; k < p.length / 3; k++) { const q = C[k % 5]; c.push(q.r, q.g, q.b) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); roofs = new THREE.Points(g, new THREE.PointsMaterial({ map: gt, size: 0.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); roofs.renderOrder = 8; roofs.frustumCulled = false; world.add(roofs);
  }
  // unlit things (shallow water, wave lines, sparkles) are dimmed by hand
  const flat = m => { flats.push([m, m.color.clone(), m.opacity]) };
  let L = null, set = {}, winterOnly = [], fixed = null, nextAt = 0, boardK = '';
  const now = () => fixed || new Date();
  function apply() {
    const d = now(), day = set.tod === 'day'; L = day ? { ...DAY, night: 0 } : lightAt(d);
    const w = (set.snow === 2 || (set.snow !== 0 && isWinter(d))) ? 1 : 0; api.winter = !!w; api.night = L.night; U.snow.value = w;
    sun.color.set(L.sun); sun.intensity = L.si * (w ? 0.93 : 1); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi; scene.fog.color.set(L.fog); api.pos = L.pos;
    if (w && L.night < 0.7) { hemi.color.lerp(dummy.set(0xdce9ff), 0.75); sun.color.lerp(dummy.set(0xfff4ea), L.night < 0.05 ? 0.7 : 0.5) }   // keep snow white: warm light made it look like sand
    for (const m of glass) m.emissiveIntensity = L.win;
    for (const [m, c, o] of flats) { m.color.copy(c).multiplyScalar(L.flat); m.opacity = o * lerp(1, 0.75, L.night) }
    skyEl.style.background = `linear-gradient(${css(L.sky[0])} 0%,${css(L.sky[1])} 42%,${css(L.sky[2])} 70%,${css(L.sky[3])} 100%)`;
    const bk = L.night > 0.8 ? 'night' : L.night > 0.2 ? 'dusk' : ''; if (bk !== boardK) { boardK = bk; boardEl.dataset.tod = bk } boardEl.dataset.snow = w ? 1 : '';
    rHemi.intensity = lerp(1.35, 0.98, L.night); rHemi.color.set(mix(0xfff1dc, 0xc6ccf4, L.night * 0.7)); rSun.intensity = lerp(1.6, 0.75, L.night); rSun.color.set(mix(0xfff0dc, 0xa8bcff, L.night)); rScene.background.set(mix(0xaee0f5, 0x22336e, L.night)); rScene.fog.color.copy(rScene.background);
    show();
  }
  function show() { if (!L) return; poolM.opacity = L.lamp * (api.winter ? 0.8 : 0.65); haloM.opacity = L.lamp * 0.85; if (pools) pools.visible = halos.visible = L.lamp > 0.02; for (const [o, inWinter] of winterOnly) o.visible = inWinter === api.winter }
  const api = { snowy, lamps, fairyLights, roofLights, flat, night: 0, winter: false, pos: DAY.pos, state: () => L,
    season(o, inWinter) { winterOnly.push([o, inWinter]) },
    options(s) { set = s; apply() },
    fix(d) { fixed = d; apply() },             // tests: pretend it is this date and time
    now, apply,
    step(dt, t, cam, tx, tz) {
      if (t > nextAt) { nextAt = t + 20; apply() }
      flakes.visible = api.winter; if (api.winter) { fm.uniforms.t.value = t; fm.uniforms.at.value.set(tx, 0, tz + 2); fm.uniforms.a.value = lerp(0.95, 0.8, api.night) }
      if (roofs) { roofs.material.size = lerp(0.3, 0.62, api.night); roofs.material.opacity = lerp(0.8, 1, api.night) * (0.88 + Math.sin(t * 3) * 0.1) }
      if (fairy) { fairy.material.size = lerp(0.2, 0.42, api.night) * (1 + Math.sin(t * 2.2) * 0.12); fairy.material.opacity = lerp(0.85, 1, api.night) * (0.86 + Math.sin(t * 5) * 0.12) }
    },
    pixels(h) { fm.uniforms.px.value = h * 0.5 },
  };
  return api;
}
