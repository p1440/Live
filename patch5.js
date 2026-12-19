// p1440 Live — patch5.js (Dec 19): super admin view switch.
//  Super admin = a phone unlocked with the SUPER ADMIN CODE (server: super_secret / super_check). It works everywhere the admin code works.
//  Regular admins never see a super admin option. Super admin gets Admin · Scorer · Public centered at the top,
//  Top right shows exactly what that person sees: Scorer = 👤 Name (or Sign in) + 🔒 Admin; Public = Sign in + 🔒 Admin. The switch is no longer in the Admin sheet.
//  In Scorer/Public view the phone's admin pass no longer unlocks every team's 🎥 ✏️ or overlay, so the view matches a real scorer.
//  Insights, Setup and p1440 APP tabs show only in ⭐ Super view. The switch is ⭐ Super · Admin · Scorer · Public (Admin = what a regular admin sees).
//  Signed-in parents/players see the verify box only on the team they picked as their athlete's team (or on every team if they haven't picked one).
//  Super admin in Scorer view acts as a verified parent/player of the team picked under 👤 → Your athlete's team.
//  The p1440 APP box (home) and the 🔐 Is this your team? box (team page) are hidden from the public (not signed in).
//  The 🔒 Admin pill is hidden from parents/players; unlock by tapping the p1440 logo 5 times or opening the site with ?admin.
// Loaded by patch2.js; waits for patch4.js.
(function(){if(window.OV||window.__p5)return;window.__p5=1;let tries=0;
 function go(){if(!(typeof window.livePasses==='function'&&typeof A!=='undefined'&&A.fun&&typeof renderModal0==='function')){if(++tries<300)setTimeout(go,100);return}
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  window.livePass=t=>(t&&livePasses()[t])||(isAdmin()?lsg('p1440apass'):'')||'';
  // Super admin in Scorer view = a verified parent/player of the team picked under 👤 (Your athlete's team). Other teams show the verify box.
  const lp0=window.livePasses;
  window.livePasses=function(){const P={...lp0()};try{if(window.isSuper&&isSuper()&&viewAs()==='scorer'){const t=(me()||{}).team,k=lsg('p1440apass');if(t&&k&&!P[t])P[t]=k}}catch(e){}return P};
  async function mintAPass(){if(lsg('p1440apass')||!SB2c)return;try{const r=await SB2c.rpc('live_admin_pass',{p_code:adminCode()});const d=r&&r.data;if(d&&d.ok&&d.token){localStorage.setItem('p1440apass',d.token);bump();render()}}catch(e){}}
  const SB2c=window.SB2;
  // ---------- super admin (Dec 19): Admin · Scorer · Public switch centered at the top ----------
  // Checked on the server with the code this phone unlocked with. Regular admins never see anything about it.
  const SBc=window.SB2;S.supOK=false;try{localStorage.removeItem('p1440super')}catch(e){}
  const isSuper=()=>realAdmin()&&S.supOK===true;window.isSuper=isSuper;
  const toAdmin=()=>{if(lsg('p1440view')&&lsg('p1440view')!=='admin'){try{localStorage.setItem('p1440view','admin')}catch(e){}S.viewAs='admin'}};
  async function checkSuper(){const c=adminCode();let ok=false;if(c&&SBc){try{const r=await SBc.rpc('super_check',{p_code:c});ok=!r.error&&r.data===true}catch(e){}}
    S.supOK=ok;if(!ok)toAdmin();else mintAPass();try{bump();renderNav();render()}catch(e){}}
  window.checkSuper=checkSuper;
  const sst=document.createElement('style');sst.textContent='#vsw{display:flex;justify-content:center;align-items:center;gap:8px;padding:7px 10px 0}#vsw .vl{font-size:11px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--mut)}'+
    '.vseg{display:inline-flex;border:1.5px solid var(--deep);border-radius:99px;overflow:hidden}.vseg button{border:0;background:#fff;padding:5px 13px;font-weight:800;font-size:13px;color:var(--deep)}.vseg button+button{border-left:1.5px solid var(--deep)}.vseg button.on{background:var(--deep);color:#fff}'+
    '.suptog{display:flex;align-items:center;gap:8px;margin:12px 0 4px;padding:10px;border:1px dashed var(--line);border-radius:12px;font-size:13px}.suptog .sp{flex:1}';document.head.appendChild(sst);
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);const hd=document.querySelector('header');if(!hd)return r;let v=document.getElementById('vsw');
    if(!isSuper()){if(v)v.remove();return r}
    if(!v){v=document.createElement('div');v.id='vsw';hd.insertBefore(v,hd.firstChild)}
    const va=viewAs()==='admin'?sv():viewAs();const html=`<span class="vl">View as</span><div class="vseg">${[['super','⭐ Super'],['admin','Admin'],['scorer','Scorer'],['public','Public']].map(([k,l])=>`<button class="${va===k?'on':''}" data-act="sview" data-v="${k}">${l}</button>`).join('')}</div>`;
    if(v.dataset.h!==html){v.innerHTML=html;v.dataset.h=html}
    // top right shows exactly what that person would see
    const mb=document.getElementById('mebtn'),ab=document.getElementById('admbtn');
    const vr=viewAs();
    if(mb){if(vr==='admin')mb.style.display='none';else{mb.style.display='';const mm=vr==='scorer'?me():null;mb.className='admbtn'+(mm?' me':'');mb.textContent=mm?'👤 '+(mm.first||'Me'):'Sign in'}}
    if(ab&&vr!=='admin'){ab.className='admbtn';ab.textContent='🔒 Admin'}
    return r}})(renderNav);
  // Parents and players only see "Sign in" at the top right. The 🔒 Admin pill shows only on unlocked admin phones (in Admin view).
  // To unlock a phone: tap the p1440 logo 5 times quickly, or open the site with ?admin at the end.
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);const ab=document.getElementById('admbtn');
    if(ab)ab.style.display=(realAdmin()&&viewAs()==='admin')?'':'none';return r}})(renderNav);
  let lt=[];const openAdm=()=>{S.modal={t:'admin'};renderModal();setTimeout(()=>{const i=document.getElementById('acode');if(i)i.focus()},50)};
  document.addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('header .logo');if(!l)return;const t=Date.now();lt=lt.filter(x=>t-x<3000);lt.push(t);if(lt.length>=5){lt=[];openAdm()}});
  if(/[?&]admin\b/.test(location.search)&&!realAdmin())setTimeout(openAdm,300);
  // The p1440 APP box on the home page is for signed-in parents/players and staff, not the public (Dec 19)
  window.vHome=(function(o){return function(){let h=o.apply(this,arguments);if(role()==='public'&&S.view!=='comm')h=h.replace(/<button class="cmhome"[\s\S]*?<\/button>/,'');return h}})(vHome);
  // The "🔐 Is this your team?" box on team pages is for signed-in players/parents only, not the public (Dec 19)
  window.vTeam=(function(o){return function(){let h=o.apply(this,arguments);const myT=(me()||{}).team;if(role()==='public'||(role()==='scorer'&&myT&&myT!==S.team))h=h.replace(/<div class="card"><h2>🔐 Is this your team\?<\/h2>[\s\S]*?data-act="vopen"[^>]*>[^<]*<\/button><\/div><\/div>/,'');return h}})(vTeam);
  // Insights and Setup tabs are for the super admin only (Dec 19)
  // Super admin can also view the app as a regular admin: ⭐ Super · Admin · Scorer · Public
  const SUPV=['insights','setup'];
  const sv=()=>lsg('p1440sview')==='admin'?'admin':'super';
  const superView=()=>isSuper()&&viewAs()==='admin'&&sv()==='super';window.superView=superView;
  A.sview=d=>{const v=d.v;try{if(v==='super'||v==='admin'){localStorage.setItem('p1440sview',v);localStorage.setItem('p1440view','admin');S.viewAs='admin'}else{localStorage.setItem('p1440view',v);S.viewAs=v}}catch(e){}
    if(SUPV.includes(S.view)&&v!=='super')S.view='home';S.contacts=undefined;bump();renderNav();render();
    toast(v==='super'?'⭐ Super admin view':v==='admin'?'Viewing as an admin':v==='scorer'?'Viewing as a scorer':'Viewing as the public')};
  window.render=(function(o){return function(){if(SUPV.includes(S.view)&&!superView())S.view='home';return o.apply(this,arguments)}})(render);
  // regular admins: no p1440 APP, Insights or Setup tabs
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);if(!superView())SUPV.concat(['comm']).forEach(v=>{const b=document.querySelector('#nav button[data-v="'+v+'"]');if(b)b.remove()});return r}})(renderNav);
  window.renderModal0=(function(o){return function(){const r=o.apply(this,arguments);const md=S.modal;if(!md||md.t!=='admin'||!realAdmin())return r;const el=document.getElementById('modal');const sh=el&&el.querySelector('.sheet');if(!sh)return r;
    const sup=isSuper();{const seg=sh.querySelector('.seg3');if(seg){const lab=seg.previousElementSibling,leg=seg.nextElementSibling;if(lab&&/View the app as/.test(lab.textContent))lab.remove();if(leg&&leg.classList.contains('legend'))leg.remove();seg.remove()}}
    if(!sup){const p0=sh.querySelector('p');if(p0)p0.textContent='This phone can edit courts, times, work teams and scores.'}
    const lk=sh.querySelector('[data-act="lock"]');if(lk)lk.textContent='Sign out of Admin';
    if(sup){const p0=sh.querySelector('p');if(p0)p0.insertAdjacentHTML('afterend','<div class="sm b" style="margin:6px 0">⭐ Super admin on this phone</div>')}
    return r}})(renderModal0);
  A.mebtn=(function(o){return function(){if(isSuper()&&viewAs()==='public')return A.signin();return o.apply(this,arguments)}})(A.mebtn);
  A.lock=(function(o){return function(){S.supOK=false;toAdmin();return o.apply(this,arguments)}})(A.lock);
  A.unlock=(function(o){return async function(){const r=await o.apply(this,arguments);if(realAdmin())await checkSuper();if(isSuper())toast('⭐ Super admin unlocked on this phone');return r}})(A.unlock);
  // changing the regular admin code from a super phone keeps this phone on the super code
  A.setcode=(function(o){return async function(){const keep=isSuper()?adminCode():'';const r=await o.apply(this,arguments);
    if(keep){S.adminCode=keep;try{localStorage.setItem('p1440code',keep)}catch(e){}}return r}})(A.setcode);
  A.setsuper=async()=>{if(!isSuper())return;const v=((document.getElementById('newsuper')||{}).value||'').trim();if(v.length<8){toast('Use at least 8 digits');return}
    let ok=false;try{const r=await SBc.rpc('set_super_code',{p_code:adminCode(),p_new:v});ok=!r.error&&r.data===true}catch(e){}
    if(!ok){toast('Not saved. Use 8+ digits, different from the admin code');return}
    S.adminCode=v;try{localStorage.setItem('p1440code',v)}catch(e){}render();toast('⭐ Super admin code saved')};
  window.vSetup=(function(o){return function(){let h=o.apply(this,arguments);if(!superView())return h;
    const card=`<div class="card"><h2>⭐ Super admin code</h2><div class="sm mut" style="margin-bottom:6px">Only you. Unlocks Admin plus Insights, Setup and the Admin · Scorer · Public switch. Must be different from the admin code your staff use.</div><div class="row"><input type="text" id="newsuper" inputmode="numeric" placeholder="New super admin code (8+ digits)" autocomplete="off"><button class="btn pri" data-act="setsuper">Save</button></div></div>`;
    return card+h}})(vSetup);
  checkSuper();

  try{bump();renderNav();render()}catch(e){}}
 go()})();
