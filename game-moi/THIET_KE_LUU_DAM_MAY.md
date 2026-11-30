# THIẾT KẾ LƯU ĐÁM MÂY — BƯỚC 1 (khảo sát, chưa sửa code)

Nguồn: quét nhánh `demo-thu-moi` (`game-moi/*.js`, `index.html`, `51-thu-moi.js`).
Kích thước là ƯỚC TÍNH TỪ CODE, chưa đo khi chạy thật.

## 1. Danh sách khóa

### A. NÊN lưu đám mây (tiến trình người chơi)
| Khóa | Module | Nội dung | Cỡ ước tính |
|---|---|---|---|
| `ttg_moi_thu_v1` | 54-thu-than | kho thú `[{uid,id,tien,chiso}]`, KHÔNG giới hạn số thú | ~100–150 B/con (1000 con ≈ 150 KB) |
| `ttg_moi_thu_ratran_v1` | 54 | uid thú ra trận | <1 KB |
| `ttg_moi_thu_tha_v1` | 54 | danh sách thú đã thả | nhỏ |
| `ttg_moi_v1` | index.html | thú đứng ở sảnh `{thu,bm}` | <1 KB |
| `ttg_moi_balo_v1` | 53-balo | kho đồ `{id:số lượng}` (CAP 100 ô) | vài KB |
| `ttg_moi_balo_khoa_v1`, `ttg_moi_balo_xep_v1` | 53 | khóa đồ, kiểu xếp | nhỏ |
| `ttg_moi_trangbi_v1` | 55-trang-bi | trang bị | vài KB |
| `ttg_moi_tien` | 66-tien-te | `{tt,ttt}` | <1 KB |
| `ttg_moi_dv`, `ttg_moi_vung` | 80-danh-vong | số loài đã giết, vùng đang chọn | vài KB |
| `ttg_moi_nhiemvu_v2` | 109-nhiem-vu | nhiệm vụ ngày/tuần | vài KB |
| `ttg_moi_npc_v1` | 87-npc | thiện cảm NPC | nhỏ |
| `ttg_moi_thap_save` | 118 | vé + tầng đã mở | <1 KB |
| `ttg_moi_bt_pity_v1` | 117 | bộ đếm pity Shiny/Prismatic | nhỏ |
| `ttg_moi_dg_dabat_v1` | 108-do-giam | thú đã từng bắt | nhỏ |
| `ttg_moi_cuahang_lm` / `_mua` / `_chau` | 85-cua-hang | mốc làm mới, lượt mua, 3 ô Ngũ Thú Châu | nhỏ |
| `ttg_moi_starter_v1` | 65-chon-thu-dau | thú đầu đã chọn | <1 KB |
| `ttg_moi_nhanvat_v1`, `_skin_v1`, `_khoa_v1` | 64b / 65 / 90 | nhân vật, skin, khóa | nhỏ |
| `ttg_map_boss_<slug>` (mỗi vùng) | 89-tham-hiem-map | mốc hồi boss vùng (timestamp) | ~15 B × 9 vùng |
| `ttg_moi_intro_v1`, `ttg_moi_intro_v2` | 85-video-gioi-thieu | cờ đã xem video (THEO TÀI KHOẢN, đã chốt) | <1 KB |
| `ttg_moi_moall` | 80-danh-vong | nút admin "Mở all map" (THEO TÀI KHOẢN, đã chốt) | <1 KB |

### B. KHÔNG lưu đám mây (theo máy)
- `ttg_moi_layout_v1` (bố cục nút), `ttg_moi_hd` (khung HD) — cài đặt giao diện.
- `ttg_btg_v1` — DB boss Thần `{lan (dùng chung), khoa (15 giây)}`: để THEO MÁY tới khi làm online (sẽ chuyển lên Realtime Database, chia khu 10 người/khu).
- `ttg_moi_nhanvat_ten_v1` — tên nhân vật = biệt danh tài khoản (lấy từ `TTGACC.nick`, không lưu riêng).
- `ttg_map_mask_<vùng>` — bản nháp vẽ mask của dev, không phải dữ liệu người chơi.
- `ttg_btg_uid` — uid tạm; sẽ thay bằng uid đăng nhập thật.
- `ttg_luat_demo` (sessionStorage), `ttg_dh_own` (khóa cũ, code đã tự xóa).
- Cache Service Worker (`ttg-moi-vNN`, `ttg-moi-data`) — không phải localStorage.

## 2. Phát hiện quan trọng (prompt gốc chưa tính tới)

1. **Có khóa KHÔNG mang tiền tố `ttg_moi_`**: `ttg_btg_v1`, `ttg_btg_uid`, `ttg_map_boss_*`, `ttg_map_mask_*`. Nếu sao lưu/xóa theo tiền tố `ttg_moi_*` sẽ sót chúng. → Dùng **danh sách trắng khai báo rõ** (khóa cố định + tiền tố `ttg_map_boss_`), dùng chung cho: đẩy lên, khôi phục, xuất/nhập file, Xóa dữ liệu, Đăng xuất.
2. **Rò dữ liệu giữa tài khoản**: `XOA_KHI_MO` không đụng các khóa ngoài tiền tố, nên đổi tài khoản trên cùng máy sẽ giữ lại `ttg_map_boss_*`, `ttg_btg_v1`. → Khi Đăng xuất / đổi tài khoản phải xóa TOÀN BỘ danh sách trắng (gồm cả khóa ngoài tiền tố) rồi reload.
3. **`65-chon-thu-dau.js` tự XÓA TRẮNG mọi `ttg_moi_*`** khi bấm xác nhận chọn thú đầu (dòng ~107–110). Tài khoản đã có dữ liệu đám mây mà vẫn bị hiện màn chọn thú đầu thì sẽ xóa sạch tiến trình. → Chỉ hiện màn này khi tài khoản chưa có `ttg_moi_starter_v1` (kể cả sau khi khôi phục đám mây), và không đẩy lên trước khi khôi phục xong.
4. **Module đọc localStorage lúc nạp trang** (54, 53, 66, 80, 109...) và còn tự `save()` bằng dữ liệu trong bộ nhớ. Ghi đè localStorage rồi để trang tiếp tục chạy sẽ bị module ghi đè ngược. → Khôi phục = ghi khóa → đặt cờ chống vòng lặp → `location.reload()` ngay; trong lúc khôi phục chặn mọi lần đẩy lên (kể cả `pagehide`).
5. **Tài liệu `saves/{uid}` đang dùng chung với trường `raw` của game cũ.** Giới hạn 1 MB tính cho CẢ tài liệu; `raw` của người chơi cũ có thể đã lớn. → Kiểm tra kích thước `raw` thật; nếu lo ngại thì chỉ cho phép đẩy khi `moi` + phần còn lại < ~900 KB.

## 3. Kích thước tổng

- Người chơi bình thường: **dưới ~100 KB**. Xấu nhất (hàng nghìn thú): ~300 KB. Đều dưới 1 MB.
- **Đề xuất: bản đầu KHÔNG nén** (đơn giản, dễ gỡ lỗi). Thêm bước kiểm tra: nếu chuỗi `moi` > ~700 KB thì cảnh báo và chuyển sang nén gzip + base64 (`CompressionStream`). Đây là điểm cần đo lại bằng dữ liệu thật.
- Quota Spark: mỗi lần đẩy = 1 lượt ghi. Chỉ đẩy khi hash đổi, tối thiểu 60 giây/lần.

## 4. Cách khôi phục (đề xuất)

Thứ tự khởi động: `51-thu-moi.js` → `84-tai-truoc.js` → **[MỚI] `86-dang-nhap.js`** → video giới thiệu → màn chờ.

1. Chưa đăng nhập → chặn, hiện bảng đăng nhập.
2. Đăng nhập xong, tải `saves/{uid}.moi`.
3. Đám mây mới hơn máy → ghi mọi khóa trong danh sách trắng vào localStorage, đặt `sessionStorage.ttg_restored=<t>`, `location.reload()` **đúng 1 lần** (có cờ nên không lặp).
4. Máy mới hơn đám mây → đẩy lên, không reload.
5. Máy và đám mây chưa có gì (tài khoản mới) → để người chơi qua màn chọn thú đầu, rồi đẩy lần đầu.
6. Ngắt mạng → vẫn chơi bằng localStorage, cảnh báo nhẹ, thử lại sau.

Vì chính `51-thu-moi.js` nạp đầu tiên nhưng các module game đã nạp trước khi màn đăng nhập xong, **"ghi rồi reload" an toàn hơn "chạy trước khi module nạp"**.

## 5. Quyết định đã chốt (30/11/2026)

1. BỎ chơi khách: bắt buộc đăng nhập.
2. Cờ video giới thiệu theo TÀI KHOẢN; `ttg_moi_moall` theo TÀI KHOẢN.
3. `ttg_btg_v1` để theo máy tạm thời; về sau chuyển lên online.
4. Tên nhân vật = biệt danh tài khoản.
5. Thám hiểm trực tuyến: chia khu 1,2,3... mỗi khu 10 người; boss Thần chạy sang khu ngẫu nhiên (nên chỉ chọn khu đang có người). Làm sau BƯỚC 5, thiết kế riêng. Chưa công khai nên chưa cần Firebase Blaze; bảo mật mức cơ bản (luật chỉ cho ghi vào nút của chính uid).
6. Đổi biệt danh miễn phí tạm thời (game cũ thu xu tăng dần, chưa chốt cho game mới).
