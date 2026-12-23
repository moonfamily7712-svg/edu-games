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

P=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def num(x): return (int(x[-1])+1)*12+P[x[0]]+x.count('#')-x.count('b')
def seq(txt,u):
    o=[]
    for tok in txt.split():
        n,_,d=tok.partition(':'); o.append((None if n=='-' else num(n),float(d or 1)*u))
    return o
def finish(name,mel,back,M,t0,g):
    x=mel+g*back
    ir=rng.normal(size=int(1.2*SR))*np.exp(-np.arange(int(1.2*SR))/SR/.25); n=len(x)+len(ir)
    wet=np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n)[:len(x)]; x=x+.12*wet/np.abs(wet).max()*np.abs(x).max()
    bad=0;t=t0
    for m,d in M:
        if m and d>.2:
            q=mel[int((t+.03)*SR):int((t+d)*SR)]; F=np.abs(np.fft.rfft(q*np.hanning(len(q)),8*len(q))); f=np.fft.rfftfreq(8*len(q),1/SR)
            bad+=round(69+12*np.log2(f[F.argmax()]/440))!=m
        t+=d
    print(name,'checked-note mismatches',bad,'rms',(mel**2).mean()**.5,g*(back**2).mean()**.5)
    write('/mnt/project-files/piano-redesign/'+name,x)
def drum(kind):
    k=np.arange(int(.18*SR))/SR
    if kind=='k': return .55*np.sin(2*np.pi*(50*k+4*(1-np.exp(-k*30))))*np.exp(-k*22)
    return brush(.09,.05)
# FUR ELISE: 3/8, unit = sixteenth
u=60/70/2/1.0*.5*1.0*1.15
A="E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 G#4 B4 C5:2 - E4 "
A2="E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 C5 B4 A4:2 "
B="- B4 C5 D5 E5:3 G4 F5 E5 D5:3 F4 E5 D5 C5:3 E4 D5 C5 B4:2 - E4 E5 - - E5 E6 - - D#5 E5 - - D#5 "
first="E5 D#5 "
M=seq(first+A.replace("E5 D#5 ","",1)+A2+"- E4 "+A+A2+B+A+A2.rstrip()[:-2]+":6",u)
tot=sum(d for _,d in M); L=int(SR*(tot+3)); mel=np.zeros(L); back=np.zeros(L); t0=.2; t=t0
for m,d in M:
    if m: add(mel,t,piano(m,d),1)
    t+=d
half=['','Am','E','Am','','Am','E','Am']; bseq=['C','G','Am','E','E*','E*']
bars=half+half+bseq+half
R={'Am':(33,(57,60,64)),'E':(40,(56,59,64)),'C':(36,(55,60,64)),'G':(43,(55,59,62))}
beatT=t0+2*u
print('bars from melody',(tot/u-2)/6,'planned',len(bars))
for i,c in enumerate(bars):
    T=beatT+i*6*u
    if c in R:
        r,tr=R[c]; add(back,T,bass(r+12 if r<36 else r,6*u),.5)
        for m in tr: add(back,T,pad(m,6*u+.2),.05)
        for j,m in enumerate((r+12,tr[1],tr[2])): add(back,T+j*u,pluck(m,1.3),.42)
        if i>=8 and i<len(bars)-1:
            add(back,T,drum('k'),.7)
            for j in(2,4): add(back,T+j*u,drum('b'))
finish('3-fur-elise-with-band.mp3',mel,back,M,t0,1.2)
# BUMBLEBEE: 2/4 sixteenths; band enters after the falling run
u=60/138/4
intro="E6 D#6 D6 C#6 D6 C#6 C6 B5 C6 B5 A#5 A5 G#5 G5 F#5 F5 E5 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 A#4 A4 G#4 G4 F#4 F4 "
a="E4 D#4 D4 C#4 D4 C#4 C4 B3 "; b_="E4 D#4 D4 C#4 C4 F4 E4 D#4 "; c_="E4 D#4 D4 C#4 C4 C#4 D4 D#4 "
osc="E4 F4 E4 D#4 E4 F4 E4 D#4 "
th=a+a+b_+c_+a+b_+c_+osc
def up(txt,k): return [(m+k,d) for m,d in seq(txt,u)]
one=up(a+b_+c_+b_+c_+a+b_+c_,12)
M=seq(intro,u)+one+up(a+b_+c_+b_+c_+a+b_+c_,17)+one+[(81,4*u),(69,4*u),(57,8*u)]
tot=sum(d for _,d in M); L=int(SR*(tot+2.5)); mel=np.zeros(L); back=np.zeros(L); t=t0
for m,d in M: add(mel,t,piano(m,d),1); t+=d
T0=t0+32*u
R={'Am':(45,(57,60,64)),'Dm':(38,(57,62,65)),'E':(40,(56,59,64))}
pr=['Am']*5+['E','Am','E']; pr=pr+['Dm']*8+pr
for i in range(4): add(back,t0+i*8*u,bass(40,2*u),.4)
for i,c in enumerate(pr):
    r,tr=R[c]; T=T0+i*8*u
    for q in range(2):
        add(back,T+q*4*u,bass(r if q==0 else r+7 if r<43 else r-5,2.5*u),.55); add(back,T+q*4*u,drum('k'),.8)
        for m in tr: add(back,T+(q*4+2)*u,pluck(m,.35),.3)
        add(back,T+(q*4+2)*u,drum('b'),1.2)
    for m in tr: add(back,T,pad(m,8*u+.1),.03)
Te=T0+len(pr)*8*u
for k,c in ((0,'Am'),(4,'Am'),(8,'Am')):
    r,tr=R[c]; add(back,Te+k*u,bass(r,3*u),.7); add(back,Te+k*u,drum('k'))
    for m in tr: add(back,Te+k*u,pluck(m,.8),.5)
finish('4-bumblebee-with-band.mp3',mel,back,M,t0,1.3)
