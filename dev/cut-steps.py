# cuts short, punchy single crunches out of the full recordings: python3 -I cut.py <folder with .flac> <out.wav>
import glob,subprocess,array,wave,sys
SR=22050;SLOT=int(.2*SR);LEN=int(.15*SR)
def load(f):
    raw=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-af','highpass=f=110,lowpass=f=6000','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    a=array.array('h');a.frombytes(raw);return [v/32768 for v in a]
def best(a):
    n=110;e=[(sum(v*v for v in a[i:i+n])/n)**.5 for i in range(0,len(a)-n,n)];m=max(e);c=[]
    for i in range(3,len(e)-10):
        rise=e[i]/(sum(e[i-3:i])/3+m*.05)
        if e[i]>m*.45:c.append((rise*e[i]/m,i))
    if not c:return None
    s,i=max(c);st=max(0,i*n-90);b=a[st:st+LEN];return s,b
out=[]
for pat,k in (('*gravel_[0-9]*',12),('*and_ice_*',6)):
    c=[(q[0],f,q[1]) for f in sorted(glob.glob(sys.argv[1]+'/'+pat+'.flac')) for q in [best(load(f))] if q and len(q[1])==LEN]
    c.sort(key=lambda q:-q[0]);out+=[q[2] for q in c[:k]];print(pat,[round(q[0],1) for q in c[:k]])
d=array.array('h')
for b in out:
    b=[v*min(1,i/40)*max(0,1-i/LEN)**1.6 for i,v in enumerate(b)];pk=max(map(abs,b));rms=(sum(v*v for v in b)/LEN)**.5;g=min(.09/rms,.9/pk);b=[v*g for v in b]
    e=[sum(abs(v) for v in b[i:i+110]) for i in range(0,LEN,110)];d.extend(int(v*32767) for v in b+[0]*(SLOT-LEN));print('peak at',round(e.index(max(e))*110/SR*1000),'ms',end='; ')
w=wave.open(sys.argv[2],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(d.tobytes());w.close();print('\n',len(out),'steps')
