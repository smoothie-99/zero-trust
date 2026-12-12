export type CitySound='impact'|'land'|'jump';
export function soundSpec(event:CitySound){return event==='impact'?{from:320,to:85,duration:.16}:event==='jump'?{from:240,to:460,duration:.1}:{from:120,to:65,duration:.09}}
export class CityAudio{
 private context:AudioContext|null=null;
 unlock(){try{this.context??=new AudioContext();if(this.context.state==='suspended')void this.context.resume().catch(()=>{})}catch{}}
 play(event:CitySound){const ctx=this.context;if(!ctx||ctx.state!=='running')return;try{const spec=soundSpec(event),now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(spec.from,now);o.frequency.exponentialRampToValueAtTime(spec.to,now+spec.duration);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.055,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+spec.duration);o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+spec.duration)}catch{}}
 close(){const ctx=this.context;this.context=null;if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{})}
}
export function canInteract(airborne:boolean,recovery:number){return !airborne&&recovery<=0}
