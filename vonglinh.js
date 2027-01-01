/* Vong linh đợt 1: 20 lính + hồn bám (VONG_LINH.md). Số NHÁP. Đợt 2: 8 tộc nhỏ, Tử vương, Đầu lìa xác, vẽ hồn ma. */
// [file, tên, bậc, vai, mẫu Nhân]
const VL=[['xaclinh','Xác lính',0,0,'danbinh'],['nemso','Phu ném sọ',0,1,'linhnemda'],['tromo','Kẻ trộm mộ',0,2,'trinhsat'],['khiengquan','Phu khiêng quan',0,3,'gaccong'],['phuken','Phu kèn đám tang',0,4,'linhco'],
['kiemxuong','Kiếm sĩ xương',1,0,'linhgiao'],['luahon','Xạ thủ lửa hồn',1,1,'cungthu'],['vailiem','Thích khách vải liệm',1,2,'daotac'],['riset','Hiệp sĩ rỉ sét',1,3,'linhkhien'],['badong','Bà đồng',1,4,'thaythuoc'],
['daophu','Đao phủ vác cối chém',2,0,'kiemsi'],['thaymo','Thầy mổ ném bình',2,1,'linhno'],['codau','Cô dâu oán',2,2,'thichkhach'],['xacphinh','Xác phình',2,3,'vebinhbua'],['gacmo','Người gác mộ',2,3],
['phaoquan','Pháo quan tài',3,1,'phaothu'],['hacvothuong','Hắc vô thường',3,2],['giapcot','Tướng quân giáp cốt',3,3,'kysi'],
['khongdau','Kỵ sĩ không đầu',4,0,'daituong'],['nuchua','Nữ chúa vong hồn',4,4]];
STATS.gacmo=[820,45,.65,35,30,28,30,80];STATS.hacvothuong=[640,92,.85,22,22,28,20,80];STATS.nuchua=[760,66,.70,30,40,140,30,90];
for(const[f,,,,m]of VL)if(m)STATS[f]=STATS[m];
const VL_K={hp:1,atk:1}; // nút cân bằng chung
const VL_PHEP=['badong','nuchua'];
function vlRaTran(team){for(const o of team)if(U[o.k].toc===3){o.hp*=VL_K.hp;o.atk*=VL_K.atk;o.max=o.hp}}
const vlDoi=s=>G.sim.filter(w=>w.side===s&&w.hp>0&&!w.summon);
function vlXuong(u,x,y){const hp=350*sao(u);
  G.sim.push({k:KEY.xuongkho,t:0,s:0,side:u.side,summon:true,hp,max:hp,atk:35*sao(u),range:28,cd:0,as:1,arm:10,mr:10,mana:0,maxMana:0,spd:45,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T:{},items:[],stat:{p:0,m:0,taken:0,heal:0},sc:.8,h:50,x:giu(x),y})}
// hồn: gọi khi một quân gục. Hồn của nó và hồn nó đang giữ bay tới đồng đội gần nhất, 1 giây sau có tác dụng
function vlGuc(v){
  for(const w of G.sim)if(w.hp>0&&U[w.k].f==='tromo'&&(w.gom||0)<(w.s===2?8:5)){w.gom=(w.gom||0)+1;w.atk0??=w.atk;w.atk+=w.atk0*(w.s===2?.15:.06)}
  if(v.summon||U[v.k].toc!==3)return;
  const ds=[...(v.hon||[]),U[v.k].v];v.hon=[];vlBay(v,ds);
}
function vlBay(tu,ds){
  const a=vlDoi(tu.side).filter(w=>w!==tu&&U[w.k].toc===3).sort((p,q)=>Math.hypot(p.x-tu.x,p.y-tu.y)-Math.hypot(q.x-tu.x,q.y-tu.y)||p.slot-q.slot)[0];
  if(a)(G.sim.bay||(G.sim.bay=[])).push({tu,a,ds,t:1});
}
function vlNhan(a,r){
  (a.hon||(a.hon=[])).push(r);
  if(r===0){a.atk0??=a.atk;a.atk+=a.atk0*.1}
  if(r===1)a.as/=1.1;
  if(r===2)a.ls=(a.ls||0)+.06;
  if(r===3){a.max0??=a.max;const m=a.max0*.08;a.max+=m;a.hp+=m;a.arm+=8;a.mr+=8}
  if(r===4)a.hoi=(a.hoi||0)+1;
}
function vlTran(dt){
  const S=G.sim;if(!S.bay)return;
  for(const b of S.bay.slice())if((b.t-=dt)<=0){S.bay.splice(S.bay.indexOf(b),1);
    if(b.a.hp<=0){vlBay(b.a,b.ds);continue}
    for(const r of b.ds)vlNhan(b.a,r);add_fx('text',800,{x:b.a.x,y:b.a.y-40,c:'#7dfcff',s:'Hồn +'+b.ds.length})}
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
  return dmg;
}
const VLS={xaclinh:['Điên xác','Dưới nửa máu thì đánh nhanh hơn. ★★★: đòn đánh lan.'],tromo:['Mót của','Mỗi quân gục (cả hai phe) thì tăng công.'],khiengquan:['Nắp quan tài','Giảm sát thương đòn xa.'],kiemxuong:['Chém xương','Đòn thứ 3 chém 2 địch. ★★★: cả hàng.'],luahon:['Lửa hồn','Địch trúng tên chỉ được hồi một nửa máu.'],vailiem:['Khăn liệm','3 giây đầu không bị nhắm. ★★★: hạ địch thì ẩn tiếp 2 giây.'],thaymo:['Bình độc','Đòn thứ 4 ném bình nổ lan. ★★★: để lại độc.'],xacphinh:['Bụng hơi','Gục thì nổ theo máu tối đa. ★★★: nổ toàn sân, nửa sát thương.']};
for(const f in VLS)SKILL[f]={n:VLS[f][0],passive:true,d:u=>VLS[f][1]};
const vlKy=(f,n,d,cast)=>SKILL[f]={n,d:u=>d,cast};
const yeu=l=>weakest(l,1)[0];
vlKy('nemso','Ném sọ','Ném sọ nổ mảnh. ★★★: 3 sọ.',(u,e,c)=>{for(const t of u.s===2?c.foes.slice(0,3):[e]){c.shot('stone',t,'#eee');for(const w of near(c.foes,t,55))c.hit(w,u.atk*2)}});
vlKy('phuken','Kèn tang','Đồng đội gần +20% công trong 4 giây (★★★: cả đội).',(u,e,c)=>{for(const a of u.s===2?c.allies:near(c.allies,u,110))if(!a.ken){a.ken=a.atk*.2;a.atk+=a.ken;henBuocVL(4,()=>{a.atk-=a.ken;a.ken=0})}});
vlKy('riset','Khiên rỉ','Dựng khiên cho mình và đồng đội cùng hàng gần đó.',(u,e,c)=>{for(const a of c.allies)if(a===u||(Math.abs(a.y-u.y)<20&&(u.s===2||Math.abs(a.x-u.x)<70)))c.shield(a,flat(u,150))});
vlKy('badong','Gọi vía','Hồi máu đồng đội yếu nhất. ★★★: cả đội.',(u,e,c)=>{for(const a of u.s===2?c.allies:[yeu(c.allies)]){if(!a)continue;if(a.hp>=a.max&&u.s===2)c.shield(a,flat(u,180));else c.heal(a,flat(u,200))}});
vlKy('daophu','Cối chém','Bổ mạnh; địch dưới 20% máu thì kết liễu.',(u,e,c)=>{c.hit(e,u.atk*2.5);if(e.hp>0&&e.hp<e.max*(u.s===2?.35:.2))c.hit(e,e.max*3)});
vlKy('codau','Oán hận','Hiện sau địch yếu nhất và đâm. ★★★: 3 địch.',(u,e,c)=>{for(const t of weakest(c.foes,u.s===2?3:1)){u.x=giu(t.x+(u.side?16:-16));u.y=t.y;c.hit(t,u.atk*3)}});
vlKy('gacmo','Bia mộ','Dựng bia làm khiên, ép địch gần đánh mình 4 giây.',(u,e,c)=>{c.shield(u,flat(u,300));for(const w of near(c.foes,u,u.s===2?220:110)){w.taunt=u;w.tauntT=4}});
vlKy('phaoquan','Bắn quan tài','Nã vào chỗ đông, rơi ra xương khô. ★★★: 3 quan tài.',(u,e,c)=>{const ds=c.foes.slice().sort((a,b)=>near(c.foes,b,60).length-near(c.foes,a,60).length);for(const t of ds.slice(0,u.s===2?3:1)){c.shot('ball',t,'#5fe');for(const w of near(c.foes,t,60))c.hit(w,u.atk*2.2);vlXuong(u,t.x,t.y)}});
vlKy('hacvothuong','Xích câu hồn','Kéo địch xa nhất về trước đội ta. ★★★: kéo 3.',(u,e,c)=>{for(const t of c.foes.slice().sort((a,b)=>Math.abs(b.x-u.x)-Math.abs(a.x-u.x)).slice(0,u.s===2?3:1)){t.x=giu(u.x+(u.side?-30:30));t.y=u.y;t.stun=Math.max(t.stun,.6);c.hit(t,u.atk*2)}});
vlKy('giapcot','Giáp cốt','Đắp giáp xương rồi đập đất. ★★★: gọi 2 xương khô.',(u,e,c)=>{c.shield(u,flat(u,250));for(const w of near(c.foes,u,75))c.hit(w,u.atk*1.6);if(u.s===2){vlXuong(u,u.x,u.y-20);vlXuong(u,u.x,u.y+20)}});
vlKy('khongdau','Ném đầu lâu','Đầu lâu lửa xuyên cả hàng. ★★★: cả 3 hàng.',(u,e,c)=>{for(const w of u.s===2?c.foes:hang(c,e))c.hit(w,u.atk*2.5);c.shot('ball',e,'#5fe')});
vlKy('nuchua','Rút hồn','Rút hồn địch mạnh nhất, chia máu cho cả đội. ★★★: cả sân.',(u,e,c)=>{let g=0;for(const t of u.s===2?c.foes:[c.foes.slice().sort((a,b)=>b.atk-a.atk)[0]]){g+=u.atk*2;c.hit(t,u.atk*2)}for(const a of c.allies)c.heal(a,u.s===2?a.max:g/c.allies.length)});
// mana theo kỹ năng của mình, không theo con mẫu: bị động thì 0
for(const[f]of VL){const s=STATS[f].slice();if(VLS[f])s[6]=s[7]=0;else if(!s[7]){s[6]=20;s[7]=80}STATS[f]=s}
// hẹn giờ theo nhịp trận
function henBuocVL(t,fn){(G.sim.hen||(G.sim.hen=[])).push({t,fn})}
function vlHen(dt){const h=G.sim.hen;if(h)for(const x of h.slice())if((x.t-=dt)<=0){h.splice(h.indexOf(x),1);x.fn()}}
// nổ khi gục, ẩn khi hạ địch
function vlHa(a,v){
  if(U[v.k].f==='xacphinh'){add_fx('boom',350,{x:v.x,y:v.y-12,r:40,c:'#9dff6a'});khoe(v,'xacphinh',v,110);for(const w of foesOf(v))if(v.s===2||Math.hypot(w.x-v.x,w.y-v.y)<80)damage(v,w,v.max*(v.s===2?.15:.3),'m')}
  if(U[a.k].f==='vailiem'&&a.s===2)a.hide=2;
  vlGuc(v);
}
