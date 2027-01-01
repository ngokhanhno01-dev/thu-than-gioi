/* 6 tướng bổ sung (LUAT_TOC.md): mỗi tộc 1 sát thủ, 1 hỗ trợ. Kỹ năng thường trong SKILL, ★★★ trong CHIEU3. */
// [file, tên, bậc, vai, tộc lớn]
const MOI6=[['bongvuong','Bóng vương',4,2,0],['thanhnu','Thánh nữ',3,4,0],['hacho','Hắc hổ vương',3,2,1],['holy','Đại vu hồ ly',4,4,1],['vunu','Vũ nữ bóng trăng',3,2,2],['mauthan','Mẫu thần cây đời',4,4,2]];
// máu, công, đòn/giây, giáp, kháng phép, tầm, mana đầu, mana đầy
Object.assign(STATS,{
  bongvuong:[900,92,.85,40,35,24,20,80],thanhnu:[760,52,.70,30,40,100,30,90],hacho:[820,84,.85,35,30,24,20,70],
  holy:[760,70,.70,30,40,110,30,90],vunu:[740,80,.85,30,30,24,20,70],mauthan:[780,68,.70,35,40,140,30,90]});
for(const[k,f]of[['danhthue','bongvuong'],['thanhdien','thanhnu'],['giamdap','hacho'],['batchuoc','holy'],['suongmu','vunu'],['nohoa','mauthan']])TRAITS.find(t=>t.k===k).u.push(f);
TL_NO.push('mauthan');
Object.assign(TL_DON,{mauthan:['bolt','#9dff6a']});TL_PHEP.push('mauthan');
const DANH6={thanhnu:'#ffe27a',holy:'#6fc4ff'}; // đòn xa gây phép của 2 con Nhân, Thú

const S6={bongGiay:5,bongNo:1.5,thanhHoi:130,thanhSan:200,hoTang:.15,gaGiay:1.5,gaGiay3:3,gaLua:2,me:2,me3:3,chem:2,reSan:150};
const manhNhat=ds=>ds.slice().sort((a,b)=>b.atk-a.atk);
const tuongManh=ds=>ds.slice().sort((a,b)=>b.t-a.t||b.s-a.s||b.atk-a.atk);
const cumDong=ds=>ds.slice().sort((a,b)=>near(ds,b,60).length-near(ds,a,60).length)[0];

/* ---- Bóng vương: cướp bóng ---- */
function cuopBong(u,v,giay){
  const b={...v,id:++uid,side:u.side,bong:{chu:v,vua:u,t:giay},summon:true,tr:[],T:{},items:[],owner:null,maxMana:0,mana:0,doc:null,cuoi:null,noi:null,unno:null,
    hp:v.max*.6,max:v.max*.6,shield:0,shieldBy:[],stun:.3,battu:0,revive:false,dead:false,jumped:true,jump:null,z:0,hide:0,ga:0,me:0,yeu:0,cam:0,dau:null,taunt:null,tauntT:0,o:null,cd:.3,loot:0,vang:0,
    stat:{get p(){return u.stat.p},set p(x){u.stat.p=x},get m(){return u.stat.m},set m(x){u.stat.m=x},taken:0,heal:0},x:giu(v.x+(u.side?28:-28)),y:v.y};
  G.sim.push(b);v.cam=v.yeu=Math.max(v.cam||0,giay);add_fx('puff',400,{x:v.x,y:v.y-12});vfx('bongvuong',v,60,600);
  add_fx('text',900,{x:v.x,y:v.y-44,c:'#c9a0ff',s:'Mất bóng!'});
}
// ụ pháo không có bóng để cướp: bóng nổ thẳng vào ụ, ụ giảm nửa công
function bongCong(u,w,giay){if(!w.unno)return cuopBong(u,w,giay);
  w.yeu=giay;vfx('bongvuong',w,110,650);damage(u,w,u.atk*phep(u)*S6.bongNo,'m')}
function noBong(b){
  const u=b.bong.vua;b.hp=0;vfx('bongvuong',b,110,650);add_fx('boom',350,{x:b.x,y:b.y-10,r:34,c:'#c9a0ff'});
  for(const w of near(foesOf(u),b,65))damage(u,w,u.atk*phep(u)*S6.bongNo,'m');
}
/* ---- Hắc hổ vương: đấu tay đôi ---- */
function thachDau(u,w){
  u.dau=w;w.taunt=u;w.tauntT=5;u.taunt=w;u.tauntT=99;
  w.x=giu(u.x+(u.side?-O_RONG:O_RONG));w.y=u.y;w.o=null;w.jump=null;w.z=0;
  add_fx('text',900,{x:w.x,y:w.y-46,c:'#ff5a4a',s:'Quyết đấu!'});vfx('hacho',w,80,700);
}
/* ---- Gà ---- */
function hoaGa(w,giay){if(w.unno||U[w.k].f==='cothu')return;w.ga=giay;w.stun=Math.max(w.stun,giay);add_fx('puff',400,{x:w.x,y:w.y-12})}
function veGa(g,x,y,now){const n=(now/160|0)%2;bits(g,['....rr..','...wwww.','...wkww.','...wwwyy','w.wwww..','wwwwww..','wwwwww..','.wwww...',n?'..o..o..':'.o....o.'],x,y-9,{r:'#e8403a',w:'#fff7e8',k:'#231a2e',y:'#ffb32a',o:'#e8890f'})}
/* ---- Mê hoặc ---- */
function meHoac(w,giay){if(w.unno)return;w.me=giay;w.o=w.o??null;vfx('vunu',w,70,700);add_fx('text',900,{x:w.x,y:w.y-44,c:'#ff9ad8',s:'Mê hoặc!'})}
const hangSau=(u,ds)=>{const sau=ds.filter(w=>u.side?w.x<=385:w.x>=605);return sau.length?sau:ds.slice().sort((a,b)=>u.side?a.x-b.x:b.x-a.x).slice(0,3)};

// gọi mỗi nhịp cho từng lính còn sống
function m6Buoc(u,dt){
  u.cam-=dt;u.yeu-=dt;u.ga-=dt;u.me-=dt;
  if(u.bong&&(u.bong.t-=dt)<=0){noBong(u);return}
  if((u.nhoT=(u.nhoT??0)-dt)<=0){u.nhoT+=.5;(u.nho||(u.nho=[])).push(u.hp);if(u.nho.length>9)u.nho.shift()} // máu 4 giây trước
  const w=u.dau;if(!w)return;
  if(w.hp>0){u.hasteT=.2;u.haste=1;return}
  u.dau=null;u.tauntT=0;u.haste=0;u.hasteT=0;u.atk*=1+S6.hoTang;add_fx('text',900,{x:u.x,y:u.y-46,c:'#ffd35c',s:'Thắng! +công'});
  if(u.dau3)heal(u,u,u.max);
  const tiep=tuongManh(foesOf(u).filter(x=>!x.summon&&!x.unno))[0];if(tiep)thachDau(u,tiep);else{u.ls-=.35;u.dau3=false}
}
const batDau=(u,ba)=>{const w=tuongManh(foesOf(u).filter(x=>!x.summon&&!x.unno))[0]||foesOf(u)[0];if(!w)return;u.dau3=ba;u.ls+=.35;thachDau(u,w)};

function raCot(u,w,n){vfx('thanhnu',w,110,700);for(const x of near(foesOf(u),w,60))damage(u,x,n,'m')}
function reDam(u,w,n){vfx('mauthan',w,100,700);for(const x of near(foesOf(u),w,55))damage(u,x,n,'m')}
const doiMinh=c=>c.allies.filter(a=>a.hp>0&&!a.summon);

Object.assign(SKILL,{
  bongvuong:{n:'Cướp bóng',d:u=>`Cướp bóng địch công cao nhất: bóng đánh ${S6.bongGiay} giây, chủ bị câm và giảm nửa công. Hết giờ bóng nổ ${pct(u,S6.bongNo)}.`,
    cast(u,e,c){const v=manhNhat(c.foes.filter(w=>!w.summon))[0]||e;bongCong(u,v,S6.bongGiay)}},
  thanhnu:{n:'Cán cân thánh',d:u=>`Chia đều máu cả đội, hồi thêm ${flat(u,S6.thanhHoi)}; lượng máu vừa hồi giáng thành cột sáng.`,
    cast(u,e,c){const ds=doiMinh(c),tb=ds.reduce((n,a)=>n+a.hp,0)/ds.reduce((n,a)=>n+a.max,0);
      for(const a of ds)a.hp=Math.max(1,a.max*tb);
      let tong=0;for(const a of ds){const truoc=a.hp;heal(u,a,flat(u,S6.thanhHoi));tong+=a.hp-truoc;add_fx('heal',600,{x:a.x,y:a.y-16})}
      const t=cumDong(c.foes);if(t&&tong>0)raCot(u,t,tong)}},
  hacho:{n:'Quyết đấu',d:u=>`Đấu tay đôi với tướng địch mạnh nhất: hút máu, đánh nhanh gấp đôi. Thắng thì +${S6.hoTang*100}% công và kéo con kế tiếp.`,
    cast(u){batDau(u,false)}},
  holy:{n:'Phép hoá gà',d:u=>`Hoá gà 2 địch mạnh nhất ${S6.gaGiay} giây (nhận gấp đôi sát thương) và ném cầu lửa ${pct(u,S6.gaLua)}.`,
    cast(u,e,c){for(const w of tuongManh(c.foes).slice(0,2)){hoaGa(w,S6.gaGiay);c.shot('ball',w,'#4aa8ff');c.hit(w,u.atk*S6.gaLua,'m')}}},
  vunu:{n:'Điệu múa mê hồn',d:u=>`Mê hoặc lính xa mạnh nhất ${S6.me} giây cho bắn đồng đội (nhanh gấp đôi), chém hàng sau ${pct(u,S6.chem)}.`,
    cast(u,e,c){const xa=c.foes.filter(w=>w.range>50&&!w.unno&&!w.summon),t=tuongManh(xa.length?xa:c.foes)[0];meHoac(t,S6.me);
      for(const w of hangSau(u,c.foes)){c.anh('chem',w,.6,450);c.hit(w,u.atk*S6.chem)}}},
  mauthan:{n:'Quay về cội',d:u=>`Đưa máu cả đội về mức 4 giây trước; rễ đâm địch bằng đúng lượng vừa hồi.`,
    cast(u,e,c){let tong=0;for(const a of doiMinh(c)){const cu=Math.min(a.max,a.nho?.[0]??a.max),them=cu-a.hp;if(them>0){const truoc=a.hp;heal(u,a,them);tong+=a.hp-truoc;add_fx('heal',600,{x:a.x,y:a.y-16})}}
      const t=cumDong(c.foes);if(t&&tong>0)reDam(u,t,tong)}},
});
Object.assign(CHIEU3,{
  bongvuong:{n:'Vạn bóng quy vương',d:u=>`Cướp bóng toàn bộ địch rồi cho nổ dây chuyền.`,
    cast(u,e,c){const ds=c.foes.filter(w=>!w.summon||w.unno);for(const w of ds)bongCong(u,w,99);
      const bs=G.sim.filter(b=>b.bong?.vua===u&&b.hp>0);bs.forEach((b,i)=>{b.bong.t=2.5+i*.15});for(const w of ds)w.cam=w.yeu=4}},
  thanhnu:{n:'Ngày phán xét',d:u=>`Cả đội đầy máu, cột sáng giáng khắp sân.`,
    cast(u,e,c){let tong=0;for(const a of doiMinh(c)){const truoc=a.hp;heal(u,a,a.max);tong+=a.hp-truoc;add_fx('heal',600,{x:a.x,y:a.y-16})}
      const n=Math.max(tong,flat(u,S6.thanhSan));foesOf(u).forEach((w,i)=>hen(i*.12,()=>{if(w.hp>0){rung();vfx('thanhnu',w,100,700);damage(u,w,n,'m')}}))}},
  hacho:{n:'Bá vương lôi đài',d:u=>`Hạ lần lượt từng địch, mỗi mạng hồi đầy máu.`,
    cast(u){if(u.dau?.hp>0){u.dau3=true;heal(u,u,u.max);return}batDau(u,true)}},
  holy:{n:'Cửu vĩ đại pháp',d:u=>`Cả sân hoá gà ${S6.gaGiay3} giây, 9 đuôi lửa quét qua.`,
    cast(u,e,c){for(const w of c.foes)hoaGa(w,S6.gaGiay3);const phai=!u.side;
      for(let i=0;i<9;i++)hen(.2+i*.22,()=>{const x=phai?290+i*48:674-i*48;rung();vfx('holy',{x,y:hangY(i%3)},120,600);
        for(const w of foesOf(u))if(Math.abs(w.x-x)<45)damage(u,w,u.atk*phep(u)*1.2,'m')})}},
  vunu:{n:'Đêm không trăng',d:u=>`Cả hàng sau địch bị mê hoặc, đánh lẫn nhau.`,
    cast(u,e,c){for(const w of hangSau(u,c.foes)){meHoac(w,S6.me3);c.hit(w,u.atk*S6.chem)}}},
  mauthan:{n:'Cây đời khai hoa',d:u=>`Cả đội đầy máu, đầy mana, rễ đâm mọi địch.`,
    cast(u,e,c){let tong=0;for(const a of doiMinh(c)){const truoc=a.hp;heal(u,a,a.max);tong+=a.hp-truoc;if(a!==u&&a.maxMana)a.mana=a.maxMana;add_fx('heal',600,{x:a.x,y:a.y-16})}
      const n=Math.max(tong/3,flat(u,S6.reSan));rung();for(const w of c.foes){vfx('mauthan',w,80,700);damage(u,w,n,'m')}}},
});
Object.assign(MAU_CANH,{bongvuong:'#c9a0ff',holy:'#6fc4ff',mauthan:'#b6ff5a'});
for(const f of['bongvuong','holy','mauthan'])bocCanh(f);
