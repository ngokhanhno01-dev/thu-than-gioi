"""Cắt 8 tờ icon vũ khí màn Thông thạo (17/12/2026): mỗi tờ 2x2 -> tt-<loai>-noitai / r1 / r2 / tk (128x128) trong assets/ui/.
Chạy: python3 tools/cat_thong_thao_vukhi.py kiem=<anh> dao=<anh> riu=<anh> ...   (tách nền hồng dùng go_nen của cat_thong_thao.py)"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image
from cat_thong_thao import go_nen, bbox, vuong, o_luoi
QUANG = {'riu': (255, 120, 40)}            # quầng máu cam đỏ; loại khác quầng cam vàng
for a in sys.argv[1:]:
    loai, p = a.split('=', 1)
    im = go_nen(Image.open(p), QUANG.get(loai, (255, 170, 50)))
    for (c, r), ten in zip([(0, 0), (1, 0), (0, 1), (1, 1)], ['noitai', 'r1', 'r2', 'tk']):
        o = o_luoi(im, c, r); vuong(o, bbox(o), 128, 0.04).save('assets/ui/tt-%s-%s.png' % (loai, ten))
    print('xong', loai)
