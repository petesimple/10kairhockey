// Cache one complete release for offline play. Never touch browser save storage.
const RELEASE = '1.6.16';
const SCOPE = new URL(self.registration.scope);
const PREFIX = '10k-hours-pwa:' + SCOPE.pathname + ':';
const CACHE = PREFIX + RELEASE;
const PAGES = ['./','index.html','Intro.html','Start.html','LVL1.html','LVL2.html','LVL3.html','LVL4.html','LVL5.html','LVL6.html','LVL7.html','transition1-2.html','transition2-3.html','transition3-4.html','transition5-6.html','transition6-7.html','parade-preview.html','Arizona.html'];
const SCRIPTS = ['lives.js','test-mode.js','retry.js','mobile-layout.js','mobile-layout.css','music.js','intro.js','arcade-motion.js','direction-hint.js','arcade.js','combat.js','coop.js','economy.js','locker.js','save.js','pause.js','photon-gear.js','photon-art.js','potato-art.js','idaho-bg.js','pwa.js','state-art.js','familiars.js','worlds-rankings.js','worlds-art.js','parade.js','arizona.js'];
const IMAGES = ['10Klogo.png','10KQuest.png','party.png','intro-coach.png','state-atlas-1.png','state-atlas-2.png','state-atlas-3.png','idaho-sprites.png','photon-sprites.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png','apple-touch-icon.png'];
const TRACKS=['01-clubhouse','02-super-rad','03-chicago','04-idaho','05-photon','06-state','07-worlds','08-locker','09-intermission','10-shop','11-arizona'].map(n=>'music/'+n+'.mp3');
const ASSETS = [...TRACKS,...SCRIPTS.map(name=>name+'?v='+RELEASE), ...IMAGES, 'manifest.webmanifest','world-rankings.json'];
const url = path => new URL(path, SCOPE).href;
const pageURLs = new Set(PAGES.map(url));
const assetURLs = new Set(ASSETS.map(url));

self.addEventListener('install', event => {
  // Download every route and its dependencies; reject incomplete installations.
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    try{
      await cache.addAll([...PAGES,...ASSETS].map(path=>new Request(url(path),{cache:'reload'})));
    }catch(error){
      await caches.delete(CACHE);
      throw error;
    }
  })());
  // No skipWaiting: an active play session finishes on the existing release.
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});

async function page(request, canonical){
  // Fresh HTML online, but a complete tested snapshot when offline.
  const cache=await caches.open(CACHE);
  try{
    const response=await fetch(request,{cache:'no-cache'});
    if(response.ok)return response;
    const fallback=await cache.match(canonical);
    return fallback||response;
  }catch(error){
    const fallback=await cache.match(canonical);
    if(fallback)return fallback;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const target=new URL(request.url);
  if(target.origin!==SCOPE.origin || !target.pathname.startsWith(SCOPE.pathname))return;
  // A save/resume query is kept in the browser's navigation URL. Only the cached
  // HTML lookup removes the query. No player data is written to the cache.
  const canonical=new URL(target.pathname,SCOPE.origin).href;
  if(request.mode==='navigate'&&pageURLs.has(canonical)){
    event.respondWith(page(request,canonical));
    return;
  }
  if(assetURLs.has(target.href)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return await cache.match(request)||fetch(request);
    })());
  }
  // Unrecognized URLs, external requests, and the controller bridge are untouched.
});
