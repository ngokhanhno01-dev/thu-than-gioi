"""Vẽ icon tộc nhỏ kiểu pixel art: ký hiệu 17x17 + huy hiệu 25x29 (Nhân: cờ đuôi nheo, Thú: cờ da thú). Chạy từ gốc repo."""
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
'danhthue':"""
.....##.##.....
.....#####.....
......###......
.....ooooo.....
......###......
....#######....
...#########...
..###########..
.####.....####.
.####.########.
.####.....####.
.#########.###.
.####.....####.
..###########..
...#########...""",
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
'anthit':"""
........###....
......#######..
.....#########.
.....#########.
.....#########.
.....#########.
......#######..
.....#######...
....##.###.....
...##..........
.###...........
#####..........
.####..........
..##...........
...............""",
'giamdap':"""
....#####......
....#####......
....#####......
....#####......
....######.....
....#########..
...###########.
...###########.
...###########.
...............
.......#.......
#.....#.#.....#
.#...#...#...#.
..#.#.....#.#..
...#.......#...""",
'cong':"""
......###......
.....#####.....
......###......
....#######....
....#.###.#....
......#.#......
...............
.....#####.....
....#######....
.....#####.....
.#############.
###.#######.###
##..#######..##
....###.###....
...###...###...""",
'batchuoc':"""
.#########.....
.#########.....
.##..#..##.....
.##..#..##.....
.#########.....
.###...#######.
.####..#######.
..###..##..#..#
...##..##..#..#
.......########
.......###...##
.......####.###
........#######
.........#####.
...............""",
'kysinh':"""
......###......
....##...##....
...#.......#...
..#.........#..
..#..####...#..
.#..#....#...#.
.#...#.......#.
.#....###....#.
.#.......#...#.
.#...#....#..#.
..#...####..#..
..#.........#..
...#.......#...
....##...##....
......###......""",
'quap':"""
.....#####.....
.....#####.....
....#######....
...#########...
..###########..
.###..###..###.
.##...###...##.
##....###....##
##....###....##
##....###....##
.##...###...##.
..#...###...#..
.......#.......
...............
...............""",
'chuadan':"""
..#....#....#..
..##..###..##..
..###.###.###..
..###########..
..###########..
...............
....##...##....
..##.##.##.##..
..##.##.##.##..
..##.......##..
.....#####.....
....#######....
...#########...
...###...###...
...............""",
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
# cờ Thú nhân: tấm da cam, mép dưới 3 răng nanh, hai góc trên có sừng (khác cờ đuôi nheo xanh của Nhân tộc)
KHUNG_THU={k:v[:3]+(('34384f','2b2f45','22263a') if k=='xam' else ('ff9a2e','e8670f','7c2c06')) for k,v in KHUNG.items()}
def huythu(k):
    W,H=25,29; s,g,t,rs,r,rt=map(rgb,KHUNG_THU[k]); im=Image.new('RGBA',(W,H))
    day=[22,23,25,27,28,26,24,22,21,23,25,27,28,27,25,23,21,22,24,26,28,27,25,23,22] # đáy mỗi cột
    khuyet={(0,13),(0,14),(1,14),(24,16),(24,17),(23,17)} # vết rách hai bên tấm da
    inside=lambda x,y: 0<=x<W and 3<=y<=day[x] and (x,y) not in khuyet
    near=lambda x,y,d: all(inside(x+a,y+b) for a in range(-d,d+1) for b in range(-d,d+1) if abs(a)+abs(b)<=d)
    for y in range(H):
        for x in range(W):
            if not inside(x,y): continue
            d=0
            while d<4 and near(x,y,d+1): d+=1
            if d==0: c=TOI
            elif d<=2: c=s if (y==4 or x==1) else t if (x==W-2 or (d==1 and y>H//2)) else g
            elif d==3: c=rt
            else: c=rs if y<10 else r
            im.putpixel((x,y),c)
    # (CSS hạ biểu tượng 2px cho cờ Thú để lộ mép trên)
    # sừng trái (sừng phải lật gương): o viền, a sáng, b tối
    sung=['.o.....','oao....','oao....','oaao...','oaaaoo.','.obaaao','..obbbo','...ooo.']
    mau={'o':TOI,'a':rgb('9a9cae' if k=='xam' else 'fff6dc'),'b':rgb('6a6c80' if k=='xam' else 'c9a56a')}
    for y,row in enumerate(sung):
        for x,c in enumerate(row):
            if c!='.': im.putpixel((x,y),mau[c]); im.putpixel((W-1-x,y),mau[c])
    return im
# khung tròn ảnh đại diện (chưa có ảnh: hình bóng người)
def avatar():
    im=Image.new('RGBA',(32,32))
    for y in range(32):
        for x in range(32):
            r=((x-15.5)**2+(y-15.5)**2)**.5
            if r>16: continue
            if r>15 or 11.8<r<=12.8: c=TOI
            elif r>12.8: c=rgb('fff2a0' if x+y<22 else 'b57418' if x+y>40 else 'ffc53a')
            else:
                nguoi=(x-15.5)**2+(y-12.5)**2<=20 or (y>=19 and ((x-15.5)/8.5)**2+((y-26)/7.5)**2<=1)
                c=rgb('6a6c80' if nguoi else '2b2f45')
            im.putpixel((x,y),c)
    return im
def main():
    avatar().save('assets/ui/px/avatar.png')
    for n,a in G.items():
        kyhieu(a).save(f'assets/ui/toc/{n}.png'); kyhieu(a,True).save(f'assets/ui/toc/{n}_mo.png')
    for k in KHUNG: huyhieu(k).save(f'assets/ui/toc/huy_{k}.png')
    for k in KHUNG_THU: huythu(k).save(f'assets/ui/toc/huy_thu_{k}.png')
    ve_ung_no()

def ve_ung_no(): # ụ nỏ của Công binh: dải 8 khung 224x176, chân ở (112,168); 0-3 đứng, 4-7 bắn
    P={'w':'8a5a32','W':'b9804a','m':'8b93a8','M':'dfe4f0','b':'2463c4','s':'f4e3b0'}
    out=Image.new('RGBA',(224*8,176))
    for f in range(8):
        a=Image.new('RGBA',(30,24)); r=[0,0,0,0,0,-1,-2,-1][f]
        def box(x,y,w,h,c):
            for i in range(x,x+w):
                for j in range(y,y+h): a.putpixel((i,j),rgb(P[c]))
        box(12,13,5,8,'w');box(12,13,2,8,'W')                      # trụ
        box(6,21,17,2,'w');box(8,19,3,2,'w');box(18,19,3,2,'w')    # chân đế
        box(9,15,11,3,'b')                                          # khăn xanh Nhân tộc
        box(5+r,9,20,4,'W');box(5+r,12,20,1,'w')                    # thân nỏ
        for i,(x,y) in enumerate([(19,3),(21,4),(22,5),(23,7),(23,13),(22,15),(21,17),(19,18)]): box(x+r,y,2,2,'m')
        for y in range(5,18):
            if y<9 or y>12: a.putpixel(((19 if f in(6,7) else 13)+r,y),rgb(P['s']))
        if f!=6: box(9+r,8,17,1,'s');box(25+r,7,2,3,'M')            # mũi tên
        o=a.copy()
        for x in range(30):
            for y in range(24):
                if not a.getpixel((x,y))[3] and any(0<=x+i<30 and 0<=y+j<24 and a.getpixel((x+i,y+j))[3] for i,j in((1,0),(-1,0),(0,1),(0,-1))): o.putpixel((x,y),TOI)
        big=o.resize((90,72),Image.NEAREST); out.alpha_composite(big,(224*f+112-45,168-69))
    out.save('assets/units/quai/unno.png')
if __name__=='__main__': main()
