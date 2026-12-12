import {company} from './companies';
import type {MissionId} from './missions';
// Synthetic portal data only. No network, real credentials or browser cookies.
export type Role='guest'|'employee';
export type Session={role:Role;displayName:string;id:string|null};
export const guest=():Session=>({role:'guest',displayName:'Guest',id:null});
export const demoEmployee=(mission:MissionId='authorization'):Session=>({role:'employee',displayName:'Training Employee',id:company(mission).name.split(' ')[0]+'-DEMO-SESSION'});
export const documents=[{id:'handbook',title:'Employee handbook',classification:'internal',summary:'Synthetic onboarding information.'},{id:'schedule',title:'Maintenance schedule',classification:'internal',summary:'Synthetic maintenance calendar.'}] as const;
export const portalSource={
html:'<main id="portal">\n  <h1>ORBIT Corporate Portal</h1>\n  <nav aria-label="Corporate services"></nav>\n  <section id="documents"></section>\n</main>',
javascript:'// Illustrative source of the fictional portal\nconst services = ["status", "profile", "documents"];\n// The server must enforce authorization independently of UI visibility.',
};
export function profile(session:Session){return {displayName:session.displayName,role:session.role,authenticated:session.role!=='guest'}}
export function documentResponse(session:Session,mission:MissionId='authorization'){return session.role==='employee'?{status:200,body:JSON.stringify({documents:company(mission).documents},null,2)}:{status:403,body:JSON.stringify({error:'FORBIDDEN',message:'Employee role required'},null,2)}}
