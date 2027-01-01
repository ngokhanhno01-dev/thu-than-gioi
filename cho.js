/* Đi chợ: 12 món trong 12 ô, mỗi người tung súc sắc 12 mặt 2 lượt (ít máu tung trước). Ra ô nào lấy ô đó, ô đã bị lấy thì mất lượt. Số tạm, chưa cân. */
const CHO_VONG=[7,12,17,22,27]; // 2-4, 3-4, 4-4, 5-4, 6-4
// g0 đồ gốc, g1 món nhỏ, g2 món lớn, uN lính bậc N (0..4), vN vàng, cN ngọc sao chép số N
const CHO_HANG=['g0 g0 g1 g1 u0 u0 u1 u1 u2 v10 v20 c18','g0 g1 g1 g1 g1 u2 u2 u3 v15 v20 v25 c18',
  'g1 g1 g1 g2 g2 u2 u3 u3 v20 v30 c18 c19','g1 g2 g2 g2 u3 u3 u3 u4 v30 v40 c18 c19','g2 g2 g2 g2 u3 u4 u4 u4 v40 v50 c19 c19'];
// chợ đặc biệt: [tên, vòng chợ sớm nhất (0..4), 12 ô]
const CHO_DB=[['Chợ đồ lớn',1,Array(12).fill('g2')],['Chợ ngọc sao chép',1,'c18 c18 c18 c18 c18 c18 c18 c18 c19 c19 c19 c19'.split(' ')],['Chợ Huyền thoại',2,Array(12).fill('u3')]];
const CHO_KHO=[[0,1,2,3],[4,5,6,7,20,21,22,23,24,25],[8,9,10,11,12,13,14,15,16,17,26,27,28,29,30,31]];
const CHO_GOI=1.6,CHO_NHAY=.6,CHO_LAN=1.1,CHO_SANG=2.4,CHO_THE=3.5,CHO_TAN=6,CHO_DOI=5; // giây: gọi tên, máy cầm súc sắc, lăn, ô sáng + báo quà, thẻ quà của mình, tổng kết, đợi người chơi bấm
function choMon(ma){const a=ma[0],n=+ma.slice(1);
  if(a==='g')return{i:CHO_KHO[n][R(CHO_KHO[n].length)]};
  if(a==='c')return{i:n};
  return a==='u'?{t:n}:{v:n};
}
const choTen=m=>m.i!=null?ITEM[m.i][1]:m.v?m.v+' vàng':'Lính '+RARE[m.t][0];
const choMoTa=m=>m.i!=null?ITEM[m.i][2]:m.v?'Nhận vàng (máy đổi thành lượt quay)':'1 lính '+RARE[m.t][0]+' ngẫu nhiên cùng tộc';
const choMau=m=>m.i!=null?(m.i in COPY?'#7dfcff':['#c9b7a0','#4aa8ff','#ffd35c'][itemTier(m.i)]):m.v?'#ffd35c':RARE[m.t][1];
const choHinh=m=>m.i!=null?`<img src="assets/items/${ITEM[m.i][0]}.png" alt="">`:m.v?'<img src="assets/ui/ic_vang.png" alt="">':`<img class="linh" src="${CHO_URL('linh'+m.t+'.png')}" alt="">`;
function choNhan(p,m){ // trao quà
  const toi=p===G.me;
  if(m.i!=null){if(toi)p.items.push({i:m.i});
    else if(m.i in COPY){const u=field(p).filter(u=>u.t<=COPY[m.i]).sort((a,b)=>power(b)-power(a))[0];if(u)add(p,u)}
    else field(p).some(u=>putItem(u,m.i)>=0)}
  else if(m.v){if(toi)p.gold+=m.v;else for(let n=m.v/8|0;n>0;n--)botSpin(p,1)}
  else{let t=m.t,ds;while(!(ds=U.filter(u=>u.v<5&&u.t===t&&(u.toc|0)===(p.toc|0))).length)t--;
    const c={k:ds[R(ds.length)].k,t,s:0};m.k=c.k;m.t=t;if(toi){give(c);return U[c.k].n}add(p,c)}
}

function choDauVong(){
  const k=CHO_VONG.indexOf(G.round);G.cho=null;
  if(k>=0){
    const db=R(5)?[]:CHO_DB.filter(d=>d[1]<=k),d=db[R(db.length)];
    const ds=(d?d[2]:CHO_HANG[k].split(' ')).map(choMon).sort(()=>Math.random()-.5);
    const thu=[G.me,...G.bots].filter(p=>p.hp>0).sort(()=>Math.random()-.5).sort((a,b)=>a.hp-b.hp);
    G.cho={ten:d?d[0]:'Đi chợ',ds,thu,n:0,buoc:'goi',t:0,so:0,nhay:0,gio:0,hut:false,tin:''};
    G.cho.tin=`Tung số nào, lấy quà ô đó! Đầu tiên: ${choTenNg(thu[0])}!`;
  }
  choMo();
}
const choAi=c=>c.thu[c.n%c.thu.length];
function choTung(){const c=G.cho;if(!c||c.buoc!=='cho')return;c.buoc='lan';c.t=0;sfx('hit');choVe()}
function choTrung(c){ // súc sắc dừng: trao quà ở ô số đó
  const p=choAi(c),o=c.so=R(12)+1,m=c.ds[o-1],toi=p===G.me,ai=choTenNg(p);
  c.hut=!!m.ai;
  if(m.ai)c.tin=`${ai} ra ${o}. Ô đó hết quà rồi!`;
  else{m.ai=p;choNhan(p,m);c.tin=`${ai} trúng ô ${o}: ${m.i==null&&!m.v?U[m.k].n+' ('+RARE[m.t][0]+')':choTen(m)}!`;c.no=o;sfx('up');if(toi)buzz(40)}
  c.buoc='xem';c.t=0;
}
function choTiep(c){ // hết lượt: thương nhân gọi người kế
  c.n++;c.no=0;c.so=0;c.t=0;
  if(c.n<c.thu.length*2){c.buoc='goi';c.tin=`Tiếp theo, tới lượt ${choTenNg(choAi(c))}!`}
  else{c.buoc='het';c.tin='Tan chợ!';c.gio=0}
  choVe();
}
function choXong(){G.cho=null;choMo();ui()}
function choTick(dt){
  const c=G.cho;c.t+=dt;c.gio+=dt;
  if(c.buoc==='goi'){if(c.t>=CHO_GOI){c.buoc='cho';c.t=0;choVe()}}
  else if(c.buoc==='cho'){if(c.t>=(choAi(c)===G.me?CHO_DOI:CHO_NHAY))choTung();else if(choAi(c)===G.me)choGio(c)}
  else if(c.buoc==='lan'){if(c.t>=CHO_LAN){choTrung(c);choVe()}else if((c.nhay-=dt)<=0){c.nhay=.09;c.so=R(12)+1;$('chos').textContent=c.so}}
  else if(c.buoc==='xem'){if(c.t>=CHO_SANG){if(choAi(c)===G.me&&!c.hut){c.buoc='the';c.t=0;choVe()}else choTiep(c)}}
  else if(c.buoc==='the'){if(c.t>=CHO_THE)choTiep(c)}
  else if(c.t>=CHO_TAN)return choXong();
  choHoat();
}
function choHetGio(){ // vào trận giữa chừng: tung nốt hết
  const c=G.cho;if(!c)return;
  if(c.buoc==='xem'||c.buoc==='the')c.n++;
  for(;c.n<c.thu.length*2;c.n++)choTrung(c);
  choXong();
}

/* ---- Giao diện: 12 bệ quà xếp vòng tròn, thương nhân ở giữa, 8 bệ đứng 2 bên (nhân vật tạm là hình tròn). Hình cắt bằng tools/cat_cho.py ---- */
const CHO_GIUA=[358,190]; // tâm vòng
const choO=n=>{const a=n*Math.PI/6-Math.PI/2;return[CHO_GIUA[0]+Math.cos(a)*196,CHO_GIUA[1]+Math.sin(a)*126]};
const choNha=i=>[i<4?[100,52,52,100][i]:[616,664,664,616][i-4],[86,160,234,308][i%4]]; // mặt bệ đứng theo thứ tự tung
const CHO_NGUOI=['#3f9a3a','#ff8a75','#4aa8ff','#c77dff','#ffa03a','#5ad1b0','#e86fb0','#b0c24a']; // khớp màu cho0..cho7.png
const CHO_CHUYEN=['Hàng mới về, tung đi!','Trúng ô nào lấy ô đó, miễn trả lại.','Ô trống thì đừng trách lão nhé.','Bấm vào món, lão nói công dụng cho.'];
const CHO_URL=f=>'assets/ui/cho/'+f;
const choAnh=['nen.jpg','thuongnhan.png','sucsac.png',...[0,1,2,3,4,5,6,7].flatMap(i=>[`be${i}.png`,`cho${i}.png`]),...[0,1,2,3,4].map(i=>`linh${i}.png`)].map(f=>{const i=new Image();i.src=CHO_URL(f);return i});
// bệ theo độ hiếm: 0 gỗ, 1 lam, 2 tím, 3 vàng, 4 rồng lửa; 5 đã lấy, 6 vừa trúng, 7 vòng chọn
const choBe=m=>m.i!=null?(m.i in COPY?(m.i===18?2:3):[0,1,3][itemTier(m.i)]):m.v?(m.v<20?0:3):m.t;
const choMauNg=p=>p===G.me?0:1+G.bots.indexOf(p);
document.head.insertAdjacentHTML('beforeend',`<style>
#cho{left:0;top:0;width:716px;height:360px;z-index:15;background:url(assets/ui/cho/nen.jpg) 0 0/716px 360px;border-right:2px solid #d9a85c;color:#fff;font:14px/14px VT323,monospace;overflow:hidden}
#cho[hidden]{display:none}#cho>*,#cho>*>*{box-sizing:border-box}
#cho:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#140d1c55 30%,#140d1caa 90%);pointer-events:none}
#cho h3,#chot{position:absolute;top:7px;padding:1px 8px;background:#140d1ccc;border:2px solid #d9a85c;font:21px/22px VT323,monospace;color:#ffd35c}#cho h3{left:8px}#chot{right:8px;font-size:18px;color:#ffe9b0}
#chog button{position:absolute;width:70px;height:62px;margin:-31px -35px;padding:0;border:0;color:#fff;font:14px/14px VT323,monospace;background:center bottom/70px auto no-repeat;z-index:1}
#chog button>b{position:absolute;left:0;right:0;top:42px;color:#4a2a18;font:bold 13px/14px VT323,monospace}
#chog img{position:absolute;left:19px;top:3px;width:32px;height:32px;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 2px 0 #0008);animation:chonoi 1.4s infinite alternate ease-in-out}#chog img.linh{left:11px;top:-7px;width:48px;height:48px;image-rendering:auto}
@keyframes chonoi{to{transform:translateY(-3px)}}
#chog span{position:absolute;left:-8px;right:-8px;top:23px;text-align:center;white-space:nowrap;color:#ffe27a;text-shadow:0 0 3px #000,1px 1px 0 #000}
#chog button.het:not(.trung) img{display:none}#chog button.het:not(.trung) span{top:21px;color:#ff9d8a}
#chog button.trung{z-index:3;animation:chosang .45s infinite alternate ease-in-out}
@keyframes chosang{from{transform:scale(1.15);filter:brightness(1.15) drop-shadow(0 0 4px #ffd35c)}to{transform:scale(1.3);filter:brightness(1.6) drop-shadow(0 0 12px #ffe27a)}}
.chobe{position:absolute;width:76px;height:56px;margin:-28px -38px;pointer-events:none}.chobe img{position:absolute;left:0;top:0;width:100%}
.chobe img+img{left:-6px;top:-20px;width:87px;display:none}.chobe.dang img+img{display:block}
.chonv{position:absolute;width:28px;height:28px;margin:-14px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 0 #0008;z-index:3;pointer-events:none}
.chonv b{position:absolute;left:-30px;right:-30px;bottom:26px;text-align:center;font:15px/15px VT323,monospace;white-space:nowrap;text-shadow:0 0 3px #000,1px 1px 0 #000}
.chonv i{position:absolute;left:-20px;right:-20px;top:28px;text-align:center;font:13px/13px VT323,monospace;color:#ffd0c4;text-shadow:0 0 3px #000,1px 1px 0 #000}
.chonv.toi b{color:#8dff6a}.chonv.dang{z-index:5;box-shadow:0 0 10px 4px #ffd35c}
#chob{position:absolute;left:308px;top:121px;width:100px;height:90px;padding:0;border:0;background:url(assets/ui/cho/thuongnhan.png) 0 0/400px 360px no-repeat;cursor:pointer;z-index:2}
#chom{position:absolute;left:253px;top:98px;width:210px;height:36px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:15px;line-height:14px;color:#2a1d33;background:#ffe9b0;border:2px solid #6b4a30;border-radius:8px;padding:0 4px;z-index:4}
#chom:after{content:'';position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:#ffe9b0}
#chod{position:absolute;left:321px;top:187px;width:74px;height:74px;padding:0;border:0;background:url(assets/ui/cho/sucsac.png) -444px 0/592px 74px no-repeat;z-index:4}
#chos{position:absolute;left:0;right:0;top:28px;text-align:center;font:25px/24px VT323,monospace;color:#fff;text-shadow:0 0 3px #4a0a10,1px 1px 0 #4a0a10;pointer-events:none}
#chod.moi{animation:chomoi .6s infinite alternate;cursor:pointer}#chod.lan{animation:cholac .3s infinite linear}#chod.lan #chos{opacity:0}
@keyframes cholac{0%,100%{transform:translateY(-10px)}50%{transform:translateY(2px)}}
@keyframes chomoi{to{transform:scale(1.15);filter:brightness(1.3)}}
#chon{position:absolute;left:288px;top:255px;width:140px;text-align:center;font-size:16px;line-height:14px;color:#ffe9b0;text-shadow:0 0 3px #000,0 0 3px #000,1px 1px 0 #000;z-index:4}
#chok{position:absolute;left:253px;top:96px;width:210px;min-height:160px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:6px;text-align:center;background:#140d1cf7;border:3px solid;border-radius:6px;z-index:6;cursor:pointer;font-size:15px;line-height:15px}
#chok[hidden]{display:none}#chok>*{max-width:100%}#chok h4{margin:0;font:18px/18px VT323,monospace;color:#ffe9b0}#chok h4.toi{color:#8dff6a}
#chok>img{width:64px;height:64px;object-fit:contain;image-rendering:pixelated}#chok canvas{width:112px;height:96px;image-rendering:pixelated}
#chok strong{font:20px/19px VT323,monospace}#chok small{font:13px/13px VT323,monospace;color:#d8cbe0}
#chok .ds{display:flex;gap:10px;justify-content:center}#chok .ds div{display:flex;flex-direction:column;align-items:center;width:90px}#chok .ds img{width:48px;height:48px;object-fit:contain;image-rendering:pixelated}#chok .ds canvas{width:70px;height:60px}
</style>`);
$('pick').insertAdjacentHTML('afterend','<div id="cho" hidden></div>');
const choTenNg=p=>p===G.me?'Bạn':p.name;
function choMo(){ // dựng bảng 1 lần, sau đó chỉ cập nhật
  const c=G.cho,e=$('cho');e.hidden=!c;if(!c){e.innerHTML='';return}
  const o=(x,y)=>`left:${x}px;top:${y}px`;
  e.innerHTML=`<h3>${c.ten}</h3><div id="chot"></div>
  <div id="chol2">${c.thu.map((p,i)=>`<div class="chobe" style="${o(...choNha(i))}"><img src="${CHO_URL('cho'+choMauNg(p)+'.png')}" alt=""><img src="${CHO_URL('be7.png')}" alt=""></div>`).join('')}</div>
  <div id="chog">${c.ds.map((m,n)=>`<button data-o="${n}" style="${o(...choO(n+1))}">${choHinh(m)}<span>${m.v||''}</span><b>${n+1}</b></button>`).join('')}</div>
  <div id="chom"></div><div id="chok" hidden></div><button id="chob" aria-label="Thương nhân"></button>
  <button id="chod" aria-label="Tung súc sắc"><span id="chos"></span></button><div id="chon"></div>
  <div id="chol">${c.thu.map((p,i)=>`<div class="chonv${p===G.me?' toi':''}" style="${o(choNha(i)[0],choNha(i)[1]-10)};background:${CHO_NGUOI[choMauNg(p)]}"><b>${choTenNg(p)}</b><i>${p.hp}♥</i></div>`).join('')}</div>`;
  choVe();choHoat();
}
const choGio=c=>$('chon').innerHTML=`Lượt của bạn!<br>Chạm súc sắc (${Math.max(0,Math.ceil(CHO_DOI-c.t))})`;
function choHoat(){ // hoạt hình thương nhân (hàng: 0 chờ, 1 mời, 2 mừng, 3 tiếc) và súc sắc
  const c=G.cho,nhip=c.gio*6|0;
  const hang=c.buoc==='goi'?1:c.buoc==='xem'||c.buoc==='the'?(c.hut?3:2):0,
    cot=hang===1?Math.min(3,c.t*10|0):nhip%4;
  $('chob').style.backgroundPosition=`${-cot*100}px ${-hang*90}px`;
  const f=c.buoc==='lan'?(c.gio*14|0)%6:c.buoc==='xem'&&c.t<.4?7:6;
  $('chod').style.backgroundPosition=`${-f*74}px 0`;
}
const choAnhQua=m=>m.i==null&&!m.v?`<canvas width="112" height="96" data-k="${m.k}"></canvas>`:choHinh(m);
function choThe(){ // thẻ to: ai vừa nhận gì; tan chợ thì tổng kết quà của mình
  const c=G.cho,e=$('chok');e.hidden=c.buoc!=='the'&&c.buoc!=='het';if(e.hidden){e.dataset.khoa='';return}
  const khoa=c.buoc+c.n;if(e.dataset.khoa===khoa)return;e.dataset.khoa=khoa;
  const ten=m=>m.i==null&&!m.v?U[m.k].n:choTen(m),mau=m=>choMau(m);
  let h,vien='#d9a85c';
  if(c.buoc==='het'){const qua=c.ds.filter(m=>m.ai===G.me);
    h=`<h4 class="toi">Bạn nhận được</h4>${qua.length?`<div class="ds">${qua.map(m=>`<div>${choAnhQua(m)}<span style="color:${mau(m)}">${ten(m)}</span></div>`).join('')}</div>`:'<strong>Không có gì</strong>'}<small>Chạm để đóng</small>`}
  else{const p=choAi(c),toi=p===G.me,ai=toi?'Bạn':p.name,m=c.ds[c.so-1];
    vien=mau(m);h=`<h4 class="${toi?'toi':''}">${ai} nhận được</h4>${choAnhQua(m)}<strong style="color:${mau(m)}">${ten(m)}</strong><small>${m.i!=null?ITEM[m.i][2]:m.v?'Cộng vào túi vàng':'Lính '+RARE[m.t][0]}</small>`}
  e.style.borderColor=vien;e.innerHTML=h;
  for(const cv of e.querySelectorAll('canvas')){const k=+cv.dataset.k,ve=()=>sprite(cv.getContext('2d'),k,0,56,90,1);ok(SPR[k])?ve():SPR[k].addEventListener('load',ve,{once:true})}
}
function choVe(){
  const c=G.cho;if(!c)return;
  const ai=c.buoc==='het'?null:choAi(c),luot=Math.min(2,(c.n/c.thu.length|0)+1);
  // ai cũng đứng yên tại chỗ, người đang lượt chỉ sáng lên
  c.thu.forEach((p,i)=>{const e=$('chol').children[i],dang=p===ai;e.classList.toggle('dang',dang);$('chol2').children[i].classList.toggle('dang',dang)});
  c.ds.forEach((m,n)=>{const b=$('chog').children[n],trung=c.no===n+1;b.classList.toggle('het',!!m.ai);b.classList.toggle('trung',trung);
    b.style.backgroundImage=`url(${CHO_URL('be'+(trung?6:m.ai?5:choBe(m))+'.png')})`;
    if(m.ai&&!trung)b.querySelector('span').textContent=choTenNg(m.ai);});
  const d=$('chod'),moi=c.buoc==='cho'&&ai===G.me;
  d.hidden=c.buoc==='goi'||c.buoc==='het';
  d.className=c.buoc==='lan'?'lan':moi?'moi':'';
  if(c.buoc!=='lan')$('chos').textContent=c.so||'';
  $('chot').textContent=`Lượt ${luot}/2`;
  if(moi)choGio(c);else $('chon').textContent=ai&&c.buoc!=='goi'?choTenNg(ai)+' đang tung':'';
  $('chom').textContent=c.tin;
  choThe();
}
$('cho').addEventListener('click',ev=>{
  const c=G?.cho;if(!c)return;
  if(ev.target.closest('#chok')){if(c.buoc==='het')choXong();else c.t=CHO_THE;return}
  if(ev.target.closest('#chod')){if(choAi(c)===G.me)choTung();return}
  if(ev.target.closest('#chob')){$('chom').textContent=CHO_CHUYEN[R(CHO_CHUYEN.length)];return}
  const b=ev.target.closest('[data-o]');if(b){const m=c.ds[b.dataset.o];$('chom').textContent=choTen(m)+': '+choMoTa(m)}
});
