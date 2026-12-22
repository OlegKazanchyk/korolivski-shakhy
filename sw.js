const C='royal-chess-v12';
const F=['./','./index.html','./style.css','./app.js','./ui.js','./lang.js','./sfx.js','./radio.js','./social.js','./chat.js','./crown-gold.webp','./chess-move.mp3','./manifest.webmanifest'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))));
  self.skipWaiting()});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))
    .then(()=>self.clients.claim()))});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  // радіопотоки, API радіо, шрифти та інше чуже не чіпаємо
  if(new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
    return res}).catch(()=>caches.match(r)))});
