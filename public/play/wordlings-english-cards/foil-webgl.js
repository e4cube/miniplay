// Progressive enhancement: keep the complete DOM pouch if WebGL is unavailable.
(function(){
 if(!window.WebGLRenderingContext)return;
 const pack=document.querySelector('#pack'),canvas=document.createElement('canvas');
 canvas.className='foil-canvas';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return;
 let disposed=false,raf=0,last=0,pullX=0,pullY=0,textureRevision=0;
 const mesh=new FoilPouchMesh();
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 try{
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 attribute vec3 position;attribute vec2 uv;varying vec2 tex;varying vec3 pos;
 void main(){tex=uv;pos=position;float a=-.13;vec3 p=vec3(position.x*cos(a)+position.z*sin(a),position.y,-position.x*sin(a)+position.z*cos(a));float depth=3.8-p.z;gl_Position=vec4(p.x*.81,p.y*.81,p.z*.15,depth/3.8);}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 precision mediump float;uniform sampler2D print;varying vec2 tex;varying vec3 pos;
 void main(){vec4 ink=texture2D(print,vec2(tex.x,1.0-tex.y));float ripple=sin(tex.x*68.0+tex.y*9.0)*.025;float light=exp(-pow((tex.x-.3+pos.z*.8)*7.0,2.0));vec3 rainbow=.5+.5*cos(vec3(0.0,2.1,4.2)+tex.x*9.0+pos.z*5.0);vec3 color=ink.rgb*(.77+light*.37+ripple)+rainbow*(.055+light*.09);float seam=step(.918,tex.y)+step(tex.y,.045);color+=vec3(sin(tex.x*360.0)*.07)*min(seam,1.0);gl_FragColor=vec4(color,1.0);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Unable to link foil shaders');gl.useProgram(program);
 const vertex=gl.createBuffer(),index=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,mesh.buffer,gl.DYNAMIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh.indices),gl.STATIC_DRAW);
 for(const [name,size,offset] of [['position',3,0],['uv',2,12]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,20,offset)}
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 function draw(time=performance.now()){
  raf=0;if(disposed||document.hidden)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  mesh.update(progress,pullX,pullY,last?(time-last)/1000:1/60,reduced);last=time;
  gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.buffer);gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
  if(pullX!==0||mesh.vertices.some(v=>Math.abs(v.velocity)>.002||Math.abs(v.d)>.002))raf=requestAnimationFrame(draw);
 }
 function requestDraw(){if(!raf&&!disposed)raf=requestAnimationFrame(draw)}
 function resize(){const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(pack.clientWidth*ratio);canvas.height=Math.round(pack.clientHeight*ratio);requestDraw()}
 async function printPack(){
  const revision=++textureRevision,p=selectedPack,c=document.createElement('canvas');c.width=768;c.height=1024;const ctx=c.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,768,0);bg.addColorStop(0,p.dark);bg.addColorStop(.48,p.color);bg.addColorStop(1,p.dark);ctx.fillStyle=bg;ctx.fillRect(0,0,768,1024);
  ctx.strokeStyle='#e5f2d5';ctx.lineWidth=3;ctx.strokeRect(28,48,712,932);
  ctx.fillStyle='#eef4de';ctx.textAlign='center';ctx.font='bold 76px sans-serif';ctx.fillText('wordlings',384,178);ctx.font='16px sans-serif';ctx.fillText('HOLOGRAPHIC VOCABULARY CARDS',384,217);
  const image=new Image(),svg=new Blob([art(data.find(d=>d.word===p.symbol))],{type:'image/svg+xml'}),url=URL.createObjectURL(svg);
  try{await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url});if(revision!==textureRevision||disposed)return;ctx.fillStyle='#d8e3c9';ctx.fillRect(58,275,652,430);ctx.drawImage(image,68,285,632,410)}finally{URL.revokeObjectURL(url)}
  ctx.fillStyle='#f1f4df';ctx.font='bold 58px sans-serif';const words=p.en.split(' ');words.forEach((w,i)=>ctx.fillText(w,384,790+i*64));ctx.font='22px sans-serif';ctx.fillText('5 CARDS / '+p.name,384,950);
  gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  pack.classList.add('webgl-ready');canvas.dataset.ready='true';canvas.dataset.theme=p.id;requestDraw();
 }
 pack.append(canvas);resize();const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(pack);
 const originalProgress=tearProgress;tearProgress=function(p){originalProgress(p);requestDraw()};
 const originalSelect=selectPack;selectPack=function(){originalSelect();printPack().catch(fallback)};
 pack.addEventListener('pointermove',e=>{if(activeTearPointer===e.pointerId){pullX=Math.max(-1,Math.min(1,(e.clientX-startX)/180));pullY=Math.max(-1,Math.min(1,e.movementY/20));requestDraw()}});
 function relax(){pullX=0;pullY=0;requestDraw()}
 pack.addEventListener('pointerup',relax);pack.addEventListener('pointercancel',relax);pack.addEventListener('lostpointercapture',relax);
 document.addEventListener('visibilitychange',()=>{last=0;requestDraw()});
 function fallback(){disposed=true;cancelAnimationFrame(raf);resizeObserver.disconnect();pack.classList.remove('webgl-ready');canvas.remove();gl.deleteTexture(texture);gl.deleteBuffer(vertex);gl.deleteBuffer(index);gl.deleteProgram(program)}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 printPack().catch(fallback);
 }catch{pack.classList.remove('webgl-ready');canvas.remove()}
})();
