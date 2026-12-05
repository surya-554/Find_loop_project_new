const API = "";
const pagePath = window.location.pathname.toLowerCase();
const $ = (s, root=document) => root.querySelector(s);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const moneyDate = value => value ? new Date(value + "T00:00:00").toLocaleDateString() : "—";
async function api(path, options={}) {
  const response = await fetch(API + path, {headers:{"Content-Type":"application/json", ...(options.headers||{})}, ...options});
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.detail || "Something went wrong. Please try again.");
  return data;
}
function panelAfterHeader() {
  const main = $("main");
  const header = main && $("header", main);
  if (!main || !header) return null;
  let panel = $("#findloop-live-panel");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "findloop-live-panel";
    panel.className = "my-6 flex flex-col gap-5";
    header.insertAdjacentElement("afterend", panel);
    if (!pagePath.includes("report-lost-item") && !pagePath.includes("report-found-item")) {
      let sibling = panel.nextElementSibling;
      while (sibling) { sibling.hidden = true; sibling = sibling.nextElementSibling; }
    }
  }
  return panel;
}
function notice(message, good=true) {
  let box = $("#findloop-notice");
  if (!box) {
    box = document.createElement("div"); box.id="findloop-notice";
    const main=$("main"); if(main) main.prepend(box);
  }
  box.className = `mx-auto my-3 max-w-5xl rounded-lg border px-4 py-3 text-sm ${good ? 'border-green-300 bg-green-50 text-green-900':'border-red-300 bg-red-50 text-red-900'}`;
  box.textContent = message;
  box.scrollIntoView({behavior:"smooth",block:"center"});
}
function itemCard(item, showClaim=false) {
  return `<article class="bg-white border border-stone-200 rounded-lg p-5 shadow-sm flex flex-col gap-3">
    <div class="flex items-start justify-between gap-3"><div><span class="text-xs uppercase tracking-wider font-bold ${item.item_type==='lost'?'text-rose-700':'text-emerald-700'}">${esc(item.item_type)} item</span><h3 class="text-lg font-semibold mt-1">${esc(item.item_name)}</h3></div><span class="text-xs rounded-full px-3 py-1 bg-stone-100">${esc(item.status)}</span></div>
    <p class="text-sm text-stone-600">${esc(item.description || 'No description provided.')}</p>
    <div class="grid grid-cols-2 gap-2 text-sm text-stone-600"><span>⌖ ${esc(item.location)}</span><span>▦ ${esc(item.category)}</span><span>◷ ${moneyDate(item.report_date)}</span><span>By ${esc(item.reporter_name)}</span></div>
    ${showClaim && item.item_type==='found' && item.status==='Open' ? `<button data-claim-item="${item.id}" class="self-start rounded px-4 py-2 bg-[#879B83] text-white text-sm font-semibold hover:opacity-90">Claim this item</button>`:''}
    ${!showClaim ? `<div class="flex gap-3"><button data-edit-item="${item.id}" class="text-xs text-emerald-800 underline">Edit</button><button data-delete-item="${item.id}" class="text-xs text-rose-700 underline">Delete demo report</button></div>` : ''}
  </article>`;
}
function renderCards(items, target, empty="No records yet.", showClaim=false) {
  target.innerHTML = items.length ? `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">${items.map(x=>itemCard(x,showClaim)).join('')}</div>` : `<div class="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">${empty}</div>`;
}
async function loadDashboard() {
  const panel=panelAfterHeader(); if(!panel)return;
  const [stats,items,matches]=await Promise.all([api('/api/stats'),api('/api/items'),api('/api/matches')]);
  panel.innerHTML=`<div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${[['Lost reports',stats.total_lost],['Found reports',stats.total_found],['Potential matches',matches.length],['Open reports',stats.open_items]].map(([a,b])=>`<div class="bg-white rounded-lg border border-stone-200 p-5"><p class="text-sm text-stone-500">${a}</p><p class="text-3xl font-semibold mt-2">${b}</p></div>`).join('')}</div><div class="flex items-center justify-between"><h2 class="text-xl font-semibold">Recent reports</h2><a class="text-sm underline text-emerald-800" href="/pages/browse-items/BrowseItems.html">Browse all</a></div><div id="recent-items"></div><div class="bg-[#F5F2E9] border border-[#D9C9AD] rounded-lg p-5"><h2 class="font-semibold text-lg">Welcome to FindLoop</h2><p class="text-sm mt-1 text-stone-700">Report an item, browse community reports, and review possible matches. This demo uses a simple rule-based matching system.</p></div>`;
  renderCards(items.slice(0,3),$('#recent-items',panel));
}
async function loadBrowse() {
  const panel=panelAfterHeader(); if(!panel)return;
  panel.innerHTML=`<div class="bg-white rounded-lg border border-stone-200 p-4 grid grid-cols-1 md:grid-cols-4 gap-3"><input id="search-text" class="rounded border-stone-300" placeholder="Search item or description"><select id="filter-type" class="rounded border-stone-300"><option value="">All reports</option><option value="lost">Lost only</option><option value="found">Found only</option></select><input id="filter-category" class="rounded border-stone-300" placeholder="Category"><input id="filter-location" class="rounded border-stone-300" placeholder="Location"><button id="search-button" class="md:col-span-4 justify-self-start rounded px-5 py-2 bg-[#879B83] text-white">Search reports</button></div><div class="flex justify-between items-center"><h2 class="text-xl font-semibold">Community reports</h2><span id="browse-count" class="text-sm text-stone-500"></span></div><div id="browse-results"></div>`;
  const load=async()=>{const q=new URLSearchParams();[['search','search-text'],['item_type','filter-type'],['category','filter-category'],['location','filter-location']].forEach(([p,id])=>{const v=$('#'+id).value.trim();if(v)q.set(p,v)});const items=await api('/api/items?'+q.toString());$('#browse-count').textContent=`${items.length} report(s)`;renderCards(items,$('#browse-results'),"No reports match your search.",true)};
  $('#search-button').addEventListener('click',load); $('#search-text').addEventListener('keydown',e=>{if(e.key==='Enter')load()}); await load();
}
function setupReportForm() {
  const form=$("main form"); if(!form)return;
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const fields=form.elements;
    const type=pagePath.includes('report-lost-item')?'lost':'found';
    const payload={item_type:type,item_name:fields.item_name.value.trim(),category:fields.category.value.trim(),description:fields.description.value.trim(),location:fields.location.value.trim(),report_date:fields.report_date.value,reporter_name:fields.reporter_name.value.trim(),contact:fields.contact.value.trim()};
    try {await api('/api/items',{method:'POST',body:JSON.stringify(payload)});form.reset();notice(`${type==='lost'?'Lost':'Found'} item report submitted successfully!`);}
    catch(err){notice(err.message,false)}
  });
}
async function loadMyReports(){
  const panel=panelAfterHeader();if(!panel)return;
  const items=await api('/api/items');
  panel.innerHTML=`<div class="flex items-center justify-between"><h2 class="text-xl font-semibold">All submitted reports</h2><span class="text-sm text-stone-500">Demo mode: reports are shared</span></div><div id="my-report-list"></div>`;
  renderCards(items,$('#my-report-list',panel));
}
async function loadMatches(){
  const panel=panelAfterHeader();if(!panel)return;
  const matches=await api('/api/matches');
  panel.innerHTML=`<div class="flex justify-between items-center"><h2 class="text-xl font-semibold">Possible matches</h2><span class="text-sm text-stone-500">${matches.length} pair(s) found</span></div>${matches.length?matches.map(m=>`<article class="bg-white border border-stone-200 rounded-lg p-5"><div class="flex justify-between items-center mb-4"><h3 class="font-semibold">${m.score}% match</h3><span class="text-sm rounded-full bg-[#E8EEE5] px-3 py-1">${esc(m.reasons.join(' · '))}</span></div><div class="grid md:grid-cols-2 gap-4"><div class="rounded bg-stone-50 p-4"><p class="text-xs uppercase text-rose-700 font-bold">Lost report</p><h4 class="font-semibold mt-1">${esc(m.lost_item.item_name)}</h4><p class="text-sm text-stone-600 mt-2">${esc(m.lost_item.description)}</p><p class="text-sm mt-2">${esc(m.lost_item.location)}</p></div><div class="rounded bg-stone-50 p-4"><p class="text-xs uppercase text-emerald-700 font-bold">Found report</p><h4 class="font-semibold mt-1">${esc(m.found_item.item_name)}</h4><p class="text-sm text-stone-600 mt-2">${esc(m.found_item.description)}</p><p class="text-sm mt-2">${esc(m.found_item.location)}</p><button data-claim-item="${m.found_item.id}" class="mt-3 rounded px-4 py-2 bg-[#879B83] text-white text-sm">Submit claim</button></div></div></article>`).join(''):`<div class="rounded-lg border border-dashed p-8 text-center text-stone-500">No possible matches yet. Add similar lost and found reports to see matches.</div>`}`;
}
async function loadClaims(){
  const panel=panelAfterHeader();if(!panel)return;
  const [claims,items]=await Promise.all([api('/api/claims'),api('/api/items?item_type=found')]);
  panel.innerHTML=`<div class="bg-white rounded-lg border border-stone-200 p-5"><h2 class="text-lg font-semibold mb-3">Submit a claim</h2><form id="claim-form" class="grid md:grid-cols-2 gap-3"><select name="item_id" required class="rounded border-stone-300 md:col-span-2"><option value="">Select found item</option>${items.map(i=>`<option value="${i.id}">#${i.id} — ${esc(i.item_name)} (${esc(i.location)})</option>`).join('')}</select><input name="claimant_name" required placeholder="Your name" class="rounded border-stone-300"><input name="contact" placeholder="Email or phone" class="rounded border-stone-300"><textarea name="message" placeholder="Explain how you can identify this item" class="rounded border-stone-300 md:col-span-2"></textarea><button class="rounded px-5 py-2 bg-[#879B83] text-white justify-self-start">Send claim request</button></form></div><h2 class="text-xl font-semibold">Claim history</h2><div id="claim-list" class="flex flex-col gap-3"></div>`;
  $('#claim-list').innerHTML=claims.length?claims.map(c=>`<article class="bg-white border border-stone-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"><div><h3 class="font-semibold">${esc(c.item_name)} — ${esc(c.claimant_name)}</h3><p class="text-sm text-stone-600">${esc(c.message)} · ${esc(c.contact)}</p></div><span class="rounded-full px-3 py-1 bg-stone-100 text-sm">${esc(c.status)}</span></article>`).join(''):'<p class="text-stone-500 bg-white rounded border p-5">No claim requests submitted yet.</p>';
  $('#claim-form').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;try{await api('/api/claims',{method:'POST',body:JSON.stringify({item_id:Number(f.item_id.value),claimant_name:f.claimant_name.value,contact:f.contact.value,message:f.message.value})});notice('Claim request submitted.');await loadClaims()}catch(err){notice(err.message,false)}});
}
async function loadAdmin(){
  const panel=panelAfterHeader();if(!panel)return;
  const [stats,claims,items]=await Promise.all([api('/api/stats'),api('/api/claims'),api('/api/items')]);
  panel.innerHTML=`<div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${[['Lost reports',stats.total_lost],['Found reports',stats.total_found],['Pending claims',stats.pending_claims],['Approved claims',stats.approved_claims]].map(([a,b])=>`<div class="bg-white rounded-lg border p-5"><p class="text-sm text-stone-500">${a}</p><p class="text-3xl font-semibold mt-2">${b}</p></div>`).join('')}</div><h2 class="text-xl font-semibold">Claim review</h2><div class="flex flex-col gap-3">${claims.length?claims.map(c=>`<article class="bg-white rounded-lg border p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"><div><h3 class="font-semibold">${esc(c.item_name)} — ${esc(c.claimant_name)}</h3><p class="text-sm text-stone-600">${esc(c.contact)} · ${esc(c.message)}</p><p class="text-xs text-stone-500 mt-1">Status: ${esc(c.status)}</p></div><div class="flex gap-2"><button data-claim-status="Approved" data-claim-id="${c.id}" class="rounded px-3 py-2 bg-[#879B83] text-white text-sm">Approve</button><button data-claim-status="Rejected" data-claim-id="${c.id}" class="rounded px-3 py-2 border border-rose-300 text-rose-700 text-sm">Reject</button></div></article>`).join(''):'<p class="bg-white border rounded p-5 text-stone-500">No claim requests to review.</p>'}</div><h2 class="text-xl font-semibold mt-2">All reports (${items.length})</h2><div id="admin-items"></div>`;
  renderCards(items,$('#admin-items',panel));
}
document.addEventListener('click',async e=>{
  const claimBtn=e.target.closest('[data-claim-item]');
  if(claimBtn){const id=claimBtn.dataset.claimItem;const name=prompt('Enter your name to claim this item:');if(!name)return;const contact=prompt('Enter your email or phone (optional):')||'';const message=prompt('How can you identify this item?')||'';try{await api('/api/claims',{method:'POST',body:JSON.stringify({item_id:Number(id),claimant_name:name,contact,message})});notice('Claim request submitted successfully!')}catch(err){notice(err.message,false)}return;}
  const statusBtn=e.target.closest('[data-claim-status]');
  if(statusBtn){try{await api('/api/claims/'+statusBtn.dataset.claimId,{method:'PATCH',body:JSON.stringify({status:statusBtn.dataset.claimStatus})});notice('Claim status updated.');await loadAdmin()}catch(err){notice(err.message,false)}return;}
  const editBtn=e.target.closest('[data-edit-item]');
  if(editBtn){
    const id=editBtn.dataset.editItem;
    try {
      const item=await api('/api/items/'+id);
      const item_name=prompt('Item name:',item.item_name); if(item_name===null)return;
      const location=prompt('Location:',item.location); if(location===null)return;
      const description=prompt('Description:',item.description); if(description===null)return;
      await api('/api/items/'+id,{method:'PUT',body:JSON.stringify({item_name,location,description})});
      notice('Report updated.');
      if(pagePath.includes('my-reports'))loadMyReports();else if(pagePath.includes('admin-dashboard'))loadAdmin();else if(pagePath.includes('browse-items'))loadBrowse();
    } catch(err){notice(err.message,false)}
    return;
  }
  const deleteBtn=e.target.closest('[data-delete-item]');
  if(deleteBtn){if(!confirm('Delete this demo report?'))return;try{await api('/api/items/'+deleteBtn.dataset.deleteItem,{method:'DELETE'});notice('Report deleted.');if(pagePath.includes('my-reports'))loadMyReports();else if(pagePath.includes('admin-dashboard'))loadAdmin();else if(pagePath.includes('browse-items'))loadBrowse()}catch(err){notice(err.message,false)}}
});
(async function init(){
  try {
    if(pagePath.includes('/dashboard/')) await loadDashboard();
    else if(pagePath.includes('/browse-items/')) await loadBrowse();
    else if(pagePath.includes('/report-lost-item/')||pagePath.includes('/report-found-item/')) setupReportForm();
    else if(pagePath.includes('/smart-matches/')) await loadMatches();
    else if(pagePath.includes('/my-reports/')) await loadMyReports();
    else if(pagePath.includes('/claim-requests/')) await loadClaims();
    else if(pagePath.includes('/admin-dashboard/')) await loadAdmin();
  } catch(err) { notice('Could not load live data: '+err.message,false); }
})();
