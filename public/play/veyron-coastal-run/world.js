import {sampleTrack, projectTrack} from './track.js';

// Geometry and scenery share the same continuous route as vehicle physics.
export function createWorld(T, scene) {
  const root = new T.Group(); root.name='Coastal route'; scene.add(root);
  const ribbons=[], batches=[], dummy=new T.Object3D();
  const NEAR=-100,FAR=920,STEP=4,SPAN=1008,ROWS=(FAR-NEAR)/STEP+1;
  let origin=0,lastDistance=NaN,seed=71427;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const material=(color,roughness=.8,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
  const asphalt=material('#454744',.94), concrete=material('#b9ac8b'), sand=material('#b3a279');
  const rockMat=material('#8b806d',.95), railMat=material('#b5b3a4',.36,{metalness:.75});
  const white=material('#e9e4ca'), yellow=material('#edc460');

  function noiseTexture(base,variation,size=256){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d'),data=ctx.createImageData(size,size);
    for(let i=0;i<data.data.length;i+=4){const n=(rnd()-.5)*variation;for(let c=0;c<3;c++)data.data[i+c]=base[c]+n;data.data[i+3]=255;}
    ctx.putImageData(data,0,0);const tex=new T.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
  }
  const asphaltMap=noiseTexture([94,95,91],37);
  asphalt.map=asphaltMap;asphalt.bumpMap=asphaltMap;asphalt.bumpScale=.035;
  const sandMap=noiseTexture([199,187,152],25);sand.map=sandMap;

  // Cross-section ribbons keep shoulders, ground, markings and barriers on the bend.
  // Each profile point is [lateral offset, height]. Cross-sections are four metres apart.
  function ribbon(name,profile,mat,uvScale=.25,shadows=false){
    const cols=profile.length,positions=new Float32Array(ROWS*cols*3),uv=new Float32Array(ROWS*cols*2),indices=[];
    for(let row=0;row<ROWS-1;row++)for(let c=0;c<cols-1;c++){
      const k=row*cols+c;indices.push(k,k+1,k+cols,k+1,k+cols+1,k+cols);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));geo.setIndex(indices);
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.castShadow=shadows;mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
    ribbons.push({mesh,profile,cols,positions,uv,uvScale});return mesh;
  }
  ribbon('Curved coastal terrain',[[-25,-3.2],[-18,-1.4],[-12,-.22],[12,-.22],[25,-.28],[70,-.5],[120,-1]],sand,.08);
  ribbon('Curved road shoulders',[[-10.2,-.04],[10.2,-.04]],concrete);
  ribbon('Curved asphalt',[[-8,.02],[8,.02]],asphalt);
  for(const x of [-7.7,7.7])ribbon('White road edge',[[x-.06,.034],[x+.06,.034]],white);
  for(const x of [-.11,.11])ribbon('Double centre line',[[x-.045,.036],[x+.045,.036]],yellow);
  for(const x of [-9.3,9.3])for(const y of [.39,.72]){
    ribbon('Curved steel guardrail',[[x-.07,y-.09],[x-.07,y+.09],[x+.07,y+.09],[x+.07,y-.09],[x-.07,y-.09]],railMat,.4,true);
  }

  function instances(name,geo,mat,entries,shadows=false){
    const mesh=new T.InstancedMesh(geo,mat,entries.length);mesh.name=name;mesh.castShadow=shadows;mesh.receiveShadow=true;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);batches.push({mesh,entries});return mesh;
  }
  const stripes=[],posts=[],reflectors=[],kerbRed=[],kerbWhite=[];
  for(let d=0;d<SPAN;d+=12)for(const offset of [-3.85,3.85])stripes.push({d,offset,y:.04});
  instances('Lane dashes',new T.BoxGeometry(.12,.012,4.5),white,stripes);
  for(let d=0;d<SPAN;d+=7)for(const offset of [-9.3,9.3]){
    posts.push({d,offset,y:.38});if(d%28===0)reflectors.push({d,offset:offset+Math.sign(-offset)*.1,y:.77});
  }
  instances('Guardrail posts',new T.BoxGeometry(.1,.8,.12),railMat,posts,true);
  instances('Guardrail reflectors',new T.BoxGeometry(.035,.1,.22),material('#ffd8a6',.4,{emissive:'#f99443',emissiveIntensity:.3}),reflectors);
  for(let d=0;d<SPAN;d+=4)for(const offset of [-8.3,8.3]){
    const entry={d,offset,y:.02,kind:'kerb'};(d%8===0?kerbRed:kerbWhite).push(entry);
  }
  const kerbGeo=new T.BoxGeometry(.62,.09,3.99);
  instances('Red corner kerbs',kerbGeo,material('#b53d2e'),kerbRed);
  instances('White corner kerbs',kerbGeo,white,kerbWhite);

  // Animated sea underlies the complete winding coast; the land ribbon masks its right side.
  const oceanMat=new T.ShaderMaterial({uniforms:{time:{value:0},sunDirection:{value:new T.Vector3(-.58,.16,-.8).normalize()},deep:{value:new T.Color('#285a64')},horizon:{value:new T.Color('#90aeb0')}},
    vertexShader:`varying vec3 vWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform float time;uniform vec3 sunDirection;uniform vec3 deep;uniform vec3 horizon;varying vec3 vWorld;
    void main(){vec2 p=vWorld.xz;float a=sin(p.x*.28+p.y*.18+time*.7);float b=sin(p.x*.64-p.y*.37+time*.9);float c=sin(p.x*1.7+p.y*.6-time*1.1);
    vec3 n=normalize(vec3((a+b*.3)*.13,1.,(b+c*.16)*.09));vec3 view=normalize(cameraPosition-vWorld);float fres=pow(1.-max(dot(view,n),0.),3.);vec3 col=mix(deep,horizon,fres*.65);
    vec3 light=normalize(sunDirection),halfv=normalize(view+light);float shine=pow(max(dot(n,halfv),0.),140.);col+=vec3(1.,.56,.22)*shine*1.5;
    float foam=pow(max(0.,sin(p.y*.9+sin(p.x*.09)*4.+time*.3)),22.);col+=vec3(.14,.19,.16)*foam*.12;float fog=1.-exp(-length(cameraPosition-vWorld)*.0009);col=mix(col,vec3(.67,.65,.55),fog*.7);gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  const ocean=new T.Mesh(new T.PlaneGeometry(3000,3000),oceanMat);ocean.name='Open sea';ocean.rotation.x=-Math.PI/2;ocean.position.set(-400,-2.8,-400);root.add(ocean);
  const rockGeo=new T.IcosahedronGeometry(1,1),pos=rockGeo.attributes.position;
  for(let i=0;i<pos.count;i++){const n=.85+rnd()*.3;pos.setXYZ(i,pos.getX(i)*n,pos.getY(i)*n,pos.getZ(i)*n);}rockGeo.computeVertexNormals();
  const shoreRocks=[],highRocks=[];
  for(let i=0;i<84;i++){
    shoreRocks.push({d:i*12,offset:-16-rnd()*7,y:-2+rnd(),sx:3+rnd()*4,sy:2+rnd()*2,sz:4+rnd()*4,ry:rnd()*6,kind:'shore'});
    highRocks.push({d:i*12,offset:22+rnd()*28,y:1+rnd()*3,sx:5+rnd()*9,sy:3+rnd()*11,sz:5+rnd()*10,ry:rnd()*6,kind:'cliff'});
  }
  instances('Coastline rocks',rockGeo,rockMat,shoreRocks,true);
  instances('Rocky pass cliffs',rockGeo,rockMat,highRocks,true);
  const mountainColors=['#827f70','#8f9185','#abb1a5'];
  for(let layer=0;layer<3;layer++){
    const entries=[];
    for(let i=0;i<18;i++)entries.push({d:i*56,offset:105+layer*85+rnd()*45,y:12+layer*3,sx:55+rnd()*40,sy:34+rnd()*65-layer*6,sz:55+rnd()*40,ry:rnd()*6,kind:'mountain'});
    instances('Distant coastal range '+layer,rockGeo,material(mountainColors[layer]),entries);
  }
  // Islands sit far offshore, with a slow route-relative shift.
  const islands=[];for(let i=0;i<8;i++)islands.push({d:i*126,offset:-400-rnd()*400,y:-9,sx:90+rnd()*70,sy:24+rnd()*20,sz:75+rnd()*40,ry:rnd()*6});
  instances('Offshore islands',rockGeo,material('#8d9b94'),islands);

  const leafPositions=[],leafIndices=[];
  for(let i=0;i<=12;i++){
    const t=i/12,w=Math.sin(Math.PI*t)*.42,y=Math.sin(t*Math.PI*.85)*1.1-t*.7;
    leafPositions.push(-w,y,t*4.2,w,y,t*4.2);if(i<12){const k=i*2;leafIndices.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute(leafPositions,3));leafGeo.setIndex(leafIndices);leafGeo.computeVertexNormals();
  const trunks=[],leaves=[];
  for(let i=0;i<48;i++){
    const offset=(i%3===0?-13.1:14.5)+(rnd()-.5)*1.5,d=i*21,h=6+rnd()*3,lean=(rnd()-.5)*.12;
    trunks.push({d,offset,y:h/2-.15,sy:h,rz:lean,kind:'palm'});
    for(let n=0;n<9;n++)leaves.push({d,offset:offset-Math.sin(lean)*h*.5,y:h-.2,ry:n*Math.PI*2/9+rnd()*.2,rx:(rnd()-.5)*.25,sx:.8+rnd()*.25,sy:1,sz:.85+rnd()*.2,kind:'palm'});
  }
  const trunkMat=material('#75644b');trunkMat.map=noiseTexture([151,130,94],55);trunkMat.map.repeat.set(2,22);
  instances('Palm trunks',new T.CylinderGeometry(.12,.24,1,7),trunkMat,trunks,true);
  instances('Palm crowns',leafGeo,material('#435c38',.85,{side:T.DoubleSide}),leaves,true);
  const grasses=[];
  for(let i=0;i<160;i++)grasses.push({d:rnd()*SPAN,offset:11+rnd()*12,y:.2,sx:.5+rnd(),sy:.4+rnd()*.5,sz:.5+rnd(),ry:rnd()*6});
  instances('Coastal grasses',new T.ConeGeometry(.45,1.3,5),material('#7d8050'),grasses);

  const poles=[],arms=[],lamps=[];
  for(let d=0;d<SPAN;d+=84){poles.push({d,offset:10.4,y:4.4});arms.push({d,offset:9.4,y:8.8});lamps.push({d,offset:8.45,y:8.72});}
  instances('Lamp poles',new T.CylinderGeometry(.055,.085,8.8,6),railMat,poles,true);
  instances('Lamp arms',new T.BoxGeometry(2.1,.085,.085),railMat,arms,true);
  instances('Warm LED lamps',new T.BoxGeometry(.65,.09,.24),material('#fff0c3',.2,{emissive:'#ffdb98',emissiveIntensity:2.5}),lamps);

  // Arrows point into the bend; boards stand on the outside of each corner.
  const chevronCanvas=document.createElement('canvas');chevronCanvas.width=256;chevronCanvas.height=128;
  const cc=chevronCanvas.getContext('2d');cc.fillStyle='#eac34f';cc.fillRect(0,0,256,128);cc.fillStyle='#24251f';
  for(const x of [15,100,185]){cc.beginPath();cc.moveTo(x,12);cc.lineTo(x+34,12);cc.lineTo(x+72,64);cc.lineTo(x+34,116);cc.lineTo(x,116);cc.lineTo(x+38,64);cc.closePath();cc.fill();}
  const chevronTex=new T.CanvasTexture(chevronCanvas);chevronTex.colorSpace=T.SRGBColorSpace;
  const boards=[],boardPosts=[];
  for(let d=20;d<SPAN;d+=28){boards.push({d,offset:10.8,y:2,kind:'chevronRight'});boardPosts.push({d,offset:10.8,y:1,kind:'chevronPost'});}
  const boardGeo=new T.PlaneGeometry(2.5,1.25),leftBoardGeo=boardGeo.clone(),boardMat=material('#ffffff',.7,{map:chevronTex,side:T.DoubleSide});
  const leftUv=leftBoardGeo.attributes.uv;for(let i=0;i<leftUv.count;i++)leftUv.setX(i,1-leftUv.getX(i));
  instances('Right corner chevrons',boardGeo,boardMat,boards);
  instances('Left corner chevrons',leftBoardGeo,boardMat,boards.map(e=>({...e,kind:'chevronLeft'})));
  instances('Chevron posts',new T.CylinderGeometry(.065,.065,2,6),railMat,boardPosts,true);
  const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=240;
  const sc=signCanvas.getContext('2d');sc.fillStyle='#2a6158';sc.fillRect(0,0,512,240);sc.strokeStyle='#e9ede0';sc.lineWidth=7;sc.strokeRect(12,12,488,216);sc.fillStyle='#f7f5df';sc.font='bold 50px sans-serif';sc.textAlign='center';sc.fillText('COAST HIGHWAY',256,94);sc.font='30px sans-serif';sc.fillText('WINDING ROAD AHEAD',256,158);sc.font='22px sans-serif';sc.fillText('01    /    SUNSET ROUTE',256,203);
  const signTex=new T.CanvasTexture(signCanvas);signTex.colorSpace=T.SRGBColorSpace;
  instances('Coastal route signs',new T.BoxGeometry(4.7,2.2,.14),material('#ffffff',.75,{map:signTex}),[{d:44,offset:13.1,y:4.3}]);
  instances('Route sign posts',new T.CylinderGeometry(.07,.07,4.4,6),railMat,[{d:44,offset:11.5,y:2.2},{d:44,offset:14.7,y:2.2}],true);

  const rowPoints=Array.from({length:ROWS},()=>({x:0,z:0,sin:0,cos:1}));
  function update(distance,time){
    oceanMat.uniforms.time.value=time;
    if(distance===lastDistance)return;
    origin=distance;lastDistance=distance;
    oceanMat.uniforms.sunDirection.value.set(-.58,.16,-.8).normalize().applyAxisAngle(new T.Vector3(0,1,0),sampleTrack(distance).heading);
    const cache=new Map();
    function routeAt(d){
      let p=cache.get(d);if(!p){const point=projectTrack(d,0,origin),s=sampleTrack(d);p={...point,sin:Math.sin(point.heading),cos:Math.cos(point.heading),curvature:s.curvature,section:s.section};cache.set(d,p);}return p;
    }
    for(let row=0;row<ROWS;row++){const p=routeAt(origin+NEAR+row*STEP);Object.assign(rowPoints[row],p);}
    for(const r of ribbons){
      for(let row=0;row<ROWS;row++){
        const p=rowPoints[row];
        for(let col=0;col<r.cols;col++){
          const [offset,y]=r.profile[col],vertex=row*r.cols+col,k=vertex*3;
          r.positions[k]=p.x+offset*p.cos;r.positions[k+1]=y;r.positions[k+2]=p.z+offset*p.sin;
          r.uv[vertex*2]=offset*r.uvScale;r.uv[vertex*2+1]=(origin+NEAR+row*STEP)*r.uvScale;
        }
      }
      r.mesh.geometry.attributes.position.needsUpdate=true;r.mesh.geometry.attributes.uv.needsUpdate=true;
      r.mesh.geometry.computeVertexNormals();
    }
    for(const {mesh,entries} of batches){
      for(let i=0;i<entries.length;i++){
        const e=entries[i],d=e.d+Math.ceil((origin+NEAR-e.d)/SPAN)*SPAN,p=routeAt(d);
        let offset=e.offset,sx=e.sx??1,sy=e.sy??1,sz=e.sz??1,y=e.y;
        const section=String(p.section?.id||'')+' '+String(p.section?.name||'');
        const rocky=/rock|pass|cliff|canyon|峡|岩|山/i.test(section);
        const palm=/palm|grove|棕|椰/i.test(section);
        if(e.kind==='cliff'){const factor=rocky?1.25:palm?.45:.65;sx*=factor;sy*=factor;sz*=factor;offset=Math.max(offset,14+1.22*Math.max(sx,sz));}
        if(e.kind==='shore')offset=-Math.max(-offset,12+1.22*Math.max(sx,sz));
        if(e.kind==='mountain')offset=Math.max(offset,35+1.3*Math.max(sx,sz));
        if(e.kind==='palm'&&rocky){sx=sy=sz=0;}
        if(e.kind==='kerb'&&Math.abs(p.curvature)<.0017)sx=sy=sz=0;
        if(e.kind?.startsWith('chevron')){
          offset=-Math.sign(p.curvature||1)*10.8;
          if(Math.abs(p.curvature)<.002||(e.kind==='chevronRight'&&p.curvature<0)||(e.kind==='chevronLeft'&&p.curvature>0))sx=sy=sz=0;
        }
        dummy.position.set(p.x+offset*p.cos,y,p.z+offset*p.sin);
        dummy.rotation.set(e.rx||0,-p.heading+(e.ry||0),e.rz||0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
  update(0,0);
  return {update,project:(ahead,offset=0)=>projectTrack(origin+ahead,offset,origin),root};
}
