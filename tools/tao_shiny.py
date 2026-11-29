# -*- coding: utf-8 -*-
"""Kiểm tra tools/shiny/<slug-vung>.json rồi xuất shiny-cfg/<slug-vung>.json cho game đọc.
Xuất kèm các hằng số thuật toán (CFG) để bản JS dùng cùng số. KHÔNG xuất ảnh.
Dùng: python3 tools/tao_shiny.py tuyet-nguyen"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
import shiny_lib as L

def kiem(cfg):
    loi = []
    def nhom_ok(ds, tag):
        ten = [n.get("ten") for n in ds]
        if len(set(ten)) != len(ten): loi.append(f"{tag}: trùng tên nhóm")
        ch = [n for n in ds if n.get("vai", "chinh") == "chinh"]
        if not ch: loi.append(f"{tag}: thiếu nhóm chính")
        if sum(1 for n in ch if n.get("chuDao")) > 1: loi.append(f"{tag}: >1 nhóm chủ đạo")
        for n in ds:
            if not n.get("nhuom") and "goc" not in n: loi.append(f"{tag}/{n.get('ten')}: thiếu goc")
            if not any(k in n for k in ("h", "s", "v", "vung")): loi.append(f"{tag}/{n.get('ten')}: không có điều kiện nào")
    nhom_ok(cfg["mac_dinh"], "mac_dinh")
    for slug, l in cfg.get("loai", {}).items():
        if "nhom" in l: nhom_ok(l["nhom"], slug)
        for b in l.get("theoBac", {}): 
            if b not in ("b1", "b2", "b3"): loi.append(f"{slug}: bậc lạ {b}")
    return loi

vung = sys.argv[1]
root = os.path.join(os.path.dirname(__file__), "..")
cfg = json.load(open(os.path.join(root, "tools/shiny", vung + ".json"), encoding="utf-8"))
loi = kiem(cfg)
if loi:
    print("LỖI:\n  " + "\n  ".join(loi)); sys.exit(1)
cfg.pop("_ghi_chu", None)
cfg["hang"] = {k: (list(v) if isinstance(v, tuple) else v) for k, v in L.CFG.items()}
os.makedirs(os.path.join(root, "shiny-cfg"), exist_ok=True)
out = os.path.join(root, "shiny-cfg", vung + ".json")
json.dump(cfg, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("OK ->", out)
