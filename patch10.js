// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch10.js (Dec 23). Loaded by patch9.js.
//  📋 Club Coaches: sign in with name, club, email, phone (no code, view only, never keep score).
//     ＋ Add players to a roster (kept on the server, follows them from event to event).
//     My roster dashboard: playing now and up next (time and court), each match's three set scores (tap → box score),
//     then Completed matches with the most recently finished first. Players not at this event are listed at the bottom.
//  Dec 23: old "Coach" sign-in choice removed. Dec 24: "Fan / family" removed too (the public doesn't sign in; everything is open). Super admin: Club view in the view switch; 📋 Club Coaches page (super admin only, like College Coaches): search, rosters, call or email.
//  College and Club Coaches never see badges (team badges, All-Tournament nominations). Phones and emails stay admin-only.
(function(){if(window.__p10||window.OV)return;window.__p10=1;let tries=0;
 function go(){if(!(window.__p7&&typeof window.isCoach==='function'&&typeof A!=='undefined'&&typeof allMatches==='function'&&typeof pinfo==='function'&&typeof vTeam==='function'&&typeof vScorePublic==='function')){if(++tries<300)setTimeout(go,150);return}
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const J=(k,d)=>{try{return JSON.parse(lsg(k)||'null')||d}catch(e){return d}};
  const clView=()=>{try{return !!(window.isSuper&&isSuper()&&viewAs()==='public'&&lsg('p1440clview')==='1')}catch(e){return false}};
  const CL={get:()=>clView()?{first:'Club',last:'View',club:'Preview for the super admin'}:J('p1440club',null),roster:()=>J(clView()?'p1440crpv':'p1440croster',[]),busy:false,q:''};
  window.isClub=()=>{try{return clView()||(!!CL.get()&&!me()&&!realAdmin())}catch(e){return false}};
  const anyCoach=()=>{try{return isCoach()||isClub()}catch(e){return false}};
  const nkey=n=>String(n||'').trim().toLowerCase().replace(/\s+/g,' ');
  const two=id=>{const n=id?pnames(id):[];return[n[0]||'Player 1',n[1]||'Player 2']};
  const rpc2=async(fn,a)=>{if(!window.SB2)return null;try{const r=await window.SB2.rpc(fn,a);return r&&!r.error?r.data:null}catch(e){return null}};
  const setRoster=L=>{if(Array.isArray(L))lss(clView()?'p1440crpv':'p1440croster',JSON.stringify(L))};
  const onRoster=n=>CL.roster().some(x=>nkey(x.name)===nkey(n));
  const teamOf=n=>(C().teams||[]).find(t=>two(t.id).some(x=>nkey(x)===nkey(n)));
  {const st=document.createElement('style');st.textContent=
   'body.cview #bdgcard,body.cview .nomban,body.cview [data-act="nomopen"]{display:none!important}'+
   '.clbtn{border:1.5px solid #14a3a8;background:#fff;color:#0a6e72;border-radius:99px;padding:6px 12px;font-weight:800;font-size:13.5px;white-space:nowrap}.clbtn.on{background:#0a6e72;border-color:#0a6e72;color:#fff}'+
   '.clsec{margin:16px 2px 6px;font-size:12.5px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--mut)}'+
   '.clcard{background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 10px}.clcard .who{font-weight:800;font-size:15px}.clcard .who .sm{font-weight:500;color:var(--mut)}'+
   '.clnext{display:flex;gap:8px;align-items:center;margin-top:8px;padding:8px 10px;background:#f2f7f8;border-radius:10px;font-size:14px}.clnext b{color:var(--deep)}.clnext .sp{flex:1}'+
   '.clcard .lvr{margin:8px 0 0}.clcard .lvr .tm.me .n{color:var(--deep)}.lvr .tm.me .n:before{content:"📋 ";font-size:12px}'+
   '.clq{width:100%;box-sizing:border-box;font-size:16px;padding:10px 12px;border:1.5px solid #cfd8dc;border-radius:10px}.clres .cosv{padding:7px 0}';document.head.appendChild(st)}
  // ---------- Sign In: "Club Coach" with a Club field and no code ----------
  function clForm(){const r=document.getElementById('g_role');if(!r)return;if(![...r.options].some(o=>o.value==='Club Coach')){const o=document.createElement('option');o.textContent='Club Coach';o.value='Club Coach';const c=[...r.options].find(x=>x.value==='College Coach')||null;if(c)r.insertBefore(o,c);else r.appendChild(o);if((S.g||{}).role==='Club Coach')r.value='Club Coach'}
    {[...r.options].filter(o=>o.value==='Coach'||/^Fan/.test(o.value)).forEach(old=>{if(r.value===old.value)r.value='';old.remove()});
     const pa=[...r.options].find(o=>o.value==='Parent');const cc=[...r.options].find(o=>o.value==='Club Coach'),co=[...r.options].find(o=>o.value==='College Coach');
     if(pa&&cc){pa.after(cc);if(co)cc.after(co)}}
    let w=document.getElementById('g_clubw');if(!w){w=document.createElement('div');w.id='g_clubw';w.innerHTML='<label class="f" for="g_club">Club</label><input type="text" id="g_club" maxlength="100" placeholder="e.g. The Sand Club" autocomplete="organization"><div class="legend" style="margin-top:4px">Club Coaches don’t need a code. Add your players to 📋 My roster to see their scores, next match and court in one place.</div>';
      const sw=document.getElementById('g_schoolw');(sw||r).parentNode.insertBefore(w,sw||r.nextSibling);w.querySelector('input').value=(S.g||{}).club||''}
    // coach sign-in: no "keep score" or code wording
    try{const h1=[...document.querySelectorAll('#app h1')].find(x=>/Sign in/.test(x.textContent));if(h1){const p=h1.nextElementSibling;if(!h1.dataset.o){h1.dataset.o=h1.textContent;if(p&&p.tagName==='P')p.dataset.o=p.textContent}
      const co=r.value==='Club Coach'||r.value==='College Coach';h1.textContent=co?'Sign in as a coach':h1.dataset.o;if(p&&p.dataset.o!=null)p.textContent=co?'Coaches follow every match and never keep score. No code needed.':p.dataset.o}}catch(e){}
    const on=r.value==='Club Coach';w.style.display=on?'':'none';if(on){const cd=document.querySelector('.gcode');if(cd)cd.style.display='none';const go=document.getElementById('g_go');if(go&&!CL.busy)go.textContent='Sign in as a Club Coach'}}
  document.addEventListener('change',e=>{if(e.target&&e.target.id==='g_role')clForm()});
  async function clJoin(){if(CL.busy)return;const g=k=>((document.getElementById('g_'+k)||{}).value||'').trim();const c={first:g('first'),last:g('last'),phone:g('phone'),email:g('email'),club:g('club')};
    if(!c.first||!c.last){toast('Please enter your first and last name');return}if(c.club.length<2){toast('Please enter your club');const i=document.getElementById('g_club');if(i)i.focus();return}
    if(c.phone.replace(/\D/g,'').length<10){toast('Please enter a 10-digit phone number');return}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)){toast('Please enter a valid email');return}
    CL.busy=true;const b=document.getElementById('g_go');if(b){b.disabled=true;b.textContent='One sec…'}
    try{const d=await rpc2('club_register',{p_visitor:visitorId(),p_first:c.first,p_last:c.last,p_club:c.club,p_email:c.email,p_phone:c.phone});
      if(!d||!d.ok){toast(d?'Please check your info and try again.':'No connection. Try again.');return}
      ['p1440coach','p1440csaves'].forEach(k=>lss(k,null));lss('p1440club',JSON.stringify(c));setRoster(d.roster);S.g={};S.view='roster';S.div=null;bump();renderNav();render();window.scrollTo(0,0);toast('Welcome, Coach '+c.last+'! Add your players to your roster.')}
    finally{CL.busy=false;const b2=document.getElementById('g_go');if(b2)b2.disabled=false}}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#g_go');if(!b)return;const r=document.getElementById('g_role');if(r&&r.value==='Club Coach'){e.preventDefault();e.stopImmediatePropagation();clJoin()}},true);
  // a College Coach sign-in replaces a Club Coach sign-in on this phone
  document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#g_go');const r=document.getElementById('g_role');if(b&&r&&r.value==='College Coach'){lss('p1440club',null);lss('p1440croster',null)}},true);
  // refresh the roster when the app opens
  if(CL.get())setTimeout(async()=>{const c=CL.get();if(!c||clView())return;const d=await rpc2('club_register',{p_visitor:visitorId(),p_first:c.first,p_last:c.last,p_club:c.club,p_email:c.email,p_phone:c.phone});if(d&&d.ok){setRoster(d.roster);if(['roster','home','team','score'].includes(S.view))render()}},1600);
  // ---------- header: 📋 name → My roster / sign out ----------
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{if(isClub()){const b=document.getElementById('mebtn');if(b){b.style.display='';b.className='admbtn me';b.textContent='📋 '+(CL.get().first||'Coach')}}}catch(e){}return r}})(renderNav);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mebtn');if(!b||!isClub())return;e.preventDefault();e.stopImmediatePropagation();const c=CL.get();let x=document.getElementById('cosheet');if(x)x.remove();x=document.createElement('div');x.id='cosheet';
    x.innerHTML=`<div class="sheet"><h3 style="margin:0 0 2px">📋 ${clView()?'Club view':'Coach '+esc(c.first+' '+c.last)}</h3><div class="sm mut">${esc(c.club)}</div><div class="btns" style="margin-top:14px"><button class="btn pri" id="clR">📋 My roster (${CL.roster().length})</button><button class="btn" id="clO">${clView()?'Back to Super view':'Sign out'}</button><button class="btn" id="clX">Close</button></div></div>`;
    document.body.appendChild(x);x.onclick=ev=>{const id=ev.target.id;if(ev.target===x||id==='clX')x.remove();else if(id==='clR'){x.remove();A.go({v:'roster'})}else if(id==='clO'&&clView()){x.remove();A.sview({v:'super'})}else if(id==='clO'){x.remove();['p1440club','p1440croster'].forEach(k=>lss(k,null));S.view='home';renderNav();render();toast('Signed out. You can still follow every match.')}}},true);
  // ---------- ＋ add / remove ----------
  A.clroster=async d=>{if(!isClub()){A.signin();return}const n=d.n;const on=!onRoster(n);const t=teamOf(n);const partner=t?two(t.id).find(x=>nkey(x)!==nkey(n))||'':'';
    const data={team:t?t.name:'',partner,div:t?t.div||'':'',event:C().name||'',date:C().eventDate||''};const prev=CL.roster();
    setRoster(on?[{name:n,data,at:new Date().toISOString()},...prev]:prev.filter(x=>nkey(x.name)!==nkey(n)));render();if(clView()){toast((on?'📋 Added ':'Removed ')+n+' (preview only)');return}
    const r=await rpc2('club_roster_set',{p_visitor:visitorId(),p_name:n,p_data:data,p_on:on});if(r&&r.ok){setRoster(r.roster);render();toast(on?'📋 Added '+n:'Removed '+n)}else{setRoster(prev);render();toast(r&&r.err==='full'?'Your roster is full (200 players).':'Not saved. Check your connection.')}};
  const addBtn=n=>`<button class="clbtn${onRoster(n)?' on':''}" data-act="clroster" data-n="${esc(n)}">${onRoster(n)?'✓ On roster':'＋ Add to roster'}</button>`;
  const addRows=id=>two(id).map(n=>`<div class="cosv"><div class="n">${esc(n)}<span class="sm">${esc(((C().teams||[]).find(t=>t.id===id)||{}).div||'')}</span></div>${addBtn(n)}</div>`).join('');
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);if(!isClub()||!S.team)return h;const card=`<div class="card"><h2>📋 My roster</h2>${addRows(S.team)}</div>`;const k=h.indexOf('<div class="card"');return k<0?h+card:h.slice(0,k)+card+h.slice(k)}})(vTeam);
  window.vScorePublic=(function(o){return function(mi){const h=o.apply(this,arguments);if(!isClub()||!mi||!mi.a||!mi.b)return h;return h+`<div class="card"><h2>📋 My roster</h2>${addRows(mi.a)}${addRows(mi.b)}</div>`}})(vScorePublic);
  // ---------- dashboard ----------
  const T0=mi=>{try{const e=typeof estimates==='function'?estimates()[mi.id]:null;return e||schedTimes()[mi.id]||null}catch(e){return null}};
  const when=t=>{if(!t)return'Time TBD';const d=new Date(t);const today=new Date().toDateString()===d.toDateString();return(today?'':d.toLocaleDateString([],{weekday:'short'})+' ')+fmt(t)};
  const finAt=mi=>(mi.m&&mi.m.finishedAt)||0;
  const lbl=mi=>{try{return isBr(mi.p)?esc(mi.p.name)+' · '+esc(mi.d.lab):esc(mi.p.name)}catch(e){return''}};
  function mrow(mi,mine,head){const m=mi.m||{};let t;try{t=tally(m)}catch(e){t={A:0,B:0,cur:0}}const cur=Math.min(t.cur||0,2),fin=mi.st==='final';
    const team=(sd,id,label)=>{const k=sd==='A'?0:1;const nm=id?two(id).map(esc).join(' / '):esc(label||'TBD');
      const cells=[0,1,2].map(i=>{const x=(m.sets||[])[i]||[0,0];if(!fin&&i>cur)return'<div class="ss fut">–</div>';if(!fin&&i===cur)return`<div class="ss cur">${x[k]||0}</div>`;if(fin&&!(x[0]||x[1]))return'<div class="ss fut">–</div>';let w='';try{w=setWinner(x,i)}catch(e){}return`<div class="ss${w===sd?' won':''}">${x[k]||0}</div>`}).join('');
      return`<div class="tm${mine.includes(id)?' me':''}"><div class="n">${nm}</div>${cells}</div>`};
    return`<button class="lvr" data-act="open" data-id="${esc(mi.id)}"><div class="hd">${head}<span class="sp"></span><span>Box score ›</span></div><div class="tm th"><div class="n"></div><div class="ss">S1</div><div class="ss">S2</div><div class="ss">S3</div></div>${team('A',mi.a,mi.aL)}${team('B',mi.b,mi.bL)}</button>`}
  function vRoster(){const R=CL.roster();let h=`<div class="mapbar"><button class="btn" data-act="go" data-v="home">‹ Back</button><h2>📋 My roster</h2></div>`;
    h+=`<div class="card"><input type="search" class="clq" id="clq" placeholder="＋ Add a player: type a first or last name" autocomplete="off" value="${esc(CL.q)}"><div class="clres" id="clres">${clRes()}</div></div>`;
    if(!R.length)return h+'<div class="card empty"><b>No players on your roster yet.</b><div class="sm mut" style="margin-top:4px">Search above, or tap ＋ Add to roster on any Team Page or match. Your roster stays with you from event to event.</div></div>';
    const here={},away=[];R.forEach(x=>{const t=teamOf(x.name);if(t){(here[t.id]=here[t.id]||{t,names:[]}).names.push(x.name)}else away.push(x)});
    const mine=Object.keys(here);const all=allMatches().filter(mi=>mine.includes(mi.a)||mine.includes(mi.b));
    // playing now & up next (one card per team on your roster)
    const cards=Object.values(here).map(g=>{const M=all.filter(mi=>mi.a===g.t.id||mi.b===g.t.id);const live=M.find(mi=>mi.st==='live');
      const up=M.filter(mi=>mi.st==='up').map(mi=>({mi,t:T0(mi)})).sort((a,b)=>(a.t||9e15)-(b.t||9e15))[0];const last=M.filter(mi=>mi.st==='final').sort((a,b)=>finAt(b)-finAt(a))[0];
      const key=live?[0,-((live.m||{}).startedAt||0)]:up?[1,up.t||9e15]:[2,-(last?finAt(last):0)];return{g,live,up,last,key}}).sort((a,b)=>a.key[0]-b.key[0]||a.key[1]-b.key[1]);
    h+='<div class="clsec">Playing now &amp; up next</div>';
    h+=cards.map(c=>{const g=c.g;const opp=mi=>{const id=mi.a===g.t.id?mi.b:mi.a;const lab=mi.a===g.t.id?mi.bL:mi.aL;return id?tname(id):(lab||'TBD')};
      let x=`<div class="clcard"><div class="who">${g.names.map(esc).join(' &amp; ')}<div class="sm">${esc(g.t.name)} · ${esc(g.t.div||'')}</div></div>`;
      if(c.live)x+=mrow(c.live,[g.t.id],`<span class="lvdot"></span><span>Live · Ct ${c.live.court}</span><span>· ${lbl(c.live)}</span>`);
      if(c.up)x+=`<div class="clnext"><span>⏭</span><span class="sp"><b>${c.live?'After this: ':'Next: '}${when(c.up.t)} · Ct ${c.up.mi.court}</b><div class="sm mut">vs ${esc(opp(c.up.mi))} · ${lbl(c.up.mi)}</div></span><button class="nb" data-act="open" data-id="${esc(c.up.mi.id)}" style="border:0;background:none;color:var(--deep);font-weight:700;text-decoration:underline">Match ›</button></div>`;
      else if(!c.live)x+=`<div class="clnext"><span>✅</span><span class="sp"><b>No more matches scheduled</b><div class="sm mut">${c.last?'Last match finished '+fmt(finAt(c.last)):'Check back as the schedule fills in'}</div></span><button class="nb" data-act="team" data-id="${esc(g.t.id)}" style="border:0;background:none;color:var(--deep);font-weight:700;text-decoration:underline">Team ›</button></div>`;
      return x+'</div>'}).join('');
    // completed matches, most recently finished first
    const done=all.filter(mi=>mi.st==='final').sort((a,b)=>finAt(b)-finAt(a));
    h+=`<div class="clsec">Completed matches${done.length?' ('+done.length+')':''}</div>`;
    h+=done.length?done.map(mi=>mrow(mi,mine,`<span>Final · Ct ${mi.court}</span><span>· ${lbl(mi)}</span><span>· ${fmt(finAt(mi))}</span>`)).join(''):'<div class="card empty sm mut">Finished matches show here, newest first.</div>';
    if(away.length)h+=`<div class="clsec">Not at this event</div><div class="card">${away.map(x=>`<div class="cosv"><div class="n">${esc(x.name)}<span class="sm">${x.data&&x.data.partner?'with '+esc(x.data.partner)+' · ':''}${esc((x.data||{}).event||'')}</span></div><button class="clbtn on" data-act="clroster" data-n="${esc(x.name)}" title="Remove">✓</button></div>`).join('')}</div>`;
    return h+`<div class="sm mut" style="margin:10px 2px">Tap ✓ On roster to remove a player.</div>`}
  function clRes(){const q=nkey(CL.q);if(q.length<2)return'';const out=[];for(const t of(C().teams||[])){for(const n of two(t.id)){if(nkey(n).includes(q))out.push({n,t})}if(out.length>=8)break}
    return out.length?out.map(x=>`<div class="cosv"><div class="n">${esc(x.n)}<span class="sm">${esc(x.t.div||'')} · with ${esc(two(x.t.id).find(y=>y!==x.n)||'')}</span></div>${addBtn(x.n)}</div>`).join(''):'<div class="sm mut" style="padding:8px 0">No player found at this event.</div>'}
  document.addEventListener('input',e=>{if(e.target&&e.target.id==='clq'){CL.q=e.target.value;const r=document.getElementById('clres');if(r)r.innerHTML=clRes()}});
  window.vHome=(function(o){return function(){if(S.view==='roster')return isClub()?vRoster():o.apply(this,arguments);let h=o.apply(this,arguments);if(!isClub()||(S.div!=null&&divs().includes(S.div)))return h;
    const n=CL.roster().length;const box=`<button class="cmhome" data-act="go" data-v="roster"><span class="i">📋</span><span class="sp"><div class="t">My roster${n?' ('+n+')':''}</div><div class="s">${n?'Scores, next match and court for your players':'Add your players to follow them in one place'}</div></span><span class="mut" style="font-size:22px">›</span></button>`;
    const m=h.match(/<button class="cmhome[^"]*" data-act="go" data-v="(live|map)"/);if(m){const j=h.indexOf(m[0]);return h.slice(0,j)+box+h.slice(j)}return box+h}})(vHome);
  // typing in the search box shouldn't be wiped by the 10-second refresh
  window.render=(function(o){return function(){const a=document.activeElement;if(a&&a.id==='clq'&&S.view==='roster')return;const r=o.apply(this,arguments);try{clForm();document.body.classList.toggle('cview',anyCoach())}catch(e){}return r}})(render);
  // ---------- super admin: Club view in the view switch (the app as a Club Coach sees it; nothing is saved to the server) ----------
  A.sview=(function(o){return function(d){if(d&&d.v==='club'){lss('p1440coview',null);lss('p1440clview','1');const r=o.call(this,{v:'public'});lss('p1440clview','1');S.view='roster';S.div=null;renderNav();render();toast('📋 Viewing as a Club Coach');return r}lss('p1440clview',null);return o.apply(this,arguments)}})(A.sview);
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{const sg=document.querySelector('#vsw .vseg');if(sg){let b=sg.querySelector('[data-v="club"]');if(!b){b=document.createElement('button');b.dataset.act='sview';b.dataset.v='club';b.textContent='Club';const col=sg.querySelector('[data-v="college"]');if(col)sg.insertBefore(b,col);else sg.appendChild(b)}
      const on=clView();b.className=on?'on':'';if(on){sg.querySelectorAll('button').forEach(x=>{if(x!==b)x.className=''})}}}catch(e){}return r}})(renderNav);
  // ---------- 📋 Club Coaches page (super admin only), like the College Coaches page: search, roster, call or email ----------
  let CI=undefined,CQ='';async function loadCI(){CI=null;const d=await rpc2('club_insights',{p_code:adminCode()});CI=d||{err:1};if(S.view==='clubcoaches')render()}
  A.clref=()=>{loadCI();render()};
  if(typeof VIEWS!=='undefined'&&!VIEWS.some(v=>v[0]==='clubcoaches')){const i=VIEWS.findIndex(v=>v[0]==='coaches');VIEWS.splice(i>=0?i+1:VIEWS.length,0,['clubcoaches','Club Coaches',1])}
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{if(!(window.superView&&superView())){const t=document.querySelector('#nav button[data-v="clubcoaches"]');if(t)t.remove()}}catch(e){}return r}})(renderNav);
  function rosterLine(n){const t=teamOf(n);if(!t)return`<div class="sm" style="padding:2px 0">${esc(n)} <span class="mut">· not at this event</span></div>`;
    let st='';try{const M=allMatches().filter(mi=>mi.a===t.id||mi.b===t.id);const lv=M.find(mi=>mi.st==='live');const up=M.filter(mi=>mi.st==='up').map(mi=>({mi,t:T0(mi)})).sort((a,b)=>(a.t||9e15)-(b.t||9e15))[0];
      st=lv?`🔴 Live · Ct ${lv.court}`:up?`Next ${when(up.t)} · Ct ${up.mi.court}`:'Done'}catch(e){}
    return`<div class="sm" style="padding:2px 0"><a href="#" data-act="team" data-id="${esc(t.id)}" style="font-weight:700;color:var(--deep)">${esc(n)}</a> <span class="mut">· ${esc(t.div||'')} · ${st}</span></div>`}
  const clRows=()=>{const K=(CI&&CI.coaches)||[];const w=CQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const L=K.filter(x=>{const t=(x.name+' '+x.club+' '+(x.roster||[]).join(' ')).toLowerCase();return w.every(z=>t.includes(z))});
    const f=x=>{try{return new Date(x).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return''}};
    if(!K.length)return'<div class="card empty"><b>No Club Coaches yet.</b><div class="sm mut" style="margin-top:4px">They sign in with Sign in → Club Coach. No code needed.</div></div>';
    if(!L.length)return'<div class="card empty">No Club Coach matches that search.</div>';
    return`<div class="sm mut" style="margin:0 2px 8px">${L.length} of ${K.length} · ${[...new Set(K.map(x=>String(x.club).toLowerCase()))].length} clubs · ${[...new Set(K.flatMap(x=>x.roster||[]).map(n=>String(n).toLowerCase()))].length} players on rosters</div>`+L.map(x=>{const ph=String(x.phone||'').replace(/[^\d+]/g,'');const R=x.roster||[];
      return`<div class="card cok"><b style="font-size:16px">${esc(x.name)}</b>${x.manual?' <span class="sm mut">(added by you)</span>':''}<div class="sm">${esc(x.club)}</div><div class="sm mut" style="margin-top:4px">${R.length} on roster${x.manual?'':' · last seen '+f(x.last)}</div>
        ${R.length?`<div style="margin-top:6px;border-top:1px solid var(--line);padding-top:6px"><div class="sm" style="font-weight:800;margin-bottom:2px">📋 Roster</div>${R.map(rosterLine).join('')}</div>`:''}
        <div class="ct">${ph?`<a class="btn" href="tel:${esc(ph)}">📞 ${esc(x.phone)}</a>`:''}<a class="btn" href="mailto:${esc(x.email)}">✉️ Email</a><button class="btn" data-act="pedit" data-k="club" data-id="${esc(x.id||'')}" data-f="${esc(x.first_name||'')}" data-l="${esc(x.last_name||'')}" data-o="${esc(x.club||'')}" data-p="${esc(x.phone||'')}" data-e="${esc(x.email||'')}">✏️ Edit</button></div></div>`}).join('')};
  function vClubCoaches(){if(!(window.superView&&superView()))return'<div class="card mut">Super admin only.</div>';if(CI===undefined)loadCI();
    return`<div class="mapbar"><h2>📋 Club Coaches</h2><span class="sp"></span><button class="btn" data-act="clref">Refresh</button></div>`+(!CI?'<div class="sm mut">Loading…</div>':CI.err?'<div class="card">Couldn’t load. Tap Refresh to try again.</div>':`<input type="search" class="cof" id="clcq" placeholder="Find a Club Coach by name, club or player" autocomplete="off" value="${esc(CQ)}"><div id="clclist">${clRows()}</div>`)}
  document.addEventListener('input',e=>{if(e.target&&e.target.id==='clcq'){CQ=e.target.value;const l=document.getElementById('clclist');if(l)l.innerHTML=clRows()}});
  window.vHome=(function(o){return function(){return S.view==='clubcoaches'?vClubCoaches():o.apply(this,arguments)}})(vHome);
  A.go=(function(o){return function(d){if(d&&d.v==='clubcoaches')loadCI();return o.apply(this,arguments)}})(A.go);
  try{bump();renderNav();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p11load)return;window.__p11load=1;var s=document.createElement('script');s.src='patch11.js?v='+Date.now();document.body.appendChild(s)})();
