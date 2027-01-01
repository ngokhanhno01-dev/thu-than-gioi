/* Đo cân bằng theo ĐỘI HÌNH MẠNH: tự tìm đội tốt nhất mỗi tộc rồi đấu chéo. Cùng ngân sách bậc, 0 sao, không đồ/thẻ, Thú 15 thịt.
   node tools/giala_doi.js [số đội thử mỗi tộc] [hạt giống] [js thử số] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let p=path.join(process.cwd(),decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});r.end(d)})}).listen(0);
function sim([M,seed,thu]){
  if(thu)(0,eval)(thu);
  let s=seed;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  start();cancelAnimationFrame(loop);G.q=true;
  const TEN=['Nhân','Thú','TL','VL'],TOC=[0,1,2,3],tron=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  // đội 7 quân 0 sao, tổng bậc <= TRAN, tối đa 1 Truyền thuyết, 2 Huyền thoại: mọi tộc cùng ngân sách
  const TRAN=12,hop=d=>d.reduce((x,u)=>x+u.t,0)<=TRAN&&d.filter(u=>u.t===4).length<=1&&d.filter(u=>u.t===3).length<=2;
  const taoDoi=toc=>{const pool=U.filter(u=>u.v<5&&(u.toc|0)===toc),trs=TRAITS.filter(t=>t.u.every(f=>(U[KEY[f]].toc|0)===toc));
    for(;;){const loi=new Set();for(const tr of tron(trs).slice(0,2))for(const f of tron(tr.u).slice(0,tr.need.at(-1)))if(loi.size<7)loi.add(U[KEY[f]]);
      const d=[...loi,...tron(pool.filter(u=>!loi.has(u)))].slice(0,7);if(hop(d))return{toc,ds:tron(d),w:0,n:0}}};
  const nguoi=D=>({lv:2,gold:0,hp:100,items:[],thit:15,units:D.ds.map(u=>({k:u.k,t:u.t,s:0}))});
  const danh=(X,Y,dao)=>{const A=nguoi(X),B=nguoi(Y);G.sim=dao?[lineup(B,0),lineup(A,1)].flat():[lineup(A,0),lineup(B,1)].flat();G.el=0;G.ot=0;fx=[];
    const al=s=>G.sim.filter(u=>u.side===s&&u.hp>0);while(G.el<40&&al(0).length&&al(1).length)step(.05);
    const sum=s=>al(s).reduce((x,u)=>x+u.hp,0),d=sum(0)-sum(1);return d===0?.5:(d>0)!==!!dao?1:0};
  const ung=TOC.map(t=>[...Array(M)].map(()=>taoDoi(t)));
  const chon=(list,k)=>{const ra=[];for(const D of list.slice().sort((a,b)=>b.w/b.n-a.w/a.n)){
    if(ra.every(E=>D.ds.filter(u=>E.ds.includes(u)).length<=4))ra.push(D);if(ra.length===k)break}return ra};
  let moc=TOC.map(t=>ung[t].slice(0,20));
  for(let vong=0;vong<3;vong++){
    for(const t of TOC)for(const D of ung[t]){D.w=0;D.n=0;for(const o of TOC)if(o!==t)for(let i=0;i<14;i++){D.w+=danh(D,moc[o][(i+vong*7)%moc[o].length],i&1);D.n++}}
    moc=TOC.map(t=>chon(ung[t],10))}
  const top=moc.map(x=>x.slice(0,5)),out={cap:{},doi:[]};
  for(const[a,b]of[[3,0],[3,1],[3,2]]){const R2=top[a].map(X=>top[b].map(Y=>{let w=0;for(let i=0;i<40;i++)w+=danh(X,Y,i&1);return w/40}));
    const tb=x=>Math.round(x.reduce((p,q)=>p+q,0)/x.length*100);
    out.cap[TEN[a]+' thắng '+TEN[b]]={'5 đội mạnh TB':tb(R2.flat()),'đội mạnh nhất':Math.round(R2[0][0]*100),'từng đội':R2.map(tb)}}
  for(const t of TOC)top[t].forEach((D,i)=>out.doi.push(TEN[t]+' '+(i+1)+': '+D.ds.map(u=>u.n).join(', ')));
  return out;
}
(async()=>{
  const b=await chromium.launch(),pg=await b.newPage(),err=[];pg.on('pageerror',e=>err.push(e.message));
  await pg.route(u=>!u.hostname.startsWith('localhost'),r=>r.abort());
  await pg.goto('http://localhost:'+srv.address().port+'/');
  const o=await pg.evaluate(sim,[+process.argv[2]||150,+process.argv[3]||1,process.argv[4]||'']);
  console.log(JSON.stringify(o.cap));console.log(o.doi.join('\n'));
  if(err.length)console.log('LỖI',err.slice(0,3));await b.close();srv.close();
})();
