#!/usr/bin/env python3
"""Test thú cưỡi bằng Playwright (python). Chạy ở gốc repo:
   python3 tools/test_thu_cuoi.py voi-thuong soi-tuyet-thuong
Tự bật http.server cổng 8123 (nếu máy chủ cũ bị tắt giữa các lệnh bash, chạy luôn script này là xong).
Chụp /tmp/<id>-dung.png, -chay-p.png (chạy phải), -chay-t.png (chạy trái), -zoom.png (phóng 2x khung chạy);
in thứ tự phím M và lỗi console. Xem ảnh bằng công cụ view."""
import sys, time, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image
ids = sys.argv[1:]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8123'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 900, 'height': 600}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8123/index.html?dbg'); time.sleep(3)
        for mid in ids:
            pg.evaluate(f"window.__g.mount('{mid}')"); time.sleep(1.5)
            pg.screenshot(path=f'/tmp/{mid}-dung.png')
            pg.keyboard.down('ArrowRight'); time.sleep(1.8); pg.screenshot(path=f'/tmp/{mid}-chay-p.png'); pg.keyboard.up('ArrowRight')
            pg.keyboard.down('ArrowLeft'); time.sleep(1.5); pg.screenshot(path=f'/tmp/{mid}-chay-t.png'); pg.keyboard.up('ArrowLeft')
            im = Image.open(f'/tmp/{mid}-chay-p.png'); w, h = im.size
            c = im.crop((w//2-250, h//2-160, w//2+150, h//2+60)); c.resize((c.width*2, c.height*2), Image.NEAREST).save(f'/tmp/{mid}-zoom.png')
        pg.evaluate("window.__g.mount(null)"); seq = []
        for _ in range(len(pg.evaluate("window.__g.mounts")) + 1):
            pg.keyboard.press('m'); time.sleep(0.3); seq.append(pg.evaluate("window.__g.pl.mount"))
        print('phím M:', seq, '| lỗi console:', errs)
        b.close()
finally:
    srv.terminate()
