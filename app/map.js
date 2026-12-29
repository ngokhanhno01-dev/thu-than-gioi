// Đảo lớn 1024x1024, tạo ngẫu nhiên mỗi trận. players: [{race,name,me}]
const World=(()=>{
const N=1024,T=4,R=14,SEA=0,SAND=1,GRASS=2,FOREST=3,STONE=4,SNOW=5;
let cv,cx,M,over,starts,list,cam,beasts=[],tick,pts=new Map(),raf,mine,n=0;
const chunks=new Map(),C=128,CP=C*T;
function gen(n,seed){
  let s=seed>>>0;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  const G=64,g=Float32Array.from({length:G*G},rnd);
  const noise=(x,y)=>{const xi=x|0,yi=y|0,f=x-xi,h=y-yi,u=f*f*(3-2*f),v=h*h*(3-2*h),a=(i,j)=>g[((j&63)*G)+(i&63)];
    return (a(xi,yi)*(1-u)+a(xi+1,yi)*u)*(1-v)+(a(xi,yi+1)*(1-u)+a(xi+1,yi+1)*u)*v};
  const fbm=(x,y)=>noise(x,y)*.55+noise(x*2+17,y*2+5)*.28+noise(x*4+3,y*4+41)*.17;
  const m=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const d=Math.hypot(x-512,y-512)/512,e=fbm(x/100,y/100)+.62-d*1.05;
    if(e>.27){const f=fbm(x/34+30,y/34+30),h=fbm(x/58+9,y/58+50);
      m[y*N+x]=e<.32?SAND:h>.72&&d<.7?(h>.79?SNOW:STONE):f>.56?FOREST:GRASS}}
  // chỉ giữ một đảo lớn nhất
  const id=new Int32Array(N*N);let best=0,size=0,k=0;
  for(let i=0;i<N*N;i++)if(m[i]&&!id[i]){const q=[i];id[i]=++k;
    for(let j=0;j<q.length;j++)for(const t of[q[j]-1,q[j]+1,q[j]-N,q[j]+N])if(m[t]&&!id[t]){id[t]=k;q.push(t)}
    if(q.length>size){size=q.length;best=k}}
  for(let i=0;i<N*N;i++)if(id[i]!==best)m[i]=SEA;
  // điểm xuất phát: ven đảo, cách đều theo góc
  const a0=rnd()*6.283,pos=[];
  for(let p=0;p<n;p++){const a=a0+p*6.283/n;let far=160;
    for(let r=160;r<508;r++)if(m[(512+Math.sin(a)*r|0)*N+(512+Math.cos(a)*r|0)])far=r;
    const r=Math.min(Math.max(far-R-2,200),380);pos.push({x:512+Math.cos(a)*r|0,y:512+Math.sin(a)*r|0,a})}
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
// hình nhỏ vẽ bằng chữ: mỗi ký tự 1 điểm ảnh
const PAL={k:'#1b1420',g:'#2c6334',G:'#3f8a45',l:'#5fae55',t:'#6b4a2a',p:'#1f4f3a',P:'#2f7050',r:'#d8434e',s:'#8d9298',S:'#c4c9d0',d:'#5f646c',w:'#ffffff',y:'#ffd84a',m:'#e88ab8',b:'#a9713f',B:'#7a4c28',n:'#4a3b36',o:'#8a8f99',c:'#efe9da'};
const ART={oak:['...kkkk...','..kGllGk..','.kGllGGGk.','kGllGGGggk','kGGGGGgggk','kgGGgggggk','.kgggggk..','...kttk...','....tt....','...tttt...'],
pine:['....kk....','...kPPk...','..kPPppk..','...kPpk...','..kPPppk..','.kPPppppk.','..kPPpk...','.kPPppppk.','kPPppppppk','....tt....'],
palm:['.GG...GG.','GllG.GllG','g..GlG..g','..GgtgG..','.g..t..g.','....t....','.....t...','.....t...'],
bush:['..GGG..','.GrGlG.','GlGGrGg','GGrGGgg','.ggggg.'],flower:['.y.','ywy','.g.'],flower2:['.m.','mym','.g.'],
rock:['..SS..','.SsssS','Sssssd','ssdddd'],
peak:['......kk......','.....kSSk.....','....kSSsdk....','...kSsssddk...','..kSSsssdddk..','.kSsssssddddk.','kSsssssssddddk'],
snow:['......kk......','.....kwwk.....','....kwwwSk....','...kwSwsddk...','..kSSsssdddk..','.kSsssssddddk.','kSsssssssddddk'],
deer:['......t.t','......ttt','.....bbbk','bbbbbbb..','cbbbbbb..','.b.b.b.b.','.B.B.B.B.'],
boar:['..nnnnn..','.nnnnnnn.','nnnnnnnkn','nnnnnnnBc','.n.n.n.n.'],
wolf:['.......o.o','.......ooo','o.....ookn','oooooooo..','.oooooo...','.o.o..o.o.'],
rabbit:['....c.c','....c.c','...cccc','.ccccck','wccccc.','.c..c..'],
sheep:['.wwwww...','wwwwwwwnn','wwwwwwwnk','.wwwwwwn.','.n.n..n..']};
const art={};
function sprites(){for(const k in ART){const c=document.createElement('canvas');c.width=Math.max(...ART[k].map(r=>r.length));c.height=ART[k].length;const d=c.getContext('2d');
  ART[k].forEach((row,y)=>[...row].forEach((ch,x)=>{if(PAL[ch]){d.fillStyle=PAL[ch];d.fillRect(x,y,1,1)}}));art[k]=c}}
const COL=[['#1d5c7d','#1f6283'],['#e3c983','#d9bd74'],['#66a94a','#5c9d43'],['#4c8a3a','#47833a'],['#8d9298','#80858c'],['#eef2f6','#dde3ea']];
const hash=(x,y)=>{let h=(x*374761393+y*668265263)^M.seed;h=(h^h>>>13)*1274126177;return((h^h>>>16)>>>0)/4294967296};
const at=(x,y)=>x<0||y<0||x>=N||y>=N?SEA:M.m[y*N+x];
const near=(x,y)=>starts.some(p=>(p.x-x)**2+(p.y-y)**2<64);
// vẽ từng mảnh 128x128 ô khi cần, để đảo lớn mà máy không quá tải
function chunk(i,j){const key=i+','+j;let c=chunks.get(key);
  if(c){chunks.delete(key);chunks.set(key,c);return c}
  c=document.createElement('canvas');c.width=c.height=CP;const d=c.getContext('2d'),x0=i*C,y0=j*C;
  const r=(x,y,w,h,f)=>{d.fillStyle=f;d.fillRect(x,y,w,h)};
  for(let y=y0;y<y0+C;y++)for(let x=x0;x<x0+C;x++){const t=at(x,y),px=(x-x0)*T,py=(y-y0)*T,h=hash(x,y);
    r(px,py,T,T,COL[t][h<.3?1:0]);
    if(t===SEA){if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))r(px,py,T,T,'#3f93a8');else if(h>.98)r(px,py+1,3,1,'#4c8fb0')}
    else if(t===GRASS&&h>.93)r(px+1,py+1,1,2,'#86c45e')}
  const put=(n,x,y)=>{const a=art[n];d.drawImage(a,(x-x0)*T+2-(a.width>>1),(y-y0)*T+4-a.height)};
  // vật thể: vẽ từ trên xuống, lấn qua mép mảnh bên cạnh
  for(let y=y0-4;y<y0+C+4;y++)for(let x=x0-4;x<x0+C+4;x++){const t=at(x,y);if(!t)continue;const h=hash(x+7,y+13);
    if(t===FOREST){if((x+(y/2&1))%2===0&&y%2===0&&h<.85)put(hash(x>>5,y>>5)<.5?'pine':'oak',x,y)}
    else if(t===STONE||t===SNOW){if(x%4===((y/3|0)%2)*2&&y%3===0&&h<.75&&!near(x,y))put(t===SNOW?'snow':'peak',x,y);else if(h>.96)put('rock',x,y)}
    else if(near(x,y))continue;
    else if(t===GRASS){if(h<.004)put('oak',x,y);else if(h<.008)put('bush',x,y);else if(h<.02)put(h<.014?'flower':'flower2',x,y);else if(h>.998)put('rock',x,y)}
    else if(t===SAND&&h<.006)put('palm',x,y)}
  chunks.set(key,c);if(chunks.size>48)chunks.delete(chunks.keys().next().value);return c}
// ảnh thu nhỏ (1 ô = 1 điểm) dùng khi nhìn cả đảo
function mini(){const c=document.createElement('canvas');c.width=c.height=N;const d=c.getContext('2d'),im=d.createImageData(N,N);
  const rgb=['#1d5c7d','#e3c983','#66a94a','#3a7434','#8d9298','#eef2f6'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  for(let i=0;i<N*N;i++){const t=M.m[i],v=rgb[t],k=t&&hash(i%N,i/N|0)<.18?.86:1;im.data.set([v[0]*k,v[1]*k,v[2]*k,255],i*4)}
  d.putImageData(im,0,0);return c}
function spawn(){beasts=[];const kinds=['deer','boar','wolf','rabbit','sheep'];
  for(let tries=0;beasts.length<1500&&tries<60000;tries++){const x=Math.random()*N|0,y=Math.random()*N|0,t=at(x,y);
    if((t===GRASS||t===FOREST)&&!starts.some(p=>(p.x-x)**2+(p.y-y)**2<900))
      for(let n=0;n<3;n++)beasts.push({k:kinds[tries%5],x:x*T+n*11,y:y*T+n%2*7,dx:0,dy:0,f:1})}}
function live(){if(cv.parentElement.hidden){clearInterval(tick);return}
  for(const b of beasts){if(Math.random()<.04){const go=Math.random()<.6;b.dx=go?(Math.random()-.5)*2.4:0;b.dy=go?(Math.random()-.5)*1.6:0;if(b.dx)b.f=b.dx<0?-1:1}
    const t=at((b.x+b.dx)/T|0,(b.y+b.dy)/T|0);if(t===GRASS||t===FOREST||t===SAND){b.x+=b.dx*.6;b.y+=b.dy*.6}else b.dx=b.dy=0}
  Life.step(.06);panel();
  for(const[x,y]of Life.dirty)for(let j=(y-6)/C|0;j<=(y+6)/C|0;j++)for(let i=(x-6)/C|0;i<=(x+6)/C|0;i++)chunks.delete(i+','+j);
  if(beasts.length<1200&&Math.random()<.2){const b=beasts[Math.random()*beasts.length|0];beasts.push({...b,dx:0,dy:0})}
  if(++n%8===0)hud();if(cam.z>=.6||n%16===0)redraw()}
let box,news,bar,stat,note='',noteT=0,top,ban,seen=0,banT=0,hb,hp,showH=false,wb,hd,of,en,ck='',skip=false;
function panel(){if(!box){const mk=css=>{const d=document.createElement('div');d.style.cssText='position:absolute;z-index:5;color:#f5e6c4;padding:0 4px;font:12px/1.5 system-ui;'+css;cv.parentElement.appendChild(d);return d};
    box=mk('right:8px;top:56px;min-width:150px;border-style:solid;border-width:18px;border-image:url(art/bang-nho.png) 60 fill stretch;background:none;');news=mk('left:8px;bottom:100px;max-width:60%;pointer-events:none;border-style:solid;border-width:14px;border-image:url(art/bang-nho.png) 60 fill stretch;background:none;');
    top=mk('right:8px;top:6px;font-weight:bold;border-style:solid;border-width:10px 14px;border-image:url(art/btn-toi.png) 30 45 fill stretch;background:none;');ban=mk('left:50%;top:52px;transform:translateX(-50%);width:max-content;max-width:80%;text-align:center;font:bold 14px system-ui;pointer-events:none;border-style:solid;border-width:34px 30px 18px;border-image:url(art/bang-ten.png) 90 80 50 80 fill stretch;background:none;');
    bar=mk('left:8px;bottom:50px;background:none;padding:0');stat=document.createElement('div');stat.style.cssText='text-shadow:0 1px 2px #000;margin-bottom:4px';bar.appendChild(stat);
    for(const k in Life.POWER){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=Life.POWER[k].n+' '+Life.POWER[k].c;
      b.style.cssText='margin-right:6px;padding:7px 9px;border:2px solid #f2b632;border-radius:8px;background:#1b1420;color:#fff;font:bold 12px system-ui';
      b.onclick=()=>{note=Life.cast(k);noteT=performance.now()+2500;panel();redraw()};bar.appendChild(b)}}
  if(!hb){hb=document.createElement('button');hb.type='button';hb.textContent='📜 Sử làng';hb.style.cssText='margin-top:6px;padding:7px 9px;border:2px solid #f2b632;border-radius:8px;background:#1b1420;color:#fff;font:bold 12px system-ui';
    hb.onclick=()=>{showH=!showH;panel()};bar.appendChild(hb);hp=document.createElement('div');hp.style.cssText='position:absolute;z-index:6;left:8px;top:52px;max-width:85%;max-height:55%;overflow:auto;background:#1b1420f2;border:2px solid #f2b632;border-radius:8px;padding:8px 12px;color:#f5e6c4;font:12px/1.6 system-ui';cv.parentElement.appendChild(hp)}
  if(!wb){wb=hb.cloneNode();wb.textContent='⚔️ Xem trận';wb.onclick=()=>{const F=Life.front();if(F){Life.select(0,0,0);cam={x:F.x,y:F.y,z:2.5};redraw()}};bar.appendChild(wb)}
  wb.hidden=!Life.front();
  hp.hidden=!showH;cardsUI();if(showH)hp.innerHTML=Life.history();
  const m=Life.mine;top.textContent=Life.clock();const B=Life.banner;if(B&&B.id!==seen){seen=B.id;ban.textContent=B.s;banT=performance.now()+5000}ban.hidden=performance.now()>banT;stat.textContent=performance.now()<noteT?note:`Tín ngưỡng ${m.faith|0} · Lòng tin ${m.trust|0} · Lòng dân ${m.loyal|0} · Thần Lực ${m.power}${Life.holy===null?'':' · ⚔️ '+(Life.holy/60|0)+':'+String(Life.holy%60).padStart(2,'0')}`;
  for(const b of bar.querySelectorAll('button[data-k]'))b.style.opacity=m.faith<Life.POWER[b.dataset.k].c?.5:1
  const u=Life.selected,h=Life.info();box.hidden=!h;if(h){box.innerHTML=h;cam.x+=(u.x-cam.x)*.15;cam.y+=(u.y-cam.y)*.15}
  news.hidden=!Life.logs.length;news.innerHTML=Life.logs.join('<br>')}
const TYPE={'Phước lành':['phuoc','#f2c14e'],'Cứu nạn':['cuu','#63d68a'],'Thần phạt':['phat','#f0605a'],'Bản vẽ':['banve','#62b4f0'],'Quặng hiếm':['quang','#c17cf2'],'Viện binh':['vien','#ff9d45']};
// thẻ: khung theo loại, hình ở ô trên, tên ở dải giữa, công dụng ở dưới
const card=(c,w)=>`position:relative;width:min(${w}px,21vw,44vh);aspect-ratio:2/3;padding:0;border:0;background:url(art/the-${TYPE[c[0]][0]}.png) center/100% 100%;image-rendering:pixelated;container-type:inline-size`;
const TIER=[['Thường',''],['Hiếm','#62b4f0'],['Sử thi','#c17cf2'],['Huyền thoại','#ffd84a']];
function face(c,r){const[icon,...name]=c[1].split(' '),at=(top,size,txt,css='')=>`<span style="position:absolute;left:10%;right:10%;top:${top}%;font-size:${size}cqw;line-height:1.25;text-align:center;${css}">${txt}</span>`;
  return at(17,24,icon)+at(36,7,TIER[r][0],`font-weight:bold;color:${TIER[r][1]||'#cfcfcf'}`)+at(50,8.5,name.join(' '),'font-weight:bold;white-space:nowrap')+at(64,8,c[3])+at(84,7.5,c[0]+' · 🔮 '+c[2],`color:${TYPE[c[0]][1]}`)}
function cardsUI(){const R=Life.result(),key=JSON.stringify([Life.offer,Life.hand,R,skip]);
  if(!hd){const mk=css=>{const d=document.createElement('div');d.style.cssText='position:absolute;display:flex;gap:8px;justify-content:center;color:#f5e6c4;font:12px/1.4 system-ui;'+css;cv.parentElement.appendChild(d);return d};
    hd=mk('z-index:5;right:8px;bottom:58px;flex-direction:column;align-items:flex-end');of=mk('z-index:7;left:0;right:0;top:28%');en=mk('z-index:9;inset:0;flex-direction:column;align-items:center;background:#000c;font-size:16px')}
  if(key===ck)return;ck=key;
  const btn=(box,html,css,fn)=>{const b=document.createElement('button');b.type='button';b.innerHTML=html;b.style.cssText='border:2px solid #f2b632;border-radius:10px;background:#1b1420f2;color:#f5e6c4;padding:8px 10px;font:12px/1.4 system-ui;'+css;b.onclick=fn;box.appendChild(b)};
  hd.innerHTML=of.innerHTML=en.innerHTML='';
  Life.hand.forEach((k,i)=>{const c=Life.CARDS[k];btn(hd,`${c[1]} · ${c[2]}`,`border-color:${TYPE[c[0]][1]};border-width:3px;font-weight:bold`,()=>{const m=Life.play(i);if(m){note=m;noteT=performance.now()+2500}panel();redraw()})});
  for(const k of Life.offer||[]){const c=Life.CARDS[k];btn(of,face(c,Life.RARE[k]|0),card(c,150)+(Life.RARE[k]?`;border-radius:10px;box-shadow:0 0 ${Life.RARE[k]*7}px ${Life.RARE[k]*2}px ${TIER[Life.RARE[k]][1]}`:''),()=>{Life.take(k);panel()})}
  en.style.display=R&&!skip?'flex':'none';
  if(R){en.innerHTML=`<b style="font-size:28px">${R.win?'🌟 Chiến thắng':'☠️ Bạn đã thua'}</b><span>${R.win?'Làng bạn là làng cuối cùng còn lại.':'Làng bạn đã bị loại, đứng hạng '+R.rank+'.'}</span>`;
    btn(en,'Về sảnh','padding:10px 22px',()=>document.getElementById('wx').click());btn(en,'Xem tiếp','',()=>{skip=true;panel()})}}
function hud(){document.getElementById('hud').textContent=`Dân ${mine.people.length} · Lương ${mine.food|0} · Gỗ ${mine.wood|0} · Đá ${mine.stone|0} · Nhà ${mine.houses.filter(h=>h.built).length}`}
function draw(){raf=0;const w=cv.clientWidth,h=cv.clientHeight,S=N*T;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const min=Math.min(w,h)/S;cam.z=Math.min(8,Math.max(min,cam.z));
  cam.x=Math.min(S,Math.max(0,cam.x));cam.y=Math.min(S,Math.max(0,cam.y));
  cx.imageSmoothingEnabled=false;cx.fillStyle='#1d5c7d';cx.fillRect(0,0,w,h);
  const sx=x=>Math.round((x-cam.x)*cam.z+w/2),sy=y=>Math.round((y-cam.y)*cam.z+h/2);
  if(cam.z<.6)cx.drawImage(over,sx(0),sy(0),S*cam.z,S*cam.z);
  else{const lx=cam.x-w/2/cam.z,ly=cam.y-h/2/cam.z,hx=cam.x+w/2/cam.z,hy=cam.y+h/2/cam.z;
    for(let j=Math.max(0,ly/CP|0);j<=Math.min(N/C-1,hy/CP|0);j++)for(let i=Math.max(0,lx/CP|0);i<=Math.min(N/C-1,hx/CP|0);i++)
      cx.drawImage(chunk(i,j),sx(i*CP),sy(j*CP),sx((i+1)*CP)-sx(i*CP),sy((j+1)*CP)-sy(j*CP));
    for(const b of beasts){if(b.x<lx-20||b.x>hx+20||b.y<ly-20||b.y>hy+20)continue;const a=art[b.k];
      cx.save();cx.translate(sx(b.x),sy(b.y));cx.scale(b.f*cam.z,cam.z);cx.drawImage(a,-a.width/2,-a.height);cx.restore()}}
  Life.land(cx,sx,sy,cam.z,w,h);if(cam.z>=.6)Life.draw(cx,sx,sy,cam.z,w,h,art);
  starts.forEach((p,i)=>{const u=list[i],x=p.x*T,y=p.y*T;
    if(cam.z<.6){cx.fillStyle=u.me?'#f2b632':'#fff';cx.strokeStyle='#000';cx.lineWidth=2;cx.beginPath();cx.arc(sx(x),sy(y),5,0,7);cx.fill();cx.stroke()}
    cx.font='bold 13px system-ui';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.fillStyle=u.me?'#f2b632':'#fff';
    const ty=sy(y)-(cam.z<.6?10:34*cam.z+4),label=u.name+' ('+Life.villages[i].people.length+')';cx.strokeText(label,sx(x),ty);cx.fillText(label,sx(x),ty)})}
const redraw=()=>{raf||=requestAnimationFrame(draw)};
function zoom(k,x,y){const w=cv.clientWidth/2,h=cv.clientHeight/2,z=Math.min(8,Math.max(Math.min(w,h)*2/(N*T),cam.z*k));
  cam.x+=(x-w)*(1/cam.z-1/z);cam.y+=(y-h)*(1/cam.z-1/z);cam.z=z;redraw()}
function bind(){
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])};
  let down;cv.addEventListener('pointerdown',e=>down=pts.size>1?null:[e.clientX,e.clientY]);
  cv.onpointercancel=e=>pts.delete(e.pointerId);
  cv.onpointerup=e=>{pts.delete(e.pointerId);if(!down||cam.z<.6||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;
    const b=cv.getBoundingClientRect();Life.select(cam.x+(e.clientX-b.left-b.width/2)/cam.z,cam.y+(e.clientY-b.top-b.height/2)/cam.z,Math.max(12,28/cam.z));panel();redraw()};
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
    if(!cv){cv=document.getElementById('worldc');cx=cv.getContext('2d');bind();
      const st=cv.parentElement.style;st.userSelect=st.webkitUserSelect=st.webkitTouchCallout='none'}
    cv.parentElement.hidden=false;pts.clear();
    const seed=Math.random()*4294967296;M=gen(players.length,seed);M.seed=seed|0;starts=M.pos;
    if(!art.oak)sprites();chunks.clear();over=mini();spawn();clearInterval(tick);tick=setInterval(live,60);
    list=players;skip=false;ck='';Life.init(M,players,beasts,src);mine=Life.villages[players.findIndex(p=>p.me)];hud();
    const me=starts[players.findIndex(p=>p.me)];cam={x:me.x*T,y:me.y*T,z:3};
    document.getElementById('wall').onclick=()=>{cam={x:N*T/2,y:N*T/2,z:0};redraw()};
    document.getElementById('wme').onclick=()=>{cam={x:me.x*T,y:me.y*T,z:3};redraw()};
    redraw()}}})();
