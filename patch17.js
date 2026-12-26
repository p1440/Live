// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch17.js (Dec 26). Loaded by patch16.js. Super admin → Setup.
//  • Tabs in Setup: jump straight to one playoff, Round 1, Round 2, Teams…
//  • Playoff seeds: every seed has a number box and a drag handle. Change the number or drag, the others shift. Each row keeps the team's Round 2 finish.
//  • Team out: the last seed can be taken out (18 → 17 teams), or replaced by a Silver seed (Silver then has one fewer team).
//  • Nothing changes for anyone until Save. Works until the first match of that playoff starts.
//  Stored: slots in the new order + size; seed0 = the automatic order, courts and consolation (for "Back to automatic seeds"); out = teams taken out.
//  Matches keep their court and time by position in the bracket (round size + place in the round), because match numbers shift when a play-in goes away.
(function(){if(window.__p17||window.OV)return;window.__p17=1;let tries=0;
 function go(){if(!(window.__p16&&window.__p12&&window.__p8&&typeof A!=='undefined'&&typeof vSetup==='function'&&typeof courtConflicts==='function'&&typeof consDefs==='function'&&window.superView&&typeof window.splitMate==='function')){if(++tries<300)setTimeout(go,150);return}
  const st=document.createElement('style');st.textContent='.sdtabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.sdtabs button{border:1.5px solid #cfd8dc;background:#fff;border-radius:99px;padding:8px 13px;font-size:14px;font-weight:700;color:var(--deep);min-height:38px}.sdtabs button.on{background:var(--deep);border-color:var(--deep);color:#fff}.sdl{position:relative;margin-top:10px}.sdr{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line);background:#fff;position:relative}.sdr.mv{background:#fff8e6}.sdr.drag{z-index:5;box-shadow:0 8px 22px rgba(0,0,0,.22);border-radius:10px}.sdr input{width:52px!important;flex:none;text-align:center;font-size:18px!important;font-weight:800;padding:8px 2px!important;border:1.5px solid #cfd8dc;border-radius:10px;min-height:44px;box-sizing:border-box}.sdr .nm{flex:1;min-width:0}.sdr .nm b{display:block;font-size:15px;line-height:1.2}.sdr .fin{font-size:12.5px;color:#17707a;font-weight:700;margin-top:2px}.sdr .was{color:#a15c00}.sdh{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:22px;color:#78909c;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.sdlast{border:2px solid #f0b429;background:#fffaf0;border-radius:12px;padding:12px;margin-top:12px}.sdlast .btn,.sdlast select{width:100%;margin-top:8px;box-sizing:border-box;min-height:44px;text-align:left;font-size:15px}.sdbar{position:fixed;left:12px;right:12px;bottom:14px;z-index:30;max-width:560px;margin:0 auto;background:var(--ink);color:#fff;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:8px;box-shadow:0 8px 24px rgba(0,0,0,.3)}.sdbar .sp{flex:1;font-size:14px;font-weight:700}#sdask{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:75;display:flex;align-items:flex-end;justify-content:center}#sdask .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px;max-height:88vh;overflow:auto;box-sizing:border-box}#sdask ul{margin:8px 0 8px 18px;padding:0;font-size:14.5px;line-height:1.4}#sdask .m{border-top:1px solid var(--line);padding:7px 0;font-size:14px;line-height:1.35}#sdask .bad{background:#fdecea;color:#8a1c12;border-radius:12px;padding:10px 12px;margin:10px 0;font-size:14.5px}';document.head.appendChild(st);
  const J=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>canon(a)===canon(b);
  const ok=()=>superView()&&!(window.EVMODE&&EVMODE.kind==='past');
  const brs=()=>P().filter(p=>p.format==='bracket');const cons=(c,id)=>c.pools.filter(x=>x.of===id&&x.format==='cons');
  const begun=id=>allMatches().some(m=>(m.p.id===id||m.p.of===id)&&m.m&&(m.m.startedAt||m.m.finishedAt));
  const silverOf=p=>/gold/i.test(p.name)?brs().find(q=>q.div===p.div&&/silver/i.test(q.name)):null;
  function withCfg(c,fn){const s=S.cfg,k=memo;S.cfg=c;memo={};try{return fn()}finally{S.cfg=s;memo=k}}
  // split work set by the rebuild: p.sp = [[match, partner match, match whose loser works both]]. A team picked by an admin comes first.
  let depth=0;window.allMatches=(function(o){return function(){let L;depth++;try{L=o.apply(this,arguments)}finally{depth--}if(depth||L._sp)return L;L._sp=1;let ch=false;P().forEach(p=>(p.sp||[]).forEach(([x,y,r])=>{const A=L.find(m=>m.id===mid(p,x)),B=L.find(m=>m.id===mid(p,y)),R=L.find(m=>m.id===mid(p,r));if(!A||!B||!R)return;const q=result(p,r),t=q?q.loser:null;
      if([A,B].some(m=>m.m&&(m.m.workOverride||m.m.workRef||(m.m.workTeam&&m.m.workTeam!==t))))return;ch=true;const[a,b]=A.seq<B.seq?[A,B]:[B,A],n=t?tname(t).split(' / '):null;a.split=0;b.split=1;a.splitWith=a.splitOf=b.splitWith=b.splitOf=null;a.splitKey=b.splitKey='m:'+a.id;
      [[a,0,b],[b,1,a]].forEach(([m,i,z])=>{m.work=m.defW=t;m.wPending=!t;m.wLab=null;m.wL=n?(n[i]||n[0]).trim()+' (split work · partner on Ct '+z.court+')':'Loser of '+R.d.lab+' (split work · Ct '+a.court+' & '+b.court+')';m.d={...m.d,after:[...new Set([...(m.d.after||[]),R.id])]}})}));
    // an optional exhibition with no opponent picked never holds up the matches after it on that court
    L.filter(m=>m.d.ex&&m.st==='up'&&m.a&&!m.b).forEach(m=>{const i=L.indexOf(m);let j=-1;L.forEach((x,k)=>{if(k>i&&x.court===m.court&&poolDay(x.p)===poolDay(m.p))j=k});if(j>i){L.splice(i,1);L.splice(j,0,m);L.forEach((x,k)=>x.seq=k);ch=true}});
    if(ch)['pt','ta','ti','est','cfx','sch','sk'].forEach(k=>delete memo[k]);return L}})(allMatches);
  // odd consolation: the best-seeded loser always gets the bye, in the last (exhibition) match. Same pairing rules as patch6 for everyone else.
  window.consPairs=(function(o){return function(p){if(!p||!p.oddBye)return o.apply(this,arguments);const k='cp17:'+p.id;if(k in memo)return memo[k];memo[k]=null;const par=pool(p.of);if(!par)return null;const F=bracketDefs(par).filter(d=>d.br<=(p.thru||2)),rs=F.map(d=>result(par,d.n));if(!rs.every(Boolean))return null;if(rs.length%2===0)return memo[k]=o.apply(this,arguments);
    const seed=id=>{for(let i=0;i<psize(par);i++)if(slotTeam(par,i)===id)return i+1;return 99};const lost={},pl={};F.forEach((d,i)=>{const r=rs[i];lost[r.loser]=d.slot;[r.a,r.b].forEach(t=>(pl[t]=pl[t]||[]).push(d.slot))});const all=rs.map(r=>r.loser).sort((a,b)=>seed(a)-seed(b)),bye=all.shift(),n=all.length,ix={};all.forEach((t,i)=>ix[t]=i);
    const mx=Math.max(...F.map(d=>d.slot)),early=p.breakMin?0:Object.values(p.sched||{}).filter(x=>x.sl===mx+1).length,club=id=>(((C().teams||[]).find(t=>t.id===id)||{}).club||'').trim().toLowerCase();
    const met=new Set();P().filter(q=>q.div===par.div&&!q.of).forEach(q=>defs(q).forEach(d=>{const r=result(q,d.n);if(r){met.add(r.a+'|'+r.b);met.add(r.b+'|'+r.a)}}));
    let best=null;const less=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return false};const rec=(rem,L,c)=>{if(best&&less(best.c.slice(0,2),c.slice(0,2)))return;if(!rem.length){const cc=[c[0],c[1],Math.max(0,early-L.filter(([a,b])=>lost[a]<mx&&lost[b]<mx).length),c[2]];if(!best||less(cc,best.c))best={c:cc,L};return}
      const a=rem[0];for(let j=rem.length-1;j>0;j--){const b=rem[j];rec(rem.filter((_,x)=>x&&x!==j),[...L,[a,b]],[c[0]+(met.has(a+'|'+b)?1:0),c[1]+(club(a)&&club(a)===club(b)?1:0),c[2]+Math.abs(ix[a]+ix[b]-(n-1))])}};rec(all,[],[0,0,0]);
    const tired=t=>{const s=(pl[t]||[]).slice().sort((a,b)=>b-a);if(s[0]!==mx)return 0;let q=1;while(s[q]===s[0]-q)q++;return q};
    return memo[k]=best.L.map((x,i)=>({x,i,m:Math.max(tired(x[0]),tired(x[1])),s:tired(x[0])+tired(x[1])})).sort((a,b)=>(a.m-b.m)||(a.s-b.s)||(a.i-b.i)).map(y=>y.x).concat([[bye,null]])}})(consPairs);
  // ---------- the draft (nothing is saved until Save) ----------
  let D=null; // {base: canon of the saved seeds, q:{poolId:{slots,out}}}
  const snap=()=>Object.fromEntries(brs().map(p=>[p.id,{slots:J(p.slots||[]),out:J(p.out||[])}]));
  const cur=id=>(D?D.q:snap())[id];
  const full=p=>(p.seed0&&p.seed0.size)||psize(p),MINUS=2; // at most two teams fewer than planned: past that, work teams start to clash
  const edit=()=>{if(!D){const q=snap();D={base:canon(q),q}}return D.q};
  const dirty=()=>!!D&&canon(D.q)!==D.base;
  const team=s=>{if(!s)return null;if(s.t)return s.t;if(s.rank){const r=rankTable(s);return r.complete?((r.rows[s.i]||{}).id||null):null}return placeTeam(s.p,s.place)};
  const pn=(pl,q)=>{const n=String(shortName(q)),m=n.match(/^R(\d+) (.*)$/);return m?`Round ${m[1]}: ${ord(pl)} of ${m[2]}`:ord(pl)+' of '+n};
  const fin=s=>{if(!s)return'Open';if(s.t)return'Picked by hand';if(s.rank){const r=rankTable(s),row=r.complete&&r.rows[s.i];return row&&row.pool?pn(s.place||2,row.pool):`Round 2: #${s.i+1} of the 2nd-place teams`}const q=pool(s.p);return q?pn(s.place,q):'?'};
  const nameOf=s=>{const t=team(s);return t?tname(t):'Not decided yet'};
  const auto=p=>(p.seed0&&p.seed0.slots)||p.slots||[];
  const wasSeed=(p,s)=>{const i=auto(p).findIndex(x=>same(x,s));return i<0?null:i+1};
  function move(id,i,to){const q=edit()[id];to=Math.max(0,Math.min(q.slots.length-1,to));if(!q.slots[i]||i===to)return;const[x]=q.slots.splice(i,1);q.slots.splice(to,0,x)}
  // ---------- config with these seeds ----------
  const posKey=(p,d)=>d.sz+':'+d.k;
  const defsIn=(c,id)=>withCfg(c,()=>J(bracketDefs(c.pools.find(p=>p.id===id)).map(d=>({n:d.n,lab:d.lab,sz:d.sz,k:d.k,br:d.br,wk:d.wk}))));
  function build(q){const c=clone(C());const map={};
    Object.keys(q).forEach(id=>{const p=c.pools.find(x=>x.id===id);if(!p)return;const now0={slots:p.slots||[],out:p.out||[]};if(same(now0,q[id]))return;
      // the automatic setup, kept once so sizes, courts and consolation can always be worked out from it
      if(!p.seed0)p.seed0={slots:J(p.slots||[]),size:psize(p),sched:J(p.sched||null),cons:Object.fromEntries(cons(c,id).map(x=>[x.id,{size:x.size,thru:x.thru||2,wk:J(x.wk||null),oddBye:!!x.oddBye}]))};
      const o=p.seed0,c0=clone(c),p0=c0.pools.find(x=>x.id===id);p0.slots=J(o.slots);p0.size=o.size;if(o.sched)p0.sched=J(o.sched);else delete p0.sched;const D0=defsIn(c0,id),D1=defsIn(c,id);
      p.slots=J(q[id].slots);p.size=p.slots.length;if(q[id].out.length)p.out=J(q[id].out);else delete p.out;const at=n=>D0.find(d=>d.n===+n);
      // two passes: courts first need the new match numbers, which only depend on the size
      const Dn=defsIn(c,id),num=n=>{const d=at(n);const e=d&&Dn.find(x=>x.sz===d.sz&&x.k===d.k);return e?e.n:null};
      if(o.sched){const s={};Dn.forEach(d=>{const e=D0.find(x=>x.sz===d.sz&&x.k===d.k);if(e&&o.sched[e.n])s[d.n]=J(o.sched[e.n])});
        // a match that goes away leaves its time open: the later matches on that court keep their planned times (nobody is asked to come earlier)
        const PT=withCfg(c0,()=>({...planT()}));D0.filter(d=>!Dn.some(x=>x.sz===d.sz&&x.k===d.k)).forEach(d=>{const g=o.sched[d.n];if(!g)return;Dn.filter(x=>s[x.n]&&+s[x.n].c===+g.c&&s[x.n].sl>g.sl).sort((x,y)=>s[x.n].sl-s[y.n].sl).forEach((nx,k)=>{if(s[nx.n].t)return;
          const e=D0.find(x=>x.sz===nx.sz&&x.k===nx.k),t=e&&PT[id+'-'+e.n];if(!t)return;s[nx.n].t=hhmm(t);if(k)s[nx.n].soft=1})});p.sched=s;
        // that court's next match has nobody waiting to work it, and every other loser already works: the nearest court's work team splits (✂️ one player each)
        delete p.sp;const sp=[],D2=defsIn(c,id);D0.filter(d=>!Dn.some(x=>x.sz===d.sz&&x.k===d.k)).forEach(d=>{const g=o.sched[d.n];if(!g||g.sl!==0)return;const on=q=>Object.keys(s).map(Number).filter(n=>+s[n].c===+q).sort((x,y)=>s[x].sl-s[y].sl);const G=on(g.c)[0],e=D2.find(x=>x.n===G);if(!e||!e.wk||e.wk.s!=null||e.wk.l||e.wk.w)return;
          const m=Object.keys(s).map(Number).filter(n=>n!==G&&s[n].sl===s[G].sl&&!sp.some(z=>z.includes(n))&&on(s[n].c).indexOf(n)>0).sort((x,y)=>Math.abs(s[x].c-g.c)-Math.abs(s[y].c-g.c))[0];if(!m)return;const l=on(s[m].c);sp.push([G,m,l[l.indexOf(m)-1]])});if(sp.length)p.sp=sp}
      map[id]=Object.fromEntries(D1.map(d=>{const e=Dn.find(x=>x.sz===d.sz&&x.k===d.k);return[id+'-'+d.n,e?id+'-'+e.n:null]}));
      cons(c,id).forEach(x=>{const z=o.cons[x.id];if(!z)return;const minSz=Math.min(...D0.filter(d=>d.br<=z.thru).map(d=>d.sz));const feed=Dn.filter(d=>d.sz>=minSz);x.thru=Math.max(...feed.map(d=>d.br));x.size=feed.length;
        if(feed.length%2)x.oddBye=true;else delete x.oddBye;
        if(z.wk){x.wk=J(z.wk);Object.keys(x.wk).forEach(n=>{const w=x.wk[n];if(w&&w.pl===id)['l','w'].forEach(k=>{if(typeof w[k]==='number')w[k]=num(w[k])})})}})
      if(same(p.slots,o.slots)&&p.size===o.size&&!p.out){delete p.seed0;delete p.sp}});
    return{cfg:c,map}}
  // ---------- hand-set courts, times and work teams follow their match when numbers shift ----------
  const HK=['court','time','workOverride','noShowTeam','workRef','splitPair','swapA','swapB','late'];
  function moveHand(map){const M={};Object.values(map).forEach(m=>Object.entries(m).forEach(([a,b])=>{if(a!==b)M[a]=b}));if(!Object.keys(M).length||(window.EVMODE&&EVMODE.kind))return;
    const src=S.matches,fix=id=>id in M?M[id]:id,pick=m=>{const o={};if(m)HK.forEach(k=>{if(m[k]!=null)o[k]=J(m[k])});if(o.splitPair){const f=fix(o.splitPair);if(f)o.splitPair=f;else delete o.splitPair}if(o.workRef){const f=fix(o.workRef.id);if(f)o.workRef.id=f;else delete o.workRef}return o};
    const want={};Object.keys(src).forEach(id=>{const m=src[id];if(!m||m.startedAt||m.finishedAt)return;const o=pick(m),to=fix(id);if(id in M&&!(id in want))want[id]=want[id]||{};if(to&&Object.keys(o).length)want[to]=o});
    Object.keys(want).forEach(id=>{const have={};HK.forEach(k=>{if(src[id]&&src[id][k]!=null)have[k]=src[id][k]});if(same(have,want[id]))return;editMatch(id,m=>{HK.forEach(k=>delete m[k]);Object.assign(m,J(want[id]))})})}
  // 📝 notes on semifinals and finals move with their match too (server: mnote_set)
  async function moveNotes(map){if(window.EVMODE&&EVMODE.kind)return;const N=(C()||{}).mnotes||{},want={};Object.values(map).forEach(m=>Object.entries(m).forEach(([a,b])=>{if(a===b||!N[a])return;if(!(a in want))want[a]=null;if(b)want[b]=N[a]}));let bad=false;
    for(const id of Object.keys(want)){const n=want[id];let r=null;try{const q=await window.SB2.rpc('mnote_set',{p_code:adminCode(),p_match:id,p_txt:n?n.txt:'',p_by:n?n.by:''});r=q&&!q.error?q.data:null}catch(e){}if(r&&r.ok){S.cfg={...S.cfg,mnotes:r.mnotes}}else bad=true}
    if(Object.keys(want).length){bump();render();if(bad)toast('⚠ Check the 📝 notes on the semifinals and final')}}
  // ---------- Setup: seed card ----------
  const rowsHTML=(p,q)=>q.slots.map((s,i)=>{const w=wasSeed(p,s),ch=w!==i+1;return`<div class="sdr${ch?' mv':''}" data-i="${i}"><input type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" aria-label="Seed" data-sdn="${esc(p.id)}" data-i="${i}" value="${i+1}"${begun(p.id)?' disabled':''}><div class="nm"><b>${esc(nameOf(s))}</b><div class="fin">${esc(fin(s))}${ch?`<span class="was"> · ${w?'was #'+w:'moved up from Silver'}</span>`:''}</div></div>${begun(p.id)?'':`<div class="sdh" data-sdh="${esc(p.id)}" data-i="${i}" title="Drag">≡</div>`}</div>`}).join('');
  function card(p){const q=cur(p.id),n=q.slots.length,lock=begun(p.id),last=q.slots[n-1],T=q.slots.every(s=>team(s)),sv=silverOf(p),sq=sv&&cur(sv.id);
    let h=`<div class="card" data-sec="b:${esc(p.id)}"><h2>${esc(p.name)} · ${n} teams</h2><div class="legend" style="margin:-4px 0 0">${lock?'🔒 This playoff has started, so seeds are locked. Use Forfeit or Injury retirement on the match.':'Change a number or drag ≡ to move a team. The others shift. Nobody sees it until you tap Save.'}${T?'':' Names fill in when Round 2 is final.'}</div><div class="sdl" data-pid="${esc(p.id)}">${rowsHTML(p,q)}</div>`;
    if(!lock){const canUp=sq&&!begun(sv.id)&&sq.slots.length>full(sv)-MINUS;
      h+=`<div class="sdlast"><b>Is a team out?</b><div class="sm" style="margin-top:3px">First move them to #${n}. Now #${n}: <b>${esc(last?nameOf(last):'Open')}</b></div>`+
        (T?`${n>full(p)-MINUS?`<button class="btn" data-act="sdout" data-id="${esc(p.id)}">Take out #${n} and play with ${n-1} teams</button>`:''}`+
          (canUp?`<select id="sdup" aria-label="Silver team to move up">${sq.slots.map((s,i)=>`<option value="${i}">Silver #${i+1}: ${esc(nameOf(s))}</option>`).join('')}</select><button class="btn" data-act="sdup" data-id="${esc(p.id)}">Take out #${n} and move this Silver team up to #${n}</button><div class="legend">Silver then plays with ${sq.slots.length-1} teams.</div>`:''):'<div class="legend">You can take a team out once Round 2 is final.</div>')+'</div>'}
    if(q.out.length)h+=`<div style="margin-top:12px"><b>Out</b>${q.out.map((s,i)=>`<div class="sdr"><div class="nm"><b>${esc(nameOf(s))}</b><div class="fin">${esc(fin(s))}</div></div>${lock?'':`<button class="btn" data-act="sdback" data-id="${esc(p.id)}" data-i="${i}">Put back</button>`}</div>`).join('')}</div>`;
    if(!lock&&(p.seed0||dirty()))h+=`<div class="btns"><button class="btn" data-act="sdauto" data-id="${esc(p.id)}">Back to automatic seeds</button></div>`;
    return h+'</div>'}
  // ---------- Setup tabs ----------
  const tabs=()=>[['event','Event'],['teams','Teams'],...brs().map(p=>['b:'+p.id,p.name.replace(/ Playoffs?$/,'')+(/Gold|Silver/.test(p.name)?'':' Playoffs')]),['r1','Round 1'],['r2','Round 2'],['build','Rebuild']];
  A.stab=d=>{S.stab=d.v;render();window.scrollTo(0,0)};
  window.vSetup=(function(o){return function(){const h=o.apply(this,arguments);if(!superView())return h;try{const L=tabs();if(!L.some(x=>x[0]===S.stab))S.stab='event';const T=S.stab;
      if(D&&!dirty()&&canon(snap())!==D.base)D=null;
      const t=document.createElement('template');t.innerHTML=h;const keep=[];
      [...t.content.children].forEach(el=>{const pe=el.querySelector('[data-chg="pool"]'),h2=((el.querySelector('h2')||{}).textContent||'');let s='event';
        if(pe){const p=pool(pe.dataset.id);s=!p?'event':p.format==='bracket'?'b:'+p.id:(p.round||1)===1?'r1':(p.round||1)===2?'r2':'event'}
        else if(/^Teams/.test(h2))s='teams';else if(/^(Round 1 pools|Round 2 pools|Playoffs \()/.test(h2))s='build';else if(/^Filled automatically/.test(((el.querySelector('.sm')||{}).textContent||'')))s='x';
        if(s===T)keep.push([el,pe])});
      let b='';if(T.startsWith('b:')){const p=pool(T.slice(2));b=card(p);const x=keep[0]&&keep[0][0];if(x&&!dirty()&&!p.seed0){b+=`<details class="card" ${S.sdo?'open':''}><summary data-act="sdo" style="font-weight:700">Name, day, courts and pick by hand</summary>${x.innerHTML}</details>`}}
      else{b=keep.map(k=>k[0].outerHTML).join('');if(T==='build')b='<div class="card" style="border:2px solid #b42318"><b>⚠ Careful</b><div class="sm">These buttons replace pools, courts and times that are already set.</div></div>'+b}
      return`<div class="sdtabs">${L.map(([k,l])=>`<button data-act="stab" data-v="${esc(k)}" class="${k===T?'on':''}">${esc(l)}</button>`).join('')}</div>`+b+(dirty()?'<div style="height:84px"></div><div class="sdbar"><div class="sp">Seeds not saved yet</div><button class="btn" data-act="sdcancel">Cancel</button><button class="btn pri" data-act="sdsave">Save</button></div>':'')}catch(e){console.error(e);return h}}})(vSetup);
  A.sdo=()=>{S.sdo=!S.sdo};
  const again=()=>{const a=document.activeElement;if(a&&a.dataset&&a.dataset.sdn)a.blur();render()};
  const guard=id=>{if(!ok())return false;if(begun(id)){toast('This playoff has started. Seeds are locked.');again();return false}return true};
  document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sdn)setTimeout(()=>{try{t.select()}catch(x){}},0)});
  document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&t&&t.dataset&&t.dataset.sdn)t.blur()});
  document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.sdn)return;const id=t.dataset.sdn,i=+t.dataset.i,v=parseInt(t.value,10);const n=cur(id).slots.length;if(!guard(id))return;
    if(!(v>=1&&v<=n))toast('Use a number from 1 to '+n);else move(id,i,v-1);setTimeout(again,0)});
  // ---------- drag ----------
  let G=null;window.typing=(function(o){return function(){return !!G||o.apply(this,arguments)}})(typing);
  document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.sdh');if(!h||G||(e.button&&e.button!==0))return;const id=h.dataset.sdh;const a=document.activeElement;if(a&&a.dataset&&a.dataset.sdn)a.blur();if(!guard(id))return;e.preventDefault();
    const list=h.closest('.sdl'),R=[...list.querySelectorAll('.sdr')],i=+h.dataset.i;if(!R[i])return;G={id,i,to:i,R,y0:e.clientY,s0:window.scrollY,y:e.clientY,pid:e.pointerId,mid:R.map(r=>r.offsetTop+r.offsetHeight/2),h:R[i].offsetHeight};R[i].classList.add('drag');G.t=setInterval(tick,16)});
  function place(){if(!G)return;const dy=G.y-G.y0+window.scrollY-G.s0,c=G.mid[G.i]+dy;let to=G.i;G.mid.forEach((m,k)=>{if(k<G.i&&c<m)to=Math.min(to,k);if(k>G.i&&c>m)to=Math.max(to,k)});G.to=to;
    G.R.forEach((r,k)=>{r.style.transform=k===G.i?`translateY(${dy}px)`:k>G.i&&k<=to?`translateY(${-G.h}px)`:k<G.i&&k>=to?`translateY(${G.h}px)`:'';const b=r.querySelector('input');if(b)b.value=(k===G.i?to:k>G.i&&k<=to?k-1:k<G.i&&k>=to?k+1:k)+1})}
  function tick(){if(!G)return;const H=window.innerHeight,z=110;const v=G.y<z+60?-(z+60-G.y)/9:G.y>H-z?(G.y-H+z)/9:0;if(v){window.scrollBy(0,Math.max(-14,Math.min(14,v)));place()}}
  const drop=yes=>{if(!G)return;const g=G;G=null;clearInterval(g.t);if(yes&&g.to!==g.i)move(g.id,g.i,g.to);render()};
  document.addEventListener('pointermove',e=>{if(!G||e.pointerId!==G.pid)return;G.y=e.clientY;place()});
  document.addEventListener('pointerup',e=>{if(G&&e.pointerId===G.pid)drop(true)});document.addEventListener('pointercancel',e=>{if(G&&e.pointerId===G.pid)drop(false)});
  // ---------- team out / move up / put back ----------
  A.sdout=d=>{if(!guard(d.id))return;const q=edit()[d.id];q.out.push(q.slots.pop());render()};
  A.sdup=d=>{if(!guard(d.id))return;const sv=silverOf(pool(d.id));const e=document.getElementById('sdup');if(!sv||!e||!guard(sv.id))return;const i=+e.value,Q=edit(),q=Q[d.id],s=Q[sv.id];if(!s.slots[i])return;q.out.push(q.slots.pop());q.slots.push(s.slots.splice(i,1)[0]);if(e.blur)e.blur();render()};
  A.sdback=d=>{if(!guard(d.id))return;const p=pool(d.id),q=edit()[d.id],mx=full(p);if(q.slots.length>=mx){toast('This playoff is full at '+mx+' teams. Take one out first, or go back to automatic seeds.');return}q.slots.push(q.out.splice(+d.i,1)[0]);render()};
  // Gold and Silver can share a moved team, so they go back together
  A.sdauto=d=>{const p=pool(d.id);const L=brs().filter(x=>x.div===p.div);if(!L.every(x=>guard(x.id)))return;const Q=edit();const shared=L.length>1&&L.some(x=>Q[x.id].slots.some(s=>wasSeed(x,s)==null));(shared?L:[p]).forEach(x=>{Q[x.id]={slots:J(auto(x)),out:[]}});render()};
  A.sdcancel=()=>{D=null;render()};
  // ---------- save: show exactly what changes first ----------
  const sum=(c,q)=>Object.keys(q).map(id=>{const p=pool(id),b=snap()[id];if(same(b,q[id]))return'';const L=[];q[id].slots.forEach((s,i)=>{const j=b.slots.findIndex(x=>same(x,s));if(j!==i)L.push(`<li>#${i+1} ${esc(nameOf(s))} <span class="mut">(${j<0?'moved in':'was #'+(j+1)})</span></li>`)});
    q[id].out.filter(s=>!b.out.some(x=>same(x,s))).forEach(s=>L.unshift(`<li><b>Out: ${esc(nameOf(s))}</b></li>`));return`<h4 style="margin:12px 0 0">${esc(p.name)} · ${b.slots.length===q[id].slots.length?b.slots.length:b.slots.length+' → '+q[id].slots.length} teams</h4><ul>${L.join('')}</ul>`}).join('');
  A.sdsave=()=>{if(!ok()||!dirty())return;if(canon(snap())!==D.base){toast('Seeds were changed on another phone. Check them and try again.');D=null;render();return}
    const ids=Object.keys(D.q).filter(id=>!same(snap()[id],D.q[id]));if(!ids.every(guard))return;const b=build(D.q);
    const before=new Set(courtConflicts().map(f=>f.txt));const bad=withCfg(b.cfg,()=>courtConflicts().map(f=>f.txt)).filter(x=>!before.has(x));
    const ms=withCfg(b.cfg,()=>{const E=estimates();return allMatches().filter(m=>ids.includes(m.p.id)&&[m.d.a,m.d.b].some(r=>r&&r.s!=null)).map(m=>({t:E[m.id],h:`<b>${fmt(E[m.id])} · Ct ${m.court}</b> · ${esc(m.p.name.replace(/ Playoffs?$/,''))} ${esc(m.d.lab)}<br>${m.d.a&&m.d.a.s!=null?'#'+(m.d.a.s+1)+' ':''}${esc(m.aL)} v ${m.d.b&&m.d.b.s!=null?'#'+(m.d.b.s+1)+' ':''}${esc(m.bL)}<div class="sm mut">Work: ${esc(m.wL)}</div>`})).sort((x,y)=>x.t-y.t)});
    const odd=ids.flatMap(id=>cons(b.cfg,id)).filter(x=>x.oddBye).map(x=>`<li>${esc(x.name)}: ${x.size} teams, so the best-seeded one gets a bye and an optional exhibition match.</li>`);
    const x=document.createElement('div');x.id='sdask';x.innerHTML=`<div class="sheet"><h3 style="margin:0">Save these seeds?</h3><div class="sm mut">Everyone sees the new playoff right away.</div>${sum(b.cfg,D.q)}${odd.length?`<ul>${odd.join('')}</ul>`:''}${bad.length?`<div class="bad">${bad.map(t=>'<div>⚠ '+t+'</div>').join('')}</div>`:''}<details><summary style="font-weight:700;padding:8px 0">See their first matches (${ms.length})</summary>${ms.map(m=>`<div class="m">${m.h}</div>`).join('')}</details><div class="btns" style="margin-top:14px"><button class="btn pri" id="sdyes">${bad.length?'Save anyway':'Save'}</button><button class="btn" id="sdno">Go back</button></div></div>`;
    const old=document.getElementById('sdask');if(old)old.remove();document.body.appendChild(x);x.addEventListener('click',e=>{e.stopPropagation();if(e.target===x||e.target.id==='sdno'){x.remove();return}if(e.target.id!=='sdyes')return;x.remove();
      if(!D||canon(snap())!==D.base||!ids.every(guard)){toast('Something changed while you were looking. Check the seeds and try again.');D=null;render();return}
      const c0=clone(C()),b2=build(D.q);D=null;saveCfg(b2.cfg);moveHand(b2.map);moveNotes(b2.map);const aft=canon(snap());
      if(window.showUndo)showUndo('Seeds saved',()=>{if(canon(snap())!==aft||ids.some(begun)){toast('Can’t undo. Something changed since.');return}
        const rev={};Object.keys(b2.map).forEach(id=>{rev[id]={};Object.entries(b2.map[id]).forEach(([p,q])=>{if(q)rev[id][q]=p})});const c=clone(C());ids.concat(ids.flatMap(id=>cons(c0,id).map(z=>z.id))).forEach(id=>{const i=c.pools.findIndex(z=>z.id===id),o=c0.pools.find(z=>z.id===id);if(i>=0&&o)c.pools[i]=J(o)});saveCfg(c);moveHand(rev);moveNotes(rev);hideUndo();toast('Seeds are back the way they were')},30000);
      else toast('✓ Seeds saved')})};
  // ---------- a team that is out ----------
  const isOut=id=>brs().some(p=>(p.out||[]).some(s=>team(s)===id));
  ['wdmodal','withdraw'].forEach(k=>{A[k]=(function(o){return function(d){if(isOut(d&&d.id)){toast(tname(d.id)+' is already out of the playoff. Withdraw would change the Round 2 finishes.');return}return o.apply(this,arguments)}})(A[k])});
  A.wdrebuild=(function(o){return function(d){const t=(C().teams||[]).find(x=>x.id===(d&&d.id));if(t&&brs().some(p=>p.div===t.div&&p.seed0)){S.modal=null;renderModal();toast('Playoff seeds were changed by hand. In Setup, go back to automatic seeds first.');return}return o.apply(this,arguments)}})(A.wdrebuild);
  window.teamStatus=(function(o){return function(id){return isOut(id)?'<span class="chip" style="background:#fff4e5;color:#9a5b00">Out of the playoffs</span>':o.apply(this,arguments)}})(teamStatus);
  window.whatsNext=(function(o){return function(p){let h=o.apply(this,arguments);try{const X=brs().flatMap(q=>(q.out||[]));if(!X.length||!standings(p).complete)return h;standings(p).rows.forEach((r,i)=>{if(isOut(r.id)){const re=new RegExp('(<div class="l"><b>'+ord(i+1)+'</b>[^→]*→ )[\\s\\S]*?</div>');h=h.replace(re,'$1Out of the playoffs</div>')}})}catch(e){}return h}})(whatsNext);
  window.p1440Seeds={build,snap};
  try{bump();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p19load||window.OV)return;window.__p19load=1;var s=document.createElement('script');s.src='patch19.js?v='+Date.now();document.body.appendChild(s)})();
