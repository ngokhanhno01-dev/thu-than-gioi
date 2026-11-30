# THIẾT KẾ TRẬN ĐỘI ONLINE (Bước 0 — khảo sát, chưa sửa code)

Nguồn đọc: `game-moi/index.html` (nhánh `demo-thu-moi`, 1456 dòng) và `game-moi/118-thap-thi-luyen.js` (704 dòng).
Ghi chú: mục nào ghi **[CHƯA ĐỌC]** là file/hàm ngoài hai file trên, cần xác minh ở bước tương ứng. Chưa chạy thử gì.

## 1. Phát hiện quan trọng (ảnh hưởng thiết kế)

1. **Mọi thứ guest cần vẽ đều nằm trong `st` + `btS().a[i]`.** Slot 0 = thú host (`st.me`...), slot 1–4 = `btS().a[i]` (bot HOẶC thú guest, đều cùng cấu trúc `{hp,max,s,g,model,shMe,shMax,stun,knL,sub}`). Nên chế độ gương chỉ cần **ghi đè đúng các trường này từ snap**, không cần viết lại hàm vẽ. Guest KHÔNG có "ô của tôi = 0"; thú guest luôn ở ô 1–4 trên máy host; "ô của tôi" chỉ là cờ tô sáng.
2. **Không cần sửa ~60 chỗ `st.fx.push`.** `st.fx`/`st.atk` bị gán lại liên tục (`st.fx=st.fx.filter(...)` ở `draw`, `st.atk=...filter` ở `atkStart`/`drawAtkFx0`) nên không thể ghi đè `push`. Cách gọn: **quét-và-đánh-dấu** — mỗi chu kỳ ~110ms host duyệt `st.fx`, `st.atk`, `st.skIn`, `st.skFx`, `st.tl`, `st.tcd`, mục nào chưa có cờ `_e` thì phát thành `ev` và gắn `_e=1`. Bước 3 vì thế gần như không đụng hành vi engine (chỉ thêm 1 hàm đọc).
3. **Tọa độ pixel không được gửi thô.** `st.fx[].x/y`, `tcd.shots[].tx/ty/gy` là pixel theo màn hình host. Guest khác kích thước màn hình → phải gửi **neo + độ lệch** (neo = `0..4` hay `'en'`, tìm ngược từ `x` khớp `px('en')`/`botPos(i).x`; `dy` = `gyW(neo)-y`, với bot chia thêm `sc`) rồi guest tự tính lại bằng `tmGeo`/`botPos` của nó.
4. **`k` (kỹ năng) trong `st.tl`, `st.tcd[w]`, `st.kn`, `st.knMe[].k` là object cả cấu hình** — không gửi nguyên. Gửi **id sách** và guest tra lại bằng `TTGCS.sachKyNang(idSach)` (đã dùng ở `knMeList`). Cần xác minh ở Bước 2 `k.id` (id kỹ năng) có suy ngược ra id sách được không; nếu không, host phải nhớ id sách cạnh `k`.
5. **`i` (knSeq) phải gửi cùng `st.atk`/`st.skFx`** — nó là hạt giống hiệu ứng (`drawAttack(..., i:f.i)`), gửi thì hình hai máy giống nhau.
6. **`dSlots()` đọc `R.doi.slots` (biến riêng của 118)**, và `TM()` = `TTGDOI.on()` = `R&&R.doi`. Guest không được tạo `R` giả (làm 118 tưởng đang có lượt chạy: `dangBan`, `ketTran`...). Cần biến riêng `MIR={slots}` để `dSlots()` và `on()` trả về khi chế độ gương.
7. **Setup nên gửi thẳng object, không dựng lại.** `BATTLE.player`, `playerStats`, `enemy`, `enemyStats` (+ `kn` boss) đưa nguyên JSON một lần lúc bắt đầu → guest không cần chạy lại `vaoTran()`/công thức boss (tránh lệch phiên bản).
8. **Đồng hồ:** mọi `t/t0/tb/tBoom...` là `performance.now()` của host. Quy đổi qua giờ máy chủ Firebase (`.info/serverTimeOffset`, 118 đã dùng). Host gửi `H0 = Date.now()+offH - performance.now()` trong setup; guest tính `G0` tương tự; `tGuest = tHost + H0 - G0`. Guest chạy **trễ cố định ~200ms** (jitter buffer) cho mượt.
9. **Rủi ro chưa đọc:** `TTGBO` (bộ trang bị: Vân Ẩn, Sinh Cơ, Dung Nham... có trạng thái RIÊNG ngoài `st`, vẽ qua `TTGBO.draw`), `TTGDEM` (đếm ngược, chữ Thắng/Thua dùng `st.msg`), `TTGBAT.draw`, `TTGHUD`, `TTGCHU.fx`. Nếu chúng giữ timer riêng, guest sẽ thiếu hình phần đó → Bước 4 phải đọc từng module và thêm sự kiện nếu cần.

## 2. (a) Trường dữ liệu hàm vẽ cần

`draw(ts)` gọi: `drawBe`, `drawChars`, `pet('en')`, `pet('me')`, `drawBots`, `drawSkillFx`, `drawAtkFx`, `drawAn`, `tlUnder/tlOver`, `tcDraw`, `TTGBO.draw`, HUD (`TTGHUD.draw` ×2 + `drawBotHud`), `knIconsTeam`, `drawDmg`, `TTGCHU.fx(st.fx)`, `drawSkillIn`, `TTGDEM.result(st.msg)`.

| Trường | Ai đọc | Gửi qua | Kiểu / nén |
|---|---|---|---|
| `st.me`, `st.en` (máu) | HUD, pet gục (`st[w]<=0`) | snap | số nguyên |
| `st.maxMe`, `st.maxEn`, `BATTLE.playerStats.hp` | HUD | setup | 1 lần |
| `st.shMe/shEn`, `shMaxMe/shMaxEn` | HUD (khiên) | snap (sh); max ở setup rồi chỉ gửi khi đổi | số nguyên |
| `st.g.me/en` (thanh tốc độ 0..1) | HUD `gauge` | snap | `round(g*100)` 0–100, 1 byte |
| `TD.me/en/max` (tốc độ `effS().td`) | HUD vạch tốc độ | snap (khi đổi) | số nguyên |
| `st.stun`, `st.stunEn` | icon Choáng | snap | 0–3 |
| `st.knMe[].cd` (hồi chiêu thú host) | `knIcon` | snap | mảng ≤3 số nhỏ |
| `st.kn.cd` (hồi chiêu boss) | `knIcon` | snap | 1 số |
| `st.db[me/en]`, `st.dt[me/en]`, `st.bf[me/en]` | `stList` (icon buff/debuff) | snap khi đổi | mảng ngắn `[loại,pct,luot]` |
| `st.an[w]`, `st.chay[w]` (`{t0}`, `{luot,dmg,t0}`) | `drawAn`, `stList` | snap (t0 quy đổi giờ) | bool/số |
| `st.mt[w]`, `st.mtCfg` | `stList` Mộc Tâm | snap (`mtCfg` setup) | số |
| `st.tl` (Tỉnh Lặng) | `tlUnder/tlOver`, `stList`, rung | snap + ev `tl` lúc bắt đầu | bỏ `k`→id sách; gồm `by,bi,tbi,tgt,on,need,hits,form,t0,t2,t3,tb,tBoom,tHit,dmg,crit` |
| `st.tcd[w]` (Thái Cực Đồ) | `tcDraw`, `stList`, rung | snap + ev `tc` mỗi `shots[]` mới | bỏ `k`; `shots[]` bỏ `tx,ty,gy` (guest tính lại từ `ab`) |
| `st.skFx` | `drawSkillFx`, `tlShake` | ev `sf` | `{id,ten,self,t0,i,by,bi,tb,ba}`; bỏ `tm` (guest gọi `knTm(id)`) |
| `st.skIn` | `drawSkillIn` | ev `si` | `{ten,he,t0,by,bi}` |
| `st.atk[]` | `drawAtkFx`, `hopY`, `atkOff`, `botFx` | ev `at` | `{w,s,sp,t0,i,miss,mel,ab,tb,bi,text}` |
| `st.fx[]` (chữ nổi) | `TTGCHU.fx` | ev `fx` | `{neo,dy,t,s,c,he}` (xem mục 1.3) |
| `st.dmg[0..4]` | `drawDmg` | snap | 5 số |
| `st.msg` | `TTGDEM.result` | ev `end` | chuỗi ('Thắng!'/'Thua'/'Hòa') |
| `btS().a[i].hp/max/shMe/shMax/g/stun` (i=1..4) | `dBots` (gục mờ), `dBotHud`, ô icon | snap | như trên |
| `btS().a[i].s.td` | `dBotHud` | snap (khi đổi) | số |
| `btS().a[i].knL[].cd` | `knIconsTeam` (qua `inCtx`) | snap | mảng ≤3 |
| `btS().a[i].sub.{db,dt,bf,an,chay,mt,mtF,tcd}` | `stList` qua `inCtx(i)` | snap khi đổi | như slot 0 |
| `btS().a[i].model`, `.s` | `dBots` (vẽ thú), `dBotHud` | setup | model gọn (không chép dữ liệu thừa) |
| `R.doi.slots[i]`: `ten,lv,dh,nv,nvDef,model,tid,loai` | `dChars`, `dBotHud`, `dBxh` | setup → `MIR.slots` | 1 lần |
| `BATTLE.player/enemy` (+stats) | HUD slot 0 + boss, `pet`, `headY`, `zoneOfW` | setup | JSON 1 lần |
| `CTXI`/`DRAWI` | `px('me')` chọn vị trí bot | **không gửi** — guest dựng lại từ `ev.bi/ab/tb` | — |

Không cần gửi (nội bộ logic): `st.clk/tg/rnd/run/busy/actor/liveG/skRun/hoa/btgDot/tcX/tlX/nextAt/grp/lastEn`, `st.mtF` (chỉ logic), `B.g` của bot chỉ dùng cho thanh (đã có trong snap).

## 3. (b) Nơi tạo hiệu ứng thời gian

| Nơi | Tạo | Ghi chú |
|---|---|---|
| `atkStart` (index.html:524) | `st.atk.push` | đòn thường (cả miss); điểm vào duy nhất |
| `TTGBO.attach.fxText` (:553) | `st.atk.push` kèm `text` | hiệu ứng trang bị, `t0` lùi `.2*1900*AT_K` |
| `castSkill` (:465) / `castMe` (:563) | `skIn` rồi `skFx` (+ `tcStart`) | `skIn.t0=n0`, `skFx.t0=n1` sau `KN_INTRO`=900ms |
| `tlBegin` (:357) | `st.tl` | `t0=n`; `tlAcc` cập nhật `hits,form,t2,t3,tb,tBoom,tHit`; `tlBoom` gán `dmg,crit` |
| `tcBegin` (:379) / `tcBlock` (:383) / `tcBlockBot` (:385) | `st.tcd[by]` + `shots[]` | bot có `tx,ty,gy` pixel |
| `anGan`, `hoaGan` | `st.an`, `st.chay` | `t0` |
| `dbApply`, `dtApply`, `addBf`, `mocCast` | `st.db/dt/bf/mt` | trạng thái, không phải hiệu ứng thời gian |
| `knHurt`, `lcsHurt`, `hit`'s `ap`, `lsChk`, `tlFire`, `mocCast/Tick`, `heTag`, `botTxt`, `tcReflect`... | `st.fx.push` (~60 chỗ) | chữ nổi; quét-và-đánh-dấu thay vì sửa từng chỗ |
| `setTimeout` bị vá (:876) | chạy callback trong ngữ cảnh bot | quan trọng: `fx` tạo trong `inCtx(i)` có `x` của bot `i` |

## 4. (c) Trường là `performance.now()` (cần đổi sang giờ guest)

`st.fx[].t` (có thể là tương lai: `n+150`, `n+300`, `n+450`) · `st.atk[].t0` · `st.skIn.t0` · `st.skFx.t0` · `st.tl.t0/t2/t3/tb/tBoom/tHit` · `st.tcd[w].t0` · `st.tcd[w].shots[].t0/tb` · `st.an[w].t0` · `st.chay[w].t0` · biến toàn cục `A={w,t}` (dùng bởi `pet`, **[CHƯA ĐỌC pet()]**).
Không dùng giờ: `st.g`, `cd`, `luot` (đếm theo lượt).

## 5. Gói truyền (chốt sơ bộ)

- **setup** (1 lần): `H0`, `BATTLE.{player,playerStats,enemy,enemyStats}`, 5 slot (`ten,lv,dh,nv,nvDef,model gọn,tid,loai`), `maxMe/maxEn/shMax`, `mtCfg`, id sách kỹ năng từng bên, cờ nền Tháp, `roomId`. Ước 3–6KB.
- **snap** (~9 lần/s, chỉ khi đổi): mảng phẳng nén, ~60 số nguyên ≈ 250–350B. 4 guest × ~3KB/s tải xuống ≈ 43MB/giờ/guest (còn xa trần 10GB/tháng Spark; vẫn nên đo ở Bước 7).
- **ev** (push theo lô vài lần/s): `at, fx, sf, si, tl, tc, end`; mỗi ev ~30–80B; host xóa ev cũ >5s; guest vào giữa trận nghe `limitToLast`/`startAt` để không phát lại cả lịch sử.
- **end** (1 lần): thắng/thua + `dmg[5]`.

## 6. Hành vi engine host không đổi

Bước 2–3 chỉ ĐỌC `st`/`btS()` và gắn cờ `_e` lên mục hiệu ứng (cờ vô hại với code vẽ). Bước 4 chỉ thêm `if(st.mirror)return` ở `gaugeStep/act/atk/autoTick/pickTgBoss` và biến `MIR` trong 118.

## 7. Việc phát sinh cần chốt sau (không chặn Bước 1)

- Guest rớt mạng giữa trận: bot giữ máu hay gục (Bước 6).
- Host rớt mạng: hoàn vé hay không (Bước 6).
- Trang bị của guest (`TTGBO`) trong trận host: hiện `TTGBO.pre/mod/after` tính theo `eff(w)` của host nên bộ trang bị riêng của guest **không áp** — hành vi có sẵn, không thuộc phạm vi này, nhưng cần biết khi nói "đúng như host".

## 8. Bước 1 đã làm: khung truyền `ROOM` (trong 118, xuất `TTGDOI.room`), CHƯA gắn vào trận

- Luật: `RTDB_RULES_V5.json` = V4 + `thapRoom` (phải dán vào Firebase Console rồi Publish).
- Nút dữ liệu: `thapRoom/{uid chủ} = {rid, t, setup, snap, end, ev/{pushId}:{t,d}}`. `setup/snap/end/d` là CHUỖI JSON (`d` = mảng sự kiện).
  Giới hạn ký tự: setup 40000, snap 4000, end 4000, d 8000 (sửa thì sửa cả `RC.max` và luật).
- Chủ: `mo(setup)` → rid|null (tự thêm `rid`, `H0`); `snap(obj)` (≤10 lần/s, bỏ bản trùng); `ev(obj|mảng)` (lô mỗi 200ms, xóa ev cũ >5s);
  `ket(obj)` (xả hết + ghi `end`, tự đóng sau 8s); `dong()` (xóa ngay). `onDisconnect().remove()` đã đăng ký.
- Khách: `nghe(hostUid, cb, rid)` → hàm hủy; `cb(loai,d)`: `setup`, `ev` (mảng), `snap`, `end`, `mat` `{daKet}`, `loi`.
  Gửi `rid` kèm tin `start` (Bước 4) để không nghe nhầm phòng trận trước. Đổi giờ: `tKhach = tChu + setup.H0 - room.h0()`.
- Mục 5 dự kiến 250–350B, đo lại ở Bước 2.
- Còn để Bước 6: chủ rớt mạng rồi nối lại (phòng đã bị xóa, chưa mở lại).
- Thử tay: 2 máy, 2 tài khoản đăng nhập khác nhau; menu ẩn (chạm chữ "Danh Vọng"): khách bấm "Test phòng (khách nghe)" trước,
  chủ bấm "Test phòng (chủ mở)" sau. Đạt khi khách thấy "XONG · snap 150/150 · sự kiện 30/30 đủ, đúng thứ tự" rồi "phòng đã đóng ✓".
  Mã test (`testPhongChu/Khach`, 2 nút) xóa ở Bước 9.

## 9. Bước 2 đã làm: chủ nhóm gửi snap trận thật (chưa có phía khách)

- Đo ở Bước 1: trễ tối đa thực tế 347ms → Bước 4 dùng bộ đệm trễ ~350–400ms.
- 118 `bat19`: nếu trận đội có người thật (`thanhVien()`), gọi `moPhongDoi()` → `phongMo(setup)`; tin `start` gửi thêm `rid`. Không có người thật → KHÔNG mở phòng.
  setup = `{v,k,boss,ten,than,slots (R.doi.slots bỏ bg),b:TTGTMSETUP()}`; `b={player,ps,enemy,es,mx:[maxMe,maxEn,shMaxMe,shMaxEn],mtCfg}`. Quá cỡ/lỗi JSON → bản gọn (`gon:1`, model chỉ giữ trường vẽ).
- `ketTran` → `phongKet({thang,hoa,dmg})` (đóng sau 8s). `ketThuc` khi trận bỏ dở mà phòng chưa ket → `phongDong()`.
- index.html `roomSnap()` (gọi trong `loop` sau `draw`, mỗi ≥110ms, chỉ khi `TM()` + `TTGDOI.room.dangMo()` + `CTXI===0`). Chỉ đọc.
  Khuôn snap (xem chú thích trên `roomSnap`): `e` boss, `p[0..4]` ô, `s[0]` trạng thái boss, `s[1..5]` trạng thái ô 0..4, `tl`, `d`, `m`.
  Ước lượng: ~350B thường, ~550B khi nhiều buff → 3–5KB/s mỗi khách (tối ưu delta ở Bước 7).
- Máy chủ ẩn tab → `loop` dừng → engine + snap đều dừng (khách sẽ thấy đứng hình; xử lý ở Bước 6).

## 10. Bước 3 đã làm: chủ nhóm phát SỰ KIỆN HÌNH ẢNH (chưa có phía khách)

- index.html `roomEv()` (gọi trong `loop` ngay sau `roomSnap()`, MỖI khung hình, chỉ khi `TM()` + phòng đang mở + `CTXI===0`). Chỉ đọc; chỉ gắn cờ `_e` lên mục hiệu ứng.
  Quét-và-đánh-dấu: mục chưa có `_e` → đẩy 1 sự kiện qua `TTGDOI.room.ev(mảng)` (118 tự gộp lô 200ms, xóa ev cũ >5s). Sao chép trường kiểu số/chuỗi/bool tự động (`rvCp`), bỏ đối tượng (`k`, `tm`), bỏ trường bắt đầu bằng `_`.
- Sự kiện (`t` = `performance.now()` của chủ; khách đổi giờ bằng `setup.H0`):
  - `at` đòn thường `{w:'me'|'en',s,sp,i,miss,mel,ab,tb,bi,text}` · `pa` hoạt ảnh thú (biến `A`, gồm cả đòn không có vùng hiệu ứng) `{w}`
  - `fx` chữ nổi `{s,c,he}` + neo `n`=`'en'`|0..4, độ cao `d`; không tìm được neo (lệch >4px) thì `ax,ay` (‰ theo vùng chơi / chiều cao)
  - `si` mở màn kỹ năng `{ten,he,by,bi}` · `sf` hiệu ứng kỹ năng `{id,ten,self,i,by,bi}` (`by` mặc định `'en'`; `tm` bỏ — khách gọi `knTm(id)`)
  - `tl` Tỉnh Lặng bắt đầu `{by,bi,tbi,id,need}` + `tu` cập nhật `{h,f,t2,t3,tb,tB,tH,on,dm,cr}` (mỗi khi một trường đổi)
  - `tc` Thái Cực Đồ bắt đầu `{w,id,need}` + `ts` mỗi tầng `{w,n,tb,last,ab}` + `td` sát thương phản `{w,n,dm,cr}`; `w`=0..4 ô, `'e'` boss. Cả khiên của bot (`btS().a[i].sub.tcd`).
  - `an` Thủy Ấn · `ch` Hỏa Ấn `{w}` (t = t0 của trạng thái; gồm bot qua `sub.an/sub.chay`).
- `id` (tl/tc/sf) là `k.id`; khách dựng lại kỹ năng bằng `TTGCS.sachKyNang('sach-'+id)`. Tọa độ pixel KHÔNG gửi thô: khách tính `y = chân(neo) - d` (bot: `chân bot - d*sc`) bằng `tmGeo/botPos` của nó.
- Chú ý cho Bước 4:
  1. `pa` phát cả khi `A` đặt trong ngữ cảnh bot (engine gán `A={w:'me'}`); khách chỉ nên áp `pa` cho ô 0/boss và bỏ nếu có `at` với `bi>0` cùng thời điểm ±50ms.
  2. `fx` của bot do `px('me')` tạo lúc chạy trong `inCtx(i)` có `y` theo `gy.me` (không trừ `lift`), còn `botTxt` theo `G.y`; neo gộp cả hai về `G.y` → lệch vài px, chấp nhận.
  3. `ts` của khiên bị bot đánh có `ab`; `tx,ty,gy` khách tự tính từ `ab`.
  4. Sự kiện kết thúc/Gục đã nằm trong `fx` ('Gục!') và `end`; trận này chưa có "boss đổi pha" trong engine nên không phát.
- Đã thử: `node --check` index.html (khối script inline cuối) + 118 OK; thử `roomEv` bằng dữ liệu giả trong Node (mọi loại sự kiện, quét lần 2 không phát lại). CHƯA chạy thử trong game thật.
- Băng thông: ~30–80B/sự kiện; gần như không đổi so với ước lượng mục 5 (đo thực tế ở Bước 7).

## 11. Bước 4 đã làm: KHÁCH xem trận ("chế độ gương")

- 118: `MIR={host,rid,slots,...}`; `dSlots()` trả `MIR.slots` và `TTGDOI.on()` trả true khi có MIR → toàn bộ hàm vẽ 5 ô/HUD/bảng sát thương dùng lại NGUYÊN của chủ.
  `miroVao(hostUid,rid)` (gọi khi nhận tin `start` có `rid`, chỉ khi đang là GUEST) → `phongNghe` → setup: `TTGMIR.vao(setup, off)` với `off = setup.H0 - phongH0()`; snap/ev/end chuyển thẳng cho `TTGMIR`.
  `miroDong(lyDo)` hủy nghe + `TTGMIR.dong()`. Thoát: 2,8s sau `end` của phòng (hoặc 6s sau tin `end` nếu phòng không báo), hoặc phòng mất giữa trận (toast "Chủ nhóm mất kết nối"), hoặc bấm Rời nhóm, hoặc 9s chưa nhận được setup.
- index.html `window.TTGMIR` (khối ngay sau `TTGTMSETUP`):
  - `vao`: chỉ khi `SCENE==='sanh'`; dựng `BATTLE`/`st` giả (`st.mirror=true`) từ setup (`player,ps,enemy,es,mx,mtCfg`), `st[k]` theo `SW_SUB`, boss kỹ năng `bossSkill`, `knMe`; đếm ngược 3-2-1 như chủ.
  - Chặn logic khi `st.mirror`: `autoTick`, `gaugeStep`, `act`, `atk`, `pickTgBoss`, `dmgAdd/dmgFlush` (bảng sát thương lấy từ snap, không tự cộng). Nút Chạy vốn đã ẩn ở trận Tháp.
  - Đồng hồ: `tKhách = tChủ + MIRO`, `MIRO = (H0chủ − H0khách) + MIR_DELAY(400ms)`. Snap hoãn `MIR_SNAPD=250ms` kể từ lúc nhận (cho khớp sự kiện); sự kiện xếp hàng theo giờ chiếu, bỏ nếu trễ >3s.
  - Áp snap (`mirApply`): máu/khiên/thanh/choáng/hồi chiêu boss + 5 ô; Thủy Ấn, Hỏa Ấn, Mộc Tâm, giảm chỉ số, Diệt Thế, buff từng bên (kể cả ô đồng đội qua `btS().a[i].sub`); `st.dmg`, `st.msg`. KHÔNG đụng `tcd`/`tl` (do sự kiện lo). An/Ấn vừa tạo từ sự kiện <700ms không bị snap cũ xóa.
  - Dựng sự kiện (`mirDo`): `at`→`st.atk`; `pa`→`A` (bỏ nếu có `at/sf/si` của đồng đội `bi>0` trong ±60ms); `fx`→`st.fx` với neo `n,d`→(x,y) bằng `tmGeo/botPos` của khách (hoặc `ax,ay`); `si/sf`→`st.skIn/skFx` (`tm` = `knTm(id)`); `tl/tu`; `tc/ts/td` (cả khiên của đồng đội); `an/ch`.
  - `end`: áp snap cuối, `st.msg` = Thắng!/Thua/Hòa, `st.dmg` = bảng cuối. `dong`: `BATTLE=null; SCENE='sanh'; reset()`.
- Đã thử: `node --check` index.html (khối script inline cuối) + 118 OK; chạy `TTGMIR` bằng dữ liệu giả trong Node (vao → snap → mọi loại ev → end → dong) cho kết quả đúng. CHƯA chạy thử trong game thật, chưa thử 2 máy.
- Chưa làm / biết trước:
  1. Thanh tốc độ/máu nhảy theo nhịp snap (~110ms), chưa nội suy.
  2. Thưởng + vé của khách là Bước 5; trong gương khách KHÔNG trừ vé, KHÔNG nhận thưởng.
  3. Khách cần cùng phiên bản code (`?v=`) với chủ. Trận đang mở khi khách vào giữa chừng (nối lại) chưa hỗ trợ: khách chỉ vào được từ lúc `start`.
  4. Chủ ẩn tab → chủ đứng trận (xem mục 9); khách thấy đứng hình tới khi chủ quay lại.
  5. Boss đổi pha: engine chưa có.
- Cách thử 2 máy: 2 tài khoản; chủ lập đội, mời khách, khách Đồng ý (có thú ra trận), chủ bấm bắt đầu (Thách đấu Thần). Khách phải thấy cảnh trận như chủ rồi quay về sảnh sau chữ Thắng/Thua. Mở console khách xem `[thap-phong]` nếu lỗi.

## 12. Sửa lỗi sau thử 2 máy (1/12): danh sách Mời, bảng đội của khách, ở lại phòng sau trận

- **Tên "ma" trong khung Mời** (vd `tienanh #YrZ`): do BroadcastChannel (chỉ để dự phòng khi chưa có Firebase) vẫn nhận tin `here` từ tab/bản cũ với TID ngẫu nhiên → mời vào hư không. Có Firebase thì BC bị bỏ qua hoàn toàn; danh sách chỉ lấy từ `thapPres`.
- **Mất tên sau trận**: presence chỉ ghi 1 lần lúc đăng nhập; mất mạng/ẩn app → máy chủ chạy `onDisconnect().remove()` và không bao giờ ghi lại. Nay: ghi lại mỗi lần `.info/connected` = true + nhịp sống 30s (`t` mới) + ghi lại khi tab hiện lại. Khung Mời chỉ liệt kê người có `t` trong 90s (giờ máy chủ), đọc `thapPres` 1 lần/3s CHỈ khi khung đang mở (bỏ listener cả nhánh để tiết kiệm băng thông).
- **Bảng đội của khách**: chủ gửi tin `team {bid,bten,sl[5]}` cho mọi khách mỗi lần bảng Lập đội vẽ lại (`phatDoi`, cuối `lapDoi`); `sl[i]` = hồ sơ ô (ten,dh,nv,nvDef,lv,truong,vacant,tid,model gọn `gonThu`). Khách `doiKhach()` vẽ cùng `theSlot(null,i,r,true)` (chế độ xem: không nút …/+), nút duy nhất "Rời nhóm". Vào gương thì đóng bảng; thoát gương (`miroDong`) mở lại bảng.
- **Ở lại phòng sau trận**: `R.lb` = boss; `tongKet` bấm OK → `open()` rồi `lapDoi(R.lb,true)` (cùng đội/bot). Khách không còn bị `GUEST=null` khi nhận tin `end`; chỉ bị đuổi khi chủ bấm Thôi (disband), kick, hoặc tự Rời nhóm.
- Chưa chạy thử trong game thật (chỉ `node --check`).

## 13. Vé + thưởng cho khách (Bước 5 phần chính), dọn giao diện khi vào gương, tên đội

- **Dọn giao diện khi vào gương** (`dongTrenGuong`): đóng màn Tháp (`dong`), mọi popup (bảng đội, tổng kết cũ), lời mời, bảng thưởng; ẩn thanh "Bạn đã vào đội…" (hiện lại khi thoát). Không còn toast "Đội bắt đầu / hạ boss" đè lên cảnh gương (chỉ toast khi KHÔNG vào được gương).
- **Tên đội**: lời mời gửi tên sạch (không còn `#mã`), khách thấy "Bạn đã vào đội của <tên>"; tên cũ có `#mã` được cắt khi nhận.
- **Vé khách**: đồng ý lời mời mà hết vé → từ chối, chủ thấy "<tên> hết vé". Khi vào gương thành công, khách tự `truVe()` (1 vé, trừ vé free trước). Hết vé đúng lúc bắt đầu: vẫn xem trận nhưng không thưởng, xem xong tự rời đội. Chủ mất kết nối giữa trận (`mat` chưa `end`) → hoàn 1 vé (cộng vào vé thường) + toast.
- **Thưởng khách**: nhận `end` thắng + đã trừ vé → `guestThuong` gọi `thuong(d,enemy,eb,T)` (tham số T mới: bảng cộng dồn riêng, không đụng `R`, không hiện bảng của chủ) với địch trong setup và thú/chỉ số THẬT của khách (`snapMinh`); khóa `m.tg` mỗi phòng nên không nhận hai lần. Sau khi thoát gương hiện bảng "Đã hạ <boss>!" (bảng sát thương + phần thưởng), OK → về bảng đội. Thua: không thưởng (vé vẫn mất, giống chủ).
- Chưa làm: khóa chống nhận thưởng lại nếu tải lại trang giữa chừng (khóa chỉ trong bộ nhớ); chủ chưa kiểm tra vé của khách trước khi bấm Vào trận; thưởng khách dùng may mắn (`mm`) của chính khách.
- Chưa chạy thử trong game thật (chỉ `node --check`).
