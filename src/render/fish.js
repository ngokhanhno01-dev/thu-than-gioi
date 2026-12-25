// Hình cá: ảnh trong assets/fish/ (chủ dự án duyệt 26/12, ngoại lệ duy nhất của luật “mọi hình vẽ bằng code”).
// Đầu quay trái, gốc ở giữa hình, con nào cũng dài đúng LONG đơn vị.
import { FISH } from '../world/fish.js';

export const LONG = 186;
export const fishUrl = (id) => new URL(`../../assets/fish/${id}.webp`, import.meta.url);

// node (test) không có Image
const images = typeof Image === 'undefined' ? {} : Object.fromEntries(FISH.map((f) => [f.id, Object.assign(new Image(), { src: fishUrl(f.id).href })]));

/** Xong khi ảnh tải hết. Phải đợi trước khi dựng balo: icon chỉ vẽ một lần. Ảnh lỗi thì game vẫn chạy. */
export const fishReady = Promise.all(Object.values(images).map((img) => img.decode().catch(() => console.warn('Không tải được', img.src))));

export function paintFish(g, id) {
  const img = images[id];
  if (!img?.naturalWidth) return;
  const h = (LONG * img.naturalHeight) / img.naturalWidth;
  g.save();
  g.imageSmoothingQuality = 'high';                 // cá nhỏ trên tay khỏi răng cưa
  g.drawImage(img, -LONG / 2, -h / 2, LONG, h);
  g.restore();
}
