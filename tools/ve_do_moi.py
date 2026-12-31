# Vẽ 6 icon đồ mới từ icon cũ (đổi màu + viền sáng). Chạy từ gốc repo.
from PIL import Image,ImageFilter,ImageDraw
def mo(f): return Image.open('assets/items/'+f+'.png').convert('RGBA')
def mau(im,h,s=1.0):
    a=im.getchannel('A');H,S,V=im.convert('RGB').convert('HSV').split()
    H=H.point(lambda v:(v+h)%256);S=S.point(lambda v:min(255,int(v*s)))
    o=Image.merge('HSV',(H,S,V)).convert('RGBA');o.putalpha(a);return o
def vien(im,c):
    m=im.getchannel('A').point(lambda v:255 if v>90 else 0).filter(ImageFilter.MaxFilter(5))
    o=Image.new('RGBA',im.size,c);o.putalpha(m);o.alpha_composite(im);return o
def sao(im,x,y,c=(255,245,180,255)):
    d=ImageDraw.Draw(im);d.rectangle((x-1,y-5,x,y+4),fill=c);d.rectangle((x-5,y-1,x+4,y),fill=c)
for ten,goc,h,s,c in [('dolong','kiemlon',215,1.5,(255,190,40,255)),('thanphong','cunggio',60,1.3,(120,240,255,255)),
                      ('thanhgiap','giapsat',25,3.0,(255,210,70,255)),('timcothu','phale',80,1.3,(150,255,110,255))]:
    im=vien(mau(mo(goc),h,s),c);sao(im,54,10);sao(im,9,52);im.save(f'assets/items/{ten}.png')
def chep(h,c,n):
    g=mau(mo('ngoc'),h,1.2);o=Image.new('RGBA',(64,64))
    nho=g.resize((44,44),Image.NEAREST)
    bong=nho.copy();bong.putalpha(nho.getchannel('A').point(lambda v:v*6//10))
    o.alpha_composite(bong,(2,2));o.alpha_composite(vien(nho,c),(18,18))
    for x,y in [(54,10),(10,54)][:n]: sao(o,x,y)
    return o
chep(120,(210,240,255,255),1).save('assets/items/chepnho.png')
chep(190,(255,205,60,255),2).save('assets/items/cheplon.png')
