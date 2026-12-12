/** Explicit pause excludes wall-clock time without altering the mission snapshot. */
export class MissionClock{
 private started=0;
 private held:number|null=null;
 private excluded=0;
 reset(now:number){this.started=now;this.held=null;this.excluded=0}
 get paused(){return this.held!==null}
 elapsed(now:number){return Math.max(0,(this.held??now)-this.started-this.excluded)}
 pause(now:number){if(this.held===null)this.held=now}
 resume(now:number){if(this.held!==null){this.excluded+=Math.max(0,now-this.held);this.held=null}}
}
