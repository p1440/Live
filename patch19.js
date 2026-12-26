// © 2026 p1440. All rights reserved. Proprietary software: no license is granted to copy, modify, or reuse this code. See LICENSE.
// p1440 Live — patch19.js (Dec 26). Loaded by patch17.js.
//  • Public match screen (everyone who isn't keeping score): each player's grad year in light grey after the name ('27), and the division next to the court.
//  • College Coaches: "What's on this court?" on the home page. Pick a court → its live match, or the next one.
//  • Grad years: C().gy = {"first last": 27}. They fill in from the VolleyballLife team export (Setup → Player contacts reads its Grad Year columns),
//    or by hand in Setup → Teams. Only the year is public; no birth dates.
(function(){if(window.__p19||window.OV)return;window.__p19=1;let tries=0;
 function go(){if(!(window.p1440Seeds&&typeof window.isCoach==='function'&&typeof vScorePublic==='function'&&typeof vHome==='function'&&typeof importContacts==='function')){if(++tries<300)setTimeout(go,150);return}
  const st=document.createElement('style');st.textContent='.pn.gyw{display:flex;align-items:baseline;gap:5px;min-width:0}.gyw .gyn{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gyw .gy{flex:none;font-weight:300;color:#8a98a3;font-size:.92em}.pubt .pn.gyw{justify-content:center}.ctdv{display:flex;align-items:center;justify-content:space-between;gap:10px}.ctdv .dv{font-size:18px;font-weight:800;color:#fff;background:var(--deep);border-radius:10px;padding:4px 12px;white-space:nowrap}.csel{border:1px solid var(--line);background:#fff;border-radius:16px;padding:14px;margin:0 0 12px}.csel label{display:block;font-weight:800;font-size:16px;margin-bottom:8px}.csel select{width:100%;box-sizing:border-box;font-size:16px;min-height:46px;padding:10px;border:1.5px solid #cfd8dc;border-radius:12px;background:#fff;color:var(--ink)}';document.head.appendChild(st);
  const key=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim();
  const yr=v=>{const m=String(v||'').match(/(?:20)?([2-4]\d)\b/);return m?+m[1]:null};
  const gyOf=n=>{const v=((C()||{}).gy||{})[key(n)];return v?'’'+String(v).padStart(2,'0'):''};window.gradYr=gyOf;
  // ---------- public match screen ----------
  window.vScorePublic=(function(o){return function(mi){let h=o.apply(this,arguments);try{if(!mi)return h;
      // names never get cut off to make room for the year: longer names get smaller type (the two score boxes are narrower than the table)
      const put=(x,size)=>x.replace(/<span class="pn"([^>]*)>([^<]*)<\/span>/g,(all,at,n)=>{const d=document.createElement('textarea');d.innerHTML=n;const g=gyOf(d.value);if(!g)return all;const z=size(d.value.length);return`<span class="pn gyw"${z?` style="font-size:${z}px"`:at}><span class="gyn">${n}</span><span class="gy">${g}</span></span>`});
      const i=h.indexOf('<div class="pubsb">'),k=Math.min(1.25,innerWidth/390),box=n=>innerWidth>700?0:Math.max(8.5,Math.min(14.5,Math.floor(k*(210/(n+2.6))*2)/2)),tab=n=>n>20?(innerWidth<380?11:12):n>16?13:0;
      h=i<0?put(h,tab):put(h.slice(0,i),tab)+put(h.slice(i),box);
      if(mi.p&&mi.p.div)h=h.replace(/(<div class="ct"[^>]*>Court [^<]*)<\/div>/,(all,a)=>a.replace('class="ct"','class="ct ctdv"').replace(/>(Court [^<]*)$/,'><span>$1</span>')+`<span class="dv">${esc(mi.p.div)}</span></div>`)}catch(e){}return h}})(vScorePublic);
  // ---------- College Coaches: court picker ----------
  const day=t=>{const d=new Date(t);return d.toDateString()===new Date(now()).toDateString()?'':d.toLocaleDateString([],{weekday:'short'})+' '};
  const box=()=>{const E=estimates();return`<div class="csel"><label for="cselx">What’s on this court?</label><select id="cselx"><option value="">Choose a court</option>${courts().slice().sort((a,b)=>a-b).map(c=>{const s=courtState(c),m=s.live||s.next;return`<option value="${m?c:''}"${m?'':' disabled'}>Court ${c} · ${s.live?'🔴 Live now':m?'Next '+day(E[m.id])+fmt(E[m.id]):'No more matches'}${m&&m.p.div?' · '+esc(m.p.div):''}</option>`}).join('')}</select></div>`};
  window.vHome=(function(o){return function(){const h=o.apply(this,arguments);try{if(S.view!=='home'||!isCoach()||(S.div!=null&&divs().includes(S.div))||(window.EVMODE&&EVMODE.kind==='past'))return h;const i=h.search(/<button class="cmhome/);if(i<0)return h;return h.slice(0,i)+box()+h.slice(i)}catch(e){return h}}})(vHome);
  document.addEventListener('change',e=>{if(!e.target||e.target.id!=='cselx'||!e.target.value)return;const c=+e.target.value;e.target.blur();const s=courtState(c),m=s.live||s.next;if(!m){toast('No more matches on Court '+c);render();return}A.open({id:m.id});window.scrollTo(0,0)});
  // ---------- grad years from the VolleyballLife export ----------
  const all=()=>(C().teams||[]).flatMap(t=>pnames(t.id).map(n=>({n,div:t.div||''})));
  const saveGy=add=>{const c=clone(C());c.gy={...(c.gy||{}),...add};saveCfg(c)};
  window.importContacts=(function(o){return function(text){const r=o.apply(this,arguments);try{if(!r)return r;const R=parseCSV(String(text).replace(/^\uFEFF/,'')),H=R[0].map(h=>h.trim()),add={};const have=new Set(all().map(x=>key(x.n)));
      [1,2].forEach(k=>{const f=H.indexOf(`Player ${k} First Name`),l=H.indexOf(`Player ${k} Last Name`),g=H.indexOf(`Player ${k} Grad Year`);if(f<0||l<0||g<0)return;R.slice(1).forEach(x=>{const y=yr(x[g]);if(y)[x[f],...String(x[f]||'').split(/[^A-Za-zÀ-ÿ'’-]+/)].forEach(a=>{const n=key((a||'')+' '+(x[l]||''));if(a&&have.has(n))add[n]=y})})});
      if(Object.keys(add).length&&superView())setTimeout(()=>{saveGy(add);toast('Grad years loaded for '+Object.keys(add).length+' players')},1500)}catch(e){}return r}})(importContacts);
  // ---------- Setup → Teams: who is still missing a grad year ----------
  window.vSetup=(function(o){return function(){const h=o.apply(this,arguments);if(!superView()||S.stab!=='teams')return h;const L=all(),M=L.filter(x=>!gyOf(x.n));
      return h+`<div class="card"><h2>Grad years</h2><div class="sm">${L.length-M.length} of ${L.length} players have one. It shows on the public match screen as ’27.</div>${M.length?`<div class="legend" style="margin-top:6px">Fastest: Event tab → Player contacts → upload the VolleyballLife team export again. Or type years here, one player per line.</div><textarea id="gyt" style="min-height:220px;margin-top:8px">${M.map(x=>esc(x.n)+' = ').join('\n')}</textarea>`:'<div class="legend" style="margin-top:6px">To change one, type the player’s name and year.</div><textarea id="gyt" style="min-height:70px;margin-top:8px" placeholder="First Last = 2028"></textarea>'}<div class="btns"><button class="btn pri" data-act="gysave">Save grad years</button></div></div>`}})(vSetup);
  A.gysave=()=>{if(!superView())return;const t=document.getElementById('gyt');if(!t)return;const have=new Set(all().map(x=>key(x.n))),add={},bad=[];t.value.split('\n').forEach(l=>{const m=l.match(/^(.*?)[\s=:,]+(\d{2,4})\s*$/);if(!m)return;const n=key(m[1]),y=yr(m[2]);if(y&&have.has(n))add[n]=y;else bad.push(l.trim())});
    const n=Object.keys(add).length;if(!n){toast(bad.length?'Not saved. Check: '+bad[0]:'Type a year after a name first');return}t.blur();saveGy(add);toast('✓ '+n+' grad year'+(n>1?'s':'')+' saved'+(bad.length?'. Check: '+bad[0]:''))};
  try{bump();render()}catch(e){}}
 go()})();
