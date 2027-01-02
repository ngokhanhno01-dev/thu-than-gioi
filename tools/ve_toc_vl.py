"""Vẽ 9 biểu tượng tộc nhỏ Vong linh (17x17 + bản mờ). python3 tools/ve_toc_vl.py"""
from PIL import Image,ImageDraw
W,K,G,R,O,Y,T,D=(236,226,200),(20,14,28),(150,140,130),(222,50,66),(255,140,40),(255,208,60),(80,230,220),(70,60,80)
def bone(d):
    d.line((4,11,11,4),W,3)
    for x,y in((1,10),(3,12),(10,1),(12,3)):d.ellipse((x,y,x+2,y+2),W)
def khien(d):d.polygon([(2,2),(12,2),(12,8),(7,13),(2,8)],(70,140,220));d.line((7,4,7,10),T,2);d.line((4,6,10,6),T,2)
def oan(d):
    d.ellipse((3,1,11,10),T);d.polygon([(3,6),(11,6),(12,14),(9,11),(7,14),(5,11),(2,14)],T)
    for a,b in((4,4),(9,4)):d.line((a,b,a+2 if a<7 else a-2,b+2),K,2)
    d.rectangle((6,8,8,9),K)
def no(d):
    d.polygon([(7,0),(9,4),(13,2),(11,6),(14,8),(10,9),(12,13),(8,11),(6,14),(5,10),(1,12),(3,8),(0,5),(5,5),(3,1),(6,4)],O);d.ellipse((5,5,9,9),Y)
def so(d):
    d.ellipse((2,1,12,10),W);d.rectangle((4,9,10,13),W)
    for x in(4,8):d.rectangle((x,5,x+2,7),K)
    d.point((7,8),K);d.point((6,12),K);d.point((8,12),K)
def chu(d):
    d.ellipse((4,0,10,5),(120,160,100));d.polygon([(2,6),(12,6),(11,14),(3,14)],(120,160,100));d.ellipse((5,7,9,11),T);d.point((6,8),W)
def chien(d):
    d.line((3,11,12,2),W,3);d.line((2,8,6,12),Y,2);d.line((1,13,3,11),O,2);d.ellipse((9,8,13,12),T);d.line((11,12,13,14),T,2)
def vuong(d):
    d.polygon([(1,3),(4,7),(7,1),(10,7),(13,3),(12,12),(2,12)],Y);d.rectangle((2,10,12,12),O);d.ellipse((6,7,8,9),T)
def dau(d):
    d.ellipse((3,3,11,12),D);d.rectangle((3,8,11,12),D);d.line((7,3,7,12),Y);d.line((4,7,10,7),Y);d.point((5,9),T);d.point((9,9),T)
    d.polygon([(9,3),(11,0),(12,2),(14,1),(12,6)],T)
def am(d):
    d.arc((0,4,14,12),0,360,Y)
    d.ellipse((4,1,10,8),T);d.polygon([(4,5),(10,5),(9,11),(12,14),(7,12),(5,10)],T)
    for x in(5,8):d.rectangle((x,4,x+1,5),K)
    d.arc((0,4,14,12),20,160,Y)
for k,f in dict(amhon=am,rapxuong=bone,vldi=khien,oanlinh=oan,xacno=no,nhatxuong=so,vatchu=chu,honchien=chien,tuvuong=vuong,dauliaxac=dau).items():
    a=Image.new('RGBA',(15,15));d=ImageDraw.Draw(a);d.fontmode='1';f(d)
    o=Image.new('RGBA',(17,17));o.paste(a,(1,1));p=o.copy()
    for x in range(17):
        for y in range(17):
            if not o.getpixel((x,y))[3] and any(0<=x+i<17 and 0<=y+j<17 and o.getpixel((x+i,y+j))[3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):p.putpixel((x,y),K+(255,))
    p.save(f'assets/ui/toc/{k}.png')
    m=p.convert('LA').convert('RGBA');m.save(f'assets/ui/toc/{k}_mo.png')
