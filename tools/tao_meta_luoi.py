#!/usr/bin/env python3
"""Tao <ten>.json (meta khung cho thu.js) tu sheet cat luoi cua tools/cat_luoi.py.
  python3 tools/tao_meta_luoi.py assets/thu-game/<vung>-luoi
Doc  <thu muc>/ket-qua.json + <ten>/<ten>_sheet.webp ; ghi <ten>/<ten>.json cung dinh dang xu_ly_thu.py:
  {"id","w","h","hn","rows":{"chay":[[x,y,w,h,ox,oy],...],"danh","kynang","vfx"  (boss: chay,danh,danhnang,kynang,vfx)}}
Khung = CA O LUOI (khong trim, khong cat mat hieu ung). Diem neo CHUNG cho MOI khung = (giua than ngang, mat dat) lay tu trung vi cac khung
chay + khung dung (danh[0]) => ox,oy giong het nhau o moi khung => chan khong nhay khi doi khung. hn = cao than (px sheet) o khung dung."""
import json, os, sys
import numpy as np
from PIL import Image
d = sys.argv[1]; kq = json.load(open(f'{d}/ket-qua.json'))
for name, k in kq.items():
    sh = Image.open(f'{d}/{name}/{name}_sheet.webp').convert('RGBA'); a = np.asarray(sh)[:, :, 3]
    fw, fh = k['frame']; cols = int(k['luoi'].split('x')[0]); nrow = int(k['luoi'].split('x')[1])
    names = ['chay', 'danh', 'danhnang', 'kynang', 'vfx'] if nrow == 5 else ['chay', 'danh', 'kynang', 'vfx']
    def bbox(r, c):
        m = a[r * fh:(r + 1) * fh, c * fw:(c + 1) * fw] > 128
        ys, xs = np.where(m)
        if not len(ys): return None
        return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    body = [bbox(0, c) for c in range(cols)] + [bbox(1, 0)]       # hang chay + khung dung (danh[0])
    body = [b for b in body if b]
    ax = float(np.median([(b[0] + b[2]) / 2 for b in body])); ay = float(np.median([b[3] for b in body]))
    st = bbox(1, 0); hn = st[3] - st[1]
    rows = {n: [[c * fw, r * fh, fw, fh, round(-ax, 1), round(-ay, 1)] for c in range(cols)] for r, n in enumerate(names)}
    json.dump({'id': name, 'w': fw * cols, 'h': fh * nrow, 'hn': int(hn), 'rows': rows}, open(f'{d}/{name}/{name}.json', 'w'), separators=(',', ':'))
    print(name, 'neo', (round(ax), round(ay)), 'hn', hn, 'frame', (fw, fh))
