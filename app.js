
// ====== Config & i18n ======
const I18N={fr:{accueil:"Accueil",pertes:"Pertes",journalier:"Inventaire journalier",inventaireMensuel:"Inventaire mensuel",recettes:"Recettes",rapports:"Rapports",config:"Configuration",pertes7j:"Pertes 7j",valeurStock:"Valeur stock",topPerdu:"Top perdu",evoPertes7:"Évolution pertes 7 jours",pertesParZone:"Pertes par zone (30j)",topPerdus:"Top 5 produits perdus",declarerPerte:"Déclarer une perte",produit:"Produit",quantite:"Quantité",unite:"Unité",motif:"Motif",zone:"Zone",enregistrer:"Enregistrer",mois:"Mois",generer:"Générer",qte:"Qté",prix:"Prix",categorie:"Catégorie",rechercher:"Rechercher",recette:"Recette",portions:"Portions",coutPortion:"Coût/portion",prixVente:"Prix vente",tva:"TVA %",produire:"Produire",enregistrerPrix:"Enregistrer prix",ingredients:"Ingrédients",langue:"Langue"},
           en:{accueil:"Home",pertes:"Wastage",journalier:"Daily inventory",inventaireMensuel:"Monthly inventory",recettes:"Recipes",rapports:"Reports",config:"Settings",pertes7j:"Wastage 7d",valeurStock:"Stock value",topPerdu:"Top wasted",evoPertes7:"7-day wastage",pertesParZone:"Wastage by area (30d)",topPerdus:"Top 5 wasted products",declarerPerte:"Declare a loss",produit:"Product",quantite:"Quantity",unite:"Unit",motif:"Reason",zone:"Area",enregistrer:"Save",mois:"Month",generer:"Generate",qte:"Qty",prix:"Price",categorie:"Category",rechercher:"Search",recette:"Recipe",portions:"Servings",coutPortion:"Cost/serv.",prixVente:"Sell price",tva:"VAT %",produire:"Produce",enregistrerPrix:"Save price",ingredients:"Ingredients",langue:"Language"},
           es:{accueil:"Inicio",pertes:"Pérdidas",journalier:"Inventario diario",inventaireMensuel:"Inventario mensual",recettes:"Recetas",rapports:"Informes",config:"Configuración",pertes7j:"Pérdidas 7d",valeurStock:"Valor de stock",topPerdu:"Más perdido",evoPertes7:"Pérdidas 7 días",pertesParZone:"Pérdidas por zona (30d)",topPerdus:"Top 5 productos perdidos",declarerPerte:"Declarar pérdida",produit:"Producto",quantite:"Cantidad",unite:"Unidad",motif:"Motivo",zone:"Zona",enregistrer:"Guardar",mois:"Mes",generer:"Generar",qte:"Cant",prix:"Precio",categorie:"Categoría",rechercher:"Buscar",recette:"Receta",portions:"Raciones",coutPortion:"Costo/ración",prixVente:"Precio venta",tva:"IVA %",produire:"Producir",enregistrerPrix:"Guardar precio",ingredients:"Ingredientes",langue:"Idioma"},
           it:{accueil:"Home",pertes:"Perdite",journalier:"Inventario giornaliero",inventaireMensuel:"Inventario mensile",recettes:"Ricette",rapports:"Report",config:"Impostazioni",pertes7j:"Perdite 7g",valeurStock:"Valore stock",topPerdu:"Più sprecato",evoPertes7:"Andamento perdite 7 giorni",pertesParZone:"Perdite per zona (30g)",topPerdus:"Top 5 prodotti sprecati",declarerPerte:"Dichiarare una perdita",produit:"Prodotto",quantite:"Quantità",unite:"Unità",motif:"Motivo",zone:"Zona",enregistrer:"Salva",mois:"Mese",generer:"Genera",qte:"Qtà",prix:"Prezzo",categorie:"Categoria",rechercher:"Cerca",recette:"Ricetta",portions:"Porzioni",coutPortion:"Costo/porz.",prixVente:"Prezzo vendita",tva:"IVA %",produire:"Produci",enregistrerPrix:"Salva prezzo",ingredients:"Ingredienti",langue:"Lingua"}};

function t(k){const l=getLang();return (I18N[l]&&I18N[l][k])||(I18N['fr'][k]||k)}
function getLang(){return localStorage.getItem('fs_lang')||document.getElementById('langSel')?.value||'fr'}
function setLang(l){localStorage.setItem('fs_lang',l);applyI18n()}
function applyI18n(){document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.getAttribute('data-i18n')));document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>el.setAttribute('placeholder',t(el.getAttribute('data-i18n-placeholder'))))}

// URL hash prefill
function parseHashConfig(){try{const h=location.hash.replace(/^#/,'');if(!h)return;const q=new URLSearchParams(h);const api=q.get('api');const key=q.get('key');const lang=q.get('lang');if(api)localStorage.setItem('fs_api',api);if(key)localStorage.setItem('fs_key',key);if(lang)localStorage.setItem('fs_lang',lang)}catch(e){}}
function ENDPOINT(){return localStorage.getItem('fs_api')||''}
function APIKEY(){return localStorage.getItem('fs_key')||''}

async function apiGet(path, params={}){
  const base=ENDPOINT(); if(!base) throw new Error('API URL manquante (ouvre ⚙️)');
  const url=new URL(base); url.searchParams.set('path',path); url.searchParams.set('apiKey',APIKEY()); Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
  const res=await fetch(url.toString()); return res.json();
}

// Data caches
let PRODUCTS=[], ZONES=[], RECETTES=[];

function fillSelect(sel, arr, valueKey='value', labelKey='label', keepFirst=false){
  const first = keepFirst ? sel.innerHTML : '';
  sel.innerHTML = first;
  arr.forEach(o=>{ const opt=document.createElement('option'); opt.value=o[valueKey]; opt.textContent=o[labelKey]; sel.appendChild(opt); });
}

// Tabs
function showTab(id){
  document.querySelectorAll('.tabs button').forEach(b=> b.classList.toggle('active', b.dataset.tab===id));
  document.querySelectorAll('.tab').forEach(s=> s.hidden = (s.id!=='tab-'+id));
  if(id==='home') loadDashboard();
  if(id==='journalier') initJournalier();
  if(id==='mensuel') initMensuel();
  if(id==='recettes') initRecettes();
}
document.addEventListener('click', e=>{ const b=e.target.closest('.tabs button'); if(b){ showTab(b.dataset.tab); } });

async function loadStaticLists(){
  try{ const r=await apiGet('zones'); if(r?.ok){ ZONES=(r.data||[]).map(z=>({value:z,label:z})) } }catch(_){}
  try{
    const r=await apiGet('produits'); if(r?.ok){ PRODUCTS=(r.data||[]).map(p=>({value:p.produit,label:p.produit,unite:p.unite||''})); }
    else throw 0;
  }catch(_){
    try{
      const t=await apiGet('templates'); if(t?.ok){
        const seen={}; PRODUCTS=(t.data||[]).map(x=>({produit:x.produit,unite:x.unite})).filter(p=>p.produit).filter(p=>{if(seen[p.produit])return false; seen[p.produit]=1; return true;}).map(p=>({value:p.produit,label:p.produit,unite:p.unite||''}));
      }
    }catch(__){}
  }
}

async function loadDashboard(){
  try{
    const r=await apiGet('kpi');
    if(r?.ok){
      const d=r.data;
      document.getElementById('kpi-pertes7j').textContent=(d.pertes7j||0).toLocaleString();
      document.getElementById('kpi-stock').textContent=(d.valeurStock||0).toLocaleString(undefined,{style:'currency',currency:'EUR'});
      document.getElementById('kpi-top').textContent=d.topPerdu||'—';
      if(window.Chart && d.pertes7jSeries){
        new Chart(document.getElementById('chartPertes7'),{type:'line',data:{labels:d.pertes7jSeries.map(x=>x.d),datasets:[{label:t('pertes7j'),data:d.pertes7jSeries.map(x=>x.v),fill:false,tension:.2}]},options:{responsive:true,maintainAspectRatio:false}});
      }
    }
  }catch(_){}
  try{
    const s=await apiGet('stats');
    if(s?.ok){
      const Z=s.data.pertesZone||[]; const T=s.data.topPerdus||[]; const M=s.data.mouvements7j||null;
      if(window.Chart){
        new Chart(document.getElementById('chartPertesZone'),{type:'bar',data:{labels:Z.map(r=>r.zone),datasets:[{label:t('pertes7j'),data:Z.map(r=>r.q)}]},options:{responsive:true,maintainAspectRatio:false}});
        if(M){
          new Chart(document.getElementById('chartMoves7'),{
            type:'line',
            data:{ labels:M.labels||[], datasets:[
              {label:'ENTREE', data:M.ENTREE||[], fill:false, tension:.2},
              {label:'SORTIE', data:M.SORTIE||[], fill:false, tension:.2},
              {label:'PERTE', data:M.PERTE||[], fill:false, tension:.2},
            ]},
            options:{responsive:true,maintainAspectRatio:false}
          });
        }
        new Chart(document.getElementById('chartTopPerdus'),{type:'bar',data:{labels:T.map(r=>r.produit),datasets:[{label:t('pertes7j'),data:T.map(r=>r.q)}]},options:{indexAxis:'y',responsive:true,maintainAspectRatio:false}});
      }
    }
  }catch(_){}
}

// JOURNALIER
async function initJournalier(){
  if(PRODUCTS.length===0 || ZONES.length===0) await loadStaticLists();
  fillSelect(document.getElementById('j_produit'), PRODUCTS, 'value','label');
  fillSelect(document.getElementById('j_zone'), ZONES, 'value','label');
  fillSelect(document.getElementById('perte_produit'), PRODUCTS, 'value','label');
  fillSelect(document.getElementById('p_zone'), ZONES, 'value','label');
  function updateBadges(){
    const p1=PRODUCTS.find(p=>p.value===document.getElementById('j_produit').value);
    document.getElementById('j_unite_badge').textContent=p1?.unite||'—';
    const p2=PRODUCTS.find(p=>p.value===document.getElementById('perte_produit').value);
    document.getElementById('perte_unite_badge').textContent=p2?.unite||'—';
  }
  ['j_produit','perte_produit'].forEach(id=> document.getElementById(id).addEventListener('change', updateBadges));
  updateBadges();
  const fluxSel=document.getElementById('j_flux');
  function toggleMotif(){ document.getElementById('j_motif_row').hidden=(fluxSel.value!=='PERTE'); }
  fluxSel.addEventListener('change', toggleMotif); toggleMotif();
  document.getElementById('j_qte_preset').addEventListener('change', e=>{ document.getElementById('tpl_qte').value=e.target.value; });
  document.getElementById('perte_qte_preset').addEventListener('change', e=>{ document.getElementById('p_qte').value=e.target.value; });
  try{
    const r=await apiGet('templates'); const sel=document.getElementById('tplSelect'); sel.innerHTML='';
    if(r?.ok){ r.data.forEach(x=>{ const o=document.createElement('option'); o.textContent=`${x.label||x.produit} — ${x.flux||''} ${x.unite||''}`; o.value=x.code||x.produit; sel.appendChild(o); }); }
  }catch(_){}
}

// MENSUEL
async function initMensuel(){
  if(ZONES.length===0) await loadStaticLists();
  fillSelect(document.getElementById('m_zone'), ZONES, 'value','label');
}

// RECETTES
async function initRecettes(){
  const r=await apiGet('recettes'); if(!r?.ok) return;
  RECETTES=r.data||[];
  fillSelect(document.getElementById('r_name'), RECETTES.map(x=>({value:x.id,label:x.nom})), 'value','label', true);
  const cats=Array.from(new Set(RECETTES.map(x=>x.categorie||'').filter(Boolean)));
  fillSelect(document.getElementById('r_cat'), cats.map(c=>({value:c,label:c})), 'value','label', true);
  function renderList(){
    const nameSel=document.getElementById('r_name').value;
    const catSel=document.getElementById('r_cat').value;
    const mSel=parseFloat(document.getElementById('r_mult_sel').value||'1')||1;
    const mInp=parseFloat(document.getElementById('r_mult').value||'1')||1;
    const mult=mInp||mSel;
    const host=document.getElementById('r_list'); host.innerHTML='';
    const filtered=RECETTES.filter(r=>(!nameSel||r.id==nameSel) && (!catSel||r.categorie===catSel));
    filtered.forEach(r=>{
      const card=document.createElement('div'); card.className='recipe-card';
      card.innerHTML=`<div style="font-weight:700">${r.nom}</div><div class="muted">${r.categorie||''}</div>`;
      card.addEventListener('click', ()=> openRecette(r, mult));
      host.appendChild(card);
    });
  }
  ['r_name','r_cat','r_mult_sel','r_mult'].forEach(id=> document.getElementById(id).addEventListener('change', renderList));
  document.getElementById('r_mult').addEventListener('input', renderList);
  renderList();
}

function openRecette(r, mult){
  document.getElementById('r_detail').hidden=false; document.getElementById('r_name_h').textContent=r.nom;
  const table=document.createElement('table'); table.innerHTML=`<thead><tr><th>${t('ingredients')}</th><th>${t('qte')}</th><th>${t('unite')}</th><th>${t('prix')}</th></tr></thead><tbody></tbody>`;
  const TB=table.querySelector('tbody'); TB.innerHTML='';
  (r.ingredients||[]).forEach(i=>{
    const tr=document.createElement('tr');
    tr.innerHTML = `<td>${i.nom}</td><td>${((+i.qte||0)*mult).toLocaleString()}</td><td>${i.unite||''}</td><td>${(i.prix||0).toLocaleString(undefined,{style:'currency',currency:'EUR'})}</td>`;
    TB.appendChild(tr);
  });
  const host=document.getElementById('r_ings'); host.innerHTML=''; host.appendChild(table);
  document.getElementById('r_produce').onclick = async ()=>{ await apiGet('produire',{recetteId:r.id,mult}); alert('OK'); };
}

// Actions
document.addEventListener('click', e=>{
  if(e.target.id==='btnSavePerte'){
    const prod=document.getElementById('perte_produit').value;
    const preset=parseFloat(document.getElementById('perte_qte_preset').value||'0');
    const libre=parseFloat(document.getElementById('p_qte').value||'0');
    const q=libre||preset;
    const unit=(PRODUCTS.find(p=>p.value===prod)?.unite||'');
    const payload={ type:'PERTE', produit:prod, qte:q, unite:unit, motif:val('p_motif'), zone:val('p_zone') };
    apiGet('mouvement', payload).then(r=> alert(r.ok?'OK':'Erreur'));
  }
  if(e.target.id==='btnTplSave'){
    const flux=document.getElementById('j_flux').value;
    const prod=document.getElementById('j_produit').value;
    const preset=parseFloat(document.getElementById('j_qte_preset').value||'0');
    const libre=parseFloat(document.getElementById('tpl_qte').value||'0');
    const q=libre||preset;
    const unit=(PRODUCTS.find(p=>p.value===prod)?.unite||'');
    const payload={ type:flux, produit:prod, qte:q, unite:unit, motif:val('j_motif'), zone:val('j_zone') };
    apiGet('mouvement', payload).then(r=> alert(r.ok?'OK':'Erreur'));
  }
  if(e.target.id==='cfg_save'){
    localStorage.setItem('fs_api',document.getElementById('cfg_api').value.trim());
    localStorage.setItem('fs_key',document.getElementById('cfg_key').value.trim());
    alert('Enregistré ✅');
  }
});
function val(id){return document.getElementById(id).value}

function bind(){
  document.getElementById('langSel').value=getLang();
  document.getElementById('langSel').addEventListener('change', e=> setLang(e.target.value));
  document.getElementById('btnSettings').addEventListener('click', ()=>{ document.getElementById('cfg_api').value=ENDPOINT(); document.getElementById('cfg_key').value=APIKEY(); document.getElementById('dlgSettings').showModal(); });
  document.querySelectorAll('.tab').forEach(s=> s.hidden=true); document.getElementById('tab-home').hidden=false;
  document.querySelectorAll('.tabs button').forEach(b=> b.classList.remove('active')); document.querySelector('.tabs button[data-tab="home"]').classList.add('active');
}

async function boot(){ applyI18n(); await loadStaticLists(); loadDashboard(); if('serviceWorker' in navigator){ try{ navigator.serviceWorker.register('sw.js'); }catch(e){} }}

parseHashConfig(); document.addEventListener('DOMContentLoaded', ()=>{ bind(); boot(); });
