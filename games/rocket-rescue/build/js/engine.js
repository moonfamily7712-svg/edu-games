/* Screens, run order, launching, hints, combo, adaptive steps, settings and keyboard. Puzzle maths lives in puzzles/. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, $ = id => document.getElementById(id);
  let source, korean = null, C, app, cur = null, run = null, play = null, name = 'load', titleText = '';
  const S = () => RR.store.data, root = document.documentElement;

  /* ---------- settings ---------- */
  const mq = g.matchMedia ? g.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const applyMotion = () => { root.dataset.motion = (S().settings.motion == null ? mq.matches : S().settings.motion) ? 'reduced' : 'full'; };
  if (mq.addEventListener) mq.addEventListener('change', applyMotion);
  const soundLabel = () => t(S().settings.sound ? 'soundOn' : 'soundOff');
  function setSound(v) { S().settings.sound = v; if (!v) { RR.sound.stopAll(); RR.sound.hold(true); } else { RR.sound.unlock(); RR.sound.hold(false); } RR.store.save(); document.querySelectorAll('.sound-btn').forEach(paintSound); RR.announceQuiet(soundLabel()); }
  const paintSound = b => { b.replaceChildren(RR.icon(S().settings.sound ? 'sound' : 'mute')); b.setAttribute('aria-label', soundLabel()); b.title = soundLabel(); };
  const soundBtn = () => { const b = RR.iconButton('sound', '', () => setSound(!S().settings.sound), 'sound-btn'); paintSound(b); return b; };

  /* ---------- screens ---------- */
  function show(id, build) {
    RR.store.sync(); RR.store.stale = false;
    if (cur && cur.destroy) cur.destroy(); RR.speech.stop(); RR.hush(); play = null; name = id; app.replaceChildren(); root.dataset.screen = id; cur = null;
    cur = build(app) || {}; const f = cur.focus || app.querySelector('h1'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    g.scrollTo(0, 0); if (cur.shown) cur.shown(); titleText = cur.docTitle || (f ? f.textContent : ''); document.title = titleText && titleText !== t('title') ? titleText + ' \u2013 ' + t('title') : t('title');
  }

  /* ---------- language ---------- */
  function useLanguage(lang) {
    RR.setLanguage(lang); S().settings.lang = lang; RR.store.save(); C = RR.localize(source, korean);
  }
  // Draws the current screen again in the new language, keeping what the player has done
  function redraw() {
    if (cur && cur.relabel) return cur.relabel();
    if (name === 'map') return goMap();
    if (name === 'base') return goBase();
    if (!run || !run.P) return undefined;
    run.P = planetOf(run.P.id);
    if (name === 'summary') return summary();
    if (name === 'play' && play && play.item && !play.done) {
      play.item.keep = { attempt: play.attempt, misses: play.misses, hint: play.hint }; showPuzzle();
    }
    return undefined; // a solved puzzle or Hugsby's moment changes at the next step
  }
  // progress was cleared, here or in another tab: the flight in the air is not kept either
  function forgetRun() { if (run) { run.checks = {}; run.repeat = {}; run.counted = false; if (run.forget) run.forget(); } }
  // Another tab saved something. Its progress is on this screen too, at the place where she is. The language of an open tab stays.
  function otherTab() {
    if (!RR.started) return;
    RR.store.sync(); applyMotion(); document.querySelectorAll('.sound-btn').forEach(paintSound); if (!S().settings.sound) RR.sound.stopAll();
    if (!RR.store.stale || document.querySelector('dialog[open]')) return;
    RR.store.stale = false;
    if (cur && cur.refresh) return cur.refresh();
    if (!['map', 'base', 'album', 'unit'].includes(name)) return;
    const stops = () => [...app.querySelectorAll('button,summary,h1')], at = stops().indexOf(document.activeElement), y = g.scrollY;
    redraw(); const to = stops()[at]; if (to) to.focus({ preventScroll: true }); g.scrollTo(0, y);
  }
  g.addEventListener('storage', e => { if (e.key === RR.store.KEY) otherTab(); });
  g.addEventListener('pageshow', e => { if (e.persisted) otherTab(); });
  RR.store.onreset = forgetRun;
  function changeLanguage(lang) {
    useLanguage(lang); redraw();
    const pressed = document.querySelector('.lang-switch [aria-pressed=true]'); if (pressed) pressed.focus({ preventScroll: true });
    RR.announceQuiet(pressed ? pressed.textContent : '');
  }

  /* ---------- star map ---------- */
  const rank = p => ['lessons', 'playable', 'coming'].indexOf(p.status);
  const LOOK = { p1: 1, p2: 2, p3: 3, p4: 4, p5: 5 };
  function goMap() {
    run = null;
    show('map', host => {
      const clock = RR.makeClock(), letters = w => h('span.word', null, [...w].map((c, i) => h('span.lt', { style: `--i:${i};--n:${w.length}`, 'data-c': c }, c)));
      const words = t('title').split(' ');
      const h1 = h('h1.logo', null, h('span.sr', null, t('title')), h('span.logo-in.logo-back', { 'aria-hidden': 'true' }, words.map(letters)), h('span.logo-in', { 'aria-hidden': 'true' }, words.map(letters)));
      let look = 5, leads = 0; const planet = p => {
        const k = LOOK[p.id] || (look = look % 6 + 1);
        if (p.status === 'lessons') {
          const lead = h('button.pl-btn', { type: 'button', 'aria-label': `${t('playPlanet', { planet: p.name })}. ${p.label}` },
            h('span.orb', null, RR.art(p.art || 'planet-numbers')),
            h('span.tagx', null, h('b', null, p.name), h('span.pl-sub', null, p.label), h('span.go', null, RR.icon('play'), t('play'))));
          lead.addEventListener('click', () => take(lead, p));
          return h('li.pl.on' + ['.lead', '.second', '.third', '.fourth'][Math.min(3, leads++)], null, lead);
        }
        if (p.status !== 'playable') return h('li.pl.soon', null, h('span.orb', { 'aria-hidden': 'true' }, RR.art('planet-' + Math.max(3, k))), h('span.tagx', null, h('b', null, p.name), h('span', null, t('comingLater'))));
        const b = h('button.pl-btn', { type: 'button', 'aria-label': t('playPlanet', { planet: p.name }) }, h('span.orb', null, RR.art('planet-' + k)), h('span.tagx', null, h('b', null, p.name), C.isSample ? h('span.pl-sample', null, t('sampleTag')) : null, h('span.go', null, RR.icon('play'), t('play'))));
        b.addEventListener('click', () => take(b, p)); return h('li.pl.on.look-' + k, null, b);
      };
      let going = false; async function take(b, p) {
        if (going) return; going = true; RR.sound.unlock(); RR.sound.play('lever');
        if (!RR.reduced()) {
          const r = ship.getBoundingClientRect(), o = b.querySelector('.orb').getBoundingClientRect(), dx = o.left + o.width / 2 - r.left - r.width / 2, dy = o.top + o.height / 2 - r.top - r.height / 2; ship.classList.add('go'); RR.sound.play('flight', .9);
          const a0 = 32, a1 = Math.atan2(dx, -dy) * 57.3; await clock.tween(820, k => { const e = RR.ease.inOut(k), j = k < .25 ? (Math.random() - .5) * 5 : 0; ship.style.transform = `translate(${dx * e + j}px,${dy * e - Math.sin(k * Math.PI) * 30}px) rotate(${a0 + (a1 - a0) * Math.min(1, k * 2.4)}deg) scale(${1 - .72 * e})`; const q = ship.getBoundingClientRect(); fx.trail(q.left + q.width / 2, q.top + q.height * .75, 2, Math.PI / 2); });
        }
        if (p.status === 'lessons') RR.lessonPlanet.open(p); else startPlanet(p.id);
      }
      const art = RR.art('rocket', 'is-flying'), ship = h('div.map-ship', null, art); art.querySelectorAll('.rk-slot').forEach((s, i) => i < 3 && s.classList.add('on'));
      const oc = RR.art('octopus'); [1, 3].forEach((k, i) => RR.artInto(oc, '.oc-slot-' + k, 'alien-' + (i ? 3 : 1))); oc.querySelector('.oc-hold-2').classList.add('free');
      const scene = h('div.map-land', { 'aria-hidden': 'true' }, RR.art('base-ground', 'ground'), h('div.map-crew', null, [2, 4, 1, 3].map((i, k) => RR.art('alien-' + i, k % 2 ? 'is-waving' : 'is-happy'))), h('div.map-home', null, RR.art('base-1')), h('div.map-octo', null, oc));
      const el = h('section.screen.map', null, scene, ship,
        h('div.topbar', null, h('span.grow'),
          h('button.pill-btn', { type: 'button', 'aria-label': `${t('base')}. ${t('rescueCount', { count: S().rescues })}`, on: { click: goBase } }, RR.icon('base'), h('span.wide-only', null, t('base')), h('b', null, String(S().rescues))), soundBtn(), RR.iconButton('settings', t('settings'), () => settingsDialog(false))),
        h('div.logo-wrap', null, h1, h('p.tagline', null, t('tagline')), RR.languageSwitch(changeLanguage)),
        h('div.galaxy', null, C.bands.map(b => h('section.band.b-' + b.id, { 'aria-labelledby': 'band-' + b.id }, h('h2', { id: 'band-' + b.id }, b.name), h('ul', { role: 'list' }, C.planets.filter(p => p.band === b.id).sort((x, y) => rank(x) - rank(y)).map(planet))))));
      host.append(el); const fx = RR.makeFx(el, clock); fx.stripe = 3;
      return { focus: h1, docTitle: t('title'), destroy: () => clock.destroy() };
    });
  }

  /* ---------- a run of ten puzzles ---------- */
  const planetOf = id => C.planets.find(p => p.id === id), stepOf = (P, n) => P.steps.find(s => s.step === n);
  const setsOf = pid => [...new Set(C.puzzles.filter(z => z.planet === pid).map(z => z.set))].sort();
  const inSet = (pid, set) => C.puzzles.filter(z => z.planet === pid && z.set === set);
  const makeItem = (P, z, extra) => { const s = stepOf(P, z.step); return Object.assign({ z, s, isCheck: s.isCheck, isBoss: s.isBoss }, extra); };
  function startPlanet(pid) {
    const P = planetOf(pid), sets = setsOf(pid), n = S().setsPlayed[pid] || 0, set = sets[n % sets.length], next = sets[(n + 1) % sets.length];
    run = { P, T: RR.types[P.puzzleType], set, spare: inSet(pid, next).slice(), items: [], i: 0, combo: 0, stars: 0, solved: [], rescued: [], checks: {}, repeat: {}, missRow: 0, cleanRow: 0, extras: 0, counted: false, freed: 0, bossSeen: false, from: S().rescues };
    P.steps.forEach(s => inSet(pid, set).filter(z => z.step === s.step).forEach(z => run.items.push(makeItem(P, z))));
    showPuzzle();
  }
  // the nearest earlier step that is not a check, with a puzzle from the next set
  function easier(step) {
    const steps = run.P.steps.filter(s => !s.isCheck), below = steps.filter(s => s.step < step), order = (below.length ? below.reverse() : steps.slice(0, 1)).concat(steps);
    for (const s of order) { const k = run.spare.findIndex(z => z.step === s.step); if (k >= 0) return run.spare.splice(k, 1)[0]; }
    return null;
  }

  // the families of the three aliens the boss holds: the last ones freed and the next ones in turn
  const bossTrio = () => [0, 1, 2].map(k => RR.evolve.familyOf(S().rescues - run.freed + k));
  function showPuzzle() {
    const item = run.items[run.i];
    if (item.isBoss && !run.bossSeen) { run.bossSeen = true; return show('moment', host => { const m = RR.boss.moment(host, 'intro', showPuzzle, null, bossTrio()); return { focus: m.title, destroy: m.destroy }; }); }
    show('play', host => buildPlay(host, item));
  }

  function buildPlay(host, item) {
    const { P, T } = run, z = item.z, params = z.params, goal = P.goals.find(q => q.id === item.s.goal), boss = item.isBoss, first = run.i === 0 && !item.swap;
    const st = play = { item, attempt: 0, misses: 0, hint: 0, ...item.keep, startKey: '', lastKey: null, flying: false, done: false, support: item.s.support.length > 0 };
    RR.event('puzzle_started', { puzzleId: z.id, goal: item.s.goal, step: item.s.step, isCheck: item.isCheck });
    const progress = t('progress', { number: run.i + 1, total: run.items.length });
    const h1 = h('h1.p-title', { 'aria-describedby': 'facts' }, h('span.p-planet', null, P.name + '. '), h('span.p-prog', null, progress));
    const comboEl = h('div.combo', { role: 'img' }), readBtn = RR.iconButton('read', t('readAloud'), readAloud, 'read-btn');
    const lamps = h('div.lamp-box'); if (boss) lamps.append(RR.boss.lamps(run.freed));
    const head = h('header.bar', null, RR.iconButton('map', t('map'), goMap), h('div.bar-mid', null, h1, boss ? lamps : h('div.dots', { 'aria-hidden': 'true' }, run.items.map((q, i) => h('i' + (i < run.i ? '.done' : i === run.i ? '.now' : '') + (q.isBoss ? '.boss' : '')))), comboEl), RR.iconButton('help', t('showMe'), () => tutorial(true)), readBtn, RR.iconButton('pause', t('pause'), () => settingsDialog(true)));
    const stage = h('div.stage', { 'data-slot': 'stage', 'aria-hidden': 'true' }), ctl = h('div.controls', { 'data-slot': 'controls' }), prompt = h('div.prompt'), report = h('div.report'), logEl = h('ol.flight-log'), facts = h('p.sr', { id: 'facts' });
    const strip = boss ? RR.boss.strip(run.freed, null, bossTrio()) : null, alienId = RR.evolve.familyOf(S().rescues);
    const logCard = h('div.log-card', { hidden: true }, h('h2', null, t('flightLog')), logEl);
    const comp = h('div.companion', null, logCard, h('div.comp-art', { 'aria-hidden': 'true' }, boss ? null : RR.art('alien-' + alienId, 'is-waving')));
    const tip = h('p.lever-tip', { id: 'levertip', hidden: true }), leverArt = RR.art('lever');
    const lever = h('button.lever', { type: 'button', 'aria-disabled': 'true', 'aria-describedby': 'levertip' }, leverArt, h('span', null, t('launch')));
    const next = h('button.btn.next', { type: 'button', hidden: true, 'aria-describedby': 'report' }, h('span', null, t('next')), RR.icon('next'));
    const hintBtn = h('button.hint-btn', { type: 'button', 'aria-label': t('hint') }, RR.icon('hint'), h('span', null, t('hint')));
    const other = h('button.btn.other', { type: 'button', hidden: true }, RR.icon('restart'), RR.art('moon'), h('span', null, t('tryAnother')), h('small', null, t('tryAnotherNote')));
    report.id = 'report'; const foot = h('div.foot', null, other, tip, hintBtn, lever, next);
    const grid = h('div.play-grid.t-' + T.type + (boss ? '.boss' : ''), null, strip && strip.el, stage, prompt, ctl, report, comp, foot);
    host.append(h('section.screen.play', null, head, grid, facts)); layoutMode();

    const H = T.render(grid, params, {
      support: item.s.support, trackMax: item.s.rules.trackMax, alien: boss ? null : alienId, bossAlien: boss ? alienId : null, combo: run.combo, firstTry: true,
      launchNo: () => st.attempt, space: gridSpace, onChange
    });
    st.handle = H; prompt.append(H.prompt()); st.startKey = H.key();

    function gridSpace() {
      const rem = parseFloat(getComputedStyle(root).fontSize), m = root.dataset.layout, cs = getComputedStyle(grid), w = grid.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), gap = 8, used = e => e && e.offsetParent !== null ? e.offsetHeight + gap : 0;
      if (m === 'narrow') {
        const stepW = 88 + 2.5 * rem, one = w - stepW - gap < 204; grid.classList.toggle('onecol', one);
        return { w: one ? w : w - stepW - gap, h: one ? 9999 : g.innerHeight - used(head) - used(prompt) - used(foot) - used(strip && strip.el) - 72, oneCol: one };
      }
      grid.classList.remove('onecol'); return { w: 400, h: g.innerHeight - head.offsetHeight - 44, oneCol: false };
    }
    const facts_ = () => { facts.textContent = RR.spoken(T.describe(params, H.getSetting())); };
    const canLaunch = () => !st.flying && !st.done && H.ready() && H.key() !== st.startKey && H.key() !== st.lastKey;
    function paintLever() { const ok = canLaunch(); lever.setAttribute('aria-disabled', String(!ok)); leverArt.classList.toggle('is-pulled', st.flying); lever.classList.toggle('glow', first && ok && !st.attempt); if (ok || st.flying) { tip.hidden = true; tip.textContent = ''; } }
    function onChange() {
      H.setLocked(false); paintLever(); facts_(); if (first) H.glow(st.attempt ? null : null);
      const sum = report.querySelector('.sum-line'); if (sum && T.type === 'fuel-sum') { sum.remove(); }
      root.classList.remove('hit');
    }
    const paintCombo = () => {
      const n = run.combo; comboEl.setAttribute('aria-label', t('combo', { count: n }));
      comboEl.replaceChildren(...[1, 2, 3].map(i => RR.art(i <= n ? 'star-link' : 'star-link-empty')), n > 3 ? h('b', null, '\u00d7' + n) : '');
    };
    const setReport = (kind, nodes) => { report.className = 'report ' + kind; report.replaceChildren(...nodes); };
    const idle = () => { if (T.type === 'line-path') setReport('idle', [h('p.fb', null, t('tutorialLine2'))]); else setReport('idle', []); };

    async function launch() {
      if (st.flying || st.done) return; RR.sound.unlock();
      if (!canLaunch()) { tip.textContent = t('leverNeedsChange'); tip.hidden = false; RR.announce(t('leverNeedsChange')); return; }
      const setting = H.getSetting(), r = T.evaluate(params, setting), firstTry = st.attempt === 0; st.attempt++; st.lastKey = H.key(); st.flying = true; H.setLocked(true); paintLever();
      lever.setAttribute('aria-disabled', 'true'); lever.classList.add('fired'); RR.speech.stop(); RR.hush(); RR.sound.play('lever'); if (T.type === 'line-path') idle(); else report.classList.add('dim');
      const known = S().launched.includes(z.id), support = st.support || st.hint > 0, independent = r.correct && firstTry && item.isCheck && !support && !known;
      if (firstTry) {
        if (!run.counted) { run.counted = true; S().setsPlayed[P.id] = (S().setsPlayed[P.id] || 0) + 1; }
        if (!known) S().launched.push(z.id);
        if (item.isCheck) {
          if (known) run.repeat[goal.id] = 1;
          else { (run.checks[goal.id] = run.checks[goal.id] || []).push(independent); S().checks.push({ goal: goal.id, ok: independent, s: S().session }); S().checks = S().checks.slice(-60); }
        }
        RR.store.save();
      }
      RR.event('launched', { puzzleId: z.id, attempt: st.attempt, settings: setting, correct: r.correct, gap: r.gaps.map(q => ({ target: q.target, value: q.value, direction: q.direction })), tag: r.tag, supportShown: support, independent });
      await H.fly(r);
      st.flying = false; lever.classList.remove('fired');
      r.correct ? hit(r, firstTry) : miss(r, firstTry);
    }

    function hit(r, firstTry) {
      st.done = true; S().rescues++; run.rescued.push(alienId); run.solved.push({ goal: goal.id, text: r.equation });
      if (firstTry) { run.combo++; run.stars++; } paintCombo(); if (firstTry) comboEl.classList.add('bump');
      if (!item.isCheck && !item.extra) run.missRow = firstTry ? 0 : run.missRow + 1;
      run.cleanRow = firstTry && !st.hint ? run.cleanRow + 1 : 0; RR.store.save();
      const lines = H.report(r, '', null); lines.unshift(h('span.sr', null, RR.spoken(T.hitText(params, r)))); const big = lines.find(e => e.classList && e.classList.contains('rep-line')); if (big) big.querySelector('.big-sum').setAttribute('aria-hidden', 'true'); // the hidden line above already says it
      if (big && run.combo) big.append(h('span.combo-say', null, RR.art('star-link'), firstTry ? t('combo' + Math.min(3, run.combo)) : t('combo', { count: run.combo })));
      if (boss) { run.freed++; strip.react('hit', run.freed); RR.sound.play('pop'); lamps.replaceChildren(RR.boss.lamps(run.freed)); lines.push(h('p.boss-line', null, t('bossHit' + run.freed))); }
      setReport('hit', lines); comp.classList.add('hit'); const ca = comp.querySelector('.comp-art svg'); if (ca) ca.setAttribute('class', 'art is-happy');
      paintLever(); lever.hidden = true; hintBtn.hidden = true; other.hidden = true; tip.hidden = true; next.hidden = false; st.ready = performance.now() + 350; facts.textContent = RR.spoken(T.describe(params, null, r));
      next.focus({ preventScroll: true }); reveal(report); H.setLocked(true);
    }
    function miss(r, firstTry) {
      st.misses++; if (firstTry) { run.cleanRow = 0; }
      const fb = T.feedback(P, r.tag, params), lines = H.report(r, fb, r.tag); if (boss) { strip.react('miss'); RR.sound.play('giggle'); lines.push(h('p.boss-line', null, t('bossMiss'))); }
      setReport('miss', lines); H.setLocked(false); paintLever();
      if (H.log) { logEl.replaceChildren(...H.log()); logCard.hidden = false; }
      let say = T.missText(params, r); if (fb) say += ' ' + fb; if (boss) say += ' ' + t('bossMiss');
      if (st.misses === 2) { hintBtn.classList.add('offer'); hintBtn.lastChild.textContent = t('hintOffer'); hintBtn.setAttribute('aria-label', t('hintOffer')); }
      if (st.misses >= 4 && st.hint >= 2) offerOther(); RR.announce(say); reveal(report);
    }
    const offerOther = () => { if (!st.done && run.spare.length) other.hidden = false; };
    const reveal = el => { if (root.dataset.layout === 'narrow' || root.dataset.short === 'yes') el.scrollIntoView({ block: 'nearest', behavior: RR.reduced() ? 'auto' : 'smooth' }); };

    function hint() {
      if (st.flying || st.done) return; const level = Math.min(2, st.hint + 1); st.hint = Math.max(st.hint, level); RR.event('hint_opened', { puzzleId: z.id, level }); hintBtn.classList.remove('offer'); hintBtn.lastChild.textContent = t('hint'); hintBtn.setAttribute('aria-label', t('hint'));
      const q = T.hint(goal, level, params); H.showHint(q);
      if (level === 1) { let n = report.querySelector('.hint-line'); if (!n) { n = h('p.hint-line', null, RR.icon('hint'), RR.p('span', q.text)); report.prepend(n); } RR.announce(q.text); reveal(report); }
      else exampleDialog(T, goal, q, () => { if (st.misses >= 4) offerOther(); });
    }
    function swap() {
      const zz = easier(item.s.step); if (!zz) return; const it = makeItem(P, zz, { isBoss: item.isBoss, isCheck: false, swap: true }); run.items[run.i] = it; showPuzzle();
    }
    function nextPuzzle() {
      if (performance.now() < (st.ready || 0)) return; const s = item.s;
      if (!item.isCheck && !item.extra && run.missRow >= 2 && run.extras < 2) { const zz = easier(s.step); if (zz) { run.extras++; run.missRow = 0; run.items.splice(run.i + 1, 0, makeItem(P, zz, { isCheck: false, isBoss: false, extra: true })); } }
      if (s.step === 3 && !s.isCheck && run.cleanRow >= 3) { const k = run.items.map(q => q.s.step === 4 && !q.extra).lastIndexOf(true); if (k > 0 && run.items[k - 1].s.step === 4) run.items.splice(k, 1); }
      run.i++; if (run.i < run.items.length) return showPuzzle(); finish();
    }
    function readAloud() {
      if (RR.speech.active) return RR.speech.stop();
      const bits = [prompt, report].map(e => [...e.querySelectorAll('p,b.big-sum,.gap-chip,li')].filter(q => !q.closest('ol[aria-hidden]')).map(q => { const sr = q.querySelector('.sr'), n = q.querySelector('.coach-n'); return sr ? sr.textContent : n ? q.textContent.slice(n.textContent.length) : q.textContent; }).filter(Boolean).join('. ')).filter(Boolean).join('. ').replace(/([.!?])\. /g, '$1 '); RR.speech.say(bits || facts.textContent);
    }
    const paintRead = () => { readBtn.hidden = !RR.speech.available(); readBtn.classList.toggle('on', RR.speech.active); const l = t(RR.speech.active ? 'stopReading' : 'readAloud'); readBtn.setAttribute('aria-label', l); readBtn.title = l; };
    RR.speech.onchange = paintRead; paintRead();

    /* tutorials */
    let lineStep = 0; function lineTutorial() {
      const say = i => { const keys = ['tutorialLine1', 'tutorialLine2', 'tutorialLine3']; H.glow([null, 'moon', 'set'][i + 1 > 2 ? 0 : i + 1]); lever.classList.toggle('glow', i === 2);
        const btn = h('button.btn.small', { type: 'button', on: { click: () => { if (i < 2) say(i + 1); else { H.glow(null); lever.classList.remove('glow'); idle(); hintBtn.focus({ preventScroll: true }); } } } }, h('span', null, t(i < 2 ? 'hintNext' : 'close')), RR.icon(i < 2 ? 'next' : 'check'));
        setReport('coach', [h('p.fb', null, h('b.coach-n', { 'aria-hidden': 'true' }, String(i + 1)), t(keys[i])), btn]); if (lineStep) btn.focus({ preventScroll: true }); lineStep = 1; RR.announce(t(keys[i])); };
      say(0);
    }
    function tutorial(asked) { if (st.flying || st.done) return; if (T.pictureDemo) demoDialog(T, () => { if (first && !st.attempt) H.glow('set'); }); else { lineStep = asked ? 1 : 0; lineTutorial(); reveal(report); } }

    lever.addEventListener('click', launch); next.addEventListener('click', nextPuzzle); hintBtn.addEventListener('click', hint); other.addEventListener('click', swap);
    H.setLocked(false); paintCombo(); idle(); facts_(); paintLever(); if (H.layout) H.layout();
    Object.assign(st, { launch, askHint: hint, read: () => { if (!readBtn.hidden) readAloud(); }, relayout() { layoutMode(); setBars(head, foot); if (H.layout) H.layout(); } }); setBars(head, foot);
    if (first && !S().seen[P.id]) { S().seen[P.id] = 1; RR.store.save(); setTimeout(() => { if (play === st) tutorial(false); }, 60); }
    return { focus: h1, docTitle: `${P.name}. ${progress}`, destroy() { H.destroy(); RR.speech.onchange = null; root.style.scrollPaddingTop = root.style.scrollPaddingBottom = ''; } };
  }

  // sticky bars must never hide the focused control (A11Y-D06)
  function setBars(head, foot) {
    const stick = root.dataset.stick === 'yes'; root.style.scrollPaddingTop = (stick ? head.offsetHeight : 0) + 12 + 'px'; root.style.scrollPaddingBottom = (stick && root.dataset.layout === 'narrow' ? foot.offsetHeight : 0) + 12 + 'px';
  }
  function layoutMode() {
    const w = g.innerWidth, H = g.innerHeight, rem = parseFloat(getComputedStyle(root).fontSize), type = run && run.T && run.T.type, line = type === 'line-path';
    const small = (type === 'moon-pick' || type === 'sling-angle') && w > H && w >= 540 && w / rem >= 33.5; // the smallest phones on their side: lessons fit two columns there
    const wide = small || (w / rem >= 37.5) && ((line && w >= 600) || w >= 800 || (w > H && w >= 600));
    root.dataset.layout = wide ? (line && w / rem >= 61 ? 'xwide' : 'wide') : 'narrow'; root.dataset.big = rem >= 22 ? 'yes' : 'no'; root.dataset.short = H < 560 ? 'yes' : 'no';
    root.dataset.stick = H >= 480 && rem < 22 && w >= 340 && w / rem >= 19 ? 'yes' : 'no';
  }

  function finish() {
    const pid = run.P.id, r = run; const bossPlanet = r.freed >= 3; if (bossPlanet) { const bit = 1 << C.planets.findIndex(p => p.id === pid); S().hugsby |= bit; }
    const goals = {}; r.P.goals.forEach(q => { goals[q.id] = { independent: (r.checks[q.id] || []).filter(Boolean).length, checks: (r.checks[q.id] || []).length }; });
    RR.event('planet_finished', { planetId: pid, goals }); RR.store.save();
    if (bossPlanet) show('moment', host => { const m = RR.boss.moment(host, 'finale', summary, null, run.rescued.slice(-3)); return { focus: m.title, destroy: m.destroy }; }); else summary();
  }

  function summary() {
    const r = run; show('summary', host => {
      const clock = RR.makeClock(), h1 = h('h1', null, t('summaryTitle')), line = r.T.type === 'line-path';
      const picks = [...new Map(r.solved.slice().reverse().map(s => [s.goal, s])).values()]; r.solved.slice().reverse().forEach(s => { if (picks.length < 2 && !picks.includes(s)) picks.push(s); });
      const adult = h('details.adult', null, h('summary', null, t('adultTitle')), r.P.goals.map(q => { const c = r.checks[q.id] || []; return h('p', null, c.length || !r.repeat[q.id] ? t('adultChecks', { goal: q.name, hits: c.filter(Boolean).length, checks: c.length }) : t('adultRepeat', { goal: q.name })); }), h('p', null, t('adultNote')), C.isSample ? h('p', null, t('adultSample')) : null, C.triedWithStudents === true ? null : h('p', null, t('adultUntested')));
      const el = h('section.screen.summary', null,
        h('div.party', { 'aria-hidden': 'true' }, r.rescued.slice(0, 13).map((a, i) => h('span' + (i % 3 === 1 ? '.flip' : ''), { style: `--dl:${-i * .13}s` }, RR.art('alien-' + a, 'is-happy')))),
        h('div.sum-card', null, h1,
          h('div.stars', null, h('div.star-row', { 'aria-hidden': 'true' }, r.rescued.map((a, i) => RR.art(i < r.stars ? 'star-link' : 'star-link-empty'))), h('p', null, t('summaryStars', { count: r.stars }))),
          h('div.sum-cols', null, h('div.worked', null, h('h2', null, t(line ? 'summaryLines' : 'summarySums')), h('ul', { role: 'list' }, picks.slice(0, 2).map(s => RR.p('li', s.text)))),
            h('div.tips', null, h('h2', null, t('summaryTip')), r.P.goals.map(q => RR.p('p', q.nextTip)))),
          RR.mergeOffer(),
          h('div.btn-row', null, h('button.btn.next', { type: 'button', on: { click: goBase } }, RR.icon('base'), h('span', null, t('goBase'))), h('button.btn', { type: 'button', on: { click: () => startPlanet(r.P.id) } }, RR.icon('restart'), h('span', null, t('replay'))), h('button.btn', { type: 'button', on: { click: goMap } }, RR.icon('map'), h('span', null, t('goMap')))), adult));
      host.append(el); const fx = RR.makeFx(el, clock); fx.confetti(24); return { focus: h1, destroy: () => clock.destroy() };
    });
  }

  function goBase() {
    // one bit for each planet whose boss has moved in
    const from = who => C.planets.some((p, i) => S().hugsby >> i & 1 && (p.boss === 'captain') === (who === 'captain')), captain = from('captain'), hugsby = from('hugsby');
    run = null; show('base', host => {
      const n = S().rescues, built = RR.base.built(n), was = Math.min(S().built, built), fresh = built > was, next = RR.base.AT.find(x => x > n); S().built = built; RR.store.save();
      const scene = RR.base.scene(n, hugsby, fresh ? was : null, captain, RR.evolve.crew(S(), 14)), h1 = h('h1', null, t('base'));
      host.append(h('section.screen.base', null, scene.el, h('header.bar', null, RR.iconButton('back', t('back'), goMap), h('div.bar-mid', null, h1), soundBtn()),
        h('div.base-info', null, h('p.count', null, RR.icon('base'), h('b', null, t('baseCount', { count: n + (hugsby ? 1 : 0) + (captain ? 1 : 0) }))), fresh ? h('p.new', null, RR.art('star-link'), t('baseNew')) : null, h('p', null, n ? (next ? t('baseNext', { count: next - n }) : t('baseFull')) : t('baseEmpty')), hugsby ? h('p', null, t('baseHugsby')) : null, captain ? h('p', null, t('baseCaptain')) : null), n ? RR.mergeLinks() : null));
      if (fresh) setTimeout(() => RR.sound.play('land', 2), 500); return { focus: h1, destroy: scene.destroy };
    });
  }

  /* ---------- dialogs ---------- */
  function dialog(title, body, onClose, cls) {
    const back = document.activeElement, id = 'dt' + Date.now(), d = h('dialog' + (cls ? '.' + cls : ''), { 'aria-labelledby': id }, h('div.dlg-head', null, h('h2', { id, tabindex: '-1' }, title), RR.iconButton('close', t('close'), () => d.close())), body, h('div.sr', { role: 'status' }));
    d.addEventListener('close', () => { d.remove(); RR.speech.stop(); if (onClose) onClose(); if (RR.store.stale) otherTab(); if (!d.dataset.gone) { const to = back && back.isConnected && back.offsetParent ? back : app.querySelector('.next:not([hidden]),.lever:not([hidden]),h1'); if (to) to.focus({ preventScroll: true }); } });
    d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
    document.body.append(d); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); return d;
  }
  const leave = (d, fn) => { d.dataset.gone = 1; d.close(); fn(); };
  let pausing = null;
  function settingsDialog(inPlay) {
    if (document.querySelector('dialog[open]')) return;
    const body = h('div.dlg-body'), opened = RR.lang;
    let d;
    RR.paused = true; root.classList.add('paused'); RR.sound.hold(true); RR.speech.stop();

    const button = (icon, label, fn, cls = '') => h('button.btn' + cls, { type: 'button', on: { click: fn } }, RR.icon(icon), h('span', null, label));
    const toggle = (label, get, set, note) => {
      const b = h('button.switch', { type: 'button', role: 'switch', on: { click: () => { set(!get()); paint(); } } }, h('span', null, label), h('i', { 'aria-hidden': 'true' }), h('b', { 'aria-hidden': 'true' }));
      const paint = () => { b.setAttribute('aria-checked', String(!!get())); b.lastChild.textContent = t(get() ? 'on' : 'off'); };
      paint();
      return [b, note ? h('p.note', null, note) : null];
    };

    function fill() {
      const s = S().settings, parts = [], fail = h('p.note.warn', { hidden: !RR.store.failed }, t('saveFailed'));
      if (inPlay) {
        const again = () => { const pid = run.P && run.P.id, restart = run.restart; leave(d, () => (restart ? restart() : startPlanet(pid))); };
        const resume = button('play', t('resume'), () => d.close(), '.next.wide'); resume.setAttribute('autofocus', '');
        parts.push(resume, h('div.btn-row', null, button('restart', t(run.restart ? 'startOver' : 'restart'), again),
          run && run.leaveTo ? button('back', t('goUnit'), () => leave(d, run.leaveTo)) : null, button('map', t('map'), () => leave(d, goMap))), h('p.note', null, t('restartNote')));
      }
      parts.push(h('div.lang-row', null, h('span', null, t('language')), RR.languageSwitch(lang => {
        useLanguage(lang); fill(); body.querySelector('.lang-switch [aria-pressed=true]').focus();
      })));
      parts.push(
        ...toggle(t('setSound'), () => s.sound, v => { s.sound = v; if (!v) RR.sound.stopAll(); RR.store.save(); document.querySelectorAll('.sound-btn').forEach(paintSound); }),
        ...toggle(t('setMotion'), RR.reduced, v => { s.motion = v; applyMotion(); RR.store.save(); }),
        ...toggle(t('setShortcuts'), () => s.shortcuts, v => { s.shortcuts = v; RR.store.save(); }),
        ...toggle(t('setSave'), () => s.save, v => { s.save = v; RR.store.save(); fail.hidden = !RR.store.failed; }, t('setSaveNote')),
        fail, resetZone());
      body.replaceChildren(...parts.filter(Boolean));
      if (d) { d.querySelector('.dlg-head h2').textContent = t(inPlay ? 'pauseTitle' : 'settings'); const x = d.querySelector('.dlg-head .icon-btn'); x.title = t('close'); x.setAttribute('aria-label', t('close')); }
    }

    function resetZone() {
      const zone = h('div.reset'), ask = button('close', t('reset'), askFirst);
      function askFirst() {
        const no = h('button.btn.next', { type: 'button', on: { click: () => { zone.replaceChildren(ask); ask.focus(); } } }, h('span', null, t('resetNo')));
        const yes = h('button.btn', { type: 'button', on: { click: clear } }, h('span', null, t('resetYes')));
        zone.replaceChildren(h('p', null, t('resetAsk')), h('div.btn-row', null, no, yes)); no.focus(); RR.announce(t('resetAsk'));
      }
      function clear() {
        RR.store.reset(); forgetRun();
        const done = h('p', { tabindex: '-1' }, t('resetDone')); zone.replaceChildren(done); done.focus(); RR.announce(t('resetDone'));
        if (!inPlay) d.addEventListener('close', () => goMap());
      }
      zone.append(ask);
      return zone;
    }

    fill();
    d = dialog(t(inPlay ? 'pauseTitle' : 'settings'), body, () => {
      RR.paused = false; root.classList.remove('paused'); pausing = null; RR.sound.hold(!S().settings.sound);
      if (RR.lang !== opened && !d.dataset.gone) redraw();
    });
    pausing = d; if (inPlay) body.querySelector('.next').focus();
  }

  function demoDialog(T, onClose) {
    if (document.querySelector('dialog[open]')) return;
    let demo = null, n = 0; const holder = h('div.demo-holder'), cap = h('p.demo-cap', { 'aria-live': 'polite' }), body = h('div.dlg-body.demo', null, holder, cap), again = h('button.btn', { type: 'button', on: { click: () => start() } }, RR.icon('restart'), h('span', null, t('replayDemo'))), ok = h('button.btn.next', { type: 'button', on: { click: () => d.close() } }, RR.icon('play'), h('span', null, t('skipDemo'))), nx = h('button.btn.next', { type: 'button', hidden: true }, h('span', null, t('hintNext')), RR.icon('next'));
    const read = RR.speech.available() ? RR.iconButton('read', t('readAloud'), () => RR.speech.say(cap.textContent)) : null;
    body.append(h('div.btn-row', null, read, again, nx, ok)); const d = dialog(t('showMe'), body, () => { n++; if (demo) demo.destroy(); onClose && onClose(); }, 'demo-dlg');
    async function start() {
      const me = ++n; if (demo) demo.destroy(); holder.replaceChildren(); demo = T.demo(holder, {}); ok.lastChild.textContent = t('skipDemo');
      for (const s of demo.steps) { RR.speech.stop(); cap.textContent = s.text; await s.run(); if (me !== n) return; if (RR.reduced() && s !== demo.steps[demo.steps.length - 1]) { nx.hidden = false; nx.focus(); await new Promise(r => { nx.onclick = r; }); if (document.activeElement === nx) ok.focus(); nx.hidden = true; if (me !== n) return; } }
      ok.lastChild.textContent = t('play'); if (RR.reduced()) ok.focus();
    }
    ok.focus(); start();
  }

  function exampleDialog(T, goal, q, onClose) {
    let i = 0; const art = h('div.ex-holder'), list = h('ol.ex-lines'), go = h('button.btn.next', { type: 'button' }), read = RR.speech.available() ? RR.iconButton('read', t('readAloud'), () => RR.speech.say(q.steps[i])) : null;
    const d = dialog(t('hintExampleTitle'), h('div.dlg-body.example', null, art, h('div.ex-text', null, list, h('div.btn-row', null, read, go))), onClose, 'ex-dlg');
    const paint = () => { T.example(art, goal.example, Math.min(3, i)); list.replaceChildren(...q.steps.slice(0, i + 1).map((s, k) => RR.p('li' + (k === i ? '.now' : ''), s))); const end = i >= q.steps.length - 1; go.replaceChildren(h('span', null, t(end ? 'hintClose' : 'hintNext')), RR.icon(end ? 'check' : 'next')); };
    go.addEventListener('click', () => { if (i >= q.steps.length - 1) return d.close(); i++; paint(); RR.announce(q.steps[i]); }); paint(); go.focus(); RR.announce(q.steps[0]);
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { if (name === 'play') { e.preventDefault(); settingsDialog(true); } return; }
    // Enter on a choice that is already picked sends it, in every kind of question; Space goes on picking (QA-74)
    if (e.key === 'Enter' && name === 'play' && play && !play.done && !play.flying && e.target.closest && e.target.closest('[role=radio][aria-checked=true]:not([aria-disabled=true])')) { e.preventDefault(); play.launch(); return; }
    if (!S() || !S().settings.shortcuts || !C) return; const k = e.key.toLowerCase();
    if (k === 'm') return setSound(!S().settings.sound); if (name !== 'play' || !play) return;
    if (k === 'p') return settingsDialog(true); if (play.flying) return;
    if (k === 'l') play.launch(); else if (k === 'h') play.askHint(); else if (k === 'r') play.read(); else if (/^[1-5]$/.test(k) && play.handle && play.handle.number && !play.done) play.handle.number(+k);
    else if (/^\d$/.test(k) && play.handle && play.handle.digit && !play.done) { e.preventDefault(); play.handle.digit(k); }
    else if (k === 'backspace' && play.handle && play.handle.erase && !play.done) { e.preventDefault(); play.handle.erase(); }
    // the castle: Enter throws, unless a button or a field has the focus and answers to it itself
    else if (k === 'enter' && play.handle && play.handle.enter && !play.done && !document.activeElement.closest('button, a, input, summary, [role=spinbutton], [role=radio]')) { e.preventDefault(); play.launch(); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) otherTab(); if (document.hidden) { if (name === 'play' && !document.querySelector('dialog[open]')) settingsDialog(true); else { RR.sound.hold(true); RR.speech.stop(); } } else if (!pausing) RR.sound.hold(!S().settings.sound); });
  document.addEventListener('pointerdown', () => RR.sound.unlock(), { passive: true });
  let rz; const relay = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (play && play.relayout) play.relayout(); else layoutMode(); }); };
  g.addEventListener('resize', relay);
  if (g.ResizeObserver) { const rem = h('div', { 'aria-hidden': 'true', style: 'position:absolute;top:0;left:0;width:1rem;height:0;visibility:hidden' }); document.body.append(rem); new ResizeObserver(relay).observe(rem); } // text size can change without a window resize

  /* ---------- loading ---------- */
  function problem(title, lines) {
    root.dataset.screen = 'error'; const h1 = h('h1', { tabindex: '-1' }, title), more = lines.length - 10;
    app.replaceChildren(h('section.screen.error', null, h('div.sum-card', null, h1, lines.length ? h('p', null, t('errIntro')) : null, lines.length ? h('ul', null, lines.slice(0, 10).map(l => h('li', null, l))) : null, more > 0 ? h('p', null, t('errMore', { count: more })) : null, h('button.btn.next', { type: 'button', on: { click: start } }, RR.icon('restart'), h('span', null, t('tryAgain')))))); h1.focus();
  }
  async function optionalFile(id, path) {
    const inline = $(id); if (inline) return inline.textContent;
    try { const r = await fetch(path, { cache: 'no-cache' }); return r.ok ? await r.text() : ''; } catch (e) { return ''; }
  }
  async function start() {
    app = $('app'); let text;
    if (!RR.started) { RR.setLanguage(RR.store.savedLanguage()); RR.uiKo = RR.FALLBACK_KO; }
    if (!app.querySelector('.loading')) { const p = h('p.loading', { tabindex: '-1' }, t('loading')); app.replaceChildren(p); p.focus(); }
    try {
      if (!document.getElementById('rocket')) { const r = await fetch('./sprites.svg'); if (!r.ok) throw 0; $('sprites').innerHTML = await r.text(); }
      const inline = $('rr-content'); if (inline) text = inline.textContent; else { const r = await fetch('./content.json', { cache: 'no-cache' }); if (!r.ok) throw 0; text = await r.text(); }
    } catch (e) { return problem(t('loadError'), []); }
    try { korean = JSON.parse(await optionalFile('rr-korean', './content.ko.json')); } catch (e) { korean = null; } // without it the game is in English
    if (RR.isGroup(korean) && RR.isGroup(korean.ui)) RR.uiKo = korean.ui;
    let errs; const p = RR.parseContent(text); RR.ui = Object.assign({}, RR.FALLBACK, RR.isGroup(p.content) && RR.isGroup(p.content.ui) ? p.content.ui : null);
    try { errs = p.errors.length ? p.errors : RR.validateContent(p.content); } catch (e) { errs = [t('errOdd')]; } // a bad file is never blamed on the connection
    if (errs.length) return problem(t('errTitle'), errs); source = p.content; C = RR.localize(source, korean);
    // a lesson file that is missing or wrong closes its own planet only
    for (const q of source.planets) if (q.status === 'lessons') RR.addUnit(q.unit, await optionalFile('rr-lessons-' + q.unit, `./lessons/${q.unit}.json`));
    if (!RR.started) { RR.started = true; RR.store.load(); applyMotion(); const sky = $('sky'); ['bg-sky', 'bg-stars-far', 'bg-stars-near'].forEach(k => sky.append(RR.art(k))); [1, 2].forEach(i => sky.append(h('div.meteor.m' + i, null, RR.art('meteor')))); }
    layoutMode(); goMap();
  }
  // Test hook: read-only view of the game plus a clock speed for automated runs. It changes no answers or scores.
  g.__rr = {
    get screen() { return name; }, get puzzle() { return play && play.test ? play.test() : play ? { id: play.item.z.id, type: run.T.type, step: play.item.s.step, isCheck: play.item.isCheck, isBoss: play.item.isBoss, params: play.item.z.params } : null; },
    get state() { return { combo: run && run.combo, index: run && run.i, total: run && run.items.length, freed: run && run.freed, set: run && run.set, flying: !!(play && play.flying), done: !!(play && play.done), attempt: play && play.attempt, setting: play && play.handle && play.handle.getSetting(), rescues: S().rescues, events: RR.events.slice() }; },
    getAnswer: () => play && play.test ? play.test().answer : play ? run.T.getAnswer(play.item.z.params) : null, set speed(v) { RR.speed = v; }, get speed() { return RR.speed; }
  };
  // What the lesson planet (lesson-planet.js, lesson-flight.js) shares with the other planets
  RR.game = {
    show, goMap, goBase, get content() { return C; }, dialog, leave, settingsDialog, layoutMode, setBars, soundBtn, changeLanguage,
    get untested() { return C.triedWithStudents !== true; },
    planet: id => planetOf(id), planets: () => C.planets, planetIndex: id => C.planets.findIndex(p => p.id === id),
    setPlay(v) { play = v; }, setRun(v) { run = v; }
  };
  RR.start = start;
})(window);
