// Hearthcove 0.16.0
const C='hearthcove-0de6f16aad',PRE=["./","index.html","app.js?v=0de6f16aad","rules.js?v=0de6f16aad","land.js?v=0de6f16aad","rooms.js?v=0de6f16aad","houses.js?v=0de6f16aad","grand.js?v=0de6f16aad","sky.js?v=0de6f16aad","fest.js?v=0de6f16aad","festui.js?v=0de6f16aad","sound.js?v=0de6f16aad","parks.js?v=0de6f16aad","placeui.js?v=0de6f16aad","story.js?v=0de6f16aad","people.js?v=0de6f16aad","storyui.js?v=0de6f16aad","icons.js?v=0de6f16aad","manifest.json","icon-180.png","icon-512.png","assets/town.glb?v=09e81d1336","assets/extra.glb?v=c320851df3","assets/interior.glb?v=065227171a","assets/house.glb?v=42966da485","assets/nature.glb?v=82b0b8f622","audio/m_day.mp3?v=26120e5f57","audio/m_eve.mp3?v=e775153a49","audio/m_fest.mp3?v=84db53d427","audio/s_build.mp3?v=5731e79858","audio/s_coin.mp3?v=34abe377fd","audio/s_level.mp3?v=85493f7373","audio/s_merge.mp3?v=89cb6c52be","audio/s_serve.mp3?v=88366b9471","audio/s_tap.mp3?v=7b97efe418","lib/three.module.min.js","lib/three.core.min.js","lib/addons/loaders/GLTFLoader.js","lib/addons/utils/BufferGeometryUtils.js","fonts/lilita.woff2","fonts/nunito-700.woff2","fonts/nunito-800.woff2","fonts/nunito-900.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.searchParams.has('check'))return; // update checks always go to the network
  const page=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
  if(page){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(e.request,c))}return n})));
});
