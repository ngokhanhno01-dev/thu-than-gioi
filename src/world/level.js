// Cấp độ (chủ dự án duyệt 26/12): EXP từ câu cá, lên cấp chỉ tăng máu. Không khoá cá theo cấp.
import { TIERS } from './fish.js';

export const MAX_LEVEL = 2000;
export const HP_PER_LEVEL = 5;
export const expNeed = (level) => 20 + 10 * level;

/** EXP một con cá = (5 + số ký) × hệ số bậc × (cấp đảo ÷ 5). Hệ số bậc nằm ở TIERS. */
export const fishExp = (kg, tier, islandLevel = 5) => Math.round((5 + kg) * TIERS[tier].exp * (islandLevel / 5));

/** Cộng EXP, lên được mấy cấp thì trả về bấy nhiêu. Tới cấp tối đa thì thanh đầy và đứng yên. */
export function gainExp(p, amount) {
  let ups = 0;
  p.exp += amount;
  while (p.level < MAX_LEVEL && p.exp >= p.expMax) {
    p.exp -= p.expMax;
    p.level++;
    p.expMax = expNeed(p.level);
    p.maxHp += HP_PER_LEVEL;
    p.hp += HP_PER_LEVEL;
    ups++;
  }
  if (p.level >= MAX_LEVEL) p.exp = Math.min(p.exp, p.expMax);
  return ups;
}
