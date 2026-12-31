/* Thẻ hỗ trợ: ra từ đường 3 biểu tượng thẻ trên máy quay, 3 chọn 1, dùng ngay.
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
 [2,'Hạ giá','Vòng này giá quay không tăng','',()=>{G.flat=G.spins}],[2,'Chiêu mộ','Nhận 1 lính Sử thi','',()=>{gain(2)}],
 [2,'Búa rèn','Đổi 1 đồ gốc sang đồ gốc khác','i',(p,it,done)=>{if(it.i>3)return false;choose('Đổi thành',[0,1,2,3].filter(i=>i!==it.i).map(i=>[ITEM[i][1],ITEM[i][2],'#c77dff',()=>{it.i=i;done()}]));return 'wait'}],
 [3,'Bản sao','Sao chép 1 lính bậc 1–3 (ra 1 sao)','u',(p,u)=>{if(u.t>2)return false;give({k:u.k,t:u.t,s:0})}],
 [3,'Vận đỏ','Lượt kế ra bậc như máy cấp kế','',p=>{p.luck=true}],
 [3,'Hộ mệnh','1 lính chết lần đầu còn 30% máu','u',flag('song')],[3,'Khiên vương','Thua trận này không mất máu','',()=>{G.noLoss=true}],
 [4,'Hịch xuất trận','Cả đội đầy mana đầu trận','',team('hich')]];
const cardState=()=>({aim:null,picks:[],team:[],row:-1,tickets:0,extra:0,pig:[],winG:0,loseG:0,noLoss:false,disc:0,dbl:false,flat:99});
function clearBattle(){owned().forEach(u=>{delete u.buff;delete u.flag});Object.assign(G,{team:[],row:-1,winG:0,loseG:0,noLoss:false})}
// n lựa chọn, bậc theo tỉ lệ cấp máy
function offer(n,lv){const out=[];while(out.length<n){let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];
  let m;do{m=CARDS.map((c,i)=>i).filter(i=>CARDS[i][0]===t&&!out.includes(i)&&usable(i))}while(!m.length&&(t=(t+4)%5,true));out.push(m[R(m.length)])}return out}
let choosing=false;
function choose(title,opts){choosing=true;const e=$('pick');e.hidden=false;e.innerHTML=`<h3>${title}</h3><div></div>`;
  opts.forEach(o=>{const b=document.createElement('button');b.append(cardArt(...o));e.lastChild.append(b);
    b.onclick=()=>{choosing=false;e.hidden=true;o[3]();ui();nextPick()}})}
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
// thẻ cần mục tiêu: chọn xong chạm luôn vào mục tiêu; không giữ lại
const NEED={u:'1 lính',r:'1 hàng trên sân',i:'1 đồ gốc trong kho'};
const targets=k=>k==='i'?G.me.items.map((v,i)=>v.i<4&&{a:'items',i}).filter(Boolean)
  :['slots','bench'].flatMap(a=>G.me[a].map((u,i)=>u&&{a,i,u})).filter(Boolean).sort((a,b)=>power(b.u)-power(a.u));
const usable=i=>!CARDS[i][3]||targets(CARDS[i][3]).length>0;
function apply(id,to){const c=CARDS[id],p=G.me,k=c[3],done=()=>{G.aim=null;sfx('up');note('Dùng: '+c[1])};
  const t=k==='r'?to?.a==='slots':to&&p[to.a]?.[to.i];if(k&&!t)return false;
  const r=c[4](p,t,k==='r'?to.i:done);if(r===false)return false;if(r==='wait')G.aim=null;else done();ui();return true}
function take(id){if(!CARDS[id][3])return apply(id);G.aim=id}
function nextPick(){if(choosing||G.aim!=null||G.phase!=='prep'||!G.picks.length)return;
  choose('Chọn 1 thẻ, dùng ngay',G.picks.shift().map(i=>[CARDS[i][1],CARDS[i][2],RARE[CARDS[i][0]][1],()=>take(i),CARDS[i][5]]))}
// hết giờ: tự chọn thẻ đầu, tự dùng lên mục tiêu mạnh nhất
function settle(){for(let n=0;n<30;n++){
  if(choosing)$('pick').querySelector('button').click();
  else if(G.aim!=null){const id=G.aim,k=CARDS[id][3],list=k==='r'?targets('u').filter(t=>t.a==='slots'):targets(k);if(!list.some(t=>apply(id,t)))G.aim=null}
  else if(G.picks.length)nextPick();else return}}
function renderAim(){const e=$('aim'),on=G.aim!=null&&G.phase==='prep';e.hidden=!on;
  if(on){const s=`Chạm ${NEED[CARDS[G.aim][3]]} để dùng ${CARDS[G.aim][1]}`;if(e.textContent!==s)e.textContent=s}}
addEventListener('pointerdown',e=>{if(!G||G.aim==null||G.phase!=='prep'||choosing||e.target.id==='quit'||!e.target.closest('#game'))return;
  e.stopPropagation();const at=stagePos(e),j=invAt(at),to=j>=0?{a:'items',i:j}:hit(at);
  if(!apply(G.aim,to))note('Mục tiêu không hợp lệ');},true);
// hiệu lực thẻ lên chỉ số lúc vào trận / xem thẻ lính
function cardStats(o,u,i){const b=u.buff||[];
  if(b.includes('banh'))o.hp*=1.15;if(b.includes('da'))o.atk*=1.15;if(b.includes('khien'))o.ward+=.2;
  if(b.includes('giay'))o.as/=1.15;if(b.includes('giap')){o.arm+=20;o.mr+=20}if(b.includes('mana'))o.mana=o.maxMana;
  if(b.includes('nhay'))o.dive=true;if(b.includes('rang'))o.ls+=.15;if(b.includes('lua'))o.first=true;if(b.includes('song'))o.revive=true;
  if(G.row>=0&&i%3===G.row){o.hp*=1.15;o.atk*=1.15}
  if(G.team.includes('trong'))o.as/=1.1;if(G.team.includes('hich'))o.mana=o.maxMana}
