// Every question with an order of size: after a hint the choices line up as a place chart. No digit may be cut or covered. Also at 200% text.
import { open, run, say, done, pin } from './lesson-lib.mjs';
const SIZES = [[320, 568], [360, 640], [390, 844], [568, 320], [667, 375], [740, 360], [768, 1024], [1024, 768], [1280, 800], [640, 400], [320, 256]];
for (const css of ['', 'html{font-size:200%!important}']) await Promise.all(SIZES.map(([width, height]) => run(`${width}x${height}`, async () => {
  const p = await open({ lang: 'en', css, ctx: { viewport: { width, height } } }); await pin(p, 'L7-004');
  const r = await p.evaluate(async () => { const out = {}; let n = 0, rows = 0; for (const q of RR.units['4-1-U1'].file.questions.filter(q => q.reveal?.type === 'altitude')) { RR.nextQuestion = () => ({ q }); RR.startLesson(RR.game.planet('p3'), q.lesson); document.querySelector('.hint-btn').click(); for (let k = 0; k < 4; k++) await new Promise(requestAnimationFrame); n++; if (document.querySelector('.lined')) rows++;
    document.querySelectorAll('.lined .mp').forEach(m => { const b = m.querySelector('.mp-label').getBoundingClientRect(), cells = [...m.querySelectorAll('.pc-cell:not(.none)')], lost = cells.filter(c => { const s = document.createRange(); s.selectNodeContents(c); const z = s.getBoundingClientRect(); return z.left + z.width / 2 < b.left; }).length; if (lost) (out[lost + ' digit(s) cut'] ??= new Set()).add(q.id.slice(7) + ' (' + cells.length + ' digits)'); }); }
    return { n, rows, out: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]])) }; });
  say(`digits whole ${width}x${height}${css ? ' text 200%' : ''}`, !Object.keys(r.out).length, `${r.rows} of ${r.n} line up ${JSON.stringify(r.out)}`); await p.context().close(); })));
await done();
