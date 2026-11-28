/* ===== 112-tai-sinh.js (TTGTAISINH): 3 NGUYÊN LIỆU TÁI SINH + MÀN TÁI SINH (29/11/2026) =====
   BƯỚC 1: mới có icon (81-nut-moi.js), khung, 3 item và đường rơi. LUẬT TÁI SINH CHƯA LÀM (xem THIET_KE_TAI_SINH.md).
   RƠI: giết boss THÚ HOANG (source 'demo', boss, không phải boss Thần) đúng vùng, CFG.tiLe %, nhân may mắn như các đồ rơi khác (tối đa x3). Bắt thú không rơi.
   Khung: game-moi/khung-tai-sinh.webp (1672x941, nền trong suốt; nút X và nút Tái Sinh vẽ sẵn, code chỉ đặt vùng bấm trong suốt). 3 ô dấu +, khung giữa, lưới 20 ô: CHƯA gắn gì.
   API: TTGTAISINH.roiDo(enemy, mm[, rng]) -> [{id,q}] đã cộng Balo | .open() | .close() | .isOpen() | .CFG */
(function (root) {
  'use strict';
  var CFG = {
    tiLe: 10,   /* % rơi gốc */
    roi: [      /* {vung: z trong code, id vật phẩm} */
      { vung: 8, id: 'ts-hat-giong' },     /* Thanh Lâm */
      { vung: 6, id: 'ts-suoi-bat-tu' },   /* Thủy Nguyệt Cảnh */
      { vung: 7, id: 'ts-niet-ban' }       /* Xích Hỏa Địa */
    ]
  };
  var ITEM = {
    'ts-hat-giong': { ten: 'Hạt Giống Sinh Mệnh', mo: 'Nguyên liệu Tái Sinh. Rơi khi hạ boss thú hoang ở Thanh Lâm.' },
    'ts-suoi-bat-tu': { ten: 'Suối Bất Tử', mo: 'Nguyên liệu Tái Sinh. Rơi khi hạ boss thú hoang ở Thủy Nguyệt Cảnh.' },
    'ts-niet-ban': { ten: 'Niết Bàn Chi Hỏa', mo: 'Nguyên liệu Tái Sinh. Rơi khi hạ boss thú hoang ở Xích Hỏa Địa.' }
  };
  if (root.TTGBALO && root.TTGBALO.reg) {
    var o = {};
    Object.keys(ITEM).forEach(function (id) { o[id] = { loai: 'nl', ten: ITEM[id].ten, img: 'game-moi/icon-ts/' + id + '.png', mo: ITEM[id].mo }; });
    root.TTGBALO.reg(o);
  }

  function roiDo(enemy, mm, rng) {
    var out = [];
    if (!enemy || enemy.source !== 'demo' || !enemy.boss || enemy.than || !root.TTGBALO) return out;
    var p = Math.min(100, CFG.tiLe * Math.min(3, 1 + Math.max(0, +mm || 0) / 100));
    CFG.roi.forEach(function (d) {
      if (d.vung === enemy.vung && (rng || Math.random)() * 100 < p) { root.TTGBALO.add(d.id, 1); out.push({ id: d.id, q: 1 }); }
    });
    return out;
  }

  /* ----- MÀN TÁI SINH ----- */
  var D = root.document, ov = null, IW = 1672, IH = 941;
  function vung(cls, x, y, w, h, nhan) {   /* vùng bấm trong suốt, tọa độ theo pixel ảnh khung */
    var b = D.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', nhan);
    b.style.cssText = 'left:' + x / IW * 100 + '%;top:' + y / IH * 100 + '%;width:' + w / IW * 100 + '%;height:' + h / IH * 100 + '%';
    return b;
  }
  function build() {
    var s = D.createElement('style');
    s.textContent = '#ts-ov{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(2,4,18,.78);-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none}' +
      '#ts-ov .ts-fr{position:relative;width:min(98vw,calc(98vh*' + IW + '/' + IH + '));aspect-ratio:' + IW + '/' + IH + ';background:url(game-moi/khung-tai-sinh.webp) 0 0/100% 100% no-repeat}' +
      '#ts-ov button{position:absolute;padding:0;margin:0;border:0;background:transparent;cursor:pointer}';
    D.head.appendChild(s);
    ov = D.createElement('div'); ov.id = 'ts-ov';
    var fr = D.createElement('div'); fr.className = 'ts-fr'; ov.appendChild(fr);
    var x = vung('ts-x', 1520, 66, 94, 94, 'Đóng');
    var nut = vung('ts-nut', 150, 692, 420, 125, 'Tái Sinh');
    x.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    nut.addEventListener('click', function (e) {
      e.stopPropagation();
      if (root.TTGTBAO && root.TTGTBAO.toast) root.TTGTBAO.toast('Tái Sinh: sắp ra mắt', 2200);
    });
    fr.appendChild(x); fr.appendChild(nut);
    ov.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === ov) close(); });
    D.addEventListener('keydown', function (e) { if (isOpen() && e.key === 'Escape') close(); });
    D.body.appendChild(ov);
  }
  function isOpen() { return !!ov && ov.style.display === 'flex'; }
  function open() { if (!ov) build(); ov.style.display = 'flex'; }
  function close() { if (ov) ov.style.display = 'none'; }

  root.TTGTAISINH = { CFG: CFG, roiDo: roiDo, open: open, close: close, isOpen: isOpen };
})(typeof window !== 'undefined' ? window : globalThis);
