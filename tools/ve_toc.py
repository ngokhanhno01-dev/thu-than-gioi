"""Vẽ icon tộc nhỏ kiểu pixel art: ký hiệu 17x17 + huy hiệu cờ đuôi nheo 25x29. Chạy từ gốc repo."""
from PIL import Image
G={
'danlang':"""
.......#.......
......###......
......###......
..##...#...##..
..###..#..###..
...###.#.###...
....##.#.##....
..##...#...##..
..###..#..###..
...###.#.###...
....##.#.##....
.......#.......
.....#####.....
.......#.......
.......#.......""",
'trieudinh':"""
.......#.......
......###......
.....#####.....
.....#####.....
.##..#####..##.
####..###..####
##.##.###.##.##
##..#.###.#..##
.#...#####...#.
...#########...
...#########...
.....#.#.#.....
....##.#.##....
.......#.......
...............""",
'thanhdien':"""
.......#.......
....#..#..#....
.....#...#.....
...............
.#############.
.#############.
.##.#######.##.
..###########..
...#########...
.....#####.....
......###......
......###......
.....#####.....
...#########...
...#########...""",
'congbinh':"""
......###......
..##..###..##..
..###########..
...#########...
....##...##....
.####.....####.
####.......####
####.......####
####.......####
.####.....####.
....##...##....
...#########...
..###########..
..##..###..##..
......###......""",
'bongdem':"""
.......#.......
.....#####.....
....#######....
...#########...
..###.....###..
..##.......##..
.##.........##.
.##..o...o..##.
.##..oo.oo..##.
.##.........##.
.###.......###.
..####...####..
.######.######.
###############
###############""",
'thongsoai':"""
...............
..##.......##..
.##.........##.
.#...........#.
##.....#.....##
###...###...###
.##..#####..##.
###...###...###
.##....#....##.
###.........###
.###.......###.
..###.....###..
...####.####...
.....##.##.....
....##...##....""",
}
TOI=(23,16,32,255)
def rgb(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
def kyhieu(art,mo=False):
    rows=art.strip('\n').split('\n'); assert len(rows)==15 and all(len(r)==15 for r in rows),[len(r) for r in rows]
    im=Image.new('RGBA',(17,17)); on={(x+1,y+1):c for y,r in enumerate(rows) for x,c in enumerate(r) if c!='.'}
    for x,y in on:
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                if 0<=x+dx<17 and 0<=y+dy<17: im.putpixel((x+dx,y+dy),TOI)
    sang,bong=(rgb('8b8d9e'),rgb('6a6c80')) if mo else (rgb('fff6dc'),rgb('d9b978'))
    for (x,y),c in on.items():
        im.putpixel((x,y),rgb('ff5a4a') if c=='o' and not mo else bong if c=='o' or (x,y+1) not in on else sang)
    return im
# khung: (sáng, giữa, tối) và ruột
KHUNG={'xam':('7a7f96','5c617a','3f4358','34384f','2b2f45','22263a'),
 'dong':('f0a86a','c07a45','80482a','3f86e0','2463c4','1a4793'),
 'bac':('ffffff','c3ccda','7f8aa3','3f86e0','2463c4','1a4793'),
 'vang':('fff2a0','ffc53a','b57418','3f86e0','2463c4','1a4793')}
def huyhieu(k):
    W,H=25,29; s,g,t,rs,r,rt=map(rgb,KHUNG[k]); im=Image.new('RGBA',(W,H))
    inside=lambda x,y: 0<=x<W and 0<=y<H and y<H-max(0,8-abs(x-12))*.75 and not((x in(0,W-1)) and y in(0,H-1))
    def depth(x,y):
        d=0
        while d<4 and all(inside(x+a,y+b) for a in range(-d-1,d+2) for b in range(-d-1,d+2) if abs(a)+abs(b)<=d+1): d+=1
        return d
    for y in range(H):
        for x in range(W):
            if not inside(x,y): continue
            d=depth(x,y)
            if d==0: c=TOI
            elif d<=2: c=s if (y==1 or x==1) else t if (x==W-2 or (d==1 and y>H//2)) else g
            elif d==3: c=rt
            else: c=rs if y<8 else r
            im.putpixel((x,y),c)
    return im
if __name__=='__main__':
    for n,a in G.items():
        kyhieu(a).save(f'assets/ui/toc/{n}.png'); kyhieu(a,True).save(f'assets/ui/toc/{n}_mo.png')
    for k in KHUNG: huyhieu(k).save(f'assets/ui/toc/huy_{k}.png')
