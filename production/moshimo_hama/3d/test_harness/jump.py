import glob,json,numpy as np
from PIL import Image
f=sorted(glob.glob('pv/*.jpg'));tl=json.load(open('tl.json'))['rows'];st=sorted(v['n0'] for v in tl.values())
p=None;d=[]
for x in f:
    a=np.asarray(Image.open(x).convert('L').resize((160,90)),float);d.append(0 if p is None else abs(a-p).mean());p=a
d=np.array(d);out=[]
for i in range(2,len(d)-2):
    t=int(f[i][-9:-4])/6
    if min(abs(t-s) for s in st)<0.34:continue
    m=np.median(d[max(0,i-6):i+7])
    if d[i]>3.0 and d[i]>3*m+1:out.append((round(t,1),round(d[i],1),[k for k,v in tl.items() if v['n0']<=t][-1]))
print(out);print('still',[k for k,v in tl.items() if np.mean(d[int(v['n0']*6)+2:int(v['n1']*6)-1])<0.12])
