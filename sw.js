// Hearthcove 0.11.0
const C='hearthcove-9f5304321f',PRE=["./","index.html","app.js?v=9f5304321f","rules.js?v=9f5304321f","rooms.js?v=9f5304321f","houses.js?v=9f5304321f","grand.js?v=9f5304321f","sky.js?v=9f5304321f","fest.js?v=9f5304321f","festui.js?v=9f5304321f","icons.js?v=9f5304321f","manifest.json","icon-180.png","icon-512.png","assets/town.glb?v=09e81d1336","assets/extra.glb?v=de9ee586e4","assets/interior.glb?v=065227171a","assets/house.glb?v=42966da485","assets/nature.glb?v=82b0b8f622","lib/three.module.min.js","lib/three.core.min.js","lib/addons/loaders/GLTFLoader.js","lib/addons/utils/BufferGeometryUtils.js","fonts/lilita.woff2","fonts/nunito-700.woff2","fonts/nunito-800.woff2","fonts/nunito-900.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.searchParams.has('check'))return; // update checks always go to the network
  const page=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
  if(page){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(e.request,c))}return n})));
});
