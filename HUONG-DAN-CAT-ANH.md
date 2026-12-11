# HƯỚNG DẪN CẮT ẢNH THÚ (người dùng chốt 10/12/2026) - Claude nào làm bước 1a của vùng nào cũng PHẢI theo file này

Lý do: các phiên trước cắt phạm vạch lưới, lem sang frame khác, hoặc trim sát vật làm thú nhảy vị trí khi chạy animation.

## Lệnh (chạy ở gốc repo, cần `pip install pillow numpy`)
```
python3 tools/cat_luoi.py --src assets/thu-vung/<vung> --out assets/thu-game/<vung>-luoi --cols 4 \
    <ten>:<so hang> <ten>:<so hang> ...      # vd: heorung:4 boss-gaucodai:5
```
- `<ten>` là tên file PNG không có đuôi. Thú thường 4 hàng, boss 5 hàng (CHỜ XÁC NHẬN số cột/hàng bằng cách XEM ẢNH GỐC trước; vùng khác có thể khác, Rừng Rậm là 4 cột).
- Mặc định xuất `<ten>/<ten>_sheet.webp` (lossless, nền trong suốt, giữ bố cục lưới) + `ket-qua.json`. Thêm `--frames-le` nếu cần PNG lẻ `<ten>_01.png...` (nặng, ĐỪNG đẩy lên repo, gửi người dùng qua zip).
- Các tham số: `--tol` (dung sai màu nền, mặc định 20), `--min-inset` (lùi viền tối thiểu, mặc định 3), `--max-inset` (mặc định 12).

## Sau khi cắt: sinh meta cho game
`python3 tools/tao_meta_luoi.py assets/thu-game/<vung>-luoi` -> ghi `<ten>/<ten>.json` (khung = cả ô lưới, neo chân chung mọi khung, `hn` = cao thân khung đứng) cùng định dạng `thu.js` đọc. Hàng ảnh chỉ 4 khung thì khai báo `nChay: 4` + `buoc: 0.135` cho loài trong `thu.js`.

## Quy trình tool làm (đúng yêu cầu người dùng, KHÔNG làm thủ công, KHÔNG trim)
1. Chia lưới ĐỀU: rộng/số cột, cao/số hàng. Frame đồng kích thước trong 1 ảnh để thú không nhảy khi animation.
2. Lùi viền vào trong để bỏ vạch lưới đen. **Vạch dày ~7 px nên lùi 3 px KHÔNG đủ**: tool tự tăng mức lùi (3 -> 12) đến khi vòng ngoài mọi frame hết vạch đen. Ảnh nào đã lùi 12 vẫn dính (vạch lưới NGHIÊNG, vd boss-gaucodai trượt ~8 px qua 5 hàng): tool chuyển sang **bám vạch thật** (tìm vạch quanh từng ranh ô, đặt khung đồng kích thước vào giữa ô thật). KHÔNG lùi 30 px (mất ~22% ô).
3. Màu nền: lấy pixel góc trên-trái ô SAU khi lùi; góc còn nhiễu thì lấy màu chủ đạo của viền ô.
4. Xóa nền = trong suốt: (a) pixel trong dung sai `--tol` quanh màu mẫu; (b) **nền có vignette (tối dần ra mép, vd raptor góc (65,161,60), giữa (20,255,10)) nên một mình bước (a) bỏ sót nền**, tool xóa thêm theo độ trội màu nền: xanh chroma = G - max(R,B), hồng = min(R,B) - G, ngưỡng = 45% độ trội trung vị của ảnh (tối thiểu 50). Cách này không đụng thân thú màu xanh ngọc (raptor). Muốn đổi sang loại nền khác (trắng, xám) thì phải sửa `dom()`/loại nền trong tool.

## Đầm Lầy (10/12/2026)
Lệnh đã dùng:
```
python3 tools/cat_luoi.py --src assets/thu-vung/dam-lay --out assets/thu-game/dam-lay-luoi --cols 4 --don-mep \
    cockhonglo:4 ruada:4 slimedoc:4 chuongchuong:4 hoaanthit:4 boss-casau:5 boss-retdoc:5 boss-vuanam:5 boss-hydra:5
```
- Thêm nền **tím** (cockhonglo) và **xanh dương** (ruada): chỉ xoá theo dung sai màu + màu bóng đổ (`BONG`), không xoá theo độ trội (tránh ăn u tím / pha lê xanh).
- `boss-retdoc`, `boss-vuanam`, `boss-hydra`: **hàng không cao bằng nhau** (vd 203/189/180/178/190 px) nên cắt theo vạch thật, khung canh đáy.
- `boss-casau`: khử ám hồng ở rìa thân (`KHU_VIEN`).

## BẮT BUỘC KIỂM TRA SAU KHI CẮT (đừng báo xong khi chưa soi)
- Xếp sheet lên nền tối (vd `(40,60,90)`) rồi XEM ẢNH: không vạch đen, không viền hồng/xanh quanh thân, không mất thân, hiệu ứng không bị cắt cụt lạ.
- Mỗi frame: tỉ lệ pixel trong suốt phải >= ~30% (frame gần 0% nghĩa là xóa nền thất bại), không còn pixel đen xuyên vòng ngoài.
- Lỗi đã biết (từ ảnh gốc, chấp nhận, báo người dùng): vệt khói VFX hàng cuối ám xanh/tím nhẹ; hiệu ứng chạm vạch lưới bị cắt phẳng ở mép khung.

## Báo cáo cho người dùng
Ghi bảng: ảnh / lưới (cột x hàng) / kích thước MỖI FRAME (rộng x cao) / mức lùi (hoặc "bám vạch thật"). Người dùng cần số frame để cấu hình code game. Gửi ảnh xem thử (đặt trên nền tối) và nói rõ link GitHub; điện thoại hay không hiện file đính kèm.

## Việc KHÔNG làm
- Không ghi đè `assets/thu-game/<vung>/` (bản gói trim `xu_ly_thu.py`, game đang dùng) khi chưa được người dùng duyệt; xuất ra thư mục `<vung>-luoi`.
- Không đẩy PNG lẻ lên repo (nặng ~17 MB mỗi vùng).
- Không ghi token vào repo hay `.git/config` (dùng `git -c http.extraHeader=...` khi clone/push).
- Với repo clone thưa (sparse), thêm file mới bằng `git add --sparse <đường dẫn>`.

## Sa Mạc (10/12/2026)
Lệnh đã dùng (ảnh gốc 1672x941, nền xanh chroma, riêng `ranhomang` nền hồng):
```
python3 tools/cat_luoi.py --src assets/thu-vung/sa-mac --out assets/thu-game/sa-mac-luoi --cols 4 --don-mep \
    lacda:4 thanlan:4 dadieu:4 bocap:4 slimecat:4 ranhomang:4 boss-giuncat:5 boss-nhansu:5 boss-bohung:5 boss-daibang:5
python3 tools/tao_meta_luoi.py assets/thu-game/sa-mac-luoi
```
- 4 boss có hàng không cao bằng nhau (như boss Đầm Lầy) nên tool tự cắt theo vạch thật, khung canh giữa ngang + canh đáy.
- `thanlan` hàng 3 khung 3 là khung mờ (ẩn mình), giữ nguyên độ mờ, không tách sạch.

## Núi Tuyết (11/12/2026)
Ảnh gốc 1672x941, 7 thú nền xanh chroma, 4 boss nền hồng (thân boss xanh tím nên không bị ăn):
```
python3 tools/cat_luoi.py --src assets/thu-vung/nui-tuyet --out assets/thu-game/nui-tuyet-luoi --cols 4 --don-mep \
    soituyet:4 voimamut:4 tuanloc:4 slimephale:4 cutuyet:4 caotuyet:4 tinhlinhtuyet:4 boss-rongbang:5 boss-gautuyet:5 boss-yeti:5 boss-phuonghoang:5
python3 tools/tao_meta_luoi.py assets/thu-game/nui-tuyet-luoi
```
- `tuanloc` vạch hơi nghiêng nên tool tự bám vạch thật; 4 boss cắt theo vạch thật (hàng không đều).

## Núi Lửa (11/12/2026)
Lệnh đã dùng (ảnh gốc 1672x941, lưới 4 cột; thú thường 4 hàng, boss 5 hàng):
```
python3 tools/cat_luoi.py --src assets/thu-vung/nui-lua --out assets/thu-game/nui-lua-luoi --cols 4 --don-mep \
    chienma:4 khunglongbasung:4 tegiac:4 thanglanbay:4 slimedungnham:4 kynhong:4 chosan:4 doilua:4 \
    boss-hoalong:5 boss-golem:5 boss-trex:5 boss-tinhlinhhoaphuong:5
python3 tools/tao_meta_luoi.py assets/thu-game/nui-lua-luoi
```
- Nền **hồng** (chienma, khunglongbasung), còn lại nền xanh; tool tự nhận. Thân thú màu cam / đỏ / lửa không bị ăn.
- `chosan` phải lùi viền 6 px, các ảnh khác 3-4 px; 4 boss: "bám vạch thật".
- Lỗi đã biết (từ ảnh gốc, chấp nhận): vài hiệu ứng bụi / khói (vd `tegiac` hàng 2-3) chạm vạch lưới nên bị cắt phẳng ở mép khung; viền xanh nhạt nhẹ quanh vài VFX lửa.
