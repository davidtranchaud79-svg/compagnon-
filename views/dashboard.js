export async function render({api,money,toast}){
  const root = document.querySelector('#view');
  const d = await api('getDashboard',{}).catch(e=>({revenusMois:0,occupation:0,evenements:[]}));
  root.innerHTML = `<div class="grid3">
    <div class="card kpi"><div><h3>Cotisations du mois</h3><div class="badge">${money(d.revenusMois||0)}</div></div><canvas id="chart1" height="80"></canvas></div>
    <div class="card"><h3>Occupation logements</h3><div class="badge">${d.occupation||0} %</div><div class="help">Chambres occupées / capacité</div></div>
    <div class="card"><h3>Événements à venir</h3>${(d.evenements||[]).map(e=>`<div>• ${e.date} – ${e.titre}</div>`).join('')||'<i>Aucun</i>'}</div>
  </div>`;
  if(window.Chart){
    const ctx=document.getElementById('chart1'); new Chart(ctx,{type:'bar',data:{labels:['S1','S2','S3','S4'],datasets:[{label:'Cotisations',data:[3,7,4,9]}]}});
  }
}