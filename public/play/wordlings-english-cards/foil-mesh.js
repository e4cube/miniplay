// A small deformable pouch mesh. Positions are in pouch-local 3D coordinates.
// The seal has its own vertices so peeling never stretches the printed body.
class FoilPouchMesh {
 constructor(columns=24,rows=32){
  this.columns=columns;this.rows=rows;this.vertices=[];this.indices=[];
  const surface=(seal,back)=>{
   const start=this.vertices.length;const n=seal?4:rows;
   for(let j=0;j<=n;j++)for(let i=0;i<=columns;i++){
    const u=i/columns,v=seal?.915+j/n*.085:j/n*.915,x=u*2-1,y=v*2-1;
    const edge=Math.sin(i*2.31)*.007+Math.sin(i*5.19)*.004;
    const z=(back?-1:1)*(.025+.13*Math.max(0,1-x*x)*Math.max(0,1-y*y));
    this.vertices.push({x,y:y+(seal?0:edge*(j/n)**10),z,u,v,seal,back,d:0,velocity:0});
   }
   for(let j=0;j<n;j++)for(let i=0;i<columns;i++){
    const a=start+j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;
    this.indices.push(a,b,c,b,d,c);
   }
  };
  surface(false,true);surface(true,true);surface(false,false);surface(true,false);
  this.buffer=new Float32Array(this.vertices.length*5);
  this.update(0,0,0,0,true);
 }
 update(progress,pullX=0,pullY=0,dt=1/60,reduced=false){
  progress=Math.max(0,Math.min(1,progress));dt=Math.max(0,Math.min(dt,1/30));
  for(let i=0;i<this.vertices.length;i++){
   const v=this.vertices[i],peeled=v.seal&&v.u<progress;
   const influence=Math.exp(-((v.u-progress)**2*18+(v.v-.9)**2*14));
   const target=reduced?0:Math.min(.42,Math.abs(pullX)*.35)*influence;
   // Damped spring displacement, clamped timestep and travel prevent instability.
   if(reduced){v.d=0;v.velocity=0}else{v.velocity+=(target-v.d)*100*dt;v.velocity*=Math.exp(-12*dt);v.d=Math.max(-.1,Math.min(.45,v.d+v.velocity*dt))}
   const peel=peeled?(progress-v.u)/Math.max(progress,.001):0;
   const curl=peel*Math.PI*.8;
   const wrinkle=Math.sin(v.u*43+v.v*19)*.009*(1-v.x*v.x);
   const at=i*5;
   this.buffer[at]=v.x+(peeled?Math.sin(curl)*.22:0);
   this.buffer[at+1]=v.y+(peeled?peel*.32:0)+(reduced?0:pullY*.035*influence);
   this.buffer[at+2]=v.z+wrinkle+v.d+(peeled?(1-Math.cos(curl))*.48:0);
   this.buffer[at+3]=v.u;this.buffer[at+4]=v.v;
  }
  return this.buffer;
 }
}
if(typeof module!=='undefined')module.exports={FoilPouchMesh};
