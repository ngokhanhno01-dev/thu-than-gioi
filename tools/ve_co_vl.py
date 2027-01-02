"""Cờ tộc Vong linh: hình quan tài tím, hai đầu lâu nhỏ ở góc. 25x29. python3 tools/ve_co_vl.py"""
from PIL import Image,ImageDraw
K,XUONG=(22,14,32),(236,226,200)
MAU=dict(xam=((140,140,165),(90,92,116),(44,48,70),(52,56,82)),dong=((232,162,104),(166,98,58),(104,48,160),(132,72,192)),
    bac=((240,246,255),(150,165,190),(104,48,160),(132,72,192)),vang=((255,232,130),(222,156,30),(104,48,160),(132,72,192)))
for k,(sang,toi,nen,tren) in MAU.items():
    o=Image.new('RGBA',(25,29));d=ImageDraw.Draw(o)
    ngoai=[(6,2),(18,2),(23,10),(17,27),(7,27),(1,10)]
    d.polygon(ngoai,toi,K);d.line([(7,27),(1,10),(6,2),(18,2)],sang,1)
    d.polygon([(7,4),(17,4),(21,10),(16,25),(8,25),(3,10)],nen,K)
    d.polygon([(8,5),(16,5),(19,9),(5,9)],tren)
    for x0 in(0,18):  # đầu lâu vẽ từng điểm: X xương, # viền/mắt
        for y,h in enumerate((".#####.","#XXXXX#","#X#X#X#","#XXXXX#",".#XXX#.",".#X#X#.","..###..")):
            for x,c in enumerate(h):
                if c!='.':o.putpixel((x0+x,y),(XUONG if c=='X' else K)+(255,))
    o.save(f'assets/ui/toc/huy_vl_{k}.png')
