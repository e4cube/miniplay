import * as T from '../../starlight-keeper/three.module.js';
// A small CPU painter for devices without WebGL2. It draws the same scene,
// camera, objects and interactions at a lower visual detail and frame rate.
export function canvasRenderer(element){
 let canvas=element,ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx){canvas=element.cloneNode(false);element.replaceWith(canvas);ctx=canvas.getContext('2d',{alpha:false});}
 if(!ctx)throw Error('Canvas is unavailable');
 const points=(x,y,z)=>new T.Vector3(x,y,z),up=points(-.28,.86,.39).normalize();
 const cube=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]].map(p=>points(...p));
 const faces=[[3,2,1,0],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
 const byGeometry=new Map(),cache=[];let w=0,h=0,scale=1,last=0;
 const a=points(0,0,0),b=a.clone(),n=a.clone(),cameraPos=a.clone();
 function geom(g){
  if(byGeometry.has(g))return byGeometry.get(g);
  let vertices,polys;
  if(g.type==='BoxGeometry'){vertices=cube;polys=faces;}
  else {
   let v=g;
   if(g.type==='SphereGeometry')v=new T.SphereGeometry(1,8,6);
   if(g.type==='CylinderGeometry')v=new T.CylinderGeometry(g.parameters.radiusTop,g.parameters.radiusBottom,g.parameters.height,10);
   const at=v.attributes.position,ix=v.index;vertices=Array.from({length:at.count},(_,i)=>points(at.getX(i),at.getY(i),at.getZ(i)));polys=[];
   for(let i=0,len=ix?.count??at.count;i<len;i+=3)polys.push(ix?[ix.getX(i),ix.getX(i+1),ix.getX(i+2)]:[i,i+1,i+2]);
  }
  const data={vertices,polys};byGeometry.set(g,data);return data;
 }
 function collect(scene){
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
   if(!o.isMesh)return;
   const g=geom(o.geometry), m=o.material, color=m.color?.clone()??new T.Color('#d4baa0');
   const vertices=g.vertices.map(v=>v.clone().applyMatrix4(o.matrixWorld));
   const polys=g.polys.map(f=>{
    a.subVectors(vertices[f[1]],vertices[f[0]]);b.subVectors(vertices[f[2]],vertices[f[0]]);n.crossVectors(a,b).normalize();
    const mid=vertices[f[0]];
    const light=.67+Math.max(0,n.dot(up))*.57+Math.min(.22,.20/(.45+Math.abs(mid.z+1.8)));
    const c=color.clone().multiplyScalar(light+(m.emissiveIntensity && m.emissive?.getHex()!==0 ? .40 : 0));
    return {f,c:'#'+c.getHexString(),n:n.clone(),mid};
   });
   cache.push({o,m,vertices,polys,sign:o.userData.sign});
  });
 }
 function clip(poly,near){
  if(poly.every(p=>p.z<=-near))return poly;if(poly.every(p=>p.z> -near))return [];
  const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],inside=a.z<=-near,next=b.z<=-near;if(inside)out.push(a);if(inside!==next){const t=(-near-a.z)/(b.z-a.z);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:-near});}}
  return out;
 }
 return {setPixelRatio(v){scale=Math.min(v,1);},setSize(width,height){const f=Math.min(1,800/Math.max(width,height))*scale;w=canvas.width=Math.floor(width*f);h=canvas.height=Math.floor(height*f);},render(scene,cam){
  const now=performance.now();if(now-last<49)return;last=now;
  if(!cache.length)collect(scene);cam.updateMatrixWorld();cameraPos.setFromMatrixPosition(cam.matrixWorld);
  const zoom=h/(2*Math.tan(cam.fov*Math.PI/360)),queue=[];
  const project=(p)=>[w*.5-zoom*p.x/p.z,h*.5+zoom*p.y/p.z];
  for(const entry of cache){const {o,m,vertices,polys,sign}=entry;
   let visible=true;for(let hit=o;hit;hit=hit.parent)if(!hit.visible){visible=false;break;}if(!visible)continue;
   const v=vertices.map(p=>p.clone().applyMatrix4(cam.matrixWorldInverse));
   if(v.every(p=>p.z>-.09))continue;
   if(sign){
    if(v.some(p=>p.z>-.14))continue;const xy=v.map(project), xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]),l=Math.min(...xs),t=Math.min(...ys),sw=Math.max(...xs)-l,sh=Math.max(...ys)-t;
    if(sw>=16&&sh>8&&sw<w*.9)queue.push({d:-v.reduce((s,p)=>s+p.z,0)/v.length,sign,l,t,sw,sh});continue;
   }
   for(const face of polys){
    if(m.side!==T.DoubleSide&&a.subVectors(cameraPos,face.mid).dot(face.n)<-.003)continue;
    const cropped=clip(face.f.map(i=>v[i]),.085);if(cropped.length<3)continue;
    const xy=cropped.map(project);
    if(xy.every(p=>p[0]<0)||xy.every(p=>p[1]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]>h))continue;
    queue.push({xy,d:-cropped.reduce((s,p)=>s+p.z,0)/cropped.length,c:face.c,alpha:m.opacity??1,foundation:o.userData.foundation});
   }
  }
  queue.sort((a,b)=>Number(Boolean(b.foundation))-Number(Boolean(a.foundation))||b.d-a.d);
  ctx.globalAlpha=1;ctx.fillStyle='#203345';ctx.fillRect(0,0,w,h);
  for(const s of queue){if(s.sign){ctx.globalAlpha=.98;ctx.drawImage(s.sign,s.l,s.t,s.sw,s.sh);continue;}
   const {xy}=s;ctx.globalAlpha=s.alpha;ctx.fillStyle=s.c;ctx.beginPath();ctx.moveTo(...xy[0]);for(let i=1;i<xy.length;i++)ctx.lineTo(...xy[i]);ctx.closePath();ctx.fill();if(s.alpha===1){ctx.strokeStyle=s.c;ctx.lineWidth=.62;ctx.stroke();}
  }
  const rain=scene.userData.rain, rp=rain?.geometry.attributes.position.array;ctx.globalAlpha=.31;ctx.strokeStyle='#aed3ea';ctx.lineWidth=.62;ctx.beginPath();
  if(rp)for(let i=0;i<rp.length;i+=24){const u=a.set(rp[i],rp[i+1],rp[i+2]).applyMatrix4(cam.matrixWorldInverse);const v=b.set(rp[i+3],rp[i+4],rp[i+5]).applyMatrix4(cam.matrixWorldInverse);if(u.z>-.18||v.z>-.18)continue;ctx.moveTo(...project(u));ctx.lineTo(...project(v));}ctx.stroke();ctx.globalAlpha=1;
 }};
}
