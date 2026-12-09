const IC={
'home':'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
'layers':'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
'key-round':'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
'link':'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
'link-2':'<path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8"/>',
'user':'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
'calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
'bar-chart-3':'<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
'globe':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
'settings':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
'search':'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
'bell':'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
'menu':'<path d="M3 6h18M3 12h18M3 18h18"/>',
'moon':'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
'log-out':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
'x':'<path d="M18 6 6 18M6 6l12 12"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'eye':'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
'pencil':'<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
'trash-2':'<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
'copy':'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
'scissors':'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
'chevron-down':'<path d="m6 9 6 6 6-6"/>',
'shield-check':'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
'box':'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
'more-horizontal':'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'};
function ic(){document.querySelectorAll('i[data-lucide]').forEach(function(e){var p=IC[e.getAttribute('data-lucide')];if(!p)return;e.outerHTML='<svg class="lucide" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'})}
let RS={};
function flat(o,p='',out=[]){if(Array.isArray(o)){if(o.length)flat(o[0],p,out);return out}if(o&&typeof o==='object'){for(const k in o){const q=p?p+'.'+k:k;if(o[k]&&typeof o[k]==='object')flat(o[k],q,out);else out.push([q,o[k]])}}return out}
function rmv(o,p){if(Array.isArray(o)){o.forEach(x=>rmv(x,p));return}if(!o||typeof o!=='object')return;if(p.length===1){delete o[p[0]];return}rmv(o[p[0]],p.slice(1))}
async function respSet(i){const a=APIS[i];RS={id:a[7],name:a[0],data:null,cut:[],inj:[],paths:[]};try{const r=await api('response?api_id='+a[7]);const c=r.data||{};RS.cut=c.remove_fields||[];RS.inj=Object.entries(c.response_format?.inject||{})}catch(e){}
show(`<h3>Response settings: ${esc(a[0])}</h3><div style="display:flex;gap:8px"><input class="f" id="rq" placeholder="test query, e.g. 9876543210" style="flex:1"><button class="btn" onclick="rsFetch()">Fetch</button></div><p class="note" id="rn">Fetch dabao, source ka asli response aayega.</p><div id="rl"></div><h3 style="margin-top:14px">Your lines</h3><div id="ri"></div><div style="margin:6px 0;display:flex;gap:6px;flex-wrap:wrap"><button class="btn o s" onclick="rsAdd('developer','@yeusikh')">+ developer</button><button class="btn o s" onclick="rsAdd('req_left','{req_left}')">+ req_left</button><button class="btn o s" onclick="rsAdd('expiry','{expiry}')">+ expiry</button><button class="btn o s" onclick="rsAdd('req_total','{req_total}')">+ req_total</button><button class="btn o s" onclick="rsAdd('','')">+ custom</button></div><h3>Customer will see</h3><pre id="pv" style="background:#0e0e0e;border:1px solid var(--bd);border-radius:8px;padding:10px;font-size:12px;overflow:auto;max-height:220px;margin:0"></pre><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn o" onclick="hide()">Close</button><button class="btn" onclick="rsSave()">Save rules</button></div>`);rsDraw()}
async function rsFetch(){try{$('rn').textContent='Loading...';const r=await api('response',{m:'POST',b:{api_id:RS.id,q:$('rq').value.trim()}});RS.data=r.data;$('rn').textContent='Tap a line to cut it';rsDraw()}catch(e){$('rn').textContent=e.message}}
function rsCut(j){const p=RS.paths[j],k=RS.cut.indexOf(p);if(k>-1)RS.cut.splice(k,1);else RS.cut.push(p);rsDraw()}
function rsAdd(k,v){RS.inj=RS.inj.filter(r=>r[0]!==k||!k);RS.inj.push([k,v]);rsDraw()}
function rsDraw(){const f=RS.data?flat(RS.data):[];RS.paths=f.map(x=>x[0]);
$('rl').innerHTML=RS.data?f.map(([p,v],j)=>{const c=RS.cut.includes(p);return `<div onclick="rsCut(${j})" style="display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid ${c?'var(--rd)':'var(--bd)'};border-radius:8px;margin-bottom:6px;cursor:pointer;font-size:13px;${c?'background:rgba(255,77,77,.1);text-decoration:line-through;':''}"><b style="min-width:110px;font-weight:500;word-break:break-all">${esc(p)}</b><span style="flex:1;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(String(v))}</span>${I(c?'scissors':'eye')}</div>`}).join(''):'<p class="note">Saved cut list: '+esc(RS.cut.join(', ')||'none')+'</p>';
$('ri').innerHTML=RS.inj.map((r,j)=>`<div style="display:flex;gap:6px;margin-bottom:6px"><input class="f" value="${esc(r[0])}" placeholder="key" oninput="RS.inj[${j}][0]=this.value;rsPv()"><input class="f" value="${esc(r[1])}" placeholder="value" oninput="RS.inj[${j}][1]=this.value;rsPv()"><button class="btn o s" onclick="RS.inj.splice(${j},1);rsDraw()">x</button></div>`).join('');rsPv();ic()}
function rsPv(){if(!RS.data){$('pv').textContent='Fetch a response to preview';return}const o=JSON.parse(JSON.stringify(RS.data));RS.cut.forEach(p=>rmv(o,p.split('.')));if(o&&typeof o==='object'&&!Array.isArray(o))RS.inj.forEach(([k,v])=>{if(k)o[k]=v});$('pv').textContent=JSON.stringify(o,null,2)}
async function rsSave(){try{await api('response',{m:'PUT',b:{api_id:RS.id,remove_fields:RS.cut,inject:Object.fromEntries(RS.inj.filter(r=>r[0]))}});msg('Saved','Rules save ho gaye. Ab har request par lagenge.')}catch(e){msg('Error',e.message)}}
async function boot(){go(location.hash.slice(1));try{await refresh()}catch(e){}}
window.onhashchange=()=>go(location.hash.slice(1));boot();
