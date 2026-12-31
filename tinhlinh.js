/* Tinh linh: 18 lính (TINH_LINH_TOC.md). Kỹ năng và số là NHÁP, chưa giả lập cân bằng. Chưa có 7 tộc nhỏ.
   Có mẫu thì lấy chỉ số con Nhân; vai, bậc, tầm đặt riêng ở đây (không chép từ con Nhân). */
// [file, tên, bậc, vai, mẫu Nhân]
const TINH=[['choi','Chiến binh chồi',0,0,'danbinh'],['kiemla','Kiếm sĩ lá',1,0,'linhgiao'],['vucong','Vũ công kiếm hoa',2,0,'kiemsi'],['trang','Kiếm thánh trăng',3,0],
['nemqua','Tiểu tiên ném quả',0,1,'linhnemda'],['cungla','Cung thủ lá',1,1,'cungthu'],['xagai','Xạ thủ gai',2,1,'linhno'],['nuhoang','Nữ hoàng Rừng',4,1],
['suong','Trinh sát sương',0,2,'trinhsat'],['nam','Thích khách nấm',1,2,'daotac'],['buom','Sát thủ bướm đêm',2,2,'thichkhach'],
['canhgo','Lính canh gỗ',0,3,'gaccong'],['hsday','Hiệp sĩ dây leo',1,3,'linhkhien'],['reu','Vệ binh đá rêu',2,3,'vebinhbua'],['thancay','Trưởng lão thân cây',3,3,'kysi'],
['nhaccong','Nhạc công rừng',0,4,'linhco'],['thaolang','Thầy lang thảo mộc',1,4,'thaythuoc'],['tute','Tư tế trăng',2,4,'mucsu']];
// máu, công, đòn/giây, giáp, kháng phép, tầm, mana đầu, mana đầy
STATS.trang=[880,78,.75,40,30,28,20,80];
STATS.nuhoang=[720,80,.70,30,35,140,30,90];
for(const[f,,,,m]of TINH)if(m)STATS[f]=STATS[m];
// đòn đánh: [hiệu ứng, màu]
const TL_DON={nemqua:['stone'],cungla:['arrow','#b6ff9a'],xagai:['arrow','#d8e86a'],nuhoang:['bolt','#ffd35c'],thaolang:['bolt','#8dff9a'],tute:['bolt','#cfd8ff']};
const TL_PHEP=['nuhoang','thaolang','tute'];
const TL_NO=['choi','kiemla','vucong','thancay','nuhoang','nhaccong']; // lính được hưởng đợt nở
const NHIP_NO=6;
const ke=(a,b)=>a.slot>=0&&b.slot>=0&&Math.abs((a.slot/3|0)-(b.slot/3|0))+Math.abs(a.slot%3-b.slot%3)===1; // đứng cạnh trên lưới 3x3
const tlDoi=s=>G.sim.filter(w=>w.side===s&&w.hp>0);
// mầm: đủ 3 thì nở, hồi đồng đội yếu nhất của phe cắm
function camMam(src,w,n){
  if(w.hp<=0)return;w.mam=(w.mam||0)+n;
  if(w.mam>=3){w.mam-=3;const a=weakest(tlDoi(src.side),1)[0];
    if(a){heal(src,a,flat(src,120));add_fx('heal',600,{x:a.x,y:a.y-16})}
    add_fx('text',700,{x:w.x,y:w.y-34,c:'#9dff6a',s:'Nở mầm!'})}
}
// một đợt nở của phe s
function noHoa(s){
  for(const u of tlDoi(s)){if(!TL_NO.includes(U[u.k].f))continue;
    heal(u,u,u.max*.05);add_fx('heal',600,{x:u.x,y:u.y-16});if(U[u.k].f==='kiemla')u.chem2=true}
}
function tlTran(dt){ // gọi mỗi nhịp trận
  const S=G.sim;S.no||(S.no=[NHIP_NO,NHIP_NO]);
  for(const s of[0,1])if((S.no[s]-=dt)<=0){S.no[s]+=NHIP_NO;noHoa(s)}
}
function tlBuoc(u,dt){ // nội tại chạy theo thời gian
  u.root-=dt;const f=U[u.k].f;
  if(f==='canhgo'&&!u.walk){const them=Math.min(45-(u.day||0),3*dt);u.day=(u.day||0)+them;u.arm+=them;if(them>0&&u.day>=45)khoe(u,f,u,70)}
  if(f==='tute'&&(u.nhip=(u.nhip??1)-dt)<=0){u.nhip+=1;
    const doi=tlDoi(u.side),cap=doi.filter(a=>a.hp<a.max&&doi.some(b=>b!==a&&ke(a,b)));
    for(const a of cap)heal(u,a,flat(u,14));
    if(cap.length)khoe(u,f,cap[0],50)}
}
// trước khi gây sát thương: trả về sát thương mới, -1 = bị né
function tlDanh(u,e,dmg){
  const f=U[u.k].f,dir=Math.sign(e.x-u.x)||1;
  if(U[e.k].f==='vucong'&&e.stun<=0&&(e.nhan=(e.nhan||0)+1)%4===0){
    khoe(e,'vucong',e,85,dir>0);add_fx('text',700,{x:e.x,y:e.y-44,c:'#ff9ab0',s:'Né!'});damage(e,u,e.atk*1.2);return -1}
  if(f==='choi'){u.lau=u.cu===e?Math.min(8,u.lau+1):0;u.cu=e;dmg*=1+.08*u.lau;if(u.lau===8&&u.n%4===0)khoe(u,f,e,55)}
  if(f==='kiemla'&&u.chem2){u.chem2=false;khoe(u,f,e,75,dir<0);damage(u,e,dmg)}
  if(f==='suong'&&!foesOf(u).some(w=>w!==e&&Math.abs(w.x-e.x)<50&&Math.abs(w.y-e.y)<40)){dmg*=1.5;if(u.n%3===1)khoe(u,f,e,65,dir<0)}
  return dmg;
}
function tlSauDanh(u,e,dmg){
  const f=U[u.k].f,dir=Math.sign(e.x-u.x)||1;
  if(f==='cungla'&&u.n%4===0){e.slow=3;khoe(u,f,e,60,dir<0)}
  if(f==='nam'&&u.n===1){khoe(u,f,e,65);camMam(u,e,2)}
  if(f==='xagai'){const w=foesOf(u).filter(w=>w!==e&&(w.x-e.x)*dir>=0&&Math.abs(w.x-e.x)<110&&Math.abs(w.y-e.y)<25).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
    if(w){add_fx('arrow',200,{x:e.x,y:e.y-16,X:w.x,Y:w.y-16,dir,c:'#d8e86a'});damage(u,w,dmg*.6);if(u.n%3===0)khoe(u,f,w,60)}}
}
Object.assign(SKILL,{
  choi:{n:'Bén rễ',passive:true,d:u=>`Đánh liên tiếp cùng một địch: mỗi đòn đau thêm 8%, tối đa +64%.`},
  kiemla:{n:'Chém kép',passive:true,d:u=>`Sau mỗi đợt nở, đòn kế chém hai lần.`},
  vucong:{n:'Múa né',passive:true,d:u=>`Cứ đòn thứ 4 nhận vào thì né và chém trả ${pct(u,1.2)} sát thương.`},
  trang:{n:'Trảm nguyệt',d:u=>`Chém ánh trăng quét một hàng: ${pct(u,2.4)} sát thương.`,
    cast(u,e,c){for(const w of hang(c,e))c.hit(w,u.atk*2.4)}},
  nemqua:{n:'Quả nổ',d:u=>`Ném quả nổ: ${pct(u,1.3)} sát thương cả cụm, mỗi địch trúng 1 mầm (3 mầm thì nở, hồi máu đồng đội).`,
    cast(u,e,c){c.shot('ball',e,'#ffb32a');for(const w of near(c.foes,e,55)){c.hit(w,u.atk*1.3);camMam(u,w,1)}}},
  cungla:{n:'Tên lá',passive:true,d:u=>`Đòn thứ 4 làm địch đánh chậm 3 giây.`},
  xagai:{n:'Tên xuyên',passive:true,d:u=>`Tên xuyên thêm 1 địch phía sau: 60% sát thương.`},
  nuhoang:{n:'Mùa hoa',d:u=>`Hồi ${flat(u,160)} máu cho cả đội và ép nở ngay một đợt.`,
    cast(u,e,c){for(const a of c.allies)heal(u,a,flat(u,160));noHoa(u.side)}},
  suong:{n:'Săn lẻ',passive:true,d:u=>`+50% sát thương lên địch đứng lẻ.`},
  nam:{n:'Gieo bào tử',passive:true,d:u=>`Đòn đầu cắm luôn 2 mầm (3 mầm thì nở, hồi máu đồng đội).`},
  buom:{n:'Cánh đêm',d:u=>`Bay tới địch nhiều mầm nhất (không có thì địch yếu nhất), đâm ${pct(u,2.8)} sát thương.`,
    cast(u,e,c){const t=c.foes.filter(w=>w.mam).sort((a,b)=>b.mam-a.mam)[0]||weakest(c.foes,1)[0];
      u.x=giu(t.x+(u.side?16:-16));u.y=t.y;u.hide=.8;c.hit(t,u.atk*2.8)}},
  canhgo:{n:'Vỏ cứng',passive:true,d:u=>`Đứng yên thì giáp dày thêm 3 mỗi giây, tối đa +45.`},
  hsday:{n:'Quấn chân',d:u=>`Quấn chân địch trước mặt 1 giây (không đi được), gây ${pct(u,1.4)} sát thương.`,
    cast(u,e,c){c.hit(e,u.atk*1.4);e.root=1}},
  reu:{n:'Đập đất',d:u=>`Đập đất gây ${pct(u,1.2)} quanh mình; khiên ${flat(u,200)} cho mình và đồng đội đứng cạnh.`,
    cast(u,e,c){for(const w of near(c.foes,u,65))c.hit(w,u.atk*1.2);for(const a of c.allies)if(a===u||ke(a,u))c.shield(a,flat(u,200))}},
  thancay:{n:'Vươn rễ',d:u=>`Khiên ${flat(u,220)}, kéo địch quanh mình lại và ép đánh mình 3 giây.`,
    cast(u,e,c){c.shield(u,flat(u,220));for(const w of near(c.foes,u,130)){w.x=giu(u.x+Math.sign(w.x-u.x||1)*26);w.taunt=u;w.tauntT=3}}},
  nhaccong:{n:'Khúc gọi hoa',d:u=>`Đợt nở kế đến sớm 3 giây, đồng đội đứng gần hồi ${flat(u,70)} máu.`,
    cast(u,e,c){if(G.sim.no)G.sim.no[u.side]-=3;for(const a of near(c.allies,u,110))heal(u,a,flat(u,70))}},
  thaolang:{n:'Thuốc lá rừng',d:u=>`Hồi ${flat(u,320)} máu cho đồng đội yếu nhất.`,
    cast(u,e,c){for(const a of weakest(c.allies,1))c.heal(a,flat(u,320))}},
  tute:{n:'Ánh trăng nối',passive:true,d:u=>`Đồng đội đứng cạnh nhau hồi ${flat(u,14)} máu mỗi giây.`},
});
