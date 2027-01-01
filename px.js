/* Vẽ pixel art bằng code: mọi hình bám lưới ô vuông P, không khử răng cưa.
   Sân đấu P=2 (1 ô = 1 điểm ảnh của lính), máy quay P=10 (toạ độ ảnh gốc khung_may). */
function cells(g,P,col,list){ // tô mỗi ô đúng 1 lần (không đậm chồng khi trong suốt)
  g.fillStyle=col;g.beginPath();const seen=new Set();
  for(const[x,y]of list){const k=x+','+y;if(!seen.has(k)){seen.add(k);g.rect(x*P,y*P,P,P)}}
  g.fill();
}
function lineCells(x0,y0,x1,y1,w=1,P=2){
  let x=Math.round(x0/P),y=Math.round(y0/P);const X=Math.round(x1/P),Y=Math.round(y1/P),
    dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,out=[],o=-(w>>1);let e=dx+dy;
  for(;;){for(let i=0;i<w;i++)for(let j=0;j<w;j++)out.push([x+o+i,y+o+j]);
    if(x===X&&y===Y)return out;const t=2*e;if(t>=dy){e+=dy;x+=sx}if(t<=dx){e+=dx;y+=sy}}
}
const pline=(g,x0,y0,x1,y1,col,w=1,P=2)=>cells(g,P,col,lineCells(x0,y0,x1,y1,w,P));
function oval(cx,cy,rx,ry,P=2){ // {fill: mọi ô trong elip, edge: ô viền}
  const X=Math.round(cx/P),Y=Math.round(cy/P),a=Math.max(1,rx/P),b=Math.max(1,ry/P),
    inside=(x,y)=>(x/(a+.3))**2+(y/(b+.3))**2<=1,fill=[],edge=[];
  for(let y=-Math.ceil(b);y<=b;y++)for(let x=-Math.ceil(a);x<=a;x++)if(inside(x,y)){
    fill.push([X+x,Y+y]);if(!inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||!inside(x,y+1))edge.push([X+x,Y+y])}
  return{fill,edge};
}
const pdisc=(g,x,y,r,col,P=2)=>cells(g,P,col,oval(x,y,r,r,P).fill);
const pring=(g,x,y,rx,ry,col,P=2)=>cells(g,P,col,oval(x,y,rx,ry,P).edge);
function parc(g,cx,cy,r,a0,a1,col,w=1,P=2){
  const out=[];for(let a=a0;a<a1;a+=P/r/2)out.push(...lineCells(cx+Math.cos(a)*r,cy+Math.sin(a)*r,cx+Math.cos(a)*r,cy+Math.sin(a)*r,w,P));
  cells(g,P,col,out);
}
function pframe(g,x,y,w,h,col,t=1,P=2){ // khung chữ nhật góc bậc thang
  const X=Math.round(x/P),Y=Math.round(y/P),W=Math.round(w/P),H=Math.round(h/P),out=[];
  for(let i=0;i<W;i++)for(let j=0;j<H;j++){
    const dx=Math.min(i,W-1-i),dy=Math.min(j,H-1-j);
    if(dx+dy>0&&(dx<t||dy<t||(dx===t&&dy===t)))out.push([X+i,Y+j])}
  cells(g,P,col,out);
}
function bits(g,rows,x,y,cols,P=2){ // hình nhỏ vẽ bằng ký tự, (x,y) = tâm
  const X=Math.round(x/P)-(rows[0].length>>1),Y=Math.round(y/P)-(rows.length>>1);
  for(const c in cols){const out=[];rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v===c)out.push([X+i,Y+j])}));cells(g,P,cols[c],out)}
}
const STAR=['...k...','..kok..','kkkokkk','koooook','.koook.','.kokok.','.kk.kk.'];
const pstars=(g,n,x,y,c='#ffd35c')=>{for(let i=0;i<n;i++)bits(g,STAR,x+(i-(n-1)/2)*8,y-2,{k:'#140b1c',o:c},1.5)};
const SPARK=['.a.','aoa','.a.'];
const DOWN=['kkkkk','koook','.kok.','..k..'];
/* Chữ pixel: vẽ cỡ nhỏ, bỏ điểm mờ, thêm viền tối rồi phóng to. Giữ được dấu tiếng Việt */
const textCache={};
function textImg(s,size,col){
  const key=s+'|'+size+col;if(textCache[key])return textCache[key];
  const c=document.createElement('canvas'),m=c.getContext('2d'),font='bold '+size+'px serif';
  m.font=font;c.width=Math.ceil(m.measureText(s).width)+4;c.height=Math.ceil(size*1.7)+4;
  m.font=font;m.fillStyle='#fff';m.textBaseline='alphabetic';m.fillText(s,2,Math.round(size*1.25)+2);
  const W=c.width,H=c.height,d=m.getImageData(0,0,W,H),on=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&d.data[(y*W+x)*4+3]>110;
  const main=[],shade=[],edge=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(on(x,y))(on(x,y+1)?main:shade).push([x,y]);
    else if([-1,0,1].some(i=>[-1,0,1].some(j=>on(x+i,y+j))))edge.push([x,y])}
  const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');
  cells(g,1,'#1a0f22',edge);cells(g,1,col,main);cells(g,1,'#d98a2b',shade);
  return textCache[key]=o;
}
function ptext(g,s,x,y,size,col='#ffd35c',P=2){ // (x,y) = giữa đáy chữ
  const im=textImg(s,size,col),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  g.drawImage(im,Math.round((x-im.width*P/2)/P)*P,Math.round((y-(size*1.25+2)*P)/P)*P,im.width*P,im.height*P);g.imageSmoothingEnabled=sm;
}
const KHUNG={};for(const n of['the','lom']){KHUNG[n]=new Image();KHUNG[n].src='assets/ui/px/'+n+'.png'}
function khung9(g,n,x,y,w,h,c){ // vẽ khung 9 mảnh, phóng 2 lần; c = cỡ góc trong ảnh
  const im=KHUNG[n];if(!im.complete||!im.width)return;
  const S=im.width,sm=g.imageSmoothingEnabled,d=c*2,sx=[0,c,S-c],sw=[c,S-2*c,c],dx=[x,x+d,x+w-d],dw=[d,w-2*d,d],dy=[y,y+d,y+h-d],dh=[d,h-2*d,d];
  g.imageSmoothingEnabled=false;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.drawImage(im,sx[i],sx[j],sw[i],sw[j],dx[i],dy[j],dw[i],dh[j]);
  g.imageSmoothingEnabled=sm;
}
const panel=(g,x,y,w,h)=>khung9(g,'the',x,y,w,h,5);
