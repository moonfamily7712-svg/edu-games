// Writes build/FINGERPRINT.json. The manifest is not hashed itself. Check only: node tools/fingerprint.mjs --check
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url)), sha = b => createHash('sha256').update(b).digest('hex'), build = join(root, 'build');
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = {}; walk(build).map(p => relative(build, p).split(sep).join('/')).filter(p => p !== 'FINGERPRINT.json').sort().forEach(p => { files[p] = sha(readFileSync(join(build, p))); });
const fingerprint = sha(Object.entries(files).map(([p, h]) => `${h}  ${p}\n`).join('')), hash = p => sha(readFileSync(join(root, p)));
const inputs = Object.fromEntries(['design.md', 'learning-spec.md', 'art-spec.md', 'copy.md', 'content.json', 'content.ko.json', 'design-lessons.md', 'design-slingshot.md', 'design-angles-1-3.md', 'design-angles-4-5.md', 'design-angles-6-8.md', 'design-evolve.md', 'design-castle.md', 'learning-unit3.md', 'design-dock.md', 'learning-unit4.md', 'lessons/4-1-U1.json', 'lessons/4-1-U2.json', 'lessons/4-1-U3.json', 'lessons/4-1-U4.json', 'assets/sprites.svg', 'assets/lesson-sprites.svg', 'assets/sling-sprites.svg', 'assets/castle-sprites.svg', 'assets/dock-sprites.svg', 'assets/evolve-sprites.svg', 'assets/evolve-names.json', 'reviews/accessibility-design.md'].map(p => [p, hash(p)]));
const out = join(build, 'FINGERPRINT.json');
if (process.argv.includes('--check')) { const ok = JSON.parse(readFileSync(out, 'utf8')).fingerprint === fingerprint; console.log(ok ? 'MATCH' : 'DIFFERENT', fingerprint); process.exitCode = ok ? 0 : 1; }
else { writeFileSync(out, JSON.stringify({ game: 'rocket-rescue', method: 'SHA-256 of lines "<file sha256>  <path>\\n" sorted by path; this manifest is excluded', fingerprint, files, inputs, preview: { 'dist-preview/rocket-rescue.html': hash('dist-preview/rocket-rescue.html') } }, null, 2) + '\n'); console.log('fingerprint', fingerprint); }
