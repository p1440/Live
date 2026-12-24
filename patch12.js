// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch12.js (Dec 24). Loaded by patch11.js.
//  Team drops before Round 1 starts: "Withdraw + rebuild" (super admin, on the withdraw sheet of a Team Page).
//   • Round 1: that pool becomes a 3-team round robin (times on that court move up by themselves).
//   • 18U/16U Round 2: the three 4th-place pools of 3 become two modified pools of 4 (one court each, 4 slots); the third pool is removed.
//   • 14U Round 2: the 4th-place pool becomes a 2-team pool (one match).
//   • Playoffs: the bracket fed by those pools loses one seed (18U/16U Silver 18 → 17, 14U 12 → 11). Set courts carry over by round.
//   • Consolation with an odd number of teams: the best-seeded loser gets the win (bye, keeps the consolation winner's finish) and an
//     optional exhibition match is added to the schedule with the opponent left open for an admin to pick (Switch opponent). It changes nothing.
//   • 🧪 Test on a copy: does all of the above on a hidden draft (Setup → Events) and opens it, with 🎲 Play next round to fill sample scores.
//   • Reinstate on the Team Page puts every pool back exactly as it was.
//  Per-match work overrides: a consolation pool's wk = {matchNo: workRef} replaces the automatic work team (used for the 18U Day 2 plan).
//  📝 Match notes (Dec 24): every semifinal and final shows 📝 Open Note (bracket, Team Page, Live Matches, match screen). Admins edit; server: mnote_set.
//  What's next (pool cards and the Team Page): each place shows its projected first match: playoff round, ~time, court and opponent.
(function(){if(window.__p12||window.OV)return;window.__p12=1;let tries=0;
 function go(){if(!(window.__p11&&typeof A!=='undefined'&&typeof A.withdraw==='function'&&typeof wdPlan==='function'&&typeof consDefs==='function'&&typeof DEF!=='undefined')){if(++tries<300)setTimeout(go,150);return}
  const clone=x=>JSON.parse(JSON.stringify(x));
  const isBrF=p=>p.format==='bracket'||p.format==='cons'||p.format==='de';
  // ---------- 2-team pool: one match; 1st = winner, 2nd = loser ----------
  DEF.two=[{n:1,lab:'1 v 2',a:{s:0},b:{s:1},wk:null}];
  window.standings=(function(o){return function(p){if(!p||p.format!=='two')return o.apply(this,arguments);const k='st2:'+p.id;if(k in memo)return memo[k];
    const ids=[0,1].map(i=>slotTeam(p,i));const rows=ids.map((id,i)=>id?{id,seed:i+1,w:0,l:0,sw:0,sl:0,pf:0,pa:0}:null).filter(Boolean);const r=result(p,1);let complete=false;
    if(r&&rows.length===2){const W=rows.find(x=>x.id===r.winner),L=rows.find(x=>x.id===r.loser);if(W&&L){W.w=1;L.l=1;rows.splice(0,2,W,L);rows.forEach((x,i)=>x.place=i+1);complete=true}}
    return memo[k]={rows,complete}}})(standings);
  // ---------- odd consolation: best-seeded loser gets the bye; optional exhibition match (opponent picked by an admin) ----------
  const feedOf=p=>{const par=pool(p.of);if(!par)return[];return bracketDefs(par).filter(d=>d.br<=(p.thru||2))};
  window.consPairs=(function(o){return function(p){const base=o.apply(this,arguments);if(!p||!p.oddBye||!base)return base;const k='cpb:'+p.id;if(k in memo)return memo[k];
    const par=pool(p.of);const F=feedOf(p);const rs=F.map(d=>result(par,d.n));if(!rs.every(Boolean)||rs.length%2===0)return memo[k]=base;
    const seed=id=>{for(let i=0;i<psize(par);i++)if(slotTeam(par,i)===id)return i+1;return 99};const L=rs.map(r=>r.loser).sort((a,b)=>seed(a)-seed(b));const bye=L[0];
    // keep the usual pairings that don't involve the bye team; pair whoever is left best seed vs worst seed
    const keep=base.filter(pr=>pr&&pr.length===2&&pr[0]&&pr[1]&&pr[0]!==bye&&pr[1]!==bye).map(x=>x.slice());const used=new Set(keep.flat());
    const rest=L.filter(t=>t!==bye&&!used.has(t));while(rest.length>=2)keep.push([rest.shift(),rest.pop()]);
    keep.push([bye,null]);return memo[k]=keep}})(consPairs);
  window.consDefs=(function(o){return function(p){const L=o.apply(this,arguments);if(!p||!p.oddBye)return L;const k='cdb:'+p.id;if(memo[k])return memo[k];
    if(feedOf(p).length%2===0||!L.length)return memo[k]=L;const last=L[L.length-1];const m=L.length;const x=(p.sched||{})[m+1];
    const ex={n:m+1,lab:'Consolation bye · exhibition',a:{cp:m,side:0},b:{cp:m,side:1},wk:null,court:x&&x.c!=null?+x.c:last.court,stage:x&&x.sl!=null?x.sl+1:(last.stage||0)+1,br:'c',after:(last.after||[]).slice(),ex:true};
    return memo[k]=L.concat([ex])}})(consDefs);

  // ---------- per-match work overrides (Dec 24): pool.wk = {matchNo: workRef} (e.g. 18U consolations work the closest court) ----------
  window.consDefs=(function(o){return function(p){const L=o.apply(this,arguments);if(!p||!p.wk)return L;
    L.forEach(d=>{const w=p.wk[d.n];if(!w)return;d.wk=JSON.parse(JSON.stringify(w));if(w.pl&&(w.l||w.w)){const id=mid(pool(w.pl),w.l||w.w);d.after=(d.after||[]).slice();if(!d.after.includes(id))d.after.push(id)}});return L}})(consDefs);
  // exhibition row: say what it is
  const exNote=mi=>mi&&mi.d&&mi.d.ex;
  window.vScorePublic=(function(o){return function(mi){const h=o.apply(this,arguments);if(!exNote(mi))return h;return`<div class="card" style="border:2px solid #f0b429;background:#fffaf0"><b>Exhibition</b><div class="sm">${esc(mi.aL||'The top seed')} has a consolation bye and keeps the consolation winner’s finish. This match is optional and doesn’t change any place.${isAdmin()?' Admin: pick the opponent with Switch opponent.':''}</div></div>`+h}})(vScorePublic);
  // ---------- the rebuild ----------
  function withCfg(c,fn){const s0=S.cfg,m0=S.matches;S.cfg=c;bump();try{return fn()}finally{S.cfg=s0;S.matches=m0;bump()}}
  const tm=t=>{const[h,m]=String(t).split(':').map(Number);return h*60+m};
  function plan(c,id){const P=c.pools||[];const q1=P.find(q=>(q.round||1)===1&&!isBrF(q)&&(q.slots||[]).some(s=>s.t===id));
    if(!q1)return{ok:false,why:'This team isn’t in a Round 1 pool.'};if(!((q1.format==='mod'||q1.format==='rr4')&&(q1.slots||[]).length===4))return{ok:false,why:q1.name+' isn’t a 4-team pool.'};
    const AM=allMatches();const started=AM.some(mi=>mi.p.div===q1.div&&mi.m&&(mi.m.startedAt||mi.m.finishedAt)&&!mi.wdv);
    if(started)return{ok:false,why:q1.div+' has already started. After Round 1 starts, use Withdraw team (forfeits).'};
    const lines=[`<b>${esc(q1.name)}</b> becomes a 3-team round robin (each team plays 2 and works 1). Its court’s times move up.`];
    const div=q1.div,R2=P.filter(p=>p.div===div&&(p.round||1)===2&&!isBrF(p));const hit=R2.find(p=>(p.slots||[]).some(s=>s.p===q1.id&&s.place===4));
    const ops={q1:q1.id,G:[],newG:[],drop:[],br:[],cons:[]};if(!hit)return{ok:true,lines,ops};
    const G=R2.filter(p=>(p.slots||[]).length&&(p.slots||[]).every(s=>s.place===4));if(!G.includes(hit))return{ok:false,why:'Round 2 4th-place pools aren’t set up the usual way.'};
    const refs=G.flatMap(p=>p.slots).filter(s=>!(s.p===q1.id&&s.place===4));ops.G=G.map(p=>p.id);let newRefs;
    if(G.length===3&&refs.length===8){const T=[...new Set(R2.flatMap(p=>Object.values(p.sched||{}).map(x=>x.t)))].sort((a,b)=>tm(a)-tm(b)).slice(0,4);if(T.length<4)return{ok:false,why:'Round 2 times aren’t set.'};
      const occ=new Set();P.filter(p=>!G.includes(p)&&(p.day||1)===(G[0].day||1)).forEach(p=>Object.values(p.sched||{}).forEach(x=>{if(x.t)occ.add(x.c+'@'+x.t)}));
      const cand=[...new Set(G.flatMap(p=>Object.values(p.sched||{}).map(x=>+x.c)))];const pick=cand.filter(cn=>T.every(t=>!occ.has(cn+'@'+t))).slice(0,2);
      if(pick.length<2)return{ok:false,why:'Couldn’t find two open courts for the new Round 2 pools.'};
      const mk=(p,sl,cn)=>({...p,format:'mod',slots:sl,court:cn,sched:Object.fromEntries(T.map((t,i)=>[i+1,{c:cn,t}]))});
      ops.newG=[mk(G[0],refs.slice(0,4),pick[0]),mk(G[1],refs.slice(4,8),pick[1])];ops.drop=[G[2].id];
      newRefs=[[0,1],[1,1],[1,2],[0,2],[0,3],[1,3],[1,4],[0,4]].map(([g,pl])=>({p:ops.newG[g].id,place:pl}));
      lines.push(`Round 2: the 4th-place pools become <b>two pools of 4</b> (modified): ${esc(G[0].name)} on Ct ${pick[0]} and ${esc(G[1].name)} on Ct ${pick[1]}, ${fmtT(T[0])}–${fmtT(T[3])}. <b>${esc(G[2].name)}</b> is removed.`)}
    else if(G.length===1&&refs.length===2){const s1=(G[0].sched||{})[1];ops.newG=[{...G[0],format:'two',slots:refs,sched:s1?{1:s1}:G[0].sched}];newRefs=[{p:G[0].id,place:1},{p:G[0].id,place:2}];
      lines.push(`Round 2: <b>${esc(G[0].name)}</b> becomes a 2-team pool (one match${s1?', Ct '+s1.c+' at '+fmtT(s1.t):''}).`)}
    else return{ok:false,why:'Automatic rebuild works for three 4th-place pools of 3 (18U/16U) or one (14U).'};
    const gid=new Set(ops.G);P.filter(p=>p.div===div&&(p.format==='bracket'||p.format==='de')&&(p.slots||[]).some(s=>gid.has(s.p))).forEach(b=>{
      const pos=[];(b.slots||[]).forEach((s,i)=>{if(gid.has(s.p))pos.push(i)});const sl=clone(b.slots);const rm=[];pos.forEach((i,k)=>{if(k<newRefs.length)sl[i]=newRefs[k];else rm.push(i)});rm.sort((a,b)=>b-a).forEach(i=>sl.splice(i,1));
      const n0=b.size||(b.slots||[]).length;ops.br.push({id:b.id,slots:sl,size:b.size?b.size-rm.length:undefined});lines.push(`<b>${esc(b.name)}</b>: ${n0} → ${n0-rm.length} teams. Set courts carry over by round.`);
      P.filter(x=>x.of===b.id&&x.format==='cons').forEach(cp=>ops.cons.push(cp.id))});
    return{ok:true,lines,ops,q1}}
  const fmtT=t=>{const[h,m]=String(t).split(':').map(Number);return((h+11)%12+1)+':'+String(m).padStart(2,'0')+(h<12?'a':'p')};
  // apply to a config copy; returns {cfg, rec, lines} or {ok:false}
  function build(id){const c=clone(C());const pl=plan(c,id);if(!pl.ok)return pl;const o=pl.ops;const P=c.pools;const byId=x=>P.find(p=>p.id===x);
    const rec={id,at:now(),keep:[],rebuild:{pools:[],removed:[]}};const save=p=>{if(p&&!rec.rebuild.pools.some(x=>x.id===p.id))rec.rebuild.pools.push(clone(p))};
    const q=byId(o.q1);rec.pool={id:q.id,format:q.format,slots:clone(q.slots)};q.format='rr';q.slots=q.slots.filter(s=>s.t!==id);delete q.ghost;
    o.G.forEach(g=>save(byId(g)));o.br.forEach(b=>save(byId(b.id)));o.cons.forEach(x=>save(byId(x)));
    o.newG.forEach(n=>{const i=P.findIndex(p=>p.id===n.id);if(i>=0)P[i]=n});
    o.drop.forEach(d=>{const i=P.findIndex(p=>p.id===d);if(i>=0){rec.rebuild.removed.push({i,p:clone(P[i])});P.splice(i,1)}});
    // brackets: new seeds; set courts follow each match by its label (round + number)
    o.br.forEach(b=>{const p=byId(b.id);const oldD=p.sched?withCfg(C(),()=>bracketDefs(pool(b.id)).map(d=>({n:d.n,lab:d.lab}))):null;p.slots=b.slots;if(b.size!=null)p.size=b.size;
      if(oldD){const old=p.sched;const newD=withCfg(c,()=>bracketDefs(c.pools.find(x=>x.id===b.id)).map(d=>({n:d.n,lab:d.lab})));const ns={};newD.forEach(d=>{const od=oldD.find(x=>x.lab===d.lab);if(od&&old[od.n])ns[d.n]=old[od.n]});p.sched=ns}});
    o.cons.forEach(x=>{const p=byId(x);const f=withCfg(c,()=>feedOf(c.pools.find(y=>y.id===x)).length);p.size=f;if(f%2)p.oddBye=true;else delete p.oddBye});
    c.wd=(c.wd||[]).filter(x=>x.id!==id);c.wd.push(rec);
    const lines=pl.lines.slice();o.cons.forEach(x=>{const p=byId(x);if(p.oddBye)lines.push(`<b>${esc(p.name)}</b>: ${p.size} teams, so the best-seeded loser gets the win (bye) and an optional exhibition match is added with the opponent left for an admin to pick.`)});
    return{ok:true,cfg:c,rec,lines}}
  window.p1440DropPlan=id=>{const b=build(id);return b.ok?b.lines:b.why};
  A.wdrebuild=d=>{if(!isAdmin())return;const b=build(d.id);if(!b.ok){toast(b.why);return}if(!confirm('Withdraw '+tname(d.id)+' and rebuild Round 2 and the playoffs?'))return;S.modal=null;renderModal();saveCfg(b.cfg);toast('✓ '+tname(d.id)+' withdrawn. Round 2 and playoffs rebuilt.')};
  A.wdtest=async d=>{if(!(window.superView&&superView())){toast('Test copies are for the super admin.');return}const b=build(d.id);if(!b.ok){toast(b.why);return}
    const c=b.cfg;delete c.notes;delete c.locks;delete c.adminHash;c.name='TEST: '+tname(d.id)+' withdrew';c.title=c.name;const slug='drop-test-'+d.id;
    let ok=null;try{const r=await window.SB2.rpc('draft_save',{p_code:adminCode(),p_slug:slug,p_data:c});ok=r&&!r.error?r.data:null}catch(e){}
    if(ok!==true){toast('Couldn’t make the test copy. Super admin only.');return}S.modal=null;renderModal();A.evprev({s:slug});toast('🧪 Test copy: nothing in the live event changed')};
  // reinstate: put every pool back
  A.reinstate=(function(o){return function(d){const rec=(C().wd||[]).find(x=>x.id===d.id);if(!rec||!rec.rebuild)return o.apply(this,arguments);if(!isAdmin())return;
    const c=clone(C());const P=c.pools;rec.rebuild.removed.slice().sort((a,b)=>a.i-b.i).forEach(r=>{if(!P.some(p=>p.id===r.p.id))P.splice(Math.min(r.i,P.length),0,clone(r.p))});
    rec.rebuild.pools.forEach(sp=>{const i=P.findIndex(p=>p.id===sp.id);if(i>=0)P[i]=clone(sp)});
    if(rec.pool){const q=P.find(x=>x.id===rec.pool.id);if(q){q.format=rec.pool.format;q.slots=rec.pool.slots;delete q.ghost}}
    c.wd=c.wd.filter(x=>x.id!==d.id);saveCfg(c);toast(tname(d.id)+' reinstated. Every pool is back the way it was.')}})(A.reinstate);
  // ---------- withdraw is super admin only (Dec 24, Allen: until the Round 2 and playoff rules are settled) ----------
  //  Admins see no Withdraw / Reinstate buttons, and the actions refuse if they are reached any other way. Late team, forfeit and injury buttons on a match are unchanged.
  {const okWd=()=>!!(window.superView&&superView());
   ['wdmodal','withdraw','wdrebuild','reinstate'].forEach(k=>{A[k]=(function(o){return function(){if(!okWd()){S.modal=null;renderModal();toast('Only the super admin can withdraw a team. Ask the Tour Director.');return}return o.apply(this,arguments)}})(A[k])});
   window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);if(okWd())return h;
     return h.replace(/<div class="card"><h2>Injury or no-show<\/h2><div class="legend"[^>]*>[^<]*<\/div><button class="btn warn" data-act="wdmodal"[^>]*>[^<]*<\/button><\/div>/,'').replace(/<div class="btns"><button class="btn" data-act="reinstate"[^>]*>[^<]*<\/button><\/div>/,'')}})(vTeam)}
  // withdraw sheet: add the rebuild + test buttons when the team's Round 1 pool hasn't started
  window.renderModal0=(function(o){return function(){const r=o.apply(this,arguments);try{const md=S.modal;if(!md||md.t!=='withdraw')return r;const el=document.getElementById('modal');const sh=el&&el.querySelector('.sheet');if(!sh||sh.querySelector('#wdrb'))return r;
      const b=build(md.id);if(!b.ok)return r;const box=document.createElement('div');box.id='wdrb';box.style.cssText='margin:4px 0 12px;padding:10px 12px;border:2px solid #14a3a8;border-radius:12px;background:#e8f7f8';
      box.innerHTML=`<div style="font-weight:800;margin-bottom:4px">Recommended before Round 1: withdraw and rebuild</div><ul style="margin:0 0 8px 18px;padding:0;font-size:13.5px;line-height:1.4">${b.lines.map(x=>`<li>${x}</li>`).join('')}</ul>
        <div class="btns"><button class="btn pri" data-act="wdrebuild" data-id="${esc(md.id)}">Withdraw + rebuild</button>${window.superView&&superView()?`<button class="btn" data-act="wdtest" data-id="${esc(md.id)}">🧪 Test on a copy</button>`:''}</div>
        <div class="sm mut" style="margin-top:6px">Or use Withdraw team below to keep every pool as it is (their matches become forfeit wins).</div>`;
      const legend=sh.querySelector('.legend');sh.insertBefore(box,legend||sh.querySelector('.btns'))}catch(e){}return r}})(renderModal0);

  // ---------- What's next (Dec 24): each place shows its projected first match: round, time, court, opponent ----------
  const whenT=t=>{if(!t)return'time TBD';const d=new Date(t);return(new Date().toDateString()===d.toDateString()?'':d.toLocaleDateString([],{weekday:'short'})+' ')+fmt(t)};
  function proj(q,i){try{const D=defs(q);const d=D.find(x=>[x.a,x.b].some(r=>r&&r.s===i));if(!d)return'';const mi=allMatches().find(m=>m.p.id===q.id&&m.n===d.n);if(!mi)return'';
    const t=(estimates()[mi.id])||(schedTimes()[mi.id]);const o=(d.a&&d.a.s===i)?d.b:d.a;let opp='';try{opp=refLabel(q,o)}catch(e){}
    const rnd=isBr(q)?d.lab:'first match';return` · ${esc(rnd)} ~${whenT(t)} · Ct ${mi.court}${opp?' vs '+esc(opp):''}`}catch(e){return''}}
  window.whatsNext=function(p){const n=psize(p);const st=standings(p);let h='';
    for(let pl=1;pl<=n;pl++){let txt='';const team=st.complete?(st.rows[pl-1]||{}).id:null;if(p.format==='two'&&pl>2)break;
      P().forEach(q=>(q.slots||[]).forEach((s,i)=>{if(s&&s.p===p.id&&+s.place===pl)txt=`<b>${esc(q.name)}</b>${isBr(q)?' seed '+(i+1):' (as #'+(i+1)+')'}${proj(q,i)||' · '+courtsLabel(q)}`}));
      if(!txt)P().forEach(q=>(q.slots||[]).forEach(s=>{if(s&&s.rank&&(s.pools||[]).includes(p.id)&&+(s.place||2)===pl)txt='2nd-place standings: top 3 → Gold, rest → Silver'}));
      if(!txt)txt=esc((p.notes||{})[pl]||'—');
      h+=`<div class="l"><b>${ord(pl)}</b>${team?` (${esc(tname(team))})`:''} → ${txt}</div>`}
    return`<div class="next"><div class="t">What’s next</div>${h}<div class="sm mut" style="margin-top:4px">Times and courts are projected and move with the schedule.</div></div>`};
  // Team Page: the "<pool> finish" line gets the same projections, one place per line
  window.vTeam=(function(o){return function(){let h=o.apply(this,arguments);try{const id=S.team;const p=typeof teamPool==='function'?teamPool(id):null;if(!p||isBr(p)||standings(p).complete)return h;
      const re=/(<b>[^<]*finish<\/b><br><span class="sm">)([\s\S]*?)(<\/span>)/;if(!re.test(h))return h;const L=[];const n=p.format==='two'?2:psize(p);
      for(let pl=1;pl<=n;pl++){let to='';P().forEach(q=>(q.slots||[]).forEach((s2,i)=>{if(s2&&s2.p===p.id&&+s2.place===pl)to=(isBr(q)?esc(shortName(q).replace(/\s*\(.*\)/,''))+' seed '+(i+1):esc(shortName(q))+' #'+(i+1))+proj(q,i);if(s2&&s2.rank&&(s2.pools||[]).includes(p.id)&&+(s2.place||2)===pl)to='2nd-place standings (top 3 Gold)'}));if(to)L.push(`<b>${ord(pl)}</b> → ${to}`)}
      if(L.length)h=h.replace(re,(x,a,b,c)=>a+L.join('<br>')+c)}catch(e){}return h}})(vTeam);

  // ---------- 📝 match notes on every semifinal and final (Dec 24) ----------
  //  Everyone: "📝 Open Note" → pop-up with the note (default "No notes yet."). Admin + super admin: edit, save or clear it (one shared note per match).
  {const st=document.createElement('style');st.textContent='.mnl{display:inline-block;margin-top:3px;font-size:12.5px;font-weight:800;color:var(--deep);text-decoration:underline;cursor:pointer}.mnl.has{color:#a15c00}.bm .mnl{margin-top:1px}.mnc{border:2px solid #f0b429;background:#fffaf0}#mnsheet{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:75;display:flex;align-items:flex-end;justify-content:center}#mnsheet .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px;max-height:88vh;overflow:auto}#mnsheet .tx{white-space:pre-wrap;font-size:16px;line-height:1.4;background:#f7f9fa;border-radius:12px;padding:12px;margin:8px 0}#mnsheet textarea,#mnsheet input{width:100%;box-sizing:border-box;font-size:16px;border:1.5px solid #cfd8dc;border-radius:10px;padding:9px;margin:6px 0}#mnsheet textarea{min-height:110px}';document.head.appendChild(st)}
  const isNM=mi=>!!(mi&&mi.p&&(mi.p.format==='bracket'||mi.p.format==='de')&&/^(Semifinal|Final)\b/.test((mi.d&&mi.d.lab)||''));
  const mnote=id=>((C()||{}).mnotes||{})[id];
  const mnLink=id=>{const n=mnote(id);return`<span class="mnl${n?' has':''}" data-act="mnote" data-id="${esc(id)}">📝 ${n?'Open Note (1)':'Open Note'}</span>`};
  const whenN=t=>{try{return new Date(t).toLocaleString([],{weekday:'short',hour:'numeric',minute:'2-digit'})}catch(e){return''}};
  A.mnote=d=>{const mi=findMatch(d.id);if(!mi)return;let x=document.getElementById('mnsheet');if(x)x.remove();x=document.createElement('div');x.id='mnsheet';const n=mnote(d.id);const adm=isAdmin()&&!(window.EVMODE&&EVMODE.kind);
    const nm=(()=>{try{return localStorage.getItem('p1440tdname')||''}catch(e){return''}})();
    x.innerHTML=`<div class="sheet"><h3 style="margin:0 0 2px">📝 ${esc(mi.p.name)} · ${esc(mi.d.lab)}</h3><div class="sm mut">Ct ${mi.court}${mi.a&&mi.b?' · '+esc(tname(mi.a))+' vs '+esc(tname(mi.b)):''}</div>
      <div class="tx">${n?esc(n.txt):'<span class="mut">No notes yet.</span>'}</div>${n?`<div class="sm mut">Updated by <b>${esc(n.by)}</b> · ${whenN(n.at)}</div>`:''}
      ${adm?`<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><div class="sm" style="font-weight:800">Admin: edit this note</div><textarea id="mn_t" maxlength="600" placeholder="e.g. This match may start later due to rest time.">${esc(n?n.txt:'')}</textarea><input id="mn_b" maxlength="60" placeholder="Your name (shows on the note)" value="${esc(nm)}"><div class="btns"><button class="btn pri" id="mn_s">Save</button>${n?'<button class="btn" id="mn_c" style="color:#b42318">Clear note</button>':''}<button class="btn" id="mn_x">Close</button></div></div>`:'<div class="btns" style="margin-top:12px"><button class="btn" id="mn_x">Close</button></div>'}</div>`;
    document.body.appendChild(x);
    const save=async txt=>{const by=((document.getElementById('mn_b')||{}).value||'').trim();if(txt&&!by){toast('Add your name so people know who wrote it');return}
      try{localStorage.setItem('p1440tdname',by)}catch(e){}let r=null;try{const q=await window.SB2.rpc('mnote_set',{p_code:adminCode(),p_match:d.id,p_txt:txt,p_by:by});r=q&&!q.error?q.data:null}catch(e){}
      if(!r||!r.ok){toast(r&&r.err==='code'?'Your admin code no longer works. Sign in again.':'Not saved. Check your connection.');return}S.cfg.mnotes=r.mnotes;bump();x.remove();render();toast(txt?'📝 Note saved':'Note cleared')};
    x.onclick=e=>{const id=e.target.id;if(e.target===x||id==='mn_x')x.remove();else if(id==='mn_s')save(((document.getElementById('mn_t')||{}).value||'').trim());else if(id==='mn_c'&&confirm('Clear this note for everyone?'))save('')}};
  // match screen (public and scorer): note card at the top
  const card=mi=>{if(!isNM(mi))return'';const n=mnote(mi.id);return`<div class="card mnc" data-act="mnote" data-id="${esc(mi.id)}" style="cursor:pointer"><b>📝 ${n?'Note':'Open Note'}</b><div class="sm" style="margin-top:2px">${n?esc(String(n.txt).slice(0,140))+(String(n.txt).length>140?'…':''):'<span class="mut">No notes yet.</span>'}</div></div>`};
  window.vScorePublic=(function(o){return function(mi){const h=o.apply(this,arguments);return card(mi)+h}})(vScorePublic);
  window.vScore=(function(o){return function(){const h=o.apply(this,arguments);try{if(!canScore())return h;const mi=S.sel&&findMatch(S.sel);return mi?card(mi)+h:h}catch(e){return h}}})(vScore);
  // bracket boxes, Team Page schedule rows, Live Matches rows: "📝 Open Note" under every semifinal and final
  window.render=(function(o){return function(){const r=o.apply(this,arguments);try{document.querySelectorAll('.bm[data-id],.sched-row[data-id],.lvr[data-id]').forEach(el=>{const id=el.dataset.id;if(el.querySelector('.mnl'))return;const mi=findMatch(id);if(!isNM(mi))return;
      const w=document.createElement('div');w.innerHTML=mnLink(id);const tgt=el.classList.contains('bm')?(el.querySelector('.bf')||el):(el.querySelector('.sp')||el);if(el.classList.contains('bm'))tgt.appendChild(document.createElement('br'));tgt.appendChild(w.firstChild.nodeType===1?w.firstChild:w)})}catch(e){}return r}})(render);
  // ---------- 🧪 test copies: 🎲 play the next round with sample scores (in memory only) ----------
  A.simnext=()=>{const M=window.EVMODE;if(!M||M.kind!=='draft')return;let n=0;const t0=Date.now();
    const L=allMatches().filter(mi=>mi.a&&mi.b&&mi.st!=='final'&&!(mi.d&&mi.d.ex));
    L.forEach(mi=>{const aw=Math.random()<.55;const lo=()=>12+Math.floor(Math.random()*8);const three=Math.random()<.3;
      const sets=three?[aw?[21,lo()]:[lo(),21],aw?[lo(),21]:[21,lo()],aw?[15,8]:[8,15]]:[aw?[21,lo()]:[lo(),21],aw?[21,lo()]:[lo(),21],[0,0]];
      M.m[mi.id]={sets,timeouts:[],startedAt:t0+n*1000,finishedAt:t0+n*1000+500};n++});
    bump();render();toast(n?`🎲 ${n} matches filled with sample scores (not saved)`:'Nothing left to play')};
  A.simclear=()=>{const M=window.EVMODE;if(!M||M.kind!=='draft')return;M.m={};bump();render();toast('Sample scores cleared')};
  window.render=(function(o){return function(){const r=o.apply(this,arguments);try{const M=window.EVMODE;let b=document.getElementById('simbar');
      if(M&&M.kind==='draft'&&/^drop-test-/.test(M.slug||'')){if(!b){b=document.createElement('div');b.id='simbar';b.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;display:flex;gap:8px;background:#0a202c;padding:8px;border-radius:99px;box-shadow:0 8px 24px rgba(0,0,0,.35)';
          b.innerHTML='<button class="btn pri" data-act="simnext" style="border-radius:99px">🎲 Play next round</button><button class="btn" data-act="simclear" style="border-radius:99px">Clear</button>';document.body.appendChild(b)}}
      else if(b)b.remove()}catch(e){}return r}})(render);
  try{bump();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p13load||window.OV)return;window.__p13load=1;var s=document.createElement('script');s.src='patch13.js?v='+Date.now();document.body.appendChild(s)})();
