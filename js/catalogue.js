async function catalogue() {
  const s = await run(db.from('services').select('*').order('nom'));
  if (!s) return;
  vue(`<h2>Catalogue</h2><select id="cat"><option value="">Toutes les catégories</option>${[...new Set(s.map(x => x.categorie))].map(c => `<option>${esc(c)}</option>`).join('')}</select>
  <input id="min" type="number" placeholder="Prix min"><input id="max" type="number" placeholder="Prix max"><div id="liste"></div>`);
  const filtrer = () => {
    $('#liste').innerHTML = s.filter(x => (!$('#cat').value || x.categorie === $('#cat').value) && x.prix >= +$('#min').value && x.prix <= (+$('#max').value || Infinity))
      .map(x => `<div class="row">${x.photo ? `<img src="${esc(x.photo)}" alt="">` : ''}<b>${esc(x.nom)}</b>, ${x.prix} DH<p>${esc(x.description)}</p><button data-s="${x.id}">Réserver</button></div>`).join('') || 'Aucun service trouvé.';
    document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => reserver(s.find(x => x.id == b.dataset.s)));
  };
  ['#cat','#min','#max'].forEach(i => $(i).oninput = filtrer); filtrer();
}
