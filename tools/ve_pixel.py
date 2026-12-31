"""Vẽ khung, thanh, icon pixel cho giao diện HTML (hiển thị phóng 2 lần). Chạy từ gốc repo."""
from PIL import Image
import os
OUT='assets/ui/px/'
def rgb(h): return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
def khung16(ten,sang,vua,toi,ruot,bong,dinh=True):
    """Khung 16-bit 16x16, cắt 9 mảnh 5: viền tối, gờ 2 tông, rãnh, bóng trong, đinh tán 4 góc."""
    N=16;im=Image.new('RGBA',(N,N));K='140b1c'
    for y in range(N):
        for x in range(N):
            dx,dy=min(x,N-1-x),min(y,N-1-y)
            if dx+dy<2: continue
            d=min(dx,dy,dx+dy-2)
            tren=(y==dy and dy<=dx) or (x==dx and dx<=dy)   # cạnh trên / trái đón sáng
            if d==0 or d==3: c=K
            elif d==1: c=sang if tren else vua
            elif d==2: c=vua if tren else toi
            elif d==4 and y==4: c=bong
            else: c=ruot
            im.putpixel((x,y),rgb(c))
    if dinh:
        for gx in (1,N-5):
            for gy in (1,N-5):
                for j,r in enumerate(['.kk.','kwsk','ksdk','.kk.']):
                    for i,c in enumerate(r):
                        if c!='.': im.putpixel((gx+i,gy+j),rgb({'k':K,'w':'fff6d0','s':sang,'d':toi}[c]))
    im.save(OUT+ten+'.png')
def khung_nho(ten,sang,toi,ruot,bong,lom=False):
    """Khung nhỏ 12x12, cắt 9 mảnh 4. lom=True: ô lõm (cạnh trên tối, dưới sáng)."""
    N=12;im=Image.new('RGBA',(N,N))
    for y in range(N):
        for x in range(N):
            dx,dy=min(x,N-1-x),min(y,N-1-y)
            if dx+dy<1: continue
            d=min(dx,dy)
            tren=(y==dy and dy<=dx) or (x==dx and dx<=dy)
            if d==0 or dx+dy==1: c='0c0712'
            elif d==1: c=(toi if tren else sang) if lom else (sang if tren else toi)
            elif d==2 and y==2: c=bong
            else: c=ruot
            im.putpixel((x,y),rgb(c))
    im.save(OUT+ten+'.png')
def bo_khung():
    khung16('the','ffe2a0','d9a85c','8a5a2c','1b1226','100a18')   # thẻ, bảng kết quả, VS
    khung16('bang','f0c374','b9813f','6e4324','2a1d33','1b1226')  # ô vàng/máu, vòng, chọn thẻ
    khung16('nut','ffe2a0','d9a85c','8a5a2c','8c2528','a83a36')   # nút đỏ
    khung_nho('o','8a6440','4f3422','1c1228','140d1c')
    khung_nho('lom','6e4a32','2e1d18','1c1228','0c0712',True)     # ô đồ, hàng chờ
    khung_nho('chon','aefcff','3fa8b8','1d3a48','12262f')
    khung_nho('vang','ffe27a','b9813f','2a1d20','1b1226')
    khung_nho('h','9a7048','503226','2a1d33','1f1528')
    khung_nho('h_me','fff0a0','d9a030','4f3a22','3a2a1a')
    khung_nho('h_foe','ff8a75','a8302c','561c28','40141e')
    khung_nho('h_xem','bfe6ff','4a80c8','283c66','1d2c4c')
    for i,(a,b) in enumerate([('ffffff','8a86a0'),('8fd0ff','2f6fd0'),('e0b0ff','8a44c8'),('ffc878','c86a14'),('ff9a8a','c02c30')]):
        khung_nho('r%d'%i,a,b,'1b1226','100a18')
def art(ten,rows,pal):
    im=Image.new('RGBA',(len(rows[0]),len(rows)))
    for y,r in enumerate(rows):
        assert len(r)==len(rows[0]),r
        for x,c in enumerate(r):
            if c!='.': im.putpixel((x,y),rgb(pal[c]))
    im.save(OUT+ten+'.png')
def main():
    os.makedirs(OUT,exist_ok=True)
    bo_khung()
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
