import {describe,it,expect} from 'vitest';
import {loopPosition} from './StreetLife';
describe('ambient loop',()=>{it('wraps both directions within street boundaries',()=>{for(const v of [-4,4])for(let t=0;t<100;t++)expect(Math.abs(loopPosition(t,v,13))).toBeLessThanOrEqual(27)})});
