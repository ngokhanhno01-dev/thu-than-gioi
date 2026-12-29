// Dân tự sống. Mọi con số là số tạm, chỉnh sau khi chơi thử. Thời gian tính bằng giây.
const Life=(()=>{
const T=4,N=1024,GRASS=2,FOREST=3,STONE=4,CAP=130;
const RACE={nhan:{birth:1,eat:1,life:1,work:1,roof:'#3f6fa8'},thu:{birth:1.25,eat:1.3,life:1,work:1,roof:'#8a5a32'},
 tinhlinh:{birth:.5,eat:1,life:2,work:1,roof:'#4f9e4a'},lun:{birth:1,eat:1,life:1,work:1,roof:'#6c7480'},orc:{birth:1,eat:1,life:1,work:.75,roof:'#7a3328'}};
const JOBS=['farm','farm','farm','hunt','hunt','smith','smith','war'];
let V=[],beasts=[],M,img={};
const pick=a=>a[Math.random()*a.length|0],rand=(a,b)=>a+Math.random()*(b-a);
const stage=(v,u)=>{const a=u.age/v.r.life;return a<90?'child':a<150?'teen':a<480?'adult':'old'};
const look=(v,u)=>{const s=stage(v,u);return s==='adult'?u.job:s};
function person(v,age){return{x:v.x+rand(-30,30),y:v.y+rand(-20,30),age:age*v.r.life,die:rand(480,720)*v.r.life,job:pick(JOBS),t:null,wait:rand(0,3),load:null}}
function spot(list){return list.length?pick(list):null}
function init(map,players,wild,src){
  M=map;beasts=wild;
  V=players.map((p,i)=>{const c=M.pos[i],r=RACE[p.race],v={...p,r,x:c.x*T,y:c.y*T,food:150,wood:30,stone:10,born:0,starve:0,houses:[],spots:[],fields:[],forest:[],rocks:[],people:[]};
    for(let y=-30;y<=30;y++)for(let x=-30;x<=30;x++){const t=M.m[(c.y+y)*N+c.x+x],d=Math.hypot(x,y),q={x:(c.x+x)*T,y:(c.y+y)*T};
      if(t===FOREST&&d<30)v.forest.push(q);else if(t===STONE&&d<30)v.rocks.push(q);
      else if(t===GRASS&&d>6&&d<24&&x%7===0&&y%6===0)v.spots.push(q)}
    v.spots.sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y));
    v.fields=v.spots.splice(2,4);v.houses=v.spots.splice(0,9);
    for(let k=0;k<40;k++)v.people.push(person(v,rand(10,450)));
    v.people[0].job='chief';v.people[1].job='priest';v.people[0].age=v.people[1].age=200*r.life;
    for(const j of['child','teen','adult','old','chief','farm','hunt','smith','war','priest']){const k=p.race+'-'+j;if(!img[k]&&typeof Image!=='undefined'){img[k]=new Image();img[k].src=src(p.race,j)}}
    return v})}
// chọn việc tiếp theo
function plan(v,u){
  const s=stage(v,u),home={x:v.x+rand(-36,36),y:v.y+rand(-24,36)};
  if(u.load){u.t={...home,do:'drop'};return}
  if(s==='child'||s==='old'){u.t={...home,do:'idle'};return}
  let p=null,act='idle';
  if(u.job==='farm'){p=spot(v.fields);act='farm'}
  else if(u.job==='hunt'){const prey=beasts.filter(b=>b.k!=='wolf'&&Math.abs(b.x-v.x)<400&&Math.abs(b.y-v.y)<400);
    if(prey.length){const b=pick(prey);p={x:b.x,y:b.y,prey:b};act='hunt'}else{p=spot(v.fields);act='farm'}}
  else if(u.job==='smith'){act=v.wood<v.stone*2?'wood':'stone';p=spot(act==='wood'?v.forest:v.rocks)}
  u.t=p?{...p,x:p.x+rand(-6,6),y:p.y+rand(-4,4),do:act}:{...home,do:'idle'}}
function arrive(v,u){const a=u.t.do;
  if(a==='farm')u.load=['food',1];
  else if(a==='hunt'){const i=beasts.indexOf(u.t.prey);if(i>=0){beasts.splice(i,1);u.load=['food',2.5]}}
  else if(a==='wood')u.load=['wood',2];
  else if(a==='stone')u.load=['stone',1];
  else if(a==='drop'){v[u.load[0]]+=u.load[1];u.load=null}
  u.wait=(a==='drop'?.5:a==='idle'?rand(1,5):3)/v.r.work;u.t=null}
function step(dt){
  for(const v of V){
    const P=v.people;if(!P.length)continue;
    for(const u of P){u.age+=dt;
      if(u.wait>0){u.wait-=dt;continue}
      if(!u.t)plan(v,u);
      const dx=u.t.x-u.x,dy=u.t.y-u.y,d=Math.hypot(dx,dy),go=(stage(v,u)==='old'?9:16)*dt;
      if(d<=go){u.x=u.t.x;u.y=u.t.y;arrive(v,u)}else{u.x+=dx/d*go;u.y+=dy/d*go}}
    // ăn: người lớn 1 lương mỗi phút
    v.food=Math.max(0,v.food-P.length*v.r.eat*dt/60);
    for(let i=P.length-1;i>=0;i--)if(P[i].age>P[i].die){const gone=P.splice(i,1)[0];
      if(gone.job==='chief'||gone.job==='priest'){const heir=P.find(u=>stage(v,u)==='adult'&&u.job!=='chief'&&u.job!=='priest');if(heir)heir.job=gone.job}}
    if(v.food<=0){v.starve+=P.length*.08*dt/60;while(v.starve>=1&&P.length){v.starve--;P.splice(Math.random()*P.length|0,1)}}
    const room=Math.min(CAP,40+v.houses.filter(h=>h.built).length*10+10);
    if(v.food>P.length&&P.length>=2&&P.length<room){v.born+=P.length*.15*v.r.birth*dt/60;
      while(v.born>=1&&P.length<room){v.born--;v.food=Math.max(0,v.food-3);P.push(person(v,0))}}
    // dựng nhà khi sắp chật
    const h=v.houses.find(h=>!h.built);
    if(h&&P.length>room-6&&v.wood>=20&&v.stone>=8){v.wood-=20;v.stone-=8;h.built=true}}}
function house(cx,x,y,z,roof){const r=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a*z,y+b*z,w*z+.5,h*z+.5)};
  r(-11,-9,22,11,'#1b1420');r(-10,-9,20,10,'#c8a877');r(-3,-5,6,6,'#4a3424');r(-8,-6,3,3,'#7ee8ff');r(5,-6,3,3,'#7ee8ff');
  r(-13,-12,26,4,'#1b1420');r(-12,-11,24,2,roof);r(-9,-15,18,4,roof);r(-5,-18,10,3,roof)}
function draw(cx,sx,sy,z,w,h){
  const seen=(x,y)=>{const a=sx(x),b=sy(y);return a>-80&&b>-80&&a<w+80&&b<h+80};
  for(const v of V){if(!seen(v.x,v.y)&&Math.hypot(sx(v.x)-w/2,sy(v.y)-h/2)>200*z+w)continue;
    for(const f of v.fields){cx.fillStyle='#8a5a32';cx.fillRect(sx(f.x-12),sy(f.y-10),24*z,20*z);cx.fillStyle='#e0c04a';for(let i=0;i<4;i++)cx.fillRect(sx(f.x-10),sy(f.y-8+i*5),20*z,2*z)}
    const all=[...v.houses.filter(q=>q.built).map(q=>({y:q.y,q})),...v.people.map(u=>({y:u.y,u}))].sort((a,b)=>a.y-b.y);
    for(const{q,u}of all){if(q){if(seen(q.x,q.y))house(cx,sx(q.x),sy(q.y),z,v.r.roof)}
      else{const i=img[v.race+'-'+look(v,u)];if(seen(u.x,u.y)&&i&&i.complete)cx.drawImage(i,sx(u.x)-9*z,sy(u.y)-18*z,18*z,19.3*z)}}}}
return{init,step,draw,get villages(){return V}}})();
