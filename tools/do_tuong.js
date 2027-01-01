/* Đo tướng Huyền thoại (bậc 3), Truyền thuyết (bậc 4): 2 đội cùng 6 quân nền (3 Vong linh + 3 tộc khác), chỉ khác 1 tướng. 0 sao, không đồ.
   node tools/do_tuong.js [số bộ nền] [hạt giống] [js thử số] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{let p='.'+q.url.split('?')[0];if(p==='./')p='./index.html';fs.readFile(p,(e,d)=>{r.writeHead(e?404:200,{'content-type':p.endsWith('.js')?'text/javascript;charset=utf-8':p.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});r.end(d)})}).listen(0);
function sim([K,seed,thu]){
  if(thu)(0,eval)(thu);
  let s=seed;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  start();cancelAnimationFrame(loop);G.q=true;
  const tron=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]),thap=U.filter(u=>u.v<5&&u.t<3);
  const nen=[...Array(K)].map(()=>[...tron(thap.filter(u=>u.toc===3)).slice(0,3),...tron(thap.filter(u=>u.toc!==3)).slice(0,3)]);
  const S=+(globalThis.SAO||0);const ng=ds=>({lv:2,gold:0,hp:100,items:[],thit:15,units:ds.map(u=>({k:u.k,t:u.t,s:S}))});
  const danh=(a,b,dao)=>{G.sim=dao?[lineup(ng(b),0),lineup(ng(a),1)].flat():[lineup(ng(a),0),lineup(ng(b),1)].flat();G.el=0;G.ot=0;fx=[];
    const al=s=>G.sim.filter(u=>u.side===s&&u.hp>0);while(G.el<40&&al(0).length&&al(1).length)step(.05);
    const sum=s=>al(s).reduce((x,u)=>x+u.hp,0),d=sum(0)-sum(1);return d===0?.5:(d>0)!==!!dao?1:0};
  const ra={};
  for(const t of[3,4]){const L=U.filter(u=>u.v<5&&u.t===t),w=L.map(()=>0),n=L.map(()=>0);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)for(const b of nen)for(const dao of[0,1]){const r=danh([...b,L[i]],[...b,L[j]],dao);w[i]+=r;w[j]+=1-r;n[i]++;n[j]++}
    ra['bậc '+t]=L.map((u,i)=>[u.n,u.toc|0,Math.round(w[i]/n[i]*100)]).sort((a,b)=>b[2]-a[2])}
  return ra;
}
(async()=>{const b=await chromium.launch(),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto('http://localhost:'+srv.address().port);
  const o=await p.evaluate(sim,[+process.argv[2]||10,+process.argv[3]||1,process.argv[4]||'']);
  for(const k in o)console.log(k+': '+o[k].map(([n,t,w])=>n+(t===3?' [VL]':'')+' '+w).join(' | '));if(err.length)console.log('LỖI',err.slice(0,3));await b.close();srv.close()})();
