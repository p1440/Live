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
