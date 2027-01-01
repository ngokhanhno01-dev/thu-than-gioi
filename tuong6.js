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

/* ---- 3 tộc nhỏ độc quyền (người dùng nghĩ ra, mốc 1) ---- */
[{k:'tuthan',n:'Đứa con tử thần',buff:'Bóng tối',u:['bongvuong'],d:['Lần đầu bị hạ: vào Bóng tối, hồi đầy máu rồi mất 5% mỗi giây; +50% công, tốc đánh, giáp, kháng phép. Hạ được 1 địch thì sống lại 50% máu, không thì chết hẳn']},
 {k:'mehoac',n:'Mê hoặc',buff:'Hồn hồ ly',thu:1,u:['holy'],d:['Khi chết: kẻ hạ mình thành đồng minh 10 giây, hết giờ còn sống thì tỉnh lại và choáng 5 giây']},
 {k:'hoixuan',n:'Vạn Mộc Hồi Xuân',buff:'Hoa sen',tl:1,u:['mauthan'],d:['Mỗi lính Nở hoa nở 1 lần = 1 ấn (hồi 1% máu mỗi giây cho Mẫu thần, tối đa 30). Đủ 30: Hoa Sen nở dưới chân đồng minh, cả đội hồi 10/20/30% máu mỗi giây (theo sao) đến hết trận, mất ấn']}
].forEach(t=>TRAITS.push({need:[1],...t}));
const AN_MAX=30,SEN=[.1,.2,.3],ME_GIAY=10,ME_CHOANG=5,BONG_RUT=.05,BONG_BUFF=1.5;
const pheGoc=u=>u.goc??u.side; // phe thật, kể cả khi đang bị mê hoặc
const chu=(u,k)=>u.tr.includes(k)&&u.T[k];
function bongToi(u,bat){const h=bat?BONG_BUFF:1/BONG_BUFF;u.atk*=h;u.as/=h;u.arm*=h;u.mr*=h;u.bongToi=bat}
function doiPhe(w){w.goc=w.side;w.side=1-w.side;w.meT=ME_GIAY;w.taunt=null;w.tauntT=0;w.dau=null;w.me=0;
  add_fx('text',1400,{x:w.x,y:w.y-46,c:'#ff9ad8',s:'Bị mê hoặc!'});add_fx('puff',400,{x:w.x,y:w.y-12})}
function traPhe(w,choang){if(w.goc==null)return;w.side=w.goc;w.goc=null;w.meT=0;w.tauntT=0;if(choang&&w.hp>0)w.stun=Math.max(w.stun,choang)}
// gọi trong chiu() ngay khi v về 0 máu: true = chưa chết
function m6Nga(a,v){
  if(!chu(v,'tuthan')||v.daBong)return false;
  v.daBong=true;v.hp=v.max;v.shield=0;v.shieldBy=[];v.ke=a;bongToi(v,true);
  add_fx('text',1500,{x:v.x,y:v.y-48,c:'#c9a0ff',s:'BÓNG TỐI!'});vfx('bongvuong',v,110,700);return true}
// gọi khi a vừa hạ v
function m6Ha(a,v){
  const u=a.bong?a.bong.vua:a;
  if(u.bongToi&&u.hp>0&&a.side!==v.side&&(!v.summon||v.unno)){bongToi(u,false);u.hp=u.max*.5;add_fx('text',1500,{x:u.x,y:u.y-48,c:'#ffd35c',s:'Sống lại!'});vfx('bongvuong',u,100,700)}
  if(chu(v,'mehoac')&&a.side!==v.side&&a.hp>0&&a.goc==null)doiPhe(a)}
// nhịp trận: ấn Hồi Xuân, hoa sen
function m6Tran(dt){const S=G.sim;
  for(const u of S){if(u.hp<=0||!chu(u,'hoixuan'))continue;
    if(u.an>0)heal(u,u,u.max*.01*u.an*dt)}
  for(const s of[0,1]){const h=S.sen?.[s];if(!h)continue;
    for(const a of S)if(a.hp>0&&!a.summon&&pheGoc(a)===s)heal(h.u,a,a.max*h.hs*dt)}}
function m6No(s){const S=G.sim,n=tlDoi(s).filter(u=>TL_NO.includes(U[u.k].f)).length;
  for(const u of tlDoi(s)){if(!chu(u,'hoixuan')||u.daSen)continue;
    u.an=Math.min(AN_MAX,(u.an||0)+n);add_fx('text',900,{x:u.x,y:u.y-56,c:'#ffb0d8',s:'Hồi Xuân '+u.an});
    if(u.an>=AN_MAX){u.daSen=true;u.an=0;(S.sen||(S.sen=[]))[s]={hs:SEN[u.s],u};G.shake=performance.now();
      add_fx('text',1800,{x:484,y:150,c:'#ff9ad8',s:'HOA SEN NỞ!'});vfx('mauthan',u,120,900)}}}
// hoa sen: assets/fx/hoasen.png (tools/cat_hoasen.py), hàng 0 nở, 1 nhịp thở, 2 tỏa sáng, 3 tàn; mỗi khung 148x116
const SEN_ANH=typeof Image==='undefined'?null:Object.assign(new Image(),{src:'assets/fx/hoasen.png'});
const SEN_KHUNG=150,SEN_CHU_KY=2000,SEN_CO=.75; // ms mỗi khung, ms giữa hai lần tỏa sáng, tỉ lệ vẽ
function veSen(g,sc,now){const S=sc.sim;if(!S.sen||!SEN_ANH)return; // sen dưới chân từng đồng minh, vẽ trước lính
  for(const u of S){const s=pheGoc(u),h=S.sen[s];if(u.summon||!h)continue;
    let hang,cot;
    if(u.hp>0){u.senTan=null;const t=now-(u.senNo??=now);
      if(t<SEN_KHUNG*4){hang=0;cot=t/SEN_KHUNG|0}
      else{const c=(t-SEN_KHUNG*4)%SEN_CHU_KY,sang=SEN_CHU_KY-SEN_KHUNG*4;
        if(c<sang){hang=1;cot=(c/(SEN_KHUNG*1.5)|0)%4}else{hang=2;cot=(c-sang)/SEN_KHUNG|0}}}
    else{if(u.senNo==null)continue;const t=now-(u.senTan??=now);
      if(t>=SEN_KHUNG*4){u.senNo=null;continue}hang=3;cot=t/SEN_KHUNG|0}
    const x=sc.flip?975-u.x:u.x,w=148*SEN_CO,c=116*SEN_CO;
    g.drawImage(SEN_ANH,Math.min(cot,3)*148,hang*116,148,116,x-w/2,u.y+16-112*SEN_CO,w,c)}}

/* ---- hình bóng: tô đen bằng cách vẽ chồng (không dùng ctx.filter vì Safari iPhone bỏ qua) ---- */
const TOI={};
function spriteToi(g,k,fr,x,y,z,flip,dam){const im=SPR[k];if(!im||!ok(im))return;
  let c=TOI[k+':'+dam];
  if(!c){c=TOI[k+':'+dam]=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');
    q.drawImage(im,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=`rgba(5,0,12,${dam})`;q.fillRect(0,0,c.width,c.height)}
  g.save();g.imageSmoothingEnabled=false;g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(c,fr*224,0,224,176,-56*z,-84*z,112*z,88*z);g.restore()}
// vị trí 2 mắt Bóng vương trên từng khung sheet4 (x trái, x phải, y)
const MAT=[[114,125,117],[117,127,117],[115,127,117],[115,125,117],[115,125,117],[114,124,118],[125,133,120],[116,126,117],[118,127,118],[117,125,117],[107,115,123],[116,126,118]];
const VET_MS=600;
// Đứa con tử thần: người đen thui, mắt đỏ kéo vệt sáng, khói bóng tối uốn lượn phía sau khi di chuyển
function veTuThan(g,u,k,fr,x,y,z,flip,now){
  const m=MAT[fr]||MAT[0],mat=[m[0],m[1]].map(ex=>({x:x+(flip?-1:1)*(-56+ex*.5)*z,y:y+(-84+m[2]*.5)*z}));
  const v=u.vet=(u.vet||[]).filter(p=>now-p.t<VET_MS&&p.t<=now);
  g.save();
  for(let j=0;j<3;j++){const cao=(8+j*11)*z;let truoc={x,y:y-cao}; // 3 dải khói liền, càng xa càng mảnh và lượn mạnh
    for(let i=v.length-1;i>=0;i--){const p=v[i],a=(now-p.t)/VET_MS,q={x:p.x,y:p.y-cao+Math.sin(now/110-a*10+j*2.1)*9*a*z};
      if(Math.hypot(p.x-x,p.y-y)>=3){g.globalAlpha=.9*(1-a*a);
        pline(g,truoc.x,truoc.y,q.x,q.y,j===1?'#4a1670':'#0a0212',Math.max(2,Math.round((1-a)*4)*2));
        if(i%2===0)pdisc(g,q.x,q.y-4*a,Math.max(1,4*(1-a)),'#12041f')}
      truoc=q}}
  g.restore();
  spriteToi(g,k,fr,x,y,z,flip,.94);
  g.save();
  for(let n=0;n<2;n++){let truoc=mat[n];
    for(let i=v.length-1;i>=0;i--){const q=v[i].mat[n];g.globalAlpha=.9*(1-(now-v[i].t)/VET_MS);pline(g,truoc.x,truoc.y,q.x,q.y,'#ff2030',2);truoc=q}
    g.globalAlpha=.35+.15*Math.sin(now/120);pdisc(g,mat[n].x,mat[n].y,3,'#ff2030');
    g.globalAlpha=1;g.fillStyle='#ff4048';g.fillRect(mat[n].x-1,mat[n].y-1,2,2)}
  g.restore();
  v.push({x,y,mat,t:now})}

// gọi mỗi nhịp cho từng lính còn sống
function m6Buoc(u,dt){
  u.cam-=dt;u.yeu-=dt;u.ga-=dt;u.me-=dt;
  if(u.bong&&(u.bong.t-=dt)<=0){noBong(u);return}
  if(u.goc!=null&&(u.meT-=dt)<=0)traPhe(u,ME_CHOANG);
  if(u.bongToi){u.hp-=u.max*BONG_RUT*dt;if(u.hp<=0){u.hp=.01;u.shield=0;u.battu=0;chiu(u.ke,u,1,'m');return}} // cạn máu thì chết hẳn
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
