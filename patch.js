// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// Dec 26: hidden copy of the app inside the score overlay page (see patch18.js): it only works out matches and times. No polling, no drawing, no visit counts.
if(window.name==='p1440engine'&&window.parent!==window){try{Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return'hidden'}});Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true}})}catch(e){}window.track=function(){};window.render=function(){};window.renderNav=function(){}}
// p1440 Live small updates. Loaded after the main app (index.html).
// Dec 15: public match screen - scoreboard (Sets 1-3) above the score; live links and jersey notes under each score box;
// player names one per line; no live/jersey in pool standings.
(function(){var st=document.createElement('style');st.textContent='.pubsb{align-items:start}.pubt .nm{flex:none;min-height:0}.pubsb{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.pubcol{min-width:0}.pn{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pubt .pn{font-size:15px}.pubtab .pn{font-size:14px}.pubtab th.n,.pubtab td.n{padding-left:10px}.pubx{text-align:center;margin-top:8px}.pubx .tbadge{margin:2px 3px}table.st:not(.pubtab) .tbadge,table.st:not(.pubtab) .look{display:none}';document.head.appendChild(st)})();
function vScorePublic(mi){const m=mi.m||blankMatch();const t=tally(m);const final=mi.st==='final';const run=(m.timeouts||[]).find(x=>!x.end);
  const toMs=(C().toSec??60)*1000;const cur=Math.min(t.cur,2);const sets=m.sets||[[0,0],[0,0],[0,0]];
  const played=[0,1,2];
  const nm=s=>esc(s==='A'?mi.aL:mi.bL);
  const nm2=s=>{const id=s==='A'?mi.a:mi.b;const fs=n=>n.length>20?' style="font-size:12.5px"':n.length>16?' style="font-size:13.5px"':'';return id?pnames(id).map(n=>`<span class="pn"${fs(n)}>${esc(n)}</span>`).join(''):`<span class="pn">${nm(s)}</span>`};
  let h=`<div class="row" style="margin-bottom:8px"><button class="btn" data-act="back">‹ Back</button><div class="sp"></div><span class="pill ${final?'p-final':mi.st==='live'?'p-live':'p-ready'}">${final?'Final':mi.st==='live'?'Live':'Starts '+fmt(estimates()[mi.id])}</span></div>
  <div class="card" style="padding:12px 14px"><div class="ct" style="font-size:24px">Court ${mi.court}</div></div>`;
  if(m.forfeit)h+=`<div class="card"><b>${nm(m.forfeit)}</b> forfeited.</div>`;
  if(run&&!final)h+=`<div class="tobar"><div class="sp"><div class="sm" style="opacity:.8">TIMEOUT · ${esc(tname(run.team==='A'?mi.a:mi.b)||'')}</div><div class="cd" data-cd="${run.start}"></div></div></div>`;
  {const md=openMed(m);if(md&&!final)h+=`<div class="tobar" style="background:#b42318"><div class="sp"><div class="sm" style="opacity:.95">MEDICAL TIMEOUT · ${esc(tname(md.team==='A'?mi.a:mi.b))}</div></div></div>`}
  h+=`<div class="card" style="margin-top:10px"><h2>Scoreboard</h2><table class="st pubtab"><tr><th>Team</th>${played.map(i=>`<th class="n">Set ${i+1}</th>`).join('')}</tr>`+
    ['A','B'].map(side=>{const k=side==='A'?0:1;return`<tr class="${t.winner===side?'win':''}"><td><span class="tlink" data-act="team" data-id="${side==='A'?mi.a:mi.b}">${nm2(side)}</span></td>${played.map(i=>{const s=sets[i];const w=setWinner(s,i);return`<td class="n ${w===side?'b':''}">${mi.st==='up'||i>cur?'–':s[k]}</td>`}).join('')}</tr>`}).join('')+'</table>'+
    `${final?`<div class="okline" style="margin-top:8px">Final · ${nm(t.winner)} win ${Math.max(t.A,t.B)}–${Math.min(t.A,t.B)}</div>`:''}</div>`;
  if(!final){h+=`<div class="sm mut b" style="text-align:center;margin:12px 0 6px;letter-spacing:.5px">${mi.st==='live'?'SET '+(cur+1)+' · FIRST TO '+setTarget(cur):'NOT STARTED'}</div><div class="pubsb">`+
    ['A','B'].map(side=>{const k=side==='A'?0:1;const used=(m.timeouts||[]).find(x=>x.team===side&&x.set===cur);
      const tid=side==='A'?mi.a:mi.b;return`<div class="pubcol"><div class="pubt ${side==='A'?'a':'b'}"><div class="nm">${nm2(side)}</div><div class="big">${sets[cur][k]||0}</div><div class="sm mut">${used?(used.end?'Timeout used':'In timeout'):'&nbsp;'}</div></div>${streamBtn(tid)||lookLine(tid)?`<div class="pubx">${streamBtn(tid)}${lookLine(tid)}</div>`:''}</div>`}).join('')+'</div>'}
  const TO=(m.timeouts||[]).slice().sort((a,b)=>a.start-b.start);
  if(TO.length)h+=`<div class="card"><h2>Timeouts</h2>${TO.map(x=>`<div class="kv"><span>Set ${x.set+1} · ${esc(tname(x.team==='A'?mi.a:mi.b))}</span><span class="sm mut">${fmt(x.start)}${x.end?'':' · now'}</span></div>`).join('')}</div>`;
  return h}
// Dec 15: Set Times log shows durations as 53m 23s.
function durMS(ms){const s=Math.max(0,Math.round(ms/1000));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+'h ':'')+m+'m '+String(x).padStart(2,'0')+'s'}
function vStats(){const rows=[];allMatches().forEach(mi=>{const m=mi.m;if(!m||!m.finishedAt||m.forfeit||!m.startedAt)return;const se=m.setEnd||[];const d=[];let pv=m.startedAt;
    for(let i=0;i<3;i++){if(!se[i])break;d.push(se[i]-pv);pv=se[i]}const t=tally(m);rows.push({mi,d,total:m.finishedAt-m.startedAt,three:t.A+t.B===3,div:mi.p.div||''})});
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;const f=v=>v==null?'–':durMS(v);
  let h=`<div class="card"><h2>Average set times</h2><div class="legend" style="margin:-4px 0 8px">From the first point to the moment each set’s winning score is entered. Projected: ${C().slotMin??55} min per match slot.</div><div style="overflow-x:auto"><table class="wt stt"><tr><th>Division</th><th>Matches</th><th>Set 1</th><th>Set 2</th><th>Set 3</th><th>2-set match</th><th>3-set match</th></tr>`;
  [['All',rows],...divs().map(d=>[d||'All teams',rows.filter(r=>r.div===d)])].forEach(([n,R])=>{h+=`<tr><td class="b">${esc(n)}</td><td>${R.length}</td>${[0,1,2].map(i=>`<td>${f(avg(R.filter(r=>r.d[i]!=null).map(r=>r.d[i])))}</td>`).join('')}<td>${f(avg(R.filter(r=>!r.three).map(r=>r.total)))}</td><td>${f(avg(R.filter(r=>r.three).map(r=>r.total)))}</td></tr>`});
  h+='</table></div></div><div class="card"><h2>Match log</h2>';
  h+=rows.length?rows.sort((a,b)=>b.mi.m.finishedAt-a.mi.m.finishedAt).map(r=>`<div class="kv"><span><b>Ct ${r.mi.court}</b> · ${esc(r.mi.p.name)} M${r.mi.n}</span><span>${r.d.map((x,i)=>'S'+(i+1)+' '+durMS(x)).join(' · ')} · total <b>${durMS(r.total)}</b></span></div>`).join(''):'<div class="mut sm">No finished matches yet.</div>';
  return h+'</div>'}
// Dec 15: scorer match screen - one player per line in the team boxes.
function pLines(id,label){const fs=n=>n.length>20?' style="font-size:12.5px"':n.length>16?' style="font-size:13.5px"':'';return id?pnames(id).map(n=>`<span class="pn"${fs(n)}>${esc(n)}</span>`).join(''):`<span class="pn">${esc(label||'')}</span>`}
(function(){var st=document.createElement('style');st.textContent='.tp .pn{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tp .nm .callb,.tp .nm .tbadge{margin-top:3px}';document.head.appendChild(st)})();
window.vScore=(function(orig){return function(){let h=orig.apply(this,arguments);if(!canScore())return h;const mi=findMatch(S.sel);if(!mi)return h;
  ['a','b'].forEach(k=>{const id=k==='a'?mi.a:mi.b,lab=k==='a'?mi.aL:mi.bL;h=h.split('<div class="tp '+k+'"><div class="nm">'+esc(lab)).join('<div class="tp '+k+'"><div class="nm">'+pLines(id,lab))});return h}})(vScore);
// Dec 15: pool pages, standings and match cards - each player's name on its own line, never split mid-name.
(function(){var st=document.createElement('style');st.textContent='.pnb{display:block;white-space:nowrap}.pni{white-space:nowrap}';document.head.appendChild(st)})();
function fixNames(){const app=document.getElementById('app');if(!app)return;const T=new Set((C().teams||[]).map(t=>t.name));
  app.querySelectorAll('.tlink, .tm .nm').forEach(el=>{if(el.children.length||el.closest('.gwrap,.bwrap,.bk,.pubtab,.tp'))return;const tx=el.textContent;if(!T.has(tx)||tx.indexOf(' / ')<0)return;
    el.innerHTML=tx.split(' / ').map(n=>'<span class="pnb">'+esc(n)+'</span>').join('');
    let n=el.nextSibling;while(n&&((n.nodeType===3&&!n.textContent.trim())||(n.nodeType===1&&n.tagName!=='BR'&&getComputedStyle(n).display==='none')))n=n.nextSibling;if(n&&n.tagName==='BR')n.remove()});
  const names=[...T].filter(n=>n.indexOf(' / ')>0).sort((x,y)=>y.length-x.length);if(!names.length)return;
  const re=new RegExp(names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const w=document.createTreeWalker(app,NodeFilter.SHOW_TEXT,{acceptNode:t=>{const pe=t.parentElement;if(!pe||pe.closest('.gwrap,.bwrap,.pni,.pnb,script,style,input,textarea,select'))return NodeFilter.FILTER_REJECT;re.lastIndex=0;return re.test(t.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(t=>{const s=t.nodeValue;const frag=document.createDocumentFragment();let last=0;re.lastIndex=0;let m;
    while((m=re.exec(s))){if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));m[0].split(' / ').forEach((n,i)=>{if(i)frag.appendChild(document.createTextNode(' / '));const sp=document.createElement('span');sp.className='pni';sp.textContent=n;frag.appendChild(sp)});last=m.index+m[0].length}
    if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(frag,t)})}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{fixNames()}catch(e){}return r}})(render);
// Dec 15: pool standings in their own box, set apart from the match cards.
(function(){var st=document.createElement('style');st.textContent='.stbox{border:1.5px solid #c9dfe5;background:#f4f9fa;border-radius:12px;padding:6px 10px 2px;margin:6px 0 14px}.stbox table.st tr:last-child td{border-bottom:none}.stbox .stlab{font-size:11px;font-weight:700;letter-spacing:.8px;color:#5b7a85;margin:4px 2px 0}';document.head.appendChild(st)})();
function boxStandings(){const app=document.getElementById('app');if(!app)return;
  app.querySelectorAll('table.st:not(.pubtab)').forEach(tb=>{if(tb.closest('.stbox'))return;const hd=tb.querySelector('tr');if(!hd||!/Pt ratio/i.test(hd.textContent))return;
    const box=document.createElement('div');box.className='stbox';box.innerHTML='<div class="stlab">STANDINGS</div>';const nx=tb.nextElementSibling;tb.parentNode.insertBefore(box,tb);box.appendChild(tb);
    if(nx&&nx.querySelector&&nx.querySelector('[data-act="tntog"]'))box.appendChild(nx)})}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{boxStandings()}catch(e){}return r}})(render);
// Dec 15: public and scorer views - search bar replaces the Divisions tab. Public: Find your athlete. Scorer: Find my court.
(function(){var st=document.createElement('style');st.textContent='nav.navq{display:block;background:var(--sand);padding:8px 12px;position:relative;overflow:visible}nav.navq .nqw{position:relative;max-width:1100px;margin:0 auto}nav.navq input{width:100%;box-sizing:border-box;border:1.5px solid #d8d0bd;border-radius:12px;padding:10px 12px 10px 36px;font-size:16px;background:#fff}nav.navq .nqi{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:15px;opacity:.6;pointer-events:none}#nqres{position:absolute;left:12px;right:12px;top:100%;z-index:20;max-height:65vh;overflow-y:auto;max-width:1076px;margin:0 auto}#nqres{background:var(--sand);padding:2px 6px 8px;border-radius:0 0 14px 14px;box-shadow:0 10px 20px rgba(0,0,0,.12)}#nqres:empty{display:none}#nqres .sres{box-shadow:0 6px 18px rgba(0,0,0,.12)}#nqres .ctn{font-size:18px;font-weight:800;color:var(--deep)}body.navq .hero,body.navq #search,body.navq #sres{display:none}.logo{cursor:pointer}';document.head.appendChild(st)})();
function courtFindHTML(q){q=(q||'').trim().toLowerCase();const AM=allMatches();const E=estimates();
  const row=(mi,c,extra)=>{if(!mi)return`<div class="sres"><div class="ctn">Court ${c}</div><div class="sm mut">No more matches on this court.</div></div>`;
    const when=mi.st==='live'?'<span class="pill p-live">Live</span>':'Next · ~'+fmt(E[mi.id]);
    return`<div class="sres" data-act="open" data-id="${mi.id}"><div class="ctn">Court ${mi.court}</div>${extra?`<div class="sm b">${extra}</div>`:''}<div class="sm mut">${when} · ${esc(mi.p.div||'')} ${esc(shortName(mi.p))} M${mi.n}</div><div class="sm">${esc(mi.aL)} <span class="mut">v</span> ${esc(mi.bL)}</div></div>`};
  const teamRows=(ids,lim)=>ids.slice(0,lim).map(id=>{const ms=AM.filter(mi=>mi.st!=='final'&&(mi.a===id||mi.b===id||mi.work===id)).sort((x,y)=>(x.st==='live'?0:1)-(y.st==='live'?0:1)||(E[x.id]||0)-(E[y.id]||0));const mi=ms[0];
    if(!mi)return`<div class="sres"><b>${esc(tname(id))}</b><div class="sm mut">No more matches.</div></div>`;
    return row(mi,mi.court,esc(tname(id))+' · '+(mi.work===id&&mi.a!==id&&mi.b!==id?'Working':'Playing'))}).join('');
  if(!q){const t=(me()||{}).team;return t?teamRows([t],1):''}
  const num=q.replace(/^(ct|court)\s*/,'');
  if(/^\d+$/.test(num)){const cts=[...new Set(AM.map(m=>m.court))].sort((a,b)=>a-b).filter(c=>String(c).startsWith(num)).slice(0,6);
    if(!cts.length)return'<div class="sres mut sm">No court found.</div>';return cts.map(c=>{const cs=courtState(c);return row(cs.live||cs.next,c)}).join('')}
  if(q.length<2)return'';const ids=(C().teams||[]).filter(t=>t.name.toLowerCase().includes(q)).map(t=>t.id);
  return ids.length?teamRows(ids,8):'<div class="sres mut sm">No team found.</div>'}
function nqHTML(){const sc=role()==='scorer';return sc?courtFindHTML(S.nq):searchHTML(S.nq)}
window.renderNav=(function(orig){return function(){const nav=document.getElementById('nav');const pub=S.cfg&&!isAdmin();document.body.classList.toggle('navq',!!pub);
  if(!pub){if(nav.classList.contains('navq')){nav.classList.remove('navq');delete nav.dataset.r}return orig.apply(this,arguments)}
  // keep the header buttons current without touching the search box: let the original draw its tabs into a throwaway nav
  nav.id='nav-q';const dummy=document.createElement('nav');dummy.id='nav';dummy.style.display='none';document.body.appendChild(dummy);let r;
  try{r=orig.apply(this,arguments)}finally{dummy.remove();nav.id='nav'}const rl=role();
  if(!(nav.dataset.r===rl&&document.getElementById('nq'))){nav.classList.add('navq');nav.dataset.r=rl;nav.innerHTML=`<div class="nqw"><span class="nqi">🔍</span><input type="search" id="nq" autocomplete="off" placeholder="${rl==='scorer'?'Find my court: court #, player or team':'Find your athlete: player’s first or last name'}" value="${esc(S.nq||'')}"></div><div id="nqres"></div>`}
  const res=document.getElementById('nqres');const inp=document.getElementById('nq');if(res&&inp&&(document.activeElement===inp||S.nq))res.innerHTML=nqHTML();
  return r}})(renderNav);
document.addEventListener('input',e=>{if(e.target.id!=='nq')return;S.nq=e.target.value;const r=document.getElementById('nqres');if(r)r.innerHTML=nqHTML()});
document.addEventListener('focusin',e=>{if(e.target.id!=='nq')return;const r=document.getElementById('nqres');if(r)r.innerHTML=nqHTML()});
document.addEventListener('click',e=>{const res=document.getElementById('nqres');if(!res)return;
  if(e.target.closest('#nqres [data-act]')){S.nq='';const i=document.getElementById('nq');if(i){i.value='';i.blur()}setTimeout(()=>{const r2=document.getElementById('nqres');if(r2)r2.innerHTML=''},0);return}
  if(!e.target.closest('nav.navq'))res.innerHTML=''},true);
document.addEventListener('click',e=>{if(e.target.closest('.logo'))A.div({d:''})});
// Dec 15: no-shows and injuries.
//  1) Late team: scorers mark a team "not here" before the match; a timer shows on the Courts flags. Director decides.
//  2) Injury retirement (admin): opponent wins; sets and points played so far count; the unfinished set (and a 3rd set if needed) go to the opponent.
//  3) Team withdrawal (admin): before its Round 1 pool starts, a 4-team pool becomes a 3-team round robin. Otherwise the team drops to last
//     in its current pool so the next team in line moves up; every remaining match is a forfeit win for the opponent; its work duties flag "sub needed".
(function(){var st=document.createElement('style');st.textContent='.wdpill{display:inline-block;background:#fde8e8;color:#b42318;border-radius:99px;font-size:11px;font-weight:700;padding:1px 7px;margin-left:6px;vertical-align:middle;white-space:nowrap}.retpill{display:inline-block;background:#fff4e5;color:#9a5b00;border-radius:99px;font-size:11px;font-weight:700;padding:1px 7px;margin-left:6px}.latebox{border:2px solid #f2c4c4;background:#fff7f7}';document.head.appendChild(st)})();
function wdList(){return(C().wd||[])}
function wdSet(){if(memo.wds)return memo.wds;return memo.wds=new Set(wdList().map(r=>r.id))}
function wdRec(id){return wdList().find(r=>r.id===id)}
// a match left against a withdrawn team is a forfeit win for the opponent (played matches stand)
window.result=(function(orig){return function(p,n){const r=orig(p,n);if(r)return r;const W=wdSet();if(!W.size)return r;const k='rw:'+mid(p,n);if(k in memo)return memo[k];memo[k]=null;
  const d=defs(p).find(x=>x.n===n);if(!d)return null;const m=S.matches[mid(p,n)];if(m&&(m.startedAt||m.finishedAt))return null;
  const a=(m&&m.swapA)||refTeam(p,d.a),b=(m&&m.swapB)||refTeam(p,d.b);if(!a||!b)return null;const wa=W.has(a),wb=W.has(b);if(!wa&&!wb)return null;
  const at=(wdRec(wa?a:b)||{}).at||now();const vm={sets:[[0,0],[0,0],[0,0]],timeouts:[],forfeit:wa?'A':'B',wd:true,startedAt:at,finishedAt:at};const t=tally(vm);
  return memo[k]={a,b,winner:wa?b:a,loser:wa?a:b,m:vm,t}}})(result);
// the withdrawn team drops to last, so everyone below moves up (unless the next round had already started when they withdrew)
window.standings=(function(orig){return function(p){const r=orig(p);const W=wdSet();if(!W.size||r._wd||!r.rows||!r.rows.length)return r;r._wd=1;
  const frozen=wdList().some(x=>(x.keep||[]).includes(p.id));if(frozen)return r;
  const keep=r.rows.filter(x=>!W.has(x.id)),out=r.rows.filter(x=>W.has(x.id));if(!out.length)return r;r.rows=keep.concat(out);if(r.complete)r.rows.forEach((x,i)=>x.place=i+1);return r}})(standings);
// a pool that became a 3-team pool before play: its old 4th-place spot is the withdrawn team (every match it has is a forfeit win)
window.placeTeam=(function(orig){return function(pid,place){const q=pool(pid);if(q&&q.ghost&&place===psize(q)+1){const s=standings(q);return s.complete?q.ghost:null}return orig(pid,place)}})(placeTeam);
window.allMatches=(function(orig){return function(){const L=orig();if(L._wd)return L;L._wd=1;const W=wdSet();if(!W.size)return L;
  L.forEach(mi=>{if(mi.st!=='final'&&!(mi.m&&mi.m.startedAt)&&mi.a&&mi.b&&(W.has(mi.a)||W.has(mi.b))){const r=result(mi.p,mi.n);if(r){mi.m=r.m;mi.st='final';mi.wdv=true}}
    if(mi.st!=='final'&&mi.work&&W.has(mi.work)){mi.wdWork=mi.work;mi.work=null;mi.wL='Sub needed ('+tname(mi.wdWork)+' withdrew)'}});return L}})(allMatches);
window.teamStatus=(function(orig){return function(id){const r=wdRec(id);if(r)return`<span class="chip" style="background:#fde8e8;color:#b42318">Withdrew ${fmt(r.at)}</span>`;return orig(id)}})(teamStatus);
window.flags=(function(orig){return function(){const F=orig();if(F._x)return F;F._x=1;
  allMatches().forEach(mi=>{const m=mi.m;if(mi.st!=='up'||!m||!m.late||m.startedAt)return;['A','B'].forEach(sd=>{const l=m.late[sd];if(!l||l.here)return;
    F.unshift({c:mi.court,lvl:'red',txt:`Ct ${mi.court}: <b>${esc(sd==='A'?mi.aL:mi.bL)}</b> not here for ${esc(mi.p.name)} ${esc(isBr(mi.p)?mi.d.lab:'M'+mi.n)} · marked late ${fmt(l.at)} (<span data-since="${l.at}"></span>)${l.by?' by '+esc(l.by):''}`})})});
  allMatches().forEach(mi=>{if(mi.wdWork&&mi.st!=='final'&&!(mi.m&&mi.m.workOverride))F.push({c:mi.court,lvl:'amber',txt:`Ct ${mi.court}: work team needed for ${esc(mi.p.name)} ${esc(isBr(mi.p)?mi.d.lab:'M'+mi.n)} ~${fmt(estimates()[mi.id])}. <b>${esc(tname(mi.wdWork))}</b> withdrew. Open the match to pick a sub.`})});
  return F}})(flags);
// --- retirement math: keep the score so far, finish the current set (and a 3rd if needed) for the opponent
function retireSets(sets,side){const S2=clone(sets||[[0,0],[0,0],[0,0]]);while(S2.length<3)S2.push([0,0]);const kR=side==='A'?0:1,kO=1-kR;let o=0,r=0;
  for(let i=0;i<3;i++){const w=setWinner(S2[i],i);if(w){if((w==='A')===(side==='A'))r++;else o++;continue}if(o>=2)break;
    S2[i][kO]=Math.max(setTarget(i),S2[i][kR]+2);o++;if(o>=2)break}
  return S2}
Object.assign(A,{
  late:d=>{editMatch(d.id,m=>{m.late=m.late||{};m.late[d.side]={at:now(),by:myName()||''}});toast('Marked late. The tournament desk sees it on Courts.')},
  latehere:d=>editMatch(d.id,m=>{if(m.late&&m.late[d.side])m.late[d.side].here=now()}),
  retmodal:d=>{S.modal={t:'retire',id:d.id};renderModal()},
  retire:d=>{if(!isAdmin())return;S.modal=null;renderModal();editMatch(d.id,m=>{const t0=now();m.retired={side:d.side,at:t0,orig:clone(m.sets||[[0,0],[0,0],[0,0]]),set:tally(m).cur};m.sets=retireSets(m.sets,d.side);
    if(!m.startedAt)m.startedAt=t0;m.finishedAt=t0;(m.timeouts||[]).forEach(x=>{if(!x.end)x.end=t0});Object.values(m.meds||{}).forEach(x=>{if(x&&!x.end)x.end=t0});if(m.medical&&!m.medical.end)m.medical.end=t0});toast('Retirement recorded')},
  unretire:d=>{if(!isAdmin())return;editMatch(d.id,m=>{if(m.retired){m.sets=m.retired.orig;delete m.retired}delete m.finishedAt})},
  wdmodal:d=>{S.modal={t:'withdraw',id:d.id};renderModal()},
  withdraw:d=>{if(!isAdmin())return;const id=d.id;const c=clone(C());c.wd=(c.wd||[]).filter(x=>x.id!==id);const rec={id,at:now(),keep:[]};
    const pl=wdPlan(id);if(pl.pool){const q=c.pools.find(x=>x.id===pl.pool.id);rec.pool={id:q.id,format:q.format,slots:clone(q.slots)};q.format='rr';q.slots=q.slots.filter(s=>s.t!==id);q.ghost=id}
    rec.keep=pl.keep;c.wd.push(rec);S.modal=null;renderModal();saveCfg(c);toast(tname(id)+' withdrawn')},
  reinstate:d=>{if(!isAdmin())return;const c=clone(C());const rec=(c.wd||[]).find(x=>x.id===d.id);if(!rec)return;
    if(rec.pool){const q=c.pools.find(x=>x.id===rec.pool.id);if(q){q.format=rec.pool.format;q.slots=rec.pool.slots;delete q.ghost}}
    c.wd=c.wd.filter(x=>x.id!==d.id);saveCfg(c);toast(tname(d.id)+' reinstated')}
});
A.reopen=(function(orig){return function(d){const mi=findMatch(d.id);if(mi&&mi.m&&mi.m.retired)return A.unretire(d);return orig(d)}})(A.reopen);
// what a withdrawal will do right now
function wdPlan(id){const AM=allMatches();const started=q=>AM.some(mi=>mi.p.id===q.id&&mi.m&&(mi.m.startedAt||mi.m.finishedAt)&&!mi.wdv);
  const r1=P().find(q=>(q.round||1)===1&&!isBr(q)&&(q.slots||[]).some(s=>s.t===id));
  if(r1&&!started(r1)&&psize(r1)===4&&(r1.format==='mod'||r1.format==='rr4'))return{pool:r1,keep:[],txt:`<b>${esc(r1.name)}</b> hasn’t started, so it becomes a <b>3-team round robin</b> (each team plays 2 and works 1). No other pool or court changes. In later rounds, whoever draws the empty spot gets a forfeit win.`};
  const mine=P().filter(q=>!isBr(q)&&[...Array(psize(q)).keys()].some(i=>slotTeam(q,i)===id));
  const down=q=>P().filter(x=>(x.slots||[]).some(s=>s.p===q.id||(s.pools||[]).includes(q.id)));
  const keep=mine.filter(q=>standings(q).complete&&down(q).some(started)).map(q=>q.id);
  const cur=mine.filter(q=>!keep.includes(q.id)).sort((a,b)=>(a.round||1)-(b.round||1))[0];
  const left=AM.filter(mi=>mi.st!=='final'&&(mi.a===id||mi.b===id)).length,wk=AM.filter(mi=>mi.st!=='final'&&mi.work===id).length;
  return{keep,txt:`Matches already played stand.${cur?` In <b>${esc(cur.name)}</b> they drop to last, so the next team in line moves up into the next round.`:''} ${left?`Their ${left} remaining match${left>1?'es become forfeit wins':' becomes a forfeit win'} for the opponent.`:'Any match they would still reach becomes a forfeit win for the opponent.'}${wk?` ${wk} work dut${wk>1?'ies':'y'} will show <b>Sub needed</b> on Courts.`:''}`}}
window.renderModal0=(function(orig){return function(){const el=document.getElementById('modal');const md=S.modal;
  if(md&&md.t==='retire'){const mi=findMatch(md.id);if(!mi)return orig();const t=tally(mi.m||blankMatch());
    const prev=sd=>{const ss=retireSets((mi.m||{}).sets,sd);const fin=tally({sets:ss});return ss.slice(0,fin.A+fin.B).map(v=>v[0]+'-'+v[1]).join(', ')};
    el.innerHTML=`<div class="bg" data-act="bgclose"><div class="sheet"><h3>Injury retirement · Ct ${mi.court}</h3><div class="sm mut" style="margin:4px 0 10px">Which team can’t finish? The other team wins. Sets and points played so far count; the rest of set ${t.cur+1}${t.cur<2?' (and a 3rd set if needed)':''} goes to the opponent.</div>
      <div class="btns" style="flex-direction:column;align-items:stretch">${['A','B'].map(sd=>`<button class="btn warn" data-act="retire" data-id="${mi.id}" data-side="${sd}" ${(sd==='A'?mi.a:mi.b)?'':'disabled'} style="text-align:left">${esc(sd==='A'?mi.aL:mi.bL)} retires<div class="sm" style="font-weight:400">Final: ${esc(prev(sd))}</div></button>`).join('')}<button class="btn" data-act="close">Cancel</button></div></div></div>`;return}
  if(md&&md.t==='withdraw'){const id=md.id;const pl=wdPlan(id);
    el.innerHTML=`<div class="bg" data-act="bgclose"><div class="sheet"><h3>Withdraw ${esc(tname(id))}?</h3><div class="sm" style="margin:6px 0 12px;line-height:1.45">${pl.txt}</div><div class="legend">You can reinstate them from this team’s page if it was a mistake.</div>
      <div class="btns"><button class="btn warn" data-act="withdraw" data-id="${id}">Withdraw team</button><button class="btn" data-act="close">Cancel</button></div></div></div>`;return}
  return orig()}})(renderModal0);
// match screen: late buttons (scorers), retirement button + notes (admin)
window.vScore=(function(orig){return function(){let h=orig.apply(this,arguments);const mi=S.sel&&findMatch(S.sel);if(!mi)return h;const m=mi.m||{};
  if(m.retired){const nm=m.retired.side==='A'?mi.aL:mi.bL,op=m.retired.side==='A'?mi.bL:mi.aL;h=h.replace('<div class="setsel">',`<div class="card"><b>${esc(nm)}</b> retired (injury) in set ${(m.retired.set||0)+1} at ${fmt(m.retired.at)}. Score so far counts; the rest went to ${esc(op)}.${isAdmin()?` <button class="btn" data-act="unretire" data-id="${mi.id}" style="margin-left:6px">Undo retirement</button>`:''}</div><div class="setsel">`);
    if(!canScore())h=h.replace('<h2>Scoreboard</h2>',`<h2>Scoreboard</h2><div class="sm" style="margin:-4px 0 8px"><b>${esc(nm)}</b> retired (injury) in set ${(m.retired.set||0)+1}.</div>`)}
  if(mi.wdv){const sd=m.forfeit;h=h.replace(/<div class="card"><b>([^<]*)<\/b> forfeited\.<\/div>/,`<div class="card"><b>$1</b> withdrew from the event. ${esc(sd==='A'?mi.bL:mi.aL)} wins by forfeit.</div>`)}
  if(isAdmin()&&mi.st!=='final')h=h.replace(`data-t="forfeit" data-id="${mi.id}">Forfeit</button>`,`data-t="forfeit" data-id="${mi.id}">Forfeit</button><button class="btn warn" data-act="retmodal" data-id="${mi.id}">✚ Injury retirement</button>`);
  if(canScore()&&mi.st==='up'&&mi.a&&mi.b){const L=m.late||{};
    const row=sd=>{const l=L[sd];const nm=sd==='A'?mi.aL:mi.bL;if(l&&!l.here)return`<div class="kv" style="align-items:center"><span><b>${esc(nm)}</b> · late <span data-since="${l.at}"></span></span><button class="btn" data-act="latehere" data-id="${mi.id}" data-side="${sd}">Here now</button></div>`;
      return`<button class="btn" data-act="late" data-id="${mi.id}" data-side="${sd}" style="width:100%;text-align:left;margin-top:6px">⏱ ${esc(nm)} not here</button>`};
    const any=['A','B'].some(sd=>L[sd]&&!L[sd].here);
    h=h.replace('<div class="setsel">',`<div class="card ${any?'latebox':''}"><h2>Team not here at match time?</h2><div class="legend" style="margin:-4px 0 6px">Tap the missing team. A timer starts and the tournament desk is alerted.</div>${row('A')}${row('B')}</div><div class="setsel">`)}
  return h}})(vScore);
window.vScorePublic=(function(orig){return function(mi){let h=orig(mi);const m=mi.m||{};
  if(m.retired){const nm=m.retired.side==='A'?mi.aL:mi.bL;h=h.replace('<h2>Scoreboard</h2>',`<h2>Scoreboard</h2><div class="sm" style="margin:-4px 0 8px"><b>${esc(nm)}</b> retired (injury) in set ${(m.retired.set||0)+1}.</div>`)}
  if(mi.wdv)h=h.replace(/forfeited\./,'withdrew from the event.');return h}})(vScorePublic);
// team page: withdrawn banner, admin withdraw / reinstate
window.vTeam=(function(orig){return function(){let h=orig.apply(this,arguments);const id=S.team;const r=wdRec(id);
  const ban=r?`<div class="card" style="border:2px solid #f2c4c4;background:#fff7f7"><b>Withdrew from the event</b> · ${fmt(r.at)}<div class="sm mut">Matches already played stand. Remaining opponents win by forfeit.</div>${isAdmin()?`<div class="btns"><button class="btn" data-act="reinstate" data-id="${id}">Reinstate team</button></div>`:''}</div>`:'';
  const adm=!r&&isAdmin()&&(C().teams||[]).some(t=>t.id===id)?`<div class="card"><h2>Injury or no-show</h2><div class="legend" style="margin:-4px 0 8px">Team can’t continue in the event?</div><button class="btn warn" data-act="wdmodal" data-id="${id}">Withdraw team…</button></div>`:'';
  const i=h.indexOf('<div class="card"><h2>Schedule</h2>');if(i<0)return h+ban+adm;return h.slice(0,i)+ban+h.slice(i)+adm}})(vTeam);
// tags in lists
function wdTags(){const app=document.getElementById('app');if(!app)return;const W=wdSet();
  if(W.size)app.querySelectorAll('.tlink[data-id]').forEach(el=>{if(W.has(el.dataset.id)&&!(el.nextElementSibling&&el.nextElementSibling.classList.contains('wdpill')))el.insertAdjacentHTML('afterend','<span class="wdpill">Withdrew</span>')});
  app.querySelectorAll('.mrow[data-id]').forEach(el=>{const mi=findMatch(el.dataset.id);if(!mi||!mi.m)return;const hd=el.querySelector('.h');if(!hd||hd.querySelector('.retpill'))return;
    if(mi.m.retired)hd.insertAdjacentHTML('beforeend','<span class="retpill">Ret. (injury)</span>');else if(mi.wdv)hd.insertAdjacentHTML('beforeend','<span class="retpill">Withdrew</span>')})}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{wdTags()}catch(e){}return r}})(render);
// Dec 15: match cards - "Match 1 (M1)", no "1 v 4" seed line, light grey lines between opponents and around the score columns.
(function(){var st=document.createElement('style');st.textContent='.mrow .tm{padding:5px 0}.mrow .tm+.tm{border-top:1px solid #e3e7ea}.mrow .tm .sc{border-left:1px solid #e3e7ea;align-self:stretch;display:flex;align-items:center;justify-content:center;width:34px}.mrow .tm .nm{padding-right:6px}.mrow>.sm.mut{border-top:1px solid #e3e7ea;padding-top:5px;margin-top:0!important}';document.head.appendChild(st)})();
function matchLabels(){const app=document.getElementById('app');if(!app)return;
  app.querySelectorAll('.mrow .h').forEach(h=>{if(h.dataset.ml)return;h.dataset.ml=1;const s=h.children;if(!s.length)return;const m=/^M(\d+)$/.exec(s[0].textContent.trim());
    if(m)s[0].textContent='Match '+m[1]+' (M'+m[1]+')';if(s[1]&&/^\d+\s*v\s*\d+$/i.test(s[1].textContent.trim()))s[1].remove()})}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{matchLabels()}catch(e){}return r}})(render);
// Dec 16: score overlay for parents' live streams.
//  ?overlay=<teamId>  follows one team: live match, else a just-finished final (10 min), else their next match.
//  ?court=<n>         follows one court: live match, else the next one up, else the last final.
//  Clear background so it sits on top of the video (PRISM Live Studio: Widget > Web > paste link > Lock layer).
//  Team page gets a "Score on your live video" card with Copy link and Preview.
(function(){
  const q=new URLSearchParams(location.search);const OVT=q.get('overlay'),OVC=q.get('court');
  window.OV=OVT||OVC?{team:OVT||null,court:OVC?+OVC:null}:null;
  const st=document.createElement('style');
  st.textContent=
   '.ovcard .ovurl{font-size:12px;word-break:break-all;background:#f4f9fa;border:1px solid #c9dfe5;border-radius:8px;padding:6px 8px;margin:6px 0}'+
   '.ovcard ol{margin:6px 0 4px 18px;padding:0;font-size:13px;line-height:1.5}'+
   'body.ovmode>*:not(#ovl){display:none!important}'+
   'html.ovmode,body.ovmode{background:transparent!important;margin:0;padding:0;overflow:hidden}'+
   '#ovl{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;width:100vw;box-sizing:border-box;padding:1.5vw}'+
   '#ovl .ov{background:rgba(10,32,44,.86);color:#fff;border-radius:2.6vw;overflow:hidden;box-shadow:0 .6vw 2vw rgba(0,0,0,.35)}'+
   '#ovl .ovh{display:flex;align-items:center;gap:2vw;padding:1.4vw 2.6vw;background:rgba(255,255,255,.08);font-size:3.4vw;font-weight:700;letter-spacing:.2vw;text-transform:uppercase}#ovl .ovh .ovb{text-transform:none}'+
   '#ovl .ovb{background:#f5b335;color:#0a202c;border-radius:1.2vw;padding:.3vw 1.6vw;font-weight:900;letter-spacing:.3vw}'+
   '#ovl .ovh .sp{flex:1}#ovl .ovlive{color:#ff6b6b}#ovl .ovlive:before{content:"● "}'+
   '#ovl .ovr{display:flex;align-items:center;padding:1.2vw 2.6vw;gap:2vw}#ovl .ovr+.ovr{border-top:1px solid rgba(255,255,255,.14)}'+
   '#ovl .ovn{flex:1;min-width:0;font-size:4.7vw;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
   '#ovl .ovr.me .ovn:before{content:"";display:inline-block;width:1.6vw;height:1.6vw;border-radius:50%;background:#f5b335;margin-right:1.6vw;vertical-align:middle}'+
   '#ovl .ovr.w .ovn{color:#ffd57a}'+
   '#ovl .ovs{min-width:6vw;text-align:center;font-size:4.2vw;font-weight:800;background:rgba(255,255,255,.14);border-radius:1.2vw;padding:.4vw 1vw}'+
   '#ovl .ovp{min-width:11vw;text-align:right;font-size:8.4vw;font-weight:900;font-variant-numeric:tabular-nums;line-height:1}'+
   '#ovl .ovc{width:9.5vw;text-align:center;font-size:4.8vw;font-weight:700;font-variant-numeric:tabular-nums;opacity:.72;line-height:1}'+
   '#ovl .ovc.won{color:#ffd57a;opacity:1}#ovl .ovc.fut{opacity:.35}'+
   '#ovl .ovc.cur{width:12.5vw;font-size:7.8vw;font-weight:900;opacity:1;background:rgba(255,255,255,.12);border-radius:1.4vw;padding:.6vw 0}'+
   '#ovl .ovf{padding:1.2vw 2.6vw;font-size:3.6vw;font-weight:600;background:rgba(255,255,255,.06)}'+
   '#ovl .ovto{background:#c97a00;padding:1vw 2.6vw;font-size:3.6vw;font-weight:800;text-transform:uppercase}#ovl .ovto.med{background:#b42318}'+
   '#ovl .ovsp{display:flex;align-items:center;justify-content:flex-end;gap:1.6vw;padding:1vw 2.6vw;font-size:2.8vw;opacity:.9}'+
   '#ovl .ovsp img{height:4.6vw;max-width:26vw;object-fit:contain;background:#fff;border-radius:1vw;padding:.4vw 1.2vw}'+
   '#ovl .ovsp .wm{font-weight:800;font-size:3.4vw}';
  document.head.appendChild(st);
  if(window.OV){document.documentElement.classList.add('ovmode');document.body.classList.add('ovmode');
    const d=document.createElement('div');d.id='ovl';document.body.appendChild(d);
    try{track('view','overlay')}catch(e){}
    // safety net: refresh scores every 20s even if the live connection drops inside the streaming app
    let ovsb=null;setInterval(async()=>{try{if(!window.supabase||typeof SUPABASE_URL==='undefined'||!/^https:/.test(SUPABASE_URL))return;
      ovsb=ovsb||supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false}});
      const r=await ovsb.from('matches').select('id,data');if(r.error||!r.data)return;const mm={};r.data.forEach(x=>mm[x.id]=x.data);S.matches=mm;bump();render()}catch(e){}},20000);
    setInterval(()=>{try{drawOv()}catch(e){}},10000)}
})();
function ovLast(id,lab){if(!id)return lab||'TBD';return pnames(id).map(n=>{const p=n.trim().split(/\s+/);return p[p.length-1]}).join(' / ')}
function ovPick(){const AM=allMatches();const E=estimates();const o=window.OV;
  let L=o.team?AM.filter(mi=>mi.a===o.team||mi.b===o.team):AM.filter(mi=>mi.court===o.court);
  const live=L.filter(mi=>mi.st==='live')[0];if(live)return live;
  const fin=L.filter(mi=>mi.st==='final'&&mi.m&&mi.m.finishedAt).sort((a,b)=>b.m.finishedAt-a.m.finishedAt)[0];
  const up=L.filter(mi=>mi.st==='up').sort((a,b)=>(E[a.id]||0)-(E[b.id]||0)||a.seq-b.seq)[0];
  if(fin&&(!up||now()-fin.m.finishedAt<10*60000))return fin;return up||fin||null}
function ovHTML(){if(!S.cfg)return'';const mi=ovPick();const o=window.OV;
  const L=spons().filter(x=>x.img||x.name);const sp=L.length?L[Math.floor(now()/10000)%L.length]:null;
  const spH=sp?`<div class="ovsp"><span>Presented by</span>${sp.img?`<img src="${esc(sp.img)}" alt="${esc(sp.name||'')}" onerror="spErr(this)">`:`<span class="wm">${esc(sp.name)}</span>`}</div>`:'';
  if(!mi)return`<div class="ov"><div class="ovh"><span class="ovb">p1440 LIVE</span><span class="sp"></span><span>${o.team?esc(ovLast(o.team)):'Court '+o.court}</span></div><div class="ovf">No match scheduled yet</div>${spH}</div>`;
  const m=mi.m||blankMatch();const t=tally(m);const sets=m.sets||[[0,0],[0,0],[0,0]];const cur=Math.min(t.cur,2);
  const fin=mi.st==='final',live=mi.st==='live';
  const stat=fin?'Final':live?`<span class="ovlive">Set ${cur+1}</span>`:'Next · ~'+fmt(estimates()[mi.id]);
  const row=sd=>{const id=sd==='A'?mi.a:mi.b,lab=sd==='A'?mi.aL:mi.bL;const k=sd==='A'?0:1;
    const cells=[0,1,2].map(i=>{const s=sets[i]||[0,0];const w=setWinner(s,i);
      if(m.forfeit||mi.st==='up'||(fin?i>=t.A+t.B:i>cur))return`<span class="ovc fut">–</span>`;
      if(live&&i===cur)return`<span class="ovc cur">${s[k]||0}</span>`;
      return`<span class="ovc${w===sd?' won':''}">${s[k]}</span>`}).join('');
    return`<div class="ovr${o.team&&id===o.team?' me':''}${fin&&t.winner===sd?' w':''}"><span class="ovn">${esc(ovLast(id,lab))}</span>${cells}</div>`};
  let h=`<div class="ov"><div class="ovh"><span class="ovb">p1440 LIVE</span><span>Court ${mi.court}</span><span class="sp"></span><span>${stat}</span></div>`;
  const run=(m.timeouts||[]).find(x=>!x.end);const md=typeof openMed==='function'?openMed(m):null;
  if(live&&md)h+=`<div class="ovto med">Medical timeout · ${esc(ovLast(md.team==='A'?mi.a:mi.b,md.team==='A'?mi.aL:mi.bL))}</div>`;
  else if(live&&run)h+=`<div class="ovto">Timeout · ${esc(ovLast(run.team==='A'?mi.a:mi.b,run.team==='A'?mi.aL:mi.bL))}</div>`;
  h+=row('A')+row('B');
  if(fin&&(m.forfeit||m.retired))h+=`<div class="ovf">${m.forfeit?'Forfeit':'Retired (injury)'}</div>`;
  return h+spH+'</div>'}
function drawOv(){if(!window.OV)return;const el=document.getElementById('ovl');if(!el)return;const h=ovHTML();if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{drawOv()}catch(e){}return r}})(render);
function ovURL(id){return location.origin+location.pathname+'?overlay='+encodeURIComponent(id)}
A.ovcopy=d=>{const u=ovURL(d.id);const done=()=>{toast('Overlay link copied');try{track('click','Overlay link copied')}catch(e){}};
  try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(u).then(done,()=>window.prompt('Copy this link',u));return}}catch(e){}window.prompt('Copy this link',u)};
window.vTeam=(function(orig){return function(){let h=orig.apply(this,arguments);const id=S.team;if(!(C().teams||[]).some(t=>t.id===id)||window.OV)return h;
  const card=`<div class="card ovcard"><h2>🎬 Score on your live video</h2><div class="legend" style="margin:-4px 0 6px">Show this team’s live score on top of your stream. It follows them to every court and updates by itself.</div>
    <div class="ovurl">${esc(ovURL(id))}</div><div class="btns"><button class="btn pri" data-act="ovcopy" data-id="${esc(id)}">Copy overlay link</button><a class="btn" href="${esc(ovURL(id))}" target="_blank" rel="noopener">Preview</a></div>
    <ol><li>Get the free <b>PRISM Live Studio</b> app.</li><li>Swipe right, tap <b>Widget</b>, then <b>Web</b>.</li><li>Paste the link, turn on <b>Lock layer</b>, and drag the score where you want it.</li><li>Go live to YouTube, Facebook or Twitch.</li></ol>
    <div class="legend">Going live inside the Instagram or TikTok app can’t show the score. Stream from PRISM instead.</div></div>`;
  const i=h.indexOf('<div class="card"><h2>Schedule</h2>');return i<0?h+card:h.slice(0,i)+card+h.slice(i)}})(vTeam);
// Dec 16: landing page title - one line, sized to fill the width, with location and dates underneath.
(function(){var st=document.createElement('style');st.textContent='.evh{margin:10px 2px 14px}.evh h1{margin:0;white-space:nowrap;font-weight:900;color:var(--deep);letter-spacing:-.03em;line-height:1.05;font-size:28px}.evh .evsub{font-size:15px;font-weight:400;color:#5b6b73;margin-top:5px;letter-spacing:.1px}';document.head.appendChild(st)})();
function evTitle(){return`<div class="evh"><h1>Futures Tour 3X: Winter Championships</h1><div class="evsub">Tavares, FL – December 29–30, 2026</div></div>`}
window.vHome=(function(orig){return function(){const h=orig.apply(this,arguments);if(S.div!=null&&divs().includes(S.div))return h;return evTitle()+h}})(vHome);
function fitEvTitle(){document.querySelectorAll('.evh h1').forEach(el=>{const w=el.parentElement.clientWidth;if(!w)return;el.style.fontSize='100px';const sw=el.scrollWidth;if(!sw)return;const fs=Math.min(64,Math.floor(100*w/sw*0.98));el.style.fontSize=fs+'px';const sub=el.parentElement.querySelector('.evsub');if(sub)sub.style.fontSize=Math.max(12.5,Math.min(20,Math.round(fs*0.36*2)/2))+'px'})}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{fitEvTitle()}catch(e){}return r}})(render);
window.addEventListener('resize',()=>{try{fitEvTitle()}catch(e){}});
// Dec 16: pool page court pill - bigger court number on one line ("COURT 7"), sized to the header row so nothing else moves.
(function(){var st=document.createElement('style');st.textContent='.pill.ctbig{display:inline-flex;align-items:baseline;gap:5px;padding:3px 11px;border-radius:99px;line-height:1;flex:none}.pill.ctbig .cpl{font-size:11px;letter-spacing:.6px;font-weight:800}.pill.ctbig .cpn{font-weight:900;letter-spacing:-.2px;text-transform:none}';document.head.appendChild(st)})();
function rowOverlap(row){const els=[];[...row.children].forEach(c=>{if(c.children.length&&!c.classList.contains('pill'))[...c.children].forEach(x=>els.push(x));else els.push(c)});
  const R=els.map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return b.width?b:e.getBoundingClientRect()});
  for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)return true}return false}
function bigCourtPills(){const app=document.getElementById('app');if(!app)return;
  app.querySelectorAll('.card > .row > span.pill').forEach(pl=>{if(pl.dataset.cb)return;const m=/^(Courts?)\s+(.+)$/i.exec(pl.textContent.trim());if(!m)return;pl.dataset.cb=1;
    const row=pl.parentElement;const before=row.offsetHeight;if(!before||rowOverlap(row))return;const sib=[...row.children].filter(c=>c!==pl).map(c=>[c,c.offsetHeight,c.scrollWidth-c.clientWidth]);
    pl.classList.add('ctbig');pl.innerHTML=`<span class="cpl">${esc(m[1].toUpperCase())}</span><span class="cpn">${esc(m[2])}</span>`;const n=pl.querySelector('.cpn');
    for(let fs=22;fs>=9;fs-=1){n.style.fontSize=fs+'px';pl.querySelector('.cpl').style.fontSize=Math.min(11,fs)+'px';if(fs===9){pl.classList.remove('ctbig');pl.textContent=m[0];break}if(row.offsetHeight<=before&&sib.every(([c,h])=>c.offsetHeight<=h&&c.scrollWidth<=c.clientWidth+1)&&!rowOverlap(row))break}})}
// logos can load (or fall back to text) after the first layout: shrink or undo any court pill that now crowds its row
function recheckCourtPills(){document.querySelectorAll('.pill.ctbig').forEach(pl=>{const row=pl.parentElement;const n=pl.querySelector('.cpn');let fs=parseFloat(n.style.fontSize)||14;
  while(rowOverlap(row)&&fs>11){fs-=1;n.style.fontSize=fs+'px'}if(rowOverlap(row)){pl.classList.remove('ctbig');pl.textContent=pl.querySelector('.cpl').textContent.replace(/^./,c=>c)+' '+n.textContent;pl.textContent=pl.textContent.charAt(0)+pl.textContent.slice(1).toLowerCase()}})}
window.render=(function(orig){return function(){const r=orig.apply(this,arguments);try{bigCourtPills();setTimeout(()=>{try{recheckCourtPills()}catch(e){}},700);setTimeout(()=>{try{recheckCourtPills()}catch(e){}},2500)}catch(e){}return r}})(render);
// Dec 16: pool sponsor logos are images only (no link), so a tap on a pool card never opens a sponsor site by accident.
window.sponsFor=(function(orig){return function(p){const h=orig(p);return typeof h==='string'?h.replace(/<a\b[^>]*>/g,'<span>').replace(/<\/a>/g,'</span>'):h}})(sponsFor);
// Dec 16: Undo for every change except plain point taps (those already have − / +).
//  Match changes (forfeit, final, start, reset, timeouts, medical, late, retirement, work team, opponent, court/time),
//  setup changes (admin config, withdraw, delete pool, demo) and "Clear all scores" show an Undo bar.
//  Undo only runs if nobody changed that match / the setup since; otherwise it says so.
(function(){var st=document.createElement('style');st.textContent='.undobar{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);width:max-content;display:flex;align-items:center;gap:14px;background:var(--ink);color:#fff;padding:9px 10px 9px 16px;border-radius:12px;font-size:14px;z-index:31;max-width:92vw;box-shadow:0 6px 20px rgba(0,0,0,.25)}.undobar b{font-weight:700;white-space:nowrap}.undobar button{border:0;background:#f5b335;color:#0a202c;font-weight:800;font-size:14px;border-radius:9px;padding:7px 14px}body.hasundo .toast{bottom:76px}';document.head.appendChild(st)})();
let UNDO=null;
// key-order-proof compare (the database can hand JSON back with keys reordered)
function canon(x){return JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,kk)=>(o[kk]=v[kk],o),{}):v)}
function showUndo(label,fn,ms){hideUndo();const d=document.createElement('div');d.className='undobar';d.innerHTML=`<span><b>${esc(label)}</b></span><button type="button">Undo</button>`;
  const tok={};UNDO=tok;d.querySelector('button').addEventListener('click',e=>{e.stopPropagation();hideUndo();try{fn()}catch(x){toast('Couldn’t undo — '+(x.message||'try again'))}});
  document.body.appendChild(d);document.body.classList.add('hasundo');setTimeout(()=>{if(UNDO===tok)hideUndo()},ms||15000)}
function hideUndo(){UNDO=null;document.querySelectorAll('.undobar').forEach(x=>x.remove());document.body.classList.remove('hasundo')}
let undoing=false;
function undoLabel(o,m){const ch=editWhat(o,m).filter(([k])=>!k.startsWith('set'));if(ch.length)return ch[0][1];
  const ss=x=>JSON.stringify(x||null);if(ss(o.retired)!==ss(m.retired))return m.retired?'Injury retirement recorded':'Retirement undone';
  if(ss(o.late)!==ss(m.late))return'Late flag changed';if(ss(o.forfeit)!==ss(m.forfeit))return'Forfeit changed';if((o.timeouts||[]).some((x,i)=>!x.end&&m.timeouts&&m.timeouts[i]&&m.timeouts[i].end))return'Timeout ended';
  const only=['sets','by','updatedAt','log','setEnd','techs'];const keys=new Set([...Object.keys(o),...Object.keys(m)]);for(const k of keys)if(!only.includes(k)&&ss(o[k])!==ss(m[k]))return'Change saved';return null}
window.editMatch=(function(orig){return function(id,fn){const before=S.matches[id]?clone(S.matches[id]):null;const r=orig.apply(this,arguments);
  if(undoing||String(id).startsWith('ti-'))return r;const after=S.matches[id];if(!after||canon(after)===canon(before))return r;
  const lab=undoLabel(before||blankMatch(),after);if(!lab)return r;const snap=canon(after);const mi=findMatch(id);
  showUndo((mi?'Ct '+mi.court+' · ':'')+lab,()=>{if(canon(S.matches[id])!==snap){toast('Can’t undo — this match changed since');return}
    undoing=true;try{orig(id,m=>{const lg=clone(after.log||[]);Object.keys(m).forEach(k=>delete m[k]);Object.assign(m,clone(before||blankMatch()));m.log=lg})}finally{undoing=false}toast('Undone')});return r}})(editMatch);
window.saveCfg=(function(orig){return function(c){const before=S.cfg?clone(S.cfg):null;const r=orig.apply(this,arguments);if(undoing||!before)return r;
  const after=canon(S.cfg);if(after===canon(before))return r;
  showUndo('Setup changed',()=>{if(canon(S.cfg)!==after){toast('Can’t undo — setup changed since');return}undoing=true;try{orig(before)}finally{undoing=false}toast('Undone')});return r}})(saveCfg);
A.clear=(function(orig){return async function(){const before=clone(S.matches||{});await orig.apply(this,arguments);if(Object.keys(S.matches||{}).length||!Object.keys(before).length)return;
  showUndo('All scores cleared',()=>{if(Object.keys(S.matches||{}).length){toast('Can’t undo — new scores were entered since');return}
    S.matches=before;bump();render();Object.entries(before).forEach(([id,m])=>queueWrite('m:'+id,()=>store.saveMatch(id,m)));toast('Scores restored')},60000)}})(A.clear);
// Dec 16: more updates live in patch2.js (kept separate so each file stays small).
(function(){if(location.protocol.indexOf('http')!==0)return;var s=document.createElement('script');s.src='patch2.js?v='+Date.now();s.onload=function(){try{bump();renderNav();render()}catch(e){}};document.body.appendChild(s)})();
