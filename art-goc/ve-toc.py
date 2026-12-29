from PIL import Image,ImageDraw,ImageFont,ImageFilter
R={'Nhân tộc':dict(skin='#e8b48a',hair='#6b4226',cloth='#3f6fa8',w=8,h=0),
'Thú nhân':dict(skin='#8d8478',hair='#5a5048',cloth='#8a5a32',w=10,h=1),
'Tinh linh':dict(skin='#f4d3b0',hair='#f2d668',cloth='#4f9e4a',w=6,h=1),
'Người lùn':dict(skin='#dda078',hair='#c65a24',cloth='#6c7480',w=10,h=-2),
'Orc':dict(skin='#6fae3c',hair='#26222c',cloth='#7a3328',w=10,h=0)}
AGES=[('Trẻ em','child'),('Thiếu niên','teen'),('Trưởng thành','adult'),('Người già','old')]
JOBS=[('Tộc trưởng','chief'),('Nông dân','farm'),('Thợ săn','hunt'),('Thợ rèn','smith'),('Chiến binh','war'),('Tư tế','priest')]
WOOD,STONE,GOLD='#8a5a2b','#aeb4ba','#f2b632'
def sprite(race,k):
    p=R[race];im=Image.new('RGBA',(28,30));d=ImageDraw.Draw(im)
    def r(x,y,w,h,c):
        if w>0 and h>0:d.rectangle([x,y,x+w-1,y+h-1],fill=c)
    cx,ground=14,28
    bw=p['w'];bh=7;lh=4;hw=8;hh=8
    if k=='child':bw-=2;bh=4;lh=2;hw=7;hh=7
    elif k=='teen':bw-=1;bh=6;lh=3
    if race=='Người lùn':lh=max(1,lh-2);bh-=1
    elif p['h'] and k not in('child',):lh+=1
    bw=bw//2*2;hw=hw//2*2
    if race=='Thú nhân':bw+=2
    by=ground-lh-bh;hy=by-hh;x0=cx-bw//2;hx=cx-hw//2
    hair='#d8d8d8' if k=='old' else p['hair']; skin=p['skin']
    cloth={'chief':'#a8322c','priest':'#eee8d8'}.get(k,p['cloth'])
    # đuôi
    if race=='Thú nhân':r(x0+bw,by+bh-3,3,2,hair);r(x0+bw+2,by+bh-6,2,4,hair)
    if race=='Yêu tộc':r(x0+bw,by+bh-3,4,3,p['hair']);r(x0+bw+3,by+bh-7,3,5,p['hair']);r(x0+bw+3,by+bh-8,3,2,'#fff4e0')
    if race=='Tinh linh':r(hx-1,hy+2,hw+2,hh+2,hair)
    if k=='chief':r(x0-1,by,bw+2,bh+lh-1,'#6e1c22')
    # chân, thân, tay
    r(cx-3,by+bh,2,lh,'#4a3424');r(cx+1,by+bh,2,lh,'#4a3424')
    r(x0,by,bw,bh,cloth)
    if k=='priest':r(x0-1,by+bh-2,bw+2,lh+1,cloth);r(cx-1,by,2,bh+lh-1,GOLD)
    else:r(x0,by+bh-2,bw,1,'#3a2a1c')
    r(x0-2,by+1,2,bh-2,skin if race=='Thú nhân' else cloth);r(x0+bw,by+1,2,bh-2,skin if race=='Thú nhân' else cloth)
    r(x0-2,by+bh-1,2,2,skin);r(x0+bw,by+bh-1,2,2,skin)
    if k=='smith':r(cx-3,by+2,6,bh,'#b07a45')
    if k=='war':r(x0,by,bw,3,STONE)
    # đầu
    r(hx,hy,hw,hh,skin)
    if race=='Orc':r(cx-1,hy-2,2,4,hair);r(hx+1,hy+3,hw-2,1,'#3f6a24')
    else:r(hx,hy,hw,3,hair);r(hx,hy+3,1,2,hair);r(hx+hw-1,hy+3,1,2,hair)
    ey=hy+4
    if race!='Thú nhân':r(cx-3,ey,1,2,'#141018');r(cx+2,ey,1,2,'#141018')
    if race=='Người lùn' and k not in('child','teen'):r(hx,hy+6,hw,3,hair);r(cx-2,hy+9,4,2,hair)
    if race=='Người lùn' and k=='teen':r(cx-2,hy+hh-1,4,1,hair)
    if k=='old' and race not in('Người lùn','Thú nhân'):r(cx-2,hy+hh-1,4,2,'#d8d8d8')
    # mũ theo nghề
    if k=='chief':r(hx,hy-1,hw,2,GOLD);[r(x,hy-3,1,2,GOLD) for x in(hx,cx-1,cx,hx+hw-1)]
    if k=='farm':r(hx-2,hy+1,hw+4,1,'#e0b84e');r(hx,hy-1,hw,2,'#e8c866')
    if k=='hunt':r(hx,hy-1,hw,3,'#3d5a2c');r(hx+hw-2,hy-4,1,3,'#e8462c')
    if k=='war':r(hx,hy-1,hw,4,STONE);r(cx-1,hy-3,2,2,'#c4302c')
    if k=='smith':r(hx,hy+1,hw,2,'#c4302c')
    if k=='priest':r(hx-1,hy-1,hw+2,3,'#eee8d8');r(hx-1,hy+2,1,5,'#eee8d8');r(hx+hw,hy+2,1,5,'#eee8d8');r(cx-1,hy,2,1,GOLD)
    # tai
    if race=='Orc':
        for a,b in((hx-1,hx-2),(hx+hw,hx+hw+1)):r(a,hy+3,1,3,skin);r(b,hy+3,1,1,skin)
    if race=='Tinh linh':
        for s,x in((-1,hx-1),(1,hx+hw)):r(x,hy+4,1,2,skin);r(x+s,hy+3,1,2,skin);r(x+2*s,hy+2,1,2,skin)
    if race in('Thú nhân','Yêu tộc'):
        inner='#e8a0a0' if race=='Thú nhân' else '#fff4e0'
        for x in(hx-1,hx+hw-2):r(x,hy-1,3,2,p['hair']);r(x+(0 if x<cx else 1),hy-3,2,2,p['hair']);r(x+1,hy-1,1,1,inner)
    # đồ cầm tay
    L,Rx=x0-4,x0+bw+2;hand=by+bh-1
    if k in('chief','priest'):
        r(L+1,hy+1,1,ground-hy-1,WOOD);r(L,hy-1,3,3,GOLD if k=='chief' else '#7ee8ff')
    if k=='farm':r(Rx,by-4,1,ground-by+4,WOOD);r(Rx-2,by-4,3,2,STONE)
    if k=='hunt':
        r(Rx+1,by-2,1,2,WOOD);r(Rx+2,by,1,bh,WOOD);r(Rx+1,by+bh,1,2,WOOD);r(Rx,by-2,1,bh+4,'#e8e0c8')
    if k=='smith':r(Rx,by,1,hand-by+2,WOOD);r(Rx-1,by-3,4,3,'#6c7078')
    if k=='war':
        r(Rx+1,hy,1,ground-hy,WOOD);r(Rx,hy-3,3,3,STONE);r(L-1,by+1,5,6,WOOD);r(L+1,by+3,1,2,GOLD)
    if k=='old':r(Rx,hand,1,ground-hand,WOOD);r(Rx-1,hand-1,2,1,WOOD)
    # đổ bóng kiểu pixel: sáng trên-trái, tối dưới-phải, chấm vân
    src=im.copy();S_=src.load();D=im.load();W_,H_=im.size
    def get(x,y):return S_[x,y] if 0<=x<W_ and 0<=y<H_ else (0,0,0,0)
    def tone(c,f,cool):
        return (min(255,int(c[0]*f)),min(255,int(c[1]*f*(.94 if cool else 1.02))),min(255,int(c[2]*f*(1.08 if cool else .9))),255)
    skip={(20,16,24),(255,255,255)}
    tex=[tuple(int(v[i:i+2],16) for i in (1,3,5)) for v in (hair,p['hair'],cloth)]
    for y in range(H_):
        for x in range(W_):
            c=S_[x,y]
            if not c[3] or c[:3] in skip:continue
            if get(x+1,y)!=c or get(x,y+1)!=c:D[x,y]=tone(c,.68,True)
            elif get(x-1,y)!=c or get(x,y-1)!=c:D[x,y]=tone(c,1.22,False)
            elif c[:3] in tex and (x*3+y*5)%7<2:D[x,y]=tone(c,.82 if (x+y)%2 else 1.14,(x+y)%2)
    if race=='Thú nhân':r(cx-3,ey,1,1,'#ffe640');r(cx+2,ey,1,1,'#ffe640')
    if race=='Orc':
        t=1 if k=='child' else 2
        r(cx-2,hy+hh-t,1,t,'#ffffff');r(cx+1,hy+hh-t,1,t,'#ffffff')
        r(cx-3,ey,1,1,'#ff5a3c');r(cx+2,ey,1,1,'#ff5a3c')
    # viền tối
    a=im.getchannel('A').point(lambda v:255 if v else 0)
    out=Image.new('RGBA',im.size);out.paste((20,14,24,255),mask=a.filter(ImageFilter.MaxFilter(3)));out.alpha_composite(im)
    return out
F='/usr/share/fonts/truetype/dejavu/DejaVuSans'
f=ImageFont.truetype(F+'.ttf',20);fb=ImageFont.truetype(F+'-Bold.ttf',24)
S=6;cw=28*S;rowh=30*S+32
def sheet(races,cols,name,per):
    W=per*cw+24;blk=((len(cols)+per-1)//per)*rowh+44
    im=Image.new('RGB',(W,blk*len(races)+10),'#5f8e52');d=ImageDraw.Draw(im)
    for j,race in enumerate(races):
        y=j*blk+8;d.text((16,y),race,font=fb,fill='#fff4d0',stroke_width=2,stroke_fill='#000')
        for i,(lab,k) in enumerate(cols):
            x=12+i%per*cw;yy=y+40+i//per*rowh
            s=sprite(race,k).resize((28*S,30*S),Image.NEAREST);im.paste(s,(x,yy),s)
            d.text((x+cw//2,yy+30*S+12),lab,font=f,fill='white',anchor='mm',stroke_width=2,stroke_fill='#000')
    im.save(name)
sheet(list(R),AGES+JOBS,'5-toc-v4.png',5)

import os;os.makedirs('../app/art/toc',exist_ok=True)
for race,slug in zip(R,['nhan','thu','tinhlinh','lun','orc']):
    for _,k in AGES+JOBS:sprite(race,k).save(f'../app/art/toc/{slug}-{k}.png')
