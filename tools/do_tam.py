"""Ảnh TẠM cho 10 món ghép (ghép từ ảnh 4 món gốc), để chơi thử trong lúc chờ ảnh vẽ thật. Đừng chạy lại sau khi đã có ảnh thật."""
from PIL import Image,ImageDraw
D='assets/items/'
B=['kiem','cung','giap','ngoc']
goc=lambda i:Image.open(D+B[i]+'.png').convert('RGBA')
def vien(c,mau):
    d=ImageDraw.Draw(c)
    for x,y in((2,2),(54,2),(2,54),(54,54)): d.rectangle((x,y,x+7,y+7),fill=mau,outline=(23,16,32,255),width=2)
    return c
for i,n in enumerate(['kiemlon','cunggio','giapsat','phale']):
    vien(goc(i).copy(),(223,230,240,255)).save(D+n+'.png')
for n,a,b in [('huyetkiem',0,3),('giaphoisinh',2,3),('songkiem',0,1),('kiemhove',0,2),('cungsinhmenh',1,3),('giapgai',1,2)]:
    c=Image.new('RGBA',(64,64))
    for k,pos in((a,(0,0)),(b,(20,20))): c.alpha_composite(goc(k).resize((44,44),Image.NEAREST),pos)
    vien(c,(255,197,58,255)).save(D+n+'.png')
