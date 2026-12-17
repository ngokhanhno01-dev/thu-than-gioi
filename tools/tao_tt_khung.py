# Tạo assets/ui/tt-khung.png (khung riêng màn Thông thạo, 17/12/2026) từ trang-bi-khung.png: bỏ cột đá giữa, thay bằng rãnh đá mảnh.
# Ngăn trái x 85-852 (nền tối), ngăn phải x 880-1305 (nền sáng hơn). Chạy lại: python3 tools/tao_tt_khung.py
from PIL import Image, ImageDraw
im = Image.open('assets/ui/trang-bi-khung.png').convert('RGBA')
px = im.load()
TRAI, PHAI = (48, 28, 18, 255), (61, 37, 24, 255)
def gan(c, m, t=14): return all(abs(c[i] - m[i]) <= t for i in range(3)) and c[3] == 255
# khoảng y của vùng trong (cột x=500 là nền trái, x=1100 là nền phải)
ys = [y for y in range(im.height) if gan(px[500, y], TRAI, 10)]
y0, y1 = min(ys), max(ys)
print('vung trong y', y0, y1)
XA, XB, RANH = 846, 910, 868          # vùng cột đá cũ; vị trí rãnh
d = ImageDraw.Draw(im)
d.rectangle([XA, y0, RANH - 1, y1], fill=TRAI)
d.rectangle([RANH, y0, XB, y1], fill=PHAI)
# rãnh đá mảnh: tối ở giữa, mép sáng bên phải, mép bóng bên trái
d.rectangle([RANH - 2, y0, RANH + 7, y1], fill=(22, 11, 5, 255))
d.rectangle([RANH + 8, y0, RANH + 10, y1], fill=(120, 76, 42, 255))
d.rectangle([RANH - 4, y0, RANH - 3, y1], fill=(34, 19, 11, 255))
im.save('assets/ui/tt-khung.png')
