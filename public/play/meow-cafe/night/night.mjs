import * as T from '../../starlight-keeper/three.module.js';
import {canvasRenderer} from './compat.mjs';
import {KEY,restore,goals,getEvent,choose,notes} from './events.mjs';
const $=s=>document.querySelector(s);
let renderer;try{renderer=new T.WebGLRenderer({canvas:$('#view'),antialias:true,powerPreference:'low-power'});}catch{try{renderer=canvasRenderer($('#view'));document.documentElement.dataset.render='compat';}catch{$('#start').disabled=true;$('#err').hidden=false;}}
if(renderer) main(renderer);
function main(r){
const scene=new T.Scene();scene.background=new T.Color('#172c41');scene.fog=new T.FogExp2('#203543',.036);
const cam=new T.PerspectiveCamera(63,1,.075,56);
const qa=location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa');
if(qa)window.meowPosition=()=>({x:pos.x,z:pos.z,yaw,phase:state.phase});
const pos=new T.Vector3(.15,1.57,4.35);
let yaw=.31,pitch=-.04,phaseTime=0,running=false,drag=null,joy=null,jx=0,jy=0,toastTimer;
const keys=new Set();const act=$('#act'),dia=$('#dialog');
const size=()=>{r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.35:1.65));r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.23;
scene.add(new T.HemisphereLight('#aecbde','#594132',1.32));
const fill=new T.DirectionalLight('#d7ae76',1.06);fill.position.set(-3,5,3);scene.add(fill);
const lit=(c,p,x,y,z,dist)=>{const l=new T.PointLight(c,p,dist,2);l.position.set(x,y,z);scene.add(l);};
lit('#ffbb70',18,-2.6,2.85,-2,7);lit('#ffaa6f',22,2.9,2.6,.8,7);lit('#95bfe9',12,-5,2.6,-2.8,8);lit('#ffaa72',14,3,2.3,-4.1,5);
const colors={};
const mat=(col,m=0,rough=.83)=>colors[col+':'+m+':'+rough]??=(new T.MeshStandardMaterial({color:col,metalness:m,roughness:rough}));
const emit=(col,intensity=1)=>new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:intensity});
const boxG=new T.BoxGeometry(1,1,1),sphereG=new T.SphereGeometry(1,16,12),cylG=new T.CylinderGeometry(1,1,1,18);
function mesh(geo,m,x,y,z,w,h,d,parent=scene){const o=new T.Mesh(geo,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;}
const box=(m,x,y,z,w,h,d,p)=>mesh(boxG,m,x,y,z,w,h,d,p);
const ball=(m,x,y,z,w,h,d,p)=>mesh(sphereG,m,x,y,z,w,h,d,p);
const cyl=(m,x,y,z,w,h,d,p)=>mesh(cylG,m,x,y,z,w,h,d,p);
const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);scene.add(g);return g;};
const wood='#88543d',trim='#403128',ivory='#e5c79a',teal='#315955',cream='#f1d7ae',dark='#2a2a2b',brass=mat('#be8b57',.54,.43);
const pink=emit('#faad86',1.15),lantern=emit('#ffde9a',1.7),blue=emit('#579ac6',1.18);
const glass=new T.MeshStandardMaterial({color:'#7da9b9',transparent:true,opacity:.17,roughness:.23,depthWrite:false,side:T.DoubleSide});
const rand=(()=>{let a=17081;return()=>((a=(a*1664525+1013904223)>>>0)/4294967296);})();
function sign(str,sub,x,y,z,w,h,turn=0){const c=document.createElement('canvas');c.width=768;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#19312f';ctx.fillRect(0,0,768,256);ctx.strokeStyle='#dcb17d';ctx.lineWidth=5;ctx.strokeRect(15,15,738,226);ctx.textAlign='center';ctx.fillStyle='#f4d7a3';ctx.font='bold 74px Georgia, sans-serif';ctx.fillText(str,384,121,698);ctx.fillStyle='#f4b494';ctx.font='27px sans-serif';ctx.fillText(sub,384,186,670);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.y=turn;o.userData.sign=c;scene.add(o);return o;}
box('#4d3830',0,-.09,0,11,.16,12).userData.foundation=true;
const planks=['#8b614b','#75513f','#926450','#9b6e53','#826048','#785344'];
for(let i=0;i<22;i++)for(let j=0;j<5;j++){const o=box(planks[(rand()*6)|0],-5.25+i*.5,.003,-4.8+j*2.4,.488,.025,2.384);o.matrixAutoUpdate=false;o.updateMatrix();}
box('#b29b78',0,3.42,0,11.05,.16,12);box('#ad916f',0,1.7,-6,11,3.4,.22);
box('#c7a57d',5.5,1.7,0,.21,3.4,12);
for(const x of [-5.49,5.47]){box(trim,x,.12,0,.14,.24,12);box(trim,x,3.15,0,.22,.15,12);}
for(const z of [-4.5,-1.5,1.5,4.5]){
 box(cream,-5.5,.35,z,.2,.7,3);box(cream,-5.5,3.16,z,.2,.5,3);box(glass,-5.5,1.81,z,.045,2.3,2.92);
 box(trim,-5.43,1.78,z+1.5,.12,2.72,.12);box(trim,-5.43,.74,z,.15,.11,3);box(trim,-5.43,2.93,z,.15,.11,3);
 box(trim,-5.44,2.12,z,.12,.063,3);
}
for(const x of [-4.2,-1.7,3.7]){
 box(cream,x,.35,6,2.57,.7,.21);box(glass,x,1.8,6,2.4,2.26,.04);
 box(trim,x,2.12,5.95,2.48,.063,.12);box(trim,x-1.25,1.7,5.96,.12,3.4,.14);
}
box(cream,.76,3.08,6,2.6,.65,.22);box(teal,.77,1.51,6,2.13,3,.14);box(glass,.77,1.97,5.9,1.84,1.69,.058);box(brass,1.68,1.35,5.82,.22,.042,.07);
sign('OPEN','RAINY NIGHT',.76,2.12,5.83,1.08,.36,Math.PI);
box('#636f73',-8,-.1,0,5,.18,25);box(mat('#253344',.18,.29),-13.5,-.12,0,7,.18,34);box('#455e64',-18,-.15,0,3,.20,39);
for(let i=0;i<9;i++){const z=-17+i*4.7;const h=3+rand()*4;box(i%2?'#283b48':'#304355',-20,h/2-.2,z,3,h,4.25);for(let row=0;row<3;row++)for(let col=0;col<3;col++)if(rand()>.40)box((row+col)%2?blue:pink,-18.45,.9+row*1.1,z-1.2+col*1.2,.025,.38,.43);}
for(const z of [-6,1,8]){cyl('#303b42',-8,1.4,z,.07,2.8,.07);ball(lantern,-8,2.86,z,.16,.12,.16);}
for(let i=0;i<45;i++){const z=-13+rand()*26;box(mat(i%3?'#344759':'#536679',.4,.18),-9.5-rand()*7,-.014,z,.12+rand()*2.2,.01,.025+rand()*.17);}
const rainPos=new Float32Array(630*6);for(let i=0;i<630;i++){const k=i*6;rainPos[k]=-19+rand()*13.35;rainPos[k+1]=rand()*6;rainPos[k+2]=rand()*28-14;}
const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:'#b1c8dc',transparent:true,opacity:.31}));rain.frustumCulled=false;scene.add(rain);scene.userData.rain=rain;
const rug=(x,z,w,d,c)=>{box(c,x,.028,z,w,.029,d);box('#af8c66',x,.044,z,w-.11,.006,d-.11);box(c,x,.05,z,w-.18,.006,d-.18);};rug(.79,4.65,2.8,1.46,'#583f39');rug(-2.8,-2.6,3.6,3.9,'#536559');

function table(x,z){const g=group(x,0,z);cyl(wood,0,.76,0,.63,.10,.63,g);cyl(dark,0,.37,0,.097,.68,.097,g);cyl(dark,0,.06,0,.34,.08,.34,g);cyl(cream,.22,.84,-.11,.084,.11,.084,g);cyl('#422a21',.22,.90,-.11,.070,.009,.070,g);}
function chair(x,z,rot){const g=group(x,0,z);g.rotation.y=rot;box(wood,0,.47,0,.53,.08,.52,g);box(teal,0,.52,0,.49,.07,.46,g);box(wood,0,.82,.24,.51,.34,.065,g);for(const ax of [-.2,.2])for(const az of [-.2,.2])box(wood,ax,.24,az,.055,.43,.055,g);}
table(-3.78,2.0);chair(-4.44,2.14,Math.PI/2);chair(-3.7,2.86,0);
table(-3.6,-1.65);chair(-4.3,-1.62,Math.PI/2);chair(-3.53,-.81,0);
box(teal,3.47,.53,.12,1.24,1.05,5.26);box(wood,3.46,1.08,.12,1.43,.13,5.39);box(trim,3.46,.10,.12,1.35,.18,5.31);
for(let i=0;i<25;i++)box(i%2?'#47716a':'#385c55',2.837,.58,-2.34+i*.20,.032,.82,.11);
box(teal,4.9,.48,-.2,.88,.96,5.89);box(wood,4.89,1.02,-.2,.94,.11,5.89);
box(mat('#c3b7a1',.7,.34),3.39,1.43,-.54,.91,.49,.68);box('#b68d63',3.36,1.7,-.53,.98,.085,.72);
box(dark,2.916,1.5,-.56,.042,.23,.47);box(blue,2.889,1.56,-.6,.025,.074,.26);
for(const z of [-.77,-.38]){cyl(brass,3.11,1.29,z,.024,.15,.024);cyl(cream,3.11,1.177,z,.083,.097,.083);}
for(let n=0;n<3;n++)cyl(cream,3.4+(n%2)*.19,1.79,-.83+n*.16,.078,.09,.078);
box('#85817b',3.32,1.28,2.12,.53,.33,.43);box('#34594a',3.045,1.37,2.12,.017,.15,.31);
box(glass,3.38,1.38,1.07,1.07,.55,.94);box(brass,3.37,1.16,1.06,1.09,.05,.96);
for(let n=0;n<7;n++){const x=3.04+(n%3)*.23,z=.8+Math.floor(n/3)*.20;cyl(cream,x,1.21,z,.081,.024,.081);ball(n%2?'#ddb17a':'#c77972',x,1.26,z,.066,.039,.066);}
for(const z of [-2.05,.03,1.83]){cyl(dark,3.42,3.06,z,.027,.65,.027);cyl(lantern,3.42,2.66,z,.28,.13,.28);cyl('#a46947',3.42,2.75,z,.33,.10,.33);}
sign('MEOW CAFÉ','ESPRESSO • RAIN • CATS',5.35,2.43,-.27,3.12,1.04,-Math.PI/2);
box(wood,.02,1.38,-5.6,2.53,2.55,.44);box('#3b3431',.02,1.38,-5.36,2.26,2.29,.02);
for(let j=0;j<4;j++){const y=.43+j*.55;box(wood,.02,y,-5.32,2.3,.06,.43);for(let k=0;k<10;k++){const x=-1+k*.21;box(['#506e6b','#a65e58','#c99b73','#656f83','#7f6c55'][(k+j)%5],x,y+.17,-5.29,.13+rand()*.04,.20+rand()*.14,.19);}}
sign('夜班手记','THE NIGHT LOG',.02,2.91,-5.31,1.74,.58);
box(teal,-3.9,.42,-4.68,1.69,.77,.94);box('#d8a47f',-3.9,.83,-4.65,1.58,.10,.82);
box(cream,-4.14,.91,-4.78,.74,.08,.42);
function plant(x,z){cyl('#96674d',x,.22,z,.23,.43,.23);for(let i=0;i<6;i++){const o=ball(i%2?'#4d7054':'#65856b',x+Math.sin(i*2)*.21,.53+rand()*.35,z+Math.cos(i*2)*.17,.12,.28,.15);o.rotation.z=i*.54;}}plant(-4.88,4.72);plant(4.95,-4.6);plant(-1.85,-5.23);
function person(x,z,bod,rot){const g=group(x,.02,z);g.rotation.y=rot;ball(bod,0,.91,0,.28,.37,.17,g);ball('#cf9d7d',0,1.36,.029,.176,.203,.159,g);ball('#423130',0,1.45,-.04,.19,.19,.14,g);for(const a of [-1,1]){box('#5b6066',a*.105,.38,.025,.139,.72,.16,g);box('#e6d0b6',a*.105,.08,.092,.155,.119,.29,g);ball(bod,a*.29,.92,.02,.106,.25,.105,g);ball('#d9a889',a*.30,.70,.04,.061,.083,.054,g);ball('#342c2a',a*.049,1.37,.172,.014,.018,.01,g);}return g;}
const guest=person(-4.42,1.11,'#ab7560',1.3);const guest2=person(1.63,5.05,'#71858c',-2.7);
function cat(x,z){const g=group(x,.87,z);ball('#bf743e',0,.15,0,.23,.15,.31,g);ball('#e09352',0,.34,.18,.178,.17,.16,g);for(const x of [-.105,.105]){mesh(new T.ConeGeometry(1,1,12),mat('#b86d3b'),x,.507,.17,.073,.19,.06,g);ball('#e9bf80',x,.35,.302,.038,.031,.022,g);ball('#332928',x,.35,.321,.013,.021,.008,g);}ball('#f6c997',0,.288,.30,.084,.055,.04,g);ball('#8e5343',0,.315,.337,.032,.019,.016,g);const tail=new T.Mesh(new T.TorusGeometry(.153,.036,8,21,Math.PI*1.58),mat('#c88347'));tail.position.set(.21,.19,-.20);tail.rotation.x=1.08;g.add(tail);return g;}
const kitty=cat(-3.8,-4.65),towel=box('#f4dab1',-3.8,.886,-4.65,.65,.03,.45),snack=cyl('#d2a481',-3.36,.90,-4.52,.14,.06,.14);
const spots=[{id:'guest',x:-4.19,z:1.16,label:'前窗客人'},{id:'bar',x:2.68,z:-.56,label:'咖啡机'},{id:'cat',x:-3.87,z:-4.16,label:'后窗'},{id:'book',x:.05,z:-5.05,label:'夜班手记'},{id:'door',x:1.20,z:4.90,label:'玻璃门'}];
const focusPoints=[[ -3.83,1.18],[2.58,-.56],[-3.83,1.18],[-3.87,-4.09],[.05,-4.91],[1.2,4.83]];
const tags=spots.map(s=>{const m=new T.Mesh(new T.OctahedronGeometry(.14),emit('#f8cb89',.83));scene.add(m);m.position.set(s.x,1.43,s.z);return m;});
const blocks=[[2.72,4.02,-2.52,2.78],[4.45,5.35,-3.24,2.85],[-4.34,-3.15,1.4,2.55],[-4.98,-4.06,1.84,2.5],[-4.10,-3.25,2.58,3.13],[-4.20,-3.02,-2.22,-1.06],[-4.70,-3.99,-1.95,-1.32],[-3.87,-3.2,-1.02,-.52],[-4.8,-3.05,-5.24,-4.28],[-1.31,1.30,-5.93,-5.34]];
let state=restore(load());function load(){try{return localStorage.getItem(KEY)}catch{return null}}function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}}
function blocked(x,z){return x< -5.17||x>5.16||z< -5.67||z>5.63||blocks.some(([a,b,c,d])=>x>a-.15&&x<b+.15&&z>c-.15&&z<d+.15);}
function updateHUD(){ $('#goal').textContent=goals[state.phase];$('#clock').textContent=['21:40','21:44','21:48','21:51','22:03','22:12','22:26'][state.phase];$('#stats').textContent=state.coins+' 咖啡币 · '+Math.min(state.phase,6)+'/6';guest.visible=state.phase<3;guest2.visible=state.phase>=5;kitty.visible=state.phase>=3;towel.visible=state.cat==='towel';snack.visible=state.cat==='snack';}
updateHUD();
function nearest(){return spots.map(v=>[Math.hypot(v.x-pos.x,v.z-pos.z),v]).filter(([d])=>d<1.54).sort((a,b)=>a[0]-b[0])[0]?.[1];}
function show(title,tag,body,options,fn){$('#dtitle').textContent=title;$('#dtag').textContent=tag;$('#dbody').textContent=body;const a=$('#choices');a.replaceChildren();for(const [id,label] of options){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{dia.close();fn?.(id)};a.append(b);}clearInput();if(!dia.open)dia.showModal();}
function clearInput(){keys.clear();drag=null;joy=null;jx=jy=0;$('#stick i').style.transform='';}
function interact(){const s=nearest();if(!running||!s||dia.open)return;const [tag,title,body,opts]=getEvent(s.id,state);show(title,tag,body,opts.length?opts:[['done','回到店里']],(opt)=>{const next=choose(state,s.id,opt);if(next===state)return;state=next;save();updateHUD();$('#toast').textContent=state.phase===6?'这晚写进夜班手记了。':goals[state.phase];clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2500);});}
act.onclick=interact;$('#journal').onclick=()=>show('值班手记','夜里发生的事',notes(state).join('　｜　'),[['close','合上手记']]);
$('#start').onclick=()=>{running=true;$('#intro').hidden=true;};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!running||dia.open)return;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)interact();}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',clearInput);
const view=$('#view'),stick=$('#stick');
view.onpointerdown=e=>{if(!running||dia.open||drag)return;view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};};
view.onpointermove=e=>{if(drag?.id!==e.pointerId)return;yaw-=(e.clientX-drag.x)*.0055;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag.y)*.005,-.87,.80);drag.x=e.clientX;drag.y=e.clientY;};
view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
function moveJoy(e){const q=stick.getBoundingClientRect(),dx=e.clientX-q.left-q.width/2,dy=e.clientY-q.top-q.height/2,f=Math.max(1,Math.hypot(dx,dy)/27);jx=dx/f/27;jy=dy/f/27;$('#stick i').style.transform='translate('+jx*27+'px,'+jy*27+'px)';}
stick.onpointerdown=e=>{if(joy!==null||!running||dia.open)return;joy=e.pointerId;stick.setPointerCapture(joy);moveJoy(e)};
stick.onpointermove=e=>{if(joy===e.pointerId)moveJoy(e)};
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(joy===e.pointerId){joy=null;jx=jy=0;$('#stick i').style.transform='';}};
let ac,node,gain;$('#sound').onclick=async()=>{try{if(!ac){ac=new AudioContext();const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const a=b.getChannelData(0);let last=0;for(let i=0;i<a.length;i++){last=(last+.019*(Math.random()*2-1))/.9999/1.018;a[i]=last*3;}node=ac.createBufferSource();node.buffer=b;node.loop=true;gain=ac.createGain();gain.gain.value=0;node.connect(gain).connect(ac.destination);node.start();}await ac.resume();const on=$('#sound').getAttribute('aria-pressed')!=='true';gain.gain.setTargetAtTime(on ? .30 : 0,ac.currentTime,.1);$('#sound').setAttribute('aria-pressed',String(on));$('#sound').textContent=on?'雨声开':'雨声关';}catch{$('#sound').textContent='无音频';}};
let prev=performance.now();function frame(now){const dt=Math.min(.038,(now-prev)/1000);prev=now;phaseTime+=dt;
 if(running&&!dia.open){let dx=(keys.has('d')?1:0)-(keys.has('a')?1:0)+jx,dz=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+jy;const norm=Math.max(1,Math.hypot(dx,dz));dx/=norm;dz/=norm;if(keys.has('arrowleft'))yaw+=dt*1.9;if(keys.has('arrowright'))yaw-=dt*1.9;const x=(Math.cos(yaw)*dx+Math.sin(yaw)*dz)*dt*2.43,z=(Math.cos(yaw)*dz-Math.sin(yaw)*dx)*dt*2.43;if(!blocked(pos.x+x,pos.z))pos.x+=x;if(!blocked(pos.x,pos.z+z))pos.z+=z;pos.y=1.57+Math.sin(phaseTime*12)*Math.min(1,Math.hypot(dx,dz))*.014;}
 cam.position.copy(pos);cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0);
 const s=running?nearest():null;act.disabled=!s;const hint=s?s.label+' · 可互动':'';if($('#hint').textContent!==hint)$('#hint').textContent=hint;
 const mark=focusPoints[state.phase];const bearing=$('#bearing');
 const angle=mark?Math.atan2(pos.x-mark[0],pos.z-mark[1])-yaw:0;
 const arrow=['↑','↖','←','↙','↓','↘','→','↗'][((Math.round(angle/(Math.PI/4))%8)+8)%8];
 const guidance=mark?arrow+' '+Math.round(Math.hypot(pos.x-mark[0],pos.z-mark[1]))+' m':'';
 if(bearing.textContent!==guidance)bearing.textContent=guidance;
 for(let i=0;i<tags.length;i++){const m=tags[i],v=spots[i];m.visible=(mark&&Math.hypot(v.x-mark[0],v.z-mark[1])<.55)||s===v;m.position.y=1.51+Math.sin(phaseTime*2.8+i)*.11;m.rotation.y=phaseTime;}
 for(let i=0;i<rainPos.length;i+=6){if((rainPos[i+1]-=dt*(4+i%4))<.02)rainPos[i+1]=6;rainPos[i+3]=rainPos[i]-.07;rainPos[i+4]=rainPos[i+1]+.35;rainPos[i+5]=rainPos[i+2]-.06;}rainGeo.attributes.position.needsUpdate=true;
 r.render(scene,cam);requestAnimationFrame(frame);
}requestAnimationFrame(frame);
}
