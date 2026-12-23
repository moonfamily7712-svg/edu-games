"""Build a one-file preview of the band piano game. Usage: python3 build-preview.py output.html
The home link and teacher tools are left out: they need the full site."""
from pathlib import Path
import base64,json,re,sys
src=Path(__file__).resolve().parents[2]/'moons-game-corner/.sites-checkout/dist/piano-band'
html=(src/'index.html').read_text()
def swap(pattern,text,s):
    out,n=re.subn(pattern,lambda m:text,s,count=1,flags=re.S)
    assert n==1,pattern
    return out
html=swap(r'<link rel="stylesheet" href="style.css">','<style>'+(src/'style.css').read_text()+'</style>',html)
html=swap(r'<a href="/" class="home">.*?</a>','<span></span>',html)
html=swap(r'<section class="teacher-box".*?</section>','',html)
credits=re.search(r'<h1>Sound credits</h1>(.*?)<p><a href="index.html">',(src/'credits.html').read_text(),re.S)[1]
html=swap(r'<p><a href="credits.html">Sound credits</a></p>','<details class="credits"><summary>Sound credits</summary>'+credits+'</details>',html)
html=html.replace(',viewport-fit=cover','').replace('</title>','</title><meta name="claude:search" content="A piano game where notes fall toward an on-screen keyboard while a recorded-instrument band plays along. Pick one of 61 traditional and classical songs, a level and a speed, then listen, learn at your own pace or play with the band by touch or computer keyboard.">',1)
samples={p.stem:base64.b64encode(p.read_bytes()).decode() for p in sorted((src/'samples').glob('*.mp3'))}
scripts='<script>window.BAND_SAMPLES='+json.dumps(samples)+'</script>'
for name in ['tunes','songs','engine','keys','audio','app']:
    code=(src/f'{name}.js').read_text();assert '</script' not in code
    scripts+='<script>\n'+code+'\n</script>'
html=swap(r'<script src="teacher-auth.js">.*</script>(?=</body>)',scripts,html)
Path(sys.argv[1]).write_text(html);print(len(html)//1024,'KB')
