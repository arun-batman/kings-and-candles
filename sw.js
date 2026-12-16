// Keeps the game's own files on the device so it opens offline. Prices are saved separately, by market.js.
// scripts/build.sh replaces "dev" with a fingerprint of the files, so every change ships as a new version.
const V='dev',CACHE='tk-shell-'+V;
const FILES=['index.html','market.js','lessons.js','art.js','app.js','install.js','firebase-config.js','cloud.js','manifest.webmanifest','fonts/lilita-one.woff2','fonts/nunito.woff2','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-180.png'];
const root=new URL('./',self.location).href,urls=new Map(FILES.map(f=>[root+f,f]));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
 await Promise.all(FILES.map(async f=>{const r=await fetch(`${root}${f}?v=${V}`,{cache:'reload'});if(!r.ok)throw Error(f);await c.put(root+f,r)}))})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('tk-shell-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='use')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const k=u.origin+u.pathname,key=k===root?root+'index.html':k;if(!urls.has(key))return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fetch(e.request)))});
