# Vong linh — ý đã duyệt (31/12). Theo `LUAT_TOC.md`

Chất riêng: chết vẫn có ích. Người chơi xếp xem ai gục trước, hồn dồn vào ai.

Đã bỏ Cổng âm (người dùng, 01/01/2027): cơ chế cho tướng để dành cho tộc khác.

## Hồn bám (người dùng chốt hướng 01/01/2027) — luật chung cả tộc
- Đồng minh gục thì thành hồn ma, bay tới bám đồng minh còn sống gần nhất và cho buff.
- Con đang giữ hồn mà gục thì mọi hồn nó giữ, cùng hồn của nó, bay tiếp. Sân 9 tướng: con cuối có 8 hồn.

Đã duyệt (người dùng, 01/01/2027; số nháp):
- Buff theo vai con đã gục, mỗi hồn: cận +10% công; xa +10% tốc đánh; sát +6% hút máu; đỡ +8% máu tối đa (hồi luôn phần đó) và +8 giáp, kháng; hỗ +6 mana mỗi giây (lính không mana: hồi 1,5% máu mỗi giây). Màu hồn theo vai.
- Hồn bay mất 1 giây mới có tác dụng. Bằng khoảng cách thì chọn ô số nhỏ hơn.
- Quân gọi thêm (xương khô, bia mộ, đầu lâu) không để lại hồn, không nhận hồn.
- Khắc chế: dồn đánh con đang gom hồn, giết nó trước khi gom đủ; đừng để hàng đỡ địch gục sớm.
- Nút cân bằng chung: `VL_K`.

## Tộc nhỏ — ĐÃ DUYỆT (01/01/2027)
| Tộc nhỏ | Mốc | Trò | Khắc chế |
|---|---|---|---|
| Ráp xương | 2/4 | Gục thì để lại đống xương, 4 giây sau đứng dậy 35% máu (1 lần); gục hẳn mới thành hồn | Đánh lan làm tan đống xương |
| Di mệnh | 2/3 | Hồn của họ tới nơi thì con nhận được khiên | Dồn sát thương lúc khiên vỡ |
| Oán linh | 2/3 | Hồn của họ cho buff gấp đôi | Giữ họ sống càng lâu càng tốt, đánh con khác trước |
| Xác nổ | 2/3 | Gục thì nổ, sát thương theo máu tối đa | Đứng giãn, kết liễu từ xa |
| Nhặt xương | 2/3 | Đồng đội gục gần đó thì đắp xương thành khiên (có trần) | Hạ con Nhặt xương trước |
| Vật chủ | 2/3 | Giữ từ 3 hồn thì to lên, đòn đánh lan | Giết trước khi đủ 3 hồn |
| Hồn chiến | 2/3 | Cứ đòn thứ 4, mỗi hồn đang giữ đánh ké 1 đòn 20% công | Khiên, giáp |
| Tử vương | 1 | Riêng Truyền thuyết: 1 lần/trận, khi 3 quân ta gục thì mọi hồn cho buff gấp đôi trong 5 giây | Hạ Nữ chúa trước |

Lối chơi: Vua hồn (Vật chủ + Hồn chiến: dồn hết vào một con), Tường xương (Ráp xương + Nhặt xương), Bom cảm tử (Xác nổ + Ráp xương), Nối chí (Di mệnh + Oán linh).

## 20 lính — ĐÃ DUYỆT (01/01/2027). Đã code (vonglinh.js), chưa cân; số là NHÁP

Chia vai: cận 4, xa 4, sát 4, đỡ 5, hỗ 3. Mỗi vai có 1 Thường và 1 Huyền thoại/Truyền thuyết.
BĐ = bị động, CĐ = chủ động. "×2" = sát thương bằng 2 lần công. "Mẫu" = lấy chỉ số con Nhân cùng vai, bậc.
Tộc nhỏ viết tắt: Ráp (Ráp xương), Di (Di mệnh), Oán (Oán linh), Nổ (Xác nổ), Nhặt (Nhặt xương), Chủ (Vật chủ), Chiến (Hồn chiến).

| # | Tên (file) | Vai, bậc | Mẫu | Tộc nhỏ | Kỹ năng | ★★★ |
|---|---|---|---|---|---|---|
| 1 | Xác lính (xaclinh) | cận T | danbinh | Ráp, Nổ | BĐ: dưới nửa máu thì đánh nhanh hơn 30% | Nhanh hơn 80%, đòn đánh lan |
| 2 | Phu ném sọ (nemso) | xa T | linhnemda | Nhặt, Chiến | CĐ: ném sọ ×2, vỡ mảnh trúng địch cạnh | Ném 3 sọ vào 3 địch gần nhất |
| 3 | Kẻ trộm mộ (tromo) | sát T | trinhsat | Nhặt, Di | BĐ: mỗi quân gục (cả hai phe) thì +6% công, tối đa 5 | +15% mỗi lần, tối đa 8 |
| 4 | Phu khiêng quan (khiengquan) | đỡ T | gaccong | Ráp, Chủ | BĐ: nắp quan tài giảm 30% sát thương đòn xa | Giảm 60%, che cả con đứng sau |
| 5 | Phu kèn đám tang (phuken) | hỗ T | linhco | Di, Oán | CĐ: thổi kèn, đồng đội gần +20% công 4 giây | Cả đội; ai gục trong lúc đó thì nán lại đánh 2 giây |
| 6 | Kiếm sĩ xương (kiemxuong) | cận H | linhgiao | Ráp, Nhặt | BĐ: đòn thứ 3 chém 2 địch trước mặt | Chém cả hàng |
| 7 | Xạ thủ lửa hồn (luahon) | xa H | cungthu | Oán, Chủ | BĐ: tên đốt, địch được hồi máu chỉ còn một nửa | Lửa lan sang địch cạnh |
| 8 | Thích khách vải liệm (vailiem) | sát H | daotac | Oán, Di | BĐ: đầu trận ra sau lưng địch, 3 giây đầu không bị nhắm | Hạ được địch thì ẩn tiếp 2 giây |
| 9 | Hiệp sĩ rỉ sét (riset) | đỡ H | linhkhien | Di, Chủ | CĐ: dựng khiên cho mình và con đứng sau | Khiên cả hàng |
| 10 | Bà đồng (badong) | hỗ H | thaythuoc | Oán, Chiến | CĐ: hồi máu đồng đội yếu nhất | Hồi cả đội; ai đầy máu thì thành khiên |
| 11 | Đao phủ vác cối chém (daophu) | cận S | kiemsi | Di, Nổ | CĐ: bổ ×2,5; địch dưới 20% máu thì kết liễu | Ngưỡng 35%, kết liễu xong bổ tiếp |
| 12 | Thầy mổ ném bình (thaymo) | xa S | linhno | Nổ, Chiến | BĐ: đòn thứ 4 ném bình nổ lan | Để lại vũng độc 4 giây |
| 13 | Cô dâu oán (codau) | sát S | thichkhach | Oán, Nổ | CĐ: hiện sau địch yếu máu nhất, đâm ×3 | Lần lượt đâm 3 địch yếu nhất |
| 14 | Xác phình (xacphinh) | đỡ S | vebinhbua | Nổ, Ráp | BĐ: càng mất máu càng phình to, vụ nổ khi gục mạnh hơn (có trần) | Nổ toàn sân, nửa sát thương |
| 15 | Người gác mộ (gacmo) | đỡ S | đặt riêng | Chủ, Nhặt | CĐ: cắm bia mộ chắn trước mặt, bia đỡ đòn 4 giây | 3 bia, mỗi hàng 1 |
| 16 | Pháo quan tài (phaoquan) | xa HT | phaothu | Nổ, Nhặt | CĐ: bắn quan tài vào chỗ đông ×2,2, rơi ra 1 xương khô | 3 quan tài, 3 xương khô |
| 17 | Hắc vô thường (hacvothuong) | sát HT | đặt riêng | Chủ, Chiến | CĐ: xích kéo địch xa nhất về trước đội ta, ×2 | Kéo 3 địch xa nhất, chém cả cụm |
| 18 | Tướng quân giáp cốt (giapcot) | đỡ HT | kysi | Ráp, Nhặt | CĐ: gom xương thành giáp, đập đất ×1,6 | Xương dựng thành 2 lính xương khô cạnh mình |
| 19 | Kỵ sĩ không đầu (khongdau) | cận TT | daituong | Di, Đầu lìa xác | CĐ: ném đầu lâu lửa xuyên cả hàng ×2,5 | Đầu nảy qua cả 3 hàng |
| 20 | Nữ chúa vong hồn (nuchua) | hỗ TT | đặt riêng | Tử vương, Chiến | CĐ: rút hồn địch mạnh nhất, ×2, chia máu hồi cho cả đội | Rút hồn cả sân, đầy máu cả đội |

### Tộc độc quyền cho Truyền thuyết thứ hai
**Đầu lìa xác** (Kỵ sĩ không đầu): lần đầu gục, cái đầu lăn về cuối hàng. Đầu còn sống sau 5 giây thì thân đứng dậy 60% máu. Khắc chế: giết cái đầu (sát thủ, đòn lan).

### Số quân mỗi tộc nhỏ
Ráp 5 · Di 6 · Oán 5 · Nổ 6 · Nhặt 6 · Vật chủ 5 · Hồn chiến 5 · Tử vương 1 · Đầu lìa xác 1.
