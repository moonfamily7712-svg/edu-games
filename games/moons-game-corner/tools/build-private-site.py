#!/usr/bin/env python3
"""Build the homepage and all seven games as one private Claude artifact.

Usage: python3 build-private-site.py /new/empty/folder

The published pages use addresses such as /mathquest/. An artifact is not at the top of its
address, so this copy uses relative links. It never changes dist/. The page opens the site in
a frame, and shows its own two-step question because artifact pages cannot show confirm boxes.
Mystery Rescue's 260 small word pictures are packed into four scripts to keep the file count low.
"""
import base64, json, pathlib, re, shutil, sys

DIST = pathlib.Path(__file__).resolve().parent.parent / '.sites-checkout' / 'dist'
GAMES = ['word-garden', 'story-builder', 'mystery-rescue', 'letter-catcher', 'mathquest', 'sentence-bridge', 'piano-band']
WORD_ART = 'mystery-rescue/assets/words/'
WORD_LINE = './assets/words/${item.sheet??0}-${item.cell??0}.webp'
LEAVE_OUT = {'mathquest/original', 'mathquest/assets/painted/prompts.json'}

SHELL = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Moon’s Game Corner</title>
<meta name="claude:search" content="A small website of seven learning games for children: spelling and word gardens, silly stories, a mystery rescue, a letter catching game, a maths quest, English to Korean sentences, and a falling-note piano game with a band. A colourful homepage of game cards opens each game.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#f4f3ff}iframe{display:block;border:0;width:100%;height:100%}</style></head>
<body><iframe id="site" title="Moon’s Game Corner" src="home.html" allow="autoplay; fullscreen"></iframe></body></html>
'''

# confirm() always answers "no" in an artifact, and alert() shows nothing.
ASK = '''(() => {
  let asked = '', until = 0, timer;
  const show = text => {
    let box = document.getElementById('artifactAsk');
    if (!box) {
      box = document.createElement('div'); box.id = 'artifactAsk'; box.setAttribute('role', 'alert');
      box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;margin:auto;max-width:560px;padding:14px 18px;border-radius:14px;background:#1b2340;color:#fff;font:600 16px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px #0006;z-index:2147483647';
    }
    // An open dialog covers the rest of the page, so the message goes inside it.
    ([...document.querySelectorAll('dialog[open]')].pop() || document.body).append(box);
    box.textContent = text; box.hidden = false;
    clearTimeout(timer); timer = setTimeout(() => { box.hidden = true; asked = ''; }, 12000);
  };
  window.alert = text => show(String(text));
  window.confirm = text => {
    if (asked === text && Date.now() < until) { asked = ''; document.getElementById('artifactAsk').hidden = true; return true; }
    asked = text; until = Date.now() + 12000;
    show(text + (document.documentElement.lang === 'ko' ? ' 계속하려면 같은 버튼을 한 번 더 누르세요.' : ' To go ahead, press the same button again.'));
    return false;
  };
})();
'''


def main(out):
    if out.exists() and any(out.iterdir()):
        sys.exit(f'{out} is not empty')
    out.mkdir(parents=True, exist_ok=True)
    for p in sorted(DIST.rglob('*')):
        rel = p.relative_to(DIST)
        name = rel.as_posix()
        if not p.is_file() or (len(rel.parts) > 1 and rel.parts[0] not in GAMES) or any(name == x or name.startswith(x + '/') for x in LEAVE_OUT):
            continue
        if name.startswith(WORD_ART):
            continue
        target = out / ('home.html' if name == 'index.html' else rel)
        target.parent.mkdir(parents=True, exist_ok=True)
        if p.suffix not in ('.html', '.js', '.mjs', '.css'):
            shutil.copyfile(p, target)
            continue
        text = p.read_text(encoding='utf-8')
        up = '../' * (len(rel.parts) - 1)
        text = re.sub(r'(href=")/(")', lambda m: m[1] + up + 'home.html' + m[2], text)
        for g in GAMES:
            text = text.replace(f'"/{g}/"', f'"{up}{g}/index.html"')
            # Script and page addresses are read from the page, which sits one folder down in every game.
            text = re.sub(rf'''(["'(`])/{g}/''', lambda m: f'{m[1]}{up}{g}/', text)
        if name == 'mystery-rescue/app.js':
            old = f'`{WORD_LINE}`'
            if text.count(old) != 1:
                sys.exit('the word picture line in mystery-rescue/app.js has changed')
            text = text.replace(old, 'window.WORD_ART[`${item.sheet??0}-${item.cell??0}`]')
        if p.suffix == '.html':
            text, n = re.subn(r'(<meta charset="?utf-8"?\s*/?>)', lambda m: f'{m[1]}<script src="{up}artifact-ask.js"></script>', text, count=1, flags=re.I)
            if n != 1:
                sys.exit(f'no charset line in {name}')
        if name == 'mystery-rescue/index.html':
            text = text.replace('artifact-ask.js"></script>', 'artifact-ask.js"></script>' + ''.join(f'<script src="word-art-{i}.js"></script>' for i in range(4)), 1)
        target.write_text(text, encoding='utf-8')
    art = sorted((DIST / WORD_ART).glob('*.webp'))
    for i in range(4):
        part = {p.stem: 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode() for p in art[i::4]}
        (out / f'mystery-rescue/word-art-{i}.js').write_text(f'window.WORD_ART=Object.assign(window.WORD_ART||{{}},{json.dumps(part, indent=0)});\n')
    (out / 'index.html').write_text(SHELL, encoding='utf-8')
    (out / 'artifact-ask.js').write_text(ASK, encoding='utf-8')
    files = [p for p in out.rglob('*') if p.is_file()]
    print(len(files), 'files', sum(p.stat().st_size for p in files) // 1024, 'KB')


if __name__ == '__main__':
    main(pathlib.Path(sys.argv[1]).resolve())
