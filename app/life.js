// Dân tự sống. Mọi con số là số tạm, chỉnh sau khi chơi thử. Thời gian tính bằng giây.
const Life=(()=>{
const T=4,N=1024,GRASS=2,FOREST=3,STONE=4,CAP=130,C=32,G=128,DAY=180;
const RACE={nhan:{birth:1,eat:1,life:1,work:1,roof:'#3f6fa8'},thu:{birth:1.25,eat:1.3,life:1,work:1,roof:'#8a5a32'},
 tinhlinh:{birth:.5,eat:1,life:2,work:1,roof:'#4f9e4a'},lun:{birth:1,eat:1,life:1,work:1,roof:'#6c7480'},orc:{birth:1,eat:1,life:1,work:.75,roof:'#d0453a'}};
const JOBS=['farm','farm','farm','hunt','hunt','smith','smith','war'];
const TITLE={chief:'Tộc trưởng',priest:'Tư tế',farm:'Nông dân',hunt:'Thợ săn',smith:'Thợ',war:'Chiến binh'};
const NAMES=[['An','Bảo','Cường','Dũng','Hải','Khang','Lâm','Minh','Phong','Sơn','Tùng','Vinh'],['Chi','Diệp','Hà','Hoa','Lan','Linh','Mai','My','Ngọc','Thảo','Trúc','Yến']];
const DOING={farm:'làm ruộng',hunt:'đi săn',wood:'chặt cây',stone:'đào đá',water:'lấy nước',fruit:'hái quả',drop:'mang đồ về',idle:'dạo quanh',roam:'đi thăm dò',love:'hẹn hò',sleep:'ngủ',pray:'cầu nguyện ở đền',fight:'đánh sói'};
const ICON={farm:'🌾',wood:'🪓',stone:'⛏️',water:'💧',fruit:'🍎',food:'🍖',sleep:'💤'};
let V=[],beasts=[],foes=[],fx=[],logs=[],M,img={},own,now=0,sel=null,wolfIn=40;
const pick=a=>a[Math.random()*a.length|0],rand=(a,b)=>a+Math.random()*(b-a);
const stage=(v,u)=>{const a=u.age/v.r.life;return a<90?'child':a<150?'teen':a<480?'adult':'old'};
const look=(v,u)=>{const s=stage(v,u);return s==='adult'?u.job:s};
const night=()=>now%DAY>DAY-40;
const POWER={rain:{n:'🌧️ Mưa',c:20,ask:'xin mưa cho mùa màng'},heal:{n:'✨ Chữa lành',c:15,ask:'xin chữa vết thương'},bolt:{n:'⚡ Sét',c:10,ask:'xin đánh đuổi sói'}};
const mine=()=>V.find(v=>v.me);
// phép của thần: chỉ tốn tín ngưỡng khi có tác dụng
function cast(k){const v=mine(),P=POWER[k];if(!v||!v.people.length)return'';if(v.faith<P.c)return'Chưa đủ tín ngưỡng';
  if(k==='rain'){if(v.rain>0)return'Trời đang mưa';v.rain=40}
  else if(k==='heal'){const hurt=v.people.filter(u=>u.hp<10);if(!hurt.length)return'Chưa ai bị thương';for(const u of hurt){u.hp=10;pop(u.x,u.y-20,'✨',1.5)}}
  else{const w=foes.filter(w=>w.v===v&&w.hp>0);if(!w.length)return'Không có sói gần làng';for(const f of w){f.hp=0;pop(f.x,f.y-14,'⚡',1)}}
  v.faith-=P.c;const asked=v.people.filter(u=>u.pray?.k===k);
  if(asked.length){v.trust=Math.min(100,v.trust+8);for(const u of asked){u.pray=null;pop(u.x,u.y-24,'💖',2)}log(v,'💖 Lời cầu nguyện được đáp lại')}
  return P.n+' đã giáng xuống'}
// dân cầu nguyện; bỏ mặc thì mất lòng tin
function prayers(v,dt){
  for(const u of v.people)if(u.pray&&(u.pray.t-=dt)<0){u.pray=null;v.trust=Math.max(0,v.trust-5);log(v,`💔 ${u.name} không được thần đáp lời`)}
  if((v.ask-=dt)>0||v.people.some(u=>u.pray))return;v.ask=rand(20,35);
  const hurt=v.people.find(u=>u.hp<8),k=foes.some(w=>w.v===v)?'bolt':hurt?'heal':v.rain>0?null:'rain',u=k&&(k==='heal'?hurt:pick(v.people));
  if(u){u.pray={k,t:30};log(v,`🙏 ${u.name} ${POWER[k].ask}`)}}
const pop=(x,y,e,t=1.2)=>{if(fx.length<150)fx.push({x,y,e,t,m:t})};
const log=(v,s)=>{if(v.me){logs.unshift(s);logs.length=Math.min(logs.length,4)}};
function person(v,age,x,y){const g=Math.random()<.5?0:1;
  return{x:x??v.x+rand(-30,30),y:y??v.y+rand(-20,30),age:age*v.r.life,die:rand(480,720)*v.r.life,g,name:pick(NAMES[g]),job:pick(JOBS),hp:10,str:rand(3,10)|0,spd:rand(3,10)|0,dil:rand(3,10)|0,kids:0,t:null,wait:rand(0,3),load:null,hit:0,ph:rand(0,6)}}
function claim(i,x,y){const cx=x/C|0,cy=y/C|0;
  for(let b=cy-1;b<=cy+1;b++)for(let a=cx-1;a<=cx+1;a++)if(!own[b*G+a]&&M.m[(b*8+4)*N+a*8+4])own[b*G+a]=i+1}
function init(map,players,wild,src){
  M=map;beasts=wild;foes=[];fx=[];logs=[];now=0;sel=null;wolfIn=40;own=new Uint8Array(G*G);
  V=players.map((p,i)=>{const c=M.pos[i],r=RACE[p.race],v={...p,i,r,x:c.x*T,y:c.y*T,food:150,wood:30,stone:10,born:0,starve:0,houses:[],spots:[],fields:[],forest:[],rocks:[],shore:[],people:[]};
    for(let y=-45;y<=45;y++)for(let x=-45;x<=45;x++){const t=M.m[(c.y+y)*N+c.x+x],d=Math.hypot(x,y),q={x:(c.x+x)*T,y:(c.y+y)*T};
      if(t===FOREST&&d<30)v.forest.push(q);else if(t===STONE&&d<30)v.rocks.push(q);else if(t===1&&d<45)v.shore.push(q);
      else if(t===GRASS&&d>6&&d<24&&x%7===0&&y%6===0)v.spots.push(q)}
    v.spots.sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y));
    v.temple=v.spots.shift()||{x:v.x,y:v.y};v.faith=30;v.trust=60;v.rain=0;v.ask=12;
    v.fields=v.spots.splice(2,4);v.houses=v.spots.splice(0,9);
    for(let k=0;k<40;k++)v.people.push(person(v,rand(10,450)));
    v.people[0].job='chief';v.people[1].job='priest';v.people[0].age=v.people[1].age=200*r.life;
    for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)claim(i,v.x+x*C*2,v.y+y*C*2);
    for(const j of['child','teen','adult','old','chief','farm','hunt','smith','war','priest']){const k=p.race+'-'+j;if(!img[k]&&typeof Image!=='undefined'){img[k]=new Image();img[k].src=src(p.race,j)}}
    return v})}
// chọn việc tiếp theo
function plan(v,u){
  const s=stage(v,u),home={x:v.x+rand(-36,36),y:v.y+rand(-24,36)};
  if(u.load){u.t={...home,do:'drop'};return}
  if(night()){const h=pick(v.houses.filter(h=>h.built));u.t={...(h?{x:h.x+rand(-8,8),y:h.y+rand(1,6)}:home),do:'sleep'};return}
  if(s==='child'||s==='old'){u.t={...home,do:'idle'};return}
  let p=null,act='idle';const k=Math.random();
  if(u.job==='priest'||k>.94){p=v.temple;act='pray'}
  else if(k<.08){const R=110+v.people.length*1.5,a=rand(0,6.28);p={x:v.x+Math.cos(a)*R,y:v.y+Math.sin(a)*R};act=M.m[(p.y/T|0)*N+(p.x/T|0)]?'roam':'idle';if(act==='idle')p=null}
  else if(k<.18){p=spot(v.shore);act='water'}
  else if(k<.28){p=spot(v.forest);act='fruit'}
  else if(u.job==='hunt'){const prey=beasts.filter(b=>b.k!=='wolf'&&Math.abs(b.x-v.x)<400&&Math.abs(b.y-v.y)<400);
    if(prey.length){const b=pick(prey);p={x:b.x,y:b.y,prey:b};act='hunt'}else{p=spot(v.fields);act='farm'}}
  else if(u.job==='smith'){act=v.wood<v.stone*2?'wood':'stone';p=spot(act==='wood'?v.forest:v.rocks)}
  else{p=spot(v.fields);act='farm'}
  u.t=p?{...p,x:p.x+rand(-6,6),y:p.y+rand(-4,4),do:act}:{...home,do:'idle'}}
function spot(list){return list.length?pick(list):null}
const GAIN={farm:['food',1.6],water:['food',.8],fruit:['food',1.2],wood:['wood',2],stone:['stone',1]};
// tới nơi: làm việc một lúc rồi mới có đồ
function arrive(v,u){const a=u.t.do;
  if(a==='love'){const m=u.t.mate;if(!m.t||m.t.do!=='love'||m.t.mate!==u){u.t=null;return}
    if(Math.hypot(m.x-u.x,m.y-u.y)>16)return;
    u.t.time=(u.t.time||0)+1;if(Math.random()<.2)pop(u.x+6,u.y-22,'❤️');
    if(u.t.time>40&&u.g===1){const c=person(v,0,u.x,u.y);v.people.push(c);u.kids++;m.kids++;log(v,`👶 ${u.name} và ${m.name} sinh bé ${c.name}`);u.t=m.t=null;u.wait=m.wait=1}
    else if(u.t.time>120)u.t=null;return}
  if(GAIN[a]||a==='hunt'){u.work=(u.work||0)+1;u.doing=a;
    if(u.work%8===0)pop(u.x+rand(-8,8),u.y-rand(4,18),a==='hunt'?'💥':ICON[a],.7);
    if(u.work<60*v.r.work*(1.4-u.dil/15))return;u.work=0;
    if(a==='hunt'){const i=beasts.indexOf(u.t.prey);if(i>=0){beasts.splice(i,1);u.load=['food',3]}}else {u.load=[...GAIN[a]];if(v.rain>0&&a==='farm')u.load[1]*=2}}
  else if(a==='drop'){v[u.load[0]]+=u.load[1];u.load=null}
  else if(a==='pray'){v.faith=Math.min(100,v.faith+(u.job==='priest'?3:1)*(.3+v.trust/100));pop(u.x,u.y-20,'🙏',1)}
  else if(a==='roam')claim(v.i,u.x,u.y);
  if(a==='wood'||a==='stone'||a==='farm'||a==='fruit')claim(v.i,u.x,u.y);
  u.doing=a;u.wait=a==='sleep'?3:a==='drop'?.5:rand(.5,2);if(a==='sleep')pop(u.x,u.y-20,'💤',2);u.t=null}
function die(v,u,why){const i=v.people.indexOf(u);if(i<0)return;v.people.splice(i,1);
  fx.push({x:u.x,y:u.y,body:img[v.race+'-'+look(v,u)],t:.8,m:.8});pop(u.x,u.y-8,'👻',3);log(v,`🕯️ ${u.name} mất vì ${why}`);
  if(u.job==='chief'||u.job==='priest'){const heir=v.people.find(q=>stage(v,q)==='adult'&&q.job!=='chief'&&q.job!=='priest');if(heir){heir.job=u.job;log(v,`👑 ${heir.name} thành ${TITLE[u.job]}`)}}}
function move(u,x,y,sp,dt){const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy),go=sp*dt;
  if(d<=go){u.x=x;u.y=y;u.moving=false;return true}u.x+=dx/d*go;u.y+=dy/d*go;u.face=dx<0?-1:1;u.moving=true;return false}
// sói mò vào làng
function wolves(dt){
  if((wolfIn-=dt)<0){wolfIn=rand(20,45);const v=pick(V.filter(v=>v.people.length>8));
    if(v){const a=rand(0,6.28);for(let k=0;k<3;k++)foes.push({v,x:v.x+Math.cos(a)*150+k*12,y:v.y+Math.sin(a)*150,hp:30,cd:0,life:50,hit:0});log(v,'🐺 Đàn sói mò vào làng')}}
  for(const w of foes){w.hit-=dt;w.cd-=dt;w.life-=dt;let best,bd=1e9;
    for(const u of w.v.people){const d=Math.hypot(u.x-w.x,u.y-w.y);
      if(d<bd){bd=d;best=u}
      if(d<110&&stage(w.v,u)==='adult'&&(u.job==='war'||u.job==='hunt'||u.job==='chief'||d<20)){u.foe=w}}
    if(best&&move(w,best.x+8,best.y,22,dt)&&w.cd<0){w.cd=1.5;best.hp-=3;best.hit=.4;pop(best.x,best.y-10,'💥',.4);if(best.hp<=0)die(w.v,best,'sói cắn')}}
  for(const w of foes)if(w.hp<=0){pop(w.x,w.y-6,'👻',2);w.v.food+=4}
  foes=foes.filter(w=>w.hp>0&&w.life>0)}
function step(dt){now+=dt;wolves(dt);
  for(const f of fx)f.t-=dt;fx=fx.filter(f=>f.t>0);
  for(const v of V){
    const P=v.people;if(!P.length)continue;
    v.rain-=dt;if(v.me)prayers(v,dt);
    for(const u of[...P]){u.age+=dt;u.hit-=dt;u.hp=Math.min(10,u.hp+dt*.2);u.moving=false;
      const w=u.foe;
      if(w){if(w.hp<=0||w.life<=0){u.foe=null}else{u.t=null;u.wait=0;u.doing='fight';
        if(move(u,w.x-8,w.y,20+u.spd,dt)&&(u.cd=(u.cd||0)-dt)<0){u.cd=1;w.hp-=u.str/2;w.hit=.3;pop(w.x,w.y-10,'⚔️',.4)}continue}}
      if(u.wait>0){u.wait-=dt;continue}
      if(!u.t)plan(v,u);
      if(u.t.do==='love'){const m=u.t.mate;u.t.x=(u.x+m.x)/2+(u.g?6:-6);u.t.y=(u.y+m.y)/2}
      if(move(u,u.t.x,u.t.y,(stage(v,u)==='old'?9:13+u.spd/2),dt))arrive(v,u)}
    // ăn: người lớn 1 lương mỗi phút
    v.food=Math.max(0,v.food-P.length*v.r.eat*dt/60);
    for(const u of[...P])if(u.age>u.die)die(v,u,'tuổi già');
    if(v.food<=0){v.starve+=P.length*.08*dt/60;while(v.starve>=1&&P.length){v.starve--;die(v,pick(P),'đói')}}
    const room=Math.min(CAP,40+v.houses.filter(h=>h.built).length*10+10);
    // đủ ăn và còn chỗ thì một đôi nam nữ tìm đến nhau
    if(!night()&&v.food>P.length&&P.length<room){v.born=Math.min(3,v.born+P.length*.3*v.r.birth*dt/60);
      if(v.born>=1){const free=g=>P.filter(u=>u.g===g&&!u.foe&&!u.load&&u.t?.do!=='love'&&stage(v,u)==='adult');
        const a=pick(free(0)),b=pick(free(1));
        if(a&&b){v.born--;v.food=Math.max(0,v.food-3);a.t={x:a.x,y:a.y,do:'love',mate:b};b.t={x:b.x,y:b.y,do:'love',mate:a};a.wait=b.wait=0;a.work=b.work=0}}}
    // dựng nhà khi sắp chật
    const h=v.houses.find(h=>!h.built);
    if(h&&P.length>room-6&&v.wood>=20&&v.stone>=8){v.wood-=20;v.stone-=8;h.built=true;claim(v.i,h.x,h.y);log(v,'🏠 Làng dựng thêm một ngôi nhà')}}}
function house(cx,x,y,z,roof){const r=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a*z,y+b*z,w*z+.5,h*z+.5)};
  r(-11,-9,22,11,'#1b1420');r(-10,-9,20,10,'#c8a877');r(-3,-5,6,6,'#4a3424');r(-8,-6,3,3,'#7ee8ff');r(5,-6,3,3,'#7ee8ff');
  r(-13,-12,26,4,'#1b1420');r(-12,-11,24,2,roof);r(-9,-15,18,4,roof);r(-5,-18,10,3,roof)}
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
    for(const f of v.fields){cx.fillStyle='#8a5a32';cx.fillRect(sx(f.x-12),sy(f.y-10),24*z,20*z);cx.fillStyle='#e0c04a';for(let i=0;i<4;i++)cx.fillRect(sx(f.x-10),sy(f.y-8+i*5),20*z,2*z)}
    {const q=v.temple,r=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(sx(q.x+a),sy(q.y+b),w*z+.5,h*z+.5)};
      r(-18,-4,36,5,'#1b1420');r(-16,-20,32,17,'#efe9da');for(const a of[-13,-6,3,10])r(a,-19,3,16,'#b9ad93');
      r(-19,-24,38,5,v.r.roof);r(-13,-29,26,5,v.r.roof);r(-6,-34,12,5,v.r.roof);r(-2,-40,4,6,'#ffd84a')}
    const all=[...v.houses.filter(q=>q.built).map(q=>({y:q.y,q})),...v.people.map(u=>({y:u.y,u}))].sort((a,b)=>a.y-b.y);
    for(const{q,u}of all){if(q){if(seen(q.x,q.y))house(cx,sx(q.x),sy(q.y),z,v.r.roof);continue}
      if(!seen(u.x,u.y))continue;
      // đi và làm việc đều nhún kiểu lò xo
      const busy=u.moving||u.work||u.foe,k=busy?Math.sin(t*(u.foe?18:11)+u.ph):Math.sin(t*3+u.ph)*.25,hop=busy?Math.abs(k)*4:0;
      const x=sx(u.x+(u.foe?Math.max(0,k)*4:0)),y=sy(u.y-hop);
      sprite(cx,img[v.race+'-'+look(v,u)],x,y,z,1-k*.1,1+k*.14,u.face||1,u.hit>0);
      if(u.load){cx.font=`${7*z}px system-ui`;cx.fillText(ICON[u.load[0]],x,y-18*z)}
      if(u===sel){cx.strokeStyle='#ffd84a';cx.lineWidth=2;cx.beginPath();cx.ellipse(sx(u.x),sy(u.y),10*z,4*z,0,0,7);cx.stroke()}
      if(u.pray){cx.font=`${11*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText('🙏',x,y-34*z)}
      if(z>=2.5||u===sel)tags.push([`${u.name} ${u.g?'♀':'♂'} ${u.age/8|0}`,x,y-(u.load?26:20)*z,u.g?'#ffc2dc':'#c6e4ff'])}}
  for(const v of V)if(v.rain>0){cx.strokeStyle='#bfe6ff';cx.lineWidth=Math.max(1,z/2);cx.beginPath();
    for(let k=0;k<110;k++){const x=sx(v.x+(k*73%280)-140),y=sy(v.y+(k*131+t*220)%240-130);cx.moveTo(x,y);cx.lineTo(x-2*z,y+7*z)}cx.stroke()}
  for(const f of foes)if(seen(f.x,f.y)){const a=art.wolf;cx.save();cx.translate(sx(f.x),sy(f.y-Math.abs(Math.sin(t*12))*3));cx.scale((f.face||1)*z*1.5,z*1.5);
    if(f.hit>0)cx.filter='sepia(1) saturate(8) hue-rotate(-50deg)';cx.drawImage(a,-a.width/2,-a.height);cx.restore()}
  for(const f of fx)if(seen(f.x,f.y)){const p=1-f.t/f.m;cx.globalAlpha=Math.min(1,f.t/f.m*2);
    if(f.body)sprite(cx,f.body,sx(f.x),sy(f.y),z,1+p*.6,Math.max(.12,1-p*1.5),1);
    else{cx.font=`${7*z}px system-ui`;cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(f.e,sx(f.x),sy(f.y-p*(f.e==='👻'?40:12)))}
    cx.globalAlpha=1}
  for(const[s,x,y,c]of tags)text(cx,s,x,y,10,c);
  if(night()){cx.fillStyle='rgba(16,22,70,.38)';cx.fillRect(0,0,w,h)}}
function select(x,y,r){sel=null;let bd=r;for(const v of V)for(const u of v.people){const d=Math.hypot(u.x-x,u.y-8-y);if(d<bd){bd=d;sel=u}}return sel}
function info(){const v=sel&&V.find(v=>v.people.includes(sel));if(!v)return'';const u=sel,s=stage(v,u);
  return`<b>${u.name} ${u.g?'♀':'♂'}</b> · ${u.age/8|0} tuổi<br>${s==='child'?'Trẻ em':s==='teen'?'Thiếu niên':s==='old'?'Người già':TITLE[u.job]} của làng ${v.name}<br>Đang ${DOING[u.foe?'fight':u.t?.do||u.doing||'idle']}<br>Máu ${Math.ceil(u.hp)}/10 · Sức ${u.str}<br>Nhanh ${u.spd} · Chăm ${u.dil}<br>Con: ${u.kids}`}
return{init,step,draw,land,select,info,cast,POWER,get mine(){return mine()},get selected(){return sel},get logs(){return logs},get night(){return night()},get villages(){return V}}})();
