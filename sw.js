/* CluckYeah offline helper: keeps the app on the tablet so it opens without internet.
   Change VERSION whenever app files change, so the tablet picks up the update. */
const VERSION = 'cluckyeah-r8-56';
const FILES = ['./', 'index.html', 'privacy.html', 'manifest.webmanifest', 'css/fonts.css', 'css/motion.css', 'css/poses.css', 'css/app.css','css/phone.css', 'css/land.css', 'js/art.js', 'js/seasons.js', 'js/data.js', 'js/app.js', 'js/siopao.js', 'assets/siopao.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg', 'fonts/fredoka-latin-500-normal.woff2', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/fredoka-latin-700-normal.woff2', 'fonts/nunito-latin-600-normal.woff2', 'fonts/nunito-latin-700-normal.woff2', 'fonts/gaegu-latin-700-normal.woff2', 'fonts/grandstander-latin-800-normal.woff2', 'fonts/itim-latin-400-normal.woff2', 'fonts/mali-latin-700-normal.woff2', 'fonts/nunito-latin-800-normal.woff2', 'fonts/patrick-hand-latin-400-normal.woff2', 'fonts/sniglet-latin-800-normal.woff2', 'assets/chick/chick-0-egg.svg', 'assets/chick/chick-1-crack-small.svg', 'assets/chick/chick-1-cracking.svg', 'assets/chick/chick-14-young.svg', 'assets/chick/chick-2-about-to-hatch.svg', 'assets/chick/chick-21-rooster.svg', 'assets/chick/chick-3-tiny.svg', 'assets/chick/chick-7-growing.svg', 'assets/figures/01-neck-rolls.svg', 'assets/figures/02-ear-to-shoulder.svg', 'assets/figures/03-neck-side-tilts.svg', 'assets/figures/04-upper-trap-stretch.svg', 'assets/figures/05-shoulder-rolls.svg', 'assets/figures/06-shoulder-rolls-with-breath.svg', 'assets/figures/07-shoulder-stretch.svg', 'assets/figures/08-wrist-and-forearm-stretch.svg', 'assets/figures/09-side-reach.svg', 'assets/figures/10-hip-circles.svg', 'assets/figures/11-rag-doll-twists.svg', 'assets/figures/12-loose-arm-swings.svg', 'assets/figures/13-shake-out-arms-and-hands.svg', 'assets/figures/14-heel-bounces.svg', 'assets/figures/15-light-hops-in-place.svg', 'assets/figures/16-deep-breaths.svg', 'assets/figures/17-belly-breaths-with-arm-raise.svg', 'assets/figures/18-ankle-circles.svg', 'assets/figures/19-quad-stretch.svg', 'assets/figures/20-doorway-chest-opener.svg', 'assets/figures/21-calf-stretch.svg', 'assets/figures/22-standing-hip-flexor-stretch.svg', 'assets/figures/23-hamstring-stretch.svg', 'assets/figures/24-seated-spinal-twist.svg', 'assets/figures/25-butterfly-stretch.svg', 'assets/figures/26-hip-flexor-stretch.svg', 'assets/figures/27-childs-pose.svg', 'assets/figures/28-cat-cow.svg', 'assets/figures/29-thread-the-needle.svg', 'assets/figures/30-knees-to-chest.svg', 'assets/figures/31-lying-twist.svg', 'assets/figures/32-pelvic-tilts.svg', 'assets/figures/33-glute-bridge-hold.svg', 'assets/figures/34-figure-four-stretch.svg', 'assets/figures/35-legs-up-the-wall.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
