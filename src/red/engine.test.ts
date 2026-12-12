import {describe,it,expect} from 'vitest';
import {start,request,verify,loginDemo,logout,tick,command,score} from './engine';
import {company} from './companies';
import {parseRecords} from './records';
describe('isolated red missions',()=>{
 it('open world clock has no deadline',()=>{const s=tick(start('authorization',0),900000);expect(s.phase).toBe('running');expect(s.elapsed).toBe(900000)});
 it('starts with only scope and denies guest documents',()=>{const s=start();expect(s.assets).toEqual(['domain']);expect(request(s,'/api/documents').response.status).toBe(403)});
 it('normal login does not grant proof; logout restores guest',()=>{const s=loginDemo(start());expect(request(s,'/api/documents').response.status).toBe(200);expect(s.proof).toBe(false);expect(request(logout(s),'/api/documents').response.status).toBe(403)});
 it('requires evidence then verifies authorization assessment',()=>{let s=start();expect(verify(s,'policy-conflict').proof).toBe(false);for(const p of ['/status','/architecture','/policy','/api/documents'] as const)s=request(s,p).state;s=loginDemo(s);s=request(s,'/api/documents').state;s=verify(s,'policy-conflict');expect(s.proof).toBe(true);s=request(s,'/restricted').state;expect(s.phase).toBe('won');expect(score(s)).toBeGreaterThan(0)});
 it('cloud assessment uses actual synthetic flag',()=>{let s=start('cloud');expect(s.infra.storagePrivate).toBe(false);for(const p of ['/status','/architecture','/audit/cloud'] as const)s=request(s,p).state;expect(verify(s,'cloud-exposure').proof).toBe(true)});
 it('availability assessment returns 503 to authorized employee',()=>{let s=loginDemo(start('availability'));for(const p of ['/status','/architecture','/audit/health'] as const)s=request(s,p).state;const r=request(s,'/api/documents');expect(r.response.status).toBe(503);expect(verify(r.state,'outage').proof).toBe(true)});
 it('fails on elapsed time and repeated forbidden proof requests',()=>{expect(tick(start(),300000).phase).toBe('lost');let s=start();for(let i=0;i<5;i++)s=request(s,'/restricted').state;expect(s.phase).toBe('lost')});
 it('blocks external commands and resets state',()=>{const s=start();expect(command(s,'curl https://external.example/').state).toEqual(s);expect(start().evidence).toEqual([])});
 it('handles broken stored records',()=>{expect(parseRecords('{bad')).toEqual({best:0,plays:0,wins:0});expect(parseRecords(null).plays).toBe(0)});
});

describe('separate company scopes',()=>{it('uses distinct documentation addresses',()=>{const a=start('authorization'),b=start('cloud');expect(company(a.mission).domain).not.toBe(company(b.mission).domain);expect(command(b,'dig nimbus.example.test').out).toContain('198.51.100.40');expect(command(b,'curl https://orbit.example.test/status').state).toEqual(b)});it('returns company-specific document and resource data',()=>{const b=loginDemo(start('cloud'));expect(request(b,'/api/documents').response.body).toContain('Storage inventory');expect(request(b,'/audit/cloud').response.body).toContain('nimbus-training-assets');expect(request(b,'/').response.headers['X-Training-Environment']).toBe('NIMBUS CLOUD')});it('does not share evidence or sessions across missions',()=>{const a=request(loginDemo(start()),'/status').state;const b=start('cloud');expect(a.session.role).toBe('employee');expect(b.session.role).toBe('guest');expect(b.evidence).toEqual([])});});
