// Tài khoản và lưu tiến trình trên máy (localStorage). Chỉ logic; `store` truyền vào để test được.
// Chưa có máy chủ: không mật khẩu, người chơi sửa được dữ liệu. Làm PvP thì phải chuyển lên server.
import { ITEMS } from '../world/items.js';

const KEY = 'dkn-accounts';
const NUMBERS = ['level', 'exp', 'expMax', 'hp', 'maxHp', 'hunger', 'thirst', 'coins', 'gems'];

export function snapshot(p) {
  const out = Object.fromEntries(NUMBERS.map((k) => [k, p[k]]));
  if (p.dead) Object.assign(out, { hp: p.maxHp, hunger: p.maxHunger, thirst: p.maxThirst });   // chết rồi tải lại = hồi sinh
  return { ...out, bag: p.bag.map((s) => s && { ...s }), bait: p.bait, held: p.held, boatType: p.boatType, boats: [...(p.boats ?? [])] };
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
}

const idOf = (name) => name.normalize('NFC').toLowerCase();

export function createAccounts(store) {
  const read = () => {
    try { return JSON.parse(store.getItem(KEY)) ?? {}; } catch { return {}; }   // bị chặn hoặc dữ liệu hỏng
  };
  const write = (all) => {
    try { store.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
  };
  return {
    list: () => Object.values(read()).sort((a, b) => b.at - a.at),
    has: (name) => idOf(name) in read(),
    save(character, data) {
      const all = read(), { name, hero, look } = character;
      all[idOf(name)] = { name, hero, look, data, at: Date.now() };
      return write(all);
    },
    remove(name) { const all = read(); delete all[idOf(name)]; return write(all); },
  };
}
