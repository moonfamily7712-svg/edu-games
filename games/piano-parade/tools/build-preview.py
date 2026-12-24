"""Build a one-file preview of the band piano game. Usage: python3 build-preview.py output.html
The home link and teacher tools are left out because they need the full site. The language switch is shown without the login."""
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
NOTE='On the website, this switch needs the teacher login.'
html=swap(r'<section class="teacher-box".*?</section>','<section class="teacher-box" aria-labelledby="teacherTitle"><h3 id="teacherTitle">For teachers</h3><label>Language of the game<select id="lang"><option value="en">English</option><option value="ko">Korean</option></select></label><p>'+NOTE+'</p></section>',html)
page=(src/'credits.html').read_text()
credits=''.join(f'<div lang="{lang}" data-both>'+re.search(rf'<div lang="{lang}"[^>]*><h1>.*?</h1>(.*?)<p><a href="index.html">',page,re.S)[1]+'</div>' for lang in ('en','ko'))
html=swap(r'<p><a href="credits.html">Sound credits</a></p>','<style>:root:lang(en) [data-both]:lang(ko),:root:lang(ko) [data-both]:lang(en){display:none}</style><details class="credits"><summary>Sound credits</summary>'+credits+'</details>',html)
html=html.replace(',viewport-fit=cover','').replace('</title>','</title><meta name="claude:search" content="A piano game where notes fall toward an on-screen keyboard while a recorded-instrument band plays along. Pick one of 90 classical, folk, jazz and tango songs, a level and a speed, then listen, learn at your own pace or play with the band by touch or computer keyboard.">',1)
samples={p.stem:base64.b64encode(p.read_bytes()).decode() for p in sorted((src/'samples').glob('*.mp3'))}
scripts='<script>window.BAND_SAMPLES='+json.dumps(samples)+'</script>'
for name in ['text','tunes','songs','engine','keys','audio','app']:
    code=(src/f'{name}.js').read_text();assert '</script' not in code
    scripts+='<script>\n'+code+'\n</script>'
    if name=='text': scripts+='<script>BandText.KO['+json.dumps(NOTE)+']='+json.dumps('웹사이트에서는 교사 로그인을 해야 언어를 바꿀 수 있습니다.',ensure_ascii=False)+'</script>'
scripts+='<script>$("lang").value=set.lang;$("lang").onchange=()=>setLanguage($("lang").value)</script>'
html=swap(r'<script src="teacher-auth.js">.*</script>(?=</body>)',scripts,html)
Path(sys.argv[1]).write_text(html);print(len(html)//1024,'KB')
