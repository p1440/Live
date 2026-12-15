// p1440 Live small updates. Loaded after the main app (index.html).
// Dec 15: public match screen - scoreboard above the score, live links and jersey notes below the score.
(function(){var st=document.createElement('style');st.textContent='.pubt .nm{flex:none;min-height:2.5em}.pubtab th.n,.pubtab td.n{padding-left:10px}';document.head.appendChild(st)})();
function vScorePublic(mi){const m=mi.m||blankMatch();const t=tally(m);const final=mi.st==='final';const run=(m.timeouts||[]).find(x=>!x.end);
  const toMs=(C().toSec??60)*1000;const cur=Math.min(t.cur,2);const sets=m.sets||[[0,0],[0,0],[0,0]];
  const played=[0,1].concat(cur>=2||sets[2][0]||sets[2][1]?[2]:[]);
  const nm=s=>esc(s==='A'?mi.aL:mi.bL);
  let h=`<div class="row" style="margin-bottom:8px"><button class="btn" data-act="back">‹ Back</button><div class="sp"></div><span class="pill ${final?'p-final':mi.st==='live'?'p-live':'p-ready'}">${final?'Final':mi.st==='live'?'Live':'Starts '+fmt(estimates()[mi.id])}</span></div>
  <div class="card" style="padding:12px 14px"><div class="ct" style="font-size:24px">Court ${mi.court}</div></div>`;
  if(m.forfeit)h+=`<div class="card"><b>${nm(m.forfeit)}</b> forfeited.</div>`;
  if(run&&!final)h+=`<div class="tobar"><div class="sp"><div class="sm" style="opacity:.8">TIMEOUT · ${esc(tname(run.team==='A'?mi.a:mi.b)||'')}</div><div class="cd" data-cd="${run.start}"></div></div></div>`;
  {const md=openMed(m);if(md&&!final)h+=`<div class="tobar" style="background:#b42318"><div class="sp"><div class="sm" style="opacity:.95">MEDICAL TIMEOUT · ${esc(tname(md.team==='A'?mi.a:mi.b))}</div></div></div>`}
  h+=`<div class="card" style="margin-top:10px"><h2>Scoreboard</h2><table class="st pubtab"><tr><th>Team</th>${played.map(i=>`<th class="n">Set ${i+1}</th>`).join('')}<th class="n">Sets</th></tr>`+
    ['A','B'].map(side=>{const k=side==='A'?0:1;return`<tr class="${t.winner===side?'win':''}"><td><span class="tlink" data-act="team" data-id="${side==='A'?mi.a:mi.b}">${nm(side)}</span></td>${played.map(i=>{const s=sets[i];const w=setWinner(s,i);return`<td class="n ${w===side?'b':''}">${mi.st==='up'||i>cur?'–':s[k]}</td>`}).join('')}<td class="n b">${side==='A'?t.A:t.B}</td></tr>`}).join('')+'</table>'+
    `${final?`<div class="okline" style="margin-top:8px">Final · ${nm(t.winner)} win ${Math.max(t.A,t.B)}–${Math.min(t.A,t.B)}</div>`:''}</div>`;
  if(!final){h+=`<div class="sm mut b" style="text-align:center;margin:12px 0 6px;letter-spacing:.5px">${mi.st==='live'?'SET '+(cur+1)+' · FIRST TO '+setTarget(cur):'NOT STARTED'}</div><div class="pubsb">`+
    ['A','B'].map(side=>{const k=side==='A'?0:1;const used=(m.timeouts||[]).find(x=>x.team===side&&x.set===cur);
      const tid=side==='A'?mi.a:mi.b;return`<div class="pubt ${side==='A'?'a':'b'}"><div class="nm">${nm(side)}</div><div class="big">${sets[cur][k]||0}</div><div class="sm mut">${used?(used.end?'Timeout used':'In timeout'):'&nbsp;'}</div>${streamBtn(tid)||lookLine(tid)?`<div style="margin-top:6px">${streamBtn(tid)}${lookLine(tid)}</div>`:''}</div>`}).join('')+'</div>'}
  const TO=(m.timeouts||[]).slice().sort((a,b)=>a.start-b.start);
  if(TO.length)h+=`<div class="card"><h2>Timeouts</h2>${TO.map(x=>`<div class="kv"><span>Set ${x.set+1} · ${esc(tname(x.team==='A'?mi.a:mi.b))}</span><span class="sm mut">${fmt(x.start)}${x.end?'':' · now'}</span></div>`).join('')}</div>`;
  return h}
