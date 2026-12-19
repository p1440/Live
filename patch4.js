// ===== Dec 18: Badges (team page) + All-Tournament nominations =====
//  Badges are earned by the team (both players share them) and are worked out live from the scores.
//  Only the admin (Tour Director) can nominate a team or one player for the All-Tournament Team (character; admin-only since Dec 18);
//  the reason is public so the player knows to stick around. The Tour Director picks the team on Day 2 (Awards tab).
//  Iron Pair (Dec 18): as soon as a team starts its 7th match (forfeits don't count).
//  Pool Champ (Dec 18): won a Round 1 or Round 2 pool (×2 if both).
//  Clean Sweep (Dec 18): every match won in straight sets (×N).
//  Underdog (Dec 18): automatic for the lower seed in any playoff matchup, win or lose.
//  Admin Awards tab: nominations (hide any), All-Tournament picks. (Removed Dec 18: Weather Schmeather, Work Crew, Power Pool Champ, Final Four.)
//  Scorekeeper badges (Dec 18): Ace, Skyball 🚀, Monster Block, Nectar, Gator, Ninja 🥷 (dig), Boom 💥 (kill), Hang Loose 🤙🏼 (good sport); 2 rows of 4. Buttons under each team's score (always shown to staff); each tap adds one.
//  Stored in the match as m.fun = {teamId:{ace:n,...}}; the team page shows each badge once with ×N.
//  Switch sides (Dec 18): scorer screen shows "🔄 Switch sides" every 7 total points in sets 1–2 and every 5 in set 3;
//  Badge fix (Dec 18): "➖ Fix" next to the badge labels turns on minus mode for that team (red buttons); taps take one away; off after 20 s.
//  Pool lock (Dec 18): admin locks a pool (pool play only) from the pool card; then only the admin code can change its scores
//  (enforced on the server in save_match via event_config.locks). Unlock any time. Playoffs still fill in automatically.
//  🎥 ✏️ + overlay (Dec 19): only a verified player/parent (roster mobile number → pass for that team) or the admin can edit a team's
//  link/note/colors or get its score overlay link. Everyone can still see links and notes. Overlay URLs carry the pass (&k=…).
//  Reset match (Dec 19) also clears side A/B, switch prompts, scorekeeper badges, 10-4 flag, retirement.
//  Sides (Dec 18): scorer picks Side A/B per set; "Switched ✓" flips both teams for everyone (saved with the match); the team on
//  side A shows on the left of the scorer screen; overlay shows the side + jersey color dots (initials when colors clash).
// ===== Dec 18: court sides (A/B) + jersey color dots — shared helpers, also used by the score overlay =====
//  Each player picks a tank color (+ optional 2nd color) in the 🎥 ✏️ editor; a dot shows next to their last name.
//  If two or more of the four players on a court have the same colors, their dots also show their first initial.
//  Side A/B: the scorer picks which end (e.g. 7A / 7B) a team is on at the start of each set; "Switched ✓" flips both teams.
(function(){
  if(window.__cdots)return;window.__cdots=1;
  const COLS=window.JCOLS=[['white','#ffffff',1],['grey','#9aa3a8',1],['black','#141414',0],['red','#d62828',0],['orange','#f77f00',0],['yellow','#fcd34d',1],
    ['green','#2a9d55',0],['teal','#14a3a8',0],['blue','#1e6fd9',0],['navy','#1d2d5c',0],['purple','#7b3fbf',0],['pink','#ff6fae',1]];
  const CK={};COLS.forEach(c=>CK[c[0]]=c);window.JCK=CK;
  const pc=(id,k)=>{try{return(pinfo(id)[k])||{}}catch(e){return{}}};
  const ckey=p=>CK[p.c1]?p.c1+'|'+(CK[p.c2]&&p.c2!==p.c1?p.c2:''):'';
  // players (team|index) whose colors match another player's on the same court
  window.jClash=function(ids){const cnt={},who=[];ids.filter(Boolean).forEach(id=>{pnames(id).forEach((_,k)=>{const key=ckey(pc(id,k));if(key){cnt[key]=(cnt[key]||0)+1;who.push([id+'|'+k,key])}})});
    const out={};who.forEach(([w,key])=>{if(cnt[key]>1)out[w]=1});return out};
  window.jDot=function(id,k,clash,cls){const p=pc(id,k);const a=CK[p.c1];if(!a)return'';const b=CK[p.c2]&&p.c2!==p.c1?CK[p.c2]:null;
    const bg=b?`linear-gradient(90deg,${a[1]} 50%,${b[1]} 50%)`:a[1];const ini=clash&&clash[id+'|'+k]?((pnames(id)[k]||'?').trim()[0]||'').toUpperCase():'';
    return`<span class="${cls||'jdot'}" style="background:${bg};color:${a[2]?'#0a202c':'#fff'}" title="${esc(a[0]+(b?' / '+b[0]:''))}">${esc(ini)}</span>`};
  window.jLast=n=>{const x=String(n||'').trim().split(/\s+/);return x[x.length-1]||''};
  // side helpers: m.sideA = side of team A ('A'|'B') for set m.sideSet
  window.sideCur=mi=>{const m=mi&&mi.m;if(!m)return 0;try{return Math.min(tally(m).cur,2)}catch(e){return 0}};
  window.sideOf=(mi,sd)=>{const m=mi&&mi.m;if(!m||!m.sideA||m.sideSet!==sideCur(mi)||mi.st==='final')return'';return sd==='A'?m.sideA:(m.sideA==='A'?'B':'A')};
  const st=document.createElement('style');st.textContent=
   '.jdot{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:50%;border:1.5px solid rgba(10,32,44,.35);vertical-align:-2px;margin:0 3px;font-size:9px;font-weight:900;line-height:1;box-sizing:border-box}'+
   '#ovl .ovdot{display:inline-flex;align-items:center;justify-content:center;width:3.6vw;height:3.6vw;border-radius:50%;border:.3vw solid rgba(255,255,255,.75);vertical-align:middle;margin:-.4vw .9vw 0 .3vw;font-size:2.3vw;font-weight:900;line-height:1;box-sizing:border-box}#ovl .ovn.ovn2{font-size:4.2vw}'+
   '#ovl .ovside{display:inline-block;background:#fff;color:#0a202c;border-radius:1vw;padding:.1vw 1.2vw;font-size:3.4vw;font-weight:900;margin-right:1.6vw;vertical-align:.3vw}'+
   '#ovl .ovsl{opacity:.6;margin:0 .6vw}';
  document.head.appendChild(st);
  // verified passes (Dec 19): {teamId: token} from "Verify it's me"; admin pass works for every team
  const lsg0=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  window.livePasses=()=>{try{return JSON.parse(lsg0('p1440pass'))||{}}catch(e){return{}}};
  window.livePass=t=>(t&&livePasses()[t])||lsg0('p1440apass')||'';
  // overlay gate: ?overlay=<team>&k=<pass> (court overlays need the admin pass)
  if(window.OV){const k=new URLSearchParams(location.search).get('k')||'';window.__ovLocked=true;
    const sx=document.createElement('style');sx.textContent='#ovl .ovmsg{background:rgba(10,32,44,.86);color:#fff;border-radius:2.6vw;padding:2vw 3vw;font-size:3.4vw;font-weight:700}';document.head.appendChild(sx);
    const lockMsg=()=>{const el=document.getElementById('ovl');if(el){el.innerHTML='<div class="ovmsg">🔒 This score overlay is for verified players and parents. Get your link on your team page in p1440 Live.</div>';el.dataset.h=''}};
    (async()=>{let ok=false;for(let i=0;i<5&&!ok;i++){try{const cl=window.SB2||(window.supabase&&supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false}}));
        const r=await cl.rpc('live_pass_ok',{p_token:k,p_team:OV.team||null});if(!r.error){ok=r.data===true;break}}catch(e){}await new Promise(r=>setTimeout(r,3000))}
      window.__ovLocked=!ok;if(ok){try{const el=document.getElementById('ovl');if(el)el.dataset.h='';drawOv()}catch(e){}}else lockMsg()})();
    if(typeof drawOv==='function')window.drawOv=(function(o){return function(){if(window.__ovLocked)return;return o.apply(this,arguments)}})(drawOv);
    const el=document.getElementById('ovl');if(el){el.innerHTML='';el.dataset.h=''}}
  // overlay: side chip + last names with color dots
  if(typeof ovHTML==='function')window.ovHTML=(function(o){return function(){let h=o.apply(this,arguments);try{const mi=ovPick();if(!mi||!mi.a||!mi.b)return h;
    const clash=jClash([mi.a,mi.b]);let n=0;
    h=h.replace(/<span class="ovn">[\s\S]*?<\/span>/g,full=>{const sd=n===0?'A':n===1?'B':null;n++;if(!sd)return full;const id=sd==='A'?mi.a:mi.b;const side=sideOf(mi,sd);
      const names=pnames(id).map((nm,k)=>jDot(id,k,clash,'ovdot')+esc(jLast(nm))).join('<span class="ovsl">/</span>');
      return`<span class="ovn ovn2">${side?`<span class="ovside">${side}</span>`:''}${names}</span>`})}catch(e){}return h}})(ovHTML);
})();
(function(){
  if(window.OV||window.__badges)return;window.__badges=1;
  const SB=window.SB2||(window.supabase&&typeof SUPABASE_URL!=='undefined'&&/^https:/.test(SUPABASE_URL)?supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false}}):null);
  const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const BG=window.BG={noms:[],adm:null,sel:null,all:false,f:{}};
  async function rpc(fn,args){if(!SB)return{err:'net'};try{const r=await SB.rpc(fn,args||{});if(r.error)return{err:'net'};return r.data}catch(e){return{err:'net'}}}
  async function loadNoms(){const r=await rpc('badge_noms');if(Array.isArray(r)){const ch=JSON.stringify(r)!==JSON.stringify(BG.noms);BG.noms=r;if(ch){memo.bdg=null;if(S.view==='team'||S.view==='badges')softRender()}}}
  async function loadAdm(){if(!isAdmin())return;const r=await rpc('badge_noms_admin',{p_code:adminCode()});if(r&&r.ok)BG.adm=r.noms}
  const softRender=()=>{if(typeof typing==='function'&&typing())return;render()};

  // ---------- badge catalog ----------
  // tone: court (teal) · big (gold) · char (purple) · fun (peach, scorekeeper)
  const CAT=[
    ['giant','🗡️','Giant Slayer','big','Beat a team with a higher TruVolley rating'],
    ['upset','🤯','Upset of the Day','big','Biggest TruVolley upset in the division that day'],
    ['underdog','🐶','Underdog','big','Lower seed facing a higher seed in the playoffs'],
    ['perfect','🔥','Perfect Day','court','Won every Day 1 match'],
    ['sweep','🧹','Clean Sweep','court','Won a match in straight sets (sets 1 and 2)'],
    ['bounce','🔄','Bounce Back','court','Lost every Round 1 match, then won every Round 2 match'],
    ['comeback','💪','Comeback','court','Lost the first set, won the match'],
    ['clutch','🎯','Clutch','court','Won a deciding 3rd set'],
    ['ot','⏱️','Overtime','court','Won a set that went past the target score'],
    ['trucker','🚚','10-4 Good Buddy','court','A set hit 10-4 (for or against)'],
    ['ace','♠️','Ace','fun','Awarded by the scorekeeper'],
    ['sky','🚀','Skyball','fun','Awarded by the scorekeeper'],
    ['block','👹','Monster Block','fun','Awarded by the scorekeeper'],
    ['nectar','🍑','Nectar','fun','Awarded by the scorekeeper'],
    ['gator','🐊','Gator','fun','Awarded by the scorekeeper'],
    ['ninja','🥷','Ninja','fun','Great dig · awarded by the scorekeeper'],
    ['boom','💥','Boom','fun','Great kill · awarded by the scorekeeper'],
    ['loose','🤙🏼','Hang Loose','fun','Good sport · awarded by the scorekeeper'],
    ['pool','👑','Pool Champ','court','Won your pool in Round 1 or Round 2'],
    ['podium','🏆','Podium','big','Top 3 in the top playoff bracket'],
    ['champs','🏆','Bracket Champs','big','Won a playoff bracket'],
    ['iron','🦾','Iron Pair','court','Played a 7th match this weekend (4 on Day 1 + 3 on Day 2)'],
    ['nominee','💜','All-Tournament Nominee','char','Nominated by a ref for character'],
    ['allteam','🏅','All-Tournament Team','char','Chosen by the Tour Director for character']];
  const CATK={};CAT.forEach(c=>CATK[c[0]]=c);
  const FUNS={ace:'Ace',sky:'Sky',block:'Block',nectar:'Nectar',gator:'Gator',ninja:'Ninja',boom:'Boom',loose:'Loose'};
  const FUN=['ace','sky','block','nectar','gator','ninja','boom','loose'];
  const tv=id=>{const t=(C().teams||[]).find(x=>x.id===id);const v=t?parseFloat(t.tv):NaN;return isFinite(v)?v:null};
  const short=id=>(tname(id)||'').split(' / ').map(n=>n.trim().split(/\s+/).pop()).join(' / ');
  const isCons=p=>!!p.of;

  // every badge for every team, worked out once per data change
  function allBadges(){if(memo.bdg)return memo.bdg;const B={};const add=(id,k,detail,extra)=>{if(!id)return;(B[id]=B[id]||{earned:{},pend:{}});const e=B[id].earned;if(!e[k])e[k]={k,details:[]};if(detail&&!e[k].details.includes(detail))e[k].details.push(detail);if(extra)Object.assign(e[k],extra)};
    const pend=(id,k,txt)=>{if(!id)return;(B[id]=B[id]||{earned:{},pend:{}}).pend[k]=txt};
    const AM=allMatches();const teams=(C().teams||[]).map(t=>t.id);teams.forEach(id=>B[id]={earned:{},pend:{}});
    const real=mi=>mi.st==='final'&&mi.m&&!mi.m.forfeit&&!mi.m.retired&&!mi.wdv;
    const sideOf=(mi,id)=>mi.a===id?'A':mi.b===id?'B':null;
    const where=mi=>`${shortName(mi.p)}${isBr(mi.p)?' · '+mi.d.lab:' · M'+mi.n}`;
    const score=(mi,sd)=>{const t=tally(mi.m);const k=sd==='A'?0:1;return(mi.m.sets||[]).slice(0,t.A+t.B).map(v=>v[k]+'-'+v[1-k]).join(', ')};
    const upsets={};
    AM.forEach(mi=>{if(!mi.a||!mi.b)return;
      // 10-4 good buddy: flagged while scoring
      if(mi.m&&mi.m.t104){[mi.a,mi.b].forEach(id=>add(id,'trucker',`${where(mi)} · set ${(mi.m.t104.set||0)+1} hit 10-4`))}
      // scorekeeper badges, counted across the event
      if(mi.m&&mi.m.fun)Object.entries(mi.m.fun).forEach(([tid,f])=>{if(tid!==mi.a&&tid!==mi.b)return;FUN.forEach(k=>{const n=+((f||{})[k]||0);if(n>0){add(tid,k,`${n>1?'×'+n+' · ':''}vs ${short(tid===mi.a?mi.b:mi.a)} · ${where(mi)}`);const e=B[tid].earned[k];e.cnt=(e.cnt||0)+n}})});
      if(!real(mi))return;const t=tally(mi.m);if(!t.winner)return;const W=t.winner==='A'?mi.a:mi.b,L=t.winner==='A'?mi.b:mi.a,ws=t.winner;
      const sets=mi.m.sets||[];const vs='vs '+short(L)+' · '+score(mi,ws)+' · '+where(mi);
      const tw=tv(W),tl=tv(L);if(tw!=null&&tl!=null&&tl>tw){add(W,'giant',`Beat TV ${tl.toFixed(2)} (you’re ${tw.toFixed(2)}) ${vs}`);
        const key=(mi.p.div||'')+'|'+poolDay(mi.p);const gap=tl-tw;if(!upsets[key]||gap>upsets[key].gap+1e-9)upsets[key]={gap,list:[[W,vs,mi]]};else if(Math.abs(gap-upsets[key].gap)<1e-9)upsets[key].list.push([W,vs,mi])}
      const s1=setWinner(sets[0]||[0,0],0);if(s1&&s1!==ws)add(W,'comeback',vs);
      if(t.A+t.B===3)add(W,'clutch',vs);
      if(t.A+t.B===2)add(W,'sweep',vs);
      for(let i=0;i<t.A+t.B;i++){const s=sets[i]||[0,0];const k=ws==='A'?0:1;if(setWinner(s,i)===ws&&s[k]>setTarget(i)){add(W,'ot',`Won set ${i+1} ${s[k]}-${s[1-k]} vs ${short(L)} · ${where(mi)}`);break}}});
    Object.values(upsets).forEach(u=>u.list.forEach(([W,vs,mi])=>add(W,'upset',`Day ${poolDay(mi.p)}: beat a team rated ${u.gap.toFixed(2)} higher ${vs}`)));
    // per-team records
    teams.forEach(id=>{const mine=AM.filter(mi=>mi.a===id||mi.b===id);const won=mi=>{const t=tally(mi.m);return t.winner===sideOf(mi,id)};
      const d1=mine.filter(mi=>poolDay(mi.p)===1);const d1f=d1.filter(mi=>mi.st==='final');
      if(d1.length>=2){const allWon=d1f.every(won);
        if(d1f.length===d1.length){if(allWon)add(id,'perfect',`${d1.length}-0 on Day 1`)}
        else if(d1f.length&&allWon)pend(id,'perfect',`${d1f.length}-0 so far · win the rest of Day 1`)}
      const r1=mine.filter(mi=>(mi.p.round||1)===1&&!isBr(mi.p)),r2=mine.filter(mi=>(mi.p.round||1)===2&&!isBr(mi.p));
      if(r1.length>=2&&r2.length>=2&&r1.every(mi=>mi.st==='final'&&!won(mi))){if(r2.every(mi=>mi.st==='final'&&won(mi)))add(id,'bounce',`0-${r1.length} in Round 1, ${r2.length}-0 in Round 2`);else if(r2.every(mi=>mi.st!=='final'||won(mi)))pend(id,'bounce','0-'+r1.length+' in Round 1 · win every Round 2 match')}
      const pl=mine.filter(mi=>(mi.st==='final'||mi.st==='live')&&!(mi.m&&mi.m.forfeit)&&!mi.wdv).length;
      if(pl>=7)add(id,'iron',`${pl} matches played this weekend`);else if(pl===6&&mine.some(mi=>mi.st==='up'))pend(id,'iron','6 played · your 7th match earns it')});
    // pool champs
    P().forEach(p=>{if(isBr(p)||isCons(p))return;const st=standings(p);if(!st.complete||!st.rows[0])return;const r=p.round||1;
      if(r===1||r===2)add(st.rows[0].id,'pool',(r===2?'Round 2 · ':'Round 1 · ')+p.name)});
    // playoffs: underdog, podium, champs
    const seedOf=(p,id)=>{for(let i=0;i<psize(p);i++)if(slotTeam(p,i)===id)return i+1;return null};
    const tops={};P().forEach(p=>{if(isBr(p)&&!isCons(p)&&!(p.div in tops))tops[p.div]=p.id});
    // underdog: the lower seed in any playoff match (incl. consolation) earns it as soon as the matchup is set; no win needed
    P().forEach(p=>{if(!isBr(p))return;AM.filter(mi=>mi.p.id===p.id&&mi.a&&mi.b).forEach(mi=>{const sa=seedOf(p,mi.a),sb=seedOf(p,mi.b);if(!sa||!sb||sa===sb)return;
      const lo=sa>sb?mi.a:mi.b,ls=Math.max(sa,sb),hs=Math.min(sa,sb);add(lo,'underdog',`#${ls} seed vs #${hs} seed · ${shortName(p)} · ${mi.d.lab||'M'+mi.n}`)})});
    P().forEach(p=>{if(!isBr(p)||isCons(p))return;const bm=AM.filter(mi=>mi.p.id===p.id);
      const fin=bm.find(mi=>(mi.d.lab||'')==='Final');const top=tops[p.div]===p.id;
      if(fin&&fin.st==='final'){const t=tally(fin.m);const W=t.winner==='A'?fin.a:fin.b,L=t.winner==='A'?fin.b:fin.a;
        if(top){add(W,'podium','1st · '+p.name,{place:1});add(L,'podium','2nd · '+p.name,{place:2});
          bm.filter(mi=>/^Semifinal/.test(mi.d.lab||'')&&mi.st==='final').forEach(mi=>{const t2=tally(mi.m);add(t2.winner==='A'?mi.b:mi.a,'podium','3rd · '+p.name,{place:3})})}
        else add(W,'champs',p.name)}});
    // nominations + All-Tournament Team
    BG.noms.forEach(n=>add(n.team,'nominee',(n.player?n.player+': ':'')+'“'+n.reason+'”'));
    (C().allTour||[]).forEach(x=>add(x.id||x,'allteam',x.player?x.player:'Whole team'));
    return memo.bdg=B}
  window.allBadges=allBadges;

  // ---------- styles ----------
  const st=document.createElement('style');st.textContent=
   '.bdgs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 6px;text-align:center}'+
   '.bdg{border:0;background:none;padding:0;cursor:pointer;color:var(--ink)}.bdg .md{width:54px;height:54px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:25px;border:2.5px solid;position:relative}'+
   '.bdg .nm{font-size:11.5px;font-weight:700;margin-top:4px;line-height:1.15}.bdg .ct{position:absolute;right:-4px;top:-4px;background:var(--deep);color:#fff;border-radius:99px;font-size:10px;font-weight:800;padding:1px 5px;line-height:1.3}'+
   '.bdg.court .md{background:#e1f5ee;border-color:#0f6e56}.bdg.big .md{background:#fff3d6;border-color:#c98a12}.bdg.char .md{background:#eeedfe;border-color:#534ab7}.bdg.wx .md{background:#e6f1fb;border-color:#185fa5}'+
   '.bdg.fun .md{background:#faece7;border-color:#d85a30}'+
   '.swbar{display:flex;align-items:center;gap:10px;background:#f5b335;color:#0a202c;border-radius:14px;padding:10px 12px;margin:0 0 10px;font-size:16px;animation:swp 1s ease-in-out infinite alternate}.swbar .sp{flex:1}.swbar button{border:0;background:#0a202c;color:#fff;border-radius:10px;padding:9px 14px;font-weight:800;font-size:15px}@keyframes swp{from{box-shadow:0 0 0 0 rgba(245,179,53,.0)}to{box-shadow:0 0 0 6px rgba(245,179,53,.35)}}'+
   '.swrow{display:flex;justify-content:center;margin:0 0 8px}.swrow button{border:1px dashed var(--line);background:#fff;border-radius:99px;padding:5px 12px;font-size:13px;font-weight:700;color:var(--deep)}.sb.flip .tp.a{order:2}.sb.flip .tp.b{order:1}'+
   '.lockbar{display:flex;align-items:center;gap:8px;border:1px dashed var(--line);border-radius:12px;padding:6px 10px;margin:8px 0;font-size:13px}.lockbar.on{border:1.5px solid #0a202c;background:#eef1f3}.lockbar button{border:1px solid var(--line);background:#fff;border-radius:99px;padding:4px 10px;font-size:12.5px;font-weight:800;color:var(--deep)}.lockbar.on button{background:#0a202c;color:#fff;border-color:#0a202c}.sb.locked{opacity:.55;pointer-events:none}.sb.locked+*{}'+
   '.sidepick{border:2px solid #14a3a8;background:#e8f7f8;border-radius:14px;padding:10px 12px;margin:0 0 10px}.sidepick .btns{margin-top:8px}.sidechip{display:inline-block;background:#0a202c;color:#fff;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:800;margin-bottom:4px}'+
   '.cpick{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 2px}.cpick button{width:28px;height:28px;border-radius:50%;border:2px solid rgba(10,32,44,.25);padding:0;font-size:12px;font-weight:800;color:#0a202c}.cpick button.on{outline:3px solid #0a202c;outline-offset:2px}.cpick button.none{background:#fff;color:#8a969c}'+
   '.funrow.fix .funb{border-color:#b42318;background:#fde8e6}.funrow.fix .funb::after{content:"−";position:absolute;left:-5px;bottom:-5px;background:#b42318;color:#fff;border-radius:99px;font-size:11px;font-weight:900;width:15px;height:15px;line-height:15px;text-align:center}.fixb{border:1px solid var(--line);background:#fff;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:700;color:#b42318}.fixb.on{background:#b42318;color:#fff;border-color:#b42318}'+
   '.funrow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 2px;justify-items:center;margin:8px 0 4px}.func{display:flex;flex-direction:column;align-items:center}.funn{font-size:9.5px;color:var(--mut);margin-top:2px;line-height:1}.funb{width:34px;height:34px;border-radius:50%;border:1.5px solid #f0997b;background:#faece7;font-size:17px;line-height:1;position:relative;padding:0}.funb .c{position:absolute;right:-5px;top:-5px;background:#d85a30;color:#fff;border-radius:99px;font-size:10px;font-weight:800;padding:1px 5px;line-height:1.3}.funl{font-size:10.5px;color:var(--mut);text-align:center;margin-bottom:4px}'+
   '.bdg.pend .md{background:#fff;border-style:dashed}.bdg.pend .nm{color:var(--deep)}.bdg.lock .md{background:#f3f4f5;border:2px dashed #c9ced2;filter:grayscale(1);opacity:.55}.bdg.lock .nm{color:var(--mut);font-weight:600}'+
   '.bdg.on .md{outline:3px solid var(--teal);outline-offset:2px}.bdet{margin-top:10px;border-top:1px solid var(--line);padding-top:8px;font-size:13px}.bdet ul{margin:4px 0 0 16px;padding:0}'+
   '.nomban{border:2px solid #7f77dd;background:#f4f3ff;border-radius:14px;padding:10px 12px;margin:0 0 12px}.nomban b{color:#3c3489}'+
   '#vsheet{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:40;display:flex;align-items:flex-end;justify-content:center}#vsheet .sheet{background:#fff;border-radius:16px 16px 0 0;padding:16px;width:100%;max-width:520px}'+
   '#nomsheet{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:40;display:flex;align-items:flex-end;justify-content:center}#nomsheet .sheet{background:#fff;border-radius:16px 16px 0 0;padding:16px;width:100%;max-width:520px;max-height:88vh;overflow:auto}'+
   '#nomsheet label.opt{display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font-size:14px}#nomsheet textarea{width:100%;min-height:70px;margin-top:8px;box-sizing:border-box}';
  document.head.appendChild(st);

  // ---------- team page ----------
  function medal(k,cls,extra){const c=CATK[k];return`<button class="bdg ${c[3]} ${cls||''}${BG.sel===k?' on':''}" data-act="bdgsel" data-k="${k}"><div class="md">${extra&&extra.icon?extra.icon:c[1]}${extra&&extra.n>1?`<span class="ct">×${extra.n}</span>`:''}</div><div class="nm">${esc(extra&&extra.name||c[2])}</div></button>`}
  function badgesCard(id){const B=allBadges()[id]||{earned:{},pend:{}};const E=B.earned,PD=B.pend;
    const earned=CAT.filter(c=>E[c[0]]),pending=CAT.filter(c=>!E[c[0]]&&PD[c[0]]),locked=CAT.filter(c=>!E[c[0]]&&!PD[c[0]]);
    const podName=e=>e.place===1?'1st Place':e.place===2?'2nd Place':'3rd Place';const podIcon=e=>e.place===1?'🥇':e.place===2?'🥈':'🥉';
    let g=earned.map(c=>{const e=E[c[0]];const x={n:e.details.length};if(c[0]==='podium'){x.icon=podIcon(e);x.name=podName(e);x.n=1}if(['perfect','iron','champs','allteam'].includes(c[0]))x.n=1;if(FUN.includes(c[0]))x.n=e.cnt||1;return medal(c[0],'',x)}).join('')+
      pending.map(c=>medal(c[0],'pend')).join('')+(BG.all?locked.map(c=>medal(c[0],'lock')).join(''):'');
    let det='';const k=BG.sel;if(k&&CATK[k]){const c=CATK[k];const e=E[k];const pt=PD[k];
      det=`<div class="bdet"><b>${c[1]} ${esc(c[2])}</b> <span class="mut">· ${esc(c[4])}</span>${e?`<ul>${e.details.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>`:pt?`<div style="margin-top:4px;color:var(--deep);font-weight:700">In reach: ${esc(pt)}</div>`:'<div class="mut" style="margin-top:4px">Not earned yet.</div>'}</div>`}
    const n=earned.length;
    return`<div class="card" id="bdgcard"><div class="row" style="align-items:baseline"><h2 style="margin:0">Badges</h2><span class="sp"></span><span class="sm mut">${n} earned${pending.length?' · '+pending.length+' in reach':''}</span></div>
      <div style="height:10px"></div>${g?`<div class="bdgs">${g}</div>`:'<div class="sm mut">No badges yet. They unlock as matches finish.</div>'}${det}
      <div class="btns" style="margin-top:10px"><button class="btn" data-act="bdgall">${BG.all?'Hide badges not earned':'See all '+CAT.length+' badges'}</button>${isAdmin()?`<button class="btn" data-act="nomopen" data-id="${esc(id)}">💜 Nominate for All-Tournament</button>`:''}</div></div>`}
  function nomBanner(id){const ns=BG.noms.filter(n=>n.team===id);const at=(C().allTour||[]).find(x=>(x.id||x)===id);
    if(at)return`<div class="nomban">🏅 <b>All-Tournament Team!</b> ${x(at)}Congratulations from the Tour Director.</div>`;
    if(!ns.length)return'';return`<div class="nomban">💜 <b>Nominated for the All-Tournament Team</b> (${ns.length} nomination${ns.length>1?'s':''}). Please stick around after your last match on Day 2 for the awards.</div>`;
    function x(a){return a.player?esc(a.player)+' · ':''}}
  // closing tag of the card that starts at i
  function cardEnd(h,i){let d=0,j=i;const re=/<div\b|<\/div>/g;re.lastIndex=i;let m;while((m=re.exec(h))){if(m[0]==='</div>'){d--;if(d===0)return m.index+6}else d++}return h.length}
  window.vTeam=(function(o){return function(){let h=o.apply(this,arguments);const id=S.team;if(!(C().teams||[]).some(t=>t.id===id))return h;
    const ban=nomBanner(id);if(ban){const k=h.indexOf('<div class="dtitle"');if(k>=0){const e=cardEnd(h,k);h=h.slice(0,e)+ban+h.slice(e)}}
    // under What's next (after the schedule and the "Times are projected…" note)
    const card=badgesCard(id);const L=h.indexOf('<div class="legend">Times are projected');if(L>=0){const e=cardEnd(h,L);return h.slice(0,e)+card+h.slice(e)}
    const i=h.indexOf('<div class="card"><h2>Schedule</h2>');if(i<0)return h+card;const e=cardEnd(h,i);return h.slice(0,e)+card+h.slice(e)}})(vTeam);

  // ---------- match screen: staff nominate ----------
  window.vScore=(function(o){return function(){let h=o.apply(this,arguments);if(!canScore())return h;const mi=S.sel&&findMatch(S.sel);if(!mi||!mi.a||!mi.b)return h;
    // scorekeeper badge buttons under each team's +1 / − buttons
    const fun=(mi.m&&mi.m.fun)||{};
    ['A','B'].forEach(sd=>{const tid=sd==='A'?mi.a:mi.b;const f=fun[tid]||{};const fx=FIXM[mi.id+'|'+tid];
       const row=`<div class="funrow${fx?' fix':''}">${FUN.map(k=>`<div class="func"><button class="funb" data-act="fun" data-id="${esc(mi.id)}" data-t="${esc(tid)}" data-k="${k}" title="${esc(CATK[k][2])}" aria-label="${esc(CATK[k][2])}">${CATK[k][1]}${f[k]?`<span class="c">${f[k]}</span>`:''}</button><div class="funn">${esc(FUNS[k])}</div></div>`).join('')}</div><div class="funl">${fx?'<b style="color:#b42318">Tap a badge to take one away</b> · ':''}<button class="fixb${fx?' on':''}" data-act="funfix" data-id="${esc(mi.id)}" data-t="${esc(tid)}">${fx?'Done':'➖ Fix'}</button></div>`;
      const re=new RegExp('(<button class="plus" data-act="pt" data-id="'+mi.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'" data-side="'+sd+'"[^>]*>\\+1</button></div>)');h=h.replace(re,'$1'+row)});
    // switch sides: flip the boxes to match the court, and a prompt every 7 points (sets 1–2) / 5 points (set 3)
    if(h.indexOf('<div class="sb">')>=0){const m=mi.m||{};const sw=swInfo(mi);const cur=sideCur(mi);const sa=sideOf(mi,'A'),sb=sideOf(mi,'B');const ct=mi.court||'';let top='';
      if(sw&&m.swk!==sw.key&&!SWACK[sw.key]){top=`<div class="swbar"><span style="font-size:22px">🔄</span><span class="sp"><b>Switch sides</b><div class="sm">${sw.tot} points played in set ${sw.cur+1}</div></span><button data-act="swdone" data-id="${esc(mi.id)}" data-k="${esc(sw.key)}">Switched ✓</button></div>`;
        if(SWBUZZ!==sw.key){SWBUZZ=sw.key;try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}}
      if(mi.st!=='final'){
        if(!sa)top+=`<div class="sidepick"><div class="b">Set ${cur+1} · Which side is ${esc(short(mi.a))} on?</div><div class="sm mut">Pick once each set. “Switched ✓” flips both teams after that.</div><div class="btns"><button class="btn pri" data-act="sidepick" data-id="${esc(mi.id)}" data-s="A">Side ${esc(ct)}A</button><button class="btn pri" data-act="sidepick" data-id="${esc(mi.id)}" data-s="B">Side ${esc(ct)}B</button></div></div>`;
        else top+=`<div class="swrow"><button data-act="sideswap" data-id="${esc(mi.id)}">⇄ Wrong side? Swap ${esc(ct)}A / ${esc(ct)}B</button></div>`}
      if(sa){h=h.replace('<div class="tp a">','<div class="tp a"><div class="sidechip">Side '+esc(ct)+sa+'</div>').replace('<div class="tp b">','<div class="tp b"><div class="sidechip">Side '+esc(ct)+sb+'</div>')}
      h=h.replace('<div class="sb">',top+'<div class="sb'+(sa==='B'?' flip':'')+'">')}
    if(isLocked(mi.p)){const ban=`<div class="lockbar on" style="margin:0 0 10px">🔒 <b>${esc(shortName(mi.p))} is locked</b><span class="sp"></span>${isAdmin()?`<span class="sm">You can still edit as admin</span>`:'<span class="sm">Scores are final</span>'}</div>`;
      const k=h.indexOf('<div class="sb');if(k>=0)h=h.slice(0,k)+ban+h.slice(k);if(!isAdmin())h=h.replace(/<div class="sb( flip)?">/,'<div class="sb$1 locked">')}
    if(mi.st==='up'||!isAdmin())return h;
    return h+`<div class="card"><h2>💜 All-Tournament nomination</h2><div class="legend" style="margin:-4px 0 8px">See great character? Nominate a team or one player. The reason shows on their team page.</div><div class="btns"><button class="btn" data-act="nomopen" data-id="${esc(mi.a)}" data-m="${esc(mi.id)}">${esc(short(mi.a))}</button><button class="btn" data-act="nomopen" data-id="${esc(mi.b)}" data-m="${esc(mi.id)}">${esc(short(mi.b))}</button></div></div>`}})(vScore);
  function nomSheet(){const f=BG.f;const id=f.team;const names=pnames(id);let d=document.getElementById('nomsheet');if(!d){d=document.createElement('div');d.id='nomsheet';document.body.appendChild(d)}
    d.innerHTML=`<div class="sheet"><h3 style="margin:0 0 4px">Nominate for All-Tournament</h3><div class="sm mut">For character: sportsmanship, encouragement, respect. The reason will show on the team page. The Tour Director picks the All-Tournament Team on Day 2.</div>
      <div style="margin-top:10px"><b>${esc(tname(id))}</b></div>
      ${['',...names].map((n,k)=>`<label class="opt"><input type="radio" name="nompl" value="${esc(n)}" ${(f.player||'')===n?'checked':''}> ${k?esc(n):'Whole team'}</label>`).join('')}
      <textarea id="nomwhy" maxlength="200" placeholder="What did you see? (e.g. helped the other team up after every dive)">${esc(f.why||'')}</textarea>
      <div class="btns" style="margin-top:10px"><button class="btn pri" id="nomgo">Nominate</button><button class="btn" id="nomx">Cancel</button></div><div id="nomerr" class="warnline" style="display:none;margin-top:8px"></div></div>`;
    d.onclick=e=>{if(e.target===d)d.remove()};d.querySelector('#nomx').onclick=()=>d.remove();
    d.querySelectorAll('input[name=nompl]').forEach(r=>r.onchange=()=>{f.player=r.value});
    d.querySelector('#nomwhy').oninput=e=>{f.why=e.target.value};
    d.querySelector('#nomgo').onclick=async()=>{const why=(f.why||'').trim();const er=d.querySelector('#nomerr');if(why.length<3){er.textContent='Add a short reason.';er.style.display='block';return}
      const code=isAdmin()?adminCode():(lsg('p1440scode')||'');const r=await rpc('badge_nominate',{p_code:code,p_team:id,p_player:f.player||null,p_reason:why,p_by:myName()||(isAdmin()?'Tour Director':'Staff'),p_match:f.match||null});
      if(r&&r.ok){d.remove();toast('Nominated — thank you!');BG.f={};await loadNoms();memo.bdg=null;render();return}
      const msg={code:'Only the admin can nominate. Unlock Admin first.',dup:'You already nominated them.',player:'Pick a player on this team.',reason:'Add a short reason.',slow:'Too many nominations from this phone. Try again later.',team:'Team not found.'}[r&&r.err]||'No connection — try again.';er.textContent=msg;er.style.display='block'}}

  // ---------- admin: Awards tab ----------
  if(!VIEWS.some(v=>v[0]==='badges')){const i=VIEWS.findIndex(v=>v[0]==='comm');VIEWS.splice(i>=0?i+1:1,0,['badges','Awards',1])}
  function vAwards(){if(!isAdmin())return'<div class="card mut">Admin only.</div>';const c=C();const wx=c.wx||{};const at=c.allTour||[];const atIds=at.map(x=>x.id||x);
    let h='';
    const N=BG.adm||[];const byTeam={};N.forEach(n=>{(byTeam[n.team]=byTeam[n.team]||[]).push(n)});
    h+=`<div class="card"><h2>🏅 All-Tournament Team</h2><div class="legend" style="margin:-4px 0 8px">Pick after Day 2 play. Selected teams get the gold badge and a banner on their page.</div>`;
    if(!BG.adm)h+='<div class="mut sm">Loading nominations…</div>';
    divs().forEach(dv=>{const ids=Object.keys(byTeam).filter(id=>((C().teams||[]).find(t=>t.id===id)||{}).div===dv).sort((a,b)=>byTeam[b].length-byTeam[a].length);const sel=atIds.filter(id=>((C().teams||[]).find(t=>t.id===id)||{}).div===dv);
      h+=`<div style="margin-top:12px" class="b">${esc(dv)} · ${sel.length} selected</div>`;
      if(!ids.length)h+='<div class="sm mut">No nominations yet.</div>';
      ids.forEach(id=>{const on=atIds.includes(id);h+=`<div class="kv" style="align-items:flex-start;padding:8px 0;border-top:1px solid var(--line)"><span style="flex:1"><span class="tlink" data-act="team" data-id="${esc(id)}">${esc(tname(id))}</span> <span class="pill">${byTeam[id].filter(n=>!n.hidden).length}</span>
        ${byTeam[id].map(n=>`<div class="sm" style="margin-top:4px;${n.hidden?'opacity:.5;text-decoration:line-through':''}">${n.player?'<b>'+esc(n.player)+'</b>: ':''}“${esc(n.reason)}” <span class="mut">— ${esc(n.by||'staff')} · ${fmt(new Date(n.at).getTime())}</span> <button class="clink" data-act="awhide" data-id="${n.id}" data-h="${n.hidden?0:1}" style="border:0;background:none;color:var(--mut);text-decoration:underline;font-size:12px">${n.hidden?'Show':'Hide'}</button></div>`).join('')}</span>
        <button class="btn ${on?'pri':''}" data-act="awpick" data-id="${esc(id)}">${on?'✓ Selected':'Select'}</button></div>`});
      const others=sel.filter(id=>!byTeam[id]);others.forEach(id=>{h+=`<div class="kv" style="padding:8px 0;border-top:1px solid var(--line)"><span>${esc(tname(id))} <span class="sm mut">(not nominated)</span></span><button class="btn pri" data-act="awpick" data-id="${esc(id)}">✓ Selected</button></div>`})});
    return h+'</div>'}
  window.vHome=(function(o){return function(){if(S.view==='badges')return vAwards();return o.apply(this,arguments)}})(vHome);

  // ---------- 10-4 flag: set while scoring ----------
  window.editMatch=(function(o){return function(id,fn){return o.call(this,id,m=>{const r=fn(m);try{if(!m.t104&&Array.isArray(m.sets)){const i=m.sets.findIndex(s=>s&&((s[0]===10&&s[1]===4)||(s[0]===4&&s[1]===10)));if(i>=0)m.t104={set:i,at:now()}}}catch(e){}return r})}})(editMatch);

  // ---------- switch sides ----------
  const FIXM={};const FIXT={};
  const SWFL=(()=>{try{return JSON.parse(localStorage.getItem('p1440flip'))||{}}catch(e){return{}}})();const SWACK={};let SWBUZZ='';
  const swSave=()=>{try{localStorage.setItem('p1440flip',JSON.stringify(SWFL))}catch(e){}};
  function swInfo(mi){const m=mi.m;if(!m||!Array.isArray(m.sets)||mi.st==='final')return null;const t=tally(m);const cur=Math.min(t.cur,2);const s=m.sets[cur]||[0,0];
    const tot=(+s[0]||0)+(+s[1]||0);const every=cur<2?7:5;if(!tot||tot%every||setWinner(s,cur))return null;return{cur,tot,key:mi.id+':'+cur+':'+tot}}

  // ---------- pool lock ----------
  const lockable=p=>p&&!isBr(p)&&p.format!=='cons'&&p.format!=='de'&&p.format!=='bracket';
  const isLocked=p=>!!(p&&(C().locks||{})[p.id]);
  window.poolLocked=isLocked;
  function lockBar(p){if(!lockable(p))return'';const L=isLocked(p);if(!L&&!isAdmin())return'';
    const st=standings(p);
    return`<div class="lockbar${L?' on':''}">${L?'🔒 <b>Locked</b> · scores are final':'<span class="mut">'+(st.complete?'All matches done':'Pool play in progress')+'</span>'}<span class="sp"></span>${isAdmin()?`<button data-act="plock" data-id="${esc(p.id)}">${L?'🔓 Unlock':'🔒 Lock pool'}</button>`:''}</div>`}
  window.poolCard=(function(o){return function(p){let h=o.apply(this,arguments);const b=lockBar(p);if(!b)return h;const i=h.indexOf('<div class="sub">');if(i<0)return h;const j=h.indexOf('</div>',i);return h.slice(0,j+6)+b+h.slice(j+6)}})(poolCard);
  window.vPools=(function(o){return function(){let h=o.apply(this,arguments);P().forEach(p=>{const b=lockBar(p);if(!b)return;const d=defs(p)[0];if(!d)return;const k=h.indexOf('data-act="open" data-id="'+mid(p,d.n)+'"');if(k<0)return;const r=h.lastIndexOf('<div class="mrow',k);if(r<0)return;h=h.slice(0,r)+b+h.slice(r)});return h}})(vPools);
  window.editMatch=(function(o){return function(id){const mi=findMatch(id);if(mi&&isLocked(mi.p)&&!isAdmin()){toast('🔒 '+shortName(mi.p)+' is locked. Ask the Tour Director to change a score.');return}return o.apply(this,arguments)}})(editMatch);

  // ---------- 🎥 ✏️ + overlay: verified player/parent (own team) or admin (all) — Dec 19 ----------
  // Everyone still SEES links and notes. Editing needs a pass: the roster mobile number (player's or parent's) for that team.
  window.canEditTeam=function(id){return isAdmin()||(!!id&&!!livePasses()[id])};
  const ovOK=id=>isAdmin()||!!livePasses()[id];
  if(typeof ovURL==='function')window.ovURL=(function(o){return function(id){const k=livePass(id);return o.apply(this,arguments)+(k?'&k='+encodeURIComponent(k):'')}})(ovURL);
  let apassBusy=false;async function ensureAdminPass(){if(apassBusy||!isAdmin()||lsg('p1440apass'))return;apassBusy=true;const r=await rpc('live_admin_pass',{p_code:adminCode()});apassBusy=false;
    if(r&&r.ok&&r.token){try{localStorage.setItem('p1440apass',r.token)}catch(e){}if(S.view==='team')softRender()}}
  function verifyCard(id){return`<div class="card"><h2>🔐 Is this your team?</h2><div class="legend" style="margin:-4px 0 8px">Players and parents: verify with the mobile number on your registration to add your 🎥 live link, ✏️ jersey note and colors, and to get your team's score overlay for live video.</div><div class="btns"><button class="btn pri" data-act="vopen" data-id="${esc(id)}">Verify it's me</button></div></div>`}
  window.vTeam=(function(o){return function(){let h=o.apply(this,arguments);const id=S.team;if(!(C().teams||[]).some(t=>t.id===id))return h;
    if(isAdmin()&&!lsg('p1440apass'))ensureAdminPass();
    const i=h.indexOf('<div class="card ovcard">');
    if(!ovOK(id)){const add=verifyCard(id);if(i>=0){const e=cardEnd(h,i);h=h.slice(0,i)+add+h.slice(e)}else h+=add}
    else if(isAdmin()&&!livePass(id)&&i>=0){const e=cardEnd(h,i);h=h.slice(0,i)+'<div class="card"><div class="sm mut">Preparing your admin overlay link…</div></div>'+h.slice(e)}
    else if(!isAdmin()&&i>=0){h=h.replace('<h2>🎬 Score on your live video</h2>','<h2>🎬 Score on your live video</h2><div class="sm" style="color:#0f7b52;font-weight:700;margin:-4px 0 6px">✓ Verified for this team</div>')}
    return h}})(vTeam);
  function vSheet(id){let d=document.getElementById('vsheet');if(!d){d=document.createElement('div');d.id='vsheet';document.body.appendChild(d)}
    d.innerHTML=`<div class="sheet"><h3 style="margin:0 0 4px">Verify it's me</h3><div class="sm mut">${esc(tname(id))}</div><div class="sm" style="margin-top:8px">Enter the mobile number used on the registration: the player's or a parent's.</div>
      <input type="tel" id="vphone" inputmode="tel" autocomplete="tel" placeholder="Mobile number" style="width:100%;box-sizing:border-box;font-size:18px;padding:10px 12px;margin-top:8px">
      <div class="btns" style="margin-top:10px"><button class="btn pri" id="vgo">Verify</button><button class="btn" id="vx">Cancel</button></div><div id="verr" class="warnline" style="display:none;margin-top:8px"></div>
      <div class="legend" style="margin-top:8px">Your number is only checked against the registration. It isn't shown to anyone.</div></div>`;
    d.onclick=e=>{if(e.target===d)d.remove()};d.querySelector('#vx').onclick=()=>d.remove();setTimeout(()=>{const x=document.getElementById('vphone');if(x)x.focus()},50);
    d.querySelector('#vgo').onclick=async()=>{const ph=(document.getElementById('vphone').value||'').replace(/\D/g,'');const er=d.querySelector('#verr');
      if(ph.length<10){er.textContent='Enter the full mobile number.';er.style.display='block';return}
      const r=await rpc('live_verify',{p_team:id,p_phone:ph});
      if(r&&r.ok&&r.token){const P=livePasses();P[id]=r.token;try{localStorage.setItem('p1440pass',JSON.stringify(P))}catch(e){}d.remove();toast('✓ Verified. You can edit 🎥 ✏️ and use the score overlay.');render();return}
      er.textContent={nomatch:'That number isn’t on this team’s registration. Try the other parent’s or the player’s mobile, or ask the tournament desk.',slow:'Too many tries from this phone. Wait 15 minutes and try again.',phone:'Enter the full mobile number.'}[r&&r.err]||'No connection — try again.';er.style.display='block'}}

  // ---------- jersey colors in the 🎥 ✏️ editor ----------
  const cpick=(k,w,val)=>`<div class="cpick" data-k="${k}" data-w="${w}"><button class="none${val?'':' on'}" data-act="tcol" data-k="${k}" data-w="${w}" data-c="" title="None">✕</button>${JCOLS.map(c=>`<button class="${val===c[0]?'on':''}" style="background:${c[1]}" data-act="tcol" data-k="${k}" data-w="${w}" data-c="${c[0]}" title="${c[0]}" aria-label="${c[0]}"></button>`).join('')}</div><input type="hidden" id="ti_c${w}_${k}" value="${esc(val||'')}">`;
  window.renderModal0=(function(o){return function(){const r=o.apply(this,arguments);const md=S.modal;if(md&&md.t==='tinfo'){const el=document.getElementById('modal');const P=pinfo(md.id);
      P.forEach((p,k)=>{const inp=el.querySelector('#ti_look_'+k);if(!inp)return;const box=document.createElement('div');
        box.innerHTML=`<label class="f">👕 Tank color <span class="mut sm">(shows as a dot by your name on the live score)</span></label>${cpick(k,1,JCK[p.c1]?p.c1:'')}<label class="f">2nd color <span class="mut sm">(optional: bottoms, visor or stripe)</span></label>${cpick(k,2,JCK[p.c2]?p.c2:'')}`;
        inp.insertAdjacentElement('afterend',box)})}return r}})(renderModal0);
  // dots next to each player's name on the match screen (scorers and public)
  window.vScore=(function(o){return function(){let h=o.apply(this,arguments);const mi=S.sel&&findMatch(S.sel);if(!mi||!mi.a||!mi.b)return h;const clash=jClash([mi.a,mi.b]);
    [mi.a,mi.b].forEach(id=>pnames(id).forEach((nm,k)=>{const d=jDot(id,k,clash);if(!d)return;const re=new RegExp('(<span class="pn"[^>]*>'+esc(nm).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(</span>)','g');h=h.replace(re,'$1'+d+'$2')}));return h}})(vScore);
  window.hasInfo=(function(o){return function(id){return o.apply(this,arguments)||pinfo(id).some(p=>JCK[p.c1])}})(hasInfo);
  window.vTeam=(function(o){return function(){let h=o.apply(this,arguments);const id=S.team;if(!(C().teams||[]).some(t=>t.id===id))return h;
    pnames(id).forEach((nm,k)=>{const d=jDot(id,k,null);if(d)h=h.replace('<b style="min-width:110px">'+esc(nm)+'</b>','<b style="min-width:110px">'+esc(nm)+d+'</b>')});return h}})(vTeam);
  if(typeof undoLabel==='function')window.undoLabel=(function(o){return function(a,b){try{if((a||{}).sideA!==(b||{}).sideA||(a||{}).sideSet!==(b||{}).sideSet)return'⇄ Side '+((b||{}).sideA||'')+' set';if((a||{}).swk!==(b||{}).swk)return'🔄 Switched sides'}catch(e){}return o.apply(this,arguments)}})(undoLabel);

  // Undo bar label for scorekeeper badges (patch.js shows Undo for 15 s)
  if(typeof undoLabel==='function')window.undoLabel=(function(o){return function(a,b){try{const fa=JSON.stringify((a||{}).fun||{}),fb=JSON.stringify((b||{}).fun||{});if(fa!==fb){for(const tid of Object.keys((b||{}).fun||{}))for(const k of FUN){const x=(((a||{}).fun||{})[tid]||{})[k]||0,y=((b.fun||{})[tid]||{})[k]||0;if(y>x)return CATK[k][1]+' '+CATK[k][2]+' · '+short(tid)}for(const tid of Object.keys((a||{}).fun||{}))for(const k of FUN){const x=(((a||{}).fun||{})[tid]||{})[k]||0,y=(((b||{}).fun||{})[tid]||{})[k]||0;if(y<x)return'➖ '+CATK[k][2]+' removed · '+short(tid)}return'Badge changed'}}catch(e){}return o.apply(this,arguments)}})(undoLabel);

  // ---------- actions ----------
  Object.assign(A,{
    plock:d=>{if(!isAdmin())return;const p=P().find(x=>x.id===d.id);if(!p)return;const L=isLocked(p);
      if(!L&&!standings(p).complete&&!confirm(shortName(p)+' still has matches to play. Lock it anyway? Scorers won\u2019t be able to enter scores until you unlock.'))return;
      const c=clone(C());c.locks=Object.assign({},c.locks||{});if(L)delete c.locks[p.id];else c.locks[p.id]=true;saveCfg(c);toast(L?'🔓 '+shortName(p)+' unlocked: scorers can edit again':'🔒 '+shortName(p)+' locked')},
    swflip:d=>{SWFL[d.id]=!SWFL[d.id];if(!SWFL[d.id])delete SWFL[d.id];swSave();render()},
    swdone:d=>{SWACK[d.k]=1;if(!canScore()){render();return}editMatch(d.id,m=>{m.swk=d.k;const cur=Math.min(tally(m).cur,2);if(m.sideA&&m.sideSet===cur)m.sideA=m.sideA==='A'?'B':'A'})},
    sidepick:d=>{if(!canScore())return;editMatch(d.id,m=>{m.sideA=d.s==='B'?'B':'A';m.sideSet=Math.min(tally(m).cur,2)})},
    sideswap:d=>{if(!canScore())return;editMatch(d.id,m=>{if(m.sideA)m.sideA=m.sideA==='A'?'B':'A'})},
    tcol:d=>{const inp=document.getElementById('ti_c'+d.w+'_'+d.k);if(!inp)return;inp.value=d.c||'';document.querySelectorAll('.cpick[data-k="'+d.k+'"][data-w="'+d.w+'"] button').forEach(b=>b.classList.toggle('on',(b.dataset.c||'')===(d.c||'')))},
    tisave:d=>{const n=pnames(d.id).length;const players=[];for(let k=0;k<n;k++){let st=((document.getElementById('ti_stream_'+k)||{}).value||'').trim();const lk=((document.getElementById('ti_look_'+k)||{}).value||'').trim().slice(0,40);
        if(st&&!/^https?:\/\//i.test(st))st='https://'+st;if(st&&!okStream(st)){toast('Use an Instagram, TikTok, YouTube or Facebook link');return}
        const c1=((document.getElementById('ti_c1_'+k)||{}).value||'');const c2=((document.getElementById('ti_c2_'+k)||{}).value||'');const o={stream:st,look:lk};if(JCK[c1]){o.c1=c1;if(JCK[c2]&&c2!==c1)o.c2=c2}players.push(o)}
      setTeamInfo(d.id,{players});S.modal=null;renderModal();toast('Saved')},
    fun:d=>{if(!canScore())return;const fk=d.id+'|'+d.t;
      if(FIXM[fk]){clearTimeout(FIXT[fk]);FIXT[fk]=setTimeout(()=>{delete FIXM[fk];render()},20000);
        const cur=((((findMatch(d.id)||{}).m||{}).fun||{})[d.t]||{})[d.k]||0;if(!cur){toast('No '+CATK[d.k][2]+' to take away');return}
        editMatch(d.id,m=>{const f=((m.fun||{})[d.t])||{};f[d.k]=Math.max(0,(f[d.k]||0)-1);if(!f[d.k])delete f[d.k];if(m.fun&&m.fun[d.t]&&!Object.keys(m.fun[d.t]).length)delete m.fun[d.t]});return}
      editMatch(d.id,m=>{m.fun=m.fun||{};const f=m.fun[d.t]=m.fun[d.t]||{};f[d.k]=(f[d.k]||0)+1})},
    funfix:d=>{if(!canScore())return;const fk=d.id+'|'+d.t;clearTimeout(FIXT[fk]);if(FIXM[fk])delete FIXM[fk];else{FIXM[fk]=1;FIXT[fk]=setTimeout(()=>{delete FIXM[fk];render()},20000)}render()},
    bdgsel:d=>{BG.sel=BG.sel===d.k?null:d.k;render()},
    bdgall:()=>{BG.all=!BG.all;render()},
    vopen:d=>{vSheet(d.id)},
    // Dec 19: "Reset match" also clears sides, switch prompts, scorekeeper badges, the 10-4 flag and a retirement
    mreset:d=>{const mi=findMatch(d.id);if(!mi||!mi.m)return;const zero=(mi.m.sets||[]).every(x=>!x||(!x[0]&&!x[1]))&&!(mi.m.timeouts||[]).length;
      if(!isAdmin()&&!zero){toast('Only an admin can reset a match that has points');return}
      if(!confirm(zero?'Set this match back to not started?':'Erase all points, timeouts and the result for this match and set it back to not started?'))return;
      editMatch(d.id,m=>{['startedAt','finishedAt','forfeit','techs','setEnd','meds','medical','workTeam','ord','noShowTeam','sideA','sideSet','swk','fun','t104','retired'].forEach(k=>delete m[k]);m.sets=[[0,0],[0,0],[0,0]];m.timeouts=[];m.reset=now()});
      Object.keys(SWACK).forEach(k=>{if(k.indexOf(d.id+':')===0)delete SWACK[k]});SWBUZZ='';
      toast('Match reset to not started')},
    nomopen:d=>{if(!isAdmin())return;BG.f={team:d.id,match:d.m||null,player:'',why:''};nomSheet()},
    awpick:d=>{if(!isAdmin())return;const c=clone(C());const L=c.allTour||[];const has=L.some(x=>(x.id||x)===d.id);c.allTour=has?L.filter(x=>(x.id||x)!==d.id):[...L,{id:d.id}];saveCfg(c);toast(has?'Removed from All-Tournament Team':tname(d.id)+' added to the All-Tournament Team')},
    awhide:async d=>{const r=await rpc('badge_nom_hide',{p_code:adminCode(),p_id:+d.id,p_hidden:d.h==='1'});if(!(r&&r.ok)){toast('Couldn’t update');return}await Promise.all([loadAdm(),loadNoms()]);memo.bdg=null;render()}
  });
  // "Clear all scores" also forgets this phone's switch-sides prompts
  if(A.clear)A.clear=(function(o){return async function(){const r=await o.apply(this,arguments);Object.keys(SWACK).forEach(k=>delete SWACK[k]);SWBUZZ='';try{localStorage.removeItem('p1440flip')}catch(e){}Object.keys(SWFL).forEach(k=>delete SWFL[k]);return r}})(A.clear);
  A.go=(function(o){return function(d){const r=o.apply(this,arguments);if(d&&d.v==='badges'){loadAdm().then(()=>{if(S.view==='badges')render()})}return r}})(A.go);
  A.team=(function(o){return function(d){BG.sel=null;BG.all=false;loadNoms();return o.apply(this,arguments)}})(A.team);
  setInterval(()=>{if(document.visibilityState!=='hidden')loadNoms()},60000);
  setInterval(()=>{if(document.visibilityState!=='hidden'&&S.view==='badges'&&isAdmin())loadAdm().then(softRender)},60000);
  loadNoms();
})();
