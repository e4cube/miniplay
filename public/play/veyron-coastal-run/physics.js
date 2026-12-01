export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function newState(){return {speed:0,x:2.1,steer:0,heading:0,distance:0,elapsed:0,nitro:100,boost:false,boostLocked:false,braking:false,hit:0,maxSpeed:0,offroad:false,grip:1,turnDemand:0};}
/** Road-relative arcade vehicle. Positive heading/curvature steer toward road-right. */
export function step(s,input,dt,curvature=0){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.05);
 if(dt===0)return s;
 curvature=Number.isFinite(curvature)?curvature:0;
 s.elapsed+=dt; s.hit=Math.max(0,s.hit-dt);
 const throttle=!!input.up, brake=!!(input.down||input.handbrake);
 if(!input.boost)s.boostLocked=false;
 if(s.nitro<=1&&input.boost)s.boostLocked=true;
 s.boost=!!(input.boost&&!s.boostLocked&&throttle&&s.nitro>1&&s.speed>12&&!brake);
 s.braking=brake;
 s.nitro=clamp(s.nitro+(s.boost?-24:7)*dt,0,100);
 let accel=throttle?(s.boost?20:13.8)*(1-s.speed/(s.boost?122:113)): -1.7-s.speed*.018;
 if(brake)accel=-30-(input.handbrake?16:0);
 // Let boost speed bleed off smoothly instead of snapping down when Shift is released.
 if(!s.boost&&s.speed>113)accel=Math.min(accel,-4);
 s.speed=clamp(s.speed+accel*dt,0,122);
 const target=(input.left?-1:0)+(input.right?1:0);
 s.steer+=(target-s.steer)*Math.min(1,dt*7);
 // At higher speeds the tyre grip budget limits yaw, producing predictable understeer.
 const lateralGrip=input.handbrake?11:16;
 const maxYawRate=Math.min(s.speed*.016,lateralGrip/Math.max(s.speed,8));
 const forwardSpeed=s.speed*Math.cos(s.heading);
 const roadYawRate=curvature*forwardSpeed;
 const yawRate=s.steer*maxYawRate;
 s.heading=clamp(s.heading+(yawRate-roadYawRate-s.heading*3.5)*dt,-.38,.38);
 s.x+=s.speed*Math.sin(s.heading)*dt;
 s.turnDemand=Math.abs(curvature)*s.speed*s.speed/lateralGrip;
 s.grip=clamp(1/Math.max(1,s.turnDemand),0,1);
 s.offroad=Math.abs(s.x)>6.95;
 if(s.offroad)s.speed=Math.max(0,s.speed-8*dt);
 if(Math.abs(s.x)>7.65){s.x=clamp(s.x,-7.65,7.65);s.speed=Math.max(0,s.speed-30*dt);}
 s.distance+=s.speed*Math.max(.7,Math.cos(s.heading))*dt;
 s.maxSpeed=Math.max(s.maxSpeed,s.speed*3.6);
 return s;
}
