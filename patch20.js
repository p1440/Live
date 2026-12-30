// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch20.js (Dec 29). Loaded by patch19.js.
//  Consolation (Gold/Silver brackets only): straight "Loser of match X" routing — no club/rematch rules.
//   • Losers are paired by the bracket's fixed time-slot: the earliest-wave (8:30) losers fill the earliest consolation
//     matches, so a team that loses first doesn't wait until the late consolation wave.
//   • Each slot shows "Loser of Round of 16 (X)" until that match ends, then the team name.
//  Display + pairing only: court, time and the whole main bracket schedule are untouched (verified).
(function(){if(window.__p20||window.OV)return;window.__p20=1;let tries=0;
 function go(){if(!(typeof window.consPairs==='function'&&typeof window.refLabel==='function'&&typeof bracketDefs==='function'&&typeof pool==='function'&&typeof mid==='function'&&typeof result==='function'&&typeof refTeam==='function')){if(++tries<300)setTimeout(go,150);return}
  // order a bracket's first-round feeders (play-ins + Round of 16) by their fixed time-slot, then match number
  const feedOrder=par=>{const thru=2;const fs=bracketDefs(par).filter(d=>d.br<=thru);
    return fs.map(d=>({st:(d.stage!=null?d.stage:(d.slot!=null?d.slot:d.br)),n:d.n,lab:d.lab})).sort((a,b)=>(a.st-b.st)||(a.n-b.n))};
  const isCons=p=>{const par=p&&p.of&&pool(p.of);return !!(par&&p.format==='cons'&&par.format==='bracket')};
  // pairing: loser of match X vs loser of match Y, earliest-wave first, no club/rematch swapping
  window.consPairs=(function(o){return function(p){try{if(isCons(p)){const par=pool(p.of);const ord=feedOrder(par);
      const rs=ord.map(x=>result(par,x.n));if(!rs.every(Boolean))return null;
      const L=ord.map((x,i)=>rs[i].loser);const pairs=[];for(let i=0;i+1<L.length;i+=2)pairs.push([L[i],L[i+1]]);return pairs}}catch(e){}return o.apply(this,arguments)}})(window.consPairs);
  // label: before the feeding match is final show "Loser of Round of 16 (X)"; after, the team name
  window.refLabel=(function(o){return function(p,r){try{if(r&&r.cp!=null&&isCons(p)){const id=refTeam(p,r);if(id)return tname(id);
      const ord=feedOrder(pool(p.of));const x=ord[r.cp*2+(r.side||0)];if(x)return'Loser of '+x.lab}}catch(e){}return o.apply(this,arguments)}})(window.refLabel);
  try{for(const k in memo)delete memo[k]}catch(e){}
  try{bump();render()}catch(e){}}
 go()})();

(function(){if(location.protocol.indexOf('http')!==0||window.__p21load)return;window.__p21load=1;var s=document.createElement('script');s.src='patch21.js?v='+Date.now();document.body.appendChild(s)})();
