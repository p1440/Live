// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch18.js (Dec 26). Loaded by patch15.js on the score overlay page only (?overlay= / ?court=).
//  The overlay used to work out matchups, courts and times with older rules than the app (ties, consolation, set courts).
//  Now it opens the app itself in a hidden frame (public view, no polling, draws nothing) and uses its match list and times, so they always agree.
//  The overlay still reads the scores itself every few seconds and hands them to the hidden app. If the frame can't load in 15 seconds, the old way is used.
//  Look (Allen, Dec 26): like the public scoreboard. White card, court + division, one player per line with full name and grad year, 🏐 by the server.
(function(){if(!window.OV||window.__p18)return;window.__p18=1;
 {const st=document.createElement('style');st.textContent='#ovl .sbc{--n:4.2vw;background:rgba(255,255,255,.96);color:#0f5b73;border-radius:3.6vw;overflow:hidden;box-shadow:0 .7vw 2.4vw rgba(0,0,0,.35)}#ovl .sbh{display:flex;align-items:center;gap:2vw;padding:1.7vw 3vw;border-bottom:.35vw solid #e1e8ea;font-weight:800;font-size:4.5vw;white-space:nowrap;line-height:1.2}#ovl .sbh .p{background:#f5b335;color:#0a202c;border-radius:1.4vw;padding:.3vw 1.8vw;font-weight:900;font-size:3.7vw}#ovl .sbh .d{background:#0f5b73;color:#fff;border-radius:1.8vw;padding:.3vw 2vw;font-size:3.7vw}#ovl .sbh .s{margin-left:auto;font-size:3.7vw;color:#5c7480}#ovl .sbh .s.on{color:#d3303a}#ovl .sbh .s.on:before{content:"● "}'+
  '#ovl .sbt{display:flex;align-items:center;padding:1.5vw 3vw}#ovl .sbt+.sbt{border-top:.35vw solid #e1e8ea}#ovl .sbn{flex:1;min-width:0;overflow:hidden;font-weight:700;font-size:var(--n);line-height:1.36;white-space:nowrap}#ovl .sbn .b{display:inline-block;width:1.45em}#ovl .sbn .y{font-weight:300;opacity:.7;font-size:.86em;margin-left:.35em}#ovl .sbx{flex:none;width:9.6vw;text-align:center;font-size:4.9vw;font-weight:600;color:#5c7480;font-variant-numeric:tabular-nums}#ovl .sbx.won{font-weight:900;color:#0f5b73}#ovl .sbx.cur{width:12vw;margin:0 .8vw;font-size:7.3vw;line-height:9.6vw;font-weight:900;color:#fff;background:#0f5b73;border-radius:2.4vw}'+
  '#ovl .sbb{background:#c97a00;color:#fff;padding:1vw 3vw;font-size:3.7vw;font-weight:800;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ovl .sbb.med{background:#b42318}#ovl .sbm{padding:2vw 3vw;font-size:4vw;font-weight:700}#ovl .sbf{padding:.9vw 3vw;font-size:3.4vw;font-weight:700;color:#5c7480;border-top:.35vw solid #e1e8ea}#ovl .sbs{display:flex;align-items:center;justify-content:flex-end;gap:1.6vw;padding:0 3vw 1.5vw;font-size:3.1vw;color:#5c7480}#ovl .sbs img{height:4.4vw;max-width:26vw;object-fit:contain}#ovl .sbs .wm{font-weight:800;font-size:3.4vw;color:#0f5b73}';document.head.appendChild(st)}
 const key=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
 const yr=n=>{const v=((C()||{}).gy||{})[key(n)];return v?`<span class="y">’${String(v).padStart(2,'0')}</span>`:''};
 // "Presented by" rotation on the overlay: the event's partners, plus Athlead (Allen, Dec 26). Pool cards and brackets keep only the event's partners.
 const partners=()=>{const L=spons().filter(x=>x.img||x.name);return L.some(x=>/athlead/i.test(x.name||''))?L:[...L,{name:'Athlead',img:'athlead-logo.svg'}]};
 ["athlead-logo.svg"].forEach(u=>{new Image().src=u});
 function board(){if(!S.cfg)return'';const mi=ovPick(),o=window.OV;const L=partners(),sp=L.length?L[Math.floor(now()/10000)%L.length]:null;
  const spH=sp?`<div class="sbs"><span>Presented by</span>${sp.img?`<img src="${esc(sp.img)}" alt="${esc(sp.name||'')}" onerror="spErr(this)">`:`<span class="wm">${esc(sp.name)}</span>`}</div>`:'';
  if(!mi)return`<div class="sbc"><div class="sbh"><span class="p">p1440 LIVE</span>${o.team?'':'<span>Court '+o.court+'</span>'}</div><div class="sbm">${o.team?esc(tname(o.team))+'<br>':''}No match scheduled yet</div>${spH}</div>`;
  const m=mi.m||blankMatch(),t=tally(m),sets=m.sets||[[0,0],[0,0],[0,0]],cur=Math.min(t.cur,2),fin=mi.st==='final',live=mi.st==='live';let sv=null;try{sv=live?serverNow(m):null}catch(e){}
  const last=id=>pnames(id).map(n=>n.trim().split(/\s+/).pop()).join(' / ');
  const row=sd=>{const id=sd==='A'?mi.a:mi.b,lab=sd==='A'?mi.aL:mi.bL,k=sd==='A'?0:1;
   const n=id?pnames(id).map((x,i)=>`<div><span class="b">${sv&&!sv.unk&&sv.t===sd&&sv.i===i?'🏐':''}</span>${esc(x)}${yr(x)}</div>`).join(''):`<div><span class="b"></span>${esc(lab||'TBD')}</div>`;
   const c=[0,1,2].map(i=>{const s=sets[i]||[0,0];if(m.forfeit||mi.st==='up'||(fin?i>=t.A+t.B:i>cur))return'<span class="sbx">–</span>';if(live&&i===cur)return`<span class="sbx cur">${s[k]||0}</span>`;return`<span class="sbx${setWinner(s,i)===sd?' won':''}">${s[k]}</span>`}).join('');return`<div class="sbt"><div class="sbn">${n}</div>${c}</div>`};
  let h=`<div class="sbc"><div class="sbh"><span class="p">p1440 LIVE</span><span>Court ${mi.court}</span>${mi.p&&mi.p.div?`<span class="d">${esc(mi.p.div)}</span>`:''}<span class="s${live?' on':''}">${fin?'FINAL':live?'SET '+(cur+1):'Next ~'+fmt(estimates()[mi.id])}</span></div>`;
  const run=(m.timeouts||[]).find(x=>!x.end),md=typeof openMed==='function'?openMed(m):null,who=x=>{const id=x==='A'?mi.a:mi.b;return esc(id?last(id):x==='A'?mi.aL:mi.bL)};
  if(live&&md)h+=`<div class="sbb med">Medical timeout · ${who(md.team)}</div>`;else if(live&&run)h+=`<div class="sbb">Timeout · ${who(run.team)}</div>`;
  h+=row('A')+row('B');if(fin&&(m.forfeit||m.retired))h+=`<div class="sbf">${m.forfeit?'Forfeit: '+who(m.forfeit):'Retired (injury): '+who(m.retired.side)}</div>`;return h+spH+'</div>'}
 // long names: every name on the card gets a little smaller together, so none is cut off
 function fit(){const c=document.querySelector('#ovl .sbc');if(!c)return;let z=4.2;c.style.setProperty('--n',z+'vw');const N=[...c.querySelectorAll('.sbn')];while(z>2.6&&N.some(e=>e.scrollWidth>e.clientWidth)){z-=.1;c.style.setProperty('--n',z.toFixed(2)+'vw')}}
 window.addEventListener('resize',fit);
 const own={am:window.allMatches,est:window.estimates};let W=null,ES=null,ready=false,gave=false;const t0=Date.now();let last={c:null,m:null,t:0},L=null,E=null;
 const f=document.createElement('iframe');f.name='p1440engine';f.title='';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='display:none';f.src=location.pathname+'?engine=1';document.body.appendChild(f);
 function calc(){if(!ready||!S.cfg)return false;const n=Date.now();if(L&&last.c===S.cfg&&last.m===S.matches&&n-last.t<20000)return true;
  try{ES.cfg=S.cfg;ES.matches=S.matches;W.eval('bump()');const a=W.allMatches(),e=W.estimates();L=a;E=e;last={c:S.cfg,m:S.matches,t:n};return true}catch(x){return !!L}}
 window.allMatches=function(){return calc()?L:own.am.apply(this,arguments)};
 window.estimates=function(){return calc()?E:own.est.apply(this,arguments)};
 // nothing wrong is ever shown while the app loads
 window.drawOv=(function(o){return function(){if(!ready&&!gave&&!window.__ovLocked)return;if(window.ovHTML!==board)window.ovHTML=board;const el=document.getElementById('ovl'),b=el&&el.dataset.h;const r=o.apply(this,arguments);if(el&&el.dataset.h!==b)fit();return r}})(drawOv);
 const show=()=>{try{bump();const el=document.getElementById('ovl');if(el)el.dataset.h='';drawOv()}catch(e){}};
 (function wait(){try{const w=f.contentWindow;if(w&&w.p1440Seeds&&typeof w.allMatches==='function'){const s=w.eval('S');if(s&&s.cfg&&S.cfg){W=w;ES=s;ready=true;gave=false;show();return}}}catch(e){}
  if(!gave&&Date.now()-t0>15000){gave=true;show()}if(Date.now()-t0<180000)setTimeout(wait,gave?2000:200)})()})();
