/* CluckYeah core: everything the app DOES, with no layout and no design.
   The rebuilt screens call these functions and listen for their events; how things look lives in the UI code.
   Works the same upright or sideways, on any phone or tablet: nothing here knows the screen size.

   Usage:
     const app = CluckCore.create(window.DATA);      // DATA = stretches, routines, techniques, puns, nudges, stages (data.js)
     app.on('tick', e => ...); app.on('stepChange', e => ...); app.on('done', e => ...); app.on('say', e => ...)
     app.stretch.start(app.state.routine, app.state.rest, true)
*/
(function (root) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return { m: Math.floor(s / 60), s: pad(s % 60) }; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function create(D, opts = {}) {
    const KEY = opts.key || 'cluckyeah.v1';   // same key as today, so nobody loses their chick on the rebuild
    const now = opts.now || (() => Date.now());

    /* ---------- Saved data (one object in localStorage) ---------- */
    const defaults = {
      log: [],                                   // days stretched, as 'YYYY-MM-DD'
      routine: D.defaultRoutine.map(([n, s]) => ({ n, s })), rest: 10,
      studyKind: 'Study', studyMins: 25, studyBreak: 5, studyDone: 0,
      tech: 0, brLen: 3, breatheDone: 0,
      best: 0,                                   // best Peck the seeds score
      wear: { head: null, face: null, neck: null, pin: null, bg: null }, season: {}, badges: [], seenUnlocks: -1,
      todayN: null,                              // { d, n }: sessions finished today, for the "N today!" note
      nudges: true, nextNudge: 0, nudgeBag: [], ask: null,
      theme: 'honey', themeAuto: true, font: 'Gaegu', h24: false, sound: true,
      wxLoc: { name: 'Westmont, IL', lat: 41.80, lon: -87.98 }, wx: null, lastWx: null, toured: false
    };
    let S;
    try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, defaults); }
    S.wear = Object.assign({}, defaults.wear, S.wear);
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

    /* ---------- Events: the UI listens, the core never touches the page ---------- */
    const L = {};
    const on = (k, f) => ((L[k] = L[k] || []).push(f), () => L[k] = L[k].filter(x => x !== f));
    const emit = (k, e) => (L[k] || []).forEach(f => f(e));
    const say = (text, kind = 'pun') => emit('say', { text, kind });   // the chick's speech bubble

    /* ---------- Days, streaks, the chick growing up ---------- */
    const today = () => dayKey(new Date(now()));
    const doneToday = () => S.log.includes(today());
    const totalDays = () => S.log.length;
    function streak() {
      const set = new Set(S.log), d = new Date(now());
      if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);          // today not done yet still keeps yesterday's streak
      let n = 0; while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n;
    }
    function bestStreak() {
      let best = 0, run = 0, prev = null;
      for (const k of [...S.log].sort()) { const t = new Date(k + 'T12:00:00'); run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; }
      return best;
    }
    // egg (0 days) -> first crack (1) -> about to hatch (2) -> tiny chick (3) -> growing (7) -> young (14) -> rooster (21)
    const stage = () => [...D.stages].reverse().find(s => totalDays() >= s.days);
    function markToday(on = true) {
      const k = today(), had = S.log.includes(k);
      if (on && !had) S.log.push(k); if (!on && had) S.log = S.log.filter(x => x !== k);
      save(); rewards.check(); emit('chick', { stage: stage(), streak: streak() });
    }
    function countToday() { const d = new Date(now()).toDateString(); if (!S.todayN || S.todayN.d !== d) S.todayN = { d, n: 0 }; S.todayN.n++; save(); emit('today', S.todayN.n); }
    const todayCount = () => (S.todayN && S.todayN.d === new Date(now()).toDateString()) ? S.todayN.n : 0;

    /* ---------- Rewards: outfits, seasonal items, badges ---------- */
    // reward days: every stretch day = 1, every 3 study sessions = 1, every 5 breathing sessions = 1
    const credits = () => totalDays() + Math.floor(S.studyDone / 3) + Math.floor(S.breatheDone / 5);
    const rewards = {
      // outfits open on reward day 1, 3, 5, then every 5 (10, 15 ... 100); pass the outfit list from art.js
      list: [], seasonal: [], SEASON_NEED: 3,
      dayFor: i => i < 3 ? [1, 3, 5][i] : 5 * (i - 1),
      isOpen(r, i) { return r.month ? !!S.season[r.key] : credits() >= this.dayFor(i); },
      badges: [
        ['first', 'First stretch', () => totalDays() >= 1], ['s7', '7-day streak', () => bestStreak() >= 7], ['s30', '30-day streak', () => bestStreak() >= 30],
        ['d50', '50 stretch days', () => totalDays() >= 50], ['d100', '100 stretch days', () => totalDays() >= 100],
        ['study', '10 study sessions', () => S.studyDone >= 10], ['calm', '10 breathing sessions', () => S.breatheDone >= 10],
        ['season', 'First seasonal item', () => Object.keys(S.season).length > 0]
      ],
      // seasonal items: stretch 3 days in their month to keep them
      check() {
        const news = [], d = new Date(now()), mk = d.getFullYear() + '-' + pad(d.getMonth() + 1);
        if (S.log.filter(k => k.startsWith(mk)).length >= this.SEASON_NEED)
          this.seasonal.filter(r => r.month === d.getMonth() + 1 && !S.season[r.key]).forEach(r => { S.season[r.key] = d.getFullYear(); news.push(r.name); });
        const open = this.list.filter((r, i) => credits() >= this.dayFor(i)).length;
        if (S.seenUnlocks < 0) S.seenUnlocks = open;                    // first run: no flood of old unlocks
        if (open > S.seenUnlocks) { this.list.slice(S.seenUnlocks, open).forEach(r => news.push(r.name)); S.seenUnlocks = open; }
        this.badges.forEach(([k, name, ok]) => { if (!S.badges.includes(k) && ok()) { S.badges.push(k); news.push('badge: ' + name); } });
        save(); if (news.length) emit('unlocked', news); return news;
      },
      wear(slot, key) { S.wear[slot] = S.wear[slot] === key ? null : key; save(); emit('chick', { stage: stage() }); }
    };

    /* ---------- One clock for every timer: a single loop drives stretch, study, breathe and the game ---------- */
    let active = null;            // the one thing running: { kind, ... }
    setInterval(() => { if (active && active.tick) active.tick(); }, 200);
    const busy = () => !!active;
    function pausable(r) {
      r.pause = () => { if (r.paused) { r.end = now() + r.left * 1000; r.paused = false; } else { r.left = (r.end - now()) / 1000; r.paused = true; } emit('paused', { kind: r.kind, paused: r.paused }); };
      r.leftNow = () => r.paused ? r.left : (r.end - now()) / 1000;
      return r;
    }

    /* ---------- Stretch: a routine played in order, rests between, 3-2-1 beeps ---------- */
    const stretch = {
      // list: [{ n, s }] seconds each; rest: seconds between (0 = none); full: a full routine marks today as stretched
      start(list, rest = S.rest, full = true) {
        const steps = [];
        list.forEach((r, i) => { steps.push({ n: r.n, s: r.s, rest: false, idx: i }); if (rest && i < list.length - 1) steps.push({ n: list[i + 1].n, s: rest, rest: true, idx: i + 1 }); });
        active = pausable({ kind: 'stretch', steps, i: -1, full, count: list.length, list, rest, total: steps.reduce((a, s) => a + s.s, 0), lastBeep: null,
          tick() {
            const st = this.steps[this.i], left = this.leftNow(), whole = Math.ceil(left);
            const done = this.steps.slice(0, this.i).reduce((a, s) => a + s.s, 0) + (st.s - Math.max(0, left));
            emit('tick', { kind: 'stretch', left: mmss(left), progress: Math.min(1, done / this.total) });
            if (!this.paused && whole >= 1 && whole <= 3 && this.lastBeep !== whole) { this.lastBeep = whole; emit('sound', 'beepShort'); }
            if (!this.paused && left <= 0) stretch.next();
          } });
        stretch.next();
      },
      quick(secs) { this.start([{ n: 'Stretch', s: secs }], 0, false); },   // Quick timer: 30s / 45s / 1 min, doesn't mark the day
      next() {
        const r = active; if (!r || r.kind !== 'stretch') return; r.i++;
        if (r.i >= r.steps.length) return stretch.finish();
        const st = r.steps[r.i]; r.left = st.s; r.end = now() + st.s * 1000; r.lastBeep = null; r.paused = false;
        if (r.i > 0) emit('sound', 'beepLong');
        const how = D.how[st.n] || D.how.Stretch, nx = r.steps.slice(r.i + 1).find(s => !s.rest);
        emit('stepChange', { kind: 'stretch', name: st.n, rest: st.rest, number: st.idx + 1, of: r.count, how: how[0], short: D.short[st.n], feel: how[1], figure: D.figure[st.n],
          next: nx ? { name: nx.n, secs: nx.s, figure: D.figure[nx.n] } : null });
      },
      skip() { this.next(); },
      stop() { if (active && active.kind === 'stretch') { active = null; emit('stopped', 'stretch'); } },
      finish() {
        const r = active; active = null; countToday(); emit('sound', 'chime'); nudges.push();
        if (r.full) markToday(true);
        emit('done', { kind: 'stretch', count: r.count, mins: Math.max(1, Math.round(r.total / 60)), marked: doneToday(), again: () => stretch.start(r.list, r.rest, r.full) });
        say('Cluck yeah, keep going!');
      },
      // ready-made routines by "How's your day?" (Sat a lot, Stiff neck, Tight back, Sore legs, On my feet, Low energy, Lymph and fascia flow)
      routines: () => Object.keys(D.routines),
      useRoutine(name) { S.routine = D.routines[name].map(([n, s]) => ({ n, s })); if (D.noRest.includes(name)) S.rest = 0; save(); },
      startRoutine(name) { this.start(D.routines[name].map(([n, s]) => ({ n, s })), D.noRest.includes(name) ? 0 : S.rest, true); },
      edit: {   // My stretch routine: rename, change length (15s to 2 min), add, delete, rest between (0 to 30s)
        rename(i, n) { S.routine[i].n = n.trim() || 'Stretch'; save(); }, length(i, s) { S.routine[i].s = +s; save(); },
        add(n = 'Shoulder stretch', s = 30) { S.routine.push({ n, s }); save(); }, remove(i) { S.routine.splice(i, 1); save(); }, rest(s) { S.rest = +s; save(); }
      }
    };

    /* ---------- Study: a focus block, then an optional break (chime between) ---------- */
    const study = {
      kinds: D.study.kinds,               // Study, Research, Coding, Reading (the chick and desk props change with it)
      start(mins = S.studyMins) {
        S.studyMins = mins; save();
        const blocks = [{ kind: 'focus', s: mins * 60 }]; if (S.studyBreak) blocks.push({ kind: 'break', s: S.studyBreak * 60 });
        active = pausable({ kind: 'study', blocks, i: -1, mins,
          tick() { const b = this.blocks[this.i], left = this.leftNow(); emit('tick', { kind: 'study', left: mmss(left), progress: Math.min(1, 1 - Math.max(0, left) / b.s) }); if (!this.paused && left <= 0) study.next(); } });
        study.next();
      },
      next() {
        const r = active; if (!r || r.kind !== 'study') return; r.i++;
        if (r.i >= r.blocks.length) return study.finish();
        const b = r.blocks[r.i]; r.left = b.s; r.end = now() + b.s * 1000; r.paused = false; if (r.i > 0) emit('sound', 'chime');
        emit('stepChange', { kind: 'study', block: b.kind, mins: Math.round(b.s / 60), title: b.kind === 'focus' ? (D.study.bubble[S.studyKind] || S.studyKind) : 'Nest time, take a break.',
          then: r.blocks[r.i + 1] ? Math.round(r.blocks[r.i + 1].s / 60) : 0, canPlayGame: b.kind === 'break' });
      },
      skip() { this.next(); },
      stop() { if (active && active.kind === 'study') { active = null; emit('stopped', 'study'); } },
      finish() { active = null; countToday(); S.studyDone++; save(); rewards.check(); emit('sound', 'chime'); nudges.push(); emit('done', { kind: 'study' }); say('Egg-cellent focus!'); },
      setKind(k) { S.studyKind = k; save(); }, setBreak(m) { S.studyBreak = +m; save(); },
      deskStretch() { this.stop(); stretch.startRoutine('Sat a lot'); }      // "Desk stretch" button during study
    };

    /* ---------- Breathe: techniques as in/hold/out steps, rounds to fill the length ---------- */
    const breathe = {
      techniques: D.techniques,           // Box, 4-7-8, Belly, Coherent, Physiological sigh ... each { name, steps:[[kind,secs]], counts, what }
      start(tech = S.tech, mins = S.brLen) {
        S.tech = tech; S.brLen = mins; save();
        const t = D.techniques[tech], cycle = t.steps.reduce((a, [, s]) => a + s, 0), rounds = Math.max(1, Math.floor(mins * 60 / cycle));
        active = pausable({ kind: 'breathe', t, rounds, round: 1, step: -1, total: rounds * cycle, full: false,
          tick() { const left = this.leftNow(); emit('tick', { kind: 'breathe', left: Math.ceil(Math.max(0, left)), phase: this.phase, round: this.round, rounds: this.rounds }); if (!this.paused && left <= 0) breathe.next(); } });
        breathe.next();
      },
      next() {
        const r = active; if (!r || r.kind !== 'breathe') return; r.step++;
        if (r.step >= r.t.steps.length) { r.step = 0; r.round++; }
        if (r.round > r.rounds) return breathe.finish();
        const [kind, secs] = r.t.steps[r.step]; r.left = secs; r.end = now() + secs * 1000; r.phase = kind;
        if (kind === 'in' || kind === 'sip') r.full = true; if (kind === 'out') r.full = false;
        emit('sound', 'softBeep');
        // the round circle: grow on in/sip, shrink on out, stay put on hold, over `secs` seconds
        emit('stepChange', { kind: 'breathe', phase: kind, secs, cue: { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', sip: 'Sip in', rest: 'Rest' }[kind],
          circle: (kind === 'in' || kind === 'sip') ? 1 : kind === 'out' ? .62 : (r.full ? 1 : .62), round: r.round, rounds: r.rounds });
      },
      stop() { if (active && active.kind === 'breathe') { active = null; emit('stopped', 'breathe'); } },
      finish() { active = null; countToday(); S.breatheDone++; save(); rewards.check(); emit('sound', 'chime'); nudges.push(); emit('done', { kind: 'breathe' }); }
    };

    /* ---------- Peck the seeds: 60 seconds, tap seeds, gold = 3, best score kept ---------- */
    const game = {
      // field: { w, h } of the seed area in any units; the UI places seeds at x,y given as 0..1 of that area
      start() {
        const g = { kind: 'game', score: 0, end: now() + 60000, seeds: [], id: 0, nextSpawn: 0,
          tick() {
            const t = now(), left = Math.max(0, Math.ceil((this.end - t) / 1000));
            this.seeds = this.seeds.filter(s => { if (t > s.until) { emit('seedGone', s.id); return false; } return true; });
            if (t >= this.nextSpawn && this.seeds.length < 13) { game.spawn(); this.nextSpawn = t + 520; }
            emit('tick', { kind: 'game', left: mmss(left), score: this.score });
            if (left <= 0) game.finish();
          } };
        active = g; for (let i = 0; i < 8; i++) game.spawn(); say('Feeling a little peckish?');
      },
      spawn() {
        const g = active; if (!g || g.kind !== 'game') return;
        const s = { id: ++g.id, x: Math.random(), y: Math.random(), turn: Math.round(rnd(-40, 40)), gold: Math.random() < .13, until: now() + rnd(4200, 5700) };
        g.seeds.push(s); emit('seed', s);
      },
      peck(id) {   // the UI sends the chick hopping toward the seed's x
        const g = active; if (!g || g.kind !== 'game') return; const s = g.seeds.find(x => x.id === id); if (!s) return;
        g.seeds = g.seeds.filter(x => x !== s); const pts = s.gold ? 3 : 1; g.score += pts;
        emit('pecked', { id, pts, x: s.x, score: g.score }); emit('sound', s.gold ? 'peckGold' : 'peck');
      },
      finish() { const g = active; active = null; const best = g.score > S.best; if (best) { S.best = g.score; save(); } emit('done', { kind: 'game', score: g.score, best: S.best, newBest: best }); say('Egg-cellent pecking!'); },
      stop() { if (active && active.kind === 'game') { active = null; emit('stopped', 'game'); } }
    };

    /* ---------- The chick talks: puns every 90 s, a daily "Have you stretched today?", random nudges ---------- */
    const talk = {
      pun() { const p = (D.promos && Math.random() < 1 / 7) ? D.promos : D.puns; return p[Math.floor(Math.random() * p.length)]; },
      // once a day at a random minute between 9 AM and 7 PM (until 10 PM), if today isn't stretched yet
      ask(onHome) {
        const t = new Date(now()), k = dayKey(t);
        if (!S.ask || S.ask.date !== k) { S.ask = { date: k, at: 9 * 60 + Math.floor(Math.random() * 600) }; save(); }
        const mins = t.getHours() * 60 + t.getMinutes();
        return onHome && !doneToday() && mins >= S.ask.at && mins < 22 * 60;
      }
    };
    setInterval(() => { if (!active) say(talk.pun()); }, 90000);
    const nudges = {
      QUIET_FROM: 21, QUIET_TO: 8,       // never between 9 PM and 8 AM
      quiet(d) { return d.getHours() >= this.QUIET_FROM || d.getHours() < this.QUIET_TO; },
      plan(from = now(), lo = 60, hi = 120) {   // the next one comes 1 to 2 hours later, at a random time
        const t = new Date(from + rnd(lo, hi) * 60000);
        if (this.quiet(t)) { if (t.getHours() >= this.QUIET_FROM) t.setDate(t.getDate() + 1); t.setHours(this.QUIET_TO, 0, 0, 0); t.setTime(t.getTime() + rnd(0, 60) * 60000); }
        S.nextNudge = t.getTime(); save();
      },
      push(mins = 30) { if (S.nextNudge && S.nextNudge - now() < mins * 60000) this.plan(now(), mins, mins + 30); },   // just did a session: wait longer
      line() { if (!S.nudgeBag || !S.nudgeBag.length) S.nudgeBag = shuffle(D.nudges.map((_, i) => i)); const i = S.nudgeBag.shift(); save(); return D.nudges[i] || D.nudges[0]; },  // all 20 before any repeats
      // call every minute: returns a nudge to show on Home ([text, 's'|'b'|'t'] = stretch, breathe or just a thought) or null
      check(onHome, pageVisible) {
        if (!S.nudges) return null; if (!S.nextNudge) { this.plan(); return null; }
        if (now() < S.nextNudge) return null; if (this.quiet(new Date(now()))) { this.plan(now(), 0, 0); return null; }
        if (!onHome || active || !pageVisible) return null;     // try again next minute
        this.plan(); return this.line();
      }
    };

    return { state: S, save, on, emit, say, busy, today, doneToday, totalDays, streak, bestStreak, stage, markToday, todayCount, credits,
      rewards, stretch, study, breathe, game, talk, nudges, pause: () => active && active.pause && active.pause(), running: () => active && active.kind };
  }

  /* ---------- Siopao plays hide and seek (same as Brew's Cool) ----------
     Every 20 to 45 seconds, when the screen is free, he peeks in for about 3.6 seconds:
       - from the left, right, top or bottom edge (head tipped 18° or 52°, or just his eyes), or
       - from BEHIND A CARD: pick a random card at least 130 px wide that has empty room above its top edge,
         sit him just above that edge, and clip his body with a 110 × 110 box so his bottom is hidden by the card.
     He never lands on a small button or a box you type in (it tests a grid of points with elementFromPoint),
     leaves at once if the screen scrolls or gets busy, and tapping him shows an excited face and a speech bubble.
     free(): return false while a stretch is running, during the game, the opening, an open menu or tour, or battery saver.
     Code: js/siopao.js → BC.sio.side(free, lines). It only uses the screen it's on, so it works upright, sideways and on any size. */

  root.CluckCore = { create, dayKey, mmss };
})(window);

/* ---------- Android: status bar and Home buttons always showing ----------
   manifest.webmanifest: "display": "standalone" (NOT "fullscreen"), "orientation": "any".
   Google Play wrapper (TWA): display mode "standalone" and no immersive/fullscreen flag, so Android keeps the status bar on top and the
   Home / back / recents buttons visible in both orientations. Never call element.requestFullscreen() on phones.
   Lay the app out inside env(safe-area-inset-*) so nothing sits under a notch or the nav bar when it moves to the side in landscape. */
