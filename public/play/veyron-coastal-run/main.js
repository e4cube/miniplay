import * as T from './vendor/three.module.js';
import {createCar} from './car.js';
import {createWorld} from './world.js';
import {newState,step,clamp} from './physics.js';
import {sampleTrack, upcomingTurn, TRACK_LENGTH} from './track.js';
const $=id=>document.getElementById(id);
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'});}catch(e){$('loading').innerHTML='<h2>当前浏览器无法启动 3D 场景</h2><p>请开启硬件加速，或使用支持 WebGL 2 的新版 Chrome / Edge。</p>';throw e;}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();scene.fog=new T.FogExp2(0xc6b5a0,.0032);
const camera=new T.PerspectiveCamera(53,innerWidth/innerHeight,.1,2400);
const sunDir=new T.Vector3(-.58,.16,-.8).normalize();
const skyMaterial=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sunDir.clone()}},vertexShader:`varying vec3 vPos;void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform vec3 sun;varying vec3 vPos;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){vec3 dir=normalize(vPos);float h=max(dir.y,0.);vec3 col=mix(vec3(.91,.63,.38),vec3(.24,.47,.59),pow(h,.38));col=mix(col,vec3(.63,.59,.49),(1.-smoothstep(-.13,0.,dir.y)));float glow=pow(max(dot(dir,sun),0.),16.);col+=vec3(1.,.38,.09)*glow*.45;float disk=smoothstep(.99984,.99994,dot(dir,sun));col+=vec3(5.,3.1,1.2)*disk;vec2 p=dir.xz/(h+.23)*2.7;float n=noise(p*2.)*.55+noise(p*5.)*.28+noise(p*11.)*.17;float clouds=smoothstep(.61,.8,n)*smoothstep(.04,.2,h)*(1.-smoothstep(.5,.9,h));col=mix(col,vec3(.87,.79,.68),clouds*.48);gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const sky=new T.Mesh(new T.SphereGeometry(1800,40,24),skyMaterial);scene.add(sky);
// A prefiltered sky supplies image-based reflections on paint, glass and metal.
const envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(100,32,16),skyMaterial));
const pmrem=new T.PMREMGenerator(renderer);const environment=pmrem.fromScene(envScene,.04,.1,250);scene.environment=environment.texture;scene.environmentIntensity=1.05;pmrem.dispose();
const hemi=new T.HemisphereLight(0xc5e2ef,0x78684b,2.15);scene.add(hemi);
const sun=new T.DirectionalLight(0xffd0a0,4.2);sun.position.copy(sunDir).multiplyScalar(100);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-42;sun.shadow.camera.right=42;sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;sun.shadow.camera.near=.5;sun.shadow.camera.far=220;sun.shadow.normalBias=.04;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun,sun.target);sun.target.position.set(0,0,-25);sun.position.add(sun.target.position);
const world=createWorld(T,scene),car=createCar(T);scene.add(car.group);car.group.position.x=2.1;
// Small local glow sprites soften the rear lamps without expensive full-screen effects.
function glowTexture(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.15,'rgba(255,210,150,.4)');r.addColorStop(1,'rgba(255,180,100,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);}
const glow=glowTexture();for(const x of [-.73,-.49,.49,.73]){const m=new T.SpriteMaterial({map:glow,color:0xff3f13,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending});const light=new T.Sprite(m);light.position.set(x,.66,2.3);light.scale.set(.38,.38,1);car.group.add(light);}
const headlight=new T.SpotLight(0xc5e8ff,28,45,.48,.7,1.3);headlight.position.set(0,.7,-2);headlight.target.position.set(0,.1,-28);car.group.add(headlight,headlight.target);
// Lightweight traffic uses shared geometry and material families.
const traffic=[];const trafficGeo={body:new T.BoxGeometry(1.75,.56,3.9),cabin:new T.BoxGeometry(1.45,.52,1.85),tyre:new T.CylinderGeometry(.32,.32,.2,12),lamp:new T.BoxGeometry(.35,.1,.035)};
const tyreMat=new T.MeshStandardMaterial({color:0x141719,roughness:.9}),windowMat=new T.MeshStandardMaterial({color:0x19303b,metalness:.65,roughness:.22});
for(let i=0;i<7;i++){
 const g=new T.Group(),bodyMat=new T.MeshStandardMaterial({color:[0xddd5c2,0x335b64,0x9f4937,0x344153,0xb1b5a5,0x5f575b,0x82775e][i],metalness:.65,roughness:.3});
 const body=new T.Mesh(trafficGeo.body,bodyMat);body.position.y=.56;body.castShadow=true;body.receiveShadow=true;g.add(body);
 const cabin=new T.Mesh(trafficGeo.cabin,windowMat);cabin.position.set(0,1,0);cabin.castShadow=true;g.add(cabin);
 const roof=new T.Mesh(new T.BoxGeometry(1.47,.08,1.65),bodyMat);roof.position.set(0,1.29,0);g.add(roof);
 for(const x of [-.88,.88])for(const z of [-1.25,1.25]){const m=new T.Mesh(trafficGeo.tyre,tyreMat);m.rotation.z=Math.PI/2;m.position.set(x,.32,z);g.add(m);}
 for(const x of [-.6,.6]){const m=new T.Mesh(trafficGeo.lamp,new T.MeshStandardMaterial({color:0xff2311,emissive:0xff1b08,emissiveIntensity:2}));m.position.set(x,.65,1.96);g.add(m);}
 const opposite=i%3===0;const lane=opposite?-5.6:(i%2?2:5.8);if(opposite)g.rotation.y=Math.PI;
 g.position.set(lane,0,-110-i*90);scene.add(g);traffic.push({group:g,speed:opposite?-20:20+i*1.9,passed:false,index:i,lane,opposite,s:110+i*90});
}
let state=newState(),phase='intro',mode='sprint',cameraMode=0,quality='high',count=0,keys={},last=performance.now(),worldTime=0,toastTime=0,pausedFrom='running',soundOn=false,audio,hudElapsed=1,lastSection='',edgeWarning=0;
let best=0;try{best=Number(localStorage.getItem('veyron-best-curves-v2')||0);}catch{}
const input=()=>({up:keys.KeyW||keys.ArrowUp,down:keys.KeyS||keys.ArrowDown,left:keys.KeyA||keys.ArrowLeft,right:keys.KeyD||keys.ArrowRight,handbrake:keys.Space,boost:keys.ShiftLeft||keys.ShiftRight});
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');toastTime=2.3;}
function formatTime(seconds){const m=Math.floor(seconds/60),s=Math.floor(seconds%60),cs=Math.floor(seconds%1*100);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;}
function setSound(enabled){soundOn=enabled;if(enabled&&!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){soundOn=false;toast('此浏览器不支持引擎音效');return;}const ctx=new AC(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();gain.gain.value=0;filter.type='lowpass';filter.frequency.value=350;filter.connect(gain);gain.connect(ctx.destination);const oscs=[1,2,3.02].map((v)=>{const o=ctx.createOscillator();o.type=v===1?'sawtooth':'triangle';o.frequency.value=35*v;o.connect(filter);o.start();return o;});audio={ctx,gain,filter,oscs};}if(audio){audio.ctx.resume().catch(()=>{});audio.gain.gain.setTargetAtTime(enabled?.045:0,audio.ctx.currentTime,.15);}$('sound').innerHTML=`♪<span>声音 ${soundOn?'开':'关'}</span>`;$('sound').setAttribute('aria-label',soundOn?'关闭声音':'开启声音');$('sound').title=soundOn?'关闭声音':'开启声音';}
function resetTraffic(){traffic.forEach((t,i)=>{t.s=110+i*90;t.passed=false;});lastSection='';hudElapsed=1;edgeWarning=0;}
function begin(selectedMode=mode){mode=selectedMode;state=newState();resetTraffic();cameraMode=0;count=3.1;phase='countdown';keys={};$('intro').classList.add('hidden');$('raceInfo').classList.remove('hidden');$('mobileControls').classList.remove('hidden');$('modalWrap').classList.add('hidden');document.body.classList.add('playing');$('raceLabel').textContent=mode==='sprint'?'COASTAL SPRINT / 海岸冲刺':'FREE DRIVE / 自由驾驶';$('raceTip').textContent=mode==='sprint'?'弯前减速 · 提前观察路线':'连续海岸路线 · 自由探索';$('pause').disabled=false;setSound(soundOn);}
function modal(title,content,kind='pause'){$('modalWrap').classList.remove('hidden');$('modalTitle').textContent=title;$('modalContent').innerHTML=content;$('modalEyebrow').textContent=kind==='finish'?'THE COAST IS YOURS':kind==='settings'?'MAKE IT YOUR DRIVE':'TAKE A BREATH';$('resume').textContent=kind==='finish'?'再跑一次 ↗':kind==='settings'?'完成设置 ↗':'继续驾驶 ↗';$('restart').textContent='返回起点';$('resume').focus();}
function pause(){if(phase==='running'||phase==='countdown'){pausedFrom=phase;phase='paused';keys={};modal('稍作停留。','<p>海风还在，公路也在等你。<br>按 Esc 或点击下方按钮继续驾驶。</p>');}else if(phase==='paused')resume();}
function resume(){if(phase==='finished'){begin();return;}if(phase==='paused'||phase==='settings'){phase=pausedFrom;$('modalWrap').classList.add('hidden');last=performance.now();}}
function showSettings(){if(['settings','paused','finished'].includes(phase))return;pausedFrom=phase;phase='settings';keys={};modal('驾驶偏好。',`<div class="setting-row"><label for="quality">画面质量</label><select id="quality"><option value="high">高 · 柔和阴影</option><option value="medium">中 · 平衡性能</option><option value="low">低 · 流畅优先</option></select></div><p>支持 WASD / 方向键、Shift 氮气、空格手刹、C 切换视角。手机可使用屏幕按钮。</p>`,'settings');$('quality').value=quality;$('quality').onchange=e=>{quality=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?1.6:quality==='medium'?1.2:1));renderer.shadowMap.enabled=quality!=='low';scene.traverse(o=>{if(o.material){for(const m of [].concat(o.material))m.needsUpdate=true;}});};}
function home(){phase='intro';state=newState();keys={};resetTraffic();$('modalWrap').classList.add('hidden');$('raceInfo').classList.add('hidden');$('mobileControls').classList.add('hidden');$('intro').classList.remove('hidden');$('countdown').textContent='';document.body.classList.remove('playing');}
function finish(){phase='finished';state.speed=0;const isBest=!best||state.elapsed<best;if(isBest){best=state.elapsed;try{localStorage.setItem('veyron-best-curves-v2',best);}catch{}}modal('日落，为你停留。',`<p>你已完成 5 公里海岸冲刺。</p><div class="race-values"><span>${formatTime(state.elapsed)}</span><span>${Math.round(state.maxSpeed)} <small>最高 KM/H</small></span></div><p>${isBest?'新纪录 · ':''}最佳成绩 ${formatTime(best)}</p>`,'finish');}
$('start').onclick=()=>begin('sprint');$('mode').onclick=()=>begin('free');$('pause').onclick=pause;$('resume').onclick=resume;$('restart').onclick=home;$('settings').onclick=showSettings;$('sound').onclick=()=>setSound(!soundOn);
const gameKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight']);
window.addEventListener('keydown',e=>{if(/SELECT|INPUT/.test(e.target.tagName))return;if(gameKeys.has(e.code)&&(phase==='running'||phase==='countdown')){e.preventDefault();keys[e.code]=true;}if(e.repeat)return;if(e.code==='Escape'){if(phase==='settings')resume();else pause();}if(e.code==='KeyC'&&(phase==='running'||phase==='countdown')){cameraMode=(cameraMode+1)%3;toast(['追尾视角','引擎盖视角','电影视角'][cameraMode]);}if(e.code==='KeyR'&&(phase==='running'||phase==='paused'))begin();if(e.code==='Enter'&&phase==='intro')begin('sprint');});
window.addEventListener('keyup',e=>{keys[e.code]=false;});window.addEventListener('blur',()=>{keys={};if(phase==='running'||phase==='countdown')pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys={};if(phase==='running'||phase==='countdown')pause();}});
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>keys[b.dataset.key]=false);}
$('modalWrap').addEventListener('keydown',e=>{if(e.key==='Tab'){const focusable=[...$('modal').querySelectorAll('button,select')];let i=focusable.indexOf(document.activeElement);i=(i+(e.shiftKey?-1:1)+focusable.length)%focusable.length;e.preventDefault();focusable[i].focus();}});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
$('game').addEventListener('webglcontextlost',e=>{e.preventDefault();phase='paused';$('loading').classList.remove('hidden');$('loading').innerHTML='<h2>3D 画面连接已中断</h2><p>请刷新页面，重新驶入海岸。</p>';});
const upAxis=new T.Vector3(0,1,0);
const desired=new T.Vector3(),look=new T.Vector3(),smoothLook=new T.Vector3(-2,.65,-3);
camera.position.set(8,3.4,8);camera.lookAt(smoothLook);
function updateRouteHUD(road){
 const next=upcomingTurn(state.distance,Math.max(210,state.speed*4));
 const direction=next.direction;
 const turnText=direction==='straight'?'前方直道':`${direction==='left'?'左':'右'}${next.severity==='tight'?'急弯':next.severity==='medium'?'弯道':'缓弯'}`;
 $('turnArrow').textContent=direction==='left'?'↰':direction==='right'?'↱':'↑';
 $('turnName').textContent=turnText;
 $('turnDistance').textContent=direction==='straight'?'保持路线':next.distance<15?'正在通过':`${Math.round(next.distance/10)*10} m`;
 $('turnAdvice').textContent=direction==='straight'?'出弯回正后，可使用氮气加速':`建议 ≤ ${next.recommendedSpeed} km/h · 弯前减速`;
 const danger=direction!=='straight'&&state.speed*3.6>next.recommendedSpeed+15;
 $('turnCard').classList.toggle('warning',danger);
 $('sectorName').textContent=road.section.name;
 $('sectorLabel').textContent=`${String(road.section.index+1).padStart(2,'0')} / COASTAL ROUTE`;
 $('raceTip').textContent=state.offroad?'驶上路肩 · 松油并转回路面':state.turnDemand>1.1?'入弯过快 · 刹车恢复抓地力':road.section.description;
 if(phase==='running'&&lastSection!==road.section.id){if(lastSection!=='')toast(road.section.name+' · '+road.section.description);lastSection=road.section.id;}
 // The map previews the same centerline used by road geometry, traffic and physics.
 const samples=[];for(let ahead=-15;ahead<=345;ahead+=9)samples.push(world.project(ahead));
 const mapScale=Math.min(.55,75/Math.max(1,...samples.map(p=>Math.abs(p.x))));
 const points=samples.map(p=>[90+p.x*mapScale,83+p.z*.2]);
 const path=points.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
 $('routeCoast').setAttribute('d',path);$('routeLine').setAttribute('d',path);
 $('routeDot').setAttribute('cx',String(90+state.x*mapScale));$('routeHalo').setAttribute('cx',String(90+state.x*mapScale));
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.05);last=now;worldTime+=dt;
 if(phase==='countdown'){count-=dt;$('countdown').textContent=count>0?Math.ceil(count):'GO';if(count<-.65){phase='running';$('countdown').textContent='';toast('弯前减速 · A / D 或 ← → 转向');}}
 if(phase==='running'){
  step(state,input(),dt,sampleTrack(state.distance).curvature);
  edgeWarning=Math.max(0,edgeWarning-dt);
  if(state.offroad&&edgeWarning===0){toast('驶上路肩 · 减速回到路面');edgeWarning=4;}
  for(const t of traffic){t.s+=t.speed*dt;let ahead=t.s-state.distance;
   if(ahead< -35||ahead>800){t.s=state.distance+610+t.index*23;t.passed=false;ahead=t.s-state.distance;}
   if(Math.abs(ahead)<3.7&&Math.abs(t.lane-state.x)<1.8&&state.hit===0){state.speed*=.38;state.hit=1.4;t.s=state.distance+15;toast('发生碰撞 · 保持车距');}
   if(!t.passed&&ahead< -4){t.passed=true;if(Math.abs(t.lane-state.x)<2.9&&state.speed>22){state.nitro=clamp(state.nitro+12,0,100);toast('惊险超车 · 氮气 +12');}}
  }
  if(mode==='sprint'&&state.distance>=TRACK_LENGTH)finish();
 }
 world.update(state.distance,worldTime);
 const road=sampleTrack(state.distance);
 const localSun=sunDir.clone().applyAxisAngle(upAxis,road.heading);
 skyMaterial.uniforms.sun.value.copy(localSun);sun.position.copy(localSun).multiplyScalar(100).add(sun.target.position);scene.environmentRotation.y=road.heading;
 for(const t of traffic){const p=world.project(t.s-state.distance,t.lane);t.group.position.set(p.x,p.y,p.z);t.group.rotation.y=-p.heading+(t.opposite?Math.PI:0);}
 hudElapsed+=dt;if(hudElapsed>=.12){hudElapsed=0;updateRouteHUD(road);}
 car.group.position.set(state.x,.015+Math.sin(worldTime*17)*Math.min(state.speed*.00012,.008),0);
 car.group.rotation.y=-state.heading;car.group.rotation.z=-state.steer*Math.min(state.speed*.0007,.04);
 for(const wheel of car.wheels)wheel.rotation.x-=state.speed*dt/.377*(phase==='running'?1:0);
 for(const m of car.brakeLights)m.emissiveIntensity=state.braking?3:.65;
 const intro=phase==='intro'||(phase==='settings'&&pausedFrom==='intro');
 if(intro){const orbit=Math.sin(worldTime*.11)*.45;desired.set(7.4+orbit,3.15,8.2);look.set(-1.8,.7,-3.7);car.group.visible=true;}
 else if(cameraMode===1){const h=state.heading;desired.set(state.x+Math.sin(h)*1.65,.99,-Math.cos(h)*1.65);look.set(state.x+Math.sin(h)*70,.9,-Math.cos(h)*70);car.group.visible=false;}
 else if(cameraMode===2){const p=world.project(-7.4,state.x+6.4),aim=world.project(9,state.x*.5);desired.set(p.x,2.7,p.z);look.set(aim.x,.7,aim.z);car.group.visible=true;}
 else{const back=8.6+(state.boost?.6:0),aim=world.project(20+state.speed*.16,state.x*.7);desired.set(state.x-Math.sin(state.heading)*back*.65,3.15,Math.cos(state.heading)*back);look.set(aim.x,.7,aim.z);car.group.visible=true;}
 const smoothing=1-Math.exp(-dt*(cameraMode===1?15:4));camera.position.lerp(desired,smoothing);smoothLook.lerp(look,smoothing);camera.lookAt(smoothLook);const targetFov=intro?53:cameraMode===1?73:57+state.speed*.1+(state.boost?5:0);camera.fov+=(targetFov-camera.fov)*dt*3;camera.updateProjectionMatrix();
 $('speed').textContent=String(Math.round(state.speed*3.6)).padStart(3,'0');const gear=state.speed<.8?'N':Math.min(7,1+Math.floor(state.speed/16));$('gear').textContent=gear;
 $('rpm').style.width=state.speed<1?'5%':`${28+state.speed%16/16*72}%`;$('rpm').style.background=state.boost?'#b8f2d3':'#f3edcf';$('nitro').style.width=`${state.nitro}%`;$('nitroText').textContent=`${Math.round(state.nitro)}%`;
 $('distance').innerHTML=`${(state.distance/1000).toFixed(2)} <small>${mode==='sprint'?'/ 5.00 KM':'KM'}</small>`;$('timer').textContent=formatTime(state.elapsed);$('progress').style.width=`${mode==='sprint'?Math.min(state.distance/50,100):100}%`;
 $('cameraText').textContent=['CHASE CAM','HOOD CAM','CINEMA CAM'][cameraMode];$('speedLines').classList.toggle('on',state.boost&&phase==='running');
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('visible');}
 if(audio){const t=audio.ctx.currentTime,active=phase==='running';const freq=30+(state.speed%16)*3.3+state.speed*.18;audio.oscs.forEach((o,i)=>o.frequency.setTargetAtTime(freq*[1,2,3.02][i],t,.06));audio.filter.frequency.setTargetAtTime(150+state.speed*9+(state.boost?400:0),t,.1);audio.gain.gain.setTargetAtTime(soundOn?(active?.045:.015):0,t,.1);}
 renderer.render(scene,camera);
}
renderer.render(scene,camera);$('loading').classList.add('hidden');requestAnimationFrame(frame);
// Read-only diagnostics for smoke checks and performance inspection.
window.__veyron={get state(){return {...state,phase,mode};},renderer,scene,camera};
