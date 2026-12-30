# Cắt sheet 3x3 biểu tượng máy quay (nền #FF00FF). Dùng: python3 tools/cat_icon.py sheet.png
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA');W,H=im.size
im.putdata([(0,0,0,0) if r>150 and b>150 and g<110 and r-g>90 and b-g>90 else (r,g,b,a) for r,g,b,a in im.getdata()])
names=['can','xa','sat','do','ho','vukhi','trangbi','mayman','the']
for i,n in enumerate(names):
    c=im.crop((i%3*W//3,i//3*H//3,(i%3+1)*W//3,(i//3+1)*H//3));c=c.crop(c.getbbox())
    s=max(c.size);q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2))
    q.resize((128,128),Image.LANCZOS).save(f'assets/ui/icon_{n}.png')
