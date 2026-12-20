# CluckYeah · stretch, study, breathe

A full-screen desk clock for my Android tablet, with a chick who helps me stretch, study and breathe.
Every day I stretch, he grows (egg → rooster) and a new outfit unlocks in his closet.

Open it: https://itsmejeki.github.io/cluckyeah/

## Files
- `index.html` – the page
- `css/app.css` – layout and the smooth paper cards
- `css/motion.css` – chick and reward motion (only his parts move)
- `js/data.js` – puns, stretch routines and tips, breathing techniques, growth stages
- `js/art.js` – the layered chick drawings and rewards (generated, don't hand-edit)
- `js/app.js` – the app
- `assets/` – background photos, chick SVGs, reward SVGs
- `fonts/` + `css/fonts.css` – the 8 fonts, bundled for offline use
- `manifest.webmanifest`, `icons/`, `sw.js` – home-screen install and offline (bump VERSION in sw.js when files change)

Progress is saved on the tablet (localStorage), not here, so updating these files never erases it.

© 2026 CluckYeah
