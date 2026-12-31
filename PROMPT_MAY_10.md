# Prompt vẽ máy quay cấp 7–10 (đưa GPT)

Cách dùng: mỗi lần gửi 1 prompt. Đính kèm `assets/ui/khung_may_6.png` (khung) hoặc `can_gat_6.png` + `de_gat_6.png` (cần gạc).
Vẽ xong gửi lại cho Claude; tên file: `khung_may_7..10.png`, `can_gat_7..10.png`, `de_gat_7..10.png`.

## A. Khung máy (dán phần chung + 1 dòng cấp)

```
Vẽ khung máy quay (slot machine) pixel art cho game fantasy, nâng cấp từ ảnh đính kèm.
Bắt buộc:
- Ảnh vuông 1254x1254, nền một màu hồng tím #FF00FF, không đổ bóng ra nền.
- GIỮ NGUYÊN lưới 3x3 ô cửa: đúng vị trí, kích thước, khoảng cách như ảnh đính kèm. Lòng ô màu nâu đen phẳng, trống, không vật gì che vào ô.
- Giữ nguyên kích thước thân khung; trang trí chỉ thêm ở viền, đỉnh, đáy. Toàn bộ khung nằm trong vùng x 40–1005, y 30–1150; bên phải để trống cho cần gạc.
- Không vẽ cần gạc, mũi tên, chữ, số, nhân vật.
- Cùng phong cách pixel art, viền đen đậm, nhìn thẳng chính diện, đối xứng.
Chủ đề cấp này: <DÒNG CẤP>
```

- Cấp 7 — HOẢ LONG: vàng sẫm và đỏ lửa, hai đầu rồng ở góc trên, cánh rồng xoè, hồng ngọc đỏ, lửa cháy dọc hai cột.
- Cấp 8 — BĂNG LÔI: bạch kim và xanh băng, pha lê băng nhọn mọc ở đỉnh và đáy, tia sét xanh quấn quanh cột, phượng hoàng băng trên đỉnh.
- Cấp 9 — HƯ KHÔNG: đen tím và vàng, vầng nhật thực sau đỉnh khung, tinh thể tím lơ lửng, dải ngân hà chảy dọc cột.
- Cấp 10 — THẦN GIỚI (tối thượng): vàng trắng rực sáng, hào quang mặt trời lớn sau đỉnh, ba đôi cánh thiên thần, vương miện thần với viên ngọc ngũ sắc, phải nhìn sang trọng hơn hẳn mọi cấp trước.

## B. Cần gạc (dán phần chung + đúng dòng cấp ở trên)

```
Vẽ cần gạt máy quay pixel art, cùng bộ với 2 ảnh đính kèm, gồm 2 phần đặt cạnh nhau, không chạm nhau:
bên trái là TAY GẠT (cần thẳng đứng, núm tròn/ngọc ở đầu), bên phải là ĐẾ gắn vào cạnh máy.
Giữ đúng dáng, tỉ lệ, điểm khớp nối như ảnh đính kèm; chỉ đổi trang trí.
Nền một màu #FF00FF, không chữ, không bóng đổ, viền đen đậm.
Chủ đề cấp này: <DÒNG CẤP>
```
