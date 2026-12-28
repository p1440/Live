// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch7.js (Dec 23). Loaded by patch5.js; loads patch8.js (events).
//  📣 Announcements: card under Site Map on the home page. Admins post, edit and delete; the poster's name shows.
//     Urgent notes also show as a red banner on every page (each phone can close it). Saved on the server one note at a time (note_op).
//  🏐 Serving order: at the start of each set the scorer picks who serves first and each team's 1st/2nd server.
//     Serving team wins the point → same server. Loses → the other team's next server (A1 → B1 → A2 → B2 → A1…).
//     🏐 shows next to the server on the scorer screen, the public score page and the score overlay. "Who's serving?" fixes it if it gets out of step.
//  Sides: no more Side A/B pick. Switch-sides reminders stay; "Switched ✓" or 🔄 flips the two score boxes on the scorer's screen.
//  🔴 Live Matches: home box (above Site Map) + a page listing every live match; tap → its scoreboard, Player IDs and 🎥 links.
//  🎓 College Coaches: sign in with name, school, email, phone (no code); ⭐ save athletes (kept across events); activity shows in Insights (super admin).
//  Super admin: College view in the view switch, and a College Coaches tab (search, call, email, what they looked at).
//  Player ID editor: color pickers say Top color / Bottom color.
//  Overlay: last names only, 🏐 before the server (no jersey color dots, no side letter, no "your team" dot).
(function(){if(window.__p7)return;window.__p7=1;
 const ready=()=>typeof tally==='function'&&typeof pnames==='function'&&typeof esc==='function';
 const curSet=m=>{try{return Math.min(tally(m).cur,2)}catch(e){return 0}};
 const two=id=>{const n=id?pnames(id):[];return[n[0]||'Player 1',n[1]||'Player 2']};
 const sh=id=>two(id).map(n=>jLast(n)).join(' / ');
 const first=n=>String(n||'').trim().split(/\s+/)[0]||n;
 // who is serving now in the current set: {t:'A'|'B', i:player index} · null = order not set · {unk:1} = log doesn't match the score
 function serverNow(m){if(!m||!Array.isArray(m.sets)||m.forfeit||m.finishedAt)return null;let t0;try{t0=tally(m)}catch(e){return null}if(t0.done)return null;
   const s=curSet(m),sv=(m.sv||{})[s];if(!sv||!sv.f)return null;const ord={A:sv.A||[0,1],B:sv.B||[0,1]};
   const log=((m.rl||[])[s]||''),sc=m.sets[s]||[0,0];let a=0,b=0;for(const c of log){if(c==='A')a++;else b++}if(a!==sc[0]||b!==sc[1])return{unk:1};
   let t=sv.f;const turns={A:-1,B:-1};turns[t]=0;const fx=sv.fx;
   const apply=()=>{if(fx){t=fx.t;turns[t]=Math.max(0,ord[t].indexOf(fx.i))}};
   for(let j=0;j<log.length;j++){if(fx&&fx.n===j)apply();const w=log[j];if(w!==t){t=w;turns[t]++}}
   if(fx&&fx.n>=log.length)apply();
   return{t,i:ord[t][((turns[t]%2)+2)%2]}}
 window.serverNow=serverNow;

 // ===================== score overlay (also runs on the overlay page) =====================
 function ovWrap(){if(typeof ovHTML!=='function'||!window.__cdots){return false}
   window.ovHTML=(function(o){return function(){const h=o.apply(this,arguments);try{const mi=ovPick();if(!mi||!mi.a||!mi.b)return h;const sv=serverNow(mi.m);
       const w=document.createElement('div');w.innerHTML=h;const L=w.querySelectorAll('.ovn');if(L.length<2)return h;
       ['A','B'].forEach((sd,n)=>{const id=sd==='A'?mi.a:mi.b;L[n].innerHTML=two(id).map((nm,k)=>(sv&&!sv.unk&&sv.t===sd&&sv.i===k?'🏐 ':'')+esc(jLast(nm))).join('<span class="ovsl">/</span>')});
       return w.innerHTML}catch(e){return h}}})(ovHTML);
   // no "your team" dot (Dec 23): the 🏐 is the only marker next to a name
   try{const x=document.createElement('style');x.textContent='#ovl .ovr.me .ovn:before{display:none!important;content:none!important}';document.head.appendChild(x)}catch(e){}
   try{const el=document.getElementById('ovl');if(el)el.dataset.h=''}catch(e){}return true}
 if(window.OV){let n=0;const t=()=>{if(!ovWrap()&&++n<100)setTimeout(t,100)};t();return}

 let tries=0;
 function go(){if(!(window.__p5&&typeof window.superView==='function'&&ready()&&typeof A!=='undefined'&&typeof editMatch==='function')){if(++tries<300)setTimeout(go,100);return}
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const st=document.createElement('style');st.textContent=
   '.tdn{border:2px solid #f0b429;background:#fffaf0}.tdn h2{display:flex;align-items:center;gap:6px}.tdn .sp{flex:1}.tdn .nt{border-top:1px solid #f1e2bd;padding:9px 0}.tdn .nt:first-of-type{border-top:0}.tdn .nt .tx{white-space:pre-wrap;font-size:15.5px;line-height:1.35}.tdn .nt .by{font-size:12.5px;color:var(--mut);margin-top:3px}.tdn .nt .by b{color:#5a4a1a}.tdn .urg{display:inline-block;background:#b42318;color:#fff;border-radius:6px;padding:1px 7px;font-size:11.5px;font-weight:800;margin-right:6px;vertical-align:1px}.tdn .nb{border:0;background:none;color:var(--deep);font-weight:700;text-decoration:underline;padding:0;margin-right:12px;font-size:13px}.tdn textarea{width:100%;box-sizing:border-box;min-height:84px;font-size:16px;border:1.5px solid #cfd8dc;border-radius:10px;padding:9px}.tdn input[type=text]{width:100%;box-sizing:border-box;font-size:16px;border:1.5px solid #cfd8dc;border-radius:10px;padding:9px;margin:6px 0}.tdn label.u{display:flex;gap:8px;align-items:center;font-size:14px;margin:4px 0 8px}.tdn label.u input{width:auto}'+
   '#tdban{position:sticky;top:0;z-index:40;background:#b42318;color:#fff;padding:9px 12px;display:flex;gap:10px;align-items:flex-start;font-size:14.5px;line-height:1.3}#tdban .sp{flex:1;cursor:pointer}#tdban .x{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:99px;width:28px;height:28px;flex:none;font-size:14px;padding:0}#tdban .by{opacity:.85;font-size:12.5px}'+
   '.svc{border:2px solid #14a3a8;background:#e8f7f8;border-radius:14px;padding:10px 12px;margin:0 0 10px}.svc .q{font-weight:800;margin:8px 0 5px;font-size:14px}.svc .q:first-child{margin-top:0}.svc .ch{display:flex;gap:6px;flex-wrap:wrap}.svc .ch button{flex:1;min-width:0;border:1.5px solid #14a3a8;background:#fff;color:#0a202c;border-radius:10px;padding:9px 6px;font-weight:700;font-size:14.5px}.svc .ch button.on{background:#0a6e72;border-color:#0a6e72;color:#fff}.svc .done{margin-top:10px}.svline{display:flex;gap:8px;align-items:center;font-size:13.5px;margin:0 0 8px;padding:7px 10px;background:#f2f7f8;border-radius:10px}.svline .sp{flex:1}.svline button,.swrow2 button{border:0;background:none;color:var(--deep);font-weight:700;text-decoration:underline;padding:0;font-size:13.5px}'+
   '.srvl{margin:6px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:22px;font-size:15px;font-weight:800;color:#0a6e72}.srvl.rc{font-weight:600;color:var(--mut);font-size:13.5px}.tp.srvon{box-shadow:inset 0 0 0 3px #14a3a8;border-radius:14px}.swrow2{text-align:center;margin:0 0 8px}#svfix{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:70;display:flex;align-items:flex-end;justify-content:center}#svfix .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px}#svfix .ch{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#svfix .ch button{border:1.5px solid #14a3a8;background:#fff;border-radius:10px;padding:11px 6px;font-weight:700;font-size:15px}';
  document.head.appendChild(st);

  // ===================== 📣 Announcements =====================
  const notes=()=>Array.isArray(C().notes)?C().notes:[];
  const ago=t=>{try{return fmt(t)}catch(e){return''}};
  const TD={open:false,edit:null,busy:false,all:false};
  const tdName=()=>lsg('p1440tdname')||(()=>{try{const m=me();return m&&m.first?(m.first+' '+(m.last||'')).trim():''}catch(e){return''}})();
  function tdForm(n){return`<div class="tdf"><textarea id="td_txt" maxlength="500" placeholder="e.g. Play is paused for lightning. Please clear the courts. Next update by 2:15.">${esc(n?n.txt:'')}</textarea>
     <input type="text" id="td_by" maxlength="60" placeholder="Your name (shows on the note)" value="${esc(n?n.by:tdName())}" autocomplete="off">
     <label class="u"><input type="checkbox" id="td_urg" ${n&&n.urgent?'checked':''}> ⚠️ Urgent: also show a red banner on every page</label>
     <div class="btns"><button class="btn pri" data-act="tdsave" data-id="${n?esc(n.id):''}">${n?'Save':'Post'}</button><button class="btn" data-act="tdcancel">Cancel</button></div></div>`}
  function tdCard(){const N=notes(),adm=isAdmin();if(!N.length&&!adm)return'';const show=TD.all?N:N.slice(0,3);
    let h=`<div class="card tdn"><h2>📣 Announcements<span class="sp"></span>${adm&&!TD.open&&!TD.edit?'<button class="btn pri" data-act="tdnew" style="font-size:13px;padding:5px 10px">+ New</button>':''}</h2>`;
    if(adm&&TD.open)h+=tdForm(null);
    if(!N.length&&!TD.open)h+='<div class="sm mut">No announcements yet. Post delays, weather or schedule changes here. Everyone sees them on the home page.</div>';
    h+=show.map(n=>TD.edit===n.id?`<div class="nt">${tdForm(n)}</div>`:`<div class="nt"><div class="tx">${n.urgent?'<span class="urg">URGENT</span>':''}${esc(n.txt)}</div><div class="by"><b>${esc(n.by)}</b> · ${ago(n.at)}${n.edited?' · edited':''}</div>${adm?`<div style="margin-top:4px"><button class="nb" data-act="tdedit" data-id="${esc(n.id)}">Edit</button><button class="nb" data-act="tddel" data-id="${esc(n.id)}" style="color:#b42318">Delete</button></div>`:''}</div>`).join('');
    if(N.length>3)h+=`<div style="margin-top:6px"><button class="nb" data-act="tdall">${TD.all?'Show fewer':'Show all '+N.length}</button></div>`;
    return h+'</div>'}
  window.vHome=(function(o){return function(){let h=o.apply(this,arguments);if(S.view==='map'||(S.div!=null&&divs().includes(S.div)))return h;const card=tdCard();if(!card)return h;
    const m=h.match(/<button class="cmhome" data-act="go" data-v="map"[\s\S]*?<\/button>/);if(m){const j=h.indexOf(m[0])+m[0].length;return h.slice(0,j)+card+h.slice(j)}
    const i=h.indexOf('<div class="hero">');return i<0?card+h:h.slice(0,i)+card+h.slice(i)}})(vHome);
  const typingTd=()=>{const a=document.activeElement;return a&&(a.id==='td_txt'||a.id==='td_by')};
  async function noteOp(op,note,id){if(!window.SB2){toast('No connection. Try again.');return false}TD.busy=true;
    try{const r=await window.SB2.rpc('note_op',{p_code:adminCode(),p_op:op,p_note:note||null,p_id:id||null});const d=r&&!r.error?r.data:null;
      if(!d||!d.ok){toast(d&&d.err==='code'?'Your admin code no longer works. Sign in again.':d&&d.err==='bad'?'Add a message and your name.':'Not saved. Check your connection and try again.');return false}
      const c=S.cfg||{};c.notes=d.notes;S.cfg=c;bump();return true}catch(e){toast('Not saved. Try again.');return false}finally{TD.busy=false}}
  A.tdnew=()=>{if(!isAdmin())return;TD.open=true;TD.edit=null;render();setTimeout(()=>{const t=document.getElementById('td_txt');if(t)t.focus()},50)};
  A.tdcancel=()=>{TD.open=false;TD.edit=null;render()};
  A.tdedit=d=>{if(!isAdmin())return;TD.edit=d.id;TD.open=false;render()};
  A.tdall=()=>{TD.all=!TD.all;render()};
  A.tdsave=async d=>{if(!isAdmin()||TD.busy)return;const v=k=>((document.getElementById(k)||{}).value||'').trim();const txt=v('td_txt'),by=v('td_by'),urgent=!!(document.getElementById('td_urg')||{}).checked;
    if(!txt){toast('Write your announcement first');return}if(!by){toast('Add your name so people know who posted it');const b=document.getElementById('td_by');if(b)b.focus();return}
    lss('p1440tdname',by);const ok=await noteOp(d.id?'edit':'add',{txt,by,urgent},d.id||null);if(!ok)return;
    if(!d.id){const N=notes();if(N[0])seen(N[0].id)}TD.open=false;TD.edit=null;render();toast(d.id?'✓ Announcement updated':'📣 Announcement posted')};
  A.tddel=async d=>{if(!isAdmin()||TD.busy)return;if(!window.confirm('Delete this announcement for everyone?'))return;if(await noteOp('del',null,d.id)){render();toast('Announcement deleted')}};
  // urgent banner on every page (each phone can close it) + a heads-up toast when a new note arrives
  const xGet=()=>{try{return JSON.parse(lsg('p1440tdx')||'{}')||{}}catch(e){return{}}};
  const seenSet=()=>{try{return new Set(JSON.parse(lsg('p1440tdseen')||'[]'))}catch(e){return new Set()}};
  const seen=id=>{const s=seenSet();s.add(id);lss('p1440tdseen',JSON.stringify([...s].slice(-60)))};
  let primed=false;
  function tdBanner(){const ap=document.getElementById('app');if(!ap)return;let b=document.getElementById('tdban');const x=xGet();const u=notes().find(n=>n.urgent&&!x[n.id+'|'+(n.edited||n.at)]);
    if(!u){if(b)b.remove();return}const html=`<span class="sp" data-act="go" data-v="home">⚠️ <b>${esc(u.txt)}</b><div class="by">${esc(u.by)} · ${ago(u.at)}</div></span><button class="x" data-act="tdx" data-k="${esc(u.id+'|'+(u.edited||u.at))}" aria-label="Close">✕</button>`;
    if(!b){b=document.createElement('div');b.id='tdban';ap.parentNode.insertBefore(b,ap)}if(b.dataset.h!==html){b.innerHTML=html;b.dataset.h=html}}
  A.tdx=d=>{const x=xGet();x[d.k]=1;const k=Object.keys(x);if(k.length>40)delete x[k[0]];lss('p1440tdx',JSON.stringify(x));tdBanner()};
  function tdNew(){const N=notes();const s=seenSet();if(!primed){primed=true;if(!s.size&&N.length){N.forEach(n=>s.add(n.id));lss('p1440tdseen',JSON.stringify([...s]))}return}
    const fresh=N.filter(n=>!s.has(n.id));if(!fresh.length)return;fresh.forEach(n=>seen(n.id));const n=fresh[0];if(Date.now()-(n.at||0)<3*3600e3&&!isAdmin())toast('📣 '+n.by+': '+String(n.txt).slice(0,90)+(String(n.txt).length>90?'…':''))}
  window.render=(function(o){return function(){if(typingTd())return;const r=o.apply(this,arguments);try{tdBanner();tdNew()}catch(e){}return r}})(render);

  // ===================== 🏐 serving order + sides =====================
  // keep a point-by-point log per set (m.rl) so the server can be worked out; Switched ✓ also flips the boxes (m.lr)
  window.editMatch=(function(o){return function(id,fn){if(typeof fn!=='function')return o.apply(this,arguments);return o.call(this,id,m=>{
      const b=JSON.stringify(m.sets||[]),swk=m.swk;const r=fn(m);try{
        const B=JSON.parse(b),N=m.sets||[];const ch=[];for(let i=0;i<3;i++)for(let k=0;k<2;k++){const d=((N[i]||[])[k]||0)-((B[i]||[])[k]||0);if(d)ch.push([i,k,d])}
        if(ch.length){if(N.every(s=>!(s||[])[0]&&!(s||[])[1])){delete m.rl;delete m.sv}
          else if(ch.length===1&&Math.abs(ch[0][2])===1){const[i,k,d]=ch[0];const c=k?'B':'A';const rl=Array.isArray(m.rl)?m.rl.slice():['','',''];while(rl.length<3)rl.push('');
            if(d>0)rl[i]=(rl[i]||'')+c;else{const s=rl[i]||'',j=s.lastIndexOf(c);if(j>=0)rl[i]=s.slice(0,j)+s.slice(j+1)}m.rl=rl}}
        if(m.swk!==swk&&m.swk)m.lr=!m.lr}catch(e){}return r})}})(editMatch);
  // undo toast: the point log isn't a change of its own
  if(typeof undoLabel==='function')window.undoLabel=(function(o){return function(a,b){try{a=a||{};b=b||{};const J=x=>JSON.stringify(x||null);
      if(J(a.sv)!==J(b.sv)&&J(a.sets)===J(b.sets))return'🏐 Serving order';if(!!a.lr!==!!b.lr&&a.swk===b.swk)return'🔄 Sides switched';
      const s=x=>{const y={...x};delete y.rl;delete y.lr;if(J(a.sets)!==J(b.sets))delete y.sv;return y};return o.call(this,s(a),s(b))}catch(e){return o.apply(this,arguments)}}})(undoLabel);
  // no more court Side A/B letters anywhere
  window.sideOf=()=>'';
  const svOf=(m,s)=>{const sv=(m.sv||{})[s];if(sv)return sv;const p=(m.sv||{})[s-1]||(m.sv||{})[s-2];return{A:p&&p.A||[0,1],B:p&&p.B||[0,1]}};
  const SVE={};// match id → order editor open
  function svCard(mi){const m=mi.m||{};if(mi.st==='final'||!mi.a||!mi.b||m.forfeit)return'';let t0;try{t0=tally(m)}catch(e){return''}if(t0.done)return'';
    const s=curSet(m),sv=svOf(m,s),set=(m.sv||{})[s],id=esc(mi.id),ed=SVE[mi.id]||!set||!set.f;
    const na=two(mi.a),nb=two(mi.b),sa=sh(mi.a),sb=sh(mi.b);
    if(!ed){const o=[['A',0],['B',0],['A',1],['B',1]];const L=o.map(([t,j],n)=>{const nm=(t==='A'?na:nb)[(t==='A'?sv.A:sv.B)[j]];return{t,nm}});
      const st=set.f==='A'?L:[L[1],L[0],L[3],L[2]];
      return`<div class="svline">🏐<span class="sp"><b>Set ${s+1} serving order:</b> ${st.map(x=>esc(first(x.nm))).join(' → ')}</span><button data-act="svedit" data-id="${id}">Change</button></div>`}
    const btn=(on,act,attrs,lab)=>`<button class="${on?'on':''}" data-act="${act}" data-id="${id}" ${attrs}>${lab}</button>`;
    const team=(t,ns,ord)=>`<div class="q">${esc(t==='A'?sa:sb)}: who serves 1st?</div><div class="ch">${[0,1].map(k=>btn(set&&set[t]&&set[t][0]===k,'svp',`data-t="${t}" data-k="${k}"`,esc(ns[k]))).join('')}</div>`;
    return`<div class="svc"><div class="q">🏐 Set ${s+1}: which team serves first?</div><div class="ch">${btn(set&&set.f==='A','svf','data-t="A"',esc(sa))}${btn(set&&set.f==='B','svf','data-t="B"',esc(sb))}</div>
      ${team('A',na,sv.A)}${team('B',nb,sv.B)}
      <div class="sm mut" style="margin-top:6px">${s===0?'Set 1: the teams decide who serves.':s===1?'Set 2: the other team decides serve or receive.':'Set 3: the teams decide again.'} Pick both teams’ 1st servers too.</div>
      ${set&&set.f&&set.A&&set.B?`<div class="btns done"><button class="btn pri" data-act="svok" data-id="${id}">Done</button></div>`:''}</div>`}
  const svEdit=(id,f)=>{if(!canScore()){toast('Sign in to keep score');return}editMatch(id,m=>{const s=curSet(m);m.sv=m.sv?{...m.sv}:{};const cur={...svOf(m,s),...(m.sv[s]||{})};delete cur.fx;f(cur);m.sv[s]=cur})};
  A.svf=d=>{SVE[d.id]=1;svEdit(d.id,c=>{c.f=d.t})};
  A.svp=d=>{SVE[d.id]=1;svEdit(d.id,c=>{const k=+d.k;c[d.t]=[k,1-k]})};
  A.svok=d=>{delete SVE[d.id];render()};
  A.svedit=d=>{SVE[d.id]=1;render()};
  A.lrflip=d=>{if(!canScore())return;editMatch(d.id,m=>{m.lr=!m.lr})};
  // "Who's serving?" fix: tap the player serving right now
  A.svfix=d=>{const mi=findMatch(d.id);if(!mi)return;let x=document.getElementById('svfix');if(x)x.remove();x=document.createElement('div');x.id='svfix';
    const opts=[['A',mi.a],['B',mi.b]].flatMap(([t,id])=>two(id).map((nm,k)=>`<button data-t="${t}" data-k="${k}">🏐 ${esc(nm)}</button>`)).join('');
    x.innerHTML=`<div class="sheet"><h3 style="margin:0 0 4px">Who is serving right now?</h3><div class="sm mut">The app picks up from here.</div><div class="ch">${opts}</div><div class="btns" style="margin-top:12px"><button class="btn" id="svfx">Cancel</button></div></div>`;
    document.body.appendChild(x);x.onclick=e=>{if(e.target===x||e.target.id==='svfx'){x.remove();return}const b=e.target.closest('button[data-t]');if(!b)return;x.remove();
      editMatch(d.id,m=>{const s=curSet(m),sc=m.sets[s]||[0,0];const rl=Array.isArray(m.rl)?m.rl.slice():['','',''];while(rl.length<3)rl.push('');let a=0,bb=0;for(const c of rl[s]||'')c==='A'?a++:bb++;
        if(a!==sc[0]||bb!==sc[1])rl[s]='A'.repeat(sc[0])+'B'.repeat(sc[1]);m.rl=rl;m.sv=m.sv?{...m.sv}:{};const cur={...svOf(m,s),...(m.sv[s]||{})};if(!cur.f)cur.f=b.dataset.t;cur.fx={n:rl[s].length,t:b.dataset.t,i:+b.dataset.k};m.sv[s]=cur})}};
  // scorer screen
  window.vScore=(function(o){return function(){let h=o.apply(this,arguments);if(!canScore())return h;const mi=S.sel&&findMatch(S.sel);if(!mi||!/<div class="sb( flip)?( locked)?">/.test(h))return h;const m=mi.m||{};
    // remove the old Side A/B pick, chips and swap row
    h=h.replace(/<div class="sidepick">[\s\S]*?data-s="B">[^<]*<\/button><\/div><\/div>/,'').replace(/<div class="swrow"><button data-act="sideswap"[^>]*>[^<]*<\/button><\/div>/,'').replace(/<div class="sidechip">[^<]*<\/div>/g,'');
    h=h.replace(/<div class="sb( flip)?( locked)?">/,(x,f,l)=>`<div class="sb${m.lr?' flip':''}${l||''}">`);
    if(mi.st==='final')return h;
    const s=curSet(m),sv=serverNow(m);const top=svCard(mi)+`<div class="swrow2"><button data-act="lrflip" data-id="${esc(mi.id)}">🔄 Switch sides on screen</button>${sv?` · <button data-act="svfix" data-id="${esc(mi.id)}">${sv.unk?'🏐 Who’s serving?':'Wrong server?'}</button>`:''}</div>`;
    const mm=h.match(/<div class="sb( flip)?( locked)?">/);if(!mm)return h;const k=h.indexOf(mm[0]);h=h.slice(0,k)+top+h.slice(k);
    // 🏐 line under each team name (only when the current set is on screen)
    ['A','B'].forEach(sd=>{const re=new RegExp('(<div class="tp '+(sd==='A'?'a':'b')+'">)([\\s\\S]*?<div class="nm">[\\s\\S]*?</div>)');
      const onSet=new RegExp('data-act="pt" data-id="[^"]*" data-side="'+sd+'" data-set="'+s+'"').test(h);if(!onSet||!sv||sv.unk)return;const id=sd==='A'?mi.a:mi.b;
      const line=sv.t===sd?`<div class="srvl">🏐 ${esc(first(two(id)[sv.i]))} serving</div>`:`<div class="srvl rc">Receiving</div>`;
      h=h.replace(re,(x,a,b)=>(sv.t===sd?a.replace('">','" data-srv="1">'):a)+b+line)});
    return h.replace(/<div class="tp (a|b)" data-srv="1">/,'<div class="tp $1 srvon">')}})(vScore);
  // public score page: 🏐 under the serving team's names (Dec 23)
  window.vScorePublic=(function(o){return function(mi){let h=o.apply(this,arguments);try{if(!mi||mi.st==='final')return h;const sv=serverNow(mi.m);if(!sv||sv.unk)return h;
      ['A','B'].forEach(sd=>{const id=sd==='A'?mi.a:mi.b;const re=new RegExp('(<div class="pubt '+(sd==='A'?'a':'b')+'"><div class="nm">[\\s\\S]*?</div>)');
        h=h.replace(re,'$1'+(sv.t===sd?`<div class="srvl">🏐 ${esc(first(two(id)[sv.i]))} serving</div>`:'<div class="srvl rc">Receiving</div>'))})}catch(e){}return h}})(vScorePublic);
  // ---------- 🔴 Live Matches (Dec 23): a home box + one page with every match being played now ----------
  //  Tap a match → its score page (scoreboard, Player ID notes, 🎥 links). Built for College Coaches and fans.
  {const st=document.createElement('style');st.textContent='.lvbox{border:2px solid #e0242f!important}.lvbox .i{position:relative}.lvdot{display:inline-block;width:12px;height:12px;border-radius:50%;background:#e0242f;margin-right:6px;vertical-align:1px;animation:lvp 1.4s infinite}@keyframes lvp{0%{box-shadow:0 0 0 0 rgba(224,36,47,.6)}70%{box-shadow:0 0 0 10px rgba(224,36,47,0)}100%{box-shadow:0 0 0 0 rgba(224,36,47,0)}}'+
   '.lvr{display:block;width:100%;text-align:left;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 8px;color:inherit;font:inherit}.lvr .hd{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--mut);font-weight:700;margin-bottom:4px}.lvr .hd .sp{flex:1}.lvr .tm{display:flex;align-items:center;gap:8px;padding:3px 0}.lvr .tm .n{flex:1;font-weight:700;font-size:14.5px;line-height:1.25}.lvr .tm .ss{width:34px;flex:none;text-align:center;font-size:17px;font-weight:700;color:var(--mut)}.lvr .tm .ss.won{color:var(--deep);font-weight:900}.lvr .tm .ss.cur{font-size:22px;font-weight:900;color:#fff;background:var(--deep);border-radius:8px;padding:2px 0}.lvr .tm .ss.fut{opacity:.5}.lvr .tm.th{padding:0}.lvr .tm.th .ss{font-size:10.5px;font-weight:800;letter-spacing:.3px}.lvr .tm .sv{font-size:12.5px;color:#0a6e72;font-weight:800}.lvr .cam{font-size:12px;background:#fde8ec;color:#b4234a;border-radius:99px;padding:1px 7px;margin-left:4px;font-weight:700}.lvf{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.lvf button{border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:5px 12px;font-weight:700;font-size:13px}.lvf button.on{background:var(--deep);border-color:var(--deep);color:#fff}';document.head.appendChild(st)}
  const liveList=()=>allMatches().filter(mi=>mi.st==='live'&&mi.a&&mi.b&&(hasCam(mi.a)||hasCam(mi.b))).sort((a,b)=>(divs().indexOf(a.p.div)-divs().indexOf(b.p.div))||(a.court-b.court));
  const hasCam=id=>{try{return pinfo(id).some(p=>p&&p.stream)}catch(e){return false}};
  function lvRow(mi){const m=mi.m||{};const t=tally(m),cur=Math.min(t.cur,2),s=(m.sets||[])[cur]||[0,0],sv=serverNow(m);let clash={};try{clash=jClash([mi.a,mi.b])}catch(e){}
    const team=(sd,id)=>{const ns=two(id);const nm=ns.map((n,k)=>{let d='';try{d=jDot(id,k,clash)}catch(e){}return esc(n)+d}).join(' / ');
      const won=sd==='A'?t.A:t.B;const k=sd==='A'?0:1;const cells=[0,1,2].map(i=>{const x=(m.sets||[])[i]||[0,0];if(i>cur)return'<div class="ss fut">–</div>';if(i===cur)return`<div class="ss cur">${x[k]||0}</div>`;let w='';try{w=setWinner(x,i)}catch(e){}return`<div class="ss${w===sd?' won':''}">${x[k]||0}</div>`}).join('');
      return`<div class="tm"><div class="n">${nm}${hasCam(id)?'<span class="cam">🎥</span>':''}${sv&&!sv.unk&&sv.t===sd?`<div class="sv">🏐 ${esc(first(ns[sv.i]))} serving</div>`:''}</div>${cells}</div>`};
    const lab=isBr(mi.p)?esc(mi.p.name)+' · '+esc(mi.d.lab):esc(mi.p.name);
    return`<button class="lvr" data-act="open" data-id="${esc(mi.id)}"><div class="hd"><span class="lvdot"></span><span>Ct ${mi.court}</span><span class="sp">· ${lab}</span><span>Set ${cur+1}</span></div><div class="tm th"><div class="n"></div><div class="ss">S1</div><div class="ss">S2</div><div class="ss">S3</div></div>${team('A',mi.a)}${team('B',mi.b)}</button>`}
  function vLive(){const all=liveList();const D=divs().filter(d=>all.some(mi=>mi.p.div===d));const f=S.lvdiv&&D.includes(S.lvdiv)?S.lvdiv:'';const L=f?all.filter(mi=>mi.p.div===f):all;
    let h=`<div class="mapbar"><button class="btn" data-act="go" data-v="home">‹ Back</button><h2><span class="lvdot"></span>Live Matches</h2></div>`;
    h+=`<div class="sm mut" style="margin:-4px 2px 10px">Tap a match for the scoreboard, each player’s ID notes and their 🎥 live video.</div>`;
    if(D.length>1)h+=`<div class="lvf"><button class="${f?'':'on'}" data-act="lvdiv" data-v="">All ${all.length}</button>${D.map(d=>`<button class="${f===d?'on':''}" data-act="lvdiv" data-v="${esc(d)}">${esc(d)} ${all.filter(mi=>mi.p.div===d).length}</button>`).join('')}</div>`;
    if(!L.length)h+='<div class="card empty"><b>No matches are live right now.</b><div class="sm mut" style="margin-top:4px">This page fills in as soon as a scorer starts a match.</div></div>';
    return h+L.map(lvRow).join('')}
  A.lvdiv=d=>{S.lvdiv=d.v||'';render()};
  window.vHome=(function(o){return function(){if(S.view==='live')return vLive();let h=o.apply(this,arguments);if(S.div!=null&&divs().includes(S.div))return h;if(window.EVMODE&&EVMODE.kind==='past')return h;
    const n=liveList().length;const box=`<button class="cmhome${n?' lvbox':''}" data-act="go" data-v="live"><span class="i">${n?'🔴':'⚪'}</span><span class="sp"><div class="t">Live Matches${n?' ('+n+')':''}</div><div class="s">${n?'Watch scores and live video now':'No live video right now. Check back when teams go live.'}</div></span><span class="mut" style="font-size:22px">›</span></button>`;
    const m=h.match(/<button class="cmhome" data-act="go" data-v="map"/);if(m){const j=h.indexOf(m[0]);return h.slice(0,j)+box+h.slice(j)}
    const i=h.indexOf('<div class="hero">');return i<0?box+h:h.slice(0,i)+box+h.slice(i)}})(vHome);

  // ---------- 🎓 College Coaches (Dec 23): sign in without a code, ⭐ save athletes, activity for the super admin's Insights ----------
  {const st=document.createElement('style');st.textContent='.cosv{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.cosv:first-of-type{border-top:0}.cosv .n{flex:1;font-weight:700}.cosv .n .sm{display:block;font-weight:500;color:var(--mut)}.costar{border:1.5px solid #f0b429;background:#fff;color:#8a6a10;border-radius:99px;padding:6px 12px;font-weight:800;font-size:13.5px;white-space:nowrap}.costar.on{background:#f5b335;color:#0a202c}.coev{margin:14px 2px 6px;font-size:12.5px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--mut)}#cosheet{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:70;display:flex;align-items:flex-end;justify-content:center}#cosheet .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 24px;width:100%;max-width:520px}.cotbl{width:100%;border-collapse:collapse;font-size:13px}.cotbl td,.cotbl th{padding:5px 4px;border-top:1px solid var(--line);text-align:left;vertical-align:top}.cotbl th{font-size:11.5px;color:var(--mut);text-transform:uppercase;letter-spacing:.3px}.cotbl td.n{text-align:right;white-space:nowrap}';document.head.appendChild(st)}
  // super admin's College view: the app exactly as a College Coach sees it. Nothing is logged; ⭐ saves here stay on this phone only.
  const coView=()=>{try{return !!(window.isSuper&&isSuper()&&viewAs()==='public'&&lsg('p1440coview')==='1')}catch(e){return false}};
  const CO={get:()=>{if(coView())return{first:'College',last:'View',school:'Preview for the super admin'};try{return JSON.parse(lsg('p1440coach')||'null')}catch(e){return null}},saves:()=>{try{return JSON.parse(lsg(coView()?'p1440cspv':'p1440csaves')||'[]')||[]}catch(e){return[]}},busy:false,last:{}};
  window.isCoach=()=>coView()||(!!CO.get()&&!me()&&!realAdmin());
  const nkey=n=>String(n||'').trim().toLowerCase().replace(/\s+/g,' ');
  const rpc2=async(fn,a)=>{if(!window.SB2)return null;try{const r=await window.SB2.rpc(fn,a);return r&&!r.error?r.data:null}catch(e){return null}};
  const setSaves=L=>{if(Array.isArray(L))lss(coView()?'p1440cspv':'p1440csaves',JSON.stringify(L))};
  const isSaved=n=>CO.saves().some(x=>nkey(x.name)===nkey(n));
  const coLog=(kind,team,player,match)=>{if(!isCoach()||coView())return;const k=kind+'|'+team+'|'+player+'|'+match;const t=Date.now();if(CO.last[k]&&t-CO.last[k]<15000)return;CO.last[k]=t;rpc2('coach_log',{p_visitor:visitorId(),p_kind:kind,p_team:team||null,p_player:player||null,p_match:match||null,p_event:C().name||null})};
  // refresh saves when the app opens
  if(CO.get())setTimeout(async()=>{const c=CO.get();if(!c||coView())return;const d=await rpc2('coach_register',{p_visitor:visitorId(),p_first:c.first,p_last:c.last,p_school:c.school,p_email:c.email,p_phone:c.phone});if(d&&d.ok){setSaves(d.saves);if(['saved','home','team','score'].includes(S.view))render()}},1500);
  // Sign In page: "College Coach" choice with a School field and no code
  function coForm(){const r=document.getElementById('g_role');if(!r)return;if(![...r.options].some(o=>o.value==='College Coach')){const o=document.createElement('option');o.textContent='College Coach';o.value='College Coach';const c=[...r.options].find(x=>x.text==='Coach');if(c)c.after(o);else r.appendChild(o);if((S.g||{}).role==='College Coach')r.value='College Coach'}
    let w=document.getElementById('g_schoolw');if(!w){w=document.createElement('div');w.id='g_schoolw';w.innerHTML='<label class="f" for="g_school">School</label><input type="text" id="g_school" maxlength="100" placeholder="e.g. University of Florida" autocomplete="organization"><div class="legend" style="margin-top:4px">College Coaches don’t need a code. You can follow every match and ⭐ save athletes. p1440 records which athletes, matches and videos you open, to improve coverage for Coaches.</div>';
      const two=r.closest('form,div')&&document.querySelector('.gate .two, #app .two');(two||r).parentNode.insertBefore(w,two||r.nextSibling);const i=w.querySelector('input');i.value=(S.g||{}).school||''}
    const on=r.value==='College Coach';w.style.display=on?'':'none';const cd=document.querySelector('.gcode');if(cd)cd.style.display=on?'none':'';
    const go=document.getElementById('g_go');if(go&&!CO.busy)go.textContent=on?'Sign in as a College Coach':'Sign in'}
  document.addEventListener('change',e=>{if(e.target&&e.target.id==='g_role')coForm()});
  async function coJoin(){if(CO.busy)return;const g=k=>((document.getElementById('g_'+k)||{}).value||'').trim();const c={first:g('first'),last:g('last'),phone:g('phone'),email:g('email'),school:g('school')};
    if(!c.first||!c.last){toast('Please enter your first and last name');return}if(c.school.length<2){toast('Please enter your school');const i=document.getElementById('g_school');if(i)i.focus();return}
    if(c.phone.replace(/\D/g,'').length<10){toast('Please enter a 10-digit phone number');return}if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)){toast('Please enter a valid email');return}
    CO.busy=true;const b=document.getElementById('g_go');if(b){b.disabled=true;b.textContent='One sec…'}
    try{const d=await rpc2('coach_register',{p_visitor:visitorId(),p_first:c.first,p_last:c.last,p_school:c.school,p_email:c.email,p_phone:c.phone});
      if(!d||!d.ok){toast(d?'Please check your info and try again.':'No connection. Try again.');return}
      lss('p1440coach',JSON.stringify(c));setSaves(d.saves);S.g={};S.view='home';S.div=null;bump();renderNav();render();window.scrollTo(0,0);toast('Welcome, Coach '+c.last+'! Tap ⭐ to save athletes.')}
    finally{CO.busy=false;const b2=document.getElementById('g_go');if(b2){b2.disabled=false}}}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#g_go');if(!b)return;const r=document.getElementById('g_role');if(r&&r.value==='College Coach'){e.preventDefault();e.stopImmediatePropagation();coJoin()}},true);
  // header: 🎓 name; tap → My athletes / sign out
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{if(isCoach()){const b=document.getElementById('mebtn');if(b){b.style.display='';b.className='admbtn me';b.textContent='🎓 '+(CO.get().first||'Coach')}}}catch(e){}return r}})(renderNav);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mebtn');if(!b||!isCoach())return;e.preventDefault();e.stopImmediatePropagation();const c=CO.get();let x=document.getElementById('cosheet');if(x)x.remove();x=document.createElement('div');x.id='cosheet';
    x.innerHTML=`<div class="sheet"><h3 style="margin:0 0 2px">🎓 ${coView()?'College view':'Coach '+esc(c.first+' '+c.last)}</h3><div class="sm mut">${esc(c.school)}</div><div class="btns" style="margin-top:14px"><button class="btn pri" id="coS">⭐ My athletes (${CO.saves().length})</button><button class="btn" id="coO">${coView()?'Back to Super view':'Sign out'}</button><button class="btn" id="coX">Close</button></div></div>`;
    document.body.appendChild(x);x.onclick=ev=>{const id=ev.target.id;if(ev.target===x||id==='coX')x.remove();else if(id==='coS'){x.remove();A.go({v:'saved'})}else if(id==='coO'&&coView()){x.remove();A.sview({v:'super'})}else if(id==='coO'){x.remove();['p1440coach','p1440csaves'].forEach(k=>lss(k,null));S.view='home';renderNav();render();toast('Signed out. You can still follow every match.')}}},true);
  // ⭐ save / unsave
  function teamOfPlayer(n){return(C().teams||[]).find(t=>two(t.id).some(x=>nkey(x)===nkey(n)))}
  A.cosave=async d=>{if(!isCoach()){A.signin();return}const n=d.n;const on=!isSaved(n);const t=teamOfPlayer(n);const partner=t?two(t.id).find(x=>nkey(x)!==nkey(n))||'':'';
    const data={team:t?t.name:'',partner,div:t?t.div||'':'',event:C().name||'',date:C().eventDate||''};
    const prev=CO.saves();setSaves(on?[{name:n,data,at:new Date().toISOString()},...prev]:prev.filter(x=>nkey(x.name)!==nkey(n)));render();if(coView()){toast((on?'⭐ Saved ':'Removed ')+n+' (preview only)');return}
    const r=await rpc2('coach_save',{p_visitor:visitorId(),p_name:n,p_data:data,p_on:on});if(r&&r.ok){setSaves(r.saves);render();toast(on?'⭐ Saved '+n:'Removed '+n)}else{setSaves(prev);render();toast(r&&r.err==='full'?'Your list is full (300 athletes).':'Not saved. Check your connection.')}};
  const starRow=id=>two(id).map(n=>`<div class="cosv"><div class="n">${esc(n)}<span class="sm">${esc(((C().teams||[]).find(t=>t.id===id)||{}).div||'')}</span></div><button class="costar${isSaved(n)?' on':''}" data-act="cosave" data-n="${esc(n)}">${isSaved(n)?'★ Saved':'☆ Save'}</button></div>`).join('');
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);if(!isCoach()||!S.team)return h;const card=`<div class="card"><h2>⭐ Save athletes</h2>${starRow(S.team)}</div>`;const k=h.indexOf('<div class="card"');return k<0?h+card:h.slice(0,k)+card+h.slice(k)}})(vTeam);
  window.vScorePublic=(function(o){return function(mi){const h=o.apply(this,arguments);if(!isCoach()||!mi||!mi.a||!mi.b)return h;return h+`<div class="card"><h2>⭐ Save athletes</h2>${starRow(mi.a)}${starRow(mi.b)}</div>`}})(vScorePublic);
  // ⭐ My athletes page (grouped by event; shows who is playing at the current event)
  function vSaved(){const L=CO.saves();let h=`<div class="mapbar"><button class="btn" data-act="go" data-v="home">‹ Back</button><h2>⭐ My athletes</h2></div>`;
    if(!L.length)return h+'<div class="card empty"><b>No saved athletes yet.</b><div class="sm mut" style="margin-top:4px">Tap ☆ Save on a Team Page or a match to build your list. It stays with you from event to event.</div></div>';
    const cur=C().name||'';const ev=[...new Set(L.map(x=>(x.data||{}).event||''))].sort((a,b)=>(a===cur?-1:b===cur?1:0));const live=allMatches().filter(mi=>mi.st==='live');
    for(const e of ev){h+=`<div class="coev">${esc(e||'Earlier event')}${e===cur?' · this event':''}</div><div class="card">`;
      h+=L.filter(x=>((x.data||{}).event||'')===e).map(x=>{const d=x.data||{};const t=teamOfPlayer(x.name);const lv=t&&live.find(mi=>mi.a===t.id||mi.b===t.id);
        const here=t?`<button class="btn${lv?' pri':''}" style="font-size:13px;padding:5px 10px" data-act="${lv?'open':'team'}" data-id="${esc(lv?lv.id:t.id)}">${lv?'🔴 Live · Ct '+lv.court:'Team Page ›'}</button>`:'<span class="sm mut">Not at this event</span>';
        return`<div class="cosv"><div class="n">${esc(x.name)}<span class="sm">${d.partner?'with '+esc(d.partner)+' · ':''}${esc(d.div||'')}</span></div>${here}<button class="costar on" data-act="cosave" data-n="${esc(x.name)}" title="Remove">★</button></div>`}).join('')+'</div>'}
    return h}
  window.vHome=(function(o){return function(){if(S.view==='saved'){coLog('saved');return vSaved()}let h=o.apply(this,arguments);if(!isCoach()||(S.div!=null&&divs().includes(S.div)))return h;
    const n=CO.saves().length;const box=`<button class="cmhome" data-act="go" data-v="saved"><span class="i">⭐</span><span class="sp"><div class="t">My athletes${n?' ('+n+')':''}</div><div class="s">${n?'Your saved athletes, live now and next':'Tap ☆ Save on any Team Page or match'}</div></span><span class="mut" style="font-size:22px">›</span></button>`;
    const m=h.match(/<button class="cmhome[^"]*" data-act="go" data-v="map"/);if(m){const j=h.indexOf(m[0]);return h.slice(0,j)+box+h.slice(j)}return box+h}})(vHome);
  // activity log (College Coaches only)
  A.team=(function(o){return function(d){const r=o.apply(this,arguments);try{const t=(C().teams||[]).find(x=>x.id===d.id);if(t)coLog('team',t.name)}catch(e){}return r}})(A.team);
  A.open=(function(o){return function(d){const r=o.apply(this,arguments);try{const mi=findMatch(d.id);if(mi&&mi.a&&mi.b)coLog('match',tname(mi.a)+' v '+tname(mi.b),null,mi.id)}catch(e){}return r}})(A.open);
  A.go=(function(o){return function(d){const r=o.apply(this,arguments);if(d&&d.v==='live')coLog('live');return r}})(A.go);
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.tbadge');if(!a||!isCoach())return;const m=/^Watch (.+) live$/.exec(a.getAttribute('title')||'');const n=m?m[1]:'';const t=teamOfPlayer(n);coLog('cam',t?t.name:'',n)},true);
  // Insights → 🎓 College Coaches (super admin only)
  let CI=undefined;async function loadCI(){CI=null;const d=await rpc2('coach_insights',{p_code:adminCode()});CI=d||{err:1};if(S.view==='insights'||S.view==='coaches')render()}
  window.vInsights=(function(o){return function(){const h=o.apply(this,arguments);if(!(window.superView&&superView()))return h;if(CI===undefined)loadCI();
    let c='<div class="card"><h2>🎓 College Coaches</h2>';if(!CI)c+='<div class="sm mut">Loading…</div>';else if(CI.err)c+='<div class="sm mut">Couldn’t load. <button class="nb" data-act="coref">Try again</button></div>';
    else{const K=CI.coaches||[],P=CI.athletes||[],R=CI.recent||[];const f=x=>{try{return new Date(x).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return''}};
      c+=`<div class="sm mut" style="margin-bottom:8px">${K.length} Coach${K.length===1?'':'es'} signed in · ${[...new Set(K.map(x=>x.school))].length} schools <button class="nb" data-act="coref" style="margin-left:8px">Refresh</button></div>`;
      if(K.length)c+=`<table class="cotbl"><tr><th>Coach</th><th class="n">Teams</th><th class="n">🎥</th><th class="n">⭐</th></tr>${K.map(x=>`<tr><td><b>${esc(x.name)}</b><div class="sm mut">${esc(x.school)} · ${esc(x.email)} · ${esc(x.phone)}</div><div class="sm mut">Last seen ${f(x.last)}</div></td><td class="n">${x.teams+x.matches}</td><td class="n">${x.cams}</td><td class="n">${x.saves}</td></tr>`).join('')}</table>`;
      if(P.length)c+=`<h3 style="margin:14px 0 4px;font-size:15px">Athletes Coaches look at most</h3><table class="cotbl"><tr><th>Athlete</th><th class="n">Coaches</th><th class="n">🎥</th><th class="n">⭐</th></tr>${P.slice(0,25).map(x=>`<tr><td>${esc(x.player)}</td><td class="n">${x.coaches}</td><td class="n">${x.cams}</td><td class="n">${Math.max(0,x.saves)}</td></tr>`).join('')}</table>`;
      if(R.length)c+=`<h3 style="margin:14px 0 4px;font-size:15px">Latest activity</h3>${R.slice(0,30).map(x=>`<div class="sm" style="padding:3px 0;border-top:1px solid var(--line)"><span class="mut">${f(x.at)}</span> · <b>${esc(x.coach)}</b> (${esc(x.school)}) ${({team:'opened',match:'watched',cam:'tapped 🎥 for',save:'⭐ saved',unsave:'removed',live:'opened Live Matches',saved:'opened My athletes'})[x.kind]||x.kind} ${esc(x.player||x.team||'')}</div>`).join('')}`;
      if(!K.length)c+='<div class="sm mut">No College Coaches have signed in yet.</div>'}
    return c+'</div>'+h}})(vInsights);
  A.coref=()=>{loadCI();render()};
  // view switch: ⭐ Super · Admin · Scorer · Public · College
  {const st=document.createElement('style');st.textContent='@media(max-width:520px){#vsw .vl{display:none}#vsw .vseg button{padding:5px 9px;font-size:12.5px}}.cof{width:100%;box-sizing:border-box;font-size:16px;padding:10px 12px;border:1.5px solid #cfd8dc;border-radius:10px;margin:2px 0 10px}.cok .ct{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.cok .ct a{font-size:13.5px;padding:6px 11px}';document.head.appendChild(st)}
  A.sview=(function(o){return function(d){if(d.v==='college'){lss('p1440coview','1');const r=o.call(this,{v:'public'});S.view='home';S.div=null;renderNav();render();toast('🎓 Viewing as a College Coach');return r}lss('p1440coview',null);return o.apply(this,arguments)}})(A.sview);
  // 🎓 College Coaches page (super admin): search everyone who signed in, call or email them, see what they looked at
  if(!VIEWS.some(v=>v[0]==='coaches')){const i=VIEWS.findIndex(v=>v[0]==='insights');VIEWS.splice(i>=0?i:VIEWS.length,0,['coaches','College Coaches',1])}
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{const sg=document.querySelector('#vsw .vseg');if(sg){let b=sg.querySelector('[data-v="college"]');if(!b){b=document.createElement('button');b.dataset.act='sview';b.dataset.v='college';b.textContent='College';sg.appendChild(b)}const on=coView();b.className=on?'on':'';const p=sg.querySelector('[data-v="public"]');if(p)p.className=!on&&viewAs()==='public'?'on':''}
    if(!(window.superView&&superView())){const t=document.querySelector('#nav button[data-v="coaches"]');if(t)t.remove()}}catch(e){}return r}})(renderNav);
  let CQ='';const coRows=()=>{const K=(CI&&CI.coaches)||[],R=(CI&&CI.recent)||[];const w=CQ.trim().toLowerCase().split(/\s+/).filter(Boolean);const L=K.filter(x=>{const t=(x.name+' '+x.school+' '+x.email).toLowerCase();return w.every(z=>t.includes(z))});
    const f=x=>{try{return new Date(x).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return''}};
    if(!K.length)return'<div class="card empty"><b>No College Coaches have signed in yet.</b><div class="sm mut" style="margin-top:4px">They sign in with Sign in → College Coach. No code needed.</div></div>';
    if(!L.length)return'<div class="card empty">No College Coach matches that search.</div>';
    return`<div class="sm mut" style="margin:0 2px 8px">${L.length} of ${K.length}</div>`+L.map(x=>{const seen=[...new Set(R.filter(r=>r.coach===x.name&&r.school===x.school&&(r.player||r.team)).map(r=>r.player||r.team))].slice(0,4);const ph=String(x.phone||'').replace(/[^\d+]/g,'');
      return`<div class="card cok"><b style="font-size:16px">${esc(x.name)}</b><div class="sm">${esc(x.school)}</div><div class="sm mut" style="margin-top:4px">${x.teams+x.matches} teams and matches opened · ${x.cams} 🎥 · ${x.saves} ⭐ · last seen ${f(x.last)}</div>${seen.length?`<div class="sm" style="margin-top:4px"><b>Looked at:</b> ${esc(seen.join('; '))}</div>`:''}<div class="ct">${ph?`<a class="btn" href="tel:${esc(ph)}">📞 ${esc(x.phone)}</a>`:''}<a class="btn" href="mailto:${esc(x.email)}">✉️ Email</a><button class="btn" data-act="pedit" data-k="college" data-id="${esc(x.id||'')}" data-f="${esc(x.first_name||'')}" data-l="${esc(x.last_name||'')}" data-o="${esc(x.school||'')}" data-p="${esc(x.phone||'')}" data-e="${esc(x.email||'')}">✏️ Edit</button></div></div>`}).join('')};
  function vCoaches(){if(!(window.superView&&superView()))return'<div class="card mut">Super admin only.</div>';if(CI===undefined)loadCI();
    return`<div class="mapbar"><h2>🎓 College Coaches</h2><span class="sp"></span><button class="btn" data-act="coref">Refresh</button></div>`+(!CI?'<div class="sm mut">Loading…</div>':CI.err?'<div class="card">Couldn’t load. Tap Refresh to try again.</div>':`<input type="search" class="cof" id="coq" placeholder="Find a Coach by name or school" autocomplete="off" value="${esc(CQ)}"><div id="colist">${coRows()}</div>`)}
  document.addEventListener('input',e=>{if(e.target&&e.target.id==='coq'){CQ=e.target.value;const l=document.getElementById('colist');if(l)l.innerHTML=coRows()}});
  window.vHome=(function(o){return function(){return S.view==='coaches'?vCoaches():o.apply(this,arguments)}})(vHome);
  A.go=(function(o){return function(d){if(d&&d.v==='coaches')loadCI();return o.apply(this,arguments)}})(A.go);
  window.render=(function(o){return function(){const r=o.apply(this,arguments);try{coForm()}catch(e){}return r}})(render);

  // Player ID editor (Dec 23): color pickers read "Top color" and "Bottom color"
  window.renderModal0=(function(o){return function(){const r=o.apply(this,arguments);try{const md=S.modal;if(md&&md.t==='tinfo'){const el=document.getElementById('modal');
      el.querySelectorAll('label.f').forEach(l=>{const tx=l.textContent||'';if(/^👕 Tank color/.test(tx))l.innerHTML='👕 Top color <span class="mut sm">(shows as a dot by your name on the live score)</span>';else if(/^2nd color/.test(tx))l.innerHTML='🩳 Bottom color <span class="mut sm">(optional)</span>'})}}catch(e){}return r}})(renderModal0);
  // score overlay preview inside the app (if any) uses the same overlay code
  ovWrap();
  try{bump();render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p8load)return;window.__p8load=1;var s=document.createElement('script');s.src='patch8.js?v='+Date.now();document.body.appendChild(s)})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p9load)return;window.__p9load=1;var s=document.createElement('script');s.src='patch9.js?v='+Date.now();document.body.appendChild(s)})();
