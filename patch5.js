// p1440 Live — patch5.js (Dec 19): super admin view switch.
//  Super admin = a phone unlocked with the SUPER ADMIN CODE (server: super_secret / super_check). It works everywhere the admin code works.
//  Regular admins never see a super admin option. Super admin gets Admin · Scorer · Public centered at the top,
//  Top right shows exactly what that person sees: Scorer = 👤 Name (or Sign in) + 🔒 Admin; Public = Sign in + 🔒 Admin. The switch is no longer in the Admin sheet.
//  In Scorer/Public view the phone's admin pass no longer unlocks every team's 🎥 ✏️ or overlay, so the view matches a real scorer.
//  Insights, Setup and p1440 APP tabs show only in ⭐ Super view. The switch is ⭐ Super · Admin · Scorer · Public (Admin = what a regular admin sees).
//  Signed-in parents/players see the verify box only on the team they picked as their athlete's team (or on every team if they haven't picked one).
//  Super admin: ➕ Add player on the Team Page (replace a dropped player; saves roster + contacts).
//  Round 2+ pool standings show where each team finished, e.g. "18U Pool 1 1st".
//  All-pools view: extra ad between pools 9 & 10 when a round has 10+ pools (18U/16U Round 2).
//  Courts tab: ✕ closes a flag on this phone (comes back after 2 hours if the problem is still there); "Show N closed" brings them back.
//  Admin ✏️ Edit on pool-page match rows + Quick edit on the match screen: type set scores or ⇄ flip, works on locked pools.
//  Scorer screen: 🎥/✏️ info moves below the score so both teams' scores sit on the same row.
//  Playoff labels read "Round of 16 (5)", "Quarterfinal (2)", "Play-in (1)", "Consolation (3)".
//  Admin view: playoff bracket rows show a short origin code next to each seed, e.g. 1stP1 = 1st in Round 2 Pool 1.
//  Team Page: finished work duties show just "Work · Done" (no team names) so it doesn't look like they played them.
//  Silver playoffs show Silver places with the overall finish in light type, e.g. Silver Champion (19th overall), Loser finishes T-5th (T-23rd overall).
//  Signed-in search: finished teams open their Team Page (with every score); the team name on a live/next row opens the Team Page.
//  18U/16U Round 2: pool buttons in two rows (Pools 1–6, 7–12) so the page fits a phone.
//  Sign In page: links the p1440 Privacy Policy; 14U players can't sign in as Player (a parent signs in).
//  Tiebreaks (Dec 21): same record → head-to-head, then set ratio, then POINT DIFFERENTIAL (was point ratio). 2nd-place card shows sets W-L + pt diff.
//  Site Map (everyone): Home card only (tab removed Dec 21); vector SVG built in.
//  Super admin in Scorer view acts as a verified parent/player of the team picked under 👤 → Your athlete's team.
//  p1440 APP is PAUSED: no home box, tab or memo banner (data kept).
//  The the 🔐 Is this your team? box (team page) are hidden from the public (not signed in).
//  The 🔒 Admin pill is hidden from parents/players; unlock by tapping the p1440 logo 5 times or opening the site with ?admin.
// Loaded by patch2.js; waits for patch4.js.
// ---------- Overlay open switch (Dec 19). OV_OPEN=false = verified players/parents + admin only (re-locked Dec 21) ----------
(function(){const OV_OPEN=false;if(!window.OV||!OV_OPEN)return;
  try{Object.defineProperty(window,'__ovLocked',{configurable:true,get(){return false},set(v){}})}catch(e){}
  const go=()=>{try{const el=document.getElementById('ovl');if(el){el.dataset.h='';if(el.querySelector('.ovmsg'))el.innerHTML=''}if(typeof drawOv==='function')drawOv()}catch(e){}};
  go();setTimeout(go,800);setTimeout(go,2500);setTimeout(go,6000)})();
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
  window.vHome=(function(o){return function(){let h=o.apply(this,arguments);h=h.replace(/<button class="cmhome"[\s\S]*?<\/button>/,'');return h}})(vHome);
  // The "🔐 Is this your team?" box on team pages is for signed-in players/parents only, not the public (Dec 19)
  window.vTeam=(function(o){return function(){let h=o.apply(this,arguments);const myT=(me()||{}).team;if(role()==='public'||(role()==='scorer'&&myT&&myT!==S.team))h=h.replace(/<div class="card"><h2>🔐 Is this your team\?<\/h2>[\s\S]*?data-act="vopen"[^>]*>[^<]*<\/button><\/div><\/div>/,'');return h}})(vTeam);
  // ---------- Site Map (Dec 19): for everyone. Vector SVG below ----------
  // (Dec 21) no Site Map tab in the nav bar; it's opened from the Home card
  const mst=document.createElement('style');mst.textContent='.mapwrap{overflow:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:14px;background:#fff;max-height:78vh;touch-action:pan-x pan-y pinch-zoom}.mapin svg{display:block;width:100%;height:auto}.mapbar{display:flex;align-items:center;gap:8px;margin:2px 0 10px}.mapbar h2{margin:0}.mapbar .sp{flex:1}';document.head.appendChild(mst);
  // vector map (redrawn from Allen's Hickory Point court map), so it stays sharp at any zoom
  const MAPSVG="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 2033 1820\" font-family=\"DejaVu Sans,Verdana,Arial,sans-serif\"><style>.mcn{font-size:44px;font-weight:800;fill:#1d2d3e;text-anchor:middle}.mlb{font-size:24px;font-weight:800;fill:#1d2d3e}.msm{font-size:19px;fill:#4a5866}.mtk{font-size:16px;font-weight:800;fill:#1d2d3e;text-anchor:middle}</style><rect width=\"2033\" height=\"1820\" fill=\"#f7f8f6\"/><rect width=\"2033\" height=\"215\" fill=\"#142a43\"/><rect x=\"58\" y=\"44\" width=\"9\" height=\"122\" rx=\"4\" fill=\"#3fb6b8\"/><text x=\"88\" y=\"76\" font-size=\"27\" font-weight=\"800\" fill=\"#6fd0cf\">p1440 | WINTER CHAMPIONSHIPS</text><text x=\"88\" y=\"138\" font-size=\"50\" font-weight=\"900\" fill=\"#fff\">HICKORY POINT COURT MAP</text><text x=\"88\" y=\"178\" font-size=\"24\" fill=\"#dbe4ec\">Tavares, FL • 21 courts • Tent placement plan</text><rect x=\"10\" y=\"240\" width=\"2013\" height=\"1425\" rx=\"24\" fill=\"#dce5d3\" stroke=\"#c9d6c0\" stroke-width=\"2\"/><path d=\"M28 280 L1050 280 L1140 300 L1168 372 L1150 800 L1115 1050 L1095 1172 L1032 1310 L983 1440 L872 1530 L778 1551 L670 1508 L505 1512 L433 1456 L401 1338 L238 1229 L70 1155 L25 1050 L12 800 Z\" fill=\"#f5e6c8\" stroke=\"#bba98a\" stroke-width=\"3\"/><path d=\"M28 270 L1050 270 Q1185 270 1182 380 L1162 720 L1137 945 L1122 1050 L1102 1172\" fill=\"none\" stroke=\"#9ea4a6\" stroke-width=\"12\"/><path d=\"M28 270 L1050 270 Q1185 270 1182 380 L1162 720 L1137 945 L1122 1050 L1102 1172\" fill=\"none\" stroke=\"#e8ecec\" stroke-width=\"7\"/><rect x=\"667\" y=\"219\" width=\"383\" height=\"49\" rx=\"4\" fill=\"#ecedea\" stroke=\"#9aa0a0\" stroke-width=\"2\"/><text x=\"858\" y=\"239\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"800\" fill=\"#4a5866\">FACILITY BUILDING</text><text x=\"858\" y=\"259\" text-anchor=\"middle\" font-size=\"15\" fill=\"#4a5866\">Restrooms • Water fountain</text><rect x=\"910\" y=\"280\" width=\"98\" height=\"7\" fill=\"#1d2d3e\"/><rect x=\"910\" y=\"573\" width=\"98\" height=\"7\" fill=\"#1d2d3e\"/><rect x=\"910\" y=\"599\" width=\"98\" height=\"7\" fill=\"#1d2d3e\"/><rect x=\"910\" y=\"891\" width=\"98\" height=\"7\" fill=\"#1d2d3e\"/><rect x=\"910\" y=\"917\" width=\"98\" height=\"7\" fill=\"#1d2d3e\"/><rect x=\"910\" y=\"1210\" width=\"98\" height=\"7\" fill=\"#1d2d3e\"/><rect x=\"98\" y=\"333\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"98\" y1=\"430\" x2=\"196\" y2=\"430\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"95\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"192\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"147.0\" y=\"411\" class=\"mcn\">6</text><rect x=\"261\" y=\"333\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"261\" y1=\"430\" x2=\"359\" y2=\"430\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"258\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"355\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"310.0\" y=\"411\" class=\"mcn\">5</text><rect x=\"423\" y=\"333\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"423\" y1=\"430\" x2=\"521\" y2=\"430\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"420\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"517\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"472.0\" y=\"411\" class=\"mcn\">4</text><rect x=\"586\" y=\"333\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#d6ead3\" stroke=\"#6aa36a\" stroke-width=\"3\"/><line x1=\"586\" y1=\"430\" x2=\"684\" y2=\"430\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"583\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"680\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"635.0\" y=\"411\" class=\"mcn\">3</text><rect x=\"748\" y=\"333\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#d6ead3\" stroke=\"#6aa36a\" stroke-width=\"3\"/><line x1=\"748\" y1=\"430\" x2=\"846\" y2=\"430\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"745\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"842\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"797.0\" y=\"411\" class=\"mcn\">2</text><rect x=\"910\" y=\"333\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#d6ead3\" stroke=\"#6aa36a\" stroke-width=\"3\"/><line x1=\"910\" y1=\"430\" x2=\"1008\" y2=\"430\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"907\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"1004\" y=\"424\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"959.0\" y=\"411\" class=\"mcn\">1</text><rect x=\"98\" y=\"651\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"98\" y1=\"748\" x2=\"196\" y2=\"748\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"95\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"192\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"147.0\" y=\"729\" class=\"mcn\">12</text><rect x=\"261\" y=\"651\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"261\" y1=\"748\" x2=\"359\" y2=\"748\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"258\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"355\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"310.0\" y=\"729\" class=\"mcn\">11</text><rect x=\"423\" y=\"651\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"423\" y1=\"748\" x2=\"521\" y2=\"748\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"420\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"517\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"472.0\" y=\"729\" class=\"mcn\">10</text><rect x=\"586\" y=\"651\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"586\" y1=\"748\" x2=\"684\" y2=\"748\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"583\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"680\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"635.0\" y=\"729\" class=\"mcn\">9</text><rect x=\"748\" y=\"651\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"748\" y1=\"748\" x2=\"846\" y2=\"748\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"745\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"842\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"797.0\" y=\"729\" class=\"mcn\">8</text><rect x=\"910\" y=\"651\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"3\"/><line x1=\"910\" y1=\"748\" x2=\"1008\" y2=\"748\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"907\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"1004\" y=\"742\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"959.0\" y=\"729\" class=\"mcn\">7</text><rect x=\"98\" y=\"969\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"98\" y1=\"1066\" x2=\"196\" y2=\"1066\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"95\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"192\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"147.0\" y=\"1047\" class=\"mcn\">18</text><rect x=\"261\" y=\"969\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"261\" y1=\"1066\" x2=\"359\" y2=\"1066\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"258\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"355\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"310.0\" y=\"1047\" class=\"mcn\">17</text><rect x=\"423\" y=\"969\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"423\" y1=\"1066\" x2=\"521\" y2=\"1066\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"420\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"517\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"472.0\" y=\"1047\" class=\"mcn\">16</text><rect x=\"586\" y=\"969\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"586\" y1=\"1066\" x2=\"684\" y2=\"1066\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"583\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"680\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"635.0\" y=\"1047\" class=\"mcn\">15</text><rect x=\"748\" y=\"969\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"748\" y1=\"1066\" x2=\"846\" y2=\"1066\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"745\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"842\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"797.0\" y=\"1047\" class=\"mcn\">14</text><rect x=\"910\" y=\"969\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"910\" y1=\"1066\" x2=\"1008\" y2=\"1066\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"907\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"1004\" y=\"1060\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"959.0\" y=\"1047\" class=\"mcn\">13</text><rect x=\"485\" y=\"1287\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"485\" y1=\"1384\" x2=\"583\" y2=\"1384\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"482\" y=\"1378\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"579\" y=\"1378\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"534.0\" y=\"1365\" class=\"mcn\">21</text><rect x=\"647\" y=\"1287\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"647\" y1=\"1384\" x2=\"745\" y2=\"1384\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"644\" y=\"1378\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"741\" y=\"1378\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"696.0\" y=\"1365\" class=\"mcn\">20</text><rect x=\"810\" y=\"1287\" width=\"98\" height=\"195\" rx=\"3\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"3\"/><line x1=\"810\" y1=\"1384\" x2=\"908\" y2=\"1384\" stroke=\"#1d2d3e\" stroke-width=\"4\" stroke-dasharray=\"5 5\"/><rect x=\"807\" y=\"1378\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><rect x=\"904\" y=\"1378\" width=\"7\" height=\"12\" fill=\"#1d2d3e\"/><text x=\"859.0\" y=\"1365\" class=\"mcn\">19</text><rect x=\"905\" y=\"646\" width=\"108\" height=\"205\" rx=\"4\" fill=\"none\" stroke=\"#17868a\" stroke-width=\"4\"/><line x1=\"85\" y1=\"400\" x2=\"85\" y2=\"440\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M85 400 L63 408 L85 416Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><line x1=\"85\" y1=\"718\" x2=\"85\" y2=\"758\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M85 718 L63 726 L85 734Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><line x1=\"85\" y1=\"1036\" x2=\"85\" y2=\"1076\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M85 1036 L63 1044 L85 1052Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><line x1=\"1022\" y1=\"400\" x2=\"1022\" y2=\"440\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M1022 400 L1044 408 L1022 416Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><line x1=\"1022\" y1=\"1036\" x2=\"1022\" y2=\"1076\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M1022 1036 L1044 1044 L1022 1052Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><line x1=\"471\" y1=\"1354\" x2=\"471\" y2=\"1394\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M471 1354 L449 1362 L471 1370Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><line x1=\"922\" y1=\"1354\" x2=\"922\" y2=\"1394\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M922 1354 L944 1362 L922 1370Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><text x=\"1188\" y=\"574\" font-size=\"27\" font-weight=\"900\" fill=\"#17707a\">TENT ROW</text><text x=\"1188\" y=\"601\" class=\"msm\">Walkway edge</text><text x=\"1188\" y=\"623\" class=\"msm\">All on sand</text><circle cx=\"1105\" cy=\"680\" r=\"20\" fill=\"#fff\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M1092 666 Q1110 678 1100 699 M1090 690 Q1105 672 1124 678\" stroke=\"#1d2d3e\" stroke-width=\"2.5\" fill=\"none\"/><path d=\"M1088 690 Q1092 698 1100 699 Q1096 690 1090 683Z\" fill=\"#2f6fc0\"/><line x1=\"1128\" y1=\"680\" x2=\"1180\" y2=\"680\" stroke=\"#1d2d3e\" stroke-width=\"2\"/><text x=\"1193\" y=\"676\" class=\"mlb\">FRANKLIN</text><text x=\"1193\" y=\"700\" class=\"msm\">Inflatable ball</text><line x1=\"1010\" y1=\"748\" x2=\"1080\" y2=\"748\" stroke=\"#17868a\" stroke-width=\"2.5\" stroke-dasharray=\"7 6\"/><rect x=\"1088\" y=\"732\" width=\"34\" height=\"33\" fill=\"#17a2a6\" stroke=\"#0f6e72\" stroke-width=\"2\"/><path d=\"M1088 732L1122 765M1122 732L1088 765\" stroke=\"#0f6e72\" stroke-width=\"1.5\"/><line x1=\"1124\" y1=\"748\" x2=\"1180\" y2=\"748\" stroke=\"#17868a\" stroke-width=\"2\"/><text x=\"1193\" y=\"746\" class=\"mlb\">p1440</text><text x=\"1193\" y=\"769\" class=\"msm\">10′ × 10′</text><rect x=\"1089\" y=\"771\" width=\"33\" height=\"64\" fill=\"#fff\" stroke=\"#56636f\" stroke-width=\"2\"/><path d=\"M1089 771L1122 835M1122 771L1089 835\" stroke=\"#56636f\" stroke-width=\"1.5\"/><line x1=\"1124\" y1=\"803\" x2=\"1180\" y2=\"803\" stroke=\"#56636f\" stroke-width=\"2\"/><text x=\"1193\" y=\"800\" class=\"mlb\">SLUNKS TENT</text><text x=\"1193\" y=\"823\" class=\"msm\">10′ × 20′</text><rect x=\"1083\" y=\"843\" width=\"39\" height=\"38\" fill=\"#2f78c8\" stroke=\"#1a4c86\" stroke-width=\"2\"/><path d=\"M1083 843L1122 881M1122 843L1083 881\" stroke=\"#1a4c86\" stroke-width=\"1.5\"/><line x1=\"1124\" y1=\"862\" x2=\"1180\" y2=\"862\" stroke=\"#1a4c86\" stroke-width=\"2\"/><text x=\"1193\" y=\"859\" class=\"mlb\">SOLI</text><text x=\"1193\" y=\"882\" class=\"msm\">12′ × 12′</text><rect x=\"1083\" y=\"889\" width=\"39\" height=\"38\" fill=\"#2f78c8\" stroke=\"#1a4c86\" stroke-width=\"2\"/><path d=\"M1083 889L1122 927M1122 889L1083 927\" stroke=\"#1a4c86\" stroke-width=\"1.5\"/><line x1=\"1124\" y1=\"908\" x2=\"1180\" y2=\"908\" stroke=\"#1a4c86\" stroke-width=\"2\"/><text x=\"1193\" y=\"905\" class=\"mlb\">SOLI</text><text x=\"1193\" y=\"928\" class=\"msm\">12′ × 12′</text><text x=\"1167\" y=\"999\" font-size=\"20\" font-weight=\"800\" fill=\"#4a5866\">SOUTH ↓</text><rect x=\"1448\" y=\"456\" width=\"256\" height=\"920\" rx=\"14\" fill=\"#9aa5ab\" stroke=\"#76838a\" stroke-width=\"3\"/><rect x=\"1460\" y=\"470\" width=\"164\" height=\"890\" rx=\"8\" fill=\"#b8c1c4\"/><line x1=\"1637\" y1=\"515\" x2=\"1637\" y2=\"1340\" stroke=\"#fff\" stroke-width=\"3\" stroke-dasharray=\"20 14\"/><text x=\"1576\" y=\"492\" text-anchor=\"middle\" font-size=\"25\" font-weight=\"900\" fill=\"#1d2d3e\">VENDOR ROAD</text><text x=\"1466\" y=\"537\" font-size=\"20\" font-weight=\"800\" fill=\"#3e4c58\">Vendor trucks</text><rect x=\"1475\" y=\"643\" width=\"128\" height=\"60\" rx=\"6\" fill=\"#1d2d3e\"/><rect x=\"1469\" y=\"637\" width=\"128\" height=\"60\" rx=\"6\" fill=\"#ead9c6\" stroke=\"#56636f\" stroke-width=\"2\"/><rect x=\"1570\" y=\"643\" width=\"20\" height=\"48\" rx=\"3\" fill=\"#cfe0e6\" stroke=\"#56636f\"/><text x=\"1520\" y=\"663\" class=\"mtk\">COFFEE</text><text x=\"1520\" y=\"682\" class=\"mtk\">TRUCK</text><rect x=\"1475\" y=\"768\" width=\"128\" height=\"60\" rx=\"6\" fill=\"#1d2d3e\"/><rect x=\"1469\" y=\"762\" width=\"128\" height=\"60\" rx=\"6\" fill=\"#e3d3ee\" stroke=\"#56636f\" stroke-width=\"2\"/><rect x=\"1570\" y=\"768\" width=\"20\" height=\"48\" rx=\"3\" fill=\"#cfe0e6\" stroke=\"#56636f\"/><text x=\"1520\" y=\"788\" class=\"mtk\">AÇAÍ</text><text x=\"1520\" y=\"807\" class=\"mtk\">TRUCK</text><rect x=\"1475\" y=\"893\" width=\"128\" height=\"60\" rx=\"6\" fill=\"#1d2d3e\"/><rect x=\"1469\" y=\"887\" width=\"128\" height=\"60\" rx=\"6\" fill=\"#f6d6b4\" stroke=\"#56636f\" stroke-width=\"2\"/><rect x=\"1570\" y=\"893\" width=\"20\" height=\"48\" rx=\"3\" fill=\"#cfe0e6\" stroke=\"#56636f\"/><text x=\"1520\" y=\"913\" class=\"mtk\">FOOD</text><text x=\"1520\" y=\"932\" class=\"mtk\">TRUCK</text><rect x=\"1724\" y=\"456\" width=\"271\" height=\"920\" rx=\"14\" fill=\"#d5dcdf\" stroke=\"#9aa5ab\" stroke-width=\"3\"/><text x=\"1859\" y=\"492\" text-anchor=\"middle\" font-size=\"25\" font-weight=\"900\" fill=\"#1d2d3e\">PARKING</text><rect x=\"1820\" y=\"530\" width=\"79\" height=\"81\" rx=\"6\" fill=\"#557a8e\"/><text x=\"1859\" y=\"590\" text-anchor=\"middle\" font-size=\"58\" font-weight=\"900\" fill=\"#fff\">P</text><path d=\"M1814 655 V1245 M1904 655 V1245\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 655 H1814 M1904 655 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 739 H1814 M1904 739 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 823 H1814 M1904 823 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 907 H1814 M1904 907 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 991 H1814 M1904 991 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 1075 H1814 M1904 1075 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 1159 H1814 M1904 1159 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M1741 1243 H1814 M1904 1243 H1978\" stroke=\"#fff\" stroke-width=\"3\"/><text x=\"1859\" y=\"1342\" text-anchor=\"middle\" font-size=\"20\" fill=\"#3e4c58\">Parking area</text><text x=\"1721\" y=\"1414\" text-anchor=\"middle\" font-size=\"19\" fill=\"#56636f\">Road, parking &amp; vendors shown schematically</text><text x=\"70\" y=\"1622\" font-size=\"18\" fill=\"#3e4c58\">0</text><text x=\"124\" y=\"1622\" font-size=\"18\" fill=\"#3e4c58\">20  40 ft</text><path d=\"M71 1636 H200\" stroke=\"#1d2d3e\" stroke-width=\"6\"/><path d=\"M136 1636 H200\" stroke=\"#fff\" stroke-width=\"3\"/><path d=\"M71 1626 V1645 M136 1626 V1645 M200 1626 V1645\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><text x=\"1990\" y=\"1640\" text-anchor=\"end\" font-size=\"19\" fill=\"#56636f\">Site geometry estimated from aerial</text><rect x=\"33\" y=\"1687\" width=\"1967\" height=\"103\" rx=\"16\" fill=\"#fff\" stroke=\"#e1e5e7\" stroke-width=\"2\"/><text x=\"57\" y=\"1722\" font-size=\"19\" font-weight=\"800\" fill=\"#56636f\">COURT KEY</text><rect x=\"57\" y=\"1739\" width=\"30\" height=\"30\" rx=\"4\" fill=\"#d6ead3\" stroke=\"#6aa36a\" stroke-width=\"1.5\"/><text x=\"99\" y=\"1762\" font-size=\"23\" font-weight=\"800\" fill=\"#1d2d3e\">14U</text><rect x=\"218\" y=\"1739\" width=\"30\" height=\"30\" rx=\"4\" fill=\"#f2cbcd\" stroke=\"#c9727a\" stroke-width=\"1.5\"/><text x=\"260\" y=\"1762\" font-size=\"23\" font-weight=\"800\" fill=\"#1d2d3e\">18U</text><rect x=\"380\" y=\"1739\" width=\"30\" height=\"30\" rx=\"4\" fill=\"#cbdaf0\" stroke=\"#7f9fcf\" stroke-width=\"1.5\"/><text x=\"422\" y=\"1762\" font-size=\"23\" font-weight=\"800\" fill=\"#1d2d3e\">16U</text><rect x=\"575\" y=\"1750\" width=\"51\" height=\"6\" fill=\"#1d2d3e\"/><text x=\"640\" y=\"1762\" font-size=\"23\" font-weight=\"800\" fill=\"#1d2d3e\">Fencing</text><line x1=\"1128\" y1=\"1731\" x2=\"1128\" y2=\"1771\" stroke=\"#1d2d3e\" stroke-width=\"3\"/><path d=\"M1128 1731 L1150 1739 L1128 1747Z\" fill=\"#f0a33a\" stroke=\"#a8691a\" stroke-width=\"1.5\"/><text x=\"1163\" y=\"1762\" font-size=\"23\" font-weight=\"800\" fill=\"#1d2d3e\">Flag</text></svg>";
  S.mz=S.mz||1;
  function vMap(){const z=S.mz||1;
    return`<div class="mapbar"><button class="btn" data-act="go" data-v="home">‹ Back</button><h2>🗺️ Site Map</h2><span class="sp"></span><button class="btn" data-act="mapz" data-z="-">−</button><button class="btn" data-act="mapz" data-z="+">+</button></div>`+
      `<div class="mapwrap" role="img" aria-label="Hickory Point court map: courts 1–3 14U, 4–12 18U, 13–21 16U, tent row, restrooms, vendor trucks and parking"><div class="mapin" style="width:${Math.round(z*100)}%">${MAPSVG}</div></div><div class="sm mut" style="margin-top:6px">Courts 1–3 14U · 4–12 18U · 13–21 16U. Pinch or use + / − to zoom.</div>`}
  A.mapz=d=>{S.mz=Math.max(1,Math.min(4,(S.mz||1)*(d.z==='+'?1.5:1/1.5)));const w=document.querySelector('.mapwrap .mapin');if(w)w.style.width=Math.round(S.mz*100)+'%';else render()};
  window.vHome=(function(o){return function(){if(S.view==='map')return vMap();let h=o.apply(this,arguments);if(S.div!=null&&divs().includes(S.div))return h;
    const card=`<button class="cmhome" data-act="go" data-v="map"><span class="i">🗺️</span><span class="sp"><div class="t">Site Map</div><div class="s">Courts, tents, restrooms, food trucks &amp; parking</div></span><span class="mut" style="font-size:22px">›</span></button>`;
    const m=h.match(/<button class="cmhome"[\s\S]*?<\/button>/);if(m){const j=h.indexOf(m[0])+m[0].length;return h.slice(0,j)+card+h.slice(j)}
    const i=h.indexOf('<div class="hero">');return i<0?card+h:h.slice(0,i)+card+h.slice(i)}})(vHome);
  // ---------- p1440 APP paused (Dec 19): no home box, no tab, no memo banner. Data stays saved; delete this block to bring it back ----------
  {const i=VIEWS.findIndex(v=>v[0]==='comm');if(i>=0)VIEWS.splice(i,1)}
  window.render=(function(o){return function(){if(S.view==='comm')S.view='home';const r=o.apply(this,arguments);const bn=document.getElementById('cmban');if(bn)bn.remove();document.body.classList.remove('appmode');return r}})(render);
  if(A.cmopen)A.cmopen=()=>A.go({v:'home'});
  // ---------- p1440 logo in the header (Dec 19), "Live" stays to the right. Falls back to the word p1440 if the image can't load ----------
  {const lg=document.querySelector('header .logo');if(lg&&!lg.querySelector('img')){const st=document.createElement('style');st.textContent='header .logo{display:flex;align-items:center;gap:6px}header .logo img{height:30px;width:auto;display:block}';document.head.appendChild(st);
    lg.innerHTML='<img src="https://p1440.com/wp-content/uploads/2026/09/logo-menu-p1440-200.png" alt="p1440" onerror="this.outerHTML=\'p1440\'"><span>Live</span>'}}
  // ---------- Super admin: add / replace a player on the Team Page (last-second drops) (Dec 19) ----------
  const plNames=t=>String((t&&t.name)||'').split(' / ').map(x=>x.trim()).filter(Boolean);
  const nk=x=>String(x||'').trim().toLowerCase();
  function addPlCard(id){const t=(C().teams||[]).find(t=>t.id===id);if(!t)return'';const ns=plNames(t);
    if(S.addpl!==id)return`<div class="card"><div style="display:flex;align-items:center;gap:8px"><div style="flex:1"><b>⭐ Roster change</b><div class="sm mut">Super admin only. Swap in a player if someone drops.</div></div><button class="btn pri" data-act="aplopen" data-id="${id}">➕ Add player</button></div>${(t.subs||[]).map(x=>`<div class="sm mut" style="margin-top:6px">${esc(x.in)} replaced ${esc(x.out||'—')} · ${new Date(x.at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</div>`).join('')}</div>`;
    const inp=(k,ph,mode)=>`<input type="text" id="apl_${k}" placeholder="${ph}" autocomplete="off"${mode?` inputmode="${mode}"`:''} style="margin-bottom:6px">`;
    return`<div class="card"><h2>➕ Add player</h2>
      <label class="f">Replaces</label><select id="apl_rep" style="margin-bottom:8px">${ns.map((n,i)=>`<option value="${i}">${esc(n)}</option>`).join('')}<option value="x">Nobody, add as an extra player</option></select>
      <div class="sm b" style="margin:4px 0">Player</div>${inp('pf','Player first name')}${inp('pl','Player last name')}${inp('pp','Player phone','tel')}${inp('pe','Player email','email')}
      <div class="sm b" style="margin:4px 0">Parent</div>${inp('af','Parent first name')}${inp('ap','Parent phone','tel')}${inp('ae','Parent email','email')}
      <div class="btns"><button class="btn pri" data-act="aplsave" data-id="${id}">Save</button><button class="btn" data-act="aplclose">Cancel</button></div></div>`}
  A.aplopen=d=>{if(!superView())return;S.addpl=d.id;if(S.contacts===undefined)loadContacts();render()};
  A.aplclose=()=>{S.addpl=null;render()};
  A.aplsave=async d=>{if(!superView())return;const v=k=>((document.getElementById('apl_'+k)||{}).value||'').trim();
    const first=v('pf'),last=v('pl');if(!first||!last){toast('Enter the player’s first and last name');return}
    const name=first+' '+last,rep=v('rep');
    // always re-read contacts from the server right before saving, so a failed load can never wipe other teams
    let fresh;try{fresh=await store.getContacts(adminCode())}catch(e){fresh=null}
    if(!fresh||typeof fresh!=='object'||Array.isArray(fresh)){toast('Could not load contacts. Check your connection and try again.');return}
    const c=clone(C()),t=(c.teams||[]).find(t=>t.id===d.id);if(!t)return;const ns=plNames(t);let out='';
    if(rep!=='x'&&ns[+rep]!=null){out=ns[+rep];ns[+rep]=name}else ns.push(name);
    t.name=ns.join(' / ');t.subs=(t.subs||[]).concat([{in:name,out,at:Date.now()}]);
    const ct=clone(fresh);if(!ct.teams||typeof ct.teams!=='object'||Array.isArray(ct.teams))ct.teams={};const L=(ct.teams[d.id]||[]).slice();
    const rec={name,first,last,phone:v('pp'),email:v('pe'),parentFirst:v('af'),parent:v('ap'),parentEmail:v('ae'),added:Date.now()};
    const i=out?L.findIndex(p=>nk(p.name)===nk(out)):-1;if(i>=0)L[i]=rec;else L.push(rec);ct.teams[d.id]=L;
    try{await store.saveContacts(adminCode(),ct);S.contacts=ct}catch(e){toast('Contacts not saved: '+((e&&e.message)||'try again'));return}
    S.addpl=null;saveCfg(c);toast(out?`✓ ${name} replaced ${out}`:`✓ ${name} added`)};
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);if(!superView()||!S.team)return h;const k='<div class="card"',i=h.indexOf(k),j=i<0?-1:h.indexOf(k,i+1);const x=addPlCard(S.team);return j<0?h+x:h.slice(0,j)+x+h.slice(j)}})(vTeam);

  // ---------- Round 2+ pools keep each team's finish, e.g. "18U Pool 1 1st" (Dec 19) ----------
  window.poolCard=(function(o){return function(p){let h=o.apply(this,arguments);try{(p.slots||[]).forEach((sl,i)=>{if(!sl||!sl.p)return;const id=slotTeam(p,i);const q=pool(sl.p);if(!id||!q)return;
      // put the tag on the line under the name, wherever that line starts (admin rows have a 📞 button in between)
      const k='data-act="team" data-id="'+id+'">',at=h.indexOf(k);if(at<0)return;const j=h.indexOf('<br>',at);if(j<0)return;
      h=h.slice(0,j+4)+'<span class="chip fin">'+esc(q.name+' '+ord(sl.place))+'</span> '+h.slice(j+4)})}catch(e){}return h}})(poolCard);
  {const st=document.createElement('style');st.textContent='.chip.fin{background:#e6f4f4;color:#17707a;font-weight:700}';document.head.appendChild(st)}

  // ---------- "All pools" view: second ad between pools 9 & 10 (Round 2 in 18U/16U: 4th-place finishers start at pool 10) (Dec 19) ----------
  window.vDiv=(function(o){return function(){let h=o.apply(this,arguments);try{if(S.pool||String(S.rnd||'').startsWith('b:'))return h;
      const k='<div class="pov">';let at=-1;for(let n=0;n<10;n++){at=h.indexOf(k,at+1);if(at<0)return h}
      const f=adCard('ad1'),sl=adCard('ad2');if(f&&sl){const e=h.lastIndexOf(f);if(e>at)h=h.slice(0,e)+sl+h.slice(e+f.length)}// keep the ads alternating: Slunks, Franklin, Slunks
      return h.slice(0,at)+f+h.slice(at)}catch(e){return h}}})(vDiv);

  // ---------- Courts tab: ✕ on each flag to close it out once it's settled (Dec 19) ----------
  // Closed flags are remembered on this phone for 2 hours; if the same problem is still there after that, it comes back.
  const FXK='p1440flagx',FXT=2*3600e3;
  const fxGet=()=>{let o={};try{o=JSON.parse(localStorage.getItem(FXK)||'{}')||{}}catch(e){}const t=Date.now();Object.keys(o).forEach(k=>{if(t-o[k]>FXT)delete o[k]});return o};
  const fxSet=o=>{try{localStorage.setItem(FXK,JSON.stringify(o))}catch(e){}};
  const fkey=f=>{const t=String(f.txt||'');const bs=(t.match(/<b>[\s\S]*?<\/b>/g)||[]).join('|').replace(/<[^>]+>/g,'');
    const kind=t.replace(/<[^>]+>/g,' ').replace(/[\d:]+/g,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,4).join(' ');return f.c+'|'+f.lvl+'|'+kind+'|'+bs};
  {const st=document.createElement('style');st.textContent='.flag .fx{margin-left:auto;flex:none;border:0;background:rgba(0,0,0,.07);border-radius:99px;width:28px;height:28px;font-size:14px;line-height:28px;padding:0;color:inherit}.flaghd{display:flex;align-items:center;gap:8px}.flaghd h2{margin:0}.flaghd .sp{flex:1}';document.head.appendChild(st)}
  window.vCourts=function(){const F=visFlags();const dx=fxGet();const shown=F.filter(f=>!dx[fkey(f)]);const closed=F.length-shown.length;const f0=cfGet();
    const lab=f0.mode==='all'?'':' · '+(f0.mode==='div'?esc(f0.div):'Ct '+(f0.courts||[]).join(', '));
    let h=cfBar()+`<div class="card"><div class="flaghd"><h2>Flags${lab}</h2><span class="sp"></span>${shown.length>1?`<button class="btn" data-act="flagxall">✕ Close all</button>`:''}${closed?`<button class="btn" data-act="flagall">Show ${closed} closed</button>`:''}</div>`+
      (shown.length?shown.map(f=>`<div class="flag f-${f.lvl}"><span class="dot"></span><div>${f.txt}</div><button class="fx" data-act="flagx" data-k="${esc(encodeURIComponent(fkey(f)))}" aria-label="Close flag">✕</button></div>`).join('')
        :F.length?'<div class="okline">All flags closed.</div>':'<div class="okline">All clear: no waiting courts, work conflicts or long timeouts.</div>')+`</div>`;
    return h+ctNote()+vGrid()};
  A.flagx=d=>{const o=fxGet();o[decodeURIComponent(d.k)]=Date.now();fxSet(o);renderNav();render()};
  A.flagall=()=>{fxSet({});renderNav();render()};
  A.flagxall=()=>{const o=fxGet();visFlags().forEach(f=>{o[fkey(f)]=Date.now()});fxSet(o);renderNav();render()};
  // Courts tab red count = flags still open on this phone
  window.renderNav=(function(o){return function(){const r=o.apply(this,arguments);try{const cb=document.querySelector('#nav button[data-v="courts"] .cnt');if(cb){const dx=fxGet();const n=visFlags().filter(f=>!dx[fkey(f)]).length;if(n)cb.textContent=n;else cb.remove()}}catch(e){}return r}})(renderNav);

  // ---------- Admin: ✏️ quick score edit from the pool page and match screen (works on locked pools) (Dec 19) ----------
  {const st=document.createElement('style');st.textContent='#qe{position:fixed;inset:0;background:rgba(10,25,40,.55);z-index:9999;display:flex;align-items:flex-end;justify-content:center}#qe .sh{background:#fff;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:16px 16px 22px;max-height:92vh;overflow:auto}#qe table{width:100%;border-collapse:collapse;margin:8px 0}#qe td{padding:4px 3px}#qe td.n{font-weight:700;font-size:14px;line-height:1.2}#qe input{width:54px;text-align:center;font-size:20px;font-weight:800;padding:8px 2px}#qe th{font-size:12px;color:var(--mut);font-weight:700}.qeb{border:1px solid var(--line);background:#fff;border-radius:99px;padding:3px 10px;font-size:12.5px;font-weight:700;color:var(--deep);margin-left:6px}';document.head.appendChild(st)}
  function qeOpen(id){const mi=findMatch(id);if(!mi||!isAdmin())return;const m=mi.m||{};const sets=(m.sets||[]).concat([[0,0],[0,0],[0,0]]).slice(0,3);
    const v=x=>x?String(x):'';const cell=(i,k)=>`<input type="text" inputmode="numeric" pattern="[0-9]*" id="qe_${i}_${k}" value="${v(sets[i][k])}" maxlength="2">`;
    const row=(k,nm)=>`<tr><td class="n">${esc(nm)}</td>${[0,1,2].map(i=>`<td>${cell(i,k)}</td>`).join('')}</tr>`;
    let el=document.getElementById('qe');if(!el){el=document.createElement('div');el.id='qe';document.body.appendChild(el)}
    el.innerHTML=`<div class="sh"><h3 style="margin:0">✏️ Edit score</h3><div class="sm mut">${esc(mi.p.name)} · ${esc(isBr(mi.p)?mi.d.lab:'M'+mi.n)}${poolLocked&&poolLocked(mi.p)?' · 🔒 locked pool (admin can still edit)':''}</div>
      <table><tr><th></th><th>Set 1</th><th>Set 2</th><th>Set 3</th></tr>${row(0,mi.aL||tname(mi.a))}${row(1,mi.bL||tname(mi.b))}</table>
      <div class="btns" style="margin-top:4px"><button class="btn" data-act="qeflip">⇄ Flip scores</button></div>
      <div class="sm mut" style="margin:6px 0 2px">Flip swaps every set between the two teams. Leave Set 3 blank if it wasn't played.</div>
      <div class="btns"><button class="btn pri" data-act="qesave" data-id="${esc(id)}">Save</button><button class="btn" data-act="qeclose">Cancel</button></div></div>`;
    el.onclick=e=>{if(e.target===el)qeClose()}}
  function qeClose(){const el=document.getElementById('qe');if(el)el.remove()}
  A.qeopen=d=>qeOpen(d.id);A.qeclose=qeClose;
  A.qeflip=()=>{[0,1,2].forEach(i=>{const a=document.getElementById('qe_'+i+'_0'),b=document.getElementById('qe_'+i+'_1');if(a&&b){const t=a.value;a.value=b.value;b.value=t}})};
  A.qesave=d=>{const mi=findMatch(d.id);if(!mi||!isAdmin())return;const g=(i,k)=>{const x=((document.getElementById('qe_'+i+'_'+k)||{}).value||'').replace(/\D/g,'');return x===''?0:Math.min(99,+x)};
    const sets=[0,1,2].map(i=>[g(i,0),g(i,1)]);const wasFinal=!!(mi.m&&mi.m.finishedAt);const t=tally({sets});
    if(wasFinal&&!t.done){toast('These scores don’t finish the match. Check each set (someone needs 2 sets).');return}
    editMatch(d.id,m=>{m.sets=sets;if(!m.startedAt)m.startedAt=now();if(t.done&&!m.finishedAt&&wasFinal)m.finishedAt=now();m.qedit=(m.qedit||0)+1});
    qeClose();toast('✓ Score saved: '+sets.filter(s=>s[0]||s[1]).map(s=>s[0]+'-'+s[1]).join(', '))};
  // ✏️ on each started/finished match row on the pool page (admin only)
  window.vPools=(function(o){return function(){let h=o.apply(this,arguments);if(!isAdmin())return h;
    return h.replace(/(<div class="mrow[^"]*" data-act="open" data-id="([^"]+)"><div class="h">[\s\S]*?)(<\/div>)/g,(all,pre,id,end)=>{const mi=findMatch(id);if(!mi||mi.st==='up')return all;return pre+`<button class="qeb" data-act="qeopen" data-id="${esc(id)}">✏️ Edit</button>`+end})}})(vPools);
  // and next to "Reopen to correct" on the match screen
  window.vScore=(function(o){return function(){let h=o.apply(this,arguments);if(!isAdmin())return h;const k='data-act="reopen" data-id="';const i=h.indexOf(k);if(i<0)return h;const id=h.slice(i+k.length,h.indexOf('"',i+k.length));const e=h.indexOf('</button>',i)+9;
    return h.slice(0,e)+`<button class="btn pri" data-act="qeopen" data-id="${esc(id)}">✏️ Quick edit</button>`+h.slice(e)}})(vScore);

  // ---------- Scorer screen: 🎥 links, ✏️ notes and the 🎥 ✏️ button go to the BOTTOM of each team panel so scores and buttons line up (Dec 19) ----------
  {const st=document.createElement('style');st.textContent='.tinfo2{margin-top:10px;padding-top:8px;border-top:1px dashed var(--line);text-align:center}.tinfo2 .tbadge{display:inline-block;margin:2px}';document.head.appendChild(st)}
  window.vScore=(function(o){return function(){const h=o.apply(this,arguments);if(h.indexOf('class="tp ')<0)return h;try{const w=document.createElement('div');w.innerHTML=h;
      w.querySelectorAll('.sb .tp').forEach(tp=>{const pm=tp.querySelector('.pm');if(!pm)return;const box=document.createElement('div');box.className='tinfo2';
        tp.querySelectorAll('.nm .tbadge').forEach(a=>box.appendChild(a));const lk=tp.querySelector(':scope > .look');if(lk)box.appendChild(lk);
        const eb=tp.querySelector('button[data-act="tinfo"]');if(eb){const wrap=eb.parentElement&&eb.parentElement.parentElement===tp?eb.parentElement:eb;box.appendChild(wrap)}
        if(box.childNodes.length)tp.appendChild(box)});
      return w.innerHTML}catch(e){return h}}})(vScore);

  // ---------- Playoff labels: "Round of 16 (5)", "Quarterfinal (2)", "Play-in (1)", "Consolation (3)" (Dec 19) ----------
  const relab=L=>{(L||[]).forEach(d=>{if(d&&typeof d.lab==='string'){const m=d.lab.match(/^(Play-in|Round 1|Round of \d+|Quarterfinal|Semifinal|Consolation) (\d+)$/);if(m)d.lab=m[1]+' ('+m[2]+')'}});return L};
  window.bracketDefs=(function(o){return function(){return relab(o.apply(this,arguments))}})(bracketDefs);
  window.consDefs=(function(o){return function(){return relab(o.apply(this,arguments))}})(consDefs);
  bump();

  // ---------- Admin view: playoff bracket rows show where each seed came from, short code like "1stP1" (Dec 19) ----------
  {const st=document.createElement('style');st.textContent='.br .org{margin-left:auto;flex:none;padding-left:6px;font-size:12px;font-weight:800;color:#17707a;background:#e6f4f4;border-radius:6px;padding:1px 5px}';document.head.appendChild(st)}
  const pnum=q=>{const m=String((q&&q.name)||'').match(/(\d+)\s*$/);return m?m[1]:''};
  function seedCode(p,i){const sl=(p.slots||[])[i];if(!sl)return'';try{
      if(sl.p){const q=pool(sl.p);return q?ord(sl.place)+'P'+pnum(q):''}
      if(sl.rank){const r=rankTable(sl);const row=r&&r.rows&&r.rows[sl.i];return row&&row.pool?ord(sl.place||2)+'P'+pnum(row.pool):''}}catch(e){}return''}
  window.bracketView=(function(o){return function(p){let h=o.apply(this,arguments);if(!isAdmin()||!p||p.format!=='bracket')return h;
    return h.replace(/(<span class="sd">(\d+)<\/span><span class="nm">[^<]*<\/span>)/g,(all,x,n)=>{const c=seedCode(p,+n-1);return c?x+`<span class="org">${esc(c)}</span>`:all})}})(bracketView);

  // ---------- Team Page schedule: once a WORK match is over, show just "Work" (court + time stay on the left), no team names (Dec 19) ----------
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);if(h.indexOf('sched-row')<0)return h;try{const w=document.createElement('div');w.innerHTML=h;let ch=false;
      w.querySelectorAll('.sched-row[data-id]').forEach(r=>{const b=r.querySelector('.sp > .b');if(!b||!b.querySelector('.pill.p-ready')||!/^\s*Work\b/.test(b.textContent))return;
        const mi=findMatch(r.dataset.id);if(!mi||mi.st!=='final')return;b.innerHTML='<span class="pill p-ready">Work</span> <span class="sm mut">Done</span>';ch=true});
      return ch?w.innerHTML:h}catch(e){return h}}})(vTeam);

  // ---------- Sign In page (Dec 21: players may use a parent's phone & email): privacy policy link + 14U players must have a parent sign in (Dec 20) ----------
  const PRIV='https://p1440.com/privacy-policy/';
  const teamDiv=id=>((C().teams||[]).find(t=>t.id===id)||{}).div||'';
  window.vGate=(function(o){return function(){let h=o.apply(this,arguments);
    h=h.replace(/Players under 13: please have a parent fill this in\.[^<]*/,'<b>14U players: please have a parent sign in.</b> We use your name, phone and email to know who’s scoring and to reach you about this event. By signing in you agree to the <a href="'+PRIV+'" target="_blank" rel="noopener" data-trk="Privacy policy">p1440 Privacy Policy</a>.');
    h=h.replace(/(<label class="f">Mobile phone<\/label>)/,'<label class="f">Mobile phone <span class="mut" style="font-weight:500">(players can use a parent’s phone &amp; email)</span></label>');
    return h}})(vGate);
  if(A.join)A.join=(function(o){return function(){const r=((document.getElementById('g_role')||{}).value||''),t=((document.getElementById('g_team')||{}).value||'');
    if(r==='Player'&&teamDiv(t)==='14U'){toast('14U players: please have a parent sign in for you');const el=document.getElementById('g_role');if(el)el.focus();return}
    return o.apply(this,arguments)}})(A.join);

  // ---------- Tiebreaks (Dec 21): same record → head-to-head (if they played), then SET RATIO, then POINT DIFFERENTIAL, then seed ----------
  {const baseStandings=function(p){const k='st:'+p.id;if(k in memo)return memo[k];memo[k]={rows:[],complete:false};if(isBr(p))return memo[k];
    const n=psize(p);const st={};
    for(let i=0;i<n;i++){const id=slotTeam(p,i);if(id)st[id]={id,seed:i+1,w:0,l:0,sw:0,sl:0,pf:0,pa:0}}
    const res=defs(p).map(d=>result(p,d.n));const complete=res.every(Boolean)&&Object.keys(st).length===n;
    res.forEach(r=>{if(!r)return;const W=st[r.winner],L=st[r.loser];if(!W||!L)return;W.w++;L.l++;
      if(r.t.forfeit){W.sw+=2;L.sl+=2;return}
      const A=st[r.a],B=st[r.b];let a2=0,b2=0;
      for(let i=0;i<3;i++){const s=r.m.sets[i]||[0,0];const w=setWinner(s,i);if(!w)break;A.pf+=s[0];A.pa+=s[1];B.pf+=s[1];B.pa+=s[0];
        if(w==='A'){A.sw++;B.sl++;a2++}else{B.sw++;A.sl++;b2++}if(a2===2||b2===2)break}});
    const ratio=x=>x.sl===0?(x.sw>0?1e9:0):x.sw/x.sl;
    const h2h=(x,y)=>{const r=res.find(r=>r&&((r.a===x.id&&r.b===y.id)||(r.a===y.id&&r.b===x.id)));return r?(r.winner===x.id?-1:1):0};
    const pd=x=>x.pf-x.pa;
    const rest=(x,y)=>(ratio(y)-ratio(x))||(pd(y)-pd(x))||(x.seed-y.seed);
    let rows=Object.values(st);
    if(complete){
      if(p.format==='mod'){const r3=res[2],r4=res[3];const mids=[st[r4.loser],st[r3.winner]].sort((x,y)=>h2h(x,y)||rest(x,y));rows=[st[r4.winner],...mids,st[r3.loser]]}
      else{rows.sort((x,y)=>y.w-x.w);const out=[];let i=0;while(i<rows.length){let j=i;while(j<rows.length&&rows[j].w===rows[i].w)j++;const g=rows.slice(i,j);
        g.sort(g.length===2?(x,y)=>h2h(x,y)||rest(x,y):rest);out.push(...g);i=j}rows=out}
      rows.forEach((r,i)=>r.place=i+1);
    }else rows.sort((x,y)=>(y.w-x.w)||(x.l-y.l)||(x.seed-y.seed));
    return memo[k]={rows,complete}};
   // keep the withdrawn-team rule from patch.js on top
   window.standings=function(p){const r=baseStandings(p);const W=wdSet();if(!W.size||r._wd||!r.rows||!r.rows.length)return r;r._wd=1;
     const frozen=wdList().some(x=>(x.keep||[]).includes(p.id));if(frozen)return r;
     const keep=r.rows.filter(x=>!W.has(x.id)),out=r.rows.filter(x=>W.has(x.id));if(!out.length)return r;r.rows=keep.concat(out);if(r.complete)r.rows.forEach((x,i)=>x.place=i+1);return r};
   // 2nd-place ranking: Round 1 + Round 2 record, then head-to-head (2 tied teams that played), then set ratio, then point differential, then p1440 points, then TruVolley
   window.rankTable=function(s){const k='rk:'+(s.pools||[]).join(',');if(memo[k])return memo[k];const rows=[];let complete=true;
     (s.pools||[]).forEach(pid=>{const q=pool(pid);if(!q){complete=false;return}const st=standings(q);if(!st.complete){complete=false;return}const id=(st.rows[(s.place||2)-1]||{}).id;if(id)rows.push({...dayRecord(id,poolDay(q)),pool:q})});
     const pct=x=>x.w+x.l?x.w/(x.w+x.l):0,sr=x=>x.sl?x.sw/x.sl:(x.sw?1e9:0),pr=x=>x.pa?x.pf/x.pa:(x.pf?1e9:0),pd=x=>x.pf-x.pa,tv=x=>+(((C().teams||[]).find(t=>t.id===x.id)||{}).tv||0);
     const pts=x=>parseFloat(String(((C().teams||[]).find(t=>t.id===x.id)||{}).pts||'').replace(/[^0-9.]/g,''))||0;
     const day=rows.length?poolDay(rows[0].pool):null;
     const h2h=(x,y)=>{let w=0;P().filter(q=>!isBr(q)&&poolDay(q)===day).forEach(q=>defs(q).forEach(d=>{const r=result(q,d.n);if(r&&((r.a===x.id&&r.b===y.id)||(r.a===y.id&&r.b===x.id)))w=r.winner===x.id?-1:1}));return w};
     const rest=(a,b)=>(sr(b)-sr(a))||(pd(b)-pd(a))||(pts(b)-pts(a))||(tv(b)-tv(a));
     rows.sort((a,b)=>pct(b)-pct(a));const out=[];let i=0;while(i<rows.length){let j=i;while(j<rows.length&&pct(rows[j])===pct(rows[i]))j++;const g=rows.slice(i,j);g.sort(g.length===2?(a,b)=>h2h(a,b)||rest(a,b):rest);out.push(...g);i=j}
     return memo[k]={rows:out,complete,pct,sr,pr,pd}};
   // 2nd-place standings card: Sets as won-lost (with ratio) and point differential
   window.secondsCard=(function(o){return function(d){let h=o.apply(this,arguments);if(h.indexOf('<table class="st">')<0)return h;try{
       const sp=P().filter(p=>p.div===d&&isBr(p)).flatMap(p=>(p.slots||[]).filter(s=>s&&s.rank));const R=rankTable(sp[0]);const by={};R.rows.forEach(x=>by[x.id]=x);
       const f=v=>v>=1e9?'∞':v.toFixed(2);const sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
       h=h.replace('<th class="n">Sets</th><th class="n">Pts</th>','<th class="n">Sets</th><th class="n">Pt diff</th>');
       h=h.replace('then set ratio, then point ratio, then p1440 points','then head-to-head (if they played each other), then set ratio, then point differential, then p1440 points');
       const w=document.createElement('div');w.innerHTML=h;
       w.querySelectorAll('table.st tr').forEach(tr=>{const a=tr.querySelector('.tlink[data-id]');if(!a)return;const x=by[a.dataset.id];if(!x)return;const td=tr.querySelectorAll('td.n');if(td.length<3)return;
         td[1].innerHTML=`${x.sw}-${x.sl}<div class="sm mut">${f(R.sr(x))}</div>`;td[2].innerHTML=sg(x.pf-x.pa)});
       return w.innerHTML}catch(e){return h}}})(secondsCard);
   window.tieNote=function(p){const f=p.format;const R='set ratio (sets won ÷ sets lost), then point differential (points scored minus points allowed), then original seed';
     let t='';if(f==='mod')t=`The Winners match winner finishes 1st and the Losers match loser finishes 4th. The two 1-1 teams don’t play each other, so 2nd vs 3rd goes to ${R}.`;
     else if(f==='rr'||f==='rr4'||f==='rr5')t=`Most wins finishes highest. Teams with the same record: head-to-head first (the winner of their match). If the tied teams didn’t all play each other, or 3 or more are tied: ${R}.`;
     if(!t)return'';const open=S.tn===p.id;return`<div class="sm" style="margin:8px 2px 4px"><span class="tlink" data-act="tntog" data-id="${p.id}">${open?'▾':'›'} How ties are broken</span>${open?`<div class="mut" style="margin-top:4px">${t}</div>`:''}</div>`};
   bump()}

  // ---------- Silver finishes (Dec 21): Silver places (1st, 2nd, T-3rd, T-5th, cons T-9th / T-14th) + overall finish in light type, e.g. "1st (19th overall)" ----------
  // Overall = Silver place + size of the Gold bracket in the same division (18 → Silver 1st = 19th overall).
  {const st=document.createElement('style');st.textContent='.ovl{font-weight:400;color:var(--mut);font-size:.92em;white-space:nowrap}.bchamp .ovl,.champ .ovl{color:#8a6d2b}';document.head.appendChild(st)}
  const isSilv=q=>!!q&&/silver/i.test(q.name||'');
  function silverOff(q){if(!q)return 0;const b=q.format==='cons'?pool(q.of):q;if(!b||!isSilv(b))return 0;const g=P().find(x=>x.format==='bracket'&&x.div===b.div&&/gold/i.test(x.name||'')&&poolDay(x)===poolDay(b));return g?psize(g):0}
  const ordN=n=>{const v=n%100,s=['th','st','nd','rd'];return n+(s[(v-20)%10]||s[v]||s[0])};
  const ovSpan=(n,tie)=>` <span class="ovl">(${tie?'T-':''}${ordN(n)} overall)</span>`;
  function addOv(h,off){if(!off)return h;
    h=h.replace(/((?:Loser finishes|Winners finish|Winner|Loser|losers|finish) )(T-)?(\d+)(st|nd|rd|th)\b(?! <span class="ovl">)/g,(a,pre,t,n,sf)=>pre+(t||'')+n+sf+ovSpan(+n+off,+n>2));
    h=h.replace(/🏆 Champion(<br>|: )/g,(a,sep)=>'🏆 Silver Champion'+ovSpan(1+off,false)+sep);
    h=h.replace(/(<b>Win<\/b> → 🏆 )Champion/g,'$1Silver Champion'+ovSpan(1+off,false));
    return h}
  window.bracketDefs=(function(o){return function(p){const D=o.apply(this,arguments);if(silverOff(p))D.forEach(d=>{if(!d.lose){const L={2:'2nd',4:'3rd',8:'5th'}[d.sz];if(L)d.lose=L}});return D}})(bracketDefs);
  window.bracketView=(function(o){return function(p){return addOv(o.apply(this,arguments),silverOff(p))}})(bracketView);
  window.listView=(function(o){return function(p){return addOv(o.apply(this,arguments),silverOff(p))}})(listView);
  window.poolCard=(function(o){return function(p){const h=o.apply(this,arguments);return p&&p.format==='bracket'?addOv(h,silverOff(p)):h}})(poolCard);
  window.vTeam=(function(o){return function(){const h=o.apply(this,arguments);try{const id=S.team;if(!id)return h;
      const sp=P().find(q=>q.format==='bracket'&&silverOff(q)&&(q.slots||[]).some((s,i)=>slotTeam(q,i)===id));return sp?addOv(h,silverOff(sp)):h}catch(e){return h}}})(vTeam);
  bump();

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
