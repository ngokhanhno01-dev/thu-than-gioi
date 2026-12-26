// Tài khoản và lưu tiến trình trên máy (localStorage). Chỉ logic; `store` truyền vào để test được.
// Chưa có máy chủ: không mật khẩu, người chơi sửa được dữ liệu. Làm PvP thì phải chuyển lên server.
import { ITEMS } from '../world/items.js';

const KEY = 'dkn-accounts';
const NUMBERS = ['level', 'exp', 'expMax', 'hp', 'maxHp', 'hunger', 'thirst', 'coins', 'gems'];

export function snapshot(p) {
  const out = Object.fromEntries(NUMBERS.map((k) => [k, p[k]]));
  if (p.dead) Object.assign(out, { hp: p.maxHp, hunger: p.maxHunger, thirst: p.maxThirst });   // chết rồi tải lại = hồi sinh
  return { ...out, bag: p.bag.map((s) => s && { ...s }), bait: p.bait, held: p.held, boatType: p.boatType, boats: [...(p.boats ?? [])], boatHp: { ...p.boatHp } };
}

export function restore(p, data) {
  if (!data) return;
  for (const k of NUMBERS) if (Number.isFinite(data[k])) p[k] = data[k];
  p.bag.forEach((_, i) => { const s = data.bag?.[i]; p.bag[i] = s && ITEMS[s.type] ? { ...s } : null; });
  p.bait = ITEMS[data.bait] ? data.bait : null;
  p.held = p.bag[data.held] ? data.held : null;
  p.boats = [...(data.boats ?? [])];
  p.boatType = p.boats.includes(data.boatType) ? data.boatType : 'raft';
  p.hasBoat = p.boats.length > 0;
  p.boatHp = { ...data.boatHp };
}

const idOf = (name) => name.normalize('NFC').toLowerCase();

/** Tên đăng nhập: khác tên nhân vật, chỉ để vào game. */
export const checkUser = (user) => (/^[a-zA-Z0-9]{4,20}$/.test(user) ? '' : 'Tài khoản dài 4–20 ký tự, chỉ chữ không dấu và số.');

export const PASS_MIN = 6, PASS_MAX = 32;
export function checkPassword(pass) {
  if (/\s/u.test(pass)) return 'Mật khẩu không được có dấu cách.';
  if (pass.length < PASS_MIN || pass.length > PASS_MAX) return `Mật khẩu dài từ ${PASS_MIN} đến ${PASS_MAX} ký tự.`;
  return '';
}

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Không bao giờ lưu mật khẩu gốc: chỉ lưu muối và bản băm PBKDF2. */
async function digest(pass, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}

/**
 * Khuôn tài khoản: mọi hàm đều async và trả { ok, record, error }. Lên online chỉ cần viết bản gọi máy chủ
 * có cùng các hàm này (register, login, save, remove, has, list), giao diện giữ nguyên.
 */
export function createAccounts(store) {
  const read = () => {
    try { return JSON.parse(store.getItem(KEY)) ?? {}; } catch { return {}; }   // bị chặn hoặc dữ liệu hỏng
  };
  const write = (all) => {
    try { store.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
  };
  const fail = (error) => ({ ok: false, error });
  const secret = async (pass) => {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    return { salt, hash: await digest(pass, salt) };
  };

  async function login(name, pass) {                // name: tên đăng nhập
    const record = read()[idOf(name)];
    if (!record) return fail('Không có tài khoản này.');
    const bad = checkPassword(pass);
    if (bad) return fail(bad);
    if (!globalThis.crypto?.subtle) return fail('Hãy mở game bằng địa chỉ https.');
    if (!record.auth) {                                        // tài khoản cũ chưa có mật khẩu: đặt luôn lần này
      const auth = await secret(pass), all = read();
      all[idOf(name)].auth = auth;
      write(all);
    } else if (await digest(pass, record.auth.salt) !== record.auth.hash) return fail('Sai mật khẩu.');
    return { ok: true, record: { ...record, user: record.user ?? record.name } };   // bản cũ: tài khoản trùng tên nhân vật
  }

  return {
    list: () => Object.values(read()).sort((a, b) => b.at - a.at),
    has: (name) => idOf(name) in read(),
    login,
    async register({ user, name, hero, look }, pass) {
      const bad = checkUser(user) || checkPassword(pass);
      if (bad) return fail(bad);
      if (idOf(user) in read()) return fail('Máy này đã có tài khoản đó.');
      if (!globalThis.crypto?.subtle) return fail('Hãy mở game bằng địa chỉ https.');
      const auth = await secret(pass), all = read();
      all[idOf(user)] = { user, name, hero, look, data: null, at: Date.now(), auth };
      write(all);                                              // trình duyệt chặn lưu thì vẫn cho chơi
      return { ok: true, record: all[idOf(user)] };
    },
    async save({ user }, data) {
      const all = read(), record = all[idOf(user)];
      if (!record) return false;
      Object.assign(record, { data, at: Date.now() });
      return write(all);
    },
    async remove(name, pass) {
      const result = await login(name, pass);
      if (!result.ok) return result;
      const all = read();
      delete all[idOf(name)];
      write(all);
      return { ok: true };
    },
  };
}
