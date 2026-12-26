// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch15.js (Dec 25). Loaded by patch14.js. Extra matches: admins add a match by hand (division, two teams, work team, day, court, time).
//  • Stored in the event as C().extras (server: extra_match), separate from pools: standings, seeding, brackets and badges for results never see them.
//  • Only on the last day. Any team can be picked; teams still playing or working are flagged, not blocked (Allen, Dec 25).
//  • They show on Courts, Live Matches and Team Pages and are scored like any match. Not started yet = an admin can delete it.
(function(){if(window.__p15)return;window.__p15=1;let tries=0;
 function go(){if(!(typeof A!=='undefined'&&typeof allMatches==='function'&&typeof schedTimes==='function'&&(window.OV?window.SY:window.__p14&&window.__p6&&typeof planT==='function'))){if(++tries<300)setTimeout(go,150);return}
  const slot=()=>(C().slotMin??55)*60000;const teamOk=id=>(C().teams||[]).some(t=>t.id===id);
  const hm=(day,t)=>{const[h,m]=String(t).split(':').map(Number);const d=new Date(dayStart(day));d.setHours(h,m,0,0);return d.getTime()};
  const isX=mi=>!!(mi&&mi.p&&mi.p.extra);window.isExtra=isX;
  const make=x=>{const p={id:x.id,name:((x.div||'')+' Extra Match').trim(),div:x.div||'',day:+x.day||1,round:99,format:'cons',extra:true,size:2,slots:[{t:x.a},{t:x.b}],court:+x.c,courts:[+x.c],sched:{1:{c:+x.c,t:x.t}}};
    const id=x.id+'-1',m=S.matches[id]||null,a=(m&&m.swapA)||x.a,b=(m&&m.swapB)||x.b,defW=x.w&&teamOk(x.w)?x.w:null,work=(m&&(m.workOverride||m.workTeam))||defW;
    return{id,p,d:{n:1,lab:'#'+x.no,a:{s:0},b:{s:1},wk:null,xm:true,by:x.by},n:1,court:m&&m.court?+m.court:+x.c,a,b,work,defW,m,st:m&&m.finishedAt?'final':m&&m.startedAt?'live':'up',seq:0,wPending:false,aL:tname(a),bL:tname(b),swapped:!!(m&&(m.swapA||m.swapB)),wL:work?tname(work):'Assign work team'}};
  // ---------- 4-team pools: who works Match 4 (Allen, Dec 25: only teams of that pool, and nobody works twice when it can be avoided) ----------
  //  M1 seed 2, M2 loser of M1, M3 winner of M1 have worked by then; only seed 3 hasn't. Seed 3 lost M2 → seed 3 works M4 (win or lose in M3).
  //  Seed 3 won M2 → it plays M4, both free teams have worked once already, so the loser of M3 works (can't be avoided).
  {const m4=DEF.mod&&DEF.mod[3];if(m4&&m4.wk&&m4.wk.l===3)m4.wk={l:3,s3:1};
   const s3=p=>{const r=result(p,2);return r?(r.loser===slotTeam(p,2)?r.loser:null):undefined};
   window.refTeam=(function(o){return function(p,r){if(r&&r.s3&&p){const t=s3(p);if(t)return t;if(t===undefined)return null}return o.apply(this,arguments)}})(refTeam);
   window.refLabel=(function(o){return function(p,r){if(r&&r.s3&&p){const t=s3(p);if(t)return tname(t);if(t===undefined){const x=slotTeam(p,2);return(x?sur(tname(x)):'Seed 3')+' if they lose M2, otherwise Loser of M3'}}return o.apply(this,arguments)}})(refLabel)}
  // ---------- the match list: extras are slotted in by time after everything else is worked out ----------
  window.allMatches=(function(o){return function(){const L=o.apply(this,arguments);if(L._ex)return L;L._ex=1;const X=(C().extras||[]).filter(x=>x&&teamOk(x.a)&&teamOk(x.b));if(!X.length)return L;
    const SL=slot();const key=mi=>{if(mi._k)return mi._k;const d=mi.d;const f=isX(mi)?(mi.m&&mi.m.time)||hm(mi.p.day,mi.p.sched[1].t):fixedTime(mi.p,mi.n);return f!=null?f:dayStart(poolDay(mi.p))+(d.stage!=null?d.stage-1:d.r?d.r-1:mi.n-1)*SL};
    X.map(make).sort((p,q)=>key(p)-key(q)).forEach(mi=>{const k=key(mi),dy=poolDay(mi.p);let i=L.length;while(i>0){const y=L[i-1],yd=poolDay(y.p);if(yd<dy||(yd===dy&&key(y)<=k))break;i--}L.splice(i,0,mi)});
    L.forEach((mi,i)=>mi.seq=i);noBadges(memo);return L}})(allMatches);
  // badges for results (sweep, upset, perfect day…) skip extra matches; the scorekeeper ones (Ace, Skyball, 10-4…) still count
  const FUNB=['ace','sky','block','nectar','gator','ninja','boom','loose','trucker'];
  function noBadges(M){if(window.OV||typeof window.allBadges!=='function'||M.bdg)return;
    const calc=()=>{const L=M.all,keep=memo;const plain=()=>Object.defineProperty(M,'bdg',{value:undefined,writable:true,configurable:true,enumerable:true});let F,B;memo=M;
      try{plain();F=allBadges();const X=L.filter(x=>!isX(x));X._wd=X._wf=X._ex=1;M.all=X;plain();B=allBadges()}finally{M.all=L;memo=keep}
      Object.keys(F).forEach(id=>{const f=F[id].earned,b=(B[id]=B[id]||{earned:{},pend:{}}).earned;FUNB.forEach(k=>{if(f[k])b[k]=f[k]})});return M.bdg=B};
    Object.defineProperty(M,'bdg',{configurable:true,enumerable:true,get:calc,set:v=>{const B=calc();if(v&&v!==B){Object.keys(v).forEach(k=>delete v[k]);Object.assign(v,B)}}})}
  // planned times: everyone else's are worked out as if the extras weren't there
  window.schedTimes=(function(o){return function(){if(memo.sch)return memo.sch;const L=allMatches();const X=L.filter(isX);if(!X.length)return o.apply(this,arguments);
    const B=L.filter(x=>!isX(x));B._wd=B._wf=B._ex=1;let R;memo.all=B;try{R=o.apply(this,arguments)}finally{memo.all=L}X.forEach(mi=>{R[mi.id]=(mi.m&&mi.m.time)||hm(mi.p.day,mi.p.sched[1].t)});return R}})(schedTimes);
  if(window.OV){try{bump();if(typeof drawOv==='function')drawOv()}catch(e){}return}

  const st=document.createElement('style');st.textContent='.xmbtn{margin:0 0 8px}#xm{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:75;display:flex;align-items:flex-end;justify-content:center}#xm .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px;max-height:92vh;overflow:auto;box-sizing:border-box}#xm h3{margin:0 0 2px}#xm select,#xm input{width:100%;box-sizing:border-box;font-size:16px;padding:10px;border:1.5px solid #cfd8dc;border-radius:10px;background:#fff;min-height:44px}#xm label.f{margin-top:10px;display:block}#xm .g3{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:8px}#xm .st{border-radius:12px;padding:10px 12px;margin-top:12px;font-size:14.5px;line-height:1.35;background:#eef3f5}#xm .st.ok{background:#e8f6ec;color:#14532d}#xm .st.bad{background:#fdecea;color:#8a1c12}#xm .st div+div{margin-top:5px}';document.head.appendChild(st);
  const can=()=>isAdmin()&&!(window.EVMODE&&EVMODE.kind);
  const strip=x=>{const d=document.createElement('div');d.innerHTML=String(x).replace(/ (Move one to another court or time|Move one of the matches|Pick another work team)\./,'');return d.textContent};
  const lab=mi=>(mi.p.div?mi.p.div+' ':'')+shortName(mi.p)+' '+(isBr(mi.p)?mi.d.lab:'M'+mi.n);
  const wd=()=>new Set((C().wd||[]).map(x=>x.id));
  // what would happen if this match were on the schedule (nothing is stored)
  function check(x){const base=new Set(courtConflicts().map(f=>f.txt)),E0={...estimates()};const cfg=S.cfg,keep=memo;const out=[];const t=hm(x.day,x.t);
    if(t<now()-5*60000)out.push('That time has already passed.');
    try{S.cfg={...cfg,extras:(cfg.extras||[]).concat([{...x,id:'xnew',no:0}])};memo={};const E=estimates();courtConflicts().map(f=>f.txt).filter(f=>!base.has(f)).forEach(f=>out.push((/is working two courts/.test(f)?strip(f)+' They would split ✂️: one player on each court.':strip(f)).replace(/ Extra Match #0/g,' new match').replace(/the new match/g,'the new match')));
      const live=allMatches().find(y=>y.st==='live'&&y.court===x.c&&!isX(y));if(!out.length&&E['xnew-1']>t+60000)out.push('It can’t start until about '+fmt(E['xnew-1'])+'. '+(live?'Ct '+x.c+' has a match in progress.':'A team or the court isn’t free before then, or a team needs its rest break.'));
      let w=null;allMatches().forEach(y=>{if(y.id==='xnew-1'||y.st!=='up'||poolDay(y.p)!==x.day)return;const d=E[y.id]-E0[y.id];if(d>60000&&(!w||d>w.d))w={y,d}});if(w)out.push('It would push '+lab(w.y)+' back to '+fmt(E[w.y.id])+'.')}
    finally{S.cfg=cfg;memo=keep}return out}
  const played=(a,b)=>allMatches().find(m=>(m.a===a&&m.b===b)||(m.a===b&&m.b===a));
  let F=null,busy=false;
  function openTimes(day){ // earliest court to finish that day
    const E=estimates(),SL=slot(),W=(C().warmup??10)*60000;const end={};courts().forEach(c=>end[c]=dayStart(day));allMatches().forEach(m=>{if(poolDay(m.p)!==day)return;const e=m.st==='final'?m.m.finishedAt+W:m.st==='live'?Math.max(m.m.startedAt+SL,now())+W:E[m.id]+SL;if(end[m.court]!=null)end[m.court]=Math.max(end[m.court],e)});
    const c=courts().sort((a,b)=>end[a]-end[b]||a-b)[0];const t=Math.ceil(Math.max(end[c]||0,now()<dayStart(day)+18*36e5?now():0)/3e5)*3e5;return{c,t:hhmm(t)}}
  // ---------- who can play or work an extra match: out of the bracket and consolation, no work left, not in another extra match ----------
  const xday=()=>Math.max(...days());
  function teamState(div){const k='xts:'+div;if(memo[k])return memo[k];const R={},AM=allMatches(),out=wd();const BR=P().filter(p=>(p.div||'')===div&&(p.format==='bracket'||p.format==='de'));
    const seat={};BR.forEach(p=>{for(let i=0;i<psize(p);i++){const id=slotTeam(p,i);if(id&&!seat[id])seat[id]=p}});
    (C().teams||[]).filter(t=>(t.div||'')===div&&!out.has(t.id)).forEach(t=>{const id=t.id;const say=(g,why)=>{R[id]={id,name:t.name,g,why}};
      const at=m=>(m.st==='live'?'now, ':'')+'Ct '+m.court+(m.st==='live'?'':' at '+fmt(estimates()[m.id]));
      const play=AM.find(m=>m.st!=='final'&&(m.a===id||m.b===id));if(play)return say('in',isX(play)?'in Extra Match '+play.d.lab:'plays '+at(play));
      const p=seat[id];if(!p)return say('in','not in a bracket yet');
      const lost=defs(p).find(d=>{const r=result(p,d.n);return r&&r.loser===id}),fin=defs(p).find(d=>!defs(p).some(x=>[x.a,x.b].some(r=>r&&r.w===d.n)));
      if(!lost){const f=fin&&result(p,fin.n);if(!(f&&f.winner===id))return say('in','still in the bracket')}
      else{const co=P().find(q=>q.format==='cons'&&q.of===p.id);if(co&&lost.br<=(co.thru||2)&&!consPairs(co))return say('in','waiting for consolation')}
      const w=AM.find(m=>m.st!=='final'&&m.work===id);if(w)return say('work','works '+at(w));
      say('ok','')});
    return memo[k]=R}
  function opts(div,sel,none){const T=Object.values(teamState(div)).sort((a,b)=>a.name.localeCompare(b.name));const g=(k,l)=>{const L=T.filter(t=>t.g===k);return L.length?`<optgroup label="${l}">${L.map(t=>`<option value="${esc(t.id)}" ${t.id===sel?'selected':''}>${k==='ok'?'':'⚠ '}${esc(t.name)}${t.why?' ('+esc(t.why)+')':''}</option>`).join('')}</optgroup>`:''};
    return`<option value="">${none}</option>`+g('ok','Out and free')+g('work','⚠ Out, still working')+g('in','⚠ Not out yet')}
  function draw(){const el=document.getElementById('xm');if(!el||!F)return;const q=i=>el.querySelector('#'+i);const D=divs();
    q('xm_div').innerHTML=D.map(d=>`<option ${d===F.div?'selected':''}>${esc(d)}</option>`).join('');q('xm_a').innerHTML=opts(F.div,F.a,'Choose a team');q('xm_b').innerHTML=opts(F.div,F.b,'Choose a team');q('xm_w').innerHTML=opts(F.div,F.w,'Assign later').replace('</option>','</option><option value="ref" '+(F.w==='ref'?'selected':'')+'>Winner or loser of a match…</option>');
    status()}
  function status(){const el=document.getElementById('xm');if(!el||!F)return;const s=el.querySelector('#xm_st'),b=el.querySelector('#xm_go');
    const E=estimates(),t=F.t?hm(F.day,F.t):null;const used=new Set();if(t!=null)allMatches().forEach(m=>{if(poolDay(m.p)===F.day&&m.st!=='final'){const x=m.st==='live'?Math.max(m.m.startedAt,now()-slot()+3e5):E[m.id];if(Math.abs(x-t)<slot())used.add(m.court)}});
    el.querySelector('#xm_c').innerHTML=courts().map(c=>`<option value="${c}" ${c===F.c?'selected':''}>Ct ${c}${used.has(c)?' (in use)':''}</option>`).join('');
    const TS=teamState(F.div);
    let e='';if(!F.a||!F.b)e='Pick both teams.';else if(F.a===F.b)e='Pick two different teams.';else if(F.w&&(F.w===F.a||F.w===F.b))e='The work team can’t be one of the teams playing.';else if(!F.t)e='Pick a time.';
    if(e){s.className='st';s.textContent=e;b.disabled=true;b.textContent='Add match';F.ok=null;return}
    const L=[F.a,F.b,F.w==='ref'?'':F.w].filter(Boolean).map(id=>{const t=TS[id];return !t?tname(id)+' has withdrawn.':t.g==='ok'?'':t.g==='work'?t.name+' still has to work ('+t.why.replace(/^works /,'')+').':t.name+' isn’t out yet ('+t.why+').'}).filter(Boolean).concat(check({...F,w:F.w==='ref'?'':F.w}));const p=played(F.a,F.b);b.disabled=false;b.textContent=L.length?'Add anyway':'Add match';b.classList.toggle('pri',!L.length);F.ok=!L.length;
    s.className='st '+(L.length?'bad':'ok');s.innerHTML=(L.length?L.map(x=>`<div>⚠ ${esc(x)}</div>`).join(''):`<div><b>✓ Ct ${F.c} is open at ${fmt(hm(F.day,F.t))}</b>${F.w==='ref'?'. Both teams are free. You’ll pick the match for the work team next.':F.w?', and all three teams are free.':'. Both teams are free. No work team yet.'}</div>`)+(p?`<div>These teams ${p.st==='final'?'already played':'are already set to play'} each other (${esc(lab(p))}).</div>`:'')}
  A.xadd=d0=>{if(!can())return;const day=xday();const D=divs();const f=cfGet();F={day,by:null,div:d0&&D.includes(d0.div)?d0.div:f&&f.mode==='div'&&D.includes(f.div)?f.div:D[0],a:'',b:'',w:'',...openTimes(day)};const old=document.getElementById('xm');if(old)old.remove();
    const x=document.createElement('div');x.id='xm';x.innerHTML=`<div class="sheet"><h3>Add a match</h3><div class="sm mut">An extra match. It doesn’t count toward standings, seeding or brackets. Only ${dayName(day)} · Day ${day}. Teams still playing or working are marked ⚠.</div>
      <label class="f" for="xm_div">Division</label><select id="xm_div"></select>
      <label class="f" for="xm_a">Team A</label><select id="xm_a"></select><label class="f" for="xm_b">Team B</label><select id="xm_b"></select><label class="f" for="xm_w">Work team</label><select id="xm_w"></select>
      <div class="g3" style="grid-template-columns:1fr 1fr"><div><label class="f" for="xm_c">Court</label><select id="xm_c"></select></div><div><label class="f" for="xm_t">Start time</label><input type="time" id="xm_t" step="300" value="${F.t}"></div></div>
      <div class="st" id="xm_st"></div><div class="btns" style="margin-top:14px"><button class="btn pri" id="xm_go">Add match</button><button class="btn" id="xm_no">Cancel</button></div></div>`;document.body.appendChild(x);
    x.addEventListener('change',e=>{const i=e.target.id,v=e.target.value;if(!F)return;if(i==='xm_div'){F.div=v;F.a=F.b=F.w='';draw()}else if(i==='xm_a'||i==='xm_b'||i==='xm_w'){F[i.slice(3)]=v;status()}else if(i==='xm_c'){F.c=+v;status()}else if(i==='xm_t'){F.t=v;status()}});
    x.addEventListener('click',e=>{e.stopPropagation();if(e.target===x||e.target.id==='xm_no'){x.remove();F=null}else if(e.target.id==='xm_go')save()});draw()};
  const rpc=async(op,id,data)=>{try{const q=await window.SB2.rpc('extra_match',{p_code:adminCode(),p_op:op,p_id:id,p_data:data});return q&&!q.error?q.data:null}catch(e){return null}};
  const ERR={code:'Your admin code no longer works. Sign in again.',bad:'Not saved. Check the teams, court and time.',full:'That’s the limit of 60 extra matches.',started:'This match has started. Reset it to not started first, then delete it.'};
  async function save(){if(!F||busy||!can())return;draw();const b=document.getElementById('xm_go');if(!b||b.disabled)return;busy=true;b.disabled=true;const f={...F};
    const r=await rpc('add',null,{div:f.div,a:f.a,b:f.b,w:f.w==='ref'?'':f.w,c:f.c,day:f.day,t:f.t,by:myName()||''});busy=false;
    if(!r||!r.ok){b.disabled=false;toast(r?ERR[r.err]||ERR.bad:'No connection. Check Courts before trying again.');if(!r&&window.pollMatches)pollMatches(false);return}
    S.cfg={...S.cfg,extras:r.extras};bump();const x=document.getElementById('xm');if(x)x.remove();F=null;S.gday=f.day;render();toast('✓ Match added: Ct '+f.c+' at '+fmt(hm(f.day,f.t)));if(f.w==='ref'&&r.x&&A.wropen)A.wropen({id:r.x.id+'-1'});else if(f.w&&r.x){const nm=findMatch(r.x.id+'-1');if(nm&&typeof otherWork==='function'&&otherWork(f.w,nm))assignWork(nm.id,f.w)}}
  A.xdel=async d=>{const mi=findMatch(d.id);if(!can()||!isX(mi)||busy)return;if(!confirm('Delete '+lab(mi)+' ('+mi.aL+' vs '+mi.bL+')?'))return;busy=true;const r=await rpc('del',mi.p.id,{});busy=false;
    if(!r||!r.ok){toast(r?ERR[r.err]||ERR.bad:'No connection. Try again.');return}const mm={...S.matches};delete mm[mi.id];S.matches=mm;S.cfg={...S.cfg,extras:r.extras};S.sel=null;S.view='courts';bump();render();toast('Match deleted')};
  // ---------- match screen ----------
  const NOTE='<div class="card" style="border:2px solid #f0b429;background:#fffaf0"><b>Extra match</b><div class="sm">It doesn’t count toward standings, seeding or the bracket.</div></div>';
  const put=(h,x)=>{const i=h.indexOf('<div class="card"');return i<0?h+x:h.slice(0,i)+x+h.slice(i)};
  window.vScorePublic=(function(o){return function(mi){const h=o.apply(this,arguments);return isX(mi)?put(h,NOTE):h}})(vScorePublic);
  window.vScore=(function(o){return function(){let h=o.apply(this,arguments);try{const mi=S.sel&&findMatch(S.sel);if(!isX(mi))return h;h=h.replace(' · Match 1 (#',' #').replace(/( #\d+)\)<br>/,'$1<br>');if(h.indexOf(NOTE)<0)h=put(h,NOTE);
      if(can()&&mi.st==='up')h+=`<div class="card"><div class="btns" style="margin:0"><button class="btn warn" data-act="xdel" data-id="${esc(mi.id)}">Delete this extra match</button></div></div>`}catch(e){}return h}})(vScore);
  // Team Page "What's next": a team that may have to work Match 4 of its 4-team pool sees it
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);try{const id=S.team;const AM=allMatches();const nx=AM.find(m=>m.p.format==='mod'&&m.st!=='final'&&(m.a===id||m.b===id));if(!nx||!DEF.mod[3].wk.s3)return h;
      const m4=AM.find(m=>m.p===nx.p&&m.n===4);if(!m4||m4.st!=='up'||(m4.m&&m4.m.workOverride))return h;const w='work M4 at ~'+fmt(estimates()[m4.id])+' · Ct '+m4.court;const third=slotTeam(nx.p,2)===id;
      if(nx.n===2&&third)return h.replace(/(<div class="l"><b>Lose<\/b> → (?:(?!<\/div>).)*)(<\/div>)/,'$1, then '+w+'$2');
      if(nx.n===3&&(third||(result(nx.p,2)||{}).winner===slotTeam(nx.p,2)))return h.replace(/(<div class="next"><div class="t">What’s next<\/div>)/,'$1<div class="l">'+(third?'<b>After this match</b> → ':result(nx.p,2)&&result(nx.p,2).winner===slotTeam(nx.p,2)?'<b>Lose</b> → ':'')+w+'</div>')}catch(e){}return h}})(vTeam);
  // ---------- division page, under the consolation matches: this division's extra matches + the button ----------
  window.listView=(function(o){return function(p){let h=o.apply(this,arguments);try{if(!p||p.format!=='cons'||p.extra)return h;const X=allMatches().filter(m=>isX(m)&&(m.p.div||'')===(p.div||''));
      if(X.length)h+=`<div class="b" style="margin:14px 2px 0;color:var(--deep);font-size:12px;text-transform:uppercase;letter-spacing:.5px">Extra matches</div><div class="legend" style="margin:2px 2px 0">These don’t count toward standings, seeding or the bracket.</div>`+X.map(m=>{const r=o.call(this,m.p),i=r.indexOf('<div class="mrow');return i<0?'':r.slice(i).replace('<span>'+esc(m.d.lab)+'</span>','<span>Extra Match '+esc(m.d.lab)+'</span>')}).join('');
      if(can()&&poolDay(p)===xday())h+=`<div class="btns" style="margin-top:12px"><button class="btn pri" data-act="xadd" data-div="${esc(p.div||'')}">+ Add match</button></div>`}catch(e){}return h}})(listView);
  // ---------- Courts: + Add match ----------
  window.render=(function(o){return function(){const r=o.apply(this,arguments);try{if(S.view==='courts'&&can()&&S.gday===xday()&&!document.querySelector('.xmbtn')){const w=document.querySelector('.dghint')||document.querySelector('.gwrap');if(w){const b=document.createElement('button');b.className='btn pri xmbtn';b.dataset.act='xadd';b.textContent='+ Add match';w.parentNode.insertBefore(b,w)}}}catch(e){}return r}})(render);
  try{bump();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p16load||window.OV)return;window.__p16load=1;var s=document.createElement('script');s.src='patch16.js?v='+Date.now();document.body.appendChild(s)})();
(function(){if(location.protocol.indexOf('http')!==0||!window.OV||window.__p18load)return;window.__p18load=1;var s=document.createElement('script');s.src='patch18.js?v='+Date.now();document.body.appendChild(s)})();
