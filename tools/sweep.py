# CluckYeah screen sweep: every screen at every size, with an automatic check for buttons that are cut off or covered.
# usage: python3 sweep.py <outdir> <group>   (group = all, or one of the GROUPS keys)
import sys, json, os
from playwright.sync_api import sync_playwright

GROUPS = {
  'fold': [('Foldable, open', 1000, 900, 1000, 540), ('Foldable, open upright', 900, 1000, 540, 1000)],
  'phone-upright': [('S24 Ultra, bars', 384, 754, 384, 832), ('S24 Ultra, full', 384, 832, 384, 832), ('S24', 412, 915, 412, 915),
                    ('iPhone 14/15', 390, 844, 390, 844), ('Small phone', 360, 780, 360, 780), ('Foldable, open', 900, 1000, 540, 1000)],
  'phone-sideways': [('S24 Ultra, bars', 832, 384, 832, 384), ('S24', 915, 412, 915, 412), ('iPhone 14/15', 844, 390, 844, 390),
                     ('Small phone', 780, 360, 780, 360), ('Foldable, open', 1000, 900, 1000, 540)],
  'tablet-sideways': [('Older iPad', 1024, 768, 1024, 768), ('iPad mini', 1133, 744, 1133, 744), ('iPad Air', 1180, 820, 1180, 820),
                      ('iPad Pro 11', 1194, 834, 1194, 834), ('Galaxy Tab / Fire HD', 1280, 800, 1280, 800), ('iPad Pro 13', 1366, 1024, 1366, 1024),
                      ('Xiaomi Pad 6', 1440, 900, 1440, 900), ('WUXGA', 1920, 1200, 1920, 1200)],
  'tablet-upright': [('Older iPad', 768, 1024, 768, 1024), ('iPad mini', 744, 1133, 744, 1133), ('iPad Air', 820, 1180, 820, 1180),
                     ('Galaxy Tab / Fire HD', 800, 1280, 800, 1280), ('iPad Pro 13', 1024, 1366, 1024, 1366), ('Xiaomi Pad 6', 900, 1440, 900, 1440)],
}
SCREENS = ['Home', 'Stretch', 'Stretch running', 'Study', 'Study running', 'Breathe', 'Breathe running', 'Our chick', 'Stretch done', 'Peck the seeds']

CHECK = r"""(() => {
  const W = innerWidth, H = innerHeight, out = [];
  const name = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ((e.innerText || e.getAttribute('aria-label') || '').trim() ? ' “' + (e.innerText || e.getAttribute('aria-label')).trim().replace(/\s+/g, ' ').slice(0, 30) + '”' : '');
  const shown = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return true; };
  const els = [...document.querySelectorAll('#stage button, #stage select, #stage input, #stage .countdown, #stage .clock, #stage h1, #stage h2, .top-right button')].filter(shown);
  // inside a box that scrolls, an item can sit out of view on purpose (you scroll to it): only check the part you can see
  const clipBox = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (/(auto|scroll)/.test(c.overflowY + c.overflowX)) return x; } return null; };
  for (const e of els) {
    let r = e.getBoundingClientRect();
    const sb = clipBox(e);
    if (sb) { const q = sb.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1) continue; }
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) { out.push('cut off by the screen edge: ' + name(e)); continue; }
    if (e.closest('#seedField') || e.id === 'chickBtn') continue;
    const pts = [[.5, .5], [.2, .5], [.8, .5]];
    let hidden = 0, by = null;
    for (const [fx, fy] of pts) { const t = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (t && t !== e && !e.contains(t) && !t.contains(e)) { hidden++; by = t; } }
    if (hidden >= 2) out.push('covered: ' + name(e) + ' under ' + name(by.closest('[id]') || by));
  }
  return out;
})()"""

def run(outdir, which):
    os.makedirs(outdir, exist_ok=True)
    report = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for g in ([which] if which != 'all' else list(GROUPS)):
            for (label, w, h, sw, sh) in GROUPS[g]:
                pg = b.new_page(viewport={'width': w, 'height': h}, screen={'width': sw, 'height': sh})
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
                # skip the tour, and keep hide-and-seek Siopao away so he doesn't land in the pictures
                pg.add_init_script("localStorage.setItem('cluckyeah.v1', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('cluckyeah.v1')||'{}'),{toured:true})));localStorage.setItem('brewscool:v1',JSON.stringify({sio:false}))")
                pg.goto('http://localhost:8777/app/index.html'); pg.wait_for_timeout(2500)
                pg.wait_for_function("!document.getElementById('opening')", timeout=15000); pg.wait_for_timeout(400)
                key = f'{g}|{label}|{w}x{h}'; report[key] = {}
                n = [0]
                def shot():
                    pg.wait_for_timeout(700)
                    i = n[0]; n[0] += 1
                    pg.screenshot(path=f'{outdir}/{g}_{w}x{h}_{i:02d}.png')
                    report[key][SCREENS[i]] = pg.evaluate(CHECK)
                def home(): pg.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/back to clock|^clock$/i.test(b.textContent.trim())&&b.offsetParent);b&&b.click()})()"); pg.wait_for_timeout(400)
                ev = pg.evaluate
                shot()
                ev("document.querySelector('#home [data-go=stretch]').click()"); shot()
                ev("document.getElementById('startRoutine').click()"); pg.wait_for_timeout(1200); shot()
                ev("document.getElementById('srStop').click()"); pg.wait_for_timeout(400); home()
                ev("document.querySelector('#home [data-go=study]').click()"); shot()
                ev("document.getElementById('studyStart').click()"); shot()
                ev("document.getElementById('stStop').click()"); pg.wait_for_timeout(400); home()
                ev("document.querySelector('#home [data-go=breathe]').click()"); shot()
                ev("document.getElementById('brStart').click()"); pg.wait_for_timeout(1500); shot()
                ev("document.getElementById('brStop').click()"); pg.wait_for_timeout(400); home()
                ev("(document.querySelector('#topMenu [data-m=chick]')||document.getElementById('chickChip')).click()"); shot()
                home()
                ev("document.querySelector('#home [data-go=stretch]').click()"); pg.wait_for_timeout(400)
                ev("document.getElementById('stretchSetup').hidden=true;document.getElementById('stretchDone').hidden=false"); shot()
                ev("document.getElementById('sdGame').click()"); shot()
                if errs: report[key]['script errors'] = errs
                pg.close()
                print(key, sum(len(v) for v in report[key].values()), flush=True)
        b.close()
    json.dump(report, open(f'{outdir}/report_{which}.json', 'w'), indent=1)

if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2])
