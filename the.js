/* Thẻ hỗ trợ: quay trúng đường thẻ thì chạm chọn 1, áp dụng luôn. Không chọn mục tiêu, không giữ thẻ.
   Thẻ chiến đấu có tác dụng 1 trận (trận ngay sau đó); vàng, lính, đồ, máu, lượt quay nhận ngay. */
// [bậc 0-4, tên, công dụng, hình, hiệu lực, {key: thẻ chiến đấu; live: lúc này có ích; ready: bấm được}]
const team=(t,name,desc,pic,live=()=>owned().length>0)=>[t,name,desc,'ui/the/'+pic,()=>{G.team.push(pic)},{key:pic,live:()=>!G.team.includes(pic)&&live()}];
const now=(t,name,desc,pic,fn,rule={})=>[t,name,desc,pic.includes('/')?pic:'ui/the/'+pic,fn,rule];
const benchRoom=()=>G.me.bench.includes(null);
const gain=t=>{const m=U.filter(u=>u.v<5&&u.t===t&&(u.toc|0)===G.me.toc);give({k:m[R(m.length)].k,t,s:0})};
const gains=(t,name,desc,pic,tier)=>now(t,name,desc,pic,()=>gain(tier),{ready:benchRoom});
const hasMana=()=>field(G.me).some(u=>!SKILL[U[u.k].f].passive); // thẻ mana chỉ hiện khi có lính chủ động trên sân
const isAssassin=u=>U[u.k].v===2;
const someRanged=()=>owned().some(ranged),someMelee=()=>owned().some(u=>!ranged(u));
const copyable=()=>owned().filter(u=>u.t<=2);
// hàng chờ đầy vẫn sao chép được nếu bản sao ghép ngay
const copyNow=()=>copyable().filter(u=>benchRoom()||owned().filter(v=>v.k===u.k&&v.s===0).length>=2);
// Đổi quân: lính lẻ (không có con giống), 0 sao, bậc 1–2, đang ở hàng chờ
const swappable=()=>G.me.bench.filter(u=>u&&u.s===0&&u.t<=1&&owned().filter(v=>v.k===u.k).length===1).sort((a,b)=>a.t-b.t);
function swapUp(){const u=swappable()[0],m=U.filter(v=>v.v<5&&v.t===u.t+1&&(v.toc|0)===G.me.toc);
  G.me.bench[G.me.bench.indexOf(u)]={k:m[R(m.length)].k,t:u.t+1,s:0,id:++uid,it:u.it};autoMerge()}
// Cờ mượn: tộc nhỏ đang thiếu đúng 1 lính để lên mốc (nhiều tộc thì lấy tộc đông nhất), không có thì -1
const flagTrait=n=>n.reduce((best,v,i)=>v&&TRAITS[i].need.includes(v+1)&&(best<0||v>n[best])?i:best,-1);
const CARDS=[
 team(0,'Bánh mì','Cả đội +8% máu','banh'),team(0,'Đá mài','Cả đội +8% công','damai'),
 team(0,'Khiên gỗ','Hàng đầu có khiên 20% máu','khien'),team(0,'Giày nhẹ','Lính xa +12% tốc đánh','giay',someRanged),
 team(0,'Giáp vá','Hàng đầu +20 giáp, kháng','giap'),now(0,'Túi xu','+4 vàng','tui',p=>{p.gold+=4}),
 now(0,'Vé quay','1 lượt quay miễn phí','ve',()=>{G.tickets++}),now(0,'Đẩy thêm','Thêm 1 lần đẩy vòng này','day',()=>{G.pushed?G.pushed=false:G.extra++}),
 gains(0,'Lính dự bị','Nhận 1 lính Thường','dubi',0),
 team(1,'Nước tăng lực','Cả đội +30 mana đầu trận','nuoc',()=>hasMana()&&!G.team.includes('chieu')),
 team(1,'Lệnh đột kích','Lính gần mạnh nhất nhảy ra sau','dotkich',()=>owned().some(u=>!ranged(u)&&!isAssassin(u))),
 team(1,'Răng sói','Lính gần hút máu 12%','rang',someMelee),team(1,'Tên lửa','Lính xa đòn đầu x2','ten',someRanged),
 now(1,'Heo đất','Sau 2 vòng nhận 12 vàng','heo',()=>{G.pig.push(G.round+2)}),now(1,'Chiến lợi phẩm','Thắng trận này +6 vàng','chienloi',()=>{G.winG+=6}),
 now(1,'Bảo hiểm','Thua trận này +8 vàng','baohiem',()=>{G.loseG+=8}),
 now(1,'Phiếu thợ','Lần nâng máy kế rẻ 8 vàng','phieu',()=>{G.disc+=8},{live:()=>G.me.lv<LV_MAX&&G.disc<COST[G.me.lv]}),
 now(1,'Cỏ bốn lá','Lượt quay kế chắc trúng','co',p=>{p.miss=2},{live:()=>!G.me.luck&&G.me.miss<2}),
 now(1,'Đổi quân','Lính lẻ ở hàng chờ lên 1 bậc','doi',swapUp,{live:()=>swappable().length>0}),
 now(1,'Đồ nhặt','Nhận 1 đồ gốc','ui/icon_trangbi',p=>{p.items.push({i:R(4)})}),
 now(1,'Cứu thương','+5 máu (tối đa 100)','cuuthuong',p=>{p.hp=Math.min(100,p.hp+5)},{live:()=>G.me.hp<100}),
 team(2,'Cờ mượn','Tộc nhỏ sắp đủ mốc được +1','comuon',()=>flagTrait(count(field(G.me)))>=0),
 now(2,'Búa rèn','Đồ gốc đầu kho thành món nhỏ','bua',p=>{p.items.find(v=>v.i<4).i+=4},{live:()=>G.me.items.some(v=>v.i<4)}),
 team(2,'Quân lương','Hàng đông nhất +15% máu, công','quanluong'),
 team(2,'Trống trận','Cả đội +10% tốc đánh','trong'),now(2,'Lãi đậm','Lãi vòng sau x2 (tối đa 10)','lai',()=>{G.dbl=true},{live:()=>!G.dbl}),
 now(2,'Hạ giá','Vòng này giá quay không tăng','hagia',()=>{G.flat=G.spins},{live:()=>G.flat===99}),gains(2,'Chiêu mộ','Nhận 1 lính Sử thi','chieumo',2),
 now(3,'Bản sao','Sao chép 1 lính bậc 1–3 bất kỳ','bansao',()=>{const m=copyNow(),u=m[R(m.length)];give({k:u.k,t:u.t,s:0})},
   {live:()=>copyable().length>0,ready:()=>copyNow().length>0}),
 now(3,'Vận đỏ','Lượt kế ra bậc như máy cấp kế','vando',p=>{p.luck=true},{live:()=>!G.me.luck&&G.me.lv<LV_MAX}),
 team(3,'Hộ mệnh','Lính mạnh nhất sống lại 1 lần','homenh',()=>owned().length>(coLoi(G.me,'doicanh')?3:0)),
 now(3,'Khiên vương','Thua trận này không mất máu','khienvuong',()=>{G.noLoss=true},{live:()=>!G.noLoss}),
 now(3,'Ngọc sao chép nhỏ','Nhận ngọc, chép tướng Sử thi trở xuống','items/chepnho',p=>{p.items.push({i:18})}),
 now(4,'Ngọc sao chép lớn','Nhận ngọc, chép tướng bất kỳ','items/cheplon',p=>{p.items.push({i:19})}),
 team(4,'Hịch xuất trận','Cả đội đầy mana đầu trận','chieu',hasMana)];
const cardState=()=>({pick:null,team:[],tickets:0,extra:0,pig:[],winG:0,loseG:0,noLoss:false,disc:0,dbl:false,flat:99,used:[],usedRound:0}); // used: thẻ đã lấy trong vòng usedRound
function clearBattle(){Object.assign(G,{team:[],winG:0,loseG:0,noLoss:false})}

/* ---- Luật (sau này online: server chạy phần này) ---- */
const live=id=>CARDS[id][5].live?.()??true; // không có ích thì không đưa ra
const ready=id=>live(id)&&(CARDS[id][5].ready?.()??true);
// n lựa chọn, bậc theo tỉ lệ cấp máy; bậc đó hết thẻ thì lùi xuống bậc thấp hơn trước
function offer(n,lv){
  const out=[],pool=t=>CARDS.map((c,i)=>i).filter(i=>CARDS[i][0]===t&&!out.includes(i)&&live(i));
  while(out.length<n){
    let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];
    const order=[0,1,2,3,4].sort((a,b)=>(a>t)-(b>t)||Math.abs(a-t)-Math.abs(b-t)),q=order.find(q=>pool(q).length);
    if(q===undefined)break;
    const m=pool(q);out.push(m[R(m.length)]);
  }
  return out;
}
function closePick(msg){G.pick=null;sfx('up');note(msg);ui()}
function take(id){
  if(G.phase!=='prep'||!G.pick?.includes(id))return;
  if(!ready(id))return note('Hàng chờ đầy, bán bớt lính');
  CARDS[id][4](G.me);if(G.usedRound!==G.round){G.used=[];G.usedRound=G.round}G.used.push(id);anh('thuong',686,286,1.5,900);closePick('Dùng: '+CARDS[id][1]);
}
const skipPick=()=>{G.me.gold+=2;closePick('+2 vàng')};
// hết giờ mà chưa chọn: áp dụng thẻ đầu tiên dùng được
function settle(){if(!G.pick)return;const id=G.pick.find(ready);id===undefined?skipPick():take(id)}

/* ---- Giao diện ---- */
// Thẻ đã lấy: gộp thành 1 chồng bài ở góc dưới phải sân (tranh thẻ mới nhất + số lượng).
// Chạm để xem tất cả thẻ của vòng, chạm lần nữa hoặc chạm chỗ khác để đóng. Chỉ để xem.
document.head.insertAdjacentHTML('beforeend',`<style>
#mini{right:97px;bottom:58px;width:32px;height:34px}#mini:empty{display:none}
#mini button{position:relative;width:100%;height:100%;padding:2px;background:#2a1a26;border:2px solid;box-shadow:inset 2px 2px #0008,inset -2px -2px #5a3418,0 0 0 2px #140a18;clip-path:none}
#mini button.many{box-shadow:0 0 0 2px #140a18,-3px -3px 0 1px #5a3418,-3px -3px 0 3px #140a18}
#mini img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
#mini b{position:absolute;right:-3px;bottom:-3px;padding:0 2px;background:#7a1f22;color:#fff;font:bold 10px/12px sans-serif}
#big{left:256px;top:56px;width:455px;max-height:256px;overflow-y:auto;touch-action:pan-y;z-index:6;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;gap:4px;padding:6px 2px;background:#140d1cee;border:2px solid #d9a85c}
#big[hidden]{display:none}#big canvas{width:84px;height:117px;image-rendering:pixelated}#big.few canvas{width:120px;height:168px}
</style>`);
$('pick').insertAdjacentHTML('afterend','<div id="mini"></div><div id="big" hidden></div>');
let miniGame=null,miniKey='';
const closeBig=()=>{$('big').hidden=true};
function toggleBig(){
  const e=$('big');if(!e.hidden)return closeBig();
  e.className=G.used.length<4?'few':'';e.innerHTML='';
  for(const id of G.used){const c=CARDS[id];e.append(cardArt(c[1],c[2],RARE[c[0]][1],c[3]))}
  e.hidden=false;e.scrollTop=0;$('card').hidden=true;
}
$('big').onclick=closeBig;
$('big').onpointerdown=e=>e.stopPropagation(); // không kéo lính nằm dưới bảng
$('game').addEventListener('pointerdown',e=>{if(!e.target.closest('#mini'))closeBig()}); // chạm chỗ khác thì đóng
function renderMini(){
  const list=G.usedRound===G.round?G.used:[],key=G.round+':'+list.join();
  if(G===miniGame&&key===miniKey)return;
  miniGame=G;miniKey=key;closeBig();$('mini').innerHTML='';
  if(!list.length)return;
  const c=CARDS[list.at(-1)],b=document.createElement('button');
  b.setAttribute('aria-label','Xem '+list.length+' thẻ đã lấy');b.style.borderColor=RARE[c[0]][1];
  b.innerHTML=`<img src="assets/${c[3]}.png" alt="">${list.length>1?`<b>×${list.length}</b>`:''}`;
  if(list.length>1)b.className='many';
  b.onclick=toggleBig;$('mini').append(b);
}
let cardKey='';
function renderCards(){
  renderMini();
  if(G.phase==='prep'&&G.pick&&!G.pick.some(ready))skipPick(); // không thẻ nào dùng được: tự nhận +2 vàng
  const e=$('pick'),list=G.phase==='prep'?G.pick:null,key=list?list.map(i=>i+':'+ready(i)).join():'';
  if(key===cardKey)return;cardKey=key;e.hidden=!list;e.innerHTML='';
  if(!list)return;
  const el=(tag,parent,text,onclick)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(onclick)x.onclick=onclick;parent.append(x);return x};
  el('h3',e,'Chọn 1 thẻ, dùng ngay');
  const row=el('div',e);
  for(const id of list){const c=CARDS[id],b=el('button',row,'',()=>take(id));b.append(cardArt(c[1],c[2],RARE[c[0]][1],c[3]));if(!ready(id))b.className='dim';else if(c[0]>2)b.className='hiem'} // thẻ Huyền thoại trở lên thì phát sáng
}
// hiệu lực thẻ lên chỉ số lúc vào trận (và thẻ xem lính); i = ô trên sân
function cardStats(o,u,i){
  const s=G.me.slots,has=k=>G.team.includes(k),used=o.cards=[];
  if(s[i]!==u)return; // lính ở hàng chờ không nhận
  const on=(k,ok,fx)=>{if(has(k)&&ok){fx();used.push(CARDS.find(c=>c[5].key===k)[1])}};
  const best=ok=>s.filter(v=>v&&ok(v)).sort((a,b)=>power(b)-power(a))[0];
  const row=r=>s.filter((v,j)=>v&&j%3===r),rows=[0,1,2].sort((a,b)=>row(b).length-row(a).length||row(b).reduce((n,v)=>n+power(v),0)-row(a).reduce((n,v)=>n+power(v),0));
  on('banh',true,()=>o.hp*=1.08);on('damai',true,()=>o.atk*=1.08);
  on('khien',i<3,()=>o.ward+=.2);on('giap',i<3,()=>{o.arm+=20;o.mr+=20});
  on('giay',ranged(u),()=>o.as/=1.12);on('ten',ranged(u),()=>o.first=true);on('rang',!ranged(u),()=>o.ls+=.12);
  on('dotkich',u===best(v=>!ranged(v)&&!isAssassin(v)),()=>o.dive=true);const canh=coLoi(G.me,'doicanh')?s.filter(Boolean).sort((a,b)=>power(b)-power(a)).slice(0,3):[];
  on('homenh',u===best(v=>!canh.includes(v)),()=>o.revive=true);
  on('quanluong',i%3===rows[0],()=>{o.hp*=1.15;o.atk*=1.15});on('trong',true,()=>o.as/=1.1);
  on('nuoc',true,()=>o.mana=Math.min(o.maxMana,o.mana+30));on('chieu',true,()=>o.mana=o.maxMana);
}

// hình thẻ pixel art: viền màu theo bậc, ô tranh, dải tên, công dụng
const ARTS={};const art=f=>ARTS[f]||(ARTS[f]=Object.assign(new Image(),{src:'assets/'+f+'.png'}));
CARDS.forEach(c=>art(c[3])); // tải trước
const FONT=s=>s+'px VT323,monospace';
function wrap(g,t,w){const out=[''];for(const word of t.split(' ')){const n=(out.at(-1)+' '+word).trim();
  if(g.measureText(n).width>w&&out.at(-1))out.push(word);else out[out.length-1]=n}return out}
function write(g,t,y,z,col){g.font=FONT(z);g.textAlign='center';g.fillStyle='#0c0712';g.fillText(t,99,y+3);g.fillStyle=col;g.fillText(t,96,y)}
function cardArt(name,desc,col,pic){
  const c=document.createElement('canvas');c.width=192;c.height=268;const g=c.getContext('2d'),P=4;
  const box=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x*P,y*P,w*P,h*P)};
  // viền 16-bit: gờ sáng trên/trái, tối dưới/phải theo màu bậc, rãnh tối, gờ đồng bên trong
  const S='#ffffffa0',T='#00000070';
  box(2,0,44,67,'#140a18');box(1,1,46,65,'#140a18');box(0,2,48,63,'#140a18');box(2,1,44,65,col);box(1,2,46,63,col);
  box(2,1,44,1,S);box(1,2,1,63,S);box(2,65,44,1,T);box(46,2,1,63,T);box(3,64,42,1,T);box(45,3,1,61,T);
  box(3,3,42,61,'#140a18');box(4,4,40,59,'#d9a85c');box(5,5,39,58,'#5a3418');box(5,5,38,57,'#2a1a26');box(5,5,38,1,'#1a0f18');
  box(7,6,34,28,'#d9a85c');box(8,7,32,26,'#140d1c');box(9,8,30,12,'#3b2850');box(9,20,30,12,'#241734');
  for(const[x,y]of[[2,2],[42,2],[2,61],[42,61]]){box(x+1,y,2,4,'#140a18');box(x,y+1,4,2,'#140a18');box(x+1,y+1,2,2,'#ffd35c');box(x+1,y+1,1,1,'#fff');box(x+2,y+2,1,1,'#8a5a2c')}
  box(5,35,38,9,'#7a1f22');box(5,35,38,1,'#d9a85c');box(5,43,38,1,'#d9a85c');
  const draw=()=>{const im=art(pic);g.imageSmoothingEnabled=false;if(im.naturalWidth)g.drawImage(im,54,35,84,84);else im.addEventListener('load',draw,{once:true});
    document.fonts.load(FONT(32),name+desc).finally(()=>{let z=34;g.font=FONT(z);while(g.measureText(name).width>150&&z>22){g.font=FONT(--z)}
      write(g,name,168,z,'#ffd35c');g.font=FONT(28);wrap(g,desc,152).slice(0,3).forEach((l,i)=>write(g,l,201+i*24,28,'#ffffff'))})};draw();return c}
