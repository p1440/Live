// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch13.js (Dec 24). Loaded by patch12.js.
//  Courts grid: drag and drop (admin). Phone: press and hold a match, then drag. Computer: click and drag.
//   • Drops in 5-minute steps on any court. Zoomed out, it snaps to the closest open time (up to 25 minutes away); zoomed in, it goes exactly where you put it.
//   • Green outline = OK, red = conflict with the reason. Letting go on red (or on another match) puts the match back where it was; nothing is saved.
//   • Live and finished matches can't be moved. A move saves court + time like the match screen does, with the Undo bar.
(function(){if(window.__p13||window.OV)return;window.__p13=1;let tries=0;
 function go(){if(!(window.__p12&&window.__p6&&typeof A!=='undefined'&&typeof window.courtConflicts==='function'&&typeof planT==='function'&&typeof visCourts==='function')){if(++tries<300)setTimeout(go,150);return}
  const st=document.createElement('style');st.textContent=
   '.gm.dgok{touch-action:pan-x pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.gm.dgsrc{opacity:.35;outline:2px dashed #0d5c6e}'+
   '#dgghost{position:fixed;z-index:80;pointer-events:none;border-radius:10px;background:#0d5c6e;color:#fff;box-shadow:0 14px 34px rgba(0,0,0,.4);padding:7px 9px;font-size:12.5px;line-height:1.3;overflow:hidden;opacity:.94;left:0;top:0;width:170px;will-change:transform}#dgghost.back{transition:transform .22s ease,opacity .22s}#dgghost b{display:block;font-size:13px}'+
   '.dgdrop{position:absolute;left:2px;right:2px;border-radius:8px;border:3px solid #1d8a3a;background:rgba(47,143,58,.22);z-index:5;pointer-events:none}.dgdrop.bad{border-color:#c62828;background:rgba(198,40,40,.2)}'+
   '#dgtip{position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:81;max-width:92vw;width:max-content;background:#1d6b27;color:#fff;border-radius:14px;padding:10px 16px;font-weight:800;font-size:16px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none}#dgtip.bad{background:#b42318}#dgtip .sm{font-weight:600;font-size:13px;color:#fff;display:block;margin-top:2px}'+
   '.dghint{font-size:13px;color:var(--mut);margin:0 2px 8px}';document.head.appendChild(st);
  const M5=5*60000,PPM=2.9,COLW=196,TW=64,HOLD=380;const slot=()=>(C().slotMin??55)*60000;
  const can=()=>isAdmin()&&!(window.EVMODE&&EVMODE.kind);
  let D=null,P0=null,skipClick=0;
  const cl=o=>o?JSON.parse(JSON.stringify(o)):blankMatch();
  // court + time as if the match were saved there; fn runs against that schedule, nothing is stored
  const attempt=(id,c,t,fn)=>{const mm=S.matches,keep=memo;const m=cl(mm[id]);m.court=c;m.time=t;try{S.matches={...mm,[id]:m};memo={};return fn()}finally{S.matches=mm;memo=keep}};
  const strip=x=>String(x).replace(/<[^>]+>/g,'');
  const lab=mi=>(mi.p.div?mi.p.div+' ':'')+shortName(mi.p)+' '+(isBr(mi.p)?mi.d.lab:'M'+mi.n);
  // can the match go to court c at time t? → {ok} or {ok:false, why}
  function check(id,c,t){const k=c+'@'+t;if(D.memo[k])return D.memo[k];const r=(()=>{
      if(t<dayStart(D.day))return{ok:false,why:'Before the day starts ('+fmt(dayStart(D.day))+')'};if(t<now()-M5&&now()<dayStart(D.day)+18*36e5)return{ok:false,why:'That time has already passed'};
      const live=allMatches().find(x=>x.court===c&&x.id!==id&&x.st==='live');if(live&&t<Math.max(live.m.startedAt+slot(),now()))return{ok:false,why:'Match in progress on Ct '+c};
      return attempt(id,c,t,()=>{const E=estimates();const me=allMatches().find(x=>x.id===id);
        const hit=allMatches().find(x=>x!==me&&x.court===c&&x.st==='up'&&poolDay(x.p)===D.day&&Math.abs((D.E[x.id]||0)-t)<slot());if(hit)return{ok:false,why:'Ct '+c+' is taken: '+lab(hit)+' at '+fmt(D.E[hit.id])};
        const f=courtConflicts().map(x=>x.txt).filter(x=>!D.flags.has(x));if(f.length)return{ok:false,why:strip(f[0]).replace(/ (Move one to another court or time|Move one of the matches|Pick another work team)\./,'')};
        if(E[id]>t+60000)return{ok:false,why:'Can’t start until '+fmt(E[id])+': its teams, work team or an earlier match aren’t done',next:E[id]};
        let worst=null;allMatches().forEach(x=>{if(x===me||x.st!=='up'||poolDay(x.p)!==D.day)return;const d=E[x.id]-D.E[x.id];if(d>60000&&(!worst||d>worst.d))worst={x,d}});
        if(worst)return{ok:false,why:'Would push '+lab(worst.x)+' back to '+fmt(E[worst.x.id])};return{ok:true}})})();return D.memo[k]=r}
  // where is the finger on the grid (works at any zoom)
  function spot(x,y){const w=D.wrap,r=w.getBoundingClientRect(),z=S.gz||1;if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
    const gx=(x-r.left-w.clientLeft+w.scrollLeft)/z,gy=(y-r.top-w.clientTop+w.scrollTop)/z-D.head;const ci=Math.floor((gx-TW)/COLW);if(ci<0||ci>=D.cs.length||gx<TW)return null;return{ci,c:D.cs[ci],gy}}
  function target(){const s=spot(D.x,D.y);if(!s)return null;const raw=D.lo+(s.gy-D.grab)/PPM*60000;let t=Math.round(raw/M5)*M5;const c=s.c;
    if(c===D.c0&&Math.abs(t-D.t0)<M5)return{ci:s.ci,c,t:D.t0,same:true,ok:true};
    // finger right on top of another match = no
    const at=D.lo+s.gy/PPM*60000;const on=D.list.find(x=>x.mi.court===c&&x.mi.id!==D.id&&at>=x.a&&at<x.b);
    if(on)return{ci:s.ci,c,t,ok:false,why:on.mi.st==='live'?'Match in progress on Ct '+c:on.mi.st==='final'?'A finished match is there':'Ct '+c+' is taken: '+lab(on.mi)+' at '+fmt(on.a)};
    let r=check(D.id,c,t);if(!r.ok&&(S.gz||1)<1.2){for(let k=1;k<=5&&!r.ok;k++)for(const q of raw>t?[k,-k]:[-k,k]){const r2=check(D.id,c,t+q*M5);if(r2.ok){r=r2;t+=q*M5;break}}}
    return{ci:s.ci,c,t,...r}}
  function draw(){if(!D)return;const g=D.ghost;g.style.transform=`translate(${Math.max(4,Math.min(innerWidth-174,D.x-85))}px,${D.y-g.offsetHeight-26}px)`;
    const s=spot(D.x,D.y);const key=s?s.c+'|'+Math.round((s.gy-D.grab)/PPM/5):'out';if(key===D.key)return;D.key=key;clearTimeout(D.tm);D.tm=setTimeout(show,45)}
  function show(){if(!D)return;const T=D.T=target();let tip=document.getElementById('dgtip');if(!tip){tip=document.createElement('div');tip.id='dgtip';document.body.appendChild(tip)}
    if(D.box)D.box.remove();D.box=null;
    if(!T){tip.className='bad';tip.textContent='Let go here to cancel';return}
    tip.className=T.ok?'':'bad';tip.innerHTML=T.same?`Ct ${T.c} · ${fmt(T.t)}<span class="sm">Where it is now</span>`:`Ct ${T.c} · ${fmt(T.t)} ${T.ok?'✓':'✕'}${T.ok?'':`<span class="sm">${esc(T.why)}. It will go back.</span>`}`;
    const col=D.wrap.querySelectorAll('.gcol')[T.ci];if(col){const b=D.box=document.createElement('div');b.className='dgdrop'+(T.ok?'':' bad');b.style.top=((T.t-D.lo)/60000*PPM+1)+'px';b.style.height=(slot()/60000*PPM-2)+'px';col.appendChild(b)}}
  function edge(){if(!D)return;const r=D.wrap.getBoundingClientRect();const v=(p,a,b)=>p<a+44?-Math.ceil((a+44-p)/5):p>b-44?Math.ceil((p-b+44)/5):0;const top=Math.max(r.top,D.hb)+D.head*(S.gz||1),bot=Math.min(r.bottom,innerHeight);
    const dx=v(D.x,r.left,Math.min(r.right,innerWidth)),dy=v(D.y,top,bot);if(dx||dy){D.wrap.scrollLeft+=dx;D.wrap.scrollTop+=dy;draw()}D.raf=requestAnimationFrame(edge)}
  function start(el,x,y,touch){const id=el.dataset.id,mi=findMatch(id);if(!mi||mi.st!=='up'||!can())return false;const wrap=el.closest('.gwrap');if(!wrap)return false;
    const E={...estimates()};const grid=wrap.querySelector('.ggrid'),hd=wrap.querySelector('.ghead');const Ht=parseFloat(wrap.querySelector('.gcol').style.height);const q=hd.getBoundingClientRect().height/grid.getBoundingClientRect().height;
    const day=poolDay(mi.p),t0=E[id];const lo=t0-(parseFloat(el.style.top)-1)/PPM*60000;
    const list=allMatches().filter(m=>poolDay(m.p)===day).map(m=>{const a=m.st==='up'?E[m.id]:m.m.startedAt;return{mi:m,a,b:m.st==='final'?m.m.finishedAt:m.st==='live'?Math.max(a+slot(),now()):a+slot()}});
    D={id,mi,wrap,cs:visCourts(),head:q/(1-q)*Ht,lo:Math.round(lo/60000)*60000,day,c0:mi.court,t0,E,list,memo:{},flags:new Set(courtConflicts().map(f=>f.txt)),x,y,src:el,touch,key:null};
    D.hb=Math.max(0,...[...document.querySelectorAll('header,#nav')].map(e=>{const p=getComputedStyle(e).position,q=e.getBoundingClientRect();return(p==='sticky'||p==='fixed')&&q.top<=60?q.bottom:0}));
    const s=spot(x,y);D.grab=s?s.gy-(parseFloat(el.style.top)-1):0;
    el.classList.add('dgsrc');const g=D.ghost=document.createElement('div');g.id='dgghost';const nm=v=>esc(sur(v));g.innerHTML=`<b>${esc(lab(mi))}</b>${mi.a?nm(tname(mi.a)):esc(mi.aL)} v ${mi.b?nm(tname(mi.b)):esc(mi.bL)}`;document.body.appendChild(g);
    try{if(navigator.vibrate)navigator.vibrate(15)}catch(e){}draw();D.raf=requestAnimationFrame(edge);return true}
  function end(drop){if(!D)return;clearTimeout(D.tm);const d=D;if(drop)show();const T=d.T;cancelAnimationFrame(d.raf);if(d.box)d.box.remove();const tip=document.getElementById('dgtip');if(tip)tip.remove();skipClick=Date.now();
    const back=()=>{const r=d.src.getBoundingClientRect();d.ghost.classList.add('back');d.ghost.style.transform=`translate(${r.left}px,${r.top}px)`;d.ghost.style.opacity='.2';setTimeout(()=>{d.ghost.remove();D=null;d.src.classList.remove('dgsrc');render()},230)};
    if(!drop||!T||T.same||!T.ok){if(drop&&T&&!T.ok)toast('Put back: '+T.why);back();return}
    // someone else may have changed the schedule while dragging: check once more against what is on the phone now
    d.memo={};const again=check(d.id,T.c,T.t);const cur=findMatch(d.id);if(!again.ok||!cur||cur.st!=='up'){toast('Put back: '+(again.why||'this match just started'));back();return}
    d.ghost.remove();D=null;editMatch(d.id,m=>{if(T.c!==d.c0)m.court=T.c;m.time=T.t});bump();render();toast('✓ Moved to Ct '+T.c+' at '+fmt(T.t))}
  // nothing redraws under the finger
  window.render=(function(o){return function(){if(D)return;const r=o.apply(this,arguments);try{if(S.view==='courts'&&can()){document.querySelectorAll('.gwrap .gm.up[data-id],.gwrap .gm.late[data-id]').forEach(e=>{const mi=findMatch(e.dataset.id);if(mi&&mi.st==='up')e.classList.add('dgok')});
      const w=document.querySelector('.gwrap');if(w&&!document.querySelector('.dghint')){const h=document.createElement('div');h.className='dghint';h.innerHTML='✋ <b>Move a match:</b> press and hold it, then drag to an open court and time. Zoom in for 5-minute steps.';w.parentNode.insertBefore(h,w)}}}catch(e){}return r}})(render);
  const grabEl=e=>{const t=e.target;if(!t||!t.closest||t.closest('button,a,input,select'))return null;return t.closest('.gwrap .gm.dgok')};
  const clr=()=>{if(P0){clearTimeout(P0.h);P0=null}};
  document.addEventListener('touchstart',e=>{if(D){end(false);return}clr();if(e.touches.length!==1)return;const el=grabEl(e);if(!el||!can())return;const t=e.touches[0];P0={el,x:t.clientX,y:t.clientY};P0.h=setTimeout(()=>{const p=P0;P0=null;if(p&&p.el.isConnected)start(p.el,p.x,p.y,true)},HOLD)},{passive:true});
  document.addEventListener('touchmove',e=>{const t=e.touches[0];if(D){e.preventDefault();D.x=t.clientX;D.y=t.clientY;draw();return}if(P0&&Math.hypot(t.clientX-P0.x,t.clientY-P0.y)>9)clr()},{passive:false});
  document.addEventListener('touchend',e=>{clr();if(D){e.preventDefault();end(true)}},{passive:false});
  document.addEventListener('touchcancel',()=>{clr();if(D)end(false)});
  document.addEventListener('mousedown',e=>{if(e.button!==0||D)return;const el=grabEl(e);if(!el||!can())return;P0={el,x:e.clientX,y:e.clientY,m:1}});
  document.addEventListener('mousemove',e=>{if(D&&!D.touch){D.x=e.clientX;D.y=e.clientY;draw();return}if(P0&&P0.m&&Math.hypot(e.clientX-P0.x,e.clientY-P0.y)>6){const p=P0;P0=null;if(p.el.isConnected&&start(p.el,p.x,p.y,false)){D.x=e.clientX;D.y=e.clientY;draw()}}});
  document.addEventListener('mouseup',()=>{if(P0&&P0.m)P0=null;if(D&&!D.touch)end(true)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&D)end(false)});
  document.addEventListener('contextmenu',e=>{if(D||(e.target.closest&&e.target.closest('.gm.dgok')&&can()))e.preventDefault()});
  document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('.gwrap'))e.preventDefault()});
  document.addEventListener('click',e=>{if(D||Date.now()-skipClick<400){e.preventDefault();e.stopImmediatePropagation()}},true);
  window.__dg={get D(){return D}};
  try{bump();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p14load||window.OV)return;window.__p14load=1;var s=document.createElement('script');s.src='patch14.js?v='+Date.now();document.body.appendChild(s)})();
