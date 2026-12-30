// Giao diện trong trận: mỗi loại thông tin có một chỗ cố định
const UI=(()=>{
const DESC={harvest:'Thêm ngay lương = 2 × số dân. Dùng khi sắp đói hoặc hạn hán.',fertile:'Thêm 8 lượt nên duyên, làng đông lên nhanh. Cần đủ lương và còn chỗ ở.',courage:'Mọi người +3 sức (tối đa 15). Dùng ngay trước Thánh Chiến.',cure:'Cả làng hồi đầy máu, hết dịch và không mắc lại.',peace:'Lòng dân +35, lòng tin +20. Chặn làm phản.',meteor:'Thiên thạch rơi giữa làng đối thủ, giết tối đa 8 người.',curse:'6 người làng đối thủ mắc dịch, có thể lây ra.',plow:'Ruộng cho thêm 40% lương đến hết trận.',wall:'Dựng tường quanh làng: sói không cắn được người ở trong.',blade:'Quân của bạn đánh đau hơn 50% đến hết trận.',festival:'Lòng dân đầy 100, thêm 4 đôi nên duyên.',blessrain:'Mưa 2 phút: ruộng cho gấp đôi lương.',relief:'Kho lương đầy lên bằng 3 × số dân.',ward:'Đuổi sói đang có, 4 phút sau sói không quay lại.',tornado:'Phá một ngôi nhà đối thủ. Họ chưa có nhà thì mất nửa lương.',pack:'5 con sói tràn vào làng đối thủ.',discord:'Lòng dân đối thủ -50, dễ nổ ra làm phản.',armor:'Quân của bạn chịu đòn tốt hơn đến hết trận.',merc:'Gọi 5 lính thuê (sức 9), ở lại 3 phút.',hero:'Gọi 1 dũng sĩ (sức 20, rất trâu), ở lại 4 phút.',guard:'Gọi 3 cận vệ (sức 11, trâu), ở lại 5 phút.',giant:'Gọi 1 người khổng lồ (sức 30), ở lại 2 phút.',archer:'Gọi 4 cung thủ (sức 12), ở lại 3 phút.',settlers:'6 người đến ở hẳn trong làng.',merchant:'Nhận 60 gỗ, 30 đá và thêm lương.',hymn:'Miễn phí. Nhận 35 tín ngưỡng.',forest:'Mọi khu rừng đã chặt mọc lại ngay.',fire:'Đốt mất nửa kho lương đối thủ.',blight:'Ruộng đối thủ cho ít lương trong 2 phút.'};
const TYPE={'Phước lành':['phuoc','#f2c14e'],'Cứu nạn':['cuu','#63d68a'],'Thần phạt':['phat','#f0605a'],'Bản vẽ':['banve','#62b4f0'],'Quặng hiếm':['quang','#c17cf2'],'Viện binh':['vien','#ff9d45'],'Công trình':['vien','#e8b86a']};
const TIER=[['Thường','#cfcfcf'],['Hiếm','#62b4f0'],['Sử thi','#c17cf2'],['Huyền thoại','#ffd84a']];
const frame=(img,w,slice)=>`border-style:solid;border-width:${w};border-image:url(art/${img}.png) ${slice} fill stretch;background:none`;
const CSS=`#hud{display:none}#world{-webkit-user-select:none;user-select:none}
#world .u{position:absolute;z-index:5;color:#f5e6c4;font:600 11px/1.35 system-ui}
#world button.u,#world .u button{font:700 11px system-ui;color:#f5e6c4;cursor:pointer}
.top{top:4px;display:flex;gap:8px;white-space:nowrap;padding:0 2px;${frame('btn-toi','8px 14px','30 45')}}
.tops{left:4px;right:4px;top:4px;display:grid;grid-template-columns:1fr auto 1fr;justify-items:start;align-items:start;gap:4px;pointer-events:none}
#world .tops .top{position:static}
.hand{touch-action:none}.bbtn{left:200px;bottom:8px}.place{left:50%;top:40px;transform:translateX(-50%);text-align:center;white-space:nowrap}
.dial{right:2px;top:2px;width:112px;white-space:nowrap;text-align:center;pointer-events:none;text-shadow:0 1px 2px #000,0 0 4px #000}
.dial svg{display:block;margin:0 auto;filter:drop-shadow(0 2px 3px #000a)}
.dial .tags{display:flex;justify-content:center;gap:3px;margin:-2px 0 2px;white-space:nowrap}
.dial .tags span{background:#2a1b14e6;border:1px solid #a9713f;border-radius:8px;padding:0 5px;font-size:9px}
.dial .cap{margin-top:3px;white-space:nowrap}.dial b{color:#ffd84a}
.top i{font-style:normal}.top b{color:#ffd84a}
#world .wbar{right:6px;top:144px;bottom:auto;flex-direction:column;gap:4px;z-index:5}
#world .wbar button,.side button{width:76px;padding:0;min-height:0;height:28px;margin:0;font:700 11px system-ui;color:#f5e6c4;${frame('btn-toi','6px 10px','30 45')}}
.side{right:6px;top:242px;display:flex;flex-direction:column;gap:4px}
.spells{left:6px;bottom:6px;display:flex;gap:4px}
.spells button{width:56px;height:56px;padding:0;line-height:1.15;${frame('o-vuong','8px','28%')}}
.spells button.ask{animation:ask .7s infinite alternate}@keyframes ask{to{filter:brightness(1.9) drop-shadow(0 0 8px #ffd84a)}}
.hand{left:184px;right:96px;bottom:4px;display:flex;justify-content:center;gap:6px;pointer-events:none}
.hand button{pointer-events:auto}
.log{left:8px;top:50px;max-width:36%;pointer-events:none;text-shadow:0 1px 2px #000,0 0 4px #000}
.log div{animation:fade 8s forwards}@keyframes fade{75%{opacity:1}to{opacity:0}}
.banner{left:50%;top:44px;transform:translateX(-50%);width:max-content;max-width:52%;text-align:center;pointer-events:none;font-size:13px!important;${frame('bang-ten','28px 24px 14px','90 80 50 80')}}
.pray{left:50%;top:44%;transform:translate(-50%,-50%);z-index:7!important;width:min(52%,340px);text-align:center;font-size:15px!important;pointer-events:none;${frame('bang-nho','24px','60')}}
.info{max-height:72%;overflow-y:auto;right:118px;top:48px;width:180px;${frame('bang-nho','18px','60')}}
.modal{inset:0;z-index:8!important;background:#000a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
.row{display:flex;gap:12px;align-items:center;justify-content:center}
.big{width:min(300px,50vw);text-align:center;font-size:13px;${frame('bang-nho','22px','60')}}
.modal .go{padding:4px 14px;margin:4px;${frame('btn-cam','10px 16px','30 45')}}
.modal .no{padding:4px 14px;margin:4px;${frame('btn-toi','10px 16px','30 45')}}
.float{color:#ff5b50!important;font:900 16px system-ui!important;text-shadow:0 1px 3px #000;pointer-events:none;animation:up 1.4s forwards}
.float.plus{color:#7dff8a!important}@keyframes up{to{transform:translateY(26px);opacity:0}}`;
let W,C,el={},last={},prev={},seen,logAt,prayT=0,bannerT=0,bannerId=0,open=null,later=false,showH=false,showO=false,showB=false,showW=false,skip=false,note='',noteT=0;
function box(name,cls){const d=document.createElement('div');d.className='u '+cls;W.appendChild(d);return el[name]=d}
// chỉ vẽ lại khi nội dung đổi, để nút bấm không bị mất giữa chừng
function set(name,html){const d=el[name];d.hidden=!html;if(last[name]!==html){last[name]=html;d.innerHTML=html}}
function face(k,w,attr){const c=C.Life.CARDS[k],r=C.Life.RARE[k]|0,t=TYPE[c[0]],[icon,...name]=c[1].split(' ');
  return`<button type="button" ${attr} style="position:relative;width:${w}px;height:${w*1.5}px;padding:0;border:0;border-radius:6px;background:url(art/the-${t[0]}.png) center/100% 100%;image-rendering:pixelated;${r?`box-shadow:0 0 ${r*5}px ${r}px ${TIER[r][1]}`:''}">
  <span style="position:absolute;left:0;right:0;top:15%;font-size:${w*.24}px">${icon}</span><span style="position:absolute;left:9%;right:9%;top:51%;font-size:${Math.max(8,w*.095)}px;white-space:nowrap">${name.join(' ')}</span>
  <span style="position:absolute;left:10%;right:10%;top:67%;font-size:${Math.max(9,w*.1)}px;color:${t[1]}">🔮 ${C.Life.BUILD[k]?C.Life.price(k):c[2]}${w>80?`<br><span style="color:${TIER[r][1]}">${TIER[r][0]}</span>`:''}</span></button>`}
function detail(k,action){const c=C.Life.CARDS[k],r=C.Life.RARE[k]|0;
  return`<div class="row">${face(k,116,'')}<div class="big"><b style="font-size:17px">${c[1]}</b><br><span style="color:${TYPE[c[0]][1]}">${c[0]}</span> · <span style="color:${TIER[r][1]}">${TIER[r][0]}</span><br><br>${DESC[k]||c[3]}<br><br>Giá: 🔮 ${c[2]} tín ngưỡng (đang có ${C.Life.mine.faith|0})<br>
  <button type="button" class="go" data-a="${action}">${action==='take'?'Chọn thẻ này':'Dùng thẻ'}</button><button type="button" class="no" data-a="back">Quay lại</button></div></div>`}
function say(s){note=s;noteT=performance.now()+2500}
function click(e){const b=e.target.closest('button[data-a]');if(!b)return;const L=C.Life,a=b.dataset.a,v=b.dataset.v;
  if(a==='spell')say(L.cast(v));else if(a==='card'){const k=L.hand[v];if(L.BUILD[k]){const m=L.place(k,+v);if(m)say(m)}else open={hand:+v,k}}else if(a==='pick')open={offer:true,k:v};
  else if(a==='take'){L.take(open.k);open=null}else if(a==='play'&&L.CARDS[open.k][0]==='Thần phạt')open.aim=true;
  else if(a==='play'&&L.CAMP[open.k]){const m=L.place(open.k,open.hand);if(m)say(m);else C.go(L.ghost.x,L.ghost.y);open=null}
  else if(a==='play'||a==='aim'){const m=L.play(open.hand,a==='aim'?+v:undefined);if(m)say(m);open=null}
  else if(a==='back')open=null;else if(a==='later')later=true;else if(a==='offer')later=false;
  else if(a==='meteor'){const m=L.meteor;if(m)C.go(m.x,m.y)}else if(a==='war2')L.toggleAim();else if(a==='menu')showB=!showB;else if(a==='build'){const m=L.place(v);if(m)say(m);else{showB=false;C.go(L.ghost.x,L.ghost.y)}}else if(a==='ok'){const m=L.confirm();if(m)say(m)}else if(a==='no')L.cancel();else if(a==='shield')L.shield();else if(a==='peril'){const d=L.peril;if(d)C.go(d.x,d.y)}else if(a==='hist')showH=!showH;else if(a==='ores')showO=!showO;else if(a==='war'){const F=L.front();if(F)C.go(F.x,F.y)}
  else if(a==='close')L.select(0,0,0);else if(a==='stay')skip=true;else if(a==='quit')document.getElementById('wx').click();
  update();C.redraw()}
function reset(ctx){C=ctx;W=ctx.world;prev={};seen=new WeakSet;logAt=new Map();prayT=bannerT=0;bannerId=0;open=null;later=showH=showO=showB=showW=skip=false;note='';
  if(!el.res){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);W.addEventListener('click',click);let drag=null;
    W.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a=card]');drag=b&&C.Life.BUILD[C.Life.hand[b.dataset.v]]?{i:+b.dataset.v,x:e.clientX,y:e.clientY}:null});
    W.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)<40)return;const L=C.Life,m=L.place(L.hand[d.i],d.i);if(m)return say(m);L.aim(...C.at(e.clientX,e.clientY));const n=L.confirm();if(n)say(n)});
    box('bbtn','bbtn');box('place','place');const T=box('tops','tops');for(const n of['res','god'])T.appendChild(box(n,'top'));box('clock','dial');
    for(const[n,c]of[['log','log'],['banner','banner'],['pray','pray'],['info','info'],['side','side'],['spells','spells'],['hand','hand'],['modal','modal']])box(n,c)}
  for(const k in el){if(k==='tops')continue;last[k]=null;el[k].innerHTML=''}}
function change(key,val){const p=prev[key];prev[key]=val;const d=val-p;if(p===undefined||!d)return;
  const f=document.createElement('div');f.className='u float'+(d>0?' plus':'');f.textContent=(d>0?'+':'')+Math.round(d);
  const a=el.god.querySelector(`[data-s="${key}"]`);if(!a)return;f.style.cssText=`left:${a.getBoundingClientRect().left-W.getBoundingClientRect().left+14}px;top:30px;z-index:9`;W.appendChild(f);setTimeout(()=>f.remove(),1400)}
// đồng hồ kiểu Don't Starve: 16 múi (ngày, hoàng hôn, đêm), kim chỉ giờ, giữa là số ngày
function dial(T,h){const P=(a,r)=>[50+r*Math.sin(a),50-r*Math.cos(a)].map(n=>n.toFixed(1)).join(' '),step=Math.PI/8,night=Math.round(T.dusk*16),
    seg=[...Array(16)].map((_,k)=>`<path d="M50 50L${P(k*step,42)}A42 42 0 0 1 ${P((k+1)*step,42)}Z" fill="${k>=night?'#2b3a67':k>=night-2?'#c4573a':'#e8c15a'}" stroke="#2a1b14" stroke-width="1.4"/>`).join(''),
    hand=Math.round(T.f*64)/64*Math.PI*2,[w,...name]=T.sky.split(' '),[m,...mua]=T.season.split(' ');
  return`<svg viewBox="0 0 100 100" width="84" height="84"><circle cx="50" cy="50" r="48" fill="#4a2f1b" stroke="#1b1420" stroke-width="3"/><circle cx="50" cy="50" r="45" fill="none" stroke="#a9713f" stroke-width="2"/>${seg}
  <path d="M${P(hand,46)}L${P(hand-.16,22)}L${P(hand+.16,22)}Z" fill="#fff4d6" stroke="#1b1420" stroke-width="2"/>
  <circle cx="50" cy="50" r="23" fill="#2a1b14" stroke="#a9713f" stroke-width="2"/>
  <text x="50" y="43" text-anchor="middle" font-size="10" fill="#d8c49a">Ngày</text><text x="50" y="64" text-anchor="middle" font-size="22" font-weight="800" fill="#fff4d6">${T.day}</text></svg>
  <div class="tags"><span>${m} ${mua.join(' ')}</span><span>${w} ${name.join(' ')}</span></div>
  <div>${T.night?'🌙 Ban đêm':T.f/T.dusk>.8?'🌇 Hoàng hôn':'🌞 Ban ngày'}${h===null?'':`<br>⚔️ Thánh Chiến <b>${h/60|0}:${String(h%60).padStart(2,'0')}</b>`}</div>`}
function update(){const L=C.Life,v=L.mine,now=performance.now();if(!v)return;
  set('res',`<i>👥 <b>${v.people.length}</b></i><i>🍖 <b>${v.food|0}</b></i><i>🪵 <b>${v.wood|0}</b></i><i>🪨 <b>${v.stone|0}</b></i><i>🏠 <b>${v.houses.filter(h=>h.built).length}</b></i><button type="button" data-a="ores" style="all:unset;pointer-events:auto;cursor:pointer;white-space:nowrap">⚒️ <b>Quặng ▾</b></button>`);
  const stats=[['power','⚡','Thần Lực',v.power],['faith','🔮','Tín ngưỡng',v.faith|0],['trust','🙏','Lòng tin',v.trust|0],['loyal','❤️','Lòng dân',v.loyal|0]];
  set('god',stats.map(([k,i,n,x])=>`<i data-s="${k}">${i} ${n} <b>${x}</b></i>`).join(''));for(const[k,,,x]of stats)change(k,x);
  const h=L.holy;set('clock',dial(L.time,null));
  set('bbtn',L.contact()?`<button type="button" data-a="war2">⚔️ Xuất chiến (${L.soldiers()} lính)</button>`:'');
  const T=el.tops,need=el.res.offsetWidth+el.god.offsetWidth+8;T.style.zoom=Math.min(1,(W.clientWidth-8)/need);
  // nhật ký: chữ nổi, tự mờ sau 8 giây
  for(const s of L.logs)if(!logAt.has(s))logAt.set(s,now);
  set('log',L.logs.slice(0,3).filter(s=>now-logAt.get(s)<8000&&!s.startsWith('🙏')).map(s=>`<div>${s}</div>`).join(''));
  const B=L.banner;if(B&&B.id!==bannerId){bannerId=B.id;bannerT=now+4000;prev.banner=B.s}set('banner',now<bannerT?prev.banner:'');
  // lời cầu nguyện: khung giữa màn hình 3 giây, sau đó nút phép tương ứng nhấp nháy
  const u=v.people.find(u=>u.pray);if(u&&!seen.has(u.pray)){seen.add(u.pray);prayT=now+3000;prev.pray=`🙏 <b>${u.name}</b> cầu nguyện<br>“Xin thần ${L.POWER[u.pray.k].ask.replace('xin ','')}”<br><small>Đáp lời bằng nút ${L.POWER[u.pray.k].n} đang sáng</small>`}
  set('pray',now<noteT&&note?note:now<prayT?prev.pray:'');
  set('spells',Object.entries(L.POWER).map(([k,P])=>{const[i,...n]=P.n.split(' ');return`<button type="button" data-a="spell" data-v="${k}" class="${u?.pray?.k===k?'ask':''}" style="opacity:${v.faith<P.c?.5:1}"><span style="font-size:15px">${i}</span><br><span style="font-size:9px;white-space:nowrap">${n.join(" ")}</span><br><span style="font-size:9px">🔮${P.c}</span></button>`}).join(''));
  set('hand',L.hand.map((k,i)=>face(k,54,`data-a="card" data-v="${i}"`)).join(''));
  
  const g=L.ghost;set('place',L.aiming?`<div><b>Chạm ô đất địch để cắm cờ</b>${L.aimMsg?'<br>'+L.aimMsg:''}</div><button type="button" data-a="war2">✖ Hủy</button>`:!L.placed&&!g?'<div><b>Chạm thẻ 🏛️ Thần điện rồi chọn ô để lập làng</b></div>':g?`<div>Chạm bản đồ để chọn chỗ đặt ${L.BUILD[g.k][1]}</div><button type="button" data-a="ok">✅ Đặt ở đây (🔮${L.price(g.k)})</button> <button type="button" data-a="no">✖ Hủy</button>`:'');
  const D=L.peril;set('side',`${L.meteor?'<button type="button" data-a="meteor">☄️ Thiên thạch</button>':''}${D?`<button type="button" data-a="peril">${D.icon} ${D.name}${D.on?'':' '+Math.ceil(D.t)+'s'}</button>${D.on?'':D.k==='fire'?'<button type="button" data-a="peril">Dùng 🌧️ Mưa để dập</button>':D.safe?'<button type="button">✅ Đã che chở</button>':'<button type="button" data-a="shield">🛡️ Che chở 🔮20</button>'}`:''}<button type="button" data-a="hist">📜 Sử</button>${L.front()?'<button type="button" data-a="war">⚔️ Xem trận</button>':''}${L.offer&&later?'<button type="button" data-a="offer">🎴 Thẻ mới</button>':''}`);
  const info=L.info();set('info',info&&info+'<br><button type="button" class="no" data-a="close">Đóng</button>');
  const R=L.result();if(open&&(open.offer?!L.offer?.includes(open.k):L.hand[open.hand]!==open.k))open=null;if(!L.offer)later=false;
  set('modal',R&&!skip?`<b style="font-size:26px">${R.win?'🌟 Chiến thắng':'☠️ Bạn đã thua'}</b><div>${R.win?'Làng bạn là làng cuối cùng còn lại.':'Làng bạn bị loại, đứng hạng '+R.rank+'.'}</div><div class="row"><button type="button" class="go" data-a="quit">Về sảnh</button><button type="button" class="no" data-a="stay">Xem tiếp</button></div>`
   
   :open?.aim?`<div class="big"><b>Giáng ${L.CARDS[open.k][1]} xuống tộc nào?</b><br>${L.targets().map(q=>`<button type="button" class="go" data-a="aim" data-v="${q.i}" ${q.safe?'disabled style="opacity:.5"':''}>${({nhan:'Nhân tộc',thu:'Thú nhân',tinhlinh:'Tinh linh',lun:'Người lùn',orc:'Orc'})[q.race]} (${q.name.split(' · ')[0]}) · 👥${q.n} · ⚡${q.power}${q.safe?' · 🛡️'+q.safe+'s':''}</button>`).join('<br>')}<br><button type="button" class="no" data-a="back">Quay lại</button></div>`
   :open?detail(open.k,open.offer?'take':'play')
   :showB?`<div class="big" style="width:min(520px,86vw);max-height:80vh;overflow-y:auto"><b>Xây công trình (tối đa 4)</b><br>${Object.entries(L.BUILD).filter(([k])=>!L.CAMP[k]).map(([k,b])=>`<button type="button" class="go" data-a="build" data-v="${k}" style="margin:2px;width:46%;${L.lack(k)?'opacity:.55':''}" title="${b[4]}">${b[0]} ${b[1]}<br><small>🪵${b[3][0]} 🪨${b[3][1]} 🔮${b[3][2]}</small><br><small style="white-space:normal">${b[4]}</small></button>`).join('')}<br><button type="button" class="no" data-a="menu">Đóng</button></div>`
   :showW?`<div class="big"><b>Kéo quân sang đánh tộc nào?</b><br>${L.targets().map(q=>`<button type="button" class="go" data-a="go" data-v="${q.i}">${q.name.split(' · ')[0]} · 👥${q.n}</button>`).join('<br>')}<br><button type="button" class="no" data-a="war2">Đóng</button></div>`
   :showO?(E=>`<div class="big"><b>Làng đang ở thời ${E.name}</b><br>${E.list.map(o=>`<span style="display:inline-block;width:10px;height:10px;background:${o.c};border:1px solid #000"></span> ${o.n}: <b>${o.have}${o.need?'/'+o.need:''}</b>`).join(' · ')}<br>${E.next?'Gom đủ số sau dấu / để lên thời '+E.next.n:'Đã ở thời cao nhất'}<br><button type="button" class="no" data-a="ores">Đóng</button></div>`)(L.era(L.mine))
   :showH?`<div class="big" style="width:min(440px,80vw)">${L.history()}<br><button type="button" class="no" data-a="hist">Đóng</button></div>`
   :L.offer&&!later?`<b style="font-size:15px">🎴 Chọn 1 thẻ · chạm để đọc công dụng</b><div class="row">${L.offer.map(k=>face(k,104,`data-a="pick" data-v="${k}"`)).join('')}</div><button type="button" class="no" data-a="later">Để sau</button>`:'')}
return{reset,update}})();
