/* Thú nhân: 18 lính (THU_TOC.md). Chỉ số = con Nhân cùng vai, cùng bậc. Kỹ năng và số là NHÁP. Chưa có tộc nhỏ. */
// [file, tên, mẫu Nhân]
const THU=[['linhcau','Linh cẩu cuồng chiến','danbinh'],['soikiem','Kiếm sĩ sói','linhgiao'],['ho','Đao phủ hổ','kiemsi'],['sutu','Vua Sư tử','daituong'],
['khino','Khỉ song nỏ','linhnemda'],['casau','Cá sấu phóng lao','cungthu'],['xanu','Nữ xà nhân','linhno'],['daibang','Chiến thần đại bàng','phaothu'],
['qua','Thích khách quạ','trinhsat'],['cao','Sát thủ cáo','daotac'],['bao','Nữ sát thủ báo','thichkhach'],
['trau','Trâu khiên tháp','gaccong'],['lon','Chiến binh lợn','linhkhien'],['khidot','Đấu sĩ khỉ đột','vebinhbua'],['voi','Tù trưởng Voi','kysi'],
['thanlan','Pháp sư thằn lằn','linhco'],['hac','Y sư hạc','thaythuoc'],['soitute','Nữ tư tế sói','mucsu']];
for(const[f,,m]of THU)STATS[f]=STATS[m];
const giu=x=>Math.max(275,Math.min(695,x)); // không văng khỏi sân
const day=(c,u,w,xa)=>{w.x=giu(w.x+Math.sign(w.x-u.x||1)*xa)};
const hang=(c,e)=>c.foes.filter(w=>Math.abs(w.y-e.y)<25);
const docVao=(src,w,dps,t,max=1)=>{const d=w.doc||(w.doc={n:0,tick:.5});d.n=Math.min(max,d.n+1);d.t=t;d.dps=dps;d.src=src};
Object.assign(SKILL,{
  linhcau:{n:'Đánh hội đồng',passive:true,d:u=>`+25% sát thương khi đánh cùng mục tiêu với đồng đội.`},
  soikiem:{n:'Vồ mồi',passive:true,d:u=>`Đòn thứ 3 vồ thêm địch yếu máu ở gần: ${pct(u,1.5)} sát thương.`},
  ho:{n:'Say máu',passive:true,d:u=>`Máu càng thấp chém càng mạnh (tối đa +60%), hút máu 15%.`},
  sutu:{n:'Tiếng gầm chúa đàn',d:u=>`Chém ${pct(u,2.5)}, cả bầy +25% tốc đánh 4 giây, đàn thú chạy qua hàng đó gây ${pct(u,1)}.`,
    cast(u,e,c){c.hit(e,u.atk*2.5);for(const w of hang(c,e))c.hit(w,u.atk);for(const a of c.allies){a.haste=.25;a.hasteT=4}}},
  khino:{n:'Xả song nỏ',d:u=>`Bắn cụm địch, mỗi con ${pct(u,1.6)} sát thương.`,
    cast(u,e,c){for(const w of near(c.foes,e,55)){c.shot('arrow',w,'#e8c58a');c.hit(w,u.atk*1.6)}}},
  casau:{n:'Lao tẩm độc',passive:true,d:u=>`Đòn thứ 4: +80% sát thương và tẩm độc 3 giây.`},
  xanu:{n:'Nọc cộng dồn',passive:true,d:u=>`Mỗi đòn thêm 1 lớp độc (tối đa 5), mỗi lớp ${flat(u,6)} mỗi giây.`},
  daibang:{n:'Đập cánh',d:u=>`Quạt cả một hàng: ${pct(u,1.8)} sát thương và đẩy lùi.`,
    cast(u,e,c){for(const w of hang(c,e)){c.hit(w,u.atk*1.8);day(c,u,w,45);c.stun(w,.4)}}},
  qua:{n:'Rỉa máu',passive:true,d:u=>`Hút máu 15%.`},
  cao:{n:'Ảo ảnh',passive:true,d:u=>`Đòn đầu để lại ảo ảnh đỡ thay 25% máu.`},
  bao:{n:'Rình vồ',d:u=>`Vồ địch yếu nhất ${pct(u,2.6)}; hạ được thì vồ tiếp 1 lần.`,
    cast(u,e,c){let ds=c.foes;for(let i=0;i<2&&ds.length;i++){const t=weakest(ds,1)[0];u.x=t.x+(u.side?16:-16);u.y=t.y;c.hit(t,u.atk*2.6);if(t.hp>0)break;ds=ds.filter(w=>w.hp>0)}u.hide=1}},
  trau:{n:'Khiên tháp',passive:true,d:u=>`Giảm 30% sát thương đòn đánh xa.`},
  lon:{n:'Húc lùi',d:u=>`Húc địch trước mặt: ${pct(u,1.5)}, đẩy lùi, choáng 1 giây.`,
    cast(u,e,c){c.hit(e,u.atk*1.5);day(c,u,e,45);c.stun(e,1);c.shield(u,flat(u,150))}},
  khidot:{n:'Ném ra sau',d:u=>`Túm địch ném ra sau lưng: ${pct(u,1.8)}, choáng 1,2 giây.`,
    cast(u,e,c){e.x=giu(u.x-Math.sign(e.x-u.x||1)*35);c.hit(e,u.atk*1.8);c.stun(e,1.2)}},
  voi:{n:'Dậm đất',d:u=>`Khiên ${flat(u,300)}, gây ${pct(u,1)} quanh mình và ép chúng đánh mình 3 giây.`,
    cast(u,e,c){c.shield(u,flat(u,300));for(const w of near(c.foes,u,110)){c.hit(w,u.atk);w.taunt=u;w.tauntT=3}}},
  thanlan:{n:'Vũng độc',d:u=>`Vũng độc quanh địch: ${flat(u,25)} mỗi giây và đánh chậm 4 giây.`,
    cast(u,e,c){for(const w of near(c.foes,e,60)){docVao(u,w,flat(u,25),4);w.slow=4}}},
  hac:{n:'Gắp về sau',d:u=>`Gắp đồng đội yếu nhất về sau, hồi ${flat(u,300)} máu.`,
    cast(u,e,c){const a=weakest(c.allies,1)[0];a.x=giu(a.x+(u.side?60:-60));c.heal(a,flat(u,300))}},
  soitute:{n:'Bữa tiệc bầy',passive:true,d:u=>`Đồng đội hạ địch thì cả bầy hồi ${flat(u,90)} máu.`},
});
