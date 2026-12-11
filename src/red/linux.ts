// Fixed fictional filesystem. No OS access, shell evaluation, or network.
export type FileEntry={path:string;kind:'dir'|'file';owner:string;group:string;mode:number;content:string};
export type Linux={cwd:string;connected:boolean;files:FileEntry[];evidence:string[]};
export const createLinux=():Linux=>({cwd:'/home/analyst',connected:false,evidence:[],files:[
{path:'/',kind:'dir',owner:'root',group:'root',mode:0o755,content:''},
{path:'/home',kind:'dir',owner:'root',group:'root',mode:0o755,content:''},
{path:'/home/analyst',kind:'dir',owner:'analyst',group:'analyst',mode:0o755,content:''},
{path:'/home/analyst/README.txt',kind:'file',owner:'analyst',group:'analyst',mode:0o644,content:'Approved audit scope: /srv/training. Compare policy and file access.'},
{path:'/srv',kind:'dir',owner:'root',group:'root',mode:0o755,content:''},
{path:'/srv/training',kind:'dir',owner:'root',group:'ops',mode:0o755,content:''},
{path:'/srv/training/policy.txt',kind:'file',owner:'root',group:'ops',mode:0o644,content:'Policy: operations-note.txt must be readable only by owner and ops group (0640).'},
{path:'/srv/training/operations-note.txt',kind:'file',owner:'root',group:'ops',mode:0o644,content:'SYNTHETIC OPERATIONS NOTE: DEMO-ONLY. No real credentials or records.'},
{path:'/srv/training/private.txt',kind:'file',owner:'root',group:'ops',mode:0o640,content:'Synthetic restricted control file.'}
]});
export function resolvePath(cwd:string,value:string):string{const parts:string[]=[];for(const p of (value.startsWith('/')?value:cwd+'/'+value).split('/')){if(p==='..')parts.pop();else if(p&&p!=='.')parts.push(p)}return '/'+parts.join('/')}
export function readable(f:FileEntry){const shift=f.owner==='analyst'?6:f.group==='analyst'?3:0;return !!((f.mode>>shift)&4)}
function modeText(f:FileEntry){return (f.kind==='dir'?'d':'-')+[6,3,0].map(s=>[4,2,1].map((b,i)=>(f.mode>>s)&b?'rwx'[i]:'-').join('')).join('')}
export function linuxCommand(s:Linux,raw:string):{state:Linux;out:string}{
 const cmd=raw.trim();const result=(out:string,state=s)=>({out,state});const ev=(key:string)=>({...s,evidence:[...new Set([...s.evidence,key])]});
 if(cmd==='connect')return result('Connected to approved fictional audit console.',{...s,connected:true});
 if(cmd==='disconnect')return result('Disconnected.',{...s,connected:false});
 if(cmd==='help')return result('connect | disconnect | pwd | whoami | id | hostname | ls [-l] [path] | cd [path] | cat [path] | stat [path] | clear');
 if(!s.connected)return result('Connect to the provided audit console first.');
 if(cmd==='pwd')return result(s.cwd);if(cmd==='whoami')return result('analyst');if(cmd==='id')return result('uid=1001(analyst) gid=1001(analyst) groups=1001(analyst)');if(cmd==='hostname')return result('nexus-audit-01');if(cmd==='clear')return result('');
 const match=/^(ls|cd|cat|stat)(?: (-l))?(?: ([a-zA-Z0-9_./-]+))?$/.exec(cmd);
 if(!match)return result('Unsupported read-only training command.');
 const [,verb,flag,arg]=match;if(flag&&verb!=='ls')return result('Unsupported option.');
 const path=resolvePath(s.cwd,arg??(verb==='cd'?'/home/analyst':'.'));const file=s.files.find(f=>f.path===path);
 if(!file)return result('No such file or directory: '+path);
 if(verb==='cd')return file.kind==='dir'&&readable(file)?result('',{...s,cwd:path}):result('Permission denied or not a directory');
 if(verb==='ls'){if(!readable(file))return result('Permission denied');const entries=file.kind==='dir'?s.files.filter(f=>f.path!==path&&f.path.slice(0,f.path.lastIndexOf('/'))===(path==='/'?'':path)):[file];const out=entries.map(f=>flag?modeText(f)+' '+f.owner+' '+f.group+' '+f.path.split('/').at(-1):f.path.split('/').at(-1)).join('\n');return result(out,flag&&entries.some(f=>f.path==='/srv/training/operations-note.txt')?ev('linux-mode'):s)}
 if(verb==='stat')return result('File: '+path+'\nAccess: ('+file.mode.toString(8).padStart(4,'0')+'/'+modeText(file)+')\nOwner: '+file.owner+' Group: '+file.group,path==='/srv/training/operations-note.txt'?ev('linux-mode'):s);
 if(file.kind!=='file'||!readable(file))return result('Permission denied or not a regular file');
 return result(file.content,path==='/srv/training/policy.txt'?ev('linux-policy'):path==='/srv/training/operations-note.txt'?ev('linux-read'):s)
}
