# Nén ảnh bản đồ / NPC / trang bị sang WebP (game nạp .webp, giữ .png làm ảnh gốc).
# ĐỔI ẢNH PNG NÀO TRONG CÁC THƯ MỤC NÀY THÌ CHẠY LẠI: python3 tools/nen_webp.py
import glob, os
from PIL import Image
for f in glob.glob('assets/map/*/*.png') + glob.glob('assets/npc/*.png') + ['assets/trang-bi/trang-bi.png']:
    o = f[:-4] + '.webp'
    Image.open(f).save(o, 'WEBP', quality=92, alpha_quality=100, method=5, use_sharp_yuv=True)
    print(o, os.path.getsize(f) // 1024, '->', os.path.getsize(o) // 1024, 'KB')
