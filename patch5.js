// p1440 Live — patch5.js (Dec 19): super admin view switch.
//  Turned on per phone from the Admin sheet (⭐ Super admin on this phone). Shows Admin · Scorer · Public centered at the top,
//  Top right shows exactly what that person sees: Scorer = 👤 Name (or Sign in) + 🔒 Admin; Public = Sign in + 🔒 Admin. The switch is no longer in the Admin sheet.
//  In Scorer/Public view the phone's admin pass no longer unlocks every team's 🎥 ✏️ or overlay, so the view matches a real scorer.
//  Insights and Setup tabs show only for the super admin.
// Loaded by patch2.js; waits for patch4.js.
(function(){if(window.OV||window.__p5)return;window.__p5=1;let tries=0;
 function go(){if(!(typeof window.livePasses==='function'&&typeof A!=='undefined'&&A.fun&&typeof renderModal0==='function')){if(++tries<300)setTimeout(go,100);return}
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  window.livePass=t=>(t&&livePasses()[t])||(isAdmin()?lsg('p1440apass'):'')||'';
  // ---------- super admin (Dec 19): Admin · Scorer · Public switch centered at the top ----------
  // Turned on per phone from the Admin sheet. Other admins don't get the switch. "Lock this phone" turns it off.
  const isSuper=()=>realAdmin()&&lsg('p1440super')==='1';window.isSuper=isSuper;
  const sst=document.createElement('style');sst.textContent='#vsw{display:flex;justify-content:center;align-items:center;gap:8px;padding:7px 10px 0}#vsw .vl{font-size:11px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--mut)}'+
    '.vseg{display:inline-flex;border:1.5px solid var(--deep);border-radius:99px;overflow:hidden}.vseg button{border:0;background:#fff;padding:5px 13px;font-weight:800;font-size:13px;color:var(--deep)}.vseg button+button{border-left:1.5px solid var(--deep)}.vseg button.on{background:var(--deep);color:#fff}'+
    '.suptog{display:flex;align-items:center;gap:8px;margin:12px 0 4px;padding:10px;border:1px dashed var(--line);border-radius:12px;font-size:13px}.suptog .sp{flex:1}';document.head.appendChild(sst);
  // without super admin there's no view switch, so a phone left in Scorer/Public view goes back to Admin
  if(!isSuper()&&lsg('p1440view')&&lsg('p1440view')!=='admin'){try{localStorage.setItem('p1440view','admin')}catch(e){}S.viewAs='admin'}
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);const hd=document.querySelector('header');if(!hd)return r;let v=document.getElementById('vsw');
    if(!isSuper()){if(v)v.remove();return r}
    if(!v){v=document.createElement('div');v.id='vsw';hd.insertBefore(v,hd.firstChild)}
    const va=viewAs();const html=`<span class="vl">View as</span><div class="vseg">${[['admin','Admin'],['scorer','Scorer'],['public','Public']].map(([k,l])=>`<button class="${va===k?'on':''}" data-act="viewas" data-v="${k}">${l}</button>`).join('')}</div>`;
    if(v.dataset.h!==html){v.innerHTML=html;v.dataset.h=html}
    // top right shows exactly what that person would see
    const mb=document.getElementById('mebtn'),ab=document.getElementById('admbtn');
    if(mb){if(va==='admin')mb.style.display='none';else{mb.style.display='';const mm=va==='scorer'?me():null;mb.className='admbtn'+(mm?' me':'');mb.textContent=mm?'👤 '+(mm.first||'Me'):'Sign in'}}
    if(ab&&va!=='admin'){ab.className='admbtn';ab.textContent='🔒 Admin'}
    return r}})(renderNav);
  // Insights and Setup tabs are for the super admin only (Dec 19)
  const SUPV=['insights','setup'];
  window.render=(function(o){return function(){if(SUPV.includes(S.view)&&!isSuper())S.view='home';return o.apply(this,arguments)}})(render);
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);if(!isSuper())SUPV.forEach(v=>{const b=document.querySelector('#nav button[data-v="'+v+'"]');if(b)b.remove()});return r}})(renderNav);
  window.renderModal0=(function(o){return function(){const r=o.apply(this,arguments);const md=S.modal;if(!md||md.t!=='admin'||!realAdmin())return r;const el=document.getElementById('modal');const sh=el&&el.querySelector('.sheet');if(!sh)return r;
    const sup=isSuper();{const seg=sh.querySelector('.seg3');if(seg){const lab=seg.previousElementSibling,leg=seg.nextElementSibling;if(lab&&/View the app as/.test(lab.textContent))lab.remove();if(leg&&leg.classList.contains('legend'))leg.remove();seg.remove()}}
    const btns=sh.querySelector('.btns');const t=document.createElement('div');t.className='suptog';
    t.innerHTML=`<span>⭐ <b>Super admin on this phone</b><div class="sm mut">${sup?'The Admin · Scorer · Public switch is at the top.':'Adds the Admin · Scorer · Public switch at the top, so you see exactly what scorers and the public see.'}</div></span><span class="sp"></span><button class="btn ${sup?'':'pri'}" data-act="suptog">${sup?'Turn off':'Turn on'}</button>`;
    if(btns)sh.insertBefore(t,btns);else sh.appendChild(t);return r}})(renderModal0);
  A.suptog=()=>{if(!realAdmin())return;const on=isSuper();try{if(on){localStorage.removeItem('p1440super');localStorage.setItem('p1440view','admin');S.viewAs='admin'}else localStorage.setItem('p1440super','1')}catch(e){}renderNav();render();renderModal();toast(on?'Super admin off on this phone':'⭐ Super admin on: switch views at the top')};
  A.mebtn=(function(o){return function(){if(isSuper()&&viewAs()==='public')return A.signin();return o.apply(this,arguments)}})(A.mebtn);
  A.lock=(function(o){return function(){try{localStorage.removeItem('p1440super')}catch(e){}return o.apply(this,arguments)}})(A.lock);

  try{bump();renderNav();render()}catch(e){}}
 go()})();
