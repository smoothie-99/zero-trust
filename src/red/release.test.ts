import {describe,it,expect} from 'vitest';
import {resolveExit} from './lifecycle';
import {start,tick,request,verify,loginDemo,runLinux} from './engine';
import {award,parseCompletion} from '../city/progress';
describe('city release regression',()=>{
 it('withdraws before deadline, arrests at deadline',()=>{const s=start();expect(resolveExit(s,299999).decision).toBe('withdraw');expect(resolveExit(s,300000).decision).toBe('arrest')});
 it('preserves a completed mission after deadline',()=>{expect(resolveExit({...start(),phase:'won'},500000).decision).toBe('complete')});
 it('cannot mutate finished mission',()=>{const s=tick(start(),300000);expect(request(s,'/status').state).toEqual(s);expect(verify(s,'policy-conflict')).toEqual(s)});
 it('awards each target once and validates old saved data',()=>{const s=award([],'idc');expect(award(s,'idc')).toBe(s);expect(parseCompletion('["bank","bank","idc","unknown"]')).toEqual(['bank','idc']);expect(parseCompletion('{')).toEqual([])});
 it('starts fresh after safe withdrawal',()=>{const s=request(start(),'/status').state;expect(resolveExit(s,1000).decision).toBe('withdraw');expect(start().evidence).toEqual([])});
 it('both cloud and availability proofs reach win',()=>{let s=start('cloud');for(const p of ['/status','/architecture','/audit/cloud'] as const)s=request(s,p).state;expect(request(verify(s,'cloud-exposure'),'/restricted').state.phase).toBe('won');s=loginDemo(start('availability'));for(const p of ['/status','/architecture','/audit/health','/api/documents'] as const)s=request(s,p).state;expect(request(verify(s,'outage'),'/restricted').state.phase).toBe('won')});
 it('Linux cannot connect before discovery or after timeout',()=>{const s=start('linux');expect(runLinux(s,'connect').state).toEqual(s);const lost=tick(request(s,'/status').state,300000);expect(runLinux(lost,'connect').state).toEqual(lost)});
});
