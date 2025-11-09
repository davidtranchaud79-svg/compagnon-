// Router + API + lazy views
const qs=s=>document.querySelector(s), el=(t,cls,html)=>{const n=document.createElement(t); if(cls) n.className=cls; if(html) n.innerHTML=html; return n;};
let API_BASE = localStorage.getItem('API_BASE') || (window.UNION_CONFIG && window.UNION_CONFIG.API_BASE) || '';
let API_TOKEN = localStorage.getItem('API_TOKEN') || (window.UNION_CONFIG && window.UNION_CONFIG.API_TOKEN) || '';

async function api(action, payload={}){
  const r = await fetch(API_BASE + '?action=' + encodeURIComponent(action), {
    method:'POST',
    headers:{'Content-Type':'application/json','X-API-TOKEN':API_TOKEN},
    body: JSON.stringify(payload)
  });
  if(!r.ok) throw new Error('API '+r.status);
  const data = await r.json();
  if(data && data.error) throw new Error(data.error);
  return data;
}

const money=v=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(+v||0);
const toast = (msg)=>{const t=el('div','toast',msg);document.body.appendChild(t);setTimeout(()=>t.remove(),2200);};

const routes = {
  dashboard: ()=>import('./views/dashboard.js').then(m=>m.render({api,money,toast})),
  cotisations: ()=>import('./views/cotisations.js').then(m=>m.render({api,money,toast})),
  logements: ()=>import('./views/logements.js').then(m=>m.render({api,money,toast})),
  bnb: ()=>import('./views/bnb.js').then(m=>m.render({api,money,toast})),
  banquets: ()=>import('./views/banquets.js').then(m=>m.render({api,money,toast})),
  encaissements: ()=>import('./views/encaissements.js').then(m=>m.render({api,money,toast})),
  params: ()=>import('./views/params.js').then(m=>m.render({api,toast,setApi:(b,t)=>{API_BASE=b;API_TOKEN=t;localStorage.setItem('API_BASE',b);localStorage.setItem('API_TOKEN',t);}})),
};

function attachNav(){
  document.querySelectorAll('nav button').forEach(b=>{
    b.addEventListener('click',()=>go(b.dataset.view));
  });
}
async function go(view){
  history.pushState({},'', '#'+view);
  const root = qs('#view'); root.innerHTML = '<div class="card">Chargement…</div>';
  try{ await routes[view](); }catch(e){ root.innerHTML = '<div class="card">Erreur: '+e.message+'</div>'; }
}
window.addEventListener('popstate',()=>{
  const v = (location.hash||'#dashboard').slice(1); routes[v]?routes[v]():routes.dashboard();
});
attachNav();
routes[(location.hash||'#dashboard').slice(1)] ? routes[(location.hash||'#dashboard').slice(1)]() : routes.dashboard();
