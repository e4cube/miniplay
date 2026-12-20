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
// A sign is painted as five rows of five pixels, not delegated to the device's emoji font.
// Tailored silhouettes read in the overview; signs and little props distinguish close neighbours.
const palette={
 brick:['#e6a181','#c07c62','#945648','#a35446','#713631'],
 leaf:['#c3d5a2','#a7b98a','#809c72','#5c8c68','#38665d'],
 cream:['#f5e2b3','#dfc395','#b88e67','#b37d50','#80513b'],
 lake:['#b9d7d5','#a4c1c5','#72969f','#4e8790','#31596c'],
 rose:['#f2c5c1','#dca6a7','#b57c83','#af677c','#81475f'],
 lilac:['#d8cce4','#b8abc8','#8f83a6','#77648e','#504867'],
 jade:['#c1dfc8','#a0c1a9','#7caa99','#4c937d','#306653'],
 slate:['#c9d0cb','#abb4ad','#828e92','#667f8d','#465864'],
 sun:['#f3d993','#e4be76','#bd935d','#ddae5d','#98704a'],
 sky:['#d0e2eb','#acc9d9','#849fb3','#6288a9','#435f84']
};
const shops={
 cafe:['leaf','gable','0/e/b/6/f'],tea:['jade','kiosk','8/6/7/6/4'],bakery:['cream','gable','0/e/1f/1b/e'],
 noodle:['brick','stall','a/0/1f/e/4'],hotpot:['brick','parapet','a/0/1f/11/e'],bbq:['slate','stall','1/12/c/8/10'],
 dessert:['rose','gable','4/0/e/1f/1f'],restaurant:['cream','corner','11/11/1f/1/1'],diner:['sky','parapet','1f/11/1f/4/e'],
 juice:['sun','kiosk','4/e/1b/15/e'],convenience:['jade','parapet','1f/0/1f/0/1f'],supermarket:['sky','hall','1f/11/15/11/1f'],
 fruit:['sun','stall','4/e/1f/1b/e'],flower:['rose','corner','a/15/e/4/c'],barber:['sky','corner','11/a/4/a/11'],
 petshop:['lilac','gable','a/15/0/e/11'],laundry:['sky','parapet','1f/15/11/15/1f'],parcel:['cream','hall','4/a/1f/15/1f'],
 stationery:['sun','kiosk','1/2/4/8/18'],bookstore:['leaf','gable','11/1b/15/15/1f'],hardware:['slate','hall','11/1b/4/a/a'],
 pharmacy:['jade','corner','4/4/1f/4/4']
};
const civic={
 cinema:['lilac','cinema','1c/16/13/16/1c'],arcade:['lilac','tower','0/e/1f/15/11'],gym:['brick','hall','11/1b/e/1b/11'],
 karaoke:['rose','tower','4/4/c/1c/8'],boardgame:['leaf','corner','1f/15/1b/15/1f'],theater:['brick','cinema','e/11/15/11/e'],
 kindergarten:['sun','gable','4/e/1f/e/4'],middleschool:['brick','wing','1b/1b/4/4/4'],training:['sky','tower','e/11/e/4/4'],
 community:['leaf','wing','0/a/1f/e/4'],hospital:['jade','wing','4/4/1f/4/4'],dental:['sky','corner','1b/1f/11/11/a'],
 senior:['cream','gable','e/11/15/1b/e'],museum:['slate','column','4/e/1f/15/1f']
};
function glyph(x,y,s,bg,fg='#fff2c8'){
 rect(x-1,y-1,7,7,bg);
 const rows=s.split('/');for(let j=0;j<5;j++){const bits=parseInt(rows[j],16);for(let i=0;i<5;i++)if(bits&(16>>i))rect(x+i,y+j,1,1,fg);}
}
function slopedRoof(x,y,w,h,top,dark){
 const p=[x-w,y-w/2],q=[x+w,y-w/2],r=[x,y],s=[x,y-w],a=[x-w/2,y-w*.75-h],b=[x+w/2,y-w*.25-h];
 shape([s,q,b,a],top);shape([p,s,a,b,r],dark);shape([a,b,r,p],top);
 path([a,b], '#fff1cd85',2);path([p,r,q], '#55413490',1);
}
function pane(x,y,w,h,lit=false){
 rect(x,y,w,h,'#6f675f');rect(x+1,y+1,w-2,h-2,lit?'#f0d294':'#4e737f');
 if(w>4)rect(x+Math.floor(w/2),y+1,1,h-2,lit?'#c89767':'#99b9b8');
}
function shadow(x,y){diamond(x+3,y+3,24,'#52675055');}
function awning(x,y,w,p){
 for(let i=0;i<w;i+=3){const yy=y-i/2;shape([[x+i,yy],[x+i+3,yy-1.5],[x+i+5,yy+1.5],[x+i+2,yy+3]],i%6?p:'#fff2cf');}
}
function structure(x,y,t,d){
 const [variant,type,sign]=d,[top,left,right,accent,dark]=palette[variant],isCivic=!!civic[t];
 let w=20,h=20;
 if(type==='kiosk'){w=13;h=14;}
 if(type==='stall'){w=16;h=9;}
 if(type==='hall'){w=24;h=15;}
 if(type==='wing'){w=22;h=22;}
 if(type==='tower'){w=16;h=32;}
 if(type==='cinema'){w=22;h=25;}
 if(type==='column'){w=22;h=20;}
 shadow(x,y);
 if(type==='wing')block(x-12,y-7,11,h-7,top,left,right);
 if(type==='corner')block(x+9,y-4,12,14,top,left,right);
 if(type==='stall'){
  block(x,y,15,4,top,left,right);
  rect(x-11,y-19,2,15,dark);rect(x+10,y-20,2,12,dark);
  for(let i=0;i<3;i++){rect(x-8+i*7,y-9-i%2,4,3,[accent,'#f0cf7e','#98ab69'][i]);}
  shape([[x-17,y-13],[x-8,y-23],[x+15,y-23],[x+17,y-15]],accent,dark);
  awning(x-15,y-13,22,accent);glyph(x-2,y-21,sign,dark);return;
 }
 block(x,y,w,h,top,left,right);
 if(type==='gable')slopedRoof(x,y-h+2,w+1,6,accent,dark);
 else{
  block(x,y-h+1,w+1,type==='cinema'?7:4,accent,dark,right);
  if(type==='hall'||type==='wing'){block(x-6,y-h-11,7,4,top,left,right);block(x+7,y-h-9,4,4,top,left,right);}
  if(type==='tower'){block(x,y-h-11,8,8,top,accent,dark);rect(x,y-h-26,1,8,dark);}
  if(type==='cinema'){rect(x-13,y-h-14,26,11,dark);rect(x-12,y-h-13,24,9,accent);for(let i=0;i<5;i++)rect(x-10+5*i,y-h-5,2,1,'#f8e29d');}
  if(type==='column')shape([[x-20,y-h-1],[x,y-h-17],[x+20,y-h-1]],top,dark);
 }
 if(type==='column'){for(let i=0;i<4;i++)rect(x+i*5-1,y-13-i*2,2,12,left);}
 else for(let j=0;j<(type==='tower'||type==='wing'?2:1);j++)for(let i=0;i<(w>17?3:2);i++){
  const xx=x-w+3+i*6,yy=y-w/2-6+(i*3)-j*9;pane(xx,yy,5,7,(i+j+variant.length)%3===0);
 }
 if(isCivic){
  rect(x+5,y-14,8,10,dark);pane(x+6,y-14,6,7);glyph(type==='cinema'?x-2:x+7,type==='cinema'?y-h-12:y-23,sign,dark);
  if(t==='hospital'||t==='middleschool'){rect(x-19,y-h-20,1,12,dark);rect(x-18,y-h-20,8,5,t==='hospital'?'#eee6d4':'#c76654');}
 }else{
  const yy=y-w*.48;pane(x+3,yy-2,Math.max(4,w-13),9,true);rect(x+w-7,yy-5,4,9,dark);
  if(type==='parapet'||type==='gable')awning(x+2,yy-4,w-5,accent);
  if(type==='corner'){rect(x-w-1,y-13,2,9,dark);rect(x-w-4,y-17,7,5,accent);}
  if(t==='flower'||t==='cafe'||t==='fruit'){rect(x-13,y-4,4,3,'#815a40');rect(x-12,y-7,3,3,t==='flower'?'#da8787':'#82a96b');}
  glyph(x+6,y-h+4,sign,dark);
 }
}
function residential(x,y,t){
 shadow(x,y);
 if(t==='villa'){diamond(x,y,21,'#9fb17a');block(x-3,y,14,17,'#efdeb6','#d3ab83','#a87d65');slopedRoof(x-3,y-17,16,7,'#b9755b','#8f5648');pane(x-13,y-15,6,7);tree(x+14,y-2,.48,1);return;}
 if(t==='rowhouse'){for(let i=0;i<3;i++){const dx=i*10-10,dy=-i*4;block(x+dx,y+dy,9,20,'#f4d9aa','#d8b082','#a67963');slopedRoof(x+dx,y+dy-20,10,6,['#ad6750','#6c9075','#b88b58'][i],'#825747');pane(x+dx-4,y+dy-12,5,6,i===1);}return;}
 if(t==='courtyard'){diamond(x,y,25,'#c9c39b');block(x,y-17,18,12,'#ddd3b2','#bcb497','#9a9984');slopedRoof(x,y-29,20,5,'#748883','#4d6461');block(x-13,y-4,10,11,'#e2d6b6','#bea78b','#9b806a');slopedRoof(x-13,y-15,11,4,'#748883','#4d6461');block(x+14,y-4,8,10,'#e5d8af','#c4ac90','#8f806e');slopedRoof(x+14,y-14,9,3,'#71857e','#4d6461');diamond(x+2,y-3,8,'#a8ba8b');rect(x-3,y+1,5,3,'#935f4a');return;}
 const h=t==='highrise'?56:t==='gardenflat'?32:29,w=t==='highrise'?16:21;
 const [top,left,right,roof,dark]=palette[t==='highrise'?'sky':t==='gardenflat'?'leaf':'brick'];
 block(x,y,w,h,top,left,right);block(x,y-h,w+1,4,roof,dark,right);
 if(t==='loft'){for(let i=0;i<3;i++)block(x-10+i*9,y-h-8,4,5,top,roof,dark);}
 if(t==='highrise')block(x,y-h-9,8,6,top,roof,dark);
 if(t==='gardenflat'){block(x+7,y-h-3,8,4,'#a2b77a','#718c5a','#708357');tree(x+6,y-h-9,.28,1);}
 for(let j=0;j<Math.floor((h-4)/8);j++){
  for(let i=0;i<3;i++)pane(x-w+3+i*5,y-w*.5-4+i*2.5-j*8,5,t==='loft'?8:5,(i+j)%4===0);
  if(t==='gardenflat')rect(x+5,y-11-j*8,10,2,roof);
  if(t==='highrise')for(let i=0;i<2;i++)pane(x+5+i*5,y-10-i*2-j*8,4,5,(j+i)%3===0);
 }
 rect(x+4,y-11,5,8,dark);
}
function gardenSprite(x,y,t){
 const grass='#a4bd7f',stone='#c6c0a2', water='#78aeb8', white='#eee6c4';
 if(t==='bamboo'||t==='cherry'||t==='ginkgo'||t==='christmas'){
  diamond(x,y,20,grass);
  if(t==='bamboo'){for(let i=0;i<5;i++){const a=x-8+i*4,h=20+i%3*5;rect(a,y-h,2,h,'#5f8655');for(let j=0;j<3;j++){rect(a,y-h+4+j*7,2,1,'#b9be70');shape([[a,y-h+4+j*6],[a+i%2*11-5,y-h+2+j*6],[a-2,y-h+7+j*6]],'#7aa15f');}}return;}
  if(t==='christmas'){rect(x-1,y-7,3,7,'#805743');for(let i=0;i<3;i++){const z=5+i*3;shape([[x,y-35+i*7],[x-z,y-22+i*7],[x+z,y-22+i*7]],['#58886a','#46785b','#38664f'][i]);rect(x-4+i*4,y-24+i*7,2,2,['#f2d88b','#e58b6c','#eee0b4'][i]);}rect(x-1,y-36,3,3,'#ebc170');return;}
  if(t==='ginkgo'){rect(x-1,y-21,3,21,'#8c6d4b');shape([[x-14,y-23],[x-12,y-31],[x-5,y-36],[x+7,y-35],[x+15,y-29],[x+11,y-21],[x,y-15]],'#d2ac56','#8f814d');rect(x-7,y-31,8,3,'#e6c879');return;}
  rect(x-1,y-22,3,22,'#805747');shape([[x-15,y-24],[x-12,y-32],[x-6,y-34],[x+4,y-35],[x+14,y-30],[x+15,y-23],[x+9,y-18],[x-5,y-20]],'#d99da0','#a5757e');for(let i=0;i<5;i++){rect(x-10+i*4,y-28-i%3*2,3,2,'#f6d1c1');rect(x-13+i*7,y+2-i%2*6,2,1,'#e8b5b0');}return;
 }
 if(t==='pond'||t==='fountain'||t==='pool'){
  diamond(x,y,23,t==='pond'?grass:stone);
  diamond(x,y,18,water,'#557c86');path([[x-12,y-1],[x,y+4],[x+13,y-2]],'#a6d4ce',1);
  if(t==='pond'){rect(x-7,y-1,3,2,'#638b5f');rect(x+8,y+1,3,2,'#688b57');rect(x-6,y-2,1,1,'#f0bdc2');}
  if(t==='pool'){path([[x-13,y],[x+2,y-7]],white);path([[x-4,y+5],[x+11,y-2]],white);rect(x+14,y-8,2,9,'#ede5d0');}
  if(t==='fountain'){block(x,y-2,7,4,stone,'#a1aaa4','#7d9291');path([[x-7,y-5],[x-5,y-14],[x,y-18],[x+5,y-14],[x+7,y-5]],'#dff0e5',1);rect(x,y-17,1,10,'#dff0e5');}
  return;
 }
 if(t==='tennis'){diamond(x,y,23,'#789f80','#547c70');diamond(x,y,17,null,white);path([[x-9,y-4.5],[x+9,y+4.5]],white);path([[x-9,y-10],[x+9,y-1]],'#3f625f',2);rect(x+11,y+1,2,2,'#ecd783');return;}
 diamond(x,y,22,t==='square'?stone:grass,'#81966f');
 if(t==='lawn'){for(let i=0;i<4;i++)path([[x-15+i*3,y+i*2],[x+2+i*4,y-7+i*2]],i%2?'#b6ca8e':'#91aa71',2);return;}
 if(t==='square'){for(let i=-2;i<3;i++)path([[x-17+i*2,y+i*3],[x+11+i*2,y-4+i*3]],'#aaab99');rect(x-5,y-9,10,6,'#aa8c72');block(x,y-5,6,3,stone,'#a49e87','#8e8f7e');return;}
 if(t==='playground'){rect(x-10,y-17,2,17,'#a06657');rect(x+1,y-16,2,15,'#a06657');rect(x-11,y-18,15,3,'#ddab64');path([[x-1,y-16],[x+9,y-3],[x+16,y]],'#6b9f97',4);rect(x-7,y-8,4,2,'#c98465');return;}
 if(t==='garden')path([[x-15,y],[x,y+3],[x+12,y-5]],'#d8c79a',3);
 for(let i=0;i<7;i++){
  const xx=x-15+i*5,yy=y+(i%3-1)*4-(t==='garden'?4:0);
  rect(xx,yy,3,3,['#d18481','#eac273','#b086a4','#e0b099'][i%4]);rect(xx+1,yy+3,1,2,'#5a825f');
 }
}
function transitSprite(x,y,t){
 const road='#a1a096',white='#eee5bf',teal='#507b72';diamond(x,y,23,road,'#7c8b81');
 if(t==='metro'){block(x,y,15,8,'#9fb6a5','#859a8e','#627c74');for(let i=0;i<4;i++)rect(x-9+i*4,y-8+i*2,10-i*2,2,'#e0d6b7');rect(x+16,y-20,1,17,teal);glyph(x+13,y-22,'11/1b/15/11/11',teal);return;}
 if(t==='tram'){path([[x-17,y+2],[x+16,y-8]],'#626c66',2);path([[x-10,y+7],[x+21,y-3]],'#626c66',2);block(x,y-3,13,8,'#c4d0a8','#b28b56','#a66f4e');for(let i=0;i<3;i++)rect(x-10+i*6,y-10+i,4,3,'#55757c');path([[x-4,y-21],[x,y-16],[x+6,y-20]],teal);return;}
 if(t==='bike'){for(let j=0;j<3;j++){const u=x-11+j*7,v=y-3-j*2;diamond(u,v,3,'#65776e',white);diamond(u+6,v,3,'#65776e',white);path([[u,v],[u+3,v-6],[u+6,v]],j===1?'#d38d70':'#83a99a',2);}return;}
 for(let i=0;i<3;i++)path([[x-13+i*9,y+5-i*2],[x-18+i*9,y+1-i*2]],white);
 if(t==='parking'){rect(x-12,y-21,2,16,teal);glyph(x-13,y-23,'1e/12/1e/10/10',teal);block(x+4,y-2,7,4,'#7e9faf','#55778c','#4e6877');return;}
 if(t==='taxi'){block(x,y,11,5,'#e6bc66','#cfa057','#a37d49');block(x-1,y-8,6,4,'#ebd389','#779b9c','#5c8185');rect(x-2,y-19,4,2,white);return;}
 rect(x-10,y-20,8,16,teal);rect(x-8,y-17,4,6,'#adceaa');path([[x-2,y-14],[x+2,y-14],[x+2,y-5]],'#53645e',2);block(x+8,y-2,7,4,'#a4bfac','#74987b','#587d6b');
}
function decorSprite(x,y,t){
 const wood='#996e52',iron='#567067';diamond(x,y,18,'#bfbd96');
 if(t==='streetlamp'){lamp(x,y);return;}
 if(t==='christmas'){gardenSprite(x,y,t);return;}
 if(t==='bench'){rect(x-10,y-8,19,3,wood);rect(x-12,y-4,22,3,'#b28662');rect(x-9,y-2,2,4,iron);rect(x+7,y-2,2,4,iron);return;}
 if(t==='sculpture'){block(x,y,8,4,'#dfd1bc','#a9a494','#8a8c7d');shape([[x,y-24],[x+6,y-16],[x+3,y-8],[x-7,y-7],[x-5,y-15]],'#7ea695','#526c65');rect(x-2,y-18,2,7,'#afc2ac');return;}
 if(t==='noticeboard'){rect(x-9,y-19,2,18,wood);rect(x+8,y-19,2,18,wood);rect(x-10,y-23,21,13,wood);rect(x-8,y-21,17,9,'#e7cf9e');for(let i=0;i<3;i++)rect(x-6+i*6,y-19+i%2,4,5,[ '#a88577','#e7e0bc','#8caa93'][i]);return;}
 if(t==='lantern'){rect(x-10,y-24,2,24,wood);rect(x+9,y-24,2,24,wood);path([[x-10,y-23],[x,y-20],[x+10,y-23]],wood);for(let i=0;i<3;i++){rect(x-8+i*7,y-22+i%2*3,4,5,'#cd7765');rect(x-7+i*7,y-20+i%2*3,2,2,'#edaf7e');}return;}
 if(t==='mailbox'){block(x,y,7,13,'#9dc6a5','#6c9b82','#4d7669');rect(x+1,y-11,5,2,'#3f5a59');rect(x-4,y-17,3,3,'#d5dbb9');return;}
 if(t==='clock'){rect(x-1,y-25,3,25,iron);diamond(x,y-24,8,iron);rect(x-5,y-29,11,10,'#ded9b3');path([[x,y-29],[x,y-24],[x+3,y-22]],iron);return;}
}
function catalogSprite(x,y,t){
 const meta=engine.META[t];if(!meta)return;
 if(meta.visual==='res'){residential(x,y,t);return;}
 if(meta.visual==='green'||t==='pool'||t==='tennis'){gardenSprite(x,y,t);return;}
 if(meta.visual==='decor'){decorSprite(x,y,t);return;}
 if(meta.visual==='transit'){transitSprite(x,y,t);return;}
 const style=shops[t]||civic[t];if(style)structure(x,y,t,style);
}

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
 if(!designs[t]){catalogSprite(x,y,t);return;}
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
function tile(g,x,y,d,s,mode,sel,kb,tick,plan,targetKeys,continuous=false){
 const [px,py]=P(x,y),wx=x+d.x*8,wy=y+d.y*8,a=g.get(wx+','+wy);const n=(wx*17+wy*43+wx*wy*19)%23;
 const green=(continuous?['#9db582','#a7bc86','#a4bc83','#a0b980','#9bb27e']:d.id===5?['#8fb1a3','#a1bfa1','#95ba9c','#9ebda8','#9ab999']:d.id===1||d.id===2?['#a8ae78','#b4bc87','#adb175','#b4b77f','#b6b383']:['#9fb477','#acc086','#a8ba7d','#a1b77b','#9eb17b'])[n%5];
 diamond(px,py,27,a?.t==='road'?'#7e7d68':green,'#6b855b69');
 if(a?.t==='road'){
   diamond(px,py,23,'#979482');
   if([wx+1,wx-1].some(a=>g.get(a+','+wy)?.t==='road'))path([[px-10,py-5],[px-5,py-2.5]],'#eee0a5',1.5);
   if((x%3===1&&y===4)||(y!==4&&y%2===0)) lamp(px+13,py-5);
 }else{
   rect(px-13+(n%7),py+(n%5),3,1,'#769958');rect(px+9,py-(n%5),2,2,n%2?'#ddd29a':'#7fa35d');
   if(!a&&(continuous?((wx*41+wy*57+wx*wy*11)%35<3):((x===0&&y<3)||(y===0&&x===5)||(x===7&&y>5)||(n===6&&x!==7&&y<3))))tree(px+1,py-1,.57,n%2);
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
function overview(s,tick=0,showLocked=true,view=null){
 const w=canvas.width,h=canvas.height,owned=s.owned.map(i=>engine.districts[i]),attached=Boolean(view),include=attached?owned:(showLocked?engine.districts:owned);
 const anchors=attached?engine.districts.filter(d=>!s.owned.includes(d.id)).flatMap(d=>{
  const near=owned.find(o=>Math.abs(d.x-o.x)+Math.abs(d.y-o.y)===1);if(!near)return [];
  const x=d.x*8+3.5+(near.x-d.x)*2.35,y=d.y*8+3.5+(near.y-d.y)*2.35;
  return [{d,x,y,label:(!engine.land(s,d.id)?'＋ ':'🔒 ')+d.name}];
 }):[];
 const coords=include.flatMap(d=>[[d.x*8,d.y*8],[d.x*8+7,d.y*8],[d.x*8,d.y*8+7],[d.x*8+7,d.y*8+7]]);
 coords.push(...anchors.map(a=>[a.x,a.y]));
 const xx=coords.map(([x,y])=>(x-y)*27),yy=coords.map(([x,y])=>(x+y)*13.5);
 const minX=Math.min(...xx)-48,maxX=Math.max(...xx)+48,minY=Math.min(...yy)-85,maxY=Math.max(...yy)+52;
 const z=Math.min(Math.max(1,w-18)/(maxX-minX),Math.max(1,h-18)/(maxY-minY))*(view?.zoom||1);
 const ox=w/2-(minX+maxX)*z/2+(view?.px||0),oy=h/2-(minY+maxY)*z/2+(view?.py||0);
 const old=P;P=(x,y)=>[(x-y)*27,(x+y)*13.5];
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#c7d5ae');sky.addColorStop(1,'#91ae88');c.fillStyle=sky;c.fillRect(0,0,w,h);
 if(attached){for(let i=0;i<145;i++){const x=(i*137+23)%w,y=(i*67+47)%h;rect(x,y,2,1,'#fff8d638');}}
 const g=new Map(s.tiles.filter(a=>!a.resident).map(a=>[a.x+','+a.y,a])),targets=new Set((view?.plan?.targets||[]).map(a=>a.x+','+a.y)),cells=[];
 for(const d of include)for(let y=0;y<8;y++)for(let x=0;x<8;x++)cells.push({x,y,d,wx:x+d.x*8,wy:y+d.y*8});
 cells.sort((a,b)=>a.wx+a.wy-b.wx-b.wy||a.wx-b.wx);
 const marks=[];
 try{c.save();c.translate(ox,oy);c.scale(z,z);
 for(const a of cells){const {d,wx,wy}=a,cx=(wx-wy)*27*z+ox,cy=(wx+wy)*13.5*z+oy;if(attached&&(cx< -70*z||cx>w+70*z||cy< -45*z||cy>h+95*z))continue;
 c.save();c.translate((d.x-d.y)*8*27,(d.x+d.y)*8*13.5);
 if(s.owned.includes(d.id))tile(g,a.x,a.y,d,s,view?.mode,view?.sel,view?.kb,tick,view?.plan,targets,attached);else{const [x,y]=P(a.x,a.y);diamond(x,y,27,'#a4ad91','#8e9a7f');}c.restore();}
 if(attached){for(const a of s.events){if(a.x==null)continue;const [x,y]=P(a.x,a.y);rect(x-7,y-56,15,11,'#fff2a8');path([[x-7,y-56],[x,y-50],[x+8,y-56]],'#966737');}}
 if(showLocked&&!attached){for(const d of include){if(s.owned.includes(d.id))continue;const [x,y]=P(d.x*8+3.5,d.y*8+3.5);c.font='bold '+Math.max(13,11/z)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#53694e';c.fillText('🔒 '+d.name,x,y);}}
 }finally{c.restore();P=old;}
 if(attached){
  const unit=view.dpr||1;c.font='bold '+12*unit+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(const a of anchors){const x=(a.x-a.y)*27*z+ox,y=(a.x+a.y)*13.5*z+oy;const mw=(Math.ceil(c.measureText(a.label).width/unit)+14)*unit,mh=26*unit;const l=x-mw/2,t=y-mh/2;
   c.fillStyle='#466852';c.fillRect(l-1,t-1,mw+2,mh+2);c.fillStyle='#fbf0cf';c.fillRect(l,t,mw,mh);c.fillStyle='#305243';c.fillText(a.label,x,y);
   marks.push({l,t,mw,mh,id:a.d.id});}
 }
 return {zoom:z,origin:[ox,oy],hit(x,y){
  for(const a of marks)if(x>=a.l&&x<=a.l+a.mw&&y>=a.t&&y<=a.t+a.mh)return {district:a.id};
  const u=(x-ox)/z/27,v=(y-oy)/z/13.5,wx=Math.round((u+v)/2),wy=Math.round((v-u)/2);
  return wx>=0&&wy>=0&&wx<engine.W&&wy<engine.H&&(!attached||s.owned.includes(engine.district(wx,wy)))?{x:wx,y:wy}:null;
 }};
}
return {draw,hit,overview,P:(x,y)=>P(x,y)};
};
