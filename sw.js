// Change revision when replacing static assets. Scope-specific keys support GitHub Pages subfolders.
const prefix='rubikpro:'+self.registration.scope+':',name=prefix+'1.1.0-466df08c00';
const files=[
  "./assets/fonts/jakarta.woff2",
  "./assets/fonts/nunito.woff2",
  "./assets/icons/book.webp",
  "./assets/icons/chart.webp",
  "./assets/icons/cloud.webp",
  "./assets/icons/game.webp",
  "./assets/icons/icon-180.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/mark.svg",
  "./assets/icons/puff.webp",
  "./assets/icons/read.webp",
  "./assets/icons/search.webp",
  "./assets/icons/star.webp",
  "./assets/icons/timer.webp",
  "./assets/icons/trophy.webp",
  "./css/friendly.css",
  "./css/responsive.css",
  "./css/style.css",
  "./css/themes.css",
  "./index.html",
  "./js/audio.js",
  "./js/camera-scanner.js",
  "./js/challenge.js",
  "./js/color-editor.js",
  "./js/cube-animation.js",
  "./js/cube-controls.js",
  "./js/cube-engine.js",
  "./js/cube-renderer.js",
  "./js/cube-solver.js",
  "./js/cube-validator.js",
  "./js/face-steps.js",
  "./js/guide.js",
  "./js/home.js",
  "./js/learning.js",
  "./js/lessons.js",
  "./js/main.js",
  "./js/play.js",
  "./js/records.js",
  "./js/scramble.js",
  "./js/settings.js",
  "./js/simple.js",
  "./js/solver-worker.js",
  "./js/statistics.js",
  "./js/storage.js",
  "./js/timer.js",
  "./js/ui.js",
  "./js/voice.js",
  "./manifest.json",
  "./vendor/RoundedBoxGeometry.js",
  "./vendor/cube.js",
  "./vendor/icons.js",
  "./vendor/solve.js",
  "./vendor/three.js"
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
  // A first install may claim the page immediately. Replacements wait for confirmation.
  if(!self.registration.active)await self.skipWaiting();
})()));
self.addEventListener('message',event=>{if(event.data==='activate')event.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const url=new URL(r.url);
  const key=url.pathname===new URL(self.registration.scope).pathname?new URL('index.html',self.registration.scope).href:r.url;
  event.respondWith((async()=>{
    const cache=await caches.open(name);
    return (await cache.match(key,{ignoreSearch:true}))||fetch(r);
  })());
});
