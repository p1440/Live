// patch21.js — Clean 55-min rolling cadence (Dec 29, 2026, Allen)
// Removes the warm-up buffer and the rest/break padding from the PROJECTED match times only,
// so Day 2 shows a straight 55-min rolling schedule (8:30, 9:25, 10:20, 11:15, 12:10, 1:05).
// Does NOT change courts, seeds, work teams, or the DB. pace()/tgtStart keep the warm-up buffer,
// so 'running behind' flags are unchanged. To roll back: restore patch20 blob (stops patch21 loading).
(function(){
 if(window.__p21||window.OV||location.protocol.indexOf('http')!==0)return; window.__p21=1;
 function go(){
  if(typeof estimates!=='function'||typeof psch!=='function'){return setTimeout(go,60);}
  const softT=mi=>{const x=psch(mi.p,mi.n);return!!(x&&x.soft)};
  window.estimates=function(){if(memo.est)return memo.est;const E={};const c0=C();const W=(c0.warmup??10)*60000,slot=(c0.slotMin??55)*60000;const t0=now();const d0=dayStart();
     const AM=allMatches();const byId={};AM.forEach(mi=>byId[mi.id]=mi);const TA=teamActs();memo.est=E;
     // courts a match was moved away from (or later on): the matches left there keep their planned times instead of sliding up into the gap (Dec 24)
     const left=new Set();AM.forEach(mi=>{if(!mi.m||(!mi.m.court&&!mi.m.time))return;const d=mi.d,p=mi.p,x=psch(p,d.n);const c0=d.court?+d.court:x&&x.c?+x.c:p.courts&&p.courts.length?+p.courts[d.c||0]:+p.court;if(mi.m.time||+mi.m.court!==c0)left.add(c0+'|'+poolDay(p))});
     const endOf=mi=>mi.st==='final'?mi.m.finishedAt:mi.st==='live'?Math.max(mi.m.startedAt+slot,t0+3*60000):(E[mi.id]!=null?E[mi.id]+slot:null);
     for(let pass=0;pass<4;pass++)courts().forEach(c=>{let free=d0,hp=false;
       AM.filter(mi=>mi.court===c).forEach(mi=>{
         if(mi.st==='final'){E[mi.id]=mi.m.startedAt||mi.m.finishedAt;free=mi.m.finishedAt;hp=true;return}
         if(mi.st==='live'){E[mi.id]=mi.m.startedAt;free=endOf(mi);hp=true;return}
         const ds=dayStart(poolDay(mi.p));let start=Math.max(ds,free);if(mi.m&&mi.m.time)start=Math.max(start,mi.m.time);{const ft=fixedTime(mi.p,mi.n);if(ft!=null&&!(mi.m&&mi.m.time)&&!softT(mi))start=Math.max(start,ft)}if(left.has(c+'|'+poolDay(mi.p))&&!(mi.m&&mi.m.time)){const pt=planT()[mi.id];if(pt)start=Math.max(start,pt)}
         {const bk=0;(mi.d.after||[]).forEach(id=>{const f=byId[id];const e=f&&endOf(f);if(e!=null)start=Math.max(start,e+bk)})}{const wr=mi.d.wk;if(wr&&!wr.pl&&(wr.l||wr.w)){const f=byId[mid(mi.p,wr.l||wr.w)];const e=f&&endOf(f);if(e!=null)start=Math.max(start,e)}}[mi.d.a,mi.d.b].forEach(r=>{if(r&&(r.w||r.l)){const f=byId[mid(mi.p,r.w||r.l)];const e=f&&endOf(f);if(e!=null)start=Math.max(start,e)}});[mi.d.a,mi.d.b].forEach(r=>{if(r&&r.s!=null&&!(r.s===0&&false)){const sl=(mi.p.slots||[])[r.s];if(sl&&sl.p&&!placeTeam(sl.p,sl.place))AM.forEach(x=>{if(x.p.id===sl.p){const e=endOf(x);if(e!=null)start=Math.max(start,e)}});if(sl&&sl.rank&&!rankTable(sl).complete)AM.forEach(x=>{if((sl.pools||[]).includes(x.p.id)){const e=endOf(x);if(e!=null)start=Math.max(start,e)}})}});
         [[mi.a,1],[mi.b,1],[mi.work,0]].forEach(([id,pl])=>{if(!id)return;
           const prev=(TA[id]||[]).filter(x=>x.mi.seq<mi.seq&&x.mi!==mi&&!(x.role==='work'&&!pl&&sameSplit(x.mi,mi))).pop();
           if(prev){const e=endOf(prev.mi);if(e!=null)start=Math.max(start,e)}
           });
         if(t0>ds&&t0<ds+18*36e5)start=Math.max(start,t0);E[mi.id]=start;free=start+slot})});
     return E};
  window.restHolds=function(mi){return[];};
  try{delete memo.est;delete memo.all;bump();render();}catch(e){}
 }
 go();
})();
