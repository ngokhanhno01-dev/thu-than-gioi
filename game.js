/* Đấu máy: bản thử. Số liệu tạm */
/* Bản test: 1 tộc (Nhân), 18 lính */
const RN=['Cận chiến','Tầm xa','Sát thủ','Đỡ đòn','Hỗ trợ'],RS=['Cận','Xa','Sát','Đỡ','Hỗ'];
// [file, tên, bậc 0-4, vai 0-4, tầm đánh, mô tả]
const U=[['danbinh','Dân binh',0,0,24],['linhgiao','Lính giáo',1,0,40],['kiemsi','Kiếm sĩ',2,0,28],['daituong','Đại tướng',4,0,28],
['linhnemda','Lính ném đá',0,1,110],['cungthu','Cung thủ',1,1,135],['linhno','Lính nỏ',2,1,125],['phaothu','Pháo thủ',3,1,150],
['trinhsat','Trinh sát',0,2,22],['daotac','Đạo tặc',1,2,22],['thichkhach','Thích khách',2,2,24],
['gaccong','Gác cổng',0,3,22],['linhkhien','Lính khiên',1,3,22],['vebinhbua','Vệ binh búa',2,3,24],['kysi','Kỵ sĩ',3,3,32],
['linhco','Lính cờ',0,4,45],['thaythuoc','Thầy thuốc',1,4,90],['mucsu','Mục sư',2,4,100]].map(([f,n,t,v,rg],k)=>({f,n,t,v,rg,k}));
// quái: [file, tên, tầm, máu, công, giây/đòn, giáp, tốc chạy, cỡ, số đồ rơi mỗi trận]
const MOB={};
for(const[f,n,rg,hp,atk,as,arm,spd,sc,loot]of[
['slime','Slime',22,300,22,1.5,0,35,.6,1],['golem','Người đá',28,2300,85,2,45,28,.9,2],['soi','Đàn sói',24,1200,115,1.1,10,90,.65,2],
['chim','Chim săn mồi',24,2200,160,1.3,20,80,.65,2],['gau','Gấu',32,11000,380,1.9,60,40,.95,3],['heo','Lợn rừng',26,4800,220,1.5,45,75,.75,0],
['rong','Rồng',105,26000,800,2,70,35,1.25,3]]){MOB[f]={k:U.length,f,n,rg,hp,atk,as,arm,spd,sc,loot};U.push({f,n,t:0,v:5,rg,k:U.length})}
function pve(r){ // vòng quái: trả về đội quái, không phải thì null
  const g=(name,list,loot,gold,m=1)=>({name,list,loot,gold,m});
  if(r<=3)return g('Slime',Array(r+1).fill('slime'),2,r+1,1+(r-1)*.2);
  if(r===8)return g('Người đá',['golem','golem'],4,6);
  if(r===13)return g('Đàn sói',Array(5).fill('soi'),4,10);
  if(r===18)return g('Chim săn mồi',Array(5).fill('chim'),4,10);
  if(r===23)return g('Gấu và lợn rừng',['heo','gau','heo'],6,12);
  if(r>=28&&(r-28)%5===0)return g('Rồng',['rong'],6,15,1+(r-28)*.08);
  return null;
}
// trang bị: [file, tên, mô tả, chỉ số]. 0-3 gốc (quái rơi), 4-7 món nhỏ (2 món gốc giống nhau), 8-17 món lớn (2 món nhỏ; 14-17 là 2 món giống nhau), 18-19 ngọc sao chép (không đeo, thả vào tướng), 20-25 món nhỏ lai (2 món gốc khác nhau), 26-31 món lớn (1 lai + 1 nhỏ cũ)
// atk/as/hp: % cộng thêm; arm: giáp + kháng phép; crit: tỉ lệ chí mạng x1,5; ls: hút máu; regen: % máu/giây; mp: mana thêm mỗi đòn
// ramp: tốc đánh cộng dồn mỗi đòn; shield: khiên đầu trận theo % máu; thorns: phản sát thương
const ITEM=[
['kiem','Kiếm','+25% công',{atk:.25}],['cung','Cung','+20% tốc đánh',{as:.2}],['giap','Giáp','+40 giáp, kháng phép',{arm:40}],['ngoc','Ngọc','+30% máu',{hp:.3}],
['kiemlon','Kiếm lớn','+60% công, 20% chí mạng',{atk:.6,crit:.2}],['cunggio','Cung gió','+45% tốc đánh, +5 mana/đòn',{as:.45,mp:5}],
['giapsat','Giáp sắt','+100 giáp, kháng phép',{arm:100}],['phale','Pha lê Sinh lực','+70% máu, hồi 1,5%/giây',{hp:.7,regen:.015}],
['huyetkiem','Huyết kiếm','+90% công, 30% chí mạng, hút máu 25%',{atk:.9,crit:.3,ls:.25}],
['giaphoisinh','Giáp hồi sinh','+100 giáp, +90% máu, hồi 4%/giây',{arm:100,hp:.9,regen:.04}],
['songkiem','Song kiếm bão','+60% công, +50% tốc đánh, mỗi đòn nhanh thêm 5%',{atk:.6,as:.5,ramp:.05}],
['kiemhove','Kiếm hộ vệ','+60% công, +100 giáp, khiên đầu trận 30% máu',{atk:.6,arm:100,shield:.3}],
['cungsinhmenh','Cung sinh mệnh','+45% tốc đánh, +70% máu, +10 mana/đòn',{as:.45,hp:.7,mp:10}],
['giapgai','Giáp gai','+150 giáp, phản 20% sát thương',{arm:150,thorns:.2}],
['dolong','Đao đồ long','+140% công, 50% chí mạng',{atk:1.4,crit:.5}],
['thanphong','Cung thần phong','+100% tốc đánh, +12 mana/đòn',{as:1,mp:12}],
['thanhgiap','Thành giáp','+240 giáp, kháng phép, khiên đầu trận 20% máu',{arm:240,shield:.2}],
['timcothu','Tim cổ thụ','+170% máu, hồi 3%/giây',{hp:1.7,regen:.03}],
['chepnho','Ngọc sao chép nhỏ','Thả vào tướng Sử thi trở xuống: nhận 1 bản sao 1 sao',{}],
['cheplon','Ngọc sao chép lớn','Thả vào tướng Truyền thuyết trở xuống: nhận 1 bản sao 1 sao',{}],
['kiemphong','Kiếm phong','+30% công, +25% tốc đánh',{atk:.3,as:.25}],
['kiemkhien','Kiếm khiên','+30% công, +55 giáp, kháng phép',{atk:.3,arm:55}],
['nanhmau','Nanh máu','+30% công, +35% máu, hút máu 12%',{atk:.3,hp:.35,ls:.12}],
['cungthiet','Cung thiết','+25% tốc đánh, +55 giáp, kháng phép',{as:.25,arm:55}],
['cunglinh','Cung linh','+25% tốc đánh, +35% máu, +4 mana/đòn',{as:.25,hp:.35,mp:4}],
['khienngoc','Khiên ngọc','+55 giáp, kháng phép, +35% máu',{arm:55,hp:.35}],
['phongdao','Phong giáp đao','+60% công, +40% tốc đánh, +80 giáp, mỗi đòn nhanh thêm 3%',{atk:.6,as:.4,arm:80,ramp:.03}],
['chienkydao','Chiến kỳ đao','+55% công, +45% tốc đánh, +80 giáp, khiên đầu trận 15% máu',{atk:.55,as:.45,arm:80,shield:.15}],
['huyetphong','Huyết phong trảo','+60% công, +45% tốc đánh, +40% máu, hút máu 20%',{atk:.6,as:.45,hp:.4,ls:.2}],
['nophaodai','Nỏ pháo đài','+40% tốc đánh, +110 giáp, +60% máu, phản 15% sát thương',{as:.4,arm:110,hp:.6,thorns:.15}],
['cungphuong','Cung phượng hoàng','+60% công, +40% tốc đánh, +40% máu, 20% chí mạng, +10 mana/đòn',{atk:.6,as:.4,hp:.4,crit:.2,mp:10}],
['vuonggiap','Vương giáp ngọc','+55% công, +90 giáp, +60% máu, 15% chí mạng, hồi 2%/giây',{atk:.55,arm:90,hp:.6,crit:.15,regen:.02}]];
// đề xuất đồ theo lối đánh: [tên lối, 3 món, các tướng]. Chí mạng chỉ tính đòn thường; chiêu ăn theo công; hồi máu, khiên của chiêu không ăn đồ (cần mana, sống lâu)
const LOI_DO=[
  ['Cận chiến đỡ đòn',[13,9,17],'gaccong trau canhgo'],
  ['Đỡ đòn hồi chiêu',[12,9,16],'linhkhien lon hsday reu'],
  ['Đỡ đòn khống chế',[12,31,9],'vebinhbua khidot kysi voi thancay'],
  ['Cận chiến đấu sĩ',[28,31,11],'danbinh linhgiao kiemsi ho soikiem kiemla vucong'],
  ['Cận chiến đánh nhanh',[10,28,26],'linhcau choi'],
  ['Đánh nhanh hút máu',[28,8,11],'trinhsat qua'],
  ['Sát thủ kết liễu',[14,8,28],'daotac cao suong nam'],
  ['Sát thủ dồn chiêu',[30,8,14],'thichkhach bao buom bongvuong hacho vunu'],
  ['Chủ tướng',[12,31,28],'daituong sutu'],
  ['Cận chiến dồn chiêu',[30,8,31],'trang'],
  ['Tầm xa cấu rỉa',[10,14,30],'cungthu linhno xagai'],
  ['Tầm xa đánh nhanh',[10,15,29],'casau xanu cungla'],
  ['Tầm xa dồn chiêu',[30,14,15],'phaothu daibang khino'],
  ['Tầm xa khống chế',[15,30,12],'linhnemda nemqua'],
  ['Hỗ trợ hồi chiêu',[15,12,9],'linhco thanlan thaythuoc hac nhaccong thaolang nuhoang thanhnu holy mauthan'],
  ['Hỗ trợ đánh nhanh',[10,29,12],'mucsu'],
  ['Hỗ trợ sống lâu',[9,17,16],'soitute tute']];
const DE_XUAT=Object.fromEntries(LOI_DO.flatMap(([ten,do3,ds])=>ds.split(' ').map(f=>[f,{ten,do3}])));
const COPY={18:2,19:4}; // ngọc sao chép -> bậc tướng cao nhất chép được
const RECIPE={'0,0':4,'1,1':5,'2,2':6,'3,3':7,'4,7':8,'6,7':9,'4,5':10,'4,6':11,'5,7':12,'5,6':13,'4,4':14,'5,5':15,'6,6':16,'7,7':17,'18,18':19,
  '0,1':20,'0,2':21,'0,3':22,'1,2':23,'1,3':24,'2,3':25,
  // lai + món nhỏ cũ -> món lớn mới
  '6,20':26,'5,21':27,'5,22':28,'7,23':29,'4,24':30,'4,25':31};
const combine=(a,b)=>RECIPE[Math.min(a,b)+','+Math.max(a,b)]??-1;
const itemTier=i=>i<4?0:i<8||i>=20&&i<26?1:2;
function putItem(u,i){ // đeo đồ: ghép được với món đang giữ thì ghép, không thì vào ô trống (tối đa 3)
  if(i in COPY)return -1;
  const it=u.it||[],j=it.findIndex(x=>combine(x,i)>=0);
  if(j>=0){u.it=it.map((x,n)=>n===j?combine(x,i):x);return u.it[j]}
  if(it.length>=3)return -1;
  u.it=[...it,i];return i;
}
const ITIMG=ITEM.map(([f])=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/items/'+f+'.png';return i});
U.push({f:'unno',n:'Ụ pháo',t:0,v:5,rg:320,k:U.length});
U.push({f:'cothu',n:'Cổ thụ',t:4,v:5,rg:0,k:U.length});
for(const[f,n,m]of THU){const b=U.find(u=>u.f===m);U.push({f,n,t:b.t,v:b.v,rg:b.rg,toc:1,k:U.length})}
for(const[f,n,t,v]of TINH)U.push({f,n,t,v,rg:STATS[f][5],toc:2,k:U.length});
U.push({f:'xuongkho',n:'Xương khô',t:0,v:5,rg:28,k:U.length});
for(const[f,n,t,v]of VL)U.push({f,n,t,v,rg:STATS[f][5],toc:3,k:U.length});
for(const[f,n,t,v,toc]of MOI6)U.push({f,n,t,v,rg:STATS[f][5],toc,k:U.length});
const KEY=Object.fromEntries(U.map(u=>[u.f,u.k]));
const GROUP=[0,1,2,3].map(c=>[0,1,2,3,4].map(v=>U.filter(u=>u.v===v&&(u.toc|0)===c)));// máy: mỗi vai 1 biểu tượng
const RATE=[[80,20,0,0,0],[60,30,10,0,0],[45,33,20,2,0],[30,35,27,7,1],[20,28,32,16,4],[15,20,30,27,8],[12,17,28,31,12],[5,8,20,40,27],[2,5,15,40,38],[0,2,8,42,48]],COST=[10,20,36,56,80,108,140,176,216],LV_MAX=COST.length, // p.lv 0..9 = máy cấp 1..10
 BENCH=8,PREP=35,LOCK=5; // chuẩn bị 35s = 30s quay + 5s cuối khoá máy; vào trận cũng khoá
const RARE=[['Thường','#ffffff'],['Hiếm','#4aa8ff'],['Sử thi','#c77dff'],['Huyền thoại','#ffa03a'],['Truyền thuyết','#ff5555']];
const buzz=p=>!G?.q&&navigator.vibrate?.(p);
let G=null,loop=0,last=0;
const SWORDS='<img src="assets/ui/px/kiem_gap.png" alt="Có thể gặp">';
/* Sprite: khung 224x176 (vẽ 2x), chân ở (112,168).
   Hình mới (có trong SHEET4, cắt bằng tools/cat_sheet4.py): 12 khung = 0-3 idle, 4-7 đánh, 8-11 kỹ năng; VFX riêng.
   Hình cũ: 8 khung = 0-3 đi, 4-7 đánh. */
const S4=f=>typeof SHEET4!=='undefined'&&SHEET4[f];
const SPR=U.map(u=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/units/'+(S4(u.f)?'sheet4/':u.v===5?'quai/':'nhan/')+u.f+'.png';return i});
const R=n=>Math.random()*n|0;
const power=u=>(u.t+1)*[1,2.2,5][u.s]*(u.it||[]).reduce((n,i)=>n+[.2,.45,1][itemTier(i)],1);
const itemsOf=list=>list.flatMap(u=>u.it||[]);
function cell(lv,group=R(5),toc=0){let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];
  let m;while(!(m=GROUP[toc][group].filter(u=>u.t===t)).length)t--;return{k:m[R(m.length)].k,t,s:0}}
const canGom=u=>3; // mọi bậc gom 3 con lên sao
const soSao=u=>u.s+1; // u.s = số lần lên sao (0..2), hiện ra 1..3 sao
function add(p,c){p.units.push({k:c.k,t:c.t,s:0});
  for(let s=0;s<2;s++){const m=p.units.filter(u=>u.k===c.k&&u.s===s);
    const n=canGom(c);if(m.length>=n){p.units=p.units.filter(u=>!m.slice(0,n).includes(u));p.units.push({k:c.k,t:c.t,s:s+1,it:itemsOf(m.slice(0,n)).slice(0,3)})}}}
const cap=p=>Math.min(9,5+p.lv); // số lính ra sân theo cấp máy
const field=p=>p.slots?p.slots.filter(Boolean):p.units.slice().sort((a,b)=>power(b)-power(a)).slice(0,cap(p));
const ranged=u=>U[u.k].rg>50;
const sellPrice=u=>(u.t+1)*canGom(u)**u.s; // bán = đúng số con đã gom
let uid=0;
const owned=()=>[...G.me.slots,...G.me.bench].filter(Boolean);
const same=(a,b)=>a.k===b.k&&a.s===b.s;
// đủ 3 con giống hệt thì tự lên sao; con mới đứng ở chỗ con trên sân (nếu có)
const where=u=>G.me.slots.includes(u)?G.me.slots:G.me.bench;
function fuse(three){
  const t=three.find(u=>G.me.slots.includes(u))||three[0],a=where(t),k=a.indexOf(t);
  for(const u of three){const w=where(u),j=w.indexOf(u);if(j>=0)w[j]=null}
  const all=itemsOf(three),n={k:t.k,t:t.t,s:t.s+1,id:++uid,it:all.slice(0,3)};G.me.items.push(...all.slice(3).map(i=>({i})));a[k]=n;G.born[n.id]=G.up[n.id]=performance.now();sfx('up');buzz(n.s>1?[60,40,120]:40);if(n.s>1||n.t>2)G.shake=performance.now();
  fx.push({k:'text',t:performance.now(),d:1200,x:484,y:82,c:'#ffd35c',s:'★ '+U[n.k].n+' lên '+soSao(n)+' sao'});
}
function autoMerge(){
  if(G.phase==='fight')return; // hết trận mới ghép
  for(;;){
    const all=owned(),u=all.find(u=>u.s<2&&all.filter(v=>same(u,v)).length>=canGom(u));
    if(!u)return;
    fuse(all.filter(v=>same(u,v)).slice(0,canGom(u)));
  }
}
function give(c){ // lính mới vào hàng chờ; hết chỗ thì ghép nếu được, không thì tự bán
  const p=G.me,i=p.bench.indexOf(null),u={k:c.k,t:c.t,s:0,id:++uid};
  if(i>=0){p.bench[i]=u;autoMerge();return{...c,id:u.id}}
  const can=canGom(u)-1,cu=owned().filter(v=>same(u,v)).slice(0,can);
  if(cu.length===can&&G.phase==='fight'){G.hold.push(u);return{...c,held:true}}
  if(cu.length===can){fuse([...cu,u]);autoMerge();return{...c,id:u.id}}
  p.gold+=sellPrice(u);return{...c,sold:sellPrice(u)};
}
function autoFill(){ // hết giờ: sân còn chỗ thì tự đưa con mạnh nhất lên (cận chiến đứng trước)
  const p=G.me;
  while(field(p).length<cap(p)){
    const u=p.bench.filter(Boolean).sort((a,b)=>power(b)-power(a))[0];if(!u)return;
    const order=[0,1,2,3,4,5,6,7,8];if(ranged(u))order.reverse();
    p.bench[p.bench.indexOf(u)]=null;p.slots[order.find(i=>!p.slots[i])]=u;
  }
}
const note=s=>{fx=fx.filter(f=>!f.note);fx.push({k:'text',note:1,t:performance.now(),d:1800,x:484,y:120,c:'#7dfcff',s})};
function chep(c,i){ // ngọc sao chép: thêm 1 bản 1 sao của tướng c vào hàng chờ
  if(c.t>COPY[i]){note('Ngọc nhỏ chỉ chép được Sử thi trở xuống');return false}
  const du=G.phase!=='fight'&&owned().filter(v=>same(v,{k:c.k,s:0})).length>=2; // đủ ghép sao thì không cần chỗ
  if(!G.me.bench.includes(null)&&!du){note('Hàng chờ đầy');return false}
  give(c);sfx('up');buzz(40);note('Đã sao chép '+U[c.k].n+'!');return true;
}
function mixItems(a,b){ // ghép 2 món trong kho, món mới nằm ở ô của b
  const items=G.me.items,r=a&&b&&a!==b?combine(a.i,b.i):-1;if(r<0)return false;
  items[items.indexOf(b)]={i:r};items.splice(items.indexOf(a),1);sfx('up');buzz(40);note('Ghép được '+ITEM[r][1]+'!');return true;
}
function unequip(u,n){ // tháo món thứ n về kho: chỉ lúc chuẩn bị, miễn phí
  if(!G||G.phase!=='prep'||!owned().includes(u)||u.it?.[n]===undefined)return false;
  G.me.items.push({i:u.it[n]});u.it=u.it.filter((_,k)=>k!==n);sfx('up');return true;
}
// kéo thả: from/to = {a:'slots'|'bench',i} hoặc {a:'sell'}
function move(from,to){
  const p=G.me,u=p[from.a][from.i],prep=G.phase==='prep';
  if(from.a==='items'){ // thả đồ vào tướng, tối đa 3 món
    const c=to&&to.a!=='sell'&&to.a!=='items'&&p[to.a][to.i];
    if(u&&c&&u.i in COPY){if(chep(c,u.i))p.items.splice(p.items.indexOf(u),1)}
    else if(u&&c){const got=putItem(c,u.i);if(got>=0){p.items.splice(from.i,1);sfx('up');if(got!==u.i)note('Ghép được '+ITEM[got][1]+'!')}}
    return}
  if(to?.a==='items')return;
  if(!u||!to||(!prep&&(from.a==='slots'||to.a==='slots')))return;
  if(to.a==='sell'){p.items.push(...(u.it||[]).map(i=>({i})));p.gold+=sellPrice(u);p[from.a][from.i]=null;return}
  if(from.a===to.a&&from.i===to.i)return;
  const v=p[to.a][to.i];
  if(!v&&to.a==='slots'&&from.a==='bench'&&field(p).length>=cap(p))return;
  p[from.a][from.i]=v;p[to.a][to.i]=u;
}
function count(f){ // số con khác nhau mỗi tộc nhỏ
  const n=TRAITS.map(t=>new Set(f.filter(u=>t.u.includes(U[u.k].f)).map(u=>u.k)).size);
  if(G)loiAn(n,f);
  if(G?.team.includes('comuon')&&f.some(u=>G.me.slots.includes(u))){const i=flagTrait(n);if(i>=0)n[i]++} // thẻ Cờ mượn, chỉ đội mình
  return n;
}
const tiers=f=>({...Object.fromEntries(count(f).map((n,i)=>[TRAITS[i].k,TRAITS[i].need.filter(x=>n>=x).length])),
  soai:Math.max(0,...f.filter(u=>U[u.k].f==='daituong').map(u=>u.s))}); // soai = số sao của Đại tướng
const traitsOf=k=>TRAITS.filter(t=>t.u.includes(U[k].f));
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const canLock=()=>tiers(field(G.me)).trieudinh>=2; // khoá cột: Triều đình mốc 4
const COIN=5,LUCK=6,THE=7,HOANG=8,COIN_GOLD=10; // 0-4: vai, 5: xu, 6: may mắn lượt sau, 7: thẻ, 8: ô hoang (Điềm lành)
// [số đường lính, số đường xu, số đường may mắn, %]
const ODDS=[[0,0,0,24],[1,0,0,42],[2,0,0,8],[0,1,0,9],[0,0,1,8],[0,0,0,7,1],[0,0,0,1,2],[1,0,0,1,1]]; // phần tử 5: số đường thẻ
function roll(p,old,dau){ // dau: lượt miễn phí đầu vòng
  const O=oddsKN();let x=R(O.reduce((n,r)=>n+r[3],0)),k=0;while(x>=O[k][3])x-=O[k++][3];
  if(k===0&&(p.luck||p.miss>=2))k=1; // may mắn hoặc trượt 2 lượt: chắc trúng
  if(k===0&&dau&&G.kn==='vanmay')k=1;
  p.boost=p.luck;p.luck=false; // lượt được may mắn: lính ra theo bậc của máy cấp kế tiếp
  p.miss=k?0:(p.miss||0)+1;
  const[units,coins,lucks,,cards=0,dos=0]=O[k];let g;
  for(let n=0;n<100000;n++){ // đường hiếm (2 đường) cần nhiều lần thử mới ra đúng
    g=[...Array(9)].map((_,i)=>old&&G.lock===i%3?old[i]:(v=>v===8?DO:v)(R(G.kn==='khodo'?9:8)));
    const w=lines(g),m=w.filter(l=>l.r===COIN).length,q=w.filter(l=>l.r===LUCK).length,h=w.filter(l=>l.r===THE).length,d=w.filter(l=>l.r===DO).length;
    if(m===coins&&q===lucks&&h===cards&&d===dos&&w.length-m-q-h-d===units)break;
  }
  if(dau&&tiers(field(p)).diemlanh){const o=[0,1,2,3,4,5,6,7,8].filter(i=>!(old&&G.lock===i%3));g[o[R(o.length)]]=HOANG}
  return g;
}
function lines(g){ // đường 3 ô giống nhau: {i:ô, r:biểu tượng, key}
  return LINES.map((l,n)=>{const v=l.map(i=>g[i]).filter(x=>x!==HOANG),r=v[0];return v.every(x=>x===r)?{i:l,r,key:n+'.'+r}:null}).filter(Boolean);
}
const lvRa=(p,boost)=>Math.min(RATE.length-1,p.lv+(boost?1:0)+(coLoi(p,'maythan')?1:0)); // cấp dùng để bốc bậc lính
const giaNang=p=>Math.max(0,Math.round(COST[p.lv]*(coLoi(p,'thoquen')?.75:1))-G.disc);
// lãi: Lãi kép = cứ 8 vàng +1, trần cao thêm 3 (cộng được với kỳ ngộ Lãi khủng)
const laiMoi=p=>coLoi(p,'laikep')?8:10,laiTranCua=p=>laiTran()+(coLoi(p,'laikep')?3:0),tienLai=p=>Math.min(laiTranCua(p),p.gold/laiMoi(p)|0);
function award(p,wins){ // đường lính: 1 lính (bậc theo cấp máy) +1 vàng; đường xu: +COIN_GOLD
  const take=c=>p.slots?give(c):(add(p,c),c);
  const lv=lvRa(p,p.boost);
  const got=wins.map(w=>{if(w.r===THE)return{card:true};if(w.r===DO){const i=R(4);knDo(p,i);return{item:i}}if(w.r===COIN){p.gold+=vangXu();return{coin:true}}if(w.r===LUCK){p.luck=true;if(!p.slots)return{luck:true};G.luckAt=performance.now();return{luck:true}}p.gold++;const c=cell(lv,w.r,p.toc),ra=take(c);if(G.kn==='songsinh'&&p.sinh!==G.round){p.sinh=G.round;take(c)}return ra});
  // có đường thẻ: 3 chọn 1, mỗi đường trúng thêm thì thêm 1 lựa chọn (tạo sau khi lính đã vào hàng chờ)
  if(p.slots&&wins.some(w=>w.r===THE))G.pick=offer(Math.min(5,2+wins.length),lv);
  return got;
}
const shift=(g,col)=>{const n=g.slice();for(let y=0;y<3;y++)n[y*3+col]=g[((y+2)%3)*3+col];return n}; // đẩy cột xuống 1 ô
function botSpin(p,i){p.grid=roll(p,undefined,!i);award(p,lines(p.grid))}

function start(){
  anim=null;fx=[];drag=null;meterHtml=invHtml='';hpRows=new Map();$('meter').innerHTML='';$('card').hidden=true;G={meter:[],hist:{},round:0,me:{name:'Bạn',toc:null,hp:100,gold:0,lv:0,units:[],grid:[],slots:Array(9).fill(null),bench:Array(8).fill(null),miss:0,items:[]},born:{},up:{},dmg:{},shake:0,seen:0,gshow:0,intro:0,pend:0,hold:[],lock:-1,...cardState(),bots:[...Array(7)].map((_,i)=>({name:'Máy '+(i+1),toc:R(4),hp:100,gold:0,lv:0,units:[],grid:[]})),};
  G.kn=window.KN_THU||Object.keys(KN)[R(Object.keys(KN).length)];$('kn').innerHTML=`<img src="assets/ui/kyngo/${G.kn}.png" alt="">${KN[G.kn][0]}`;$('giai').hidden=true;$('kngt').hidden=true;
  if(G.kn==='sinhtu')for(const x of[G.me,...G.bots])x.hp=70;
  $('sum').hidden=true;$('pick').hidden=true;$('uno').hidden=true;cardKey='';$('kngt').hidden=true;choMo();show('game');fit();cancelAnimationFrame(loop);last=performance.now();G.phase='chon';G.time=CHON;$('tocgio').textContent=CHON;for(const b of G.bots)b.cho=2+Math.random()*10;tocVe();$('toc').hidden=false;loop=requestAnimationFrame(tick);
}
// vào trận mới chọn tộc: đủ 8 người chọn xong mới bắt đầu; hết 30 giây ai chưa chọn thì ngẫu nhiên
// máy giả vờ nghĩ b.cho giây (b.toc đã bốc sẵn, chỉ chưa lộ)
const CHON=30;
function tocVe(){
  const toi=G.me.toc;
  $('tocds').innerHTML=[G.me,...G.bots].map(x=>{const xong=x===G.me?toi!==null:x.xong;
    return `<div class="${x===G.me?'me':''}"><i>${xong?`<img src="assets/ui/toc_${x.toc}.png" alt="${['Nhân tộc','Thú nhân','Tinh linh','Vong linh'][x.toc]}">`:''}</i><span>${x.name}</span></div>`}).join('');
  for(const b of document.querySelectorAll('[data-toc]')){b.disabled=toi!==null;b.classList.toggle('chon',+b.dataset.toc===toi)}
  $('tocnote').textContent=toi===null?'Hết giờ sẽ chọn ngẫu nhiên':'Đang đợi người khác chọn…';
}
function chonToc(t){if(G?.phase!=='chon'||G.me.toc!==null)return;G.me.toc=t;tocVe()}
function tocTick(now){
  const het=G.time<=0;$('tocgio').textContent=Math.max(0,Math.ceil(G.time));
  if(het&&G.me.toc===null){G.me.toc=R(4);tocVe()}
  for(const b of G.bots)if(!b.xong&&(het||CHON-G.time>=b.cho)){b.xong=true;tocVe()}
  if(G.me.toc===null||!G.bots.every(b=>b.xong))return;
  G.vao??=now+1200; // chừa chút để thấy người cuối chọn gì
  if(now>=G.vao){$('toc').hidden=true;next()}
}
// chuỗi thắng (+) / thua (-) như ĐTCL: 3-4 trận +1 vàng, 5 trận +2, từ 6 trận +3. Đánh quái không tính
const ghiChuoi=(x,thang)=>x.chuoi=thang?Math.max(0,x.chuoi|0)+1:Math.min(0,x.chuoi|0)-1;
const vangChuoi=x=>{const n=Math.abs(x.chuoi|0);return n>=6?3:n>=5?2:n>=3?1:0};
// vàng chắc chắn nhận khi sang vòng r (chưa tính thắng/thua trận): [tên, số]. Dùng cho dòng báo đầu vòng và ô giải thích vàng
function nguonVang(p,r){
  const lai=tienLai(p);
  return[['Lương',10],['Mưa vàng',G.kn==='muavang'?5:0],[G.dbl?'Tiền lãi (Lãi đậm x2)':'Tiền lãi',G.dbl?Math.min(laiTranCua(p)*2,lai*2):lai],
    [`Chuỗi ${p.chuoi>0?'thắng':'thua'}`,vangChuoi(p)],['Heo đất',12*G.pig.filter(x=>x<=r).length],
    ...(p.loi||[]).map(x=>['Lõi '+loiTen(x),loiVangVong(p,x)])].filter(x=>x[1]);
}
function next(){
  const p=G.me;G.round++;thuHoi();G.phase='prep';G.time=PREP;G.sim=null;G.battles=[];$('card').hidden=true;
  const nguon=nguonVang(p,G.round),lai=tienLai(p),them=G.kn==='muavang'?5:0;p.gold+=10+them+(G.dbl?Math.min(laiTranCua(p)*2,lai*2):lai);G.dbl=false;G.flat=99;
  p.gold+=vangChuoi(p);if(nguon.length>1)note(nguon.map(x=>x.join(' ')).join(' + ')+' vàng');G.extra=0;G.pushed=false;
  p.gold+=12*G.pig.filter(r=>r<=G.round).length;G.pig=G.pig.filter(r=>r>G.round);
  G.bots.filter(b=>b.hp>0).forEach(b=>{b.lv=Math.min(LV_MAX,G.round/2|0)});
  knDauVong();loiDauVong();G.prepMax=G.time;
  G.bots.filter(b=>b.hp>0).forEach(b=>{for(let i=0;i<4+(G.round>3)+(G.kn==='thantoc')+loiQuayMay(b);i++)botSpin(b,i)});
  G.free=true;G.spins=0;p.grid=p.grid.map(v=>v===HOANG?R(5):v);autoMerge();const h=G.hold||[];G.hold=[];h.forEach(give);choDauVong();// như TFT: không gặp lại 3 đối thủ gần nhất, những ai còn có thể gặp thì gắn icon kiếm
  const m=pve(G.round);if(m){G.pool=[];G.foe={name:m.name,pve:m,hp:1,units:[]};ui();return}
  const alive=G.bots.filter(b=>b.hp>0);let pool=alive;
  for(let n=3;n>0;n--){pool=alive.filter(b=>!(G.recent||[]).slice(-n).includes(b));if(pool.length)break}
  if(!pool.length)pool=alive;
  G.pool=pool;G.foe=pool[R(pool.length)];G.recent=[...(G.recent||[]),G.foe].slice(-3);ui();
}
function macDo(o,i){const s=ITEM[i][3];o.atk*=1+(s.atk||0);o.as/=1+(s.as||0);o.arm+=s.arm||0;o.mr+=s.arm||0;o.hp*=1+(s.hp||0);
    for(const k of['crit','ls','regen','mp','ramp','thorns'])o[k]+=s[k]||0;o.ward+=s.shield||0}
function mk(u,side,i,T,size){
  const d=U[u.k],[hp,atk,as,arm,mr,range,mana,maxMana]=STATS[d.f],tr=traitsOf(u.k).map(t=>t.k);
  const o={k:u.k,t:u.t,s:u.s,side,slot:i,id:u.id,hp:hp*SAO_MAU[u.s],atk:atk*SAO_CONG[u.s],range,cd:0,as:1/as,arm,mr,mana,maxMana,spd:45,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr,T,items:[...(u.it||[])],stat:{p:0,m:0,taken:0,heal:0},...spot(side,i)};
  if(d.v===2){o.spd=90;if(d.f==='thichkhach'||d.f==='bao')o.hide=2}
  if(d.f==='kysi'){o.spd=130;o.charge=true}
  if(tr.includes('danlang')&&T.danlang){o.hp*=1+[0,.04,.06][T.danlang]*size;if(T.danlang>1)o.atk*=1+.03*size}
  if(T.thongsoai){const s=T.soai||0,b=1+SOAI_CONG[s];o.atk*=b;o.as/=b}
  if(T.trieudinh&&i<3){o.arm+=25;o.mr+=25} // ô 0-2 là hàng đầu
  Object.assign(o,{crit:0,ls:0,regen:0,mp:0,ramp:0,rampT:0,ward:0,thorns:0});
  if(T.thongsoai)o.ward+=SOAI_KHIEN[T.soai||0];
  for(const i of o.items)macDo(o,i);
  if(!side&&!G.q)cardStats(o,u,i);
  if(d.f==='trinhsat')o.ramp+=.08;
  if(d.f==='gaccong')o.thorns+=.2;
  if(d.f==='kiemsi'||d.f==='ho'||d.f==='qua')o.ls+=.15;
  const tt=u.s===2&&TT3[d.f];if(tt){o.hp*=tt[0];o.don=tt[1]}
  o.max=o.hp;return o;
}
// 3 lính Triều đình thẳng hàng trên lưới 3x3 (chỉ số ô)
const formations=slots=>LINES.filter(l=>l.every(i=>slots[i]&&TRAITS[1].u.includes(U[slots[i].k].f)));
const HANG_Y=218,HANG_CACH=38,COT_CACH=56; // lưới 3x3: chừa lề giữa các ô, trùng tâm ô ẩn trên sân
const hangY=r=>HANG_Y+r*HANG_CACH;
const spot=(side,i)=>({x:side?552+(i/3|0)*COT_CACH:440-(i/3|0)*COT_CACH,y:hangY(i%3)});
function mobs({list,loot,gold,m}){
  const out=list.map((f,i)=>{const d=MOB[f],j=list.length===1?1:i;
    return{k:d.k,t:0,s:0,side:1,hp:d.hp*m,max:d.hp*m,atk:d.atk*m,range:d.rg,cd:0,as:d.as,arm:d.arm,mr:d.arm,mana:0,maxMana:0,spd:d.spd,sc:d.sc,h:65*d.sc,n:0,shield:0,stun:0,hide:0,hit:0,age:0,haste:0,hasteT:0,shred:0,tauntT:0,lock:0,mark:0,tr:[],T:{},items:[],stat:{p:0,m:0,taken:0,heal:0},loot:0,dive:f==='chim',x:545+(j/3|0)*65,y:hangY(j%3)}});
  for(let i=0;i<loot;i++)out[out.length-1-i%out.length].loot++;
  for(let i=0;i<gold;i++){const v=out[i%out.length];v.vang=(v.vang||0)+1}
  return out;
}
// đội hình ra trận của một người ở phía side (0 bên trái, 1 bên phải)
function lineup(p,side){
  const f=field(p),T=tiers(f),list=p.slots?p.slots.map((u,i)=>u&&[u,i]).filter(Boolean):f.sort((a,b)=>ranged(a)-ranged(b)).map((u,i)=>[u,i]);
  const team=list.map(([u,i])=>mk(u,side,i,T,list.length));
  thuRaTran(team,p,T);tlRaTran(team,T);vlRaTran(team);
  if(T.trieudinh>2){const slots=Array(9).fill(null);for(const u of team)slots[u.slot]=u;
    for(const u of new Set(formations(slots).flat().map(i=>slots[i])))u.mana=Math.min(u.maxMana,u.mana+30)}
  const top=loiTop(list);for(const o of team){loiChiSo(o,p,T,top)}
  if(T.congbinh>1)team.push(turret(side,p));
  for(const u of team)if(u.ward)addShield(u,u,u.max*u.ward);
  return team;
}
/* ---- Trận giữa các máy: đánh thật bằng cùng bộ máy trận; chủ sân là a (bên trái), b sang đánh ---- */
function inBattle(B,run){ // mượn tạm G.sim, fx... cho trận của máy rồi trả lại
  const keep=[G.sim,G.el,G.ot,fx,G.shake];G.sim=B.sim;G.el=B.el;G.ot=B.ot;fx=B.fx;G.q=true;
  run();
  B.el=G.el;B.ot=G.ot;B.fx=fx;[G.sim,G.el,G.ot,fx,G.shake]=keep;G.q=false;
}
function pairBots(){
  G.battles=[];if(G.foe.pve)return;
  const alive=G.bots.filter(b=>b.hp>0),rest=alive.filter(b=>b!==G.foe).sort(()=>Math.random()-.5),pairs=[];
  for(let i=0;i+1<rest.length;i+=2)pairs.push([rest[i],rest[i+1],false]);
  if(rest.length%2){const a=rest.at(-1),others=alive.filter(b=>b!==a);if(others.length)pairs.push([a,others[R(others.length)],true])} // lẻ: đấu bản sao
  for(const[a,b,ghost]of pairs){const B={a,b,ghost,sim:[],fx:[],el:0,ot:0,intro:1.4,done:false};inBattle(B,()=>{B.sim=G.sim=[a,b].flatMap(lineup)});G.battles.push(B)}
}
function runBattle(B,dt){
  B.fx=B.fx.filter(f=>performance.now()-f.t<f.d);
  if(B.done)return;
  if(B.intro>0){B.intro-=dt;return}
  inBattle(B,()=>step(dt));
  const alive=s=>B.sim.filter(u=>pheGoc(u)===s&&u.hp>0),sum=s=>alive(s).reduce((n,u)=>n+u.hp,0);
  if(B.el<40&&alive(0).length&&alive(1).length)return;
  B.done=true;for(const u of B.sim)traPhe(u);const w=sum(0)>=sum(1)?0:1,loser=w?B.a:B.b;
  if(!(B.ghost&&loser===B.b))loser.hp=Math.max(0,loser.hp-dmgOf(G.round,alive(w).filter(u=>!u.summon).length)); // bản sao thua không mất máu
  ghiChuoi(loser,false);const thang=loser===B.a?B.b:B.a;if(!(B.ghost&&thang===B.b))ghiChuoi(thang,true);
  side();
}
const finishBattles=()=>{for(const B of G.battles||[])for(B.intro=0;!B.done;)runBattle(B,.05)};
function fight(){
  $('tienhoa')?.remove();
  loiHetGio();choHetGio();unoHetGio();settle();
  autoFill();if(G.view!==G.foe)G.view=null;$('card').hidden=true; // vào trận thì về nhà, trừ khi đang ở nhà đối thủ sắp đánh
  G.bounty=0;G.phase='fight';G.time=40;G.el=0;G.ot=0;G.intro=G.foe.pve?1.1:1.4;
  G.sim=(G.foe.pve?[G.me]:[G.me,G.foe]).flatMap(lineup);
  pairBots();
  if(G.foe.pve)G.sim.push(...mobs(G.foe.pve));
  G.meter=G.sim.slice();
  ui();
}
// hiệu ứng ảnh động cắt từ pixelfx (MIT, assets/fx): [số khung, rộng, cao, tâm x, tâm y] mỗi khung
const FXA={no:[10,183,148,99,105],khoi:[12,84,75,39,64],lensao:[12,154,136,77,113],thuong:[12,77,83,35,79],phaohoa:[20,198,93,99,80],
  chieu:[10,164,145,82,120],set:[14,178,174,89,146],cot:[16,192,224,96,204],dia:[14,242,158,121,115],bung:[18,301,270,154,238],sang:[12,110,110,55,55],chem:[10,183,101,79,82],dam:[10,119,96,13,81],xien:[8,142,71,8,58],datnut:[10,242,145,121,102]};
for(const n in FXA){const i=new Image();i.src='assets/fx/'+n+'.png';FXA[n].im=i}
// khiên (tools/khien_fx.mjs, từ pixelfx): khien.png 4 hàng nứt x 12 khung xoay; vokhien.png 13 khung vỡ
const KHIEN=new Image(),VOKHIEN=new Image();KHIEN.src='assets/fx/khien.png';VOKHIEN.src='assets/fx/vokhien.png';
function veKhien(g,u,x,y,now){ // còn >75% lành, >50% nứt nhẹ, >25% nứt nhiều, còn lại sắp vỡ
  if(!ok(KHIEN))return;const con=u.shield/(u.kDinh||u.shield),muc=con>.75?0:con>.5?1:con>.25?2:3;
  g.save();g.imageSmoothingEnabled=false;g.globalAlpha=.9;g.drawImage(KHIEN,((now/200|0)+(u.slot|0))%12*88,muc*84,88,84,x-44,y-68,88,84);g.restore();
}
const anh=(n,x,y,z,d,t=performance.now(),lat=false)=>fx.push({k:'anh',n,x,y,z,d,t,lat});
for(const f in typeof SHEET4!=='undefined'?SHEET4:{}){const i=new Image();i.src='assets/units/sheet4/'+f+'_vfx.png';FXA['v_'+f]=[4,192,192,96,SHEET4[f].vy];FXA['v_'+f].im=i}
// VFX hàng 4: đặt ở chân w (loại mọc từ đất) hoặc giữa người w; size = bề ngang trên sân
function vfx(f,w,size,d=650,tre=0,lat=false){if(S4(f))anh('v_'+f,w.x,SHEET4[f].vy>96?w.y+5:w.y-17,size/192,d,performance.now()+tre,lat)}
// bị động vừa phát huy: diễn hàng kỹ năng (chỉ để nhìn, không đổi lối chơi)
function khoe(u,f,w,size,lat){if(!S4(f))return;u.sk=SK;u.atkT=0;vfx(f,w,size,600,0,lat)}
const SK=.55;
// kỹ năng chủ động: [đặt ở đâu, cỡ, thời gian, trễ]
const CAST_VFX={daituong:['foe',120,900,150],linhnemda:['foe',70,600,240],phaothu:['dong',100,800,220],thichkhach:['foe',75,600,80],
  linhkhien:['self',150,800,150],vebinhbua:['self',130,700,200],kysi:['self',95,900,100],linhco:['self',130,800,150],
  sutu:['foe',120,900,150],khino:['foe',70,600,200],daibang:['foe',100,800,150],bao:['foe',75,600,80],lon:['foe',90,700,120],khidot:['self',110,700,200],voi:['self',120,900,120],thanlan:['foe',110,900,150],hac:['self',90,800,100],
  trang:['foe',130,800,150],nemqua:['foe',80,700,240],nuhoang:['self',110,1000,100],buom:['self',70,600,80],hsday:['foe',75,900,100],
  bongvuong:['self',80,800,100],thanhnu:['self',90,800,150],hacho:['self',100,800,100],holy:['self',120,900,120],vunu:['self',100,800,120],mauthan:['self',120,900,120],
  reu:['self',110,800,200],thancay:['self',130,900,200],nhaccong:['self',100,900,100]};
// kỹ năng cận chiến: [ảnh, lùi về phía người đánh, thời gian]
const CHIEU_FX={slash:['chem',0,450],stab:['dam',24,450],thrust:['xien',30,400]};
const NONG=['#ffe27a','#ff9a3a','#ff5a4a']; // nổ màu lửa thì dùng ảnh, màu khác giữ kiểu cũ
const add_fx=(k,d,o)=>{
  if(k==='puff')return anh('khoi',o.x,o.y+12,.5,650,o.t);
  if(k==='boom'&&o.r>=18&&NONG.includes(o.c))return anh('no',o.x,o.y+8,o.r>30?1:.5,600,o.t);
  fx.push({k,d,t:performance.now(),...o});
};
const cut=()=>1-Math.min(.7,.1*G.ot); // tử chiến làm yếu hồi máu, khiên
function heal(src,v,n){const got=Math.min(n*cut()*(v.chay>0?.5:1),v.max-v.hp);if(got<=0||v.hp<=0)return;v.hp+=got;src.stat.heal+=got}
function addShield(src,v,n){n*=cut();v.shield+=n;v.kDinh=v.shield;(v.shieldBy||(v.shieldBy=[])).push({src,n})}
// đòn đánh thường gây phép; còn lại là vật lý. NGUON_PHEP: phần phép ngoài đòn đánh thường, ghi trên thẻ tướng
const danhPhep=f=>f==='mucsu'||f==='thaythuoc'||f in DANH6||TL_PHEP.includes(f)||VL_PHEP.includes(f);
const NGUON_PHEP={casau:['Độc'],xanu:['Độc'],gaccong:['Phản đòn'],rong:['Đòn lan'],phaothu:['Biển lửa ★★★'],bongvuong:['Bóng nổ'],thancay:['Rễ trói ★★★']};
const chuLoai=f=>{const ph=t=>`<span class="ph">${t}</span>`;
  return`<p>Đánh thường: ${danhPhep(f)?ph('Phép'):'<span class="vl">Vật lý</span>'}${NGUON_PHEP[f]?` · ${NGUON_PHEP[f].join(', ')}: ${ph('Phép')}`:''}</p>`};
const ST_CHI=1.5; // chí mạng gây 150% sát thương
const pt=x=>String(Math.round(x*1000)/10).replace('.',',')+'%'; // 0.015 -> 1,5%
function damage(a,v,raw,type='p'){ // loại: p vật lý (trừ giáp), m phép (trừ kháng phép)
  if(v.hp<=0)return 0;
  let def=type==='m'?v.mr:v.arm*(1-v.shred)*(1-(a.xg||0));
  let dmg=raw*100/(100+Math.max(0,def))*(1+.1*G.ot); // tử chiến: cộng dồn mỗi giây
  if(a.range>50&&(U[v.k].f==='gaccong'||U[v.k].f==='trau')){dmg*=.7;if(!v.shut){v.shut=true;khoe(v,U[v.k].f,v,80)}}
  if(v.mark>0&&v.markBy===a.side)dmg*=1.2;
  dmg*=vlThu(a,v);
  if(a.yeu>0)dmg*=.5; // mất bóng
  if(v.ga>0)dmg*=2; // đang là gà
  if(v.noi?.hp>0){dmg/=2;return chiu(a,v.noi,dmg,type)+chiu(a,v,dmg,type)} // nối dây: chia đôi
  return chiu(a,v,dmg,type);
}
function chiu(a,v,dmg,type){ // nhận sát thương đã trừ giáp
  if(v.hp<=0||v.battu>0)return 0; // bất tử (★★★ Đại tướng)
  const block=Math.min(v.shield,dmg);v.shield-=block;
  if(block>0&&v.shield<=0){add_fx('vokhien',650,{u:v});if(!G.q)sfx('hit')} // khiên vỡ
  let b=block;while(b>0&&v.shieldBy?.length){const sh=v.shieldBy[0],t=Math.min(b,sh.n);sh.n-=t;b-=t;sh.src.stat.heal+=t;if(sh.n<=0)v.shieldBy.shift()} // khiên đỡ được tính cho người tạo
  const done=block+Math.min(dmg-block,v.hp);v.hp-=dmg-block;v.hit=.12;
  a.stat[type]+=done;v.stat.taken+=done;
  if(a.ls)heal(a,a,done*a.ls);
  if(v.tr.includes('thanhdien')&&v.T.thanhdien){
    if(!v.vowed&&v.hp>0&&v.hp<v.max/2){v.vowed=true;addShield(v,v,v.max*(v.T.thanhdien>1?.35:.25));v.blast=v.T.thanhdien>1;add_fx('shield',600,{u:v})}
    else if(v.blast&&v.shield<=0){v.blast=false;add_fx('boom',450,{x:v.x,y:v.y-14,r:46,c:'#ffe27a'});
      for(const w of foesOf(v))if(Math.abs(w.x-v.x)<70&&Math.abs(w.y-v.y)<40)damage(v,w,150*sao(v),'m')}
  }
  if(v.maxMana&&v.lock<=0&&!(v.cam>0))v.mana=Math.min(v.maxMana,v.mana+Math.min(12,dmg/v.max*70)); // bị đánh cũng hồi mana
  if(v.hp<=0&&v.unno)unoVo(v);
  if(v.hp<=0&&v.revive){const hs=v.revive===true?.3:v.revive;v.revive=false;v.hp=v.max*hs;add_fx('shield',600,{u:v})}
  if(v.hp<=0&&!v.dead&&!m6Nga(a,v)){v.dead=true;m6Ha(a,v);vlHa(a,v);thuHa(a,v);unoRang(a,v);
    for(const s of G.sim)if(s.hp>0&&s.side===a.side&&s.side!==v.side&&U[s.k].f==='soitute'){khoe(s,'soitute',s,80);for(const w of G.sim)if(w.side===s.side&&w.hp>0)heal(s,w,flat(s,90))}
    if(!G.q&&v.mark>0&&v.markBy===0&&(G.bounty||0)<2&&R(100)<35){G.bounty=(G.bounty||0)+1;G.me.gold++;add_fx('text',900,{x:v.x,y:v.y-34,c:'#ffd35c',s:'Thưởng +1 vàng'})}sfx('die');add_fx('puff',450,{x:v.x,y:v.y-12,c:RARE[v.t][1]});
    if(v.vang){G.me.gold+=v.vang;add_fx('text',1400,{x:v.x,y:v.y-44,c:'#ffd35c',s:'+'+v.vang+' vàng'})}
    for(let n=0;n<(v.loot||0);n++){const i=R(4);G.me.items.push({i});add_fx('text',1400,{x:v.x,y:v.y-28-n*14,c:'#7dfcff',s:'+ '+ITEM[i][1]})}}
  return done;
}
const foesOf=u=>G.sim.filter(w=>(u.me>0?w.side===u.side&&w!==u:w.side!==u.side)&&w.hp>0); // bị mê hoặc: đồng đội thành địch
/* ---- Ô ẩn phủ cả sân kiểu Đấu Trường Chân Lý: mỗi ô một lính, đi từng ô, hết chỗ thì đứng đợi ---- */
const VONG=21,coVong=()=>VONG; // mọi vòng cùng cỡ (bằng tướng 3 sao)
const O_X=272,O_Y=218,O_RONG=COT_CACH,O_CAO=HANG_CACH/2,O_COT=9,O_HANG=5;
const oX=i=>O_X+(i%O_COT)*O_RONG,oY=i=>O_Y+(i/O_COT|0)*O_CAO;
const coO=w=>w.hp>0&&!w.jump&&!w.cuoi&&!(w.tung>0); // đang bay, đang cưỡi thì không giữ ô
const kep=(v,n)=>Math.max(0,Math.min(n-1,Math.round(v)));
const oGan=(x,y)=>kep((y-O_Y)/O_CAO,O_HANG)*O_COT+kep((x-O_X)/O_RONG,O_COT);
const banO=(u,i,S)=>S.some(w=>w!==u&&coO(w)&&w.o===i);
function datO(u,S){ // lính mới ra sân, hoặc vừa bị chiêu dời đi: nhận ô trống gần nhất
  if(!coO(u)){u.o=null;return}
  if(u.o!=null&&u.x===u.gx&&u.y===u.gy&&!banO(u,u.o,S))return; // hồi sinh mà ô đã có người thì đổi ô
  u.o=null;let tot=1e9;
  for(let i=0;i<O_COT*O_HANG;i++){const d=Math.hypot(oX(i)-u.x,(oY(i)-u.y)*2);if(d<tot&&!banO(u,i,S)){tot=d;u.o=i}}
  u.gx=u.x;u.gy=u.y;
}
function diToiO(u,dt){ // lướt về tâm ô đang giữ; true nếu còn đang đi
  if(u.o==null||u.unno)return false; // ụ pháo giữ ô nhưng không trượt về tâm ô
  const dx=oX(u.o)-u.x,dy=oY(u.o)-u.y,d=Math.hypot(dx,dy);
  if(d<.01)return false;
  if(u.root>0&&u.spd>0)return false;
  const b=(u.spd||999)*dt;
  if(d<=b){u.x=oX(u.o);u.y=oY(u.o)}else{u.x+=dx/d*b;u.y+=dy/d*b}
  u.gx=u.x;u.gy=u.y;u.walk=u.spd>0;return d>b;
}
// cận chiến: địch ở ô kề (kể cả chéo); đánh xa: trong tầm theo chiều ngang
const choX=w=>w.o!=null?oX(w.o):w.x,choY=w=>w.o!=null?oY(w.o):w.y; // tính theo ô đang giữ, kể cả khi còn đang bước
const toiTam=(u,w,x,y)=>u.range>50?Math.abs(w.x-x)<=u.range:Math.abs(choX(w)-x)<=O_RONG*1.25&&Math.abs(choY(w)-y)<=O_CAO*1.25;
// khi chọn chỗ đứng: ưu tiên đối mặt (cùng hàng), rồi tới chéo, cuối cùng mới trên/dưới
const leTuThe=(u,foes,x,y)=>u.range>50?0:Math.min(...foes.filter(w=>toiTam(u,w,x,y)).map(w=>Math.abs(choY(w)-y)<1?0:Math.abs(choX(w)-x)>1?.5:1.5));
function chonO(u,foes,S){ // giữ ô kế tiếp trên đường ngắn nhất tới chỗ đánh được; hết đường thì tiến sát nhất có thể rồi đợi
  const dau=u.o,truoc=Array(O_COT*O_HANG).fill(-1),hang=[dau];truoc[dau]=dau;
  const xa=i=>Math.min(...foes.map(w=>Math.hypot(w.x-oX(i),(w.y-oY(i))*2)));
  let dich=dau,gan=xa(dau),diem=1e9;const buoc=Array(O_COT*O_HANG).fill(0);
  for(let k=0;k<hang.length;k++){
    const i=hang[k],c=i%O_COT,r=i/O_COT|0;
    if(k)buoc[i]=buoc[truoc[i]]+1;
    if(buoc[i]>=diem)break;
    if(k&&foes.some(w=>toiTam(u,w,oX(i),oY(i)))){const p=buoc[i]+leTuThe(u,foes,oX(i),oY(i));if(p<diem){diem=p;dich=i}}
    else if(diem===1e9){const d=xa(i);if(d<gan-1){gan=d;dich=i}}
    for(const[dc,dr]of[[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1]]){
      const cc=c+dc,rr=r+dr,j=rr*O_COT+cc;if(cc<0||cc>=O_COT||rr<0||rr>=O_HANG||truoc[j]>=0||banO(u,j,S))continue;truoc[j]=i;hang.push(j)}
  }
  if(dich===dau)return;
  while(truoc[dich]!==dau)dich=truoc[dich];
  u.o=dich;
}
function cast(u,e){
  const k=chieuCua(u),dir=Math.sign(e.x-u.x)||(u.side?-1:1);
  u.mana=0;u.lock=1;u.cd=u.as;u.hide=0;u.lunge=.2;u.aim=dir;u.casting=.5;u.sk=SK;u.atkT=0;
  const f=U[u.k].f,moi=S4(f); // có hình mới: VFX của sheet thay hiệu ứng cũ (giữ đạn bay, khiên, dấu buff)
  const c={allies:G.sim.filter(w=>w.side===u.side&&w.hp>0),foes:foesOf(u),
    hit:(w,n,type)=>damage(u,w,n*phep(u),type),
    heal:(a,n)=>{heal(u,a,n);if(moi)vfx(f,a,60,700,120);else add_fx('heal',600,{x:a.x,y:a.y-16})},
    shield:(a,n)=>{addShield(u,a,n);add_fx('shield',600,{u:a})},
    stun:(w,t)=>w.stun=Math.max(w.stun,t),
    gold:w=>{if(u.side===0&&!G.q){G.me.gold++;add_fx('text',800,{x:w.x,y:w.y-30,c:'#ffd35c',s:'+1 vàng'})}},
    fx:(kind,w,o={})=>{if(moi&&(kind==='stab'||kind==='boom'))return;const a=CHIEU_FX[kind];if(a)anh(a[0],w.x-a[1]*dir,w.y,.5,a[2],undefined,dir<0);
      else if(kind==='boom'&&(o.c==='#d9a85c'||o.c==='#cfe6ff'))anh('datnut',w.x,w.y,.5,700);
      else if(kind==='buff')add_fx('buff',500,{x:w.x,y:w.y-16});else add_fx(kind,kind==='boom'?350:260,{x:w.x,y:w.y-16,dir,r:18,...o})},
    anh:(n,w,z,d,tre=0)=>(!moi||n==='sang'&&w!==u)&&anh(n,w.x,w.y+4,z,d,performance.now()+tre),
    shot:(kind,w,col)=>add_fx(kind,260,{x:u.x,y:u.y-16,X:w.x,Y:w.y-16,dir,c:col})};
  sfx('up');
  anh('chieu',u.x,u.y+4,.5,600); // vòng mana lúc tung chiêu
  const hiem=U[u.k].t>2; // Huyền thoại, Truyền thuyết: rung sân, tên chiêu theo màu bậc
  if(hiem){G.shake=performance.now();buzz(U[u.k].t>3?60:30)}
  add_fx('text',hiem?1500:900,{x:u.x,y:u.y-(48+u.s*4),c:hiem?RARE[U[u.k].t][1]:'#8fd0ff',s:hiem?k.n.toUpperCase()+'!':k.n,to:hiem&&u.s>0});
  if(hiem&&u.s>0)add_fx('boom',350,{x:u.x,y:u.y-10,r:u.s>1?46:30,c:RARE[U[u.k].t][1]}); // ★★, ★★★: nổ sáng quanh tướng
  k.cast(u,e,c);
  const v=moi&&CAST_VFX[f];
  if(v){const[noi,size,d,tre]=v,t=noi==='self'?u:noi==='dong'?c.foes.slice().sort((a,b)=>near(c.foes,b,60).length-near(c.foes,a,60).length)[0]:f==='thichkhach'?weakest(c.foes.filter(w=>Math.abs(w.x-u.x)<20),1)[0]||e:e;vfx(f,t,size,d,tre,dir<0)}
}
function attack(u,e){
  const f=U[u.k].f,v=U[u.k].v,dir=Math.sign(e.x-u.x)||(u.side?-1:1);
  const thu=U[u.k].toc===1,don=TL_DON[f];u.tg=e;
  const at={x:u.x,y:u.y-16,X:e.x,Y:e.y-16,dir},on={x:e.x,y:e.y-16,dir};
  let dmg=u.atk*(u.first?2:1);u.first=false;u.n++;u.cd=u.as/(1+(u.hasteT>0?u.haste:0)+(u.rampT||0)+.1*G.ot);
  if(u.ramp)u.rampT=Math.min(1,u.rampT+u.ramp);u.hide=0;
  u.lunge=.2;u.aim=dir;u.atkT=u.atkD=Math.min(.4,u.cd*.9);
  if(u.ramp&&f==='trinhsat'&&u.rampT>=1&&!u.maxRamp){u.maxRamp=true;khoe(u,f,e,65,dir<0)}
  sfx(u.range>50?'shot':'hit');
  if(u.charge){u.charge=false;u.spd=45;dmg*=2;e.stun=1;add_fx('boom',300,{...on,r:20,c:'#cfe6ff'})}
  // hiệu ứng đánh
  if(DANH6[f])add_fx('bolt',220,{...at,c:DANH6[f]});
  else if(don)add_fx(don[0],don[0]==='stone'?260:220,{...at,c:don[1]});
  else if(thu&&u.range>50)add_fx(f==='khino'||f==='casau'||f==='xanu'?'arrow':'bolt',220,{...at,c:f==='xanu'||f==='casau'?'#9dff6a':'#ffe27a'});
  else if(u.unno){} // ụ pháo tự vẽ đạn trong unoDanh
  else if(f==='cungthu'||f==='linhno')add_fx('arrow',200,{...at,c:f==='linhno'?'#9fe8ff':'#e8c58a'});
  else if(f==='linhnemda')add_fx('stone',260,at);
  else if(f==='phaothu')add_fx('ball',260,at);
  else if(f==='mucsu'||f==='thaythuoc')add_fx('bolt',220,{...at,c:f==='mucsu'?'#ffe27a':'#8dff9a'});
  else if(f==='linhgiao'||f==='danbinh'||f==='kysi')add_fx('thrust',180,on);
  else if(v===2)add_fx('stab',180,on);
  else if(f==='linhkhien'||f==='gaccong'||f==='vebinhbua'||f==='linhco')add_fx('bash',220,on);
  else if(f==='rong')add_fx('ball',260,{...at,y:u.y-30,c:'#ff9a3a'});
  else add_fx('slash',220,{...on,r:f==='daituong'||f==='gau'?24:17,c:f==='daituong'?'#ffe27a':'#e8f4ff'});
  if(u.tr.includes('danhthue')&&u.T.danhthue){e.mark=4;e.markBy=u.side}
  if(u.crit&&R(100)<u.crit*100){dmg*=ST_CHI;add_fx('bash',220,{x:e.x,y:e.y-26})}
  // nội tại của lính bị động
  if(f==='danbinh')dmg*=1+.08*G.sim.filter(w=>w!==u&&w.side===u.side&&w.hp>0&&w.tr.includes('danlang')).length;
  if(f==='danbinh'&&u.n===1&&dmg>u.atk)khoe(u,f,u,65);
  if(f==='kiemsi'&&u.hp<u.max/2&&!u.rage){u.rage=true;khoe(u,f,u,75,dir<0)}
  if(f==='kiemsi'&&u.hp<u.max/2)dmg*=1.4;
  if(f==='linhno'){const truoc=e.shred;e.shred=Math.min(.4,e.shred+.08);if(truoc<.4&&e.shred>=.4)khoe(u,f,e,70,dir<0)}
  if(f==='linhgiao'&&u.n%3===0){dmg*=1.8;khoe(u,f,{x:u.x+65*dir,y:u.y},120,dir<0);
    for(const w of foesOf(u))if((w.x-e.x)*dir>=0&&Math.abs(w.x-e.x)<100&&Math.abs(w.y-e.y)<30){if(!S4(f))anh('xien',w.x-30*dir,w.y,.5,400,undefined,dir<0);if(w!==e)damage(u,w,dmg)}}
  if(f==='cungthu'&&u.n%4===0){dmg*=1.2;khoe(u,f,{x:u.x+55*dir,y:u.y},95,dir<0);const t=foesOf(u).filter(w=>w!==e).sort((a,b)=>Math.abs(a.x-u.x)-Math.abs(b.x-u.x));
    for(let i=0;i<2;i++){const w=t[i]||e;add_fx('arrow',220,{x:u.x,y:u.y-16,X:w.x,Y:w.y-16,dir,c:'#ffe27a'});damage(u,w,dmg)}}
  // Thú nhân: nội tại
  if(f==='linhcau'&&G.sim.some(w=>w!==u&&w.side===u.side&&w.hp>0&&w.tg===e)){dmg*=1.25;if(u.n%4===0)khoe(u,f,u,65)}
  if(f==='ho'){dmg*=1+.6*(1-u.hp/u.max);if(u.hp<u.max/2&&!u.rage){u.rage=true;khoe(u,f,u,75,dir<0)}}
  if(f==='soikiem'&&u.n%3===0){const w=weakest(foesOf(u).filter(w=>w!==e&&Math.abs(w.x-e.x)<80),1)[0]||e;khoe(u,f,w,80,dir<0);damage(u,w,u.atk*1.5)}
  if(f==='casau'&&u.n%4===0){dmg*=1.8;docVao(u,e,flat(u,15),3);khoe(u,f,e,70,dir<0)}
  if(f==='xanu'){docVao(u,e,flat(u,6),3,5);if(u.n%5===0)khoe(u,f,e,70,dir<0)}
  if(f==='cao'&&u.n===1){addShield(u,u,u.max*.25);khoe(u,f,u,70,dir<0)}
  if(f==='qua'&&u.n%5===0)khoe(u,f,e,65,dir<0);
  dmg=tlDanh(u,e,dmg);
  if(dmg>0)dmg=vlDanh(u,e,dmg);
  dmg*=u.don||1;
  const alive=e.hp>0;
  const done=dmg<0?0:u.unno?(unoDanh(u,e,dmg),0):damage(u,e,dmg,danhPhep(f)?'m':'p');
  if(dmg>0)tlSauDanh(u,e,dmg);
  if(f==='daotac'&&alive&&e.hp<=0&&!u.side&&!G.q&&(u.stole||0)<2){u.stole=(u.stole||0)+1;khoe(u,f,e,65);G.me.gold++;add_fx('text',800,{x:e.x,y:e.y-30,c:'#ffd35c',s:'+1 vàng'})}
  if(f==='mucsu'){const a=weakest(G.sim.filter(w=>w.side===u.side&&w.hp>0&&w.hp<w.max),1)[0];
    if(a){heal(u,a,flat(u,35));if(S4(f)){vfx(f,a,48,600);if(u.n%4===0){u.sk=SK;u.atkT=0}}else add_fx('heal',600,{x:a.x,y:a.y-16})}}
  if(e.thorns)damage(e,u,done*e.thorns,'m');
  if(dmg>0&&u.tr.includes('congbinh')&&u.T.congbinh){add_fx('boom',250,{x:e.x,y:e.y-12,r:18,c:'#ff9a3a'});
    for(const w of foesOf(u))if(w!==e&&Math.abs(w.x-e.x)<60&&Math.abs(w.y-e.y)<40)damage(u,w,dmg*.3)}
  if(u.maxMana&&u.lock<=0&&!(u.cam>0))u.mana=Math.min(u.maxMana,u.mana+10+(u.mp||0));
  if(dmg>0&&(f==='rong'||f==='gau')){if(f==='rong')add_fx('boom',350,{x:e.x,y:e.y-12,r:28,c:'#ff9a3a',t:performance.now()+240});
    for(const w of foesOf(u))if(w!==e&&Math.abs(w.x-e.x)<60&&Math.abs(w.y-e.y)<40)damage(u,w,dmg*.6,f==='rong'?'m':'p')}
}
function step(dt){
  const S=G.sim;if(canhBuoc(dt))return;G.el+=dt;
  const ot=G.el>25?1+(G.el-25|0):0; // TỬ CHIẾN từ giây 25: mỗi giây +10% sát thương, tốc đánh; -10% hồi máu, khiên (tối đa -70%)
  if(ot&&!G.ot)add_fx('text',1500,{x:484,y:110,c:'#ff5a4a',s:'TỬ CHIẾN!'});
  G.ot=ot;tlTran(dt);vlTran(dt);m6Tran(dt);henBuoc(dt);
  for(const u of S)datO(u,S);
  for(const u of S){
    if(u.hp<=0)continue;
    u.age+=dt;u.lunge-=dt;u.hit-=dt;u.hide-=dt;u.lock-=dt;u.hasteT-=dt;u.tauntT-=dt;u.casting-=dt;u.mark-=dt;u.sk-=dt;u.atkT-=dt;u.walk=false;u.battu-=dt;u.troi-=dt;
    if(u.tung>0){u.tung-=dt;u.z=u.tung>0?Math.sin(u.tung/u.tungD*Math.PI)*55:0}
    if(u.regen)heal(u,u,u.max*u.regen*dt);
    u.slow-=dt;const dc=u.doc;
    if(dc&&dc.t>0){dc.t-=dt;if((dc.tick-=dt)<=0){dc.tick+=.5;damage(dc.src,u,dc.dps*dc.n*.5,'m')}if(dc.t<=0)dc.n=0;if(u.hp<=0)continue}
    thuBuoc(u,S.filter(v=>v.side!==u.side&&v.hp>0));
    tlBuoc(u,dt);vlBuoc(u,dt);unoBuoc(u,dt);m6Buoc(u,dt);if(u.hp<=0)continue;
    if(u.stun>0){u.stun-=dt;continue}
    const foes=foesOf(u).filter(v=>v.hide<=0);
    if((U[u.k].v===2||u.dive)&&!u.cuoi&&!u.summon&&!u.jumped&&u.age>.5&&foes.length){ // sát thủ: nhảy một phát ra sau lưng con đứng sâu nhất
      const far=foes.slice().sort((a,b)=>(u.side?a.x-b.x:b.x-a.x))[0];
      u.jumped=true;u.jump={t:0,x:u.x,y:u.y,X:far.x+(u.side?-20:20),Y:far.y};add_fx('puff',350,{x:u.x,y:u.y-12,c:'#c9a0ff'});
    }
    if(u.jump){const j=u.jump,q=Math.min(1,(j.t+=dt)/.4);u.x=j.x+(j.X-j.x)*q;u.y=j.y+(j.Y-j.y)*q;u.z=Math.sin(q*Math.PI)*60;
      if(q>=1){u.jump=null;u.z=0;u.cd=0;add_fx('boom',220,{x:u.x,y:u.y-10,r:14,c:'#c9a0ff'})}continue}
    if(!foes.length)continue;
    const ep=!(u.me>0)&&u.tauntT>0&&u.taunt.hp>0?u.taunt:null,muc=ep?[ep]:foes,
      gan=l=>l.sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
    u.cd-=(u.slow>0?dt*.7:dt)*(u.me>0?2:1);
    datO(u,S);
    if(diToiO(u,dt)){const g=gan(muc.slice());if(g.x!==u.x)u.left=g.x<u.x;continue} // đang bước sang ô
    const e=gan(muc.filter(w=>toiTam(u,w,u.x,u.y)));
    if(!e){
      const g=gan(muc.slice());if(g.x!==u.x)u.left=g.x<u.x;
      if(!(u.root>0)&&u.spd>0&&u.o!=null){chonO(u,muc,S);diToiO(u,dt)}
      continue}
    if(e.x!==u.x)u.left=e.x<u.x; // quay mặt về phía mục tiêu
    if(u.maxMana&&u.mana>=u.maxMana&&!(u.cam>0||u.me>0||u.dau))cast(u,e); // đầy mana: tung chiêu
    else if(u.cd<=0)attack(u,e);
  }
  unoGhim(S);
}
// máu mất kiểu TFT: sát thương giai đoạn + 1 mỗi quân thắng còn sống. Vòng 1-3 là giai đoạn 1, sau đó 5 vòng/giai đoạn, kết thúc bằng vòng quái
const STAGE_DMG=[0,1,4,5,7,8,12,150];
const stage=r=>r<=3?1:Math.min(STAGE_DMG.length,2+((r-4)/5|0));
const dmgOf=(r,left)=>STAGE_DMG[stage(r)-1]+Math.ceil(left/2);
// thanh trên kiểu TFT: giai đoạn-vòng + chấm từng vòng (xanh thắng, đỏ thua, thoi = vòng quái)
function stageBar(){
  const r=G.round,first=r<=3,s=first?1:2+((r-4)/5|0),len=first?3:5,start=first?1:4+(s-2)*5;
  const dots=[...Array(len)].map((_,i)=>{const n=start+i,w=G.hist[n];return `<i class="${pve(n)?'pve ':''}${w===true?'win':w===false?'lose':''}${n===r?' now':''}"></i>`}).join('');
  const note=G.foe.pve?G.foe.name:G.phase==='prep'?'Chuẩn bị':G.foe.name;
  $('info').innerHTML=`<b>${s}-${r-start+1}</b><span class="dots">${dots}</span><small>${note}</small>`;
}
function showLoss(n){const e=$('loss');e.textContent='-'+n;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function end(){
  for(const u of G.sim)traPhe(u);
  const alive=s=>G.sim.filter(u=>u.side===s&&u.hp>0),sum=s=>alive(s).reduce((a,u)=>a+u.hp,0);
  const m=G.foe.pve,win=m?!alive(1).length:sum(0)>=sum(1),loser=win?G.foe:G.me;
  const draw0=!G.sim.length;if(!draw0){const up=alive(win?0:1).filter(u=>!u.summon);if(win)G.me.gold+=G.winG;else{G.me.gold+=G.loseG}if(m&&win){G.me.gold+=2;if(G.kn==='khobau')G.me.items.push({i:R(4)});sfx('win')}else{G.lost=!win&&G.noLoss?0:dmgOf(G.round,up.length);G.lostMe=!win;G.hist[G.round]=!!win;G.pend=performance.now()+800;sfx(win?'win':'lose');
    up.forEach((u,i)=>fx.push({k:'orb',t:performance.now()+i*60,d:600,x:mx(u.x),y:u.y-20,c:win?'#b6ff9a':'#ff8a75'}));loser.hp=Math.max(0,loser.hp-G.lost);if(win)G.me.gold+=2}}
  if(!m&&!draw0){ghiChuoi(G.me,win);ghiChuoi(G.foe,!win)}
  // các cặp máy còn lại: so sức mạnh đội hình
  if(m)for(const b of G.bots.filter(b=>b.hp>0))for(let n=0;n<2;n++){const i=R(4);field(b).some(u=>putItem(u,i)>=0)} // máy cũng được đồ, biết ghép
  const ngoc=!m?-1:G.round===13||G.round===23?18:G.round>=28?19:-1; // quái sói, gấu rơi ngọc nhỏ; rồng rơi ngọc lớn
  if(ngoc>=0){if(win){G.me.items.push({i:ngoc});note('+ '+ITEM[ngoc][1])}
    for(const b of G.bots.filter(b=>b.hp>0)){const u=field(b).find(u=>u.t<=COPY[ngoc]);if(u)add(b,u)}}
  for(const u of (G.meter||[]).filter(u=>!u.side)){const t=u.stat.p+u.stat.m;if(t)G.dmg[u.k]=(G.dmg[u.k]||0)+t}
  if(win&&!draw0)anh('phaohoa',484,215,1.5,2200);
  clearBattle();G.phase='result';G.time=2.8;G.text=draw0?'HOÀ':win?'THẮNG':'THUA';if(!G.pend)ui();
}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!G)return;G.time-=dt;
  if(G.phase==='chon'){tocTick(now);loop=requestAnimationFrame(tick);return}
  if(G.phase==='fight'||G.phase==='result')for(const B of G.battles||[])runBattle(B,dt);
  if(G.phase==='prep'&&G.cho){G.time+=dt;choTick(dt)} // đi chợ: đồng hồ chuẩn bị đứng yên
  else if(G.phase==='prep'){if(G.time<=0&&!anim)fight()}
  else if(G.phase==='fight'){if(G.intro>0){G.intro-=dt;G.time+=dt}else{if(G.sim.canh?.t>0)G.time+=dt;step(dt)}if(G.time<=0||[0,1].some(s=>!G.sim.some(u=>pheGoc(u)===s&&u.hp>0)))end()}
  else if(G.phase==='result'&&G.pend&&now>=G.pend){G.pend=0;sfx('die');buzz(80);if(G.lostMe)showLoss(G.lost);ui()}
  else if(G.phase==='result'&&G.time<=0&&!scene()?.waiting){ // đang xem trận máy chưa xong thì đợi
    finishBattles();
    const left=G.bots.filter(b=>b.hp>0).length;
    if(G.me.hp<=0||!left){G.phase='over';G.text=G.me.hp>0?'BẠN VÔ ĐỊCH!':'Bạn hạng '+(left+1)+'/8';ui();summary()}else next()}
  draw(now);drawMachine(now);renderCards();loop=requestAnimationFrame(tick);
}
/* ---- Buff tộc nhỏ Tinh linh nhìn thấy trên sân ---- */
const veRe=(g,x,y)=>bits(g,['....a..a....','..aaa..aaa..','.a.a....a.a.','a..b....b..a'],x,y+3,{a:'#8a5a32',b:'#5a3a22'});
const veNoi=(g,x,y,X,Y,now)=>{pline(g,x,y,X,Y,'#2f7a2a',1);pline(g,x,y-2,X,Y-2,'#8dff6a',1);const q=now/700%1;bits(g,['.a.','aoa','.a.'],x+(X-x)*q,y+(Y-y)*q-1,{a:'#4cc23c',o:'#e8ff9a'})};
function veSuong(g,x,y,now){g.globalAlpha=.42;for(let i=0;i<3;i++){const a=now/600+i*2+x/40;pdisc(g,x-14+i*14+Math.sin(a)*4,y-3+Math.cos(a)*2,7,'#dfe8ff')}g.globalAlpha=1}
function veDay(g,sc){const now=performance.now(),X=u=>sc.flip?975-u.x:u.x;
  if(sc.intro>0)return;
  vlVe(g,sc,X,now);
  for(const u of sc.sim)if(u.noi&&u.hp>0&&u.noi.hp>0&&u.slot<u.noi.slot)veNoi(g,X(u),u.y-12,X(u.noi),u.noi.y-12,now)}
function veTl(g,p,now){ // lúc xếp quân: thấy trước dây sẽ nối và hàng sẽ phủ sương
  const T=tiers(field(p));
  if(T.dayleo)for(const[a,b]of capNoi(p.slots.map((u,slot)=>u&&{f:U[u.k].f,slot}).filter(Boolean),DAY_CAP[T.dayleo])){const A=spot(0,a.slot),B=spot(0,b.slot);veNoi(g,A.x,A.y+5,B.x,B.y+5,now)}
  if(T.suongmu)for(const r of hangSuong(p.slots.map((u,i)=>u?i:-1).filter(i=>i>=0),SUONG_HANG[T.suongmu]))for(const c of[0,1,2]){const s=spot(0,c*3+r);veSuong(g,s.x,s.y+3,now)}
}
/* ---- Sân đấu ---- */
let fx=[],anim=null;
const img=f=>{const i=new Image();i.src='assets/ui/'+f;return i};
const ART={day:img('ic_day.png'),vang:img('ic_vang.png')};
const ok=i=>i.complete&&i.naturalWidth;
const BX=i=>253+i*58,BY=316,BW=55,BH=42;
const PHE_TA='#2f9bff',PHE_DICH='#ff3b30';
function ring(g,x,y,t,w,phe){ // vòng dưới chân: trong trận tô theo phe, ngoài trận theo độ hiếm
  const c=phe||RARE[t][1],o=oval(x,y,w,w*.32);cells(g,2,c+(phe?'66':'40'),o.fill);cells(g,2,'#0009',oval(x,y,w+2,w*.32+2).edge);cells(g,2,c,o.edge);
  if(phe)cells(g,2,c,oval(x,y,w-2,w*.32-2).edge); // viền dày cho dễ thấy
}
// hình ụ nỏ cấp 2..4: chưa có file thì dùng hình cấp 1
const UNO_HINH=[2,3,4].map(c=>{if(typeof Image==='undefined')return null;const i=new Image();i.src='assets/units/quai/unno'+c+'.png';return i});
function sprite(g,k,fr,x,y,z,flip,flash,cap){
  const im=cap&&UNO_HINH[cap-1]?.naturalWidth?UNO_HINH[cap-1]:SPR[k];if(!im||!ok(im))return;
  g.save();g.imageSmoothingEnabled=false;g.translate(x,y);if(flip)g.scale(-1,1);if(flash)g.filter='brightness(2)';
  g.drawImage(im,fr*224,0,224,176,-56*z,-84*z,112*z,88*z);g.restore();
}
const cao=k=>S4(U[k].f)?.h||38; // chiều cao thân (để đặt sao, thanh máu)
// cỡ quân (người dùng chốt 31/12: thu còn 80%, lên sao to ít hơn, bậc cao nhỉnh hơn)
const co=u=>.74+u.s*.05+(u.t>2?(u.t-2)*.04+(u.s?.08:0):0);
const idle=(u,now)=>S4(U[u.k].f)?((now/180|0)+(u.id|0)+(u.slot|0))%4:0;
function frameOf(u,now,run){
  const move=u.walk||run;
  if(u.unno)return u.cd>0&&u.n&&u.as-u.cd<.4?4+Math.min(3,(u.as-u.cd)*10|0):(now/180|0)%4;
  if(!S4(U[u.k].f)){const since=u.as-u.cd;return !move&&u.cd>0&&u.n&&since<.4?4+Math.min(3,since*10|0):move?(now/130|0)%4:0}
  if(u.sk>0)return 8+Math.min(3,(1-u.sk/SK)*4|0);
  if(!move&&u.atkT>0)return 4+Math.min(3,(1-u.atkT/u.atkD)*4|0);
  return move?((now/110|0)+(u.slot|0))%4:idle(u,now);
}
function drawUnit(g,u,x,y,now,label,fit){ // x,y = chân lính; fit: cỡ cố định cho ô hàng chờ
  const z=fit?.68:co(u);
  if(vlVeRieng(g,u,x,y,now))return;
  ring(g,x,y,u.t,fit?14:VONG);vlVeHon(g,u,x,y,now,1);sprite(g,u.k,idle(u,now),x,y,z);vlVeHon(g,u,x,y,now);
  pstars(g,soSao(u),x,y-cao(u.k)*z-2,RARE[u.t][1]);
  (u.it||[]).forEach((i,j)=>itemIcon(g,i,x+12,y-32*z+j*10,12));
  if(label){const n=U[u.k].n;g.font='8px sans-serif';g.lineWidth=2.5;g.strokeStyle='#000';g.strokeText(n,x,y+9);g.fillStyle='#fff';g.fillText(n,x,y+9)}
}
const itemIcon=(g,i,x,y,s)=>{const im=ITIMG[i];if(im&&ok(im))g.drawImage(im,x,y,s,s)};
function drawFx(g,f,q){
  const x=f.x+((f.X??f.x)-f.x)*q,y=f.y+((f.Y??f.y)-f.y)*q,d=f.dir||1;
  const line=(a,b,c,e,col,w=1)=>pline(g,a,b,c,e,col,w);
  g.save();
  if(f.k==='anh'){const[n,w,h,px,py]=FXA[f.n],im=FXA[f.n].im;if(ok(im)){g.imageSmoothingEnabled=false;g.translate(f.x,f.y);if(f.lat)g.scale(-1,1);g.drawImage(im,Math.min(n-1,q*n|0)*w,0,w,h,-px*f.z,-py*f.z,w*f.z,h*f.z)}}
  else if(f.k==='dan'||f.k==='danno')veDan(g,f,q);
  else if(f.k==='mua')veMua(g,f,q);
  else if(f.k==='kho')veO(g,3,Math.min(3,q*4|0),f.x,f.y-30,1.3);
  else if(f.k==='vokhien'){if(ok(VOKHIEN)){g.imageSmoothingEnabled=false;g.drawImage(VOKHIEN,Math.min(12,q*13|0)*112,0,112,104,f.u.x-56,f.u.y-76,112,104)}}
  else if(f.k==='arrow'){line(x-12*d,y,x-2*d,y,f.c);line(x-12*d,y-2,x-10*d,y,'#fff');line(x-12*d,y+2,x-10*d,y,'#fff');
    bits(g,d>0?['a..','aa.','aaa','aa.','a..']:['..a','.aa','aaa','.aa','..a'],x+d,y,{a:'#fff'})}
  else if(f.k==='stone'||f.k==='ball'){const h=y-Math.sin(q*Math.PI)*(f.k==='ball'?10:28);
    if(f.k==='ball')bits(g,['.kkk.','kwkkk','kkkkk','kkkkk','.kkk.'],x,h,{k:'#231a2e',w:'#8a82a0'});
    else bits(g,['.kk.','kwak','kaak','.kk.'],x,h,{k:'#4a4552',w:'#e0dce6',a:'#a49fae'})}
  else if(f.k==='bolt'){cells(g,2,f.c+'66',oval(x-7*d,y,4,3).fill);bits(g,['..a..','.aaa.','aawaa','.aaa.','..a..'],x,y,{a:f.c,w:'#fff'})}
  else{g.globalAlpha=1-q*q;
    if(f.k==='slash'){const a=-1.3+q*1.4,cx=f.x-6*d,A=d>0?a-.7:Math.PI-a-.9;
      parc(g,cx,f.y,f.r,A,A+1.6,f.c,q<.6?3:2);parc(g,cx,f.y,f.r-2,A+.3,A+1.3,'#fff')}
    else if(f.k==='thrust')for(const o of[-4,0,4])line(f.x-(22-18*q)*d,f.y+o,f.x-(4-8*q)*d,f.y+o,'#fff',o?1:2);
    else if(f.k==='stab'){line(f.x-8,f.y-8+q*6,f.x+8,f.y+8-q*6,'#fff');line(f.x+8,f.y-8+q*6,f.x-8,f.y+8-q*6,'#ff8a75')}
    else if(f.k==='bash')for(let i=0;i<6;i++){const a=i*1.05,r=4+q*11;line(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,f.x+Math.cos(a)*(r+5),f.y+Math.sin(a)*(r+5),'#ffe27a')}
    else if(f.k==='mua')for(let i=0;i<28;i++){const ax=285+(i*97)%400,ay=90+q*170+(i*53)%70;line(ax-5,ay-16,ax,ay,'#ffe27a',2)}
    else if(f.k==='boom'){const r=f.r*(.3+q*.7); // lõi sáng + tia lửa văng
      pdisc(g,f.x,f.y,r,f.c);pdisc(g,f.x,f.y,r*.65*(1-q*.6),'#ffe9a0');if(q<.6)pdisc(g,f.x,f.y,f.r*.35*(1-q),'#fff');
      for(let i=0;i<8;i++){const a=i*Math.PI/4+.3;bits(g,SPARK,f.x+Math.cos(a)*(r+5),f.y+Math.sin(a)*(r+5),{a:f.c,o:'#fff'})}}
    else if(f.k==='heal')for(const[a,b]of[[-9,4],[2,-6],[10,5]])bits(g,['.kkk.','kkgkk','kgwgk','kkgkk','.kkk.'],f.x+a,f.y+b-q*18,{k:'#14401c',g:'#7dff8a',w:'#e8ffe8'});
    else if(f.k==='buff')for(const a of[-10,0,10])bits(g,['..k..','.kak.','kaaak','kkakk','.kkk.'],f.x+a,f.y+4-q*22,{k:'#123a66',a:'#8fd0ff'});
    else if(f.k==='shield'){const o=oval(f.u.x,f.u.y-18,18,23);cells(g,2,'#ffe27a30',o.fill);cells(g,2,'#ffe27a',o.edge);
      parc(g,f.u.x,f.u.y-18,14,3.5,4.4,'#fff')}
  }
  g.restore();
}
function draw(now){
  const g=$('cv').getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,800,360);
  g.textAlign='center';
  const sk=now-G.shake;if(G.shake&&sk<450)g.translate(Math.sin(sk/18)*6*(1-sk/450),Math.cos(sk/23)*4*(1-sk/450));
  const p=G.me,held=drag&&p[drag.from.a][drag.from.i],sc=scene();
  demVe(); // icon bánh răng, thịt
  // hàng chờ
  (G.view?[...Array(BENCH).keys()].map((i,_,a,l=viewBench())=>l[i]):p.bench).forEach((u,i)=>{const x=BX(i);khung9(g,'lom',x,BY,BW,BH,4);
    if(u){g.fillStyle=RARE[u.t][1];g.fillRect(x+6,BY+BH-6,BW-12,2)} // vạch màu = độ hiếm
    if(!u||u===held)return;
    const q=G.born[u.id]?Math.max(0,Math.min(1,(now-G.born[u.id])/350)):1;
    pop(g,u,x+BW/2,BY+BH-15,now,()=>drawUnit(g,u,x+BW/2,BY+BH-15-(1-q)*(1-q)*50,now,true,true))});
  if(G.view&&!sc)viewTeam().forEach((u,i)=>{const{x,y}=spot(0,i);drawUnit(g,u,x,y,now)});
  else if(!sc){ // chuẩn bị: các ô đứng trên sân
    for(let i=0;i<9;i++){const{x,y}=spot(0,i),u=p.slots[i];
      g.strokeStyle=drag?'#ffd35c':'#0004';g.lineWidth=1;g.strokeRect(x-26,y-24,52,33);
      if(!u||u===held)continue;pop(g,u,x,y,now,()=>drawUnit(g,u,x,y,now))}
    veTl(g,p,now);
    for(const l of tiers(field(p)).trieudinh>2?formations(p.slots):[]){const a=spot(0,l[0]),b=spot(0,l[2]);const step=now/400%1;cells(g,2,'#8fd0ff',lineCells(a.x,a.y,b.x,b.y,2).filter((c,i)=>((i>>2)/5+1-step)%1<.6))}
  }else{veDay(g,sc);veSen(g,sc,now);for(const u of sc.sim.filter(u=>u.hp>0).sort((a,b)=>a.y-b.y)){
    let ux=sc.flip?975-u.x:u.x,run=false,face=!!(u.left??u.side)!==sc.flip;
    if(sc.intro>0&&sc.away>=0){ // đầu trận: phe khách chạy sang sân chủ nhà
      const k=Math.min(1,(1.4-sc.intro)/1.1);
      if(u.side===sc.away&&k<1){const from=sc.flip&&!u.side?u.x:ux+420;face=from>ux;ux=from+(ux-from)*k;run=true}
    }
    const z=u.unno?unoCo_(u.cap):u.sc||co(u)+(u.to||0),fr=frameOf(u,now,run),
      nhun=(u.walk||run)&&S4(U[u.k].f)?Math.abs(Math.sin(now/95+(u.slot|0)))*4:0; // đi = idle nhún
    ring(g,ux,u.y,u.t,coVong(u),u.side!==sc.green?PHE_DICH:PHE_TA);
    const dx=u.lunge>0?Math.sin(u.lunge/.2*Math.PI)*11*u.aim*(sc.flip?-1:1):0; // chồm về phía mục tiêu
    if(u.re||u.troi>0)veRe(g,ux,u.y);
    if(u.battu>0)pring(g,ux,u.y-16,18,22,'#ffe27a');
    if(u.bongToi)for(let i=0;i<3;i++){const p=(now/700+i/3)%1;pring(g,ux,u.y-p*36,18*(1-p)+6,6*(1-p)+2,'#8a4ad8')}
    if(u.goc!=null)bits(g,['.a.a.','aaaaa','.aaa.','..a..'],ux,u.y-52,{a:'#ff6ac8'});
    if(u.t>2&&u.s>0&&!u.summon)for(let i=0;i<(u.s>1?3:1);i++){const p=(now/900+i/3)%1;pring(g,ux,u.y,16+p*(u.s>1?20:10),6+p*(u.s>1?8:4),'#ffe27a')} // hào quang ★★, ★★★: vàng cho khỏi lẫn màu phe
    g.globalAlpha=u.hide>0&&!u.cuoi?.35:1;
    if(U[u.k].f==='cothu')sprite(g,u.k,u.age<.6?u.age/.15|0:4+(u.age*5|0)%4,ux,u.y+3,z,false,u.hit>0); // mọc lên rồi đung đưa
    else if(u.ga>0)veGa(g,ux,u.y-(u.z||0),now);
    else if(u.bongToi)veTuThan(g,u,u.k,fr,ux+dx,u.y-(u.z||0)-nhun,z,face,now);
    else if(u.bong)spriteToi(g,u.k,fr,ux+dx,u.y-(u.z||0)-nhun,z,face,.72);
    else sprite(g,u.k,fr,ux+dx,u.y-(u.z||0)-nhun,z,face,u.hit>0,u.cap);g.globalAlpha=1;
    if(u.me>0)bits(g,['.a.a.','aaaaa','.aaa.','..a..'],ux,u.y-52,{a:'#ff6ac8'});
    if(u.shield>=1)veKhien(g,u,ux,u.y-(u.z||0),now);
    veUnoTren(g,u,ux,u.y,now);
    if(u.T.suong?.includes(hangCua(u)))veSuong(g,ux,u.y,now);
    const top=u.y-(u.h||(cao(u.k)+2)*z)-4;
    const bx=Math.round(ux/2)*2-12,by=Math.round(top/2)*2,bar=(y,h,v,col,hi)=>{g.fillStyle='#140b1c';g.fillRect(bx+2,y-2,20,h+4);g.fillRect(bx,y,24,h);
      g.fillStyle='#3a2b45';g.fillRect(bx+2,y,20,h);const w=Math.ceil(10*Math.max(0,Math.min(1,v)))*2;g.fillStyle=col;g.fillRect(bx+2,y,w,h);if(h>2){g.fillStyle=hi;g.fillRect(bx+2,y,w,2)}};
    const red=u.side!==sc.green;bar(by,4,u.hp/u.max,red?'#e8403a':'#4cc23c',red?'#ff8a75':'#b6ff9a');
    if(u.maxMana)bar(by+6,2,u.mana/u.maxMana,'#4aa8ff','#4aa8ff'); // vẽ sau thanh máu để không bị đè
    if(u.casting>0)pring(g,ux,u.y,26*(1-u.casting),9*(1-u.casting),'#8fd0ff');
    if(u.shield>=1)bar(by-6,4,u.shield/(u.kDinh||u.shield),'#9fe8ff','#fff'); // thanh khiên riêng trên thanh máu, vơi dần tới lúc vỡ
    for(let i=0;i<(u.mam||0);i++)bits(g,['.a.','aoa','.a.'],ux-6+i*6,top-9,{a:'#4cc23c',o:'#e8ff9a'}); // mầm đang cắm
    if(u.mark>0)bits(g,DOWN,ux,top-10,{k:'#3a0c0c',o:'#ff5a4a'});
    if(u.stun>0)for(let i=0;i<3;i++){const a=now/150+i*2.1;bits(g,SPARK,ux+Math.cos(a)*10,top-7+Math.sin(a)*3,{a:'#ffe27a',o:'#fff'})}
    if(!u.sc||u.summon)pstars(g,u.unno?u.cap+1:soSao(u),ux,top-(u.shield>=1?11:5),u.unno?UNO_MAU[u.cap]:RARE[u.t][1]); // quái không có sao; có khiên thì sao nhích lên cho khỏi đè
  }}
  renderInv();veChan(now);
  fx=fx.filter(f=>now-f.t<f.d);
  for(const f of sc&&!sc.mine?[...sc.fx,...fx.filter(f=>f.note)]:fx){const q=(now-f.t)/f.d,w=!!sc?.flip;if(q<0||(G.view&&!sc&&!f.note))continue;
    if(f.k!=='coin'&&f.k!=='text'&&f.k!=='orb'){g.save();if(w){g.translate(975,0);g.scale(-1,1)}drawFx(g,f,q);g.restore()}
    if(f.k==='orb')for(let n=3;n>=0;n--){const t=Math.max(0,q-n*.05),e=t*t,ox=f.x+(760-f.x)*e,oy=f.y+(60-f.y)*e-Math.sin(t*Math.PI)*40; // đuôi nhỏ dần
      if(n)pdisc(g,ox,oy,4-n,f.c);else bits(g,['...a...','..aaa..','.aawaa.','aawwwaa','.aawaa.','..aaa..','...a...'],ox,oy,{a:f.c,w:'#fff'})}
    if(f.k==='coin'&&ok(ART.vang)){const e=q*q;g.drawImage(ART.vang,f.x+(268-f.x)*e-8,f.y+(16-f.y)*e-8-Math.sin(q*Math.PI)*30,16,16)}
    if(f.k==='text'){g.globalAlpha=Math.min(1,3-3*q);g.font=f.to?'bold 24px sans-serif':'bold 13px sans-serif';g.lineWidth=3;g.strokeStyle='#000';const tx=f.note?f.x:mx(f.x);g.strokeText(f.s,tx,f.y-q*22);g.fillStyle=f.c;g.fillText(f.s,tx,f.y-q*22);g.globalAlpha=1}
  }
  if(sc?.sim){veBay(g,sc.sim,sc.flip);veCanh(g,sc.sim)}
  if(G.phase==='fight'&&G.intro>0&&(!sc||sc.mine)){panel(g,330,94,310,56);ptext(g,'Bạn  VS  '+G.foe.name,485,130,13)}
  // vàng chạy dần, xu bay về ví
  if(p.gold>G.seen)for(let j=0;j<Math.min(6,p.gold-G.seen);j++)fx.push({k:'coin',t:now+j*60,d:550,x:420+R(100),y:150+R(50)});
  G.seen=p.gold;G.gshow+=(p.gold-G.gshow)*.15;if(Math.abs(p.gold-G.gshow)<.5)G.gshow=p.gold;$('gold').textContent=Math.round(G.gshow);$('lai').textContent=tienLai(p)?'Lãi +'+tienLai(p):'';
  if((G.phase==='result'||G.phase==='over')&&(!sc||sc.mine))ptext(g,G.text,484,134,G.text.length>8?14:22);
  // lớp trên cùng: vùng bán + con đang kéo
  const t=$('top').getContext('2d');t.setTransform(2,0,0,2,0,0);t.clearRect(0,0,800,360);t.textAlign='center';
  if(held&&drag.from.a==='items'){
    itemIcon(t,held.i,drag.x-16,drag.y-16,32);
    t.font='bold 12px sans-serif';t.lineWidth=3;t.strokeStyle='#000';const j=invAt(drag),other=j>=0?G.me.items[j]:(a=>a&&a.a!=='items'&&G.me[a.a][a.i])(hit(drag)),
      r=!other||other===held?-1:j>=0?combine(held.i,other.i):(other.it||[]).map(x=>combine(x,held.i)).find(x=>x>=0)??-1;
    const s=r>=0?'Ghép: '+ITEM[r][1]:held.i in COPY&&j<0&&other?(other.t<=COPY[held.i]?'Sao chép '+U[other.k].n:'Bậc quá cao'):ITEM[held.i][1];t.strokeText(s,drag.x,drag.y-22);t.fillStyle='#fff';t.fillText(s,drag.x,drag.y-22);
  }else if(held){
    t.fillStyle=drag.x<250?'rgba(190,30,30,.92)':'rgba(120,20,20,.8)';t.fillRect(8,8,234,344);
    t.strokeStyle='#ffd35c';t.lineWidth=2;t.strokeRect(8,8,234,344);
    t.fillStyle='#fff';t.font='bold 18px sans-serif';t.fillText('Thả vào đây để bán',125,170);
    t.fillStyle='#ffd35c';t.fillText('+'+sellPrice(held)+' vàng',125,198);
    drawUnit(t,held,drag.x,drag.y+6,now,true);
  }
  stageBar();
  if(now-meterAt>300){meterAt=now;renderMeter()}
  const prep=G.phase==='prep',left=Math.max(0,G.time);
  $('tfill').style.width=(prep?left/(G.prepMax||PREP)*100:0)+'%';
  $('time').classList.toggle('lock',prep&&left<=5);
  if(G.phase==='result')G.lock=-1;
  const ot=G.phase==='fight'&&G.ot;
  $('time').classList.toggle('ot',!!ot);
  $('ttext').textContent=ot?'TỬ CHIẾN · sát thương, tốc đánh +'+G.ot*10+'%':!prep?'':left<=LOCK?'Khoá máy · '+Math.ceil(left)+'s':benchFull()?'Hàng chờ đầy, bán bớt lính! · '+Math.ceil(left)+'s':Math.ceil(left)+'s';
  
}

// loé sáng khi lên sao, viền nhấp nháy khi đã có 2 con giống nhau
function pop(g,u,x,y,now,paint){
  if(u.s<2&&owned().filter(v=>same(u,v)).length===canGom(u)-1){g.globalAlpha=.5+.5*Math.sin(now/130);pring(g,x,y,24,8,'#7dfcff');g.globalAlpha=1}
  const q=(now-(G.up[u.id]||-1e9))/700;if(q>=1)return paint();
  if(u.fxUp!==G.up[u.id]){u.fxUp=G.up[u.id];anh('lensao',x,y+4,.5,1100)} // vừa lên sao
  g.save();g.globalAlpha=.7*(1-q);pdisc(g,x,y-20,15+q*30,'#ffe27a');g.globalAlpha=1;
  const z=1+.5*Math.sin(Math.max(0,q)*Math.PI);g.translate(x,y);g.scale(z,z);g.translate(-x,-y);paint();g.restore();
}
function summary(){
  const p=G.me,best=Object.entries(G.dmg).sort((a,b)=>b[1]-a[1])[0];
  const team=field(p).map(u=>U[u.k].n+' '+'★'.repeat(soSao(u))).join(', ')||'Không có';
  $('sum').innerHTML=`<h2>${G.text}</h2><p>Trụ được ${G.round} vòng</p><p>Đội hình: ${team}</p><p>Gây sát thương nhất: ${best?U[best[0]].n+' ('+Math.round(best[1])+')':'Không có'}</p><button id="again">Về sảnh</button>`;
  $('sum').hidden=false;$('again').onclick=$('quit').onclick;
}


/* ---- Kéo thả ---- */
let drag=null;
const stagePos=e=>{const b=$('game').getBoundingClientRect();return{x:(e.clientX-b.left)*800/b.width,y:(e.clientY-b.top)*360/b.height}};
// ô kho đồ dưới ngón tay (khớp #inv trong index.html), ngoài kho thì -1
const invAt=({x,y})=>x>=9&&x<241&&y>=249&&y<353?Math.floor((y-249)/106*3)*6+Math.floor((x-9)/234*6):-1;
function hit({x,y}){
  if(y>=BY-4){const i=Math.floor((x-253+1.5)/58);if(i>=0&&i<BENCH)return{a:'bench',i}}
  for(let i=0;i<9;i++){const s=spot(0,i);if(Math.abs(x-s.x)<=27&&y>=s.y-27&&y<s.y+7)return{a:'slots',i}}
  return null;
}
$('game').addEventListener('pointerdown',e=>{
  if(!G||drag||e.target.closest('button,#mc,#card,#hps,#buff,#meter,#inv,#pick,#visit'))return;
  const at=stagePos(e),from=hit(at);$('card').hidden=true;
  const sc=scene();
  if(G.view&&!(sc&&from?.a!=='bench')){ // đang xem nhà người khác: chỉ chạm lính (sân, hàng chờ) để xem chỉ số, không kéo được
    const u=from?.a==='bench'?viewBench()[from.i]:viewTeam().find((u,i)=>{const s=spot(0,i);return Math.abs(at.x-s.x)<=27&&at.y>=s.y-30&&at.y<s.y+8});
    if(u)unitCard(u);return}
  if(sc&&from?.a!=='bench'&&from?.a!=='items'){ // đang đánh: chạm lính trên sân để xem
    const u=sc.sim.filter(u=>u.hp>0&&Math.abs(at.x-mx(u.x))<18&&at.y>u.y-40&&at.y<u.y+8).sort((a,b)=>b.y-a.y)[0];
    if(u)unitCard(u,u);return}
  if(!from||!G.me[from.a][from.i]||(from.a==='slots'&&G.phase!=='prep'))return;
  drag={from,id:e.pointerId,unit:G.me[from.a][from.i],start:at,...at};$('game').setPointerCapture(e.pointerId);
});
$('game').addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)Object.assign(drag,stagePos(e))});
$('game').addEventListener('pointerup',e=>{
  if(!G||!drag||e.pointerId!==drag.id)return;
  const at=stagePos(e),d=drag;drag=null;
  if(G.me[d.from.a][d.from.i]!==d.unit)return;
  if(Math.hypot(at.x-d.start.x,at.y-d.start.y)<6){
    if(d.from.a!=='items')return unitCard(d.unit);
    return openCard(itemInfo(d.unit.i),258,240)} // chạm món đồ: chỉ xem thông tin, công thức
  if(d.from.a==='items'){const j=invAt(at);if(j>=0){mixItems(d.unit,G.me.items[j]);return ui()}}
  const to=at.x<250?{a:'sell'}:hit(at);
  if(!G.view)move(d.from,to);ui(); // đang ở nhà người khác thì không thả đồ lên lính của mình (đang bị ẩn)
});
$('game').addEventListener('pointercancel',()=>drag=null);

/* ---- Máy quay: toạ độ theo ảnh gốc khung_may (1254x1254) ---- */
const CX=[265,523,775],CY=[397,652,904],CW=232,CH=228,ARROW_Y=1080,MS=.215,STOP=[800,1100,1400],WIN_MS=900,PUSH_MS=260;
// khung máy + cần gạc theo cấp (p.lv 0..9); thiếu ảnh thì dùng cấp gần nhất bên dưới
const SKIN=[...Array(LV_MAX+1).keys()].map(l=>{const s=l?'_'+(l+1):'';return{may:img('khung_may'+s+'.png'),can:img('can_gat'+s+'.png'),de:img('de_gat'+s+'.png')}});
const skin=(k,lv)=>{for(let l=lv;l>=0;l--)if(ok(SKIN[l][k]))return{im:SKIN[l][k],l}};
const free=()=>G.phase==='prep'&&!anim;
const locked=()=>G.phase!=='prep'||G.time<=LOCK; // khoá quay và đẩy
const canRoll=()=>free()&&!locked()&&!G.pick&&!G.loiPick&&!G.unoPick&&!G.cho; // đang có bảng thẻ thì chọn xong mới quay tiếp
const benchFull=()=>!G.me.bench.includes(null);
// giá quay: lượt đầu vòng miễn phí, sau đó 3, 4, 5... mỗi lần quay đắt thêm 1; qua vòng mới tính lại
const SPIN_BASE=3,SPIN_STEP=1;
const spinCost=()=>G.free||G.quayLoi||G.tickets?0:SPIN_BASE+SPIN_STEP*Math.min(G.spins,G.flat);
const canSpin=()=>canRoll()&&!benchFull()&&G.me.gold>=spinCost();
// ô cột 3 đang chờ: hai cột đầu đã giống nhau trên một đường
const PATHS=[[0,1,2],[3,4,5],[6,7,8],[0,4,8],[6,4,2]]; // đường chạy từ cột trái sang phải
const waiting=g=>PATHS.filter(l=>g[l[0]]===g[l[1]]);
let AC=null;
let lastSfx={};
function sfx(n){if(G?.q)return; // âm trong trận, chặn lặp quá dày
  const t=performance.now();if(t-(lastSfx[n]||0)<110)return;lastSfx[n]=t;
  if(n==='hit')beep(170,.05,.035,0,'sawtooth');
  if(n==='shot')beep(720,.04,.02,0,'triangle');
  if(n==='die')beep(90,.18,.05,0,'sine');
  if(n==='up'){beep(1319,.12,.07,0,'sine');beep(1760,.25,.07,.09,'sine')}
  if(n==='win')[523,659,784,1047,1319].forEach((f,i)=>beep(f,.18,.06,i*.1));
  if(n==='lose')[392,330,262,196].forEach((f,i)=>beep(f,.24,.06,i*.14,'triangle'));
}
function beep(f,d=.06,v=.05,delay=0,type='square'){
  try{AC=AC||new AudioContext();AC.resume();const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+delay;
    o.type=type;o.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(a);a.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}
}
function pull(){
  if(!G||!canSpin())return;
  const dau=G.free;if(G.free)G.free=false;else if(G.quayLoi)G.quayLoi--;else if(G.tickets)G.tickets--;else{G.me.gold-=spinCost();G.spins++}
  const old=G.me.grid,held=[0,1,2].map(c=>old.length>0&&G.lock===c&&canLock()),grid=roll(G.me,held.includes(true)?old:null,dau);
  anim={k:'spin',lucky:G.me.boost,t:performance.now(),old,grid,held,wins:lines(grid),paid:false};
  const wait=R(100)<40?waiting(grid):[];anim.wait=wait;anim.stop=[STOP[0],STOP[1],STOP[2]+(wait.length?900:0)];if(G.kn==='thantoc')anim.stop=anim.stop.map(t=>t/2);anim.done=[...held];anim.tick=0; // hồi hộp chỉ thỉnh thoảng, đỡ tốn giờ chuẩn bị
  G.me.grid=grid;buzz(30);beep(180,.12,.08);ui();
}
function push(col){
  if(!canRoll()||benchFull()||G.pushed||!G.me.grid.length)return;
  const old=G.me.grid,grid=shift(old,col),wins=lines(grid).filter(w=>w.i[1]-w.i[0]!==3); // đường dọc chỉ xoay vòng nên không tính
  G.me.boost=false;if(G.extra)G.extra--;else G.pushed=true;anim={k:'push',t:performance.now(),col,old,grid,wins,paid:false};
  G.me.grid=grid;ui();
}
function payout(now){
  anim.paid=true;anim.pt=now;
  if(!anim.wins.length){if(anim.wait?.length)beep(140,.3,.08,0,'sawtooth');return}
  [523,659,784,1047].forEach((f,i)=>beep(f,.16,.07,i*.09));
  const got=award(G.me,anim.wins);
  got.forEach((c,i)=>{
    if(c.item!==undefined){fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:'#7dfcff',s:'+ '+ITEM[c.item][1]});return}
    if(c.coin){
      fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:'#ffd35c',s:'+ '+vangXu()+' vàng'});
      for(let j=0;j<8;j++)fx.push({k:'coin',t:now+i*200+j*70,d:600,x:300+R(60),y:130+R(60)});return}
    if(c.luck){fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:'#7dff6a',s:'May mắn cho lượt quay sau!'});return}
    if(c.card)return;
    if(c.id)G.born[c.id]=now+i*90;
    fx.push({k:'text',t:now+i*200,d:1100,x:484,y:100+(i%4)*19,c:RARE[c.t][1],s:'+ '+U[c.k].n+' · '+RARE[c.t][0]+(c.sold?'  · hết chỗ, bán +'+c.sold:c.held?'  · chờ ghép sau trận':'  (+1 vàng)')})});
  buzz([40,40,60]);ui();
}
const ICON=['can','xa','sat','do','ho'].map(n=>img('icon_'+n+'.png'));ICON[COIN]=ART.vang;ICON[LUCK]=img('icon_mayman.png');ICON[THE]=img('icon_the.png');ICON[HOANG]=img('icon_hoang.png');
const DO_ICON=ITEM.slice(0,4).map(i=>{const m=new Image();m.src='assets/items/'+i[0]+'.png';return m});
const sym=(g,v,x,y)=>{const im=v===DO?DO_ICON[performance.now()/350%4|0]:ICON[v];if(im&&ok(im))g.drawImage(im,x-90,y-90,180,180)};
function luckFx(g,now,burst){
  g.save();g.beginPath();g.rect(40,25,1220,1140);g.clip();
  pframe(g,50,40,1200,1110,'rgba(125,255,106,'+(.45+.3*Math.sin(now/160))+')',2,10);
  if(burst){g.fillStyle='rgba(235,255,200,'+(.6*burst*Math.abs(Math.sin((1-burst)*Math.PI*3)))+')';g.fillRect(40,25,1220,1140)}
  const im=ICON[LUCK];
  if(ok(im))for(let n=0;n<14;n++){
    const size=70+n%3*18,y=(now*(.28+n%4*.05)+n*397)%1300-100,x=90+(n*367)%1080+Math.sin(now/300+n)*25;
    g.globalAlpha=.85;g.drawImage(im,x,y,size,size);
  }
  g.restore();
}
function drawMachine(now){
  const g=$('mc').getContext('2d'),k=MS*3;
  // may mắn: chớp + rung lúc trúng, icon rơi đến khi quay xong lượt may mắn
  const lucky=G.me.luck||(anim&&anim.lucky&&!anim.paid),lt=now-(G.luckAt||0),burst=lucky&&lt<900?1-lt/900:0;
  g.setTransform(k,0,0,k,-40*k,-25*k);g.clearRect(40,25,1220,1140);g.textAlign='center';
  g.save();if(burst)g.translate(Math.sin(now/18)*22*burst,Math.cos(now/23)*16*burst);
  const may=skin('may',G.me.lv),can=skin('can',G.me.lv),de=skin('de',G.me.lv);
  if(may)g.drawImage(may.im,may.l?0:40,may.l?0:25); // ảnh cấp 1 đã cắt sát, cấp 2..6 đủ khung 1254
  const a=anim,el=a?now-a.t:0,dur=a?(a.k==='spin'?a.stop[2]+120:PUSH_MS):0;
  const tense=a&&a.k==='spin'&&a.wait.length&&el>a.stop[1]&&el<a.stop[2];
  if(a&&a.k==='spin'){
    for(let c=0;c<3;c++)if(!a.done[c]&&el>=a.stop[c]){a.done[c]=true;a.thud=now;beep(110+c*30,.1,.12,0,'triangle');buzz(25)}
    if(el<a.stop[2]&&now>a.tick){const p=Math.max(0,(el-a.stop[1])/(a.stop[2]-a.stop[1]));a.tick=now+(tense?90+p*170:80);beep(tense?500+p*700:320,.035,tense?.06:.025)}
  }
  const thud=a&&a.thud?Math.max(0,1-(now-a.thud)/140):0;if(thud)g.translate(0,Math.sin(thud*Math.PI*2)*12);
  for(let col=0;col<3;col++){
    g.save();g.beginPath();g.rect(CX[col]-CW/2,CY[0]-CH/2,CW,CY[2]-CY[0]+CH);g.clip();
    const grid=G.me.grid;
    if(a&&a.k==='spin'&&!a.held[col]&&el<a.stop[col]+120){
      const q=Math.min(1,el/a.stop[col]),total=14+col*4+(col===2&&a.wait.length?8:0);
      let pos=(1-q*(2-q))*total; // số ô còn phải chạy
      if(el>a.stop[col])pos=-Math.sin((el-a.stop[col])/120*Math.PI)*.12; // nảy khi dừng
      const base=Math.floor(pos);
      for(let y=-2;y<4;y++){const j=y+base; // j = hàng trên dải cuộn
        const v=j>=0&&j<3?grid[j*3+col]:j>=total&&j<total+3&&a.old.length?a.old[(j-total)*3+col]:((j*3+col*2)%8+8)%8;
        const sy=CY[0]+(j-pos)*254;
        if(q<.6){g.globalAlpha=.3;sym(g,v,CX[col],sy-70);g.globalAlpha=1} // vệt mờ khi quay nhanh
        sym(g,v,CX[col],sy)}
    }else if(a&&a.k==='push'&&a.col===col){
      const q=Math.min(1,el/PUSH_MS);
      for(let y=-1;y<3;y++)sym(g,a.old[((y+3)%3)*3+col],CX[col],CY[0]+(y+q)*254);
    }else for(let y=0;y<3;y++){
      const i=y*3+col,win=a&&a.paid&&a.wins.some(w=>w.i.includes(i));
      if(win){g.fillStyle='rgba(255,211,92,'+(.3+.3*Math.sin(now/80))+')';g.fillRect(CX[col]-CW/2+10,CY[y]-CH/2+10,CW-20,CH-20)}
      sym(g,grid[i],CX[col],CY[y]-(win?Math.abs(Math.sin(now/110))*14:0));
    }
    if(G.lock===col&&canLock())pframe(g,CX[col]-CW/2,CY[0]-CH/2,CW,CY[2]-CY[0]+CH,'#ffd35c',2,10);
    g.restore();
  }
  if(tense){const p=.5+.5*Math.sin(now/70);
    pframe(g,CX[2]-CW/2,CY[0]-CH/2,CW,CY[2]-CY[0]+CH,'rgba(255,90,60,'+(.5+.5*p)+')',2,10);
    for(const l of a.wait)for(const j of l)pframe(g,CX[j%3]-CW/2+10,CY[j/3|0]-CH/2+10,CW-20,CH-20,'#ffd35c',p>.5?2:1,10)}
  if(a&&!a.paid&&el>=dur)payout(now);
  if(a&&a.paid&&a.wins.length){const q=(now-a.pt)/WIN_MS;if(q<1){
    for(const w of a.wins)for(const i of w.i)for(let n=0;n<10;n++){const r=40+q*(150+n%3*60),t=n*.63+i;
      g.fillStyle=n%2?'#ffd35c':'#fff';const z=22*(1-q);g.fillRect(CX[i%3]+Math.cos(t)*r-z/2,CY[i/3|0]+Math.sin(t)*r-z/2,z,z)}
    g.fillStyle='rgba(255,240,180,'+.45*Math.max(0,1-q*3)+')';g.fillRect(40,25,1220,1140)}}
  if(a&&a.paid){
    for(const w of a.wins){const p=i=>[CX[i%3],CY[i/3|0]],ends=[...p(w.i[0]),...p(w.i[2])];
      pline(g,...ends,'#3a2008',3,10);pline(g,...ends,'#ffd35c',1,10);for(const i of w.i)bits(g,['.o.','owo','.o.'],...p(i),{o:'#ffd35c',w:'#fff'},10)}
    if(now-a.pt>(a.wins.length?WIN_MS:80)){anim=null;ui()}
  }
  // mũi tên đẩy cột
  if(ok(ART.day))for(let c=0;c<3;c++){
    const on=canRoll()&&!benchFull()&&!G.pushed&&G.me.grid.length;g.globalAlpha=on?1:.35;
    g.drawImage(ART.day,CX[c]-60,ARROW_Y-60+(on?Math.sin(now/200)*8:0),120,120);g.globalAlpha=1}
  // cần gạc: kéo xuống rồi bật lại
  const t=a&&a.k==='spin'?el:9999,
    q=t<180?t/180:t<420?1:t<760?1-(t-420)/340:0,
    over=t>760&&t<960?Math.sin((t-760)/200*Math.PI)*.08:0,
    sy=1-1.65*q*q+over,PY=765;
  const arm=()=>{if(!can)return;g.save();g.translate(1160,PY);g.scale(1+q*.18,sy);g.drawImage(can.im,2-can.im.width/2,395-PY);g.restore()};
  if(sy>0)arm();
  if(de)g.drawImage(de.im,1025,640);
  if(sy<=0)arm();
  // giá quay
  const full=benchFull(),chon=!!(G.pick||G.loiPick||G.unoPick),shut=locked()||chon||full,label=G.phase==='over'?'':locked()?'KHOÁ':chon?'CHỌN':full?'ĐẦY':G.free||G.quayLoi||G.tickets?'FREE':String(spinCost());
  g.font='bold 62px sans-serif';g.lineWidth=12;g.strokeStyle='#000';g.fillStyle=canSpin()?'#ffd35c':'#999';
  const lx=G.free||G.quayLoi||G.tickets||shut?1125:1100;g.strokeText(label,lx,1010);g.fillText(label,lx,1010);
  if(+label&&ok(ART.vang))g.drawImage(ART.vang,1130,955,70,70);
  g.restore();
  // vừa nâng cấp máy: loé sáng + tia vàng
  const uq=(now-(G.upAt??-1e4))/700;
  if(uq>=0&&uq<1){g.fillStyle='rgba(255,240,180,'+.6*(1-uq)*(1-uq)+')';g.fillRect(40,25,1220,1140);
    for(let n=0;n<36;n++){const r=150+uq*(330+n%4*60),t=n*.7,z=34*(1-uq);g.fillStyle=n%2?'#ffd35c':'#fff';g.fillRect(523+Math.cos(t)*r-z/2,652+Math.sin(t)*r-z/2,z,z)}}
  if(lucky)luckFx(g,now,burst);
}
function ui(){
  unoVe();
  if(G.view&&G.view.hp<=0)G.view=null;
  $('visit').hidden=!G.view;$('meter').hidden=!!G.view&&G.view!==G.foe;
  if(G.view)$('visit').innerHTML=`${G.sim?'Xem':'Nhà'} ${G.view.name}${field(G.view).length?'':' (chưa có quân)'} · <b>Về nhà</b>`;
  const p=G.me,f=field(p),c=count(G.view?field(G.view):f),price=p.lv<LV_MAX?giaNang(p):0,prep=G.phase==='prep',over=G.phase==='over';
  $('up').innerHTML=p.lv<LV_MAX?`<b>${p.lv+1}▲<i>${p.lv+2}</i></b><span><img src="assets/ui/ic_vang.png" alt="vàng">${price}</span><small>NÂNG MÁY</small>`:`<b>${p.lv+1}</b><small>MAX</small>`;
  $('up').disabled=!prep||!!anim||p.lv>=LV_MAX||p.gold<price;
  $('up').classList.toggle('ready',!$('up').disabled);
  $('up').hidden=over;
  $('hp').textContent=p.hp;
  $('cnt').textContent='Quân '+f.length+'/'+cap(p);
  $('buff').innerHTML=c.map((n,i)=>({n,i,t:TRAITS[i].need.filter(x=>n>=x).length})).filter(x=>x.n).sort((a,b)=>b.t-a.t||b.n-a.n)
    .map(({n,i,t})=>{const tr=TRAITS[i],next=tr.need[t]??tr.need[tr.need.length-1];return `<div class="${t?'on':''}" data-v="${i}" title="${tr.n}">${badge(tr,t)}<b>${n}/${next}</b></div>`}).join('');
  // tỉ lệ bậc đang áp dụng, màu = độ hiếm; ô nào được buff (may mắn, Máy thần) thì xanh lá
  const tang=p.luck||(anim&&anim.lucky&&!anim.paid),goc=RATE[p.lv],nay=RATE[lvRa(p,tang)];
  $('rate').innerHTML=RARE.map(([n,col],t)=>{return `<b class="${nay[t]>goc[t]?'tang':''}" style="color:${col};border-color:${col}" title="${n}">${nay[t]}%</b>`}).join('');
  loiHang();side();
}
// huy hiệu tộc nhỏ: viền đồng/bạc/vàng theo mốc đạt được, chưa đủ thì xám
const badge=(tr,t)=>{const k=!t?'xam':t===tr.need.length?'vang':tr.need.length===3&&t===2?'bac':'dong';
  return `<span class="huy"><img src="assets/ui/toc/huy_${tr.vl?'vl_':tr.thu?'thu_':tr.tl?'tl_':''}${k}.png" alt=""><img src="assets/ui/toc/${tr.k}${t?'':'_mo'}.png" alt=""></span>`};
/* ---- Cột phải: bảng máu kiểu ĐTCL: tên + máu + thanh máu (chân dung để sau, khi có ảnh đại diện tài khoản), xếp theo máu, mất máu thì hiện số bay ---- */
let hpRows=new Map(); // người chơi -> {e: phần tử, hp: máu đang hiện}
/* Qua nhà người khác: G.view = máy đang xem (chỉ xem, không đụng được). Trận của mình vẫn chạy phía sau */
const viewTeam=()=>field(G.view).slice().sort((a,b)=>ranged(a)-ranged(b)); // xếp như lúc ra trận: cận chiến đứng trước
// máy không có hàng chờ riêng: lính dư ngoài sân coi như hàng chờ, hiện tối đa 8 con mạnh nhất
const viewBench=()=>{const f=field(G.view);return G.view.units.filter(u=>!f.includes(u)).sort((a,b)=>power(b)-power(a)).slice(0,BENCH)};
// trận đang hiện trên sân: của mình, hoặc của người đang xem. Ở nhà thì quân mình luôn bên trái;
// flip = đang qua nhà đối thủ nên lật gương; away = phe chạy sang lúc đầu trận; green = phe của người đang theo dõi
function scene(){
  const v=G.view;
  if(!v||v===G.foe){const qua=!!v;return G.sim?{sim:G.sim,flip:qua,green:0,mine:true,intro:G.intro,away:G.foe.pve?-1:qua?0:1}:null}
  const B=G.battles?.find(b=>b.a===v)||G.battles?.find(b=>b.b===v&&!b.ghost);
  return B?{sim:B.sim,fx:B.fx,flip:false,green:v===B.b?1:0,mine:false,intro:B.intro,away:1,waiting:!B.done}:null;
}
const mx=x=>scene()?.flip?975-x:x; // 975 = hai lần trục giữa sân
function visit(x){
  G.view=x&&x!==G.me&&x!==G.view&&x.hp>0?x:null;drag=null;$('card').hidden=true;ui();
}
$('hps').onpointerdown=e=>{const row=e.target.closest('.hp');if(!G||!row)return;for(const[x,r]of hpRows)if(r.e===row)return visit(x)};
$('visit').onclick=()=>visit(null);
// chạm ô vàng: giải thích lãi và chuỗi
$('res').onpointerdown=()=>{if(!G)return;const e=$('giai'),p=G.me,c=p.chuoi|0;if(!e.hidden)return void(e.hidden=true);
  const ds=nguonVang(p,G.round+1),them=ds.filter(x=>x[0]!=='Lương'&&!/^(Tiền lãi|Chuỗi)/.test(x[0])),
    tran=[['Thắng trận này',2+G.winG],['Thua trận này',G.loseG]].filter(x=>x[1]);
  e.innerHTML=`<b>Tiền lãi: +${tienLai(p)} vàng</b><br>Giữ mỗi ${laiMoi(p)} vàng được thêm 1, tối đa ${laiTranCua(p)}<br><b>${c?`Đang ${c>0?'thắng':'thua'} liền ${Math.abs(c)} trận`:'Chưa có chuỗi'}: +${vangChuoi(p)} vàng</b><br>Thắng hoặc thua liền 3–4 trận +1, 5 trận +2, từ 6 trận +3
    ${them.length?`<hr><b>Nguồn khác</b>${them.map(x=>`<p><span>${x[0]}</span><span>+${x[1]}</span></p>`).join('')}`:''}
    <hr><p class="tong"><span>Đầu vòng sau nhận</span><span>+${ds.reduce((n,x)=>n+x[1],0)}</span></p><small>Gồm lương 10${ds.length>1?' và các khoản trên':''}</small>
    ${tran.map(x=>`<p><span>${x[0]}</span><span>+${x[1]}</span></p>`).join('')}`;
  e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,8000)};
$('kn').onpointerdown=()=>G&&knXem();
$('kngt').onpointerdown=()=>$('kngt').hidden=true;
$('giai').onpointerdown=()=>$('giai').hidden=true;
function side(){
  const list=[G.me,...G.bots],box=$('hps');
  if(!hpRows.has(G.me)){box.innerHTML='';hpRows=new Map(list.map(x=>{const e=document.createElement('div');
    e.innerHTML=`<span class="ten">${x.name}</span><b></b><s></s><u><i></i></u>${SWORDS}`;
    box.append(e);return[x,{e,hp:x.hp}]}))}
  list.slice().sort((a,b)=>b.hp-a.hp).forEach((x,n)=>{
    const r=hpRows.get(x),e=r.e,lost=r.hp-x.hp;
    e.className='hp'+(x===G.me?' me':'')+(x===G.foe&&G.phase!=='prep'?' foe':'')+(x.hp<=0?' out':'')+(x===G.view?' xem':'')+(x.hp>0&&Math.abs(x.chuoi|0)>=3?x.chuoi>0?' lua do':' lua xanh':'')+(G.phase==='prep'&&G.pool.includes(x)?' gap':'');
    e.style.top=n*39.5+'px';
    e.querySelector('b').textContent=x.hp;
    const bar=e.querySelector('i');bar.style.width=Math.max(0,Math.min(100,x.hp))+'%';bar.style.background=x.hp>60?'#4cc23c':x.hp>30?'#f0b32c':'#e8403a';
    if(lost>0){const t=document.createElement('em');t.textContent='-'+lost;t.onanimationend=()=>t.remove();e.append(t)}
    e.querySelector('s').textContent=Math.abs(x.chuoi|0)>=3&&x.hp>0?Math.abs(x.chuoi):'';
    r.hp=x.hp;
  });
}
/* ---- Xếp hạng sát thương của trận: quân mình (xanh) và đối thủ (đỏ) ---- */
const METRIC=[['Gây ra',u=>u.stat.p+u.stat.m],['Chịu đòn',u=>u.stat.taken],['Hồi+khiên',u=>u.stat.heal]];
let metric=0,folded=false,meterAt=0,meterHtml='';
function renderMeter(){
  let h='';
  if(G.meter.length){
    const[name,val]=METRIC[metric],list=G.meter.slice().sort((a,b)=>val(b)-val(a)).slice(0,6),top=Math.max(1,val(list[0]));
    for(const u of G.meter)if(u.unno&&!list.includes(u))list.push(u); // ụ pháo luôn có trên bảng dù ngoài top 6
    h=folded?'<button data-a="fold">Dame ▾</button>':`<nav><button data-a="metric">${name} ▸</button><button data-a="fold" aria-label="Thu gọn">▴</button></nav>`+
      list.map(u=>`<div class="${u.side?'foe':''}"><i style="${u.unno?unoIcon(u.cap):`background-image:url(assets/units/${U[u.k].v===5?'quai':S4(U[u.k].f)?'sheet4':'nhan'}/${U[u.k].f}.png)${S4(U[u.k].f)?';background-size:600px 39px;background-position:-16px -21px':''}`}"></i><span>${(metric?[val(u)]:[u.stat.p,u.stat.m]).map((v,i)=>`<em${i?' class="ph"':''} style="width:${v/top*100}%"></em>`).join('')}</span><b>${Math.round(val(u))}</b></div>`).join('')+(!metric&&list.some(u=>u.stat.m>0)?'<p>Vạch tím = phép</p>':'');
  }
  if(h!==meterHtml)$('meter').innerHTML=meterHtml=h;
}
$('meter').onpointerdown=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!G||!a)return;if(a==='fold')folded=!folded;else metric=(metric+1)%3;renderMeter()};
/* ---- Kho đồ: 18 ô dưới máy quay; kéo vào lính, hoặc chạm món rồi chạm lính ---- */
let invHtml='';
function renderInv(){
  const items=G.me.items,more=items.length-18; // dư quá 18 (ván rất dài): ô cuối ghi +N, dùng bớt thì hiện ra
  const h=[...Array(18)].map((_,i)=>{const it=items[i];return it?`<div data-i="${i}" title="${ITEM[it.i][1]} ${ITEM[it.i][2]}"><img src="assets/items/${ITEM[it.i][0]}.png" alt="${ITEM[it.i][1]}" draggable="false">${i===17&&more>0?`<b>+${more}</b>`:''}</div>`:'<div></div>'}).join('');
  if(h!==invHtml)$('inv').innerHTML=invHtml=h;
}
$('inv').onpointerdown=e=>{
  const c=e.target.closest('[data-i]');if(!G||drag||!c)return;
  const i=+c.dataset.i,at=stagePos(e);$('card').hidden=true;
  drag={from:{a:'items',i},id:e.pointerId,unit:G.me.items[i],start:at,...at};$('game').setPointerCapture(e.pointerId);
};
/* ---- Thẻ xem chỉ số / buff (chạm vào lính hoặc ô buff) ---- */
const icon=i=>`<img src="assets/items/${ITEM[i][0]}.png" alt="${ITEM[i][1]}">`;
const nut=i=>`<i class="xem" data-x="${i}">${icon(i)}</i>`; // hình bấm được: mở thông tin món đó
const itemDau=i=>`<div class="it">${icon(i)}<div><h3>${ITEM[i][1]}</h3>${ITEM[i][2]}</div></div>`; // tên, chỉ số, tác dụng
function itemInfo(i){ // tên, chỉ số, ghép từ đâu, ghép được gì
  const all=Object.entries(RECIPE).map(([k,r])=>[...k.split(',').map(Number),r]);
  const row=(a,b,r)=>`<div class="rc">${nut(a)}+${nut(b)}=${nut(r)}<span data-x="${r}">${ITEM[r][1]}</span></div>`;
  const from=all.filter(x=>x[2]===i),to=all.filter(x=>x[0]===i||x[1]===i);
  return itemDau(i)+
    (from.length?'<small>Ghép từ</small>'+from.map(x=>row(...x)).join(''):'')+
    (to.length?'<small>Ghép được</small>'+to.map(([a,b,r])=>row(i,a===i?b:a,r)).join(''):'');
}
let cardTruoc=[]; // các trang thẻ đã xem, để bấm Quay lại
function lat(h){const c=$('card');cardTruoc.push(c.innerHTML);c.innerHTML='<button id="lui">‹ Quay lại</button>'+h;c.scrollTop=0}
let cardArg=null,cardSlot=-1; // thẻ đang mở và ô đồ đang chọn
function openCard(h,x=300,w=300){const c=$('card');cardTruoc=[];c.innerHTML=h;c.style.left=x+'px';c.style.width=w+'px';c.hidden=false}
function unitCard(u,live,keep){
  const d=U[u.k];if(!keep)cardSlot=-1;cardArg=[u,live];
  // thẻ nằm phía đối diện con lính để không che nó
  const slot=G.me.slots.indexOf(u),bench=G.me.bench.indexOf(u),ux=live?mx(live.x):slot>=0?spot(0,slot).x:BX(bench),x=ux<=484?470:258;
  if(d.v===5){const m=live;return openCard(`<h3>${d.n}</h3><div class="st"><span>Máu <b>${Math.max(0,Math.ceil(m.hp))}/${Math.round(m.max)}</b></span><span>Công <b>${Math.round(m.atk)}</b></span><span>Giáp <b>${m.arm}</b></span></div>`,x,242)}
  // lính nhà người khác: tính theo buff của họ, không dính thẻ của mình
  const theirs=G.view&&!live&&slot<0&&bench<0,f=field(theirs?G.view:G.me),s=live||mk(u,theirs?1:0,slot<0?8:slot,tiers(f),f.length);
  if(!live&&(theirs||slot>=0)){ // lính đứng sân: cộng chỉ số lõi
    const chu=theirs?G.view:G.me,ds=theirs?viewTeam().map((v,j)=>[v,j]):G.me.slots.map((v,j)=>v&&[v,j]).filter(Boolean);
    if(theirs)s.slot=ds.find(x=>x[0]===u)?.[1]??8;
    if(ds.some(x=>x[0]===u))loiChiSo(s,chu,tiers(f),loiTop(ds))}
  const it=u.it||u.items||[],sel=it[cardSlot],
    can=!live&&G.phase==='prep'&&owned().includes(u);
  const slots=[0,1,2].map(n=>it[n]===undefined?'<i></i>':`<i data-s="${n}" class="${n===cardSlot?'sel':''}"><img src="assets/items/${ITEM[it[n]][0]}.png" alt="${ITEM[it[n]][1]}"></i>`).join('');
  openCard(`<header><canvas class="chan" width="120" height="140" role="img" aria-label="${d.n} ${soSao(u)} sao"></canvas><div class="ten"><h3 style="color:${RARE[u.t][1]}">${d.n}</h3><small>${RARE[u.t][0]} · ${RN[d.v]}</small></div><div class="cot"><div class="do">${slots}</div><small>Đề xuất</small><div class="do">${(DE_XUAT[d.f]?.do3||[]).map(i=>`<i class="xem" data-dx="${i}">${icon(i)}</i>`).join('')}</div><small>${DE_XUAT[d.f]?.ten||''}</small></div></header>
    ${sel===undefined?`${s.cards?.length?`<p class="on">Thẻ: ${s.cards.join(', ')}</p>`:''}    <div class="tags">${traitsOf(u.k).map(t=>`<span>${badge(t,(live?live.T:tiers(f))[t.k]||0)}${t.n}</span>`).join('')}</div>
    <div class="st"><span>Máu <b>${live?Math.max(0,Math.ceil(s.hp)):Math.round(s.max)}</b>${vlThe(live).mau}</span><span>Công <b>${Math.round(s.atk)}</b>${vlThe(live).cong}</span><span>Tốc <b>${(1/s.as).toFixed(2)}</b>${vlThe(live).toc}</span><span>Giáp <b>${Math.round(s.arm)}</b>${vlThe(live).giap}</span><span>K.phép <b>${Math.round(s.mr)}</b>${vlThe(live).giap}</span><span>Tầm <b>${s.range>50?'Xa':'Gần'}</b></span><span>Chí mạng <b>${pt(s.crit)}</b></span><span>ST c.mạng <b>${pt(ST_CHI)}</b></span><span>Hút máu <b>${pt(s.ls)}</b></span><span>Hồi/giây <b>${pt(s.regen)}</b></span><span>Phản đòn <b>${pt(s.thorns)}</b></span><span>Khiên đầu <b>${pt(s.ward)}</b></span></div>${vlThe(live).them}
    ${s.maxMana?`<div class="mana"><i style="width:${s.mana/s.maxMana*100}%"></i><b>Mana ${Math.floor(s.mana)}/${s.maxMana} · +${10+(s.mp||0)}/đòn</b></div>`:''}
    ${chuLoai(d.f)}
    <p><b>${SKILL[d.f].passive?'Bị động':'Chủ động'} · ${SKILL[d.f].n}:</b> ${SKILL[d.f].d(s)}</p>${CHIEU3[d.f]?`<p><b>★★★ ${CHIEU3[d.f].n}:</b> ${CHIEU3[d.f].d(s)}</p>`:''}`:itemInfo(sel)+(can?'<button id="un">Tháo</button>':'')}`,x,242);
}
// hình tướng trong thẻ: đứng trên vòng độ hiếm, đội sao, nhún như trên sân (vẽ lại mỗi khung hình trong draw)
function veChan(now){
  const c=!$('card').hidden&&$('card').querySelector('canvas.chan');if(!c||!cardArg)return;
  const u=cardArg[0],g=c.getContext('2d'),z=Math.min(co(u),44/cao(u.k));
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,60,70);
  ring(g,30,58,u.t,17+u.s*2);sprite(g,u.k,idle(u,now),30,58,z);pstars(g,soSao(u),30,58-cao(u.k)*z-2,RARE[u.t][1]);
}
function buffCard(i){
  const tr=TRAITS[i],n=count(field(G.view||G.me))[i],t=tr.need.filter(x=>n>=x).length;
  openCard(`<div class="tags"><span>${badge(tr,t)}</span><h3>${tr.n}: ${tr.buff}</h3></div><small>Đang có ${n} loại trên sân</small>${tr.k==='congbinh'?unoInfo(G.view||G.me):tr.k==='anthit'?thitInfo(G.view||G.me,t):tr.tl?tlInfo(G.view||G.me,tr.k,t):''}
    ${tr.d.map((d,j)=>`<p class="${t===j+1||(tr.k==='trieudinh'&&t>j)?'on':''}">(${tr.need[j]}) ${d}</p>`).join('')}
    <p><small>Lính: ${tr.u.map(f=>U[KEY[f]]).map(u=>`<span style="color:${RARE[u.t][1]}">${u.n}</span>`).join(', ')}</small></p>`);
}
$('card').onclick=e=>{ // chạm ô đồ để chọn, bấm Tháo; chạm chỗ khác trên thẻ thì đóng
  const s=e.target.closest('[data-s]');
  if(s){const n=+s.dataset.s;cardSlot=cardSlot===n?-1:n;return unitCard(...cardArg,true)}
  const dx=e.target.closest('[data-dx]');if(dx)return lat(itemInfo(+dx.dataset.dx)); // món đề xuất: thông tin + công thức
  const x=e.target.closest('[data-x]');if(x)return lat(itemDau(+x.dataset.x)); // hình trong công thức: chỉ thông tin
  if(e.target.id==='lui'){$('card').innerHTML=cardTruoc.pop();return}
  if(e.target.id==='un'){if(unequip(cardArg[0],cardSlot)){ui();cardSlot=-1;unitCard(...cardArg,true)}return}
  $('card').hidden=true};
$('buff').onpointerdown=e=>{const c=e.target.closest('[data-v]');if(G&&c)buffCard(+c.dataset.v)};
$('mc').onpointerdown=e=>{
  if(!G)return;const b=$('mc').getBoundingClientRect();
  const x=40+(e.clientX-b.left)/b.width*1205,y=25+(e.clientY-b.top)/b.height*1125;
  if(x>1010)return pull();
  const col=CX.findIndex(cx=>Math.abs(x-cx)<129);if(col<0)return;
  if(y>1010)return push(col);
  if(y>270&&free()&&G.me.grid.length&&canLock()){G.lock=G.lock===col?-1:col}
};
$('up').onclick=()=>{const p=G.me;const price=giaNang(p);if(free()&&p.lv<LV_MAX&&p.gold>=price){p.gold-=price;p.lv++;G.disc=0;G.upAt=performance.now();sfx('up');ui()}};
$('quit').onclick=()=>{G=null;anim=null;cancelAnimationFrame(loop);show('lobby')};
$('bot').onclick=()=>start();
for(const b of document.querySelectorAll('[data-toc]'))b.onclick=()=>chonToc(+b.dataset.toc);
