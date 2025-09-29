// script.js - minimal client-side logic
const jobsUrl = 'jobs.json';
let jobs = [];

// helper to format date as YYYY-MM-DD
function fmt(d){ const dt=new Date(d); if(isNaN(dt)) return ''; return dt.toISOString().slice(0,10); }

async function loadJobs(){
  try{
    const res = await fetch(jobsUrl);
    jobs = await res.json();
    renderJobs(jobs);
  }catch(e){
    console.error('Failed to load jobs', e);
    document.getElementById('jobsList').innerHTML = '<div class="no-results">Failed to load notifications.</div>';
  }
}

function renderJobs(list){
  const cont = document.getElementById('jobsList');
  cont.innerHTML = '';
  if(!list.length){
    document.getElementById('noresults').hidden = false;
    return;
  } else document.getElementById('noresults').hidden = true;

  list.forEach(j=>{
    const el = document.createElement('div');
    el.className = 'job-card';
    el.innerHTML = `
      <div class="job-info">
        <div class="job-title">${escapeHtml(j.title)}</div>
        <div class="job-meta">${escapeHtml(j.organization)} • ${escapeHtml(j.type)} • ${escapeHtml(j.location)}</div>
      </div>
      <div class="job-cta">
        <div class="job-deadline">${fmt(j.deadline)}</div>
        <div class="job-links">
          <a href="${escapeAttr(j.apply_url)}" target="_blank" rel="noopener noreferrer">Apply / Details</a>
        </div>
      </div>
    `;
    cont.appendChild(el);
  });
}

// small escape helpers
function escapeHtml(s){ if(!s) return ''; return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
function escapeAttr(s){ return (s||'').replaceAll('"','%22'); }

// search & filter
function applyFilters(){
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const type = document.getElementById('filterType').value;
  const state = document.getElementById('filterState').value;
  let filtered = jobs.slice();

  if(type) filtered = filtered.filter(j=> (j.type||'').toLowerCase() === type.toLowerCase());
  if(state) filtered = filtered.filter(j=> (j.location||'').toLowerCase().includes(state.toLowerCase()));
  if(q) filtered = filtered.filter(j=>{
    return (j.title+ ' ' + j.organization + ' ' + j.location + ' ' + (j.description||'')).toLowerCase().includes(q);
  });

  renderJobs(filtered);
}

document.getElementById && document.addEventListener('DOMContentLoaded', ()=>{
  loadJobs();
  document.getElementById('searchBtn').addEventListener('click', applyFilters);
  document.getElementById('searchInput').addEventListener('keyup', (e)=>{ if(e.key==='Enter') applyFilters(); });
  document.getElementById('filterType').addEventListener('change', applyFilters);
  document.getElementById('filterState').addEventListener('change', applyFilters);
  document.getElementById('clearFilters').addEventListener('click', ()=>{
    document.getElementById('searchInput').value=''; document.getElementById('filterType').value=''; document.getElementById('filterState').value=''; applyFilters();
  });

  document.getElementById('subscribeForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = document.getElementById('email').value;
    const filter = document.getElementById('subFilter').value;
    // simple mailto fallback for prototype:
    const subject = encodeURIComponent('Subscribe: Government Job Notifications');
    const body = encodeURIComponent(`Please subscribe me (${email}) to notifications. Filter: ${filter}`);
    window.location.href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
  });
});
