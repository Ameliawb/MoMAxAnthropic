import subprocess, numpy as np, glob, re, os, json
sr=44100
SRC=sorted(glob.glob('/tmp/snd_in1/Sounds/*.wav'),key=str.lower)+sorted(glob.glob('/tmp/snd_in2/Sounds/bead*.wav'))
TONAL={'ping','glass','brass','bead','spring','button'}
# D major pentatonic across a few octaves
notes=[n for o in range(2,7) for n in [62,64,66,69,71]]
notes=[n+12*(o-4) for o in range(2,7) for n in [62,64,66,69,71]]
freqs=np.array(sorted(set(440*2**((n-69)/12) for n in notes)))
def load(f):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,dtype=np.float32).copy(); x/=np.abs(x).max()+1e-9
    idx=np.where(np.abs(x)>10**(-45/20))[0]; return x[idx[0]:idx[-1]+1]
def f0(x):
    seg=x[:int(0.4*sr)]*np.hanning(min(len(x),int(0.4*sr)))
    sp=np.abs(np.fft.rfft(seg,1<<16)); fr=np.fft.rfftfreq(1<<16,1/sr)
    m=(fr>80)&(fr<4000); return fr[m][np.argmax(sp[m])]
def resample(x,ratio):  # ratio>1 = higher pitch, shorter
    n=int(len(x)/ratio); return np.interp(np.arange(n)*ratio,np.arange(len(x)),x).astype(np.float32)
def lowpass(x,fc):
    X=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/sr); X*=1/np.sqrt(1+(fr/fc)**4); return np.fft.irfft(X,len(x)).astype(np.float32)
rng=np.random.default_rng(7)
def ir(t60,bright):
    n=int(t60*sr); t=np.arange(n)/sr; h=rng.standard_normal(n)*np.exp(-6.9*t/t60); h=lowpass(h,bright); h[:int(0.012*sr)]=0; return h/np.abs(h).sum()*40
def verb(x,t60,wet,bright):
    h=ir(t60,bright); y=np.convolve(np.concatenate([x,np.zeros(len(h))]),h)[:len(x)+len(h)]
    d=np.concatenate([x,np.zeros(len(y)-len(x))]); return (1-wet)*d+wet*y/np.abs(y).max()*np.abs(x).max()
def echo(x,dt,fb,n,lp):
    d=int(dt*sr); y=np.zeros(len(x)+d*n,np.float32); y[:len(x)]+=x; tap=x.copy(); g=1.0
    for i in range(1,n+1):
        g*=fb; tap=lowpass(tap,lp*0.55**i); y[i*d:i*d+len(tap)]+=g*tap
    return y
DRY={'ping':0.5,'glass':0.45,'brass':0.6,'bead':0.22,'spring':0.35,'button':0.2,'hair':0.5,'raffia':0.35,'screw':0.25,'washer':0.3}
ECHO={'ping':0.32,'glass':0.28,'brass':0.36,'bead':0.18,'spring':0.22,'button':0.16,'hair':0.3,'raffia':0.24,'screw':0.2,'washer':0.22}
def finish(x,maxlen):
    x=x[:int(maxlen*sr)]; fi=int(0.004*sr); x[:fi]*=np.linspace(0,1,fi)
    fo=min(len(x)//3,int(0.25*sr)); x[-fo:]*=np.linspace(1,0,fo)**2
    x*=10**(-20/20)/np.sqrt(np.mean(x**2)+1e-12); pk=np.abs(x).max()
    if pk>10**(-1.5/20): x*=10**(-1.5/20)/pk
    return x.astype(np.float32)
CFG={ # lowpass Hz, reverb t60, wet, max length (dry hit + echoes)
 'ping':(6000,2.2,0.45,2.2),'glass':(7000,1.8,0.4,1.9),'brass':(3500,2.6,0.4,2.4),'bead':(6500,1.0,0.3,1.0),'spring':(4500,1.4,0.35,1.3),'button':(5000,0.9,0.3,0.9),
 'hair':(2500,1.6,0.45,1.8),'raffia':(3500,1.2,0.35,1.3),'screw':(3500,1.0,0.3,1.0),'washer':(4000,1.2,0.3,1.2)}
out={}; man={}; report=[]
for f in SRC:
    m=re.match(r'([a-z]+)(\d+)\.wav',os.path.basename(f).lower()); mat=m.group(1)
    x=load(f); lp,t60,wet,ml=CFG[mat]
    if mat in TONAL:
        p=f0(x); target=freqs[np.argmin(np.abs(np.log(freqs/p)))]; ratio=target/p
        ratio=float(np.clip(ratio,0.7,1.42)); y=resample(x,ratio); note=f"{p:.0f}Hz->{target:.0f}Hz"
    else:
        y=resample(x,0.92); note="warmed (-1.4 st)"
    y=lowpass(y,lp)
    dry=int(DRY.get(mat,0.45)*sr); y=y[:dry].copy(); fo=int(0.08*sr); y[-fo:]*=np.linspace(1,0,fo)**2
    y=echo(y,ECHO.get(mat,0.24),0.5,4,lp)
    y=verb(y,t60*0.8,wet*0.7,lp*0.6); y=finish(y,ml)
    k=man.get(mat,0)+1; man[mat]=k; out[f'{mat}_{k}']=(x,y); report.append(f"{mat}_{k}: {note}")
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k',f'{mat}_{k}.mp3'],input=y.tobytes(),check=True)
json.dump(man,open('manifest.json','w'))
# audition: per material, all originals then all remixes, with a gap
gap=np.zeros(int(0.5*sr),np.float32); seq=[]; t=0; cues=[]
for mat in ['ping','glass','brass','bead','spring','button','hair','raffia','screw','washer']:
    keys=[k for k in out if k.startswith(mat+'_')]
    cues.append(f"{int(t//60)}:{t%60:04.1f}  {mat}: original"); 
    for k in keys:
        o=out[k][0][:int(1.5*sr)]; o=o*10**(-20/20)/np.sqrt(np.mean(o**2)+1e-12); o=np.clip(o,-0.9,0.9); seq+= [o,gap]; t+=(len(o)+len(gap))/sr
    cues.append(f"{int(t//60)}:{t%60:04.1f}  {mat}: remix")
    for k in keys: seq+=[out[k][1],gap]; t+=(len(out[k][1])+len(gap))/sr
    seq.append(gap); t+=len(gap)/sr
a=np.concatenate(seq).astype(np.float32)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','160k','/home/claude/sound-remix-audition.mp3'],input=a.tobytes(),check=True)
# a short "garden" demo: random overlapping plays like the site, remixes only
dem=np.zeros(int(20*sr),np.float32); r=np.random.default_rng(3); pool=[k for k in out]
for i in range(60):
    k=pool[r.integers(len(pool))]; y=out[k][1]*(0.5 if k.split('_')[0] in ('ping','glass','brass') else 0.3); s=int(r.uniform(0,19)*sr); e=min(len(dem),s+len(y)); dem[s:e]+=y[:e-s]
dem/=np.abs(dem).max()/0.8
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','160k','/home/claude/sound-remix-garden.mp3'],input=dem.tobytes(),check=True)
print("\n".join(report)); print("\n".join(cues)); print(f"total {t:.1f}s")
