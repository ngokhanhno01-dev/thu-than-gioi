#!/usr/bin/env python3
"""Đo 2 đầu cánh (điểm buộc dây) của Cung / Nỏ cho 11 bậc. In dòng window.VK_DAY để dán vào assets/vu-khi/neo.js.
Chỉ xét mảng liền lớn nhất (bỏ tia lấp lánh / mảnh bay quanh). Cung: đầu trên cùng + dưới cùng. Nỏ: điểm thấp nhất của móc trái + móc phải.
Dùng: python3 tools/vk_do_day.py [ảnh xem thử.png]"""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out, xem = {}, []
for loai in ('cung', 'no'):
    out[loai] = []
    for b in range(1, 12):
        im = Image.open(os.path.join(R, 'assets/vu-khi/%s-%02d.png' % (loai, b))).convert('RGBA')
        m = np.array(im)[:, :, 3] > 128
        lb, n = ndimage.label(m)
        big = 1 + np.argmax(ndimage.sum(m, lb, range(1, n + 1)))
        ys, xs = np.where(lb == big)
        pts = []
        if loai == 'cung':
            for y in (ys.min() + 9, ys.max() - 9):
                pts.append([int(np.median(xs[np.abs(ys - y) <= 3])), int(y)])
        else:
            w = xs.max() - xs.min(); up = ys < ys.min() + (ys.max() - ys.min()) * 0.6
            for sel in (up & (xs < xs.min() + w * 0.13), up & (xs > xs.max() - w * 0.13)):
                y = ys[sel].max() - 6; pts.append([int(np.median(xs[sel & (ys >= y - 3)])), int(y)])
        out[loai].append(pts)
        c = Image.new('RGB', im.size, (90, 110, 90)); c.paste(im, (0, 0), im)
        d = ImageDraw.Draw(c); d.line([tuple(pts[0]), tuple(pts[1])], fill=(255, 255, 255), width=4)
        for p in pts: d.ellipse([p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5], fill=(255, 0, 0))
        xem.append(c)
print('window.VK_DAY = ' + json.dumps(out) + ';')
if len(sys.argv) > 1:
    c = Image.new('RGB', (248 * 11, 493 + 409), (40, 40, 40))
    for i, t in enumerate(xem): c.paste(t, ((i % 11) * 248, 0 if i < 11 else 493))
    c.save(sys.argv[1])
