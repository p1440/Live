// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch8.js (Dec 23): events. Loaded by patch7.js.
//  p1440.live always opens the live event. Home: "Next event" card (top once the live event is over, a small "Coming up" list otherwise)
//  and a discreet "Past events" link at the bottom. Past events open read-only (?past=<slug>), with a banner back to the current event.
//  Super admin (Setup → 📅 Events): edit the upcoming list, build the next event as a hidden draft, preview it (only you see it),
//  archive the current event, and Go live (archives the current event, switches everyone to the draft, starts fresh).
//  Once the live event is over (morning after the last day) the public home shows only the next event, the list, partner ads and Past events;
//  the event that just ended is in Past events even before it's archived. Admins keep the normal home so they can fix scores.
//  Past events are always the public view: results, brackets, Player IDs and 🎥 links, no sign-in, no admin tools.
//  While previewing a draft, Setup changes save to the draft, never to the live event; scores can't be entered.
(function(){if(window.__p8)return;window.__p8=1;if(window.OV)return;let tries=0;
 function go(){if(!(window.__p7&&typeof A!=='undefined'&&A.cosave&&typeof window.superView==='function'&&typeof A!=='undefined'&&typeof store!=='undefined'&&store)){if(++tries<400)setTimeout(go,100);return}
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ssg=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},sss=(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
  const rpc=async(fn,a)=>{if(!window.SB2)return null;try{const r=await window.SB2.rpc(fn,a||{});return r&&!r.error?r.data:null}catch(e){return null}};
  const st=document.createElement('style');st.textContent=
   '.evban{position:sticky;top:0;z-index:39;display:flex;gap:10px;align-items:center;padding:9px 12px;font-size:14px;line-height:1.3}.evban.past{background:#33414d;color:#fff}.evban.draft{background:#6b3fbf;color:#fff}.evban .sp{flex:1}.evban button{border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:99px;padding:6px 11px;font-weight:800;font-size:13px;white-space:nowrap}'+
   '.nxev{border-radius:18px;padding:16px 16px 14px;margin:0 0 12px;background:linear-gradient(135deg,#0d5c6e,#14a3a8);color:#fff;box-shadow:0 6px 18px rgba(13,92,110,.25)}.nxev .k{font-size:12px;font-weight:900;letter-spacing:1.2px;opacity:.85}.nxev .t{font-size:22px;font-weight:900;margin:4px 0 2px;line-height:1.15}.nxev .s{font-size:14px;opacity:.95}.nxev a{display:inline-block;margin-top:10px;background:#f5b335;color:#0a202c;font-weight:900;border-radius:99px;padding:8px 14px;text-decoration:none;font-size:14px}'+
   '.upl{margin:4px 0 12px}.upl .r{display:flex;gap:10px;align-items:center;padding:8px 2px;border-top:1px solid var(--line);font-size:13.5px}.upl .r:first-child{border-top:0}.upl .r .d{width:86px;flex:none;color:var(--mut);font-weight:700;font-size:12.5px}.upl .r b{display:block}.upl h3{font-size:12.5px;letter-spacing:.5px;text-transform:uppercase;color:var(--mut);margin:16px 2px 4px}'+
   '.pastlink{display:block;text-align:center;margin:22px 0 8px;color:var(--mut);font-size:13px;text-decoration:underline;background:none;border:0;width:100%}'+
   '.evx input[type=text]{width:100%;box-sizing:border-box;margin:3px 0;font-size:15px;padding:8px;border:1.5px solid #cfd8dc;border-radius:9px}.evx .row2{display:grid;grid-template-columns:1fr 1fr;gap:6px}.evx .it{border-top:1px solid var(--line);padding:10px 0}.evx .it:first-child{border-top:0}.evx h3{font-size:15px;margin:14px 0 6px}';
  document.head.appendChild(st);
  // ---------- mode: a past event (read-only) or a draft preview (super admin) ----------
  const M=window.EVMODE={kind:null,slug:null,name:'',cfg:null,m:{},contacts:null};
  window.render=(function(o){return function(){if(M.kind){S.cfg=M.cfg;S.matches=M.m}const r=o.apply(this,arguments);try{banner()}catch(e){}return r}})(render);
  window.saveCfg=(function(o){return function(c){if(M.kind==='past'){toast('Past events are read-only');return}if(M.kind==='draft'){M.cfg=c}return o.apply(this,arguments)}})(saveCfg);
  const sc0=store.saveCfg.bind(store);store.saveCfg=async function(c,code){if(M.kind==='past')return;if(M.kind==='draft'){const ok=await rpc('draft_save',{p_code:adminCode(),p_slug:M.slug,p_data:c});if(ok!==true)toast('Draft not saved. Check your connection.');return}return sc0(c,code)};
  const sm0=store.saveMatch.bind(store);store.saveMatch=function(id,m){if(M.kind)return Promise.resolve();return sm0(id,m)};
  if(store.getContacts){const g0=store.getContacts.bind(store);store.getContacts=async function(code){if(M.kind==='draft')return M.contacts||{};if(M.kind==='past')return{};return g0(code)}}
  if(store.saveContacts){const s0=store.saveContacts.bind(store);store.saveContacts=async function(code,data){if(M.kind==='past')return;if(M.kind==='draft'){M.contacts=data;const ok=await rpc('draft_contacts_save',{p_code:adminCode(),p_slug:M.slug,p_data:data});if(ok!==true)throw new Error('Draft contacts not saved');return}return s0(code,data)}}
  window.editMatch=(function(o){return function(id){if(M.kind){toast(M.kind==='past'?'Past events are read-only':'Preview only: scores aren’t saved in a draft');return}return o.apply(this,arguments)}})(editMatch);
  // a past event is public view for everyone, whoever is signed in on this phone
  window.role=(function(o){return function(){return M.kind==='past'?'public':o.apply(this,arguments)}})(role);
  window.viewAs=(function(o){return function(){return M.kind==='past'?'public':o.apply(this,arguments)}})(viewAs);
  ['superView','isSuper'].forEach(k=>{if(typeof window[k]==='function')window[k]=(function(o){return function(){return M.kind==='past'?false:o.apply(this,arguments)}})(window[k])});
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);if(M.kind==='past')['vsw','mebtn','admbtn'].forEach(i=>{const x=document.getElementById(i);if(x)x.style.display='none'});return r}})(renderNav);
  function banner(){const ap=document.getElementById('app');if(!ap)return;let b=document.getElementById('evban');if(!M.kind){if(b)b.remove();return}
    const html=M.kind==='past'?`<span class="sp">📁 <b>${esc(String(M.name).split(' · ')[0])}</b> · final results</span><button data-act="evexit">‹ Home</button>`
      :`<span class="sp">👁 <b>Preview:</b> ${esc(M.name)} · hidden draft, only you see this</span><button data-act="evexit">Exit</button>`;
    if(!b){b=document.createElement('div');b.id='evban';ap.parentNode.insertBefore(b,ap)}b.className='evban '+M.kind;if(b.dataset.h!==html){b.innerHTML=html;b.dataset.h=html}}
  async function openPast(slug,team){let d;
    if(slug==='latest'){for(let i=0;i<20&&!(S.cfg&&Object.keys(S.matches||{}).length);i++)await new Promise(r=>setTimeout(r,250));if(M.kind||!evOver()){if(!M.kind)toast('This event is still going. Results are on the home page.');return false}d={name:C().name,config:clone(S.cfg),matches:clone(S.matches||{})}}
    else d=await rpc('archive_get',{p_slug:slug});if(!d||!d.config){toast('Couldn’t open that event. Try again.');return false}
    Object.assign(M,{kind:'past',slug,name:d.name,cfg:d.config,m:d.matches||{},contacts:null});S.div=null;S.sel=null;S.pool=null;S.rnd=null;S.view=team?'team':'home';if(team)S.team=team;
    try{history.replaceState(null,'','?past='+encodeURIComponent(slug)+(team?'&team='+encodeURIComponent(team):''))}catch(e){}bump();renderNav();render();window.scrollTo(0,0);return true}
  async function openDraft(slug){const d=await rpc('draft_get',{p_code:adminCode(),p_slug:slug});if(!d||!d.config){toast('Couldn’t open that draft.');sss('p1440draft',null);return}
    Object.assign(M,{kind:'draft',slug,name:d.config.name||slug,cfg:d.config,m:{},contacts:d.contacts||{}});sss('p1440draft',slug);S.div=null;S.view='home';S.contacts=undefined;bump();renderNav();render();window.scrollTo(0,0);toast('👁 Previewing '+M.name)}
  A.evexit=()=>{sss('p1440draft',null);location.href=location.pathname};
  A.evpast=d=>openPast(d.s,d.t||null);
  // home title comes from the event (title / subtitle in the event's settings; Winter Championships keeps its original title)
  const t0=window.evTitle;window.evTitle=function(){const c=C()||{};const nm=String(c.name||'');if(!c.title&&/Winter Championships/.test(nm)&&typeof t0==='function')return t0.apply(this,arguments);
    const title=c.title||nm.split(' · ')[0]||'p1440 Live';let sub=c.subtitle||'';if(!sub){const place=nm.split(' · ')[1]||'';let ds='';try{const d=new Date(String(c.eventDate)+'T12:00:00');if(!isNaN(d)){const n=Math.max(1,(days()||[]).length);const e=new Date(d.getTime()+(n-1)*864e5);const mo=x=>x.toLocaleDateString('en-US',{month:'long'});ds=mo(d)+' '+d.getDate()+(n>1?'–'+(mo(e)!==mo(d)?mo(e)+' ':'')+e.getDate():'')+', '+e.getFullYear()}}catch(e){}sub=[place,ds].filter(Boolean).join(' – ')}
    return`<div class="evh"><h1>${esc(title)}</h1>${sub?`<div class="evsub">${esc(sub)}</div>`:''}</div>`};
  // ---------- home: next event, coming up, past events ----------
  {const st=document.createElement('style');st.textContent='.upl .r{align-items:center}.upl .r>div:nth-child(2){flex:1;min-width:0}.upreg{flex:none;background:#0d5c6e;color:#fff!important;text-decoration:none;font-weight:800;font-size:13.5px;border-radius:99px;padding:9px 13px;white-space:nowrap}.upfull{display:inline-block;flex:none;background:#fde8e6;color:#b42318;font-weight:800;font-size:13px;border-radius:99px;padding:6px 12px;white-space:nowrap}';document.head.appendChild(st)}
  let UP=null,AR=null;async function loadLists(){const[u,a]=await Promise.all([rpc('upcoming_list'),rpc('archives_list')]);UP=Array.isArray(u)?u:[];AR=Array.isArray(a)?a:[];if(S.view==='home'||S.view==='past')render()}
  const evOver=()=>{try{const n=days().length||1;return now()>dayStart(n)+24*3600e3}catch(e){return false}};
  const curName=()=>String(C().name||'').split(' · ')[0];
  function upNext(){return(UP||[]).filter(e=>!curName()||e.name.indexOf(curName())<0&&curName().indexOf(e.name)<0)}
  // Registration link box: a web link shows a Register button; the word FULL shows a "Full" tag instead
  const isFull=e=>/^\s*full\s*$/i.test(e.url||''),regUrl=e=>/^https?:\/\//i.test(e.url||'')?e.url:'';
  function nextCard(e){return`<div class="nxev"><div class="k">NEXT EVENT</div><div class="t">${esc(e.name)}</div><div class="s">${esc(e.dates||'')}${e.place?' · '+esc(e.place):''}</div>${isFull(e)?'<span class="upfull" style="margin-top:10px">This event is full</span>':regUrl(e)?`<a href="${esc(regUrl(e))}" target="_blank" rel="noopener" data-trk="Register next event">Register on VolleyballLife ›</a>`:''}</div>`}
  function upList(L,title){if(!L.length)return'';return`<div class="upl"><h3>${title}</h3><div class="card" style="padding:6px 12px">${L.map(e=>`<div class="r"><div class="d">${esc(e.dates||'')}</div><div><b>${esc(e.name)}</b><span class="sm mut">${esc(e.place||'')}</span></div>${isFull(e)?'<span class="upfull">Full</span>':regUrl(e)?`<a class="upreg" href="${esc(regUrl(e))}" target="_blank" rel="noopener" data-trk="Register: ${esc(e.name)}">Register ›</a>`:''}</div>`).join('')}</div></div>`}
  const niceDate=(iso,n)=>{try{const d=new Date(String(iso)+'T12:00:00');if(isNaN(d))return'';const e=new Date(d.getTime()+((n||1)-1)*864e5),mo=x=>x.toLocaleDateString('en-US',{month:'short'});return mo(d)+' '+d.getDate()+(n>1?'–'+(mo(e)!==mo(d)?mo(e)+' ':'')+e.getDate():'')+', '+e.getFullYear()}catch(e){return''}};
  // the event that just ended is listed here right away, even before it's archived
  function pastList(){const L=(AR||[]).map(a=>({s:a.slug,n:a.name,d:niceDate(a.date,1),iso:a.date}));if(!M.kind&&evOver()&&!L.some(a=>a.n===C().name&&a.iso===C().eventDate))L.unshift({s:'latest',n:C().name,d:niceDate(C().eventDate,days().length)});return L}
  function vPast(){let h=`<div class="mapbar"><button class="btn" data-act="go" data-v="home">‹ Back</button><h2>Past events</h2></div>`;if(!AR)return h+'<div class="sm mut">Loading…</div>';
    const L=pastList();if(!L.length)return h+'<div class="card empty">No past events yet.</div>';return h+L.map(a=>{const[n,pl]=String(a.n||'').split(' · ');return`<button class="cmhome" data-act="evpast" data-s="${esc(a.s)}"><span class="i">🏐</span><span class="sp"><div class="t">${esc(n)}</div><div class="s">${esc([a.d,pl].filter(Boolean).join(' · '))}<br>Scores, brackets, Player IDs and video links</div></span><span class="mut" style="font-size:22px">›</span></button>`}).join('')}
  window.vHome=(function(o){return function(){if(S.view==='past'){if(AR===null)loadLists();return vPast()}let h=o.apply(this,arguments);if(S.view!=='home'||(S.div!=null&&divs().includes(S.div)))return h;
    if(M.kind==='past')return h.replace(/<button class="cmhome"[^>]*data-v="(?:map|live)"[\s\S]*?<\/button>/g,'').replace('Or choose a division','Results by division');
    if(M.kind)return h;if(UP===null){UP=[];loadLists()}
    const L=upNext(),over=evOver(),past=pastList().length?'<button class="pastlink" data-act="go" data-v="past">Past events</button>':'';
    if(over&&!isAdmin()){const ads=['ad1','ad2'].map(k=>{try{return adCard(k)||''}catch(e){return''}}).join('');return(L.length?nextCard(L[0])+upList(L.slice(1),'Also coming up'):`<div class="nxev"><div class="k">P1440 LIVE</div><div class="t">See you at the next event</div><div class="s">New dates will show here soon.</div></div>`)+ads+past}
    if(L.length){if(over){const card=nextCard(L[0])+upList(L.slice(1),'Also coming up');const e0=h.indexOf('<div class="evh">'),i=e0<0?-1:h.indexOf('</div></div>',e0);h=i<0?card+h:h.slice(0,i+12)+card+h.slice(i+12)}else h+=upList(L,'Coming up')}
    return h+past}})(vHome);
  // ---------- past events: 🎥 buttons say where they go (Instagram, YouTube…) and also show on finished match pages ----------
  const site=u=>{const h=String(u||'').toLowerCase();return/instagram/.test(h)?'Instagram':/tiktok/.test(h)?'TikTok':/youtu/.test(h)?'YouTube':/facebook|fb\./.test(h)?'Facebook':/twitch/.test(h)?'Twitch':'Video'};
  const relabel=h=>h.replace(/(<a\b[^>]*href="([^"]*)"[^>]*>)\s*🎥 Watch live\s*(<\/a>)/g,(x,p,u,e)=>p+'🎥 '+site(u)+e);
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);return M.kind==='past'?relabel(h):h}})(vTeam);
  window.vScore=(function(o){return function(){const h=o.apply(this,arguments);if(M.kind!=='past')return h;const mi=S.sel&&findMatch(S.sel);if(!mi)return h;
    const rows=[mi.a,mi.b].filter(Boolean).map(id=>pinfo(id).map((p,i)=>p&&p.stream&&okStream(p.stream)?`<div class="kv" style="align-items:center"><span>${esc(pnames(id)[i]||'')}</span><a class="btn" href="${esc(p.stream)}" target="_blank" rel="noopener nofollow" data-trk="Past video">🎥 ${site(p.stream)}</a></div>`:'').join('')).join('');
    return rows?h+`<div class="card"><h2>Player video</h2>${rows}<div class="legend">Opens the player’s own page. A video shows there only if they saved it.</div></div>`:h}})(vScore);
  // ---------- Setup → 📅 Events (super admin) ----------
  const EV={drafts:null,arch:null,up:null,busy:false};
  async function loadEV(){const[d,a,u]=await Promise.all([rpc('draft_list',{p_code:adminCode()}),rpc('archives_list'),rpc('upcoming_list')]);EV.drafts=d||[];EV.arch=a||[];EV.up=(u||[]).map(x=>({...x}));if(S.view==='setup')render()}
  const slugify=s=>String(s||'').toLowerCase().replace(/futures tour|rise|[0-9]x:?/g,' ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
  const archSlug=()=>{const y=String(C().eventDate||'').slice(0,4);return(slugify(curName())||'event')+(y?'-'+y:'')};
  window.vSetup=(function(o){return function(){const h=o.apply(this,arguments);if(!superView()||M.kind==='past')return h;if(EV.drafts===null){EV.drafts=[];loadEV()}
    const inDraft=M.kind==='draft';let c=`<div class="card evx"><h2>📅 Events</h2>`;
    if(inDraft)c+=`<div class="sm" style="background:#f1eafc;border-radius:10px;padding:8px 10px;margin-bottom:8px">You’re editing the hidden draft <b>${esc(M.name)}</b>. Changes here save to the draft only.</div>`;
    c+=`<div class="sm mut">Live now: <b>${esc(inDraft?'(preview)':C().name||'')}</b></div>`;
    c+=`<h3>Next event (hidden until you Go live)</h3>`;
    c+=(EV.drafts||[]).map(d=>`<div class="it"><b>${esc(d.name||d.slug)}</b><div class="sm mut">${esc(d.date||'no date yet')} · ${d.teams} teams</div><div class="btns" style="margin-top:6px"><button class="btn" data-act="evprev" data-s="${esc(d.slug)}">👁 Preview & edit</button><button class="btn pri" data-act="evlive" data-s="${esc(d.slug)}" data-n="${esc(d.name||d.slug)}">🚀 Go live</button><button class="btn" data-act="evdel" data-s="${esc(d.slug)}">Delete</button></div></div>`).join('')||'<div class="sm mut">No draft yet.</div>';
    if(!inDraft)c+=`<div class="row2" style="margin-top:8px"><input type="text" id="evnn" placeholder="New event name, e.g. Futures Tour 2X: Arizona"><input type="text" id="evnd" placeholder="First day (YYYY-MM-DD)"></div><div class="btns"><button class="btn" data-act="evnew">+ Start a draft</button></div><div class="legend">Starts as a copy of this event’s setup (courts, format, times) with no teams. Load the new teams into it, then preview.</div>`;
    c+=`<h3>Coming up (shows on the home page)</h3>`+(EV.up||[]).map((e,i)=>`<div class="it"><input type="text" data-up="${i}" data-k="name" value="${esc(e.name||'')}" placeholder="Event name"><div class="row2"><input type="text" data-up="${i}" data-k="dates" value="${esc(e.dates||'')}" placeholder="Dates"><input type="text" data-up="${i}" data-k="place" value="${esc(e.place||'')}" placeholder="Place"></div><input type="text" data-up="${i}" data-k="url" value="${esc(e.url||'')}" placeholder="Registration link, or type FULL"><button class="nb" data-act="evupdel" data-i="${i}" style="color:#b42318">Remove</button></div>`).join('')+`<div class="btns"><button class="btn" data-act="evupadd">+ Add event</button><button class="btn pri" data-act="evupsave">Save list</button></div>`;
    c+=`<h3>Past events</h3>`+((EV.arch||[]).map(a=>`<div class="it" style="display:flex;gap:8px;align-items:center"><span style="flex:1"><b>${esc(a.name)}</b><span class="sm mut"> · ${esc(a.date||'')}</span></span><button class="btn" data-act="evpast" data-s="${esc(a.slug)}">Open</button></div>`).join('')||'<div class="sm mut">None yet.</div>');
    if(!inDraft)c+=`<div class="btns" style="margin-top:8px"><button class="btn" data-act="evarch">📁 Archive this event now</button></div><div class="legend">Saves a read-only copy of ${esc(curName())} (every score and Player ID) to Past events. Go live does this for you too.</div>`;
    return c+'</div>'+h}})(vSetup);
  document.addEventListener('input',e=>{const t=e.target;if(!t||t.dataset.up==null||!EV.up)return;const r=EV.up[+t.dataset.up];if(r)r[t.dataset.k]=t.value});
  A.evupadd=()=>{EV.up=EV.up||[];EV.up.push({name:'',dates:'',place:'',url:'https://p1440.volleyballlife.com'});render()};
  A.evupdel=d=>{EV.up.splice(+d.i,1);render()};
  A.evupsave=async()=>{const ok=await rpc('upcoming_save',{p_code:adminCode(),p_list:EV.up||[]});if(ok===true){UP=null;toast('✓ Coming up list saved');loadEV()}else toast('Not saved. Super admin only.')};
  A.evprev=d=>openDraft(d.s);
  A.evdel=async d=>{if(!confirm('Delete this draft? This can’t be undone.'))return;await rpc('draft_delete',{p_code:adminCode(),p_slug:d.s});loadEV()};
  A.evnew=async()=>{const n=((document.getElementById('evnn')||{}).value||'').trim(),dt=((document.getElementById('evnd')||{}).value||'').trim();if(!n){toast('Enter the event name');return}if(dt&&!/^\d{4}-\d{2}-\d{2}$/.test(dt)){toast('First day as YYYY-MM-DD');return}
    const c=clone(C());delete c.notes;delete c.locks;delete c.adminHash;c.name=n;c.title=n;delete c.subtitle;if(dt)c.eventDate=dt;c.teams=[];(c.pools||[]).forEach(p=>{if(Array.isArray(p.teams))p.teams=[]});
    const slug=slugify(n)+(dt?'-'+dt.slice(0,4):'');const ok=await rpc('draft_save',{p_code:adminCode(),p_slug:slug,p_data:c});if(ok===true){toast('✓ Draft started: '+n);loadEV()}else toast('Not saved. Super admin only.')};
  A.evarch=async()=>{const s=archSlug();if(!confirm('Save a read-only copy of '+curName()+' to Past events now?'))return;const r=await rpc('archive_now',{p_code:adminCode(),p_slug:s});if(r&&r.ok){toast('📁 Archived ('+r.matches+' matches)');AR=null;loadEV();loadLists()}else toast('Not archived. Super admin only.')};
  A.evlive=async d=>{const cur=curName(),s=archSlug();
    const ans=prompt(`Go live with ${d.n}?\n\nThis will:\n• archive ${cur} to Past events (every score and Player ID)\n• switch p1440.live to ${d.n} for everyone\n• clear scores, team verifications and team contacts\n\nType LIVE to continue.`);if(String(ans||'').trim().toUpperCase()!=='LIVE')return;
    const r=await rpc('event_go_live',{p_code:adminCode(),p_slug:d.s,p_archive_slug:s});if(r&&r.ok){sss('p1440draft',null);alert('🚀 '+d.n+' is live. '+cur+' is in Past events.');location.href=location.pathname}else alert('Not done: '+((r&&r.err)||'no connection')+'. Nothing was changed.')};
  // ---------- coaches: saved athletes link to past results ----------
  window.vHome=(function(o){return function(){const h=o.apply(this,arguments);if(S.view!=='saved'||!AR||!AR.length)return h;
    return h.replace(/<div class="coev">([^<]*)<\/div>/g,(all,ev)=>{const a=AR.find(x=>ev.indexOf(x.name)===0);return a&&!ev.includes('this event')?`<div class="coev">${ev} · <button class="nb" data-act="evpast" data-s="${esc(a.slug)}" style="font-size:12px">Results ›</button></div>`:all})}})(vHome);
  // start: ?past=<slug> opens a past event; a super admin preview survives a refresh
  const q=new URLSearchParams(location.search);const ps=q.get('past');
  if(ps)openPast(ps,q.get('team'));else{const ds=ssg('p1440draft');if(ds){let n=0;const t=()=>{if(window.isSuper&&isSuper())openDraft(ds);else if(++n<40)setTimeout(t,250);else sss('p1440draft',null)};t()}}
  loadLists();
  try{bump();render()}catch(e){}}
 go()})();
