from pathlib import Path
from html.parser import HTMLParser
import hashlib,json,re,urllib.parse,subprocess
root=Path(__file__).resolve().parents[3]
missing=[];distribution={}
class Refs(HTMLParser):
 def __init__(self):super().__init__();self.refs=[]
 def handle_starttag(self,tag,attrs):
  for k,v in attrs:
   if k in ['src','href'] and v:self.refs.append(v)
for repo in sorted((root/'games').glob('*/.sites-checkout')):
 dist=repo/'dist';files={}
 for p in sorted(dist.rglob('*')):
  if not p.is_file():continue
  files[str(p.relative_to(dist))]=hashlib.sha256(p.read_bytes()).hexdigest()
  refs=[]
  if p.suffix=='.html':
   parser=Refs();parser.feed(p.read_text());refs=parser.refs
  elif p.suffix=='.css':refs=re.findall(r'url\([\'\"]?([^\)\'\"]+)',p.read_text())
  for ref in refs:
   if any(x in ref for x in ['${','{{','data:','javascript:']):continue
   url=urllib.parse.urlsplit(ref)
   if url.scheme or url.netloc or not url.path:continue
   dest=dist/url.path.lstrip('/') if url.path.startswith('/') else p.parent/url.path
   if not dest.exists():missing.append({'file':str(p.relative_to(root)),'reference':ref})
 digest=hashlib.sha256(''.join(k+'\0'+v+'\n'for k,v in files.items()).encode()).hexdigest()
 distribution[repo.parent.name]={'baseline_commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=repo,text=True).strip(),'distribution_sha256':digest,'files':files}
pairs=[]
for standalone,bundle in [('little-letter-catcher','letter-catcher'),('sentence-bridge','sentence-bridge')]:
 a=root/'games'/standalone/'.sites-checkout/dist';b=root/'games/moons-game-corner/.sites-checkout/dist'/bundle
 aa={str(p.relative_to(a)):hashlib.sha256(p.read_bytes()).hexdigest()for p in a.rglob('*')if p.is_file()};bb={str(p.relative_to(b)):hashlib.sha256(p.read_bytes()).hexdigest()for p in b.rglob('*')if p.is_file()}
 pairs.append({'game':standalone,'file_count':len(aa),'identical':aa==bb});assert aa==bb,(standalone,'bundle drift')
(root/'implementation/2026-12-21/qa/second-pass-fingerprints.json').write_text(json.dumps(distribution,indent=2))
(root/'implementation/2026-12-21/qa/second-pass-static-assets.json').write_text(json.dumps({'missing':missing,'bundle_parity':pairs},indent=2))
print('Missing static references:',missing);print('Bundle parity:',pairs)
assert not missing
