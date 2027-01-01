/* Lõi (kiểu nâng cấp của ĐTCL): 3 mốc vòng, 3 chọn 1, mỗi ô đổi 1 lần, tác dụng cả trận. Số tạm, chưa cân. */
const LOI_MOC={4:[60,35,5],10:[30,55,15],15:[20,50,30]},LOI_GIAY=15; // vòng -> tỉ lệ Bạc, Vàng, Kim cương (cả 8 người cùng bậc)
const LOI_BAC=[['Bạc','#dbe4f5'],['Vàng','#ffd35c'],['Kim cương','#7dfcff']];
// k: [bậc, tên, công dụng]; {T} = tộc nhỏ ghi trên lõi
const LOI={
  trocap:[0,'Trợ cấp','+2 vàng mỗi vòng'],thoquen:[0,'Thợ quen','Nâng máy rẻ hơn 25%'],
  ruong:[0,'Rương tiếp tế','Nhận 1 đồ gốc, thêm 1 món mỗi 5 vòng'],doquen:[0,'Đồ quen tay','Lính có đồ +8% máu, công'],
  daday:[0,'Da dày','Cả đội +10% máu'],namdam:[0,'Nắm đấm','Cả đội +10% công'],
  tienphong:[0,'Tiên phong','Hàng đầu +30 giáp, kháng'],donghuong:[0,'Đồng hương','Mỗi tộc nhỏ đang bật: cả đội +3% máu'],
  quaysom:[1,'Quay sớm','Thêm 1 lượt quay miễn phí mỗi vòng'],laikep:[1,'Lãi kép','Cứ 8 vàng lãi +1, tối đa 8'],
  khoqk:[1,'Kho quân khí','Nhận 2 đồ gốc, thêm 1 món mỗi 4 vòng'],loren:[1,'Lò rèn','Mỗi 4 vòng, 1 đồ gốc trong kho thành món nhỏ'],
  khatmau:[1,'Khát máu','Cả đội hút máu 12%'],nhipdon:[1,'Nhịp dồn','Cả đội +15% tốc đánh'],
  antoc:[1,'Ấn tộc','Tộc nhỏ {T} được +1'],huyetthong:[1,'Huyết thống','Lính thuộc tộc nhỏ đang bật +12% máu, công'],
  movang:[2,'Mỏ vàng','+5 vàng mỗi vòng'],maythan:[2,'Máy thần','Lính ra như máy cao hơn 1 cấp (máy tối đa thì +3 vàng mỗi vòng)'],
  khohg:[2,'Kho hoàng gia','Nhận 1 món nhỏ, thêm 1 món mỗi 3 vòng'],guongthan:[2,'Gương thần','Nhận ngọc sao chép nhỏ, thêm 1 viên mỗi 8 vòng'],
  cuongchien:[2,'Cuồng chiến','Cả đội +20% công, tốc đánh'],thanhluy:[2,'Thành luỹ','Cả đội +20% máu, khiên 15% đầu trận'],
  doicanh:[2,'Đôi cánh','3 lính mạnh nhất sống lại 1 lần, 40% máu'],daian:[2,'Đại ấn','Tộc nhỏ {T} được +2']};
const coLoi=(p,k)=>!!p.loi?.some(x=>x.k===k);
const loiAnh=k=>'assets/ui/loi/'+k+'.png';
const loiTen=c=>LOI[c.k][1],loiMoTa=c=>LOI[c.k][2].replace('{T}',TRAITS.find(t=>t.k===c.tr)?.n);

/* ---- Chọn lõi ---- */
function loiTao(p,k){ // lõi ấn tộc: ghi sẵn 1 tộc nhỏ, ưu tiên tộc đang có quân trên sân
  if(k!=='antoc'&&k!=='daian')return{k};
  const toc=TRAITS.filter(t=>t.need[0]>1&&(U[KEY[t.u[0]]].toc|0)===(p.toc|0)),f=field(p),
    co=toc.filter(t=>f.some(u=>t.u.includes(U[u.k].f))),ds=co.length?co:toc;
  return{k,tr:ds[R(ds.length)].k};
}
function loiBoc(p,bac,tranh){ // 1 lõi bậc này, không trùng lõi đang có / đã hiện
  const ds=Object.keys(LOI).filter(k=>LOI[k][0]===bac&&!coLoi(p,k)&&!tranh.includes(k)&&!(p.toc===3&&(k==='antoc'||k==='daian')));
  return ds[R(ds.length)];
}
function loiMoi(p,bac){const ra=[];while(ra.length<3)ra.push(loiBoc(p,bac,ra));return ra.map(k=>loiTao(p,k))}
function loiDoi(n){ // đổi 1 ô, mỗi ô 1 lần
  const c=G.loiPick;if(!c||c.doi[n])return;
  const k=loiBoc(G.me,c.bac,c.daHien);if(!k)return;
  c.doi[n]=true;c.daHien.push(k);c.ds[n]=loiTao(G.me,k);sfx('hit');loiVe();
}
function loiLay(n){
  const c=G.loiPick;if(!c||G.phase!=='prep')return;
  G.loiPick=null;loiNhan(G.me,c.ds[n]);loiVe();sfx('up');note('Lõi: '+loiTen(c.ds[n]));ui();
}
const loiHetGio=()=>{if(G.loiPick)loiLay(0)}; // hết giờ: lấy lõi đầu tiên

/* ---- Tác dụng ngoài trận ---- */
const nguoi=p=>p===G.me;
function loiDo(p,i){ // người chơi: vào kho; máy: đeo luôn
  if(nguoi(p))return p.items.push({i});
  if(i in COPY){const u=field(p).find(u=>u.t<=COPY[i]);if(u)add(p,u)}else field(p).some(u=>putItem(u,i)>=0);
}
function loiRen(p){
  if(nguoi(p)){const v=p.items.find(v=>v.i<4);if(v)v.i+=4;return !!v}
  const u=field(p).find(u=>u.it?.some(i=>i<4));if(!u)return false;
  const n=u.it.findIndex(i=>i<4);u.it=u.it.map((i,j)=>j===n?i+4:i);return true;
}
const loiVang=(p,x)=>{p.gold+=x}; // máy không tiêu vàng, lõi vàng của máy đổi thành lượt quay (loiQuayMay)
function loiNhan(p,c){
  const x={...c,r:G.round,cho:0};(p.loi||(p.loi=[])).push(x);
  if(x.k==='trocap')loiVang(p,2);
  if(x.k==='movang')loiVang(p,5);
  if(x.k==='maythan'&&p.lv>=LV_MAX)loiVang(p,3);
  if(x.k==='quaysom'&&nguoi(p))G.quayLoi=1;
  if(x.k==='ruong')loiDo(p,R(4));
  if(x.k==='khoqk'){loiDo(p,R(4));loiDo(p,R(4))}
  if(x.k==='khohg')loiDo(p,4+R(4));
  if(x.k==='guongthan')loiDo(p,18);
  if(x.k==='loren'&&!loiRen(p))x.cho=1;
}
// vàng 1 lõi trả mỗi đầu vòng
const loiVangVong=(p,x)=>x.k==='trocap'?2:x.k==='movang'?5:x.k==='maythan'&&p.lv>=LV_MAX?3:0;
function loiVong(p){ // đầu mỗi vòng
  if(nguoi(p))G.quayLoi=coLoi(p,'quaysom')?1:0;
  for(const x of p.loi||[]){
    const moi=n=>G.round>x.r&&(G.round-x.r)%n===0;
    loiVang(p,loiVangVong(p,x));
    if(x.k==='ruong'&&moi(5))loiDo(p,R(4));
    if(x.k==='khoqk'&&moi(4))loiDo(p,R(4));
    if(x.k==='khohg'&&moi(3))loiDo(p,4+R(4));
    if(x.k==='guongthan'&&moi(8))loiDo(p,18);
    if(x.k==='loren'){if(moi(4))x.cho++;while(x.cho&&loiRen(p))x.cho--} // chưa có đồ gốc thì để dành
  }
}
// máy: lõi kinh tế đổi thành lượt quay thêm mỗi vòng
const MAY_QUAY={trocap:1,thoquen:1,quaysom:2,laikep:2,movang:3};
const loiQuayMay=b=>(b.loi||[]).reduce((n,x)=>n+(MAY_QUAY[x.k]||(x.k==='maythan'&&b.lv>=LV_MAX?2:0)),0);
function loiDauVong(){ // gọi 1 lần đầu vòng, cả người lẫn máy
  const tile=LOI_MOC[G.round],may=G.bots.filter(b=>b.hp>0);
  for(const p of[G.me,...may])loiVong(p);
  G.loiPick=null;
  if(tile){
    let x=R(100),bac=0;while(x>=tile[bac])x-=tile[bac++];
    for(const b of may){const ds=loiMoi(b,bac);loiNhan(b,ds[R(3)])}
    const ds=loiMoi(G.me,bac);G.loiPick={bac,ds,doi:[false,false,false],daHien:ds.map(c=>c.k)};
    G.time+=LOI_GIAY;
  }
  loiVe();
}

/* ---- Luật lên quân ---- */
const chuQuan=f=>G&&[G.me,...G.bots||[]].find(p=>p.loi?.length&&f.some(u=>p.slots?p.slots.includes(u):p.units.includes(u)));
function loiAn(n,f){ // Ấn tộc / Đại ấn: cộng vào số loại của tộc nhỏ đang có ít nhất 1 lính
  for(const x of chuQuan(f)?.loi||[]){if(!x.tr)continue;const i=TRAITS.findIndex(t=>t.k===x.tr);if(n[i])n[i]+=x.k==='daian'?2:1}
}
// 3 lính mạnh nhất (theo ô đứng) cho Đôi cánh
const loiTop=team=>new Set(team.map(([u,i])=>[power(u),i]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]));
function loiChiSo(o,p,T,top){ // chỉ số 1 lính lúc ra trận (và trên thẻ xem lính)
  if(!p?.loi?.length)return;
  const co=k=>coLoi(p,k),them=(hp,atk=0)=>{o.hp*=1+hp;o.atk*=1+atk},bat=TRAITS.filter(t=>T[t.k]>0);
  if(co('daday'))them(.1);
  if(co('namdam'))them(0,.1);
  if(co('doquen')&&o.items.length)them(.08,.08);
  if(co('tienphong')&&o.slot<3){o.arm+=30;o.mr+=30}
  if(co('donghuong'))them(.03*bat.length);
  if(co('khatmau'))o.ls+=.12;
  if(co('nhipdon'))o.as/=1.15;
  if(co('huyetthong')&&bat.some(t=>o.tr.includes(t.k)))them(.12,.12);
  if(co('cuongchien')){them(0,.2);o.as/=1.2}
  if(co('thanhluy')){them(.2);o.ward+=.15}
  if(co('doicanh')&&top.has(o.slot))o.revive=.4; // mỗi con chỉ sống lại 1 lần
  o.max=o.hp;
}

/* ---- Giao diện ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#loiho{left:264px;bottom:58px;width:32px;z-index:4}#loiho:empty{display:none}
#loiho button{position:relative;display:block;width:32px;height:32px;padding:0;border:0;background:none}
#loiho button img{position:absolute;left:0;top:0}
#loiho span{display:block;margin-bottom:6px;text-align:center;font:16px/14px VT323,monospace;color:#ffe9b0;text-shadow:0 0 3px #000,0 0 3px #000,1px 1px 0 #000;pointer-events:none}
#loiho b{position:absolute;right:-3px;bottom:-3px;padding:0 2px;background:#7a1f22;color:#fff;font:bold 10px/12px sans-serif}
#loiho img,#loi img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
#loi{left:256px;top:56px;width:455px;z-index:8;text-align:center;background:#140d1cf2;border:2px solid #d9a85c;padding:5px 6px 6px;font:15px/15px VT323,monospace;color:#fff}
#loi[hidden]{display:none}#loi h3{font:19px/20px VT323,monospace;margin-bottom:4px}
#loi .hang{display:flex;gap:6px;align-items:stretch}#loi .o{flex:1;display:flex;flex-direction:column;gap:4px}
#loi button{color:#fff;font:inherit;background:#2a1d33;border:2px solid;cursor:pointer}
#loi .chon{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;min-height:158px}
#loi .chon img{width:64px;height:64px;flex:none}#loi .chon b{font-size:19px;line-height:18px}
#loi .doi{height:28px;border-color:#6b4a30;color:#ffe9b0}#loi .doi:disabled{opacity:.35}
#loi button:active:enabled,#loiho button:active{transform:scale(.94);filter:brightness(1.3)}
</style>`);
$('pick').insertAdjacentHTML('afterend','<div id="loiho"></div><div id="loi" hidden></div>');
function loiVe(){ // bảng chọn lõi
  const c=G.loiPick,e=$('loi');e.hidden=!c;if(!c)return;
  const[ten,mau]=LOI_BAC[c.bac];
  e.innerHTML=`<h3 style="color:${mau}">Chọn 1 lõi ${ten}</h3><div class="hang">${c.ds.map((x,n)=>`<div class="o">
    <button class="chon" data-lay="${n}" style="border-color:${mau}"><img src="${loiAnh(x.k)}" alt=""><b style="color:${mau}">${loiTen(x)}</b><span>${loiMoTa(x)}</span></button>
    <button class="doi" data-doi="${n}" ${c.doi[n]?'disabled':''}>Đổi</button></div>`).join('')}</div>`;
}
$('loi').onclick=e=>{const b=e.target.closest('button');if(!G||!b)return;if(b.dataset.lay)loiLay(+b.dataset.lay);else loiDoi(+b.dataset.doi)};
$('loi').onpointerdown=e=>e.stopPropagation();
// chồng lõi ở góc dưới trái sân (như chồng thẻ), trên đề chữ Lõi: lõi của mình, hoặc của người đang xem. Chạm để xem tất cả
let loiKhoa='';
function loiHang(){
  const p=G.view||G.me,ds=p.loi||[],khoa=ds.map(x=>x.k+x.tr).join();
  if(khoa===loiKhoa&&!!$('loiho').childElementCount===!!ds.length)return;loiKhoa=khoa;
  if(!ds.length){$('loiho').innerHTML='';return}
    // không khung ngoài: các icon xếp lệch nhau, lõi mới nhất nằm trên
  $('loiho').innerHTML=`<span>Lõi</span><button aria-label="Xem ${ds.length} lõi">${ds.map((x,n)=>{const d=(ds.length-1-n)*3;return `<img src="${loiAnh(x.k)}" alt="" style="left:${d}px;top:${-d}px">`}).join('')}${ds.length>1?`<b>×${ds.length}</b>`:''}</button>`;
}
let loiMo=null; // nội dung thẻ lõi đang mở, để chạm lần nữa thì đóng
$('loiho').onclick=e=>{
  if(!G||!e.target.closest('button'))return;const p=G.view||G.me,c=$('card');
  if(!c.hidden&&c.innerHTML===loiMo)return c.hidden=true;
  openCard((p===G.me?'':`<small>Lõi của ${p.name}</small>`)+p.loi.map(x=>{const[ten,mau]=LOI_BAC[LOI[x.k][0]];
    return `<div class="it"><img src="${loiAnh(x.k)}" alt=""><div><h3 style="color:${mau}">${loiTen(x)} <small>${ten}</small></h3>${loiMoTa(x)}</div></div>`}).join(''),263,250);
  loiMo=c.innerHTML;
};
Object.keys(LOI).forEach(k=>{new Image().src=loiAnh(k)}); // tải trước
