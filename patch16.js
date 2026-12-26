// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch16.js (Dec 25). Loaded by patch15.js. Work team = the winner or loser of any match (admin).
//  • Saved on the match as m.workRef = {id: match id, r: 'l' | 'w'}. It fills in by itself when that match ends.
//  • A team assigned by hand (workOverride) or already working (workTeam) comes first. "Use default" goes back to the automatic pick.
(function(){if(window.__p16||window.OV)return;window.__p16=1;let tries=0;
 function go(){if(!(window.__p15&&window.isExtra&&typeof A!=='undefined'&&typeof assignWork==='function'&&typeof planT==='function'&&typeof vScore==='function')){if(++tries<300)setTimeout(go,150);return}
  const SL=()=>(C().slotMin??55)*60000;const fam=p=>p.of||p.id;const can=()=>isAdmin()&&!(window.EVMODE&&EVMODE.kind);
  const nameOf=(x,mi)=>{const l=isBr(x.p)?x.d.lab:'M'+x.n;if(x.p.extra)return'Extra Match '+l;if(mi&&fam(x.p)===fam(mi.p))return l;const s=shortName(x.p).replace(/ Playoffs?$/,'');const n=/ Consolation$/.test(s)&&/^Consolation/.test(l)?s.replace(/ Consolation$/,'')+' '+l:s==='Consolation'&&/^Consolation/.test(l)?l:s==='Playoffs'||s==='Playoff'?l:s+' '+l;return(mi&&(x.p.div||'')===(mi.p.div||'')?'':(x.p.div?x.p.div+' ':''))+n};
  const txt=(x,r,mi)=>(r==='w'?'Winner':'Loser')+' of '+nameOf(x,mi);
  const team=(x,r)=>{if(x.st!=='final')return null;let q=null;try{q=result(x.p,x.n)}catch(e){}if(q)return r==='w'?q.winner:q.loser;const t=tally(x.m);if(!t.done||!x.a||!x.b)return null;return(t.winner==='A')===(r==='w')?x.a:x.b};
  // ---------- the match list ----------
  //  (applied last, once every automatic pick is settled, so an admin's choice is never swapped for another team)
  let depth=0;window.allMatches=(function(o){return function(){let L;depth++;try{L=o.apply(this,arguments)}finally{depth--}if(depth||L._wr)return L;L._wr=1;let ch=false;
    L.forEach(mi=>{const f=mi.m&&mi.m.workRef;if(!f||mi._wr||mi.m.workOverride||mi.m.workTeam)return;const x=L.find(y=>y.id===f.id);if(!x||x===mi)return;mi._wr=1;ch=true;
      if(mi.split!=null){const y=L.find(z=>z!==mi&&z.splitKey===mi.splitKey);if(y){y.split=null;y.splitKey=null;y.splitWith=y.splitOf=null;y.wL=y.work?tname(y.work):String(y.wL).replace(/ \(split.*$/,'')}mi.split=null;mi.splitKey=null}
      mi.splitWith=mi.splitOf=null;const t=team(x,f.r);mi.work=mi.defW=t;mi.wPending=!t;mi.wLab=null;mi.wL=t?tname(t):txt(x,f.r,mi);mi.d={...mi.d,after:(mi.d.after||[]).concat([x.id])}});if(pairUp(L))ch=true;if(ch){['pt','ta','ti','est','cfx','sch','sk'].forEach(k=>delete memo[k])}return L}})(allMatches);
  // two courts picked with the same winner/loser at the same time: mark them as split work (✂️ one player on each court)
  function pairUp(L){let n=0;L.forEach(mi=>{if(!mi.m||!mi.m.splitPair||mi.split!=null||!(mi.work||(mi._wr&&mi.st==='up')))return;const y=L.find(z=>z.id===mi.m.splitPair);if(!y||y===mi||y.split!=null||!y.m||y.m.splitPair!==mi.id||y.work!==mi.work)return;
    const[a,b]=mi.seq<y.seq?[mi,y]:[y,mi];const base=mi.wL;a.split=0;b.split=1;a.splitKey=b.splitKey='m:'+a.id;const pl=mi.work?tname(mi.work).split(' / '):null;[[a,0,b],[b,1,a]].forEach(([m,i,o])=>{m.wL=pl?(pl[i]||pl[0]).trim()+' (split work · partner on Ct '+o.court+')':base+' (split work · Ct '+a.court+' & '+b.court+')'});n++});return n}
  // "works another court at that time": a match in progress only counts if it won't be done before this one starts
  window.otherWork=function(t,mi){return allMatches().find(y=>y!==mi&&y.work===t&&y.st!=='final'&&poolDay(y.p)===poolDay(mi.p)&&(y.st==='live'?(mi.st==='live'||estimates()[mi.id]<y.m.startedAt+SL()-5*60000):overlapMs(y,mi)))};
  // assigning a team by hand (or "Use default") replaces a winner/loser choice
  window.assignWork=(function(o){return function(id,t,extra){return o.call(this,id,t,m=>{delete m.workRef;if(extra)extra(m)})}})(assignWork);
  // ---------- what could go wrong with a choice ----------
  function warn(mi,x,r){const T=planT(),over=(a,b)=>poolDay(a.p)===poolDay(b.p)&&Math.abs(T[a.id]-T[b.id])<SL();const L=allMatches();
    const t=team(x,r);if(t){if(t===mi.a||t===mi.b)return{no:tname(t)+' plays in this match.'};const c=L.find(y=>y!==mi&&y.st!=='final'&&(y.a===t||y.b===t)&&over(y,mi));if(c)return{w:tname(t)+' plays '+nameOf(c)+' on Ct '+c.court+' at that time.'};const k=L.find(y=>y!==mi&&y.st!=='final'&&y.work===t&&over(y,mi));if(k)return{w:tname(t)+' already works '+nameOf(k)+' on Ct '+k.court+' at that time.',sp:k.split==null?k:null};return{}}
    if([mi.d.a,mi.d.b].some(q=>q&&fam(mi.p)===fam(x.p)&&mi.p===x.p&&q[r]===x.n))return{no:'That team plays in this match.'};
    const who=txt(x,r,mi);const nx=L.find(y=>y.p===x.p&&[y.d.a,y.d.b].some(q=>q&&q[r]===x.n));if(nx&&over(nx,mi))return{w:who+' plays '+nameOf(nx,mi)+' on Ct '+nx.court+' at that time.'};
    if(r==='l'){const co=P().find(q=>q.format==='cons'&&q.of===x.p.id&&x.d.br<=(q.thru||2));if(co&&mi.p.id===co.id)return{w:who+' could be playing in this consolation match.'};if(co&&L.some(y=>y.p.id===co.id&&over(y,mi)))return{w:who+' could be playing a consolation match at that time.'}}
    const k=L.find(y=>y!==mi&&y.st!=='final'&&over(y,mi)&&((y.m&&y.m.workRef&&!y.m.workOverride)?(y.m.workRef.id===x.id&&y.m.workRef.r===r):(fam(y.p)===fam(x.p)&&!y.work&&String(y.wL).replace(/ \(split.*$/,'')===(r==='w'?'Winner':'Loser')+' of '+(isBr(x.p)?x.d.lab:'M'+x.n))));
    if(k)return{w:who+' is already set to work '+nameOf(k,mi)+' on Ct '+k.court+' at that time.',sp:k.split==null?k:null};return{}}
  // ---------- the picker ----------
  function choices(mi){const T=planT();const L=allMatches().filter(x=>x!==mi&&poolDay(x.p)===poolDay(mi.p)&&(x.st==='final'||T[x.id]+SL()<=T[mi.id]+5*60000)).sort((a,b)=>T[b.id]-T[a.id]||a.court-b.court);
    const c=L.filter(x=>x.court===mi.court),d=L.filter(x=>x.court!==mi.court&&(x.p.div||'')===(mi.p.div||'')),e=L.filter(x=>x.court!==mi.court&&(x.p.div||'')!==(mi.p.div||''));return[['Same court',c],[(mi.p.div||'Same')+' on other courts',d],['Other divisions',e]]}
  let F=null;
  A.wropen=d=>{const mi=findMatch(d.id);if(!mi||!can())return;if(mi.st!=='up'){toast('This match has already started. Assign a team by name instead.');return}
    const G=choices(mi),all=G.flatMap(g=>g[1]);if(!all.length){toast('No earlier match that day to pick from');return}
    const cur=mi.m&&mi.m.workRef;const T=planT();F={id:mi.id,r:cur?cur.r:'l',x:cur&&all.some(x=>x.id===cur.id)?cur.id:all[0].id};const old=document.getElementById('wrs');if(old)old.remove();
    const el=document.createElement('div');el.id='wrs';el.innerHTML=`<div class="sheet"><h3>Work team</h3><div class="sm mut">${esc(nameOf(mi))} · Ct ${mi.court} · ${fmt(estimates()[mi.id])}</div>
      <div class="wr2"><button data-r="l">Loser of</button><button data-r="w">Winner of</button></div>
      <select id="wrx">${G.filter(g=>g[1].length).map(g=>`<optgroup label="${esc(g[0])}">${g[1].map(x=>`<option value="${esc(x.id)}" ${x.id===F.x?'selected':''}>${esc(nameOf(x,mi))} · Ct ${x.court} · ${fmt(T[x.id])}${x.st==='final'?' · final':''}</option>`).join('')}</optgroup>`).join('')}</select>
      <div class="st" id="wrst"></div><div class="btns" style="margin-top:14px"><button class="btn pri" id="wrgo">Save</button>${cur?'<button class="btn" id="wrdef">Use default</button>':''}<button class="btn" id="wrno">Cancel</button></div></div>`;document.body.appendChild(el);
    const draw=()=>{const m=findMatch(F.id),x=findMatch(F.x);if(!m||!x)return;el.querySelectorAll('.wr2 button').forEach(b=>b.classList.toggle('on',b.dataset.r===F.r));const w=warn(m,x,F.r),t=team(x,F.r);const s=el.querySelector('#wrst'),g=el.querySelector('#wrgo');s.className='st '+(w.no||w.w?'bad':'ok');
      s.innerHTML=w.no?'⚠ '+esc(w.no):w.w?(w.sp?'✂️ ':'⚠ ')+esc(w.w)+(w.sp?' They would split: one player on each court.':''):t?'<b>✓ '+esc(tname(t))+'</b>':'<b>✓ '+esc(txt(x,F.r,m))+'</b><br>The team fills in when that match ends.';g.disabled=!!w.no;g.textContent=w.sp?'✂️ Save as split':w.w?'Save anyway':'Save'};
    el.addEventListener('change',e=>{if(e.target.id==='wrx'){F.x=e.target.value;draw()}});
    el.addEventListener('click',e=>{e.stopPropagation();const t=e.target;if(t===el||t.id==='wrno'){el.remove();return}if(t.dataset&&t.dataset.r){F.r=t.dataset.r;draw();return}
      if(t.id==='wrdef'){el.remove();{const q=((S.matches[F.id]||{}).splitPair);if(q&&S.matches[q])editMatch(q,m=>{delete m.splitPair})}editMatch(F.id,m=>{delete m.workRef;delete m.splitPair;m.log=(m.log||[]).concat([{k:'wk',txt:'Work team: default',by:myName()||'Admin',at:now()}])});toast('Back to the automatic work team');return}
      if(t.id==='wrgo'){draw();if(t.disabled)return;const m0=findMatch(F.id),x=findMatch(F.x);if(!m0||!x||m0.st!=='up'){el.remove();toast('This match has already started. Assign a team by name instead.');return}const s=txt(x,F.r,m0),sp=warn(m0,x,F.r).sp;el.remove();
        const pid=m0.m&&m0.m.splitPair;editMatch(F.id,m=>{delete m.workOverride;delete m.noShowTeam;if(sp)m.splitPair=sp.id;else delete m.splitPair;m.workRef={id:F.x,r:F.r};m.log=(m.log||[]).concat([{k:'wk',txt:'Work team: '+s,by:myName()||'Admin',at:now()}])});if(pid&&S.matches[pid]&&(!sp||sp.id!==pid))editMatch(pid,m=>{delete m.splitPair});if(sp)editMatch(sp.id,m=>{m.splitPair=F.id});if(window.hideUndo&&sp)hideUndo();toast((sp?'✂️ Split: Ct '+m0.court+' & Ct '+sp.court+', one player each':'✓ Work team: '+s))}});draw()};
  const st=document.createElement('style');st.textContent='#wrs{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:75;display:flex;align-items:flex-end;justify-content:center}#wrs .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px;box-sizing:border-box}#wrs h3{margin:0 0 2px}#wrs select{width:100%;box-sizing:border-box;font-size:16px;padding:10px;border:1.5px solid #cfd8dc;border-radius:10px;background:#fff;min-height:44px}.wr2{display:flex;gap:8px;margin:12px 0 8px}.wr2 button{flex:1;border:1.5px solid #cfd8dc;background:#fff;border-radius:10px;padding:10px;font-size:16px;font-weight:700;min-height:44px}.wr2 button.on{background:var(--deep);border-color:var(--deep);color:#fff}#wrs .st{border-radius:12px;padding:10px 12px;margin-top:12px;font-size:14.5px;line-height:1.35}#wrs .st.ok{background:#e8f6ec;color:#14532d}#wrs .st.bad{background:#fdecea;color:#8a1c12}';document.head.appendChild(st);
  // ---------- match screen: button in Ref controls ----------
  window.vScore=(function(o){return function(){const h=o.apply(this,arguments);try{const mi=S.sel&&findMatch(S.sel);if(!mi||!can()||mi.st!=='up')return h;const k='<input type="search" id="wsearch"';if(h.indexOf(k)<0)return h;
      return h.replace(k,()=>`<button class="btn" style="margin:2px 0 4px" data-act="wropen" data-id="${esc(mi.id)}">Winner or loser of a match…</button>`+k)}catch(e){return h}}})(vScore);
  // ---------- Team Page schedule: ✂️ on every split work row ----------
  window.vTeam=(function(o){return function(){return String(o.apply(this,arguments)).replace(/>Split work: ([^<]*?) \(split work · partner on (Ct \d+)\)</g,'>✂️ Split work: $1 · partner on $2<').replace(/>Split work: /g,'>✂️ Split work: ')}})(vTeam);
  // ---------- Team Page: "Win → / Lose →" also says the work an admin set this way ----------
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);try{const id=S.team,AM=allMatches();const nx=AM.find(m=>m.st!=='final'&&(m.a===id||m.b===id));if(!nx)return h;const X=AM.filter(m=>m.st==='up'&&m.m&&m.m.workRef&&m._wr&&m.m.workRef.id===nx.id);if(!X.length)return h;
      const add=X.map(m=>`<div class="l"><b>${m.m.workRef.r==='w'?'Win':'Lose'}</b> → work ${esc(nameOf(m,nx))} at ~${fmt(estimates()[m.id])} · Ct ${m.court}</div>`).join('');return h.replace(/(<div class="next"><div class="t">What’s next<\/div>)/,(q)=>q+add)}catch(e){return h}}})(vTeam);
  try{bump();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p17load||window.OV)return;window.__p17load=1;var s=document.createElement('script');s.src='patch17.js?v='+Date.now();document.body.appendChild(s)})();
