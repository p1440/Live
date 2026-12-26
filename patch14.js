// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch14.js (Dec 25). Loaded by patch13.js. One scorer per match (the server enforces it: save_match / match_own).
//  • The first phone to start scoring owns the match. Other scorers see "Being scored by …" and can only watch.
//  • Hand off opens the match to the next phone. After 3 minutes without an entry, another signed-in phone can take over.
//  • Admins are never locked out, never lock others by accident, and can Take over or Hand off at any time.
(function(){if(location.protocol.indexOf('http')!==0||window.__p15load)return;window.__p15load=1;var s=document.createElement('script');s.src='patch15.js?v='+Date.now();document.body.appendChild(s)})();
(function(){if(window.__p14||window.OV)return;window.__p14=1;let tries=0;const IDLE=180000;
 function go(){if(!(window.__p13&&window.__p12&&window.SY&&SY.k&&typeof A!=='undefined'&&typeof vScore==='function')){if(++tries<300)setTimeout(go,150);return}
  const st=document.createElement('style');st.textContent='.ownb{display:flex;align-items:center;gap:10px;border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:15px;line-height:1.3;border:2px solid #cfd8dc;background:#fff}.ownb.lock{border-color:#f0b429;background:#fffaf0}.ownb.me{border-color:#1d8a3a;background:#f1faf3}.ownb .sp{flex:1;min-width:0}.ownb .btn{white-space:nowrap}.ownb .sm{display:block}#ownsheet{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:76;display:flex;align-items:flex-end;justify-content:center}#ownsheet .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px}#ownsheet h3{margin:0 0 6px}';document.head.appendChild(st);
  // matches this phone said yes to (kept on the phone, so a reload on bad wifi doesn't ask again)
  let claim={};try{const c=JSON.parse(localStorage.getItem('p1440claim')||'{}');Object.keys(c).forEach(k=>{if(Date.now()-c[k]<12*36e5)claim[k]=c[k]})}catch(e){}
  const setClaim=(id,on)=>{if(on)claim[id]=Date.now();else if(claim[id])delete claim[id];else return;try{localStorage.setItem('p1440claim',JSON.stringify(claim))}catch(e){}};
  const adm=()=>realAdmin();
  const own=id=>{const o=(S.matches[id]||{}).own;return o&&typeof o==='object'?o:null};
  const mine=id=>{const o=own(id);return o?o.k===SY.k:!!claim[id]};
  const other=id=>{const o=own(id);if(o&&o.k!==SY.k){setClaim(id,0);return o}return null};
  // "Sarah Miller" → "Sarah M."
  const who=o=>{const w=String((o&&o.n)||'').trim().split(/\s+/).filter(Boolean);return w.length?w[0]+(w.length>1?' '+w[w.length-1][0]+'.':''):'another phone'};
  const idle=o=>Date.now()-(+o.at||0);
  const teams=mi=>esc(mi.aL)+' vs '+esc(mi.bL);
  function sheet(title,body,btns){const q=document.getElementById('ownsheet');if(q)q.remove();const x=document.createElement('div');x.id='ownsheet';x.innerHTML=`<div class="sheet"><h3>${title}</h3><div>${body}</div><div class="btns" style="margin-top:14px">${btns.map((b,i)=>`<button class="btn${b[2]?' pri':''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
    document.body.appendChild(x);x.onclick=e=>{e.stopPropagation();if(e.target===x){x.remove();return}const b=e.target.closest('button');if(!b)return;x.remove();const f=btns[+b.dataset.i][1];if(f)f()}}
  // ---------- every change to a match goes through here ----------
  window.editMatch=(function(o){return function(id,fn){const self=this,args=arguments;
    if(adm()||!canScore()||(window.EVMODE&&EVMODE.kind)||typeof fn!=='function')return o.apply(self,args);
    const h=other(id);if(h){toast('🔒 '+who(h)+' is scoring this match');render();return}
    if(mine(id))return o.apply(self,args);
    // nobody owns it yet: ask once before this phone becomes the scorer (changes before the match starts don't need it)
    const t=clone(S.matches[id]||blankMatch());if(!t.sets)t.sets=[[0,0],[0,0],[0,0]];if(!t.timeouts)t.timeouts=[];try{fn(t)}catch(e){}
    const mi=findMatch(id);if(!t.startedAt||!mi||(mi.p&&window.poolLocked&&poolLocked(mi.p)))return o.apply(self,args);
    sheet('Score this match?',`<b>Court ${mi.court}</b><br>${teams(mi)}<div class="sm mut" style="margin-top:6px">This phone will be the only one keeping score. Others can watch.</div>`,
      [['Yes, I’m scoring',()=>{const z=other(id);if(z){toast('🔒 '+who(z)+' is scoring this match');render();return}setClaim(id,1);o.apply(self,args)},1],['Cancel',()=>render()]])}})(editMatch);
  // ---------- take over / hand off ----------
  let busy=false;async function op(id,k){if(busy)return;if(k==='release'&&SY.pend[id]){toast('Wait until your last points are saved, then hand off');if(window.kickAll)kickAll();return}
    busy=true;let r=null;try{const q=await window.SB2.rpc('match_own',{p_code:SY.code(),p_id:id,p_dev:SY.dev,p_name:myName()||(adm()?'Admin':''),p_op:k});r=q&&!q.error?q.data:null}catch(e){}busy=false;
    if(!r){toast('No connection. Try again.');return}
    if(!r.ok){toast({busy:'That match is still being scored. Try again in '+Math.max(1,Math.ceil((r.wait||60)/60))+' min.',final:'This match is final. Ask an admin for a correction.',locked:'🔒 This pool is locked.',code:'Your code no longer works. Sign in again.',nostart:'This match hasn’t started.'}[r.err]||'That didn’t work. Try again.');if(window.pollMatches)pollMatches(false);return}
    setClaim(id,k==='take');if(k==='take'&&SY.pend[id]){delete SY.pend[id]}SY.adopt(id,r.data);toast(k==='take'?'✓ You’re scoring this match now':'✓ Handed off. The next phone can score.')}
  A.owntake=d=>{const mi=findMatch(d.id);if(!mi)return;const h=other(d.id);if(!h){op(d.id,'take');return}
    sheet('Take over scoring?',`<b>Court ${mi.court}</b><br>${teams(mi)}<div class="sm mut" style="margin-top:6px">${esc(who(h))} will be locked out. Any points still waiting on that phone won’t count, so check the score with the teams.</div>`,[['Take over',()=>op(d.id,'take'),1],['Cancel',null]])};
  A.ownrel=d=>{const mi=findMatch(d.id);if(!mi)return;sheet('Hand off scoring?',`<b>Court ${mi.court}</b><br>${teams(mi)}<div class="sm mut" style="margin-top:6px">The next phone to add a point becomes the scorer.</div>`,[['Hand off',()=>op(d.id,'release'),1],['Cancel',null]])};
  // ---------- match screen ----------
  function bar(mi){const id=mi.id,o=own(id),h=other(id),live=mi.st==='live';const b=(c,t,s,x)=>`<div class="ownb ${c}" data-own="1"><div class="sp"><b>${t}</b>${s?`<span class="sm mut">${s}</span>`:''}</div>${x||''}</div>`;
    const take=`<button class="btn pri" data-act="owntake" data-id="${esc(id)}">Take over</button>`,rel=`<button class="btn" data-act="ownrel" data-id="${esc(id)}">Hand off</button>`;
    if(!live){if(h&&!adm()&&mi.st==='final')return b('lock','🔒 Final','Need a correction? Ask an admin.');return''}
    if(h){const last='Last entry '+fmt(+h.at);if(adm())return b('lock','Being scored by '+esc(who(h)),last+'. Take over if that phone lost wifi.',take);
      return idle(h)>=IDLE?b('lock','🔒 '+esc(who(h))+' was scoring',last+'. No entries for 3 minutes.',take):b('lock','🔒 Being scored by '+esc(who(h)),'You can watch here. If there are no entries for 3 minutes, you can take over.')}
    if(o)return b('me','✓ You’re scoring this match','',rel);
    if(claim[id])return b('me','✓ You’re scoring this match','');
    return b('','No one is scoring this match right now','',`<button class="btn pri" data-act="owntake" data-id="${esc(id)}">Score it here</button>`)}
  window.vScore=(function(f){return function(){const mi=S.sel&&findMatch(S.sel);if(!mi||!canScore()||(window.EVMODE&&EVMODE.kind))return f.apply(this,arguments);
    try{const h=other(mi.id);if(h&&!adm()&&mi.st!=='up'){const p=vScorePublic(mi);const i=p.indexOf('<div class="card"');const x=bar(mi);return i<0?x+p:p.slice(0,i)+x+p.slice(i)}
      const p=f.apply(this,arguments);const x=bar(mi);if(!x)return p;const i=p.indexOf('<div class="card"');return i<0?x+p:p.slice(0,i)+x+p.slice(i)}catch(e){return f.apply(this,arguments)}}})(vScore);
  // the Take over button appears by itself at 3 minutes
  let last='';setInterval(()=>{try{if(S.view!=='score'&&!document.querySelector('[data-own]'))return;const h=S.sel&&other(S.sel);if(!h){last='';return}const k=S.sel+(idle(h)>=IDLE);if(last&&last!==k)render();last=k}catch(e){}},5000);
  // ---------- points that didn't count ----------
  window.onScoreDropped=function(id,m,r,why){setClaim(id,0);const f=x=>((x&&x.sets)||[]).filter((s,i)=>s&&(i===0||s[0]||s[1])).map(s=>s[0]+'–'+s[1]).join(', ')||'0–0';const mi=findMatch(id);const o=other(id);
    if(f(m)===f(r)&&!m.finishedAt===!(r||{}).finishedAt){toast(o?'🔒 '+who(o)+' is scoring this match now':'An admin updated this match');return}
    const L={at:Date.now(),id,mine:f(m),now:f(r)};try{localStorage.setItem('p1440drop',JSON.stringify(L))}catch(e){}
    sheet(why==='own'?(o?esc(who(o))+' is scoring this match now':'Another phone has this match'):'An admin changed this score',`${mi?`<b>Court ${mi.court}</b><br>${teams(mi)}`:''}<div class="kv" style="margin-top:8px"><span>Official score</span><b>${L.now}</b></div><div class="kv"><span>Your phone had</span><b>${L.mine}</b></div><div class="sm mut" style="margin-top:6px">Points from your phone that weren’t sent in time didn’t count. If the official score is wrong, tell the tournament desk.</div>`,[['OK',null,1]])};
  try{bump();render()}catch(e){}}
 go()})();
