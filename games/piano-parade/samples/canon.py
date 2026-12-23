import numpy as np, subprocess
SR=44100; rng=np.random.default_rng(1)
N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def hz(m): return 440*2**((m-69)/12)
def add(buf,t,s,g=1):
    i=int(t*SR); s=s[:max(0,len(buf)-i)]; buf[i:i+len(s)]+=g*s
def write(name,x):
    x=x/np.abs(x).max()*.85
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',name],input=x.astype('f4').tobytes(),check=True)
    print(name,len(x)/SR)
# TODAY: the game's own Canon data, tone envelope and default 75% speed, no hesitation
txt="E:2 D:2 C:2 B:2 A:2 G:2 A:2 B:2 C5 G A B C5 G A B C5 C B A G A F G A A G F E F D E F F E D C D B C D D E F G A B C5:4"
sec=60/80/.75; out=np.zeros(int(SR*60)); t=.3
for tok in txt.split():
    n,d=(tok.split(':')+['1'])[:2]; d=float(d)*sec
    m=72 if n=='C5' else 60+N[n]; k=np.arange(int((d+.18)*SR))/SR
    env=np.interp(k,[0,.009],[0,.7])*np.where(k<.6,(.15/.7)**(np.clip(k-.009,0,None)/.591),(.15/.7)*(.4)**((k-.6)/2.4))
    env*=np.where(k>d,np.exp(-(k-d)/.035),1); ph=2*np.pi*hz(m)*k
    add(out,t,env*(2/np.pi*np.arcsin(np.sin(ph))+np.sin(2*ph))); t+=d
write('/mnt/project-files/piano-redesign/1-canon-today.mp3',out[:int((t+.4)*SR)])
# SAMPLE: true melody plus backing
b=60/66; L=int(SR*(44*b+5)); mel=np.zeros(L); back=np.zeros(L); t0=.2
def piano(m,d):
    f=hz(m); k=np.arange(int((d+.5)*SR))/SR; s=0
    for h in range(1,11):
        fh=f*h*np.sqrt(1+.0004*h*h)
        if fh<16000: s=s+np.sin(2*np.pi*fh*k)*h**-1.25*np.exp(-k*(.9+.45*h))
    return s*np.minimum(k/.004,1)*np.where(k>d,np.exp(-(k-d)/.12),1)
def pluck(m,d):
    p=int(SR/hz(m)); n=int(d*SR); x=np.convolve(rng.uniform(-1,1,p),np.ones(5)/5,'same'); o=np.empty(n+p); o[:p]=x
    for i in range(p,n+p,p):
        prev=o[i-p:i]; q=.497*(prev+np.roll(prev,1)); e=min(p,n+p-i); o[i:i+e]=q[:e]
    return o[:n]*np.minimum(np.arange(n)[::-1]/2000,1)
def pad(m,d):
    k=np.arange(int(d*SR))/SR; e=np.minimum(k/.35,1)*np.minimum((d-k)/.35,1)
    return e*sum(np.sin(2*np.pi*hz(m)*c*h*k)/h**2 for h in(1,2,3,4) for c in(.997,1.003))
def bass(m,d):
    k=np.arange(int(d*SR))/SR; f=hz(m); return (np.sin(2*np.pi*f*k)+.45*np.sin(4*np.pi*f*k)+.2*np.sin(6*np.pi*f*k))*np.exp(-k*1.1)*np.minimum(k/.008,1)*np.minimum((d-k)/.05,1)
def brush(d,a): 
    x=np.diff(rng.normal(size=int(d*SR)+1)); return a*x*np.exp(-np.arange(len(x))/SR/(d/4))
P={'C#':1,'D':2,'E':4,'F#':6,'G':7,'A':9,'B':11}
def seq(txt,d): return [((int(x[-1])+1)*12+P[x[:-1]],d) for x in txt.split()]
# four times round the 8-beat ground: long notes, quarters... then the well-known running tune
M=seq("F#5 E5 D5 C#5 B4 A4 B4 C#5",1)
M+=seq("D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5",.5)
S,Q=.25,.125
def run(t):
    o=[]
    for x in t.split():
        o+=seq(x.rstrip("'"),S if x.endswith("'") else Q)
    return o
M+=run("A5' F#5 G5 A5' F#5 G5 A5 A4 B4 C#5 D5 E5 F#5 G5 F#5' D5 E5 F#5' F#4 G4 A4 B4 A4 G4 A4 F#4 G4 A4 G4' B4 A4 G4' F#4 E4 F#4 E4 D4 E4 F#4 G4 A4 B4 G4' B4 A4 B4' C#5 D5 A4 B4 C#5 D5 E5 F#5 G5 A5")
M+=[(78,2)]
M=[(m,d*2) for m,d in M]
ch={'D':(38,(57,62,66)),'A':(45,(57,61,64)),'Bm':(47,(59,62,66)),'F#m':(42,(57,61,66)),'G':(43,(59,62,67)),'Dl':(38,(57,62,66)),'Gm':(43,(59,62,67)),'A2':(45,(57,61,64))}
prog="D A Bm F#m G Dl Gm A2".split()
total=sum(d for _,d in M); print('beats',total)
t=t0
for m,d in M: add(mel,t,piano(m,d*b),1); t+=d*b
start=t0; bars=int((total-4)//2)
for i in range(bars+1):
    T=start+i*2*b; last=i==bars
    r,tr=ch['D' if last else prog[i%8]]; D=(4 if last else 2)*b
    add(back,T,bass(r,D),.5)
    for m in tr: add(back,T,pad(m,D+.3),.05)
    for j,m in enumerate([r+12,tr[0],tr[1],tr[2]]):
        if last and j: break
        add(back,T+j*b/2,pluck(m,1.6),.36)
    if i>=4 and not last: add(back,T+b,brush(.16,.035))
x=1.0*mel+1.25*back
ir=rng.normal(size=int(1.4*SR))*np.exp(-np.arange(int(1.4*SR))/SR/.3); n=len(x)+len(ir); 
wet=np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n)[:len(x)]; x=x+.16*wet/np.abs(wet).max()*np.abs(x).max()
print('mel/back rms',np.sqrt((mel**2).mean()),np.sqrt((back**2).mean())*.8)
# check that the loudest melody pitch in each note matches the intended one
t=start;bad=0
for m,d in M:
    d=d*b; s=mel[int((t+.03)*SR):int((t+d)*SR)]; f=np.fft.rfftfreq(8*len(s),1/SR)[np.abs(np.fft.rfft(s*np.hanning(len(s)),8*len(s))).argmax()]
    bad+=round(69+12*np.log2(f/440))!=int(m); t+=d
print('pitch mismatches',bad,'clip-free peak',np.abs(x).max())
write('/mnt/project-files/piano-redesign/2-canon-with-band.mp3',x)
