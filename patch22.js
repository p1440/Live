// patch22.js — Seeded consolation pairings (Dec 29, 2026, Allen)
// Gold/Silver (18-team): 9v18, 10v17, 11v16, 12v15, 13v14. 14U (12-team): 5v11, 6v12, 7v9, 8v10.
// Pre-filled by the team currently in each seed slot (shown by name now). Hand-swap upsets/forfeits.
// Replaces patch20's "loser of match X" pairing. Display/pairing only. Roll back: restore patch21 blob (stops patch22).
(function(){
 if(window.__p22||window.OV||location.protocol.indexOf('http')!==0)return; window.__p22=1;
 function go(){
  if(typeof consPairs!=='function'||typeof pool!=='function'||typeof psize!=='function'||typeof slotTeam!=='function'){return setTimeout(go,60);}
  const FOLD18=[[9,18],[10,17],[11,16],[12,15],[13,14]];
  const FOLD12=[[5,11],[6,12],[7,9],[8,10]];
  const isCons=p=>{const par=p&&p.of&&pool(p.of);return !!(par&&p.format==='cons'&&par.format==='bracket')};
  window.consPairs=(function(o){return function(p){
    try{ if(isCons(p)){ const par=pool(p.of);const n=psize(par);
        const fold=n>=18?FOLD18:(n>=12?FOLD12:null);
        if(fold)return fold.map(([a,b])=>[slotTeam(par,a-1),slotTeam(par,b-1)]);
    } }catch(e){}
    return o.apply(this,arguments);
  }})(consPairs);
  try{for(const k in memo)delete memo[k]}catch(e){}
  try{bump();render()}catch(e){}
 }
 go();
})();
