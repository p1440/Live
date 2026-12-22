// p1440 Live — patch6.js (Dec 21). Loaded by patch5.js; waits until patch5 is ready.
//  Sign In page and 👤 team picker: type the athlete's name to find the team (no long list to scroll).
//  Signed-in search: finished teams open their Team Page; team name on a live/next row opens the Team Page.
//  18U/16U Round 2: pool buttons in two rows (Pools 1–6, 7–12).
//  Team field shows only for Players and Parents (coaches, staff, fans and admins don't pick a team).
//  Courts tab (Dec 22): flags double-booked courts and teams; no false alarms when matches run a few minutes late.
//  Match times (Dec 22): typed times work on Day 2 and re-order the court. Work team guard: asks before assigning a team that plays then.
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
   window.workClashes=()=>[]; // replaced by conflicts()
   window.flags=(function(o){return function(){const F=o.apply(this,arguments);if(F._cf)return F;F._cf=1;F.push(...conflicts());
     const rank={red:0,amber:1,gray:2};F.sort((a,b)=>((b.med?1:0)-(a.med?1:0))||(rank[a.lvl]-rank[b.lvl])||((b.cfx?1:0)-(a.cfx?1:0)));return F}})(flags);
   window.visFlags=function(){const vc=visCourts();return flags().filter(f=>f.c==null||(f.cs||[f.c]).some(c=>vc.includes(c)))}}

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
     const hand=mi=>!!(mi.m&&(mi.m.workOverride||mi.m.workTeam||mi.m.splitPair));const open=L.filter(mi=>mi.st!=='final');if(!open.some(mi=>mi.st==='up'&&mi.work&&!hand(mi)))return L;
     const plays={},works={};open.forEach(mi=>[mi.a,mi.b].forEach(id=>{if(id)(plays[id]=plays[id]||[]).push(mi)}));
     const claim=(id,mi)=>{(works[id]=works[id]||[]).push(mi)};const busy=(id,mi)=>id===mi.a||id===mi.b||(plays[id]||[]).some(x=>x!==mi&&overlapMs(x,mi))||(works[id]||[]).some(x=>x!==mi&&!sameSplit(x,mi)&&overlapMs(x,mi));
     open.forEach(mi=>{if(mi.work&&(mi.st==='live'||hand(mi)))claim(mi.work,mi)});
     const T=planT(),done=L.filter(x=>x.st==='final'&&!x.wdv&&x.a&&x.b).sort((x,y)=>(T[y.id]-T[x.id])||(x.m.finishedAt-y.m.finishedAt));const W=wdSet();
     const seen=new Set();open.forEach(mi=>{if(mi.st!=='up'||!mi.work||hand(mi)||seen.has(mi))return;const grp=mi.splitKey?open.filter(x=>x.splitKey===mi.splitKey&&x.work===mi.work):[mi];grp.forEach(x=>seen.add(x));
       if(grp.some(x=>x.st!=='up'||hand(x))||!grp.some(x=>busy(mi.work,x))){grp.forEach(x=>claim(mi.work,x));return}
       let pick=null;for(const side of['L','W']){for(const x of done){if(pick||x.p.div!==mi.p.div||poolDay(x.p)!==poolDay(mi.p))continue;const w=tally(x.m).winner;if(!w)continue;const id=(w==='A')===(side==='W')?x.a:x.b;if(!W.has(id)&&!grp.some(g=>busy(id,g)))pick=id}}
       if(pick)grp.forEach(x=>{x.work=x.defW=pick;x.wLab=null;const pl=tname(pick).split(' / ');x.wL=x.split==null?tname(pick):(pl[x.split]||pl[0]).trim()+' (split work'+(grp.length>1?' · partner on Ct '+grp.find(g=>g!==x).court:'')+')'});
       grp.forEach(x=>claim(mi.work,x))})}catch(e){}return L}})(allMatches);

  try{bump();render();renderModal()}catch(e){}}
 go()})();
