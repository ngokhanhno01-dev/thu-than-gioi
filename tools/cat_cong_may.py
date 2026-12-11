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
# (phần cắt cổng vòm đã BỎ 11/12/2026: dùng tools/cat_be_dich_chuyen.py cho bệ dịch chuyển + tia sáng)
