/* The throw dials of Castle Smash: tens on the left, ones on the right, both empty at first, and a pad that writes the whole number.
   Used for the number of throws and for what is left. Both look the same whatever the answer, so that they give nothing away. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t;

  /* step: 1 the throws, 2 what is left. pad: the pad is open from the start. onPad: she opened or closed it */
  RR.castleDials = ({ step, pad: open, onChange, onRefuse, onPad }) => {
    const left = step === 2, group = t(left ? 'castleHowMany' : 'castleDials');
    let fresh = false, locked = false, whole = false; // fresh: this number was sent already, so the next digit of the pad starts a new one
    // whole: the game itself put the focus on a dial, so digits write the whole number until she moves (QA-53)
    const total = h('b.cs-total', null, ''), tries = h('span.cs-tries'), box = h('div.cs-strip');
    const words = v => (left ? RR.commas(v) : RR.castleArt.times(v));

    function dial(place, name) { // place: 10 or 1
      let v = null;
      const face = h('b', { 'aria-hidden': 'true' }, ''), spin = h('div.cs-dial', { role: 'spinbutton', tabindex: '0', 'aria-label': t(name), 'aria-valuemin': 0, 'aria-valuemax': 9, 'aria-describedby': 'levertip' }, h('small', { 'aria-hidden': 'true' }, t(name)), face);
      const button = (way, key, icon) => {
        const b = h('button.cs-turn', { type: 'button', 'aria-label': t(key, { dial: t(name) }) }, RR.icon(icon));
        let timer = 0, held = false;
        const stop = () => { clearTimeout(timer); timer = 0; };
        b.addEventListener('pointerdown', e => {
          if (e.button > 0 || locked) return;
          held = true;
          nudge(way);
          let wait = 420;
          const again = () => { if (locked || RR.paused || !b.isConnected || !nudge(way, true)) return stop(); wait = Math.max(150, wait * .6); timer = setTimeout(again, wait); return undefined; };
          stop();
          timer = setTimeout(again, wait);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => b.addEventListener(type, stop));
        b.addEventListener('keydown', () => { held = false; });
        b.addEventListener('click', () => { if (held) held = false; else nudge(way); }); // a click without a press comes from the keyboard or a screen reader
        return b;
      };
      const up = button(1, 'castleDialMore', 'plus'), down = button(-1, 'castleDialLess', 'minus');
      function paint() {
        face.textContent = v === null ? '' : String(v);
        spin.classList.toggle('set', v !== null);
        if (v === null) spin.removeAttribute('aria-valuenow'); else spin.setAttribute('aria-valuenow', v);
        spin.setAttribute('aria-valuetext', text());
        [[up, v === 9], [down, v === 0]].forEach(([b, end]) => (end || locked ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled')));
      }
      // the tens say what they are worth
      const text = () => (v === null ? t('castleDialUnset') : place === 1 || !v ? String(v) : t(left ? 'castleDialLeft' : 'castleDialThrows', { d: v, v: v * 10 }));
      // stops at its ends and never carries over. Empty: up starts at 1, down at 0
      function nudge(way, quiet) {
        if (locked) return false;
        const to = v === null ? (way > 0 ? 1 : 0) : v + way;
        if (to < 0 || to > 9) { if (!quiet) shake(); return false; }
        RR.sound.play('step');
        v = to;
        changed();
        if (document.activeElement !== spin) RR.announceQuiet(`${t(name)} ${text()}`);
        return true;
      }
      spin.addEventListener('keydown', e => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        if (whole && !locked && /^\d$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(e.key); return; }
        if (whole && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); e.stopPropagation(); erase(); return; }
        const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (way) { whole = false; nudge(way, e.repeat); }
        else if (/^\d$/.test(e.key)) { if (!locked && !e.repeat) { RR.sound.play('step'); v = Number(e.key); changed(); } }
        else if (e.key === 'Home' || e.key === 'End') { if (!locked) { v = e.key === 'Home' ? 0 : 9; changed(); } }
        else if (e.key === 'Backspace' || e.key === 'Delete') { if (!locked) { v = null; changed(); } }
        else return;
        e.preventDefault();
        e.stopPropagation(); // a digit typed here sets this dial only
      });
      ['blur', 'pointerdown'].forEach(type => spin.addEventListener(type, () => { whole = false; }));
      return { el: h('div.cs-dial-col', { role: 'none' }, up, spin, down), spin, paint, get v() { return v; }, set v(to) { v = to; } };
    }
    const tens = dial(10, 'castleDialTens'), ones = dial(1, 'castleDialOnes');
    const cols = h('div.cs-dials', { role: 'group', 'aria-label': group }, tens.el, ones.el);
    const shake = () => { cols.classList.remove('shake'); void cols.offsetWidth; cols.classList.add('shake'); };
    const digits = () => `${tens.v ?? ''}${ones.v ?? ''}`;
    // digits of the pad fill the whole number from the right: 2, then 4, is 24
    const write = s => { tens.v = s.length > 1 ? Number(s[0]) : null; ones.v = s.length ? Number(s[s.length - 1]) : null; };

    const key = d => h('button.cs-key', { type: 'button', on: { click: () => press(d) } }, d);
    const pad = h('div.cs-pad', { role: 'group', 'aria-label': t('padLabel'), id: 'cs-dial-pad' }, ['1', '2', '3', '4', '5'].map(key),
      h('button.cs-key.del', { type: 'button', 'aria-label': t('padDelete'), on: { click: () => erase() } }, RR.icon('back')), ['6', '7', '8', '9', '0'].map(key));
    pad.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); press(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); erase(); } });
    const type = h('button.cs-type', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'cs-dial-pad', on: { click: () => { open = !open; paintPad(); onPad(open); } } }, h('span'));
    box.append(tries, total, type);
    function paintPad() {
      pad.hidden = !open;
      cols.hidden = open;
      type.setAttribute('aria-expanded', String(open));
      type.firstChild.textContent = t(open ? 'castlePadClose' : 'castlePadOpen');
    }
    const say = () => RR.announceQuiet(digits() ? words(Number(digits())) : t('padDelete'));
    function press(d) {
      if (locked) return;
      const s = fresh ? '' : digits().replace(/^0+/, '');
      if (s.length > 1) { shake(); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); onRefuse(); return; }
      RR.sound.play('step');
      write(s + d);
      changed();
      say();
    }
    function erase() {
      if (locked || !digits()) return;
      RR.sound.play('step');
      write(digits().replace(/^0+(?=\d)/, '').slice(0, -1));
      changed();
      say();
    }
    function paint() {
      tens.paint();
      ones.paint();
      const some = tens.v !== null || ones.v !== null;
      total.textContent = !some ? '?' : ones.v === null ? `${tens.v}□` : words(Number(digits()));
      total.classList.toggle('none', !some);
    }
    function changed() { fresh = false; paint(); onChange(); }
    paint();
    paintPad();
    return {
      el: h('div.cs-control.throws' + (left ? '.left' : ''), null, cols, box, pad), press, erase,
      // null: not ready. half: the tens are set, the ones are not
      get value() { return ones.v === null ? null : (tens.v || 0) * 10 + ones.v; }, get half() { return ones.v === null && tens.v !== null; },
      first: () => { whole = !open; return open ? pad.firstChild : ones.v === null && tens.v !== null ? ones.spin : tens.spin; }, ones: () => { whole = !open; return open ? pad.firstChild : ones.spin; },
      tries(n) { tries.textContent = t(n > 1 ? 'castleTries2' : 'castleTries1'); },
      show(v) { tens.v = v > 9 ? Math.floor(v / 10) : null; ones.v = v % 10; paint(); },
      tried(v) { if (Number(digits() || -1) !== v) { tens.v = v > 9 ? Math.floor(v / 10) : null; ones.v = v % 10; } fresh = true; paint(); },
      lock(on) { locked = on; paint(); [...pad.children, type].forEach(b => (on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'))); }
    };
  };
})(window);
