// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch6.js (Dec 21). Loaded by patch5.js; waits until patch5 is ready.
//  Sign In page and 👤 team picker: type the athlete's name to find the team (no long list to scroll).
//  Signed-in search: finished teams open their Team Page; team name on a live/next row opens the Team Page.
//  18U/16U Round 2: pool buttons in two rows (Pools 1–6, 7–12).
//  Team field shows only for Players and Parents (coaches, staff, fans and admins don't pick a team).
//  Courts tab (Dec 22): flags double-booked courts and teams; no false alarms when matches run a few minutes late.
//  Match times (Dec 22): typed times work on Day 2 and re-order the court. Work team guard: asks before assigning a team that plays then.
//  Sign in (Dec 22): everyone enters a code; a changed code signs everyone out; signing out also turns Admin off.
//  Moving a match (Dec 22): court and time have a Save button that warns about double-booking first.
//  Playoff courts (Dec 22): brackets can carry set courts and slots (championship courts for the top seeds).
(function(){if(window.__p6)return;window.__p6=1;let tries=0;
 function go(){if(!(window.__p5&&typeof window.superView==='function'&&typeof A!=='undefined')){if(++tries<300)setTimeout(go,100);return}
  // ---------- Sign In (and 👤 team picker): "Find your athlete" search instead of scrolling the team list (Dec 21) ----------
  {const st=document.createElement('style');st.textContent='.tfind{margin-bottom:4px}.tfind .tfres{border:1px solid var(--line);border-radius:10px;margin-top:4px;overflow:hidden;background:#fff}.tfind .tfres:empty{display:none}.tfind .tfr{padding:9px 11px;border-top:1px solid var(--line);font-size:15px;cursor:pointer}.tfind .tfr:first-child{border-top:0}.tfind .tfr .sm{display:block}.tfind .tfpick{display:flex;align-items:center;gap:8px;padding:9px 11px;border:1.5px solid var(--deep);border-radius:10px;background:#eef6f7;font-weight:700}.tfind .tfpick .sp{flex:1}.tfind .tfch{border:0;background:none;color:var(--deep);font-weight:700;text-decoration:underline;padding:0}';document.head.appendChild(st)}
  const TF=['g_team','me_team'];
  function tfMatches(q){q=String(q||'').trim().toLowerCase();if(q.length<2)return[];return(C().teams||[]).filter(t=>String(t.name||'').toLowerCase().includes(q)).slice(0,8)}
  function tfDraw(sel){const box=sel.previousElementSibling;if(!box||!box.classList.contains('tfind'))return;const t=(C().teams||[]).find(t=>t.id===sel.value);
    if(t){box.innerHTML=`<div class="tfpick"><span class="sp">✓ ${esc(t.name)} <span class="sm mut">· ${esc(t.div||'')}</span></span><button type="button" class="tfch" data-tf="${sel.id}">Change</button></div>`;return}
    box.innerHTML=`<input type="text" class="tfq" data-tf="${sel.id}" placeholder="🔍 Type your athlete’s first or last name" autocomplete="off"><div class="tfres"></div>`}
  function tfEnhance(){TF.forEach(id=>{const sel=document.getElementById(id);if(!sel||sel.dataset.tf)return;sel.dataset.tf='1';sel.style.display='none';
    const box=document.createElement('div');box.className='tfind';sel.parentNode.insertBefore(box,sel);tfDraw(sel)})}
  document.addEventListener('input',e=>{const q=e.target.closest&&e.target.closest('.tfq');if(!q)return;const res=q.parentElement.querySelector('.tfres');const L=tfMatches(q.value);
    res.innerHTML=L.length?L.map(t=>`<div class="tfr" data-tfpick="${t.id}" data-tf="${q.dataset.tf}"><b>${esc(t.name)}</b><span class="sm mut">${esc(t.div||'')}</span></div>`).join(''):(q.value.trim().length>=2?'<div class="tfr mut sm">No athlete found. Check the spelling, or try the last name.</div>':'')});
  document.addEventListener('click',e=>{const pk=e.target.closest&&e.target.closest('[data-tfpick]');const ch=e.target.closest&&e.target.closest('.tfch');
    if(pk){const sel=document.getElementById(pk.dataset.tf);if(sel){sel.value=pk.dataset.tfpick;sel.dispatchEvent(new Event('change',{bubbles:true}));tfDraw(sel)}}
    else if(ch){const sel=document.getElementById(ch.dataset.tf);if(sel){sel.value='';tfDraw(sel);const i=sel.previousElementSibling.querySelector('.tfq');if(i)i.focus()}}});
  // Team field only for Players and Parents (coaches, staff and fans don't pick a team)
  function tfRole(){const r=document.getElementById('g_role'),sel=document.getElementById('g_team');if(!r||!sel)return;const box=sel.previousElementSibling,lab=box&&box.previousElementSibling,leg=sel.nextElementSibling;
    const on=r.value==='Player'||r.value==='Parent';[lab,box,leg].forEach(x=>{if(x&&(x.tagName==='LABEL'||x.classList.contains('tfind')||x.classList.contains('legend')))x.style.display=on?'':'none'});
    if(!on&&sel.value){sel.value='';sel.dispatchEvent(new Event('change',{bubbles:true}));tfDraw(sel)}}
  document.addEventListener('change',e=>{if(e.target&&e.target.id==='g_role')tfRole()});
  window.render=(function(o){return function(){const r=o.apply(this,arguments);try{tfEnhance();tfRole()}catch(e){}return r}})(render);
  window.renderModal=(function(o){return function(){const r=o.apply(this,arguments);try{tfEnhance()}catch(e){}return r}})(renderModal);

  // ---------- Find an athlete (signed-in search): finished teams open their Team Page; team name links to the Team Page (Dec 21) ----------
  window.courtFindHTML=(function(o){return function(q){let h=o.apply(this,arguments);try{
      // team that has no more matches: tap → Team Page with every score
      h=h.replace(/<div class="sres"><b>([^<]*)<\/b><div class="sm mut">No more matches\.<\/div><\/div>/g,(a,nm)=>{const t=(C().teams||[]).find(t=>esc(t.name)===nm||esc(tname(t.id))===nm);if(!t)return a;
        return`<div class="sres" data-act="team" data-id="${t.id}"><b>${nm}</b><div class="sm mut">All matches done · tap to see scores ›</div></div>`});
      // team that is still playing: tapping the row opens its match; tapping the name opens the Team Page
      h=h.replace(/(<div class="sres" data-act="open" data-id="[^"]+"><div class="ctn">Court [^<]*<\/div><div class="sm b">)([^<]*?)( · (?:Playing|Working)<\/div>)/g,(a,pre,nm,post)=>{const t=(C().teams||[]).find(t=>esc(tname(t.id))===nm);if(!t)return a;
        return pre+`<span class="tlink" data-act="team" data-id="${t.id}">${nm} ›</span>`+post})}catch(e){}return h}})(courtFindHTML);

  // ---------- 18U/16U Round 2: pool buttons in two rows, Pools 1–6 then 7–12, so the page fits a phone without side-scrolling (Dec 21) ----------
  {const st=document.createElement('style');st.textContent='.setsel.pgrid{display:grid;grid-template-columns:minmax(58px,auto) repeat(6,minmax(0,1fr));gap:5px;overflow:visible;flex-wrap:nowrap}.setsel.pgrid button{min-width:0;padding:6px 2px;line-height:1.15}.setsel.pgrid button:first-child{grid-row:span 2}.setsel.pgrid button .pn{display:block;font-size:16px;font-weight:800}.setsel.pgrid button .pl{display:block;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.3px;opacity:.75}';document.head.appendChild(st)}
  window.vDiv=(function(o){return function(){const h=o.apply(this,arguments);try{
      return h.replace(/<div class="setsel"([^>]*)>((?:<button class="[^"]*" data-act="pool" data-id="[^"]*">[^<]*<\/button>)+)<\/div>/,(all,attr,btns)=>{
        const B=btns.match(/<button[^>]*>[^<]*<\/button>/g)||[];if(B.length!==13)return all;
        const nb=B.map((b,i)=>i===0?b:b.replace(/>Pool (\d+)</,'><span class="pl">Pool</span><span class="pn">$1</span><'));
        return`<div class="setsel pgrid"${attr}>${nb.join('')}</div>`})}catch(e){return h}}})(vDiv);

  // ---------- Courts tab conflict check (Dec 22) ----------
  //  Red: two matches on one court at the same time (even 5 min), a team in two matches at once, a team set to work its own match.
  //  Amber: a team set to work and play at the same time, or to work two courts at once (planned split work is fine), or a late match that will hold up another court.
  //  Uses PLANNED times, so back-to-back duties aren't flagged just because a match runs a few minutes late. Conflicts show under both courts.
  {const slotMs=()=>(C().slotMin??55)*60000,LATE=10*60000;
   // planned start of every match: a time typed in by admin, else its original slot (moving a match to another court keeps its slot)
   const planT=window.planT=function(){if(memo.pt)return memo.pt;let ST;const mm=S.matches||{};
     if(!Object.values(mm).some(m=>m&&(m.court||m.time)))ST=schedTimes();
     else{const keep=memo;const s={};Object.keys(mm).forEach(k=>{const m={...mm[k]};delete m.court;delete m.time;s[k]=m});
       try{S.matches=s;memo={};ST={...schedTimes()}}finally{S.matches=mm;memo=keep}}
     const R={},AM=allMatches(),ids={},sl=slotMs();AM.forEach(mi=>{ids[mi.id]=mi;R[mi.id]=ST[mi.id]});
     const typed=mi=>{const x=new Date(mi.m.time),d=new Date(dayStart(poolDay(mi.p)));d.setHours(x.getHours(),x.getMinutes(),0,0);return d.getTime()};
     // bracket matches without a set time can't start before the matches that feed them (or their work team) are done
     const feeds=mi=>{const d=mi.d,o=(d.after||[]).slice();[d.a,d.b].forEach(r=>{if(!r)return;if(r.w||r.l)o.push(mid(mi.p,r.w||r.l))});const wk=d.wk;if(wk&&(wk.l||wk.w))o.push(mid(wk.pl?pool(wk.pl):mi.p,wk.l||wk.w));
       return o.filter(k=>ids[k]&&poolDay(ids[k].p)===poolDay(mi.p))};
     for(let n=0;n<8;n++){let ch=false;const last={};AM.forEach(mi=>{let t=R[mi.id];const moved=mi.m&&(mi.m.court||mi.m.time);
       if(mi.m&&mi.m.time)t=typed(mi);
       else if(fixedTime(mi.p,mi.n)==null){feeds(mi).forEach(k=>{t=Math.max(t,R[k]+sl)});const k=mi.court+'|'+poolDay(mi.p);if(!moved&&last[k]!=null)t=Math.max(t,last[k]+sl)}
       if(!moved&&fixedTime(mi.p,mi.n)==null)last[mi.court+'|'+poolDay(mi.p)]=t;
       if(t!==R[mi.id]){R[mi.id]=t;ch=true}});if(!ch)break}
     return memo.pt=R};
   window.overlapMs=function(a,b){const T=planT(),x=T[a.id],y=T[b.id];return poolDay(a.p)===poolDay(b.p)&&x!=null&&y!=null&&Math.abs(x-y)<slotMs()};
   const lab=mi=>{const n=String(mi.p.name),l=isBr(mi.p)?String(mi.d.lab):'M'+mi.n;return esc(/ Consolation$/.test(n)&&/^Consolation/.test(l)?n.replace(/ Consolation$/,''):n)+' '+esc(l)};
   const at=mi=>mi.st==='live'?'live now':(days().length>1?dayName(poolDay(mi.p))+' ':'')+fmt(planT()[mi.id]);
   const order=(a,b)=>(planT()[a.id]-planT()[b.id])||(a.seq-b.seq);
   function conflicts(){if(memo.cfx)return memo.cfx;const F=[];const add=(lvl,A,B,txt)=>F.push({c:A.court,cs:[A.court,B.court],lvl,txt,cfx:1});
     const AM=allMatches().filter(mi=>mi.st!=='final');const by={};AM.forEach(mi=>{(by[mi.court]=by[mi.court]||[]).push(mi)});
     Object.values(by).forEach(L=>{L.sort(order);L.forEach((a,i)=>L.slice(i+1).forEach(b=>{const both=a.st==='live'&&b.st==='live';if(!both&&!overlapMs(a,b))return;
       add('red',a,b,`<b>Ct ${a.court} double-booked</b>: <b>${lab(a)}</b> (${at(a)}) and <b>${lab(b)}</b> (${at(b)}). ${both?'Both are being scored on this court. Check which one is really there.':'Move one to another court or time.'}`)}))});
     AM.forEach(mi=>{if(mi.work&&(mi.work===mi.a||mi.work===mi.b))add('red',mi,mi,`Ct ${mi.court}: <b>${esc(tname(mi.work))}</b> is set to work its own match, <b>${lab(mi)}</b> (${at(mi)}). Pick another work team.`)});
     Object.entries(teamActs()).forEach(([id,acts])=>{const L=acts.filter(x=>x.mi.st!=='final').sort((x,y)=>order(x.mi,y.mi));const nm=`<b>${esc(tname(id))}</b>`;
       L.forEach((x,i)=>L.slice(i+1).forEach(y=>{const a=x.mi,b=y.mi;if(a===b)return;const ww=x.role==='work'&&y.role==='work',pp=x.role==='play'&&y.role==='play';if(ww&&sameSplit(a,b))return;
         const both=a.st==='live'&&b.st==='live';if(both&&!ww&&!pp)return; // the red "work team is still playing" flag already covers this
         const w=r=>r==='work'?'works':'plays';const one=(r,mi)=>`${w(r)} Ct ${mi.court} (${at(mi)}, <b>${lab(mi)}</b>)`;
         if(both||overlapMs(a,b)){add(pp?'red':'amber',a,b,`${nm} ${pp?'is in two matches':ww?'is working two courts':'has to work and play'} at the same time: ${one(x.role,a)} and ${one(y.role,b)}. ${pp?'Move one of the matches.':'Pick another work team.'}`);return}
         // really late: their live match will hold up the next match on a court that is on time
         if(a.court===b.court||(a.st==='live')===(b.st==='live'))return;const[lv,up,lr,ur]=a.st==='live'?[a,b,x.role,y.role]:[b,a,y.role,x.role];const cs=courtState(up.court);if(!cs.live||cs.next!==up)return;
         const end=m=>Math.max(m.m.startedAt+slotMs(),now()+3*60000);const need=Math.max(planT()[up.id],end(cs.live)+(C().warmup??10)*60000);
         if(end(lv)-need>LATE)add('amber',lv,up,`${nm} will be late for Ct ${up.court}: still ${lr==='work'?'working':'playing'} Ct ${lv.court}, then ${w(ur)} <b>${lab(up)}</b>.`)}))});
     return memo.cfx=F}
   window.courtConflicts=conflicts;
   window.workClashes=()=>[]; // replaced by conflicts()
   window.flags=(function(o){return function(){const F=o.apply(this,arguments);if(F._cf)return F;F._cf=1;F.push(...conflicts());
     const rank={red:0,amber:1,gray:2};F.sort((a,b)=>((b.med?1:0)-(a.med?1:0))||(rank[a.lvl]-rank[b.lvl])||((b.cfx?1:0)-(a.cfx?1:0)));return F}})(flags);
   window.visFlags=function(){const vc=visCourts();return flags().filter(f=>f.c==null||(f.cs||[f.c]).some(c=>vc.includes(c)))}}

  // ---------- One time only (Dec 24): no crossed-out old times next to a match, just the current time ----------
  {const st=document.createElement('style');st.textContent='.sched{display:none!important}';document.head.appendChild(st)}
  // ---------- Match times (Dec 22): a typed time stays on the match's own day (Day 2 used to save as Day 1), and the match takes its new place in line on the court ----------
  const onDay=(p,t)=>{const x=new Date(t),d=new Date(dayStart(poolDay(p)));d.setHours(x.getHours(),x.getMinutes(),0,0);return d.getTime()};
  CHG.mtime=el=>{const mi=findMatch(el.dataset.id);if(!mi)return;const v=el.value;editMatch(el.dataset.id,m=>{if(!v){delete m.time;return}const[h,mm]=v.split(':').map(Number);const d=new Date(dayStart(poolDay(mi.p)));d.setHours(h,mm,0,0);m.time=d.getTime()})};
  // the new place in line is used only when nothing that must come first depends on this match, and the matches that decide its teams are done by then; otherwise it keeps its place and later matches wait for it (as before)
  const ft0=fixedTime;
  function reord(){if(memo.ro)return memo.ro;const mm=S.matches||{};const ty=Object.keys(mm).filter(k=>mm[k]&&mm[k].time&&!mm[k].finishedAt);const ok=memo.ro={};if(!ty.length)return ok;
    const keep=memo;const s={};Object.keys(mm).forEach(k=>{const m={...mm[k]};delete m.court;delete m.time;s[k]=m});let L;try{S.matches=s;memo={ro:{}};L=allMatches().slice()}finally{S.matches=mm;memo=keep}
    const sl=(C().slotMin??55)*60000,by={},N={};L.forEach((x,i)=>{(by[x.p.id]=by[x.p.id]||[]).push(x.id);const f=ft0(x.p,x.n),ds=dayStart(poolDay(x.p)),d=x.d;const k=f!=null?f:ds+sl*(d.stage!=null?d.stage-1:d.r?d.r-1:x.n-1);
      const c=mm[x.id]&&mm[x.id].court;N[x.id]={id:x.id,i,k,c:(c?+c:x.court),day:poolDay(x.p),x}});
    const dep={};L.forEach(x=>{const o=new Set((x.d.after||[]).filter(k=>N[k]));const ref=(r,p)=>{if(!r)return;if(r.w||r.l){const k=mid(r.pl?pool(r.pl):p,r.w||r.l);if(N[k])o.add(k)}else if(r.s!=null){const q=(x.p.slots||[])[r.s]||{};(q.pools||(q.p?[q.p]:[])).forEach(z=>(by[z]||[]).forEach(k=>o.add(k)))}};
      [x.d.a,x.d.b,x.d.wk].forEach(r=>ref(r,x.p));dep[x.id]=[...o]});
    const loop=key=>{const q={};Object.values(N).forEach(n=>{(q[n.c+'|'+n.day]=q[n.c+'|'+n.day]||[]).push(n)});const E={};L.forEach(x=>E[x.id]=dep[x.id].slice());
      Object.values(q).forEach(a=>{a.sort((x,y)=>(key(x)-key(y))||(x.i-y.i));a.forEach((n,i)=>{if(i)E[n.id].push(a[i-1].id)})});
      const st={};const go=k=>{if(st[k]===2)return false;if(st[k]===1)return true;st[k]=1;const r=E[k].some(go);st[k]=2;return r};return L.some(x=>go(x.id))};
    const kids={};L.forEach(x=>dep[x.id].forEach(k=>(kids[k]=kids[k]||[]).push(x.id)));
    const early=(k,t)=>{const seen=new Set(),q=[k];while(q.length){for(const c of kids[q.pop()]||[])if(!seen.has(c)){seen.add(c);q.push(c);if(N[c].day===N[k].day&&N[c].k<=t)return true}}return false};
    ty.forEach(k=>{if(!N[k])return;const t=onDay(N[k].x.p,mm[k].time);if(t>N[k].k&&early(k,t))return;if(dep[k].some(d=>N[d].day===N[k].day&&N[d].k+sl>t))return;ok[k]=t;if(loop(n=>ok[n.id]||n.k))delete ok[k]});return ok}
  window.fixedTime=function(p,n){const k=mid(p,n),m=(S.matches||{})[k];if(m&&m.time){const r=reord()[k];if(r)return r}return ft0.apply(this,arguments)};

  // ---------- Work team guard (Dec 22): ask before giving work to a team that plays at that time ----------
  function workWarn(id,team){const mi=findMatch(id);if(!mi||!team||mi.st==='final')return'';const nm=tname(team);if(team===mi.a||team===mi.b)return nm+' is playing in this match.';
    const c=clashFor(team,mi);if(c)return nm+' plays on Ct '+c.court+(c.st==='live'?' right now.':' at '+fmt(estimates()[c.id])+', the same time as this match.');
    const t=teamInfo()[team],cs=courtState(mi.court);if(t&&t.live&&t.live.role==='play'&&(cs.live===mi||(!cs.live&&cs.next===mi)))return nm+' is still playing on Ct '+t.live.mi.court+'.';return''}
  const okWork=(id,team)=>{const w=workWarn(id,team);return!w||window.confirm(w+'\n\nAssign them to work Ct '+findMatch(id).court+' anyway?')};
  const wid={mworkset:d=>d.id,sub:d=>d.id,wset:d=>{const cs=courtState(+d.court);return(cs.live||cs.next||{}).id}};
  Object.keys(wid).forEach(k=>{A[k]=(function(o){return function(d){const id=wid[k](d);if(id&&d.team&&!okWork(id,d.team))return;return o.apply(this,arguments)}})(A[k])});
  CHG.mwork=(function(o){return function(el){if(el.value&&!okWork(el.dataset.id,el.value)){render();return}return o.apply(this,arguments)}})(CHG.mwork);
  // teams that play at that time go to the bottom of the pick list, marked in red
  window.workPick=(function(o){return function(mi,q){const h=o.apply(this,arguments);try{const w=document.createElement('div');w.innerHTML=h;const bad=[...w.querySelectorAll('.cand')].filter(c=>{const b=c.querySelector('button[data-team]');return b&&!b.dataset.split&&workWarn(mi.id,b.dataset.team)});
     bad.forEach(c=>{const p=c.querySelector('.pill.p-wait');if(p){p.classList.remove('p-wait');p.classList.add('p-red')}w.appendChild(c)});return bad.length?w.innerHTML:h}catch(e){return h}}})(workPick);

  // ---------- Automatic work teams never double up (Dec 22) ----------
  //  If the automatic pick already plays or works another court at that time, use a free team from the same division (latest round, losers first).
  //  Planned split work stays together. Teams picked by hand, and matches already started, are never changed.
  window.allMatches=(function(o){return function(){const L=o.apply(this,arguments);if(L._wf)return L;L._wf=1;try{
     // a started match remembers its split partner (m.splitPair): mark both courts as one split
     L.forEach(mi=>{const pid=mi.m&&mi.m.splitPair;if(!pid||mi.split!=null||!mi.work)return;const x=L.find(y=>y.id===pid);if(!x||x.work!==mi.work||(x.split!=null&&x.splitKey!==mi.splitKey&&L.some(z=>z!==x&&z.splitKey===x.splitKey&&z.st!=='final')))return;
       const[a,b]=mi.seq<x.seq?[mi,x]:[x,mi];a.split=0;b.split=1;a.splitKey=b.splitKey='m:'+a.id;const pl=tname(mi.work).split(' / ');[[a,0,b],[b,1,a]].forEach(([m,i,o])=>{m.wL=(pl[i]||pl[0]).trim()+' (split work · partner on Ct '+o.court+')'})});
     const hand=mi=>!!(mi.m&&(mi.m.workOverride||mi.m.workTeam||mi.m.splitPair));const open=L.filter(mi=>mi.st!=='final');if(!open.some(mi=>mi.st==='up'&&mi.work&&!hand(mi)))return L;
     const plays={},works={};open.forEach(mi=>[mi.a,mi.b].forEach(id=>{if(id)(plays[id]=plays[id]||[]).push(mi)}));
     const claim=(id,mi)=>{(works[id]=works[id]||[]).push(mi)};const busy=(id,mi)=>id===mi.a||id===mi.b||(plays[id]||[]).some(x=>x!==mi&&overlapMs(x,mi))||(works[id]||[]).some(x=>x!==mi&&!sameSplit(x,mi)&&overlapMs(x,mi));
     open.forEach(mi=>{if(mi.work&&(mi.st==='live'||hand(mi)))claim(mi.work,mi)});
     const T=planT(),done=L.filter(x=>x.st==='final'&&!x.wdv&&x.a&&x.b).sort((x,y)=>(T[y.id]-T[x.id])||(x.m.finishedAt-y.m.finishedAt));const W=wdSet();
     const seen=new Set();open.forEach(mi=>{if(mi.st!=='up'||!mi.work||hand(mi)||seen.has(mi))return;const grp=mi.splitKey?open.filter(x=>x.splitKey===mi.splitKey&&x.work===mi.work):[mi];grp.forEach(x=>seen.add(x));
       // only matches that haven't started can change; if their split partner is already playing, just the open one gets a new team
       const ups=grp.filter(x=>x.st==='up'&&!hand(x)),old=mi.work;if(!ups.some(x=>busy(old,x))){grp.forEach(x=>claim(old,x));return}
       let pick=null;for(const side of['L','W']){for(const x of done){if(pick||x.p.div!==mi.p.div||poolDay(x.p)!==poolDay(mi.p))continue;const w=tally(x.m).winner;if(!w)continue;const id=(w==='A')===(side==='W')?x.a:x.b;if(id!==old&&!W.has(id)&&!ups.some(g=>busy(id,g)))pick=id}}
       if(pick){const whole=ups.length===grp.length&&grp.length>1;ups.forEach(x=>{x.work=x.defW=pick;x.wLab=null;if(!whole){x.split=null;x.splitKey=null}const pl=tname(pick).split(' / ');x.wL=whole?(pl[x.split]||pl[0]).trim()+' (split work · partner on Ct '+grp.find(g=>g!==x).court+')':tname(pick)})}
       grp.forEach(x=>claim(x.work,x))})}catch(e){}return L}})(allMatches);

  // ---------- Sign in (Dec 22): everyone picks who they are, fills in their info and enters a code ----------
  //  Player, Parent, Coach, Fan: the sign-in (scorer) code. Staff: the sign-in code = scorer, the admin code = Admin, then "are you the super admin?".
  //  Wrong code = public view only. When a code changes, every phone signed in with the old one is signed out (checked every minute and when the app opens).
  //  Signing out always signs this phone out of everything, so Admin and phone numbers never stay behind.
  {const st=document.createElement('style');st.textContent='header .logo{touch-action:manipulation;-webkit-user-select:none;user-select:none}#supask{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:70;display:flex;align-items:flex-end;justify-content:center}#supask .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px}#supask h3{margin:0 0 4px}.gate .cdin,.cdin{width:100%;box-sizing:border-box;font-size:20px;padding:11px 12px;border:1.5px solid #cfd8dc;border-radius:10px;margin:8px 0}.gcode{border:1.5px solid var(--deep);background:#eef6f7;border-radius:12px;padding:4px 12px 8px;margin-top:14px}.gcode.bad{border-color:#b42318;background:#fff7f7}.gnote{background:#fff4e5;border-radius:10px;padding:9px 11px;margin:0 0 10px;font-size:14px}';document.head.appendChild(st)}
  const SI={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}},json:k=>{try{return JSON.parse(SI.get(k)||'null')}catch(e){return null}},busy:false,note:'',bad:''};
  const siRpc=async(fn,a)=>{if(!window.SB2)return{error:1};try{return await window.SB2.rpc(fn,a||{})}catch(e){return{error:e}}};
  window.vGate=(function(o){return function(){let h=o.apply(this,arguments);let rl='';const h0=h;h=h.replace(/<label class="f">I am a…<\/label><select id="g_role">[\s\S]*?<\/select>/,x=>{rl=x;return''});if(!rl)return h0;
    rl=rl.replace(/<option ([^>]*)>Staff \/ volunteer<\/option>/,()=>`<option ${(S.g||{}).role==='Staff'?'selected':''}>Staff</option>`);
    const code=`<div class="gcode${SI.bad?' bad':''}"><label class="f" for="g_code">Code</label><input type="password" class="cdin" id="g_code" inputmode="numeric" autocomplete="off" placeholder="Enter your code"><div class="legend" id="g_codemsg">${SI.bad?`<b style="color:#b42318">${esc(SI.bad)}</b>`:'Use the code from your p1440 email, or ask at the headquarters tent.'}</div></div>`;
    h=h.replace('<div class="two">',rl+'<div class="two">').replace('<label style="display:flex;gap:8px',code+'<label style="display:flex;gap:8px');
    h=h.replace('To enter scores, we just need your information.','To enter scores, fill this in and add your scoring code.');
    if(SI.note)h=h.replace('<h1>',`<div class="gnote">${esc(SI.note)}</div><h1>`);return h}})(vGate);
  function askSuper(){if(document.getElementById('supask'))return;const d=document.createElement('div');d.id='supask';
    d.innerHTML='<div class="sheet"><h3>✓ Admin is unlocked</h3><div class="sm mut">Are you the super admin? Enter that code, or continue as Admin.</div><input type="password" class="cdin" id="supin" inputmode="numeric" autocomplete="off" placeholder="Super admin code"><div class="btns"><button class="btn pri" id="supgo">Unlock super admin</button><button class="btn" id="supno">No, continue as Admin</button></div></div>';
    document.body.appendChild(d);d.querySelector('#supno').onclick=()=>d.remove();const inp=d.querySelector('#supin');
    const go=async()=>{const v=(inp.value||'').trim();if(!v)return;const r=await siRpc('super_check',{p_code:v});
      if(!r||r.error){toast('No connection. Try again.');return}if(r.data!==true){inp.value='';toast('Wrong super admin code');return}
      if(!realAdmin()){d.remove();return}S.adminCode=v;SI.set('p1440code',v);d.remove();await checkSuper();toast('⭐ Super admin unlocked on this phone')};
    d.querySelector('#supgo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()}}
  A.unlock=(function(o){return async function(){const r=await o.apply(this,arguments);if(realAdmin()&&!isSuper())askSuper();return r}})(A.unlock);
  // sign out = everything: name, sign-in code, Admin
  const wipe=()=>{try{hideUndo()}catch(e){}['p1440me','p1440scode','p1440cv'].forEach(k=>SI.set(k,null));['supask','scprompt'].forEach(i=>{const d=document.getElementById(i);if(d)d.remove()})};
  A.lock=(function(o){return function(){wipe();const r=o.apply(this,arguments);renderNav();toast('Signed out. You can still follow scores.');return r}})(A.lock);
  A.signout=(function(o){return function(){if(realAdmin())return A.lock();wipe();const r=o.apply(this,arguments);renderNav();return r}})(A.signout);
  A.signin=(function(o){return function(){if(!SI.keep){SI.note='';SI.bad=''}return o.apply(this,arguments)}})(A.signin);
  const teamDivOf=id=>((C().teams||[]).find(t=>t.id===id)||{}).div||'';
  A.join=async()=>{if(SI.busy)return;const g=k=>((document.getElementById('g_'+k)||{}).value||'').trim();
    const r={first:g('first'),last:g('last'),phone:g('phone'),email:g('email'),role:g('role'),team:g('team'),optin:!!(document.getElementById('g_optin')||{}).checked};const v=g('code');
    if(!r.role||r.role==='Choose one'){toast('Please pick who you are');return}
    if(!r.first||!r.last){toast('Please enter your first and last name');return}
    if(r.phone.replace(/\D/g,'').length<10){toast('Please enter a 10-digit phone number');return}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email)){toast('Please enter a valid email');return}
    if((r.role==='Player'||r.role==='Parent')&&!r.team){toast('Please choose your athlete’s team');return}
    if(r.role==='Player'&&teamDivOf(r.team)==='14U'){toast('14U players: please have a parent sign in for you');return}
    const staff=r.role==='Staff';if(!v&&(staff||S.scSet!==false)){toast('Enter your code');const i=document.getElementById('g_code');if(i)i.focus();return}
    SI.busy=true;const btn=document.getElementById('g_go');if(btn){btn.disabled=true;btn.textContent='One sec…'}
    const back=(msg,clear)=>{if(btn){btn.disabled=false;btn.textContent='Sign in'}const i=document.getElementById('g_code');if(clear){SI.bad=msg;if(i)i.value='';if(S.g)delete S.g.code;const m=document.getElementById('g_codemsg');if(m){m.innerHTML='<b style="color:#b42318">'+esc(msg)+'</b>';m.parentElement.classList.add('bad')}}toast(msg)};
    try{const q=await siRpc('sign_in_code',{p_code:v,p_staff:staff});const k=q&&!q.error?q.data:null;
      if(!k){back('No connection. Try again.');return}
      if(k==='locked'){back('Too many wrong codes. Wait 15 minutes and try again.',true);return}
      if(k==='wrong'){back('Wrong code. You can still follow scores in the public view.',true);return}
      const ver=await siRpc('code_versions');
      if(realAdmin()){S.admOK=false;S.supOK=false;S.adminMem=null;S.adminCode='';S.contacts=undefined;S.ins=undefined;['p1440admin','p1440code','p1440view','p1440sview'].forEach(x=>SI.set(x,null));S.viewAs='admin'}
      let pending=false;try{await store.register(r)}catch(e){pending=true}
      SI.set('p1440me',JSON.stringify({...r,pending}));SI.set('p1440name',r.first+' '+r.last);SI.set('p1440last',null);SI.set('p1440scode',v||null);
      if(ver&&!ver.error&&ver.data)SI.set('p1440cv',JSON.stringify({s:ver.data.s,a:ver.data.a,code:v}));else SI.set('p1440cv',null);
      if(S.g)delete S.g.code;SI.note='';SI.bad='';if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
      if(k!=='scorer'){SI.set('p1440scode',null);S.admOK=true;S.adminMem='srv';S.adminCode=v;SI.set('p1440admin','srv');SI.set('p1440code',v);SI.set('p1440view','admin');S.viewAs='admin';S.contacts=undefined;S.ins=undefined}
      S.view=k==='scorer'?(S.prevView&&S.prevView!=='signin'?S.prevView:'home'):'home';if(window.SY){SY.blocked=false}bump();renderNav();render();window.scrollTo(0,0);if(window.kickAll)kickAll();if(window.pollMatches)pollMatches(true);
      if(k==='scorer')toast('Signed in as '+r.first+'. You can keep score now.');else{await checkSuper();if(isSuper())toast('⭐ Super admin unlocked on this phone');else{toast('Admin unlocked on this phone');askSuper()}}
    }finally{SI.busy=false;const b2=document.getElementById('g_go');if(b2&&b2.disabled){b2.disabled=false;b2.textContent='Sign in'}}};
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='g_code')A.join()});
  // ---------- a changed code signs phones out ----------
  function forceOut(){const m=me();const keep=m?{first:m.first,last:m.last,phone:m.phone,email:m.email,role:m.role,team:m.team,optin:m.optin}:null;const back=S.view;if(realAdmin())A.lock();else{wipe();S.modal=null;renderModal()}
    if(keep)SI.set('p1440last',JSON.stringify(keep));S.g=keep?{...keep}:{};SI.note='The code has changed. Please sign in again with the new code.';SI.bad='';SI.keep=1;S.view=['courts','work','stats','badges','setup','insights'].includes(back)?'home':back;try{A.signin()}finally{SI.keep=0}renderNav();toast('The code has changed. Please sign in again.')}
  let vBusy=false;async function checkVer(codeErr){if(vBusy||SI.busy||!window.SB2||(!me()&&!realAdmin()))return;vBusy=true;try{const r=await siRpc('code_versions');if(!r||r.error||!r.data)return;const n=r.data,cv=SI.json('p1440cv');
      const save=()=>SI.set('p1440cv',JSON.stringify({s:n.s,a:n.a,code:realAdmin()?'':SI.get('p1440scode')||''}));
      if(realAdmin()){if(cv&&cv.a===n.a)return;const q=await siRpc('admin_check',{p_code:adminCode()});if(!q||q.error)return;if(q.data===true)save();else forceOut();return}
      if(!me())return;if(n.open){save();return}const sc=SI.get('p1440scode');if(!sc){forceOut();return}
      if(cv&&cv.code===sc){if(cv.s!==n.s)forceOut();else if(codeErr&&window.SY){setTimeout(()=>{SY.blocked=false;if(window.kickAll)kickAll()},30000)}return}
      const q=await siRpc('scorer_check',{p_code:sc});if(!q||q.error)return;if(q.data===true)save();else forceOut()}finally{vBusy=false}}
  window.checkVer=checkVer;
  setInterval(()=>{if(document.visibilityState!=='hidden')checkVer()},60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden')checkVer()});setTimeout(checkVer,1200);
  // a save refused for its code: check right away instead of the old "Scorer code needed" box
  let lastErr=0;setInterval(()=>{if(window.SY&&SY.state==='code'&&(me()||realAdmin())){const d=document.getElementById('scprompt');if(d)d.remove();if(Date.now()-lastErr>30000){lastErr=Date.now();checkVer(true)}}},1000);
  {const l=SI.json('p1440last');if(l&&!me()&&!S.g)S.g=l}
  // Setup wording
  window.vSetup=(function(o){return function(){return o.apply(this,arguments).replace('<h2>Scorer code</h2>','<h2>Sign-in code</h2>').replace(/A scorer code is set\.[^<]*?Change it any time; old codes stop working right away\./,'Players, parents, coaches and staff scorers enter this to sign in. When you change it, everyone signed in with the old code is signed out within about a minute.').replace(/placeholder="New scorer code"/,'placeholder="New sign-in code"')}})(vSetup);

  // ---------- Moving a match (Dec 22): court and time are saved with a Save button, after checking for double-booking ----------
  {const st=document.createElement('style');st.textContent='.mvbar{border:1.5px solid var(--deep);background:#eef6f7;border-radius:12px;padding:10px 12px;margin:10px 0 4px}.mvbar.bad{border-color:#b42318;background:#fff1f0}.mvbar .btns{margin-top:8px}.mvbar ul,#mvask ul{margin:6px 0 0 18px;padding:0;font-size:14px;line-height:1.4}#mvask{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:70;display:flex;align-items:flex-end;justify-content:center}#mvask .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px;max-height:88vh;overflow:auto}#mvask h3{margin:0 0 4px;color:#b42318}';document.head.appendChild(st)}
  const mvOrig=mi=>({court:String(mi.court),time:hhmm(schedTimes()[mi.id])});
  const mvGet=id=>S.mv&&S.mv.id===id?S.mv:null;
  const mvDirty=mi=>{const d=mvGet(mi.id);if(!d)return false;const o=mvOrig(mi);return d.court!==o.court||d.time!==o.time};
  const mvApply=(mi,m,d,o)=>{if(d.court!==o.court)m.court=+d.court;if(d.time!==o.time){if(!d.time)delete m.time;else{const[h,mm]=d.time.split(':').map(Number);const x=new Date(dayStart(poolDay(mi.p)));x.setHours(h,mm,0,0);m.time=x.getTime()}}};
  // what would be flagged if this change were saved (only problems it creates), and which courts are open at that time
  const mvTry=(mi,d,fn)=>{const o=mvOrig(mi),mm=S.matches,keep=memo;const m=mm[mi.id]?clone(mm[mi.id]):blankMatch();mvApply(mi,m,d,o);try{S.matches={...mm,[mi.id]:m};memo={};return fn()}finally{S.matches=mm;memo=keep}};
  function mvCheck(mi,d){const before=new Set(courtConflicts().map(f=>f.txt));const bad=mvTry(mi,d,()=>courtConflicts().filter(f=>!before.has(f.txt)));
    bad.sort((a,b)=>(b.cs.includes(+d.court)&&/double-booked/.test(b.txt)?1:0)-(a.cs.includes(+d.court)&&/double-booked/.test(a.txt)?1:0));
    let open=[];const sameT=d.time===mvOrig(mi).time;if(bad.some(f=>/double-booked/.test(f.txt)))open=mvTry(mi,d,()=>{const L=allMatches(),me=L.find(x=>x.id===mi.id);const busy=new Set(L.filter(x=>x!==me&&x.st!=='final'&&overlapMs(x,me)).map(x=>x.court));L.filter(x=>x!==me&&x.st==='live').forEach(x=>{if(me.st==='live')busy.add(x.court)});return courts().filter(c=>!busy.has(c)&&!(c===mi.court&&sameT))});
    return{bad,open}}
  const mvErr=d=>!d.court?'Enter a court number.':!courts().includes(+d.court)?'Court '+esc(d.court)+' isn’t one of this event’s courts.':'';
  function mvBar(mi){if(!mvDirty(mi))return'';const d=mvGet(mi.id),o=mvOrig(mi);const e=mvErr(d);const what=[d.court!==o.court?`Court ${esc(o.court)} → <b>${esc(d.court||'?')}</b>`:'',d.time!==o.time?`time → <b>${d.time?fmt(new Date('2026-01-01T'+d.time).getTime()):'original'}</b>`:''].filter(Boolean).join(' · ');
    const ck=e?null:mvCheck(mi,d),bad=ck&&ck.bad.length;
    return`<div class="mvbar${e||bad?' bad':''}"><div class="b">${e?'⚠ '+e:bad?(ck.bad.some(f=>/double-booked/.test(f.txt))?'⚠ That court is already being used':'⚠ This causes a conflict'):'Not saved yet'}</div><div class="sm">${what}${bad?' · not saved yet':''}</div><div class="btns"><button class="btn pri" data-act="mvsave" data-id="${esc(mi.id)}"${e?' disabled':''}>Save</button><button class="btn" data-act="mvcancel">Cancel</button></div></div>`}
  window.vScore=(function(o){return function(){let h=o.apply(this,arguments);if(!isAdmin())return h;const mi=S.sel&&findMatch(S.sel);if(!mi||h.indexOf('data-chg="mcourt"')<0)return h;if(S.mv&&S.mv.id!==mi.id)S.mv=null;const d=mvGet(mi.id);
    h=h.replace(/<input type="number" value="[^"]*" data-chg="mcourt"/,x=>x.replace('data-chg="mcourt"','data-mv="court" inputmode="numeric"').replace(/value="[^"]*"/,`value="${esc(d?d.court:String(mi.court))}"`));
    h=h.replace(/<input type="time" value="[^"]*" data-chg="mtime"/,x=>x.replace('data-chg="mtime"','data-mv="time"').replace(/value="[^"]*"/,`value="${esc(d?d.time:hhmm(schedTimes()[mi.id]))}"`));
    return h.replace('<label class="f">Working team</label>',`<div id="mvbar">${mvBar(mi)}</div><label class="f">Working team</label>`)}})(vScore);
  document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.mv)return;const mi=findMatch(t.dataset.id);if(!mi)return;if(!mvGet(mi.id))S.mv={id:mi.id,...mvOrig(mi)};S.mv[t.dataset.mv]=t.dataset.mv==='court'?String(t.value||'').replace(/\D/g,'').replace(/^0+/,''):t.value;
    const b=document.getElementById('mvbar');if(b)b.innerHTML=mvBar(mi)});
  const mvClose=()=>{const x=document.getElementById('mvask');if(x)x.remove()};
  function mvDo(id){const mi=findMatch(id),d=mvGet(id);mvClose();if(!mi||!d||!isAdmin())return;const o=mvOrig(mi);S.mv=null;const a=document.activeElement;if(a&&a.blur)a.blur();editMatch(id,m=>mvApply(mi,m,d,o));bump();render();toast('✓ Saved: Court '+(d.court||o.court)+(d.time!==o.time&&d.time?' at '+fmt(new Date('2026-01-01T'+d.time).getTime()):''))}
  A.mvcancel=()=>{S.mv=null;mvClose();const a=document.activeElement;if(a&&a.blur)a.blur();render()};
  A.mvsave=el=>{const mi=findMatch(el.id),d=mi&&mvGet(mi.id);if(!d||!isAdmin()||mvErr(d))return;const ck=mvCheck(mi,d);if(!ck.bad.length){mvDo(mi.id);return}
    mvClose();const dbl=ck.bad.some(f=>/double-booked/.test(f.txt));const x=document.createElement('div');x.id='mvask';const L=ck.bad.slice(0,5);
    x.innerHTML=`<div class="sheet"><h3>⚠ ${dbl?'Court already being used':'This causes a conflict'}</h3><div class="sm mut">Nothing has been saved yet.</div><ul>${L.map(f=>`<li>${f.txt.replace(/ (Move one to another court or time|Move one of the matches|Pick another work team)\./,'')}</li>`).join('')}</ul>${ck.bad.length>5?`<div class="sm mut">and ${ck.bad.length-5} more</div>`:''}${dbl?`<div class="sm" style="margin-top:10px">${ck.open.length?'<b>Other courts open at that time:</b> '+ck.open.join(', '):'No other court is open at that time.'}</div>`:''}
      <div class="btns" style="margin-top:14px"><button class="btn pri" id="mvback">Go back and change it</button><button class="btn warn" id="mvany">Save anyway</button></div></div>`;
    document.body.appendChild(x);x.querySelector('#mvback').onclick=mvClose;x.querySelector('#mvany').onclick=()=>mvDo(mi.id)};

  // ---------- Set courts for playoffs (Dec 22): a bracket or consolation with `sched` {match#:{c:court, sl:slot}} uses exactly those courts and slots ----------
  //  Slot 0 = first Day 2 start, each slot = one match length. Top seeds stay on their championship court because each of their matches is set to it.
  {let cur=null;
   window.bracketDefs=(function(o){return function(p){const k=cur;cur=p;try{return o.apply(this,arguments)}finally{cur=k}}})(bracketDefs);
   window.layout=(function(o){return function(D){const p=cur;const r=o.apply(this,arguments);if(p&&p.sched){const pc=poolCourts(p);D.forEach(d=>{const x=p.sched[d.n];if(!x||x.sl==null)return;d.court=+x.c;d.c=pc.indexOf(+x.c);d.slot=x.sl;d.stage=x.sl+1})}return r}})(layout);
   window.consDefs=(function(o){return function(p){const k='cs2:'+p.id;if(memo[k])return memo[k];const L=o.apply(this,arguments);if(!p.sched||!L.length)return memo[k]=L;const par=pool(p.of),PD=bracketDefs(par),by={};PD.forEach(d=>by[mid(par,d.n)]=d);const thru=p.thru||2;const feed=PD.filter(d=>d.br<=thru).map(d=>mid(par,d.n));
     L.forEach(d=>{const x=p.sched[d.n];if(!x||x.sl==null)return;d.court=+x.c;d.stage=x.sl+1;d.after=feed.slice();
       // work: the quarterfinal loser if that quarterfinal is already over by then, else whoever is free
       if(d.wk&&d.wk.pl){const q=by[mid(par,d.wk.l)];if(q&&q.slot<x.sl)d.after.push(mid(par,q.n));else d.wk={prev:'L'}}
       else if(d.wk&&d.wk.l){const f=p.sched[d.wk.l];if(!(f&&f.sl<x.sl))d.wk={prev:'L'}}});return memo[k]=L}})(consDefs);
   // Pairings (Allen's order): no rematch, no same club, then: enough pairs made only of first-round losers to fill the early consolation matches
   // (later losers are working the quarterfinals then), then balanced seeds. Early matches go to the most rested pairs.
   window.consPairs=(function(o){return function(p){const k='cp2:'+p.id;if(k in memo)return memo[k];const base=o.apply(this,arguments);if(!base||!p.sched)return memo[k]=base;const par=pool(p.of),all=bracketDefs(par),D=all.filter(d=>d.br<=(p.thru||2));
     const pl={},lost={};D.forEach(d=>{const r=result(par,d.n);if(r){[r.a,r.b].forEach(t=>{(pl[t]=pl[t]||[]).push(d.slot)});lost[r.loser]=d.slot}});const mx=Math.max(...D.map(d=>d.slot));
     const early=p.breakMin?0:Object.values(p.sched).filter(x=>x.sl===mx+1).length;const seed=id=>{for(let i=0;i<psize(par);i++)if(slotTeam(par,i)===id)return i+1;return 99};
     const T=base.flat().sort((a,b)=>seed(a)-seed(b)),n=T.length,ix={};T.forEach((t,i)=>ix[t]=i);const club=id=>(((C().teams||[]).find(t=>t.id===id)||{}).club||'').trim().toLowerCase();
     const met=new Set();P().filter(q=>q.div===par.div&&!q.of).forEach(q=>defs(q).forEach(d=>{const r=result(q,d.n);if(r){met.add(r.a+'|'+r.b);met.add(r.b+'|'+r.a)}}));
     let best=null;const go=(rem,L,c)=>{if(best&&(c[0]>best.c[0]||(c[0]===best.c[0]&&c[1]>best.c[1])))return;if(rem.length<2){const f=Math.max(0,early-L.filter(([a,b])=>lost[a]<mx&&lost[b]<mx).length);const cc=[c[0],c[1],f,c[2]];if(!best||cc.some((v,i)=>v<best.c[i]&&cc.slice(0,i).every((w,j)=>w===best.c[j])))best={c:cc,L};return}
       const a=rem[0];for(let j=rem.length-1;j>0;j--){const b=rem[j];go(rem.filter((_,x)=>x&&x!==j),[...L,[a,b]],[c[0]+(met.has(a+'|'+b)?1:0),c[1]+(club(a)&&club(a)===club(b)?1:0),c[2]+Math.abs(ix[a]+ix[b]-(n-1))])}};go(T,[],[0,0,0]);
     const tired=t=>{const s=(pl[t]||[]).slice().sort((a,b)=>b-a);if(s[0]!==mx)return 0;let q=1;while(s[q]===s[0]-q)q++;return q};
     return memo[k]=best.L.map((x,i)=>({x,i,m:Math.max(tired(x[0]),tired(x[1])),s:tired(x[0])+tired(x[1])})).sort((a,b)=>(a.m-b.m)||(a.s-b.s)||(a.i-b.i)).map(y=>y.x)}})(consPairs)}

  // ---------- Break before consolation + work teams set on the schedule (Dec 24, 14U) ----------
  //  pool.breakMin = minutes every team in that pool rests after its last match (played or worked). sched[n].wk = work team: {pl:'d3poc',l:1} = loser of consolation 1, {pl:'d3po',w:{sz:8,k:0}} = winner of the 1st quarterfinal.
  //  sched[n].t with soft:1 = planned time only: the match moves earlier or later with the real finish times.
  {const brk=mi=>mi&&mi.p&&mi.p.breakMin?mi.p.breakMin*60000:0;const softT=mi=>{const x=psch(mi.p,mi.n);return!!(x&&x.soft)};
   const setWk=(p,L)=>{if(p&&p.sched)L.forEach(d=>{const x=p.sched[d.n];if(x&&x.wk){const w={...x.wk};['l','w'].forEach(z=>{const r=w[z];if(r&&r.sz){const f=(w.pl&&w.pl!==p.id?bracketDefs(pool(w.pl)):L).find(y=>y.sz===r.sz&&y.k===r.k);w[z]=f?f.n:null}});if(w.l==null&&w.w==null)return;d.wk=w;if(w.pl){const k=w.pl+'-'+(w.l||w.w);d.after=[...new Set([...(d.after||[]),k])]}}});return L};
   window.bracketDefs=(function(o){return function(p){return setWk(p,o.apply(this,arguments))}})(bracketDefs);
   window.consDefs=(function(o){return function(p){return setWk(p,o.apply(this,arguments))}})(consDefs);
   window.restInfo=(function(o){return function(id,mi){const b=brk(mi);if(!b)return o.apply(this,arguments);const L=(teamActs()[id]||[]).filter(x=>x.mi.seq<mi.seq&&poolDay(x.mi.p)===poolDay(mi.p)).map(x=>x.mi);if(!L.length)return null;
     const e=x=>x.st==='final'?x.m.finishedAt:Infinity;const last=L.reduce((a,x)=>e(x)>=e(a)?x:a);return{last,streak:1,three:false,rest:b,why:'on the '+mi.p.breakMin+'-minute break before consolation'}}})(restInfo);
   window.tgtStart=(function(o){return function(mi){let t=o.apply(this,arguments);const b=brk(mi);if(t==null||!b)return t;[mi.a,mi.b].forEach(id=>{const r=id&&restInfo(id,mi);if(r&&r.last.st==='final')t=Math.max(t,r.last.m.finishedAt+r.rest)});return t}})(tgtStart);
   window.estimates=function(){if(memo.est)return memo.est;const E={};const c0=C();const W=(c0.warmup??10)*60000,slot=(c0.slotMin??55)*60000;const t0=now();const d0=dayStart();
     const AM=allMatches();const byId={};AM.forEach(mi=>byId[mi.id]=mi);const TA=teamActs();memo.est=E;
     // courts a match was moved away from (or later on): the matches left there keep their planned times instead of sliding up into the gap (Dec 24)
     const left=new Set();AM.forEach(mi=>{if(!mi.m||(!mi.m.court&&!mi.m.time))return;const d=mi.d,p=mi.p,x=psch(p,d.n);const c0=d.court?+d.court:x&&x.c?+x.c:p.courts&&p.courts.length?+p.courts[d.c||0]:+p.court;if(mi.m.time||+mi.m.court!==c0)left.add(c0+'|'+poolDay(p))});
     const endOf=mi=>mi.st==='final'?mi.m.finishedAt:mi.st==='live'?Math.max(mi.m.startedAt+slot,t0+3*60000):(E[mi.id]!=null?E[mi.id]+slot:null);
     for(let pass=0;pass<4;pass++)courts().forEach(c=>{let free=d0,hp=false;
       AM.filter(mi=>mi.court===c).forEach(mi=>{
         if(mi.st==='final'){E[mi.id]=mi.m.startedAt||mi.m.finishedAt;free=mi.m.finishedAt;hp=true;return}
         if(mi.st==='live'){E[mi.id]=mi.m.startedAt;free=endOf(mi);hp=true;return}
         const ds=dayStart(poolDay(mi.p));let start=Math.max(ds,hp?free+W:free);if(mi.m&&mi.m.time)start=Math.max(start,mi.m.time);{const ft=fixedTime(mi.p,mi.n);if(ft!=null&&!(mi.m&&mi.m.time)&&!softT(mi))start=Math.max(start,ft)}if(left.has(c+'|'+poolDay(mi.p))&&!(mi.m&&mi.m.time)){const pt=planT()[mi.id];if(pt)start=Math.max(start,pt)}
         {const bk=mi.a&&mi.b?0:brk(mi);(mi.d.after||[]).forEach(id=>{const f=byId[id];const e=f&&endOf(f);if(e!=null)start=Math.max(start,e+bk)})}{const wr=mi.d.wk;if(wr&&!wr.pl&&(wr.l||wr.w)){const f=byId[mid(mi.p,wr.l||wr.w)];const e=f&&endOf(f);if(e!=null)start=Math.max(start,e)}}[mi.d.a,mi.d.b].forEach(r=>{if(r&&(r.w||r.l)){const f=byId[mid(mi.p,r.w||r.l)];const e=f&&endOf(f);if(e!=null)start=Math.max(start,e)}});[mi.d.a,mi.d.b].forEach(r=>{if(r&&r.s!=null&&!(r.s===0&&false)){const sl=(mi.p.slots||[])[r.s];if(sl&&sl.p&&!placeTeam(sl.p,sl.place))AM.forEach(x=>{if(x.p.id===sl.p){const e=endOf(x);if(e!=null)start=Math.max(start,e)}});if(sl&&sl.rank&&!rankTable(sl).complete)AM.forEach(x=>{if((sl.pools||[]).includes(x.p.id)){const e=endOf(x);if(e!=null)start=Math.max(start,e)}})}});
         [[mi.a,1],[mi.b,1],[mi.work,0]].forEach(([id,pl])=>{if(!id)return;
           const prev=(TA[id]||[]).filter(x=>x.mi.seq<mi.seq&&x.mi!==mi&&!(x.role==='work'&&!pl&&sameSplit(x.mi,mi))).pop();
           if(prev){const e=endOf(prev.mi);if(e!=null)start=Math.max(start,e+(pl&&prev.mi.court!==c?W:0))}
           if(pl){const ri=restInfo(id,mi);if(ri&&ri.rest){const e=endOf(ri.last);if(e!=null)start=Math.max(start,e+ri.rest)}}});
         if(t0>ds&&t0<ds+18*36e5)start=Math.max(start,t0);E[mi.id]=start;free=start+slot})});
     return E};}

  // ---------- Split work stays split after a match starts (Dec 22) ----------
  //  The app locks the work team in at the first point; this also remembers the partner court, so a planned split is never flagged as a double-booking.
  const splitMate=window.splitMate=mi=>{if(!mi||!mi.splitKey||!mi.work)return null;const x=allMatches().find(y=>y!==mi&&y.splitKey===mi.splitKey&&y.work===mi.work);return x?x.id:null};
  window.editMatch=(function(o){return function(id,fn){const mi=findMatch(id),mate=mi&&mi.st==='up'?splitMate(mi):null;return o.call(this,id,m=>{const was=m.startedAt;const r=fn(m);if(!was&&m.startedAt&&mate&&!m.splitPair&&!m.workOverride)m.splitPair=mate;if(was&&!m.startedAt&&!m.workOverride)delete m.splitPair;return r})}})(editMatch);

  try{bump();render();renderModal()}catch(e){}}
 go()})();
