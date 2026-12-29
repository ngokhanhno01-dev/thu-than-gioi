// Đảo lớn 512x512, tạo ngẫu nhiên mỗi trận. players: [{race,name,me}]
const World=(()=>{
const N=512,T=4,R=14,SEA=0,SAND=1,GRASS=2,FOREST=3,STONE=4,SNOW=5;
let cv,cx,base,starts,list,cam,pts=new Map(),raf;
function gen(n,seed){
  let s=seed>>>0;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  const G=64,g=Float32Array.from({length:G*G},rnd);
  const noise=(x,y)=>{const xi=x|0,yi=y|0,f=x-xi,h=y-yi,u=f*f*(3-2*f),v=h*h*(3-2*h),a=(i,j)=>g[((j&63)*G)+(i&63)];
    return (a(xi,yi)*(1-u)+a(xi+1,yi)*u)*(1-v)+(a(xi,yi+1)*(1-u)+a(xi+1,yi+1)*u)*v};
  const fbm=(x,y)=>noise(x,y)*.55+noise(x*2+17,y*2+5)*.28+noise(x*4+3,y*4+41)*.17;
  const m=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const d=Math.hypot(x-256,y-256)/256,e=fbm(x/54,y/54)+.62-d*1.05;
    if(e>.27){const f=fbm(x/24+30,y/24+30),h=fbm(x/38+9,y/38+50);
      m[y*N+x]=e<.32?SAND:h>.72&&d<.7?(h>.79?SNOW:STONE):f>.56?FOREST:GRASS}}
  // chỉ giữ một đảo lớn nhất
  const id=new Int32Array(N*N);let best=0,size=0,k=0;
  for(let i=0;i<N*N;i++)if(m[i]&&!id[i]){const q=[i];id[i]=++k;
    for(let j=0;j<q.length;j++)for(const t of[q[j]-1,q[j]+1,q[j]-N,q[j]+N])if(m[t]&&!id[t]){id[t]=k;q.push(t)}
    if(q.length>size){size=q.length;best=k}}
  for(let i=0;i<N*N;i++)if(id[i]!==best)m[i]=SEA;
  // điểm xuất phát: ven đảo, cách đều theo góc
  const a0=rnd()*6.283,pos=[];
  for(let p=0;p<n;p++){const a=a0+p*6.283/n;let far=80;
    for(let r=80;r<252;r++)if(m[(256+Math.sin(a)*r|0)*N+(256+Math.cos(a)*r|0)])far=r;
    const r=Math.min(Math.max(far-R-2,100),186);pos.push({x:256+Math.cos(a)*r|0,y:256+Math.sin(a)*r|0,a})}
  for(let i=0;i<N*N;i++)if(m[i]){if([i-1,i+1,i-N,i+N].some(t=>m[t]===SEA))m[i]=SAND}
  // chia đều tài nguyên: mỗi nơi cùng diện tích đất, 90 ô rừng, 36 ô đá
  for(const p of pos){const disc=[];
    for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++)if(x*x+y*y<=R*R){const i=(p.y+y)*N+p.x+x;m[i]=GRASS;disc.push({i,x,y})}
    const put=(type,count,turn)=>{const ox=Math.cos(p.a+turn)*8,oy=Math.sin(p.a+turn)*8;
      disc.filter(c=>m[c.i]===GRASS).sort((a,b)=>Math.hypot(a.x-ox,a.y-oy)-Math.hypot(b.x-ox,b.y-oy)).slice(0,count).forEach(c=>m[c.i]=type)};
    put(FOREST,90,2.1);put(STONE,36,-2.1)}
  // xáo chỗ để tộc nào đứng góc nào là ngẫu nhiên
  for(let i=n-1;i>0;i--){const j=rnd()*(i+1)|0;[pos[i],pos[j]]=[pos[j],pos[i]]}
  return {m,pos,rnd}}
function paint({m,rnd}){
  const c=document.createElement('canvas');c.width=c.height=N*T;const d=c.getContext('2d');
  const col=[['#1d5c7d','#1f6283'],['#e3c983','#d9bd74'],['#66a94a','#5c9d43'],['#4c8a3a','#47833a'],['#8d9298','#80858c'],['#eef2f6','#dde3ea']];
  const r=(x,y,w,h,f)=>{d.fillStyle=f;d.fillRect(x,y,w,h)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=m[y*N+x],px=x*T,py=y*T;
    r(px,py,T,T,col[t][rnd()<.3?1:0]);
    if(t===SEA){if(m[y*N+x-1]||m[y*N+x+1]||m[(y-1)*N+x]||m[(y+1)*N+x])r(px,py,T,T,'#3f93a8');else if(rnd()<.02)r(px,py+1,3,1,'#4c8fb0')}
    else if(t===GRASS&&rnd()<.07)r(px+1,py+1,1,2,'#86c45e');
    else if(t===FOREST&&rnd()<.7){r(px+1,py+2,1,2,'#6b4a2a');r(px,py,3,2,'#2c6334');r(px+1,py-1,1,1,'#3f7f42')}
    else if(t===STONE||t===SNOW){r(px,py+3,T,1,'#5f646c');if(rnd()<.3)r(px+1,py,2,2,'#c4c9d0')}}
  return c}
function draw(){raf=0;const w=cv.width=cv.clientWidth,h=cv.height=cv.clientHeight,S=N*T;
  const min=Math.min(w,h)/S;cam.z=Math.min(8,Math.max(min,cam.z));
  cam.x=Math.min(S,Math.max(0,cam.x));cam.y=Math.min(S,Math.max(0,cam.y));
  cx.imageSmoothingEnabled=false;cx.fillStyle='#1d5c7d';cx.fillRect(0,0,w,h);
  const sx=x=>(x-cam.x)*cam.z+w/2,sy=y=>(y-cam.y)*cam.z+h/2;
  cx.drawImage(base,sx(0),sy(0),S*cam.z,S*cam.z);
  starts.forEach((p,i)=>{const u=list[i],x=p.x*T,y=p.y*T;
    for(const [dx,dy,img] of u.units)if(img.complete)cx.drawImage(img,sx(x+dx-9),sy(y+dy-19),18*cam.z,19.3*cam.z);
    cx.font='bold 13px system-ui';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.fillStyle=u.me?'#f2b632':'#fff';
    cx.strokeText(u.name,sx(x),sy(y)-24*cam.z-4);cx.fillText(u.name,sx(x),sy(y)-24*cam.z-4)})}
const redraw=()=>{raf||=requestAnimationFrame(draw)};
function zoom(k,x,y){const w=cv.clientWidth/2,h=cv.clientHeight/2,z=Math.min(8,Math.max(Math.min(w,h)*2/(N*T),cam.z*k));
  cam.x+=(x-w)*(1/cam.z-1/z);cam.y+=(y-h)*(1/cam.z-1/z);cam.z=z;redraw()}
function bind(){
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])};
  cv.onpointerup=cv.onpointercancel=e=>pts.delete(e.pointerId);
  cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;
    const other=[...pts].find(([k])=>k!==e.pointerId);
    if(other){const q=other[1],d0=Math.hypot(o[0]-q[0],o[1]-q[1]),d1=Math.hypot(e.clientX-q[0],e.clientY-q[1]);
      if(d0>0&&d1>0)zoom(d1/d0,(e.clientX+q[0])/2,(e.clientY+q[1])/2)}
    else{cam.x-=(e.clientX-o[0])/cam.z;cam.y-=(e.clientY-o[1])/cam.z;redraw()}
    pts.set(e.pointerId,[e.clientX,e.clientY])};
  cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)};
  addEventListener('resize',()=>{if(!cv.parentElement.hidden)redraw()})}
return{gen,
  open(players,src){
    if(!cv){cv=document.getElementById('worldc');cx=cv.getContext('2d');bind()}
    cv.parentElement.hidden=false;pts.clear();
    const w=gen(players.length,Math.random()*4294967296);base=paint(w);starts=w.pos;
    list=players.map(p=>({...p,units:[['chief',0,0],['farm',-16,8],['hunt',15,9],['smith',-9,20],['war',9,21]].map(([job,dx,dy])=>{
      const img=new Image();img.onload=redraw;img.src=src(p.race,job);return[dx,dy,img]})}));
    const me=starts[players.findIndex(p=>p.me)];cam={x:me.x*T,y:me.y*T,z:3};
    document.getElementById('wall').onclick=()=>{cam={x:N*T/2,y:N*T/2,z:0};redraw()};
    document.getElementById('wme').onclick=()=>{cam={x:me.x*T,y:me.y*T,z:3};redraw()};
    redraw()}}})();
