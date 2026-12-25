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
    if (fishing?.phase === 'nibble') vibrate([[90], [150], [250]][sizeTier(fishing.cm)]);
    else if (fishing?.phase === 'bite') vibrate([400, 80, 400, 80, 500]);
    else if (was.startsWith('bite')) vibrate(0);                 // giật hay hụt thì ngừng rung
  };
}
