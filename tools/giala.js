/* Giả lập tộc đấu tộc bằng đúng bộ máy trận của game. Chạy từ gốc repo:
   node tools/giala.js [số trận mỗi cặp] [hạt giống] [js thử số] [cặp, vd '10']   (cần playwright)
   Cặp: 20 = TL vs Nhân, 21 = TL vs Thú, 10 = Thú vs Nhân
   Mỗi trận: cấp máy ngẫu nhiên (5..9 quân), hai bên CÙNG danh sách bậc và sao, lính trong bậc ngẫu nhiên, đổi bên luân phiên.
   Không đồ, không thẻ; Thú 0..30 thịt, tiến hoá ngẫu nhiên. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let p=path.join(process.cwd(),decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});r.end(d)})}).listen(0);
function sim([N,seed,thu,cap]){
  if(thu)(0,eval)(thu); // sửa số thử, không đụng file
  let s=seed;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  start();cancelAnimationFrame(loop);G.q=true;
  const TEN=['Nhân','Thú','TL'],out={cap:{},theoCap:{},loi:{},linh:{},moc:{}};
  const cong=(o,k,w)=>{const x=o[k]||(o[k]=[0,0]);x[0]+=w;x[1]++};
  const mau=lv=>[...Array(5+lv)].map(()=>{let x=R(100),t=0;while(x>=RATE[lv][t])x-=RATE[lv][t++];return{t,s:Math.random()<.5?0:Math.random()<.8?1:2}});
  const doi=(toc,ds,lv)=>{const dung=new Set();return{lv,gold:0,hp:100,items:[],thit:R(31),units:ds.map(d=>{let t=d.t,m;
      for(;;){m=U.filter(u=>u.v<5&&(u.toc|0)===toc&&u.t===t&&!dung.has(u.k));if(m.length||!t)break;t--}
      if(!m.length)m=U.filter(u=>u.v<5&&(u.toc|0)===toc&&u.t===t);const u=m[R(m.length)];dung.add(u.k);return{k:u.k,t:u.t,s:d.s}})}};
  for(const[a,b]of[[2,0],[2,1],[1,0]].filter(x=>!cap||cap.split(',').includes(x.join('')))){const cap=TEN[a]+' thắng '+TEN[b];
    for(let n=0;n<N;n++){const lv=R(5),ds=mau(lv),A=doi(a,ds,lv),B=doi(b,ds,lv),dao=n&1;
      G.sim=dao?[lineup(B,0),lineup(A,1)].flat():[lineup(A,0),lineup(B,1)].flat();G.el=0;G.ot=0;fx=[];
      const al=s=>G.sim.filter(u=>u.side===s&&u.hp>0);while(G.el<40&&al(0).length&&al(1).length)step(.05);
      const sum=s=>al(s).reduce((x,u)=>x+u.hp,0),d=sum(0)-sum(1),w=d===0?.5:(d>0)!==!!dao?1:0;
      cong(out.cap,cap,w);cong(out.theoCap,cap+' | cấp máy '+(lv+1),w);
      if(a===2){for(const u of A.units)cong(out.linh,U[u.k].n,w);
        const T=tiers(field(A));for(const t of TRAITS)if(t.tl)cong(out.moc,t.n+' mốc '+(T[t.k]||0),w)}
    }}
  // lối chơi: đủ lính một tộc nhỏ, thêm lính bất kỳ cho đủ 7; đối thủ cùng bậc và sao
  const LT=+(/loi(\d)/.exec(cap)?.[1]??2); // loi0/loi1/loi2: lối chơi của Nhân/Thú/TL
  if(!cap||cap.includes('loi'))for(const tr of TRAITS.filter(t=>U[KEY[t.u[0]]].toc===LT||(!LT&&!U[KEY[t.u[0]]].toc)).filter(t=>t.u.length>2))for(let n=0;n<N/2;n++){
    const ru=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
    const goc=tr.u.map(f=>U[KEY[f]]),them=ru(U.filter(u=>u.v<5&&(u.toc|0)===LT&&!goc.includes(u)));
    const ds=[...goc,...them].slice(0,7).map(u=>({t:u.t,s:Math.random()<.7?0:1,k:u.k}));
    const A={lv:2,gold:0,hp:100,items:[],units:ds.map(d=>({k:d.k,t:d.t,s:d.s}))},b=LT===0?1+(n&1):LT===1?(n&1)*2:n&1,B=doi(b,ds,2),dao=n&2;
    G.sim=dao?[lineup(B,0),lineup(A,1)].flat():[lineup(A,0),lineup(B,1)].flat();G.el=0;G.ot=0;fx=[];
    const al=s=>G.sim.filter(u=>u.side===s&&u.hp>0);while(G.el<40&&al(0).length&&al(1).length)step(.05);
    const sum=s=>al(s).reduce((x,u)=>x+u.hp,0),d=sum(0)-sum(1);cong(out.loi,tr.n,d===0?.5:(d>0)!==!!dao?1:0)}
  return out;
}
(async()=>{
  const b=await chromium.launch(),pg=await b.newPage(),err=[];pg.on('pageerror',e=>err.push(e.message));
  await pg.route(u=>!u.hostname.startsWith('localhost'),r=>r.abort());
  await pg.goto('http://localhost:'+srv.address().port+'/');
  const o=await pg.evaluate(sim,[+process.argv[2]||3000,+process.argv[3]||1,process.argv[4]||'',process.argv[5]||'']);
  for(const[ten,x]of Object.entries(o)){console.log('== '+ten);
    console.log(Object.entries(x).sort((a,b)=>ten==='linh'?b[1][0]/b[1][1]-a[1][0]/a[1][1]:a[0].localeCompare(b[0])).map(([k,[w,n]])=>`${k}: ${(w/n*100).toFixed(1)}% (${n})`).join(ten==='cap'?'\n':' · '))}
  if(err.length)console.log('LỖI',err.slice(0,3));await b.close();srv.close();
})();
