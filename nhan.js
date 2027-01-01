/* Nhân tộc: chỉ số, kỹ năng, buff vai. Số ở 0 sao; lên sao thì nhân theo SAO_MAU, SAO_CONG, SAO_CHIEU */
// hệ số sao kiểu Đấu Trường Chân Lý: máu, công mọi bậc như nhau; chiêu của Huyền thoại, Truyền thuyết tăng vọt
const SAO_MAU=[1,1.8,3.24],SAO_CONG=[1,1.5,2.25];
const SAO_CHIEU=[SAO_CONG,[1,2.25,11],[1,3,18]]; // [Thường→Sử thi, Huyền thoại, Truyền thuyết]
// cân bằng riêng Truyền thuyết ★★★: [hệ số máu, hệ số đòn đánh thường]; chiêu giữ nguyên
const TT3={daituong:[.61,1.7],sutu:[1.01,10.49],nuhoang:[10.66,1.9],bongvuong:[1.14,.92],holy:[3.15,2.9],mauthan:[5.54,.44]};
const sao=u=>SAO_CHIEU[Math.max(0,u.t-2)][u.s]; // tổng hệ số chiêu (máu hồi, khiên, sát thương chiêu)
const phep=u=>sao(u)/SAO_CONG[u.s]; // phần chiêu được thêm ngoài công đã tăng
// máu, công, đòn/giây, giáp, kháng phép, tầm, mana đầu, mana đầy (mana đầy = 0: lính bị động)
const STATS={
  danbinh:  [540,50,.75,25,20, 24, 0,  0],
  linhgiao: [600,55,.70,30,20, 40, 0,  0],
  kiemsi:   [720,66,.70,35,25, 28, 0,  0],
  daituong: [1050,88,.75,45,35,28,20, 80],
  linhnemda:[420,42,.70,15,15,110, 0, 50],
  cungthu:  [460,52,.75,15,15,135, 0,  0],
  linhno:   [540,70,.65,20,20,125, 0,  0],
  phaothu:  [640,92,.55,25,25,150, 0, 70],
  trinhsat: [500,54,.85,20,20, 22, 0,  0],
  daotac:   [580,66,.85,25,20, 22, 0,  0],
  thichkhach:[640,78,.85,30,25,24, 0, 60],
  gaccong:  [650,36,.60,40,35, 22, 0,  0],
  linhkhien:[780,42,.60,45,40, 22,40, 90],
  vebinhbua:[920,54,.60,50,45, 24,40, 90],
  kysi:     [1150,72,.65,55,50,32,50,100],
  linhco:   [500,34,.70,20,25, 45,20, 70],
  thaythuoc:[530,36,.70,20,25, 90,30, 70],
  mucsu:    [620,46,.70,25,35,100, 0,  0],
};
const SOAI_CONG=[.25,.5,.7],SOAI_KHIEN=[.1,.2,.3]; // buff Thống soái theo sao Đại tướng
const pct=(u,x)=>Math.round(u.atk*phep(u)*x);
const flat=(u,x)=>Math.round(x*sao(u));
/* Kỹ năng: passive = nội tại (không có mana, xử lý trong attack/mk ở game.js); còn lại là chủ động.
   n = tên, d = mô tả (số đã tính theo lính), cast(u, mục tiêu, c)
   c = {allies, foes, hit(địch,lượng,loại), heal(bạn,lượng), shield(bạn,lượng), stun(địch,giây), fx} */
const near=(list,p,r)=>list.filter(w=>Math.abs(w.x-p.x)<r&&Math.abs(w.y-p.y)<40);
const weakest=(list,n)=>list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,n);
const SKILL={
  danbinh:{n:'Hợp sức',passive:true,d:u=>`+8% sát thương đòn đánh cho mỗi Dân làng khác còn sống.`},
  linhgiao:{n:'Xuyên hàng',passive:true,d:u=>`Mỗi đòn thứ 3 đâm xuyên: ${pct(u,1.8)} sát thương lên mục tiêu và mọi địch phía sau.`},
  kiemsi:{n:'Khát chiến',passive:true,d:u=>`Hút máu 15%. Dưới nửa máu thì đòn đánh +40% sát thương.`},
  daituong:{n:'Quân lệnh',d:u=>`Chém ${pct(u,2.5)} sát thương, cả đội +25% tốc đánh trong 4 giây.`,
    cast(u,e,c){c.anh('cot',u,1,1400);c.anh('set',e,1.3,1100);c.anh('dia',e,1,900,150);c.hit(e,u.atk*2.5);for(const a of c.allies){a.haste=.25;a.hasteT=4;c.anh('sang',{x:a.x,y:a.y-22},.45,800,250)}}},
  linhnemda:{n:'Đá tảng',d:u=>`Ném đá to: ${pct(u,2)} sát thương, choáng 1,2 giây.`,
    cast(u,e,c){c.shot('ball',e,'#999');c.hit(e,u.atk*2);c.stun(e,1.2)}},
  cungthu:{n:'Ba mũi tên',passive:true,d:u=>`Mỗi đòn thứ 4 bắn 3 mũi vào 3 địch gần nhất, mỗi mũi ${pct(u,1.2)} sát thương.`},
  linhno:{n:'Tên phá giáp',passive:true,d:u=>`Mỗi đòn làm mục tiêu mất thêm 8% giáp, tối đa 40%.`},
  phaothu:{n:'Đại bác',d:u=>`Nã pháo vào chỗ đông địch nhất: ${pct(u,2.2)} sát thương lan, choáng 0,5 giây.`,
    cast(u,e,c){const t=c.foes.slice().sort((a,b)=>near(c.foes,b,60).length-near(c.foes,a,60).length)[0];
      c.shot('ball',t,'#222');c.anh('bung',t,.9,1500,220);for(const w of near(c.foes,t,60)){c.hit(w,u.atk*2.2);c.stun(w,.5)}}},
  trinhsat:{n:'Càng đánh càng nhanh',passive:true,d:u=>`Mỗi đòn đánh +8% tốc đánh, cộng dồn tối đa +100%.`},
  daotac:{n:'Móc túi',passive:true,d:u=>`Đòn đánh kết liễu địch thì +1 vàng (tối đa 2 mỗi trận).`},
  thichkhach:{n:'Bóng tối',d:u=>`Tàng hình, nhảy tới địch yếu nhất chém ${pct(u,3)} sát thương.`,
    cast(u,e,c){const t=weakest(c.foes,1)[0];c.fx('puff',u,{c:'#c9a0ff'});u.x=t.x+(u.side?16:-16);u.y=t.y;u.hide=1;c.fx('stab',t);c.hit(t,u.atk*3)}},
  gaccong:{n:'Đóng cổng',passive:true,d:u=>`Giảm 30% sát thương đòn đánh xa, phản lại 20% sát thương đòn đánh.`},
  linhkhien:{n:'Tường khiên',d:u=>`Tạo khiên ${flat(u,170)} cho bản thân và đồng đội đứng gần.`,
    cast(u,e,c){for(const a of near(c.allies,u,75))c.shield(a,flat(u,170))}},
  vebinhbua:{n:'Giáng búa',d:u=>`Đập đất: ${pct(u,1.6)} sát thương và choáng 1,5 giây địch xung quanh.`,
    cast(u,e,c){c.fx('boom',u,{r:45,c:'#d9a85c'});for(const w of near(c.foes,u,65)){c.hit(w,u.atk*1.6);c.stun(w,1.5)}}},
  kysi:{n:'Thách đấu',d:u=>`Khiên ${flat(u,300)}, ép địch xung quanh đánh mình 3 giây. Nội tại: đòn đầu xung phong x2 và choáng.`,
    cast(u,e,c){c.shield(u,flat(u,300));c.anh('dia',u,1.1,900);c.anh('sang',{x:u.x,y:u.y-24},1,800);for(const w of near(c.foes,u,110)){w.taunt=u;w.tauntT=3}}},
  linhco:{n:'Phất cờ',d:u=>`Đồng đội đứng gần +30% tốc đánh trong 4 giây và +10 mana.`,
    cast(u,e,c){for(const a of near(c.allies,u,110)){a.haste=.3;a.hasteT=4;if(a!==u)a.mana=Math.min(a.maxMana,a.mana+10);c.fx('buff',a)}}},
  thaythuoc:{n:'Bó thuốc',d:u=>`Hồi ${flat(u,180)} máu cho 2 đồng đội yếu nhất.`,
    cast(u,e,c){for(const a of weakest(c.allies,2))c.heal(a,flat(u,180))}},
  mucsu:{n:'Thánh quang',passive:true,d:u=>`Mỗi đòn đánh hồi ${flat(u,35)} máu cho đồng đội yếu nhất.`},
};
/* Tộc nhỏ: k = tên file icon, need = mốc (tính theo số lính KHÁC NHAU trên sân), d = mô tả từng mốc, u = lính */
const TRAITS=[
  {k:'danlang',n:'Dân làng',buff:'Đông tay',need:[3,5],u:['danbinh','linhnemda','gaccong','thaythuoc','linhco','daotac'],
   d:['Dân làng +4% máu cho mỗi quân mình trên sân','Dân làng +6% máu và +3% công cho mỗi quân mình trên sân']},
  {k:'trieudinh',n:'Triều đình',buff:'Quân lệnh',need:[2,4,6],u:['linhgiao','cungthu','linhkhien','linhco','trinhsat','daituong'],
   d:['Quân đứng hàng đầu +25 giáp và kháng phép','Mở khoá 1 cột máy quay','3 lính Triều đình thẳng hàng được +30 mana đầu trận']},
  {k:'thanhdien',n:'Thánh điện',buff:'Lời thề',need:[2,4],u:['kiemsi','kysi','mucsu','thaythuoc'],
   d:['Lần đầu xuống dưới nửa máu được khiên 25% máu','Khiên 35% máu, vỡ thì nổ ánh sáng gây sát thương phép']},
  {k:'congbinh',n:'Công binh',buff:'Thuốc súng',need:[2,3],u:['linhno','phaothu','vebinhbua','gaccong'],
   d:['Đòn đánh của Công binh nổ lan 30%','Đầu trận dựng một ụ pháo. Lính Công binh hạ 1 địch được 1 bánh răng; 8, 20, 50 bánh răng thì ụ lên 2, 3, 4 sao và được chọn kỹ năng']},
  {k:'danhthue',n:'Lính đánh thuê',buff:'Treo thưởng',need:[3],u:['trinhsat','daotac','thichkhach'],
   d:['Địch bị họ đánh trúng nhận thêm 20% sát thương từ cả đội; hạ được có 35% rơi 1 vàng (tối đa 2 mỗi trận)']},
  {k:'thongsoai',n:'Thống soái',buff:'Thống lĩnh',need:[1],u:['daituong'],d:['Cả đội tăng công, tốc đánh và có khiên đầu trận. Đại tướng 1/2/3 sao: công, tốc đánh +25/50/70%, khiên 10/20/30% máu']},
];
