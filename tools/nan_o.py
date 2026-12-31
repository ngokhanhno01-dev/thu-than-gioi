"""Nắn lưới 3x3 của khung máy cho ô đều (khớp CX, CY trong game.js). Chạy 1 lần cho cấp 5, 6."""
from PIL import Image
import numpy as np
DX=[0,162,378,415,628,664,887,1254]; DY=[0,294,503,544,760,799,1002,1254]  # mép ô chuẩn (cấp 2)
SRC={5:([0,169,367,397,646,677,874,1254],[0,300,504,541,766,804,977,1254]),
     6:([0,189,359,389,655,684,868,1254],[0,318,500,537,763,800,969,1254])}
for n,(sx,sy) in SRC.items():
    p=f'assets/ui/khung_may_{n}.png'; a=np.array(Image.open(p).convert('RGBA'))
    X,Y=np.meshgrid(np.arange(1254)+.5,np.arange(1254)+.5)
    d=np.maximum(np.maximum(DY[1]-20-Y,Y-DY[-2]-20),0)
    w=np.clip(1-d/170,0,1)                      # xa lưới thì không bóp ngang (giữ vương miện, đáy)
    xs=w*np.interp(X,DX,sx)+(1-w)*X; ys=np.interp(Y,DY,sy)
    Image.fromarray(a[np.clip(ys.astype(int),0,1253),np.clip(xs.astype(int),0,1253)]).save(p)
