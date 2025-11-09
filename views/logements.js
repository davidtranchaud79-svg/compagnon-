export async function render({api,money,toast}){
  const root = document.querySelector('#view');
  root.innerHTML = `<div class="card">
    <h2>Logements & Baux</h2>
    <div class="grid2">
      <div><label>Chambre</label><input id="l-chambre" class="input"></div>
      <div><label>Nom</label><input id="l-nom" class="input"></div>
      <div><label>Loyer (€ / mois)</label><input id="l-loyer" class="input" type="number"></div>
      <div style="align-self:end"><button class="btn" id="l-add">Créer + Bail</button></div>
    </div>
  </div>
  <div class="card" id="list">Chargement…</div>`;
  document.getElementById('l-add').onclick = async ()=>{
    await api('addResident',{chambre:document.getElementById('l-chambre').value,nom:document.getElementById('l-nom').value,loyer:+document.getElementById('l-loyer').value});
    toast('Logement créé + bail généré'); render({api,money,toast});
  };
  const d = await api('listResidents',{});
  document.getElementById('list').innerHTML = `<table class="table"><thead><tr><th>Chambre</th><th>Compagnon</th><th>Loyer</th><th>Entrée</th><th>Sortie</th><th>Bail</th><th>Action</th></tr></thead><tbody>${
    d.rows.map(r=>`<tr>
      <td>${r.Chambre||''}</td><td>${r.Nom||''}</td><td>${money(r.Loyer||0)}</td>
      <td>${r.Date_Entree||''}</td><td>${r.Date_Sortie||''}</td>
      <td>${r.BailPDF?`<a href="${r.BailPDF}" target="_blank">PDF</a>`:'-'}</td>
      <td><button class="btn secondary" data-g="${encodeURIComponent(JSON.stringify({Nom:r.Nom||'',Chambre:r.Chambre||'',Loyer:r.Loyer||0}))}">Regénérer</button></td>
    </tr>`).join('')
  }</tbody></table>`;
  document.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',async(e)=>{
    const {Nom,Chambre,Loyer} = JSON.parse(decodeURIComponent(e.currentTarget.dataset.g));
    const folderId = prompt("ID du dossier Drive pour sauvegarder le bail PDF :");
    if(!folderId) return;
    const res = await api('generateBail', {nom:Nom, chambre:Chambre, loyer:Loyer, charges:220, depot:0, date_entree:new Date().toISOString().slice(0,10), date_signature:new Date().toISOString().slice(0,10), folderId, logoUrl:''});
    toast(res.ok?'Bail régénéré':'Erreur');
  }));
}