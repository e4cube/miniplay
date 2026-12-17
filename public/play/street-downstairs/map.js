'use strict';
window.StreetMap=(canvas,engine)=>{
canvas.width=480;canvas.height=316;const c=canvas.getContext('2d');
let P=(x,y)=>[240+(x-y)*27,80+(x+y)*13.5];
function shape(points,fill,stroke){c.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function path(points,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();c.lineWidth=1;}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);}
function diamond(x,y,r,fill,outline){shape([[x,y-r/2],[x+r,y],[x,y+r/2],[x-r,y]],fill,outline);}
function block(x,y,w,h,top,left,right){shape([[x-w,y-w/2-h],[x,y-h],[x,y],[x-w,y-w/2]],left);shape([[x,y-h],[x+w,y-w/2-h],[x+w,y-w/2],[x,y]],right);shape([[x-w,y-w/2-h],[x,y-w-h],[x+w,y-w/2-h],[x,y-h]],top);}
function tree(x,y,s=1,v=0){c.save();c.translate(x,y);c.scale(s,s);diamond(4,2,12,'#4f6c4d60');rect(-1,-12,3,13,'#765842');rect(1,-10,1,8,'#533e2d');const leaf=v?'#668d51':'#3c7555';shape([[-12,-19],[-11,-26],[-6,-29],[-4,-35],[4,-35],[7,-30],[12,-28],[14,-19],[10,-14],[4,-12],[-5,-13]],leaf);shape([[-8,-24],[-3,-30],[3,-31],[8,-25],[7,-20],[1,-22],[-5,-18],[-10,-20]],v?'#9caa60':'#74a766');rect(-5,-27,4,3,'#afbf74');rect(4,-17,5,2,'#285940');c.restore();}
function lamp(x,y){diamond(x+4,y,7,'#48624755');rect(x-1,y-22,2,22,'#567066');rect(x-4,y-24,7,4,'#e8cf83');rect(x-5,y-25,8,2,'#4a5f52');}
const faces={home:['#eee5bd','#e6c690','#be946f','#bc6c50','#944f3e'],shop:['#fff0bd','#eec996','#bea177','#638d7a','#3d6b5d'],care:['#fff0c4','#edd1a5','#d1a77b','#dfad5e','#ba864a']};
function house(x,y,k,variant,converted){
 const [cream,left,right,roof,dark]=faces[k],w=k==='home'?19:21,h=k==='home'?29:21;
 diamond(x+3,y+2,25,'#52675055');
 block(x,y,w,h,cream,left,right);path([[x-w,y-h-w/2],[x-w,y-w/2],[x,y],[x+w,y-w/2]],'#725844');
 const rr=w+3, yy=y-h;block(x,yy+1,rr,6,roof,dark,'#805d4c');
 shape([[x-rr,yy-rr/2-5],[x,yy-rr-11],[x+rr,yy-rr/2-5],[x,yy-5]],variant&&k==='home'?'#a86a55':roof);
 for(let i=3;i<=rr-4;i+=5){path([[x-i,yy-i/2-4],[x+rr-i,yy-(rr+i)/2-6]],'#f2c89143');}
 const pane=variant?'#476f60':'#467577';
 for(let ix=0;ix<2;ix++)for(let iy=0;iy<(k==='home'?2:1);iy++){
    let a=x-15+ix*9,b=y-24+ix*4-iy*9;rect(a,b,6,6,'#f3dfad');rect(a+1,b+1,4,4,pane);rect(a+3,b+1,1,4,'#9bb895');
 }
 if(k!=='home'){
  for(let i=0;i<5;i++){let a=x+i*4,b=y-14-i*2;rect(a,b,4,5,i%2?'#d67659':'#f6e5b6');}
  rect(x-13,y-12,6,6,'#4d6969');
 }else{rect(x+3,y-12,5,9,'#69574b');rect(x+11,y-18,6,5,'#50777c');}
 if(k==='care'||converted){rect(x+4,y-25,13,8,'#fff5db');rect(x+6,y-23,3,3,'#cb7859');rect(x+11,y-23,3,3,'#6b9158');}
 rect(x+17,y-2,4,2,'#7e5f46');rect(x+17,y-4,3,3,'#648957');
}
function park(x,y){diamond(x,y,21,'#9bae72','#687e54');path([[x-17,y+1],[x,y+3],[x+17,y-5]],'#e1d3a0',3);tree(x-7,y-6,.57,1);tree(x+9,y-2,.65);rect(x-3,y+6,8,2,'#9b724c');rect(x-3,y+8,1,2,'#594e37');rect(x+4,y+8,1,2,'#594e37');rect(x+12,y+5,2,2,'#f3b784');}
function facility(x,y,t,variant,converted){
 if(faces[t]){house(x,y,t,variant,converted);return;}
 if(t==='park'){park(x,y);return;}
 if(t==='road'){diamond(x,y,21,'#8d8b75');return;}
 if(t==='court'){
  diamond(x,y,22,'#b67a54','#805449');
  diamond(x,y,16,null,'#f5daab');
  path([[x-9,y-4.5],[x+9,y+4.5]],'#f5daab');
  rect(x-11,y-14,2,12,'#5b635a');rect(x-12,y-16,7,4,'#efe9ce');
  rect(x+10,y-11,2,12,'#5b635a');rect(x+5,y-12,7,4,'#efe9ce');return;
 }
 if(t==='bus'){
  diamond(x,y,22,'#b6ad83');block(x,y-10,15,5,'#6da6a2','#4e827d','#3c6564');
  rect(x-10,y-14,2,12,'#627872');rect(x+9,y-13,2,12,'#627872');rect(x-4,y-7,13,3,'#ba805e');rect(x+16,y-22,2,17,'#556c61');rect(x+15,y-24,6,6,'#5b9cb5');return;
 }
 const designs={apt:['#dbb78c','#b18e6b','#8d7160','#486a65',42],market:['#acc485','#e3b880','#b68962','#6c8e58',16],clinic:['#e9eee0','#bad0b6','#96ac9d','#65a99d',20],school:['#e6c57e','#dfb47f','#b98b70','#ba6951',28],library:['#9cadbf','#d4c0aa','#a69489','#6e7290',22]};
 if(!designs[t]){
 const b=engine.B[t],meta=engine.META[t];if(!b||!meta)return;
 const seed=[...t].reduce((n,k)=>n*31+k.charCodeAt(0)>>>0,0), hue=seed%360;
 const color=(sat,light)=>'hsl('+hue+' '+sat+'% '+light+'%)';
 if(meta.visual==='green'||meta.visual==='decor'){
  diamond(x,y,22,meta.visual==='green'?'#a9c285':'#c8bf97','#83976d');
  if(t==='lawn'){path([[x-15,y],[x+12,y-3]],'#b8d293',3);return;}
  if(t==='streetlamp'){lamp(x,y);return;}
  if(t==='cherry'||t==='ginkgo'||t==='bamboo'||t==='christmas'){tree(x,y,.8,t==='ginkgo'?1:0);}
  if(t==='pond'||t==='fountain'){diamond(x,y,16,'#80b9c3','#688a8b');if(t==='fountain')rect(x-1,y-15,3,15,'#e4eff0');}
  c.font='19px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(b[0],x,y-9);return;
 }
 const h=meta.visual==='res'?22+Math.min(43,b[8]*2):meta.visual==='transit'?13:22+seed%13;
 diamond(x+3,y+3,25,'#52675055');block(x,y,20,h,color(35,76),color(28,63),color(25,49));block(x,y-h+1,21,5,color(36,49),color(28,42),color(25,36));
 for(let i=0;i<3;i++)for(let j=0;j<Math.max(1,Math.floor(h/18));j++){rect(x-17+i*6,y-14+i*3-j*9,5,6,'#f4dda8');rect(x-16+i*6,y-13+i*3-j*9,3,4,'#526f73');}
 rect(x+7,y-12,6,7,'#6a5847');c.font='13px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(b[0],x+8,y-h+5);return;
 }
 const [top,left,right,roof,h]=designs[t];diamond(x+3,y+3,25,'#52675055');block(x,y,20,h,top,left,right);block(x,y-h+1,21,5,roof,left,right);
 for(let i=0;i<3;i++)for(let j=0;j<(t==='apt'?3:t==='school'?2:1);j++){const xx=x-17+i*6,yy=y-14+i*3-j*9;rect(xx,yy,5,6,'#f4dda8');rect(xx+1,yy+1,3,4,'#526f73');}
 rect(x+7,y-12,6,7,'#6a5847');
 if(t==='clinic'){rect(x+4,y-23,13,9,'#fff8e6');rect(x+9,y-22,3,7,'#b35d4d');rect(x+7,y-20,7,3,'#b35d4d');}
 if(t==='market'){for(let i=0;i<6;i++)rect(x+i*3,y-13-i,4,5,i%2?'#d47757':'#fff1b2');}
 if(t==='apt'){block(x-3,y-h-13,8,5,'#a1b390','#587970','#536c5c');}
 if(t==='library'){rect(x+5,y-23,12,7,'#eee4c5');rect(x+7,y-22,3,5,'#a86453');rect(x+11,y-22,4,5,'#608477');}
 if(t==='school'){rect(x+4,y-h-24,2,16,'#5f6655');rect(x+6,y-h-24,10,6,'#d07459');}
 if(converted){rect(x+4,y-19,13,7,'#fff3c3');rect(x+6,y-17,4,3,'#af6c61');rect(x+11,y-17,4,3,'#55876d');}
}
function tile(g,x,y,d,s,mode,sel,kb,tick,plan,targetKeys){
 const [px,py]=P(x,y),wx=x+d.x*8,wy=y+d.y*8,a=g.get(wx+','+wy);const n=(wx*17+wy*43+wx*wy*19)%23;
 const green=(d.id===5?['#8fb1a3','#a1bfa1','#95ba9c','#9ebda8','#9ab999']:d.id===1||d.id===2?['#a8ae78','#b4bc87','#adb175','#b4b77f','#b6b383']:['#9fb477','#acc086','#a8ba7d','#a1b77b','#9eb17b'])[n%5];
 diamond(px,py,27,a?.t==='road'?'#7e7d68':green,'#6b855b69');
 if(a?.t==='road'){
   diamond(px,py,23,'#979482');
   if([wx+1,wx-1].some(a=>g.get(a+','+wy)?.t==='road'))path([[px-10,py-5],[px-5,py-2.5]],'#eee0a5',1.5);
   if((x%3===1&&y===4)||(y!==4&&y%2===0)) lamp(px+13,py-5);
 }else{
   rect(px-13+(n%7),py+(n%5),3,1,'#769958');rect(px+9,py-(n%5),2,2,n%2?'#ddd29a':'#7fa35d');
   if((x===0&&y<3)||(y===0&&x===5)||(x===7&&y>5)||(n===6&&!a&&x!==7&&y<3))tree(px+1,py-1,.57,n%2);
 }
 if(a&&a.t!=='road')facility(px,py,a.t,n%2,a.converted);
 if(targetKeys.has(wx+','+wy)){c.save();c.lineWidth=2;diamond(px,py,25,null,'#dff89c');c.restore();}
 if(a?.t==='road'&&y===4&&x!==0){const phase=((tick/110+x*19)%60)/60;if((x===2||x===5)&&phase<.98){const dx=phase*37-18,dy=dx/2;rect(px+dx-1,py+dy+4,4,2,'#565542');rect(px+dx,py+dy,3,5,x===2?'#aa7258':'#476c62');rect(px+dx,py+dy-2,3,2,'#edc59a');}}
 if(sel?.x===wx&&sel?.y===wy&&!a&&mode){const ok=plan?.ok;diamond(px,py,25,ok?'#d8efabb0':'#e28a7299',ok?'#f7f4be':'#9b4840');c.globalAlpha=.66;facility(px,py,mode,0,false);c.globalAlpha=1;}
 if((sel?.x===wx&&sel?.y===wy)||(kb?.x===wx&&kb?.y===wy)){diamond(px,py,26,null,plan?.ok||a?'#fff1a2':'#aa4c38');}
}
const order=Array.from({length:64},(_,i)=>[i%8,Math.floor(i/8)]).sort((a,b)=>a[0]+a[1]-b[0]-b[1]||a[0]-b[0]);
function draw(s,mode,sel,kb,tick,d,plan){
 const bg=c.createLinearGradient(0,0,0,316);bg.addColorStop(0,d.id===5?'#b4cac0':'#c4cb94');bg.addColorStop(1,'#95ac79');c.fillStyle=bg;c.fillRect(0,0,480,316);
 for(let i=0;i<34;i++){const x=(i*139+25)%480,y=(i*67+19)%316;rect(x,y,3,1,'#77946155');rect(x+4,y-2,2,1,'#f4e3b27a');}
 shape([[240,64],[456,175],[240,284],[24,175]],'#7b9365');
 shape([[24,175],[240,284],[240,303],[24,194]],'#637f5b');
 shape([[240,284],[456,175],[456,194],[240,303]],'#536c50');
 const tiles=new Map(s.tiles.filter(a=>!a.resident).map(a=>[a.x+','+a.y,a]));
 const targetKeys=new Set((plan?.targets||[]).map(a=>a.x+','+a.y));
 for(const [x,y] of order)tile(tiles,x,y,d,s,mode,sel,kb,tick,plan,targetKeys);
 for(const a of s.events)if(a.x!=null&&engine.district(a.x,a.y)===d.id){
  const [x,y]=P(a.x%8,a.y%8);rect(x-7,y-56,15,11,'#fff2a8');path([[x-7,y-56],[x,y-50],[x+8,y-56]],'#966737');
 }
}
function hit(xx,yy){let winner=null,best=Infinity;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const [a,b]=P(x,y),dd=Math.abs(xx-a)/27+Math.abs(yy-b)/13.5;if(dd<=1.06&&dd<best){best=dd;winner={x,y};}}return winner;}
function overview(s,tick=0,showLocked=true){
 const w=canvas.width,h=canvas.height,owned=s.owned.map(i=>engine.districts[i]),include=showLocked?engine.districts:owned;
 const coords=include.flatMap(d=>[[d.x*8,d.y*8],[d.x*8+7,d.y*8],[d.x*8,d.y*8+7],[d.x*8+7,d.y*8+7]]);
 const xx=coords.map(([x,y])=>(x-y)*27),yy=coords.map(([x,y])=>(x+y)*13.5);
 const minX=Math.min(...xx)-29,maxX=Math.max(...xx)+29,minY=Math.min(...yy)-90,maxY=Math.max(...yy)+20;
 const z=Math.min((w-20)/(maxX-minX),(h-20)/(maxY-minY)),ox=(w-(maxX-minX)*z)/2-minX*z,oy=(h-(maxY-minY)*z)/2-minY*z;
 const old=P;P=(x,y)=>[(x-y)*27,(x+y)*13.5];c.fillStyle='#b5c5a2';c.fillRect(0,0,w,h);
 const g=new Map(s.tiles.filter(a=>!a.resident).map(a=>[a.x+','+a.y,a])),empty=new Set(), cells=[];
 for(const d of include)for(let y=0;y<8;y++)for(let x=0;x<8;x++)cells.push({x,y,d,wx:x+d.x*8,wy:y+d.y*8});
 cells.sort((a,b)=>a.wx+a.wy-b.wx-b.wy||a.wx-b.wx);
 try{c.save();c.translate(ox,oy);c.scale(z,z);
 for(const a of cells){const {d,wx,wy}=a;c.save();c.translate((d.x-d.y)*8*27,(d.x+d.y)*8*13.5);
 if(s.owned.includes(d.id))tile(g,a.x,a.y,d,s,null,null,null,tick,null,empty);else{const [x,y]=P(a.x,a.y);diamond(x,y,27,'#a4ad91','#8e9a7f');}c.restore();}
 if(showLocked){for(const d of include){if(s.owned.includes(d.id))continue;const [x,y]=P(d.x*8+3.5,d.y*8+3.5);c.font='bold '+Math.max(13,11/z)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#53694e';c.fillText('🔒 '+d.name,x,y);}}
 }finally{c.restore();P=old;}
 return {hit(x,y){const u=(x-ox)/z/27,v=(y-oy)/z/13.5,wx=Math.round((u+v)/2),wy=Math.round((v-u)/2);return wx>=0&&wy>=0&&wx<engine.W&&wy<engine.H?{x:wx,y:wy}:null;}};
}
return {draw,hit,overview,P:(x,y)=>P(x,y)};
};
