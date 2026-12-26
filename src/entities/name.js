// Luật đặt tên nhân vật. Chỉ logic, không dùng DOM → sau này server kiểm tra lại đúng hàm này.
// Căn cứ: Luật An ninh mạng 2025 (116/2025/QH15, Điều 7) và cách làm thận trọng theo Nghị định 147/2024/NĐ-CP.
// Đây là bộ lọc cơ bản, KHÔNG bắt được hết: khi chơi mạng cần thêm báo cáo và duyệt tên.
export const NAME_MIN = 3, NAME_MAX = 16;

const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const list = (s) => s.split(',').map((w) => w.trim().normalize('NFC'));

// Mỗi nhóm: words = khớp nguyên từ (có dấu); bare = khớp cả khi gõ không dấu; inside = dính liền trong chữ khác vẫn chặn.
const RULES = [
  {
    why: 'Không dùng tên lãnh tụ, anh hùng dân tộc, danh nhân hay lãnh đạo.',
    words: list('bác hồ, lê lợi, lê duẩn'),
    bare: list('hồ chí minh, nguyễn ái quốc, võ nguyên giáp, trần hưng đạo, quang trung, nguyễn huệ, hai bà trưng, bà triệu, ngô quyền, lý thường kiệt, lý thái tổ, tôn đức thắng, trường chinh, phạm văn đồng, nguyễn phú trọng, tô lâm, lê minh hưng, trần thanh mẫn, phạm minh chính, lương cường'),
  },
  {
    why: 'Không dùng tên gợi tới tôn giáo, tín ngưỡng.',
    words: list('phật, chúa trời, đức chúa, đức mẹ, thánh ala'),
    bare: list('phật tổ, thích ca, giê su, jesus, allah, muhammad'),
  },
  {
    why: 'Không mạo danh quản trị, cơ quan nhà nước hay báo chí.',
    words: list('đảng, nhà nước, chính phủ, quốc hội, công an, cảnh sát, quân đội, gm, mod, báo, đài'),
    bare: list('admin, quản trị, hệ thống, công an, cảnh sát, chính phủ, vnexpress, vtv, vov, tuổi trẻ, nhân dân'),
    inside: ['admin'],
  },
  {
    why: 'Tên có từ tục, xúc phạm hoặc kỳ thị.',
    words: list('địt, đụ, đéo, đĩ, lồn, cặc, buồi, chịch, cứt, óc chó, mọi rợ, pê đê'),
    bare: list('địt mẹ, đụ má, dmm, dcm, vcl, vkl, clgt, fuck, shit, bitch, sex, porn, nigger, nazi, hitler'),
    inside: ['fuck', 'ditme', 'duma', 'nigg', 'hitler', 'porn'],
  },
];

const hasPhrase = (text, phrase) => ` ${text} `.includes(` ${phrase} `) || text.replace(/ /g, '') === phrase.replace(/ /g, '');

export function checkName(raw) {
  const name = String(raw ?? '').normalize('NFC').trim();
  const fail = (error) => ({ ok: false, name, error });
  if (!name) return fail('Hãy đặt tên cho nhân vật.');
  if (/\s/u.test(name)) return fail('Tên không được có dấu cách.');
  if (/\d[\d .]{6,}\d/.test(name)) return fail('Không đưa số điện thoại hay giấy tờ vào tên.');
  if (/www|https?|\.(com|vn|net)/i.test(name)) return fail('Không đưa địa chỉ trang web vào tên.');
  const length = [...name].length;
  if (length < NAME_MIN || length > NAME_MAX) return fail(`Tên dài từ ${NAME_MIN} đến ${NAME_MAX} ký tự.`);
  if (!/^\p{L}[\p{L}\d]*$/u.test(name)) return fail('Chỉ dùng chữ và số; bắt đầu bằng chữ.');
  if (!/^[a-z\d ]*$/.test(plain(name.toLowerCase()))) return fail('Chỉ dùng chữ tiếng Việt hoặc chữ Latin.');
  if (/(.)\1{3,}/iu.test(name)) return fail('Không lặp một ký tự quá 3 lần.');

  // tách chỗ viết hoa (BácHồ, GMSơn) để bộ lọc vẫn thấy từng từ
  const low = name.replace(/(?<=\p{Ll})(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})/gu, ' ').toLowerCase();
  // chữ số chen giữa chữ (ad1m1n, f0ck) được đổi về chữ trước khi soát
  const leet = low.replace(/(?<=\p{L})[01345]|[01345](?=\p{L})/gu, (d) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's' })[d]);
  const bareInput = plain(leet) === leet;                        // người chơi gõ không dấu
  for (const rule of RULES) {
    const hit = [low, leet].some((t) => [...rule.words, ...rule.bare].some((w) => hasPhrase(t, w)))
      || (bareInput && rule.bare.some((w) => hasPhrase(leet, plain(w))))
      || (bareInput && rule.inside?.some((w) => leet.replace(/ /g, '').includes(w)));
    if (hit) return fail(rule.why);
  }
  return { ok: true, name, error: '' };
}

const FIRST = { nam: list('Phong, Sơn, Lâm, Hải, Khôi, Bão, Đá, Trầm, Kha, Vũ'), nu: list('Sương, Mây, Lam, Vy, Hạ, Mộc, Nhiên, Thảo, Quỳnh, Diệp') };
const LAST = list('Sóng, Rừng, Đảo, Khói, Đêm, Gió, Tro, Trăng, Biển, Sỏi');

/** Một cái tên gợi ý đúng luật. */
export function suggestName(hero, random = Math.random) {
  const pick = (a) => a[Math.floor(random() * a.length)];
  return `${pick(FIRST[hero] ?? FIRST.nam)}${pick(LAST)}`;
}
