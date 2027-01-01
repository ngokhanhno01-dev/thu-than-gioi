"""Cắt đầu kỵ sĩ (4x2) và hồn ma (4x5) nền #FF00FF. Chạy: python3 tools/cat_vonglinh_phu.py
Ra: assets/units/sheet4/dau.png (hàng lăn, hàng nằm; ô 96x96), hon.png (cam, vàng, đỏ, xanh thép, xanh ngọc; ô 48x48)."""
import numpy as np
from PIL import Image
for ten,hang,o in (('dau',2,96),('hon',5,48)):
    a=np.array(Image.open(f'assets/units/goc4/vonglinh/phu/{ten}.png').convert('RGB')).astype(int)
    m=np.minimum(a[...,0],a[...,2])-a[...,1]
    al=np.where(m>90,0,255)
    im=Image.fromarray(np.dstack([a,al]).astype(np.uint8),'RGBA')
    w,h=im.size
    cells=[im.crop((c*w//4,r*h//hang,(c+1)*w//4,(r+1)*h//hang)) for r in range(hang) for c in range(4)]
    box=[x.getbbox() for x in cells]
    k=(o-4)/max(max(b[2]-b[0],b[3]-b[1]) for b in box)
    out=Image.new('RGBA',(o*4,o*hang))
    for i,(x,b) in enumerate(zip(cells,box)):
        r=i//4
        # neo ngang giữa hình, neo dọc chung theo hàng để giữ nhịp nhấp nhô
        day=max(box[r*4+c][3] for c in range(4))
        cx=(b[0]+b[2])/2
        s=x.crop(b).convert('RGBa').resize((round((b[2]-b[0])*k),round((b[3]-b[1])*k)),Image.BOX).convert('RGBA')
        out.paste(s,(i%4*o+(o-s.width)//2,r*o+o-2-round((day-b[3])*k)-s.height))
    out.save(f'assets/units/sheet4/{ten}.png',optimize=True)
