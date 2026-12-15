# Sinh assets/map/mo-quang/tam-dan.js từ assets/thu-game/<vùng>/dan.json (tâm đàn + toạ độ từng con).
# game.js rải MỎ QUẶNG thành cụm quanh tâm mỗi đàn (nhà quái) nên cần bảng này NGAY lúc dựng map (dan.json nạp bất đồng bộ không kịp).
# ĐỔI dan.json (chạy lại tools/tinh_dan_thu.js) thì chạy lại: python3 tools/tinh_tam_dan.py
import json, glob, os
out = {}
for f in sorted(glob.glob('assets/thu-game/*/dan.json')):
    d = json.load(open(f, encoding='utf-8'))
    out[f.split('/')[2]] = [[round(x['x']), round(x['y']), round(x['r_px']), [[round(c['x']), round(c['y'])] for c in x['con']]] for x in d['dan']]
os.makedirs('assets/map/mo-quang', exist_ok=True)
with open('assets/map/mo-quang/tam-dan.js', 'w', encoding='utf-8') as fo:
    fo.write('// TỰ SINH bởi tools/tinh_tam_dan.py, đừng sửa tay. window.TAM_DAN[<thư mục vùng>] = [[x, y, r_px, [[x, y] mỗi con]], ...] (px thế giới)\n')
    fo.write('window.TAM_DAN = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print({k: len(v) for k, v in out.items()}, os.path.getsize('assets/map/mo-quang/tam-dan.js') // 1024, 'KB')
