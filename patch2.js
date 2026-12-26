// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// ===== Dec 16: reliable + secure sync (v2) =====
//  - Admin code is checked by the server (the app no longer needs the code's hash in the public settings).
//  - Scores save through save_match: scorer code (once the desk sets one) + version check, so two phones never erase each other.
//  - Saves retry until they land, survive closing the app (kept on the phone), and show "Not saved yet" when offline.
//  - If two scorers enter points at once, both sets of points are combined.
//  - Viewers fetch only what changed every few seconds instead of getting every point pushed to them.
//  Switch: ?v2=1 turns it on for this phone, ?v2=0 turns it off. V2_DEFAULT turns it on for everyone.
// Dec 17: load the Community page (patch3.js) first thing, so it loads even if something below fails. It runs after this file finishes.
(function(){if(location.protocol.indexOf('http')!==0)return;var s=document.createElement('script');s.src='patch3.js?v='+Date.now();s.onload=function(){try{bump();renderNav();render()}catch(e){}};document.body.appendChild(s)})();
// Dec 19: super admin view switch lives in patch5.js (it waits for patch4.js).
(function(){if(location.protocol.indexOf('http')!==0||window.__p5load)return;window.__p5load=1;var s=document.createElement('script');s.src='patch5.js?v='+Date.now();document.body.appendChild(s)})();
const V2_DEFAULT=true;
const V2=(function(){try{if(/[?&]v2=1\b/.test(location.search))localStorage.setItem('p1440v2','1');if(/[?&]v2=0\b/.test(location.search))localStorage.setItem('p1440v2','0');const f=localStorage.getItem('p1440v2');return f==='1'||(V2_DEFAULT&&f!=='0')}catch(e){return V2_DEFAULT}})();
(function(){
  if(!V2||!store||store.kind!=='live'||!window.supabase)return;
  const SB=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false}});
  window.SB2=SB;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const scode=()=>lsg('p1440scode')||'';
  const SY=window.SY={pend:{},srv:{},ver:{},busy:{},since:null,cfgAt:null,clearedAt:undefined,state:'ok',blocked:false,merged:0};
  try{const p=JSON.parse(lsg('p1440pend')||'{}');if(p&&typeof p==='object')SY.pend=p}catch(e){}
  // Dec 25: one scorer per match. This phone's id (public part.secret part); the server keeps which phone owns a match.
  let DEV=lsg('p1440dev');if(!/^[a-z0-9]{8,20}\.[a-z0-9]{20,64}$/.test(DEV||'')){const rs=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return[...a].map(x=>'abcdefghijklmnopqrstuvwxyz012345'[x&31]).join('')};DEV=rs(12)+'.'+rs(32);lss('p1440dev',DEV)}
  const MYK=DEV.split('.')[0];SY.dev=DEV;SY.k=MYK;const isMine=m=>!!(m&&m.own&&m.own.k===MYK);
  const persist=()=>lss('p1440pend',Object.keys(SY.pend).length?JSON.stringify(SY.pend):null);

  // ---------- styles ----------
  const st=document.createElement('style');st.textContent='#syncpill{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:45;border-radius:99px;padding:6px 14px;font-size:13px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.18);white-space:nowrap;cursor:pointer}#syncpill.saving{background:#eef3f5;color:#3b5560}#syncpill.bad{background:#b42318;color:#fff}#syncpill.ok{background:#0f7b52;color:#fff}#scprompt{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60;display:flex;align-items:flex-end;justify-content:center}#scprompt .sheet{background:#fff;border-radius:18px 18px 0 0;padding:18px 16px 22px;width:100%;max-width:520px}#scprompt h3{margin:0 0 6px}#scprompt input{width:100%;box-sizing:border-box;font-size:18px;padding:10px 12px;border:1.5px solid #cfd8dc;border-radius:10px;margin:8px 0}';document.head.appendChild(st);

  // ---------- admin: checked by the server ----------
  S.admOK=!!adminCode();
  window.realAdmin=function(){return S.admOK===true};
  const mark=()=>{if(S.cfg&&!S.cfg.adminHash)S.cfg.adminHash='srv'};
  (async()=>{const c=adminCode();if(!c)return;try{const r=await SB.rpc('admin_check',{p_code:c});if(r.error)return;S.admOK=r.data===true;if(!S.admOK){lss('p1440admin',null);lss('p1440code',null);S.adminCode='';toast('Admin code changed — unlock Admin again')}renderNav();render()}catch(e){}})();
  A.unlock=async()=>{const v=((document.getElementById('acode')||{}).value||'').trim();if(!v)return;let r;try{r=await SB.rpc('admin_check',{p_code:v})}catch(e){r={error:e}}
    if(r.error){toast('No connection — try again');return}
    if(r.data===true){S.admOK=true;S.adminMem='srv';S.adminCode=v;lss('p1440admin','srv');lss('p1440code',v);S.modal=null;S.contacts=undefined;S.ins=undefined;renderNav();render();toast('Admin unlocked on this phone');pollMatches(true)}
    else toast('Wrong code (after 30 wrong tries this phone waits 15 minutes)')};
  A.lock=(function(o){return function(){S.admOK=false;return o.apply(this,arguments)}})(A.lock);
  A.setcode=(function(o){return async function(){const v=((document.getElementById('newcode')||{}).value||'').trim();if(v.length<8){toast('Use at least 8 characters, letters and numbers');return}await o.apply(this,arguments);S.admOK=true;lss('p1440admin','srv')}})(A.setcode);

  // ---------- scorer code ----------
  S.scSet=undefined;const refreshSc=async()=>{try{const r=await SB.rpc('scorer_code_set');if(!r.error){S.scSet=!!r.data;if(S.view==='setup')render()}}catch(e){}};refreshSc();
  A.setscode=async()=>{const v=((document.getElementById('newscode')||{}).value||'').trim();if(v&&v.length<4){toast('Use at least 4 characters');return}
    let r;try{r=await SB.rpc('set_scorer_code',{p_code:adminCode(),p_new:v})}catch(e){r={error:e}}
    if(r.error||r.data!==true){toast('Not saved — unlock Admin with the current code first');return}
    if(v)lss('p1440scode',v);S.scSet=!!v;render();toast(v?'Scorer code saved. Give it to work teams and refs.':'Scorer code removed: anyone signed in can score')};
  window.vSetup=(function(o){return function(){let h=o.apply(this,arguments);
    const card=`<div class="card"><h2>Scorer code</h2><div class="sm mut" style="margin-bottom:6px">${S.scSet===undefined?'Checking…':S.scSet?'A scorer code is set. Phones need it once before they can enter scores (the admin code also works).':'No scorer code yet: anyone signed in can enter scores.'} Change it any time; old codes stop working right away.</div><div class="row"><input type="text" id="newscode" placeholder="New scorer code" autocomplete="off"><button class="btn pri" data-act="setscode">Save</button></div><div class="legend">Leave it empty and tap Save to remove it.</div></div>`;
    const i=h.indexOf('<div class="card"><h2>Admin code</h2>');if(i<0)return h+card;const j=h.indexOf('</div></div>',i);return j<0?h+card:h.slice(0,j+12)+card+h.slice(j+12)}})(vSetup);
  function askScorerCode(){if(document.getElementById('scprompt'))return;const d=document.createElement('div');d.id='scprompt';
    d.innerHTML=`<div class="sheet"><h3>Scorer code needed</h3><div class="sm mut">Ask the tournament desk for today’s scorer code. You only enter it once on this phone. Your scores are kept on this phone until then.</div><input type="text" id="scin" autocomplete="off" autocapitalize="off" placeholder="Scorer code"><div class="btns"><button class="btn pri" id="scok">Save code</button><button class="btn" id="sccancel">Later</button></div></div>`;
    document.body.appendChild(d);setTimeout(()=>{const i=document.getElementById('scin');if(i)i.focus()},50);
    d.querySelector('#sccancel').onclick=()=>d.remove();
    d.querySelector('#scok').onclick=async()=>{const v=(document.getElementById('scin').value||'').trim();if(!v)return;let r;try{r=await SB.rpc('scorer_check',{p_code:v})}catch(e){r={error:e}}
      if(r.error){toast('No connection — try again');return}if(r.data!==true){toast('Wrong code');return}
      lss('p1440scode',v);d.remove();SY.blocked=false;toast('Scorer code saved on this phone');kickAll()}}
  window.askScorerCode=askScorerCode;

  // ---------- status pill ----------
  function pill(){let el=document.getElementById('syncpill');const n=Object.keys(SY.pend).length;const show=canScore()&&(n||SY.state!=='ok');
    if(!show){if(el)el.remove();return}
    if(!el){el=document.createElement('div');el.id='syncpill';el.onclick=()=>{if(SY.state==='code')askScorerCode();else kickAll()};document.body.appendChild(el)}
    if(SY.state==='code'){el.className='bad';el.textContent='Scorer code needed · tap here'}
    else if(SY.state==='offline'){el.className='bad';el.textContent=`⚠ Not saved yet (${n}) · retrying`}
    else{el.className='saving';el.textContent='Saving…'}}
  const setState=s=>{SY.state=s||'ok';pill()};

  // ---------- combine two scorers' entries ----------
  const cz=x=>JSON.stringify(x===undefined?null:x);
  function merge3(b,l,r){b=b||blankMatch();l=l||blankMatch();r=r||blankMatch();const out=clone(r);const z=[[0,0],[0,0],[0,0]];
    const bs=b.sets||z,ls=l.sets||z,rs=r.sets||z;
    out.sets=[0,1,2].map(i=>[0,1].map(k=>Math.max(0,((rs[i]||[0,0])[k]||0)+((ls[i]||[0,0])[k]||0)-((bs[i]||[0,0])[k]||0))));
    const key=t=>t.team+'|'+t.set+'|'+t.start;const map={};(r.timeouts||[]).forEach(t=>map[key(t)]=clone(t));
    (l.timeouts||[]).forEach(t=>{const k=key(t);if(map[k]){if(t.end&&!map[k].end)map[k].end=t.end}else if(!(b.timeouts||[]).some(x=>key(x)===k))map[k]=clone(t)});
    out.timeouts=Object.values(map).sort((a,c)=>a.start-c.start);
    const lk=x=>x.at+'|'+x.k+'|'+x.by;const lm={};(r.log||[]).concat(l.log||[]).forEach(x=>{lm[lk(x)]=x});out.log=Object.values(lm).sort((a,c)=>a.at-c.at).slice(-80);
    const skip=new Set(['sets','timeouts','log','v','by','updatedAt','own','adm','sid']);
    new Set([...Object.keys(l),...Object.keys(b)]).forEach(k=>{if(skip.has(k))return;if(cz(l[k])!==cz(b[k])){if(l[k]===undefined)delete out[k];else out[k]=clone(l[k])}});
    out.by=l.by||r.by;out.updatedAt=Math.max(l.updatedAt||0,r.updatedAt||0);return out}
  window.merge3=merge3;

  // ---------- saving ----------
  // remember exactly what each edit started from, so a later conflict can be combined correctly
  SY.pre={};window.editMatch=(function(o){return function(id){SY.pre[id]=S.matches[id]?clone(S.matches[id]):null;return o.apply(this,arguments)}})(editMatch);
  store.saveMatch=function(id,m){if(!SY.pend[id]){const pre=SY.pre[id];const base=pre!==undefined?pre:(SY.srv[id]?clone(SY.srv[id]):null);SY.pend[id]={base,ver:pre&&pre.v!=null?(+pre.v||0):(SY.ver[id]||0)}}delete SY.pre[id];SY.pend[id].data=clone(m);persist();pill();kick(id);return Promise.resolve()};
  store.clearMatches=(function(o){return async function(){const r=await o.apply(this,arguments);SY.srv={};SY.ver={};SY.pend={};persist();pill();return r}})(store.clearMatches);
  function kick(id){if(SY.busy[id]||SY.blocked)return;SY.busy[id]=true;run(id).catch(()=>{}).finally(()=>{SY.busy[id]=false;pill()})}
  function kickAll(){Object.keys(SY.pend).forEach(kick);if(!Object.keys(SY.pend).length)setState('ok')}
  window.kickAll=kickAll;
  // points that no longer count (another phone or an admin has the match): show the server's score and tell the scorer
  function dropped(id,mine,remote,why){delete SY.pend[id];SY.srv[id]=remote;SY.ver[id]=+(remote||{}).v||0;S.matches={...S.matches,[id]:remote};persist();bump();render();if(!Object.keys(SY.pend).length)setState('ok');
    if(window.onScoreDropped)window.onScoreDropped(id,mine,remote,why)}
  SY.adopt=(id,data)=>{SY.srv[id]=data;SY.ver[id]=+data.v||0;S.matches={...S.matches,[id]:data};bump();render()};SY.code=()=>realAdmin()&&adminCode()?adminCode():scode();
  async function run(id){let delay=1000;
    while(SY.pend[id]&&!SY.blocked){const p=SY.pend[id];const sent=p.data;const isTi=id.startsWith('ti-');
      const code=isTi?(realAdmin()&&adminCode()?adminCode():(typeof livePass==='function'?livePass(id.slice(3)):'')):(realAdmin()&&adminCode()?adminCode():scode());
      const sid=Math.random().toString(36).slice(2,10);p.sids=(p.sids||[]).slice(-7).concat([sid]);persist();
      let r;try{r=await SB.rpc('save_match',{p_code:code,p_id:id,p_data:isTi?sent:{...sent,sid},p_base:p.ver||0,p_dev:DEV})}catch(e){r={error:e}}
      if(!SY.pend[id])return;
      if(r.error){setState('offline');await sleep(delay);delay=Math.min(delay*2,15000);continue}
      const d=r.data||{};
      if(d.ok){const sv=Object.assign(clone(sent),{v:d.v});if(!isTi){sv.sid=sid;['own','adm'].forEach(k=>{if(d[k]!=null)sv[k]=d[k];else delete sv[k]})}SY.srv[id]=sv;SY.ver[id]=d.v;
        if(SY.pend[id]&&SY.pend[id].data===sent){delete SY.pend[id];if(!isTi&&S.matches[id]===sent){S.matches={...S.matches,[id]:sv};bump()}}else if(SY.pend[id]){SY.pend[id].base=clone(sv);SY.pend[id].ver=d.v;SY.pend[id].sids=[]}
        persist();delay=1000;if(SY.state!=='ok'&&!Object.keys(SY.pend).length)setState('ok');else pill();continue}
      if(d.err==='conflict'){const remote=d.data;
        if(remote==null&&(p.ver||0)>0){delete SY.pend[id];delete SY.srv[id];SY.ver[id]=0;const mm={...S.matches};delete mm[id];S.matches=mm;persist();bump();render();toast('That match was reset at the desk');continue}
        const admin=realAdmin()&&!!adminCode();
        // an admin changed the score (or someone took over) since this phone's last save: that score stands, nothing is added twice
        if(!isTi&&remote&&!admin&&(+remote.adm||0)>(+((p.base||{}).adm)||0)){dropped(id,SY.pend[id].data,remote,'adm');continue}
        // our own earlier save did land (only its answer was lost), or this phone is the match's only scorer: our copy is the score
        const landed=!isTi&&remote&&remote.sid&&(p.sids||[]).includes(remote.sid);const sole=!isTi&&isMine(remote)&&isMine(p.base);
        const merged=landed?merge3(remote,SY.pend[id].data,remote):merge3(p.base,SY.pend[id].data,remote);if(sole)merged.sets=clone(SY.pend[id].data.sets);SY.srv[id]=remote;SY.ver[id]=d.v||0;SY.pend[id]={data:merged,base:remote?clone(remote):null,ver:d.v||0};
        S.matches={...S.matches,[id]:merged};persist();bump();render();if(!isTi&&!landed&&!sole){SY.merged++;toast('Combined with another scorer’s entry on this court')}continue}
      if(d.err==='code'){SY.blocked=true;setState('code');askScorerCode();return}
      if(d.err==='verify'){delete SY.pend[id];const sv=SY.srv[id];const mm={...S.matches};if(sv)mm[id]=sv;else delete mm[id];S.matches=mm;persist();bump();render();toast('🔐 Verify on your team page to change 🎥 ✏️');continue}
      if(d.err==='owned'){dropped(id,SY.pend[id].data,d.data,'own');continue}
      if(d.err==='locked'){delete SY.pend[id];const sv=SY.srv[id];const mm={...S.matches};if(sv)mm[id]=sv;else delete mm[id];S.matches=mm;persist();bump();render();toast('🔒 This pool is locked. Ask the Tour Director to change a score.');continue}
      if(d.err==='bad'){delete SY.pend[id];persist();toast('That change couldn’t be saved');continue}
      setState('offline');await sleep(delay);delay=Math.min(delay*2,15000)}}
  // a local edit is never replaced by an older copy from the server while it is still saving (newer local edits are left alone)
  window.render=(function(o){return function(){mark();const ids=Object.keys(SY.pend);if(ids.length){let ch=false;const mm={...S.matches};ids.forEach(id=>{const cur=mm[id],pd=SY.pend[id].data;if(cur!==pd&&(!cur||(+cur.updatedAt||0)<(+pd.updatedAt||0))){mm[id]=pd;ch=true}});if(ch){S.matches=mm;bump()}}const r=o.apply(this,arguments);pill();return r}})(render);
  window.renderNav=(function(o){return function(){mark();return o.apply(this,arguments)}})(renderNav);
  // undo ignores the server's version number and the hidden code marker
  window.canon=(function(o){return function(x){if(x&&typeof x==='object'&&!Array.isArray(x)&&('v' in x||'adminHash' in x||'own' in x||'sid' in x)){x={...x};delete x.v;delete x.adminHash;delete x.own;delete x.adm;delete x.sid}return o(x)}})(canon);

  // ---------- reading: only what changed ----------
  let lastRole=null,mBusy=false,cBusy=false;
  async function pollMatches(full){if(mBusy)return;mBusy=true;try{const rl=role();if(rl!==lastRole){full=true;lastRole=rl}
      const r=await SB.rpc('matches_since',{p_since:full?null:SY.since,p_full:canScore()});if(r.error||!Array.isArray(r.data))return;
      let max=SY.since?Date.parse(SY.since)+2000:0;const mm=full?{}:{...S.matches};let ch=full;
      if(full)Object.keys(S.matches||{}).forEach(id=>{if(SY.pend[id])mm[id]=S.matches[id]});
      r.data.forEach(row=>{const t=Date.parse(String(row.updated_at).replace(/(\.\d{3})\d+/,'$1'));if(t>max)max=t;SY.srv[row.id]=row.data;SY.ver[row.id]=+((row.data||{}).v)||0;if(!SY.pend[row.id]&&cz(mm[row.id])!==cz(row.data)){mm[row.id]=row.data;ch=true}});
      if(full){Object.keys(SY.srv).forEach(id=>{if(!r.data.some(x=>x.id===id)&&!SY.pend[id]){delete SY.srv[id];SY.ver[id]=0}})}
      if(max)SY.since=new Date(max-2000).toISOString();
      if(ch){S.matches=mm;bump();if(typeof drawOv==='function'&&window.OV)drawOv();render()}}
    catch(e){}finally{mBusy=false}}
  async function pollCfg(){if(cBusy)return;cBusy=true;try{const r=await SB.rpc('config_since',{p_since:SY.cfgAt});if(r.error||!r.data)return;SY.cfgAt=r.data.updated_at;
      if(r.data.data){const c=r.data.data;const clr=c.clearedAt||null;const first=SY.clearedAt===undefined;
        if(!(S.cfg&&cz({...S.cfg,adminHash:0})===cz({...c,adminHash:0}))){c.adminHash=(S.cfg&&S.cfg.adminHash)||'srv';S.cfg=c;bump();render();renderNav()}
        if(!first&&clr!==SY.clearedAt){SY.srv={};SY.ver={};pollMatches(true)}SY.clearedAt=clr}}
    catch(e){}finally{cBusy=false}}
  window.pollMatches=pollMatches;
  const vis=()=>document.visibilityState!=='hidden';
  const every=()=>window.OV?3000:canScore()?2000:5000;
  (function loop(){setTimeout(async()=>{if(vis()||window.OV)await pollMatches(false);loop()},every())})();
  setInterval(()=>{if(vis()||window.OV)pollCfg()},10000);
  setInterval(()=>{if(vis()||window.OV)pollMatches(true)},120000); // safety net: a full refresh every 2 minutes
  pollCfg();pollMatches(true);
  document.addEventListener('visibilitychange',()=>{if(vis()){pollMatches(false);pollCfg();kickAll()}});
  window.addEventListener('online',()=>{pollMatches(false);kickAll()});
  kickAll();pill();
})();
