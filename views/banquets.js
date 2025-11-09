export async function render({api,money,toast}){
  const root = document.querySelector('#view');
  root.innerHTML = `<div class="card">
    <h2>Banquets</h2>
    <div class="grid2">
      <div><label>Date</label><input id="q-date" class="input" type="date"></div>
      <div><label>Heure</label><input id="q-heure" class="input" type="time"></div>
      <div><label>Lieu</label><input id="q-lieu" class="input"></div>
      <div><label>Type</label><input id="q-type" class="input" placeholder="banquet / réunion / cérémonie"></div>
      <div><label>Client</label><input id="q-client" class="input"></div>
      <div><label>Personnes</label><input id="q-pax" class="input" type="number" min="1"></div>
      <div style="align-self:end"><button class="btn" id="q-add">Créer</button></div>
    </div>
  </div>
  <div class="card" id="list">Chargement…</div>`;
  document.getElementById('q-add').onclick = async ()=>{
    await api('addBanquet',{date:document.getElementById('q-date').value,heure:document.getElementById('q-heure').value,lieu:document.getElementById('q-lieu').value,type:document.getElementById('q-type').value,client:document.getElementById('q-client').value,pax:+document.getElementById('q-pax').value});
    toast('Banquet créé'); render({api,money,toast});
  };
  const d = await api('listBanquets',{});
  document.getElementById('list').innerHTML = `<table class="table"><thead><tr><th>Date</th><th>Heure</th><th>Type</th><th>Lieu</th><th>Client</th><th>Pax</th><th>Statut</th></tr></thead><tbody>${
    d.rows.map(r=>`<tr><td>${r.Date||''}</td><td>${r.Heure||''}</td><td>${r.Type||''}</td><td>${r.Lieu||''}</td><td>${r.Client||''}</td><td>${r.Nb_Personnes||r.Pax||''}</td><td>${r.Statut||'En attente'}</td></tr>`).join('')
  }</tbody></table>`;
}