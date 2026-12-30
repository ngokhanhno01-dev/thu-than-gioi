// Dân tự sống. Mọi con số là số tạm, chỉnh sau khi chơi thử. Thời gian tính bằng giây.
const Life=(()=>{
const T=4,N=1024,GRASS=2,FOREST=3,STONE=4,CAP=130,C=32,G=128,DAY=180;
const RACE={nhan:{birth:1,eat:1,life:1,work:1,roof:'#3f6fa8'},thu:{birth:1.25,eat:1.3,life:1,work:1,roof:'#8a5a32'},
 tinhlinh:{birth:.5,eat:1,life:2,work:1,roof:'#4f9e4a'},lun:{birth:1,eat:1,life:1,work:1,roof:'#6c7480'},orc:{birth:1,eat:1,life:1,work:.75,roof:'#d0453a'}};
const JOBS=['farm','farm','farm','hunt','hunt','smith','smith','war'];
const TITLE={chief:'Vua',priest:'Tư tế',farm:'Nông dân',hunt:'Thợ săn',smith:'Thợ',war:'Chiến binh'};
// tên dân: biệt danh bộ tộc, mỗi tộc một kho riêng nên không làng nào trùng làng nào
// mỗi tộc: [biệt danh nam, biệt danh nữ, chữ đầu, đuôi nam, đuôi nữ]
const NAMES={
 thu:['Hổ Nha,Lang Trảo,Hùng Bối,Báo Nhãn,Trư Đầu,Sói Cụt','Miêu Nhi,Hồ Mị,Lộc Con,Thỏ Trắng,Linh Miêu','Hổ,Lang,Báo,Gấu,Sói','Gầm,Vằn,Nanh,Cụt Đuôi,Một Mắt','Nhi,Đốm,Mượt,Tai Nhọn'],
 nhan:['Ngốc Tử,Nhị Cẩu,Đại Ngưu,Thiết Trụ,Cột Đình,Tèo Sún','Nhị Nha,Cái Bống,Cái Tí,Đào Mơ,Thị Mẹt','A,Thằng,Lão,Cu','Đần,Khoai,Sắn,Vại,Nồi','Na,Mận,Mía,Gạo'],
 tinhlinh:['Thanh Phong,Trúc Ảnh,Vân Du,Dạ Lâm','Nguyệt Nha,Tuyết Liên,Sương Mai,Điệp Vũ','Phong,Vân,Lâm,Diệp','Ca,Hành,Tịch,Du,Khê','Vũ,Lam,Tiêu,Nhược'],
 lun:['Thạch Đầu,Râu Xồm,Búa Cùn,Đe Sắt,Bụng Bia','Đồng Nữ,Má Than,Bím To,Kẹp Lửa','Đá,Sắt,Đồng,Than','Lùn,Cục,Đe,Búa,Râu','Bím,Đỏm,Tròn,Phúng'],
 orc:['Man Ngưu,Cốt Đao,Huyết Xỉ,Đầu Sẹo,Bạo Quyền','Độc Nhãn Bà,Cốt Linh,Huyết Hoa,Sẹo Muội','Cốt,Huyết,Man,Hắc','Chùy,Phủ,Ngạc,Cuồng,Lỳ','Xỉ,Trảo,Nanh,Ớt']};
// họ riêng từng tộc; con theo họ cha, đời sau = đời cha mẹ + 1 (F1, F2...)
const HO={thu:'Nham,Lâm,Khê,Cốc,Lĩnh',nhan:'Lý,Trần,Đinh,Phạm,Lò',tinhlinh:'Mộc,Nguyệt,Tinh,Lộ',lun:'Hầm,Rèn,Mỏ,Quặng',orc:'Xương,Tro,Đầm,Lửa'};
let used=new Set();
function named(race,g,ho,gen){const full=t=>`${ho} ${t} F${gen}`;const N=NAMES[race].map(s=>s.split(','));let n;
  for(let k=0;k<30;k++){n=Math.random()<.35?pick(N[g]):pick(N[2])+' '+pick(N[3+g]);if(!used.has(full(n)))break}
  let m=n,c=2;for(const t of['Con','Út','Cả','Hai','Ba','Tư','Năm','Sáu']){if(!used.has(full(m)))break;m=n+' '+t}while(used.has(full(m)))m=n+' '+c++;used.add(full(m));return full(m)}
const DOING={farm:'làm ruộng',hunt:'đi săn',wood:'chặt cây',stone:'đào đá',water:'lấy nước',fruit:'hái quả',drop:'mang đồ về',idle:'dạo quanh',roam:'đi thăm dò',love:'hẹn hò',event:'dự hội làng',sleep:'về nhà ngủ',guard:'tuần đêm bên lửa trại',patrol:'đi tuần',pray:'cầu nguyện ở đền',fight:'đánh thú dữ',raid:'đi công phá',expand:'đi mở đất',trek:'đi lấy thiên thạch',boss:'đi săn boss',vote:'đi bầu',revolt:'giao chiến'};
const ICON={farm:'🌾',wood:'🪓',stone:'⛏️',water:'💧',fruit:'🍎',food:'🍖',sleep:'💤',meteor:'☄️'};
let V=[],beasts=[],foes=[],fx=[],logs=[],M,img={},own,now=0,sel=null,wolfIn=40;
const pick=a=>a[Math.random()*a.length|0],rand=(a,b)=>a+Math.random()*(b-a);
const stage=(v,u)=>{const a=u.age/v.r.life;return a<90?'child':a<150?'teen':a<480?'adult':'old'};
const look=(v,u)=>{const s=stage(v,u);return s==='adult'?u.job:s};
const night=()=>now%DAY>DAY-55;
let dark=false;
const POWER={rain:{n:'🌧️ Mưa',c:20,ask:'xin mưa cho mùa màng'},heal:{n:'✨ Chữa lành',c:15,ask:'xin chữa vết thương'},bolt:{n:'⚡ Sét',c:10,ask:'xin đánh đuổi sói'}};
const mine=()=>V.find(v=>v.me);
// mỗi phút: (4 + 0,35 × số dân) × lòng tin%
const faithRate=v=>(4+v.people.length*.35)*v.trust/100;
// phép của thần: chỉ tốn tín ngưỡng khi có tác dụng
function cast(k){const v=mine(),P=POWER[k];if(!v||!v.people.length)return'';if(v.faith<P.c)return'Chưa đủ tín ngưỡng';
  if(k==='rain'){if(v.rain>0)return'Trời đang mưa';v.rain=40}
  else if(k==='heal'){const hurt=v.people.filter(u=>u.hp<10||u.sick);if(!hurt.length)return'Chưa ai bị thương';for(const u of hurt){u.hp=10;if(u.sick){u.sick=0;u.immune=true}pop(u.x,u.y-20,'✨',1.5)}}
  else{const w=foes.filter(w=>w.v===v&&w.hp>0),L=v.revolt?.lead;if(L){pop(L.x,L.y-14,'⚡',1);die(v,L,'bị thần đánh')}else if(!w.length)return'Không có sói hay quân phản';for(const f of w){f.hp=0;pop(f.x,f.y-14,'⚡',1)}}
  v.faith-=P.c;const asked=v.people.filter(u=>u.pray?.k===k);
  if(asked.length){v.trust=Math.min(100,v.trust+8);for(const u of asked){u.pray=null;pop(u.x,u.y-24,'💖',2)}log(v,'💖 Lời cầu nguyện được đáp lại')}
  return P.n+' đã giáng xuống'}
// dân cầu nguyện; bỏ mặc thì mất lòng tin
function prayers(v,dt){
  for(const u of v.people)if(u.pray&&(u.pray.t-=dt)<0){u.pray=null;v.trust=Math.max(0,v.trust-5);log(v,`💔 ${u.name} không được thần đáp lời`)}
  if((v.ask-=dt)>0||v.people.some(u=>u.pray))return;v.ask=rand(20,35);
  const hurt=v.people.find(u=>u.hp<8||u.sick),k=foes.some(w=>w.v===v)?'bolt':hurt?'heal':v.rain>0?null:'rain',u=k&&(k==='heal'?hurt:pick(v.people));
  if(u){u.pray={k,t:30};log(v,`🙏 ${u.name} ${POWER[k].ask}`)}}
// triều đình: vua, hoàng hậu, bầu cử, làm phản
const title=u=>u.role==='king'?'Vua':u.role==='queen'?'Hoàng hậu':u.royal?(u.g?'Công chúa':'Hoàng tử'):TITLE[u.job];
const grown=u=>u.age/u.life>=128;
const power=u=>u.str*2+u.spd+u.dil+(u.job==='war'?6:0)+(u.trait==='Dũng cảm'?5:0);
const TRAITS=['Tham vọng','Trung thành','Nhát gan','Dũng cảm','Chăm chỉ','Tham ăn','Hiền lành','Hiền lành'];
const dayNo=()=>1+(now/DAY|0);
// kẻ dễ làm phản: mạnh, tham vọng, mang thù
const urge=(v,u)=>power(u)+(u.trait==='Tham vọng'?10:0)+(u.avenge===v.dynasty?16:0);
function history(v){return'<b>📜 Sử làng '+v.name+'</b><br>'+v.hist.slice(-7).map(h=>`${h.n}: ${h.how}, ngày ${h.from}${h.to?' – '+h.to+' ('+h.end+')':' – nay'}`).join('<br>')}
function announce(v,s){log(v,s);if(v.me)banner={s,id:++bid}}
function crown(v,u,how){v.hist.push({n:(u.g?'Nữ vương ':'Vua ')+u.name,how:how.includes('phản')?'cướp ngôi':how.includes('cử')?'được bầu':'kế vị',from:dayNo()});v.ruler=u;u.role=u.g?'queen':'king';u.job='chief';if(u.mate&&u.mate!==v.consort)u.mate=null;
  v.consort=u.mate&&v.people.includes(u.mate)?u.mate:null;if(v.consort){v.consort.role=v.consort.g?'queen':'king';v.consort.job='chief'}
  announce(v,`👑 ${u.name} ${how}`);for(let k=0;k<12;k++)pop(u.x+rand(-30,30),u.y-rand(0,30),'🎉',2)}
function wed(v){const r=v.ruler,c=v.people.filter(u=>u.g!==r.g&&!u.mate&&!u.royal&&!u.role&&grown(u)&&u.age/u.life<320);if(!c.length)return;
  const q=pick(c);q.role=q.g?'queen':'king';q.job='chief';q.mate=r;r.mate=q;v.consort=q;announce(v,`💍 ${r.name} cưới ${q.name}`)}
function elect(v,k){v.vote={k,t:8};announce(v,k==='king'?'🗳️ Dân tụ về đền bầu vua mới':'🗳️ Dân tụ về đền bầu tư tế mới')}
function succeed(v,u,why){const h=v.hist[v.hist.length-1];if(u===v.ruler&&h&&!h.to){h.to=dayNo();h.end=why}
  if(u.mate){u.mate.mate=null}
  if(u===v.consort){v.consort=null;return}
  if(u===v.ruler){v.ruler=null;if(v.consort){v.consort.role=null;v.consort.job='war';v.consort.mate=null;v.consort=null}
    const heir=v.people.filter(q=>q.royal&&grown(q)).sort((a,b)=>b.age-a.age)[0];
    if(heir&&Math.random()<.75)crown(v,heir,'kế vị ngai vàng');else elect(v,'king')}
  else if(u.job==='priest')elect(v,'priest')}
function court(v,dt){const P=v.people;
  if(v.vote&&(v.vote.t-=dt)<0){const k=v.vote.k,c=P.filter(u=>grown(u)&&!u.merc&&!u.role&&u.job!=='priest'&&u.age/u.life<320).map(u=>[u,power(u)+rand(0,20)]).sort((a,b)=>b[1]-a[1]).slice(0,2);
    v.vote=null;if(!c.length)return;const u=c[0][0],n=P.filter(grown).length,yes=n*rand(.52,.8)|0;
    if(k==='king')crown(v,u,`thắng cử ${yes}/${n} phiếu, lên ngôi`);else{u.job='priest';announce(v,`🕯️ ${u.name} được bầu làm tư tế (${yes}/${n} phiếu)`)}}
  if(v.revolt){const R=v.revolt;R.t-=dt;
    for(const u of[...R.a,...R.b])if(Math.random()<dt){u.hit=.3;pop(u.x,u.y-12,pick(['⚔️','💥','💢']),.5)}
    if(R.t<0||!P.includes(R.lead)){v.revolt=null;const sum=a=>a.filter(u=>P.includes(u)).reduce((s,u)=>s+power(u)*rand(.6,1.4),0);
      const won=P.includes(R.lead)&&sum(R.a)>sum(R.b),old=v.ruler;
      for(const u of[...R.a,...R.b]){u.side=null;if(P.includes(u)&&Math.random()<.07)die(v,u,'nội chiến')}
      if(won&&P.includes(R.lead)){if(old&&P.includes(old)&&v.ruler===old){v.ruler=null;die(v,old,'bị lật đổ');if(v.vote)v.vote=null}
        v.dynasty++;for(const u of P){if(u.royal&&u!==R.lead){u.royal=false;u.avenge=v.dynasty;u.fallen=old?.name||'hoàng tộc';u.trait='Tham vọng';log(v,`😠 ${u.name} thề báo thù`)}if(u.role){u.role=null;u.job='war';u.mate=null}}v.consort=v.ruler=null;v.vote=null;
        R.lead.mate=null;crown(v,R.lead,'làm phản thành công, chiếm ngôi');v.loyal=70}
      else{if(P.includes(R.lead))die(v,R.lead,'làm phản thất bại');announce(v,'🛡️ Cuộc làm phản bị dập tắt');v.loyal=60}}
    return}
  if((v.think-=dt)>0)return;v.think=8;
  if(v.ruler&&!v.consort&&Math.random()<.4)wed(v);
  // lòng dân: đói, thần bỏ mặc, vua già thì giảm
  const old=v.ruler&&v.ruler.age/v.ruler.life>430;
  v.loyal=Math.max(0,Math.min(100,v.loyal+(v.food<P.length?-12:2)+(v.trust<40?-6:0)+(old?-4:0)+(v.drought?-3:0)));
  if(v.ruler&&!v.vote&&now>150&&Math.random()<(v.loyal<40?.25:.012)){
    const c=P.filter(u=>grown(u)&&!u.merc&&!u.role&&!u.royal).sort((a,b)=>urge(v,b)-urge(v,a))[0];
    if(c&&urge(v,c)>power(v.ruler)-4){const rest=P.filter(u=>grown(u)&&u!==c&&u!==v.ruler&&u.trait!=='Nhát gan'&&u.trait!=='Trung thành').sort(()=>Math.random()-.5),n=rest.length*(v.loyal<40?.25:.12)|0;
      const a=[c,...rest.slice(0,n)],b=[v.ruler,...new Set([...P.filter(u=>grown(u)&&u.trait==='Trung thành'&&u!==c&&u!==v.ruler),...rest.slice(n,n+Math.max(3,rest.length*.18|0))])];
      for(const u of a)u.side=c;for(const u of b)u.side=v.ruler;v.revolt={lead:c,a,b,t:14};announce(v,c.avenge===v.dynasty?`🗡️ ${c.name} trở lại báo thù cho ${c.fallen}!`:`🔥 ${c.name} (${c.trait.toLowerCase()}) dấy binh làm phản!`)}}}
// tài nguyên cạn dần: chặt hết thì đất trống, rừng mọc lại sau, đá thì mất hẳn
let gone=[],dirty=[],plagueT=300;
function deplete(v,k,px,py){if(Math.random()>(k==='wood'?.15:.03))return;const tx=px/T|0,ty=py/T|0,type=k==='wood'?FOREST:STONE,old=[];
  for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){const i=y*N+x;if(M.m[i]===type){M.m[i]=GRASS;old.push(i)}}
  if(!old.length)return;dirty.push([tx,ty]);
  for(const q of V.flatMap(v=>[v,...v.towns])){const list=type===FOREST?q.forest:q.rocks,n=list.length;const keep=list.filter(p=>M.m[(p.y/T|0)*N+(p.x/T|0)]===type);list.length=0;list.push(...keep);
    if(n&&!keep.length&&q.i!==undefined)log(q,type===FOREST?'🪵 Rừng quanh làng đã cạn':'⛰️ Đá quanh làng đã cạn')}
  if(type===FOREST)gone.push({t:now+DAY*2,old,tx,ty,pts:old.map(i=>({x:(i%N)*T,y:(i/N|0)*T}))})}
function regrow(){while(gone[0]&&gone[0].t<now){const g=gone.shift();for(const i of g.old)M.m[i]=FOREST;dirty.push([g.tx,g.ty]);
  for(const v of V.flatMap(v=>[v,...v.towns]))v.forest.push(...g.pts.filter(p=>Math.hypot(p.x-v.x,p.y-v.y)<30*T))}}
// dịch bệnh: nổ ra ở làng đông, lây cho người đứng gần
function infect(v,u){if(u&&!u.sick&&!u.immune)u.sick=rand(20,40)}
function plague(dt){if((plagueT-=dt)>0)return;plagueT=rand(240,420);const v=pick(V.filter(v=>v.people.length>80));
  if(v){for(let k=0;k<4;k++)infect(v,pick(v.people));announce(v,'🤢 Dịch bệnh bùng phát trong làng!')}}
function illness(v,u,dt){u.sick-=dt;u.hp-=dt*.27;
  if(Math.random()<dt*.07)for(const q of v.people)if(q!==u&&Math.hypot(q.x-u.x,q.y-u.y)<18&&Math.random()<.35)infect(v,q);
  if(u.hp<=0)die(v,u,'dịch bệnh');else if(u.sick<=0){u.sick=0;u.immune=true}}
// thời tiết đổi theo từng quãng
const SKY={sun:'☀️ Nắng',cloud:'⛅ Râm mát',rain:'🌧️ Mưa',dry:'🔥 Hạn hán',storm:'⛈️ Giông'};
let sky='sun',skyT=40,banner=null,bid=0;
function weather(dt){if((skyT-=dt)<0){sky=pick(['sun','sun','sun','cloud','cloud','rain','rain','dry','storm']);skyT=rand(30,60)}for(const v of V)v.drought=(sky==='dry'||v.blight>now)&&v.rain<=0}
function clock(){const h=(6+(now%DAY)/DAY*24)%24|0;return`Ngày ${1+(now/DAY|0)} · ${season().n} · ${night()?'🌙':'🌞'} ${String(h).padStart(2,'0')}:00 · ${SKY[sky]}`}
// đẩy nhau ra để không dồn cục
function spread(P,dt){const g=new Map();for(const u of P){const k=(u.x/14|0)+','+(u.y/14|0);(g.get(k)||g.set(k,[]).get(k)).push(u)}
  for(const u of P){if(u.inside||u.t?.do==='love')continue;const cx=u.x/14|0,cy=u.y/14|0;
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of g.get((cx+i)+','+(cy+j))||[]){if(q===u)continue;const dx=u.x-q.x,dy=u.y-q.y,d=Math.hypot(dx,dy)||1;
      if(d<14){const k=(14-d)/d*dt*2,x=u.x+(dx||rand(-1,1))*k,y=u.y+dy*k;if(M.m[(y/T|0)*N+(x/T|0)]){u.x=x;u.y=y}}}}}
// đụng độ biên giới và Thánh Chiến
let fights=[],holy=450,pairs=null,round=0,bTimer=60;
const alive=()=>V.filter(v=>v.power>0&&(!v.placed||v.people.length));
const fighters=(v,n)=>v.people.filter(u=>grown(u)&&!u.war&&!u.role&&(u.job==='war'||u.job==='hunt')).sort((a,b)=>b.str-a.str).slice(0,n);
function battle(a,b,x,y,n,big,clone){const side=(v,s,fake)=>fighters(v,n).map((u,i)=>{const f=fake?{...u}:u;f.inside=false;f.war={x:u.x,y:u.y};f.hp=10;f.t=null;f.x=x+s*(50+(i/8|0)*14)+rand(-5,5);f.y=y+(i%8)*14-50;return f});
  fights.push({a,b,x,y,big,clone,A:side(a,-1),B:side(b,1,clone),t:big?60:20})}
function brawl(F,dt){const hit=(L,E,v)=>{for(const u of L){if(u.hp<=0)continue;u.hit-=dt;u.moving=false;let e,bd=1e9;for(const q of E){const d=Math.hypot(q.x-u.x,q.y-u.y);if(q.hp>0&&d<bd){bd=d;e=q}}
      if(e&&move(u,e.x-(u.x<e.x?9:-9),e.y,22+u.spd,dt)&&(u.cd=(u.cd||0)-dt)<0){u.cd=rand(.7,1.3);e.hp-=u.str/(F.big?3:6)*(v.blade||1)*((v===F.a?F.b:F.a).armor||1)/(e.tough||1);e.hit=.3;pop(e.x,e.y-12,'⚔️',.4)}}};
  hit(F.A,F.B,F.a);hit(F.B,F.A,F.b);
  for(const[L,v,fake]of[[F.A,F.a],[F.B,F.b,F.clone]])for(const u of L)if(u.hp<=0&&!u.dead){u.dead=true;if(fake)pop(u.x,u.y,'👻',2);else if(F.big)die(v,u,'tử trận');else{u.hp=3;go(u)}}
  F.t-=dt;const n=L=>L.filter(u=>u.hp>0&&!u.dead&&u.war).length;if(F.t>0&&n(F.A)&&n(F.B))return true;
  finish(F,n(F.A),n(F.B));return false}
function go(u){if(u.war){u.x=u.war.x;u.y=u.war.y;u.war=null}}
// phá công trình: lấy n cái trong danh sách của làng v
function raze(v,n,why,near){const L=v.builds.filter(b=>!near||Math.hypot(b.x-near.x,b.y-near.y)<90).sort(()=>Math.random()-.5).slice(0,n);for(const b of L)wreck(v,b,200,why)}
function finish(F,na,nb){const aw=na>=nb,w=aw?F.a:F.b,l=aw?F.b:F.a,fakeLost=F.clone&&aw,fakeWon=F.clone&&!aw,left=Math.max(na,nb);
  for(const u of[...F.A,...F.B]){if(u.war&&F.big&&u.hp>0)u.str=Math.min(15,u.str+1);go(u)}
  if(!F.big){for(let i=0;i<own.length;i++)if(own[i]===l.i+1&&own[i+1]===w.i+1&&Math.random()<.4)own[i]=w.i+1;announce(w,`🚩 Thắng đụng độ với ${l.name}`);log(l,`🏳️ Thua đụng độ với ${w.name}`);return}
  if(!fakeWon)announce(w,`🏆 Thắng Thánh Chiến trước ${l.name}`);
  if(!fakeWon&&!F.clone){for(const u of l.people.filter(u=>!u.role&&!u.royal).slice(0,4)){l.people.splice(l.people.indexOf(u),1);u.x=w.x+rand(-40,40);u.y=w.y+rand(-40,40);u.t=u.mate=u.pray=u.foe=null;w.people.push(u)}}
  if(!fakeLost){l.power=Math.max(0,l.power-(8+left+round*3));l.faith=Math.min(100,l.faith+10);announce(l,`💔 Thua Thánh Chiến, còn ${l.power} Thần Lực`);
    if(!l.power){announce(l,`☠️ Làng ${l.name} bị loại`);l.people.length=0;for(let i=0;i<own.length;i++)if(own[i]===l.i+1)own[i]=0}}
  const s=alive();if(s.length===1)announce(s[0],`🌟 ${s[0].name} là vị thần cuối cùng!`)}
function war(dt){fights=fights.filter(F=>brawl(F,dt));
  if(alive().length<2)return;
  for(const v of alive()){if(v.me||!v.placed||v.war||now<200||(v.atk-=dt)>0)continue;v.atk=rand(60,120);if(!contact(v))continue;
    let t,bd=1e9;for(const q of alive())if(q!==v)for(const s of q.land){const[a,b]=s.split(',').map(n=>mid(+n)),d=Math.hypot(a-v.x,b-v.y);if(d<bd){bd=d;t=[a,b]}}if(t)campaign(v,...t)}
  if((bTimer-=dt)<0){bTimer=rand(40,70);const meet=[];
    for(let i=0;i<own.length-1;i++){const a=own[i],b=own[i+1];if(a&&b&&a!==b)meet.push([a,b,i])}
    if(meet.length){const[a,b,i]=pick(meet),A=V[a-1],B=V[b-1];if(!fights.some(F=>[F.a,F.b].some(v=>v===A||v===B))){battle(A,B,(i%G+1)*C,(i/G|0)*C+16,4,false);log(A,'😠 Đụng độ ở biên giới với '+B.name);log(B,'😠 Đụng độ ở biên giới với '+A.name)}}}}
let aiming=false,aimMsg='';
function flag(x,y){const m=campaign(mine(),x,y);aimMsg=m;if(!m)aiming=false}
const front=()=>fights.find(F=>F.a.me||F.b.me&&!F.clone)||fights[0];
// thẻ: mỗi 2 phút chọn 1 trong 3 (Nhân tộc 4), giữ tối đa 3, dùng 1 lần
const foe=v=>{const F=fights.find(F=>F.big&&(F.a===v||F.b===v&&!F.clone));return F?(F.a===v?F.b:F.a):pick(alive().filter(q=>q!==v&&!(q.safe>now)))};
// chỗ ngẫu nhiên trong tộc bị phạt
const hitAt=e=>{const u=pick(e.people);e.hit=u?{x:u.x,y:u.y}:{x:e.x,y:e.y};return e.hit};
const CARDS={
 harvest:['Phước lành','🌾 Bội thu',15,'Thêm lương cho cả làng',v=>v.food+=v.people.length*2],
 fertile:['Phước lành','👶 Sinh sôi',20,'Nhiều đôi nên duyên',v=>v.born+=8],
 courage:['Phước lành','🔥 Chiến ý',20,'Cả làng tăng 3 sức',v=>v.people.forEach(u=>u.str=Math.min(15,u.str+3))],
 cure:['Cứu nạn','💊 Thánh dược',15,'Dập dịch, hồi đầy máu',v=>v.people.forEach(u=>{u.hp=10;u.sick=0;u.immune=true})],
 peace:['Cứu nạn','🕊️ An dân',15,'Lòng dân và lòng tin tăng',v=>{v.loyal=Math.min(100,v.loyal+35);v.trust=Math.min(100,v.trust+20)}],
 meteor:['Thần phạt','☄️ Thiên thạch',30,'Giáng xuống làng địch',(v,e)=>{const q=hitAt(e);raze(e,2,'bị thiên thạch đè nát',q);for(let k=0;k<10;k++)pop(q.x+rand(-30,30),q.y+rand(-25,25),'💥',2);for(const u of e.people.filter(u=>!u.war&&Math.hypot(u.x-q.x,u.y-q.y)<70).slice(0,8)){pop(u.x,u.y-20,'☄️',1.5);die(e,u,'thiên thạch')}}],
 curse:['Thần phạt','🤢 Gieo dịch',25,'Làng địch mắc dịch',(v,e)=>{const q=hitAt(e);[...e.people].sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)).slice(0,6).forEach(u=>{infect(e,u);pop(u.x,u.y-20,'🤢',2)})}],
 plow:['Bản vẽ','🚜 Cày sắt',25,'Ruộng cho thêm lương mãi mãi',v=>v.plow=1.4,'plow'],
 wall:['Bản vẽ','🧱 Tường rào',25,'Sói không cắn được trong làng',v=>v.wall=1,'wall'],
 blade:['Quặng hiếm','🗡️ Hắc diện thạch',30,'Quân đánh đau hơn mãi mãi',v=>v.blade=1.5,'blade']};
Object.assign(CARDS,{
 festival:['Phước lành','🎉 Lễ hội',20,'Dân vui, thêm đôi nên duyên',v=>{v.loyal=100;v.born+=4;for(const u of v.people)if(Math.random()<.4)pop(u.x,u.y-20,'🎉',2)}],
 blessrain:['Phước lành','🌈 Mưa phúc',25,'Mưa lành suốt 2 phút',v=>v.rain=120],
 relief:['Cứu nạn','🍞 Cứu đói',20,'Kho lương đầy lại',v=>v.food=Math.max(v.food,v.people.length*3)],
 ward:['Cứu nạn','🔔 Chuông trừ tà',15,'Đuổi sói trong 4 phút',v=>{v.ward=now+240;for(const w of foes)if(w.v===v)w.life=0}],
 tornado:['Thần phạt','🌪️ Lốc xoáy',30,'Cuốn bay một nhà địch',(v,e)=>{const h=pick(e.houses.filter(h=>h.built));if(!h){const q=hitAt(e);pop(q.x,q.y,'🌪️',3)}raze(e,1,'bị lốc xoáy cuốn sập',h||e.hit);if(h){h.built=false;pop(h.x,h.y,'🌪️',3)}else e.food/=2}],
 pack:['Thần phạt','🐺 Gọi sói',20,'Bầy sói tràn vào làng địch',(v,e)=>{for(let k=0;k<5;k++)foes.push({v:e,x:(k?e.hit.x:hitAt(e).x)+40+k*10,y:e.hit.y,hp:22,cd:0,life:60,hit:0})}],
 discord:['Thần phạt','🗣️ Ly gián',25,'Dân địch muốn làm phản',(v,e)=>e.loyal=Math.max(0,e.loyal-50)],
 armor:['Quặng hiếm','🌋 Giáp dung nham',30,'Quân chịu đòn tốt hơn mãi mãi',v=>v.armor=.65,'armor']});
// viện binh: người được gọi tới, hết hạn thì rời làng; đang Thánh Chiến thì vào trận luôn
function summon(v,n,name,badge,str,tough,secs,big){for(let k=0;k<n;k++){const u=person(v,200,v.temple.x+rand(-25,25),v.temple.y+rand(10,35));
  Object.assign(u,{summoned:true,name:secs?name:u.name,badge,str,tough,big,job:'war',die:1e9,merc:secs?now+secs:0,trait:'Dũng cảm'});v.people.push(u);pop(u.x,u.y-20,'✨',1.5);
  const F=fights.find(F=>F.big&&(F.a===v||F.b===v&&!F.clone));if(F){const s=F.a===v?-1:1;u.war={x:u.x,y:u.y};u.x=F.x+s*90;u.y=F.y+rand(-40,40);(s<0?F.A:F.B).push(u)}}}
const help=(title,cost,desc,...a)=>['Viện binh',title,cost,desc,v=>summon(v,...a)];
Object.assign(CARDS,{
 merc:help('💰 Đánh thuê',25,'5 lính thuê trong 3 phút',5,'Lính thuê','💰',9,1.5,180),
 hero:help('🦸 Dũng sĩ',30,'Một dũng sĩ trong 4 phút',1,'Dũng sĩ','🦸',20,5,240,1.3),
 guard:help('🛡️ Cận vệ',25,'3 cận vệ trong 5 phút',3,'Cận vệ','🛡️',11,3,300),
 giant:help('🗿 Khổng lồ',40,'Người khổng lồ trong 2 phút',1,'Khổng lồ','🗿',30,9,120,2.2),
 archer:help('🏹 Cung thủ',20,'4 cung thủ trong 3 phút',4,'Cung thủ','🏹',12,1,180),
 settlers:help('🧳 Di dân',25,'6 người xin nhập làng',6,'Di dân','',6,1,0),
 merchant:['Cứu nạn','🐫 Thương nhân',15,'Đổi về lương, gỗ, đá',v=>{v.food+=v.people.length;v.wood+=60;v.stone+=30}],
 hymn:['Phước lành','📿 Thánh ca',0,'Thêm 35 tín ngưỡng',v=>v.faith=Math.min(100,v.faith+35)],
 forest:['Phước lành','🌳 Hồi sinh rừng',20,'Rừng đã chặt mọc lại ngay',v=>{for(const g of gone)g.t=0}],
 fire:['Thần phạt','🔥 Hỏa thiêu',25,'Đốt nửa kho lương địch',(v,e)=>{e.food/=2;for(let k=0;k<14;k++)pop((k?e.hit.x:hitAt(e).x)+rand(-40,40),e.hit.y+rand(-30,30),'🔥',3)}],
 blight:['Thần phạt','🥀 Mất mùa',20,'Ruộng địch héo 2 phút',(v,e)=>e.blight=now+120]});
// bậc hiếm: 0 Thường, 1 Hiếm, 2 Sử thi, 3 Huyền thoại (không có trong danh sách là Thường)
const RARE={courage:1,cure:1,blessrain:1,ward:1,merc:1,archer:1,settlers:1,curse:1,discord:1,fire:1,plow:1,wall:1,guard:2,hero:2,meteor:2,tornado:2,pack:1,blade:2,armor:2,giant:3};
const WEIGHT=[10,5,2,.7];
// rút n thẻ, thẻ càng hiếm càng khó gặp
function draft(v,n,held){const pool=Object.keys(CARDS).filter(k=>!CARDS[k][5]||!v[CARDS[k][5]]&&!held.includes(k)),out=[];
  while(out.length<n&&pool.length){let r=Math.random()*pool.reduce((s,k)=>s+WEIGHT[RARE[k]|0],0),i=0;while((r-=WEIGHT[RARE[pool[i]]|0])>0&&i<pool.length-1)i++;out.push(...pool.splice(i,1))}return out}
// thần máy: chọn lá quý nhất đủ tiền rồi dùng ngay
function rivals(dt){for(const v of alive()){if(v.me||(v.next-=dt)>0)continue;v.next=rand(100,150);
  const k=draft(v,9,[]).filter(k=>CARDS[k][0]!=='Công trình'&&v.faith>=CARDS[k][2]&&(CARDS[k][0]!=='Thần phạt'||now>300)).sort((a,b)=>(RARE[b]|0)-(RARE[a]|0))[0];if(!k)continue;
  const c=CARDS[k],bad=c[0]==='Thần phạt',e=foe(v);if(bad&&!e)continue;v.faith-=c[2];c[4](v,e);
  if(bad){e.safe=now+90;announce(e.me?e:mine(),`⚠️ Thần ${v.name} giáng ${c[1]} xuống ${e.me?'làng bạn':e.name}`)}else log(mine(),`🃏 Thần ${v.name} dùng ${c[1]}`)}}
let hand=[],offer=null,cardT=30;
function deal(dt){const v=mine();if((cardT-=dt)>0||!v||!v.people.length)return;cardT=30;
  const B=Object.keys(CARDS).filter(k=>CARDS[k][0]==='Công trình'&&k!=='temple').sort(()=>Math.random()-.5).slice(0,2);if(Math.random()<.35)B[1]='temple';
  offer=[...B,...draft(v,9,hand).filter(k=>CARDS[k][0]!=='Công trình').slice(0,1)]}
function take(k){if(!offer?.includes(k))return;offer=null;hand.push(k);if(hand.length>7)hand.splice(hand.findIndex(c=>!free[c]),1)}
const targets=()=>alive().filter(q=>!q.me).map(q=>({i:q.i,name:q.name,race:q.race,n:q.people.length,power:q.power,safe:Math.max(0,Math.ceil((q.safe||0)-now))}));
function play(i,to){const v=mine(),k=hand[i],c=CARDS[k];if(!c||!v.people.length)return'';if(v.faith<c[2])return'Chưa đủ tín ngưỡng';
  const F=fights.find(F=>F.big&&(F.a===v||F.b===v&&!F.clone));if(F&&(F.used||0)>=2)return'Mỗi trận chỉ dùng 2 thẻ';
  const e=c[0]==='Thần phạt'?V[to]:foe(v);if(c[0]==='Thần phạt'&&(!e||!e.people.length||e.safe>now))return'Địch đang được che chở, thử lại sau';if(F)F.used=(F.used||0)+1;
  v.faith-=c[2];hand.splice(i,1);c[4](v,e);if(c[0]==='Thần phạt')e.safe=now+90;announce(v,c[1]+(c[0]==='Thần phạt'?' giáng xuống '+e.name:' đã ban'));return''}
function result(){const v=mine();if(!v)return null;const n=alive().length;
  return v.placed&&(!v.people.length||v.power<=0)?{win:false,rank:n+1}:n===1?{win:true,rank:1}:null}
const pop=(x,y,e,t=1.2)=>{if(fx.length<150)fx.push({x,y,e,t,m:t})};
const log=(v,s)=>{if(v.me){logs.unshift(s);logs.length=Math.min(logs.length,4)}};
function person(v,age,x,y){const g=Math.random()<.5?0:1;
 
  const ho=pick(HO[v.race].split(','));
  return{ho,gen:1,x:x??v.x+rand(-80,80),y:y??v.y+rand(-60,70),life:v.r.life,age:age*v.r.life,die:rand(480,720)*v.r.life,g,name:named(v.race,g,ho,1),story:[],tough:1+Math.random()*.6,job:pick(JOBS),hp:10,str:rand(3,10)|0,spd:rand(3,10)|0,dil:rand(3,10)|0,kids:0,trait:pick(TRAITS),t:null,wait:rand(0,3),load:null,hit:0,ph:rand(0,6)}}
function claim(i,x,y){const cx=x/C|0,cy=y/C|0;
  for(let b=cy-1;b<=cy+1;b++)for(let a=cx-1;a<=cx+1;a++)if(!own[b*G+a]&&M.m[(b*8+4)*N+a*8+4])own[b*G+a]=i+1}
function survey(v){const c={x:v.x/T|0,y:v.y/T|0};
    for(let y=-80;y<=80;y++)for(let x=-80;x<=80;x++){const t=M.m[(c.y+y)*N+c.x+x],d=Math.hypot(x,y),q={x:(c.x+x)*T,y:(c.y+y)*T};
      if(t===FOREST&&d>18&&d<75)v.forest.push(q);else if(t===STONE&&d<75)v.rocks.push(q);else if(t===1&&d<45)v.shore.push(q);
      else if(t===GRASS&&d>6&&d<32&&x%9===0&&y%8===0)v.spots.push(q)}
    v.spots.sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y));
    v.temple=v.spots.shift()||{x:v.x,y:v.y};
    v.houses=v.spots.splice(0,9);v.fields=v.spots.splice(0,22);
    v.fires=[0,1,2,3].map(n=>{const a=n*1.571+.785;let R=165,x,y;do{x=v.x+Math.cos(a)*R;y=v.y+Math.sin(a)*R;R-=15}while(R>30&&M.m[(y/T|0)*N+(x/T|0)]!==GRASS);return{x,y}});}
// đông dân thì một nhóm đi lập làng mới, có đền, ruộng, nhà và lửa trại riêng
function split(v){if(v.towns.length>=2||v.people.length<40+v.towns.length*30||v.wood<30||v.vote||v.revolt||night())return;
  for(let n=0;n<40;n++){const a=rand(0,6.28),R=rand(260,380),x=v.x+Math.cos(a)*R,y=v.y+Math.sin(a)*R;
    if(M.m[(y/T|0)*N+(x/T|0)]!==GRASS||V.some(q=>[q,...q.towns].some(c=>Math.hypot(c.x-x,c.y-y)<250)))continue;
    const c={x,y,forest:[],rocks:[],shore:[],spots:[]};survey(c);if(c.fields.length<8||c.houses.length<4)continue;
    const team=v.people.filter(u=>!u.role&&!u.royal&&!u.badge&&!u.war&&!u.quest&&!u.sick&&grown(u)).sort(()=>Math.random()-.5).slice(0,12);if(team.length<8)return;
    c.n=v.towns.length+1;c.town=c;c.houses.forEach((h,i)=>{h.town=c;h.built=i<2});v.houses.push(...c.houses);v.towns.push(c);v.wood-=30;
    for(const u of team){u.town=c;u.t=null;u.wait=0;mem(u,'rời quê đi lập làng mới')}
    claim(v.i,x,y);announce(v,`🏕️ ${team.length} người đi lập làng mới`);return}}
// thiên tai: báo trước 30 giây. Cháy rừng dập bằng mưa, lũ và động đất thì che chở làng
const DIS={fire:['🔥','Cháy rừng'],flood:['🌊','Lũ lụt'],quake:['🌋','Động đất']};
let dis=null,disT=240;
const wet=v=>v.rain>0||sky==='rain'||sky==='storm';
function shield(v=mine()){if(!dis||dis.v!==v||dis.on||dis.safe||dis.k==='fire'||v.faith<20)return;v.faith-=20;dis.safe=true;log(v,'🛡️ Thần che chở làng')}
function disaster(dt){
  if(!dis){if((disT-=dt)>0)return;disT=rand(110,180);const L=alive().filter(v=>v.people.length>30);if(!L.length)return;
    const v=Math.random()<.45&&L.includes(mine())?mine():pick(L),c=pick([v,...v.towns]),k=pick(Object.keys(DIS));
    dis={k,v,x:c.x+rand(-50,50),y:c.y+rand(-40,40),t:30,on:0};announce(v,`${DIS[k][0]} ${DIS[k][1]} sắp ập tới ${v.me?'làng bạn':v.name}!`);return}
  const v=dis.v,[icon,name]=DIS[dis.k],near=r=>v.people.filter(q=>Math.hypot(q.x-dis.x,q.y-dis.y)<r);
  if(!dis.on){dis.t-=dt;if(!v.me&&!dis.bot){dis.bot=1;if(Math.random()<.5){if(dis.k==='fire')v.rain=40;else if(v.faith>=20){v.faith-=20;dis.safe=true}}}
    if(dis.t>0)return;
    if(dis.safe||dis.k==='fire'&&wet(v)){log(v,`✅ Làng thoát nạn ${name.toLowerCase()}`);dis=null;return}
    dis.on=1;dis.t=dis.k==='fire'?14:4;for(const b of v.builds.filter(b=>Math.hypot(b.x-dis.x,b.y-dis.y)<120).slice(0,2))wreck(v,b,90,'bị thiên tai phá');
    if(dis.k==='flood')v.food*=.6;
    if(dis.k!=='fire'){v.houses.filter(h=>h.built&&Math.hypot(h.x-dis.x,h.y-dis.y)<150).slice(0,dis.k==='quake'?3:1).forEach(h=>{h.built=false;pop(h.x,h.y,'💥',3)});
      for(const q of near(100).slice(0,dis.k==='quake'?6:4)){q.hp-=rand(3,9);q.inside=false;if(q.hp<=0)die(v,q,name.toLowerCase())}}
    return}
  for(let k=0;k<3;k++)if(Math.random()<dt*6)pop(dis.x+rand(-80,80),dis.y+rand(-55,55),icon,1.2);
  if(dis.k==='fire'){if(wet(v)){log(v,'🌧️ Mưa đã dập tắt đám cháy');dis=null;return}
    for(const q of near(75)){q.hp-=dt*.6;q.inside=false;if(q.hp<=0)die(v,q,'chết cháy')}
    if(Math.random()<dt*.15){const h=v.houses.find(h=>h.built&&Math.hypot(h.x-dis.x,h.y-dis.y)<100);if(h)h.built=false}}
  if((dis.t-=dt)<0)dis=null}
// sự kiện thiên thạch: rơi giữa đảo, mỗi lần chỉ có vài mảnh, làng nào đến trước lấy trước
let met=null,metT=100;
function meteorite(dt){
  if(!met){if((metT-=dt)>0)return;metT=rand(150,210);const c=N/2|0;let x=c,y=c;
    for(let r=0;r<200&&M.m[y*N+x]!==GRASS;r++){x=c+(rand(-r,r)|0);y=c+(rand(-r,r)|0)}
    met={x:x*T,y:y*T,left:8,fall:3,life:120};for(const v of alive()){if(v.people.length<8)continue;
      v.people.filter(q=>grown(q)&&!q.role&&!q.war&&!q.sick&&!q.quest&&!q.load).sort(()=>Math.random()-.5).slice(0,4).forEach(q=>{q.trek=met;q.inside=false})}
    announce(mine(),'☄️ Thiên thạch đang rơi giữa đảo!');return}
  if(met.fall>0){if((met.fall-=dt)<=0)for(let k=0;k<30;k++)pop(met.x+rand(-60,60),met.y+rand(-40,40),'💥',2);return}
  if((met.life-=dt)<0||met.left<=0){for(const v of V)for(const q of v.people)if(q.trek===met)q.trek=null;met=null}}
// công trình: [biểu tượng, tên, tầm, [gỗ,đá,tín ngưỡng], mô tả, màu]
const BUILD={tower:['🏹','Tháp tên',90,[30,20,10],'Bắn thú dữ và quân địch đến gần','#8d9298'],
 spring:['⛲','Suối sinh lực',80,[20,25,20],'Người đứng gần được hồi máu, khỏi bệnh','#4fc3f7'],
 granary:['🌾','Kho lương',150,[40,10,10],'Ruộng gần kho được mùa hơn, nhất là mùa Đông','#e0c04a'],
 forge:['⚒️','Lò rèn',170,[25,30,10],'Đào mỏ, đốn gỗ gần lò được thêm quặng','#e0703c'],
 statue:['🗿','Tượng thần',80,[15,35,0],'Người qua lại gần tượng sinh thêm tín ngưỡng','#d9d2c0'],
 beacon:['🔥','Đài lửa',110,[35,10,10],'Thú dữ không dám lại gần','#ff7a2a']};
// trại của thẻ viện binh: [quân mỗi đợt, tên, huy hiệu, sức, chịu đòn, giây ở lại, cỡ]
const CAMP={merc:[5,'Lính thuê','💰',9,1.5,180],hero:[1,'Dũng sĩ','🦸',20,5,240,1.3],guard:[3,'Cận vệ','🛡️',11,3,300],
 giant:[1,'Khổng lồ','🗿',30,9,120,2.2],barracks:[5,'Bộ binh','⚔️',10,2,0],cavalry:[3,'Kỵ binh','🐎',12,2.2,0],catapult:[2,'Xe bắn đá','🪨',14,2.5,0],archer:[4,'Cung thủ','🏹',12,1,180],settlers:[3,'Di dân','',6,1,0]};
const CAMPNAME={merc:['💰','Trại đánh thuê'],hero:['🦸','Võ đường dũng sĩ'],guard:['🛡️','Doanh cận vệ'],giant:['🗿','Hang khổng lồ'],archer:['🏹','Trại cung thủ'],settlers:['🧳','Nhà đón khách'],barracks:['⚔️','Trại lính'],cavalry:['🐎','Trại kỵ binh'],catapult:['🪨','Xưởng bắn đá']};
for(const[k,c]of[['barracks',18],['cavalry',28],['catapult',35]])CARDS[k]=['Viện binh','',c,'',null];
for(const k in CAMP){const[i,n]=CAMPNAME[k],c=CAMP[k];BUILD[k]=[i,n,45,[0,0,0],`Gọi ${c[0]} ${c[1].toLowerCase()} mỗi đợt, đủ 3 đợt thì trại dỡ`,'#c0392b'];
  CARDS[k][1]=i+' '+n;CARDS[k][3]=BUILD[k][4]+'. Bạn chọn chỗ đặt';CARDS[k][4]=v=>autoBuild(v,k)}
let ghost=null,bT=0,free={};
const TS=48,SQUAD={fire:[2,4,6],merc:[3,5,7],hero:[1,2,3],guard:[2,3,4],giant:[1,1,2],archer:[3,4,6],barracks:[4,6,9],cavalry:[2,4,5],catapult:[1,2,3]};
for(const[k,i,n,c,d,col]of[['temple','🏛️','Thần điện',0,'Sinh tín ngưỡng, có vua, hoàng hậu, tư tế; bắn kẻ địch. Mất là thua','#f0c850'],
 ['farm','🌾','Ruộng',10,'Sinh lương mỗi giây, dân ra làm','#c9a24a'],['house','🏠','Nhà',15,'Thêm 5 dân, sức chứa 10 mỗi cấp','#b5653a'],
 ['fire','🔥','Lửa trại',15,'Lính tuần canh, thú không dám gần','#ff7a2a'],['store','📦','Kho',12,'Chứa nhiều lương và tài nguyên hơn','#8a6a4a']]){
  BUILD[k]=[i,n,k==='temple'?110:k==='fire'?90:60,[0,0,0],d,col];CARDS[k]=['Công trình',i+' '+n,c,d,v=>autoBuild(v,k)]}
for(const k of['tower','spring','granary','forge','statue']){const b=BUILD[k];CARDS[k]=['Công trình',b[0]+' '+b[1],b[3][2]+10,b[4],v=>autoBuild(v,k)]}
delete BUILD.beacon;
const INFO={barracks:'Bộ binh đông, đánh gần',cavalry:'Kỵ binh chạy rất nhanh',catapult:'Bắn công trình từ xa, rất mạnh; yếu khi bị áp sát',archer:'Cung thủ bắn người từ xa',settlers:'Đón thêm 3 di dân mỗi cấp'};
for(const k in CAMP){CARDS[k][0]='Công trình';CARDS[k][3]=BUILD[k][4]=INFO[k]||'Trại nuôi một đội lính, chết thì tuyển lại'}
const HPMAX=b=>(b.k==='temple'?[300,500,800]:[120,220,340])[b.lv-1];
const tile=(x,y)=>[x/TS|0,y/TS|0],key=(x,y)=>tile(x,y).join(),mid=n=>n*TS+TS/2;
const good=(x,y)=>M.m[(y/T|0)*N+(x/T|0)]===GRASS||M.m[(y/T|0)*N+(x/T|0)]===FOREST;
const bAt=(v,x,y)=>v.builds.find(b=>key(b.x,b.y)===key(x,y));
function addLand(v,x,y){v.land.add(key(x,y));claim(v.i,x,y)}
function canPlace(v,k,x,y){if(!good(x,y))return false;if(!v.placed)return k==='temple'&&Math.hypot(x-v.x,y-v.y)<500;
  const b=bAt(v,x,y);return k!=='temple'?v.land.has(key(x,y))&&(!b||b.k===k&&b.lv<3):b?.k==='temple'&&b.lv<3}
function recruit(v,x,y,n){for(let j=0;j<n;j++){const u=person(v,rand(155,260),x+rand(-20,20),y+rand(5,28));v.people.push(u);pop(u.x,u.y-20,'✨',1.5)}}
function found(v,x,y){v.x=x;v.y=y;Object.assign(v,{spots:[],forest:[],rocks:[],shore:[]});survey(v);v.temple={x,y};v.houses=[];v.fields=[];v.fires=[{x,y:y+30}];v.placed=true;
  recruit(v,x,y,3);const[k,p,q]=v.people;k.g=0;q.g=1;k.name=named(v.race,0,k.ho,1);q.name=named(v.race,1,q.ho,1);p.job='priest';p.tough=1.5;
  k.role='king';q.role='queen';k.job=q.job='chief';k.tough=3;q.tough=2;k.mate=q;q.mate=k;v.ruler=k;v.consort=q;v.dynasty=0;v.hist=[{n:'Vua '+k.name,how:'lập làng',from:1}];
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)addLand(v,x+a*TS,y+b*TS)}
function raise(v,k,x,y){const[tx,ty]=tile(x,y);x=mid(tx);y=mid(ty);
  if(k==='temple'&&!v.placed){found(v,x,y);if(v.me){free={farm:1,house:1,fire:1,store:1}}}
  let b=bAt(v,x,y);if(b)b.lv++;else v.builds.push(b={k,x,y,lv:1,next:0});b.hp=HPMAX(b);
  if(k==='house'){v.houses.push({x,y,built:true,b,hide:1});recruit(v,x,y,5)}
  if(k==='farm')for(const[a,c]of[[-12,-10],[12,-10],[-12,10],[12,10]])v.fields.push({x:x+a,y:y+c,b,hide:b.lv>1});
  if(k==='fire')v.fires.push({x,y:y+8,b});
  if(k==='settlers')recruit(v,x,y,3);
  pop(x,y-24,b.lv>1?'⬆️':'✨',2);log(v,`🏗️ ${b.lv>1?'Nâng cấp':'Dựng'} ${BUILD[k][1]} cấp ${b.lv}`)}
function autoBuild(v,k){const L=[...v.land].map(s=>s.split(',').map(n=>mid(+n))).filter(([x,y])=>canPlace(v,k,x,y));if(!L.length)return;const c=p=>Math.hypot(p[0]-2048,p[1]-2048)+rand(0,v.me?999:110);const fresh=L.filter(p=>!bAt(v,...p)),P=fresh.length&&Math.random()<.75?fresh:L;raise(v,k,...P.map(p=>[c(p),p]).sort((a,b)=>a[0]-b[0])[0][1])}
const price=(v,k)=>v.me&&free[k]?0:CARDS[k][2];
function place(k,card){const v=mine();if(v.faith<price(v,k))return'Chưa đủ tín ngưỡng';ghost={k,card,x:mid(tile(v.x,v.y)[0]),y:mid(tile(v.x,v.y)[1])};return''}
function aim(x,y){if(ghost){const[a,b]=tile(x,y);ghost.x=mid(a);ghost.y=mid(b)}}
function confirm(){const v=mine(),g=ghost;if(!g)return'';if(hand[g.card]!==g.k){ghost=null;return''}
  if(!canPlace(v,g.k,g.x,g.y))return v.placed?'Đặt vào ô trống trong lãnh thổ, hoặc đè lên công trình cùng loại để nâng cấp (tối đa cấp 3)':'Đặt Thần điện lên đất liền gần nơi xuất phát';
  const c=price(v,g.k);if(v.faith<c)return'Chưa đủ tín ngưỡng';v.faith-=c;if(free[g.k])free[g.k]--;hand.splice(g.card,1);ghost=null;raise(v,g.k,g.x,g.y);return''}
const nearBuild=(v,k,x,y)=>v.builds.some(b=>b.k===k&&Math.hypot(b.x-x,b.y-y)<BUILD[k][2]+50);
function wreck(v,b,d,why){if(!v.builds.includes(b))return;b.hp-=d;pop(b.x+rand(-15,15),b.y-rand(5,25),'-'+Math.round(d),.7);if(b.hp>0)return;
  v.builds.splice(v.builds.indexOf(b),1);v.houses=v.houses.filter(h=>h.b!==b);v.fields=v.fields.filter(h=>h.b!==b);v.fires=v.fires.filter(h=>h.b!==b);if(!v.fires.length)v.fires=[{x:v.x,y:v.y+30}];
  for(let j=0;j<10;j++)pop(b.x+rand(-20,20),b.y-rand(0,28),'💥',2);announce(v,`🏚️ ${BUILD[b.k][1]} của ${v.me?'làng bạn':v.name} ${why}`);
  if(b.k==='temple'){v.land.clear();v.war=null;v.power=0;v.people.length=0;v.builds.length=0;v.houses=[];v.fields=[];for(let i=0;i<own.length;i++)if(own[i]===v.i+1)own[i]=0;announce(v,`☠️ Thần điện sụp đổ, ${v.me?'làng bạn':v.name} bị loại`)}}
const cap=v=>Math.min(CAP,3+v.builds.reduce((s,b)=>s+(b.k==='house'?b.lv*10:0),0));
const stock=v=>150+v.builds.reduce((s,b)=>s+(b.k==='store'?[200,500,1000][b.lv-1]:0),0);
// số máu, sát thương hiện ra cho dễ thấy
const hurt=(v,q,d,why)=>{q.hp-=d/(q.tough||1);q.hit=.3;pop(q.x+rand(-6,6),q.y-18,'-'+Math.max(1,Math.round(d*10)),.7);if(q.hp<=0)die(v,q,why)};
// đánh và làm việc được kinh nghiệm; lên cấp thì mạnh và trâu hơn (tối đa cấp 10)
function gain(u,n){u.lv=u.lv||1;u.xp=(u.xp||0)+n;if(u.lv<10&&u.xp>=u.lv*6){u.xp-=u.lv*6;u.lv++;u.str+=1;u.tough=(u.tough||1)+.12;u.hp=10;pop(u.x,u.y-28,'⬆️ Cấp '+u.lv,1.4)}}
const strike=(v,u,w,q,d)=>{hurt(w,q,d,'tử trận');gain(u,w.people.includes(q)?1:5)};
// chỉ lính và quân do trại gọi ra mới được đi đánh
const soldiers=v=>v.people.filter(u=>grown(u)&&!u.role&&!u.raid&&u.home?.k!=='fire'&&(u.home||u.job==='war'));
const ownerAt=(k,not)=>alive().find(q=>q!==not&&q.land.has(k));
// chạm mặt: có ô của mình cách ô địch không quá 4 ô
function contact(v){const E=[];for(const q of alive())if(q!==v)for(const s of q.land)E.push(s.split(',').map(Number));
  return[...v.land].some(s=>{const[a,b]=s.split(',').map(Number);return E.some(([x,y])=>Math.abs(x-a)<6&&Math.abs(y-b)<6)})}
function campaign(v,x,y){const e=ownerAt(key(x,y),v);if(!e)return'Chạm vào một ô trong lãnh thổ địch';const L=soldiers(v);if(L.length<3)return'Cần ít nhất 3 lính. Dựng trại lính hoặc chờ dân lớn';
  let from,bd=1e9;for(const s of v.land){const[a,b]=s.split(',').map(n=>mid(+n)),d=Math.hypot(a-x,b-y);if(d<bd){bd=d;from={x:a,y:b}}}
  const[a,b]=tile(x,y),war=v.war={e,x:mid(a),y:mid(b),from,go:now+6,end:now+150};for(const u of L){u.raid=war;u.inside=false}
  announce(v,`⚔️ ${L.length} quân ${v.me?'bạn':v.name} tập trung đánh ${e.me?'làng bạn':e.name}`);return''}
function raids(dt){const foe={},held={};for(const v of V){const W=v.war;if(W&&(now>W.end||!W.e.people.length||!v.people.some(u=>u.raid===W))){for(const u of v.people)if(u.raid===W){u.raid=null;u.t=null}v.war=null}
    for(const u of v.people){u.defend=false;const R=u.raid;if(!R)continue;if(R!==v.war||u.hp<3){u.raid=null;u.t=null;continue}
      const e=R.e;u.doing='raid';u.cd=(u.cd||0)-dt;u.inside=false;
      const sp=u.kind==='cav'?100:u.kind==='cat'?38:55,reach=u.kind==='arc'?85:28;
      if(now<R.go){move(u,R.from.x+Math.cos(u.ph)*26,R.from.y+Math.sin(u.ph)*18,sp+15,dt);continue}
      (foe[e.i]||(foe[e.i]=[])).push([v,u]);
      const q=e.people.find(q=>!q.inside&&Math.abs(q.x-u.x)<reach&&Math.abs(q.y-u.y)<reach);
      if(q){if(u.cd<0){u.cd=1;strike(v,u,e,q,u.str*(u.kind==='cat'?.08:.25));pop(u.kind==='arc'?q.x:u.x,(u.kind==='arc'?q.y:u.y)-12,u.kind==='arc'?'➶':'⚔️',.4)}continue}
      if(u.kind==='cat'){const c=bAt(e,R.x,R.y),d=Math.hypot(R.x-u.x,R.y-u.y);if(c&&d<130){if(u.cd<0){u.cd=2;pop((u.x+c.x)/2,(u.y+c.y)/2-30,'🪨',.5);wreck(e,c,u.str*4,'bị xe bắn đá phá');gain(u,1)}continue}}
      if(!move(u,R.x+Math.cos(u.ph)*16,R.y+Math.sin(u.ph)*11,sp,dt))continue;
      const b=bAt(e,R.x,R.y);if(b){if(u.cd<0){u.cd=1;wreck(e,b,u.str,'bị quân địch phá');gain(u,1)}}else held[v.i]=(held[v.i]||0)+1}}
  // đứng đủ lâu trên ô trống của địch thì ô đổi chủ, rồi tiến sang ô địch kế bên
  for(const v of V){const W=v.war;if(!W||!held[v.i])continue;const k=key(W.x,W.y);W.hold=(W.hold||0)+dt*Math.min(3,held[v.i]);if(W.hold<8&&W.e.land.has(k))continue;W.hold=0;
    if(W.e.land.has(k)){W.e.land.delete(k);own[(W.y/C|0)*G+(W.x/C|0)]=0;addLand(v,W.x,W.y);W.from={x:W.x,y:W.y};pop(W.x,W.y-20,'🚩',2);log(v,'🚩 Chiếm được một ô của '+W.e.name);log(W.e,'⚠️ Mất một ô đất')}
    let next,bd=150;for(const s of W.e.land){const[a,b]=s.split(',').map(n=>mid(+n)),d=Math.hypot(a-W.x,b-W.y)-(bAt(W.e,a,b)?20:0);if(d<bd){bd=d;next={x:a,y:b}}}
    if(next){W.x=next.x;W.y=next.y;W.end=Math.max(W.end,now+40)}else W.end=now}
  for(const v of V){const A=foe[v.i];if(!A)continue;for(const u of v.people){if(u.raid||!(u.home||u.job==='war'||u.job==='hunt')||!grown(u))continue;
      let t,td=260;for(const[w,q]of A){const d=Math.hypot(q.x-u.x,q.y-u.y);if(d<td&&w.people.includes(q)){td=d;t=[w,q]}}if(!t)continue;u.defend=true;u.inside=false;u.doing='fight';u.cd=(u.cd||0)-dt;
      if(move(u,t[1].x+8,t[1].y,40+u.spd,dt)&&u.cd<0){u.cd=1;strike(v,u,t[0],t[1],u.str*.3)}}}}
// vua mở đất: chỗ sạch thú thì vua tới cắm mốc, còn thú thì thợ săn, lính đi dọn trước
function expand(v){if(v.land.size>=150||night()||v.ruler?.claim||v.people.some(u=>u.clear))return;
  const out=[];for(const s of v.land){const[a,b]=s.split(',').map(Number);for(const[x,y]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(!v.land.has(x+','+y)&&good(mid(x),mid(y))&&!own[(mid(y)/C|0)*G+(mid(x)/C|0)]|0||!v.land.has(x+','+y)&&good(mid(x),mid(y))&&own[(mid(y)/C|0)*G+(mid(x)/C|0)]===v.i+1)out.push({x:mid(x),y:mid(y)})}
  for(let n=out.length;n--;)if(!v.builds.some(b=>Math.abs(b.x-out[n].x)<=96&&Math.abs(b.y-out[n].y)<=96))out.splice(n,1);
  if(!out.length)return;const F=v.builds[v.builds.length-1]||v;out.sort((p,q)=>Math.hypot(p.x-F.x,p.y-F.y)-Math.hypot(q.x-F.x,q.y-F.y));const p=out[Math.random()*Math.min(4,out.length)|0];
  if(beasts.some(b=>Math.abs(b.x-p.x)<60&&Math.abs(b.y-p.y)<60)){const L=v.people.filter(u=>grown(u)&&!u.role&&!u.raid&&(u.job==='war'||u.job==='hunt')).slice(0,3);for(const u of L){u.clear={...p,t:25};u.inside=false}if(L.length)log(v,'🧹 Thợ săn đi dọn thú để mở đất')}
  else if(v.ruler&&v.people.includes(v.ruler))v.ruler.claim=p}
function works(dt){for(const w of foes)for(const b of w.v.builds)if(b.k==='fire'){const d=Math.hypot(w.x-b.x,w.y-b.y);if(d<90&&d>1){w.x+=(w.x-b.x)/d*30*dt;w.y+=(w.y-b.y)/d*30*dt}}
  raids(dt);if((bT-=dt)>0)return;bT=.5;
  for(const v of alive()){if(!v.placed)continue;
    if(Math.random()<.1)expand(v);
    if(!v.me&&(v.think-=.5)<=0){v.think=rand(12,22);const k=pick(['barracks','cavalry','catapult','barracks','farm','farm','house','house','fire','store','temple','tower','spring','forge','statue','merc','archer','guard']);if(v.faith>=CARDS[k][2]){const n=v.builds.length+v.builds.reduce((s,b)=>s+b.lv,0);autoBuild(v,k);if(n!==v.builds.length+v.builds.reduce((s,b)=>s+b.lv,0))v.faith-=CARDS[k][2]}}
    for(const r of['food','wood','stone'])v[r]=Math.min(v[r],stock(v));
    for(const b of[...v.builds]){const R=BUILD[b.k][2]+(b.lv-1)*20,near=q=>Math.hypot(q.x-b.x,q.y-b.y)<R;
      if(b.k==='temple'||b.k==='tower'){const d=(b.k==='temple'?[3,5,8]:[2.5,4,6])[b.lv-1];let t=foes.find(near),o;if(!t)for(const q of V)if(q!==v&&(t=q.people.find(u=>(u.raid?.e===v||u.war)&&near(u)))){o=q;break}
        if(t){o?hurt(o,t,d,b.k==='temple'?'bị thần phạt':'trúng tên'):(t.hp-=d*2,t.hit=.3,pop(t.x,t.y-18,'-'+d*20,.7));pop(t.x,t.y-8,b.k==='temple'?'⚡':'➶',.4)}}
      else if(b.k==='farm')v.food+=[.5,1.2,2][b.lv-1]*season().farm*.5;
      else if(b.k==='spring'){for(const q of v.people)if(near(q)){q.hp=Math.min(10,q.hp+b.lv*.6);if(q.sick){q.sick=0;pop(q.x,q.y-18,'💧',1)}}}
      else if(b.k==='statue')v.faith=Math.min(100,v.faith+Math.min(10,v.people.filter(near).length)*.05*b.lv);
      if(SQUAD[b.k]&&(b.next-=.5)<=0&&v.people.filter(u=>u.home===b).length<SQUAD[b.k][b.lv-1]){b.next=b.k==='giant'?30:8;
        const c=CAMP[b.k]||[1,'Lính canh','🛡️',9,1.8];const at=Object.create(v);at.temple={x:b.x,y:b.y-12};summon(at,1,c[1],c[2],c[3]+b.lv*2,c[4],0,c[6]);const u=v.people[v.people.length-1];u.home=b;u.hp=10;u.kind={archer:'arc',cavalry:'cav',catapult:'cat'}[b.k];u.str+=v.era*2+(Math.random()*3|0);u.tough+=v.era*.3}}}}
// sương mù: chỉ thấy lãnh thổ của mình và vài ô quanh đó (bản đồ 4096, mỗi điểm mặt nạ 16)
let mask,fogN=-1;
function fog(cx,sx,sy,z){const v=mine();if(!v?.land||typeof document==='undefined')return;const m=met?1:0,n=v.land.size*2+m+v.builds.length*997;
  if(!mask){mask=document.createElement('canvas');mask.width=mask.height=256}
  if(n!==fogN){fogN=n;const g=mask.getContext('2d');g.globalCompositeOperation='source-over';g.fillStyle='#0b1018';g.fillRect(0,0,256,256);g.globalCompositeOperation='destination-out';
    g.fillStyle='rgba(0,0,0,1)';for(const s of v.land){const[a,b]=s.split(',').map(Number);g.fillRect(a*3-6,b*3-6,15,15)}for(const b of v.builds)g.fillRect(b.x/16-11,b.y/16-11,22,22);if(m)g.fillRect(met.x/16-7,met.y/16-7,14,14)}
  const o=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=true;const x=sx(0),y=sy(0),w=sx(4096)-x,h=sy(4096)-y;cx.drawImage(mask,x,y,w,h);
  cx.fillStyle='#0b1018';const W=cx.canvas.width,H=cx.canvas.height;if(x>0)cx.fillRect(0,0,x,H);if(y>0)cx.fillRect(0,0,W,y);if(x+w<W)cx.fillRect(x+w,0,W,H);if(y+h<H)cx.fillRect(0,y+h,W,H);cx.imageSmoothingEnabled=o;
  for(const q of V){const W=q.war;if(!W||!q.me&&!W.e.me)continue;const c=q.me?'#ffd84a':'#ff5a3c';cx.strokeStyle=c;cx.lineWidth=3;cx.setLineDash([10,7]);cx.lineDashOffset=-now*30;cx.beginPath();cx.moveTo(sx(W.from.x),sy(W.from.y));cx.lineTo(sx(W.x),sy(W.y));cx.stroke();cx.setLineDash([]);
    cx.font='24px system-ui';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('🚩',sx(W.x),sy(W.y));if(now<W.go)text(cx,'Tập trung quân '+Math.ceil(W.go-now)+'s',sx(W.from.x),sy(W.from.y)-20,13,c)}}
function init(map,players,wild,src){
  M=map;beasts=wild;foes=[];fx=[];logs=[];now=0;used=new Set();ecoT=0;sel=null;wolfIn=40;gone=[];dirty=[];fights=[];hand=[];offer=null;cardT=30;holy=450;pairs=null;round=0;bTimer=60;plagueT=300;sky='sun';skyT=40;banner=null;own=new Uint8Array(G*G);
  V=players.map((p,i)=>{const c=M.pos[i],r=RACE[p.race],v={...p,i,r,x:c.x*T,y:c.y*T,food:150,wood:30,stone:10,born:0,starve:0,houses:[],spots:[],fields:[],forest:[],rocks:[],shore:[],people:[]};
    survey(v);
    v.power=100;v.ev=rand(15,40);v.event=null;v.next=rand(60,120);v.faith=30;v.trust=60;v.rain=0;v.ask=12;
    v.towns=[];v.war=null;v.builds=[];v.ores=ORE.map(()=>0);v.era=0;v.loyal=70;v.think=5;
    v.land=new Set();v.placed=false;v.houses=[];v.fields=[];v.fires=[{x:v.x,y:v.y}];
    for(const j of['child','teen','adult','old','chief','farm','hunt','smith','war','priest']){const k=p.race+'-'+j;if(!img[k]&&typeof Image!=='undefined'){img[k]=new Image();img[k].src=src(p.race,j)}}
    return v});
  free={};hand=[];aiming=false;fogN=-1;for(const v of V)v.atk=rand(0,120);for(const v of V)if(v.me){raise(v,'temple',v.x,v.y);hand=['farm','house','fire','store']}else raise(v,'temple',v.x,v.y),['farm','house','fire','store'].forEach(k=>autoBuild(v,k));
  bosses=[];huntT=45;ghost=null;met=null;metT=100;dis=null;disT=240;for(const v of V){v.again=0;spawnBoss(v)}}
// tiểu sử: mỗi người nhớ vài chuyện đời mình
const mem=(u,s)=>{(u.story||(u.story=[])).push(`Ngày ${dayNo()}: ${s}`);if(u.story.length>6)u.story.splice(1,1)};
function chat(v,u){const q=v.people.find(q=>q!==u&&!q.inside&&Math.hypot(q.x-u.x,q.y-u.y)<20);if(!q)return;pop(u.x,u.y-22,'💬',1.5);
  if(Math.random()<.06&&!u.pal&&!q.pal){u.pal=q;q.pal=u;mem(u,'kết bạn với '+q.name);mem(q,'kết bạn với '+u.name)}
  else if(Math.random()<.02&&u.pal!==q){u.hate=q;q.hate=u;pop(u.x,u.y-22,'💢',2);mem(u,'cãi nhau to với '+q.name);mem(q,'bị '+u.name+' gây sự')}}
// sự kiện tự phát trong làng
function gather(v,k,at,secs){v.event={k,x:at.x,y:at.y,t:secs};for(const u of v.people)if(!u.inside&&u.t?.do!=='love'&&u.t?.do!=='guard'&&Math.random()<.4){u.t=null;u.wait=0}}
function happen(v,dt){const E=v.event;
  if(E){if(Math.random()<dt*2)pop(E.x+rand(-30,30),E.y+rand(-10,30),{lua:'🎶',cuoi:'🎉',tang:'🕯️',buon:'📦'}[E.k],1);if((E.t-=dt)<0)v.event=null;return}
  if((v.ev-=dt)>0)return;v.ev=rand(35,65);const P=v.people,r=Math.random();
  if(night()){gather(v,'lua',pick(v.fires),30);const o=pick(P.filter(u=>stage(v,u)==='old'))||pick(P);log(v,`🔥 ${o.name} kể chuyện bên lửa trại`);v.loyal=Math.min(100,v.loyal+5)}
  else if(r<.5){const free=g=>P.filter(u=>u.g===g&&!u.spouse&&!u.role&&!u.badge&&stage(v,u)==='adult'),a=pick(free(0)),b=pick(free(1));
    if(a&&b){a.spouse=b;b.spouse=a;mem(a,'cưới '+b.name);mem(b,'cưới '+a.name);gather(v,'cuoi',{x:v.temple.x,y:v.temple.y+35},22);log(v,`💒 Đám cưới của ${a.name} và ${b.name}`)}}
  else{gather(v,'buon',{x:v.x,y:v.y+20},22);const give=Math.min(v.food*.15,60);v.food-=give;v.wood+=give*.6|0;v.stone+=give*.3|0;log(v,'🐫 Thương nhân ghé làng đổi hàng')}}
// bốn mùa, mỗi mùa một ngày
const SEASON=[{n:'🌸 Xuân',farm:1,birth:1.4},{n:'🌻 Hạ',farm:1.2,birth:1},{n:'🍂 Thu',farm:1.6,birth:1},{n:'❄️ Đông',farm:.4,birth:.6}];
const season=()=>SEASON[(now/DAY|0)%4];
let ecoT=0,lastS=SEASON[0];
// sói hoang săn hươu cừu thỏ, no thì sinh con; săn quá tay thì thú cạn
function eco(dt){if(season()!==lastS){lastS=season();for(const v of V)log(v,lastS.n+' đã về')}
  if((ecoT-=dt)>0)return;ecoT=.5;const W=beasts.filter(b=>HUNT.includes(b.k));
  for(let n=0;n<12&&W.length;n++){const w=pick(W);
    if(night()){let t,tv;for(const v of V)if(Math.abs(w.x-v.x)<420&&Math.abs(w.y-v.y)<420)for(const u of v.people)if(!u.inside&&Math.abs(u.x-w.x)<60&&Math.abs(u.y-w.y)<60){t=u;tv=v}
      if(t&&tv.people.length>20&&foes.filter(f=>f.v===tv).length<4){const i=beasts.indexOf(w);if(i>=0){beasts.splice(i,1);foes.push({v:tv,k:w.k,x:w.x,y:w.y,hp:PRED[w.k].hp,cd:0,life:30,hit:0})}continue}}
    let p,bd=80;for(const b of beasts){if(!MEAT.includes(b.k))continue;const d=Math.abs(b.x-w.x)+Math.abs(b.y-w.y);if(d<bd){bd=d;p=b}}
    if(!p)continue;if(bd<14){beasts.splice(beasts.indexOf(p),1);pop(p.x,p.y,'🩸',1);if(W.length<(w.k==='wolf'?330:260)&&Math.random()<.25)beasts.push({...w})}
    else{w.dx=Math.sign(p.x-w.x)*1.6;w.dy=Math.sign(p.y-w.y)*1.1;w.f=w.dx<0?-1:1}}}
// boss rải quanh đảo: làng cử toán đi săn, người kết liễu được buff vĩnh viễn
const BOSS=[{n:'Sói Vương',k:'wolf'},{n:'Lợn Rừng Chúa',k:'boar'},{n:'Hươu Thần',k:'deer'},{n:'Hổ Chúa',k:'tiger',hp:600,dmg:6},{n:'Gấu Đại Vương',k:'bear',hp:800,dmg:5},{n:'Báo Đen',k:'leopard',hp:400,dmg:5,dark:1},
 {n:'Khỉ Đột Chúa',k:'ape',hp:650,dmg:6},{n:'Voi Ma Mút',k:'elephant',hp:950,dmg:6},{n:'Cá Sấu Chúa',k:'croc',hp:600,dmg:5}];
// aura riêng từng boss: màu (r,g,b) và hạt bay quanh
const AURA={wolf:['120,190,255','🌀'],boar:['255,140,60','💨'],deer:['255,230,120','✨'],tiger:['255,200,40','⚡'],bear:['200,140,90','🪨'],
 leopard:['180,90,255','🔮'],ape:['255,70,60','💢'],elephant:['170,235,255','❄️'],croc:['60,230,190','💧']};
// thú dữ: máu, đòn cắn, tốc độ, số con mỗi đợt (ngày; đêm thêm 1), thịt thu được
const PRED={wolf:{n:'sói',hp:22,dmg:2,sp:22,c:3,meat:4},boar:{n:'lợn rừng',hp:26,dmg:2,sp:22,c:3,meat:8},tiger:{n:'hổ',hp:45,dmg:2.8,sp:27,c:1,meat:14},
 bear:{n:'gấu',hp:65,dmg:3,sp:18,c:1,meat:20},leopard:{n:'báo',hp:30,dmg:2.2,sp:36,c:1,meat:8},
 ape:{n:'tinh tinh',hp:30,dmg:1.5,sp:30,c:3,meat:6,steal:6},elephant:{n:'voi',hp:120,dmg:3,sp:16,c:1,meat:35},rhino:{n:'tê giác',hp:80,dmg:3,sp:30,c:1,meat:22},
 croc:{n:'cá sấu',hp:55,dmg:2.8,sp:17,c:1,meat:14},snake:{n:'rắn độc',hp:12,dmg:1,sp:20,c:2,meat:2,venom:.12},fox:{n:'cáo',hp:14,dmg:1,sp:34,c:2,meat:3,steal:4}};
// loài biết đi săn mồi ngoài hoang dã, và loài bị săn
const HUNT=['wolf','tiger','bear','leopard','croc','snake','fox'],MEAT=['deer','sheep','rabbit','horse','bison','monkey','chicken'];
let bosses=[],huntT=45;
function spawnBoss(v){for(let n=0;n<30;n++){const a=rand(0,6.28),R=rand(260,380),x=v.x+Math.cos(a)*R,y=v.y+Math.sin(a)*R;
  if(M.m[(y/T|0)*N+(x/T|0)]!==GRASS)continue;const free=BOSS.filter(b=>!bosses.some(q=>q.n===b.n)),b=pick(free);bosses.push({...b,x,y,hp:b.hp||450,max:b.hp||450,cd:0,hit:0,home:v});return}}
function hunting(dt){
  if((huntT-=dt)<0){huntT=rand(30,50);if(!night())for(const v of V){if(v.people.length<30||v.people.some(u=>u.quest))continue;
      let B,bd=520;for(const b of bosses){const d=Math.hypot(b.x-v.x,b.y-v.y);if(d<bd){bd=d;B=b}}if(!B)continue;
      const team=v.people.filter(u=>grown(u)&&!u.war&&!u.role&&!u.sick&&(u.job==='war'||u.job==='hunt')).sort((a,b)=>b.str-a.str).slice(0,9);
      if(team.length<5)continue;for(const u of team){u.quest=B;u.inside=false}log(v,`🏹 ${team.length} thợ săn lên đường hạ ${B.n}`)}}
  for(const B of bosses){B.hit-=dt;B.cd-=dt;const att=[];for(const v of V)for(const u of v.people)if(u.quest===B&&!u.war&&Math.hypot(u.x-B.x,u.y-B.y)<34)att.push([v,u]);
    if(!att.length){B.hp=Math.min(B.max,B.hp+dt*8);continue}
    for(const[,u]of att){B.hp-=u.str*dt*.5;if(Math.random()<dt){u.hit=.2;pop(B.x+rand(-12,12),B.y-rand(8,28),'⚔️',.4)}}B.hit=.1;
    if(B.cd<0){B.cd=1.1;const[v,u]=pick(att);u.hp-=(B.dmg||4)/(u.tough||1);u.hit=.4;pop(u.x,u.y-10,'💥',.5);if(u.hp<=0)die(v,u,B.n+' vồ')}
    if(B.hp<=0){const alive=att.filter(([v,u])=>v.people.includes(u));if(alive.length)crownHero(...pick(alive),B);else B.hp=50}}
  for(const B of bosses.filter(b=>b.hp<=0)){for(let k=0;k<14;k++)pop(B.x+rand(-30,30),B.y-rand(0,30),'✨',2);for(const v of V)for(const u of v.people)if(u.quest===B)u.quest=null;
    bosses.splice(bosses.indexOf(B),1);B.home.again=now+rand(90,150)}
  for(const v of V)if(v.again&&v.again<now){v.again=0;spawnBoss(v)}}
function crownHero(v,u,B){u.boss=(u.boss||0)+1;u.str+=5;u.spd+=2;u.tough=(u.tough||1)+.5;u.big=Math.min(2.2,Math.max(u.big||1,1.35)+(u.boss>1?.1:0));
  v.food+=60;mem(u,'hạ '+B.n+', được tôn làm Anh hùng');announce(v,`🏅 Anh hùng ${u.name} đã hạ ${B.n}!`)}
// vòng sáng dưới chân: mỗi boss hạ được thêm một vòng; người triệu hồi có vòng cam
const RING=['#ffd84a','#ff6a3c','#ff4fd8','#62d8ff','#8dff6a'];
function rings(cx,u,x,y,z,t){const list=RING.slice(0,Math.min(5,u.boss||0));if(u.summoned)list.unshift('#ff9d45');
  list.forEach((c,i)=>{const r=(8+i*3.2)*z*(u.big||1)*(1+Math.sin(t*4+i)*.05);cx.beginPath();cx.ellipse(x,y,r,r*.45,0,0,7);
    if(!i){cx.globalAlpha=.3;cx.fillStyle=c;cx.fill()}cx.globalAlpha=.95;cx.strokeStyle=c;cx.lineWidth=Math.max(1,1.3*z);cx.stroke();cx.globalAlpha=1})}
// chọn việc tiếp theo: ai cũng có chỗ làm riêng, chọn nơi ít người nhất
const walk=(x,y)=>!!M.m[(y/T|0)*N+(x/T|0)];
function around(c,r1,r2){for(let k=0;k<8;k++){const a=rand(0,6.28),R=rand(r1,r2),x=c.x+Math.cos(a)*R,y=c.y+Math.sin(a)*R*.75;if(walk(x,y))return{x,y}}return{x:c.x,y:c.y}}
function plan(v,u){
  if(u.home){u.t={...around(u.home,8,60),do:'guard'};return}
  if(u.town&&(u.role||u.royal))u.town=null;
  const all=v;if(u.town)v=Object.assign(Object.create(all),u.town);
  const s=stage(all,u),vip=u.role||u.royal,house=()=>pick(all.houses.filter(h=>h.built&&h.town===(u.town||undefined)));
  if(v.vote){u.t={x:v.temple.x+rand(-60,60),y:v.temple.y+rand(8,70),do:'vote'};return}
  if(night()){
    if(s==='adult'&&!vip&&!u.sick&&(u.job==='war'||u.job==='hunt')){const f=pick(v.fires);u.t={...around(f,8,Math.random()<.7?22:90),do:'guard'};return}
    const h=vip?v.temple:house();u.t=h?{x:h.x+rand(-6,6),y:h.y+rand(1,5),do:'sleep'}:{...around(pick(v.fires),12,30),do:'sleep'};return}
  const E=v.event;if(E&&Math.hypot(E.x-v.x,E.y-v.y)<250&&!vip&&Math.random()<.45){u.t={...around(E,8,45),do:'event'};return}
  if(u.load){const h=house()||v.temple;u.t={...around(h,8,30),do:'drop'};return}
  let p=null,act='idle';const k=Math.random();
  if(s==='child'){p=around(house()||v.temple,10,70)}
  else if(s==='old'){p=around(k<.5?v.temple:v,20,130)}
  else if(vip){p=k<.15?around(v,140,240):around(v.temple,15,70)}
  else if(u.job==='priest'){if(k<.45){p=v.temple;act='pray'}else p=around(house()||v,10,k<.85?40:150)}
  else if(k>.97){p=v.temple;act='pray'}
  else if(k<.05){p=around(v,200,110+v.people.length*3);act='roam'}
  else if(u.job==='war'){p=around(v,150,260);act='patrol'}
  else if(k<.13){p=spot(v,v.shore);act='water'}
  else if(k<.23){p=spot(v,v.forest);act='fruit'}
  else if(u.job==='hunt'){const prey=beasts.filter(b=>(b.k==='boar'||!PRED[b.k])&&Math.abs(b.x-v.x)<400&&Math.abs(b.y-v.y)<400);
    if(prey.length){const b=pick(prey);p={x:b.x,y:b.y,prey:b};act='hunt'}else{p=spot(v,v.fields);act='farm'}}
  else if(u.job==='smith'){act=v.wood<v.stone*2||!v.rocks.length?'wood':'stone';p=spot(v,act==='wood'?v.forest:v.rocks);if(!p){p=spot(v,v.fields);act='farm'}}
  else{p=spot(v,v.fields);act='farm'}
  u.t=p?{...p,ox:p.x,oy:p.y,x:p.x+rand(-9,9),y:p.y+rand(-7,7),do:act}:{...around(v,40,150),do:'idle'}}
function spot(v,list){let best=null,min=1e9;for(let k=0;k<6&&list.length;k++){const p=pick(list);let c=0;for(const q of v.people)if(q.t&&Math.abs(q.t.x-p.x)<26&&Math.abs(q.t.y-p.y)<26)c++;if(c<min){min=c;best=p}}return best}
// 8 loại quặng: [tên, màu, độ hiếm (tổng 100)]. 4 loại đầu thợ rèn còn đổi được khi không có mỏ
const ORE=[['Đồng','#e08a3c',28],['Thiếc','#c9d4dc',16],['Than','#2b2b33',22],['Sắt','#a65a4a',18],['Bạc','#f4f8ff',7],['Vàng','#ffd23f',5],['Pha lê','#6ee7ff',3],['Thiên thạch','#b45cff',0]];
const roll=(r,n=8)=>{let k=0,a=ORE[0][2];r*=ORE.slice(0,n).reduce((s,o)=>s+o[2],0);while(r>=a&&k<n-1)a+=ORE[++k][2];return k};
const oreAt=(x,y)=>roll(((Math.imul(x|0,73856093)^Math.imul(y|0,19349663))>>>8)%1000/1000);
// thời đại: gom đủ đúng loại quặng thì lên đời, quặng được dùng để rèn
const ERA=[{n:'đồ đá',need:{},farm:1,c:'#8d9298'},{n:'đồ đồng',need:{0:12,1:6},farm:1.2,c:'#e08a3c'},{n:'đồ sắt',need:{3:20,2:12},farm:1.45,c:'#c97a68'},
 {n:'thép',need:{3:40,2:35},farm:1.6,c:'#dfe8f2'},{n:'huyền thiết',need:{7:4,6:10},farm:1.8,c:'#b45cff'}];
function smelt(v,u){const stone=u.load[0]==='stone',n=u.job==='smith'?(stone?3:2):stone?1:0;if(!n)return;
  const k=stone?u.orek??roll(Math.random()):roll(Math.random(),4);v.ores[k]+=n+(u.bonus?2:0);if(v.me)pop(u.x,u.y-20,`+${n} ${ORE[k][0]}`,1.5);
  if(k===4)v.faith=Math.min(100,v.faith+1);else if(k===5)v.loyal=Math.min(100,v.loyal+1);else if(k===6)v.faith=Math.min(100,v.faith+3);
  forge(v)}
function forge(v){const E=ERA[v.era+1];if(!E||Object.entries(E.need).some(([o,c])=>v.ores[o]<c))return;
  for(const[o,c]of Object.entries(E.need))v.ores[o]-=c;v.era++;for(const q of v.people){q.str+=2;if(q.home||q.job==='war')q.tough=(q.tough||1)+.3}announce(v,`⚒️ ${v.me?'Làng bạn':v.name} bước vào thời ${E.n}!`)}
const GAIN={farm:["food",2.2],water:["food",1.1],fruit:["food",1.6],wood:['wood',2],stone:['stone',1]};
// tới nơi: làm việc một lúc rồi mới có đồ
function arrive(v,u){const a=u.t.do;
  if(a==='love'){const m=u.t.mate;if(!m.t||m.t.do!=='love'||m.t.mate!==u){u.t=null;return}
    u.tries=(u.tries||0)+1;if(u.tries>600||!v.people.includes(m)){u.t=null;u.tries=0;return}
    if(Math.hypot(m.x-u.x,m.y-u.y)>28)return;u.tries=0;
    u.t.time=(u.t.time||0)+1;if(Math.random()<.2)pop(u.x+6,u.y-22,'❤️');
    if(u.t.time>40&&u.g===1){const c=person(v,0,u.x,u.y);c.royal=!!(u.role||m.role);c.kin=u.name+' và '+m.name;c.town=u.town;c.str+=v.era*2;c.ho=(u.g?m:u).ho;c.gen=Math.max(u.gen||1,m.gen||1)+1;c.name=named(v.race,c.g,c.ho,c.gen);const par=pick([u,m]);if(!['chief','priest'].includes(par.job)&&!par.badge&&Math.random()<.7){c.job=par.job;mem(c,'chào đời, sẽ theo nghề của '+par.name)}else mem(c,'chào đời');mem(u,'sinh '+c.name);mem(m,'có con là '+c.name);v.people.push(c);if(c.royal)announce(v,`🍼 ${c.g?'Công chúa':'Hoàng tử'} ${c.name} chào đời`);else u.kids++;m.kids++;log(v,`👶 ${u.name} và ${m.name} sinh bé ${c.name}`);u.t=m.t=null;u.wait=m.wait=1}
    else if(u.t.time>120)u.t=null;return}
  if(GAIN[a]||a==='hunt'){u.work=(u.work||0)+1;u.doing=a;
    if(u.work%8===0)pop(u.x+rand(-8,8),u.y-rand(4,18),a==='hunt'?'💥':ICON[a],.7);
    if(u.work<360*v.r.work*(1.4-u.dil/15)*(u.trait==='Chăm chỉ'?.6:1))return;u.work=0;
    if(a==='hunt'){const i=beasts.indexOf(u.t.prey);if(i>=0){beasts.splice(i,1);u.load=["food",3.5]}}else {u.load=[...GAIN[a]];if(a==='wood'||a==='stone')u.bonus=nearBuild(v,'forge',u.x,u.y);if(a==='stone')u.orek=oreAt(u.t.ox,u.t.oy);if(a==='wood'||a==='stone')deplete(v,a,u.t.x,u.t.y);if(a==='farm')u.load[1]*=(nearBuild(v,'granary',u.x,u.y)?season().farm<1?1.9:1.3:1)*ERA[v.era].farm*season().farm*(v.plow||1)*(v.rain>0||sky==='rain'||sky==='storm'?2:v.drought?.4:1)}
    if(u.load)u.load[1]*=4.5}
  else if(a==='drop'){if(u.load[0]==='meteor'){v.ores[7]++;forge(v);announce(v,`☄️ ${v.me?'Làng bạn':v.name} mang được mảnh thiên thạch về`)}else{v[u.load[0]]+=u.load[1];smelt(v,u);gain(u,.5)}u.load=null}
  else if(a==='pray'){const g=(u.job==='priest'?3:1)*(.3+v.trust/100);if(v.me&&v.faith<100)pop(u.x,u.y-20,`🙏 +${Math.round(g)}🔮`,1.6);v.faith=Math.min(100,v.faith+g)}
  else if(a==='roam')claim(v.i,u.x,u.y);
  if(a==='wood'||a==='stone'||a==='farm'||a==='fruit')claim(v.i,u.x,u.y);
  if(a==='sleep'&&night())u.inside=true;
  u.doing=a;u.wait=a==='drop'?.5:a==='guard'?rand(3,7):a==='idle'||a==='patrol'?rand(1.5,5):rand(.5,2);
  if(a==='idle'||a==='guard'||a==='event')chat(v,u);u.t=null}
function die(v,u,why){const i=v.people.indexOf(u);if(i<0)return;v.people.splice(i,1);
  fx.push({x:u.x,y:u.y,body:img[v.race+'-'+look(v,u)],t:.8,m:.8});pop(u.x,u.y-8,'👻',3);log(v,`🕯️ ${u.name} mất vì ${why}`);
  for(const q of v.people){if(q.pal===u){q.pal=null;mem(q,'mất người bạn '+u.name)}if(q.spouse===u){q.spouse=null;mem(q,u.name+' qua đời')}if(q.hate===u)q.hate=null}
  if(!v.event&&(u.role||Math.random()<.15))gather(v,'tang',{x:v.temple.x,y:v.temple.y+35},15);
  succeed(v,u,why)}
function move(u,x,y,sp,dt){const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy),go=sp*dt;
  if(d<=go){u.x=x;u.y=y;u.moving=false;return true}u.x+=dx/d*go;u.y+=dy/d*go;u.face=dx<0?-1:1;u.moving=true;return false}
// sói mò vào làng
function wolves(dt){
  if((wolfIn-=dt*(night()?1.8:1))<0){wolfIn=rand(35,70);const v=pick(V.filter(v=>v.people.length>35&&!(v.ward>now)));
    if(v){const a=rand(0,6.28),at=pick([v,...v.towns]),k=pick(night()?['wolf','wolf','wolf','wolf','boar','tiger','leopard','bear','croc','snake','snake','fox','ape']:['wolf','wolf','wolf','wolf','wolf','fox','fox','ape','ape','boar','snake','leopard','tiger','bear','rhino','elephant','croc']),P=PRED[k];
      for(let n=0;n<P.c+(night()?1:0);n++)foes.push({v,k,x:at.x+Math.cos(a)*150+n*14,y:at.y+Math.sin(a)*150,hp:P.hp,cd:0,life:50,hit:0});log(v,`🐾 ${night()?'Trong đêm, ':''}${P.n} mò vào làng`)}}
  for(const w of foes){w.hit-=dt;w.cd-=dt;w.life-=dt;let best,bd=1e9;
    for(const u of w.v.people){if(u.inside)continue;const d=Math.hypot(u.x-w.x,u.y-w.y);
      if(d<bd){bd=d;best=u}
      if(d<110&&stage(w.v,u)==='adult'&&u.trait!=='Nhát gan'&&(u.job==='war'||u.job==='hunt'||u.job==='chief'||d<20)){u.foe=w}}
    if(best&&move(w,best.x+8,best.y,PRED[w.k||'wolf'].sp*(night()?1.3:1),dt)&&w.cd<0&&!(w.v.wall&&Math.hypot(best.x-w.v.x,best.y-w.v.y)<150)){w.cd=night()?1.4:1.8;best.hp-=PRED[w.k||'wolf'].dmg/(best.tough||1);best.hit=.4;{const P=PRED[w.k||'wolf'];if(P.steal&&w.v.food>0){w.v.food=Math.max(0,w.v.food-P.steal);pop(best.x,best.y-22,'🍖',1)}if(P.venom&&Math.random()<P.venom)infect(w.v,best)}pop(best.x,best.y-10,'💥',.4);if(best.hp<=0)die(w.v,best,PRED[w.k||'wolf'].n+' vồ')}}
  for(const w of foes)if(w.hp<=0){pop(w.x,w.y-6,'👻',2);w.v.food+=PRED[w.k||'wolf'].meat}
  foes=foes.filter(w=>w.hp>0&&w.life>0)}
function step(dt){if(!mine().placed)return;now+=dt;eco(dt);deal(dt);rivals(dt);war(dt);weather(dt);regrow();plague(dt);wolves(dt);hunting(dt);disaster(dt);works(dt);meteorite(dt);
  for(const f of fx)f.t-=dt;fx=fx.filter(f=>f.t>0);
  if(night()!==dark){dark=!dark;for(const v of V){for(const u of v.people)if(u.t?.do!=='love'){u.t=null;u.work=0;u.wait=rand(0,4)}log(v,dark?'🔥 Đêm xuống, lính canh nhóm lửa trại':'🌅 Trời sáng, dân ra đồng')}}
  for(const v of V){
    const P=v.people;if(!P.length)continue;
    v.rain-=dt;if(v.me)prayers(v,dt);court(v,dt);happen(v,dt);v.faith=Math.min(100,v.faith+[6,12,20][(v.builds.find(b=>b.k==='temple')?.lv||1)-1]*dt/60);spread(P,dt);
    for(const u of[...P]){if(u.merc&&u.merc<now&&!u.war){P.splice(P.indexOf(u),1);pop(u.x,u.y-15,'👋',2);continue}u.age+=dt;u.hit-=dt;if(u.sick){illness(v,u,dt);if(!v.people.includes(u))continue}else u.hp=Math.min(10,u.hp+dt*.2);u.moving=false;
      if(u.war){u.inside=false;continue}
      if(u.inside){if(night()&&!v.vote&&!v.revolt){if(Math.random()<dt*.02)pop(u.x,u.y-24,'💤',2);continue}u.inside=false;u.wait=rand(0,4)}
      const w=u.foe;
      if(v.revolt&&u.side){const e=u.side===v.ruler?v.revolt.lead:v.ruler;if(e){u.doing='revolt';u.t=null;u.wait=0;move(u,e.x+Math.cos(u.ph)*22,e.y+Math.sin(u.ph)*16,30,dt);continue}}
      if(w){if(w.hp<=0||w.life<=0){u.foe=null}else{u.t=null;u.wait=0;u.doing='fight';
        if(move(u,w.x-8,w.y,20+u.spd,dt)&&(u.cd=(u.cd||0)-dt)<0){u.cd=1;w.hp-=u.str/2;w.hit=.3;pop(w.x,w.y-10,'⚔️',.4)}continue}}
      const R=u.trek;
      if(R){u.t=null;u.wait=0;u.doing='trek';
        if(move(u,R.x+Math.cos(u.ph)*14,R.y+Math.sin(u.ph)*9,48+u.spd,dt)&&R.fall<=0){if(R.left>0){R.left--;u.load=['meteor',1];pop(u.x,u.y-20,'☄️',2)}u.trek=null}continue}
      const Q=u.quest;
      if(Q){if(Q.hp<=0||u.hp<4||u.sick){u.quest=null;u.t=null}else{u.t=null;u.wait=0;u.doing='boss';move(u,Q.x+Math.cos(u.ph)*18,Q.y+Math.sin(u.ph)*11,30+u.spd,dt);continue}}
      if(u.raid||u.defend)continue;
      const K=u.claim||u.clear;if(K){u.t=null;u.wait=0;u.inside=false;u.doing='expand';if(u.clear&&(K.t-=dt)<0){u.clear=null;continue}
        if(move(u,K.x+Math.cos(u.ph)*12,K.y+Math.sin(u.ph)*8,45+u.spd,dt)){if(u.claim){addLand(v,K.x,K.y);pop(K.x,K.y-20,'🚩',2);log(v,'🚩 Vua mở thêm một ô đất');u.claim=null}
          else if(Math.random()<dt){const i=beasts.findIndex(b=>Math.abs(b.x-K.x)<60&&Math.abs(b.y-K.y)<60);if(i>=0){v.food+=PRED[beasts[i].k]?.meat||8;pop(beasts[i].x,beasts[i].y,'🗡️',1);beasts.splice(i,1)}else u.clear=null}}continue}
      if(u.wait>0){u.wait-=dt;continue}
      if(!u.t)plan(v,u);
      if(u.t.do==='love'){const m=u.t.mate;u.t.x=(u.x+m.x)/2+(u.g?6:-6);u.t.y=(u.y+m.y)/2}
      if(move(u,u.t.x,u.t.y,(stage(v,u)==="old"?16:24+u.spd),dt)||Math.hypot(u.t.x-u.x,u.t.y-u.y)<7)arrive(v,u)}
    // ăn: người lớn 1 lương mỗi phút
    v.food=Math.max(0,v.food-(P.length+P.filter(u=>u.trait==='Tham ăn').length*.5)*v.r.eat*dt/60);
    v.food-=Math.max(0,v.food-P.length*3)*dt/35; // kho đầy quá thì lương hỏng
    for(const u of[...P])if(u.age>u.die&&!u.war)die(v,u,'tuổi già');
    if(v.food<=0){v.starve+=P.length*.08*dt/60;while(v.starve>=1&&P.length){v.starve--;die(v,pick(P),'đói')}}
    const room=cap(v);
    // đủ ăn và còn chỗ thì một đôi nam nữ tìm đến nhau
    if(!night()&&v.food>P.length&&P.length<room){v.born=Math.min(3,v.born+Math.max(5,P.length*.3)*v.r.birth*season().birth*dt/60);
      if(v.born>=1){const free=g=>P.filter(u=>u.g===g&&!u.badge&&!u.war&&!u.role&&!u.mate&&!u.foe&&!u.load&&u.t?.do!=='love'&&stage(v,u)==='adult');
        let a=pick(free(0)),b=a&&free(1).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0];
        const R=v.ruler,Q=v.consort;if(R&&Q&&Math.random()<.2&&[R,Q].every(u=>u.t?.do!=='love'&&!u.load&&u.age/u.life<360)){a=R;b=Q}
        if(a&&b){v.born--;v.food=Math.max(0,v.food-3);a.t={x:a.x,y:a.y,do:'love',mate:b};b.t={x:b.x,y:b.y,do:'love',mate:a};a.wait=b.wait=0;a.work=b.work=0}}}
    // dựng nhà khi sắp chật
    const h=v.houses.find(h=>!h.built);
    if(h&&P.length>v.houses.filter(q=>q.built).length*7+6&&v.wood>=20&&(v.stone>=8||!v.rocks.length&&v.wood>=35)){if(v.stone>=8){v.wood-=20;v.stone-=8}else v.wood-=35;h.built=true;claim(v.i,h.x,h.y);log(v,'🏠 Làng dựng thêm một ngôi nhà')}}}
function house(cx,x,y,z,roof,era){const r=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a*z,y+b*z,w*z+.5,h*z+.5)};
  r(-11,-9,22,11,'#1b1420');r(-10,-9,20,10,'#c8a877');r(-3,-5,6,6,'#4a3424');r(-8,-6,3,3,'#7ee8ff');r(5,-6,3,3,'#7ee8ff');
  r(-13,-12,26,4,'#1b1420');r(-12,-11,24,2,roof);r(-9,-15,18,4,roof);r(-5,-18,10,3,roof);if(era)r(-12,0,24,3,ERA[era].c)}
// tô vùng đất từng tộc đã chiếm
function land(cx,sx,sy,z,w,h){const s=C*z;
  for(let y=0;y<G;y++){const b=sy(y*C);if(b<-s||b>h)continue;
    for(let x=0;x<G;x++){const o=own[y*G+x],a=sx(x*C);if(!o||a<-s||a>w)continue;const c=V[o-1].r.roof;
      cx.fillStyle=c;cx.globalAlpha=.25;cx.fillRect(a,b,s+.5,s+.5);cx.globalAlpha=.9;const e=Math.max(1,z);
      if(own[y*G+x-1]!==o)cx.fillRect(a,b,e,s);if(own[y*G+x+1]!==o)cx.fillRect(a+s-e,b,e,s);
      if(own[(y-1)*G+x]!==o)cx.fillRect(a,b,s,e);if(own[(y+1)*G+x]!==o)cx.fillRect(a,b+s-e,s,e);cx.globalAlpha=1}}}
function sprite(cx,i,x,y,z,sqx,sqy,face,red){if(!i||!i.complete)return;cx.save();cx.translate(x,y);cx.scale(sqx*face,sqy);
  if(red)cx.filter='sepia(1) saturate(8) hue-rotate(-50deg)';cx.drawImage(i,-9*z,-18*z,18*z,19.3*z);cx.restore()}
function text(cx,s,x,y,px,c='#fff'){cx.font=`bold ${px}px system-ui`;cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function draw(cx,sx,sy,z,w,h,art){
  const seen=(x,y)=>{const a=sx(x),b=sy(y);return a>-80&&b>-80&&a<w+80&&b<h+80},t=performance.now()/1000,tags=[];
  for(const v of V){
    for(const p of[v,...v.towns].flatMap(c=>c.rocks)){const h=Math.imul(p.x|0,2654435761)^(p.y|0);if((h>>>4)%5||!seen(p.x,p.y))continue;
      const x=sx(p.x),y=sy(p.y);cx.fillStyle='#1b1420';cx.fillRect(x-4*z,y-3*z,8*z,6*z);cx.fillStyle=ORE[oreAt(p.x,p.y)][1];for(const[a,b]of[[-3,-1],[0,-2],[1,0]])cx.fillRect(x+a*z,y+b*z,2*z,2*z)}
    for(const f of[...v.fields,...v.towns.flatMap(c=>c.fields)]){cx.fillStyle='#8a5a32';cx.fillRect(sx(f.x-12),sy(f.y-10),24*z,20*z);cx.fillStyle='#e0c04a';for(let i=0;i<4;i++)cx.fillRect(sx(f.x-10),sy(f.y-8+i*5),20*z,2*z)}
    for(const q of v.placed?[v.temple]:[]){const r=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(sx(q.x+a),sy(q.y+b),w*z+.5,h*z+.5)};
      r(-18,-4,36,5,'#1b1420');r(-16,-20,32,17,'#efe9da');for(const a of[-13,-6,3,10])r(a,-19,3,16,'#b9ad93');
      r(-19,-24,38,5,v.r.roof);r(-13,-29,26,5,v.r.roof);r(-6,-34,12,5,v.r.roof);r(-2,-40,4,6,'#ffd84a')}
    if(v.wall){cx.strokeStyle='#8d9298';cx.lineWidth=4*z;cx.setLineDash([8*z,3*z]);cx.beginPath();cx.ellipse(sx(v.x),sy(v.y),150*z,150*z,0,0,7);cx.stroke();cx.setLineDash([])}
    const all=[...v.houses.filter(q=>q.built).map(q=>({y:q.y,q})),...v.people.map(u=>({y:u.y,u}))].sort((a,b)=>a.y-b.y);
    for(const{q,u}of all){if(q){if(seen(q.x,q.y))house(cx,sx(q.x),sy(q.y),z,v.r.roof,v.era);continue}
      if(u.inside||!seen(u.x,u.y))continue;
      // đi và làm việc đều nhún kiểu lò xo
      const busy=u.moving||u.work||u.foe,k=busy?Math.sin(t*(u.foe?18:11)+u.ph):Math.sin(t*3+u.ph)*.25,hop=busy?Math.abs(k)*4:0;
      const x=sx(u.x+(u.foe?Math.max(0,k)*4:0)),y=sy(u.y-hop);
      if(u.hp<10){const x0=sx(u.x)-9*z,y0=sy(u.y)-25*z;cx.fillStyle='#000';cx.fillRect(x0,y0,18*z,3*z);cx.fillStyle='#5adc5a';cx.fillRect(x0,y0,18*z*Math.max(0,u.hp/10),3*z)}
      if(u.kind==='cat'){const x=sx(u.x),y=sy(u.y),r=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a*z,y+b*z,w*z,h*z)};r(-14,-8,28,6,'#6b4126');r(-12,-3,7,7,'#1b1420');r(5,-3,7,7,'#1b1420');r(-2,-22,3,15,'#8a6a4a');r(-9,-27,9,7,'#8d9298');continue}
      if(u.kind==='cav'&&art.horse){const a=art.horse;cx.drawImage(a,sx(u.x)-a.width*z,sy(u.y)-a.height*z*2+4*z,a.width*z*2,a.height*z*2)}
      if(u.kind==='arc'){cx.font=`${10*z}px system-ui`;cx.fillStyle='#fff';cx.fillText('🏹',sx(u.x)+9*z,sy(u.y)-8*z)}
      if(u.boss||u.summoned)rings(cx,u,sx(u.x),sy(u.y),z,t);
      sprite(cx,img[v.race+'-'+look(v,u)],x,y,z*(u.big||1),1-k*.1,1+k*.14,u.face||1,u.hit>0);
      if(v.era&&(u.job==='war'||u.job==='hunt')){cx.fillStyle='#1b1420';cx.fillRect(x+7*z,y-17*z,3*z,13*z);cx.fillStyle=ERA[v.era].c;cx.fillRect(x+7.5*z,y-18*z,2*z,9*z)}
      if(u.load){cx.font=`${7*z}px system-ui`;cx.fillText(ICON[u.load[0]],x,y-18*z)}
      if(u===sel){cx.strokeStyle='#ffd84a';cx.lineWidth=2;cx.beginPath();cx.ellipse(sx(u.x),sy(u.y),10*z,4*z,0,0,7);cx.stroke()}
      if(u.badge){cx.font=`${7*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(u.badge,x-8*z,y-17*z*(u.big||1))}
      if(u.sick){cx.font=`${7*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('🤢',x+8*z,y-16*z)}
      if(u.pray){cx.font=`${11*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('🙏',x,y-34*z)}
      if(z>=2.5||u===sel)tags.push([`${u.lv>1?'⭐'+u.lv+' ':''}${u.boss?'🏅 ':''}${u.role||u.royal?'👑 ':''}${u.name} ${u.g?'♀':'♂'} ${u.age/8|0}`,x,y-(u.load?26:20)*z,u.role||u.royal?'#ffd84a':u.g?'#ffc2dc':'#c6e4ff',u===sel?2:u.role?1:0])}}
  for(const v of V)if(v.rain>0){cx.strokeStyle='#bfe6ff';cx.lineWidth=Math.max(1,z/2);cx.beginPath();
    for(let k=0;k<110;k++){const x=sx(v.x+(k*73%280)-140),y=sy(v.y+(k*131+t*220)%240-130);cx.moveTo(x,y);cx.lineTo(x-2*z,y+7*z)}cx.stroke()}
  for(const F of fights)if(F.clone)for(const u of F.B)if(!u.dead&&seen(u.x,u.y))sprite(cx,img[F.b.race+'-war'],sx(u.x),sy(u.y),z,1,1,u.face||1,u.hit>0);
  for(const f of foes)if(seen(f.x,f.y)){const a=art[f.k||'wolf'];cx.save();cx.translate(sx(f.x),sy(f.y-Math.abs(Math.sin(t*12))*3));cx.scale((f.face||1)*z*1.5,z*1.5);
    if(f.hit>0)cx.filter='sepia(1) saturate(8) hue-rotate(-50deg)';cx.drawImage(a,-a.width/2,-a.height);cx.restore()}
  for(const B of bosses)if(seen(B.x,B.y)){const a=art[B.k];if(!a)continue;const x=sx(B.x),y=sy(B.y),[rgb,bit]=AURA[B.k],mad=B.hp<B.max*.4,p=1+Math.sin(t*(mad?9:3))*.1,
      r=(mad?46:36)*z*p,cy=y-a.height*2*z,top=y-a.height*4*z-10;
    const g=cx.createRadialGradient(x,cy,0,x,cy,r);g.addColorStop(0,`rgba(${rgb},.55)`);g.addColorStop(1,`rgba(${rgb},0)`);cx.fillStyle=g;cx.fillRect(x-r,cy-r,r*2,r*2);
    // hai vòng phép dưới chân, xoay ngược nhau
    cx.lineWidth=Math.max(1,1.5*z);for(const[R,d]of[[28,1],[38,-1]]){cx.strokeStyle=`rgba(${mad?'255,50,40':rgb},.9)`;cx.setLineDash([9*z,5*z]);cx.lineDashOffset=d*t*20*z;cx.beginPath();cx.ellipse(x,y,R*z*p,R*z*p*.42,0,0,7);cx.stroke()}cx.setLineDash([]);
    // hạt bay quanh và bốc lên
    cx.font=`${8*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';
    const orbit=front=>{for(let k=0;k<5;k++){const q=t*1.8+k*1.257,f=Math.sin(q)>0;if(f===front)cx.fillText(bit,x+Math.cos(q)*34*z,y-8*z+Math.sin(q)*13*z-((t*14+k*9)%30)*z*.6)}};
    orbit(false);cx.save();cx.translate(x,y-Math.abs(Math.sin(t*2.5))*2*z);cx.scale(z*4,z*4);
    cx.shadowColor=`rgb(${rgb})`;cx.shadowBlur=14*z;if(B.hit>0)cx.filter='brightness(1.6)';else if(B.dark)cx.filter='brightness(.35)';cx.drawImage(a,-a.width/2,-a.height);cx.restore();orbit(true);
    cx.fillStyle='#000';cx.fillRect(x-22,top,44,6);cx.fillStyle='#ff4a3c';cx.fillRect(x-21,top+1,42*Math.max(0,B.hp/B.max),4);text(cx,(mad?'💢 ':'👹 ')+B.n,x,top-4,11,`rgb(${rgb})`)}
  if(dis&&seen(dis.x,dis.y)){const x=sx(dis.x),y=sy(dis.y),p=1+Math.sin(t*6)*.06;cx.strokeStyle='#ff5a3c';cx.lineWidth=2*z;cx.setLineDash([8*z,6*z]);cx.beginPath();cx.ellipse(x,y,90*z*p,60*z*p,0,0,7);cx.stroke();cx.setLineDash([]);
    if(!dis.on)text(cx,`${DIS[dis.k][0]} ${DIS[dis.k][1]} sau ${Math.ceil(dis.t)}s`,x,y-64*z,13,'#ffb0a0')}
  if(met&&seen(met.x,met.y)){const x=sx(met.x),y=sy(met.y);
    if(met.fall>0){const d=met.fall*140*z;cx.strokeStyle='rgba(255,150,60,.8)';cx.lineWidth=8*z;cx.beginPath();cx.moveTo(x+d,y-d*1.4);cx.lineTo(x+d+40*z,y-d*1.4-56*z);cx.stroke();cx.font=`${28*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('☄️',x+d,y-d*1.4)}
    else{const r=(34+Math.sin(t*4)*4)*z,g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(180,92,255,.8)');g.addColorStop(1,'rgba(180,92,255,0)');cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2);
      cx.fillStyle='#3a2a22';cx.beginPath();cx.ellipse(x,y,22*z,10*z,0,0,7);cx.fill();cx.fillStyle='#1b1420';cx.fillRect(x-8*z,y-10*z,16*z,11*z);cx.fillStyle='#b45cff';for(const[a,b]of[[-5,-8],[2,-6],[-1,-3]])cx.fillRect(x+a*z,y+b*z,3*z,3*z);
      text(cx,`☄️ Còn ${met.left} mảnh`,x,y-20*z,12,'#e3c2ff')}}
  const box=(x,y,fill,line)=>{const a=sx(x-TS/2),b=sy(y-TS/2),w=TS*z-1;if(fill){cx.fillStyle=fill;cx.fillRect(a,b,w,w)}cx.strokeStyle=line;cx.lineWidth=1;cx.strokeRect(a,b,w,w)};
  const me=mine();if(me.land)for(const s of me.land){const[a,b]=s.split(',').map(n=>mid(+n));if(seen(a,b))box(a,b,ghost?'rgba(255,255,200,.14)':null,'rgba(255,240,180,.45)')}
  for(const v of V)for(const b of v.builds)if(seen(b.x,b.y)){const x=sx(b.x),y=sy(b.y),[icon,name,,,,col]=BUILD[b.k],r=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(x+a*z,y+c*z,w*z+.5,h*z+.5)};
    if(b.k==='temple'){}else if(b.k==='house')house(cx,x,y+8*z,z,v.r.roof,v.era);else if(b.k==='farm'){}
    else if(CAMP[b.k]){cx.fillStyle=col;cx.strokeStyle='#1b1420';cx.lineWidth=2*z;cx.beginPath();cx.moveTo(x-16*z,y+8*z);cx.lineTo(x,y-18*z);cx.lineTo(x+16*z,y+8*z);cx.closePath();cx.fill();cx.stroke();r(-4,-1,8,9,'#1b1420')}
    else if(b.k==='fire'){r(-9,6,18,4,'#5a3a22');cx.font=`${18*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('🔥',x,y+6*z)}
    else{r(-12,5,24,5,'#1b1420');r(-8,-12,16,18,'#8a6a4a');r(-11,-17,22,6,col)}
    cx.font=`${10*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';if(b.k!=='fire'&&b.k!=='house')cx.fillText(icon,x,y-(b.k==='temple'?30:19)*z);
    r(-14,15,28,4,'#000');r(-13,16,26*Math.max(0,b.hp/HPMAX(b)),2,v.me?'#5adc5a':'#ff5a3c');text(cx,'★'.repeat(b.lv),x,y+22*z,Math.max(8,4*z),'#ffd84a')}
  if(ghost){const v=mine(),ok=canPlace(v,ghost.k,ghost.x,ghost.y),x=sx(ghost.x),y=sy(ghost.y);box(ghost.x,ghost.y,ok?'rgba(90,220,90,.45)':'rgba(255,60,60,.45)',ok?'#5adc5a':'#ff3c3c');cx.font=`${22*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(BUILD[ghost.k][0],x,y+8*z)}
  for(const f of fx)if(seen(f.x,f.y)){const p=1-f.t/f.m;cx.globalAlpha=Math.min(1,f.t/f.m*2);
    if(f.body)sprite(cx,f.body,sx(f.x),sy(f.y),z,1+p*.6,Math.max(.12,1-p*1.5),1);
    else{cx.font=`${7*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(f.e,sx(f.x),sy(f.y-p*(f.e==='👻'?40:12)))}
    cx.globalAlpha=1}
  const used=[];tags.sort((a,b)=>b[4]-a[4]);
  for(const[s,x,y,c,p]of tags){if(p<2&&used.some(q=>Math.abs(q[0]-x)<62&&Math.abs(q[1]-y)<12))continue;used.push([x,y]);text(cx,s,x,y,10,c)}
  if(season()===SEASON[3]){cx.fillStyle='rgba(225,238,255,.16)';cx.fillRect(0,0,w,h);cx.fillStyle='#fff';for(let k=0;k<70;k++)cx.fillRect((k*137+t*14)%w,(k*89+t*(30+k%5*8))%h,2,2)}
  if(night()){cx.fillStyle='rgba(16,22,70,.38)';cx.fillRect(0,0,w,h);
    for(const v of V)if(v.people.length)for(const f of v.placed?v.fires:[]){if(!seen(f.x,f.y))continue;const x=sx(f.x),y=sy(f.y),F=1+Math.sin(t*9+f.x)*.15;
      const g=cx.createRadialGradient(x,y,0,x,y,42*z*F);g.addColorStop(0,'rgba(255,170,60,.45)');g.addColorStop(1,'rgba(255,120,30,0)');cx.fillStyle=g;cx.fillRect(x-48*z,y-48*z,96*z,96*z);
      cx.fillStyle='#5a3a22';cx.fillRect(x-6*z,y,12*z,3*z);cx.font=`${11*z*F}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('🔥',x,y)}}}
function select(x,y,r){sel=null;let bd=r;for(const v of V)for(const u of v.people){if(u.inside)continue;const d=Math.hypot(u.x-x,u.y-8-y);if(d<bd){bd=d;sel=u}}return sel}
function info(){const v=sel&&V.find(v=>v.people.includes(sel));if(!v)return'';const u=sel,s=stage(v,u);
  return`${u.boss?`<b style="color:#ffd84a">🏅 Anh hùng · đã hạ ${u.boss} boss</b><br>`:''}<b>${u.name} ${u.g?'♀':'♂'}</b>${u.town?' · làng mới '+u.town.n:''} · ${u.age/8|0} tuổi<br>${u.role||u.royal?title(u):s==='child'?'Trẻ em':s==='teen'?'Thiếu niên':s==='old'?'Người già':title(u)} của làng ${v.name}<br>Đang ${DOING[u.foe?'fight':u.t?.do||u.doing||'idle']}<br>${u.sick?'🤢 Đang mắc dịch<br>':''}❤️ Máu ${Math.round(u.hp*10*(u.tough||1))}/${Math.round(100*(u.tough||1))} · ⚔️ Công ${u.str*10}<br>🎖️ Cấp ${u.lv||1} · kinh nghiệm ${u.xp|0}/${(u.lv||1)*6}<br>Nhanh ${u.spd} · Chăm ${u.dil}<br>Tính: ${u.trait}${u.avenge===v.dynasty?' · 😠 thù cho '+u.fallen:''}${u.kin?'<br>Con của '+u.kin:''}<br>Con: ${u.kids}${u.mate||u.spouse?' · Bạn đời: '+(u.mate||u.spouse).name:''}${u.pal?'<br>🤝 Bạn thân: '+u.pal.name:''}${u.hate?'<br>💢 Ghét: '+u.hate.name:''}${u.story?.length?'<br><small>📖 '+u.story.join('<br>')+'</small>':''}`}
return{shield,contact:()=>contact(mine()),soldiers:()=>soldiers(mine()).length,flag,toggleAim:()=>{aiming=!aiming;aimMsg=''},get aiming(){return aiming},get aimMsg(){return aimMsg},fog,known:(x,y)=>[...mine().land].some(s=>{const[a,b]=s.split(",");return Math.abs(a*48+24-x)<120&&Math.abs(b*48+24-y)<120}),BUILD,CAMP,price:k=>price(mine(),k),get placed(){return mine().placed},place,aim,confirm,cancel:()=>ghost=null,get ghost(){return ghost},lack:k=>lack(mine(),k),built:()=>count(mine(),false),get meteor(){return met},era:v=>({name:ERA[v.era].n,next:ERA[v.era+1],list:ORE.map(([n,c],k)=>({n,c,have:v.ores[k]|0,need:ERA[v.era+1]?.need[k]}))}),get peril(){return dis&&dis.v===mine()?{...dis,icon:DIS[dis.k][0],name:DIS[dis.k][1]}:null},get time(){return{day:dayNo(),f:(now%DAY)/DAY,dusk:(DAY-55)/DAY,night:night(),season:season().n,sky:SKY[sky]}},get bosses(){return bosses},init,step,draw,land,RARE,CARDS,take,play,targets,result,get hand(){return hand},get offer(){return offer},front,get holy(){return alive().length>1?Math.max(0,holy|0):null},get dirty(){return dirty.splice(0)},clock,history:()=>history(mine()),get banner(){return banner},select,info,cast,POWER,get mine(){return mine()},get selected(){return sel},get logs(){return logs},get night(){return night()},get villages(){return V}}})();
