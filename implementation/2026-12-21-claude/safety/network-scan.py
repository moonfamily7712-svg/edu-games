#!/usr/bin/env python3
"""Safety reviewer static scan: network APIs, external URLs, script order, bundle parity. Read-only."""
import hashlib, os, re, sys, glob, json
ROOT='/home/user/edu-games/games'
APIS=r'\b(fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|navigator\.serviceWorker|importScripts|new\s+Worker|getUserMedia|mediaDevices|geolocation|document\.cookie|indexedDB|caches\.|postMessage|window\.open\s*\(|capture=)'
URL=r'(?:https?:)?//[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^\s"\'<>)`]*'
out={'api_hits':[], 'urls':{}, 'script_srcs':{}, 'link_hrefs':{}, 'first_script':{}}
for dist in sorted(glob.glob(ROOT+'/*/.sites-checkout/dist')):
    for dp,dn,fn in os.walk(dist):
        for f in fn:
            p=os.path.join(dp,f)
            if not re.search(r'\.(html?|js|cjs|mjs|css|json|svg|webmanifest)$',f): continue
            s=open(p,encoding='utf-8',errors='replace').read()
            rel=os.path.relpath(p,ROOT)
            for i,line in enumerate(s.split('\n'),1):
                for m in re.finditer(APIS,line):
                    out['api_hits'].append(f'{rel}:{i}: {m.group(0)} :: {line[max(0,m.start()-60):m.end()+60]}')
            urls=sorted(set(u for u in re.findall(URL,s) if not u.startswith('//www.w3.org') and 'w3.org/2000/svg' not in u and 'w3.org/1999/xlink' not in u))
            if urls: out['urls'][rel]=urls
            if f.endswith('.html'):
                out['script_srcs'][rel]=re.findall(r'<script\b[^>]*>',s)
                out['link_hrefs'][rel]=re.findall(r'<link\b[^>]*>',s)+re.findall(r'@import[^;]*;',s)
                first=re.search(r'<script\b[^>]*>',s)
                out['first_script'][rel]=first.group(0) if first else None
def tree(d):
    r={}
    for dp,dn,fn in os.walk(d):
        for f in fn:
            p=os.path.join(dp,f); r[os.path.relpath(p,d)]=hashlib.sha256(open(p,'rb').read()).hexdigest()
    return r
par={}
for name,std in [('letter-catcher','little-letter-catcher'),('sentence-bridge','sentence-bridge')]:
    a=tree(f'{ROOT}/moons-game-corner/.sites-checkout/dist/{name}'); b=tree(f'{ROOT}/{std}/.sites-checkout/dist')
    par[name]={'bundled_files':len(a),'standalone_files':len(b),'identical':a==b,
      'only_bundled':sorted(set(a)-set(b)),'only_standalone':sorted(set(b)-set(a)),'differ':sorted(k for k in a if k in b and a[k]!=b[k])}
out['bundle_parity']=par
guards=glob.glob(ROOT+'/**/speech-safety.js',recursive=True)
out['speech_safety_hashes']={os.path.relpath(g,ROOT):hashlib.sha256(open(g,'rb').read()).hexdigest() for g in guards}
json.dump(out,sys.stdout,indent=1)
