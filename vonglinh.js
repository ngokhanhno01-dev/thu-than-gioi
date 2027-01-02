/* Vong linh: 20 lính, hồn bám, tộc nhỏ (VONG_LINH.md). Số NHÁP. */
// [file, tên, bậc, vai, mẫu Nhân]
const VL=[['xaclinh','Xác lính',0,0,'danbinh'],['nemso','Phu ném sọ',0,1,'linhnemda'],['tromo','Kẻ trộm mộ',0,2,'trinhsat'],['khiengquan','Phu khiêng quan',0,3,'gaccong'],['phuken','Phu kèn đám tang',0,4,'linhco'],
['kiemxuong','Kiếm sĩ xương',1,0,'linhgiao'],['luahon','Xạ thủ lửa hồn',1,1,'cungthu'],['vailiem','Thích khách vải liệm',1,2,'daotac'],['riset','Hiệp sĩ rỉ sét',1,3,'linhkhien'],['badong','Bà đồng',1,4,'thaythuoc'],
['daophu','Đao phủ vác cối chém',2,0,'kiemsi'],['thaymo','Thầy mổ ném bình',2,1,'linhno'],['codau','Cô dâu oán',2,2,'thichkhach'],['xacphinh','Xác phình',2,3,'vebinhbua'],['gacmo','Người gác mộ',2,3],
['phaoquan','Pháo quan tài',3,1,'phaothu'],['hacvothuong','Hắc vô thường',3,2],['giapcot','Tướng quân giáp cốt',3,3,'kysi'],
['khongdau','Kỵ sĩ không đầu',4,0,'daituong'],['nuchua','Nữ chúa vong hồn',4,4]];
Object.assign(STATS,{
xaclinh:[520,42,.70,15,10,28,0,0],nemso:[360,40,.65,8,10,130,20,70],tromo:[380,48,.80,12,10,28,0,0],khiengquan:[640,32,.60,30,15,28,0,0],phuken:[400,28,.65,12,20,120,30,80],
kiemxuong:[640,55,.75,22,15,28,0,0],luahon:[440,54,.75,10,12,150,0,0],vailiem:[480,64,.85,15,15,28,0,0],riset:[820,42,.60,40,22,28,40,90],badong:[500,34,.65,15,25,130,30,80],
daophu:[860,74,.65,28,20,28,30,90],thaymo:[540,62,.70,14,18,140,0,0],codau:[620,80,.80,20,22,28,30,90],xacphinh:[1150,44,.55,30,25,28,0,0],gacmo:[980,48,.60,40,32,30,40,100],
phaoquan:[600,80,.55,18,20,170,20,100],hacvothuong:[980,112,.85,30,30,28,40,90],giapcot:[1220,62,.65,44,32,28,40,100],
khongdau:[1300,115,.75,42,32,28,40,90],nuchua:[1000,90,.72,30,42,150,50,100]});
const VL_K={hp:1.08,atk:1.08}; // nút cân bằng chung (đo tools/giala_doi.js, mẫu nhỏ, dao động lớn)
const VL_PHEP=['badong','nuchua'];
function vlRaTran(team){for(const o of team)if(U[o.k].toc===3){o.hp*=VL_K.hp;o.atk*=VL_K.atk;o.max=o.hp}}
const vlDoi=s=>G.sim.filter(w=>w.side===s&&w.hp>0&&!w.summon);
function vlXuong(u,x,y){const hp=350*sao(u),o={k:KEY.xuongkho,t:0,s:0,side:u.side,summon:true,hp,max:hp,atk:35*sao(u),range:28,cd:0,as:1,arm:10,mr:10,mana:0,maxMana:0,spd:45,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T:{},items:[],stat:{p:0,m:0,taken:0,heal:0},sc:.8,h:50,x:giu(x),y};G.sim.push(o);return o}
// hồn: gọi khi một quân gục. Hồn của nó và hồn nó đang giữ bay tới đồng đội gần nhất, 1 giây sau có tác dụng
function vlGuc(v){
  for(const w of G.sim)if(w.hp>0&&U[w.k].f==='tromo'&&(w.gom||0)<(w.s===2?8:5)){w.gom=(w.gom||0)+1;w.atk0??=w.atk;w.atk+=w.atk0*(w.s===2?.15:.06)}
  if(v.summon||U[v.k].toc!==3)return;
  for(const r of v.hon||[])vlCong(v,r,-1); // trả buff, phòng khi đứng dậy
  const ds=[...(v.hon||[]),U[v.k].v];v.di=vlCo(v,'vldi');const oan=vlCo(v,'oanlinh');if(oan)ds[ds.length-1]+=10*oan;if(v.di)ds.di=v.di;v.hon=[];vlBay(v,ds);
}
function vlBay(tu,ds){
  const a=vlDoi(tu.side).filter(w=>w!==tu&&U[w.k].toc===3).sort((p,q)=>Math.hypot(p.x-tu.x,p.y-tu.y)-Math.hypot(q.x-tu.x,q.y-tu.y)||p.slot-q.slot)[0];
  if(a)(G.sim.vlHon||(G.sim.vlHon=[])).push({tu,a,ds,t:1});
}
function vlCong(a,r,d){ // d=1: nhận, d=-1: trả
  d*=(r/10|0)+1;r%=10;
  if(r===0){a.atk0??=a.atk;a.atk+=d*a.atk0*.1}
  if(r===1)a.as*=Math.pow(1.1,-d);
  if(r===2)a.ls=(a.ls||0)+d*.06;
  if(r===3){a.max0??=a.max;const m=d*a.max0*.08;a.max+=m;a.hp=d>0?a.hp+m:Math.min(a.hp,a.max);a.arm+=d*8;a.mr+=d*8}
  if(r===4)a.hoi=(a.hoi||0)+d;
}
function vlNhan(a,r){(a.hon||(a.hon=[])).push(r);vlCong(a,r,1)}
function vlTran(dt){
  const S=G.sim;if(!S.vlHon)return;
  for(const b of S.vlHon.slice())if((b.t-=dt)<=0){S.vlHon.splice(S.vlHon.indexOf(b),1);
    if(b.a.hp<=0){vlBay(b.a,b.ds);continue}
    for(const r of b.ds)vlNhan(b.a,r);if(b.ds.di)addShield(b.a,b.a,120*b.ds.di);add_fx('text',800,{x:b.a.x,y:b.a.y-40,c:'#7dfcff',s:'Hồn +'+b.ds.length})}
}
function vlBuoc(u,dt){
  u.chay-=dt;
  if(u.hoi){if(u.maxMana)u.mana=Math.min(u.maxMana,u.mana+6*u.hoi*dt);else heal(u,u,u.max*.015*u.hoi*dt)}
  if(U[u.k].f==='vailiem'&&!u.an){u.an=1;u.hide=3}
  if(U[u.k].f==='xaclinh'&&u.hp<u.max/2&&!u.dien){u.dien=1;u.as/=u.s===2?1.8:1.3;khoe(u,'xaclinh',u,70)}
}
// giảm sát thương nhận (nắp quan tài)
const vlThu=(a,v)=>U[v.k].f==='khiengquan'&&a.range>50?(v.s===2?.4:.7):1;
const vlKe=(u,e,r=55)=>foesOf(u).filter(w=>w!==e&&Math.abs(w.x-e.x)<r&&Math.abs(w.y-e.y)<40);
function vlDanh(u,e,dmg){
  const f=U[u.k].f,dir=Math.sign(e.x-u.x)||1,s3=u.s===2;
  if(f==='xaclinh'&&s3&&u.dien)for(const w of vlKe(u,e))damage(u,w,dmg*.6);
  if(f==='kiemxuong'&&u.n%3===0){khoe(u,f,e,80,dir<0);const ds=foesOf(u).filter(w=>w!==e&&Math.abs(w.y-e.y)<25&&(s3||Math.abs(w.x-e.x)<80));for(const w of s3?ds:ds.slice(0,1))damage(u,w,dmg)}
  if(f==='luahon'){e.chay=4;if(s3)for(const w of vlKe(u,e))w.chay=4;if(u.n%4===1)khoe(u,f,e,55)}
  if(f==='thaymo'&&u.n%4===0){khoe(u,f,e,90);for(const w of vlKe(u,e,70)){damage(u,w,dmg,'m');if(s3)w.doc={src:u,t:4,tick:.5,n:1,dps:u.atk*.4}}}
  const n=u.hon?.length||0,chu=vlCo(u,'vatchu'),hc=vlCo(u,'honchien');
  if(chu&&n>=3){if(!u.to){u.to=1;u.sc=(u.sc||1)*1.25}for(const w of vlKe(u,e))damage(u,w,dmg*(chu>1?.5:.3))}
  if(hc&&n&&u.n%4===0)damage(u,e,u.atk*(hc>1?.3:.2)*n,'m');
  return dmg;
}
const VLS={xaclinh:['Điên xác','Dưới nửa máu thì đánh nhanh hơn. ★★★: đòn đánh lan.'],tromo:['Mót của','Mỗi quân gục (cả hai phe) thì tăng công.'],khiengquan:['Nắp quan tài','Giảm sát thương đòn xa.'],kiemxuong:['Chém xương','Đòn thứ 3 chém 2 địch. ★★★: cả hàng.'],luahon:['Lửa hồn','Địch trúng tên chỉ được hồi một nửa máu.'],vailiem:['Khăn liệm','3 giây đầu không bị nhắm. ★★★: hạ địch thì ẩn tiếp 2 giây.'],thaymo:['Bình độc','Đòn thứ 4 ném bình nổ lan. ★★★: để lại độc.'],xacphinh:['Bụng hơi','Gục thì nổ theo máu tối đa. ★★★: nổ toàn sân, nửa sát thương.']};
for(const f in VLS)SKILL[f]={n:VLS[f][0],passive:true,d:u=>VLS[f][1]};
const vlKy=(f,n,d,cast)=>SKILL[f]={n,d:u=>d,cast};
const yeu=l=>weakest(l,1)[0];
vlKy('nemso','Ném sọ','Ném sọ nổ mảnh. ★★★: 3 sọ.',(u,e,c)=>{for(const t of u.s===2?c.foes.slice(0,3):[e]){c.shot('stone',t,'#eee');for(const w of near(c.foes,t,55))c.hit(w,u.atk*2)}});
vlKy('phuken','Kèn tang','Đồng đội gần +20% công trong 4 giây (★★★: cả đội).',(u,e,c)=>{for(const a of u.s===2?c.allies:near(c.allies,u,110))if(!a.ken){a.ken=a.atk*.2;a.atk+=a.ken;hen(4,()=>{a.atk-=a.ken;a.ken=0})}});
vlKy('riset','Khiên rỉ','Dựng khiên cho mình và đồng đội cùng hàng gần đó.',(u,e,c)=>{for(const a of c.allies)if(a===u||(Math.abs(a.y-u.y)<20&&(u.s===2||Math.abs(a.x-u.x)<70)))c.shield(a,flat(u,150))});
vlKy('badong','Gọi vía','Hồi máu đồng đội yếu nhất. ★★★: cả đội.',(u,e,c)=>{for(const a of u.s===2?c.allies:[yeu(c.allies)]){if(!a)continue;if(a.hp>=a.max&&u.s===2)c.shield(a,flat(u,180));else c.heal(a,flat(u,200))}});
vlKy('daophu','Cối chém','Bổ mạnh; địch dưới 20% máu thì kết liễu.',(u,e,c)=>{c.hit(e,u.atk*2.5);if(e.hp>0&&e.hp<e.max*(u.s===2?.35:.2))c.hit(e,e.max*3)});
vlKy('codau','Oán hận','Hiện sau địch yếu nhất và đâm. ★★★: 3 địch.',(u,e,c)=>{for(const t of weakest(c.foes,u.s===2?3:1)){u.x=giu(t.x+(u.side?16:-16));u.y=t.y;c.hit(t,u.atk*3)}});
vlKy('gacmo','Bia mộ','Cắm bia mộ chắn trước mặt 4 giây. ★★★: 3 bia.',(u,e,c)=>{for(const r of u.s===2?[0,1,2]:[null]){const y=r===null?u.y:hangY(r),b=vlXuong(u,u.x+(u.side?-40:40),y);b.vlBia=1;b.atk=0;b.spd=0;b.stun=999;b.hp=b.max=500*sao(u);for(const w of near(c.foes,b,110)){w.taunt=b;w.tauntT=4}hen(4,()=>b.hp=0)}});
vlKy('phaoquan','Bắn quan tài','Nã vào chỗ đông, rơi ra xương khô. ★★★: 3 quan tài.',(u,e,c)=>{const ds=c.foes.slice().sort((a,b)=>near(c.foes,b,60).length-near(c.foes,a,60).length);for(const t of ds.slice(0,u.s===2?3:1)){c.shot('ball',t,'#5fe');for(const w of near(c.foes,t,60))c.hit(w,u.atk*2.2);vlXuong(u,t.x,t.y)}});
vlKy('hacvothuong','Xích câu hồn','Kéo địch xa nhất về trước đội ta. ★★★: kéo 3.',(u,e,c)=>{for(const t of c.foes.slice().sort((a,b)=>Math.abs(b.x-u.x)-Math.abs(a.x-u.x)).slice(0,u.s===2?3:1)){t.x=giu(u.x+(u.side?-30:30));t.y=u.y;t.stun=Math.max(t.stun,1.2);c.hit(t,u.atk*3)}});
vlKy('giapcot','Giáp cốt','Đắp giáp xương rồi đập đất. ★★★: gọi 2 xương khô.',(u,e,c)=>{c.shield(u,flat(u,250));for(const w of near(c.foes,u,75))c.hit(w,u.atk*1.6);if(u.s===2){vlXuong(u,u.x,u.y-20);vlXuong(u,u.x,u.y+20)}});
vlKy('khongdau','Ném đầu lâu','Đầu lâu lửa xuyên cả hàng. ★★★: cả 3 hàng.',(u,e,c)=>{for(const w of u.s===2?c.foes:hang(c,e))c.hit(w,u.atk*2.5);c.shot('ball',e,'#5fe')});
vlKy('nuchua','Rút hồn','Rút hồn 3 địch mạnh nhất, chia máu cho cả đội. ★★★: rút hồn cả sân, mỗi địch mất ít nhất nửa máu tối đa, cả đội đầy máu và được khiên.',(u,e,c)=>{const s3=u.s===2;let g=0;
  for(const t of s3?c.foes:c.foes.slice().sort((a,b)=>b.atk-a.atk).slice(0,3)){const n=s3?Math.max(u.atk*3,t.max*.5):u.atk*3;g+=n;c.hit(t,n)}
  for(const a of c.allies){c.heal(a,s3?a.max:g/c.allies.length);if(s3)c.shield(a,a.max*.3)}});
// nổ khi gục, ẩn khi hạ địch
function vlHa(a,v){
  if(U[v.k].f==='xacphinh'){add_fx('boom',350,{x:v.x,y:v.y-12,r:40,c:'#9dff6a'});khoe(v,'xacphinh',v,110);for(const w of foesOf(v))if(v.s===2||Math.hypot(w.x-v.x,w.y-v.y)<80)damage(v,w,v.max*(v.s===2?.15:.3),'m')}
  if(U[a.k].f==='vailiem'&&a.s===2)a.hide=2;
  if(v.vlDau)return;
  const no=vlCo(v,'xacno');if(no){add_fx('boom',300,{x:v.x,y:v.y-12,r:34,c:'#ff9a3a'});for(const w of foesOf(v))if(Math.hypot(w.x-v.x,w.y-v.y)<80)damage(v,w,v.max*(no>1?.3:.2),'m')}
  if(!v.summon)for(const w of vlDoi(v.side)){const n=vlCo(w,'nhatxuong');if(n&&w!==v&&Math.hypot(w.x-v.x,w.y-v.y)<110&&w.shield<w.max*.5)addShield(w,w,n>1?200:120)}
  if(U[v.k].f==='khongdau'&&!v.lia){v.lia=1;const d=vlXuong(v,v.x+(v.side?90:-90),v.y);d.vlDau=1;d.atk=0;d.spd=0;d.stun=999;d.hp=d.max=600*sao(v);
    hen(5,()=>{if(d.hp>0){d.hp=0;vlDay(v,.6)}else vlGuc(v)});return}
  const rap=vlCo(v,'rapxuong');if(rap&&!v.rap){v.rap=1;hen(4,()=>vlDay(v,rap>1?.55:.35));return}
  vlGuc(v);
  if(!v.summon)vlTuVuong(v.side);
}
const vlCo=(u,k)=>u.tr.includes(k)&&u.T[k]||0;
function vlDay(v,p){v.dead=false;v.hp=v.max*p;v.shield=0;v.shieldBy=[];v.stun=0;v.doc=null;add_fx('shield',600,{u:v})}
function vlTuVuong(s){
  const doi=vlDoi(s),chet=G.sim.filter(w=>w.side===s&&w.hp<=0&&!w.summon).length,chua=doi.find(w=>vlCo(w,'tuvuong')&&!w.vua);
  if(!chua||chet<3)return;chua.vua=1;
  for(const a of doi){const ds=(a.hon||[]).slice();for(const r of ds)vlCong(a,r,1);hen(5,()=>{for(const r of ds)vlCong(a,r,-1)})}
  add_fx('text',1500,{x:chua.x,y:chua.y-60,c:'#7dfcff',s:'TỬ VƯƠNG!'});
}
/* luật chung cả tộc: hiện như một biểu tượng để người chơi biết (mốc 1, lính Vong linh nào cũng có) */
TRAITS.push({k:'amhon',vl:1,n:'Âm hồn bất tán',need:[1],u:VL.map(x=>x[0]),
  buff:'Đồng minh gục thì hóa hồn ma bám đồng minh gần nhất; kẻ giữ hồn gục thì cả chùm bay tiếp',
  d:['Mỗi hồn cộng theo vai kẻ đã gục. Cận: +10% công. Xa: +10% tốc đánh. Sát thủ: +6% hút máu. Đỡ đòn: +8% máu, +8 giáp và kháng phép. Hỗ trợ: +6 mana mỗi giây (không có mana thì hồi máu).']});
/* 8 tộc nhỏ + tộc riêng của Kỵ sĩ */
[['rapxuong','Ráp xương',[2,4],'xaclinh khiengquan kiemxuong xacphinh giapcot',['Gục thì 4 giây sau đứng dậy 35% máu (1 lần)','Đứng dậy 55% máu']],
['vldi','Di mệnh',[2,3],'tromo phuken vailiem riset daophu khongdau',['Con nhận hồn của họ được khiên 120','Khiên 240']],
['oanlinh','Oán linh',[2,3],'phuken luahon vailiem badong codau',['Hồn của họ cho buff gấp đôi','Gấp ba']],
['xacno','Xác nổ',[2,3],'xaclinh daophu thaymo codau xacphinh phaoquan',['Gục thì nổ 20% máu tối đa','Nổ 30%']],
['nhatxuong','Nhặt xương',[2,3],'nemso tromo kiemxuong gacmo phaoquan giapcot',['Đồng đội gục gần thì được khiên 120 (trần nửa máu)','Khiên 200']],
['vatchu','Vật chủ',[2,3],'khiengquan luahon riset gacmo hacvothuong',['Giữ từ 3 hồn thì to lên, đánh lan 30%','Đánh lan 50%']],
['honchien','Hồn chiến',[2,3],'nemso badong thaymo hacvothuong nuchua',['Đòn thứ 4: mỗi hồn đánh ké 20% công','Đánh ké 30%']],
['tuvuong','Tử vương',[1],'nuchua',['1 lần mỗi trận, khi 3 quân gục: mọi hồn cho buff gấp đôi 5 giây']],
['dauliaxac','Đầu lìa xác',[1],'khongdau',['Lần đầu gục, đầu lăn về sau. Đầu sống 5 giây thì thân đứng dậy 60% máu']]
].forEach(([k,n,need,u,d])=>TRAITS.push({k,n,vl:1,buff:n,need,u:u.split(' '),d}));
/* vẽ: hồn bám quanh quân, hồn đang bay, đầu lâu, bia mộ */
const vlAnh=n=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/units/sheet4/'+n+'.png';return i};
const VL_HON=vlAnh('hon'),VL_DAU=vlAnh('dau'),VL_BIA=vlAnh('gacmo_vfx');
const vlMa=(g,r,x,y,now)=>g.drawImage(VL_HON,(now/160&3)*48,r%10*48,48,48,x-9,y-9,18,18);
function vlVeRieng(g,u,x,y,now){
  if(u.vlDau)g.drawImage(VL_DAU,(now/200&3)*96,96,96,96,x-15,y-28,30,30);
  else if(u.vlBia)g.drawImage(VL_BIA,384,0,192,192,x-28,y-48,56,56);
  else return false;
  return true;
}
// hồn lượn vòng quanh đồng minh và nhấp nhô; nửa vòng sau vẽ khuất sau lưng (sau=1)
function vlVeHon(g,u,x,y,now,sau){(u.hon||[]).slice(0,8).forEach((r,i,l)=>{const a=now/420+i*6.283/l.length,s=Math.sin(a);if((s<0)===!!sau)vlMa(g,r,x+Math.cos(a)*24,y-26+s*9+Math.sin(now/170+i*1.7)*4,now)})}
function vlVe(g,sc,X,now){for(const b of sc.sim.vlHon||[]){const q=1-Math.max(0,b.t);b.ds.slice(0,8).forEach((r,i)=>vlMa(g,r,X(b.tu)+(X(b.a)-X(b.tu))*q+i*5,b.tu.y+(b.a.y-b.tu.y)*q-28-Math.sin(q*3.14)*24,now))}}
// thẻ thông tin: phần hồn ma cộng thêm, chữ xanh lá kèm icon hồn
function vlThe(u){
  const n=[0,0,0,0,0];for(const r of u?.hon||[])n[r%10]+=(r/10|0)+1;
  const ic='<i style="display:inline-block;width:12px;height:12px;background:url(assets/units/sheet4/hon.png) 0 -48px/48px 60px"></i>';
  const x=(c,v)=>c?` <em style="color:#5fe35f;font-style:normal">+${v}${ic}</em>`:'';
  return{mau:x(n[3],Math.round((u?.max0||0)*.08*n[3])),cong:x(n[0],Math.round((u?.atk0||0)*.1*n[0])),toc:x(n[1],n[1]&&(1/u.as-1/(u.as*1.1**n[1])).toFixed(2)),giap:x(n[3],8*n[3]),
    them:(n[2]?`<p>Hút máu${x(1,n[2]*6+'%')}</p>`:'')+(n[4]?`<p>Hồi mana/giây${x(1,6*n[4])}</p>`:'')};
}
