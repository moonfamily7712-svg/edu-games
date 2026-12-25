/* Korean and English: choosing the language, Korean particles, spoken Korean maths, and text shown in both languages. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h;

  /* ---------- particles: "{name}[은/는]" picks the form that fits the word before it ---------- */
  const DIGIT_ENDS = { 0: 'n', 1: 'l', 2: '', 3: 'n', 4: '', 5: '', 6: 'n', 7: 'l', 8: 'l', 9: '' };
  // '' = ends in a vowel, 'l' = ends in ㄹ, 'n' = ends in another consonant
  function ending(text) {
    const last = text.replace(/[^가-힣0-9]+$/, '').slice(-1);
    if (/\d/.test(last)) return DIGIT_ENDS[last];
    const code = last.charCodeAt(0) - 0xAC00;
    if (!(code >= 0 && code < 11172)) return '';
    const tail = code % 28;
    return tail === 0 ? '' : tail === 8 ? 'l' : 'n';
  }
  RR.josa = text => text.replace(/\[([가-힣]+)\/([가-힣]+)\]/g, (whole, closed, open, at) => {
    const end = ending(text.slice(0, at).replace(/\[[^\]]*\]/g, ''));
    return end === '' || (end === 'l' && closed === '으로') ? open : closed;
  });

  /* ---------- spoken forms ---------- */
  RR.spokenKorean = s => String(s)
    .replace(/\((−?\d+), (−?\d+)\)/g, '점 $1, $2')
    .replace(/(\d+) (\d+)\/(\d+)/g, '$1과 $3분의 $2')
    .replace(/(\d+)\/(\d+)/g, '$2분의 $1')
    .replace(/ − /g, ' 빼기 ').replace(/−\s?/g, '마이너스 ')
    .replace(/ \+ /g, ' 더하기 ').replace(/ = /g, ' 는 ').replace(/ × /g, ' 곱하기 ')
    .replace(/(\S+) < (\S+)/g, (m, a, b) => RR.josa(`${a}[은/는] ${b}보다 작다`))
    .replace(/(\S+) > (\S+)/g, (m, a, b) => RR.josa(`${a}[은/는] ${b}보다 크다`))
    .replace(/□/g, '빈칸').replace(/ → /g, ', ');
  const spokenEnglish = RR.spoken;
  RR.spoken = s => {
    const text = spokenEnglish(s);
    return RR.korean() ? text : text.replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ').replace(/□/g, 'box').replace(/ → /g, ', ');
  };

  /* ---------- language ---------- */
  const device = () => (/^ko\b/i.test((g.navigator && g.navigator.language) || '') ? 'ko' : 'both');
  RR.setLanguage = lang => {
    RR.lang = ['ko', 'en', 'both'].includes(lang) ? lang : device();
    document.documentElement.lang = RR.korean() ? 'ko' : 'en';
    document.documentElement.dataset.lang = RR.lang;
  };
  RR.pageLang = () => (RR.korean() ? 'ko' : 'en');

  // Lays the Korean words over a copy of content.json. Anything without a translation stays in English.
  RR.localize = (content, ko) => {
    if (!RR.korean() || !RR.isGroup(ko)) return content;
    const copy = JSON.parse(JSON.stringify(content)), say = (korean, english) => (typeof korean === 'string' ? korean : english);
    const bands = ko.bands || {}, planets = ko.planets || {};
    copy.bands.forEach(b => { b.name = say(bands[b.id], b.name); });
    copy.planets.forEach(p => {
      const k = planets[p.id];
      if (!RR.isGroup(k)) return;
      p.name = say(k.name, p.name);
      p.label = say(k.label, p.label);
      (p.goals || []).forEach(goal => {
        const kg = (k.goals || {})[goal.id];
        if (!RR.isGroup(kg)) return;
        ['name', 'hint1', 'nextTip'].forEach(key => { goal[key] = say(kg[key], goal[key]); });
        if (Array.isArray(kg.lines) && kg.lines.length === goal.example.lines.length) goal.example.lines = kg.lines.map(String);
      });
      Object.keys(p.feedback || {}).forEach(tag => { p.feedback[tag] = say((k.feedback || {})[tag], p.feedback[tag]); });
    });
    return copy;
  };

  /* ---------- text that exists in both languages ---------- */
  // Long numbers may only break between groups: after a comma, or every four digits from the right
  const softNumber = text => {
    const out = document.createDocumentFragment();
    text.split(/(\d[\d,]{4,})/).forEach((part, i) => {
      if (i % 2 === 0) return out.append(part);
      const groups = part.includes(',') ? part.match(/[^,]+,?/g) : part.split(/(?=(?:\d{4})+$)/);
      groups.forEach((piece, k) => { if (k) out.append(document.createElement('wbr')); out.append(piece); });
    });
    return out;
  };
  // Items of a list such as "29043, 29052" or "10만 → 20만" stay in one piece when the line wraps
  const line = text => {
    const out = document.createDocumentFragment();
    text.split(/( → | \/ |, )/).forEach(part => {
      const keep = /\d/.test(part) && part.length <= 24;
      out.append(keep ? h('span.keep', null, part) : part);
    });
    return out;
  };
  const oneLanguage = (text, lang, kind) => {
    const el = h('span.tx.' + lang, { lang });
    if (kind === 'lines') text.split('\n').forEach((l, i) => el.append(h('span.ln' + (i ? '.more' : ''), null, line(l))));
    else el.append(softNumber(text));
    return el;
  };
  RR.pick = pair => (RR.korean() ? pair.ko : pair.en);
  // Children for an element: Korean, English, or Korean with English under it. Text that is the same in both is shown once.
  RR.inLanguages = (pair, kind) => {
    if (RR.lang !== 'both') return [oneLanguage(RR.pick(pair), RR.pageLang(), kind)];
    if (pair.ko === pair.en) return [oneLanguage(pair.ko, 'ko', kind)];
    return [oneLanguage(pair.ko, 'ko', kind), oneLanguage(pair.en, 'en', kind)];
  };
  RR.commas = digits => String(digits).replace(/\B(?=(\d{3})+$)/g, ',');
  RR.numberPair = digits => ({ ko: String(digits), en: RR.commas(digits) });

  // three buttons, one pressed
  RR.languageSwitch = onChange => {
    const names = { ko: 'langKo', en: 'langEn', both: 'langBoth' };
    return h('div.lang-switch', { role: 'group', 'aria-label': RR.t('language') }, ['ko', 'en', 'both'].map(code => h('button', {
      type: 'button', 'data-code': code, 'aria-pressed': String(RR.lang === code), lang: code === 'en' ? 'en' : null,
      on: { click: () => { if (RR.lang !== code) onChange(code); } }
    }, RR.t(names[code]))));
  };
})(typeof window !== 'undefined' ? window : globalThis);
