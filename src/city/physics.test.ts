import {describe,it,expect} from 'vitest';
import {collisionMove,launch,advanceBounce,blocked,cameraOrbit,clampElevation,type Collider} from './physics';
describe('arcade movement physics',()=>{
 const wall:Collider[]=[{x:2,z:0,rx:.3,rz:2,kind:'prop'}];
 it('prevents tunneling across obstacles',()=>{const r=collisionMove({x:0,z:0},5,0,wall);expect(r.hitX).toBe(true);expect(r.position.x).toBeLessThan(2);expect(blocked(r.position,wall)).toBe(false)});
 it('runs produce stronger recoil than walking',()=>{expect(launch(1,0,8,true,false).vy).toBeGreaterThan(launch(1,0,4,true,false).vy);expect(launch(1,0,8,true,false).vx).toBeLessThan(0)});
 it('rises, recoils and lands',()=>{let p={x:0,z:0},b=launch(1,0,8,true,false);let high=0;for(let i=0;i<100&&b.active;i++){const r=advanceBounce(p,b,.016,[]);p=r.position;b=r.bounce;high=Math.max(high,b.y)}expect(high).toBeGreaterThan(.5);expect(p.x).toBeLessThan(0);expect(b.active).toBe(false);expect(b.y).toBe(0)});
 it('keeps camera radius and clamps pitch',()=>{const p=cameraOrbit(Math.PI/2,.5,8);expect(Math.hypot(p.x,p.y,p.z)).toBeCloseTo(8);expect(clampElevation(5)).toBe(1.35);expect(clampElevation(-5)).toBe(-.12)});
});
