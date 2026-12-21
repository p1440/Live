// p1440 Live — patch6.js (Dec 21). Loaded by patch5.js; waits until patch5 is ready.
//  Sign In page and 👤 team picker: type the athlete's name to find the team (no long list to scroll).
//  Signed-in search: finished teams open their Team Page; team name on a live/next row opens the Team Page.
//  18U/16U Round 2: pool buttons in two rows (Pools 1–6, 7–12).
//  Team field shows only for Players and Parents (coaches, staff, fans and admins don't pick a team).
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

  try{bump();render();renderModal()}catch(e){}}
 go()})();
