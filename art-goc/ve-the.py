# Vẽ khung thẻ pixel: python3 art-goc/ve-the.py
from PIL import Image,ImageDraw
C={'phuoc':('#f2c14e','#9a6a1f','#3a2c12'),'cuu':('#63d68a','#24794a','#12331f'),'phat':('#f0605a','#8e2327','#3a1215'),
   'banve':('#62b4f0','#245f96','#10283f'),'quang':('#c17cf2','#63309a','#261339'),'vien':('#ff9d45','#a84f14','#3a1e0a')}
for name,(hi,mid,bg) in C.items():
    im=Image.new('RGBA',(60,90));d=ImageDraw.Draw(im)
    def box(x0,y0,x1,y1,c): d.polygon([(x0+2,y0),(x1-2,y0),(x1,y0+2),(x1,y1-2),(x1-2,y1),(x0+2,y1),(x0,y1-2),(x0,y0+2)],fill=c)
    box(0,3,59,89,'#140e18');box(1,4,58,88,mid);box(2,5,57,87,hi);box(3,6,56,86,mid);box(5,8,54,84,bg)
    box(9,12,50,41,'#140e18');box(10,13,49,40,hi);box(11,14,48,39,'#1b1420')   # ô hình
    box(6,44,53,55,mid);d.line([(8,45),(51,45)],fill=hi)                        # dải tên
    for x in (6,53):
        for y in (9,83): d.rectangle([x-1,y-1,x+1,y+1],fill=hi);d.point((x,y),fill='#fff')
    d.polygon([(30,0),(36,6),(30,12),(24,6)],fill='#140e18');d.polygon([(30,2),(34,6),(30,10),(26,6)],fill=hi);d.point((29,5),fill='#fff')
    im.resize((240,360),Image.NEAREST).save(f'app/art/the-{name}.png')
m=Image.new('RGBA',(1560,380),(60,100,60,255))
for k,n in enumerate(C): m.alpha_composite(Image.open(f'app/art/the-{n}.png'),(10+k*260,10))
m.save('/tmp/the.png')
