// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch18.js (Dec 26). Loaded by patch15.js on the score overlay page only (?overlay= / ?court=).
//  The overlay used to work out matchups, courts and times with older rules than the app (ties, consolation, set courts).
//  Now it opens the app itself in a hidden frame (public view, no polling, draws nothing) and uses its match list and times, so they always agree.
//  The overlay still reads the scores itself every few seconds and hands them to the hidden app. If the frame can't load in 15 seconds, the old way is used.
(function(){if(!window.OV||window.__p18)return;window.__p18=1;
 const own={am:window.allMatches,est:window.estimates};let W=null,ES=null,ready=false,gave=false;const t0=Date.now();let last={c:null,m:null,t:0},L=null,E=null;
 const f=document.createElement('iframe');f.name='p1440engine';f.title='';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='display:none';f.src=location.pathname+'?engine=1';document.body.appendChild(f);
 function calc(){if(!ready||!S.cfg)return false;const n=Date.now();if(L&&last.c===S.cfg&&last.m===S.matches&&n-last.t<20000)return true;
  try{ES.cfg=S.cfg;ES.matches=S.matches;W.eval('bump()');const a=W.allMatches(),e=W.estimates();L=a;E=e;last={c:S.cfg,m:S.matches,t:n};return true}catch(x){return !!L}}
 window.allMatches=function(){return calc()?L:own.am.apply(this,arguments)};
 window.estimates=function(){return calc()?E:own.est.apply(this,arguments)};
 // nothing wrong is ever shown while the app loads
 window.drawOv=(function(o){return function(){if(!ready&&!gave&&!window.__ovLocked)return;return o.apply(this,arguments)}})(drawOv);
 const show=()=>{try{bump();const el=document.getElementById('ovl');if(el)el.dataset.h='';drawOv()}catch(e){}};
 (function wait(){try{const w=f.contentWindow;if(w&&w.p1440Seeds&&typeof w.allMatches==='function'){const s=w.eval('S');if(s&&s.cfg&&S.cfg){W=w;ES=s;ready=true;gave=false;show();return}}}catch(e){}
  if(!gave&&Date.now()-t0>15000){gave=true;show()}if(Date.now()-t0<180000)setTimeout(wait,gave?2000:200)})()})();
