import {describe,it,expect} from 'vitest';
import {buildings,canMove,move,nearest,spawn} from './world';
describe('city movement',()=>{it('starts on a walkable road',()=>expect(canMove(spawn)).toBe(true));it('blocks building interiors',()=>{for(const b of buildings)expect(canMove({x:b.x,z:b.z})).toBe(false)});it('limits city bounds',()=>expect(move({x:28,z:0},1,0).x).toBe(28));it('detects nearby target',()=>{const b=buildings[0];expect(nearest({x:b.x,z:b.z+b.depth/2+2})?.id).toBe(b.id);expect(nearest(spawn)).toBeUndefined()})});
