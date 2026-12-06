import numpy as np, json
from PIL import Image
from nv_key import key, comps
def trim(rgba,box):
    x0,y0,x1,y1=box[:4]
    c=rgba[y0:y1,x0:x1].copy()
    a=c[...,3]>0
    ys,xs=np.where(a); 
    return c[ys.min():ys.max()+1, xs.min():xs.max()+1]
def srt(c,rows=1):
    return sorted(c,key=lambda t:(round(t[1]/ (200 if rows>1 else 1e9)),t[0]))
parts={}
def add(n,arr): parts[n]=arr
# bodies
for g,f in [('nam','than-nam.png'),('nu','than-nu.jpg')]:
    rg=key('/mnt/user-data/uploads/'+f); c=sorted(comps(rg),key=lambda t:t[0])
    for n,b in zip(['truoc','ngang','sau'],c): add(f'than_{g}_{n}',trim(rg,b))
# heads
rg=key('/mnt/user-data/uploads/dau.jpg'); c=comps(rg)
top=sorted([b for b in c if b[1]<300],key=lambda t:t[0]); bot=sorted([b for b in c if b[1]>=300],key=lambda t:t[0])
for g,row in [('nam',top),('nu',bot)]:
    for n,b in zip(['truoc','sau','ngang'],row): add(f'dau_{g}_{n}',trim(rg,b))   # dau: truoc, sau, nghieng 3/4
# arms (row 1 only) 
rg=key('/mnt/user-data/uploads/tay.png'); c=comps(rg); r1=sorted([b for b in c if b[1]<400],key=lambda t:t[0])
names=['truoc','ngang','sau','b34']
for i,n in enumerate(names):
    add(f'tay_{n}_a',trim(rg,r1[2*i])); add(f'tay_{n}_b',trim(rg,r1[2*i+1]))
# feet row 1
rg=key('/mnt/user-data/uploads/chan.png'); c=comps(rg); r1=sorted([b for b in c if b[1]<400],key=lambda t:t[0])
# columns: front pair, side single, back pair, 3/4 pair
add('chan_truoc_a',trim(rg,r1[0])); add('chan_truoc_b',trim(rg,r1[1]))
add('chan_ngang',trim(rg,r1[2]))
add('chan_sau_a',trim(rg,r1[3])); add('chan_sau_b',trim(rg,r1[4]))
add('chan_b34_a',trim(rg,r1[5])); add('chan_b34_b',trim(rg,r1[6]))
import os; os.makedirs('parts',exist_ok=True)
for k,v in parts.items():
    Image.fromarray(v).save(f'parts/{k}.png'); print(k,v.shape[1],v.shape[0])
