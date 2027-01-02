/* CluckYeah offline helper: keeps the app on the device so it opens without internet.
   Change VERSION whenever any file changes, so devices pick up the update. */
const TEST=/\/next\//.test(location.pathname),PRE=TEST?'cluckyeah-next-':'cluckyeah-',VERSION=PRE+'2.0.0';
const FILES=["./",
 "index.html",
 "privacy.html",
 "manifest.webmanifest",
 "icons/icon.svg",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "app/animals.js",
 "app/app.js",
 "app/art.js",
 "app/core.js",
 "app/data.js",
 "app/desk.js",
 "app/figures.js",
 "app/fredoka.woff2",
 "app/gaegu-latin-700-normal.woff2",
 "app/grandstander-latin-800-normal.woff2",
 "app/house.js",
 "app/itim-latin-400-normal.woff2",
 "app/maker.webp",
 "app/mali-latin-700-normal.woff2",
 "app/more.js",
 "app/motion.css",
 "app/move.js",
 "app/nunito-latin-600-normal.woff2",
 "app/nunito-latin-800-normal.woff2",
 "app/patrick-hand-latin-400-normal.woff2",
 "app/roam.js",
 "app/seasons.js",
 "app/siopao.js",
 "app/sniglet-latin-800-normal.woff2",
 "app/style.css",
 "app/turns.js",
 "app/voices.js",
 "app/yard.js",
 "app/scenes/afternoon.webp",
 "app/scenes/evening.webp",
 "app/scenes/fall.webp",
 "app/scenes/morning.webp",
 "app/scenes/rainy.webp",
 "app/scenes/stormy.webp",
 "app/scenes/sunset.webp",
 "app/scenes/winter.webp"];
const mine=k=>k.startsWith(PRE)&&(TEST||!k.startsWith('cluckyeah-next-'))&&k!==VERSION;   // never touch the other apps' files on this site
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(mine).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;   // the weather always goes online
 if(!TEST&&u.pathname.includes('/next/'))return;
 e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
