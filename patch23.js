// patch23.js — Keep the playoff bracket's scroll position across re-renders (Dec 31, 2026, Allen)
// The app re-renders every few seconds (polling); that rebuilt the .bwrap bracket and snapped it back to the
// left. The Courts grid already preserves its scroll; this does the same for the bracket. Zoom (S.bz) already
// persists. Only preserves while the SAME bracket is shown (view+division+round+tab); a real navigation/tab
// change still starts at the left. Display only. Roll back: restore patch22 blob (stops patch23 loading).
(function(){
 if(window.__p23||window.OV||location.protocol.indexOf('http')!==0)return; window.__p23=1;
 function go(){
  if(typeof render!=='function'||typeof S==='undefined'){return setTimeout(go,60);}
  let sig=null, sc=[0,0];
  const key=()=>[S.view,S.div,S.rnd,S.pool,S.sel,S.stab].join('|');
  window.render=(function(o){return function(){
    const k=key(), same=(k===sig);
    const w=document.querySelector('.bwrap');
    if(w&&same)sc=[w.scrollLeft,w.scrollTop];      // remember where the user scrolled to
    const r=o.apply(this,arguments);
    const w2=document.querySelector('.bwrap');
    if(w2){ if(same){w2.scrollLeft=sc[0];w2.scrollTop=sc[1];} else sc=[0,0]; }
    sig=k;
    return r;
  }})(render);
 }
 go();
})();
