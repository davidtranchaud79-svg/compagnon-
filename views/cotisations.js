export async function render({api,money,toast}){
  const root = document.querySelector('#view');
  root.innerHTML = `<div class="card">
    <h2>Cotisations</h2>
    <div class="grid2">
      <div><label>Nom</label><input id="c-nom" class="input"></div>
      <div><label>Email</label><input id="c-email" class="input"></div>
      <div><label>Montant (€)</label><input id="c-montant" class="input" type="number" step="0.01"></div>
      <div style="align-self:end"><button class="btn" id="c-add">Ajouter</button></div>
    </div>
  </div>
  <div class="card" id="list">Chargement…</div>`;
  document.getElementById('c-add').onclick = async ()=>{
    await api('addCotisation',{nom:document.getElementById('c-nom').value,email:document.getElementById('c-email').value,montant:+document.getElementById('c-montant').value});
    toast('Cotisation ajoutée'); render({api,money,toast});
  };
  const d = await api('listCotisations',{});
  document.getElementById('list').innerHTML = `<table class="table"><thead><tr><th>Nom</th><th>Email</th><th>Montant</th><th>Date</th><th>Reçu</th></tr></thead><tbody>${
    d.rows.map(r=>`<tr><td>${r.Nom||''}</td><td>${r.Email||''}</td><td>${money(r.Montant||0)}</td><td>${r.Date||''}</td><td>${r.RecuPDF?`<a href="${r.RecuPDF}" target="_blank">PDF</a>`:'-'}</td></tr>`).join('')
  }</tbody></table>`;
}