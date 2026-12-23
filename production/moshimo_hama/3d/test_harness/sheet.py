import sys,glob
from PIL import Image,ImageDraw
f=sorted(glob.glob(f'out/{sys.argv[1]}_*.jpg'));n=int(sys.argv[2]);c=int(sys.argv[3])
for k in range(0,len(f),n):
    I=[Image.open(x) for x in f[k:k+n]];w,h=I[0].size;s=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
    for i,m in enumerate(I):
        s.paste(m,((i%c)*w,i//c*h));ImageDraw.Draw(s).text(((i%c)*w+6,i//c*h+4),str(k+i),fill='red')
    s.save(f'out/S{k//n}.jpg',quality=82)
print(len(f))
