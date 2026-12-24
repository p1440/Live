// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch11.js (Dec 23). Loaded by patch10.js.
//  Contact info: everyone edits their own name, phone and email (players and parents in the 👤 sheet, College and Club Coaches in
//  their 🎓 / 📋 sheet). Only the super admin sees or edits anyone else's: ✏️ Edit on the College Coaches and Club Coaches pages,
//  and a 👪 Families page (super admin only) listing every player, parent, fan and staff member who signed in, with call, email and edit.
(function(){if(window.__p11||window.OV)return;window.__p11=1;let tries=0;
 function go(){if(!(window.__p10&&typeof window.isClub==='function'&&typeof A!=='undefined'&&typeof VIEWS!=='undefined')){if(++tries<300)setTimeout(go,150);return}
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const J=(k,d)=>{try{return JSON.parse(lsg(k)||'null')||d}catch(e){return d}};
  const rpc2=async(fn,a)=>{if(!window.SB2)return null;try{const r=await window.SB2.rpc(fn,a);return r&&!r.error?r.data:null}catch(e){return null}};
  const sup=()=>{try{return !!(window.superView&&superView())}catch(e){return false}};
  const okPhone=p=>String(p||'').replace(/\D/g,'').length>=10,okEmail=e=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e||''));
  // one edit sheet for everybody: {title, org label or null, values, onSave(values) → true when saved}
  function sheet(o){let x=document.getElementById('cosheet');if(x)x.remove();x=document.createElement('div');x.id='cosheet';const v=o.v||{};
    const inp=(id,lab,val,type,ph)=>`<label class="f" for="pe_${id}">${lab}</label><input id="pe_${id}" type="${type||'text'}" value="${esc(val||'')}" ${ph?`placeholder="${ph}"`:''} autocomplete="off" style="width:100%;box-sizing:border-box;font-size:16px;padding:9px 11px;border:1.5px solid #cfd8dc;border-radius:10px;margin-bottom:6px">`;
    x.innerHTML=`<div class="sheet" style="max-height:90vh;overflow:auto"><h3 style="margin:0 0 4px">${esc(o.title)}</h3><div class="sm mut" style="margin-bottom:8px">${esc(o.note||'Only you and the p1440 Tour Director can see your phone and email.')}</div>
      <div style="display:flex;gap:8px"><div style="flex:1">${inp('f','First name',v.first)}</div><div style="flex:1">${inp('l','Last name',v.last)}</div></div>
      ${o.org?inp('o',o.org,v.org):''}${inp('p','Mobile phone',v.phone,'tel','(555) 555-5555')}${inp('e','Email',v.email,'email','you@email.com')}
      <div class="btns" style="margin-top:8px"><button class="btn pri" id="pe_save">Save</button><button class="btn" id="pe_x">Cancel</button></div></div>`;
    document.body.appendChild(x);
    x.onclick=async ev=>{if(ev.target===x||ev.target.id==='pe_x'){x.remove();return}if(ev.target.id!=='pe_save')return;const g=k=>((document.getElementById('pe_'+k)||{}).value||'').trim();
      const n={first:g('f'),last:g('l'),org:g('o'),phone:g('p'),email:g('e')};if(!n.first||!n.last){toast('Add a first and last name');return}if(o.org&&n.org.length<2){toast('Add the '+o.org.toLowerCase());return}
      if(!o.loose&&!okPhone(n.phone)){toast('Please enter a 10-digit phone number');return}if(!o.loose&&!okEmail(n.email)){toast('Please enter a valid email');return}
      const b=ev.target;b.disabled=true;b.textContent='Saving…';const ok=await o.onSave(n);if(ok){x.remove();toast('✓ Saved')}else{b.disabled=false;b.textContent='Save'}}}
  // ---------- your own info ----------
  A.myinfo=()=>{const m=me();if(m){sheet({title:'My info',v:m,onSave:async n=>{const r={...m,first:n.first,last:n.last,phone:n.phone,email:n.email};
        try{await store.register(r)}catch(e){toast('Not saved. Check your connection.');return false}try{localStorage.setItem('p1440me',JSON.stringify(r))}catch(e){}renderNav();render();return true}});return}
    if(isClub()){const c=J('p1440club',null);if(!c)return;sheet({title:'My info',org:'Club',v:{...c,org:c.club},onSave:async n=>{const d=await rpc2('club_register',{p_visitor:visitorId(),p_first:n.first,p_last:n.last,p_club:n.org,p_email:n.email,p_phone:n.phone});
        if(!d||!d.ok){toast('Not saved. Check your connection.');return false}lss('p1440club',JSON.stringify({first:n.first,last:n.last,club:n.org,phone:n.phone,email:n.email}));renderNav();render();return true}});return}
    if(isCoach()){const c=J('p1440coach',null);if(!c)return;sheet({title:'My info',org:'School',v:{...c,org:c.school},onSave:async n=>{const d=await rpc2('coach_register',{p_visitor:visitorId(),p_first:n.first,p_last:n.last,p_school:n.org,p_email:n.email,p_phone:n.phone});
        if(!d||!d.ok){toast('Not saved. Check your connection.');return false}lss('p1440coach',JSON.stringify({first:n.first,last:n.last,school:n.org,phone:n.phone,email:n.email}));renderNav();render();return true}})}};
  // add "✏️ My info" to the 👤 Signed in sheet (players, parents) and the 🎓 / 📋 coach sheets
  const addBtn=box=>{if(!box||box.querySelector('[data-myinfo]'))return;const b=document.createElement('button');b.className='btn';b.dataset.myinfo='1';b.textContent='✏️ My info';b.onclick=e=>{e.preventDefault();e.stopPropagation();const s=document.getElementById('cosheet');if(s)s.remove();const md=document.getElementById('modal');if(S.modal&&S.modal.t==='me'){S.modal=null;try{renderModal()}catch(_){if(md)md.innerHTML=''}}A.myinfo()};box.insertBefore(b,box.children[1]||null)};
  new MutationObserver(()=>{try{const cs=document.getElementById('cosheet');if(cs&&(cs.querySelector('#coS')||cs.querySelector('#clR'))){const pv=(cs.textContent||'').includes(' view');if(!pv)addBtn(cs.querySelector('.btns'))}
    if(S.modal&&S.modal.t==='me'){const md=document.getElementById('modal');const bx=md&&md.querySelector('.sheet .btns');if(bx)addBtn(bx)}}catch(e){}}).observe(document.body,{childList:true,subtree:true});
  // ---------- super admin: edit a College or Club Coach ----------
  A.pedit=d=>{if(!sup())return;const kind=d.k;sheet({title:'Edit '+(kind==='club'?'Club':'College')+' Coach',org:kind==='club'?'Club':'School',loose:true,note:'Super admin only. Changes show on their phone the next time they open the app.',
      v:{first:d.f,last:d.l,org:d.o,phone:d.p,email:d.e},onSave:async n=>{const r=await rpc2('person_update',{p_code:adminCode(),p_kind:kind,p_id:d.id,p_first:n.first,p_last:n.last,p_phone:n.phone,p_email:n.email,p_org:n.org});
        if(!r||!r.ok){toast(r&&r.err==='code'?'Super admin only.':'Not saved. Try again.');return false}try{(kind==='club'?A.clref:A.coref)()}catch(e){}return true}})};
  // ---------- 👪 Families page (super admin only) ----------
  if(!VIEWS.some(v=>v[0]==='people')){const i=VIEWS.findIndex(v=>v[0]==='clubcoaches');VIEWS.splice(i>=0?i+1:VIEWS.length,0,['people','Families',1])}
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{if(!sup()){const t=document.querySelector('#nav button[data-v="people"]');if(t)t.remove()}}catch(e){}return r}})(renderNav);
  let PL=undefined,PQ='',PR='';async function loadPL(){PL=null;const d=await rpc2('people_list',{p_code:adminCode()});PL=Array.isArray(d)?d:{err:1};if(S.view==='people')render()}
  A.plref=()=>{loadPL();render()};A.plrole=d=>{PR=d.v||'';const l=document.getElementById('pllist');if(l)l.innerHTML=plRows();document.querySelectorAll('.plseg button').forEach(b=>b.className=b.dataset.v===PR?'on':'')};
  const roleOf=x=>{const r=String(x.role||'');return/player/i.test(r)?'Player':/parent/i.test(r)?'Parent':/fan/i.test(r)?'Fan':/staff|official/i.test(r)?'Staff':r||'Other'};
  const tn=id=>{try{return id?tname(id):''}catch(e){return''}};
  function plRows(){const K=Array.isArray(PL)?PL:[];const w=PQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const L=K.filter(x=>(!PR||roleOf(x)===PR)&&w.every(z=>((x.first||'')+' '+(x.last||'')+' '+(x.email||'')+' '+tn(x.team)+' '+(x.role||'')).toLowerCase().includes(z)));
    if(!K.length)return'<div class="card empty"><b>Nobody has signed in yet.</b></div>';if(!L.length)return'<div class="card empty">No one matches that search.</div>';
    return`<div class="sm mut" style="margin:0 2px 8px">${L.length} of ${K.length}</div>`+L.slice(0,200).map(x=>{const ph=String(x.phone||'').replace(/[^\d+]/g,'');
      return`<div class="card cok"><b style="font-size:16px">${esc((x.first||'')+' '+(x.last||''))}</b> <span class="sm mut">· ${esc(roleOf(x))}${x.optin?' · ✓ news':''}</span>${x.team?`<div class="sm"><a href="#" data-act="team" data-id="${esc(x.team)}" style="color:var(--deep);font-weight:700">${esc(tn(x.team))}</a></div>`:''}
        <div class="ct">${ph?`<a class="btn" href="tel:${esc(ph)}">📞 ${esc(x.phone)}</a>`:''}${x.email?`<a class="btn" href="mailto:${esc(x.email)}">✉️ Email</a>`:''}<button class="btn" data-act="peditp" data-id="${esc(x.id)}">✏️ Edit</button></div></div>`}).join('')}
  A.peditp=d=>{if(!sup())return;const x=(Array.isArray(PL)?PL:[]).find(y=>y.id===d.id);if(!x)return;sheet({title:'Edit '+roleOf(x),loose:true,note:'Super admin only.',v:x,onSave:async n=>{
      const r=await rpc2('person_update',{p_code:adminCode(),p_kind:'person',p_id:x.id,p_first:n.first,p_last:n.last,p_phone:n.phone,p_email:n.email,p_org:null});if(!r||!r.ok){toast('Not saved. Try again.');return false}loadPL();return true}})};
  function vPeople(){if(!sup())return'<div class="card mut">Super admin only.</div>';if(PL===undefined)loadPL();
    const seg=['','Player','Parent','Fan','Staff'].map(v=>`<button class="${PR===v?'on':''}" data-act="plrole" data-v="${v}">${v||'All'}</button>`).join('');
    return`<div class="mapbar"><h2>👪 Families</h2><span class="sp"></span><button class="btn" data-act="plref">Refresh</button></div><div class="sm mut" style="margin:-4px 2px 8px">Everyone who signed in. Only you can see these phones and emails.</div>`+
      (!PL?'<div class="sm mut">Loading…</div>':PL.err?'<div class="card">Couldn’t load. Tap Refresh to try again.</div>':`<input type="search" class="cof" id="plq" placeholder="Find by name, team or email" autocomplete="off" value="${esc(PQ)}"><div class="lvf plseg">${seg}</div><div id="pllist">${plRows()}</div>`)}
  document.addEventListener('input',e=>{if(e.target&&e.target.id==='plq'){PQ=e.target.value;const l=document.getElementById('pllist');if(l)l.innerHTML=plRows()}});
  window.vHome=(function(o){return function(){return S.view==='people'?vPeople():o.apply(this,arguments)}})(vHome);
  A.go=(function(o){return function(d){if(d&&d.v==='people')loadPL();return o.apply(this,arguments)}})(A.go);
  try{renderNav();render()}catch(e){}}
 go()})();
