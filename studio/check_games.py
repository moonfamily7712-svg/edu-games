"""Run the shared local regression checks; never commits, pushes or publishes."""
from pathlib import Path
import argparse,hashlib,json,subprocess,time
root=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',default='implementation/latest-checks.json',help='JSON result path inside this project')
args=parser.parse_args();output=(root/args.output).resolve()
if not output.is_relative_to(root):parser.error('Output must stay inside the project')
rows=[]
def run(command,cwd,group):
 start=time.monotonic()
 try:
  r=subprocess.run(command,cwd=cwd,text=True,capture_output=True,timeout=90)
  row={'group':group,'cwd':str(cwd.relative_to(root)),'command':command,'exit_code':r.returncode,'stdout':r.stdout,'stderr':r.stderr}
 except subprocess.TimeoutExpired:row={'group':group,'cwd':str(cwd.relative_to(root)),'command':command,'exit_code':'TIMEOUT'}
 row['seconds']=round(time.monotonic()-start,2);rows.append(row)
 print(('PASS' if row['exit_code']==0 else 'FAIL'),group,' '.join(command),flush=True)
for repo in sorted((root/'games').glob('*/.sites-checkout')):
 scripts=sorted(repo.glob('check-*.cjs'))+sorted(repo.glob('check-*.mjs'))+sorted((repo/'tests').glob('*.test.cjs'))
 for script in scripts:run(['node',str(script.relative_to(repo))],repo,'regression')
 for script in sorted((repo/'dist').rglob('*')):
  if script.is_file() and script.suffix in {'.js','.mjs'}:run(['node','--check',str(script.relative_to(repo))],repo,'syntax')
for name in ['implementation/2026-12-21/check-speech-safety.cjs','implementation/2026-12-21/qa/check-rendered-assets.cjs','studio/shared/tests/teacher-auth.test.cjs','studio/shared/tests/sync.test.cjs']:
 if (root/name).is_file():run(['node',name],root,'integration')
fingerprints={}
for repo in sorted((root/'games').glob('*/.sites-checkout')):
 hashes={str(p.relative_to(repo)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted((repo/'dist').rglob('*')) if p.is_file()}
 fingerprints[repo.parent.name]={'files':hashes,'aggregate_sha256':hashlib.sha256(json.dumps(hashes,sort_keys=True).encode()).hexdigest()}
output.parent.mkdir(parents=True,exist_ok=True)
output.write_text(json.dumps({'purpose':'Local checks only; not device/accessibility/learning certification','results':rows,'fingerprints':fingerprints},indent=2)+'\n')
fail=[r for r in rows if r['exit_code']!=0]
print(f'TOTAL {len(rows)} PASS {len(rows)-len(fail)} FAIL {len(fail)}; results: {output.relative_to(root)}')
raise SystemExit(bool(fail))
