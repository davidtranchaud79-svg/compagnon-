export async function render({api,money,toast}){
  const root = document.querySelector('#view');
  root.innerHTML = `<div class="card">
    <h2>Séjours BnB</h2>
    <div class="grid2">
      <div><label>Chambre</label><input id="b-chambre" class="input"></div>
      <div><label>Nom</label><input id="b-nom" class="input"></div>
      <div><label>Arrivée</label><input id="b-du" class="input" type="date"></div>
      <div><label>Départ</label><input id="b-au" class="input" type="date"></div>
      <div style="align-self:end"><button class="btn" id="b-add">Ajouter</button></div>
    </div>
  </div>
  <div class="card" id="list">Chargement…</div>`;
  document.getElementById('b-add').onclick = async ()=>{
    await api('addBnb',{chambre:document.getElementById('b-chambre').value,nom:document.getElementById('b-nom').value,du:document.getElementById('b-du').value,au:document.getElementById('b-au').value});
    toast('Séjour ajouté'); render({api,money,toast});
  };
  const d = await api('listBnb',{});
  document.getElementById('list').innerHTML = `<table class="table"><thead><tr><th>Chambre</th><th>Visiteur</th><th>Du</th><th>Au</th><th>Statut</th></tr></thead><tbody>${
    d.rows.map(r=>`<tr><td>${r.Chambre||''}</td><td>${r.Nom||''}</td><td>${r.Du||''}</td><td>${r.Au||''}</td><td>${r.Statut||''}</td></tr>`).join('')
  }</tbody></table>`;
}