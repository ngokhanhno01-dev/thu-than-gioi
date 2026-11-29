/* DANH HIỆU NỔI TRÊN ĐẦU NHÂN VẬT (26/11/2026: chuyển từ đầu THÚ sang đầu NHÂN VẬT).
   File này chỉ còn là HÀM VẼ DÙNG CHUNG: TTGDHDAU.draw(ctx, cx, headY, w) vẽ ảnh danh hiệu ĐANG MẶC (TTGTB.dangMac -> món có dh -> img)
   căn giữa theo cx, đáy ảnh nằm ngay trên đỉnh đầu (headY). Không có danh hiệu đang mặc thì không vẽ gì.
   (27/11/2026) + ten(): BIỆT DANH nổi trên đầu ở thám hiểm + trong trận; danh hiệu ở thám hiểm tự nâng lên nằm TRÊN biệt danh.
   (29/11/2026) ten() nhận thêm tham số txt (biệt danh tùy ý, dùng cho bot trong trận đội Tháp 118-thap-thi-luyen.js); bỏ trống thì lấy biệt danh của người chơi.
   Nơi gọi: sảnh = 84b-nhan-vat-sanh.js (hàm draw), đi thám hiểm = 89-tham-hiem-map.js (drawPlayer), trận = 84b (biệt danh, không vẽ danh hiệu), trận đội Tháp = 118 (biệt danh).
   Mọi lỗi đều bị nuốt (try/catch) để không bao giờ làm sập vòng vẽ. */
(function(root){'use strict';
var imgs={};
function getImg(src){var e=imgs[src];if(!e){e=imgs[src]=new Image();e.src=src;}return(e.complete&&e.naturalWidth)?e:null;}
function worn(){try{var tb=root.TTGTB;if(!tb||!tb.dangMac)return null;var a=tb.dangMac(),i;for(i=0;i<a.length;i++)if(a[i]&&a[i].dh&&a[i].img)return a[i].img;}catch(e){}return null;}
/* w = bề rộng ảnh danh hiệu (đơn vị của ctx); gap = khoảng hở giữa đáy danh hiệu và đỉnh đầu (số âm = đè xuống đầu) */
function draw(c,cx,headY,w,gap){
  try{var src=worn(),im=src&&getImg(src);if(!im)return false;
    var h=w*im.naturalHeight/im.naturalWidth,top=headY-(gap||0)-h;
    c.save();c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high';}catch(e1){}
    c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=w*.04;c.shadowOffsetY=w*.012;
    c.drawImage(im,cx-w/2,top,w,h);c.restore();return true;}
  catch(e){try{c.restore();}catch(e2){}return false;}}
/* BIỆT DANH (TTGNHANVAT.ten, đặt ở màn chọn nhân vật) nổi ngay trên đỉnh đầu nhân vật: bảng tối bo tròn viền vàng mảnh + chữ sáng.
   ten(ctx, cx, headY, fs, gap, txt) -> trả về CHIỀU CAO đã dùng tính từ headY đi lên (gap + cao bảng), 0 nếu chưa có biệt danh.
   txt (tùy chọn): biệt danh tùy ý thay cho biệt danh của người chơi (bot / đồng đội).
   Nơi gọi truyền số này làm 'gap' của draw() để DANH HIỆU nằm TRÊN biệt danh (chừa chỗ sẵn): draw(c,cx,headY,w,used+khoảng hở). */
function tenNV(){try{var n=root.TTGNHANVAT&&root.TTGNHANVAT.ten&&root.TTGNHANVAT.ten();return(typeof n==='string')?n.replace(/\s+/g,' ').trim():'';}catch(e){return '';}}
function ten(c,cx,headY,fs,gap,txt){
  try{var n=(typeof txt==='string')?txt.replace(/\s+/g,' ').trim():tenNV();if(!n)return 0;gap=gap||0;
    c.save();c.font='bold '+fs+'px "Noto Serif",Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    var maxW=fs*11,tw=c.measureText(n).width;
    if(tw>maxW){while(n.length>2&&c.measureText(n+'…').width>maxW)n=n.slice(0,-1);n+='…';tw=c.measureText(n).width;}
    var px=fs*.55,py=fs*.3,w=tw+px*2,h=fs+py*2,x=cx-w/2,y=headY-gap-h,r=h*.4;
    c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,h,r);else{c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
    c.fillStyle='rgba(8,12,34,.66)';c.fill();
    c.lineWidth=Math.max(1,fs*.09);c.strokeStyle='rgba(255,214,120,.85)';c.stroke();
    c.lineJoin='round';c.lineWidth=Math.max(2,fs*.22);c.strokeStyle='rgba(6,8,24,.9)';c.fillStyle='#fff3d4';
    c.strokeText(n,cx,y+h/2+fs*.04);c.fillText(n,cx,y+h/2+fs*.04);
    c.restore();return gap+h;}
  catch(e){try{c.restore();}catch(e2){}return 0;}}
root.TTGDHDAU={draw:draw,worn:worn,ten:ten,tenNV:tenNV};
})(window);
