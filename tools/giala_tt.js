/* Giả lập 1 chọi 1 cho Truyền thuyết ★★★: với nhau, với Huyền thoại ★★★, với ụ pháo 4 sao (27 bộ kỹ năng).
   Không đồ, thẻ, buff đội; máu và công dao động ±15%. node tools/giala_tt.js [số trận mỗi cặp] [js thử] [tướng cần đo, vd 'holy mauthan']  */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let p=path.join(process.cwd(),decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});r.end(d)})}).listen(0);
function sim([N,thu,chi]){
  if(thu)(0,eval)(thu);
  let s=7;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  start();cancelAnimationFrame(loop);G.q=true;
  const bac=t=>U.filter(u=>u.t===t&&u.v<5&&STATS[u.f]),TT=bac(4),HT=bac(3);
  const nguoi=(x,side)=>{ // x: tướng hoặc bộ kỹ năng ụ
    const o=x.kn?turret(side,{rang:50,unoKN:x.kn.slice()}):lineup({lv:0,gold:0,hp:100,items:[],thit:0,units:[],slots:[0,1,2,3,4,5,6,7,8].map(i=>i===4?{k:x.k,t:x.t,s:2,id:++uid}:null)},side)[0];
    const h=.85+Math.random()*.3,a=.85+Math.random()*.3;o.hp*=h;o.max=o.hp;o.atk*=a;return o};
  const danh=(x,y,dao)=>{const A=nguoi(x,dao),B=nguoi(y,1-dao);G.sim=dao?[B,A]:[A,B];G.el=0;G.ot=0;fx=[];
    while(G.el<40&&A.hp>0&&B.hp>0)step(.05);const a=Math.max(0,A.hp)/A.max,b=Math.max(0,B.hp)/B.max;return a===b?.5:a>b?1:0};
  const tb=(x,ds,n)=>{let w=0,m=0;for(const y of ds)for(let i=0;i<n;i++){w+=danh(x,y,i&1);m++}return Math.round(w/m*100)};
  const uno=[];if(chi==='toiuu'){for(let i=0;i<27;i++)uno.push({kn:[i%3,(i/3|0)%3,i/9|0]});
    // dò TT3: đổi từng hệ số, giữ nếu gần 50/70/90 hơn
    const diem=x=>{s=11;const a=tb(x,TT.filter(y=>y!==x),30),b=tb(x,HT,40),c=tb(x,uno,3);return[(a-50)**2*2+(b-70)**2+(c-90)**2*.6,a,b,c]};
    for(const x of TT)TT3[x.f]??=[1,1];
    const T0=Date.now(),cu={},ra=Math.random.bind(Math);let r=1;const ngau=()=>(r=(r*16807)%2147483647)/2147483647;
    for(const x of TT)cu[x.f]=diem(x)[0];
    for(let v=0;Date.now()-T0<265000;v++){ // dò ngẫu nhiên, ưu tiên con đang lệch nhất
      const x=v%2?TT[(v>>1)%TT.length]:TT.reduce((a,b)=>cu[b.f]>cu[a.f]?b:a),giu=TT3[x.f].slice(),rong=v%7?.25:.8;
      for(const k of[0,1])TT3[x.f][k]=Math.max(.2,Math.min(12,giu[k]*Math.exp((ngau()*2-1)*rong)));
      const m=diem(x)[0];if(m<cu[x.f])cu[x.f]=m;else TT3[x.f]=giu;
      if(v%40===39)for(const y of TT)cu[y.f]=diem(y)[0]} // đối thủ đổi hệ số thì chấm lại
    return [JSON.stringify(Object.fromEntries(TT.map(x=>[x.f,TT3[x.f].map(v=>Math.round(v*100)/100)])))]}
  for(let i=0;i<27;i++)uno.push({kn:[i%3,(i/3|0)%3,i/9|0]});
  return TT.filter(u=>!chi||chi.split(' ').includes(u.f)).map(x=>`${x.n}: TT ${tb(x,TT.filter(y=>y!==x),N)} · HT ${tb(x,HT,N)} · ụ ${tb(x,uno,Math.max(2,N/8|0))}`);
}
(async()=>{
  const b=await chromium.launch(),pg=await b.newPage(),err=[];pg.on('pageerror',e=>err.push(e.message));
  await pg.route(u=>!u.hostname.startsWith('localhost'),r=>r.abort());
  await pg.goto('http://localhost:'+srv.address().port+'/');
  console.log((await pg.evaluate(sim,[+process.argv[2]||60,process.argv[3]||'',process.argv[4]||''])).join('\n'));
  if(err.length)console.log('LỖI',err.slice(0,3));await b.close();srv.close();
})();
