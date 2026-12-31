/* Nhân tộc: chỉ số, kỹ năng, buff vai. Số ở 0 sao; lên sao thì nhân theo STAR_HP / STAR_ATK / STAR_SK */
const STAR_HP=[1,1.8,3.2,5.8],STAR_ATK=[1,1.8,3.2,5.8],STAR_SK=[1,1.8,3.2,5.8];
// máu, công, đòn/giây, giáp, kháng phép, tầm, mana đầu, mana đầy
const STATS={
  danbinh:  [540,50,.75,25,20, 24, 0, 50],
  linhgiao: [600,55,.70,30,20, 40, 0, 60],
  kiemsi:   [720,66,.70,35,25, 28, 0, 60],
  daituong: [1050,88,.75,45,35,28,20, 80],
  linhnemda:[420,42,.70,15,15,110, 0, 50],
  cungthu:  [460,52,.75,15,15,135, 0, 60],
  linhno:   [540,70,.65,20,20,125, 0, 60],
  phaothu:  [640,92,.55,25,25,150, 0, 70],
  trinhsat: [500,54,.85,20,20, 22, 0, 40],
  daotac:   [580,66,.85,25,20, 22, 0, 50],
  thichkhach:[640,78,.85,30,25,24, 0, 60],
  gaccong:  [650,36,.60,40,35, 22,30, 80],
  linhkhien:[780,42,.60,45,40, 22,40, 90],
  vebinhbua:[920,54,.60,50,45, 24,40, 90],
  kysi:     [1150,72,.65,55,50,32,50,100],
  linhco:   [500,34,.70,20,25, 45,20, 70],
  thaythuoc:[530,36,.70,20,25, 90,30, 70],
  mucsu:    [620,46,.70,25,35,100,30, 80],
};
const pct=(u,x)=>Math.round(u.atk*x);
const flat=(u,x)=>Math.round(x*STAR_SK[u.s]);
/* Kỹ năng: n = tên, d = mô tả (số đã tính theo lính), cast(u, mục tiêu, c)
   c = {allies, foes, hit(địch,lượng,loại), heal(bạn,lượng), shield(bạn,lượng), stun(địch,giây), fx} */
const near=(list,p,r)=>list.filter(w=>Math.abs(w.x-p.x)<r&&Math.abs(w.y-p.y)<40);
const weakest=(list,n)=>list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,n);
const SKILL={
  danbinh:{n:'Hợp sức',d:u=>`Đâm mạnh ${pct(u,1.8)} sát thương, thêm 10% cho mỗi đồng đội còn sống.`,
    cast(u,e,c){c.fx('thrust',e);c.hit(e,u.atk*1.8*(1+.1*(c.allies.length-1)))}},
  linhgiao:{n:'Xuyên hàng',d:u=>`Đâm xuyên: ${pct(u,2)} sát thương lên mục tiêu và mọi địch phía sau.`,
    cast(u,e,c){const d=Math.sign(e.x-u.x)||1;for(const w of c.foes)if(w===e||((w.x-e.x)*d>=0&&Math.abs(w.x-e.x)<100&&Math.abs(w.y-e.y)<30)){c.fx('thrust',w);c.hit(w,u.atk*2)}}},
  kiemsi:{n:'Vòng kiếm',d:u=>`Quét mọi địch xung quanh ${pct(u,1.7)} sát thương, hồi 8% máu cho mỗi địch trúng.`,
    cast(u,e,c){for(const w of near(c.foes,u,60)){c.fx('slash',w,{r:22,c:'#e8f4ff'});c.hit(w,u.atk*1.7);c.heal(u,u.max*.08)}}},
  daituong:{n:'Quân lệnh',d:u=>`Chém ${pct(u,2.5)} sát thương, cả đội +25% tốc đánh trong 4 giây.`,
    cast(u,e,c){c.fx('slash',e,{r:30,c:'#ffe27a'});c.hit(e,u.atk*2.5);for(const a of c.allies){a.haste=.25;a.hasteT=4;c.fx('buff',a)}}},
  linhnemda:{n:'Đá tảng',d:u=>`Ném đá to: ${pct(u,2)} sát thương, choáng 1,2 giây.`,
    cast(u,e,c){c.shot('ball',e,'#999');c.hit(e,u.atk*2);c.stun(e,1.2)}},
  cungthu:{n:'Ba mũi tên',d:u=>`Bắn 3 địch gần nhất, mỗi mũi ${pct(u,1.3)} sát thương.`,
    cast(u,e,c){const t=c.foes.slice().sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x)).slice(0,3);
      for(let i=0;i<3;i++){const w=t[i%t.length];c.shot('arrow',w,'#ffe27a');c.hit(w,u.atk*1.3)}}},
  linhno:{n:'Tên phá giáp',d:u=>`Bắn ${pct(u,2.3)} sát thương, mục tiêu mất 40% giáp trong 6 giây.`,
    cast(u,e,c){c.shot('arrow',e,'#9fe8ff');e.shred=6;c.hit(e,u.atk*2.3)}},
  phaothu:{n:'Đại bác',d:u=>`Nã pháo vào chỗ đông địch nhất: ${pct(u,2.2)} sát thương lan, choáng 0,5 giây.`,
    cast(u,e,c){const t=c.foes.slice().sort((a,b)=>near(c.foes,b,60).length-near(c.foes,a,60).length)[0];
      c.shot('ball',t,'#222');c.fx('boom',t,{r:40,c:'#ff9a3a'});for(const w of near(c.foes,t,60)){c.hit(w,u.atk*2.2);c.stun(w,.5)}}},
  trinhsat:{n:'Đâm liên hoàn',d:u=>`Đâm liền 3 nhát, mỗi nhát ${pct(u,.9)} sát thương.`,
    cast(u,e,c){for(let i=0;i<3;i++){c.fx('stab',e);c.hit(e,u.atk*.9)}}},
  daotac:{n:'Móc túi',d:u=>`Đâm ${pct(u,2.2)} sát thương. Hạ gục được thì +1 vàng (tối đa 2 mỗi trận).`,
    cast(u,e,c){c.fx('stab',e);c.hit(e,u.atk*2.2);if(e.hp<=0&&(u.stole||0)<2){u.stole=(u.stole||0)+1;c.gold(e)}}},
  thichkhach:{n:'Bóng tối',d:u=>`Tàng hình, nhảy tới địch yếu nhất chém ${pct(u,3)} sát thương.`,
    cast(u,e,c){const t=weakest(c.foes,1)[0];c.fx('puff',u,{c:'#c9a0ff'});u.x=t.x+(u.side?16:-16);u.y=t.y;u.hide=1;c.fx('stab',t);c.hit(t,u.atk*3)}},
  gaccong:{n:'Đóng cổng',d:u=>`Tạo khiên ${flat(u,220)}. Nội tại: giảm 30% sát thương đòn đánh xa.`,
    cast(u,e,c){c.shield(u,flat(u,220))}},
  linhkhien:{n:'Tường khiên',d:u=>`Tạo khiên ${flat(u,170)} cho bản thân và đồng đội đứng gần.`,
    cast(u,e,c){for(const a of near(c.allies,u,75))c.shield(a,flat(u,170))}},
  vebinhbua:{n:'Giáng búa',d:u=>`Đập đất: ${pct(u,1.6)} sát thương và choáng 1,5 giây địch xung quanh.`,
    cast(u,e,c){c.fx('boom',u,{r:45,c:'#d9a85c'});for(const w of near(c.foes,u,65)){c.hit(w,u.atk*1.6);c.stun(w,1.5)}}},
  kysi:{n:'Thách đấu',d:u=>`Khiên ${flat(u,300)}, ép địch xung quanh đánh mình 3 giây. Nội tại: đòn đầu xung phong x2 và choáng.`,
    cast(u,e,c){c.shield(u,flat(u,300));c.fx('boom',u,{r:40,c:'#cfe6ff'});for(const w of near(c.foes,u,110)){w.taunt=u;w.tauntT=3}}},
  linhco:{n:'Phất cờ',d:u=>`Đồng đội đứng gần +30% tốc đánh trong 4 giây và +10 mana.`,
    cast(u,e,c){for(const a of near(c.allies,u,110)){a.haste=.3;a.hasteT=4;if(a!==u)a.mana=Math.min(a.maxMana,a.mana+10);c.fx('buff',a)}}},
  thaythuoc:{n:'Bó thuốc',d:u=>`Hồi ${flat(u,180)} máu cho 2 đồng đội yếu nhất.`,
    cast(u,e,c){for(const a of weakest(c.allies,2))c.heal(a,flat(u,180))}},
  mucsu:{n:'Thánh khiên',d:u=>`Tạo khiên ${flat(u,240)} cho 3 đồng đội yếu nhất.`,
    cast(u,e,c){for(const a of weakest(c.allies,3))c.shield(a,flat(u,240))}},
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
   d:['Đòn đánh của Công binh nổ lan 30%','Đầu trận dựng thêm một ụ nỏ']},
  {k:'danhthue',n:'Lính đánh thuê',buff:'Treo thưởng',need:[3],u:['trinhsat','daotac','thichkhach'],
   d:['Địch bị họ đánh trúng nhận thêm 20% sát thương từ cả đội; hạ được có 35% rơi 1 vàng (tối đa 2 mỗi trận)']},
  {k:'thongsoai',n:'Thống soái',buff:'Thống lĩnh',need:[1],u:['daituong'],d:['Cả đội +10% công và tốc đánh']},
];
