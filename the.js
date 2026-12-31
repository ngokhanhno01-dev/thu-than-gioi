/* Thẻ hỗ trợ: ra từ đường 3 biểu tượng thẻ trên máy quay, giữ tối đa 3, dùng 1 lần lúc chuẩn bị.
   [bậc 0-4, tên, công dụng, đích: ''=bấm dùng | 'u'=1 lính | 'r'=1 hàng | 'i'=1 đồ, hiệu lực] */
const gain=t=>give(cell4(t)),flag=k=>(p,u)=>{(u.buff||=[]).push(k)},team=k=>()=>{G.team.push(k)};
function cell4(t){const m=U.filter(u=>u.v<5&&u.t===t);return{k:m[R(m.length)].k,t,s:0}}
const gift=()=>{G.me.items.push({i:R(4)})};
const CARDS=[
 [0,'Bánh mì','1 lính +15% máu','u',flag('banh')],[0,'Đá mài','1 lính +15% công','u',flag('da')],
 [0,'Khiên gỗ','1 lính có khiên 20% máu','u',flag('khien')],[0,'Giày nhẹ','1 lính +15% tốc đánh','u',flag('giay')],
 [0,'Giáp vá','1 lính +20 giáp, kháng','u',flag('giap')],[0,'Túi xu','+4 vàng','',p=>{p.gold+=4}],
 [0,'Vé quay','1 lượt quay miễn phí','',()=>{G.tickets++}],[0,'Đẩy thêm','Thêm 1 lần đẩy vòng này','',()=>{G.pushed?G.pushed=false:G.extra++}],
 [0,'Lính dự bị','Nhận 1 lính Thường','',()=>{gain(0)}],
 [1,'Nước tăng lực','1 lính đầy mana đầu trận','u',flag('mana')],
 [1,'Đổi quân','Đổi 1 lính lấy lính khác cùng bậc','u',(p,u)=>{const m=U.filter(x=>x.v<5&&x.t===u.t&&x.k!==u.k);if(!m.length)return false;u.k=m[R(m.length)].k;autoMerge()}],
 [1,'Lệnh đột kích','1 lính cận chiến nhảy ra hàng sau','u',(p,u)=>ranged(u)?false:flag('nhay')(p,u)],
 [1,'Răng sói','1 lính hút máu 15%','u',flag('rang')],[1,'Tên lửa','1 lính đòn đầu x2','u',flag('lua')],
 [1,'Heo đất','Sau 2 vòng nhận 12 vàng','',()=>{G.pig.push(G.round+2)}],[1,'Chiến lợi phẩm','Thắng trận này +6 vàng','',()=>{G.winG+=6}],
 [1,'Bảo hiểm','Thua trận này +8 vàng','',()=>{G.loseG+=8}],[1,'Phiếu thợ','Lần nâng máy kế rẻ 8 vàng','',()=>{G.disc+=8}],
 [1,'Cỏ bốn lá','Lượt quay kế chắc trúng','',p=>{p.miss=2}],[1,'Đồ nhặt','Nhận 1 đồ gốc','',gift],
 [1,'Cứu thương','+5 máu (tối đa 100)','',p=>{p.hp=Math.min(100,p.hp+5)}],
 [2,'Cờ mượn','1 lính thêm 1 tộc nhỏ tự chọn','u',(p,u,done)=>{choose('Chọn tộc nhỏ',TRAITS.filter(t=>t.k!=='thongsoai'&&!t.u.includes(U[u.k].f)).map(t=>[t.n,t.buff,'#c77dff',()=>{u.flag=t.k;done()}]));return 'wait'}],
 [2,'Quân lương','1 hàng ngang +15% máu, công','r',(p,u,i)=>{G.row=i%3}],
 [2,'Trống trận','Cả đội +10% tốc đánh','',team('trong')],[2,'Lãi đậm','Lãi vòng sau x2 (tối đa 10)','',()=>{G.dbl=true}],
 [2,'Hạ giá','Giá quay không tăng trong vòng này','',()=>{G.flat=G.spins}],[2,'Chiêu mộ','Nhận 1 lính Sử thi','',()=>{gain(2)}],
 [2,'Búa rèn','Đổi 1 đồ gốc sang đồ gốc khác','i',(p,it,done)=>{if(it.i>3)return false;choose('Đổi thành',[0,1,2,3].filter(i=>i!==it.i).map(i=>[ITEM[i][1],ITEM[i][2],'#c77dff',()=>{it.i=i;done()}]));return 'wait'}],
 [3,'Bản sao','Thêm 1 bản sao 1 sao (lính bậc 1–3)','u',(p,u)=>{if(u.t>2)return false;give({k:u.k,t:u.t,s:0})}],
 [3,'Vận đỏ','Lượt kế ra bậc như máy cấp kế','',p=>{p.luck=true}],
 [3,'Hộ mệnh','1 lính chết lần đầu còn 30% máu','u',flag('song')],[3,'Khiên vương','Thua trận này không mất máu','',()=>{G.noLoss=true}],
 [4,'Hịch xuất trận','Cả đội đầy mana đầu trận','',team('hich')]];
const cardState=()=>({hand:[],picks:[],team:[],row:-1,tickets:0,extra:0,pig:[],winG:0,loseG:0,noLoss:false,disc:0,dbl:false,flat:99});
function clearBattle(){owned().forEach(u=>{delete u.buff;delete u.flag});Object.assign(G,{team:[],row:-1,winG:0,loseG:0,noLoss:false})}
// n lựa chọn, bậc theo tỉ lệ cấp máy
function offer(n,lv){const out=[];while(out.length<n){let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];
  let m;do{m=CARDS.map((c,i)=>i).filter(i=>CARDS[i][0]===t&&!out.includes(i))}while(!m.length&&(t=(t+4)%5,true));out.push(m[R(m.length)])}return out}
let choosing=false;
function choose(title,opts){choosing=true;const e=$('pick');e.hidden=false;
  e.innerHTML=`<h3>${title}</h3><div>`+opts.map(o=>`<button style="border-color:${o[2]}"><b style="color:${o[2]}">${o[0]}</b>${o[1]}</button>`).join('')+'</div>';
  [...e.querySelectorAll('button')].forEach((b,j)=>b.onclick=()=>{choosing=false;e.hidden=true;opts[j][3]();ui();nextPick()})}
function nextPick(){if(choosing||!G?.picks.length)return;const list=G.picks.shift();
  choose(G.hand.length<3?'Chọn 1 thẻ hỗ trợ':'Chọn 1 thẻ (thay thẻ cũ nhất)',list.map(i=>[CARDS[i][1],CARDS[i][2],RARE[CARDS[i][0]][1],()=>{G.hand.push(i);if(G.hand.length>3)G.hand.shift()}]))}
let handHtml='';
function renderHand(){const h=G.hand.map((c,i)=>`<button data-h="${i}" style="border-color:${RARE[CARDS[c][0]][1]}"><img src="assets/ui/icon_the.png" alt="">${CARDS[c][1]}</button>`).join('');
  if(h!==handHtml)$('hand').innerHTML=handHtml=h}
// thả thẻ: to = ô lính, ô đồ; thẻ không cần đích thì thả hoặc chạm là dùng
function useCard(h,to){const id=G.hand[h],c=CARDS[id];if(!c||G.phase!=='prep'||anim||choosing)return;
  const p=G.me,kind=c[3],done=()=>{const j=G.hand.indexOf(id);if(j>=0)G.hand.splice(j,1);sfx('up');note('Dùng: '+c[1])};
  let t=null;
  if(kind==='u')t=to&&p[to.a]&&to.a!=='items'&&p[to.a][to.i];
  if(kind==='i')t=to?.a==='items'&&p.items[to.i];
  if(kind==='r')t=to?.a==='slots';
  if(kind&&!t)return note(c[1]+': kéo thẻ vào '+{u:'1 lính',r:'1 hàng trên sân',i:'đồ trong kho'}[kind]);
  const r=c[4](p,t,kind==='r'?to.i:done);
  if(r===false)return note('Không dùng được cho mục tiêu này');
  if(r!=='wait')done();ui()}
// hiệu lực thẻ lên chỉ số lúc vào trận / xem thẻ lính
function cardStats(o,u,i){const b=u.buff||[];
  if(b.includes('banh'))o.hp*=1.15;if(b.includes('da'))o.atk*=1.15;if(b.includes('khien'))o.ward+=.2;
  if(b.includes('giay'))o.as/=1.15;if(b.includes('giap')){o.arm+=20;o.mr+=20}if(b.includes('mana'))o.mana=o.maxMana;
  if(b.includes('nhay'))o.dive=true;if(b.includes('rang'))o.ls+=.15;if(b.includes('lua'))o.first=true;if(b.includes('song'))o.revive=true;
  if(G.row>=0&&i%3===G.row){o.hp*=1.15;o.atk*=1.15}
  if(G.team.includes('trong'))o.as/=1.1;if(G.team.includes('hich'))o.mana=o.maxMana}
