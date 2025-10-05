// static/app.js
async function loadDatasets(){
  const res = await fetch('/datasets');
  const list = await res.json();
  const sel = document.getElementById('dataset');
  sel.innerHTML = '';
  list.forEach(f => {
    const o = document.createElement('option');
    o.value = f; o.innerText = f;
    sel.appendChild(o);
  });
}

document.getElementById('uploadForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const f = document.getElementById('fileInput').files[0];
  const msgEl = document.getElementById('uploadMsg');
  if(!f){
    msgEl.className = 'alert alert-warning';
    msgEl.innerText='Please choose a file';
    msgEl.style.display = 'block';
    return;
  }
  const form = new FormData(); form.append('file', f);
  const r = await fetch('/upload', {method:'POST', body: form});
  const j = await r.json();
  if(j.ok){
    msgEl.className = 'alert alert-success';
    msgEl.innerText = '✅ Uploaded: ' + j.filename;
    msgEl.style.display = 'block';
    await loadDatasets();
  } else {
    msgEl.className = 'alert alert-danger';
    msgEl.innerText = '❌ Error: ' + (j.error || 'upload failed');
    msgEl.style.display = 'block';
  }
});

document.getElementById('runForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const problem = document.getElementById('problem').value;
  const method = document.getElementById('method').value;
  const dataset = document.getElementById('dataset').value;
  document.getElementById('resultText').innerText = 'Running...';
  const r = await fetch('/run', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({problem, method, dataset})});
  const j = await r.json();
  if(j.error){ document.getElementById('resultText').innerText = 'Error: ' + j.error; return; }
  document.getElementById('resultText').innerText = JSON.stringify(j, null, 2);
});

document.getElementById('benchBtn').addEventListener('click', async ()=>{
  const problem = document.getElementById('problem').value;
  const dataset = document.getElementById('dataset').value;
  const methods = ['greedy','d_p','backtracking','branch_and_bound','divide_and_conquer'];
  document.getElementById('benchResult').innerText = 'Benchmarking...';
  const r = await fetch('/benchmark', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({problem, dataset, methods})});
  const j = await r.json();
  document.getElementById('benchResult').innerText = 'Done. See chart.';
  drawBenchChart(j.results);
});

function drawBenchChart(results){
  const ctx = document.getElementById('benchChart').getContext('2d');
  const labels = results.map(r=>r.method);
  const times = results.map(r=>r.time_mean);
  if(window._chart) window._chart.destroy();
  window._chart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: [{ label: 'Mean time (s)', data: times }]},
    options: { responsive: true, maintainAspectRatio: false }
  });
}
