// Toàn bộ số liệu cân bằng nằm ở đây để chỉnh nhanh, không phải lục trong logic.
export const CONFIG = {
  step: 1 / 60,                       // bước mô phỏng cố định (giây) – cần cho multiplayer sau này
  zoom: { min: 0.7, max: 1.8 },        // chụm hai ngón: thu nhỏ / phóng to tối đa bao nhiêu lần
  viewHeight: 1150,                    // chiều cao thế giới nhìn thấy trên màn hình ngang
  player: { speed: 350, radius: 18, maxHp: 100, maxHunger: 100 },
  stats: {
    hungerPerSec: 0.12,               // đói dần, ~14 phút từ đầy tới cạn
    thirstPerSec: 0.18,               // khát nhanh hơn đói, ~9 phút từ đầy tới cạn
    starveDamagePerSec: 0.5,          // mất máu khi đói cạn hoặc khát cạn
    safeHpFloor: 25,                  // trong khu an toàn, đói không làm HP xuống dưới mức này
    spawnRegenPerSec: 4,              // đứng trong trận pháp được hồi máu
    darkDamagePerSec: 3,              // chỉ áp dụng ở vùng KHÔNG an toàn
  },
  stalker: {                          // mắt đỏ rình trong bóng tối, áp dụng cả trên đảo chính
    first: 5, min: 9, max: 16,        // giây đứng trong tối trước đợt đầu / giữa các đợt
    warn: 2,                          // mắt hiện bấy lâu rồi mới cắn, kịp chạy về đèn
    bite: 0.2,                        // mất 20% máu tối đa
  },
  attack: { seconds: 0.5 },          // một cú đấm tay không; chưa có quái nên chưa tính sát thương
  respawnSeconds: 10,                 // chết xong phải đợi mới hồi sinh được
  drownPerSec: 0.1,                   // hết oxy: mất 10% máu tối đa mỗi giây
  recallSeconds: 1.5,                 // thời gian niệm "Biến về"
  dayNight: {
    day: 450, dusk: 150, night: 300,  // giây cho mỗi pha: cả ngày đêm 15 phút
    fade: 50,                         // chuyển mượt: cuối ngày tối dần, cuối đêm sáng dần
    duskDark: 0.45, nightDark: 0.9,   // độ tối tối đa (0..1)
  },
};
