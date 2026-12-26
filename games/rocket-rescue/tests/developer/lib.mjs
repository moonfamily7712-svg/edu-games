// Shared by the developer tests: loads the pure game code in Node, serves build/, finds Playwright.
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { join, extname } from 'node:path';
export const root = fileURLToPath(new URL('../../', import.meta.url));
export const content = () => JSON.parse(readFileSync(join(root, 'build/content.json'), 'utf8'));
export function loadGame() {
  const symbol = { getAttribute: () => '0 0 200 200', innerHTML: '' }, ctx = vm.createContext({ console, document: { getElementById: () => symbol } }); // enough for the string-building art functions
  for (const f of ['strings', 'core', 'i18n', 'evolve', 'tabs', 'validator', 'sling-rules', 'angle-rules', 'crystal-rules', 'castle-rules', 'dock-rules', 'lessons', 'select', 'reveals', 'puzzles/fuel-sum', 'puzzles/line-path']) vm.runInContext(readFileSync(join(root, 'build/js', f + '.js'), 'utf8'), ctx, { filename: f });
  const RR = vm.runInContext('RR', ctx); RR.ui = content().ui; return RR;
}
export function serve(change) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
  return new Promise(res => { const s = createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = join(root, 'build', p); if (p.includes('..') || !existsSync(f)) { r.writeHead(404); return r.end(); } let body = readFileSync(f); if (change) body = change(p, body) ?? body; r.writeHead(200, { 'content-type': types[extname(f)] || 'text/plain' }); r.end(body); }).listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })); });
}
export function playwright() { const r = createRequire(import.meta.url); for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { return r(p); } catch { /* try the next place */ } } throw new Error('Playwright not found. Set NODE_PATH.'); }
