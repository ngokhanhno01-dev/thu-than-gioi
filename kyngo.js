/* Kỳ ngộ: mỗi ván bốc 1, áp dụng cho cả người lẫn máy. Số để ở đây, chỗ móc nằm trong game.js (tìm "G.kn") */
const DO=9; // biểu tượng trang bị trong máy quay (chỉ có ở kỳ ngộ Kho đồ nghề)
const KN={
  muavang:['Mưa vàng','Mỗi vòng thêm 5 vàng'],
  thantoc:['Máy quay thần tốc','Cần quay chạy nhanh gấp đôi (máy được thêm 1 lượt quay)'],
  vanmay:['Vận may','Lượt miễn phí đầu mỗi vòng chắc trúng'],
  songsinh:['Song sinh','Mỗi vòng, lính trúng đầu tiên được 2 con'],
  quytoc:['Khởi đầu quý tộc','Vào ván có sẵn 1 Huyền thoại'],
  khobau:['Kho báu','Vào ván có 2 món đồ, thắng quái rơi thêm 1 món'],
  the2:['Đại hội thẻ','Máy quay ra thẻ nhiều gấp đôi'],
  sinhtu:['Sinh tử chiến','Mọi người chỉ có 70 máu'],
  laito:['Lãi khủng','Tiền lãi tối đa 10 thay vì 5'],
  heovang:['Xu vàng gấp đôi','Đường xu trên máy quay trả 20 vàng'],
  saochep:['Máy sao chép','Vòng 2, 7, 12... nhận ngọc sao chép nhỏ; vòng 20 nhận ngọc lớn'],
  khodo:['Kho đồ nghề','Máy quay có thể quay ra trang bị rời'],
};
const laiTran=()=>G.kn==='laito'?10:5;
const vangXu=()=>G.kn==='heovang'?COIN_GOLD*2:COIN_GOLD;
function oddsKN(){
  if(G.kn==='the2')return ODDS.map(r=>r[4]?[...r.slice(0,3),r[3]*2,r[4]]:r);
  if(G.kn==='khodo')return[...ODDS,[0,0,0,20,0,1],[0,0,0,4,0,2]]; // phần tử 6: số đường trang bị
  return ODDS;
}
// món đồ cho người (vào kho) hoặc máy (đeo luôn)
function knDo(p,i){if(p.slots)p.items.push({i});else field(p).some(u=>putItem(u,i)>=0)}
function knDauVong(){
  const song=[G.me,...G.bots.filter(b=>b.hp>0)];
  if(G.round===1)for(const p of song){
    if(G.kn==='quytoc'){const m=U.filter(u=>u.v<5&&(u.toc|0)===p.toc&&u.t===3),c={k:m[R(m.length)].k,t:3,s:0};p.slots?give(c):add(p,c)}
    if(G.kn==='khobau')for(let n=0;n<2;n++)knDo(p,R(4));
  }
  if(G.kn==='saochep'){const i=G.round===20?19:G.round%5===2?18:-1;
    if(i>=0)for(const p of song){if(p.slots)p.items.push({i});else{const u=field(p).find(u=>u.t<=COPY[i]);if(u)add(p,u)}}}
  if(G.round===1)knXem(true);
}
// màn giới thiệu. Đầu ván (modau): cả màn hình cháy rụi (pixelfx transitions/burn-away, MIT) rồi cháy mở ra thẻ kỳ ngộ
// trong khung rồng vàng có icon riêng từng kỳ ngộ (tools/cat_kyngo.py), sau lưng là quầng sáng vàng. Bấm nút ✦ xem lại thì chỉ hiện thẻ. Chạm để đóng
const CHAY={n:61,cot:8,w:400,h:180,fps:20,mo:1.45}; // mo: lúc màn đen phủ kín, thay cảnh bên dưới
Object.keys(KN).concat('khung').forEach(k=>{if(typeof Image!=='undefined')new Image().src='assets/ui/kyngo/'+k+'.png'}); // tải trước
const chayAnh=typeof Image==='undefined'?null:Object.assign(new Image(),{src:'assets/fx/chayrui.png'});
function knXem(modau){const e=$('kngt'),[n,d]=KN[G.kn],chay=modau&&chayAnh.complete&&chayAnh.naturalWidth&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  e.innerHTML=`<s></s><i></i><div><img src="assets/ui/kyngo/${G.kn}.png" alt=""><b>${n}</b><p><small>✦ KỲ NGỘ VÁN NÀY ✦</small>${d}</p></div>${chay?`<canvas width="${CHAY.w}" height="${CHAY.h}"></canvas>`:''}`;
  e.className=chay?'chay':'';e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,chay?8000:6000);
  if(!chay)return;
  G.time+=3;G.prepMax=G.time; // bù giờ xem mở màn
  const c=e.querySelector('canvas'),g=c.getContext('2d'),t0=performance.now(),van=G;let no=false;
  beep(70,1.2,.09,0,'sawtooth');buzz([30,60,30]);
  (function ve(now){
    if(G!==van||e.hidden||!c.isConnected)return;
    const t=Math.max(0,now-t0)/1000,k=t*CHAY.fps|0;
    if(!no&&t>1.8){no=true;sfx('win');buzz(80)}
    g.clearRect(0,0,CHAY.w,CHAY.h);if(k>=CHAY.n)return c.remove();
    g.drawImage(chayAnh,k%CHAY.cot*CHAY.w,(k/CHAY.cot|0)*CHAY.h,CHAY.w,CHAY.h,0,0,CHAY.w,CHAY.h);
    requestAnimationFrame(ve)})(t0)}
