from pathlib import Path
import subprocess,json,time
root=Path(__file__).resolve().parents[4]
rows=[]
for repo in sorted((root/'games').glob('*/.sites-checkout')):
 files=sorted(repo.glob('check-*.cjs'))+sorted(repo.glob('check-*.mjs'))+sorted((repo/'tests').glob('*.test.cjs'))
 for test in files:
  start=time.time()
  try:
   r=subprocess.run(['node',str(test.relative_to(repo))],cwd=repo,text=True,capture_output=True,timeout=90)
   row={'repo':str(repo.relative_to(root)),'command':'node '+str(test.relative_to(repo)),'exit_code':r.returncode,'seconds':round(time.time()-start,2),'stdout':r.stdout,'stderr':r.stderr}
  except subprocess.TimeoutExpired as e:row={'repo':str(repo.relative_to(root)),'command':'node '+str(test.relative_to(repo)),'exit_code':'TIMEOUT','seconds':90}
  rows.append(row)
  print(row['repo'],row['command'],row['exit_code'],flush=True)
(root/'audit/2026-12-21/tests/qa/existing-results.json').write_text(json.dumps(rows,indent=2))
print('TOTAL',len(rows),'PASS',sum(r['exit_code']==0 for r in rows))
