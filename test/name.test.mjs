import test from 'node:test';
import assert from 'node:assert/strict';
import { checkName, suggestName } from '../src/entities/name.js';

test('tên bình thường được nhận, kể cả tên Việt dễ bị lọc nhầm', () => {
  for (const n of ['Lâm Khói', 'Hải Đăng', 'Đặng Lon', 'Nguyễn Văn Các', 'Bé Đi Lớn', 'Minh Anh', 'Sơn 99', 'kha_'.replace('_', ' ')]) {
    assert.equal(checkName(n).ok, true, `${n}: ${checkName(n).error}`);
  }
  assert.equal(checkName('  Mây   Trắng ').name, 'Mây Trắng');
});

test('chặn tên sai luật hoặc sai khuôn', () => {
  for (const n of ['', 'Ab', 'Tên dài quá mười sáu ký tự', '9Lives', 'kẻ@@', 'aaaaa', 'Иван',
    'Hồ Chí Minh', 'hochiminh', 'Bác Hồ', 'Vo Nguyen Giap', 'Quang Trung', 'Phật Tổ', 'Admin', 'xAdm1nx', 'GM Sơn', 'Công An', 'cong an', 'VTV',
    'địt mẹ', 'ditme', 'ĐỤ', 'fuckboy', 'Sh1t you', 'vcl', '0912345678', 'abc.com']) {
    assert.equal(checkName(n).ok, false, `phải chặn "${n}"`);
    assert.ok(checkName(n).error);
  }
});

test('mọi tên gợi ý đều đúng luật', () => {
  for (const hero of ['nam', 'nu']) {
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 10; j++) {
        const rolls = [i / 10, j / 10];
        const name = suggestName(hero, () => rolls.shift());
        assert.equal(checkName(name).ok, true, `${name}: ${checkName(name).error}`);
      }
    }
  }
});
