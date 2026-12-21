const C='fafirru-app-v6';
const FILES=['./','index.html','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png','bg/clips.json',
'fonts/amiri-arabic-400-normal.woff2','fonts/amiri-arabic-700-normal.woff2','fonts/amiri-latin-400-normal.woff2','fonts/amiri-latin-700-normal.woff2',
'fonts/aref-ruqaa-arabic-700-normal.woff2','fonts/aref-ruqaa-latin-700-normal.woff2','fonts/marhey-arabic-600-normal.woff2','fonts/marhey-arabic-700-normal.woff2','fonts/marhey-latin-600-normal.woff2','fonts/marhey-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='fafirru-quran').map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;})));});
