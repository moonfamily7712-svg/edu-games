from pathlib import Path
import subprocess,json,time,hashlib
root=Path(__file__).resolve().parents[3]
rows=[]
for repo in sorted((root/'games').glob('*/.sites-checkout')):
 tests=sorted(repo.glob('check-*.cjs'))+sorted(repo.glob('check-*.mjs'))+sorted((repo/'tests').glob('*.test.cjs'))
 for test in tests:
  start=time.time()
  try:
   r=subprocess.run(['node',str(test.relative_to(repo))],cwd=repo,text=True,capture_output=True,timeout=90)
   row={'repo':str(repo.relative_to(root)),'command':'node '+str(test.relative_to(repo)),'exit_code':r.returncode,'seconds':round(time.time()-start,2),'stdout':r.stdout,'stderr':r.stderr,'test_sha256':hashlib.sha256(test.read_bytes()).hexdigest()}
  except subprocess.TimeoutExpired:row={'repo':str(repo.relative_to(root)),'command':'node '+str(test.relative_to(repo)),'exit_code':'TIMEOUT','seconds':90}
  rows.append(row);print(row['repo'],row['command'],row['exit_code'],flush=True)
(root/'implementation/2026-12-21/qa/results.json').write_text(json.dumps(rows,indent=2))
print('TOTAL',len(rows),'PASS',sum(r['exit_code']==0 for r in rows))
