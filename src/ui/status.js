// Đồng cổ, đá quý và thanh EXP phía trên thanh ô.
import { INK, rng, blob, line } from '../render/ink.js';
import { MONEY } from '../world/trade.js';
import { showMoney, gemIcon } from './coin.js';

const W = 286, H = 18, DPR = 2;

export function createStatus(me) {
  const root = document.getElementById('status'), canvas = document.getElementById('expbar');
  const coins = document.getElementById('wallet-coins'), gems = document.getElementById('wallet-gems');
  canvas.width = W * DPR; canvas.height = H * DPR;
  const g = canvas.getContext('2d');
  let drawn = null;

  function paint() {
    const r = rng(29), k = Math.max(0, Math.min(1, me.exp / me.expMax)), fill = k * (W - 10);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.clearRect(0, 0, W, H);
    blob(g, r, [[2, 3], [W / 2, 2], [W - 2, 3], [W - 3, H - 3], [W / 2, H - 2], [3, H - 2]], '#2b1d18', { width: 3, amp: 0.8, shade: 0.3 });
    if (fill > 2) blob(g, rng(31), [[5, 5], [5 + fill, 5], [4 + fill, H - 5], [5, H - 5]], '#6b7a3e', { width: 1.4, amp: 0.5, shade: 0.45, gap: 3.5 });
    for (let x = W / 5; x < W - 10; x += W / 5) line(g, [[x, 4], [x - 2, H - 4]], r, 1.6, INK, 0.5);     // vạch khắc
    const text = `Cấp ${me.level} · ${me.exp}/${me.expMax} EXP`;
    g.font = '13px "Patrick Hand", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = 3.5; g.strokeText(text, W / 2, H / 2 + 0.5);
    g.fillStyle = '#f0e6c8'; g.fillText(text, W / 2, H / 2 + 0.5);
  }

  return () => {
    root.hidden = me.dead;
    const key = `${me.coins} ${me.gems} ${me.level} ${me.exp} ${me.expMax} ${document.fonts.status}`;   // chữ tải xong thì vẽ lại
    if (key === drawn) return;
    drawn = key;
    showMoney(coins, `${me.coins} ${MONEY}`);
    gems.replaceChildren(String(me.gems), gemIcon());
    paint();
  };
}
