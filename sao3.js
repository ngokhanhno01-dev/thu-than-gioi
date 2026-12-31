/* Chiêu riêng ★★★ của Huyền thoại, Truyền thuyết (người dùng duyệt 31/12, không cần cân bằng).
   c giống SKILL.cast. Đòn nhiều nhịp dùng hen(): hẹn giờ theo giờ trong trận. */
const hen=(t,fn)=>(G.sim.hen||(G.sim.hen=[])).push({t,fn});
function henBuoc(dt){const h=G.sim.hen;if(!h?.length)return;
  for(const x of h.slice())if((x.t-=dt)<=0){h.splice(h.indexOf(x),1);x.fn()}}
const tung=(w,t=.7)=>{if(U[w.k].f!=='cothu'&&!w.jump){w.tung=w.tungD=t;w.stun=Math.max(w.stun,t)}}; // hất tung
const rung=()=>G.shake=performance.now();
const hangY=r=>222+r*34;
const CHIEU3={
  daituong:{n:'Thiên binh giáng thế',d:u=>`Cả đội bất tử 3 giây, mưa tên khắp sân.`,
    cast(u,e,c){for(const a of c.allies){a.battu=3;add_fx('shield',900,{u:a});c.anh('sang',{x:a.x,y:a.y-22},.6,900)}
      for(let i=0;i<10;i++)hen(i*.3,()=>{add_fx('mua',350,{x:484,y:260});for(const w of foesOf(u))damage(u,w,u.atk*.5)})}},
  sutu:{n:'Vạn thú giẫm đạp',d:u=>`Đàn thú giẫm cả 3 hàng, địch bị hất tung.`,
    cast(u,e,c){const da=new Set(),phai=!u.side;
      for(let i=0;i<9;i++)hen(i*.12,()=>{const x=phai?290+i*48:680-i*48;rung();
        for(let r=0;r<3;r++)add_fx('boom',450,{x,y:hangY(r)-8,r:30,c:'#ff9a3a'});
        for(const w of foesOf(u))if(!da.has(w)&&(phai?w.x<=x+30:w.x>=x-30)){da.add(w);tung(w,1);damage(u,w,u.atk*3)}})}},
  nuhoang:{n:'Đại ngàn hồi sinh',d:u=>`Mỗi hàng địch mọc 1 Cổ thụ; đồng đội ngã được hồi sinh 1 lần.`,
    cast(u,e,c){for(const s of G.sim)if(s.cuaHau===u)s.hp=0; // tung lại thì thay cây cũ
      for(const r of[0,1,2])goiCay(u,r);
      for(const a of G.sim){if(a.side!==u.side||a.summon||a.daHoi)continue;a.daHoi=true;
        if(a.hp>0){a.revive=true;continue}
        Object.assign(a,{dead:false,hp:a.max*.3,doc:null,stun:0,shield:0,shieldBy:[],z:0,cuoi:null,hide:0});add_fx('shield',900,{u:a});add_fx('text',1200,{x:a.x,y:a.y-44,c:'#9dff6a',s:'Hồi sinh!'})}}},
  phaothu:{n:'Hoả ngục',d:u=>`Nã 3 quả liên tiếp, để lại biển lửa 4 giây.`,
    cast(u,e,c){for(let i=0;i<3;i++)hen(i*.45,()=>{const f=foesOf(u);if(!f.length)return;
      const t=f.slice().sort((a,b)=>near(f,b,60).length-near(f,a,60).length)[0],p={x:t.x,y:t.y};
      c.shot('ball',p,'#222');add_fx('boom',450,{x:p.x,y:p.y-8,r:50,c:'#ff9a3a'});rung();
      for(const w of near(f,p,70)){damage(u,w,u.atk*2.2);w.stun=Math.max(w.stun,.5)}
      for(let n=1;n<=8;n++)hen(n*.5,()=>{for(const dx of[-35,0,35])add_fx('boom',450,{x:p.x+dx,y:p.y-4,r:18,c:'#ff5a4a'});
        for(const w of near(foesOf(u),p,70))damage(u,w,u.atk*.4,'m')})})}},
  kysi:{n:'Thiết kỵ xuyên trận',d:u=>`Xung phong xuyên cả hàng, hất văng địch.`,
    cast(u,e,c){const ds=hang(c,e),dir=Math.sign(e.x-u.x)||(u.side?-1:1),
        cuoi=ds.slice().sort((a,b)=>(b.x-a.x)*dir)[0]||e,tu=u.x;
      u.y=e.y;u.x=giu(cuoi.x+dir*30);c.shield(u,flat(u,300));rung();
      for(let i=0;i<=5;i++)add_fx('boom',350,{x:tu+(u.x-tu)*i/5,y:e.y-8,r:22,c:'#cfe6ff'});
      for(const w of ds){tung(w);w.x=giu(w.x+dir*60);damage(u,w,u.atk*4)}}},
  daibang:{n:'Cuồng phong',d:u=>`Lốc xoáy quét cả sân.`,
    cast(u,e,c){const da=new Set(),phai=!u.side;
      for(let i=0;i<12;i++)hen(i*.1,()=>{const x=phai?290+i*36:686-i*36;
        for(let r=0;r<3;r++)c.fx('puff',{x,y:hangY(r)},{});
        for(const w of foesOf(u))if(!da.has(w)&&(phai?w.x<=x+25:w.x>=x-25)){da.add(w);tung(w,1);damage(u,w,u.atk*3)}})}},
  voi:{n:'Địa chấn',d:u=>`Dậm đất, choáng toàn bộ địch 2 giây.`,
    cast(u,e,c){rung();c.shield(u,flat(u,300));
      for(const w of c.foes){c.stun(w,2);add_fx('boom',450,{x:w.x,y:w.y-6,r:24,c:'#d9a85c'});c.hit(w,u.atk)}}},
  trang:{n:'Nguyệt lạc',d:u=>`Trăng rơi, chém cả sân 3 nhát.`,
    cast(u,e,c){add_fx('boom',700,{x:484,y:230,r:90,c:'#cfd8ff'});
      for(let i=0;i<3;i++)hen(.4+i*.35,()=>{rung();for(const w of foesOf(u)){c.anh('chem',w,.7,450);add_fx('slash',300,{x:w.x,y:w.y-16,r:30,dir:i%2?-1:1,c:'#cfd8ff'});damage(u,w,u.atk*2.5)}})}},
  thancay:{n:'Vạn rễ trói hồn',d:u=>`Rễ trói toàn bộ địch 2,5 giây, hút máu chia cho đội.`,
    cast(u,e,c){rung();c.shield(u,flat(u,300));let hut=0;
      for(const w of c.foes){w.troi=2.5;c.stun(w,2.5);hut+=c.hit(w,u.atk*1.5,'m')}
      const doi=c.allies.filter(a=>a.hp>0&&!a.summon);for(const a of doi)c.heal(a,hut/doi.length)}},
};
const chieuCua=u=>(u.s>2&&CHIEU3[U[u.k].f])||SKILL[U[u.k].f];
