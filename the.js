/* Thẻ hỗ trợ: ra từ đường 3 biểu tượng thẻ trên máy quay, 3 chọn 1, dùng ngay.
   [bậc 0-4, tên, công dụng, đích: ''=bấm dùng | 'u'=1 lính | 'r'=1 hàng | 'i'=1 đồ, hiệu lực, hình, luật]
   Luật: live = lúc này thẻ có ích không; fit = lính nhận được thẻ; gain = cần chỗ hàng chờ;
   sub = phải chọn thêm; noAuto = hết giờ không tự dùng (đổi mất lính/đồ của người chơi) */
const gift=()=>{G.me.items.push({i:R(4)})};
const gain=t=>{const m=U.filter(u=>u.v<5&&u.t===t);give({k:m[R(m.length)].k,t,s:0})};
const benchRoom=()=>G.me.bench.includes(null);
const swapPool=u=>U.filter(x=>x.v<5&&x.t===u.t&&x.k!==u.k);
const flagPool=u=>TRAITS.filter(t=>t.k!=='thongsoai'&&!t.u.includes(U[u.k].f)&&!u.flags?.includes(t.k));
const has=(u,k)=>!!u.buff?.includes(k);
// thẻ buff 1 lính: không cộng dồn trên cùng con
const buff=(t,name,desc,k,extra=()=>true)=>[t,name,desc,'u',(p,u)=>{(u.buff||=[]).push(k)},null,{key:k,fit:u=>!has(u,k)&&extra(u)}];
const team=(t,name,desc,k)=>[t,name,desc,'',()=>{G.team.push(k)},null,{live:()=>!G.team.includes(k)}];
const now=(t,name,desc,fn,rule={})=>[t,name,desc,'',fn,null,rule];
const CARDS=[
 buff(0,'Bánh mì','1 lính +15% máu','banh'),buff(0,'Đá mài','1 lính +15% công','da'),
 buff(0,'Khiên gỗ','1 lính có khiên 20% máu','khien'),buff(0,'Giày nhẹ','1 lính +15% tốc đánh','giay'),
 buff(0,'Giáp vá','1 lính +20 giáp, kháng','giap'),now(0,'Túi xu','+4 vàng',p=>{p.gold+=4}),
 now(0,'Vé quay','1 lượt quay miễn phí',()=>{G.tickets++}),now(0,'Đẩy thêm','Thêm 1 lần đẩy vòng này',()=>{G.pushed?G.pushed=false:G.extra++}),
 now(0,'Lính dự bị','Nhận 1 lính Thường',()=>{gain(0)},{gain:true}),
 buff(1,'Nước tăng lực','1 lính đầy mana đầu trận','mana',()=>!G.team.includes('hich')),
 [1,'Đổi quân','Đổi 1 lính lấy lính khác cùng bậc','u',(p,u)=>{const m=swapPool(u);u.k=m[R(m.length)].k;
   if(ranged(u)||U[u.k].v===2)u.buff=u.buff?.filter(k=>k!=='nhay');
   u.flags=u.flags?.filter(f=>!TRAITS.find(t=>t.k===f).u.includes(U[u.k].f));autoMerge()},null,{fit:u=>swapPool(u).length>0,noAuto:true}],
 buff(1,'Lệnh đột kích','1 lính cận chiến nhảy ra hàng sau','nhay',u=>!ranged(u)&&U[u.k].v!==2),
 buff(1,'Răng sói','1 lính hút máu 15%','rang'),buff(1,'Tên lửa','1 lính đòn đầu x2','lua'),
 now(1,'Heo đất','Sau 2 vòng nhận 12 vàng',()=>{G.pig.push(G.round+2)}),now(1,'Chiến lợi phẩm','Thắng trận này +6 vàng',()=>{G.winG+=6}),
 now(1,'Bảo hiểm','Thua trận này +8 vàng',()=>{G.loseG+=8}),
 now(1,'Phiếu thợ','Lần nâng máy kế rẻ 8 vàng',()=>{G.disc+=8},{live:()=>G.me.lv<5&&G.disc<COST[G.me.lv]}),
 now(1,'Cỏ bốn lá','Lượt quay kế chắc trúng',p=>{p.miss=2},{live:()=>!G.me.luck&&G.me.miss<2}),
 now(1,'Đồ nhặt','Nhận 1 đồ gốc',gift),
 now(1,'Cứu thương','+5 máu (tối đa 100)',p=>{p.hp=Math.min(100,p.hp+5)},{live:()=>G.me.hp<100}),
 [2,'Cờ mượn','1 lính thêm 1 tộc nhỏ tự chọn','u',(p,u,k)=>{(u.flags||=[]).push(k)},null,
   {fit:u=>flagPool(u).length>0,sub:u=>['Chọn tộc nhỏ',flagPool(u).map(t=>[t.n,t.buff,t.k])]}],
 [2,'Quân lương','1 hàng ngang +15% máu, công','r',(p,u,i)=>{G.row=i%3},null,{live:()=>G.row<0&&owned().length>0}],
 team(2,'Trống trận','Cả đội +10% tốc đánh','trong'),now(2,'Lãi đậm','Lãi vòng sau x2 (tối đa 10)',()=>{G.dbl=true},{live:()=>!G.dbl}),
 now(2,'Hạ giá','Vòng này giá quay không tăng',()=>{G.flat=G.spins},{live:()=>G.flat===99}),now(2,'Chiêu mộ','Nhận 1 lính Sử thi',()=>{gain(2)},{gain:true}),
 [2,'Búa rèn','Đổi 1 đồ gốc sang đồ gốc khác','i',(p,it,i)=>{it.i=i},null,
   {sub:it=>['Đổi thành',[0,1,2,3].filter(i=>i!==it.i).map(i=>[ITEM[i][1],ITEM[i][2],i])],noAuto:true}],
 [3,'Bản sao','Sao chép 1 lính bậc 1–3 (ra 1 sao)','u',(p,u)=>{give({k:u.k,t:u.t,s:0})},null,
   // hàng chờ đầy vẫn được nếu bản sao ghép ngay
   {live:()=>owned().some(u=>u.t<=2),fit:u=>u.t<=2&&(benchRoom()||owned().filter(v=>v.k===u.k&&v.s===0).length>=2)}],
 now(3,'Vận đỏ','Lượt kế ra bậc như máy cấp kế',p=>{p.luck=true},{live:()=>!G.me.luck&&G.me.lv<5}),
 buff(3,'Hộ mệnh','1 lính chết lần đầu còn 30% máu','song'),now(3,'Khiên vương','Thua trận này không mất máu',()=>{G.noLoss=true},{live:()=>!G.noLoss}),
 team(4,'Hịch xuất trận','Cả đội đầy mana đầu trận','hich')];
const cardState=()=>({aim:null,sub:null,hide:false,done:0,picks:[],team:[],row:-1,tickets:0,extra:0,pig:[],winG:0,loseG:0,noLoss:false,disc:0,dbl:false,flat:99});
function clearBattle(){owned().forEach(u=>{delete u.buff;delete u.flags});Object.assign(G,{team:[],row:-1,winG:0,loseG:0,noLoss:false})}

/* ---- Luật dùng thẻ (sau này online: server chạy phần này) ---- */
const fits=(id,u)=>!!u&&(CARDS[id][6].fit?.(u)??true);
// có ích lúc này không (chưa tính hàng chờ đầy): thẻ không có ích thì không đưa ra
const live=id=>{const c=CARDS[id];return (c[6].live?.()??true)&&(c[3]==='u'?!!c[6].live||owned().some(u=>fits(id,u)):c[3]==='i'?G.me.items.some(v=>v.i<4):true)};
// bấm được không: thẻ cho lính mà hết chỗ thì mờ đi
const ready=id=>{const c=CARDS[id];return live(id)&&!(c[6].gain&&!benchRoom())&&!(c[3]==='u'&&!owned().some(u=>fits(id,u)))};
// to = {a:'slots'|'bench'|'items',i}
function valid(id,to){
  const k=CARDS[id][3],p=G.me;if(!to)return false;
  if(k==='i')return to.a==='items'&&p.items[to.i]?.i<4;
  if(k==='r')return to.a==='slots'&&p.slots.some((u,i)=>u&&i%3===to.i%3);
  return(to.a==='slots'||to.a==='bench')&&fits(id,p[to.a][to.i]);
}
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
// bảng đầu hàng đợi đã xong
function consume(msg){G.picks.shift();G.aim=G.sub=null;G.hide=false;G.done=G.picks.length?G.done+1:0;sfx('up');note(msg);ui()}
// dùng thẻ; choice: lựa chọn thêm của Cờ mượn, Búa rèn
function apply(id,to,choice){
  const c=CARDS[id],p=G.me,k=c[3];
  if(G.phase!=='prep'||!ready(id)||(k&&!valid(id,to))||(c[6].sub&&choice===undefined))return false;
  c[4](p,k&&k!=='r'?p[to.a][to.i]:null,k==='r'?to.i:choice);consume('Dùng: '+c[1]);return true;
}
function take(id){
  if(!ready(id))return note(CARDS[id][6].gain||id===CARDS.findIndex(c=>c[1]==='Bản sao')?'Hàng chờ đầy, bán bớt lính':'Thẻ này đang không dùng được');
  if(CARDS[id][3])G.aim=id;else apply(id);
}
// thả thẻ đang cầm vào mục tiêu
function dropCard(to){
  const id=G.aim;if(id==null||G.phase!=='prep'||!valid(id,to)||!ready(id))return false;
  if(!CARDS[id][6].sub)return apply(id,to);
  G.sub={to,obj:G.me[to.a][to.i]};return true;
}
function pickSub(choice){
  const s=G.sub;if(!s)return;G.sub=null;
  if(G.me[s.to.a][s.to.i]!==s.obj||!apply(G.aim,s.to,choice))note('Mục tiêu đã đổi, kéo thẻ lại');
}

/* ---- Hết giờ ---- */
function auto(id){ // tự dùng 1 thẻ lên quân ĐANG TRÊN SÂN mạnh nhất; trả về có dùng được không
  const c=CARDS[id],p=G.me,k=c[3];if(c[6].noAuto||!ready(id))return false;
  if(!k)return apply(id);
  if(k==='r'){const sum=r=>p.slots.reduce((n,u,i)=>n+(u&&i%3===r?power(u):0),0);
    return apply(id,{a:'slots',i:[0,1,2].sort((a,b)=>sum(b)-sum(a))[0]})}
  const list=p.slots.map((u,i)=>u&&{a:'slots',i,u}).filter(Boolean).sort((a,b)=>power(b.u)-power(a.u));
  const picked=G.sub&&G.aim===id&&list.find(t=>t.u===G.sub.obj),to=[picked,...list].find(t=>t&&valid(id,t));
  if(!to)return false;
  if(!c[6].sub)return apply(id,to);
  const n=count(field(p)),score=key=>n[TRAITS.findIndex(t=>t.k===key)]; // Cờ mượn: tộc đang đông nhất
  return apply(id,to,c[6].sub(to.u)[1].map(o=>o[2]).sort((a,b)=>score(b)-score(a))[0]);
}
// bảng đến trước 5s cuối (hoặc đã chọn thẻ) thì tự xử; đến muộn thì để lượt sau
function settle(){
  while(G.picks.length&&(G.aim!=null||G.picks[0].at>=LOCK)){
    const b=G.picks[0];b.opts||=offer(b.n,b.lv);
    if(![G.aim,...b.opts].some(id=>id!=null&&auto(id))){G.me.gold+=2;consume('Không có thẻ dùng được: +2 vàng')}
    autoFill();
  }
}

/* ---- Giao diện: vẽ lại theo trạng thái ---- */
let cardKey='';
function renderCards(){
  const b=G.picks[0],prep=G.phase==='prep';
  if(prep&&b&&!b.opts&&!anim)b.opts=offer(b.n,b.lv); // lựa chọn tạo lúc bảng mở
  const view=!b||G.phase==='over'?'':!prep?'chip':G.sub?'sub':G.aim!=null?'aim':!b.opts?'':G.hide?'chip':'pick';
  const key=[view,G.picks.length,G.done,G.aim,view==='pick'&&b.opts.map(i=>i+':'+ready(i))].join();
  if(key===cardKey)return;cardKey=key;
  const pick=$('pick'),aim=$('aim'),chip=$('chip');
  pick.hidden=view!=='pick'&&view!=='sub';aim.hidden=view!=='aim';chip.hidden=view!=='chip';
  pick.innerHTML=aim.innerHTML='';
  const el=(tag,parent,text,onclick)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(onclick)e.onclick=onclick;parent.append(e);return e};
  if(view==='chip'){chip.textContent='THẺ ×'+G.picks.length;chip.onclick=()=>{if(G.phase!=='prep')return note('Chọn thẻ ở lượt chuẩn bị');G.hide=false}}
  if(view==='pick'){
    const total=G.done+G.picks.length;
    el('h3',pick,'Chọn 1 thẻ, dùng ngay'+(total>1?` (${G.done+1}/${total})`:''));
    el('button',pick,'Ẩn',()=>{G.hide=true}).className='hide';
    const row=el('div',pick);
    for(const id of b.opts){const c=CARDS[id],btn=el('button',row,'',()=>take(id));btn.append(cardArt(c[1],c[2],RARE[c[0]][1],null,c[5]));
      if(!ready(id))btn.className='dim'}
    if(!b.opts.some(ready))el('button',pick,'Bỏ, lấy +2 vàng',()=>{G.me.gold+=2;consume('+2 vàng')}).className='txt';
  }
  if(view==='sub'){
    const[title,opts]=CARDS[G.aim][6].sub(G.sub.obj);
    el('h3',pick,title);el('button',pick,'Quay lại',()=>{G.sub=null}).className='hide';
    const row=el('div',pick);
    for(const[n,d,v]of opts)el('button',row,'',()=>pickSub(v)).append(cardArt(n,d,'#c77dff'));
  }
  if(view==='aim'){
    const c=CARDS[G.aim];
    el('span',aim,{u:'Kéo vào 1 lính',r:'Kéo vào 1 hàng',i:'Kéo vào 1 đồ gốc'}[c[3]]);
    aim.append(cardArt(c[1],c[2],RARE[c[0]][1],null,c[5]));
    el('button',aim,'Đổi thẻ',()=>{G.aim=null});
  }
}
// hiệu lực thẻ lên chỉ số lúc vào trận / xem thẻ lính
function cardStats(o,u,i){const b=u.buff||[];
  if(b.includes('banh'))o.hp*=1.15;if(b.includes('da'))o.atk*=1.15;if(b.includes('khien'))o.ward+=.2;
  if(b.includes('giay'))o.as/=1.15;if(b.includes('giap')){o.arm+=20;o.mr+=20}if(b.includes('mana'))o.mana=o.maxMana;
  if(b.includes('nhay'))o.dive=true;if(b.includes('rang'))o.ls+=.15;if(b.includes('lua'))o.first=true;if(b.includes('song'))o.revive=true;
  if(G.row>=0&&G.me.slots[i]===u&&i%3===G.row){o.hp*=1.15;o.atk*=1.15}
  if(G.team.includes('trong'))o.as/=1.1;if(G.team.includes('hich'))o.mana=o.maxMana}
// tên các thẻ đang tác dụng lên 1 lính
const cardNames=u=>[...CARDS.filter(c=>has(u,c[6].key)).map(c=>c[1]),...(u.flags||[]).map(f=>'Cờ '+TRAITS.find(t=>t.k===f).n),
  ...(G.row>=0&&G.me.slots.indexOf(u)%3===G.row?['Quân lương']:[]),...(G.team.includes('trong')?['Trống trận']:[]),...(G.team.includes('hich')?['Hịch xuất trận']:[])];

// hình thẻ pixel art: viền màu theo bậc, ô tranh, dải tên, công dụng
const ARTS={};const art=f=>ARTS[f]||(ARTS[f]=Object.assign(new Image(),{src:'assets/'+f+'.png'}));
const PIC='ui/ic_mau items/kiem ui/icon_do items/cunggio items/giap ui/ic_vang ui/icon_the ui/ic_day ui/icon_can items/phale ui/icon_xa ui/icon_sat items/huyetkiem items/kiemlon ui/ic_vang ui/ic_vang ui/ic_mau ui/ic_nang ui/icon_mayman ui/icon_trangbi ui/ic_mau ui/toc/trieudinh ui/ic_mau ui/toc/thongsoai ui/ic_vang ui/ic_nang ui/icon_ho ui/icon_vukhi ui/icon_can ui/icon_mayman items/giaphoisinh items/giapsat items/ngoc'.split(' ');
// tranh riêng cho thẻ (người dùng vẽ): chỉ số thẻ -> tên file trong assets/ui/the/
for(const[i,f]of Object.entries({0:'banh',1:'damai',2:'khien',3:'giay',4:'giap',9:'nuoc',12:'rang',13:'ten',14:'heo',18:'co',23:'trong',32:'chieu',5:'tui',6:'ve',7:'day',8:'dubi',10:'doi',11:'dotkich',15:'chienloi',16:'baohiem',17:'phieu',20:'cuuthuong',21:'comuon',22:'quanluong',24:'lai',25:'hagia',26:'chieumo',27:'bua',28:'bansao',29:'vando',30:'homenh',31:'khienvuong'}))PIC[i]='ui/the/'+f;
CARDS.forEach((c,i)=>{c[5]=PIC[i];art('ui/'+'icon_the');art(PIC[i])});
const FONT=s=>s+'px VT323,monospace';
function wrap(g,t,w){const out=[''];for(const word of t.split(' ')){const n=(out.at(-1)+' '+word).trim();
  if(g.measureText(n).width>w&&out.at(-1))out.push(word);else out[out.length-1]=n}return out}
function write(g,t,y,z,col){g.font=FONT(z);g.textAlign='center';g.fillStyle='#0c0712';g.fillText(t,99,y+3);g.fillStyle=col;g.fillText(t,96,y)}
function cardArt(name,desc,col,_,pic='ui/icon_the'){
  const c=document.createElement('canvas');c.width=192;c.height=268;const g=c.getContext('2d'),P=4;
  const box=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x*P,y*P,w*P,h*P)};
  box(1,0,46,67,'#140a18');box(0,1,48,65,'#140a18');box(1,1,46,65,col);box(3,3,42,61,'#5a3418');box(4,4,40,59,'#2a1a26');
  box(7,6,34,28,'#d9a85c');box(8,7,32,26,'#140d1c');box(9,8,30,12,'#3b2850');box(9,20,30,12,'#241734');
  for(const[x,y]of[[2,2],[43,2],[2,62],[43,62]]){box(x,y,3,3,'#ffd35c');box(x+1,y+1,1,1,'#fff')}
  box(5,35,38,9,'#7a1f22');box(5,35,38,1,'#d9a85c');box(5,43,38,1,'#d9a85c');
  const draw=()=>{const im=art(pic);g.imageSmoothingEnabled=false;if(im.naturalWidth)g.drawImage(im,54,35,84,84);else im.addEventListener('load',draw,{once:true});
    document.fonts.load(FONT(32),name+desc).finally(()=>{let z=34;g.font=FONT(z);while(g.measureText(name).width>150&&z>22){g.font=FONT(--z)}
      write(g,name,168,z,'#ffd35c');g.font=FONT(28);wrap(g,desc,152).slice(0,3).forEach((l,i)=>write(g,l,201+i*24,28,'#ffffff'))})};draw();return c}
