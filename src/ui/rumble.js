// Rung điện thoại theo cá: nhẹ mỗi lần rỉa, mạnh khi đớp. Cá càng to rung càng đậm.
import { BITE, sizeTier } from '../world/fishing.js';

export function createRumble(vibrate = (p) => globalThis.navigator?.vibrate?.(p)) {
  let last = '';
  return (fishing) => {
    const beat = fishing?.phase === 'nibble' ? Math.floor(fishing.pt / BITE.nibble) : '';
    const key = fishing ? `${fishing.phase}${beat}` : '';
    if (key === last) return;
    const was = last;
    last = key;
    if (fishing?.phase === 'nibble') vibrate([[25], [45], [90]][sizeTier(fishing.cm)]);
    else if (fishing?.phase === 'bite') vibrate([220, 60, 220, 60, 300]);
    else if (was.startsWith('bite')) vibrate(0);                 // giật hay hụt thì ngừng rung
  };
}
