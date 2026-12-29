// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch9.js (Dec 23). Loaded by patch7.js.
//  📱 Dec 28: Phones open now (pinged in the last 2 minutes) + today's peak, at the top of the scorecard; refreshes every 30 s.
//  📊 Event Scorecard: top of Insights, super admin only. Families, college coaches, video, score bug, matches, sponsors,
//     each with a first-event target. Server numbers come from event_scorecard (super code); video links and matches are counted here.
// Dec 28: 📱 every open page (overlays too) pings app_beat once a minute while it's on screen, so the super admin can see phones open now.
(function(){if(location.protocol.indexOf('http')!==0||window.__beat)return;window.__beat=1;
 const go=()=>{try{if(document.visibilityState==='hidden'||!window.SB2||typeof visitorId!=='function')return;window.SB2.rpc('app_beat',{p_visitor:visitorId(),p_ov:!!window.OV}).then(()=>{},()=>{})}catch(e){}};
 setTimeout(go,5000);setInterval(go,60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')go()})})();
(function(){if(window.__p9||window.OV)return;window.__p9=1;
 let tries=0;
 function go(){if(!(window.__p7&&typeof window.superView==='function'&&typeof vInsights==='function'&&typeof allMatches==='function'&&typeof pinfo==='function')){if(++tries<300)setTimeout(go,150);return}
  const COACH_BASE=80,CLUB_BASE=16;
  const st=document.createElement('style');st.textContent=
   '.scd h3{margin:14px 0 6px;font-size:13px;letter-spacing:.5px;text-transform:uppercase;color:var(--mut)}.scd h3:first-of-type{margin-top:4px}'+
   '.scr{padding:7px 0;border-top:1px solid var(--line)}.scr .l{display:flex;gap:8px;align-items:baseline}.scr .n{flex:1;font-weight:700;font-size:14.5px}.scr .v{font-weight:900;font-size:18px;color:var(--deep)}.scr .o{font-size:12.5px;color:var(--mut);margin-top:1px}'+
   '.scb{height:7px;border-radius:9px;background:#e7eef0;margin-top:5px;position:relative;overflow:hidden}.scb i{position:absolute;left:0;top:0;bottom:0;border-radius:9px;background:#14a3a8}.scb i.ok{background:#1f9d55}.scb b{position:absolute;top:-2px;bottom:-2px;width:2px;background:#0a202c}'+
   '.scseg{display:flex;gap:6px;margin:0 0 8px}.scseg button{border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:5px 12px;font-weight:700;font-size:13px}.scseg button.on{background:var(--deep);border-color:var(--deep);color:#fff}'+
   '.scbig{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 6px}.scbig div{background:#f2f7f8;border-radius:12px;padding:8px;text-align:center}.scbig b{display:block;font-size:22px;color:var(--deep)}.scbig span{font-size:11.5px;color:var(--mut);font-weight:700}';
  document.head.appendChild(st);
  const SC={d:undefined,at:0,mode:'all',busy:false};const ON={d:null,at:0};
  async function loadOn(){ON.at=Date.now();try{const r=await window.SB2.rpc('app_online',{p_code:adminCode()});ON.d=r&&!r.error?r.data:null}catch(e){}if(S.view==='insights')render()}
  const esc2=s=>typeof esc==='function'?esc(s):String(s);
  async function load(){if(SC.busy)return;SC.busy=true;try{let since=null;const d1=(C()||{}).eventDate;if(SC.mode==='event'&&d1)since=d1+'T04:00:00Z';
     const r=await window.SB2.rpc('event_scorecard',{p_code:adminCode(),p_since:since});SC.d=r&&!r.error&&r.data&&r.data.ok?r.data:{err:1}}catch(e){SC.d={err:1}}
    SC.busy=false;SC.at=Date.now();if(S.view==='insights')render()}
  A.scmode=d=>{SC.mode=d.v;SC.d=null;load();render()};A.scref=()=>{SC.d=null;load();render()};
  const pct=(n,of)=>of?Math.round(100*n/of):0;
  function row(name,n,of,target,note){const p=of?Math.min(100,pct(n,of)):0;const tg=target!=null?Math.min(100,target):null;
    return`<div class="scr"><div class="l"><span class="n">${name}</span><span class="v">${n}</span></div><div class="o">${of?`of ${of} · ${pct(n,of)}%`:''}${tg!=null?` · target ${target}%`:''}${note?(of||tg!=null?' · ':'')+note:''}</div>${of?`<div class="scb"><i class="${tg!=null&&p>=tg?'ok':''}" style="width:${p}%"></i>${tg!=null?`<b style="left:${tg}%"></b>`:''}</div>`:''}</div>`}
  function local(){const T=(C().teams||[]);let players=0,cams=0;
    for(const t of T){let P=[];try{P=pinfo(t.id)}catch(e){}const n=(pnames(t.id)||[]).length||2;players+=n;
      for(let i=0;i<n;i++){const p=P[i]||{};if(p.stream)cams++}}
    let M=[];try{M=allMatches().filter(mi=>mi.a&&mi.b)}catch(e){}const fin=M.filter(mi=>mi.st==='final').length,live=M.filter(mi=>mi.st==='live').length;
    const N=Array.isArray(C().notes)?C().notes:[];return{teams:T.length,players,cams,matches:M.length,fin,live,ann:N.length,urg:N.filter(n=>n.urgent).length}}
  function card(){const L=local();const d=SC.d;
    let h=`<div class="card scd"><h2>📊 Event Scorecard<span class="sp" style="flex:1"></span><button class="nb" data-act="scref" style="font-size:13px">Refresh</button></h2>`;
    h+=`<div class="scseg"><button class="${SC.mode==='all'?'on':''}" data-act="scmode" data-v="all">Leading up + event</button><button class="${SC.mode==='event'?'on':''}" data-act="scmode" data-v="event">Event days only</button></div>`;
    {const o=ON.d;const fT=t=>{try{return new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}catch(e){return''}};const lim=500;
      h+=`<div style="background:#0a202c;color:#fff;border-radius:12px;padding:10px 12px;margin:0 0 10px"><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:13px;font-weight:800;letter-spacing:.4px">📱 PHONES OPEN NOW</span><span style="flex:1"></span><b style="font-size:26px">${o?o.now:'…'}</b></div>`+
        (o?`<div style="font-size:12.5px;opacity:.85;margin-top:2px">Peak today ${o.peak}${o.peakAt?' at '+fT(o.peakAt):''} · ${o.overlays} score bug streams · live-update limit ${lim} with the spend cap on</div>`+(o.now>=lim*0.8?`<div style="margin-top:6px;background:#b42318;border-radius:8px;padding:6px 8px;font-size:12.5px;font-weight:700">Close to the ${lim} limit. Phones over it refresh every 2 minutes. Turn off the Supabase spend cap to raise it to 10,000.</div>`:''):'')+`</div>`}
    if(d===undefined||d===null)h+='<div class="sm mut">Loading…</div>';
    else if(d.err)h+='<div class="sm mut">Couldn’t load. Tap Refresh.</div>';
    else{const si=d.signins||{};const c=d.coaches||{},cs=d.csaves||{};
      h+=`<div class="scbig"><div><b>${d.visitors||0}</b><span>people opened the app</span></div><div><b>${(d.cams||{}).clicks||0}</b><span>🎥 video clicks</span></div><div><b>${(d.overlay||{}).streams||0}</b><span>score bug streams</span></div></div>`;
      h+=`<div class="sm mut">Counting since ${new Date(d.since).toLocaleDateString([],{month:'short',day:'numeric'})}${SC.mode==='event'?' (Day 1)':''}. Phones that opened the app during testing count too until Day 1.</div>`;
      h+='<h3>Families</h3>';
      h+=row('Teams with a player or parent signed in',si.teams||0,L.teams,60,`${si.players||0} players · ${si.parents||0} parents · ${si.fans||0} fans`);
      h+=row('Players with a 🎥 video link',L.cams,L.players,30);
      h+=row('🎥 video clicks',(d.cams||{}).clicks||0,0,null,`${(d.cams||{}).people||0} different people`);
      h+=row('Overlay links copied',(d.ovcopy||{}).clicks||0,0,null,`${(d.ovcopy||{}).people||0} different people · target 15–20 teams`);
      h+=row('Score bug on a stream',(d.overlay||{}).streams||0,0,null,`${(d.overlay||{}).loads||0} overlay loads`);
      h+=row('Came back on Day 2',d.both||0,d.day1v||0,null,`Day 1: ${d.day1v||0} people · Day 2: ${d.day2v||0}`);
      h+='<h3>College Coaches</h3>';
      h+=row('Coaches signed in',c.n||0,COACH_BASE,30,`${c.schools||0} schools`);
      h+=row('⭐ Athletes saved',cs.athletes||0,L.players,null,`${cs.n||0} saves in all`);
      h+=row('🎥 clicks by coaches',d.ccams||0,0,null);
      {const k=d.clubs||{};h+='<h3>Club Coaches</h3>';h+=row('Club Coaches signed in',k.n||0,CLUB_BASE,50,`${k.clubs||0} clubs`);h+=row('Players on club rosters',k.roster||0,L.players,null)}
      if((d.topsaved||[]).length)h+=`<div class="sm" style="margin-top:4px"><b>Most saved:</b> ${d.topsaved.map(x=>esc2(x.name)+' ('+x.n+')').join(' · ')}</div>`;
      h+='<h3>Event day</h3>';
      h+=row('Matches scored in the app',L.fin,L.matches,90,L.live?`${L.live} live now`:'');
      h+=row('Announcements posted',L.ann,0,null,L.urg?`${L.urg} urgent`:'');
      h+=row('App opens',d.opens||0,0,null,'each time someone opens p1440 Live');
      const sp=d.sponsor||[];h+='<h3>Sponsors</h3>'+(sp.length?sp.map(x=>row(esc2(x.label)+' clicks',x.n,0,null,`${x.v} different people`)).join(''):'<div class="sm mut">No sponsor clicks yet.</div>');
      h+='<div class="sm mut" style="margin-top:8px">Every score page and score bug stream also shows “Presented by” your partners.</div>'}
    return h+'</div>'}
  window.vInsights=(function(o){return function(){const h=o.apply(this,arguments);if(!(window.superView&&superView()))return h;
    if(SC.d===undefined||(Date.now()-SC.at>60000&&!SC.busy))load();if(Date.now()-ON.at>30000)loadOn();return card()+h}})(vInsights);
  try{if(S.view==='insights')render()}catch(e){}}
 go()})();
(function(){if(location.protocol.indexOf('http')!==0||window.__p10load)return;window.__p10load=1;var s=document.createElement('script');s.src='patch10.js?v='+Date.now();document.body.appendChild(s)})();
// Dec 25: the score overlay needs the extra matches too (everyone else gets patch15.js from patch14.js)
(function(){if(location.protocol.indexOf('http')!==0||!window.OV||window.__p15load)return;window.__p15load=1;var s=document.createElement('script');s.src='patch15.js?v='+Date.now();document.body.appendChild(s)})();
