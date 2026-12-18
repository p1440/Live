// ===== Dec 17: p1440 APP (community v1; called "Community" in early notes) =====
//  Registered parents and p1440 staff only (coaches removed Dec 17). Opens full-screen with its own top bar and a "p1440 Live ↗" link.
//  Sign in with email + last 4 digits of the phone on file (VBL registration or the phone they gave when asking to join).
//  Players' own emails can't sign in.
//  Landing: a short welcome, then a dropdown whose first (default) choice is the 💬 General board for all parents (partners, carpools, questions),
//  followed by the events (Tavares + upcoming). Per event: 📣 Memos (Tour Director; the Live event's memos also show as a banner to everyone), 🍽 Eat, 🏨 Stay, 🌴 Visit.
//  Admin: Members tab (approve requests, add/approve someone by hand, decline/block), reports, post memos, hide/pin.
//  📊 Insights tab (admin): opens per event, views per page (event + topic), time on each page, link taps, posts, likes. Totals only.
(function(){
  if(window.OV)return;
  const SB=window.SB2||(window.supabase&&typeof SUPABASE_URL!=='undefined'?supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false}}):null);
  if(!SB)return;
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const EV=()=>(C()&&C().commEvent)||'winter-2026';
  const EVENTS=()=>(C()&&C().commEvents)||[
    {id:'winter-2026',name:'Futures Tour: Winter Championships',where:'Tavares, FL',when:'December 29–30, 2026'},
    {id:'az-2x-2027',name:'Futures Tour 2X: Arizona',where:'Arizona Athletic Grounds',when:'January 16–17, 2027'},
    {id:'hermosa-rise-2027',name:'Futures Tour Rise 2X: Hermosa CA',where:'Hermosa Beach, CA',when:'January 23–24, 2027'},
    {id:'spring-2027',name:'Futures Tour 3X: Spring Championships 🏆',where:'Gulf Shores, AL',when:'February 27–28, 2027'}];
  const evOK=id=>id==='general'||EVENTS().some(e=>e.id===id);
  const CM=window.CM={ev:evOK(lsg('p1440cev'))?lsg('p1440cev'):'general',pm:[],tok:lsg('p1440ctok'),me:null,posts:null,memos:[],tab:'memo',topic:'',form:null,f:{},busy:false,adm:null,mq:'',req:false,err:''};
  const SEC={memo:['📣','Memos'],eat:['🍽','Eat'],stay:['🏨','Stay'],visit:['🌴','Visit']};
  const PH={general:'Title (e.g. 16U player looking for a partner for Arizona)',memo:'Headline (e.g. Weather delay: courts reopen 9:30)',eat:'Restaurant name',stay:'Hotel or rental',visit:'Place to visit',coach:'Tip title'};
  const TOPICS=['Skills','Nutrition','Mental','Recovery','Other'];
  async function rpc(fn,args){try{const r=await SB.rpc(fn,args);if(r.error)return{err:'net'};return r.data||{}}catch(e){return{err:'net'}}}
  const val=id=>CM.f[id]!=null?CM.f[id]:'';
  const inp=(id,ph,type,extra)=>`<input type="${type||'text'}" id="${id}" data-cf="1" placeholder="${esc(ph)}" value="${esc(val(id))}" ${extra||''}>`;
  const ago=t=>{const d=new Date(t);const s=(now()-d.getTime())/1000;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';
    return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})};
  const ERR={unknown:'That email isn’t on the list yet. Ask to join below.',player:'This email is on the registration as the player’s own email, so it can’t sign in. If it’s actually a parent’s email, ask the Tour Director to approve it.',pending:'Your request is waiting for the Tour Director to approve it.',
    denied:'This email can’t sign in. Contact the Tour Director.',nomatch:'Those 4 digits don’t match the phone we have for this email.',nophone:'We don’t have a phone for this email yet. Ask to join below with your phone number.',
    locked:'Too many tries from this phone. Wait 15 minutes.',net:'No connection — try again.',email:'Check the email address.',name:'Enter your first and last name.',phone:'Enter a 10-digit phone number.',
    exists:'You’re already on the list. Sign in above.',title:'Add a title.',url:'Links must start with https://',role:'Only coaches and staff can post here.',slow:'You’ve posted a lot this hour. Try again later.',login:'Please sign in again.'};

  // ---------- styles ----------
  const st=document.createElement('style');st.textContent=
   '.cmh h1{font-size:21px;line-height:1.2;margin:2px 0 3px;letter-spacing:-.3px}.cmh .sub{color:var(--mut);font-size:13px}'+
   '.cmtabs{display:flex;gap:6px;overflow-x:auto;margin:12px 0 10px;padding-bottom:2px}.cmtabs button{flex:none;border:1px solid var(--line);background:#fff;border-radius:99px;padding:7px 12px;font-weight:700;font-size:13px;color:var(--ink)}.cmtabs button.on{background:var(--deep);border-color:var(--deep);color:#fff}.cmtabs .cnt{background:#d14343;color:#fff;border-radius:99px;font-size:11px;padding:1px 6px;margin-left:5px}'+
   '.cpost{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px}.cpost.pin{border-color:#f5b335;background:#fffaf0}.cpost.hid{opacity:.55;border-style:dashed}'+
   '.cpost .ct{font-weight:800;font-size:16px;line-height:1.3;color:var(--ink);word-break:break-word}.cpost .ct a{color:var(--deep)}.cpost .cb{font-size:14px;line-height:1.45;margin-top:4px;white-space:pre-wrap;word-break:break-word}'+
   '.cpost .cm{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:12px;color:var(--mut);flex-wrap:wrap}.cpost .cm .sp{flex:1}'+
   '.clike{border:1px solid var(--line);background:#fff;border-radius:99px;padding:4px 10px;font-weight:700;font-size:13px}.clike.on{background:#e3f6f7;border-color:var(--teal);color:var(--deep)}'+
   '.clink{border:0;background:none;color:var(--mut);font-size:12px;text-decoration:underline;padding:2px}'+
   '.ctopic{display:inline-block;background:#e3f6f7;color:var(--deep);border-radius:99px;font-size:11px;font-weight:700;padding:2px 8px;margin-right:6px}'+
   '.cform input,.cform textarea,.cform select{margin-top:8px}.cform textarea{min-height:70px}.cform label{font-size:12px;color:var(--mut);display:block;margin-top:10px}'+
   '.cmem{border-top:1px solid var(--line);padding:9px 0;font-size:13.5px}.cmem:first-child{border-top:0}.cmem .em{color:var(--mut);font-size:12px;word-break:break-all}'+
   '.cstat{font-size:11px;font-weight:800;border-radius:99px;padding:2px 8px;text-transform:uppercase}.cstat.approved{background:#e2f6ea;color:#1f9d55}.cstat.pending{background:#fff1d6;color:#c97a00}.cstat.declined,.cstat.blocked{background:#fdecec;color:#b42318}'+
   '#cmban{display:flex;gap:10px;align-items:flex-start;background:#0e5a73;color:#fff;border-radius:12px;padding:10px 12px;margin:0 0 12px;cursor:pointer}#cmban .t{font-weight:800}#cmban .s{font-size:13px;opacity:.9;margin-top:2px}#cmban .x{border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:8px;padding:2px 9px;font-size:16px;line-height:1.4}'+
   '.cmhome{display:flex;align-items:center;gap:12px;border:1px solid var(--line);background:#fff;border-radius:16px;padding:14px;margin:0 0 12px;width:100%;text-align:left;color:var(--ink)}.cmhome .i{font-size:28px}.cmhome .t{font-weight:800;font-size:16px}.cmhome .s{font-size:12.5px;color:var(--mut);margin-top:2px}'+
   'body.appmode>header{display:none}.apbar{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:10px;background:#0e5a73;color:#fff;margin:-14px -14px 12px;padding:12px 14px}.apbar .an{font-weight:900;font-size:19px;letter-spacing:-.3px}.apbar .sp{flex:1}.apbar .al{border:1.5px solid rgba(255,255,255,.55);background:transparent;color:#fff;border-radius:99px;padding:6px 12px;font-weight:800;font-size:13px;white-space:nowrap}'+
   '.cmev{width:100%;font-size:16px;font-weight:800;color:var(--ink);border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff;margin:2px 0 6px}.cmev:focus{outline:2px solid var(--teal)}'+
   '.cmwel{font-size:15px;line-height:1.45;color:var(--ink);margin:2px 0 10px}.cmwel b{font-size:20px;display:block;letter-spacing:-.3px;margin-bottom:3px}'+
   '.cmevl{display:block;font-size:12px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.4px;margin:0 0 4px}'+
   '.cmst{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.cmst div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.cmst b{display:block;font-size:22px;color:var(--ink)}.cmst span{font-size:12px;color:var(--mut)}'+
   '.cmtb{width:100%;border-collapse:collapse;font-size:13.5px}.cmtb th{text-align:right;font-size:11px;color:var(--mut);font-weight:800;text-transform:uppercase;padding:4px 4px}.cmtb th:first-child,.cmtb td:first-child{text-align:left}.cmtb td{text-align:right;padding:7px 4px;border-top:1px solid var(--line)}.cmtb tr.sec td{background:#f6f8f9;font-weight:800}'+
   'nav.navq .nqw{display:flex;gap:8px;align-items:center}nav.navq .nqw input{flex:1}';
  document.head.appendChild(st);

  // ---------- data ----------
  async function loadMe(){if(!CM.tok)return;const r=await rpc('comm_me',{p_token:CM.tok});if(r.err==='net')return;if(r.ok){CM.me=r.me}else{CM.tok=null;CM.me=null;lss('p1440ctok',null)}}
  async function loadFeed(){if(isAdmin()&&!CM.me){const r=await rpc('comm_admin_feed',{p_code:adminCode(),p_event:CM.ev});if(r.ok)CM.posts=r.posts;return}
    if(!CM.tok)return;const r=await rpc('comm_feed',{p_token:CM.tok,p_event:CM.ev});if(r.ok){CM.posts=r.posts;CM.me=r.me}else if(r.err==='login'){CM.tok=null;CM.me=null;lss('p1440ctok',null)}}
  async function loadMemos(){const r=await rpc('comm_memos',{p_event:EV()});if(Array.isArray(r)){const ch=JSON.stringify(r)!==JSON.stringify(CM.memos);CM.memos=r;if(ch)drawBanner()}}
  async function loadPM(){if(CM.tok||isAdmin()||CM.ev==='general')return;const r=await rpc('comm_memos',{p_event:CM.ev});if(Array.isArray(r))CM.pm=r}
  async function loadAdm(){if(!isAdmin())return;const r=await rpc('comm_admin',{p_code:adminCode()});if(r.ok)CM.adm=r}
  async function refresh(){if(S.view!=='comm')return;await Promise.all([loadFeed(),loadMemos(),loadPM(),CM.tab==='members'?loadAdm():null]);if(S.view==='comm')render()}
  window.commRefresh=refresh;

  // ---------- memo banner (everyone, every page) ----------
  function topMemo(){const dis=(lsg('p1440cdis')||'').split(',');return(CM.memos||[]).find(m=>!dis.includes(String(m.id))&&(m.pinned||now()-new Date(m.at).getTime()<36*3600e3))}
  function drawBanner(){const app=document.getElementById('app');if(!app||window.OV)return;const old=document.getElementById('cmban');const m=S.view==='comm'?null:topMemo();
    if(!m){if(old)old.remove();return}
    const h=`<div class="sp"><div class="t">📣 ${esc(m.title)}</div><div class="s">${m.body?esc(m.body.length>140?m.body.slice(0,140)+'…':m.body)+' · ':''}${esc(ago(m.at))}</div></div><button class="x" data-act="cmdis" data-id="${m.id}" aria-label="Dismiss">×</button>`;
    if(old&&old.dataset.id===String(m.id)&&old.parentElement===app)return;if(old)old.remove();
    const d=document.createElement('div');d.id='cmban';d.dataset.id=m.id;d.dataset.act='cmopen';d.innerHTML=h;app.insertBefore(d,app.firstChild)}

  // ---------- views ----------
  function postHTML(p){const adm=isAdmin(),staff=CM.me&&CM.me.role==='staff';const canMod=adm||staff;
    const title=p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)} ↗</a>`:esc(p.title);
    return`<div class="cpost${p.pinned?' pin':''}${p.hidden?' hid':''}"><div class="ct">${p.pinned?'📌 ':''}${p.section==='coach'&&p.topic?`<span class="ctopic">${esc(p.topic)}</span>`:''}${title}</div>${p.body?`<div class="cb">${esc(p.body)}</div>`:''}
      <div class="cm"><span>${esc(p.by)} · ${esc(ago(p.at))}</span>${p.hidden?'<span class="cstat blocked">Hidden</span>':''}${canMod&&p.reports?`<span class="cstat pending">${p.reports} report${p.reports>1?'s':''}</span>`:''}<span class="sp"></span>
      ${p.section!=='memo'&&CM.me?`<button class="clike${p.liked?' on':''}" data-act="cmlike" data-id="${p.id}">👍 ${p.likes||0}</button>`:p.section!=='memo'?`<span>👍 ${p.likes||0}</span>`:''}</div>
      <div class="cm" style="margin-top:4px">${CM.me&&!p.mine?`<button class="clink" data-act="cmreport" data-id="${p.id}">Report</button>`:''}${p.mine||canMod?`<button class="clink" data-act="cmdel" data-id="${p.id}">Delete</button>`:''}
      ${canMod?`<button class="clink" data-act="cmmod" data-id="${p.id}" data-a="${p.hidden?'show':'hide'}">${p.hidden?'Show':'Hide'}</button>`:''}${adm?`<button class="clink" data-act="cmmod" data-id="${p.id}" data-a="${p.pinned?'unpin':'pin'}">${p.pinned?'Unpin':'Pin to top'}</button>`:''}</div></div>`}
  function canPost(sec){if(isAdmin())return true;if(!CM.me)return false;const r=CM.me.role;if(sec==='memo')return r==='staff';if(sec==='coach')return false;return true}
  function formHTML(sec){return`<div class="card cform"><h2>${sec==='general'?'💬':SEC[sec][0]} New ${sec==='memo'?'memo':sec==='general'?'post':sec==='coach'?'coaching tip':'recommendation'}</h2>
    ${inp('cf_title',PH[sec],'text','maxlength="120"')}<textarea id="cf_body" data-cf="1" maxlength="1000" placeholder="${sec==='memo'?'Details families need to know':sec==='general'?'Details (optional)':sec==='coach'?'Why it helps (optional)':'What’s good, prices, tips (optional)'}">${esc(val('cf_body'))}</textarea>
    ${inp('cf_url',sec==='general'?'Link (optional)':sec==='coach'?'Link to video or article (https://…)':sec==='memo'?'Link (optional)':'Google Maps or website link (optional)','url')}
    ${sec==='coach'?`<select id="cf_topic" data-cf="1"><option value="">Topic…</option>${TOPICS.map(t=>`<option${val('cf_topic')===t?' selected':''}>${t}</option>`).join('')}</select>`:''}
    ${sec==='memo'&&isAdmin()?`<label><input type="checkbox" id="cf_pin" data-cf="1" ${val('cf_pin')?'checked':''} style="width:auto"> Pin to top (stays on the banner until unpinned)</label>`:''}
    <div class="btns"><button class="btn pri" data-act="cmsend" data-s="${sec}">${sec==='memo'?'Post memo':'Post'}</button><button class="btn" data-act="cmform" data-s="">Cancel</button></div>${CM.err?`<div class="warnline" style="margin-top:8px">${esc(CM.err)}</div>`:''}</div>`}
  function boardHTML(sec){sec=sec||CM.tab;let L=(CM.posts||[]).filter(p=>p.section===sec);
    if(sec==='coach'&&CM.topic)L=L.filter(p=>p.topic===CM.topic);
    if(['eat','stay','visit'].includes(sec))L=L.slice().sort((a,b)=>(b.pinned-a.pinned)||(b.likes-a.likes)||(new Date(b.at)-new Date(a.at)));
    let h='';
    if(sec==='coach')h+=`<div class="cmtabs" style="margin-top:0">${['',...TOPICS].map(t=>`<button class="${CM.topic===t?'on':''}" data-act="cmtopic" data-t="${t}">${t||'All topics'}</button>`).join('')}</div>`;
    if(canPost(sec))h+=CM.form===sec?formHTML(sec):`<button class="btn pri" data-act="cmform" data-s="${sec}" style="width:100%;margin-bottom:10px">＋ ${sec==='memo'?'Post a memo':sec==='general'?'New post':sec==='coach'?'Share a coaching tip':'Add a recommendation'}</button>`;
    if(CM.posts==null)return h+'<div class="mut sm">Loading…</div>';
    if(!L.length)h+=`<div class="card mut sm">${sec==='memo'?'No memos yet. Weather delays, road closures and schedule changes will show here.':sec==='general'?'Nothing here yet. Ask a question, look for a partner or offer a carpool.':sec==='coach'?'No coaching tips yet.':'Nothing here yet. Be the first to share a favorite spot.'}</div>`;
    return h+L.map(postHTML).join('')}
  function memosPublicHTML(){const L=CM.pm||[];if(!L.length)return'';return`<h2 style="margin:14px 2px 8px">📣 Memos from the Tour Director</h2>`+L.slice(0,5).map(m=>postHTML({...m,section:'memo'})).join('')}
  function loginHTML(){return`<div class="card cform"><h2>Sign in</h2><div class="sm mut">For registered parents. Use the email from your VBL registration.</div>
      ${inp('cf_email','Email','email','autocomplete="email" autocapitalize="off"')}<label>Last 4 digits of the phone on your registration</label>${inp('cf_last4','Last 4 digits','tel','inputmode="numeric" maxlength="4" style="margin-top:4px"')}
      <div class="btns"><button class="btn pri" data-act="cmlogin">Sign in</button></div>${CM.err&&!CM.req?`<div class="warnline" style="margin-top:8px">${esc(CM.err)}</div>`:''}</div>
    <div class="card cform">${CM.req?`<h2>Ask to join</h2><div class="sm mut">Parents whose phone matches a registration get in right away. Everyone else is approved by the Tour Director.</div>
      ${inp('cf_rfirst','First name')}${inp('cf_rlast','Last name')}${inp('cf_remail','Email','email','autocapitalize="off"')}${inp('cf_rphone','Mobile phone','tel','inputmode="tel"')}
      ${inp('cf_rplayers','Your player(s) or team name')}
      <div class="btns"><button class="btn pri" data-act="cmreq">Send request</button><button class="btn" data-act="cmreqtog">Cancel</button></div>${CM.err&&CM.req?`<div class="warnline" style="margin-top:8px">${esc(CM.err)}</div>`:''}`
      :`<div class="row"><div class="sp"><b>Not on the list?</b><div class="sm mut">For parents who registered with their player’s email.</div></div><button class="btn" data-act="cmreqtog">Ask to join</button></div>`}</div>`}
  function nameHTML(){return`<div class="card cform"><h2>Welcome! What’s your name?</h2><div class="sm mut">Shown on your posts as first name and last initial, e.g. “Jenny S. · Parent (18U)”.</div>
    ${inp('cf_first','First name')}${inp('cf_last','Last name')}<div class="btns"><button class="btn pri" data-act="cmname">Save</button></div>${CM.err?`<div class="warnline" style="margin-top:8px">${esc(CM.err)}</div>`:''}</div>`}
  function memRow(m){const tname2=ids=>(ids||[]).map(id=>tname(id)).filter(Boolean).join('; ');
    return`<div class="cmem"><div class="row"><div class="sp"><b>${esc(((m.first||'')+' '+(m.last||'')).trim()||'(no name yet)')}</b> <span class="sm mut">${esc(m.role)}</span></div><span class="cstat ${m.status}">${esc(m.status)}</span></div>
      <div class="em">${esc(m.email)}${m.last4?' · phone …'+esc(m.last4):' · no phone'}${m.players?' · '+esc(m.players):''}${m.teams&&m.teams.length?' · '+esc(tname2(m.teams)):''}</div>
      <div class="sm mut">${esc(m.source)}${m.login?' · last sign-in '+esc(ago(m.login)):' · never signed in'}</div>
      <div class="btns" style="margin-top:6px">${m.status!=='approved'?`<button class="btn pri" data-act="cmstat" data-id="${m.id}" data-s="approved">Approve</button>`:''}${m.status==='pending'?`<button class="btn warn" data-act="cmstat" data-id="${m.id}" data-s="declined">Decline</button>`:''}
      ${m.status==='approved'?`<button class="btn warn" data-act="cmstat" data-id="${m.id}" data-s="blocked">Remove access</button>`:''}<button class="btn" data-act="cmedit" data-id="${m.id}">Edit</button></div></div>`}
  function memListHTML(){const M=(CM.adm&&CM.adm.members)||[];const q=(CM.mq||'').toLowerCase().trim();
    const rest=M.filter(m=>m.status!=='pending'&&(!q||(m.email+' '+(m.first||'')+' '+(m.last||'')+' '+(m.players||'')).toLowerCase().includes(q)));
    return(rest.slice(0,60).map(memRow).join('')||'<div class="sm mut">No matches.</div>')+(rest.length>60?`<div class="sm mut">Showing 60 of ${rest.length}. Search to narrow.</div>`:'')}
  function membersHTML(){const a=CM.adm;if(!a)return'<div class="mut sm">Loading members…</div>';const M=a.members||[];const pend=M.filter(m=>m.status==='pending');
    const row=memRow;
    const teams=(C().teams||[]).slice().sort((x,y)=>(x.div||'').localeCompare(y.div||'')||x.name.localeCompare(y.name));
    let h=`<div class="card"><h2>Waiting for approval (${pend.length})</h2>${pend.length?pend.map(row).join(''):'<div class="sm mut">No requests right now.</div>'}</div>`;
    h+=`<div class="card cform"><h2>${val('cf_mid')?'Edit member':'Add &amp; approve someone'}</h2><div class="sm mut">For a parent or staff member you know. They sign in with this email and the last 4 digits of this phone.</div>
      ${inp('cf_mfirst','First name')}${inp('cf_mlast','Last name')}${inp('cf_memail','Email','email','autocapitalize="off"')}${inp('cf_mphone','Mobile phone','tel')}
      <select id="cf_mrole" data-cf="1">${['parent','staff'].map(r=>`<option value="${r}"${(val('cf_mrole')||'parent')===r?' selected':''}>${r==='staff'?'p1440 staff (can post memos, hide posts)':r[0].toUpperCase()+r.slice(1)}</option>`).join('')}</select>
      <select id="cf_mteam" data-cf="1"><option value="">Their player’s team (optional)…</option>${teams.map(t=>`<option value="${esc(t.id)}"${val('cf_mteam')===t.id?' selected':''}>${esc((t.div||'')+' · '+t.name)}</option>`).join('')}</select>
      ${inp('cf_mplayers','Player name(s) or note (optional)')}
      <div class="btns"><button class="btn pri" data-act="cmadd">${val('cf_mid')?'Save':'Add &amp; approve'}</button>${val('cf_mid')?'<button class="btn" data-act="cmeditx">Cancel</button>':''}</div>${CM.err?`<div class="warnline" style="margin-top:8px">${esc(CM.err)}</div>`:''}</div>`;
    if((a.reports||[]).length)h+=`<div class="card"><h2>Reported posts (${a.reports.length})</h2>${a.reports.map(r=>`<div class="cmem"><b>${esc(r.title)}</b> <span class="sm mut">by ${esc(r.by)}</span><div class="em">“${esc(r.reason||'no reason given')}” · ${esc(ago(r.at))}</div>
      <div class="btns" style="margin-top:6px"><button class="btn warn" data-act="cmmod" data-id="${r.post}" data-a="hide">Hide post</button><button class="btn" data-act="cmmod" data-id="${r.post}" data-a="dismiss">Keep it</button></div></div>`).join('')}</div>`;
    const appr=M.filter(m=>m.status==='approved');
    h+=`<div class="card"><h2>Members (${appr.length} approved${a.players?' · '+a.players+' player emails blocked':''})</h2><input type="search" id="cf_mq" data-cf="1" placeholder="Search name, email or player" value="${esc(CM.mq||'')}">
      <div id="cmmlist" style="margin-top:6px">${memListHTML()}</div></div>`;
    return h}
  // ---------- 📊 Insights (admin) ----------
  const RANGES=[['today','Today'],['event','Dec 29–30'],['all','All time']];
  const fmtS=s=>{s=Math.round(s||0);if(s<60)return s+'s';if(s<3600)return Math.floor(s/60)+'m '+(s%60)+'s';return Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m'};
  const evName=id=>id==='general'?'💬 General board':((EVENTS().find(e=>e.id===id)||{}).name||id);
  const TOPN={memo:'📣 Memos',eat:'🍽 Eat',stay:'🏨 Stay',visit:'🌴 Visit',board:'💬 Board','sign-in':'🔑 Sign-in screen'};
  async function loadStats(){const r=CM.sr||'all';const f=r==='today'?new Date(new Date().setHours(0,0,0,0)).toISOString():r==='event'?'2026-12-29T05:00:00Z':null;const t=r==='event'?'2026-12-31T05:00:00Z':null;
    const d=await rpc('comm_admin_stats',{p_code:adminCode(),p_from:f,p_to:t});if(d.ok)CM.st=d;else CM.st={err:1}}
  function insightsHTML(){const d=CM.st;let h=`<div class="cmtabs" style="margin-top:0">${RANGES.map(([k,l])=>`<button class="${(CM.sr||'all')===k?'on':''}" data-act="cmsr" data-r="${k}">${l}</button>`).join('')}<button data-act="cmsr" data-r="${CM.sr||'all'}">↻</button></div>`;
    if(!d)return h+'<div class="mut sm">Loading…</div>';if(d.err)return h+'<div class="warnline">Couldn’t load — unlock Admin again.</div>';
    const T=d.totals||{};const ppl=T.people||0;
    h+=`<div class="cmst"><div><b>${ppl}</b><span>People (${T.signed||0} signed in)</span></div><div><b>${T.opens||0}</b><span>App opens</span></div>
      <div><b>${fmtS(T.secs)}</b><span>Total time in the app</span></div><div><b>${fmtS(ppl?T.secs/ppl:0)}</b><span>Average per person</span></div>
      <div><b>${T.links||0}</b><span>Links tapped</span></div><div><b>${(T.posts||0)} · ${(T.likes||0)}</b><span>Posts · 👍 likes</span></div></div>`;
    const E=d.events||[];
    h+=`<div class="card"><h2>Clicks per event</h2>${E.length?`<table class="cmtb"><tr><th>Event</th><th>Opened</th><th>People</th><th>Time</th></tr>${E.map(r=>`<tr><td>${esc(evName(r.e))}</td><td>${r.picks}</td><td>${r.people}</td><td>${fmtS(r.secs)}</td></tr>`).join('')}</table>`:'<div class="sm mut">Nothing yet.</div>'}</div>`;
    const P=d.pages||[];const byE={};P.forEach(r=>{(byE[r.e]=byE[r.e]||[]).push(r)});
    h+=`<div class="card"><h2>Clicks &amp; minutes per page</h2>${P.length?`<table class="cmtb"><tr><th>Page</th><th>Views</th><th>People</th><th>Time</th><th>Avg</th><th>Links</th></tr>${Object.keys(byE).map(e=>`<tr class="sec"><td colspan="6">${esc(evName(e))}</td></tr>`+byE[e].map(r=>`<tr><td>${esc(TOPN[r.t]||r.t)}</td><td>${r.views}</td><td>${r.people}</td><td>${fmtS(r.secs)}</td><td>${r.views?fmtS(r.secs/r.views):'–'}</td><td>${r.links}</td></tr>`).join('')).join('')}</table>
      <div class="sm mut" style="margin-top:8px">Time counts only while the page is on screen and the phone is in use (pauses after 5 idle minutes). Admin views aren’t counted.</div>`:'<div class="sm mut">Nothing yet.</div>'}</div>`;
    const D=d.days||[];if(D.length>1)h+=`<div class="card"><h2>By day</h2><table class="cmtb"><tr><th>Day</th><th>People</th><th>Time</th></tr>${D.map(r=>`<tr><td>${esc(new Date(r.d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))}</td><td>${r.people}</td><td>${fmtS(r.secs)}</td></tr>`).join('')}</table></div>`;
    return h}
  function vComm(){const adm=isAdmin();const me=CM.me;const E=EVENTS();const gen=CM.ev==='general';const ev=gen?null:(E.find(e=>e.id===CM.ev)||E[0]);
    let h=`<div class="apbar"><span class="an">📱 p1440 APP</span><span class="sp"></span><button class="al" data-act="go" data-v="home">p1440 Live ↗</button></div><div class="cmh">
      <div class="cmwel"><b>Welcome, p1440 parents</b>Select your event for Tour Director memos and where to eat, stay &amp; visit — or stay on the General board to connect with other parents.</div>
      <label class="cmevl" for="cmev">Your event</label>
      <select id="cmev" class="cmev"><option value="general"${gen?' selected':''}>💬 General board · all parents</option>${E.map(e=>`<option value="${esc(e.id)}"${ev&&e.id===ev.id?' selected':''}>${esc(e.name)}</option>`).join('')}</select>
      <div class="sub">${gen?'Partners, carpools, questions · for registered parents':esc([ev.where,ev.when].filter(Boolean).join(' · '))+' · for registered parents'}</div>`;
    if(me)h+=`<div class="sm" style="margin-top:6px">Signed in as <b>${esc(me.label)}</b> · <button class="clink" data-act="cmout">Sign out</button></div>`;
    else if(adm)h+=`<div class="sm" style="margin-top:6px">Admin view · posts you make are signed <b>p1440 Tour Director</b></div>`;
    h+='</div>';
    if(!me&&!adm)return h+(gen?'':memosPublicHTML())+loginHTML();
    if(me&&me.needName)return h+nameHTML();
    const pend=adm&&CM.adm?(CM.adm.members||[]).filter(m=>m.status==='pending').length:0;
    const memTab=adm?`<button class="${CM.tab==='members'?'on':''}" data-act="cmtab" data-t="members">👥 Members${pend?`<span class="cnt">${pend}</span>`:''}</button><button class="${CM.tab==='insights'?'on':''}" data-act="cmtab" data-t="insights">📊 Insights</button>`:'';
    const admView=()=>CM.tab==='members'?membersHTML():insightsHTML();
    if(gen){if(adm)h+=`<div class="cmtabs"><button class="${CM.tab!=='members'&&CM.tab!=='insights'?'on':''}" data-act="cmtab" data-t="memo">💬 Board</button>${memTab}</div>`;else h+='<div style="height:12px"></div>';
      return h+(adm&&(CM.tab==='members'||CM.tab==='insights')?admView():boardHTML('general'))}
    h+=`<div class="cmtabs">${Object.keys(SEC).map(k=>`<button class="${CM.tab===k?'on':''}" data-act="cmtab" data-t="${k}">${SEC[k][0]} ${SEC[k][1]}</button>`).join('')}${memTab}</div>`;
    return h+(adm&&(CM.tab==='members'||CM.tab==='insights')?admView():boardHTML())}
  window.vComm=vComm;
  window.vHome=(function(o){return function(){if(S.view==='comm')return vComm();let h=o.apply(this,arguments);
    if(S.div!=null&&divs().includes(S.div))return h;
    h=h.replace(/<div class="hero"><div class="sm mut b">[^<]*<\/div>/,'<div class="hero">'); // Dec 17: drop the small event-name line above "Find your athlete"
    const card=`<button class="cmhome" data-act="go" data-v="comm"><span class="i">📱</span><span class="sp"><div class="t">p1440 APP</div><div class="s">For parents: connect with other parents · event memos · where to eat, stay &amp; visit</div></span><span class="mut" style="font-size:22px">›</span></button>`;
    const i=h.indexOf('<div class="hero">');return i<0?card+h:h.slice(0,i)+card+h.slice(i)}})(vHome);

  // ---------- nav ----------
  if(!VIEWS.some(v=>v[0]==='comm'))VIEWS.splice(1,0,['comm','p1440 APP']);
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);
    const tb=document.querySelector('#nav button[data-v="comm"]');const np=isAdmin()&&CM.adm?(CM.adm.members||[]).filter(m=>m.status==='pending').length:0;
    if(tb&&np&&!tb.querySelector('.cnt'))tb.insertAdjacentHTML('beforeend',`<span class="cnt">${np}</span>`);
    return r}})(renderNav);
  window.render=(function(o){return function(){const r=o.apply(this,arguments);try{document.body.classList.toggle('appmode',S.view==='comm');drawBanner();tpage()}catch(e){}return r}})(render);

  // ---------- insights tracking: totals only, sent in small batches; kept on the phone until sent ----------
  const TQ=(()=>{try{return JSON.parse(localStorage.getItem('p1440cq'))||[]}catch(e){return[]}})();
  const tsave=()=>lss('p1440cq',JSON.stringify(TQ.slice(-300)));
  function tpush(k,e,t,s){if(isAdmin())return;const x={k};if(e)x.e=e;if(t)x.t=t;if(s)x.s=s;TQ.push(x);if(TQ.length>300)TQ.splice(0,TQ.length-300);tsave()}
  let tbusy=false,curK=null,since=Date.now(),lastAct=Date.now();const acc={};
  const pkey=()=>{if(S.view!=='comm'||isAdmin())return null;if(!CM.me||CM.me.needName)return[CM.ev,'sign-in'];return[CM.ev,CM.ev==='general'?'board':CM.tab]};
  function accrue(force){const n=Date.now();const s=Math.min(Math.round((n-since)/1000),60);since=n;
    if(!curK||s<=0)return;if(!force&&document.visibilityState==='hidden')return;if(n-lastAct>5*60e3)return;
    const k=curK[0]+'|'+curK[1];acc[k]=(acc[k]||0)+s}
  function tpage(){const k=pkey();if(k&&curK&&k[0]===curK[0]&&k[1]===curK[1])return;if(!k&&!curK)return;
    accrue();if(k){if(!curK)tpush('open');if(!curK||curK[0]!==k[0])tpush('event',k[0]);tpush('topic',k[0],k[1])}curK=k;since=Date.now()}
  async function tflush(){Object.keys(acc).forEach(k=>{const[e,t]=k.split('|');tpush('time',e,t,acc[k]);delete acc[k]});
    if(tbusy||!TQ.length)return;tbusy=true;const batch=TQ.slice(0,40);
    try{const r=await SB.rpc('comm_track',{p_visitor:visitorId(),p_token:CM.tok||null,p_items:batch});if(!r.error){TQ.splice(0,batch.length);tsave()}}catch(e){}tbusy=false}
  ['pointerdown','keydown','scroll','touchstart'].forEach(n=>addEventListener(n,()=>{lastAct=Date.now()},{passive:true,capture:true}));
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.cpost .ct a');if(a&&curK)tpush('link',curK[0],curK[1])},true);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){accrue(true);tflush()}else{since=Date.now();lastAct=Date.now()}});
  addEventListener('pagehide',()=>{accrue(true);tflush()});
  setInterval(()=>{accrue();tflush()},30000);setTimeout(tflush,4000);

  // ---------- form fields survive re-renders ----------
  document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.cf)return;if(t.id==='cf_mq'){CM.mq=t.value;const l=document.getElementById('cmmlist');if(l)l.innerHTML=memListHTML();return}
    CM.f[t.id]=t.type==='checkbox'?(t.checked?'1':''):t.value});
  document.addEventListener('change',e=>{const t=e.target;if(t.id==='cmev'){t.blur();CM.ev=t.value;lss('p1440cev',t.value);CM.posts=null;CM.pm=[];CM.form=null;CM.err='';CM.tab='memo';render();refresh();return}
    if(t.dataset&&t.dataset.cf)CM.f[t.id]=t.type==='checkbox'?(t.checked?'1':''):t.value});
  const clr=(...ids)=>ids.forEach(i=>delete CM.f[i]);
  const done=(msg)=>{CM.err='';if(msg)toast(msg);render()};
  const fail=(e)=>{CM.err=ERR[e]||'Something went wrong — try again.';render()};

  // ---------- actions ----------
  Object.assign(A,{
    cmopen:()=>{CM.ev=EV();CM.tab='memo';CM.posts=null;lss('p1440cev',CM.ev);A.go({v:'comm'})},
    cmdis:d=>{const L=(lsg('p1440cdis')||'').split(',').filter(Boolean);L.push(d.id);lss('p1440cdis',L.slice(-50).join(','));const b=document.getElementById('cmban');if(b)b.remove()},
    cmtab:d=>{CM.tab=d.t;CM.form=null;CM.err='';render();if(d.t==='members')loadAdm().then(render);if(d.t==='insights')loadStats().then(render)},
    cmsr:d=>{CM.sr=d.r;CM.st=null;render();loadStats().then(render)},
    cmtopic:d=>{CM.topic=d.t;render()},
    cmform:d=>{CM.form=d.s||null;CM.err='';if(!d.s)clr('cf_title','cf_body','cf_url','cf_topic','cf_pin');render();if(d.s)setTimeout(()=>{const i=document.getElementById('cf_title');if(i)i.focus()},50)},
    cmreqtog:()=>{CM.req=!CM.req;CM.err='';render()},
    cmlogin:async()=>{const e=val('cf_email').trim(),l=val('cf_last4').replace(/\D/g,'');if(!e||l.length!==4){fail(!e?'email':'nomatch');return}
      const r=await rpc('comm_login',{p_email:e,p_last4:l});if(!r.ok){fail(r.err);return}
      CM.tok=r.token;lss('p1440ctok',r.token);CM.me=r.me;clr('cf_last4');CM.err='';await loadFeed();done('Welcome to the p1440 APP')},
    cmreq:async()=>{const a={p_email:val('cf_remail').trim(),p_first:val('cf_rfirst').trim(),p_last:val('cf_rlast').trim(),p_phone:val('cf_rphone'),p_role:'parent',p_players:val('cf_rplayers')};
      const r=await rpc('comm_request',a);if(!r.ok){fail(r.err);return}
      if(r.status==='approved'){const ph=a.p_phone.replace(/\D/g,'');const l=await rpc('comm_login',{p_email:a.p_email,p_last4:ph.slice(-4)});
        if(l.ok){CM.tok=l.token;lss('p1440ctok',l.token);CM.me=l.me;CM.req=false;clr('cf_remail','cf_rfirst','cf_rlast','cf_rphone','cf_rplayers');await loadFeed();done('You’re in — welcome!');return}}
      CM.req=false;clr('cf_rphone');CM.f.cf_email=a.p_email;CM.err='';render();toast('Request sent. You’ll be able to sign in once the Tour Director approves it.')},
    cmname:async()=>{const r=await rpc('comm_set_name',{p_token:CM.tok,p_first:val('cf_first').trim(),p_last:val('cf_last').trim()});if(!r.ok){fail(r.err);return}CM.me=r.me;await loadFeed();done('Saved')},
    cmout:async()=>{if(CM.tok)rpc('comm_logout',{p_token:CM.tok});CM.tok=null;CM.me=null;CM.posts=null;lss('p1440ctok',null);done('Signed out')},
    cmsend:async d=>{if(CM.busy)return;CM.busy=true;try{const sec=d.s;const a={p_event:CM.ev,p_section:sec,p_title:val('cf_title'),p_body:val('cf_body'),p_url:val('cf_url'),p_topic:val('cf_topic')||null};
      const r=isAdmin()&&!CM.me?await rpc('comm_admin_post',{p_code:adminCode(),...a,p_pinned:!!val('cf_pin')}):await rpc('comm_post',{p_token:CM.tok,...a});
      if(!r.ok){fail(r.err==='denied'?'role':r.err);return}
      clr('cf_title','cf_body','cf_url','cf_topic','cf_pin');CM.form=null;tpush('post',sec==='general'?'general':CM.ev,sec==='general'?'board':sec);await Promise.all([loadFeed(),loadMemos()]);done(sec==='memo'?'Memo posted — it shows as a banner for everyone':'Posted')}finally{CM.busy=false}},
    cmlike:async d=>{const p=(CM.posts||[]).find(x=>String(x.id)===String(d.id));if(!p)return;p.liked=!p.liked;p.likes=(p.likes||0)+(p.liked?1:-1);render();
      const r=await rpc('comm_like',{p_token:CM.tok,p_id:+d.id});if(r.ok){p.liked=r.liked;p.likes=r.likes;if(r.liked&&curK)tpush('like',curK[0],curK[1]);render()}},
    cmreport:async d=>{const why=window.prompt('What’s wrong with this post? (optional)','');if(why===null)return;const r=await rpc('comm_report',{p_token:CM.tok,p_id:+d.id,p_reason:why});toast(r.ok?'Thanks — the Tour Director will take a look':'Couldn’t send — try again')},
    cmdel:async d=>{if(!window.confirm('Delete this post?'))return;const r=isAdmin()&&!CM.me?await rpc('comm_admin_postset',{p_code:adminCode(),p_id:+d.id,p_action:'delete'}):await rpc('comm_delete',{p_token:CM.tok,p_id:+d.id});
      if(r.ok){await Promise.all([loadFeed(),loadMemos()]);done('Deleted')}else toast('Couldn’t delete')},
    cmmod:async d=>{const r=isAdmin()?await rpc('comm_admin_postset',{p_code:adminCode(),p_id:+d.id,p_action:d.a}):await rpc('comm_hide',{p_token:CM.tok,p_id:+d.id,p_hidden:d.a==='hide'});
      if(!r.ok){toast('Couldn’t update');return}await Promise.all([loadFeed(),loadMemos(),isAdmin()?loadAdm():null]);done({hide:'Hidden',show:'Visible again',pin:'Pinned',unpin:'Unpinned',dismiss:'Report closed'}[d.a])},
    cmstat:async d=>{const r=await rpc('comm_admin_status',{p_code:adminCode(),p_id:+d.id,p_status:d.s});if(!r.ok){toast('Couldn’t update — unlock Admin again');return}
      await loadAdm();done({approved:'Approved — they can sign in now',declined:'Declined',blocked:'Access removed'}[d.s])},
    cmedit:d=>{const m=((CM.adm||{}).members||[]).find(x=>String(x.id)===String(d.id));if(!m)return;
      Object.assign(CM.f,{cf_mid:String(m.id),cf_mfirst:m.first||'',cf_mlast:m.last||'',cf_memail:m.email,cf_mphone:'',cf_mrole:m.role,cf_mteam:(m.teams||[])[0]||'',cf_mplayers:m.players||''});CM.err='';render();
      const f=document.getElementById('cf_mfirst');if(f)f.scrollIntoView({block:'center'});toast('Leave the phone empty to keep the one on file')},
    cmeditx:()=>{clr('cf_mid','cf_mfirst','cf_mlast','cf_memail','cf_mphone','cf_mrole','cf_mteam','cf_mplayers');CM.err='';render()},
    cmadd:async()=>{const data={email:val('cf_memail').trim(),first:val('cf_mfirst').trim(),last:val('cf_mlast').trim(),phone:val('cf_mphone'),role:val('cf_mrole')||'parent',status:'approved',players:val('cf_mplayers')};
      if(val('cf_mteam'))data.teams=[val('cf_mteam')];if(!data.phone)delete data.phone;
      if(!val('cf_mid')&&!data.phone){fail('phone');return}
      let r=await rpc('comm_admin_member',{p_code:adminCode(),p_data:data});
      if(r.err==='player'){if(!window.confirm('That email belongs to a player’s own VBL account. Approve it anyway as a '+data.role+'?'))return;data.force=true;r=await rpc('comm_admin_member',{p_code:adminCode(),p_data:data})}
      if(!r.ok){fail(r.err==='denied'?'login':r.err);return}
      clr('cf_mid','cf_mfirst','cf_mlast','cf_memail','cf_mphone','cf_mrole','cf_mteam','cf_mplayers');await loadAdm();done(`${data.first||data.email} approved — they sign in with their email + last 4 of that phone`)}
  });

  // ---------- timers ----------
  // on phones a tapped button may not take focus from a text box, and the app waits while someone is typing:
  // every Community button closes the keyboard first so the screen updates right away
  Object.keys(A).filter(k=>/^cm/.test(k)).forEach(k=>{const f=A[k];A[k]=function(d){const a=document.activeElement;if(a&&a.blur&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))a.blur();return f.apply(this,arguments)}});
  A.go=(function(o){return function(d){const r=o.apply(this,arguments);if(d&&d.v==='comm'){CM.err='';(async()=>{await loadMe();await refresh();if(isAdmin())loadAdm().then(()=>{if(S.view==='comm')render()})})()}return r}})(A.go);
  const vis=()=>document.visibilityState!=='hidden';
  setInterval(()=>{if(vis())loadMemos()},60000);
  // admin: keep the waiting-request count on the p1440 APP tab current
  const admPoll=async()=>{if(!isAdmin()||!vis())return;const before=JSON.stringify(CM.adm&&CM.adm.members);await loadAdm();if(JSON.stringify(CM.adm&&CM.adm.members)!==before){renderNav();if(S.view==='comm'&&!typing())render()}};
  setInterval(admPoll,60000);setTimeout(admPoll,1500);
  setInterval(()=>{if(vis()&&S.view==='comm'&&!typing()&&!CM.form)refresh()},30000);
  loadMemos();loadMe().then(()=>{if(S.view==='comm')refresh()});
})();

// ===== Dec 18: consolation pairings never repeat a matchup from earlier in the event =====
// Before, only bracket games were checked. Now any finished match in the division (pool play, power pools, bracket) counts.
// Priority: no rematch, then no same-club pairing, then balanced seeds (best loser vs worst loser).
window.consPairs=function(p){const k='cp:'+p.id;if(k in memo)return memo[k];memo[k]=null;const par=pool(p.of);if(!par)return null;const thru=p.thru||2;
  const feed=bracketDefs(par).filter(d=>d.br<=thru);const rs=feed.map(d=>result(par,d.n));if(!rs.every(Boolean))return null;
  const seed=id=>{for(let i=0;i<psize(par);i++)if(slotTeam(par,i)===id)return i+1;return 99};
  const L=rs.map(r=>r.loser).sort((a,b)=>seed(a)-seed(b));const n=L.length;const ix={};L.forEach((id,i)=>ix[id]=i);
  const club=id=>(((C().teams||[]).find(t=>t.id===id)||{}).club||'').trim().toLowerCase();
  const met=new Set();const add=(a,b)=>{if(a&&b){met.add(a+'|'+b);met.add(b+'|'+a)}};
  P().filter(q=>q.div===par.div&&!q.of).forEach(q=>defs(q).forEach(d=>{const r=result(q,d.n);if(r)add(r.a,r.b)}));
  const cost=(a,b)=>[met.has(a+'|'+b)?1:0,club(a)&&club(a)===club(b)?1:0,Math.abs(ix[a]+ix[b]-(n-1))];
  const better=(x,y)=>{for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]<y[i];return false};
  const solve=rem=>{if(rem.length<2)return{c:[0,0,0],pairs:[]};const a=rem[0];let best=null;
    for(let j=rem.length-1;j>=1;j--){const b=rem[j];const sub=solve(rem.filter((_,x)=>x!==0&&x!==j));const pc=cost(a,b);const c=[pc[0]+sub.c[0],pc[1]+sub.c[1],pc[2]+sub.c[2]];
      if(!best||better(c,best.c))best={c,pairs:[[a,b],...sub.pairs]}}return best};
  return memo[k]=solve(L).pairs};

// Dec 18: badges + All-Tournament nominations live in patch4.js (kept separate so each file stays small).
(function(){if(location.protocol.indexOf('http')!==0||window.__p4load)return;window.__p4load=1;var s=document.createElement('script');s.src='patch4.js?v='+Date.now();s.onload=function(){try{bump();renderNav();render()}catch(e){}};document.body.appendChild(s)})();
