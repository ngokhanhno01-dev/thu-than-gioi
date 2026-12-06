import glob, json, os
from PIL import Image
fs=sorted(glob.glob('parts/*.png'))
ims=[(os.path.basename(f)[:-4],Image.open(f)) for f in fs]
ims.sort(key=lambda t:-t[1].height)
W=1400; x=y=rh=0; pos={}
for n,im in ims:
    if x+im.width+2>W: x=0; y+=rh+2; rh=0
    pos[n]=[x,y,im.width,im.height]; x+=im.width+2; rh=max(rh,im.height)
H=y+rh
at=Image.new('RGBA',(W,H),(0,0,0,0))
for n,im in ims: at.alpha_composite(im,tuple(pos[n][:2]))
os.makedirs('out',exist_ok=True)
at.save('out/nhan-vat.png',optimize=True)
json.dump(pos,open('out/nhan-vat-cat.json','w'),separators=(',',':'))
print(at.size, os.path.getsize('out/nhan-vat.png')//1024,'KB')
