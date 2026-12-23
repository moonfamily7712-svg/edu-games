import numpy as np, subprocess, glob, os, re, functools
SR=44100; rng=np.random.default_rng(1); R0='/tmp/npm/'
S=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def load(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,'f4').astype(float)
    i=np.argmax(np.abs(x)>np.abs(x).max()*.03); return x[max(0,i-60):]
def bank(d,pat):
    o={}
    for p in glob.glob(R0+d+'/package/**/*',recursive=True):
        m=re.fullmatch(pat,os.path.basename(p))
        if m: o[(int(m[3])+1)*12+S[m[1]]+bool(m[2])]=p
    return o
BK={'p10':bank('piano-velocity10',r'([A-G])(#?)(\d)v10.ogg'),'p6':bank('piano-velocity6',r'([A-G])(#?)(\d)v6.ogg')}
for i in('cello','violin','harp'): BK[i]=bank('tonejs-instrument-'+i+'-mp3',r'([A-G])(s?)(\d).mp3')
@functools.lru_cache(None)
def raw(i,k): 
    x=load(BK[i][k])
    return x if i[0]=='p' else x/np.sqrt((x[:SR]**2).mean())*.1
@functools.lru_cache(None)
def shifted(i,m):
    k=min(BK[i],key=lambda q:abs(q-m)); x=raw(i,k); r=2**((m-k)/12)
    return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def note(i,m,d,rel,att=0):
    x=shifted(i,m)[:int((d+5*rel)*SR)].copy(); k=np.arange(len(x))/SR
    x*=np.where(k>d,np.exp(-(k-d)/rel),1)
    if att: x*=np.minimum(k/att,1)
    n=min(len(x),800); x[-n:]*=np.linspace(1,0,n); return x
def piano(m,d,rel=.12,v='p10'): return note(v,m,d,rel)
def add(buf,t,s,g=1):
    i=int(round(t*SR)); s=s[:max(0,len(buf)-i)]; buf[i:i+len(s)]+=g*s
def write(name,x):
    x=x/np.abs(x).max()*.89
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',name],input=x.astype('f4').tobytes(),check=True); print(name,round(len(x)/SR,1),'s')
def tune(x,want,lab):
    f=np.fft.rfftfreq(1<<18,1/SR); F=np.abs(np.fft.rfft(x[2000:2000+SR]*np.hanning(len(x[2000:2000+SR])),1<<18))
    sc=[sum(F[(np.abs(f-440*2**((m-69)/12)*h)<440*2**((m-69)/12)*.02)].max() for h in(1,2,3,4,5)) - .5*sum(F[(np.abs(f-440*2**((m-69)/12)*h)<440*2**((m-69)/12)*.02)].max() for h in(.5,1.5)) for m in range(want-13,want+14)]
    g=want-13+int(np.argmax(sc)); 
    if g!=want: print('check',lab,want,'got',g)
def finish(name,mel,back,M,t0,ratio):
    g=ratio*(mel**2).mean()**.5/(back**2).mean()**.5; x=mel+g*back
    n0=int(1.6*SR); ir=rng.normal(size=n0)*np.exp(-np.arange(n0)/SR/.35); ir=np.convolve(ir,np.ones(6)/6,'same'); n=len(x)+n0
    wet=np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n)[:len(x)]; x=x+.13*wet/np.abs(wet).max()*np.abs(x).max()
    write('/mnt/project-files/piano-redesign/'+name,x)

for i,ks in (('p10',range(57,90,3)),('p6',range(38,66,3)),('cello',(38,42,43,45,47,50)),('violin',(61,62,64,66,67,69,72,76)),('harp',(50,54,57,62,66,69))):
    for k in ks: tune(shifted(i,k),k,i)
for m in (45,57,60,76,81): print(m,'peak',np.abs(shifted('p10',m)).max().round(3),np.abs(shifted('p6',m)).max().round(3))

b=60/66; t0=.2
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

total=sum(d for _,d in M); L=int(SR*(total*b+4)); mel=np.zeros(L); back=np.zeros(L); t=t0
for m,d in M: add(mel,t,piano(m,d*b,.25)); t+=d*b
ch={'D':(50,(62,66,69)),'A':(45,(61,64,69)),'Bm':(47,(62,66,71)),'F#m':(42,(61,66,69)),'G':(43,(62,67,71)),'Dl':(38,(62,66,69)),'Gm':(43,(62,67,71)),'A2':(45,(61,64,69))}
prog="D A Bm F#m G Dl Gm A2".split(); bars=int((total-4)//2)
for i in range(bars+1):
    T=t0+i*2*b; last=i==bars; r,tr=ch['D' if last else prog[i%8]]; D=(4 if last else 2)*b
    add(back,T,note('cello',r,D,.12,.03),1.1)
    if i>=4:
        for m in tr[:2]: add(back,T,note('violin',m,D,.15,.12),.4)
    for j,m in enumerate([r+12,tr[0],tr[1],tr[2]]):
        if last and j: break
        add(back,T+j*b/2,note('harp',m,1.4,.2),.7)
finish('canon-real-piano.mp3',mel,back,M,t0,.5)
P=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def num(x): return (int(x[-1])+1)*12+P[x[0]]+x.count('#')-x.count('b')
def seq(txt,u):
    o=[]
    for tok in txt.split():
        n,_,d=tok.partition(':'); o.append((None if n=='-' else num(n),float(d or 1)*u))
    return o
# FUR ELISE: 3/8, unit = sixteenth
u=60/70/2/1.0*.5*1.0*1.15
A="E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 G#4 B4 C5:2 - E4 "
A2="E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 C5 B4 A4:2 "
B="- B4 C5 D5 E5:3 G4 F5 E5 D5:3 F4 E5 D5 C5:3 E4 D5 C5 B4:2 - E4 E5 - - E5 E6 - - D#5 E5 - - D#5 "
first="E5 D#5 "
M=seq(first+A.replace("E5 D#5 ","",1)+A2+"- E4 "+A+A2+B+A+A2.rstrip()[:-2]+":6",u)
tot=sum(d for _,d in M); L=int(SR*(tot+3)); mel=np.zeros(L); back=np.zeros(L); t0=.2; t=t0
for m,d in M:
    if m: add(mel,t,piano(m,max(d,2*u),.2),1)
    t+=d
half=['','Am','E','Am','','Am','E','Am']; bseq=['C','G','Am','E','E*','E*']
bars=half+half+bseq+half
R={'Am':(33,(57,60,64)),'E':(40,(56,59,64)),'C':(36,(55,60,64)),'G':(43,(55,59,62))}
beatT=t0+2*u
print('bars from melody',(tot/u-2)/6,'planned',len(bars))
for i,c in enumerate(bars):
    T=beatT+i*6*u
    if c in R:
        r,tr=R[c]; r+=12 if r<36 else 0
        for j,m in enumerate((r,r+7 if c!='E' else r+12,r+12 if c!='E' else 56)): add(back,T+j*u,piano(m,(6-j)*u,.2,'p6'),.9)
        if i>=8: add(back,T,note('cello',r,6*u,.15,.05),.35)
        if i>=16:
            for m in tr[1:]: add(back,T,note('violin',m,6*u,.2,.15),.2)
finish('fur-elise-real-piano.mp3',mel,back,M,t0,.5)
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
for m,d in M: add(mel,t,piano(m,d,.05),1); t+=d
T0=t0+32*u
R={'Am':(45,(57,60,64)),'Dm':(38,(57,62,65)),'E':(40,(56,59,64))}
pr=['Am']*5+['E','Am','E']; pr=pr+['Dm']*8+pr
for i in range(4): add(back,t0+i*8*u,piano(40,2*u,.1,'p6'),1)
for i,c in enumerate(pr):
    r,tr=R[c]; T=T0+i*8*u
    for q in range(2):
        m0=r if q==0 else r+7 if r<43 else r-5
        add(back,T+q*4*u,piano(m0,1.5*u,.08,'p6'),1.1); add(back,T+q*4*u,note('cello',m0,1.6*u,.05,.01),.4)
        for m in tr: add(back,T+(q*4+2)*u,piano(m,1.2*u,.06,'p6'),.6)
    if i%8>=4:
        for m in tr[1:]: add(back,T,note('violin',m+12,8*u,.1,.1),.13)
Te=T0+len(pr)*8*u
for k in (0,4,8):
    for m in (45,)+R['Am'][1]: add(back,Te+k*u,piano(m,2*u if k<8 else 8*u,.1,'p10'),.7)
finish('bumblebee-real-piano.mp3',mel,back,M,t0,.55)
