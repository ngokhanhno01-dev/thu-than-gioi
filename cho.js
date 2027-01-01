/* Đi chợ: 12 món trong 12 ô, mỗi người tung súc sắc 12 mặt 2 lượt (ít máu tung trước). Ra ô nào lấy ô đó, ô đã bị lấy thì mất lượt. Số tạm, chưa cân. */
const CHO_VONG=[7,12,17,22,27]; // 2-4, 3-4, 4-4, 5-4, 6-4
// g0 đồ gốc, g1 món nhỏ, g2 món lớn, uN lính bậc N (0..4), vN vàng, cN ngọc sao chép số N
const CHO_HANG=['g0 g0 g0 g1 g1 u1 u1 u2 v10 v10 v20 c18','g0 g1 g1 g1 g1 u2 u2 u3 v15 v20 v25 c18',
  'g1 g1 g1 g2 g2 u2 u3 u3 v20 v30 c18 c19','g1 g2 g2 g2 u3 u3 u3 u4 v30 v40 c18 c19','g2 g2 g2 g2 u3 u4 u4 u4 v40 v50 c19 c19'];
// chợ đặc biệt: [tên, vòng chợ sớm nhất (0..4), 12 ô]
const CHO_DB=[['Chợ đồ lớn',1,Array(12).fill('g2')],['Chợ ngọc sao chép',1,'c18 c18 c18 c18 c18 c18 c18 c18 c19 c19 c19 c19'.split(' ')],['Chợ Huyền thoại',2,Array(12).fill('u3')]];
const CHO_KHO=[[0,1,2,3],[4,5,6,7,20,21,22,23,24,25],[8,9,10,11,12,13,14,15,16,17,26,27,28,29,30,31]];
const CHO_NHAY=.2,CHO_LAN=.7,CHO_XEM=.75,CHO_DOI=5; // giây: máy chờ, súc sắc lăn, xem kết quả, đợi người chơi bấm
function choMon(ma){const a=ma[0],n=+ma.slice(1);
  if(a==='g')return{i:CHO_KHO[n][R(CHO_KHO[n].length)]};
  if(a==='c')return{i:n};
  return a==='u'?{t:n}:{v:n};
}
const choTen=m=>m.i!=null?ITEM[m.i][1]:m.v?m.v+' vàng':'Lính '+RARE[m.t][0];
const choMoTa=m=>m.i!=null?ITEM[m.i][2]:m.v?'Nhận vàng (máy đổi thành lượt quay)':'1 lính '+RARE[m.t][0]+' ngẫu nhiên cùng tộc';
const choMau=m=>m.i!=null?(m.i in COPY?'#7dfcff':['#c9b7a0','#4aa8ff','#ffd35c'][itemTier(m.i)]):m.v?'#ffd35c':RARE[m.t][1];
const choHinh=m=>m.i!=null?`<img src="assets/items/${ITEM[m.i][0]}.png" alt="">`:m.v?'<img src="assets/ui/ic_vang.png" alt="">':`<em style="color:${RARE[m.t][1]}">★</em>`;
function choNhan(p,m){ // trao quà
  const toi=p===G.me;
  if(m.i!=null){if(toi)p.items.push({i:m.i});
    else if(m.i in COPY){const u=field(p).filter(u=>u.t<=COPY[m.i]).sort((a,b)=>power(b)-power(a))[0];if(u)add(p,u)}
    else field(p).some(u=>putItem(u,m.i)>=0)}
  else if(m.v){if(toi)p.gold+=m.v;else for(let n=m.v/8|0;n>0;n--)botSpin(p,1)}
  else{let t=m.t,ds;while(!(ds=U.filter(u=>u.v<5&&u.t===t&&(u.toc|0)===(p.toc|0))).length)t--;
    const c={k:ds[R(ds.length)].k,t,s:0};if(toi){give(c);return U[c.k].n}add(p,c)}
}

function choDauVong(){
  const k=CHO_VONG.indexOf(G.round);G.cho=null;
  if(k>=0){
    const db=R(5)?[]:CHO_DB.filter(d=>d[1]<=k),d=db[R(db.length)];
    const ds=(d?d[2]:CHO_HANG[k].split(' ')).map(choMon).sort(()=>Math.random()-.5);
    const thu=[G.me,...G.bots].filter(p=>p.hp>0).sort(()=>Math.random()-.5).sort((a,b)=>a.hp-b.hp);
    G.cho={ten:d?d[0]:'Đi chợ',ds,thu,n:0,buoc:'cho',t:0,so:0,nhay:0,tin:'Ít máu tung trước'};
  }
  choMo();
}
const choAi=c=>c.thu[c.n%c.thu.length];
function choTung(){const c=G.cho;if(!c||c.buoc!=='cho')return;c.buoc='lan';c.t=0;sfx('hit');choVe()}
function choTrung(c){ // súc sắc dừng: trao quà ở ô số đó
  const p=choAi(c),o=c.so=R(12)+1,m=c.ds[o-1],toi=p===G.me,ai=toi?'Bạn':p.name;
  if(m.ai)c.tin=`${ai} ra ${o}: ô đã trống, mất lượt`;
  else{m.ai=p;const linh=choNhan(p,m);c.tin=`${ai} ra ${o}: ${linh?linh+' ('+RARE[m.t][0]+')':choTen(m)}`;c.no=o;if(toi){sfx('up');buzz(40)}}
  c.buoc='xem';c.t=0;
}
function choXong(){G.cho=null;choMo();ui()}
function choTick(dt){
  const c=G.cho;c.t+=dt;
  if(c.buoc==='cho'){if(c.t>=(choAi(c)===G.me?CHO_DOI:CHO_NHAY))choTung();else if(choAi(c)===G.me)choGio(c)}
  else if(c.buoc==='lan'){if(c.t>=CHO_LAN){choTrung(c);choVe()}else if((c.nhay-=dt)<=0){c.nhay=.07;c.so=R(12)+1;$('chos').textContent=c.so}}
  else if(c.buoc==='xem'){if(c.t>=CHO_XEM){c.n++;c.no=0;c.t=0;if(c.n<c.thu.length*2){c.buoc='cho';choVe()}else{c.buoc='het';c.tin='Tan chợ!';choVe()}}}
  else if(c.t>=1.4)choXong();
}
function choHetGio(){ // vào trận giữa chừng: tung nốt hết
  const c=G.cho;if(!c)return;
  if(c.buoc==='xem')c.n++;
  for(;c.n<c.thu.length*2;c.n++)choTrung(c);
  choXong();
}

/* ---- Giao diện ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
#cho{left:0;top:0;width:716px;height:360px;z-index:15;background:#140d1cf5;border-right:2px solid #d9a85c;color:#fff;font:15px/15px VT323,monospace}
#cho[hidden]{display:none}#cho h3{position:absolute;left:124px;width:584px;top:6px;text-align:center;font:24px/22px VT323,monospace;color:#ffd35c}
#chol{position:absolute;left:6px;top:8px;width:110px}
#chol div{display:flex;gap:3px;height:38px;align-items:center;padding:0 4px;margin-bottom:4px;border:2px solid #4a3450;background:#2a1d33;white-space:nowrap}
#chol div.dang{border-color:#ffd35c;background:#5a3a22}#chol div.toi span{color:#8dff6a}#chol span{flex:1}#chol i{font-style:normal;color:#ff9d8a}
#chog{position:absolute;left:124px;top:34px;width:584px;display:grid;grid-template-columns:repeat(6,94px);gap:4px}
#chog button{position:relative;height:104px;padding:12px 2px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font:14px/13px VT323,monospace;background:#2a1d33;border:2px solid}
#chog button>b{position:absolute;left:3px;top:2px;font-size:17px;color:#ffe9b0}
#chog img,#chog em{flex:none;width:52px;height:52px;object-fit:contain;image-rendering:pixelated}#chog em{font:normal 46px/52px serif;text-align:center}
#chog button.het{background:#171020;border-color:#3a2a3a!important}#chog button.het img,#chog button.het em{opacity:.15}#chog button.het span{color:#ff9d8a}
#chog button.trung{background:#6a4a1a;border-color:#fff!important}
#chog u{position:absolute;left:-16px;top:-40px;width:120px;height:108px;z-index:2;pointer-events:none;background:url(assets/fx/bung.png) 0 0/2167.2px 108px;image-rendering:pixelated;animation:chono .7s steps(18) forwards}
@keyframes chono{to{background-position:-2167.2px 0}}
#chod{position:absolute;left:374px;top:260px;width:84px;height:84px;padding:0;border:0;background:none}
#chod svg{width:100%;height:100%}#chod.lan{animation:cholac .14s infinite linear}
#chod.moi{animation:chomoi .6s infinite alternate;cursor:pointer}
@keyframes cholac{0%{transform:rotate(-20deg) translateY(-6px)}50%{transform:rotate(15deg) translateY(2px)}100%{transform:rotate(-20deg) translateY(-6px)}}
@keyframes chomoi{to{transform:scale(1.12);filter:brightness(1.35)}}
#chot{position:absolute;left:124px;top:268px;width:244px;text-align:right;font-size:18px;line-height:18px;color:#ffe9b0}
#chom{position:absolute;left:466px;top:268px;width:242px;font-size:17px;line-height:18px}
</style>`);
$('pick').insertAdjacentHTML('afterend','<div id="cho" hidden></div>');
function choMo(){ // dựng bảng 1 lần, sau đó chỉ cập nhật
  const c=G.cho,e=$('cho');e.hidden=!c;if(!c){e.innerHTML='';return}
  e.innerHTML=`<h3>${c.ten}</h3><div id="chol"></div><div id="chog">${c.ds.map((m,n)=>`<button data-o="${n}" style="border-color:${choMau(m)}"><b>${n+1}</b>${choHinh(m)}<span>${choTen(m)}</span></button>`).join('')}</div>
  <div id="chot"></div><button id="chod" aria-label="Tung súc sắc"><svg viewBox="0 0 100 100"><polygon points="50,2 80,12 97,38 97,66 78,90 50,98 22,90 3,66 3,38 20,12" fill="#7a1f22" stroke="#ffd35c" stroke-width="4"/><polygon points="50,24 78,45 67,77 33,77 22,45" fill="#a8313a" stroke="#ffd35c" stroke-width="2.5"/><path d="M50 24V2M78 45L97 38M67 77L78 90M33 77L22 90M22 45L3 38" stroke="#ffd35c" stroke-width="2.5"/><text id="chos" x="50" y="66" text-anchor="middle" font-family="VT323,monospace" font-size="36" fill="#fff">12</text></svg></button><div id="chom"></div>`;
  choVe();
}
const choGio=c=>$('chot').innerHTML=`Lượt của bạn!<br>Chạm súc sắc (${Math.max(0,Math.ceil(CHO_DOI-c.t))})`;
function choVe(){
  const c=G.cho;if(!c)return;
  const ai=c.buoc==='het'?null:choAi(c),luot=Math.min(2,(c.n/c.thu.length|0)+1);
  $('chol').innerHTML=c.thu.map(p=>`<div class="${p===ai?'dang ':''}${p===G.me?'toi':''}"><span>${p===G.me?'Bạn':p.name}</span><i>${p.hp}♥</i></div>`).join('');
  c.ds.forEach((m,n)=>{const b=$('chog').children[n];b.classList.toggle('het',!!m.ai);b.classList.toggle('trung',c.no===n+1);
    if(m.ai)b.lastElementChild.textContent=m.ai===G.me?'Bạn lấy':m.ai.name;
    if(c.no===n+1&&!b.querySelector('u'))b.insertAdjacentHTML('beforeend','<u></u>');
    if(c.no!==n+1)b.querySelector('u')?.remove()});
  const d=$('chod'),moi=c.buoc==='cho'&&ai===G.me;
  d.className=c.buoc==='lan'?'lan':moi?'moi':'';
  if(c.so&&c.buoc!=='lan')$('chos').textContent=c.so;
  if(moi)choGio(c);else $('chot').innerHTML=ai?`Lượt ${luot}/2<br>${ai===G.me?'Bạn':ai.name} đang tung`:'';
  $('chom').textContent=c.tin;
}
$('cho').addEventListener('click',ev=>{
  const c=G?.cho;if(!c)return;
  if(ev.target.closest('#chod')){if(choAi(c)===G.me)choTung();return}
  const b=ev.target.closest('[data-o]');if(b){const m=c.ds[b.dataset.o];$('chom').textContent=choTen(m)+': '+choMoTa(m)}
});
