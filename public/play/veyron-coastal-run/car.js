/** Original procedural Veyron-inspired sports car. Local -Z is forward. */
export function createCar(THREE) {
  const group = new THREE.Group();
  const wheels = [], brakeLights = [], headlights = [];
  const blue = new THREE.MeshPhysicalMaterial({color:0x125c99,metalness:.82,roughness:.21,clearcoat:1,clearcoatRoughness:.12});
  const black = new THREE.MeshPhysicalMaterial({color:0x10161d,metalness:.7,roughness:.24,clearcoat:1});
  const glass = new THREE.MeshPhysicalMaterial({color:0x0b1d29,metalness:.58,roughness:.12,clearcoat:1});
  const rubber = new THREE.MeshStandardMaterial({color:0x101113,roughness:.93});
  const chrome = new THREE.MeshStandardMaterial({color:0xa9bac4,metalness:1,roughness:.18});
  const dark = new THREE.MeshStandardMaterial({color:0x06090b,roughness:.65,metalness:.2});
  const red = new THREE.MeshStandardMaterial({color:0x730805,emissive:0xff1808,emissiveIntensity:.8,roughness:.25});
  const white = new THREE.MeshStandardMaterial({color:0xcfeeff,emissive:0xb8e8ff,emissiveIntensity:2.2});
  brakeLights.push(red);
  function mesh(geo,mat,x=0,y=0,z=0,parent=group){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  function box(w,h,d,mat,x,y,z,parent=group){return mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);}
  function ellipsoid(xr,yr,zr,mat,x,y,z){const m=mesh(new THREE.SphereGeometry(1,32,20),mat,x,y,z);m.scale.set(xr,yr,zr);return m;}
  function line(points,mat,r=.014,closed=false,parent=group){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);const m=mesh(new THREE.TubeGeometry(curve,Math.max(24,points.length*8),r,8,closed),mat,0,0,0,parent);return m;}
  // Smooth longitudinal body sections, subtly squared shoulders.
  function loft(sections,mat,steps=68,segments=48){
    const params = sections.map(p=>new THREE.Vector4(...p));
    const interpolators=[0,1,2,3].map(k=>new THREE.CatmullRomCurve3(params.map(p=>new THREE.Vector3(p.getComponent(k),0,0))));
    const pos=[],uv=[],idx=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps;const [z,w,bottom,top]=interpolators.map(c=>c.getPoint(t).x);
      for(let j=0;j<=segments;j++){
        const a=j/segments*Math.PI*2;
        const s=Math.sin(a),c=Math.cos(a);
        pos.push(w*Math.sign(s)*Math.pow(Math.abs(s),.82),(top+bottom)/2+(top-bottom)/2*Math.sign(c)*Math.pow(Math.abs(c),.8),z);
        uv.push(j/segments,t);
        if(i<steps&&j<segments){let a=i*(segments+1)+j,b=a+segments+1;idx.push(a,b,a+1,b,b+1,a+1);}
      }
    }
    for(const end of [0,steps]){
      const base=end*(segments+1), center=pos.length/3;
      const values=interpolators.map(c=>c.getPoint(end/steps).x);
      pos.push(0,(values[2]+values[3])/2,values[0]);uv.push(.5,end/steps);
      for(let j=0;j<segments;j++){if(end===0)idx.push(center,base+j,base+j+1);else idx.push(center,base+j+1,base+j);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,mat);
  }
  loft([[-2.28,.67,.32,.67],[-2.1,.88,.30,.77],[-1.65,.96,.31,.82],[-1.0,.91,.33,.88],[0,.9,.32,.88],[.8,.99,.32,.87],[1.6,1.01,.33,.86],[2.16,.89,.37,.77],[2.25,.79,.43,.7]],blue);
  // Central black bonnet stripe follows the curved upper shell.
  loft([[-2.27,.32,.61,.672],[-1.95,.36,.69,.789],[-1.42,.41,.78,.849],[-.94,.47,.83,.899]],black,26,28);
  // Cabin: low, rounded glass bubble with a blue roof spine.
  loft([[-1.12,.47,.78,.85],[-.7,.61,.79,1.15],[-.25,.64,.79,1.29],[.3,.62,.8,1.27],[.78,.53,.8,1.08],[1.02,.46,.81,.9]],glass,45,36);
  loft([[-.65,.36,1.125,1.153],[-.3,.4,1.265,1.297],[.18,.39,1.263,1.297],[.48,.35,1.19,1.23]],black,22,28);
  // Windshield surrounds and pillars keep the cockpit readable in reflections.
  line([[-.47,.87,-1.1],[-.59,1.04,-.78],[-.52,1.22,-.43],[-.34,1.29,-.24],[0,1.31,-.22],[.34,1.29,-.24],[.52,1.22,-.43],[.59,1.04,-.78],[.47,.87,-1.1]],blue,.025);
  for(const side of [-1,1]){
    line([[side*.61,.9,-.62],[side*.65,1.1,-.22],[side*.62,1.12,.27],[side*.55,.97,.71]],blue,.025);
    // door outline, flush handle and mirror.
    line([[side*.91,.74,-.94],[side*.935,.47,-.83],[side*.939,.41,.61],[side*.963,.61,.91],[side*.91,.83,.62]],black,.008);
    box(.025,.025,.16,chrome,side*.926,.78,.32);
    line([[side*.64,.97,-.6],[side*.91,.96,-.65]],black,.025);
    ellipsoid(.14,.055,.095,blue,side*.99,.98,-.65);
    // Deep side intake and its distinctive polished curved surround.
    ellipsoid(.045,.22,.38,dark,side*.957,.65,.67);
    line([[side*.976,.87,.68],[side*1.012,.82,.96],[side*1.027,.65,1.08],[side*.996,.47,.97],[side*.964,.43,.6]],chrome,.022);
    for(let k=0;k<4;k++)box(.032,.017,.38,black,side*.998,.53+k*.07,.75);
    box(.055,.08,2.6,black,side*.91,.29,.02);
  }
  // Four exposed tyres with inset brake discs, machined rims and ten spokes.
  for(const x of [-.96,.96])for(const z of [-1.46,1.48]){
    const w=new THREE.Group();w.position.set(x,.38,z);group.add(w);wheels.push(w);
    const side=Math.sign(x);
    const tyre=mesh(new THREE.CylinderGeometry(.377,.377,.25,48,1),rubber,0,0,0,w);tyre.rotation.z=Math.PI/2;
    const rim=mesh(new THREE.CylinderGeometry(.292,.292,.257,40,1),dark,0,0,0,w);rim.rotation.z=Math.PI/2;
    const disc=mesh(new THREE.CylinderGeometry(.238,.238,.015,40),chrome,side*.109,0,0,w);disc.rotation.z=Math.PI/2;
    const outer=mesh(new THREE.TorusGeometry(.278,.019,8,48),chrome,side*.137,0,0,w);outer.rotation.y=Math.PI/2;
    const inner=mesh(new THREE.TorusGeometry(.322,.007,6,48),rubber,side*.13,0,0,w);inner.rotation.y=Math.PI/2;
    const hub=mesh(new THREE.CylinderGeometry(.068,.068,.025,24),chrome,side*.153,0,0,w);hub.rotation.z=Math.PI/2;
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      const spoke=box(.025,.226,.025,chrome,side*.145,Math.cos(a)*.16,Math.sin(a)*.16,w);spoke.rotation.x=a;
      for(let r=0;r<2;r++){
        const dot=mesh(new THREE.CircleGeometry(.008,6),dark,side*.119,Math.cos(a+.1)*(.16+r*.035),Math.sin(a+.1)*(.16+r*.035),w);dot.rotation.y=side*Math.PI/2;
      }
    }
    // Fixed red caliper lives outside rotating wheel group.
    box(.04,.15,.08,red,x+side*.1,.4,z-.19);
    // Raised blue wheel-arch lips.
    const pts=[];for(let k=0;k<=16;k++){let a=k/16*Math.PI;pts.push([x+side*.022,.38+Math.sin(a)*.418,z+Math.cos(a)*.418]);}
    line(pts,blue,.042);
  }
  // Horseshoe grille, dark front intakes and jewelled headlamps.
  const grille=new THREE.Shape();grille.moveTo(-.215,.39);grille.lineTo(-.215,.56);grille.quadraticCurveTo(-.2,.69,0,.69);grille.quadraticCurveTo(.2,.69,.215,.56);grille.lineTo(.215,.39);grille.quadraticCurveTo(0,.33,-.215,.39);
  const grilleMat=dark.clone();grilleMat.side=THREE.DoubleSide;
  mesh(new THREE.ShapeGeometry(grille),grilleMat,0,0,-2.295);
  line([[-.215,.39,-2.306],[-.215,.56,-2.306],[-.15,.665,-2.306],[0,.689,-2.306],[.15,.665,-2.306],[.215,.56,-2.306],[.215,.39,-2.306],[0,.36,-2.306]],chrome,.014,true);
  for(let i=-3;i<=3;i++)box(.009,.21,.01,chrome,i*.046,.5,-2.31);
  for(const side of [-1,1]){
    const intake=box(.35,.155,.035,dark,side*.53,.45,-2.17);intake.rotation.y=side*-.2;
    for(let k=0;k<3;k++)box(.29,.01,.015,chrome,side*.53,.41+k*.04,-2.195);
    const lamp=ellipsoid(.2,.054,.045,black,side*.66,.7,-2.12);
    for(let i=0;i<3;i++){
      const l=ellipsoid(.034,.025,.037,white,side*(.54+i*.09),.706,-2.16);headlights.push(l);
    }
  }
  line([[-.83,.29,-2.02],[-.63,.285,-2.24],[0,.285,-2.34],[.63,.285,-2.24],[.83,.29,-2.02]],black,.035);
  ellipsoid(.045,.023,.009,red,0,.722,-2.23);
  // Rear engine bay: cylinders, chrome inlet manifolds and ventilation slats.
  box(1.07,.035,.8,dark,0,.873,1.42);
  for(const side of [-1,1]){
    box(.18,.07,.52,chrome,side*.27,.917,1.4);
    for(let k=0;k<5;k++)box(.4,.019,.025,black,side*.47,.91,1.16+k*.1);
  }
  box(.19,.1,.45,black,0,.92,1.44);
  for(let k=0;k<7;k++)box(.13,.009,.013,chrome,0,.973,1.26+k*.055);
  // Wide active rear wing and support uprights.
  box(.045,.17,.1,black,-.58,.91,1.92);box(.045,.17,.1,black,.58,.91,1.92);
  const wing=ellipsoid(.93,.032,.17,blue,0,1.025,1.99);wing.rotation.x=-.06;
  box(1.5,.19,.06,dark,0,.56,2.232);
  for(const side of [-1,1])for(const x of [.48,.72]){
    const ring=mesh(new THREE.TorusGeometry(.074,.012,8,28),chrome,side*x,.655,2.247);
    const light=mesh(new THREE.CircleGeometry(.064,28),red,side*x,.655,2.25);
  }
  box(.39,.09,.015,chrome,0,.58,2.27);
  box(.32,.05,.018,black,0,.58,2.281);
  for(const x of [-.22,.22]){
    const tip=mesh(new THREE.TorusGeometry(.081,.015,8,24),chrome,x,.37,2.24);tip.scale.x=1.3;
    const hole=mesh(new THREE.CircleGeometry(.08,24),dark,x,.37,2.242);hole.scale.x=1.3;
  }
  box(1.48,.07,.35,black,0,.285,2.05);
  for(let k=-3;k<=3;k++)box(.025,.11,.34,black,k*.2,.29,2.09);
  // Batch rigid parts by material. Wheel groups remain separate so their axles
  // can spin without rebuilding buffers; the lamp mesh references stay usable.
  function mergeRigidParts(parent, exclude = new Set()) {
    const buckets = new Map();
    for (const child of parent.children) {
      if (!child.isMesh || exclude.has(child)) continue;
      const list = buckets.get(child.material) || [];
      list.push(child); buckets.set(child.material, list);
    }
    const p = new THREE.Vector3(), n = new THREE.Vector3();
    const normalMatrix = new THREE.Matrix3();
    for (const [mat, parts] of buckets) {
      if (parts.length < 2) continue;
      const count = parts.reduce((sum, part) => sum + (part.geometry.index?.count || part.geometry.attributes.position.count), 0);
      const positions = new Float32Array(count * 3);
      const normals = new Float32Array(count * 3);
      const uvs = new Float32Array(count * 2);
      let offset = 0;
      for (const part of parts) {
        part.updateMatrix(); normalMatrix.getNormalMatrix(part.matrix);
        const geometry = part.geometry;
        const position = geometry.attributes.position, normal = geometry.attributes.normal, uv = geometry.attributes.uv;
        const indices = geometry.index;
        const vertices = indices ? indices.count : position.count;
        for (let i = 0; i < vertices; i++) {
          const source = indices ? indices.getX(i) : i;
          p.fromBufferAttribute(position, source).applyMatrix4(part.matrix);
          n.fromBufferAttribute(normal, source).applyNormalMatrix(normalMatrix);
          p.toArray(positions, (offset + i) * 3);
          n.toArray(normals, (offset + i) * 3);
          if (uv) { uvs[(offset + i) * 2] = uv.getX(source); uvs[(offset + i) * 2 + 1] = uv.getY(source); }
        }
        offset += vertices;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geometry.computeBoundingBox(); geometry.computeBoundingSphere();
      const combined = new THREE.Mesh(geometry, mat);
      combined.castShadow = true; combined.receiveShadow = true;
      for (const part of parts) { parent.remove(part); part.geometry.dispose(); }
      parent.add(combined);
    }
  }
  for (const wheel of wheels) mergeRigidParts(wheel);
  mergeRigidParts(group, new Set(headlights));
  group.userData.name='Veyron-inspired hypercar';
  return {group,wheels,brakeLights,headlights};
}
