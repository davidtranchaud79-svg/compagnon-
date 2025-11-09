export async function render({api,toast,setApi}){
  const root = document.querySelector('#view');
  const b = localStorage.getItem('API_BASE') || (window.UNION_CONFIG&&window.UNION_CONFIG.API_BASE) || '';
  const t = localStorage.getItem('API_TOKEN') || (window.UNION_CONFIG&&window.UNION_CONFIG.API_TOKEN) || '';
  root.innerHTML = `<div class="card">
    <h2>Paramètres</h2>
    <label>API BASE</label><input id="p-api" class="input" value="${b}">
    <label>API TOKEN</label><input id="p-token" class="input" value="${t}">
    <button class="btn" id="p-save">Enregistrer</button>
    <p class="help">Ces réglages sont stockés localement (navigateur) et utilisés par toutes les vues.</p>
  </div>`;
  document.getElementById('p-save').onclick = ()=>{
    const nb = document.getElementById('p-api').value.trim();
    const nt = document.getElementById('p-token').value.trim();
    setApi(nb, nt); toast('Paramètres enregistrés');
  };
}