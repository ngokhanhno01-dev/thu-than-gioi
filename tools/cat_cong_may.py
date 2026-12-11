from PIL import Image
import numpy as np
from scipy import ndimage as ndi
names=['rung-ram','dam-lay','sa-mac','nui-tuyet','nui-lua','void']
# ---- MÂY
im=np.array(Image.open('assets/map/goc-cong-may/may-goc.png').convert('RGB')).astype(float)
xs=[(5,507),(517,1019),(1029,1531)]; ys=[(5,507),(517,1019)]
N=502
def ramp(n,b):
    m=np.ones(n); t=np.linspace(0,1,b)
    s=t*t*(3-2*t); m[:b]=s; m[-b:]=s[::-1]; return m
b=int(N*0.28); m1=ramp(N,b); M=(m1[:,None]*m1[None,:])[...,None]
k=0
for r in range(2):
    for c in range(3):
        t=im[ys[r][0]:ys[r][0]+N, xs[c][0]:xs[c][0]+N]
        mx=m1[None,:,None]; my=m1[:,None,None]
        t=t*mx+np.roll(t,N//2,1)*(1-mx)
        o=t*my+np.roll(t,N//2,0)*(1-my)
        Image.fromarray(o.round().astype(np.uint8)).save(f'assets/map/may/may-{names[k]}.png'); k+=1
# ---- CỔNG
g=np.array(Image.open('assets/map/goc-cong-may/cong-goc.png').convert('RGB')).astype(float)
H,W,_=g.shape
bg=np.array([2,252,254.])
d=np.sqrt(((g-bg)**2).sum(2))
cand=d<70
lab,n=ndi.label(cand)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bgm=np.isin(lab,list(border))
fg=~bgm
# bỏ chấm nhỏ
fl,fn=ndi.label(fg)
sz=ndi.sum(fg,fl,range(1,fn+1))
big=[i+1 for i,s in enumerate(sz) if s>3000]
print('thành phần',len(big),[int(sz[i-1]) for i in big])
fg=np.isin(fl,big)
fg=ndi.binary_fill_holes(fg)
# alpha mềm ở mép: pixel sát nền, pha cyan -> khử màu cyan
alpha=fg.astype(float)
edge=fg & ~ndi.binary_erosion(fg,iterations=2)
a=np.clip((d-20)/60,0,1)
alpha[edge]=np.maximum(a[edge],0.0)
# khử viền cyan ở mép: trừ phần bg đã pha
rgb=g.copy()
ea=np.clip(alpha[edge],0.05,1)[:,None]
rgb[edge]=np.clip((g[edge]-(1-ea)*bg)/ea,0,255)
out=np.dstack([rgb,alpha*255]).round().astype(np.uint8)
rows=ndi.find_objects(fl)
boxes=[]
for i in big:
    sl=rows[i-1]; boxes.append((sl[0].start,sl[0].stop,sl[1].start,sl[1].stop))
# sắp thứ tự: hàng trên (y<470) trái->phải, hàng dưới
boxes.sort(key=lambda b:(0 if (b[0]+b[1])/2<H/2 else 1,(b[2]+b[3])/2))
print(boxes)
for nm,(y0,y1,x0,x1) in zip(names,boxes):
    Image.fromarray(out[y0:y1,x0:x1]).save(f'assets/map/cong/cong-{nm}.png')
