#!/usr/bin/env python3
"""Sinh game-moi/tai-truoc.json: danh sách mọi file TÀI NGUYÊN (ảnh/video/âm thanh/font) mà màn chờ tải trước khi vào video giới thiệu.
Chạy lại mỗi khi thêm/sửa/xóa ảnh, video hay âm thanh:  python3 tools/gen-tai-truoc.py   rồi commit game-moi/tai-truoc.json.
Mỗi mục: [đường dẫn từ thư mục gốc repo, kích thước byte, 8 ký tự đầu mã git của file]. Mã đổi -> máy người chơi tự tải lại đúng file đó."""
import json, os, subprocess, sys
EXT = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.svg', '.mp4', '.webm', '.ogg', '.mp3', '.m4a', '.wav', '.woff2', '.woff', '.ttf'}
SKIP = ('tools/', 'scripts/', '.github/', 'app-android/')   # app-android bị .vercelignore loại khỏi deploy -> tải 404
root = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()
os.chdir(root)
out = subprocess.check_output(['git', 'ls-files', '-s'], text=True)
f = []
for line in out.splitlines():
    meta, path = line.split('\t', 1)
    h = meta.split()[1][:8]
    if path.startswith(SKIP) or os.path.splitext(path)[1].lower() not in EXT:
        continue
    if not os.path.exists(path):
        continue
    f.append([path, os.path.getsize(path), h])
f.sort()
total = sum(x[1] for x in f)
json.dump({'n': len(f), 'bytes': total, 'f': f}, open('game-moi/tai-truoc.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('files', len(f), 'MB', round(total / 1048576, 1))
