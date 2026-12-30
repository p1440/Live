// patch21.js — Fixed slot times, projected (rolling) times omitted (Dec 29, 2026, Allen)
// Every Day-2 match shows its scheduled slot time: 8:30, 9:25, 10:20, 11:15, 12:10, 1:05 (55-min cadence).
// No warm-up buffer, no rest/break padding, no rolling "projected" time — so parents always see the plan.
// A match dragged to a custom time still shows that time; live shows start; final shows finish.
// Display only — no courts, seeds, work teams, or DB changed. To roll back: restore patch20 blob (stops patch21).
(function(){
 if(window.__p21||window.OV||location.protocol.indexOf('http')!==0)return; window.__p21=1;
 function go(){
  if(typeof estimates!=='function'||typeof psch!=='function'||typeof dayStart!=='function'){return setTimeout(go,60);}
  const slotMs=()=>(C().slotMin??55)*60000;
  // the fixed slot time for a match: day start + (stage-1) * 55 min; honors a hard fixed time; keeps a dragged time
  function slotTime(mi){
    if(mi.m&&mi.m.time)return mi.m.time;
    const slot=slotMs();
    const stg=(mi.d&&mi.d.stage!=null)?mi.d.stage:((mi.d&&mi.d.r)?mi.d.r:1);
    const base=dayStart(poolDay(mi.p))+(stg-1)*slot;
    let ft=null;try{ft=fixedTime(mi.p,mi.n);}catch(e){}
    let soft=false;try{const x=psch(mi.p,mi.n);soft=!!(x&&x.soft);}catch(e){}
    if(ft!=null&&!soft)return Math.max(base,ft);
    return base;
  }
  function calc(){
    if(memo.est)return memo.est;
    const E={};const AM=allMatches();memo.est=E;
    AM.forEach(mi=>{
      if(mi.st==='final'){E[mi.id]=mi.m.startedAt||mi.m.finishedAt;return;}
      if(mi.st==='live'){E[mi.id]=mi.m.startedAt;return;}
      E[mi.id]=slotTime(mi);
    });
    return E;
  }
  // both the "scheduled" and the "projected" time resolve to the same fixed slot, so no crossed-out dual ever shows
  window.estimates=calc;
  window.schedTimes=function(){if(memo.sch)return memo.sch;const E=calc();const R={};for(const k in E)R[k]=E[k];return memo.sch=R;};
  window.restHolds=function(mi){return[];};
  try{delete memo.est;delete memo.sch;delete memo.all;bump();render();}catch(e){}
 }
 go();
})();

(function(){if(location.protocol.indexOf('http')!==0||window.__p22load)return;window.__p22load=1;var s=document.createElement('script');s.src='patch22.js?v='+Date.now();document.body.appendChild(s)})();
