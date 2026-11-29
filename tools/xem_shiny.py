# -*- coding: utf-8 -*-
"""Ảnh XEM TRƯỚC Shiny: mỗi loài 1 ảnh, hàng V1/V2/V3, cột = ảnh gốc + N màu ngẫu nhiên.
Dùng: python3 tools/xem_shiny.py tuyet-nguyen [slug-loai ...] [--seeds 1,2,3,4] [--zoom 3]"""
import sys, os, json, glob, re
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import shiny_lib as L

def main():
    opt, a, i = {}, [], 1
    while i < len(sys.argv):
        if sys.argv[i].startswith("--"):
            opt[sys.argv[i]] = sys.argv[i + 1]; i += 2
        else:
            a.append(sys.argv[i]); i += 1
    vung = a[0]; loais = a[1:]
    seeds = [int(x) for x in opt.get("--seeds", "101,202,303,404").split(",")]
    zoom = int(opt.get("--zoom", 3))
    root = os.path.join(os.path.dirname(__file__), "..")
    cfg = json.load(open(os.path.join(root, "tools/shiny", vung + ".json"), encoding="utf-8"))
    os.makedirs(os.path.join(root, "tools/xem-shiny"), exist_ok=True)
    if not loais:
        loais = sorted({re.sub(r"^\d+-", "", os.path.basename(p)).rsplit("-b", 1)[0] for p in glob.glob(f"{root}/thu-game/{vung}/*-b1-192.png")})
    for slug in loais:
        files = {b: (glob.glob(f"{root}/thu-game/{vung}/*-{slug}-{b}-192.png") or glob.glob(f"{root}/thu-game/{vung}/{slug}-{b}-192.png"))[0] for b in ("b1", "b2", "b3")}
        ims = {b: np.array(Image.open(f).convert("RGBA")) for b, f in files.items()}
        box = {}
        for b, im in ims.items():
            ys, xs = np.where(im[..., 3] > 10); box[b] = (ys.min() - 3, ys.max() + 4, xs.min() - 3, xs.max() + 4)
        w = max(v[3] - v[2] for v in box.values()) * zoom; h = max(v[1] - v[0] for v in box.values()) * zoom
        cols = 1 + len(seeds)
        sheet = Image.new("RGBA", (cols * w, 3 * h + 22), (43, 47, 58, 255))
        d = ImageDraw.Draw(sheet)
        for c in range(cols):
            d.text((c * w + 6, 4), "GỐC" if c == 0 else f"bm={seeds[c-1]}", fill=(255, 255, 255, 255))
        for r, b in enumerate(("b1", "b2", "b3")):
            nhom = L.lay_nhom(cfg, slug, b)
            for c in range(cols):
                im = ims[b] if c == 0 else L.doi_mau(ims[b], nhom, L.mau_co_dinh(cfg, slug) or L.boc_mau(seeds[c - 1], nhom))
                y0, y1, x0, x1 = box[b]
                t = Image.fromarray(im[y0:y1, x0:x1]); t = t.resize((t.width * zoom, t.height * zoom), Image.NEAREST)
                sheet.alpha_composite(t, (c * w + (w - t.width) // 2, 22 + r * h + (h - t.height)))
        out = os.path.join(root, "tools/xem-shiny", f"{vung}-{slug}.png")
        sheet.convert("RGB").save(out); print(out)

main()
