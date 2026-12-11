export type Point={x:number;z:number};
export type TargetId='bank'|'cloud'|'tech'|'idc';
export type Building={id:TargetId;name:string;subtitle:string;x:number;z:number;width:number;depth:number;height:number;color:string};
export const buildings:Building[]=[
{id:'bank',name:'ORBIT BANK',subtitle:'Financial district',x:-13,z:-10,width:12,depth:10,height:9,color:'#708596'},
{id:'cloud',name:'NIMBUS CLOUD',subtitle:'Cloud campus',x:13,z:-10,width:12,depth:10,height:13,color:'#5d8190'},
{id:'tech',name:'SIGNAL TECH',subtitle:'Technology park',x:13,z:12,width:12,depth:10,height:8,color:'#7c778b'},
{id:'idc',name:'NEXUS IDC',subtitle:'Data center district',x:-17,z:12,width:9,depth:10,height:7,color:'#697f78'}
];
export const spawn:Point={x:0,z:9};
export const extent=28;
export function canMove(p:Point):boolean{return Math.abs(p.x)<=extent&&Math.abs(p.z)<=extent&&!buildings.some(b=>Math.abs(p.x-b.x)<b.width/2+.45&&Math.abs(p.z-b.z)<b.depth/2+.45)}
export function move(p:Point,dx:number,dz:number):Point{const x=canMove({x:p.x+dx,z:p.z})?p.x+dx:p.x;const z=canMove({x,z:p.z+dz})?p.z+dz:p.z;return {x,z}}
export function nearest(p:Point):Building|undefined{return buildings.map(b=>({b,d:Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.width/2),Math.max(0,Math.abs(p.z-b.z)-b.depth/2))})).filter(x=>x.d<=3.8).sort((a,b)=>a.d-b.d)[0]?.b}
