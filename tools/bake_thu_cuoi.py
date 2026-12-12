#!/usr/bin/env python3
"""XỬ LÝ SẴN ảnh thú cưỡi cho game (hết đơ khi bấm Cưỡi / đổi thú). Chạy ở gốc repo:
   python3 tools/bake_thu_cuoi.py            # làm TẤT CẢ thú trong MOUNTS
   python3 tools/bake_thu_cuoi.py ngua-thuong bao-thuong   # chỉ làm vài thú
   python3 tools/bake_thu_cuoi.py --q=90                    # WebP lossy chất lượng 90 (nhẹ hơn nhiều); bỏ --q = lossless
Đọc ảnh gốc  assets/thu-cuoi-goc/<id>.png|jpg  (sheet nền trắng, chấm xanh yên),
chạy ĐÚNG pipeline của game (gridSheet: tách nền + viền đen + xoá chấm yên + đo thân) trong Chromium,
ghi  assets/thu-cuoi/<id>.webp  (nền trong suốt, lossless)  +  assets/thu-cuoi/<id>.json  (hn, bw, rows, seat).
Game chỉ nạp 2 file này, không quét điểm ảnh lúc chạy. PHẢI chạy lại tool khi: thêm thú mới, đổi ảnh gốc,
đổi khai báo MOUNTS (grid, soloEdge, haloMin, puffMax, domMin), hoặc đổi hằng MOUNT_OUTLINE_* / MOUNT_HALO_* / MOUNT_RIM_* / WHITE_* / RING_* trong game.js.
Cần: pip install playwright pillow; python3 -m playwright install chromium."""
import sys, os, re, io, json, time, base64, glob, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image

GOC, RA = 'assets/thu-cuoi-goc', 'assets/thu-cuoi'
Q = 0                                              # 0 = lossless; số 1-100 = lossy (kênh trong suốt luôn lossless)
ids = []
for a in sys.argv[1:]:
    if a.startswith('--q='): Q = int(a[4:])
    else: ids.append(a)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8123'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox']); pg = b.new_page(viewport={'width': 900, 'height': 600})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8123/index.html?bake'); time.sleep(3)
        todo = ids or pg.evaluate("window.__g.mounts.map(m => m.id)")
        tot = 0
        for i in todo:
            src = (glob.glob(f'{GOC}/{i}.png') + glob.glob(f'{GOC}/{i}.jpg') + glob.glob(f'{GOC}/{i}.webp'))
            if not src: print('THIẾU ảnh gốc', i); continue
            r = pg.evaluate("([id, s]) => window.__g.bakeMount(id, s)", [i, src[0].replace('assets/', '')])
            im = Image.open(io.BytesIO(base64.b64decode(r['png'].split(',')[1]))).convert('RGBA')
            im.save(f'{RA}/{i}.webp', 'WEBP', **(dict(lossless=True, quality=100, method=4) if not Q else dict(lossless=False, quality=Q, alpha_quality=100, method=4)))
            json.dump(r['meta'], open(f'{RA}/{i}.json', 'w'), separators=(',', ':'))
            sz = os.path.getsize(f'{RA}/{i}.webp'); tot += sz
            print(f'{i}: {im.size[0]}x{im.size[1]}  webp {sz/1e6:.2f} MB')
        print(f'tổng webp {tot/1e6:.1f} MB | lỗi console:', errs)
        b.close()
finally:
    srv.terminate()
