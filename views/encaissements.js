export async function render({api,money,toast}){
  const root = document.querySelector('#view');
  root.innerHTML = `<div class="card">
    <h2>Encaissements (SumUp)</h2>
    <div class="grid2">
      <div><label>Montant (€)</label><input id="pay-amount" class="input" type="number" step="0.01"></div>
      <div><label>Description</label><input id="pay-desc" class="input" placeholder="Cotisation 2025 – Frère Dupont"></div>
    </div>
    <button class="btn" id="pay-go">Générer lien de paiement</button>
    <div id="res" class="help" style="margin-top:8px"></div>
  </div>`;
  document.getElementById('pay-go').onclick = async ()=>{
    const amount=+document.getElementById('pay-amount').value, desc=document.getElementById('pay-desc').value;
    const res=await api('createPayment',{amount,desc,ref:'MANUAL_'+Date.now()});
    document.getElementById('res').innerHTML = res.url ? `<a href="${res.url}" target="_blank">${res.url}</a>` : 'Erreur de création';
  };
}