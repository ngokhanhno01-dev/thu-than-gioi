#!/usr/bin/env python3
"""Cắt 3 tấm công cụ (assets/cong-cu-goc/{cuoc,liem,riu}.png, 11 bậc) -> assets/cong-cu/<loai>-<01..11>.png. Dùng lại hàm cắt của vk_cat_anh.py."""
import os
H = os.path.dirname(os.path.abspath(__file__))
ns = {'__file__': os.path.join(H, 'vk_cat_anh.py')}
exec(open(ns['__file__'], encoding='utf-8').read().split('def main')[0], ns)
ns['GOC'] = os.path.join(H, '..', 'assets', 'cong-cu-goc')
RA = os.path.join(H, '..', 'assets', 'cong-cu')
for loai in ['cuoc', 'liem', 'riu']:
    out, co = ns['cat'](loai)
    for k, (c, _) in enumerate(out): c.save(os.path.join(RA, f'{loai}-{k + 1:02d}.png'))
    print(loai, len(out), co)
