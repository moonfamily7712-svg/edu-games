/* Animation clock (pausable), particle canvas and synthesized sounds. */
(function (g) {
  'use strict';
  const RR = g.RR;
  RR.paused = false; RR.speed = 1; // speed is changed only by automated tests
  RR.reduced = () => document.documentElement.dataset.motion !== 'full';

  /* ---------- clock ---------- */
  const clocks = new Set(); let raf = 0, last = 0;
  const loop = now => {
    const dt = Math.min(64, now - last) * RR.speed; last = now; let busy = false;
    clocks.forEach(c => { if (c.tasks.size) { busy = true; if (!RR.paused) [...c.tasks].forEach(t => t(dt)); } });
    raf = busy ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  RR.makeClock = () => {
    const c = {
      tasks: new Set(),
      every(fn) { const t = dt => { if (fn(dt) === false) c.tasks.delete(t); }; c.tasks.add(t); clocks.add(c); wake(); return () => c.tasks.delete(t); },
      tween(ms, fn, ease) {
        return new Promise(res => {
          let e = 0; if (ms <= 0) { fn(1); return res(); }
          c.every(dt => { e += dt; const k = Math.min(1, e / ms); fn(ease ? ease(k) : k); if (k >= 1) { res(); return false; } });
        });
      },
      wait(ms) { return c.tween(ms, () => {}); },
      destroy() { c.tasks.clear(); clocks.delete(c); }
    };
    return c;
  };
  RR.ease = {
    out: k => 1 - (1 - k) ** 3, inOut: k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2,
    back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, inQ: k => k * k
  };

  /* ---------- particles ---------- */
  const star = (x, r, n, inner) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * inner : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
  const STRIPES = ['#FF7A5C', '#FFB23E', '#FFE98A', '#8CCB3F', '#8EDBE0'];
  const CONF = ['#E8503A', '#FFC94A', '#7FD0B4', '#FF7E9F', '#FFF4DE', '#8EDBE0'];
  RR.makeFx = (host, clock) => {
    const cv = RR.h('canvas.fx', { 'aria-hidden': 'true' }), x = cv.getContext('2d'); host.append(cv);
    let ps = [], rib = [], on = false, W = 0, H = 0;
    const size = () => { const d = Math.min(2, g.devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const draw = dt => {
      x.clearRect(0, 0, W, H);
      if (rib.length > 1) {
        STRIPES.forEach((c, i) => {
          x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = fx.stripe;
          for (let k = 1; k < rib.length; k++) {
            const a = rib[k - 1], b = rib[k]; if (b.cut) continue;
            const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, o = (i - 2) * fx.stripe;
            x.globalAlpha = Math.max(0, 1 - b.age / 900); x.beginPath(); x.moveTo(a.x - dy / l * o, a.y + dx / l * o); x.lineTo(b.x - dy / l * o, b.y + dx / l * o); x.stroke();
          }
        });
        rib.forEach(p => p.age += dt); rib = rib.filter(p => p.age < 900);
      }
      ps.forEach(p => {
        p.t += dt; const s = dt / 1000; p.vy += p.g * s; p.x += p.vx * s; p.y += p.vy * s; p.r += p.vr * s; p.vx *= 1 - p.drag * s; p.vy *= 1 - p.drag * s;
        const k = p.t / p.life; if (k >= 1 || k < 0) return;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = k > .6 ? (1 - k) / .4 : 1;
        if (p.kind === 'puff') { x.fillStyle = p.c; x.globalAlpha *= .8; x.beginPath(); x.arc(0, 0, p.s * (.5 + k), 0, 7); x.fill(); }
        else if (p.kind === 'spark') { x.fillStyle = p.c; star(x, p.s * (1 - k * .5), 4, .3); x.fill(); }
        else if (p.kind === 'star') { x.fillStyle = p.c; x.strokeStyle = '#8A4E1C'; x.lineWidth = 1.5; star(x, p.s, 5, .5); x.fill(); x.stroke(); }
        else { x.fillStyle = p.c; x.scale(1, Math.cos(p.t / 130 + p.s)); x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
        x.restore();
      });
      ps = ps.filter(p => p.t < p.life); x.globalAlpha = 1;
      if (!ps.length && !rib.length) { x.clearRect(0, 0, W, H); on = false; return false; }
    };
    const go = () => { if (!on) { on = true; if (cv.width === 0 || W !== host.clientWidth || H !== host.clientHeight) size(); clock.every(draw); } };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const fx = {
      stripe: 3, size,
      add(kind, px, py, n, o) {
        if (RR.reduced()) return; o = Object.assign({ spread: 60, up: 0, g: 0, size: 6, life: 700, drag: 1, c: null, dir: null }, o); go();
        for (let i = 0; i < n && ps.length < 160; i++) {
          const a = o.dir != null ? o.dir + rnd(-.5, .5) : rnd(0, 6.28), v = o.spread * rnd(.35, 1);
          ps.push({ kind, x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - o.up, g: o.g, s: o.size * rnd(.6, 1.2), t: -rnd(0, o.stagger || 0), life: o.life * rnd(.7, 1.2), r: rnd(0, 6), vr: kind === 'puff' ? 0 : rnd(-5, 5), drag: o.drag,
            c: o.c || (kind === 'puff' ? ['#EAF0E2', '#C9D8CE', '#F7C79A'][i % 3] : kind === 'conf' ? CONF[i % 6] : ['#FFC94A', '#FFE98A', '#FFF4DE'][i % 3]) });
        }
      },
      ribbon(px, py, cut) { if (RR.reduced()) return; go(); rib.push({ x: px, y: py, age: 0, cut }); },
      confetti(n) { if (RR.reduced()) return; go(); for (let i = 0; i < n; i++) { this.add('conf', rnd(0, W), rnd(-60, -8), 1, { spread: 50, g: 190, size: 13, life: 2400, drag: .5, c: CONF[i % 6] }); } },
      // trail behind a moving rocket; the look depends only on links already earned
      trail(px, py, combo, dir) {
        if (combo >= 3) this.ribbon(px, py);
        if (Math.random() < .55) this.add('puff', px, py, 1, { spread: 40, size: 7, life: 520, dir });
        if (combo === 1) this.add('spark', px, py, 1, { spread: 70, size: 8, life: 500, dir });
        if (combo >= 2 && Math.random() < .5) this.add('star', px, py, 1, { spread: 80, size: 9, life: 800, g: 60, dir });
      }
    };
    return fx;
  };

  /* ---------- sounds: recipes from art-spec.md, no files ---------- */
  let ac, master, noiseBuf; const live = {};
  const boot = () => {
    if (ac) return true;
    try {
      ac = new (g.AudioContext || g.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .35;
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 12; master.connect(lim); lim.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) { ac = null; return false; }
  };
  const env = (peak, at, len, attack) => { const n = ac.createGain(), t = ac.currentTime + at; n.gain.setValueAtTime(.0001, t); n.gain.linearRampToValueAtTime(peak, t + (attack || .008)); n.gain.exponentialRampToValueAtTime(.001, t + len); n.connect(master); return n; };
  const tone = (type, f0, f1, len, peak, at = 0) => { const o = ac.createOscillator(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len); o.out = env(peak, at, len); o.connect(o.out); o.start(t); o.stop(t + len + .02); return o; };
  const filtered = (o, hz) => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; o.disconnect(); o.connect(f); f.connect(o.out); return o; };
  const wobble = o => { const v = ac.createOscillator(), n = ac.createGain(), t = ac.currentTime; v.frequency.value = 14; n.gain.setValueAtTime(16, t); n.gain.linearRampToValueAtTime(0, t + .22); v.connect(n); n.connect(o.frequency); v.start(t); v.stop(t + .24); return o; };
  const noise = (kind, freqs, q, len, peak, at = 0, attack) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime + at; s.buffer = noiseBuf; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(freqs[0], t);
    freqs.slice(1).forEach((v, i) => f.frequency.linearRampToValueAtTime(v, t + len * (i + 1) / (freqs.length - 1))); s.connect(f); f.connect(env(peak, at, len, attack)); s.start(t); s.stop(t + len + .02); return s;
  };
  const SFX = {
    load: () => [tone('sine', 420, 640, .09, .5), tone('triangle', 1280, 1280, .05, .1)],
    remove: () => [tone('sine', 560, 360, .1, .4)],
    step: () => [tone('triangle', 700, 700, .04, .2)],
    lever: () => [tone('square', 150, 90, .06, .12), noise('lowpass', [120], 1, .34, .5, .05)],
    flight: s => [noise('bandpass', [300, 1100, 500], .8, s || 1.5, .18, 0, .15)],
    hop: () => [tone('sine', 330, 440, .1, .3)],
    short: () => [0, 1, 2, 3].map(i => noise('lowpass', [400], 1, .07, .35 - i * .07, i * .13)),
    over: () => [tone('sine', 700, 350, .45, .25)],
    miss: () => [tone('sine', 392, 392, .16, .25), tone('sine', 330, 330, .16, .25, .16)],
    gate: () => [tone('triangle', 988, 988, .35, .2), tone('triangle', 1319, 1319, .35, .2, .06)],
    land: c => [tone('sine', 160, 70, .18, .5)].concat([523, 659, 784].concat(c >= 2 ? [1047] : [], c >= 3 ? [1319] : []).map((f, i) => tone('triangle', f, f, .18, .3, .05 + i * .09))),
    giggle: () => [0, 1, 2, 3, 4].map(i => tone('sine', 480 * 1.04 ** i, 600 * 1.04 ** i, .07, .22, i * .1)),
    pop: () => [tone('sine', 300, 1200, .06, .4), noise('highpass', [2000], 1, .03, .15)],
    munch: () => [0, .13, .26].flatMap(at => [noise('bandpass', [900, 420], 1.4, .08, .4, at), tone('sine', 190, 110, .08, .28, at)]),
    // the sling (art-spec.md)
    stretch: () => [filtered(tone('triangle', 140, 230, .25, .18), 700)],
    twang: () => [wobble(tone('triangle', 294, 196, .22, .35)), tone('sine', 588, 392, .1, .1)],
    swing: s => [noise('bandpass', [350, 600], 1, s || .8, .1, 0, .1)],
    hit: () => [tone('sine', 210, 80, .16, .5), noise('lowpass', [1200, 500], 1, .09, .3)],
    topple: () => [[220, 120], [190, 105], [165, 95], [145, 85]].flatMap(([a, b], i) => [tone('sine', a, b, .09, .35, i * .11), noise('lowpass', [900], 1, .04, .12, i * .11)]).concat(tone('triangle', 1175, 1175, .12, .06, .46)),
    thud: () => [tone('sine', 130, 60, .2, .5), noise('lowpass', [500], 1, .1, .25)],
    bubble: () => [tone('sine', 300, 1200, .06, .2), noise('highpass', [2000], 1, .03, .08)],
    gigglePirate: () => [0, 1, 2, 3].map(i => filtered(tone('triangle', 620 * .97 ** i, 760 * .97 ** i, .06, .18, i * .09), 1800)),
    giggleCaptain: () => [0, 1, 2, 3].map(i => filtered(tone('triangle', 260 * .97 ** i, 330 * .97 ** i, .09, .22, i * .13), 1800)),
    // merging (merge-room.js): a rising shimmer while the two spin, then the burst; higher stages get a longer fanfare
    charge: s => [filtered(tone('triangle', 196, 784, s || 1.4, .2), 2400), noise('bandpass', [500, 2600], 3, s || 1.4, .1, 0, (s || 1.4) * .8)].concat([0, 1, 2, 3, 4, 5].map(i => tone('sine', 523 * 1.19 ** i, 523 * 1.19 ** i, .1, .12, (s || 1.4) * (.2 + .72 * (1 - (1 - i / 6) ** 1.6))))),
    evolve: stage => [tone('sine', 180, 60, .25, .55), noise('highpass', [1800], 1, .3, .14)].concat([523, 659, 784, 1047, 1319, 1568].slice(0, 2 + (stage || 2)).flatMap((f, i) => [tone('triangle', f, f, .26, .28, .04 + i * .085), tone('sine', f * 2, f * 2, .5, .07, .04 + i * .085)])),
    boss: () => [523, 659, 784, 1047].flatMap((f, i) => [tone('triangle', f, f, .3, .3, i * .14), tone('triangle', f, f, .8, .12, .6)])
  };
  RR.sound = {
    unlock() { if (RR.store.data.settings.sound && boot() && ac.state === 'suspended') ac.resume().catch(() => {}); },
    play(name, arg) {
      if (!RR.store.data.settings.sound || !ac || RR.paused) return;
      try { (live[name] || []).forEach(n => { try { n.stop(); } catch (e) { /* already ended */ } }); live[name] = SFX[name](arg); } catch (e) { /* sound is optional */ }
    },
    hold(on) { if (ac) (on ? ac.suspend() : RR.store.data.settings.sound ? ac.resume() : Promise.resolve()).catch(() => {}); },
    stopAll() { for (const k in live) live[k].forEach(n => { try { n.stop(); } catch (e) { /* ended */ } }); }
  };

  /* ---------- read aloud: only with a voice for the language on screen, stored on the device ---------- */
  const synth = g.speechSynthesis;
  const voiceFor = lang => { try { return synth && synth.getVoices().find(v => v.localService === true && v.lang.toLowerCase().startsWith(lang)); } catch (e) { return null; } };
  const voice = lang => voiceFor(lang || (RR.korean() ? 'ko' : 'en'));
  RR.speech = {
    available: () => !!voice(), has: lang => !!voice(lang), active: false, onchange: null,
    say(text, lang) { const v = voice(lang); if (!v) return; synth.cancel(); const u = new SpeechSynthesisUtterance(lang === 'en' ? RR.spokenIn('en', text) : RR.spoken(text)); u.voice = v; u.lang = v.lang; u.rate = .92; const end = () => { if (this.cur === u) { this.active = false; this.onchange && this.onchange(); } }; u.onend = end; u.onerror = end; this.cur = u; this.active = true; synth.speak(u); this.onchange && this.onchange(); },
    stop() { if (synth && this.active) { this.active = false; try { synth.cancel(); } catch (e) { /* optional */ } this.onchange && this.onchange(); } }
  };
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', () => RR.speech.onchange && RR.speech.onchange());
})(window);
