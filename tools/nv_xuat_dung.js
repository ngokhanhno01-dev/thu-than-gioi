// Xuất dáng Đứng (lưới 72 x 64) -> assets/nhan-vat/dung-luoi.png, dùng cho tools/nv_trang_bi_khung.py
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + path.resolve('test-nhan-vat.html')); await p.waitForTimeout(800);
  const u = await p.evaluate(() => { const t = new NV.Tam(); t.ve(NV.tuTheDung(0), { bong: false }); return t.c.toDataURL(); });
  require('fs').writeFileSync('assets/nhan-vat/dung-luoi.png', Buffer.from(u.split(',')[1], 'base64'));
  await b.close();
})();
