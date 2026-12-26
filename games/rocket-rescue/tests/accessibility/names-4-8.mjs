// Lessons 4 to 8: what a screen reader gets at the start, after a miss, after the second miss; announcements; focus. Read the output.
// LANGS=en,ko  IDS=L4-001,... PICS=folder
import { open, show, choose, send, puzzle, active, ax, say, done, run } from './angles-lib.mjs';
const IDS = (process.env.IDS || 'L4-001,L4-015,L4-029,L4-041,L4-053,L4-070,L4-081,L4-093,L5-001,L5-017,L5-030,L5-041,L5-055,L5-069,L5-081,L5-091,L6-001,L6-015,L6-029,L6-045,L6-061,L6-071,L6-081,L6-091,L7-001,L7-015,L7-029,L7-051,L7-081,L8-001,L8-029,L8-041,L8-061,L8-071').split(',');
for (const lang of (process.env.LANGS || 'en').split(',')) await run('names ' + lang, async () => {
  const p = await open({ lang });
  const dump = async w => { const n = (await ax(p)).filter(n => /StaticText|radio$|spinbutton|image|button|heading|status/i.test(n.role)); let o = []; for (const x of n) { const t = `${x.role === 'StaticText' ? '' : x.role + ': '}${x.name}${x.desc ? ' <' + x.desc.slice(0, 160) + '>' : ''}${x.props.checked !== undefined ? ' [' + x.props.checked + ']' : ''}${x.props.disabled ? ' off' : ''}`; if (x.name && !o.at(-1)?.includes(x.name)) o.push(t); } console.log(`  ${w}: ` + o.join(' | ').slice(0, 2600)); };
  for (const id of IDS) {
    const z = await show(p, id); console.log('== ' + id); await dump('start'); await p.evaluate(() => { __live = []; });
    const s = z.question.scene;
    for (const m of [1, 2]) { await choose(p, z, m); await p.waitForTimeout(80); const c = await p.evaluate(() => __live.splice(0)); await send(p); await p.waitForTimeout(150); console.log(`  choose says ${JSON.stringify(c)}; miss ${m} says ${JSON.stringify(await p.evaluate(() => __live.splice(0)))}; focus ${await active(p)}`); if (m === 1) await dump('miss 1'); }
    if (s && !s.readings) await choose(p, z); await send(p); await p.waitForTimeout(200); await dump('done'); console.log('  focus ' + await active(p));
    if (process.env.PICS) await p.screenshot({ path: `${process.env.PICS}/${id}-${lang}.png`, fullPage: true });
  }
  say('errors', !p.errs.length, p.errs.join()); await p.context().close();
});
await done();
