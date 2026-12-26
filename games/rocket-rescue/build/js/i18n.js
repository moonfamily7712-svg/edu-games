/* Korean and English: choosing the language, Korean particles, spoken Korean maths, and text shown in both languages. */
(function (g) {
  'use strict';
  const RR = g.RR, h = RR.h;

  /* ---------- particles: "{name}[은/는]" picks the form that fits the word before it ---------- */
  const DIGIT_ENDS = { 0: 'n', 1: 'l', 2: '', 3: 'n', 4: '', 5: '', 6: 'n', 7: 'l', 8: 'l', 9: '' };
  // '' = ends in a vowel, 'l' = ends in ㄹ, 'n' = ends in another consonant
  function ending(text) {
    if (/\dcm$|\d cm$/.test(text)) return ''; // read as 센티미터
    const ring = '①②③④'.indexOf(text.slice(-1)); // read 일, 이, 삼, 사 (QA-69)
    if (ring >= 0) return DIGIT_ENDS[ring + 1];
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
  // a number with its units, such as "2525004", "9억 800만" or "5□5188", and nothing after it
  const NUMBER = '([\\d,□억만조]*[\\d□억만조](?: [\\d□]+[억만조]?)*)';
  const BETWEEN = new RegExp(`${NUMBER} < ${NUMBER} < ${NUMBER}`, 'g'), LESS = new RegExp(`${NUMBER} < ${NUMBER}`, 'g'), MORE = new RegExp(`${NUMBER} > ${NUMBER}`, 'g');
  // the signs of unknown angles are named, because voices leave them out
  const SIGNS = { ko: ['기역', '니은', '디귿', '리을'], en: ['angle A', 'angle B', 'angle C', 'angle D'] };
  RR.nameSigns = (s, lang = RR.korean() ? 'ko' : 'en') => String(s).replace(/[㉠-㉣]/g, c => SIGNS[lang]['㉠㉡㉢㉣'.indexOf(c)]);
  RR.spokenKorean = s => RR.nameSigns(s, 'ko')
    .replace(/([①-④]) > (?=[①-④])/g, '$1, 그다음 ').replace(/([①-④])예요/g, '$1이에요').replace(/[①-④]/g, c => '①②③④'.indexOf(c) + 1 + '번')
    .replace(/\((−?\d+), (−?\d+)\)/g, '점 $1, $2')
    .replace(/(\d+) (\d+)\/(\d+)/g, '$1과 $3분의 $2')
    .replace(/(\d+)\/(\d+)/g, '$2분의 $1')
    .replace(/ − /g, ' 빼기 ').replace(/−\s?/g, '마이너스 ').replace(/([\d만억조]°?) - (\d)/g, '$1 빼기 $2')
    .replace(BETWEEN, (m, a, b, c) => RR.josa(`${b}[은/는] ${a}보다 크고 ${c}보다 작다`))
    .replace(LESS, (m, a, b) => RR.josa(`${a}[은/는] ${b}보다 작다`))
    .replace(MORE, (m, a, b) => RR.josa(`${a}[은/는] ${b}보다 크다`))
    .replace(/크다이에요|크다예요/g, '커요').replace(/작다이에요|작다예요/g, '작아요').replace(/(크다|작다)[가이] 맞아요/g, '$1가 맞아요')
    .replace(/ \+ /g, ' 더하기 ').replace(/ × /g, ' 곱하기 ').replace(/ ÷ /g, ' 나누기 ').replace(/(\S+) = /g, (m, a) => RR.josa(`${a}[은/는] `))
    .replace(/□/g, '빈칸').replace(/ → /g, ', ');
  const spokenEnglish = RR.spoken;
  // the English form can also be asked for while the page is Korean ("Both" on a device with only an English voice)
  RR.spokenIn = (lang, s) => {
    const was = RR.lang;
    RR.lang = lang;
    try { return RR.spoken(s); } finally { RR.lang = was; }
  };
  RR.spoken = s => {
    const text = spokenEnglish(RR.korean() ? s : RR.nameSigns(s, 'en'));
    return RR.korean() ? text : text.replace(/([①-④]) > (?=[①-④])/g, '$1, then ').replace(/[①-④]/g, c => '①②③④'.indexOf(c) + 1).replace(/(\d(?:°| degrees)?) - (\d)/g, '$1 minus $2').replace(/ ÷ /g, ' divided by ').replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ').replace(/□/g, 'box').replace(/ → /g, ', ');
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
  // Signs that many voices skip have a spoken name of their own: the empty box, and the dots before a remainder (A11Y-B46).
  // An image with a name, not a hidden twin: then the words on the page, and what is read aloud from them, stay as they are
  const SIGN_NAMES = { '□': { ko: '빈칸', en: 'blank' }, '…': { ko: '나머지', en: 'remainder' } };
  const sign = (c, lang) => h('span', { role: 'img', 'aria-label': SIGN_NAMES[c][lang] }, c);
  // Korean words inside English text are marked, so that a screen reader can change its voice for them
  RR.marked = (text, lang = RR.pageLang()) => {
    const out = document.createDocumentFragment();
    text.split(/([가-힣]+|□|(?<=\d )…(?= \d))/).forEach((part, i) => { if (part) out.append(i % 2 && SIGN_NAMES[part] ? sign(part, lang) : i % 2 && lang === 'en' ? h('span', { lang: 'ko' }, part) : part); });
    return out;
  };
  // The sign of an unknown angle stays with its ending, such as "㉠은"
  RR.signTied = text => { const out = document.createDocumentFragment(); String(text).split(/([㉠-㉭][가-힣]+)/).forEach((part, i) => { if (part) out.append(i % 2 ? h('span.tie', null, part) : RR.marked(part)); }); return out; };
  // Long numbers may only break between groups: after a comma, or every four digits from the right
  const softNumber = (text, lang) => {
    const out = document.createDocumentFragment();
    text.split(/(\d[\d,]{4,})/).forEach((part, i) => {
      if (i % 2 === 0) return out.append(RR.marked(part, lang));
      const groups = part.includes(',') ? part.match(/[^,]+,?/g) : part.split(/(?=(?:\d{4})+$)/);
      groups.forEach((piece, k) => { if (k) out.append(document.createElement('wbr')); out.append(piece); });
    });
    return out;
  };
  // Items of a list such as "29043, 29052" or "10만 → 20만" stay in one piece when the line wraps
  // together with the comma after them
  // and so does a short comparison such as "4 > 1", a short sum such as "180 - 85 = 95", and a size or a sign with its ending, such as "130°예요"
  const line = (text, lang) => {
    const whole = part => {
      const some = document.createDocumentFragment();
      part.split(/((?<![\d,])\d[\d,]{0,6} [×÷] \d{1,3}(?: \+ \d{1,3})?(?![\d,]*\d)|\b\d{1,3} … \d{1,3}(?!\d)|\b\d{1,2} [<>] \d{1,2}(?!\d)|\b\d{1,3}(?: [-+] \d{1,3}){1,2} = \d{1,3}(?![\d,]*\d)(?:[가-힣]+)?[.,]?|(?:\d+°|[㉠-㉭]|(?<=\s|^)\?)[가-힣]+[.,?]*)/).forEach((piece, i, all) => { if (piece) some.append(i % 2 && !/[\d,.]$/.test(all[i - 1]) ? h(/^\S+[가-힣]/.test(piece) ? 'span.tie' : 'span.keep', null, RR.marked(piece, lang)) : RR.marked(piece, lang)); });
      return some;
    };
    const out = document.createDocumentFragment();
    let kept = null;
    text.split(/( → | \/ |, )/).forEach(part => {
      if (part === ', ' && kept) {
        kept.append(',');
        out.append(' ');
        kept = null;
        return;
      }
      // a comma stays with the sum or the size before it, so that no line begins with one
      if (part === ', ' && out.lastChild && out.lastChild.nodeType === 1 && /^(keep|tie)$/.test(out.lastChild.className)) { out.lastChild.append(','); out.append(' '); return; }
      kept = /\d/.test(part) && part.length <= 24 ? h('span.keep', null, whole(part)) : null;
      out.append(kept || whole(part));
    });
    return out;
  };
  const oneLanguage = (text, lang, kind) => {
    const el = h('span.tx.' + lang, { lang });
    if (kind === 'lines') text.split('\n').forEach((l, i) => el.append(h('span.ln' + (i ? '.more' : ''), null, line(l, lang))));
    else el.append(softNumber(text, lang));
    return el;
  };
  RR.pick = pair => (RR.korean() ? pair.ko : pair.en);
  // Children for an element: Korean, English, or Korean with English under it. Text that is the same in both is shown once.
  RR.inLanguages = (pair, kind) => {
    if (RR.lang !== 'both') return [oneLanguage(RR.pick(pair), RR.pageLang(), kind)];
    if (pair.ko === pair.en) return [oneLanguage(pair.ko, 'ko', kind)];
    return [oneLanguage(pair.ko, 'ko', kind), oneLanguage(pair.en, 'en', kind)];
  };
  // One of the game's own sentences in both languages. values: { ko: {...}, en: {...} }
  RR.sayPair = (key, values) => ({ ko: RR.josa(RR.fill(RR.uiKo[key] || RR.ui[key], values.ko)), en: RR.fill(RR.ui[key], values.en) });
  RR.commas = digits => String(digits).replace(/\B(?=(\d{3})+$)/g, ',');
  RR.numberPair = digits => ({ ko: String(digits), en: RR.commas(digits) });

  // three buttons, one pressed
  RR.languageSwitch = onChange => {
    const names = { ko: 'langKo', en: 'langEn', both: 'langBoth' };
    return h('div.lang-switch', { role: 'group', 'aria-label': RR.t('language') }, ['ko', 'en', 'both'].map(code => h('button', {
      type: 'button', 'data-code': code, 'aria-pressed': String(RR.lang === code), lang: code === 'both' ? null : code,
      on: { click: () => { if (RR.lang !== code) onChange(code); } }
    }, RR.t(names[code]))));
  };
})(typeof window !== 'undefined' ? window : globalThis);
