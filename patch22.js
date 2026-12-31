// patch22.js — Seeded consolation pairings, shown as "Loser of [match]" (Dec 29, 2026, Allen)
// Pairs by Allen's seed fold so two play-in teams never meet, but each slot shows the match whose loser fills it
// (team name once that match is final). 18-team Gold/Silver: 9v18,10v17,11v16,12v15,13v14. 14U: 5v11,6v12,7v9,8v10.
// Pairs are stored by MATCH NUMBER so they're correct even on upsets. Display/pairing only, no DB change.
// Roll back: restore patch21 blob (stops patch22 loading).
(function(){
 if(window.__p22||window.OV||location.protocol.indexOf('http')!==0)return; window.__p22=1;
 function go(){
  if(typeof consPairs!=='function'||typeof refLabel!=='function'||typeof pool!=='function'||typeof psize!=='function'||typeof result!=='function'||typeof bracketDefs!=='function'){return setTimeout(go,60);}
  // [sideA matchNo, sideB matchNo] per consolation match. 18-team: PI1=1,PI2=2,R16(1..8)=3..10. 14U: R1(1..4)=1..4,QF(1..4)=5..8.
  const FOLD18=[[4,2],[8,1],[10,3],[6,7],[5,9]]; // 9v18, 10v17, 11v16, 12v15, 13v14
  const FOLD12=[[6,4],[8,2],[7,1],[5,3]];        // 5v11, 6v12, 7v9, 8v10
  const isCons=p=>{const par=p&&p.of&&pool(p.of);return !!(par&&p.format==='cons'&&par.format==='bracket')};
  const foldFor=par=>{const n=psize(par);return n>=18?FOLD18:(n>=12?FOLD12:null)};
  const labOf=(par,n)=>{const d=bracketDefs(par).find(x=>x.n===n);return d?d.lab:'match '+n};
  window.consPairs=(function(o){return function(p){
    try{ if(isCons(p)){ const par=pool(p.of);const fold=foldFor(par);
        if(fold)return fold.map(([ma,mb])=>{const ra=result(par,ma),rb=result(par,mb);return [ra?ra.loser:null, rb?rb.loser:null];}); }
    }catch(e){}
    return o.apply(this,arguments);
  }})(consPairs);
  window.refLabel=(function(o){return function(p,r){
    try{ if(r&&r.cp!=null&&isCons(p)){ const par=pool(p.of);const fold=foldFor(par);
        if(fold){const mN=fold[r.cp][r.side||0];const rr=result(par,mN);if(rr&&rr.loser)return tname(rr.loser);return 'Loser of '+labOf(par,mN);} }
    }catch(e){}
    return o.apply(this,arguments);
  }})(refLabel);
  try{for(const k in memo)delete memo[k]}catch(e){}
  try{bump();render()}catch(e){}
 }
 go();
})();

(function(){if(location.protocol.indexOf('http')!==0||window.__p23load)return;window.__p23load=1;var s=document.createElement('script');s.src='patch23.js?v='+Date.now();document.body.appendChild(s)})();
