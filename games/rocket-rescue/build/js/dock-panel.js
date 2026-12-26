/* Star Dock: how she enters an answer. The move panel (arrows and numbers, one or two lines) and the marker that she moves to a point of the grid.
   Nothing is chosen at the start, and the lines are the same for every question of a kind, so that they give nothing away. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h, t = RR.t, D = RR.dock;
  const WORD = { left: 'dockLeft', right: 'dockRight', up: 'dockUp', down: 'dockDown' };
  const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  const triesText = () => h('span.dk-tries');

  /* ---------- the move panel: value is a move [across, down], or null while something is missing ---------- */
  RR.dockPanel = ({ c, onChange, onRefuse }) => {
    const ways = D.lines(c), two = ways.length > 1, unit = c.unit === 'cm' ? 'cm' : t('dockStep');
    let active = 0, locked = false;
    const now = h('b.dk-now'), tries = triesText();
    const lines = ways.map((names, i) => {
      const name = t(!two ? 'dockLineOne' : i ? 'dockLineDown' : 'dockLineAcross'), line = { name, way: null, digits: '', fresh: false }; // fresh: this number was sent already, so the next digit starts a new one
      const input = h('input.dk-input', { type: 'text', inputmode: 'none', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': `${name}: ${t('dockNumber', { unit })}`, 'aria-describedby': 'levertip' });
      const arrows = names.map(way => h('button.dk-arrow', { type: 'button', 'aria-pressed': 'false', 'data-way': way, on: { click: () => choose(line, i, way) } }, RR.icon(way), h('span', null, t(WORD[way]))));
      const box = h('label.dk-box', null, input, h('span', { 'aria-hidden': 'true' }, unit));
      line.el = h('div.dk-row' + (two ? '' : '.one'), { role: 'group', 'aria-label': name }, h('div.dk-arrows', null, arrows), box);
      line.el.addEventListener('focusin', () => activate(i));
      line.el.addEventListener('pointerdown', () => activate(i));
      input.addEventListener('input', () => { if (locked) return show(); const own = input.value.replace(/\D/g, ''); write(line, own); return undefined; });
      input.addEventListener('beforeinput', e => { if (typeof e.data === 'string' && !/\d/.test(e.data)) e.preventDefault(); });
      input.addEventListener('keydown', e => { if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.stopPropagation(); if (line.fresh && !locked) input.select(); } if (e.key === 'Backspace') e.stopPropagation(); });
      input.addEventListener('focus', () => { if (line.fresh) input.select(); });
      return Object.assign(line, { input, arrows });
    });
    const key = d => h('button.cs-key', { type: 'button', on: { click: () => press(d) } }, d);
    const pad = h('div.cs-pad', { role: 'group', 'aria-label': t('padLabel') }, ['1', '2', '3', '4', '5'].map(key),
      h('button.cs-key.del', { type: 'button', 'aria-label': t('padDelete'), on: { click: () => erase() } }, RR.icon('back')), ['6', '7', '8', '9', '0'].map(key));
    pad.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); press(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); erase(); } });

    const count = line => Number(line.digits || 0), part = line => (line.way && count(line) ? D.times(D.toward(line.way), count(line)) : null);
    // an arrow without a number, or a number without an arrow. A 0 that she wrote on one of two lines means the same as an empty line
    const half = line => (count(line) ? !line.way : !!line.way && !(two && line.digits));
    const value = () => (lines.some(half) || !lines.some(part) ? null : D.add(...lines.map(part).filter(Boolean)));
    const soFar = () => lines.map(part).filter(Boolean), text = () => { const v = soFar(); return v.length ? t('dockMoveNow', { move: D.phrase(D.add(...v), c.unit, RR.pageLang()) }) : t('dockMoveNone'); };
    function show() {
      lines.forEach((line, i) => {
        line.input.value = line.digits;
        line.arrows.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.way === line.way)));
        line.el.classList.toggle('active', two && i === active && !locked);
        line.el.classList.toggle('set', !!part(line));
      });
      now.textContent = text();
      now.classList.toggle('none', !soFar().length);
    }
    function activate(i) { if (active !== i) { active = i; show(); } }
    function changed() { show(); onChange(); }
    function choose(line, i, way) {
      if (locked) return;
      active = i;
      line.way = line.way === way ? null : way; // a second press takes the arrow away again
      line.fresh = false;
      RR.sound.play('load');
      changed();
      if (line.way && count(line)) RR.announceQuiet(text());
    }
    function write(line, digits) {
      if (digits.replace(/^0+(?=\d)/, '').length > 2) { shake(line.el); show(); onRefuse(); return; }
      line.digits = digits.replace(/^0+(?=\d)/, '');
      line.fresh = false;
      changed();
    }
    const say = line => RR.announceQuiet(line.digits ? `${line.digits} ${unit}` : t('padDelete'));
    function press(d) {
      if (locked) return;
      const line = lines[active];
      RR.sound.play('step');
      write(line, (line.fresh ? '' : line.digits) + d);
      say(line);
    }
    function erase() {
      const line = lines[active];
      if (locked || !line.digits) return;
      RR.sound.play('step');
      write(line, line.digits.slice(0, -1));
      say(line);
    }
    function set(v) {
      lines.forEach((line, i) => { const n = two ? v[i] : v[0] || v[1]; line.way = !n ? null : two ? ways[i][n < 0 ? 0 : 1] : v[0] ? (n < 0 ? 'left' : 'right') : n < 0 ? 'up' : 'down'; line.digits = n ? String(Math.abs(n)) : ''; });
      show();
    }
    // after a click with a mouse the number box has the focus, so that Enter sends. Not after a tap, and not for a key pressed on the keyboard (QA-74)
    RR.mouseTo(pad, () => lines[active].input);
    show();
    return {
      el: h('div.dk-panel', { role: 'group', 'aria-label': t('dockPanel') }, h('p.dk-strip', null, now, tries), ...lines.map(l => l.el), pad), press, erase,
      // a digit typed while an arrow has the focus: go on in the number box, where Enter sends and does not take the arrow away again (QA-61)
      toNumber() {
        const line = lines[active], { input } = line;
        if (locked || !line.arrows.includes(document.activeElement)) return;
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      },
      get value() { return value(); },
      // what is missing, by name; '' when it can be sent
      missing() {
        const line = lines.find(half);
        if (line) return t(count(line) ? 'dockNeedWay' : 'dockNeedNumber', { line: line.name });
        return value() ? '' : t('dockNeedMove');
      },
      first() { const i = Math.max(0, lines.findIndex(half)), line = lines[i]; return line.way && !count(line) ? line.input : line.arrows.find(b => b.dataset.way === line.way) || line.arrows[0]; },
      text, get draft() { return lines.map(l => [l.way, l.digits]); }, tries(n) { tries.textContent = t(n > 1 ? 'dockTries2' : 'dockTries1'); },
      set(list) { lines.forEach((line, i) => { [line.way, line.digits] = list[i]; }); show(); },
      tried(v) { set(v); lines.forEach(line => { line.fresh = true; }); },
      lock(on) { locked = on; show(); lines.forEach(line => { line.input.readOnly = on; }); [...pad.children, ...lines.flatMap(l => l.arrows)].forEach(b => (on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'))); }
    };
  };

  /* ---------- the marker: value is a point of the grid, or null while it still stands on ㉠ ---------- */
  RR.dockMarker = ({ c, onChange, onMove, onSend }) => {
    let at = c.a.slice(), locked = false, keyed = false; // keyed: the last step was made with an arrow key, so Enter sends and does not work the button that has the focus (QA-61)
    const now = h('b.dk-now'), tries = triesText(), spot = () => t('dockMarkerNow', { spot: RR.pick(D.spot(at)) });
    const el = h('div.dk-panel.marker', { role: 'group', 'aria-label': t('dockMarker') }, h('p.dk-strip', null, now, tries));
    const buttons = ['left', 'right', 'up', 'down'].map(way => h('button.dk-arrow', { type: 'button', 'aria-label': t('dockMarkerWay', { way: t(WORD[way]) }), on: { click: () => step(way) } }, RR.icon(way), h('span', { 'aria-hidden': 'true' }, t(WORD[way]))));
    el.append(h('div.dk-arrows.four', null, buttons));
    const show = () => { now.textContent = spot(); };
    function put(to, quiet) {
      if (locked) return false;
      const next = [Math.max(0, Math.min(D.GRID[0], to[0])), Math.max(0, Math.min(D.GRID[1], to[1]))];
      if (D.same(next, at)) { if (!D.same(next, to)) { shake(el); RR.announceQuiet(t('dockEdge')); } return false; }
      at = next;
      RR.sound.play('step');
      show();
      onMove(at);
      onChange();
      if (!quiet) RR.announceQuiet(spot());
      return true;
    }
    const step = way => put(D.add(at, D.toward(way)));
    ['focusin', 'pointerdown'].forEach(name => el.addEventListener(name, () => { keyed = false; }));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' && keyed) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) onSend(); return; }
      const way = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
      if (!way || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      keyed = true;
      step(way);
    });
    show();
    return {
      el, put, step, press() {}, erase() {}, get value() { return D.same(at, c.a) ? null : at.slice(); }, get at() { return at.slice(); }, get draft() { return at.slice(); },
      missing: () => (D.same(at, c.a) ? t('dockNeedMark') : ''), first: () => buttons[1], text: spot,
      set(v) { at = v.slice(); show(); onMove(at); }, tried(v) { this.set(v); },
      tries(n) { tries.textContent = t(n > 1 ? 'dockTries2' : 'dockTries1'); },
      lock(on) { locked = on; buttons.forEach(b => (on ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'))); }
    };
  };
})(window);
