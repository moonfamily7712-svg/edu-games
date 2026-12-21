/* Studio teacher login (device-local). Copy this exact file into each game's dist.
   - Teacher ID + password; only a salted PBKDF2-SHA-256 hash is stored (pure-JS SHA-256 fallback
     when WebCrypto is unavailable). Nothing leaves the device.
   - First-time setup and "forgot password" require an adult check (written-out multiplication).
   - Wrong passwords: after 5 tries, a growing wait (30 s doubling, max 5 min).
   - Unlocked state lasts for this tab only and expires after 20 minutes without teacher activity.
   - nextStudent(keys) clears a list of student-progress storage keys and reports honestly.
   This is a classroom convenience lock, not account security: anyone who can clear the browser's
   site data can remove it. Student accounts across devices would need a server (see
   implementation/2026-12-21-claude/STUDENT-ACCOUNTS-PLAN.md). */
(function (root) {
  'use strict';
  var KEY = 'studio-teacher-auth-v1', SESSION = 'studio-teacher-session-v1';
  var IDLE_MS = 20 * 60 * 1000, ITER = 120000, FALLBACK_ITER = 4000, MAX_FREE_FAILS = 5;
  var T = {
    en: {
      setupTitle: 'Create the teacher login', loginTitle: 'Teacher login', adultTitle: 'Grown-ups only',
      adultIntro: 'To continue, type the answer as a number:', adultWrong: 'That answer is not right. Here is a new one.',
      id: 'Teacher ID', pw: 'Password', pw2: 'Type the password again',
      setupHelp: 'Choose an ID and a password of at least 6 characters. They are kept only on this device (the password is stored scrambled). Do not use a child\u2019s name.',
      create: 'Create login', login: 'Log in', cancel: 'Cancel', next: 'Continue', forgot: 'Forgot password?',
      forgotHelp: 'Resetting removes the teacher login on this device so you can create a new one. Teacher settings and student progress are kept.',
      resetLogin: 'Reset the teacher login', idShort: 'Use 3 to 40 characters for the ID.', pwShort: 'Use at least 6 characters for the password.',
      pwMismatch: 'The two passwords do not match.', wrong: 'The ID or password is not right.', saveFail: 'This browser would not save the login, so it lasts for this tab only.',
      wait: function (s) { return 'Too many tries. Please wait ' + s + ' seconds.'; }, legacyTitle: 'Enter your old PIN',
      legacyHelp: 'This game now uses a teacher ID and password. Enter your old PIN once to move to the new login.', legacyWrong: 'That PIN is not right.',
      pin: 'Old PIN', resetDone: 'The teacher login was removed. Create a new one.', noCrypto: 'This browser cannot create a secure login here.',
      ones: ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],
      times: ' times '
    },
    ko: {
      setupTitle: '\uad50\uc0ac \ub85c\uadf8\uc778 \ub9cc\ub4e4\uae30', loginTitle: '\uad50\uc0ac \ub85c\uadf8\uc778', adultTitle: '\uc5b4\ub978\ub9cc',
      adultIntro: '\uacc4\uc18d\ud558\ub824\uba74 \ub2f5\uc744 \uc22b\uc790\ub85c \uc785\ub825\ud558\uc138\uc694:', adultWrong: '\ub2f5\uc774 \ub9de\uc9c0 \uc54a\uc544\uc694. \uc0c8 \ubb38\uc81c\uc785\ub2c8\ub2e4.',
      id: '\uad50\uc0ac ID', pw: '\ube44\ubc00\ubc88\ud638', pw2: '\ube44\ubc00\ubc88\ud638 \ub2e4\uc2dc \uc785\ub825',
      setupHelp: 'ID\uc640 6\uc790 \uc774\uc0c1\uc758 \ube44\ubc00\ubc88\ud638\ub97c \uc815\ud558\uc138\uc694. \uc774 \uae30\uae30\uc5d0\ub9cc \uc800\uc7a5\ub418\uba70 \ube44\ubc00\ubc88\ud638\ub294 \uc554\ud638\ud654\ub418\uc5b4 \uc800\uc7a5\ub429\ub2c8\ub2e4. \uc544\uc774 \uc774\ub984\uc740 \uc4f0\uc9c0 \ub9c8\uc138\uc694.',
      create: '\ub85c\uadf8\uc778 \ub9cc\ub4e4\uae30', login: '\ub85c\uadf8\uc778', cancel: '\ucde8\uc18c', next: '\uacc4\uc18d', forgot: '\ube44\ubc00\ubc88\ud638\ub97c \uc78a\uc5c8\ub098\uc694?',
      forgotHelp: '\uc7ac\uc124\uc815\ud558\uba74 \uc774 \uae30\uae30\uc758 \uad50\uc0ac \ub85c\uadf8\uc778\ub9cc \uc9c0\uc6cc\uc9d1\ub2c8\ub2e4. \uad50\uc0ac \uc124\uc815\uacfc \ud559\uc0dd \uae30\ub85d\uc740 \uc720\uc9c0\ub429\ub2c8\ub2e4.',
      resetLogin: '\uad50\uc0ac \ub85c\uadf8\uc778 \uc7ac\uc124\uc815', idShort: 'ID\ub294 3~40\uc790\ub85c \uc785\ub825\ud558\uc138\uc694.', pwShort: '\ube44\ubc00\ubc88\ud638\ub294 6\uc790 \uc774\uc0c1\uc774\uc5b4\uc57c \ud574\uc694.',
      pwMismatch: '\ub450 \ube44\ubc00\ubc88\ud638\uac00 \ub2e4\ub985\ub2c8\ub2e4.', wrong: 'ID \ub610\ub294 \ube44\ubc00\ubc88\ud638\uac00 \ub9de\uc9c0 \uc54a\uc544\uc694.', saveFail: '\uc774 \ube0c\ub77c\uc6b0\uc800\uac00 \ub85c\uadf8\uc778\uc744 \uc800\uc7a5\ud558\uc9c0 \ubabb\ud574 \uc774 \ud0ed\uc5d0\uc11c\ub9cc \uc720\uc9c0\ub429\ub2c8\ub2e4.',
      wait: function (s) { return '\uc2dc\ub3c4\uac00 \ub108\ubb34 \ub9ce\uc544\uc694. ' + s + '\ucd08 \ud6c4\uc5d0 \ub2e4\uc2dc \ud574 \uc8fc\uc138\uc694.'; }, legacyTitle: '\uc774\uc804 PIN \uc785\ub825',
      legacyHelp: '\uc774\uc81c \uad50\uc0ac ID\uc640 \ube44\ubc00\ubc88\ud638\ub97c \uc0ac\uc6a9\ud569\ub2c8\ub2e4. \uc774\uc804 PIN\uc744 \ud55c \ubc88 \uc785\ub825\ud558\uc138\uc694.', legacyWrong: 'PIN\uc774 \ub9de\uc9c0 \uc54a\uc544\uc694.',
      pin: '\uc774\uc804 PIN', resetDone: '\uad50\uc0ac \ub85c\uadf8\uc778\uc774 \uc9c0\uc6cc\uc84c\uc5b4\uc694. \uc0c8\ub85c \ub9cc\ub4dc\uc138\uc694.', noCrypto: '\uc774 \ube0c\ub77c\uc6b0\uc800\uc5d0\uc11c\ub294 \ub85c\uadf8\uc778\uc744 \ub9cc\ub4e4 \uc218 \uc5c6\uc5b4\uc694.',
      ones: null, times: ' \u00d7 '
    }
  };
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var memRecord = null, memSession = null, lang = 'en';

  function L() { return T[lang] || T.en; }
  function store(kind) { try { return root[kind] || null; } catch (e) { return null; } }
  function readJSON(kind, key) { var s = store(kind); if (!s) return null; try { var v = s.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function writeJSON(kind, key, val) { var s = store(kind); if (!s) return false; try { s.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }
  function remove(kind, key) { var s = store(kind); if (!s) return false; try { s.removeItem(key); return s.getItem(key) === null; } catch (e) { return false; } }
  function validRecord(r) { return !!r && r.v === 1 && typeof r.id === 'string' && typeof r.salt === 'string' && typeof r.hash === 'string' && (r.alg === 'pbkdf2' || r.alg === 'sha256x') && r.iter > 0; }
  function record() { var r = readJSON('localStorage', KEY); return validRecord(r) ? r : (validRecord(memRecord) ? memRecord : null); }
  function saveRecord(r) { memRecord = r; return writeJSON('localStorage', KEY, r); }

  function words(n) { if (n < 20) return T.en.ones[n]; var t = TENS[Math.floor(n / 10)], o = n % 10; return o ? t + '-' + T.en.ones[o] : t; }
  function challenge() { var a = 12 + Math.floor(Math.random() * 8), b = 3 + Math.floor(Math.random() * 7); return { text: lang === 'ko' ? a + ' \u00d7 ' + b + ' = ?' : words(a) + T.en.times + words(b), answer: a * b }; }

  // --- hashing -------------------------------------------------------------
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return (root.btoa || function (x) { return Buffer.from(x, 'binary').toString('base64'); })(s); }
  function utf8(str) { return root.TextEncoder ? new root.TextEncoder().encode(str) : Uint8Array.from(unescape(encodeURIComponent(str)), function (c) { return c.charCodeAt(0); }); }
  function randomBytes(n) { var a = new Uint8Array(n), c = root.crypto; if (c && c.getRandomValues) c.getRandomValues(a); else for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256); return a; }
  function sha256(bytes) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    var bits = l * 8; m[n - 4] = (bits >>> 24) & 255; m[n - 3] = (bits >>> 16) & 255; m[n - 2] = (bits >>> 8) & 255; m[n - 1] = bits & 255;
    m[n - 5] = Math.floor(l / 0x20000000) & 255;
    var w = new Array(64);
    for (var o = 0; o < n; o += 64) {
      for (var i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
      for (i = 16; i < 64; i++) { var x = w[i - 15], y = w[i - 2]; var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3), s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7)), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10)), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = new Uint8Array(32); for (i = 0; i < 8; i++) { out[4 * i] = H[i] >>> 24; out[4 * i + 1] = (H[i] >>> 16) & 255; out[4 * i + 2] = (H[i] >>> 8) & 255; out[4 * i + 3] = H[i] & 255; } return out;
  }
  function concat(a, b) { var c = new Uint8Array(a.length + b.length); c.set(a); c.set(b, a.length); return c; }
  function subtle() { try { return root.crypto && root.crypto.subtle && typeof root.crypto.subtle.importKey === 'function' ? root.crypto.subtle : null; } catch (e) { return null; } }
  function derive(alg, iter, saltB64, id, pw) {
    var secret = utf8(String(id).trim().toLowerCase() + '\u0000' + pw), salt = utf8(saltB64);
    if (alg === 'pbkdf2') {
      var s = subtle(); if (!s) return Promise.reject(new Error('nocrypto'));
      return s.importKey('raw', secret, 'PBKDF2', false, ['deriveBits']).then(function (k) { return s.deriveBits({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, k, 256); }).then(function (bits) { return b64(new Uint8Array(bits)); });
    }
    return new Promise(function (res) { var h = sha256(concat(salt, secret)); for (var i = 1; i < iter; i++) h = sha256(concat(h, secret)); res(b64(h)); });
  }
  function eq(a, b) { if (a.length !== b.length) return false; var d = 0; for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

  // --- core API (UI-independent, testable) ----------------------------------
  function isSetUp() { return !!record(); }
  function createLogin(id, pw) {
    id = String(id || '').trim();
    if (id.length < 3 || id.length > 40) return Promise.resolve({ ok: false, error: 'idShort' });
    if (String(pw || '').length < 6) return Promise.resolve({ ok: false, error: 'pwShort' });
    var alg = subtle() ? 'pbkdf2' : 'sha256x', iter = alg === 'pbkdf2' ? ITER : FALLBACK_ITER, salt = b64(randomBytes(16));
    return derive(alg, iter, salt, id, pw).then(function (hash) {
      var saved = saveRecord({ v: 1, id: id, alg: alg, iter: iter, salt: salt, hash: hash, fails: 0, lockUntil: 0 });
      startSession(); return { ok: true, persisted: saved };
    });
  }
  function waitSeconds(r) { r = r || record(); var left = r && r.lockUntil ? r.lockUntil - Date.now() : 0; return left > 0 ? Math.ceil(left / 1000) : 0; }
  function verify(id, pw) {
    var r = record(); if (!r) return Promise.resolve({ ok: false, error: 'notSetUp' });
    var w = waitSeconds(r); if (w) return Promise.resolve({ ok: false, error: 'wait', seconds: w });
    return derive(r.alg, r.iter, r.salt, id, pw).then(function (hash) {
      var good = eq(hash, r.hash) && String(id).trim().toLowerCase() === r.id.toLowerCase();
      if (good) { r.fails = 0; r.lockUntil = 0; saveRecord(r); startSession(); return { ok: true }; }
      r.fails = (r.fails || 0) + 1;
      if (r.fails >= MAX_FREE_FAILS) r.lockUntil = Date.now() + Math.min(300, 30 * Math.pow(2, r.fails - MAX_FREE_FAILS)) * 1000;
      saveRecord(r); return { ok: false, error: r.lockUntil ? 'wait' : 'wrong', seconds: waitSeconds(r) };
    });
  }
  function resetLogin() { memRecord = null; endSession(); var ok = remove('localStorage', KEY); return { ok: ok }; }
  function startSession() { memSession = Date.now() + IDLE_MS; writeJSON('sessionStorage', SESSION, { until: memSession }); }
  function endSession() { memSession = null; remove('sessionStorage', SESSION); }
  function isUnlocked() {
    var s = readJSON('sessionStorage', SESSION), until = Math.max(memSession || 0, s && s.until || 0);
    if (!isSetUp() || until <= Date.now()) return false;
    startSession(); return true;
  }
  function nextStudent(keys, kinds) {
    var failed = [];
    (keys || []).forEach(function (k) { (kinds || ['localStorage', 'sessionStorage']).forEach(function (kind) { var s = store(kind); if (!s) return; try { if (s.getItem(k) !== null && !remove(kind, k)) failed.push(k); } catch (e) { failed.push(k); } }); });
    return { ok: failed.length === 0, failed: failed };
  }

  // --- dialog UI -------------------------------------------------------------
  var doc = root.document, dlg = null, pending = null, lastFocus = null;
  function el(tag, attrs, text) { var e = doc.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
  function ensureStyle() {
    if (doc.getElementById('studioTeacherAuthStyle')) return;
    var st = el('style', { id: 'studioTeacherAuthStyle' });
    st.textContent = '.sta-dialog{max-width:min(420px,calc(100vw - 32px));width:100%;border:2px solid #243e3b;border-radius:16px;padding:20px;background:#fff;color:#1d2b27;font:inherit;box-sizing:border-box}' +
      '.sta-dialog::backdrop{background:rgba(20,30,28,.55)}.sta-dialog h2{margin:0 0 8px;font-size:1.3rem}.sta-dialog p{margin:6px 0 10px;line-height:1.45}' +
      '.sta-dialog label{display:block;font-weight:700;margin:10px 0 4px}.sta-dialog input{width:100%;box-sizing:border-box;min-height:44px;font:inherit;font-size:1rem;padding:8px 10px;border:2px solid #5f736b;border-radius:10px;background:#fff;color:#1d2b27}' +
      '.sta-dialog .sta-err{color:#a1260f;font-weight:700;min-height:1.4em}.sta-dialog .sta-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;justify-content:flex-end}' +
      '.sta-dialog button{min-height:44px;min-width:44px;font:inherit;font-weight:700;padding:8px 16px;border-radius:999px;border:2px solid #243e3b;background:#fff;color:#243e3b;cursor:pointer}' +
      '.sta-dialog button.sta-primary{background:#243e3b;color:#fff}.sta-dialog button.sta-link{border-color:transparent;text-decoration:underline;padding-left:4px;padding-right:4px}' +
      '.sta-dialog :focus-visible{outline:3px solid #243e3b;outline-offset:2px;box-shadow:0 0 0 5px #fff}';
    (doc.head || doc.documentElement).appendChild(st);
  }
  function close(result) {
    if (dlg) { try { if (dlg.open && dlg.close) dlg.close(); } catch (e) {} if (dlg.parentNode) dlg.parentNode.removeChild(dlg); }
    dlg = null; var p = pending; pending = null;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    if (p) p(result);
  }
  function screen(title, intro, fields, actions) {
    if (dlg && dlg.parentNode) dlg.parentNode.removeChild(dlg);
    dlg = el('dialog', { class: 'sta-dialog', 'aria-labelledby': 'staTitle', 'aria-describedby': 'staIntro' });
    var form = el('form', { novalidate: '' }); form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.appendChild(el('h2', { id: 'staTitle' }, title)); form.appendChild(el('p', { id: 'staIntro' }, intro));
    var inputs = {};
    fields.forEach(function (f) { var id = 'sta_' + f.name; form.appendChild(el('label', { for: id }, f.label)); var i = el('input', { id: id, name: f.name, type: f.type || 'text', autocomplete: f.autocomplete || 'off', autocapitalize: 'off', spellcheck: 'false' }); if (f.inputmode) i.setAttribute('inputmode', f.inputmode); form.appendChild(i); inputs[f.name] = i; });
    var err = el('p', { class: 'sta-err', role: 'alert', 'aria-live': 'assertive' }); form.appendChild(err);
    var row = el('div', { class: 'sta-row' });
    actions.forEach(function (a) { var b = el('button', { type: a.primary ? 'submit' : 'button', class: a.primary ? 'sta-primary' : (a.link ? 'sta-link' : '') }, a.label); b.addEventListener('click', function (e) { e.preventDefault(); a.run(inputs, err, b); }); row.appendChild(b); });
    form.appendChild(row); dlg.appendChild(form);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(false); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(false); } });
    doc.body.appendChild(dlg);
    try { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } catch (e) { dlg.setAttribute('open', ''); }
    var first = fields.length ? inputs[fields[0].name] : row.querySelector('button'); if (first) first.focus();
    return { inputs: inputs, err: err };
  }
  function busy(btn, on) { btn.disabled = on; btn.setAttribute('aria-busy', on ? 'true' : 'false'); }
  function adultCheck(then) {
    var c = challenge();
    var s = screen(L().adultTitle, L().adultIntro + ' ' + c.text, [{ name: 'adult', label: c.text, inputmode: 'numeric' }], [
      { label: L().cancel, run: function () { close(false); } },
      { label: L().next, primary: true, run: function (inp, err) { if (parseInt(String(inp.adult.value).replace(/\D/g, ''), 10) === c.answer) then(); else { adultCheck(then); var e2 = dlg && dlg.querySelector('.sta-err'); if (e2) e2.textContent = L().adultWrong; } } }
    ]);
    return s;
  }
  function setupScreen(note) {
    var s = screen(L().setupTitle, L().setupHelp, [
      { name: 'id', label: L().id, autocomplete: 'username' }, { name: 'pw', label: L().pw, type: 'password', autocomplete: 'new-password' }, { name: 'pw2', label: L().pw2, type: 'password', autocomplete: 'new-password' }
    ], [
      { label: L().cancel, run: function () { close(false); } },
      { label: L().create, primary: true, run: function (inp, err, btn) {
        if (inp.pw.value !== inp.pw2.value) { err.textContent = L().pwMismatch; return; }
        busy(btn, true);
        createLogin(inp.id.value, inp.pw.value).then(function (r) { busy(btn, false); if (!r.ok) { err.textContent = L()[r.error]; return; } if (!r.persisted) { screen(L().setupTitle, L().saveFail, [], [{ label: L().next, primary: true, run: function () { close(true); } }]); return; } close(true); }, function () { busy(btn, false); err.textContent = L().noCrypto; });
      } }
    ]);
    if (note) s.err.textContent = note;
  }
  function loginScreen() {
    var s = screen(L().loginTitle, '', [{ name: 'id', label: L().id, autocomplete: 'username' }, { name: 'pw', label: L().pw, type: 'password', autocomplete: 'current-password' }], [
      { label: L().forgot, link: true, run: function () { adultCheck(function () { screen(L().resetLogin, L().forgotHelp, [], [
        { label: L().cancel, run: function () { close(false); } },
        { label: L().resetLogin, primary: true, run: function () { resetLogin(); setupScreen(L().resetDone); } }]); }); } },
      { label: L().cancel, run: function () { close(false); } },
      { label: L().login, primary: true, run: function (inp, err, btn) {
        busy(btn, true);
        verify(inp.id.value, inp.pw.value).then(function (r) { busy(btn, false); if (r.ok) { close(true); return; } inp.pw.value = ''; err.textContent = r.error === 'wait' ? L().wait(r.seconds) : L().wrong; }, function () { busy(btn, false); err.textContent = L().noCrypto; });
      } }
    ]);
    var w = waitSeconds(); if (w) s.err.textContent = L().wait(w);
  }
  function legacyScreen(verifyLegacy) {
    screen(L().legacyTitle, L().legacyHelp, [{ name: 'pin', label: L().pin, type: 'password', inputmode: 'numeric', autocomplete: 'off' }], [
      { label: L().cancel, run: function () { close(false); } },
      { label: L().next, primary: true, run: function (inp, err) { if (verifyLegacy(inp.pin.value)) setupScreen(); else { inp.pin.value = ''; err.textContent = L().legacyWrong; } } }
    ]);
  }
  /* requireTeacher(callback, {lang:'en'|'ko', legacyPin:function(pin)->bool|null}) */
  function requireTeacher(cb, opts) {
    opts = opts || {}; lang = opts.lang === 'ko' ? 'ko' : 'en';
    if (isUnlocked()) { cb(true); return; }
    if (!doc || !doc.body) { cb(false); return; }
    if (pending) return; // a login dialog is already open
    lastFocus = doc.activeElement; ensureStyle();
    pending = function (ok) { cb(!!ok); };
    if (isSetUp()) loginScreen();
    else if (typeof opts.legacyPin === 'function') legacyScreen(opts.legacyPin);
    else adultCheck(function () { setupScreen(); });
  }
  function lock() { endSession(); }

  function isSaved() { return validRecord(readJSON('localStorage', KEY)); }
  var api = { requireTeacher: requireTeacher, isSetUp: isSetUp, isSaved: isSaved, isUnlocked: isUnlocked, lock: lock, nextStudent: nextStudent,
    _createLogin: createLogin, _verify: verify, _resetLogin: resetLogin, _sha256: sha256, _keys: { auth: KEY, session: SESSION } };
  root.StudioTeacherAuth = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
