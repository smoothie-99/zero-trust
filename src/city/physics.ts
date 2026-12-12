import {buildings,extent,type Point} from './world';
export type Collider={x:number;z:number;rx:number;rz:number;kind:'building'|'prop'|'vehicle'|'pedestrian'};
export const treePositions=[[-23,-23],[-23,2],[-23,22],[23,2],[23,22],[-12,20],[-12,6],[12,-22],[0,-24]];
export const staticColliders:Collider[]=[
 ...buildings.map(b=>({x:b.x,z:b.z,rx:b.width/2,rz:b.depth/2,kind:'building' as const})),
 ...treePositions.map(([x,z])=>({x,z,rx:.24,rz:.24,kind:'prop' as const})),
 ...[-1,1].flatMap(side=>[-22,-10,5,18,25].map(z=>({x:side*5.75,z,rx:.12,rz:.12,kind:'prop' as const}))),
 ...[-1,1].flatMap(side=>[-19,7,22].map(z=>({x:side*7,z,rx:.55,rz:.55,kind:'prop' as const}))),
 ...[-3,3].map(x=>({x:-12+x,z:26,rx:1,rz:.35,kind:'prop' as const})),
 {x:-13,z:11,rx:2.2,rz:2.2,kind:'prop'}
];
export const radius=.38;
export function blocked(p:Point,colliders:Collider[]=staticColliders){return Math.abs(p.x)>extent||Math.abs(p.z)>extent||colliders.some(b=>Math.abs(p.x-b.x)<b.rx+radius&&Math.abs(p.z-b.z)<b.rz+radius)}
export function collisionMove(p:Point,dx:number,dz:number,colliders:Collider[]=staticColliders){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18));let x=p.x,z=p.z;let hitX=false,hitZ=false;for(let n=0;n<steps;n++){const nx=x+dx/steps,nz=z+dz/steps;if(!blocked({x:nx,z},colliders))x=nx;else if(dx!==0)hitX=true;if(!blocked({x,z:nz},colliders))z=nz;else if(dz!==0)hitZ=true}return {position:{x,z},hitX,hitZ}}
export type Bounce={vx:number;vz:number;y:number;vy:number;age:number;active:boolean};
export const idleBounce=():Bounce=>({vx:0,vz:0,y:0,vy:0,age:0,active:false});
export function launch(dx:number,dz:number,speed:number,hitX:boolean,hitZ:boolean):Bounce{const len=Math.hypot(dx,dz)||1;const kick=speed>=7?6.3:3.3;const nx=hitX?-Math.sign(dx):0,nz=hitZ?-Math.sign(dz):0;const n=Math.hypot(nx,nz)||1;return {vx:nx/n*kick-dx/len*.2,vz:nz/n*kick-dz/len*.2,y:0,vy:speed>=7?5.5:3.1,age:0,active:true}}
export function advanceBounce(p:Point,b:Bounce,dt:number,colliders:Collider[]=staticColliders){if(!b.active)return {position:p,bounce:b};const t=Math.min(.05,Math.max(0,dt));const r=collisionMove(p,b.vx*t,b.vz*t,colliders);const vy=b.vy-14*t,y=b.y+b.vy*t-7*t*t,age=b.age+t;const drag=Math.exp(-2.2*t);if((y<=0&&vy<0)||age>1.5)return {position:r.position,bounce:idleBounce()};return {position:r.position,bounce:{vx:r.hitX?0:b.vx*drag,vz:r.hitZ?0:b.vz*drag,y:Math.max(0,y),vy,age,active:true}}}
export function cameraOrbit(yaw:number,elevation:number,distance:number){const h=Math.cos(elevation)*distance;return {x:Math.sin(yaw)*h,y:Math.sin(elevation)*distance,z:Math.cos(yaw)*h}}
export function clampElevation(v:number){return Math.max(-.12,Math.min(1.35,v))}

export function jump(vx=0,vz=0):Bounce{return {vx,vz,y:0,vy:5.8,age:0,active:true}}
export function overlaps(p:Point,b:Collider){return Math.abs(p.x-b.x)<b.rx+radius&&Math.abs(p.z-b.z)<b.rz+radius}
export function trafficImpulse(p:Point,b:Collider):Bounce{let dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(dx)+Math.abs(dz)<.001)dx=1;const n=Math.hypot(dx,dz);const strength=b.kind==='vehicle'?7:3.3;return {vx:dx/n*strength,vz:dz/n*strength,y:0,vy:b.kind==='vehicle'?6:3.1,age:0,active:true}}
export function recoveryPose(elapsed:number,duration=.75){return Math.max(0,1-Math.max(0,elapsed)/duration)*1.25}
