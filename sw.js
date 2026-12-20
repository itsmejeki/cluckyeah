/* CluckYeah offline helper: keeps the app on the tablet so it opens without internet.
   Change VERSION whenever app files change, so the tablet picks up the update. */
const VERSION = 'cluckyeah-r3-2';
const FILES = ['./', 'index.html', 'privacy.html', 'manifest.webmanifest', 'css/fonts.css', 'css/motion.css', 'css/poses.css', 'css/app.css', 'js/art.js', 'js/data.js', 'js/app.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg', 'assets/photos/Evening.jpeg', 'assets/photos/Fall.jpeg', 'assets/photos/Morning.jpeg', 'assets/photos/Stormy.jpeg', 'assets/photos/afternoon.jpeg', 'assets/photos/rainy.jpeg', 'assets/photos/sunset.jpeg', 'assets/photos/winter.jpeg', 'fonts/fredoka-latin-700-normal.woff2', 'fonts/gaegu-latin-700-normal.woff2', 'fonts/grandstander-latin-800-normal.woff2', 'fonts/itim-latin-400-normal.woff2', 'fonts/mali-latin-700-normal.woff2', 'fonts/nunito-latin-800-normal.woff2', 'fonts/patrick-hand-latin-400-normal.woff2', 'fonts/sniglet-latin-800-normal.woff2', 'assets/chick/chick-0-egg.svg', 'assets/chick/chick-1-crack-small.svg', 'assets/chick/chick-1-cracking.svg', 'assets/chick/chick-14-young.svg', 'assets/chick/chick-2-about-to-hatch.svg', 'assets/chick/chick-21-rooster.svg', 'assets/chick/chick-3-tiny.svg', 'assets/chick/chick-7-growing.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // live weather always goes to the internet
  // Use the saved copy right away, and fetch a fresh one in the background for next time.
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
