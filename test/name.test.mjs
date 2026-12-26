import test from 'node:test';
import assert from 'node:assert/strict';
import { checkName, suggestName } from '../src/entities/name.js';

test('tên bình thường được nhận, kể cả tên Việt dễ bị lọc nhầm', () => {
  for (const n of ['LâmKhói', 'HảiĐăng', 'ĐặngLon', 'NguyễnVănCác', 'BéĐiLớn', 'MinhAnh', 'Sơn99', 'kha']) {
    assert.equal(checkName(n).ok, true, `${n}: ${checkName(n).error}`);
  }
  assert.equal(checkName('  MâyTrắng ').name, 'MâyTrắng');
  assert.equal(checkName('Mây Trắng').ok, false);
  for (const n of ['BácHồ', 'GMSơn', 'CôngAn']) assert.equal(checkName(n).ok, false, n);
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

test('diện mạo: đủ số lựa chọn, số vượt quá thì về 0', async () => {
  const { HAIR_STYLES, FACES, HAIR_COLORS, normalizeLook } = await import('../src/entities/look.js');
  for (const list of [HAIR_STYLES.nam, HAIR_STYLES.nu]) assert.equal(list.length, 20);
  assert.equal(FACES.length, 30);
  assert.equal(HAIR_COLORS.length, 10);
  assert.deepEqual(normalizeLook({ hair: 9, face: 9, color: 9 }), { hair: 9, face: 9, color: 9 });
  assert.deepEqual(normalizeLook({ hair: 20, face: -1, color: 1.5 }), { hair: 0, face: 0, color: 0 });
});
