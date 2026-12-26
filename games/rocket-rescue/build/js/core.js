/* Rocket Rescue core: numbers, spoken maths, text lookup, DOM and sprite helpers, events, saving. */
(function (g) {
  'use strict';
  const RR = g.RR = g.RR || {};
  const MINUS = '\u2212';

  /* ---------- numbers ---------- */
  RR.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  RR.frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const k = RR.gcd(n, d); return { n: n / k, d: d / k }; };
  RR.num = n => (n < 0 ? MINUS : '') + Math.abs(n);
  RR.slopeText = (rise, run) => { const f = RR.frac(rise, run); return RR.num(f.n) + (f.d > 1 ? '/' + f.d : ''); };
  // size of a gap as a mixed number, always positive: 7/3 -> "2 1/3"
  RR.mixed = (n, d) => {
    const f = RR.frac(Math.abs(n), Math.abs(d)), w = Math.floor(f.n / f.d), r = f.n % f.d;
    return r ? (w ? w + ' ' : '') + r + '/' + f.d : String(w);
  };
  RR.equation = (rise, run, b) => {
    const f = RR.frac(rise, run);
    if (!f.n) return 'y = ' + RR.num(b);
    const c = f.d > 1 ? RR.slopeText(rise, run) : f.n === 1 ? '' : f.n === -1 ? MINUS : RR.num(f.n);
    return 'y = ' + c + 'x' + (b ? (b < 0 ? ' ' + MINUS + ' ' : ' + ') + Math.abs(b) : '');
  };

  /* ---------- spoken form for screen readers and read-aloud (A11Y-D03) ---------- */
  const ORD = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth' };
  const part = (n, d) => n + ' ' + (ORD[d] ? (n === '1' ? ORD[d] : d === '2' ? 'halves' : ORD[d] + 's') : 'over ' + d);
  RR.spoken = s => RR.korean() ? RR.spokenKorean(s) : String(s)
    .replace(/\((\u2212?\d+), (\u2212?\d+)\)/g, 'point $1, $2')
    .replace(/(\d+) (\d+)\/(\d+)/g, (m, w, n, d) => w + ' and ' + part(n, d))
    .replace(/(\d+)\/(\d+)/g, (m, n, d) => part(n, d))
    .replace(/(half|halves|quarters?|thirds?|fifths?|sixths?|sevenths?|eighths?|ninths?|\d)x\b/g, '$1 x')
    .replace(/ \u2212 /g, ' minus ').replace(/\u2212\s?/g, 'negative ')
    .replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ').replace(/ \u00d7 /g, ' times ');

  /* ---------- text ---------- */
  RR.ui = {};
  RR.fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v && Object.prototype.hasOwnProperty.call(v, k) ? v[k] : m);
  const words = s => typeof s === 'string' && s.trim();
  RR.uiKo = {};
  RR.lang = 'en'; // 'ko', 'en' or 'both'. In 'both' the interface is Korean
  RR.korean = () => RR.lang !== 'en';
  RR.t = (key, v) => {
    if (RR.korean() && words(RR.uiKo[key])) return RR.josa(RR.fill(RR.uiKo[key], v));
    return RR.fill(words(RR.ui[key]) ? RR.ui[key] : (RR.FALLBACK && RR.FALLBACK[key]) || key, v);
  };

  /* ---------- DOM ---------- */
  RR.h = (sel, attrs, ...kids) => {
    const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div');
    if (cls.length) e.className = cls.join(' ');
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'on') for (const ev in v) e.addEventListener(ev, v[ev]);
      else if (k === 'style') e.style.cssText = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => { if (c != null && c !== false) e.append(c); });
    return e;
  };
  // Everything from content.json goes through this before it joins an HTML or SVG string, even though the validator has seen it.
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  RR.esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
  RR.mathHTML = s => RR.esc(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><span>$1</span><span>$2</span></span>')
    .replace(/(\d) (<span class="fr">)/g, '$1\u2009$2').replace(/\by\b(?= =)/g, '<i>y</i>').replace(/x(?= [+\u2212=]|$|\.)/g, '<i>x</i>');
  // visible maths plus a spoken twin, so nothing depends on how a reader says "−1/2"
  RR.rich = (el, text) => {
    const sp = RR.spoken(text); el.textContent = '';
    if (sp === text) { el.textContent = text; return el; }
    const v = RR.h('span', { 'aria-hidden': 'true' }); v.innerHTML = RR.mathHTML(text);
    el.append(v, RR.h('span.sr', null, sp)); return el;
  };
  RR.p = (sel, text, attrs) => RR.rich(RR.h(sel, attrs), text);

  /* ---------- sprites ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  RR.NS = NS;
  RR.art = (id, cls) => {
    const s = document.getElementById(id), e = document.createElementNS(NS, 'svg');
    e.setAttribute('viewBox', s.getAttribute('viewBox')); e.setAttribute('aria-hidden', 'true'); e.setAttribute('focusable', 'false');
    const par = s.getAttribute('preserveAspectRatio'); if (par) e.setAttribute('preserveAspectRatio', par);
    e.setAttribute('class', 'art' + (cls ? ' ' + cls : ''));
    s.childNodes.forEach(n => e.append(n.cloneNode(true))); return e;
  };
  RR.artInto = (svg, sel, id, cls) => {
    const g2 = document.createElementNS(NS, 'g'); if (cls) g2.setAttribute('class', cls);
    document.getElementById(id).childNodes.forEach(n => g2.append(n.cloneNode(true)));
    svg.querySelector(sel).append(g2); return g2;
  };
  RR.artString = (id, x, y, w, ht, cls) => {
    const s = document.getElementById(id);
    return `<svg x="${x}" y="${y}" width="${w}" height="${ht}" viewBox="${s.getAttribute('viewBox')}" class="${cls || ''}" overflow="visible">${s.innerHTML}</svg>`;
  };
  // A click with a mouse on a key of a number pad moves the focus to the box that box() names. A tap (it would hide what she looks at) and the keyboard leave it where it is
  RR.mouseTo = (pad, box) => {
    let mouse = false;
    pad.addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; });
    pad.addEventListener('click', e => { if (!mouse || !e.detail || !e.target.closest('button')) return; const to = box(); to.focus({ preventScroll: true }); to.setSelectionRange(to.value.length, to.value.length); });
  };
  RR.icon = id => {
    const e = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
    e.setAttribute('viewBox', '0 0 24 24'); e.setAttribute('class', 'ic'); e.setAttribute('aria-hidden', 'true'); e.setAttribute('focusable', 'false');
    u.setAttribute('href', '#icon-' + id); e.append(u); return e;
  };
  RR.iconButton = (icon, label, fn, cls) => RR.h('button.icon-btn' + (cls ? '.' + cls : ''), { type: 'button', 'aria-label': label, title: label, on: { click: fn } }, RR.icon(icon));

  /* ---------- live region (A11Y-D10) ---------- */
  let sayT, quietT;
  const region = () => { const d = document.querySelector('dialog[open] [role=status]'); return d || document.getElementById('status'); };
  RR.announce = text => {
    clearTimeout(sayT); clearTimeout(quietT);
    const r = region(); if (!r) return; r.textContent = '';
    sayT = setTimeout(() => { const said = RR.spoken(text); r.replaceChildren(RR.marked ? RR.marked(said) : said); }, 100);
  };
  RR.announceQuiet = text => { clearTimeout(quietT); quietT = setTimeout(() => RR.announce(text), 400); };
  RR.hush = () => { clearTimeout(sayT); clearTimeout(quietT); const r = region(); if (r) r.textContent = ''; };

  /* ---------- learning events: memory only. There is no network code in this game. ---------- */
  RR.events = [];
  RR.EXTERNAL_SINK_ENABLED = false; // stays off: a future export needs owner approval and a new privacy review
  RR.event = (name, data) => { RR.events.push(Object.assign({ event: name }, data)); if (RR.events.length > 500) RR.events.shift(); };

  /* ---------- saving: optional, resettable, may fail ---------- */
  const KEY = 'rocketRescue.v1';
  const fresh = () => ({ v: 1, settings: { sound: true, motion: null, shortcuts: true, save: true, lang: null }, lessons: {}, rescues: 0, hugsby: 0, setsPlayed: {}, launched: [], checks: [], session: 0, seen: {}, built: 0, merges: [1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]) });
  // saved data may have been altered: keep only values of the right kind
  const whole = (v, max) => Number.isInteger(v) && v >= 0 ? Math.min(v, max || 999999) : 0, group = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, list = v => Array.isArray(v) ? v : [];
  const clean = d => {
    const f = fresh(), s = group(d.settings), sp = group(d.setsPlayed), seen = group(d.seen);
    ['sound', 'shortcuts', 'save', 'motion'].forEach(k => { if (typeof s[k] === 'boolean') f.settings[k] = s[k]; });
    if (['ko', 'en', 'both'].includes(s.lang)) f.settings.lang = s.lang;
    if (RR.cleanLessons) f.lessons = RR.cleanLessons(d.lessons);
    ['rescues', 'hugsby', 'session'].forEach(k => { f[k] = whole(d[k]); }); f.built = whole(d.built, 7);
    if (whole(d.resets)) f.resets = whole(d.resets);
    if (RR.cleanMerges) f.merges = RR.cleanMerges(d.merges, f.rescues); // see evolve.js
    Object.keys(sp).forEach(k => { if (whole(sp[k])) f.setsPlayed[k] = whole(sp[k]); }); Object.keys(seen).forEach(k => { if (seen[k] === 1) f.seen[k] = 1; });
    f.launched = list(d.launched).filter(v => typeof v === 'string'); f.checks = list(d.checks).filter(q => q && typeof q.goal === 'string' && typeof q.ok === 'boolean').slice(-60);
    return f;
  };
  /* Two tabs may be open. `raw` is the text this tab last read or wrote; when another text is stored, another tab saved since.
     Then its data is taken over first and only what was done here is added (tabs.js). `base` is the data that belongs to `raw`.
     `resets` counts the resets, so a tab with progress from before a reset cannot bring it back. */
  const copy = v => JSON.parse(JSON.stringify(v)), OFF = resets => ({ v: 1, settings: { save: false }, ...(resets ? { resets } : {}) });
  RR.store = {
    data: fresh(), base: fresh(), raw: null, failed: false, KEY,
    stale: false, // another tab changed something that the screen may still show the old way
    onreset: null, // called when another tab cleared the progress
    load() {
      try {
        const raw = g.localStorage.getItem(KEY);
        if (raw) {
          this.raw = raw;
          const d = JSON.parse(raw); if (d && d.v === 1) { this.data = clean(d); this.base = clean(d); }
        }
        this.data.session++;
      } catch (e) { this.failed = true; }
      this.save();
    },
    // the language is needed before anything else is read, even for an error message
    savedLanguage() {
      try { return clean(JSON.parse(g.localStorage.getItem(KEY)) || {}).settings.lang; } catch (e) { return null; }
    },
    // takes over what another tab saved
    sync() {
      let raw, d;
      try { raw = g.localStorage.getItem(KEY); } catch (e) { this.failed = true; return; }
      if (raw === this.raw || !raw) return;
      this.raw = raw;
      try { d = JSON.parse(raw); } catch (e) { return; }
      if (!d || d.v !== 1) return;
      const stored = clean(d), mine = this.data, base = this.base, s = mine.settings;
      const off = !stored.settings.save; // then nothing else is stored but the count of resets, and each tab keeps what it has until it is closed
      (off ? ['save'] : Object.keys(s)).forEach(k => { if (s[k] === base.settings[k]) s[k] = stored.settings[k]; });
      const now = stored.resets || 0, was = mine.resets || 0;
      if (off) {
        base.settings.save = false;
        if (now <= was) return;
        stored.settings = base.settings; // cleared in the other tab while saving was off (S-12); its other settings are not stored
      }
      if (now < was) { this.write(); return; } // progress from before a reset
      const reset = now > was || (!stored.rescues && base.rescues > 0);
      this.data = Object.assign(RR.combineSaves(stored, base, mine, reset), { settings: s });
      this.base = stored;
      this.stale = true;
      if (reset && this.onreset) this.onreset();
    },
    save() { this.sync(); this.write(); },
    write() {
      try {
        // with saving off, only that choice and the count of resets are kept, so it still holds after a reload
        const on = this.data.settings.save, raw = JSON.stringify(on ? this.data : OFF(this.data.resets));
        g.localStorage.setItem(KEY, raw);
        this.raw = raw;
        if (on) this.base = copy(this.data); else this.base.settings.save = false;
        this.failed = false;
      } catch (e) { this.failed = true; }
    },
    reset() {
      this.sync();
      const { settings, session, resets = 0 } = this.data;
      this.data = Object.assign(fresh(), { settings, session, resets: resets + 1 });
      this.base = copy(this.data);
      this.write();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
