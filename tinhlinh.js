/* Tinh linh: 18 lính (TINH_LINH_TOC.md). Kỹ năng và số là NHÁP, chưa giả lập cân bằng. 7 tộc nhỏ ở giữa file.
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
const TL_NO=['choi','kiemla','vucong','thancay','nuhoang','nhaccong']; // lính Nở hoa: có đợt nở mỗi 6 giây
const NHIP_NO=6;
/* 7 tộc nhỏ (TINH_LINH_TOC.md). Số là NHÁP, cân bằng ở đợt 3. Đổi số ở đây thì thẻ buff tự đổi theo */
const RE_GIAP=[0,15,30],RE_HOI=[0,.008,.015];          // Rễ sâu: giáp + kháng, % máu/giây
const NO_HOI=[0,.09,.13],NO_CONG=[0,.09,.14];         // Nở hoa: mỗi đợt
const DAY_CAP=[0,1,9];                                // Dây leo: số cặp tối đa
const SUONG_HANG=[0,1,2];                             // Sương mù: số hàng được phủ
const MAM_HOI=[35,50,75];                           // mầm nở hồi máu (mốc 0/1/2), nhân theo sao
const CAY_MAU=1500,CAY_CHO=5,CAY_LAU=8;               // Cổ thụ
const HANG=['trên','giữa','dưới'];
// số kỹ năng (hệ số công, máu hồi/khiên ở 0 sao, giây)
const TL_SO={choi:.08,trang:4,nemqua:1,suong:1.2,buom:4,cungla:3,vucong:2.5,hsday:1,reu:110,thancay:220,nhaccong:160,thaolang:200,tute:14,nuhoang:260,kiemla:1.8,xagai:.35,canhgo:30};
[['resau','Rễ sâu','Cắm rễ',[2,3],'choi canhgo hsday reu thancay',['Đứng yên 1 giây thì cắm rễ: +15 giáp, kháng; hồi 0,8% máu mỗi giây. Phải đi hoặc bị đẩy thì mất','Cắm rễ: +30 giáp, kháng; hồi 1,5% máu mỗi giây']],
['nohoa','Nở hoa','Mùa nở',[2,4],'choi kiemla vucong nuhoang thancay nhaccong',['Cứ 6 giây nở một đợt: hồi 9% máu, +9% công, cộng dồn','Mỗi đợt hồi 13% máu, +14% công']],
['dayleo','Dây leo','Nối dây',[2,3],'xagai hsday reu thaolang tute',['Đầu trận nối 1 cặp đứng cạnh nhau (có lính Dây leo): chia đôi sát thương','Mỗi lính Dây leo đều nối với 1 đồng đội đứng cạnh']],
['suongmu','Sương mù','Màn sương',[2,3],'vucong trang cungla suong buom',['Phủ sương hàng đông quân mình nhất: cứ đòn xa thứ 3 bắn vào đó thì trượt','Phủ 2 hàng']],
['gieomam','Gieo mầm','Mầm sống',[2,3],'nemqua cungla xagai nam thaolang',['Đòn đánh cắm mầm, đủ 3 mầm thì nở: hồi 50 máu cho đồng đội yếu nhất','Mầm nở hồi 75 máu']],
['diemlanh','Điềm lành','Ô hoang',[3],'trang nam buom nhaccong tute',['Lượt quay miễn phí mỗi vòng có 1 ô hoang, thay được mọi biểu tượng']],
['cothu','Cổ thụ','Cây ngàn năm',[1],'nuhoang',['1 lần mỗi trận, sau 5 giây: cây khổng lồ mọc chắn hàng đông địch nhất trong 8 giây']]
].forEach(([k,n,buff,need,u,d])=>TRAITS.push({k,n,buff,need,tl:1,u:u.split(' '),d}));

const ke=(a,b)=>a.slot>=0&&b.slot>=0&&Math.abs((a.slot/3|0)-(b.slot/3|0))+Math.abs(a.slot%3-b.slot%3)===1; // đứng cạnh trên lưới 3x3
const tlDoi=s=>G.sim.filter(w=>w.side===s&&w.hp>0&&!w.summon);
const coDay=f=>TRAITS.find(t=>t.k==='dayleo').u.includes(f);
// cặp nối dây: xét theo thứ tự ô, mỗi con tối đa 1 dây, ưu tiên nối với lính Dây leo (đoán trước được)
function capNoi(list,max){ // list: [{f,slot}]
  const ra=[],roi=new Set(),ds=list.slice().sort((a,b)=>a.slot-b.slot);
  for(const a of ds){
    if(ra.length>=max)break;if(roi.has(a)||!coDay(a.f))continue;
    const b=ds.filter(b=>b!==a&&!roi.has(b)&&ke(a,b)).sort((x,y)=>coDay(y.f)-coDay(x.f))[0];
    if(b){ra.push([a,b]);roi.add(a);roi.add(b)}
  }
  return ra;
}
// hàng được phủ sương: đông quân nhất trước, bằng nhau thì hàng trên
const hangSuong=(slots,n)=>[0,1,2].map(r=>({r,n:slots.filter(i=>i%3===r).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n||a.r-b.r).slice(0,n).map(x=>x.r);
const hangCua=u=>Math.max(0,Math.min(2,Math.round((u.y-HANG_Y)/HANG_CACH)));
const TL_K={hp:1.08,atk:1.08}; // nút cân bằng chung của Tinh linh (cân với Nhân ~50%, tools/giala_doi.js)
function tlRaTran(team,T){ // gọi 1 lần lúc ra trận cho mỗi đội
  for(const o of team)if(U[o.k].toc===2){o.hp*=TL_K.hp;o.atk*=TL_K.atk;o.max=o.hp}
  if(T.dayleo)for(const[a,b]of capNoi(team.map(o=>({f:U[o.k].f,slot:o.slot,o})),DAY_CAP[T.dayleo])){a.o.noi=b.o;b.o.noi=a.o}
  if(T.suongmu){T.suong=hangSuong(team.map(o=>o.slot),SUONG_HANG[T.suongmu]);T.suongDem=0}
}
// mầm: đủ 3 thì nở, hồi đồng đội yếu nhất của phe cắm
function camMam(src,w,n){
  if(w.hp<=0)return;w.mam=(w.mam||0)+n;
  if(w.mam>=3){w.mam-=3;const a=weakest(tlDoi(src.side),1)[0];
    if(a){heal(src,a,flat(src,MAM_HOI[src.T.gieomam||0]));add_fx('heal',600,{x:a.x,y:a.y-16})}
    add_fx('text',700,{x:w.x,y:w.y-34,c:'#9dff6a',s:'Nở mầm!'})}
}
// một đợt nở của phe s
function noHoa(s){
  for(const u of tlDoi(s)){if(!TL_NO.includes(U[u.k].f))continue;
    if(U[u.k].f==='kiemla')u.chem2=true;
    const m=u.tr.includes('nohoa')&&u.T.nohoa;if(!m)continue;
    u.atk0??=u.atk;u.atk+=u.atk0*NO_CONG[m];heal(u,u,u.max*NO_HOI[m]);
    add_fx('heal',600,{x:u.x,y:u.y-16});add_fx('text',700,{x:u.x,y:u.y-44,c:'#ffb0d8',s:'Nở!'})}
  m6No(s);
}
// Cổ thụ: cây mọc trước mặt hàng đông địch nhất, ép địch hàng đó đánh cây
function goiCay(u,hang){ // hang: chỉ định hàng (★★★ Nữ hoàng mọc mỗi hàng 1 cây)
  const foes=foesOf(u).filter(w=>!w.summon);if(!foes.length)return;u.daGoi=true;
  const r=hang??[0,1,2].map(r=>({r,n:foes.filter(w=>hangCua(w)===r).length})).sort((a,b)=>b.n-a.n||a.r-b.r)[0].r;
  const ds=foes.filter(w=>hangCua(w)===r),truoc=ds.sort((a,b)=>u.side?b.x-a.x:a.x-b.x)[0],hp=CAY_MAU*sao(u),y=hangY(r);if(!truoc)return; // hàng trống
  const cay={k:KEY.cothu,t:4,s:u.s,side:u.side,summon:true,hp,max:hp,atk:0,range:0,cd:0,as:9,arm:40,mr:40,mana:0,maxMana:0,spd:0,n:0,shield:0,stun:999,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T:{},items:[],stat:{p:0,m:0,taken:0,heal:0},sc:.85,h:88,cuaHau:hang===undefined?null:u,x:giu(truoc.x+(u.side?30:-30)),y:y+1};
  G.sim.push(cay);for(const w of ds){w.taunt=cay;w.tauntT=CAY_LAU}
  G.shake=performance.now();khoe(u,'nuhoang',cay,110);add_fx('text',1500,{x:cay.x,y:y-70,c:'#9dff6a',s:'CỔ THỤ!'});add_fx('boom',350,{x:cay.x,y:y-6,r:16,c:'#8a5a32'});
}
function tlTran(dt){ // gọi mỗi nhịp trận
  const S=G.sim;S.no||(S.no=[NHIP_NO,NHIP_NO]);
  for(const s of[0,1])if((S.no[s]-=dt)<=0){S.no[s]+=NHIP_NO;noHoa(s)}
  for(const c of S)if(c.hp>0&&U[c.k].f==='cothu'&&(c.age>CAY_LAU||!tlDoi(c.side).length))c.hp=0; // cây tàn
}
function tlBuoc(u,dt){ // nội tại chạy theo thời gian
  u.root-=dt;const f=U[u.k].f;
  const doiCho=u.jump||Math.abs(u.x-(u.px??u.x))>.5||Math.abs(u.y-(u.py??u.y))>.5;u.px=u.x;u.py=u.y;
  u.dung=doiCho?0:(u.dung||0)+dt;
  const re=u.tr.includes('resau')&&u.T.resau;
  if(re){const moi=u.dung>=1;
    if(moi!==!!u.re){const g=(moi?1:-1)*RE_GIAP[re];u.arm+=g;u.mr+=g;u.re=moi}
    if(u.re)heal(u,u,u.max*RE_HOI[re]*dt)}
  if(u.T.cothu&&f==='nuhoang'&&!u.daGoi&&u.age>CAY_CHO)goiCay(u);
  if(f==='canhgo'&&u.dung>.2){const them=Math.min(TL_SO.canhgo-(u.day||0),3*dt);u.day=(u.day||0)+them;u.arm+=them;if(them>0&&u.day>=TL_SO.canhgo)khoe(u,f,u,70)}
  if(f==='tute'&&(u.nhip=(u.nhip??1)-dt)<=0){u.nhip+=1;
    const doi=tlDoi(u.side);let cap=doi.filter(a=>a.noi?.hp>0);
    if(!cap.length)cap=doi.filter(a=>ke(a,u));
    cap=cap.filter(a=>a.hp<a.max);
    for(const a of cap)heal(u,a,flat(u,TL_SO.tute));
    if(cap.length)khoe(u,f,cap[0],50)}
}
// dòng "đang được buff gì" trên thẻ buff; p: người đang xem, k: tộc nhỏ, t: mốc đang đạt
function tlInfo(p,k,t){
  const tr=TRAITS.find(x=>x.k===k),n=count(field(p))[TRAITS.indexOf(tr)];
  if(!t)return `<p>Chưa kích hoạt: thiếu ${tr.need[0]-n} lính. Chưa được buff.</p>`;
  const ds=(p.slots?p.slots.map((u,slot)=>u&&{u,slot}).filter(Boolean):field(p).map((u,slot)=>({u,slot}))).map(o=>({...o,f:U[o.u.k].f,n:U[o.u.k].n}));
  const q=ds.filter(o=>tr.u.includes(o.f)).length;
  const s={
    resau:()=>`${q} lính Rễ sâu: đứng yên thì +${RE_GIAP[t]} giáp, kháng; hồi ${String(RE_HOI[t]*100).replace('.',',')}% máu/giây`,
    nohoa:()=>`${q} lính Nở hoa: mỗi ${NHIP_NO} giây hồi ${Math.round(NO_HOI[t]*100)}% máu, +${Math.round(NO_CONG[t]*100)}% công (cộng dồn, sau 30 giây +${Math.round(NO_CONG[t]*500)}%)`,
    dayleo:()=>{const c=capNoi(ds,DAY_CAP[t]);return c.length?`${c.length} cặp chia đôi sát thương: ${c.map(([a,b])=>a.n+' ⇄ '+b.n).join(' · ')}`:'Chưa có cặp: xếp lính Dây leo đứng cạnh đồng đội'},
    suongmu:()=>`Đang phủ hàng ${hangSuong(ds.map(o=>o.slot),SUONG_HANG[t]).map(r=>HANG[r]).join(' và ')}: đòn xa thứ 3 bắn vào đó bị trượt`,
    gieomam:()=>`${q} lính Gieo mầm: mỗi đòn cắm 1 mầm, mầm nở hồi ${MAM_HOI[t]} máu (nhân theo sao)`,
    hoixuan:()=>`Đủ ${AN_MAX} ấn thì nở Hoa Sen hồi máu cả đội`,
    diemlanh:()=>`Lượt quay miễn phí mỗi vòng có 1 ô hoang`,
    cothu:()=>`1 cây ${Math.round(CAY_MAU*sao({t:4,s:Math.max(0,...ds.filter(o=>o.f==='nuhoang').map(o=>o.u.s))}))} máu, mọc sau ${CAY_CHO} giây, đứng ${CAY_LAU} giây`,
  }[k]();
  return `<p class="on">Đang được: ${s}</p>`;
}
// trước khi gây sát thương: trả về sát thương mới, -1 = bị né
function tlDanh(u,e,dmg){
  const f=U[u.k].f,dir=Math.sign(e.x-u.x)||1;
  if(u.range>50&&e.T.suong?.includes(hangCua(e))&&++e.T.suongDem%3===0){add_fx('text',700,{x:e.x,y:e.y-44,c:'#dfe8ff',s:'Trượt!'});return -1}
  if(U[e.k].f==='vucong'&&e.stun<=0&&(e.nhan=(e.nhan||0)+1)%4===0){
    khoe(e,'vucong',e,85,dir>0);add_fx('text',700,{x:e.x,y:e.y-44,c:'#ff9ab0',s:'Né!'});damage(e,u,e.atk*TL_SO.vucong);return -1}
  if(f==='choi'){u.lau=u.cu===e?Math.min(8,u.lau+1):0;u.cu=e;dmg*=1+TL_SO.choi*u.lau;if(u.lau===8&&u.n%4===0)khoe(u,f,e,55)}
  if(f==='kiemla'&&u.chem2){u.chem2=false;khoe(u,f,e,75,dir<0);damage(u,e,dmg*TL_SO.kiemla)}
  if(f==='suong'&&!foesOf(u).some(w=>w!==e&&Math.abs(w.x-e.x)<60&&Math.abs(w.y-e.y)<40)){dmg*=1+TL_SO.suong;if(u.n%3===1)khoe(u,f,e,65,dir<0)}
  return dmg;
}
function tlSauDanh(u,e,dmg){
  const f=U[u.k].f,dir=Math.sign(e.x-u.x)||1;
  if(f==='cungla'&&u.n%4===0){e.slow=TL_SO.cungla;khoe(u,f,e,60,dir<0)}
  if(f==='nam'&&u.n===1){khoe(u,f,e,65);camMam(u,e,2)}
  else if(u.tr.includes('gieomam')&&u.T.gieomam)camMam(u,e,1);
  if(f==='xagai'){const w=foesOf(u).filter(w=>w!==e&&(w.x-e.x)*dir>=0&&Math.abs(w.x-e.x)<110&&Math.abs(w.y-e.y)<25).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
    if(w){add_fx('arrow',200,{x:e.x,y:e.y-16,X:w.x,Y:w.y-16,dir,c:'#d8e86a'});damage(u,w,dmg*TL_SO.xagai);if(u.n%3===0)khoe(u,f,w,60)}}
}
Object.assign(SKILL,{
  choi:{n:'Bén rễ',passive:true,d:u=>`Đánh liên tiếp cùng một địch: mỗi đòn đau thêm ${Math.round(TL_SO.choi*100)}%, tối đa +${Math.round(TL_SO.choi*800)}%.`},
  kiemla:{n:'Chém kép',passive:true,d:u=>`Sau mỗi đợt nở, đòn kế chém thêm một nhát ${Math.round(TL_SO.kiemla*100)}%.`},
  vucong:{n:'Múa né',passive:true,d:u=>`Cứ đòn thứ 4 nhận vào thì né và chém trả ${pct(u,TL_SO.vucong)} sát thương.`},
  trang:{n:'Trảm nguyệt',d:u=>`Chém ánh trăng quét một hàng: ${pct(u,TL_SO.trang)} sát thương.`,
    cast(u,e,c){for(const w of hang(c,e))c.hit(w,u.atk*TL_SO.trang)}},
  nemqua:{n:'Quả nổ',d:u=>`Ném quả nổ: ${pct(u,TL_SO.nemqua)} sát thương cả cụm, mỗi địch trúng 1 mầm (3 mầm thì nở, hồi máu đồng đội).`,
    cast(u,e,c){c.shot('ball',e,'#ffb32a');for(const w of near(c.foes,e,55)){c.hit(w,u.atk*TL_SO.nemqua);camMam(u,w,1)}}},
  cungla:{n:'Tên lá',passive:true,d:u=>`Đòn thứ 4 làm địch đánh chậm ${TL_SO.cungla} giây.`},
  xagai:{n:'Tên xuyên',passive:true,d:u=>`Tên xuyên thêm 1 địch phía sau: ${Math.round(TL_SO.xagai*100)}% sát thương.`},
  nuhoang:{n:'Mùa hoa',d:u=>`Hồi ${flat(u,TL_SO.nuhoang)} máu cho cả đội và ép nở ngay một đợt.`,
    cast(u,e,c){for(const a of c.allies)heal(u,a,flat(u,TL_SO.nuhoang));noHoa(u.side)}},
  suong:{n:'Săn lẻ',passive:true,d:u=>`+${Math.round(TL_SO.suong*100)}% sát thương lên địch đứng lẻ.`},
  nam:{n:'Gieo bào tử',passive:true,d:u=>`Đòn đầu cắm luôn 2 mầm (3 mầm thì nở, hồi máu đồng đội).`},
  buom:{n:'Cánh đêm',d:u=>`Bay tới địch nhiều mầm nhất (không có thì địch yếu nhất), đâm ${pct(u,TL_SO.buom)} sát thương.`,
    cast(u,e,c){const t=c.foes.filter(w=>w.mam).sort((a,b)=>b.mam-a.mam)[0]||weakest(c.foes,1)[0];
      u.x=giu(t.x+(u.side?16:-16));u.y=t.y;u.hide=.8;c.hit(t,u.atk*TL_SO.buom)}},
  canhgo:{n:'Vỏ cứng',passive:true,d:u=>`Đứng yên thì giáp dày thêm 3 mỗi giây, tối đa +${TL_SO.canhgo}.`},
  hsday:{n:'Quấn chân',d:u=>`Quấn chân địch trước mặt 1 giây (không đi được), gây ${pct(u,TL_SO.hsday)} sát thương.`,
    cast(u,e,c){c.hit(e,u.atk*TL_SO.hsday);e.root=1}},
  reu:{n:'Đập đất',d:u=>`Đập đất gây ${pct(u,1.2)} quanh mình; khiên ${flat(u,TL_SO.reu)} cho mình và quân nối dây với mình.`,
    cast(u,e,c){for(const w of near(c.foes,u,65))c.hit(w,u.atk*1.2);for(const a of c.allies)if(a===u||a===u.noi)c.shield(a,flat(u,TL_SO.reu))}},
  thancay:{n:'Vươn rễ',d:u=>`Khiên ${flat(u,TL_SO.thancay)}, kéo địch quanh mình lại và ép đánh mình 3 giây.`,
    cast(u,e,c){c.shield(u,flat(u,TL_SO.thancay));for(const w of near(c.foes,u,130)){w.x=giu(u.x+Math.sign(w.x-u.x||1)*26);w.taunt=u;w.tauntT=3}}},
  nhaccong:{n:'Khúc gọi hoa',d:u=>`Đợt nở kế đến sớm 3 giây, đồng đội đứng gần hồi ${flat(u,TL_SO.nhaccong)} máu.`,
    cast(u,e,c){if(G.sim.no)G.sim.no[u.side]-=3;for(const a of near(c.allies,u,110))heal(u,a,flat(u,TL_SO.nhaccong))}},
  thaolang:{n:'Thuốc lá rừng',d:u=>`Hồi ${flat(u,TL_SO.thaolang)} máu cho đồng đội yếu nhất.`,
    cast(u,e,c){for(const a of weakest(c.allies,1))c.heal(a,flat(u,TL_SO.thaolang))}},
  tute:{n:'Ánh trăng nối',passive:true,d:u=>`Các quân đang nối dây hồi ${flat(u,TL_SO.tute)} máu mỗi giây (chưa có dây thì hồi quân đứng cạnh).`},
});
