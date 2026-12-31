"""Vẽ khung, thanh, icon pixel cho giao diện HTML (hiển thị phóng 2 lần). Chạy từ gốc repo."""
from PIL import Image
import os
OUT='assets/ui/px/'
def rgb(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
def khung(ten,vien,sang,toi,ruot,N=12):
    im=Image.new('RGBA',(N,N))
    for y in range(N):
        for x in range(N):
            dx,dy=min(x,N-1-x),min(y,N-1-y)
            if dx+dy<2: continue                      # góc bậc thang
            d=min(dx,dy,dx+dy-2)
            if d==0: c=vien
            elif d==1: c=sang if (x==dx or y==dy) and (x<N/2 and dx==d or y<N/2 and dy==d) else toi
            else: c=ruot
            im.putpixel((x,y),rgb(c))
    im.save(OUT+ten+'.png')
def art(ten,rows,pal):
    im=Image.new('RGBA',(len(rows[0]),len(rows)))
    for y,r in enumerate(rows):
        assert len(r)==len(rows[0]),r
        for x,c in enumerate(r):
            if c!='.': im.putpixel((x,y),rgb(pal[c]))
    im.save(OUT+ten+'.png')
def main():
    os.makedirs(OUT,exist_ok=True)
    khung('the','140b1c','f0c374','a8743a','1b1226')     # thẻ thông tin, tổng kết
    khung('nut','140b1c','f0c374','a8743a','8c2528')     # nút nâng máy
    khung('o','0c0712','8a6440','4f3422','1c1228')       # bảng sát thương
    art('kiem_gap',['kk.......kk','kwk.....kwk','kswk...kwsk','.kswk.kwsk.','..kswkwsk..','...kswsk...',
                    '.kk.kwk.kk.','.kokwskwok.','..koskoook.','.kbokkkobk.','kbk.....kbk'],
        {'k':'140b1c','w':'ffffff','s':'aab0c4','o':'ffb83a','b':'8a5a32'})
    # thanh thời gian: ô lửa lặp ngang, cao 6 điểm ảnh
    hang=['fff6a8','ffe23c','ffc21e','ffc21e','f08a14','b8480e']
    im=Image.new('RGBA',(8,6))
    for y,c in enumerate(hang):
        for x in range(8):
            v=c
            if y==1 and x in(1,2): v='fff6a8'
            if y==3 and x in(5,6): v='f08a14'
            if x==7: v='f08a14' if y<4 else 'b8480e'
            im.putpixel((x,y),rgb(v))
    im.save(OUT+'thanh_gio.png')
if __name__=='__main__': main()
